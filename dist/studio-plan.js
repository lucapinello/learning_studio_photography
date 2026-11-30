import {LIGHT_COLORS} from './simulator.js';

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const rad=v=>v*Math.PI/180;
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const scale=(a,n)=>a.map(v=>v*n);
const unit=a=>scale(a,1/(Math.hypot(...a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function normalizeView(view={}) {
  const yaw=Number.isFinite(Number(view.yaw))?Number(view.yaw):-35;
  return {mode:view.mode==='3d'?'3d':'top',yaw:((yaw+180)%360+360)%360-180,pitch:clamp(Number(view.pitch)||35,10,80)};
}
/** Orthographic camera: x lateral, y behind the sitter, z above the floor. */
export function projectWorld(point,view={}) {
  const v=normalizeView(view),yaw=v.mode==='top'?0:rad(v.yaw),pitch=v.mode==='top'?Math.PI/2:rad(v.pitch);
  const [x,y,z]=point,side=x*Math.cos(yaw)-y*Math.sin(yaw),away=x*Math.sin(yaw)+y*Math.cos(yaw);
  return {x:side,y:-away*Math.sin(pitch)-z*Math.cos(pitch),depth:away*Math.cos(pitch)-z*Math.sin(pitch)};
}
export function createProjection(width,height,view={}) {
  const corners=[];
  for(const x of [-2.65,2.65])for(const y of [-2.5,2.05])for(const z of [0,2.25])corners.push(projectWorld([x,y,z],view));
  const loX=Math.min(...corners.map(p=>p.x)),hiX=Math.max(...corners.map(p=>p.x));
  const loY=Math.min(...corners.map(p=>p.y)),hiY=Math.max(...corners.map(p=>p.y));
  const s=Math.min((width-52)/(hiX-loX),(height-64)/(hiY-loY));
  const ox=width/2-(loX+hiX)/2*s,oy=height/2-(loY+hiY)/2*s;
  return {scale:s,ox,oy,point(p){const q=projectWorld(p,view);return{x:ox+q.x*s,y:oy+q.y*s,depth:q.depth};},floorPoint(x,y){return{x:(x-ox)/s,y:(oy-y)/s};}};
}
/** A true 3D aiming basis, also used to orient the softbox disc. */
export function aimFrame(light) {
  const origin=[light.x,light.y,light.z],target=light.target||[0,0,1.25],direction=unit(target.map((v,i)=>v-origin[i]));
  const u=unit(cross(direction,Math.abs(direction[2])>.95?[0,1,0]:[0,0,1])),v=cross(direction,u);
  return {origin,target,direction,u,v,distance:Math.hypot(...target.map((n,i)=>n-origin[i]))};
}

/** Schematic subject geometry follows the portrait's pose, not the orbit camera. */
export function subjectPlanGeometry(subject={}) {
  subject=subject||{};
  const feminine=subject.form==='feminine',pose=subject.pose||'neutral';
  // Keep these pose values aligned with createMannequin; tests verify the head transform.
  const bodyYaw=pose==='three-quarter'?.4363:0,headYaw=pose==='three-quarter'?.2618:0;
  const pitch=pose==='chin-down'?.09:0,pivot=[0,0,1.08],shift=pose==='chin-down'?[0,-.018,-.006]:[0,0,0];
  const bodyPoint=([x,y,z])=>[x*Math.cos(bodyYaw)-y*Math.sin(bodyYaw),x*Math.sin(bodyYaw)+y*Math.cos(bodyYaw),z];
  const headPoint=([x,y,z])=>{
    const dy=y-pivot[1],dz=z-pivot[2],yy=dy*Math.cos(pitch)-dz*Math.sin(pitch),zz=dy*Math.sin(pitch)+dz*Math.cos(pitch);
    return [x*Math.cos(headYaw)-yy*Math.sin(headYaw)+shift[0],x*Math.sin(headYaw)+yy*Math.cos(headYaw)+shift[1],pivot[2]+zz+shift[2]];
  };
  const shoulder=feminine?.275:.32,waist=feminine?.185:.225,hip=feminine?.285:.245;
  const outline=[[-hip,.04,.25],[-waist,.04,.54],[-shoulder,.04,.90],[-.08,.04,1.00],[.08,.04,1.00],[shoulder,.04,.90],[waist,.04,.54],[hip,.04,.25]].map(bodyPoint);
  const arms=[-1,1].map(side=>{
    const a=[side*shoulder,.035,.90];let b=[side*(shoulder+.035),-.005,.57],c=[side*(shoulder+.015),-.04,.18];
    if(pose==='hand-hip'&&side===1){b=[.49,-.025,.64];c=[.25,-.14,.45];}
    if(pose==='arms-crossed'){b=[side*(shoulder+.01),side===-1?-.04:-.075,side===-1?.59:.565];c=[-side*.125,side===-1?-.20:-.255,side===-1?.72:.675];}
    return [a,b,c].map(bodyPoint);
  });
  return {feminine,pose,bodyYaw,headYaw,outline,arms,head:headPoint([0,0,1.25]),nose:headPoint([0,-.22,1.25]),noseTriangle:[[-.055,-.13,1.25],[0,-.24,1.25],[.055,-.13,1.25]].map(headPoint),shoulders:[[-shoulder,.035,.90],[shoulder,.035,.90]].map(bodyPoint)};
}

/** Top view drags positions; 3D view orbits without changing the lighting. */
export function attachPlan(canvas,{getState,getSelected,onSelect=()=>{},onMove=()=>{},getView=()=>({mode:'top'}),onViewChange=()=>{}}) {
  let projection,handles=[],gesture=null,disposed=false;
  function redraw(){
    if(disposed)return;
    const state=getState(),view=normalizeView(getView()),is3d=view.mode==='3d';
    const rect=canvas.getBoundingClientRect(),w=Math.max(200,rect.width||420),h=Math.max(240,rect.height||420),dpr=Math.min(2,globalThis.devicePixelRatio||1);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const c=canvas.getContext('2d');c.scale(dpr,dpr);projection=createProjection(w,h,view);handles=[];
    const P=p=>projection.point(p);
    const path=(points,close=false)=>{c.beginPath();points.forEach((p,i)=>{const q=P(p);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y);});if(close)c.closePath();};
    const line=(a,b,color='#334352',width=1,dash=[])=>{c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);path([a,b]);c.stroke();c.setLineDash([]);};
    const label=(text,p,color='#acbac9',dy=0,align='center')=>{const q=P(p);c.font='12px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(text,q.x,q.y+dy);};
    const fillPoly=(points,fill,stroke)=>{path(points,true);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}};
    const circle=(p,r,fill,stroke)=>{const q=P(p);c.beginPath();c.arc(q.x,q.y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}};
    const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#101824');gradient.addColorStop(1,'#0b121a');c.fillStyle=gradient;c.fillRect(0,0,w,h);
    fillPoly([[-2.5,-2.4,0],[2.5,-2.4,0],[2.5,2,0],[-2.5,2,0]],'#14202b','#314151');
    for(let x=-2.5;x<=2.51;x+=.5)line([x,-2.4,0],[x,2,0],x===0?'#3c4c5b':'#263747');
    for(let y=-2;y<=2.01;y+=.5)line([-2.5,y,0],[2.5,y,0],y===0?'#3c4c5b':'#263747');
    if(is3d){
      fillPoly([[-2,1.8,0],[2,1.8,0],[2,1.8,2.1],[-2,1.8,2.1]],'#26324188','#677484');
      line([-2,1.8,0],[-2,1.8,2.15],'#708091',2);line([2,1.8,0],[2,1.8,2.15],'#708091',2);
      label('BACKDROP',[0,1.8,2.15],'#aab7c6',-10);
    }else{line([-2,1.8,0],[2,1.8,0],'#8998aa',3);label('BACKDROP',[0,1.8,0],'#aab7c6',-14);}
    const selected=state.lights.find(l=>l.id===getSelected());
    // The guide shows the selected source's direction, not a measured beam footprint.
    if(selected){
      const l=selected,f=aimFrame(l),color=LIGHT_COLORS[l.id]||'#c5f17b',strength=l.on!==false?1:.3;
      c.globalAlpha=strength;
      if(is3d){
        line(f.origin,f.target,color,1.4,[4,4]);
        const halfAngle=l.modifier==='softbox'&&!l.grid?Math.PI/4:rad(clamp(Number(l.beam)||40,8,120)/2);
        const guideLength=Math.min(f.distance,.85),radius=Math.min(.65,Math.tan(halfAngle)*guideLength);
        const centre=add(f.origin,scale(f.direction,guideLength)),ring=[];
        for(let i=0;i<16;i++){const a=i*Math.PI/8;ring.push(add(centre,add(scale(f.u,Math.cos(a)*radius),scale(f.v,Math.sin(a)*radius))));}
        fillPoly([f.origin,...ring.slice(0,9)],color+'0c');
        path(ring,true);c.strokeStyle=color+'55';c.lineWidth=1;c.stroke();
        for(const i of [0,4,8,12])line(f.origin,ring[i],color+'42');
        circle(f.target,3,'#101722',color);
      }else{
        const o=P([l.x,l.y,0]),t=P([f.target[0],f.target[1],0]),angle=Math.atan2(t.y-o.y,t.x-o.x);
        const half=(l.modifier==='softbox'&&!l.grid?90:clamp(Number(l.beam)||40,8,160)/2)*Math.PI/180;
        const len=Math.min(Math.hypot(t.x-o.x,t.y-o.y),projection.scale*2.6);
        c.beginPath();c.moveTo(o.x,o.y);c.arc(o.x,o.y,len,angle-half,angle+half);c.closePath();c.fillStyle=color+'15';c.fill();
        line([l.x,l.y,0],[f.target[0],f.target[1],0],color,1.2,[4,4]);
      }
      c.globalAlpha=1;
    }
    // Subject and equipment are depth-sorted, so orbiting changes overlap coherently.
    const items=[{type:'subject',position:[0,0,.8]},{type:'camera',position:[0,-2.25,1.25]},...state.lights.map(l=>({type:'light',light:l,position:[l.x,l.y,l.z]}))];
    items.sort((a,b)=>P(b.position).depth-P(a.position).depth);
    for(const item of items){
      if(item.type==='subject'){
        const subject=subjectPlanGeometry(state.subject);
        if(is3d){
          fillPoly(subject.outline,'#8c8276','#cfbeaa55');
          for(const arm of subject.arms){line(arm[0],arm[1],'#b7a792',Math.max(3,projection.scale*.085));line(arm[1],arm[2],'#b7a792',Math.max(3,projection.scale*.07));}
          line([0,.02,.94],subject.head,'#c4b19a',Math.max(3,projection.scale*.09));
          const q=P(subject.head);c.save();c.translate(q.x,q.y);c.fillStyle='#cdbca5';c.beginPath();c.ellipse(0,0,projection.scale*(subject.feminine?.13:.14),projection.scale*.19,0,0,Math.PI*2);c.fill();c.restore();
          if(state.subject?.hair!=='none'){c.fillStyle='#4b3a32';c.beginPath();c.ellipse(q.x,q.y-projection.scale*.11,projection.scale*.145,projection.scale*.09,0,Math.PI,2*Math.PI);c.fill();}
          line(subject.head,subject.nose,'#e0d0b7',2);circle(subject.nose,2.5,'#e0d0b7');
          label('SUBJECT',[0,0,.10],'#bfc9d4',10);
        }else{
          // Body and face can turn by different amounts; the nose marks face direction.
          line(...subject.shoulders,'#827c73',7);
          const q=P(subject.head);c.fillStyle='#d1c0ad';c.beginPath();c.ellipse(q.x,q.y,subject.feminine?9:10,12,-subject.headYaw,0,Math.PI*2);c.fill();
          fillPoly(subject.noseTriangle,'#d1c0ad');
        }
      }else if(item.type==='camera'){
        if(is3d){line([0,-2.25,0],[0,-2.25,1.25],'#8291a4',2);for(const dx of [-.16,.16])line([0,-2.25,.28],[dx,-2.25,0],'#8291a4');}
        const at=is3d?item.position:[0,-2.25,0],q=P(at);
        c.fillStyle='#aab8ca';c.fillRect(q.x-10,q.y-6,20,13);c.fillRect(q.x-4,q.y-10,8,5);c.strokeStyle='#334050';c.strokeRect(q.x-10,q.y-6,20,13);
        label('CAMERA',at,'#aab8ca',21);
      }else{
        const l=item.light,on=l.on!==false,color=LIGHT_COLORS[l.id]||'#c5f17b',isSelected=l.id===getSelected();
        const origin=[l.x,l.y,l.z],base=[l.x,l.y,0];c.globalAlpha=on?1:.38;
        if(is3d){
          circle(base,isSelected?5:3,'#101722',color);line(base,origin,isSelected?color:'#6a7b8b',isSelected?2:1.5);
          for(const angle of [0,2.1,4.2])line([l.x,l.y,.23],[l.x+.15*Math.cos(angle),l.y+.15*Math.sin(angle),0],'#738294',1.2);
          if(l.modifier==='softbox'){
            const f=aimFrame(l),radius=(Number(l.size)||.65)/2,ring=[];
            for(let i=0;i<8;i++){const angle=(i+.5)*Math.PI/4;ring.push(add(origin,add(scale(f.u,Math.cos(angle)*radius),scale(f.v,Math.sin(angle)*radius))));}
            fillPoly(ring,'#c7d5dc24',color+'88');
          }
        }
        const pos=is3d?origin:base,q=P(pos);handles.push({id:l.id,x:q.x,y:q.y});
        if(isSelected){c.strokeStyle='#f5f7fa';c.lineWidth=1.5;c.beginPath();c.arc(q.x,q.y,21,0,Math.PI*2);c.stroke();}
        c.fillStyle=color;c.beginPath();c.arc(q.x,q.y,14,0,Math.PI*2);c.fill();
        c.fillStyle='#101722';c.textAlign='center';c.textBaseline='middle';c.font='600 13px system-ui, sans-serif';c.fillText(l.id,q.x,q.y);
        if(l.gel&&l.gel!=='#ffffff'){c.strokeStyle=l.gel;c.lineWidth=3;c.beginPath();c.arc(q.x,q.y,17,0,Math.PI*2);c.stroke();}
        if(is3d&&isSelected){
          c.font='14px system-ui, sans-serif';const text=`${Number(l.z).toFixed(2)} m`,tw=c.measureText(text).width+12,x=clamp(q.x+25,8,w-tw-8),y=clamp(q.y,20,h-35);
          c.fillStyle='#0c121bea';c.fillRect(x,y-12,tw,24);c.fillStyle=color;c.textAlign='left';c.font='14px system-ui, sans-serif';c.fillText(text,x+6,y);
        }
        c.globalAlpha=1;
      }
    }
    c.fillStyle='#91a1b3';c.font='12px system-ui, sans-serif';c.textAlign='left';c.textBaseline='alphabetic';c.fillText('0.5 m floor grid',12,h-13);
    if(is3d&&w>320){c.textAlign='right';c.fillText('Orthographic 3D',w-12,h-13);}
    canvas.style.cursor=is3d?'grab':'default';
    canvas.setAttribute('aria-label',`Subject pose: ${state.subject?.pose||'neutral'}. `+(is3d?'Rotatable 3D studio. Drag empty space to orbit; click a light to select it. Height labels show the light centre above the floor. ':'Overhead studio plan. Drag a light to move it. ')+state.lights.map(l=>`${l.id}: x ${l.x.toFixed(2)}, depth ${l.y.toFixed(2)}, height ${l.z.toFixed(2)} metres`).join('. '));
  }
  const pointer=e=>{const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
  function down(e){
    if(!projection)return;const p=pointer(e),view=normalizeView(getView());
    const hit=handles.map(h=>({...h,distance:Math.hypot(h.x-p.x,h.y-p.y)})).sort((a,b)=>a.distance-b.distance)[0];
    if(hit?.distance<25){onSelect(hit.id);gesture=view.mode==='top'?{kind:'move',id:hit.id}:null;redraw();}
    else if(view.mode==='3d')gesture={kind:'orbit',x:p.x,y:p.y,yaw:view.yaw,pitch:view.pitch};
    if(gesture){canvas.setPointerCapture?.(e.pointerId);e.preventDefault();}
  }
  function move(e){
    if(!gesture||!projection)return;const p=pointer(e);
    if(gesture.kind==='move'){const q=projection.floorPoint(p.x,p.y);onMove(gesture.id,{x:Math.round(clamp(q.x,-2.5,2.5)*100)/100,y:Math.round(clamp(q.y,-2.4,1.65)*100)/100});}
    else {onViewChange(normalizeView({mode:'3d',yaw:gesture.yaw+(p.x-gesture.x)*.45,pitch:gesture.pitch+(p.y-gesture.y)*.3}));}
    redraw();if(gesture.kind==='orbit')canvas.style.cursor='grabbing';
  }
  function up(){gesture=null;canvas.style.cursor=normalizeView(getView()).mode==='3d'?'grab':'default';}
  canvas.style.touchAction='none';canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(redraw):null;observer?.observe(canvas);redraw();
  return {redraw,destroy(){disposed=true;observer?.disconnect();for(const [event,fn]of [['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up]])canvas.removeEventListener(event,fn);}};
}
