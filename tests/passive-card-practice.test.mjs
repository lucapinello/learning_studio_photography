import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createReferenceScene, lessons, presets } from '../dist/course.js';

test('the passive fill lesson pairs three room plans with a single-flash planning scene', () => {
  const lesson = lessons.find(item => item.id === 'passive-card-fill');
  const reference = createReferenceScene(presets.find(item => item.id === lesson.presetId), lesson);
  assert.deepEqual(reference.lights.filter(light => light.on).map(light => light.id), ['A']);
  assert.match(lesson.labPreparation, /beside a real sitter/);
  assert.deepEqual(lesson.comparison.images.map(frame => frame.label.split(' · ')[0]), ['No card', 'White card', 'Black card']);
  for (const frame of lesson.comparison.images) {
    const svg = readFileSync(new URL('../dist/' + frame.src, import.meta.url), 'utf8');
    assert.ok(svg.includes(`viewBox="0 0 ${frame.width} ${frame.height}"`));
    assert.match(svg, /<title[^>]*>[^<]+<\/title>/);
    assert.match(svg, /<desc[^>]*>[^<]+<\/desc>/);
    assert.match(frame.alt, /cheek/);
  }
});
