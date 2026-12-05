import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,presets,createReferenceScene} from '../dist/course.js';
import {getCameraPose,makeCameraRay} from '../dist/camera.js';
import {aimFrame} from '../dist/studio-plan.js';
import {starterKit,normalizeKit,exerciseInstructions} from '../dist/kit.js';
import {kitEditorMarkup} from '../dist/kit-ui.js';
import {normalizeProfile} from '../dist/studio-profiles.js';
import {heightStudy,sourceCounts,exerciseControl} from '../dist/lesson-adaptation.js';
import {assessChallenge,challenges} from '../dist/challenges.js';
import {createKeptFrames,keptFrameMetadata} from '../dist/kept-frames.js';

test('both editorial crops clear the full face of the softbox',()=>{
  const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
  for(const lesson of lessons.filter(l=>l.presetId==='hard-editorial')){
    const state=createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
    state.subject={pose:lesson.labPose};state.view=lesson.labView;
    const camera=getCameraPose(state),fill=state.lights.find(l=>l.id==='A');
    const {origin,direction:n}=aimFrame(fill);
    const offset=camera.position.map((v,i)=>v-origin[i]);
    for(let i=0;i<=40;i++)for(let j=0;j<=50;j++){
      const ray=makeCameraRay(camera,i/40,j/50).direction;
      const t=-dot(offset,n)/dot(ray,n);
      if(t>0)assert.ok(Math.hypot(...offset.map((v,k)=>v+t*ray[k]))>fill.size/2,lesson.id);
    }
  }
});

test('one box in a low room changes the exercise targets and the relevant control',()=>{
  const kit=normalizeKit({...starterKit(1),modifiers:{box65:{cm:40},box80:{cm:40}}});
  const profile=normalizeProfile({room:{height:2.2}});
  const first=lessons[0],size=lessons.find(l=>l.id==='relative-size');
  assert.match(heightStudy(first.studyBrief.change,first.id,profile,kit),/2.00 m/);
  assert.equal(heightStudy(first.studyBrief.change,first.id,null,kit),first.studyBrief.change);
  assert.equal(exerciseControl(size,kit),'distance');
  assert.match(exerciseInstructions(size,kit).join(' '),/0.57 m and 1.45 m/);
  assert.equal(exerciseControl(size,null),'size');
});
test('window-only kit and saved source count stay consistent',()=>{
  assert.match(kitEditorMarkup(starterKit(0)),/value="0" selected>0 flashes/);
  assert.equal(sourceCounts({lights:[{on:false}],windows:[{enabled:true},{enabled:false}]}),'0 flashes · 1 window');
});
test('a significant power error remains visible at every challenge stage',()=>{
  for(const c of challenges){
    const lights=structuredClone(c.lights),last=lights.at(-1);
    last.ev+=last.ev<=-2?4:-4;
    const result=assessChallenge(c,lights,c.answer);
    assert.ok(result.score<70,c.id);
    assert.match(result.tip,/power/);
    assert.equal(assessChallenge(c,c.lights,c.answer).score,100);
  }
});
test('finished queued capture carries no draft description',async()=>{
  const frames=createKeptFrames();
  const meta=keptFrameMetadata({scene:presets[0],draft:true});
  await frames.keep(0,()=>new Blob(['image']),{...meta,draft:false});
  assert.doesNotMatch(frames.frames[0].detail,/Draft/);
  frames.clear(0);
});
