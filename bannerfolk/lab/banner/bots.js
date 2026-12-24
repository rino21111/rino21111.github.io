// Bots that play the chapter: node lab/banner/bots.js PART PARTS RUNS WHO [FROM]
//   random    anything
//   keep      never gives anybody up
//   first     gives somebody up whenever they can, anybody
//   star      whenever they can, whoever has the most stars
//   ripe      somebody who has a star or more, and nobody else
//   only:x    x first of all, whoever has them, then like star
// All of them but random take stars in the draft and evolve somebody sensibly.
'use strict';
const {F,R,C,P,play}=require('./load'), fam=R.family;
const near=(list,f)=>R.most(list,f);
const minds={
  random:{pick:(g,m,r)=>r(),give:(g,id,r)=>r()-.35,grow:(g,id,r)=>r()},
  keep:{pick:(g,m,r,id)=>R.step(id)+r(),give:()=>-1,grow:(g,id,r)=>(id===g.hero.id?.8:0)+r()},
  first:{pick:(g,m,r,id)=>R.step(id)+r(),give:(g,id,r)=>r()+.1,grow:(g,id,r)=>(id===g.hero.id?.8:0)+r()},
  star:{pick:(g,m,r,id)=>R.step(id)+r(),give:(g,id,r)=>R.step(id)+r()+.1,grow:(g,id,r)=>(id===g.hero.id?.3:0)+r()},
  ripe:{pick:(g,m,r,id)=>R.step(id)+r(),give:(g,id,r)=>R.step(id)?R.step(id)+r():-1,grow:(g,id,r)=>(id===g.hero.id?.3:0)+r()},
  only:x=>({pick:(g,m,r,id)=>(fam(id)===x?9:0)+R.step(id)+r(),give:(g,id,r)=>(fam(id)===x?9:0)+R.step(id)+r()+.1,grow:(g,id,r)=>(id===g.hero.id?.3:0)+r()}),
};
// One run. Every battle is a line, and `mind` may look at everything there is.
function run(seed,mind,{late=false,log}={}) {
  const g=C.begin(seed), r=R.dice(seed^0x77), out=[];
  g.hero=mind.hero?near(C.heroes(seed),h=>mind.hero(g,h,r)):C.heroes(seed)[Math.floor(r()*3)];
  for (;g.n<=C.LAST;g.n++) {
    const m=C.meet(g);
    while (m.turn) C.take(m,m.turn==='foe'?C.pick(m):near(m.pool,id=>mind.pick(g,m,r,id)));
    const x=play(m,(g.seed^Math.imul(g.n,0x2545f491))>>>0);
    C.after(g,m,x.won);
    out.push({n:g.n,who:m.captain.name,won:x.won,time:x.time,mine:m.mine,foe:m.foe,banner:m.banner.map(b=>[b.family,b.stars,b.n]),done:x.done,left:x.left});
    log?.(g,m,x);
    if (m.last) return {seed,won:x.won,lost:g.lost.length,out,banner:g.banner,band:m.mine};
    mind.look?.(g,r);
    if (C.roomLeft(g)&&g.band.length>1) { const who=near(g.band,id=>mind.give(g,id,r)); if (mind.give(g,who,r)>0) C.giveUp(g,who); }
    const able=[g.hero.id,...g.band].filter(id=>C.can(id).length);
    if (able.length) { const who=near(able,id=>mind.grow(g,id,r)), to=mind.form?near(C.can(who),x=>mind.form(g,x,r)):C.can(who)[Math.floor(r()*C.can(who).length)]; C.evolve(g,who,to); }
  }
}
const mindOf=s=>s.startsWith('only:')?minds.only(s.slice(5)):minds[s];
module.exports={run,minds,mindOf};
if (require.main===module) {
  const [part,parts,runs]=process.argv.slice(2,5).map(Number), bot=process.argv[5], from=+(process.argv[6]||0);
  for (let q=from+part;q<from+runs;q+=parts) console.log(JSON.stringify({bot,...run(5000+q*7919,mindOf(bot))}));
}
