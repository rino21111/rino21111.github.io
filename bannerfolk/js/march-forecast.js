// The forecast (?forecast=off). Who meets whom decides more than the points do: one
// field is a walk and the next wipes the company out, and no price list says which.
// So before a field is dealt, the company as it stands fights it three times out of
// sight, and the scout line says how that went: a likely win, a close fight or a
// dangerous one. It never sees the cards, so it says how worried to be and leaves
// what to do about it to the player.
// The trials run in a worker (js/march-forecast-worker.js) while the fight before is
// still going. Without one there is no word, rather than a guess.
// Saved: s.forecast={field,margin}, so the word is the same after a reload.
(function (FO) {
'use strict';
if (!FO.flags.forecast || !FO.discoveryFields) return;
const {world:w}=FO;
// The margin is the share of the company standing less the enemy's health left. From
// even up the company is a likely win, and below close it is dangerous.
const tune={tries:3,even:.2,close:-.4};
const words=['Likely win','Close fight','Dangerous field'];
// One trial, on its own dice. It takes over the world it runs in, so it is only
// for the worker and the lab.
function trial(s,land,dice) {
  const C=FO.marchCompany;
  s=JSON.parse(JSON.stringify(s));
  s.seed^=Math.imul(dice+11,0x5bd1e995);s.leader=null;s.pick=null;
  FO.marchLeader?.clear();FO.clearField();w.nextId=1;
  w.ground={scene:land.scene};w.touchTiles();w.rebuildGrid();
  for (const p of s.crew) {const u=FO.spawn(p.id,p.x,p.y,1);u.tag=p.uid;C.train(u,p);}
  C.equip(s,w.units);
  for (const p of land.foes) FO.spawn(p.id,p.x,p.y,0);
  w.rebuildGrid();
  if (C.fight(s)!=='ok') return null;
  w.dusk=180;
  for (const u of w.units) u.face=u.team===1?1:-1;
  const all=w.units.filter(u=>u.team===0).reduce((n,u)=>n+u.maxHp,0);
  for (let i=0;i<184*60 && w.mode==='running';i++) FO.step(FO.DT);
  const standing=w.units.filter(u=>u.alive && u.tag && u.team===1).length/s.crew.length;
  return standing-w.units.filter(u=>u.alive && u.team===0).reduce((n,u)=>n+u.hp,0)/all;
}
const mean=list=>list.reduce((n,m)=>n+m,0)/list.length;
// 0, 1 or 2 for the field the company is on, or nothing when nobody has looked.
function level(s) {
  if (s.forecast?.field!==s.field) return;
  const m=s.forecast.margin;
  return m>=tune.even?0:m>=tune.close?1:2;
}

/* ---------------- in the page ---------------- */
let worker,asked='',about=0,margins=[],turn=0;
const files=['core','world','sim','exchanges','footwork','tactics','ranks','nature','fx','mechanics','life','theory','synergy','quirks','roster','stats','armies','props','reactions','keywords','mapkit',
  'content/terrain','content/props','content/units','content/powers','content/scenarios','trees','standards','mapgen','levels','run','accidents','relics',
  'discovery-feats','discovery','march-fields','discovery-fields','march-company','discovery-company','march-assists','march-openings','march-specialize','march-builds','march-orders','march-strategy','march-answers','march-closer','march-leader','march-forecast'];
function wake() {
  if (worker!==undefined) return worker;
  worker=null;
  try {
    // The stamped addresses, so a worker never runs last week's rules.
    const src=new Map([...document.scripts].map(a=>[a.getAttribute('src')?.match(/^js\/(.+)\.js/)?.[1],a.src]));
    const me=document.getElementById('forecastWorker')?.src;
    if (location.protocol==='file:' || !me || !files.every(f=>src.has(f))) return worker;
    worker=new Worker(me+'&'+location.search.slice(1));
    worker.onerror=()=>{worker=null;};
    worker.onmessage=({data})=>{if (data.turn===turn && Number.isFinite(data.m)) margins.push(data.m);};
    worker.postMessage({files:files.map(f=>src.get(f)),flags:{...FO.flags}});
  } catch (_) {worker=null;}
  return worker;
}
// Try this field out. Asked again with nothing changed, it keeps what it has.
function ask(s,land) {
  if (s.field<2 || !wake()) return;
  const key=JSON.stringify([s.field,s.seed,s.crew.map(p=>p.id),land.foes.map(p=>p.id)]);
  if (key===asked) return;
  asked=key;about=s.field;margins=[];turn++;
  worker.postMessage({turn,tries:tune.tries,s:JSON.parse(JSON.stringify(s)),land});
}
// Still waiting for the first word on this field?
const waiting=()=>!!worker && !!asked && !margins.length;
// Write down what the trials said, once for each field. After a loss they may be
// about the field beyond this one, which is no word on this one.
function settle(s) {
  if (s.forecast?.field===s.field) return false;
  if (margins.length && about===s.field) s.forecast={field:s.field,margin:Math.round(mean(margins)*100)/100};
  else delete s.forecast;
  asked='';margins=[];turn++;
  return !!s.forecast;
}
const valid=f=>!!f && Number.isSafeInteger(f.field) && Number.isFinite(f.margin) && Math.abs(f.margin)<=1;
FO.marchForecast={tune,words,mean,level,trial,wake,ask,waiting,settle,valid,get margins(){return margins.slice();}};
})(window.FO);
