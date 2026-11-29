import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from '../dist/course.js';
import {readingList} from '../dist/reading.js';
import {godoxReadingList,godoxCoverage} from '../dist/godox-reading.js';

test('mapped tutorials lead to real lessons and distinguish equipment fit',()=>{
  const ids=new Set(lessons.map(l=>l.id));
  for(const r of [...readingList,...godoxReadingList]){
    assert.ok(ids.has(r.lessonId),`${r.title}: missing lesson ${r.lessonId}`);
    assert.equal(new URL(r.url).protocol,'https:');
    assert.ok(['Current kit','Adaptable','Extra equipment'].includes(r.fit),r.title);
    assert.ok(r.title&&r.takeaway&&r.topic,r.title);
    assert.ok(['full','indexed'].includes(r.verified),r.title);
  }
});
test('Godox review coverage cannot claim fewer indexed entries than selected tutorials',()=>{
  assert.ok(godoxCoverage.pagesReviewed>0);
  assert.ok(godoxCoverage.totalEntriesReviewed>=godoxReadingList.length);
  assert.equal(godoxCoverage.selected,godoxReadingList.length);
});
