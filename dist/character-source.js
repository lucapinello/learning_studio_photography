// Keep fetching independent of the renderer. Home and either engine join
// the same in-flight transfer. Only shipped model buffers are retained.
export const CHARACTER_URLS={masculine:new URL('./assets/characters/portrait-male.glb',import.meta.url).href,feminine:new URL('./assets/characters/portrait-female.glb',import.meta.url).href};

export function createCharacterBufferLoader(urls,read){
  const allowed=new Set(urls),pending=new Map(),states=new Map(),listeners=new Map();
  function report(url,state){
    states.set(url,state);
    for(const update of listeners.get(url)||[])update(state);
  }
  function source(url,priority='auto'){
    if(!allowed.has(url))return Promise.resolve().then(()=>read(url));
    let promise=pending.get(url);
    if(!promise){
      promise=Promise.resolve().then(()=>read(url,{priority,onProgress:state=>report(url,state)}));
      pending.set(url,promise);
      report(url,{phase:'connecting'});
      promise.then(()=>report(url,{phase:'ready'}),()=>{
        if(pending.get(url)===promise){
          pending.delete(url);
          report(url,{phase:'failed'});
        }
      });
    }
    return promise;
  }
  const load=async url=>(await source(url)).slice(0);
  load.preload=(url,priority)=>source(url,priority).then(()=>undefined);
  load.watch=(url,update)=>{
    if(!allowed.has(url))return ()=>{};
    if(!listeners.has(url))listeners.set(url,new Set());
    const group=listeners.get(url);
    group.add(update);
    update(states.get(url)||{phase:'idle'});
    return ()=>group.delete(update);
  };
  return load;
}

async function readTransfer(response,onProgress,plain){
  // Content-Length describes wire bytes, which may differ from decoded body bytes.
  const encoded=response.headers?.get('content-encoding')?.toLowerCase();
  const length=Number(response.headers?.get('content-length'));
  const total=(!encoded||encoded==='identity')&&Number.isSafeInteger(length)&&length>0?length:null;
  let loaded=0;
  const progress=()=>onProgress({phase:'download',loaded,total:total&&loaded<=total?total:null,plain});
  progress();
  if(!response.body?.pipeThrough||typeof TransformStream!=='function')return response.arrayBuffer();
  const stream=response.body.pipeThrough(new TransformStream({
    transform(chunk,controller){
      loaded+=chunk.byteLength;
      progress();
      controller.enqueue(chunk);
    }
  }));
  return new Response(stream).arrayBuffer();
}

function isModel(buffer){
  const header=new DataView(buffer);
  return buffer.byteLength>=12&&header.getUint32(0,true)===0x46546c67&&header.getUint32(8,true)===buffer.byteLength;
}

/** Static hosts do not consistently compress GLBs. Try the lossless sidecar
 * first, retaining the original for older browsers or incomplete downloads. */
export async function fetchCharacterBuffer(url,{fetcher=globalThis.fetch,decompress=globalThis.DecompressionStream,priority='auto',onProgress=()=>{}}={}){
  if(typeof decompress==='function'){
    try{
      const response=await fetcher(url+'.gz',{priority});
      if(response.ok){
        let buffer=await readTransfer(response,onProgress,false);
        const bytes=new Uint8Array(buffer);
        // Browsers can decode a Content-Encoding:gzip response themselves.
        if(bytes[0]===0x1f&&bytes[1]===0x8b){
          onProgress({phase:'unpacking'});
          buffer=await new Response(new Blob([buffer]).stream().pipeThrough(new decompress('gzip'))).arrayBuffer();
        }
        if(isModel(buffer))return buffer;
      }
    }catch{/* A plain GLB remains available when decompression fails. */}
    onProgress({phase:'fallback'});
  }
  const response=await fetcher(url,{priority});
  if(!response.ok)throw new Error(`Portrait model download failed (${response.status}).`);
  const buffer=await readTransfer(response,onProgress,true);
  if(!isModel(buffer))throw new Error('Incomplete portrait model download.');
  return buffer;
}

export const readCharacterBuffer=createCharacterBufferLoader(Object.values(CHARACTER_URLS),fetchCharacterBuffer);
const sourceFor=form=>CHARACTER_URLS[form]||CHARACTER_URLS.masculine;
export const preloadCharacter=(form,priority)=>readCharacterBuffer.preload(sourceFor(form),priority);
export const watchCharacter=(form,update)=>readCharacterBuffer.watch(sourceFor(form),update);
