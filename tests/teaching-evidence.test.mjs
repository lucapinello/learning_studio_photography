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
  assert.match(lesson(34).exercise.steps[0],/Without C.*Keep frame.*Full setup/);
  assert.ok(lesson(34).exercise.steps.slice(0,-1).every(step=>!step.includes('PNG')));
  assert.match(lesson(34).exercise.steps.at(-1),/^Optional.*Save portrait PNG.*A only.*D only/);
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

test('the detail viewer uses a marked feature on registered portrait frames only',()=>{
  const enabled = [];
  for(const [i,l] of lessons.entries()){
    const c = l.comparison;
    if(!c)continue;
    const html = comparisonFigure(c,String);
    assert.equal(html.includes('data-compare-focus'),Boolean(c.focus),l.id);
    assert.ok(!comparisonFigure(c,String,{print:true}).includes('data-compare-focus'));
    if(!c.focus)continue;
    enabled.push(i+1);
    const {label,x,y,scale}=c.focus;
    assert.ok(label && scale>1 && scale<3,l.id);
    for(const frame of c.images){
      if(frame.height!==500){
        assert.match(frame.label,/Floor plan|Side elevation/);
        continue;
      }
      assert.equal(frame.width,400);
      for(const coord of [frame.focusX??x,y])assert.ok(coord>=50/scale && coord<=100-50/scale,l.id);
    }
  }
  assert.deepEqual(enabled,[1,3,4,5,8,11,20,21,25,31,52,53,54,55,56,57,58,59,60,61,62,63,64,65]);
});

test('visual quizzes use their own pictures and give a targeted hint for each miss',()=>{
  const exercises=lessons.filter(l=>l.quiz.photos);
  assert.deepEqual(exercises.map(l=>l.id),[
    'shadow-direction','broad-short-study','classic-shaping','two-light-fill','fill-shadow-direction',
    'clamshell-beauty','narrow-beams','read-both-sides-of-an-edge','butterfly-lighting','split-lighting'
  ]);
  const seen = new Set();
  for(const {quiz,comparison} of exercises){
    assert.deepEqual(quiz.hints.map(Boolean),quiz.options.map((_,i)=>i!==quiz.answer));
    for(const photo of quiz.photos){
      assert.ok(photo.label && photo.alt && !photo.label.includes('°'));
      assert.ok(!comparison.images.some(i=>i.src===photo.src));
      assert.ok(!seen.has(photo.src));
      seen.add(photo.src);
      assert.equal(readFileSync(new URL('../dist/'+photo.src,import.meta.url)).toString('ascii',8,12),'WEBP');
    }
  }
  assert.equal(seen.size,15);
});

test('height, direction and lower fill comparisons show the intermediate step used in practice',()=>{
  for(const [n,files] of [
    [1,['key-height-165','key-direction-minus75','key-height-230']],
    [4,['key-height-165','key-height-195','key-height-230']],
    [31,['clamshell-upper','clamshell-lower-fill','clamshell-strong']],
    [52,['butterfly-high','butterfly-middle','direction-0']],
    [53,['direction-90','direction-75','direction-60']]
  ])assert.deepEqual(lesson(n).comparison.images.map(i=>i.src),files.map(f=>'./assets/lessons/'+f+'.webp'));
  assert.match(lesson(4).exercise.steps.join(' '),/1.95 m.*2.30 m/);
  assert.match(lesson(31).exercise.steps.join(' '),/−2 EV.*−0.5 EV/);
});

test('fill and beam decisions match the displayed frames after shuffling',()=>{
  const fill=lesson(27).quiz, beam=lesson(35).quiz;
  for(const [quiz,file] of [[fill,'practice-fill-2.webp'],[beam,'practice-pool-snoot.webp']]){
    const correct=quiz.photos.find(p=>p.label===quiz.options[quiz.answer]);
    assert.ok(correct.src.endsWith(file));
    assert.equal(quiz.photos.length,new Set(quiz.photos.map(p=>p.label)).size);
  }
});

test('the three distance studies teach separate decisions',()=>{
  assert.match(lesson(6).exercise.success,/apparent size/);
  assert.ok(lesson(6).sections.find(s=>s.text.includes('81.25 cm')).optional);
  assert.match(lesson(8).exercise.success,/wider shadow transition/);
  assert.match(lesson(20).exercise.success,/restores the wall.*restores the cheek/);
  assert.match(lesson(20).exercise.steps.join(' '),/\+0\.9 EV.*\+2\.0 EV/);
});

test('professional assignments separate the directory proof, product check and fill adjustment',()=>{
  const proof=gallery(54,'directory-proof');
  assert.equal(proof.images[0].src,lesson(54).comparison.images[0].src);
  assert.ok(lesson(54).comparison.images.every(frame=>frame.src!==proof.images[1].src));
  assert.match(lesson(56).introduction,/bare face.*photograph the actual product/);
  assert.match(lesson(60).quiz.options[lesson(60).quiz.answer],/fill A’s output/);
});
