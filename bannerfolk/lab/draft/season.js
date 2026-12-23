// Bots play the rough draft: node lab/draft/season.js PART PARTS SEASONS STYLE [KEEP]
// STYLE is how the player picks (best, front, ahead, random). KEEP is what they
// keep: top (the best they can afford) or none. One line per match.
'use strict';
const fs=require('fs'),path=require('path'),read=fs.readFileSync;
// The one rule the draft's page changes in a fight (build.py): no training.
fs.readFileSync=(f,...a)=>{
  const text=read(f,...a);
  if (!String(f).endsWith('march-company.js')) return text;
  const line='function train(u,p) {', now=String(text).replace(line,line+'\n  return;');
  if (now===String(text)) throw Error('march-company.js: no '+line);
  return now;
};
const {engine,battle}=require('../discovery'), {F}=engine('answers');
global.FO=F; require('./rules.js');
const R=F.draftRules, [part,parts,seasons,style,keeping='top']=process.argv.slice(2).map((x,i)=>i<3?+x:x);
const known=F.discovery.snapshot(F.discovery.read());
function keep(squad,times) {
  if (keeping==='none') return [];
  let top=[], most=-1;
  for (let m=0;m<1<<squad.length;m++) {
    const l=squad.filter((_,i)=>m>>i&1);
    if (l.reduce((n,id)=>n+R.cost(id,times[id]||0),0)>R.BUDGET) continue;
    const v=l.reduce((n,id)=>n+R.rating(id)-50,0);
    if (v>most) { most=v; top=l; }
  }
  return top;
}
for (let q=part;q<seasons;q+=parts) {
  const seed=9000+q*7919, rand=R.dice(seed);
  let kept=[], released=[], times={};
  for (let n=1;n<=12;n++) {
    const m=R.match(n,kept,released,seed);
    while (m.turn) {
      const mine=m.turn==='mine', own=mine?m.mine:m.foe, other=mine?m.foe:m.mine;
      const list=R.choices(m.pool,own);
      R.take(m,mine ? style==='random'?list[Math.floor(rand()*list.length)]:R.pick(style,m.pool,own,other) : R.pick(m.captain.style,m.pool,own,other));
    }
    const field={...F.marchFields.route(3,seed+n,known),boss:false,foes:R.ranks(m.foe)}; delete field.bossId;
    const crew=R.crew(m.mine), lead=crew.find(p=>R.leads(p.id));
    const s={seed:(seed^Math.imul(n,0x2545f491))>>>0,field:3,crew,history:[],regroup:0,discovery:known,banner:'horn',captain:lead?.uid,leader:null};
    const win=!!battle(F,s,field,false,185).win;
    const avg=l=>l.reduce((a,id)=>a+R.rating(id),0)/7;
    console.log(JSON.stringify({q,n,style,keeping,win,lead:+(avg(m.mine)-avg(m.foe)).toFixed(1),mine:m.mine,foe:m.foe,kept:kept.length}));
    if (!win) break;
    kept=keep(m.mine,times);
    released=m.mine.filter(id=>!kept.includes(id));
    times=Object.fromEntries(kept.map(id=>[id,(times[id]||0)+1]));
  }
}
