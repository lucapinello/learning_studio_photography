import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeRenderSettings,RENDER_PRESETS,RENDER_DETAIL,renderSettingsChanges,softwareRenderPasses} from '../dist/render-quality.js';
import {meshAppearanceKeys} from '../dist/mesh-renderer.js';
import {createCpuScene} from '../dist/mesh-cpu-renderer.js';
import {WebGLPathTracer} from '../dist/vendor/mesh-vendor.js';

test('quality preferences survive JSON roundtrips and malformed settings stay within safe budgets',()=>{
  for(const preset of Object.values(RENDER_PRESETS))assert.deepEqual(normalizeRenderSettings(JSON.parse(JSON.stringify(preset))),preset);
  for(const input of [null,[],false,'high',{targetSamples:NaN,lightBounces:Infinity,renderScale:'',lightQuality:'unknown'}])assert.deepEqual(normalizeRenderSettings(input),RENDER_PRESETS.balanced);
  assert.deepEqual(normalizeRenderSettings({preset:'high',targetSamples:9e9,lightBounces:-100,renderScale:9e9}),{preset:'custom',targetSamples:512,lightBounces:1,renderScale:1,lightQuality:'high'});
  assert.deepEqual(normalizeRenderSettings({preset:'fast',targetSamples:'64',lightBounces:2.4,renderScale:.2,lightQuality:'balanced'}),{preset:'custom',targetSamples:64,lightBounces:2,renderScale:.5,lightQuality:'balanced'});
  assert.equal(normalizeRenderSettings({preset:'constructor',lightQuality:'__proto__'}).preset,'balanced');
  assert.equal(normalizeRenderSettings({renderScale:.53}).renderScale,.53);
});

test('the pinned GPU reset immediately reopens the sample budget after a converged image changes',()=>{
  // Exercise the actual bundled vendor method without allocating a GPU. The
  // render loop's budget gate relies on samples becoming zero before the next
  // renderSample call consumes the queued render-target reset.
  const tracer=Object.create(WebGLPathTracer.prototype);
  tracer._pathTracer={samples:32};tracer._queueReset=false;
  assert.equal(tracer.samples<32,false);
  tracer.reset();
  assert.equal(tracer._queueReset,true);
  assert.equal(tracer.samples,0);
  assert.equal(tracer.samples<32,true);
});

test('raising or lowering the convergence target retains accumulated samples and geometry',()=>{
  const base=normalizeRenderSettings(),state={subject:{form:'feminine',pose:'neutral',hair:'sculpted'},render:base};
  for(const targetSamples of [8,64,512]){
    const next={...base,targetSamples};
    assert.deepEqual(renderSettingsChanges(base,next),{reset:false,materials:false});
    assert.deepEqual(meshAppearanceKeys({...state,render:next}),meshAppearanceKeys(state));
  }
});

test('changed light transport or resolution resets the estimate without forcing texture uploads',()=>{
  const base=normalizeRenderSettings();
  for(const next of [{...base,lightBounces:6},{...base,renderScale:1}])assert.deepEqual(renderSettingsChanges(base,next),{reset:true,materials:false});
  assert.deepEqual(renderSettingsChanges(base,{...base,lightQuality:'high'}),{reset:true,materials:true});
});

test('software detail changes real area-light visibility queries',()=>{
  const state={ambient:0,lights:[{on:true,modifier:'softbox',size:.65,x:0,y:0,z:1.5,target:[0,2,1],ev:0,gel:'#ffffff'}],windows:[],camera:{iso:100,aperture:5.6,shutter:160},room:{width:4,depth:4,height:3,backdropY:2},background:.18};
  for(const detail of Object.values(RENDER_DETAIL)){
    let queries=0;const mesh={hit:()=>null,transmission:()=>{queries++;return 1;}};
    const scene=createCpuScene(null,state,{samples:detail.shadowSamples,extraShadowSamples:detail.extraShadowSamples,mesh});
    const rgb=scene.trace([0,0,1],[0,1,0]);
    assert.ok(rgb.every(value=>Number.isFinite(value)&&value>0));
    assert.equal(queries,detail.shadowSamples);
  }
});

