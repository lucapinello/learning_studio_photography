// Character loading and authored poses shared by GPU and CPU portrait renderers.
import {facingStudies} from './pose-directions.js?v=0.6.0';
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
  asset.animations = [...asset.animations, ...createFacingClips(asset)];
  return asset;
}

/** Compose the study clips on each imported rig's own neutral skeleton.
 * Parent-local axes let the two rigs retain their individual bind rotations.
 * Share the neutral animation tracks for bones which do not turn. */
function createFacingClips(asset) {
  const neutral = asset.animations.find(clip => clip.name === 'neutral');
  if (!neutral) return [];
  const joints = ['Root', 'neck_01', 'head'];
  const axes = new Map();
  for (const name of joints) {
    const bone = asset.source.getObjectByName(name);
    if (!bone?.isBone) return [];
    const parentRotation = bone.parent.getWorldQuaternion(new THREE.Quaternion());
    axes.set(name + '.quaternion', new THREE.Vector3(0, 1, 0).applyQuaternion(parentRotation.invert()));
  }
  return Object.entries(facingStudies).map(([name, {bodyYaw, headYaw}]) => {
    const neckTurn = headYaw - bodyYaw;
    const turns = {'Root.quaternion': bodyYaw, 'neck_01.quaternion': neckTurn * .5, 'head.quaternion': neckTurn * .5};
    const tracks = neutral.tracks.map(track => {
      if (!axes.has(track.name)) return track;
      const turn = new THREE.Quaternion().setFromAxisAngle(axes.get(track.name), turns[track.name]);
      const adjusted = track.clone();
      const rotation = new THREE.Quaternion();
      for (let offset = 0; offset < adjusted.values.length; offset += 4) {
        rotation.fromArray(track.values, offset).premultiply(turn).normalize().toArray(adjusted.values, offset);
      }
      return adjusted;
    });
    return new THREE.AnimationClip(name, neutral.duration, tracks);
  });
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
