import {normalizeRoom, normalizeWindows} from './room.js';
import {normalizePreviewPreferences} from './preview-preferences.js?v=0.7.60';
import {normalizeRenderSettings} from './render-quality.js?v=0.7.0';

const poses = new Set(['neutral','shoulder-lift','forward-lean','three-quarter','three-quarter-turn-back',
  'chin-down','chin-up','side-profile','over-shoulder','hand-hip','head-tilt','hair-tuck','hand-chin','arms-crossed','seated','seated-turn','seated-lean','seated-elbow','seated-relaxed']);
const slots = new Set(['A','B','C','D']);
const number = (n, min, max, fallback) => Number.isFinite(n) ? Math.max(min, Math.min(max,n)) : fallback;
const text = (s, fallback='') => typeof s==='string' ? s.slice(0,2000) : fallback;
const color = s => typeof s==='string' && /^#[0-9a-f]{6}$/i.test(s) ? s : '#ffffff';
const pick = (value, values, fallback) => values.includes(value) ? value : fallback;
const vector = (v, fallback) => Array.isArray(v) && v.length===3 && v.every(Number.isFinite)
  ? v.map(n=>number(n,-10,10,0)) : fallback;

function lightData(l) {
  const modifier=pick(l.modifier,['bare','softbox','snoot','grid'],'bare');
  return {
    id:l.id, unit:text(l.unit), name:text(l.name,l.id), role:text(l.role,l.id),
    grid:l.grid===true, on:l.on!==false, modifier, gel:color(l.gel),
    x:number(l.x,-5,5,0), y:number(l.y,-10,10,0), z:number(l.z,.1,4.5,1.65),
    ev:number(l.ev,-6,2,0), size:number(l.size,.01,2.4,modifier==='softbox'?.65:.08),
    beam:number(l.beam,4,180,70), target:vector(l.target,[0,0,1.25])
  };
}

// The same v1 representation is used for the current study and its reset point.
export function normalizeScene(input) {
  const camera=input?.camera, lights=input?.lights;
  if (!Array.isArray(lights) || lights.length!==4 ||
      !lights.every(l=>slots.has(l?.id) && [l.x,l.y,l.z,l.ev].every(Number.isFinite)) ||
      new Set(lights.map(l=>l.id)).size!==4 ||
      ![camera?.iso,camera?.aperture].every(n=>Number.isFinite(n)&&n>0)) return null;
  const scene={lights:lights.map(lightData),camera:{
    iso:number(camera.iso,1,102400,100), aperture:number(camera.aperture,.7,64,5.6),
    shutter:number(camera.shutter,.001,32000,160)
  },ambient:number(input.ambient,0,.25,0),background:number(input.background,.01,.9,.18)};
  for (const key of ['position','target']) {
    const value=vector(camera[key]);
    if(value) scene.camera[key]=value;
  }
  if (Number.isFinite(camera.focalLength)) scene.camera.focalLength=number(camera.focalLength,18,200,85);
  for (const key of ['id','name','description','category','why']) {
    if (typeof input[key]==='string') scene[key]=text(input[key]);
  }
  if (Array.isArray(input.steps)) scene.steps=input.steps.slice(0,30).map(v=>text(v));
  if (Number.isInteger(input.lightCount)) scene.lightCount=number(input.lightCount,0,4,0);
  if (input.room) scene.room=normalizeRoom(input.room);
  if (Array.isArray(input.windows)) {
    const windows=input.windows.slice(0,4).map(w=>({
      ...w, id:typeof w?.id==='string' && /^[a-z0-9_-]{1,80}$/i.test(w.id) ? w.id : undefined
    }));
    scene.windows=normalizeWindows(windows,scene.room).map(w=>({...w,color:color(w.color)}));
  }
  if (input.subject) {
    scene.subject=normalizePreviewPreferences(input).subject;
    if(poses.has(input.subject.pose)) scene.subject.pose=input.subject.pose;
  }
  if(input.view) scene.view=pick(input.view,['body','portrait','detail'],'portrait');
  if(input.render) scene.render=normalizeRenderSettings(input.render);
  if(input.backdrop) scene.backdrop={style:pick(input.backdrop.style,['canvas','paper','plaster'],'paper'),tint:color(input.backdrop.tint)};
  if(input.backdropPreset!==undefined) scene.backdropPreset=pick(input.backdropPreset,['custom','black','gray','white','canvas','plaster'],'');
  return scene;
}
