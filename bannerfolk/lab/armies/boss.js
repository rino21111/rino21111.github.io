// How much each kind of fighter is worth against every boss, from random armies
// that meet it with an army of its own: node boss.js PART PARTS FIGHTS [SEED] > out.jsonl
'use strict';
const {R,fight}=require('./load'), [part,parts,fights,from]=process.argv.slice(2).map(Number);
const bosses=[['ogre_stomper',2,3],['medusa_gazer',2,3],['hydra_great',4,4],['drg_comet',4,4]];
for (let q=part;q<fights;q+=parts) {
  const seed=(from||1)*70001+q, rand=R.dice(seed), [id,size,groups]=bosses[Math.floor(q/parts)%bosses.length], used=new Set([R.family(id),'knight']), ids=R.shuffle(R.all.filter(x=>R.fits(x,size)&&R.step(x)<(size>2?3:2)),rand);
  const side=n=>{ const l=[]; while (l.length<n) { const id=ids.pop(), f=R.family(id); if (!used.has(f)) { used.add(f); l.push({id,n:R.count(id,size)}); } } return l; };
  const star=l=>l.reduce((s,g)=>s+R.worth(g.id,g.n,size)/size,0), mine=side(size>2?7:6), foe=side(size>2?6:5);
  // Whoever is short gets it from their leader.
  const boss=groups, hero=Math.max(.5,star(foe)+boss-star(mine)), lead=(id,g)=>({id,might:R.might(id,g*size),size:1.4});
  const r=fight(mine,foe,seed,{hero:lead('knight',Math.min(hero,4)),captain:lead(id,boss)});
  console.log(JSON.stringify([id,mine.map(g=>[R.kind(g.id),g.id,+(R.worth(g.id,g.n,size)/size).toFixed(2)]),+star(foe).toFixed(2),boss,+Math.min(hero,4).toFixed(2),+r.margin.toFixed(3),Math.round(r.time)]));
}
