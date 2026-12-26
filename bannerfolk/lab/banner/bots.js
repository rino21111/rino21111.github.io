// Bots that play the chapters: node lab/banner/bots.js PART PARTS RUNS WHO [FROM]
//   random    anything
//   keep      never gives anybody up
//   first     gives somebody up whenever they can, anybody
//   star      whenever they can, whoever has the most stars
//   ripe      somebody who has a star or more, and nobody else
//   only:x    x first of all, whoever has them, then like star
// CALL says how they use the banner in a battle (callers.js), wise if it does not.
// Where the banner is full they sew over the patch with the fewest stars, if the
// new one has more; unless they say themselves which one (cover).
// All of them but random take stars in the draft and evolve somebody sensibly.
'use strict';
const {F,R,C,P,play}=require('./load'), {plans}=require('./callers'), fam=R.family, CALL=process.env.CALL||'wise';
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
const thin=(g,id)=>{ const l=g.banner.map(x=>x.stars), at=l.indexOf(Math.min(...l)); return R.step(id)>l[at]?at:-1; };
function run(seed,mind,{on=!!process.env.ON,log}={}) {
  const g=C.begin(seed), r=R.dice(seed^0x77), out=[];
  g.hero=mind.hero?near(C.heroes(seed),h=>mind.hero(g,h,r)):C.heroes(seed)[Math.floor(r()*3)];
  for (;g.n<=C.LAST;g.n++) {
    const m=C.meet(g);
    while (m.turn) C.take(m,m.turn==='foe'?C.pick(m):near(m.pool,id=>mind.pick(g,m,r,id)));
    const s=(g.seed^Math.imul(g.n,0x2545f491))>>>0; let x=play(m,s,plans[CALL](R.dice(s^5),false,m)); const once=x.won;
    // A lost battle can be fought again, once a chapter. They keep it for the boss, unless it is the last chance.
    if (!x.won&&m.last&&C.canAgain(g)) { C.again(g); x=play(m,s,plans[CALL](R.dice(s^9),true,m)); }
    C.after(g,m,x.won,x.kept,x.seen);
    out.push({n:g.n,who:m.captain.name,c:m.chapter,won:x.won,once,has:m.won,aides:m.aides.map(a=>a.name),time:x.time,mine:m.mine,foe:m.foe,banner:m.banner.map(b=>[b.family,b.stars,b.n]),done:x.done,left:x.left,used:x.used,kept:m.kept,had:P.hand(m.banner.length+m.won.length+1,m.kept),best:g.best,own:x.seen.own,sudden:x.seen.sudden,stood:x.seen.stood});
    log?.(g,m,x);
    if (C.over(g,m,x.won)&&(!on||m.n===C.LAST)) return {seed,won:x.won,reached:m.chapter,out,banner:g.banner,band:m.mine};
    // To measure the later chapters, a run can go on past a boss that won.
    if (m.last&&!x.won) { g.won.push(m.captain.name); g.lost=[]; }
    mind.look?.(g,r);
    if (g.band.length>1) {
      const who=near(g.band,id=>mind.give(g,id,r));
      if (mind.give(g,who,r)>0) {
        if (C.roomLeft(g)>0) C.giveUp(g,who);
        else { const at=mind.cover?mind.cover(g,who,r):thin(g,who); if (at>=0) C.giveUp(g,who,at); }
      }
    }
    const able=[g.hero.id,...g.band].filter(id=>C.can(id,g).length);
    if (able.length) { const who=near(able,id=>mind.grow(g,id,r)), ways=C.can(who,g), to=mind.form?near(ways,x=>mind.form(g,x,r)):ways[Math.floor(r()*ways.length)]; C.evolve(g,who,to); }
  }
}
const mindOf=s=>s.startsWith('only:')?minds.only(s.slice(5)):minds[s];
module.exports={run,minds,mindOf};
if (require.main===module) {
  const [part,parts,runs]=process.argv.slice(2,5).map(Number), bot=process.argv[5], from=+(process.argv[6]||0);
  for (let q=from+part;q<from+runs;q+=parts) console.log(JSON.stringify({bot,...run(5000+q*7919,mindOf(bot))}));
}
