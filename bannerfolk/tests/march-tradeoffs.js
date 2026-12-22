'use strict';
const assert=require('node:assert/strict');
const {engine}=require('../lab/discovery');
const {F}=engine('tradeoffs'),{world:w,marchTradeoffs:T,marchSpecialize:S,marchCompany:C}=F;
const stock=engine('specialize').F;
for(const mode of [false,true])assert(!engine(mode).F.marchTradeoffs);
assert(!stock.marchTradeoffs);
const path=new Set();
let forms=0;
for(const id of F.discoveryCompany.recruits){
  const tree=F.trees[F.units[id].tree.base];
  for(const branch of tree.branches){
    const line=tree[branch],role=S.role(line[0]);
    if(role)path.add(line[0]);
    for(const [i,id] of line.entries()){
      const p={id,steps:i+1,joined:1};
      const base=stock.marchCompany.stats(p),out=C.stats(p);
      const stance=T.stance(p);
      if(!role){
        assert(!stance);assert.equal(base.hp,out.hp);assert.equal(base.power,out.power);continue;
      }
      const guard=['wall','heal'].includes(role.k);
      assert.equal(stance,guard?'guard':'attack');
      assert.equal(out.hp,Math.round(base.hp*(guard?1.35:.70)));
      assert.equal(out.power,Math.round(base.power*(guard?.70:1.35)*100)/100);
      forms++;
    }
  }
}
assert.equal(path.size,42);
for(const joined of [1,6]){
  const p={id:'crossbow',steps:0,joined};
  assert(!T.stance(p));
  assert.equal(C.stats(p).hp,stock.marchCompany.stats(p).hp);
  assert.equal(C.stats(p).power,stock.marchCompany.stats(p).power);
}
for(let a=0;a<=3;a++)for(let b=0;b<=3;b++){
  const lighter=Math.min(a,b);
  assert.equal(S.level({steps:a},{steps:b}),[0,1,5,6][lighter]);
}
const p=(uid,id,steps)=>({uid,id,steps,joined:1});
const team=[p(1,'shield_mirror',2),p(2,'longbow',1),p(3,'shield_basher',1)];
const cards=[p(2,'archer_marksman',2),p(4,'axeman',1),p(5,'hoplite',1)];
const fork=T.fork(team,cards.map(card=>({card,score:1})));
assert.equal(fork[0],cards[0]);assert.equal(fork[1],cards[1]);
assert(!T.fork(team,cards.filter(o=>o!==cards[1]).map(card=>({card,score:1}))));
console.log('Verified',path.size,'branches,',forms,'promoted forms, untrained hires and the competing offers.');

// Check the real cooldown and hit path, not just the displayed numbers.
const hits=[];
F.on('march-build',(u,v,t,k)=>hits.push(k));
function fight(ids,steps){
  F.marchLeader.clear();F.clearField();w.nextId=1;
  const crew=ids.map((id,i)=>{
    const q=p(i+1,id,steps[i]),u=F.spawn(id,490-15*i,388+i*17,1);
    u.tag=q.uid;C.train(u,q);
    assert.equal(u.maxHp,C.stats(q).hp);
    return q;
  });
  F.spawn('archer',535,390,0);w.rebuildGrid();
  const s={seed:4271,field:7,crew,discovery:F.discovery.snapshot(F.discovery.read())};
  assert.equal(C.fight(s),'ok');
  for(const u of w.units){u.cd=10;u.hp=u.maxHp=5000;}
  hits.length=0;
  return w.units;
}
const step=n=>{for(let i=0;i<n;i++)F.step(F.DT);};
for(const veteran of [false,true]){
  const [u,v,t]=fight(['shield_mirror',veteran?'archer_marksman':'longbow'],[2,veteran?2:1]);
  const strike=()=>F.damage(u,10,t,{direct:true,charge:1});
  strike();step(14);
  assert.deepEqual(hits,['wall']);
  assert.equal(F.hasStatus(t,'pinned'),veteran);
  assert.equal(u.assist.next,2.5);
  step(49);strike();step(11);assert.equal(hits.length,1);
  step(3);strike();step(15);assert.equal(hits.length,veteran?2:1);
  assert.equal(T.readyAt(u),u.assist.next);
}
const [u,v,t]=fight(['crossbow_arbalest','monkey_mandrill'],[2,2]);
F.applyStatus(t,'pinned',2,u);assert(v.reply);
u.assist.next=3.76;
F.marchOpenings.direct(v,true);
assert.equal(u.assist.next,3.76);assert.equal(v.assist.next,w.time);
console.log('Veteran readiness, ordinary recovery and cancellation passed.');

// No extra decision or unearned discovery. Check fresh & established journals.
const D=F.discovery;
let hands=0,competing=0;
for(let i=0;i<64;i++){
  const random=F.battleStream(i+1821);
  const profile=D.clean(i%2?{known:F.unitList.map(u=>u.id),battles:112}:{});
  const s={seed:i+17,history:[],discovery:D.snapshot(profile)};
  s.crew=C.starts(s.seed,s.discovery)[0].crew;
  for(let field=2;field<=24;field++){
    s.field=field;
    const land=F.marchFields.route(field,s.seed,s.discovery);
    const before=JSON.stringify(s),hand=C.options(s,land);
    assert.equal(JSON.stringify(s),before);
    assert.equal(JSON.stringify(hand),JSON.stringify(C.options(JSON.parse(before),land)));
    assert.equal(hand.length,profile.battles>=3?3:2);
    assert.equal(new Set(hand.map(o=>o.id)).size,hand.length);
    assert(hand.some(o=>!o.uid));
    if(hand.filter(o=>F.marchBuilds.links(s.crew,o).length).length>=2)competing++;
    const card=hand[Math.floor(random()*hand.length)];
    s.hand=hand.map(o=>o.id);C.apply(s,card,hand);
    const allowed=new Set([...profile.known,...s.crew.map(p=>p.id),...land.foes.map(p=>p.id)]);
    D.enter(profile,s,land);
    assert(profile.known.every(id=>allowed.has(id)));
    s.discovery=D.snapshot(profile,s.discovery,field+1);hands++;
  }
}
assert(competing>0);
console.log('Verified',hands,'reproducible hands including',competing,'with competing links.');
