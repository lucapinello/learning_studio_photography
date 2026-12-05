import test from 'node:test';
import assert from 'node:assert/strict';
import {readStandaloneSetup, mergeNotebook, normalizeSetupStudy, NOTEBOOK_LIMITS} from '../dist/notebook-merge.js';
import {defaultKit} from '../dist/kit.js';
import {presets} from '../dist/course.js';

const ids = {validLessonIds:['first-observation','third-light']};
const notebook = overrides => ({completed:[], notes:{}, setups:[], kit:defaultKit(), ...overrides});
const setup = overrides => ({name:'My key study',date:'11/30/2026',presetId:'single-light',scene:structuredClone(presets[0]),...overrides});

test('a backup round trip keeps seated poses, three-quarter turns and a forward lean as distinct saved setups', () => {
  const scenes = ['three-quarter', 'three-quarter-turn-back', 'forward-lean', 'seated', 'seated-turn', 'seated-lean', 'seated-elbow', 'seated-relaxed'].map(pose => ({
    ...structuredClone(presets[0]), subject:{form:'feminine', pose, hair:'sculpted', hairTone:'chestnut'}
  }));
  const stored = notebook({setups:scenes.map(scene => setup({scene}))});
  const exported = JSON.parse(JSON.stringify(stored));
  const restored = mergeNotebook(notebook(), exported, ids).data;
  assert.deepEqual(restored.setups.map(item => item.scene), scenes);
  assert.deepEqual(mergeNotebook(restored, exported, ids).data, restored);
});

test('restoring an older backup preserves newer text and repeated imports do not duplicate it', () => {
  const current = notebook({notes:{'first-observation':'My newer observation.'},completed:['third-light']});
  const backup = notebook({notes:{'first-observation':'An older observation.'},completed:['first-observation','unknown','first-observation']});
  const beforeCurrent = structuredClone(current), beforeBackup = structuredClone(backup);
  const first = mergeNotebook(current, backup, ids);
  assert.match(first.data.notes['first-observation'], /^My newer observation\./);
  assert.match(first.data.notes['first-observation'], /Imported observation from notebook ---\nAn older observation\./);
  assert.equal(first.stats.noteConflicts, 1);
  assert.deepEqual(first.data.completed, ['third-light','first-observation']);
  assert.deepEqual(mergeNotebook(first.data, backup, ids).data, first.data);
  assert.deepEqual(mergeNotebook(first.data, current, ids).data, first.data);
  assert.deepEqual(current, beforeCurrent);
  assert.deepEqual(backup, beforeBackup);
});

test('different observations are not discarded just because their text overlaps', () => {
  const result = mergeNotebook(notebook({notes:{'first-observation':'The cheek is brighter.'}}), notebook({notes:{'first-observation':'bright'}}), ids);
  assert.equal(result.stats.noteConflicts, 1);
  assert.match(result.data.notes['first-observation'], /\nbright\n--- End/);
  const noChange = mergeNotebook(result.data, notebook({notes:{'first-observation':''}}), ids);
  assert.deepEqual(noChange.data.notes, result.data.notes);
});

test('a merged long observation can be exported and restored without truncation', () => {
  const current = notebook({notes:{'first-observation':'a'.repeat(50_000)}});
  const backup = notebook({notes:{'first-observation':'b'.repeat(50_000)}});
  const merged = mergeNotebook(current,backup,ids).data;
  const roundTrip = mergeNotebook(notebook(),JSON.parse(JSON.stringify(merged)),ids).data;
  assert.deepEqual(roundTrip.notes,merged.notes);
  assert.deepEqual(mergeNotebook(roundTrip,backup,ids).data.notes,merged.notes);
});

test('setup deduplication ignores save date and object-key ordering while retaining distinct studies', () => {
  const first = setup({kit:defaultKit()});
  const duplicate = {scene:first.scene,presetId:first.presetId,name:first.name,date:'12/01/2026',kit:first.kit};
  const result = mergeNotebook(notebook({setups:[first]}), notebook({setups:[duplicate,duplicate,setup({name:'A second comparison'})]}), ids);
  assert.equal(result.data.setups.length, 2);
  assert.equal(result.stats.setupsSkipped, 2);
  assert.equal(result.stats.setupsAdded, 1);
  assert.equal(result.data.setups[0].date, '11/30/2026');
  assert.deepEqual(mergeNotebook(result.data, notebook({setups:[duplicate,setup({name:'A second comparison'})]}), ids).data, result.data);
});

