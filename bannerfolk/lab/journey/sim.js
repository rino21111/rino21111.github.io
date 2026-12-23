// Bots walk the rough journey: node lab/journey/sim.js PART PARTS RUNS [PICK] [KEEP] [ROAD]
// PICK is how they draft (ahead, answer, random). KEEP is who stays and what
// they and the hero become (plan, random). ROAD is which place they go to:
//   new     where the hero learns the most that is new
//   easy    where their band has the best of the lieutenant's kind
//   random  either
// One line per battle.
'use strict';
const {F,R,fight}=require('../draft/load');
require('./journey.js');
const J=F.journeyRules, [part,parts,runs,style='ahead',keeping='plan',road='new']=process.argv.slice(2).map((x,i)=>i<3?+x:x);
// What a form is worth against the lieutenants who could be next.
const worth=(id,next)=>next.reduce((sum,m)=>{
  const taste=m.captain.style, there=[...m.foe,...m.pool].filter(x=>!R.kinds[taste]||R.kind(x)===taste);
  return sum+there.reduce((k,x)=>k+R.beats(id,x)-R.beats(x,id),0)/Math.max(1,there.length);
},0)/next.length+.15*R.prey(id).length;
const kos={}; let falls=[];
F.on('death',(u,by)=>{ if (by?.def) falls.push([u.def.id,u.team,by.def.id,by.team]); });
for (let q=part;q<runs;q+=parts) {
  const seed=5000+q*7919, rand=R.dice(seed), g=J.begin(seed);
  J.choose(g,J.heroes(seed)[Math.floor(rand()*3)]);
  for (;g.n<=J.LAST;) {
    const ways=J.fork(g), gain=m=>road==='random'?rand():road==='easy'?R.edge(m.mine,[...m.foe,...m.pool].filter(x=>R.kind(x)===m.captain.style)):(R.prey(g.hero.id).includes(m.captain.style)?0:2)+.1*R.edge(m.mine,m.foe);
    const m=R.most(ways,gain);
    while (m.turn) {
      const mine=m.turn==='mine', own=mine?m.mine:m.foe, other=mine?m.foe:m.mine;
      R.take(m,mine&&style==='random'?m.pool[Math.floor(rand()*m.pool.length)]:R.pick(mine?style:m.captain.style,m.pool,own,other,m.captain.style,m.size));
    }
    falls=[];
    const won=fight(m.mine,m.foe,seed,'horn',g.n,m), k={};
    for (const [id,team,by,side] of falls) if (team!==side) { const key=(side?'':'their ')+by; k[key]=(k[key]||0)+1; }
    console.log(JSON.stringify({q,n:g.n,at:m.place,who:m.captain.name,style,keeping,road,won,edge:R.edge(m.mine,m.foe),stars:[m.mine,m.foe].map(l=>l.reduce((s,x)=>s+R.step(x),0)),hero:g.hero.id,learned:g.hero.learned.length,heroKos:k[g.hero.id]||0,mine:falls.filter(f=>f[1]===0).length,theirs:falls.filter(f=>f[1]===1).length,bossKos:k['their '+m.captain.id]||0,aides:m.aides.length,size:[m.mine.length,m.foe.length]}));
    if (g.n===J.LAST) break;
    J.after(g,m,won,k);
    const {seats,budget}=J.room(g,won), next=J.fork({...g,n:g.n+1});
    const grow=id=>{ const l=R.paths(id); return !l.length?id:keeping==='random'?l[Math.floor(rand()*l.length)]:R.most(l,x=>worth(x,next)); };
    const hero=grow(g.hero.id), plans=m.mine.filter(id=>id!==g.hero.id).map(id=>({id,to:grow(id),cost:R.cost(id)}));
    for (const p of plans) p.worth=keeping==='random'?rand():worth(p.to,next)+.25*R.step(p.to);
    let top=[], best=-1;
    for (let b=0;b<1<<plans.length;b++) {
      const l=plans.filter((_,i)=>b>>i&1);
      if (l.length>seats || l.reduce((s,p)=>s+p.cost,0)>budget) continue;
      const v=l.reduce((s,p)=>s+p.worth,0); if (v>best) { best=v; top=l; }
    }
    J.leave(g,m,hero,top.map(p=>p.to));
  }
  R.hero=null;
}
