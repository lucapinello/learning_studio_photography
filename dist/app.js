import {homeIntro, workshopStory} from './home.js?v=1.0.3';
import {roomGuidance,heightStudy,sourceCounts,exerciseControl} from './lesson-adaptation.js?v=1.0.4';
import {poseMark,aimForPose,isSeated} from './pose-directions.js?v=0.7.63';
import {warmStudio} from './studio-loading.js?v=1.0.3';
import {lightingSheet, workshopSummary, sheetContent} from './workshop-sheet.js?v=1.0.4';
import { lessons, presets, createReferenceScene } from './course.js?v=1.0.4';
import { mountFlashMeterCheck, mountCheekCheck } from './flash-meter-check.js?v=0.7.57';
import { getCameraPose } from './camera.js?v=0.7.63';
import { normalizeRoom, normalizeWindows } from './room.js';
import { lightFloorDistanceLimit, mountStudioControls } from './studio-controls.js?v=0.7.63';
import { notebookExport, reconcileTabs, readStandaloneSetup, mergeNotebook, normalizeSetupStudy, NOTEBOOK_LIMITS } from './notebook-merge.js?v=1.0.4';
import { lightMeasurement, quickReadout } from './studio-feedback.js?v=0.7.47';
import { assignmentAdvice, exerciseInstructions, sizeExercise, referenceLight, kitModifierName, defaultKit, normalizeKit, applyKitToScene } from './kit.js?v=1.0.4';
import { mountKitEditor } from './kit-ui.js?v=1.0.4';
import { equipment, comparison, technicalNotes, accessoryAdvice, modifierFit } from './equipment.js?v=1.0.4';
import { LIGHT_COLORS } from './simulator.js?v=0.7.64';
import { renderPortrait, disposePortraits, capturePortraitFrame, retryGpuPreview } from './portrait-renderer.js?v=1.0.3';
import { attachPlan } from './studio-plan.js?v=1.0.4';
import {adaptStudio,fitChecks,storageKey as studioKey} from './studio-profiles.js?v=1.0.4';
import {loadStudios,mountProfiles,showDimensions,showFit} from './studio-profile-view.js?v=1.0.4';
import {mountChallenges} from './challenge-view.js?v=1.0.4';
import { comparisonScene, resumeKitComparison, applyBackdrop, BACKDROPS, portraitFilename } from './study-state.js?v=0.7.44';
import {normalizePreviewPreferences} from './preview-preferences.js?v=0.7.60';
import {nextGpuSampleTarget,normalizeRenderSettings} from './render-quality.js?v=0.7.0';
import {renderDetailNote,renderingControls,updateRenderSetting} from './render-controls.js?v=0.9.3';
import {progressiveLessonPlan,addProgressiveLessonSource} from './progressive-study.js?v=1.0.4';

import { keptFramePanel, mountKeptFrames } from './kept-frame-view.js?v=1.0.4';
import { keptFrameMetadata } from './kept-frames.js?v=0.9.3';
import { comparisonDialog, readRoute, visitRoute, routeAction, lessonOnward, firstFrame, lessonNumber, studioLink, mountLessonLibrary, comparisonFigure, mountComparisonViewer } from './lesson-library.js?v=1.0.4';

const $ = (s, root = document) => root.querySelector(s);
const main = $('#main');
const siteTitle=document.title;
const numberOf=lesson=>lessonNumber(lessons.indexOf(lesson));
const lessonsById = new Map(lessons.map(lesson => [lesson.id, lesson]));
let readingRoom;
let detachFieldPhotos;
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = x => JSON.parse(JSON.stringify(x));
const STORE = 'learning-studio-photography-v1';
const emptyStore = () => ({completed:[],notes:{},setups:[],kit:defaultKit()});
function readNotebook(raw){
  const data={...emptyStore(),...JSON.parse(raw||'{}')};
  if(!Array.isArray(data.completed))data.completed=[];
  if(!Array.isArray(data.setups))data.setups=[];
  if(!data.notes||typeof data.notes!=='object'||Array.isArray(data.notes))data.notes={};
  try{data.kit=normalizeKit(data.kit||defaultKit());}catch{data.kit=defaultKit();}
  return data;
}
let lastNotebook=null,saved;
try{lastNotebook=localStorage.getItem(STORE);saved=readNotebook(lastNotebook);}
catch{saved=emptyStore();}
let recalled=null;
let workshopKit=null;
let pinnedKit=null;
const labKit=()=>workshopKit ?? recalled?.kit ?? pinnedKit ?? saved.kit;
const windowStudy=()=>activeLessonId==='environmental-portrait';
const effectiveEngine=()=>windowStudy()?'software':previewEngine;
function renderFields(){
  return renderingControls(renderSettings,effectiveEngine(),windowStudy());
}
let kitEditor=null;
let studioEditor=null,challengeView;
const studios=loadStudios();
let studioProfile=null,studioNotes=[];
function useStudio(profile){
  studioProfile=profile;
  studioNotes=[];
  if(!profile)return;
  const adapted=adaptStudio(scene,profile);
  scene=adapted.scene;studioNotes=adapted.notes;
}
function defaultStudio(){return studios.profiles.find(p=>p.name===studios.active)||null;}
let cameraSelected=false;
let currentPreset = presets[0];
const PREVIEW_STORE='learning-studio-photography-preview-v1';
let preview;
try{preview=normalizePreviewPreferences(JSON.parse(localStorage.getItem(PREVIEW_STORE)||'{}'));}catch{preview=normalizePreviewPreferences();}
let renderSettings=preview.render;
let scene = {...clone(currentPreset),subject:preview.subject};
scene.lights=scene.lights.map(light=>referenceLight(light,labKit()));
let selected = 'A';
let comparisonMode = '';
let inspectorTab='lights';
let mobileView='portrait';
let activeLessonId='';
let exerciseOrigin = '';
// Each named studio history entry loads its reference once per page session.
// Back and Forward can then reuse the active experiment. A new tab or reload
// still starts fresh, and a different lesson never inherits this scene.
function visitStudio(lesson) {
  if (history.state?.studioLesson === lesson.id && activeLessonId === lesson.id) return;
  prepareLessonReference(lesson);
  history.replaceState({...history.state, studioLesson:lesson.id}, '');
}
let experimentStart=null;
let noteTimer;
function flushNote(){
  if(!noteTimer)return;
  clearTimeout(noteTimer);noteTimer=null;
  if(persist()&&$('#note-save-status'))$('#note-save-status').textContent='Saved in this browser.';
}
window.addEventListener('pagehide',flushNote);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushNote();});
let lastImportResult=null;
const removedSetups = [];
let previewEngine=preview.engine;
let planView = {mode:'top', yaw:-35, pitch:35};
const poseStudies={
  neutral:{label:'Straight-on reference',cue:'Stand upright with your shoulders square to the forward mark. Establish this reference before changing the pose or light.'},
  seated:{label:'Seated · hands on thighs',cue:'Sit tall and let both hands rest lightly on the thighs. Check how far the nose shadow falls when the key stays high.'},
  'seated-lean':{label:'Seated · leaning forward',cue:'Lean toward the lens with one hand farther forward. Follow the nose shadow and compare the brightness of the nearer hand.'},
  'seated-elbow':{label:'Seated · elbow on knee',cue:'Rest one elbow just behind the knee. Keep a gap between fingers and cheek, then watch where the hand shadow lands.'},
  'seated-relaxed':{label:'Seated · relaxed',cue:'Angle one knee outward and drop the same shoulder. Check the space between the loose arm and the shirt.'},
  'seated-turn':{label:'Seated · angled toward camera',cue:'Angle the knees and shoulders together, then turn the face back toward the lens. Compare the cheek shadow and the outline of each arm.'},
  'shoulder-lift':{label:'Right shoulder gently raised',cue:'Lift the right shoulder a little with the head level and chest still. Compare the collar and jaw, then return to Straight-on reference to let the shoulder settle.'},
  'forward-lean':{label:'Lean slightly forward',cue:'Hinge gently at the hips with the chin level and arms relaxed. Compare the ear and near shoulder against the hip.'},
  'three-quarter':{label:'Three-quarter turn',cue:'Angle the body and face to the camera. Compare the near and far cheek, shoulder outline, and nose shadow.'},
  'three-quarter-turn-back':{label:'Three-quarter, face turned back',cue:'Keep the Three-quarter turn at the shoulders and turn the face toward the opposite side. Compare the collar line, visible ear and shadow beside the nose.'},
  'chin-down':{label:'Chin forward and down',cue:'Bring the chin gently forward, then a little down. Watch the jaw shadow and keep the eyes connected to the camera.'},
  'chin-up':{label:'Slight chin lift',cue:'Keep the shoulders still and lift the chin a little. Look at the underside of the nose, then trace the jaw above the collar.'},
  'side-profile':{label:'Side profile',cue:'Keep the camera still and compare the edge of the forehead, nose and lips against the background.'},
  'over-shoulder':{label:'Over the shoulder',cue:'Follow the nearer shoulder up to the turned face. Compare the shadow at the jaw and the light along the hair.'},
  'hand-hip':{label:'Hand on hip',cue:'Use Upper body framing. Leave space between the arm and waist, and compare the outline and arm shadow.'},
  'head-tilt':{label:'Gentle head tilt',cue:'Tilt gently with a comfortable neck. Compare the eye line and the shadows beneath the jaw.'},
  'hair-tuck':{label:'Hand near temple',cue:'Find the fingers beside the temple. Trace the shadow below the outer eye and compare it with the other cheek.'},
  'hand-chin':{label:'Hand near collarbone',cue:'Keep the fingers relaxed and the face visible. Watch where the hand casts a shadow.'},
  'arms-crossed':{label:'Arms crossed',cue:'Use Upper body framing. Keep the shoulders relaxed and compare how the arms overlap and cast shadows.'}
};
function kitScene(){return applyKitToScene(scene,labKit());}
function displayScene(){return {...comparisonScene(kitScene(),comparisonMode,selected),subject:subjectSettings(),render:renderSettings};}
function sceneSnapshot(){return {...clone(scene),subject:subjectSettings(),render:{...renderSettings}};}
function setupSnapshot() {
  const setup = {presetId:currentPreset.id, scene:sceneSnapshot(), kit:clone(labKit())};
  if (activeLessonId && experimentStart) {
    setup.study = {lessonId:activeLessonId, selected, start:clone(experimentStart)};
  }
  return setup;
}
function persistPreview(){if(recalled)return;try{localStorage.setItem(PREVIEW_STORE,JSON.stringify({engine:previewEngine,render:renderSettings,subject:subjectSettings(),tones:preview.tones}));}catch{/* The current session still works without browser storage. */}}
function subjectSettings(){return {...{form:'feminine',pose:'neutral',hair:'sculpted',hairTone:preview.tones[scene.subject?.form||'feminine']},...scene.subject};}
let plan = null;
let toastTimer;
let drawFrame;
let pendingControlRefresh=null;
const lightColors = LIGHT_COLORS;
const sourceLinks = refs => refs?.length ? `<ul class="sources">${refs.map(r=>`<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.label || r.title)}</a></li>`).join('')}</ul>` : '';
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2600);}
function syncNotebook(){
  const raw=localStorage.getItem(STORE);
  if(raw===lastNotebook)return;
  const incoming=readNotebook(raw);
  const merged=reconcileTabs(readNotebook(lastNotebook),saved,incoming);
  const note=$('#lesson-note');
  if(note&&note.value===(saved.notes[note.dataset.lesson]||'')){
    const value=merged.notes[note.dataset.lesson]||'';
    if(value!==note.value)note.value=value;
  }
  const kitChanged=JSON.stringify(saved.kit)!==JSON.stringify(merged.kit);
  if(kitChanged&&!workshopKit&&!recalled&&!pinnedKit&&(experimentStart||$('#portrait'))){
    pinnedKit=clone(saved.kit);
    if($('#portrait'))toast('Kit updated elsewhere. This experiment keeps its original lights.');
  }
  saved=merged;
  lastNotebook=raw;
  if(kitChanged)kitEditor?.externalChange();
}
function persist(){
  try{
    syncNotebook();
    const raw=JSON.stringify(saved);
    const bytes=value=>new TextEncoder().encode(value).length;
    if((saved.setups.length>NOTEBOOK_LIMITS.setups || bytes(raw)+100>NOTEBOOK_LIMITS.bytes ||
      Object.values(saved.notes).some(value=>typeof value==='string' && value.length>NOTEBOOK_LIMITS.noteChars))
      && bytes(raw)>bytes(lastNotebook||'')){
      toast('Notebook limit reached. This change was not saved. Export your work before making space.');
      return false;
    }
    if(raw!==lastNotebook)localStorage.setItem(STORE,raw);
    lastNotebook=raw;
    return true;
  }catch{toast('Browser storage is unavailable. Export your notes to keep them.');return false;}
}
window.addEventListener('storage',event=>{
  if(event.key===studioKey){
    Object.assign(studios,loadStudios());
    const picker=$('#my-studio [name=choose]');
    if(picker||$('#my-studio form'))toast('Saved studios changed in another tab. Reopen the lab to refresh the list.');
    return;
  }
  if(event.key!==STORE||!event.newValue)return;
  try{syncNotebook();}catch{return;}
  if(location.hash==='#journal')journalPage();
});
function activeCount(p){return p.lights.filter(l=>l.on).length;}
function completed(id){return saved.completed.includes(id);}
function lessonLightLabel(lesson){
  const n=lesson.lightCount ?? activeCount(presets.find(p=>p.id===lesson.presetId)||presets[0]);
  if(!n)return 'Window only';
  if(lesson.chapter)return n===1?'1 flash':n+' flashes';
  return n===1?'1 light':n+' lights';
}
function progress(workshopsOnly=false){
  const list=workshopsOnly?lessons.filter(l=>l.chapter):lessons;
  const n=list.filter(l=>completed(l.id)).length;
  return `<div class="progress-block"><div class="progress-label"><span>${workshopsOnly?'Workshops completed':'Your learning journey'}</span><span>${n} / ${list.length}</span></div><div class="progress-track" role="progressbar" aria-label="Lessons completed" aria-valuemin="0" aria-valuemax="${list.length}" aria-valuenow="${n}"><span style="width:${100*n/list.length}%"></span></div></div>`;}
