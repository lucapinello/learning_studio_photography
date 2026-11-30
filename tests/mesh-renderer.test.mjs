import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {THREE,GLTFLoader,PhysicalPathTracingMaterial} from '../dist/vendor/mesh-vendor.js';
import {meshRoomPanels,toMeshCoordinates,disposeMeshPathTracer,patchMeshCoverageTraversal} from '../dist/mesh-renderer.js';
import {prepareCharacter,applyCharacterPose,disposeCharacter} from '../dist/character-model.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} differs from ${b}`);
const room={width:5,depth:4,height:3,backdropY:2};
const wallArea=(panels,wall)=>panels.filter(p=>p.wall===wall).reduce((area,p)=>area+(p.u1-p.u0)*(p.z1-p.z0),0);

test('coordinate conversion preserves camera/front orientation and vertical height',()=>{
  assert.deepEqual(toMeshCoordinates([.4,-2,1.25]),[.4,1.25,2]);
  assert.deepEqual(toMeshCoordinates([0,1,0]),[0,0,-1]);
});

test('walls enclose the room, and each enabled window opens only its own wall',()=>{
  const closed=meshRoomPanels(room);
  for(const wall of ['left','right','back','front'])near(wallArea(closed,wall),wall==='left'||wall==='right'?12:15);
  for(const wall of ['left','right','back','front']){
    const windows=[{id:'window',wall,offset:0,height:1.5,width:1.2,windowHeight:1.4}];
    const open=meshRoomPanels(room,windows);
    near(wallArea(open,wall),wallArea(closed,wall)-1.2*1.4);
    for(const other of ['left','right','back','front'].filter(w=>w!==wall))near(wallArea(open,other),wallArea(closed,other));
    assert.deepEqual(meshRoomPanels(room,[{...windows[0],enabled:false}]),closed);
  }
});

test('overlapping window apertures are subtracted as a union without duplicate wall panels',()=>{
  const windows=[{id:'one',wall:'back',offset:-.25,height:1.5,width:1,windowHeight:1},
    {id:'two',wall:'back',offset:.25,height:1.5,width:1,windowHeight:1}];
  const panels=meshRoomPanels(room,windows).filter(p=>p.wall==='back');
  near(wallArea(panels,'back'),15-1.5);
  for(let i=0;i<panels.length;i++)for(let j=i+1;j<panels.length;j++){
    const a=panels[i],b=panels[j];
    assert.ok(Math.min(a.u1,b.u1)<=Math.max(a.u0,b.u0)||Math.min(a.z1,b.z1)<=Math.max(a.z0,b.z0));
  }
});

function fixture(){
  const scene=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(.5,2,.3),new THREE.MeshStandardMaterial({color:'#bb9977',emissive:'#ff3300'}));
  body.position.y=1;scene.add(body);
  const marker=new THREE.Object3D();marker.name='portrait_face_anchor';marker.position.y=1.7;scene.add(marker);
  const head=new THREE.Object3D();head.name='head';scene.add(head);
  const hair=new THREE.Mesh(new THREE.BoxGeometry(.2,.1,.2),new THREE.MeshStandardMaterial({color:'#ffffff'}));hair.name='portrait_hair';hair.position.y=1.85;scene.add(hair);
  const clips=[['neutral',0],['chin-down',.3],['head-tilt',-.2]].map(([name,value])=>new THREE.AnimationClip(name,1,[new THREE.NumberKeyframeTrack('head.rotation[x]',[0,1],[value,value])]));
  return {gltf:{scene,animations:clips},head,hair,marker,body};
}

test('import normalization puts the authored face anchor at lesson height without changing proportions',()=>{
  const {gltf,marker,body}=fixture(),asset=prepareCharacter(gltf),position=new THREE.Vector3();
  marker.getWorldPosition(position);near(position.y,1.25);
  near(asset.scale,1.25/1.7);near(asset.group.scale.x,asset.group.scale.y);
  near(new THREE.Box3().setFromObject(asset.group).min.y,0);
  assert.equal(body.material.emissive.getHex(),0);assert.equal(body.material.emissiveIntensity,0);
  disposeCharacter(asset);
});

