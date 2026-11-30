// Comparisons change only the displayed contributions, never the saved setup.
export function resumeKitComparison(mode, selected, kit) {
  return kit.useCustom && !kit.assignments[selected] ? '' : mode;
}

export function comparisonScene(scene, mode = '', selected = 'A') {
  return {...scene, ...(mode==='solo'?{ambient:0,windows:(scene.windows||[]).map(window=>({...window,enabled:false}))}:{}), lights: scene.lights.map(light => ({...light,
    on: light.on !== false && (mode === 'without' ? light.id !== selected : mode === 'solo' ? light.id === selected : true)
  }))};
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
