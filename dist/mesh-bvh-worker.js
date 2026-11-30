import {THREE,MeshBVH} from './vendor/mesh-vendor.js';

/** Client for the pinned three-mesh-bvh worker protocol. Only flattened mesh
 * buffers cross the boundary; textures, the scene and the WebGL context stay
 * with the renderer. A controller serializes builds before calling generate. */
export class MeshBvhWorker {
  constructor({createWorker=()=>new Worker(new URL('./vendor/mesh-bvh-worker.js',import.meta.url),{type:'module'})}={}){
    this.worker=createWorker();this.pending=null;this.disposed=false;
    this.worker.onerror=event=>this.fail(new Error(`Shadow worker failed: ${event.message||'unknown error'}`));
    this.worker.onmessage=event=>this.receive(event.data);
  }
  generate(geometry,options={}){
    if(this.disposed)return Promise.reject(new Error('Shadow worker disposed'));
    if(this.error)return Promise.reject(this.error);
    if(this.pending)return Promise.reject(new Error('Shadow build is already running'));
    if(geometry.attributes.position.isInterleavedBufferAttribute||geometry.index?.isInterleavedBufferAttribute)return Promise.reject(new Error('Interleaved shadow geometry is unsupported'));
    return new Promise((resolve,reject)=>{
      this.pending={geometry,options,resolve,reject};
      const position=geometry.attributes.position.array,index=geometry.index?.array||null;
      const arrays=[position,...(index?[index]:[])];
      const transfers=arrays.map(array=>array.buffer).filter(buffer=>typeof SharedArrayBuffer==='undefined'||!(buffer instanceof SharedArrayBuffer));
      try{
        this.worker.postMessage({position,index,options:{...options,onProgress:null,includedProgressCallback:Boolean(options.onProgress),groups:geometry.groups.map(group=>({...group}))}},transfers);
      }catch(error){this.fail(error);}
    });
  }
  receive(data){
    const job=this.pending;if(!job)return;
    if(data.error){this.fail(new Error(`Shadow build failed: ${data.error.message||data.error}`));return;}
    if(!data.serialized){job.options.onProgress?.(data.progress);return;}
    this.pending=null;
    try{
      const {geometry}=job,{serialized}=data;
      geometry.attributes.position.array=data.position;
      if(serialized.index){
        if(geometry.index)geometry.index.array=serialized.index;
        else geometry.setIndex(new THREE.BufferAttribute(serialized.index,1));
      }
      const bvh=MeshBVH.deserialize(serialized,geometry,{setIndex:false});
      // In 0.7.4 the constructor captures its indirect buffer before
      // deserialize installs the worker's table. Pose changes refit this BVH.
      const triangles = serialized.indirectBuffer;
      if (triangles) bvh.resolveTriangleIndex = index => triangles[index];
      if(job.options.setBoundingBox!==false)geometry.boundingBox=bvh.getBoundingBox(new THREE.Box3());
      job.options.onProgress?.(1);job.resolve(bvh);
    }catch(error){this.error=error;job.reject(error);}
  }
  fail(error){this.error=error;const job=this.pending;this.pending=null;job?.reject(error);}
  dispose(){if(this.disposed)return;this.disposed=true;this.worker.terminate();this.fail(new Error('Shadow worker disposed'));}
}

/** Keep one active build and only the newest waiting scene. Every caller gets
 * a settled promise, including snapshots superseded while a worker is busy. */
export function createLatestUpdateQueue(run){
  let active=null,pending=null,closed=false;
  async function drain(){
    if(active||closed)return;
    while(pending&&!closed){
      const job=pending;pending=null;active=job;
      try{const result=await run(job.value);job.resolve(closed?{cancelled:true}:result);}
      catch(error){closed=true;job.reject(error);pending?.resolve({cancelled:true});pending=null;}
      finally{active=null;}
    }
  }
  return {
    update(value){
      if(closed)return Promise.resolve({cancelled:true});
      return new Promise((resolve,reject)=>{pending?.resolve({cancelled:true});pending={value,resolve,reject};void drain();});
    },
    dispose(){closed=true;pending?.resolve({cancelled:true});active?.resolve({cancelled:true});pending=null;}
  };
}

// A frame plus a task gives the loading state a paint opportunity before
// Three flattens skinning geometry. Hidden tabs do not depend on rAF firing.
export function yieldForPortraitPaint(){
  return new Promise(resolve=>{
    if(typeof requestAnimationFrame==='function'&&typeof document!=='undefined'&&document.visibilityState!=='hidden')requestAnimationFrame(()=>setTimeout(resolve,0));
    else setTimeout(resolve,0);
  });
}
