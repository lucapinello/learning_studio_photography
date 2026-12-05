import test from 'node:test';
import assert from 'node:assert/strict';
import {projectWorld,createProjection,aimFrame,normalizeView,clampFloorPosition,heightHandlePosition,attachPlan} from '../dist/studio-plan.js';
import {getCameraPose} from '../dist/camera.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
test('default top projection preserves floor positions and hides height',()=>{
  const a=projectWorld([1,2,0]),b=projectWorld([1,2,2]);near(a.x,1);near(a.y,-2);near(a.x,b.x);near(a.y,b.y);
});
test('3D projection raises a light above its fixed floor footprint',()=>{
  const v={mode:'3d',yaw:-35,pitch:35},base=projectWorld([.8,.6,0],v),top=projectWorld([.8,.6,1.65],v);
  near(top.x,base.x);assert.ok(top.y<base.y);near(base.y-top.y,1.65*Math.cos(35*Math.PI/180));
});
test('orbit changes projection without altering source coordinates',()=>{
  const p=[.8,.6,1.65],copy=[...p],a=projectWorld(p,{mode:'3d',yaw:0,pitch:35}),b=projectWorld(p,{mode:'3d',yaw:90,pitch:35});
  assert.notEqual(a.x,b.x);assert.deepEqual(p,copy);
});
test('top floor dragging reverses screen projection',()=>{
  const v=createProjection(420,420),q=v.point([-.8,.65,1.6]),r=v.floorPoint(q.x,q.y);near(r.x,-.8);near(r.y,.65);
});
test('screen inversion recovers arbitrary horizontal planes at every supported orbit angle',()=>{
  for(const yaw of [-179,-90,-35,0,90,179])for(const pitch of [10,35,80]){
    const view={mode:'3d',yaw,pitch},projection=createProjection(720,560,view);
    for(const z of [0,.1,1.5,2.7]){
      const q=projection.point([-.8,.65,z]),r=projection.planePoint(q.x,q.y,z);near(r.x,-.8);near(r.y,.65);near(r.z,z);
    }
    const base=projection.point([1,-1,0]),floor=projection.floorPoint(base.x,base.y);near(floor.x,1);near(floor.y,-1);
    const before=projection.point([1,2,1]);view.yaw+=60;view.pitch=75;assert.deepEqual(projection.point([1,2,1]),before,'Projection captures its view instead of referring to a mutable object');
  }
});
test('aiming plane is perpendicular to the true target direction',()=>{
  const light={x:-.8,y:.65,z:1.65,target:[0,.04,1.4]},f=aimFrame(light);
  near(Math.hypot(...f.direction),1);near(f.u.reduce((sum,n,i)=>sum+n*f.direction[i],0),0);near(f.v.reduce((sum,n,i)=>sum+n*f.direction[i],0),0);
  assert.deepEqual(f.target,light.target);
});
test('orbit inputs are bounded and plan defaults to top',()=>{assert.equal(normalizeView().mode,'top');assert.equal(normalizeView({mode:'3d',pitch:100}).pitch,80);assert.equal(normalizeView({mode:'3d',pitch:-5}).pitch,10);});
test('room resizing fits all three-dimensional room corners within the plan',()=>{
  const room={width:9,depth:7,height:4,backdropY:2.4};
  for(const yaw of [-165,-35,0,90]){
    const p=createProjection(370,420,{mode:'3d',yaw,pitch:30},room);
    for(const x of [-4.5,4.5])for(const y of [-4.6,2.4])for(const z of [0,4]){
      const q=p.point([x,y,z]);assert.ok(q.x>=20&&q.x<=350);assert.ok(q.y>=25&&q.y<=395);
    }
  }
});
test('drag limits use the actual room footprint',()=>{
  const room={width:8,depth:6,height:3,backdropY:2};
  assert.deepEqual(clampFloorPosition({x:9,y:-9},room),{x:3.9,y:-3.9});
  assert.deepEqual(clampFloorPosition({x:-9,y:9},room),{x:-3.9,y:1.9});
});
test('top and 3D views move the camera separately from lights and include its unchanged height',()=>{
  const events=new Map(),ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),measureText:()=>({width:30})},{get:(obj,key)=>key in obj?obj[key]:(()=>{})});
  const canvas={width:720,height:560,style:{},getBoundingClientRect:()=>({left:0,top:0,width:720,height:560}),getContext:()=>ctx,setAttribute(){},setPointerCapture(){},addEventListener:(name,fn)=>events.set(name,fn),removeEventListener:name=>events.delete(name)};
  const state={room:{width:6,depth:6,height:3,backdropY:2},camera:{position:[.8,-2,1.2],target:[0,0,1.2]},lights:[],subject:{}};
  let view={mode:'top'},selected=0,moved=[],lightMoves=0;
  const plan=attachPlan(canvas,{getState:()=>state,getSelected:()=>null,getView:()=>view,onSelectCamera:()=>selected++,onMoveCamera:p=>moved.push(p),onMove:()=>lightMoves++});
  let projection=createProjection(720,560,view,state.room),camera=projection.point(getCameraPose(state).position),destination=projection.point([1.4,-1.5,0]);
  const event=p=>({clientX:p.x,clientY:p.y,pointerId:1,preventDefault(){}});
  events.get('pointerdown')(event(camera));events.get('pointermove')(event(destination));events.get('pointerup')();
  assert.equal(selected,1);assert.deepEqual(moved,[{x:1.4,y:-1.5,z:1.2}]);assert.equal(lightMoves,0);
  view={mode:'3d',yaw:-35,pitch:35};plan.redraw();projection=createProjection(720,560,view,state.room);camera=projection.point(getCameraPose(state).position);
  events.get('pointerdown')(event(camera));events.get('pointermove')(event({x:camera.x+30,y:camera.y+40}));
  assert.equal(selected,2);assert.equal(moved.length,2);assert.equal(moved[1].z,1.2);assert.equal(lightMoves,0);plan.destroy();assert.equal(events.size,0);
});

