import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createReferenceScene,lessons,presets} from '../dist/course.js';
import {adaptStudio,fitChecks,readProfiles,normalizeProfile,standFor,floorZones} from '../dist/studio-profiles.js';
import {defaultKit,applyKitToScene} from '../dist/kit.js';
import {challenges,scoreChallenge,startingLights,challengeScene,modifiers,gels,aims} from '../dist/challenges.js';
import {getCameraPose} from '../dist/camera.js';

test('studio storage is bounded, strips unknown data and regenerates window IDs',()=>{
  const p={name:'  Home ',width:200,room:{depth:-1},backdrop:{style:'evil',tint:'javascript:bad'},
    windows:[{id:'"><input>',wall:'outside'}],zones:[null,...Array(12).fill({kind:'door'})],kit:{},camera:{},lights:[]};
  const store=readProfiles(JSON.stringify({active:'Home',profiles:[p,p,{},null]}));
  assert.equal(store.profiles.length,1);
  const [s]=store.profiles;
  assert.equal(s.name,store.active);assert.equal(s.width,12);assert.equal(s.room.depth,2.5);
  assert.equal(s.windows[0].id,'W1');assert.equal(s.windows[0].wall,'left');
  assert.equal(s.zones.length,8);assert.equal(s.kit,undefined);assert.equal(s.camera,undefined);
  assert.deepEqual(s.backdrop,{style:'paper',tint:'#ffffff'});
  assert.deepEqual(readProfiles('{'),{profiles:[],active:''});
  assert.equal(readProfiles('{"profiles":[],"active":"missing"}').active,'');
});

test('each lesson fits the stored bounds without mutating the reference or profile',()=>{
  const profile=normalizeProfile({name:'Small',room:{width:2.2,depth:2.6,height:2.1,backdropY:.8},maxHeight:1.5,
    windows:[{wall:'right',offset:.2}],backdrop:{style:'canvas',tint:'#abcdef'}});
  const before=structuredClone(profile);
  for(const lesson of lessons){
    const ref=createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
    const original=structuredClone(ref),{scene}=adaptStudio(ref,profile);
    assert.deepEqual(ref,original);assert.deepEqual(scene.room,profile.room);
    assert.deepEqual(scene.windows,profile.windows);assert.deepEqual(scene.backdrop,profile.backdrop);
    assert.equal(scene.windows===profile.windows,false);
    assert.equal(scene.lights.length,4);
    for(const l of scene.lights){
      assert.ok(l.z<=1.5&&l.z>=.1&&Math.abs(l.x)<=1.1&&l.y>=-1.8&&l.y<=.8,lesson.id);
    }
    assert.ok(getCameraPose(scene).position.every(Number.isFinite));
    assert.ok(Array.isArray(fitChecks(scene,profile)));
  }
  assert.deepEqual(profile,before);
});
test('lessons report changed backdrop, missing daylight and stand limitations',()=>{
  const profile=normalizeProfile({maxHeight:1.2});
  for(const id of ['low-key','high-key','window-flash-balance']){
    const lesson=lessons.find(l=>l.id===id);
    const ref=createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
    const {notes}=adaptStudio(ref,profile);
    assert.match(notes.join(' '),id==='window-flash-balance'?/daylight/:/reflectance/);
  }
  assert.match(adaptStudio(createReferenceScene(presets[0]),profile).notes.join(' '),/moved/);
});
test('stand, boom, face and wall checks are independent of light count',()=>{
  const p=normalizeProfile({stands:0,booms:{A:{reach:1,angle:90}},width:8,height:3.1});
  const scene=challengeScene(challenges[0]);
  Object.assign(scene.lights[0],{x:0,y:0,z:1.25});
  assert.equal(standFor(scene.lights[0],p).x,1);
  const issues=fitChecks(scene,p).join(' ');
  assert.match(issues,/0 stands/);assert.match(issues,/sitter’s head/);assert.match(issues,/wall dimensions/);
  assert.doesNotMatch(issues,/stand overlaps Sitter/);
  const kit=defaultKit();kit.useCustom=true;kit.assignments.A='';
  assert.match(fitChecks(scene,p,applyKitToScene(scene,kit)).join(' '),/assignment/);
});
test('floor zones, doors, stand collisions and frame corners use real room coordinates',()=>{
  const p=normalizeProfile({width:.4,zones:[{kind:'door',wall:'left',width:1},{kind:'furniture',x:0,y:0}]});
  assert.equal(floorZones(p,p.room)[0].x,-2);
  const scene=challengeScene(challenges[5]);
  const warnings=fitChecks(scene,p).join(' ');
  assert.match(warnings,/visible/);assert.match(warnings,/Sitter overlaps Furniture/);assert.match(warnings,/stand overlaps A stand/);
  Object.assign(scene.lights[0],{x:-2,y:-.6});
  assert.match(fitChecks(scene,p).join(' '),/overlaps Door/);
});
test('all 20 challenges have reachable settings, original images and a neutral start',()=>{
  assert.equal(challenges.length,20);
  const files=new Set();
  for(const [i,c] of challenges.entries()){
    assert.equal(c.id,String(i+1).padStart(2,'0'));
    assert.equal(c.lights.length,Math.floor(i/5)+1);
    assert.ok(c.options.includes(c.answer));assert.equal(new Set(c.options).size,3);
    const bytes=readFileSync(new URL('../dist/assets/challenges/'+c.id+'.webp',import.meta.url));
    assert.equal(bytes.toString('ascii',8,12),'WEBP');files.add(bytes.toString('base64'));
    for(const l of c.lights){
      assert.ok(modifiers[l.shape]&&aims[l.aim]&&gels[l.gel]);
      assert.ok(l.angle%5===0&&Math.abs(l.angle)<=180);
      assert.ok(l.distance>=.5&&l.distance<=1.7&&Number.isInteger(l.distance*10));
      assert.ok(l.height>=.5&&l.height<=2.5&&Number.isInteger(l.height*10));
      assert.ok(l.ev>=-4&&l.ev<=2&&Number.isInteger(l.ev*2));
      if(!c.stage){assert.equal(l.aim,'Face');assert.equal(l.gel,'White');}
    }
    assert.equal(challengeScene(c,startingLights()).lights.filter(l=>l.on).length,1);
    assert.equal(challengeScene(c).lights.filter(l=>l.on).length,c.stage+1);
  }
  assert.equal(files.size,20);
});
test('scoring rewards the pattern and matched sources in any order, penalizing reversals, extra lights and incorrect aim',()=>{
  for(const c of challenges){
    const score=lights=>scoreChallenge(c,lights,c.answer);
    assert.equal(score(c.lights.slice().reverse()),100);assert.equal(score([]),15);
    assert.equal(scoreChallenge(c,c.lights,''),85);
    assert.ok(score(c.lights.map(l=>({...l,angle:l.angle+180})))<45);
    assert.ok(score(startingLights())<=60);
    assert.ok(score(c.lights.map(l=>({...l,aim:l.aim==='Face'?'Backdrop':'Face'})))<65);
    assert.ok(score(c.lights.map((l,i)=>i?l:{...l,height:l.height+.1}))<100);
    if(c.stage<3)assert.ok(score([...c.lights,...c.lights.slice(0,1)])<100);
  }
});
