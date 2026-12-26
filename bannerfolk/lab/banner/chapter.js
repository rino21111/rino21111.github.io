// Three chapters of five battles and a boss each. Before every battle you and the
// other side take turns to pick fighters. Everybody you pick stays with you.
// After a battle you may give one of them up for good: they become a patch of
// your banner, and can be called back once in every battle (calls.js). Then one
// of the others evolves. The other side comes in groups, one after another, and
// every rival has their own order. Every chapter the banner has room for one patch
// more and fighters can reach one star more, and a boss you beat leaves something
// on the banner too. No page, so the lab can run it.
(function (FO) {
'use strict';
const R=FO.draftRules, P=FO.patches, {dice,shuffle,family,families,kind,step,next,most}=R;
const env=typeof process!=='undefined'&&process.env||{}, set=(k,d)=>env[k]?JSON.parse(env[k]):d;
const PER=6, CHAPTERS=3, LAST=PER*CHAPTERS, FULL=set('FULL',8);
const part=n=>(n-1)%PER+1, chapter=n=>Math.ceil(n/PER);
// By chapter: how many patches the banner has room for, and how many stars a
// fighter can reach.
const PLACES=set('PLACES',[4,5,6]), CAP=set('CAP',[1,2,3]);
// How many you and they pick before a battle, how many are left over, and how many
// stars those on offer have, on average.
const FIRST=4, PICKS=2, THEIRS=2, SPARE=2, STARS=set('STARS',[0,.2,.35,.5,.6,.7, .8,.9,1.05,1.2,1.3,1.4, 1.5,1.6,1.75,1.9,2,2.1]);
// Everybody has more health from chapter to chapter, so there is time to use the banner.
const STEP=set('STEP',.2), HERO=set('HERO',1.35), LIVE=set('LIVE',[1.3,1.5,1.8]);
// The further on, the less a strong enemy hits and the longer they stand, so that a
// team does not fall within a few seconds.
const SOFT=set('SOFT',[1,.75,.5]);
// What the other side brings along fights this much harder from battle to battle.
const POWER=set('POWER',FO.power||Array(LAST).fill(1)).map((x,i)=>x*(+env['K'+(1+Math.floor(i/PER))]||1)), AIDE=set('AIDE',.6);
for (const id in FO.strength) R.table[id][2]=FO.strength[id];
// How much stronger the hero is than the same fighter in the band. Heroes who fight up close get hit more, so they get more.
const TOUGH=set('TOUGHER',{knight:1.25,viking:1.22,shielder:1.25,valkyrie:1.07,pikeman:1.05,archer:1.09,alchemist:1.25,witch:.95,wizard:.81,ninja:.82}), tough=id=>HERO*(TOUGH[family(id)]||1);
if (FO.abilities) Object.assign(FO.abilities,{alch_firebrand:'Throws burning flasks. The fire burns friends too.',alch_napalm:'Its fire burns even wet enemies, and friends',alch_gas:'Poison gas that explodes near fire. It hurts friends too.'});
Object.assign(R.law,{beat:1,take:1,pull:0,step:STEP,hp:LIVE[0]});

// Who is in your way. from: the first chapter they are in. crew: whom they
// always bring, chapter by chapter, and what that is called. comes: after how many
// seconds their crew, the fighters they picked and they themselves are there.
// behind: which of the three come from behind.
const rivals=[
  {name:'Tusk',id:'mino_lord',style:'fast',comes:[0,9,18],lead:.25,crew:[['goblin',8,'goblins'],['goblin',10,'goblins'],['goblin',12,'goblins']]},
  {name:'Rook',id:'viking_frost',style:'armour',comes:[9,0,18],lead:1.1,crew:[['knight',4,'knights'],['knight_paladin',4,'paladins'],['knight_templar',4,'templars']]},
  {name:'Sable',id:'archer_deadeye',style:'shooter',comes:[9,0,18],behind:[0],lead:.5,crew:[['archer',5,'archers'],['crossbow',5,'crossbowmen'],['archer_marksman',5,'marksmen']]},
  {name:'Brack',id:'knight_warden',style:'giant',comes:[18,9,0],lead:1,crew:[['troll',2,'trolls'],['troll_stone',2,'stone-trolls'],['troll_bog',2,'bog-trolls']]},
  {name:'Kestra',id:'valk_queen',style:'flyer',comes:[0,18,9],lead:.18,crew:[['harpy',5,'harpies'],['harpy_storm',5,'storm-harpies'],['harpy_griffin',5,'griffins']]},
  {name:'Morrow',id:'mummy_tomb',style:'caster',comes:[18,0,9],lead:.4,crew:[['wizard',4,'wizards'],['firewizard',4,'fire wizards'],['frostwizard',4,'frost wizards']]},
  {name:'Garm',id:'wolf_moonmad',style:'fast',comes:[9,0,18],behind:[0],lead:.5,crew:[['boar',4,'boars'],['boar_warthog',4,'warthogs'],['boar_razorback',4,'razorbacks']]},
  {name:'Gorm',id:'troll_flood',style:'foot',comes:[0,9,18],lead:.35,crew:[['zombie',6,'zombies'],['zombie_ghoul',6,'ghouls'],['zombie_plague',6,'plague-bearers']]},
  {name:'Mako',id:'gorilla_silverback',style:'giant',comes:[18,0,9],behind:[0],from:2,lead:.3,crew:[0,['monkey_chimp',5,'chimps'],['monkey_mandrill',5,'mandrills']]},
  {name:'Hilda',id:'hog_ankylo',style:'armour',comes:[0,18,9],from:2,lead:.3,crew:[0,['hog_porcupine',5,'porcupines'],['hog_thornback',5,'thornbacks']]},
  {name:'Hollis',id:'pike_dread',style:'foot',comes:[9,18,0],from:2,lead:2,crew:[0,['pike_halberd',6,'halberdiers'],['pike_impaler',6,'impalers']]},
  {name:'Crag',id:'gator_terror',style:'fast',comes:[18,0,9],behind:[0],from:2,lead:.35,crew:[0,['lizard_caiman',4,'caimans'],['gator',3,'alligators']]},
  {name:'Nessa',id:'witch_crone',style:'caster',comes:[9,0,18],from:3,lead:1.5,crew:[0,0,['witch_plague',5,'plague-witches']]},
  {name:'Mora',id:'vamp_lord',style:'flyer',comes:[0,9,18],behind:[2],from:3,lead:.6,crew:[0,0,['vamp_wing',4,'nightwings']]},
  {name:'Cinder',id:'dragon',style:'giant',comes:[9,0,18],from:3,lead:.08,crew:[0,0,['babydragon',3,'baby dragons']]},
  {name:'Shade',id:'assassin_phantom',style:'fast',comes:[9,0,18],behind:[0,2],from:3,lead:1.5,crew:[0,0,['assassin',5,'assassins']]},
];
const bosses=[
  {name:'The Ogre',id:'ogre_stomper',style:'giant',comes:[9,0,18],lead:.15,body:2.5,crew:[['golem',2,'golems'],['golem_kiln',2,'kilns'],['golem_lava',2,'lava-golems']],does:'He stomps, and everyone near him falls over.'},
  {name:'Medusa',id:'medusa_gazer',style:'shooter',comes:[0,18,9],lead:.12,body:2,crew:[['snake',7,'snakes'],['snake_viper',7,'vipers'],['snake_python',5,'pythons']],does:'She turns one of yours to stone every few seconds.'},
  {name:'The Hydra',id:'hydra_great',style:'fast',comes:[18,9,0],lead:.11,body:3.6,crew:[['hydraling',2,'young hydras'],['hydraling',3,'young hydras'],['hydraling',4,'young hydras']],does:'It grows two heads for each one it loses.'},
  {name:'Vale',id:'necro_king',style:'caster',comes:[0,9,18],lead:.6,body:1.5,crew:[['skeleton',9,'skeletons'],['skeleton',11,'skeletons'],['skeleton',13,'skeletons']],does:'He raises the dead to fight for him.'},
].map(b=>({...b,boss:true}));
const TUNE=set('TUNE',FO.evened||{});
// What evens them out, read off bot fights (even.js).
const might=(l,c)=>TUNE[l.name+c]||TUNE[l.name]||1, crewOf=(l,c)=>l.crew[c-1], brings=(l,c)=>{ const [,n,words]=crewOf(l,c); return n+' '+words; };
const who=name=>rivals.find(r=>r.name===name)||bosses.find(b=>b.name===name);
// Everyone who can join you, by family. Each has a patch.
const folk=Object.keys(P.patches);
const HEROES='knight viking archer wizard ninja valkyrie witch pikeman shielder alchemist'.split(' ');
const NAMES='Ada Bram Cato Dara Edda Finn Greta Hale Ines Joss Kit Lark Maren Nell Otto Pell Runa Saga Tam Una Wren Yara'.split(' ');
const LANDS=[3,0,1,2,4,5];

// g: seed, n (which battle, from 1), hero {id,name}, band (everyone else who is
// with you), banner (family, form and stars of whom you gave up), won (the bosses
// you have beaten), road (whom you meet, the boss last in every chapter), lost
// (who has beaten you in this chapter), log.
function begin(seed) {
  const rand=dice(seed^0x2c1b), free=shuffle(rivals,rand), last=shuffle(bosses,rand), road=[];
  for (let c=1;c<=CHAPTERS;c++) {
    // Whoever is new in a chapter comes first in line for it.
    const line=free.filter(r=>(r.from||1)<=c), take=shuffle([...line.filter(r=>r.from===c),...line.filter(r=>r.from!==c)].slice(0,PER-1),rand);
    for (const r of take) { free.splice(free.indexOf(r),1); road.push(r.name); }
    road.push(last[c-1].name);
  }
  return {seed,n:1,hero:null,band:[],banner:[],won:[],road,lost:[],log:[]};
}
function heroes(seed) {
  const rand=dice(seed^0x7e40), kinds=new Set(), names=shuffle(NAMES,rand);
  return shuffle(HEROES,rand).filter(id=>!kinds.has(kind(id))&&kinds.add(kind(id))).slice(0,3).map((id,i)=>({id,name:names[i]}));
}
const mix=(g,salt)=>dice(g.seed^Math.imul(g.n,0x5bd1e995)^salt);
const foe=(g,n=g.n)=>who(g.road[n-1]), land=n=>LANDS[Math.floor((n-1)/3)];
// Where the banner and the stars stand: after a battle, what counts is the next one.
const ahead=g=>chapter(Math.min(LAST,Math.max(g.n,g.log.length+1))), boss=(g,c=ahead(g))=>who(g.road[c*PER-1]);
// A battle to come: who is with whom, and who can be picked. Nobody turns up who
// is on your banner, in any form, or whose family leads the other side.
function meet(g) {
  const rand=mix(g,0x3f), l=foe(g), n=g.n, c=chapter(n), last=part(n)===PER, mine=[g.hero.id,...g.band], aides=last?g.lost.map(who):[];
  const gone=new Set([...mine,...g.banner.map(x=>x.id),l.id,...aides.map(a=>a.id)].map(family)), [id,many]=crewOf(l,c);
  const free=shuffle(folk.filter(f=>!gone.has(f)&&(P.patches[f].from||1)<=c),rand), room=Math.min(n===1?FIRST:PICKS,FULL-mine.length), pool=[];
  const star=f=>{ const e=STARS[n-1], s=Math.min(CAP[c-1],Math.floor(e)+(rand()<e%1?1:0)); return shuffle(families[f],rand).find(id=>step(id)===s); };
  // Two at least of the kind they like, if there are.
  const like=free.filter(f=>kind(f)===l.style).slice(0,2);
  for (const f of [...like,...free.filter(f=>!like.includes(f))]) if (pool.length<room+THEIRS+SPARE) pool.push(star(f));
  return {n,chapter:c,captain:l,last,crew:Array(many).fill(id),mine,foe:[],pool:shuffle(pool,rand),left:{mine:room,foe:THEIRS},
    aides,power:POWER[n-1],might:might(l,c),hero:g.hero,banner:g.banner.slice(),kept:{...g.kept},won:g.won.slice(),turn:room&&n%2?'mine':'foe',log:[]};
}
// A battle further on, as far as anybody can know: whom they bring, and that they pick two.
const coming=(g,n)=>{ const l=foe(g,n), c=chapter(n), [id,many]=crewOf(l,c); return {n,chapter:c,captain:l,aides:part(n)===PER?g.lost.map(who):[],crew:Array(many).fill(id),foe:[],left:{foe:THEIRS}}; };
function take(m,id) {
  if (!m.turn||!m.pool.includes(id)) return false;
  m[m.turn].push(id); m.left[m.turn]--; m.pool=m.pool.filter(x=>x!==id); m.log.push({side:m.turn,id});
  const other=m.turn==='mine'?'foe':'mine';
  m.turn=!m.pool.length?null:m.left[other]>0?other:m.left[m.turn]>0?m.turn:null;
  return true;
}
// They take the kind they like, the most stars first.
const pick=m=>{ const rand=dice(m.n*7919+m.pool.length*131+m.pool[0].length), like=m.pool.filter(id=>kind(id)===m.captain.style); return most(like.length?like:m.pool,id=>step(id)*10+rand()); };
// What everybody fights with, on top of what evens them out (strength.js).
function rally(units,m) {
  if (!m.crew) return;
  const crew=m.crew.slice(), lead=[m.captain,...m.aides], late=waves(m), join=(u,what)=>{ const x=late.find(x=>x.what===what); x.units.push(u); u.late=x.at; };
  for (const u of units) {
    const d=u.def;
    if (u.team===1) { if (m.hero&&d.id===m.hero.id) { const k=tough(d.id); u.fit*=k; u.hp=u.maxHp=Math.round(u.maxHp*k); u.size=1.12; u.first=true; } continue; }
    const i=crew.indexOf(d.id), l=i<0&&lead.find(c=>c.id===d.id);
    join(u,i>=0?'crew':l?l===m.captain?'lead':'aide':'foe');
    if (i>=0) crew.splice(i,1); else if (!l) continue;
    const k=m.power*m.might*(l?l.lead*(l===m.captain?1:AIDE):1);
    const soft=SOFT[m.chapter-1]; u.fit=k*soft; u.boss=!!l; u.chief=!!l?.boss; u.hp=u.maxHp=Math.max(1,Math.round(d.hp*LIVE[m.chapter-1]*k/soft*(l&&l.body||1)));
  }
  // Whoever comes later comes from the edge (calls.js), in ranks.
  for (const x of late) if (x.at) x.units.forEach((u,i)=>{ const rows=Math.min(5,x.units.length), wide=u.def.r<=12?38:52, col=Math.floor(i/rows), here=Math.min(rows,x.units.length-col*rows); u.x=700+(x.behind?-1:1)*(EDGE+col*wide); u.y=440+(i%rows-(here-1)/2)*wide; u.face=x.behind?1:-1; });
}
// Who of the other side comes when. Whoever stands by a boss comes with the last of them.
function waves(m) {
  const c=m.captain, on=i=>!!c.behind?.includes(i), end=Math.max(...c.comes);
  return [{what:'crew',at:c.comes[0],behind:on(0),ids:m.crew,units:[]},{what:'foe',at:c.comes[1],behind:on(1),ids:m.foe,units:[]},{what:'lead',at:c.comes[2],behind:on(2),ids:[c.id],units:[]},
    {what:'aide',at:end,behind:false,ids:m.aides.map(a=>a.id),units:[]}].filter(x=>x.ids.length).sort((a,b)=>a.at-b.at);
}
// Whoever comes later is not on the field yet: they wait far out, where nobody looks.
const FAR=80, EDGE=env.EDGE?+env.EDGE:260;
function foes(m) {
  const l=R.ranks([...m.crew,...m.foe],m.captain,m.aides); let k=0;
  for (const x of waves(m)) if (x.at) for (const id of x.ids) { const p=l.find(p=>p.id===id&&!p.far); if (!p) continue; p.far=true; p.x=1400-FAR/2-k%2*20; p.y=140+(k++*37)%600; }
  return l;
}
// The groups they come in, one after another, for whoever wants to show them.
function groups(m) {
  const out=[]; for (const x of waves(m)) { let g=out.find(g=>g.at===x.at&&g.behind===x.behind); if (!g) out.push(g={at:x.at,behind:x.behind,who:[]}); for (const id of x.ids) { const y=g.who.find(y=>y[0]===id); y?y[1]++:g.who.push([id,1]); } }
  if (m.left?.foe) { const x=waves({...m,foe:['?']}).find(x=>x.what==='foe'); let g=out.find(g=>g.at===x.at&&g.behind===x.behind); if (!g) { out.push(g={at:x.at,behind:x.behind,who:[]}); out.sort((a,b)=>a.at-b.at); } g.who.push(['?',m.left.foe]); }
  return out;
}
// After a battle everybody stays. Whoever beat you will stand by the boss of the
// chapter. A boss you beat leaves something on your banner.
function after(g,m,won,left=unused(),seen=null) {
  g.kept=Object.fromEntries(Object.entries(won||LOSER?left:{}).map(([f,n])=>[f,Math.min(KEEP,n)]).filter(x=>x[1])); g.best=best(m,seen);
  g.band=m.mine.filter(id=>id!==g.hero.id); g.log.push({n:g.n,who:m.captain.name,won});
  if (m.last) { if (won) { g.won.push(m.captain.name); g.lost=[]; } } else if (!won) g.lost.push(m.captain.name);
}
// Whoever wins keeps the calls they did not use for the next battle, up to so many of each.
const KEEP=set('KEEP',1), LOSER=set('LOSER',0), unused=()=>Object.fromEntries(P.left().map(f=>[f,P.times(f)]));
// Whoever of the band did the most damage in a battle leaves a stronger patch right after it.
const BEST=set('BEST',1), best=(m,seen)=>{ const l=m.mine.filter(id=>id!==m.hero.id&&seen?.did?.[id]>0); return l.length?most(l,id=>seen.did[id]):null; };
const starsOf=(g,id)=>step(id)+(BEST&&id===g.best?BEST:0);
// Everyone who can be called in a battle.
const calls=m=>[...(env.LONE==null?[{family:family(m.hero.id),id:m.hero.id,stars:step(m.hero.id),hero:true}]:[]),...m.banner];
// Once in every chapter a battle that was lost can be fought again.
const canAgain=g=>!(g.again||[]).some(n=>chapter(n)===chapter(g.n)), again=g=>{ (g.again??=[]).push(g.n); };
const over=(g,m,won)=>m.last&&(!won||m.n===LAST);
const places=g=>PLACES[ahead(g)-1], roomLeft=g=>places(g)-g.banner.length;
// For good: out of the band and into the banner. Where there is no room left, over
// one of the patches (at), which is gone then.
function giveUp(g,id,at) {
  if (!g.band.includes(id)||!(roomLeft(g)>0||g.banner[at])) return null;
  const x={family:family(id),id,stars:starsOf(g,id),n:g.n};
  g.band=g.band.filter(x=>x!==id); if (roomLeft(g)>0) g.banner.push(x); else { delete g.kept?.[g.banner[at].family]; g.banner[at]=x; } return x;
}
const can=(id,g)=>step(id)<(g?CAP[ahead(g)-1]:3)?next(id):[];
function evolve(g,id,to) {
  if (!can(id,g).includes(to)) return false;
  if (id===g.hero.id) g.hero={...g.hero,id:to}; else g.band=g.band.map(x=>x===id?to:x);
  return true;
}
FO.chapterRules={LAST,PER,CHAPTERS,PLACES,CAP,FULL,POWER,STEP,HERO,tough,LIVE,rivals,bosses,folk,part,chapter,ahead,boss,brings,who,begin,heroes,foe,land,meet,take,pick,rally,waves,groups,coming,foes,after,over,canAgain,again,places,roomLeft,giveUp,can,evolve,calls,best,starsOf,unused,BEST};
})(typeof window==='undefined'?global.FO:window.FO);
