import test from 'node:test';
import assert from 'node:assert/strict';
import {PhysicalPathTracingMaterial, THREE} from '../dist/vendor/mesh-vendor.js';
import {patchMeshCoverageTraversal} from '../dist/mesh-renderer.js';

// Run the shader's scalar visibility decisions in Node. Triangle intersection
// supplies the winding and ray distance; each fixture supplies a sampled alpha.
// Skip texture fetches and RGB attenuation, which do not decide visibility.
function compileShadowVisibility(shader) {
  const source = shader.match(/bool attenuateHit\([\s\S]*?return result;\s*}/)[0];
  function block(start, end) {
    const from = source.indexOf(start), to = source.indexOf(end, from);
    assert.ok(from >= 0 && to > from, `Missing vendor shadow block beginning with ${start}`);
    return source.slice(from, to).replace(/\b(?:bool|int|float)\s+/g, 'let ');
  }
  const loop = block('bool result = true;', 'sobolBounceIndex ++;');
  const withinLight = block('if ( totalDist > rayDist )', '// TODO: attenuate');
  const coverage = block('float alphaTest = material.alphaTest;', 'if ( surfaceHit.side == 1.0 && isEntering )');
  const remaining = block('if ( ( isTransmissiveRay || isEntering )', '// reset the bounce index');
  return new Function('hits', 'traversals', 'transmissiveTraversals', 'rayDist', 'rand', `
    let next = 0;
    const sign = Math.sign;
    ${loop}
      const hit = hits[next++];
      if (hit) {
        const {material, albedo, totalDist, surfaceHit} = hit;
        ${withinLight}
        const {transmission, metalness} = material;
        const isEntering = surfaceHit.side === 1;
        const isTransmissiveRay = isEntering;
        ${coverage}
        ${remaining}
    return {blocked: result, reserve: transmissiveTraversals};
  `);
}

const ray = new THREE.Ray(new THREE.Vector3(.1, .1, 0), new THREE.Vector3(0, 0, 1));
function card(z, side, {alpha = 0, alphaTest = 0, transparent = true, transmission = 0} = {}) {
  const a = new THREE.Vector3(-1, -1, z), b = new THREE.Vector3(1, -1, z), c = new THREE.Vector3(0, 1, z);
  const triangle = side === 'back' ? new THREE.Triangle(a, b, c) : new THREE.Triangle(a, c, b);
  const point = ray.intersectTriangle(triangle.a, triangle.b, triangle.c, false, new THREE.Vector3());
  return {
    totalDist: ray.origin.distanceTo(point),
    surfaceHit: {side: triangle.getNormal(new THREE.Vector3()).dot(ray.direction) < 0 ? 1 : -1},
    material: {alphaTest, transparent, transmission, metalness: 0, side: 0},
    albedo: {a: alpha}
  };
}

function patchedVisibility() {
  const material = new PhysicalPathTracingMaterial();
  patchMeshCoverageTraversal(material);
  const run = compileShadowVisibility(material.fragmentShader);
  material.dispose();
  return (hits, bounces, reserve, sample = () => .5) => run(hits, bounces, reserve, 1, sample);
}

test('uncovered front and back card layers preserve direct light at one, two and three bounces', () => {
  const run = patchedVisibility();
  for (const first of ['back', 'front']) {
    for (const second of ['back', 'front']) {
      const hits = [card(.2, first, {alpha: .25}), card(.4, second, {alpha: .5})];
      for (const bounces of [1, 2, 3]) {
        // Exact quadrature for two independent coverage draws at 1/4 and 1/2.
        let visible = 0;
        for (const u of [.125, .375, .625, .875]) for (const v of [.25, .75]) {
          const draws = [u, v];
          const result = run(hits, bounces, 2, dimension => {
            if (dimension !== 10) return .5;
            assert.ok(draws.length, 'Sample coverage only once per card');
            return draws.shift();
          });
          if (!result.blocked) {
            assert.equal(result.reserve, 0);
            assert.equal(draws.length, 0);
            visible++;
          }
        }
        assert.equal(visible, 3, `${first}/${second} must pass 3/8 of the direct light at ${bounces} bounces`);
      }
    }
  }
});

test('alpha-test equality blocks, opaque surfaces occlude only before the source, and the reserve stops at zero', () => {
  const run = patchedVisibility();
  for (const side of ['front', 'back']) {
    const hole = card(.2, side, {alpha: .49, alphaTest: .5, transparent: false});
    const strand = card(.2, side, {alpha: .5, alphaTest: .5, transparent: false});
    const opaque = z => card(z, side, {alpha: 1, transparent: false});
    for (const bounces of [1, 2, 3]) {
      assert.deepEqual(run([strand], bounces, 2), {blocked: true, reserve: 2});
      assert.deepEqual(run([hole, opaque(.7)], bounces, 1), {blocked: true, reserve: 0});
      assert.deepEqual(run([hole, opaque(1.2)], bounces, 1), {blocked: false, reserve: 0});
    }
    const holes = [hole, card(.4, side)];
    assert.deepEqual(run(holes, 1, 1), {blocked: true, reserve: 0});
    assert.deepEqual(run(holes, 2, 1), {blocked: false, reserve: 0});
    assert.deepEqual(run(holes, 2, 0), {blocked: true, reserve: 0});
    assert.deepEqual(run(holes, 3, 0), {blocked: false, reserve: 0});

    const solid = opaque(.2);
    solid.material.side = solid.surfaceHit.side;
    assert.equal(run([solid], 2, 1).blocked, false, 'Retain the vendor single-sided shadow rule');
    solid.material.side = -solid.surfaceHit.side;
    assert.equal(run([solid], 2, 1).blocked, true);
  }
  const glassExit = card(.2, 'back', {alpha: 1, transmission: 1});
  assert.deepEqual(run([glassExit], 2, 1), {blocked: false, reserve: 1},
    'A covered transmitting back face still follows the ordinary medium-exit path');
});

test('the shadow adapter checks the pinned coverage predicate and preserves primary-ray coverage', () => {
  const material = new PhysicalPathTracingMaterial(), original = material.fragmentShader;
  material.fragmentShader = original.replace('albedo.a < rand( 10 )', 'albedo.a <= rand( 10 )');
  assert.throws(() => patchMeshCoverageTraversal(material), /does not match/);
  material.fragmentShader = original;
  patchMeshCoverageTraversal(material);
  const primaryDecision = /\/\/ possibly skip this sample[\s\S]*?return SKIP_SURFACE;/;
  const originalDecision = original.match(primaryDecision)[0];
  assert.match(originalDecision, /albedo\.a < rand\( 3 \)/);
  assert.equal(material.fragmentShader.match(primaryDecision)[0], originalDecision);
  material.dispose();
});
