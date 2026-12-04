import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createReferenceScene,lessons,presets} from '../dist/course.js';
import {comparisonScene} from '../dist/study-state.js';
import {lightingSheet,workshopSummary} from '../dist/workshop-sheet.js';
import {starterKit,applyKitToScene} from '../dist/kit.js';

function reference(lesson){
  const scene=createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
  scene.view=lesson.labView;
  return scene;
}

test('printable plans follow the working positions and exposure for every lesson',()=>{
  for(const lesson of lessons){
    const scene=reference(lesson);
    const sheet=lightingSheet(scene,{title:lesson.title,pose:'Neutral'});
    const output=JSON.stringify(sheet);
    assert.doesNotMatch(output,/undefined|NaN/,lesson.title);
    assert.ok(output.includes('ISO '+scene.camera.iso));
    assert.equal(sheet.rows.filter(r=>r[0].match(/^[A-D] · /)).length,scene.lights.filter(l=>l.on).length);
  }
  const scene=reference(lessons.find(l=>l.id==='relative-size'));
  const snapshot=()=>JSON.stringify(lightingSheet(scene,{pose:'Neutral'}));
  assert.match(snapshot(),/To aim point 1.20 m · Box spans 30.3°/);
  scene.lights[0].size=.60;
  assert.match(snapshot(),/60 cm softbox.*28.1°/);
});

test('printing follows the comparison, excluding private names and unavailable lights',()=>{
  const kit=starterKit(2);
  kit.lights[0].name='Personal name';
  kit.lights[0].notes='Personal notes';
  const scene=applyKitToScene(reference(lessons.find(l=>l.id==='four-light-separation')),kit);
  scene.ambient=.1;
  scene.windows=[{id:'Personal ID',wall:'left',enabled:true}];
  const view=mode=>JSON.stringify(lightingSheet(comparisonScene(scene,mode,'A'),{mode,selected:'A',pose:'Neutral'}));
  assert.match(view(''),/Full setup · 2 flashes · 1 window/);
  assert.doesNotMatch(view(''),/Personal|C · |D · /);
  assert.match(view('solo'),/A only · 1 flash · 0 windows/);
  assert.doesNotMatch(view('solo'),/B · |Ambient 0.1/);
  assert.match(view('without'),/Without A · 1 flash · 1 window/);
  assert.doesNotMatch(view('without'),/A · 65 cm/);
  assert.doesNotMatch(JSON.stringify(workshopSummary('equipment',null,kit)),/Personal/);
  assert.match(workshopSummary('journal',null,kit).title,/blank/);
});
