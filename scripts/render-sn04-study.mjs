// Run with Node.js, Python 3 and Pillow from the workshop checkout.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {applyCharacterPose, disposeCharacter} from '../dist/character-model.js';
import {createReferenceScene, presets} from '../dist/course.js';
import {sn04Study as lesson} from '../dist/sn04-study.js';
import {createCpuMesh, createCpuScene} from '../dist/mesh-cpu-renderer.js';
import {loadStudyCharacter, renderStudyPixels} from './software-study.mjs';

const preset = presets.find(item => item.id === lesson.presetId);
const setup = createReferenceScene(preset, lesson);
setup.view = lesson.labView;
setup.subject = {form: lesson.labForm, pose: lesson.labPose, hair: 'sculpted', hairTone: 'chestnut'};
const character = await loadStudyCharacter('female');
applyCharacterPose(character, setup.subject);
const mesh = createCpuMesh(character.group);

// At 180 degrees, Distance on floor is the positive y coordinate.
// Preserve the off-axis wall target while moving the flash toward the sitter.
const farther = structuredClone(setup);
farther.lights.find(light => light.id === 'A').y = 0.60;
const matched = structuredClone(farther);
matched.lights.find(light => light.id === 'A').ev = 0.2;
const frames = [setup, farther, matched];
// Sample the spot centre, a patch reached only by the wider beam, and the lit cheek.
// These landmarks are fractions of the reference portrait, before WebP compression.
const measurements = [];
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
      const sample = (u, v) => pixels[3 * (Math.floor(v * height) * width + Math.floor(u * width)) + 1];
      measurements.push({centre: sample(0.805, 0.396), edge: sample(0.69, 0.396), cheek: sample(0.43, 0.315)});
      execFileSync('python3', ['-c', encodeWebP, String(width), String(height), fileURLToPath(output)], {input: pixels});
    } finally {
      scene.dispose();
    }
  }
  const [first, second, third] = measurements;
  assert.ok(first.centre - second.centre > 25 && Math.abs(first.centre - third.centre) < 5);
  assert.ok(second.edge - first.edge > 20 && third.edge > second.edge);
  assert.ok(measurements.every(frame => Math.abs(frame.cheek - first.cheek) <= 1));
  console.table(measurements);
} finally {
  mesh.dispose();
  disposeCharacter(character);
}
