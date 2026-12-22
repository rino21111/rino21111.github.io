// node tests/exchanges.js — check physical consequences without a renderer.
'use strict';
const assert = require('node:assert/strict');
const {FO:F} = require('../lab/node/sim.js').load(), w = F.world;
F.pickSeed = () => 81;
F.flags.exchanges = F.flags.buckle = true;
const seen = new Set();
let contacts, releases;
F.on('exchange', (a,b,e) => {
  assert.ok(a && b && Number.isFinite(e.x + e.y));
  assert.ok(Math.abs(Math.hypot(e.nx,e.ny) - 1) < 1e-6);
  assert.ok(e.power >= .25 && e.power <= 1);
  assert.equal(e.at, w.time);
  seen.add(e.kind);
  contacts.push([e.kind,a.id,b.id]);
});
F.on('spring-release', () => releases++);
function start(build) {
  if (w.mode !== 'edit') F.resetBattle();
  contacts = []; releases = 0;
  F.loadScenario({build});
  assert.equal(F.startBattle(), 'ok');
  // Isolate one exchange. Prevent unattended follow-up attacks.
  for (const u of w.units) { u.cd = 10; u.ts.fm = null; }
  return w.units;
}
function pair(id, other, gap=35) {
  return start(() => {
    F.spawn(id,600,440,0);
    F.spawn(other,600+gap,440,1);
  });
}
function attack(a,b) {
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
  a.def._atk.fire(a,b,a.def.attack,dx/len,dy/len,len);
}
function last(kind,a,b) { assert.deepEqual(contacts.at(-1),[kind,a.id,b.id]); }
function projectile(a,b,data={}) {
  F.damage(b,11,a,{nx:1,ny:0,shot:true,direct:true,...data});
}
let [a,b] = pair('viking','shielder');
attack(a,b);
last('rebound',a,b);
assert.ok(a.buckle.x < -70 && !b.buckle);
[a,b] = pair('viking','shielder');
b.face=1;attack(a,b);
assert.ok(!a.buckle && !contacts.length,'a hit from behind bypasses a guard');
[a,b] = pair('viking','shielder');
b.stunned=true;attack(a,b);
assert.ok(!a.buckle && !contacts.length);

for (const wet of [false,true]) {
  [a,b] = pair('mino_brazen','pikeman',45);
  a.ts.run=1.2;a.hitMul=2.5;a.vx=115;b.wet=wet;
  attack(a,b);
  last('catch',b,a);
  assert.ok(F.hasStatus(a,'stun') && a.buckle.x<-135 && b.buckle.x<60);
  assert.equal(b.kx,0,'no second shove after a brace');
}
[a,b] = pair('gorilla','troll',49);
attack(a,b);
last('plant',a,b);
assert.ok(a.buckle.x<0 && b.buckle.x>0 && b.buckle.x<120);
[a,b] = pair('gorilla','harpy',38);
attack(a,b);
last('scatter',a,b);
assert.ok(b.kx>200 && Math.abs(b.ky)>100 && !b.buckle);

function knockdown() {
  const [a,b,c] = start(builder => {
    builder.box('wall',35,19,36,25);
    F.spawn('gorilla',600,440,0);
    F.spawn('viking',642,440,1);
    F.spawn('viking',675,440,1);
  });
  attack(a,b);
  last('hammer',a,b);
  const hp = b.hp;
  assert.ok(b.buckle.x>275);
  F.test.run(.34);
  assert.ok(contacts.some(([k]) => k==='ram'));
  assert.ok(contacts.some(([k]) => k==='wall'));
  assert.ok(c.x<=700-c.def.r+.1 && c.x>675);
  assert.equal(c.hp,c.maxHp,'no phantom damage through a rank');
  assert.equal(b.hp,hp);
  return [b.x,b.y,c.x,c.y,contacts];
}
assert.deepEqual(knockdown(),knockdown(),'a seeded wall collision repeats');

