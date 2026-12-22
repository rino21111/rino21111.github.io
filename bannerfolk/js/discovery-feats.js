// The fighters no army ever brings: the Friends, the Maths, the oddballs and
// five whole families. Each waits behind a feat of its own, done in the game.
// js/discovery.js keeps the journal and asks this file what a battle earned.
// ?secrets=off puts them back in the sandbox alone.
(function (FO) {
'use strict';
if (!FO.flags.secrets) return;
const w=FO.world;
const streak=FO.flags.closer?10:15;       // closer fights lose more first tries
// unit: who it unlocks, with the whole family where there is one. won: judged at
// the end of a victory. lost: at the end of anything else. tally: counted over
// every game, until it reaches need. b is the battle just fought (see end).
const feats=[
  {id:'plain',unit:'matt',name:'Nothing fancy',desc:'Win a battle with eight fighters who were never upgraded.',won:b=>b.crew.filter(p=>!p.steps).length>=8},
  {id:'quick',unit:'justin',name:'In and out',desc:'Win a battle in under 10 seconds.',won:b=>b.time<10},
  {id:'twenty',unit:'zach',name:'20/20',desc:'Win field 20.',won:b=>b.field===20},
  {id:'slow',unit:'ryan',name:'Long position',desc:'Win a battle that lasts 45 seconds.',won:b=>b.time>=45},
  {id:'doctor',unit:'sierra',name:'House call',desc:'Beat a boss with a healer still standing.',won:b=>b.boss && b.left.some(p=>p.unit.tree.base==='medic')},
  {id:'vibes',unit:'brandon',name:'Good vibes',desc:'Win three battles in a row without losing anyone.',won:b=>b.deeds.calm>=3},
  {id:'jewels',unit:'tessa',name:'Only the good stuff',desc:'Win a battle with five medals in your company.',won:b=>b.crew.reduce((n,p)=>n+(p.medals||0),0)>=5},
  {id:'best',unit:'nemo',name:'Best in show',desc:'Win a battle where a beast of yours gets the most knockouts.',won:b=>b.top.unit.category==='beasts' && b.top.kos>b.next},
  {id:'personal',unit:'christian',name:'Personal best',desc:'Win a battle with 15 knockouts by one fighter.',won:b=>b.top.kos>=15},
  {id:'three',unit:'conway',name:'Three’s company',desc:'Win a battle with exactly three fighters standing.',won:b=>b.left.length===3},
  {id:'golden',unit:'fibrabbit',name:'1, 1, 2, 3, 5, 8',desc:'Win field 8 with exactly 8 fighters, or field 13 with 13.',won:b=>[8,13].includes(b.field) && b.crew.length===b.field},
  {id:'flock',unit:'boid',name:'Birds of a feather',desc:'Win a battle with four fighters from one family.',won:b=>b.crew.some(p=>b.crew.filter(q=>q.unit.tree.base===p.unit.tree.base).length>=4)},
  {id:'both',unit:'catbox',name:'Both at once',desc:'Win a battle with exactly half your company standing.',won:b=>b.left.length*2===b.crew.length},
  {id:'almost',unit:'zeno',name:'Almost there',desc:'Lose a battle with one enemy left.',lost:b=>b.enemies===1},
  {id:'shave',unit:'baldy',name:'A close shave',desc:'Win a battle with less than a tenth of your health left.',won:b=>b.health<.1},
  {id:'manager',unit:'karen',name:'Ask for the manager',desc:'Beat three bosses in one game.',won:b=>b.field===15},
  {id:'viral',unit:'influencer',name:'Going viral',desc:'Win a battle with 15 fighters in your company.',won:b=>b.crew.length>=15},
  {id:'quit',unit:'bryan',name:'Not for me',desc:'Give up on field 1.'},
  {id:'lag',unit:'lagger',name:'Connection lost',desc:'Pause a battle five times, then win it.',won:b=>b.pauses>=5},
  {id:'serial',unit:'founder',name:'Serial founder',desc:'Start five games.',tally:'runs',need:5},
  {id:'gator',unit:'floridaman',name:'Good with alligators',desc:'Win a battle with a lizard, caiman or alligator on your side.',won:b=>b.crew.some(p=>p.unit.tree.base==='lizard')},
  {id:'sweep',unit:'vacuum',name:'Clean sweep',desc:'Win '+streak+' fields in a row without a rematch.',won:b=>b.deeds.sweep>=streak},
  {id:'colours',unit:'bearer',name:'True colours',desc:'Beat a boss under three different banners.',tally:'colours',need:3},
  {id:'heads',unit:'cerberus',name:'Three heads',desc:'Knock out three enemies at once with one fighter.',won:b=>b.triple},
  {id:'graves',unit:'crypt',name:'Rest in peace',desc:'Knock out 50 undead enemies.',tally:'undead',need:50},
  {id:'hunger',unit:'grub',name:'Big appetite',desc:'Knock out 1,000 enemies.',tally:'kos',need:1000},
  {id:'chorus',unit:'siren',name:'Everyone listens',desc:'Raise your banner 100 times.',tally:'calls',need:100}
];
for (const f of feats) f.secret=true;
const family=id=>{
  const out=new Set([id]);
  for (const a of out) for (const next of FO.treeChildren(a)) out.add(next);
  return [...out];
};
const nat=v=>Number.isSafeInteger(v) && v>0?v:0;
// What the journal carries from game to game.
function tally(t={}) {
  return {undead:nat(t?.undead),kos:nat(t?.kos),calls:nat(t?.calls),
    colours:[...new Set(Array.isArray(t?.colours)?t.colours.filter(id=>FO.banners?.get(id)):[])]};
}
function merge(a,b) {
  return {undead:Math.max(a.undead,b.undead),kos:Math.max(a.kos,b.kos),calls:Math.max(a.calls,b.calls),
    colours:[...new Set([...a.colours,...b.colours])]};
}
// How far along a counted feat is, out of need.
const progress=(p,f)=>f.tally==='runs'?p.runs:f.tally==='colours'?p.tally.colours.length:p.tally[f.tally];
const counted=p=>feats.filter(f=>f.tally && progress(p,f)>=f.need).map(f=>f.id);

let live;
function begin(s,land) {
  live={s,land,mine:w.units.filter(u=>u.tag && u.team===1),kos:[],undead:0,calls:0,pauses:0,triple:false};
}
FO.on('death',(u,by)=>{
  if (!live || u.team!==0 || by?.team!==1) return;
  live.kos.push([by.id,w.time]);
  if (u.def.undead) live.undead++;
  // One swing or one blast lands its knockouts within a moment of each other.
  if (live.kos.filter(([id,at])=>id===by.id && w.time-at<=.25).length>=3) live.triple=true;
});
FO.on('banner',u=>{if (live && u.team===1) live.calls++;});
function end(r,p) {
  if (!live) return [];
  const {s,land,mine,...seen}=live, win=r.kind==='win' && r.winnerTeam===1;
  live=null;
  const crew=s.crew.map(c=>({...c,unit:FO.units[c.id]}));
  const body=new Map(mine.map(u=>[u.tag,u]));
  const left=crew.filter(c=>{const u=body.get(c.uid);return u?.alive && w.units.includes(u);});
  // Kept with the game, so leaving and coming back does not break a run of wins.
  const old=s.deeds||{},deeds=s.deeds={
    calm:win && left.length===crew.length?nat(old.calm)+1:0,
    sweep:win && !s.retryPlan?nat(old.sweep)+1:0};
  p.tally.kos+=seen.kos.length;p.tally.undead+=seen.undead;p.tally.calls+=seen.calls;
  if (win && land.boss && s.banner && !p.tally.colours.includes(s.banner)) p.tally.colours.push(s.banner);
  const ranks=crew.map(c=>({unit:c.unit,kos:body.get(c.uid)?.kills||0})).sort((a,b)=>b.kos-a.kos);
  const b={crew,left,deeds,field:s.field,boss:!!land.boss,time:w.time,triple:seen.triple,pauses:seen.pauses,
    top:ranks[0],next:ranks[1]?.kos||0,enemies:w.units.filter(u=>u.alive && u.team===0).length,
    health:left.reduce((n,c)=>n+body.get(c.uid).hp,0)/mine.reduce((n,u)=>n+u.maxHp,0)};
  return feats.filter(f=>(win?f.won:f.lost)?.(b)).map(f=>f.id).concat(counted(p));
}
FO.featBook={feats,family,tally,merge,progress,begin,end,
  pause(){if (live) live.pauses++;}, stop(){live=null;},
  quit:s=>s.field===1?['quit']:[]};
})(window.FO);