test('software passes show an inexpensive first image and honor final resolution and shadow detail',()=>{
  for(const preset of Object.values(RENDER_PRESETS)){
    const passes=softwareRenderPasses(preset,.8),first=passes[0],last=passes.at(-1);
    assert.ok(first.width*first.height*first.samples<144*115*8/5,'First image uses under a fifth of the previous primary/shadow sample budget');
    assert.equal(last.height,640*preset.renderScale);
    assert.equal(last.samples,RENDER_DETAIL[preset.lightQuality].shadowSamples);
    assert.equal(last.extraShadowSamples,RENDER_DETAIL[preset.lightQuality].extraShadowSamples);
    assert.ok(passes.slice(0,-1).every(pass=>!pass.extraShadowSamples));
    assert.ok(passes.every((pass,index)=>index===0||pass.height>=passes[index-1].height&&pass.samples>=passes[index-1].samples));
  }
  assert.deepEqual(softwareRenderPasses({},NaN),softwareRenderPasses({},.8));
});

test('final softbox refinement spends extra rays only on varying light visibility',()=>{
  const light={on:true,modifier:'softbox',size:.65,x:0,y:0,z:1.5,target:[0,2,1],ev:0};
  const state={lights:[light],ambient:0,windows:[],background:.18,room:{width:4,depth:4,height:3,backdropY:2}};
  function measure(visibility,extraShadowSamples,modifier='softbox',samples=8){
    let rays=0;
    const mesh={hit:()=>null,transmission:(_point,direction)=>{rays++;return visibility(direction);}};
    const scene=createCpuScene(null,{...state,lights:[{...light,modifier}]},{samples,extraShadowSamples,mesh});
    const rgb=scene.trace([0,0,1],[0,1,0]);
    return {rays,rgb};
  }
  for(const uniform of [0,.4,1]){
    const base=measure(()=>uniform,0),refined=measure(()=>uniform,16);
    assert.equal(refined.rays,8);
    assert.deepEqual(refined.rgb,base.rgb);
  }
  const edge=direction=>direction[0]<0?0:1;
  const litSide=measure(edge,16),otherSide=measure(direction=>1-edge(direction),16);
  assert.equal(litSide.rays,24);
  // Scaling visibility scales radiance even when both calls refine their edges.
  const halfStrength=measure(direction=>edge(direction)*.5,16);
  assert.equal(halfStrength.rays,24);
  assert.equal(otherSide.rays,24);
  for(let c=0;c<3;c++){
    assert.ok(litSide.rgb[c]>0&&otherSide.rgb[c]>0);
    assert.ok(Math.abs(litSide.rgb[c]/2-halfStrength.rgb[c])<1e-12);
  }
  assert.equal(measure(edge,16,'bare').rays,1);
  for(const {shadowSamples,extraShadowSamples} of Object.values(RENDER_DETAIL)){
    assert.equal(measure(edge,extraShadowSamples,'softbox',shadowSamples).rays,shadowSamples+extraShadowSamples);
    const dark=measure(()=>0,extraShadowSamples,'softbox',shadowSamples);
    assert.deepEqual(dark,{rays:shadowSamples,rgb:[0,0,0]});
    const mesh={hit:()=>null,transmission:()=>assert.fail('Disabled sources should not cast rays')};
    const unlit=createCpuScene(null,{...state,lights:[{...light,on:false}]},{mesh,samples:shadowSamples,extraShadowSamples});
    assert.deepEqual(unlit.trace([0,0,1],[0,1,0]),[0,0,0]);
  }
});

test('the last software floor pass checks for light through narrow gaps under a sitter',()=>{
  const state={lights:[{on:true,x:0,y:-.4,z:1.5,target:[0,0,0],modifier:'softbox',size:.65,ev:0}],ambient:0};
  function sample(extraShadowSamples,blocked){
    let rays=0;
    const mesh={hit:()=>null,transmission:()=>++rays<=blocked?0:1};
    const world=createCpuScene(null,state,{samples:8,extraShadowSamples,mesh});
    const rgb=world.trace([0,0,1],[0,0,-1]);
    return {rays,rgb};
  }
  assert.deepEqual(sample(0,8),{rays:8,rgb:[0,0,0]});
  const floor=sample(16,8);
  assert.equal(floor.rays,72);assert.ok(floor.rgb.every(c=>c>0));
  assert.equal(sample(16,0).rays,8);
  assert.deepEqual(sample(16,Infinity).rgb,[0,0,0]);
});
