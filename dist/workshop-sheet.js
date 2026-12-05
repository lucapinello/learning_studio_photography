import {fromEyes,eyeHeight,fieldPlan,planFigure} from './field-plan.js?v=0.9.4';
import {getCameraPose} from './camera.js?v=0.7.63';
import {normalizeRoom, normalizeWindows, windowFrame} from './room.js';
import {lightMeasurement} from './studio-feedback.js?v=0.7.47';

const point=values=>values.map(n=>n.toFixed(2)).join(', ');
const ev=n=>(n>0?'+':'')+n.toFixed(1)+' EV';

// "shown" already accounts for kit assignments, solo, exclusions and room light.
// Only copy the physical settings. Names and notebook text stay in the editor.
export function lightingSheet(shown,{title,pose,selected,mode,includePlan=false,profile=null}){
  const room=normalizeRoom(shown.room);
  const camera=getCameraPose(shown),stance=shown.subject?.pose;
  const {iso,aperture,shutter}=shown.camera;
  const comparison=mode==='solo'?selected+' only':mode==='without'?'Without '+selected:'Full setup';
  const rows=[
    ['Camera',`ISO ${iso} · f/${aperture} · 1/${shutter} s · ${Number(camera.focalLength.toFixed(1))} mm · ${pose}`,
      `Lens ${fromEyes(camera.position[2],stance)} · Position (${point(camera.position)}) · Aim (${point(camera.target)})`],
    ['Room',`${room.width} × ${room.depth} × ${room.height} m · Backdrop ${room.backdropY} m behind subject`,
      `Backdrop reflectance ${Number(((shown.background??.18)*100).toFixed(1))}% · Ambient ${shown.ambient||0}`]
  ];
  let active=0;
  for(const light of shown.lights.filter(l=>l.on)){
    active++;
    const {x,y,z,modifier,grid,size,beam,gel}=light;
    const box=modifier==='softbox';
    const optic=box?`${Math.round(size*100)} cm softbox${grid?' with grid':''}`:modifier==='bare'?'bare flash':modifier;
    const beamText=(!box||grid)&&beam?` · Beam ${beam}°`:'';
    const color=gel&&gel.toLowerCase()!=='#ffffff'?' · Gel '+gel:'';
    const direction=Math.hypot(x,y)>.001?Math.round(Math.atan2(x,-y)*180/Math.PI)+'° · ':'';
    rows.push([`${light.id} · ${optic} · ${ev(light.ev)}${beamText}${color}`,
      `${direction}${Math.hypot(x,y).toFixed(2)} m on floor · ${z.toFixed(2)} m high (${fromEyes(z,stance)}) · ${lightMeasurement(light,room.backdropY)}`,
      `Position (${point([x,y,z])}) · Aim (${point(light.target)})`,
      'Group ______    Actual flash power ____________    Meter reading ____________']);
  }
  if(!active)rows.push(['No flashes in this view','Check the ambient and window settings.']);
  const windows=normalizeWindows(shown.windows,room).filter(w=>w.enabled);
  for(const [i,w] of windows.entries()){
    const center=windowFrame(w,room).center;
    rows.push([`Window ${i+1} · ${w.wall} wall · ${ev(w.ev)}`,`${w.width} × ${w.windowHeight} m · Centre (${point(center)}) · ${w.color}`]);
  }
  const plan=includePlan?fieldPlan(shown,profile):null;
  return {plan,eye:eyeHeight(stance),title:title||'Light lab',intro:`${comparison} · ${active} ${active===1?'flash':'flashes'} · ${windows.length} ${windows.length===1?'window':'windows'}`,
    rows,foot:'All coordinates are in metres (right, toward backdrop, height) from the floor under the subject. 0° places a light in front of the subject, +90° at room right. Only sources in this view are listed. EV is relative. Record actual power and exposure after a test frame.'};
}

export function workshopSummary(page,main,kit){
  const text=(node,selector)=>node.querySelector(selector)?.textContent.trim()||'';
  const cards=(selector,limit,format)=>{
    const results=Array.from(main.querySelectorAll(selector));
    const rows=results.slice(0,limit).map(format);
    return {rows,intro:results.length?`Showing ${rows.length} of ${results.length} results in the current order.`:'No results shown. Try clearing a filter in the workshop.'};
  };
  if(page==='reading')return {title:'Reading room · practice list',
    ...cards('.reading-card',5,n=>[text(n,'h3'),text(n,'.reading-byline'),text(n,'.reading-review'),text(n,'.reading-practice p')])};
  if(page==='equipment')return {title:'Your kit · saved assignments',intro:'Equipment names and private notes are omitted. Unsaved edits stay in the editor.',
    rows:Object.entries(kit.assignments).map(([id,value])=>[id+' · '+(value?'Assigned':'Unassigned'),'Flash _____________________    Modifier _____________________    Group ______']),
    foot:'Before your first frame, confirm the mount, test each receiver and check room light with the flash off.'};
  if(page==='journal')return {title:'Field notes · blank observation sheet',intro:'Saved notes, photos and setup names stay in your browser.',
    rows:['Lesson and date','Starting light, aim and distance','Camera settings and flash power','One change to try','What I predict','What I see','Next frame'].map(label=>[label,'__________________________________________________________'])};
  if(page==='about')return {title:'About the workshop',intro:'Learning Studio Photography',
    rows:[...main.querySelectorAll('h2')].slice(0,5).map(h=>[h.textContent,h.nextElementSibling?.matches('p')?h.nextElementSibling.textContent:'']),
    foot:'For source links and full credits, see About the model & sources in the workshop.'};
  return {title:'Learn · practice list',...cards('.card-lesson',8,n=>[text(n,'.lesson-number')+' · '+text(n,'h3'),text(n,'p')]),
    foot:'Open a lesson for a detailed handout, or choose Print the course for every lesson.'};
}

export function sheetContent(sheet){
  const root=document.createElement('article');
  root.className='workshop-sheet';
  const add=(host,tag,text)=>{
    if(!text)return;
    const el=document.createElement(tag);
    el.textContent=text;
    host.append(el);
  };
  add(root,'h2',sheet.title);
  add(root,'p',sheet.intro);
  if(sheet.plan){
    const panel=document.createElement('div');
    panel.className='field-plan';
    const notes=document.createElement('div'),plan=sheet.plan;
    panel.append(planFigure(plan),notes);
    add(notes,'h3','Set the eye line');
    add(notes,'p',`The model’s eyes are at ${sheet.eye.toFixed(2)} m. Use the offsets below with your sitter’s measured eye height. Check the crop and aim again.`);
    add(notes,'p',`Dashed circles show ${Math.round(plan.diameter*100)} cm stand footprints${plan.custom?' from My Studio':' by default'}. Blue lines mark windows.`);
    if(plan.issues.length){
      add(notes,'h3','Check clearance');
      for(const warning of plan.issues)add(notes,'p',warning);
    }
    add(notes,'p','Verify support, clearances and backdrop coverage on site.');
    root.append(panel);
  }
  for(const [heading,...lines] of sheet.rows){
    const section=document.createElement('section');
    add(section,'h3',heading);
    for(const line of lines)add(section,'p',line);
    root.append(section);
  }
  add(root,'p',sheet.foot);
  return root;
}
