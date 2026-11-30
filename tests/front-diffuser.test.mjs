import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lessons, presets, createReferenceScene } from '../dist/course.js';

const lesson = lessons.find(item => item.id === 'front-diffuser-test');

test('the front-diffuser rehearsal opens with the original 65 cm key and a fixed view of both landmarks', () => {
  const scene = createReferenceScene(presets.find(item => item.id === lesson.presetId), lesson);
  assert.deepEqual([lesson.labFocus, lesson.labShortcut, lesson.labForm, lesson.labPose, lesson.labView], ['A', 'ev', 'feminine', 'neutral', 'detail']);
  const active = scene.lights.filter(light => light.on);
  assert.deepEqual(active.map(light => light.id), ['A']);
  const [key] = active;
  assert.deepEqual([key.unit, key.modifier, key.size, key.grid, key.target], ['ad300', 'softbox', .65, false, [0, 0, 1.25]]);
  assert.deepEqual([Math.hypot(key.x, key.y).toFixed(2), key.z, key.ev], ['1.13', 1.65, 0]);
  assert.equal(Math.atan2(key.x, -key.y) * 180 / Math.PI, -45);
  assert.equal(scene.ambient, 0);
  assert.match(lesson.studyBrief.change, /Relative output from 0 to −1 EV and return to 0 EV/);
  assert.ok(lesson.relatedLessonIds.includes('know-your-lights'));
  assert.ok(lesson.relatedLessonIds.includes('softbox-distance-study'));
});

test('the physical exercise returns to the fitted control and accepts an unchanged shadow edge', () => {
  const [reference, removed, refitted, comparison] = lesson.exercise.steps;
  assert.match(reference, /both diffusers fitted and the grid off/);
  assert.match(removed, /inner diffuser fitted/);
  assert.match(removed, /manual flash output until the same cheek patch matches/);
  assert.match(refitted, /front panel and flash power to their original settings/);
  assert.match(comparison, /same magnification/);
  assert.match(lesson.quiz.options[lesson.quiz.answer], /no clear change at that edge/);
  const frames = lesson.comparison.images;
  assert.deepEqual(frames.map(frame => frame.src), [
    './assets/lessons/front-diffuser-fitted.svg', './assets/lessons/front-diffuser-removed.svg'
  ]);
  for (const frame of frames) {
    const svg = readFileSync(new URL('../dist/' + frame.src, import.meta.url), 'utf8');
    assert.match(svg, new RegExp(`viewBox="0 0 ${frame.width} ${frame.height}"`));
    assert.match(frame.alt, /inner diffuser/i);
  }
});

test('the diffuser field record keeps all three camera frames and their observations blank', () => {
  const { columns, rows } = lesson.exercise.fieldRecord;
  assert.deepEqual(columns, ['Frame', 'File ID', 'Manual flash power', 'Matte cheek', 'Nose-shadow edge']);
  assert.deepEqual(rows.map(([label]) => label), ['1 · Front fitted', '2 · Front removed', '3 · Front refitted']);
  for (const [, ...observations] of rows) assert.deepEqual(observations, ['', '', '', '']);
});
