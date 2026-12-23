// The rough draft's rules: what each fighter is, who they beat, how a captain
// picks and what it costs to keep someone. No page, so the lab can run it.
(function (FO) {
'use strict';
const SQUAD=7, env=typeof process!=='undefined'&&process.env||{};
// What a fighter is. Everyone is one of these.
const kinds={foot:'Foot',armour:'Armour',fast:'Fast',flyer:'Flyers',shooter:'Shooters',caster:'Casters',giant:'Giants'};
// Everyone goes for the kinds they beat first, hits them this much harder and
// takes this much of what they deal.
const law={beat:+(env.BEAT||3),pull:+(env.PULL||260),take:+(env.TAKE||.4),step:+(env.STEP||.08),hp:1,few:false};
// With `few`, evolving never adds to who somebody beats.
// id: [what they are, who they beat, strength]. A fighter, then a
// row for each path's three steps, as the game's own trees have them. A path
// decides who they beat, and every step after the first adds another kind. The strength evens
// everyone out: health and damage are multiplied by it, so no one is simply the
// best. It was read off bot fights between random squads (rate.js, rate.py).
const table={
  pikeman:['foot','giant',1.95],
    pike_halberd:['foot','fast',2.07], pike_impaler:['foot','fast giant',1.73], pike_dread:['foot','fast giant caster',1.69],
    hoplite:['armour','foot',3.00], hoplite_phalanx:['armour','foot shooter',3.00], hoplite_testudo:['armour','foot shooter fast',3.00],
    netter:['foot','flyer',1.40], netter_retiarius:['foot','flyer armour',1.88], netter_dragnet:['foot','flyer armour foot',1.39],
  knight:['armour','foot',1.72],
    lancer:['fast','shooter',1.04], lancer_picador:['fast','shooter caster',0.91], lancer_champion:['fast','shooter caster foot',0.85],
    knight_paladin:['armour','caster',1.58], knight_templar:['armour','caster foot',0.90], knight_warden:['armour','caster foot giant',0.81],
  viking:['foot','shooter',2.40],
    viking_berserker:['foot','giant',1.60], viking_jarl:['foot','giant foot',1.54], viking_skald:['foot','giant foot armour',1.32],
    axeman:['foot','foot',1.83], viking_seawolf:['foot','foot fast',1.35], viking_frost:['foot','foot fast shooter',0.83],
  archer:['shooter','flyer',1.66],
    firearcher:['shooter','giant',1.94], firearcher_flare:['shooter','giant foot',1.77], firearcher_firerain:['shooter','giant foot caster',1.78],
    archer_hook:['shooter','caster',1.69], archer_skeet:['shooter','caster flyer',1.14], archer_harpoon:['shooter','caster flyer shooter',0.64],
    crossbow:['shooter','armour',1.91], crossbow_arbalest:['shooter','armour fast',0.61], crossbow_ballista:['shooter','armour fast giant',0.48],
    longbow:['shooter','shooter',3.00], archer_marksman:['shooter','shooter giant',0.56], archer_deadeye:['shooter','shooter giant flyer',0.37],
  wizard:['caster','armour',0.84],
    waterwizard:['caster','shooter',2.05], waterwizard_thunder:['caster','shooter armour',1.13], waterwizard_maelstrom:['caster','shooter armour fast',0.90],
    frostwizard:['caster','fast',0.69], frostwizard_glacier:['caster','fast giant',0.67], frostwizard_iceage:['caster','fast giant foot',0.51],
    firewizard:['caster','foot',1.25], firewizard_wildfire:['caster','foot flyer',1.13], firewizard_phoenix:['caster','foot flyer giant',0.78],
    airwizard:['caster','flyer',0.68], airwizard_cyclone:['caster','flyer shooter',0.50], airwizard_tornado:['caster','flyer shooter fast',0.26],
  ninja:['fast','caster',1.61],
    ninja_smoke:['fast','shooter',1.39], assassin:['fast','shooter caster',1.09], assassin_phantom:['fast','shooter caster flyer',0.94],
    ninja_poison:['fast','giant',1.86], ninja_plague:['fast','giant foot',2.70], ninja_miasma:['fast','giant foot caster',2.23],
  troll:['giant','armour',0.46],
    troll_stone:['giant','shooter',0.52], troll_bridge:['giant','shooter foot',0.39], troll_flood:['giant','shooter foot armour',0.31],
    troll_rain:['giant','fast',0.26], troll_bog:['giant','fast armour',0.26], troll_moss:['giant','fast armour foot',0.18],
  golem:['giant','foot',0.80],
    golem_quake:['giant','fast',0.45], golem_magnet:['giant','fast armour',0.42], golem_lodestone:['giant','fast armour shooter',0.33],
    golem_kiln:['giant','caster',0.52], golem_lava:['giant','caster foot',0.40], golem_volcano:['giant','caster foot flyer',0.32],
  harpy:['flyer','shooter',1.32],
    harpy_snatcher:['flyer','armour',1.14], harpy_roc:['flyer','armour foot',0.96], harpy_griffin:['flyer','armour foot giant',0.53],
    harpy_gale:['flyer','flyer',0.69], harpy_storm:['flyer','flyer armour',0.37], harpy_tempest:['flyer','flyer armour shooter',0.31],
  witch:['caster','giant',1.41],
    witch_frog:['caster','armour',0.77], witch_plague:['caster','armour giant',1.02], witch_crone:['caster','armour giant flyer',0.91],
    witch_piper:['caster','foot',1.10], witch_choir:['caster','foot fast',1.11], witch_maestro:['caster','foot fast shooter',0.26],
  necromancer:['caster','foot',1.49],
    necro_lord:['caster','armour',0.80], necro_lich:['caster','armour shooter',0.92], necro_king:['caster','armour shooter foot',0.68],
    necro_souls:['caster','caster',1.11], necro_banshee:['caster','caster fast',0.59], necro_reaper:['caster','caster fast armour',0.83],
  snowman:['shooter','fast',1.15],
    snow_blizzard:['shooter','flyer',0.74], snow_avalanche:['shooter','flyer fast',0.59], snow_roller:['shooter','flyer fast foot',0.64],
    snow_slush:['shooter','giant',1.14], snow_icebound:['shooter','giant foot',1.04], snow_permafrost:['shooter','giant foot armour',0.99],
  shielder:['armour','shooter',2.90],
    shield_pavise:['armour','caster',2.64], shield_mirror:['armour','caster shooter',2.06], shield_aegis:['armour','caster shooter fast',1.74],
    shield_basher:['armour','fast',1.67], shield_spiked:['armour','fast foot',1.06], shield_ram:['armour','fast foot armour',0.92],
  cub:['fast','caster',2.49],
    cub_lioness:['fast','shooter',1.37], lion:['fast','shooter foot',0.51], lion_nemean:['fast','shooter foot armour',0.37],
    cub_tiger:['fast','giant',1.41], cub_sabre:['fast','giant armour',0.64], cub_manticore:['fast','giant armour flyer',0.49],
  imp:['fast','foot',2.61],
    imp_cinder:['fast','flyer',1.46], imp_hellion:['fast','flyer foot',1.51], imp_fiend:['fast','flyer foot giant',0.54],
    imp_gremlin:['fast','fast',2.42], imp_trick:['fast','fast shooter',1.63], imp_devil:['fast','fast shooter caster',1.01],
  boar:['fast','caster',1.08],
    rhino:['giant','shooter',0.42], rhino_woolly:['giant','shooter caster',0.16], rhino_mammoth:['giant','shooter caster fast',0.10],
    boar_warthog:['fast','foot',1.10], boar_warpig:['armour','foot fast',0.84], boar_razorback:['armour','foot fast caster',0.56],
  mummy:['foot','caster',1.89],
    mummy_accursed:['foot','foot',0.69], mummy_scarab:['foot','foot caster',0.43], mummy_pharaoh:['foot','foot caster shooter',0.39],
    mummy_embalmed:['armour','shooter',1.52], mummy_heartless:['armour','shooter giant',0.99], mummy_tomb:['armour','shooter giant caster',0.41],
  valkyrie:['flyer','giant',0.50],
    valk_maiden:['flyer','caster',0.40], valk_chooser:['flyer','caster giant',0.26], valk_queen:['flyer','caster giant fast',0.14],
    valk_diver:['flyer','foot',0.44], valk_reaver:['flyer','foot fast',0.27], valk_sun:['flyer','foot fast shooter',0.19],
  zombie:['foot','foot',2.63],
    zombie_ghoul:['foot','shooter',1.79], zombie_plague:['foot','shooter caster',1.97], zombie_zero:['foot','shooter caster fast',1.08],
    zombie_bloat:['foot','fast',1.73], zombie_abom:['giant','fast flyer',0.45], zombie_heap:['giant','fast flyer caster',0.18],
  vampire:['fast','giant',1.69],
    vamp_wing:['flyer','caster',0.87], vamp_mist:['flyer','caster flyer',0.34], vamp_terror:['flyer','caster flyer shooter',0.26],
    vamp_drinker:['fast','armour',0.89], vamp_count:['fast','armour giant',0.65], vamp_lord:['fast','armour giant foot',0.43],
  ghost:['flyer','caster',2.04],
    ghost_possessor:['flyer','giant',0.67], ghost_puppet:['flyer','giant armour',0.42], ghost_thief:['flyer','giant armour caster',0.30],
    ghost_wraith:['flyer','foot',1.22], ghost_spectre:['flyer','foot shooter',0.68], ghost_dread:['flyer','foot shooter flyer',0.29],
  slime:['foot','fast',2.25],
    slime_ooze:['foot','foot',1.72], slime_engulf:['giant','foot fast',0.31], slime_mother:['giant','foot fast flyer',0.08],
    slime_acid:['foot','armour',1.35], slime_tar:['foot','armour flyer',1.09], slime_pitch:['foot','armour flyer fast',0.63],
  minotaur:['giant','fast',0.54],
    mino_bull:['giant','armour',0.40], mino_gorer:['giant','armour giant',0.24], mino_brazen:['giant','armour giant foot',0.15],
    mino_keeper:['giant','flyer',0.49], mino_axe:['giant','flyer foot',0.38], mino_lord:['giant','flyer foot caster',0.23],
  dryad:['caster','flyer',1.36],
    dryad_briar:['caster','fast',0.57], dryad_grove:['caster','fast flyer',0.31], dryad_treant:['giant','fast flyer armour',0.19],
    dryad_blossom:['caster','giant',0.86], dryad_spore:['caster','giant shooter',0.39], dryad_may:['caster','giant shooter caster',0.21],
  alchemist:['shooter','foot',3.00],
    alch_firebrand:['shooter','flyer',1.79], alch_napalm:['shooter','flyer foot',2.01], alch_firestorm:['shooter','flyer foot fast',1.66],
    alch_acid:['shooter','armour',2.29], alch_gas:['shooter','armour caster',2.11], alch_doctor:['shooter','armour caster giant',1.81],
};
// In the journey one fighter is the hero, and learns to beat more kinds than
// their form alone does. No one else in a match is ever of the hero's family.
let hero=null;
const all=Object.keys(table), kind=id=>table[id][0], own=id=>{ const l=table[id][1].split(' '); return law.few?l.slice(0,1):l; };
const prey=id=>hero&&family(id)===hero.family?[...new Set([...own(id),...hero.learned])]:own(id);
const beats=(a,b)=>prey(a).includes(kind(b));
const family=id=>FO.units[id].tree.base, step=id=>FO.units[id].tree.tier||0;
const families={}; for (const id of all) (families[family(id)]??=[]).push(id);
// More rows for the table, from a mode that has more fighters.
const add=rows=>{ for (const id in rows) { table[id]=rows[id]; all.push(id); (families[family(id)]??=[]).push(id); } };
// What they can become next: the start of every path, or the end of theirs.
const paths=id=>families[family(id)].filter(x=>step(x)===step(id)+1 && (!step(id) || FO.units[x].tree.branch===FO.units[id].tree.branch));
// Or, where paths are open, any of their forms with one more star.
const next=id=>families[family(id)].filter(x=>step(x)===step(id)+1);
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
  const r=rand(), three=Math.min(.35,.09*(n-4)), two=Math.max(0,three)+Math.min(.5,.12*(n-3)), one=Math.max(0,two)+Math.min(.6,.15*n);
  return r<three?3:r<two?2:r<one?1:0;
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
  const free=new Set(shuffle(Object.keys(families),rand)); for (const id of [...kept,who.id]) free.delete(family(id));
  const add=(to,id,most)=>{ if (id && to.length<most && free.delete(family(id))) to.push(id); };
  const back=released.slice(0,2).map(family);
  // Later captains bring veterans of their own.
  for (const like of taste?[taste,null]:[null]) for (const f of [...free]) if (!back.includes(f)) add(foe,form(f,Math.min(3,grown(n,rand)+(n>3)),rand,like),who.signed);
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
function ahead(pool,own,other,style,size=SQUAD) {
  return most(pool,id=>{
    const m={size,mine:[...own,id],foe:other.slice(),pool:pool.filter(x=>x!==id)};
    m.turn=m.pool.length?(m.foe.length<size?'foe':'mine'):null;
    while (m.turn) take(m,m.turn==='foe'?pick(style,m.pool,m.foe,m.mine):answer(m.pool,m.mine,m.foe));
    return edge(m.mine,m.foe);
  });
}
function pick(style,pool,own,other,theirs,size) {
  if (style==='ahead') return ahead(pool,own,other,theirs||'answer',size);
  if (kinds[style]) { const like=pool.filter(id=>kind(id)===style); if (like.length) return answer(like,own,other); }
  return answer(pool,own,other);
}
function take(m,id) {
  const side=m[m.turn], size=m.size||SQUAD;
  if (side.length>=size || !m.pool.includes(id)) return false;
  side.push(id); m.pool=m.pool.filter(x=>x!==id);
  const next=m.turn==='mine'?'foe':'mine';
  if (!m.pool.length) m.turn=null;
  else if (m[next].length<size) m.turn=next;
  return true;
}
// Everyone who stays takes a step along a path, and costs one for every step
// they will then have taken. Those at the end of theirs stay as they are, at the
// same price. There is more to spend after every match.
const SEATS=4, cost=id=>Math.min(3,1+step(id)), budget=won=>Math.min(8,3+won);
// Front ranks nearest the middle, five to a row, as the usual enemy stands.
// Their captain is in the middle of the second, and `aides` stand beside them.
function ranks(squad,lead,aides=[]) {
  const o=squad.slice().sort((a,b)=>!!FO.units[a].attack.range-!!FO.units[b].attack.range), out=[];
  if (lead) o.splice(6,0,lead.id,...aides.map(a=>a.id));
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
// What someone has to lose in a fight, before a hero's might.
const health=id=>FO.units[id].hp*table[id][2]*(1+law.step*step(id))*law.hp;
// At the start of a fight, on both sides alike.
function rally(units,{captain:lead,aides=[],even,hero:first}={}) {
  const leaders=[lead,...aides].filter(Boolean);
  for (const u of units) {
    const boss=u.team===0 && leaders.find(c=>c.id===u.def.id), row=boss?null:table[u.def.id];
    if (!row && !boss) continue;
    u.fit=row?row[2]*(1+(even?0:law.step*step(u.def.id))):boss.might;
    const chosen=first && u.team===1 && u.def.id===first.id;
    if (chosen) { u.fit*=first.might; u.size=first.size||1; }
    u.hp=u.maxHp=chosen&&first.hp||Math.max(1,Math.round(u.maxHp*u.fit*(even?1:law.hp)));
    if (row) { u.kin=row[0]; u.prey=u.team===1?prey(u.def.id):own(u.def.id); }
  }
}
const damage=FO.damage, pull=FO.preyPull;
FO.damage=function (t,amount,src,o) {
  if (src?.fit && src!==t) amount*=src.fit*(src.prey?.includes(t.kin)?law.beat:1)*(t.prey?.includes(src.kin)?law.take:1);
  return damage.call(this,t,amount,src,o);
};
FO.preyPull=(u,o)=>pull(u,o)+(u.prey?.includes(o.kin)?law.pull:0);
const leads=id=>FO.units[id].ai==='fighter' && FO.units[id].attack.dmg>0;
FO.draftRules={add,hurt:damage,next,get hero(){return hero;},set hero(h){hero=h;},form,grown,most,SQUAD,law,SEATS,cost,budget,kinds,table,all,families,family,step,paths,kind,prey,beats,edge,captain,captains,match,answer,pick,take,ranks,crew,health,rally,leads,dice,shuffle};
})(typeof window==='undefined'?global.FO:window.FO);
