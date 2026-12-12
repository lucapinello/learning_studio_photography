import {normalizeScene} from './scene-data.js?v=1.0.4';
import {defaultKit, normalizeKit} from './kit.js?v=1.0.4';

export const NOTEBOOK_LIMITS = Object.freeze({
  bytes: 2_000_000, notes: 200, noteChars: 200_000, mergedNoteChars: 200_000,
  completed: 1_000, setups: 1_000, mergedSetups: 1_000, setupName: 100, setupDate: 100
});
const START = '\n\n--- Imported observation from notebook ---\n';
const END = '\n--- End imported observation ---';
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const copy = value => JSON.parse(JSON.stringify(value));
const canonical = value => JSON.stringify(value, (_key, item) => record(item)
  ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]])) : item);
const same = (a, b) => canonical(a) === canonical(b);
const fail = message => { throw new TypeError(message); };
const notebookBytes = data => new TextEncoder().encode(JSON.stringify({format:'learning-studio-photography-notebook',version:1,data})).length;

const lightSlots = new Set(['A','B','C','D']);

// A version-1 setup without a usable lesson bookmark still opens as a freeform lighting setup.
export function normalizeSetupStudy(study, validLessonIds) {
  const start = study?.start;
  if (!record(study) || !validLessonIds.has(study.lessonId) || !lightSlots.has(study.selected) ||
      !record(start) || !lightSlots.has(start.focus) || typeof start.addition !== 'boolean' || !normalizeScene(start.scene))
    return null;
  return {lessonId:study.lessonId, selected:study.selected, start:{scene:normalizeScene(start.scene), focus:start.focus, addition:start.addition}};
}

function copySetup(value, fallbackKit, validLessonIds) {
  const setup = {name:value.name,scene:normalizeScene(value.scene)};
  if(typeof value.date==='string') setup.date=value.date;
  if(typeof value.presetId==='string') setup.presetId=value.presetId;
  setup.study=value.study;
  if (value.kit !== undefined || fallbackKit !== undefined) setup.kit = normalizeKit(value.kit ?? fallbackKit);
  const study = normalizeSetupStudy(setup.study, validLessonIds);
  if (study) setup.study = study;
  else delete setup.study;
  return setup;
}

function checkedSetup(value, fallbackKit, validLessonIds) {
  if (!record(value) || typeof value.name !== 'string' || !value.name.trim() || value.name.length > 512 ||
    (value.date !== undefined && (typeof value.date !== 'string' || value.date.length > NOTEBOOK_LIMITS.setupDate)) ||
    (value.presetId !== undefined && (typeof value.presetId !== 'string' || value.presetId.length > 100)) ||
    !normalizeScene(value.scene))
    fail('The notebook contains an invalid saved setup. Nothing was imported.');
  return copySetup(value, fallbackKit, validLessonIds);
}

// Dates describe when a copy was saved, not a different lighting configuration.
const setupIdentity = (setup, fallbackKit, validLessonIds) => canonical({
  name: setup.name, presetId: setup.presetId, scene: normalizeScene(setup.scene),
  kit: normalizeKit(setup.kit ?? fallbackKit), study: normalizeSetupStudy(setup.study, validLessonIds)
});

export function readStandaloneSetup(value, validLessonIds) {
  if (!normalizeScene(value?.scene)) fail('This setup contains invalid lighting data.');
  return checkedSetup(value, undefined, validLessonIds);
}

// Recognize only complete v1 blocks. Keep partial or edited markers verbatim.
function observationParts(value) {
  const chunks=value.split(START);
  if(chunks.length===1 || !chunks[0] || chunks[0].includes(END)) return [value];
  const parts=[chunks[0]];
  for(const block of chunks.slice(1)){
    if(!block.endsWith(END) || block.indexOf(END)!==block.length-END.length || block===END) return [value];
    parts.push(block.slice(0,-END.length));
  }
  return parts;
}