test('a different imported kit is recoverable without replacing a current custom kit', () => {
  const localKit = defaultKit(); localKit.useCustom = true; localKit.lights[0].name = 'My current head';
  const oldKit = defaultKit(); oldKit.useCustom = true; oldKit.lights[0].name = 'My older head';
  const explicitKit = defaultKit(); explicitKit.lights[0].name = 'Setup-specific head';
  const result = mergeNotebook(notebook({kit:localKit}), notebook({kit:oldKit,setups:[setup(),setup({name:'Explicit kit',kit:explicitKit})]}), ids);
  assert.deepEqual(result.data.kit, localKit);
  assert.deepEqual(result.importedKit, oldKit);
  assert.deepEqual(result.data.setups[0].kit, oldKit);
  assert.deepEqual(result.data.setups[1].kit, explicitKit);
  assert.equal(result.stats.kitPreserved, true);
  assert.match(result.notices.join(' '), /available to export/);
  result.importedKit.lights[0].name = 'Changed returned value';
  assert.equal(oldKit.lights[0].name, 'My older head');
});

test('an untouched example kit can adopt the backup kit; edited inactive inventories are retained', () => {
  const incoming = defaultKit(); incoming.useCustom = true; incoming.lights[0].name = 'My portable kit';
  const adopted = mergeNotebook(notebook(), notebook({kit:incoming}), ids);
  assert.deepEqual(adopted.data.kit, incoming);
  assert.equal(adopted.stats.kitApplied, true);
  assert.equal(adopted.importedKit, undefined);
  const inactive = defaultKit(); inactive.lights[0].notes = 'My own unactivated inventory';
  const kept = mergeNotebook(notebook({kit:inactive}), notebook({kit:incoming}), ids);
  assert.deepEqual(kept.data.kit, inactive);
  assert.deepEqual(kept.importedKit, incoming);
});

test('invalid or over-limit imports fail atomically instead of truncating authored notes', () => {
  const current = notebook({notes:{'first-observation':'Keep this intact.'}}), before = structuredClone(current);
  for (const invalid of [
    notebook({notes:{'first-observation':'x'.repeat(NOTEBOOK_LIMITS.noteChars + 1)}}),
    notebook({setups:Array.from({length:NOTEBOOK_LIMITS.setups + 1},()=>setup())}),
    notebook({setups:[setup({scene:{lights:[],camera:{iso:100,aperture:5.6}}})]}),
    notebook({kit:{version:1,useCustom:true,lights:[]},notes:{'first-observation':'Preserve me too'},setups:[setup({kit:{bad:true}})]}),
    notebook({notes:{constructor:'Invalid lesson key'}}),
    notebook({notes:[]})
  ]) assert.throws(()=>mergeNotebook(current,invalid,ids));
  assert.deepEqual(current,before);
  const full = notebook({notes:{'first-observation':'a'.repeat(NOTEBOOK_LIMITS.mergedNoteChars)}});
  assert.throws(()=>mergeNotebook(full,notebook({notes:{'first-observation':'A different note.'}}),ids), /Combining/);
  assert.equal(full.notes['first-observation'].length, NOTEBOOK_LIMITS.mergedNoteChars);
});

test('notes for an unavailable lesson survive and are disclosed, while unknown completion IDs are ignored', () => {
  const result = mergeNotebook(notebook(),notebook({notes:{'older-lesson':'A useful observation from another version.'},completed:['older-lesson','third-light']}),ids);
  assert.equal(result.data.notes['older-lesson'],'A useful observation from another version.');
  assert.deepEqual(result.data.completed,['third-light']);
  assert.equal(result.stats.unknownNotes,1);
  assert.match(result.notices.join(' '),/outside this course version/);
});

