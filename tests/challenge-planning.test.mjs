import test from 'node:test';
import assert from 'node:assert/strict';
import {challenges,assessChallenge,challengeScene,restoreAttempt,startingLights} from '../dist/challenges.js';
import {planChallenge,challengeSheet} from '../dist/challenge-plan.js';
import {normalizeProfile} from '../dist/studio-profiles.js';
import {starterKit,normalizeModifiers} from '../dist/kit.js';

test('advice identifies the actual light even when the learner swapped the two centered softboxes',()=>{
  const c=challenges[5],actual=structuredClone(c.lights).reverse();
  actual[0].ev-=1;
  const result=assessChallenge(c,actual,c.answer);
  assert.match(result.tip,/Light A .*Increase power/);
  assert.equal(result.pattern,15);
  assert.equal(result.score,result.pattern+result.lighting);
  assert.ok(result.lighting<85);
  actual[0].ev+=1;actual[1].height-=.3;
  assert.match(assessChallenge(c,actual,c.answer).tip,/Light B .*key height/);
});
test('only the missing contribution is penalized when a light is absent',()=>{
  const c=challenges[17],actual=structuredClone(c.lights);
  actual[0].on=false;
  const result=assessChallenge(c,actual,c.answer);
  assert.equal(result.lighting,64);
  assert.match(result.tip,/enabling/);
  actual[0].on=true;actual[3].gel='White';
  assert.match(assessChallenge(c,actual,c.answer).tip,/Light D .*gel/);
  assert.equal(assessChallenge(c,c.lights,'wrong').pattern,0);
});
test('resume keeps only legal settings, with no injected control values or hidden lights',()=>{
  const c=challenges[0],lights=startingLights();
  lights[1].on=true;
  const input={guess:c.answer,index:3,hints:2,lights,checked:true,personal:'false',revealed:true};
  const read=()=>restoreAttempt(c,JSON.stringify(input));
  const saved=read();
  assert.equal(saved.index,0);assert.equal(saved.guess,c.answer);assert.equal(saved.lights[1].on,false);
  assert.equal(saved.personal,false);assert.equal(saved.hints,2);assert.equal(saved.revealed,true);
  assert.equal(restoreAttempt(c,'{'),null);
  for(const [key,value] of Object.entries({angle:17,height:2.7,ev:'0',distance:1.05,shape:'toString',gel:'Amber',aim:'Hair',on:false})){
    const before=lights[0][key];lights[0][key]=value;
    assert.equal(read(),null,key);lights[0][key]=before;
  }
});
test('all twenty plans respect kit, room and daylight without changing the scoring target',()=>{
  const kit=starterKit(2);
  kit.modifiers=normalizeModifiers({box65:{cm:55},box80:{cm:95}});
  const profile=normalizeProfile({name:'Private studio',room:{depth:3,backdropY:1},windows:[{wall:'left'}],maxHeight:1.45});
  const copy=structuredClone({kit,profile,challenges});
  for(const c of challenges){
    const fitted=planChallenge(c,{profile,kit});
    assert.deepEqual(planChallenge(c).scene,challengeScene(c));
    assert.equal(fitted.scene.lights.filter(l=>l.on).length,Math.min(c.lights.length,2));
    assert.ok(fitted.scene.lights.every(l=>l.z<=1.45));
    assert.equal(fitted.scene.windows.length,1);
    assert.match(fitted.notes.join(' '),/daylight/);
    assert.equal(fitted.issues.filter(s=>s.includes('assignment')).length,Math.max(0,c.lights.length-2));
    assert.equal(assessChallenge(c,c.lights,c.answer).score,100);
  }
  assert.deepEqual({kit,profile,challenges},copy);
  assert.equal(planChallenge(challenges[0],{kit}).scene.lights[0].size,.55);
  assert.equal(planChallenge(challenges[0],{kit}).scene.lights[0].name,'My light 1');
});
test('studio sheet omits names, distinguishes requested and available lights, and protects the unrevealed answer',()=>{
  const c=challenges[17],kit=starterKit(1);
  kit.lights[0].name='PRIVATE LIGHT';
  const plan=planChallenge(c,{kit,profile:normalizeProfile({name:'PRIVATE ROOM',room:{depth:3.6}})});
  const sheet=challengeSheet(c,plan,'Adapted setup');
  assert.match(sheet.intro,/1 flash ·/);assert.match(sheet.title,/Two colored rims/);
  assert.match(JSON.stringify(sheet),/B needs a light/);
  assert.doesNotMatch(JSON.stringify(sheet),/PRIVATE/);
  assert.equal(sheet.rows.filter(r=>r[0].includes('softbox')).length,1);
  const blind=challengeSheet(c,{scene:challengeScene(c,startingLights()),issues:[],notes:[]},'attempt');
  assert.doesNotMatch(JSON.stringify(blind),/Two colored rims|rose lights|PRIVATE/);
});
