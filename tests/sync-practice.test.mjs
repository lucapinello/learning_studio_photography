import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createReferenceScene, lessons, presets } from '../dist/course.js';
import { comparisonScene } from '../dist/study-state.js';
import { normalizeRoom, normalizeWindow } from '../dist/room.js';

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

test('the normal-sync and Auto FP paper record pairs flash off and on at both camera shutters', () => {
  const {lesson} = reference('ambient-hss');
  const {columns, rows} = lesson.exercise.fieldRecord;
  assert.deepEqual(columns, ['Frame / target', 'File / actual shutter', 'Flash fraction', 'Matte cheek', 'Background / bands']);
  assert.deepEqual(rows.map(([frame]) => frame), ['1 · 1/200 s · off', '2 · 1/200 s · on', '3 · 1/800 s · off', '4 · 1/800 s · on']);
  for (const row of rows) assert.deepEqual(row.slice(1), ['', '', '', '']);

  const figure = lesson.sections.find(section => section.illustration?.src.endsWith('/auto-fp-four-frames.svg')).illustration;
  const svg = readFileSync(new URL('../dist/' + figure.src, import.meta.url), 'utf8');
  assert.ok(svg.includes(`viewBox="0 0 ${figure.width} ${figure.height}"`));
  assert.match(figure.alt, /frame 1 at 1\/200 second with frame 3 at 1\/800 second/);
  assert.match(figure.alt, /frame 1 to 2 and frame 3 to 4/);
  assert.ok(lesson.references.some(ref => ref.url.endsWith('/csme_flash_sync_speed_236.html')));
  assert.ok(lesson.references.some(ref => ref.url.endsWith('.pdf#page=159') && ref.label.includes('E-31')));
});

test('motion-duration starts with a raised hand and a dark no-flash exposure', () => {
  const { lesson, scene } = reference('motion-duration');
  assert.ok(lesson.labPreparation);
  assert.equal(lesson.labForm, 'feminine');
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

test('the two stationary-hand crops isolate the first window and the softbox at the same shutter', () => {
  const { lesson, scene } = reference('motion-duration');
  const addedWindow = normalizeWindow({ id: 'W1', wall: 'left' }, normalizeRoom(scene.room));
  const pair = { ...scene, windows: [addedWindow], camera: { ...scene.camera, shutter: 30 } };
  const windowOnly = comparisonScene(pair, 'without', 'A');
  const flashOnly = comparisonScene(pair, 'solo', 'A');
  assert.deepEqual(windowOnly.camera, { iso: 100, aperture: 5.6, shutter: 30 });
  assert.deepEqual(flashOnly.camera, windowOnly.camera);
  assert.deepEqual(windowOnly.windows.filter(w => w.enabled).map(w => w.wall), ['left']);
  assert.ok(windowOnly.lights.every(light => !light.on));
  assert.ok(flashOnly.windows.every(w => !w.enabled));
  assert.deepEqual(flashOnly.lights.filter(light => light.on).map(light => [light.id, light.size]), [['A', 0.65]]);
  assert.deepEqual(lesson.comparison.images.map(image => image.label), ['Without A · window only', 'A only · 65 cm softbox']);
});
