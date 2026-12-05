import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {THREE,GLTFLoader,MeshBVH,StaticGeometryGenerator,PhysicalPathTracingMaterial} from '../dist/vendor/mesh-vendor.js';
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

// Float32 port of the pinned BVH GLSL triangle predicate. Three.Raycaster
// rejects negative distances already, so it cannot catch this GPU-only defect.
function gpuTriangleHit(shader,origin,direction,triangle){
  const source=shader.match(/bool intersectsTriangle\([\s\S]*?\n\}/)[0];
  assert.match(source,/dist = uvt\.z;/);
  assert.match(source,/uvt \+= vec4\( TRI_INTERSECT_EPSILON \);/);
  const epsilon=Number(shader.match(/#define TRI_INTERSECT_EPSILON (\S+)/)[1]);
  const f=Math.fround,sub=(a,b)=>a.map((v,i)=>f(v-b[i]));
  const cross=(a,b)=>[f(f(a[1]*b[2])-f(a[2]*b[1])),f(f(a[2]*b[0])-f(a[0]*b[2])),f(f(a[0]*b[1])-f(a[1]*b[0]))];
  const dot=(a,b)=>f(f(f(a[0]*b[0])+f(a[1]*b[1]))+f(a[2]*b[2]));
  const [a,b,c]=triangle.map(v=>v.map(f)),edge1=sub(b,a),edge2=sub(c,a),normal=cross(edge1,edge2);
  const invdet=f(1/f(-dot(direction,normal))),AO=sub(origin,a),DAO=cross(AO,direction);
  const u=f(dot(edge2,DAO)*invdet),v=f(-dot(edge1,DAO)*invdet),dist=f(dot(AO,normal)*invdet),w=f(f(1-u)-v);
  const acceptsBehindOrigin=!/return dist >= 0\.0 &&/.test(source);
  return {hit:(acceptsBehindOrigin||dist>=0)&&[u,v,dist,w].every(v=>f(v+epsilon)>=0),dist};
}

function gpuCoverageStep(origin,direction,dist){
  const f=Math.fround,point=origin.map((v,i)=>f(v+f(direction[i]*dist)));
  const step=f(f(Math.max(...point.map(Math.abs))+1)*1e-6);
  return point.map((v,i)=>f(v+f(direction[i]*step)));
}

test('GPU transparent card traversal rejects negative-distance self hits and reaches a nearby eye or skin',()=>{
  const material=new PhysicalPathTracingMaterial(),before=material.fragmentShader;
  patchMeshCoverageTraversal(material);const after=material.fragmentShader;
  // This angled card has a volumetric AABB. The continuation remains inside
  // that box, so BVH bounds cannot cull its behind-origin triangle for us.
  const card=[[-.1,1.15,.05],[.1,1.15,.15],[0,1.35,.1]];
  const skin=card.map(v=>[v[0],v[1],v[2]-.00005]);
  const direction=[0,0,-1],start=[0,1.25,.3];
  const first=gpuTriangleHit(before,start,direction,card);assert.ok(first.hit);
  const advanced=gpuCoverageStep(start,direction,first.dist);
  const repeated=gpuTriangleHit(before,advanced,direction,card);
  assert.ok(repeated.hit&&repeated.dist<0,'Pinned shader accepts a discarded card behind the origin');
  assert.equal(gpuTriangleHit(after,advanced,direction,card).hit,false,'Patched shader rejects the same card');
  assert.ok(gpuTriangleHit(after,advanced,direction,skin).hit,'Nearby eye/skin is not skipped');
  const trace=shader=>{
    let origin=start;
    for(let count=0;count<24;count++){
      const hits=[card,skin].map((triangle,index)=>({...gpuTriangleHit(shader,origin,direction,triangle),index})).filter(h=>h.hit).sort((a,b)=>a.dist-b.dist);
      if(!hits.length)return 'miss';
      if(hits[0].index===1)return 'skin';
      origin=gpuCoverageStep(origin,direction,hits[0].dist);
    }
    return 'budget exhausted';
  };
  assert.equal(trace(before),'budget exhausted');
  assert.equal(trace(after),'skin');
  material.dispose();
});

test('GPU distance correction keeps triangle-edge coverage tolerance and both ray traversal paths',()=>{
  const material=new PhysicalPathTracingMaterial();patchMeshCoverageTraversal(material);
  const shader=material.fragmentShader;
  const triangle=[[0,0,0],[1,0,0],[0,1,0]];
  assert.ok(gpuTriangleHit(shader,[-.000005,.5,1],[0,0,-1],triangle).hit,'Barycentric tolerance still closes shared-edge gaps');
  assert.equal(gpuTriangleHit(shader,[-.00002,.5,1],[0,0,-1],triangle).hit,false);
  assert.equal(gpuTriangleHit(shader,[.25,.25,-.000005],[0,0,-1],triangle).hit,false,'Negative distance is rejected even inside the tolerance');
  assert.match(shader,/only allow a limited number of transparency discards[\s\S]*?stepCoverageRayOrigin/);
  assert.match(shader,/adjust the ray to the new surface[\s\S]*?material\.transparent \|\| material\.alphaTest > 0\.0\) \? stepCoverageRayOrigin/);
  assert.match(shader,/vec3 hitPoint = stepRayOrigin\(/,'Ordinary scattering retains the robust normal offset');
  material.dispose();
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

function skinnedSurface(skin, bonePattern) {
  const {position, skinWeight, skinIndex} = skin.geometry.attributes;
  const included = new Uint8Array(position.count), world = new Float32Array(position.count * 3);
  const point = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    let strongest = 0;
    for (let k = 1; k < 4; k++) {
      if (skinWeight.getComponent(i, k) > skinWeight.getComponent(i, strongest)) strongest = k;
    }
    const bone = skin.skeleton.bones[skinIndex.getComponent(i, strongest)];
    if (!bonePattern.test(bone.name)) continue;
    included[i] = 1;
    skin.getVertexPosition(i, point).applyMatrix4(skin.matrixWorld).toArray(world, i * 3);
  }
  const triangles = [], source = skin.geometry.index;
  for (let i = 0; i < source.count; i += 3) {
    const a = source.getX(i), b = source.getX(i + 1), c = source.getX(i + 2);
    if (included[a] && included[b] && included[c]) triangles.push(a, b, c);
  }
  assert.ok(triangles.length > 0, `No skinned surface for ${bonePattern}`);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(world, 3));
  geometry.setIndex(triangles);
  geometry.boundsTree = new MeshBVH(geometry);
  return geometry;
}

for (const form of ['female', 'male']) test(`raised fingertips and thumb clear the ${form} face and hair`, async t => {
  const asset = prepareCharacter(await geometryOnlyGlb(form));
  t.after(() => disposeCharacter(asset));
  const skin = asset.source.getObjectByName('Portrait_' + form + '_skin');
  const hair = asset.source.getObjectByName('Portrait_' + form + '_hair');
  for (const pose of ['hand-chin', 'hair-tuck']) {
    applyCharacterPose(asset, {pose});
    // Joint centres can stay outside the cheek even when fingertips pass through it.
    const hand = skinnedSurface(skin, /^(hand|wrist|thumb|index|middle|ring|pinky).*_r$/);
    assert.ok(hand.index.count / 3 > 12_000, 'Test the palm and all five digits');
    const head = skinnedSurface(skin, /^(head|neck)/);
    const strands = skinnedSurface(hair, /./);
    const gap = other => hand.boundsTree.closestPointToGeometry(other, new THREE.Matrix4(), {}, {}).distance;
    const faceGap = gap(head), hairGap = gap(strands);
    assert.ok(faceGap > .002 && faceGap < .035, `${pose} hand-to-head clearance: ${faceGap * 1000} mm`);
    assert.ok(hairGap > .002, `${pose} hand-to-hair clearance: ${hairGap * 1000} mm`);
    for (const geometry of [hand, head, strands]) geometry.dispose();
  }
});

for (const form of ['female', 'male']) test(`production ${form} hand on hip rests just outside both garments and restores cleanly`, async () => {
  const gltf = await geometryOnlyGlb(form), sourceClip = gltf.animations.find(clip => clip.name === 'hand-hip');
  const asset = prepareCharacter(gltf), fitted = asset.animations.filter(clip => clip.name === 'hand-hip');
  assert.equal(fitted.length, 1);
  const changed = fitted[0].tracks.filter((track, i) => track !== sourceClip.tracks[i]);
  assert.deepEqual(changed.map(track => track.name).sort(), ['hand_l.quaternion', 'lowerarm_l.quaternion', 'upperarm_l.quaternion']);

  const neutral = sampledVertices(asset);
  applyCharacterPose(asset, {pose: 'hair-tuck'});
  const temple = sampledVertices(asset);
  applyCharacterPose(asset, {pose: 'hand-hip'});
  const hip = sampledVertices(asset);
  const point = name => asset.source.getObjectByName(name).getWorldPosition(new THREE.Vector3());
  const wrist = point('hand_l'), elbow = point('lowerarm_l');
  assert.ok(wrist.distanceTo(new THREE.Vector3(.136, .800, .086)) < 1e-6, 'The wrist reaches the front of the hip');
  assert.ok(elbow.x > wrist.x + .11 && elbow.y > wrist.y + .10, 'The elbow opens away from the waist');

  const garments = [];
  let skin;
  asset.source.traverse(node => {
    if (!node.isSkinnedMesh) return;
    if (/portrait_skin/.test(node.material.name)) skin = node;
    if (/fabric_(shirt|trousers)/.test(node.material.name)) garments.push(node);
  });
  assert.equal(garments.length, 2);
  const generator = new StaticGeometryGenerator(garments);
  generator.attributes = ['position'];
  const clothes = generator.generate(), tree = new MeshBVH(clothes);
  const hand = skinnedSurface(skin, /^(hand|wrist|thumb|index|middle|ring|pinky).*_l$/);
  assert.ok(hand.index.count / 3 > 12_000, 'The hand check includes the palm and individual fingers');
  const gap = tree.closestPointToGeometry(hand, new THREE.Matrix4(), {}, {}).distance;
  assert.ok(gap > .0005 && gap < .005, `The hand should clear the garments by less than 5 mm; found ${gap * 1000} mm`);
  hand.dispose();
  clothes.dispose();

  for (const [pose, expected] of [['hand-hip', hip], ['hair-tuck', temple], ['hand-hip', hip], ['neutral', neutral]]) {
    applyCharacterPose(asset, {pose});
    assert.deepEqual(sampledVertices(asset), expected, `Reapplying ${pose} restores the original skinned surface`);
  }
  disposeCharacter(asset);
});

for (const form of ['female', 'male']) test(`production ${form} leans from the hips with a level head, planted feet and attached hair`, async () => {
  const asset = prepareCharacter(await geometryOnlyGlb(form));
  const neutralClip = asset.animations.find(clip => clip.name === 'neutral');
  const leanClip = asset.animations.find(clip => clip.name === 'forward-lean');
  assert.ok(leanClip);
  const changed = leanClip.tracks.filter((track, i) => track !== neutralClip.tracks[i]);
  assert.deepEqual(changed.map(track => track.name).sort(), [
    'head.quaternion', 'neck_01.quaternion', 'pelvis.position', 'pelvis.quaternion',
    'thigh_l.quaternion', 'thigh_r.quaternion', 'upperarm_l.quaternion', 'upperarm_r.quaternion'
  ]);

  const neutral = sampledVertices(asset);
  const bonePosition = name => asset.source.getObjectByName(name).getWorldPosition(new THREE.Vector3());
  const boneRotation = name => asset.source.getObjectByName(name).getWorldQuaternion(new THREE.Quaternion()).normalize();
  const names = ['Root', 'pelvis', 'thigh_l', 'thigh_r', 'foot_l', 'foot_r', 'head', 'neck_01', 'upperarm_l', 'upperarm_r', 'hand_l', 'hand_r'];
  const before = new Map(names.map(name => [name, {position: bonePosition(name), rotation: boneRotation(name)}]));
  const feet = [], scalp = [];
  const worldVertex = (mesh, index) => mesh.getVertexPosition(index, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);
  asset.group.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    for (let i = 0; i < mesh.geometry.attributes.position.count; i += 11) {
      const position = worldVertex(mesh, i);
      if (position.y < 0.15) feet.push({mesh, i, position});
      if (position.y > 1.30 && /portrait_hair/.test(mesh.material.name)) scalp.push({mesh, i, position});
    }
  });
  assert.ok(feet.length > 500 && scalp.length > 20, 'Measure the actual footwear and textured hair mesh');
  applyCharacterPose(asset, {pose: 'chin-down'});
  const chinDown = sampledVertices(asset);
  applyCharacterPose(asset, {pose: 'forward-lean'});
  const lean = sampledVertices(asset);
  const delta = name => bonePosition(name).sub(before.get(name).position);
  for (const name of ['Root', 'thigh_l', 'thigh_r', 'foot_l', 'foot_r']) {
    assert.ok(delta(name).length() < 1e-6, `The ${name} stays over its floor mark`);
  }
  for (const [name, degrees] of [['pelvis', 12], ['neck_01', 6], ['head', 0], ['upperarm_l', 0], ['upperarm_r', 0], ['thigh_l', 0], ['thigh_r', 0]]) {
    const rotation = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), degrees * Math.PI / 180);
    assert.ok(boneRotation(name).angleTo(rotation.multiply(before.get(name).rotation)) < 1e-5, `${name} turns ${degrees}° from upright in world space`);
  }
  const head = delta('head');
  assert.ok(head.z > .09 && head.z < .11 && head.y < 0 && head.y > -.02, 'The level face moves toward the frontal camera');
  for (const side of ['l', 'r']) {
    const shoulder = delta('upperarm_' + side);
    assert.ok(shoulder.z > .065 && shoulder.z < head.z);
    assert.ok(delta('hand_' + side).distanceTo(shoulder) < 1e-6, 'The arm hangs under its advanced shoulder');
  }
  for (const {mesh, i, position} of feet) assert.ok(worldVertex(mesh, i).distanceTo(position) < 1e-6);
  for (const {mesh, i, position} of scalp) assert.ok(worldVertex(mesh, i).sub(position).distanceTo(head) < 1e-6);

  for (const [pose, expected] of [['forward-lean', lean], ['chin-down', chinDown], ['forward-lean', lean], ['neutral', neutral]]) {
    applyCharacterPose(asset, {pose});
    assert.deepEqual(sampledVertices(asset), expected, `${pose} restores the same skinned vertices`);
  }
  disposeCharacter(asset);
});