test('all import caps reject the whole operation, including merged size and total setup capacity', () => {
  const base = notebook();
  assert.throws(()=>mergeNotebook(base,notebook()),/lesson list/);
  assert.throws(()=>mergeNotebook(base,notebook({completed:Array(NOTEBOOK_LIMITS.completed+1).fill('first-observation')}),ids),/limit/);
  assert.throws(()=>mergeNotebook(base,notebook({notes:Object.fromEntries(Array.from({length:NOTEBOOK_LIMITS.notes+1},(_,i)=>[`lesson-${i}`,'x']))}),ids),/limit/);
  assert.throws(()=>mergeNotebook(base,notebook({extra:'x'.repeat(NOTEBOOK_LIMITS.bytes)}),ids),/too large/);
  const full = notebook({setups:Array.from({length:NOTEBOOK_LIMITS.mergedSetups},(_,i)=>setup({name:`Study ${i}`}))});
  assert.throws(()=>mergeNotebook(full,notebook({setups:[setup({name:'Another study'})]}),ids),/saved-setup limit/);
  assert.equal(full.setups.length,NOTEBOOK_LIMITS.mergedSetups);
  const large = notebook({notes:Object.fromEntries(Array.from({length:39},(_,i)=>[`lesson-${i}`,'a'.repeat(50_000)]))});
  const addition = notebook({notes:{'first-observation':'b'.repeat(50_000)}});
  assert.throws(()=>mergeNotebook(large,addition,ids),/notebook size limit/);
  assert.equal(large.notes['first-observation'],undefined);
});


test('version-1 setups preserve an edited scene and an independent additive reset baseline', () => {
  const validIds = new Set(ids.validLessonIds);
  const start = structuredClone(presets.find(preset => preset.id === 'three-light'));
  start.camera.iso = 400;
  const edited = structuredClone(start);
  edited.lights.find(light => light.id === 'D').ev = -2.4;
  const study = {lessonId:'third-light', selected:'B', start:{scene:start, focus:'D', addition:true}};
  const original = setup({scene:edited, study});
  const stored = notebook({setups:[readStandaloneSetup(original, validIds)]});
  const restored = mergeNotebook(notebook(), JSON.parse(JSON.stringify(stored)), ids).data.setups[0];
  assert.deepEqual(restored.study, study);
  assert.deepEqual(restored.scene, edited);
  assert.notEqual(restored.study.start.scene.lights[3].ev, restored.scene.lights[3].ev);
  original.study.start.scene.camera.iso = 100;
  assert.equal(stored.setups[0].study.start.scene.camera.iso, 400);
});

test('deduplication distinguishes lesson, selected source and reset baseline while repeat imports stay idempotent', () => {
  const start = {scene:structuredClone(presets[0]), focus:'A', addition:false};
  const study = {lessonId:'first-observation', selected:'A', start};
  const differentStart = structuredClone(start);
  differentStart.scene.camera.aperture = 11;
  const setups = [
    setup(), setup({study}), setup({study:{...study, selected:'B'}}),
    setup({study:{...study, lessonId:'third-light'}}), setup({study:{...study, start:differentStart}})
  ];
  const merged = mergeNotebook(notebook(), notebook({setups}), ids);
  assert.equal(merged.stats.setupsAdded, setups.length);
  const duplicate = mergeNotebook(merged.data, notebook({setups}), ids);
  assert.equal(duplicate.stats.setupsSkipped, setups.length);
  assert.deepEqual(duplicate.data, merged.data);
});

test('invalid and retired lesson bookmarks keep usable lighting in both import paths', () => {
  const validIds = new Set(ids.validLessonIds);
  const scene = structuredClone(presets[0]);
  const start = {scene, focus:'A', addition:false};
  const study = {lessonId:'first-observation', selected:'B', start};
  for (const invalid of [
    undefined, {...study,lessonId:'retired-lesson'}, {...study,selected:'Z'}, {...study,start:null},
    {...study,start:{...start,focus:'Z'}}, {...study,start:{...start,addition:'true'}},
    {...study,start:{...start,scene:{...scene,lights:[]}}}, {...study,start:{...start,scene:{...scene,camera:{iso:0,aperture:4}}}}
  ]) {
    const source = setup({scene,study:invalid});
    assert.equal(normalizeSetupStudy(source.study, validIds), null);
    for (const restored of [readStandaloneSetup(source,validIds),
      mergeNotebook(notebook(),notebook({setups:[source]}),ids).data.setups[0]]) {
      assert.deepEqual(restored.scene, scene);
      assert.equal(Object.hasOwn(restored,'study'), false);
    }
  }
});

