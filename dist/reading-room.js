import { lessons } from './course.js?v=0.7.63';
import { allResources, filterResources } from './resources.js?v=0.7.63';
import { godoxCoverage } from './godox-reading.js?v=0.7.27';
import { nikonCoverage } from './nikon-extra-reading.js';
import { educatorCoverage } from './educator-reading.js?v=0.7.50';
import { bookCoverage, bookStudies } from './book-reading.js';
import { studioBooks } from './studio-book-map.js?v=0.7.58';

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
// Tab-local catalogue state is separate from exported notes and kit data.
const readingViews = new Map();
let lastReadingView = '';
let studyOrigin = null;
let explicitReturn = false;
const historyMarker = 'portraitWorkshopReadingEntry';
const lessonHistoryMarker = 'portraitWorkshopLessonEntry';

function markHistoryEntry(key, marker) {
  try {
    history.replaceState({ ...history.state, [key]: marker }, '');
  } catch {
    // Explicit return still works when the browser restricts history updates.
  }
}

// A history entry gets an opaque marker only when the reader opens a study.
// Position, text, and filters stay in this page and are discarded on reload.
function rememberStudy(link, resourceId, viewKey, fromStudyPath = false) {
  const marker = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  studyOrigin = {
    marker,
    route: location.hash,
    lessonRoute: link.hash,
    resourceId,
    fromStudyPath,
    viewKey,
    top: link.getBoundingClientRect().top
  };
  explicitReturn = false;
  markHistoryEntry(historyMarker, marker);
}

export function readingReturnHref(id) {
  return studyOrigin?.lessonRoute === '#lesson/' + id && !studyOrigin.relatedRoute ? studyOrigin.route : null;
}

export function requestReadingReturn() {
  explicitReturn = true;
}

export function enterReadingRoute(from, to, historyState, labLessonId) {
  const origin = studyOrigin;
  if (!origin) return null;
  if (origin.relatedRoute) {
    const relatedExperiment = origin.relatedRoute === '#lesson/' + labLessonId;
    if (relatedExperiment && ((from === origin.relatedRoute && to === '#lab') ||
      (from === '#lab' && to === origin.relatedRoute))) return null;
    // Only the lesson entry that led to this related study owns the book return.
    if (from === origin.relatedRoute && to === origin.lessonRoute && historyState?.[lessonHistoryMarker] === origin.marker) {
      delete origin.relatedRoute;
    } else {
      studyOrigin = null;
    }
    explicitReturn = false;
    return null;
  }
  const sameExperiment = origin.lessonRoute === '#lesson/' + labLessonId;
  if (to === origin.lessonRoute && (from === origin.route || (from === '#lab' && sameExperiment))) {
    markHistoryEntry(lessonHistoryMarker, origin.marker);
    return null;
  }
  if (sameExperiment && from === origin.lessonRoute && to === '#lab') return null;
  const relatedLessons = lessonMap.get(origin.lessonRoute.slice('#lesson/'.length))?.relatedLessonIds;
  if (from === origin.lessonRoute && relatedLessons?.some(id => to === '#lesson/' + id)) {
    origin.relatedRoute = to;
    explicitReturn = false;
    return null;
  }
  const returning = from === origin.lessonRoute && to === origin.route
    && (explicitReturn || historyState?.[historyMarker] === origin.marker);
  studyOrigin = null;
  explicitReturn = false;
  return returning ? origin : null;
}

function restoreStudy(results, origin) {
  const card = results.querySelector('[data-resource-id="' + CSS.escape(origin.resourceId) + '"]');
  const link = Array.from(card?.querySelectorAll('.lesson-link') || [])
    .find(candidate => candidate.hash === origin.lessonRoute);
  if (!link) return false;

  link.focus({ preventScroll: true });
  const bounds = link.getBoundingClientRect();
  const lastVisibleTop = Math.max(0, document.documentElement.clientHeight - bounds.height);
  const targetTop = Math.min(lastVisibleTop, Math.max(0, origin.top));
  window.scrollBy({ top: bounds.top - targetTop, behavior: 'instant' });
  return true;
}

