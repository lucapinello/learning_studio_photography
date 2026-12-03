import test from 'node:test';
import assert from 'node:assert/strict';
import {assignmentAdvice,sizeExercise,defaultKit,starterKit,normalizeKit,referenceLight,kitModifierName,serializeKit,parseKitJSON,applyKitToScene} from '../dist/kit.js';
import {kitEditorMarkup} from '../dist/kit-ui.js';
import {lightMeasurement} from '../dist/studio-feedback.js';
import {addProgressiveLessonSource} from '../dist/progressive-study.js';
import {lessons,presets,createReferenceScene} from '../dist/course.js';

const scene=id=>{
  const lesson=lessons.find(l=>l.id===id);
  return createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
};
const kit=normalizeKit({...starterKit(2),modifiers:{box65:{cm:60,name:'My octa'},box80:{cm:90,name:'Deep <box>'},spot:'Spot',accent:'Tube'}});

test('new visitors can start with one to four lights and bring a pair of different modifiers',()=>{
  for(let n=1;n<=4;n++){
    const k=starterKit(n);
    assert.equal(k.lights.length,n);
    assert.equal(applyKitToScene(presets.find(p=>p.id==='classic-four'),k).lights.filter(l=>l.on).length,n);
  }
  assert.deepEqual(parseKitJSON(serializeKit(kit)),kit);
  assert.deepEqual(parseKitJSON(serializeKit(defaultKit())),defaultKit());
  assert.throws(()=>normalizeKit({...kit,modifiers:{box65:{cm:0}}}),/centimetres/);
  assert.throws(()=>normalizeKit({...kit,modifiers:{box80:{cm:241}}}),/centimetres/);
  assert.match(kitEditorMarkup(kit),/Deep &lt;box&gt;/);
  assert.doesNotMatch(kitEditorMarkup(kit),/Deep <box>/);
});

test('sizes follow diffuser roles, including reversed assignments, with no double conversion',()=>{
  const sn=scene('sn04-spot-size'),[a,b]=sn.lights;
  assert.equal(kitModifierName(a,kit),'Spot');
  assert.equal(kitModifierName({...a,id:'D'},kit),'Tube');
  assert.equal(referenceLight(b,kit).size,.9);
  assert.equal(referenceLight(b,{...kit,useCustom:false}).size,.8);
  const beauty=scene('clamshell-beauty');
  assert.deepEqual(beauty.lights.slice(0,2).map(l=>referenceLight(l,kit).size),[.9,.6]);
  assert.deepEqual(beauty.lights.slice(0,2).map(l=>l.size),[.8,.65]);
  const start=scene('first-observation');
  start.lights[0].size=.73;
  const next=addProgressiveLessonSource(start,'two-light-fill',{kit});
  assert.deepEqual(next.scene.lights.slice(0,2).map(l=>l.size),[.73,.9]);
  assert.equal(applyKitToScene(start,kit).lights[0].size,.73);
});

test('measurements distinguish a perpendicular gap from a diagonal throw and floor distance',()=>{
  const spot=scene('sn04-spot-size').lights[0];
  assert.equal(lightMeasurement(spot,1.8),'To back wall 0.60 m · Aim path 0.67 m');
  assert.equal(lightMeasurement({...spot,y:.6},1.8),'To back wall 1.20 m · Aim path 1.24 m');
  const box=scene('relative-size').lights[0];
  assert.equal(lightMeasurement(box,1.8),'To aim point 1.20 m · Box spans 30.3° there');
  assert.match(lightMeasurement({...box,size:.8},1.8),/36.9°/);
  for(const [size,y] of [[.65,-.8125],[.8,-1]])assert.match(lightMeasurement({...box,x:0,y,z:1.25,size},1.8),/43.6°/);
});

test('lesson 6 describes the active kit, including a single box and reversed sizes',()=>{
  assert.equal(sizeExercise(defaultKit()),'');
  assert.match(sizeExercise(kit),/My octa · 60 cm to Deep <box> · 90 cm/);
  assert.match(sizeExercise(kit),/90\/60/);
  const reversed=normalizeKit({...kit,modifiers:{box65:{cm:110},box80:{cm:45}}});
  assert.match(sizeExercise(reversed),/45\/110/);
  const same=normalizeKit({...kit,modifiers:{box65:{cm:70,name:'Octa'},box80:{cm:70,name:'Deep'}}});
  assert.match(sizeExercise(same),/halve its distance/);
  assert.equal(kitModifierName({modifier:'softbox',size:.70},same),'Softbox · 70 cm');
});

test('studies suggest spare lights without borrowing an active flash or editing the inventory',()=>{
  const roles=ids=>Array.from(ids,id=>({id}));
  const three=starterKit(3);
  assert.match(assignmentAdvice(roles('ABD'),three),/C to D/);
  assert.equal(three.assignments.D,'');
  assert.match(assignmentAdvice(roles('AD'),kit),/B to D/);
  assert.match(assignmentAdvice(roles('ABCD'),kit),/assign C and D/);
  assert.equal(assignmentAdvice(roles('AB'),kit),'');
  assert.equal(assignmentAdvice(roles('AD'),defaultKit()),'');
});
