// One fork per start, after the first partnership has already been picked.
// Swap depth versus a genuinely different move. Resume the same plan on
// both sides, including all future discoveries and ordinary offers.
'use strict';
const assert=require('node:assert/strict');
const {march}=require('./tradeoffs-study');
function branch(r){
  assert.equal(r.policy,'plan');
  for(const d of r.decisions||[]){
    if(!r.firstAt || d.n<=r.firstAt)continue;
    const deep=d.options.findIndex(o=>o?.rank===2);
    const wide=d.options.findIndex(o=>o?.newMove);
    if(deep<0||wide<0||![deep,wide].includes(d.chosen))continue;
    return {field:d.n,slot:d.chosen===deep?wide:deep,deep,wide};
  }
}
function alternate(r){
  const forced=branch(r);
  if(!forced)return;
  assert(r.lockedAt<forced.field);
  const other=march(r.index,'plan',r.control,r.rules,null,forced);
  assert.equal(r.firstMove,other.firstMove);
  assert.equal(r.firstAt,other.firstAt);
  const j=r.events.findIndex(e=>e.n===forced.field);
  const clone=v=>JSON.parse(JSON.stringify(v));
  assert.deepEqual(clone(other.events.slice(0,j)),clone(r.events.slice(0,j)));
  const a=r.events[j],b=other.events[j];
  for(const k of ['foes','hand','scene','land'])assert.deepEqual(clone(b[k]),clone(a[k]));
  assert.deepEqual(clone(b.pick),clone(a.hand[forced.slot]));
  return {...other,forced};
}
module.exports={branch,alternate};
if(require.main===module){
  const fs=require('node:fs');
  for(const line of fs.readFileSync(0,'utf8').trim().split('\n')){
    const r=JSON.parse(line);
    if(r.policy!=='plan')continue;
    const f=alternate(r);
    if(f)console.log(JSON.stringify(f));
  }
}
