// node tests/discovery-fields.js
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {load,seedAt}=require('../lab/marchsim');
const {FO:F}=load({banners:true});
const control=JSON.stringify(F.marchFields.route(3,87130));
if(!F.discoveryFields)vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/discovery-fields.js'),'utf8'),{window:{FO:F},Math});
const {route}=F.marchFields,{budget}=F.discoveryFields;
assert.equal(JSON.stringify(route(3,87130)),control);
const familiar='knight shielder archer pikeman viking medic crossbow goblin peasant'.split(' ');
function fresh(){return {known:familiar.slice(),recent:[],bosses:[],battles:0,dry:0};}
function check(land) {
  const {foes}=land;
  assert(foes.length);
  for(const [i,{id,x,y}] of foes.entries()){
    const d=F.units[id];
    assert(d&&!d.hidden,id);
    assert(x>=700+d.r&&x<=1400-d.r&&y>=d.r&&y<=880-d.r,[id,x,y]);
    for(let j=0;j<i;j++) {
      const e=foes[j];
      assert(Math.hypot(x-e.x,y-e.y)>=d.r+F.units[e.id].r);
    }
  }
  if(land.boss)assert(foes.some(u=>u.id===land.bossId));
}
// With the same number of fights, a recent burst of other unlocks
// should make a quiet field more likely, without permanently blocking it.
{
  const quiet={...fresh(),battles:8};
  const busy={...quiet,known:familiar.concat('boar zombie wizard hoplite firearcher firewizard ninja dryad harpy banshee slime'.split(' '))};
  let gap=0;
  for(let seed=120;seed<460;seed++){
    const guest=p=>route(4,seed,p).foes.some(u=>!p.known.includes(u.id));
    const a=guest(quiet),b=guest(busy);
    if(a&&!b)gap++;
    assert(!b||a);
    assert(guest({...busy,dry:4}));
  }
  assert(gap>40);
}
const starts=new Set(),captains=new Set(),discovered=new Set(),counts={};
const add=(k,v=1)=>{counts[k]=(counts[k]||0)+v;};
const nSeeds=Number(process.argv[2]||96);
for(let i=0;i<nSeeds;i++){
  const p=fresh(),seed=seedAt(87130+i);
  let preview,scenes,lastBiome;
  for(let n=1;n<=50;n++){
    if(n%5===1){
      p.chapterKnown=p.known.slice();p.chapterBosses=p.bosses.slice();
      preview=JSON.stringify(route(n+4,seed,p));
      scenes=new Set();
    }
    const before=JSON.stringify(p),land=route(n,seed,p);
    check(land);
    if(n>1)assert.notEqual(land.scene,lastBiome);
    lastBiome=land.scene;
    assert.equal(JSON.stringify(p),before);
    assert.equal(JSON.stringify(route(n,seed,p)),JSON.stringify(land));
    const ids=land.foes.map(u=>u.id),news=ids.filter(id=>!p.known.includes(id));
    assert(news.length<=1);
    const cost=ids.reduce((v,id)=>v+Math.max(10,F.units[id].cost),0);
    const ratio=cost/budget(n);
    add('ratio'+Math.ceil(n/10),ratio/(10*nSeeds));
    add('bodies'+Math.ceil(n/10),ids.length/(10*nSeeds));
    if(ratio<.85)add('under');
    if(ratio>1.1)add('over');
    if(land.boss){
      assert.equal(JSON.stringify(land),preview);
      assert.equal(scenes.size,4);
      if(n===5)captains.add(land.bossId);
      assert(!p.bosses.slice(-3).includes(land.bossId));
      p.bosses.push(land.bossId);
    }else{
      if(n===1)starts.add(ids.slice().sort().join(' '));
      if(n<11){add('early');add('earlyNew',news.length);}
      if(ids.includes('catapult')){
        add('sieges');
        assert(n>=6&&ids.some(id=>!F.units[id].attack.range));
      }
      if(p.dry===4&&n<10)assert(news.length,'Too many familiar fields while new regular recruits are still available');
      p.dry=news.length?0:p.dry+1;
      scenes.add(land.scene);
    }
    news.forEach(id=>discovered.add(id));
    p.recent=[...p.recent,...ids].slice(-16);
    p.known.push(...news);
    p.battles++;
  }
}
console.log(nSeeds,'fresh routes',starts.size,'opening groups',captains.size,'first bosses',discovered.size,'different guests');
console.log('Early novelty',Math.round(100*counts.earlyNew/counts.early)+'% of ordinary fields,',counts.sieges,'guarded catapults');
if(nSeeds>=64){
  for(let t=1;t<=5;t++)assert(Math.abs(counts['ratio'+t]-1)<.04);
  assert((counts.under||0)<nSeeds);
  assert((counts.over||0)<nSeeds);
  assert(counts.sieges>nSeeds);
  assert(starts.size>16);
  assert(captains.size>=4);
  assert(counts.earlyNew/counts.early>.21&&counts.earlyNew/counts.early<.46);
}
if(process.argv[3]){
 const full={...fresh(),known:F.unitList.filter(u=>u.tree&&!u.hidden).map(u=>u.id)};
 for(let seed=1;seed<=100;seed++)for(const n of [1,2,3,4,5,11,14,15,20,40,50,65,70,100,101,251,901,65535])check(route(n,seed,full));
}
