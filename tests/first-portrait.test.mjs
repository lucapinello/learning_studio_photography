import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,createReferenceScene,presets} from '../dist/course.js';
import {firstPortraitPath,firstFrame,nextPortraitStep,followsPortraitPath} from '../dist/lesson-library.js';

test('one-light guidance reuses the actual catalogue and keeps ordinary progress separate',()=>{
  const ids=[0,2,3,5,24].map(i=>lessons[i].id);
  const done=new Set();
  const completed=id=>done.has(id);
  for (const [i,id] of ids.entries()){
    assert.equal(nextPortraitStep(completed),id);
    assert.equal(lessons.find(l=>l.id===id).lightCount,1);
    const nav=firstPortraitPath(lessons,completed,id);
    const href=i<ids.length-1?'lesson/'+ids[i+1]:'learn/library';
    assert.equal(nav.match(/<a href="#([^"]+)/)[1],href);
    if (i===0) assert.match(nav,/Optional · 02/);
    if (i===1) assert.equal(nav.match(/#lesson\/key-height-study/g).length,1);
    done.add(id);
    assert.ok(followsPortraitPath([...done]));
  }
  assert.equal(nextPortraitStep(completed),undefined);
  assert.match(firstPortraitPath(lessons,completed),/All five complete/);
  assert.equal(followsPortraitPath([...done,'low-key']),false);
  assert.equal(firstPortraitPath(lessons,completed,'low-key'),'');
});

test('the optional first frame uses the lab starting exposure and expands in print',()=>{
  const lesson=lessons[0];
  const scene=createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
  const {iso,aperture,shutter}=scene.camera;
  const text=firstFrame(lesson,true);
  assert.ok(text.includes(`ISO ${iso}, f/${aperture} and 1/${shutter} s`));
  assert.doesNotMatch(text,/<details/);
  assert.match(firstFrame(lesson),/<details/);
  assert.equal(firstFrame(lessons[1]),'');
});
