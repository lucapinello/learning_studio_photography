import {getCameraPose} from './camera.js';
import {normalizeWindows} from './room.js';

const sourceIds = ['A', 'B', 'C', 'D'];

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
  const parts = [];
  if (x !== null && y !== null) {
    const floor = Math.hypot(x, y);
    if (floor > 0) parts.push(signed(Math.round(Math.atan2(x, -y) * 180 / Math.PI)) + '°');
    parts.push(floor.toFixed(2) + ' m on floor');
  }
  if (height !== null) parts.push(height.toFixed(2) + ' m high');
  return parts.length ? light.id + ' at ' + parts.join(', ') : '';
}

function cameraPosition(scene) {
  const {position, target, focalLength, explicit} = getCameraPose(scene);
  const lens = 'Camera ' + Number(focalLength.toFixed(1)) + ' mm';
  if (!explicit) return lens;
  const x = position[0] - target[0], y = position[1] - target[1];
  const angle = Math.round(Math.atan2(x, -y) * 180 / Math.PI);
  return lens + ' at ' + signed(angle) + '°, ' + Math.hypot(x, y).toFixed(2)
    + ' m from aim point on floor, ' + position[2].toFixed(2) + ' m high';
}

// The title and label arguments come from stock course and control definitions.
// Read numeric settings and slot letters from the scene, never saved setup or kit names.
export function keptFrameMetadata({lessonTitle, presetTitle, formLabel, poseLabel, viewLabel, scene, selected, comparisonMode}) {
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
  const exposure = [
    iso > 0 && 'ISO ' + iso,
    aperture > 0 && 'f/' + aperture,
    shutter > 0 && '1/' + shutter + ' s'
  ].filter(Boolean).join(', ');
  const details = [...new Set([lessonTitle, presetTitle, formLabel, poseLabel, viewLabel].filter(Boolean))];
  details.push(cameraPosition(scene || {}), exposure, ...lights.map(lightPosition));
  if (mode !== 'solo') {
    const windows = normalizeWindows(scene?.windows, scene?.room);
    for (const window of windows.filter(item => item.enabled)) {
      const wall = window.wall[0].toUpperCase() + window.wall.slice(1);
      details.push(wall + '-wall window ' + signed(Math.round(window.ev * 10) / 10) + ' EV');
    }
    const ambient = number(scene?.ambient);
    if (ambient > 0) details.push('Room ambient fill ' + Number(ambient.toFixed(3)));
  }
  return {
    label: comparison + ' · ' + (outputs.join(', ') || 'Flashes off'),
    detail: details.filter(Boolean).join(' · ')
  };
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

  async function keep(slot, getBlob, {label, detail}) {
    checkSlot(slot);
    if (disposed) return 'cancelled';
    if (pending[slot]) return 'busy';
    const request = {cancelled: false};
    pending[slot] = request;
    try {
      // Invoke capture in the click handler's turn, with its labels already copied.
      const blob = await getBlob();
      if (request.cancelled) return 'cancelled';
      if (!(blob instanceof Blob) || !blob.size) return 'unavailable';
      const previewUrl = urls.createObjectURL(blob);
      const replaced = frames[slot];
      frames[slot] = {previewUrl, label, detail};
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
