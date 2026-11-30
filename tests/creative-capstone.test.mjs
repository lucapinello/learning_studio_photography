import test from 'node:test';
import assert from 'node:assert/strict';
import {createReferenceScene, lessons, presets} from '../dist/course.js';

test('the editorial comparison opens with all four sources and D aimed at the background centre', () => {
  const lesson = lessons.find(item => item.id === 'creative-capstone');
  const setup = createReferenceScene(presets.find(item => item.id === lesson.presetId), lesson);
  assert.equal(lesson.labFocus, 'D');
  assert.equal(lesson.labShortcut, 'aimX');
  assert.equal(lesson.labForm, 'feminine');
  assert.equal(lesson.labPose, 'neutral');
  assert.equal(lesson.labView, 'portrait');
  assert.deepEqual(setup.lights.filter(light => light.on).map(light => light.id), ['A', 'B', 'C', 'D']);
  const background = setup.lights.find(light => light.id === lesson.labFocus);
  assert.deepEqual(background.target, [0, 1.8, 1.25]);
  assert.equal(background.ev, -1.4);
  assert.deepEqual(lesson.comparison.images.map(image => image.src), [
    './assets/lessons/editorial-cover-centre.webp', './assets/lessons/editorial-cover-right.webp'
  ]);
});
