// How hard it is to choose whom to give up. From the same moment of a run every
// choice is played on, many times, to the end of the chapter:
//   node lab/banner/choice.js STATES TIMES AFTER [FROM]     AFTER: after which battle
// Uses all cores but two. For every choice: how good it was, and whether it was
// whoever had done least, or most, in the battle before.
'use strict';
const os=require('os'), fs=require('fs'), path=require('path'), {spawn}=require('child_process');
const [states,times,after,from=0]=process.argv.slice(2,6).map(Number);
const mean=l=>l.length?l.reduce((s,x)=>s+x,0)/l.length:0;
if (process.env.PART) {
  const {F,R,C,play}=require('./load'), {plans}=require('./callers'), {mind}=require('./learn'), w=JSON.parse(fs.readFileSync(path.join(__dirname,'mind.json'),'utf8')), bot=mind(w,.05), near=R.most;
  const [part,parts]=process.env.PART.split('/').map(Number), copy=g=>JSON.parse(JSON.stringify(g));
  const fight=(g,r,salt)=>{
    const m=C.meet(g); while (m.turn) C.take(m,m.turn==='foe'?C.pick(m):near(m.pool,id=>bot.pick(g,m,r,id)));
    const s=(g.seed^Math.imul(g.n,0x2545f491)^Math.imul(salt,0x9e3779b1))>>>0; let x=play(m,s,plans.wise(R.dice(s^5),false,m.last));
    if (!x.won&&m.last&&C.canAgain(g)) { C.again(g); x=play(m,s^77,plans.wise(R.dice(s^9),true,m.last)); }
    C.after(g,m,x.won,Object.keys(x.used),x.seen); return {m,x};
  };
  const grow=(g,r)=>{ const able=[g.hero.id,...g.band].filter(id=>C.can(id,g).length); if (able.length) { const who=near(able,id=>bot.grow(g,id,r)), ways=C.can(who,g); C.evolve(g,who,ways[Math.floor(r()*ways.length)]); } };
  const give=(g,r)=>{ bot.look(g); if (g.band.length<2) return; const who=near(g.band,id=>bot.give(g,id,r)); if (bot.give(g,who,r)>0) { if (C.roomLeft(g)>0) C.giveUp(g,who); else { const at=bot.cover(g,who); if (at>=0) C.giveUp(g,who,at); } } };
  for (let q=from+part;q<from+states;q+=parts) {
    const seed=31000+q*7919, g=C.begin(seed), r=R.dice(seed^0x77), h=C.heroes(seed); g.hero=h[Math.floor(r()*3)]; let seen=null;
    for (;g.n<=after;g.n++) { const {m,x}=fight(g,r,0); seen=x.seen; if (g.n<after) { give(g,r); grow(g,r); } else break; }
    const part_=id=>(seen.did[id]||0)+(seen.took[id]||0)*.7+(seen.held?.[id]||0)/40, rank=g.band.slice().sort((a,b)=>part_(b)-part_(a));
    for (const who of [...g.band,'']) {
      const out=[]; for (let k=0;k<times;k++) {
        const c=copy(g), d=R.dice(seed^Math.imul(k+1,0x51ed27)); bot.look(c); if (who) C.giveUp(c,who); grow(c,d); c.n++; let won=0, boss=0;
        for (;c.n<=C.PER;c.n++) { const {m,x}=fight(c,d,k+1); if (m.last) boss=x.won?1:0; else won+=x.won?1:0; if (!m.last) { give(c,d); grow(c,d); } }
        out.push([won/(C.PER-1-after||1),boss]);
      }
      console.log(JSON.stringify({q,who,stars:who?R.step(who):0,rank:who?rank.indexOf(who)+1:0,of:rank.length,won:mean(out.map(x=>x[0])),boss:mean(out.map(x=>x[1])),half:[0,1].map(h=>mean(out.filter((_,k)=>k%2===h).map(x=>x[1]*.7+x[0]*.3)))}));
    }
  }
  process.exit();
}
const parts=+process.env.CORES||Math.max(2,os.cpus().length-2), t0=Date.now();
Promise.all(Array.from({length:parts},(_,i)=>new Promise(ok=>{ let s=''; const c=spawn('node',[__filename,...process.argv.slice(2)],{env:{...process.env,PART:i+'/'+parts},stdio:['ignore','pipe','inherit']}); c.stdout.on('data',d=>{ s+=d; }); c.on('close',()=>ok(s.trim())); }))).then(l=>{
  const kept=path.join(os.tmpdir(),`choice-${after}-${from}-${states}x${times}-${process.pid}.jsonl`); fs.writeFileSync(kept,l.filter(Boolean).join('\n')+'\n'); const all=l.filter(Boolean).join('\n').split('\n').map(JSON.parse), by={}; for (const x of all) (by[x.q]??=[]).push({...x,v:x.boss*.7+x.won*.3});
  const pc=x=>(100*x).toFixed(0), games=Object.values(by), row=(name,f)=>{ const d=games.map(o=>{ const x=o.filter(f), all=mean(o.filter(x=>x.who).map(x=>x.v)); return x.length?mean(x.map(x=>x.v))-all:null; }).filter(x=>x!==null), top=games.filter(o=>o.some(x=>f(x)&&x.v===Math.max(...o.map(x=>x.v)))).length; console.log(name.padEnd(26),(100*mean(d)).toFixed(1).padStart(6),'points against giving up anybody | the best choice in',pc(top/games.length)+'%'); };
  console.log(`${games.length} moments after battle ${after}, ${times} times each, ${Math.round((Date.now()-t0)/1000)} s`);
  row('whoever did least',x=>x.who&&x.rank===x.of); row('second least',x=>x.who&&x.rank===x.of-1); row('second most',x=>x.who&&x.rank===2); row('whoever did most',x=>x.who&&x.rank===1); row('nobody',x=>!x.who); row('one with a star',x=>x.stars>0);
  console.log('from the best to the worst choice:',pc(mean(games.map(o=>Math.max(...o.map(x=>x.v))-Math.min(...o.map(x=>x.v)))))+' points, to the second best:',pc(mean(games.map(o=>{ const v=o.map(x=>x.v).sort((a,b)=>b-a); return v[0]-v[1]; })))+', boss won',pc(mean(all.map(x=>x.boss)))+'%');
  // Chance makes some choice look best in every moment. So the best is looked for in one half of the runs and judged by the other.
  const better=f=>mean(games.flatMap(o=>[0,1].map(h=>{ const l=o.filter(x=>x.who), top=f(l,h); return top?top.half[1-h]-mean(l.map(x=>x.half[1-h])):0; })));
  const {R}=require('./load'), fam={}; for (const o of games) { const l=o.filter(x=>x.who), m=mean(l.map(x=>x.v)); for (const x of l) (fam[R.family(x.who)]??=[]).push(x.v-m); }
  const known=(x,o)=>{ const l=fam[R.family(x.who)]; return (l.reduce((s,v)=>s+v,0)-(x.v-mean(o.map(x=>x.v))))/(l.length+2); }, max=(l,f)=>l.reduce((a,b)=>f(b)>f(a)?b:a);
  console.log(`knowing the best choice of every moment is worth ${(100*better((l,h)=>max(l,x=>x.half[h]))).toFixed(1)} points, only knowing which families leave good patches ${(100*better(l=>max(l,x=>known(x,l)))).toFixed(1)}`);
  console.log('by family: '+Object.entries(fam).map(([f,l])=>[f,100*mean(l),l.length]).sort((a,b)=>b[1]-a[1]).map(([f,v,n])=>`${f} ${v>0?'+':''}${v.toFixed(0)} (${n})`).join(', '));
  console.log('kept in '+kept);
});
