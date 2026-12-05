// Character loading and authored poses shared by GPU and CPU portrait renderers.
import {seatDrop,poseDrop,isSeated,poseFacing,facingStudies,turnBackYaw,upwardChinPitch,forwardLeanPitch} from './pose-directions.js?v=0.7.63';
import {THREE,GLTFLoader} from './vendor/mesh-vendor.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
import {CHARACTER_URLS,readCharacterBuffer} from './character-source.js?v=0.7.59';
export {CHARACTER_URLS,createCharacterBufferLoader} from './character-source.js?v=0.7.59';

export async function loadCharacter(form='masculine',{url}={}){
  const source=url||CHARACTER_URLS[form]||CHARACTER_URLS.masculine;
  const loader=new GLTFLoader();
  const gltf=Object.values(CHARACTER_URLS).includes(source)
    ?await loader.parseAsync(await readCharacterBuffer(source),new URL('.',source).href)
    :await loader.loadAsync(source);
  return prepareCharacter(gltf);
}

// The stock boot shafts and trouser legs occupy the same space. Taper the
// hidden upper shafts toward each shin once, leaving the foot and sole intact.
function fitBoots(asset){
  for(const form of ['female','male']){
    const boots=asset.source.getObjectByName('Portrait_'+form+'_shoes');
    if(!boots?.isSkinnedMesh)continue;
    const vertices=boots.geometry.attributes.position;
    const world=boots.matrixWorld,local=world.clone().invert();
    const point=new THREE.Vector3();
    for(let i=0;i<vertices.count;i++){
      point.fromBufferAttribute(vertices,i).applyMatrix4(world);
      const blend=THREE.MathUtils.smoothstep(point.y,.055,.105);
      if(!blend)continue;
      const centre=Math.sign(point.x)*(.145-(point.y-.08)*.07);
      point.x+=(centre-point.x)*blend*.38;
      point.z+=(.016-point.z)*blend*.38;
      point.applyMatrix4(local);
      vertices.setXYZ(i,point.x,point.y,point.z);
    }
    vertices.needsUpdate=true;
    boots.geometry.computeVertexNormals();
  }
}

// The GLB omits skin under the shirt. Shape its front panel once in the
// normalized bind pose, before skinning, so folds follow the spine in every
// pose. The cloth bridges the centre and tapers to the sleeves and waist.
function fitFemaleBodice(asset){
  const shirt=asset.source.getObjectByName('female_casualsuit01');
  if(!shirt?.isSkinnedMesh)return;
  const geometry=shirt.geometry,{position,normal}=geometry.attributes;
  const world=shirt.matrixWorld,local=world.clone().invert(),p=new THREE.Vector3();
  const {smoothstep}=THREE.MathUtils;
  const original=normal.clone(),changed=new Uint8Array(position.count);
  for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(world);
    const x=Math.abs(p.x);
    const height=smoothstep(p.y,.835,.946)*(1-smoothstep(p.y,.975,1.092));
    const front=smoothstep(p.z,.050,.10)*(1-smoothstep(x,.062,.130));
    const weight=height*front;
    if(!weight)continue;
    p.z+=weight*(.021+.010*smoothstep(x,0,.058));
    p.x+=weight*.068*p.x;
    p.applyMatrix4(local);
    position.setXYZ(i,p.x,p.y,p.z);
    changed[i]=1;
  }
  position.needsUpdate=true;
  geometry.computeVertexNormals();
  // Preserve the authored normals at UV seams on the collar, sleeves and back.
  for(let i=0;i<position.count;i++)if(!changed[i])normal.copyAt(i,original,i);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}

// The imported iris is a recessed, textured surface without a separate
// cornea. Fit a convex shading normal over each eye in bind space so both
// renderers follow the same smooth curvature as the head turns.
function fitEyeNormals(mesh){
  const {position:vertices,normal}=mesh.geometry.attributes;
  if(!normal)return;
  const world=mesh.matrixWorld,localNormal=new THREE.Matrix3().setFromMatrix4(world).transpose();
  const point=new THREE.Vector3(),boxes=[new THREE.Box3(),new THREE.Box3()];
  for(let i=0;i<vertices.count;i++){
    point.fromBufferAttribute(vertices,i).applyMatrix4(world);
    boxes[Number(point.x>0)].expandByPoint(point);
  }
  for(const box of boxes){
    if(box.isEmpty())return;
    const centre=box.getCenter(new THREE.Vector3());
    const radius=(box.max.y-box.min.y)*.39;
    centre.z=box.max.z-radius;
    for(let i=0;i<vertices.count;i++){
      point.fromBufferAttribute(vertices,i).applyMatrix4(world);
      if(!box.containsPoint(point))continue;
      point.sub(centre).applyMatrix3(localNormal).normalize();
      normal.setXYZ(i,point.x,point.y,point.z);
    }
  }
  normal.needsUpdate=true;
}

