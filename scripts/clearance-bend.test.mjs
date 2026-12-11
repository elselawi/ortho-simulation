import test from 'node:test';
import assert from 'node:assert/strict';
import { buildClearanceBendPoints } from '../src/ortho/auxiliaries/clearanceBendGeometry.ts';
import { validateWires } from './validate-scenarios.mjs';
import * as THREE from 'three';
import { DynamicArchwire } from '../src/ortho/auxiliaries/archwire.ts';

for (const [arch, sign] of [['upper', -1], ['lower', 1]]) {
  test(`${arch}: seated endpoints, rounded step and constant-depth plateau`, () => {
    const start = [0, 2, 0], end = [20, 2, 0];
    const points = buildClearanceBendPoints(start, end, arch, { depth: 3 });
    assert.deepEqual(points[0], start);
    assert.deepEqual(points.at(-1), end);
    assert.equal(Math.max(...points.map(p => sign * (p[1] - 2))), 3);
    assert.ok(points.every(p => sign * (p[1] - 2) >= 0 && sign * (p[1] - 2) <= 3));
    const plateau = points.filter(p => p[0] >= 4 && p[0] <= 16);
    assert.ok(plateau.length > 40, 'wide plateau, not a narrow loop');
    assert.ok(plateau.every(p => Math.abs(p[1] - (2 + sign * 3)) < 1e-12));
    assert.ok(points.every((p, i) => !i || p[0] >= points[i - 1][0]), 'no T-loop reversal/undercut');
    // At the first bend the tangent progressively turns rather than making a sharp vertex.
    const fillet = points.filter(p => p[0] > 2.4 && p[0] < 3 && sign * (p[1] - 2) > 0);
    assert.ok(fillet.length >= 5, 'rounded transition contains intermediate samples');
  });
  test(`${arch}: horizontal outward clearance leaves requested depth unchanged`, () => {
    const points = buildClearanceBendPoints([0, 0, 0], [20, 0, 0], arch, { depth: 3, buccalClearance: 2 }, [0, 7, 3]);
    const plateau = points.filter(p => p[0] >= 4 && p[0] <= 16);
    assert.ok(plateau.every(p => Math.abs(p[2] - 2) < 1e-12 && Math.abs(p[1] - sign * 3) < 1e-12));
  });
}

test('helper rejects invalid dimensions and degenerate endpoints', () => {
  for (const depth of [0, -1, NaN, Infinity]) {
    assert.throws(() => buildClearanceBendPoints([0, 0, 0], [20, 0, 0], 'upper', { depth }), RangeError);
  }
  assert.throws(() => buildClearanceBendPoints([0, 0, 0], [0, 0, 0], 'upper', { depth: 3 }), RangeError);
  assert.throws(() => buildClearanceBendPoints([0, 0, 0], [20, 0, 0], 'upper', { depth: 3, buccalClearance: -1 }), RangeError);
  for (const transitionFraction of [0, 0.41, NaN]) {
    assert.throws(() => buildClearanceBendPoints([0, 0, 0], [20, 0, 0], 'upper', { depth: 3, transitionFraction }), RangeError);
  }
});

for (const [arch, sign, teeth] of [['upper', -1, ['14', '12']], ['lower', 1, ['44', '42']]]) {
  test(`${arch}: DynamicArchwire preserves rounded plateau and seated slot anchors`, () => {
    const positions = new Map([[teeth[0], new THREE.Vector3(0, 0, 0)], [teeth[1], new THREE.Vector3(20, 0, 0)]]);
    const material = new THREE.MeshBasicMaterial();
    const context = {
      materials: { getWireMaterial: () => material },
      dentalModel: { teeth: new Map(teeth.map(fdi => [fdi, { group: new THREE.Group(), hasBracket: true, bracketSlotHalfSpan: 1 }])) },
      anchorResolver: { resolveToothSite: fdi => ({ position: positions.get(fdi), normal: new THREE.Vector3(0, 0, 1), up: new THREE.Vector3(0, sign, 0), tangent: new THREE.Vector3(1, 0, 0) }) },
    };
    const wire = new DynamicArchwire({ arch, teeth, clearanceBends: [{ between: teeth, depth: 3, buccalClearance: 2 }] }, context);
    wire.update();
    assert.ok(wire.curve instanceof THREE.CurvePath);
    assert.ok(wire.sampledPoints.every(p => p.y * sign >= -1e-12 && p.y * sign <= 3 + 1e-12));
    const center = wire.sampledPoints.filter(p => p.x >= 5 && p.x <= 15);
    assert.ok(center.length > 20 && center.every(p => Math.abs(p.y - sign * 3) < 1e-12 && Math.abs(p.z - 2) < 1e-12));
    for (const fdi of teeth) assert.ok(wire.slotMap.get(fdi).pos.distanceTo(positions.get(fdi)) < 1e-12);
    assert.ok(wire.mesh.geometry.attributes.position.count > 0);
    assert.ok(wire.sampleBetween(...teeth, 0.5));
    wire.dispose();material.dispose();
  });
}

const base = { teeth: ['17', '16', '15', '14', '12', '11', '21', '22', '23', '24', '25', '26', '27'] };
const errorsFor = (bend, wire = {}) => {
  const errors = [];
  validateWires({ upper: { ...base, ...wire, clearanceBends: [bend] } }, 'test', errors);
  return errors;
};

test('validator accepts a bypass clearance in either tooth order', () => {
  for (const between of [['14', '12'], ['12', '14']]) {
    assert.deepEqual(errorsFor({ between, depth: 3, buccalClearance: 2 }), []);
  }
});
test('validator rejects invalid depth, tooth IDs, mismatched arch and unbypassed endpoints', () => {
  for (const depth of [0, -1, NaN, Infinity, '3', undefined]) {
    assert.ok(errorsFor({ between: ['14', '12'], depth }).some(e => e.includes('depth')));
  }
  for (const between of [['14', 'bad'], ['14', '14'], ['14', '42'], ['15', '12'], ['14']]) {
    assert.ok(errorsFor({ between, depth: 3 }).length > 0);
  }
  assert.ok(errorsFor({ between: ['14', '12'], depth: 3 }, { teeth: null }).length > 0);
  assert.ok(errorsFor({ between: ['14', '12'], depth: 3, buccalClearance: -2 }).length > 0);
  assert.ok(errorsFor({ between: ['14', '12'], depth: 3, transitionFraction: 0.45 }).length > 0);
  assert.ok(errorsFor({ between: ['14', '12'], depth: 3 }, { loops: [{ between: ['12', '14'] }] }).length > 0);
});
test('validator checks extra overlay clearance bends too', () => {
  const errors = [];
  validateWires({ extra: [{ arch: 'upper', ...base, clearanceBends: [{ between: ['14', '12'], depth: -3 }] }] }, 'test', errors);
  assert.ok(errors.some(e => e.includes('extra[0]') && e.includes('depth')));
});
