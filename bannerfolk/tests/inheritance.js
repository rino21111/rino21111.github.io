// node tests/inheritance.js — contact rules follow capabilities through upgrades.
'use strict';
const assert = require('node:assert/strict');
const lab = require('../lab/node/sim.js');

function load(coherence) {
  // Tree definitions are built when the scripts load.
  process.env.SVG_FLAGS = 'buckle:on,exchanges:on,ranks:on,coherence:' + (coherence ? 'on' : 'off');
  const { FO:F } = lab.load();
  F.pickSeed = () => 81;
  return F;
}
function start(F, ...units) {
  if (F.world.mode !== 'edit') F.resetBattle();
  F.loadScenario({build() { for (const u of units) F.spawn(...u); }});
  assert.equal(F.startBattle(), 'ok');
  return F.world.units.slice();
}
const F = load(true), w = F.world;
const contacts = [];
F.on('start', () => { contacts.length = 0; });
F.on('exchange', (a,b,e) => contacts.push(e.kind));
function pair(a,b,gap=36) {
  const units = start(F, [a,600,440,0], [b,600+gap,440,1]);
  for (const u of units) u.ts.fm = null; // isolated exchange, no ordered march
  return units;
}
function strike(a,b) {
  a.def._atk.fire(a,b,a.def.attack,1,0,b.x-a.x);
}

// Planted pressure, body weight, and guard-down pulls are distinct.
const shields = F.unitList.filter(d => d.traits.some(t => t.id === 'shield'));
assert.ok(shields.length >= 7);
for (const d of shields) {
  const profile = F.bodyOf(d);
  assert.equal(profile.guard, true, d.id);
  assert.equal(profile.resistance, F.units.shielder.mass, d.id);
  assert.equal(profile.mass, (d.r/10)**2, d.id);
  for (const lowered of [false,true]) {
    const [frog,guard] = pair('frog',d.id,109);
    assert.equal(F.kw.is(guard,'heavy'), false, d.id);
    if (lowered) guard.noCatch = 3;
    strike(frog,guard);
    assert.deepEqual(contacts,[lowered ? 'reel' : 'backfire'],d.id);
    assert.ok(lowered ? guard.kx < 0 && !frog.kx : frog.kx > 0 && !guard.kx,d.id);
  }
}
// Catching arrows magnetically doesn't give a wet clay body a shield.
assert.equal(F.bodyOf(F.units.golem_lodestone).guard,false);
for (const [id,wet,expected] of [
  ['golem_lodestone',false,['crack']], ['golem_lodestone',true,[]],
  ['troll_stone',true,['crack']], ['gargoyle_awake',false,['crack']]
]) {
  const [a,b] = pair('viking',id);
  b.wet = wet;
  strike(a,b);
  assert.deepEqual(contacts,expected,id);
}

// A new body can participate in an exchange without belonging to any tree.
F.defineUnit({...F.units.peasant,id:'test_elastic',elastic:true});
F.defineUnit({...F.units.peasant,id:'test_grapple',grapples:true,speed:18});
for (const [id,target,kind] of [['viking','test_elastic','spring'],['test_grapple','archer','drag']]) {
  strike(...pair(id,target));
  assert.deepEqual(contacts,[kind]);
}

// The arrow retains its response when the shooter changes form mid-flight.
for (const id of ['longbow','archer']) {
  const [a,b] = pair(id,'knight',180);
  strike(a,b);
  assert.equal(w.shots[0].look,'arrow');
  F.morph(a,'viking');
  F.test.run(.5);
  assert.deepEqual(contacts,['glance']);
}
for (const [projectile,ap,expected] of [
  [undefined,false,['glance']], [{look:'glyph'},false,[]], [{look:'arrow'},true,[]]
]) {
  const [a,b] = pair('longbow','knight',180);
  F.damage(b,14,a,{direct:true,shot:true,nx:1,ny:0,projectile,ap});
  assert.deepEqual(contacts,expected);
}

function line(game) {
  const units = start(game, ['hoplite',500,410,0], ['hoplite_testudo',500,440,0],
    ['hoplite_phalanx',500,470,0], ['crypt',1200,440,1]);
  game.test.run(.5);
  return units;
}
const [left,center,right] = line(F);
assert.deepEqual([left.hitMul,center.hitMul,right.hitMul],[1.3,1.6,1.3]);
assert.equal(center.ts.locked,true);
assert.equal(F.kw.is(center,'charging'),false,'formation bonus is independent of a charge');
left.y -= 100;
F.test.run(1);
assert.equal(center.ts.n,1);
assert.equal(center.ts.locked,false);
left.y = center.y - 30;
F.test.run(1.5);
assert.equal(center.ts.n,2);
assert.equal(center.ts.locked,true);