for (const form of ['female', 'male']) test(`the ${form} right shoulder lifts while its arm hangs and the head stays level`, async t => {
  const asset = prepareCharacter(await geometryOnlyGlb(form));
  t.after(() => disposeCharacter(asset));
  const neutral = asset.animations.find(clip => clip.name === 'neutral');
  const lifted = asset.animations.find(clip => clip.name === 'shoulder-lift');
  assert.ok(lifted);
  const changed = lifted.tracks.filter((track, i) => track !== neutral.tracks[i]);
  assert.deepEqual(changed.map(track => track.name).sort(), ['clavicle_r.quaternion', 'upperarm_r.quaternion']);

  const fixed = ['head', 'neck_01', 'spine_03', 'pelvis', 'upperarm_l', 'hand_l', 'foot_r', 'foot_l'];
  const hanging = ['upperarm_r', 'lowerarm_r', 'hand_r'];
  const position = name => asset.source.getObjectByName(name).getWorldPosition(new THREE.Vector3());
  const rotation = name => asset.source.getObjectByName(name).getWorldQuaternion(new THREE.Quaternion()).normalize();
  const before = new Map([...fixed, ...hanging].map(name => [name, {position: position(name), rotation: rotation(name)}]));
  const sleeve = [];
  asset.source.traverse(mesh => {
    if (!mesh.isSkinnedMesh || !mesh.material.name.includes('fabric_shirt')) return;
    const {skinWeight, skinIndex} = mesh.geometry.attributes;
    for (let i = 0; i < skinWeight.count; i++) {
      const bone = mesh.skeleton.bones[skinIndex.getX(i)];
      if (skinWeight.getX(i) > .99 && bone.name === 'upperarm_r') {
        const height = mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld).y;
        sleeve.push({mesh, i, height});
      }
    }
  });
  const restingSurface = sampledVertices(asset);
  applyCharacterPose(asset, {pose: 'shoulder-lift'});
  const delta = position('upperarm_r').sub(before.get('upperarm_r').position);
  assert.ok(delta.y > .020 && delta.y < .030 && Math.abs(delta.z) < 1e-6);
  for (const name of hanging) {
    assert.ok(position(name).sub(before.get(name).position).distanceTo(delta) < 1e-6, name + ' follows the shoulder');
    assert.ok(rotation(name).angleTo(before.get(name).rotation) < 1e-6, name + ' keeps its hanging direction');
  }
  for (const name of fixed) {
    assert.ok(position(name).distanceTo(before.get(name).position) < 1e-6, name + ' stays planted');
    assert.ok(rotation(name).angleTo(before.get(name).rotation) < 1e-6);
  }
  assert.ok(sleeve.length > 100);
  for (const {mesh, i, height} of sleeve) {
    const rise = mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld).y - height;
    assert.ok(Math.abs(rise - delta.y) < .001, 'The fitted sleeve rises with the shoulder');
  }
  const liftedSurface = sampledVertices(asset);
  applyCharacterPose(asset, {pose: 'arms-crossed'});
  applyCharacterPose(asset, {pose: 'shoulder-lift'});
  assert.deepEqual(sampledVertices(asset), liftedSurface);
  applyCharacterPose(asset, {pose: 'neutral'});
  assert.deepEqual(sampledVertices(asset), restingSurface);
});

