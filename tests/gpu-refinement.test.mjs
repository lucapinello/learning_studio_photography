import test from 'node:test';
import assert from 'node:assert/strict';
import {nextGpuSampleTarget, normalizeRenderSettings, renderSettingsChanges} from '../dist/render-quality.js';
import {normalizePreviewPreferences} from '../dist/preview-preferences.js';
import {updateRenderSetting} from '../dist/render-controls.js';

test('new Balanced previews start at 64 while explicit legacy sample budgets remain intact', () => {
  assert.equal(normalizePreviewPreferences().render.targetSamples, 64);
  const legacy = {...normalizeRenderSettings(), preset: 'balanced', targetSamples: 32};
  const restored = normalizePreviewPreferences({render: legacy}).render;
  assert.equal(restored.targetSamples, 32);
  assert.equal(restored.preset, 'custom');
  assert.equal(updateRenderSetting(restored, 'preset', 'balanced').targetSamples, 64);
});

test('Refine grain increases only the GPU sample target and preserves the existing trace', () => {
  for (const [from, to] of [[8,64],[32,64],[64,128],[96,192],[256,512],[400,512],[512,512]]) {
    const current = normalizeRenderSettings({targetSamples: from, renderScale: .8, lightBounces: 4});
    const target = nextGpuSampleTarget(current.targetSamples);
    assert.equal(target, to);
    const updated = updateRenderSetting(current, 'targetSamples', target);
    assert.deepEqual(updated, {...current, targetSamples: to});
    assert.deepEqual(renderSettingsChanges(current, updated), {reset: false, materials: false});
  }
});
