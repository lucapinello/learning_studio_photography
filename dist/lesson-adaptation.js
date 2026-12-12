import {lightFloorDistanceLimit} from './studio-controls.js?v=0.7.63';
import {normalizeRoom} from './room.js';

const distanceTests={
  'softbox-distance-study':[-45,2.25],
  'distance-falloff':[-45,2.25],
  'two-seat-falloff':[-45,3],
  'sn04-spot-size':[180,1.2]
};

// Check the whole comparison, even if the first position fits.
export function roomGuidance(lesson,profile){
  if(!profile)return '';
  const room=normalizeRoom(profile.room);
  const test=distanceTests[lesson.id];
  if(test){
    const [angle,required]=test;
    const limit=lightFloorDistanceLimit(room,angle);
    if(limit+.005<required)return 'This exercise needs '+required.toFixed(2)+' m at '+angle+'°. Your room allows '+limit.toFixed(2)+' m. Use the workshop setup for the full comparison.';
  }
  if(lesson.labRoom?.backdropY!=null&&Math.abs(room.backdropY-lesson.labRoom.backdropY)>.005)
    return 'The illustrated wall is '+lesson.labRoom.backdropY.toFixed(2)+' m behind the sitter. Your wall is '+room.backdropY.toFixed(2)+' m away, which changes the shadow and spill.';
  const windows=profile.windows.filter(w=>w.enabled);
  if(lesson.labWindows){
    const wall=lesson.labWindows.wall||'left';
    if(!windows.length)return 'This lesson needs a window. Your saved room has none switched on.';
    if(windows.length!==1||windows[0].wall!==wall)return 'The reference uses one window on the '+(wall==='back'?'rear':wall)+' wall. Your room changes the direction of daylight.';
  }else if(windows.length||profile.ambient>0){
    return 'Your room adds continuous light. Switch it off for the flash-only comparison.';
  }
  return '';
}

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
