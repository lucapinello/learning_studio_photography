import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

function numberAttribute(tag, name) {
  const value = tag.match(new RegExp('\\b' + name + '="([^"]+)"'))?.[1];
  assert.ok(value, 'Missing ' + name);
  const n = Number(value);
  assert.ok(Number.isFinite(n), 'Invalid ' + name);
  return n;
}

test('both calculated card edges share the same 24 cm wall crop and half-source midpoint', () => {
  let firstCrop;
  for (const [name, cardGap] of [['near', 12], ['far', 45]]) {
    const file = new URL('../dist/assets/lessons/wall-edge-' + name + '.svg', import.meta.url);
    const svg = readFileSync(file, 'utf8');
    const gradient = svg.match(/<linearGradient\b[^>]*id="source-visibility"[^>]*>/)?.[0];
    const strip = svg.match(/<rect\b[^>]*id="wall-strip"[^>]*>/)?.[0];
    assert.ok(gradient && strip, name);
    assert.match(gradient, /gradientUnits="userSpaceOnUse"/);
    assert.match(strip, /fill="url\(#source-visibility\)"/);
    const start = numberAttribute(gradient, 'x1');
    const end = numberAttribute(gradient, 'x2');
    const left = numberAttribute(strip, 'x');
    const width = numberAttribute(strip, 'width');
    const crop = [left, numberAttribute(strip, 'y'), width, numberAttribute(strip, 'height')];
    if (firstCrop) assert.deepEqual(crop, firstCrop);
    else firstCrop = crop;
    assert.ok(Math.abs((start + end) / 2 - left - width / 2) < .000001);
    const wallWidthCm = (end - start) * 24 / width;
    const expectedCm = 6 * cardGap / (120 - cardGap);
    assert.ok(Math.abs(wallWidthCm - expectedCm) < .000001);
    assert.ok(svg.includes('Card ' + cardGap + ' cm from wall'));
    assert.ok(svg.includes('Full transition width ' + expectedCm.toFixed(2) + ' cm'));
    assert.match(svg, /Calculated shadow edge/);
  }
});
