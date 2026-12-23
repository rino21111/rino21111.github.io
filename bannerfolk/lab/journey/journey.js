// The rough journey's rules. A hero walks from home to Vale's gate, and drafts a
// band against one of his lieutenants at every place on the way. No page, so the
// lab can run it. The draft itself is lab/draft/rules.js.
(function (FO) {
'use strict';
const R=FO.draftRules, G=FO.signs, {dice,shuffle,family,families,kind,step,next,form,most}=R;
const env=typeof process!=='undefined'&&process.env||{}, set=(k,d)=>env[k]?JSON.parse(env[k]):d;
// Five places, then the gate. How many fight on each side at every one, how
// many Vale's people bring along, how many can stay with you afterwards, and
// how many of those can evolve after a win and after a loss.
const LAST=6, SIZE=[5,6,7,7,8,9], SIGNED=set('SIGNED',[0,1,2,3,4]), SEATS=set('SEATS',[2,3,4,5,7]), EVOLVE=set('EVOLVE',[2,1]);
// How many of those you meet at a place already have a star, or two.
const ONE=set('ONE',[0,.3,.45,.5,.5,0]), TWO=set('TWO',[0,0,0,.1,.2,0]);
// The star the hero is on the way to at every place. They evolve after the
// first, the third and the fifth. Nobody can evolve twice in a row, so no one
// else is ever quicker than that.
const STAR=[1,2,2,3,3], evolves=n=>n%2===1&&n<LAST;
// The hero is a little stronger than others, and more so for every kind they
// have learned to beat.
const BASE=set('BASE',1.3), MIGHT=set('MIGHT',.1), SIZEUP=.05;
// What the lieutenants fight with, and Vale. He is worth more than they are.
const GROW=set('GROW',[.45,.4]), VALE=set('VALE',1.5), AIDE=set('AIDE',.3), RAISES=set('RAISES',1), FEWER=set('FEWER',0), ONLY=set('ONLY',1);

const lieutenants=[
  {name:'Rook',id:'viking_frost',style:'armour',might:1.1,tell:'Wants armour'},
  {name:'Brack',id:'knight_warden',style:'giant',might:1,tell:'Wants giants'},
  {name:'Tusk',id:'mino_lord',style:'fast',might:.25,tell:'Wants fast fighters'},
  {name:'Morrow',id:'mummy_tomb',style:'caster',might:.4,tell:'Wants casters'},
  {name:'Sable',id:'archer_deadeye',style:'shooter',might:.5,tell:'Wants shooters'},
  {name:'Kestra',id:'valk_queen',style:'flyer',might:.18,tell:'Wants flyers'},
  {name:'Gorm',id:'troll_flood',style:'foot',might:.35,tell:'Wants foot soldiers'},
];
const vale={name:'Vale',id:'necro_king',style:'answer',might:.65,tell:'Takes who you need'};

// Two places for every stretch of the road. `folk` turn up there first. The
// lands change as Vale gets nearer: meadow, autumn, fen, snow, night, ash.
const places=[
  {id:'mill',at:1,land:3,name:'The Burning Mill',folk:'pikeman archer alchemist shielder knight viking wizard'},
  {id:'show',at:1,land:3,name:'The Broken Cages',folk:'cub boar harpy minotaur imp slime dryad'},
  {id:'gaol',at:2,land:0,name:'Harrow Gaol',folk:'ninja troll vampire minotaur imp witch alchemist golem'},
  {id:'fair',at:2,land:0,name:'The Harvest Fair',folk:'viking pikeman knight archer wizard boar cub shielder'},
  {id:'graves',at:3,land:1,name:'The Drowned Graves',folk:'zombie ghost mummy necromancer vampire slime'},
  {id:'lanterns',at:3,land:1,name:'Witchlight',folk:'witch dryad wizard alchemist harpy slime ninja ghost'},
  {id:'caravan',at:4,land:2,name:'The Buried Caravan',folk:'knight shielder archer pikeman alchemist golem cub'},
  {id:'hall',at:4,land:2,name:'The High Hall',folk:'valkyrie viking snowman troll golem harpy'},
  {id:'fort',at:5,land:4,name:'The Last Garrison',folk:'knight archer shielder pikeman wizard viking valkyrie'},
  {id:'stones',at:5,land:4,name:'The Standing Stones',folk:'golem troll dryad ghost witch minotaur mummy'},
  {id:'gate',at:6,land:5,name:'Vale’s Gate',folk:''},
];
const place=id=>places.find(p=>p.id===id), who=name=>name==='Vale'?vale:lieutenants.find(l=>l.name===name);

// Your banner comes first: three of the five to choose from. Then your hero, from
// three who are each a different kind of fighter.
const banners=g=>shuffle(Object.keys(G.signs).filter(s=>!g.vale.signs.includes(s)),dice(g.seed^0x51f1)).slice(0,3);
// What Vale's dead are like this time, with one thing more for every time you
// have beaten him.
function gifts(seed,wins) {
  const rand=dice(seed^0x2c1b), signs=shuffle(Object.keys(G.signs),rand), kinds=shuffle(Object.keys(R.kinds),rand);
  const v={signs:signs.splice(0,1),kinds:kinds.splice(0,2),tricks:[]};
  for (const more of shuffle(['rise','rage','hunt','barbs','sign','kind'],rand).slice(0,wins)) if (more==='sign') v.signs.push(signs.pop()); else if (more==='kind') v.kinds.push(kinds.pop()); else v.tricks.push(more);
  return v;
}
const HEROES='knight viking archer wizard ninja valkyrie witch pikeman shielder alchemist'.split(' ');
const NAMES='Ada Bram Cato Dara Edda Finn Greta Hale Ines Joss Kit Lark Maren Nell Otto Pell Runa Saga Tam Una Wren Yara'.split(' ');
function heroes(seed) {
  const rand=dice(seed^0x7e40), kinds=new Set(), names=shuffle(NAMES,rand);
  return shuffle(HEROES,rand).filter(id=>!kinds.has(kind(id))&&kinds.add(kind(id))).slice(0,3).map((id,i)=>({id,name:names[i]}));
}
// game: seed, n (which stretch of the road, from 1), sign (your banner's), hero,
// band (everyone else who is with you), has (what everyone you have met has
// learned, by family), rest (who evolved last night), raised (who Vale has, and
// from where), vale (what his dead are like this time), grown (how often your
// strongest sign has burst), friends (who you let go), log (every place so far:
// where, against whom, won or not).
const begin=(seed,wins=0)=>({seed,wins,vale:gifts(seed,wins),grown:{},n:1,sign:null,hero:null,band:[],has:{},rest:[],raised:[],friends:[],log:[]});
function carry(g,sign) { g.sign=sign; }
function choose(g,{id,name}) {
  g.hero={id,name,family:family(id),learned:[],seen:[],body:R.health(id)};
  g.has={[g.hero.family]:['+'+g.sign]}; R.hero=g.hero; fit(g);
}
const fit=g=>{ const h=g.hero, n=h.learned.length, might=BASE+MIGHT*n; Object.assign(h,{might,size:1+SIZEUP*n,hp:Math.round(h.body*might)}); };
const beaten=g=>g.log.filter(x=>x.won).map(x=>x.who), missed=g=>g.log.filter(x=>!x.won).map(x=>who(x.who));
const mix=(g,salt)=>dice(g.seed^Math.imul(g.n,0x5bd1e995)^salt);

// What the hero can learn at the two places of a stretch: something from two of
// the forms they could take when they next evolve. Of what they have seen by
// then, they become one, and keep what they learned from the other.
function lessons(g,n=g.n) {
  const star=STAR[n-1], all=shuffle(families[g.hero.family].filter(id=>step(id)===star),dice(g.seed^Math.imul(star,0x2f0b))), again=n>1&&STAR[n-2]===star;
  return !again?all.slice(0,2):all.length>3?all.slice(2,4):all.length>2?[all[2],all[0]]:[all[1],all[0]];
}
// Where the road goes next: two places, each with a lieutenant nobody has met.
function fork(g) {
  if (g.n===LAST) return [visit(g,'gate','Vale')];
  const met=new Set(g.log.map(x=>x.who)), two=shuffle(lieutenants.filter(l=>!met.has(l.name)),mix(g,0x3f)).slice(0,2), taught=lessons(g);
  return places.filter(p=>p.at===g.n).map((p,i)=>visit(g,p.id,two[i].name,taught[i]));
}
const grown=(n,rand)=>{ const r=rand(); return r<TWO[n-1]?2:r<TWO[n-1]+ONE[n-1]?1:0; };
// Everyone who will be at a place, for this hero and this band.
function visit(g,at,name,teaches) {
  const p=place(at), l=who(name), n=g.n, last=n===LAST, size=SIZE[n-1], rand=mix(g,at.length*977+at.charCodeAt(0)), taste=R.kinds[l.style]&&l.style;
  const mine=[g.hero.id,...g.band], aides=last?missed(g).map(a=>({...a,might:a.might*(GROW[0]+GROW[1]*n)*AIDE})):[], foe=[], pool=[], from={}, has={};
  for (const id of mine) has[family(id)]=g.has[family(id)]||[];
  const free=new Set(shuffle(Object.keys(families),rand));
  for (const id of [...mine,l.id,...aides.map(a=>a.id),...g.raised.map(x=>x.id)]) free.delete(family(id));
  const folk=p.folk.split(' '), names=()=>[...free].sort((a,b)=>folk.includes(b)-folk.includes(a));
  const add=(to,id,most)=>to.length<most && id && free.delete(family(id)) && to.push(id);
  if (last) for (const x of g.raised.slice(0,size)) { foe.push(x.id); from[x.id]=x.from; has[family(x.id)]=x.has; }
  else for (const like of [taste,null]) for (const f of names()) if (foe.length<SIGNED[n-1]) add(foe,form(f,Math.min(n>4?3:2,grown(n,rand)+(n>2)),rand,like),SIGNED[n-1]);
  const full=2*size-mine.length-foe.length;
  // Friends come to the gate as you last knew them.
  if (last) for (const x of [...g.friends].reverse()) if (free.has(family(x.id)) && pool.length<full-1) { add(pool,x.id,full); from[x.id]=x.from; has[family(x.id)]=x.has; }
  // Plenty of the kind the lieutenant is after, then a bit of everything.
  if (taste) for (const f of names()) {
    const id=form(f,grown(n,rand),rand,taste);
    if (id && [...foe,...pool].filter(x=>kind(x)===taste).length<Math.ceil(size*.6)) add(pool,id,full);
  }
  for (const k of shuffle(Object.keys(R.kinds),rand)) if (!pool.some(id=>kind(id)===k)) { const f=names().find(f=>kind(f)===k); if (f) add(pool,form(f,last?1:grown(n,rand),rand,k),full); }
  for (const f of names()) add(pool,form(f,last?1:grown(n,rand),rand),full);
  const m={n,place:at,size,last,captain:{...l,might:l.might*(last?VALE:GROW[0]+GROW[1]*n)},aides,hero:g.hero,mine,foe,pool:shuffle(pool,rand),from,has,turn:last||n%2?'mine':'foe'};
  m.vale=g.vale; m.grown=g.grown;
  if (teaches) m.teaches=teaches;
  return m;
}
// Up one star, to any form they could take.
function raise(x,rand) {
  const l=next(x.id); if (!l.length) return {...x};
  const id=l[Math.floor(rand()*l.length)];
  return {...x,id,has:[...x.has,G.lesson[id]]};
}
// The book of who has learned what goes with whichever match is being looked at.
const open=m=>{ G.book=m?.has; G.grown=m?.grown; G.vale=m?.vale; R.hero=m?.hero||null; return m; };
const has=(m,id)=>m.has[family(id)]||G.lines[id]||[];
// Vale takes whoever would have done the most for you.
function pick(m) {
  if (!m.last) return R.pick(m.captain.style,m.pool,m.foe,m.mine,m.captain.style,m.size);
  open(m); const now=G.engine(m.mine,true);
  return most(m.pool,id=>G.engine([...m.mine,id],true)-now+.3*step(id));
}
// After a battle. The hero has learned something from the place, and to beat
// what the lieutenant loved if they won. Vale raises the best fighter you
// passed up, and all he has grow with the road. A lieutenant who won joins him.
function after(g,m,won,kos,bursts={}) {
  const from=place(m.place).name, rand=mix(g,0x91), kills=m.foe.filter(id=>R.table[id]).sort((a,b)=>(kos['their '+b]||0)-(kos['their '+a]||0)||step(b)-step(a)||R.edge([b],m.mine)-R.edge([a],m.mine));
  const taken=kills.slice(0,won?1:RAISES).map(id=>({id,from,has:has(m,id),kos:kos['their '+id]||0}));
  // Only the sign you made the most of goes on growing, your banner's if in doubt.
  const best=ONLY?Object.keys(bursts).sort((a,b)=>bursts[b]-bursts[a]||(b===g.sign)-(a===g.sign)).slice(0,1):Object.keys(bursts);
  g.grown={...g.grown}; for (const s of best) g.grown[s]=(g.grown[s]||0)+bursts[s];
  g.log.push({place:m.place,who:m.captain.name,won,...(bursts[best[0]]?{grew:[best[0],bursts[best[0]]]}:{})});
  if (g.n<LAST) {
    g.raised=[...g.raised,...taken].map(x=>raise(x,rand));
    const h=g.hero; h.seen.push(m.teaches); h.body*=1.06; g.has[h.family]=[...g.has[h.family],G.lesson[m.teaches]];
    if (won) h.learned.push(m.captain.style);
    fit(g);
  }
  return taken;
}
// How many can stay, and how many of those can evolve tonight.
const room=(g,won)=>({seats:Math.max(1,SEATS[g.n-1]-(won?0:FEWER)),evolve:EVOLVE[won?0:1]});
// What someone can become tonight. The hero, on their nights, one of the forms
// they have seen; nobody who evolved last night.
const can=(g,id)=>family(id)===g.hero.family?evolves(g.n)?[...new Set(g.hero.seen)]:[]:g.rest.includes(family(id))?[]:next(id);
// Break camp: what the hero becomes, and who stays: [who, what they are now].
function leave(g,m,hero,stay) {
  const kept=new Set(stay.map(([id])=>family(id))), from=place(m.place).name, h=g.hero;
  g.friends=g.friends.filter(x=>!kept.has(family(x.id)) && !m.mine.some(id=>family(id)===family(x.id)));
  for (const id of m.mine) if (family(id)!==h.family && !kept.has(family(id))) g.friends.push({id,from,has:has(m,id)});
  // Some forms trade health for a stronger trick. A hero never loses any.
  if (hero!==h.id) { h.body=Math.max(h.body*1.1,R.health(hero)); h.id=hero; h.seen=[]; }
  const line=g.has[h.family]; g.has={[h.family]:line}; g.rest=[];
  for (const [id,to] of stay) { g.has[family(id)]=to===id?has(m,id):[...has(m,id),G.lesson[to]]; if (to!==id) g.rest.push(family(id)); }
  g.band=stay.map(([,to])=>to); g.n++; fit(g);
}
FO.journeyRules={LAST,SIZE,STAR,evolves,places,place,lieutenants,vale,who,banners,heroes,begin,carry,choose,lessons,fork,visit,open,has,pick,after,room,can,leave,beaten,missed};
})(typeof window==='undefined'?global.FO:window.FO);
