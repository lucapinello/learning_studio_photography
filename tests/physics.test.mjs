import test from 'node:test';
import assert from 'node:assert/strict';
import {getCameraPose,getSensorSize,makeCameraRay} from '../dist/camera.js';
import {normalizeRoom,normalizeWindows,windowFrame} from '../dist/room.js';
import {renderPortraitPixels,windowIrradiance} from '../dist/simulator.js';
import {createMannequin,isShadowed,roomOccludes,MATERIAL} from '../dist/mannequin.js';

const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
const near=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<=tolerance,`${a} should equal ${b}`);
const camera={position:[.8,-2.6,1.45],target:[0,0,1.2],focalLength:85,iso:100,aperture:5.6,shutter:160};
const scene={view:'portrait',camera,ambient:0,lights:[],windows:[],room:{width:5,depth:4.8,height:2.8,backdropY:1.8},background:.18};

test('perspective center ray aims at the target and the camera basis is orthonormal',()=>{
  const pose=getCameraPose(scene),ray=makeCameraRay(pose,.5,.5,.8);
  const difference=pose.target.map((v,i)=>v-pose.position[i]),length=Math.hypot(...difference);
  ray.direction.forEach((v,i)=>near(v,difference[i]/length));
  for(const basis of [pose.forward,pose.right,pose.up])near(Math.hypot(...basis),1);
  near(dot(pose.forward,pose.right),0);near(dot(pose.forward,pose.up),0);near(dot(pose.up,pose.right),0);
  assert.deepEqual(ray.origin,camera.position);
});

test('doubling focal length halves the image-plane ray slope without moving the viewpoint',()=>{
  const a=getCameraPose(scene),b=getCameraPose({...scene,camera:{...camera,focalLength:170}});
  const slope=pose=>{const ray=makeCameraRay(pose,1,.5,.8);return dot(ray.direction,pose.right)/dot(ray.direction,pose.forward);};
  near(slope(a),2*slope(b));assert.deepEqual(a.position,b.position);assert.deepEqual(a.target,b.target);
});

test('portrait and landscape rays use a centered full-frame crop with matching field of view',()=>{
  assert.deepEqual(getSensorSize(.8),{width:24,height:30});
  assert.deepEqual(getSensorSize(1.5),{width:36,height:24});
  const pose=getCameraPose(scene,.8),edge=makeCameraRay(pose,.5,0,.8);
  near(dot(edge.direction,pose.up)/dot(edge.direction,pose.forward),30/(2*camera.focalLength));
  near(pose.verticalFov,2*Math.atan(30/(2*camera.focalLength)));
});

test('exposure controls do not alter pinhole rays or the explicit camera framing',()=>{
  const a=getCameraPose(scene),b=getCameraPose({...scene,view:'body',camera:{...camera,aperture:11,iso:800,shutter:30}});
  assert.deepEqual(makeCameraRay(a,.2,.8,.8),makeCameraRay(b,.2,.8,.8));
});

test('window samples stay inside every resized wall and face the room interior',()=>{
  const room=normalizeRoom({width:2,depth:2.5,height:2,backdropY:.6});
  for(const wall of ['left','right','front','back']){
    const [w]=normalizeWindows([{wall,width:100,windowHeight:100,height:100,offset:100}],room),frame=windowFrame(w,room);
    const interior=[0,room.backdropY-room.depth/2,room.height/2];
    assert.ok(dot(frame.normal,interior.map((v,i)=>v-frame.center[i]))>0);
    for(const p of [...frame.samples,...frame.corners]){
      assert.ok(p.every(Number.isFinite));
      assert.ok(p[0]>=-room.width/2-1e-8&&p[0]<=room.width/2+1e-8);
      assert.ok(p[1]>=room.backdropY-room.depth-1e-8&&p[1]<=room.backdropY+1e-8);
      assert.ok(p[2]>=0&&p[2]<=room.height);
      near(dot(p.map((v,i)=>v-frame.center[i]),frame.normal),0);
    }
    near(dot(frame.normal,frame.tangent),0);near(dot(frame.normal,frame.bitangent),0);
  }
});

test('shadow rays stop at the source instead of treating geometry behind it as a blocker',()=>{
  const shapes=createMannequin({hair:'none'});
  assert.equal(isShadowed(shapes,0,-2,1.25,0,1,0,.5,-1),false);
  assert.equal(isShadowed(shapes,0,-2,1.25,0,1,0,4,-1),true);
});

const key={id:'A',x:-.8,y:-1,z:1.7,ev:-1,modifier:'softbox',size:.65,gel:'#ffffff',target:[0,0,1.2]};
const smallRender=state=>renderPortraitPixels(state,{width:40,height:50,linear:true});

test('rendered manual flash is unchanged by a normal-sync shutter change',()=>{
  const a=smallRender({...scene,lights:[key]}),b=smallRender({...scene,lights:[key],camera:{...camera,shutter:30}});
  assert.ok(a.data.some((v,i)=>i%4!==3&&v>0));
  assert.deepEqual(a.data,b.data);
});

