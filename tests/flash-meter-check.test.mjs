import test from 'node:test';
import assert from 'node:assert/strict';
import { combinedMeterReading, meterCheckFeedback, incidentRatio } from '../dist/flash-meter-check.js';

test('two solo f-numbers predict combined exposure and gain relative to A', () => {
  const weakFill = combinedMeterReading(8, 4);
  assert.equal(weakFill.combined.toFixed(2), '8.94');
  assert.equal(weakFill.gain.toFixed(2), '0.32');
  const equalFill = combinedMeterReading(8, 8);
  assert.equal(equalFill.combined.toFixed(2), '11.31');
  assert.equal(equalFill.gain.toFixed(2), '1.00');
});

test('decimal f-numbers can be interchanged, keeping the result but changing the reference gain', () => {
  const a = 5.6, b = 8.9;
  const forward = combinedMeterReading(a, b), reverse = combinedMeterReading(b, a);
  assert.equal(forward.combined, reverse.combined);
  assert.ok(Math.abs(2 ** forward.gain - (a ** 2 + b ** 2) / a ** 2) < 1e-12);
  assert.ok(forward.gain > reverse.gain);
});

test('blank, nonnumeric and nonpositive measurements cannot produce a reading', () => {
  for (const value of ['', NaN, Infinity, -4, 0, null]) {
    assert.equal(combinedMeterReading(8, value), null);
    assert.equal(combinedMeterReading(value, 8), null);
  }
  assert.equal(combinedMeterReading(Number.MAX_VALUE, Number.MAX_VALUE), null);
});

test('the expected, predicted and measured readings can be checked independently', () => {
  const reading = combinedMeterReading(8, 4);
  const expected = meterCheckFeedback(reading);
  assert.match(expected, /f\/8\.94.*\+0\.32 stops/);
  assert.doesNotMatch(expected, /prediction|You measured/);

  const predicted = meterCheckFeedback(reading, 8);
  assert.match(predicted, /Your prediction is 0\.32 stops lower/);
  assert.doesNotMatch(predicted, /You measured/);

  const observed = meterCheckFeedback(reading, null, 9);
  assert.match(observed, /You measured f\/9 with both flashes.*higher than expected \(\+0\.02 stops\)/);
  assert.doesNotMatch(observed, /prediction/);

  const both = meterCheckFeedback(reading, 8, 9);
  assert.ok(both.includes(predicted));
  assert.match(both, /You measured f\/9 with both flashes/);
});

test('nominal and precise joint f-numbers report signed differences with no negative zero', () => {
  const reading = combinedMeterReading(8, 8);
  assert.match(meterCheckFeedback(reading, null, 11), /lower than expected \(−0\.08 stops\)/);
  assert.match(meterCheckFeedback(reading, null, 8), /lower than expected \(−1\.00 stop\)/);
  for (const measured of [11.31, reading.combined, 11.32]) {
    assert.match(meterCheckFeedback(reading, null, measured), /difference from expected rounds to 0\.00 stops/);
  }
});

test('positive inputs spanning the floating-point range retain a finite stop difference', () => {
  for (const [solo, measured] of [[1e250, 1e-250], [1e-250, 1e250]]) {
    const result = meterCheckFeedback(combinedMeterReading(solo, solo), measured, measured);
    assert.doesNotMatch(result, /Infinity|NaN/);
    assert.match(result, /[+−]33\d\d\.\d\d stops/);
  }
});

test('meter ratios preserve order, normalize bar lengths and distinguish a combined contribution',()=>{
  assert.deepEqual(incidentRatio(8,4),{ratio:'4:1',stops:2,combinedToB:'5:1',widths:[100,25]});
  assert.deepEqual(incidentRatio(4,8),{ratio:'1:4',stops:-2,combinedToB:'1.25:1',widths:[25,100]});
  assert.deepEqual(incidentRatio(8,8),{ratio:'1:1',stops:0,combinedToB:'2:1',widths:[100,100]});
  assert.match(meterCheckFeedback(combinedMeterReading(8,4)),/A alone to B alone is 4:1.*B alone is 5:1.*separate pair/);
});

test('ratios use actual decimal meter values and suppress unusable ranges',()=>{
  assert.equal(incidentRatio(8,5.6).ratio,'2.04:1');
  assert.equal(incidentRatio(5.6,8).ratio,'1:2.04');
  for(const n of [0,-1,'',Infinity,NaN,1e250,1e-250]){
    assert.equal(incidentRatio(n,4),null);
    assert.equal(incidentRatio(4,n),null);
  }
  assert.doesNotMatch(meterCheckFeedback(combinedMeterReading(1e250,1e-250)),/Infinity|NaN/);
});
