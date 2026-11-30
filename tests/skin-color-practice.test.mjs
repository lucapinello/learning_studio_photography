import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons, presets, createReferenceScene} from '../dist/course.js';
import {allResources, filterResources} from '../dist/resources.js';
import {comparisonScene} from '../dist/study-state.js';

test('skin-color field practice rehearses two isolated lights and retains the original book study links', () => {
  const lesson = lessons.find(item => item.id === 'skin-color-series');
  const scene = createReferenceScene(presets.find(item => item.id === lesson.presetId), lesson);
  const active = state => state.lights.filter(light => light.on).map(light => light.id);
  assert.deepEqual(active(scene), ['A', 'B']);
  for (const id of ['A', 'B']) assert.deepEqual(active(comparisonScene(scene, 'solo', id)), [id]);
  assert.match(lesson.labPreparation, /physical target and RAW/);
  const assignments = filterResources(allResources, {lessonId: lesson.id, status: 'book'});
  assert.equal(assignments.length, 2);
  for (const item of assignments) assert.ok(lesson.references.some(ref => ref.url === item.url));
  assert.ok(lesson.references.some(ref => ref.url === 'https://onlinemanual.nikonimglib.com/zf/en/white_balance_36.html'));
  for (const [bookId, oldLesson] of [['hough-studio-art', 'exposure-control'], ['tuck-studio', 'color-spill']]) {
    const item = assignments.find(item => item.bookId === bookId);
    assert.equal(item.fit, 'Adaptable');
    assert.ok(filterResources(allResources, {lessonId: oldLesson, status: 'book'}).includes(item));
  }
});
