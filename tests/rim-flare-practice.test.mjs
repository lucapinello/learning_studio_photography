import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lessons, presets, createReferenceScene } from '../dist/course.js';
import { comparisonScene } from '../dist/study-state.js';

test('the rim field study rehearses the shoulder with A and D and supplies a separate flag diagram', () => {
  const lesson = lessons.find(item => item.id === 'rim-flare-test');
  const scene = createReferenceScene(presets.find(preset => preset.id === lesson.presetId), lesson);
  assert.deepEqual([lesson.lightCount, lesson.labFocus, lesson.labShortcut], [2, 'D', 'without']);
  const enabled = frame => frame.lights.filter(light => light.on).map(light => light.id);
  assert.deepEqual(enabled(scene), ['A', 'D']);
  assert.deepEqual(enabled(comparisonScene(scene, 'without', lesson.labFocus)), ['A']);
  const rim = scene.lights.find(light => light.id === 'D');
  assert.ok(rim.x > 0 && rim.y > 0);
  assert.deepEqual(rim.target, [0.19, 0, 0.99]);

  assert.deepEqual(lesson.comparison.images.map(frame => frame.label), ['Without D · A alone', 'Full setup · A + D']);
  for (const frame of lesson.comparison.images) {
    const file = readFileSync(new URL('../dist/' + frame.src, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WEBP');
  }

  const { illustration } = lesson.sections.find(section => section.illustration);
  const svg = readFileSync(new URL('../dist/' + illustration.src, import.meta.url), 'utf8');
  assert.match(svg, /<svg\b/);
  assert.ok(svg.includes(`viewBox="0 0 ${illustration.width} ${illustration.height}"`));
  assert.ok(illustration.alt.includes('lens') && illustration.alt.includes('shoulder'));
});
