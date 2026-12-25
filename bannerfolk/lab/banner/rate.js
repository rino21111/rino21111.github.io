// How strong every form in the chapter is: node lab/banner/rate.js ROUNDS FIGHTS
// Random teams fight with nobody's patches. After every round each form is moved
// against how much it helped, and strength.js is written again.
'use strict';
const fs=require('fs'), path=require('path'), {fork}=require('child_process'), file=path.join(__dirname,'strength.js');
const SIZE=6, SPEED=.7;
if (process.argv[2]==='part') {
  process.env.BARE=1;
  const {R,fight}=require('./load'), [from,to,step]=process.argv.slice(3).map(Number), out=[];
  for (let q=from;q<to;q+=step) {
    const seen=new Set(), all=R.shuffle(Object.keys(FO.strength),R.dice(q*7919+11)).filter(id=>!seen.has(R.family(id)) && seen.add(R.family(id)));
    const mine=all.slice(0,SIZE), foe=all.slice(SIZE,2*SIZE);
    out.push([mine,foe,fight(mine,foe,q*7919,null,1,{even:true})?1:0]);
  }
  process.send(out); process.exit();
}
const [rounds,fights,CORES=4]=process.argv.slice(2).map(Number);
const start=+(process.env.FROM||0), read=()=>{ global.window=undefined; const FO={}; new Function('window','global',fs.readFileSync(file,'utf8'))(undefined,{FO}); return FO.strength; };
const play=from=>Promise.all(Array.from({length:CORES},(_,i)=>new Promise(ok=>fork(__filename,['part',from+i,from+fights,CORES]).on('message',ok)))).then(l=>l.flat());
(async()=>{
  for (let r=0;r<rounds;r++) {
    const all=read(), ids=Object.keys(all), at=Object.fromEntries(ids.map((x,i)=>[x,i])), games=await play(start+r*fights), w=new Array(ids.length).fill(0);
    // How much each one helps, by ridge regression on who won.
    for (let k=0;k<400;k++) {
      const g=w.map(x=>-.02*x*10);
      for (const [a,b,won] of games) { let s=0; for (const x of a) s+=w[at[x]]; for (const x of b) s-=w[at[x]]; const e=won-1/(1+Math.exp(-s)); for (const x of a) g[at[x]]+=e; for (const x of b) g[at[x]]-=e; }
      g.forEach((x,i)=>{ w[i]+=x*.02; });
    }
    const spread=Math.sqrt(w.reduce((s,x)=>s+x*x,0)/w.length);
    ids.forEach((x,i)=>{ all[x]=+Math.max(.003,all[x]*Math.exp(-SPEED*Math.max(-1.2,Math.min(1.2,w[i])))).toPrecision(3); });
    
    write(all); console.log('round',r+1,'fights',games.length,'spread',spread.toFixed(2),'strongest',ids.map((x,i)=>[w[i],x]).sort((a,b)=>b[0]-a[0]).slice(0,4).map(x=>x[1]+' '+x[0].toFixed(1)).join(', '));
  }
})();
function write(all) {
  const rows={}, {R}=require('./load'); for (const x in all) (rows[R.family(x)]??=[]).push(`${x}:${all[x]}`);
  fs.writeFileSync(file,`// How much everyone in the chapters is made stronger or weaker, so that no one is\n// simply the best. Written by rate.js from fights between random teams.\n(function (FO) {\n'use strict';\nFO.strength={\n${Object.values(rows).map(r=>'  '+r.join(', ')+',').join('\n')}\n};\n})(typeof window==='undefined'?global.FO:window.FO);\n`);
}
