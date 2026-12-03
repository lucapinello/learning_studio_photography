import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE} from '../dist/vendor/mesh-vendor.js';
import {createMeshCpuPortraitRenderer} from '../dist/mesh-cpu-renderer.js';

const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};

test('GPU-only edits retain pending and completed software images while real image changes still render',async t=>{
  const originalDocument=globalThis.document,originalDpr=globalThis.devicePixelRatio;
  const draws=[],statuses=[],finishedFlags=[],loaded=deferred(),finished=deferred();let width=100,height=500,loadCalls=0;
  const backingContext={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}};
  globalThis.document={visibilityState:'hidden',createElement:()=>({getContext:()=>backingContext})};
  globalThis.devicePixelRatio=1;
  const canvas={width:0,height:0,getBoundingClientRect:()=>({width,height}),getContext:()=>({drawImage(source){draws.push([source.width,source.height]);}}),setAttribute(){}};
  const group=new THREE.Group(),geometry=new THREE.PlaneGeometry(1,1),material=new THREE.MeshStandardMaterial();group.add(new THREE.Mesh(geometry,material));
  const controller=await createMeshCpuPortraitRenderer(canvas,{
    loadCharacterModule:async()=>({loadCharacter:()=>{loadCalls++;return loaded.promise;},applyCharacterPose(){},disposeCharacter(){}}),
    onStatus:(message,complete)=>{statuses.push(message);finishedFlags.push(complete);if(message.startsWith('Detailed model ready'))finished.resolve();}
  });
  t.after(()=>{controller.dispose();geometry.dispose();material.dispose();if(originalDocument===undefined)delete globalThis.document;else globalThis.document=originalDocument;if(originalDpr===undefined)delete globalThis.devicePixelRatio;else globalThis.devicePixelRatio=originalDpr;});
  const state={subject:{form:'feminine',pose:'neutral'},camera:{iso:100,aperture:5.6,shutter:160},lights:[],ambient:0,render:{preset:'fast'}};
  const first=controller.update(state);
  const gpuOnly={...state,render:{preset:'fast',targetSamples:512,lightBounces:6}};
  assert.equal(controller.update(gpuOnly),first,'do not cancel an in-flight model load for GPU preferences');
  assert.equal(loadCalls,1);
  loaded.resolve({group});assert.equal((await first).cancelled,false);
  assert.equal(controller.update(gpuOnly),first,'keep the first image and pending finer passes');
  await finished.promise;
  assert.equal(draws.length,3,'all original refinement passes completed');
  assert.ok(finishedFlags.slice(0,-1).every(flag=>flag===false),'intermediate frames stay drafts');
  assert.equal(finishedFlags.at(-1),true);
  statuses.length=0;
  assert.equal(controller.update(gpuOnly),first,'completed image also survives GPU-only changes');
  assert.match(statuses.at(-1),/^Detailed model ready/,'a recreated status/loader panel receives the existing image status');
  assert.equal(draws.length,3,'replaying status does not redraw the image');
  assert.equal(finishedFlags.at(-1),true,'retained images keep their final download label');

  const detail={...gpuOnly,render:{...gpuOnly.render,lightQuality:'high'}};
  const moreDetail=controller.update(detail);assert.notEqual(moreDetail,first);assert.equal((await moreDetail).cancelled,false);
  const resolution={...detail,render:{...detail.render,renderScale:.75}};
  const higherResolution=controller.update(resolution);assert.notEqual(higherResolution,moreDetail);await higherResolution;
  const exposure={...resolution,camera:{...resolution.camera,iso:200}};
  const changedScene=controller.update(exposure);assert.notEqual(changedScene,higherResolution);await changedScene;
  width=140;
  const resized=controller.update(exposure);assert.notEqual(resized,changedScene);await resized;
  assert.equal(canvas.width,140);
  globalThis.devicePixelRatio=2;
  const newPixelRatio=controller.update(exposure);assert.notEqual(newPixelRatio,resized);await newPixelRatio;
  assert.equal(canvas.width,210,'pixel ratio remains capped at 1.5');
  assert.equal(loadCalls,1,'image changes retain the same character asset');
});
