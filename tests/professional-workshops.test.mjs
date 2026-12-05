import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessons,presets,createReferenceScene} from '../dist/course.js';
import {getCameraPose} from '../dist/camera.js';
import {allResources,filterResources} from '../dist/resources.js';
import {comparisonFigure} from '../dist/lesson-library.js';

const assignments=lessons.filter(l=>l.chapter);
const open=lesson=>createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);

test('the professional chapter appends twelve assignments without renumbering the guided course',()=>{
  assert.equal(lessons[52].id,'split-lighting');
  assert.deepEqual(lessons.slice(53),assignments);
  assert.deepEqual(assignments.map(l=>l.id),[
    'corporate-headshot','dramatic-monochrome','beauty-campaign','cinematic-portrait',
    'environmental-portrait','fine-art-profile','editorial-fashion','window-light-portrait',
    'gel-portrait','linkedin-portrait','musician-portrait','commercial-high-key']);
  for(const l of assignments){
    assert.ok(l.relatedLessonIds.every(id=>lessons.some(other=>other.id===id)),l.id);
    assert.ok(filterResources(allResources,{lessonId:l.id}).length,l.id);
    assert.equal(l.fieldPhotos.slots.length,2);
    assert.equal(l.exercise.steps.length,3);
    assert.ok(l.sections.some(s=>s.heading==='What to correct'&&s.text.length>60));
    assert.ok(l.sections.some(s=>s.heading==='Try another version'&&s.optional));
  }
});

test('workshop camera notes and light positions follow the actual working reference',()=>{
  const originals=structuredClone(presets);
  for(const l of assignments){
    const scene=open(l),cam=getCameraPose(scene),rows=l.sections[0].rows;
    assert.equal(cam.focalLength,85);
    assert.equal(cam.explicit,true);
    assert.ok(rows[0][1].includes('1/'+scene.camera.shutter+' s'));
    const active=scene.lights.filter(x=>x.on);
    assert.equal(active.length,l.lightCount);
    assert.equal(rows.length,1+active.length+(scene.windows?.length||0));
    for(const light of active){
      const row=rows.find(([name])=>name.startsWith(light.id+' · '));
      assert.ok(row[1].includes(light.z.toFixed(2)+' m high'),l.id);
      assert.ok(row[1].includes(Math.hypot(light.x,light.y).toFixed(2)+' m on the floor'),l.id);
    }
    if(l.revision.off)assert.equal(l.labFocus,l.revision.off);
    if(l.labFocus)assert.ok(active.some(x=>x.id===l.labFocus));
    assert.equal(Object.keys(l.revision).length,1);
  }
  assert.deepEqual(presets,originals);
});

test('window-only lesson has no flash or ceiling fill and the environmental window is visible behind the subject',()=>{
  const natural=open(lessons[60]),work=open(lessons[57]);
  assert.equal(natural.lights.some(l=>l.on),false);
  assert.equal(natural.ambient,0);
  assert.deepEqual(natural.windows.map(w=>[w.wall,w.ev,w.enabled]),[['left',1,true]]);
  assert.deepEqual(work.windows.map(w=>[w.wall,w.ev,w.enabled]),[['back',-2.9,true]]);
  assert.equal(work.camera.shutter,200);
  assert.equal(lessons[57].revision.shutter,60);
  assert.equal(work.lights.filter(l=>l.on).length,1);
});

test('the chapter has 24 distinct full portraits with a circular proof only for the profile exercise',()=>{
  const frames=new Set();
  for(const lesson of assignments){
    const c=lesson.comparison;
    assert.equal(c.images.length,2);
    for(const print of [true,false]){
      const html=comparisonFigure(c,String,{print});
      assert.equal(html.includes('profile-crops'),lesson.id==='linkedin-portrait');
    }
    for(const frame of c.images){
      assert.deepEqual([frame.width,frame.height],[400,500]);
      const file=readFileSync(new URL('../dist/'+frame.src,import.meta.url));
      assert.equal(file.toString('ascii',8,12),'WEBP');
      frames.add(file.toString('base64'));
    }
  }
  assert.equal(frames.size,24);
});
