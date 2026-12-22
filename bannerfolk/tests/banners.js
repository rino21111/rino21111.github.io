// node tests/banners.js — the actual simulation, including seeded restore,
// both independent upgrades, veteran passives and autonomous Sandbox AI.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {load}=require('../lab/marchsim');
const {FO:F}=load({banners:true});
const B=F.banners, w=F.world;
if (!F.units.bearer.bannerId)
  vm.runInNewContext(fs.readFileSync(require.resolve('../js/standard-units.js'),'utf8'),{window:{FO:F}});
const idFor=id=>id==='oak'?'bearer':'bearer_'+id;
let casts=[];
F.on('banner',(u,id,group)=>casts.push({u,id,group,time:w.time}));
function prepare() {
  F.clearField(); F.setMode('teams');
  w.nextId=1; w.rebuildGrid();
  casts=[];
}
function duel(id,up=null,veteran=false,near=140) {
  prepare();
  F.spawn('peasant',400,410,1);
  F.spawn('peasant',400,455,1);
  F.spawn('peasant',400+near,410,0);
  F.spawn('peasant',1150,410,0);
  assert.equal(F.startBattle(714),'ok');
  const [u]=w.units;
  B.attach(u,id,up,true,veteran);
  return w.units;
}
function step(n=1) {for(let i=0;i<n;i++) F.step(F.DT);}
const hit=(a,t,n=10,o={})=>F.damage(t,n,a,{direct:true,...o});
const st=(t,id)=>t.st.find(s=>s.id===id);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' != '+b);
function cast(u) {
  const before=casts.length;
  assert.equal(B.reason(u),'');
  assert.ok(B.ready(u));
  assert.ok(B.activate(u));
  assert.equal(casts.length,before+1);
  assert.equal(casts.at(-1).id,u.banner.id);
  assert.equal(casts.at(-1).u,u);
  assert.equal(B.remaining(u),B.get(u.banner.id).cooldown);
  assert.equal(B.activate(u),false);
  assert.equal(u.banner.uses,1);
  return casts.at(-1).group;
}