for (const [id,kind] of [['viking','snare'],['knight','vault']]) {
  [a,b] = pair('lion',id);
  a.ts.lunged=w.time;a.kx=200;a.vx=80;
  attack(a,b);
  last(kind,a,b);
  if (kind==='snare') assert.ok(b.buckle.x>a.buckle.x && a.buckle.x>0);
  else assert.ok(!b.buckle && a.buckle.x<0 && Math.abs(a.buckle.y)>100);
  assert.equal(a.kx,0,'lunge does not continue through the reaction');
}
for (const front of [true,false]) {
  [a,b]=pair('lion','shielder');
  b.face=front?-1:1;
  a.ts.lunged=w.time;
  attack(a,b);
  last(front?'vault':'snare',a,b);
  assert.equal(!!b.buckle,!front);
}
[a,b]=pair('viking','slime',38);
attack(a,b);
last('spring',a,b);
F.test.run(.09);
assert.ok(!a.buckle && !releases,'compression precedes release');
F.test.run(.15);
assert.ok(a.buckle.x < -180 && releases===1);
[a,b]=pair('viking','slime',38);
attack(a,b);
F.kill(b,a);
F.test.run(.15);
assert.ok(!releases && !a.buckle,'a slime that split cannot rebound');
[a,b]=pair('viking','slime',38);
attack(a,b);
F.resetBattle();
assert.equal(w.later.length,0);

[a,b]=pair('frog','mummy',109);
attack(a,b);
last('reel',a,b);
assert.ok(b.kx < -220 && a.kx===0);
[a,b]=pair('frog','minotaur',109);
attack(a,b);
last('backfire',a,b);
assert.ok(a.kx > 220 && b.kx===0);
[a,b]=pair('frog','mummy',109);
b.slick=true;
for(let i=0;i<9;i++) attack(a,b);
assert.ok(b.kx < -90 && b.kx > -130,'pulls share the gap on ice');
assert.equal(contacts.length,1);
[a,b]=pair('viking','peasant');
attack(a,b);attack(b,a);
last('bind',b,a);
assert.ok(a.ky*b.ky<0);
[a,b]=pair('zombie','archer');
attack(a,b);
last('drag',a,b);
assert.ok(b.kx<0 && Math.abs(b.ky)>100);
[a,b]=pair('knight','ninja');
const chance=F.chance;
F.chance=()=>true;
try { attack(a,b); } finally { F.chance=chance; }
last('slip',a,b);
assert.ok(Math.abs(b.ky)>100 && a.kx>0 && b.hp===b.maxHp);

for(const [id,kind] of [['harpy','clip'],['knight','glance'],['viking','check']]) {
  [a,b]=pair('archer',id,160);
  b.vx=-52;projectile(a,b);
  last(kind,a,b);
  assert.equal(b.kx>0,kind!=='glance');
}
[a,b]=pair('firearcher','frog');
projectile(a,b,{el:'fire',inflict:['burn',2]});
last('quench',a,b);
assert.ok(!F.hasStatus(b,'burn'));
[a,b]=pair('dragon','snowman');
projectile(a,b,{el:'fire'});
last('thaw',a,b);
assert.ok(b.kx>0);
[a,b]=pair('wizard','slime');
attack(a,b);
last('conduct',a,b);
assert.ok(b.kx>90);
F.test.run(.12);
assert.ok(b.kx<0);
[a,b]=pair('viking','mummy');
F.applyStatus(b,'frozen',1,a);
attack(a,b);
last('crack',a,b);
assert.ok(a.kx<0);

F.flags.exchanges=false;
[a,b]=pair('frog','minotaur',109);
attack(a,b);
assert.equal(a.kx,0);
assert.equal(b.kx,-300/b.def.mass);
assert.deepEqual(contacts,[]);
[a,b]=pair('gorilla','viking',42);
attack(a,b);
assert.ok(!b.buckle && b.kx>0 && !contacts.length);
assert.equal(seen.size,22);
console.log('All 22 contact responses passed, including release, cancellation, repeatability and rollback');
