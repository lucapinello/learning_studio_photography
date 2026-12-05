const chapterFilters = { query: '', flashes: '', illustrated: false };
const libraryFilters = { query: '', flashes: '', illustrated: false };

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
    lesson.id === 'two-seat-falloff' ? '' : lesson.id.replaceAll('-', ' '), lesson.title, lesson.summary, lesson.introduction, lesson.eyebrow, lesson.chapter,
    ...(lesson.firstFrame || []).flat(), ...comparisonTopics(lesson.comparison), ...(lesson.exercise?.steps || []),
    ...lesson.sections.flatMap(section => [section.heading, section.text, ...comparisonTopics(section.comparison),
      section.illustration?.caption, section.illustration?.alt])
  ].join(' '));
  return queryWords.every(word => topics.includes(word));
}

export const lessonNumber = index => String(index + 1).padStart(2, '0');

// Catalogue numbers and notebook IDs stay fixed. Both entry points share
// the same ordered IDs for Home, lesson footers and optional detours.
export const portraitStages = [
  ['Control light', ['first-observation','exposure-control','shadow-direction','key-height-study']],
  ['Shape a face', ['butterfly-lighting','split-lighting','classic-shaping','rebuild-key-from-two-views']],
  ['Control contrast', ['relative-size','softbox-distance-study','distance-falloff','passive-card-fill']],
  ['Build a studio', ['two-light-fill','fill-shadow-direction','clamshell-beauty','third-light','four-light-separation']],
  ['Work to a brief', ['mood-brief','creative-capstone']]
];
const paths = {
  guided: portraitStages.flatMap(([,ids]) => ids),
  classic: ['first-observation','two-light-fill','third-light','four-light-separation']
};
const pathNames = {guided:'Portrait course',classic:'Classic setups'};
const routeKey = 'portrait-learning-route-v1';
export function readRoute() {
  try {
    const route=JSON.parse(localStorage.getItem(routeKey));
    if(Object.hasOwn(paths,route?.path) && paths[route.path].includes(route.id))return route;
  }catch{/* Browsing and deep links also work with storage disabled. */}
  return {path:'guided',id:''};
}
export function visitRoute(route,id,path) {
  if(Object.hasOwn(paths,path)&&paths[path].includes(id)) route.path=path;
  if(!paths[route.path].includes(id))return;
  route.id=id;
  try{localStorage.setItem(routeKey,JSON.stringify(route));}catch{/* Keep the in-memory choice. */}
}
export function nextPortraitStep(completed, {path='guided',id=''}={}) {
  const ids=paths[path];
  const start=Math.max(0,ids.indexOf(id));
  return [...ids.slice(start),...ids.slice(0,start)].find(step=>!completed(step));
}
export function routeAction(lessons,completed,route) {
  const next=nextPortraitStep(completed,route);
  if(!next)return '<a class="button primary" href="#journal">Review your field notes</a>';
  const label=!route.id && next===paths.guided[0]?'Start with one light':
    'Continue '+pathNames[route.path].toLowerCase()+' · '+lessonNumber(lessons.findIndex(l=>l.id===next));
  return `<a class="button primary" data-route="${route.path}" href="#lesson/${next}">${label}</a>`;
}
export function firstPortraitPath(lessons, completed, current='', route={path:'guided',id:''}, escape=String) {
  const number=id=>lessonNumber(lessons.findIndex(l=>l.id===id));
  const link=(id,path='guided')=>`<a href="#lesson/${id}" data-route="${path}"><span>${number(id)}${completed(id)?' ✓':''}</span>${escape(lessons.find(l=>l.id===id).title)}</a>`;
  if(current) {
    const ids=paths[route.path],index=ids.indexOf(current);
    if(index<0&&!route.id)return '';
    const next=index<0?nextPortraitStep(completed,route):ids.slice(index+1).find(id=>!completed(id)) ||
      ids.slice(0,index).find(id=>!completed(id));
    const label=index<0?'Return to '+pathNames[route.path].toLowerCase():pathNames[route.path]+' · Step '+(index+1)+' of '+ids.length;
    return `<nav class="portrait-onward" aria-label="${pathNames[route.path]}"><span>${label}</span>
      ${next?link(next,route.path):'<a href="#journal">Review your field notes →</a>'}
      ${current==='first-observation'?'<a class="course-alternate" href="#lesson/know-your-lights">Optional · 02 · Compare four flashes</a>':''}</nav>`;
  }
  const next=nextPortraitStep(completed,route.path==='guided'?route:undefined);
  return `<details class="portrait-path">
    <summary>Guided portrait course <span>${!next?'Complete ✓':(next===paths.guided[0]?'Start with ':'Continue at ')+number(next)}</span></summary>
    <p>Start with one flash and finish with a cover portrait. Pick a stage or follow the sequence. Other lessons are optional.</p>
    ${portraitStages.map(([name,ids],i)=>`<h3>${i+1}. ${name}</h3><nav aria-label="${name}">${ids.map(id=>link(id)).join('')}</nav>`).join('')}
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
      `<a href="#lesson/${id}" data-route="classic"><img src="${escape(frame.src)}" alt="${escape(frame.alt)}" width="400" height="500">
        <span><small>${i+1} ${i?'lights':'light'} · #${number(id)}</small>${name}</span></a>`).join('')}</div>
    <div class="pattern-links">${patterns.map(([id,name])=>
      `<a href="#lesson/${id}">${name} <span>#${number(id)}</span></a>`).join('')}</div>
  </nav>`;
}

export function studioLink(lesson, escape) {
  return `<a class="studio-link" href="#lab/${escape(lesson.id)}" target="_blank" rel="noopener"
    aria-label="Open studio in new tab for ${escape(lesson.title)}">Open studio in new tab <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M4 4h8v8"/></svg></a>`;
}

