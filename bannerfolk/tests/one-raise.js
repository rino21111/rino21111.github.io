// One raise a fight (?oneRaise=off): the company's banner has one call, which
// also saves the badly hurt. The Sandbox's bearers keep the ten-second one.
'use strict';
const assert=require('node:assert/strict');
const {engine}=require('../lab/discovery');
let n=0;const ok=(v,t)=>{assert(v,t);n++;};
const {F}=engine('answers');
process.env.ONERAISE='off';const old=engine('answers').F;delete process.env.ONERAISE;

// A bearer in the middle of five friends, far from one foe who never arrives.
function stage(F,id,{tag=true,hurt=0,upgrade=null,foes=1}={}){
  const w=F.world;F.clearField();w.nextId=1;w.ground={scene:0};w.touchTiles();w.rebuildGrid();
  const crew=['knight','viking','viking','pikeman','archer'].map((id,i)=>{const u=F.spawn(id,300+i*30,400+(i%2)*40,1);if(tag)u.tag=i+1;return u;});
  for(let i=0;i<foes;i++)F.spawn('knight',420+i*20,400,0);
  w.rebuildGrid();
  F.banners.attach(crew[0],id,upgrade,true);
  F.startBattle(5);
  const mine=w.units.filter(u=>u.team===1),lead=mine[0];
  if(!lead.banner)F.banners.attach(lead,id,upgrade,true);
  mine.slice(1,1+hurt).forEach(u=>{u.hp=u.maxHp*.4;});
  return {w,mine,lead,B:F.banners};
}
for(const id of F.banners.list.map(b=>b.id)){
  const {mine,lead,B,w}=stage(F,id,{hurt:3});
  assert.equal(B.hurt(lead).length,3,id);
  assert.ok(B.ready(lead),id+' can be raised for the hurt alone');
  const before=mine.map(u=>u.hp/u.maxHp);
  ok(B.activate(lead),id);
  for(const i of [1,2,3])assert.ok(mine[i].hp/mine[i].maxHp>=.99,id+' healed '+mine[i].hp/mine[i].maxHp);
  assert.equal(before[1],.4);assert.equal(lead.banner.saved,3);
  assert.ok(F.hasStatus(mine[1],'saved'));
  // Shielded for a while, and only the ones it saved.
  const hp=mine[1].hp,free=mine[4].hp;
  F.damage(mine[1],20,w.units.find(u=>u.team===0),{});F.damage(mine[4],20,w.units.find(u=>u.team===0),{});
  assert.ok(hp-mine[1].hp<(free-mine[4].hp)*.5+1e-6,id+' guards those it saved');
  // And that was it.
  assert.equal(B.remaining(lead),Infinity);
  w.time+=60;mine[1].hp=1;
  ok(!B.ready(lead)&&!B.activate(lead)&&lead.banner.uses===1,id+' is spent');
}
// Half health is the line.
{const {mine,lead,B}=stage(F,'oak');mine[1].hp=mine[1].maxHp*.51;ok(!B.hurt(lead).length);mine[1].hp=mine[1].maxHp*.5;ok(B.hurt(lead).length===1);
 mine[1].x+=900;ok(!B.hurt(lead).length,'out of reach');}
// A leader who falls with it unspent spends it going down, once, and stays down.
{const {mine,lead,B}=stage(F,'oak',{hurt:2});let calls=0;F.on('banner',()=>calls++);
 F.kill(lead,null);
 ok(!lead.alive&&calls===1&&lead.banner.uses===1);ok(mine[1].hp/mine[1].maxHp>.99&&mine[2].hp/mine[2].maxHp>.99);}
{const {lead,B}=stage(F,'oak',{hurt:2});B.activate(lead);let calls=0;F.on('banner',()=>calls++);F.kill(lead,null);ok(calls===0,'not twice');}
// Left alone it waits for someone to be hurt, then goes.
{const {w,mine,lead}=stage(F,'horn');lead.banner.manual=false;for(let i=0;i<30;i++)F.step(F.DT);
 ok(lead.banner.uses===0,'nobody hurt yet');mine[2].hp=mine[2].maxHp*.3;for(let i=0;i<30;i++)F.step(F.DT);ok(lead.banner.uses===1);}
// Not the company's: as it always was.
{const {lead,B,w}=stage(F,'oak',{tag:false,hurt:3});ok(!B.hurt(lead).length&&B.activate(lead));ok(B.remaining(lead)===10&&!F.hasStatus(w.units[1],'saved'));}
{const {lead,B,mine}=stage(old,'oak',{hurt:3});ok(!B.hurt(lead).length&&B.activate(lead)&&B.remaining(lead)===10&&mine[1].hp/mine[1].maxHp===.4,'switched off');
 ok(old.banners.says(old.banners.get('oak'))===old.banners.get('oak').active);}
console.log('one-raise: '+n+' checks passed');
