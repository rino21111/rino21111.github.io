// Bots play the rough draft: node lab/draft/season.js PART PARTS SEASONS STYLE [KEEP]
// STYLE is how the player picks (ahead, answer, random). KEEP is who stays and
// what they become:
//   plan    whoever is best against the next two captains, down the path that
//           helps the most
//   vets    whoever has come furthest, then the best of the rest
//   fresh   as many as possible, the newest first
//   paths   keeps the same fighters as plan, down any path at random
//   random  anyone they can afford, down any path
//   none    nobody
// One line per match.
'use strict';
const {R,fight}=require('./load');
const [part,parts,seasons,style,keeping='plan']=process.argv.slice(2).map((x,i)=>i<3?+x:x);
// How much a form is worth against the two captains to come, going by their
// tastes alone: who it beats, and who would beat it.
function good(id,n,seed) {
  return [1,.6].reduce((sum,w,i)=>{
    const taste=R.captain(n+1+i,seed).style;
    if (!R.kinds[taste]) return sum+w*.35*R.prey(id).length;
    const there=R.all.filter(x=>R.kind(x)===taste);
    return sum+w*(R.prey(id).includes(taste)-there.filter(x=>R.beats(x,id)).length/there.length+.2*R.prey(id).length);
  },0);
}
function keep(squad,n,seed,rand) {
  if (keeping==='none') return [];
  const grow=id=>R.paths(id).length?R.paths(id):[id], best=l=>l.reduce((a,b)=>good(b,n,seed)>good(a,n,seed)?b:a);
  const plans=squad.map(id=>({id,to:best(grow(id))}));
  for (const p of plans) p.worth=keeping==='random'?rand():good(p.to,n,seed)*(keeping==='vets'||keeping==='fresh'?.1:1)+(keeping==='vets'?5**R.step(p.id):keeping==='fresh'?9-3*R.step(p.id):.25*R.step(p.to));
  let top=[], most=-1;
  for (let m=0;m<1<<plans.length;m++) {
    const l=plans.filter((_,i)=>m>>i&1);
    if (l.length>R.SEATS || l.reduce((k,p)=>k+R.cost(p.id),0)>R.budget(n)) continue;
    const v=l.reduce((k,p)=>k+p.worth,0); if (v>most) { most=v; top=l; }
  }
  if (keeping==='paths' || keeping==='random') for (const p of top) p.to=grow(p.id)[Math.floor(rand()*grow(p.id).length)];
  return top;
}
for (let q=part;q<seasons;q+=parts) {
  const seed=9000+q*7919, rand=R.dice(seed);
  let kept=[], released=[];
  for (let n=1;n<=12;n++) {
    const m=R.match(n,kept,released,seed);
    while (m.turn) {
      const mine=m.turn==='mine', own=mine?m.mine:m.foe, other=mine?m.foe:m.mine;
      R.take(m,mine && style==='random'?m.pool[Math.floor(rand()*m.pool.length)]:R.pick(mine?style:m.captain.style,m.pool,own,other,m.captain.style));
    }
    const win=fight(m.mine,m.foe,seed,'horn',n,m), steps=l=>l.reduce((k,id)=>k+R.step(id),0);
    console.log(JSON.stringify({q,n,style,keeping,win,edge:R.edge(m.mine,m.foe),stars:steps(m.mine)-steps(m.foe),mine:m.mine,kept}));
    if (!win) break;
    const plans=keep(m.mine,n,seed,rand);
    kept=plans.map(p=>p.to); released=m.mine.filter(id=>!plans.some(p=>p.id===id));
  }
}