// A short contact window between two 100 ms samples still counts.
{
  const [r,p] = start(F,['rhino_woolly',80,200,0],['peasant',320,200,1],['knight',800,200,1]);
  p.hp = p.maxHp = 9999;
  F.defineStatus('teststill',{name:'',color:'transparent',speedMul:0});
  F.applyStatus(p,'teststill',5,null);
  F.test.run(.45);
  assert.ok(r.moving && !F.kw.is(r,'charging'),'moving alone does not count as charging');
  F.test.run(1.6);
  assert.ok(F.kw.is(r,'charging'));
  F.test.run(3);
  assert.ok(p.ts.trampled > w.time);
}

// Guards sleep. The pursuit branch follows the song, giants still ignore it.
for (const [id,status] of [
  ['cerberus','stun'], ['cerb_gate','stun'], ['cerb_bay','stun'],
  ['cerb_hound','song'], ['cerb_fire','song'], ['cerb_warden',null], ['cerb_three',null]
]) {
  const [,b] = start(F,['siren',400,410,0],[id,780,410,1]);
  F.test.run(2.1);
  for (const k of ['song','stun']) assert.equal(F.hasStatus(b,k),status === k,id);
}

const mounted = [], swings = [];
F.on('hit',(target,n,a,o) => { if (a?.riding && o.direct) mounted.push(o.action); });
F.on('swing',(a,charged,result) => {
  if (!a.riding) return;
  assert.equal(charged,false);
  assert.equal(result.action,F.actionOf(a));
  assert.equal(result.action.target,result.target);
  assert.equal(result.target,a.target);
  assert.ok(!a.ts.fm,'a rider has left the march');
  assert.equal(a.firedT,w.time);
  swings.push(result);
});
for (const [rider,mount] of [['knight','rhino'],['knight_paladin','rhino_woolly'],['knight_warden','rhino_mammoth']]) {
  mounted.length = swings.length = 0;
  const [a,b,c] = start(F,[rider,480,430,0],[mount,530,430,0],['troll',805,430,1]);
  F.test.run(9.5);
  assert.equal(a.riding,b,mount);
  assert.equal(b.rider,a,rider);
  assert.ok(mounted.length >= 3);
  assert.deepEqual(swings.filter(s => s.landed).map(s => s.action),mounted);
  assert.equal(new Set(mounted).size,mounted.length);
  F.kill(b,c);
  F.step(F.DT);
  assert.ok(!a.carried && !a.riding && !a.target && !b.rider);
}
// An opponent can dodge a rider just like an ordinary melee strike.
{
  mounted.length = swings.length = 0;
  const [rider,,opponent] = start(F,['knight',480,430,0],['rhino',530,430,0],['ninja',580,430,1]);
  F.test.run(.1);
  assert.equal(rider.target,opponent,'rider anticipates a target in reach');
  const chance = F.chance;
  F.chance = () => true;
  rider.cd = 0;
  try { F.carryTick(rider,F.DT); } finally { F.chance = chance; }
  assert.deepEqual(swings.map(s => s.landed),[false]);
  assert.equal(mounted.length,0);
}
for (const [rider,mount,ok] of [['cat','vacuum',true],['knight','boar',false],['lancer','rhino',false],
  ['cat','rhino_woolly',false],['knight','vacuum',false]]) {
  const [a] = start(F,[rider,480,430,0],[mount,520,430,0],['troll',805,430,1]);
  F.test.run(.1);
  assert.equal(!!a.riding,ok,rider+' / '+mount);
}

// The previous rules must remain available when loaded with the switch off.
const old = load(false);
assert.equal(old.units.shield_pavise.mass,2.25);
assert.equal(line(old)[1].ts.n,0);
const [knight] = start(old,['knight',480,430,0],['rhino_woolly',530,430,0],['troll',805,430,1]);
old.test.run(.1);
assert.ok(!knight.riding);
console.log('Shield weights, inherited contacts, projectiles, phalanxes, music, mounts and rollback passed');