for(const form of ['male','female'])test(`production ${form} GLB loads in Three with a face anchor and nineteen distinct skinned poses`,async()=>{
  const gltf=await geometryOnlyGlb(form),asset=prepareCharacter(gltf),marker=asset.source.getObjectByName('portrait_face_anchor');
  assert.ok(marker,'Export must carry its precise face-height anchor');
  near(marker.getWorldPosition(new THREE.Vector3()).y,1.25);
  let vertices=0;asset.source.traverse(node=>{if(node.isSkinnedMesh)vertices+=node.geometry.attributes.position.count;});
  assert.ok(vertices>20000,'Detailed model must retain the production mesh');
  const neutral=sampledVertices(asset);
  const rotation = name => asset.source.getObjectByName(name).getWorldQuaternion(new THREE.Quaternion());
  const neutralBody = rotation('Root'), neutralHead = rotation('head'), neutralNeck = rotation('neck_01');
  const rigPosition = name => asset.source.getObjectByName(name).getWorldPosition(new THREE.Vector3());
  const fixedBones = ['Root','upperarm_l','upperarm_r','hand_l','hand_r'];
  const restPoints = fixedBones.map(rigPosition);
  applyCharacterPose(asset,{pose:'three-quarter'});
  const threeQuarterPoints = fixedBones.map(rigPosition), threeQuarterMesh = sampledVertices(asset);
  const facingAngles = {'seated-turn':[32,6],'three-quarter': [25,13], 'three-quarter-turn-back': [25,-20], 'side-profile': [-65,-88], 'over-shoulder': [106,43]};
  for(const pose of ['three-quarter','three-quarter-turn-back','chin-down','hand-hip','arms-crossed','head-tilt','hand-chin','side-profile','over-shoulder','hair-tuck','chin-up','forward-lean','shoulder-lift','seated','seated-turn','seated-lean','seated-elbow','seated-relaxed']){
    assert.ok(asset.animations.some(clip=>clip.name===pose),`Missing authored ${pose} clip`);
    applyCharacterPose(asset,{pose});const posed=sampledVertices(asset);
    assert.equal(posed.length,neutral.length);
    const changed=posed.filter((value,index)=>Math.abs(value-neutral[index])>.001).length;
    assert.ok(changed>30,`${pose} must move actual mesh vertices, found ${changed}`);
    if (pose === 'three-quarter-turn-back') {
      fixedBones.forEach((name,i) => assert.ok(rigPosition(name).distanceTo(threeQuarterPoints[i]) < 1e-6, name + ' stays in its three-quarter position'));
      const relativeNeck = rotation('neck_01').multiply(neutralNeck.clone().invert()).normalize();
      const neckYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), 8.5 * Math.PI / 180);
      assert.ok(relativeNeck.angleTo(neckYaw) < 1e-5, 'Neck shares the 33 degree turn with the head');
    }
    if (pose === 'chin-up') {
      for (const [name, neutralRotation, degrees] of [['neck_01',neutralNeck,-4], ['head',neutralHead,-10]]) {
        const lift = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0), degrees * Math.PI / 180);
        assert.ok(rotation(name).normalize().angleTo(lift.multiply(neutralRotation.clone()).normalize()) < 1e-5);
      }
      fixedBones.forEach((name,i) => assert.ok(rigPosition(name).distanceTo(restPoints[i]) < 1e-6, name + ' stays fixed'));
      assert.ok(rotation('Root').normalize().angleTo(neutralBody.clone().normalize()) < 1e-5);
    }
    if (pose === 'hair-tuck') {
      const position = name => asset.source.getObjectByName(name).getWorldPosition(new THREE.Vector3());
      const wrist = position('hand_r'), fingertip = position('index_03_r'), elbow = position('lowerarm_r');
      assert.ok(wrist.x < -0.07 && wrist.y > 1.16 && wrist.y < 1.20 && wrist.z > 0.13, 'Right wrist comes in front of the cheek');
      assert.ok(fingertip.x > wrist.x && fingertip.x < -0.035 && fingertip.y > 1.26 && fingertip.z < wrist.z, 'Index finger angles back toward the temple without crossing the face');
      assert.ok(elbow.y < wrist.y && elbow.x < wrist.x, 'Elbow stays below and outside the raised hand');
      assert.ok(position('hand_l').y < 0.80, 'Opposite arm remains down');
      assert.ok(rotation('head').normalize().angleTo(neutralHead.clone().normalize()) < 1e-5, 'Head direction stays fixed');
    }
    if (Object.hasOwn(facingAngles, pose)) {
      const [bodyYaw, headYaw] = facingAngles[pose];
      for (const [bone, baseRotation, yaw] of [['Root',neutralBody,bodyYaw], ['head',neutralHead,headYaw]]) {
        const target = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), yaw*Math.PI/180).multiply(baseRotation);
        const error = rotation(bone).normalize().angleTo(target.normalize());
        assert.ok(error<1e-5, `${pose} should turn ${bone} ${yaw} degrees in world coordinates (error ${error} rad)`);
      }
    }
  }
  applyCharacterPose(asset,{pose:'three-quarter-turn-back'});
  applyCharacterPose(asset,{pose:'three-quarter'});
  sampledVertices(asset).forEach((value,index)=>near(value,threeQuarterMesh[index]));
  applyCharacterPose(asset,{pose:'neutral'});
  sampledVertices(asset).forEach((value,index)=>near(value,neutral[index]));
  disposeCharacter(asset);
});

