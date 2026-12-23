// The rough draft's rules: what each fighter is, who they beat, how a captain
// picks and what it costs to keep someone. No page, so the lab can run it.
(function (FO) {
'use strict';
const SQUAD=7, env=typeof process!=='undefined'&&process.env||{};
// What a fighter is. Everyone is one of these.
const kinds={foot:'Foot',armour:'Armour',fast:'Fast',flyer:'Flyers',shooter:'Shooters',caster:'Casters',giant:'Giants'};
// Everyone goes for the kinds they beat first, hits them this much harder and
// takes this much of what they deal.
const BEAT=+(env.BEAT||3), PULL=+(env.PULL||260), TAKE=+(env.TAKE||.4);
// id: [what they are, who they beat, strength]. One family a row: the fighter,
// then each path's two steps, as the game's own trees have them. A path decides
// who they beat, and its second step adds another kind. The strength evens
// everyone out: health and damage are multiplied by it, so no one is simply the
// best. It was read off bot fights between random squads (rate.js, rate.py).
const table={
  pikeman:['foot','giant',1.68], pike_halberd:['foot','fast',1.86], pike_impaler:['foot','fast giant',1.55], hoplite:['armour','foot',3.00], hoplite_phalanx:['armour','foot shooter',3.00], netter:['foot','flyer',1.44], netter_retiarius:['foot','flyer armour',1.21],
  knight:['armour','foot',1.72], lancer:['fast','shooter',0.84], lancer_picador:['fast','shooter caster',0.86], knight_paladin:['armour','caster',1.82], knight_templar:['armour','caster foot',0.97],
  viking:['foot','shooter',2.03], viking_berserker:['foot','giant',1.69], viking_jarl:['foot','giant foot',1.45], axeman:['foot','foot',1.79], viking_seawolf:['foot','foot fast',1.51],
  archer:['shooter','flyer',1.55], firearcher:['shooter','giant',1.47], firearcher_flare:['shooter','giant foot',1.89], archer_hook:['shooter','caster',1.56], archer_skeet:['shooter','caster flyer',0.98], crossbow:['shooter','armour',1.51], crossbow_arbalest:['shooter','armour fast',0.58], longbow:['shooter','shooter',2.87], archer_marksman:['shooter','shooter giant',0.50],
  wizard:['caster','armour',0.69], waterwizard:['caster','shooter',2.66], waterwizard_thunder:['caster','shooter armour',1.30], frostwizard:['caster','fast',0.71], frostwizard_glacier:['caster','fast giant',0.52], firewizard:['caster','foot',1.38], firewizard_wildfire:['caster','foot flyer',0.82], airwizard:['caster','flyer',0.69], airwizard_cyclone:['caster','flyer shooter',0.39],
  ninja:['fast','caster',1.81], ninja_smoke:['fast','shooter',1.31], assassin:['fast','shooter caster',0.82], ninja_poison:['fast','giant',1.79], ninja_plague:['fast','giant foot',2.18],
  troll:['giant','armour',0.60], troll_stone:['giant','shooter',0.47], troll_bridge:['giant','shooter foot',0.35], troll_rain:['giant','fast',0.28], troll_bog:['giant','fast armour',0.26],
  golem:['giant','foot',0.62], golem_quake:['giant','fast',0.43], golem_magnet:['giant','fast armour',0.37], golem_kiln:['giant','caster',0.52], golem_lava:['giant','caster foot',0.46],
  harpy:['flyer','shooter',1.03], harpy_snatcher:['flyer','armour',1.03], harpy_roc:['flyer','armour foot',0.82], harpy_gale:['flyer','flyer',0.66], harpy_storm:['flyer','flyer armour',0.49],
  witch:['caster','giant',1.13], witch_frog:['caster','armour',1.01], witch_plague:['caster','armour giant',1.22], witch_piper:['caster','foot',1.17], witch_choir:['caster','foot fast',1.21],
  necromancer:['caster','foot',1.36], necro_lord:['caster','armour',1.04], necro_lich:['caster','armour shooter',0.72], necro_souls:['caster','caster',0.97], necro_banshee:['caster','caster fast',0.59],
  snowman:['shooter','fast',1.07], snow_blizzard:['shooter','flyer',0.63], snow_avalanche:['shooter','flyer fast',0.56], snow_slush:['shooter','giant',1.06], snow_icebound:['shooter','giant foot',0.83],
  shielder:['armour','shooter',2.41], shield_pavise:['armour','caster',2.37], shield_mirror:['armour','caster shooter',1.67], shield_basher:['armour','fast',1.42], shield_spiked:['armour','fast foot',1.11],
  cub:['fast','caster',1.94], cub_lioness:['fast','shooter',1.30], lion:['fast','shooter foot',0.54], cub_tiger:['fast','giant',1.43], cub_sabre:['fast','giant armour',0.52],
  imp:['fast','foot',2.34], imp_cinder:['fast','flyer',1.28], imp_hellion:['fast','flyer foot',1.15], imp_gremlin:['fast','fast',2.13], imp_trick:['fast','fast shooter',1.44],
  boar:['fast','caster',0.85], rhino:['giant','shooter',0.40], rhino_woolly:['giant','shooter caster',0.18], boar_warthog:['fast','foot',1.05], boar_warpig:['armour','foot fast',0.63],
  mummy:['foot','caster',1.84], mummy_accursed:['foot','foot',0.70], mummy_scarab:['foot','foot caster',0.42], mummy_embalmed:['armour','shooter',1.23], mummy_heartless:['armour','shooter giant',0.72],
  valkyrie:['flyer','giant',0.47], valk_maiden:['flyer','caster',0.41], valk_chooser:['flyer','caster giant',0.23], valk_diver:['flyer','foot',0.44], valk_reaver:['flyer','foot fast',0.29],
  zombie:['foot','foot',2.36], zombie_ghoul:['foot','shooter',1.94], zombie_plague:['foot','shooter caster',1.85], zombie_bloat:['foot','fast',1.32], zombie_abom:['giant','fast flyer',0.43],
  vampire:['fast','giant',1.40], vamp_wing:['flyer','caster',0.70], vamp_mist:['flyer','caster flyer',0.33], vamp_drinker:['fast','armour',1.02], vamp_count:['fast','armour giant',0.64],
  ghost:['flyer','caster',1.92], ghost_possessor:['flyer','giant',0.68], ghost_puppet:['flyer','giant armour',0.45], ghost_wraith:['flyer','foot',1.12], ghost_spectre:['flyer','foot shooter',0.63],
  slime:['foot','fast',1.60], slime_ooze:['foot','foot',1.38], slime_engulf:['giant','foot fast',0.27], slime_acid:['foot','armour',1.46], slime_tar:['foot','armour flyer',1.00],
  minotaur:['giant','fast',0.44], mino_bull:['giant','armour',0.37], mino_gorer:['giant','armour giant',0.22], mino_keeper:['giant','flyer',0.39], mino_axe:['giant','flyer foot',0.35],
  dryad:['caster','flyer',1.11], dryad_briar:['caster','fast',0.53], dryad_grove:['caster','fast flyer',0.33], dryad_blossom:['caster','giant',0.95], dryad_spore:['caster','giant shooter',0.37],
  alchemist:['shooter','foot',3.00], alch_firebrand:['shooter','flyer',1.58], alch_napalm:['shooter','flyer foot',1.57], alch_acid:['shooter','armour',2.28], alch_gas:['shooter','armour caster',2.12],
};
const all=Object.keys(table), kind=id=>table[id][0], prey=id=>table[id][1].split(' ');
const beats=(a,b)=>prey(a).includes(kind(b));
const family=id=>FO.units[id].tree.base, step=id=>FO.units[id].tree.tier||0;
const families={}; for (const id of all) (families[family(id)]??=[]).push(id);
// What they can become next: the start of every path, or the end of theirs.
const paths=id=>families[family(id)].filter(x=>step(x)===step(id)+1 && (!step(id) || FO.units[x].tree.branch===FO.units[id].tree.branch));
// Pairs where yours beats theirs, less the pairs the other way round.
const edge=(own,other)=>own.reduce((n,a)=>n+other.reduce((k,b)=>k+(beats(a,b)?1:0)-(beats(b,a)?1:0),0),0);
// Every captain has a taste, and says so. They also say what they are doing,
// and mind when you take the fighter they were about to. You have a banner;
// they fight in person. `might` makes each of them worth about one banner.
const captains=[
  {name:'Rook',id:'viking_frost',style:'armour',might:1.1,tell:'Loves armour',
    lines:['Good steel, that.','Another shield.','They can break their teeth on you.'],mind:'I wanted that one.'},
  {name:'Brack',id:'knight_warden',style:'giant',might:1,tell:'Loves giants',
    lines:['Bigger. Always bigger.','Stand in the middle.','Let them look up.'],mind:'I had plans for that one.'},
  {name:'Tusk',id:'mino_lord',style:'fast',might:.25,tell:'Loves anything fast',
    lines:['Run them down.','Quick feet. Good.','We hit first.'],mind:'You are quicker than you look.'},
  {name:'Morrow',id:'mummy_tomb',style:'caster',might:.4,tell:'Loves casters',
    lines:['Come. There is much to teach you.','Clever hands.','Stay at the back.'],mind:'You took one of mine.'},
  {name:'Vale',id:'necro_king',style:'answer',might:.65,tell:'Answers whatever you pick',
    lines:['You showed me too much.','For your last pick.','Every fighter has a fear.'],mind:'So you saw it too.'},
];
const GROW=JSON.parse(env.GROW||'[0.75,0.1]'), TASTE=+(env.TASTE||5);
// Every season has them in its own order. Vale, who answers you, is never first.
function captain(n,seed) {
  const o=shuffle(captains,dice(seed^0x51ab)), who=o[0].style==='answer'?[...o.slice(1),o[0]]:o;
  const c=who[(n-1)%who.length];
  return {...c,might:c.might*(GROW[0]+GROW[1]*(n-1)),signed:n<2?0:Math.min(4,n),first:n%2===0};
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
// How far along their path the fighters are who turn up for a match.
function grown(n,rand) {
  const r=rand(), two=Math.min(.5,.12*(n-3)), one=Math.min(.6,.15*n);
  return r<two?2:r<two+one?1:0;
}
// One form from a family, near that step, of that kind if there is one.
function form(name,at,rand,like) {
  const all=shuffle(families[name],rand).filter(id=>step(id)<=Math.max(1,at)), some=like?all.filter(id=>kind(id)===like):all;
  return some.sort((a,b)=>Math.abs(step(a)-at)-Math.abs(step(b)-at))[0];
}
// `kept` stays with you. `released` were yours last time and may turn up again.
// No two of the same family are ever in one match.
function match(n,kept,released,seed) {
  const rand=dice(seed^Math.imul(n,0x5bd1e995)), who=captain(n,seed), taste=kinds[who.style]&&who.style, foe=[], pool=[];
  const free=new Set(shuffle(Object.keys(families),rand)); for (const id of kept) free.delete(family(id));
  const add=(to,id,most)=>{ if (id && to.length<most && free.delete(family(id))) to.push(id); };
  const back=released.slice(0,2).map(family);
  // Later captains bring veterans of their own.
  for (const like of taste?[taste,null]:[null]) for (const f of [...free]) if (!back.includes(f)) add(foe,form(f,Math.min(2,grown(n,rand)+(n>3)),rand,like),who.signed);
  const most=2*SQUAD-kept.length-foe.length;
  for (const id of released.slice(0,2)) add(pool,id,most);
  // Plenty of the kind the captain is after, so a taste is worth answering, and
  // a bit of everything.
  if (taste) for (const f of [...free]) {
    const there=[...foe,...pool].filter(id=>kind(id)===taste).length, id=form(f,grown(n,rand),rand,taste);
    if (id && there<TASTE) add(pool,id,most);
  }
  for (const k of shuffle(Object.keys(kinds),rand)) if (!pool.some(id=>kind(id)===k)) { const f=[...free].find(f=>kind(f)===k); if (f) add(pool,form(f,grown(n,rand),rand,k),most); }
  for (const f of [...free]) add(pool,form(f,grown(n,rand),rand),most);
  return {n,captain:who,mine:kept.slice(),foe,pool:shuffle(pool,rand),turn:who.first?'foe':'mine'};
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
// Everyone who stays takes a step along a path. Each step makes them a little
// stronger and dearer to keep, and there is more to spend after every match.
const STEP=+(env.STEP||.08), SEATS=4, cost=id=>1+step(id), budget=won=>Math.min(8,3+won);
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
function rally(units,{captain:lead,even}={}) {
  for (const u of units) {
    const row=table[u.def.id];
    if (!row && u.def.id!==lead?.id) continue;
    u.fit=row?row[2]*(1+(even?0:STEP*step(u.def.id))):lead.might; u.hp=u.maxHp=Math.max(1,Math.round(u.maxHp*u.fit));
    if (row) { u.kin=row[0]; u.prey=row[1].split(' '); }
  }
}
const damage=FO.damage, pull=FO.preyPull;
FO.damage=function (t,amount,src,o) {
  if (src?.fit && src!==t) amount*=src.fit*(src.prey?.includes(t.kin)?BEAT:1)*(t.prey?.includes(src.kin)?TAKE:1);
  return damage.call(this,t,amount,src,o);
};
FO.preyPull=(u,o)=>pull(u,o)+(u.prey?.includes(o.kin)?PULL:0);
const leads=id=>FO.units[id].ai==='fighter' && FO.units[id].attack.dmg>0;
FO.draftRules={SQUAD,BEAT,STEP,SEATS,cost,budget,kinds,table,all,families,family,step,paths,kind,prey,beats,edge,captain,captains,match,answer,pick,take,ranks,crew,rally,leads,dice,shuffle};
})(typeof window==='undefined'?global.FO:window.FO);