const learningRoute=readRoute(lessons);
function continueActions(){return routeAction(lessons,completed,learningRoute);}
main.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const allLessons=event.target.closest('a[data-all-lessons]');
  if(allLessons){
    if(learningRoute.path!=='numbered')visitRoute(learningRoute,'','numbered');
    if(location.hash===allLessons.hash)navigate();
    return;
  }
  const a=event.target.closest('a[data-route]');
  if(!a)return;
  visitRoute(learningRoute,a.hash.split('/')[1],a.dataset.route);
});
let leaveHome;
function coursePage(){
  const workshopsOnly=location.hash==='#learn/workshops';
  disposePortraits();
  main.innerHTML=homeIntro(continueActions(), activeLessonId, lessons.length)+`
  <section id="learn/library" aria-labelledby="catalogue-heading"><div class="section-head"><h2 id="catalogue-heading" tabindex="-1">${workshopsOnly?'Professional portrait workshops':'Browse lessons'}</h2><a class="challenge-link" href="#challenges">Lighting challenges →</a>${progress(workshopsOnly)}</div>${workshopsOnly?'<p class="workshop-intro">Choose a brief, open its lighting setup, then compare two photographs from your own shoot. Start with any assignment.</p>':''}<div id="lesson-library"></div><div class="actions"><button data-action="print" class="quiet">Print the course</button><a class="button quiet" href="#equipment">Explore equipment and edit your kit</a></div></section>`;
  mountLessonLibrary($('#lesson-library'), lessons, {
    completed, escape:esc, workshopsOnly, route:learningRoute,
    onPlaylistChange(){ $('.home-start .primary').outerHTML=continueActions(); }
  });
  leaveHome=warmStudio($('.studio-warm'),subjectSettings().form);
}
function lessonNavigation(lesson) {
  const choices = lessons.map((item, index) => {
    const label = `${index + 1}. ${item.title}${completed(item.id) ? ' ✓' : ''}`;
    return `<option value="${esc(item.id)}" ${item.id === lesson.id ? 'selected' : ''}>${esc(label)}</option>`;
  }).join('');
  const workshopList=lesson.chapter && learningRoute.path==='numbered';
  return `<div class="lesson-page-nav"><a href="${workshopList?'#learn/workshops':'#learn/library'}">← ${workshopList?'Portrait workshops':'Browse lessons'}</a>
    <button type="button" class="quiet" data-action="print-lesson">Print this lesson</button>
    <details class="lesson-picker"><summary>Jump</summary><form class="lesson-jump"><label>Jump to lesson<select name="lesson">${choices}</select></label>
    <button type="submit" class="quiet">Go</button></form></details></div>`;
}
function lessonIllustration(image, print = false) {
  if(image?.strips&&!print){
    // Reuse the two halves of the original study with legible HTML captions.
    const rows=image.strips.map((label,i)=>`<div class="chin-row">
      <strong>${esc(label)}</strong>
      <a href="${esc(image.src)}" target="_blank" rel="noopener" aria-label="Full-size chin comparison · ${esc(label)}">
        <img src="${esc(image.src)}" alt="${esc(label)} with chin lowered, level and raised" width="${image.width}" height="${image.height}" loading="lazy">
      </a><div><span>Forward and down</span><span>Straight on</span><span>Slight lift</span></div></div>`).join('');
    return `<figure class="lesson-detail-figure">${rows}<figcaption>${esc(image.caption)}</figcaption></figure>`;
  }
  return image ? `<figure class="lesson-detail-figure"><a href="${esc(image.src)}" target="_blank" rel="noopener" title="Open the full-size comparison in a new tab"><img src="${esc(image.src)}" alt="${esc(image.alt)}" width="${image.width}" height="${image.height}" loading="${print ? 'eager' : 'lazy'}"></a><figcaption>${esc(image.caption)}</figcaption></figure>` : '';
}
function quizPhotos(quiz, print = false) {
  if (!quiz.photos?.length) return '';
  const frames=quiz.photos.map((photo,i)=>{
    const image=`<img src="${esc(photo.src)}" alt="${esc(photo.alt)}" width="${photo.width}" height="${photo.height}" loading="${print?'eager':'lazy'}">`;
    const button=`<button type="button" class="study-zoom" data-open-frame="${i}" aria-haspopup="dialog" aria-label="Enlarge ${esc(photo.label)}" aria-description="${esc(photo.alt)}">${image}</button>`;
    return `<figure>${print?image:button}<figcaption>${esc(photo.label)}</figcaption></figure>`;
  }).join('');
  const viewer=print?'':`<button class="quiet" type="button" data-compare-open aria-haspopup="dialog">Compare quiz photos</button>${comparisonDialog('Quiz photos','quiz-photo-title',esc)}`;
  return `<div class="quiz-gallery"><div class="quiz-photos">${frames}</div>${viewer}</div>`;
}
function lessonSection(section, print = false) {
  const rows=section.rows?`<dl class="workshop-marks">${section.rows.map(([name,value])=>
    `<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`:'';
  const figure=lessonIllustration(section.illustration,print);
  return `<section class="lesson-section"><h2>${esc(section.heading)}</h2><p>${esc(section.text)}</p>${rows}${figure}${comparisonFigure(section.comparison, esc, { print })}</section>`;
}
function relatedLessonLinks(lesson) {
  const ids = lesson.relatedLessonIds || [];
  if (!ids.length) return '';
  const links = ids.map(id => lessons.find(item => item.id === id)).filter(Boolean);
  return `<nav class="actions" aria-label="Related workshop lessons">${links.map(item => `<a class="button quiet" href="#lesson/${esc(item.id)}">${esc(item.title)}</a>`).join('')}</nav>`;
}
function lessonPage(id){
  const l=lessons.find(x=>x.id===id);if(!l){location.hash='learn';return;}
  document.title=`Lesson ${numberOf(l)} · ${l.title}`;
  const onward=lessonOnward(lessons,completed,id,learningRoute,esc);
  // Move the first visual up without duplicating it in the accessible tree.
  const lead=l.comparison?null:l.sections.find(s=>s.illustration);
  // Lead with the evidence. Keep the setup diagrams and stationary checks
  // beside their instructions, and preserve the full printed lesson.
  const featuredId={'relative-size':'softbox-female','motion-duration':'moving-hand','third-light':'crown-detail'}[id];
  const featured=featuredId && l.sections.find(section=>section.comparison?.id===featuredId);
  const opening=featured?.comparison||l.comparison;
  const study=opening?comparisonFigure(opening,esc):lessonIllustration(lead?.illustration);
  const sections=l.sections.map(s=>{
    if(s===lead)return {...s,illustration:null};
    if(s===featured)return {...s,comparison:l.comparison};
    return s;
  });
  const details=sections.map(s=>{
    if(!s.optional)return lessonSection(s);
    return `<details class="pose-option"><summary>${esc(s.heading)}</summary>${lessonSection(s)}</details>`;
  }).join('');
  const equipmentLink = id === 'know-your-lights'
    ? '<p><a class="button quiet" href="#equipment/guide-numbers">View the Nikon and Sigma guide-number table</a></p>'
    : '';
  const returnRoute = readingRoom?.readingReturnHref(id);
  const returnLink = returnRoute || readingRoom?.hasReadingVisit()
    ? `<p class="small"><a class="lesson-reading-return" href="${esc(returnRoute || '#reading')}"${returnRoute ? ' data-reading-return' : ''}>← Return to your reading results</a></p>`
    : '';
  main.innerHTML=`<div class="lesson-layout"><aside class="lesson-aside"><div class="eyebrow">All lessons</div>${lessons.map((v,i)=>`<a class="${v.id===id?'active':''}" href="#lesson/${esc(v.id)}" ${v.id===id?'aria-current="page"':''}>${lessonNumber(i)}${completed(v.id)?' ✓':''} &nbsp; ${esc(v.title)}</a>`).join('')}</aside><article class="lesson-article">${lessonNavigation(l)}${returnLink}<div class="eyebrow">Lesson ${numberOf(l)} · ${esc(l.eyebrow)} · ${lessonLightLabel(l)}</div><h1 id="lesson-heading" tabindex="-1">${esc(l.title)}</h1><p class="lede">${esc(l.introduction)}</p>${study}${lessonLabActions(l)}${firstFrame(l)}${lessonKit(l)}${challengeBrief(l)}${studyBrief(l)}${details}<section class="exercise" tabindex="-1" aria-labelledby="exercise-heading"><div class="eyebrow">Make it real</div><h3 id="exercise-heading">${esc(l.exercise.title)}</h3>${exerciseActions(l)}<ol>${exerciseInstructions(l,saved.kit).map(s=>`<li>${esc(adaptedStep(s,l))}</li>`).join('')}</ol><p class="success">Look for: ${esc(l.exercise.success)}</p>${equipmentLink}</section>${l.fieldPhotos ? '<div class="field-photo-target" data-field-photos tabindex="-1" role="region" aria-label="Compare your camera photos"></div>' : ''}${relatedLessonLinks(l)}${id==='classic-shaping'?'<p class="transfer-practice">Try a different face in <a href="#challenges/03">Challenge 03</a> or <a href="#challenges/04">Challenge 04</a>. Identify the pattern from the nose shadow before checking the solution.</p>':''}<section class="quiz"><div class="eyebrow">Before you move on</div><h3>${esc(l.quiz.question)}</h3>${quizPhotos(l.quiz)}<div class="quiz-options">${l.quiz.options.map((v,i)=>`<button class="quiet" data-action="quiz" data-lesson="${esc(id)}" data-answer="${i}">${esc(v)}</button>`).join('')}</div><p class="quiz-feedback" role="status"></p></section><section class="lesson-section"><h2>Your observation</h2><p>What did you predict? Note the one change you made, where you saw its effect and the settings you would use to recreate it.</p><label for="lesson-note" class="small">Notes for this lesson</label><textarea id="lesson-note" data-lesson="${esc(id)}" placeholder="I moved the light closer and noticed…">${esc(saved.notes[id]||'')}</textarea><div class="actions"><button data-action="save-note" data-id="${esc(id)}">Save observation</button><span id="note-save-status" class="small" role="status">Notes save automatically in this browser.</span></div></section>${challengeDebrief(l)}${l.references?.length?`<section class="lesson-section"><h2>Further exploration</h2>${sourceLinks(l.references)}</section>`:''}<div class="actions"><button class="primary" data-action="complete" data-id="${esc(id)}">${completed(id)?'Completed ✓':'Mark lesson complete'}</button></div>${onward}</article></div>`;
  main.querySelector('[data-exercise-jump]').addEventListener('click',()=>{
    const exercise=main.querySelector('.exercise');
    exercise.focus({preventScroll:true});
    exercise.scrollIntoView({block:'start'});
  });
  preparePrintPacket(l);
  if (id === 'balance-both-cheeks') mountCheekCheck(main.querySelector('.study-brief'));
  if (id === 'combined-flash-reading') mountFlashMeterCheck(main.querySelector('.study-brief'));
  if (l.fieldPhotos) {
    const host = main.querySelector('[data-field-photos]');
    main.querySelector('[data-field-photo-jump]').addEventListener('click', () => {
      const picker = host.querySelector('.field-photo-picker');
      if (picker) picker.open=true;
      host.scrollIntoView({block: 'start'});
      host.focus({preventScroll: true});
    });
    const loadPhotos = async () => {
      try {
        const { mountFieldPhotoView } = await import('./field-photo-view.js?v=0.9.4');
        if (host.isConnected) {
          detachFieldPhotos = mountFieldPhotoView(host, {id, ...l.fieldPhotos});
          if (l.chapter && !host.contains(document.activeElement)) host.querySelector('.field-photo-picker').open=false;
        }
      } catch {
        if (host.isConnected) {
          host.innerHTML = '<p>The camera photo viewer could not open.</p><button type="button" class="quiet">Try again</button>';
          host.querySelector('button').addEventListener('click', loadPhotos, {once: true});
        }
      }
    };
    loadPhotos();
  }
  if(l.quiz.photos?.length)mountComparisonViewer(main.querySelector('.quiz-gallery'),{images:l.quiz.photos});
  const comparisons = [opening, ...sections.map(section => section.comparison)].filter(Boolean);
  main.querySelectorAll('.comparison-study').forEach((gallery, index) => mountComparisonViewer(gallery, comparisons[index]));
  main.querySelector('[data-reading-return]')?.addEventListener('click', event => {
    if (!event.defaultPrevented && event.button === 0 && !event.metaKey &&
        !event.ctrlKey && !event.altKey && !event.shiftKey) readingRoom.requestReadingReturn();
  });
  $('.lesson-jump').addEventListener('submit', event => {
    event.preventDefault();
    location.hash = 'lesson/' + event.currentTarget.elements.lesson.value;
  });
  const aside = $('.lesson-aside');
  const active = aside.querySelector('[aria-current="page"]');
  if (active && aside.clientHeight > 0) {
    aside.scrollTop = active.offsetTop - (aside.clientHeight - active.offsetHeight) / 2;
  }
}
const challenges={
  'release-near-shoulder':{
    title:'An approachable author portrait',
    brief:'The publisher wants a relaxed jacket portrait. Keep the eyes level and the lighting fixed. Make two versions with different shoulder positions. Which would you send, and what would you say to the sitter?',
    solution:'Try the straight-on frame. Look for space between jaw and collar and a less compressed neckline. If the raised shoulder gives the portrait character, keep it and explain why. Ask the sitter to breathe out and let that shoulder settle, without moving their chin.'
  },
  'low-key':{
    title:'A silhouette with a readable face',
    brief:'A musician wants a quiet portrait against black. Keep the wall at 1.80 m and the lit cheek steady. Make two frames that differ only at the hair edge. Where does your eye land first?',
    solution:'Compare A alone with A plus D at −2 EV. Look above the image-right ear. If that edge pulls your eye before the face, lower D or leave it off. A lost edge can help the portrait feel quieter. Compare frames 1 and 3 for D, then 3 and 4 for aim. Check the temple as well as the hair.'
  },
  'color-spill':{
    title:'Blue behind the sitter, natural skin',
    brief:'An album cover needs a deep blue wall and a readable shadow cheek. Keep the gelled source fixed. Make a pair changing just one neutral light. Which trade-off would you accept?',
    solution:'Compare Full setup with Without C. Look at the blue beside the head and then the shadow cheek. If removing the fill costs too much facial detail, put it back and try aiming it away from the wall in the studio. With just A and B, compare B only with Full setup to find white spill from A.'
  }
};
function challengeBrief(lesson){
  const task=challenges[lesson.id];if(!task)return '';
  return `<details class="portrait-challenge"><summary>Portrait challenge · ${esc(task.title)}</summary>
    <p>${esc(task.brief)}</p><p class="small">Keep two frames in the lab or use the lesson pictures. Return here to record your choice before opening one possible solution.</p>
    <button type="button" class="quiet" data-action="challenge-note">Explain my choice</button></details>`;
}
function challengeDebrief(lesson){
  const task=challenges[lesson.id];if(!task)return '';
  return `<details class="portrait-challenge"><summary>One possible solution · ${esc(task.title)}</summary><p>${esc(task.solution)}</p></details>`;
}
function referenceSources(lesson){
  const starting=createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
  const later={'high-key':'D','low-key':'D','narrow-beams':'A'};
  return starting.lights.filter(l=>l.on||lesson.labFocus===l.id||later[lesson.id]===l.id);
}
function lessonKit(lesson){
  if(!saved.kit.useCustom)return '';
  const lights=referenceSources(lesson);
  if(!lights.length)return '';
  const mapping=applyKitToScene({lights},saved.kit).lights.map(light=>{
    const mod=kitModifierName(referenceLight(light,saved.kit),saved.kit);
    return `<li><strong>${light.id} · ${esc(light.role)}</strong> — ${light.kitMissing?'Unassigned, stays off':esc(light.name)+' / '+esc(mod)}</li>`;
  }).join('');
  const advice=assignmentAdvice(lights,saved.kit);
  const guidance=advice?`<p>${esc(advice)} You can also choose “Try workshop setup” in the lab for this exercise. Your saved kit will stay unchanged.</p>`:'';
  return `<details class="lesson-kit" ${advice?'open':''}><summary>Your kit for this reference</summary><ul>${mapping}</ul>${guidance}<p>The pictures and field examples use the workshop gear. Match the light roles and check modifier fit. <a href="#equipment">Edit your kit</a></p></details>`;
}
function exerciseActions(lesson) {
  const resume=activeLessonId===lesson.id;
  const label=resume?'Resume your experiment':lesson.labPreparation?'Plan in this tab':'Try in this tab';
  return `<div class="actions"><button class="primary" data-action="exercise-studio" data-lesson="${esc(lesson.id)}">${label}</button>
    ${studioLink(lesson,esc)}</div><p class="small">${resume?'Resume keeps your edits. A new tab starts fresh.':'This tab loads the reference over your current setup. A new tab keeps that setup here.'}</p>`;
}
function lessonLabActions(lesson){
  const resume=activeLessonId===lesson.id,step=progressiveLessonPlan(scene,lesson.id,{kit:labKit()});
  const attributes=`data-lesson="${esc(lesson.id)}" data-id="${esc(lesson.presetId)}" data-focus="${esc(lesson.labFocus||'A')}" data-view="${esc(lesson.labView||'')}" data-form="${esc(lesson.labForm||'')}" data-pose="${esc(lesson.labPose||'')}"`;
  let primary,note;
  if(resume){primary=`<button class="primary" data-action="preset" ${attributes}>Resume your experiment</button>`;note='Your lab experiment is still available. Resume keeps your changes.';}
  else if(step){
    primary=`<button class="primary" data-action="extend-study" data-lesson="${esc(lesson.id)}" aria-describedby="lesson-launch-note" ${step.available?'':'disabled'}>Add ${esc(step.addition)} to my setup</button>`;
    note=step.available?`Adds suggested source ${step.slot}; keeps your camera, model, room and existing sources. Adjust the new source to suit your setup.`:step.reason;
  }else{
    const label=lesson.labPreparation?'Plan the light in the lab':'Try this in the lab';
    primary=`<button class="primary" data-action="preset" ${attributes} aria-describedby="lesson-launch-note">${label}</button>`;
    note=(lesson.labPreparation||'This opens a controlled starting setup for the lesson.')+' Save any custom lab setup before switching lessons.';
  }
  let reference=step?`<button class="quiet" data-action="lesson-reference" data-lesson="${esc(lesson.id)}">Load reference setup</button>`:'';
  if(step && !step.available && !resume){
    primary=reference.replace('class="quiet"','class="primary" aria-describedby="lesson-launch-note"');
    reference='';
    note=`The reference includes ${step.slot}. Choose Without ${step.slot} for the starting frame, then Full setup to see its effect.`;
    if(saved.kit.useCustom)note+=' '+step.reason;
  }
  const exerciseJump='<button type="button" class="quiet" data-exercise-jump>Go to exercise</button>';
  const photoJump = lesson.fieldPhotos ? '<button type="button" class="quiet" data-field-photo-jump>Compare your camera photos</button>' : '';
  return `<div class="actions">${primary}${reference}${studioLink(lesson,esc)}${exerciseJump}${photoJump}<span class="small">${esc(lesson.duration||'15 min')}</span><a class="button quiet" href="#reading/${esc(lesson.id)}">Related tutorials</a></div><p id="lesson-launch-note" class="small lesson-lab-note">${esc(note)}${step?' Loading the reference replaces the current lighting and camera setup in this tab.':''} A new tab starts fresh with this lesson’s reference${saved.kit.useCustom?' and your kit':''}.</p>`;
}
function adaptSize(text,kit=labKit()) {
  return kit.useCustom && kit.modifiers
    ? text.replace(/(?:Lapgood )?\b(65|80) cm (?=softbox|key)/g, (_, n) => kit.modifiers['box'+n].cm+' cm ')
    : text;
}
function adaptedStep(text,lesson,inLab=false){
  const kit=inLab?labKit():saved.kit;
  return heightStudy(adaptSize(text,kit),lesson.id,inLab?studioProfile:defaultStudio(),kit);
}
function studyBrief(lesson, includeCue=true){
  const brief=lesson.studyBrief;if(!brief)return'';
  const kit=includeCue?saved.kit:labKit();
  let change=lesson.id==='relative-size'?sizeExercise(kit):'';
  const {useCustom,assignments}=kit;
  if(lesson.id==='two-light-fill'&&useCustom&&(!assignments.A||!assignments.B)){
    change='This comparison needs A and B. Choose “Try workshop setup” in the lab to compare the key alone with the fill at −2 EV. Your saved kit stays unchanged.';
  }
  if(lesson.id==='color-spill'&&useCustom&&assignments.A&&assignments.B){
    const remaining=['A','C','D'].filter(id=>assignments[id]);
    change=`B is selected. Try Without B (${remaining.join(' + ')}), B only, then Full setup. Watch the blue wall on both sides of the head.`;
  }
  return `<section class="study-brief" aria-label="Experiment guide"><div class="study-brief-head eyebrow">Your experiment at a glance</div><dl class="study-brief-grid">${[['lookFor','Look for'],['change','Change'],['keepFixed','Keep fixed']].slice(includeCue?0:1).map(([key,label])=>`<div><dt>${label}</dt><dd>${esc(key==='change'&&change?change:adaptedStep(brief[key],lesson,!includeCue))}</dd></div>`).join('')}</dl></section>`;
}
function currentLight(){return scene.lights.find(l=>l.id===selected)||scene.lights[0];}
function range(name,label,value,min,max,step,unit){
  const digits=name==='ev'?1:step>=1?0:2;
  const display=Number(value).toFixed(digits);
  const editor=`<span class="precise-value"><input type="number" data-exact="${name}" aria-label="${esc(label)}${unit?' in '+unit.trim():''}" min="${min}" max="${max}" step="${step}" value="${display}">${unit}</span>`;
  return `<div class="control-field exact-control"><label for="ctl-${name}">${label}</label><input id="ctl-${name}" type="range" min="${min}" max="${max}" step="${step}" value="${esc(value)}" data-control="${name}">${editor}<output hidden id="value-${name}">${display}${unit}</output></div>`;}
function option(value,label,current){return `<option value="${value}" ${String(value)===String(current)?'selected':''}>${label}</option>`;}
function targetValue(l){
  if(Math.abs((l.target?.[1]||0)-normalizeRoom(scene.room).backdropY)<.1)return 'background';
  const height=(l.target?.[2]??1.25)-poseMark(scene.subject?.pose)[2];
  return height>1.35?'hair':height<.87?'body':height<1.12?'shoulder':'face';
}
function modifierLabel(type, light) {
  if(type==='snoot'&&labKit().useCustom){
    const label=kitModifierName({...light,modifier:type},labKit());
    return label==='Snoot'?label:'Snoot · '+esc(label);
  }
  if (type === 'snoot' && !labKit().useCustom) return light.unit === 'ad300' ? 'Snoot · SN-04' : 'Snoot · AK-R1';
  return type[0].toUpperCase() + type.slice(1);
}
function lightControls(){const room=normalizeRoom(scene.room);const l=currentLight(),r=Math.hypot(l.x,l.y),az=Math.atan2(l.x,-l.y)*180/Math.PI;const maxDistance=lightFloorDistanceLimit(room,az).toFixed(2);const assigned=kitScene().lights.find(v=>v.id===l.id),missing=labKit().useCustom&&!labKit().assignments[l.id];const equipmentName=labKit().useCustom?assigned.name:(equipment.find(e=>e.id===l.unit)?.name||l.name);
  return `<div class="source-tabs" role="group" aria-label="Select a light">${kitScene().lights.map(v=>`<button data-action="select-light" data-id="${v.id}" style="--source-color:${lightColors[v.id]}" class="${v.id===selected?'active':''}" aria-pressed="${v.id===selected}" aria-label="Source ${v.id}, ${esc(v.role||v.name)}, ${v.on?'on':'off'}"><strong>${v.id}</strong><span>${esc(v.role||v.name)}</span><small>${v.on?'On':'Off'}</small></button>`).join('')}</div><div class="source-head"><h3>${esc(equipmentName)}</h3><label class="toggle"><input type="checkbox" data-control="on" ${assigned.on?'checked':''} ${missing?'disabled':''}>On</label></div><p class="small">${esc(l.role||l.name||'Light source')} · source ${l.id}${missing?' · assign a light in Your kit':''}</p><div class="actions"><button class="quiet" data-action="solo" ${missing?'disabled':''}>${comparisonMode==='solo'?'Restore full setup':'View this light only'}</button><button class="quiet" data-action="all-on">${labKit().useCustom?'All assigned lights on':'All 4 flashes on'}</button><button class="quiet" data-action="all-off">Flashes off</button></div>${range('ev','Relative output',l.ev,-6,2,.1,' EV')}<p class="ev-help">+1 EV doubles this source. −1 EV halves it.</p>${range('azimuth','Direction around subject',az,-180,180,1,'°')}${range('distance','Distance on floor · from sitter',r,.1,maxDistance,.01,' m')}<p class="distance-guide" data-distance-guide></p>${range('height','Light centre height',l.z,.1,room.height-.1,.01,' m')}<div class="control-pair"><label class="control-field">Modifier<select data-control="modifier">${['softbox','bare','grid','snoot'].map(v=>option(v,modifierLabel(v,l),l.modifier)).join('')}</select></label><label class="control-field">Aim at<select data-control="target">${option('face','Face',targetValue(l))}${option('hair','Hair / crown',targetValue(l))}${option('shoulder','Shoulder',targetValue(l))}${option('body','Upper body',targetValue(l))}${option('background','Backdrop',targetValue(l))}</select></label></div><p class="small" data-modifier-fit hidden></p>${range('aimX','Horizontal aim offset',l.target?.[0]||0,-1.5,1.5,.01,' m')}${range('aimZ','Aim height',l.target?.[2]??1.25,.6+poseMark(scene.subject?.pose)[2],1.7,.01,' m')}${l.modifier==='softbox'?`<label class="control-field">Softbox diameter${labKit().useCustom?`<input type="number" min=".1" max="2.4" step=".01" value="${esc(l.size)}" data-control="size" aria-label="Softbox diameter in metres"><span class="small">metres · 0.1–2.4</span>`:`<select data-control="size">${[.6,.65,.8].includes(l.size)?'':option(l.size,Math.round(l.size*100)+' cm · custom',l.size)}${option(.6,'60 cm · comparison',l.size)}${option(.65,'65 cm · S65T',l.size)}${option(.8,'80 cm · Lapgood',l.size)}</select>`}</label>${labKit().useCustom&&labKit().modifiers?`<div class="box-choices">${['box65','box80'].map(key=>{const box=labKit().modifiers[key];return `<button type="button" class="quiet" data-action="use-box" data-box="${key}">${esc(box.name||'Box')} · ${box.cm} cm</button>`;}).join('')}</div>`:''}<label class="toggle"><input type="checkbox" data-control="grid" ${l.grid?'checked':''}> Fabric grid</label>${l.grid?range('beam','Grid beam spread',l.beam||60,20,100,1,'°'):''}`:range('beam','Beam spread',l.beam||70,8,120,1,'°')}<label class="control-field">Gel color<select data-control="gel">${option('#ffffff','Neutral',l.gel||'#ffffff')}${option('#50a5ff','Blue',l.gel)}${option('#ff6554','Red',l.gel)}${option('#ffae55','Warm orange',l.gel)}${option('#c178ff','Violet',l.gel)}${option('#65dfba','Green / cyan',l.gel)}</select></label><p class="small">EV is a relative model setting, not a flash power fraction or TTL compensation. Changing a modifier or unit needs a fresh real-world test.</p>`;
}
function comparisonControls(){
  const light=kitScene().lights.find(l=>l.id===selected);
  return `<div class="comparison-label">Compare source ${selected} · ${esc(light.role||light.name)}</div><div class="actions" role="group" aria-label="Light comparison">${[['','Full setup'],['without',`Without ${selected}`],['solo',`${selected} only`]].map(([mode,label])=>`<button class="quiet ${comparisonMode===mode?'active':''}" data-action="compare-mode" data-mode="${mode}" aria-pressed="${comparisonMode===mode}" ${mode&&!light.on?'disabled':''}>${label}</button>`).join('')}</div><p class="small">Camera and subject stay fixed. Solo hides other flashes, windows and ambient. The portrait PNG shows this view. Save setup and Export setup keep all sources.</p>`;
}
function lessonStudy(id){const l=lessons.find(x=>x.id===id);return l?{lessonId:l.id,view:l.labView,form:l.labForm,pose:l.labPose}:{};}
function exerciseSteps(lesson) {
  return `<details class="studio-steps"><summary>Exercise steps</summary>
    <p class="short-screen-cue">${esc(lesson.studyBrief?.lookFor||lesson.summary)}</p>${studyBrief(lesson,false)}<p>${esc(lesson.introduction)}</p>
    <h3>${esc(lesson.exercise.title)}</h3>
    <ol>${exerciseInstructions(lesson,labKit()).map(step=>`<li>${esc(adaptedStep(step,lesson,true))}</li>`).join('')}</ol>
    <p>${esc(lesson.exercise.success)}</p></details>`;
}
function labLessonGuide(){
  const lesson=lessons.find(l=>l.id===activeLessonId);if(!lesson)return '';
  const continuation=experimentStart?.addition?`<p class="small">Built on your setup by adding source ${esc(experimentStart.focus)}. Reset restores this starting setup. Select ${esc(experimentStart.focus)} and compare Full setup with Without ${esc(experimentStart.focus)}.</p>`:'';
  const source = esc(experimentStart?.focus || lesson.labFocus || 'A');
  const shortcutLabels = {aperture:'Find aperture', shutter:'Find shutter speed', height: `Find ${source}’s height`, on: `Find ${source}’s On switch`,solo: `Find “${source} only”`, without: `Find “Without ${source}”`, azimuth: `Find ${source}’s direction`, distance: `Find ${source}’s floor distance`, ev: `Find ${source}’s relative output`, aimX: `Find ${source}’s horizontal aim offset`, modifier: `Find ${source}’s modifier`, size: `Find ${source}’s softbox diameter`, backdropY: 'Find subject-to-wall distance', cameraDirection: 'Find camera direction', pose: 'Find the pose control'};
  const advice=labKit().useCustom?assignmentAdvice(referenceSources(lesson),labKit()):'';
  const roomNote=roomGuidance(lesson,studioProfile);
  const switchKit=workshopKit||advice||studioProfile;
  const warning=switchKit?`<div class="small kit-warning">${workshopKit?'Using the workshop room and kit for this exercise. Your saved settings are unchanged.':[esc(roomNote),advice?esc(advice)+' <a href="#equipment">Edit my kit</a>':''].filter(Boolean).join(' ')||'Using My Studio. Switching setups restarts this exercise.'} <button class="quiet" data-action="switch-study-kit">${workshopKit?'Restore my setup':'Try workshop setup'}</button></div>`:'';
  const control=exerciseControl(lesson,labKit());
  const needsLight=!['pose','backdropY','cameraDirection','shutter','aperture'].includes(lesson.labShortcut);
  const missing=needsLight&&labKit().useCustom&&(!labKit().assignments[source]||
    (lesson.id==='two-light-fill'&&!labKit().assignments.A));
  const shortcut = !missing&&shortcutLabels[control]
    ? `<button type="button" class="quiet lab-control-shortcut" data-action="find-lab-control" data-target="${control}" data-source="${source}">${shortcutLabels[control]}</button>` : '';
  return `<section class="lab-lesson-guide" aria-label="Current lesson"><div class="lab-guide-heading"><span><span class="eyebrow">Lesson ${numberOf(lesson)} · Your experiment</span><strong role="heading" aria-level="1">${esc(lesson.title)}</strong></span><a class="button quiet" href="#lesson/${esc(lesson.id)}">Return to lesson</a><button class="quiet" data-action="save-setup">Save setup</button><button class="quiet" data-action="reset">Reset starting setup</button></div>${continuation}${warning}${windowStudy()?'<p class="small">This exercise uses software preview so you can see the window brighten as the shutter slows.</p>':''}${!missing&&lesson.labPreparation?`<p class="lab-scope">${esc(lesson.labPreparation)}</p>`:''}<p class="studio-cue">${esc(lesson.studyBrief?.lookFor||lesson.summary)}</p>
  <div class="studio-next">${shortcut}${missing?'':exerciseSteps(lesson)}</div></section>`;
}
function subjectControls(subject){return `<section class="subject-bar" aria-label="Model, pose and framing">
  <label for="subject-form">Model<select id="subject-form" data-subject="form">${option('feminine','Female · curves & long hair',subject.form)}${option('masculine','Male model',subject.form)}</select></label>
  <label for="subject-pose">Pose<select id="subject-pose" data-subject="pose">${Object.entries(poseStudies).map(([id,p])=>option(id,p.label,subject.pose)).join('')}</select></label>
  <label for="portrait-view">Framing<select id="portrait-view" data-portrait="view">${option('portrait','Head and shoulders',scene.view||'portrait')}${option('detail','Hair and face detail',scene.view||'portrait')}${option('body','Upper body',scene.view||'portrait')}</select></label>
  <details class="hair-settings"><summary>Hair &amp; tone <span id="hair-summary"></span></summary><div class="hair-options"><label for="subject-hair">Hair<select id="subject-hair" data-subject="hair">${option('sculpted','Hair on',subject.hair)}${option('none','Hair off',subject.hair)}</select></label><label for="hair-tone">Hair tone<select id="hair-tone" data-subject="hairTone" ${subject.hair==='none'?'disabled':''}>${option('dark','Dark',subject.hairTone)}${option('chestnut','Chestnut',subject.hairTone)}${option('light','Light',subject.hairTone)}</select></label><p class="small">The female character has long tied-back hair. Turn hair off to study the head shape.</p></div></details>
  </section>`;}
function recipeOptions(lesson) {
  // A lesson can override a base recipe, including which lights start on.
  const choices = presets.map(p=>option(p.id,`${p.name} · ${activeCount(p)} light${activeCount(p)===1?'':'s'}`,lesson ? '' : currentPreset.id)).join('');
  if(!lesson)return choices;
  const start=applyKitToScene(experimentStart?.scene || scene,labKit());
  const active=start.lights.filter(l=>l.on).map(l=>l.id).join(' + ');
  const label=active ? 'Starts with '+active : 'Starts with flashes off';
  return `<option value="" disabled selected>Lesson ${numberOf(lesson)} · ${label}</option>${choices}`;
}
function labPage(){
  const lesson=lessonsById.get(activeLessonId);
  document.title=lesson?`Studio ${numberOf(lesson)} · ${lesson.title}`:'Light lab · '+siteTitle;
  comparisonMode=resumeKitComparison(comparisonMode,selected,labKit());
  const retainedPortrait=$('#portrait');
  disposePortraits({except:retainedPortrait});
  const subject=subjectSettings();
  main.innerHTML=`${labLessonGuide()}
  ${pinnedKit?'<p class="small kit-warning">This experiment keeps its original kit. New lessons use the kit saved in the other tab.</p>':''}
  ${recalled?`<div class="import-report" role="status">Using this setup’s kit and preview in this tab. A fresh reference uses your defaults.
    ${JSON.stringify(recalled.kit)!==JSON.stringify(saved.kit)?'<button type="button" class="quiet" data-action="adopt-kit">Make this my kit</button>':''}</div>`:''}
  <details class="studio-settings" ${lesson?'':'open'}><summary>Model, pose, framing &amp; setup</summary>
  <div class="page-intro lab-intro">${lesson?'': '<div><h1>Light lab</h1><p>Choose your subject, place a light, and read the shadow.</p></div>'}<div class="actions">${activeLessonId?'':'<button data-action="save-setup" class="quiet">Save setup</button>'}<button data-action="export-scene" class="quiet">Export setup</button><button class="quiet" data-action="preview-sheet" aria-haspopup="dialog">Print lighting plan</button><a class="button quiet" href="#journal" aria-label="Import setup from Field notes">Import</a></div></div>
  <div class="lab-toolbar"><label>${lesson?'Starting setup':'Reference recipe'}<select id="preset-select">${recipeOptions(lesson)}</select></label>${lesson?'':'<button data-action="reset" class="quiet">Reset starting setup</button>'}<a class="button quiet" href="#equipment">${labKit().useCustom?'Edit my kit':'Use your own lights'}</a></div>
  ${subjectControls(subject)}<p class="small" id="seated-guide" ${isSeated(subject.pose)?'':'hidden'}>Use Upper body to see the hands and stool. Sitting lowers the model 26 cm. Subject aim follows the lean too. Stands stay fixed. Automatic framing follows the sitter. For a manually placed camera, use Reset camera to selected framing.</p></details>
  <dialog id="sheet-preview" aria-label="Lighting plan preview">
    <form method="dialog"><button class="quiet">Close</button><button type="button" class="primary" data-action="print-sheet">Print this plan</button></form>
    <p class="small">Preview of the current comparison. Personal notes, photos and equipment names are omitted.</p>
    <div data-sheet></div>
  </dialog>
  <div class="workspace-view-switch" role="group" aria-label="Workspace view"><button data-action="workspace-view" data-view="portrait" aria-pressed="${mobileView==='portrait'}">Portrait</button><button data-action="workspace-view" data-view="studio" aria-pressed="${mobileView==='studio'}">Studio placement</button></div>
  <div class="lab-workspace" data-mobile-view="${mobileView}"><div class="lab-visuals"><div class="lab-stage">
    <section class="preview-pane"><div class="pane-head"><span>Portrait study</span><span id="render-status">Rendering</span></div><div data-unlit hidden class="small kit-warning">No light reaches the sitter. <button type="button" data-action="light-room">Add a window</button> <a href="#lesson/window-light-portrait">Try window light</a></div><div class="live-study"><div class="live-canvas"><canvas id="portrait" class="portrait-canvas" width="480" height="600" aria-label="Interactive portrait with a detailed human model" aria-busy="true"></canvas><span class="portrait-quality" data-portrait-quality hidden></span><div class="portrait-loader" data-portrait-loader><strong>Opening the studio</strong><progress aria-label="Portrait loading stage" max="1"></progress><span data-loading-stage>Checking model…</span><span class="loading-hint">You can adjust lights now. The first portrait will sharpen as it renders.</span></div></div><div class="live-actions"><strong data-live-label></strong><span data-live-label></span><span data-live-label></span><span data-live-label></span><button type="button" class="quiet" data-action="live-frames">Keep frame</button><button type="button" class="quiet" data-action="manage-frames" hidden>Replace or clear</button><button type="button" class="quiet" data-action="live-expand" aria-expanded="false">Enlarge</button></div></div><p data-shadow-tip hidden class="small">Judging finger shadows? For smoother software shadows choose Balanced under Advanced rendering.</p><div id="comparison-bar" class="comparison-bar">${comparisonControls()}</div><div class="portrait-render-status"><span data-portrait-status role="status">Loading detailed portrait…</span><button type="button" class="quiet save-portrait" data-action="save-portrait" aria-describedby="render-status">Save portrait PNG</button><button type="button" class="quiet keep-frame" data-action="keep-frame">Keep frame</button><button type="button" class="quiet refine-grain" data-action="refine-grain"></button></div>${keptFramePanel(esc)}<details class="renderer-options"><summary>Advanced rendering <span>Quality &amp; speed</span></summary><div id="render-fields">${renderFields()}</div><p class="small" data-renderer-reason hidden></p><button type="button" class="quiet" data-action="retry-gpu" hidden>Retry GPU preview</button> <span class="small" role="status" data-gpu-retry-status></span></details>
    <div class="camera-controls" aria-label="Exposure settings"><label>Aperture<select data-camera="aperture">${[1.8,2.8,4,5.6,8,11].map(v=>option(v,`f/${v}`,scene.camera.aperture)).join('')}</select></label><label>ISO<select data-camera="iso">${[100,200,400,800].map(v=>option(v,v,scene.camera.iso)).join('')}</select></label><label>Shutter<select data-camera="shutter">${[30,60,80,125,160,200].map(v=>option(v,`1/${v} s`,scene.camera.shutter)).join('')}</select></label></div></section>
    <section class="plan-pane"><div class="pane-head"><span>Studio placement</span><span id="plan-mode-label">Top view</span><label class="plan-zoom">Plan zoom<select id="plan-zoom" data-plan="zoom" title="Magnify the diagram without changing the portrait"><option value="1">Fit room</option><option value="1.25">125%</option><option value="1.5">150%</option><option value="2">200%</option></select></label><button type="button" class="quiet" data-action="expand-plan" aria-haspopup="dialog" aria-controls="plan-dialog">Expand view</button></div><div class="plan-tools"><div class="plan-view-tabs" role="group" aria-label="Studio view"><button data-action="plan-view" data-mode="top">Top view</button><button data-action="plan-view" data-mode="3d">3D view</button></div><button class="quiet" data-action="camera-settings">Move camera</button><div id="orbit-controls" class="orbit-controls" hidden><label for="plan-yaw">Rotation <output id="plan-yaw-value" aria-hidden="true"></output><input id="plan-yaw" aria-label="Studio rotation" type="range" min="-180" max="180" step="1" data-plan="yaw" value="${planView.yaw}"></label><label for="plan-pitch">Elevation <output id="plan-pitch-value" aria-hidden="true"></output><input id="plan-pitch" aria-label="Studio elevation" type="range" min="10" max="80" step="1" data-plan="pitch" value="${planView.pitch}"></label><button class="quiet" data-action="reset-view">Reset view</button></div></div><canvas id="plan" class="plan-canvas" width="480" height="600" aria-label="Studio placement plan"></canvas><div id="plan-help" class="pane-foot"></div></section><dialog id="plan-dialog" aria-label="Expanded studio placement"></dialog>
  </div><details id="studio-fit" hidden></details><div id="source-summary" class="source-summary"></div><details class="posing-guide"><summary>Pose &amp; framing guidance</summary><p class="pose-note"><span id="pose-note">${esc((poseStudies[subject.pose]||poseStudies.neutral).cue)}</span> <a href="#lesson/posing-and-light">Study posing and light</a>.</p><p class="small">Framing presets reset the camera position and lens. Two rigged MakeHuman study characters; individual faces and bodies vary. Check hair highlights and body contours in a test photograph.</p></details></div>
  <aside class="lab-inspector" aria-label="Studio controls"><div class="inspector-tabs" role="tablist" aria-label="Edit your setup">${[['lights','Lights'],['camera','Camera'],['room','Room & windows'],['backdrop','Backdrop']].map(([id,label])=>`<button id="tab-${id}" role="tab" data-action="inspector-tab" data-tab="${id}" aria-selected="${inspectorTab===id}" aria-controls="inspector-panel" tabindex="${inspectorTab===id?'0':'-1'}">${label}</button>`).join('')}</div><div id="inspector-panel" role="tabpanel" tabindex="0" aria-labelledby="tab-${inspectorTab}"><section id="light-controls" class="lab-controls" aria-label="Light controls">${lightControls()}</section><div id="my-studio" hidden></div><section id="studio-controls" class="studio-controls-panel"></section><section id="ambient-controls" class="ambient-controls"><label class="control-field">Room ambient fill<input type="range" min="0" max=".25" step=".005" value="${esc(scene.ambient||0)}" data-scene="ambient" aria-label="Room ambient fill"></label><p class="small">Broad continuous fill. Shutter speed changes it along with daylight.</p></section><section id="backdrop-controls" class="backdrop-controls"><h3>Your backdrop</h3><div class="control-pair"><label class="control-field">Material<select id="backdrop-select" data-backdrop="preset">${option('custom','Preset / custom tone',scene.backdropPreset||'custom')}${Object.entries(BACKDROPS).map(([id,b])=>option(id,b.label,scene.backdropPreset||'custom')).join('')}</select></label><label class="control-field">Reflectance <output id="background-value" aria-hidden="true">${Math.round(Number(scene.background??.18)*100)}%</output><input type="range" min=".01" max=".9" step=".005" value="${esc(scene.background??.18)}" data-scene="background" aria-label="Backdrop reflectance"></label></div><p class="small">Light controls how bright a backdrop appears. Texture is an illustrative material, not a photograph or a calibrated fabric sample.</p></section></div></aside></div>
  <div class="lab-study-notes"><section class="lab-info">${lesson?`<details class="base-recipe"><summary>Base recipe · ${esc(currentPreset.name)}</summary><p class="small">This is the general recipe. Follow the exercise steps above for this lesson’s starting lights and settings.</p>`:''}${labKit().useCustom?'<p class="small">The recipe below describes the example kit. Your assigned lights replace its units in the lab; modifier fit and triggering need your own check.</p>':''}<h3>${esc(currentPreset.name)}</h3><p>${esc(currentPreset.description)}</p><p>${esc(currentPreset.why)}</p><ol>${(currentPreset.steps||[]).map(v=>`<li>${esc(v)}</li>`).join('')}</ol>${lesson?'</details>':''}<p class="small" id="accessory-note"></p></section><p class="model-note">Normal-sync flash and diffuse window daylight. Shutter changes continuous light; aperture and ISO change all light. The GPU preview refines area shadows and approximate room reflections. The software preview uses the same detailed models with direct light and sampled shadows. The perspective camera uses a full-frame crop. Materials and exposure are educational approximations; direct sun, measured skin optics, clipping, depth of field and HSS are not simulated. <a href="#about">Understand the model</a></p></div>`;
  $('#hair-summary').textContent=subject.hair==='none'?'Hair off':subject.hairTone[0].toUpperCase()+subject.hairTone.slice(1);
  if(retainedPortrait)$('#portrait').replaceWith(retainedPortrait);
  mountKeptFrames($('.preview-pane'), options => capturePortraitFrame($('#portrait'),options), () => {
    const subject = subjectSettings();
    const pose = Object.hasOwn(poseStudies, subject.pose) ? poseStudies[subject.pose] : poseStudies.neutral;
    return keptFrameMetadata({
      lessonTitle:lessonsById.get(activeLessonId)?.title, presetTitle:currentPreset.name,
      scene:{...kitScene(),subject}, selected, comparisonMode, poseLabel:pose.label,
      draft:$('#portrait').dataset.renderDraft==='true',
      formLabel:subject.form === 'feminine' ? 'Female model' : 'Male model',
      viewLabel:$('#portrait-view').selectedOptions[0]?.textContent
    });
  });
  gpuRetryObserver.disconnect();
  gpuRetryObserver.observe($('.preview-pane'), {subtree:true, childList:true, attributes:true, attributeFilter:['data-gpu-retry']});
  updateGpuRetryControl();
  const dialog=$('#plan-dialog');
  dialog.addEventListener('close',()=>{
    if(!dialog.isConnected)return;
    const pane=dialog.querySelector('.plan-pane');
    if(!pane)return;
    dialog.before(pane);
    if(matchMedia('(max-width:1100px)').matches&&mobileView!=='studio')selectWorkspace('studio');
    const toggle=pane.querySelector('[data-action="expand-plan"]');
    toggle.textContent='Expand view';
    const target=dialog.returnValue==='camera'?$('#tab-camera'):toggle;
    target.focus({preventScroll:true});
    plan?.redraw();
  });
  mountProfiles($('#my-studio'),{store:studios,active:studioProfile,getScene:()=>scene,esc,notice:toast,apply:profile=>{
    useStudio(profile);
    experimentStart={scene:clone(scene),focus:selected,addition:false};
    inspectorTab='room';plan?.destroy();plan=null;labPage();
    const summary=$('#my-studio summary');summary?.focus({preventScroll:true});
    return profile?fitChecks(scene,profile,kitScene()).length:0;
  }});
  const returnId=location.hash.match(/^#lab\/my-studio\/(0[1-9]|1[0-9]|20)$/)?.[1];
  if(returnId){
    const link=document.createElement('a');
    link.href='#challenges/'+returnId;
    link.className='return-to-match';
    link.textContent='← Return to portrait '+returnId;
    $('#my-studio').prepend(link);
  }
  $('#studio-fit').onclick=e=>{
    if(!e.target.closest('[data-edit-profile]'))return;
    selectInspector('room');$('#my-studio details').open=true;$('#my-studio summary').focus();
  };
  plan=attachPlan($('#plan'),{getState:()=>({...displayScene(),studioProfile}),getSelected:()=>selected,getCameraSelected:()=>cameraSelected,onSelectCamera:()=>{cameraSelected=true;selectInspector('camera');plan?.redraw();},onMoveCamera:pos=>{const c=getCameraPose(scene);scene.camera={...scene.camera,position:[pos.x,pos.y,Number.isFinite(pos.z)?pos.z:c.position[2]],target:c.target,focalLength:c.focalLength};cameraSelected=true;requestDraw({controls:'camera'});},getView:()=>planView,onViewChange:v=>{planView=v;updatePlanUI();},onSelect:id=>{selected=id;cameraSelected=false;comparisonMode='';selectInspector('lights');refreshControls();requestDraw();},onMove:(id,pos)=>{const l=scene.lights.find(v=>v.id===id);Object.assign(l,pos);selected=id;cameraSelected=false;requestDraw({controls:'lights'});}});
  studioEditor?.destroy();studioEditor=mountStudioControls($('#studio-controls'),{getState:()=>scene,onChange:(next,change={})=>{scene=next;if(change.kind==='window')comparisonMode='';if(change.kind==='camera')cameraSelected=true;refreshControls();requestDraw();},onNotice:toast});$('#preset-select').addEventListener('change',e=>loadPreset(e.target.value));selectInspector(inspectorTab);updatePlanUI();requestDraw();
}
function selectInspector(tab,{focus=false}={}){
  if(!['lights','camera','room','backdrop'].includes(tab)||!$('#inspector-panel'))return;inspectorTab=tab;
  document.querySelectorAll('[data-action="inspector-tab"]').forEach(b=>{const active=b.dataset.tab===tab;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;if(active&&focus)b.focus();});
  $('#inspector-panel').setAttribute('aria-labelledby','tab-'+tab);
  $('#my-studio').hidden=tab!=='room';$('#light-controls').hidden=tab!=='lights';$('#studio-controls').hidden=!['camera','room'].includes(tab);$('#studio-controls').dataset.mode=tab;
  $('#ambient-controls').hidden=tab!=='room';$('#backdrop-controls').hidden=tab!=='backdrop';
  for(const section of $('#studio-controls').querySelectorAll('.studio-section'))if((tab==='camera'&&section.dataset.studioSection==='camera')||(tab==='room'&&section.dataset.studioSection!=='camera'))section.open=true;
}
function selectWorkspace(view){mobileView=view;$('.lab-workspace').dataset.mobileView=view;document.querySelectorAll('[data-action="workspace-view"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));plan?.redraw();requestDraw();}
function updatePlanUI(){
  if(!$('#plan-mode-label'))return;
  const is3d=planView.mode==='3d';$('#plan-mode-label').textContent=is3d?'3D placement':'Top view';
  $('#orbit-controls').hidden=!is3d;
  $('#plan-zoom').value=String(planView.zoom||1);
  document.querySelectorAll('[data-action="plan-view"]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.mode===planView.mode));b.classList.toggle('active',b.dataset.mode===planView.mode);});
  for(const key of ['yaw','pitch']){$(`#plan-${key}`).value=planView[key];$(`#plan-${key}-value`).textContent=Math.round(planView[key])+'°';}
  $('#plan-help').textContent=is3d?'Drag a light or camera to move it across the floor. Drag its Height handle up or down to raise or lower it. Shift-drag also changes height. Drag empty space to orbit the room.':'Drag a light or camera on the floor. Select a source to edit it. Camera controls change the photograph; Room & windows edits the space.';
  plan?.redraw();
}
function refreshControls(){
  const controls=$('#light-controls');
  if(controls){
    const focus=controls.contains(document.activeElement) ? document.activeElement.dataset.control : '';
    controls.innerHTML=lightControls();
    if(focus)controls.querySelector(`[data-control="${focus}"]`)?.focus({preventScroll:true});
  }
  const bar = $('#comparison-bar');
  if(bar){
    const focusedMode = bar.contains(document.activeElement) ? document.activeElement.dataset.mode : undefined;
    const markup=comparisonControls();
    if(bar.lastMarkup===markup){plan?.redraw();return;}
    bar.lastMarkup=markup;
    bar.innerHTML=markup;
    if(focusedMode !== undefined){
      const button = bar.querySelector(`[data-mode="${focusedMode}"]:enabled`) || bar.querySelector('[data-mode=""]');
      button.focus({preventScroll:true});
    }
  }
  plan?.redraw();
}
function selectLight(id){
  cameraSelected = false;
  selected = id;
  comparisonMode = '';
  refreshControls();
  requestDraw();
}
function findLabControl(target, source){
  const exposureControl = target==='aperture'||target==='shutter';
  const cameraControl = target === 'cameraDirection';
  const roomControl = target === 'backdropY';
  const poseControl = target === 'pose';
  if (!exposureControl && !cameraControl && !roomControl && !poseControl && selected !== source) selectLight(source);
  if(target === 'solo' || target === 'without'){
    if (mobileView !== 'portrait') selectWorkspace('portrait');
    const button = document.querySelector(`#comparison-bar [data-mode="${target}"]:enabled`) || $('#comparison-bar [data-mode=""]');
    $('.preview-pane').scrollIntoView({block:'start'});
    button.focus({preventScroll:true});
    button.scrollIntoView({block:'nearest'});
    return;
  }
  let field;
  if (exposureControl) {
    if(mobileView!=='portrait')selectWorkspace('portrait');
    field = $(`[data-camera="${target}"]`);
  } else if (poseControl) {
    $('.studio-settings').open=true;
    field = $('#subject-pose');
  } else if (cameraControl) {
    cameraSelected = true;
    selectInspector('camera');
    plan?.redraw();
    field = $('[data-studio-scope="camera"][data-studio-key="azimuth"]');
  } else if (roomControl) {
    selectInspector('room');
    field = $('[data-studio-scope="room"][data-studio-key="backdropY"]');
  } else {
    selectInspector('lights');
    field = $(`#light-controls [data-control="${target}"]`);
    if (target === 'size' && !field) field = $('#light-controls [data-control="modifier"]');
  }
  if(field){
    if(!poseControl&&matchMedia('(max-width:720px)').matches){
      if(mobileView!=='portrait')selectWorkspace('portrait');
      const expand=$('[data-action="live-expand"]');
      if(expand?.getAttribute('aria-expanded')==='true')expand.click();
    }
    field.focus({preventScroll:true});
    field.scrollIntoView({block:'center'});
  }
}
// A renderer can replace the canvas when it changes engines.
const gpuRetryObserver = new MutationObserver(changes => {
  if (changes.some(change => change.target.id === 'portrait' || change.target.classList?.contains('live-canvas'))) updateGpuRetryControl();
});
function updateGpuRetryControl() {
  const canvas = $('#portrait'), button = $('[data-action="retry-gpu"]');
  if (!button || !canvas) return;
  const state = effectiveEngine() === 'auto' ? canvas.dataset.gpuRetry : 'unavailable';
  const pending = state === 'pending';
  const hidden = !pending && state !== 'available';
  const newlyAvailable = button.hidden && state === 'available';
  if (hidden && document.activeElement === button) $('#preview-engine').focus();
  button.hidden = hidden;
  const feedback = $('[data-gpu-retry-status]');
  const wasPending = button.getAttribute('aria-disabled') === 'true';
  if (pending !== wasPending) {
    button.setAttribute('aria-disabled', String(pending));
    if (pending) feedback.textContent = 'Retrying GPU preview…';
    else if (effectiveEngine() !== 'auto') feedback.textContent = '';
    else if (canvas.dataset.renderer === 'gpu') feedback.textContent = 'GPU preview is ready.';
    else feedback.textContent = 'Software preview is still active.';
  } else if (effectiveEngine() !== 'auto' || newlyAvailable) {
    if (feedback.textContent) feedback.textContent = '';
  }
}
function updateRefineGrainButton() {
  const button = $('[data-action="refine-grain"]');
  const current = renderSettings.targetSamples;
  const next = nextGpuSampleTarget(current);
  button.setAttribute('aria-disabled', String(next === current));
  button.textContent = next === current ? `Maximum · ${current} samples` : `Refine grain to ${next} samples`;
}