// Surface relief stays in the rig's UV coordinates when the sitter moves.
// Combine two scales of smooth slopes. No random per-frame or screen noise.
function skinRelief(){
  const size=1024, bytes=new Uint8Array(size*size*4);
  let seed=731;
  const heights=new Uint8Array(size*size);
  for(let i=0;i<heights.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    heights[i]=seed>>>24;
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=y*size+x, k=i*4;
    const gx=heights[i+1]-heights[i-1]||0, gy=heights[i+size]-heights[i-size]||0;
    const low=(y>>1)*size+(x>>1);
    bytes[k]=128+Math.round(gx*.16+((heights[low+1]-heights[low-1])||0)*.07);
    bytes[k+1]=128+Math.round(gy*.16+((heights[low+size]-heights[low-size])||0)*.07);
    bytes[k+2]=255;bytes[k+3]=255;
  }
  const map=new THREE.DataTexture(bytes,size,size);
  map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;
  return map;
}

// The stock eye map has a highly saturated red iris. Reduce only its
// excess red chroma, preserving the pupil, white of the eye and coverage.
function balanceIris(map){
  const source=map?.image;
  if(!source||source.width!==512||source.height!==512)return;
  let data;
  if(source.data)data=source.data;
  else if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');
    canvas.width=source.width;canvas.height=source.height;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    ctx.drawImage(source,0,0);
    data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  }
  if(!data||data.length!==512*512*4)return;
  for(let i=0;i<data.length;i+=4){
    const red=Math.max(0,data[i]-Math.max(data[i+1],data[i+2])-12);
    data[i]-=Math.round(red*.45);
    data[i+1]+=Math.round(red*.25);
    data[i+2]+=Math.round(red*.15);
  }
  if(!source.data){
    const pixels=new THREE.DataTexture(new Uint8Array(data.buffer),512,512);
    pixels.colorSpace=map.colorSpace;pixels.flipY=map.flipY;
    pixels.generateMipmaps=true;pixels.minFilter=THREE.LinearMipmapLinearFilter;
    pixels.magFilter=THREE.LinearFilter;pixels.needsUpdate=true;
    return pixels;
  }
  map.needsUpdate=true;
}

/** Normalize an imported character once, then preserve its authored mesh,
 * skinning and UV materials through all subsequent lighting experiments. */
