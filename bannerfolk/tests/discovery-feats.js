// node tests/discovery-feats.js
// Every feat that unlocks a sandbox fighter: earned by the battle it describes,
// and not by one that just misses. Then the journal, two tabs, and the cheat.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const {engine}=require('../lab/discovery');
const {F}=engine('answers'),U=F.units;
const read=name=>fs.readFileSync(path.resolve(__dirname,'../js/'+name+'.js'),'utf8');
const key='bannerfolk.discovery.answers.1';
const shelf=(seed={})=>({...seed,getItem(k){return this[k]??null;},setItem(k,v){this[k]=v;}});
function tab(store=shelf(),flags={}){
  const hooks={};
  const FO={...F,flags:{...F.flags,...flags},featBook:undefined,world:{units:[],fallen:[],time:20},on:(e,fn)=>(hooks[e]??=[]).push(fn)};
  const window={FO,localStorage:store,addEventListener(){}};
  const context=vm.createContext({window});
  vm.runInContext(read('discovery-feats'),context);vm.runInContext(read('discovery'),context);
  const fire=(e,...a)=>{for(const fn of hooks[e]||[])fn(...a);};
  return {FO,fire,book:FO.discovery,store};
}
let uid=0;
const enemy=(id='goblin')=>({id:++uid,def:U[id],team:0,alive:true,hp:10,maxHp:10});
// One battle from start to finish. standing: how many of the company survive.
function fight(t,o={}){
  const {crew=['knight','archer','viking','medic','pikeman'],standing=crew.length,win=true,field=3,boss=false,time=20,kos=[],health=1,foes=[],
    left=0,pauses=0,calls=0,medals=0,steps=1,banner='oak',s:old={},stop}=o;
  const w=t.FO.world;
  const s={...old,seed:7,field,banner,crew:crew.map((id,i)=>({id,uid:i+1,steps:Array.isArray(steps)?steps[i]:steps,medals:i?0:medals}))};
  w.time=0;w.fallen=[];
  const mine=s.crew.map(p=>({id:++uid,def:U[p.id],tag:p.uid,team:1,alive:true,hp:100,maxHp:100,kills:0}));
  const red=[...foes.map(enemy),...Array.from({length:left},()=>enemy())];
  w.units=[...mine,...red];
  t.book.begin(s,{foes:[],boss,bossId:boss?'rhino':undefined});
  // kos: [who, at what time] for each enemy knocked out.
  kos.forEach(([who,at],i)=>{const e=red[i]||enemy();e.alive=false;w.time=at;mine[who].kills++;t.fire('death',e,mine[who]);});
  for(let i=0;i<calls;i++)t.fire('banner',mine[0]);
  for(let i=0;i<pauses;i++)t.FO.featBook.pause();
  mine.forEach((u,i)=>{if(i>=standing){u.alive=false;w.fallen.push(u);}else u.hp=100*health;});
  w.time=time;
  if(stop)t.fire('reset');
  t.fire('end',win?{kind:'win',winnerTeam:1}:{kind:'win',winnerTeam:0});
  return s;
}
const gets=(...fights)=>{const t=tab();let s={};for(const o of fights)s=fight(t,{...o,s:o.fresh?{}:{deeds:s.deeds,...o.s}});return t.book.read().feats;};
const many=(n,id='knight')=>Array(n).fill(id),times=(n,o)=>Array.from({length:n},(_,i)=>({...o,field:i+1}));
const row=(n,who=0,gap=1)=>Array.from({length:n},(_,i)=>[who,i*gap]);
// feat: [battles that earn it, battles that must not]
const cases={
  plain:[[{crew:many(8),steps:0}],[{crew:many(8),steps:[1,0,0,0,0,0,0,0]}]],
  quick:[[{time:9.9}],[{time:10}]],
  twenty:[[{field:20,boss:true}],[{field:19}]],
  slow:[[{time:45}],[{time:44.9}]],
  doctor:[[{boss:true,field:5,crew:['medic','knight','viking'],standing:1}],[{boss:true,field:5,crew:['knight','viking','medic'],standing:2}]],
  vibes:[times(3,{}),[{},{standing:4},{},{}]],
  jewels:[[{medals:5}],[{medals:4}]],
  best:[[{crew:['boar','knight'],kos:[[0,1],[0,2],[1,3]]}],[{crew:['boar','knight'],kos:[[0,1],[1,3]]}]],
  personal:[[{kos:row(15)}],[{kos:row(14)}]],
  three:[[{standing:3}],[{standing:4}]],
  golden:[[{field:8,crew:many(8)}],[{field:8,crew:many(9)}]],
  flock:[[{crew:['knight','knight_paladin','knight','knight','archer']}],[{crew:['knight','knight_paladin','knight','archer']}]],
  both:[[{crew:many(6),standing:3}],[{crew:many(5),standing:3}]],
  almost:[[{win:false,left:1}],[{win:false,left:2}]],
  shave:[[{health:.09}],[{health:.1}]],
  manager:[[{field:15,boss:true}],[{field:14}]],
  viral:[[{crew:many(15)}],[{crew:many(14)}]],
  lag:[[{pauses:5}],[{pauses:4}]],
  serial:[Array.from({length:5},(_,i)=>({field:1,s:{seed:i}})),Array.from({length:4},(_,i)=>({field:1,s:{seed:i}}))],
  gator:[[{crew:['lizard_caiman','knight']}],[{crew:['knight','boar']}]],
  sweep:[times(15,{}),[...times(6,{}),{win:false,left:4},...times(14,{})]],
  colours:[['oak','horn','wolf'].map(banner=>({boss:true,field:5,banner})),['oak','horn','oak'].map(banner=>({boss:true,field:5,banner}))],
  heads:[[{kos:row(3,0,.1)}],[{kos:[[0,1],[0,1.1],[1,1.1],[0,1.4]]}]],
  graves:[[{foes:many(50,'skeleton'),kos:row(50)}],[{foes:many(49,'skeleton').concat('goblin'),kos:row(50)}]],
  hunger:[Array(10).fill({kos:row(100)}),[...Array(9).fill({kos:row(100)}),{kos:row(99)}]],
  chorus:[[{calls:60},{calls:40}],[{calls:60},{calls:39}]]
};
const {feats}=F.featBook;
assert.equal(feats.length,27);
assert.equal(Object.keys(cases).concat('quit').sort().join(),feats.map(f=>f.id).sort().join());
assert.equal(new Set(feats.map(f=>f.unit)).size,27);
assert.equal(new Set(F.discovery.feats.map(f=>f.id)).size,31);
// Fields 1 to 5 differ by seed, so give each start its own.
cases.serial=cases.serial.map(list=>list.map((o,i)=>({...o,start:i})));
for(const [id,[yes,no]] of Object.entries(cases)){
  if(id==='serial'){
    for(const [list,want] of [[yes,true],[no,false]]){
      const t=tab();
      list.forEach((o,i)=>{t.book.read().last='';fight(t,{field:1});});
      assert.equal(t.book.read().feats.includes(id),want,id+' '+want);
    }
    continue;
  }
  assert(gets(...yes).includes(id),id+' was not earned');
  assert(!gets(...no).includes(id),id+' came too easily');
  // A victory's feat needs the victory.
  if(id!=='almost'&&!['graves','hunger','chorus'].includes(id))
    assert(!gets(...yes.map(o=>({...o,win:false,left:4}))).includes(id),id+' came from a defeat');
}
// A sandbox battle, or one that was reset, earns nothing.
{
  const t=tab();
  fight(t,{time:5,stop:true});
  assert.equal(t.book.read().feats.length,0);
  t.FO.world.units=[];t.fire('end',{kind:'win',winnerTeam:1});
  assert.equal(t.book.read().feats.length,0);
}
// A prize opens in the sandbox and the guide, and nowhere the game deals from.
{
  const t=tab(),before=t.book.read().known.slice();
  assert(!t.book.visible('justin')&&!t.book.visible('ryan'));
  const s=fight(t,{time:5});
  assert.equal(JSON.stringify(s.found),JSON.stringify([{id:'justin',source:'feat',feat:'quick'}]));
  assert(t.book.has('justin')&&t.book.visible('justin')&&!t.book.has('ryan'));
  assert.deepEqual(Array.from(t.book.read().known),Array.from(before));
  assert.equal(t.book.roster()[0],'justin');
  assert.equal(t.book.nextBanner(t.book.read()),4);
  fight(t,{time:5,field:4});
  assert.equal(t.book.roster().filter(id=>id==='justin').length,1);
  // A family comes all at once.
  fight(t,{field:6,kos:row(3,0,.1)});
  for(const id of ['cerberus','cerb_three','cerb_warden'])assert(t.book.has(id),id);
  // The next visit remembers.
  const again=tab(t.store);
  assert(again.book.has('cerb_three')&&again.book.has('justin'));
  assert.equal(again.book.read().tally.kos,3);
}
// Giving up counts on the first field only.
{
  const t=tab();
  t.book.quit({field:2,found:[]});assert(!t.book.has('bryan'));
  const s={field:1};t.book.quit(s);assert(t.book.has('bryan'));assert.equal(s.found[0].feat,'quit');
}
// Two tabs add up, and neither loses what the other found.
{
  const a=tab(),b=tab(a.store);
  fight(a,{time:5,kos:row(4)});fight(b,{time:50,kos:row(2)});
  assert(b.book.has('justin')&&b.book.has('ryan'));
  assert.equal(b.book.read().tally.kos,6);
}
// The cheat: everybody, without a single discovery. It begins off for everyone,
// also for the players an older version gave the full roster to.
{
  const t=tab(shelf({[key]:JSON.stringify({known:['boar'],full:true,battles:3})}));
  assert(!t.book.full()&&t.book.visible('boar')&&!t.book.visible('dragon')&&!t.book.visible('nemo'));
  t.book.setFull(true);
  assert(t.book.visible('dragon')&&t.book.visible('nemo')&&!t.book.has('nemo'));
  assert(tab(t.store).book.full());
  assert.equal(t.book.roster().length,10);
  t.book.setFull(false);
  assert(!tab(t.store).book.visible('nemo'));
  // Broken or hostile saves are read as nothing at all.
  const odd=tab(shelf({[key]:JSON.stringify({feats:['quick','nope',7],tally:{kos:-4,undead:'9',colours:['oak','pirate',{}]},cheat:'yes',newest:'nobody'})})).book.read();
  assert.equal(JSON.stringify([odd.feats,odd.tally,odd.cheat,odd.newest]),JSON.stringify([['quick'],{undead:0,kos:0,calls:0,colours:['oak']},false,'']));
}
// ?secrets=off is the game as it was.
{
  const t=tab(shelf({[key]:JSON.stringify({full:true,feats:['quick']})}),{secrets:false});
  assert(t.book.full()&&t.book.feats.length===4&&!t.book.has('justin'));
  fight.call(null,{...t,FO:{...t.FO,world:t.FO.world,featBook:{pause(){}}}},{time:5});
  assert.equal(t.book.read().feats.length,0);
}
console.log('27 feats earned and narrowly missed, families, giving up, two tabs, the cheat and secrets=off: passed');
