// Node-side rendering for original workshop illustrations and quality studies.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { GLTFLoader } from '../dist/vendor/mesh-vendor.js';
import { prepareCharacter } from '../dist/character-model.js';
import { cpuDisplayChannel } from '../dist/mesh-cpu-renderer.js';
import { getCameraPose, makeCameraRay } from '../dist/camera.js';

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

export async function loadStudyCharacter(model = 'female') {
  const glb = readFileSync(new URL(`../dist/assets/characters/portrait-${model}.glb`, import.meta.url));
  const gltf = await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.length), '');
  return prepareCharacter(gltf);
}

export function renderStudyPixels(scene, setup, width, height, { fullWidth = width, fullHeight = height, left = 0, top = 0 } = {}) {
  const aspect = fullWidth / fullHeight;
  const camera = getCameraPose(setup, aspect);
  const pixels = Buffer.alloc(width * height * 3);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ray = makeCameraRay(camera, (left + x + 0.5) / fullWidth, (top + y + 0.5) / fullHeight, aspect);
      const radiance = scene.trace(ray.origin, ray.direction, camera.sensorHeight / camera.focalLength / fullHeight);
      const offset = (y * width + x) * 3;
      for (let channel = 0; channel < 3; channel++) pixels[offset + channel] = cpuDisplayChannel(radiance[channel]);
    }
  }
  return pixels;
}

// Recast four subpixel rays only where neighbouring centre samples disagree.
// Combine linear radiance before the display transform, including along hair cards.
export function refineEdges(world,state,pixels,width,height,{fullWidth=width,fullHeight=height,left=0,top=0}={}){
  const aspect=fullWidth/fullHeight,cam=getCameraPose(state,aspect),cone=cam.sensorHeight/cam.focalLength/fullHeight;
  const source=Buffer.from(pixels);
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const i=3*(y*width+x);
    if(![-3,3,-3*width,3*width].some(j=>Math.abs(source[i+1]-source[i+j+1])>20))continue;
    const mean=[0,0,0];
    for(const [u,v] of [[.125,.375],[.625,.125],[.875,.625],[.375,.875]]){
      const ray=makeCameraRay(cam,(x+u+left)/fullWidth,(y+v+top)/fullHeight,aspect);
      const radiance=world.trace(ray.origin,ray.direction,cone*.5);
      for(let c=0;c<3;c++)mean[c]+=radiance[c]/4;
    }
    for(let c=0;c<3;c++)pixels[i+c]=cpuDisplayChannel(mean[c]);
  }
}
