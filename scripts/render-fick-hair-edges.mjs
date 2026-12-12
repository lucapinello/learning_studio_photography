// Run with Node.js, Python 3 and Pillow from the workshop checkout.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {applyCharacterPose, disposeCharacter} from '../dist/character-model.js';
import {createReferenceScene, presets} from '../dist/course.js';
import {fickLateStudies} from '../dist/fick-late-studies.js';
import {createCpuMesh, createCpuScene} from '../dist/mesh-cpu-renderer.js';
import {comparisonScene} from '../dist/study-state.js';
import {loadStudyCharacter, renderStudyPixels, refineEdges} from './software-study.mjs';

const lesson = fickLateStudies.find(item => item.id === 'opposite-color-hair-edges');
const preset = presets.find(item => item.id === lesson.presetId);
const setup = createReferenceScene(preset, lesson);
setup.view = lesson.labView;
setup.subject = {form: lesson.labForm, pose: lesson.labPose, hair: 'sculpted', hairTone: 'chestnut'};
const character = await loadStudyCharacter('female');
applyCharacterPose(character, setup.subject);
const mesh = createCpuMesh(character.group);

const frames = [
  comparisonScene(setup, 'without', 'B'),
  setup,
  comparisonScene(setup, 'without', 'C')
];
const encodeWebP = `
from PIL import Image
import sys
size = (int(sys.argv[1]), int(sys.argv[2]))
im = Image.frombytes('RGB', size, sys.stdin.buffer.read())
im.save(sys.argv[3], quality=94, method=6)
`;
try {
  for (const [index, frame] of frames.entries()) {
    const {src, width, height} = lesson.comparison.images[index];
    const output = new URL('../dist/' + src.substring(2), import.meta.url);
    const scene = createCpuScene(character.group, frame, {mesh, samples: 32});
    try {
      const pixels = renderStudyPixels(scene, frame, width, height);
      refineEdges(scene, frame, pixels, width, height);
      execFileSync('python3', ['-c', encodeWebP, String(width), String(height), fileURLToPath(output)], {input: pixels});
    } finally {
      scene.dispose();
    }
  }
} finally {
  mesh.dispose();
  disposeCharacter(character);
}
