// How strong each form is overall: node lab/draft/rate.js PART PARTS FIGHTS [FROM]
// Random squads fight without a banner. rate.py reads the results and evens
// everyone out.
'use strict';
const {R,fight}=require('./load'),[part,parts,fights,from=0]=process.argv.slice(2).map(Number);
for (let q=from+part;q<from+fights;q+=parts) {
  const seen=new Set(), all=R.shuffle(R.all,R.dice(q*7919+11)).filter(id=>!seen.has(R.family(id)) && seen.add(R.family(id)));
  const mine=all.slice(0,R.SQUAD), foe=all.slice(R.SQUAD,2*R.SQUAD);
  console.log(JSON.stringify({mine,foe,edge:R.edge(mine,foe),win:fight(mine,foe,q*7919,null,1,{even:true})}));
}
