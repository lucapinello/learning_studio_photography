// Run node scripts/render-landing-portrait.mjs with Python and Pillow available.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createReferenceScene, lessons, presets } from '../dist/course.js';
import { normalizePreviewPreferences } from '../dist/preview-preferences.js';
import { applyCharacterPose, disposeCharacter } from '../dist/character-model.js';
import { createCpuScene } from '../dist/mesh-cpu-renderer.js';
import { loadStudyCharacter, renderStudyPixels } from './software-study.mjs';

const lesson = lessons.find(item => item.id === 'first-observation');
const setup = createReferenceScene(presets.find(item => item.id === lesson.presetId), lesson);
setup.view = lesson.labView;
setup.subject = { ...normalizePreviewPreferences().subject, pose: lesson.labPose };
const character = await loadStudyCharacter('female');
applyCharacterPose(character, setup.subject);
const world = createCpuScene(character.group, setup, { samples: 64 });

const width = 640, height = 520, supersample = 2;
const pixels = renderStudyPixels(world, setup, width * supersample, height * supersample);
world.dispose();
disposeCharacter(character);
const output = fileURLToPath(new URL('../dist/assets/one-light-female.webp', import.meta.url));
const encode = [
  'import sys',
  'from PIL import Image',
  'width, height, scale = map(int, sys.argv[1:4])',
  "frame = Image.frombytes('RGB', (width * scale, height * scale), sys.stdin.buffer.read())",
  'frame.resize((width, height), Image.Resampling.LANCZOS).save(sys.argv[4], quality=88, method=6)'
].join('\n');
execFileSync('python3', ['-c', encode, String(width), String(height), String(supersample), output], { input: pixels });
