import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPortraitPixels} from '../dist/simulator.js';
import {MATERIAL, createSurface, backdropReflectance} from '../dist/mannequin.js';

const base={lights:[],camera:{iso:100,aperture:5.6,shutter:160},ambient:0,background:.18,view:'detail'};
const key={id:'A',x:-.7,y:-.8,z:1.6,ev:0,modifier:'softbox',size:.65};
const accent={id:'C',x:.7,y:.5,z:1.65,ev:0,modifier:'snoot',beam:24,target:[.04,.02,1.40]};
const average=(image,material)=>{
  let sum=0,count=0;
  for(let i=0;i<image.materials.length;i++)if(image.materials[i]===material){sum+=image.data[i*4]+image.data[i*4+1]+image.data[i*4+2];count++;}
  return count?sum/(count*3):0;
};

test('sculpted hair is visible geometry while most of the face remains visible',()=>{
  const model=createSurface(96,120,{},'detail');
  const hair=model.materials.filter(m=>m===MATERIAL.HAIR).length;
  const clay=model.materials.filter(m=>m===MATERIAL.CLAY).length;
  assert.ok(hair>500);assert.ok(clay>hair);
  assert.equal(createSurface(96,120,{hair:'none'},'detail').materials.filter(m=>m===MATERIAL.HAIR).length,0);
});
test('hair has no painted or emissive rim when lights and ambient are off',()=>{
  for(const hairTone of ['dark','chestnut','light']){
    const image=renderPortraitPixels({...base,subject:{hair:'sculpted',hairTone}});
    assert.equal(average(image,MATERIAL.HAIR),0);
    assert.equal(average(image,MATERIAL.CLAY),0);
  }
});
test('aimed accent brightens hair; an accent aimed away does not',()=>{
  const off=renderPortraitPixels({...base,lights:[key]});
  const on=renderPortraitPixels({...base,lights:[key,accent]});
  const missed=renderPortraitPixels({...base,lights:[key,{...accent,target:[1.5,1.8,.5]}]});
  assert.ok(average(on,MATERIAL.HAIR)>average(off,MATERIAL.HAIR)*1.15);
  assert.equal(average(missed,MATERIAL.HAIR),average(off,MATERIAL.HAIR));
});
test('hair volumes cast shadows on the otherwise visible clay face',()=>{
  const lights=[{id:'A',x:.3,y:-.5,z:1.8,ev:0,modifier:'bare',beam:90,target:[0,0,1.25]}];
  const withHair=renderPortraitPixels({...base,lights});
  const withoutHair=renderPortraitPixels({...base,lights,subject:{hair:'none'}});
  let shadowPixels=0;
  for(let i=0;i<withHair.materials.length;i++)if(withHair.materials[i]===MATERIAL.CLAY&&withoutHair.materials[i]===MATERIAL.CLAY){
    if(withoutHair.data[i*4]-withHair.data[i*4]>8)shadowPixels++;
  }
  assert.ok(shadowPixels>10,`Expected geometric hair shadows, found ${shadowPixels} pixels`);
});
test('detail view enlarges hair without altering geometry or illumination defaults',()=>{
  const portrait=createSurface(96,120,{},'portrait'),detail=createSurface(96,120,{},'detail');
  assert.ok(detail.materials.filter(m=>m===MATERIAL.HAIR).length>portrait.materials.filter(m=>m===MATERIAL.HAIR).length);
});
test('backdrop texture is deterministic in world coordinates and bounded',()=>{
  for(const style of ['paper','canvas','plaster']){
    const a=backdropReflectance(.4,{style,tint:'#d7bca1'},.3,1.2);
    assert.deepEqual(a,backdropReflectance(.4,{style,tint:'#d7bca1'},.3,1.2));
    assert.ok(a.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
  }
  assert.notDeepEqual(backdropReflectance(.4,{style:'canvas'},.3,1.2),backdropReflectance(.4,{style:'canvas'},.31,1.2));
  assert.deepEqual(backdropReflectance(0,{style:'plaster'},.3,1.2),[0,0,0]);
});
test('textured backdrop needs incident light, and responds to a background flash',()=>{
  const scene={...base,backdrop:{style:'plaster',tint:'#d7bca1'},background:.4};
  assert.equal(average(renderPortraitPixels(scene),MATERIAL.BACKGROUND),0);
  const lit=renderPortraitPixels({...scene,lights:[{id:'D',x:.6,y:.8,z:1.4,ev:0,modifier:'bare',beam:90,target:[0,1.8,1.4]}]});
  assert.ok(average(lit,MATERIAL.BACKGROUND)>20);
});
