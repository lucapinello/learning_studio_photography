import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,presets,createReferenceScene} from '../dist/course.js';
import {getCameraPose} from '../dist/camera.js';
import {mergeNotebook,notebookExport} from '../dist/notebook-merge.js';
import {defaultKit} from '../dist/kit.js';
import {blocksView,normalizeProfile} from '../dist/studio-profiles.js';
import {normalizeScene} from '../dist/scene-data.js';
import {roomGuidance} from '../dist/lesson-adaptation.js';
import {challenges,challengeScene,assessChallenge,startingLights} from '../dist/challenges.js';
import {modifierFit} from '../dist/equipment.js';

function sceneFor(lesson){
  const scene=createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
  return {...scene,view:lesson.labView,subject:{pose:lesson.labPose}};
}

test('one-light practice and assessment work without a second flash',()=>{
  const second=lessons[1];
  assert.match(second.sections[0].text,/one-stop reduction halves/);
  assert.match(second.quiz.options[second.quiz.answer],/cheek darkens.*shadow stays/);
  assert.ok(second.sections.find(s=>s.text.includes('linear RAW')).optional);
  assert.equal(sceneFor(second).lights.filter(l=>l.on).length,1);
});

test('exercise guidance checks the far mark and the correct wall',()=>{
  const profile=normalizeProfile({name:'Home',room:{width:3,backdropY:1},windows:[{enabled:true,wall:'right'}]});
  const note=n=>roomGuidance(lessons[n-1],profile);
  for(const i of [8,20])assert.match(note(i),/2.25 m.*1.98 m/);
  assert.match(note(21),/3.00 m.*1.98 m/);
  assert.match(note(36),/1.20 m.*0.90 m/);
  assert.match(note(17),/0.70 m.*1.00 m/);
  for(const i of [24,42,61])assert.match(note(i),/left wall/);
  assert.match(note(58),/rear wall/);
  assert.match(note(43),/continuous light/);
  assert.equal(roomGuidance(lessons[7],normalizeProfile({})),'');
  assert.equal(roomGuidance(lessons[7],null),'');
});

test('softboxes leave a clear view in the lessons, challenge starts and solutions',()=>{
  function verify(s,id){
    const camera=getCameraPose(s);
    for(const light of s.lights.filter(l=>l.on))
      assert.equal(blocksView(camera,light),false,id+' · '+light.id);
  }
  for(const lesson of lessons)verify(sceneFor(lesson),lesson.id);
  const crossed=sceneFor(lessons[10]);
  crossed.camera.position=[0,-25/12,.89];
  verify(crossed,'Arms crossed at 0°');
  assert.ok(blocksView(getCameraPose(crossed),{...crossed.lights[0],z:1.06}));
  const fill=sceneFor(lessons[30]);
  fill.lights[1].on=true;
  verify(fill,'Fill enabled');
  for(const c of challenges){
    verify(challengeScene(c),c.id);
    verify(challengeScene(c,startingLights()),c.id+' start');
  }
});

test('broad rim coverage and missing defining gels receive different coaching',()=>{
  for(const i of [7,9]){
    const c=challenges[i];
    const r=assessChallenge(c,c.lights.map(l=>({...l,aim:'Face'})),c.answer);
    assert.ok(r.score>=97&&r.score<100);
    assert.match(r.tip,/cover both/);
  }
  const c=challenges[17];
  const r=assessChallenge(c,c.lights.map(l=>({...l,gel:'White'})),c.answer);
  assert.ok(r.score<80);
  assert.match(r.tip,/gel/);
});

test('custom backdrop and softbox measurements survive the setup round trip',()=>{
  const s=sceneFor(lessons[0]);
  s.lights[0].size=.91;
  s.backdropPreset='custom';
  const restored=normalizeScene(s);
  assert.equal(restored.backdropPreset,'custom');
  assert.match(modifierFit(restored.lights[0]),/91 cm custom softbox/);
});

test('reimporting the same studio notebook adds no duplicate setups',()=>{
  const ids=new Set(lessons.map(l=>l.id));
  const scene=sceneFor(lessons[0]);
  scene.backdropPreset='custom';
  scene.backdrop={style:'canvas',tint:'#223344'};
  const current={completed:[],notes:{},kit:defaultKit(),setups:[{name:'My room',scene}]};
  const backup=JSON.parse(JSON.stringify(notebookExport(current,ids)));
  assert.equal(backup.data.setups.length,1);
  const {data}=mergeNotebook(current,backup.data,{validLessonIds:ids});
  assert.deepEqual(data.setups,current.setups);
});
