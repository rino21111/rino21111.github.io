// One draft and one fight, for bots that pick in set ways:
// node lab/draft/duel.js PART PARTS DRAFTS YOU,YOU,... [MATCH]
// "same" takes whoever stands highest on one fixed list, whatever happens.
// FAVOURITES is that list, a JSON file of fighters and how good they are.
'use strict';
const {R,fight}=require('./load'),[part,parts,drafts,styles,n=1]=process.argv.slice(2).map((x,i)=>i===3?x.split(','):+x);
const liked=process.env.FAVOURITES?JSON.parse(require('fs').readFileSync(process.env.FAVOURITES)):{};
for (let q=part;q<drafts;q+=parts) for (const you of styles) {
  const seed=70000+q*7919, rand=R.dice(seed), m=R.match(+n+q%5,[],[],seed);
  m.foe=[]; m.stars={}; if (m.pool.length<14) m.pool.push(...R.shuffle(R.all.filter(id=>!m.pool.includes(id)),rand).slice(0,14-m.pool.length));
  while (m.turn) {
    const mine=m.turn==='mine', own=mine?m.mine:m.foe, other=mine?m.foe:m.mine;
    R.take(m,!mine?R.pick(m.captain.style,m.pool,own,other):you==='random'?m.pool[Math.floor(rand()*m.pool.length)]
      :you==='same'?m.pool.slice().sort((a,b)=>liked[b]-liked[a])[0]:R.pick(you,m.pool,own,other,m.captain.style));
  }
  console.log(JSON.stringify({q,you,foe:m.captain.name,edge:R.edge(m.mine,m.foe),win:fight(m.mine,m.foe,seed)}));
}
