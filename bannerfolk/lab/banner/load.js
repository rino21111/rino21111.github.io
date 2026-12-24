// The chapter in Node, on top of the draft's battles (lab/draft/load.js).
// play(m) fights a match out and says who won, how long it took and what every
// patch did.
'use strict';
const {F,R,fight}=require('../draft/load');
require('../journey/roster.js'); require('./strength.js');
for (const id in F.strength) R.table[id][2]=F.strength[id];
Object.assign(R.law,{beat:1,take:1,pull:0});
let C=null;
// Rating the forms needs none of the rest.
if (!process.env.BARE) { require('./patches.js'); try { require('./even.js'); } catch (_) { /* Not evened yet. */ } require('./chapter.js'); C=F.chapterRules; }
function play(m,seed) {
  const won=fight(m.mine,[...m.crew,...m.foe],seed,null,m.n,m), us=F.world.units;
  return {won,time:F.world.time,done:{...F.patches.done},left:us.filter(u=>u.alive&&u.team===1&&u.tag).length,foes:us.filter(u=>u.alive&&u.side!==1).length};
}
module.exports={F,R,C,P:F.patches,fight,play};
