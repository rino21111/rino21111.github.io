// node tests/actions.js — one pose per attack, including deferred projectiles.
'use strict';
const assert = require('node:assert/strict');
process.env.SVG_FLAGS = 'coherence:on,buckle:on,exchanges:on,ranks:on';
const { FO:F } = require('../lab/node/sim.js').load(), w = F.world;
F.pickSeed = () => 81;
const hits = [], swings = [], starts = [];
F.fine = {beginAttack(u, t, charged, action) { starts.push(action); }};
F.on('hit',(u,n,src,o) => hits.push({u,n,src,o}));
F.on('swing',(u,charge,result) => swings.push({u,charge,result}));
function pair(a,b='crypt',gap=180) {
  F.clearField();
  F.spawn(a,500,440,0); F.spawn(b,500+gap,440,1);
  assert.equal(F.startBattle(),'ok');
  hits.length = swings.length = starts.length = 0;
  const [src,t] = w.units;
  src.target = t;
  src.cd = t.cd = 10;
  return [src,t];
}
function fire(a,b) {
  return a.def._atk.fire(a,b,a.def.attack,1,0,b.x-a.x);
}

// A longshot delegates to shoot. Another attack can start before it lands.
{
  const [a,b] = pair('longbow','knight');
  fire(a,b);
  const first = F.actionOf(a), p = w.shots[0];
  assert.equal(starts.length,1);
  assert.equal(first.kind,'longshot');
  assert.equal(first,p.action);
  assert.equal(p.released,0);
  assert.equal(F.activeAction(a),undefined);
  F.step(F.DT);
  fire(a,b);
  const second = F.actionOf(a);
  assert.equal(starts.length,2);
  assert.notEqual(first.id,second.id);
  assert.notEqual(first.alt,second.alt);
  assert.equal(a.firedT,w.time);
  F.test.run(.6);
  assert.equal(hits.find(h => h.o.projectile === p).o.action,first);
  assert.equal(F.actionOf(a),second);
}
// Three rocks leave on two ticks. Neither the pose nor its timestamp restarts.
{
  const [a,b] = pair('catapult_warwolf','crypt',265);
  fire(a,b);
  const first = F.actionOf(a);
  F.test.run(.08);
  assert.equal(w.shots.length,3);
  assert.ok(w.shots.every(p => p.action === first));
  assert.ok(w.shots[1].released > first.at);
  assert.equal(starts.length,1);
  assert.equal(a.firedT,first.at);
  F.test.run(2);
  const blast = hits.find(h => h.o.blast);
  assert.ok(blast && blast.o.projectile && blast.o.action === first);
}
// The same logic works on an unrelated form with bonus damage but no run-up.
{
  const [a,b] = pair('troll','pikeman',36);
  a.hitMul = 2;
  const r = fire(a,b), impact = hits.find(h => h.u === b);
  assert.equal(r.landed,true);
  assert.equal(impact.o.charge,1);
  assert.equal(impact.o.isCharge,false);
  assert.equal(impact.n,2*a.def.attack.dmg);
  assert.equal(swings[0].charge,false);
  assert.ok(!F.hasStatus(a,'stun'));
}
const lancers = F.unitList.filter(d => d.traits.some(t => t.id === 'lance'));
assert.ok(lancers.length>=3);
for (const d of lancers) {
  const [a,b] = pair(d.id,'pikeman',36);
  a.ts.run = 1; a.charging = true; a.vx = 90; a.hitMul = 3;
  const r = fire(a,b);
  assert.equal(r.action.charged,true);
  assert.ok(hits.some(h => h.u === b && h.o.braced && h.o.action === r.action));
  assert.ok(F.hasStatus(a,'stun') && !F.hasStatus(b,'stun'),d.id);
}
// A sweeping blow can miss its primary target but land a secondary hit.
{
  const [a,b] = pair('ogre','knight',45);
  b.untargetable = true;
  const missed = fire(a,b);
  assert.equal(missed.landed,false);
  assert.equal(missed.damage,0);
  assert.equal(w.fx.filter(f=>f.kind==='slash').length,0);
  const c=F.spawn('knight',b.x,b.y+20,1);
  const clipped=fire(a,b);
  assert.ok(clipped.landed && !clipped.damage && clipped.splashHits===1);
  assert.ok(hits.some(h=>h.u===c && h.o.action===clipped.action));
}
for (const name of ['hydra_fire','hydra_hell','lizard_drake']) {
  const [a] = pair(name,'crypt',190);
  for (let i=0; i<190 && !F.streamOf(a); i++) F.step(F.DT);
  assert.ok(F.streamOf(a),name);
  assert.equal(a.firedT,undefined);
  assert.equal(F.actionOf(a),undefined);
  const puff = w.shots.find(p=>p.src===a && p.look==='puff');
  assert.equal(puff.released,F.streamOf(a).at);
  assert.equal(puff.action.def,a.def);
}
console.log('Action timing, projectile ownership, splash outcomes, pike counters and independent streams passed');
