import {normalizeRenderSettings,RENDER_PRESETS,RENDER_DETAIL} from './render-quality.js?v=0.7.0';

const option=(value,label,current)=>`<option value="${value}" ${String(value)===String(current)?'selected':''}>${label}</option>`;
export function renderDetailNote(lightQuality){
  const detail=RENDER_DETAIL[lightQuality];
  const count=detail.shadowSamples;
  const softbox=detail.extraShadowSamples?`${count} base rays per softbox, up to ${count+detail.extraShadowSamples} at shadow edges`:`${count} rays per softbox`;
  const hair = lightQuality === 'draft' ? '' : ' It then refines fine dark lines in the hair.';
  return `${detail.textureSize} px GPU textures · Software uses ${softbox} in the final pass.${hair}`;
}
export function renderingControls(input,engine='auto',fixedEngine=false){
  const s=normalizeRenderSettings(input);
  return `<div class="render-settings-grid">
    <label class="control-field">Quality preset<select id="render-preset" data-render="preset">${[['fast','Fast preview'],['balanced','Balanced'],['high','High quality'],['custom','Custom']].map(([value,label])=>option(value,label,s.preset)).join('')}</select></label>
    <label class="control-field">Preview engine<select id="preview-engine" data-render="engine"${fixedEngine?' disabled':''}>${option('auto','Automatic · GPU preferred',engine)}${option('software','Software · direct light',engine)}</select></label>
    <label class="control-field">Target samples <span class="small">GPU · 8 to 512</span><input id="render-samples" data-render="targetSamples" type="number" min="8" max="512" step="1" value="${s.targetSamples}"></label>
    <label class="control-field">Light bounces <span class="small">GPU · 1 to 6</span><input id="render-bounces" data-render="lightBounces" type="number" min="1" max="6" step="1" value="${s.lightBounces}"></label>
    <label class="control-field render-span">Resolution <output id="render-scale-value">${Math.round(s.renderScale*100)}%</output><input id="render-scale" data-render="renderScale" type="range" min=".5" max="1" step=".01" value="${s.renderScale}"></label>
    <label class="control-field render-span">Light / surface detail<select id="render-detail" data-render="lightQuality">${option('draft','Draft',s.lightQuality)}${option('balanced','Balanced',s.lightQuality)}${option('high','High',s.lightQuality)}</select></label>
  </div><p id="render-detail-note" class="small">${renderDetailNote(s.lightQuality)}</p>
  <p class="small">More samples smooth GPU noise. More bounces refine room reflections. Lower resolution speeds up both engines. Software uses direct light; samples and bounces apply only to GPU.</p><p class="small">Your choices are saved in this browser. The image starts small and refines while the setup is still.</p>`;
}

export function updateRenderSetting(settings,key,value){
  if(key==='preset')return Object.hasOwn(RENDER_PRESETS,value)?normalizeRenderSettings(RENDER_PRESETS[value]):normalizeRenderSettings(settings);
  return normalizeRenderSettings({...settings,[key]:value});
}
