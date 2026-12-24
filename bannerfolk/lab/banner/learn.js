// A bot that knows nothing at first and learns only from its own runs:
// node lab/banner/learn.js ROUNDS RUNS OUT [FROM.json]
// After every round it works out, from every battle it has fought, what helps
// against whom. That guides who it picks, gives up and lets evolve next time.
// node lab/banner/learn.js play PART PARTS RUNS MIND.json FROM NOISE plays only.
'use strict';
const fs=require('fs'), {spawn}=require('child_process'), {R,C,P}=require('./load'), {run}=require('./bots');
const fam=R.family, foes=[...C.rivals,...C.bosses].map(x=>x.name), F=C.folk, nf=foes.length, np=F.length;
// What a battle looks like: against whom, how far on, who is there, the banner.
const SIZE=nf+3+np+np+np*nf+4, at={foe:0,n:nf,who:nf+3,patch:nf+3+np,pair:nf+3+2*np,mix:nf+3+2*np+np*nf};
const shoots=id=>['shooter','caster'].includes(R.kind(id));
function look(foe,n,band,banner,aides) {
  const x=[], add=(i,v)=>{ if (v) x.push([i,v]); }, i=foes.indexOf(foe), all=band.reduce((s,id)=>s+R.step(id),0);
  add(at.foe+i,1); add(at.n,n/3-1); add(at.n+1,band.length/4-1.5); add(at.n+2,all/4);
  for (const id of band) if (F.includes(fam(id))) add(at.who+F.indexOf(fam(id)),.5+.25*R.step(id));
  for (const b of banner) { const f=F.indexOf(b.family), p=P.GROWTH[b.stars]; add(at.patch+f,p); add(at.pair+f*nf+i,p); }
  const p=f=>{ const b=banner.find(b=>b.family===f); return b?P.GROWTH[b.stars]:0; };
  add(at.mix,p('archer')*(band.filter(shoots).length/3-1)); add(at.mix+1,p('werewolf')*(band.length/4-1.5)); add(at.mix+2,aides); add(at.mix+3,banner.length/2);
  return x;
}
const score=(w,x)=>x.reduce((s,[i,v])=>s+w[i]*v,0), sure=z=>1/(1+Math.exp(-z));
// How well things look from here to the end: the boss above all.
function hope(w,g,band,banner) {
  let lost=g.lost.length, sum=0;
  for (let n=g.n+(g.fought?1:0);n<=C.LAST;n++) {
    const later=Math.max(0,Math.min(C.FULL,band.length+2*(n-g.n))-band.length), z=score(w,look(g.road[n-1],n,band,banner,n===C.LAST?lost:0))+w[at.n+1]*later/4+.4*later/4;
    const p=sure(z); if (n===C.LAST) return sum*.06+p; sum+=p; lost+=1-p;
  }
  return sum;
}
const mind=(w,noise)=>{
  const luck=r=>noise*(r()-.5), him=g=>g.hero.id;
  return {
    hero:(g,h,r)=>r(),
    pick:(g,m,r,id)=>hope(w,{...g,fought:false},[...m.mine,id],g.banner)+luck(r),
    look:g=>{ g.fought=true; g.keep=hope(w,g,[him(g),...g.band],g.banner); },
    give:(g,id,r)=>{ const x=hope(w,g,[him(g),...g.band.filter(x=>x!==id)],[...g.banner,{family:fam(id),id,stars:R.step(id)}])-g.keep; return x+luck(r); },
    grow:(g,id,r)=>{ const up=C.can(id)[0], band=[him(g),...g.band].map(x=>x===id?up:x); let v=hope(w,g,band,g.banner);
      // Or it is for the banner, the next time round.
      if (id!==him(g)&&C.roomLeft(g)) v=Math.max(v,hope(w,{...g,n:g.n+1},band.filter(x=>x!==up),[...g.banner,{family:fam(id),id:up,stars:R.step(up)}])-.005); return v+luck(r); },
  };
};
module.exports={mind,look,score,SIZE};
if (require.main===module) {
  if (process.argv[2]==='play') {
    const [part,parts,runs]=process.argv.slice(3,6).map(Number), w=JSON.parse(fs.readFileSync(process.argv[6],'utf8')), from=+process.argv[7]||0, noise=+process.argv[8]||0;
    for (let q=from+part;q<from+runs;q+=parts) { const x=run(7000+q*7919,mind(w,noise)); console.log(JSON.stringify({bot:'learn',...x})); }
    return;
  }
  const [rounds,runs]=process.argv.slice(2,4).map(Number), out=process.argv[4], CORES=4, data=[];
  let w=process.argv[5]?JSON.parse(fs.readFileSync(process.argv[5],'utf8')):new Array(SIZE).fill(0);
  const play=(r,noise)=>Promise.all(Array.from({length:CORES},(_,i)=>new Promise(ok=>{ let s=''; const c=spawn('node',[__filename,'play',i,CORES,runs,out,1000+r*runs,noise]); c.stdout.on('data',d=>{ s+=d; }); c.stderr.pipe(process.stderr); c.on('close',()=>ok(s.trim().split('\n').map(JSON.parse))); }))).then(l=>l.flat());
  // Ridge: what is only true against one enemy has to be shown more clearly.
  const firm=i=>i>=at.pair&&i<at.mix?2.5:i>=at.who&&i<at.pair?1:.15;
  const learn=()=>{ for (let k=0;k<300;k++) { const d=w.map((v,i)=>-firm(i)*v); for (const [x,y] of data) { const e=y-sure(score(w,x)); for (const [i,v] of x) d[i]+=e*v; } const s=1.2/(data.length*.3+4); d.forEach((v,i)=>{ w[i]+=s*v; }); } };
  (async()=>{
    fs.writeFileSync(out,JSON.stringify(w));
    for (let r=0;r<rounds;r++) {
      const noise=[.6,.25,.15,.1,.07][Math.min(r,4)], games=await play(r,noise);
      for (const g of games) for (const x of g.out) data.push([look(x.who,x.n,x.mine,x.banner.map(([family,stars])=>({family,stars})),x.n===C.LAST?g.lost:0),x.won?1:0]);
      learn(); fs.writeFileSync(out,JSON.stringify(w.map(v=>+v.toFixed(4))));
      console.log('runs',(r+1)*runs,'boss beaten',Math.round(100*games.filter(g=>g.won).length/games.length)+'%','lost before',(games.reduce((s,g)=>s+g.lost,0)/games.length).toFixed(2),'given',(games.reduce((s,g)=>s+g.banner.length,0)/games.length).toFixed(1));
    }
  })();
}
