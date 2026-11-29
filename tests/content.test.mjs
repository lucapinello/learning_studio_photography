import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons, presets } from '../dist/course.js';

test('the learning journey starts with one source and reaches two, three, and four sources in order', () => {
  assert.equal(lessons[0].lightCount, 1);
  const firstAt = count => lessons.findIndex(lesson => lesson.lightCount === count);
  assert.ok(firstAt(2) > firstAt(1));
  assert.ok(firstAt(3) > firstAt(2));
  assert.ok(firstAt(4) > firstAt(3));
});

test('the progressive studies add lights without silently moving existing active sources', () => {
  const chain = ['single-light', 'soft-loop', 'three-light', 'classic-four'].map(id => presets.find(preset => preset.id === id));
  chain.forEach((preset, index) => assert.equal(preset.lights.filter(light => light.on).length, index + 1));
  for (let index = 1; index < chain.length; index++) {
    for (const previous of chain[index - 1].lights.filter(light => light.on)) {
      const next = chain[index].lights.find(light => light.id === previous.id);
      for (const key of ['unit', 'on', 'x', 'y', 'z', 'ev', 'modifier', 'size', 'gel', 'target', 'beam', 'grid']) {
        assert.deepEqual(next[key], previous[key], `${chain[index].id}/${previous.id}: ${key} changed during an add-one-light study`);
      }
    }
  }
});

test('every lesson has an observable exercise outcome and labeled further reading', () => {
  for (const lesson of lessons) {
    assert.ok(lesson.exercise.success, `${lesson.id}: missing observable exercise outcome`);
    assert.ok(lesson.references?.length > 0, `${lesson.id}: missing further reading`);
    for (const reference of lesson.references) {
      assert.ok(reference.label, `${lesson.id}: unlabeled source`);
      assert.equal(new URL(reference.url).protocol, 'https:', `${lesson.id}: source must use HTTPS`);
    }
  }
});