export function prepareCharacter(gltf){
  const group=new THREE.Group();group.name='Portrait character';group.add(gltf.scene);gltf.scene.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(gltf.scene),height=box.max.y-box.min.y;
  const marker=gltf.scene.getObjectByName('portrait_face_anchor'),markerPosition=new THREE.Vector3();
  if(marker)marker.getWorldPosition(markerPosition);
  const faceHeight=finite(gltf.scene.userData.portraitFaceHeight,marker?markerPosition.y-box.min.y:height*.92);
  const scale=1.25/Math.max(.1,faceHeight);gltf.scene.position.y-=box.min.y;group.scale.setScalar(scale);
  const materials=[];gltf.scene.traverse(node=>{
    if(!node.isMesh)return;
    node.frustumCulled=false;node.castShadow=node.receiveShadow=true;
    for(const mat of Array.isArray(node.material)?node.material:[node.material]){
      const eyes=/^portrait_eyes\b/.test(mat.name);
      mat.metalness=0;mat.roughness=clamp(finite(mat.roughness,.6),eyes?.13:.32,.95);
      if(eyes){
        fitEyeNormals(node);
        const balanced=balanceIris(mat.map);
        if(balanced){mat.map.image.close?.();mat.map.dispose();mat.map=balanced;}
      }
      if(/^portrait_skin\b/.test(mat.name)){
        mat.roughness=.48;
        if(!mat.normalMap&&mat.map?.image?.width===2048){
          mat.normalMap=skinRelief();
          mat.normalScale.set(.12,-.12);
        }
      }
      if(/^portrait_fabric_shirt\b/.test(mat.name))mat.normalScale.set(.74,-.74);
      mat.emissive?.setRGB(0,0,0);mat.emissiveIntensity=0;
      if(/hair|brow|lash/i.test(node.name+' '+mat.name)){
        // These cards encode strand coverage, including partially covered
        // texels. Binary MASK cutoffs turn those texels into opaque speckles.
        // GPU rays sample this coverage; software rays composite it directly.
        mat.transparent=true;mat.alphaTest=0;mat.side=THREE.DoubleSide;
        mat.userData.portraitCoverage=true;mat.userData.coverageHair=true;
        mat.needsUpdate=true;
      }
      materials.push({mat,color:mat.color.clone(),hair:/hair/i.test(node.name+' '+mat.name)});
    }
  });
  const asset={group,source:gltf.scene,animations:gltf.animations,mixer:new THREE.AnimationMixer(gltf.scene),materials,faceHeight,scale};
  applyCharacterPose(asset,{pose:'neutral'});
  fitBoots(asset);
  fitFemaleBodice(asset);
  const extraClips = [
    ...createOrientationClips(asset), ...createTempleClip(asset), ...createForwardLeanClip(asset), ...createShoulderLiftClip(asset), ...createSeatedClips(asset)
  ];
  const fittedClips = asset.animations.map(clip => {
    if (clip.name === 'hand-hip') return fitHandToHip(asset, clip);
    if (clip.name === 'arms-crossed' || clip.name === 'hand-chin') return fitArmPose(asset, clip);
    return clip;
  });
  asset.animations = [...fittedClips, ...extraClips];
  return asset;
}

/** Compose the study clips on each imported rig's own skeleton.
 * Parent-local axes let the two rigs retain their individual bind rotations.
 * Reuse the original clip's animation tracks for bones which do not turn. */
function createOrientationClips(asset) {
  const neutral = asset.animations.find(clip => clip.name === 'neutral');
  if (!neutral) return [];
  const parents = new Map();
  for (const name of ['Root', 'neck_01', 'head']) {
    const bone = asset.source.getObjectByName(name);
    if (!bone?.isBone) return [];
    parents.set(name, bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert());
  }
  const studies = Object.entries(facingStudies).map(([name, {bodyYaw, headYaw}]) => ({
    name, axis: [0, 1, 0], turns: { Root: bodyYaw, neck_01: (headYaw - bodyYaw) / 2, head: (headYaw - bodyYaw) / 2 }
  }));
  studies.push({name: 'chin-up', axis: [1, 0, 0], turns: {neck_01: upwardChinPitch * 0.4, head: upwardChinPitch * 0.6}});
  const threeQuarter = asset.animations.find(clip => clip.name === 'three-quarter');
  if (threeQuarter) {
    // Retain the original three-quarter body, including its shoulder and arm tracks.
    studies.push({name: 'three-quarter-turn-back', base: threeQuarter, axis: [0, 1, 0],
      turns: {neck_01: turnBackYaw / 2, head: turnBackYaw / 2}});
  }
  return studies.map(({name, base = neutral, axis, turns}) => {
    const rotations = new Map();
    for (const [bone, angle] of Object.entries(turns)) {
      const localAxis = new THREE.Vector3(...axis).applyQuaternion(parents.get(bone));
      rotations.set(bone + '.quaternion', new THREE.Quaternion().setFromAxisAngle(localAxis, angle));
    }
    const tracks = base.tracks.map(track => {
      const turn = rotations.get(track.name);
      if (!turn) return track;
      const adjusted = track.clone();
      const rotation = new THREE.Quaternion();
      for (let offset = 0; offset < adjusted.values.length; offset += 4) {
        rotation.fromArray(track.values, offset).premultiply(turn).normalize().toArray(adjusted.values, offset);
      }
      return adjusted;
    });
    return new THREE.AnimationClip(name, base.duration, tracks);
  });
}

const position = bone => bone.getWorldPosition(new THREE.Vector3());
const worldRotation = bone => bone.getWorldQuaternion(new THREE.Quaternion());

