import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {GLTFLoader, MeshBVH, StaticGeometryGenerator, THREE} from '../dist/vendor/mesh-vendor.js';
import {applyCharacterPose, disposeCharacter, prepareCharacter} from '../dist/character-model.js';

// The GLB loader needs an image decoder. Geometry, skin weights and all
// animation tracks come from the shipped file; texture colors aren't used.
globalThis.self ??= globalThis;
globalThis.createImageBitmap ??= async () => ({width: 1, height: 1, close() {}});

function skinRegions(mesh) {
  const {position, skinIndex, skinWeight} = mesh.geometry.attributes;
  const boneNames = [], world = new Float32Array(position.count * 3), point = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    let strongest = 0;
    for (let j = 1; j < 4; j++) {
      if (skinWeight.getComponent(i, j) > skinWeight.getComponent(i, strongest)) strongest = j;
    }
    boneNames.push(mesh.skeleton.bones[skinIndex.getComponent(i, strongest)].name);
    mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld).toArray(world, i * 3);
  }
  const source = mesh.geometry.index.array;
  return pattern => {
    const included = boneNames.map(name => pattern.test(name)), indices = [];
    for (let i = 0; i < source.length; i += 3) {
      const a = source[i], b = source[i + 1], c = source[i + 2];
      if (included[a] && included[b] && included[c]) indices.push(a, b, c);
    }
    assert.ok(indices.length > 3000, 'Each region contains over a thousand actual skin triangles');
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(world, 3));
    geometry.setIndex(indices);
    geometry.boundsTree = new MeshBVH(geometry);
    return geometry;
  };
}

function sampledPose(asset, pose) {
  applyCharacterPose(asset, {pose});
  const points = [], point = new THREE.Vector3();
  asset.source.traverse(mesh => {
    if (!mesh.isSkinnedMesh) return;
    for (let i = 0; i < mesh.geometry.attributes.position.count; i += 97) {
      points.push(...mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld).toArray());
    }
  });
  return points;
}

for (const model of ['female', 'male']) test(`crossed arms clear the ${model} shirt and rest against opposite forearms`, async t => {
  const bytes = await readFile(new URL(`../dist/assets/characters/portrait-${model}.glb`, import.meta.url));
  const gltf = await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
  const original = gltf.animations.find(clip => clip.name === 'arms-crossed'), asset = prepareCharacter(gltf);
  t.after(() => disposeCharacter(asset));
  const clips = asset.animations.filter(clip => clip.name === original.name);
  assert.equal(clips.length, 1);
  const changed = clips[0].tracks.filter((track, i) => track !== original.tracks[i]);
  assert.deepEqual(changed.map(track => track.name).sort(), [
    ...(model === 'female' ? ['clavicle_l.quaternion', 'clavicle_r.quaternion'] : []),
    'hand_l.quaternion', 'hand_r.quaternion', 'lowerarm_l.quaternion',
    'lowerarm_r.quaternion', 'upperarm_l.quaternion', 'upperarm_r.quaternion'
  ]);

  const folded = sampledPose(asset, original.name);
  const leftWrist = asset.source.getObjectByName('hand_l').getWorldPosition(new THREE.Vector3());
  const rightWrist = asset.source.getObjectByName('hand_r').getWorldPosition(new THREE.Vector3());
  assert.ok(leftWrist.z > rightWrist.z + .08 && leftWrist.y > rightWrist.y + .03,
    'The upper hand crosses in front of the tucked hand');
  let skin, shirt;
  asset.source.traverse(node => {
    if (node.isSkinnedMesh && node.material.name.includes('portrait_skin')) skin = node;
    if (node.isSkinnedMesh && node.material.name.includes('fabric_shirt')) shirt = node;
  });
  assert.ok(skin && shirt);
  const region = skinRegions(skin), generator = new StaticGeometryGenerator([shirt]);
  generator.attributes = ['position'];
  const garment = generator.generate(), identity = new THREE.Matrix4();
  garment.boundsTree = new MeshBVH(garment);
  t.after(() => garment.dispose());
  const gap = (a, b) => a.boundsTree.closestPointToGeometry(b, identity, {}, {}).distance;
  for (const [side, opposite] of [['l', 'r'], ['r', 'l']]) {
    const hand = region(new RegExp(`^(hand|thumb|index|middle|ring|pinky).*_${side}$`));
    const tips = region(new RegExp(`^(thumb|index|middle|ring|pinky)_03_${side}$`));
    const forearm = region(new RegExp(`^lowerarm_${opposite}$`));
    const otherArm = region(new RegExp(`^(upperarm|lowerarm|hand|thumb|index|middle|ring|pinky).*_${opposite}$`));
    assert.ok(hand.index.count / 3 > 12000);
    assert.ok(gap(hand, garment) > .0005, `${side} hand must clear the whole shirt`);
    assert.ok(gap(hand, otherArm) > .0005, `${side} hand must clear the other arm`);
    const fingertipGap = gap(tips, forearm);
    assert.ok(fingertipGap > .0005 && fingertipGap < .005, `${side} fingertip clearance: ${fingertipGap * 1000} mm`);
    for (const geometry of [hand, tips, forearm, otherArm]) geometry.dispose();
  }

  for (const clip of asset.animations.filter(clip => clip.name !== original.name)) {
    const before = sampledPose(asset, clip.name);
    assert.deepEqual(sampledPose(asset, original.name), folded);
    assert.deepEqual(sampledPose(asset, clip.name), before, `Restore ${clip.name} after folding the arms`);
  }
});
