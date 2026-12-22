// Run with --legacy to put the same deployments through the old rules.
'use strict';
const assert=require('node:assert/strict');
const legacy=process.argv.includes('--legacy');
const {FO:F}=require('../lab/marchsim').load({legacy});
const C=F.marchCompany,S=F.marchStrategy,w=F.world;
assert.equal(!!S,!legacy);

// Only basic attacks are held back. The seeded battle, training, targets,
// trait hooks, damage, statuses and cooldowns run in the real simulation.
function start(id,foes,pick=2) {
  F.clearField();
  const crew=[{uid:1,id:'viking',x:445,y:400,joined:1,steps:0},
              {uid:2,id,x:500,y:400,joined:2,steps:0}];
  for (const p of crew) F.spawn(p.id,p.x,p.y,1).tag=p.uid;
  for (const [type,dx,dy=0] of foes) F.spawn(type,500+dx,400+dy,0);
  w.rebuildGrid();
  assert.equal(C.fight({seed:91,field:2,crew,pick}),'ok');
  const [ally,lead,...targets]=w.units;
  for (const u of w.units) {
    u.cd=10;
    const expected=!legacy && u.tag && u.tag===pick ? S.counter(u.def.id) : undefined;
    assert.equal(u.def.marchOrder,expected,'wrong fighter led the manoeuvre');
  }
  assert.equal(lead.maxHp,C.stats(crew[1]).hp);
  assert.equal(ally.maxHp,F.units.viking.hp);
  return {lead,ally,targets};
}
function checkHit(target,stun=true) {
  assert.equal(target.hp<target.maxHp,!legacy,target.def.id+' damage');
  assert.equal(F.hasStatus(target,'stun'),!legacy && stun,target.def.id+' stun');
}
const untouched=u=>assert.equal(u.hp,u.maxHp,'unexpected damage to '+u.def.id);
function count(lead,n) {
  assert.equal(lead.marchCount||0,legacy?0:n,lead.def.name+' counter tally');
}

// Check that the scout uses the same roles as the combat hooks and
// that lone infantry never displace a useful second forecast.
if (S) {
  const scouts=ids=>S.threats({foes:ids.split(' ').map(id=>({id}))});
  for (const [role,id] of Object.entries({rush:'lancer',heavy:'golem',volley:'longbow',
    flight:'harpy',magic:'frostwizard',swarm:'viking'})) {
    const [group]=scouts([id,id,id].join(' '));
    assert.equal(group.id,role);
    assert.equal(group.count,3);
    assert.equal(group.label,S.tactics[role].target);
  }
  const groups=scouts('viking viking wizard golem golem');
  assert.deepEqual(Array.from(groups,t=>t.id),['heavy','magic']);
}

// Detect leaked hooks on shared forms even if they have no targets in
// the next fight. A seeded restore recreates the deployed copies.
const bases=['viking','pikeman','boar','archer','wizard','knight'].map(id=>F.prepUnit(F.units[id]));
const signatures=()=>bases.map(d=>[d.hp,d.marchPower,d.marchOrder,d._onUpdate.length,d._onDamaged.length]);
const original=signatures();

// Brace stops rushers in range once each. A second pass cannot farm hits.
{
  const {lead,targets:[a,b,c,d]}=start('pikeman',[
    ['boar',100],['lancer',100,50],['boar',320],['viking',80,-50]]);
  F.step(F.DT);
  checkHit(a); checkHit(b); untouched(c); untouched(d);
  F.test.run(.25);
  count(lead,2);
}

// Sunder targets the biggest eligible fighter, even behind a closer one.
{
  const {lead,targets:[small,big,far]}=start('boar',[
    ['knight',100],['golem',170],['ogre',420]]);
  F.step(F.DT);
  checkHit(big,false); untouched(small); untouched(far); count(lead,1);
  const hp=big.hp;
  F.test.run(.25);
  assert.equal(big.hp,hp,'Sunder repeated during cooldown');
}

// Sweep needs three nearby infantry. A mixed group and a distant third
// infantry fail until the third closes the gap.
{
  const {lead,ally,targets:[a,b,c,other]}=start('viking',[
    ['viking',120],['viking',120,42],['viking',120,205],['archer',120,-42]]);
  F.step(F.DT);
  for (const t of [a,b,c,other]) untouched(t);
  count(lead,0);
  c.y=482;
  F.test.run(.2);
  for (const t of [a,b,c]) checkHit(t);
  untouched(other); untouched(ally); count(lead,3);
}

// Snare and Disrupt affect only the three nearest matching enemies.
for (const [id,foe] of [['archer','harpy'],['wizard','wizard']]) {
  const {lead,targets:[fourth,a,b,c,wrong]}=start(id,[
    [foe,210],[foe,145],[foe,100,45],[foe,105,-45],['boar',75]]);
  F.step(F.DT);
  for (const t of [a,b,c]) checkHit(t);
  untouched(fourth); untouched(wrong); count(lead,3);
  const {targets:[far]}=start(id,[[foe,600]]);
  F.step(F.DT);
  untouched(far);
}

// Cover protects close allies against arrows and siege fire. A regular
// blast and a melee hit still do full damage. Losing the leader ends it.
{
  const {lead,ally,targets:[archer,engine]}=start('knight',[['archer',180],['catapult',350]]);
  const hit=(src,opts)=>F.damage(ally,20,src,opts);
  assert.equal(hit(archer,{direct:true,shot:true}),legacy?20:3);
  assert.equal(hit(engine,{blast:true}),legacy?20:3);
  // A hex suppresses the order while its owner is a frog. Both the
  // owner and an untrained starter must recover their private hooks.
  F.morph(lead,'frog');
  assert.equal(hit(archer,{shot:true}),20);
  F.morph(lead,'knight');
  assert.equal(hit(archer,{shot:true}),legacy?20:3);
  F.morph(ally,'frog');
  F.morph(ally,'viking');
  assert.equal(hit(archer,{shot:true}),legacy?20:3);
  assert.equal(hit(archer,{blast:true}),20);
  assert.equal(hit(archer,{direct:true}),20);
  const x=ally.x;
  ally.x=100;
  assert.equal(hit(archer,{shot:true}),20);
  ally.x=x;
  F.kill(lead,archer);
  assert.equal(hit(archer,{shot:true}),20);
  count(lead,4);
}

// No reward on the opening field. Previous picks, including a trained
// copy of the same fighter, cannot keep an active order in a new fight.
for (const pick of [null,1]) {
  const {targets:[rusher]}=start('pikeman',[['boar',110]],pick);
  F.step(F.DT);
  untouched(rusher);
}
F.clearField();
assert.deepEqual(signatures(),original,'an order or training leaked to the sandbox');
console.log(legacy?'Legacy March passed without manoeuvres.':'March passed all six manoeuvres.',
  'Checked targeting, range, cooldowns, damage, statuses and isolation.');