for(const form of ['female','male'])test(`${form} seated mesh keeps the feet planted and hands above the thighs`,async t=>{
  const asset=prepareCharacter(await geometryOnlyGlb(form));
  t.after(()=>disposeCharacter(asset));
  const part=name=>asset.source.getObjectByName(name);
  const point=name=>part(name).getWorldPosition(new THREE.Vector3());
  const foot=point('ball_l').y;
  const legLength=point('calf_l').distanceTo(point('thigh_l'));
  const rest=sampledVertices(asset);
  for(const pose of ['seated','seated-turn']){
    applyCharacterPose(asset,{pose});
    near(point('portrait_face_anchor').y,.99);
    assert.ok(asset.stool.visible);
    for(const side of ['l','r']){
      near(point('ball_'+side).y,foot);
      const knee=point('calf_'+side),hip=point('thigh_'+side);
      near(knee.distanceTo(hip),legLength);
      assert.ok(hip.y-knee.y<.09&&hip.y>knee.y);
      assert.ok(point('hand_'+side).y>hip.y);
    }
  }
  const skin=part('Portrait_'+form+'_skin');
  const trousers=part(form==='female'?'female_casualsuit01_1':'male_casualsuit06_1');
  const lap=skinnedSurface(trousers,/./);
  for(const side of ['l','r']){
    const hand=skinnedSurface(skin,new RegExp('^(hand|thumb|index|middle|ring|pinky).*_'+side+'$'));
    const gap=hand.boundsTree.closestPointToGeometry(lap,new THREE.Matrix4(),{},{}).distance;
    assert.ok(gap>0&&gap<.007,`${side} hand to trousers gap ${gap*1000} mm`);
    hand.dispose();
  }
  lap.dispose();applyCharacterPose(asset,{pose:'neutral'});
  assert.equal(asset.stool.visible,false);
  assert.deepEqual(sampledVertices(asset),rest);
});

