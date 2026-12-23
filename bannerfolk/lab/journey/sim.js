// Bots walk the rough journey: node lab/journey/sim.js PART PARTS RUNS WHO [SIGN]
// WHO is what they think of at every choice (who to call, who stays, who evolves
// into what, and where to go):
//   today     who beats whom in the next battle, and stars
//   now       the next battle, as well as it can be played: who beats whom, stars
//             and what the band does for itself
//   plan      the next battle, and what will still be worth something at the gate
//   ahead     only the gate
//   random    nothing
// SIGN makes them take that banner. One line per battle. GATE=1 makes up how the
// battles on the road went, so only the last one is fought.
'use strict';
const {F,R,fight}=require('../draft/load');
require('./signs.js'); require('./journey.js');
const J=F.journeyRules, G=F.signs, [part,parts,runs]=process.argv.slice(2,5).map(Number), bot=process.argv[5]||'plan', only=process.argv[6];
const env=(k,d)=>+(process.env[k]||d), GATE=env('GATE',0), WINS=env('WINS',0), TOUGH=env('TOUGH',2);
// How much they care for: who beats whom, the band as it is, the band at the gate.
const KILL=env('KILL',2), care={today:[1,0,0],now:[1,1,0],plan:[1,1,env('W',1)],ahead:[0,0,1],random:[0,0,0]}[bot];
let falls=[];
F.on('death',(u,by)=>{ if (by?.def) falls.push([u.def.id,u.team,by.def.id,by.team]); });
const fam=R.family;
// Who they would meet next: the kinds each lieutenant ahead is after.
const against=(id,next)=>next.reduce((sum,m)=>{
  if (m.last) return sum;
  const there=[...m.foe,...m.pool].filter(x=>R.kind(x)===m.captain.style);
  return sum+there.reduce((k,x)=>k+R.beats(id,x)-R.beats(x,id),0)/Math.max(1,there.length);
},0)/next.length;
for (let q=part;q<runs;q+=parts) {
  const seed=5000+q*7919, rand=R.dice(seed), g=J.begin(seed,WINS), noise=()=>rand()*.01;
  J.carry(g,only||J.banners(g)[Math.floor(rand()*3)]);
  J.choose(g,R.most(J.heroes(seed),h=>rand()-(care[2]&&g.vale.kinds.includes(R.kind(h.id))?1:0)));
  // What a band is worth in the battle at hand, and at the gate.
  const worth=(band,last)=>{
    const weak=id=>G.tough(R.kind(id))?!last&&R.next(id).some(x=>!G.tough(R.kind(x)))?.5:1:0;
    const gate=care[2]||last&&care[1]?KILL*G.engine(band,true,last?0:J.LAST-g.n)-TOUGH*band.reduce((s,id)=>s+weak(id),0):0;
    return last?gate:care[1]*KILL*G.engine(band)+care[2]*gate;
  };
  for (;g.n<=J.LAST;) {
    const m=J.open(R.most(J.fork(g),m=>{ if (bot==='random') return rand(); J.open(m); const base=worth(m.mine,m.last);
      let v=care[0]*(.25*R.edge(m.mine,[...m.foe,...m.pool].filter(x=>R.kind(x)===m.captain.style))/3+(R.prey(g.hero.id).includes(m.captain.style)?0:.5));
      if (m.teaches) { const f=fam(g.hero.id), old=m.has[f]; m.has[f]=[...old,G.lesson[m.teaches]]; v+=worth(m.mine)-base; m.has[f]=old; }
      return v+noise(); }));
    // Counting what the unevolved may learn yet.
    const could=band=>{ let v=worth(band,m.last); if (m.last || bot==='random') return v; for (const id of band) if (R.step(id)<2 && id!==g.hero.id) { const f=fam(id), old=m.has[f]; let best=v; for (const x of R.next(id)) { m.has[f]=[...J.has(m,id),G.lesson[x]]; best=Math.max(best,worth(band)); } if (old) m.has[f]=old; else delete m.has[f]; v+=.35*(best-v); } return v; };
    while (m.turn) {
      if (m.turn==='foe') { R.take(m,J.pick(m)); continue; }
      const base=could(m.mine), left=m.pool;
      R.take(m,R.most(left,id=>bot==='random'?rand():(m.last?0:care[0]*(R.edge([id],m.foe)+.3*R.edge([id],left.filter(x=>R.kind(x)===m.captain.style))))+1.2*R.step(id)+could([...m.mine,id])-base+noise()));
    }
    falls=[]; J.open(m);
    const real=m.last||!GATE, won=real?fight(m.mine,m.foe,seed,G.signs[g.sign].banner,g.n,m):R.dice(seed^g.n*977)()<.7, k={}, T=G.tally;
    for (const [id,team,by,side] of falls) if (team!==side) { const key=(side?'':'their ')+by; k[key]=(k[key]||0)+1; }
    const sum=(o,f)=>Object.values(o).reduce((s,x)=>s+x[f],0), guess=G.pairs(m.mine), bursts=real?Object.fromEntries(Object.entries(T.mine).map(([s,x])=>[s,x.n])):Object.fromEntries(Object.entries(guess).map(([s,x])=>[s,Math.round(x)]));
    if (real) console.log(JSON.stringify({q,n:g.n,bot,sign:g.sign,vale:g.vale,grown:g.grown,guess:guess,at:m.place,who:m.captain.name,won,edge:R.edge(m.mine,m.foe),engine:+G.engine(m.mine,m.last).toFixed(1),theirs:+G.engine(m.foe).toFixed(1),bursts:[sum(T.mine,'n'),sum(T.foe,'n')],by:bursts,stars:[m.mine,m.foe].map(l=>l.reduce((s,x)=>s+R.step(x),0)),top:m.mine.filter(x=>R.step(x)===3).length,tough:m.mine.filter(x=>G.tough(R.kind(x))).length,hero:g.hero.id,learned:g.hero.learned.length,heroKos:k[g.hero.id]||0,kos:falls.filter(f=>f[1]===0).length,fell:falls.filter(f=>f[1]===1).length,aides:m.aides.length,time:+F.world.time.toFixed(0)}));
    if (g.n===J.LAST) break;
    J.after(g,m,won,k,bursts);
    const {seats,evolve}=J.room(g,won), ahead=J.fork({...g,n:g.n+1,rest:[]}), last=ahead[0].last;
    G.grown=g.grown; G.vale=g.vale;
    const value=stay=>{ if (bot==='random') return rand(); G.book={...book,...Object.fromEntries(stay.map(([id,to])=>[fam(id),to===id?J.has(m,id):[...J.has(m,id),G.lesson[to]]]))};
      return stay.reduce((s,[,to])=>s+care[0]*(last?0:1.5*against(to,ahead))+1.2*R.step(to),0)+worth([heroTo,...stay.map(([,to])=>to)],last); };
    const book={[g.hero.family]:g.has[g.hero.family]}, forms=J.can(g,g.hero.id);
    const heroTo=forms.length?R.most(forms,id=>bot==='random'?rand():care[0]*against(id,ahead)-(care[2]&&G.tough(R.kind(id))?TOUGH:0)+noise()):g.hero.id;
    // Every way to keep and evolve them, one choice at a time, best first.
    let stay=[], used=0;
    while (stay.length<seats) {
      let best=null, top=-1e9;
      for (const id of m.mine) if (fam(id)!==g.hero.family && !stay.some(([x])=>x===id)) for (const to of [id,...(used<evolve?J.can(g,id):[])]) { const v=value([...stay,[id,to]])-(to!==id&&bot!=='random'?.4:0)+noise(); if (v>top) { top=v; best=[id,to]; } }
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
