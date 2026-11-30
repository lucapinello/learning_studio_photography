// Run from the project with Node and Python/Pillow. An optional directory receives PPMs.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { applyCharacterPose, disposeCharacter } from '../dist/character-model.js';
import { createCpuMesh, createCpuScene } from '../dist/mesh-cpu-renderer.js';
import { softwareRenderPasses } from '../dist/render-quality.js';
import { loadStudyCharacter, renderStudyPixels } from './software-study.mjs';

const output = process.argv[2];
if (output) mkdirSync(output, { recursive: true });
const state = {
  subject: { form: 'feminine', pose: 'neutral', hairTone: 'chestnut' }, view: 'detail',
  ambient: 0, background: .18, backdrop: { style: 'solid', tint: '#ffffff' },
  room: { width: 4.4, depth: 5, height: 2.8, backdropY: 1.8 }, windows: [],
  camera: { iso: 100, aperture: 5.6, shutter: 160 },
  lights: [{ id: 'key', on: true, modifier: 'softbox', size: .8, x: -.9, y: -1.1, z: 1.7,
    target: [0, 0, 1.25], ev: 0, gel: '#ffffff' }]
};
const character = await loadStudyCharacter();
applyCharacterPose(character, state.subject);
const mesh = createCpuMesh(character.group);
const passes = softwareRenderPasses({ preset: 'balanced' }, .8);
const first = passes[0], final = passes.at(-1);
function render(name, { width, height, samples, extraShadowSamples }) {
  const start = performance.now();
  const scene = createCpuScene(character.group, state, { mesh, samples, extraShadowSamples });
  const pixels = renderStudyPixels(scene, state, width, height);
  const elapsed = performance.now() - start;
  console.log(name, `${width}×${height}`, Math.round(elapsed), 'ms');
  if (output) writeFileSync(join(output, name + '.ppm'), Buffer.concat([
    Buffer.from(`P6\n${width} ${height}\n255\n`), pixels
  ]));
  return pixels;
}
function compare(pixels, reference, xStart, yStart, xEnd, yEnd) {
  let abs = 0, squared = 0;
  for (let y = yStart; y < yEnd; y++) {
    for (let x = xStart; x < xEnd; x++) {
      const i = (y * final.width + x) * 3;
      for (let c = 0; c < 3; c++) {
        const delta = pixels[i + c] - reference[i + c];
        abs += Math.abs(delta);
        squared += delta * delta;
      }
    }
  }
  const count = (xEnd - xStart) * (yEnd - yStart) * 3;
  return { mae: abs / count, rmse: Math.sqrt(squared / count) };
}
render('first', first);
const fixed = render('fixed', { ...final, extraShadowSamples: 0 });
const selective = render('selective', final);
const reference = render('reference', { ...final, samples: 64, extraShadowSamples: 0 });
for (const [variant, pixels] of [['fixed', fixed], ['selective', selective]]) {
  console.log(variant, 'chin/neck crop', compare(pixels, reference, 59, 336, 355, 480));
  console.log(variant, 'full frame', compare(pixels, reference, 0, 0, final.width, final.height));
}
mesh.dispose();
disposeCharacter(character);
