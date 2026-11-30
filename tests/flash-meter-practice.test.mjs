import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
  const text = lesson.sections.map(section => section.text).join('\n');
  for (const fill of [4, 8]) {
    const combined = Math.hypot(8, fill);
    assert.ok(text.includes(`√(8² + ${fill}²), about f/${Math.round(combined)}`));
  }
  const gain = Math.log2((8 ** 2 + 4 ** 2) / 8 ** 2);
  assert.ok(text.includes(`${gain.toFixed(2)} stop`));
  assert.equal(lesson.quiz.options[lesson.quiz.answer], `About f/${Math.round(Math.hypot(8, 4))}`);
  assert.match(text, /A only \+ B only − no flash/);
});

test('both page assignments lead to the flash-meter lesson', () => {
  const books = filterResources(allResources, { lessonId: lesson.id, status: 'book' });
  assert.deepEqual(new Set(books.map(item => item.bookId)), new Set(['hough-studio-art', 'fick-decoded']));
  assert.ok(books.find(item => item.bookId === 'hough-studio-art').pageLocator.includes('198–199'));
  assert.ok(books.find(item => item.bookId === 'fick-decoded').pageLocator.includes('Printed pp. 13–14'));
  for (const book of books) {
    assert.ok(lesson.references.some(reference => reference.url === book.url), book.bookId);
  }
});

test('the illustrated guide converts displayed stop tenths into the decimal aperture used by the calculator', () => {
  const illustration = lesson.sections.find(section => section.illustration?.src.endsWith('/meter-stop-tenths.svg')).illustration;
  const converted = (8 * 2 ** (.3 / 2)).toFixed(2);
  assert.ok(illustration.alt.includes('0.3') || illustration.alt.includes('three tenths'));
  assert.ok(illustration.alt.includes(`f/${converted}`));
  const svg = readFileSync(new URL('../dist/' + illustration.src, import.meta.url), 'utf8');
  assert.ok(svg.includes(`viewBox="0 0 ${illustration.width} ${illustration.height}"`));
  const manual = lesson.references.find(reference => new URL(reference.url).hostname === 'sekonic.com');
  assert.ok(manual.url.endsWith('l-758_operating_manual_en.pdf#page=27'));
  assert.match(manual.label, /printed pp. 21 and 44, PDF viewer pp. 27 and 50/);
});

test('the paper record leaves all four readings open for both physical fill trials', () => {
  const {columns, rows} = lesson.exercise.fieldRecord;
  assert.deepEqual(columns, ['Fill setting', 'A alone (f/)', 'B alone (f/)', 'Your prediction (f/)', 'Both measured (f/)']);
  assert.deepEqual(rows.map(row => row[0]), ['Weaker fill', 'Equal fill']);
  for (const row of rows) {
    assert.deepEqual(row.slice(1), ['', '', '', '']);
  }
});
