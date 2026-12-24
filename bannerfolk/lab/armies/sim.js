// Bots walk the journey with full-strength groups:
// node lab/armies/sim.js PART PARTS RUNS WHO
// WHO is what they think of at every choice (who to call, who stays, who evolves
// into what, where to go, what to take):
//   now       what every group is worth in the next battle
//   plan      that, and what it will be worth at the boss
//   random    nothing
// One line per battle. ON=1 lets them go on after a boss beat them.
'use strict';
const {F,R,fight}=require('./load');
require('./journey.js');
const J=F.journeyRules, [part,parts,runs]=process.argv.slice(2,5).map(Number), bot=process.argv[5]||'plan';
const env=(k,d)=>+(process.env[k]||d), ON=env('ON',0), FROM=env('FROM',0), W=env('W',.5), SAME=env('SAME',.15), LONG=env('LONG',2.5), rnd=bot==='random', plan=bot==='plan';
// FAST=1 guesses a battle from what both sides are worth. The numbers are those of
// about 600 real ones: a hero counts for more than their share.
const guess=(mine,foe,seed,m)=>{
  const size=J.big(m.n), sum=l=>l.reduce((s,x)=>s+R.worth(x.id,x.n,size),0), lead=l=>l.might/R.table[l.id][1], rand=R.dice(seed*31), bell=()=>Math.sqrt(-2*Math.log(rand()+1e-9))*Math.cos(6.283*rand());
  const ours=sum(mine)+2*lead(m.hero), theirs=sum(foe)+(m.captain?(m.last?1.6:.5)*lead(m.captain):0)+m.aides.reduce((s,l)=>s+.5*lead(l),0), x=.72*Math.log(ours/theirs)-.08+.33*bell();
  return {win:x>0,done:true,time:40,margin:Math.sign(x)*Math.sqrt(1-Math.exp(-2*Math.abs(x)))};
};
let falls=[];
F.on('death',(u,by)=>{ if (by?.def) falls.push([u.def.id,u.team,by.def.id,by.team,u.lead,by.lead]); });
const last=n=>J.chapter(n)*J.PER, up=(n,t)=>{ for (n++;n<=J.LAST;n++) if (J.type(n)!=='stop') return n; return J.LAST; };
for (let q=FROM+part;q<FROM+runs;q+=parts) {
  const seed=7000+q*7919, rand=R.dice(seed), g=J.begin(seed,0), noise=()=>rand()*.01;
  J.carry(g,J.banners(g)[Math.floor(rand()*3)]); J.choose(g,J.heroes(seed)[Math.floor(rand()*3)]);
  let clock=0;
  // A group in the battle at hand, and at the boss of this chapter.
  const kindly=(k,not)=>[...new Set([...g.band,...(g.now?.mine||[]).slice(1)])].filter(id=>id!==not&&R.kind(id)===k).length;
  // What a group is worth in a battle. Who plans also counts what it will be worth
  // at the boss, and wants more of what they already have the most of: whatever is
  // added to a kind later is added to all of those.
  const worth=(id,n,now=1)=>{
    if (rnd) return rand(); const v=k=>J.value(id,k,J.more(g,id));
    return plan?(now*v(n)+W*v(last(n)))*(1+SAME*kindly(R.kind(id),id)*Math.max(0,1-g.n/14)):v(n);
  };
  for (;g.n<=J.LAST;) {
    const m=J.open(R.most(J.fork(g),m=>{ if (rnd) return rand();
      if (!plan) return rand(); if (m.type==='recruit') return 1.2; if (m.type==='train') return 1; if (m.type==='shrine') return 1.2*J.MORE*kindly(m.gives);
      return (m.gives?kindly(m.gives):0)*.1+noise(); }));
    g.now=m;
    const camp=()=>{
      const {seats,evolve}=J.room(g), next=up(g.n), stay=m.mine.slice(1).filter(id=>g.n&&(J.type(g.n)!=='stop'||g.band.includes(id))).map(id=>({id,to:id,v:worth(id,next)}));
      const forms=J.can(g,g.hero.id), heroTo=forms.length?forms[Math.floor(rand()*forms.length)]:g.hero.id;
      // Evolve whoever gains the most by it, among those worth keeping.
      let used=0;
      for (;used<evolve;used++) { let best=null, top=0; for (const s of stay) if (s.to===s.id) for (const to of J.can(g,s.id)) { const v=worth(to,next), low=stay.map(x=>x.v).sort((a,b)=>b-a)[seats-1]??0, gain=v-Math.max(s.v,low); if (gain>top) { top=gain; best=[s,to,v]; } } if (!best) break; best[0].to=best[1]; best[0].v=best[2]; }
      stay.sort((a,b)=>b.v-a.v); J.leave(g,m,heroTo,stay.slice(0,seats).map(s=>[s.id,s.to]));
    };
    if (m.type==='train') { g.log.push({n:g.n,type:m.type,place:m.place}); camp(); continue; }
    if (m.type==='shrine') { g.log.push({n:g.n,type:m.type,place:m.place}); J.learn(g,m,'more'); J.onward(g); continue; }
    while (m.turn) J.take(m,m.turn==='foe'?J.pick(m):R.most(m.pool,id=>worth(id,m.n)+noise()));
    falls=[]; J.open(m);
    const mine=m.mine.slice(1).map(id=>({id,n:J.many(g,id)})), foe=m.foe.map(id=>({id,n:J.theirs(id,g.n)}));
    const end=(env('FAST',0)?guess:fight)(mine,foe,seed+g.n,m,g.sign), won=end.win, k={}; clock+=end.time;
    for (const [id,team,by,side] of falls) if (team!==side) { const key=(side?'':'their ')+by; k[key]=(k[key]||0)+1; }
    const sum=l=>l.reduce((s,x)=>s+x.n,0), val=(l,b)=>l.reduce((s,x)=>s+J.value(x.id,g.n,b?J.more(g,x.id):0),0);
    console.log(JSON.stringify({q,n:g.n,type:m.type,bot,boss:J.boss(g).name,who:m.captain?.name,won,margin:+end.margin.toFixed(2),done:end.done,bodies:[sum(mine),sum(foe)],worth:[val(mine,1),val(foe)].map(x=>+x.toFixed(1)),hero:falls.some(f=>f[1]===1&&f[4])?0:1,heroKos:falls.filter(f=>f[3]===1&&f[5]&&f[1]===0).length,bossKos:falls.filter(f=>f[3]===0&&f[5]&&f[1]===1).length,time:Math.round(end.time),clock:Math.round(clock),ups:g.hero.ups,more:g.more,mine:m.mine,foe:m.foe}));
    if (m.last && (g.n===J.LAST || !won && !ON)) break;
    J.after(g,m,won,k);
    if (m.type==='recruit') { J.onward(g); continue; }
    if (m.type==='draft') { const o=J.offers(g,m,won); if (o.length) {
      // More of a kind for as many groups as there are of it, or a stronger hero.
      const same=m.mine.slice(1).filter(id=>R.kind(id)===m.gives).map(id=>R.STAR[R.step(id)]).sort((a,b)=>b-a).slice(0,J.room(g).seats).reduce((s,x)=>s+x,0);
      J.learn(g,m,rnd?o[Math.floor(rand()*2)]:same*J.MORE*(plan?LONG:1)>2*J.HERO*J.HERO_UP*(1+J.HERO_UP)**g.hero.ups*R.STAR[R.step(g.hero.id)]?'more':'hero');
    } }
    if (m.last) J.prize(g,J.prizes(g)[Math.floor(rand()*3)],m);
    camp();
  }
  J.open(null);
}
