import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE} from '../dist/vendor/mesh-vendor.js';
import {createCpuScene,createMeshCpuPortraitRenderer,isDarkHairTrough} from '../dist/mesh-cpu-renderer.js';

test('a hair trough needs two opposite brighter neighbors and excludes the image border',()=>{
  const rgba=new Uint8ClampedArray(5*5*4);
  function gray(x,y,v){rgba.set([v,v,v,255],(5*y+x)*4);}
  gray(2,2,8);gray(1,2,24);gray(3,2,23);
  assert.equal(isDarkHairTrough(rgba,12,5),false);
  gray(3,2,24);assert.equal(isDarkHairTrough(rgba,12,5),true);
  gray(3,2,8);gray(2,1,24);
  assert.equal(isDarkHairTrough(rgba,12,5),false,'two adjoining bright neighbors form a corner');
  gray(2,3,24);assert.equal(isDarkHairTrough(rgba,12,5),true);
  for(const [x,y] of [[2,0],[0,2],[4,2],[2,4]]){
    rgba.fill(255);gray(x,y,0);
    assert.equal(isDarkHairTrough(rgba,5*y+x,5),false,'even a dark border pixel is excluded');
  }
});

test('only the first visible scalp material qualifies, including the numbered material on the other rig',()=>{
  for(const [frontName,expected] of [['portrait_hair',true],['portrait_hair.001',true],['portrait_eyebrows',false],['portrait_eyelashes',false],['portrait_skin',false]]){
    const root=new THREE.Group(),back=new THREE.MeshStandardMaterial({name:'portrait_hair'});
    const front=new THREE.MeshStandardMaterial({name:frontName,transparent:true,opacity:.6});
    front.userData.coverageHair=true;
    const geometry=new THREE.PlaneGeometry(.5,.5);
    for(const [material,z] of [[back,0],[front,.1]]){
      const plane=new THREE.Mesh(geometry,material);plane.position.set(0,1,z);root.add(plane);
    }
    const scene=createCpuScene(root,{lights:[],windows:[],ambient:0}),first={};
    scene.trace([0,-1,1],[0,1,0],0,0,1,first);
    assert.equal(first.scalpHair,expected,frontName);
    scene.trace([1,-1,1],[0,1,0],0,0,1,first);
    assert.equal(first.scalpHair,false,'a missed ray clears reused metadata');
    scene.dispose();geometry.dispose();front.dispose();back.dispose();
  }
});

test('a new exposure during hair refinement keeps its preview and cannot publish the old final', {timeout:15000}, async t=>{
  const previousDocument=globalThis.document;
  const paints=[],readiness=[],statuses=[];
  const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}};
  globalThis.document={visibilityState:'hidden',createElement:()=>({getContext:()=>ctx})};
  const canvas={width:64,height:320,getBoundingClientRect:()=>({width:64,height:320}),
    getContext:()=>({drawImage(backing){paints.push(backing.height);}}),setAttribute(){}};
  const group=new THREE.Group(),geometry=new THREE.PlaneGeometry(.12,.3);
  // A fine texture on the synthetic scalp creates dark troughs without loading a character.
  const bytes=new Uint8Array(128*4);
  for(let x=0;x<128;x++){const value=x%5===0?4:230;bytes.set([value,value,value,255],x*4);}
  const texture=new THREE.DataTexture(bytes,128,1),material=new THREE.MeshStandardMaterial({name:'portrait_hair',map:texture});
  const plane=new THREE.Mesh(geometry,material);plane.position.y=1.12;group.add(plane);
  const state={subject:{form:'masculine',pose:'neutral'},camera:{iso:100,aperture:5.6,shutter:160},
    lights:[{id:'key',on:true,x:0,y:-1,z:1.15,modifier:'bare',ev:0,target:[0,0,1.12],gel:'#ffffff'}],
    ambient:0,render:{lightQuality:'balanced',renderScale:.5}};
  let startReplacement,finish,fail;
  const atRefinement=new Promise(resolve=>{startReplacement=resolve;});
  const finished=new Promise((resolve,reject)=>{finish=resolve;fail=reject;});
  const controller=await createMeshCpuPortraitRenderer(canvas,{
    loadCharacterModule:async()=>({loadCharacter:async()=>({group}),applyCharacterPose(){},disposeCharacter(){}}),
    onCaptureReady:ready=>readiness.push(ready),onError:fail,
    onStatus:s=>{statuses.push(s);if(s.startsWith('Refining hair detail'))startReplacement();if(s.startsWith('Detailed model ready'))finish();}
  });
  t.after(()=>{controller.dispose();geometry.dispose();material.dispose();texture.dispose();if(previousDocument)globalThis.document=previousDocument;else delete globalThis.document;});
  await controller.update(state);await atRefinement;
  assert.deepEqual(paints,[96,224,320]);assert.deepEqual(readiness,[false,true]);
  const replacement=controller.update({...state,lights:[]});
  assert.equal(readiness[2],false,'changing the scene invalidates the previous capture before its replacement can paint');
  await replacement;await finished;
  assert.deepEqual(paints,[96,224,320,96,224,320]);
  assert.deepEqual(readiness,[false,true,false,true]);
  assert.equal(statuses.filter(s=>s.startsWith('Detailed model ready')).length,1);
});
