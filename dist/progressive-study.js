import {referenceLight} from './kit.js?v=0.7.47';
import {presets} from './course.js?v=0.7.47';
import {normalizeRoom} from './room.js';

const steps={
  'two-light-fill':{slot:'B',addition:'fill',presetId:'soft-loop',required:['A']},
  'third-light':{slot:'D',addition:'accent',presetId:'three-light',required:['A','B']},
  'four-light-separation':{slot:'C',addition:'background light',presetId:'classic-four',required:['A','B','D']}
};
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

/** A progressive lesson adds one cause to a known active-light baseline. It
 * never switches off another source to manufacture that baseline. */
export function progressiveLessonPlan(scene,lessonId,{kit}={}){
  const step=steps[lessonId];if(!step)return null;
  const plan={...step,required:[...step.required],lessonId,available:false,reason:''};
  const lights=Array.isArray(scene?.lights)?scene.lights:[];
  const slots=[...step.required,step.slot];
  if(slots.some(id=>lights.filter(light=>light.id===id).length!==1))return {...plan,reason:'Open a complete A–D lab setup before adding this source.'};
  const active=lights.filter(light=>light.on!==false).map(light=>light.id).sort();
  if(active.length!==step.required.length||active.some((id,index)=>id!==[...step.required].sort()[index])){
    return {...plan,reason:`Start with only ${step.required.join(' + ')} on, then add source ${step.slot}. You can also load the lesson reference.`};
  }
  if(kit?.useCustom){
    const missing=slots.filter(slot=>!kit.lights?.some(light=>light.id===kit.assignments?.[slot]));
    if(missing.length)return {...plan,reason:`Assign ${missing.join(', ')} in Your kit before adding this source.`};
  }
  return {...plan,available:true};
}

/** Apply the lesson's added source to a copy of the current full setup. Camera,
 * subject, atmosphere and every other source retain their exact values. */
export function addProgressiveLessonSource(scene,lessonId,options={}){
  const plan=progressiveLessonPlan(scene,lessonId,options);
  if(!plan?.available)return {...plan,available:false,scene:null};
  const reference=presets.find(preset=>preset.id===plan.presetId).lights.find(light=>light.id===plan.slot);
  const room=normalizeRoom(scene.room),next=structuredClone(scene),light=structuredClone(referenceLight(reference,options.kit));
  light.on=true;
  light.x=clamp(light.x,-room.width/2+.1,room.width/2-.1);
  light.y=clamp(light.y,room.backdropY-room.depth+.1,room.backdropY-.1);
  light.z=clamp(light.z,.15,room.height-.1);
  light.target=[clamp(light.target[0],-room.width/2,room.width/2),
    plan.slot==='C'?room.backdropY:clamp(light.target[1],room.backdropY-room.depth,room.backdropY),
    clamp(light.target[2],0,room.height)];
  next.lights=next.lights.map(existing=>existing.id===plan.slot?light:existing);
  return {...plan,scene:next};
}