function applyWorldRotation(bone, rotation) {
  bone.quaternion.copy(worldRotation(bone.parent).invert().multiply(rotation));
  bone.updateWorldMatrix(false, true);
}

// Use the two actual limb lengths to reach the wrist target. The elbow hint
// chooses the plane of the bend without stretching the skinned arm.
function placeArm(upper, lower, hand, wristTarget, elbowHint) {
  const shoulder = position(upper), elbow = position(lower), wrist = position(hand);
  const axis = wristTarget.clone().sub(shoulder);
  const distance = axis.length(), upperLength = elbow.distanceTo(shoulder), lowerLength = wrist.distanceTo(elbow);
  axis.normalize();
  const along = (distance ** 2 + upperLength ** 2 - lowerLength ** 2) / (2 * distance);
  const elbowDirection = elbowHint.clone().sub(shoulder);
  elbowDirection.addScaledVector(axis, -elbowDirection.dot(axis)).normalize();
  const elbowTarget = shoulder.clone().addScaledVector(axis, along)
    .addScaledVector(elbowDirection, Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2)));
  const pointBone = (bone, child, target) => {
    const pivot = position(bone);
    const turn = new THREE.Quaternion().setFromUnitVectors(position(child).sub(pivot).normalize(), target.clone().sub(pivot).normalize());
    applyWorldRotation(bone, turn.multiply(worldRotation(bone)));
  };
  pointBone(upper, lower, elbowTarget);
  pointBone(lower, hand, wristTarget);
}

function fixedPoseClip(base, name, rotatedBones, movedBones = []) {
  const values = new Map(rotatedBones.map(bone => [bone.name + '.quaternion', bone.quaternion]));
  for (const bone of movedBones) values.set(bone.name + '.position', bone.position);
  return replacePoseTracks(base, name, values);
}

function replacePoseTracks(base, name, values) {
  const tracks = base.tracks.map(track => {
    const value = values.get(track.name);
    if (!value) return track;
    const adjusted = track.clone();
    const stride = track.getValueSize();
    for (let offset = 0; offset < adjusted.values.length; offset += stride) value.toArray(adjusted.values, offset);
    return adjusted;
  });
  return new THREE.AnimationClip(name, base.duration, tracks);
}

// Static, parent-local quaternions fitted on the two dressed rigs. The left
// forearm crosses in front, with its curled fingertips over the opposite
// forearm. The right hand tucks behind the left elbow and clears the shirt.
const crossedArmRotations = {
  Portrait_female_rig: {
    clavicle_r: [0.117384605, 0.086426591, 0.750698899, 0.644362058],
    clavicle_l: [0.117384605, -0.086426591, -0.750698899, 0.644362058],
    upperarm_r: [0.186401892, 0.153653381, 0.462228756, 0.853223041],
    lowerarm_r: [-0.348239433, -0.01897664, -0.659141954, -0.666258955],
    hand_r: [-0.008349376, 0.37298727, -0.115027279, -0.920640767],
    upperarm_l: [-0.338019337, 0.25035701, 0.500435982, -0.75672197],
    lowerarm_l: [0.273750625, -0.107019691, -0.481697892, 0.825575238],
    hand_l: [-0.230833218, -0.521200776, 0.451869786, -0.68620652]
  },
  Portrait_male_rig: {
    upperarm_l: [-0.363008797, 0.181345344, 0.599484026, -0.689896643],
    lowerarm_l: [0.236649752, 0.0275688916, -0.492337078, 0.837162495],
    hand_l: [-0.304045022, -0.568848252, 0.348586410, -0.680041015],
    upperarm_r: [0.230350792, 0.126046136, 0.529308140, 0.806773663],
    lowerarm_r: [-0.277165771, 0.101695493, -0.681338131, -0.669787705],
    hand_r: [-0.000918983016, 0.450649381, -0.112299196, -0.885609031]
  }
};

// Bring the wrist forward and angle the fingers back towards the chin.
// Moving the elbow out also keeps the forearm clear of the new drape.
const chinArmRotations = {
  Portrait_female_rig: {
    upperarm_r: [0.304706733, 0.223089119, 0.455277688, 0.806292302],
    lowerarm_r: [-0.736409218, -0.065703339, -0.575302868, -0.34987339],
    hand_r: [0.170676831, -0.532187648, -0.209916733, 0.802234817]
  }
};

