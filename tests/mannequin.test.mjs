import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPortraitPixels} from '../dist/simulator.js';
import {MATERIAL, createMannequin, createSurface, intersectShape, backdropReflectance} from '../dist/mannequin.js';

const base={lights:[],camera:{iso:100,aperture:5.6,shutter:160},ambient:0,background:.18,view:'detail'};
const key={id:'A',x:-.7,y:-.8,z:1.6,ev:0,modifier:'softbox',size:.65};
const accent={id:'C',x:.6,y:.3,z:1.55,ev:0,modifier:'snoot',beam:24,target:[.04,.02,1.37]};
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

function crossSectionWidth(shape,z){
  let count=0;for(let x=-.5;x<=.5;x+=.005)if(Number.isFinite(intersectShape(shape,x,-5,z,0,1,0)))count++;
  return count*.005;
}
test('adult forms differ in waist and hip geometry rather than uniform scaling',()=>{
  const male=createMannequin({form:'masculine',hair:'none'}),female=createMannequin({form:'feminine',hair:'none'});
  assert.ok(crossSectionWidth(female[0],.69)<crossSectionWidth(male[0],.69));
  assert.ok(crossSectionWidth(female[0],.498)>crossSectionWidth(male[0],.498));
  const mh=male.find(s=>s.kind==='profile'&&s.material===MATERIAL.CLAY),fh=female.find(s=>s.kind==='profile'&&s.material===MATERIAL.CLAY);
  assert.ok(crossSectionWidth(fh,1.138)<crossSectionWidth(mh,1.138));
  assert.ok(Math.abs(crossSectionWidth(fh,1.228)-crossSectionWidth(mh,1.228))<.015);
});
test('side lighting produces stronger contour contrast than frontal light on the same form',()=>{
  const scene={...base,view:'body',subject:{form:'feminine',hair:'none'}};
  const contrast=(image)=>{
    const values=[];for(let i=0;i<image.materials.length;i++)if(image.materials[i]===MATERIAL.CLOTH)values.push(image.data[i*4]);
    const mean=values.reduce((a,b)=>a+b,0)/values.length;
    return Math.sqrt(values.reduce((a,b)=>a+(b-mean)**2,0)/values.length)/mean;
  };
  const lamp={id:'A',z:1.25,ev:0,modifier:'bare',beam:120,target:[0,0,.6]};
  const front=renderPortraitPixels({...scene,lights:[{...lamp,x:0,y:-1.2}]},{width:80,height:120});
  const side=renderPortraitPixels({...scene,lights:[{...lamp,x:-1,y:-.35}]},{width:80,height:120});
  assert.ok(contrast(side)>contrast(front)*1.5);
});
test('every pose changes actual sampled surfaces for both forms',()=>{
  for(const form of ['masculine','feminine']){
    const neutral=createSurface(64,96,{form,pose:'neutral'},'body');
    for(const pose of ['three-quarter','chin-down','hand-hip','arms-crossed','head-tilt','hand-chin','forward-lean']){
      const posed=createSurface(64,96,{form,pose},'body');
      let changed=0;
      for(let i=0;i<neutral.objects.length;i++)if(neutral.objects[i]!==posed.objects[i]||Math.abs(neutral.pixels[i*8+1]-posed.pixels[i*8+1])>.002)changed++;
      assert.ok(changed>20,`${form} ${pose} must alter geometry`);
    }
  }
});
test('crossed forearms occlude the torso in front of the body',()=>{
  const firstHit=pose=>Math.min(...createMannequin({pose}).map(s=>intersectShape(s,0,-5,.783,0,1,0)))-5;
  assert.ok(firstHit('arms-crossed')<firstHit('neutral')-.08);
});
test('clothed body geometry emits no light of its own',()=>{
  const image=renderPortraitPixels({...base,view:'body',subject:{form:'feminine',pose:'hand-hip'}});
  assert.equal(average(image,MATERIAL.CLOTH),0);
});
test('new head and hand poses render finite radiance on both adult forms',()=>{
  for(const form of ['masculine','feminine'])for(const pose of ['head-tilt','hand-chin']){
    const image=renderPortraitPixels({...base,lights:[key],view:'portrait',subject:{form,pose}},{width:40,height:50,linear:true});
    assert.ok(image.radiance.every(Number.isFinite));
    assert.ok(image.materials.some(m=>m===MATERIAL.CLAY));
  }
});

test('one lifted shoulder raises the cloth contour and relaxed arm, with the neck and other side fixed',()=>{
  for(const [form,width,rise] of [['feminine',.275,.023],['masculine',.32,.027]]){
    const neutral=createMannequin({form}),raised=createMannequin({form,pose:'shoulder-lift'});
    const torso=shapes=>shapes.find(shape=>shape.kind==='profile'&&shape.material===MATERIAL.CLOTH);
    const height=(shapes,x)=>1.5-intersectShape(torso(shapes),x,.04,1.5,0,0,-1);
    const change=x=>height(raised,x)-height(neutral,x);
    assert.ok(Math.abs(change(-width)-rise)<.0003);
    assert.ok(change(-width*.65)>0 && change(-width*.65)<rise);
    assert.equal(change(0),0);
    assert.equal(change(width),0);

    const arm=shapes=>shapes.filter(shape=>shape.bound.center[0]<-width*.85);
    assert.equal(arm(neutral).length,3);
    for(const [i,limb] of arm(raised).entries()){
      const a=limb.bound.center,b=arm(neutral)[i].bound.center;
      assert.deepEqual(a.slice(0,2),b.slice(0,2));
      assert.ok(Math.abs(a[2]-b[2]-rise)<1e-9);
      assert.deepEqual(limb.transform.m,arm(neutral)[i].transform.m);
    }
    const fixed=shapes=>shapes.filter(s=>s.bound.center[2]>1 || s.bound.center[0]>width*.85);
    assert.deepEqual(fixed(raised),fixed(neutral));
  }
});
