// Rebuild the illustrated lessons with the lab's software renderer.
// Run node scripts/render-lesson-studies.mjs from the project (Python + Pillow required).
import { readFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GLTFLoader } from '../dist/vendor/mesh-vendor.js';
import { prepareCharacter, applyCharacterPose, disposeCharacter } from '../dist/character-model.js';
import { createCpuScene, cpuDisplayChannel } from '../dist/mesh-cpu-renderer.js';
import { getCameraPose, makeCameraRay } from '../dist/camera.js';
import { presets } from '../dist/course.js';

const width = 400;
const height = 500;
const output = new URL('../dist/assets/lessons/', import.meta.url);
mkdirSync(output, { recursive: true });

globalThis.self = globalThis;
globalThis.createImageBitmap = async blob => {
  const decode = [
    'import io, struct, sys',
    'from PIL import Image',
    "im = Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGBA')",
    "sys.stdout.buffer.write(struct.pack('<II', *im.size) + im.tobytes())"
  ].join('\n');
  const raw = execFileSync('python3', ['-c', decode], {
    input: Buffer.from(await blob.arrayBuffer()), maxBuffer: 64 * 1024 * 1024
  });
  return { width: raw.readUInt32LE(0), height: raw.readUInt32LE(4), data: new Uint8Array(raw.subarray(8)) };
};

const glb = readFileSync(new URL('../dist/assets/characters/portrait-female.glb', import.meta.url));
const gltf = await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.length), '');
const character = prepareCharacter(gltf);

function renderFrame(filename, pose, keyChange, view = 'detail', preset = 'single-light') {
  const setup = structuredClone(presets.find(item => item.id === preset));
  setup.view = view;
  setup.subject = { form: 'feminine', pose, hair: 'sculpted', hairTone: 'chestnut' };
  Object.assign(setup.lights.find(light => light.id === 'A'), keyChange);
  applyCharacterPose(character, setup.subject);

  const aspect = width / height;
  const camera = getCameraPose(setup, aspect);
  const scene = createCpuScene(character.group, setup, { samples: 16 });
  const pixels = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ray = makeCameraRay(camera, (x + 0.5) / width, (y + 0.5) / height, aspect);
      const radiance = scene.trace(ray.origin, ray.direction, camera.sensorHeight / camera.focalLength / height);
      const offset = (y * width + x) * 3;
      for (let channel = 0; channel < 3; channel++) pixels[offset + channel] = cpuDisplayChannel(radiance[channel]);
    }
  }
  scene.dispose();
  const encode = "import sys;from PIL import Image;Image.frombytes('RGB',(int(sys.argv[1]),int(sys.argv[2])),sys.stdin.buffer.read()).save(sys.argv[3],quality=90,method=6)";
  execFileSync('python3', ['-c', encode, String(width), String(height), fileURLToPath(new URL(filename, output))], { input: pixels });
  console.log(filename);
}

const frames = [
  ['key-height-165.webp', 'neutral', {}],
  ['key-height-230.webp', 'neutral', { z: 2.30 }],
  ['cheek-minus45.webp', 'three-quarter', {}],
  ['cheek-plus45.webp', 'three-quarter', { x: 0.8 }],
  ['fill-off.webp', 'neutral', {}, 'portrait'],
  ['fill-on.webp', 'neutral', {}, 'portrait', 'soft-loop'],
  ['pose-front.webp', 'neutral', {}, 'body'],
  ['pose-profile.webp', 'side-profile', {}, 'body'],
  ['softbox-113.webp', 'head-tilt', {}],
  ['softbox-225.webp', 'head-tilt', { x: -2.25 / Math.sqrt(2), y: -2.25 / Math.sqrt(2), z: 2.05, ev: 2 }]
];
const requested = new Set(process.argv.slice(2));
for (const frame of frames) {
  if (!requested.size || requested.has(frame[0])) renderFrame(...frame);
}
disposeCharacter(character);