function fitArmPose(asset, base) {
  const rotations = base.name === 'hand-chin' ? chinArmRotations : crossedArmRotations;
  const rig = Object.keys(rotations).find(name => asset.source.getObjectByName(name));
  if (!rig) return base;
  const values = new Map(Object.entries(rotations[rig]).map(([bone, rotation]) =>
    [bone + '.quaternion', new THREE.Quaternion(...rotation)]));
  return replacePoseTracks(base, base.name, values);
}

function createShoulderLiftClip(asset) {
  const neutral = asset.animations.find(clip => clip.name === 'neutral');
  const clavicle = asset.source.getObjectByName('clavicle_r'), upperArm = asset.source.getObjectByName('upperarm_r');
  if (!neutral || !clavicle?.isBone || !upperArm?.isBone) return [];
  const clavicleLocal = clavicle.quaternion.clone(), upperArmLocal = upperArm.quaternion.clone();
  const hangingArm = worldRotation(upperArm);
  // Raise the sitter's right shoulder around the forward axis. Restore the
  // arm's world orientation so the elbow and wrist hang below its new position.
  const lift = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -12 * Math.PI / 180);
  applyWorldRotation(clavicle, lift.multiply(worldRotation(clavicle)));
  applyWorldRotation(upperArm, hangingArm);
  const clip = fixedPoseClip(neutral, 'shoulder-lift', [clavicle, upperArm]);
  clavicle.quaternion.copy(clavicleLocal);
  upperArm.quaternion.copy(upperArmLocal);
  asset.group.updateMatrixWorld(true);
  return [clip];
}

function createForwardLeanClip(asset) {
  const neutral = asset.animations.find(clip => clip.name === 'neutral');
  const names = ['pelvis', 'thigh_l', 'thigh_r', 'upperarm_l', 'upperarm_r', 'neck_01', 'head'];
  const bones = names.map(name => asset.source.getObjectByName(name));
  if (!neutral || bones.some(bone => !bone?.isBone)) return [];
  const [pelvis, leftThigh, rightThigh, leftArm, rightArm, neck, head] = bones;
  const localRotations = bones.map(bone => bone.quaternion.clone()), pelvisPosition = pelvis.position.clone();
  const upright = new Map(bones.map(bone => [bone, worldRotation(bone).normalize()]));
  const pitch = angle => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), angle);
  const hipMidpoint = () => position(leftThigh).lerp(position(rightThigh), 0.5);

  // The pelvis origin sits slightly off the line through the two hip joints.
  // Rotate about that line, so both feet stay planted as the torso comes forward.
  const pivot = hipMidpoint();
  applyWorldRotation(pelvis, pitch(forwardLeanPitch).multiply(upright.get(pelvis)));
  const translated = position(pelvis).add(pivot.sub(hipMidpoint()));
  pelvis.position.copy(pelvis.parent.worldToLocal(translated));
  pelvis.updateWorldMatrix(false, true);

  // Leave the thighs planted and let the arms hang beneath the new shoulders.
  // Share the counter-rotation over the neck and head to keep the face level.
  for (const bone of [leftThigh, rightThigh, leftArm, rightArm]) applyWorldRotation(bone, upright.get(bone));
  applyWorldRotation(neck, pitch(forwardLeanPitch / 2).multiply(upright.get(neck)));
  applyWorldRotation(head, upright.get(head));
  const clip = fixedPoseClip(neutral, 'forward-lean', bones, [pelvis]);
  bones.forEach((bone, index) => bone.quaternion.copy(localRotations[index]));
  pelvis.position.copy(pelvisPosition);
  asset.group.updateMatrixWorld(true);
  return [clip];
}

