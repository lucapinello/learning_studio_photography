// Run from the workshop checkout with Node.js, Python 3, Pillow and DejaVu Sans installed.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {applyCharacterPose, disposeCharacter} from '../dist/character-model.js';
import {createReferenceScene, lessons, presets} from '../dist/course.js';
import {createCpuMesh, createCpuScene} from '../dist/mesh-cpu-renderer.js';
import {loadStudyCharacter, renderStudyPixels} from './software-study.mjs';

const width = 400;
const height = 500;
const lesson = lessons.find(item => item.id === 'creative-capstone');
const preset = presets.find(item => item.id === lesson.presetId);
const setup = createReferenceScene(preset, lesson);
setup.view = 'portrait';
setup.subject = {form: 'feminine', pose: 'neutral', hair: 'sculpted', hairTone: 'chestnut'};

const character = await loadStudyCharacter('female');
applyCharacterPose(character, setup.subject);
const mesh = createCpuMesh(character.group);

const addCoverLine = `
from PIL import Image, ImageDraw, ImageFont
import sys
w, h = int(sys.argv[1]), int(sys.argv[2])
im = Image.frombytes("RGB", (w, h), sys.stdin.buffer.read())
font = ImageFont.truetype("DejaVuSansCondensed-Bold.ttf", round(w * .045))
ImageDraw.Draw(im).text((round(w * .04), round(h * .354)), "STILL HERE", fill="white", font=font)
im.save(sys.argv[3], quality=92, method=6)
`;

try {
  for (const [suffix, horizontalAim] of [['centre', 0], ['right', 1]]) {
    const state = structuredClone(setup);
    state.lights.find(light => light.id === 'D').target[0] = horizontalAim;
    const scene = createCpuScene(character.group, state, {mesh, samples: 32});
    try {
      const pixels = renderStudyPixels(scene, state, width, height);
      const output = new URL('../dist/assets/lessons/editorial-cover-' + suffix + '.webp', import.meta.url);
      execFileSync('python3', ['-c', addCoverLine, String(width), String(height), fileURLToPath(output)], {input: pixels});
    } finally {
      scene.dispose();
    }
  }
} finally {
  mesh.dispose();
  disposeCharacter(character);
}
