// node tests/locomotion.js
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { FO } = require('../lab/node/sim.js').load(), w = FO.world;
const dt = FO.DT;
FO.pickSeed = () => 81;
Object.assign(FO.flags, { ranks: true, buckle: true, exchanges: true });
const close = (a, b) => Math.abs(a - b) < 1e-7;

// Run every charger on open ground and towards an immovable allied line.
// The centred gap between engines is too narrow to pass through.
function lane(def, blocked, enabled = true) {
  if (w.mode !== 'edit') FO.resetBattle();
  FO.flags.coherence = enabled;
  FO.loadScenario({ build() {
    FO.spawn(def.id, 540 - def.r, 440, 0);
    if (blocked) for (let i = 0; i < 4; i++) FO.spawn('catapult', 560, 440 + (i - 1.5) * 51, 0);
    FO.spawn('ogre', 1240, 440, 1);
  }});
  assert.equal(FO.startBattle(), 'ok');
  const [u] = w.units;
  const phase = u.phase;
  let first, distance = 0;
  for (let i = 0; i < 120; i++) {
    const { x, y } = u;
    FO.step(dt);
    distance += Math.hypot(u.x - x, u.y - y);
    if (FO.isCharging(u)) first ??= i;
    if (enabled) assert.ok((u.phase - phase) * (def.r * .8 + 4) <= distance + 1e-7,
      def.id + ' walks farther than it travels');
  }
  return { u, first, distance };
}
const chargers = FO.unitList.filter(d => d.traits.some(t => t.id === 'charge' || t.id === 'lance'));
for (const d of chargers) {
  const jam = lane(d, true);
  assert.ok(jam.distance < d.r && jam.u.travelSpeed < 1 && !jam.u.moving, d.id + ' stalls');
  assert.equal(jam.first, undefined, d.id + ' charges while blocked');
  assert.equal(jam.u.ts.run, 0);
  assert.equal(jam.u.hitMul, 1);
  const open = lane(d, false);
  assert.ok(open.u.charging && open.u.hitMul > 1, d.id + ' charges in a clear lane');
  assert.equal(open.first, lane(d, false, false).first, d.id + ' retains its windup');
}
assert.ok(lane(FO.units.boar, true, false).first != null, 'rollback restores the blocked charge');

// Shot prediction keeps the entire displacement. Footfalls can only
// spend the distance covered under the fighter's own power.
const { u } = lane(FO.units.boar, false);
u.kx = 220;
FO.step(dt);
assert.ok(close(u.travelSpeed, u.vx) && u.rvx > u.travelSpeed + 210);
const phase = u.phase;
u.kx = -230;
FO.step(dt);
assert.ok(u.rvx < 0 && !u.moving && u.phase === phase);
FO.step(dt);
assert.ok(!FO.isCharging(u) && u.hitMul === 1);
u.kx = 0;
FO.pushBody(u, 260, 0);
FO.step(dt);
assert.ok(u.rvx > 0 && u.travelSpeed === 0 && u.phase === phase, 'a skid cannot advance the feet');

// Probe a full cycle at close range. Zero separation isolates speed
// modulation from lateral steering, pursuit and weapon reach.
FO.fine = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/fine/rhythm.js'), 'utf8'), { window: { FO } });
let modulated = 0, corrected = 0;
for (const def of FO.unitList) {
  const m = FO.fine.rhythm(def);
  assert.equal(m.gait, FO.walkCycle(def).gait);
  const actor = { def, alive: true, side: 0, x: 500, y: 440, ts: {}, st: [], pathOK: true, shotOK: true,
    target: { alive: true, side: 1, x: 500, y: 440 } };
  function speed(angle, enabled) {
    FO.flags.coherence = enabled;
    actor.phase = angle / m.pace;
    actor.wantX = 1; actor.wantY = 0;
    FO.footwork(actor, dt);
    return actor.wantX;
  }
  let varies = false, changed = false;
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8, rate = speed(angle, true);
    if (rate !== 1) varies = true;
    assert.ok(close(rate, speed(angle + 2 * Math.PI, true)), def.id + ' speed drifts off the visual cycle');
    if (!close(speed(angle, false), speed(angle + 2 * Math.PI, false))) changed = true;
  }
  if (varies) modulated++;
  if (changed) corrected++;
}
assert.ok(chargers.length && modulated && corrected);
console.log(`Locomotion passed for ${chargers.length} chargers and ${modulated} paced fighters. ${corrected} previously drifted.`);
