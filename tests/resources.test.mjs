import test from 'node:test';
import assert from 'node:assert/strict';
import { allResources, canonicalResourceUrl, filterResources } from '../dist/resources.js';
import { lessons } from '../dist/course.js';
import { bookStudies } from '../dist/book-reading.js';
import { godoxReadingList } from '../dist/godox-reading.js';
import { nikonExtraReadingList } from '../dist/nikon-extra-reading.js';
import { educatorReadingList } from '../dist/educator-reading.js';

test('reading map includes mapped collections with valid unique identities and lesson links', () => {
  assert.equal(new Set(allResources.map(resource => resource.id)).size, allResources.length);
  assert.equal(new Set(allResources.map(resource => canonicalResourceUrl(resource.url))).size, allResources.length);
  const lessonIds = new Set(lessons.map(lesson => lesson.id));
  for (const resource of allResources) {
    assert.ok(resource.title && resource.provider && resource.author && resource.topic && resource.exercise && resource.kitNote, resource.id);
    assert.ok(['reviewed', 'indexed', 'reference', 'book'].includes(resource.status), resource.id);
    assert.ok(['Current kit', 'Adaptable', 'Extra equipment'].includes(resource.fit), resource.id);
    assert.equal(new URL(resource.url).protocol, 'https:');
    assert.ok(resource.lessonIds.length > 0);
    for (const id of resource.lessonIds) assert.ok(lessonIds.has(id), `${resource.id}: missing ${id}`);
  }
  for (const item of [...godoxReadingList, ...nikonExtraReadingList, ...educatorReadingList]) {
    const resource = allResources.find(candidate => canonicalResourceUrl(candidate.url) === canonicalResourceUrl(item.url));
    assert.ok(resource, item.title);
    assert.equal(resource.status, item.verified === 'full' ? 'reviewed' : item.verified);
  }
});

test('canonical URL merging keeps meaningful YouTube queries and book chapters distinct', () => {
  assert.equal(canonicalResourceUrl('https://www.godox.com/example/?utm_source=mail'), canonicalResourceUrl('https://godox.com/example'));
  assert.notEqual(canonicalResourceUrl('https://www.youtube.com/watch?v=first'), canonicalResourceUrl('https://youtube.com/watch?v=second'));
  assert.notEqual(canonicalResourceUrl('https://example.com/book.pdf#page=13'), canonicalResourceUrl('https://example.com/book.pdf#page=22'));
  const shared = allResources.find(resource => resource.url.includes('/lighting-with-two-speedlights'));
  assert.ok(shared.lessonIds.includes('four-light-separation'));
  assert.ok(shared.lessonIds.includes('exposure-control'));
  assert.ok(shared.lessonIds.includes('two-light-fill'));
});

test('book pointers use printed-page offset without adding duplicate whole-book references', () => {
  const books = allResources.filter(resource => resource.status === 'book');
  assert.equal(books.length, bookStudies.length);
  for (const resource of books) {
    assert.equal(new URL(resource.url).hash, `#page=${resource.pageStart + 2}`);
    assert.ok(resource.pageRange);
  }
  assert.equal(allResources.filter(resource => resource.url.includes('studiolighting.pdf')).length, books.length);
  assert.ok(!allResources.some(resource => /product-|onlinemanual\.|specifications|Broch_/i.test(resource.url)));
});

test('search combines words and filters including secondary lesson mappings', () => {
  assert.equal(filterResources(allResources, {}).length, allResources.length);
  assert.equal(filterResources(allResources, { query: 'NOT-A-REAL-RESOURCE-9283' }).length, 0);
  const shown = filterResources(allResources, { provider: 'Nikon', lessonId: 'exposure-control', status: 'reviewed', fit: 'Current kit', query: '  TWO speedlights  ' });
  assert.ok(shown.some(resource => resource.url.endsWith('/lighting-with-two-speedlights')));
  assert.ok(shown.every(resource => resource.provider === 'Nikon' && resource.status === 'reviewed' && resource.fit === 'Current kit'));
  assert.equal(filterResources(allResources, { status: 'book' }).length, bookStudies.length);
  const byAuthor = filterResources(allResources, { query: 'Joe McNally' });
  assert.ok(byAuthor.length >= 2);
});

test('pending references do not silently become reviewed material', () => {
  const pending = allResources.filter(resource => resource.status === 'reference');
  assert.ok(pending.length > 0);
  assert.ok(pending.every(resource => resource.checkedOn === null && resource.takeaway.includes('not been reviewed')));
  assert.ok(allResources.filter(resource => resource.status === 'indexed').every(resource => resource.verified === 'indexed'));
});
