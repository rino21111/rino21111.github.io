// node tests/discovery-pace.js
// Isolate field and hand generation. The separate hour study runs full combat.
'use strict';
const assert=require('node:assert/strict');
const {engine}=require('../lab/discovery');
const {seedAt}=require('../lab/marchsim');
const {F}=engine(),{discovery:D,marchCompany:C,marchFields:M}=F;
const known=[...F.discoveryCompany.recruits,'shield_pavise','lancer','firearcher','pike_halberd',
  'priest','crossbow_arbalest','axeman','gob_glue'];
const p=D.clean({known,battles:60});
const original=p=>p.known.length-D.base.length-.6*p.battles;
const flags=F.flags;
flags.marchPacing=true;
assert.equal(D.nextBanner(p),0);
assert(D.paceLead(p)>original(p));
// Early play and sparse guides keep the original cadence, even after
// many failed attempts. A mature guide can still fall behind and catch up.
for(let n=0;n<=30;n++){
  const entry={...p,battles:n};
  assert.equal(D.paceLead(entry),original(entry));
}
const sparse=D.clean({battles:65});
assert.equal(D.paceLead(sparse),original(sparse));
assert(D.paceLead({...p,battles:150})<0);
assert.equal(D.paceLead({...p,paceVersion:0}),original(p));
assert.equal(D.paceLead({...p,wins:0,runs:40}),D.paceLead({...p,wins:60,runs:1}));
const frozen=D.snapshot(p);
const old={...frozen,paceVersion:0,bossVersion:0};
assert.equal(D.snapshot(p,old,4).paceVersion,1);
assert.equal(D.snapshot(p,old,4).bossVersion,0);
assert.equal(D.snapshot(p,old,6).bossVersion,1);
const quietLand={foes:[{id:'knight'}]};
const crew=C.formation(['knight','shielder','viking','archer','medic']);
const unseen=list=>list.some(u=>!p.known.includes(u.id));
const counts={beforeEnemy:0,afterEnemy:0,beforeDraft:0,afterDraft:0};
for(let n=0;n<200;n++){
  const seed=seedAt(77000+n);
  const land=profile=>M.route(4,seed,profile);
  const draft=discovery=>C.options({seed,field:4,crew,history:[],discovery},quietLand);
  flags.marchPacing=false;
  const before=land(frozen),first=draft(frozen),boss=M.route(5,seed,frozen);
  flags.marchPacing=true;
  assert.deepEqual(land(old),before);
  assert.deepEqual(draft(old),first);
  assert.deepEqual(M.route(5,seed,frozen),boss);
  assert(unseen(land({...frozen,dry:4}).foes),'Four quiet fields must trigger an eligible guest');
  const after=land(frozen),second=draft(frozen);
  assert.equal(second.length,3);
  assert(second.some(o=>!o.uid)&&second.some(o=>o.uid));
  assert.equal(second.filter(o=>!p.known.includes(o.id)&&!o.uid).length,0);
  counts.beforeEnemy+=Number(unseen(before.foes));
  counts.afterEnemy+=Number(unseen(after.foes));
  counts.beforeDraft+=Number(unseen(first));
  counts.afterDraft+=Number(unseen(second));
}
assert(counts.afterEnemy>0&&counts.afterEnemy<counts.beforeEnemy);
assert(counts.afterDraft>0&&counts.afterDraft<counts.beforeDraft);
// Existing run saved on a field, a failed field and a re-pick each leave
// the chapter preview unchanged. The newly deployed promotion counts once.
const run={seed:173,field:2,crew};
const q=D.clean({...p,dry:3});
D.enter(q,run,quietLand);
assert.equal(q.dry,4);
assert.equal(q.battles,p.battles+1);
D.enter(q,run,quietLand);
assert.equal(q.dry,4);
const repick={...run,crew:[...crew,{id:'knight_paladin'}]};
assert.equal(D.enter(q,repick,quietLand).length,1);
assert.equal(q.dry,0);
assert.equal(D.enter(q,repick,quietLand).length,0);
assert.equal(q.battles,p.battles+1);
assert(q.known.includes('knight_paladin'));
D.enter(q,{...run,field:5},{...quietLand,boss:true});
assert.equal(q.dry,1);
D.enter(q,{...run,field:10},{boss:true,foes:[{id:'rhino'}]});
assert.equal(q.dry,0);
assert.equal(frozen.battles,60);
assert(!frozen.known.includes('rhino'));
assert.deepEqual(frozen,D.snapshot(p));
console.log('Discovery pace, migration, catch-up and four-field guarantee passed',counts);
