import test from 'node:test';
import assert from 'node:assert/strict';
import {Worker as NodeWorker} from 'node:worker_threads';
import {THREE,MeshBVH} from '../dist/vendor/mesh-vendor.js';
import {MeshBvhWorker,createLatestUpdateQueue} from '../dist/mesh-bvh-worker.js';

function nodeWorkerAdapter(){
  const worker=new NodeWorker(`
    const {parentPort,workerData}=require('node:worker_threads');
    globalThis.onmessage=null;
    globalThis.postMessage=(data,transfers)=>parentPort.postMessage(data,transfers);
    import(workerData).then(()=>parentPort.on('message',data=>globalThis.onmessage({data})));
  `,{eval:true,workerData:new URL('../dist/vendor/mesh-bvh-worker.js',import.meta.url).href});
  const adapter={postMessage:(data,transfers)=>worker.postMessage(data,transfers),terminate:()=>worker.terminate()};
  worker.on('message',data=>adapter.onmessage?.({data}));worker.on('error',error=>adapter.onerror?.(error));return adapter;
}

test('shipped worker builds real BVH off thread and restores transferred geometry with identical ray hits',async()=>{
  const geometry=new THREE.SphereGeometry(.5,24,16),reference=geometry.clone(),options={indirect:true,maxLeafTris:1};
  const expected=new MeshBVH(reference,options),worker=new MeshBvhWorker({createWorker:nodeWorkerAdapter});
  const positions=geometry.attributes.position.array,originalLength=positions.length;
  try{
    const pending=worker.generate(geometry,options);
    assert.equal(positions.byteLength,0,'Worker owns transferred vertex buffer during construction');
    const actual=await pending;
    assert.equal(geometry.attributes.position.array.length,originalLength);
    assert.ok(geometry.boundingBox);
    for(const x of [-.3,0,.3]){
      const ray=new THREE.Ray(new THREE.Vector3(x,0,2),new THREE.Vector3(0,0,-1));
      const a=actual.raycastFirst(ray,THREE.DoubleSide),b=expected.raycastFirst(ray,THREE.DoubleSide);
      assert.ok(a&&b);assert.ok(Math.abs(a.distance-b.distance)<1e-6);
    }
  }finally{worker.dispose();geometry.dispose();reference.dispose();}
});

test('worker failure and disposal settle pending builds instead of hanging the loader',async()=>{
  let adapter;const worker=new MeshBvhWorker({createWorker:()=>adapter={postMessage(){},terminate(){this.terminated=true;}}});
  const geometry=new THREE.PlaneGeometry(1,1),pending=worker.generate(geometry);
  worker.dispose();await assert.rejects(pending,/disposed/);assert.equal(adapter.terminated,true);
  await assert.rejects(worker.generate(geometry),/disposed/);geometry.dispose();
  const failed=new MeshBvhWorker({createWorker:()=>adapter={postMessage(){},terminate(){}}});
  adapter.onerror({message:'Could not load module'});await assert.rejects(failed.generate(new THREE.PlaneGeometry(1,1)),/Could not load module/);failed.dispose();
});

const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
test('scene queue serializes builds and renders only the latest waiting state',async()=>{
  const gate=deferred(),started=[];let active=0,maxActive=0;
  const queue=createLatestUpdateQueue(async value=>{active++;maxActive=Math.max(maxActive,active);started.push(value);if(value===1)await gate.promise;active--;return {value};});
  const first=queue.update(1),middle=queue.update(2),latest=queue.update(3);
  assert.deepEqual(await middle,{cancelled:true});gate.resolve();
  assert.deepEqual(await first,{value:1});assert.deepEqual(await latest,{value:3});
  assert.deepEqual(started,[1,3]);assert.equal(maxActive,1);queue.dispose();
});

test('queue disposal settles active and waiting callers while errors cancel later work',async()=>{
  const gate=deferred(),queue=createLatestUpdateQueue(async()=>{await gate.promise;return {cancelled:false};});
  const active=queue.update(1),waiting=queue.update(2);queue.dispose();
  assert.deepEqual(await active,{cancelled:true});assert.deepEqual(await waiting,{cancelled:true});gate.resolve();
  const failGate=deferred(),calls=[],failed=createLatestUpdateQueue(async value=>{calls.push(value);await failGate.promise;throw Error('Worker stopped');});
  const first=failed.update(1),next=failed.update(2);const rejection=assert.rejects(first,/Worker stopped/);failGate.resolve();
  await rejection;assert.deepEqual(await next,{cancelled:true});assert.deepEqual(await failed.update(3),{cancelled:true});assert.deepEqual(calls,[1]);
});

test('worker-built indirect BVH can refit moved triangles and match a newly built tree', async () => {
  const geometry = new THREE.SphereGeometry(.5, 16, 12);
  const options = {indirect: true, maxLeafTris: 1};
  const worker = new MeshBvhWorker({createWorker: nodeWorkerAdapter});
  try {
    const restored = await worker.generate(geometry, options);
    geometry.translate(1.25, 0, 0);
    restored.refit();
    const rebuilt = new MeshBVH(geometry, options);
    for (const x of [0, 1, 1.25, 1.5]) {
      const ray = new THREE.Ray(new THREE.Vector3(x, 0, 2), new THREE.Vector3(0, 0, -1));
      const actual = restored.raycastFirst(ray, THREE.DoubleSide);
      const expected = rebuilt.raycastFirst(ray, THREE.DoubleSide);
      if (x === 0) assert.equal(actual, null);
      else {
        assert.ok(actual && expected);
        assert.ok(Math.abs(actual.distance - expected.distance) < 1e-6);
      }
    }
  } finally {
    worker.dispose();
    geometry.dispose();
  }
});
