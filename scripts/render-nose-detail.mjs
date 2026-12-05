// A fixed sensor crop for the matched light-size comparison. Increase
// shadow sampling to resolve the small gradient change above the lip.
import {execFileSync} from 'node:child_process';
import {applyCharacterPose,disposeCharacter} from '../dist/character-model.js';
import {lessons,presets,createReferenceScene} from '../dist/course.js';
import {createCpuMesh,createCpuScene} from '../dist/mesh-cpu-renderer.js';
import {loadStudyCharacter,renderStudyPixels} from './software-study.mjs';
const lesson=lessons.find(l=>l.id==='relative-size');
const scene=createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
scene.view=lesson.labView;
scene.subject={form:'feminine',pose:'neutral',hair:'sculpted',hairTone:'chestnut'};
const character=await loadStudyCharacter();
applyCharacterPose(character,scene.subject);
const mesh=createCpuMesh(character.group);
try{
  for(const diameter of [60,80,65]){
    scene.lights.find(l=>l.id==='A').size=diameter/100;
    const cpu=createCpuScene(character.group,scene,{mesh,samples:64,extraShadowSamples:128});
    const pixels=renderStudyPixels(cpu,scene,320,192,{fullWidth:1600,fullHeight:2000,left:672,top:1090});
    cpu.dispose();
    execFileSync('convert',['-size','320x192','-depth','8','rgb:-','-define','webp:lossless=true',
      'dist/assets/lessons/nose-edge-'+diameter+'.webp'],{input:pixels});
    console.log(diameter);
  }
}finally{mesh.dispose();disposeCharacter(character);}
