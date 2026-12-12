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

// The catalogue is the default course. Playlists only order existing lesson IDs,
// so numbering, observations and completion marks are shared across views.
export const portraitStages = [
  ['Control light', ['first-observation','exposure-control','shadow-direction','key-height-study']],
  ['Shape a face', ['butterfly-lighting','split-lighting','classic-shaping','rebuild-key-from-two-views']],
  ['Control contrast', ['relative-size','softbox-distance-study','distance-falloff','passive-card-fill']],
  ['Build a studio', ['two-light-fill','fill-shadow-direction','clamshell-beauty','third-light','four-light-separation']],
  ['Work to a brief', ['mood-brief','creative-capstone']]
];
export const playlists = {
  guided: ['Guided portrait course', portraitStages.flatMap(([,ids]) => ids)],
  classic: ['Classic setups', ['first-observation','two-light-fill','third-light','four-light-separation']],
  patterns: ['Lighting patterns', ['butterfly-lighting','classic-shaping','split-lighting','broad-short-study','clamshell-beauty','rim-flare-test','low-key','high-key']],
  posing: ['Posing and camera angles', ['posing-and-light','crossed-arm-view','release-near-shoulder','lean-from-hips','hand-shadow-study','camera-perspective']],
  color: ['Cinematic light and color', ['low-key','rim-flare-test','color-spill','cinematic-portrait','gel-portrait','musician-portrait']],
  daylight: ['Window light and flash', ['window-light-portrait','window-flash-balance','environmental-portrait','ambient-hss']],
  headshots: ['Professional headshots', ['camera-perspective','broad-short-study','two-light-fill','corporate-headshot','linkedin-portrait']]
};
const isPlaylist = key => typeof key==='string' && Object.hasOwn(playlists,key);
const orderedIds = (lessons,path) => isPlaylist(path) ? playlists[path][1] : lessons.map(l=>l.id);
// Earlier versions implicitly enrolled everyone in the short route. Start in
// catalogue order until the learner explicitly chooses a playlist here.
const routeKey = 'portrait-learning-route-v2';
export function readRoute(lessons) {
  try {
    const saved=JSON.parse(localStorage.getItem(routeKey));
    if((saved?.path==='numbered'||isPlaylist(saved?.path)) &&
       (saved.id===''||orderedIds(lessons,saved.path).includes(saved.id))) {
      return {path:saved.path,id:saved.id};
    }
  }catch{/* Browsing and deep links also work with storage disabled. */}
  return {path:'numbered',id:''};
}
export function visitRoute(route,id,path=route.path) {
  if(path!=='numbered' && (!isPlaylist(path) || (id && !playlists[path][1].includes(id))))return;
  route.path=path;
  route.id=id;
  try{localStorage.setItem(routeKey,JSON.stringify(route));}catch{/* Keep the in-memory choice. */}
}
export function nextPortraitStep(lessons,completed,{path,id}) {
  const ids=orderedIds(lessons,path);
  const start=Math.max(0,ids.indexOf(id));
  return [...ids.slice(start),...ids.slice(0,start)].find(step=>!completed(step));
}
export function routeAction(lessons,completed,route) {
  const next=nextPortraitStep(lessons,completed,route);
  const playlist=isPlaylist(route.path);
  if(!next)return playlist ? '<a class="button primary" data-all-lessons href="#learn/library">All lessons in order →</a>' :
    '<a class="button primary" href="#journal">Review your field notes</a>';
  const number=lessonNumber(lessons.findIndex(l=>l.id===next));
  const label=playlist ? playlists[route.path][0]+' · '+number :
    (!route.id && next===lessons[0].id ? 'Start with lesson 01' : 'Continue to lesson '+number);
  return `<a class="button primary" data-route="${route.path}" href="#lesson/${next}">${label}</a>`;
}
export function lessonOnward(lessons, completed, current, route, escape=String) {
  const ids=orderedIds(lessons,route.path);
  const index=ids.indexOf(current);
  const playlist=isPlaylist(route.path);
  const next=index<0 ? nextPortraitStep(lessons,completed,route) : ids[index+1];
  const label=playlist ? (index<0?'Return to '+playlists[route.path][0]:
    playlists[route.path][0]+' · '+(index+1)+' of '+ids.length) : 'Next lesson';
  if(!next)return playlist ? '<nav class="portrait-onward" aria-label="End of playlist"><a data-all-lessons href="#learn/library">All lessons in order →</a></nav>' :
    '<nav class="portrait-onward" aria-label="End of course"><a href="#journal">Review your field notes →</a></nav>';
  const number=lessonNumber(lessons.findIndex(l=>l.id===next));
  const title=escape(lessons.find(l=>l.id===next).title);
  return `<nav class="portrait-onward" aria-label="${label}"><span>${label}</span>
    <a href="#lesson/${next}" data-route="${route.path}"><span>${number}${completed(next)?' ✓':''}</span>${title} →</a></nav>`;
}

