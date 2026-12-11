import assert from 'node:assert/strict';
import * as THREE from 'three';
import { DentalModel } from '../src/ortho/core/dentalModel.ts';
import { ScenarioEngine } from '../src/ortho/core/scenarioEngine.ts';
import { bondingPadDimensions } from '../src/ortho/geometry/bracketGeometry.ts';
import { resinPadTransform, padBackZ, createResinPadGeometry } from '../src/ortho/geometry/resinPadGeometry.ts';
import { ALL_TEETH } from '../src/ortho/constants/dentalData.ts';
import scenario from '../src/scenarios/resin-pad-torque-finishing.ts';
import baseline from '../src/scenarios/class-i-baseline.ts';

const near = (a,b) => assert(Math.abs(a-b)<1e-6, `${a} != ${b}`);
let checks=0;
for(const spec of ALL_TEETH.filter(t=>t.bracketed)) {
  const dim=bondingPadDimensions(spec);
  for(const raisedHalf of ['apical','coronal']) {
    const sign=raisedHalf==='apical'?-1:1;
    const tilt=resinPadTransform(dim,{raisedHalf,thicknessMm:.45});
    const flush=new THREE.Vector3(0,-sign*dim.height/2,padBackZ(dim,0,-sign*dim.height/2));
    near(flush.clone().applyMatrix4(tilt).distanceTo(flush),0);
    const raised=new THREE.Vector3(0,sign*dim.height/2,padBackZ(dim,0,sign*dim.height/2));
    near(raised.clone().applyMatrix4(tilt).z-raised.z,.45);
    const slotAxis=new THREE.Vector3(0,0,1).transformDirection(tilt);
    assert.equal(Math.sign(slotAxis.y),raisedHalf==='apical'?1:-1);
    const geom=createResinPadGeometry(dim,tilt);
    assert([...geom.attributes.position.array].every(Number.isFinite)); geom.dispose(); checks++;
  }
  near(resinPadTransform(dim,{raisedHalf:'apical',thicknessMm:0}).elements.reduce((n,v,i)=>n+Math.abs(v-new THREE.Matrix4().elements[i]),0),0);
  assert.throws(()=>resinPadTransform(dim,{raisedHalf:'apical',thicknessMm:NaN}),RangeError);
  assert.throws(()=>resinPadTransform(dim,{raisedHalf:'apical',thicknessMm:2}),RangeError);
}
const model=new DentalModel();
const engine=new ScenarioEngine(model);
engine.loadScenario(scenario);
const entry=model.teeth.get('11');
for(const [stage,half] of [[1,'apical'],[2,'apical'],[4,'coronal'],[5,'coronal'],[0,false],[2,'apical'],[0,false]]) {
  engine.seekStage(stage,.8);
  assert.equal(entry.bracketResinPad && entry.bracketResinPad.raisedHalf,half);
  assert.equal(Boolean(entry.bracketGroup.getObjectByName('differential_resin_pad')),Boolean(half));
  const slot=model.anchorResolver.resolveToothSite('11','slot');
  const point=entry.bracketAnchors.slot.clone(); entry.bracketGroup.localToWorld(point);
  near(slot.position.distanceTo(point),0);
  const before=entry.bracketGroup.matrix.clone();
  model._mountBracket(entry); entry.bracketGroup.updateMatrix();
  near(before.elements.reduce((n,v,i)=>n+Math.abs(v-entry.bracketGroup.matrix.elements[i]),0),0);
}
// Prescribed movements match the narrated crown/root directions about the chosen CR.
for (const [stage, crownSign] of [[2, 1], [5, -1]]) {
  engine.seekStage(stage, 0);
  const crownLocal = new THREE.Vector3(0, entry.spec.crownHeight * .9, 0);
  const rootLocal = new THREE.Vector3(0, -entry.spec.rootLength * .9, 0);
  const crownStart = entry.getWorldPoint(crownLocal);
  const rootStart = entry.getWorldPoint(rootLocal);
  const labial = entry.getWorldDirection(new THREE.Vector3(0, 0, 1));
  engine.seekStage(stage, .999);
  assert(entry.getWorldPoint(crownLocal).sub(crownStart).dot(labial) * crownSign > .01);
  assert(entry.getWorldPoint(rootLocal).sub(rootStart).dot(labial) * crownSign < -.01);
}
// Lifecycle, inversion, visibility and object patch inheritance are seek-order independent.
engine.loadScenario({meta:{id:'resin-test',title:'Resin test'},setup:{wires:{upper:false,lower:false}},stages:[
  {duration:1,teeth:{'11':{bracket:{inverted:true,resinPad:{raisedHalf:'apical',thicknessMm:.45}}}}},
  {duration:1,teeth:{'11':{bracket:false}}},
  {duration:1,teeth:{'11':{bracket:true}}},
  {duration:1,teeth:{'11':{bracket:{ligatureColor:'#11aacc'}}}},
  {duration:1,teeth:{'11':{bracket:{resinPad:false,inverted:false}}}},
]});
for(const stage of [0,1,2,3,4,1,3,0]) {
  engine.seekStage(stage,.5);
  assert.equal(entry.hasBracket,stage!==1);
  assert.equal(entry.bracketInverted,stage!==4);
  assert.equal(Boolean(entry.bracketResinPad),stage!==4);
}
engine.loadScenario(baseline);
assert.equal(model.teeth.size,32);
for(const tooth of model.teeth.values()) {
  assert.equal(tooth.bracketResinPad,false);
  assert.equal(tooth.bracketInverted,false);
  assert.equal(tooth.hasBracket,tooth.spec.bracketed);
  assert(!tooth.bracketGroup?.getObjectByName('differential_resin_pad'));
}
console.log(`Resin pad regression: ${checks} tooth/direction geometries; anchored slot, idempotent mount, inherited metadata, random seeks, debond/rebond/inversion, baseline reset passed.`);
