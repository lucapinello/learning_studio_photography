import test from 'node:test';
import assert from 'node:assert/strict';
import {createFieldPhotoSession} from '../dist/field-photo-view.js';

const signatures = {
  jpeg: [255,216,255,224],
  png: [137,80,78,71,13,10,26,10],
  webp: [82,73,70,70,0,0,0,0,87,69,66,80]
};
function photo(format, name = 'studio.' + format) {
  const blob = new Blob([new Uint8Array(signatures[format] || [0,1,2,3])], {type:'image/jpeg'});
  return Object.assign(blob, {name});
}
function fixture(decode = async () => ({width:200, height:250})) {
  const created = [], revoked = [];
  const urls = {
    createObjectURL(blob) { created.push(blob.type); return 'blob:local/' + created.length; },
    revokeObjectURL(src) { revoked.push(src); }
  };
  return {session:createFieldPhotoSession(3, {decode, urls}), created, revoked};
}
function deferred() {
  let resolve;
  const promise = new Promise(r => { resolve = r; });
  return {promise, resolve};
}

test('field-photo slots validate actual file signatures, preserve the working photo and release replaced URLs', async () => {
  let corrupt = false;
  const {session, created, revoked} = fixture(async () => {
    if (corrupt) throw new Error('decoder failed');
    return {width:200, height:250};
  });
  await session.replace(0, photo('png', 'private/fitted.png'));
  assert.equal(session.frames[0].name, 'fitted.png');
  assert.equal(session.view.aspect, .8);
  await session.replace(0, photo('svg', 'wrong.jpg'));
  assert.match(session.errors[0], /JPEG, PNG or WebP/);
  assert.equal(session.frames[0].src, 'blob:local/1');
  assert.deepEqual(created, ['image/png']);
  corrupt = true;
  await session.replace(0, photo('jpeg'));
  assert.match(session.errors[0], /could not be opened/);
  assert.equal(session.frames[0].src, 'blob:local/1');
  assert.deepEqual(revoked, ['blob:local/2']);
  corrupt = false;
  await session.replace(0, photo('webp'));
  assert.equal(session.errors[0], '');
  assert.equal(session.frames[0].src, 'blob:local/3');
  assert.deepEqual(created, ['image/png','image/jpeg','image/webp']);
  assert.deepEqual(revoked, ['blob:local/2','blob:local/1']);
  await session.replace(1, photo('jpeg'));
  Object.assign(session.view, {active:1, zoom:true, x:27, y:72});
  session.clear(0);
  assert.equal(session.frames[1].src, 'blob:local/4');
  assert.equal(session.view.zoom, true);
  session.clearAll();
  assert.deepEqual(session.frames, [null,null,null]);
  assert.deepEqual(session.view, {active:0, pair:'', zoom:false, x:50, y:50, aspect:0});
  assert.deepEqual(revoked, ['blob:local/2','blob:local/1','blob:local/3','blob:local/4']);
});

test('a later selection or clear wins over a pending decode and releases each candidate exactly once', async () => {
  const started = deferred(), finish = deferred();
  const {session, revoked} = fixture(async src => {
    if (src === 'blob:local/1') { started.resolve(); await finish.promise; }
    return {width:160, height:200};
  });
  const first = session.replace(0, photo('jpeg', 'first.jpg'));
  await started.promise;
  await session.replace(0, photo('jpeg', 'second.jpg'));
  finish.resolve();
  await first;
  assert.equal(session.frames[0].name, 'second.jpg');
  assert.deepEqual(revoked, ['blob:local/1']);

  const pending = deferred(), settle = deferred();
  const clear = fixture(async () => { pending.resolve(); await settle.promise; return {width:160,height:200}; });
  const late = clear.session.replace(2, photo('png'));
  await pending.promise;
  clear.session.clearAll();
  settle.resolve();
  await late;
  assert.equal(clear.session.frames[2], null);
  assert.equal(clear.session.errors[2], '');
  assert.deepEqual(clear.revoked, ['blob:local/1']);
});

test('leaving a lesson detaches its view while pending file validation can finish for a later visit', async () => {
  const {session, created} = fixture();
  let calls = 0;
  const detach = session.subscribe(() => { calls++; });
  const pending = session.replace(0, photo('jpeg'));
  assert.equal(calls, 1);
  detach();
  await pending;
  assert.equal(calls, 1);
  assert.ok(session.frames[0].src);
  const finishing = session.replace(1, photo('webp'));
  session.clear(1);
  await finishing;
  assert.deepEqual(created, ['image/jpeg']);
  assert.equal(session.frames[1], null);
});
