import { lessons } from './course.js?v=0.7.30';
import { readingList, readingReviewedOn } from './reading.js';
import { nikonExtraReadingList } from './nikon-extra-reading.js';
import { godoxReadingList } from './godox-reading.js?v=0.7.27';
import { educatorReadingList } from './educator-reading.js?v=0.7.30';
import { portraitReadingList } from './portrait-reading.js';
import { bookStudies, bookCoverage } from './book-reading.js';
import { studioBooks } from './studio-book-map.js?v=0.7.27';

// Keep meaningful video queries and PDF page anchors; remove URL presentation differences.
export function canonicalResourceUrl(value) {
  const url = new URL(value);
  url.hostname = url.hostname.toLowerCase().replace(/^www\./, '');
  url.pathname = url.pathname.replace(/\/+$/, '') || '/';
  for (const key of [...url.searchParams.keys()]) if (/^(utm_|fbclid$|gclid$)/i.test(key)) url.searchParams.delete(key);
  url.searchParams.sort();
  if (!url.pathname.toLowerCase().endsWith('.pdf')) url.hash = '';
  return url.toString();
}
const lessonMap = new Map(lessons.map(lesson => [lesson.id, lesson]));
const slug = text => text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function providerFor(url) {
  const host = new URL(url).hostname;
  for (const [domain, name] of [['strobist', 'Strobist'], ['fujifilm', 'Fujifilm'], ['canon', 'Canon'], ['nikon', 'Nikon'], ['profoto', 'Profoto'], ['adorama', 'Adorama'], ['godox', 'Godox']]) if (host.includes(domain)) return name;
  return host.replace(/^www\./, '');
}
const resources = new Map();
function add(item, defaults = {}) {
  const lesson = lessonMap.get(item.lessonId);
  const resource = { ...defaults, ...item };
  resource.id ||= `${slug(resource.provider || providerFor(resource.url))}-${slug(resource.title)}`;
  resource.provider ||= providerFor(resource.url);
  resource.status = resource.verified === 'full' ? 'reviewed' : resource.status || resource.verified;
  resource.verified = resource.status;
  resource.lessonIds = [...new Set(resource.lessonIds || [resource.lessonId])];
  resource.exercise ||= lesson?.exercise?.steps?.slice(0, 2).join(' ') || 'Make one controlled comparison and record the visible change.';
  resource.kitNote ||= 'Use the original four-flash example kit for the linked exercise; compare its modifiers and trigger requirements with your own inventory.';
  // A title page can serve many distinct assignments in the same book.
  const key = resource.bookId ? resource.id : canonicalResourceUrl(resource.url);
  const existing = resources.get(key);
  if (existing) existing.lessonIds = [...new Set([...existing.lessonIds, ...resource.lessonIds])];
  else resources.set(key, resource);
}
readingList.forEach(item => add(item, { provider: 'Nikon', checkedOn: readingReviewedOn }));
nikonExtraReadingList.forEach(item => add(item, { provider: 'Nikon' }));
godoxReadingList.forEach(item => add(item, { provider: 'Godox' }));
educatorReadingList.forEach(item => add(item));
portraitReadingList.forEach(item => add(item));
for (const book of studioBooks) {
  for (const reading of book.readings) {
    add({
      ...reading, id: `book-${book.id}-${reading.id}`, bookId: book.id, bookTitle: book.title,
      provider: `${book.author} · book`, author: book.author, url: book.url,
      status: 'book', format: 'Book assignment', topic: lessonMap.get(reading.lessonId)?.title,
      pageLocator: reading.pages
    });
  }
}
bookStudies.forEach(item => add({
  ...item, id: `book-${item.id}`, title: item.topic,
  url: `${bookCoverage.sourceUrl}#page=${item.pageStart + 2}`,
  provider: 'Christopher Grey · book', author: 'Christopher Grey', status: 'book',
  bookTitle: bookCoverage.title,
  pageLocator: `Printed pp. ${item.pageRange} · PDF pages ${item.pageStart + 2}–${item.pageEnd + 2}`,
  checkedOn: bookCoverage.checkedOn, format: 'Book reading pointer', level: 'Study',
  takeaway: 'A focused reading assignment with an original practice prompt.',
  fit: item.id === 'meter-placement' ? 'Extra equipment' : 'Adaptable',
  kitNote: item.realStudioOnly ? 'Make this comparison in the real studio; consult the chapter for the equipment it uses.' : 'Use the linked lesson to adapt the principle to your own lights.'
}));
// These remain honest pointers: no newly reviewed article or video claim is inferred.
const bookTitleUrls = new Set(studioBooks.map(book => canonicalResourceUrl(book.url)));
for (const lesson of lessons) for (const reference of lesson.references || []) {
  if (reference.url.startsWith('https://lucapinello.github.io/learning_studio_photography/#lesson/')) continue;
  const key = canonicalResourceUrl(reference.url);
  if (bookTitleUrls.has(key)) continue;
  if (resources.has(key)) {
    const existing = resources.get(key);
    existing.lessonIds = [...new Set([...existing.lessonIds, lesson.id])];
    continue;
  }
  if (/studiolighting\.pdf|product-|\/support\/|onlinemanual\.|\/p\/sb-5000|specifications|guide-number|manual|broch(?:ure)?/i.test(`${reference.url} ${reference.label}`)) continue;
  add({
    title: reference.label, url: reference.url, provider: providerFor(reference.url),
    author: 'See the original source', topic: lesson.title, level: 'Study',
    lessonId: lesson.id, status: 'reference', checkedOn: null, format: 'Course reference', fit: 'Adaptable',
    takeaway: 'An existing course reference for this topic. Use the linked lesson’s controlled experiment as your starting point; this page has not been reviewed for the expanded reading map.'
  });
}
export const allResources = [...resources.values()];

const searchable = value => value.toLocaleLowerCase().replace(/[–—−]/g, '-');

export function filterResources(items = allResources, filters = {}) {
  const words = searchable(filters.query || '').trim().split(/\s+/).filter(Boolean);
  return items.filter(item => {
    if (filters.provider && item.provider !== filters.provider) return false;
    if (filters.lessonId && !item.lessonIds.includes(filters.lessonId)) return false;
    if (filters.status && item.status !== filters.status) return false;
    if (filters.fit && item.fit !== filters.fit) return false;
    const haystack = searchable([item.title, item.bookTitle, item.pageLocator, item.provider, item.author, item.topic, item.takeaway, item.exercise, item.kitNote, ...item.lessonIds.map(id => lessonMap.get(id)?.title)].join(' '));
    return words.every(word => haystack.includes(word));
  });
}