function requestDraw({controls}={}){const portrait=$('#portrait');if(portrait)portrait.dataset.drawPending='true';if(controls)pendingControlRefresh=controls;cancelAnimationFrame(drawFrame);drawFrame=requestAnimationFrame(()=>{
  const c=$('#portrait');if(!c)return;updateRefineGrainButton();if(pendingControlRefresh==='lights')refreshControls();else if(pendingControlRefresh==='camera')studioEditor?.redraw();pendingControlRefresh=null;const shown=displayScene();$('#render-status').textContent=comparisonMode==='without'?`Without ${selected}`:comparisonMode==='solo'?`${selected} only`:sourceCounts(shown);
  const dark=$('[data-unlit]');
  dark.hidden=Boolean(comparisonMode||activeCount(shown)||shown.ambient>0||shown.windows?.some(w=>w.enabled));
  if(!dark.hidden)$('button',dark).textContent=shown.windows?.length?'Turn on a window':'Add a window';
  renderPortrait(c,shown,{engine:effectiveEngine()});plan?.redraw();
  showDimensions($('#my-studio'),scene);
  showFit($('#studio-fit'),scene,kitScene(),studioProfile,studioNotes,esc);
  const enabled=new Set(kitScene().lights.filter(l=>l.on).map(l=>l.id));
  $('#source-summary').innerHTML=shown.lights.map(l=>`<span class="${l.on?'':'off'}"><i class="source-dot" style="background:${lightColors[l.id]}"></i>${l.id} · ${esc(l.role||l.name)} ${l.on?'':enabled.has(l.id)?'(excluded from preview)':'(off)'}</span>`).join('');
  const current=currentLight(),wallY=normalizeRoom(scene.room).backdropY;
  const guide=$('[data-distance-guide]');
  if(guide)guide.textContent=lightMeasurement(current,wallY);
  const quick=quickReadout(kitScene().lights.find(light=>light.id===current.id),wallY,comparisonMode);
  document.querySelectorAll('[data-live-label]').forEach((node,i)=>{if(node.textContent!==quick[i])node.textContent=quick[i];});
  const hint=$('[data-shadow-tip]');
  if(hint)hint.hidden=!(subjectSettings().pose==='hair-tuck'&&renderSettings.preset==='fast');
  const fit = $('[data-modifier-fit]');
  if (fit) {
    const text = labKit().useCustom ? kitModifierName(current,labKit()) : modifierFit(current);
    if (fit.textContent !== text) fit.textContent = text;
    fit.hidden = !text;
  }
  $('#accessory-note').textContent = labKit().useCustom
    ? 'Your kit supplies the light names and available sources. Check supports, triggering and accessory compatibility yourself; equipment ratings do not calibrate the EV model.'
    : accessoryAdvice(scene.lights);
});}
function openLab(){
  if(location.hash==='#lab'||(activeLessonId&&location.hash==='#lab/'+activeLessonId)){plan?.destroy();plan=null;labPage();}else location.hash='lab';
}
function lessonInspector(id) {
  if (id === 'camera-perspective' || lessonsById.get(id)?.labShortcut === 'cameraDirection') return 'camera';
  return ['window-flash-balance','low-key'].includes(id) ? 'room' : 'lights';
}
function loadPreset(id,focus='A',study={}){
  if(preparePreset(id,focus,study))openLab();
}
function prepareLessonReference(lesson){
  const focus=progressiveLessonPlan(scene,lesson.id)?.slot||lesson.labFocus||'A';
  return preparePreset(lesson.presetId,focus,lessonStudy(lesson.id));
}
function preparePreset(id,focus,study,temporary=false){
  const p=presets.find(x=>x.id===id);if(!p)return;
  const previousSubject=recalled?.subject ?? subjectSettings();
  if(recalled){
    renderSettings=recalled.render;
    previewEngine=recalled.engine;
    recalled=null;
  }
  pinnedKit=null;
  workshopKit=temporary?defaultKit():null;
  currentPreset=p;activeLessonId=study.lessonId||'';
  scene=createReferenceScene(p,lessons.find(lesson=>lesson.id===activeLessonId));
  scene.lights=scene.lights.map(light=>referenceLight(light,labKit()));
  mobileView='portrait';
  scene.subject={...scene.subject,form:previousSubject.form,hair:previousSubject.hair,hairTone:previousSubject.hairTone};
  if(study.view)scene.view=study.view;if(study.form)scene.subject={...subjectSettings(),form:study.form,hairTone:study.form===previousSubject.form?previousSubject.hairTone:preview.tones[study.form]};if(study.pose)scene.subject={...subjectSettings(),pose:study.pose};
  if(activeLessonId==='cinematic-portrait'){
    // Match the homepage render when loading the cinematic reference.
    scene.subject={...scene.subject,hair:'sculpted',hairTone:'light'};
  }
  if(activeLessonId)inspectorTab=lessonInspector(activeLessonId);
  useStudio(temporary?null:defaultStudio());
  selected=focus;cameraSelected=false;comparisonMode='';experimentStart={scene:clone(scene),focus,addition:false};return true;
}
function extendStudy(lessonId){
  if(activeLessonId===lessonId){openLab();return;}
  const result=addProgressiveLessonSource(scene,lessonId,{kit:labKit()});
  if(!result.available){toast(result.reason||'Open a matching lesson baseline first.');return;}
  scene=result.scene;
  if(studioProfile){
    // Preserve the learner's previous positions, ambient light and camera.
    // Only the newly introduced source needs to be fitted.
    const fit=adaptStudio(scene,{...studioProfile,room:normalizeRoom(scene.room)});
    scene.lights=scene.lights.map(l=>l.id===result.slot?fit.scene.lights.find(v=>v.id===l.id):l);
    studioNotes.push(...fit.notes.filter(note=>note.startsWith(result.slot+' moved')));
  }
  currentPreset=presets.find(preset=>preset.id===result.presetId);activeLessonId=lessonId;
  selected=result.slot;cameraSelected=false;comparisonMode='';inspectorTab='lights';
  experimentStart={scene:clone(scene),focus:result.slot,addition:true};openLab();
}
function resetExperiment(){
  if(experimentStart){if(activeLessonId)inspectorTab=lessonInspector(activeLessonId);scene=clone(experimentStart.scene);selected=experimentStart.focus;cameraSelected=false;comparisonMode='';openLab();}
  else {const lesson=lessons.find(l=>l.id===activeLessonId);loadPreset(currentPreset.id,lesson?.labFocus||'A',lessonStudy(activeLessonId));}
}

