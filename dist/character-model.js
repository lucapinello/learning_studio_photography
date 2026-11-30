// Character loading and authored poses shared by GPU and CPU portrait renderers.
import {facingStudies,turnBackYaw,upwardChinPitch} from './pose-directions.js?v=0.7.12';
import {THREE,GLTFLoader} from './vendor/mesh-vendor.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(v,d)=>Number.isFinite(Number(v))?Number(v):d;
import {CHARACTER_URLS,readCharacterBuffer} from './character-source.js?v=0.5.0';
export {CHARACTER_URLS,createCharacterBufferLoader} from './character-source.js?v=0.5.0';

export async function loadCharacter(form='masculine',{url}={}){
  const source=url||CHARACTER_URLS[form]||CHARACTER_URLS.masculine;
  const loader=new GLTFLoader();
  const gltf=Object.values(CHARACTER_URLS).includes(source)
    ?await loader.parseAsync(await readCharacterBuffer(source),new URL('.',source).href)
    :await loader.loadAsync(source);
  return prepareCharacter(gltf);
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
      mat.metalness=0;mat.roughness=clamp(finite(mat.roughness,.6),.32,.95);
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
  asset.animations = [...asset.animations, ...createOrientationClips(asset), ...createTempleClip(asset)];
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

// Pose the right arm on each rig's own skeleton. The normalized studio places
// both sitters' eyes at 1.25 m. Solve the elbow from the actual limb lengths
// so the wrist reaches the same point beside the cheek on either figure.
function createTempleClip(asset) {
  const neutral = asset.animations.find(clip => clip.name === 'neutral');
  const [upper, lower, hand] = ['upperarm_r', 'lowerarm_r', 'hand_r'].map(name => asset.source.getObjectByName(name));
  if (!neutral || !upper?.isBone || !lower?.isBone || !hand?.isBone) return [];
  const position = bone => bone.getWorldPosition(new THREE.Vector3());
  const shoulder = position(upper), elbow = position(lower), wrist = position(hand);
  const wristTarget = new THREE.Vector3(-0.084, 1.181, 0.148);
  const axis = wristTarget.clone().sub(shoulder);
  const distance = axis.length(), upperLength = elbow.distanceTo(shoulder), lowerLength = wrist.distanceTo(elbow);
  axis.normalize();
  const along = (distance ** 2 + upperLength ** 2 - lowerLength ** 2) / (2 * distance);
  const elbowDirection = new THREE.Vector3(-0.27, 0.99, 0.15).sub(shoulder);
  elbowDirection.addScaledVector(axis, -elbowDirection.dot(axis)).normalize();
  const elbowTarget = shoulder.clone().addScaledVector(axis, along)
    .addScaledVector(elbowDirection, Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2)));

  const original = [upper, lower, hand].map(bone => bone.quaternion.clone());
  const worldRotation = bone => bone.getWorldQuaternion(new THREE.Quaternion());
  const applyWorldRotation = (bone, rotation) => {
    bone.quaternion.copy(worldRotation(bone.parent).invert().multiply(rotation));
    bone.updateWorldMatrix(false, true);
  };
  const pointBone = (bone, child, target) => {
    const pivot = position(bone);
    const turn = new THREE.Quaternion().setFromUnitVectors(position(child).sub(pivot).normalize(), target.clone().sub(pivot).normalize());
    applyWorldRotation(bone, turn.multiply(worldRotation(bone)));
  };
  const raisedHand = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -0.38)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI - 0.38)).multiply(worldRotation(hand));
  pointBone(upper, lower, elbowTarget);
  pointBone(lower, hand, wristTarget);
  applyWorldRotation(hand, raisedHand);
  const rotations = new Map([upper, lower, hand].map(bone => [bone.name + '.quaternion', bone.quaternion.clone()]));
  [upper, lower, hand].forEach((bone, index) => bone.quaternion.copy(original[index]));
  asset.group.updateMatrixWorld(true);
  const tracks = neutral.tracks.map(track => {
    const rotation = rotations.get(track.name);
    if (!rotation) return track;
    const adjusted = track.clone();
    for (let offset = 0; offset < adjusted.values.length; offset += 4) rotation.toArray(adjusted.values, offset);
    return adjusted;
  });
  return [new THREE.AnimationClip('hair-tuck', neutral.duration, tracks)];
}

export function applyCharacterPose(asset,subject={}){
  const pose=subject.pose||'neutral';asset.mixer.stopAllAction();
  const clip=asset.animations.find(clip=>clip.name===pose)||asset.animations.find(clip=>clip.name==='neutral');
  if(clip){const action=asset.mixer.clipAction(clip);action.reset().play();action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;asset.mixer.update(0);}
  for(const {mat,color,hair} of asset.materials){
    mat.color.copy(color);
    if(hair&&subject.hairTone){const tint={dark:'#30211a',chestnut:'#79523a',light:'#d3b985'}[subject.hairTone];if(tint)mat.color.multiply(new THREE.Color(tint));}
  }
  asset.source.traverse(node=>{if(node.isMesh&&/hair/i.test(node.name+' '+node.material?.name))node.visible=subject.hair!=='none';});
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