function planFixture({view={mode:'3d',yaw:-35,pitch:35},cameraSelected=false,selected='A',onlyCamera=false,width=720,height=560}={}){
  const events=new Map(),records={light:[],camera:[],orbit:[],capture:[],release:[],prevented:0},labels=[];
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),measureText:()=>({width:30}),fillText:text=>labels.push(text),
    strokeRect(x,y,w,h){if(w===26&&h===48)records.grip={x:x+w/2,y:y+h/2};}},{get:(obj,key)=>key in obj?obj[key]:(()=>{})});
  const state={room:{width:6,depth:6,height:3,backdropY:2},camera:{position:[.8,-2,1.2],target:[0,0,1.2],focalLength:85,iso:100,aperture:5.6,shutter:160},lights:onlyCamera?[]:[{id:'A',x:-1,y:-.5,z:1.5,on:true,modifier:'softbox',size:.65,target:[0,0,1.25],ev:1}],subject:{}};
  const rect={left:16,top:24,width,height};
  const canvas={style:{touchAction:'pan-y'},getBoundingClientRect:()=>rect,getContext:()=>ctx,setAttribute(){},setPointerCapture:id=>records.capture.push(id),releasePointerCapture:id=>records.release.push(id),addEventListener:(name,fn)=>events.set(name,fn),removeEventListener:name=>events.delete(name)};
  let plan;
  plan=attachPlan(canvas,{getState:()=>state,getSelected:()=>selected,getView:()=>view,getCameraSelected:()=>cameraSelected,
    onSelect:id=>{selected=id;cameraSelected=false;plan?.redraw();},onSelectCamera:()=>{cameraSelected=true;plan?.redraw();},
    onMove:(id,position)=>{records.light.push({id,...position});Object.assign(state.lights.find(l=>l.id===id),position);},
    onMoveCamera:position=>{records.camera.push(position);state.camera.position=[position.x,position.y,position.z];},
    onViewChange:next=>{records.orbit.push(next);view=next;}});
  return {state,records,canvas,events,labels,plan,rect,view:()=>view,setView:next=>{view=next;plan.redraw();},projection:()=>createProjection(rect.width,rect.height,view,state.room),
    emit(name,p={x:0,y:0},extra={}){events.get(name)?.({clientX:p.x+rect.left,clientY:p.y+rect.top,pointerId:1,isPrimary:true,button:0,preventDefault(){records.prevented++;},...extra});}};
}
test('3D icon drags preserve grab offset, height and lighting/camera settings at arbitrary views',()=>{
  for(const yaw of [-120,-35,70])for(const pitch of [10,35,80])for(const kind of ['light','camera']){
    const f=planFixture({view:{mode:'3d',yaw,pitch},onlyCamera:kind==='camera'}),projection=f.projection(),source=kind==='camera'?f.state.camera.position:[-1,-.5,1.5];
    const original=structuredClone(kind==='camera'?f.state.camera:f.state.lights[0]),center=projection.point(source),offset={x:7,y:5},grab={x:center.x+offset.x,y:center.y+offset.y};
    f.emit('pointerdown',grab);f.emit('pointermove',grab);
    assert.equal(f.records[kind].length,0,'Selecting and stationary pointer movement cannot snap the equipment');
    const destination=projection.point([source[0]+.35,source[1]+.25,source[2]]);
    f.emit('pointermove',{x:destination.x+offset.x,y:destination.y+offset.y});f.emit('pointerup');
    const moved=f.records[kind].at(-1);near(moved.x,source[0]+.35);near(moved.y,source[1]+.25);near(moved.z,source[2]);
    assert.equal(f.records.orbit.length,0);assert.equal(f.records[kind==='camera'?'light':'camera'].length,0);
    if(kind==='camera'){const {position,...settings}=f.state.camera;const {position:oldPosition,...oldSettings}=original;assert.deepEqual(settings,oldSettings);}
    else{const {x,y,z,...settings}=f.state.lights[0];const {x:oldX,y:oldY,z:oldZ,...oldSettings}=original;assert.deepEqual(settings,oldSettings);}
    assert.deepEqual(f.records.capture,[1]);assert.deepEqual(f.records.release,[1]);f.plan.destroy();
  }
});
test('floor-base drags use the floor plane while preserving equipment height',()=>{
  for(const kind of ['light','camera']){
    const f=planFixture({onlyCamera:kind==='camera'}),p=f.projection(),world=kind==='camera'?f.state.camera.position:[-1,-.5,1.5],start=p.point([world[0],world[1],0]),end=p.point([world[0]+.4,world[1]-.3,0]);
    f.emit('pointerdown',start);f.emit('pointermove',end);f.emit('pointerup');
    const result=f.records[kind].at(-1);near(result.x,world[0]+.4);near(result.y,world[1]-.3);near(result.z,world[2]);assert.equal(f.records.orbit.length,0);f.plan.destroy();
  }
});
test('Height grips and Shift-drag change only z, including touch, and respect floor/ceiling bounds',()=>{
  for(const kind of ['light','camera'])for(const shiftKey of [false,true]){
    const f=planFixture({cameraSelected:kind==='camera'}),p=f.projection(),world=kind==='camera'?f.state.camera.position:[-1,-.5,1.5],center=p.point(world),start=shiftKey?center:f.records.grip;
    f.emit('pointerdown',start,{shiftKey,pointerType:'touch'});
    f.emit('pointermove',{x:start.x+90,y:start.y-p.verticalScale*.4},{pointerType:'touch'});
    const moved=f.records[kind].at(-1);near(moved.x,world[0]);near(moved.y,world[1]);near(moved.z,world[2]+.4);
    f.emit('pointermove',{x:start.x,y:start.y-9999});assert.equal(f.records[kind].at(-1).z,2.9);
    f.emit('pointermove',{x:start.x,y:start.y+9999});assert.equal(f.records[kind].at(-1).z,.1);
    assert.equal(f.records.orbit.length,0);f.emit('pointerup');f.plan.destroy();
  }
});
test('camera selection owns the only Height grip even with a retained selected light ID',()=>{
  const f=planFixture({cameraSelected:true}),p=f.projection(),grip=f.records.grip;
  assert.equal(f.labels.filter(text=>text==='Height').length,1);
  f.emit('pointerdown',{x:grip.x+13,y:grip.y+24});f.emit('pointermove',{x:grip.x+13,y:grip.y+24-p.verticalScale*.3});
  assert.equal(f.records.light.length,0);near(f.records.camera.at(-1).z,1.5);f.plan.destroy();
});
test('overlapping equipment targets select the frontmost drawn icon on distance ties',()=>{
  const f=planFixture();f.state.lights.push({...f.state.lights[0],id:'B'});f.plan.redraw();
  const center=f.projection().point([-1,-.5,1.5]);f.emit('pointerdown',center);f.emit('pointermove',{x:center.x+20,y:center.y});
  assert.equal(f.records.light.at(-1).id,'B');f.plan.destroy();
});
test('a visible foreground icon wins over a closer hidden equipment centre',()=>{
  const f=planFixture(),p=f.projection(),center=p.point([-1,-.5,1.5]),position=p.planePoint(center.x+10,center.y,1.55);
  f.state.lights.push({...f.state.lights[0],...position,id:'B'});f.plan.redraw();
  assert.ok(f.labels.lastIndexOf('B')>f.labels.lastIndexOf('A'),'B is visibly drawn over A');
  f.emit('pointerdown',center);f.emit('pointermove',{x:center.x+20,y:center.y});
  assert.equal(f.records.light.at(-1).id,'B');f.plan.destroy();
});
test('moving the canvas during a captured gesture cannot jump equipment or orbit the view',()=>{
  for(const kind of ['light','height','orbit']){
    const f=planFixture(),p=f.projection(),center=p.point([-1,-.5,1.5]),start=kind==='orbit'?{x:10,y:10}:kind==='height'?f.records.grip:center;
    const clientX=start.x+f.rect.left,clientY=start.y+f.rect.top;
    f.emit('pointerdown',start);f.rect.left+=40;f.rect.top+=30;f.plan.redraw();
    f.emit('pointermove',start,{clientX,clientY});assert.equal(f.records.light.length,0);assert.equal(f.records.orbit.length,0);
    if(kind==='orbit'){
      f.emit('pointermove',start,{clientX:clientX+20,clientY:clientY+10});near(f.records.orbit.at(-1).yaw,-26);near(f.records.orbit.at(-1).pitch,38);
    }else if(kind==='height'){
      f.emit('pointermove',start,{clientX,clientY:clientY-p.verticalScale*.4});assert.deepEqual(f.records.light.at(-1),{id:'A',x:-1,y:-.5,z:1.9});
    }else{
      const end=p.point([-.6,-.2,1.5]);f.emit('pointermove',start,{clientX:clientX+end.x-center.x,clientY:clientY+end.y-center.y});assert.deepEqual(f.records.light.at(-1),{id:'A',x:-.6,y:-.2,z:1.5});
    }
    f.plan.destroy();
  }
});
test('short and narrow canvases hit and drag equipment at its displayed CSS coordinates',()=>{
  for(const [width,height] of [[720,200],[180,300]])for(const mode of ['top','3d']){
    const f=planFixture({width,height,view:{mode,yaw:90,pitch:55}});
    Object.assign(f.state.lights[0],{x:0,y:-3.4});f.plan.redraw();
    const p=f.projection(),z=mode==='top'?0:1.5,start=p.point([0,-3.4,z]),end=p.point([.25,-3.1,z]);
    f.emit('pointerdown',start);f.emit('pointermove',end);
    assert.deepEqual(f.records.light.at(-1),{id:'A',x:.25,y:-3.1,z:1.5});assert.equal(f.records.orbit.length,0);f.plan.destroy();
  }
});
test('drags freeze projection and room limits despite synchronous selection/redraw changes',()=>{
  const f=planFixture(),p=f.projection(),start=p.point([-1,-.5,1.5]),end=p.point([.2,.1,1.5]);
  f.emit('pointerdown',start);f.setView({mode:'3d',yaw:90,pitch:80});f.state.room.width=10;f.state.room.depth=10;f.plan.redraw();
  f.emit('pointermove',end);assert.deepEqual(f.records.light.at(-1),{id:'A',x:.2,y:.1,z:1.5});
  const far=p.point([99,-99,1.5]);f.emit('pointermove',far);assert.deepEqual(f.records.light.at(-1),{id:'A',x:2.9,y:-3.9,z:1.5});f.plan.destroy();
});
test('empty space orbits; right clicks, secondary pointers and canceled captures cannot move equipment',()=>{
  const f=planFixture(),p=f.projection(),light=p.point([-1,-.5,1.5]),empty={x:10,y:10};
  f.emit('pointerdown',light,{button:2});f.emit('pointermove',{x:light.x+30,y:light.y+30});assert.equal(f.records.light.length,0);
  f.emit('pointerdown',light,{pointerId:2,isPrimary:false});assert.equal(f.records.capture.length,0);
  f.emit('pointerdown',light);f.emit('pointermove',{x:light.x+40,y:light.y+40},{pointerId:2});f.emit('pointerup',light,{pointerId:2});assert.equal(f.records.light.length,0);
  f.emit('pointermove',{x:light.x+20,y:light.y});assert.equal(f.records.light.length,1);
  f.emit('pointercancel');f.emit('pointermove',{x:light.x+40,y:light.y});assert.equal(f.records.light.length,1);assert.deepEqual(f.records.release,[1]);
  f.emit('pointerdown',empty);f.emit('pointermove',{x:40,y:30});assert.equal(f.records.orbit.length,1);assert.equal(f.records.light.length,1);
  f.emit('lostpointercapture');f.emit('pointermove',{x:90,y:50});assert.equal(f.records.orbit.length,1);
  const newLight=f.projection().point([f.state.lights[0].x,f.state.lights[0].y,f.state.lights[0].z]);f.emit('pointerdown',newLight);f.plan.destroy();
  assert.equal(f.events.size,0);assert.equal(f.canvas.style.touchAction,'pan-y');assert.deepEqual(f.records.release,[1,1,1]);
});

