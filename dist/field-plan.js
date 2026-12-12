import {poseMark} from './pose-directions.js?v=0.7.63';
import {getCameraPose} from './camera.js?v=0.7.63';
import {normalizeRoom,normalizeWindows,windowFrame} from './room.js';
import {fitChecks,normalizeProfile,standFor} from './studio-profiles.js?v=1.0.4';

export const eyeHeight=pose=>1.25+poseMark(pose)[2];
export function fromEyes(height,pose){
  const cm=Math.round(100*(height-eyeHeight(pose)));
  return cm?Math.abs(cm)+' cm '+(cm>0?'above':'below')+' eyes':'at eye level';
}

// Keep the print model independent of the editor. Do not include equipment
// names, custom setup names, room labels or notes in the printable data.
export function fieldPlan(scene,profile){
  const room=normalizeRoom(scene.room);
  const p=profile||normalizeProfile({room});
  const [x,y]=getCameraPose(scene).position;
  const windows=normalizeWindows(scene.windows,room).filter(w=>w.enabled).map(w=>{
    const {center,tangent,width}=windowFrame(w,room);
    return [-1,1].map(sign=>center.slice(0,2).map((n,i)=>n+sign*width*tangent[i]/2));
  });
  const lamps=scene.lights.filter(l=>l.on).map(l=>({
    id:l.id,x:l.x,y:l.y,stand:standFor(l,p)
  }));
  return {room,camera:{x,y},windows,lamps,issues:fitChecks(scene,p),diameter:p.diameter,custom:!!profile};
}

// Scaled, ink-friendly plan. Separate callouts keep coincident floor marks
// readable, including stacked lights above and below the camera.
export function planFigure(plan){
  const {room,camera,lamps,windows}=plan;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 268 230');svg.setAttribute('role','img');
  svg.setAttribute('aria-label','Floor plan with camera, sitter, enabled lights, stand footprints and windows');
  const draw=(name,attrs,text)=>{
    const e=document.createElementNS(svg.namespaceURI,name);
    for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
    if(text)e.textContent=text;
    svg.append(e);
  };
  const s=Math.min(207/room.width,183/room.depth);
  const X=x=>134+x*s,Y=y=>119+(room.backdropY-room.depth/2-y)*s;
  const line=(x1,y1,x2,y2,stroke='#344854',width=1)=>draw('line',{x1,y1,x2,y2,stroke,'stroke-width':width});
  const label=(x,y,text)=>draw('text',{x,y,'text-anchor':'middle','font-size':11,'font-weight':700,fill:'#16343e'},text);
  const top=Y(room.backdropY),left=X(-room.width/2);
  draw('rect',{x:left,y:top,width:room.width*s,height:room.depth*s,fill:'#f8faf9',stroke:'#617782'});
  label(134,top-9,'BACK WALL');
  for(const [[x,y],[u,v]] of windows)line(X(x),Y(y),X(u),Y(v),'#087e91',5);
  for(const {x,y,stand} of lamps){
    draw('circle',{cx:X(stand.x),cy:Y(stand.y),r:stand.r*s,stroke:'#627884',fill:'none','stroke-dasharray':'3 2'});
    line(X(x),Y(y),X(stand.x),Y(stand.y));
  }
  const marks=[{id:'Sitter',x:0,y:0},{id:'Lens',...camera},...lamps];
  const occupied=marks.map(m=>({u:X(m.x),v:Y(m.y),w:7}));
  for(const mark of marks){
    const x=X(mark.x),y=Y(mark.y),w=mark.id.length>1?34:17;
    const candidates=[];
    const outward=mark.x<0?-1:1;
    const preferred=mark.id==='Sitter'?[0,-1]:mark.id==='Lens'?[0,1]:[outward,0];
    for(const d of [24,37,50,68,82])for(const [a,b] of [preferred,[outward,0],[0,1],[0,-1],[outward,1],[outward,-1],[-outward,0]]){
      const u=x+a*(d+w/2-8),v=y+b*d;
      if(u>w/2&&u<268-w/2&&v>top+2&&v<221)candidates.push({u,v,w});
    }
    const {u,v}=candidates.find(t=>!occupied.some(m=>Math.abs(t.u-m.u)<(t.w+m.w)/2+3&&Math.abs(t.v-m.v)<18))||candidates[0]||{u:134,v:217};
    occupied.push({u,v,w});
    line(x,y,u,v);draw('circle',{cx:x,cy:y,r:3,fill:'#173745'});
    draw('rect',{x:u-w/2,y:v-7.5,rx:4,width:w,height:15,fill:'#fff',stroke:'#4f6870'});
    label(u,v+4,mark.id);
  }
  return svg;
}
