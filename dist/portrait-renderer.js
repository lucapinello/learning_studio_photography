import {renderPortrait as renderCompatibilityPortrait} from './simulator.js?v=0.7.12';
import {preloadCharacter} from './character-source.js?v=0.5.0';

// GPU and software rendering share the same rigged characters. Only a failed
// character load falls back to the original simplified mannequin.
export function createPortraitRenderer({loadGpu=()=>import('./mesh-renderer.js?v=0.7.12'),loadCpu=()=>import('./mesh-cpu-renderer.js?v=0.7.13'),renderCompatibility=renderCompatibilityPortrait,warmCharacter=form=>typeof window==='undefined'?Promise.resolve():preloadCharacter(form)}={}){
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
function status(record,message){
  if(record.disposed)return;
  const prefix=record.mode==='gpu'?'GPU · ':record.mode==='cpu'?'Software · ':'';
  message=prefix+message.replace(' · software, direct light',' · direct light').replace(' for software rendering','');
  record.canvas.dataset.renderStatus=message;
  record.canvas.dataset.renderer=record.mode;
  const output=record.canvas.parentElement?.querySelector('[data-portrait-status]');
  if(output)output.textContent=message;
  const loading=/Loading|Preparing|Rendering detailed/.test(message)||record.mode==='gpu'&&/Refining light · 0 samples/.test(message);
  if(!loading)record.hasImage=true;
  record.canvas.setAttribute('aria-busy',String(loading));
  const overlay=record.canvas.parentElement?.querySelector('[data-portrait-loader]');
  if(overlay){
    overlay.hidden=!loading||Boolean(record.hasImage);
    overlay.style.top=record.canvas.offsetTop+'px';
    overlay.style.height=record.canvas.clientHeight+'px';
    const stage=overlay.querySelector('[data-loading-stage]');if(stage)stage.textContent=message;
  }
  const reason=record.canvas.parentElement?.querySelector('[data-renderer-reason]');
  if(reason){reason.hidden=!record.fallbackReason;reason.textContent=record.fallbackReason||'';}
}
function captureReady(record,ready){
  record.canCapture=ready;
  record.canvas.dataset.captureReady=String(ready);
}
function freshCanvas(record){
  const previous=record.canvas,replacement=previous.cloneNode(false);
  previous.replaceWith(replacement);record.canvas=replacement;record.hasImage=false;captureReady(record,false);records.set(replacement,record);
}
async function initialize(record,mode){
  record.mode=mode;if(record.disposed)return;
  if(mode==='basic'){status(record,'Compatibility preview · simplified mannequin');return;}
  status(record,mode==='gpu'?'Loading detailed portrait…':'Loading software portrait…');
  try{
    const module=await loadModule(mode);
    if(record.disposed)return;
    const factory=mode==='gpu'?module.createMeshPortraitRenderer:module.createMeshCpuPortraitRenderer;
    const controller=await factory(record.canvas,{
      onCaptureReady:ready=>{if(!record.disposed&&record.mode===mode)captureReady(record,ready);},
      onStatus:message=>{if(record.mode===mode)status(record,message);},
      onError:error=>{if(record.mode===mode&&!record.disposed){record.ready=recover(record,error);record.ready.then(()=>draw(record,record.revision));}}
    });
    if(record.disposed||record.mode!==mode){controller?.dispose();return;}
    record.controller=controller;
  }catch(error){await recover(record,error);}
}
async function recover(record,error){
  if(record.disposed)return;
  const failedMode=record.mode;
  if(failedMode==='gpu')record.fallbackReason='GPU preview unavailable in this browser. Using software with direct light.';
  if(failedMode==='gpu'&&/WebGL|graphics device|context/i.test(error?.message||''))gpuUnavailable=true;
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
    return await updating;
  }catch(error){
    if(record.mode===mode)record.ready=recover(record,error);
    await record.ready;return draw(record,record.revision);
  }
}
function disposeRecord(record){
  record.disposed=true;record.revision++;record.controller?.dispose();active.delete(record);
}
async function renderPortrait(canvas,state,{engine='auto'}={}){
  if(!canvas)return {cancelled:true};
  // Start the selected model before importing or initializing its renderer.
  // Loading errors are handled by loadCharacter when the scene is requested.
  Promise.resolve().then(()=>warmCharacter(state?.subject?.form||'masculine')).catch(()=>{});
  const preference=engine==='software'?'software':'auto';
  let record=records.get(canvas);
  if(record&&(record.disposed||record.preference!==preference)){
    disposeRecord(record);freshCanvas(record);canvas=record.canvas;record=null;
  }
  if(!record){
    record={canvas,disposed:false,controller:null,revision:0,mode:null,preference,fallbackReason:preference==='auto'&&gpuUnavailable?'GPU preview unavailable in this browser. Using software with direct light.':''};
    records.set(canvas,record);active.add(record);record.ready=initialize(record,preference==='software'||gpuUnavailable?'cpu':'gpu');
  }
  record.state=state;const revision=++record.revision;await record.ready;return draw(record,revision);
}
async function capturePortrait(canvas){
  const record=records.get(canvas);
  if(!record||record.canvas!==canvas||record.disposed||!record.canCapture||canvas.dataset.drawPending)return null;
  if(record.mode==='gpu'&&!record.controller?.redrawForCapture())return null;
  // toBlob snapshots the bitmap when invoked, before another frame can replace it.
  return new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
}
function disposePortraits({except}={}){
  for(const record of active)if(record.canvas!==except)disposeRecord(record);
}
return {renderPortrait,disposePortraits,capturePortrait};
}
export const {renderPortrait,disposePortraits,capturePortrait}=createPortraitRenderer();
