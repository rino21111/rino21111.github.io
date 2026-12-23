// Paired, full-length discovery Marches. Each policy gets a fresh engine,
// with the same initial journal, starter menu, banner, leader and upgrades.
// Run with Node from the game directory. See lab/reports/strategy.md.
'use strict';
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path');
const assert=require('node:assert/strict');
const {seedAt}=require('./marchsim');
const {engine,battle,forecast}=require('./discovery');
const {createDrafter}=require('./march-objectives-draft');
const copy=a=>JSON.parse(JSON.stringify(a));
// Absolute card strength, without subtracting the unit replaced by a
// promotion. The other stats policy measures the net strength gained.
function biggest(F,s,pool){
  const score=o=>{
    const p={...o,joined:s.crew[o.uid-1]?.joined??s.field};
    const {hp,power}=F.marchCompany.stats(p),a=F.marchCompany.attack(p);
    return hp*Math.max(1,Math.round((a.dmg||0)*power))/(a.cd||1);
  };
  const values=pool.map(score);
  return pool[values.indexOf(Math.max(...values))];
}
let histories;
// Reconstruct a returning guide from earlier simulated runs. Stop after
// the loss that preceded the archived profile's last March.
function prior(index,D){
  if(index%2===0)return D.clean();
  histories??=['normal','quick','rush'].flatMap(name=>{
    const file=path.resolve(__dirname,'../output/bosses/'+name+'.jsonl.gz');
    return zlib.gunzipSync(fs.readFileSync(file)).toString().trim().split('\n').map(JSON.parse).filter(r=>r.runs>1);
  });
  const row=histories[Math.floor(index/2)%histories.length],p=D.clean();
  for(const e of row.events){
    if(e.run===row.runs)break;
    D.enter(p,{field:e.n,seed:e.seed,crew:e.crew.map(id=>({id})),hand:e.hand.map(o=>o[1])},
      {boss:!!e.boss,bossId:e.boss,foes:e.enemies.map(id=>({id}))});
    if(e.win)p.wins++;
    for(const c of e.found){
      if(c.feat)p.feats.push(c.feat);
      if(!p.known.includes(c.id)){
        p.known.push(c.id);p.fresh=p.fresh.concat(c.id).slice(-16);
        if(p.battles>30&&!D.nextBanner(p))p.dry=0;
      }
    }
    assert.equal(p.known.length,e.size);
  }
  assert.deepEqual(Array.from(p.known),row.known.slice(0,p.known.length));
  return p;
}
function plan(index,policy,control='auto',rules='live',record,override,experiment){
  assert(['auto','manual','fixed'].includes(control));
  assert(['live','solo','ordinary'].includes(rules));
  const {F}=engine(experiment?.answers?'answers':experiment?.tradeoffs?'tradeoffs':experiment?.specialize?'specialize':!!experiment),D=F.discovery,C=F.marchCompany,M=F.marchFields;
  const draft=createDrafter(F),p=D.read();
  const custom=experiment?.drafter(F,policy);
  if(experiment){
    if(experiment.setup)experiment.setup(F);
    if(experiment.label==='basic')F.marchSpecialize.basic=true;
    if(!experiment.enabled)F.marchBuilds.prepare=()=>{};
    if(!experiment.offers)F.marchBuilds.offer=null;
  }
  // Change only combat preparation, preserving card generation, rank
  // bonuses, unit traits and what each drafting policy looks for.
  if(rules==='solo')F.marchAssists.prepare=()=>{};
  if(rules!=='live')F.marchOpenings.prepare=()=>{};
  Object.assign(p,prior(index,D));
  const fixed=control==='fixed';
  const neutral=copy(p);
  let anchor=D.snapshot(neutral);
  const seed=seedAt(index*311+17),rng=F.battleStream(seed^0x7c387d15);
  const draw=pool=>pool[Math.floor(rng()*pool.length)];
  const snapshot=D.snapshot(p),company=draw(C.starts(seed,snapshot)),banner=draw(D.banners(snapshot)),upgrade=draw([0,1]);
  const s={seed,company:company.name,banner,crew:company.crew,discovery:snapshot,history:[],field:1,regroup:true};
  const eligible=u=>F.units[u.id].ai==='fighter'&&F.units[u.id].attack.dmg;
  s.captain=(s.crew.find(a=>banner==='phoenix'&&F.units[a.id].attack.range>95&&eligible(a))||s.crew.find(eligible)).uid;
  s.leader=control==='manual'?s.captain:null;
  const start=s.crew.map(u=>u.id);
  const row={index,seed,policy,control,rules,guide:p.known.length,company:s.company,start,banner,upgrade,captain:s.captain,events:[]};
  let e;
  if(experiment){
    row.rules=experiment.label || (experiment.enabled?'builds':experiment.offers?'offers':'old');
    F.on('march-build',(u,v,t,k)=>{
      e.moves[k]=(e.moves[k]||0)+1;
      if(experiment.specialize&&!F.marchSpecialize.basic&&u.assist.rank>=2&&v.assist.rank>=2)
        e.finishes[k]=(e.finishes[k]||0)+1;
    });
  }
  F.on('march-assist',()=>e.assists++);
  F.on('march-follow',()=>e.follow++);
  let preview;
  const K=F.marchCloser;
  if(K)s.regroup=K.full();
  for(;;){
    const n=s.field;
    // The enemy budget eventually plateaus. Censor a surviving company
    // after twenty chapters and mark it as still alive.
    if(n>(override?.stop||100)){row.cleared=n-1;row.censored=true;return row;}
    const map=fixed?anchor:s.discovery;
    const full=M.route(n,seed,map);
    let land=full;
    if(n%5===1)preview=M.route(n+4,seed,map);
    if(land.boss)assert.deepEqual(land,preview);
    // The word on this field comes before the hand is dealt.
    if(n>1)forecast(F,s,full);
    if(n===4)s.bannerUpgrade=upgrade;
    const pool=n===1?[]:C.options(s,land);
    let card,before;
    if(pool.length){
      assert(pool.length<=3&&pool.every(o=>o.uid||p.known.includes(o.id)));
      const take=cards=>cards[Math.floor(F.battleStream(seed^Math.imul(n,0x44752b75))()*cards.length)];
      if(custom)card=custom(s,pool,row);
      else if(policy==='biggest')card=biggest(F,s,pool);
      else if(policy==='random')card=take(pool);
      else if(policy==='category'){
        // Does it matter WHICH unit? Keep the cohesive policy's decision
        // to recruit or promote on this hand. Randomize within that type.
        const wanted=draft('cohesive',s,pool,land);
        card=take(pool.filter(o=>!!o.uid===!!wanted.uid));
      }else if(policy==='train'){
        const ups=pool.filter(o=>o.uid);
        card=take(ups.length?ups:pool);
      }else card=draft(policy,s,pool,land);
      // Optional single-hand experiment. Resume the same decision rule
      // immediately after selecting one alternative available in this hand.
      if(override?.field===n)card=pool[override.slot];
      assert(pool.includes(card));
      experiment?.picked?.(s,pool,card,row);
      s.hand=pool.map(o=>o.id);
      if(experiment?.repick)before=copy({crew:s.crew,history:s.history,pick:s.pick,spent:s.spent});
      C.apply(s,card,pool);
    }
    let retry=false;
    for(;;){
      e={n,retry,land:land.name,scene:land.scene,boss:land.bossId,foes:land.foes.map(t=>t.id),
        crew:s.crew.map(u=>u.id),ranks:s.crew.map(u=>u.steps),hand:pool.map(o=>[o.uid||0,o.id]),
        pick:card?[card.uid||0,card.id]:null,assists:0,follow:0};
      if(experiment){
        const B=F.marchBuilds;
        e.moves={};
        if(experiment.specialize){
          e.finishes={};
          e.mastered=B.kinds.filter(k=>s.crew.some(p=>B.links(s.crew,p).some(o=>o.level>=4&&o.k===k)));
        }
        e.offered=pool.filter(o=>o.steps).map(o=>o.steps);
        e.online=B.kinds.filter(k=>s.crew.some(p=>B.links(s.crew,p).some(o=>o.level&&o.k===k)));
      }
      const ix=record?{s:copy(s),land:copy(land)}:null;
      const b=battle(F,s,land,control==='manual'?'scripted':false,185);
      assert.notEqual(b.win,null);
      Object.assign(e,{win:b.win,time:b.time,left:b.left,actions:b.actions});
      if(record)record({...e,...ix,policy});
      row.events.push(e);
      if(b.win){
        if(fixed){
          // Only enemies affect this diagnostic schedule. All arms receive
          // the same exact world. Offers still follow each real company.
          D.enter(neutral,{seed,field:n,crew:[]},land);
          anchor=D.snapshot(neutral,anchor,n+1);
        }
        if(land.boss)s.regroup=K?K.full():true;
        delete s.tried;
        F.marchAnswers?.won?.(s,land);
        delete s.retryPlan;delete s.hand;
        s.field++;s.discovery=D.snapshot(p,s.discovery,s.field);
        break;
      }
      if(!s.regroup){row.cleared=n-1;return row;}
      // Regroup can also change the last pick, from the same hand.
      const again=before&&experiment.repick(s,pool,card,row);
      if(again&&again!==card){
        Object.assign(s,copy(before));if(before.spent===undefined)delete s.spent;
        card=again;C.apply(s,card,pool);
      }
      if(K){K.lost(s);land=K.muster(s,full);}else s.regroup=false;
      retry=true;s.retryPlan='mirror';
      for(const u of s.crew)u.y=880-u.y;
    }
  }
}
function fork(index,field){
  // Replay from the same start for each card so all combat RNG, discoveries,
  // offers, banner choices and Regroup flags are carried through normally.
  const base=copy(plan(index,'cohesive'));
  const e=base.events.find(e=>e.n===field);
  assert(e?.hand.length,'Choose a field with a draft');
  return e.hand.map((option,slot)=>{
    const trial=copy(plan(index,'cohesive','auto','live',null,{field,slot}));
    const pos=base.events.indexOf(e);
    assert.deepEqual(trial.events.slice(0,pos),base.events.slice(0,pos));
    for(const key of ['scene','land','foes','hand'])assert.deepEqual(trial.events[pos][key],e[key]);
    assert.deepEqual(trial.events[pos].pick,option);
    if(option[0]===e.pick[0] && option[1]===e.pick[1])
      assert.deepEqual(trial,base);
    return {...trial,forced:{field,slot}};
  });
}
module.exports={plan,prior,fork};
if(require.main===module){
  if(process.argv[2]==='fork'){
    for(const row of fork(+process.argv[3],+process.argv[4]))console.log(JSON.stringify(row));
    return;
  }
  const [start=63000,count=1,control='auto',rules='live',policies='cohesive,stats,random,balanced,partners']=process.argv.slice(2);
  for(let i=+start;i<+start+ +count;i++)for(const policy of policies.split(',')){
    console.log(JSON.stringify(plan(i,policy,control,rules)));
  }
}
