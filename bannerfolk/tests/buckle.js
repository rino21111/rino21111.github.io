// node tests/buckle.js — check world positions independent of camera and poses.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { FO } = require('../lab/node/sim.js').load();
const w = FO.world;
FO.fine = {};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../js/fine/fields.js'), 'utf8'), { window: { FO } });
FO.pickSeed = () => 81;
let slides;
FO.on('skid', (u, speed) => slides.push({ u, speed, at:w.time }));
function start(sc) {
  if (w.mode !== 'edit') FO.resetBattle();
  slides = [];
  FO.loadScenario(sc);
  assert.equal(FO.startBattle(), 'ok');
  return w.units;
}
function formation(enabled) {
  FO.flags.buckle = enabled;
  const us = start(FO.scenarios.find(s => s.id === 'stampede'));
  const center = us.filter(u => !u.team && u.y === 440).sort((a,b) => b.x - a.x);
  const wing = us.find(u => u.x === center[0].x && u.y < 260);
  const [front, second, third] = center;
  FO.test.run(1.83);
  const x = front.x, x2 = second.x;
  FO.test.run(2.35);
  const retreat = x - front.x, rear = x2 - second.x;
  if (enabled) {
    assert.ok(retreat > 45 && rear > 20 && rear < retreat);
    assert.ok(wing.x - front.x > 50 && wing.x > x, 'flanks keep advancing');
    const arrivals = [front, second, third].map(u => slides.find(e => e.u === u));
    assert.ok(arrivals[0].at < arrivals[1].at && arrivals[1].at < arrivals[2].at);
    assert.ok(arrivals[0].speed > arrivals[1].speed && arrivals[1].speed > arrivals[2].speed);
    assert.equal(second.hp, second.maxHp, 'transferred shove does not deal damage');
    assert.equal(third.hp, third.maxHp);
  } else {
    assert.equal(slides.length, 0);
    assert.ok(retreat <= 0 && rear <= 0);
  }
  return us.map(u => [u.x, u.y, u.hp]);
}
formation(false);
assert.deepEqual(formation(true), formation(true), 'same seed, identical positions');

function duel(defender, attacker, wall = false) {
  const [target] = start({ build(b) {
    if (wall) b.box('wall', 31, 16, 32, 28);
    FO.spawn(defender, 655, 440, 0);
    FO.spawn(attacker, 967, 440, 1);
  }});
  let nearest = Infinity;
  for (let i = 0; i < 360 && w.mode === 'running'; i++) {
    FO.step(FO.DT);
    nearest = Math.min(nearest, target.x);
    assert.ok(Number.isFinite(target.x + target.y));
  }
  return { impulses: slides.filter(e => e.u === target), nearest };
}
const solo = duel('shielder', 'boar');
assert.equal(solo.impulses.length, 1, 'pursuit does not chain charges');
assert.ok(duel('ogre','boar').impulses[0].speed < solo.impulses[0].speed, 'mass resists charges');
assert.equal(duel('pikeman','rhino').impulses.length, 0, 'braced pike stops a charge');
assert.equal(duel('shielder','lancer').impulses.length, 1);
const pinned = duel('shielder', 'boar', true);
assert.equal(pinned.impulses.length, 1);
assert.ok(pinned.nearest >= 640 + FO.units.shielder.r - 1e-6 && pinned.nearest > solo.nearest);
FO.resetBattle();
assert.ok(w.units.every(u => !u.buckle));
console.log('Charge and formation checks passed');
