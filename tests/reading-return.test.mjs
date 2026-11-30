import test from 'node:test';
import assert from 'node:assert/strict';
import { renderReadingRoom, enterReadingRoute, readingReturnHref, requestReadingReturn } from '../dist/reading-room.js';
import { allResources } from '../dist/resources.js';

const firstAssignment = allResources.find(item => item.bookId);
const returnCases = [
  ['lesson results', 'first-observation', 'shadow-direction', 'nikon-tejada-easy-flash'],
  ['book assignments', 'books', firstAssignment.lessonId, firstAssignment.id],
  ['a single book', 'books/' + firstAssignment.bookId, firstAssignment.lessonId, firstAssignment.id],
  ['the Hough movement assignment', 'books/hough-studio-art', 'movement-endpoint', 'hough-movement-zone', 'motion-duration']
];
for (const [label, scope, lessonId, resourceId, relatedId] of returnCases) {
  test(`return restores the chosen study in ${label}, with the link visible after a resize`, t => {
    const route = '#reading/' + scope;
    const destination = '#lesson/' + lessonId;
    const events = new Map();
    let entryState = { otherApplicationKey: 'untouched' };
    let readingEntry;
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
    const otherLink = makeLink('#lesson/' + (lessonId === 'first-observation' ? 'shadow-direction' : 'first-observation'));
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
        if (selector === '[data-all-books]') return null;
        return {};
      }
    };

    function openLesson() {
      location.hash = route;
      entryState = { otherApplicationKey: 'untouched' };
      renderReadingRoom(container, {lessonId: scope});
      events.get('click')({ target: link, button: 0, ctrlKey: true });
      assert.equal(readingReturnHref(lessonId), null, 'opening in a separate tab leaves no origin');
      events.get('click')({ target: link, button: 0 });
      assert.equal(entryState.otherApplicationKey, 'untouched');
      readingEntry = entryState;
      location.hash = destination;
      entryState = { localLessonKey: 'preserved' };
      assert.equal(enterReadingRoute(route, destination, entryState), null);
      assert.equal(entryState.localLessonKey, 'preserved');
      assert.equal(readingReturnHref(lessonId), route);
      assert.equal(readingReturnHref('other-lesson'), null);
    }

    openLesson();
    const back = enterReadingRoute(destination, route, readingEntry);
    viewportHeight = 300;
    linkTop = 2000;
    assert.equal(renderReadingRoom(container, {lessonId: scope, restore:back}), true);
    assert.equal(focused, link);
    assert.equal(lastScroll.top, 2000 - (300 - 30));
    assert.equal(readingReturnHref(lessonId), null);

    openLesson();
    requestReadingReturn();
    assert.equal(enterReadingRoute(destination, route, null).resourceId, resourceId, 'explicit return opens a fresh history entry');
    openLesson();
    assert.equal(enterReadingRoute(destination, route, null), null, 'ordinary reading navigation starts at the top');
    openLesson();
    for (let visit = 0; visit < 2; visit++) {
      enterReadingRoute(destination, '#lab', null, lessonId);
      enterReadingRoute('#lab', destination, null, lessonId);
      assert.equal(readingReturnHref(lessonId), route, 'experiment and resume retain the selected assignment');
    }
    requestReadingReturn();
    assert.equal(enterReadingRoute(destination, route, null).resourceId, resourceId);
    openLesson();
    enterReadingRoute(destination, '#lab', null, lessonId);
    enterReadingRoute('#lab', destination, null, '');
    assert.equal(readingReturnHref(lessonId), null, 'opening a different setup in the lab ends the assignment trip');
    openLesson();
    enterReadingRoute(destination, '#equipment', null);
    assert.equal(enterReadingRoute('#equipment', route, readingEntry), null, 'an unrelated trip cannot restore stale focus');
    if (relatedId) {
      const related = '#lesson/' + relatedId;
      openLesson();
      const initialLessonEntry = entryState;
      enterReadingRoute(destination, '#lab', null, lessonId);
      entryState = { anotherKey: 'preserved' };
      enterReadingRoute('#lab', destination, entryState, lessonId);
      const resumedEntry = entryState;
      assert.equal(resumedEntry.anotherKey, 'preserved');
      assert.doesNotMatch(JSON.stringify(resumedEntry), /hough|movement|books|lesson\//);
      for (const markedEntry of [resumedEntry, initialLessonEntry]) {
        enterReadingRoute(destination, related, null, lessonId);
        assert.equal(readingReturnHref(lessonId), null, 'the book origin is suspended during the detour');
        assert.equal(readingReturnHref(relatedId), null);
        enterReadingRoute(related, '#lab', null, relatedId);
        enterReadingRoute('#lab', related, null, relatedId);
        assert.equal(readingReturnHref(relatedId), null, 'the related lesson can rehearse in its own lab without inheriting the book return');
        enterReadingRoute(related, destination, markedEntry, lessonId);
        assert.equal(readingReturnHref(lessonId), route, 'Back to the original lesson restores its book return');
      }
      requestReadingReturn();
      const restored = enterReadingRoute(destination, route, null, lessonId);
      assert.equal(restored.resourceId, resourceId);
      focused = null;
      assert.equal(renderReadingRoom(container, {lessonId: scope, restore:restored}), true);
      assert.equal(focused, link);

      for (const unrelatedState of [null, { ...resumedEntry }]) {
        openLesson();
        enterReadingRoute(destination, related, null);
        enterReadingRoute(related, destination, unrelatedState);
        assert.equal(readingReturnHref(lessonId), null, 'a fresh entry or an older trip cannot revive the assignment');
      }
      openLesson();
      enterReadingRoute(destination, related, null);
      enterReadingRoute(related, '#equipment', null);
      enterReadingRoute('#equipment', destination, entryState);
      assert.equal(readingReturnHref(lessonId), null, 'leaving the related study for equipment ends the trip');
      openLesson();
      enterReadingRoute(destination, related, null);
      enterReadingRoute(related, '#lab', null, '');
      enterReadingRoute('#lab', related, null, relatedId);
      enterReadingRoute(related, destination, entryState);
      assert.equal(readingReturnHref(lessonId), null, 'an unrelated free lab ends the suspended trip');
    }
  });
}

