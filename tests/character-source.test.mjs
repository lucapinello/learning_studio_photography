import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {createCharacterBufferLoader,fetchCharacterBuffer} from '../dist/character-source.js';

const makeGlb=()=>{
 const buffer=new ArrayBuffer(16),view=new DataView(buffer);
 view.setUint32(0,0x46546c67,true);view.setUint32(4,2,true);view.setUint32(8,16,true);return buffer;
};

test('a warmed model is reused by concurrent parsers without an extra source read',async()=>{
 let reads=0;const original=makeGlb(),load=createCharacterBufferLoader(['model'],async()=>{reads++;return original;});
 await load.preload('model');const [a,b]=await Promise.all([load('model'),load('model')]);
 assert.equal(reads,1);assert.notEqual(a,b);assert.notEqual(a,original);assert.deepEqual(a,original);
});

test('native decompression returns bit-identical GLB bytes from the smaller sidecar',async()=>{
 const original=makeGlb(),requests=[];
 const actual=await fetchCharacterBuffer('model.glb',{fetcher:async url=>{requests.push(url);return new Response(gzipSync(new Uint8Array(original)));}});
 assert.deepEqual(actual,original);assert.deepEqual(requests,['model.glb.gz']);
});

test('already decoded sidecars do not get decompressed a second time',async()=>{
 const original=makeGlb();let requests=0;
 assert.deepEqual(await fetchCharacterBuffer('model.glb',{fetcher:async()=>{requests++;return new Response(original);}}),original);
 assert.equal(requests,1);
});

test('missing and damaged sidecars fall back to the original GLB',async()=>{
 const original=makeGlb();
 for(const sidecar of [()=>new Response('',{status:404}),()=>new Response('not a GLB'),()=>new Response(new Uint8Array([0x1f,0x8b,0]))]){
  const requests=[];
  const actual=await fetchCharacterBuffer('model.glb',{fetcher:async url=>{requests.push(url);return url.endsWith('.gz')?sidecar():new Response(original);}});
  assert.deepEqual(actual,original);assert.deepEqual(requests,['model.glb.gz','model.glb']);
 }
});

test('browsers without native decompression request only the original GLB',async()=>{
 const original=makeGlb(),requests=[];
 assert.deepEqual(await fetchCharacterBuffer('model.glb',{decompress:null,fetcher:async url=>{requests.push(url);return new Response(original);}}),original);
 assert.deepEqual(requests,['model.glb']);
});

test('a lab joining a low priority Home transfer receives current progress and shares one read',async()=>{
 let reads=0,finish,notify;
 const load=createCharacterBufferLoader(['model'],async(url,{priority,onProgress})=>{
  reads++;assert.equal(priority,'low');notify=onProgress;
  onProgress({phase:'download',loaded:8,total:16});
  return new Promise(resolve=>{finish=resolve;});
 });
 const home=[],lab=[];
 const leave=load.watch('model',s=>home.push(s.phase));
 const warming=load.preload('model','low');
 await Promise.resolve();
 leave();
 const open=load('model');
 const stop=load.watch('model',s=>lab.push(s));
 notify({phase:'unpacking'});finish(makeGlb());
 await warming;assert.deepEqual(await open,makeGlb());stop();
 assert.equal(reads,1);
 assert.deepEqual(home,['idle','connecting','download']);
 assert.deepEqual(lab,[{phase:'download',loaded:8,total:16},{phase:'unpacking'},{phase:'ready'}]);
});

test('download progress counts streamed bytes and omits unreliable totals',async()=>{
 const original=makeGlb();
 for(const [headers,total] of [[{'content-length':'16'},16],[{},null],[{'content-length':'8','content-encoding':'gzip'},null]]){
  const updates=[];
  const fetcher=async()=>new Response(new ReadableStream({start(controller){
   controller.enqueue(new Uint8Array(original,0,6));controller.enqueue(new Uint8Array(original,6));controller.close();
  }}),{headers});
  assert.deepEqual(await fetchCharacterBuffer('model.glb',{fetcher,onProgress:s=>updates.push(s)}),original);
  assert.deepEqual(updates.map(s=>[s.loaded,s.total]),[[0,total],[6,total],[16,total]]);
 }
});

test('a damaged background transfer never marks the model ready and the lab can retry',async()=>{
 const phases=[];let broken=true;
 const load=createCharacterBufferLoader(['model'],(url,opts)=>fetchCharacterBuffer(url,{...opts,fetcher:async()=>new Response(broken?'incomplete':makeGlb())}));
 const stop=load.watch('model',s=>phases.push(s.phase));
 await assert.rejects(load.preload('model','low'),/Incomplete/);
 assert.ok(phases.includes('fallback'));assert.equal(phases.at(-1),'failed');assert.ok(!phases.includes('ready'));
 broken=false;
 assert.deepEqual(await load('model'),makeGlb());assert.equal(phases.at(-1),'ready');stop();
});
