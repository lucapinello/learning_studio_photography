import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

function curve(svg, id) {
  const d = svg.match(new RegExp('<path id="' + id + '" d="([^"]+)"'))?.[1];
  assert.ok(d, id + ' is missing from the canopy diagram');
  return {d, coordinates: d.match(/[-+]?[0-9]*\.?[0-9]+/g).map(Number)};
}

test('the two umbrella sections hold the fabric fixed and show the same beam angle', () => {
  let fixedFabric;
  for (const [file, gapCm] of [['near', 20], ['far', 40]]) {
    const svg = readFileSync(new URL('../dist/assets/lessons/fick-umbrella-' + file + '.svg', import.meta.url), 'utf8');
    const fabric = curve(svg, 'fabric');
    if (fixedFabric) assert.equal(fabric.d, fixedFabric);
    fixedFabric = fabric.d;
    // The quadratic arc has symmetric rims, so its midpoint is the fabric crown.
    const [rimX, top, controlX, , , bottom] = fabric.coordinates;
    const scale = (bottom - top) / 90;
    const crownX = (rimX + controlX) / 2;
    const [headX, headY, hitX, hitY] = curve(svg, 'beam').coordinates;
    assert.ok(Math.abs((crownX - headX) / scale - gapCm) < 0.001);
    const radiusCm = (headY - hitY) / scale;
    assert.ok(Math.abs(Math.atan2(headY - hitY, hitX - headX) - Math.PI / 6) < 0.00001);
    assert.ok(Math.abs((crownX - hitX) / scale - 18 * (radiusCm / 45) ** 2) < 0.001);
    const [litX, litTop, , , , litBottom] = curve(svg, 'lit-span').coordinates;
    assert.equal(litX, hitX);
    assert.equal(litTop, hitY);
    assert.ok(Math.abs(litBottom - (2 * headY - hitY)) < 0.001);
    assert.ok(svg.includes('≈ ' + Math.round(2 * radiusCm) + ' cm'));
  }
});
