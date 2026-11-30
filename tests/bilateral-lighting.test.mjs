import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createReferenceScene, lessons, presets } from '../dist/course.js';
import { comparisonScene } from '../dist/study-state.js';

const lesson = lessons.find(item => item.id === 'balance-both-cheeks');

test('the cheek balance reference uses opposed ungridded softboxes at one height and distance', () => {
  const preset = presets.find(item => item.id === lesson.presetId);
  const scene = createReferenceScene(preset, lesson);
  assert.deepEqual([lesson.labForm, lesson.labPose, lesson.labView], ['feminine', 'neutral', 'detail']);
  assert.deepEqual(scene.camera, { iso: 100, aperture: 5.6, shutter: 160 });
  const lights = scene.lights.filter(light => light.on);
  assert.deepEqual(lights.map(light => [light.id, light.unit, light.size, light.ev]),
    [['A', 'ad300', .65, 0], ['B', 'v100', .8, -2]]);
  for (const light of lights) {
    assert.equal(light.modifier, 'softbox');
    assert.equal(light.grid, false);
    assert.equal(light.z, 1.55);
    assert.deepEqual(light.target, [0, 0, 1.25]);
    assert.ok(Math.abs(Math.hypot(light.x, light.y) - 1.2) < 1e-7);
    const degrees = Math.atan2(light.x, -light.y) * 180 / Math.PI;
    assert.ok(Math.abs(degrees - (light.id === 'A' ? -65 : 65)) < 1e-7);
    assert.deepEqual(comparisonScene(scene, 'solo', light.id).lights.filter(l => l.on).map(l => l.id), [light.id]);
  }
});

test('the two solo images precede the weak and matched full setups', () => {
  const images = lesson.comparison.images;
  assert.deepEqual(images.map(frame => frame.label), [
    'A only · A at 0 EV', 'B only · B at +0.1 EV', 'Full setup · B at −2 EV', 'Full setup · B at +0.1 EV'
  ]);
  assert.equal(new Set(images.map(frame => frame.src)).size, 4);
  for (const frame of images) {
    assert.deepEqual([frame.width, frame.height], [400, 500]);
    const data = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(data.toString('ascii', 8, 12), 'WEBP');
  }
});
