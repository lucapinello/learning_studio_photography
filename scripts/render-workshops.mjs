// node scripts/render-workshops.mjs [54 55 ...]   (requires Pillow)
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {loadStudyCharacter,renderStudyPixels} from './software-study.mjs';
import {workshopScenes} from '../dist/workshop-scenes.js';
import {createReferenceScene,presets} from '../dist/course.js';
import {applyCharacterPose,disposeCharacter} from '../dist/character-model.js';
import {getCameraPose,makeCameraRay} from '../dist/camera.js';
import {createCpuScene,cpuDisplayChannel} from '../dist/mesh-cpu-renderer.js';
// Recast four subpixel rays only where neighbouring centre samples disagree.
// Combine linear radiance before the display transform, including along hair cards.
function refineEdges(world,state,pixels,width,height){
  const aspect=width/height,cam=getCameraPose(state,aspect),cone=cam.sensorHeight/cam.focalLength/height;
  const source=Buffer.from(pixels);
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const i=3*(y*width+x);
    if(![-3,3,-3*width,3*width].some(j=>Math.abs(source[i+1]-source[i+j+1])>20))continue;
    const mean=[0,0,0];
    for(const [u,v] of [[.125,.375],[.625,.125],[.875,.625],[.375,.875]]){
      const ray=makeCameraRay(cam,(x+u)/width,(y+v)/height,aspect);
      const radiance=world.trace(ray.origin,ray.direction,cone*.5);
      for(let c=0;c<3;c++)mean[c]+=radiance[c]/4;
    }
    for(let c=0;c<3;c++)pixels[i+c]=cpuDisplayChannel(mean[c]);
  }
}
const preview=Boolean(process.env.PREVIEW);
const width=preview?144:400, height=width*5/4;
const picks=process.argv.slice(2).map(Number);
const models=new Map();
for(const [index,plan] of workshopScenes.entries()){
  if(picks.length&&!picks.includes(index+54))continue;
  const variants=plan.id==='corporate-headshot'?['reference','test','second']:['reference','test'];
  for(const variant of variants){
    const form=variant==='second'?'feminine':plan.labForm;
    if(!models.has(form))models.set(form,await loadStudyCharacter(form==='feminine'?'female':'male'));
    const model=models.get(form);
    const state=createReferenceScene(presets.find(p=>p.id===plan.presetId),plan);
    state.view=plan.labView;
    state.subject={form,pose:plan.labPose,hair:'sculpted',hairTone:form==='feminine'&&variant!=='second'?'light':'chestnut'};
    if(variant==='test'){
      const change=plan.revision;
      const light=state.lights.find(l=>l.id===plan.labFocus);
      if(change.off)light.on=false;
      if(change.pose)state.subject.pose=change.pose;
      if(change.shutter)state.camera.shutter=change.shutter;
      if(change.ev!==undefined)light.ev=change.ev;
      if(change.angle!==undefined){
        const radius=Math.hypot(light.x,light.y),a=change.angle*Math.PI/180;
        light.x=Math.sin(a)*radius;light.y=-Math.cos(a)*radius;
      }
    }
    applyCharacterPose(model,state.subject);
    const world=createCpuScene(model.group,state,preview?{samples:5}:{samples:24,extraShadowSamples:40});
    const pixels=renderStudyPixels(world,state,width,height);
    if(!preview)refineEdges(world,state,pixels,width,height);
    world.dispose();
    if(plan.monochrome){
      for(let i=0;i<pixels.length;i+=3){
        const grey=Math.round(.299*pixels[i]+.587*pixels[i+1]+.114*pixels[i+2]);
        pixels[i]=pixels[i+1]=pixels[i+2]=grey;
      }
    }
    const file=preview?process.env.PREVIEW+'/'+(index+54)+'-'+variant+'.webp':
      fileURLToPath(new URL('../dist/assets/lessons/'+plan.id+'-'+variant+'.webp',import.meta.url));
    execFileSync('python3',['-c',"from PIL import Image;import sys;Image.frombytes('RGB',(int(sys.argv[1]),int(sys.argv[2])),sys.stdin.buffer.read()).save(sys.argv[3],quality=94,method=6)",width,height,file],{input:pixels});
    console.log(index+54,variant);
  }
}
for(const model of models.values())disposeCharacter(model);
