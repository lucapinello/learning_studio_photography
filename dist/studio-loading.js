import {preloadCharacter,watchCharacter} from './character-source.js?v=0.7.59';

export function allowBackgroundModel(connection, compact=false){
  // Browsers without Network Information still avoid automatic 3D downloads on phones.
  if(compact || connection?.saveData || connection?.type==='cellular')return false;
  if(connection?.downlink > 0 && connection.downlink < 5)return false;
  return !['slow-2g','2g','3g'].includes(connection?.effectiveType);
}

export function transferLabel({phase,loaded,total,plain}){
  switch(phase){
    case 'connecting':return 'Connecting…';
    case 'fallback':return 'Trying the original model…';
    case 'unpacking':return 'Unpacking model…';
    case 'download':{
      const mb=n=>(n/1e6).toFixed(1);
      const detail=total?`${mb(loaded)} of ${mb(total)} MB · ${Math.floor(100*loaded/total)}%`:`${mb(loaded)} MB received`;
      return (plain?'Original · ':'')+detail;
    }
    default:return '';
  }
}

function updateBar(bar,value){
  if(value==null)bar.removeAttribute('value');
  else bar.value=value;
}
function fraction(state){
  return state?.phase==='download'&&state.total?state.loaded/state.total:null;
}

// Give the hero and catalogue priority. Modulepreload fetches the shared
// library without executing it or starting a renderer on the learning page.
export function warmStudio(root,form){
  const allowed=()=>allowBackgroundModel(navigator.connection,window.matchMedia('(max-width: 760px), (pointer: coarse)').matches);
  if(!allowed()){
    root.hidden=true;
    return ()=>{};
  }
  const label=root.querySelector('span'),bar=root.querySelector('progress');
  let frame,idle,timer,phase;
  const unwatch=watchCharacter(form,state=>{
    phase=state.phase;
    const ready=phase==='ready';
    const detail=transferLabel(state);
    // Reserve the status line before idle time so the catalogue stays put.
    const waiting=phase==='idle'&&allowed();
    root.hidden=!ready&&!detail&&!waiting;
    label.textContent=ready?'Studio model downloaded':waiting?'Preparing studio download…':`Studio model · ${detail}`;
    updateBar(bar,ready?1:fraction(state));
  });
  function start(){
    if(!root.isConnected)return;
    if(document.hidden){
      document.addEventListener('visibilitychange',schedule);
      return;
    }
    if(!allowed()){
      if(phase==='idle')root.hidden=true;
      return;
    }
    if(phase==='idle'||phase==='failed')preloadCharacter(form,'low').catch(()=>{});
    if(!document.querySelector('link[data-studio-library]')){
      const link=document.createElement('link');
      link.rel='modulepreload';
      link.href=new URL('./vendor/mesh-vendor.js',import.meta.url).href;
      link.fetchPriority='low';
      link.dataset.studioLibrary='';
      document.head.append(link);
    }
  }
  function schedule(){
    if(document.hidden)return;
    document.removeEventListener('visibilitychange',schedule);
    if(!allowed())return;
    frame=requestAnimationFrame(()=>{
      if(window.requestIdleCallback)idle=requestIdleCallback(start,{timeout:1200});
      else timer=setTimeout(start,150);
    });
  }
  document.addEventListener('visibilitychange',schedule);
  schedule();
  return ()=>{
    unwatch();
    document.removeEventListener('visibilitychange',schedule);
    cancelAnimationFrame(frame);
    if(idle!==undefined)cancelIdleCallback(idle);
    clearTimeout(timer);
  };
}

// A percentage is local to a measured operation. There is no dependable
// overall duration for parsing, BVH construction or shader compilation.
export function paintLoader(overlay,message,state){
  const stage=overlay.querySelector('[data-loading-stage]');
  const title=overlay.querySelector('strong');
  const bar=overlay.querySelector('progress');
  let value=null;
  const transfer=transferLabel(state||{});
  if(/Loading/.test(message)&&(!state||state.phase==='idle'||(transfer&&state.phase!=='unpacking'))){
    if(title.textContent!=='1 of 3 · Downloading model')title.textContent='1 of 3 · Downloading model';
    stage.textContent=transfer||'Requesting model…';
    value=fraction(state);
  }else{
    const rendering=/Rendering detailed|Refining light/.test(message);
    title.textContent=rendering?'3 of 3 · First portrait':'2 of 3 · Preparing studio';
    stage.textContent=rendering?'Drawing the first frame…':/shadows/.test(message)?'Building shadows…':
      state?.phase==='unpacking'?transfer:state?.phase==='failed'?'Checking the preview…':'Setting up the model and lighting…';
    const match=message.match(/(\d+)%/);
    if(match){
      value=Number(match[1])/100;
      stage.textContent=stage.textContent.replace('…','')+' · '+match[0];
    }
  }
  updateBar(bar,value);
}
