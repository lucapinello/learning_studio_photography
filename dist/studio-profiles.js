import {poseMark} from './pose-directions.js?v=0.7.63';
import {normalizeRoom,normalizeWindows} from './room.js';
import {resizeStudioRoom} from './studio-controls.js?v=0.7.63';
import {getCameraPose,makeCameraRay} from './camera.js?v=0.7.63';
import {aimFrame} from './studio-plan.js?v=1.0.4';
import {BACKDROPS} from './study-state.js?v=0.7.44';

export const storageKey='workshop-studios-v1';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const num=(n,a,b,f)=>Number.isFinite(n)?clamp(n,a,b):f;
const pick=(value,list,f)=>list.includes(value)?value:f;
const walls=['left','right','front','back'];
export function normalizeProfile(input){
  const p=input||{},room=normalizeRoom(p.room);
  const windows=normalizeWindows(p.windows,room).map((w,i)=>({...w,id:'W'+(i+1),
    color:typeof w.color==='string'?w.color:'#dbe9ff'}));
  const zones=(Array.isArray(p.zones)?p.zones:[]).slice(0,8).map(z=>z?.kind==='door'?
    {kind:'door',wall:pick(z.wall,walls,'left'),offset:num(z.offset,-5,5,0),width:num(z.width,.3,3,.9)}:
    {kind:'furniture',x:num(z?.x,-5,5,0),y:num(z?.y,-10,10,0),width:num(z?.width,.1,10,1),depth:num(z?.depth,.1,10,.6)});
  return {name:typeof p.name==='string'?p.name.trim().slice(0,40):'',room,windows,zones,
    ambient:num(p.ambient,0,.25,0),background:num(p.background,.01,.9,.18),
    backdrop:{style:pick(p.backdrop?.style,['paper','canvas','plaster'],'paper'),
      tint:typeof p.backdrop?.tint==='string'&&/^#[0-9a-f]{6}$/i.test(p.backdrop.tint)?p.backdrop.tint:'#ffffff'},
    backdropPreset:pick(p.backdropPreset,Object.keys(BACKDROPS),'custom'),
    width:num(p.width,.3,12,2.7),height:num(p.height,.3,6,2.4),
    stands:Math.floor(num(p.stands,0,4,4)),maxHeight:num(p.maxHeight,.5,4.5,2.4),diameter:num(p.diameter,.2,2,.8),
    booms:Object.fromEntries([...'ABCD'].map(id=>[id,{reach:num(p.booms?.[id]?.reach,0,2,0),
      angle:num(p.booms?.[id]?.angle,-180,180,0)}]))};
}
export function readProfiles(raw){
  try{
    const data=JSON.parse(raw),profiles=[];
    for(const p of (Array.isArray(data?.profiles)?data.profiles:[]).slice(0,12)){
      const profile=normalizeProfile(p);
      if(profile.name&&!profiles.some(v=>v.name===profile.name))profiles.push(profile);
    }
    return {profiles,active:profiles.find(p=>p.name===data.active)?.name||''};
  }catch{return {profiles:[],active:''};}
}
export function floorZones(profile,room){
  return profile.zones.map((z,i)=>{
    if(z.kind==='furniture')return {...z,label:'Furniture '+(i+1)};
    const side=['left','right'].includes(z.wall),s=z.width;
    const edge=(z.wall==='left'?-1:1)*(room.width-s)/2;
    return {label:'Door '+(i+1),width:s,depth:s,x:side?edge:z.offset,
      y:side?room.backdropY-room.depth/2+z.offset:room.backdropY-(z.wall==='front'?room.depth-s/2:s/2)};
  });
}
export function standFor(light,profile){
  const boom=profile.booms[light.id],radians=boom.angle*Math.PI/180;
  return {x:light.x+boom.reach*Math.sin(radians),y:light.y-boom.reach*Math.cos(radians),r:profile.diameter/2};
}
const radius=l=>l.modifier==='softbox'?l.size/2:.05;
export function adaptStudio(input,profile){
  const {scene,adjusted}=resizeStudioRoom(input,profile.room);
  const notes=adjusted.includes('camera')?['Camera framing adjusted to room depth.']:[];
  const {width,height,depth,backdropY}=scene.room;
  for(const l of scene.lights){
    const original=input.lights.find(o=>o.id===l.id);
    const r=radius(l),stand=standFor({...l,x:0,y:0},profile);
    // Intersect bounds for the head and offset stand. Keep the head in the room
    // when no placement can satisfy both, then report the stand conflict.
    function fit(value,min,max,offset){
      const low=Math.max(min+r,min+stand.r-offset),high=Math.min(max-r,max-stand.r-offset);
      return low<=high?clamp(value,low,high):clamp(value,min+.1,max-.1);
    }
    l.x=fit(l.x,-width/2,width/2,stand.x);
    l.y=fit(l.y,backdropY-depth,backdropY,stand.y);
    l.z=clamp(l.z,Math.min(r,profile.maxHeight),Math.min(height-r,profile.maxHeight));
    if(l.on&&['x','y','z'].some(k=>Math.abs(l[k]-original[k])>.001))notes.push(l.id+' moved to fit the room or stand. Recheck shadows and power.');
  }
  if(Math.abs(profile.background-(input.background??.18))>.01){
    notes.push('Studio backdrop reflectance is '+Math.round(profile.background*100)+'%. The original setup uses '+Math.round((input.background??.18)*100)+'%. Adjust it in Backdrop to match.');
  }else if(profile.backdrop.style!==(input.backdrop?.style||'paper')||profile.backdrop.tint!==(input.backdrop?.tint||'#ffffff')){
    notes.push('Studio backdrop material or tint differs from the original setup.');
  }
  if(Math.abs(profile.ambient-(input.ambient??0))>.001)notes.push('Studio ambient fill differs from the starting setup.');
  const daylight=scene.windows.some(w=>w.enabled);
  if(daylight&&!profile.windows.some(w=>w.enabled))notes.push('This lesson needs daylight. No window is on in this studio.');
  if(!daylight&&profile.windows.some(w=>w.enabled))notes.push('Studio daylight is on. Switch windows off for a flash-only comparison.');
  for(const k of ['windows','ambient','backdrop','background','backdropPreset'])scene[k]=structuredClone(profile[k]);
  return {scene,notes};
}
function coversFrame(scene,p,room){
  const camera=getCameraPose(scene);
  for(const u of [0,1])for(const v of [0,1]){
    const {origin,direction}=makeCameraRay(camera,u,v);
    if(direction[1]<=0)return false;
    const t=(room.backdropY-origin[1])/direction[1];
    const z=origin[2]+direction[2]*t;
    if(t<0||Math.abs(origin[0]+direction[0]*t)>p.width/2||z>p.height||z<0)return false;
  }
  return true;
}
// Check the emitting disk against the portrait frustum, separately from
// conservative stand footprints. A hidden lamp behind the sitter is allowed.
export function blocksView(camera,light){
  if(light.modifier!=='softbox')return false;
  const {origin,direction:n,u,v}=aimFrame(light);
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const relative=p=>p.map((x,i)=>x-camera.position[i]);
  const far=dot(relative(camera.target),camera.forward);
  const r=light.size/2,center=relative(origin);
  const d=dot(center,camera.forward);
  if(d+r<=0||d-r>=far)return false;
  // Catch a large box covering the entire frame.
  const t=dot(center,n)/dot(camera.forward,n);
  if(t>0&&t<far&&Math.hypot(...center.map((x,i)=>x-camera.forward[i]*t))<r)return true;
  // Sample the rim, including the near and far depth limits.
  for(let i=0;i<64;i++){
    const a=i*Math.PI/32;
    const p=center.map((x,k)=>x+r*(u[k]*Math.cos(a)+v[k]*Math.sin(a)));
    const depth=dot(p,camera.forward);
    if(depth>0&&depth<far&&Math.abs(dot(p,camera.right))*2*camera.focalLength<depth*camera.sensorWidth&&
      Math.abs(dot(p,camera.up))*2*camera.focalLength<depth*camera.sensorHeight)return true;
  }
  return false;
}
export function fitChecks(scene,p,kitScene=scene){
  const room=normalizeRoom(scene.room),issues=[],zones=floorZones(p,room);
  const outside=(x,y,w,d)=>Math.abs(x)+w>room.width/2+.001||y+d>room.backdropY+.001||y-d<room.backdropY-room.depth-.001;
  const intersects=(o,z)=>Math.hypot(Math.max(0,Math.abs(o.x-z.x)-z.width/2),Math.max(0,Math.abs(o.y-z.y)-z.depth/2))<o.r;
  const overlaps=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r-.001;
  if(p.width>room.width||p.height>room.height)issues.push('Backdrop exceeds the wall dimensions.');
  if(!coversFrame(scene,p,room))issues.push('The backdrop may leave edges visible in a 4×5 portrait.');
  const camera=getCameraPose(scene),[x,y,z]=camera.position;
  const [hx,hy,hz]=poseMark(scene.subject?.pose);
  const objects=[{x,y,r:.15,label:'Camera'},{x:0,y:0,r:.23,label:'Sitter'}];
  const lights=kitScene.lights.filter(l=>l.on);
  if(lights.length>p.stands)issues.push(lights.length+' lights on, '+p.stands+' stands available.');
  for(const l of scene.lights){
    if(l.on&&kitScene.lights.some(k=>k.id===l.id&&k.kitMissing))issues.push(l.id+' needs a light assignment in Your kit.');
  }
  for(const l of lights){
    const r=radius(l),stand=standFor(l,p);
    if(blocksView(camera,l))issues.push(l.id+' softbox enters the camera frame. Move it up or to the side and check the lens view.');
    if(Math.hypot(l.x-hx,l.y-hy,l.z-1.25-hz)<r+.14)issues.push(l.id+' modifier may touch the sitter’s head.');
    if(Math.hypot(l.x-x,l.y-y,l.z-z)<r+.12)issues.push(l.id+' modifier may touch the camera.');
    if(outside(l.x,l.y,r,r)||l.z+r>room.height+.001||l.z-r<0)issues.push(l.id+' modifier extends outside the room.');
    if(l.z>p.maxHeight+.001)issues.push(l.id+' exceeds stand height.');
    if(outside(stand.x,stand.y,stand.r,stand.r))issues.push(l.id+' stand crosses a wall.');
    const item={...stand,label:l.id+' stand'};
    for(const o of objects)if(overlaps(item,o))issues.push(item.label+' overlaps '+o.label+'.');
    objects.push(item);
  }
  for(const [i,l] of lights.entries())for(const b of lights.slice(i+1)){
    if(Math.hypot(l.x-b.x,l.y-b.y,l.z-b.z)<radius(l)+radius(b))issues.push(l.id+' and '+b.id+' modifiers may touch.');
  }
  for(const z of zones){
    if(outside(z.x,z.y,z.width/2,z.depth/2))issues.push(z.label+' extends outside the room.');
    for(const o of objects)if(intersects(o,z))issues.push(o.label+' overlaps '+z.label+'.');
  }
  return issues;
}
