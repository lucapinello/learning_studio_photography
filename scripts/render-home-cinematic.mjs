// Rebuild the homepage still with the workshop's own scene and software renderer.
// node scripts/render-home-cinematic.mjs (requires Python with Pillow).
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {loadStudyCharacter, renderStudyPixels} from './software-study.mjs';
import {workshopScenes} from '../dist/workshop-scenes.js';
import {createReferenceScene, presets} from '../dist/course.js';
import {applyCharacterPose, disposeCharacter} from '../dist/character-model.js';
import {createCpuScene} from '../dist/mesh-cpu-renderer.js';

const plan = workshopScenes.find(item => item.id === 'cinematic-portrait');
const state = createReferenceScene(presets.find(item => item.id === plan.presetId), plan);
state.view = plan.labView;
state.subject = {form:plan.labForm, pose:plan.labPose, hair:'sculpted', hairTone:'light'};
const character = await loadStudyCharacter(plan.labForm === 'feminine' ? 'female' : 'male');
applyCharacterPose(character, state.subject);

// Sample a landscape crop directly in the original 4:5 camera frame.
// This preserves the perspective, geometry and both light positions from lesson 57.
const preview = Boolean(process.env.PREVIEW);
const scale = preview ? 1 : 4;
const width = 324 * scale, height = 216 * scale;
const crop = {fullWidth:368 * scale, fullHeight:460 * scale, left:67 * scale, top:42 * scale};
// The lesson viewer shows this exact crop, with the rim switched on and off.
const keyOnly = process.argv.includes('--key-only');
if (keyOnly) state.lights.find(light => light.id === plan.revision.off).on = false;
const scene = createCpuScene(character.group, state, preview ? {samples:8} : {samples:48,extraShadowSamples:64});
const pixels = renderStudyPixels(scene, state, width, height, crop);
scene.dispose();
disposeCharacter(character);
const target = preview ? process.env.PREVIEW :
  fileURLToPath(new URL(keyOnly ? '../dist/assets/home/cinematic-key.webp' : '../dist/assets/home/cinematic-portrait.webp', import.meta.url));
const encode = "import sys;from PIL import Image;Image.frombytes('RGB',(int(sys.argv[1]),int(sys.argv[2])),sys.stdin.buffer.read()).save(sys.argv[3],quality=94,method=6)";
execFileSync('python3',['-c',encode,width,height,target],{input:pixels});
