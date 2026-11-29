import test from 'node:test';
import assert from 'node:assert/strict';
import {evToFactor,inverseSquare,flashExposure,ambientExposure,shutterSeconds,beamFactor,hexToLinear,relativeIrradiance} from '../dist/light-math.js';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} should equal ${b}`);
test('doubling point-source distance quarters illuminance',()=>near(inverseSquare(2)/inverseSquare(1),.25));
test('one stop doubles output; minus two stops is quarter output',()=>{near(evToFactor(1),2);near(evToFactor(-2),.25);});
test('equal exposure at doubled ISO and aperture closed one stop',()=>near(flashExposure({iso:200,aperture:5.6*Math.SQRT2}),1));
test('normal-sync shutter changes ambient, not flash',()=>{
  const a={iso:100,aperture:5.6,shutter:100},b={...a,shutter:200};
  near(flashExposure(a),flashExposure(b));near(ambientExposure(a),ambientExposure(b)*2);
});
test('shutter accepts denominator, seconds, and fraction strings',()=>{near(shutterSeconds(160),1/160);near(shutterSeconds(.01),.01);near(shutterSeconds('1/125'),1/125);});
test('narrow beam is bright on-axis and rejects off-axis light',()=>{near(beamFactor(1,14,'snoot'),1);near(beamFactor(Math.cos(Math.PI/6),14,'snoot'),0);});
test('grid restricts softbox spread without changing its on-axis factor',()=>{
  near(beamFactor(1,60,'softbox',true),1);
  const offAxis=Math.cos(Math.PI/4);
  near(beamFactor(offAxis,60,'softbox',true),0);
  assert.ok(beamFactor(offAxis,60,'softbox',false)>.7);
});
test('diffuse surface facing away receives no direct light',()=>near(relativeIrradiance({incidence:-.2}),0));
test('light model stays finite close to a source',()=>assert.ok(Number.isFinite(relativeIrradiance({distance:0}))));
test('gel channels are linear and neutral gel retains all colors',()=>{assert.deepEqual(hexToLinear('#ffffff'),[1,1,1]);assert.deepEqual(hexToLinear('#ff0000'),[1,0,0]);});
