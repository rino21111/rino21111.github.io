// Bots walk the rough journey: node lab/journey/sim.js PART PARTS RUNS WHO [SIGN]
// WHO is what they think of at every choice (who to call, who stays, who evolves
// into what, and where to go):
//   today     only the next battle: who beats whom, and stars
//   both      the next battle, and what the band does for itself
//   ahead     only the band
//   random    nothing
// SIGN makes them take that banner. One line per battle.
'use strict';
const {F,R,fight}=require('../draft/load');
require('./signs.js'); require('./journey.js');
const J=F.journeyRules, G=F.signs, [part,parts,runs]=process.argv.slice(2,5).map(Number), bot=process.argv[5]||'both', only=process.argv[6];
const env=(k,d)=>+(process.env[k]||d);
const care={today:[1,0],both:[1,env('W',1)],ahead:[0,1],random:[0,0]}[bot];
const kos={}; let falls=[];
F.on('death',(u,by)=>{ if (by?.def) falls.push([u.def.id,u.team,by.def.id,by.team]); });
const fam=R.family, only1=(list,f)=>R.most(list,f);
// Who they would meet next: the kinds each lieutenant ahead is after.
const against=(id,next)=>next.reduce((sum,m)=>{
  if (m.last) return sum;
  const there=[...m.foe,...m.pool].filter(x=>R.kind(x)===m.captain.style);
  return sum+there.reduce((k,x)=>k+R.beats(id,x)-R.beats(x,id),0)/Math.max(1,there.length);
},0)/next.length;
for (let q=part;q<runs;q+=parts) {
  const seed=5000+q*7919, rand=R.dice(seed), g=J.begin(seed);
  J.carry(g,only||J.banners(seed)[Math.floor(rand()*3)]);
  // The hero who does the most with the banner, for those who think ahead.
  const heroes=J.heroes(seed), hero=heroes[Math.floor(rand()*3)];
  J.choose(g,hero);
  for (;g.n<=J.LAST;) {
    const ways=J.fork(g), noise=()=>rand()*.01;
    const m=J.open(only1(ways,m=>{ if (bot==='random') return rand(); J.open(m); const base=G.engine(m.mine);
      let v=care[0]*.25*R.edge(m.mine,[...m.foe,...m.pool].filter(x=>R.kind(x)===m.captain.style))/3+(R.prey(g.hero.id).includes(m.captain.style)?0:.5);
      if (m.teaches) { const f=fam(g.hero.id), old=m.has[f]; m.has[f]=[...old,G.lesson[m.teaches]]; v+=care[1]*(G.engine(m.mine)-base); m.has[f]=old; }
      return v+noise(); }));
    // What a band could do for itself, counting what the unevolved may learn yet.
    const could=band=>{ let v=G.engine(band); if (m.last) return v; for (const id of band) if (R.step(id)<2 && id!==g.hero.id) { const f=fam(id), old=m.has[f]; let best=v; for (const x of R.next(id)) { m.has[f]=[...J.has(m,id),G.lesson[x]]; best=Math.max(best,G.engine(band)); } if (old) m.has[f]=old; else delete m.has[f]; v+=.35*(best-v); } return v; };
    while (m.turn) {
      if (m.turn==='foe') { R.take(m,J.pick(m)); continue; }
      const now=care[1]?could(m.mine):0, left=m.pool;
      R.take(m,only1(left,id=>bot==='random'?rand():care[0]*((m.last?0:R.edge([id],m.foe)+.3*R.edge([id],left.filter(x=>R.kind(x)===m.captain.style)))+1.2*R.step(id))+care[1]*(could([...m.mine,id])-now)+noise()));
    }
    falls=[]; J.open(m);
    const won=fight(m.mine,m.foe,seed,G.signs[g.sign].banner,g.n,m), k={}, T=G.tally;
    for (const [id,team,by,side] of falls) if (team!==side) { const key=(side?'':'their ')+by; k[key]=(k[key]||0)+1; }
    const sum=(o,f)=>Object.values(o).reduce((s,x)=>s+x[f],0);
    console.log(JSON.stringify({q,n:g.n,bot,sign:g.sign,at:m.place,who:m.captain.name,won,edge:R.edge(m.mine,m.foe),engine:+G.engine(m.mine).toFixed(1),theirs:+G.engine(m.foe).toFixed(1),bursts:[sum(T.mine,'n'),sum(T.foe,'n')],stars:[m.mine,m.foe].map(l=>l.reduce((s,x)=>s+R.step(x),0)),top:m.mine.filter(x=>R.step(x)===3).length,hero:g.hero.id,learned:g.hero.learned.length,heroKos:k[g.hero.id]||0,kos:falls.filter(f=>f[1]===0).length,fell:falls.filter(f=>f[1]===1).length,aides:m.aides.length,time:+F.world.time.toFixed(0)}));
    if (g.n===J.LAST) break;
    J.after(g,m,won,k);
    const {seats,evolve}=J.room(g,won), ahead=J.fork({...g,n:g.n+1,rest:[]});
    const heroes=J.can(g,g.hero.id), heroTo=heroes.length?only1(heroes,id=>bot==='random'?rand():care[0]*against(id,ahead)+noise()):g.hero.id;
    // Every way to keep and evolve them, one choice at a time, best first.
    const heroHas=g.has[g.hero.family], book={[g.hero.family]:heroHas}, old=J.has;
    const value=stay=>{ if (bot==='random') return rand(); G.book={...book,...Object.fromEntries(stay.map(([id,to])=>[fam(id),to===id?old(m,id):[...old(m,id),G.lesson[to]]]))};
      return care[0]*stay.reduce((s,[,to])=>s+1.5*against(to,ahead)+1.2*R.step(to),0)+care[1]*G.engine([heroTo,...stay.map(([,to])=>to)]); };
    let stay=[], used=0;
    while (stay.length<seats) {
      let best=null, top=-1e9;
      for (const id of m.mine) if (fam(id)!==g.hero.family && !stay.some(([x])=>x===id)) for (const to of [id,...(used<evolve?J.can(g,id):[])]) { const v=value([...stay,[id,to]])-(to!==id&&care[1]?.4:0)+noise(); if (v>top) { top=v; best=[id,to]; } }
      if (!best) break; stay.push(best); if (best[0]!==best[1]) used++;
    }
    // Spend what is left of tonight on whoever gains the most.
    while (used<evolve) {
      let best=null, top=value(stay);
      stay.forEach(([id,to],i)=>{ if (id===to) for (const x of J.can(g,id)) { const v=value(stay.map((p,j)=>j===i?[id,x]:p))+noise(); if (v>top||!best) { top=v; best=[i,x]; } } });
      if (!best) break; stay=stay.map((p,j)=>j===best[0]?[p[0],best[1]]:p); used++;
    }
    J.leave(g,m,heroTo,stay);
  }
  J.open(null);
}
