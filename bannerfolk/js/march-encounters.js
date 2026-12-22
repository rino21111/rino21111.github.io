// One visible enemy order. The attacker list and victim are chosen from
// deployed fighters. No rerolls, hand-authored counters or input checks.
(function(FO){
'use strict';
if (!FO.flags.marchEncounters) return;
const w=FO.world,B=FO.banners;
let active=null;
FO.defineStatus('raidMomentum',{name:'Advance',speedMul:1.35,rateMul:1.9});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const live=u=>u?.alive && u.hp>0 && !u.untargetable && !u.under && (!u.carried||u.riding);
const red=u=>live(u)&&u.side===0;
const disabled=u=>u.stunned || u.poss || u.st.some(s=>s.impl.stun||s.id==='fear');
const shooter=u=>u.def.attack.range>95;
const rating=u=>u.def.attack.dmg/Math.max(.6,u.def.attack.cd);
function preview(s,units) {
  active=null;
  if (s.field===1 || s.field%5===0 || !s.banner) return;
  const redLine=units.filter(a=>a.team===0&&a.def.ai==='fighter'&&a.def.attack.dmg>0);
  const friends=units.filter(a=>a.tag && a.team===1);
  if (!redLine.length || !friends.length) return;
  const shape=FO.marchFields.route(s.field,s.seed).shape;
  const archers=redLine.filter(shooter),melee=redLine.filter(a=>!shooter(a));
  const shoot=!melee.length || (archers.length>=2 &&
    (['battery','guard','wall'].includes(shape) || melee.length<2));
  const flank=shape==='wings'||shape==='pack';
  const kind=shoot?'volley':flank?'flank':'rush';
  const pool=kind==='volley'?archers:melee;
  const attackOrder=kind==='volley'?rating:u=>u.def.speed;
  const attackers=pool.sort((a,b)=>attackOrder(b)-attackOrder(a)).slice(0,Math.min(5,Math.ceil(redLine.length*.45)));
  const wing=FO.marchCompany.battleSeed(s)&1?1:-1;
  const score=u=>kind==='rush'?u.x+u.def.r+u.maxHp*.08:kind==='volley'?-u.x+wing*(u.y-440)*.4:wing*u.y-u.x*.35;
  const target=friends.sort((a,b)=>score(b)-score(a))[0];
  const at=kind==='rush'?6:kind==='flank'?10:8;
  active={kind,at,warn:at-4,target,attackers,guarded:false,resolved:null,ended:0,
    x:target.x,y:target.y,wing,captain:friends.find(a=>a.banner)};
  return active;
}
function prepare(s,units) {
  const p=preview(s,units);
  if (!p) return;
  p.attackers.forEach((u,index)=>{ u.marchRaid={index}; });
}
// Use the ordinary fighter AI, which preserves range, fear, terrain,
// shields and attack cooldowns. A charge still has to reach the line.
function direct(u){
  const p=active;
  if (!p || p.resolved || !red(u) || !live(p.target) || p.target.side!==1) return null;
  if (p.kind==='volley') return {posted:true};
  if(w.time>=p.at-3.5) return {target:p.target};
  if(p.kind==='rush')return {posted:true};
  const side=u.marchRaid.index%2?-p.wing:p.wing;
  const dx=710-u.x,dy=440+side*180-u.y,d=Math.hypot(dx,dy);
  return d<=25?{posted:true}:{x:dx/d,y:dy/d};
}
function finish(p,result){
  p.resolved=result;p.ended=w.time;
  for(const u of p.attackers){u.marchRaid=null;u.retT=0;}
}
function tick(){
  const p=active;
  if(!p || p.resolved)return;
  const t=p.target,u=p.captain;
  if(!live(t)||t.side!==1||!p.attackers.some(red)){
    // Losing sight of a lifted or hidden ally breaks the enemy order.
    // Only report a casualty if the fighter actually fell.
    p.lost=!live(t)||t.side!==1;
    p.fell=!t.alive || t.hp<=0;
    finish(p,'broken');
    return;
  }
  p.x=t.x;p.y=t.y;
  if(!p.guarded && w.time+1e-7>=p.warn && B.rallyRemaining(u)>0 &&
      u.banner.last+1e-7>=p.warn && inReach(u)){
    p.guarded=true;
  }
  if(w.time+1e-7<p.at)return;
  const volley=p.kind==='volley';
  const hitters=p.attackers.filter(a=>red(a)&&!disabled(a)&&(volley||dist(t,a)<a.def.r+t.def.r+115));
  if(!hitters.length){finish(p,'broken');return;}
  finish(p,p.guarded?'held':'hit');
  if(p.guarded){
    for(const a of hitters) {
      a.cd=Math.max(a.cd,2);
      if(!volley)FO.pushBody(a,210,(a.y-t.y)*1.6);
    }
    for(const a of w.units)if(a.tag&&live(a)&&a.side===1&&dist(a,t)<=145){
      a.cd=0;
      FO.heal(a,a.maxHp*.15);
    }
    return;
  }
  // The units breaking through and their immediate neighbours surge.
  // Isolating the raiders denies their reinforcements the extra attacks.
  for(const a of w.units)if(red(a)&&a.team===0&&hitters.some(h=>dist(h,a)<=165)){
    a.cd=0;
    FO.applyStatus(a,'raidMomentum',4,hitters[0]);
  }
  const rad=p.kind==='flank'?125:150;
  const victims=w.units.filter(a=>a.tag&&live(a)&&a.side===1&&dist(a,t)<=rad)
    .sort((a,b)=>dist(a,t)-dist(b,t)).slice(0,5);
  for(const a of victims){
    const attacker=hitters[0],d=dist(a,t);
    const amount=(60+hitters.length*28)*(1-.45*d/rad);
    FO.damage(a,amount,attacker,{nx:-1,ny:(a.y-p.y)/rad,knock:volley?0:240,shot:volley,blast:true});
  }
}
FO.on('reset',()=>{active=null;});
FO.on('start',()=>{ if(active && !w.units.includes(active.target)) active=null; });
function inReach(u){
  return active && !active.resolved && u && u===active.captain && live(active.target)
    && live(u) && u.side===1 && active.target.side===1 && dist(u,active.target)<=B.rallyRadius(u);
}
function canCover(u){
  return inReach(u) && !active.guarded && w.time+1e-7>=active.warn;
}
FO.encounters={inReach,canCover,prepare,preview,direct,tick,get active(){return active;}};
})(window.FO);