test('the seated portrait shows trousers at the visible shin instead of the boot shaft',async t=>{
  const {getCameraPose,makeCameraRay}=await import('../dist/camera.js');
  const {createCpuMesh}=await import('../dist/mesh-cpu-renderer.js');
  const asset=prepareCharacter(await geometryOnlyGlb('female'));
  const subject={form:'feminine',pose:'seated'};
  applyCharacterPose(asset,subject);
  const mesh=createCpuMesh(asset.group);
  t.after(()=>{mesh.dispose();disposeCharacter(asset);});
  const camera=getCameraPose({view:'body',subject});
  for(const [x,y] of [[119,473],[122,478],[119,460],[130,470]]){
    const ray=makeCameraRay(camera,(x+.5)/400,(y+.5)/500);
    assert.match(mesh.hit(ray.origin,ray.direction).info.material.name,/trousers/);
  }
});

for(const form of ['female','male'])test(form+' lean and elbow poses fit the clothed surfaces and restore the standing hem',async t=>{
  const asset=prepareCharacter(await geometryOnlyGlb(form));
  t.after(()=>disposeCharacter(asset));
  const get=name=>asset.source.getObjectByName(name),point=name=>get(name).getWorldPosition(new THREE.Vector3());
  const shirt=get(form==='female'?'female_casualsuit01':'male_casualsuit06');
  const trousers=get(shirt.name+'_1'),skin=get('Portrait_'+form+'_skin');
  const standing=shirt.geometry.attributes.skinIndex,foot=point('ball_l').y;
  const gap=(a,b,limit=.03)=>a.boundsTree.closestPointToGeometry(b,new THREE.Matrix4(),{},{},0,limit)?.distance??Infinity;
  for(const pose of ['seated-lean','seated-elbow','seated-relaxed']){
    applyCharacterPose(asset,{pose});
    for(const side of ['l','r'])near(point('ball_'+side).y,foot);
    assert.notEqual(shirt.geometry.attributes.skinIndex,standing);
    const lap=skinnedSurface(trousers,/./);
    for(const side of ['l','r']){
      const hand=skinnedSurface(skin,new RegExp('^(hand|thumb|index|middle|ring|pinky).*_'+side+'$'));
      const clearance=gap(hand,lap);
      assert.ok(clearance>0,pose+' hands must clear trousers');
      if(pose==='seated-lean'||(pose==='seated-relaxed'&&side==='r'))assert.ok(clearance<.006);
      if(pose==='seated-elbow'&&side==='r'){
        const face=skinnedSurface(skin,/^(head|neck)/);
        const arm=skinnedSurface(skin,/^(lowerarm|upperarm).*_r$/);
        const rest=gap(arm,lap);
        assert.ok(rest>0&&rest<.005,'elbow rests on the thigh');
        assert.ok(gap(hand,face)>.018,'fingers clear jaw');
        face.dispose();arm.dispose();
      }
      hand.dispose();
    }
    lap.dispose();
  }
  applyCharacterPose(asset,{pose:'neutral'});
  assert.equal(shirt.geometry.attributes.skinIndex,standing);
});

