// Comparisons change only the displayed contributions, never the saved setup.
export function resumeKitComparison(mode, selected, kit) {
  return kit.useCustom && !kit.assignments[selected] ? '' : mode;
}

export function comparisonScene(scene, mode = '', selected = 'A') {
  return {...scene, ...(mode==='solo'?{ambient:0,windows:(scene.windows||[]).map(window=>({...window,enabled:false}))}:{}), lights: scene.lights.map(light => ({...light,
    on: light.on !== false && (mode === 'without' ? light.id !== selected : mode === 'solo' ? light.id === selected : true)
  }))};
}

export function describePortraitRender(render) {
  const formats = {
    gpu: ['WebGL path tracing', 'webgl'],
    cpu: ['Direct-light software', 'software'],
    basic: ['Compatibility preview', 'compatibility']
  };
  if (!render || !Object.hasOwn(formats, render.path)) return {facts: {}, suffix: ''};
  const [renderer, slug] = formats[render.path];
  const facts = {renderer};
  let suffix = '-' + slug;
  if (render.path === 'gpu' && Number.isFinite(render.samples) && render.samples >= 1) {
    const count = render.samples;
    facts.samples = count + (count === 1 ? ' sample' : ' samples');
    if (!Number.isInteger(count)) facts.samples += ' (frame average during a tiled pass)';
    suffix += '-' + count + 'spp';
  }
  return {facts, suffix};
}

// The caller supplies the stock study ID and displayed pose label, including for imported setups.
export function portraitFilename(studyId, form, poseLabel, mode, selected, capturedAt = new Date(), render) {
  const model = form === 'feminine' ? 'female' : 'male';
  const pose = poseLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const source = selected.toLowerCase();
  let comparison = 'full-setup';
  if (mode === 'solo') comparison = `only-${source}`;
  if (mode === 'without') comparison = `without-${source}`;
  const timestamp = capturedAt.toISOString().replace(/[-:.]/g, '');
  return `portrait-${studyId}-${model}-${pose}-${comparison}${describePortraitRender(render).suffix}-${timestamp}.png`;
}

export const BACKDROPS = {
  black: {label:'Black seamless', reflectance:.025, style:'paper', tint:'#ffffff'},
  gray: {label:'Gray seamless', reflectance:.18, style:'paper', tint:'#ffffff'},
  white: {label:'White seamless', reflectance:.75, style:'paper', tint:'#ffffff'},
  canvas: {label:'Textured gray canvas', reflectance:.25, style:'canvas', tint:'#ffffff'},
  plaster: {label:'Warm plaster', reflectance:.4, style:'plaster', tint:'#d7bca1'}
};

export function applyBackdrop(scene, id) {
  const preset = BACKDROPS[id];
  if (!preset) return scene;
  return {...scene, background:preset.reflectance, backdrop:{style:preset.style,tint:preset.tint}, backdropPreset:id};
}
