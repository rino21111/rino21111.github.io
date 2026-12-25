// Evens out the battles: node lab/banner/tune.js ROUNDS RUNS [WHO]
// Bots play all the chapters, also past a boss that beat them (ON). Whoever wins
// more often than others do in the same battle is made weaker, and the other way
// round. How strong a battle is altogether (power) is read off the runs that would
// still be going. Writes even.js.
'use strict';
const fs=require('fs'), path=require('path'), {spawn}=require('child_process'), file=path.join(__dirname,'even.js');
const [rounds,runs]=process.argv.slice(2).map(Number), bot=process.argv[4]||'star', CORES=4, SPEED=+(process.env.SPEED||.18);
// How often the bot should win, battle by battle.
const GOAL=JSON.parse(process.env.GOAL||'[0.85,0.78,0.72,0.67,0.63,0.42, 0.76,0.72,0.68,0.64,0.6,0.38, 0.74,0.7,0.66,0.62,0.58,0.35]');
const read=()=>{ const FO={}; new Function('window','global',fs.readFileSync(file,'utf8'))(undefined,{FO}); return FO; }, logit=p=>Math.log(p/(1-p)), clip=(x,n)=>Math.max(-n,Math.min(n,x));
const play=from=>Promise.all(Array.from({length:CORES},(_,i)=>new Promise(ok=>{ let s=''; const c=spawn('node',[path.join(__dirname,'bots.js'),i,CORES,runs,bot,from],{env:{...process.env,ON:'1'}}); c.stdout.on('data',d=>{ s+=d; }); c.stderr.pipe(process.stderr); c.on('close',()=>ok(s.trim().split('\n').map(JSON.parse))); }))).then(l=>l.flat());
(async()=>{
  for (let r=0;r<rounds;r++) {
    const {evened:might,power}=read(), games=await play((+process.env.FROM||0)+r*runs), by={}, line=[];
    const going=(g,n)=>g.out.every(x=>x.n>=n||x.n%6||x.won), all=GOAL.map((_,i)=>games.filter(g=>going(g,i+1)).map(g=>g.out[i].once?1:0)), mean=GOAL.map((_,i)=>games.reduce((s,g)=>s+(g.out[i].once?1:0),0)/games.length);
    const got=all.map((l,i)=>(l.reduce((a,b)=>a+b,0)+2*GOAL[i])/(l.length+2));
    for (const g of games) for (const x of g.out) (by[x.who+x.c]??=[]).push([x.once?1:0,mean[x.n-1]]);
    for (const n in by) {
      const l=by[n], want=l.reduce((s,x)=>s+x[1],0)/l.length, is=(l.reduce((s,x)=>s+x[0],0)+3*want)/(l.length+3), k=clip(logit(clip(is-.5,.47)+.5)-logit(clip(want-.5,.47)+.5),1.6);
      might[n]=+((might[n]||1)*Math.exp(SPEED*k)).toPrecision(3); line.push(`${n} ${Math.round(is*100)}/${Math.round(want*100)}>${might[n]}`);
    }
    const next=power.map((p,i)=>+(p*Math.exp(SPEED*clip(logit(clip(got[i]-.5,.47)+.5)-logit(GOAL[i]),1.6))).toPrecision(3));
    fs.writeFileSync(file,`// How strong every battle is, and how much stronger or weaker every rival and boss\n// is made in each chapter, so that none of them is the easy one. Written by tune.js\n// from bot runs.\n(function (FO) {\n'use strict';\nFO.power=${JSON.stringify(next)};\nFO.evened=${JSON.stringify(might)};\n})(typeof window==='undefined'?global.FO:window.FO);\n`);
    console.log('round',r+1,'won',got.map(x=>Math.round(100*x)).join(' '),'of',all.map(l=>l.length).filter((_,i)=>i%6===0).join(' '),'| power',next.join(' '),'|',line.sort().join('  '));
  }
})();