test('books have a direct filtered view and clearing it keeps web entries out', t => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'FormData');
  class FormValues {
    constructor(form) { this.fields = form.elements; }
    *[Symbol.iterator]() { for (const field of this.fields) yield [field.name, field.value]; }
  }
  Object.defineProperty(globalThis, 'FormData', { configurable: true, value: FormValues });
  t.after(() => Object.defineProperty(globalThis, 'FormData', original));
  const events = new Map();
  const query = { name: 'query', value: '' };
  const form = { elements: [query], addEventListener(name, fn) { events.set(name, fn); } };
  let cardsWritten = 0;
  let cards = '';
  const results = {
    addEventListener() {},
    get innerHTML() { return cards; },
    set innerHTML(value) { cards = value; cardsWritten++; }
  };
  const count = {};
  const nodes = { '.reading-controls': form, '[data-reading-cards]': results, '[data-reading-count]': count };
  const container = { querySelector: selector => nodes[selector] };
  const books = allResources.filter(item => item.status === 'book');
  renderReadingRoom(container);
  assert.ok(container.innerHTML.includes('href="#reading/books"'));
  renderReadingRoom(container, { lessonId: 'books' });
  assert.equal(count.textContent, `${books.length} of ${books.length} book assignments`);
  assert.ok(!results.innerHTML.includes('data-resource-id="nikon-tejada-easy-flash"'));
  const example = books.find(book => book.bookId);
  assert.ok(results.innerHTML.includes(`data-resource-id="${example.id}"`));
  assert.ok(results.innerHTML.includes(example.pageLocator));
  assert.ok(results.innerHTML.includes(`href="#reading/books/${example.bookId}"`));
  assert.ok(results.innerHTML.includes(`href="#lesson/${example.lessonId}"`));
  query.value = 'not-a-book-title-9283';
  events.get('input')();
  assert.equal(count.textContent, `0 of ${books.length} book assignments`);
  const beforeBlur = cardsWritten;
  events.get('change')();
  assert.equal(cardsWritten, beforeBlur, 'blurring a search must preserve the clicked result node');
  events.get('reset')({ preventDefault() {} });
  assert.equal(count.textContent, `${books.length} of ${books.length} book assignments`);
  for (const id of [...new Set(books.map(item => item.bookId || 'grey-studio'))]) {
    const expected = books.filter(item => (item.bookId || 'grey-studio') === id);
    renderReadingRoom(container, { lessonId: 'books/' + id });
    assert.equal(count.textContent, `${expected.length} of ${expected.length} book assignments`);
    assert.ok(container.innerHTML.includes(expected[0].author));
    assert.ok(results.innerHTML.includes(expected[0].pageLocator));
    assert.ok(container.innerHTML.includes('data-all-books'));
  }
  renderReadingRoom(container, { lessonId: 'books/unrecognized-title' });
  assert.ok(container.innerHTML.includes('That book link is unavailable.'));
  assert.equal(count.textContent, `${books.length} of ${books.length} book assignments`);
});
