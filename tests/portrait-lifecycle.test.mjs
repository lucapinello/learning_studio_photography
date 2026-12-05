import test from 'node:test';
import assert from 'node:assert/strict';
import {createPortraitRenderer} from '../dist/portrait-renderer.js';

function canvasFixture(){
 const output={textContent:''},download={textContent:'Save portrait PNG'},stage={textContent:''},bar={removeAttribute(){}},title={textContent:''},overlay={hidden:false,style:{},querySelector:s=>s==='progress'?bar:s==='strong'?title:stage},reason={hidden:true,textContent:''};
 const parent={current:null,querySelector:s=>s==='[data-action="save-portrait"]'?download:s==='[data-portrait-status]'?output:s==='[data-portrait-loader]'?overlay:s==='[data-renderer-reason]'?reason:null};
 const make=()=>({
  parentElement:parent,dataset:{},style:{},id:'portrait',offsetTop:40,clientHeight:400,
  getAttribute(){return null;},setAttribute(){},removeAttribute(key){if(key==='id')this.id='';},
  getBoundingClientRect(){return {width:320,height:400};},cloneNode:make,
  after(next){parent.staged=next;},remove(){if(parent.staged===this)parent.staged=null;},
  replaceWith(next){parent.current=next;if(parent.staged===next)parent.staged=null;}
 });
 parent.current=make();return {parent,output,overlay,stage,reason,download};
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

test('PNG capture follows the current drawable comparison across pending updates and renderer replacement',async()=>{
 const fixture=canvasFixture(),cpuReady=deferred();
 const canvas=fixture.parent.current;
 let gpuSignals,cpuSignals;
 let canRedraw=true,composites=0,exports=0;
 const png=new Blob(['image fixture'],{type:'image/png'});
 function encode(callback,type){assert.equal(type,'image/png');exports++;callback(png);}
 canvas.toBlob=encode;
 const renderer=createPortraitRenderer({
  loadGpu:async()=>({createMeshPortraitRenderer:(_canvas,signals)=>{
   gpuSignals=signals;
   return {update(){signals.onCaptureReady(false);return {cancelled:false};},
    redrawForCapture(){composites++;return canRedraw;},dispose(){}};
  }}),
  loadCpu:async()=>({createMeshCpuPortraitRenderer:async(_canvas,signals)=>{
   cpuSignals=signals;await cpuReady.promise;
   return {update(){return {cancelled:false};},dispose(){}};
  }})
 });
 assert.equal(await renderer.capturePortrait(canvas),null);
 await renderer.renderPortrait(canvas,{id:'full'});
 assert.equal(await renderer.capturePortrait(canvas),null,'loading canvas has no image');
 gpuSignals.onCaptureReady(true);
 assert.equal(await renderer.capturePortrait(canvas),png);
 canvas.dataset.drawPending='true';
 assert.equal(await renderer.capturePortrait(canvas),null,'new comparison has not started drawing');
 await renderer.renderPortrait(canvas,{id:'without-b'});
 assert.equal(await renderer.capturePortrait(canvas),null);
 gpuSignals.onCaptureReady(true);canRedraw=false;
 assert.equal(await renderer.capturePortrait(canvas),null,'lost or stale GPU buffers cannot be encoded');
 assert.equal(composites,2);assert.equal(exports,1);
 gpuSignals.onError(Error('WebGL context lost'));await flush();
 const replacement=fixture.parent.current;replacement.toBlob=encode;
 assert.notEqual(replacement,canvas);
 assert.equal(await renderer.capturePortrait(canvas),null,'detached canvas has no current portrait');
 assert.equal(await renderer.capturePortrait(replacement),null);
 cpuReady.resolve();await flush();cpuSignals.onCaptureReady(true);
 assert.equal(await renderer.capturePortrait(replacement),png);
 assert.equal(composites,2,'2D capture needs no GPU composite');assert.equal(exports,2);
 renderer.disposePortraits();
 assert.equal(await renderer.capturePortrait(replacement),null);
});

test('captured sampling evidence belongs to the composited image while async PNG encoding is pending',async()=>{
 const canvas=canvasFixture().parent.current;
 let signals,finish,accumulated=16.25;
 const renderer=createPortraitRenderer({loadGpu:async()=>({createMeshPortraitRenderer:(_canvas,callbacks)=>{
  signals=callbacks;
  return {update(){return {cancelled:false};},redrawForCapture(){return {samples:accumulated};},dispose(){}};
 }})});
 await renderer.renderPortrait(canvas,{render:{targetSamples:64}});
 signals.onCaptureReady(true);
 canvas.toBlob=callback=>{finish=callback;};
 const snapshot=renderer.capturePortraitFrame(canvas);
 const png=new Blob(['first']);
 accumulated=32;
 finish(png);
 assert.deepEqual(await snapshot,{blob:png,render:{path:'gpu',samples:16.25}});
 const later=renderer.capturePortraitFrame(canvas);finish(png);
 assert.deepEqual((await later).render,{path:'gpu',samples:32});
 canvas.dataset.drawPending='true';
 assert.equal(await renderer.capturePortraitFrame(canvas),null);
 renderer.disposePortraits();
});

test('software fallback to the simplified mannequin records its actual path without a sample target',async()=>{
 const fixture=canvasFixture();
 const renderer=createPortraitRenderer({
  loadCpu:async()=>{throw Error('Could not load the detailed character');},
  renderCompatibility:async()=>({cancelled:false})
 });
 await renderer.renderPortrait(fixture.parent.current,{render:{targetSamples:64}},{engine:'software'});
 const current=fixture.parent.current;
 const png=new Blob(['compatibility']);current.toBlob=callback=>callback(png);
 assert.deepEqual(await renderer.capturePortraitFrame(current),{blob:png,render:{path:'basic'}});
 renderer.disposePortraits();
});

test('software draft downloads stay available until the last shadow and hair pass',async()=>{
 const {parent,output,download}=canvasFixture();
 const canvas=parent.current,png=new Blob(['frame']);
 canvas.toBlob=callback=>callback(png);
 let signals;
 const renderer=createPortraitRenderer({loadCpu:async()=>({createMeshCpuPortraitRenderer:(_canvas,callbacks)=>{
   signals=callbacks;
   return {update(){signals.onCaptureReady(false);signals.onStatus('Rendering detailed model');},dispose(){}};
 }})});
 await renderer.renderPortrait(canvas,{},{engine:'software'});
 signals.onCaptureReady(true);
 assert.equal(download.textContent,'Save draft PNG');
 for(const progress of ['Refining detailed model','Refining hair detail']){
   signals.onStatus(progress,false);
   assert.match(output.textContent,/Wait for a sharper PNG/);
   assert.equal(download.textContent,'Save draft PNG');
   assert.equal((await renderer.capturePortraitFrame(canvas)).blob,png,'Keep frame can use the visible draft');
 }
 signals.onStatus('Detailed model ready',true);
 assert.equal(download.textContent,'Save portrait PNG');
 assert.doesNotMatch(output.textContent,/Wait for/);
 await renderer.renderPortrait(canvas,{id:'next'},{engine:'software'});
 assert.equal(download.textContent,'Save draft PNG','a new comparison starts a fresh refinement');
 assert.equal(await renderer.capturePortraitFrame(canvas),null);
 renderer.disposePortraits();
});

function workingCpu(canvas, signals) {
 return {
  update() {
   signals.onCaptureReady(true);
   signals.onStatus('Detailed model ready · software, direct light',true);
   return {cancelled:false};
  },
  dispose() {}
 };
}

test('one manual retry retains a working fallback until the latest comparison has a drawable GPU frame', async () => {
 const fixture=canvasFixture(), factory=deferred(), updated=deferred(), seen=[];
 let gpuCreates=0, cpuCreates=0, cpuDisposals=0, coldSignals, cpuSignals, retrySignals;
 const renderer=createPortraitRenderer({
  loadGpu:async()=>({createMeshPortraitRenderer:async(canvas,signals)=>{
   gpuCreates++;
   if(gpuCreates===1){coldSignals=signals;throw Error('WebGL context unavailable');}
   retrySignals=signals;
   await factory.promise;
   return {update(state){seen.push(state.id);return updated.promise;},redrawForCapture:()=>true,dispose(){}};
  }}),
  loadCpu:async()=>({createMeshCpuPortraitRenderer:(canvas,signals)=>{
   cpuCreates++;cpuSignals=signals;
   return {...workingCpu(canvas,signals),dispose(){cpuDisposals++;}};
  }})
 });
 const firstScene=fixture.parent.current;
 await renderer.renderPortrait(firstScene,{id:'full'});
 const software=fixture.parent.current;
 const png=new Blob(['software image']);
 software.toBlob=callback=>callback(png);
 cpuSignals.onCaptureReady(false);
 assert.equal(software.dataset.gpuRetry,'unavailable');assert.equal(await renderer.retryGpuPreview(software),false);
 cpuSignals.onCaptureReady(true);assert.equal(software.dataset.gpuRetry,'available');
 const attempt=renderer.retryGpuPreview(software);
 assert.equal(renderer.retryGpuPreview(software),attempt,'rapid repeat activation shares one attempt');
 assert.equal(software.dataset.gpuRetry,'pending');
 assert.equal(fixture.parent.current,software);
 assert.equal(await renderer.capturePortrait(software),png);
 assert.deepEqual((await renderer.capturePortraitFrame(software)).render,{path:'cpu'},'the visible software image owns its evidence during GPU retry');
 await renderer.renderPortrait(software,{id:'without B'});
 factory.resolve();await flush();
 assert.deepEqual(seen,['without B']);
 retrySignals.onCaptureReady(true);
 await renderer.renderPortrait(software,{id:'only B'});
 assert.equal(fixture.parent.current,software,'stale GPU frames cannot replace the software image');
 assert.deepEqual(seen,['without B','only B']);
 retrySignals.onStatus('Detailed portrait ready');
 updated.resolve({cancelled:false});await flush();
 assert.equal(fixture.parent.current,software,'scene upload alone cannot expose a stale frame');
 retrySignals.onCaptureReady(true);
 assert.equal(await attempt,true);
 const gpu=fixture.parent.current;
 assert.notEqual(gpu,software);assert.equal(gpu.id,'portrait');
 gpu.toBlob=callback=>callback(png);
 assert.deepEqual((await renderer.capturePortraitFrame(gpu)).render,{path:'gpu'},'a controller without an actual count supplies only its path after takeover');
 assert.equal(fixture.parent.staged,null);
 assert.deepEqual([gpu.dataset.renderer,gpu.dataset.gpuRetry,gpu.dataset.captureReady],['gpu','unavailable','true']);
 assert.equal(fixture.reason.hidden,true);
 assert.deepEqual([gpuCreates,cpuCreates,cpuDisposals],[2,1,1]);
 coldSignals.onError(Error('Late context error'));cpuSignals.onStatus('Late software message');
 cpuSignals.onCaptureReady(false);
 assert.deepEqual([gpu.dataset.renderer,gpu.dataset.captureReady],['gpu','true']);
 assert.equal(await renderer.retryGpuPreview(software),false);
 assert.deepEqual(await renderer.renderPortrait(software,{id:'detached'}),{cancelled:true});
 // A working active retry also releases the document-wide context latch.
 const other=canvasFixture();await renderer.renderPortrait(other.parent.current,{id:'reopened'});
 assert.equal(other.parent.current.dataset.renderer,'gpu');assert.equal(gpuCreates,3);
 renderer.disposePortraits();
});

test('a failed deliberate retry keeps the same working CPU canvas and a later click may retry again', async () => {
 const fixture=canvasFixture();
 let gpuCreates=0,cpuCreates=0,rejectedSignals;
 const renderer=createPortraitRenderer({
  loadGpu:async()=>({createMeshPortraitRenderer:(canvas,signals)=>{
   gpuCreates++;
   if(gpuCreates===1)throw Error('Transient asset failure');
   if(gpuCreates===2){
    rejectedSignals=signals;
    return {update(){return {cancelled:false};},dispose(){}};
   }
   return {update(){signals.onCaptureReady(true);return {cancelled:false};},dispose(){}};
  }}),
  loadCpu:async()=>({createMeshCpuPortraitRenderer:(canvas,signals)=>{cpuCreates++;return workingCpu(canvas,signals);}})
 });
 await renderer.renderPortrait(fixture.parent.current,{id:'current'});
 const software=fixture.parent.current;
 const attempt=renderer.retryGpuPreview(software);await flush();
 rejectedSignals.onError(Error('WebGL context lost during scene upload'));
 assert.equal(await attempt,false);
 assert.equal(fixture.parent.current,software);assert.equal(fixture.parent.staged,null);
 assert.deepEqual([software.dataset.renderer,software.dataset.captureReady,software.dataset.gpuRetry],['cpu','true','available']);
 assert.equal(cpuCreates,1);assert.equal(gpuCreates,2);
 assert.doesNotMatch(fixture.reason.textContent,/scene upload|Transient asset failure/);
 rejectedSignals.onStatus('Old progress');rejectedSignals.onCaptureReady(true);
 const latched=canvasFixture();await renderer.renderPortrait(latched.parent.current,{id:'other lab'});
 assert.equal(latched.parent.current.dataset.gpuRetry,'available');assert.equal(gpuCreates,2);
 assert.equal(await renderer.retryGpuPreview(software),true);
 assert.equal(fixture.parent.current.dataset.renderer,'gpu');assert.equal(gpuCreates,3);
 renderer.disposePortraits();
});

test('changing engine or leaving the lab cancels a pending retry and ignores its late completion', async () => {
 for(const action of ['switch to software','leave lab']){
  const fixture=canvasFixture(),factory=deferred();
  let gpuCreates=0,trialSignals,disposed=0;
  const renderer=createPortraitRenderer({
   loadGpu:async()=>({createMeshPortraitRenderer:async(canvas,signals)=>{
    if(++gpuCreates===1)throw Error('Temporary WebGL failure');
    trialSignals=signals;await factory.promise;
    return {update(){throw Error('Cancelled factory should never draw');},dispose(){disposed++;}};
   }}),
   loadCpu:async()=>({createMeshCpuPortraitRenderer:workingCpu})
  });
  await renderer.renderPortrait(fixture.parent.current,{id:'one'});
  const software=fixture.parent.current,attempt=renderer.retryGpuPreview(software);await flush();
  if(action==='leave lab')renderer.disposePortraits();
  else await renderer.renderPortrait(software,{id:'explicit'},{engine:'software'});
  assert.equal(await attempt,false);
  assert.equal(fixture.parent.staged,null);
  trialSignals.onCaptureReady(true);trialSignals.onError(Error('late developer details'));
  factory.resolve();await flush();
  assert.equal(disposed,1);assert.equal(gpuCreates,2);
  const next=fixture.parent.current;
  assert.equal(next.dataset.gpuRetry,'unavailable');
  assert.equal(await renderer.retryGpuPreview(next),false);
  const other=canvasFixture();await renderer.renderPortrait(other.parent.current,{});
  assert.equal(other.parent.current.dataset.renderer,'cpu','cancelled retry cannot clear the latch');
  renderer.disposePortraits();
 }
});

test('the live draft badge stays readable across software passes and vanishes on completion',async()=>{
 const {parent}=canvasFixture(),badge={},canvas=parent.current;
 const original=parent.querySelector;
 parent.querySelector=selector=>selector==='[data-portrait-quality]'?badge:original(selector);
 let status;
 const renderer=createPortraitRenderer({loadCpu:async()=>({createMeshCpuPortraitRenderer:(_,callbacks)=>{
   status=callbacks.onStatus;
   return {update(){callbacks.onCaptureReady(true);},dispose(){}};
 }})});
 await renderer.renderPortrait(canvas,{},{engine:'software'});
 for(const text of ['Refining detailed model · 95%','Refining detailed model · 0%','Refining hair detail']){
   status(text);
   assert.equal(badge.hidden,false);assert.equal(badge.textContent,'Draft · Refining…');
   assert.equal(canvas.dataset.renderDraft,'true');
 }
 status('Detailed model ready',true);
 assert.equal(badge.hidden,true);assert.equal(canvas.dataset.renderDraft,'false');
 renderer.disposePortraits();
});

test('keep when ready waits for detail and cancels on a different scene',async()=>{
 const canvas=canvasFixture().parent.current;
 let signals,captures=0;
 canvas.toBlob=done=>{captures++;done(new Blob(['finished']));};
 const renderer=createPortraitRenderer({loadCpu:async()=>({createMeshCpuPortraitRenderer:(_,callbacks)=>{
   signals=callbacks;
   return {update(){signals.onStatus('Refining detailed model',false);signals.onCaptureReady(true);},dispose(){}};
 }})});
 await renderer.renderPortrait(canvas,{id:'a'},{engine:'software'});
 const pending=renderer.capturePortraitFrame(canvas,{waitForDetail:true});
 assert.equal(captures,0);
 signals.onStatus('Detailed model ready',true);
 assert.equal((await pending).blob.size,8);
 await renderer.renderPortrait(canvas,{id:'b'},{engine:'software'});
 const cancelled=renderer.capturePortraitFrame(canvas,{waitForDetail:true});
 await renderer.renderPortrait(canvas,{id:'c'},{engine:'software'});
 signals.onStatus('Detailed model ready',true);
 assert.equal(await cancelled,null);
 assert.equal(captures,1);
 renderer.disposePortraits();
});
