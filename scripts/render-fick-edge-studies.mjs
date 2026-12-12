// Render the two crops from the lesson launch using the app’s software renderer.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { applyCharacterPose, disposeCharacter } from '../dist/character-model.js';
import { createReferenceScene, presets } from '../dist/course.js';
import { fickEarlyStudies } from '../dist/fick-early-studies.js';
import { createCpuScene } from '../dist/mesh-cpu-renderer.js';
import { loadStudyCharacter, renderStudyPixels, refineEdges } from './software-study.mjs';

const lesson = fickEarlyStudies.find(study => study.id === 'read-both-sides-of-an-edge');
const setup = createReferenceScene(presets.find(preset => preset.id === lesson.presetId), lesson);
setup.view = lesson.labView;
setup.subject = { form: lesson.labForm, pose: lesson.labPose, hair: 'sculpted', hairTone: 'chestnut' };
const character = await loadStudyCharacter('female');
applyCharacterPose(character, setup.subject);
const rear = setup.lights.find(light => light.id === lesson.labFocus);
const crop = { fullWidth: 720, fullHeight: 900, left: 160, top: 32 };
const encode = "import sys;from PIL import Image;Image.frombytes('RGB',(400,500),sys.stdin.buffer.read()).save(sys.argv[1],quality=92,method=6)";
for (const [index, target] of [rear.target, [0.04, 0.02, 1.37]].entries()) {
  rear.target = target;
  const scene = createCpuScene(character.group, setup, { samples: 32 });
  const pixels = renderStudyPixels(scene, setup, 400, 500, crop);
  refineEdges(scene, setup, pixels, 400, 500, crop);
  scene.dispose();
  const destination = new URL('../dist/' + lesson.comparison.images[index].src, import.meta.url);
  execFileSync('python3', ['-c', encode, fileURLToPath(destination)], { input: pixels });
}
disposeCharacter(character);