function createTempleClip(asset) {
  const neutral = asset.animations.find(clip => clip.name === 'neutral');
  const bones = ['upperarm_r', 'lowerarm_r', 'hand_r', 'thumb_01_r'].map(name => asset.source.getObjectByName(name));
  if (!neutral || bones.some(bone => !bone?.isBone)) return [];
  const [upper, lower, hand, thumb] = bones;
  const original = bones.map(bone => bone.quaternion.clone());
  const raisedHand = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -0.38)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI - 0.34)).multiply(worldRotation(hand));
  placeArm(upper, lower, hand, new THREE.Vector3(-0.090, 1.181, 0.170), new THREE.Vector3(-0.27, 0.99, 0.15));
  applyWorldRotation(hand, raisedHand);
  // Fold the extended thumb toward the palm so it clears the cheek without
  // pushing the whole hand outside the detail crop.
  const fold = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 2).normalize(), 0.5);
  applyWorldRotation(thumb, fold.multiply(worldRotation(thumb)));
  const clip = fixedPoseClip(neutral, 'hair-tuck', bones);
  bones.forEach((bone, index) => bone.quaternion.copy(original[index]));
  asset.group.updateMatrixWorld(true);
  return [clip];
}

function handBasis(along, palm) {
  along.normalize();
  palm.addScaledVector(along, -along.dot(palm)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(along, palm, along.clone().cross(palm)));
}

// Lift each knee before lowering the figure. Preserving the calf world
// rotation keeps the shoe sole level and at its original floor height.
function createSeatedClips(asset){
  const base=asset.animations.find(c=>c.name==='neutral');
  const get=name=>asset.source.getObjectByName(name);
  const names=['thigh','calf','upperarm','lowerarm','hand','middle_01','index_01','pinky_01','thumb_01','ring_01'];
  if(!base||!['Root','neck_01','head',...names.flatMap(n=>[n+'_l',n+'_r'])].every(n=>get(n)?.isBone))return [];
  applyCharacterPose(asset,{pose:'neutral'});
  const female=Boolean(get('Portrait_female_rig')),rotated=[];
  const V=THREE.Vector3,Q=THREE.Quaternion;
  for(const side of [1,-1]){
    const [thigh,knee,upper,lower,hand,middle,index,pinky,thumb,ring]=names.map(n=>get(n+(side===1?'_l':'_r')));
    const calf=worldRotation(knee),rest=position(knee).sub(position(thigh));
    const bent=new V(side*.026,rest.y+seatDrop,0);
    bent.z=Math.sqrt(Math.max(0,rest.lengthSq()-bent.lengthSq()));
    const bend=new Q().setFromUnitVectors(rest.normalize(),bent.normalize());
    applyWorldRotation(thigh,bend.multiply(worldRotation(thigh)));
    applyWorldRotation(knee,calf);
    const wrist=new V(side*.126,female?.787:.803,.157);
    placeArm(upper,lower,hand,wrist,new V(side*.22,.89,.013));
    // The thumb side turns inward, fingers following the slope of the thigh.
    const fingers=position(middle).sub(position(hand));
    const from=handBasis(fingers,position(index).sub(position(pinky)));
    const to=handBasis(new V(-side*.14,-.34,1),new V(-side,0,0));
    applyWorldRotation(hand,to.multiply(from.invert()).multiply(worldRotation(hand)));
    applyWorldRotation(thumb,new Q().setFromAxisAngle(new V(1,0,0),-.47).multiply(worldRotation(thumb)));
    // Relax the modelling pose's finger spread over each thigh.
    for(const [bone,yaw] of [[index,.23],[middle,-.04],[ring,-.16],[pinky,-.30]]){
      applyWorldRotation(bone,new Q().setFromAxisAngle(new V(0,1,0),side*yaw).multiply(worldRotation(bone)));
    }
    rotated.push(thigh,knee,upper,lower,hand,thumb,index,middle,ring,pinky);
  }
  const seated=fixedPoseClip(base,'seated',rotated);
  // Generate each variation from the same fitted seat. Work above the seat
  // in standing coordinates until applyCharacterPose lowers the whole rig.
  const variations=[];
  const bones=['spine_01','spine_02','spine_03','clavicle_r','clavicle_l','neck_01','head','foot_l',...rotated.map(b=>b.name)].map(get);
  if(bones.every(b=>b?.isBone)){
    const saved=bones.map(b=>b.quaternion.clone());
    const turn=(b,x,y,z,angle)=>applyWorldRotation(b,new Q().setFromAxisAngle(new V(x,y,z).normalize(),angle).multiply(worldRotation(b)));
    for(const pose of ['seated-lean','seated-elbow','seated-relaxed']){
      const elbow=pose==='seated-elbow',relaxed=pose==='seated-relaxed';
      const pitch=elbow?.84:relaxed?.05:.42;
      const roll=elbow?.095:relaxed?-.115:0;
      const rests=['_r','_l'].map(s=>worldRotation(get('hand'+s)));
      // Hinge above the planted pelvis. Distribute the bend and its
      // compensation so the face stays directed towards the lens.
      for(const [name,share] of [['spine_01',.65],['spine_02',.23],['spine_03',.12],['neck_01',-.53],['head',-.47]]){
        turn(get(name),1,0,0,pitch*share);
        turn(get(name),0,0,1,roll*share);
      }
      if(relaxed){
        const knee=get('calf_l'),ankle=get('foot_l');
        const calf=worldRotation(knee),foot=worldRotation(ankle);
        turn(get('thigh_l'),0,1,0,.39);
        applyWorldRotation(knee,calf);
        applyWorldRotation(ankle,foot);
      }
      for(const [i,side] of [-1,1].entries()){
        const [upper,lower,hand]=['upperarm','lowerarm','hand'].map(n=>get(n+(side===1?'_l':'_r')));
        if(elbow&&side===-1){
          turn(get('clavicle_r'),0,0,1,female?.235:.07);
          const point=(b,child,direction)=>applyWorldRotation(b,new Q().setFromUnitVectors(
            position(child).sub(position(b)).normalize(),direction.normalize()).multiply(worldRotation(b)));
          point(upper,lower,new V(female?-.04:.10,-1,.10));
          point(lower,hand,new V(.05,.8,.72));
          applyWorldRotation(hand,rests[i]);
          turn(hand,1,0,0,-1.48);
          turn(hand,0,.8,.72,1.26);
          for(const finger of ['index','middle','ring','pinky'])turn(get(finger+'_01_r'),0,0,1,-.32);
          continue;
        }
        const hanging=side===1&&(relaxed||elbow);
        const wrist=hanging?new V(elbow?.228:.265,elbow?.644:.698,elbow?.29:.102):
          new V(side*.126,(female?.787:.803)-(relaxed?0:side===1?.020:.036),relaxed?.157:side===1?.21:.255);
        placeArm(upper,lower,hand,wrist,new V(side*.245,.87,hanging?.095:.067));
        applyWorldRotation(hand,rests[i]);
        if(hanging){
          turn(hand,1,0,0,1.06);
          turn(hand,0,1,0,1.12);
        }else if(!relaxed)turn(hand,1,0,0,side===1?.03:.10);
      }
      variations.push(fixedPoseClip(base,pose,bones));
      bones.forEach((b,i)=>b.quaternion.copy(saved[i]));
      asset.group.updateMatrixWorld(true);
    }
  }
  const {bodyYaw,headYaw}=poseFacing('seated-turn');
  for(const [name,angle] of [['Root',bodyYaw],['neck_01',(headYaw-bodyYaw)/2],['head',(headYaw-bodyYaw)/2]]){
    const bone=get(name);
    applyWorldRotation(bone,new Q().setFromAxisAngle(new V(0,1,0),angle).multiply(worldRotation(bone)));
    rotated.push(bone);
  }
  const turned=fixedPoseClip(base,'seated-turn',rotated);
  applyCharacterPose(asset,{pose:'neutral'});
  return [seated,turned,...variations];
}

