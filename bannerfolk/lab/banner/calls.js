// Whoever you give up can be called back from the banner, once in every battle,
// or twice if they were not called in the one before (chapter.js):
// they appear where you point, do one thing, and are gone again. One call per
// family, stronger with the stars they had. The hero carries the banner: once the
// hero has fallen there are a few seconds left for the last calls, and then nobody
// comes any more. The hero can do the same thing once, as somebody of their
// family, without being given up. What a call has done is
// counted in health: taken off an enemy, healed or saved.
(function (FO) {
'use strict';
const R=FO.draftRules, w=FO.world, {min,max,hypot,round}=Math;
const env=typeof process!=='undefined'&&process.env||{};
// Captains lose half as much as others, a boss a quarter.
const NEAR=105, HALF=.5, BOSS=env.BOSS?+env.BOSS:.25, FREE=!!env.FREE;
const p=n=>`<b>${n}</b>`, pc=n=>p(n+'%'), secs=n=>`${p(n)} seconds`;
const alive=u=>u.alive&&!u.under&&!u.carried, ours=u=>u?.side===1, foe=u=>alive(u)&&u.side!==1&&!u.untargetable, mate=u=>alive(u)&&ours(u);
const foes=()=>w.units.filter(foe), mates=()=>w.units.filter(mate), dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const self=u=>u.frog?.def||FO.units[u.st.find(s=>s.id==='hexed')?.old]||u.def, // Health is counted in their own, also while they are a frog.
  named=u=>u.from||self(u).id, // Whoever turns into something else is still who they were (begin).
  own=(u,x)=>u.start&&u.st.some(s=>s.id==='hexed')?x*u.start/u.maxHp:x, safe=u=>!!u.untargetable||u.st.some(s=>s.id==='entombed'), near=(l,q,r=NEAR)=>l.filter(u=>dist(u,q)<r+u.def.r), closest=(l,q)=>l.reduce((a,b)=>!a||dist(b,q)<dist(a,q)?b:a,null);
const hurt=R.hurt, leader=()=>w.units.find(u=>u.alive&&ours(u)&&u.first), // Also while a ghost has the hero fight for them.
  holder=()=>w.units.find(u=>u.alive&&u.first);

/* ---------- what a call does ---------- */
let on=null, dealt={mine:{},theirs:{}}, taken={}, stuck={}, burnt=0, maker='', fell=null, whole={}, done={}, used={}, budget=0, extra=0, ids={}, lost=[], fallen=[], grounds=[], now_='', quiet=false;
const count=(f,n)=>{ if (f&&n>0) done[f]=(done[f]||0)+n; };
// A share of somebody's full health.
const share=(u,n)=>u.maxHp*n/100*(u.chief?BOSS:u.boss?HALF:1), time=(u,s)=>u.boss?s*HALF:s;
// Whom the lion finishes off.
const weak=(u,n)=>u.hp<share(u,n);
function wound(u,n,f,src=leader()) { if (!u.alive) return 0; const was=u.hp; quiet=true; try { hurt.call(FO,u,n,src||null,{pure:true,quiet:true,bonus:true}); } finally { quiet=false; } const d=own(u,was-max(0,u.hp)); count(f,d); return d; }
const lose=(u,n,f)=>wound(u,share(u,n),f), mend=(u,n,f)=>{ const d=FO.heal(u,n)||0; count(f,d); return d; };
const daze=(u,id,s,f)=>{ FO.applyStatus(u,id,time(u,s),null); if (f&&line(f).kind==='held') count(f,time(u,s)); }, knock=(u,q,n)=>{ const d=dist(u,q)||1, k=n/Math.sqrt(u.def.mass||1); u.kx=(u.kx||0)+(u.x-q.x)/d*k; u.ky=(u.ky||0)+(u.y-q.y)/d*k; };
function join(id,q,hp,fit,f,i=0,n=1) { if (w.units.length>FO.MAX_UNITS-20) return null; const u=FO.spawn(id,q.x+(i-(n-1)/2)*26,q.y+(i%2?16:-8),1); if (!u) return null; u.side=1; u.sent=f; u.fit=fit; u.hp=u.maxHp=max(1,round(hp)); FO.emit?.('patch-rise',u,true,f); return u; }
// Whoever comes to help is so much of what one of theirs is, on average.
const blow=(d,fit=1)=>(d.attack.dmg||0)/(d.attack.cd||1)*fit, mean=l=>l.length?l.reduce((s,x)=>s+x,0)/l.length:0;
const usual=()=>{ const l=w.units.filter(u=>u.side!==1&&!u.boss&&u.start&&!u.frog); return {hp:mean(l.map(u=>u.start))||100,hits:mean(l.map(u=>blow(u.def,u.fit)))||10}; };
function help(id,q,k,n,f) { const x=usual(), d=FO.units[id]; for (let i=0;i<n;i++) join(id,q,x.hp*k,x.hits*k/(blow(d)||1),f,i,n); }
if (FO.defineStatus) {
  FO.defineStatus('rootbound',{name:'Rooted',color:'rgba(90,150,60,.35)',speedMul:0,tick(u){ u.kx=0; u.ky=0; }});
  // They keep their health, and sit there until it wears off.
  FO.defineStatus('frogged',{name:'Frog',color:'rgba(120,220,90,.2)',stun:true,speedMul:0,onApply(u){ if (u.frog||!FO.units.frog) return; FO.prepUnit?.(FO.units.frog); u.frog={def:u.def,size:u.size}; u.def=FO.units.frog; u.ts={}; u.target=null; u.size=1; },onEnd(u){ if (!u.frog) return; u.def=u.frog.def; u.size=u.frog.size; u.frog=null; u.ts={}; u.target=null; u.retT=0; }});
  // A witch's own frogs have next to no health. Captains, bosses and the hero keep theirs, are back
  // in half the time, and then have some peace from it.
  const status=FO.applyStatus; FO.applyStatus=function(u,id,s,src) {
    if (id!=='hexed'||!(u.boss||u.first)) return status.apply(FO,arguments);
    if (!(w.time<u.unfrog)) { u.unfrog=w.time+s*HALF+10; status.call(FO,u,'frogged',s*HALF,src); }
  };
}

// aim: foes (enemies near the point), mates (yours near it), foe / mate (the
// nearest one), row (from your side through the point), spot (a place).
// n: the number by stars. do: what happens, f is the family.
// What holding a whole group takes from them besides.
const CHILL=15;
const calls={
  bomber:{name:'Explosion',color:'#ffd24a',aim:'foes',n:[19,25,31,37],say:n=>`Enemies near lose ${pc(n)} of their health.`,do:(q,n,f)=>near(foes(),q).forEach(u=>{ lose(u,n,f); knock(u,q,160); })},
  catapult:{from:2,name:'Boulder',color:'#d8a878',aim:'foes',r:80,n:[26,34,42,50],say:n=>`A rock lands after ${p('1.5')} seconds. Enemies under it lose ${pc(n)} of their health.`,do:(q,n,f)=>FO.later(1.5,()=>{ if (!on||w.result) return; FO.emit?.('call-land',q,80,f); near(foes(),q,80).forEach(u=>{ lose(u,n,f); daze(u,'stun',.8); }); })},
  babydragon:{from:3,name:'Dragon fire',color:'#ff9440',aim:'row',r:42,n:[19,24,29,34],say:n=>`Fire crosses the whole field. Enemies in it lose ${pc(n)} of their health.`,do:(q,n,f)=>foes().filter(u=>Math.abs(u.y-q.y)<42+u.def.r).forEach(u=>lose(u,n,f))},
  alchemist:{name:'Fire',color:'#ffa03c',aim:'foes',n:[4,5,6,7.5],say:n=>`The ground burns for ${p(6)} seconds. Enemies there lose ${pc(n)} of their health every second.`,do:(q,n,f)=>grounds.push({q,n,f,until:w.time+6})},
  wizard:{name:'Lightning',color:'#cdb4ff',aim:'foe',n:[19,24,29,34],say:n=>`Jumps through ${p(5)} enemies. Each loses ${pc(n)} of their health.`,do:(q,n,f)=>{ let at=closest(foes(),q); const hit=[]; while (at&&hit.length<5) { hit.push(at); lose(at,n,f); at=closest(near(foes().filter(u=>!hit.includes(u)),at,130),at); } return hit; }},
  ninja:{name:'Ambush',color:'#f0708f',aim:'foe',n:[70,80,90,100],say:n=>`One enemy loses ${pc(n)} of their health.`,do:(q,n,f)=>{ const u=closest(foes(),q); if (u) lose(u,n,f); }},
  boar:{unit:' s',kind:'held',name:'Charge',color:'#ff9d8a',aim:'row',r:38,n:[2.2,2.9,3.6,4.3],say:n=>`Runs across the field. Enemies in the way are knocked down for ${secs(n)}.`,do:(q,n,f)=>foes().filter(u=>Math.abs(u.y-q.y)<38+u.def.r).forEach(u=>{ daze(u,'stun',n,f); wound(u,share(u,6)); })},
  minotaur:{from:3,name:'Throw',color:'#ff7a5c',aim:'foes',n:[14,18,22,26],say:n=>`Enemies near are thrown back, lose ${pc(n)} of their health and lie down for ${p(1.5)} seconds.`,do:(q,n,f)=>near(foes(),q).forEach(u=>{ lose(u,n,f); daze(u,'stun',1.5); knock(u,{x:q.x-60,y:q.y},420); })},
  pikeman:{name:'Spear',color:'#e8c07a',aim:'foe',n:[45,55,65,75],say:n=>`One enemy loses ${pc(n)} of their health, even a captain. A boss loses half of that.`,do:(q,n,f)=>{ const u=closest(foes(),q); if (u) wound(u,u.maxHp*n/100*(u.chief?HALF:1),f); }},
  cub:{from:2,name:'Finish off',color:'#e8b04a',aim:'foes',n:[45,52,59,66],say:n=>`Enemies near with less than ${pc(n)} of their health fall.`,do:(q,n,f)=>near(foes(),q).filter(u=>weak(u,n)).forEach(u=>wound(u,u.hp+1,f))},
  archer:{name:'Target',color:'#b6e36a',aim:'foe',n:[100,130,160,190],say:n=>`One enemy takes ${pc(n)} more damage for ${p(12)} seconds.`,do:(q,n,f)=>{ const u=closest(foes(),q); if (u) u.marked={n,f,until:w.time+12}; }},
  troll:{kind:'healed',name:'Healing',color:'#7ddc7a',aim:'mates',n:[36,46,56,66],say:n=>`Your fighters near heal ${pc(n)} of their health.`,do:(q,n,f)=>near(mates(),q).forEach(u=>mend(u,u.maxHp*n/100,f))},
  vampire:{kind:'damage',name:'Drain',color:'#ff5c6e',aim:'foes',n:[12,16,20,24],say:n=>`Enemies near lose ${pc(n)} of their health. Your most hurt fighters get it.`,do:(q,n,f)=>{ let sum=near(foes(),q).reduce((s,u)=>s+lose(u,n,f),0); for (const u of mates().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)) { if (sum<1) break; sum-=mend(u,min(sum,u.maxHp-u.hp),f); } }},
  valkyrie:{kind:'healed',most:100,name:'Revive',color:'#fff0b0',aim:'spot',n:[45,60,75,90],say:n=>`The last of yours to fall gets back up here with ${pc(n)} of their health. Your hero comes first.`,do:(q,n,f)=>{ const x=next(); lost=lost.filter(y=>y!==x); if (x) { const u=join(x.id,q,x.hp*n/100,x.fit,f); if (u) { u.tag=x.tag; u.from=x.from; u.first=x.first; if (x.first) { u.banner=x.banner; u.size=x.size; fell=null; FO.emit?.('hero-back',u); } count(f,u.hp); } } }},
  necromancer:{unit:'',name:'Raise dead',color:'#7fe0c0',aim:'spot',n:[2,3,4,5],say:n=>`The last ${p(n)} enemies who fell get up here and fight for you, with ${pc(40)} of their health.`,do:(q,n,f)=>{ const l=fallen.splice(-n); l.forEach((x,i)=>{ const u=join(x.id,q,x.hp*.4,x.fit,f,i,l.length); if (u) u.risen=true; }); }},
  werewolf:{unit:'',name:'Wolves',color:'#9fb4d8',aim:'spot',n:[1,2,3,4],say:n=>`${p(n)} ${n>1?'wolves fight':'wolf fights'} for you.`,do:(q,n,f)=>{ help('werewolf_beast',q,.7,n,f); }},
  golem:{kind:'blocked',name:'More health',color:'#b9ae9c',aim:'mates',n:[22,29,36,43],say:n=>`Your fighters near have ${pc(n)} more health.`,do:(q,n,f)=>near(mates(),q).forEach(u=>{ const k=round(u.maxHp*n/100); u.maxHp+=k; u.hp+=k; count(f,k); })},
  knight:{kind:'blocked',most:95,name:'Shield wall',color:'#a9c3dd',aim:'mates',n:[65,73,81,89],say:n=>`Your fighters near take ${pc(n)} less damage for ${p(6)} seconds.`,do:(q,n,f)=>near(mates(),q).forEach(u=>{ u.walled={n,f,until:w.time+6}; })},
  shielder:{unit:' s',kind:'blocked',name:'Cover',color:'#6fb6ff',aim:'mate',n:[6,8,10,12],say:n=>`One of your fighters cannot be hurt for ${secs(n)}.`,do:(q,n,f)=>{ const u=closest(mates(),q); if (u) u.walled={n:100,f,until:w.time+n}; }},
  hedgehog:{name:'Thorns',color:'#d9a36a',aim:'mate',n:[70,95,120,145],say:n=>`Enemies near one of your fighters attack them for ${p(7)} seconds, and take ${pc(n)} of the damage themselves.`,do:(q,n,f)=>{ const u=closest(mates(),q); if (u) { u.thorny={n,f,until:w.time+7}; for (const e of near(foes(),u,150)) e.drawn={to:u,until:w.time+7}; } }},
  monkey:{name:'Speed',color:'#ffd95e',aim:'mates',n:[90,115,140,165],say:n=>`Your fighters near attack ${pc(n)} faster for ${p(7)} seconds.`,do:(q,n,f)=>near(mates(),q).forEach(u=>{ u.quick_={n,f,until:w.time+7}; })},
  viking:{name:'Rage',color:'#ff8a5c',aim:'mate',n:[150,200,250,300],say:n=>`One of your fighters does ${pc(n)} more damage for ${p(8)} seconds.`,do:(q,n,f)=>{ const u=closest(mates(),q); if (u) u.angry={n,f,until:w.time+8}; }},
  witch:{unit:' s',kind:'held',name:'Frog',color:'#c58cff',aim:'foe',n:[10,12,14,16],say:n=>`One enemy is a frog for ${secs(n)}.`,do:(q,n,f)=>{ const u=closest(foes().filter(u=>!u.frog),q); if (u) daze(u,'frogged',n,f); }},
  snowman:{unit:' s',kind:'held',from:2,name:'Freeze',color:'#a8e4f0',aim:'foes',n:[2.5,3.3,4.1,4.9],say:n=>`Enemies near lose ${pc(CHILL)} of their health and are frozen for ${secs(n)}.`,do:(q,n,f)=>near(foes(),q).forEach(u=>{ lose(u,CHILL); daze(u,'petrified',n,f); })},
  dryad:{unit:' s',kind:'held',from:2,name:'Roots',color:'#a6e08a',aim:'foes',r:130,n:[3.5,4.5,5.5,6.5],say:n=>`Enemies near lose ${pc(CHILL)} of their health and cannot walk for ${secs(n)}.`,do:(q,n,f)=>near(foes(),q,130).forEach(u=>{ lose(u,CHILL); daze(u,'rootbound',n,f); })},
  ghost:{unit:' s',kind:'held',from:3,name:'Scare',color:'#c8d4ff',aim:'foes',n:[3,3.8,4.6,5.4],say:n=>`Enemies near lose ${pc(CHILL)} of their health and run away for ${secs(n)}.`,do:(q,n,f)=>near(foes(),q).forEach(u=>{ lose(u,CHILL); FO.applyStatus(u,'fear',time(u,n),leader()||closest(mates(),q)); count(f,time(u,n)); })},
  mummy:{from:3,name:'Curse',color:'#d6c48a',aim:'foe',n:[32,40,48,56],say:n=>`When this enemy falls, all enemies near them lose ${pc(n)} of their health.`,do:(q,n,f)=>{ const u=closest(foes(),q); if (u) u.cursed_={n,f}; }},
};
// What a boss leaves can be used once a battle too. It has no stars.
const trophies={
  'The Ogre':{id:'ogre_stomper',name:'Stomp',color:'#e0a070',aim:'foes',r:150,say:`Enemies near lose ${pc(10)} of their health and lie down for ${secs(2.5)}.`,do:(q,n,f)=>near(foes(),q,150).forEach(u=>{ lose(u,10,f); daze(u,'stun',2.5); })},
  Medusa:{kind:'held',id:'medusa_gazer',name:'Stone',color:'#b8c0a8',aim:'foe',say:`One enemy is stone for ${secs(15)}.`,do:(q,n,f)=>{ const u=closest(foes(),q); if (u) daze(u,'petrified',15,f); }},
  'The Hydra':{id:'hydra_great',name:'Hydras',color:'#8ad08a',aim:'spot',say:`${p('Two')} young hydras fight for you.`,do:(q,n,f)=>{ help('hydraling',q,.6,2,f); }},
  Vale:{id:'necro_king',name:'Skeletons',color:'#b48aff',aim:'spot',say:`${p('Five')} skeletons fight for you.`,do:(q,n,f)=>{ help('skeleton',q,.35,5,f); }},
};
const FORCE=env.CALLS?JSON.parse(env.CALLS):{};
for (const f in FORCE) calls[f].n=FORCE[f];
if (env.PART) for (const f of 'bomber catapult babydragon alchemist wizard minotaur vampire mummy'.split(' ')) calls[f].n=calls[f].n.map(n=>round(n*env.PART*2)/2);
for (const x of [...Object.values(calls),...Object.values(trophies)]) { x.kind??='damage'; x.unit??='%'; }
// A fourth star only ever comes on top (chapter.js): as much more again as the third.
for (const x of Object.values(calls)) x.n=[...x.n,min(x.most||999,x.n[3]*2-x.n[2])];
const line=f=>calls[f]||trophies[f], worth=(f,stars)=>calls[f].n[min(4,stars)], say=(f,stars)=>calls[f].say(worth(f,stars));

/* ---------- the battle ---------- */
// The hero has at least so much more health than the team has on average.
const TOUGH=env.TOUGH?+env.TOUGH:1.3;
// Some of theirs come later: after so many seconds, or once nobody else is left.
let away=[], groups=1;
const due=()=>away.length?min(...away.map(u=>u.late)):0;
function hold() { const l=w.units.filter(u=>u.late); groups=1+new Set(l.map(u=>u.late)).size; if (!l.length||!w.units.some(u=>!ours(u)&&!u.late)) return; away=l; w.units=w.units.filter(u=>!u.late); }
// The formation they stood in is gone by the time they come, so each of them walks on alone. Otherwise they stood at the edge.
function arrive() { if (!away.length) return; const at=due(), l=away.filter(u=>u.late===at); away=away.filter(u=>u.late!==at); for (const u of l) { u.target=null; u.retT=0; u.ts.fm=null; u.came=w.time; w.units.push(u); } FO.emit?.('late',l); }
// Nothing of the battle before is left over.
function rest() { on=null; used={}; done={}; away=[]; lost=[]; fallen=[]; grounds=[]; fell=null; }
// How much the other side healed all by itself, to say so afterwards.
let healed={};
// When yours fell, for the bots: how large a part of the team fell within four seconds.
// stood: how many seconds the boss lasted.
let falls=[], team=0, stood=null;
const sudden=()=>max(0,...falls.map(a=>falls.filter(b=>b>=a&&b-a<=4).length))/(team||1);
const regen=FO.traits.regen, heals=regen.onUpdate;
regen.onUpdate=function (u) {
  const was=u.hp; heals.apply(this,arguments); if (!on||u.hp<=was) return;
  // Once everybody hits harder, trolls heal less and less, or a last one could outlast a whole team.
  u.hp=was+(u.hp-was)/late()**2; if (!ours(u)) healed[named(u)]=(healed[named(u)]||0)+u.hp-was;
};
function begin(list=[],won=[],kept=0) {
  healed={}; falls=[]; stood=null; team=w.units.filter(ours).length;
  on={}; done={}; used={}; budget=hand(list.length+won.length,kept); extra=+kept||0; ids={}; away=[]; dealt={mine:{},theirs:{}}; taken={}; stuck={}; burnt=0; fell=null; maker=w.units.find(u=>ours(u)&&R.family(u.def.id)==='necromancer')?.def.id||''; lost=[]; fallen=[]; grounds=[];
  for (const x of list) { on[x.family]=worth(x.family,x.stars); ids[x.family]=x.hero?'':x.id; }
  for (const n of won) on[n]=0;
  if (TOUGH) { const l=w.units.filter(ours), h=l.find(u=>u.first), m=mean(l.map(u=>u.maxHp))*TOUGH; if (h&&h.maxHp<m) h.hp=h.maxHp=round(m); }
  whole={true:0,false:0}; for (const u of w.units) { u.from=u.def.id; u.start=u.maxHp; whole[ours(u)]+=u.start; }
}
const rally=R.rally;
R.rally=(units,m={})=>{ if (m.chapter) R.law.hp=FO.chapterRules.LIVE[m.chapter-1]; rally(units,{...m,hero:null}); FO.chapterRules?.rally(units,m); begin(FO.chapterRules&&m.hero?FO.chapterRules.calls(m):m.banner||[],m.won,m.kept); };
// Who is still to be called, and whether anyone would come.
// However many there are to call, there are so many calls in a battle, each for somebody else.
// What was kept from the last one comes on top, and with that somebody can be called again.
const HAND=env.HAND?+env.HAND:4, hand=(n,kept)=>min(HAND,n)+(+kept||0);
// used: how often everyone was called. spare: how many calls are left. times: how often somebody still can be called.
const spare=()=>on?max(0,budget-Object.values(used).reduce((s,n)=>s+n,0)):0, again=()=>max(0,extra-Object.values(used).reduce((s,n)=>s+n-1,0));
const times=f=>on&&f in on?used[f]?used[f]<2?min(1,again(),spare()):0:min(1,spare()):0, left=()=>on?Object.keys(on).filter(times):[], ready=f=>!w.result&&times(f)>0&&(FREE||!!holder()||grace()>0);
// How long somebody can still be called once the hero has fallen, and who gets back up first.
const LASTS=env.LASTS?+env.LASTS:6, grace=()=>on&&fell!=null?max(0,fell+LASTS-w.time):0, next=()=>lost.find(x=>x.first)||lost.at(-1); grace.lasts=LASTS;
// What is left of either side, and who did how much of the damage: to look back on.
function report() {
  const left=mine=>[...w.units,...away].reduce((s,u)=>s+(u.alive&&u.start&&!u.sent&&ours(u)===mine?min(own(u,u.hp),u.start):0),0)/(whole[mine]||1);
  const top=l=>{ const all=Object.values(l).reduce((s,x)=>s+x,0), id=Object.keys(l).sort((a,b)=>l[b]-l[a])[0]; return id?{id,part:l[id]/all}:null; };
  const parts=(l,of)=>{ const all=Object.values(of).reduce((s,x)=>s+x,0)||1; return Object.fromEntries(Object.entries(l).map(([k,x])=>[k,x/all])); };
  return {mine:left(true),theirs:left(false),up:[...w.units,...away].filter(u=>u.alive&&u.boss&&!ours(u)).map(named),best:top(dealt.mine),worst:top(dealt.theirs),did:parts(dealt.mine,dealt.mine),took:parts(taken,taken),held:{...stuck},healed:{...healed},whole:whole[false],sudden:sudden(),stood,own:Object.values(dealt.mine).reduce((s,x)=>s+x,0)/(whole[false]||1),fire:burnt/(burnt+Object.values(dealt.theirs).reduce((s,x)=>s+x,0)||1)};
}
// They need a moment to arrive. One enemy or fighter is followed until then.
const ARRIVE=.35;
function call(f,q) {
  if (!ready(f)) return false;
  const a=line(f).aim, at={x:q.x,y:q.y}, one=a==='foe'||a==='mate'?closest(a==='foe'?foes():mates(),q):null, r=line(f).r||NEAR;
  used[f]=(used[f]||0)+1; if (one) { at.x=one.x; at.y=one.y; } FO.emit?.('call',f,at,ids[f]??line(f).id,ARRIVE);
  FO.later(ARRIVE,()=>{
    if (!on||w.result) return;
    if (one?.alive) { at.x=one.x; at.y=one.y; }
    const list=a==='foe'||a==='mate'?[closest(a==='foe'?foes():mates(),at)].filter(Boolean):a==='row'?foes().filter(u=>Math.abs(u.y-at.y)<r+u.def.r):a==='spot'?[]:near(a==='foes'?foes():mates(),at,r), was=done[f]||0;
    const hit=line(f).do(at,on[f],f); FO.emit?.('call-hit',f,at,Array.isArray(hit)?hit:list,(done[f]||0)-was);
  });
  return true;
}

// Nobody waits for ever: from LONG seconds on everybody hits harder and harder.
const LONG=env.LONG?+env.LONG:35, HARDER=.08, late=()=>1+max(0,w.time-LONG)*HARDER;
const strike=FO.damage;
FO.damage=function (t,n,src,o={}) {
  if (!on||quiet||!(n>0)||!t.alive) return strike.call(this,t,n,src,o);
  const t0=w.time, gains=[]; let more=0; if (src&&src.side!==t.side) n*=late();
  if (src?.angry?.until>t0&&src.side!==t.side) { more+=src.angry.n; gains.push(src.angry); }
  if (t.marked?.until>t0&&ours(src)) { more+=t.marked.n; gains.push(t.marked); }
  let less=null; if (t.walled?.until>t0&&src&&src.side!==t.side) { less=t.walled; if (less.n>=100) { count(less.f,min(t.hp,n*(src.fit||1))); return 0; } }
  const was=t.hp, out=strike.call(this,t,n*(1+more/100)*(less?1-less.n/100:1),src,o), took=own(t,min(was,max(0,out||0)));
  if (src&&took>0&&src.side!==t.side) { const l=ours(src)?dealt.mine:dealt.theirs, id=named(src), who=ours(src)&&!src.tag?src.sent?'':maker:id; if (who) l[who]=(l[who]||0)+took; if (t.tag) taken[named(t)]=(taken[named(t)]||0)+took; }
  // Fire on the ground burns everybody, whoever lit it.
  if (!src&&ours(t)&&took>0&&o.el==='fire') burnt+=took;
  for (const g of gains) count(g.f,took*g.n/(100+more));
  if (less) count(less.f,took*less.n/(100-less.n));
  if (src?.quick_?.until>t0&&ours(src)) count(src.quick_.f,took*src.quick_.n/(100+src.quick_.n));
  if (src?.sent&&ours(src)&&!ours(t)) count(src.sent,took);
  if (t.thorny?.until>t0&&src?.alive&&src.side!==t.side&&took>0) wound(src,took*t.thorny.n/100,t.thorny.f,t);
  return out;
};
const kill=FO.kill;
FO.kill=function (t,src,o) {
  if (!on||!t.alive) return kill.call(this,t,src,o);
  const x={id:self(t).id,from:t.from,hp:t.start||t.maxHp,fit:t.fit,tag:t.tag,first:t.first,banner:t.banner,size:t.size}, mine=ours(t), plain=!t.boss&&t.def.r<40&&!t.sent, bad=t.cursed_, at={x:t.x,y:t.y}, out=kill.call(this,t,src,o);
  if (!t.alive) {
    // The battle is not over while somebody is still on the way.
    if (away.length&&!mine&&!w.units.some(u=>u.alive&&u.side!==1)) arrive();
    if (t.tag&&mine&&!t.sent) falls.push(w.time);
    if (t.chief) stood=w.time-(t.came||0);
    if (t.tag) lost.push(x); else if (!mine&&plain) fallen.push(x);
    if (t.first&&!holder()) { fell=w.time; FO.emit?.('hero-fell',at); }
    if (bad) { FO.emit?.('call-land',at,NEAR,bad.f); near(foes(),at).forEach(u=>lose(u,bad.n,bad.f)); }
  }
  return out;
};
// Nobody runs so far off that everybody becomes tiny on a phone.
const WIDE=env.WIDE?+env.WIDE:290, TALL=env.TALL?+env.TALL:240;
const within=(q,r=0)=>({x:max(700-WIDE+r,min(700+WIDE-r,q.x)),y:max(440-TALL+r,min(440+TALL-r,q.y))});
const step=FO.step;
let beat=0;
FO.step=function (dt) {
  if (on&&!w.time) hold();
  if (on&&!w.result) for (const u of w.units) {
    if (!u.alive) continue;
    // Whoever is drawn to somebody, or told to attack somebody, does that.
    const e=ours(u)?null:u.drawn?.until>w.time&&u.drawn.to.alive?u.drawn.to:null;
    if (e) { u.target=e; u.retT=.3; }
  }
  if (on&&away.length&&(w.time>=due()||!w.units.some(u=>u.alive&&u.side!==1))) arrive();
  const out=step.call(this,dt);
  if (on) for (const u of w.units) if (u.alive) Object.assign(u,within(u));
  if (!on||w.result) return out;
  beat+=dt; const tick=beat>=.25?beat:0; if (tick) beat=0;
  for (const u of w.units) if (u.alive&&u.quick_?.until>w.time&&!u.stunned) u.cd-=dt*u.rateMul*u.quick_.n/100;
  // Whoever holds enemies does something too: for how long, by fighter.
  if (tick) for (const u of foes()) { const s=u.st.find(s=>(s.impl.stun||s.id==='hexed')&&s.src?.tag&&ours(s.src)); if (s) stuck[named(s.src)]=(stuck[named(s.src)]||0)+tick; }
  if (tick) { grounds=grounds.filter(g=>g.until>w.time); for (const g of grounds) near(foes(),g.q).forEach(u=>wound(u,share(u,g.n)*tick,g.f)); }
  return out;
};
FO.patches={patches:calls,trophies,worth,say,begin,rest,within,call,ready,left,times,spare,hand,HAND,get budget(){return budget;},line,grace,safe,self,weak,get next(){return next();},NEAR,GROWTH:[1,1.35,1.7,2.05,2.4],foes,mates,near,closest,leader,holder,LONG,get away(){return away;},get due(){return due();},get groups(){return groups;},get on(){return on;},get used(){return used;},get done(){return done;},get lost(){return lost;},get fallen(){return fallen;},get grounds(){return grounds;},report};
})(typeof window==='undefined'?global.FO:window.FO);
