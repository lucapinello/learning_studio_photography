import {getCameraPose,cameraPositionFromOrbit} from './camera.js?v=0.7.63';
import {normalizeRoom,normalizeWindow,normalizeWindows} from './room.js';

const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=state=>structuredClone(state);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const bounds=room=>({left:-room.width/2+.1,right:room.width/2-.1,front:room.backdropY-room.depth+.1,back:room.backdropY-.1,bottom:.1,top:room.height-.1});
const clampPosition=(p,b)=>[clamp(p[0],b.left,b.right),clamp(p[1],b.front,b.back),clamp(p[2],b.bottom,b.top)];
const cameraOrbit=pose=>({azimuth:Math.atan2(pose.position[0]-pose.target[0],pose.target[1]-pose.position[1])*180/Math.PI,distance:Math.hypot(pose.position[0]-pose.target[0],pose.position[1]-pose.target[1])});
function orbitLimit(target,azimuth,b){
  const angle=azimuth*Math.PI/180,dx=Math.sin(angle),dy=-Math.cos(angle),limits=[];
  if(Math.abs(dx)>.0001)limits.push(((dx>0?b.right:b.left)-target[0])/dx);
  if(Math.abs(dy)>.0001)limits.push(((dy>0?b.back:b.front)-target[1])/dy);
  return Math.max(.1,Math.min(...limits.filter(n=>n>=0)));
}

/** Farthest legal light position along a floor ray starting at the subject. */
export function lightFloorDistanceLimit(room, azimuth) {
  return orbitLimit([0, 0], azimuth, bounds(normalizeRoom(room)));
}

/** Resize without allowing camera, flashes or window openings to leave the room. */
export function resizeStudioRoom(state,patch){
  const next=clone(state),old=normalizeRoom(state.room),room=normalizeRoom({...old,...patch}),b=bounds(room),adjusted=[];
  next.room=room;
  const before=getCameraPose(state),position=clampPosition(before.position,b),target=clampPosition(before.target,b);
  if(before.explicit&&(!same(position,before.position)||!same(target,before.target))){
    next.camera={...next.camera,position,target,focalLength:before.focalLength};adjusted.push('camera');
  }
  const after=getCameraPose(next);
  if(!before.explicit&&(!same(before.position,after.position)||after.focalLength!==before.focalLength))adjusted.push('camera');
  let movedLights=false;
  next.lights=(next.lights||[]).map(light=>{
    const p=clampPosition([light.x,light.y,light.z],b),result={...light,x:p[0],y:p[1],z:p[2]};
    if(!same(p,[light.x,light.y,light.z]))movedLights=true;
    if(Array.isArray(light.target)){
      const aimedAtBack=Math.abs(light.target[1]-old.backdropY)<.15;
      result.target=[clamp(light.target[0],-room.width/2,room.width/2),aimedAtBack?room.backdropY:clamp(light.target[1],room.backdropY-room.depth,room.backdropY),clamp(light.target[2],0,room.height)];
    }
    return result;
  });
  if(movedLights)adjusted.push('lights');
  const previousWindows=normalizeWindows(state.windows,old);next.windows=normalizeWindows(previousWindows,room);
  if(!same(previousWindows,next.windows))adjusted.push('windows');
  return {scene:next,adjusted};
}

// Refit from the same setup while editing dimensions. A temporary squeeze
// must not permanently move a flash, window or manually placed camera.
export function roomEditSession(){
  let original,previous,dimensions;
  return (state,key,value)=>{
    if(!same(state,previous)){
      original=clone(state);
      dimensions=normalizeRoom(state.room);
    }
    dimensions[key]=value;
    const result=resizeStudioRoom(original,dimensions);
    // An explicit edit uses the value actually accepted by this room.
    dimensions[key]=result.scene.room[key];
    previous=clone(result.scene);
    return result;
  };
}

