import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from '../dist/course.js';
import {handoutReferences} from '../dist/print-readings.js';

test('focused handouts retain primary references and add edition-specific book locators', () => {
  const lesson = lessons.find(item => item.id === 'front-diffuser-test');
  const original = structuredClone(lesson.references);
  const references = handoutReferences(lesson);
  assert.deepEqual(references.map(ref => ref.url), original.map(ref => ref.url));
  assert.deepEqual(references[0].pages, ['PDF viewer pp. 171–174 · chapter 3, fig. 3.10 · front panel p. 173']);
  assert.deepEqual(lesson.references, original);
  const grey = handoutReferences(lessons.find(item => item.id === 'posing-and-light')).find(ref => ref.url.endsWith('#page=114'));
  assert.deepEqual(grey.pages, ['Printed pp. 112–116 · PDF pages 114–118']);
});
