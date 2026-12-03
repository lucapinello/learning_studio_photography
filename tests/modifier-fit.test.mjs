import test from 'node:test';
import assert from 'node:assert/strict';
import { modifierFit, accessoryAdvice } from '../dist/equipment.js';
import { presets } from '../dist/course.js';

const lights = id => structuredClone(presets.find(preset => preset.id === id).lights);

test('two softboxes require separate mounts, swapping them preserves a viable pair', () => {
  const pair = lights('clamshell');
  const [key, fill] = pair;
  assert.match(modifierFit(key), /Lapgood.*80 cm.*Bowens/);
  assert.match(modifierFit(fill), /S65T.*65 cm.*speedlight/);
  assert.match(accessoryAdvice(pair), /own compatible mount/);
  key.size = .65;
  assert.match(accessoryAdvice(pair), /one S65T and one Lapgood/);
  fill.size = .8;
  assert.match(accessoryAdvice(pair), /own compatible mount/);
  assert.match(modifierFit(fill), /Lapgood/);
  key.on = false;
  assert.doesNotMatch(accessoryAdvice(pair), /softbox/);
});

test('the SN-04 can coexist with one AK-R1 snoot, with SR needed only for rectangular heads', () => {
  const setup = lights('sn04-wall');
  const [a, b, c, d] = setup;
  d.on = true;
  assert.match(modifierFit(a), /SN-04.*AD-AS/);
  assert.match(modifierFit(d), /AK-R1.*SR adapter/);
  assert.doesNotMatch(accessoryAdvice(setup), /same AK-R1|one SR/);
  b.modifier = 'snoot';
  assert.match(modifierFit(b), /AK-R1.*round V100/);
  assert.match(accessoryAdvice(setup), /same AK-R1 snoot/);
  c.on = true;
  c.modifier = 'grid';
  b.modifier = 'grid';
  assert.match(accessoryAdvice(setup), /one SR adapter/);
  assert.match(accessoryAdvice(setup), /same AK-R1 grid/);
  assert.doesNotMatch(accessoryAdvice(setup), /second snoot/);
});

test('all preset assignments respect the two boxes and shared magnetic accessories', () => {
  for (const preset of presets) {
    assert.doesNotMatch(accessoryAdvice(preset.lights), /one S65T|same AK-R1|one SR adapter/, preset.id);
  }
});
