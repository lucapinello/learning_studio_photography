import test from 'node:test';
import assert from 'node:assert/strict';
import {projectWorld,createProjection,aimFrame,normalizeView,clampFloorPosition,attachPlan} from '../dist/studio-plan.js';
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
test('top view moves the camera separately from lights while 3D camera clicks do not drag it',()=>{
  const events=new Map(),ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),measureText:()=>({width:30})},{get:(obj,key)=>key in obj?obj[key]:(()=>{})});
  const canvas={width:720,height:560,style:{},getBoundingClientRect:()=>({left:0,top:0,width:720,height:560}),getContext:()=>ctx,setAttribute(){},setPointerCapture(){},addEventListener:(name,fn)=>events.set(name,fn),removeEventListener:name=>events.delete(name)};
  const state={room:{width:6,depth:6,height:3,backdropY:2},camera:{position:[.8,-2,1.2],target:[0,0,1.2]},lights:[],subject:{}};
  let view={mode:'top'},selected=0,moved=[],lightMoves=0;
  const plan=attachPlan(canvas,{getState:()=>state,getSelected:()=>null,getView:()=>view,onSelectCamera:()=>selected++,onMoveCamera:p=>moved.push(p),onMove:()=>lightMoves++});
  let projection=createProjection(720,560,view,state.room),camera=projection.point(getCameraPose(state).position),destination=projection.point([1.4,-1.5,0]);
  const event=p=>({clientX:p.x,clientY:p.y,pointerId:1,preventDefault(){}});
  events.get('pointerdown')(event(camera));events.get('pointermove')(event(destination));events.get('pointerup')();
  assert.equal(selected,1);assert.deepEqual(moved,[{x:1.4,y:-1.5}]);assert.equal(lightMoves,0);
  view={mode:'3d',yaw:-35,pitch:35};plan.redraw();projection=createProjection(720,560,view,state.room);camera=projection.point(getCameraPose(state).position);
  events.get('pointerdown')(event(camera));events.get('pointermove')(event({x:camera.x+30,y:camera.y+40}));
  assert.equal(selected,2);assert.equal(moved.length,1);plan.destroy();assert.equal(events.size,0);
});

import {subjectPlanGeometry} from '../dist/studio-plan.js';
import {createMannequin} from '../dist/mannequin.js';
const transformPoint=(p,t)=>t?t.m.reduce((out,_,i)=>{if(i%3===0)out.push(t.m[i]*p[0]+t.m[i+1]*p[1]+t.m[i+2]*p[2]+t.offset[i/3]);return out;},[]):p;
test('schematic facing direction matches the rendered head rotation',()=>{
  const subject={pose:'three-quarter'},g=subjectPlanGeometry(subject),head=createMannequin(subject).find(s=>s.z===1.247);
  const expected=transformPoint([0,-.22,1.25],head.transform);
  expected.forEach((n,i)=>near(g.nose[i],n));
  assert.ok(g.nose[0]>0,'turned face should point to the right of the straight-on reference');
  near(g.headYaw,.2618);near(g.bodyYaw,.4363);
});
test('chin-down schematic head uses the same pivot and shift as the portrait',()=>{
  const subject={pose:'chin-down'},g=subjectPlanGeometry(subject),head=createMannequin(subject).find(s=>s.z===1.247);
  const expected=transformPoint([0,0,1.25],head.transform);expected.forEach((n,i)=>near(g.head[i],n));
  assert.ok(g.nose[2]<g.head[2]);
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
