import { lessons } from './course.js?v=0.7.0';
import { allResources, filterResources } from './resources.js?v=0.7.0';
import { godoxCoverage } from './godox-reading.js';
import { nikonCoverage } from './nikon-extra-reading.js';
import { educatorCoverage } from './educator-reading.js';
import { bookCoverage } from './book-reading.js';

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
// Tab-local catalogue state is separate from exported notes and kit data.
const readingViews = new Map();
let lastReadingView = '';
let studyOrigin = null;
let explicitReturn = false;
const historyMarker = 'portraitWorkshopReadingEntry';

// A history entry gets an opaque marker only when the reader opens a study.
// Position, text, and filters stay in this page and are discarded on reload.
function rememberStudy(link, resourceId, viewKey) {
  const marker = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  studyOrigin = {
    marker,
    route: location.hash,
    lessonRoute: link.hash,
    resourceId,
    viewKey,
    top: link.getBoundingClientRect().top
  };
  explicitReturn = false;
  try {
    history.replaceState({ ...history.state, [historyMarker]: marker }, '');
  } catch {
    // An embedded browser can restrict history updates. The return link still works.
  }
}

export function readingReturnHref(id) {
  return studyOrigin?.lessonRoute === '#lesson/' + id ? studyOrigin.route : null;
}

export function requestReadingReturn() {
  explicitReturn = true;
}

