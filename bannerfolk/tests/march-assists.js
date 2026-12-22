// Exercise direct hits, the real delayed effect and the existing March draft.
'use strict';
const assert=require('node:assert/strict');
const {load,seedAt}=require('../lab/marchsim');
const {FO:F,fight}=load({banners:true,openings:!process.argv.includes('--prior')});
const C=F.marchCompany, A=F.marchAssists, w=F.world;
const melee=id=>F.units[id].attack.type==='melee';
const calls=[];
F.on('march-assist',(a,b,t,k)=>calls.push([a.tag,b.tag,k]));
function start(id,extra,rank=1){
  F.clearField();w.nextId=1;
  const crew=['axeman',id,extra].filter(Boolean).map((id,i)=>{
    const p={uid:i+1,id,joined:1,steps:i===1?rank:1,x:i?340:500,y:370+i*60};
    F.spawn(id,p.x,p.y,1).tag=p.uid;
    return p;
  });
  F.spawn('mummy',620,370,0);
  F.spawn('mummy',671,370,0);
  w.rebuildGrid();
  assert.equal(C.fight({crew,seed:seedAt(9),field:6}),'ok');
  calls.length=0;
  const u=w.units;
  for(const a of u)a.cd=10;
  return [u[0],u[1],u.at(-2),u.at(-1),u[2]];
}
function strike(u,t,o={direct:true,charge:1}){
  F.damage(t,5,u,{pure:true,...o});
}
const settle=()=>{for(let i=0;i<7;i++)F.step(F.DT);};
const shot=F.marchOpenings?72:90;
assert.equal(A.force('pierce',1,3),shot);
assert.equal(A.force('pierce',2,3),2*shot);
assert.equal(A.force('pierce',3,3),3*shot);
for(const [id,type] of Object.entries({longbow:'pierce',snow_blizzard:'chill',firewizard:'blast',necro_lord:'drain',priest:'heal'})){
  const [u,r,t,b]=start(id);
  u.hp-=150;
  const hp=u.hp;
  strike(u,t);
  const victim=t.hp;
  assert.equal(calls.length,0,'allow the first hit to resolve');
  settle();
  assert.deepEqual(calls,[[1,2,type]],id);
  assert.equal(r.assist.count,1);
  assert.equal(u.assist.count,1);
  if(type==='chill')assert.ok(F.hasStatus(t,'chill'));
  if(type==='blast')assert.ok(b.hp<b.maxHp);
  if(type==='pierce')assert.equal(victim-t.hp,shot);
  if(type==='drain')assert.ok(u.hp>hp && t.hp<victim);
  if(type==='heal'){assert.equal(u.hp-hp,shot);assert.equal(t.hp,victim);}
  strike(u,t);settle();
  assert.equal(calls.length,1,'no instant second reply');
}
{
  const [u,r,t,b,ar]=start('longbow','snow_blizzard');
  strike(u,t);strike(u,b);settle();
  assert.equal(calls.length,1,'only one assist per swing');
  w.time=A.recovery+.05;
  r.x=u.x-A.range-10;
  strike(u,b);settle();
  assert.deepEqual(calls.at(-1),[1,ar.tag,'chill'],'next available ally responds');
}
for(const stop of ['distance','death','stun','side','reserve','untrained','summon','shot','splash','reply','friendly']){
  const [u,r,t]=start('longbow');
  if(stop==='untrained')delete u.assist;
  if(stop==='summon')delete r.tag;
  if(stop==='friendly')t.side=1;
  if(stop==='reserve')r.marchTactic={order:'reserve',until:3};
  if(stop==='shot')strike(u,t,{direct:true,shot:true,charge:1});
  else if(stop==='splash')strike(u,t,{blast:true});
  else if(stop==='reply')strike(u,t,{bonus:true});
  else if(stop==='summon'){
    const summoned=F.spawn('axeman',480,500,1);
    strike(summoned,t);
  }else strike(u,t);
  if(stop==='distance')r.x=100;
  if(stop==='death')F.kill(r,null);
  if(stop==='stun')F.applyStatus(r,'stun',1,t);
  if(stop==='side')r.side=0;
  settle();
  assert.equal(calls.length,0,stop);
}
F.resetBattle();F.startBattle(42);
assert.ok(w.units.every(u=>!u.assist),'no sandbox assist');
let drafts=0;
for(let i=0;i<120;i++){
  const seed=seedAt(i);
  const s={seed,crew:C.starts(seed)[i%3].crew,history:[]};
  for(s.field=2;s.field<=19;s.field++){
    const before=JSON.stringify(s),offers=C.options(s);
    assert.deepEqual(C.options(JSON.parse(before)),offers);
    assert.equal(JSON.stringify(s),before);
    const owners=[...new Set(offers.map(o=>o.uid).filter(Boolean))];
    const available=s.crew.filter(m=>F.treeChildren(m.id).length);
    assert.equal(owners.length,Math.min(2,available.length));
    if(available.some(m=>m.uid===s.pick))assert.ok(owners.includes(s.pick));
    if(new Set(available.map(p=>melee(p.id))).size===2)
      assert.equal(new Set(owners.map(id=>melee(s.crew[id-1].id))).size,2);
    for(const p of offers)assert.equal(A.style(p.id)==='melee',melee(p.id),p.id);
    C.apply(s,offers[(i*29+s.field*7)%offers.length],offers);
    drafts++;
  }
}
const crew=C.starts(60)[0].crew;
for (const p of crew){p.steps=1;p.id=F.treeChildren(p.id)[0];}
const state={field:6,seed:60,crew,banner:'oak'},land=F.marchFields.route(6,60);
function replay(){
  calls.length=0;
  const score=fight(structuredClone(state),land);
  return {score,calls:calls.slice()};
}
const first=replay();
assert.ok(first.calls.length);
assert.deepEqual(replay(),first);
assert.equal(load({banners:true,assists:false}).FO.marchAssists,undefined);
console.log('March assists passed. Five effects, ranks, interruptions, replay, sandbox isolation and '+drafts+' drafts.');
