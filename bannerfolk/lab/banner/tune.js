// Evens out the rivals and the bosses: node lab/banner/tune.js ROUNDS RUNS [WHO]
// Bots play whole chapters. Whoever wins more than others do in the same battle
// is made weaker, and the other way round. Writes even.js.
'use strict';
const fs=require('fs'), path=require('path'), {spawn}=require('child_process'), file=path.join(__dirname,'even.js');
const [rounds,runs]=process.argv.slice(2).map(Number), bot=process.argv[4]||'ripe', CORES=4, GOAL=JSON.parse(process.env.GOAL||'[0.9,0.85,0.82,0.8,0.78,0.6]');
const read=()=>JSON.parse(fs.readFileSync(file,'utf8').match(/FO\.evened=(\{.*?\});/s)[1]), logit=p=>Math.log(p/(1-p));
const play=from=>Promise.all(Array.from({length:CORES},(_,i)=>new Promise(ok=>{ let s=''; const c=spawn('node',[path.join(__dirname,'bots.js'),i,CORES,runs,bot,from]); c.stdout.on('data',d=>{ s+=d; }); c.stderr.pipe(process.stderr); c.on('close',()=>ok(s.trim().split('\n').map(JSON.parse))); }))).then(l=>l.flat());
(async()=>{
  for (let r=0;r<rounds;r++) {
    const might=read(), games=await play((+process.env.FROM||0)+r*runs), by={}, won=[0,0,0,0,0,0];
    for (const g of games) for (const x of g.out) { (by[x.who]??=[]).push([x.won?1:0,GOAL[x.n-1]]); won[x.n-1]+=x.won; }
    const line=[];
    for (const n in by) {
      const l=by[n], got=(l.reduce((s,x)=>s+x[0],0)+1.5)/(l.length+2), want=l.reduce((s,x)=>s+x[1],0)/l.length, k=Math.max(-1.5,Math.min(1.5,logit(Math.min(.98,got))-logit(want)));
      might[n]=+((might[n]||1)*Math.exp(.16*k)).toPrecision(3); line.push(`${n} ${Math.round(got*100)}/${Math.round(want*100)}>${might[n]}`);
    }
    fs.writeFileSync(file,`// How much stronger or weaker every rival and boss is made, so that none of them\n// is the easy one. Written by tune.js from bot runs.\n(function (FO) {\n'use strict';\nFO.evened=${JSON.stringify(might)};\n})(typeof window==='undefined'?global.FO:window.FO);\n`);
    console.log('round',r+1,'by battle',won.map(x=>Math.round(100*x/games.length)).join(' '),'|',line.join('  '));
  }
})();
