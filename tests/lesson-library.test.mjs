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
    { ...lesson, id: 'b', title: 'First fill study', lightCount: 2, comparison: { images: [{ label: 'With fill' }] } },
    { ...lesson, id: 'c', title: 'Another fill study', lightCount: 2, comparison: { images: [{ label: 'Fill alone' }] } }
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

test('illustrated-only search includes labeled section comparisons and captioned standalone figures', () => {
  const root = libraryFixture();
  const subjects = [
    { id: 'turn', title: 'Turn', sections: [{ heading: 'Direction', comparison: { title: 'Fixed shoulders', images: [{ label: 'Three-quarter, face turned back' }] } }] },
    { id: 'chin', title: 'Chin', sections: [{ heading: 'Position', illustration: { src: 'chin.webp', caption: 'Slight chin lift', alt: 'Neck above the collar' } }] },
    { id: 'ordinary', title: 'Ordinary', sections: [{ heading: 'Text only' }] }
  ];
  mountLessonLibrary(root, subjects.map(s => ({ ...s, lightCount: 1 })), { completed: () => false, escape: String });
  const search = root.querySelector('input[type=search]');
  const illustrated = root.querySelector('input[type=checkbox]');
  const results = root.querySelector('.lesson-grid');
  illustrated.checked = true;
  illustrated.dispatch('change');
  assert.equal(root.querySelector('[role=status]').textContent, '2 of 3 lessons');
  assert.equal((results.innerHTML.match(/ · Illustrated/g) || []).length, 2);
  for (const [query, id] of [['Three-quarter, face turned back', 'turn'], ['fixed shoulders', 'turn'], ['slight chin lift', 'chin'], ['collar', 'chin']]) {
    search.value = query;
    search.dispatch('input');
    assert.equal(root.querySelector('[role=status]').textContent, '1 of 3 lessons');
    assert.ok(results.innerHTML.includes('#lesson/' + id));
  }
  root.querySelector('button').dispatch('click');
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

test('equipment searches match the lesson instructions across spelling and unit variants', async () => {
  const { lessons } = await import('../dist/course.js');
  const root = libraryFixture();
  mountLessonLibrary(root, lessons, { completed: () => false, escape: String });
  const search = root.querySelector('input[type=search]');
  const results = query => {
    search.value = query;
    search.dispatch('input');
    return root.querySelector('.lesson-grid').innerHTML;
  };
  assert.match(results('sn04'), /#lesson\/sn04-spot-size/);
  for (const spelling of ['SN-04', 'SN 04', 'SN‑04']) assert.equal(results(spelling), results('sn04'));
  assert.match(results('Lapgood 80cm'), /#lesson\/relative-size/);
  assert.equal(results('Lapgood 80 cm'), results('Lapgood 80cm'));
  assert.match(results('S65T Lapgood'), /#lesson\/balance-both-cheeks/);
  root.querySelector('button').dispatch('click');
});

test('numbers and new tab links follow course order through completion, text and number filters',async()=>{
  const {lessons}=await import('../dist/course.js');
  const root=libraryFixture();
  mountLessonLibrary(root,lessons,{completed:()=>true,escape:String});
  const results=root.querySelector('.lesson-grid');
  const search=root.querySelector('input[type=search]');
  const cards=results.innerHTML.split('<article class="lesson-card">').slice(1);
  assert.equal(cards.length,lessons.length);
  cards.forEach((card,i)=>{
    assert.ok(card.includes('Lesson </span>'+String(i+1).padStart(2,'0')+'</span>'));
    assert.ok(card.includes('href="#lesson/'+lessons[i].id+'"'));
    assert.ok(card.includes('href="#lab/'+lessons[i].id+'" target="_blank" rel="noopener"'));
    assert.match(card,/Completed ✓/);
  });
  for(const query of ['#39','Lesson 39','high key']){
    search.value=query;search.dispatch('input');
    assert.match(results.innerHTML,/Lesson <\/span>39<\/span>/);
    assert.match(results.innerHTML,/href="#lab\/high-key"/);
  }
  root.querySelector('button').dispatch('click');
});

test('classic pattern searches accept flash counts and hyphenated lighting names',async()=>{
  const {lessons}=await import('../dist/course.js');
  const root=libraryFixture();
  mountLessonLibrary(root,lessons,{completed:()=>false,escape:String});
  const search=root.querySelector('input[type=search]');
  for (const [term, id, count] of [['1 light split','split-lighting',1],['2 lights clamshell','clamshell-beauty',2],['3 light three point','third-light',3],['4 flashes background','four-light-separation',4]]) {
    search.value=term;search.dispatch('input');
    const markup=root.querySelector('.lesson-grid').innerHTML;
    assert.ok(markup.includes('href="#lesson/'+id+'"'),term);
    for(const match of markup.matchAll(/href="#lesson\/([^"]+)"/g)){
      assert.equal(lessons.find(l=>l.id===match[1]).lightCount,count);
    }
  }
  root.querySelector('button').dispatch('click');
});

test('search finds an explanation while the catalogue still displays the short summary', () => {
  const root = libraryFixture();
  const example = { id: 'pattern', title: 'Study a portrait', eyebrow: 'One light', lightCount: 1,
    introduction: 'Find the triangle below the eye.', summary: 'Move the key.', sections: [] };
  mountLessonLibrary(root, [example], {completed: () => false, escape: String});
  const search = root.querySelector('input[type=search]');
  search.value = 'triangle';
  search.dispatch('input');
  const html = root.querySelector('.lesson-grid').innerHTML;
  assert.ok(html.includes(example.summary));
  assert.ok(!html.includes(example.introduction));
  root.querySelector('button').dispatch('click');
});

test('a named pattern ranks above incidental matches and keeps its course number',()=>{
  const root=libraryFixture();
  const lessons=['Follow a shadow','Low key portrait'].map((title,index)=>({
    id:index?'low-key':'first',title,summary:'low output key',sections:[],lightCount:1
  }));
  mountLessonLibrary(root,lessons,{completed:()=>false,escape:String});
  const search=root.querySelector('input[type=search]');
  search.value='low key';
  search.dispatch('input');
  const html=root.querySelector('.lesson-grid').innerHTML;
  assert.ok(html.indexOf('Low key portrait')<html.indexOf('Follow a shadow'));
  assert.match(html,/02<\/span>/);
  search.value='';
  search.dispatch('input');
});