/** Camera edits keep exposure settings and use explicit position/target/lens. */
export function editStudioCamera(state,field,value){
  const next=clone(state),room=normalizeRoom(state.room),b=bounds(room),pose=getCameraPose(state),orbit=cameraOrbit(pose);
  let position=pose.position.slice(),target=pose.target.slice(),focalLength=pose.focalLength;
  if(field==='reset'){
    next.camera={...next.camera};delete next.camera.position;delete next.camera.target;delete next.camera.focalLength;return next;
  }
  if(field==='azimuth'||field==='distance'){
    const azimuth=field==='azimuth'?value:orbit.azimuth,distance=clamp(field==='distance'?value:orbit.distance,.1,orbitLimit(target,azimuth,b));
    position=cameraPositionFromOrbit({azimuth,distance,height:position[2],target});
  }else if(field==='height')position[2]=value;
  else if(field==='lookHeight')target[2]=value;
  else if(field==='focalLength')focalLength=clamp(value,18,200);
  else if(field==='x')position[0]=value;
  else if(field==='y')position[1]=value;
  else if(field==='targetX')target[0]=value;
  else if(field==='targetY')target[1]=value;
  next.camera={...next.camera,position:clampPosition(position,b),target:clampPosition(target,b),focalLength};
  return next;
}

