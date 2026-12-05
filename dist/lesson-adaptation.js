// Only change instructions for the learner's exercise. The reference photos
// and their captions retain the settings that made those images.
export function heightStudy(text,id,profile,kit){
  if(!profile||!['first-observation','key-height-study'].includes(id))return text;
  const diameter=kit?.useCustom&&kit.modifiers?kit.modifiers.box65.cm/100:.65;
  const ceiling=profile.room.height-Math.max(.1,diameter/2);
  const high=Math.floor(100*Math.min(2.30,profile.maxHeight,ceiling)+1e-6)/100;
  if(high>=2.30)return text;
  if(high<=1.70)return text.includes('2.30 m')||text.includes('1.95 m')?
    'There is little room to raise the light. Use the workshop setup in the lab for the height comparison.':text;
  const middle=Math.min(1.95,(high+1.65)/2);
  return text.replaceAll('2.30 m',high.toFixed(2)+' m').replaceAll('1.95 m',middle.toFixed(2)+' m');
}
export function sourceCounts(scene){
  const n=scene.lights.filter(l=>l.on).length;
  const windows=(scene.windows||[]).filter(w=>w.enabled!==false).length;
  return n+' flash'+(n===1?'':'es')+' · '+windows+' window'+(windows===1?'':'s');
}
export function exerciseControl(lesson,kit){
  const boxes=kit?.useCustom&&kit.modifiers;
  return lesson.id==='relative-size'&&boxes&&boxes.box65.cm===boxes.box80.cm?'distance':lesson.labShortcut;
}
