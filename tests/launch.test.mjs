import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessons} from '../dist/course.js';
import {homeIntro} from '../dist/home.js';
import {comparisonFigure} from '../dist/lesson-library.js';
import {allowBackgroundModel} from '../dist/studio-loading.js';
import {previewFilterStrength,installPreviewFilter} from '../dist/mesh-renderer.js';

const read = path => readFileSync(new URL('../dist/'+path, import.meta.url));

test('link previews use an absolute, local JPEG and the two app entry points match the release',()=>{
  const html=read('index.html').toString();
  const release=JSON.parse(readFileSync(new URL('../package.json',import.meta.url))).version;
  for(const name of ['app.js','styles.css'])assert.ok(html.includes('./'+name+'?v='+release));
  const url=html.match(/property="og:image" content="([^"]+)"/)[1];
  const base='https://lucapinello.github.io/learning_studio_photography/';
  assert.ok(url.startsWith(base));
  assert.ok(html.includes('name="twitter:image" content="'+url+'"'));
  assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
  const jpeg=read(url.slice(base.length));
  assert.equal(jpeg.readUInt16BE(0),0xffd8);
  const sof=jpeg.indexOf(Buffer.from([0xff,0xc0]));
  assert.ok(sof>0);
  assert.deepEqual([jpeg.readUInt16BE(sof+7),jpeg.readUInt16BE(sof+5)],[1200,630]);
  for(const file of ['favicon.svg','apple-touch-icon.png']){
    assert.ok(html.includes('href="./'+file+'"'));
    assert.ok(read(file).length);
  }
});

test('lesson 01 keeps a baseline before changing direction and lesson 02 offers three equipment paths',()=>{
  const [first,second]=lessons;
  assert.match(first.exercise.steps[0],/Keep frame/);
  assert.match(first.exercise.steps[1],/−75°/);
  assert.match(first.exercise.steps[2],/Replace frame 2/);
  assert.equal(second.labShortcut,'ev');
  assert.match(second.exercise.steps[0],/No flash.*Relative output/);
  assert.match(second.exercise.steps[1],/One flash.*1\/8.*1\/16/);
  assert.match(second.exercise.steps[2],/Optional two-flash/);
  assert.equal(second.exercise.fieldRecord.rows.length,4);
});

test('the cinematic lesson uses the homepage model and crop while retaining the ear comparison',()=>{
  const lesson=lessons[56],c=lesson.comparison;
  assert.equal(lesson.labForm,'feminine');
  assert.equal(lesson.labPose,'three-quarter-turn-back');
  assert.equal(lesson.revision.off,'B');
  assert.ok(homeIntro('',false,lessons.length).includes('src="'+c.focus.wide[0]+'"'));
  assert.equal(c.focus.wide.length,c.images.length);
  assert.notDeepEqual(read(c.focus.wide[0]),read(c.focus.wide[1]));
  const html=comparisonFigure(c,String);
  assert.match(html,/data-compare-focus/);
  assert.match(html,/data-compare-wide/);
  assert.doesNotMatch(comparisonFigure(c,String,{print:true}),/data-compare-wide/);
});

test('small screens and metered or low-throughput connections defer 3D downloads',()=>{
  assert.equal(allowBackgroundModel(undefined,true),false);
  assert.equal(allowBackgroundModel({type:'cellular',effectiveType:'4g'}),false);
  assert.equal(allowBackgroundModel({downlink:3,effectiveType:'4g'}),false);
  assert.equal(allowBackgroundModel({downlink:10,effectiveType:'4g'}),true);
});

test('GPU preview smoothing fades out by 64 samples and tolerates an unknown composite',()=>{
  assert.ok(previewFilterStrength(16)>previewFilterStrength(32));
  assert.ok(previewFilterStrength(32)>0);
  assert.equal(previewFilterStrength(64),0);
  assert.equal(previewFilterStrength(512),0);
  const material={fragmentShader:'unrelated'};
  assert.equal(installPreviewFilter(material),null);
  assert.deepEqual(material,{fragmentShader:'unrelated'});
});
