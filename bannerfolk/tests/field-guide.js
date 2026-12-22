// node tests/field-guide.js
// The Field Guide shows everyone still to be met. Its total has to be the truth:
// every fighter in the sandbox is there, and each can be met or won by a feat.
'use strict';
const assert=require('node:assert/strict');
const {engine}=require('../lab/discovery');
const {seedAt}=require('../lab/marchsim');
const {F}=engine('answers'),{units:U,marchFields,marchCompany:C,discovery:D,discoveryFields:G}=F;
const all=G.fighters(),set=new Set(all);
assert.equal(set.size,all.length);
assert(all.every(id=>U[id]&&!U[id].hidden));
for(const id of [...D.base,...D.feats.map(f=>f.unit),...G.chiefs])assert(set.has(id),id);
// Whole families only: a shadow's upgrades are always beside it.
const prize=id=>!!D.gift(id);
const bases=new Set(all.filter(id=>U[id].tree).map(id=>U[id].tree.base));
for(const base of bases){
  const t=F.trees[base];
  for(const id of [base,...t.branches.flatMap(k=>t[k])])assert(set.has(id),id);
}
assert.equal(Object.keys(F.trees).filter(b=>!bases.has(b)).join(),'');
assert.equal(F.unitList.filter(d=>!d.hidden&&!set.has(d.id)).map(d=>d.id).join(),'');
assert.equal(all.length,413);
// Nobody fields these, so a feat has to bring them: the loners and five families.
const prizes=all.filter(prize);
assert.equal(prizes.length,57);
assert.equal(prizes.filter(id=>!U[id].tree?.from&&D.gift(id).unit!==id).join(),'');
assert(all.every(id=>U[id].tree||prize(id)));
// Play the generators forward. Everyone they field, offer or crown is listed,
// and nobody turns up before the guide says they can.
let seen=0;
for(let run=0;run<160;run++){
  const seed=seedAt(run),p=D.clean();
  for(let field=1;field<=30;field++){
    const snap=D.snapshot(p);
    if(field===1)for(const o of C.starts(seed,snap))for(const u of o.crew)assert(set.has(u.id)&&!prize(u.id),u.id);
    const land=marchFields.route(field,seed,snap);
    for(const {id} of land.foes){
      assert(set.has(id)&&!prize(id),id);seen++;
      if(!p.known.includes(id)&&!U[id].tree.from&&!land.boss){
        const {after}=G.haunts(id);
        assert(p.battles>=after,id+' came after '+p.battles+' battles, not '+after);
      }
      if(!p.known.includes(id))p.known.push(id);
    }
    p.battles++;
    // An upgrade a field, as a company would take.
    const next=p.known.flatMap(id=>F.treeChildren(id)).filter(id=>!p.known.includes(id));
    if(next.length)p.known.push(next[(seed>>>field%16)%next.length]);
  }
}
// Every fighter that starts a family does come to meet a player who has been at it a while.
const settled=D.snapshot({...D.clean(),battles:20,dry:6}),starters=[...bases].filter(b=>!D.base.includes(b)&&!prize(b));
for(const base of starters){
  let came=false;
  for(let run=0;run<600&&!came;run++)for(const field of [3,8,12,17,22])
    came||=marchFields.route(field,seedAt(run),settled).foes.some(u=>u.id===base);
  assert(came,base+' never turned up');
}
// The rest are upgrades or bosses. Each fits in some field's army.
const hired=new Set([...C.roles.flat(),...C.heavy.flat(),...D.base]);
for(const id of hired)for(const next of F.treeChildren(id))hired.add(next);
for(const id of all){
  if(hired.has(id)||prize(id))continue;
  const boss=G.chiefs.includes(id);
  let field=1;
  while(field<60 && !((field%5===0)===boss && U[id].cost<=G.budget(field)*(boss?.82:.6)))field++;
  assert(field<60,id+' costs too much for any field');
}
// The number of fighters a banner still needs is the number that unlocks it.
const q=D.clean();
const strangers=all.filter(id=>!q.known.includes(id)&&!prize(id));
for(let n=0;n<=30;n++){
  F.banners.list.forEach((b,i)=>assert.equal(D.banners(q).includes(b.id),D.bannerNeeds(q,i)===0,b.id+' at '+n));
  const first=F.banners.list.findIndex((b,i)=>D.bannerNeeds(q,i)>0);
  if(first>0)assert.equal(D.bannerNeeds(q,first),D.nextBanner(q));
  q.known.push(strangers[n]);
}
console.log(all.length+' fighters in '+bases.size+' families, '+seen+' foes checked, '+starters.length+' new families met: passed');