test('authored poses change actual transforms and neutral restores them without accumulated rotations',()=>{
  const {gltf,head}=fixture(),asset=prepareCharacter(gltf);
  applyCharacterPose(asset,{pose:'chin-down'});near(head.rotation.x,.3);
  applyCharacterPose(asset,{pose:'head-tilt'});near(head.rotation.x,-.2);
  applyCharacterPose(asset,{pose:'neutral'});near(head.rotation.x,0);
  applyCharacterPose(asset,{pose:'unknown'});near(head.rotation.x,0);
  disposeCharacter(asset);
});

test('hair switches actual visibility and tint resets between updates',()=>{
  const {gltf,hair}=fixture(),asset=prepareCharacter(gltf);
  applyCharacterPose(asset,{hair:'none',hairTone:'dark'});assert.equal(hair.visible,false);
  const dark=hair.material.color.clone();
  applyCharacterPose(asset,{hair:'sculpted',hairTone:'light'});assert.equal(hair.visible,true);assert.ok(hair.material.color.r>dark.r);
  applyCharacterPose(asset,{hair:'sculpted'});assert.equal(hair.material.color.getHex(),0xffffff);
  disposeCharacter(asset);
});

test('hair, brows and lashes preserve fractional coverage while eyes retain their imported mask',()=>{
  const {gltf}=fixture(),cards=[];
  for(const name of ['portrait_hair','portrait_eyebrows','portrait_eyelashes','portrait_eyes']){
    const texture=new THREE.DataTexture(new Uint8Array([90,60,30,185]),1,1);
    const material=new THREE.MeshStandardMaterial({name,map:texture,alphaTest:.4,opacity:.8,side:THREE.FrontSide});
    const card=new THREE.Mesh(new THREE.PlaneGeometry(.1,.1),material);card.name=name;card.position.y=1.4;gltf.scene.add(card);cards.push(card);
  }
  const asset=prepareCharacter(gltf);
  for(const card of cards.slice(0,3)){
    assert.equal(card.material.transparent,true);assert.equal(card.material.alphaTest,0);
    assert.equal(card.material.side,THREE.DoubleSide);assert.equal(card.material.userData.portraitCoverage,true);
    assert.equal(card.material.userData.coverageHair,true);
    assert.equal(card.material.opacity,.8);assert.equal(card.material.map.image.data[3],185);
  }
  const eyes=cards[3].material;
  assert.equal(eyes.alphaTest,.4);assert.equal(eyes.transparent,false);assert.equal(eyes.side,THREE.FrontSide);
  assert.equal(eyes.userData.portraitCoverage,undefined);assert.equal(eyes.map.image.data[3],185);
  disposeCharacter(asset);
});

test('character teardown releases shared geometry and materials once',()=>{
  const {gltf,body}=fixture(),asset=prepareCharacter(gltf);let geometryDisposals=0,materialDisposals=0;
  body.geometry.addEventListener('dispose',()=>geometryDisposals++);body.material.addEventListener('dispose',()=>materialDisposals++);
  disposeCharacter(asset);disposeCharacter(asset);
  assert.equal(geometryDisposals,1);assert.equal(materialDisposals,1);
});

test('pinned path tracer cleanup releases both resolutions without its broken upstream destructor',()=>{
  const counts={},resource=key=>({dispose(){counts[key]=(counts[key]||0)+1;}}),material={...resource('material'),uniforms:{map:{value:resource('texture')}}};
  disposeMeshPathTracer({_quad:{...resource('quad'),material},_pathTracer:{...resource('full'),material},_lowResPathTracer:{...resource('low'),material},_generator:{geometry:resource('geometry')},_internalBackground:resource('background')});
  assert.deepEqual(counts,{texture:1,material:1,quad:1,full:1,low:1,background:1,geometry:1});
});

