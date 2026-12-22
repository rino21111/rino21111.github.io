// Closer fights (?closer=off). Most fields used to be won whichever card you
// took: the typical army could have been a third bigger and still lost. Now the
// armies are bigger, a chapter gives three Regroups instead of one, and an enemy
// you fight again comes back thinner, so no field is a wall.
// Saved: s.regroup counts what is left, s.tried the losses on this field.
(function (FO) {
'use strict';
if (!FO.flags.closer) return;
const S=FO.marchStrategy,{max,min,round}=Math;
// open, mid, deep: enemy points on fields 2-5, 6-10 and from 11, gate on
// bosses, all on top of the sizes in march-answers.js. tries: Regroups a
// chapter. away: the share of the army that stays away after each loss.
const tune={open:1.15,mid:1.25,deep:1.2,gate:1.2,tries:3,away:.15};
// Bigger armies move the words on the cards. Skipping the counter wins about
// 74% of the time on Even, 51% on Risky and 28% on a Long shot.
Object.assign(FO.marchAnswers.tune,{even:1.25,long:1.5});
function size(field,boss) {
  return field<2?1:boss?tune.gate:field<6?tune.open:field<11?tune.mid:tune.deep;
}
const full=()=>tune.tries;
// Old saves held a yes or a no.
const left=v=>v===false?0:Number.isInteger(v)?max(0,min(tune.tries,v)):tune.tries;
const cost=p=>max(10,FO.units[p.id].cost);
// The same field, minus the fighters who stay away. The same ones every time the
// save is opened, and one more loss only adds to them. The boss always comes,
// and the marked group stays the marked group: the cards were dealt for it.
function muster(s,land) {
  if (!s.tried) return land;
  const rand=FO.battleStream(s.seed^Math.imul(s.field,0x3c6ef372));
  const order=land.foes.map(p=>({p,k:rand()})).filter(o=>o.p.id!==land.bossId).sort((a,b)=>a.k-b.k);
  const mark=S.threats(land)[0]?.id,total=land.foes.reduce((n,p)=>n+cost(p),0);
  let foes=land.foes,debt=0;
  // Loss by loss, so whoever stayed away before is still away.
  for (let i=0;i<s.tried;i++) {
    debt+=total*tune.away;
    for (const {p} of order) {
      if (!foes.includes(p) || debt<cost(p)/2 || foes.length<3) continue;
      const rest=foes.filter(q=>q!==p);
      if (S.threats({foes:rest})[0]?.id!==mark) continue;
      foes=rest;debt-=cost(p);
    }
  }
  return {...land,foes,away:land.foes.length-foes.length};
}
// A loss: one Regroup gone, and how many of them will not be back.
const lost=s=>{s.regroup=max(0,left(s.regroup)-1);s.tried=(s.tried||0)+1;};
FO.marchCloser={tune,size,full,left,muster,lost};
})(window.FO);
