const filters = { query: '', flashes: '', illustrated: false };

function hasIllustration(lesson) {
  return Boolean(lesson.comparison?.images?.length || lesson.sections.some(section =>
    section.comparison?.images?.length || section.illustration?.src));
}

function comparisonTopics(comparison) {
  return [comparison?.title, ...(comparison?.images || []).map(image => image.label)];
}

function searchable(text) {
  return text.toLowerCase().replace(/[-‑–]/g, ' ').replace(/\bsn[\s‑–-]*04\b/g, 'sn04').replace(/(\d+)\s+cm\b/g, '$1cm');
}

function lessonMatches(lesson, queryWords, flashes, illustrated) {
  if (flashes && String(lesson.lightCount) !== flashes) return false;
  if (illustrated && !hasIllustration(lesson)) return false;
  const topics = searchable([
    lesson.id === 'two-seat-falloff' ? '' : lesson.id.replaceAll('-', ' '), lesson.title, lesson.summary, lesson.introduction, lesson.eyebrow,
    ...(lesson.firstFrame || []).flat(), ...comparisonTopics(lesson.comparison), ...(lesson.exercise?.steps || []),
    ...lesson.sections.flatMap(section => [section.heading, section.text, ...comparisonTopics(section.comparison),
      section.illustration?.caption, section.illustration?.alt])
  ].join(' '));
  return queryWords.every(word => topics.includes(word));
}

export const lessonNumber = index => String(index + 1).padStart(2, '0');

// This sequence uses the existing lessons and their completion records.
const oneLightPath = [
  ['first-observation', 'Meet your key light'],
  ['shadow-direction', 'Read the nose shadow'],
  ['key-height-study', 'Check the eyes'],
  ['relative-size', 'Soften the edge'],
  ['classic-shaping', 'Make a Rembrandt triangle']
];

export function followsPortraitPath(ids) {
  return ids.includes('first-observation') && ids.every(id=>id==='know-your-lights'||oneLightPath.some(([step])=>step===id));
}

export function nextPortraitStep(completed) {
  return oneLightPath.find(([id])=>!completed(id))?.[0];
}

export function firstPortraitPath(lessons, completed, current = '') {
  const index = oneLightPath.findIndex(([id]) => id === current);
  if (current && index < 0) return '';
  const next = nextPortraitStep(completed);
  const link = step => {
    const [id, goal] = step;
    const number = lessonNumber(lessons.findIndex(item => item.id === id));
    return `<a href="#lesson/${id}">
      <span>${number}${completed(id) ? ' ✓' : ''}</span>${goal}</a>`;
  };
  if (current) {
    const following = oneLightPath[index + 1];
    const onward = following ? link(following) : '<a href="#learn/library">Choose another setup →</a>';
    const courseNext=lessons[lessons.findIndex(l=>l.id===current)+1];
    const alternate=courseNext && courseNext.id!==following?.[0]
      ? `<a class="course-alternate" href="#lesson/${courseNext.id}">${index===0?'Optional · 02 · Compare four flashes':'Course order · '+lessonNumber(lessons.indexOf(courseNext))+' · '+courseNext.title}</a>` : '';
    return `<nav class="portrait-onward" aria-label="One-light path"><span>One-light path · ${index+1} of ${oneLightPath.length}</span>${onward}
      ${alternate}</nav>`;
  }
  const cue=!next?'All five complete':next==='first-observation'?'Start with 01':'Continue at '+lessonNumber(lessons.findIndex(l=>l.id===next));
  return `<details class="portrait-path">
    <summary>Your first portrait with one light <span>${cue}</span></summary>
    <p>Follow five short studies in the simulator or with one flash. Begin with the shaded cheek and finish by shaping a triangle of light. Lesson 01 includes a camera and flash check.</p>
    <nav aria-label="One-light path">${oneLightPath.map(link).join('')}</nav>
    <p>Optional detour · <a href="#lesson/know-your-lights">02 · Compare the workshop’s four flashes</a></p>
  </details>`;
}

export function firstFrame(lesson, print = false) {
  if (!lesson.firstFrame) return '';
  const steps=lesson.firstFrame.map(([heading, text])=>`<li><strong>${heading}</strong> ${text}</li>`).join('');
  const title='Using a real flash? Make a test frame first';
  const body=`<ol>${steps}</ol><p><a href="#lesson/exposure-control">22 · Practise manual exposure</a></p>`;
  return print ? `<section><h2>${title}</h2>${body}</section>` :
    `<details class="first-frame"><summary>${title}</summary>${body}</details>`;
}

