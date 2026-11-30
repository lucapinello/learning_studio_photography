import {renderPortrait as renderCompatibilityPortrait} from './simulator.js';

// GPU and software rendering share the same rigged characters. Only a failed
// character load falls back to the original simplified mannequin.
const records=new WeakMap(),active=new Set();
let gpuModule,cpuModule,gpuUnavailable=false;
function status(record,message){
  if(record.disposed)return;
  record.canvas.dataset.renderStatus=message;
  const output=record.canvas.parentElement?.querySelector('[data-portrait-status]');
  if(output)output.textContent=message;
}
function freshCanvas(record){
  const previous=record.canvas,replacement=previous.cloneNode(false);
  previous.replaceWith(replacement);record.canvas=replacement;records.set(replacement,record);
}
async function initialize(record,mode){
  record.mode=mode;if(record.disposed)return;
  if(mode==='basic'){status(record,'Compatibility preview · simplified mannequin');return;}
  status(record,mode==='gpu'?'Loading detailed portrait…':'Loading software portrait…');
  try{
    const module=await (mode==='gpu'?(gpuModule ||= import('./mesh-renderer.js')):(cpuModule ||= import('./mesh-cpu-renderer.js')));
    if(record.disposed)return;
    const factory=mode==='gpu'?module.createMeshPortraitRenderer:module.createMeshCpuPortraitRenderer;
    const controller=await factory(record.canvas,{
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
    if(record.mode==='basic')return renderCompatibilityPortrait(record.canvas,record.state);
    return await record.controller?.update(record.state);
  }catch(error){
    if(record.mode===mode)record.ready=recover(record,error);
    await record.ready;return draw(record,revision);
  }
}
export async function renderPortrait(canvas,state){
  if(!canvas)return {cancelled:true};
  let record=records.get(canvas);
  if(!record){
    record={canvas,disposed:false,controller:null,revision:0,mode:null};
    records.set(canvas,record);active.add(record);record.ready=initialize(record,gpuUnavailable?'cpu':'gpu');
  }
  record.state=state;const revision=++record.revision;await record.ready;return draw(record,revision);
}
export function disposePortraits(){
  for(const record of active){record.disposed=true;record.revision++;record.controller?.dispose();}
  active.clear();
}
