import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessons,presets,createReferenceScene} from '../dist/course.js';
import {lightingSheet} from '../dist/workshop-sheet.js';
import {normalizeProfile} from '../dist/studio-profiles.js';
import {fromEyes,eyeHeight,fieldPlan} from '../dist/field-plan.js';
import {challenges,challengeScene} from '../dist/challenges.js';
import {detailStudy,solutionView} from '../dist/challenge-details.js';

function sceneFor(id){
  const lesson=lessons.find(l=>l.id===id);
  const scene=createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
  return {...scene,view:lesson.labView,subject:{pose:lesson.labPose}};
}

test('a paper plan reports real stand positions, clearance warnings and subject-relative heights only',()=>{
  const scene=sceneFor('corporate-headshot');
  const view=lightingSheet(scene,{pose:'Neutral',includePlan:true});
  assert.equal(view.eye,1.25);
  assert.match(view.rows[0][2],/7 cm below eyes/);
  assert.match(view.rows[2][1],/40 cm above eyes/);
  assert.match(view.rows[3][1],/5 cm above eyes/);
  assert.ok(!view.plan.issues.includes('B stand overlaps Camera.'));
  const crowded=structuredClone(scene);
  const fill=crowded.lights.find(l=>l.id==='B');
  [fill.x,fill.y]=scene.camera.position;
  assert.ok(fieldPlan(crowded).issues.includes('B stand overlaps Camera.'));
  const profile=normalizeProfile({name:'PRIVATE ROOM',booms:{B:{reach:.4,angle:90}},diameter:.56});
  const custom=fieldPlan(scene,profile);
  assert.equal(custom.lamps[1].stand.r,.28);
  assert.equal(custom.lamps[1].stand.x,custom.lamps[1].x+.4);
  assert.doesNotMatch(JSON.stringify(custom),/PRIVATE ROOM/);
  assert.equal(fromEyes(eyeHeight('seated-lean'),'seated-lean'),'at eye level');
  assert.equal(fromEyes(1.25,'seated-relaxed'),'26 cm above eyes');
});

test('floor plans follow the displayed comparison for all 65 studies',()=>{
  for(const l of lessons){
    const s=sceneFor(l.id);
    const before=JSON.stringify(s);
    const plan=fieldPlan(s);
    assert.deepEqual(plan.lamps.map(a=>a.id),s.lights.filter(a=>a.on).map(a=>a.id));
    assert.ok([plan.camera,...plan.lamps].every(m=>Number.isFinite(m.x)&&Number.isFinite(m.y)));
    assert.equal(JSON.stringify(s),before);
  }
  assert.equal(fieldPlan(sceneFor('window-light-portrait')).windows.length,1);
  assert.equal(fieldPlan(sceneFor('window-light-portrait')).lamps.length,0);
});

test('all detail views are registered inside the full portrait and load distinct renders',()=>{
  const renders=new Set();
  for(const c of challenges){
    const {x,y,scale,clue}=detailStudy(c.id);
    assert.ok(scale>1&&clue!==c.hint);
    for(const percent of [x,y])assert.ok(percent>=50/scale&&percent<=100-50/scale,c.id);
    const bytes=readFileSync(new URL('../dist/assets/challenges/'+c.id+'-detail.webp',import.meta.url));
    assert.equal(bytes.toString('ascii',8,12),'WEBP');
    renders.add(bytes.toString('base64'));
  }
  assert.equal(renders.size,20);
  assert.equal(solutionView(challengeScene(challenges[5])).mode,'3d');
  assert.equal(solutionView(challengeScene(challenges[18])).mode,'3d');
  assert.equal(solutionView(challengeScene(challenges[1])).mode,'top');
});
