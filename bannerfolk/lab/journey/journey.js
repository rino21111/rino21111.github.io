// The rough journey's rules. A hero walks from home to Vale's gate, and drafts a
// band against one of his lieutenants at every place on the way. No page, so the
// lab can run it. The draft itself is lab/draft/rules.js.
(function (FO) {
'use strict';
const R=FO.draftRules, {dice,shuffle,family,families,kind,step,paths,prey,form}=R;
const env=typeof process!=='undefined'&&process.env||{}, set=(k,d)=>env[k]?JSON.parse(env[k]):d;
// Five places, then the gate. How many fight on each side at every one, how
// many Vale's people bring along, and how many can stay with you afterwards.
const LAST=6, SIZE=[5,6,7,7,7,9], SIGNED=set('SIGNED',[0,1,2,3,4]), SEATS=[2,3,4,4,4], BUDGET=set('BUDGET',[2,4,6,7,8]);
// The hero is a little stronger than others, and more so for every kind they
// have learned to beat.
const BASE=set('BASE',1.4), MIGHT=set('MIGHT',.2), SIZEUP=.05;
// What the lieutenants fight with, and Vale. He is worth more than they are.
const GROW=set('GROW',[.47,.16]), VALE=set('VALE',1.5), AIDE=set('AIDE',.6);

const lieutenants=[
  {name:'Rook',id:'viking_frost',style:'armour',might:1.1,prize:'axe',tell:'Wants armour',
    lines:['Good steel, that.','Another shield for Vale.','Let them break their teeth on you.'],mind:'I wanted that one.',
    meet:'Lay down your arms. Vale has no use for heroes.',beaten:'Vale will hear of this.',wins:'Run home. There will be no home soon.'},
  {name:'Brack',id:'knight_warden',style:'giant',might:1,prize:'shield',tell:'Wants giants',
    lines:['Bigger. Always bigger.','Stand in the middle.','Let them look up.'],mind:'I had plans for that one.',
    meet:'Is this all of you? I had hoped for more.',beaten:'I never saw you coming.',wins:'You came up to my knee.'},
  {name:'Tusk',id:'mino_lord',style:'fast',might:.25,prize:'horn',tell:'Wants fast fighters',
    lines:['Run them down.','Quick feet. Good.','We hit first.'],mind:'You are quicker than you look.',
    meet:'You are slow. The valley is mine by morning.',beaten:'Too quick. Too quick for me.',wins:'Run. I like it when they run.'},
  {name:'Morrow',id:'mummy_tomb',style:'caster',might:.4,prize:'book',tell:'Wants casters',
    lines:['Come. There is much to teach you.','Clever hands.','Stay at the back.'],mind:'You took one of mine.',
    meet:'I served kings before your village had a name.',beaten:'At last. Some rest.',wins:'I will write down how you lost.'},
  {name:'Sable',id:'archer_deadeye',style:'shooter',might:.5,prize:'bow',tell:'Wants shooters',
    lines:['Steady hands.','Up on the wall with you.','They will never reach us.'],mind:'I had my eye on that one.',
    meet:'I have had you in my sights since the bridge.',beaten:'I do not miss. How did I miss?',wins:'You were an easy mark.'},
  {name:'Kestra',id:'valk_queen',style:'flyer',might:.18,prize:'feather',tell:'Wants flyers',
    lines:['Up. Up!','The sky belongs to Vale.','Leave the ground to them.'],mind:'That one should have flown for me.',
    meet:'Look at you, down there in the mud.',beaten:'I can still fly. I can still…',wins:'I will tell Vale you tried.'},
  {name:'Gorm',id:'troll_flood',style:'foot',might:.35,prize:'club',tell:'Wants foot soldiers',
    lines:['You march with me now.','More boots.','In line. Quick.'],mind:'Hey! Mine!',
    meet:'Gorm holds the road. Nobody passes Gorm.',beaten:'Gorm… sits down now.',wins:'Gorm told you.'},
];
const vale={name:'Vale',id:'necro_king',style:'answer',might:.65,tell:'Answers your picks',
  lines:['You have shown me who you fear.','Everyone comes to me in the end.','For the one you just called.'],mind:'Keep them, then. For now.',
  meet:'You brought me everyone I was missing.',beaten:'No. They were mine. They were all mine.',wins:'Rise, hero. You are with me now.'};

// Two places for every stretch of the road. `folk` turn up there first. The
// lands change as Vale gets nearer: meadow, autumn, fen, snow, night, ash.
const places=[
  {id:'mill',at:1,land:3,name:'The Burning Mill',folk:'pikeman archer alchemist shielder knight viking wizard',
    news:'The mill is on fire, and half the village is trying to put it out.',here:'The villagers drop their buckets when they see you.'},
  {id:'show',at:1,land:3,name:'The Broken Cages',folk:'cub boar harpy minotaur imp slime dryad',
    news:'Someone has opened every cage at the travelling show.',here:'The animals are hungry, and they will follow whoever is kind to them first.'},
  {id:'gaol',at:2,land:0,name:'Harrow Gaol',folk:'ninja troll vampire minotaur imp witch alchemist golem',
    news:'The guards have run, and the prisoners have found the keys.',here:'Nobody asks what they were in for.'},
  {id:'fair',at:2,land:0,name:'The Harvest Fair',folk:'viking pikeman knight archer wizard boar cub shielder',
    news:'Fighters from all over came for the prize money.',here:'The prize money is gone. They are still looking for a fight.'},
  {id:'graves',at:3,land:1,name:'The Drowned Graves',folk:'zombie ghost mummy necromancer vampire slime',
    news:'The river is over the graveyard, and the dead are climbing out.',here:'They remember this valley. Some of them would fight for it.'},
  {id:'lanterns',at:3,land:1,name:'Witchlight',folk:'witch dryad wizard alchemist harpy slime ninja ghost',
    news:'The witches light their lanterns one night a year. It is tonight.',here:'They have already heard Vale’s side of it.'},
  {id:'caravan',at:4,land:2,name:'The Buried Caravan',folk:'knight shielder archer pikeman alchemist golem cub',
    news:'Snow came down on a caravan in the pass. They are digging themselves out.',here:'You dig until your hands hurt. They will not forget that.'},
  {id:'hall',at:4,land:2,name:'The High Hall',folk:'valkyrie viking snowman troll golem harpy',
    news:'The doors of the old hall are open, and somebody is singing.',here:'They have been waiting a long time for a war worth fighting.'},
  {id:'fort',at:5,land:4,name:'The Last Garrison',folk:'knight archer shielder pikeman wizard viking valkyrie',
    news:'The garrison has not been paid in a year. Vale has sent gold.',here:'The gold is on the table. Nobody has touched it yet.'},
  {id:'stones',at:5,land:4,name:'The Standing Stones',folk:'golem troll dryad ghost witch minotaur mummy',
    news:'The stones on the hill have started to walk.',here:'They are older than Vale, and they do not like him.'},
  {id:'gate',at:6,land:5,name:'Vale’s Gate',folk:'',
    news:'There is no more road.',here:'Everyone you ever fought beside has come.'},
];
const place=id=>places.find(p=>p.id===id), who=name=>name==='Vale'?vale:lieutenants.find(l=>l.name===name);

// Three to choose your hero from, each a different kind of fighter.
const HEROES='knight viking archer wizard ninja valkyrie witch pikeman shielder alchemist'.split(' ');
const NAMES='Ada Bram Cato Dara Edda Finn Greta Hale Ines Joss Kit Lark Maren Nell Otto Pell Runa Saga Tam Una Wren Yara'.split(' ');
function heroes(seed) {
  const rand=dice(seed^0x7e40), kinds=new Set(), names=shuffle(NAMES,rand);
  return shuffle(HEROES,rand).filter(id=>!kinds.has(kind(id))&&kinds.add(kind(id))).slice(0,3).map((id,i)=>({id,name:names[i]}));
}
// game: seed, n (which stretch of the road, from 1), hero, band (everyone else
// who is with you), raised (who Vale has, and from where), friends (who you let
// go), log (every place so far: where, against whom, won or not).
const begin=seed=>({seed,n:1,hero:null,band:[],raised:[],friends:[],log:[]});
function choose(g,{id,name}) { g.hero={id,name,family:family(id),learned:[],body:R.health(id)}; R.hero=g.hero; fit(g); }
const fit=g=>{ const h=g.hero, n=h.learned.length, might=BASE+MIGHT*n; Object.assign(h,{might,size:1+SIZEUP*n,hp:Math.round(h.body*might)}); };
const beaten=g=>g.log.filter(x=>x.won).map(x=>x.who), missed=g=>g.log.filter(x=>!x.won).map(x=>who(x.who));
const mix=(g,salt)=>dice(g.seed^Math.imul(g.n,0x5bd1e995)^salt);

// Where the road goes next: two places, each with a lieutenant nobody has met.
function fork(g) {
  if (g.n===LAST) return [visit(g,'gate','Vale')];
  const met=new Set(g.log.map(x=>x.who)), two=shuffle(lieutenants.filter(l=>!met.has(l.name)),mix(g,0x3f)).slice(0,2);
  return places.filter(p=>p.at===g.n).map((p,i)=>visit(g,p.id,two[i].name));
}
// Everyone who will be at a place, for this hero and this band.
function visit(g,at,name) {
  const p=place(at), l=who(name), n=g.n, last=n===LAST, size=SIZE[n-1], rand=mix(g,at.length*977+at.charCodeAt(0)), taste=R.kinds[l.style]&&l.style;
  const mine=[g.hero.id,...g.band], aides=last?missed(g).map(a=>({...a,might:a.might*(GROW[0]+GROW[1]*n)*AIDE})):[], foe=[], pool=[], from={};
  const free=new Set(shuffle(Object.keys(families),rand));
  for (const id of [...mine,l.id,...aides.map(a=>a.id),...g.raised.map(x=>x.id)]) free.delete(family(id));
  const folk=p.folk.split(' '), names=()=>[...free].sort((a,b)=>folk.includes(b)-folk.includes(a));
  const add=(to,id,most)=>to.length<most && id && free.delete(family(id)) && to.push(id);
  if (last) for (const x of g.raised.slice(0,size)) { const id=raise(x,n,rand); foe.push(id); from[id]=x.from; }
  else for (const like of [taste,null]) for (const f of names()) if (foe.length<SIGNED[n-1]) add(foe,form(f,Math.min(3,R.grown(n,rand)+(n>3)),rand,like),SIGNED[n-1]);
  const most=2*size-mine.length-foe.length;
  // Friends come to the gate, a step further than when you last saw them.
  if (last) for (const x of [...g.friends].reverse()) { const id=raise({...x,n:n-1},n,rand); if (free.has(family(id)) && pool.length<most-1) { add(pool,id,most); from[id]=x.from; } }
  // Plenty of the kind the lieutenant is after, then a bit of everything.
  if (taste) for (const f of names()) {
    const id=form(f,R.grown(n,rand),rand,taste);
    if (id && [...foe,...pool].filter(x=>kind(x)===taste).length<Math.ceil(size*.6)) add(pool,id,most);
  }
  for (const k of shuffle(Object.keys(R.kinds),rand)) if (!pool.some(id=>kind(id)===k)) { const f=names().find(f=>kind(f)===k); if (f) add(pool,form(f,R.grown(n,rand),rand,k),most); }
  for (const f of names()) add(pool,form(f,R.grown(n,rand),rand),most);
  return {n,place:at,size,captain:{...l,might:l.might*(last?VALE:GROW[0]+GROW[1]*n)},aides,hero:g.hero,mine,foe,pool:shuffle(pool,rand),from,turn:last||n%2?'mine':'foe'};
}
// Someone Vale has raised keeps growing: a step for every stretch of road.
function raise(x,n,rand) {
  let id=x.id;
  for (let i=x.n;i<n;i++) { const l=paths(id); if (l.length) id=l[Math.floor(rand()*l.length)]; }
  return id;
}
// After a battle. The hero learns to beat what the lieutenant loved. Vale raises
// the best fighter you passed up, or two of them if you lost.
function after(g,m,won,kos) {
  const from=place(m.place).name, best=m.foe.filter(id=>R.table[id]).sort((a,b)=>(kos['their '+b]||0)-(kos['their '+a]||0)||step(b)-step(a)||R.edge([b],m.mine)-R.edge([a],m.mine));
  const taken=best.slice(0,won?1:2).map(id=>({id,n:g.n,from,kos:kos['their '+id]||0}));
  g.log.push({place:m.place,who:m.captain.name,won});
  if (g.n<LAST) {
    g.raised.push(...taken);
    if (won) { g.hero.learned.push(m.captain.style); fit(g); }
  }
  return taken;
}
// What there is to spend on who stays, and how many can. Less after a loss.
const room=(g,won)=>({seats:Math.max(1,SEATS[g.n-1]-(won?0:1)),budget:Math.max(1,BUDGET[g.n-1]-(won?0:2))});
// Break camp: who stays, as they now are, and who goes home.
function leave(g,m,hero,stay) {
  const kept=new Set(stay.map(family)), from=place(m.place).name;
  for (const id of m.mine) if (family(id)!==g.hero.family && !kept.has(family(id))) g.friends=[...g.friends.filter(x=>family(x.id)!==family(id)),{id,from}];
  g.friends=g.friends.filter(x=>!kept.has(family(x.id)));
  // Some forms trade health for a stronger trick. A hero never loses any.
  if (hero!==g.hero.id) g.hero.body=Math.max(g.hero.body*1.1,R.health(hero));
  g.hero.id=hero; g.band=stay; g.n++; fit(g);
}
FO.journeyRules={LAST,SIZE,places,place,lieutenants,vale,who,heroes,begin,choose,fork,visit,after,room,leave,beaten,missed};
})(typeof window==='undefined'?global.FO:window.FO);
