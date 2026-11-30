import test from 'node:test';
import assert from 'node:assert/strict';
import { renderReadingRoom, enterReadingRoute, readingReturnHref, requestReadingReturn } from '../dist/reading-room.js';

test('return restores the chosen study within its source card, with the link visible after a resize', t => {
  // Exercise the reading view through its normal link activation and route transitions.
  const route = '#reading/first-observation';
  const destination = '#lesson/shadow-direction';
  const resourceId = 'nikon-tejada-easy-flash';
  const events = new Map();
  let entryState = { otherApplicationKey: 'untouched' };
  let viewportHeight = 800;
  let linkTop = 620;
  let lastScroll;
  let focused = null;

  const globals = {
    location: { hash: route },
    history: {
      get state() { return entryState; },
      replaceState(next) { entryState = next; }
    },
    FormData: class { *[Symbol.iterator]() {} },
    CSS: { escape: String },
    document: { documentElement: { get clientHeight() { return viewportHeight; } } },
    window: { scrollBy(scroll) { lastScroll = scroll; } }
  };
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
    t.after(() => original ? Object.defineProperty(globalThis, key, original) : delete globalThis[key]);
  }

  const makeLink = hash => ({
    hash, closest: selector => ({ 'a.lesson-link': link, '[data-resource-id]': card })[selector] || null,
    getBoundingClientRect: () => ({ top: linkTop, height: 30 }),
    focus(options) { assert.equal(options.preventScroll, true); focused = this; }
  });
  const otherLink = makeLink('#lesson/first-observation');
  const link = makeLink(destination);
  const card = { dataset: { resourceId }, querySelectorAll: () => [otherLink, link] };
  const results = {
    addEventListener(name, listener) { events.set(name, listener); },
    querySelector(selector) { assert.equal(selector, '[data-resource-id="' + resourceId + '"]'); return card; }
  };
  const fields = { elements: [], addEventListener() {} };
  const container = {
    querySelector(selector) {
      if (selector === '.reading-controls') return fields;
      if (selector === '[data-reading-cards]') return results;
      return {};
    }
  };

  function openLesson() {
    location.hash = route;
    renderReadingRoom(container, {lessonId: 'first-observation'});
    events.get('click')({ target: link, button: 0, ctrlKey: true });
    assert.equal(readingReturnHref('shadow-direction'), null, 'opening in a separate tab leaves no origin');
    events.get('click')({ target: link, button: 0 });
    assert.equal(entryState.otherApplicationKey, 'untouched');
    assert.equal(enterReadingRoute(route, destination, null), null);
    assert.equal(readingReturnHref('shadow-direction'), route);
    assert.equal(readingReturnHref('other-lesson'), null);
  }

  openLesson();
  const back = enterReadingRoute(destination, route, entryState);
  viewportHeight = 300;
  linkTop = 2000;
  assert.equal(renderReadingRoom(container, {lessonId: 'first-observation', restore:back}), true);
  assert.equal(focused, link);
  assert.equal(lastScroll.top, 2000 - (300 - 30));
  assert.equal(readingReturnHref('shadow-direction'), null);

  openLesson();
  requestReadingReturn();
  assert.equal(enterReadingRoute(destination, route, null).resourceId, resourceId, 'explicit return opens a fresh history entry');
  openLesson();
  assert.equal(enterReadingRoute(destination, route, null), null, 'ordinary reading navigation starts at the top');
  openLesson();
  enterReadingRoute(destination, '#equipment', null);
  assert.equal(enterReadingRoute('#equipment', route, entryState), null, 'an unrelated trip cannot restore stale focus');
});
