// From the repository root, run node scripts/render-softbox-crops.mjs.
// Identical sensor crop and exposure on every frame. Encode losslessly to
// preserve small differences between the 60, 65 and 80 cm shadow transitions.
import {execFileSync} from 'node:child_process';
import {applyCharacterPose,disposeCharacter} from '../dist/character-model.js';
import {lessons,presets,createReferenceScene} from '../dist/course.js';
import {createCpuScene} from '../dist/mesh-cpu-renderer.js';
import {loadStudyCharacter,renderStudyPixels} from './software-study.mjs';

const lesson=lessons.find(l=>l.id==='relative-size');
const preset=presets.find(p=>p.id===lesson.presetId);
const crop={fullWidth:800,fullHeight:1000,left:200,top:365};
for(const model of ['female','male']){
  const character=await loadStudyCharacter(model);
  const scene=createReferenceScene(preset,lesson);
  scene.view=lesson.labView;
  scene.subject={form:model==='female'?'feminine':'masculine',pose:'neutral',hair:'sculpted',hairTone:'chestnut'};
  applyCharacterPose(character,scene.subject);
  for(const diameter of [60,65,80]){
    scene.lights.find(l=>l.id==='A').size=diameter/100;
    const cpu=createCpuScene(character.group,scene,{samples:64,extraShadowSamples:64});
    const pixels=renderStudyPixels(cpu,scene,400,300,crop);
    cpu.dispose();
    const path=`dist/assets/lessons/softbox-${model}-${diameter}.webp`;
    execFileSync('convert',['-size','400x300','-depth','8','rgb:-','-define','webp:lossless=true',path],{input:pixels});
    console.log(path);
  }
  disposeCharacter(character);
}
