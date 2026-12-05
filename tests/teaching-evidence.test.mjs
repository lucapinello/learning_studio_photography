import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessons} from '../dist/course.js';
import {comparisonFigure} from '../dist/lesson-library.js';

const lesson=n=>lessons[n-1];
const gallery=(n,id)=>lesson(n).sections.find(s=>s.comparison?.id===id).comparison;
test('portrait evidence pairs a prediction with an observable change',()=>{
  assert.deepEqual(gallery(6,'nose-edge').images.map(i=>parseInt(i.label)),[60,80,65]);
  assert.match(lesson(6).sections[0].text,/65 cm, the last picture/);
  assert.ok(lesson(6).exercise.steps[0].indexOf('Keep frame')<lesson(6).exercise.steps[0].indexOf('80 cm'));
  assert.equal(lesson(29).comparison.images.length,3);
  assert.deepEqual(gallery(29,'fill-with-key').images.map(i=>i.label.split(' · ')[1]),
    lesson(29).comparison.images.map(i=>i.label.split(' · ')[1]));
  assert.equal(gallery(32,'crown-detail').images.length,2);
  assert.match(lesson(34).exercise.steps[0],/Without C.*Save portrait PNG/);
  assert.match(lesson(38).exercise.steps.at(-1),/Return to Full setup.*1.49 m/);
  assert.match(gallery(43,'moving-hand').title,/simulation/);
  assert.match(lesson(51).exercise.title,/cover/);
  for(const n of [25,43,51])assert.equal(lesson(n).fieldPhotos.slots.length,2);
});
test('every illustration has a source, caption and accessible viewer entry',()=>{
  for(const l of lessons){
    for(const c of [l.comparison,...l.sections.map(s=>s.comparison)].filter(Boolean)){
      const html=comparisonFigure(c,String);
      for(const [i,frame] of c.images.entries()){
        assert.ok(frame.alt && frame.label && c.caption,l.id);
        assert.ok(readFileSync(new URL('../dist/'+frame.src,import.meta.url)).length>100,l.id);
        assert.ok(html.includes(`data-open-frame="${i}"`));
      }
    }
  }
});
test('quiz feedback matches the selected action and correct options vary in position and length',()=>{
  const positions=[0,0,0];let longest=0;
  for(const {quiz:q} of lessons){
    positions[q.answer]++;
    if(q.options[q.answer].length===Math.max(...q.options.map(x=>x.length)))longest++;
    if(q.hints)assert.deepEqual(q.hints.map(Boolean),q.options.map((_,i)=>i!==q.answer));
  }
  assert.ok(Math.max(...positions)<lessons.length/2);
  assert.ok(longest<lessons.length/2);
});
