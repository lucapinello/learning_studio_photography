// Run with optional challenge numbers, e.g. node scripts/render-challenges.mjs 1 2
import {mkdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {loadStudyCharacter,renderStudyPixels} from './software-study.mjs';
import {applyCharacterPose,disposeCharacter} from '../dist/character-model.js';
import {createCpuScene} from '../dist/mesh-cpu-renderer.js';
import {challenges,challengeScene} from '../dist/challenges.js';
const output=new URL('../dist/assets/challenges/',import.meta.url);
mkdirSync(output,{recursive:true});
const numbers=process.argv.slice(2).map(Number),models=new Map();
for(const challenge of challenges){
  if(numbers.length&&!numbers.includes(Number(challenge.id)))continue;
  const model=challenge.male?'male':'female';
  if(!models.has(model))models.set(model,await loadStudyCharacter(model));
  const character=models.get(model),setup=challengeScene(challenge);
  applyCharacterPose(character,setup.subject);
  const scene=createCpuScene(character.group,setup,{samples:16});
  const pixels=renderStudyPixels(scene,setup,320,400);
  scene.dispose();
  const encode="import sys;from PIL import Image;Image.frombytes('RGB',(320,400),sys.stdin.buffer.read()).save(sys.argv[1],quality=92,method=6)";
  execFileSync('python3',['-c',encode,fileURLToPath(new URL(challenge.id+'.webp',output))],{input:pixels});
  console.log(challenge.id);
}
for(const character of models.values())disposeCharacter(character);
