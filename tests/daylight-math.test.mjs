import test from 'node:test';
import assert from 'node:assert/strict';
import {rectangleIrradiance} from '../dist/daylight-math.js';

const corners=[[-1,-.7,0],[1,-.7,0],[1,.7,0],[-1,.7,0]],emitter=[0,0,1];
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
const unit=v=>{const n=Math.hypot(...v);return v.map(x=>x/n);};
const near=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,`${a} should equal ${b}`);

// Independent reference: integrate the two-cosine / r² area expression over
// 90,000 small cells. This does not reuse the spherical boundary formula.
function numericIrradiance(point,normal){
  const n=unit(normal),count=300;let sum=0;
  for(let j=0;j<count;j++)for(let i=0;i<count;i++){
    const p=[-1+(i+.5)*2/count,-.7+(j+.5)*1.4/count,0],v=p.map((x,k)=>x-point[k]),r=Math.hypot(...v),direction=v.map(x=>x/r);
    sum+=Math.max(0,dot(n,direction))*Math.max(0,-dot(emitter,direction))/(r*r);
  }
  return sum*2.8/(count*count);
}

test('analytic rectangle irradiance agrees with independent area integration at tilted receivers',()=>{
  for(const [point,normal] of [
    [[0,0,1],[0,0,-1]],
    [[.35,-.2,1.4],[.3,.5,-1]],
    [[0,0,1],[1,0,0]], // half of the source lies below the receiver horizon
    [[.7,.3,.6],[-.8,.6,-.2]],
  ])near(rectangleIrradiance(point,normal,corners,emitter),numericIrradiance(point,normal),2e-5);
});

test('finite area illumination approaches the hemisphere limit without a near-field singularity',()=>{
  let previous=0;
  for(const distance of [10,1,.3,.1,.001,1e-8]){
    const e=rectangleIrradiance([0,0,distance],[0,0,-1],corners,emitter);
    assert.ok(Number.isFinite(e)&&e>=previous&&e<=Math.PI);previous=e;
  }
  near(previous,Math.PI,1e-6);
  near(rectangleIrradiance([0,0,0],[0,0,-1],corners,emitter),0);
});

test('one-sided windows and receivers facing away receive zero direct contribution',()=>{
  near(rectangleIrradiance([0,0,-1],[0,0,1],corners,emitter),0);
  near(rectangleIrradiance([0,0,1],[0,0,1],corners,emitter),0);
});

test('far-field area source converges to the area-weighted inverse-square result',()=>{
  const nearField=rectangleIrradiance([0,0,1000],[0,0,-1],corners,emitter);
  const farField=rectangleIrradiance([0,0,2000],[0,0,-1],corners,emitter);
  near(nearField*1e6,2.8,3e-6);near(farField/nearField,.25,3e-7);
});

test('irradiance is independent of corner winding and invariant under uniform geometric scale',()=>{
  const p=[.1,.2,1.2],n=[.1,.2,-1],e=rectangleIrradiance(p,n,corners,emitter);
  near(e,rectangleIrradiance(p,n,[...corners].reverse(),emitter));
  near(e,rectangleIrradiance(p.map(x=>x*10),n,corners.map(c=>c.map(x=>x*10)),emitter));
});
