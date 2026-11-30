import test from 'node:test';
import assert from 'node:assert/strict';
import {comparisonScene, resumeKitComparison, applyBackdrop, portraitFilename} from '../dist/study-state.js';
import {applyKitToScene,defaultKit} from '../dist/kit.js';
import {createReferenceScene, lessons, presets} from '../dist/course.js';

test('the Fick reconstruction starts with the softbox geometry pictured in the two views', () => {
  const lesson = lessons.find(item => item.id === 'rebuild-key-from-two-views');
  const preset = presets.find(item => item.id === lesson.presetId);
  const reference = createReferenceScene(preset, lesson);
  assert.deepEqual(reference.lights.filter(source => source.on).map(source => source.id), ['A']);
  const key = reference.lights.find(source => source.id === lesson.labFocus);
  assert.ok(Math.abs(Math.atan2(key.x, -key.y) * 180 / Math.PI + 60) < 1e-9);
  assert.ok(Math.abs(Math.hypot(key.x, key.y) - 1.40) < 1e-9);
  assert.deepEqual([key.z, key.modifier, key.size, key.target], [1.80, 'softbox', 0.65, [0, 0, 1.25]]);
  assert.deepEqual([lesson.labView, lesson.labPose, lesson.labForm], ['detail', 'neutral', 'feminine']);
});

test('resuming a comparison of an unassigned custom flash restores the full available setup',()=>{
  const kit=defaultKit();
  kit.useCustom=true;
  const scene=structuredClone(presets.find(preset=>preset.id==='soft-loop'));
  const original=structuredClone(scene);
  for(const mode of ['solo','without']) assert.equal(resumeKitComparison(mode,'B',kit),mode);
  kit.assignments.B='';
  for(const mode of ['solo','without']){
    const restored=resumeKitComparison(mode,'B',kit);
    assert.equal(restored,'');
    const shown=comparisonScene(applyKitToScene(scene,kit),restored,'B');
    assert.deepEqual(shown.lights.filter(light=>light.on).map(light=>light.id),['A']);
    assert.equal(resumeKitComparison(mode,'A',kit),mode);
  }
  kit.useCustom=false;
  assert.equal(resumeKitComparison('solo','B',kit),'solo');
  assert.deepEqual(scene,original);
});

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

test('solo isolates one flash from daylight while without preserves daylight',()=>{
  const scene={...structuredClone(presets[0]),ambient:.2,windows:[{id:'W1',enabled:true,ev:1}]};
  const before=structuredClone(scene),solo=comparisonScene(scene,'solo','A');
  assert.equal(solo.ambient,0);
  assert.equal(solo.windows[0].enabled,false);
  assert.deepEqual(comparisonScene(scene,'without','A').windows,scene.windows);
  assert.equal(comparisonScene(scene,'without','A').ambient,.2);
  assert.deepEqual(scene,before);
  assert.deepEqual(comparisonScene(scene).windows,before.windows);
});

test('a portrait download identifies the study, pictured pose, model and comparison at capture time', () => {
  const first = new Date('2026-11-30T09:16:25.123Z');
  const next = new Date(first.getTime() + 1);
  assert.equal(portraitFilename('two-light-fill', 'feminine', 'Three-quarter, face turned back', 'solo', 'B', first),
    'portrait-two-light-fill-female-three-quarter-face-turned-back-only-b-20261130T091625123Z.png');
  assert.equal(portraitFilename('single-light', 'masculine', 'Hand on hip', 'without', 'A', first),
    'portrait-single-light-male-hand-on-hip-without-a-20261130T091625123Z.png');
  assert.equal(portraitFilename('single-light', 'masculine', 'Hand on hip', '', 'D', next),
    'portrait-single-light-male-hand-on-hip-full-setup-20261130T091625124Z.png');
});

test('downloads name the captured renderer and the actual accumulated WebGL samples when known', () => {
  const when = new Date('2026-11-30T10:02:22.040Z');
  const name = render => portraitFilename('two-light-fill', 'feminine', 'Neutral', 'without', 'B', when, render);
  for (const [render, expected] of [
    [{path: 'gpu', samples: 32}, '-webgl-32spp-'],
    [{path: 'gpu', samples: 16.25}, '-webgl-16.25spp-'],
    [{path: 'gpu'}, '-webgl-'],
    [{path: 'cpu', samples: 64}, '-software-'],
    [{path: 'basic'}, '-compatibility-'],
    [undefined, '-']
  ]) assert.equal(name(render), 'portrait-two-light-fill-female-neutral-without-b' + expected + '20261130T100222040Z.png');
});
