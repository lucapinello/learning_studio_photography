import test from 'node:test';
import assert from 'node:assert/strict';
import {THREE} from '../dist/vendor/mesh-vendor.js';
import {createCpuMesh,createCpuScene,cpuDisplayChannel} from '../dist/mesh-cpu-renderer.js';

const near=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,`${a} should be close to ${b}`);
const material=options=>new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,...options});
function plane({x=0,y=1,z=0,size=1,mat=material()}={}){
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size,size),mat);mesh.position.set(x,y,z);return mesh;
}
const daylight={ambient:0,lights:[],windows:[{id:'front',enabled:true,wall:'front',width:2,windowHeight:2,height:1,ev:0,color:'#ffffff'}],camera:{iso:100,aperture:5.6,shutter:160},room:{width:4,depth:4,height:3,backdropY:2}};

test('software rays hit transformed mesh triangles in studio coordinates',()=>{
  const root=new THREE.Group();root.add(plane({x:.4,y:1.2,z:.3}));const scene=createCpuMesh(root);
  const hit=scene.hit([.4,-2,1.2],[0,1,0]);assert.ok(hit);near(hit.distance,1.7);near(hit.point.x,.4);near(hit.point.y,1.2);near(hit.point.z,.3);
  near(hit.normal.z,1);assert.equal(scene.hit([-1,-2,1.2],[0,1,0]),null);assert.equal(scene.hit([.4,-2,1.2],[0,1,0],1),null);scene.dispose();
});

test('merged BVH retains each original material after triangle sorting',()=>{
  const root=new THREE.Group(),red=material({color:0xff0000}),blue=material({color:0x0000ff});
  root.add(plane({x:-1,mat:red}),plane({x:1,mat:blue}));const scene=createCpuMesh(root);
  assert.equal(scene.hit([-1,-2,1],[0,1,0]).info.material,red);assert.equal(scene.hit([1,-2,1],[0,1,0]).info.material,blue);scene.dispose();
});

test('software mesh flattening includes current skeletal deformation',()=>{
  const geometry=new THREE.PlaneGeometry(.5,.5),count=geometry.attributes.position.count;
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Uint16Array(count*4),4));
  const weights=new Float32Array(count*4);for(let i=0;i<count;i++)weights[i*4]=1;
  geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  const bone=new THREE.Bone(),mesh=new THREE.SkinnedMesh(geometry,material());mesh.add(bone);mesh.bind(new THREE.Skeleton([bone]));
  const root=new THREE.Group();root.add(mesh);bone.position.set(.8,1,0);root.updateMatrixWorld(true);mesh.skeleton.update();
  const baked=createCpuMesh(root);assert.ok(baked.hit([.8,-2,1],[0,1,0]));assert.equal(baked.hit([0,-2,1],[0,1,0]),null);baked.dispose();
});

test('hidden hair meshes are excluded and cutout texture holes reveal underlying triangles',()=>{
  const bytes=new Uint8Array([255,255,255,0]),texture=new THREE.DataTexture(bytes,1,1);texture.needsUpdate=true;
  const behind=material({color:0xff0000}),cutout=material({map:texture,alphaTest:.5});const root=new THREE.Group();
  root.add(plane({z:.2,mat:cutout}),plane({z:0,mat:behind}));const hidden=plane({z:.4});hidden.visible=false;root.add(hidden);
  const scene=createCpuMesh(root),hit=scene.hit([0,-2,1],[0,1,0]);assert.ok(hit);assert.equal(hit.info.material,behind);near(hit.distance,2);scene.dispose();
});

test('base color texture samples are decoded from sRGB before irradiance multiplication',()=>{
  function sample(value,colorSpace){
    const texture=new THREE.DataTexture(new Uint8Array([value,value,value,255]),1,1);texture.colorSpace=colorSpace;texture.needsUpdate=true;
    const root=new THREE.Group();root.add(plane({mat:material({map:texture})}));const scene=createCpuScene(root,daylight);
    const rgb=scene.trace([0,-1,1],[0,1,0]);scene.dispose();return rgb[0];
  }
  const white=sample(255,THREE.SRGBColorSpace),gray=sample(128,THREE.SRGBColorSpace),linearGray=sample(128,THREE.LinearSRGBColorSpace);
  assert.ok(white>0);near(gray/white,((128/255+.055)/1.055)**2.4);near(linearGray/white,128/255);
});

