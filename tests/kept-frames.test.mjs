import test from 'node:test';
import assert from 'node:assert/strict';
import {createKeptFrames, keptFrameMetadata, keptFrameSummary} from '../dist/kept-frames.js';
import {keptFramePanel} from '../dist/kept-frame-view.js';
import {cameraPositionFromOrbit} from '../dist/camera.js';
import {createReferenceScene, lessons, presets} from '../dist/course.js';

function jade() {
  return {
    lessonTitle: 'Balance two lights across the cheeks', presetTitle: 'Soft loop portrait',
    formLabel: 'Female', poseLabel: 'Straight-on reference', viewLabel: 'Hair and face detail',
    selected: 'B', comparisonMode: 'solo',
    scene: {
      name: 'Private saved setup', camera: {iso: 100, aperture: 5.6, shutter: 160},
      lights: [
        {id: 'A', ev: 0, x: -1, y: -1, z: 1.55, on: true},
        {id: 'B', ev: -1.3, x: 1, y: -1, z: 1.55, on: true, role: 'Private kit label'},
        {id: 'C', ev: 2, on: false}
      ]
    }
  };
}

function fixture() {
  const created = [], revoked = [];
  const store = createKeptFrames({
    createObjectURL(blob) { created.push(blob); return 'blob:frame-' + created.length; },
    revokeObjectURL(url) { revoked.push(url); }
  });
  return {store, created, revoked};
}
const png = () => new Blob(['portrait'], {type: 'image/png'});

test('Jade frames identify the captured B-only output, pose, exposure and stand without custom names', () => {
  const input = jade();
  const first = keptFrameMetadata(input);
  input.scene.lights[1].ev = 0.4;
  const second = keptFrameMetadata(input);
  assert.equal(first.label, 'B only · B −1.3 EV');
  assert.equal(second.label, 'B only · B +0.4 EV');
  for (const value of [input.lessonTitle, input.presetTitle, input.formLabel, input.poseLabel, input.viewLabel,
    'ISO 100, f/5.6, 1/160 s', 'B at +45°, 1.41 m on floor, 1.55 m high']) assert.ok(first.detail.includes(value));
  assert.doesNotMatch(first.detail, /Private|A at/);
  assert.equal(keptFrameMetadata({...input, comparisonMode: ''}).label, 'Full setup · A 0 EV, B +0.4 EV');
  assert.equal(keptFrameMetadata({...input, comparisonMode: 'without'}).label, 'Without B · A 0 EV');
});

