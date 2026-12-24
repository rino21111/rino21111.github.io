// Bots walk the rough journey: node lab/journey/sim.js PART PARTS RUNS WHO [SIGN]
// WHO is what they think of at every choice (who to call, who stays, who evolves
// into what, and where to go):
//   today     who beats whom in the next battle, and stars. At the boss, nobody it
//             resists
//   now       the next battle, as well as it can be played: who beats whom, stars
//             and what the band does for itself
//   plan      the next battle, and what will still be worth something at the boss
//   random    nothing
// SIGN makes them take that banner. One line per battle. STOP, LEARN and PRIZE
// make them take that whenever they can. ON=1 lets them go on after a boss beat them.
'use strict';
const {F,R,fight}=require('../draft/load');
require('./roster.js'); require('./signs.js'); require('./journey.js');
const J=F.journeyRules, G=F.signs, [part,parts,runs]=process.argv.slice(2,5).map(Number), bot=process.argv[5]||'plan', only=process.argv[6];
const env=(k,d)=>+(process.env[k]||d), WINS=env('WINS',0), TOUGH=env('TOUGH',2), ON=env('ON',0), FROM=env('FROM',0), {STOP,LEARN,PRIZES}=process.env;
// How much they care for: who beats whom, the band as it is, the band at the boss.
const KILL=env('KILL',2), care={today:[1,0,0],now:[1,1,0],plan:[1,1,env('W',1)],random:[0,0,0]}[bot];
let falls=[];
F.on('death',(u,by)=>{ if (by?.def) falls.push([u.def.id,u.team,by.def.id,by.team]); });
const fam=R.family, rnd=bot==='random';
// Who they would meet next: the kinds each lieutenant ahead is after.
const against=(id,next)=>next.reduce((sum,m)=>{
  if (m.last) return sum+J.versus(m,id)/Math.max(1,m.foe.length)-G.tough(R.kind(id));
  if (m.type!=='draft') return sum;
  const there=[...m.foe,...m.pool].filter(x=>R.kind(x)===m.captain.style);
  return sum+there.reduce((k,x)=>k+R.beats(id,x)-R.beats(x,id),0)/Math.max(1,there.length);
},0)/next.length;
for (let q=FROM+part;q<FROM+runs;q+=parts) {
  const seed=5000+q*7919, rand=R.dice(seed), g=J.begin(seed,WINS), noise=()=>rand()*.01;
  J.carry(g,only||J.banners(g)[Math.floor(rand()*3)]);
  J.choose(g,R.most(J.heroes(seed),h=>rand()-(care[2]&&g.bosses.some(b=>b.kinds.includes(R.kind(h.id)))?1:0)));
  let clock=0, picks=0;
  // What a band is worth in the battle at hand, and at the boss.
  const worth=(band,last)=>{
    const weak=id=>G.tough(R.kind(id))?!last&&R.next(id).some(x=>!G.tough(R.kind(x)))?.5:1:0;
    const gate=care[2]||last&&care[1]?KILL*G.engine(band,true,last?0:Math.ceil((J.PER-J.part(g.n)-1)*.7))-TOUGH*band.reduce((s,id)=>s+weak(id),0):0;
    return last?gate:care[1]*KILL*G.engine(band)+care[2]*gate;
  };
  const learning=(m,t,band=m.mine)=>{ const f=fam(g.hero.id), old=m.has[f], base=worth(band,m.last); m.has[f]=[...old,t]; const v=worth(band,m.last)-base; m.has[f]=old; return v; };
  for (;g.n<=J.LAST;) {
    const m=J.open(R.most(J.fork(g),m=>{ if (rnd) return rand(); J.open(m);
      if (m.type==='recruit') return STOP===m.type?99:care[1]?1.5:rand()*2;
      if (m.type==='train') return STOP===m.type?99:care[1]?1.2:rand()*2;
      if (m.type==='shrine') return STOP===m.type?99:care[1]?learning(m,m.teaches):rand()*2;
      if (m.last) return 0;
      return care[0]*(.25*R.edge(m.mine,[...m.foe,...m.pool].filter(x=>R.kind(x)===m.captain.style))/3+(R.prey(g.hero.id).includes(m.captain.style)?0:.5))+learning(m,G.lesson[m.teaches])+noise(); }));
    // Everyone's best form tonight, for a stop in the yard.
    const evolveOne=()=>{
      let best=null, top=-1e9; const ids=g.band.filter(id=>J.can(g,id).length);
      for (const id of ids) for (const to of J.can(g,id)) { const f=fam(id), old=m.has[f]; m.has[f]=[...J.has(m,id),G.lesson[to]]; const v=rnd?rand():worth(m.mine.map(x=>x===id?to:x))+noise(); m.has[f]=old; if (v>top) { top=v; best=[id,to]; } }
      J.leave(g,m,g.hero.id,g.band.map(id=>best&&id===best[0]?best:[id,id]));
    };
    if (m.type==='train') { g.log.push({n:g.n,type:m.type,place:m.place}); evolveOne(); continue; }
    if (m.type==='shrine') { g.log.push({n:g.n,type:m.type,place:m.place}); J.learn(g,m,'mark'); J.onward(g); continue; }
    // Counting what the unevolved may learn yet.
    const could=band=>{ let v=worth(band,m.last); if (m.last || rnd) return v; for (const id of band) if (R.step(id)<J.cap(g.n) && id!==g.hero.id) { const f=fam(id), old=m.has[f]; let best=v; for (const x of R.next(id)) { m.has[f]=[...J.has(m,id),G.lesson[x]]; best=Math.max(best,worth(band)); } if (old) m.has[f]=old; else delete m.has[f]; v+=.35*(best-v); } return v; };
    while (m.turn) {
      if (m.turn==='foe') { J.take(m,J.pick(m)); continue; }
      const base=could(m.mine), left=m.pool; picks++;
      J.take(m,R.most(left,id=>rnd?rand():(m.last?care[0]*J.versus(m,id)-(care[1]?0:TOUGH*G.tough(R.kind(id))):care[0]*(R.edge([id],m.foe)+(m.captain?.3*R.edge([id],left.filter(x=>R.kind(x)===m.captain.style)):0)))+1.2*R.step(id)+could([...m.mine,id])-base+noise()));
    }
    falls=[]; J.open(m);
    const won=fight(m.mine,m.foe,seed,G.signs[g.sign].banner,g.n,m), k={}, T=G.tally;
    for (const [id,team,by,side] of falls) if (team!==side) { const key=(side?'':'their ')+by; k[key]=(k[key]||0)+1; }
    const sum=(o,f)=>Object.values(o).reduce((s,x)=>s+x[f],0), bursts=Object.fromEntries(Object.entries(T.mine).map(([s,x])=>[s,x.n])), F_=F.world.time; clock+=F_;
    console.log(JSON.stringify({q,n:g.n,type:m.type,bot,sign:g.sign,boss:J.boss(g),grown:g.grown,at:m.place,who:m.captain?.name,won,size:[m.mine.length,m.foe.length],edge:R.edge(m.mine,m.foe),engine:+G.engine(m.mine,m.last).toFixed(1),bursts:[sum(T.mine,'n'),sum(T.foe,'n')],by:bursts,stars:[m.mine,m.foe].map(l=>l.reduce((s,x)=>s+R.step(x),0)),tough:m.mine.filter(x=>G.tough(R.kind(x))).length,hero:g.hero.id,learned:g.hero.learned.length,marks:g.has[g.hero.family].length,heroKos:k[g.hero.id]||0,bossKos:m.captain&&k['their '+m.captain.id]||0,kos:falls.filter(f=>f[1]===0).length,fell:falls.filter(f=>f[1]===1).length,aides:m.aides.length,stops:g.log.filter(x=>x.type!=='draft'&&x.type!=='boss').map(x=>x.type[0]+(x.won===false?'-':'')).join(''),prize:g.prized,time:+F_.toFixed(0),clock:+clock.toFixed(0),picks}));
    if (m.last && (g.n===J.LAST || !won && !ON)) break;
    J.after(g,m,won,k,bursts);
    if (m.type==='recruit') { J.onward(g); continue; }
    if (m.type==='draft') {
      const o=J.offers(g,m,won), mark=G.lesson[m.teaches];
      J.open(m); J.learn(g,m,o.length>1&&(LEARN?LEARN==='kind':rnd?rand()<.5:!care[1]||learning(m,mark)<.8)?'kind':'mark');
    }
    if (m.last) { g.prized=PRIZES||J.prizes(g)[Math.floor(rand()*3)]; J.prize(g,g.prized); }
    const {seats,evolve}=J.room(g), stops=J.type(g.n+1)==='stop', ahead=J.fork({...g,n:g.n+(stops?2:1)}), last=ahead[0].last;
    G.grown=g.grown; G.vale=J.boss(g,g.n+1);
    const book={[g.hero.family]:g.has[g.hero.family]}, forms=J.can(g,g.hero.id);
    const value=stay=>{ if (rnd) return rand(); G.book={...book,...Object.fromEntries(stay.map(([id,to])=>[fam(id),to===id?J.has(m,id):[...J.has(m,id),G.lesson[to]]]))};
      return stay.reduce((s,[,to])=>s+care[0]*1.5*against(to,ahead)+1.2*R.step(to),0)+worth([heroTo,...stay.map(([,to])=>to)],last); };
    const heroTo=forms.length?R.most(forms,id=>rnd?rand():care[0]*against(id,ahead)-(care[2]&&G.tough(R.kind(id))?TOUGH:0)+noise()):g.hero.id;
    // Every way to keep and evolve them, one choice at a time, best first.
    let stay=[], used=0;
    while (stay.length<seats) {
      let best=null, top=-1e9;
      for (const id of m.mine) if (fam(id)!==g.hero.family && !stay.some(([x])=>x===id)) for (const to of [id,...(used<evolve?J.can(g,id):[])]) { const v=value([...stay,[id,to]])-(to!==id&&!rnd?.4:0)+noise(); if (v>top) { top=v; best=[id,to]; } }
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
