import test from 'node:test';
import assert from 'node:assert/strict';
import {createCharacterBufferLoader} from '../dist/character-model.js';
import {meshAppearanceKeys} from '../dist/mesh-renderer.js';

// Source bytes may be retained, but parsed scenes must never share disposable
// geometry, textures or a mutable parser buffer across renderer lifetimes.
test('concurrent and later model loads reuse source bytes and receive independent buffers',async()=>{
  const reads=[],source=new Uint8Array([1,2,3]).buffer;
  const load=createCharacterBufferLoader(['male','female'],async url=>{reads.push(url);return source;});
  const [first,second]=await Promise.all([load('male'),load('male')]);
  assert.deepEqual(reads,['male']);assert.notEqual(first,second);assert.notEqual(first,source);
  new Uint8Array(first)[0]=99;
  const later=await load('male');assert.deepEqual([...new Uint8Array(later)],[1,2,3]);
  await load('female');assert.deepEqual(reads,['male','female']);
});

test('failed model download can retry and custom sources are not retained',async()=>{
  let attempts=0;const reads=[];
  const load=createCharacterBufferLoader(['male','female'],async url=>{
    reads.push(url);if(url==='male'&&attempts++===0)throw Error('Network unavailable');
    return new ArrayBuffer(4);
  });
  await assert.rejects(load('male'),/Network unavailable/);await load('male');await load('male');
  await load('custom');await load('custom');assert.deepEqual(reads,['male','male','custom','custom']);
});

const state={subject:{form:'masculine',pose:'neutral',hair:'sculpted',hairTone:'dark'},background:.18,backdrop:{style:'paper',tint:'#ffffff'},room:{width:5,depth:4,height:3,backdropY:2},windows:[{id:'window',wall:'left',enabled:true,offset:0,height:1.5,width:1.2,windowHeight:1.4,ev:0,color:'#ffffff'}]};
test('hair tone and backdrop tone alter material inputs while preserving the geometry keys',()=>{
  const base=meshAppearanceKeys(state),hair=meshAppearanceKeys({...state,subject:{...state.subject,hairTone:'light'}});
  assert.equal(hair.subjectGeometry,base.subjectGeometry);assert.notEqual(hair.subjectMaterial,base.subjectMaterial);
  const backdrop=meshAppearanceKeys({...state,background:.75,backdrop:{...state.backdrop,tint:'#d7bca1'}});
  assert.equal(backdrop.roomGeometry,base.roomGeometry);assert.notEqual(backdrop.roomMaterial,base.roomMaterial);
});

test('model, pose, hair visibility and room openings continue to invalidate geometry',()=>{
  const base=meshAppearanceKeys(state);
  for(const subject of [{form:'feminine'},{pose:'hand-hip'},{hair:'none'}])assert.notEqual(meshAppearanceKeys({...state,subject:{...state.subject,...subject}}).subjectGeometry,base.subjectGeometry);
  assert.notEqual(meshAppearanceKeys({...state,room:{...state.room,width:6}}).roomGeometry,base.roomGeometry);
  for(const patch of [{enabled:false},{width:1.8},{wall:'back'},{offset:.3}])assert.notEqual(meshAppearanceKeys({...state,windows:[{...state.windows[0],...patch}]}).roomGeometry,base.roomGeometry);
  const lightOnly=meshAppearanceKeys({...state,windows:[{...state.windows[0],ev:2,color:'#ff9966'}]});
  assert.equal(lightOnly.roomGeometry,base.roomGeometry,'Window brightness and tint do not change the wall opening');
});
