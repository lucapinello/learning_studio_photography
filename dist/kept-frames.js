import {getCameraPose} from './camera.js?v=0.7.63';
import {normalizeRoom,normalizeWindows} from './room.js';
import {describePortraitRender} from './study-state.js?v=0.7.44';

const sourceIds = ['A', 'B', 'C', 'D'];
const modifierLabels = {softbox: 'softbox', bare: 'bare flash', grid: 'grid', snoot: 'snoot'};

function number(value) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null;
  const result = Number(value);
  return Number.isFinite(result) ? result : null;
}

function signed(value) {
  if (value === 0) return '0';
  return (value > 0 ? '+' : '−') + Math.abs(value);
}

function lightPosition(light) {
  const x = number(light.x), y = number(light.y), height = number(light.z);
  const parts = {};
  if (x !== null && y !== null) {
    const floor = Math.hypot(x, y);
    if (floor > 0) parts.direction = signed(Math.round(Math.atan2(x, -y) * 180 / Math.PI)) + '°';
    parts.distance = floor.toFixed(2) + ' m on floor';
  }
  if (height !== null) parts.height = height.toFixed(2) + ' m high';
  return parts;
}

function lightSettings(light) {
  const settings = {};
  if (Object.hasOwn(modifierLabels, light.modifier)) {
    settings.modifier = modifierLabels[light.modifier];
    if (light.modifier === 'softbox') {
      const size = number(light.size);
      if (size >= .1 && size <= 2.4) settings.diameter = Number((size * 100).toFixed(1)) + ' cm softbox';
      settings.fabricGrid = 'fabric grid ' + (light.grid === true ? 'on' : 'off');
    }
    if (light.modifier !== 'softbox' || light.grid === true) {
      const beam = number(light.beam);
      if (beam >= 8 && beam <= 175) settings.beam = 'beam ' + Number(beam.toFixed(1)) + '°';
    }
  }
  if (Array.isArray(light.target) && light.target.length === 3) {
    const [x, depth, height] = light.target.map(number);
    if (x !== null) settings.aimX = 'aim offset ' + signed(Number(x.toFixed(2))) + ' m';
    if (depth !== null) settings.aimDepth = 'aim depth ' + signed(Number(depth.toFixed(2))) + ' m';
    if (height !== null) settings.aimHeight = 'aim height ' + height.toFixed(2) + ' m';
  }
  return settings;
}

function cameraPosition(scene) {
  const {position, target, focalLength, explicit} = getCameraPose(scene);
  const x = position[0] - target[0], y = position[1] - target[1];
  const angle = signed(Math.round(Math.atan2(x, -y) * 180 / Math.PI)) + '°';
  const lens = Number(focalLength.toFixed(1)) + ' mm';
  const distance = Math.hypot(x, y).toFixed(2) + ' m';
  const height = position[2].toFixed(2) + ' m';
  return {
    detail: 'Camera ' + lens + (explicit ? ` at ${angle}, ${distance} from aim point on floor, ${height} high` : ''),
    facts: {direction: 'Camera ' + angle, lens: lens + ' lens', distance: 'Camera ' + distance + ' on floor',
      height: 'Camera ' + height + ' high', aimHeight: 'Camera aim ' + target[2].toFixed(2) + ' m high'}
  };
}

