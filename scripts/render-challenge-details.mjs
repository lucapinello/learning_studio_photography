// Generate only the registered region at full resolution. No interpolation of
// the 320 px portrait, and no extra network request until Detail is opened.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {loadStudyCharacter,renderStudyPixels} from './software-study.mjs';
import {applyCharacterPose,disposeCharacter} from '../dist/character-model.js';
import {createCpuScene} from '../dist/mesh-cpu-renderer.js';
import {challenges,challengeScene} from '../dist/challenges.js';
import {detailStudy} from '../dist/challenge-details.js';

const width=352,height=440,picks=process.argv.slice(2).map(Number);
const models=new Map();
for(const c of challenges){
  if(picks.length&&!picks.includes(Number(c.id)))continue;
  const form=c.male?'male':'female';
  if(!models.has(form))models.set(form,await loadStudyCharacter(form));
  const character=models.get(form),setup=challengeScene(c);
  applyCharacterPose(character,setup.subject);
  const scene=createCpuScene(character.group,setup,{samples:20});
  const {x,y,scale}=detailStudy(c.id);
  const fullWidth=width*scale,fullHeight=height*scale;
  const pixels=renderStudyPixels(scene,setup,width,height,{
    fullWidth,fullHeight,left:fullWidth*x/100-width/2,top:fullHeight*y/100-height/2
  });
  scene.dispose();
  const file=fileURLToPath(new URL('../dist/assets/challenges/'+c.id+'-detail.webp',import.meta.url));
  execFileSync('python3',['-c',"from PIL import Image;import sys;Image.frombytes('RGB',(int(sys.argv[1]),int(sys.argv[2])),sys.stdin.buffer.read()).save(sys.argv[3],quality=95,method=6)",width,height,file],{input:pixels});
  console.log(c.id);
}
for(const model of models.values())disposeCharacter(model);