import {subjectPlanGeometry} from '../dist/studio-plan.js';
import {createMannequin} from '../dist/mannequin.js';
const transformPoint=(p,t)=>t?t.m.reduce((out,_,i)=>{if(i%3===0)out.push(t.m[i]*p[0]+t.m[i+1]*p[1]+t.m[i+2]*p[2]+t.offset[i/3]);return out;},[]):p;
test('the forward lean keeps the hips fixed and the head level in both schematic forms',()=>{
  const delta=(point,reference)=>point.map((value,i)=>value-reference[i]);
  for(const form of ['masculine','feminine']){
    const subject={form,pose:'forward-lean'};
    const neutral=subjectPlanGeometry({form}), lean=subjectPlanGeometry(subject);
    const shoulder=delta(lean.shoulders[0],neutral.shoulders[0]);
    const head=delta(lean.head,neutral.head);
    assert.deepEqual(lean.outline[0],neutral.outline[0]);
    assert.ok(shoulder[1]<-.07 && head[1]<shoulder[1]-.02);
    assert.ok(head[2]<0 && head[2]>-.02);
    for(const key of ['headTop','nose'])delta(lean[key],neutral[key]).forEach((value,i)=>near(value,head[i]));
    for(let side=0;side<2;side++)lean.arms[side].forEach((point,joint)=>{
      delta(point,neutral.arms[side][joint]).forEach((value,i)=>near(value,shoulder[i]));
    });
    const fallback=createMannequin(subject), upright=createMannequin({form});
    const nose=fallback.find(shape=>shape.z===1.247);
    transformPoint([0,-.22,1.25],nose.transform).forEach((value,i)=>near(value,lean.nose[i]));
    assert.deepEqual(fallback.filter(shape=>shape.z===-.13),upright.filter(shape=>shape.z===-.13));
  }
});
test('schematic facing direction matches the rendered head rotation',()=>{
  const subject={pose:'three-quarter'},g=subjectPlanGeometry(subject),head=createMannequin(subject).find(s=>s.z===1.247);
  const expected=transformPoint([0,-.22,1.25],head.transform);
  expected.forEach((n,i)=>near(g.nose[i],n));
  assert.ok(g.nose[0]>0,'turned face should point to the right of the straight-on reference');
  near(g.headYaw,13*Math.PI/180);near(g.bodyYaw,25*Math.PI/180);
});
test('turning the face back keeps the three-quarter arms and shoulders in the plan and mirrors the simplified nose',()=>{
  for(const form of ['feminine','masculine']){
    const subject = {form, pose:'three-quarter-turn-back'};
    const turned = subjectPlanGeometry(subject), initial = subjectPlanGeometry({form, pose:'three-quarter'});
    assert.deepEqual(turned.arms, initial.arms);
    assert.deepEqual(turned.shoulders, initial.shoulders);
    near(turned.bodyYaw, initial.bodyYaw);
    near(turned.headYaw, -20*Math.PI/180);
    assert.ok(turned.nose[0] < 0 && initial.nose[0] > 0);
    const head = createMannequin(subject).find(shape => shape.z === 1.247);
    transformPoint([0,-.22,1.25],head.transform).forEach((value,index)=>near(turned.nose[index],value));
  }
});
for (const [pose, bodyDegrees, headDegrees] of [['side-profile',-65,-88], ['over-shoulder',106,43]]) {
  test(`${pose} aligns head and shoulders between the setup view and simplified portrait`,()=>{
    const subject={pose}, plan=subjectPlanGeometry(subject);
    const head=createMannequin(subject).find(shape=>shape.z===1.247);
    const nose=transformPoint([0,-.22,1.25],head.transform);
    nose.forEach((coordinate,index)=>near(plan.nose[index],coordinate));
    near(plan.bodyYaw,bodyDegrees*Math.PI/180);
    near(plan.headYaw,headDegrees*Math.PI/180);
  });
}
test('chin-down schematic head uses the same pivot and shift as the portrait',()=>{
  const subject={pose:'chin-down'},g=subjectPlanGeometry(subject),head=createMannequin(subject).find(s=>s.z===1.247);
  const expected=transformPoint([0,0,1.25],head.transform);expected.forEach((n,i)=>near(g.head[i],n));
  assert.ok(g.nose[2]<g.head[2]);
});
test('chin-up raises the schematic nose and matches the simplified model with shoulders at rest',()=>{
  for(const form of ['feminine','masculine']){
    const subject={form,pose:'chin-up'}, plan=subjectPlanGeometry(subject), neutral=subjectPlanGeometry({form});
    const head=createMannequin(subject).find(shape=>shape.z===1.247);
    const nose=transformPoint([0,-.22,1.25],head.transform);
    nose.forEach((coordinate,index)=>near(plan.nose[index],coordinate));
    assert.ok(plan.nose[2]>neutral.nose[2]);
    assert.deepEqual(plan.shoulders,neutral.shoulders);
    assert.deepEqual(plan.arms,neutral.arms);
  }
});
test('head-tilt schematic uses the rendered head roll and moves its crown sideways',()=>{
  const subject={pose:'head-tilt'},g=subjectPlanGeometry(subject),head=createMannequin(subject).find(s=>s.z===1.247);
  for(const [key,point] of [['head',[0,0,1.25]],['headTop',[0,0,1.44]],['nose',[0,-.22,1.25]]]){
    const expected=transformPoint(point,head.transform);expected.forEach((n,i)=>near(g[key][i],n));
  }
  assert.ok(g.headTop[0]>g.head[0]);near(g.headRoll,.174533);
});
test('hand-chin schematic hand shares the rendered landmark and stays below the face',()=>{
  const subject={pose:'hand-chin'},g=subjectPlanGeometry(subject),arm=g.arms[1];
  const hands=createMannequin(subject).filter(s=>s.z===0&&s.material===0),handCenter=transformPoint([0,0,0],hands[1].transform);
  assert.equal(arm.length,4);handCenter.forEach((n,i)=>near(n,(arm[2][i]+arm[3][i])/2));
  assert.ok(arm[3][2]>1.1&&arm[3][2]<1.15);assert.ok(arm[3][2]<g.nose[2]);
  assert.deepEqual(g.arms[0],subjectPlanGeometry().arms[0]);
});
test('the near-temple pose raises the image-left hand in the schematic and compatibility portrait',()=>{
  for(const form of ['feminine','masculine']){
    const subject={pose:'hair-tuck',form}, plan=subjectPlanGeometry(subject), [arm]=plan.arms;
    const hand=createMannequin(subject).filter(shape=>shape.z===0&&shape.material===0)[0];
    const center=transformPoint([0,0,0],hand.transform);
    center.forEach((value,index)=>near(value,(arm[2][index]+arm[3][index])/2));
    assert.ok(arm[3][0]<0 && arm[3][2]>plan.head[2] && arm[2][2]<plan.head[2]);
    assert.deepEqual(plan.arms[1],subjectPlanGeometry({form}).arms[1]);
  }
});
test('female and male plan forms share eye height with distinct torso contours',()=>{
  const a=subjectPlanGeometry({form:'masculine'}),b=subjectPlanGeometry({form:'feminine'});
  assert.deepEqual(a.head,b.head);assert.ok(Math.abs(b.outline[1][0])<Math.abs(a.outline[1][0]));
  assert.ok(Math.abs(b.outline[0][0])>Math.abs(a.outline[0][0]));
});
test('arm poses change the schematic without moving the subject or lights',()=>{
  const neutral=subjectPlanGeometry(),hip=subjectPlanGeometry({pose:'hand-hip'}),crossed=subjectPlanGeometry({pose:'arms-crossed'});
  assert.deepEqual(hip.head,neutral.head);assert.deepEqual(crossed.head,neutral.head);
  assert.ok(hip.arms[1][1][0]>neutral.arms[1][1][0]);
  assert.ok(crossed.arms[0][2][0]>0&&crossed.arms[1][2][0]<0);
});

