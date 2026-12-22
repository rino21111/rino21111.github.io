// Full-length paired runs. No forecasts, future hands or simulated outcomes
// enter a pick. Reuse the previous collector verbatim, including tie breaks.
'use strict';
const {plan}=require('./company-study');
const {drafter:previous}=require('./specialize-study');

function study(F,policy){
  const B=F.marchBuilds;
  const collect=previous(F,'collect');
  const planAhead=previous(F,'plan');
  let focus;
  // Plan uses the previous planner until linked promotions compete.
  // Matched makes the identical priority change to the collector, holding
  // all its other preferences (including hires and stats) fixed.
  function draft(s,pool,row){
    const usual=(policy==='plan'?planAhead:collect)(s,pool,row);
    if(!B.links(s.crew,usual).length || !focus && policy==='plan')return usual;
    const linked=pool.filter(o=>B.links(s.crew,o).length);
    if(linked.length<2)return usual;
    function priority(o){
      const link=B.links(s.crew,o)[0];
      // Complete a veteran move, begin its second rank, then start
      // another link. A third rank has the smallest marginal benefit.
      const target=o.steps===2 ? (link.ally.steps>=2?3:2) : (o.steps===1?1:0);
      if(policy==='finish')return target;
      return (link.k===focus?4:0)+target;
    }
    const best=Math.max(...linked.map(priority));
    return collect(s,linked.filter(o=>priority(o)===best),row);
  }
  function picked(s,pool,card,row){
    const crew=s.crew;
    const active=new Set(),advanced=new Set();
    for(const u of crew)for(const l of B.links(crew,u)){
      active.add(l.k);
      if(l.level>=4)advanced.add(l.k);
    }
    const options=pool.map(o=>{
      const link=B.links(crew,o)[0];
      if(!link)return null;
      const k=link.k;
      return {k,rank:o.steps,newMove:!active.has(k),veteran:link.level>=4&&!advanced.has(k)};
    });
    const chosen=pool.indexOf(card);
    const take=options[chosen];
    if(!focus&&take){focus=take.k;row.firstMove=focus;row.firstAt=s.field;}
    if(policy==='plan'||policy==='matched')row.goal=focus;
    if(options.filter(Boolean).length>1)
      (row.decisions??=[]).push({n:s.field,options,chosen});
  }
  const custom=['plan','matched','finish'].includes(policy)?draft:
    previous(F,policy==='prior'?'plan':policy);
  return {custom,picked};
}
function march(index,policy,control='auto',rules='tradeoffs',record,override){
  if(!['tradeoffs','old','noExchange','oldHands','oldRanks','oldRecovery'].includes(rules))throw Error('Unknown rules');
  const spec={tradeoffs:rules!=='old',specialize:true,enabled:true,offers:true,label:rules,
    drafter(F,k){
      const d=study(F,k);
      spec.picked=d.picked;
      return d.custom;
    },
    setup(F){
      // Only archived treatments include the old HP/power modifiers.
      if(F.marchTradeoffs)F.marchTradeoffs.exchange=rules!=='noExchange';
      if(rules==='oldHands')F.marchTradeoffs.choices=false;
      if(rules==='oldRecovery')F.marchTradeoffs.fast=false;
      if(rules==='oldRanks')F.marchTradeoffs.shared=false;
    }};
  return plan(index,policy,control,'live',record,override,spec);
}
module.exports={march,study};
if(require.main===module){
  const [start=81000,count=1,control='auto',rules='tradeoffs',keys='plan,collect,matched,prior,finish,once,random']=process.argv.slice(2);
  for(let i=+start;i<+start+ +count;i++)for(const k of keys.split(',')){
    console.log(JSON.stringify(march(i,k,control,rules)));
  }
}
