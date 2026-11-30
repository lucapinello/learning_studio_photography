import test from 'node:test';
import assert from 'node:assert/strict';
import {createPortraitRenderer} from '../dist/portrait-renderer.js';

function canvasFixture(){
 const output={textContent:''},stage={textContent:''},overlay={hidden:false,style:{},querySelector:()=>stage},reason={hidden:true,textContent:''};
 const parent={current:null,querySelector:s=>s==='[data-portrait-status]'?output:s==='[data-portrait-loader]'?overlay:s==='[data-renderer-reason]'?reason:null};
 const make=()=>({parentElement:parent,dataset:{},offsetTop:40,clientHeight:400,setAttribute(){},cloneNode:make,replaceWith(next){parent.current=next;}});
 parent.current=make();return {parent,output,overlay,stage};
}
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const flush=()=>new Promise(resolve=>setImmediate(resolve));

test('GPU build failure renders the newest queued state in the software fallback',async()=>{
 const fixture=canvasFixture(),build=deferred(),seen=[];let calls=0;
 const renderer=createPortraitRenderer({
  loadGpu:async()=>({createMeshPortraitRenderer:()=>({update(){return ++calls===1?build.promise:Promise.resolve({cancelled:true});},dispose(){}})}),
  loadCpu:async()=>({createMeshCpuPortraitRenderer:()=>({update(state){seen.push(state);return {cancelled:false};},dispose(){}})})
 });
 const older=renderer.renderPortrait(fixture.parent.current,{id:'older'});await flush();
 const newest=renderer.renderPortrait(fixture.parent.current,{id:'newest'});await flush();
 build.reject(Error('Shadow worker failed'));await Promise.all([older,newest]);
 assert.deepEqual(seen,[{id:'newest'}]);assert.equal(fixture.parent.current.dataset.renderer,'cpu');renderer.disposePortraits();
});

test('a lost GPU canvas shows loading again until its replacement produces a first image',async()=>{
 const fixture=canvasFixture(),cpuReady=deferred();let gpuOptions,cpuOptions;
 const renderer=createPortraitRenderer({
  loadGpu:async()=>({createMeshPortraitRenderer:(canvas,options)=>{gpuOptions=options;return {update(){options.onStatus('Detailed portrait ready');return {cancelled:false};},dispose(){}};}}),
  loadCpu:async()=>({createMeshCpuPortraitRenderer:async(canvas,options)=>{cpuOptions=options;await cpuReady.promise;return {update(){options.onStatus('Detailed model · software, direct light');return {cancelled:false};},dispose(){}};}})
 });
 await renderer.renderPortrait(fixture.parent.current,{id:'scene'});assert.equal(fixture.overlay.hidden,true);
 gpuOptions.onError(Error('WebGL context lost'));await flush();assert.equal(fixture.overlay.hidden,false);assert.match(fixture.output.textContent,/Software/);
 cpuReady.resolve();await flush();assert.equal(fixture.overlay.hidden,true);assert.match(fixture.output.textContent,/direct light/);renderer.disposePortraits();
});

test('retaining a preset canvas reuses its controller and explicit software selection replaces it',async()=>{
 const fixture=canvasFixture();let gpuCreates=0,cpuCreates=0,disposals=0;
 const controller=()=>({update(){return {cancelled:false};},dispose(){disposals++;}});
 const renderer=createPortraitRenderer({loadGpu:async()=>({createMeshPortraitRenderer:()=>{gpuCreates++;return controller();}}),loadCpu:async()=>({createMeshCpuPortraitRenderer:()=>{cpuCreates++;return controller();}})});
 await renderer.renderPortrait(fixture.parent.current,{preset:1});renderer.disposePortraits({except:fixture.parent.current});
 await renderer.renderPortrait(fixture.parent.current,{preset:2});assert.equal(gpuCreates,1);assert.equal(disposals,0);
 await renderer.renderPortrait(fixture.parent.current,{preset:2},{engine:'software'});assert.equal(cpuCreates,1);assert.equal(disposals,1);
 renderer.disposePortraits();assert.equal(disposals,2);
});

test('the selected model starts downloading while its renderer module is still loading',async()=>{
 const fixture=canvasFixture(),moduleReady=deferred(),warmed=[];
 const renderer=createPortraitRenderer({
  warmCharacter:async form=>{warmed.push(form);},
  loadGpu:()=>moduleReady.promise
 });
 const drawing=renderer.renderPortrait(fixture.parent.current,{subject:{form:'feminine'}});
 await flush();assert.deepEqual(warmed,['feminine']);
 moduleReady.resolve({createMeshPortraitRenderer:()=>({update(){return {cancelled:false};},dispose(){}})});
 await drawing;renderer.disposePortraits();
});

test('a failed renderer module download can retry when the lab is reopened',async()=>{
 let gpuLoads=0,gpuUpdates=0,cpuUpdates=0;
 const renderer=createPortraitRenderer({
  loadGpu:async()=>{
   if(++gpuLoads===1)throw Error('Network request interrupted');
   return {createMeshPortraitRenderer:()=>({update(){gpuUpdates++;return {cancelled:false};},dispose(){}})};
  },
  loadCpu:async()=>({createMeshCpuPortraitRenderer:()=>({update(){cpuUpdates++;return {cancelled:false};},dispose(){}})})
 });
 const first=canvasFixture();await renderer.renderPortrait(first.parent.current,{});renderer.disposePortraits();
 const second=canvasFixture();await renderer.renderPortrait(second.parent.current,{});
 assert.equal(cpuUpdates,1);assert.equal(gpuUpdates,1);assert.equal(gpuLoads,2);renderer.disposePortraits();
});