test('the schematic raises the subject’s right arm and shoulder together at fixed head and hip positions',()=>{
  for(const [form,rise] of [['feminine',.023],['masculine',.027]]){
    const neutral=subjectPlanGeometry({form}),raised=subjectPlanGeometry({form,pose:'shoulder-lift'});
    assert.ok(raised.shoulders[0][0]<0);
    for(const [before,after] of [
      [neutral.shoulders[0],raised.shoulders[0]],
      [neutral.outline[2],raised.outline[2]],
      ...neutral.arms[0].map((joint,index)=>[joint,raised.arms[0][index]])
    ]){
      assert.deepEqual(after.slice(0,2),before.slice(0,2));
      near(after[2]-before[2],rise);
    }
    for(const key of ['neckBase','head','headTop','nose','noseTriangle'])assert.deepEqual(raised[key],neutral[key]);
    assert.deepEqual(raised.arms[1],neutral.arms[1]);
    assert.deepEqual(raised.shoulders[1],neutral.shoulders[1]);
    assert.deepEqual(raised.outline.filter((_,i)=>i!==2),neutral.outline.filter((_,i)=>i!==2));
  }
});
test('height grip prefers the open side of the key and avoids other light markers',()=>{
  const point={x:210,y:200},grip=heightHandlePosition(point,500,450);
  assert.ok(grip.x<point.x);
  const next=heightHandlePosition(point,500,450,[grip]);
  assert.ok(Math.abs(grip.x-next.x)>=40);
  for(const x of [18,300])assert.ok(Math.abs(heightHandlePosition({x,y:250},320,350).x-x)>=40);
});