const numeric=(scope,key,label,value,min,max,step,unit='',type='range',id='')=>`<label class="studio-field"><span class="studio-label"><span>${label}</span>${type==='range'?`<output data-studio-output="${scope}:${esc(id)}:${key}">${format(value,unit)}</output>`:''}</span><input type="${type}" data-studio-scope="${scope}" data-studio-key="${key}"${id?` data-window-id="${esc(id)}"`:''} min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}" aria-label="${esc(label)}${unit?' in '+esc(unit):''}">${type==='number'&&unit?`<span class="studio-unit">${unit}</span>`:''}</label>`;
const option=(value,label,current)=>`<option value="${esc(value)}"${value===current?' selected':''}>${esc(label)}</option>`;
function format(value,unit){return `${Number(value).toFixed(unit==='°'||unit==='mm'?0:unit==='EV'?1:2)}${unit==='°'?'':' '}${unit}`;}
function windowLimits(window,room){const span=['left','right'].includes(window.wall)?room.depth:room.width;return {width:span-.1,height:room.height-.1,offset:Math.max(0,(span-window.width)/2-.05),minCenter:window.windowHeight/2+.05,maxCenter:room.height-window.windowHeight/2-.05};}
function windowMarkup(window,room,index){
  const lim=windowLimits(window,room),id=window.id;
  return `<section class="studio-window" data-studio-window="${esc(id)}"><div class="studio-window-head"><h4>Window ${index+1}</h4><label class="studio-toggle"><input type="checkbox" data-studio-scope="window" data-studio-key="enabled" data-window-id="${esc(id)}"${window.enabled?' checked':''}>Daylight on</label><button type="button" class="quiet" data-studio-action="remove-window" data-window-id="${esc(id)}" aria-label="Remove window ${index+1}">Remove</button></div><div class="studio-field-grid">
    <label class="studio-field"><span class="studio-label">Wall</span><select data-studio-scope="window" data-studio-key="wall" data-window-id="${esc(id)}">${[['left','Left wall'],['right','Right wall'],['back','Back wall'],['front','Front wall']].map(([v,t])=>option(v,t,window.wall)).join('')}</select></label>
    <label class="studio-field"><span class="studio-label">Daylight color</span><select data-studio-scope="window" data-studio-key="color" data-window-id="${esc(id)}">${[['#ffe0b5','Warm'],['#f5f4ee','Neutral'],['#dbe9ff','Cool']].map(([v,t])=>option(v,t,window.color)).join('')}${!['#ffe0b5','#f5f4ee','#dbe9ff'].includes(window.color)?option(window.color,'Custom color',window.color):''}</select></label>
    ${numeric('window','width','Opening width',window.width,.3,lim.width,.05,'m','range',id)}${numeric('window','windowHeight','Opening height',window.windowHeight,.3,lim.height,.05,'m','range',id)}
    ${numeric('window','height','Opening center height',window.height,lim.minCenter,lim.maxCenter,.05,'m','range',id)}${numeric('window','offset','Position along wall',window.offset,-lim.offset,lim.offset,.05,'m','range',id)}
    ${numeric('window','ev','Relative daylight',window.ev,-8,8,.1,'EV','range',id)}
  </div></section>`;
}
function dimension(key,label,value,min,max){
  return `<div class="room-dimension">${numeric('room',key,label,value,min,max,.01,'m','number')}
    <input type="range" data-room-range="${key}" min="${min}" max="${max}" step=".01" value="${value}" aria-label="Adjust ${label.toLowerCase()} in metres"></div>`;
}
function markup(state){
  const room=normalizeRoom(state.room),b=bounds(room),pose=getCameraPose(state),orbit=cameraOrbit(pose),windows=normalizeWindows(state.windows,room);
  return `<div class="studio-environment">
  <details class="studio-section" data-studio-section="camera" open><summary><span>Camera position and lens</span><span class="studio-summary-value" data-studio-camera-summary></span></summary><div class="studio-section-body"><p class="studio-help">Move the camera to change perspective. Focal length changes framing. Orbiting the studio diagram only changes your view of the room.</p><div class="studio-field-grid">
    ${numeric('camera','azimuth','Camera direction',orbit.azimuth,-180,180,1,'°')}${numeric('camera','distance','Distance to aim point on floor',orbit.distance,.1,orbitLimit(pose.target,orbit.azimuth,b),.05,'m')}
    ${numeric('camera','height','Camera height',pose.position[2],b.bottom,b.top,.01,'m')}${numeric('camera','lookHeight','Look at height',pose.target[2],b.bottom,b.top,.01,'m')}
    ${numeric('camera','focalLength','Lens focal length',pose.focalLength,18,200,1,'mm')}
  </div><details class="studio-advanced" data-studio-section="advanced"><summary>Exact position and aim</summary><div class="studio-field-grid">${numeric('camera','x','Camera horizontal position',pose.position[0],b.left,b.right,.05,'m','number')}${numeric('camera','y','Camera depth position',pose.position[1],b.front,b.back,.05,'m','number')}${numeric('camera','targetX','Aim horizontal position',pose.target[0],b.left,b.right,.05,'m','number')}${numeric('camera','targetY','Aim depth position',pose.target[1],b.front,b.back,.05,'m','number')}</div><p class="studio-help">The subject is at x = 0, depth = 0. Positive depth points toward the back wall.</p></details><button type="button" class="quiet" data-studio-action="reset-camera">Reset camera to selected framing</button></div></details>
  <details class="studio-section" data-studio-section="room"><summary><span>Room dimensions</span><span class="studio-summary-value" data-studio-room-summary></span></summary><div class="studio-section-body"><p class="studio-help">Set the usable space in metres. Moving the sitter away from the back wall leaves less room for the camera.</p><div class="studio-field-grid room-dimensions">
    ${dimension('width','Room width',room.width,2,10)}${dimension('depth','Room depth',room.depth,2.5,10)}${dimension('height','Ceiling height',room.height,2,4.5)}${dimension('backdropY','Subject to back wall',room.backdropY,.6,room.depth-.6)}
  </div><div class="room-fit"><span data-room-fit></span><span data-room-adjusted role="status"></span></div></div></details>
  <details class="studio-section" data-studio-section="windows"><summary><span>Windows and daylight</span><span class="studio-summary-value" data-studio-window-summary></span></summary><div class="studio-section-body"><p class="studio-help">Window openings are diffuse, continuous light sources. Shutter speed changes daylight exposure; aperture and ISO affect both daylight and flash.</p><div class="studio-windows">${windows.map((w,i)=>windowMarkup(w,room,i)).join('')}</div><p class="studio-empty"${windows.length?' hidden':''}>Add a window to explore daylight alone or mixed with flash.</p><button type="button" class="quiet" data-studio-action="add-window"${windows.length>=4?' disabled':''}>Add window${windows.length>=4?' · limit 4':''}</button></div></details>
  </div>`;
}

