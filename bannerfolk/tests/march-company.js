'use strict';
const assert=require('node:assert/strict');
const {load,seedAt}=require('../lab/marchsim');
const legacy=process.argv.includes('--legacy');
const {FO:F,play}=load({legacy});
const C=F.marchCompany,S=F.marchStrategy;
assert.equal(!!S,!legacy);
const starters=new Set(), hires=new Set(), routes=new Set(), bosses=new Set();
const earlyHires=new Set(), repeats=[];
let offers=0;
const copy=a=>JSON.parse(JSON.stringify(a));
const price=p=>C.stats(p);
const checked=new Set();
function progression(p) {
  const key=p.id+'/'+p.steps+'/'+(p.joined===1);
  if (checked.has(key)) return;
  checked.add(key);
  const {hp,power}=price(p);
  assert.ok(hp>0 && power>0 && Number.isFinite(hp+power),key);
  if (S) assert.ok(S.counter(p.id)?.rule,'missing manoeuvre for '+p.id);
  for(const id of F.treeChildren(p.id)) {
    const up={...p,id,steps:p.steps+1};
    assert.ok(price(up).hp>hp,'promotion lost durability: '+p.id+' to '+id);
    progression(up);
  }
}
for (let i=0;i<180;i++) {
  const seed=seedAt(i), choices=C.starts(seed);
  assert.equal(choices.length,3);
  assert.equal(new Set(choices.map(c=>c.name)).size,3);
  for(const c of choices) {
    starters.add(c.name);
    for(const p of c.crew) {
      progression(p);
      assert.ok(C.fits(c.crew,p.id,p.x,p.y,p));
    }
  }
  const path=[];
  const s={seed,crew:choices[0].crew,history:[]};
  for(let field=1;field<=32;field++) {
    s.field=field;
    const land=F.marchFields.route(field,seed);
    assert.equal(land.boss,field%5===0);
    if(field===5)bosses.add(land.name);
    if(field<=10)path.push(land.name);
    for(const [j,o] of land.foes.entries()){
      const r=F.units[o.id].r;
      assert.ok(o.x-r>700 && o.x+r<1400 && o.y-r>0 && o.y+r<880);
      for(const other of land.foes.slice(0,j))
        assert.ok(Math.hypot(o.x-other.x,o.y-other.y)>=r+F.units[other.id].r);
    }
    if (field===1 || field>12) continue;
    const before=copy(s);
    const opts=C.options(s,land);
    const recruits=opts.filter(o=>!o.uid), ups=opts.filter(o=>o.uid);
    assert.equal(recruits.length,legacy?2:3);
    assert.equal(new Set(recruits.map(o=>o.id)).size,recruits.length);
    assert.equal(new Set(recruits.map(o=>o.role)).size,recruits.length);
    assert.deepEqual(copy(opts),copy(C.options(before,land)));
    assert.deepEqual(copy(s),before,'preview changed the plan');
    const featured=C.featured(s,land,opts);
    assert.equal(featured.length,3);
    const eligible=s.crew.filter(p=>F.treeChildren(p.id).length);
    const owners=new Set(ups.map(o=>o.uid));
    if (legacy) {
      assert.equal(owners.size,eligible.length);
      assert.equal(featured.filter(o=>o.uid).length,1);
    } else {
      assert.deepEqual(copy(featured),copy(recruits));
      assert.equal(owners.size,Math.min(2,eligible.length));
      if (eligible.some(p=>p.uid===s.pick)) assert.ok(owners.has(s.pick),'lost latest veteran');
      const main=S.threats(land)[0].id;
      assert.ok(opts.some(o=>S.counter(o.id).id===main),'no counter for '+land.name);
      const hidden=eligible.find(p=>!owners.has(p.uid));
      if (hidden) {
        const locked={uid:hidden.uid,id:F.treeChildren(hidden.id)[0]};
        assert.throws(()=>C.apply(s,locked,opts),/Not a March reward/);
        assert.deepEqual(copy(s),before,'invalid selection spent a reward');
      }
    }
    for(const p of s.crew) {
      const ids=ups.filter(o=>o.uid===p.uid).map(o=>o.id);
      assert.deepEqual(copy(ids),owners.has(p.uid)?copy(F.treeChildren(p.id)):[]);
    }
    for(const card of recruits) {
      offers++;
      if (field<4) earlyHires.add(card.id);
      if (s.history.includes(card.id)) {
        assert.ok(!legacy,'repeated hire '+card.id);
        const main=S.threats(land)[0].id;
        assert.equal(S.counter(card.id).id,main);
        assert.ok(!ups.some(o=>S.counter(o.id).id===main),'counter already available');
        repeats.push({field,main,id:card.id,history:before.history});
      }
      hires.add(card.id); progression({...card,joined:field});
    }
    const chosen=opts[(i*field+field)%opts.length];
    const member=C.apply(s,chosen,opts);
    assert.equal(member.id,chosen.id);
    assert.equal(member.uid,s.pick);
    assert.equal(member.steps,chosen.steps);
    assert.equal(s.crew.length,before.crew.length+(chosen.uid?0:1));
    assert.deepEqual(copy(s.history),before.history.concat(recruits.map(o=>o.id)).slice(-14));
    assert.ok(C.fits(s.crew,member.id,member.x,member.y,member));
    if (S) {
      const saved=copy(s), resumed=copy(saved);
      const other=opts.find(o=>!!o.uid!==!!chosen.uid);
      assert.throws(()=>C.apply(resumed,other,opts),/Reward already taken/);
      assert.deepEqual(resumed,saved,'second pick changed a saved company');
    }
  }
  routes.add(path.join('/'));
}
assert.equal(starters.size,9);
assert.ok(routes.size>140);
assert.ok(hires.size>=34);
assert.equal(bosses.size,4);
// Use the full catalogue seen across the seeds, including the extra
// recruits unlocked on field four. A forced repeat must be the oldest
// possible answer to a threat with no fresh recruits remaining.
for (const {field,main,id,history} of repeats) {
  const counters=[...(field<4?earlyHires:hires)].filter(h=>S.counter(h).id===main);
  const oldest=Math.min(...counters.map(h=>history.lastIndexOf(h)));
  assert.equal(history.lastIndexOf(id),oldest,'avoidable repeat of '+id);
}
assert.ok(repeats.length<offers*.01,'too many repeated recruits');
if (S) {
  // Once a favourite reaches its final form, it must give up its slot.
  // A fully promoted crew still gets a useful hire when every counter
  // appeared recently. Reverse the history to exercise recency, not IDs.
  const s={seed:41,field:17,crew:C.starts(41)[0].crew,pick:1,history:[]};
  const rush={foes:[{id:'boar'}]};
  const finish=p=>{
    while (F.treeChildren(p.id).length) {
      p.id=F.treeChildren(p.id)[0];
      p.steps++;
    }
  };
  s.crew.slice(0,-1).forEach(finish);
  const veterans=C.options(s,rush).filter(o=>o.uid);
  assert.deepEqual([...new Set(veterans.map(o=>o.uid))],[s.crew.at(-1).uid]);
  finish(s.crew.at(-1));
  const counters=[...hires].filter(id=>S.counter(id).id==='rush');
  for (const history of [counters,counters.slice().reverse()]) {
    s.history=history;
    const cards=C.options(s,rush);
    assert.equal(cards.length,3);
    assert.ok(cards.every(o=>!o.uid));
    assert.ok(cards.some(o=>o.id===history[0]),'missed the least recent counter');
  }
}
F.prepUnit(F.units.bearer_doom);
const before=JSON.stringify([F.units.hoplite.hp,F.units.skunk_reek.attack,F.units.bearer_doom.traits]);
const first=play(5,'mixed',5,1);
assert.deepEqual(first,play(5,'mixed',5,1));
F.clearField();
const spawn=(id,x,steps=0)=>{
  const u=F.spawn(id,x,400,1);
  C.train(u,{id,steps,joined:2});
  return u;
};
const p=spawn('hoplite_testudo',550,3);
const shield=spawn('shielder',520);
spawn('knight',580);
F.spawn('shielder',852,400,0);
F.world.rebuildGrid();
const lock=p.def.traits.find(t=>t.id==='kw-testudo');
lock.impl.onUpdate(p,.5,lock.p);
assert.equal(p.ts.locked,true);
assert.equal(F.phalanxMate({def:F.units.shielder}),false);
assert.ok(F.phalanxMate(shield));
const original=p.def;
F.morph(p,'frog');F.morph(p,'hoplite_testudo');
assert.equal(p.def,original);
const flag=spawn('bearer_doom',460,3), gas=spawn('skunk_reek',407,3);
assert.ok(flag.def.traits.find(t=>t.id==='kw-aura').p.R>160);
assert.ok(gas.def.attack.dmg>F.units.skunk_reek.attack.dmg);
assert.equal(JSON.stringify([F.units.hoplite.hp,F.units.skunk_reek.attack,F.units.bearer_doom.traits]),before);
console.log(legacy?'Legacy March passed.':'March passed.',starters.size,'companies,',hires.size,'hires,',repeats.length,'repeats in',offers,'offers,',routes.size,'routes,',checked.size,'progression states, deterministic combat, phalanx and private stats.');
