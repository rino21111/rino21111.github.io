// node tests/footwork.js — inspect world paths independently of the renderer.
'use strict';
const assert = require('node:assert/strict');
const { FO } = require('../lab/node/sim.js').load();
const w = FO.world;
FO.pickSeed = () => 81;
FO.flags.buckle = FO.flags.exchanges = true;

function pair(id, gap, enabled = true, setup = null, opponent = 'shielder') {
  if (w.mode !== 'edit') FO.resetBattle();
  FO.flags.exchanges = enabled;
  FO.loadScenario({ build(b) {
    FO.spawn(id, 580, 440, 0);
    FO.spawn(opponent, 580 + gap, 440, 1);
    if (setup) setup(b);
  }});
  assert.equal(FO.startBattle(), 'ok');
  return w.units;
}

function approach(id, gap, enabled = true, limit = 3) {
  const [u] = pair(id, gap, enabled);
  const path = [];
  let lateral = 0, slowest = 1, pounce = 0;
  while (w.time < limit && w.mode === 'running') {
    FO.step(FO.DT);
    if (u.firedT != null) break;
    const speed = Math.hypot(u.wantX, u.wantY);
    assert.ok(speed <= 1.000001, id + ' exceeds its speed budget');
    if (speed) slowest = Math.min(slowest, speed);
    if (u.ts.lunged === w.time) pounce = Math.hypot(u.kx, u.ky);
    lateral = Math.max(lateral, Math.abs(u.y - 440));
    path.push([u.x, u.y, u.cd]);
  }
  return { path, lateral, slowest, pounce, first: u.firedT };
}

const ninja = approach('ninja', 165);
assert.deepEqual(ninja, approach('ninja', 165), 'a seeded rematch takes the same path');
assert.ok(ninja.lateral > approach('ninja', 165, false).lateral + 20);
assert.ok(ninja.first < 1.5, 'the turn resolves into a strike');
const lion = approach('lion', 275);
assert.ok(lion.lateral > 34 && lion.slowest < .65 && lion.pounce > 400, 'circle, gather, lunge');
assert.ok(approach('valkyrie', 165).lateral > 25, 'bank on approach');
const archer = approach('archer', 92), oldArcher = approach('archer', 92, false);
assert.ok(archer.lateral > 10 && oldArcher.lateral < 1);
assert.equal(archer.first, oldArcher.first, 'the sidestep costs no reload time');
for (const id of ['zombie', 'slime', 'golem']) {
  assert.ok(approach(id, 165).slowest < .62, id + ' gathers weight');
  assert.ok(approach(id, 165, false).slowest > .99);
}
for (const id of ['boar', 'lancer', 'pikeman', 'shielder', 'mummy']) {
  assert.deepEqual(approach(id, 340, true, 1), approach(id, 340, false, 1),
    id + ' respects run-ups, ranks and reach');
}

function lane(setup, opponent) {
  const [u] = pair('ninja', 120, true, setup, opponent);
  FO.step(FO.DT);
  return u.wantY;
}
assert.ok(lane() > .5);
assert.ok(lane(null, 'archer') < lane() * .7, 'pursue shooters directly and give a shield more room');
for (const tile of ['wall', 'lava', 'water']) {
  assert.ok(lane(b => b.box(tile, 28, 23, 33, 26)) < -.5, 'take the side clear of ' + tile);
}
assert.ok(lane(() => FO.spawn('crypt', 600, 467, 0)) < -.5, 'use the open shoulder');
assert.equal(lane(() => {
  FO.spawn('crypt', 600, 467, 0);
  FO.spawn('crypt', 600, 413, 0);
}), 0, 'both sides occupied, keep closing straight');

for (const state of [{ wp: { x: 520, y: 480 } }, { pathOK: false }, { fleeT: .3 }, { slipT: .3 }, { kx: 215 }]) {
  const [u, t] = pair('ninja', 120);
  Object.assign(u, { target: t, wantX: .2, wantY: .5 }, state);
  FO.footwork(u, FO.DT);
  assert.deepEqual([u.wantX, u.wantY], [.2, .5], 'respect ' + Object.keys(state)[0]);
}

// Sample each recovery in isolation so a dodge or shield recoil cannot
// get mistaken for the attacker's own step.
function recover(id) {
  const [u, t] = pair(id, 29);
  w.rebuildGrid();
  u.target = t;
  return [1, 2].map(time => {
    w.time = u.firedT = time;
    u.cd = .44;
    u.wantX = u.wantY = 0;
    FO.footwork(u, FO.DT);
    assert.equal(u.cd, .44);
    assert.equal(u.target, t);
    return u.wantY;
  });
}
const [cut, back] = recover('ninja'), [dive, turn] = recover('harpy');
assert.ok(cut * back < -.5, 'cut back after the next stroke');
assert.ok(dive * turn > .5, 'carry through the bank');
console.log('Footwork, spacing and pursuit checks passed');
