import {equipment} from './equipment.js?v=0.7.54';

export const KIT_SLOTS = ['A','B','C','D'];
export const KIT_LIMITS = {lights:24,bytes:100000,name:100,type:100,output:240,notes:1200};
const own = (value,key) => Object.prototype.hasOwnProperty.call(value,key);
const record = value => value!==null && typeof value==='object' && !Array.isArray(value);

/** An editable copy of the example kit. Ownership is never inferred for visitors. */
export function defaultKit(){
  return {version:1,useCustom:false,
    lights:equipment.map(e=>({id:e.id,name:e.name,type:e.type,output:e.output,notes:e.control})),
    assignments:Object.fromEntries(KIT_SLOTS.map((slot,i)=>[slot,equipment[i]?.id||'']))};
}

function boundedText(value,key,required=false){
  if(value===undefined && !required)return '';
  if(typeof value!=='string')throw new TypeError(`The light ${key} must be text.`);
  const text=value.trim();
  if(required&&!text)throw new TypeError('Give each light a name.');
  if(text.length>KIT_LIMITS[key])throw new TypeError(`The light ${key} is too long.`);
  return text;
}

/**
 * Throws on an invalid inventory; discards unknown fields. Missing, stale, or
 * repeated assignments become empty. The first A–D assignment wins, so one
 * physical light never appears in two active slots after importing a kit.
 */
export function normalizeKit(input){
  if(!record(input)||input.version!==1||typeof input.useCustom!=='boolean'||!Array.isArray(input.lights))
    throw new TypeError('This is not a supported equipment kit.');
  if(input.lights.length>KIT_LIMITS.lights)throw new TypeError(`Keep at most ${KIT_LIMITS.lights} lights in the inventory.`);
  if(input.assignments!==undefined&&!record(input.assignments))throw new TypeError('The kit assignments must be an object.');
  const ids=new Set();
  const lights=input.lights.map(light=>{
    if(!record(light)||typeof light.id!=='string'||!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(light.id)||ids.has(light.id))
      throw new TypeError('Every inventory light needs a unique, valid identifier.');
    ids.add(light.id);
    return {id:light.id,name:boundedText(light.name,'name',true),type:boundedText(light.type,'type'),
      output:boundedText(light.output,'output'),notes:boundedText(light.notes,'notes')};
  });
  const assignments={},used=new Set(),source=input.assignments||{};
  for(const slot of KIT_SLOTS){
    const id=own(source,slot)&&typeof source[slot]==='string'?source[slot]:'';
    assignments[slot]=ids.has(id)&&!used.has(id)?id:'';
    if(assignments[slot])used.add(id);
  }
  const kit={version:1,useCustom:input.useCustom,lights,assignments};
  if(input.modifiers!==undefined)kit.modifiers=normalizeModifiers(input.modifiers);
  return kit;
}

/** Return a presentation scene. Always retain the original scene for editing. */
export function applyKitToScene(scene,input){
  const kit=normalizeKit(input);
  if(!kit.useCustom)return {...scene,lights:scene.lights.map(light=>({...light}))};
  const byId=new Map(kit.lights.map(light=>[light.id,light]));
  return {...scene,kitMode:'custom',lights:scene.lights.map(light=>{
    const item=byId.get(kit.assignments[light.id]);
    return {...light,unit:item?`custom:${item.id}`:'custom:unassigned',name:item?.name||'No light assigned',
      on:item?light.on:false,kitMissing:!item,kitLightId:item?.id||'',kitType:item?.type||'',
      kitOutput:item?.output||'',kitNotes:item?.notes||''};
  })};
}

export function serializeKit(input){
  return JSON.stringify({format:'learning-studio-photography-kit',version:1,kit:normalizeKit(input)},null,2);
}

export function parseKitJSON(text){
  if(typeof text!=='string'||new TextEncoder().encode(text).length>KIT_LIMITS.bytes)
    throw new TypeError('The kit file is too large.');
  let value;
  try{value=JSON.parse(text);}catch{throw new TypeError('The kit file is not valid JSON.');}
  if(!record(value)||value.format!=='learning-studio-photography-kit'||value.version!==1)
    throw new TypeError('Choose a kit exported from Learning Studio Photography.');
  return normalizeKit(value.kit);
}