// The title and label arguments come from stock course and control definitions.
// Read numeric settings and slot letters from the scene, never saved setup or kit names.
export function keptFrameMetadata({lessonTitle, presetTitle, formLabel, poseLabel, viewLabel, draft=false, scene, selected, comparisonMode}) {
  const source = sourceIds.includes(selected) ? selected : null;
  const mode = source ? comparisonMode : '';
  const comparison = mode === 'solo' ? source + ' only' : mode === 'without' ? 'Without ' + source : 'Full setup';
  const sources = Array.isArray(scene?.lights) ? scene.lights : [];
  const lights = sources.filter(light => sourceIds.includes(light?.id) && light.on !== false
    && (mode !== 'solo' || light.id === source) && (mode !== 'without' || light.id !== source));
  const outputs = lights.map(light => {
    const ev = number(light.ev);
    return ev === null ? light.id : light.id + ' ' + signed(Math.round(ev * 10) / 10) + ' EV';
  });
  const camera = scene?.camera || {};
  const iso = number(camera.iso), aperture = number(camera.aperture), shutter = number(camera.shutter);
  const exposure = {iso: iso > 0 && 'ISO ' + iso, aperture: aperture > 0 && 'f/' + aperture,
    shutter: shutter > 0 && '1/' + shutter + ' s'};
  const placement = cameraPosition(scene || {});
  const facts = {pose: poseLabel, model: formLabel, view: viewLabel, ...placement.facts, ...exposure};
  const details = [...new Set([lessonTitle, presetTitle, formLabel, poseLabel, viewLabel].filter(Boolean))];
  const tone=scene?.subject?.hairTone;
  const hair=scene?.subject?.hair==='none'?'Hair off':
    ['dark','chestnut','light'].includes(tone)?tone[0].toUpperCase()+tone.slice(1)+' hair':'';
  if(hair){facts.hair=hair;details.push(hair);}
  const room=normalizeRoom(scene?.room);
  facts.wall='Back wall '+room.backdropY.toFixed(2)+' m';
  facts.dimensions='Room '+[room.width,room.depth,room.height].map(n=>n.toFixed(2)).join(' × ')+' m';
  details.push(facts.wall,facts.dimensions);
  if(draft)details.unshift('Draft captured while refining');
  details.push(placement.detail, Object.values(exposure).filter(Boolean).join(', '));
  for (const light of lights) {
    const position = lightPosition(light), parts = Object.values(position);
    if (parts.length) details.push(light.id + ' at ' + parts.join(', '));
    const settings = lightSettings(light);
    const description = [settings.diameter || settings.modifier, settings.fabricGrid, settings.beam,
      settings.aimX, settings.aimDepth, settings.aimHeight].filter(Boolean);
    if (description.length) details.push(light.id + ' ' + description.join(', '));
    for (const [key, value] of Object.entries({...position, ...settings})) facts[light.id + '.' + key] = light.id + ' ' + value;
  }
  if (mode !== 'solo') {
    const windows = normalizeWindows(scene?.windows, scene?.room);
    const windowLabels = [];
    for (const window of windows.filter(item => item.enabled)) {
      const wall = window.wall[0].toUpperCase() + window.wall.slice(1);
      windowLabels.push(wall + '-wall window ' + signed(Math.round(window.ev * 10) / 10) + ' EV');
    }
    details.push(...windowLabels);
    facts.windowCount = windowLabels.length ? windowLabels.length + (windowLabels.length === 1 ? ' window on' : ' windows on') : 'Windows off';
    windowLabels.forEach((label, index) => { facts['window.' + index] = label; });
    const ambient = number(scene?.ambient);
    facts.ambient = ambient > 0 ? 'Room ambient fill ' + Number(ambient.toFixed(3)) : 'Room ambient fill off';
    if (ambient > 0) details.push(facts.ambient);
  }
  return {
    draft, lessonTitle, label: comparison + ' · ' + (outputs.join(', ') || 'Flashes off'),
    detail: details.filter(Boolean).join(' · '),
    facts
  };
}

export function keptFrameSummary(frames,{differenceFirst=false}={}) {
  const labels = frames.map(frame => frame?.label || '');
  const [first, second] = frames;
  if (!first || !second || first.label !== second.label) return {labels, note: ''};
  const key = Object.keys(first.facts || {}).find(name => first.facts[name] && second.facts?.[name]
    && first.facts[name] !== second.facts[name]);
  if (key) return {labels: frames.map(frame => differenceFirst
    ? frame.facts[key] + ' · ' + frame.label : frame.label + ' · ' + frame.facts[key]), note: ''};
  return {labels, note: 'The settings shown in these summaries match.'};
}

export function createKeptFrames(urls = URL) {
  const frames = [null, null];
  const pending = [null, null];
  let disposed = false;

  function checkSlot(slot) {
    if (slot !== 0 && slot !== 1) throw new RangeError('Frame slot must be 0 or 1.');
  }

  function isPending(slot) {
    checkSlot(slot);
    return pending[slot] !== null;
  }

  async function keep(slot, getBlob, {label, detail, facts, draft, lessonTitle}) {
    checkSlot(slot);
    if (disposed) return 'cancelled';
    if (pending[slot]) return 'busy';
    const capturedFacts = {...facts};
    const request = {cancelled: false};
    pending[slot] = request;
    try {
      // Invoke capture in the click handler's turn, with its labels already copied.
      const capture = await getBlob();
      if (request.cancelled) return 'cancelled';
      const blob = capture instanceof Blob ? capture : capture?.blob;
      if (!(blob instanceof Blob) || !blob.size) return 'unavailable';
      const renderFacts = describePortraitRender(capture?.render).facts;
      const frameDetail = [detail, ...Object.values(renderFacts)].filter(Boolean).join(' · ');
      const previewUrl = urls.createObjectURL(blob);
      const replaced = frames[slot];
      frames[slot] = Object.freeze({previewUrl, label, draft, lessonTitle, detail: frameDetail, facts: Object.freeze({...capturedFacts, ...renderFacts})});
      if (replaced) urls.revokeObjectURL(replaced.previewUrl);
      return 'saved';
    } catch {
      return request.cancelled ? 'cancelled' : 'unavailable';
    } finally {
      if (pending[slot] === request) pending[slot] = null;
    }
  }

  function clear(slot) {
    checkSlot(slot);
    if (pending[slot]) {
      pending[slot].cancelled = true;
      pending[slot] = null;
    }
    if (frames[slot]) urls.revokeObjectURL(frames[slot].previewUrl);
    frames[slot] = null;
  }

  function dispose() {
    disposed = true;
    clear(0);
    clear(1);
  }

  return {frames, keep, clear, dispose, isPending};
}
