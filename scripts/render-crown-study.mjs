// Run from the repository root with Node, Python/Pillow and ImageMagick.
import {execFileSync} from 'node:child_process';
import {applyCharacterPose,disposeCharacter} from '../dist/character-model.js';
import {lessons,presets,createReferenceScene} from '../dist/course.js';
import {createCpuMesh,createCpuScene} from '../dist/mesh-cpu-renderer.js';
import {comparisonScene} from '../dist/study-state.js';
import {loadStudyCharacter,renderStudyPixels} from './software-study.mjs';

function reference(id){
  const l=lessons.find(l=>l.id===id);
  const scene=createReferenceScene(presets.find(p=>p.id===l.presetId),l);
  scene.view=l.labView;
  scene.subject={form:l.labForm,pose:l.labPose,hair:'sculpted',hairTone:'chestnut'};
  return scene;
}
const three=reference('third-light');
const four=reference('four-light-separation');
const side=reference('read-both-sides-of-an-edge');
side.lights.find(l=>l.id==='D').target=[.04,.02,1.37];
const character=await loadStudyCharacter('female');
applyCharacterPose(character,three.subject);
const mesh=createCpuMesh(character.group);
const crop={fullWidth:1200,fullHeight:1500,left:400,top:125};
const frames=[
  ['hair-accent-on',three],
  ['background-flash-on',four],
  ['crown-spill',comparisonScene(side,'solo','D'),crop],
  ['crown-isolated',comparisonScene(three,'solo','D'),crop],
  ['crown-without',comparisonScene(three,'without','D'),crop],
  ['crown-combined',three,crop]
];
try{
  for(const [name,state,region] of frames){
    const cpu=createCpuScene(character.group,state,{mesh,samples:16,extraShadowSamples:32});
    try{
      const pixels=renderStudyPixels(cpu,state,400,500,region);
      execFileSync('convert',['-size','400x500','-depth','8','rgb:-','-quality','95',
        'dist/assets/lessons/'+name+'.webp'],{input:pixels});
      console.log(name);
    }finally{cpu.dispose();}
  }
}finally{mesh.dispose();disposeCharacter(character);}
