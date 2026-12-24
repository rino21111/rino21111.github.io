// A second set of rules for the draft, where nobody's strength is touched. One
// pick is a group of the same fighters as the game has them: a lone mammoth or a
// horde of goblins. How many there are makes one pick worth another (groups.js).
// No page, so the lab can run it.
(function (FO) {
'use strict';
const env=typeof process!=='undefined'&&process.env||{}, set=(k,d)=>env[k]?JSON.parse(env[k]):d;
const kinds={foot:'Foot',armour:'Armour',fast:'Fast',flyer:'Flyers',shooter:'Shooters',caster:'Casters',giant:'Giants'};
// id: [what they are, how many of them are one group]. See groups.js.
const table=FO.armyGroups;
const all=Object.keys(table), kind=id=>table[id][0], family=id=>FO.units[id].tree.base, step=id=>FO.units[id].tree.tier||0;
const families={}; for (const id of all) (families[family(id)]??=[]).push(id);
const next=id=>families[family(id)].filter(x=>step(x)===step(id)+1);
// What a star makes a group worth, next to one without. They come in greater
// numbers for it, not stronger.
const STAR=set('STAR',[1,1.4,1.9,2.5]);
// `size` is how big groups are at this point of a run, `more` what has been added
// to those of a kind: .25 is a quarter more.
const raw=(id,size=1,more=0)=>table[id][1]*size*STAR[step(id)]*(1+more);
const count=(id,size,more)=>Math.max(1,Math.round(raw(id,size,more)));
// Some are too much for one group, until groups are big enough.
const fits=(id,size)=>raw(id,size)>=set('LEAST',.62);
// How many basic groups `n` of them are worth. The numbers above are even when groups
// are twice their first size. `late` is how much better they get, as a log, every
// time that doubles again: some need a crowd, others get lost in one.
const late=id=>table[id][2]||0;
const worth=(id,n=1,size=2)=>n/table[id][1]*Math.exp(late(id)*Math.log2(size/2));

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
const most=(list,f)=>{ let best, top=-Infinity; for (const x of list) { const v=f(x); if (v>top||best===undefined) { top=v; best=x; } } return best; };
function take(m,id) {
  const side=m[m.turn], size=m.size;
  if (side.length>=size || !m.pool.includes(id)) return false;
  side.push(id); m.pool=m.pool.filter(x=>x!==id);
  const next=m.turn==='mine'?'foe':'mine';
  if (!m.pool.length) m.turn=null;
  else if (m[next].length<size) m.turn=next;
  return true;
}

/* ---------- on the field ---------- */
// Every group stands as a block. Those who fight hand to hand are in front, the
// others behind them, and whoever leads is in the middle of their own line.
const back=id=>!!FO.units[id].attack.range || ['caster','shooter'].includes(kind(id));
const TALL=set('TALL',760), DEEP=560;
function ranks(groups,side,leads=[]) {
  const lines=[], block=(id,n,size=1,lead)=>{ const gap=FO.units[id].r*size*2+(lead?26:5), tall=Math.min(n,Math.ceil(Math.sqrt(n*3))); return {id,n,gap,tall,h:tall*gap,w:Math.ceil(n/tall)*gap,lead}; };
  for (const behind of [false,true]) {
    let line=null; const heads=leads.filter(l=>back(l.id)===behind).map(l=>block(l.id,1,l.size,l));
    for (const b of groups.filter(g=>back(g.id)===behind).map(g=>block(g.id,g.n))) {
      if (!line || line.reduce((h,x)=>h+x.h+8,b.h)>TALL) lines.push(line=[]);
      line.push(b);
    }
    if (heads.length) { if (!line) lines.push(line=[]); const first=lines.find(l=>back(l[0]?.id||heads[0].id)===behind)||line; first.splice(Math.ceil(first.length/2),0,...heads); }
  }
  const out=[], width=lines.reduce((w,l)=>w+Math.max(...l.map(b=>b.w))+8,0), pack=Math.min(1,DEEP/width);
  let x=0;
  for (const l of lines) {
    const w=Math.max(...l.map(b=>b.w)); let y=440-(l.reduce((h,b)=>h+b.h+8,-8))/2;
    for (const b of l) {
      for (let i=0;i<b.n;i++) {
        const col=Math.floor(i/b.tall), there=Math.min(b.tall,b.n-col*b.tall);
        out.push({id:b.id,x:(side?682:790)+(side?-1:1)*(x+(col+.5)*b.gap)*pack,y:y+(i%b.tall+(b.tall-there+1)/2)*b.gap,...(b.lead?{lead:b.lead}:{})});
      }
      y+=b.h+8;
    }
    x+=w+8;
  }
  return out;
}
// The same, as the game keeps your side. Whoever leads comes first.
const crew=(groups,lead)=>ranks(groups,1,lead?[lead]:[]).sort((a,b)=>!!b.lead-!!a.lead).map((p,i)=>({id:p.id,x:p.x,y:p.y,uid:i+1,joined:3,kills:0,returns:0,steps:0}));

/* ---------- at the start of a fight ---------- */
// Only a leader is made stronger, on either side: health and damage alike, so
// that one of them is worth some groups.
const might=(id,groups)=>groups*table[id][1];
let hero=null, fallen=3;
function rally(units,{captain,aides=[],hero:first}={}) {
  const theirs=[captain,...aides].filter(Boolean);
  for (const u of units) {
    const l=u.team===1?first&&u.tag===1&&u.def.id===first.id&&first:theirs.find(c=>c.id===u.def.id);
    u.fit=l?l.might:1; if (!l) continue;
    u.lead=true; u.size=l.size||1; u.hp=u.maxHp=Math.round(u.maxHp*l.might*(l.body||1));
  }
}
const damage=FO.damage;
FO.damage=function (t,amount,src,o) { return damage.call(this,t,src?.fit&&src!==t?amount*src.fit:amount,src,o); };
const leads=id=>FO.units[id].ai==='fighter' && FO.units[id].attack.dmg>0;
FO.draftRules={kinds,table,all,families,family,step,next,kind,STAR,raw,count,fits,worth,late,might,dice,shuffle,most,take,back,ranks,crew,rally,leads,get hero(){return hero;},set hero(h){hero=h;},get fallen(){return fallen;},set fallen(n){fallen=n;}};
})(typeof window==='undefined'?global.FO:window.FO);
