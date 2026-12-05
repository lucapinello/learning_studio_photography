// Integrate an articulated wrist over a 1/30 s exposure in linear light.
// This is a teaching model, not a measured speedlight pulse or a lab preset.
import {execFileSync} from 'node:child_process';
import {THREE} from '../dist/vendor/mesh-vendor.js';
import {loadStudyCharacter} from './software-study.mjs';
import {applyCharacterPose,disposeCharacter} from '../dist/character-model.js';
import {createCpuScene,cpuDisplayChannel} from '../dist/mesh-cpu-renderer.js';
import {getCameraPose,makeCameraRay} from '../dist/camera.js';
import {lessons,presets,createReferenceScene} from '../dist/course.js';
import {comparisonScene} from '../dist/study-state.js';
import {normalizeRoom,normalizeWindow} from '../dist/room.js';

const lesson=lessons.find(l=>l.id==='motion-duration');
const scene=createReferenceScene(presets.find(p=>p.id===lesson.presetId),lesson);
scene.windows=[normalizeWindow({id:'W1',wall:'left'},normalizeRoom(scene.room))];
scene.camera.shutter=30;
scene.view='detail';
scene.subject={form:'feminine',pose:'hair-tuck',hair:'sculpted',hairTone:'chestnut'};
const model=await loadStudyCharacter('female');
applyCharacterPose(model,scene.subject);
const wrist=model.source.getObjectByName('hand_r');
const rotation=node=>node.getWorldQuaternion(new THREE.Quaternion());
const rest=rotation(wrist),inverse=rotation(wrist.parent).invert();
const width=320,height=400,count=84,aspect=width/height;
const camera=getCameraPose(scene,aspect), cone=camera.sensorHeight/camera.focalLength/880;
const windowLight=new Float32Array(width*height*3),flash=new Float32Array(windowLight.length);
function sample(angle,mode,out,weight){
  const turn=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),angle);
  wrist.quaternion.copy(inverse).multiply(turn).multiply(rest);
  model.group.updateMatrixWorld(true);
  const setup=comparisonScene(scene,mode,'A');
  const world=createCpuScene(model.group,setup,{samples:mode==='solo'?32:5});
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const ray=makeCameraRay(camera,(42+x+.5)/704,(171+y+.5)/880,aspect);
    const rgb=world.trace(ray.origin,ray.direction,cone);
    for(let c=0;c<3;c++)out[(y*width+x)*3+c]+=weight*rgb[c];
  }
  world.dispose();
}
try{
  // Model the short flash at the start, followed by a 14-degree wrist turn.
  sample(0,'solo',flash,1);
  for(let i=0;i<count;i++){
    sample(.245*(i+.5)/count,'without',windowLight,1/count);
    console.log(i+1,'of',count);
  }
  for(const [name,factor] of [['window',0],['combined',1]]){
    const pixels=Buffer.from(windowLight.map((v,i)=>cpuDisplayChannel(v+factor*flash[i])));
    execFileSync('convert',['-size',width+'x'+height,'-depth','8','rgb:-','-quality','95',
      'dist/assets/lessons/moving-hand-'+name+'.webp'],{input:pixels});
  }
}finally{disposeCharacter(model);}
