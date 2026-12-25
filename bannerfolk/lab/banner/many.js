// Many whole runs on all cores, and what came of them:
//   node lab/banner/many.js RUNS [FROM] [CALL]     CALL: wise (default), quick, hasty ... (callers.js)
//   node lab/banner/many.js read FILE...           only adds up what was written before
// Whatever chapter.js and calls.js read from the environment works here too.
'use strict';
const fs=require('fs'), os=require('os'), path=require('path'), {spawn}=require('child_process');
const pc=(a,b)=>b?Math.round(100*a/b)+'%':'-', mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
function sum(name,l) {
  const n=l.length, by=Array.from({length:18},(_,i)=>{ const a=l.filter(x=>x.out[i]); return a.length?Math.round(100*a.filter(x=>x.out[i].won).length/a.length):'-'; });
  console.log(`${name}: ${n} runs | bosses beaten ${[1,2,3].map(c=>pc(l.filter(g=>g.won||g.reached>c).length,n)).join(' ')} | battles won ${by.slice(0,6).join(' ')} / ${by.slice(6,12).join(' ')} / ${by.slice(12).join(' ')} | median battle ${Math.round(mid(l.flatMap(x=>x.out.map(o=>o.time))))} s`);
}
if (process.argv[2]==='read') { for (const f of process.argv.slice(3)) sum(path.basename(f),fs.readFileSync(f,'utf8').trim().split('\n').map(JSON.parse)); process.exit(); }
const runs=+process.argv[2]||96, from=+process.argv[3]||0, call=process.argv[4]||'wise', cores=+process.env.CORES||Math.max(2,os.cpus().length-2), out=path.join(os.tmpdir(),`banner-${call}-${from}-${runs}-${process.pid}.jsonl`), t0=Date.now();
Promise.all(Array.from({length:cores},(_,i)=>new Promise(ok=>{ let s=''; const c=spawn('node',[path.join(__dirname,'learn.js'),'play',i,cores,runs,path.join(__dirname,'mind.json'),from,'.05'],{env:{...process.env,CALL:call},stdio:['ignore','pipe','inherit']}); c.stdout.on('data',d=>{ s+=d; }); c.on('close',()=>ok(s.trim())); }))).then(l=>{
  const all=l.filter(Boolean).join('\n'); fs.writeFileSync(out,all+'\n'); sum(call,all.split('\n').map(JSON.parse)); console.log(`${Math.round((Date.now()-t0)/1000)} s on ${cores} cores, kept in ${out}`);
});
