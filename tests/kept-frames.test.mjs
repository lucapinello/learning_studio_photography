import test from 'node:test';
import assert from 'node:assert/strict';
import {createKeptFrames, keptFrameMetadata} from '../dist/kept-frames.js';
import {cameraPositionFromOrbit} from '../dist/camera.js';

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
