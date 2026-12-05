import {renderPortrait as renderCompatibilityPortrait} from './simulator.js?v=0.7.64';
import {paintLoader} from './studio-loading.js?v=0.7.59';
import {preloadCharacter,watchCharacter} from './character-source.js?v=0.7.59';

// GPU and software rendering share the same rigged characters. Only a failed
// character load falls back to the original simplified mannequin.
export function createPortraitRenderer({loadGpu=()=>import('./mesh-renderer.js?v=0.7.64'),loadCpu=()=>import('./mesh-cpu-renderer.js?v=0.8.2'),renderCompatibility=renderCompatibilityPortrait,warmCharacter=form=>typeof window==='undefined'?Promise.resolve():preloadCharacter(form)}={}){
const records=new WeakMap(),active=new Set();
let gpuModule,cpuModule,gpuUnavailable=false;
function loadModule(mode){
  const current=mode==='gpu'?gpuModule:cpuModule;
  if(current)return current;
  const pending=Promise.resolve().then(mode==='gpu'?loadGpu:loadCpu);
  if(mode==='gpu')gpuModule=pending;else cpuModule=pending;
  pending.catch(()=>{
    if(mode==='gpu'&&gpuModule===pending)gpuModule=null;
    if(mode==='cpu'&&cpuModule===pending)cpuModule=null;
  });
  return pending;
}
function status(record,message,finished=false){
  if(record.disposed)return;
  record.lastStatus=message;
  // A retry renders its first frame beside the visible software canvas.
  // Its progress must not overwrite the active portrait's status.
  if(record.retryOf)return;
  const prefix=record.mode==='gpu'?'GPU · ':record.mode==='cpu'?'Software · ':'';
  message=prefix+message.replace(' · software, direct light',' · direct light').replace(' for software rendering','');
  record.canvas.dataset.renderStatus=message;
  record.canvas.dataset.renderer=record.mode;
  const pane=record.canvas.closest?.('.preview-pane')||record.canvas.parentElement;
  const output=pane?.querySelector('[data-portrait-status]');
  // Software previews are drawable before all shadow and hair passes finish.
  // Keep those frames available for comparison and name early exports explicitly.
  const draft=record.mode==='cpu'&&!finished;
  const refining=draft||record.mode==='gpu'&&message.includes('Refining light');
  record.canvas.dataset.renderDraft=String(refining);
  const keep=pane?.querySelector('[data-action="keep-frame"]');
  if(keep)keep.textContent=refining?'Keep when ready':'Keep frame';
  const quick=pane?.querySelector('[data-action="live-frames"]');
  if(quick && !quick.hasAttribute('aria-haspopup') && quick.getAttribute('aria-disabled')!=='true'){
    if(refining && quick.textContent!=='Keep when ready'){
      quick.dataset.readyLabel=quick.textContent;
      quick.textContent='Keep when ready';
    }else if(!refining && quick.textContent==='Keep when ready'){
      quick.textContent=quick.dataset.readyLabel||'Keep frame';
    }
  }
  const badge=pane?.querySelector('[data-portrait-quality]');
  if(badge){
    const samples=message.match(/(\d+) samples \/ (\d+)/);
    const amount=samples?samples[1]+'/'+samples[2]:'';
    badge.hidden=!refining;
    badge.textContent='Draft · '+(amount||'Refining…');
  }
  const download=pane?.querySelector('[data-action="save-portrait"]');
  const label=draft?'Save draft PNG':'Save portrait PNG';
  if(download&&download.textContent!==label)download.textContent=label;
  if(output)output.textContent=message+(draft&&record.canCapture?' · Wait for a sharper PNG.':'');
  const loading=/Loading|Preparing|Rendering detailed/.test(message)||record.mode==='gpu'&&/Refining light · 0 samples/.test(message);
  if(!loading)record.hasImage=true;
  record.canvas.setAttribute('aria-busy',String(loading));
  const overlay=pane?.querySelector('[data-portrait-loader]');
  if(overlay){
    overlay.hidden=!loading||Boolean(record.hasImage);
    if(badge&&!overlay.hidden)badge.hidden=true;
    overlay.style.top=record.canvas.offsetTop+'px';
    overlay.style.height=record.canvas.clientHeight+'px';
    if(!overlay.hidden)paintLoader(overlay,message,record.transfer);
  }
  const reason=pane?.querySelector('[data-renderer-reason]');
  if(reason){reason.hidden=!record.fallbackReason;reason.textContent=record.fallbackReason||'';}
}
function captureReady(record,ready){
  record.canCapture=ready;
  record.canvas.dataset.captureReady=String(ready);
  if(record.retryOf)presentRetry(record);
  else updateRetryState(record);
}
function updateRetryState(record){
  const available=record.preference==='auto'&&record.mode==='cpu'&&record.fallbackReason&&record.canCapture&&!record.disposed;
  const value=record.retry?'pending':available?'available':'unavailable';
  if(record.canvas.dataset.gpuRetry!==value)record.canvas.dataset.gpuRetry=value;
}
function cancelRetry(owner){
  const trial=owner.retry;
  if(!trial)return;
  owner.retry=null;
  disposeRecord(trial);
  trial.canvas.remove();
  updateRetryState(owner);
  trial.finish(false);
}
function presentRetry(trial){
  const owner=trial.retryOf;
  if(!owner||owner.retry!==trial||!trial.canCapture||trial.appliedRevision!==owner.revision||owner.canvas.dataset.drawPending)return;
  owner.retry=null;
  trial.retryOf=null;
  disposeRecord(owner);
  const previous=owner.canvas,canvas=trial.canvas;
  // Restore the visible element's normal responsive layout and accessible name.
  const style=previous.getAttribute('style');
  if(style===null)canvas.removeAttribute('style');else canvas.setAttribute('style',style);
  canvas.removeAttribute('aria-hidden');
  canvas.id=previous.id;
  previous.replaceWith(canvas);
  records.set(previous,trial);records.set(canvas,trial);active.add(trial);
  trial.hasImage=true;
  gpuUnavailable=false;
  updateRetryState(trial);
  status(trial,trial.lastStatus||'Refining light…');
  trial.finish(true);
}
function freshCanvas(record){
  const previous=record.canvas,replacement=previous.cloneNode(false);
  previous.replaceWith(replacement);record.canvas=replacement;record.hasImage=false;captureReady(record,false);records.set(replacement,record);
}
async function initialize(record,mode){
  if(record.disposed)return;
  record.mode=mode;updateRetryState(record);
  if(mode==='basic'){status(record,'Compatibility preview · simplified mannequin');return;}
  status(record,mode==='gpu'?'Loading detailed portrait…':'Loading software portrait…');
  try{
    const module=await loadModule(mode);
    if(record.disposed)return;
    const factory=mode==='gpu'?module.createMeshPortraitRenderer:module.createMeshCpuPortraitRenderer;
    const controller=await factory(record.canvas,{
      onCaptureReady:ready=>{if(!record.disposed&&record.mode===mode)captureReady(record,ready);},
      onStatus:(message,finished)=>{if(record.mode===mode)status(record,message,finished);},
      onError:error=>{if(record.mode===mode&&!record.disposed){record.ready=recover(record,error);record.ready.then(()=>draw(record,record.revision));}}
    });
    if(record.disposed||record.mode!==mode){controller?.dispose();return;}
    record.controller=controller;
  }catch(error){if(!record.disposed&&record.mode===mode)await recover(record,error);}
}
async function recover(record,error){
  if(record.disposed)return;
  const failedMode=record.mode;
  if(failedMode==='gpu')record.fallbackReason='GPU preview unavailable in this browser. Using software with direct light.';
  if(failedMode==='gpu'&&/WebGL|graphics device|context/i.test(error?.message||''))gpuUnavailable=true;
  if(record.retryOf){cancelRetry(record.retryOf);return;}
  cancelRetry(record);
  record.mode=null;
  record.controller?.dispose();record.controller=null;freshCanvas(record);
  const next=failedMode==='gpu'?'cpu':'basic';
  if(next==='basic')console.warn('Character preview unavailable; using simplified compatibility preview.',error?.message||error);
  await initialize(record,next);
}
async function draw(record,revision){
  if(record.disposed||revision!==record.revision)return {cancelled:true};
  const mode=record.mode;
  try{
    if(record.mode==='basic'){
      captureReady(record,false);
      delete record.canvas.dataset.drawPending;
      const result=await renderCompatibility(record.canvas,record.state);
      if(!record.disposed&&revision===record.revision&&!result.cancelled)captureReady(record,true);
      return result;
    }
    const updating=record.controller?.update(record.state);
    delete record.canvas.dataset.drawPending;
    const result=await updating;
    if(record.retryOf&&!record.disposed&&!result?.cancelled&&record.revision===revision){
      record.appliedRevision=revision;
      presentRetry(record);
    }
    return result;
  }catch(error){
    if(record.disposed)return {cancelled:true};
    if(record.mode===mode)record.ready=recover(record,error);
    await record.ready;return draw(record,record.revision);
  }
}
function disposeRecord(record){
  if(record.disposed)return;
  record.disposed=true;record.revision++;
  record.unwatch?.();
  cancelRetry(record);updateRetryState(record);
  record.controller?.dispose();active.delete(record);
}
async function renderPortrait(canvas,state,{engine='auto'}={}){
  if(!canvas)return {cancelled:true};
  // Start the selected model before importing or initializing its renderer.
  // Loading errors are handled by loadCharacter when the scene is requested.
  Promise.resolve().then(()=>warmCharacter(state?.subject?.form||'masculine')).catch(()=>{});
  const preference=engine==='software'?'software':'auto';
  let record=records.get(canvas);
  if(record&&record.canvas!==canvas)return {cancelled:true};
  if(record&&(record.disposed||record.preference!==preference)){
    disposeRecord(record);freshCanvas(record);canvas=record.canvas;record=null;
  }
  if(!record){
    record={canvas,disposed:false,controller:null,revision:0,mode:null,preference,fallbackReason:preference==='auto'&&gpuUnavailable?'GPU preview unavailable in this browser. Using software with direct light.':''};
    records.set(canvas,record);active.add(record);record.ready=initialize(record,preference==='software'||gpuUnavailable?'cpu':'gpu');
  }
  const form=state?.subject?.form||'masculine';
  if(record.form!==form){
    record.unwatch?.();
    record.form=form;
    record.hasImage=false;
    record.unwatch=watchCharacter(form,transfer=>{
      record.transfer=transfer;
      if(record.disposed||record.retryOf||record.hasImage)return;
      const overlay=record.canvas.closest?.('.preview-pane')?.querySelector('[data-portrait-loader]');
      if(overlay&&!overlay.hidden)paintLoader(overlay,record.lastStatus||'Loading',transfer);
    });
  }
  record.state=state;const revision=++record.revision;
  if(record.retry)updateTrial(record.retry,state,revision);
  await record.ready;return draw(record,revision);
}
function updateTrial(trial,state,revision){
  trial.state=state;trial.revision=revision;trial.canCapture=false;
  trial.ready.then(()=>draw(trial,revision));
}
function retryGpuPreview(canvas){
  const owner=records.get(canvas);
  if(!owner||owner.disposed||owner.canvas!==canvas)return Promise.resolve(false);
  if(owner.retry)return owner.retry.completion;
  if(owner.preference!=='auto'||owner.mode!=='cpu'||!owner.fallbackReason||!owner.canCapture)return Promise.resolve(false);
  const staged=canvas.cloneNode(false),bounds=canvas.getBoundingClientRect();
  // Keep the live software canvas drawable and exportable until the new
  // renderer has a composited frame for the current comparison.
  staged.removeAttribute('id');staged.setAttribute('aria-hidden','true');
  Object.assign(staged.style,{position:'fixed',top:'0',left:'0',visibility:'hidden',pointerEvents:'none',
    width:bounds.width+'px',height:bounds.height+'px'});
  canvas.after(staged);
  const trial={canvas:staged,preference:'auto',fallbackReason:'',retryOf:owner,canCapture:false};
  trial.completion=new Promise(resolve=>{trial.finish=resolve;});
  owner.retry=trial;updateRetryState(owner);
  trial.ready=initialize(trial,'gpu');
  updateTrial(trial,owner.state,owner.revision);
  return trial.completion;
}
async function capturePortraitFrame(canvas,{waitForDetail=false}={}){
  const record=records.get(canvas);
  if(!record||record.canvas!==canvas||record.disposed||(!record.canCapture&&!waitForDetail)||canvas.dataset.drawPending)return null;
  if(waitForDetail){
    // Only accept the image that was being refined at click time. A new
    // edit, navigation or renderer swap invalidates the pending request.
    const revision=record.revision;
    const deadline=Date.now()+90000;
    while(canvas.dataset.renderDraft==='true'){
      await new Promise(resolve=>setTimeout(resolve,100));
      if(record.disposed||record.revision!==revision||record.canvas!==canvas||
        canvas.dataset.drawPending||Date.now()>=deadline)return null;
    }
    if(!record.canCapture)return null;
  }
  const render={path:record.mode};
  if(record.mode==='gpu'){
    const composite=record.controller?.redrawForCapture();
    if(!composite)return null;
    if(Number.isFinite(composite.samples)&&composite.samples>=1)render.samples=composite.samples;
  }
  // Capture the evidence and snapshot the bitmap before yielding to another frame.
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
  return blob?{blob,render}:null;
}
async function capturePortrait(canvas){
  return (await capturePortraitFrame(canvas))?.blob??null;
}
function disposePortraits({except}={}){
  for(const record of active)if(record.canvas!==except)disposeRecord(record);
}
return {renderPortrait,disposePortraits,capturePortrait,capturePortraitFrame,retryGpuPreview};
}
export const {renderPortrait,disposePortraits,capturePortrait,capturePortraitFrame,retryGpuPreview}=createPortraitRenderer();