export function mountLessonLibrary(root, lessons, { completed, escape, workshopsOnly=false }) {
  const filters=workshopsOnly?chapterFilters:libraryFilters;
  const catalog=workshopsOnly?lessons.filter(l=>l.chapter):lessons;
  const chapterLink=lessons.some(l=>l.chapter)
    ? (workshopsOnly?'<a href="#learn/library">All lessons</a>':'<a href="#learn/workshops">Portrait workshops →</a>') : '';
  const counts = [...new Set(catalog.map(lesson => lesson.lightCount))].sort((a, b) => a - b);
  root.innerHTML = `
    <div class="course-filters">
      <label class="course-search">Search lessons
        <input type="search" placeholder="${workshopsOnly?'Try #57, window or beauty':'Try #39, shadows or SN-04'}" value="${escape(filters.query)}" aria-controls="course-results">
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
      ${chapterLink}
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
    const query = searchable(filters.query.trim()).replace(/^(?:no flash(?:es)?|without flash|zero flash(?:es)?)\b/,'0 flashes');
    const numbered = query.match(/^(?:#|lesson\s+)0*(\d+)(?:\s+|$)/);
    const terms = query.slice(numbered?.[0].length || 0);
    const count = terms.match(/^([0-4])\s*(?:lights?|flash(?:es)?)\b/);
    const words = terms.slice(count?.[0].length || 0).split(/\s+/).filter(Boolean);
    const visible = lessons.map((lesson,index) => ({lesson,index})).filter(({lesson,index}) =>
      (!workshopsOnly || lesson.chapter) && (!numbered || Number(numbered[1]) === index + 1) &&
      (!count || lesson.lightCount === Number(count[1])) && lessonMatches(lesson, words, filters.flashes, filters.illustrated));
    if(words.length){
      const phrase=words.join(' ');
      const score=({lesson})=>{
        const title=searchable(lesson.title);
        if(phrase==='daylight'&&lesson.lightCount===0)return -1;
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
      : `${visible.length} of ${catalog.length} lessons`;
    const chapterStart = visible.find(({lesson})=>lesson.chapter);
    results.innerHTML = visible.map(({lesson,index}) => {
      const flashLabel = lesson.lightCount===0?'Window only':`${lesson.lightCount} ${lesson.lightCount === 1 ? 'flash' : 'flashes'}`;
      const format = hasIllustration(lesson) ? ' · Illustrated' : '';
      const divider=!workshopsOnly && !words.length && visible[0]!==chapterStart && chapterStart?.index===index
        ? `<h3 class="chapter-heading">${escape(lesson.chapter)}</h3>` : '';
      return `${divider}<article class="lesson-card"><a class="card-lesson" href="#lesson/${escape(lesson.id)}">
        <div class="card-meta"><span class="lesson-number"><span class="visually-hidden">Lesson </span>${lessonNumber(index)}</span><span>${escape(lesson.eyebrow)}</span><span class="light-count">${flashLabel}</span></div>
        ${workshopsOnly?`<div class="brief-title"><img src="${escape(lesson.comparison.images[0].src)}" alt="" width="72" height="90" loading="lazy"><h3>${escape(lesson.title)}</h3></div>`:`<h3>${escape(lesson.title)}</h3>`}
        <p>${escape(lesson.summary)}</p>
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
  const images = comparison.images.map((image,index) => `
    <figure class="comparison-study-frame">
      ${print?'':`<button class="study-zoom" data-open-frame="${index}" aria-label="Enlarge ${escape(image.label)}" aria-haspopup="dialog">`}
      <img src="${escape(image.src)}" alt="${escape(image.alt)}" width="${image.width}" height="${image.height}"
        loading="${print ? 'eager' : 'lazy'}" decoding="async">${print?'':'</button>'}
      <figcaption>${escape(image.label)}</figcaption>
    </figure>`).join('');
  return `<section class="comparison-study">
    <h2>${escape(comparison.title)}</h2>
    <div class="comparison-study-images${comparison.circle?' profile-crops':''}">${images}</div>
    <p>${escape(comparison.caption)}</p>
    ${print ? '' : `<button type="button" class="quiet" data-compare-open aria-haspopup="dialog">Compare at full size</button>
      ${comparisonDialog(comparison.title, titleId, escape, comparison.focus)}`}
  </section>`;
}

