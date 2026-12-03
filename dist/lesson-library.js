const filters = { query: '', flashes: '', illustrated: false };

function hasIllustration(lesson) {
  return Boolean(lesson.comparison?.images?.length || lesson.sections.some(section =>
    section.comparison?.images?.length || section.illustration?.src));
}

function comparisonTopics(comparison) {
  return [comparison?.title, ...(comparison?.images || []).map(image => image.label)];
}

function searchable(text) {
  return text.toLowerCase().replace(/\bsn[\s‑–-]*04\b/g, 'sn04').replace(/(\d+)\s+cm\b/g, '$1cm');
}

function lessonMatches(lesson, queryWords, flashes, illustrated) {
  if (flashes && String(lesson.lightCount) !== flashes) return false;
  if (illustrated && !hasIllustration(lesson)) return false;
  const topics = searchable([
    lesson.id.replaceAll('-', ' '), lesson.title, lesson.summary, lesson.eyebrow,
    ...comparisonTopics(lesson.comparison), ...(lesson.exercise?.steps || []),
    ...lesson.sections.flatMap(section => [section.heading, section.text, ...comparisonTopics(section.comparison),
      section.illustration?.caption, section.illustration?.alt])
  ].join(' '));
  return queryWords.every(word => topics.includes(word));
}

export function mountLessonLibrary(root, lessons, { completed, escape }) {
  const counts = [...new Set(lessons.map(lesson => lesson.lightCount))].sort((a, b) => a - b);
  root.innerHTML = `
    <div class="course-filters">
      <label class="course-search">Search lessons
        <input type="search" placeholder="Try shadows, Lapgood or SN-04" value="${escape(filters.query)}" aria-controls="course-results">
      </label>
      <label>Flash count
        <select aria-controls="course-results">
          <option value="">Any number</option>
          ${counts.map(count => `<option value="${count}">${count} ${count === 1 ? 'flash' : 'flashes'}</option>`).join('')}
        </select>
      </label>
      <label class="course-illustrated"><input type="checkbox" aria-controls="course-results"> Illustrated only</label>
    </div>
    <div class="course-results-meta">
      <p class="small" role="status" aria-live="polite"></p>
      <button type="button" class="quiet" hidden>Clear filters</button>
    </div>
    <div class="lesson-grid" id="course-results"></div>`;

  const search = root.querySelector('input[type=search]');
  const flashSelect = root.querySelector('select');
  const illustratedOnly = root.querySelector('input[type=checkbox]');
  const status = root.querySelector('[role=status]');
  const clear = root.querySelector('button');
  const results = root.querySelector('.lesson-grid');
  flashSelect.value = filters.flashes;
  illustratedOnly.checked = filters.illustrated;

  function update() {
    filters.query = search.value;
    filters.flashes = flashSelect.value;
    filters.illustrated = illustratedOnly.checked;
    const words = searchable(filters.query.trim()).split(/\s+/).filter(Boolean);
    const visible = lessons.filter(lesson => lessonMatches(lesson, words, filters.flashes, filters.illustrated));
    clear.hidden = !filters.query && !filters.flashes && !filters.illustrated;
    status.textContent = visible.length === 0
      ? 'No matching lessons. Try another search or clear the filters.'
      : `${visible.length} of ${lessons.length} lessons`;
    results.innerHTML = visible.map(lesson => {
      const flashLabel = `${lesson.lightCount} ${lesson.lightCount === 1 ? 'flash' : 'flashes'}`;
      const format = hasIllustration(lesson) ? ' · Illustrated' : '';
      return `<a class="lesson-card" href="#lesson/${escape(lesson.id)}">
        <div class="card-meta"><span>${escape(lesson.eyebrow)}</span><span class="light-count">${flashLabel}</span></div>
        <h3>${escape(lesson.title)}</h3><p>${escape(lesson.summary)}</p>
        <div class="card-bottom"><span>${escape(lesson.duration)}${format}</span><span>${completed(lesson.id) ? 'Completed ✓' : 'Open lesson →'}</span></div>
      </a>`;
    }).join('');
  }

  search.addEventListener('input', update);
  flashSelect.addEventListener('change', update);
  illustratedOnly.addEventListener('change', update);
  clear.addEventListener('click', () => {
    search.value = '';
    flashSelect.value = '';
    illustratedOnly.checked = false;
    update();
    search.focus();
  });
  update();
}

export function comparisonFigure(comparison, escape, { print = false } = {}) {
  if (!comparison) return '';
  const titleId = comparison.id ? 'comparison-viewer-title-' + comparison.id : 'comparison-viewer-title';
  const images = comparison.images.map(image => `
    <figure class="comparison-study-frame">
      <img src="${escape(image.src)}" alt="${escape(image.alt)}" width="${image.width}" height="${image.height}"
        loading="${print ? 'eager' : 'lazy'}" decoding="async">
      <figcaption>${escape(image.label)}</figcaption>
    </figure>`).join('');
  return `<section class="comparison-study">
    <h2>${escape(comparison.title)}</h2>
    <div class="comparison-study-images">${images}</div>
    <p>${escape(comparison.caption)}</p>
    ${print ? '' : `<button type="button" class="quiet" data-compare-open aria-haspopup="dialog">Compare at full size</button>
      ${comparisonDialog(comparison.title, titleId, escape)}`}
  </section>`;
}

export function comparisonDialog(title, titleId, escape) {
  return `<dialog class="comparison-viewer" aria-labelledby="${escape(titleId)}">
        <div class="comparison-viewer-header"><h2 id="${escape(titleId)}">${escape(title)}</h2>
          <button type="button" class="quiet" data-compare-close autofocus>Close</button></div>
        <div class="comparison-viewer-image"><img alt=""></div>
        <div class="comparison-viewer-controls"><button type="button" class="quiet" data-compare-previous>Previous</button>
          <button type="button" class="quiet" data-compare-next>Next</button></div>
        <p class="comparison-viewer-label" role="status" aria-atomic="true"></p>
      </dialog>`;
}

export function mountComparisonViewer(root, comparison) {
  if (!comparison?.images.length) return;
  mountFrameViewer(root, () => comparison.images);
}

export function mountFrameViewer(root, getFrames) {
  const trigger = root.querySelector('[data-compare-open]');
  const dialog = root.querySelector('.comparison-viewer');
  const image = dialog.querySelector('img');
  const label = dialog.querySelector('[role=status]');
  let index = 0;
  function show(frameIndex) {
    const frames = getFrames();
    if (!frames.length) return;
    index = (frameIndex + frames.length) % frames.length;
    const frame = frames[index];
    if (frame.width && frame.height) {
      image.width = frame.width;
      image.height = frame.height;
    }
    image.alt = frame.alt;
    image.src = frame.src;
    label.textContent = `${index + 1} of ${frames.length} · ${frame.label}`;
    if (frame.detail) {
      const detail = document.createElement('span');
      detail.className = 'frame-view-detail';
      detail.textContent = frame.detail;
      label.append(detail);
    }
  }
  let opener = trigger;
  function open(button) {
    if (!getFrames().length) return;
    opener = button;
    show(0);
    dialog.showModal();
  }
  trigger.addEventListener('click', () => open(trigger));
  dialog.querySelector('[data-compare-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-compare-previous]').addEventListener('click', () => show(index - 1));
  dialog.querySelector('[data-compare-next]').addEventListener('click', () => show(index + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(index + (event.key === 'ArrowRight' ? 1 : -1));
  });
  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    image.alt = '';
    label.replaceChildren();
    opener.focus({ preventScroll: true });
  });
  return open;
}
