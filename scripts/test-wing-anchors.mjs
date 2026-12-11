import assert from 'node:assert/strict';
import * as THREE from 'three';
import { AnchorResolver } from '../src/ortho/core/anchorResolver.ts';
import { ALL_TEETH } from '../src/ortho/constants/dentalData.ts';
import { chainAttachmentEdge } from '../src/ortho/auxiliaries/powerChain.ts';

let checks = 0;
for (const spec of ALL_TEETH.filter(s => s.bracketType === 'twin')) {
  for (const inverted of [false, true]) {
    const tooth = new THREE.Group();
    tooth.position.set(3, -5, 2); tooth.rotation.set(.2, -.4, .1);
    const bracket = new THREE.Group(); tooth.add(bracket);
    bracket.position.set(.1, 4, 2); bracket.rotation.set(.13, .07, inverted ? Math.PI : 0);
    tooth.updateMatrixWorld(true);
    const sign = Number(spec.fdi[0]) === 1 || Number(spec.fdi[0]) === 4 ? -1 : 1;
    const entry = { spec, baseline: { mesialSign: sign }, bracketGroup: bracket,
      bracketAnchors: { slot: new THREE.Vector3(0, 0, 1.06) }, bracketSlotSize: '0.022',
      missing: false, hasBracket: true,
      getWorldDirection: v => v.transformDirection(tooth.matrixWorld) };
    const model = { teeth: new Map([[spec.fdi, entry]]), getArchGroup: () => tooth };
    const resolver = new AnchorResolver(model);
    const m = resolver.resolveToothSite(spec.fdi, 'mesialWing');
    const d = resolver.resolveToothSite(spec.fdi, 'distalWing');
    const both = resolver.resolveToothSite(spec.fdi, 'bothWings');
    assert(m && d && both);
    const mesial = entry.getWorldDirection(new THREE.Vector3(sign, 0, 0));
    assert(m.position.clone().sub(d.position).dot(mesial) > 1);
    assert(both.wingAttachment.halfW > m.wingAttachment.halfW);
    const localM = bracket.worldToLocal(m.position.clone());
    const localD = bracket.worldToLocal(d.position.clone());
    assert(Math.abs(localM.x + localD.x) < 1e-6);
    assert(Math.abs(localM.z - 1.06) < 1e-6);
    const edge = chainAttachmentEdge(m, d.position);
    assert(edge.toArray().every(Number.isFinite));
    assert(Math.abs(edge.clone().sub(m.position).dot(m.normal) - .64) < 1e-6);
    assert.equal(resolver.resolveToothSite(spec.fdi, 'mesialWing', [0, 0, 0]), null);
    entry.missing = true; assert.equal(resolver.resolveToothSite(spec.fdi, 'mesialWing'), null);
    entry.missing = false; entry.hasBracket = false;
    assert.equal(resolver.resolveToothSite(spec.fdi, 'mesialWing'), null);
    checks++;
  }
}
console.log(`Wing anchor regression: ${checks} tooth/inversion combinations passed.`);
