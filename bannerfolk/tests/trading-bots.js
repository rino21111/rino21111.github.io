// node tests/trading-bots.js
// Ryan's trading bots (shipsBots and tradingBot in js/mechanics.js): deploys, a bad one and its rollback,
// what happens to the bots when he falls, and the flash crash.
'use strict';
const assert=require('node:assert/strict');
const {FO}=require('../lab/node/sim.js').load(),W=FO.world;
const p=FO.units.ryan.traits.map(t=>t.p||t[1]).find(q=>q&&q.crashBots),usual={...p};
const bots=()=>W.units.filter(u=>u.alive&&/^tradebot/.test(u.def.id));
const step=s=>{const end=W.time+s;while(W.mode==='running'&&W.time<end)FO.step(FO.DT);};
// Big, harmless crowds on both sides keep the battle going while the bots are watched.
function setup(ryans,set){
  if(W.mode!=='edit')FO.resetBattle();
  W.units.length=0;Object.assign(p,usual,set);
  for(let i=0;i<ryans;i++)FO.spawn('ryan',400,200+i*40,0);
  FO.spawn('ogre',340,300,0);
  for(let i=0;i<2;i++)FO.spawn('ogre',800,250+i*90,1);
  W.rebuildGrid();FO.pickSeed=()=>7;
  assert.equal(FO.startBattle(),'ok');
  for(const u of W.units)if(u.def.id!=='ryan')u.hp=u.maxHp=1e6;else u.hp=u.maxHp=1e5;
}
function until(test,limit=40){for(let t=0;t<limit&&!test();t+=.05)step(.05);assert(test(),'never happened: '+test);}
const quiet={bad:0,crashBots:1e9};

setup(1,quiet);
step(20);
const [ryan]=W.units;
assert(ryan.ts.shipped>=2);
assert(bots().length>0&&bots().length<=usual.max);
assert(bots().every(b=>b.team===0&&b.side===0&&b.def.id==='tradebot'&&b.ts.owner===ryan));
FO.kill(ryan,null);
assert.equal(bots().length,0,'his bots shut down with him');

// The first release is always good, the next is not. The rogue ones hit both armies, then come back.
setup(1,{bad:1,crashBots:1e9});
until(()=>bots().length);
assert(bots().every(b=>b.side===0));
until(()=>bots().some(b=>b.side==='rogue'));
assert(bots().every(b=>b.def.id==='tradebot_bad'&&b.team===0));
const hurt=new Set(),damage=FO.damage;
FO.damage=(t,n,src,o)=>{if(src?.side==='rogue')hurt.add(t.team);return damage(t,n,src,o);};
until(()=>hurt.has(0));
FO.damage=damage;
until(()=>!W.units[0].ts.rollback);
assert(bots().every(b=>b.side===0&&b.def.id==='tradebot'),'rolled back');

// A Ryan who falls mid-incident leaves them running, but not for long.
setup(1,{bad:1,crashBots:1e9});
until(()=>bots().some(b=>b.side==='rogue'));
FO.kill(W.units[0],null);
assert(bots().length>0);
step(4.2);
assert.equal(bots().length,0);

// Enough bots from enough Ryans. Every one goes at once, and trading halts.
setup(4,{bad:0,every:1});
until(()=>bots().length>=usual.crashBots&&bots().every(b=>b.side==='rogue'));
const halted=bots().length;step(2);
assert(bots().length<=halted,'nobody deploys during a crash');
step(2.5);
assert(bots().every(b=>b.side===0));
step(8);
assert(bots().every(b=>b.side===0),'one crash at a time');
// Two Ryans are never enough, however many bots they run. (Sturdy ones, so that the ogres don't thin them out.)
const {hp}=FO.units.tradebot;FO.units.tradebot.hp=1e5;
setup(2,{bad:0,every:1,max:10});
step(15);
assert(bots().length>=usual.crashBots&&bots().every(b=>b.side===0));
FO.units.tradebot.hp=hp;

// Whole battles end with an army winning, never with a rogue bot left holding the field.
Object.assign(p,usual);
for(let s=1;s<=25;s++){
  if(W.mode!=='edit')FO.resetBattle();
  W.units.length=0;
  for(let i=0;i<5;i++){FO.spawn('ryan',450,200+i*40,0);FO.spawn(s%2?'ryan':'viking',750,200+i*40,1);}
  W.rebuildGrid();FO.pickSeed=()=>s*31;assert.equal(FO.startBattle(),'ok');
  step(150);
  assert.notEqual(W.mode,'running','battle '+s+' never ended');
}
console.log('Trading bots passed: deploys, bad deploy, rollback, shutdown, flash crash and 25 whole battles');