test('plan zoom magnifies the drawing, stays through orbit and keeps dragging in world metres',()=>{
  for(const mode of ['top','3d']){
    const base={mode,yaw:-35,pitch:35},zoomed={...base,zoom:1.5};
    const f=planFixture({view:zoomed}),p=f.projection();
    near(p.scale,createProjection(720,560,base,f.state.room).scale*1.5);
    const z=mode==='top'?0:1.5;
    const start=p.point([-1,-.5,z]),end=p.point([-.6,-.25,z]);
    f.emit('pointerdown',start);f.emit('pointermove',end);f.emit('pointerup');
    const position=f.records.light.at(-1);
    near(position.x,-.6);near(position.y,-.25);near(position.z,1.5);
    if(mode==='3d'){
      f.emit('pointerdown',{x:9,y:9});f.emit('pointermove',{x:45,y:61});f.emit('pointerup');
      assert.equal(f.view().zoom,1.5);
    }
    f.plan.destroy();
  }
});

import {aimForPose} from '../dist/pose-directions.js';
test('both seated views align the floor plan, fallback, automatic camera and light aim',()=>{
  for(const form of ['feminine','masculine'])for(const pose of ['seated','seated-turn']){
    const subject={form,pose},g=subjectPlanGeometry(subject);
    near(g.head[2],.99);assert.equal(g.legs.length,2);
    const head=createMannequin(subject).find(s=>s.z===1.247);
    transformPoint([0,-.22,1.25],head.transform).forEach((n,i)=>near(g.nose[i],n));
    const camera=getCameraPose({subject,view:'body'});
    near(camera.target[2],.63);near(camera.position[2],.63);
    const manual={position:[.2,-2,1.45],target:[0,0,1.1]};
    assert.deepEqual(getCameraPose({subject,camera:manual}).position,manual.position);
    assert.deepEqual(getCameraPose({subject,camera:manual}).target,manual.target);
    const lights=[{z:1.65,target:[0,0,1.25]},{z:1.8,target:[.04,.02,1.37]},{z:1.25,target:[.15,1.8,1.25]}];
    const aimed=aimForPose(lights,'neutral',pose);
    assert.deepEqual(aimed.map(l=>l.target[2]),[.99,1.11,1.25]);near(aimed[0].z,1.65);
    assert.deepEqual(aimForPose(aimed,pose,'seated-turn'),aimed);
    assert.deepEqual(aimForPose(aimed,pose,'neutral'),lights);
  }
});

