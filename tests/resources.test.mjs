import test from 'node:test';
import assert from 'node:assert/strict';
import { allResources, canonicalResourceUrl, filterResources } from '../dist/resources.js';
import { lessons } from '../dist/course.js';
import { bookStudies, bookCoverage } from '../dist/book-reading.js';
import { studioBooks } from '../dist/studio-book-map.js';
import { godoxReadingList } from '../dist/godox-reading.js';
import { nikonExtraReadingList } from '../dist/nikon-extra-reading.js';
import { educatorReadingList } from '../dist/educator-reading.js';

test('reading map includes mapped collections with valid unique identities and lesson links', () => {
  assert.equal(new Set(allResources.map(resource => resource.id)).size, allResources.length);
  const web = allResources.filter(resource => resource.status !== 'book');
  assert.equal(new Set(web.map(resource => canonicalResourceUrl(resource.url))).size, web.length);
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

test('Grey assignments share one catalog record and retain all source and secondary lesson mappings', () => {
  const books = allResources.filter(resource => resource.bookId === bookCoverage.id);
  assert.equal(books.length, bookStudies.length);
  for (const resource of books) {
    assert.equal(resource.url, bookCoverage.url);
    assert.equal(resource.pageLocator, `Printed pp. ${resource.pageRange}`);
    assert.ok(resource.pageRange);
  }
  assert.equal(allResources.filter(resource => resource.url === bookCoverage.url).length, books.length);
  assert.deepEqual(books.find(item => item.id === 'book-softbox-distance').lessonIds, ['relative-size', 'softbox-distance-study']);
  assert.deepEqual(books.find(item => item.id === 'book-nose-shadow').lessonIds, ['classic-shaping', 'key-height-study']);
  assert.ok(!allResources.some(resource => resource.status !== 'book' && /product-|onlinemanual\.|specifications|Broch_/i.test(resource.url)));
});

test('page assignments are searchable by book, author and locator even when they share a title URL', () => {
  for (const book of studioBooks) {
    const assignments = allResources.filter(resource => resource.bookId === book.id);
    assert.equal(assignments.length, book.readings.length);
    assert.ok(!allResources.some(resource => resource.status !== 'book'
      && canonicalResourceUrl(resource.url) === canonicalResourceUrl(book.url)),
      'A book title page should only appear through its assignments');
    for (const reading of book.readings) {
      const entry = assignments.find(resource => resource.title === reading.title && resource.pageLocator === reading.pages);
      assert.ok(entry, reading.id);
      assert.equal(entry.status, 'book');
      assert.equal(entry.url, book.url);
      assert.ok(entry.lessonIds.includes(reading.lessonId));
      const query = [book.title, book.author, reading.pages.replace(/[–—]/g, '-')].join(' ');
      assert.ok(filterResources(allResources, { query, status: 'book' }).includes(entry));
    }
  }
});

test('search combines words and filters including secondary lesson mappings', () => {
  assert.equal(filterResources(allResources, {}).length, allResources.length);
  assert.equal(filterResources(allResources, { query: 'NOT-A-REAL-RESOURCE-9283' }).length, 0);
  const shown = filterResources(allResources, { provider: 'Nikon', lessonId: 'exposure-control', status: 'reviewed', fit: 'Current kit', query: '  TWO speedlights  ' });
  assert.ok(shown.some(resource => resource.url.endsWith('/lighting-with-two-speedlights')));
  assert.ok(shown.every(resource => resource.provider === 'Nikon' && resource.status === 'reviewed' && resource.fit === 'Current kit'));
  assert.equal(filterResources(allResources, { status: 'book' }).length,
    bookStudies.length + studioBooks.reduce((total, book) => total + book.readings.length, 0));
  const byAuthor = filterResources(allResources, { query: 'Joe McNally' });
  assert.ok(byAuthor.length >= 2);
});

test('the rim flare exercise links its Hough assignment and shares the reviewed Nikon rim article', () => {
  const book = filterResources(allResources, { lessonId: 'rim-flare-test', status: 'book', query: 'Hough 3.1 3.8' });
  assert.deepEqual(book.map(entry => entry.id), ['book-hough-studio-art-hough-rim-flare']);
  assert.match(book[0].pageLocator, /134–137 and 163–166/);
  const nikon = filterResources(allResources, { lessonId: 'rim-flare-test', status: 'reviewed', query: 'Simple Two-Flash Set-up' });
  assert.deepEqual(nikon.map(entry => entry.id), ['nikon-tejada-two-flash-rim']);
  assert.ok(nikon[0].lessonIds.includes('third-light'));
});

test('bounce practice has one Tuck assignment and preserves the earlier Jade and Nikon lesson links', () => {
  const books = filterResources(allResources, { lessonId: 'bounce-surface', status: 'book' });
  const tuck = books.find(item => item.bookId === 'tuck-studio');
  assert.equal(tuck.id, 'book-tuck-studio-tuck-bounce-surface');
  assert.match(tuck.pageLocator, /68–69.*Practical Example, p\. 69/);
  const jade = books.find(item => item.bookId === 'jade-light-guide');
  assert.equal(jade.pageLocator, 'Guide p. 29');
  assert.deepEqual(jade.lessonIds, ['feathering', 'bounce-surface']);
  const nikon = filterResources(allResources, { lessonId: 'bounce-surface', status: 'reviewed', query: 'Neil Freeman' });
  assert.deepEqual(nikon.map(item => item.id), ['nikon-school-on-camera-flash']);
  assert.ok(nikon[0].lessonIds.includes('exposure-control'));
});

test('pending references do not silently become reviewed material', () => {
  const pending = allResources.filter(resource => resource.status === 'reference');
  assert.ok(pending.length > 0);
  assert.ok(pending.every(resource => resource.checkedOn === null && resource.takeaway.includes('not been reviewed')));
  assert.ok(allResources.filter(resource => resource.status === 'indexed').every(resource => resource.verified === 'indexed'));
});

test('the Fick camera-mark study has its own plate and plan beside the existing snoot exercise', () => {
  const [castShadow] = filterResources(allResources, { lessonId: 'place-cast-shadow', status: 'book', query: 'Fick' });
  assert.equal(castShadow.id, 'book-fick-decoded-fick-cast-shadow');
  assert.equal(castShadow.pageLocator, 'Printed pp. 61–62');
  const [smallPool] = filterResources(allResources, { lessonId: 'narrow-beams', status: 'book', query: 'Fick' });
  assert.equal(smallPool.id, 'book-fick-decoded-fick-one-pool');
  assert.equal(smallPool.pageLocator, 'Printed pp. 55–56');
});

test('the forward-lean lesson links once to the written Hurley recap with its review scope', () => {
  const lesson = lessons.find(item => item.id === 'lean-from-hips');
  const readings = filterResources(allResources, { lessonId: lesson.id, provider: 'V-Flat World', status: 'reviewed', query: 'Peter Hurley' });
  assert.deepEqual(readings.map(item => item.id), ['vflat-hurley-forward-lean']);
  const [source] = readings;
  assert.equal(source.url, lesson.references[0].url);
  assert.equal(source.format, 'Written session recap');
  assert.match(source.kitNote, /embedded video was not watched/);
  assert.equal(allResources.filter(item => canonicalResourceUrl(item.url) === canonicalResourceUrl(source.url)).length, 1);
});

test('Jade symmetry study uses the p. 18 text and preserves the separate key-and-fill assignment', () => {
  const [symmetry] = filterResources(allResources, { lessonId: 'balance-both-cheeks', status: 'book', query: 'Jade Symmetry' });
  assert.equal(symmetry.id, 'book-jade-light-guide-symmetry-cheeks');
  assert.equal(symmetry.pageLocator, 'Guide p. 18 · Symmetry');
  assert.deepEqual(symmetry.lessonIds, ['balance-both-cheeks']);
  const fill = allResources.find(item => item.id === 'book-jade-light-guide-fill-contribution');
  assert.equal(fill.pageLocator, 'Guide pp. 16–18');
  assert.deepEqual(fill.lessonIds, ['two-light-fill']);
  assert.equal(symmetry.url, fill.url);
});

test('Hough’s front-diffuser card maps one plate and preserves the separate indexed Godox viewing prompt', () => {
  const book = studioBooks.find(item => item.id === 'hough-studio-art');
  assert.equal(book.readings.filter(reading => reading.lessonId === 'front-diffuser-test').length, 1);
  assert.ok(book.topicMap.some(item => item.pages.includes('171–174') && item.note.includes('p. 173')));
  const [chapter] = filterResources(allResources, { lessonId: 'front-diffuser-test', query: 'Hough 3.10 173', status: 'book' });
  assert.equal(chapter.id, 'book-hough-studio-art-hough-front-diffuser');
  assert.equal(chapter.pageLocator, 'PDF viewer pp. 171–174 · chapter 3, fig. 3.10 · front panel p. 173');
  const [viewing] = filterResources(allResources, { lessonId: 'front-diffuser-test', query: 'Magic of Beauty Dish', status: 'indexed' });
  assert.deepEqual(viewing.lessonIds, ['clamshell-beauty', 'front-diffuser-test']);
  assert.match(viewing.reviewScope, /video not watched/);
  const equipment = 'https://www.godox.com/product-d/ST-Series.html';
  assert.ok(lessons.find(item => item.id === 'front-diffuser-test').references.some(ref => ref.url === equipment));
  assert.ok(!allResources.some(item => item.url === equipment));
});
