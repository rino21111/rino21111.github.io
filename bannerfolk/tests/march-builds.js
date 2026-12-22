// Company builds go through the same deployment, hits, status hooks, steering
// and weapon recovery as the game. No direct calls to the build effects.
'use strict';
const assert=require('node:assert/strict');
const {engine}=require('../lab/discovery');
const pairs={
  wall:['shield_pavise','archer_marksman'],
  heal:['viking_seawolf','priest'],
  down:['shield_spiked','cub_lioness'],
  bleed:['crossbow_arbalest','monkey_baboon']
};
function harness(enabled){
  const {F}=engine(enabled);
  const {marchCompany:C,marchLeader:L,world:w}=F;
  const builds=[],hits=[],assists=[],follows=[];
  F.on('march-build',(u,v,t,k)=>builds.push({u,v,t,k,at:w.time}));
  F.on('march-follow',(u,v,t,k)=>follows.push({u,v,t,k,at:w.time}));
  F.on('march-assist',(u,v)=>assists.push({u,v}));
  F.on('hit',(t,n,u,o)=>hits.push({t,n,u,o}));
  function start(k,{ids=pairs[k],paid,order,discovery=true,enemy='archer',allies=[],foes=[],distance=115}={}){
    L.clear();F.clearField();w.nextId=1;
    const crew=[[ids[0],493,360],[ids[1],540-distance,390],...allies].map(([id,x,y],i)=>{
      const p={uid:i+1,id,x,y,joined:1,steps:paid?.[i]??F.units[id].tree.tier};
      if(i===1&&order)Object.assign(p,{order,guard:1});
      F.spawn(id,x,y,1).tag=p.uid;
      return p;
    });
    F.spawn(enemy,540,390,0);
    for(const [x,y] of foes)F.spawn('archer',x,y,0);
    w.rebuildGrid();
    const s={seed:70831,field:6,crew};
    if(discovery)s.discovery=F.discovery.snapshot(F.discovery.read());
    assert.equal(C.fight(s),'ok');
    builds.length=hits.length=assists.length=follows.length=0;
    // Suppress unrelated attacks. A real opening still steers and spends
    // its swing. Large enemy HP lets us inspect the entire damage path.
    for(const actor of w.units){
      actor.cd=10;
      if(actor.team===0)actor.hp=actor.maxHp=4000;
    }
    const [u,v,...friends]=w.units.filter(a=>a.team===1);
    const [t,...others]=w.units.filter(a=>a.team===0);
    if(k==='heal')u.hp=u.maxHp*.45;
    const strike=(extra={})=>{
      const blow={direct:true,charge:1,...extra};
      if(k==='wall'||k==='heal')return F.damage(u,10,t,blow);
      if(u.def.attack.range)blow.shot=true;
      return F.damage(t,10,u,blow);
    };
    const advance=(n=55)=>{for(let i=0;i<n;i++){L.steer();F.step(F.DT);}};
    return {u,v,t,friends,others,strike,advance};
  }
  return {F,start,w,hits,assists,builds,follows};
}
const on=harness(true),off=harness(false);
const {F,start,w,hits,assists,builds,follows}=on;
assert.ok(F.marchBuilds && !off.F.marchBuilds);
for(const k of Object.keys(pairs)){
  const attack=k==='down'||k==='bleed';
  const {u,v,t,strike,advance}=start(k);
  strike();strike();
  assert.equal(builds.length,0,'no instant '+k);
  assert.ok(u.assist.next>w.time && v.assist.next===u.assist.next,k+' reserves both helpers');
  if(attack)assert.ok(v.reply?.build && v.reply.t===t);
  advance();
  assert.equal(builds.length,1,k);
  const event=builds[0];
  assert.equal(event.k,k);assert.ok(event.u===u && event.v===v && event.t===(k==='heal'?u:t));
  assert.equal(assists.length,0,k+' must not also fund a regular assist');
  assert.equal(u.assist.count,1);assert.equal(v.assist.count,1);
  assert.equal(u.assist.next,F.marchAssists.recovery);
  if(attack){
    assert.equal(follows.length,1);
    assert.equal(event.at,v.firedT,k+' requires an actual strike');
    assert.equal(event.at,follows[0].at);
  }
  strike();advance(15);
  assert.equal(builds.length,1,k+' shares recovery');

  // A high-tier recruit is not a promotion. Both units must train, and
  // at least one needs a second paid step. Existing follow-ups still work.
  for(const [h,options] of [[on,{paid:[1,1]}],[on,{paid:k==='wall'?[0,2]:[2,0]}],
    [on,{discovery:false}],[off,{}],[on,{order:'reserve'}]]){
    const f=h.start(k,options);f.strike();f.advance();
    assert.equal(h.builds.length,0,k+' '+JSON.stringify(options));
    if(attack&&!options.order&&(!options.paid||options.paid[1]))assert.equal(h.follows.length,1,'ordinary '+k);
  }
}
for(const k of Object.keys(pairs)){
  const offensive=k==='bleed'||k==='down';
  for(const why of ['stunned','switched sides','commanded',offensive?'cleansed':'lost contact']){
    // Priests are support units, so they cannot be steered as captains.
    if(why==='commanded'&&k==='heal')continue;
    const {u,v,t,strike,advance}=start(k);
    strike();
    assert.ok(v.assist.next>w.time);
    if(why==='stunned')F.applyStatus(v,'stun',2,t);
    if(why==='switched sides')v.side=t.side;
    if(why==='commanded'){
      F.marchLeader.bind(v);
      assert.ok(F.marchLeader.command(null,{x:100,y:390}));
    }
    if(why==='cleansed')F.clearStatus(t,k==='down'?'stun':'pinned');
    if(why==='lost contact')v.x=75;
    advance(85);
    assert.equal(builds.length,0,k+' '+why);
    assert.ok(!v.reply && u.assist.next<=w.time && v.assist.next<=w.time,'interrupted commitments refund both actors');
  }
  // A friendly hit/status never sets up a response.
  const {u,v,t,strike,advance}=start(k);
  t.side=u.side;strike();advance(10);
  assert.ok(!v.reply && !v.assist.next && !builds.length,k+' friendly');
}
for(const k of ['wall','heal']){
  for(const hit of [{direct:false,blast:true},{quiet:true},{bonus:true}]){
    const {strike,advance,u,v}=start(k);strike(hit);advance(12);
    assert.ok(!builds.length&&!u.assist.next&&!v.assist.next,k+' ignores collateral and bonus damage');
  }
  // Both directions share the existing melee assist. The first normal
  // swing cannot call it, and a later call locks out the defensive move.
  const {u,v,t,strike,advance}=start(k);
  const swing=()=>F.damage(t,6,u,{direct:true,charge:1});
  strike({shot:true});advance(12);
  assert.equal(builds.length,1,k+' can answer direct ranged hits');
  swing();advance(10);assert.equal(assists.length,0);
  advance(Math.ceil(F.marchAssists.recovery/F.DT));
  if(k==='heal')u.hp=u.maxHp*.45;
  swing();advance(10);
  assert.ok(assists.length===1 && assists[0].v===v);
  strike();advance(12);assert.equal(builds.length,1);
}
{
  const {v,t,others,strike,advance}=start('wall',{foes:[[585,390],[635,390],[565,454]]});
  strike();advance(12);
  const shots=hits.filter(h=>h.u===v);
  assert.equal(shots.length,2);
  assert.ok(shots[0].t===t && shots[1].t===others[0],'pierce only the nearest enemy in line');
  assert.ok(shots.every(h=>h.o.shot&&h.o.ap&&h.o.bonus&&!h.o.direct));
  const guarded=start('wall',{enemy:'shielder'});
  guarded.strike();guarded.advance(12);
  const blocked=hits.find(h=>h.u===guarded.v);
  assert.ok(blocked.n>0 && blocked.n<shots[0].n,'a shield can still intercept the counter-shot');
}
{
  const {u,friends,strike,advance}=start('heal',{allies:[['knight',493,324],['knight',470,383],
    ['knight',516,410],['knight',270,376]]});
  u.hp=u.maxHp;strike();advance(12);
  assert.equal(builds.length,0,'a scratch at full health should not spend rescue');
  const hp=friends.map((p,i)=>p.hp=p.maxHp*[.7,.35,.45,.2][i]);
  u.hp=u.maxHp*.45;
  const before=u.hp;strike();advance(12);
  assert.ok(u.hp>before);
  assert.deepEqual(friends.map((p,i)=>p.hp>hp[i]),[false,true,true,false],'rescue the two most wounded nearby allies');
}
{
  const {t,v,u,strike,advance}=start('down',{foes:[[570,360],[510,416],[589,390],[534,445],[610,370]]});
  assert.ok(!v.def.attack.splash,'fixture uses a single-target fighter');
  strike();assert.ok(F.hasStatus(t,'stun'));advance(30);
  const sweep=hits.filter(h=>h.u===v);
  assert.equal(sweep.filter(h=>h.t===t&&h.o.direct).length,1);
  assert.equal(sweep.filter(h=>h.t!==t&&!h.o.direct).length,3,'sweep has a collateral cap');
  assert.ok(u.hp===u.maxHp && sweep.every(h=>h.t.team!==u.team));
}
{
  function pursuit(source,hp){
    const {v,t,strike,advance}=start('bleed',{ids:[source,'monkey_baboon'],distance:225});
    const from=v.x;
    t.hp=t.maxHp*hp;strike();
    assert.ok(F.hasStatus(t,source==='boar_warpig'?'bleed':'pinned'));
    advance(10);
    assert.ok(v.x>from && v.x<t.x-v.def.r-t.def.r && !builds.length,'pursuit covers actual ground');
    advance(50);
    assert.equal(builds.length,1);
    return hits.find(h=>h.u===v&&h.t===t&&h.o.direct).n;
  }
  for(const source of ['boar_warpig','crossbow_arbalest'])
    assert.ok(pursuit(source,.5)>pursuit(source,1),'wounds increase pursuit damage');
  const {v,t,strike,advance}=start('bleed',{ids:['boar_warpig','monkey_baboon'],enemy:'golem'});
  strike();advance(30);
  assert.ok(!F.hasStatus(t,'bleed') && !v.assist.next && !builds.length,'immunity denies the opening');
}
console.log('March builds passed. Four responses, paid promotions, cooldown sharing, targeting, interruptions and flag isolation.');
