// Rebuild the illustrated lessons with the lab's software renderer.
// Run node scripts/render-lesson-studies.mjs from the project (Python + Pillow required).
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadStudyCharacter, renderStudyPixels, refineEdges } from './software-study.mjs';
import { applyCharacterPose, disposeCharacter } from '../dist/character-model.js';
import { createCpuScene } from '../dist/mesh-cpu-renderer.js';
import { createReferenceScene, lessons, presets } from '../dist/course.js';
import { aimForPose } from '../dist/pose-directions.js';
import { comparisonScene } from '../dist/study-state.js';
import { normalizeRoom, normalizeWindow } from '../dist/room.js';
import { editStudioCamera, resizeStudioRoom } from '../dist/studio-controls.js';

const width = 400;
const height = 500;
const output = new URL('../dist/assets/lessons/', import.meta.url);
mkdirSync(output, { recursive: true });

const characters = new Map();

async function renderFrame(filename, pose, keyChange, view = 'detail', preset = 'single-light', { openingLesson, form = 'feminine', hairTone = 'chestnut', crop, aperture, shutter, withWindow, samples = 16, extraShadowSamples=0, soloFillAngle, fillAngle = soloFillAngle, comparison, cameraEdits, roomEdits, lightChanges = [] } = {}) {
  const lesson = lessons.find(item => item.id === openingLesson);
  if (openingLesson && !lesson) throw new Error(`Unknown illustration lesson: ${openingLesson}`);
  if (!characters.has(form)) characters.set(form, await loadStudyCharacter(form === 'masculine' ? 'male' : 'female'));
  const character = characters.get(form);
  let setup = createReferenceScene(presets.find(item => item.id === preset), lesson);
  setup.view = view;
  setup.subject = { form, pose, hair: 'sculpted', hairTone };
  Object.assign(setup.lights.find(light => light.id === 'A'), keyChange);
  for (const { id, ...change } of lightChanges) Object.assign(setup.lights.find(light => light.id === id), change);
  // Match the first Add window action, before isolating the requested source.
  if (withWindow) setup.windows = [normalizeWindow({ id: 'W1', wall: 'left' }, normalizeRoom(setup.room))];
  if (shutter) setup.camera.shutter = shutter;
  if (aperture) setup.camera.aperture = aperture;
  if (fillAngle !== undefined) {
    const fill = setup.lights.find(light => light.id === 'B');
    const radius = Math.hypot(fill.x, fill.y);
    const radians = fillAngle * Math.PI / 180;
    fill.x = radius * Math.sin(radians);
    fill.y = -radius * Math.cos(radians);
    if (soloFillAngle !== undefined) setup = comparisonScene(setup, 'solo', 'B');
  }
  if (comparison) setup = comparisonScene(setup, comparison.mode, comparison.source);
  for (const [key, value] of Object.entries(cameraEdits || {})) setup = editStudioCamera(setup, key, value);
  if (roomEdits) setup = resizeStudioRoom(setup, roomEdits).scene;
  applyCharacterPose(character, setup.subject);

  const scene = createCpuScene(character.group, setup, { samples, extraShadowSamples });
  const pixels = renderStudyPixels(scene, setup, width, height, crop);
  if(openingLesson==='crossed-arm-view') refineEdges(scene, setup, pixels, width, height, crop);
  scene.dispose();
  const encode = "import sys;from PIL import Image;Image.frombytes('RGB',(int(sys.argv[1]),int(sys.argv[2])),sys.stdin.buffer.read()).save(sys.argv[3],quality=90,method=6)";
  execFileSync('python3', ['-c', encode, String(width), String(height), fileURLToPath(new URL(filename, output))], { input: pixels });
  console.log(filename);
}

// Match the lab's Direction around subject slider, which preserves floor distance.
const referenceKey = presets.find(preset => preset.id === 'single-light').lights.find(light => light.id === 'A');
const keyDistance = Math.hypot(referenceKey.x, referenceKey.y);
const farSoftbox = { x: -2.25 / Math.sqrt(2), y: -2.25 / Math.sqrt(2), z: 2.05 };
const sideAngle = -75 * Math.PI / 180;
// Three identical 400 × 500 crops from the reference head-and-shoulders camera.
const clamshellCrop = { fullWidth: 800, fullHeight: 1000, left: 200, top: 70 };
// Keep the collar, sleeve hems and waistband in the same upper-body crop.
const torsoCrop = { fullWidth: 900, fullHeight: 1125, left: 250, top: 310 };
// Move the key from −45° to +45° at its existing radius, then aim at Upper body.
const hipKey = { x: -referenceKey.x, target: [0, 0, .8] };
const hipStudy = { openingLesson: 'posing-and-light', samples: 32,
  crop: { fullWidth: 880, fullHeight: 1100, left: 350, top: 383 } };
