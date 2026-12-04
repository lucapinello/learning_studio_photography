import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_ROOM,normalizeRoom,normalizeWindow,normalizeWindows,windowFrame} from '../dist/room.js';
import {lightFloorDistanceLimit} from '../dist/studio-controls.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
test('the light distance limit follows the selected direction to the nearest wall',()=>{
  const angle=-45;
  const limit=lightFloorDistanceLimit(DEFAULT_ROOM,angle);
  const radians=angle*Math.PI/180;
  near(limit*Math.sin(radians),-2.4);
  near(-limit*Math.cos(radians),-2.4);

  const room={width:4,depth:7,backdropY:1};
  for(const [direction,expected] of [[0,5.9],[90,1.9],[-90,1.9],[180,.9],[-180,.9],[135,.9*Math.SQRT2]]){
    near(lightFloorDistanceLimit(room,direction),expected);
  }
});
test('room bounds stay finite and retain space on both sides of the subject',()=>{
  assert.deepEqual(normalizeRoom(),DEFAULT_ROOM);
  assert.deepEqual(normalizeRoom({width:99,depth:-5,height:Infinity,backdropY:99}),{width:10,depth:2.5,height:2.8,backdropY:1.9});
  assert.deepEqual(normalizeRoom(null),DEFAULT_ROOM);
});
test('resizing keeps every opening within its wall and above the floor',()=>{
  const room=normalizeRoom({width:2,depth:2.5,height:2,backdropY:1});
  for(const wall of ['left','right','back','front']){
    const w=normalizeWindow({wall,offset:99,height:99,width:99,windowHeight:99},room),f=windowFrame(w,room);
    for(const [x,y,z] of f.corners){
      assert.ok(x>=-room.width/2-1e-9&&x<=room.width/2+1e-9);
      assert.ok(y>=room.backdropY-room.depth-1e-9&&y<=room.backdropY+1e-9);
      assert.ok(z>=.05-1e-9&&z<=room.height-.05+1e-9);
    }
  }
});
test('all window normals point inward and horizontal offsets follow their wall',()=>{
  const room=normalizeRoom(),inside=[0,room.backdropY-room.depth/2,1.5];
  for(const wall of ['left','right','back','front']){
    const a=windowFrame({wall,offset:0},room),b=windowFrame({wall,offset:.2},room);
    assert.ok(a.normal.reduce((n,v,i)=>n+v*(inside[i]-a.center[i]),0)>0);
    a.tangent.forEach((n,i)=>near(b.center[i]-a.center[i],n*.2));
    near(a.normal.reduce((n,v,i)=>n+v*a.tangent[i],0),0);
    assert.deepEqual(a.bitangent,[0,0,1]);
  }
});
test('nine equal-area samples are symmetric and strictly inside the aperture',()=>{
  const f=windowFrame({wall:'back',offset:.4,width:1.8,windowHeight:1.2,height:1.4});
  assert.equal(f.samples.length,9);
  for(let axis=0;axis<3;axis++)near(f.samples.reduce((sum,p)=>sum+p[axis],0)/9,f.center[axis]);
  for(const p of f.samples){near(p[1],1.8);assert.ok(Math.abs(p[0]-f.center[0])<f.width/2);assert.ok(Math.abs(p[2]-f.center[2])<f.height/2);}
  near(f.width*f.height/9,.24);
});
test('window lists cap cost, keep IDs unique, and preserve disabled continuous sources',()=>{
  const windows=normalizeWindows([{id:'a',enabled:false,ev:-3},{id:'a',color:'bad'},null,{},{}]);
  assert.equal(windows.length,4);assert.equal(new Set(windows.map(w=>w.id)).size,4);
  assert.equal(windows[0].enabled,false);assert.equal(windows[0].ev,-3);assert.equal(windows[1].color,'#dbe9ff');
  assert.deepEqual(normalizeWindows(null),[]);
});

import {roomEditSession,editStudioCamera} from '../dist/studio-controls.js';
import {getCameraPose} from '../dist/camera.js';
import {presets} from '../dist/course.js';

test('room dimensions can be entered in any order without losing framing or flash placement',()=>{
 const reference=structuredClone(presets[0]);
 const resize=order=>{const edit=roomEditSession();return order.reduce((s,[key,value])=>edit(s,key,value).scene,reference);};
 const settings=[['width',2.83],['depth',2.5],['height',2.4],['backdropY',.7]];
 const first=resize(settings),second=resize(settings.reverse());
 assert.deepEqual(first,second);assert.equal(first.room.width,2.83);
 assert.deepEqual(first.lights[0],reference.lights[0]);
 const camera=getCameraPose(first);
 assert.equal(camera.explicit,false);near(camera.position[1],-1.65);near(camera.focalLength,82.5);
});
test('a temporary squeeze restores manual placement, while a later light edit takes precedence',()=>{
 const start=editStudioCamera(presets[0],'distance',2.2),edit=roomEditSession();
 let scene=edit(start,'depth',2.5).scene;
 near(scene.camera.position[1],-.6);
 scene=edit(scene,'depth',4.8).scene;
 assert.deepEqual(scene.camera,start.camera);
 scene.lights[0].x=-.35;
 scene=edit(scene,'width',3.2).scene;
 near(scene.lights[0].x,-.35);
});