export function enterReadingRoute(from, to, historyState) {
  const origin = studyOrigin;
  if (!origin) return null;
  if (from === origin.route && to === origin.lessonRoute) return null;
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
const external = (url, text) => `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(text)} ↗</a>`;
const options = (values, selected = '') => `<option value="">All</option>${values.map(([value, label]) => `<option value="${escape(value)}" ${value === selected ? 'selected' : ''}>${escape(label)}</option>`).join('')}`;
function card(resource) {
  return `<article class="lesson-card reading-card" data-resource-id="${escape(resource.id)}"><div class="card-meta"><span>${escape(resource.provider)}</span><span>${escape(resource.fit)}</span></div><h3>${external(resource.url, resource.title)}</h3><p class="reading-byline">${escape(resource.author)} · ${escape(resource.format)}</p><p class="reading-review">${escape(statuses[resource.status])}${resource.checkedOn ? ` · ${escape(resource.checkedOn)}` : ''}</p>${resource.status === 'book' ? `<p class="small">Printed pp. ${escape(resource.pageRange)} · PDF pages ${resource.pageStart + 2}–${resource.pageEnd + 2}</p>` : `<p>${escape(resource.takeaway)}</p>`}<div class="reading-practice"><span class="eyebrow">Try one change</span><p>${escape(resource.exercise)}</p></div><details class="reading-kit"><summary>Kit adaptation</summary><p>${escape(resource.kitNote)}</p></details><div class="card-bottom"><span>${escape(resource.topic)} · ${escape(resource.level || 'Study')}</span></div><div class="reading-lesson-links">${resource.lessonIds.map(id => lessonMap.has(id) ? `<a class="lesson-link" href="#lesson/${escape(id)}">Study: ${escape(lessonMap.get(id).title)}</a>` : '').join('')}</div></article>`;
}
function coverage() {
  return `<section class="reading-coverage" aria-labelledby="coverage-heading"><div class="eyebrow">What was checked</div><h2 id="coverage-heading">A transparent reading map.</h2><p>Written review means the accessible article or written companion was read. Index verification covers the public listing and destination; embedded videos are not claimed as watched. Exercises are original course adaptations.</p><details><summary>Godox · Academy and Photography Solutions coverage</summary><p>${escape(godoxCoverage.note)}</p><p>${escape(godoxCoverage.scope)}</p><p>${external(godoxCoverage.indexUrl, 'Open Photography Lighting Academy')} · ${external('https://www.godox.com/solutions-photography/', 'Open Photography Solutions')}</p><details><summary>Excluded listings and reasons (${godoxCoverage.excluded.length})</summary><ul>${godoxCoverage.excluded.map(item => `<li>${external(item.url, item.title)} <span class="small">(${escape(item.collection)})</span><p>${escape(item.reason)}</p></li>`).join('')}</ul></details></details><details><summary>Nikon · focused portrait and flash survey</summary><p>${escape(nikonCoverage.scope)}</p><p>${escape(nikonCoverage.method)}</p><p>${escape(nikonCoverage.exclusions)}</p><ul>${nikonCoverage.series.map(item => `<li>${external(item.url, item.title)} — ${escape(item.note)}</li>`).join('')}</ul></details><details><summary>Other educators · ${educatorCoverage.selected} selected resources from ${educatorCoverage.providerCount} publishers</summary><p>${escape(educatorCoverage.note)}</p><p class="small">${escape(educatorCoverage.providers.join(' · '))}</p></details><details><summary>The supplied book · 13 reading pointers</summary><p>${escape(bookCoverage.title)} (${bookCoverage.publicationYear}). ${escape(bookCoverage.editionContext)} ${escape(bookCoverage.caveat)} ${escape(bookCoverage.pageNumbering)} ${escape(bookCoverage.note)}</p><p>${external(bookCoverage.sourceUrl, 'Open supplied PDF')}</p></details><p class="small">“Current kit” means the original four-flash example and its modifiers. “Adaptable” uses a transferable principle with different equipment. “Extra equipment” identifies practical requirements beyond that example. Check each kit note against your own inventory.</p></section>`;
}

export function renderReadingRoom(container, { lessonId = '', restore = null } = {}) {
  const initialLesson = lessonMap.has(lessonId) ? lessonId : '';
  const viewKey = restore?.viewKey ?? (initialLesson || lastReadingView);
  const remembered = readingViews.get(viewKey) || { lessonId: initialLesson };
  lastReadingView = viewKey;
  const sources = allResources.filter(item => item.status !== 'book').length;
  const books = allResources.length - sources;
  container.innerHTML = `<section class="reading-room"><div class="page-intro"><div><div class="eyebrow">Read · observe · make a photograph</div><h1>Your portrait<br>reading map.</h1><p>Find another way to see the principle, then try one concrete change. ${sources} distinct web resources and ${books} book reading pointers connect to your learning path.</p></div></div><form class="reading-controls" role="search" aria-label="Filter the reading map"><label class="control-field reading-search">Search topics, educators, or equipment<input type="search" name="query" placeholder="Try feathering, posing, one light…" autocomplete="off"></label><label class="control-field">Source<select name="provider">${options([...new Set(allResources.map(item => item.provider))].sort().map(value => [value, value]))}</select></label><label class="control-field">Linked lesson<select name="lessonId">${options(lessons.map(lesson => [lesson.id, lesson.title]), initialLesson)}</select></label><label class="control-field">Review state<select name="status">${options(Object.entries(statuses))}</select></label><label class="control-field">Equipment fit<select name="fit">${options(['Current kit', 'Adaptable', 'Extra equipment'].map(value => [value, value]))}</select></label><button type="reset" class="quiet">Clear filters</button></form><div class="reading-results-head"><p class="small" data-reading-count role="status" aria-live="polite" aria-atomic="true"></p><a class="small" href="#lesson/first-observation">Start with the one-light lesson →</a></div><div class="reading-grid" data-reading-cards></div>${coverage()}</section>`;
  const form = container.querySelector('.reading-controls');
  for (const field of form.elements) if (field.name && typeof remembered[field.name] === 'string') field.value = remembered[field.name];
  const results = container.querySelector('[data-reading-cards]');
  const count = container.querySelector('[data-reading-count]');
  function update() {
    const filters = Object.fromEntries(new FormData(form));
    readingViews.set(viewKey, filters);
    const shown = filterResources(allResources, filters);
    const webCount = shown.filter(item => item.status !== 'book').length;
    count.textContent = `${shown.length} of ${allResources.length} reading entries · ${webCount} web resources · ${shown.length - webCount} book pointers`;
    results.innerHTML = shown.map(card).join('') || `<div class="reading-empty"><h3>No reading matches these filters.</h3><p>Try fewer words, another source, or clear the filters to return to the full reading map.</p><button type="button" class="quiet" data-clear-reading>Clear all filters</button></div>`;
  }
  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  const clear = () => { for (const field of form.elements) if (field.name) field.value = ''; update(); };
  form.addEventListener('reset', event => { event.preventDefault(); clear(); });
  results.addEventListener('click', event => {
    if (event.target.closest('[data-clear-reading]')) {
      clear();
      form.querySelector('input').focus();
      return;
    }
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a.lesson-link');
    if (link) rememberStudy(link, link.closest('[data-resource-id]').dataset.resourceId, viewKey);
  });
  update();
  return !!restore && restoreStudy(results, restore);
}
