// PROTOTYPE for the owner: a zero-dependency boot smoke test. It imports the real app.js under node:test
// with a permissive DOM stub, then drives every route through the real router.
// It fails on: a missing export, a throw during module evaluation, a throw while rendering any page.
// Run:  DIST=/path/to/dist node --test boot-smoke.proto.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

import fs from 'node:fs';
// Works from tests/ (../dist) and from this review folder (../../../../dist). Override with DIST=<path>.
const DIST = process.env.DIST || ['../dist/', '../../../../dist/'].map(rel => new URL(rel, import.meta.url).pathname).find(dir => fs.existsSync(dir));

// A stub element: any property read returns another stub, any call returns a stub, writes are remembered.
function stub(name = 'node') {
  const store = { textContent: '', innerHTML: '', value: '', hidden: false, dataset: {}, style: {}, children: [], elements: {}, selectedOptions: [], files: [], open: false, isConnected: true, tabIndex: 0, clientHeight: 0, offsetTop: 0, offsetHeight: 0, scrollTop: 0, width: 480, height: 600 };
  const fn = function () {};
  return new Proxy(fn, {
    get(_t, key) {
      if (key === Symbol.toPrimitive) return () => '';
      if (key === Symbol.iterator) return undefined;
      if (key === 'then') return undefined;
      if (key in store) return store[key];
      if (key === 'querySelectorAll' || key === 'getElementsByTagName') return () => [];
      if (key === 'classList') return { add() {}, remove() {}, toggle() {}, contains: () => false };
      if (key === 'getBoundingClientRect') return () => ({ top: 0, left: 0, width: 480, height: 600 });
      if (key === 'getContext') return () => stub('ctx');
      if (key === 'getAttribute') return () => null;
      if (key === 'contains' || key === 'matches') return () => false;
      if (key === 'closest') return () => null;
      return stub(name + '.' + String(key));
    },
    set(_t, key, value) { store[key] = value; return true; },
    apply() { return stub(name + '()'); },
    has() { return true; }
  });
}

test('the application boots and renders every route without throwing', async () => {
  const listeners = {};
  const main = stub('main');
  const document = stub('document');
  const realQuery = sel => (sel === '#main' ? main : stub(sel));
  const doc = new Proxy(document, { get(t, k) { if (k === 'querySelector') return realQuery; if (k === 'querySelectorAll') return () => []; if (k === 'title') return 'Learning Studio Photography'; if (k === 'activeElement') return null; if (k === 'getElementById') return () => stub('byId'); return t[k]; }, set() { return true; } });
  const location = { hash: '#learn', href: 'http://x/', reload() {} };
  const store = new Map();
  Object.assign(globalThis, {
    document: doc,
    window: { addEventListener(type, fn) { listeners[type] = fn; }, scrollTo() {}, scrollBy() {}, scrollY: 0, print() {} },
    location, history: { state: null, replaceState() {} },
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    matchMedia: () => ({ matches: false }),
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    MutationObserver: class { observe() {} disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    CSS: { escape: s => s }
  });
  await import(pathToFileURL(path.join(DIST, 'app.js')).href);          // link + evaluate + first navigate()
  assert.equal(typeof listeners.hashchange, 'function', 'router registered');
  const { lessons } = await import(pathToFileURL(path.join(DIST, 'course.js')).href);
  const routes = ['#learn', '#learn/library', '#lab', '#equipment', '#journal', '#about', '#nonsense',
    ...lessons.map(l => '#lesson/' + l.id), ...lessons.map(l => '#lab/' + l.id)];
  for (const hash of routes) {
    location.hash = hash;
    assert.doesNotThrow(() => listeners.hashchange({ oldURL: 'http://x/#learn' }), hash);
    if (hash !== '#nonsense') assert.ok(String(main.innerHTML).length > 200, `${hash} rendered markup`);
  }
});
