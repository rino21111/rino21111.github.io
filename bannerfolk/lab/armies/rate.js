// Fights between random groups, to read off how many of each fighter are worth the
// same (rate.py): node rate.js PART PARTS FIGHTS SIZE PICKS SEED > out.jsonl
'use strict';
const {R,fight}=require('./load'), [part,parts,fights,size,picks,from]=process.argv.slice(2).map(Number);
for (let q=part;q<fights;q+=parts) {
  const seed=(from||1)*100003+q, rand=R.dice(seed), ids=R.shuffle(R.all,rand), used=new Set(), sides=[[],[]], sum=[0,0];
  // Two sides that should be about even.
  for (const id of ids) {
    if (sum[0]>=picks*size && sum[1]>=picks*size) break;
    const f=R.family(id), n=Math.max(1,Math.round(R.table[id][1]*size)), w=R.worth(id,n); if (used.has(f) || w>picks*size*.6) continue;
    const i=sum[0]<=sum[1]?0:1; used.add(f); sides[i].push({id,n}); sum[i]+=w;
  }
  const r=fight(sides[0],sides[1],seed);
  console.log(JSON.stringify([sides[0].map(g=>[g.id,g.n]),sides[1].map(g=>[g.id,g.n]),+r.margin.toFixed(3),Math.round(r.time),size]));
}