/** Update controls in place: dragging a range never replaces its DOM node. */
export function mountStudioControls(container,{getState,onChange,onNotice=()=>{}}){
  let disposed=false,signature='',rendered=false;const fitRoom=roomEditSession();
  function redraw(){
    if(disposed)return;
    const state=getState(),room=normalizeRoom(state.room),b=bounds(room),pose=getCameraPose(state),orbit=cameraOrbit(pose),windows=normalizeWindows(state.windows,room),nextSignature=JSON.stringify(windows.map(w=>w.id));
    if(!rendered||signature!==nextSignature){
      const open=new Map([...container.querySelectorAll('[data-studio-section]')].map(el=>[el.dataset.studioSection,el.open]));
      container.innerHTML=markup(state);signature=nextSignature;rendered=true;
      for(const el of container.querySelectorAll('[data-studio-section]'))if(open.has(el.dataset.studioSection))el.open=open.get(el.dataset.studioSection);
    }
    const cameraValues={azimuth:orbit.azimuth,distance:orbit.distance,height:pose.position[2],lookHeight:pose.target[2],focalLength:pose.focalLength,x:pose.position[0],y:pose.position[1],targetX:pose.target[0],targetY:pose.target[1]};
    const cameraBounds={distance:[.1,orbitLimit(pose.target,orbit.azimuth,b)],height:[b.bottom,b.top],lookHeight:[b.bottom,b.top],x:[b.left,b.right],y:[b.front,b.back],targetX:[b.left,b.right],targetY:[b.front,b.back]};
    for(const input of container.querySelectorAll('[data-studio-scope]')){
      const scope=input.dataset.studioScope,key=input.dataset.studioKey,id=input.dataset.windowId;let value,limits;
      if(scope==='camera'){value=cameraValues[key];limits=cameraBounds[key];}
      else if(scope==='room'){value=room[key];if(key==='backdropY')limits=[.6,room.depth-.6];}
      else{const w=windows.find(w=>w.id===id);if(!w)continue;value=w[key];const lim=windowLimits(w,room);limits=({width:[.3,lim.width],windowHeight:[.3,lim.height],height:[lim.minCenter,lim.maxCenter],offset:[-lim.offset,lim.offset]})[key];}
      if(limits){input.min=limits[0];input.max=limits[1];}
      if(input.type==='checkbox')input.checked=Boolean(value);
      else if(!(input.type==='number'&&container.ownerDocument.activeElement===input))input.value=typeof value==='number'?Number(value.toFixed(4)):value;
      const output=[...container.querySelectorAll('[data-studio-output]')].find(el=>el.dataset.studioOutput===`${scope}:${id||''}:${key}`);if(output)output.textContent=format(value,input.dataset.unit||'');if(input.type==='range')input.setAttribute('aria-valuetext',format(value,input.dataset.unit||''));
    }
    container.querySelector('[data-studio-camera-summary]').textContent=`${Math.round(pose.focalLength)} mm · ${orbit.distance.toFixed(2)} m`;
    for(const slider of container.querySelectorAll('[data-room-range]')){
      const key=slider.dataset.roomRange;
      if(key==='backdropY')slider.max=(room.depth-.6).toFixed(2);
      slider.value=room[key];
      slider.setAttribute('aria-valuetext',format(room[key],'m'));
    }
    container.querySelector('[data-studio-room-summary]').textContent=`${room.width.toFixed(2)} × ${room.depth.toFixed(2)} × ${room.height.toFixed(2)} m`;
    container.querySelector('[data-room-fit]').textContent=`${(room.width*room.depth).toFixed(2)} m² floor · ${(room.depth-room.backdropY).toFixed(2)} m in front of sitter · ${Math.round(pose.focalLength)} mm lens`;
    container.querySelector('[data-studio-window-summary]').textContent=`${windows.filter(w=>w.enabled).length} on · ${windows.length}/4`;
  }
  function commit(next,kind){onChange(next,{kind});redraw();}
  function acceptedNumber(scope,key){const state=getState();if(scope==='room')return normalizeRoom(state.room)[key];const pose=getCameraPose(state);return ({x:pose.position[0],y:pose.position[1],targetX:pose.target[0],targetY:pose.target[1]})[key];}
  function edit(event){
    const input=event.target,rangeKey=input.dataset.roomRange,scope=rangeKey?'room':input.dataset.studioScope;if(!scope)return;
    if(event.type==='input' && input.type!=='range')return;
    if(event.type==='change'&&input.type==='range')return;
    if(event.type==='focusout'){
      if(input.type==='number')input.value=Number(acceptedNumber(scope,input.dataset.studioKey).toFixed(4));
      return;
    }
    const key=rangeKey||input.dataset.studioKey,state=getState();let value=input.type==='checkbox'?input.checked:input.value;
    if(input.type==='range'||input.type==='number'){
      if(value===''||!Number.isFinite(Number(value))){if(event.type==='input')return;if(input.type==='number')input.value=Number(acceptedNumber(scope,key).toFixed(4));redraw();return;}value=Number(value);
      if(input.type==='number' && value===Number(acceptedNumber(scope,key).toFixed(4)))return;
    }
    if(scope==='camera')commit(editStudioCamera(state,key,value),'camera');
    else if(scope==='room'){
      const result=fitRoom(state,key,value);
      commit(result.scene,'room');
      container.querySelector('[data-room-adjusted]').textContent=result.adjusted.length?`Adjusted ${result.adjusted.join(', ')} to fit.`:'';
    }else if(scope==='window'){
      const next=clone(state),room=normalizeRoom(state.room);next.windows=normalizeWindows(state.windows,room).map((w,i)=>w.id===input.dataset.windowId?normalizeWindow({...w,[key]:value},room,i):w);commit(next,'window');
    }
    // Preserve partial typed values until change/blur; final values are bounded.
    if(input.type==='number'&&event.type!=='input')input.value=Number(acceptedNumber(scope,key).toFixed(4));
  }
  function click(event){
    const button=event.target.closest('[data-studio-action]');if(!button||!container.contains(button))return;
    const state=getState(),action=button.dataset.studioAction;
    if(action==='reset-camera'){commit(editStudioCamera(state,'reset'),'camera');return;}
    const next=clone(state),room=normalizeRoom(state.room);next.windows=normalizeWindows(state.windows,room);
    if(action==='add-window'){
      if(next.windows.length>=4)return;let n=1;while(next.windows.some(w=>w.id===`W${n}`))n++;
      next.windows.push(normalizeWindow({id:`W${n}`,wall:'left'},room,next.windows.length));commit(next,'window');
      const section=container.querySelector('[data-studio-section="windows"]');section.open=true;
      [...container.querySelectorAll('[data-studio-window]')].find(el=>el.dataset.studioWindow===`W${n}`)?.querySelector('select')?.focus();
    }else if(action==='remove-window'){
      next.windows=next.windows.filter(w=>w.id!==button.dataset.windowId);commit(next,'window');container.querySelector('[data-studio-action="add-window"]')?.focus();
    }
  }
  function keydown(event){if(event.key==='Enter'&&event.target.type==='number'&&event.target.dataset.studioScope){event.preventDefault();edit({type:'change',target:event.target});}}
  container.addEventListener('input',edit);container.addEventListener('change',edit);container.addEventListener('focusout',edit);container.addEventListener('keydown',keydown);container.addEventListener('click',click);redraw();
  return {redraw,destroy(){disposed=true;container.removeEventListener('input',edit);container.removeEventListener('change',edit);container.removeEventListener('focusout',edit);container.removeEventListener('keydown',keydown);container.removeEventListener('click',click);}};
}
