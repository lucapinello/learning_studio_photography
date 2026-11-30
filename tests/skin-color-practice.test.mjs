import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessons, presets, createReferenceScene} from '../dist/course.js';
import {allResources, filterResources} from '../dist/resources.js';
import {comparisonScene} from '../dist/study-state.js';

test('skin-color field practice rehearses two isolated lights and retains the original book study links', () => {
  const lesson = lessons.find(item => item.id === 'skin-color-series');
  const scene = createReferenceScene(presets.find(item => item.id === lesson.presetId), lesson);
  const active = state => state.lights.filter(light => light.on).map(light => light.id);
  assert.deepEqual(active(scene), ['A', 'B']);
  assert.deepEqual(scene.lights.filter(light => light.on).map(light => [light.id, light.unit, light.size]), [
    ['A', 'ad300', 0.65], ['B', 'v100', 0.8]
  ]);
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

test('physical cloth test fixes both flashes for the away, near and repeat photographs', () => {
  const lesson = lessons.find(item => item.id === 'skin-color-series');
  const figures = lesson.sections.filter(section => section.illustration).map(section => section.illustration);
  assert.equal(figures.length, 1);
  const [figure] = figures;
  const asset = readFileSync(new URL('../dist/' + figure.src, import.meta.url), 'utf8');
  assert.ok(asset.includes(`viewBox="0 0 ${figure.width} ${figure.height}"`));
  assert.match(figure.alt, /card.*in frame.*key-lit cheek/i);
  assert.match(figure.alt, /cloth.*outside.*shadow cheek/i);
  const steps = lesson.exercise.steps.join(' ');
  assert.match(steps, /both flashes on.*frame 1.*cloth away.*frame 2.*outside the frame.*frame 3.*cloth away again/i);
  assert.match(steps, /white balance to frames 2 and 3.*same card patch and both cheeks/i);
  assert.match(steps, /no visible cloth effect/i);
});
