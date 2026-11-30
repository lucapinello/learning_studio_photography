import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultKit,normalizeKit,applyKitToScene,parseKitJSON,serializeKit,KIT_LIMITS} from '../dist/kit.js';
import {kitEditorMarkup} from '../dist/kit-ui.js';
import {presets} from '../dist/course.js';

test('custom kit names never calibrate power or move the teaching setup',()=>{
  const scene=structuredClone(presets.find(p=>p.id==='classic-four')),before=structuredClone(scene),kit=defaultKit();
  kit.useCustom=true;kit.lights[0].name='My 1200 Ws head';kit.lights[0].output='1200 Ws';
  const shown=applyKitToScene(scene,kit);
  assert.equal(shown.lights[0].name,'My 1200 Ws head');assert.equal(shown.lights[0].unit,'custom:ad300');
  for(let i=0;i<4;i++)for(const key of ['ev','x','y','z','modifier','size','beam','target','role','on'])assert.deepEqual(shown.lights[i][key],scene.lights[i][key]);
  assert.deepEqual(shown.camera,scene.camera);assert.deepEqual(scene,before);
  assert.deepEqual(applyKitToScene(scene,defaultKit()),scene);
});

test('unassigned and repeated physical lights cannot illuminate multiple lab slots',()=>{
  const kit=defaultKit();kit.useCustom=true;kit.assignments={A:'ad300',B:'ad300',C:'missing'};
  const normalized=normalizeKit(kit);
  assert.deepEqual(normalized.assignments,{A:'ad300',B:'',C:'',D:''});
  const shown=applyKitToScene(presets.find(p=>p.id==='classic-four'),normalized);
  assert.deepEqual(shown.lights.filter(light=>light.on).map(light=>light.id),['A']);
  for(const light of shown.lights.slice(1)){assert.equal(light.kitMissing,true);assert.equal(light.name,'No light assigned');}
});

test('kit JSON round trips only its portable fields and rejects corrupt or oversized input',()=>{
  const kit=defaultKit();kit.useCustom=true;kit.lights[0].notes='My repeatable setup';
  const parsed=parseKitJSON(serializeKit({...kit,privateField:'not exported'}));
  assert.deepEqual(parsed,kit);assert.equal(parsed.privateField,undefined);
  assert.throws(()=>parseKitJSON('{'),/valid JSON/);
  assert.throws(()=>parseKitJSON(JSON.stringify({format:'something-else',version:1,kit})),/exported/);
  assert.throws(()=>parseKitJSON(' '.repeat(KIT_LIMITS.bytes+1)),/too large/);
  assert.throws(()=>normalizeKit({...kit,lights:Array(25).fill(kit.lights[0])}),/at most/);
  assert.throws(()=>normalizeKit({...kit,lights:[kit.lights[0],kit.lights[0]]}),/unique/);
  assert.throws(()=>normalizeKit({...kit,lights:[{...kit.lights[0],name:''}]}),/name/);
  assert.throws(()=>normalizeKit({...kit,lights:[{...kit.lights[0],notes:'x'.repeat(KIT_LIMITS.notes+1)}]}),/too long/);
});

test('imported inventory text is escaped in options, buttons, attributes and textarea',()=>{
  const kit=defaultKit(),attack='\"><img src=x onerror=alert(1)>&\' <script>bad()</script>';
  Object.assign(kit.lights[0],{name:attack,type:attack,output:attack,notes:'</textarea>'+attack});
  const html=kitEditorMarkup(kit,kit.lights[0].id);
  assert.ok(!html.includes('<img'));assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;img'));assert.ok(html.includes('&lt;/textarea&gt;'));
  assert.ok(html.includes('&quot;&gt;'));assert.ok(html.includes('&#39;'));
  assert.equal((html.match(/<textarea/g)||[]).length,1);assert.equal((html.match(/<\/textarea>/g)||[]).length,1);
});
