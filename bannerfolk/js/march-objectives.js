// One visible task per field. Only original company members earn progress.
// A summon can screen, but it cannot claim a crossing or hold the ground.
(function(FO){
'use strict';
if (!FO.flags.marchObjectives) return;
const w=FO.world, kinds={breakthrough:'Breakthrough',stand:'Last stand',siege:'Siege',ambush:'Ambush'};
let active=null;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const living=u=>u.alive && u.hp>0;
const present=u=>living(u) && !u.under && !u.untargetable && (!u.carried||u.riding);
const friend=u=>present(u)&&u.side===1;
const mobile=u=>u.def.speed && u.def.ai==='fighter' && u.def.attack.dmg;
function deploy(kind,foes,chapter,flip){
  if(kind==='breakthrough'){
    // A second line physically blocks the road, giving the rest of
    // the company time to catch the runners.
    const n=chapter===0?1:chapter<3?3:4;
    for(let j=0;j<n;j++){
      const y=440+(j-(n-1)/2)*92;
      const x=1040;
      if(foes.every(a=>Math.hypot(a.x-x,a.y-y)>FO.units[a.id].r+20))
        foes.push({id:j%2?'pikeman':'shielder',x,y});
    }
  }else if(kind==='ambush'){
    // The western strip is outside the blue deployment area.
    const flank=foes.filter(a=>FO.units[a.id].speed && FO.units[a.id].ai==='fighter')
      .sort((a,b)=>FO.units[b.id].speed-FO.units[a.id].speed).slice(0,Math.min(8,Math.ceil(foes.length*.37)));
    flank.forEach((p,i)=>{p.x=50;p.y=440+flip*(i-(flank.length-1)*.5)*87;});
  } else if(kind==='siege'){
    const n=chapter>=3?2:1;
    if(chapter===0 && foes.length>4)foes.pop();
    for(let j=0;j<n;j++){
      let y=440+flip*(j-(n-1)/2)*214;
      const x=1080;
      // Keep engines behind the line without overlapping the rear guard.
      for(let i=0;i<20;i++){
        const v=y+(i%2?-1:1)*Math.ceil(i/2)*44;
        if(v>=55&&v<=825&&foes.every(a=>Math.hypot(x-a.x,v-a.y)>FO.units[a.id].r+28)){y=v;break;}
      }
      foes.push({id:'catapult',x,y});
    }
  }
}
function preview(s,units,land){
  active=null;
  if(s.field===1||s.field%5===0)return;
  const kind=(land||FO.marchFields.route(s.field,s.seed)).objective;
  if(!kind)return;
  const allies=units.filter(u=>u.tag && u.team===1);
  const red=units.filter(u=>u.team===0);
  const engines=kind==='siege'?red.filter(u=>u.def.id==='catapult'):[];
  const wings=kind==='ambush'?red.filter(u=>u.x<100):[];
  const limit={breakthrough:s.field<6?23:21,ambush:23,stand:29,siege:37}[kind];
  const goal={breakthrough:s.field<11?2:3,stand:11,ambush:Math.ceil(allies.length/2),siege:engines.length}[kind];
  active={kind,goal,limit,allies,engines,wings,line:1120,x:702,y:440,r:130,count:0,
    crossed:new Set(),inside:[],done:null,reason:'',free:false};
  return active;
}
function occupancy(p,units){
  p.inside=p.allies.filter(u=>friend(u)&&dist(u,p)<=p.r);
  p.occupied=units.filter(t=>t.team===0 && t.side===0 && present(t) && dist(t,p)<=p.r).length;
  p.holding=p.inside.length>=2 && p.inside.length>=p.occupied;
}
function prepare(s,units){
  const p=preview(s,units);
  if(!p)return;
  // A default field order keeps Auto functional. Player orders, guards,
  // committed attacks, fear and terrain all retain their normal priority.
  if(p.kind==='stand')occupancy(p,units);
  if(p.kind==='stand')for(const e of units){
    if(e.team===0 && mobile(e) && !e.def.attack.range)e.marchGoal={invader:true};
  }
  const line=p.allies.filter(mobile).sort((a,b)=>b.def.speed-a.def.speed);
  for(const [i,u] of line.entries()){
    u.marchGoal={lane:u.y,runner:!u.def.attack.range || u.def.flying,index:i};
  }
}
function go(u,x,y){
  const dx=x-u.x,dy=y-u.y,d=Math.hypot(dx,dy);
  return d<6?{posted:true}:{x:dx/d,y:dy/d};
}
function direct(u){
  const p=active,g=u.marchGoal;
  if(p && g.invader && u.side===0 && !u.poss){
    if(dist(u,p)>p.r*.71)return go(u,p.x+54,p.y);
    return;
  }
  if(!p || u.side!==1 || u.under || u.poss || u.carried || u.marchTactic)return;
  if(p.kind==='stand'){
    // The company forms up inside the stones and attacks from there.
    if(dist(u,p)>p.r*.74)return go(u,p.x+(g.runner?55:-48),p.y+Math.max(-64,Math.min(64,g.lane-p.y)));
    return {posted:true};
  }
  if(p.kind==='breakthrough'){
    if(p.crossed.has(u))return;
    if(g.runner || p.free || w.time>p.limit-11){
      // Runners try the open shoulders. Ranged allies support the push.
      if(!p.free && w.time<p.limit-6 && !u.def.flying && u.def.attack.type==='melee'){
        // A runner trades blows with a blocker ahead instead of skating
        // through an occupied line. Fast flankers can take a clear lane.
        const target=w.units.find(t=>t.side===0 && present(t) && t.x>=u.x-3 &&
          t.x-u.x < t.def.r+u.def.r+20 && Math.abs(t.y-u.y)<u.def.r+t.def.r+5);
        if(target)return {target};
      }
      const spread=(g.lane-440)*.85;
      return go(u,p.line+40,g.lane+spread);
    }
  }
  if(p.kind==='siege' && (g.runner && (u.def.flying || u.def.speed>=65) || w.time>p.limit-12)){
    let nearest;
    for(const e of p.engines)if(present(e)&&e.side!==1&&(!nearest||dist(u,e)<dist(u,nearest)))nearest=e;
    if(nearest)return {target:nearest};
  }
}
function score(dt){
  const p=active;
  function end(win,reason){p.done=win?'win':'loss';p.reason=reason;return win?1:0;}
  if(!p.allies.some(living))return end(false,'Company fell');
  p.free=!w.units.some(t=>t.side===0 && living(t));
  const elapsed=w.time+1e-7,expired=elapsed>=p.limit;
  if(p.kind==='breakthrough'){
    for(const u of p.allies)if(friend(u)&&u.x>=p.line)p.crossed.add(u);
    p.count=p.crossed.size;
    if(p.count>=p.goal)return end(true,'Line broken');
    if(expired)return end(false,'Crossing closed');
  }else if(p.kind==='stand'){
    occupancy(p,w.units);
    if(p.free && p.holding)return end(true,'Ground secured');
    if(p.holding)p.count=Math.min(p.goal,p.count+dt);
    if(p.count+1e-7>=p.goal)return end(true,'Ground held');
    if(expired)return end(false,'Ground lost');
  }else if(p.kind==='siege'){
    p.count=p.engines.filter(e=>!living(e)).length;
    if(p.count>=p.goal)return end(true,'Artillery silenced');
    if(expired)return end(false,'Artillery survived');
  }else{
    p.count=p.allies.filter(living).length;
    if(p.count<p.goal)return end(false,'Too many losses');
    if(expired || p.free)return end(true,p.free?'Ambush cleared':'Relief arrived');
  }
  if(p.free && (p.kind==='stand' && p.allies.filter(living).length<2 ||
      p.kind==='breakthrough' && p.count+p.allies.filter(u=>living(u)&&!p.crossed.has(u)).length<p.goal))
    return end(false,'Too few survivors');
  return null;
}
// A second prototype treats the task as another way to win. Once the
// window closes, release every goal order and return to normal combat.
function check(dt){
  const p=active,result=score(dt);
  if(!FO.flags.marchBonus)return result;
  if(p.free && p.allies.some(u=>living(u)&&u.side===1)){
    if(result!==1){p.done='win';p.reason='Enemies defeated';}
    return 1;
  }
  if(result!==0 || p.reason==='Company fell')return result;
  p.missed=true;
  for(const u of w.units)delete u.marchGoal;
  return null;
}
FO.on('reset',()=>{active=null;});
FO.on('start',()=>{if(active&&!w.units.includes(active.allies[0]))active=null;});
FO.objectives={deploy,preview,prepare,direct,check,kinds,get active(){return active?.missed?null:active;},get missed(){return !!active?.missed;}};
})(window.FO);
