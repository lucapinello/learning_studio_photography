// Keep model fetching independent of the renderer bundle so both downloads can
// start together. Only the two shipped sources are retained between views.
export const CHARACTER_URLS={masculine:new URL('./assets/characters/portrait-male.glb',import.meta.url).href,feminine:new URL('./assets/characters/portrait-female.glb',import.meta.url).href};

export function createCharacterBufferLoader(urls,read){
  const allowed=new Set(urls),pending=new Map();
  function source(url){
    if(!allowed.has(url))return Promise.resolve().then(()=>read(url));
    let promise=pending.get(url);
    if(!promise){
      promise=Promise.resolve().then(()=>read(url));pending.set(url,promise);
      promise.catch(()=>{if(pending.get(url)===promise)pending.delete(url);});
    }
    return promise;
  }
  const load=async url=>(await source(url)).slice(0);
  // Warming retains just the source bytes; parsers get independent buffers.
  load.preload=url=>source(url).then(()=>undefined);
  return load;
}

/** Static hosts do not consistently compress GLBs. Use the lossless sidecar
 * when native streaming decompression is available, with the original GLB as
 * a fallback for older browsers, interrupted upgrades, or missing sidecars. */
export async function fetchCharacterBuffer(url,{fetcher=globalThis.fetch,decompress=globalThis.DecompressionStream}={}){
  if(typeof decompress==='function'){
    try{
      const response=await fetcher(url+'.gz');
      if(response.ok){
        let buffer=await response.arrayBuffer();const bytes=new Uint8Array(buffer);
        // Some hosts also send Content-Encoding:gzip and the browser has
        // already decoded the response. Accept either representation once.
        if(bytes[0]===0x1f&&bytes[1]===0x8b){
          buffer=await new Response(new Blob([buffer]).stream().pipeThrough(new decompress('gzip'))).arrayBuffer();
        }
        const header=new DataView(buffer);
        if(buffer.byteLength>=12&&header.getUint32(0,true)===0x46546c67&&header.getUint32(8,true)===buffer.byteLength)return buffer;
      }
    }catch{/* A plain GLB remains available when decompression fails. */}
  }
  const response=await fetcher(url);
  if(!response.ok)throw new Error(`Portrait model download failed (${response.status}).`);
  return response.arrayBuffer();
}

export const readCharacterBuffer=createCharacterBufferLoader(Object.values(CHARACTER_URLS),fetchCharacterBuffer);

export function preloadCharacter(form){
  return readCharacterBuffer.preload(CHARACTER_URLS[form]||CHARACTER_URLS.masculine);
}