// Both ability branches share the same costs and cooldowns. A failed
// cast cannot consume charge, target a stale life, or spend a cooldown.
assert.equal(B.list.length,7);
assert.equal(new Set(B.list.map(d=>d.id)).size,7);
for (const d of B.list) {
  assert.equal(d.upgrades.length,2);
  const def=F.units[idFor(d.id)];
  assert.equal(def.bannerId,d.id);
  assert.equal(def.cost,d.cost);
  assert.equal(def.traits.length,0);
  const [u]=duel(d.id);
  w.mode='paused';
  assert.ok(!B.activate(u)); w.mode='running';
  F.applyStatus(u,'stun',1,null);
  assert.ok(!B.activate(u)); F.clearStatus(u,'stun');
  u.poss=true; assert.ok(!B.activate(u)); delete u.poss;
  u.under=true; assert.ok(!B.activate(u)); delete u.under;
  step(8);
  assert.equal(u.banner.uses,0);
  F.kill(u,null);
  assert.ok(!B.activate(u));
  assert.equal(B.remaining(u),0);
}
{
  const [u,a,t]=duel('oak',0,true);
  step();
  F.pushBody(a,240,0);
  close(a.buckle.x,60);
  cast(u);
  assert.ok(!a.buckle);
  F.pushBody(a,240,0); assert.ok(!a.buckle);
  assert.equal(hit(t,a),5);
  assert.ok(F.hasStatus(t,'stun'));
  F.clearStatus(t,'stun'); hit(t,a);
  assert.ok(!F.hasStatus(t,'stun'));
  step(185);
  assert.ok(!F.hasStatus(a,'oakBrace'));
}
{
  const [u,a,t]=duel('oak',1);
  step(); F.pushBody(a,240,0); close(a.buckle.x,120);
  cast(u);
  assert.equal(hit(t,a,17,{shot:true}),0);
  assert.equal(hit(t,a,14),7);
}
{
  const [u,a,t]=duel('horn',0,true);
  step(); close(a.speedMul,1.2);
  cast(u); step(); close(a.speedMul,2);
  assert.equal(hit(a,t),16);
  assert.ok(F.hasStatus(t,'stun'));
  assert.equal(hit(a,t),10);
}
{
  const [u,a,t]=duel('horn',1);
  step(); close(a.speedMul,1.12);
  cast(u); step(); close(a.rateMul,1.5);
  hit(a,t); assert.ok(!F.hasStatus(t,'stun'));
}
{
  const [u,a,t]=duel('phoenix',0,true,850);
  a.tag=5;
  assert.equal(B.activate(u),false);
  const summoned=F.spawn('peasant',410,500,1);
  F.kill(summoned,t);
  assert.equal(B.activate(u),false,'summons cannot replace starting fighters');
  F.kill(a,t);
  assert.equal(st(u,'phoenixFury').t,5);
  assert.equal(B.targets(u)[0],a);
  assert.ok(!a.risen && !u.banner.uses);
  const [echo]=cast(u);
  assert.equal(echo.hp,echo.maxHp);
  assert.equal(echo.tag,undefined);
  assert.ok(echo!==a && a.risen && echo.risen && !a.alive);
  step(365);
  assert.ok(!echo.alive && !w.units.includes(echo));
}
{
  const [u,a,t]=duel('phoenix',1,false,46);
  F.kill(a,t);
  const [echo]=cast(u);
  assert.equal(echo.hp,echo.maxHp/2);
  assert.ok(F.hasStatus(t,'burn'));
  B.attach(u,'phoenix',null,true);
  assert.ok(!B.ready(u),'no double-raising the same body');
}
{
  const [u,a,t,far]=duel('wolf',0,true);
  F.marchLeader={actor:u,target:far};
  assert.ok(!B.activate(u),'out of range mark');
  F.marchLeader.target=t;
  assert.equal(B.targets(u)[0],t);
  step(); assert.equal(hit(a,t),13);
  a.cd=7;
  const group=cast(u);
  assert.equal(group[0],t);
  assert.equal(a.cd,0);
  assert.ok(F.hasStatus(t,'wolfLimp'));
  step();
  assert.equal(a.target,t);
  close(a.speedMul,1.3);
  assert.equal(t.speedMul,.3);
  F.kill(t,u); step(); assert.equal(a.bannerHunt,null);
  delete F.marchLeader;
}
{
  const [u,a,t]=duel('wolf',1);
  a.hp=10; step(); cast(u);
  assert.equal(hit(a,t),12);
  F.kill(t,u); assert.equal(a.hp,30);
}
{
  const [u,a,t]=duel('raven',0,true);
  F.kill(a,t); assert.equal(st(u,'ravenFeast').t,6);
  assert.equal(hit(u,t),12.5);
  cast(u);
  assert.ok(F.hasStatus(t,'terror'));
  assert.ok(!F.hasStatus(t,'fear'));
}
{
  const [u,a,t]=duel('raven',1);
  cast(u); assert.ok(F.hasStatus(t,'fear'));
  step(); close(t.speedMul,.85);
  assert.equal(hit(a,t),15);
  a.x=u.x; B.attach(a,'raven',null,true);
  assert.ok(!B.activate(a),'no cascading panic spam');
}

// Same-colour copies must not multiply their auras. A second activation
// is available only after enough battle time, independent of frame rate.
{
  const [u,a,t]=duel('horn',null,false,780);
  B.attach(a,'horn',null,true);
  step();
  close(a.speedMul,1.12);
  assert.equal(a.st.filter(s=>s.id==='hornPace').length,1);
  cast(u);
  assert.ok(!B.activate(a));
  F.applyStatus(t,'stun',20,u);
  step(500); assert.ok(!B.activate(u));
  step(110); assert.ok(B.activate(u));
  assert.equal(u.banner.uses,2);
  assert.ok(F.resetBattle());
  assert.equal(F.startBattle(714),'ok');
  assert.ok(!B.activate(u),'stale controller cannot spend an old charge');
}
{
  const [u,a,t]=duel('lantern',0,true);
  assert.ok(!B.ready(u));
  a.hp=12; step();
  close(a.hp,12+80*.012*.2*1.5);
  const prior=a.hp;
  for (const s of ['burn','fear','frozen','stun','poison']) F.applyStatus(a,s,3,t);
  cast(u);
  close(a.hp,prior+24);
  assert.equal(a.st.length,0);
  B.attach(a,'lantern',null,true);
  assert.ok(!B.ready(a),'no burst stacking');
}
{
  const [u,a,t]=duel('lantern',1);
  a.hp=24; cast(u);
  assert.equal(hit(t,a),6);
}
{
  const [u,a,t]=duel('storm',0,true);
  u.moving=true; u.travelSpeed=110; B.tick(1);
  assert.equal(u.banner.charge,1);
  step(); close(a.rateMul,1.2);
  cast(u);
  assert.equal(u.banner.charge,0);
  assert.ok(t.buckle.x>0 && F.hasStatus(t,'stun'));
  assert.equal(t.hp,t.maxHp-52);
  assert.equal(a.hp,a.maxHp);
}
{
  const [u,a,t]=duel('storm',1);
  u.moving=true; u.travelSpeed=110; B.tick(1);
  assert.equal(u.banner.charge,.5);
  cast(u);
  assert.ok(t.buckle.x<0);
  assert.equal(t.hp,t.maxHp-54);
}

