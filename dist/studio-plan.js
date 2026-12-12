import {poseDrop,isSeated,seatOffset,seatedLimbs,poseFacing,templeArm,mannequinHeadPitch,schematicLeanOffset,rightShoulderLift,shoulderContourRise} from './pose-directions.js?v=0.7.63';
import {LIGHT_COLORS} from './simulator.js?v=0.7.64';
import {getCameraPose} from './camera.js?v=0.7.63';
import {normalizeRoom,normalizeWindows,windowFrame} from './room.js';

import {floorZones,standFor} from './studio-profiles.js?v=1.0.4';

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const rad=v=>v*Math.PI/180;
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const scale=(a,n)=>a.map(v=>v*n);
const unit=a=>scale(a,1/(Math.hypot(...a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function normalizeView(view={}) {
  const yaw=Number.isFinite(Number(view.yaw))?Number(view.yaw):-35;
  return {mode:view.mode==='3d'?'3d':'top',yaw:((yaw+180)%360+360)%360-180,pitch:clamp(Number(view.pitch)||35,10,80),zoom:clamp(Number(view.zoom)||1,1,2)};
}
/** Orthographic camera: x lateral, y behind the sitter, z above the floor. */
export function projectWorld(point,view={}) {
  const v=normalizeView(view),yaw=v.mode==='top'?0:rad(v.yaw),pitch=v.mode==='top'?Math.PI/2:rad(v.pitch);
  const [x,y,z]=point,side=x*Math.cos(yaw)-y*Math.sin(yaw),away=x*Math.sin(yaw)+y*Math.cos(yaw);
  return {x:side,y:-away*Math.sin(pitch)-z*Math.cos(pitch),depth:away*Math.cos(pitch)-z*Math.sin(pitch)};
}
export function createProjection(width,height,view={},room={}) {
  room=normalizeRoom(room);view=normalizeView(view);
  const corners=[];
  for(const x of [-room.width/2-.12,room.width/2+.12])for(const y of [room.backdropY-room.depth-.12,room.backdropY+.12])for(const z of [0,room.height])corners.push(projectWorld([x,y,z],view));
  const loX=Math.min(...corners.map(p=>p.x)),hiX=Math.max(...corners.map(p=>p.x));
  const loY=Math.min(...corners.map(p=>p.y)),hiY=Math.max(...corners.map(p=>p.y));
  const s=view.zoom*Math.min((width-52)/(hiX-loX),(height-64)/(hiY-loY));
  const ox=width/2-(loX+hiX)/2*s,oy=height/2-(loY+hiY)/2*s;
  const yaw=view.mode==='top'?0:rad(view.yaw),pitch=view.mode==='top'?Math.PI/2:rad(view.pitch);
  function planePoint(x,y,z=0){
    const side=(x-ox)/s,away=((oy-y)/s-z*Math.cos(pitch))/Math.sin(pitch);
    return {x:side*Math.cos(yaw)+away*Math.sin(yaw),y:-side*Math.sin(yaw)+away*Math.cos(yaw),z};
  }
  return {scale:s,ox,oy,verticalScale:s*Math.cos(pitch),point(p){const q=projectWorld(p,view);return{x:ox+q.x*s,y:oy+q.y*s,depth:q.depth};},planePoint,floorPoint(x,y){const p=planePoint(x,y);return{x:p.x,y:p.y};}};
}
export function clampFloorPosition(point,room={}) {
  room=normalizeRoom(room);
  return {x:Math.round(clamp(point.x,-room.width/2+.1,room.width/2-.1)*100)/100,y:Math.round(clamp(point.y,room.backdropY-room.depth+.1,room.backdropY-.1)*100)/100};
}
export function heightHandlePosition(point,width,height,obstacles=[]){
  // Prefer the side away from the middle of the room. Reserve space for
  // the grip, the metre readout above it and the Height label below.
  const side=point.x<width/2?-1:1;
  const y=clamp(point.y,50,height-62);
  const candidates=[48,-48,84,-84].map(dx=>({x:point.x+side*dx,y}))
    .filter(p=>p.x>=26&&p.x<=width-26);
  const collisions=p=>obstacles.filter(o=>Math.abs(o.x-p.x)<40&&Math.abs(o.y-p.y)<57).length;
  return candidates.sort((a,b)=>collisions(a)-collisions(b))[0]||{x:clamp(point.x+side*48,18,width-18),y};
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
  const {bodyYaw,headYaw}=poseFacing(pose);
  const headRoll=pose==='head-tilt'?.174533:0;
  const leaning=pose==='forward-lean',pitch=mannequinHeadPitch(pose),pivot=[0,0,1.08];
  const shift=leaning?schematicLeanOffset(1.04):pose==='chin-down'?[0,-.018,-.006]:seatOffset(pose);
  const drop=poseDrop(pose),seated=isSeated(pose);
  const bodyHeight=z=>.985+(z-.985)*.663-drop;
  const bodyPoint=([x,y,z])=>[x*Math.cos(bodyYaw)-y*Math.sin(bodyYaw),x*Math.sin(bodyYaw)+y*Math.cos(bodyYaw),bodyHeight(z)];
  const shoulder=feminine?.275:.32,waist=feminine?.185:.225,hip=feminine?.285:.245;
  const lift=rightShoulderLift(pose,subject.form);
  const torsoPoint=p=>{
    const point=bodyPoint(p);
    if(leaning)return add(point,schematicLeanOffset(point[2]));
    if(seated){
      const shift=seatedLimbs(pose,Math.sign(p[0])).shoulder;
      const factor=Math.max(0,Math.min(1,(p[2]-.54)/.36));
      return add(point,[shift[0]*factor,shift[1]*factor,shift[2]*factor*.663]);
    }
    point[2]+=shoulderContourRise(p[0],p[2],shoulder,lift);
    return point;
  };
  const shoulderShift=leaning?schematicLeanOffset(bodyHeight(.90)):[0,0,0];
  const armPoint=p=>{
    if(seated)return torsoPoint(p);
    const point=add(bodyPoint(p),shoulderShift);
    if(p[0]<0)point[2]+=lift;
    return point;
  };
  const neckBase=leaning?add([0,.02,.94],schematicLeanOffset(.94)):add([0,.02,.94-drop],seatOffset(pose).map(v=>v*.75));
  const headPoint=([x,y,z])=>{
    x*=.72;y*=.72;z=1.25+(z-1.25)*.72;
    const dy=y-pivot[1],dz=z-pivot[2],yy=dy*Math.cos(pitch)-dz*Math.sin(pitch),zz=dy*Math.sin(pitch)+dz*Math.cos(pitch);
    const xx=x*Math.cos(headRoll)+zz*Math.sin(headRoll),rolledZ=-x*Math.sin(headRoll)+zz*Math.cos(headRoll);
    return [xx*Math.cos(headYaw)-yy*Math.sin(headYaw)+shift[0],xx*Math.sin(headYaw)+yy*Math.cos(headYaw)+shift[1],pivot[2]+rolledZ+shift[2]-drop];
  };
  const base=seated?.43:.25;
  const outline=[[-hip,.04,base],[-waist,.04,.54],[-shoulder,.04,.90],[-.08,.04,1.00],[.08,.04,1.00],[shoulder,.04,.90],[waist,.04,.54],[hip,.04,base]].map(torsoPoint);
  const arms=[-1,1].map(side=>{
    const a=[side*shoulder,.035,.90];let b=[side*(shoulder+.035),-.005,.57],c=[side*(shoulder+.015),-.04,.18];
    if(seated)return [torsoPoint(a),...seatedLimbs(pose,side).arm.map(bodyPoint)];
    if(pose==='hand-hip'&&side===1){b=[.49,-.025,.64];c=[.25,-.14,.45];}
    if(pose==='arms-crossed'){b=[side*(shoulder+.01),side===-1?-.04:-.075,side===-1?.59:.565];c=[-side*.125,side===-1?-.20:-.255,side===-1?.72:.675];}
    if(pose==='hair-tuck'&&side===-1)return [a,...templeArm].map(bodyPoint);
    if(pose==='hand-chin'&&side===1)return [a,[.28,-.04,.70],[.07,-.16,1.14],[.04,-.18,1.18]].map(bodyPoint);
    return [a,b,c].map(armPoint);
  });
  const legs=seated?[-1,1].map(side=>seatedLimbs(pose,side).leg.map(bodyPoint)):[];
  return {feminine,pose,legs,bodyYaw,headYaw,headRoll,outline,arms,neckBase,head:headPoint([0,0,1.25]),headTop:headPoint([0,0,1.44]),nose:headPoint([0,-.22,1.25]),noseTriangle:[[-.055,-.13,1.25],[0,-.24,1.25],[.055,-.13,1.25]].map(headPoint),shoulders:[[-shoulder,.035,.90],[shoulder,.035,.90]].map(armPoint)};
}

/** Icons move on a horizontal plane; a selected equipment grip controls height.
 * Only an empty-space gesture rotates the schematic view. */
export function attachPlan(canvas,{getState,getSelected,onSelect=()=>{},onMove=()=>{},getView=()=>({mode:'top'}),onViewChange=()=>{},onMoveCamera=()=>{},onSelectCamera=()=>{},getCameraSelected=()=>false}) {
  let projection,handles=[],gesture=null,disposed=false;
  function redraw(){
    if(disposed)return;
    const state=getState(),view=normalizeView(getView()),is3d=view.mode==='3d',room=normalizeRoom(state.room),windows=normalizeWindows(state.windows,room),camera=getCameraPose(state),cameraSelected=getCameraSelected();
    const left=-room.width/2,right=room.width/2,rear=room.backdropY,front=rear-room.depth;
    // Keep drawing and hit testing in actual CSS pixels. A minimum logical
    // size would scale the artwork away from its pointer targets on short
    // desktop windows and narrow layouts.
    const rect=canvas.getBoundingClientRect(),w=Math.max(1,rect.width||420),h=Math.max(1,rect.height||420),dpr=Math.min(2,globalThis.devicePixelRatio||1);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const c=canvas.getContext('2d');c.scale(dpr,dpr);projection=createProjection(w,h,view,room);handles=[];
    const P=p=>projection.point(p);
    const path=(points,close=false)=>{c.beginPath();points.forEach((p,i)=>{const q=P(p);i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y);});if(close)c.closePath();};
    const line=(a,b,color='#334352',width=1,dash=[])=>{c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);path([a,b]);c.stroke();c.setLineDash([]);};
    const label=(text,p,color='#acbac9',dy=0,align='center')=>{
      const q=P(p);
      if(q.x<0||q.x>w||q.y<0||q.y>h)return;
      c.font='12px system-ui, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
      const width=c.measureText(text).width;
      const start=align==='right'?width:align==='left'?0:width/2;
      c.fillText(text,clamp(q.x,5+start,w-5-width+start),clamp(q.y+dy,10,h-30));
    };
    const fillPoly=(points,fill,stroke)=>{path(points,true);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}};
    const circle=(p,r,fill,stroke)=>{const q=P(p);c.beginPath();c.arc(q.x,q.y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}};
    const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,'#101824');gradient.addColorStop(1,'#0b121a');c.fillStyle=gradient;c.fillRect(0,0,w,h);
    fillPoly([[left,front,0],[right,front,0],[right,rear,0],[left,rear,0]],'#14202b','#506071');
    for(let x=Math.ceil(left*2)/2;x<=right;x+=.5)line([x,front,0],[x,rear,0],x===0?'#3c4c5b':'#263747');
    for(let y=Math.ceil(front*2)/2;y<=rear;y+=.5)line([left,y,0],[right,y,0],y===0?'#3c4c5b':'#263747');
    if(is3d){
      fillPoly([[left,rear,0],[right,rear,0],[right,rear,room.height],[left,rear,room.height]],'#26324165','#677484');
      for(const x of [left,right]){
        fillPoly([[x,front,0],[x,rear,0],[x,rear,room.height],[x,front,room.height]],'#2632411c','#45556466');
        line([x,front,0],[x,front,room.height],'#455564',1,[3,4]);
      }
      line([left,front,room.height],[right,front,room.height],'#45556466',1,[3,4]);
      label(`REAR / BACKDROP · ${room.height.toFixed(2)} m high`,[0,rear,room.height],'#aab7c6',-11);
    }else{line([left,rear,0],[right,rear,0],'#8998aa',3);label('REAR / BACKDROP',[0,rear,0],'#aab7c6',-14);}
    // Cutaway walls preserve a clear view into the room. Openings stay on their real wall.
    for(const window of windows){
      const f=windowFrame(window,room),color=window.enabled?window.color:'#66717c';c.globalAlpha=window.enabled?1:.45;
      if(is3d){
        fillPoly(f.corners,color+'34',color);
        for(const amount of [-.25,.25])line(add(f.center,add(scale(f.tangent,amount*f.width),scale(f.bitangent,-f.height/2))),add(f.center,add(scale(f.tangent,amount*f.width),scale(f.bitangent,f.height/2))),color+'88');
        line(add(f.center,scale(f.tangent,-f.width/2)),add(f.center,scale(f.tangent,f.width/2)),color+'88');
      }else{
        const floor=f.center.map((n,i)=>i===2?0:n);line(add(floor,scale(f.tangent,-f.width/2)),add(floor,scale(f.tangent,f.width/2)),color,5);
      }
      const origin=is3d?f.center:[f.center[0],f.center[1],0],tip=add(origin,scale(f.normal,.4));
      line(origin,tip,color,1.5);const back=add(tip,scale(f.normal,-.12));
      line(tip,add(back,scale(f.tangent,.07)),color,1.5);line(tip,add(back,scale(f.tangent,-.07)),color,1.5);
      label(`${window.id}${window.enabled?'':' off'}`,add(origin,scale(f.normal,.65)),color,0);c.globalAlpha=1;
    }
    const profile=state.studioProfile;
    if(profile){
      const x=Math.min(room.width,profile.width)/2,z=Math.min(room.height,profile.height);
      line([-x,rear,0],[x,rear,0],'#77cbd8',4);
      if(is3d)fillPoly([[-x,rear,0],[x,rear,0],[x,rear,z],[-x,rear,z]],'#77cbd815','#77cbd8');
      for(const zone of floorZones(profile,room)){
        const {x,y,width,depth}=zone,a=width/2,b=depth/2;
        fillPoly([[x-a,y-b,0],[x+a,y-b,0],[x+a,y+b,0],[x-a,y+b,0]],'#f4b27a20','#cc976b');
        label(zone.label,[x,y,0],'#f4b27a');
      }
      for(const l of state.lights.filter(l=>l.on)){
        const {x,y,r}=standFor(l,profile);
        fillPoly(Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16),0]),'#77cbd810','#77cbd888');
        if(!is3d)line([x,y,0],[l.x,l.y,0],'#77cbd8',2);
      }
    }
    const selected=cameraSelected?null:state.lights.find(l=>l.id===getSelected());let selectedEquipment=null;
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
    const cameraBase=[camera.position[0],camera.position[1],0],cameraAim=is3d?camera.target:[camera.target[0],camera.target[1],0];
    line(is3d?camera.position:cameraBase,cameraAim,cameraSelected?'#dbe7f5':'#8b9cad77',1,[3,4]);
    circle(cameraAim,3,'#14202b','#afbed0');
    const items=[{type:'subject',position:[0,0,.8]},{type:'camera',position:camera.position},...state.lights.map(l=>({type:'light',light:l,position:[l.x,l.y,l.z]}))];
    items.sort((a,b)=>P(b.position).depth-P(a.position).depth);
    for(const item of items){
      if(item.type==='subject'){
        const subject=subjectPlanGeometry(state.subject);
        if(subject.legs.length){
          if(is3d)line([0,0,0],[0,0,.35],'#685e55',Math.max(2,projection.scale*.07));
          for(const [hip,knee,foot] of subject.legs){
            line(hip,knee,'#8c8276',Math.max(4,projection.scale*.12));
            if(is3d)line(knee,foot,'#81776d',Math.max(3,projection.scale*.09));
          }
        }
        if(is3d){
          fillPoly(subject.outline,'#8c8276','#cfbeaa55');
          for(const arm of subject.arms){line(arm[0],arm[1],'#b7a792',Math.max(3,projection.scale*.085));line(arm[1],arm[2],'#b7a792',Math.max(3,projection.scale*.07));if(arm[3])line(arm[2],arm[3],'#d1c0ad',Math.max(3,projection.scale*.06));}
          line(subject.neckBase,subject.head,'#c4b19a',Math.max(3,projection.scale*.09));
          const q=P(subject.head),top=P(subject.headTop),headAngle=Math.atan2(top.y-q.y,top.x-q.x)+Math.PI/2;
          c.save();c.translate(q.x,q.y);c.rotate(headAngle);c.fillStyle='#cdbca5';c.beginPath();c.ellipse(0,0,projection.scale*(subject.feminine?.13:.14)*.72,projection.scale*.19*.72,0,0,Math.PI*2);c.fill();
          if(state.subject?.hair!=='none'){c.fillStyle=state.subject?.hairTone==='light'?'#c6a471':'#4b3a32';c.beginPath();c.ellipse(0,-projection.scale*.11*.72,projection.scale*.145*.72,projection.scale*.09*.72,0,Math.PI,2*Math.PI);c.fill();}c.restore();
          line(subject.head,subject.nose,'#e0d0b7',2);circle(subject.nose,2.5,'#e0d0b7');
          label(subject.legs.length?'SEATED':'SUBJECT',[0,0,.10],'#bfc9d4',subject.legs.length?22:10);
        }else{
          // Body and face can turn by different amounts; the nose marks face direction.
          line(...subject.shoulders,'#827c73',7);
          if(subject.pose==='hand-chin'||subject.pose==='hair-tuck'){const arm=subject.arms[subject.pose==='hair-tuck'?0:1];for(let i=1;i<arm.length;i++)line(arm[i-1],arm[i],'#b7a792',3);}
          const q=P(subject.head);c.fillStyle='#d1c0ad';c.beginPath();c.ellipse(q.x,q.y,subject.feminine?9:10,12,-subject.headYaw,0,Math.PI*2);c.fill();
          fillPoly(subject.noseTriangle,'#d1c0ad');
        }
      }else if(item.type==='camera'){
        if(is3d){
          circle(cameraBase,cameraSelected?5:3,'#101722','#aab8ca');line(cameraBase,camera.position,'#8291a4',2);for(const dx of [-.16,.16])line(add(cameraBase,[0,0,.28]),add(cameraBase,[dx,0,0]),'#8291a4');
          const base=P(cameraBase);handles.push({kind:'camera',action:'floor',x:base.x,y:base.y,radius:15,visualRadius:cameraSelected?5:3,world:camera.position.slice()});
        }
        const at=is3d?item.position:cameraBase,q=P(at),aim=P(cameraAim),angle=Math.atan2(aim.y-q.y,aim.x-q.x)+Math.PI/2;
        handles.push({kind:'camera',action:'plane',x:q.x,y:q.y,radius:24,visualRadius:14,world:camera.position.slice()});
        if(cameraSelected){c.strokeStyle='#f5f7fa';c.lineWidth=1.5;c.beginPath();c.arc(q.x,q.y,21,0,Math.PI*2);c.stroke();selectedEquipment={kind:'camera',world:camera.position.slice(),color:'#dbe7f5'};}
        c.save();c.translate(q.x,q.y);c.rotate(angle);c.fillStyle='#aab8ca';c.fillRect(-10,-6,20,13);c.fillRect(-4,-12,8,7);c.strokeStyle='#334050';c.strokeRect(-10,-6,20,13);c.restore();
        const align=q.x<w/2&&q.x>120?'right':q.x>=w/2&&q.x<w-120?'left':'center';
        label(`CAMERA · ${Math.round(camera.focalLength)} mm`,at,'#aab8ca',25,align);
      }else{
        const l=item.light,on=l.on!==false,color=LIGHT_COLORS[l.id]||'#c5f17b',isSelected=!cameraSelected&&l.id===getSelected();
        const stand=profile&&on?standFor(l,profile):l;
        const origin=[l.x,l.y,l.z],base=[stand.x,stand.y,0];c.globalAlpha=on?1:.38;
        if(is3d){
          circle(base,isSelected?5:3,'#101722',color);line(base,[stand.x,stand.y,l.z],isSelected?color:'#6a7b8b',isSelected?2:1.5);
          if(stand!==l)line([stand.x,stand.y,l.z],origin,color,2);
          const ground=P(base);handles.push({kind:'light',id:l.id,action:'floor',x:ground.x,y:ground.y,radius:15,visualRadius:isSelected?5:3,world:origin.slice()});
          for(const angle of [0,2.1,4.2])line([stand.x,stand.y,.23],[stand.x+(stand.r||.15)*Math.cos(angle),stand.y+(stand.r||.15)*Math.sin(angle),0],'#738294',1.2);
          if(l.modifier==='softbox'){
            const f=aimFrame(l),radius=(Number(l.size)||.65)/2,ring=[];
            for(let i=0;i<8;i++){const angle=(i+.5)*Math.PI/4;ring.push(add(origin,add(scale(f.u,Math.cos(angle)*radius),scale(f.v,Math.sin(angle)*radius))));}
            fillPoly(ring,'#c7d5dc24',color+'88');
          }
        }
        const pos=is3d?origin:[l.x,l.y,0],q=P(pos);handles.push({kind:'light',id:l.id,action:'plane',x:q.x,y:q.y,radius:24,visualRadius:14,world:origin.slice()});
        if(isSelected){c.strokeStyle='#f5f7fa';c.lineWidth=1.5;c.beginPath();c.arc(q.x,q.y,21,0,Math.PI*2);c.stroke();}
        c.fillStyle=color;c.beginPath();c.arc(q.x,q.y,14,0,Math.PI*2);c.fill();
        c.fillStyle='#101722';c.textAlign='center';c.textBaseline='middle';c.font='600 13px system-ui, sans-serif';c.fillText(l.id,q.x,q.y);
        if(l.gel&&l.gel!=='#ffffff'){c.strokeStyle=l.gel;c.lineWidth=3;c.beginPath();c.arc(q.x,q.y,17,0,Math.PI*2);c.stroke();}
        if(isSelected)selectedEquipment={kind:'light',id:l.id,world:origin.slice(),color};
        c.globalAlpha=1;
      }
    }
    if(is3d&&selectedEquipment){
      const projected=P(selectedEquipment.world);
      if(projected.x<0||projected.x>w||projected.y<0||projected.y>h)selectedEquipment=null;
    }
    if(is3d&&selectedEquipment){
      const obstacles=[...handles,P([0,0,1.25]),P([0,0,.65])];
      const q=P(selectedEquipment.world),grip=heightHandlePosition(q,w,h,obstacles),color=selectedEquipment.color;
      if(gesture?.gripX!==undefined)grip.x=gesture.gripX;
      // Draw this after equipment so its target remains visible and distinct
      // from the icon that moves across the room.
      c.strokeStyle=color;c.lineWidth=1;c.setLineDash([2,3]);c.beginPath();c.moveTo(q.x,q.y);c.lineTo(grip.x,grip.y);c.stroke();c.setLineDash([]);
      c.fillStyle='#101824';c.fillRect(grip.x-13,grip.y-24,26,48);c.strokeStyle=color;c.lineWidth=2;c.strokeRect(grip.x-13,grip.y-24,26,48);
      c.beginPath();c.moveTo(grip.x,grip.y-16);c.lineTo(grip.x,grip.y+16);c.moveTo(grip.x-5,grip.y-10);c.lineTo(grip.x,grip.y-16);c.lineTo(grip.x+5,grip.y-10);c.moveTo(grip.x-5,grip.y+10);c.lineTo(grip.x,grip.y+16);c.lineTo(grip.x+5,grip.y+10);c.stroke();
      c.fillStyle=color;c.font='12px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(`${selectedEquipment.world[2].toFixed(2)} m`,grip.x,grip.y-35);c.fillText('Height',grip.x,grip.y+36);
      handles.push({...selectedEquipment,...grip,action:'height'});
    }
    c.fillStyle='#91a1b3';c.font='12px system-ui, sans-serif';c.textAlign='left';c.textBaseline='alphabetic';c.fillText('0.5 m grid',12,h-13);
    if(w>290){c.textAlign='right';c.fillText(`${room.width.toFixed(2)} × ${room.depth.toFixed(2)} m${is3d?' · 3D':''}`,w-12,h-13);}
    canvas.style.cursor=gesture?(gesture.kind==='orbit'?'grabbing':gesture.action==='height'?'ns-resize':'move'):is3d?'grab':'default';
    canvas.setAttribute('aria-label',`Room ${room.width} by ${room.depth} metres, height ${room.height} metres. Subject pose: ${state.subject?.pose||'neutral'}. `+(is3d?'Drag a light or camera icon or base across the floor. Drag the selected Height handle, or Shift-drag equipment, to raise or lower it. Drag empty space to orbit. ':'Overhead studio plan. Drag a light or camera to move it. ')+`Camera at ${camera.position.map(n=>n.toFixed(2)).join(', ')} metres. ${windows.filter(w=>w.enabled).length} enabled windows. `+state.lights.map(l=>`${l.id}: x ${l.x.toFixed(2)}, depth ${l.y.toFixed(2)}, height ${l.z.toFixed(2)} metres`).join('. '));
  }
  const pointer=e=>{const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
  function hitAt(p){
    // Prefer the visible equipment at the pointer, in front-to-back drawing
    // order. Only the extra touch padding uses the nearest target; otherwise
    // a hidden icon centre could steal a click on a foreground icon.
    const height=handles.find(h=>h.action==='height'&&Math.abs(h.x-p.x)<=17&&Math.abs(h.y-p.y)<=27);
    if(height)return height;
    const hits=handles.slice().reverse().filter(h=>h.action!=='height').map(h=>({...h,distance:Math.hypot(h.x-p.x,h.y-p.y)})).filter(h=>h.distance<=h.radius);
    return hits.find(h=>h.distance<=h.visualRadius)||hits.sort((a,b)=>a.distance-b.distance)[0];
  }
  function down(e){
    if(disposed||gesture||!projection||e.isPrimary===false||(e.button!==undefined&&e.button!==0))return;
    const p=pointer(e),view=normalizeView(getView()),hit=hitAt(p);
    if(hit){
      // Selection callbacks can redraw synchronously. Capture all drag inputs
      // first so a changed selection, room or view cannot move the grab point.
      gesture={kind:hit.kind,id:hit.id,gripX:hit.action==='height'?hit.x:undefined,action:view.mode==='3d'&&(hit.action==='height'||e.shiftKey)?'height':'plane',planeZ:view.mode==='top'||hit.action==='floor'?0:hit.world[2],world:hit.world.slice(),projection,room:normalizeRoom(getState().room),view,pointerId:e.pointerId,x:e.clientX,y:e.clientY};
      if(hit.kind==='camera')onSelectCamera();else onSelect(hit.id);
      redraw();
    }
    else if(view.mode==='3d')gesture={kind:'orbit',x:e.clientX,y:e.clientY,yaw:view.yaw,pitch:view.pitch,pointerId:e.pointerId};
    if(gesture){try{canvas.setPointerCapture?.(e.pointerId);}catch{}e.preventDefault();}
  }
  function move(e){
    if(disposed||!projection)return;
    if(!gesture){const hit=hitAt(pointer(e));canvas.style.cursor=hit?(hit.action==='height'?'ns-resize':'move'):normalizeView(getView()).mode==='3d'?'grab':'default';return;}
    if(e.pointerId!==gesture.pointerId)return;
    // Client-space deltas stay stable if selection or responsive layout moves
    // the canvas during a captured drag. Its starting projection stays fixed.
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(!gesture.moved&&Math.hypot(dx,dy)<2)return;gesture.moved=true;e.preventDefault();
    if(gesture.kind==='light'||gesture.kind==='camera'){
      const [x,y,z]=gesture.world;let q;
      if(gesture.action==='height'){
        q={x,y,z:Math.round(clamp(z-dy/gesture.projection.verticalScale,.1,gesture.room.height-.1)*100)/100};
      }else{
        const start=gesture.projection.point([x,y,gesture.planeZ]),position=gesture.projection.planePoint(start.x+dx,start.y+dy,gesture.planeZ);
        q={...clampFloorPosition(position,gesture.room),z};
      }
      if(gesture.kind==='camera')onMoveCamera(q);else onMove(gesture.id,q);
    }
    else onViewChange(normalizeView({mode:'3d',zoom:getView().zoom,yaw:gesture.yaw+dx*.45,pitch:gesture.pitch+dy*.3}));
    redraw();
  }
  function up(e){
    if(!gesture||e&&e.pointerId!==gesture.pointerId)return;
    const id=gesture.pointerId;gesture=null;
    try{canvas.releasePointerCapture?.(id);}catch{}
    canvas.style.cursor=normalizeView(getView()).mode==='3d'?'grab':'default';
  }
  const touchAction=canvas.style.touchAction;canvas.style.touchAction='none';canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('lostpointercapture',up);
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(redraw):null;observer?.observe(canvas);redraw();
  return {redraw,destroy(){disposed=true;up();canvas.style.touchAction=touchAction;observer?.disconnect();for(const [event,fn]of [['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['lostpointercapture',up]])canvas.removeEventListener(event,fn);}};
}
