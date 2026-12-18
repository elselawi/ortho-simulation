#!/usr/bin/env node
/** Focused regression checks for declarative straight-bridge/live-slot wire geometry. */
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { resolveEngagementPoints } from '../src/ortho/auxiliaries/wireEngagement.ts';

const vector = (x, y, z) => new THREE.Vector3(x, y, z);
const nodes = [
  { fdi: '21', pos: vector(-1, 0, 0), normal: vector(0, 0, 1) },
  { fdi: '22', pos: vector(0, 0, 0.5), normal: vector(0, 0, 1) },
  { fdi: '23', pos: vector(1, 0, 0), normal: vector(0, 0, 1) }
];
const centers = nodes.map((node) => node.pos.clone());
const seatA = nodes.map((node) => node.pos.clone().add(vector(-0.2, 0, 0)));
const seatB = nodes.map((node) => node.pos.clone().add(vector(0.2, 0, 0)));
const halves = [0.2, 0.2, 0.2];
const resolve = (specs) => resolveEngagementPoints(nodes, centers, seatA, seatB, halves, specs);
const close = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1e-8, `${label}: ${actual} != ${expected}`);

const ordinary = resolve(undefined);
assert.equal(ordinary[1].bridged, false);
assert.deepEqual(ordinary[1].center.toArray(), centers[1].toArray());

const bridge = resolve([{ tooth: '22', seat: 0, between: ['21', '23'], buccalOffset: 0.85 }])[1];
assert.equal(bridge.bridged, true);
close(bridge.center.z, 0.85, 'bridge labial clearance');
const cross = bridge.seatA.clone().sub(bridge.center).cross(bridge.seatB.clone().sub(bridge.center)).length();
close(cross, 0, 'bridge collinearity');

const seated = resolve([{ tooth: '22', seat: 1, between: ['21', '23'] }])[1];
assert.equal(seated.bridged, false);
assert.deepEqual(seated.center.toArray(), centers[1].toArray());
assert.deepEqual(seated.seatA.toArray(), seatA[1].toArray());
assert.deepEqual(seated.seatB.toArray(), seatB[1].toArray());

const partial = resolve([{ tooth: '22', seat: 0.5, between: ['21', '23'], buccalOffset: 0.85 }])[1];
assert.equal(partial.bridged, false);
close(partial.center.z, 0.675, 'partial seat blend');

const reversed = resolve([{ tooth: '22', seat: 0, between: ['23', '21'], buccalOffset: 0.85 }])[1];
assert.deepEqual(reversed.center.toArray(), bridge.center.toArray());

const invalid = resolve([{ tooth: '22', seat: 0, between: ['21', '21'], buccalOffset: Number.NaN }])[1];
assert.equal(invalid.bridged, false);
assert.ok(invalid.center.toArray().every(Number.isFinite));

console.log('wire engagement regression checks passed');
