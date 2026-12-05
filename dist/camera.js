import {poseDrop,poseMark} from './pose-directions.js?v=0.7.63';
// Perspective full-frame camera, with a centered crop matching the canvas.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finiteVector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
const normalize=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const CAMERA_FRAMING={
  portrait:{span: .60,target:[0,0,1.12],focalLength:85},
  detail:{span: .34,target:[0,0,1.245],focalLength:85},
  body:{span:1.25,target:[0,0,.89],focalLength:50}
};
export function getSensorSize(aspect=.8){
  const a=Math.max(.1,Number(aspect)||.8),fullWidth=a<=1?24:36,fullHeight=a<=1?36:24;
  const width=Math.min(fullWidth,fullHeight*a);return {width,height:width/a};
}
export function getCameraPose(state={},aspect=.8){
  const camera=state.camera||{},framing=CAMERA_FRAMING[state.view]||CAMERA_FRAMING.portrait;
  const explicit=finiteVector(camera.position);
  let focalLength=clamp(Number(camera.focalLength)||framing.focalLength,18,200);
  const target=finiteVector(camera.target)?camera.target.slice():framing.target.slice();
  // Manual camera marks stay fixed. Automatic framing follows the eye line.
  if(!finiteVector(camera.target)){
    const pose=state.subject?.pose;
    // Keep the wider seat-and-feet composition steady across the series.
    if(state.view==='body')target[2]-=poseDrop(pose);
    else poseMark(pose).forEach((v,i)=>target[i]+=v);
  }
  const sensor=getSensorSize(aspect);
  let distance=framing.span*framing.focalLength/sensor.height;
  if(!explicit&&state.room){
    const front=(Number(state.room.backdropY)||1.8)-(Number(state.room.depth)||4.8);
    distance=Math.max(.45,Math.min(distance,target[1]-front-.15));
    if(!Number(camera.focalLength))focalLength=clamp(Math.min(focalLength,sensor.height*distance/framing.span),18,200);
  }
  const position=explicit?camera.position.slice():[target[0],target[1]-distance,target[2]];
  let forward=normalize(target.map((v,i)=>v-position[i]));
  if(Math.hypot(...target.map((v,i)=>v-position[i]))<.001)forward=[0,1,0];
  const right=normalize(cross(forward,Math.abs(forward[2])>.995?[0,1,0]:[0,0,1])),up=normalize(cross(right,forward));
  return {position,target,focalLength,forward,right,up,sensorWidth:sensor.width,sensorHeight:sensor.height,verticalFov:2*Math.atan(sensor.height/(2*focalLength)),explicit};
}
export function makeCameraRay(pose,u,v,aspect=.8){
  const sensor=getSensorSize(aspect),tangent=sensor.height/(2*pose.focalLength),x=(2*u-1)*Math.max(.05,aspect)*tangent,y=(1-2*v)*tangent;
  return {origin:pose.position.slice(),direction:normalize(pose.forward.map((n,i)=>n+pose.right[i]*x+pose.up[i]*y))};
}
export function cameraPositionFromOrbit({azimuth=0,distance=3,height=1.2,target=[0,0,1.2]}={}){
  const a=azimuth*Math.PI/180;
  return [target[0]+Math.sin(a)*distance,target[1]-Math.cos(a)*distance,height];
}
