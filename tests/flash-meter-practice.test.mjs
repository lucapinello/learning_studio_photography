import test from 'node:test';
import assert from 'node:assert/strict';
import { lessons, presets, createReferenceScene } from '../dist/course.js';
import { comparisonScene } from '../dist/study-state.js';
import { allResources, filterResources } from '../dist/resources.js';

const lesson = lessons.find(item => item.id === 'combined-flash-reading');

test('the metering lesson rehearses two isolated sources and their combination', () => {
  const scene = createReferenceScene(presets.find(item => item.id === lesson.presetId), lesson);
  const active = state => state.lights.filter(light => light.on).map(light => light.id);
  assert.deepEqual(active(scene), ['A', 'B']);
  assert.deepEqual(active(comparisonScene(scene, 'solo', 'A')), ['A']);
  assert.deepEqual(active(comparisonScene(scene, 'solo', 'B')), ['B']);
  assert.match(lesson.labPreparation, /own equipment/);
});

test('meter examples and the quiz match additive light at fixed ISO and orientation', () => {
  const text = lesson.sections[0].text;
  for (const fill of [4, 8]) {
    const combined = Math.hypot(8, fill);
    assert.ok(text.includes(`√(8² + ${fill}²), about f/${Math.round(combined)}`));
  }
  const gain = Math.log2((8 ** 2 + 4 ** 2) / 8 ** 2);
  assert.ok(text.includes(`${gain.toFixed(2)} stop`));
  assert.equal(lesson.quiz.options[lesson.quiz.answer], `About f/${Math.round(Math.hypot(8, 4))}`);
  assert.match(lesson.sections[2].text, /A only \+ B only − no flash/);
});

test('both page assignments lead to the flash-meter lesson', () => {
  const books = filterResources(allResources, { lessonId: lesson.id, status: 'book' });
  assert.deepEqual(new Set(books.map(item => item.bookId)), new Set(['hough-studio-art', 'fick-decoded']));
  assert.ok(books.find(item => item.bookId === 'hough-studio-art').pageLocator.includes('198–199'));
  assert.ok(books.find(item => item.bookId === 'fick-decoded').pageLocator.includes('Printed pp. 13–14'));
  assert.deepEqual(new Set(books.map(item => item.url)), new Set(lesson.references.map(item => item.url)));
});