function equipmentPage(origin){
  const fromLesson=lessonsById.get(origin.split('#lesson/')[1]);
  main.innerHTML=`<div class="page-intro"><div><div class="eyebrow">Know your instruments</div><h1>Your lights.<br>Flexible roles.</h1><p>Start with the example gear or bring your own. Give each light a role, match your modifiers and save your kit in this browser.</p></div></div><section id="kit-editor"></section><section class="section-head"><div><div class="eyebrow">Course reference</div><h2>The example kit</h2><p>These verified specifications describe the original four flashes. Your inventory above is separate.</p></div></section><div class="gear-grid">${equipment.map(e=>`<article class="gear-card"><div class="eyebrow">${esc(e.type)}</div><h2 style="font-size:1.65rem">${esc(e.name)}</h2><dl>${[['Output',e.output],['Zoom',e.zoom],['Recycle',e.recycle],['Power range',e.range],['Control',e.control]].map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl><h3>Useful strengths</h3><ul>${e.strengths.map(s=>`<li>${esc(s)}</li>`).join('')}</ul><p class="small">${e.limits.map(esc).join(' ')}</p>${sourceLinks(e.sources)}</article>`).join('')}</div><section class="section-head"><div><div class="eyebrow">A fair comparison</div><h2 id="equipment/guide-numbers" tabindex="-1">Nikon and Sigma guide numbers</h2><p>Manufacturer guide numbers at ISO 100, in metres. Nikon uses FX standard illumination; both flashes are bare at full output.</p></div></section><div class="table-wrap"><table aria-labelledby="equipment/guide-numbers"><thead><tr><th>Zoom coverage</th><th>Nikon SB-5000</th><th>Sigma EF-530</th><th>Rated exposure difference</th></tr></thead><tbody>${comparison.map(r=>{const stops=2*Math.log2(r.nikon/r.sigma);return `<tr><td>${r.zoom} mm</td><td>GN ${r.nikon}</td><td>GN ${r.sigma}</td><td>${stops>=0?'Nikon':'Sigma'} +${Math.abs(stops).toFixed(2)} stop</td></tr>`;}).join('')}</tbody></table></div><p>These ratings are not a measured comparison through your softboxes. The Nikon’s faster quoted recycling and wider zoom range are clearer advantages than a blanket claim of greater power.</p><p><a class="button quiet" href="#lesson/know-your-lights">Try the output comparison</a></p><div class="note-grid">${technicalNotes.map(n=>`<section class="note-block"><h3>${esc(n.title)}</h3><p>${esc(n.text)}</p></section>`).join('')}</div>`;kitEditor=mountKitEditor($('#kit-editor'),{getKit:()=>{syncNotebook();return saved.kit;},onChange:kit=>{
  const old=saved.kit,priorLabKit=labKit();
  saved.kit=normalizeKit(kit);
  if(!persist()){saved.kit=old;throw new Error('Kit could not be saved. Keep this editor open and try again.');}
  if(recalled||workshopKit)return;
  pinnedKit=null;
  // Keep manual edits. Update a reference diameter only if the learner has left it alone.
  const ref=createReferenceScene(currentPreset,lessonsById.get(activeLessonId));
  for(const l of scene.lights){
    const original=ref.lights.find(r=>r.id===l.id);
    if(original?.modifier!=='softbox')continue;
    const previous=referenceLight(original,priorLabKit).size;
    const start=experimentStart?.scene.lights.find(r=>r.id===l.id);
    const next=referenceLight(original,saved.kit).size;
    if(start?.modifier==='softbox'&&start.size===previous)start.size=next;
    if(l.modifier==='softbox'&&l.size===previous)l.size=next;
  }
},onNotice:toast,returnLesson:fromLesson});}
function importReport(){return lastImportResult?`<section class="import-report" aria-label="Import result"><h2>Import complete</h2>${lastImportResult.notices.map(message=>`<p>${esc(message)}</p>`).join('')}${lastImportResult.importedKit?'<button data-action="export-imported-kit" class="quiet">Export imported kit</button>':''}<p class="small">Export your notebook to keep a backup of the merged work.</p></section>`:'';}
function setupUndoNotice() {
  const last = removedSetups.at(-1);
  if (!last) return '';
  return `<div class="setup-undo"><span>Removed “${esc(last.setup?.name ?? "Unavailable setup")}”.</span>
    <button type="button" class="quiet" data-action="undo-remove-setup">Undo removal</button></div>`;
}

function removeSavedSetup(index) {
  if (!Number.isInteger(index) || index < 0 || index >= saved.setups.length) return;
  const [setup] = saved.setups.splice(index, 1);
  if (!persist()) {
    saved.setups.splice(index, 0, setup);
    return;
  }
  removedSetups.push({setup, index});
  journalPage();
  $('[data-action="undo-remove-setup"]').focus();
  toast(`Removed “${setup?.name ?? "Unavailable setup"}”. Undo is available in Saved setups.`);
}

function undoSetupRemoval() {
  const last = removedSetups.at(-1);
  if (!last) return;
  const index = Math.min(last.index, saved.setups.length);
  saved.setups.splice(index, 0, last.setup);
  if (!persist()) {
    saved.setups.splice(index, 1);
    return;
  }
  removedSetups.pop();
  journalPage();
  $(`[data-index="${index}"]`)?.focus();
  toast(`Restored “${last.setup?.name ?? "Unavailable setup"}”.`);
}

function savedSetupCard(setup, index) {
  try{setup=readStandaloneSetup(setup,lessonsById);}
  catch{return `<article class="saved-setup"><h3>Unavailable setup · ${index+1}</h3><p>This entry could not be opened. Download the original before removing it.</p>
    <button data-action="recover-record" data-index="${index}">Download original entry</button>
    <button class="quiet" data-action="delete-setup" data-index="${index}">Remove setup</button></article>`;}
  const study = normalizeSetupStudy(setup.study, lessonsById);
  const count = sourceCounts(applyKitToScene(setup.scene, setup.kit || defaultKit()));
  return `<article class="saved-setup"><h3>${esc(setup?.name ?? "Unavailable setup")}</h3>
    ${study ? `<p>${esc(lessonsById.get(study.lessonId).title)}</p>` : ''}
    <p>${count} · ${esc(setup.date)}</p>
    <div class="actions"><button data-action="open-setup" data-index="${index}">Open in lab</button>
    <button data-action="delete-setup" data-index="${index}" class="quiet">Remove setup</button></div></article>`;
}
function openSavedSetup(setup) {
  const study = normalizeSetupStudy(setup.study, lessonsById);
  currentPreset = presets.find(preset => preset.id === setup.presetId) || presets[0];
  const defaults=recalled ?? {subject:subjectSettings(),render:renderSettings,engine:previewEngine};
  workshopKit=null;pinnedKit=null;
  recalled={...defaults,kit:normalizeKit(setup.kit ?? saved.kit)};
  scene = clone(setup.scene);useStudio(null);
  mobileView='portrait';
  activeLessonId = study?.lessonId || '';
  experimentStart = study ? clone(study.start) : {scene:clone(scene), focus:'A', addition:false};
  selected = study?.selected || 'A';
  comparisonMode = '';
  cameraSelected = false;
  if (study) inspectorTab = lessonInspector(study.lessonId);
  renderSettings = scene.render ? normalizeRenderSettings(scene.render) : defaults.render;
  previewEngine=defaults.engine;
  openLab();
}
function journalPage(){main.innerHTML=`<div class="page-intro"><div><div class="eyebrow">Your field notes</div><h1>Keep the discoveries.</h1><p>The most useful lesson is the one you can reproduce. Export your notes, lesson progress, equipment kit and saved setups to take them to another device. Named studios and challenge scores stay in this browser.</p></div><div class="actions"><button data-action="export-notes">Export notebook</button><button data-action="import-notes" class="quiet">Import notebook / setup</button><input id="notebook-file" type="file" accept="application/json" hidden></div></div>${importReport()}<div class="journal-layout"><section><h2>Observations</h2>${lessons.filter(l=>typeof saved.notes[l.id]==='string' && saved.notes[l.id].trim()).map(l=>`<article class="journal-entry"><h3>${esc(l.title)}</h3><p>${esc(saved.notes[l.id])}</p><a class="button quiet" href="#lesson/${l.id}">Continue this lesson</a></article>`).join('')||'<p class="empty">No observations yet. Each lesson has a place to record your experiment and what you learned.</p>'}</section><section><h2>Saved setups</h2>${setupUndoNotice()}${saved.setups.map(savedSetupCard).join('')||'<p class="empty">Save a configuration from the light lab to revisit it here.</p>'}</section></div>`;$('#notebook-file').addEventListener('change',importNotebook);}
function readingPage(id, restore) {
  const options = { lessonId: id, restore };
  if (readingRoom) return readingRoom.renderReadingRoom(main, options);

  const route = location.hash;
  main.innerHTML = '<p class="page-intro" role="status">Loading the reading map…</p>';
  const status = main.firstElementChild;
  const stillHere = () => status.isConnected && location.hash === route;
  import('./reading-room.js?v=1.0.4').then(module => {
    readingRoom = module;
    if (stillHere()) module.renderReadingRoom(main, options);
  }, () => {
    if (!stillHere()) return;
    status.textContent = 'The reading map could not load. ';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'quiet';
    retry.textContent = 'Reload the reading map';
    retry.addEventListener('click', () => location.reload());
    status.append(retry);
  });
  return false;
}
function aboutPage(){const refs=new Map();lessons.forEach(l=>(l.references||[]).forEach(r=>refs.set(r.url,r)));equipment.forEach(e=>e.sources.forEach(r=>refs.set(r.url,r)));
  main.innerHTML=`<article class="about"><div class="eyebrow">About the workshop</div><h1>Learn the principle.<br>Verify the photograph.</h1><p><a class="course-browse-link" href="#about/story">Why Luca Pinello built this workshop →</a></p><p>This is an original learning journey built for an AD300Pro II, V100N, SB-5000, and Sigma EF-530 DG SUPER, with two softboxes and a shared accessory kit. The lessons combine established lighting principles with exercises tailored to that equipment.</p><h2>What the simulator models</h2><p>Light falls with distance, surfaces receive light according to their angle, and a larger area source creates broader shadow transitions. The detailed portrait renderer uses rigged male and female MakeHuman characters, optional hair, mesh geometry, and materials that respond to light. A progressive GPU path tracer refines area shadows and approximate room reflections; the first image is noisy and becomes cleaner while you hold the setup still. Browsers without WebGL use the same detailed characters in a software renderer with direct light and sampled shadows. A simplified compatibility mannequin appears only if the detailed assets cannot load. The clothed upper-body view shows torso contours; both study figures share a 1.25 m standing face mark and a 0.99 m seated mark so changing the model preserves the lighting setup. This is a teaching scale, not a life-size body calibration; adapt stand and camera heights to your real subject. Selectable poses turn the head or body and reposition arms to show changes in contour and cast shadows. Hair tones and procedural canvas or plaster textures demonstrate material differences; they are not measured optical models. Colored source contributions mix before display rendering.</p><p>Output is expressed as relative EV. One additional EV doubles the modeled source strength. Sources are normalized to an educational reference rather than derived from their watt-seconds or guide numbers. At the same EV, two labeled units have the same modeled strength; this is not a claim that the real flashes have equal output.</p><h2>Window light and room scale</h2><p>Windows are continuous rectangular area sources that emit diffuse light into the room. Position, size, tint and strength change their contribution; shutter speed changes it while normal-sync flash stays constant. Room geometry constrains placement and determines the visible walls and background. The GPU renderer includes approximate indirect wall reflections; the software renderer models direct light only. GPU window openings show a dark exterior; the software preview shows their emitted color. Neither draws an outdoor scene. Room ambient fill represents a broad ceiling source and follows shutter speed; it is an optional teaching approximation. It does not model weather, direct sunlight or calibrated daylight values. The current rendering mode is shown below the portrait.</p><h2>What needs a real test</h2><ul><li>Actual softbox transmission, zoom-head coverage, gel transmission, measured wall and skin reflectance, and flash-to-flash calibration.</li><li>Exact exposure or a measured key-to-fill ratio. The camera controls demonstrate exposure relationships, not a light-meter prediction.</li><li>Depth of field, motion blur, HSS output, flash duration, recycling, thermal limits, and optical-trigger reliability. The relevant lessons discuss these, but the preview does not simulate them.</li><li>Stand reach, stability, physical collisions, and exact accessory mounting. The lab allows experiments that may need supports or attachments beyond the preset kit.</li></ul><p>The studio view uses an orthographic 3D projection to show stand heights, room dimensions, windows, floor positions and aim. Drag equipment to change its floor position; use its Height handle to raise or lower it. Dragging empty space orbits the diagram without moving equipment. The portrait uses a separate perspective camera with a 36 × 24 mm full-frame sensor cropped to the displayed aspect ratio. Orbiting this diagram changes only the planning view. Move the camera itself with its floor handle or position controls to change the portrait’s perspective. Lens focal length changes framing; camera position changes perspective. Poses are authored skeletal starting points; individual anatomy, expression, joint movement and clothing folds need a real photograph. Hair highlights are illustrative: real strand scattering, transparency, skin response and camera clipping are not predicted.</p><h2>Learning approach</h2><p>Every added light should solve a visible problem. A one-light portrait can be complete. Progression to four lights teaches independent control, not a rule that more is better. Make one change, predict its effect, take a test photograph, and record what you observed.</p><h2>Privacy and portability</h2><p>The app is static and uses no account, analytics, or server database. Notes and progress are stored locally in this browser. Export the notebook to make a backup. The example equipment list contains no purchase records or personal email data. Your custom kit is stored locally and travels with notebook or kit exports. The source is prepared for GitHub Pages.</p><h2>Character assets and renderer</h2><p>The study characters are derived from MakeHuman/MPFB assets released under CC0. Hair and clothing are checked separately in the asset record. Rendering uses locally bundled Three.js, three-mesh-bvh, and three-gpu-pathtracer with their license notices. Anatomy, hair, skin and clothing remain approximations, with no claim to reproduce a particular real person.</p><p><a href="./assets/characters/manifest.json" target="_blank" rel="noopener">Character provenance</a> · <a href="./vendor/LICENSES.txt" target="_blank" rel="noopener">Renderer licenses</a></p><h2>Reading and source material</h2><p>The <a href="#reading">Reading room</a> lists review dates and describes what was checked for each source. This site does not reproduce their photographs or lesson text.</p>${sourceLinks([...refs.values()])}</article>`;
}
function printSourceList(readings) {
  if (!readings?.length) return '';
  return `<h3>Sources and reading</h3><ul class="sources">${readings.map(ref => `<li>
    <a href="${esc(ref.url)}">${esc(ref.label || ref.title)}</a>${(ref.pages || []).map(pages => `<span>${esc(pages)}</span>`).join('')}</li>`).join('')}</ul>`;
}

function printFieldRecord(record) {
  if (!record) return '';
  const headings = record.columns.map(label => `<th scope="col">${esc(label)}</th>`).join('');
  const rows = record.rows.map(([label, ...cells]) => `<tr><th scope="row">${esc(label)}</th>
    ${cells.map(value => `<td>${esc(value)}</td>`).join('')}</tr>`).join('');
  return `<table class="print-field-record"><caption>${esc(record.caption)}</caption>
    <thead><tr>${headings}</tr></thead><tbody>${rows}</tbody></table>`;
}

function printLessonSection(lesson, focused) {
  const exercise = `<h2>${esc(lesson.exercise.title)}</h2>
    <ol>${exerciseInstructions(lesson,saved.kit).map(step => `<li>${esc(adaptedStep(step,lesson))}</li>`).join('')}</ol>
    <p>Look for: ${esc(lesson.exercise.success)}</p>`;
  return `<section>
    <h1>${esc(lesson.title)}</h1><p>${esc(lesson.introduction)}</p>
    ${firstFrame(lesson,true)}
    ${comparisonFigure(lesson.comparison, esc, {print:true})}
    ${studyBrief(lesson)}
    ${lesson.sections.map(section => lessonSection(section, true)).join('')}
    ${focused ? `<div class="print-field-exercise">${exercise}</div>` : exercise}
    ${printFieldRecord(lesson.exercise.fieldRecord)}
    <div class="print-review">
      <h3>Check your understanding</h3>
      <p>${esc(lesson.quiz.question)}</p>
      ${quizPhotos(lesson.quiz, true)}
      <p><strong>${esc(lesson.quiz.options[lesson.quiz.answer])}</strong></p>
      <p>${esc(lesson.quiz.explanation)}</p>
      ${focused ? '' : sourceLinks(lesson.references)}
    </div>${focused ? `<div class="print-sources">${printSourceList(lesson.references)}</div>` : ''}
  </section>`;
}

const printReadingsReady = new WeakMap();
function preparePrintPacket(lesson) {
  const scope = lesson?.id || 'course';
  const existing = main.querySelector(':scope > .print-only');
  if (existing?.dataset.scope === scope) return existing;
  const node = document.createElement('div');
  node.className = lesson ? 'print-only print-lesson' : 'print-only';
  if (lesson) node.dataset.lessonId = lesson.id;
  node.dataset.scope = scope;
  node.innerHTML = lesson ? printLessonSection(lesson, true) : `<h1>Learning Studio Photography</h1>
    <p>One light at a time · original lessons and practical exercises</p>
    ${lessons.map(item => printLessonSection(item, false)).join('')}`;
  for (const image of node.querySelectorAll('img')) image.decoding = 'sync';
  if (existing) existing.replaceWith(node);
  else main.append(node);
  if (lesson) {
    const ready = import('./print-readings.js?v=1.0.4').then(({handoutReferences}) => {
      if (node.isConnected) node.querySelector('.print-sources').innerHTML = printSourceList(handoutReferences(lesson));
    });
    // Primary references are already printable if the edition index is offline.
    printReadingsReady.set(node, ready.catch(() => {}));
  }
  return node;
}

function currentPrintLesson() {
  return lessonsById.get(location.hash.match(/^#lesson\/([^/]+)$/)?.[1]);
}

let pendingPrint = null;
function endPendingPrint() {
  if (!pendingPrint) return;
  const {button, label} = pendingPrint;
  button.textContent = label;
  button.removeAttribute('aria-busy');
  button.removeAttribute('aria-disabled');
  pendingPrint = null;
}
async function printHandout(lesson, button) {
  if (pendingPrint) return;
  const node = preparePrintPacket(lesson);
  const request = {hash:location.hash, button, label:button.textContent};
  pendingPrint = request;
  button.textContent = lesson ? 'Preparing lesson for print…' : 'Preparing course for print…';
  button.setAttribute('aria-busy', 'true');
  button.setAttribute('aria-disabled', 'true');
  try {
    const images = [...node.querySelectorAll('img')].map(image => image.decode());
    await Promise.allSettled([printReadingsReady.get(node), ...images]);
    if (pendingPrint === request && node.isConnected && location.hash === request.hash) window.print();
  } finally {
    if (pendingPrint === request) endPendingPrint();
  }
}
function currentLightingSheet(){
  const lesson=lessonsById.get(activeLessonId);
  return lightingSheet(displayScene(),{
    title:lesson?`Studio ${numberOf(lesson)} · ${lesson.title}`:'Light lab · setup sheet',
    pose:[$('#subject-form'),$('#subject-pose')].map(control=>control.selectedOptions[0].textContent).join(' · '),
    selected,mode:comparisonMode,includePlan:true,profile:studioProfile
  });
}
function previewLightingSheet(){
  const dialog=$('#sheet-preview');
  dialog.querySelector('[data-sheet]').replaceChildren(sheetContent(currentLightingSheet()));
  dialog.showModal();
}
function prepareBrowserPrint(){
  const lesson=currentPrintLesson();
  if(lesson){preparePrintPacket(lesson);return;}
  if(main.querySelector(':scope > .print-only[data-scope="course"]'))return;
  const page=location.hash.slice(1).split('/')[0];
  const sheet=challengeView?.sheet()??(page==='lab'?currentLightingSheet():workshopSummary(page,main,saved.kit));
  const packet=sheetContent(sheet);
  challengeView?.illustrate?.(packet);
  packet.classList.add('print-only');
  packet.dataset.scope='summary';
  main.querySelector(':scope > .print-only[data-scope="summary"]')?.remove();
  main.append(packet);
}
window.addEventListener('beforeprint',prepareBrowserPrint);
window.matchMedia('print').addEventListener('change',event=>{
  if(event.matches)prepareBrowserPrint();
  else main.querySelector(':scope > .print-only[data-scope="summary"]')?.remove();
});
window.addEventListener('afterprint', () => {
  endPendingPrint();
  main.querySelector(':scope > .print-only[data-scope="summary"]')?.remove();
  main.querySelector(':scope > .print-only[data-scope="course"]')?.remove();
});

function download(data,name){downloadBlob(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),name);}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function importNotebook(e){
  try {
    const file=e.target.files[0]; if(!file)return;
    if(file.size>NOTEBOOK_LIMITS.bytes)throw Error('File is too large.');
    const data=JSON.parse(await file.text());
    if(data.format==='learning-studio-photography-setup'&&data.version===1){
      const name = file.name.replace(/\.json$/i,'').trim().slice(0,NOTEBOOK_LIMITS.setupName) || 'Imported setup';
      const setup = {name,date:new Date().toLocaleDateString(),scene:data.scene,kit:data.kit || undefined,presetId:data.presetId,study:data.study};
      saved.setups.push(readStandaloneSetup(setup,lessonsById));
      if(!persist()){saved.setups.pop();return;}
      lastImportResult={notices:['Lighting setup added to Saved setups. Your current setup and kit were kept.']};journalPage();toast('Setup imported. Open it from Saved setups.');return;
    }
    if(data.format!=='learning-studio-photography-notebook'||data.version!==1||!Array.isArray(data.data?.completed)||!Array.isArray(data.data?.setups)||!data.data?.notes||typeof data.data.notes!=='object')throw Error('This is not a supported notebook or setup.');
    const result=mergeNotebook(saved,data.data,{validLessonIds:lessons.map(l=>l.id)});const previous=saved;
    saved=result.data;
    if(!persist()){saved=previous;return;}
    lastImportResult=result;journalPage();toast('Notebook imported. Review the merge details below.');
  }catch(error){toast(error.message||'Could not import that notebook or setup.');}
}
main.addEventListener('click',e=>{const hair=$('.hair-settings');if(hair?.open&&!hair.contains(e.target))hair.open=false;const b=e.target.closest('[data-action]');if(!b)return;const action=b.dataset.action,id=b.dataset.id;
  if(b.dataset.lesson && ['preset','extend-study','lesson-reference','exercise-studio'].includes(action)){
    exerciseOrigin=action==='exercise-studio'?b.dataset.lesson:'';
  }
  if(action==='adopt-kit' && recalled){
    if(!confirm('Replace your saved kit with this setup’s inventory and assignments? Your preview preferences will stay unchanged.'))return;
    const previous=saved.kit;
    saved.kit=clone(recalled.kit);
    if(!persist()){saved.kit=previous;return;}
    b.remove();
    toast('Your default kit has been updated.');
  }
  else if(action==='exercise-studio'){
    const lesson=lessonsById.get(b.dataset.lesson);
    if(lesson && (activeLessonId===lesson.id || prepareLessonReference(lesson)))openLab();
  }
  else if(action==='preset'){if(b.dataset.lesson&&activeLessonId===b.dataset.lesson)location.hash='lab';else loadPreset(id,b.dataset.focus||'A',{lessonId:b.dataset.lesson,view:b.dataset.view,form:b.dataset.form,pose:b.dataset.pose});}
  else if(action==='extend-study')extendStudy(b.dataset.lesson);
  else if(action==='lesson-reference'){const lesson=lessons.find(l=>l.id===b.dataset.lesson);if(lesson&&prepareLessonReference(lesson))openLab();}
  else if(action==='print')printHandout(null,b);
  else if(action==='preview-sheet')previewLightingSheet();
  else if(action==='print-sheet'){
    $('#sheet-preview').close();
    window.print();
  }
  else if(action==='print-lesson')printHandout(currentPrintLesson(),b);
  else if(action==='use-box'){
    const input=$('[data-control="size"]');
    input.value=labKit().modifiers[b.dataset.box].cm/100;
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  else if(action==='live-expand'){
    const study=$('.live-study');
    const expanded=!study.classList.contains('expanded');
    if(expanded)study.dataset.previousScroll=String(window.scrollY);
    study.classList.toggle('expanded',expanded);
    b.setAttribute('aria-expanded',String(expanded));b.textContent=expanded?'Compact':'Enlarge';
    if(expanded)study.scrollIntoView({block:'start',behavior:'instant'});
    else window.scrollTo({top:Number(study.dataset.previousScroll)||0,behavior:'instant'});
  }
  else if(action==='select-light')selectLight(id);
  else if(action==='find-lab-control')findLabControl(b.dataset.target,b.dataset.source);
  else if(action==='compare-mode'){comparisonMode=b.dataset.mode;refreshControls();requestDraw();}
  else if(action==='inspector-tab')selectInspector(b.dataset.tab);
  else if(action==='workspace-view')selectWorkspace(b.dataset.view);
  else if(action==='expand-plan'){
    const dialog=$('#plan-dialog');
    if(dialog.open)dialog.close();
    else {
      dialog.append(b.closest('.plan-pane'));
      b.textContent='Restore layout';
      dialog.returnValue='';
      dialog.showModal();
      b.focus({preventScroll:true});
      plan?.redraw();
    }
  }
  else if(action==='camera-settings'){if($('#plan-dialog').open)$('#plan-dialog').close('camera');cameraSelected=true;selectInspector('camera');plan?.redraw();if(matchMedia('(max-width: 1100px)').matches)$('#inspector-panel').scrollIntoView({behavior:'smooth',block:'start'});}
  else if(action==='all-off'){comparisonMode='';scene.lights.forEach(l=>l.on=false);refreshControls();requestDraw();}
  else if(action==='plan-view'){planView.mode=b.dataset.mode;updatePlanUI();}
  else if(action==='reset-view'){planView={mode:'3d',yaw:-35,pitch:35};updatePlanUI();}
  else if(action==='solo'){comparisonMode=comparisonMode==='solo'?'':'solo';refreshControls();requestDraw();}
  else if(action==='all-on'){comparisonMode='';scene.lights.forEach(l=>l.on=true);refreshControls();requestDraw();}
  else if(action==='refine-grain'){
    const next = nextGpuSampleTarget(renderSettings.targetSamples);
    if ($('#portrait')?.dataset.renderer !== 'gpu' || next === renderSettings.targetSamples) return;
    renderSettings = updateRenderSetting(renderSettings, 'targetSamples', next);
    $('#render-preset').value = renderSettings.preset;
    $('#render-samples').value = renderSettings.targetSamples;
    persistPreview();
    requestDraw();
  }
  else if(action==='reset')resetExperiment();
  else if(action==='switch-study-kit'){
    const lesson=lessonsById.get(activeLessonId);
    if(lesson&&preparePreset(lesson.presetId,lesson.labFocus||'A',lessonStudy(lesson.id),!workshopKit))openLab();
  }
  else if(action==='light-room'){
    const control=$('[data-studio-key="enabled"]:not(:checked)')||$('[data-studio-action="add-window"]');
    control?.click();
    $('#portrait')?.scrollIntoView({block:'nearest'});
  }
  else if(action==='quiz'){const l=lessons.find(x=>x.id===b.dataset.lesson),answer=Number(b.dataset.answer);b.closest('.quiz-options').querySelectorAll('button').forEach(x=>x.classList.remove('correct','incorrect'));b.classList.add(answer===l.quiz.answer?'correct':'incorrect');$('.quiz-feedback').textContent=(answer===l.quiz.answer?'Yes. '+l.quiz.explanation:'Try again. '+(l.quiz.hints?.[answer]||l.quiz.explanation));}
  else if(action==='challenge-note'){
    const note=$('#lesson-note');
    note.focus({preventScroll:true});
    note.scrollIntoView({block:'center'});
  }
  else if(action==='save-note'){saved.notes[id]=$('#lesson-note').value;if(persist())toast('Observation saved.');}
  else if(action==='complete'){const added=!completed(id);
    if(added)saved.completed.push(id);
    if($('#lesson-note'))saved.notes[id]=$('#lesson-note').value;
    if(!persist()){if(added)saved.completed=saved.completed.filter(item=>item!==id);return;}
    visitRoute(learningRoute,id);
    b.textContent='Completed ✓';toast('Lesson completed. Keep experimenting.');}
  else if(action==='save-setup'){
    const name = prompt('Name this lighting study',lessonsById.get(activeLessonId)?.title||currentPreset.name)?.trim();
    if (!name) return;
    saved.setups.push({...setupSnapshot(), name:name.slice(0,NOTEBOOK_LIMITS.setupName), date:new Date().toLocaleDateString()});
    if (persist()) toast('Setup saved in Field notes.');else saved.setups.pop();
  }
  else if(action==='retry-gpu'){
    const canvas = $('#portrait');
    if (effectiveEngine() === 'auto' && canvas?.dataset.gpuRetry === 'available') {
      retryGpuPreview(canvas);
      updateGpuRetryControl();
    }
  }
  else if(action==='save-portrait'){
    const subject = subjectSettings();
    const pose = Object.hasOwn(poseStudies, subject.pose) ? poseStudies[subject.pose] : poseStudies.neutral;
    const studyId = lessonsById.get(activeLessonId)?.id || currentPreset.id;
    const mode = comparisonMode, source = selected, capturedAt = new Date();
    capturePortraitFrame($('#portrait')).then(frame=>{
      if(frame)downloadBlob(frame.blob,portraitFilename(studyId,subject.form,pose.label,mode,source,capturedAt,frame.render));
      else toast('The portrait is updating. Try saving again after the image appears.');
    }).catch(()=>toast('The browser could not save the portrait image.'));
  }
  else if(action==='export-scene')download({format:'learning-studio-photography-setup',version:1,...setupSnapshot()},'lighting-setup.json');
  else if(action==='export-imported-kit'&&lastImportResult?.importedKit)download({format:'learning-studio-photography-kit',version:1,kit:lastImportResult.importedKit},'imported-lighting-kit.json');
  else if(action==='export-notes'){
    try{
      const backup=notebookExport(saved,lessonsById);
      const omitted=saved.setups.length-backup.data.setups.length;
      if(omitted && !confirm(`This backup will skip ${omitted} unavailable setup(s). Download their original entries separately. Continue?`))return;
      downloadBlob(new Blob([JSON.stringify(backup)],{type:'application/json'}),'photography-notebook.json');
    }catch(error){
      toast(error.message);
      download(saved,'original-notebook-data.json');
    }
  }
  else if(action==='import-notes')$('#notebook-file').click();
  else if(action==='recover-record')download(saved.setups[Number(b.dataset.index)],'original-entry.json');
  else if(action==='open-setup'){
    try{openSavedSetup(readStandaloneSetup(saved.setups[Number(b.dataset.index)],lessonsById));}
    catch{toast('This setup is unavailable. Your saved work is unchanged.');}
  }
  else if(action==='delete-setup')removeSavedSetup(Number(b.dataset.index));
  else if(action==='undo-remove-setup')undoSetupRemoval();
});
function commitExact(input){
  const slider=$(`#ctl-${input.dataset.exact}`);
  if(!slider)return;
  if(input.value===''||!input.validity.valid){
    toast(input.dataset.exact==='height'&&input.valueAsNumber>Number(input.max)?`The ceiling limits the light centre to ${Number(input.max).toFixed(2)} m. Leave room for the modifier.`:`Enter ${input.min} to ${input.max} in steps of ${input.step}.`);
    input.value=slider.value;
    return;
  }
  if(Number(slider.value)===input.valueAsNumber)return;
  slider.value=input.value;
  slider.dispatchEvent(new Event('input',{bubbles:true}));
}
main.addEventListener('change',event=>{if(event.target.dataset.exact)commitExact(event.target);});
main.addEventListener('keydown',event=>{
  if(!event.target.dataset.exact)return;
  if(event.key==='Enter'){event.preventDefault();commitExact(event.target);}
  if(event.key==='Escape')event.target.value=$(`#ctl-${event.target.dataset.exact}`).value;
});
function updateControl(e){const t=e.target,l=currentLight(),key=t.dataset.control;if(key){
  if(key==='on'){l.on=t.checked;comparisonMode='';refreshControls();}
  else if(key==='ev')l.ev=Number(t.value);
  else if(key==='height')l.z=Number(t.value);
  else if(key==='distance'||key==='azimuth'){
    const azimuth=key==='azimuth'?Number(t.value):Math.atan2(l.x,-l.y)*180/Math.PI;
    const limit=lightFloorDistanceLimit(scene.room,azimuth);
    const distance=Math.min(key==='distance'?Number(t.value):Math.hypot(l.x,l.y),limit);
    const radians=azimuth*Math.PI/180;
    l.x=distance*Math.sin(radians);
    l.y=-distance*Math.cos(radians);
    const distanceControl=$('#ctl-distance');
    distanceControl.max=limit.toFixed(2);
    distanceControl.value=distance.toFixed(2);
    const distanceEntry=$('[data-exact="distance"]');
    distanceEntry.max=distanceControl.max;
    distanceEntry.value=distanceControl.value;
    $('#value-distance').textContent=`${distance.toFixed(2)} m`;
  }
  else if (key === 'modifier') {
    l.modifier = t.value;
    const first=labKit().useCustom&&labKit().modifiers?labKit().modifiers.box65.cm/100:.65;
    const second=labKit().useCustom&&labKit().modifiers?labKit().modifiers.box80.cm/100:.80;
    const taken=scene.lights.some(other=>other!==l&&other.on&&other.modifier==='softbox'&&other.size===first);
    l.size=t.value==='softbox'?(taken?second:first):.08;
    l.beam = t.value === 'snoot' ? 14 : t.value === 'grid' ? 40 : 70;
    l.grid = false;
    refreshControls();
  }
  else if(key==='target'){
    const mark=poseMark(scene.subject?.pose);
    const aim=t.value==='hair'?[.04,.02,1.37]:t.value==='shoulder'?[Math.sign(l.x||1)*.19,0,.99]:t.value==='body'?[0,0,.8]:[0,0,1.25];
    l.target=t.value==='background'?[0,normalizeRoom(scene.room).backdropY,1.25]:aim.map((v,i)=>Math.round((v+mark[i])*100)/100);
    refreshControls();
  }
  else if(key==='aimX'||key==='aimZ'){l.target=l.target||[0,0,1.25];l.target[key==='aimX'?0:2]=Number(t.value);}
  else if(key==='grid'){l.grid=t.checked;l.beam=l.grid?60:100;refreshControls();}
  else if(key==='size'){const value=Number(t.value);if(!Number.isFinite(value)||value<.1||value>2.4)return;l.size=value;}else if(key==='beam')l[key]=Number(t.value);
  else if(key==='gel')l.gel=t.value;
  const entry=$(`[data-exact="${key}"]`);
  if(entry)entry.value=t.value;
  const o=$(`#value-${key}`);if(o)o.textContent=Number(t.value).toFixed(key==='ev'?1:2)+(key==='ev'?' EV':['azimuth','beam'].includes(key)?'°':' m');
  requestDraw();
}else if(t.dataset.plan){planView[t.dataset.plan]=Number(t.value);updatePlanUI();}
else if(t.dataset.portrait){scene.view=t.value;delete scene.camera.position;delete scene.camera.target;delete scene.camera.focalLength;studioEditor?.redraw();requestDraw();}
else if(t.dataset.subject){
  const changedPose=t.dataset.subject==='pose';
  if(changedPose)scene.lights=aimForPose(scene.lights,subjectSettings().pose,t.value);
  scene.subject={...subjectSettings(),[t.dataset.subject]:t.value};
  if(changedPose){
    $('#seated-guide').hidden=!isSeated(t.value);
    refreshControls();studioEditor?.redraw();
  }
  if(t.dataset.subject==='form')scene.subject.hairTone=$('#hair-tone').value=preview.tones[t.value];
  if(t.dataset.subject==='hairTone'&&!recalled)preview.tones[scene.subject.form]=t.value;
  persistPreview();$('#hair-tone').disabled=scene.subject.hair==='none';$('#pose-note').textContent=(poseStudies[scene.subject.pose]||poseStudies.neutral).cue;$('#hair-summary').textContent=scene.subject.hair==='none'?'Hair off':scene.subject.hairTone[0].toUpperCase()+scene.subject.hairTone.slice(1);requestDraw();}
else if(t.dataset.backdrop){if(t.value==='custom'){delete scene.backdropPreset;return;}scene=applyBackdrop(scene,t.value);$('#my-studio [name=tint]').value=scene.backdrop.tint;$('[data-scene=background]').value=scene.background;$('#background-value').textContent=Math.round(scene.background*100)+'%';requestDraw();}
else if(t.dataset.camera){scene.camera[t.dataset.camera]=Number(t.value);requestDraw();}else if(t.dataset.scene){scene[t.dataset.scene]=Number(t.value);if(t.dataset.scene==='background'){delete scene.backdropPreset;$('#backdrop-select').value='custom';$('#background-value').textContent=Math.round(Number(t.value)*100)+'%';}requestDraw();}}
main.addEventListener('change',e=>{const key=e.target.dataset.render;if(!key)return;const value=e.target.value;if(key==='engine'){previewEngine=value;updateGpuRetryControl();}else{if(['targetSamples','lightBounces','renderScale'].includes(key)&&(value===''||!e.target.validity.valid)){e.target.value=renderSettings[key];toast('Enter a value within the shown range. Your previous setting was kept.');return;}renderSettings=updateRenderSetting(renderSettings,key,value);if(key==='preset')$('#render-fields').innerHTML=renderFields();else{$('#render-preset').value=renderSettings.preset;e.target.value=renderSettings[key];$('#render-detail-note').textContent=renderDetailNote(renderSettings.lightQuality);}}persistPreview();requestDraw();});
main.addEventListener('input',e=>{if(e.target.dataset.render){if(e.target.dataset.render==='renderScale')$('#render-scale-value').textContent=Math.round(Number(e.target.value)*100)+'%';return;}if(e.target.id==='lesson-note'){saved.notes[e.target.dataset.lesson]=e.target.value;$('#note-save-status').textContent='Saving…';clearTimeout(noteTimer);noteTimer=setTimeout(flushNote,300);}else updateControl(e);});
main.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.hair-settings')?.open){$('.hair-settings').open=false;$('.hair-settings summary').focus();return;}const tab=e.target.closest('[role="tab"][data-action="inspector-tab"]');if(!tab)return;const tabs=['lights','camera','room','backdrop'];let index=tabs.indexOf(tab.dataset.tab);if(e.key==='ArrowRight')index=(index+1)%tabs.length;else if(e.key==='ArrowLeft')index=(index+tabs.length-1)%tabs.length;else if(e.key==='Home')index=0;else if(e.key==='End')index=tabs.length-1;else return;e.preventDefault();selectInspector(tabs[index],{focus:true});});
function navigate(event){
  challengeView?.destroy?.();challengeView=null;
  leaveHome?.();leaveHome=null;
  detachFieldPhotos?.();
  detachFieldPhotos = undefined;
  endPendingPrint();
  gpuRetryObserver.disconnect();
  document.title=siteTitle;
  const oldHash = event?.oldURL ? new URL(event.oldURL).hash : '';
  const readingOrigin = readingRoom?.enterReadingRoute(oldHash, location.hash, history.state, activeLessonId);
  let restoredReading = false;
  flushNote();disposePortraits();studioEditor?.destroy();studioEditor=null;kitEditor?.destroy();kitEditor=null;plan?.destroy();plan=null;cancelAnimationFrame(drawFrame);const hash=location.hash.slice(1)||'learn';const [page,id]=hash.split('/');document.querySelectorAll('[data-nav]').forEach(a=>{if(a.dataset.nav===(['lesson','challenges'].includes(page)?'learn':page))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});if(page==='lesson')lessonPage(id);else if(page==='lab'){
    const lesson=lessonsById.get(id);
    if(lesson)visitStudio(lesson);
    labPage();
    if(id==='my-studio'){
      selectInspector('room');
      $('#my-studio details').open=true;
      $('#my-studio summary').focus({preventScroll:true});
      $('#my-studio').scrollIntoView({block:'start'});
      return;
    }
    if(id&&!lesson)toast('That lesson is unavailable. Showing the light lab.');
  }else if(page==='challenges')challengeView=mountChallenges(main,id,{profile:defaultStudio(),kit:saved.kit,fromStudio:oldHash==='#lab/my-studio/'+id});else if(page==='equipment')equipmentPage(oldHash);else if(page==='journal')journalPage();else if(page==='reading')restoredReading=readingPage(hash.slice('reading/'.length),readingOrigin);else if(hash==='about/story')main.innerHTML=workshopStory();else if(page==='about')aboutPage();else coursePage();
  const pageNames={learn:'Learn',challenges:'Lighting challenges',reading:'Reading room',journal:'Field notes',equipment:'Your kit',about:'About'};
  if(Object.hasOwn(pageNames,page))document.title=pageNames[page]+' · '+siteTitle;
  if(hash==='about/story'){
    document.title='Why I built this workshop · Luca Pinello · '+siteTitle;
    $('#story-heading').focus({preventScroll:true});
  }
  if(challengeView?.returnToSolution){
    $('.match-solution h2').focus({preventScroll:true});
    $('.match-solution').scrollIntoView({block:'start'});
    return;
  }
  const lessonHeading=$('#lesson-heading');
  const exercise=$('.lesson-article .exercise');
  if(exercise && oldHash.split('/')[0]==='#lab' && id===activeLessonId && exerciseOrigin===id){
    exercise.focus({preventScroll:true});
    exercise.scrollIntoView({block:'start',behavior:'instant'});
    return;
  }
  if(page!=='lab')exerciseOrigin='';
  if(lessonHeading)lessonHeading.focus({preventScroll:true});
  const returnCard=page==='learn'&&history.state?.returnLesson;
  if(returnCard && lessonsById.has(returnCard)){
    const link=$(`.card-lesson[href="#lesson/${returnCard}"]`);
    if(link){
      link.focus({preventScroll:true});
      window.scrollTo({top:Math.max(0,link.getBoundingClientRect().top+scrollY-history.state.cardTop),behavior:'instant'});
      return;
    }
  }
  const heading = ['learn/library','learn/workshops'].includes(hash) ? $('#catalogue-heading') :
    hash === 'equipment/guide-numbers' ? document.getElementById(hash) : null;
  if(heading){
  heading.scrollIntoView({block:'start'});
  heading.focus({preventScroll:true});
}else if(!restoredReading) window.scrollTo({top:0,behavior:'instant'});}
$('.skip').addEventListener('click', event => {
  event.preventDefault();
  const target=$('#lesson-heading')||main;
  target.tabIndex=-1;
  target.focus();
  target.scrollIntoView({block:'start'});
});
main.addEventListener('click',event=>{
  const card=event.target.closest('a.card-lesson');
  if(!card || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
  history.replaceState({...history.state,returnLesson:card.hash.slice(8),cardTop:card.getBoundingClientRect().top},'');
});
if(defaultStudio())useStudio(defaultStudio());
window.addEventListener('hashchange',navigate);navigate();
