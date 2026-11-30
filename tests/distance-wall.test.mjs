import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { lessons } from '../dist/course.js';

test('the wall match sits between the two portraits used for the softbox distance study', () => {
  const endpoints = lessons.find(lesson => lesson.id === 'softbox-distance-study').comparison.images;
  const frames = lessons.find(lesson => lesson.id === 'distance-falloff').comparison.images;
  assert.deepEqual(frames.map(frame => frame.src), [
    endpoints[0].src, './assets/lessons/softbox-225-wall-match.webp', endpoints[1].src
  ]);
  assert.match(frames[1].label, /wall.*\+0\.9 EV/);
  assert.match(frames[2].label, /cheek.*\+2 EV/);
  for (const frame of frames) {
    assert.deepEqual([frame.width, frame.height], [400, 500]);
    const file = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }
});
