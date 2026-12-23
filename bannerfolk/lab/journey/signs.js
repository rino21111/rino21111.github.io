// Combinations in the rough journey. Every star teaches a fighter one thing,
// and they keep it whatever they become next: to leave a sign on whoever they
// hit, or to strike a sign that somebody else has left. A struck sign bursts
// and is gone. One of them alone does nothing, so a band is built for them.
(function (FO) {
'use strict';
const R=FO.draftRules, w=FO.world, env=typeof process!=='undefined'&&process.env||{};
const set=(k,v)=>env[k]?JSON.parse(env[k]):v;
// Who beats whom decides less here than in the draft, and never grows. A star
// is worth much more. Everyone has more health, so there is time for combinations.
Object.assign(R.law,{beat:set('BEAT',2),take:set('TAKE',.6),step:set('STEP',.2),hp:set('HP',1.35),few:true});
// Each sign has a banner. Under it, the hero leaves that sign from the start.
const signs={
  fire:{banner:'phoenix',word:'fire',color:'#ff8a3c'},
  cold:{banner:'storm',word:'frost',color:'#7fd8ff'},
  blood:{banner:'wolf',word:'blood',color:'#ff5468'},
  held:{banner:'oak',word:'root',color:'#a6dd5a'},
  curse:{banner:'raven',word:'curse',color:'#c79bff'},
};
// What the three stars of every path teach: +fire leaves foes burning, !fire
// strikes the burning. Learned twice, they do it twice as well.
const lessons={
  pike_halberd:'!held +blood +curse', hoplite:'+cold !curse !held', netter:'+held !held !cold',
  lancer:'!held +cold +blood', knight_paladin:'+fire !curse !fire',
  viking_berserker:'!blood +cold !held', axeman:'+blood !cold +cold',
  firearcher:'+fire !fire !cold', archer_hook:'+held !blood !fire', crossbow:'!cold +blood +held', longbow:'!fire +curse !curse',
  waterwizard:'!fire +blood !fire', frostwizard:'+cold !cold +cold', firewizard:'+fire !fire +fire', airwizard:'!blood +held +held',
  ninja_smoke:'!curse +blood !blood', ninja_poison:'+blood !curse +curse',
  troll_stone:'!held !held +cold', troll_rain:'!fire +held !held',
  golem_quake:'+held !blood !fire', golem_kiln:'!fire +fire +fire',
  harpy_snatcher:'!cold +held !held', harpy_gale:'+cold !fire +held',
  witch_frog:'!blood +curse +curse', witch_piper:'+held !held !cold',
  necro_lord:'+curse !cold +blood', necro_souls:'!held +curse !curse',
  snow_blizzard:'!curse +cold +held', snow_slush:'+cold !curse !held',
  shield_pavise:'+cold !curse +held', shield_basher:'!cold +blood !curse',
  cub_lioness:'!held +blood !blood', cub_tiger:'+blood !held +curse',
  imp_cinder:'!curse +fire +fire', imp_gremlin:'+curse !blood !curse',
  rhino:'+held !blood !cold', boar_warthog:'!blood +held +blood',
  mummy_accursed:'+curse !curse !held', mummy_embalmed:'!curse +fire !blood',
  valk_maiden:'!held +cold !blood', valk_diver:'+fire !blood +fire',
  zombie_ghoul:'!blood +curse !curse', zombie_bloat:'+curse !fire +blood',
  vamp_wing:'!blood +cold +curse', vamp_drinker:'+blood !blood +blood',
  ghost_possessor:'!curse +curse +cold', ghost_wraith:'+cold !fire !cold',
  slime_ooze:'+held !held !fire', slime_acid:'!cold +held +fire',
  mino_bull:'!cold +held +fire', mino_keeper:'+blood !held +curse',
  dryad_briar:'!fire !curse +held', dryad_blossom:'+curse !fire +held',
  alch_firebrand:'+fire +fire !fire', alch_acid:'+curse !cold +curse',
  peasant_torch:'+fire !blood +fire', peasant_mudlark:'+held !curse !held', builder:'!cold +blood !held',
  bomber_potato:'+curse !fire +fire', sapper:'!held +fire !cold', grenadier:'+blood !fire +fire',
  catapult_trebuchet:'!cold !held +held', catapult_flinger:'!blood +curse !fire',
  snake_viper:'!curse +curse !blood', snake_python:'+held !held +held',
  frog:'!curse +curse !held', tadpole_dart:'+curse !curse +curse',
  lizard_caiman:'!blood +blood !held', lizard_frill:'!fire +curse +fire',
  hog_porcupine:'+blood !held +blood', hog_armadillo:'!curse +cold !blood',
  skunk_stinker:'+curse !fire +curse', skunk_badger:'!fire !curse +blood',
  monkey_chimp:'!curse +held !blood', monkey_baboon:'!blood +curse !curse',
  gob_glue:'+held !fire +held', gob_underdog:'+curse !held +blood',
  wolf_howler:'!curse +curse +cold', wolf_scent:'+blood !curse !blood',
  cerb_hound:'!fire +fire !curse', cerb_gate:'+cold !cold +held',
  drg_scorcher:'+fire !fire +fire', drg_frostling:'+cold !cold +cold', drg_spark:'!cold +fire !held', drg_hoarder:'!held +curse !blood',
  hydra:'+blood !blood +blood', hydra_venom:'!blood +cold !curse',
  medusa_gazer:'+held !held +cold', medusa_viper:'!curse +blood +curse',
  ogre_glutton:'!blood +blood !cold', ogre_hurler:'!held +held !fire',
};
const lesson={}, lines={};
for (const [first,line] of Object.entries(lessons)) {
  let id=first; const l=line.split(' '), sofar=[];
  for (const t of l) { lesson[id]=t; sofar.push(t); lines[id]=sofar.slice(); id=R.paths(id)[0]; }
}
// What everybody in a match has learned, by family. Whoever is not in the book
// has come straight up their own path.
let book={};
const has=id=>book[R.family(id)]||lines[id]||[];
const count=(id,t)=>{ let n=0; for (const x of has(id)) if (x===t) n++; return Math.min(2,n); };

/* ---------- in a fight ---------- */
// A burst takes a share of a foe's full health, in hundredths: START at first, one
// more for every burst of that sign in the battle, and what the sign has gained in
// the battles before. One who has learned it twice does it twice as well. Bosses
// feel only a part of it.
const START=set('START',15), BIG=set('BIG',.3), LASTS=set('LASTS',6), WIDE=set('WIDE',80), DRAW=set('DRAW',160);
let grown={};
let tally;
const fresh=()=>{ tally={mine:{},foe:{}}; };
fresh();

/* ---------- bosses ---------- */
// What a boss's people are like is known from the start of a run. One sign does
// not hold on them, and some kinds of fighter can hardly hurt them, however good
// both are on the way there. After a run that was won, the last boss has more:
//   rise     they get up again once, unless a burst puts them down
//   rage     they hit harder the longer it takes
//   hunt     they all go for the hero, and hit them harder
//   barbs    whoever hits them up close is hurt too
const HIDE=set('HIDE',.3), RISE=set('RISE',.4), RAGE=set('RAGE',.025), HUNT=set('HUNT',420), PREY=set('PREY',1.5), BARBS=set('BARBS',.3);
const plain={signs:[],kinds:[],tricks:[]};
let vale=plain;
const numb=s=>vale.signs.includes(s), tough=k=>vale.kinds.includes(k), trick=t=>vale.tricks.includes(t);
const bears=(u,s,but)=>{ const x=u.signs?.[s]; return !!x && x.until>w.time && x.by!==but; };
function mark(u,s,by) {
  if (u.dead && numb(s)) return;
  const all=u.signs||(u.signs={}), x=all[s];
  // A sign is still somebody else's when you add your own to it.
  if (x && x.until>w.time && x.by!==by) x.until=w.time+LASTS; else all[s]={by,until:w.time+LASTS};
}
const begin=R.rally;
R.rally=(units,m={})=>{
  begin(units,m); fresh();
  for (const u of units) {
    u.signs=null; u.leaves=u.strikes=null; u.dead=u.again=u.boss=false;
    if (m.last && u.team===0) {
      u.dead=true;
      if (u.def.id===m.captain.id) { u.boss=true; u.hp=u.maxHp=Math.round(u.maxHp*(m.captain.body||1)); }
    }
    if (m.even || !R.table[u.def.id] || u.boss) continue;
    const l=[...new Set(has(u.def.id))];
    u.leaves=l.filter(t=>t[0]==='+').map(t=>[t.slice(1),count(u.def.id,t)]);
    u.strikes=l.filter(t=>t[0]==='!').map(t=>[t.slice(1),count(u.def.id,t)]);
    // A boss's people have no weakness, but for what the hero has learned. They
    // have forgotten all they knew, and they are hard to put down.
    if (m.last && !(u.team===1 && m.hero && u.def.id===m.hero.id)) u.prey=[];
    if (u.dead && m.foe?.includes(u.def.id)) { u.leaves=u.strikes=null; u.hp=u.maxHp=Math.round(u.maxHp*(m.hard||1)); u.again=trick('rise'); }
  }
};
const damage=FO.damage, pull=FO.preyPull, kill=FO.kill;
let bursting=false;
FO.damage=function (t,amount,src,o) {
  const foes=!bursting && src && src!==t && src.side!==t.side && t.alive;
  if (foes && t.dead && tough(src.kin)) amount*=HIDE;
  if (foes && src.dead && trick('rage')) amount*=1+RAGE*w.time;
  if (foes && src.dead && trick('hunt') && t.def.id===R.hero?.id) amount*=PREY;
  const out=damage.call(this,t,amount,src,o);
  if (!foes) return out;
  if (t.dead && src.alive && o?.direct && !o.shot && trick('barbs')) damage.call(this,src,out*BARBS,null,{quiet:true,pure:true});
  if (src.strikes) for (const [s,n] of src.strikes) if (t.alive && bears(t,s,src)) {
    delete t.signs[s];
    const side=tally[src.side===1?'mine':'foe'], x=side[s]||(side[s]={n:0,hurt:0}), all=(START+x.n+(src.side===1&&grown[s]||0))*n, most=t.maxHp*all/100*(t.boss?BIG:1);
    x.n+=n; x.hurt+=Math.min(t.hp,most);
    FO.emit?.('sign',t,s,src,all);
    bursting=true; try { R.hurt.call(this,t,most,src,{pure:true,bonus:true}); } finally { bursting=false; }
  }
  if (src.leaves) for (const [s,n] of src.leaves) {
    if (t.alive) mark(t,s,src);
    if (n>1) w.forNear(t.x,t.y,WIDE+FO.maxR,x=>{ if (x!==t && x.alive && x.side===t.side && Math.hypot(x.x-t.x,x.y-t.y)<WIDE+x.def.r) mark(x,s,src); });
  }
  return out;
};
// Some get up again once, unless a burst put them down.
FO.kill=function (t,src,o) {
  if (t.again && t.alive && !bursting) { t.again=false; t.hp=Math.round(t.maxHp*RISE); FO.emit?.('again',t); return; }
  return kill.call(this,t,src,o);
};
FO.preyPull=(u,o)=>pull(u,o)+(u.dead && o.side===1 && o.def.id===R.hero?.id && trick('hunt')?HUNT:0)+(u.strikes && o.signs && u.strikes.some(([s])=>bears(o,s,u))?DRAW:0);

/* ---------- a band ---------- */
// For every sign, how many in a band leave it and how many strike it.
function sides(band) {
  const n={}; for (const s in signs) n[s]={leave:0,strike:0};
  for (const id of band) for (const t of has(id)) n[t.slice(1)][t[0]==='+'?'leave':'strike']++;
  return n;
}
// Who sets up whom: [who leaves it, who strikes it, the sign].
function links(band) {
  const list=[];
  for (const a of band) for (const s in signs) if (count(a,'+'+s)) for (const b of band) if (a!==b && count(b,'!'+s)) list.push([a,b,s]);
  return list;
}
// How much a band does for itself: for every sign, those who leave it and those
// who strike it have to come together, and nobody strikes their own. In foes put
// down, more or less, with what has been counted so far.
const OFTEN=3;
function pairs(band,gate) {
  const out={};
  for (const s in signs) {
    let l=0,k=0,self=0;
    for (const id of band) { const a=count(id,'+'+s), b=count(id,'!'+s); l+=a; k+=b; self+=a*b; }
    out[s]=l*k>self&&!(gate&&numb(s))?OFTEN*2*(l*k-self)/(l+k):0;
  }
  return out;
}
function engine(band,gate,later=0) {
  // Of all the signs, only one goes on growing.
  const n=pairs(band,gate), far=s=>(grown[s]||0)+n[s]*later, main=Object.keys(n).sort((a,b)=>far(b)*n[b]-far(a)*n[a])[0]; let sum=0;
  for (const s in n) sum+=n[s]*Math.min(1,(START+(grown[s]||0)+n[s]*(.5+(s===main?later:0)))/100);
  return sum;
}
FO.signs={START,signs,tough,numb,pairs,engine,lesson,lines,has,count,sides,links,bears,get book(){return book;},set book(b){book=b||{};},get grown(){return grown;},set grown(n){grown=n||{};},get vale(){return vale;},set vale(v){vale=v||plain;},get tally(){return tally;}};
})(typeof window==='undefined'?global.FO:window.FO);
