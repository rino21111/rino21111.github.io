// Bots play the rough draft: node lab/draft/season.js PART PARTS SEASONS STYLE [KEEP]
// STYLE is how the player picks (ahead, answer, random). KEEP is who stays:
// next (whoever is best against the next captain's taste), vets (whoever has
// the most stars) or none. One line per match.
'use strict';
const {R,fight}=require('./load');
const [part,parts,seasons,style,keeping='next']=process.argv.slice(2).map((x,i)=>i<3?+x:x);
function keep(squad,stars,n) {
  if (keeping==='none') return [];
  const taste=R.captain(n+1).style, of=id=>stars[id]||0;
  const good=id=>keeping==='vets'?of(id):of(id)*.3+(R.prey(id)===taste)-R.all.some(x=>R.kind(x)===taste && R.beats(x,id));
  let left=R.BUDGET; const out=[];
  for (const id of squad.slice().sort((a,b)=>good(b)-good(a))) if (R.cost(of(id))<=left) { left-=R.cost(of(id)); out.push(id); }
  return out;
}
for (let q=part;q<seasons;q+=parts) {
  const seed=9000+q*7919, rand=R.dice(seed);
  let kept=[], released=[], stars={};
  for (let n=1;n<=12;n++) {
    const m=R.match(n,kept,released,seed);
    Object.assign(m.stars,stars);
    while (m.turn) {
      const mine=m.turn==='mine', own=mine?m.mine:m.foe, other=mine?m.foe:m.mine;
      R.take(m,mine && style==='random'?m.pool[Math.floor(rand()*m.pool.length)]:R.pick(mine?style:m.captain.style,m.pool,own,other,m.captain.style));
    }
    const win=fight(m.mine,m.foe,seed,'horn',n,m), sum=l=>l.reduce((k,id)=>k+(m.stars[id]||0),0);
    console.log(JSON.stringify({q,n,style,keeping,win,edge:R.edge(m.mine,m.foe),stars:sum(m.mine)-sum(m.foe)}));
    if (!win) break;
    kept=keep(m.mine,m.stars,n);
    released=m.mine.filter(id=>!kept.includes(id));
    stars=Object.fromEntries(kept.map(id=>[id,Math.min(3,(m.stars[id]||0)+1)]));
  }
}
