import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createReferenceScene, presets } from '../dist/course.js';
import { fickEarlyReadings, fickEarlyStudies } from '../dist/fick-early-studies.js';
import { comparisonScene } from '../dist/study-state.js';

const reference = lesson => createReferenceScene(presets.find(item => item.id === lesson.presetId), lesson);
const active = scene => scene.lights.filter(light => light.on).map(light => light.id);

test('the edge study starts at the illustrated wall aim and removing D leaves the same two face lights', () => {
  const lesson = fickEarlyStudies.find(study => study.id === 'read-both-sides-of-an-edge');
  const scene = reference(lesson);
  const rear = scene.lights.find(light => light.id === 'D');
  assert.deepEqual([lesson.labFocus, lesson.labView, lesson.labForm, lesson.labShortcut], ['D', 'portrait', 'feminine', 'without']);
  assert.deepEqual([rear.modifier, rear.beam, rear.ev], ['snoot', 32, 0.5]);
  assert.deepEqual(rear.target, [0, scene.room.backdropY, 1.25]);
  assert.ok(rear.y > 0 && rear.y < scene.room.backdropY && rear.x > 0);
  assert.deepEqual(active(scene), ['A', 'B', 'D']);
  assert.deepEqual(active(comparisonScene(scene, 'without', 'D')), ['A', 'B']);
  for (const frame of lesson.comparison.images) {
    const bytes = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  }
});

test('the umbrella field study rehearses a single stock 65 cm softbox and illustrates two fabric distances', () => {
  const lesson = fickEarlyStudies.find(study => study.id === 'fill-the-umbrella');
  const scene = reference(lesson);
  assert.match(lesson.labPreparation, /real shoot-through umbrella/);
  assert.equal(lesson.labForm, 'masculine');
  assert.deepEqual(active(scene), ['A']);
  assert.deepEqual([scene.lights[0].modifier, scene.lights[0].size], ['softbox', 0.65]);
  assert.equal(fickEarlyReadings.find(card => card.lessonId === lesson.id).fit, 'Extra equipment');
  assert.deepEqual(lesson.comparison.images.map(frame => frame.label.split(' cm')[0]), ['20', '40']);
  for (const frame of lesson.comparison.images) {
    const svg = readFileSync(new URL('../dist/' + frame.src, import.meta.url), 'utf8');
    assert.ok(svg.includes(`viewBox="0 0 ${frame.width} ${frame.height}"`));
  }
});

test('the umbrella field sheet matches two independent canopy and portrait comparisons', () => {
  const lesson = fickEarlyStudies.find(study => study.id === 'fill-the-umbrella');
  const [canopy, portrait] = lesson.fieldPhotos.groups;
  assert.deepEqual(canopy.slots, ['Canopy · 20 cm', 'Canopy · 40 cm']);
  assert.deepEqual(portrait.slots, ['Portrait · 20 cm', 'Portrait · 40 cm']);
  assert.notEqual(canopy.id, portrait.id);
  assert.match(canopy.prompt, /flash power.*fixed/);
  assert.match(portrait.prompt, /match the lit cheek by adjusting flash power/);
  assert.deepEqual(lesson.exercise.fieldRecord.rows.map(([label]) => label), [...canopy.slots, ...portrait.slots]);
});