test('the female shirt gains depth only at the front of the upper torso and keeps its fit across poses', async t => {
  const gltf = await geometryOnlyGlb('female');
  const shirt = gltf.scene.getObjectByName('female_casualsuit01');
  const before = shirt.geometry.attributes.position.clone();
  const asset = prepareCharacter(gltf);
  t.after(() => disposeCharacter(asset));
  const {position, normal} = shirt.geometry.attributes;
  const leftAndRight = [0, 0], a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < position.count; ++i) {
    a.fromBufferAttribute(before, i).applyMatrix4(shirt.matrixWorld);
    b.fromBufferAttribute(position, i).applyMatrix4(shirt.matrixWorld);
    if (a.equals(b)) continue;
    assert.ok(a.y > .83 && a.y < 1.10 && Math.abs(a.x) < .13 && a.z > .05, 'Keep waist, back, sleeves and collar intact');
    near(a.y, b.y);
    const side = Number(a.x > 0);
    leftAndRight[side] = Math.max(leftAndRight[side], b.z - a.z);
    near(b.fromBufferAttribute(normal, i).length(), 1);
  }
  for (const depth of leftAndRight) assert.ok(depth > .028 && depth < .034);
  const fitted = position.array.slice();
  const skin = asset.source.getObjectByName('Portrait_female_skin');
  for (const pose of ['arms-crossed', 'hand-chin', 'seated-elbow']) {
    applyCharacterPose(asset, {pose});
    const cloth = skinnedSurface(shirt, /./);
    const arms = skinnedSurface(skin, /^(lowerarm|hand|thumb|index|middle|ring|pinky)/);
    assert.equal(cloth.boundsTree.intersectsGeometry(arms, new THREE.Matrix4()), false, pose + ' forearms and hands clear the shirt');
    cloth.dispose();
    arms.dispose();
  }
  applyCharacterPose(asset, {pose: 'neutral'});
  assert.deepEqual(position.array, fitted);
});