test('GPU coverage adapter preserves close skin behind hair while retaining ordinary bounce offsets',()=>{
  const material=new PhysicalPathTracingMaterial();patchMeshCoverageTraversal(material);
  const shader=material.fragmentShader;
  assert.match(shader,/only allow a limited number of transparency discards[\s\S]*?ray\.origin = stepCoverageRayOrigin/);
  assert.match(shader,/material\.transparent \|\| material\.alphaTest > 0\.0\) \? stepCoverageRayOrigin/);
  assert.match(shader,/vec3 hitPoint = stepRayOrigin\(/,'Opaque reflection origins keep their normal offset');
  const opaqueOffset=Number(shader.match(/#define RAY_OFFSET (\S+)/)[1]);
  const coverageOffset=Number(shader.match(/return point \+ rayDirection \* \( maxPoint \+ 1\.0 \) \* ([^;]+);/)[1]);
  const skin=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),new THREE.MeshBasicMaterial());
  skin.position.set(0,1.25,.1-.00005);skin.updateMatrixWorld(true);
  const ray=new THREE.Raycaster(),direction=new THREE.Vector3(0,0,-1);
  const hitsAfterStep=offset=>{
    // Evaluate the adapter's origin arithmetic in Float32, as in the shader.
    const advance=Math.fround(Math.fround(1.25+1)*offset);
    ray.set(new THREE.Vector3(0,1.25,Math.fround(Math.fround(.1)-advance)),direction);
    return ray.intersectObject(skin).length;
  };
  assert.equal(hitsAfterStep(opaqueOffset),0,'Old offset jumped over skin only50µm behind the card');
  assert.ok(hitsAfterStep(coverageOffset)>0,'Coverage continuation must still hit the nearby skin');
  patchMeshCoverageTraversal(material);assert.equal(material.fragmentShader,shader,'Adapter must be idempotent');
  skin.geometry.dispose();skin.material.dispose();material.dispose();
});

test('GPU coverage adapter rejects an unexpected vendor shader instead of silently leaving the defect',()=>{
  assert.throws(()=>patchMeshCoverageTraversal({fragmentShader:'different shader',userData:{}}),/version does not match/);
});

async function geometryOnlyGlb(name){
  const bytes=await readFile(new URL(`../dist/assets/characters/portrait-${name}.glb`,import.meta.url));
  const jsonLength=bytes.readUInt32LE(12),document=JSON.parse(bytes.subarray(20,20+jsonLength).toString());
  const binaryStart=20+jsonLength,binaryLength=bytes.readUInt32LE(binaryStart);
  document.buffers[0].uri='data:application/octet-stream;base64,'+bytes.subarray(binaryStart+8,binaryStart+8+binaryLength).toString('base64');
  // Node has no image decoder. Remove only the in-memory material texture
  // references; import the production geometry, skinning and clips unchanged.
  document.materials=(document.materials||[]).map(material=>({name:material.name,doubleSided:material.doubleSided,pbrMetallicRoughness:{baseColorFactor:material.pbrMetallicRoughness?.baseColorFactor}}));
  delete document.textures;delete document.images;delete document.samplers;
  globalThis.ProgressEvent??=class ProgressEvent{constructor(type,options={}){this.type=type;Object.assign(this,options);}};
  return new GLTFLoader().parseAsync(JSON.stringify(document),'');
}

function sampledVertices(asset){
  const vertices=[],point=new THREE.Vector3();
  asset.group.traverse(node=>{
    if(!node.isSkinnedMesh)return;
    for(let i=0;i<node.geometry.attributes.position.count;i+=29){node.getVertexPosition(i,point).applyMatrix4(node.matrixWorld);vertices.push(point.x,point.y,point.z);}
  });
  return vertices;
}

for(const form of ['male','female'])test(`production ${form} GLB loads in Three with a face anchor and seven distinct skinned poses`,async()=>{
  const gltf=await geometryOnlyGlb(form),asset=prepareCharacter(gltf),marker=asset.source.getObjectByName('portrait_face_anchor');
  assert.ok(marker,'Export must carry its precise face-height anchor');
  near(marker.getWorldPosition(new THREE.Vector3()).y,1.25);
  let vertices=0;asset.source.traverse(node=>{if(node.isSkinnedMesh)vertices+=node.geometry.attributes.position.count;});
  assert.ok(vertices>20000,'Detailed model must retain the production mesh');
  const neutral=sampledVertices(asset);
  for(const pose of ['three-quarter','chin-down','hand-hip','arms-crossed','head-tilt','hand-chin']){
    assert.ok(asset.animations.some(clip=>clip.name===pose),`Missing authored ${pose} clip`);
    applyCharacterPose(asset,{pose});const posed=sampledVertices(asset);
    assert.equal(posed.length,neutral.length);
    const changed=posed.filter((value,index)=>Math.abs(value-neutral[index])>.001).length;
    assert.ok(changed>30,`${pose} must move actual mesh vertices, found ${changed}`);
  }
  applyCharacterPose(asset,{pose:'neutral'});
  sampledVertices(asset).forEach((value,index)=>near(value,neutral[index]));
  disposeCharacter(asset);
});
