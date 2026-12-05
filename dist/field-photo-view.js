// Field exposures stay in a per-lesson session. Only blob URLs are used for image sources.
const sessions = new Map();
const types = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';
const formatHint = 'Choose a JPEG, PNG or WebP export of your photograph.';

async function photoType(file) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v)) return 'image/png';
  if (String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP') return 'image/webp';
  return '';
}

async function decodePhoto(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return {width: image.naturalWidth, height: image.naturalHeight};
}

export function createFieldPhotoSession(count, {urls = URL, decode = decodePhoto} = {}) {
  const frames = Array(count).fill(null);
  const pending = Array(count).fill(null);
  const errors = Array(count).fill('');
  const listeners = new Set();
  const view = {active: 0, pair: '', zoom: false, x: 50, y: 50, aspect: 0};
  const notify = () => listeners.forEach(fn => fn());

  function cancel(index) {
    const previous = pending[index];
    if (previous?.src) urls.revokeObjectURL(previous.src);
    pending[index] = null;
  }

  async function replace(index, file) {
    cancel(index);
    const request = {src: null};
    pending[index] = request;
    errors[index] = '';
    notify();
    try {
      const type = await photoType(file);
      if (pending[index] !== request) return;
      if (!type) {
        errors[index] = formatHint;
        return;
      }
      request.src = urls.createObjectURL(file.slice(0, file.size, type));
      const {width, height} = await decode(request.src);
      if (pending[index] !== request) return;
      if (!(width > 0 && height > 0)) throw new Error('Missing image dimensions');
      const previous = frames[index];
      frames[index] = {src: request.src, width, height, name: String(file.name || '').split(/[\\/]/).pop()};
      request.src = null; // The frame now owns the URL.
      if (previous) urls.revokeObjectURL(previous.src);
      if (!view.aspect) view.aspect = Math.max(.65, Math.min(1.85, width / height));
    } catch {
      if (pending[index] === request) errors[index] = 'This file could not be opened. ' + formatHint;
    } finally {
      if (pending[index] === request) {
        cancel(index);
        notify();
      }
    }
  }

  function remove(index) {
    cancel(index);
    if (frames[index]) urls.revokeObjectURL(frames[index].src);
    frames[index] = null;
    errors[index] = '';
    if (!frames.some(Boolean)) Object.assign(view, {active: 0, pair: '', zoom: false, x: 50, y: 50, aspect: 0});
  }

  return {
    frames, pending, errors, view, replace,
    clear(index) { remove(index); notify(); },
    clearAll() { frames.forEach((_, i) => remove(i)); notify(); },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  };
}

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function button(text, accessibleName) {
  const element = node('button', text, 'quiet');
  element.type = 'button';
  if (accessibleName) element.setAttribute('aria-label', accessibleName);
  return element;
}

const sessionHint = 'Choose JPEG, PNG or WebP exports with matching framing. Photos stay in this tab until you clear them or reload.';

export function mountFieldPhotoView(host, settings) {
  if (!settings.groups) return mountPhotoSet(host, settings);
  host.replaceChildren(node('p', sessionHint, 'small'));
  const detach = settings.groups.map(group => {
    const container = node('div');
    host.append(container);
    return mountPhotoSet(container, {...group, id: settings.id + '/' + group.id}, true);
  });
  return () => detach.forEach(remove => remove());
}