// One crop keeps the crown, both elbows and the waistband in the three camera views.
const crossedArmStudy = { openingLesson: 'crossed-arm-view', samples: 32, extraShadowSamples: 64,
  crop: { fullWidth: 720, fullHeight: 900, left: 158, top: 88 } };
// Register the eyes, jaw and near shoulder in one head-and-shoulders crop.
const nearShoulderStudy = { openingLesson: 'release-near-shoulder', form: 'masculine', samples: 32,
  crop: { fullWidth: 600, fullHeight: 750, left: 74, top: 58 } };
// Retain both raised fingertips and the near eye from the detail camera.
const raisedHandStudy = { openingLesson: 'motion-duration', withWindow: true, shutter: 30, samples: 64,
  crop: { fullWidth: 880, fullHeight: 1100, left: 52, top: 214 } };
const rimSleeveCrop = { fullWidth: 1100, fullHeight: 1375, left: 600, top: 570 };
const fillDirectionCrop = { fullWidth: 800, fullHeight: 1000, left: 200, top: 225 };
const classicCrop = { fullWidth: 800, fullHeight: 1000, left: 200, top: 245 };
// Keep the crown, waist and separate elbow opening on the wall in both views.
const castShadowStudy = { openingLesson: 'place-cast-shadow',
  crop: { fullWidth: 480, fullHeight: 600, left: 80, top: 24 } };
// Register all three poses to the same hip-level crop of the oblique camera.
const leanStudy = { openingLesson: 'lean-from-hips', samples: 32,
  crop: { fullWidth: 576, fullHeight: 720, left: 84, top: 50 } };
// Keep both cheekbones, outer eyes and jaw at the same scale in all four frames.
const cheekBalanceStudy = { openingLesson: 'balance-both-cheeks', samples: 32,
  crop: { fullWidth: 576, fullHeight: 720, left: 88, top: 106 } };
