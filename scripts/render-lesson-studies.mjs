// Rebuild the illustrated lessons with the lab's software renderer.
// Run node scripts/render-lesson-studies.mjs from the project (Python + Pillow required).
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadStudyCharacter, renderStudyPixels } from './software-study.mjs';
import { applyCharacterPose, disposeCharacter } from '../dist/character-model.js';
import { createCpuScene } from '../dist/mesh-cpu-renderer.js';
import { createReferenceScene, lessons, presets } from '../dist/course.js';

const width = 400;
const height = 500;
const output = new URL('../dist/assets/lessons/', import.meta.url);
mkdirSync(output, { recursive: true });

const character = await loadStudyCharacter();

function renderFrame(filename, pose, keyChange, view = 'detail', preset = 'single-light', { openingLesson, crop, shutter } = {}) {
  const setup = createReferenceScene(presets.find(item => item.id === preset), lessons.find(item => item.id === openingLesson));
  setup.view = view;
  setup.subject = { form: 'feminine', pose, hair: 'sculpted', hairTone: 'chestnut' };
  Object.assign(setup.lights.find(light => light.id === 'A'), keyChange);
  if (shutter) setup.camera.shutter = shutter;
  applyCharacterPose(character, setup.subject);

  const scene = createCpuScene(character.group, setup, { samples: 16 });
  const pixels = renderStudyPixels(scene, setup, width, height, crop);
  scene.dispose();
  const encode = "import sys;from PIL import Image;Image.frombytes('RGB',(int(sys.argv[1]),int(sys.argv[2])),sys.stdin.buffer.read()).save(sys.argv[3],quality=90,method=6)";
  execFileSync('python3', ['-c', encode, String(width), String(height), fileURLToPath(new URL(filename, output))], { input: pixels });
  console.log(filename);
}

// Match the lab's Direction around subject slider, which preserves floor distance.
const referenceKey = presets.find(preset => preset.id === 'single-light').lights.find(light => light.id === 'A');
const keyDistance = Math.hypot(referenceKey.x, referenceKey.y);
const sideAngle = -75 * Math.PI / 180;
// Two identical 400 × 500 crops from the reference head-and-shoulders camera.
const clamshellCrop = { fullWidth: 800, fullHeight: 1000, left: 200, top: 70 };
const frames = [
  ['key-height-165.webp', 'neutral', {}],
  ['key-direction-minus75.webp', 'neutral', { x: keyDistance * Math.sin(sideAngle), y: -keyDistance * Math.cos(sideAngle) }],
  ['key-height-230.webp', 'neutral', { z: 2.30 }],
  ['cheek-minus45.webp', 'three-quarter', {}],
  ['cheek-plus45.webp', 'three-quarter', { x: 0.8 }],
  ['fill-off.webp', 'neutral', {}, 'portrait'],
  ['fill-on.webp', 'neutral', {}, 'portrait', 'soft-loop'],
  ['clamshell-upper.webp', 'neutral', {}, 'portrait', 'clamshell', { openingLesson: 'clamshell-beauty', crop: clamshellCrop }],
  ['clamshell-lower-fill.webp', 'neutral', {}, 'portrait', 'clamshell', { crop: clamshellCrop }],
  ['hair-accent-on.webp', 'neutral', {}, 'portrait', 'three-light'],
  ['background-flash-on.webp', 'neutral', {}, 'portrait', 'classic-four'],
  ['window-only-80.webp', 'neutral', {}, 'portrait', 'single-light', { openingLesson: 'window-flash-balance', shutter: 80 }],
  ['window-only-160.webp', 'neutral', {}, 'portrait', 'single-light', { openingLesson: 'window-flash-balance' }],
  ['window-flash-160.webp', 'neutral', { on: true }, 'portrait', 'single-light', { openingLesson: 'window-flash-balance' }],
  ['pose-front.webp', 'neutral', {}, 'body'],
  ['pose-profile.webp', 'side-profile', {}, 'body'],
  ['hand-temple.webp', 'hair-tuck', {}],
  ['softbox-113.webp', 'head-tilt', {}],
  ['softbox-225.webp', 'head-tilt', { x: -2.25 / Math.sqrt(2), y: -2.25 / Math.sqrt(2), z: 2.05, ev: 2 }]
];
const requested = new Set(process.argv.slice(2));
for (const frame of frames) {
  if (!requested.size || requested.has(frame[0])) renderFrame(...frame);
}
disposeCharacter(character);