// Keep catalogue numbers stable while linking the same portrait through four setups.
export function classicGuide(lessons, escape) {
  const find = id => lessons.find(lesson => lesson.id === id);
  const fill = find('two-light-fill');
  const steps = [
    ['first-observation', 'Key alone', fill.comparison.images[0]],
    ['two-light-fill', 'Add fill', fill.comparison.images[1]],
    ['third-light', 'Add a hair light', find('third-light').comparison.images[1]],
    ['four-light-separation', 'Light the background', find('four-light-separation').comparison.images[1]]
  ];
  const patterns = [
    ['butterfly-lighting','Butterfly / Paramount'], ['classic-shaping','Loop & Rembrandt'],
    ['split-lighting','Split'], ['broad-short-study','Broad & short'],
    ['clamshell-beauty','Clamshell'], ['rim-flare-test','Rim light'],
    ['low-key','Low key'], ['high-key','High key']
  ];
  const number = id => lessonNumber(lessons.indexOf(find(id)));
  return `<nav class="classic-guide" aria-label="Classic lighting setups">
    <h3>Classic setups</h3>
    <div class="setup-path">${steps.map(([id, name, frame], i) =>
      `<a href="#lesson/${id}"><img src="${escape(frame.src)}" alt="${escape(frame.alt)}" width="400" height="500">
        <span><small>${i+1} ${i?'lights':'light'} · #${number(id)}</small>${name}</span></a>`).join('')}</div>
    <div class="pattern-links">${patterns.map(([id,name])=>
      `<a href="#lesson/${id}">${name} <span>#${number(id)}</span></a>`).join('')}</div>
  </nav>`;
}

export function studioLink(lesson, escape) {
  return `<a class="studio-link" href="#lab/${escape(lesson.id)}" target="_blank" rel="noopener"
    aria-label="Open studio in new tab for ${escape(lesson.title)}">Open studio in new tab <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M4 4h8v8"/></svg></a>`;
}

export function mountLessonLibrary(root, lessons, { completed, escape }) {
  const counts = [...new Set(lessons.map(lesson => lesson.lightCount))].sort((a, b) => a - b);
  root.innerHTML = `
    <div class="course-filters">
      <label class="course-search">Search lessons
        <input type="search" placeholder="Try #39, shadows or SN-04" value="${escape(filters.query)}" aria-controls="course-results">
      </label>
      <label>Flash count
        <select aria-controls="course-results">
          <option value="">Any number</option>
          ${counts.map(count => `<option value="${count}">${count} ${count === 1 ? 'flash' : 'flashes'}</option>`).join('')}
        </select>
      </label>
      <label class="course-illustrated"${lessons.every(hasIllustration)?' hidden':''}><input type="checkbox" aria-controls="course-results"> Illustrated only</label>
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
  illustratedOnly.checked = filters.illustrated && !lessons.every(hasIllustration);

  function update() {
    filters.query = search.value;
    filters.flashes = flashSelect.value;
    filters.illustrated = illustratedOnly.checked;
    const query = searchable(filters.query.trim());
    const numbered = query.match(/^(?:#|lesson\s+)0*(\d+)(?:\s+|$)/);
    const terms = query.slice(numbered?.[0].length || 0);
    const count = terms.match(/^([1-4])\s*(?:lights?|flash(?:es)?)\b/);
    const words = terms.slice(count?.[0].length || 0).split(/\s+/).filter(Boolean);
    const visible = lessons.map((lesson,index) => ({lesson,index})).filter(({lesson,index}) =>
      (!numbered || Number(numbered[1]) === index + 1) &&
      (!count || lesson.lightCount === Number(count[1])) && lessonMatches(lesson, words, filters.flashes, filters.illustrated));
    if(words.length){
      const phrase=words.join(' ');
      const score=({lesson})=>{
        const title=searchable(lesson.title);
        if(searchable(lesson.id)===phrase||title===phrase)return 0;
        if(title.includes(phrase))return 1;
        if(words.every(word=>title.includes(word)))return 2;
        return 3;
      };
      visible.sort((a,b)=>score(a)-score(b));
    }
    clear.hidden = !filters.query && !filters.flashes && !filters.illustrated;
    status.textContent = visible.length === 0
      ? 'No matching lessons. Try another search or clear the filters.'
      : `${visible.length} of ${lessons.length} lessons`;
    results.innerHTML = visible.map(({lesson,index}) => {
      const flashLabel = `${lesson.lightCount} ${lesson.lightCount === 1 ? 'flash' : 'flashes'}`;
      const format = hasIllustration(lesson) ? ' · Illustrated' : '';
      return `<article class="lesson-card"><a class="card-lesson" href="#lesson/${escape(lesson.id)}">
        <div class="card-meta"><span class="lesson-number"><span class="visually-hidden">Lesson </span>${lessonNumber(index)}</span><span>${escape(lesson.eyebrow)}</span><span class="light-count">${flashLabel}</span></div>
        <h3>${escape(lesson.title)}</h3><p>${escape(lesson.summary)}</p>
        <div class="card-bottom"><span>${escape(lesson.duration)}${format}</span><span>${completed(lesson.id) ? 'Completed ✓' : 'Open lesson →'}</span></div>
      </a>${studioLink(lesson,escape)}</article>`;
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
