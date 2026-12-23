// The Answer (?answers=on). The scout line marks the biggest group of the next
// field. A card whose line answers it arrives ready: for that one fight the
// fighter just hired or promoted leads a manoeuvre against the marked group.
// Any other card is a gamble: win without the answer and the fighter picked
// earns a medal, better for good. The card says how the armies measure up.
// A promoted fighter keeps the answer, a little weaker. A company with one for
// this mark is covered, and the pick is free to build something else. Marks get
// tougher along the road: one promotion covers them to field 10, two to field
// 30, a final form for good. Otherwise a company covers everything by field 25
// and the cards stop asking.
// Only the medals are saved. The mark follows from the field, the answer from
// the pick.
(function (FO) {
'use strict';
if (!FO.flags.marchAnswers) return;
const {world:w,fx}=FO,S=FO.marchStrategy;
const hypot=Math.hypot,min=Math.min,max=Math.max;
// foe: enemy points on ordinary fields, chief: on boss fields. A field a
// company can win without an answer asks nothing of the player. late: ordinary
// fields after the first boss, when a bigger army hides one fighter's work.
// medal: what one is worth, most: how many a fighter can wear, even and long:
// where the words on the card change. second, third: the fields where cover
// takes one more promotion. far: enemy points deep into the march, reached
// over slide fields. In one step it left fields 21 to 25 a walk.
const tune={foe:1.2,late:1.35,chief:1.1,offer:1,power:1,grow:.08,hold:.7,from:1,
  rush:1,volley:1,heavy:1,swarm:1,flight:1,magic:1,medal:.1,most:3,even:1.1,long:1.3,
  second:11,third:31,far:1.15,slide:10};
// One look per kind of enemy: what the fighter does, in a few words.
const calls={
  rush:  {target:'Rushers',label:'Brace',  rule:'Stops rushers dead',        done:'stopped'},
  volley:{label:'Cover',  rule:'Shields allies from shots', done:'covered'},
  heavy: {target:'Heavies',label:'Sunder', rule:'Pierces armour and giants', done:'pierced'},
  swarm: {label:'Scatter',rule:'Blasts packed infantry',    done:'scattered'},
  flight:{label:'Snare',  rule:'Drags flyers down',         done:'snared'},
  magic: {label:'Disrupt',rule:'Stuns casters',             done:'stunned'}
};
for (const id in calls) calls[id]={...S.tactics[id],...calls[id],id};
// The marked group: { id, label, count }.
const mark=land=>{
  const t=S.threats(land)[0];
  return t && {...t,label:calls[t.id].target};
};
const kind=id=>S.counter(id).id;
// The card's answer on this field, or nothing.
function answer(id,land) {
  const t=mark(land);
  return t && kind(id)===t.id ? {...calls[t.id],count:t.count,target:t.label} : null;
}
// Promotions it takes to cover a mark on this field. A final form always does:
// some recruits join partway up their tree and have fewer steps to climb.
const need=field=>tune.from+(field>=tune.second)+(field>=tune.third);
const keeps=(p,field)=>p.steps>=need(field) || p.steps>0 && !FO.treeChildren(p.id).length;
// The last field this fighter's answer lasts to, or Infinity.
function until(p) {
  return keeps(p,tune.third)?Infinity:keeps(p,tune.second)?tune.third-1:keeps(p,2)?tune.second-1:0;
}
// The veteran who has this mark covered. The most trained leads.
function holder(crew,land,field) {
  if (!tune.hold) return;
  return crew.filter(p=>keeps(p,field) && answer(p.id,land)).sort((a,b)=>b.steps-a.steps || a.uid-b.uid)[0];
}
// Someone who did cover this kind of mark and needs more training to do it now.
function lapsed(crew,land,field) {
  if (holder(crew,land,field)) return;
  return crew.filter(p=>p.steps>=tune.from && answer(p.id,land)).sort((a,b)=>b.steps-a.steps || a.uid-b.uid)[0];
}
// Does this card answer a mark that nobody covers yet?
const lit=(crew,id,land,field)=>!!answer(id,land) && !holder(crew,land,field);
function foe(field,boss) {
  if (field<2) return 1;
  if (boss) return tune.chief;
  if (field<6) return tune.foe;
  return tune.late-(tune.late-tune.far)*max(0,min(1,(field-20)/tune.slide));
}

const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
function shout(u,t,n) {
  const a=u.answer;
  a.n+=n;
  if (w.time<a.call) return;
  a.call=w.time+1.4;
  fx.text(t.x,t.y-t.def.r-18,a.label+(n>1?' ×'+n:''),a.color,14);
  fx.ring(t.x,t.y,t.def.r+12,a.color,3);
}
function strike(u,t,damage,stun) {
  const {id,color,power}=u.answer;
  if (stun) FO.applyStatus(t,'stun',stun,u);
  if (id==='magic') fx.bolt(u.x,u.y,t.x,t.y,color);
  else if (id!=='swarm') {
    const d=dist(u,t)||1;
    fx.tracer(u.x,u.y,t.x,t.y,color,id==='heavy'?4:2);
    if (id==='flight') fx.ring(t.x,t.y-t.def.r,t.def.r+8,color,2);
    else fx.slash(t,(t.x-u.x)/d,(t.y-u.y)/d,color);
  }
  // Already scaled here, so take the form's own multiplier back out.
  FO.damage(t,damage*power*tune[id]/(u.def.marchPower||1),u,{ap:true,bonus:true});
}
function lead(u) {
  const a=u.answer;
  if (!a || !u.alive || u.stunned || u.untargetable || u.team!==u.side || w.time<a.next) return;
  const {id,color,range}=a;
  a.next=w.time+.1;
  const near=w.units.filter(t=>t.alive && t.side!==u.side && !t.untargetable && S.role(t.def)===id && dist(u,t)<=range)
    .sort((p,q)=>dist(u,p)-dist(u,q));
  if (!near.length) return;
  if (id==='rush') {
    for (const t of near) if (!t.answered) {
      t.answered=true;
      shout(u,t,1);
      strike(u,t,44+min(160,t.maxHp*.28),1.85);
    }
  } else if (id==='swarm') {
    let best=[],at;
    for (const t of near) {
      const pack=near.filter(q=>dist(t,q)<=105);
      if (pack.length>best.length) { best=pack;at=t; }
    }
    if (best.length<2) return;
    shout(u,at,best.length);
    fx.wave(at.x,at.y,105,color,4);
    for (const t of best) strike(u,t,60,.8);
    a.next=w.time+2.5;
  } else if (id==='heavy') {
    const t=near.reduce((p,q)=>q.maxHp>p.maxHp?q:p);
    shout(u,t,1);
    strike(u,t,44+min(110,t.maxHp*.22),0);
    a.next=w.time+1.3;
  } else {
    const fly=id==='flight',hit=near.slice(0,3);
    shout(u,hit[0],hit.length);
    for (const t of hit) strike(u,t,fly?40+min(110,t.maxHp*.24):42,fly?1.6:1.85);
    a.next=w.time+(fly?2.7:3.4);
  }
}
// Cover: shots at anyone standing near the pick lose most of their force.
function cover(t,amount,src,o,u) {
  if (!(o.shot || o.blast && src?.def.attack.type==='lob') || !src || t.side===src.side ||
      u.side!==t.side || !u.alive || u.stunned || dist(u,t)>u.answer.range) return amount;
  shout(u,t,1);
  return amount*(1-min(.95,.7*tune.volley));
}
function prepare(s,units) {
  if (s.field<2) return;
  const land={foes:units.filter(t=>t.team===0).map(t=>({id:t.def.id}))};
  let p=s.crew[s.pick-1],scale=1;
  if (!p || !answer(p.id,land)) { p=holder(s.crew,land,s.field);scale=tune.hold; }
  const u=p && units.find(a=>a.tag===p.uid);
  if (!u) return;
  const a=answer(p.id,land);
  u.answer={...a,n:0,call:0,next:0,range:a.range*(1+.02*min(20,s.field)),
    power:scale*tune.power*(1+tune.grow*(s.field-2))};
  if (a.id==='volley') {
    for (const ally of units) if (ally.side===u.side)
      ally.def={...ally.def,marchPower:ally.def.marchPower||1,_onDamaged:[...ally.def._onDamaged,{impl:{onDamaged:cover},p:u}]};
  } else u.def={...u.def,marchPower:u.def.marchPower||1,_onUpdate:[...u.def._onUpdate,{impl:{onUpdate:lead}}]};
}
// Keep an answer within reach. It takes the place of a card of the same sort
// (a hire for a hire), and never of a partnership already on the table.
function deal(crew,hand,land,field,hires,upgrades,linked) {
  if (!tune.offer || !hand.length || holder(crew,land,field) || hand.some(o=>answer(o.id,land))) return hand;
  const top=pool=>pool.filter(o=>answer(o.card.id,land) && !hand.some(q=>q.id===o.card.id))
    .sort((a,b)=>b.score-a.score)[0]?.card;
  const swap=(out,card)=>hand.map(o=>o===out?card:o);
  const hire=top(hires),old=hand.filter(o=>!o.uid);
  if (hire && old.length) return swap(old[old.length-1],hire);
  const up=top(upgrades),spare=hand.filter(o=>o.uid && !linked(o));
  if (up && spare.length) return swap(spare[spare.length-1],up);
  if (up && old.length>1) return swap(old[old.length-1],up);
  return hand;
}
// For the cards: what this pick does to the marked group, or the answer a
// promotion would add to the company for the fields and the boss to come.
function badge(crew,card,land,field) {
  const last=until(card);
  if (lit(crew,card.id,land,field)) return {...answer(card.id,land),now:true,until:last};
  // Only worth a line if it outlasts what the company already has.
  const id=kind(card.id);
  if (last<field || crew.some(p=>p.uid!==card.uid && kind(p.id)===id && until(p)>=last)) return;
  return {...calls[id],now:false,until:last};
}
// After a loss: what stood unanswered, and the card that would have met it.
function missed(s,land) {
  const t=mark(land);
  if (!t || s.field<2 || s.crew[s.pick-1] && answer(s.crew[s.pick-1].id,land) || holder(s.crew,land,s.field)) return;
  const id=(s.hand||[]).find(id=>answer(id,land));
  return 'Nobody countered the '+t.label+' ×'+t.count+'.'+(id && s.lastPick?' '+FO.units[id].name+' can.':'');
}
// A dare: the hand held an answer, nobody else has the mark covered, and the
// player took another card. Win anyway and that fighter earns a medal for good.
function dared(s,land) {
  const p=s.crew[s.pick-1];
  return !!(tune.medal && s.field>1 && p && !answer(p.id,land) && !holder(s.crew,land,s.field) &&
    (s.hand||[]).some(id=>answer(id,land)));
}
function won(s,land) {
  if (!dared(s,land)) return;
  const p=s.crew[s.pick-1];
  if ((p.medals||0)>=tune.most) return;
  p.medals=(p.medals||0)+1;
  return p;
}
function decorate(p,stats) {
  const k=1+tune.medal*(p.medals||0);
  return k===1 ? stats : {hp:Math.round(stats.hp*k),power:Math.round(stats.power*k*100)/100};
}
// How the enemy measures up to the company with this card in it. Training, a
// second body and medals all count. The same sum a player does by eye.
const cost=list=>list.reduce((n,p)=>n+FO.units[p.id].cost,0);
function strength(p) {
  const d=FO.units[p.id],{hp,power}=FO.marchCompany.stats(p);
  return d.cost*Math.sqrt(hp/d.hp*power);
}
function odds(s,card,land) {
  const crew=s.crew.filter(p=>p.uid!==card?.uid);
  if (card) crew.push({...(s.crew[card.uid-1]||{joined:s.field}),...card});
  return cost(land.foes)/crew.reduce((n,p)=>n+strength(p),0);
}
// Read off replayed fights: cards without the answer win about 81% on Even, 68%
// on Risky and 59% on a Long shot. The answer wins 97, 93 and 82%. Bosses hit
// above their price. js/march-closer.js moves both cut-offs for its bigger armies.
// Those words said little about who wins in the end, so with a forecast
// (js/march-forecast.js) its word stands in for them, the same on every card.
const risks=['Even fight','Risky fight','Long shot'];
function risk(s,card,land) {
  if (FO.marchForecast) return FO.marchForecast.level(s);
  const v=odds(s,card,land)+(land.boss?.1:0);
  return v<tune.even?0:v<tune.long?1:2;
}
// What skipping the answer is worth on this card, before it is taken.
function dare(s,hand,card,land) {
  if (!tune.medal || s.field<2 || answer(card.id,land) || holder(s.crew,land,s.field) || !hand.some(o=>answer(o.id,land))) return;
  if ((s.crew[card.uid-1]?.medals||0)>=tune.most) return;
  const level=risk(s,card,land);
  return {level,risk:risks[level],gain:Math.round(tune.medal*100)};
}
// After the pick, before the fight: the medal on the table, if there is one.
function pending(s,land) {
  if (!dared(s,land) || (s.crew[s.pick-1].medals||0)>=tune.most) return;
  const level=risk(s,null,land);
  return {level,risk:risks[level]};
}
const validMedals=n=>Number.isInteger(n) && n>0 && n<=tune.most;
FO.marchAnswers={need,keeps,until,lapsed,lit,odds,risk,risks,dare,pending,validMedals,dared,won,decorate,tune,calls,mark,kind,answer,holder,badge,missed,foe,prepare,deal};
})(window.FO);
