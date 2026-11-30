import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from '../dist/course.js';
import {readingList} from '../dist/reading.js';
import {godoxReadingList,godoxCoverage} from '../dist/godox-reading.js';
import {nikonExtraReadingList} from '../dist/nikon-extra-reading.js';
import {educatorReadingList} from '../dist/educator-reading.js';

test('mapped tutorials lead to real lessons and distinguish equipment fit and review state',()=>{
  const ids=new Set(lessons.map(l=>l.id));
  for(const r of [...readingList,...godoxReadingList,...nikonExtraReadingList,...educatorReadingList]){
    assert.ok(ids.has(r.lessonId),`${r.title}: missing lesson ${r.lessonId}`);
    assert.equal(new URL(r.url).protocol,'https:');
    assert.ok(['Current kit','Adaptable','Extra equipment'].includes(r.fit),r.title);
    assert.ok(r.title&&r.takeaway&&r.topic,r.title);
    assert.ok(['full','reviewed','indexed'].includes(r.verified),r.title);
  }
});
test('Godox coverage counts each enumerated index without conflating it with distinct selected resources',()=>{
  assert.equal(godoxCoverage.academyEntries.length,43);
  assert.equal(godoxCoverage.totalEntriesReviewed,godoxCoverage.academyEntries.length);
  assert.equal(godoxCoverage.solutions.entries.length,48);
  assert.equal(godoxCoverage.solutions.totalEntriesReviewed,godoxCoverage.solutions.entries.length);
  assert.equal(godoxCoverage.selected,godoxReadingList.length);
  assert.equal(godoxCoverage.writtenCompanionsReviewed,godoxReadingList.filter(r=>['full','reviewed'].includes(r.verified)).length);
  assert.equal(godoxCoverage.indexedVideos,godoxReadingList.filter(r=>r.verified==='indexed').length);
  for(const entry of [...godoxCoverage.academyEntries,...godoxCoverage.solutions.entries]){
    assert.ok(['included','excluded'].includes(entry.status),entry.title);
    if(entry.status==='excluded') assert.ok(entry.reason,entry.title);
  }
});
