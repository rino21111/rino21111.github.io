// node tests/discovery-company.js
// Draw-only regression tests. No claims about wins or real player pacing.
'use strict';
const assert=require('node:assert/strict');
const {engine}=require('../lab/discovery');
const {seedAt}=require('../lab/marchsim');
const {F}=engine(),{marchCompany:C,discovery:D,discoveryCompany:crew}=F;
const copy=x=>JSON.parse(JSON.stringify(x));
const unique=ids=>new Set(ids).size===ids.length;
const key=o=>o.crew.map(u=>u.id).sort().join(' ');
const first=D.clean();
const sign=JSON.stringify(C.starts(42));
function starters(seed,p){
  const choices=C.starts(seed,p);
  assert.equal(choices.length,p.battles>=5?3:2);
  assert(unique(choices.map(key)));
  assert(unique(choices.map(o=>o.name)));
  for(const o of choices){
    assert.equal(o.crew.length,5);
    assert(unique(o.crew.map(u=>u.id)));
    assert(o.crew.some(u=>F.units[u.id].ai==='fighter'&&F.units[u.id].attack.range));
    for(const [i,u] of o.crew.entries()){
      assert.equal(u.uid,i+1);
      assert.equal(u.steps,0);
      assert(p.known.includes(u.id));
      assert(C.fits(o.crew,u.id,u.x,u.y,u));
    }
  }
  return choices;
}
const count=new Map();
let distinct=0;
for(let i=0;i<2000;i++){
  const choices=starters(seedAt(i),first);
  for(const o of choices)count.set(key(o),1+(count.get(key(o))||0));
  if(new Set(choices.flatMap(o=>o.crew.map(u=>u.id))).size===7)distinct++;
}
// Four frontliners choose three and three backliners choose two.
assert.equal(count.size,12);
assert(Math.max(...count.values())<800);
assert(distinct>1800);
assert.equal(sign,JSON.stringify(C.starts(42)));
assert.equal(C.starts(42).length,3);
let hands=0,novel=0,rests=0,streaks=0,unlocks=0,links=0,pairs=0,changed=0;
const promoted=new Set(),hired=new Set();
for(let i=0;i<200;i++){
  const seed=seedAt(i+134000);
  const random=F.battleStream(seed);
  const full=i%3===2,extra=full?F.unitList.map(u=>u.id):i%3===1?crew.recruits.slice(0,15):[];
  const p=D.clean({known:extra,battles:full?340:extra.length*2,fresh:extra.slice(-6)});
  const choices=starters(seed,p);
  assert.deepEqual(copy(choices),copy(C.starts(seed,copy(p))));
  const s={seed,crew:choices[i%choices.length].crew,history:[],discovery:D.snapshot(p)};
  let rest=false;
  for(let n=1;n<=24;n++){
    s.field=n;
    const field=F.marchFields.route(n,seed,s.discovery);
    if(n>1){
      const before=copy(s);
      const pool=C.options(s,field);
      assert.deepEqual(copy(s),before);
      assert.deepEqual(copy(C.options(copy(s))),copy(pool),'save or resume changed the hand');
      assert.deepEqual(copy(C.featured(s,field,pool)),copy(pool));
      assert.equal(pool.length,p.battles>=3?3:2);
      assert(unique(pool.map(o=>o.id)));
      const unseen=pool.filter(o=>!p.known.includes(o.id));
      assert(unseen.length<=1);
      novel+=unseen.length;
      assert(pool.some(o=>!o.uid));
      const justHires=pool.every(o=>!o.uid);
      if(justHires)rests++;
      if(rest&&justHires)streaks++;
      rest=justHires;
      const prior=s.crew[s.pick-1];
      if(prior?.steps){
        const link=id=>F.marchOpenings.links(id,prior.id).length||F.marchOpenings.links(prior.id,id).length;
        if(s.crew.some(u=>u!==prior&&F.treeChildren(u.id).some(link))){
          links++;
          if(pool.some(o=>o.uid&&o.uid!==prior.uid&&link(o.id)))pairs++;
        }
      }
      for(const o of pool){
        const existing=s.crew[o.uid-1];
        assert(C.fits(s.crew,o.id,o.x,o.y,existing));
        if(existing){
          assert(F.treeChildren(existing.id).includes(o.id));
          assert.equal(o.steps,existing.steps+1);
          promoted.add(o.id);
        }else{
          assert(p.known.includes(o.id));
          assert(crew.recruits.includes(o.id));
          assert(n>=4||!C.heavy.flat().includes(o.id));
          hired.add(o.id);
        }
      }
      const want=pool[Math.floor(random()*pool.length)];
      s.hand=pool.map(o=>o.id);
      C.apply(s,want,pool);
      assert.throws(()=>C.apply(s,want,pool),/already taken/);
      if(!p.known.includes(want.id))changed++;
      hands++;
    }
    D.enter(p,s,field);
    s.discovery=D.snapshot(p,s.discovery,n+1);
  }
}
assert.equal(streaks,0);
assert(links>100&&pairs>links*.25);
assert(novel>0&&changed>0&&rests>0&&rests<hands/4);
assert(hired.size===crew.recruits.length);
assert(promoted.size>40);
// Every newly encountered hire can reach the next legal offer. The
// original draft snapshot stays unchanged while the guide advances.
for(const id of crew.recruits.filter(id=>!first.known.includes(id))){
  const s={seed:37171,crew:C.starts(37171,first)[0].crew,field:C.heavy.flat().includes(id)?4:2,history:[]};
  const p=D.clean();
  s.discovery=D.snapshot(p);
  const land={foes:[{id:'goblin'}]},cards=C.options(s,land);
  assert(!cards.some(o=>o.id===id));
  p.known.push(id);p.fresh.push(id);p.battles++;
  assert.deepEqual(copy(C.options(s,land)),copy(cards));
  s.discovery=D.snapshot(p);
  assert(C.options(s,land).some(o=>!o.uid&&o.id===id),id);
  unlocks++;
}
console.log('Discovery rosters and hands passed',JSON.stringify({sets:count.size,distinct,maxMenuCount:Math.max(...count.values()),hands,rests,streaks,links,pairs,novel,changed,unlocks,trainedForms:promoted.size,hires:hired.size}));