export function firstFrame(lesson, print = false) {
  if (!lesson.firstFrame) return '';
  const steps=lesson.firstFrame.map(([heading, text])=>`<li><strong>${heading}</strong> ${text}</li>`).join('');
  const title='Using a real flash? Make a test frame first';
  const body=`<ol>${steps}</ol><p><a href="#lesson/exposure-control">22 · Practise manual exposure</a></p>`;
  return print ? `<section><h2>${title}</h2>${body}</section>` :
    `<details class="first-frame"><summary>${title}</summary>${body}</details>`;
}

// Use the same sitter throughout the four-step classic lighting sequence.
export function classicFrames(lessons) {
  const pictures = id => lessons.find(lesson => lesson.id === id).comparison.images;
  return [pictures('two-light-fill')[0], pictures('two-light-fill')[1],
    pictures('third-light')[1], pictures('four-light-separation')[1]];
}

export function studioLink(lesson, escape) {
  return `<a class="studio-link" href="#lab/${escape(lesson.id)}" target="_blank" rel="noopener"
    aria-label="Open studio in new tab for ${escape(lesson.title)}">Open studio in new tab <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12 12 4M4 4h8v8"/></svg></a>`;
}

export function mountLessonLibrary(root, lessons, {
  completed, escape, workshopsOnly=false, route={path:'numbered',id:''}, onPlaylistChange
}) {
  const filters=workshopsOnly?chapterFilters:libraryFilters;
  const catalog=workshopsOnly?lessons.filter(l=>l.chapter):lessons;
  const chapterLink=lessons.some(l=>l.chapter)
    ? (workshopsOnly?'<a data-all-lessons href="#learn/library">All lessons</a>':'<a data-all-lessons href="#learn/workshops">Portrait workshops →</a>') : '';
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
      ${workshopsOnly?'':`<label class="playlist-picker">Playlist
        <select aria-controls="course-results" data-playlist>
          <option value="numbered">All lessons in order</option>
          ${Object.entries(playlists).map(([key,[name,ids]])=>`<option value="${key}">${name} (${ids.length})</option>`).join('')}
        </select></label>`}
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
  const picker = workshopsOnly ? null : root.querySelector('[data-playlist]');
  if(picker)picker.value=route.path;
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
    const path = picker?.value;
    const selected = isPlaylist(path) ? playlists[path][1] : null;
    const visible = lessons.map((lesson,index) => ({lesson,index})).filter(({lesson,index}) =>
      (!selected || selected.includes(lesson.id)) &&
      (!workshopsOnly || lesson.chapter) && (!numbered || Number(numbered[1]) === index + 1) &&
      (!count || lesson.lightCount === Number(count[1])) && lessonMatches(lesson, words, filters.flashes, filters.illustrated));
    if(selected){
      visible.sort((a,b)=>selected.indexOf(a.lesson.id)-selected.indexOf(b.lesson.id));
    }else if(words.length){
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
      : `${visible.length} of ${selected?.length ?? catalog.length} lessons`;
    const chapterStart = visible.find(({lesson})=>lesson.chapter);
    const frames=path==='classic'?classicFrames(lessons):null;
    results.innerHTML = visible.map(({lesson,index}) => {
      const flashLabel = lesson.lightCount===0?'Window only':`${lesson.lightCount} ${lesson.lightCount === 1 ? 'flash' : 'flashes'}`;
      const format = hasIllustration(lesson) ? ' · Illustrated' : '';
      const stage=path==='guided' && clear.hidden && portraitStages.find(([,ids])=>ids[0]===lesson.id);
      const thumbnail=frames ? frames[selected.indexOf(lesson.id)] : (workshopsOnly ? lesson.comparison.images[0] : null);
      const divider=stage ? `<h3 class="chapter-heading">${escape(stage[0])}</h3>` :
        !selected && !workshopsOnly && !words.length && visible[0]!==chapterStart && chapterStart?.index===index
        ? `<h3 class="chapter-heading">${escape(lesson.chapter)}</h3>` : '';
      return `${divider}<article class="lesson-card"><a class="card-lesson" href="#lesson/${escape(lesson.id)}"${selected?` data-route="${path}"`:''}>
        <div class="card-meta"><span class="lesson-number"><span class="visually-hidden">Lesson </span>${lessonNumber(index)}</span><span>${escape(lesson.eyebrow)}</span><span class="light-count">${flashLabel}</span></div>
        ${thumbnail?`<div class="brief-title"><img src="${escape(thumbnail.src)}" alt="" width="72" height="90" loading="lazy"><h3>${escape(lesson.title)}</h3></div>`:`<h3>${escape(lesson.title)}</h3>`}
        <p>${escape(lesson.summary)}</p>
        <div class="card-bottom"><span>${escape(lesson.duration)}${format}</span><span>${completed(lesson.id) ? 'Completed ✓' : 'Open lesson →'}</span></div>
      </a>${studioLink(lesson,escape)}</article>`;
    }).join('');
  }

  picker?.addEventListener('change', () => {
    visitRoute(route,'',picker.value);
    update();
    onPlaylistChange?.();
  });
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
      ${print?'':`<button class="study-zoom" data-open-frame="${index}" aria-label="Enlarge ${escape(image.label)}" aria-description="${escape(image.alt)}" aria-haspopup="dialog">`}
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
          ${focus?.wide ? '<button type="button" class="quiet" data-compare-wide aria-pressed="false">Homepage crop</button>' : ''}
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
  const wideToggle = dialog.querySelector('[data-compare-wide]');
  let index = 0, magnified = false, wide = false;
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
    if (wideToggle) {
      wideToggle.setAttribute('aria-pressed', String(wide));
      image.parentElement.classList.toggle('show-wide', wide);
      if (wide) label.textContent += ' · Homepage crop';
    }
    image.parentElement.classList.toggle('show-detail', active);
    if (active) {
      image.style.transform = `scale(${focus.scale}) translate(${50 - (frame.focusX ?? focus.x)}%, ${50 - focus.y}%)`;
      label.textContent += ' · ' + focus.label;
    } else {
      image.style.removeProperty('transform');
    }
  }
  wideToggle?.addEventListener('click', () => {
    magnified = false;
    wide = !wide;
    show(index);
  });
  toggle?.addEventListener('click', () => {
    wide = false;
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
    const src = wide ? focus.wide[index] : frame.src;
    if (image.getAttribute('src') !== src) image.src = src;
    label.textContent = `${index + 1} of ${frames.length} · ${frame.label}`;
    updateFocus(frame);
    if(frame.alt&&!frame.detail){
      const description=document.createElement('span');
      description.className='frame-description';
      description.textContent=' '+frame.alt;
      label.append(description);
    }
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
    wide = magnified = false;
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