test('linear float texture data keeps its physical 0–1 values',()=>{
  const root=new THREE.Group(),texture=new THREE.DataTexture(new Float32Array([.5,.25,.125,1]),1,1,THREE.RGBAFormat,THREE.FloatType);texture.colorSpace=THREE.LinearSRGBColorSpace;texture.needsUpdate=true;
  root.add(plane({mat:material({map:texture})}));const scene=createCpuScene(root,daylight),rgb=scene.trace([0,-1,1],[0,1,0]);assert.ok(rgb[0]>0);near(rgb[0]/rgb[1],2);near(rgb[1]/rgb[2],2);scene.dispose();
});

test('display conversion is monotonic, leaves zero black and bounds highlights',()=>{
  assert.equal(cpuDisplayChannel(0),0);assert.equal(cpuDisplayChannel(-1),0);const values=[.01,.1,1,10,100].map(cpuDisplayChannel);
  for(let i=1;i<values.length;i++)assert.ok(values[i]>values[i-1]);assert.ok(values.at(-1)<=255);
});

test('coverage hair transmits fractional light through bounded layers without changing opaque MASK behavior',()=>{
  const root=new THREE.Group();
  for(const z of [.1,.2]){const mat=material({transparent:true,opacity:.5});mat.userData.coverageHair=true;root.add(plane({z,mat}));}
  const scene=createCpuMesh(root);near(scene.transmission([0,-1,1],[0,1,0],2),.25);near(scene.hit([0,-1,1],[0,1,0]).alpha,.5);scene.dispose();
  const opaque=new THREE.Group();opaque.add(plane({mat:material({opacity:.5,alphaTest:.4})}));const mask=createCpuMesh(opaque);assert.equal(mask.transmission([0,-1,1],[0,1,0],2),0);mask.dispose();
});

test('primary rays composite partial hair coverage and include its transmission in the underlying illumination',()=>{
  const root=new THREE.Group();root.add(plane({size:10}));const reference=createCpuScene(root,daylight).trace([0,-1,1],[0,1,0])[0];
  const mat=material({color:0x000000,transparent:true,opacity:.5});mat.userData.coverageHair=true;root.add(plane({z:.2,size:10,mat}));
  const scene=createCpuScene(root,daylight),color=scene.trace([0,-1,1],[0,1,0]);near(color[0]/reference,.25);near(color[1],color[0]);scene.dispose();
});

test('transparent hair traversal does not jump across skin only fifty micrometers behind it',()=>{
  const frontSkin=material({color:0xff0000}),backSkin=material({color:0x0000ff}),hole=material({opacity:0,alphaTest:.4}),root=new THREE.Group();
  root.add(plane({z:.00005,mat:hole}),plane({mat:frontSkin}),plane({z:-.15,mat:backSkin}));
  const mesh=createCpuMesh(root),hit=mesh.hit([0,-1,1],[0,1,0]);assert.equal(hit.info.material,frontSkin);near(hit.point.z,0);mesh.dispose();
  hole.color.setRGB(0,0,0);hole.opacity=.5;hole.alphaTest=0;hole.transparent=true;hole.userData.coverageHair=true;
  const scene=createCpuScene(root,daylight),rgb=scene.trace([0,-1,1],[0,1,0]);assert.ok(rgb[0]>0);near(rgb[2],0);scene.dispose();
});

test('pixel-footprint filtering averages fine cutout coverage while exact shadow rays keep real holes',()=>{
  const bytes=new Uint8Array(16*16*4);for(let y=0;y<16;y++)for(let x=0;x<16;x++)bytes.set([255,255,255,x%2?0:255],(y*16+x)*4);
  const texture=new THREE.DataTexture(bytes,16,16);texture.needsUpdate=true;const cutout=material({map:texture,alphaTest:.6}),behind=material(),root=new THREE.Group();
  root.add(plane({z:.1,mat:cutout}),plane({mat:behind}));const mesh=createCpuMesh(root),origin=[8/15-.5,-1,1];
  assert.equal(mesh.hit(origin,[0,1,0]).info.material,cutout);assert.equal(mesh.hit(origin,[0,1,0],Infinity,.5).info.material,behind);mesh.dispose();
});