// Shirt hems share weights with the thighs in the stock standing rigs.
// On a seated figure those weights fold the fabric into the abdomen. Let
// the pelvis carry just those influences, retaining every spine weight.
function fitShirt(asset,seated){
  if(!asset.hem){
    const shirt=asset.source.getObjectByName('female_casualsuit01')||asset.source.getObjectByName('male_casualsuit06');
    if(!shirt?.isSkinnedMesh)return;
    const index=shirt.geometry.attributes.skinIndex;
    const names=shirt.skeleton.bones.map(b=>b.name),pelvis=names.indexOf('pelvis');
    if(pelvis<0)return;
    const sitting=index.clone();
    for(let i=0;i<sitting.array.length;i++){
      if(/^thigh_[lr]$/.test(names[sitting.array[i]]))sitting.array[i]=pelvis;
    }
    asset.hem={shirt,standing:index,sitting};
  }
  const {shirt,standing,sitting}=asset.hem;
  shirt.geometry.setAttribute('skinIndex',seated?sitting:standing);
}

function createStool(asset){
  const stool=new THREE.Group();
  stool.name='Studio stool';
  const height=asset.source.getObjectByName('Portrait_female_rig')?.35:.366;
  const material=new THREE.MeshStandardMaterial({color:0x443b37,roughness:.72});
  function part(radius,base,y,h){
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,base,h,32),material);
    mesh.position.y=y;stool.add(mesh);
  }
  part(.158,.157,height-.018,.036);
  part(.035,.045,(height-.036)/2,height-.036);
  part(.13,.15,.012,.024);
  stool.scale.setScalar(1/asset.scale);
  stool.position.y=seatDrop/asset.scale;
  asset.group.add(stool);
  return stool;
}

