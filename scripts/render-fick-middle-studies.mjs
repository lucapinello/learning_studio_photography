// Render both one-light references and the two edits of the same color pixels.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createReferenceScene, presets} from '../dist/course.js';
import {fickMiddleLessons} from '../dist/fick-middle-studies.js';
import {applyCharacterPose, disposeCharacter} from '../dist/character-model.js';
import {createCpuMesh, createCpuScene} from '../dist/mesh-cpu-renderer.js';
import {loadStudyCharacter, renderStudyPixels} from './software-study.mjs';

const saveFrames = `
from PIL import Image
from pathlib import Path
import sys
folder = Path(sys.argv[1])
original = Image.frombytes('RGB', (400, 500), sys.stdin.buffer.read())
if sys.argv[2] == 'two-passive-returns':
    original.save(folder / 'fick-cards-baseline.webp', lossless=True, method=6)
else:
    original.save(folder / 'fick-mono-color.webp', lossless=True, method=6)
    for name, weights in [('red', (.80, .15, .05)), ('blue', (.05, .15, .80))]:
        gray = original.convert('L', weights + (0,))
        gray.save(folder / ('fick-mono-' + name + '.webp'), lossless=True, method=6)
`;
const outputDir = fileURLToPath(new URL('../dist/assets/lessons/', import.meta.url));
const subject = {form: 'feminine', pose: 'neutral', hair: 'sculpted', hairTone: 'chestnut'};
const character = await loadStudyCharacter('female');
applyCharacterPose(character, subject);
const mesh = createCpuMesh(character.group);
try {
  for (const lesson of fickMiddleLessons) {
    const preset = presets.find(item => item.id === lesson.presetId);
    const state = createReferenceScene(preset, lesson);
    state.subject = subject;
    state.view = lesson.labView;
    const renderer = createCpuScene(character.group, state, {mesh, samples: 32});
    try {
      const pixels = renderStudyPixels(renderer, state, 400, 500);
      execFileSync('python3', ['-c', saveFrames, outputDir, lesson.id], {input: pixels});
    } finally {
      renderer.dispose();
    }
  }
} finally {
  mesh.dispose();
  disposeCharacter(character);
}
