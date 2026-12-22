// node tests/melee.js — melee cues follow the blow that actually landed.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
process.env.SVG_FLAGS = 'coherence:on,buckle:on,exchanges:on,ranks:on,fine:on,meleeRead:on';
const { FO:F } = require('../lab/node/sim.js').load(), w = F.world;
F.pickSeed = () => 81;
F.fine = { vfx: { reduced:false } };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/fine/melee.js'), 'utf8'), { window:{ FO:F } });
const melee = F.fine.melee;

function pair(id='knight', gap=32) {
  F.clearField();
  F.spawn(id,500,440,0);
  F.spawn('knight',500+gap,440,1);
  assert.equal(F.startBattle(),'ok');
  const [a,b] = w.units;
  a.cd = b.cd = 10;
  a.target = b;
  return [a,b];
}
function fire(a,b) {
  return a.def._atk.fire(a,b,a.def.attack,1,0,b.x-a.x);
}
function frame(tracked=null) {
  const snapshot = () => w.units.map(u => ({ ...u, ts:{...u.ts}, st:[...u.st] }));
  const before = snapshot();
  melee.begin(w.units,{ cam:{z:1}, tracked, hoverUnit:null },()=>true);
  assert.deepEqual(snapshot(),before,'rendering must leave the fighters and their order intact');
}
function linked(a,b) {
  assert.equal(melee.partner(a),b);
  assert.equal(melee.partner(b),a);
  assert.equal(melee.read(a).source,true);
  assert.equal(melee.read(b).source,false);
}
function unlinked(...units) {
  for (const u of units) assert.equal(melee.partner(u),undefined);
}

// A retarget before the next frame must not move the strike to a bystander.
{
  const [a,b] = pair(), c = F.spawn('knight',510,470,1);
  assert.ok(fire(a,b).damage>0);
  a.target = c;
  frame(a);
  linked(a,b);
  unlinked(c);
  w.mode = 'paused';
  for (let i=0; i<30; i++) frame(a);
  linked(a,b);
  w.mode = 'running';
  w.time += .4;
  frame(a);
  unlinked(a,b,c);
}

// A close-range attack from a custom AI uses the same contact clock.
{
  const [a,b] = pair('archer');
  assert.ok(F.contactAttack(a,b,11,{direct:true})>0);
  frame();
  unlinked(a,b);
  frame(b);
  linked(a,b);
  assert.ok(F.resetBattle());
  unlinked(a,b);
}

// A missed primary can still yield a successful swing through splash alone.
{
  const [a,b] = pair('ogre',45);
  b.untargetable = true;
  assert.equal(fire(a,b).landed,false);
  frame(a);
  unlinked(a,b);
  const c = F.spawn('knight',b.x,b.y+30,1);
  const r = fire(a,b);
  assert.ok(r.landed && !r.damage && r.splashHits===1);
  frame(a);
  unlinked(a,b,c);
}

// Projectiles and passive effects can both report direct damage.
{
  const [a,b] = pair('longbow',180);
  fire(a,b);
  for (let i=0; i<60 && b.hp===b.maxHp; i++) F.step(F.DT);
  assert.ok(b.hp<b.maxHp);
  frame(a);
  unlinked(a,b);
}
{
  const [a,b] = pair();
  assert.ok(F.damage(b,11,a,{direct:true})>0);
  frame(a);
  unlinked(a,b);
}

// Only neighbours should contribute to local density at normal zoom.
{
  const [a,b] = pair();
  frame();
  const sparse = melee.densityAt(a.x,a.y);
  const c = F.spawn('peasant',b.x,b.y+28,0);
  for (const dy of [-28,28]) for (const dx of [-28,0,32,60]) {
    if (dy>0 && dx===32) continue;
    F.spawn('peasant',a.x+dx,a.y+dy,dx<16 ? 0 : 1);
  }
  assert.ok(fire(a,b).damage>0);
  // Two simultaneous hits on one fighter get one cue. Tracking the
  // second attacker should select their own blow, even on a paused frame.
  assert.ok(F.contactAttack(c,b,11,{direct:true})>0);
  frame();
  const dense = melee.densityAt(a.x,a.y);
  assert.ok(sparse>=0 && sparse<dense && dense<=1);
  assert.equal(melee.densityAt(a.x+500,a.y),0);
  linked(a,b);
  unlinked(c);
  w.mode = 'paused';
  frame(c);
  linked(c,b);
  unlinked(a);
  c.unseen = true;
  frame(c);
  assert.equal(melee.read(c),undefined);
  linked(a,b);
}
// The body can leave the unit list before the renderer sees the hit.
// Preserve contact height and finish the cue on the same clock as sparks.
{
  const [a,b] = pair();
  b.z=20;
  const y=b.y-b.z;
  F.contactAttack(a,b,10000,{direct:true});
  assert.ok(!b.alive);
  w.mode='over';
  F.fine.action={clock:now=>w.time+now};
  const lastFrame = (dt) => {
    melee.begin([a],{cam:{z:1},tracked:a},()=>true,dt);
    const marks=[];
    melee.over({save(){},restore(){},fillRect(x,y,w,h){marks.push([x,y,w,h]);}});
    return marks;
  };
  const marks=lastFrame(0);
  assert.equal(melee.read(a).hit.by,y);
  assert.ok(marks.length && marks.flat().every(Number.isFinite));
  F.fine.vfx.reduced=true;
  assert.ok(lastFrame(.04).length<marks.length);
  assert.deepEqual(lastFrame(.4),[]);
  unlinked(a,b);
}
console.log('Melee contact attribution, expiry, pause, reset, lethal hits and local crowd density passed');
