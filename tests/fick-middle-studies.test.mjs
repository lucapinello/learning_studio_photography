import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessons, presets, createReferenceScene} from '../dist/course.js';
import {decodedBook} from '../dist/book-decoded.js';

function checkBaseline(lessonId, expectedPosition) {
  const lesson = lessons.find(item => item.id === lessonId);
  const scene = createReferenceScene(presets.find(item => item.id === lesson.presetId), lesson);
  const active = scene.lights.filter(light => light.on);
  assert.equal(active.length, 1);
  assert.deepEqual([active[0].id, active[0].size, active[0].x, active[0].y], ['A', .65, ...expectedPosition]);
  assert.equal(lesson.labForm, 'feminine');
  assert.equal(lesson.labPose, 'neutral');
  return lesson;
}

test('one flash provides the side-key baseline and the two reflector frames are field diagrams', () => {
  const lesson = checkBaseline('two-passive-returns', [-1.13, 0]);
  assert.equal(lesson.labView, 'detail');
  const {columns, rows} = lesson.exercise.fieldRecord;
  assert.equal(columns.length, 4);
  assert.deepEqual(rows.map(([frame]) => frame),
    ['1 · Neither reflector', '2 · Upright white board alone', '3 · Low silver reflector alone', '4 · Both reflectors']);
  for (const row of rows) assert.deepEqual(row.slice(1), ['', '', '']);
  assert.equal(decodedBook.readings.find(card => card.lessonId === lesson.id).pages, 'Printed pp. 65–66');
  assert.deepEqual(lesson.comparison.images.map(image => image.src.split('.').at(-1)), ['webp', 'svg', 'svg']);
  for (const image of lesson.comparison.images.slice(1)) {
    const svg = readFileSync(new URL('../dist/' + image.src, import.meta.url), 'utf8');
    assert.match(svg, /<desc id="desc">/);
    assert.match(svg, /360 300/);
  }
});

test('monochrome examples preserve one original color crop and publish two unit-sum channel mixes', () => {
  const lesson = checkBaseline('monochrome-separation', [-.65, -1]);
  assert.equal(lesson.labView, 'portrait');
  assert.equal(decodedBook.readings.find(card => card.lessonId === lesson.id).pages, 'Printed pp. 81–82');
  for (const image of lesson.comparison.images) {
    const webp = readFileSync(new URL('../dist/' + image.src, import.meta.url));
    assert.equal(webp.toString('ascii', 12, 16), 'VP8L');
    const size = webp.readUInt32LE(21);
    assert.deepEqual([(size & 0x3fff) + 1, ((size >>> 14) & 0x3fff) + 1], [image.width, image.height]);
  }
  const mixes = lesson.comparison.images.slice(1).map(image => Array.from(image.label.matchAll(/(\d+)%/g), match => Number(match[1])));
  assert.deepEqual(mixes, [[80, 15, 5], [5, 15, 80]]);
  assert.ok(mixes.every(weights => weights.reduce((sum, weight) => sum + weight, 0) === 100));
});

test('the reflector viewer and field sheet identify the same four exposures', () => {
  const lesson = lessons.find(item => item.id === 'two-passive-returns');
  const {slots, pairs} = lesson.fieldPhotos;
  assert.deepEqual(slots, lesson.exercise.fieldRecord.rows.map(row => row[0]));
  assert.deepEqual(pairs.map(pair => pair.slots), [[0, 1], [0, 2], [1, 3]]);
});
