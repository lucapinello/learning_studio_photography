import test from 'node:test';
import assert from 'node:assert/strict';
import {meshLightDescriptors} from '../dist/mesh-renderer.js';
import {THREE} from '../dist/vendor/mesh-vendor.js';
import {createCpuScene} from '../dist/mesh-cpu-renderer.js';

const near=(actual,expected,tolerance=1e-10)=>assert.ok(Math.abs(actual-expected)<=tolerance*Math.max(1,Math.abs(expected)),`${actual} should equal ${expected}`);
const camera={iso:100,aperture:5.6,shutter:160};
const flash={id:'key',on:true,modifier:'softbox',size:.8,x:-1,y:-1,z:1.7,target:[0,0,1.25],ev:0};
const window={id:'daylight',enabled:true,wall:'left',width:1,windowHeight:1.2,height:1.5,ev:0,color:'#ffffff'};
const state={camera,lights:[flash,{...flash,id:'rim',modifier:'snoot',beam:14}],windows:[window],ambient:.2};
const descriptors=input=>new Map(meshLightDescriptors(input).map(light=>[light.id,light]));

test('mesh exposure separates flash energy from continuous-light shutter duration',()=>{
  const reference=descriptors(state),longer=descriptors({...state,camera:{...camera,shutter:80}});
  for(const id of ['key','rim'])near(longer.get(id).intensity,reference.get(id).intensity);
  for(const id of ['daylight','room-ambient'])near(longer.get(id).intensity,2*reference.get(id).intensity);
});

test('mesh exposure obeys one-stop changes without altering source geometry',()=>{
  const reference=descriptors(state);
  const brighter=descriptors({...state,lights:state.lights.map(light=>({...light,ev:light.ev+1})),windows:[{...window,ev:1}],ambient:.4});
  const compensated=descriptors({...state,camera:{...camera,iso:200,aperture:5.6*Math.SQRT2}});
  for(const [id,light] of reference){
    near(brighter.get(id).intensity,2*light.intensity);
    near(compensated.get(id).intensity,light.intensity);
    assert.deepEqual(brighter.get(id).position,light.position);
  }
});

test('larger flash softbox spreads fixed source strength across a larger emitter',()=>{
  const small=meshLightDescriptors({camera,lights:[flash]})[0];
  const large=meshLightDescriptors({camera,lights:[{...flash,size:1.6}]})[0];
  near(large.area,4*small.area);
  near(large.intensity,small.intensity/4);
  near(large.intensity*large.area,small.intensity*small.area);
});

test('larger window preserves source radiance and increases emitting area',()=>{
  const small=meshLightDescriptors({camera,windows:[window]})[0];
  const large=meshLightDescriptors({camera,windows:[{...window,width:2}]})[0];
  near(large.intensity,small.intensity);
  near(large.area,2*small.area);
});

test('finite spotlight emitter remains at the physical stand rather than the virtual cone apex',()=>{
  for(const light of [{...flash,grid:true,beam:60},{...flash,modifier:'snoot',beam:14}]){
    const descriptor=meshLightDescriptors({camera,lights:[light]})[0];
    const displacement=descriptor.target.map((v,i)=>v-descriptor.position[i]);
    const length=Math.hypot(...displacement),direction=displacement.map(v=>v/length);
    // The pinned path tracer advances its sampled disk from the cone apex by
    // radius/tan(half-angle). Recover the intended physical source center.
    const reconstructed=descriptor.virtualPosition.map((v,i)=>v+direction[i]*descriptor.radius/Math.tan(descriptor.angle));
    for(let axis=0;axis<3;axis++)near(reconstructed[axis],descriptor.position[axis]);
    near(descriptor.intensity,1);
  }
});

test('window emitters face into the studio on each wall after coordinate conversion',()=>{
  const expected={left:[1,0,0],right:[-1,0,0],back:[0,0,1],front:[0,0,-1]};
  for(const [wall,direction] of Object.entries(expected)){
    const source=meshLightDescriptors({windows:[{...window,wall}]})[0];
    source.target.forEach((value,axis)=>near(value-source.position[axis],direction[axis]));
  }
});

test('all sources disabled produces no hidden illuminating environment',()=>{
  assert.deepEqual(meshLightDescriptors({...state,lights:state.lights.map(light=>({...light,on:false})),windows:[{...window,enabled:false}],ambient:0}),[]);
});

test('room ambient is an explicit downward ceiling source with continuous exposure',()=>{
  const room={width:6,depth:5,height:3,backdropY:2};
  const source=meshLightDescriptors({camera,room,ambient:.2})[0];
  assert.equal(source.ambient,true);
  near(source.position[1],2.975);
  assert.ok(source.target[1]<source.position[1]);
  near(source.position[0],source.target[0]);
  near(source.position[2],source.target[2]);
  near(source.area,5.9*4.9);
  near(source.intensity,.2);
});

