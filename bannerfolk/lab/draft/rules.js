// The rough draft's rules: what each fighter is, who they beat, how a captain
// picks and what it costs to keep someone. No page, so the lab can run it.
(function (FO) {
'use strict';
const SQUAD=7, env=typeof process!=='undefined'&&process.env||{};
// What a fighter is. Everyone is one of these.
const kinds={foot:'Foot',armour:'Armour',fast:'Fast',flyer:'Flyers',shooter:'Shooters',caster:'Casters',giant:'Giants'};
// Everyone goes for one kind first and hits them this much harder.
const BEAT=+(env.BEAT||3), PULL=+(env.PULL||260);
// id: [what they are, who they beat, strength]. The strength evens everyone
// out: health and damage are multiplied by it, so nobody is simply the best.
// It was read off bot fights between random squads (rate.js, rate.py).
const table={
  knight:['armour','foot',1.22], knight_paladin:['armour','caster',1.13], shielder:['armour','shooter',1.71], shield_basher:['armour','fast',1.03],
  golem:['giant','foot',.55], troll:['giant','armour',.33], minotaur:['giant','fast',.39], rhino:['giant','shooter',.29],
  pikeman:['foot','giant',1.68], hoplite:['foot','fast',2.58], viking:['foot','shooter',1.37], viking_berserker:['foot','giant',1.29], axeman:['foot','foot',1.40], netter:['foot','flyer',1.08], mummy:['foot','caster',1.45], zombie_ghoul:['foot','shooter',1.55], slime_acid:['foot','armour',.97],
  lancer:['fast','shooter',.80], boar:['fast','caster',.83], boar_warthog:['fast','foot',.73], cub_lioness:['fast','shooter',1.18], lizard_caiman:['fast','fast',.83], ninja:['fast','caster',1.47], vampire:['fast','giant',1.04],
  harpy:['flyer','shooter',1.55], harpy_snatcher:['flyer','armour',1.01], ghost:['flyer','caster',1.97], vamp_wing:['flyer','caster',.80], valkyrie:['flyer','giant',.49],
  archer:['shooter','flyer',1.46], firearcher:['shooter','giant',1.24], archer_hook:['shooter','caster',1.56], crossbow:['shooter','armour',1.29], crossbow_arbalest:['shooter','fast',.52], snowman:['shooter','fast',.80],
  firewizard:['caster','foot',1.09], frostwizard:['caster','fast',.59], wizard:['caster','armour',.74], airwizard:['caster','flyer',.53], witch:['caster','giant',1.28], necromancer:['caster','foot',1.10], necro_lord:['caster','armour',.75], dryad:['caster','flyer',1.03],
};
const all=Object.keys(table), kind=id=>table[id][0], prey=id=>table[id][1];
const beats=(a,b)=>prey(a)===kind(b);
// Pairs where yours beats theirs, less the pairs the other way round.
const edge=(own,other)=>own.reduce((n,a)=>n+other.reduce((k,b)=>k+(beats(a,b)?1:0)-(beats(b,a)?1:0),0),0);
// Every captain has a taste, and says so. They also say what they are doing,
// and mind when you take the fighter they were about to. You have a banner;
// they fight in person. `might` makes each of them worth about one banner.
const captains=[
  {name:'Rook',id:'viking_jarl',style:'armour',might:1.35,tell:'Loves armour',
    lines:['Good steel, that.','Another shield.','They can break their teeth on you.'],mind:'I wanted that one.'},
  {name:'Brack',id:'knight_warden',style:'giant',might:1.35,tell:'Loves giants',
    lines:['Bigger. Always bigger.','Stand in the middle.','Let them look up.'],mind:'I had plans for that one.'},
  {name:'Tusk',id:'mino_lord',style:'fast',might:.25,tell:'Loves anything fast',
    lines:['Run them down.','Quick feet. Good.','We hit first.'],mind:'You are quicker than you look.'},
  {name:'Morrow',id:'mummy_tomb',style:'caster',might:.47,tell:'Loves casters',
    lines:['Come. There is much to teach you.','Clever hands.','Stay at the back.'],mind:'You took one of mine.'},
  {name:'Vale',id:'necro_king',style:'answer',might:.65,tell:'Answers whatever you pick',
    lines:['You showed me too much.','For your last pick.','Every fighter has a fear.'],mind:'So you saw it too.'},
];
const GROW=JSON.parse(env.GROW||'[0.6,0.1]');
function captain(n) {
  const who=captains[(n-1)%captains.length];
  return {...who,might:who.might*(GROW[0]+GROW[1]*(n-1)),signed:Math.min(4,n-1),first:n%2===0};
}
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
const most=(list,f)=>list.reduce((a,b)=>f(b)>f(a)?b:a);
function match(n,kept,released,seed) {
  const rand=dice(seed^Math.imul(n,0x5bd1e995)), who=captain(n), pool=[], stars={};
  const order=shuffle(all.filter(id=>!kept.includes(id)),rand);
  // Later captains bring veterans of their own, and more turn up in the pool.
  const taste=kinds[who.style], foe=order.filter(id=>!released.includes(id)).sort((a,b)=>taste?(kind(b)===who.style)-(kind(a)===who.style):0).slice(0,who.signed);
  foe.forEach((id,i)=>{ stars[id]=Math.min(3,1+Math.floor((n-2-i)/2)); if (stars[id]<1) delete stars[id]; });
  // At least three of the kind the captain is after, and a bit of everything.
  const add=l=>l.forEach(id=>{ if (!pool.includes(id) && !foe.includes(id) && pool.length<2*SQUAD-kept.length-foe.length) pool.push(id); });
  add(order.filter(id=>released.includes(id)).slice(0,2));
  if (kinds[who.style]) add(order.filter(id=>kind(id)===who.style).slice(0,3));
  for (const k of shuffle(Object.keys(kinds),rand)) add(order.filter(id=>kind(id)===k).slice(0,1));
  add(order);
  for (const id of shuffle(pool,rand).slice(0,Math.min(6,n-1))) stars[id]=n>4&&rand()<.4?2:1;
  return {n,captain:who,mine:kept.slice(),foe,pool:shuffle(pool,rand),stars,turn:who.first?'foe':'mine'};
}
// Good against what they have, and hard for what is left to answer.
const answer=(pool,own,other)=>most(pool,id=>edge([id],other)+.25*edge([id],pool.filter(x=>x!==id)));
// Play the rest out in the head. A captain's taste is no secret.
function ahead(pool,own,other,style) {
  return most(pool,id=>{
    const m={mine:[...own,id],foe:other.slice(),pool:pool.filter(x=>x!==id)};
    m.turn=m.pool.length?(m.foe.length<SQUAD?'foe':'mine'):null;
    while (m.turn) take(m,m.turn==='foe'?pick(style,m.pool,m.foe,m.mine):answer(m.pool,m.mine,m.foe));
    return edge(m.mine,m.foe);
  });
}
function pick(style,pool,own,other,theirs) {
  if (style==='ahead') return ahead(pool,own,other,theirs||'answer');
  if (kinds[style]) { const like=pool.filter(id=>kind(id)===style); if (like.length) return answer(like,own,other); }
  return answer(pool,own,other);
}
function take(m,id) {
  const side=m[m.turn];
  if (side.length>=SQUAD || !m.pool.includes(id)) return false;
  side.push(id); m.pool=m.pool.filter(x=>x!==id);
  const next=m.turn==='mine'?'foe':'mine';
  if (!m.pool.length) m.turn=null;
  else if (m[next].length<SQUAD) m.turn=next;
  return true;
}
// Everyone who stays gets a star, up to three, and a star costs more to keep.
const BUDGET=4, STAR=.12, cost=(stars=0)=>1+stars;
// Front ranks nearest the middle, five to a row, as the usual enemy stands.
// Their captain is in the middle of the second.
function ranks(squad,lead) {
  const o=squad.slice().sort((a,b)=>!!FO.units[a].attack.range-!!FO.units[b].attack.range), out=[];
  if (lead) o.splice(6,0,lead.id);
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
// At the start of a fight, on both sides alike.
function rally(units,{stars={},captain:lead}={}) {
  for (const u of units) {
    const row=table[u.def.id];
    if (!row && u.def.id!==lead?.id) continue;
    u.fit=row?row[2]*(1+STAR*(stars[u.def.id]||0)):lead.might; u.hp=u.maxHp=Math.max(1,Math.round(u.maxHp*u.fit));
    if (row) [u.kin,u.prey]=row;
  }
}
const damage=FO.damage, pull=FO.preyPull;
FO.damage=function (t,amount,src,o) {
  if (src?.fit && src!==t) amount*=src.fit*(src.prey && src.prey===t.kin?BEAT:1);
  return damage.call(this,t,amount,src,o);
};
FO.preyPull=(u,o)=>pull(u,o)+(u.prey && u.prey===o.kin?PULL:0);
const leads=id=>FO.units[id].ai==='fighter' && FO.units[id].attack.dmg>0;
FO.draftRules={SQUAD,BEAT,BUDGET,STAR,cost,kinds,table,all,kind,prey,beats,edge,captain,captains,match,answer,pick,take,ranks,crew,rally,leads,dice,shuffle};
})(typeof window==='undefined'?global.FO:window.FO);
