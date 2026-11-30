import test from 'node:test';
import assert from 'node:assert/strict';
import {comparisonScene, applyBackdrop} from '../dist/study-state.js';
import {presets} from '../dist/course.js';

test('comparing an accent preserves key, fill, positions and the original on states',()=>{
  const original=structuredClone(presets.find(p=>p.id==='three-light'));
  const before=structuredClone(original);
  const without=comparisonScene(original,'without','D');
  assert.equal(without.lights.find(l=>l.id==='D').on,false);
  assert.equal(without.lights.find(l=>l.id==='C').on,false);
  for(const id of ['A','B']) assert.deepEqual(without.lights.find(l=>l.id===id),original.lights.find(l=>l.id===id));
  assert.deepEqual(original,before);
  assert.deepEqual(comparisonScene(original).lights,original.lights);
  assert.deepEqual(comparisonScene(original,'solo','D').lights.filter(l=>l.on).map(l=>l.id),['D']);
  assert.equal(comparisonScene(original,'solo','C').lights.filter(l=>l.on).length,0);
});

test('changing a backdrop does not change flash or camera exposure',()=>{
  const scene=structuredClone(presets[0]);
  const white=applyBackdrop(scene,'white'), black=applyBackdrop(scene,'black'), textured=applyBackdrop(scene,'canvas');
  assert.ok(white.background>scene.background && black.background<scene.background);
  assert.deepEqual(textured.lights,scene.lights);
  assert.deepEqual(textured.camera,scene.camera);
  assert.equal(textured.backdrop.style,'canvas');
  assert.equal(scene.backdrop,undefined);
});
