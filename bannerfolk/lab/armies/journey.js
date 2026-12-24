// The journey with full-strength groups (rules.js). A run is two chapters. Each is
// three drafts against somebody the boss sent, a quick stop between them, and the
// boss. Groups get bigger along the way, on both sides, and what you win adds to all
// groups of one kind, so an army built around a kind outgrows the others. No page,
// so the lab can run it. Its places and people are those of lab/journey/journey.js.
(function (FO) {
'use strict';
const R=FO.draftRules, {dice,shuffle,family,families,kind,step,next,most}=R;
const env=typeof process!=='undefined'&&process.env||{}, set=(k,d)=>env[k]?JSON.parse(env[k]):d;
// What there is in a chapter, and how many of them there are so far. The third,
// with Vale at the end, only needs its fighters, places and numbers below.
const PLAN=['draft','stop','draft','stop','draft','boss'], PER=PLAN.length, CHAPTERS=set('CHAPTERS',2), LAST=CHAPTERS*PER;
const chapter=n=>Math.ceil(n/PER), part=n=>(n-1)%PER, type=n=>PLAN[part(n)], battle=n=>(chapter(n)-1)*3+(part(n)>>1);
// How many groups fight on each side (the hero is one), how big groups are, how
// many the other side brings along, and how many can stay with the hero
// afterwards. One of those can evolve.
const SIZE=set('SIZE',[5,0,6,0,7,7,7,0,8,0,8,8]), BIG=set('BIG',[1,1,1,1,1.5,1.5,2,2,2,2,2,2]), SIGNED=set('SIGNED',[0,0,1,0,2,0,2,0,3,0,3,0]), SEATS=set('SEATS',[2,0,3,0,4,4,4,0,5,0,5,5]), EVOLVE=set('EVOLVE',1);
// Nobody has more stars than the chapter they are in, and one more once its boss
// is beaten. This is how many of those you meet are that far already.
const UP=set('UP',[0,0,.35,.5,.6,1,.2,.35,.45,.6,.7,1]), cap=n=>Math.min(3,chapter(n)+(type(n)==='boss'?1:0));
// The hero evolves once in every chapter, after its second draft.
const evolves=n=>part(n)===2;
// A leader is one fighter worth this many groups: the hero, whoever the boss
// sent (one share for every battle), those who beat you when they stand with the
// boss, and the bosses. The hero gets a fifth stronger every time they grow.
const HERO=set('HERO',1.5), HERO_UP=set('HERO_UP',.2), RIVAL=set('RIVAL',[.3,.7,1,1,1.2,1.5]), AIDE=set('AIDE',.6), BOSS=set('BOSS',{ogre_stomper:2,medusa_gazer:2,hydra_great:2.2,drg_comet:2.2,necro_king:2.5});
// How many more fighters the other side has in every group, compared with yours.
const GROW=set('GROW',[0,0,0,0,.2,.2,.4,.3,.6,.5,.8,.8]);
// What a reward adds to every group of a kind: half as many fighters again.
const MORE=set('MORE',.5), PRIZE=set('PRIZE',.5);

const lieutenants=[
  {name:'Rook',id:'viking_frost',at:1,style:'armour',tell:'Picks armour'},
  {name:'Tusk',id:'mino_lord',at:1,style:'fast',tell:'Picks runners'},
  {name:'Gorm',id:'troll_flood',at:1,style:'foot',tell:'Picks soldiers'},
  {name:'Sable',id:'archer_deadeye',at:1,style:'shooter',tell:'Picks shooters'},
  {name:'Brack',id:'knight_warden',at:2,style:'giant',tell:'Picks giants'},
  {name:'Kestra',id:'valk_queen',at:2,style:'flyer',tell:'Picks flyers'},
  {name:'Morrow',id:'mummy_tomb',at:2,style:'caster',tell:'Picks casters'},
  {name:'Garm',id:'wolf_moonmad',at:2,style:'fast',tell:'Picks runners'},
];
// The bosses there can be at the end of every chapter. What they do is what they
// do in the game.
const bosses=[
  {name:'The Ogre',id:'ogre_stomper',at:1,does:'Stomps every few seconds, and everyone near him falls over.'},
  {name:'Medusa',id:'medusa_gazer',at:1,does:'Turns one of yours to stone every few seconds.'},
  {name:'The Hydra',id:'hydra_great',at:2,does:'Loses a head, grows two.'},
  {name:'The Dragon',id:'drg_comet',at:2,does:'Flies, burns the ground, and dives onto crowds.'},
  {name:'Vale',id:'necro_king',at:3,does:'Raises the dead to fight for him.'},
].map(b=>({...b,style:'answer',tell:'Picks who you need'}));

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

// Which bosses a run has, known from the start. For every run won, the last one
// has something more.
function meet(seed,wins) {
  const rand=dice(seed^0x2c1b), all=[];
  for (let c=1;c<=CHAPTERS;c++) all.push({name:shuffle(bosses.filter(b=>b.at===c),rand)[0].name,tricks:[]});
  return all;
}
const boss=(g,n=g.n)=>g.bosses[chapter(n)-1];
// Your banner comes first, then your hero, from three who are each a different
// kind of fighter.
const BANNERS=['phoenix','storm','wolf','oak','raven'];
const banners=g=>shuffle(BANNERS,dice(g.seed^0x51f1)).slice(0,3);
const HEROES='knight viking archer wizard ninja valkyrie witch pikeman shielder alchemist'.split(' ');
const NAMES='Ada Bram Cato Dara Edda Finn Greta Hale Ines Joss Kit Lark Maren Nell Otto Pell Runa Saga Tam Una Wren Yara'.split(' ');
function heroes(seed) {
  const rand=dice(seed^0x7e40), kinds=new Set(), names=shuffle(NAMES,rand);
  return shuffle(HEROES,rand).filter(id=>!kinds.has(kind(id))&&kinds.add(kind(id))).slice(0,3).map((id,i)=>({id,name:names[i]}));
}
// game: seed, n (which stop of the road, from 1), bosses, sign (your banner),
// hero, band (the groups with you), more (what was added to those of a kind),
// raised (who this chapter's boss has, and from where), seats (how many more can
// stay), log (every stop so far: where, against whom, won or not).
const begin=(seed,wins=0)=>({seed,wins,bosses:meet(seed,wins),n:1,sign:null,hero:null,band:[],more:{},raised:[],friends:[],seats:0,log:[]});
function carry(g,sign) { g.sign=sign; }
function choose(g,{id,name}) { g.hero={id,name,family:family(id),ups:0}; R.hero=g.hero; fit(g); }
const big=(n=1)=>BIG[Math.min(n,LAST)-1];
// How many of them there are in a group, on your side with what you have added.
const more=(g,id)=>g.more[kind(id)]||0;
const many=(g,id,n=g.n)=>R.count(id,big(n),more(g,id)), theirs=(id,n)=>R.count(id,big(n),GROW[n-1]);
const lead=(id,groups,n)=>R.might(id,groups*big(n));
const fit=g=>{ const h=g.hero; h.might=lead(h.id,HERO*(1+HERO_UP)**h.ups*R.STAR[step(h.id)],g.n); h.size=1.5+.06*Math.min(5,h.ups); };
const mix=(g,salt)=>dice(g.seed^Math.imul(g.n,0x5bd1e995)^salt), salt=s=>s.length*977+s.charCodeAt(0)*31+s.charCodeAt(1);
// Those the boss of this chapter sent who beat you.
const missed=g=>g.log.filter(x=>x.type==='draft'&&!x.won&&chapter(x.n)===chapter(g.n)).map(x=>who(x.who));
// Everyone who can turn up in a chapter of this run.
function local(g,c=chapter(g.n)) {
  const rand=dice(g.seed^Math.imul(c,0x1f35)), not=family(who(g.bosses[c-1].name).id), before=folk.slice(0,c-1).flat();
  const own=shuffle(folk[c-1],rand).filter(f=>f!==not).slice(0,LOCAL[c-1]);
  return [...new Set([...own,...shuffle(before.filter(f=>!own.includes(f)),rand).slice(0,OLD[c-1])])];
}

// Where the road goes next: two places, or the boss's.
function fork(g) {
  if (type(g.n)==='boss') return [visit(g,places.find(p=>p.at===chapter(g.n)&&p.part===5).id,boss(g).name)];
  if (type(g.n)==='stop') return shuffle(['recruit','train','shrine'],mix(g,0x3f)).filter(t=>t!=='train'||g.band.some(id=>can(g,id).length)).slice(0,2).map(t=>stop(g,t));
  const met=new Set(g.log.map(x=>x.who)), two=shuffle(lieutenants.filter(l=>l.at===chapter(g.n)&&!met.has(l.name)),mix(g,0x3f)).slice(0,2);
  // What there is to win is not what the other side is after. At one of the two
  // places it is more of a kind you already have.
  const rand=mix(g,0x77), have=shuffle([...new Set(g.band.map(kind))],rand)[0], [a,b]=shuffle(Object.keys(R.kinds),rand).filter(k=>k!==have), gives=shuffle([have||b,a],rand);
  return places.filter(p=>p.at===chapter(g.n)&&p.part===part(g.n)).map((p,i)=>({...visit(g,p.id,two[i].name),gives:gives[i]}));
}
// One form of a family: as far along as people are here, and one star further if
// they are lucky, if a group is big enough for them. Of that kind, if there is one.
function form(name,g,rand,like,more=0) {
  const at=Math.min(cap(g.n),chapter(g.n)-1+(rand()<UP[g.n-1]+more?1:0)), all=shuffle(families[name],rand).filter(id=>step(id)<=at&&R.fits(id,big(g.n))&&(!like||kind(id)===like));
  return all.find(id=>step(id)===at)||all.find(id=>step(id)===at-1);
}
// Everyone who will be at a place, for this hero and this band.
function visit(g,at,name) {
  const p=place(at), l=who(name), n=g.n, last=type(n)==='boss', size=SIZE[n-1], rand=mix(g,salt(at)), taste=R.kinds[l.style]&&l.style;
  const strong=(x,groups)=>({...x,might:lead(x.id,groups,n),size:last&&x===l?1:1.3});
  const mine=[g.hero.id,...g.band], aides=last?missed(g).map(a=>strong(a,AIDE)):[], foe=[], pool=[], from={};
  const free=new Set(shuffle(local(g),rand)), rest=()=>shuffle(folk.slice(0,chapter(n)).flat().filter(f=>!here.has(f)&&f!==family(who(boss(g).name).id)),rand), here=new Set(free);
  const taken=new Set([...mine,l.id,...aides.map(a=>a.id),...g.raised.map(x=>x.id)].map(family));
  for (const f of taken) free.delete(f);
  const some=p.folk.split(' '), names=()=>[...free].sort((a,b)=>some.includes(b)-some.includes(a));
  const add=(to,id,most)=>to.length<most && id && !taken.has(family(id)) && taken.add(family(id)) && (free.delete(family(id)),to.push(id));
  if (last) for (const x of g.raised.slice(0,size)) { foe.push(x.id); from[x.id]=x.from; }
  else for (const like of [taste,null]) for (const f of names()) if (foe.length<SIGNED[n-1]) add(foe,form(f,g,rand,like,.25),SIGNED[n-1]);
  const full=2*size-mine.length-foe.length;
  // Friends come to the boss as you last knew them.
  if (last) for (const x of [...g.friends].reverse()) if (!taken.has(family(x.id)) && pool.length<full-1) { add(pool,x.id,full); from[x.id]=x.from; }
  // Plenty of the kind the other side is after, then a bit of everything.
  if (taste) for (const f of names()) {
    const id=form(f,g,rand,taste);
    if (id && [...foe,...pool].filter(x=>kind(x)===taste).length<Math.ceil(size*.6)) add(pool,id,full);
  }
  for (const k of shuffle(Object.keys(R.kinds),rand)) if (!pool.some(id=>kind(id)===k)) for (const f of names()) { const id=form(f,g,rand,k); if (id) { add(pool,id,full); break; } }
  for (const f of names()) add(pool,form(f,g,rand),full);
  for (const f of rest()) add(pool,form(f,g,rand),full);
  return about(g,{n,type:type(n),place:at,size,last,captain:strong(l,last?BOSS[l.id]:RIVAL[battle(n)]),aides,mine,foe,pool:shuffle(pool,rand),from,turn:last||battle(n)%2===0?'mine':'foe'});
}
const about=(g,m)=>Object.assign(m,{hero:g.hero,more:g.more});
// A quick stop. To recruit is to pick one of three and win a small battle with
// them. In the yard one group evolves. At a shrine one kind gets more fighters.
function stop(g,t) {
  const n=g.n, rand=mix(g,salt(t)), mine=[g.hero.id,...g.band], m={n,type:t,place:places.find(p=>p.stop===t).id,mine,foe:[],pool:[],aides:[],from:{},turn:null};
  if (t==='shrine') m.gives=shuffle(Object.keys(R.kinds),rand)[0];
  if (t==='recruit') {
    const taken=new Set(mine.map(family)), names=shuffle(local(g).filter(f=>!taken.has(f)),rand), size=mine.length+1;
    for (const f of names) { const id=form(f,g,rand,null,.2); if (m.pool.length<3) { if (id && !m.pool.some(x=>kind(x)===kind(id))) { m.pool.push(id); taken.add(f); } } }
    for (const f of names) if (!taken.has(f) && m.foe.length<size) { const id=form(f,g,rand,null,.2); if (id) m.foe.push(id); }
    Object.assign(m,{size,turn:'mine'});
  }
  return about(g,m);
}
// Take somebody. At a recruiting stop the other two go home.
function take(m,id) { if (!R.take(m,id)) return false; if (m.type==='recruit') { m.pool=[]; m.turn=null; } return true; }
// The Phoenix raises three of the fallen for every size.
const open=m=>{ R.hero=m?.hero||null; R.fallen=3*(m?.n?big(m.n):1); return m; };
// What a group is worth in the battle at hand, in basic groups.
const value=(id,n,more=0)=>R.worth(id,R.count(id,big(n),more),big(n));
// Those the boss sent take the best of the kind they like. The boss takes whoever
// would have done the most for you.
function pick(m) {
  const like=m.last?m.pool:m.pool.filter(id=>kind(id)===m.captain.style);
  return most(like.length?like:m.pool,id=>value(id,m.n,m.last?m.more[kind(id)]||0:0));
}
// Up one star, to any form they could take.
function raise(x,rand,top,n) {
  const l=step(x.id)<top?next(x.id).filter(id=>R.fits(id,big(n))):[]; if (!l.length) return {...x};
  return {...x,id:l[Math.floor(rand()*l.length)]};
}
// After a battle. The best group you passed up joins the boss, and so does whoever
// beat you, and everyone the boss has evolves with the road.
function after(g,m,won,kos) {
  const from=place(m.place).name, rand=mix(g,0x91);
  g.log.push({n:g.n,type:m.type,place:m.place,who:m.captain?.name,won});
  if (m.type==='recruit') {
    const id=m.mine.at(-1), x={id,from};
    if (won) { g.band.push(id); g.friends=g.friends.filter(f=>family(f.id)!==family(id)); } else g.friends.push(x);
    return [];
  }
  if (m.last) { if (won) g.raised=[]; return []; }
  const kills=m.foe.filter(id=>R.table[id]).sort((a,b)=>(kos['their '+b]||0)-(kos['their '+a]||0)||step(b)-step(a));
  const taken=kills.slice(0,1).map(id=>({id,from,kos:kos['their '+id]||0}));
  g.raised=[...g.raised,...taken].map(x=>raise(x,rand,chapter(g.n),g.n));
  return taken;
}
// What there is to win from a draft: more of the kind that place gives, or a
// stronger hero. A shrine has only the first.
const offers=(g,m,won)=>won?['more','hero']:[];
function learn(g,m,what) {
  if (what==='hero') g.hero.ups++; else if (what==='more') g.more={...g.more,[m.gives]:(g.more[m.gives]||0)+MORE};
  fit(g);
}
// What there is to take from a beaten boss.
const prizes=g=>['seat','more','stars'];
function prize(g,what,m) {
  if (what==='seat') g.seats++;
  if (what==='more') { const k=top(g,m); g.more={...g.more,[k]:(g.more[k]||0)+PRIZE}; }
  g.stars=what==='stars'?2:0;
}
// The kind most of your groups are.
const top=(g,m)=>{ const l=(m?m.mine.slice(1):g.band).map(kind); return most([...new Set(l)],k=>l.filter(x=>x===k).length+(g.more[k]||0)*.5)||'foot'; };
// How many can stay, and how many of those can evolve tonight. Nobody has to go
// at a quick stop.
const room=g=>type(g.n)==='stop'?{seats:g.band.length,evolve:1}:{seats:SEATS[g.n-1]+g.seats,evolve:EVOLVE+(type(g.n)==='boss'&&g.stars||0)};
// What someone can become tonight. The hero, once in a chapter. A form too big for
// a group has to wait.
const can=(g,id)=>family(id)===g.hero.family?evolves(g.n)?next(id):[]:step(id)<cap(g.n)?next(id).filter(x=>R.fits(x,big(g.n+1))):[];
// On to the next stop: what the hero becomes, and who stays: [who, what they are now].
function leave(g,m,hero,stay) {
  const kept=new Set(stay.map(([id])=>family(id))), from=place(m.place).name, h=g.hero;
  g.friends=g.friends.filter(x=>!kept.has(family(x.id)) && !m.mine.some(id=>family(id)===family(x.id)));
  for (const id of m.mine) if (family(id)!==h.family && !kept.has(family(id))) g.friends.push({id,from});
  h.id=hero;
  g.band=stay.map(([,to])=>to); g.stars=0; g.n++; fit(g);
}
// On without a camp, from a stop where everybody stays.
const onward=g=>{ g.n++; fit(g); };
FO.journeyRules={PLAN,PER,CHAPTERS,LAST,SIZE,chapter,part,type,cap,evolves,places,place,landAt,lieutenants,bosses,who,boss,local,banners,heroes,begin,carry,choose,big,many,theirs,more,GROW,value,MORE,PRIZE,HERO,HERO_UP,fork,take,open,pick,after,offers,learn,prizes,prize,top,room,can,leave,onward,missed};
})(typeof window==='undefined'?global.FO:window.FO);
