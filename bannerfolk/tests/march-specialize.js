// Reproduce with node tests/march-specialize.js. The tests go through
// real deployment and combat, including advancing the weapon clocks.
'use strict';
const assert=require('node:assert/strict');
const {engine}=require('../lab/discovery');
const {F}=engine('specialize'),{world:w,marchBuilds:B,marchSpecialize:S,marchCompany:C}=F;
for(const old of [false,true])assert(!engine(old).F.marchSpecialize);
const paths=new Set(),jobs=new Set();
for(const id of F.discoveryCompany.recruits){
  const tree=F.trees[F.units[id].tree.base];
  for(const branch of tree.branches){
    const [first,...rest]=tree[branch],role=S.role(first);
    if(!role)continue;
    paths.add(first);
    jobs.add(role.job);
    for(const member of [first,...rest]){
      assert.equal(S.role(member),role);
      assert.equal(Object.values(B.profile(member)).flat().filter(Boolean).length,1);
    }
  }
}
assert.equal(jobs.size,8);
const pair=(x,y,a=1,b=1)=>B.links([{uid:1,id:x,steps:a}],{uid:2,id:y,steps:b})[0];
assert.equal(pair('shield_pavise','longbow').k,'wall');
assert(!pair('shield_basher','longbow'));
assert.equal(pair('shield_basher','axeman').k,'down');
assert(!pair('shield_pavise','axeman'));
assert(!pair('knight_paladin','longbow'));
assert.equal(pair('knight_paladin','priest').k,'heal');
assert(!pair('lancer','priest'));
assert(!pair('crossbow','viking_berserker',0,2),'a hire is not training');
assert.equal(pair('crossbow','viking_berserker').k,'bleed');
assert.equal(pair('archer_deadeye','shield_pavise',3,1).level,3);
assert.equal(pair('archer_marksman','shield_mirror',2,2).level,4);
const events=[];
F.on('march-build',(a,b,t,k)=>events.push(k));
function trigger(id,ids,paid){
  F.marchLeader.clear();F.clearField();w.nextId=1;
  const crew=ids.map((id,j)=>{
    const p={uid:j+1,joined:1,x:j?477:490,y:j?404:368,id,steps:paid[j]};
    const u=F.spawn(id,p.x,p.y,1);
    u.tag=p.uid;C.train(u,p);
    return p;
  });
  F.spawn('archer',535,390,0);F.spawn('archer',557,384,0);
  w.rebuildGrid();
  const s={seed:4271,field:7,crew,discovery:F.discovery.snapshot(F.discovery.read())};
  assert.equal(C.fight(s),'ok');
  const [u,v,t,near]=w.units;
  for(const actor of w.units)actor.cd=10;
  for(const actor of [t,near])actor.hp=actor.maxHp=4000;
  events.length=0;
  if(id==='heal')u.hp=u.maxHp*.5;
  if(id==='bleed')v.hp=v.maxHp*.5;
  const before=v.hp;
  if(id==='heal'||id==='wall')F.damage(u,10,t,{direct:true,charge:1});
  else if(u.def.id==='netter')F.applyStatus(t,'rooted',2,u);
  else F.damage(t,10,u,{direct:true,shot:!!u.def.attack.range,charge:1});
  for(let j=0;j<36;j++)F.step(F.DT);
  assert.deepEqual(events,[id]);
  assert(u.assist.next>w.time && v.assist.next>w.time);
  const upgraded=paid.every(x=>x>=2);
  if(id==='wall')assert.equal(F.hasStatus(t,'pinned'),upgraded);
  if(id==='heal')assert.equal(F.hasStatus(u,'shielded'),upgraded);
  if(id==='bleed')assert.equal(v.hp>before,upgraded);
  if(id==='down')assert.equal(F.hasStatus(near,'stun'),upgraded);
}
for(const [name,a,b] of [
  ['wall',['shield_pavise','longbow'],['shield_mirror','archer_marksman']],
  ['down',['shield_basher','axeman'],['shield_spiked','viking_seawolf']],
  ['bleed',['crossbow','monkey_baboon'],['crossbow_arbalest','monkey_mandrill']],
  ['heal',['rhino','priest'],['rhino_woolly','medic_prophet']]
]){
  trigger(name,a,[1,1]);
  trigger(name,[b[0],a[1]],[2,1]);
  trigger(name,b,[2,2]);
}
trigger('bleed',['netter','monkey_baboon'],[1,1]);
console.log(paths.size,'specialized branches, four veteran effects, net and wound, paid ranks, recovery and flag isolation passed');
// Both first-time and returning players still have a hire and a small
// deterministic hand. Simulate camp decisions without charging discoveries
// for declined branches. Full-combat replays live in specialize-study.js.
const D=F.discovery;
let forks=0,hands=0;
for(let i=0;i<48;i++){
  const seed=F.battleStream(i+1001),profile=D.clean(i%2?{known:F.unitList.map(u=>u.id),battles:112}:{}),
    s={seed:i+17,history:[],discovery:D.snapshot(profile)};
  s.crew=C.starts(s.seed,s.discovery)[0].crew;
  for(let field=2;field<19;field++){
    s.field=field;
    const land=F.marchFields.route(field,s.seed,s.discovery);
    const before=JSON.stringify(s),hand=C.options(s,land);
    assert.equal(before,JSON.stringify(s));
    assert.equal(JSON.stringify(hand),JSON.stringify(C.options(JSON.parse(before),land)));
    assert.equal(new Set(hand.map(o=>o.id)).size,hand.length);
    assert.equal(hand.length,profile.battles>=3?3:2);
    assert(hand.some(o=>!o.uid));
    if(hand.some(o=>o.uid&&hand.some(b=>b!==o&&b.uid===o.uid&&S.role(o.id)?.k!==S.role(b.id)?.k)))forks++;
    const card=hand[Math.floor(seed()*hand.length)];
    s.hand=hand.map(o=>o.id);C.apply(s,card,hand);
    D.enter(profile,s,land);
    s.discovery=D.snapshot(profile,s.discovery,field+1);
    hands++;
  }
}
assert(forks>0);
console.log('Verified',hands,'hands with',forks,'different-specialty choices.');