export const hasReadingVisit = () => readingViews.size > 0;
const lessonMap = new Map(lessons.map(lesson => [lesson.id, lesson]));
const statuses = {reviewed: 'Written article reviewed', indexed: 'Index verified · video not watched', reference: 'Course reference · review pending', book: 'Book reading pointer'};
const greyBookId = 'grey-studio';
const editions = [...studioBooks, {
  id: greyBookId, author: 'Christopher Grey', title: bookCoverage.title,
  url: bookCoverage.sourceUrl, coverage: `${bookCoverage.publicationYear} edition. ${bookCoverage.pageNumbering} ${bookCoverage.editionContext}`
}];
const bookRoute = id => '#reading/books/' + id;
const external = (url, text) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(text)} ↗</a>`;
const options = (values, selected = '') => `<option value="">All</option>${values.map(([value, label]) => `<option value="${escape(value)}" ${value === selected ? 'selected' : ''}>${escape(label)}</option>`).join('')}`;
function bookTopicMap(book) {
  if (!book?.topicMap?.length) return '';
  const rows = book.topicMap.map(row => `
    <div><dt>${escape(row.topic)} <span>${escape(row.pages)}</span></dt>
    <dd>${escape(row.note)}</dd></div>`).join('');
  return `<details class="book-topic-map"><summary>Find a topic in your copy</summary><dl>${rows}</dl></details>`;
}
function guidedStudyPath(book, catalogue) {
  if (!book?.guidedStudyIds?.length) return '';
  const rows = book.guidedStudyIds.map(id => {
    const resource = catalogue.find(item => item.lessonId === id);
    const lesson = lessonMap.get(id);
    if (!resource || !lesson) return '';
    const source = external(book.copyUrl + '#page=' + resource.pdfPage, resource.pageLocator);
    return `<li data-resource-id="${escape(resource.id)}"><a class="lesson-link" href="#lesson/${escape(id)}">${escape(lesson.title)}</a><span>${source}</span></li>`;
  }).join('');
  return `<details class="book-topic-map book-study-path" data-study-path><summary>Five guided lighting studies</summary><ol>${rows}</ol></details>`;
}
function card(resource, currentBook) {
  const isBook = resource.status === 'book';
  const title = resource.bookId ? escape(resource.title) : external(resource.url, resource.title);
  const bookId = resource.bookId || greyBookId;
  const bookTitle = isBook && currentBook?.id !== bookId
    ? `<a class="reading-book-title" href="${bookRoute(bookId)}">${escape(resource.bookTitle)}</a>`
    : escape(resource.bookTitle);
  const byline = isBook ? `${bookTitle} · ${escape(resource.author)}` : `${escape(resource.author)} · ${escape(resource.format)}`;
  const pages = isBook ? `<p class="small">${escape(resource.pageLocator)}</p>` : '';
  const publisher = resource.bookId ? `<p class="small">${external(resource.url, 'Book details')}</p>` : '';
  const takeaway = resource.bookId || !isBook ? `<p>${escape(resource.takeaway)}</p>` : '';
  return `<article class="lesson-card reading-card" data-resource-id="${escape(resource.id)}">
    <div class="card-meta"><span>${escape(resource.provider)}</span><span>${escape(resource.fit)}</span></div>
    <h3>${title}</h3><p class="reading-byline">${byline}</p>
    <p class="reading-review">${escape(statuses[resource.status])}${resource.checkedOn ? ` · ${escape(resource.checkedOn)}` : ''}</p>
    ${pages}${publisher}${takeaway}
    <div class="reading-practice"><span class="eyebrow">Try one change</span><p>${escape(resource.exercise)}</p></div>
    <details class="reading-kit"><summary>Kit adaptation</summary><p>${escape(resource.kitNote)}</p></details>
    <div class="card-bottom"><span>${escape(resource.topic)} · ${escape(resource.level || 'Study')}</span></div>
    <div class="reading-lesson-links">${resource.lessonIds.map(id => lessonMap.has(id) ? `<a class="lesson-link" href="#lesson/${escape(id)}">Study: ${escape(lessonMap.get(id).title)}</a>` : '').join('')}</div>
  </article>`;
}
function bookScope() {
  return `<details><summary>Books · editions and page numbering</summary>
    <p>Use the page labels on each assignment. A printed page number and the position shown by a PDF or ebook reader may differ.</p>
    <ul>${studioBooks.map(book => `<li>${external(book.url, book.title)} · ${escape(book.author)}<p>${escape(book.coverage)}</p></li>`).join('')}
    <li>${external(bookCoverage.sourceUrl, bookCoverage.title)} · Christopher Grey
      <p>${bookStudies.length} assignments in the ${escape(bookCoverage.publicationYear)} edition. ${escape(bookCoverage.pageNumbering)} ${escape(bookCoverage.editionContext)} ${escape(bookCoverage.caveat)}</p>
    </li></ul></details>`;
}
function coverage() {
  return `<section class="reading-coverage" aria-labelledby="coverage-heading"><div class="eyebrow">What was checked</div><h2 id="coverage-heading">A transparent reading map.</h2><p>Written review means the accessible article or written companion was read. Index verification covers the public listing and destination; embedded videos are not claimed as watched. Exercises are original course adaptations.</p><details><summary>Godox · Academy and Photography Solutions coverage</summary><p>${escape(godoxCoverage.note)}</p><p>${escape(godoxCoverage.scope)}</p><p>${external(godoxCoverage.indexUrl, 'Open Photography Lighting Academy')} · ${external('https://www.godox.com/solutions-photography/', 'Open Photography Solutions')}</p><details><summary>Excluded listings and reasons (${godoxCoverage.excluded.length})</summary><ul>${godoxCoverage.excluded.map(item => `<li>${external(item.url, item.title)} <span class="small">(${escape(item.collection)})</span><p>${escape(item.reason)}</p></li>`).join('')}</ul></details></details><details><summary>Nikon · focused portrait and flash survey</summary><p>${escape(nikonCoverage.scope)}</p><p>${escape(nikonCoverage.method)}</p><p>${escape(nikonCoverage.exclusions)}</p><ul>${nikonCoverage.series.map(item => `<li>${external(item.url, item.title)} — ${escape(item.note)}</li>`).join('')}</ul></details><details><summary>Other educators · ${educatorCoverage.selected} selected resources from ${educatorCoverage.providerCount} publishers</summary><p>${escape(educatorCoverage.note)}</p><p class="small">${escape(educatorCoverage.providers.join(' · '))}</p></details>${bookScope()}<p class="small">“Current kit” means the original four-flash example and its modifiers. “Adaptable” uses a transferable principle with different equipment. “Extra equipment” identifies practical requirements beyond that example. Check each kit note against your own inventory.</p></section>`;
}

export function renderReadingRoom(container, { lessonId = '', restore = null } = {}) {
  const booksOnly = lessonId === 'books' || lessonId.startsWith('books/');
  const requestedBook = booksOnly ? lessonId.slice('books/'.length) : '';
  const book = editions.find(item => item.id === requestedBook);
  const initialLesson = lessonMap.has(lessonId) ? lessonId : '';
  const bookView = book ? 'books/' + book.id : requestedBook ? 'books/unavailable' : 'books';
  const viewKey = restore?.viewKey ?? (booksOnly ? bookView : initialLesson || lastReadingView);
  const remembered = readingViews.get(viewKey) || { lessonId: initialLesson };
  if (!booksOnly) lastReadingView = viewKey;
  const books = allResources.filter(item => item.status === 'book');
  const catalogue = book ? books.filter(item => (item.bookId || greyBookId) === book.id) : booksOnly ? books : allResources;
  const heading = book ? escape(book.title) : booksOnly ? 'Book page assignments' : 'Your portrait<br>reading map.';
  const description = book ? `${escape(book.author)} · ${catalogue.length} page assignments` : booksOnly
    ? `${requestedBook ? 'That book link is unavailable. ' : ''}Choose from ${editions.length} books. Find the pages in your copy, then open the linked lesson to try the exercise.`
    : `${allResources.length - books.length} web resources and ${books.length} book assignments connect to your lighting lessons.`;
  const catalogueLink = book ? '<a class="button quiet" data-all-books href="#reading/books">Browse all books</a>' : booksOnly
    ? '<a class="button quiet" href="#reading">Back to reading room</a>'
    : '<a class="button quiet" href="#reading/books">Browse book page assignments</a>';
  const providers = [...new Set((booksOnly ? books : allResources).map(item => item.provider))].sort();
  const reviewControl = booksOnly ? '' : `<label class="control-field">Review state<select name="status">${options(Object.entries(statuses))}</select></label>`;
  container.innerHTML = `<section class="reading-room"><div class="page-intro"><div>
    <h1>${heading}</h1><p>${description}</p>${book ? `<p class="small">${escape(book.coverage)}</p>` : ''}${catalogueLink}</div></div>
    ${guidedStudyPath(book, catalogue)}
    ${bookTopicMap(book)}
    <form class="reading-controls" role="search" aria-label="Filter the reading map">
      <label class="control-field reading-search">${booksOnly ? 'Search titles, authors, topics or pages' : 'Search topics, authors, titles or pages'}<input type="search" name="query" autocomplete="off"></label>
      <label class="control-field">Source<select name="provider">${options(providers.map(value => [value, value]))}</select></label>
      <label class="control-field">Linked lesson<select name="lessonId">${options(lessons.map(lesson => [lesson.id, lesson.title]), initialLesson)}</select></label>
      ${reviewControl}
      <label class="control-field">Equipment fit<select name="fit">${options(['Current kit', 'Adaptable', 'Extra equipment'].map(value => [value, value]))}</select></label>
      <button type="reset" class="quiet">Clear filters</button>
    </form>
    <div class="reading-results-head"><p class="small" data-reading-count role="status" aria-live="polite" aria-atomic="true"></p>
      ${booksOnly ? '' : '<a class="small" href="#lesson/first-observation">Start with the one-light lesson →</a>'}
    </div><div class="reading-grid" data-reading-cards></div>
    ${booksOnly ? `<section class="reading-coverage" aria-label="Book editions">${bookScope()}</section>` : coverage()}</section>`;
  const form = container.querySelector('.reading-controls');
  for (const field of form.elements) if (field.name && typeof remembered[field.name] === 'string') field.value = remembered[field.name];
  if (book && form.elements.provider) form.elements.provider.value = book.author + ' · book';
  const results = container.querySelector('[data-reading-cards]');
  const count = container.querySelector('[data-reading-count]');
  let renderedFilters;
  function update() {
    const filters = Object.fromEntries(new FormData(form));
    // A search field also emits change on blur. Keep the link under the
    // pointer intact when that blur is caused by clicking a result.
    const signature = JSON.stringify(filters);
    if (signature === renderedFilters) return;
    renderedFilters = signature;
    readingViews.set(viewKey, filters);
    const shown = filterResources(catalogue, filters);
    const webCount = shown.filter(item => item.status !== 'book').length;
    count.textContent = booksOnly
      ? `${shown.length} of ${catalogue.length} book assignments`
      : `${shown.length} of ${catalogue.length} reading entries · ${webCount} web resources · ${shown.length - webCount} book assignments`;
    results.innerHTML = shown.map(item => card(item, book)).join('') || `<div class="reading-empty"><h3>No reading matches these filters.</h3><p>Try fewer words, another source, or clear the filters to see all entries in this view.</p><button type="button" class="quiet" data-clear-reading>Clear all filters</button></div>`;
  }
  form.addEventListener('submit', event => event.preventDefault());
  const change = event => {
    if (book && event?.target?.name === 'provider') {
      if (event.type === 'input') return;
      const filters = Object.fromEntries(new FormData(form));
      const nextBook = editions.find(item => item.author + ' · book' === filters.provider);
      const nextView = nextBook ? 'books/' + nextBook.id : 'books';
      readingViews.set(nextView, filters);
      location.hash = 'reading/' + nextView;
    } else update();
  };
  form.addEventListener('input', change);
  form.addEventListener('change', change);
  if (book) container.querySelector('[data-all-books]')?.addEventListener('click', event => {
    if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) readingViews.delete('books');
  });
  const clear = () => {
    if (book) { readingViews.delete('books'); location.hash = 'reading/books'; return; }
    for (const field of form.elements) if (field.name) field.value = '';
    update();
  };
  form.addEventListener('reset', event => { event.preventDefault(); clear(); });
  const studyPath = book?.guidedStudyIds && container.querySelector('[data-study-path]');
  function followStudy(event) {
    if (event.target.closest('[data-clear-reading]')) {
      clear();
      form.querySelector('input').focus();
      return;
    }
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a.lesson-link');
    if (link) rememberStudy(link, link.closest('[data-resource-id]').dataset.resourceId, viewKey, Boolean(studyPath && event.currentTarget === studyPath));
  }
  results.addEventListener('click', followStudy);
  studyPath?.addEventListener('click', followStudy);
  update();
  if (restore?.fromStudyPath && studyPath) {
    studyPath.open = true;
    return restoreStudy(studyPath, restore);
  }
  return !!restore && restoreStudy(results, restore);
}