test('iris correction preserves pupil, sclera and coverage while reducing excess red',()=>{
  const {gltf,body}=fixture();
  const pixels=new Uint8Array(512*512*4);
  pixels.set([110,25,19,204, 3,3,3,255, 218,210,209,186]);
  body.material.map=new THREE.DataTexture(pixels,512,512);
  body.material.name='portrait_eyes.001';
  const asset=prepareCharacter(gltf);
  assert.ok(pixels[0]<110 && pixels[1]>25 && pixels[2]>19);
  assert.deepEqual([...pixels.slice(3,12)],[204,3,3,3,255,218,210,209,186]);
  disposeCharacter(asset);
});

test('the skin relief stays attached across poses and is released with the rig',()=>{
  const {gltf,body}=fixture();
  body.material.name='portrait_skin.001';
  body.material.map=new THREE.DataTexture(new Uint8Array(4),2048,2048);
  const asset=prepareCharacter(gltf),normal=body.material.normalMap;
  assert.equal(normal.image.width,1024);
  assert.ok(normal.image.data.some((x,i)=>i%4===0 && x!==128));
  assert.ok(body.material.normalScale.x>0 && body.material.normalScale.x<.2);
  applyCharacterPose(asset,{pose:'head-tilt'});
  assert.equal(body.material.normalMap,normal);
  let released=0;
  normal.addEventListener('dispose',()=>released++);
  disposeCharacter(asset);
  assert.equal(released,1);
});
