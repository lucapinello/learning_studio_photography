import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessons} from '../dist/course.js';
import {exerciseInstructions, defaultKit, starterKit, normalizeKit} from '../dist/kit.js';
import {modifierFit} from '../dist/equipment.js';

const lesson=lessons.find(l=>l.id==='relative-size');
test('both face studies begin with the widest difference and keep the actual 65 cm reference',()=>{
  const groups=lesson.sections.filter(s=>s.comparison?.id.startsWith('softbox-')).map(s=>s.comparison);
  assert.deepEqual(groups.map(g=>g.id),['softbox-female','softbox-male']);
  for(const group of groups){
    assert.equal(group.images.length,3);
    for(const [i,cm] of [60,80,65].entries()){
      const image=group.images[i];
      const angle=(360/Math.PI*Math.atan(cm/240)).toFixed(1);
      assert.equal(image.src,`./assets/lessons/${group.id}-${cm}.webp`);
      assert.ok(image.label.startsWith(cm+' cm')&&image.label.endsWith(angle+'°'));
      assert.ok(image.alt.includes(cm+' cm'));
      const data=readFileSync(new URL('../dist/'+image.src,import.meta.url));
      assert.equal(data.toString('ascii',8,16),'WEBPVP8L');
      const dims=data.readUInt32LE(21);
      assert.deepEqual([(dims&16383)+1,((dims>>>14)&16383)+1],[image.width,image.height]);
    }
  }
  assert.match(modifierFit({modifier:'softbox',size:.6}),/60 cm comparison/);
});
test('match the smaller box to a metre for the larger one, in either slot order',()=>{
  const steps=(a,b)=>exerciseInstructions(lesson,normalizeKit({...starterKit(1),modifiers:{box65:{cm:a},box80:{cm:b}}})).join(' ');
  assert.deepEqual(exerciseInstructions(lesson,defaultKit()),lesson.exercise.steps);
  for(const [a,b] of [[60,80],[80,60]])assert.match(steps(a,b),/1.00 m for the 80 cm box and 75 cm for the 60 cm box/);
  assert.match(steps(65,80),/81.25 cm/);
  assert.match(steps(90,90),/same diffuser at 1.20 m and 0.60 m/);
});
