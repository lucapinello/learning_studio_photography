import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizePreviewPreferences} from '../dist/preview-preferences.js';
import {updateRenderSetting} from '../dist/render-controls.js';

test('new visits use the female character with hair while saved model choices survive',()=>{
  const fresh=normalizePreviewPreferences();
  assert.equal(fresh.subject.form,'feminine');assert.equal(fresh.subject.hair,'sculpted');
  const restored=normalizePreviewPreferences({subject:{form:'masculine',hair:'none',hairTone:'dark',pose:'hand-chin'},engine:'software',render:{preset:'high'}});
  assert.equal(restored.subject.form,'masculine');assert.equal(restored.subject.hair,'none');
  assert.equal(restored.subject.pose,'neutral');assert.equal(restored.engine,'software');assert.equal(restored.render.targetSamples,128);
  assert.deepEqual(normalizePreviewPreferences({subject:{form:'invalid'},engine:'invalid'}),fresh);
});

test('changing a preset replaces custom values; a sample edit preserves unrelated settings',()=>{
  const custom=updateRenderSetting(normalizePreviewPreferences().render,'targetSamples',93);
  assert.equal(custom.preset,'custom');assert.equal(custom.targetSamples,93);assert.equal(custom.lightBounces,3);
  const fast=updateRenderSetting(custom,'preset','fast');
  assert.equal(fast.targetSamples,16);assert.equal(fast.renderScale,.5);assert.equal(fast.lightQuality,'draft');
  assert.deepEqual(updateRenderSetting(fast,'preset','custom'),fast);
});

test('each model keeps its own tone and explicit legacy choices win',()=>{
  assert.equal(normalizePreviewPreferences().subject.hairTone,'light');
  assert.equal(normalizePreviewPreferences({subject:{form:'masculine'}}).subject.hairTone,'chestnut');
  const stored=normalizePreviewPreferences({subject:{form:'feminine',hairTone:'chestnut'},tones:{masculine:'dark'}});
  assert.deepEqual(stored.tones,{feminine:'chestnut',masculine:'dark'});
  assert.equal(stored.subject.hairTone,'chestnut');
});
