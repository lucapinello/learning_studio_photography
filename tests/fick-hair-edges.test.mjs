import test from 'node:test';
import assert from 'node:assert/strict';
import {createReferenceScene, presets} from '../dist/course.js';
import {fickLateStudies} from '../dist/fick-late-studies.js';
import {comparisonScene} from '../dist/study-state.js';

test('the two gel comparisons remove opposite rear lights and keep the neutral front reference', () => {
  const [lesson] = fickLateStudies;
  const setup = createReferenceScene(presets.find(preset => preset.id === lesson.presetId), lesson);
  const [key, blue, red] = setup.lights;
  assert.ok(key.x > 0 && key.y < 0 && key.modifier === 'softbox' && key.gel === '#ffffff');
  assert.ok(blue.x < 0 && blue.y > 0 && blue.target[0] < 0 && blue.gel === '#50a5ff');
  assert.ok(red.x > 0 && red.y > 0 && red.target[0] > 0 && red.gel === '#ff6554');
  const activeIds = state => state.lights.filter(light => light.on).map(light => light.id);
  for (const [source, expected] of [['B', ['A', 'C']], ['C', ['A', 'B']]]) {
    const compared = comparisonScene(setup, 'without', source);
    assert.deepEqual(activeIds(compared), expected);
    assert.deepEqual(compared.lights[0], key);
    assert.deepEqual(compared.camera, setup.camera);
  }
  assert.deepEqual(activeIds(setup), ['A', 'B', 'C']);
});
