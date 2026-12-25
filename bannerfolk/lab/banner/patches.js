// What every fighter leaves behind in the banner. One patch per family: a piece
// of what they did, for everybody who is still with you. How much depends on the
// stars they had. What each patch has done in a battle is counted, all in the
// same coin: health healed, saved or taken off an enemy.
(function (FO) {
'use strict';
const R=FO.draftRules, w=FO.world, {min,max,hypot,round}=Math;
const env=typeof process!=='undefined'&&process.env||{}, set=(k,d)=>env[k]?{...d,...JSON.parse(env[k])}:d;
// By stars: how much stronger a patch is than one from a fighter without any.
const GROWTH=env.GROWTH?JSON.parse(env.GROWTH):[1,2,3,4];
// What a patch is worth without a star, in hundredths unless its line says so.
const base=set('PATCH',{troll:.7,knight:4,shielder:24,viking:60,pikeman:50,archer:24,wizard:15,ninja:42,witch:10,alchemist:0.5,bomber:5,hedgehog:20,monkey:11,valkyrie:1,necromancer:5.5,golem:10,vampire:11,werewolf:1.3,boar:21,snowman:10,cub:25,dryad:12,catapult:85,minotaur:42,babydragon:4.5,ghost:7,mummy:6});
const BIG=18, FAR=100, NEAR=95, OPENING=10, LINGER=3, FIFTH=5, LOW=1/3;
const p=n=>`<b>${n}</b>`, pc=n=>p(n+'%');
// kind: what its number counts. say: the whole of it, in one line. whole: it goes
// up by one with every star, not by a share. from: the first chapter it is in.
const patches={
  troll:{name:'Healing',color:'#7ddc7a',kind:'healed',say:n=>`Everyone heals ${pc(n)} of their health every second.`},
  knight:{name:'Hits hurt less',color:'#a9c3dd',kind:'blocked',say:n=>`Every hit on your team does ${p(n)} less damage.`},
  shielder:{name:'Shots hurt less',color:'#6fb6ff',kind:'blocked',say:n=>`Enemy shooters and casters do ${pc(n)} less damage.`},
  viking:{name:'Faster when hurt',color:'#ff8a5c',kind:'damage',say:n=>`Everyone below half health attacks ${pc(n)} faster.`},
  pikeman:{name:'Big enemies',color:'#e8c07a',kind:'damage',say:n=>`Everyone does ${pc(n)} more damage to big enemies.`},
  archer:{name:'Better shooters',color:'#b6e36a',kind:'damage',say:n=>`Your shooters and casters do ${pc(n)} more damage.`},
  wizard:{name:'Second target',color:'#cdb4ff',kind:'damage',say:n=>`Every hit jumps to a second enemy nearby for ${pc(n)} of its damage.`},
  ninja:{name:'First hit',color:'#f0708f',kind:'damage',say:n=>`Everyone’s first hit on each enemy does ${pc(n)} more damage.`},
  witch:{name:'Weaken',color:'#c58cff',kind:'blocked',say:n=>`Enemies your team hits do ${pc(n)} less damage for ${LINGER} seconds.`},
  alchemist:{name:'Fire',color:'#ffa03c',kind:'damage',say:n=>`Every hit sets the enemy on fire for ${LINGER} seconds. Fire burns ${pc(n)} of their health a second.`},
  bomber:{name:'Explosions',color:'#ffd24a',kind:'damage',say:n=>`When one of yours falls, they explode for ${pc(n)} of their full health.`},
  hedgehog:{name:'Thorns',color:'#d9a36a',kind:'damage',say:n=>`Enemies who hit up close take ${pc(n)} of that damage themselves.`},
  monkey:{name:'Faster attacks',color:'#ffd95e',kind:'damage',say:n=>`Everyone attacks ${pc(n)} faster.`},
  valkyrie:{name:'Back up again',color:'#fff0b0',kind:'healed',whole:true,say:n=>n>1?`The first ${p(n)} of yours to fall get back up with half their health.`:`The ${p('first')} of yours to fall gets back up with half their health.`},
  necromancer:{name:'Raise enemies',color:'#7fe0c0',kind:'damage',say:n=>`Enemies you beat get up and fight for you, with ${pc(n)} of their health. They can’t heal.`},
  golem:{name:'More health',color:'#b9ae9c',kind:'blocked',say:n=>`Everyone has ${pc(n)} more health.`},
  vampire:{name:'Healing hits',color:'#ff5c6e',kind:'healed',say:n=>`Everyone heals ${pc(n)} of the damage they do.`},
  werewolf:{name:'Bigger team',color:'#9fb4d8',kind:'damage',say:n=>`Everyone does ${pc(n)} more damage for each fighter in your team.`},
  boar:{name:'Strong start',color:'#ff9d8a',kind:'damage',say:n=>`Everyone does ${pc(n)} more damage in the first ${OPENING} seconds.`},
  snowman:{from:2,name:'Slow',color:'#a8e4f0',kind:'blocked',say:n=>`Enemies your team hits attack ${pc(n)} slower for ${LINGER} seconds.`},
  cub:{from:2,name:'Finish off',color:'#e8b04a',kind:'damage',say:n=>`Everyone does ${pc(n)} more damage to enemies below half health.`},
  dryad:{from:2,name:'Second wind',color:'#a6e08a',kind:'healed',say:n=>`Whoever drops below a third of their health heals ${pc(n)} of it, once a battle.`},
  catapult:{from:2,name:'Big hits',color:'#d8a878',kind:'damage',say:n=>`Every fifth hit of each fighter does ${pc(n)} more damage.`},
  minotaur:{from:3,name:'After a win',color:'#ff7a5c',kind:'damage',say:n=>`Whoever beats an enemy does ${pc(n)} more damage for 5 seconds.`},
  babydragon:{from:3,name:'Dragon fire',color:'#ff9440',kind:'damage',say:n=>`When a battle starts, every enemy loses ${pc(n)} of their health.`},
  ghost:{from:3,name:'Missed hits',color:'#c8d4ff',kind:'blocked',say:n=>`${pc(n)} of all hits on your team miss.`},
  mummy:{from:3,name:'Curse',color:'#d6c48a',kind:'damage',say:n=>`Whoever beats one of yours loses ${pc(n)} of their full health.`},
};
// What a boss leaves on the banner. These have no stars.
const STOMP=4, STONE=4, HELD=4;
const trophies={
  'The Ogre':{id:'ogre_stomper',name:'Stomp',color:'#e0a070',kind:'damage',say:`Your hero stomps every ${p(STOMP)} seconds. Enemies near them fall over and take damage.`},
  Medusa:{id:'medusa_gazer',name:'Stone',color:'#b8c0a8',kind:'held',say:`Every ${p(STONE)} seconds an enemy turns to stone for ${p(HELD)} seconds.`},
  'The Hydra':{id:'hydra_great',name:'New heads',color:'#8ad08a',kind:'damage',say:`The first ${p('two')} of yours to fall are replaced by young hydras.`},
  Vale:{id:'necro_king',name:'Skeletons',color:'#b48aff',kind:'damage',say:`${p('Four')} skeletons fight for you in every battle.`},
};
const tidy=n=>n>=10?round(n):round(n*10)/10;
const worth=(f,stars)=>patches[f].whole?base[f]+stars:tidy(base[f]*GROWTH[stars]);
const say=(f,stars)=>patches[f].say(worth(f,stars));

/* ---------- at work ---------- */
// The banner of the battle at hand: {family: how much}. Only your side has one.
let on=null, done={}, busy=false, open=null, back=0, many=0, has={}, clock={}, heads=0, missed=0, power=1;
const count=(f,n,u)=>{ if (!(n>0)) return; done[f]=(done[f]||0)+n; FO.emit?.('patch',f,n,u); };
const far=u=>(u.def.attack.range||0)>=FAR, big=u=>u.def.r>=BIG;
const ours=u=>u?.side===1;
const hurt=R.hurt;
// Not through any of this again, and nobody's trait answers it.
const extra=(t,n,src,o)=>{ const was=t.hp; busy=true; try { hurt.call(FO,t,n,src,{pure:true,quiet:true,bonus:true,...o}); } finally { busy=false; } return max(0,was-max(0,t.hp)); };
// won: the bosses who left something. might: how strong what they send is.
function begin(list=[],won=[],might=1) {
  on=null; done={}; open=null; back=0; busy=false; has={}; clock={stomp:0,stone:0}; heads=2; missed=0; power=might;
  if (!list.length&&!won.length) return;
  on={}; for (const x of list) on[x.family]=worth(x.family,x.stars);
  for (const n of won) has[n]=true;
  const mine=w.units.filter(ours); many=mine.length; back=on.valkyrie||0;
  for (const u of mine) { u.full=u.maxHp; if (on.golem) u.hp=u.maxHp=round(u.maxHp*(1+on.golem/100)); }
}
const rally=R.rally;
R.rally=(units,m={})=>{ rally(units,{...m,hero:null}); FO.chapterRules?.rally(units,m); begin(m.banner,m.won,m.power); };
// Somebody a boss's patch sends into the battle.
function send(id,x,y,from,fit) {
  if (w.units.length>FO.MAX_UNITS-20) return;
  const u=FO.spawn(id,x,y,1); if (!u) return;
  u.side=1; u.sent=from; u.fit=fit; u.hp=u.maxHp=round(u.def.hp*fit); FO.emit?.('patch-rise',u,true,from);
}

const strike=FO.damage;
FO.damage=function (t,amount,src,o={}) {
  if (!on || busy || !src || src===t || src.side===t.side || !t.alive || !(amount>0)) return strike.call(this,t,amount,src,o);
  const hit=!o.quiet&&!o.pure, now=w.time; let n=amount*(src.fit||1);
  if (ours(src)) {
    let more=0; const add=(f,k)=>{ if (k>0) { more+=k; gains.push([f,k]); } }, gains=[];
    if (hit && open==null) open=w.time;
    if (on.pikeman&&big(t)) add('pikeman',on.pikeman/100);
    if (on.archer&&far(src)) add('archer',on.archer/100);
    if (on.werewolf) add('werewolf',on.werewolf*many/100);
    if (on.boar&&open!=null&&w.time-open<OPENING) add('boar',on.boar/100);
    if (hit&&on.ninja&&!(src.met||(src.met=new Set())).has(t)) { src.met.add(t); add('ninja',on.ninja/100); }
    if (on.cub&&t.hp<t.maxHp*.5) add('cub',on.cub/100);
    if (on.minotaur&&src.fresh>now) add('minotaur',on.minotaur/100);
    if (hit&&on.catapult&&(src.hits=(src.hits||0)+1)%FIFTH===0) add('catapult',on.catapult/100);
    const was=t.hp, x=t.x, y=t.y, out=hurt.call(this,t,n*(1+more),src,o), dealt=min(was,max(0,out));
    if (more) for (const [f,k] of gains) count(f,dealt*k/(1+more),t);
    if (src.quick&&hit) for (const f in src.quick) count(f,dealt*src.quick[f]/src.haste,src);
    if (src.risen&&on.necromancer) count('necromancer',dealt,src);
    if (src.sent) count(src.sent,dealt,src);
    if (on.vampire&&src.alive&&!src.risen) count('vampire',FO.heal(src,dealt*on.vampire/100),src);
    if (hit&&t.alive) {
      if (on.alchemist) { t.scorch=w.time+LINGER; t.scorched=src; }
      if (on.witch) t.hexed=w.time+LINGER;
      if (on.snowman) t.slowed=w.time+LINGER;
    }
    if (hit&&on.wizard) {
      let next=null, d=NEAR*NEAR;
      w.forNear(x,y,NEAR+FO.maxR,e=>{ if (e===t||!e.alive||e.side===src.side||e.untargetable) return; const q=(e.x-x)**2+(e.y-y)**2; if (q<d) { d=q; next=e; } });
      if (next) { count('wizard',extra(next,n*(1+more)*on.wizard/100,src),next); FO.fx?.bolt?.(x,y,next.x,next.y,'#cdb4ff'); }
    }
    return out;
  }
  if (!ours(t)) return strike.call(this,t,amount,src,o);
  // Not by luck: with one in ten, it is every tenth.
  if (hit&&on.ghost&&(missed+=on.ghost/100)>=1) { missed--; count('ghost',min(t.hp,n),t); return 0; }
  const less=(f,to)=>{ count(f,min(t.hp,n)-min(t.hp,to),t); n=to; };
  if (on.shielder&&far(src)) less('shielder',n*(1-on.shielder/100));
  if (on.witch&&src.hexed>w.time) less('witch',n*(1-on.witch/100));
  if (hit&&on.knight) less('knight',max(n*.25,n-on.knight));
  const was=t.hp, out=hurt.call(this,t,n,src,o), took=min(was,max(0,out));
  // The part of their health that is only there because of the patch.
  if (on.golem&&t.full) { const used=t.maxHp-max(0,t.hp); count('golem',used-max(used-took,t.full),t); }
  if (on.snowman&&src.slowed>now) count('snowman',took*on.snowman/(100-min(90,on.snowman)),t);
  if (on.dryad&&t.alive&&!t.winded&&t.hp<t.maxHp*LOW) { t.winded=true; count('dryad',FO.heal(t,t.maxHp*on.dryad/100),t); }
  if (hit&&on.hedgehog&&o.direct&&!o.shot&&!far(src)&&src.alive&&took>0) count('hedgehog',extra(src,took*on.hedgehog/100,t),src);
  return out;
};
const kill=FO.kill;
FO.kill=function (t,src,o) {
  if (on&&ours(src)&&!ours(t)&&t.alive) src.fresh=w.time+5;
  if (on&&t.alive&&ours(t)&&t.tag) {
    if (back>0&&src&&src!==t) { back--; t.hp=round(t.maxHp*.5); t.st=[]; count('valkyrie',t.hp,t); FO.emit?.('patch-rise',t); return; }
    if (on.mummy&&src?.alive&&src.side!==1) count('mummy',extra(src,src.maxHp*on.mummy/100,t),src);
    if (has['The Hydra']&&heads>0) { const {x,y}=t; heads--; FO.later(.5,()=>{ if (on&&!w.result) send('hydraling',x,y,'The Hydra',power*.16); }); }
    if (on.bomber) {
      const {x,y}=t, n=t.maxHp*on.bomber/100, out=kill.call(this,t,src,o);
      let sum=0; w.forNear(x,y,NEAR+FO.maxR,e=>{ if (e.alive&&e.side!==1&&!e.untargetable&&hypot(e.x-x,e.y-y)<NEAR+e.def.r) sum+=extra(e,n,t); });
      FO.emit?.('boom',x,y,NEAR,'fire'); count('bomber',sum,t); return out;
    }
  }
  const foe=on&&on.necromancer&&t.alive&&!ours(t)&&t.def.r<40&&!t.boss&&w.units.length<FO.MAX_UNITS-20, out=kill.call(this,t,src,o);
  if (foe&&!t.alive) {
    const {x,y,fit}=t, full=t.maxHp, id=t.def.id;
    FO.later(.6,()=>{
      if (!on||w.result) return;
      const u=FO.spawn(id,x,y,1); if (!u) return;
      u.side=1; u.risen=true; u.fit=fit; u.hp=u.maxHp=max(1,round(full*on.necromancer/100)); FO.emit?.('patch-rise',u,true);
    });
  }
  return out;
};
const step=FO.step;
let beat=0;
FO.step=function (dt) {
  const out=step.call(this,dt);
  if (!on||w.result) return out;
  beat+=dt; const tick=beat>=.25?beat:0; if (tick) beat=0;
  if (!clock.begun) { clock.begun=true; if (has.Vale) { const mine=w.units.filter(u=>u.alive&&ours(u)), x=mine.reduce((s,u)=>s+u.x,0)/mine.length, y=mine.reduce((s,u)=>s+u.y,0)/mine.length; for (let i=0;i<4;i++) send('skeleton',x+70,y+(i-1.5)*44,'Vale',power*1.1); } }
  if (on.babydragon&&!clock.burnt&&open!=null) { clock.burnt=true; for (const u of w.units.slice()) if (u.alive&&!ours(u)&&!u.untargetable) { const {x,y}=u; count('babydragon',extra(u,u.maxHp*on.babydragon/100,null),u); FO.fx?.flame?.(x,y); } }
  if (open!=null&&has['The Ogre']&&(clock.stomp+=dt)>=STOMP) {
    const h=w.units.find(u=>u.alive&&ours(u)&&u.first); clock.stomp=0;
    if (h) { FO.emit?.('stomp',h); w.forNear(h.x,h.y,NEAR+FO.maxR,e=>{ if (e.alive&&!ours(e)&&!e.untargetable&&hypot(e.x-h.x,e.y-h.y)<NEAR+e.def.r) { FO.applyStatus(e,'stun',e.boss?.6:1.2,h); count('The Ogre',extra(e,h.maxHp*.25,h),e); } }); }
  }
  if (open!=null&&has.Medusa&&(clock.stone+=dt)>=STONE) {
    clock.stone=0; const l=w.units.filter(u=>u.alive&&!ours(u)&&!u.untargetable&&!u.stunned&&!u.boss), t=l.length?l.reduce((a,b)=>b.hp>a.hp?b:a):w.units.find(u=>u.alive&&!ours(u)&&u.boss&&!u.stunned);
    if (t) { FO.applyStatus(t,'petrified',t.boss?HELD/3:HELD,null); count('Medusa',1,t); }
  }
  for (const u of w.units) {
    if (!u.alive) continue;
    if (ours(u)) {
      u.quick=null; let fast=0;
      if (on.monkey) (u.quick={}).monkey=fast=on.monkey/100;
      if (on.viking&&u.hp<u.maxHp*.5) { (u.quick||(u.quick={})).viking=on.viking/100; fast+=on.viking/100; }
      if (fast) { u.haste=1+fast; if (!u.stunned) u.cd-=dt*u.rateMul*fast; }
      if (tick&&on.troll&&!u.risen) count('troll',FO.heal(u,u.maxHp*on.troll/100*tick),u);
    } else if (on.snowman&&u.slowed>w.time&&!u.stunned) u.cd+=dt*u.rateMul*min(.9,on.snowman/100);
    if (!ours(u)&&tick&&u.scorch>w.time) count('alchemist',extra(u,u.maxHp*on.alchemist/100*tick,u.scorched?.alive?u.scorched:null),u);
  }
  return out;
};
FO.patches={patches,trophies,base,GROWTH,worth,say,begin,get on(){return on;},get done(){return done;}};
})(typeof window==='undefined'?global.FO:window.FO);