test('seated changes move face aim and detail framing together, preserve body framing and round-trip wall and stand marks',()=>{
  const lights=[{z:1.39,target:[0,0,1.25]},{z:1.6,target:[.04,.02,1.37]},{z:1.1,target:[.1,1.8,1.25]}];
  let previous='neutral',next=lights;
  for(const [pose,height] of [['seated-lean',.95],['seated-elbow',.85],['seated-relaxed',.99],['seated',.99]]){
    const subject={pose,form:'feminine'},geometry=subjectPlanGeometry(subject);
    next=aimForPose(next,previous,pose);
    near(next[0].target[2],height);
    next[0].target.forEach((n,i)=>near(n,geometry.head[i]));
    assert.equal(next[0].z,1.39);assert.deepEqual(next[2],lights[2]);
    const camera=getCameraPose({subject,view:'detail'});
    near(camera.target[2],height-.005);near(camera.target[1],geometry.head[1]);
    near(getCameraPose({subject,view:'body'}).target[2],.63);
    const head=createMannequin(subject).find(s=>s.z===1.247);
    transformPoint([0,-.22,1.25],head.transform).forEach((n,i)=>near(geometry.nose[i],n));
    previous=pose;
  }
  assert.deepEqual(aimForPose(next,previous,'neutral'),lights);
});