test('unavailable and legacy numeric settings produce readable labels', () => {
  const input = jade();
  Object.assign(input.scene.lights[1], {ev: '0.4', x: null, y: ' ', z: 'unknown'});
  input.scene.camera = {iso: '100', aperture: null, shutter: Infinity};
  assert.equal(keptFrameMetadata(input).label, 'B only · B +0.4 EV');
  assert.doesNotMatch(keptFrameMetadata(input).detail, /NaN|Infinity|undefined|B at|1\/|f\//);
  assert.equal(keptFrameMetadata({...input, selected: 'Private name', scene: {}}).label, 'Full setup · Flashes off');
});

test('window-only and dark-room details separate continuous light while solo shows only the flash', () => {
  const input = jade();
  input.comparisonMode = 'without';
  input.scene.lights[0].on = false;
  input.scene.windows = [{wall: 'left', ev: 1.5, enabled: false, id: 'Private window name'}];
  const dark = keptFrameMetadata(input);
  assert.equal(dark.label, 'Without B · Flashes off');
  assert.doesNotMatch(dark.detail, /window|ambient/i);
  input.scene.windows[0].enabled = true;
  input.scene.ambient = 0.035;
  const daylight = keptFrameMetadata(input);
  assert.equal(daylight.label, dark.label);
  assert.match(daylight.detail, /Left-wall window \+1\.5 EV · Room ambient fill 0\.035/);
  assert.doesNotMatch(daylight.detail, /Private/);
  const solo = keptFrameMetadata({...input, comparisonMode: 'solo'});
  assert.doesNotMatch(solo.detail, /window|ambient/i);
});

test('two Fick camera marks retain their actual viewing direction and focal length', () => {
  const input = jade();
  const target = [0, 0, 0.89];
  Object.assign(input.scene.camera, {target, focalLength: 50});
  for (const [azimuth, label] of [[-15, '−15°'], [10, '+10°']]) {
    input.scene.camera.position = cameraPositionFromOrbit({azimuth, target, distance: 25 / 12, height: 0.89});
    assert.ok(keptFrameMetadata(input).detail.includes('Camera 50 mm at ' + label + ', 2.08 m from aim point on floor, 0.89 m high'));
  }
});

test('matching light labels distinguish opposite camera angles, shoulder poses and other recorded changes', () => {
  const reference = jade(), scene = reference.scene, target = [0, 0, .89];
  Object.assign(scene.camera, {target, focalLength: 50, position: cameraPositionFromOrbit({target, height: .89, azimuth: -32})});
  for (const [change, expected] of [
    [input => { input.scene.camera.position = cameraPositionFromOrbit({target, height: .89, azimuth: 32}); }, ['Camera −32°', 'Camera +32°']],
    [input => { input.poseLabel = 'Right shoulder gently raised'; }, ['Straight-on reference', 'Right shoulder gently raised']],
    [input => { input.formLabel = 'Male'; }, ['Female', 'Male']],
    [input => { input.viewLabel = 'Upper body'; }, ['Hair and face detail', 'Upper body']],
    [input => { input.scene.camera.focalLength = 85; }, ['50 mm lens', '85 mm lens']],
    [input => { input.scene.camera.aperture = 8; }, ['f/5.6', 'f/8']],
    [input => { input.scene.lights[1].z = 1.90; }, ['B 1.55 m high', 'B 1.90 m high']]
  ]) {
    const second = structuredClone(reference);
    change(second);
    const frames = [reference, second].map(keptFrameMetadata);
    assert.equal(frames[0].label, frames[1].label);
    assert.deepEqual(keptFrameSummary(frames), {labels: expected.map(fact => frames[0].label + ' · ' + fact), note: ''});
    assert.doesNotMatch(JSON.stringify(frames), /Private/);
  }
  const changedOutput = structuredClone(reference);
  changedOutput.scene.lights[1].ev = .4;
  changedOutput.poseLabel = 'Other pose';
  const differentPrimary = [reference, changedOutput].map(keptFrameMetadata);
  assert.deepEqual(keptFrameSummary(differentPrimary), {labels: differentPrimary.map(frame => frame.label), note: ''});
});

test('compact descriptions stay bound to the captured setting and are recomputed after replace or clear', async () => {
  const {store} = fixture(), input = jade(), first = keptFrameMetadata(input);
  const primary = first.label, referencePose = input.poseLabel;
  let finish;
  const pending = store.keep(0, () => new Promise(resolve => { finish = resolve; }), first);
  first.facts.pose = 'Later pose';
  finish(png());
  await pending;
  input.poseLabel = 'Right shoulder gently raised';
  await store.keep(1, png, keptFrameMetadata(input));
  assert.deepEqual(keptFrameSummary(store.frames).labels, [primary + ' · ' + referencePose, primary + ' · Right shoulder gently raised']);
  input.scene.background = .42; // This setting is outside the compact summary.
  await store.keep(0, png, keptFrameMetadata(input));
  assert.deepEqual(keptFrameSummary(store.frames), {labels: [primary, primary], note: 'The settings shown in these summaries match.'});
  store.clear(1);
  assert.deepEqual(keptFrameSummary(store.frames), {labels: [primary, ''], note: ''});
  store.dispose();
  assert.deepEqual(keptFrameSummary(store.frames), {labels: ['', ''], note: ''});
});

test('the Relative size reference distinguishes diameter, modifier, grid, beam and aim without copying kit labels', () => {
  const lesson = lessons.find(item => item.id === 'relative-size');
  const scene = createReferenceScene(presets.find(item => item.id === lesson.presetId), lesson);
  const reference = {scene, selected: 'A', comparisonMode: ''};
  const capture = light => {
    const copy = structuredClone(reference);
    Object.assign(copy.scene.lights.find(item => item.id === 'A'), light);
    return keptFrameMetadata(copy);
  };
  const baseline = capture({});
  const pair = (first, second) => keptFrameSummary([first, second]).labels;
  for (const [first, second, expected] of [
    [baseline, capture({size: '0.8'}), ['A 65 cm softbox', 'A 80 cm softbox']],
    [baseline, capture({modifier: 'bare', size: .08, beam: 70}), ['A softbox', 'A bare flash']],
    [baseline, capture({grid: true, beam: 60}), ['A fabric grid off', 'A fabric grid on']],
    [capture({modifier: 'snoot', beam: '14'}), capture({modifier: 'snoot', beam: 24}), ['A beam 14°', 'A beam 24°']],
    [baseline, capture({target: [1.2, 0, 1.25]}), ['A aim offset 0 m', 'A aim offset +1.2 m']]
  ]) {
    assert.deepEqual(pair(first, second), expected.map(value => baseline.label + ' · ' + value));
    for (const frame of [first, second]) assert.match(frame.detail, /A (65 cm softbox|80 cm softbox|bare flash|snoot)/);
  }
  const privateLight = capture({modifier: 'Private modifier', name: 'Private flash', role: 'Private client',
    size: 5, beam: 'Private angle', target: ['Private aim', null, Infinity]});
  assert.doesNotMatch(JSON.stringify(privateLight), /Private|Infinity|NaN/);
  assert.equal(privateLight.facts['A.modifier'], undefined);
  assert.equal(baseline.facts['A.beam'], undefined, 'An ungridded softbox has no beam-spread control');
});

test('each Replace control describes its own compact row', () => {
  const html = keptFramePanel(value => value);
  for (const slot of [1, 2]) {
    assert.ok(html.includes(`id="kept-frame-label-${slot}" data-frame-label`));
    assert.ok(html.includes(`aria-describedby="kept-frame-label-${slot}" hidden>Replace frame ${slot}</button>`));
  }
});

test('capture starts immediately, binds its original label, and slots can finish independently', async () => {
  const {store, created, revoked} = fixture();
  const input = jade(), metadata = keptFrameMetadata(input);
  let finish;
  const pending = store.keep(0, () => new Promise(resolve => { finish = resolve; }), metadata);
  assert.equal(typeof finish, 'function');
  assert.equal(store.isPending(0), true);
  metadata.label = 'Changed after click';
  input.scene.lights[1].ev = 0.4;
  assert.equal(await store.keep(0, () => assert.fail('Busy slot captured again'), metadata), 'busy');
  assert.equal(await store.keep(1, png, keptFrameMetadata(input)), 'saved');
  finish(png());
  assert.equal(await pending, 'saved');
  assert.deepEqual(store.frames.map(frame => frame.label), ['B only · B −1.3 EV', 'B only · B +0.4 EV']);
  assert.equal(created.length, 2);
  assert.deepEqual(revoked, []);
});

test('a failed replacement retains its previous image; a successful replacement releases only that slot', async () => {
  const {store, revoked} = fixture();
  const metadata = keptFrameMetadata(jade());
  await store.keep(0, png, metadata);
  await store.keep(1, png, metadata);
  const first = store.frames[0], other = store.frames[1];
  for (const missing of [() => null, () => Promise.reject(new Error('updating')), () => { throw Error('capture failed'); }]) {
    assert.equal(await store.keep(0, missing, {label: 'Replacement', detail: ''}), 'unavailable');
    assert.equal(store.frames[0], first);
    assert.equal(store.frames[1], other);
  }
  assert.deepEqual(revoked, []);
  assert.equal(await store.keep(0, png, {label: 'Replacement', detail: ''}), 'saved');
  assert.equal(store.frames[0].label, 'Replacement');
  assert.equal(store.frames[1], other);
  assert.deepEqual(revoked, [first.previewUrl]);
  store.clear(0); store.clear(0); store.dispose(); store.dispose();
  assert.deepEqual(revoked, ['blob:frame-1', 'blob:frame-3', 'blob:frame-2']);
});

test('clear and dispose invalidate pending work and prevent late capture from recreating a frame or URL', async () => {
  const {store, created, revoked} = fixture();
  const metadata = keptFrameMetadata(jade());
  await store.keep(0, png, metadata);
  let finishOld, finishNew;
  const late = store.keep(0, () => new Promise(resolve => { finishOld = resolve; }), metadata);
  store.clear(0);
  assert.deepEqual(store.frames, [null, null]);
  assert.equal(store.isPending(0), false);
  const next = store.keep(0, () => new Promise(resolve => { finishNew = resolve; }), {label: 'New frame', detail: ''});
  finishOld(png());
  assert.equal(await late, 'cancelled');
  assert.equal(store.isPending(0), true);
  assert.equal(store.frames[0], null);
  finishNew(png());
  assert.equal(await next, 'saved');
  assert.equal(store.frames[0].label, 'New frame');
  let finishLast;
  const last = store.keep(0, () => new Promise(resolve => { finishLast = resolve; }), metadata);
  store.dispose(); finishLast(png());
  assert.equal(await last, 'cancelled');
  assert.equal(await store.keep(1, png, metadata), 'cancelled');
  assert.equal(created.length, 2);
  assert.deepEqual(revoked, ['blob:frame-1', 'blob:frame-2']);
});

test('a cancelled capture finishing after its successor keeps the successor’s image and label', async () => {
  const {store, created, revoked} = fixture();
  let finish;
  const old = store.keep(0, () => new Promise(resolve => { finish = resolve; }), {label: 'Old', detail: ''});
  store.clear(0);
  assert.equal(await store.keep(0, png, {label: 'New', detail: 'Current camera'}), 'saved');
  const latest = store.frames[0];
  finish(png());
  assert.equal(await old, 'cancelled');
  assert.equal(store.frames[0], latest);
  assert.equal(latest.label, 'New');
  assert.equal(created.length, 1);
  assert.deepEqual(revoked, []);
});

test('otherwise matched kept frames distinguish captured sampling and actual renderer paths', async () => {
  const {store} = fixture();
  const base = keptFrameMetadata(jade());
  const keep = (slot, render) => store.keep(slot, () => ({blob: png(), render}), base);
  await keep(0, {path: 'gpu', samples: 16});
  await keep(1, {path: 'gpu', samples: 32.5});
  assert.deepEqual(keptFrameSummary(store.frames).labels, [
    base.label + ' · 16 samples', base.label + ' · 32.5 samples (frame average during a tiled pass)'
  ]);
  assert.match(store.frames[1].detail, /WebGL path tracing · 32.5 samples/);
  await keep(0, {path: 'cpu', samples: 64});
  assert.deepEqual(keptFrameSummary(store.frames).labels, [
    base.label + ' · Direct-light software', base.label + ' · WebGL path tracing'
  ]);
  assert.equal(store.frames[0].facts.samples, undefined);
  await store.keep(1, png, base);
  assert.equal(store.frames[1].detail, base.detail);
  assert.deepEqual(store.frames[1].facts, base.facts);
  store.dispose();
});

test('compared portraits distinguish the back wall, visible hair tone and draft state',async()=>{
  const input=jade(),{store}=fixture();
  const meta=(tone='dark',wall=1.8,hair='sculpted')=>keptFrameMetadata({...input,draft:true,
    scene:{...input.scene,room:{backdropY:wall},subject:{hair,hairTone:tone}}});
  for(const [second,difference] of [[meta('light'),'Light hair'],[meta('dark',.7),'Back wall 0.70 m'],[meta('light',.7,'none'),'Hair off']]){
    const summary=keptFrameSummary([meta(),second]);
    assert.ok(summary.labels[1].endsWith(difference));
    assert.ok(second.detail.includes(difference));
  }
  assert.deepEqual(meta('dark',1.8,'none').facts,meta('light',1.8,'none').facts);
  await store.keep(0,png,meta());
  assert.equal(store.frames[0].draft,true);
  assert.equal(store.frames[0].lessonTitle,input.lessonTitle);
  assert.match(store.frames[0].detail,/Draft/);
});
