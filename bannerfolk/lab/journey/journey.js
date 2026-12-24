// The rough journey's rules. A run is a row of chapters. Every chapter is a land
// with fighters of its own: three drafts against somebody the boss sent, a quick
// stop between them, and the boss. The band walks on from one to the next. No
// page, so the lab can run it. The draft itself is lab/draft/rules.js.
(function (FO) {
'use strict';
const R=FO.draftRules, G=FO.signs, {dice,shuffle,family,families,kind,step,next,most}=R;
const env=typeof process!=='undefined'&&process.env||{}, set=(k,d)=>env[k]?JSON.parse(env[k]):d;
// What there is in a chapter, and how many of them there are so far. The third,
// with Vale at the end, only needs its fighters, places and numbers below.
const PLAN=['draft','stop','draft','stop','draft','boss'], PER=PLAN.length, CHAPTERS=set('CHAPTERS',2), LAST=CHAPTERS*PER;
const chapter=n=>Math.ceil(n/PER), part=n=>(n-1)%PER, type=n=>PLAN[part(n)], battle=n=>(chapter(n)-1)*3+(part(n)>>1);
// How many fight on each side, how many the other side brings along, and how many
// can stay with the hero afterwards. One of those can evolve.
const SIZE=set('SIZE',[5,0,6,0,7,7,8,0,9,0,9,9]), SIGNED=set('SIGNED',[0,0,2,0,3,0,3,0,4,0,4,0]), SEATS=set('SEATS',[2,0,3,0,4,5,5,0,5,0,6,6]), EVOLVE=set('EVOLVE',1);
// Nobody has more stars than the chapter they are in, and one more once its boss
// is beaten. This is how many of those you meet are that far already.
const UP=set('UP',[0,0,.35,.5,.6,1,.2,.35,.45,.6,.7,1]), cap=n=>Math.min(3,chapter(n)+(type(n)==='boss'?1:0));
// The hero evolves once in every chapter, after its second draft.
const evolves=n=>part(n)===2;
// The hero is a little stronger than others, and more so for every kind they
// have learned to beat.
const BASE=set('BASE',1.5), MIGHT=set('MIGHT',.1), SIZEUP=.05, HARDY=set('HARDY',1.06);
// What those the boss sent fight with, by draft. Whoever beats you joins the boss.
const GROW=set('GROW',[.12,.5,.85,1.5,2.6,4]), AIDE=set('AIDE',.3);
// How much harder the boss's people are to put down, by chapter, and how much of
// what your strongest marks gained in a battle stays.
const HARD=set('HARD',[1.5,6,8]), KEEP=set('KEEP',.25), PRIZE=set('PRIZE',8);

const lieutenants=[
  {name:'Rook',id:'viking_frost',at:1,style:'armour',might:1.1,tell:'Picks armour'},
  {name:'Tusk',id:'mino_lord',at:1,style:'fast',might:.25,tell:'Picks runners'},
  {name:'Gorm',id:'troll_flood',at:1,style:'foot',might:.35,tell:'Picks foot soldiers'},
  {name:'Sable',id:'archer_deadeye',at:1,style:'shooter',might:.5,tell:'Picks shooters'},
  {name:'Brack',id:'knight_warden',at:2,style:'giant',might:1,tell:'Picks giants'},
  {name:'Kestra',id:'valk_queen',at:2,style:'flyer',might:.18,tell:'Picks flyers'},
  {name:'Morrow',id:'mummy_tomb',at:2,style:'caster',might:.4,tell:'Picks casters'},
  {name:'Garm',id:'wolf_moonmad',at:2,style:'fast',might:.5,tell:'Picks runners'},
];
// The bosses there can be at the end of every chapter. `might` is for what they
// deal and `body` for their health on top of it.
const bosses=[
  {name:'The Ogre',id:'ogre_stomper',at:1,might:set('OGRE',[.15,2.5]),does:'Stomps every few seconds, and everyone near him falls over.'},
  {name:'Medusa',id:'medusa_gazer',at:1,might:set('MEDUSA',[.12,2]),does:'Turns one of yours to stone every few seconds.'},
  {name:'The Hydra',id:'hydra_great',at:2,might:set('HYDRA',[.7,3.5]),does:'Loses a head, grows two.'},
  {name:'The Dragon',id:'drg_comet',at:2,might:set('DRAGON',[.35,3]),does:'Flies, burns the ground, and dives onto crowds.'},
  {name:'Vale',id:'necro_king',at:3,might:[1,1],does:'Raises the dead to fight for him.'},
].map(b=>({...b,might:b.might[0],body:b.might[1],style:'answer',tell:'Picks who you need'}));

// Who lives in every land. A chapter has some of the last one's too.
const folk=[
  'peasant pikeman knight shielder viking archer ninja wizard witch alchemist bomber boar cub harpy troll goblin snake tadpole lizard hedgehog skunk monkey valkyrie',
  'golem ogre minotaur valkyrie snowman imp slime werewolf cerberus babydragon hydraling medusa catapult dryad ghost',
  'zombie mummy necromancer vampire',
].map(l=>l.split(' '));
const LOCAL=[19,15,4], OLD=[0,9,15];
// Two places for every draft. The first ones to turn up there are its own.
const places=[
  {id:'mill',at:1,part:0,land:3,name:'The Burning Mill',folk:'peasant pikeman goblin archer bomber'},
  {id:'show',at:1,part:0,land:3,name:'The Broken Cages',folk:'cub boar monkey harpy snake'},
  {id:'gaol',at:1,part:2,land:0,name:'Harrow Gaol',folk:'ninja troll witch alchemist goblin'},
  {id:'fair',at:1,part:2,land:0,name:'The Harvest Fair',folk:'peasant viking knight wizard skunk'},
  {id:'caravan',at:1,part:4,land:1,name:'The Buried Caravan',folk:'shielder archer alchemist lizard snake'},
  {id:'fort',at:1,part:4,land:1,name:'The Last Garrison',folk:'knight shielder pikeman bomber valkyrie'},
  {id:'hall',at:2,part:0,land:2,name:'The High Hall',folk:'valkyrie snowman golem ogre viking'},
  {id:'stones',at:2,part:0,land:2,name:'The Standing Stones',folk:'golem dryad ghost minotaur medusa'},
  {id:'quarry',at:2,part:2,land:4,name:'The Quarry',folk:'catapult golem ogre hydraling cerberus'},
  {id:'lanterns',at:2,part:2,land:4,name:'Witchlight',folk:'dryad slime ghost witch imp'},
  {id:'graves',at:2,part:4,land:5,name:'The Drowned Graves',folk:'slime hydraling werewolf ghost tadpole'},
  {id:'crater',at:2,part:4,land:5,name:'The Crater',folk:'babydragon imp cerberus medusa golem'},
  {id:'den',at:1,part:5,land:1,name:'The Den',folk:''},
  {id:'peak',at:2,part:5,land:5,name:'The Peak',folk:''},
  // Quick stops can be anywhere, in the land the road is in.
  {id:'inn',stop:'recruit',name:'The Inn',folk:''},
  {id:'yard',stop:'train',name:'The Training Yard',folk:''},
  {id:'shrine',stop:'shrine',name:'The Shrine',folk:''},
];
const place=id=>places.find(p=>p.id===id), who=name=>lieutenants.find(l=>l.name===name)||bosses.find(b=>b.name===name);
const landAt=n=>places.find(p=>p.at===chapter(n)&&p.part===(part(n)&~1)).land;

// What the bosses of a run are like: their own trick, a mark that does not work
// on their side (never more than two in a run), and the kinds who hardly hurt it. Known from the start. For every
// run won, the last one has something more.
const KINDS=set('KINDS',[1,2,2]);
function meet(seed,wins) {
  const rand=dice(seed^0x2c1b), signs=shuffle(Object.keys(G.signs),rand), kinds=shuffle(Object.keys(R.kinds),rand), all=[];
  for (let c=1;c<=CHAPTERS;c++) all.push({name:shuffle(bosses.filter(b=>b.at===c),rand)[0].name,signs:c<3?signs.splice(0,1):all[Math.floor(rand()*2)].signs.slice(),kinds:kinds.splice(0,KINDS[c-1]),tricks:[]});
  const last=all[CHAPTERS-1];
  for (const more of shuffle(['rise','rage','hunt','barbs','kind'],rand).slice(0,wins)) if (more==='kind') last.kinds.push(kinds.pop()); else last.tricks.push(more);
  return all;
}
const boss=(g,n=g.n)=>g.bosses[chapter(n)-1];
// Your banner comes first: three marks that every boss can be hurt with. Then your
// hero, from three who are each a different kind of fighter.
const banners=g=>shuffle(Object.keys(G.signs).filter(s=>!g.bosses.some(b=>b.signs.includes(s))),dice(g.seed^0x51f1)).slice(0,3);
const HEROES='knight viking archer wizard ninja valkyrie witch pikeman shielder alchemist'.split(' ');
const NAMES='Ada Bram Cato Dara Edda Finn Greta Hale Ines Joss Kit Lark Maren Nell Otto Pell Runa Saga Tam Una Wren Yara'.split(' ');
function heroes(seed) {
  const rand=dice(seed^0x7e40), kinds=new Set(), names=shuffle(NAMES,rand);
  return shuffle(HEROES,rand).filter(id=>!kinds.has(kind(id))&&kinds.add(kind(id))).slice(0,3).map((id,i)=>({id,name:names[i]}));
}
// game: seed, n (which stop of the road, from 1), bosses, sign (your banner's),
// hero, band (everyone else who is with you), has (what everyone with you has
// learned, by family), raised (who this chapter's boss has, and from where), grown
// (how strong your marks are), seats (how many more can stay), friends (who you let
// go), log (every stop so far: where, against whom, won or not).
const begin=(seed,wins=0)=>({seed,wins,bosses:meet(seed,wins),grown:{},n:1,sign:null,hero:null,band:[],has:{},raised:[],friends:[],seats:0,log:[]});
function carry(g,sign) { g.sign=sign; }
function choose(g,{id,name}) {
  g.hero={id,name,family:family(id),learned:[],seen:[],body:R.health(id)};
  g.has={[g.hero.family]:[g.sign]}; R.hero=g.hero; fit(g);
}
const fit=g=>{ const h=g.hero, n=h.learned.length, might=BASE+MIGHT*n; Object.assign(h,{might,size:1+SIZEUP*n,hp:Math.round(h.body*might)}); };
const mix=(g,salt)=>dice(g.seed^Math.imul(g.n,0x5bd1e995)^salt), salt=s=>s.length*977+s.charCodeAt(0)*31+s.charCodeAt(1);
// Those the boss of this chapter sent who beat you.
const missed=g=>g.log.filter(x=>x.type==='draft'&&!x.won&&chapter(x.n)===chapter(g.n)).map(x=>who(x.who));
// Everyone who can turn up in a chapter of this run.
function local(g,c=chapter(g.n)) {
  const rand=dice(g.seed^Math.imul(c,0x1f35)), not=family(who(g.bosses[c-1].name).id), before=folk.slice(0,c-1).flat();
  const own=shuffle(folk[c-1],rand).filter(f=>f!==not).slice(0,LOCAL[c-1]);
  return [...new Set([...own,...shuffle(before.filter(f=>!own.includes(f)),rand).slice(0,OLD[c-1])])];
}

// What the hero can learn at the two places of a draft: something from two of
// the forms they could take when they next evolve. Of what they have seen by
// then, they become one, and keep what they learned from the others.
function lessons(g,n=g.n) {
  const star=Math.min(3,chapter(n)+(part(n)===4?1:0)), turn=star>1||part(n)>3?(part(n)/2+1)%3:part(n)/2;
  const all=shuffle(families[g.hero.family].filter(id=>step(id)===star),dice(g.seed^Math.imul(star,0x2f0b)));
  return [all[2*turn%all.length],all[(2*turn+1)%all.length]];
}
// Where the road goes next: two places, or the boss's.
function fork(g) {
  if (type(g.n)==='boss') return [visit(g,places.find(p=>p.at===chapter(g.n)&&p.part===5).id,boss(g).name)];
  if (type(g.n)==='stop') return shuffle(['recruit','train','shrine'],mix(g,0x3f)).filter(t=>t!=='train'||g.band.some(id=>can(g,id).length)).slice(0,2).map(t=>stop(g,t));
  const met=new Set(g.log.map(x=>x.who)), two=shuffle(lieutenants.filter(l=>l.at===chapter(g.n)&&!met.has(l.name)),mix(g,0x3f)).slice(0,2), taught=lessons(g);
  return places.filter(p=>p.at===chapter(g.n)&&p.part===part(g.n)).map((p,i)=>visit(g,p.id,two[i].name,taught[i]));
}
// One form of a family: as far along as people are here, and one star further if
// they are lucky. Of that kind, if there is one.
function form(name,g,rand,like,more=0) {
  const at=Math.min(cap(g.n),chapter(g.n)-1+(rand()<UP[g.n-1]+more?1:0)), all=shuffle(families[name],rand).filter(id=>step(id)===at);
  return like?all.find(id=>kind(id)===like):all[0];
}
// Everyone who will be at a place, for this hero and this band.
function visit(g,at,name,teaches) {
  const p=place(at), l=who(name), n=g.n, last=type(n)==='boss', size=SIZE[n-1], rand=mix(g,salt(at)), taste=R.kinds[l.style]&&l.style, grow=GROW[battle(n)]||1;
  const mine=[g.hero.id,...g.band], aides=last?missed(g).map(a=>({...a,might:a.might*GROW[battle(n)-1]*AIDE})):[], foe=[], pool=[], from={}, has={};
  for (const id of mine) has[family(id)]=g.has[family(id)]||[];
  const free=new Set(shuffle(local(g),rand)), rest=()=>shuffle(folk.slice(0,chapter(n)).flat().filter(f=>!here.has(f)&&f!==family(who(boss(g).name).id)),rand), here=new Set(free);
  const taken=new Set([...mine,l.id,...aides.map(a=>a.id),...g.raised.map(x=>x.id)].map(family));
  for (const f of taken) free.delete(f);
  const some=p.folk.split(' '), names=()=>[...free].sort((a,b)=>some.includes(b)-some.includes(a));
  const add=(to,id,most)=>to.length<most && id && !taken.has(family(id)) && taken.add(family(id)) && (free.delete(family(id)),to.push(id));
  if (last) for (const x of g.raised.slice(0,size)) { foe.push(x.id); from[x.id]=x.from; has[family(x.id)]=x.has; }
  else for (const like of [taste,null]) for (const f of names()) if (foe.length<SIGNED[n-1]) add(foe,form(f,g,rand,like,.25),SIGNED[n-1]);
  const full=2*size-mine.length-foe.length;
  // Friends come to the boss as you last knew them.
  if (last) for (const x of [...g.friends].reverse()) if (!taken.has(family(x.id)) && pool.length<full-1) { add(pool,x.id,full); from[x.id]=x.from; has[family(x.id)]=x.has; }
  // Plenty of the kind the other side is after, then a bit of everything.
  if (taste) for (const f of names()) {
    const id=form(f,g,rand,taste);
    if (id && [...foe,...pool].filter(x=>kind(x)===taste).length<Math.ceil(size*.6)) add(pool,id,full);
  }
  for (const k of shuffle(Object.keys(R.kinds),rand)) if (!pool.some(id=>kind(id)===k)) for (const f of names()) { const id=form(f,g,rand,k); if (id) { add(pool,id,full); break; } }
  for (const f of names()) add(pool,form(f,g,rand),full);
  for (const f of rest()) add(pool,form(f,g,rand),full);
  const m={n,type:type(n),place:at,size,last,captain:{...l,might:l.might*(last?1:grow)},aides,mine,foe,pool:shuffle(pool,rand),from,has,turn:last||battle(n)%2===0?'mine':'foe'};
  if (last) m.hard=HARD[chapter(n)-1];
  if (teaches) m.teaches=teaches;
  return about(g,m);
}
const about=(g,m)=>Object.assign(m,{hero:g.hero,vale:boss(g),grown:g.grown});
// A quick stop. To recruit is to pick one of three and win a small battle with
// them. In the yard one fighter evolves. At a shrine the hero learns one mark.
function stop(g,t) {
  const n=g.n, rand=mix(g,salt(t)), mine=[g.hero.id,...g.band], has={}, m={n,type:t,place:places.find(p=>p.stop===t).id,mine,foe:[],pool:[],aides:[],from:{},has,turn:null};
  for (const id of mine) has[family(id)]=g.has[family(id)]||[];
  if (t==='shrine') {
    const l=g.has[g.hero.family], all=Object.keys(G.signs).filter(x=>!boss(g).signs.includes(x) && l.filter(y=>y===x).length<2);
    m.teaches=shuffle(all,rand)[0];
  }
  if (t==='recruit') {
    const taken=new Set(mine.map(family)), names=shuffle(local(g).filter(f=>!taken.has(f)),rand), size=mine.length+1;
    for (const f of names) { const id=form(f,g,rand,null,.2); if (m.pool.length<3) { if (!m.pool.some(x=>kind(x)===kind(id))) { m.pool.push(id); taken.add(f); } } }
    for (const f of names) if (!taken.has(f) && m.foe.length<size) m.foe.push(form(f,g,rand,null,.2));
    Object.assign(m,{size,turn:'mine'});
  }
  return about(g,m);
}
// Take somebody. At a recruiting stop the other two go home.
function take(m,id) { if (!R.take(m,id)) return false; if (m.type==='recruit') { m.pool=[]; m.turn=null; } return true; }
// The book of who has learned what goes with whichever match is being looked at.
const open=m=>{ G.book=m?.has; G.grown=m?.grown; G.vale=m?.vale; R.hero=m?.hero||null; return m; };
const has=(m,id)=>m.has[family(id)]||G.lines[id]||[];
// Whoever would have done the most for you: who they beat, less who beats them,
// and what they add to your signs.
const NEED=set('NEED',.5);
const versus=(m,id)=>m.foe.reduce((n,x)=>n+(R.beats(id,x)&&!(m.last&&G.tough(kind(id)))?1:0)-(R.beats(x,id)?1:0),0);
// The boss takes them.
function pick(m) {
  if (!m.last) return R.pick(m.captain.style,m.pool,m.foe,m.mine,m.captain.style,m.size);
  open(m); const now=G.engine(m.mine,true);
  return most(m.pool,id=>G.engine([...m.mine,id],true)-now+.3*step(id)+NEED*versus(m,id));
}
// Up one star, to any form they could take.
function raise(x,rand,top) {
  const l=step(x.id)<top?next(x.id):[]; if (!l.length) return {...x};
  const id=l[Math.floor(rand()*l.length)];
  return {...x,id,has:[...x.has,G.lesson[id]]};
}
// After a battle. The marks you set off the most stay stronger. The best fighter
// you passed up joins the boss, and so does whoever beat you, and everyone the
// boss has evolves with the road. What the hero learns is up to you: see learn.
function after(g,m,won,kos,bursts={}) {
  const from=place(m.place).name, rand=mix(g,0x91), best=Object.keys(bursts).sort((a,b)=>bursts[b]-bursts[a]||(b===g.sign)-(a===g.sign))[0];
  const gain=best?Math.ceil(bursts[best]*KEEP):0;
  g.grown={...g.grown}; if (gain) g.grown[best]=(g.grown[best]||0)+gain;
  g.log.push({n:g.n,type:m.type,place:m.place,who:m.captain?.name,won,...(gain?{grew:[best,gain]}:{})});
  if (m.type==='recruit') {
    const id=m.mine.at(-1), x={id,from,has:has(m,id)};
    if (won) { g.band.push(id); g.has[family(id)]=x.has; g.friends=g.friends.filter(f=>family(f.id)!==family(id)); } else g.friends.push(x);
    return [];
  }
  if (m.last) { if (won) g.raised=[]; return []; }
  const kills=m.foe.filter(id=>R.table[id]).sort((a,b)=>(kos['their '+b]||0)-(kos['their '+a]||0)||step(b)-step(a)||R.edge([b],m.mine)-R.edge([a],m.mine));
  const taken=kills.slice(0,1).map(id=>({id,from,has:has(m,id),kos:kos['their '+id]||0}));
  g.raised=[...g.raised,...taken].map(x=>raise(x,rand,chapter(g.n)));
  g.hero.seen=[...new Set([...g.hero.seen,m.teaches])]; g.hero.body*=HARDY; fit(g);
  return taken;
}
// What the hero takes from a draft: the mark this place teaches, or, if they won,
// to beat the kind the other side was after.
const offers=(g,m,won)=>won&&!R.prey(g.hero.id).includes(m.captain.style)?['mark','kind']:['mark'];
function learn(g,m,what) {
  const h=g.hero;
  if (what==='kind') h.learned.push(m.captain.style); else g.has[h.family]=[...g.has[h.family],m.type==='shrine'?m.teaches:G.lesson[m.teaches]];
  fit(g);
}
// What there is to take from a beaten boss.
const prizes=g=>['seat','marks','stars'];
function prize(g,what) {
  if (what==='seat') g.seats++;
  if (what==='marks') { const s=top(g); g.grown={...g.grown,[s]:(g.grown[s]||0)+PRIZE}; }
  g.stars=what==='stars'?2:0;
}
const top=g=>Object.keys(g.grown).sort((a,b)=>g.grown[b]-g.grown[a])[0]||g.sign;
// How many can stay, and how many of those can evolve tonight. Nobody has to go
// at a quick stop.
const room=g=>type(g.n)==='stop'?{seats:g.band.length,evolve:1}:{seats:SEATS[g.n-1]+g.seats,evolve:EVOLVE+(type(g.n)==='boss'&&g.stars||0)};
// What someone can become tonight. The hero, once in a chapter, one of the forms
// they have seen.
const can=(g,id)=>family(id)===g.hero.family?evolves(g.n)?g.hero.seen:[]:step(id)<cap(g.n)?next(id):[];
// On to the next stop: what the hero becomes, and who stays: [who, what they are now].
function leave(g,m,hero,stay) {
  const kept=new Set(stay.map(([id])=>family(id))), from=place(m.place).name, h=g.hero;
  g.friends=g.friends.filter(x=>!kept.has(family(x.id)) && !m.mine.some(id=>family(id)===family(x.id)));
  for (const id of m.mine) if (family(id)!==h.family && !kept.has(family(id))) g.friends.push({id,from,has:has(m,id)});
  // Some forms trade health for a stronger trick. A hero never loses any.
  if (hero!==h.id) { h.body=Math.max(h.body*1.1,R.health(hero)); h.id=hero; h.seen=[]; }
  const line=g.has[h.family]; g.has={[h.family]:line};
  for (const [id,to] of stay) g.has[family(id)]=to===id?has(m,id):[...has(m,id),G.lesson[to]];
  g.band=stay.map(([,to])=>to); g.stars=0; g.n++; fit(g);
}
// On without a camp, from a stop where everybody stays.
const onward=g=>{ g.n++; fit(g); };
FO.journeyRules={PLAN,PER,CHAPTERS,LAST,SIZE,PRIZE,chapter,part,type,cap,evolves,places,place,landAt,lieutenants,bosses,who,boss,local,banners,heroes,begin,carry,choose,lessons,fork,take,open,has,versus,pick,after,offers,learn,prizes,prize,top,room,can,leave,onward,missed};
})(typeof window==='undefined'?global.FO:window.FO);
