// Profiles have separate storage and fresh game instances. No projected win
// probabilities. Run every fight through the game's 60 Hz simulation.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const {seedAt,load}=require('./marchsim');
const {createDrafter}=require('./march-objectives-draft');
function engine(builds=false){
  const {FO:F}=load({banners:true});
  F.flags.leader=F.flags.discovery=true;
  F.flags.marchBuilds=!!builds;
  F.flags.marchAnswers=builds==='answers';
  F.flags.marchTradeoffs=F.flags.marchAnswers||builds==='tradeoffs';
  F.flags.marchSpecialize=F.flags.marchTradeoffs||builds==='specialize';
  F.flags.secrets=F.flags.marchAnswers;
  // CLOSER=off plays the answers without the closer fights (?closer=off).
  F.flags.closer=F.flags.marchAnswers&&process.env.CLOSER!=='off';
  // ONERAISE=off keeps the ten-second banner (?oneRaise=off).
  F.flags.oneRaise=F.flags.marchAnswers&&process.env.ONERAISE!=='off';
  // FORECAST=off goes back to the odds by points (?forecast=off).
  F.flags.forecast=F.flags.closer&&process.env.FORECAST!=='off';
  const store={},window={FO:F,addEventListener(){},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v}};
  const context=vm.createContext({window,Math});
  for(const name of [...(F.flags.secrets?['discovery-feats']:[]),'discovery','discovery-fields','discovery-company','march-leader',...(F.flags.marchSpecialize?['march-specialize']:[]),...(builds?['march-builds']:[]),...(F.flags.marchAnswers?['march-answers']:[]),...(F.flags.closer?['march-closer']:[]),...(F.flags.forecast?['march-forecast']:[])]){
    const f=path.resolve(__dirname,'../js/'+name+'.js');
    vm.runInContext(fs.readFileSync(f,'utf8'),context,{filename:f});
  }
  return {F,store};
}
function battle(F,s,land,manual,seconds){
  const {marchLeader:L,marchCompany:C,world:w,banners:B}=F;
  L.clear();F.clearField();w.nextId=1;
  w.ground={scene:land.scene};w.touchTiles();w.rebuildGrid();
  for(const p of s.crew){
    const u=F.spawn(p.id,p.x,p.y,1);u.tag=p.uid;C.train(u,p);
  }
  C.equip(s,w.units);
  for(const p of land.foes)F.spawn(p.id,p.x,p.y,0);
  w.rebuildGrid();
  assert.equal(C.fight(s),'ok');
  w.dusk=180;
  for(const u of w.units)u.face=u.team===1?1:-1;
  // A retry can still display the last sighting. Log it only on the first attempt.
  const carried=s.foundAt===s.seed+'/'+s.field?s.found.length:0;
  F.discovery.begin(s,land);
  const captain=w.units.find(u=>u.tag===s.captain);
  if(s.leader)L.bind(captain);
  let tick=0,next=s.retryPlan?120:60,posted=false,actions=[];
  while(w.mode==='running' && tick<184*60 && tick<seconds*60){
    if(manual==='scripted'){
      // Matched input attempts. No target selection, HP thresholds or
      // reaction to team composition. Death and cooldowns can block a call.
      if(tick===60&&captain?.alive&&L.command(null,{x:620,y:440}))
        actions.push({tick,kind:'move',x:620,y:440});
      if((tick===240||tick===840)&&captain?.alive&&B.ready(captain)&&B.activate(captain))
        actions.push({tick,kind:'banner'});
    }else if(manual && captain.alive && tick>=next && actions.length<3){
      next=tick+60;
      const group=w.units.filter(u=>u.tag&&u.side===1&&u.alive);
      if(!posted && group.length){
        const at=k=>Math.round(group.reduce((t,u)=>t+u[k],0)/group.length/20)*20;
        const p={x:at('x')+(s.retryPlan?60:0),y:at('y')};
        if(L.command(null,p)){actions.push({tick,kind:'move',...p});next=tick+120;posted=true;}
      }else if((tick>=240||captain.hp<captain.maxHp*.65||group.some(u=>u.hp<u.maxHp*.5)) && B.ready(captain) && B.activate(captain)){
        actions.push({tick,kind:'banner'});next=tick+120;
      }
    }
    L.steer();F.step(F.DT);tick++;
  }
  assert(w.result || tick>=seconds*60);
  return {time:tick/60,win:w.result?w.result.winnerTeam===1:null,actions,
    left:w.units.filter(u=>u.alive&&u.tag&&u.team===1).length,found:s.found.slice(carried)};
}
// What the page's worker does between fields: try the field out with the company
// as it stands, before the hand is dealt. Leaves the journal alone.
function forecast(F,s,land){
  const T=F.marchForecast;
  if(!T||s.field<2)return;
  const live=F.discovery.read(),kept=JSON.parse(JSON.stringify(live)),margins=[];
  for(let i=0;i<T.tune.tries;i++)margins.push(T.trial(s,land,i));
  for(const k of Object.keys(live))if(!(k in kept))delete live[k];
  Object.assign(live,kept);
  s.forecast={field:s.field,margin:T.mean(margins)};
}
const styles=['curious','builder','random'];
function hour(index,style,minutes=60,speed=1,record,rules='current'){
  const {F}=engine(),{discovery:D,marchCompany:C,marchFields:M}=F;
  // Isolate the two changes on the same player streams.
  assert(['current','baseline','pacing','bosses'].includes(rules));
  F.flags.marchPacing=rules==='current'||rules==='pacing';
  F.flags.marchBosses=rules==='current'||rules==='bosses';
  const draft=createDrafter(F),p=D.read(),events=[],manual=style==='builder';
  let clock=0,attempt=0;
  const limit=minutes*60;
  while(clock<limit){
    const seed=seedAt(index*257+attempt++),snapshot=D.snapshot(p);
    const choices=C.starts(seed,snapshot),bannerList=D.banners(snapshot);
    const rng=F.battleStream(seed^0x845b28fe),pick=a=>a[Math.floor(rng()*a.length)];
    const company=style==='curious'?choices.slice().sort((a,b)=>score(b)-score(a))[0]:pick(choices);
    function score(c){return c.crew.reduce((v,u)=>v+p.fresh.lastIndexOf(u.id),0);}
    const s={seed,company:company.name,banner:pick(bannerList),crew:company.crew,discovery:snapshot,
      history:[],field:1,regroup:true};
    s.captain=(s.crew.find(a=>s.banner==='phoenix'&&F.units[a.id].attack.range>95&&F.units[a.id].attack.dmg)||
      s.crew.find(a=>F.units[a.id].ai==='fighter' && F.units[a.id].attack.dmg)).uid;
    s.leader=manual?s.captain:null;
    let promised;
    while(true){
      const n=s.field;
      const land=M.route(n,seed,s.discovery),boss=M.route(n+4-(n-1)%5,seed,s.discovery);
      if(n%5===1)promised=boss;
      assert.deepEqual(boss,promised);
      const pool=n===1?[]:C.options(s,land);
      if(n===4)s.bannerUpgrade=pick([0,1]);
      let chosen;
      if(pool.length){
        assert(pool.length<=3 && pool.every(o=>o.uid||p.known.includes(o.id)));
        const card=style==='random'?pick(pool):style==='builder'?draft('cohesive',s,pool,land):
          pick(pool.filter(o=>!p.known.includes(o.id)).length?pool.filter(o=>!p.known.includes(o.id)):
            pool.filter(o=>p.fresh.includes(o.id)).length?pool.filter(o=>p.fresh.includes(o.id)):pool);
        s.hand=pool.map(o=>o.id);chosen=[card.uid||0,card.id];
        C.apply(s,card,pool);
      }
      let retry=false;
      do{
        // Wall time outside combat is an assumption. Count a field only
        // after pressing Fight. Don't award a win after the hour ends.
        clock+=speed*(retry?28:n===1?85:55+(n===4?12:0));
        if(clock>=limit)break;
        const knownBefore=p.known.slice();
        const event={seed,run:attempt,n,retry,at:+clock.toFixed(2),name:land.name,scene:land.scene,
          shape:land.shape,boss:land.bossId,company:s.company,banner:s.banner,crew:s.crew.map(a=>a.id),
          enemies:land.foes.map(a=>a.id),hand:pool.map(o=>[o.uid||0,o.id]),pick:chosen,prior:p.known.length};
        if(record)record(event,s,land,p);
        Object.assign(event,battle(F,s,land,manual,limit-clock));
        event.size=p.known.length;
        events.push(event);
        if(!retry && !land.boss)assert(new Set(event.enemies.filter(id=>!knownBefore.includes(id))).size<=1);
        clock+=event.time;
        if(event.win){
          if(land.boss)s.regroup=true;
          delete s.retryPlan;delete s.hand;
          s.field++;s.discovery=D.snapshot(p,s.discovery,s.field);
          break;
        }
        if(!s.regroup||event.win==null)break;
        s.regroup=false;retry=true;s.retryPlan='mirror';
        for(const a of s.crew)a.y=880-a.y;
      }while(true);
      if(clock>=limit||!events.at(-1)?.win)break;
    }
  }
  return {index,style,speed,minutes,base:D.base,known:p.known,feats:p.feats,wins:p.wins,battles:p.battles,runs:p.runs,events};
}
module.exports={engine,hour,battle,forecast,styles};
if(require.main===module){
  const [start=0,count=1,minutes=60,speed=1,mode='all',rules='current']=process.argv.slice(2);
  for(let i=+start;i<+start+ +count;i++)for(const style of mode==='all'?styles:[mode]){
    console.log(JSON.stringify(hour(i,style,+minutes,+speed,null,rules)));
  }
}