// Optional in v1, so kits without modifier preferences keep their original settings.
export function normalizeModifiers(value={}){
  if(!record(value))throw new TypeError('Check your modifier settings.');
  const mods={};
  for(const slot of ['box65','box80']){
    const box=value[slot]===undefined?{}:value[slot];
    if(!record(box))throw new TypeError('Check your softbox details.');
    const cm=box.cm===undefined?Number(slot.slice(3)):Number(box.cm);
    if(!Number.isInteger(cm)||cm<10||cm>240)throw new TypeError('Use whole centimetres from 10 to 240 for each softbox.');
    mods[slot]={name:boundedText(box.name,'name'),cm};
  }
  mods.spot=boundedText(value.spot,'name');
  mods.accent=boundedText(value.accent,'name');
  return mods;
}

export function starterKit(count){
  if(!Number.isInteger(count)||count<0||count>4)throw new RangeError('Choose zero to four lights.');
  const lights=KIT_SLOTS.slice(0,count).map((id,i)=>({id:'light-'+(i+1),name:'My light '+(i+1)}));
  return normalizeKit({version:1,useCustom:true,lights,assignments:Object.fromEntries(lights.map((l,i)=>[KIT_SLOTS[i],l.id]))});
}

// Apply only to a new recipe or newly added light. Manual edits and restored scenes
// already contain physical diameters, even when the two substitutions cross over.
export function referenceLight(light,kit){
  if(!kit?.useCustom||!kit.modifiers||light.modifier!=='softbox')return light;
  const box=light.size===.65?kit.modifiers.box65:light.size===.80?kit.modifiers.box80:null;
  return box?{...light,size:box.cm/100}:light;
}

export function kitModifierName(light,kit){
  if(!kit?.useCustom)return '';
  const mods=kit.modifiers;
  if(light.modifier==='snoot')return (light.id==='A'?mods?.spot:mods?.accent)||'Snoot';
  if(light.modifier!=='softbox')return light.modifier==='grid'?'Grid':'Bare';
  const cm=Math.round(light.size*100);
  const matches=[mods?.box65,mods?.box80].filter(b=>b?.cm===cm);
  const box=matches.length===1?matches[0]:null;
  return (box?.name||'Softbox')+' · '+cm+' cm';
}

export function sizeExercise(kit){
  if(!kit?.useCustom||!kit.modifiers)return '';
  const {box65:a,box80:b}=kit.modifiers;
  if(a.cm===b.cm)return `Your diffuser is ${a.cm} cm. Use one on A and halve its distance along the same line to make it appear larger. Match cheek brightness again. The drawings compare two different sizes.`;
  const label=box=>`${box.name||'Softbox'} · ${box.cm} cm`;
  return `Select A. Keep the starting frame. Switch from ${label(a)} to ${label(b)} at the same distance and keep the second frame. To match the angle in the room, multiply the first diffuser-to-face distance by ${b.cm}/${a.cm}. Enter the diameters in metres (${a.cm/100} and ${b.cm/100}). The illustrations use the workshop sizes.`;
}

// Suggest moving an idle flash only. A reference never silently changes the kit.
export function assignmentAdvice(lights,kit){
  if(!kit?.useCustom)return '';
  const roles=lights.map(light=>light.id);
  const missing=roles.filter(id=>!kit.assignments[id]);
  if(!missing.length)return '';
  const spare=KIT_SLOTS.filter(id=>!roles.includes(id)&&kit.assignments[id]);
  if(spare.length>=missing.length){
    const moves=missing.map((to,i)=>spare[i]+' to '+to).join(' and ');
    return `This study uses ${roles.join(' + ')}. In Your kit, move the light from ${moves} and save. Check the mount before moving the modifier.`;
  }
  return `Unassigned sources stay off. For the full reference, assign ${missing.join(' and ')} or turn off “Use my kit” and save. Your inventory stays available.`;
}

export function exerciseInstructions(lesson,kit){
  if(lesson.id!=='relative-size'||!kit.useCustom||!kit.modifiers)return lesson.exercise.steps;
  const {box65:a,box80:b}=kit.modifiers;
  const steps=[sizeExercise(kit)];
  if(a.cm===b.cm){
    steps.push('Try the same diffuser at 1.20 m and 0.60 m from the cheek. Keep Direction fixed. Set Floor distance and Light centre height together, first 1.13 m and 1.65 m, then 0.57 m and 1.45 m. Lower the output until the lit cheek matches. Compare the nose shadow.');
  }else{
    const smaller=Math.min(a.cm,b.cm),larger=Math.max(a.cm,b.cm);
    const near=Number((100*smaller/larger).toFixed(2));
    steps.push(lesson.exercise.steps[1],
      `For the matched pair, mark 1.00 m for the ${larger} cm box and ${near} cm for the ${smaller} cm box. Measure along the same line to the cheek. Match cheek exposure again. If space is tight, scale both distances together.`);
  }
  steps.push('Which shadow transition was wider? Record the distances and output settings.');
  return steps;
}
