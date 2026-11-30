// Portable preferences shared by both portrait renderers. GPU samples and
// bounce depth do not apply to the deterministic direct-light software view.
export const RENDER_LIMITS=Object.freeze({targetSamples:[8,512],lightBounces:[1,6],renderScale:[.5,1]});
export const RENDER_PRESETS=Object.freeze({
  fast:Object.freeze({preset:'fast',targetSamples:16,lightBounces:2,renderScale:.5,lightQuality:'draft'}),
  balanced:Object.freeze({preset:'balanced',targetSamples:64,lightBounces:3,renderScale:.75,lightQuality:'balanced'}),
  high:Object.freeze({preset:'high',targetSamples:128,lightBounces:5,renderScale:1,lightQuality:'high'})
});
export const RENDER_DETAIL=Object.freeze({
  draft:Object.freeze({textureSize:512,shadowSamples:3,extraShadowSamples:0}),
  balanced:Object.freeze({textureSize:1024,shadowSamples:8,extraShadowSamples:16}),
  high:Object.freeze({textureSize:2048,shadowSamples:16,extraShadowSamples:32})
});
const number=(value,fallback,min,max,integer=false)=>{
  const n=value===null||value===''||typeof value==='boolean'?NaN:Number(value);
  const bounded=Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;
  return integer?Math.round(bounded):Math.round(bounded*100)/100;
};
export function normalizeRenderSettings(input={}){
  if(!input||typeof input!=='object'||Array.isArray(input))input={};
  const base=Object.hasOwn(RENDER_PRESETS,input.preset)?RENDER_PRESETS[input.preset]:RENDER_PRESETS.balanced;
  const settings={
    targetSamples:number(input.targetSamples,base.targetSamples,...RENDER_LIMITS.targetSamples,true),
    lightBounces:number(input.lightBounces,base.lightBounces,...RENDER_LIMITS.lightBounces,true),
    renderScale:number(input.renderScale,base.renderScale,...RENDER_LIMITS.renderScale),
    lightQuality:Object.hasOwn(RENDER_DETAIL,input.lightQuality)?input.lightQuality:base.lightQuality
  };
  const preset=Object.keys(RENDER_PRESETS).find(key=>Object.entries(settings).every(([name,value])=>RENDER_PRESETS[key][name]===value))||'custom';
  return {preset,...settings};
}

// Increasing only the target lets the GPU path tracer keep its accumulated image.
export function nextGpuSampleTarget(current) {
  const maximum = RENDER_LIMITS.targetSamples[1];
  return Math.min(maximum, Math.max(RENDER_PRESETS.balanced.targetSamples, current * 2));
}

/** Setting only a sample target must resume the existing GPU estimate. Scene
 * rebuilding is never required by a rendering preference change. */
export function renderSettingsChanges(previous,next){
  if(!previous)return {reset:true,materials:true};
  const a=normalizeRenderSettings(previous),b=normalizeRenderSettings(next);
  return {reset:a.lightBounces!==b.lightBounces||a.renderScale!==b.renderScale||a.lightQuality!==b.lightQuality,materials:a.lightQuality!==b.lightQuality};
}

/** Start with a small, inexpensive image, then refine resolution and area
 * shadows independently. Each pass reuses the same posed mesh and BVH. */
export function softwareRenderPasses(input={},aspect=.8){
  const settings=normalizeRenderSettings(input),detail=RENDER_DETAIL[settings.lightQuality];
  const ratio=Number.isFinite(aspect)&&aspect>0?Math.max(.2,Math.min(4,aspect)):.8;
  const targetHeight=Math.round(640*settings.renderScale);
  return [
    {height:96,samples:2},
    {height:Math.min(224,targetHeight),samples:Math.min(4,detail.shadowSamples)},
    {height:targetHeight,samples:detail.shadowSamples,extraShadowSamples:detail.extraShadowSamples}
  ].map(pass=>({...pass,width:Math.max(1,Math.round(pass.height*ratio))}));
}
