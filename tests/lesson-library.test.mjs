import test from 'node:test';
import assert from 'node:assert/strict';
import { comparisonFigure, mountLessonLibrary } from '../dist/lesson-library.js';

function libraryFixture() {
  const elements = new Map();
  return {
    querySelector(selector) {
      if (!elements.has(selector)) {
        const listeners = new Map();
        elements.set(selector, {
          value: '', checked: false,
          addEventListener(type, listener) { listeners.set(type, listener); },
          dispatch(type) { listeners.get(type)(); },
          focus() { this.focused = true; }
        });
      }
      return elements.get(selector);
    }
  };
}

test('catalogue filters combine without changing course order and recover after an empty search', () => {
  const lesson = { eyebrow: 'Lighting', duration: '15 min', sections: [{ heading: 'The key' }], summary: 'Watch the cheek.' };
  const lessons = [
    { ...lesson, id: 'posing-and-light', title: 'One light', lightCount: 1 },
    { ...lesson, id: 'b', title: 'First fill study', lightCount: 2, comparison: {} },
    { ...lesson, id: 'c', title: 'Another fill study', lightCount: 2, comparison: {} }
  ];
  const root = libraryFixture();
  mountLessonLibrary(root, lessons, { completed: () => false, escape: String });
  const search = root.querySelector('input[type=search]');
  const flashCount = root.querySelector('select');
  const illustrated = root.querySelector('input[type=checkbox]');
  const status = root.querySelector('[role=status]');
  const results = root.querySelector('.lesson-grid');

  search.value = 'posing';
  search.dispatch('input');
  assert.equal(status.textContent, '1 of 3 lessons');
  assert.match(results.innerHTML, /One light/);
  search.value = 'key FILL'; flashCount.value = '2'; illustrated.checked = true;
  search.dispatch('input');
  assert.equal(status.textContent, '2 of 3 lessons');
  assert.match(results.innerHTML, /First fill study[\s\S]*Another fill study/);
  flashCount.value = '1'; flashCount.dispatch('change');
  assert.match(status.textContent, /No matching lessons/);
  assert.equal(results.innerHTML, '');
  root.querySelector('button').dispatch('click');
  assert.equal(status.textContent, '3 of 3 lessons');
  assert.equal(search.focused, true);
  assert.equal(root.querySelector('button').hidden, true);
});

test('only inline study images load before opening the viewer, and print keeps every original frame', () => {
  const comparison = { title: 'Preview', caption: 'Read the diagram.', images: [
    { src: 'portrait.webp', label: 'Portrait', alt: 'Lit cheek', width: 400, height: 500 },
    { src: 'floor.svg', label: 'Floor', alt: 'Stationary softbox on the floor plan', width: 400, height: 290 }
  ] };
  const screen = comparisonFigure(comparison, String);
  assert.match(screen, /aria-haspopup="dialog">Compare at full size/);
  assert.equal((screen.match(/loading="lazy"/g) || []).length, 2);
  assert.doesNotMatch(screen.split('<dialog')[1], /<img[^>]+src=/);
  const printed = comparisonFigure(comparison, String, { print: true });
  assert.doesNotMatch(printed, /dialog|data-compare-/);
  assert.equal((printed.match(/loading="eager"/g) || []).length, 2);
  assert.match(printed, /alt="Stationary softbox on the floor plan" width="400" height="290"/);
});