function mergeObservation(existing, incoming) {
  if (!incoming || existing === incoming) return {text:existing,added:false,conflict:false};
  if (!existing) return {text:incoming,added:true,conflict:false};
  const known=new Set(observationParts(existing));
  let text=existing;
  for(const part of observationParts(incoming)){
    if(known.has(part))continue;
    known.add(part);
    text+=START+part+END;
    if(text.length>NOTEBOOK_LIMITS.mergedNoteChars)
      fail('Combining an observation would exceed the note limit. Nothing was imported; export your current notebook and keep this backup separately.');
  }
  return {text,added:text!==existing,conflict:text!==existing};
}

export function notebookExport(data, validLessonIds){
  const setups=[];
  for(const item of data.setups){
    try{setups.push(checkedSetup(item,data.kit,validLessonIds));}
    catch{/* Unavailable originals are downloadable separately in Field notes. */}
  }
  const result={format:'learning-studio-photography-notebook',version:1,data:{...data,setups}};
  if(notebookBytes(result.data)>NOTEBOOK_LIMITS.bytes)
    fail('This notebook exceeds the import size limit. Save an original copy before reducing its size.');
  return result;
}

/**
 * Atomically merge the data property of an exported notebook. Inputs are never
 * changed. Rejected imports therefore cannot partially replace existing work.
 *
 * Returns {data, notices, stats, importedKit}. When a different local inventory
 * exists, data.kit stays local and importedKit can be offered for separate export.
 * Every imported setup retains its own kit (or the imported notebook's kit).
 */
export function mergeNotebook(current, imported, {validLessonIds} = {}) {
  if (!record(current) || !record(imported) || !Array.isArray(imported.completed) || !Array.isArray(imported.setups) || !record(imported.notes))
    fail('This is not a supported notebook. Nothing was imported.');
  if (!Array.isArray(validLessonIds) && !(validLessonIds instanceof Set))
    fail('The current lesson list is required before importing a notebook.');
  let encoded;
  try { encoded = JSON.stringify(imported); } catch { fail('The notebook contains invalid data. Nothing was imported.'); }
  if (new TextEncoder().encode(encoded).length > NOTEBOOK_LIMITS.bytes)
    fail('The notebook is too large. Nothing was imported.');
  if (imported.completed.length > NOTEBOOK_LIMITS.completed || imported.setups.length > NOTEBOOK_LIMITS.setups || Object.keys(imported.notes).length > NOTEBOOK_LIMITS.notes)
    fail('The notebook exceeds the import limit. Nothing was imported.');

  const validIds = new Set(validLessonIds);
  const data = copy(current);
  const currentKit = normalizeKit(current.kit ?? defaultKit());
  const incomingKit = normalizeKit(imported.kit ?? defaultKit());
  const notices = [];
  const stats = {notesAdded:0, noteConflicts:0, notesUnchanged:0, unknownNotes:0, completedAdded:0, setupsAdded:0, setupsSkipped:0, kitApplied:false, kitPreserved:false};
  data.notes = {...(record(current.notes) ? current.notes : {})};
  for (const [id, text] of Object.entries(imported.notes)) {
    if (!/^[a-z0-9][a-z0-9-]{0,99}$/.test(id) || ['constructor','prototype'].includes(id) || typeof text !== 'string')
      fail('The notebook contains an invalid observation. Nothing was imported.');
    if (text.length > NOTEBOOK_LIMITS.noteChars)
      fail('An imported observation exceeds the note limit. Nothing was imported; keep the original backup separately.');
    const existing = data.notes[id] ?? '';
    if (typeof existing !== 'string') fail('A local observation has an unsupported format. Nothing was imported.');
    const merged = mergeObservation(existing, text);
    data.notes[id] = merged.text;
    if (merged.added) stats.notesAdded++;
    else stats.notesUnchanged++;
    if (merged.conflict) stats.noteConflicts++;
    if (!validIds.has(id) && text) stats.unknownNotes++;
  }
  if (Object.keys(data.notes).length > Math.max(NOTEBOOK_LIMITS.notes, Object.keys(current.notes || {}).length))
    fail('Combining these observations would exceed the notebook limit. Nothing was imported; keep both exported notebooks separately.');

  const localCompleted = Array.isArray(current.completed) ? current.completed : [];
  data.completed = [...new Set([...localCompleted, ...imported.completed].filter(id => typeof id === 'string' && validIds.has(id)))];
  stats.completedAdded = data.completed.filter(id => !localCompleted.includes(id)).length;
  data.setups = copy(Array.isArray(current.setups) ? current.setups : []);
  const known = new Set();
  for(const setup of data.setups){
    try{known.add(setupIdentity(checkedSetup(setup,currentKit,validIds),currentKit,validIds));}
    catch{/* Preserve unavailable originals without blocking a valid restore. */}
  }
  for (const value of imported.setups) {
    const setup = checkedSetup(value, incomingKit, validIds);
    const identity = setupIdentity(setup, incomingKit, validIds);
    if (known.has(identity)) { stats.setupsSkipped++; continue; }
    if (data.setups.length >= NOTEBOOK_LIMITS.mergedSetups)
      fail('Adding these setups would exceed the saved-setup limit. Nothing was imported; export your current notebook and keep this backup separately.');
    known.add(identity);
    data.setups.push(setup);
    stats.setupsAdded++;
  }

  data.kit = currentKit;
  let importedKit;
  if (imported.kit !== undefined && !same(currentKit, incomingKit)) {
    if (currentKit.useCustom || !same(currentKit, defaultKit())) {
      importedKit = copy(incomingKit);
      stats.kitPreserved = true;
      notices.push('Your current kit was kept. The different imported kit is available to export separately; imported setups retain their own kit.');
    } else {
      data.kit = incomingKit;
      stats.kitApplied = true;
      notices.push('The imported kit is now your current kit.');
    }
  }
  if (stats.noteConflicts) notices.unshift(`${stats.noteConflicts} differing observation${stats.noteConflicts === 1 ? ' was' : 's were'} appended with an Imported observation label. Your existing text was kept.`);
  if (stats.setupsSkipped) notices.push(`${stats.setupsSkipped} duplicate setup${stats.setupsSkipped === 1 ? ' was' : 's were'} already saved.`);
  if (stats.unknownNotes) notices.push(`${stats.unknownNotes} observation${stats.unknownNotes === 1 ? ' belongs' : 's belong'} to lessons outside this course version; the text was kept in your notebook export.`);
  if (!notices.length) notices.push('Notebook merged. Existing observations were kept.');
  const resultBytes = notebookBytes(data);
  const currentBytes = notebookBytes(current);
  if (resultBytes > Math.max(NOTEBOOK_LIMITS.bytes, currentBytes))
    fail('Combining these notebooks would exceed the notebook size limit. Nothing was imported; keep both exported notebooks separately.');
  return {data, notices, stats, importedKit};
}