test('standalone setups keep their previous file-level validation and preserve a long filename', () => {
  const validIds = new Set(ids.validLessonIds);
  const name = 'A'.repeat(NOTEBOOK_LIMITS.setupName + 1);
  const legacy = readStandaloneSetup(setup({name}),validIds);
  assert.equal(legacy.name,name);
  assert.equal(Object.hasOwn(legacy,'kit'), false);
  assert.equal(Object.hasOwn(legacy,'study'), false);
  assert.throws(()=>readStandaloneSetup(setup({scene:{lights:[]}}),validIds),/invalid lighting data/);
});

test('a studio save and lesson edits in separate tabs keep each other’s work',async()=>{
  const {reconcileTabs}=await import('../dist/notebook-merge.js');
  const base={notes:{one:'Original'},completed:[],setups:[],kit:{name:'my kit'}};
  const studio={...base,setups:[{name:'Saved high key'}]};
  const lesson={...base,notes:{one:'Steady cheek'},completed:['one']};
  for(const [a,b] of [[studio,lesson],[lesson,studio]]){
    assert.deepEqual(reconcileTabs(base,a,b),{...lesson,setups:studio.setups});
  }
  const other={...studio,notes:{one:'Original',two:'Window'},kit:{name:'New flash'}};
  assert.deepEqual(reconcileTabs(base,lesson,other),{...other,completed:['one'],notes:{one:'Steady cheek',two:'Window'}});
});

test('tabs preserve independent new setups without resurrecting a removed duplicate',async()=>{
  const {reconcileTabs}=await import('../dist/notebook-merge.js');
  const a={name:'A'},b={name:'B'},c={name:'C'};
  const base={notes:{},completed:[],setups:[a,a],kit:{}};
  const next=reconcileTabs(base,{...base,setups:[a,c]},{...base,setups:[a,a,b]});
  assert.deepEqual(next.setups,[a,b,c]);
  assert.deepEqual(base.setups,[a,a]);
});

test('alternating v1 notebook exchanges preserve each distinct observation once',()=>{
  const note=text=>notebook({notes:{'first-observation':text}});
  let a=note('Left'),b=note('Right');
  for(let round=0;round<10;round++){
    a=mergeNotebook(a,b,ids).data;
    b=mergeNotebook(b,a,ids).data;
    for(const n of [a,b]){
      const text=n.notes['first-observation'];
      assert.equal(text.match(/Left/g)?.length,1);
      assert.equal(text.match(/Right/g)?.length,1);
    }
  }
  const third=mergeNotebook(a,note('Left side'),ids).data;
  const merged=mergeNotebook(b,third,ids).data;
  assert.match(merged.notes['first-observation'],/Left side/);
  assert.deepEqual(mergeNotebook(merged,third,ids).data,merged);
});

test('a legacy long setup name survives a notebook export and restore alongside healthy records',async()=>{
  const {notebookExport}=await import('../dist/notebook-merge.js');
  const legacy=setup({name:'L'.repeat(117)});
  const stored=notebook({setups:[legacy,null,{name:'incomplete'}],notes:{'first-observation':'Keep'}});
  const backup=notebookExport(stored,new Set(ids.validLessonIds));
  const imported=mergeNotebook(notebook(),backup.data,ids);
  assert.equal(imported.data.setups[0].name,legacy.name);
  assert.deepEqual(imported.data.notes,stored.notes);
  assert.equal(stored.setups.length,3);
});

test('all workshop baselines round-trip through setup recall',async()=>{
  const {lessons,createReferenceScene}=await import('../dist/course.js');
  for(const lesson of lessons){
    const scene=createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
    assert.deepEqual(readStandaloneSetup(setup({scene}),new Set()).scene,scene,lesson.id);
  }
});