export function comparisonDialog(title, titleId, escape, focus) {
  return `<dialog class="comparison-viewer" aria-labelledby="${escape(titleId)}">
        <div class="comparison-viewer-header"><h2 id="${escape(titleId)}">${escape(title)}</h2>
          <button type="button" class="quiet" data-compare-close autofocus>Close</button></div>
        <div class="comparison-viewer-image"><img alt=""></div>
        <div class="comparison-viewer-controls"><button type="button" class="quiet" data-compare-previous>Previous</button>
          ${focus ? `<button type="button" class="quiet" data-compare-focus aria-pressed="false" aria-label="Detail · ${escape(focus.label)}">Detail</button>` : ''}
          <button type="button" class="quiet" data-compare-next>Next</button></div>
        <p class="comparison-viewer-label" role="status" aria-atomic="true"></p>
      </dialog>`;
}

export function mountComparisonViewer(root, comparison) {
  if (!comparison?.images.length) return;
  const open=mountFrameViewer(root, () => comparison.images, comparison.focus);
  for(const button of root.querySelectorAll('[data-open-frame]')){
    button.addEventListener('click',()=>open(button,Number(button.dataset.openFrame)));
  }
}

export function mountFrameViewer(root, getFrames, focus) {
  const trigger = root.querySelector('[data-compare-open]');
  const dialog = root.querySelector('.comparison-viewer');
  const image = dialog.querySelector('img');
  const label = dialog.querySelector('[role=status]');
  const toggle = dialog.querySelector('[data-compare-focus]');
  let index = 0, magnified = false;
  // Coordinates are percentages of each registered portrait. A floor plan or
  // elevation between portraits is always shown intact, even in detail mode.
  function updateFocus(frame) {
    if (!toggle) return;
    const portrait = frame.width * 5 === frame.height * 4;
    const active = magnified && portrait;
    // Keep keyboard focus inside the dialog when leaving a portrait.
    if (!portrait && document.activeElement === toggle) {
      dialog.querySelector('[data-compare-next]').focus({preventScroll: true});
    }
    toggle.hidden = !portrait;
    toggle.setAttribute('aria-pressed', String(active));
    image.parentElement.classList.toggle('show-detail', active);
    if (active) {
      image.style.transform = `scale(${focus.scale}) translate(${50 - (frame.focusX ?? focus.x)}%, ${50 - focus.y}%)`;
      label.textContent += ' · ' + focus.label;
    } else {
      image.style.removeProperty('transform');
    }
  }
  toggle?.addEventListener('click', () => {
    magnified = !magnified;
    show(index);
  });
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
    if (image.getAttribute('src') !== frame.src) image.src = frame.src;
    label.textContent = `${index + 1} of ${frames.length} · ${frame.label}`;
    updateFocus(frame);
    if (frame.detail) {
      const detail = document.createElement('span');
      detail.className = 'frame-view-detail';
      detail.textContent = frame.detail;
      label.append(detail);
    }
  }
  let opener = trigger;
  function open(button, start=0) {
    if (!getFrames().length) return;
    opener = button;
    magnified = false;
    show(start);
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
