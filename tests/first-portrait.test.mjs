import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,createReferenceScene,presets} from '../dist/course.js';
import {firstPortraitPath,firstFrame,nextPortraitStep,visitRoute,routeAction,portraitStages} from '../dist/lesson-library.js';

test('the guided course shares an ordered next lesson across Home and footers',()=>{
  const ids=[1,22,3,4,52,53,25,5,6,8,20,26,27,29,31,32,34,45,51].map(n=>lessons[n-1].id);
  assert.deepEqual(portraitStages.flatMap(([,stage])=>stage),ids);
  const route={path:'guided',id:''};
  const done=new Set(), completed=id=>done.has(id);
  for(const [i,id] of ids.entries()){
    assert.equal(nextPortraitStep(completed,route),id);
    visitRoute(route,id);
    const nav=firstPortraitPath(lessons,completed,id,route);
    const href=i<ids.length-1?'#lesson/'+ids[i+1]:'#journal';
    assert.equal(nav.match(/<a href="([^"]+)/)[1],href);
    if(!i)assert.match(nav,/Optional · 02/);
    done.add(id);
    visitRoute(route,'know-your-lights');
    assert.equal(route.id,id);
    assert.ok(routeAction(lessons,completed,route).includes('href="'+href+'"'));
  }
  assert.equal(nextPortraitStep(completed,route),undefined);
  assert.match(firstPortraitPath(lessons,completed),/Complete ✓/);
});
test('classic setup links stay in sequence through an elective',()=>{
  const route={path:'guided',id:''}, completed=new Set();
  const ids=[1,27,32,34].map(n=>lessons[n-1].id);
  for(const [i,id] of ids.entries()){
    visitRoute(route,id,'classic');
    completed.add(id);
    visitRoute(route,'posing-and-light');
    const check=id=>completed.has(id);
    assert.equal(nextPortraitStep(check,route),ids[i+1]);
    assert.match(firstPortraitPath(lessons,check,id,route),/Classic setups/);
    assert.ok(firstPortraitPath(lessons,check,'posing-and-light',route).includes(ids[i+1]||'#journal'));
  }
  visitRoute(route,'exposure-control','guided');
  assert.equal(route.path,'guided');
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
