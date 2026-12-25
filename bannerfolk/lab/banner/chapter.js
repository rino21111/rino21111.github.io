// One chapter on its own: five battles, then a boss. Before every battle you and
// the other side take turns to pick fighters. Everybody you pick stays with you.
// After a battle you may give one of them up for good: they become a patch of
// your banner (patches.js), which has room for four. Then one of the others
// evolves. No page, so the lab can run it.
(function (FO) {
'use strict';
const R=FO.draftRules, P=FO.patches, {dice,shuffle,family,families,kind,step,next,most}=R;
const env=typeof process!=='undefined'&&process.env||{}, set=(k,d)=>env[k]?JSON.parse(env[k]):d;
const LAST=6, SLOTS=4, FULL=set('FULL',8);
// How many you and they pick before a battle, how many are left over, and how many
// of those on offer have a star already.
const PICKS=set('PICKS',[4,2,2,2,2,2]), THEIRS=2, SPARE=2, UP=set('UP',[0,.2,.35,.5,.6,.7]);
const STEP=set('STEP',.2), HERO=set('HERO',1.35), LIVE=set('LIVE',1.25);
// What the other side brings along fights this much harder from battle to battle.
const POWER=set('POWER',[.65,1.13,1.75,2.55,3.05,3.4]), AIDE=set('AIDE',.6);
for (const id in FO.strength) R.table[id][2]=FO.strength[id];
Object.assign(R.law,{beat:1,take:1,pull:0,step:STEP,hp:LIVE});

// Who is in your way. crew: whom they always bring. might: evens them out, read
// off bot fights (even.js).
const rivals=[
  {name:'Tusk',id:'mino_lord',style:'fast',lead:.25,might:1,brings:'8 goblins',crew:['goblin',8]},
  {name:'Rook',id:'viking_frost',style:'armour',lead:1.1,might:1,brings:'4 knights',crew:['knight',4]},
  {name:'Sable',id:'archer_deadeye',style:'shooter',lead:.5,might:1,brings:'5 archers',crew:['archer',5]},
  {name:'Brack',id:'knight_warden',style:'giant',lead:1,might:1,brings:'2 trolls',crew:['troll',2]},
  {name:'Kestra',id:'valk_queen',style:'flyer',lead:.18,might:1,brings:'5 harpies',crew:['harpy',5]},
  {name:'Morrow',id:'mummy_tomb',style:'caster',lead:.4,might:1,brings:'4 wizards',crew:['wizard',4]},
  {name:'Garm',id:'wolf_moonmad',style:'fast',lead:.5,might:1,brings:'4 boars',crew:['boar',4]},
  {name:'Gorm',id:'troll_flood',style:'foot',lead:.35,might:1,brings:'6 zombies',crew:['zombie',6]},
];
const bosses=[
  {name:'The Ogre',id:'ogre_stomper',style:'giant',lead:.15,body:2.5,might:1,brings:'2 golems',crew:['golem',2],does:'He stomps, and everyone near him falls over.'},
  {name:'Medusa',id:'medusa_gazer',style:'shooter',lead:.12,body:2,might:1,brings:'7 snakes',crew:['snake',7],does:'She turns one of yours to stone every few seconds.'},
  {name:'The Hydra',id:'hydra_great',style:'fast',lead:.12,body:2.5,might:1,brings:'2 young hydras',crew:['hydraling',2],does:'It grows two heads for each one it loses.'},
  {name:'Vale',id:'necro_king',style:'caster',lead:.6,body:1.5,might:1,brings:'9 skeletons',crew:['skeleton',9],does:'He raises the dead to fight for him.'},
].map(b=>({...b,boss:true}));
const TUNE=set('TUNE',FO.evened||{});
for (const x of [...rivals,...bosses]) x.might=TUNE[x.name]||x.might;
const who=name=>rivals.find(r=>r.name===name)||bosses.find(b=>b.name===name);
// Everyone who can join you, by family. Each has a patch.
const folk=Object.keys(P.patches);
const HEROES='knight viking archer wizard ninja valkyrie witch pikeman shielder alchemist'.split(' ');
const NAMES='Ada Bram Cato Dara Edda Finn Greta Hale Ines Joss Kit Lark Maren Nell Otto Pell Runa Saga Tam Una Wren Yara'.split(' ');
const LANDS=[3,3,0,0,1,1];

// g: seed, n (which battle, from 1), hero {id,name}, band (everyone else who is
// with you), banner (family, form and stars of whom you gave up), road (whom you
// meet, the boss last), lost (who beat you), log.
function begin(seed) {
  const rand=dice(seed^0x2c1b), road=shuffle(rivals,rand).slice(0,LAST-1).map(r=>r.name);
  return {seed,n:1,hero:null,band:[],banner:[],road:[...road,shuffle(bosses,rand)[0].name],lost:[],log:[]};
}
function heroes(seed) {
  const rand=dice(seed^0x7e40), kinds=new Set(), names=shuffle(NAMES,rand);
  return shuffle(HEROES,rand).filter(id=>!kinds.has(kind(id))&&kinds.add(kind(id))).slice(0,3).map((id,i)=>({id,name:names[i]}));
}
const mix=(g,salt)=>dice(g.seed^Math.imul(g.n,0x5bd1e995)^salt);
const foe=(g,n=g.n)=>who(g.road[n-1]), land=n=>LANDS[n-1];
// A battle to come: who is with whom, and who can be picked. Whoever you gave up
// does not turn up again, in any form.
function meet(g) {
  const rand=mix(g,0x3f), l=foe(g), n=g.n, mine=[g.hero.id,...g.band], gone=new Set([...mine,...g.banner.map(x=>x.id)].map(family));
  const free=shuffle(folk.filter(f=>!gone.has(f)),rand), room=Math.min(PICKS[n-1],FULL-mine.length), pool=[];
  const star=f=>{ const s=rand()<UP[n-1]?1:0; return shuffle(families[f],rand).find(id=>step(id)===s); };
  // Two at least of the kind they like, if there are.
  const like=free.filter(f=>kind(f)===l.style).slice(0,2);
  for (const f of [...like,...free.filter(f=>!like.includes(f))]) if (pool.length<room+THEIRS+SPARE) pool.push(star(f));
  return {n,captain:l,last:n===LAST,crew:Array(l.crew[1]).fill(l.crew[0]),mine,foe:[],pool:shuffle(pool,rand),left:{mine:room,foe:THEIRS},
    aides:n===LAST?g.lost.map(who):[],power:POWER[n-1],hero:g.hero,banner:g.banner.slice(),turn:room&&n%2?'mine':'foe',log:[]};
}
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
  const crew=m.crew.slice(), lead=[m.captain,...m.aides];
  for (const u of units) {
    const d=u.def;
    if (u.team===1) { if (m.hero&&d.id===m.hero.id) { u.fit*=HERO; u.hp=u.maxHp=Math.round(u.maxHp*HERO); u.size=1.12; } continue; }
    const i=crew.indexOf(d.id), l=i<0&&lead.find(c=>c.id===d.id);
    if (i>=0) crew.splice(i,1); else if (!l) continue;
    const k=m.power*m.captain.might*(l?l.lead*(l===m.captain?1:AIDE):1);
    u.fit=k; u.boss=!!l; u.hp=u.maxHp=Math.max(1,Math.round(d.hp*LIVE*k*(l&&l.body||1)));
  }
}
const foes=m=>R.ranks([...m.crew,...m.foe],m.captain,m.aides);
// After a battle everybody stays. Whoever beat you will stand by the boss.
function after(g,m,won) {
  g.band=m.mine.filter(id=>id!==g.hero.id); g.log.push({n:g.n,who:m.captain.name,won});
  if (!won&&!m.last) g.lost.push(m.captain.name);
}
const roomLeft=g=>SLOTS-g.banner.length;
// For good: out of the band and into the banner.
function giveUp(g,id) {
  if (!g.band.includes(id)||!roomLeft(g)) return null;
  const x={family:family(id),id,stars:step(id),n:g.n};
  g.band=g.band.filter(x=>x!==id); g.banner.push(x); return x;
}
const can=id=>next(id);
function evolve(g,id,to) {
  if (!next(id).includes(to)) return false;
  if (id===g.hero.id) g.hero={...g.hero,id:to}; else g.band=g.band.map(x=>x===id?to:x);
  return true;
}
FO.chapterRules={LAST,SLOTS,FULL,PICKS,POWER,STEP,HERO,LIVE,rivals,bosses,folk,who,begin,heroes,foe,land,meet,take,pick,rally,foes,after,roomLeft,giveUp,can,evolve};
})(typeof window==='undefined'?global.FO:window.FO);
