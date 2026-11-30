import assert from 'node:assert/strict';
import test from 'node:test';
import { createReferenceScene, lessons, presets } from '../dist/course.js';
import { comparisonScene } from '../dist/study-state.js';

function reference(id) {
  const lesson = lessons.find(item => item.id === id);
  const preset = presets.find(item => item.id === lesson.presetId);
  return { lesson, scene: createReferenceScene(preset, lesson) };
}

test('ambient/HSS starts with both real lab contributions available for isolation', () => {
  const { lesson, scene } = reference('ambient-hss');
  assert.ok(lesson.labPreparation);
  assert.equal(lesson.labShortcut, 'without');
  assert.deepEqual(scene.camera, { iso: 100, aperture: 5.6, shutter: 160 });
  const windowOnly = comparisonScene(scene, 'without', 'A');
  assert.deepEqual(windowOnly.windows.filter(w => w.enabled).map(w => w.wall), ['left']);
  assert.ok(windowOnly.lights.every(light => !light.on));
  const flashOnly = comparisonScene(scene, 'solo', 'A');
  assert.ok(flashOnly.windows.every(w => !w.enabled));
  assert.deepEqual(flashOnly.lights.filter(light => light.on).map(light => light.id), ['A']);
  assert.equal(flashOnly.lights[0].size, 0.65);
});

test('motion-duration starts with a raised hand and a dark no-flash exposure', () => {
  const { lesson, scene } = reference('motion-duration');
  assert.ok(lesson.labPreparation);
  assert.equal(lesson.labPose, 'hair-tuck');
  assert.equal(lesson.labView, 'detail');
  assert.equal(lesson.labShortcut, 'without');
  assert.equal(scene.camera.shutter, 160);
  assert.deepEqual(scene.lights.filter(light => light.on).map(light => light.id), ['A']);
  const dark = comparisonScene(scene, 'without', 'A');
  assert.ok(dark.lights.every(light => !light.on));
  assert.equal(dark.ambient, 0);
  assert.ok((dark.windows || []).every(w => !w.enabled));
});
