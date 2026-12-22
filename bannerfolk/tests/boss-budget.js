// node tests/boss-budget.js. The same battle seed, script and fighter stats
// must serve all company types. Only the escort draw may differ.
'use strict';
const assert=require('node:assert/strict');
const {engine}=require('../lab/discovery');
const {F}=engine(),D=F.discoveryFields;
const old=id=>Math.max(10,F.units[id].cost);
const prices=F.unitList.map(d=>d.cost);
const choose=F.marchFields.route;
const p=F.discovery.snapshot(F.discovery.clean({known:F.unitList.filter(d=>d.tree&&!d.hidden).map(d=>d.id)}));
let changed=0,fields=0;
const ids=new Set();
for(const n of [5,10,15,20,25,30,40,55]){
  for(let i=0;i<30;i++){
    const seed=12593*i+391;
    F.flags.marchBosses=false;
    const legacy=choose(n,seed,p),ordinary=choose(n-1,seed,p);
    F.flags.marchBosses=true;
    assert.deepEqual(choose(n-1,seed,p),ordinary);
    assert.deepEqual(choose(n,seed,{...p,bossVersion:0}),legacy);
    const normal=choose(n,seed,p);
    assert.equal(normal.bossId,legacy.bossId);
    assert.deepEqual(D.bossField(n,seed,p,normal.bossId),normal);
    assert.deepEqual(choose(n,seed,{...p,known:[],wins:200,dry:4}),normal);
    if(JSON.stringify(legacy.foes)!==JSON.stringify(normal.foes))changed++;
    for(const id of D.chiefs.filter(id=>old(id)<=D.budget(n)*.82)){
      const land=D.bossField(n,seed,p,id),group=land.foes.map(e=>e.id);
      ids.add(id);fields++;
      assert.equal(group.filter(d=>d===id).length,1);
      assert(group.filter(d=>D.chiefs.includes(d)).length<=2);
      assert(group.filter(d=>F.units[d].traits.some(t=>t.id==='raiseFallen')).length<=1);
      const spend=group.reduce((sum,d)=>sum+D.commandCost(d,n),0);
      assert(spend<=D.budget(n)+10);
      for(const [j,u] of land.foes.entries()){
        const r=F.units[u.id].r;
        assert(u.x>=700+r&&u.y>=r&&u.x<=1400-r&&u.y<=880-r);
        for(const v of land.foes.slice(0,j))assert(Math.hypot(u.x-v.x,u.y-v.y)>=r+F.units[v.id].r);
      }
    }
  }
}
assert.equal(ids.size,13);assert(changed>100);
assert.deepEqual(prices,F.unitList.map(d=>d.cost));
assert.throws(()=>D.bossField(5,0,p,'dragon'));
console.log(fields,'boss draws,',ids.size,'bosses,',changed,'adjusted escorts. Budget, placement, preview and legacy checks passed.');
