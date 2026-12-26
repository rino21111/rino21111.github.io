// Many whole runs on all cores, and what came of them:
//   node lab/banner/many.js RUNS [FROM] [CALL]     CALL: wise (default), quick, hasty ... (callers.js)
//   node lab/banner/many.js read FILE...           only adds up what was written before
//   node lab/banner/many.js even SPEED FILE...     says how to even out the rivals
// WHO=1 adds how it went against every rival and for every hero.
// Whatever chapter.js and calls.js read from the environment works here too.
'use strict';
const {R}=require('./load'), F=R.family;
const fs=require('fs'), os=require('os'), path=require('path'), {spawn}=require('child_process');
const pc=(a,b)=>b?Math.round(100*a/b)+'%':'-', mid=l=>l.sort((a,b)=>a-b)[l.length>>1];
function sum(name,l) {
  const n=l.length, by=Array.from({length:18},(_,i)=>{ const a=l.filter(x=>x.out[i]); return a.length?Math.round(100*a.filter(x=>x.out[i].won).length/a.length):'-'; });
  console.log(`${name}: ${n} runs | bosses beaten ${[1,2,3].map(c=>pc(l.filter(g=>g.won||g.reached>c).length,n)).join(' ')} | battles won ${by.slice(0,6).join(' ')} / ${by.slice(6,12).join(' ')} / ${by.slice(12).join(' ')} | median battle ${Math.round(mid(l.flatMap(x=>x.out.map(o=>o.time))))} s`);
  // How many of the calls they had they made, and how often it was the same one twice.
  const o=l.flatMap(x=>x.out).filter(o=>o.had), made=o.flatMap(o=>Object.values(o.used)), all=made.reduce((s,n)=>s+n,0); if (o.length) console.log(`   made ${pc(all,o.reduce((s,o)=>s+o.had,0))} of their ${(o.reduce((s,o)=>s+o.had,0)/o.length).toFixed(1)} calls, ${pc(made.filter(n=>n>1).length,made.length)} of them twice | gave up whoever did most ${pc(l.reduce((s,x)=>s+x.out.filter((o,i)=>o.best&&x.out[i+1]?.banner.some(b=>b[2]===o.n&&F(o.best)===b[0])).length,0),l.reduce((s,x)=>s+x.out.filter((o,i)=>x.out[i+1]?.banner.some(b=>b[2]===o.n)).length,0))} of the times`);
  // How much of the enemies' health their own fighters took, not the calls, and how often half the team fell within four seconds.
  const each=f=>[1,2,3].map(c=>{ const o=l.flatMap(x=>x.out).filter(o=>o.c===c&&o.own!=null); return o.length?Math.round(100*o.reduce((s,o)=>s+f(o),0)/o.length)+'%':'-'; }).join(' ');
  console.log(`   their own fighters took ${each(o=>Math.min(1,o.own))} of the enemies' health | half the team fell within 4 s in ${each(o=>o.sudden>=.5?1:0)} of the battles`);
  // How long the bosses who fell had been there.
  const last=[1,2,3].map(c=>l.flatMap(x=>x.out).filter(o=>o.c===c&&o.stood>0).map(o=>o.stood)); if (last.every(a=>a.length)) console.log(`   bosses fell after ${last.map(a=>Math.round(mid(a))).join(' ')} s | within 6 s: ${last.map(a=>pc(a.filter(t=>t<6).length,a.length)).join(' ')}`);
  // WHO=1: how often every rival was beaten at the first try, [battle, wins, times], and how far every hero came.
  if (process.env.WHO) {
    const by={}, hero={};
    for (const x of l) { const h=hero[F(x.out[0].mine[0])]??=[0,0,0,0]; h[0]++; for (const c of [1,2,3]) if (x.won||x.reached>c) h[c]++; for (const o of x.out) { const a=by[o.who+o.c]??=[], b=a.find(b=>b[0]===o.n)||a[a.push([o.n,0,0])-1]; b[2]++; if (o.once??o.won) b[1]++; } }
    console.log('WHO '+JSON.stringify(by)); console.log('HERO '+JSON.stringify(hero));
  }
}
if (process.argv[2]==='read') { for (const f of process.argv.slice(3)) sum(path.basename(f),fs.readFileSync(f,'utf8').trim().split('\n').map(JSON.parse)); process.exit(); }
// How strong every rival has to be made (FO.evened in even.js) for all of them to be beaten
// about as often in the same battle. Every file is held against itself.
if (process.argv[2]==='even') {
  const might={...global.FO.evened}, by={}, line=[], L=p=>{ p=Math.max(.03,Math.min(.97,p)); return Math.log(p/(1-p)); };
  for (const f of process.argv.slice(4)) {
    const o=fs.readFileSync(f,'utf8').trim().split('\n').flatMap(x=>JSON.parse(x).out), won=o=>o.once??o.won?1:0, base={}; for (const x of o) { const b=base[x.n]??=[0,0]; b[0]+=won(x); b[1]++; }
    for (const x of o) { const b=by[x.who+x.c]??=[0,0,0]; b[0]+=won(x); b[1]+=base[x.n][0]/base[x.n][1]; b[2]++; }
  }
  for (const [k,[w,want,n]] of Object.entries(by)) { const d=L((w+6*want/n)/(n+6))-L(want/n), old=might[k]||1; might[k]=+(old*Math.exp(+process.argv[3]*Math.max(-1.6,Math.min(1.6,d)))).toPrecision(3); if (Math.abs(d)>.35) line.push(`${k} ${pc(w,n)} of ${n}, others ${pc(want,n)}: ${old} > ${might[k]}`); }
  console.log(line.join('\n')); console.log('FO.evened='+JSON.stringify(might)+';'); process.exit();
}
const runs=+process.argv[2]||96, from=+process.argv[3]||0, call=process.argv[4]||'wise', cores=+process.env.CORES||Math.max(2,os.cpus().length-2), out=path.join(os.tmpdir(),`banner-${call}-${from}-${runs}-${process.pid}.jsonl`), t0=Date.now();
Promise.all(Array.from({length:cores},(_,i)=>new Promise(ok=>{ let s=''; const c=spawn('node',[path.join(__dirname,'learn.js'),'play',i,cores,runs,path.join(__dirname,'mind.json'),from,'.05'],{env:{...process.env,CALL:call},stdio:['ignore','pipe','inherit']}); c.stdout.on('data',d=>{ s+=d; }); c.on('close',()=>ok(s.trim())); }))).then(l=>{
  const all=l.filter(Boolean).join('\n'); fs.writeFileSync(out,all+'\n'); sum(call,all.split('\n').map(JSON.parse)); console.log(`${Math.round((Date.now()-t0)/1000)} s on ${cores} cores, kept in ${out}`);
});
