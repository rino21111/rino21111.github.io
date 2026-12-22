// One live hand per field. No policy can see later offers or enemies.
'use strict';
const {plan}=require('./company-study');
const {drafter:previous}=require('./build-study');
function drafter(F,policy){
  const C=F.marchCompany,B=F.marchBuilds,S=F.marchSpecialize;
  if(!['plan','greedy','flex','strict'].includes(policy))return previous(F,policy);
  let focus;
  // Same stat valuation and formation target as the original collector.
  const strength=p=>{
    const {hp,power}=C.stats(p),a=C.attack(p);
    return Math.sqrt(hp*Math.max(1,Math.round((a.dmg||0)*power))/(a.cd||1));
  };
  const roles=p=>p.steps?[S.role(p.id)]:F.treeChildren(p.id).map(S.role);
  // Value distinct partners. One archer covering three guards still
  // has a single weapon, so it cannot earn three full partnerships.
  function potential(crew,k,ahead){
    const ranks=[[],[]],can=[false,false];
    for(const p of crew)for(const r of roles(p)){
      if(r?.k!==k)continue;
      if(p.steps)ranks[r.side].push(p.steps);
      else can[r.side]=true;
    }
    for(const a of ranks)a.sort((x,y)=>y-x);
    let value=0;
    for(let j=0;j<Math.min(...ranks.map(a=>a.length));j++){
      const x=ranks[0][j],y=ranks[1][j];
      value+=122+29*(x+y-2)+(Math.min(x,y)>=2?115:0);
      if(ahead && Math.min(x,y)===1 && Math.max(x,y)>=2)value+=65;
    }
    if(ahead)for(let i=0;i<2;i++){
      if(!ranks[i].length && can[i])value+=ranks[1-i].length?42:8;
      if(ranks[i].length && !ranks[1-i].length)value+=can[1-i]?22:9;
    }
    return value;
  }
  return (s,pool,row)=>{
    const crew=s.crew,ahead=policy!=='greedy';
    const base=B.kinds.map(k=>potential(crew,k,ahead));
    const options=pool.map(o=>{
      const team=crew.slice(),old=o.uid?crew[o.uid-1]:null;
      const unit={...o,uid:o.uid||crew.length+1,joined:old?.joined||s.field};
      team[unit.uid-1]=unit;
      const ranged=team.filter(p=>C.attack(p).range).length;
      let points=strength(unit)-(old?strength(old):0)-9*Math.abs(team.length*2-5*ranged);
      if(o.steps===1)points+=27;
      const deltas=B.kinds.map((k,i)=>{
        const gain=potential(team,k,ahead)-base[i];
        if(!focus||policy==='flex'||!ahead)return gain;
        if(k===focus)return gain*1.35;
        return gain*(policy==='strict'?0:.42);
      });
      const diff=Math.max(...deltas);
      return {o,points:points+diff};
    });
    const best=options.sort((a,b)=>b.points-a.points)[0].o;
    if(ahead&&policy!=='flex'&&!focus&&B.links(crew,best).length){
      focus=S.role(best.id).k;
      row.lockedAt=s.field;
    }
    row.goal=focus||null;
    return best;
  };
}
function march(index,policy,control='auto',rules='specialize',record,override){
  if(!['specialize','basic','offers'].includes(rules))throw Error('Unknown rules');
  const spec={specialize:true,drafter,enabled:rules!=='offers',offers:true,label:rules};
  return plan(index,policy,control,'live',record,override,spec);
}
module.exports={march,drafter};
if(require.main===module){
  const [start=71000,count=1,control='auto',rules='specialize',keys='plan,collect,greedy,flex,strict,once']=process.argv.slice(2);
  for(let i=+start;i<+start+ +count;i++)for(const k of keys.split(',')){
    console.log(JSON.stringify(march(i,k,control,rules)));
  }
}
