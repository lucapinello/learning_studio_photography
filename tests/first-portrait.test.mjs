import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,createReferenceScene,presets} from '../dist/course.js';
import {lessonOnward,firstFrame,nextPortraitStep,visitRoute,routeAction,portraitStages,playlists,readRoute} from '../dist/lesson-library.js';

test('new visitors get every lesson in catalogue order including the professional assignments',()=>{
  const route=readRoute(lessons);
  assert.deepEqual(route,{path:'numbered',id:''});
  const done=new Set(), completed=id=>done.has(id);
  for(const [index,lesson] of lessons.entries()){
    assert.equal(nextPortraitStep(lessons,completed,route),lesson.id);
    assert.ok(routeAction(lessons,completed,route).includes(`href="#lesson/${lesson.id}"`));
    visitRoute(route,lesson.id);
    done.add(lesson.id);
    const href=lessons[index+1]?'#lesson/'+lessons[index+1].id:'#journal';
    assert.ok(lessonOnward(lessons,completed,lesson.id,route).includes(`href="${href}"`));
  }
  assert.match(routeAction(lessons,completed,route),/#journal/);
});
test('the optional guided course preserves its five stages and original 19 lessons',()=>{
  const ids=[1,22,3,4,52,53,25,5,6,8,20,26,27,29,31,32,34,45,51].map(n=>lessons[n-1].id);
  assert.deepEqual(portraitStages.flatMap(([,stage])=>stage),ids);
  assert.deepEqual(playlists.guided[1],ids);
});
test('every playlist shares completion, preserves IDs and leads back to the full course',()=>{
  for(const [path,[name,ids]] of Object.entries(playlists)){
    const route={path:'numbered',id:''};
    const done=new Set(), completed=id=>done.has(id);
    assert.equal(new Set(ids).size,ids.length);
    visitRoute(route,'',path);
    for(const [i,id] of ids.entries()){
      assert.ok(lessons.find(l=>l.id===id),id);
      assert.equal(nextPortraitStep(lessons,completed,route),id);
      assert.ok(routeAction(lessons,completed,route).includes(name));
      visitRoute(route,id);
      const href=ids[i+1]?'#lesson/'+ids[i+1]:'#learn/library';
      assert.ok(lessonOnward(lessons,completed,id,route).includes(`href="${href}"`));
      done.add(id);
      visitRoute(route,'know-your-lights');
      assert.equal(route.id,id);
      assert.ok(routeAction(lessons,completed,route).includes(`href="${href}"`));
    }
    visitRoute(route,'','numbered');
    assert.equal(nextPortraitStep(lessons,completed,route),lessons.find(l=>!completed(l.id)).id);
  }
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
