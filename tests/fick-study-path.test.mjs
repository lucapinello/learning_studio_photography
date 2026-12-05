import test from 'node:test';
import assert from 'node:assert/strict';
import { enterReadingRoute, readingReturnHref, renderReadingRoom, requestReadingReturn } from '../dist/reading-room.js';

const scope = 'books/fick-decoded';
const origin = '#reading/' + scope;
const studies = [
  ['fill-the-umbrella', 'Printed p. 23'],
  ['read-both-sides-of-an-edge', 'Printed pp. 43–46'],
  ['two-passive-returns', 'Printed pp. 65–66'],
  ['monochrome-separation', 'Printed pp. 81–82'],
  ['opposite-color-hair-edges', 'Printed pp. 129–130']
];

test('the guided links return to their original row with a filter that hides every assignment card', t => {
  const query = { name: 'query', value: 'no-matching-assignment-486' };
  const form = { elements: [query], addEventListener() {} };
  let currentLink;
  const path = {
    open: false,
    addEventListener(type, action) { if (type === 'click') this.follow = action; },
    querySelector(selector) {
      assert.equal(selector, '[data-resource-id="' + currentLink.row.dataset.resourceId + '"]');
      return currentLink.row;
    }
  };
  const results = {
    addEventListener() {},
    querySelector() { assert.fail('The filtered card list cannot restore a guided link'); }
  };
  const elements = {
    '.reading-controls': form, '[data-reading-cards]': results,
    '[data-reading-count]': {}, '[data-study-path]': path
  };
  const screen = { querySelector: key => elements[key] };
  const globals = {
    FormData: class { *[Symbol.iterator]() { yield ['query', query.value]; } },
    location: { hash: origin },
    history: { replaceState(next) { this.state = next; } },
    CSS: { escape: String },
    document: { documentElement: { clientHeight: 844 } },
    window: { scrollBy() {} }
  };
  for (const [key, value] of Object.entries(globals)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => original ? Object.defineProperty(globalThis, key, original) : delete globalThis[key]);
  }

  renderReadingRoom(screen, { lessonId: scope });
  const list = screen.innerHTML.match(/<details[^>]+data-study-path>([\s\S]*?)<\/details>/)?.[1];
  assert.ok(list, 'the book exposes a guided study list');
  const rows = [...list.matchAll(/<li data-resource-id="([^"]+)">(.*?)<\/li>/g)];
  assert.equal(rows.length, studies.length);
  assert.match(results.innerHTML, /No reading matches/);
  for (const [index, [id, page]] of studies.entries()) {
    const [, resourceId, markup] = rows[index];
    const destination = '#lesson/' + id;
    assert.ok(markup.includes('href="' + destination + '"'), id);
    assert.ok(markup.includes('<span>' + page + '</span>'), id);
    assert.doesNotMatch(markup, /href="https?:|#page=/);
    const row = { dataset: { resourceId }, querySelectorAll: () => [currentLink] };
    let focused = false;
    currentLink = {
      row, hash: destination,
      closest: key => ({ '[data-resource-id]': row, 'a.lesson-link': currentLink })[key],
      getBoundingClientRect: () => ({ top: 230, height: 32 }),
      focus(options) { assert.ok(options.preventScroll); focused = true; }
    };
    path.follow({ button: 0, target: currentLink, currentTarget: path });
    enterReadingRoute(origin, destination, null);
    assert.equal(readingReturnHref(id), origin);
    requestReadingReturn();
    const restore = enterReadingRoute(destination, origin, null);
    path.open = false;
    assert.equal(renderReadingRoom(screen, { lessonId: scope, restore }), true);
    assert.ok(path.open && focused, id);
    assert.match(results.innerHTML, /No reading matches/);
  }
});