// Two tabs can start from the same v1 notebook. Replay only this tab's edits
// onto the latest copy so an observation cannot undo a studio save (or vice versa).
export function reconcileTabs(base, draft, latest) {
  const notes = {...latest.notes};
  for (const [id, value] of Object.entries(draft.notes)) {
    if (value !== base.notes[id]) Object.defineProperty(notes, id, {
      value, enumerable:true, configurable:true, writable:true
    });
  }
  let setups = latest.setups;
  if (!same(base.setups, draft.setups)) {
    if (same(base.setups, latest.setups)) setups = draft.setups;
    else {
      // Saved setups are immutable and can have duplicate names or contents.
      const remaining = new Map();
      for (const item of base.setups) {
        const key = canonical(item);
        remaining.set(key, (remaining.get(key) || 0) + 1);
      }
      const additions = draft.setups.filter(item => {
        const key = canonical(item);
        if (!remaining.get(key)) return true;
        remaining.set(key, remaining.get(key) - 1);
        return false;
      });
      setups = latest.setups.filter(item => {
        const key = canonical(item);
        if (!remaining.get(key)) return true;
        remaining.set(key, remaining.get(key) - 1);
        return false;
      }).concat(additions);
    }
  }
  return {...latest, notes, setups, completed:[...new Set([...latest.completed, ...draft.completed])],
    kit:same(base.kit, draft.kit) ? latest.kit : draft.kit};
}
