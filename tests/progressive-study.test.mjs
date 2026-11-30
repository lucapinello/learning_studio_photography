import test from 'node:test';
import assert from 'node:assert/strict';
import {presets} from '../dist/course.js';
import {addProgressiveLessonSource,progressiveLessonPlan} from '../dist/progressive-study.js';
import {comparisonScene} from '../dist/study-state.js';
import {defaultKit} from '../dist/kit.js';

function customBaseline(){
 const scene=structuredClone(presets.find(preset=>preset.id==='single-light'));
 Object.assign(scene.lights[0],{x:-.72,y:-1.34,z:1.91,ev:.7,size:.8,target:[.12,-.03,1.34]});
 Object.assign(scene,{camera:{iso:400,aperture:4,shutter:80,position:[.4,-2.1,1.37],target:[.1,0,1.23],focalLength:65},subject:{form:'feminine',pose:'hand-hip',hair:'sculpted',hairTone:'chestnut'},view:'body',background:.3,backdrop:{style:'plaster',tint:'#d7bca1'},ambient:.04,room:{width:4,depth:3.2,height:2.4,backdropY:.7},windows:[{id:'W1',enabled:true,wall:'left',ev:-2}],render:{targetSamples:128}});
 return scene;
}

test('fill, accent and background extend the learner baseline without moving existing sources or camera',()=>{
 let scene=customBaseline();
 for(const [lessonId,slot] of [['two-light-fill','B'],['third-light','D'],['four-light-separation','C']]){
  const before=structuredClone(scene),result=addProgressiveLessonSource(scene,lessonId);
  assert.equal(result.available,true);assert.equal(result.slot,slot);assert.deepEqual(scene,before,'input scene was mutated');
  for(const [key,value] of Object.entries(before))if(key!=='lights')assert.deepEqual(result.scene[key],value,`${key} changed`);
  for(const light of before.lights)if(light.id!==slot)assert.deepEqual(result.scene.lights.find(next=>next.id===light.id),light);
  assert.equal(result.scene.lights.find(light=>light.id===slot).on,true);
  assert.notEqual(result.scene.camera,scene.camera,'returned setup shares mutable camera state');
  const without=comparisonScene(result.scene,'without',slot);
  for(const light of before.lights.filter(light=>light.on))assert.deepEqual(without.lights.find(next=>next.id===light.id),light);
  scene=result.scene;
 }
 assert.equal(scene.lights.find(light=>light.id==='C').target[1],.7,'background should aim at current wall');
 assert.ok(scene.lights.find(light=>light.id==='C').y<.7,'new stand must remain inside room');
});

test('additional active lights and repeated additions are never silently overwritten or disabled',()=>{
 const scene=customBaseline();scene.lights.find(light=>light.id==='D').on=true;
 const before=structuredClone(scene),blocked=addProgressiveLessonSource(scene,'two-light-fill');
 assert.equal(blocked.available,false);assert.equal(blocked.scene,null);assert.deepEqual(scene,before);
 scene.lights.find(light=>light.id==='D').on=false;
 const added=addProgressiveLessonSource(scene,'two-light-fill');
 const repeat=addProgressiveLessonSource(added.scene,'two-light-fill');
 assert.equal(repeat.available,false);assert.equal(repeat.scene,null);
 assert.equal(progressiveLessonPlan(scene,'relative-size'),null);
});

test('a custom kit needs every baseline and added source assigned',()=>{
 const scene=customBaseline(),kit=defaultKit();kit.useCustom=true;
 assert.equal(progressiveLessonPlan(scene,'two-light-fill',{kit}).available,true);
 for(const missing of ['A','B']){
  const changed=structuredClone(kit);changed.assignments[missing]='';
  const plan=progressiveLessonPlan(scene,'two-light-fill',{kit:changed});
  assert.equal(plan.available,false);assert.match(plan.reason,new RegExp(missing));
 }
 const changed=structuredClone(kit);changed.assignments.C='';changed.assignments.D='';
 assert.equal(progressiveLessonPlan(scene,'two-light-fill',{kit:changed}).available,true,'unused slots are optional');
});

test('a missing or duplicate baseline slot fails without changing the setup',()=>{
 const scene=customBaseline();scene.lights=scene.lights.filter(light=>light.id!=='B');
 assert.equal(progressiveLessonPlan(scene,'two-light-fill').available,false);
 scene.lights.push({...scene.lights[0]});
 assert.equal(progressiveLessonPlan(scene,'two-light-fill').available,false);
});
