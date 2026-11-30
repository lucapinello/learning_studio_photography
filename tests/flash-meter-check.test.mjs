import test from 'node:test';
import assert from 'node:assert/strict';
import { combinedMeterReading } from '../dist/flash-meter-check.js';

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
