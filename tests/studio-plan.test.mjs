import test from 'node:test';
import assert from 'node:assert/strict';
import {projectWorld,createProjection,aimFrame,normalizeView} from '../dist/studio-plan.js';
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
