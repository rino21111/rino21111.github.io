// node tests/ranks.js — generated formations, independent of the browser
// and of the example scenarios. Assert physical positions as well as cues.
'use strict';
const assert = require('node:assert/strict');
const {FO:F} = require('../lab/node/sim.js').load();
const w=F.world;
F.flags.buckle=F.flags.exchanges=F.flags.ranks=true;
F.pickSeed=()=>81;
let events;
F.on('rank',e=>{
  assert.equal(e.at,w.time);
  assert.ok(e.u.alive && e.side===e.u.side && Number.isFinite(e.x+e.y));
  events.push([e.kind,e.u.id,e.at,e.x,e.y,e.other?.id]);
});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function start(build,mode='teams') {
  if(w.mode!=='edit')F.resetBattle();
  events=[];
  F.loadScenario({build,mode});
  assert.equal(F.startBattle(),'ok');
  return w.units.slice();
}
function march(rows,angle=0,mode) {
  const x=Math.cos(angle), y=Math.sin(angle);
  return start(()=>{
    rows.forEach((id,i)=>{
      for(let j=-2;j<=2;j++){
        F.spawn(id,700-x*(105+i*52)-y*j*42,440-y*(105+i*52)+x*j*42,0);
      }
    });
    F.spawn('crypt',700+x*301,440+y*301,1);
  },mode);
}

function reserve(rows,angle) {
  const us=march(rows,angle);
  F.test.run(.4);
  const vacant={x:us[2].x,y:us[2].y};
  const reply=us[7], hp=reply.hp;
  F.kill(us[2]);
  let advance,second;
  while(w.time<2.4) {
    F.step(F.DT);
    if(F.ranks.state(reply)?.mode==='fill')advance??=w.time;
    if(us[12] && F.ranks.state(us[12])?.mode==='fill')second??=w.time;
    assert.ok(Math.hypot(reply.wantX,reply.wantY)<=1.000001);
    if(events.some(e=>e[0]==='filled'))break;
  }
  const gap=events.find(e=>e[0]==='gap'), filled=events.find(e=>e[0]==='filled');
  assert.equal(gap?.[1],reply.id,'nearest free reserve in the same file');
  assert.equal(filled?.[1],reply.id,rows[0]+' fill');
  assert.ok(advance && filled[2]-gap[2]>.3,'response takes travel time');
  assert.ok(dist(reply,vacant)<20,'replacement reached the front');
  assert.equal(reply.hp,hp);
  if(rows.length===3)assert.ok(second>advance+.2,'the next rank follows later');
  return [events,us.map(u=>[u.x,u.y,u.hp,u.cd])];
}
const mixed=['shielder','knight','pikeman'];
for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/3]) {
  const result=reserve(mixed,angle);
  assert.deepEqual(result,reserve(mixed,angle),'same seeded formation');
}
for(const id of ['peasant','mummy','viking','zombie','archer','wizard','crossbow','snowman'])
  reserve([id,id],.38);

// No reserve: neighbours narrow the frontage from opposite shoulders.
function thin(enabled) {
  F.flags.ranks=enabled;
  const us=march(['shielder']);
  F.test.run(.4);F.kill(us[2]);F.test.run(1.44);
  return dist(us[1],us[3]);
}
assert.ok(thin(false)>80 && !events.length);
assert.ok(thin(true)<49);
assert.ok(events.some(e=>e[0]==='filled' && e[5]!=null));

// Archers cannot be promoted through a melee line. Stunned reserves
// cannot claim the vacancy and unrelated companies never answer it.
{
  const us=march(['shielder','knight','archer']);
  F.test.run(.4);
  F.applyStatus(us[7],'stun',3);
  F.kill(us[2]);
  F.test.run(1);
  const id=events.find(e=>e[0]==='gap')?.[1];
  assert.ok(id && id!==us[7].id && id<=10);
}
{
  const us=start(()=>{
    F.spawn('viking',580,440,0);
    for(let i=-2;i<=2;i++)F.spawn('shielder',480,440+i*38,0);
    F.spawn('crypt',995,440,1);
  });
  F.test.run(.3);F.kill(us[0]);F.test.run(1.5);
  assert.ok(!events.some(e=>e[0]==='gap'));
}
for(const id of ['boar','ninja','valkyrie','ogre','medic']) {
  const us=march([id]);F.test.run(.24);
  assert.ok(us.every(u=>!F.ranks.state(u)),id+' stays independent');
}
const solo=march(['knight'],0,'ffa');
F.test.run(.2);
assert.ok(solo.every(u=>!F.ranks.state(u)));

// A genuine obstacle in a custom field separates two neighbours,
// then closes behind them. There is no scripted split or rally.
function divide(enabled) {
  F.flags.ranks=enabled;
  const us=start(b=>{
    b.box('wall',25,20,28,24);
    for(let i=0;i<8;i++)F.spawn('shielder',410,300+40*i,0);
    F.spawn('crypt',1160,440,1);
  });
  let widest=0;
  while(w.time<7){
    F.step(F.DT);
    widest=Math.max(widest,dist(us[3],us[4]));
    assert.ok(us.every(u=>w.fits(u.x,u.y,u.def.r-.1)));
  }
  return [widest,dist(us[3],us[4]),events];
}
const [widest,joined,marks]=divide(true);
assert.ok(widest>99 && joined<52,'clear the wall and reform');
const split=marks.find(e=>e[0]==='split'),rally=marks.find(e=>e[0]==='rally');
assert.ok(split && rally && rally[2]>split[2]+1 && rally[3]>560);
assert.ok(!divide(false)[2].length);
F.flags.ranks=true;

// A turn that reverses the starting heading with a lava detour. Group
// steering must yield to the player's path and the navigator's waypoints.
{
  const us=start(b=>{
    b.box('lava',31,15,35,27);
    for(let j=-1;j<=1;j++)F.spawn('shielder',400,440+j*38,0);
    F.nature.set(F.spawn('peasant',1090,440,1),'territorial');
    w.orders.push({pts:[[400,440],[180,440],[490,440]]});
  });
  F.test.run(2);
  assert.ok(us[1].x<345 && !F.ranks.state(us[1]));
  F.test.run(32);
  assert.ok(w.lastDamageT,'regroup must not loop across lava');
  F.resetBattle();
  assert.ok(us.every(u=>!F.ranks.state(u)));
}
console.log('Rank tests passed for rotations, reserves, spacing, roles, obstacles, orders, deterministic rematches and rollback');