function matteTarget(t){
  const group=new THREE.Group();
  const material=new THREE.MeshStandardMaterial({color:new THREE.Color().setRGB(.5,.5,.5),roughness:.7});
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(2,2),material);plane.position.y=1;group.add(plane);
  t.after(()=>group.traverse(mesh=>{mesh.geometry?.dispose();mesh.material?.map?.dispose();mesh.material?.dispose();}));
  return {group,plane};
}
const axialFlash={id:'key',on:true,modifier:'bare',x:0,y:-1,z:1,target:[0,0,1],ev:0,gel:'#ffffff',beam:70};
const cpuState={camera,lights:[],windows:[],ambient:0,background:0};
function pixel(group,state,origin=[0,-2.5,1]){
  const scene=createCpuScene(group,{...cpuState,...state});
  try{return scene.trace(origin,[0,1,0]);}finally{scene.dispose();}
}

test('software mesh shading is black with all sources off and adds independent lights in linear RGB',t=>{
  const {group}=matteTarget(t);
  assert.deepEqual(pixel(group,{}),[0,0,0]);
  const one=pixel(group,{lights:[axialFlash]});
  const two=pixel(group,{lights:[axialFlash,{...axialFlash,id:'fill'}]});
  assert.ok(one.every(value=>value>0));
  two.forEach((value,channel)=>near(value,2*one[channel]));
});

test('software mesh point illumination quarters when source distance doubles',t=>{
  const {group}=matteTarget(t);
  const close=pixel(group,{lights:[axialFlash]}),far=pixel(group,{lights:[{...axialFlash,y:-2}]});
  far.forEach((value,channel)=>near(value,close[channel]/4));
});

test('software mesh pixels preserve flash while shutter doubles window and ceiling illumination',t=>{
  const {group}=matteTarget(t),longCamera={...camera,shutter:80};
  for(const source of [{lights:[axialFlash]},{windows:[{...window,wall:'front'}]},{ambient:.2}]){
    const reference=pixel(group,source),longer=pixel(group,{...source,camera:longCamera});
    const multiplier=source.lights?1:2;
    assert.ok(reference.every(value=>value>0));
    longer.forEach((value,channel)=>near(value,multiplier*reference[channel]));
  }
});

test('software mesh near-window irradiance remains bounded by a diffuse hemisphere',t=>{
  const {group,plane}=matteTarget(t);
  plane.position.z=2.99; // Studio y=-2.99: one centimetre inside the front window.
  const value=pixel(group,{windows:[{...window,wall:'front'}]},[0,-2.995,1]);
  assert.ok(value.every(channel=>channel>0&&channel<=2.2*.5*Math.PI+1e-8));
});

test('software ceiling fill uses the same radiance and dimensions as the GPU emitter',t=>{
  const {group,plane}=matteTarget(t);
  plane.rotation.x=-Math.PI/2;plane.position.z=.6; // Upward face under the room center.
  const scene=createCpuScene(group,{...cpuState,ambient:.2});
  const rgb=scene.trace([0,-.6,2],[0,0,-1]);scene.dispose();
  const source=meshLightDescriptors({...cpuState,ambient:.2})[0];
  // Independent midpoint quadrature of the projected-solid-angle integral
  // for two parallel planes, away from its near-field singular limit.
  const n=120,h=source.position[1]-1,cell=source.width*source.height/(n*n);
  let irradiance=0;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=((x+.5)/n-.5)*source.width,v=((y+.5)/n-.5)*source.height;
    irradiance+=h*h/(h*h+u*u+v*v)**2*cell;
  }
  const expected=2.2*.5*source.intensity*irradiance;
  rgb.forEach(value=>near(value,expected,3e-5));
});

test('transparent hair-card texels let shadow rays through while opaque texels block',t=>{
  const {group}=matteTarget(t),light={...axialFlash,x:-1};
  const unblocked=pixel(group,{lights:[light]});
  const texture=new THREE.DataTexture(new Uint8Array([255,255,255,0]),1,1);texture.needsUpdate=true;
  const card=new THREE.Mesh(new THREE.PlaneGeometry(.5,.5),new THREE.MeshStandardMaterial({map:texture,alphaTest:.5}));
  card.position.set(-.5,1,.5);group.add(card);
  const transparent=pixel(group,{lights:[light]});
  transparent.forEach((value,channel)=>near(value,unblocked[channel]));
  // Replace the image object so a cached pixel view cannot hide the edit.
  const opaqueTexture=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);opaqueTexture.needsUpdate=true;
  card.material.map=opaqueTexture;texture.dispose();
  assert.deepEqual(pixel(group,{lights:[light]}),[0,0,0]);
});