// Both figures have a 1.25 m eye anchor. Place the left hand over the front
// of the hip and register the finger direction and palm to the rig's knuckles.
function fitHandToHip(asset, base) {
  const bones = ['upperarm_l', 'lowerarm_l', 'hand_l', 'middle_01_l', 'index_01_l', 'pinky_01_l'].map(name => asset.source.getObjectByName(name));
  if (bones.some(bone => !bone?.isBone)) return base;
  const [upper, lower, hand, middle, index, pinky] = bones;
  applyCharacterPose(asset, {pose: base.name});
  placeArm(upper, lower, hand, new THREE.Vector3(0.136, 0.800, 0.086), position(lower));
  const fingers = position(middle).sub(position(hand));
  const palm = fingers.clone().cross(position(index).sub(position(pinky)));
  const target = handBasis(new THREE.Vector3(-0.24, -0.95, 0.58), new THREE.Vector3(-1, 0.12, -0.8));
  applyWorldRotation(hand, target.multiply(handBasis(fingers, palm).invert()).multiply(worldRotation(hand)));
  const clip = fixedPoseClip(base, base.name, [upper, lower, hand]);
  applyCharacterPose(asset, {pose: 'neutral'});
  return clip;
}

export function applyCharacterPose(asset,subject={}){
  const pose=subject.pose||'neutral';asset.mixer.stopAllAction();
  const clip=asset.animations.find(clip=>clip.name===pose)||asset.animations.find(clip=>clip.name==='neutral');
  if(clip){const action=asset.mixer.clipAction(clip);action.reset().play();action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;asset.mixer.update(0);}
  for(const {mat,color,hair} of asset.materials){
    mat.color.copy(color);
    // The stock map already has brown pigment. Compensate in linear
    // space for the lighter finish while keeping its strand variation.
    if(hair&&subject.hairTone==='light')mat.color.multiply(new THREE.Color(1.85,2.12,1.92));
    else if(hair&&['dark','chestnut'].includes(subject.hairTone)){
      mat.color.multiply(new THREE.Color(subject.hairTone==='dark'?'#3d2e27':'#99725a'));
    }
  }
  asset.source.traverse(node=>{if(node.isMesh&&/hair/i.test(node.name+' '+node.material?.name))node.visible=subject.hair!=='none';});
  fitShirt(asset,isSeated(pose));
  if(isSeated(pose)&&!asset.stool)asset.stool=createStool(asset);
  if(asset.stool)asset.stool.visible=isSeated(pose);
  asset.group.position.y=-poseDrop(pose);
  asset.group.rotation.set(0,0,0);asset.group.updateMatrixWorld(true);
  asset.source.traverse(node=>{if(node.isSkinnedMesh)node.skeleton.update();});
  return asset;
}

export function disposeCharacter(asset){
  if(asset.disposed)return;asset.disposed=true;
  asset.mixer.stopAllAction();asset.mixer.uncacheRoot(asset.source);
  const geometries=new Set(),materials=new Set(),textures=new Set();
  asset.group.traverse(node=>{if(node.geometry)geometries.add(node.geometry);if(node.material)for(const mat of Array.isArray(node.material)?node.material:[node.material])materials.add(mat);});
  for(const mat of materials)for(const value of Object.values(mat))if(value?.isTexture)textures.add(value);
  for(const texture of textures){texture.source?.data?.close?.();texture.dispose();}
  for(const mat of materials)mat.dispose();for(const geometry of geometries)geometry.dispose();
}