test('one stop more manual flash equals one stop more ISO in the complete renderer',()=>{
  const a=smallRender({...scene,lights:[{...key,ev:0}]}),b=smallRender({...scene,lights:[key],camera:{...camera,iso:200}});
  assert.deepEqual(a.data,b.data);
});

test('changing the study view does not change light integration with the explicit camera fixed',()=>{
  const a=smallRender({...scene,lights:[key],view:'portrait'}),b=smallRender({...scene,lights:[key],view:'body'});
  assert.deepEqual(a.data,b.data);
});

const daylight={id:'W1',enabled:true,wall:'left',offset:0,height:1.5,width:1.2,windowHeight:1.4,ev:-1,color:'#ffffff'};
const compareLinear=(a,b,operation=(x)=>x)=>{
  assert.equal(a.length,b.length);
  for(let i=0;i<a.length;i++)near(operation(a[i],i),b[i],2e-6);
};

test('one stop longer shutter doubles rendered window illumination in scene-linear RGB',()=>{
  const a=smallRender({...scene,windows:[daylight]}),b=smallRender({...scene,windows:[daylight],camera:{...camera,shutter:80}});
  assert.ok(a.radiance.some(v=>v>.01));compareLinear(a.radiance,b.radiance,v=>2*v);
});

test('window and manual flash add in linear RGB before display tone mapping',()=>{
  const flash=smallRender({...scene,lights:[key]}),window=smallRender({...scene,windows:[daylight]}),both=smallRender({...scene,lights:[key],windows:[daylight]});
  compareLinear(flash.radiance,both.radiance,(v,i)=>v+window.radiance[i]);
  assert.notDeepEqual(flash.data,both.data);assert.notDeepEqual(window.data,both.data);
});

test('changing shutter in a mixed scene changes only the window contribution',()=>{
  const window=smallRender({...scene,windows:[daylight]}),both=smallRender({...scene,lights:[key],windows:[daylight]});
  const longer=smallRender({...scene,lights:[key],windows:[daylight],camera:{...camera,shutter:80}});
  compareLinear(both.radiance,longer.radiance,(v,i)=>v+window.radiance[i]);
});

test('aperture and ISO apply equally to window and flash exposure',()=>{
  const a=smallRender({...scene,lights:[key],windows:[daylight]});
  const b=smallRender({...scene,lights:[key],windows:[daylight],camera:{...camera,iso:200,aperture:5.6*Math.SQRT2}});
  compareLinear(a.radiance,b.radiance);
});

test('window renderer helper remains finite at its plane, emits inward only, and has the diffuse hemisphere bound',()=>{
  const f=windowFrame(daylight,scene.room);
  for(const distance of [0,1e-8,.001,.1,1,10]){
    const point=f.center.map((v,i)=>v+distance*f.normal[i]);
    const e=windowIrradiance(point,f.normal.map(v=>-v),daylight,scene.room);
    assert.ok(Number.isFinite(e)&&e>=0&&e<=Math.PI*.5);
  }
  const behind=f.center.map((v,i)=>v-.1*f.normal[i]);
  near(windowIrradiance(behind,f.normal,daylight,scene.room),0);
});

test('room walls block light beyond the wall while a window opening transmits it',()=>{
  const room=normalizeRoom(scene.room),window={...daylight,offset:.6,height:1},frame={...window,...windowFrame(window,room)};
  assert.equal(roomOccludes([0,0,1],[-1,0,0],4,room,[]),true);
  assert.equal(roomOccludes([0,0,1],[-1,0,0],4,room,[frame]),false);
  assert.equal(roomOccludes([0,0,1],[-1,0,0],2.5,room,[]),false,'source on the wall must not be blocked by its own wall');
});

test('a flash outside the opaque room does not leak into the rendered interior',()=>{
  const image=smallRender({...scene,lights:[{...key,x:-3,modifier:'bare',beam:120}]});
  assert.ok(image.radiance.every(v=>v===0));
});

test('a passive diffuse room surface cannot appear brighter than its uniform window source in linear RGB',()=>{
  const image=smallRender({...scene,background:.9,camera:{...camera,position:[0,-2,1.5],target:[-2,1.8,1.5],focalLength:18},
    windows:[{...daylight,ev:0,width:4.7,windowHeight:2.7,height:1.4}]});
  let source=Infinity,passive=0,sourcePixels=0;
  for(let i=0;i<image.materials.length;i++){
    if(image.materials[i]===MATERIAL.WINDOW){source=Math.min(source,image.radiance[i*3]);sourcePixels++;}
    else passive=Math.max(passive,image.radiance[i*3]);
  }
  assert.ok(sourcePixels>0&&passive>0,'test view must include the source and an illuminated surface');
  assert.ok(passive<=source+1e-6,`passive surface ${passive} exceeds source ${source}`);
});
