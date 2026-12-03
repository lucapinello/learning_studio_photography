import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createReferenceScene, lessons, presets} from '../dist/course.js';
import {relativeIrradiance} from '../dist/light-math.js';

const lesson = lessons.find(item => item.id === 'sn04-spot-size');

test('the wall spot recipe and lab agree on the fixed Lapgood key and off-axis SN-04', () => {
  assert.deepEqual([lesson.presetId, lesson.labFocus, lesson.labShortcut, lesson.lightCount], ['sn04-wall', 'A', 'distance', 2]);
  const preset = presets.find(item => item.id === lesson.presetId);
  const scene = createReferenceScene(preset, lesson);
  const active = setup => setup.lights.filter(light => light.on);
  assert.deepEqual(active(preset), active(scene));
  const [a, b] = active(scene);
  assert.deepEqual(active(scene).map(light => light.id), ['A', 'B']);
  assert.deepEqual([a.unit, a.modifier, a.beam, a.x, a.y, a.z, a.ev], ['ad300', 'snoot', 14, 0, 1.2, 1.25, -1.4]);
  assert.deepEqual(a.target, [0.3, scene.room.backdropY, a.z]);
  assert.deepEqual([b.unit, b.modifier, b.size, b.grid, b.target, b.ev], ['v100', 'softbox', 0.8, false, [0, 0, 1.25], 0]);
  assert.match(lesson.sections[0].text, /AD-AS/);
  assert.match(lesson.sections[0].text, /Bowens speedlight bracket/);
});

test('moving A widens and dims the pool, then the prescribed output recovers its centre', () => {
  const scene = createReferenceScene(presets.find(item => item.id === lesson.presetId), lesson);
  const a = scene.lights.find(light => light.id === 'A');
  function centre(y, ev) {
    const gap = scene.room.backdropY - y;
    const distance = Math.hypot(gap, a.target[0] - a.x, a.target[2] - a.z);
    return relativeIrradiance({ev, distance, incidence: gap / distance});
  }
  const near = centre(a.y, a.ev);
  assert.ok(centre(0.6, a.ev) < near * 0.35);
  assert.ok(Math.abs(centre(0.6, 0.2) / near - 1) < 0.04);
  assert.deepEqual(lesson.fieldPhotos.pairs.map(pair => pair.slots), [[0, 1], [0, 2]]);
  assert.deepEqual(lesson.exercise.fieldRecord.rows.map(([label]) => label), lesson.fieldPhotos.slots);
  assert.deepEqual(lesson.comparison.images.map(frame => frame.label), [
    '0.60 m to wall · −1.4 EV', '1.20 m to wall · −1.4 EV', '1.20 m to wall · +0.2 EV'
  ]);
  for (const frame of lesson.comparison.images) {
    const file = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
    assert.deepEqual([frame.width, frame.height], [400, 500]);
  }
});
