// All policies pick exactly one option from the live recruit + upgrade tabs.
// No scouting the next hand, simulating candidates, or reading enemy stats.
'use strict';
function createDrafter(F){
  const C=F.marchCompany,A=F.marchAssists,O=F.marchOpenings;
  function describe(p){
    const d=F.units[p.id],a=C.attack(p),{hp,power}=C.stats(p);
    const hit=Math.max(1,Math.round((a.dmg||0)*power));
    const rear=!!a.range,front=!rear&&!d.flying;
    return {
      id:p.id,rank:p.steps||0,rear,front,
      strength:Math.sqrt(hp*hit/(a.cd||1)),perHit:Math.sqrt(hp*hit),
      runner:!rear && (d.flying || d.speed>=65),
      shot:rear && a.type!=='heal' && a.range>=200,
      anchor:front && hp>=350,
      sustain:a.type==='heal' || A?.style(p.id)==='heal'
    };
  }
  // Stay close to three ground melee for every two backliners. Reward
  // filling an existing gap, not simply enlarging both groups.
  function balance(team){
    const front=team.filter(p=>p.front).length;
    const rear=team.filter(p=>p.rear).length;
    return -36*Math.abs(2*front-3*rear)/3;
  }
  // Each helper and striker recovers independently. Count disjoint pairs
  // at each shared promotion level instead of valuing every possible edge.
  function partners(team){
    const trained=team.filter(p=>p.rank);
    let score=0;
    for(let rank=1;rank<=3;rank++){
      const count=side=>trained.filter(p=>p.rear===side && p.rank>=rank).length;
      const pairs=Math.min(count(true),count(false));
      score+=55*pairs;
      if(rank===1 && trained.length)score+=35;
    }
    // Keep useful real follow-ups (knockdown or bleed) without hoarding
    // redundant sources for the same recipient.
    if(O)for(const p of trained){
      if(trained.some(q=>p!==q && O.links(q.id,p.id).length))score+=34;
    }
    return score;
  }
  // One or two specialists are enough. A field can break a close choice
  // but doesn't justify throwing out the company built so far.
  function coverage(team,objective,onlyCurrent=false){
    const count=k=>team.filter(p=>p[k]).length;
    const tools={breakthrough:'runner',ambush:'anchor',siege:'shot',stand:'sustain'};
    let score=0;
    for(const k of Object.values(tools)){
      if(onlyCurrent && tools[objective]!==k)continue;
      const n=Math.min(count(k),k==='sustain'?1:2);
      score+=(tools[objective]===k?40:20)*n;
    }
    return score;
  }
  return function choose(policy,s,pool,land){
    if(!pool.length)throw Error('No draft options');
    if(policy==='random'){
      // Same per-stop draw as the previous encounter study, over all
      // individual cards. The draft never consumes the combat RNG.
      return F.withSeed(s.seed^Math.imul(s.field,0x44752b75),()=>pool[Math.floor(Math.random()*pool.length)]);
    }
    if(!['stats','novice','balanced','partners','cohesive','steady','reactive'].includes(policy))throw Error('Unknown draft '+policy);
    const team=s.crew.map(describe);
    function score(o){
      const old=o.uid?s.crew[o.uid-1]:null;
      const unit=describe({...o,joined:old?.joined??s.field});
      const prior=old?team[o.uid-1]:null;
      // Reproduce the previous first-promotion baseline exactly.
      if(policy==='novice')return unit.perHit-(prior?.perHit||0)+(prior&&unit.rank===1?240:0);
      const gain=unit.strength-(prior?.strength||0);
      if(policy==='stats')return gain;
      const next=team.slice();
      if(prior)next[o.uid-1]=unit;
      else next.push(unit);
      let value=gain+balance(next);
      // Same stats and frontline balance. Reactive chases only the visible task.
      // Steady values the same long-term tools as cohesive, ignoring the field.
      if(policy==='reactive')return value+coverage(next,land?.objective,true);
      if(policy!=='balanced')value+=partners(next);
      if(policy==='steady')value+=coverage(next);
      if(policy==='cohesive')value+=coverage(next,land?.objective);
      return value;
    }
    const scores=pool.map(score);
    return pool[scores.indexOf(Math.max(...scores))];
  };
}
module.exports={createDrafter};
