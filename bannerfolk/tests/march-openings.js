// The March's follow-ups use the actual status, attack and steering code.
'use strict';
const assert=require('node:assert/strict');
const {load,seedAt}=require('../lab/marchsim');
const prior=process.argv.includes('--prior');
const {FO:F}=load({banners:true,finishers:!prior});
const C=F.marchCompany,w=F.world,O=F.marchOpenings,A=F.marchAssists;
const calls=[],contacts=[],ordinary=[];
F.on('march-opening',(u,v,t,k)=>calls.push({u,v,t,k,reply:v.reply,at:w.time}));
F.on('march-follow',(u,v,t,k)=>contacts.push({u,v,t,k,n:calls.findLast(c=>c.t===t&&c.v===v).reply.damage,at:w.time}));
F.on('march-assist',(...a)=>ordinary.push(a));
const steps=n=>{for(let i=0;i<n;i++)F.step(F.DT);};
function setup(a='shield_basher',b='axeman',third,enemy='mummy',order) {
  F.clearField();w.nextId=1;
  const crew=[a,b,third].filter(Boolean).map((id,i)=>{
    const p={uid:i+1,id,joined:1,steps:F.units[id].tree.tier||0,x:[491,428,425][i],y:[365,410,320][i]};
    if(i===1&&order)Object.assign(p,{order,guard:1});
    F.spawn(id,p.x,p.y,1).tag=p.uid;
    return p;
  });
  F.spawn(enemy,538,385,0);
  w.rebuildGrid();
  assert.equal(C.fight({crew,seed:seedAt(20),field:6}),'ok');
  for(const u of w.units)u.cd=10;
  // Deployment rebuilds the roster. Projectiles collide with the live
  // fighter, never the preview that originally occupied the same spot.
  const t=w.units.find(o=>o.team===0);
  t.hp=t.maxHp=3000;
  calls.length=contacts.length=ordinary.length=0;
  return [w.units[0],w.units[1],t,third&&w.units[2]];
}
assert.deepEqual([...O.links('shield_basher','viking_seawolf')],['down']);
assert.deepEqual([...O.links('shield_basher','cub_lioness')],['down']);
assert.deepEqual([...O.links('shield_basher','lion')],[]);
assert.deepEqual([...O.links('pike_impaler','monkey_baboon')],['bleed']);
assert.deepEqual([...O.links('shield_pavise','axeman')],[]);
for(const [src,id,status,kind] of [
 ['shield_basher','axeman','stun','down'],['monkey_chimp','cub_lioness','stun','down'],
 ['crossbow_arbalest','vamp_drinker','pinned','bleed'],['boar_warthog','monkey_baboon','bleed','bleed']
]){
  const [u,v,t]=setup(src,id);
  F.applyStatus(t,status,1.5,u);
  assert.equal(v.reply?.t,t,src);assert.equal(v.reply.k,kind);
  const start={x:v.x,y:v.y};
  F.applyStatus(t,status,1.6,u);
  assert.equal(calls.length,1);
  steps(5);
  assert.equal(contacts.length,0,'must wind up');
  assert.ok(Math.hypot(v.x-start.x,v.y-start.y)<48,'no teleport');
  steps(42);
  assert.equal(contacts.length,1,id);
  const hit=contacts[0];
  assert.equal(hit.t,t);assert.equal(hit.v,v);assert.equal(hit.u,u);
  assert.ok(hit.at>=.16 && hit.at<=.94);
  assert.ok(hit.n>0);
  assert.equal(v.firedT,hit.at,'actual attack');
  assert.equal(v.assist.count,1);assert.equal(u.assist.count,1);
  assert.equal(v.assist.next,A.recovery);assert.equal(u.assist.next,A.recovery);
  F.applyStatus(t,status,.6,u);
  assert.equal(calls.length,1,'both share recovery');
}
for(const order of ['hold','guard','reserve']){
  const [u,v,t]=setup('shield_basher','axeman',null,'mummy',order);
  assert.equal(v.marchTactic.order,order);
  F.applyStatus(t,'stun',1,u);
  assert.equal(v.reply,undefined);
}
for(const why of ['range','immune','absent','untrained','order','hunt','stunned','buckle','friendly','short']){
  const [u,v,t]=setup('boar_warthog',why==='untrained'?'monkey':'monkey_baboon',null,why==='immune'?'golem':'mummy');
  if(why==='range')v.x=120;
  if(why==='absent')v.alive=false;
  if(why==='order')v.marchOrder={x:130,y:300};
  if(why==='hunt')v.bannerHunt={until:5};
  if(why==='stunned')F.applyStatus(v,'stun',1,t);
  if(why==='buckle')v.buckle={};
  if(why==='friendly')t.side=u.side;
  F.applyStatus(t,'bleed',why==='short'?.1:2,u);
  assert.equal(calls.length,0,why);
}
for(const why of ['cure','vanish','command','change side']){
  const [u,v,t]=setup();
  F.applyStatus(t,'stun',1,u);
  assert.ok(v.reply);
  if(why==='cure')F.clearStatus(t,'stun');
  if(why==='vanish')t.untargetable=true;
  if(why==='command')v.marchOrder={x:160,y:410};
  if(why==='change side')v.side=t.side;
  steps(1);
  assert.ok(!v.reply,why);
  assert.equal(contacts.length,0);
  assert.ok(u.assist.next<=w.time && v.assist.next<=w.time);
}
{
  const [u,v,t,r]=setup('shield_basher','axeman','longbow');
  F.damage(t,8,u,{direct:true,charge:1});
  steps(45);
  assert.equal(contacts.length,1,'the bash gets first refusal');
  assert.equal(ordinary.length,0,'no double spend');
  assert.equal(r.assist.count,0);
}
{
  const [u,v,t,r]=setup('shield_basher','axeman','longbow');
  v.x=100;
  F.damage(t,8,u,{direct:true,charge:1});steps(8);
  assert.equal(ordinary.length,1,'ordinary fallback');
}
{
  const [u,v,t,z]=setup('shield_basher','pike_impaler','monkey_baboon');
  F.applyStatus(t,'stun',1,u);steps(39);
  assert.ok(F.hasStatus(t,'pinned'));
  if(!prior){
    assert.equal(calls.length,2);
    assert.equal(calls[1].u,v);assert.equal(calls[1].v,z);assert.equal(calls[1].t,t);
    steps(36);
    assert.equal(contacts.length,2);assert.equal(z.assist.count,1);
    assert.equal(v.assist.count,2);assert.equal(u.assist.count,1);
    assert.ok(contacts[1].at-contacts[0].at>=.249);
    assert.equal(z.assist.next,calls[1].at+A.recovery);
    assert.equal(contacts[1].at,z.firedT);
  }else{
    assert.equal(calls.length,1,'a reply cannot trigger another free reply');
    assert.equal(contacts.length,1);assert.equal(z.assist.count,0);
    assert.equal(z.target,t);
  }
}
{
  const [u,v,t,z]=setup('shield_basher','axeman','cub_lioness');
  F.applyStatus(t,'stun',1,u);
  assert.equal(calls.length,1);
  steps(44);
  assert.equal(contacts.length,1);
  assert.equal(v.assist.count+z.assist.count,1);
}
if(!prior){
  const bites=[];
  F.on('march-bite',(u,p,v,t)=>bites.push({u,p,v,t}));
  assert.ok(O.trio('boar_warthog','crossbow_arbalest','monkey_baboon'));
  assert.ok(!O.trio('monkey_baboon','crossbow_arbalest','monkey_baboon'));
  assert.ok(!O.trio('boar_warthog','pike_impaler','monkey_chimp'));
  for(const reason of ['order','expiring pin','vanish','stun','switch']){
    const [u,p,t,v]=setup('shield_basher','pike_impaler','vamp_drinker');
    F.applyStatus(t,'stun',1,u);
    for(let i=0;i<45&&!v.reply;i++)steps(1);
    assert.ok(v.reply?.chain?.landed,reason);
    const next=p.assist.next;
    if(reason==='order')v.marchOrder={x:50,y:30};
    if(reason==='expiring pin')F.clearStatus(t,'pinned');
    if(reason==='vanish')t.untargetable=true;
    if(reason==='stun')F.applyStatus(v,'stun',1.4,t);
    if(reason==='switch')v.side=t.side;
    // Stun suspends steering entirely. Let the chase window elapse.
    steps(reason==='stun'?70:3);
    assert.ok(!v.reply,reason);
    assert.equal(contacts.length,1,reason);
    assert.equal(p.assist.next,next);assert.equal(u.assist.next,next);
    assert.ok(v.assist.next<=w.time);
  }
  assert.equal(bites.length,0);
  {
    // A wounded target can be pinned, even when the opener can bite.
    // One fighter cannot play both parts.
    const [u,p,t]=setup('vamp_drinker','pike_impaler');
    F.applyStatus(t,'bleed',1.8,u);
    steps(75);
    assert.equal(contacts.length,1);assert.equal(bites.length,0);
  }
  for(const pin of ['crossbow_arbalest','pike_impaler']){
    const [u,p,t,v]=setup('boar_warthog',pin,'vamp_drinker');
    bites.length=0;F.applyStatus(t,'bleed',2,u);
    assert.equal(calls[0].v,p);steps(90);
    assert.equal(bites.length,1,pin);
    assert.deepEqual(bites[0],{u,p,v,t});
    assert.equal(contacts.length,2,'no fourth attack after a bleeding bite');
    assert.equal(calls.length,2);
    assert.ok(contacts[1].n>contacts[0].n);
  }
  for(const why of ['cure','dodge']){
    const [u,p,t,v]=setup('shield_basher','crossbow_arbalest','monkey_baboon');
    bites.length=0;
    F.applyStatus(t,'stun',1.2,u);
    steps(11);
    assert.ok(w.shots.some(s=>s.src===p&&s.action.opening?.t===t));
    if(why==='cure')F.clearStatus(t,'stun');
    else t.untargetable=true;
    steps(42);
    assert.equal(bites.length,0,why);
    assert.equal(contacts.length,0,why);
    assert.ok(!v.reply);
  }
  {
    // Keep the same two immediate partners. A second body is necessary
    // even if the first actor could supply the final attack too.
    const [u,p,t,v]=setup('vamp_drinker','pike_impaler','vamp_drinker');
    F.applyStatus(t,'bleed',2,u);steps(90);
    assert.equal(bites.length,1);
    assert.deepEqual(bites[0],{u,p,v,t});
  }
  for(const why of ['reserve','untrained','distant','spent','immune']){
    const [u,p,t,v]=setup('shield_basher','pike_impaler',why==='untrained'?'monkey':'monkey_baboon',
      why==='immune'?'golem':'mummy');
    bites.length=0;
    if(why==='reserve')v.marchTactic={order:'reserve',until:8};
    if(why==='distant')v.x=90;
    if(why==='spent')v.assist.next=2;
    F.applyStatus(t,'stun',1.2,u);steps(64);
    assert.ok(!calls.some(a=>a.v===v),why);
    assert.equal(bites.length,0,why);
  }
  for(const packed of [true,false]){
    const [u,p,t,z]=setup('shield_basher','pike_impaler','axeman');
    p.x=502;p.y=407;
    if(packed){
      F.spawn('mummy',567,370,0);F.spawn('mummy',590,392,0);w.rebuildGrid();
    }
    F.applyStatus(t,'stun',1.2,u);
    assert.equal(calls.length,1);
    assert.equal(calls[0].v===z,packed,'crowds favour the swing');
  }
}
F.clearField();
const a=F.spawn('shield_basher',410,380,1),b=F.spawn('axeman',368,330,1),t=F.spawn('mummy',450,380,0);
w.rebuildGrid();F.startBattle(44);
F.applyStatus(t,'stun',1,a);assert.ok(!a.openers&&!b.reply);
const legacy=load({banners:true,openings:false}).FO;
assert.ok(!legacy.flags.marchOpenings && !legacy.marchOpenings);
assert.equal(legacy.marchAssists.force('pierce',1,2),90);
console.log('March knockdowns, wounds, pursuit, interruptions, recovery, orders and isolation passed.');
