import assert from 'node:assert/strict';
import scenario from '../src/scenarios/piggyback-high-canine.ts';
import plan from '../reels/piggyback-high-canine.reel.mjs';

const stages = scenario.stages;
assert.equal(stages.length, 8);
assert.equal(plan.scenario, scenario.meta.id);
const opening = stages[3];
assert.equal(opening.id, 'open-full-canine-space');
assert.equal(opening.teeth['12'].distal, 0);
assert.equal(opening.teeth['14'].mesial, 0);
assert.equal(opening.wires.upper.clearanceBends, undefined);
assert.equal(opening.wires.extra, undefined);
assert.ok(opening.auxiliaries.some(a => a.type === 'openingCoil'));
for (const index of [4, 5, 6]) {
  const stage = stages[index];
  assert.equal(stage.wires.upper.alloy, 'ss');
  assert.ok(!stage.wires.upper.teeth.includes('13'), 'rigid base must bypass canine');
  assert.deepEqual(stage.wires.upper.clearanceBends[0].between, ['14', '12']);
  assert.ok(stage.wires.upper.clearanceBends[0].depth > 0);
  assert.ok(!stage.auxiliaries.some(a => a.type === 'openingCoil'), 'coil removed after full space');
}
assert.equal(stages[4].wires.extra, undefined, 'clearance step precedes engagement');
assert.equal(stages[5].wires.extra[0].size, '0.012"');
assert.ok(stages[5].wires.extra[0].teeth.includes('13'));
assert.equal(stages[6].teeth['13'].intrusion, 0);
assert.equal(stages[6].teeth['13'].buccal, 0);
for (const tooth of ['12', '14']) {
  assert.equal(stages[6].teeth[tooth].intrusion, 0);
  assert.equal(stages[6].teeth[tooth].tip, 0);
}
assert.equal(stages[7].wires.extra.length, 0);
assert.equal(stages[7].wires.upper.clearanceBends, undefined);
assert.equal(plan.shots.find(s => s.id === 'space-opening').stage, 3);
assert.equal(plan.shots.find(s => s.id === 'clearance-step').stage, 4);
assert.equal(plan.shots.find(s => s.id === 'overlay').stage, 5);
assert.ok(!plan.shots.some(s => s.stage === 2 && s.motion === 'morph'), 'comparison reset must not look like relapse');
assert.equal(plan.tts.voice, 'hugh');
console.log('Piggyback sequence: space first → clearance step → light overlay → alignment → consolidation: PASS');