function mountPhotoSet(host, {id, slots, prompt, pairs = [], heading = 'Compare your photographs', clearLabel = 'Clear all photographs'}, grouped = false) {
  if (!sessions.has(id)) sessions.set(id, createFieldPhotoSession(slots.length));
  const session = sessions.get(id);
  const {frames, pending, errors, view} = session;
  const listeners = new AbortController();
  const on = (target, type, fn) => target.addEventListener(type, fn, {signal: listeners.signal});
  const section = node('section', '', 'field-photo-view');
  const title = node('h2', heading);
  title.id = grouped ? 'field-photo-heading-' + id : 'field-photo-heading';
  section.setAttribute('aria-labelledby', title.id);
  section.append(title);
  if (prompt) section.append(node('p', prompt));
  if (!grouped) section.append(node('p', sessionHint, 'small'));
  const picker = node('details', '', 'field-photo-picker');
  picker.open = !frames.some(Boolean);
  picker.append(node('summary', 'Add or replace photographs'));
  const rows = slots.map((label, i) => {
    const row = node('div', '', 'field-photo-row');
    const name = node('strong', label);
    const input = node('input');
    input.type = 'file';
    input.accept = types;
    input.hidden = true;
    input.setAttribute('aria-label', label);
    const choose = button('Choose photo');
    const remove = button('Remove', 'Remove ' + label);
    const status = node('span', '', 'field-photo-status small');
    status.setAttribute('role', 'status');
    on(choose, 'click', () => input.click());
    on(input, 'change', () => {
      const file = input.files[0];
      input.value = ''; // The same file can be selected again after a failed decode.
      if (file) session.replace(i, file);
    });
    on(remove, 'click', () => { choose.focus(); session.clear(i); });
    row.append(name, choose, remove, status, input);
    picker.append(row);
    return {choose, remove, status};
  });
  const clear = button(clearLabel);
  on(clear, 'click', () => { picker.querySelector('summary').focus(); session.clearAll(); });
  picker.append(clear);
  section.append(picker);

  const comparison = node('div', '', 'field-photo-comparison');
  const filter = node('label', 'Compare', 'field-photo-pair');
  const select = node('select');
  select.append(new Option('All loaded photographs', ''));
  pairs.forEach(({label}, i) => select.append(new Option(label, String(i))));
  filter.append(select);
  const caption = node('p', '', 'field-photo-caption');
  caption.setAttribute('aria-live', 'polite');
  const boundary = node('p', '', 'small');
  const stage = button('', 'Magnify a point in this photograph');
  stage.className = 'field-photo-stage';
  const images = slots.map(label => {
    const image = node('img');
    image.alt = label;
    image.draggable = false;
    stage.append(image);
    return image;
  });
  const choices = node('div', '', 'field-photo-choices');
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Displayed photograph');
  const switches = slots.map((label, i) => {
    const control = button(label);
    on(control, 'click', () => { view.active = i; refresh(); });
    choices.append(control);
    return control;
  });
  on(choices, 'keydown', event => {
    const available = choicesForView();
    if (available.length < 2) return;
    const current = available.indexOf(view.active);
    let next;
    if (event.key === 'ArrowRight') next = available[(current + 1) % available.length];
    else if (event.key === 'ArrowLeft') next = available[(current - 1 + available.length) % available.length];
    else if (event.key === 'Home') next = available[0];
    else if (event.key === 'End') next = available.at(-1);
    else return;
    event.preventDefault();
    view.active = next;
    refresh();
    switches[next].focus();
  });
  on(select, 'change', () => {
    view.pair = select.value;
    if (view.pair !== '') view.active = pairs[Number(view.pair)].slots[0];
    refresh();
  });

  const zoom = button('2× detail');
  on(zoom, 'click', () => { view.zoom = !view.zoom; refresh(); });
  on(stage, 'click', event => {
    if (!view.zoom && event.detail > 0) {
      // At 2×, the chosen point is centred wherever the frame boundaries permit.
      const box = stage.getBoundingClientRect();
      const origin = (value, start, size) => Math.min(100, Math.max(0, Math.round(200 * (value - start) / size - 50)));
      view.x = origin(event.clientX, box.left, box.width);
      view.y = origin(event.clientY, box.top, box.height);
    }
    view.zoom = !view.zoom;
    refresh();
  });
  const crop = node('div', '', 'field-photo-crop');
  const sliders = ['x','y'].map(axis => {
    const label = node('label', axis === 'x' ? 'Horizontal crop' : 'Vertical crop');
    const slider = node('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    on(slider, 'input', () => { view[axis] = Number(slider.value); refresh(); });
    label.append(slider);
    crop.append(label);
    return slider;
  });
  comparison.append(filter, caption, stage, choices, zoom, crop, boundary);
  // A proof uses the same in-memory exports as the viewer. No additional files
  // or names are persisted when a learner changes the comparison or clears it.
  const round=id==='linkedin-portrait';
  const proof=node('details','','delivery-proof');
  const proofGrid=node('div','',round?'proof-grid round-proof':'proof-grid');
  proof.append(node('summary',round?'Check both at 80 px':'View side by side'),proofGrid);
  if(round)proof.append(node('p','Centred circular crops at 80 CSS pixels. Check the hairline, chin and both eyes.','small'));
  if(id==='corporate-headshot')proof.append(node('p','Compare the size of each head and the height of the eyes. Export matching crops before you judge the pair.','small'));
  const proofs=[0,1].map(()=>{
    const figure=node('figure'),image=node('img'),label=node('figcaption');
    figure.append(image,label);proofGrid.append(figure);
    return {image,label};
  });
  comparison.append(proof);
  section.append(comparison);
  host.replaceChildren(section);

  function choicesForView() {
    if (view.pair !== '') {
      const pair = pairs[Number(view.pair)];
      if (pair?.slots.every(i => frames[i])) return pair.slots;
      view.pair = '';
    }
    return frames.flatMap((frame, i) => frame ? [i] : []);
  }

  function refresh() {
    const available = choicesForView();
    if (!available.includes(view.active)) view.active = available[0] ?? 0;
    rows.forEach(({choose, remove, status}, i) => {
      const action = frames[i] ? 'Replace' : 'Choose photo';
      choose.textContent = action;
      choose.setAttribute('aria-label', action + ' for ' + slots[i]);
      remove.hidden = !frames[i] && !pending[i];
      const loaded = frames[i] ? (frames[i].name || 'Photo ready') : '';
      const feedback = errors[i] || (pending[i] ? 'Opening…' : '');
      const state = [loaded, feedback].filter(Boolean).join(' · ');
      if (status.textContent !== state) status.textContent = state;
    });
    clear.hidden = !frames.some(Boolean) && !pending.some(Boolean);
    comparison.hidden = !available.length;
    proof.hidden=available.length!==2;
    if(proof.hidden)proof.open=false;
    proofs.forEach(({image,label},i)=>{
      const index=available[i],src=proof.hidden?'':frames[index]?.src;
      if(src&&image.getAttribute('src')!==src)image.src=src;
      if(!src)image.removeAttribute('src');
      image.alt=label.textContent=src?slots[index]:'';
    });
    filter.hidden = !pairs.length || frames.filter(Boolean).length < 2;
    pairs.forEach(({slots: indexes}, i) => { select.options[i + 1].disabled = !indexes.every(n => frames[n]); });
    select.value = view.pair;
    images.forEach((image, i) => {
      const src = frames[i]?.src;
      if (src && image.getAttribute('src') !== src) image.src = src;
      else if (!src && image.hasAttribute('src')) image.removeAttribute('src');
      image.hidden = !src || i !== view.active;
      switches[i].hidden = !available.includes(i);
      switches[i].setAttribute('aria-pressed', String(i === view.active));
    });
    choices.hidden = available.length < 2;
    if (!available.length) return;
    const label = slots[view.active];
    if (caption.textContent !== label) caption.textContent = label;
    stage.style.aspectRatio = String(view.aspect);
    stage.style.setProperty('--frame-width', (view.aspect * 60) + 'vh');
    stage.style.setProperty('--photo-scale', view.zoom ? '2' : '1');
    stage.style.setProperty('--photo-origin', view.x + '% ' + view.y + '%');
    stage.setAttribute('aria-label', view.zoom ? 'Show full photograph' : 'Magnify a point in ' + label);
    zoom.setAttribute('aria-pressed', String(view.zoom));
    crop.hidden = !view.zoom;
    sliders[0].value = String(view.x);
    sliders[1].value = String(view.y);
    const first = frames[available[0]];
    const differentCrops = available.some(i => Math.abs(frames[i].width / frames[i].height - first.width / first.height) > .015);
    boundary.hidden = !differentCrops;
    boundary.textContent = differentCrops ? 'These files have different proportions. Export the same crop to line up a shadow or highlight across frames.' : '';
  }
  const unsubscribe = session.subscribe(refresh);
  refresh();
  return () => { unsubscribe(); listeners.abort(); };
}