// Paired, CPU-only Sandbox battles exercise real auto decisions, timeouts
// and reset. A replay must make the same choices at the same instants.
function replay(d) {
  prepare();
  F.spawn(idFor(d.id),375,440,1);
  for(let i=0;i<4;i++) F.spawn('viking',425,375+i*45,1);
  for(let i=0;i<5;i++) F.spawn('knight',910,350+i*45,0);
  assert.equal(F.startBattle(1),'ok');
  const u=w.units[0];
  assert.equal(u.banner.id,d.id);
  assert.equal(u.banner.manual,false);
  F.test.run(100);
  assert.ok(w.result,d.id+' never finished');
  assert.ok(casts.length,d.id+' never activated');
  for (const c of casts) assert.ok(c.group.length && c.u===u);
  const trace=JSON.stringify([w.result.kind,w.result.winnerTeam,w.time,
    casts.map(c=>[c.id,c.time,c.group.map(a=>a.id)]),w.units.map(t=>[t.id,t.hp,t.x,t.y])]);
  assert.ok(F.resetBattle());
  assert.equal(w.units[0].banner.id,d.id);
  assert.equal(w.units[0].banner.uses,0);
  return trace;
}
for(const d of B.list) assert.equal(replay(d),replay(d));
assert.equal(load().FO.banners,undefined);
console.log('Banner tests passed · 7 shared banners · 14 paths · 7 deterministic Sandbox replays');

// Optional stress fixture with duplicate standards, transformations,
// summons, charges and ranged attacks. Compare real survivor positions.
if (process.argv.includes('--crowd')) {
  const ids=['knight','peasant','viking','mummy','banshee','boar','lizard','pikeman','shielder',
    'snowman','archer','wizard','vampire','troll','alchemist','witch','slime','ninja','ghost','harpy',
    'medic','zombie','valkyrie','crossbow','dryad','golem','minotaur','bomber','bee',
    'bearer','bearer_horn','bearer_wolf','bearer_storm','bearer_phoenix','bearer_lantern','bearer_raven'];
  prepare();
  for (let side=0;side<2;side++) for (let i=0;i<72;i++) {
    const x=side?1010+(i%6)*53:385-(i%6)*53, y=120+Math.floor(i/6)*56;
    F.spawn(ids[(i*7)%ids.length],x,y,side);
  }
  function crowd() {
    casts=[];
    assert.equal(F.startBattle(3589),'ok');
    w.dusk=100;
    F.test.run(101);
    assert.ok(w.result && w.units.every(u=>Number.isFinite(u.hp+u.x+u.y)));
    assert.equal(new Set(casts.map(c=>c.id)).size,7);
    return JSON.stringify([w.result.kind,w.result.winnerTeam,w.time,
      casts.map(c=>[c.u.id,c.id,c.time,c.group.map(t=>t.id)]),w.units.map(u=>[u.id,u.x,u.y,u.hp])]);
  }
  const trace=crowd();
  assert.ok(F.resetBattle());
  assert.equal(crowd(),trace);
  console.log('144-fighter replay passed · '+casts.length+' identical banner activations');
}
