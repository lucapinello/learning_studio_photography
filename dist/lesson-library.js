const filters = { query: '', flashes: '', illustrated: false };

function lessonMatches(lesson, queryWords, flashes, illustrated) {
  if (flashes && String(lesson.lightCount) !== flashes) return false;
  if (illustrated && !lesson.comparison) return false;
  const topics = [
    lesson.id.replaceAll('-', ' '), lesson.title, lesson.summary, lesson.eyebrow,
    ...lesson.sections.map(section => section.heading),
    lesson.comparison?.title, ...(lesson.comparison?.images || []).map(image => image.label)
  ].join(' ').toLowerCase();
  return queryWords.every(word => topics.includes(word));
}

export function mountLessonLibrary(root, lessons, { completed, escape }) {
  const counts = [...new Set(lessons.map(lesson => lesson.lightCount))].sort((a, b) => a - b);
  root.innerHTML = `
    <div class="course-filters">
      <label class="course-search">Search lessons
        <input type="search" placeholder="Try shadows, posing or fill" value="${escape(filters.query)}" aria-controls="course-results">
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
    const words = filters.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const visible = lessons.filter(lesson => lessonMatches(lesson, words, filters.flashes, filters.illustrated));
    clear.hidden = !filters.query && !filters.flashes && !filters.illustrated;
    status.textContent = visible.length === 0
      ? 'No matching lessons. Try another search or clear the filters.'
      : `${visible.length} of ${lessons.length} lessons`;
    results.innerHTML = visible.map(lesson => {
      const flashLabel = `${lesson.lightCount} ${lesson.lightCount === 1 ? 'flash' : 'flashes'}`;
      const format = lesson.comparison ? ' · Illustrated' : '';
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
  </section>`;
}