const balancedB = [{ id: 'B', ev: 0.1 }];
const classicKey = presets.find(preset => preset.id === 'single-rembrandt').lights[0];
const classicRadius = Math.hypot(classicKey.x, classicKey.y);
const classicSide = -57 * Math.PI / 180;
// The two-view exercise rebuilds the same floor position at two heights.
const rebuildAngle = -60 * Math.PI / 180;
const rebuildFootprint = { x: 1.40 * Math.sin(rebuildAngle), y: -1.40 * Math.cos(rebuildAngle) };
// The direction, butterfly and split studies share the same fixed camera and
// ungridded source. Keep these crops registered for comparisons across lessons.
const patternCrop = { fullWidth: 600, fullHeight: 750, left: 100, top: 116 };
function patternFrame(angle, z = 1.65) {
  const theta = -angle * Math.PI / 180;
  const file = z === 1.65 ? `direction-${angle}.webp` : z === 1.85 ? 'butterfly-middle.webp' : 'butterfly-high.webp';
  return [file, 'neutral', {x: keyDistance * Math.sin(theta), y: -keyDistance * Math.cos(theta), z},
    'detail', 'single-light', {samples: 32, crop: patternCrop}];
}
// Quiz frames use a different sitter or wall mark from the teaching examples.
// Keep poses and camera fixed within each test, including the fill sequence.
const practice = { form: 'masculine', samples: 32, extraShadowSamples: 48 };
const frames = [
  ...[-3,-2,-1].map(ev => ['practice-fill-' + -ev + '.webp','neutral',{},'detail','soft-loop',
    {...practice,crop:patternCrop,lightChanges:[{id:'B',ev}]}]),
  ['practice-cross-shadow.webp','neutral',{},'detail','soft-loop',
    {...practice,openingLesson:'fill-shadow-direction',soloFillAngle:65,crop:fillDirectionCrop}],
  ['practice-lower-fill.webp','neutral',{},'portrait','clamshell',
    {...practice,crop:clamshellCrop,lightChanges:[{id:'B',on:true,ev:0}]}],
  ['practice-turned.webp','three-quarter',{x:.8},'detail','single-light',practice],
  ...['grid','snoot'].map(modifier => ['practice-pool-'+modifier+'.webp','neutral',{},'body','rembrandt',
    {...practice,openingLesson:'narrow-beams',lightChanges:[{id:'C',modifier,beam:modifier==='grid'?40:14,target:[.64,1.8,1.25]}]}]),
  ...[true,false].map(on => ['practice-crown-'+(on?'on':'off')+'.webp','neutral',{},'portrait','three-light',
    {...practice,openingLesson:'read-both-sides-of-an-edge',crop:{fullWidth:870,fullHeight:1088,left:235,top:75},lightChanges:[{id:'D',on}]}]),

  ['fill-oblique-solo.webp', 'neutral', {}, 'detail', 'soft-loop', { openingLesson: 'fill-shadow-direction', soloFillAngle: 30, crop: fillDirectionCrop }],
  ...[65, 30, 0].map(fillAngle => [`fill-both-${fillAngle}.webp`, 'neutral', {}, 'detail', 'soft-loop',
    { openingLesson: 'fill-shadow-direction', fillAngle, crop: fillDirectionCrop, samples: 24, extraShadowSamples: 32 }]),
  ['window-flash-80.webp', 'neutral', {on: true}, 'portrait', 'single-light', {openingLesson:'window-flash-balance', shutter:80}],
  ['low-key-crown.webp', 'neutral', {}, 'portrait', 'low-key', { samples:32, lightChanges:[{id:'D',target:[.04,.02,1.49]}] }],
  ...[0, 30, 60, 75, 90].map(angle => patternFrame(angle)), patternFrame(0, 1.85), patternFrame(0, 2.05),
  ['key-height-195.webp', 'neutral', {z:1.95},'detail','single-light',{samples:32,extraShadowSamples:32}],
  ['clamshell-strong.webp', 'neutral', {}, 'portrait', 'clamshell',
    {crop:clamshellCrop,samples:32,extraShadowSamples:32,lightChanges:[{id:'B',on:true,ev:-.5}]}],
  // Unlabelled transfer questions use a second sitter and a camera-right key.
  ...[0, 30, 55, 75, 90].map(angle => {
    const theta = angle * Math.PI / 180;
    return [`practice-right-${angle}.webp`, 'neutral', {x:keyDistance*Math.sin(theta),y:-keyDistance*Math.cos(theta),z:1.65},
      'detail','single-light',{form:'masculine',crop:patternCrop,samples:24,extraShadowSamples:32}];
  }),
  ...[120, 180, 240, 300].map(cm => {
    const offset = -cm / 100 / Math.SQRT2;
    return [`falloff-mark-${cm}.webp`, 'neutral', {x: offset, y: offset, z: 1.25, ev: cm >= 240 ? 2 : 0},
      'detail', 'single-light', {samples: 24}];
  }),
  ['key-height-165.webp', 'neutral', {}],
  ['exposure-f8-zero.webp', 'neutral', {}, 'detail', 'single-light', { openingLesson: 'exposure-control', aperture: 8 }],
  ['exposure-f8-plus-one.webp', 'neutral', { ev: 1 }, 'detail', 'single-light', { openingLesson: 'exposure-control', aperture: 8 }],
  ['key-direction-minus75.webp', 'neutral', { x: keyDistance * Math.sin(sideAngle), y: -keyDistance * Math.cos(sideAngle) }],
  ['key-height-230.webp', 'neutral', { z: 2.30 }],
  ['cheek-minus45.webp', 'three-quarter', {}],
  ['hip-lean-reference.webp', 'neutral', {}, 'body', 'single-light', leanStudy],
  ['hip-lean-forward.webp', 'forward-lean', {}, 'body', 'single-light', leanStudy],
  ['hip-lean-chin-down.webp', 'chin-down', {}, 'body', 'single-light', leanStudy],
  ['hip-arm-neutral.webp', 'neutral', hipKey, 'body', 'single-light', hipStudy],
  ['hip-arm-bent.webp', 'hand-hip', hipKey, 'body', 'single-light', hipStudy],
  ['crossed-arm-left.webp', 'arms-crossed', {}, 'body', 'single-light', crossedArmStudy],
  ['crossed-arm-centre.webp', 'arms-crossed', {}, 'body', 'single-light', { ...crossedArmStudy, cameraEdits: { azimuth: 0 } }],
  ['crossed-arm-right.webp', 'arms-crossed', {}, 'body', 'single-light', { ...crossedArmStudy, cameraEdits: { azimuth: 32 } }],
  ['near-shoulder-lifted.webp', 'shoulder-lift', {}, 'portrait', 'single-light', nearShoulderStudy],
  ['near-shoulder-relaxed.webp', 'neutral', {}, 'portrait', 'single-light', nearShoulderStudy],
  ['face-turn-female.webp', 'three-quarter-turn-back', {}, 'detail', 'single-light', { openingLesson: 'posing-and-light' }],
  ['face-turn-male-start.webp', 'three-quarter', {}, 'detail', 'single-light', { openingLesson: 'posing-and-light', form: 'masculine' }],
  ['face-turn-male.webp', 'three-quarter-turn-back', {}, 'detail', 'single-light', { openingLesson: 'posing-and-light', form: 'masculine' }],
  ['cheek-plus45.webp', 'three-quarter', { x: 0.8 }],
  ['classic-loop-45.webp', 'neutral', {}, 'detail', 'single-rembrandt', { openingLesson: 'classic-shaping', crop: classicCrop, samples: 32 }],
  ['classic-triangle-57.webp', 'neutral', { x: classicRadius * Math.sin(classicSide), y: -classicRadius * Math.cos(classicSide) }, 'detail', 'single-rembrandt', { openingLesson: 'classic-shaping', crop: classicCrop, samples: 32 }],
  ['fill-off.webp', 'neutral', {}, 'portrait'],
  ['feather-aim-plus120.webp', 'neutral', { target: [1.20, 0, 1.25] }, 'portrait', 'single-light', { openingLesson: 'feathering' }],
  ['feather-aim-minus120.webp', 'neutral', { target: [-1.20, 0, 1.25] }, 'portrait', 'single-light', { openingLesson: 'feathering' }],
  ['fill-on.webp', 'neutral', {}, 'portrait', 'soft-loop'],
  ['cheek-balance-a-only.webp', 'neutral', {}, 'detail', 'soft-loop', { ...cheekBalanceStudy, comparison: { mode: 'solo', source: 'A' } }],
  ['cheek-balance-b-only.webp', 'neutral', {}, 'detail', 'soft-loop', { ...cheekBalanceStudy, lightChanges: balancedB, comparison: { mode: 'solo', source: 'B' } }],
  ['cheek-balance-weak-b.webp', 'neutral', {}, 'detail', 'soft-loop', cheekBalanceStudy],
  ['cheek-balance-matched-b.webp', 'neutral', {}, 'detail', 'soft-loop', { ...cheekBalanceStudy, lightChanges: balancedB }],
  ['fill-side-solo.webp', 'neutral', {}, 'detail', 'soft-loop', { openingLesson: 'fill-shadow-direction', soloFillAngle: 65, crop: fillDirectionCrop }],
  ['fill-front-solo.webp', 'neutral', {}, 'detail', 'soft-loop', { openingLesson: 'fill-shadow-direction', soloFillAngle: 0, crop: fillDirectionCrop }],
  ...[false,true].map(fill=>[
    'catchlight-'+(fill?'pair':'upper')+'.webp','neutral',{},'detail','clamshell',
    {openingLesson:'clamshell-beauty',hairTone:'light',lightChanges:[{id:'B',on:fill}],
      crop:{fullWidth:1904,fullHeight:2380,left:572,top:920},samples:16,extraShadowSamples:32}
  ]),
  ['clamshell-upper.webp', 'neutral', {}, 'portrait', 'clamshell', { openingLesson: 'clamshell-beauty', crop: clamshellCrop }],
  ['clamshell-lower-fill.webp', 'neutral', {}, 'portrait', 'clamshell', { crop: clamshellCrop }],
  ['hair-accent-on.webp', 'neutral', {}, 'portrait', 'three-light'],
  ['rim-sleeve-without-d.webp', 'neutral', {}, 'portrait', 'three-light', { openingLesson: 'rim-flare-test', crop: rimSleeveCrop, comparison: { mode: 'without', source: 'D' }, samples: 32 }],
  ['rim-sleeve-with-d.webp', 'neutral', {}, 'portrait', 'three-light', { openingLesson: 'rim-flare-test', crop: rimSleeveCrop, samples: 32 }],
  ['background-flash-on.webp', 'neutral', {}, 'portrait', 'classic-four'],
  ['gel-without-b.webp', 'neutral', {}, 'portrait', 'color-four', { comparison: { mode: 'without', source: 'B' } }],
  ['gel-b-only.webp', 'neutral', {}, 'portrait', 'color-four', { comparison: { mode: 'solo', source: 'B' } }],
  ['gel-full.webp', 'neutral', {}, 'portrait', 'color-four'],
  ['high-key-face-only.webp', 'neutral', {}, 'portrait', 'high-key', { openingLesson: 'high-key' }],
  ['low-key-hair.webp', 'neutral', {}, 'portrait', 'low-key', { samples: 32 }],
  ['high-key-one-wall-light.webp', 'neutral', {}, 'portrait', 'high-key', { comparison: { mode: 'without', source: 'D' } }],
  ['high-key-two-wall-lights.webp', 'neutral', {}, 'portrait', 'high-key'],
  ['low-key-wall-180.webp', 'neutral', {}, 'portrait', 'low-key', { openingLesson: 'low-key', samples: 32 }],
  ['low-key-wall-070.webp', 'neutral', {}, 'portrait', 'low-key', { openingLesson: 'low-key', roomEdits: { backdropY: 0.70 }, samples: 32 }],
  ['wall-grid.webp', 'neutral', {}, 'body', 'rembrandt', { openingLesson: 'narrow-beams' }],
  ['wall-snoot.webp', 'neutral', {}, 'body', 'rembrandt', { openingLesson: 'narrow-beams', lightChanges: [{ id: 'C', modifier: 'snoot', beam: 14, size: 0.08 }] }],
  ['window-only-80.webp', 'neutral', {}, 'portrait', 'single-light', { openingLesson: 'window-flash-balance', shutter: 80 }],
  ['window-only-160.webp', 'neutral', {}, 'portrait', 'single-light', { openingLesson: 'window-flash-balance' }],
  ['window-flash-160.webp', 'neutral', { on: true }, 'portrait', 'single-light', { openingLesson: 'window-flash-balance' }],
  ['torso-front.webp', 'neutral', {}, 'body', 'single-light', { openingLesson: 'face-body-contours', crop: torsoCrop, samples: 64 }],
  ['torso-side.webp', 'neutral', { x: keyDistance * Math.sin(sideAngle), y: -keyDistance * Math.cos(sideAngle) }, 'body', 'single-light', { openingLesson: 'face-body-contours', crop: torsoCrop, samples: 64 }],
  ...['feminine','masculine'].flatMap(form=>['seated','seated-turn','seated-lean','seated-elbow','seated-relaxed'].map(pose=>[
    `${pose}-${form}.webp`,pose,aimForPose([{z:1.39,target:[0,0,1.25]}],'neutral',pose)[0],'body','single-light',
    {openingLesson:'posing-and-light',form,hairTone:form==='feminine'?'light':'chestnut',samples:16,extraShadowSamples:48}
  ])),
  ['pose-front.webp', 'neutral', {}, 'body'],
  ['pose-profile.webp', 'side-profile', {}, 'body'],
  ['camera-near-85.webp', 'three-quarter', {}, 'detail', 'single-light', { openingLesson: 'camera-perspective', samples: 64 }],
  ['camera-far-85.webp', 'three-quarter', {}, 'detail', 'single-light', { openingLesson: 'camera-perspective', cameraEdits: { distance: 2.10 }, samples: 64 }],
  ['camera-far-170.webp', 'three-quarter', {}, 'detail', 'single-light', { openingLesson: 'camera-perspective', cameraEdits: { distance: 2.10, focalLength: 170 }, samples: 64 }],
  ['cast-shadow-camera-minus15.webp', 'hand-hip', {}, 'body', 'single-light', castShadowStudy],
  ['cast-shadow-camera-plus10.webp', 'hand-hip', {}, 'body', 'single-light', { ...castShadowStudy, cameraEdits: { azimuth: 10 } }],
  ['rebuild-180.webp', 'neutral', { ...rebuildFootprint, z: 1.80 }, 'detail', 'single-light', { samples: 64 }],
  ['rebuild-150.webp', 'neutral', { ...rebuildFootprint, z: 1.50 }, 'detail', 'single-light', { samples: 64 }],
  ['stationary-hand-window.webp', 'hair-tuck', {}, 'detail', 'single-light', { ...raisedHandStudy, comparison: { mode: 'without', source: 'A' } }],
  ['stationary-hand-flash.webp', 'hair-tuck', {}, 'detail', 'single-light', { ...raisedHandStudy, comparison: { mode: 'solo', source: 'A' } }],
  ['hand-down.webp', 'neutral', {}, 'detail', 'single-light', { samples: 64 }],
  ['hand-temple.webp', 'hair-tuck', {}, 'detail', 'single-light', { samples: 64 }],
  ['softbox-113.webp', 'head-tilt', {}],
  ['softbox-225-wall-match.webp', 'head-tilt', { ...farSoftbox, ev: 0.9 }],
  ['softbox-225.webp', 'head-tilt', { ...farSoftbox, ev: 2 }]
];
const requested = new Set(process.argv.slice(2));
for (const frame of frames) {
  if (!requested.size || requested.has(frame[0])) await renderFrame(...frame);
}
for (const character of characters.values()) disposeCharacter(character);
