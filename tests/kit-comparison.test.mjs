import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createReferenceScene, lessons, presets } from '../dist/course.js';

const lesson = lessons.find(item => item.id === 'know-your-lights');

function rectangle(svg, id) {
  const tag = svg.match(new RegExp('<rect\\b[^>]*id="' + id + '"[^>]*>'))?.[0];
  assert.ok(tag, id);
  return Object.fromEntries(['x', 'y', 'width', 'height'].map(name => {
    const value = tag.match(new RegExp('\\b' + name + '="([^"]+)"'))?.[1];
    assert.ok(value, name);
    return [name, Number(value)];
  }));
}

test('the two marked samples have equal areas at their stated positions in the camera frame', () => {
  const figures = lesson.sections.map(section => section.illustration).filter(Boolean);
  assert.equal(figures.length, 1);
  const [figure] = figures;
  const svg = readFileSync(new URL('../dist/' + figure.src, import.meta.url), 'utf8');
  assert.ok(svg.includes('viewBox="0 0 ' + figure.width + ' ' + figure.height + '"'));
  const frame = rectangle(svg, 'camera-frame');
  const centre = rectangle(svg, 'centre-sample');
  const edge = rectangle(svg, 'edge-sample');
  assert.deepEqual([edge.width, edge.height], [centre.width, centre.height]);
  for (const [patch, fraction] of [[centre, .50], [edge, .85]]) {
    assert.equal(patch.width, patch.height);
    assert.ok(Math.abs((patch.x + patch.width / 2 - frame.x) / frame.width - fraction) < 1e-10);
    assert.equal((patch.y + patch.height / 2 - frame.y) / frame.height, .5);
  }
});

test('the physical tests print blank observations for both heads and retain the single-source lab reference', () => {
  const {columns, rows, caption} = lesson.exercise.fieldRecord;
  assert.deepEqual(columns.slice(1), ['Nikon SB-5000', 'Sigma EF-530']);
  assert.match(caption, /No-flash baseline/);
  assert.deepEqual(rows.map(([trial]) => trial.split(' · ')[0]), ['Bare', 'Box', 'Box', 'Recycle']);
  for (const [, ...cells] of rows) assert.deepEqual(cells, ['', '']);
  const preset = presets.find(item => item.id === lesson.presetId);
  assert.equal(preset.id, 'single-light');
  const reference = createReferenceScene(preset, lesson);
  assert.deepEqual(reference.lights.filter(light => light.on).map(light => light.id), ['A']);
});
