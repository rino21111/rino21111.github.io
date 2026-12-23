// The rough draft's rules: who is in the pool, how a captain picks and what
// it costs to keep someone. No page and no fighting, so the lab can run it.
(function (FO) {
'use strict';
const need=[3,2,2];
const types=['Front','Fast','Back'];
// How good each fighter is, from 0 to 99. Read off 4,800 bot fights between
// random squads under these rules (23 December). The card shows this number.
const table=[
  {troll:99,minotaur:83,golem:78,knight_paladin:62,knight:61,slime_acid:61,mummy:60,shield_basher:60,axeman:58,zombie_ghoul:58,viking_berserker:57,slime:57,viking:57,netter:54,shielder:52,hoplite:49,pikeman:48},
  {rhino:93,valkyrie:73,lancer:72,boar_warthog:66,lizard_caiman:63,boar:60,vamp_wing:59,vampire:58,harpy_snatcher:57,ninja_smoke:57,cub_lioness:55,harpy:54,ninja:51,ghost:50},
  {witch:77,necro_lord:71,crossbow_arbalest:69,airwizard:69,frostwizard:67,wizard:67,necromancer:66,firewizard:64,priest:62,snowman:61,firearcher:60,medic:58,crossbow:56,archer_hook:55,dryad:54,archer:50,alchemist:47},
];
const ratings=Object.assign({},...table), type={};
table.forEach((t,i)=>Object.keys(t).forEach(id=>{type[id]=i;}));
const all=Object.keys(ratings), rating=id=>ratings[id];
// Each captain says how they pick. Later ones bring fighters of their own.
const captains=[
  {name:'Rook',style:'best',tell:'Always takes the highest number'},
  {name:'Brack',style:'front',tell:'Fills the front line first'},
  {name:'Vale',style:'ahead',tell:'Thinks ahead to what will run out'},
];
const captain=n=>({...captains[(n-1)%captains.length],signed:Math.min(4,n-1),first:n===2||n>3});
// The pool gets better match by match: the weak drop out and more stars arrive.
const tier=n=>({low:Math.min(58,44+3*n),stars:Math.min(4,n-1),bring:Math.min(66,50+3*n)});
const STAR=76, HIGH=68, MID=58;
function dice(seed) {
  return ()=>{
    let x=seed=(seed+0x9e3779b9)|0;
    x=Math.imul(x^x>>>16,0x7feb352d); x=Math.imul(x^x>>>15,0x846ca68b);
    return ((x^x>>>16)>>>0)/4294967296;
  };
}
function shuffle(list,rand) {
  const a=list.slice();
  for (let i=a.length-1;i>0;i--) { const j=Math.floor(rand()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}
const open=squad=>need.map((n,t)=>n-squad.filter(id=>type[id]===t).length);
const sum=a=>a.reduce((n,x)=>n+x,0);
const best=list=>list.reduce((a,b)=>rating(b)>rating(a)?b:a);
// A match: the captain, whoever they bring, and a pool with exactly enough in
// each position for both squads. So everyone you leave fights against you.
function match(n,kept,released,seed) {
  const rand=dice(seed^Math.imul(n,0x5bd1e995)), who=captain(n), {low,stars,bring}=tier(n);
  const used=new Set(kept), foe=[];
  let big=n>4?1:0;
  for (const id of shuffle(all,rand)) {
    if (foe.length>=who.signed) break;
    if (used.has(id) || rating(id)<bring || !open(foe)[type[id]] || (rating(id)>=STAR && big--<=0)) continue;
    foe.push(id); used.add(id);
  }
  const mine=open(kept), theirs=open(foe), turn=who.first?'foe':'mine';
  const deal=()=>{
    const pool=[];
    let left=stars;
    for (let t=0;t<3;t++) {
      const size=mine[t]+theirs[t], got=[];
      const free=shuffle(all.filter(id=>type[id]===t && !used.has(id)),rand);
      // Whoever you let go comes back first, if they are still good enough.
      const back=free.filter(id=>released.includes(id) && rating(id)>=low).slice(0,1);
      const order=[...back,...free.filter(id=>!back.includes(id))];
      const take=test=>{ for (const id of order) if (got.length<size && !got.includes(id) && test(id)) { if (rating(id)>=STAR) left--; got.push(id); } };
      take(id=>rating(id)>=low && (rating(id)<STAR || left>0));
      take(id=>rating(id)<STAR);
      take(()=>true);
      pool.push(...got);
    }
    return pool;
  };
  // Some pools play themselves: take the best left, every time. Deal a few and
  // use the one where that costs the most.
  let pool, most=-Infinity;
  for (let i=0;i<10;i++) {
    const p=deal(), gap=lead(p,kept,foe,turn,'ahead',who.style)-lead(p,kept,foe,turn,'best',who.style);
    if (gap>most) { most=gap; pool=p; }
  }
  return {n,captain:who,mine:kept.slice(),foe,pool,turn};
}
// How far ahead you end up, in total, if both sides pick in a set way.
function lead(pool,kept,foe,turn,mine,theirs) {
  const m={mine:kept.slice(),foe:foe.slice(),pool,turn};
  while (m.turn) take(m,m.turn==='mine'?pick(mine,m.pool,m.mine,m.foe):pick(theirs,m.pool,m.foe,m.mine));
  return sum(m.mine.map(rating))-sum(m.foe.map(rating));
}
const choices=(pool,squad)=>{ const o=open(squad); return pool.filter(id=>o[type[id]]>0); };
// Play the rest of the draft out in the head, both sides taking the best left,
// and take the fighter that leaves the biggest lead.
function ahead(pool,own,other) {
  let pick, top=-Infinity;
  for (let t=0;t<3;t++) {
    const list=choices(pool,own).filter(id=>type[id]===t);
    if (!list.length) continue;
    const id=best(list), a=[...own,id], b=other.slice();
    let left=pool.filter(x=>x!==id), lead=rating(id), turn=1;
    while (left.length) {
      const side=turn?b:a, can=choices(left,side);
      if (can.length) { const x=best(can); side.push(x); lead+=turn?-rating(x):rating(x); left=left.filter(y=>y!==x); }
      else if (!choices(left,turn?a:b).length) break;
      turn^=1;
    }
    if (lead>top) { top=lead; pick=id; }
  }
  return pick;
}
function pick(style,pool,own,other) {
  const list=choices(pool,own);
  if (style==='front') { const front=list.filter(id=>type[id]===0); if (front.length) return best(front); }
  return style==='ahead' ? ahead(pool,own,other) : best(list);
}
// Both squads full is the end of it.
function take(m,id) {
  const side=m[m.turn];
  if (!choices(m.pool,side).includes(id)) return false;
  side.push(id); m.pool=m.pool.filter(x=>x!==id);
  const next=m.turn==='mine'?'foe':'mine';
  if (choices(m.pool,m[next]).length) m.turn=next;
  else if (!choices(m.pool,side).length) m.turn=null;
  return true;
}
// Keeping someone costs more every time, so no star stays for good.
const BUDGET=6;
const cost=(id,times=0)=>(rating(id)>=STAR?4:rating(id)>=HIGH?3:rating(id)>=MID?2:1)+times;
const average=(squad,t)=>{ const l=squad.filter(id=>type[id]===t); return Math.round(sum(l.map(rating))/l.length); };
// Front ranks nearest the middle, five to a row, as the usual enemy stands.
function ranks(squad) {
  const o=squad.slice().sort((a,b)=>!!FO.units[a].attack.range-!!FO.units[b].attack.range), out=[];
  for (let i=0;i<o.length;i+=5) {
    const row=o.slice(i,i+5);
    row.forEach((id,j)=>out.push({id,x:782+68*(i/5),y:440+(j-(row.length-1)/2)*58}));
  }
  return out;
}
function crew(squad) {
  const list=[];
  for (const id of squad) {
    const spot=FO.marchCompany.place(list,id)||{x:400,y:440};
    list.push({id,...spot,uid:list.length+1,joined:3,kills:0,returns:0,steps:0});
  }
  return list;
}
const leads=id=>FO.units[id].ai==='fighter' && FO.units[id].attack.dmg>0;
FO.draftRules={need,types,type,all,rating,captain,match,choices,open,pick,take,cost,BUDGET,STAR,HIGH,MID,lead,average,ranks,crew,leads,dice};
})(typeof window==='undefined'?global.FO:window.FO);
