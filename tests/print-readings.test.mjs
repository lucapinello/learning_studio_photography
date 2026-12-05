import test from 'node:test';
import assert from 'node:assert/strict';
import {editions} from '../dist/book-citations.js';
import {allResources} from '../dist/resources.js';
import {lessons} from '../dist/course.js';
import {handoutReferences} from '../dist/print-readings.js';

test('focused handouts retain primary references and add edition-specific book locators', () => {
  const lesson = lessons.find(item => item.id === 'front-diffuser-test');
  const original = structuredClone(lesson.references);
  const references = handoutReferences(lesson);
  assert.deepEqual(references.map(ref => ref.url), original.map(ref => ref.url));
  assert.deepEqual(references[0].pages, ['PDF viewer pp. 171–174 · chapter 3, fig. 3.10 · front panel p. 173']);
  assert.deepEqual(lesson.references, original);
  const grey = handoutReferences(lessons.find(item => item.id === 'posing-and-light')).find(ref => ref.url === editions.grey.url);
  assert.deepEqual(grey.pages, ['Printed pp. 112–116']);
});

test('all reading assignments and handouts cite book listings, with page numbers separate from URLs', () => {
  const books = allResources.filter(item => item.status === 'book');
  const listings = new Map(Object.values(editions).map(book => [book.id, book]));
  const hosts = new Set(['seattle.bibliocommons.com', 'www.crowood.com', 'play.google.com',
    'www.larajadeeducation.com', 'www.johnfickphotography.com']);
  assert.equal(books.length, 54);
  for (const item of books) {
    const book = listings.get(item.bookId);
    assert.equal(item.url, book.url);
    assert.ok(hosts.has(new URL(item.url).hostname));
    assert.doesNotMatch(item.url, /\.pdf|#page=/i);
    for (const lessonId of item.lessonIds) {
      const refs = handoutReferences(lessons.find(lesson => lesson.id === lessonId));
      const matches = refs.filter(ref => ref.url === book.url);
      assert.equal(matches.length, 1, lessonId);
      const [ref] = matches;
      assert.ok(ref.label.includes(book.author) && ref.label.includes(book.imprint), lessonId);
      assert.ok([ref.label, ...ref.pages].join(' ').toLowerCase().includes(item.pageLocator.toLowerCase()), item.id);
    }
  }
  for (const lesson of lessons) {
    for (const ref of lesson.references) {
      const source = [...listings.values()].find(book => ref.label.includes(book.author));
      if (source) {
        assert.equal(ref.url, source.url);
        assert.ok(ref.label.includes(source.imprint));
      }
    }
  }
});
