// A fixed goal per March. Scores only this hand, the company so far and
// each card's public attack and promotion path. No enemy or future draws.
'use strict';
const {plan}=require('./company-study');
const {createDrafter}=require('./march-objectives-draft');
function drafter(F,policy){
  const C=F.marchCompany,B=F.marchBuilds;
  const focus=B.kinds.includes(policy)?policy:null;
  if(policy==='once'){
    const draft=createDrafter(F);
    return (s,pool)=>{
      const first=pool.filter(o=>o.steps===1),hires=pool.filter(o=>!o.uid);
      return draft('novice',s,first.length?first:hires.length?hires:pool);
    };
  }
  // 'pivot' uses the same pair, rank and strength weights as 'commit',
  // but can consider every kind of pairing again after each battle.
  if(!focus&&!['commit','wide','collect','pivot'].includes(policy))return;
  function next(unit,o,s){
    return {...o,joined:unit?.joined||s.field,uid:unit?.uid||s.crew.length+1};
  }
  function strength(p){
    const {hp,power}=C.stats(p),a=C.attack(p);
    return Math.sqrt(hp*Math.max(1,Math.round((a.dmg||0)*power))/(a.cd||1));
  }
  let locked=focus;
  function value(team,k){
    const trained=team.filter(p=>p.steps);
    const byRole=[0,1].map(j=>trained.filter(p=>B.profile(p.id)[k][j]));
    const pairs=[];
    for(const u of byRole[0])for(const v of byRole[1])if(u!==v)pairs.push([u,v]);
    pairs.sort(([a,b],[x,y])=>x.steps+y.steps-a.steps-b.steps);
    const used=new Set();
    let score=0;
    for(const [u,v] of pairs)if(!used.has(u)&&!used.has(v)){
      const extra=u.steps+v.steps-2;
      score+=80+(extra?155:0)+extra*36;
      used.add(u);used.add(v);
    }
    for(let j=0;j<2;j++){
      const candidates=byRole[j];
      if(candidates.length)score+=53;
      if(!candidates.length && team.some(p=>F.treeChildren(p.id).some(id=>B.profile(id)[k][j])))score+=23;
    }
    return score;
  }
  return (s,pool,row)=>{
    const current=s.crew,objectives=locked?[locked]:B.kinds;
    const delta=new Map(objectives.map(k=>[k,value(current,k)]));
    function score(o){
      const old=o.uid?current[o.uid-1]:null;
      const unit=next(old,o,s);
      const team=current.slice();team[unit.uid-1]=unit;
      const ranged=team.filter(p=>C.attack(p).range).length;
      let points=strength(unit)-(old?strength(old):0)-9*Math.abs(team.length*2-5*ranged);
      if(o.steps===1)points+=27;
      if(policy==='collect'){
        const links=B.links(team,unit);
        return {points:points+(links.length?75:0)+(links[0]?.level?100:0)};
      }
      const options=objectives.map(k=>({k,diff:value(team,k)-delta.get(k)})).sort((a,b)=>b.diff-a.diff);
      const {k,diff}=options[0];
      return {points:points+diff,k};
    }
    // A stronger control has exactly the commitment scorer and uses
    // the same tie-breaks, but always takes a first promotion if offered.
    const first=pool.filter(o=>o.steps===1);
    const eligible=policy==='wide'&&first.length?first:pool;
    const best=eligible.map(o=>({o,...score(o)})).sort((a,b)=>b.points-a.points)[0];
    if(!locked && ['commit','wide'].includes(policy) && best.o.steps && B.links(current,best.o).some(l=>l.k===best.k)){
      locked=best.k;
      row.lockedAt=s.field;
    }
    row.goal=locked;
    return best.o;
  };
}
function march(index,policy,control='auto',rules='builds',record){
  if(!['old','offers','builds'].includes(rules))throw Error('Unknown rules');
  const spec={drafter,enabled:rules==='builds',offers:rules!=='old'};
  return plan(index,policy,control,'live',record,null,spec);
}
// Change one decision in a shared history. Each policy resumes its own
// decision rule immediately and receives only the following real offers.
function fork(index,field,policy){
  const base=march(index,policy),e=base.events.find(e=>e.n===field);
  if(!e?.hand.length || (policy!=='pivot' && !(base.lockedAt<field)))
    throw Error('Choose a reachable draft after commitment, or a flexible draft.');
  return e.hand.map((_,slot)=>{
    const trial=plan(index,policy,'auto','live',null,{field,slot},{drafter,enabled:true,offers:true});
    return {...trial,forced:{field,slot}};
  });
}
module.exports={march,fork,drafter};
if(require.main===module){
  if(process.argv[2]==='fork'){
    for(const policy of ['commit','pivot'])
      for(const row of fork(+process.argv[3],+process.argv[4],policy))console.log(JSON.stringify(row));
    return;
  }
  const [start=72000,count=1,control='auto',rules='builds',policies='wall,down,bleed,heal,commit,novice']=process.argv.slice(2);
  for(let i=+start;i<+start+ +count;i++)for(const policy of policies.split(',')){
    console.log(JSON.stringify(march(i,policy,control,rules)));
  }
}
