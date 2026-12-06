import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessons, presets, createReferenceScene} from '../dist/course.js';
import {classicFrames,playlists} from '../dist/lesson-library.js';
import {allResources, filterResources} from '../dist/resources.js';
import {lightFloorDistanceLimit} from '../dist/studio-controls.js';

function reference(number, id) {
  const lesson = lessons[number - 1];
  assert.equal(lesson.id, id);
  const scene = createReferenceScene(presets.find(p => p.id === lesson.presetId), lesson);
  const active = scene.lights.filter(light => light.on).map(light => light.id).join('');
  return {lesson, scene, active, key: scene.lights[0]};
}

test('named patterns and direction sweep use the same physical key and match their opening images', () => {
  for (const [number, id, angle, height, frame, shortcut] of [
    [3, 'shadow-direction', 0, 1.65, 'direction-0', 'azimuth'],
    [52, 'butterfly-lighting', 0, 2.05, 'butterfly-high', 'height'],
    [53, 'split-lighting', -90, 1.65, 'direction-90', 'azimuth']
  ]) {
    const {lesson, key, active} = reference(number, id);
    assert.equal(active, 'A');
    assert.deepEqual([key.size, key.modifier, key.grid, key.z, key.ev], [.65, 'softbox', false, height, 0]);
    assert.equal(Math.round(Math.atan2(key.x, -key.y) * 180 / Math.PI), angle);
    assert.equal(Math.hypot(key.x, key.y).toFixed(2), '1.13');
    assert.equal(lesson.labShortcut, shortcut);
    assert.equal(lesson.comparison.images[0].src, './assets/lessons/' + frame + '.webp');
    assert.ok(filterResources(allResources,{lessonId:id}).length);
    for (const image of lesson.comparison.images) {
      assert.equal(readFileSync(new URL('../dist/' + image.src,import.meta.url)).toString('ascii',8,12),'WEBP');
    }
  }
  const sweep = lessons[2].comparison.images;
  assert.deepEqual(sweep.map(f=>f.label.split(' · ')[0]), ['0°','−30°','−60°','−90°']);
  assert.equal(lessons[51].comparison.images[1].src, './assets/lessons/butterfly-middle.webp');
  assert.equal(lessons[52].comparison.images[1].src, './assets/lessons/direction-75.webp');
  assert.equal(lessons[51].comparison.images[2].src, sweep[0].src);
  assert.equal(lessons[52].comparison.images[2].src, sweep[2].src);
});

test('the one sitter movement rehearsal preserves its old note key and permits all four distances', () => {
  const {lesson, key, active, scene} = reference(21, 'two-seat-falloff');
  assert.equal(active, 'A');
  assert.equal(key.z, key.target[2]);
  assert.equal(Math.hypot(key.x,key.y).toFixed(2),'1.20');
  assert.ok(lightFloorDistanceLimit(scene.room,-45) >= 3);
  assert.equal(lesson.labShortcut,'distance');
  assert.doesNotMatch(JSON.stringify([lesson.title,lesson.exercise,lesson.studyBrief]),/two seats|two people|group portrait/i);
  assert.match(lesson.exercise.steps.join(' '),/Clear frames/);
  assert.deepEqual(lesson.comparison.images.map(i=>i.src.split('/').pop()), [120,180,240,300].map(n=>'falloff-mark-'+n+'.webp'));
});

test('the classic path adds one active source per step and starts the guide with the correct comparison', () => {
  const links = playlists.classic[1];
  const frames = classicFrames(lessons);
  assert.equal(frames.length,4);
  assert.deepEqual(frames.slice(0,2),lessons[26].comparison.images.slice(0,2));
  assert.equal(frames[2],lessons[31].comparison.images[1]);
  assert.equal(frames[3],lessons[33].comparison.images[1]);
  assert.equal(links.length, new Set(links).size);
  for (const id of links) assert.ok(lessons.find(lesson=>lesson.id===id), id);
  assert.deepEqual(links.slice(0,4), ['first-observation','two-light-fill','third-light','four-light-separation']);
  for(const [i, number] of [1,27,32,34].entries()) {
    const {lesson, active}=reference(number,links[i]);
    assert.equal(lesson.lightCount,i+1);
    assert.equal(active,['A','AB','ABD','ABCD'][i]);
    if(i) {
      assert.equal(lesson.labShortcut,'without');
      assert.ok(lesson.studyBrief.change.includes('Without '+lesson.labFocus));
      assert.match(lesson.studyBrief.change,/Full setup/);
    }
  }
  const beauty=reference(31,'clamshell-beauty');
  assert.deepEqual([beauty.active,beauty.lesson.labFocus,beauty.lesson.labShortcut],['A','B','on']);
  assert.match(lessons[33].exercise.steps.join(' '),/Save portrait PNG/);
  assert.match(lessons[34].studyBrief.change,/fixed output/);
  assert.equal(lessons[45].labShortcut,'size');
});
