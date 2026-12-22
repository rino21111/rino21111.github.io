// Saved company members carry orders by uid. Resolve them against each
// battle's fresh actors before formations assemble. Advance is ordinary AI.
(function (FO) {
'use strict';
if (!FO.flags.marchOrders) return;
const w=FO.world;
const {hypot,min,max}=Math;
const holdTime=8, reserveTime=3, guardRange=70;
const dist=(u,v)=>hypot(u.x-v.x,u.y-v.y);

function prepare(s,units) {
  if (!s.crew.some(p=>p.order)) return;
  const byId=new Map(units.filter(u=>u.tag && u.team===1).map(u=>[u.tag,u]));
  for (const p of s.crew) {
    const u=byId.get(p.uid), order=p.order;
    if (!u) continue;
    if (order==='reserve') u.marchTactic={order,until:reserveTime};
    else if (order==='hold' && u.def.speed) u.marchTactic={order,until:holdTime};
    else if (order==='guard' && u.def.speed) {
      const ally=byId.get(p.guard);
      if (ally && ally!==u) {
        u.marchTactic={order,guard:p.guard,ally};
        (ally.marchGuards ||= []).push(u);
      }
    }
  }
}
function release(u) {
  u.marchTactic=null;
  u.retT=0;
  return false;
}
const foe=(u,v)=>v?.alive && u.side!==v.side && !v.untargetable && !v.under && !v.carried;
function close(u) {
  let found=false;
  w.forNear(u.x,u.y,u.def.r+w.liveMaxR+50,v=>{
    if (foe(u,v) && dist(u,v)<=u.def.r+v.def.r+50) {
      found=true;
      return false;
    }
  });
  return found;
}

// Watch the ward's immediate surroundings, giving priority to fighters
// actively hunting it. An approaching flank can beat a frontal distraction.
function danger(u,ward) {
  let threat, best=Infinity;
  w.forNear(ward.x,ward.y,180,v=>{
    if (!foe(u,v)) return;
    const d=dist(ward,v);
    if (d>180) return;
    const score=d-v.def.r-(v.target===ward?55:0);
    if (score<best) { threat=v; best=score; }
  });
  return threat || FO.findEnemy(ward);
}

function guard(u,dt,t) {
  const ally=t.ally;
  if (!ally.alive || ally.side!==u.side || w.limber) return release(u);
  const ward=ally.riding || ally;
  if (ward.under || ward.carried || ward.untargetable) return false;
  if (!foe(u,t.enemy) || w.time>=t.scan) {
    t.enemy=danger(u,ward);
    t.scan=w.time+.12;
  }
  const enemy=t.enemy;
  if (!foe(u,enemy)) return false;
  const gap=dist(ward,enemy) || 1;
  const support=u.def.ai==='support';
  if (support) {
    // The normal medic still checks range, line of sight and cooldown.
    if (ally.hp<ally.maxHp) { u.target=ally; u.retT=.15; }
    FO.ai.support(u,dt);
  } else {
    FO.ai.fighter(u,dt,{target:enemy});
    // Engage close attackers, but never pursue a retreating enemy
    // across the field and leave the ward exposed.
    const reach=FO.flags.marchTeamwork ? 54 : 78;
    if (gap<=ward.def.r+enemy.def.r+reach && (!FO.flags.marchTeamwork || dist(u,ward)<64)) return true;
  }
  // Follow one body-length ahead, or behind for healers and shooters.
  // Walk there normally so a collision or shove can break the screen.
  const back=support || FO.roleOf(u.def)==='ranged';
  const post=(back?-1:1)*(ward.def.r+u.def.r+14);
  const x=ward.x+(enemy.x-ward.x)*post/gap-u.x;
  const y=ward.y+(enemy.y-ward.y)*post/gap-u.y;
  const d=max(12,hypot(x,y));
  u.wantX=x/d;
  u.wantY=y/d;
  return true;
}

// Called only in the absence of player orders, banner pursuit, stun,
// blindness or lure. Incoming strikes are handled separately by defend().
function direct(u,dt) {
  const t=u.marchTactic;
  if (u.poss || u.under || u.nature || u.st.some(s=>s.id==='fear')) return false;
  if (t.order==='guard') return guard(u,dt,t);
  if (w.time>=t.until) return release(u);
  if (t.order==='reserve') return true;
  if (close(u)) {
    if (t.still>=.5 && w.time-t.last<=1.5*dt && planted(u)) u.marchBrace=w.time+1.25;
    return release(u);
  }
  if (planted(u)) {
    t.still=dt+(w.time-t.last<=1.5*dt ? t.still : 0);
    t.last=w.time;
  }
  if (u.def.ai==='support') FO.ai.support(u,dt);
  else if (u.def.attack.range) FO.ai.fighter(u,dt,{});
  u.wantX=u.wantY=0;
  return true;
}
function available(u) {
  return u.alive && u.hp>0 && !u.stunned && !u.buckle && !u.poss && !u.under &&
    !u.carried && !u.untargetable && !u.marchOrder && !(u.bannerHunt?.until>w.time) &&
    !u.st.some(s=>s.impl.stun || s.impl.blind || s.impl.lure || s.id==='fear');
}
// Only the first nearby guard lends time to an ally. In a loop the two
// effects cancel, and multiple guards can never stack the attack bonus.
function cover(u) {
  if (!u.marchGuards || !u.alive || u.poss || u.under || u.carried || u.untargetable) return;
  return u.marchGuards.find(g=>g.marchTactic?.ally===u && g.side===u.side &&
    available(g) && dist(g,u)<=guardRange);
}
function pace(u) {
  const ally=u.marchTactic?.ally;
  const giving=ally && cover(ally)===u;
  return (cover(u) ? 2 : 1) * (giving ? .5 : 1);
}
function planted(u) {
  return !u.def.flying && !u.def.attack.range && !u.moving && !u.buckle &&
    hypot(u.kx,u.ky)<8;
}

// Only a primary enemy strike can draw a reaction. Shares are taken
// after armour, so attack bonuses and status effects resolve only once.
function defend(u,n,src,o) {
  if (!src || src.side===u.side || !o.direct || o.pure || o.bonus || o.quiet ||
      o.warded || u.poss || u.carried || u.under) return;
  if (u.marchBrace>w.time && !o.shot && o.charge!=null && available(u)) {
    u.marchBrace=0;
    if (FO.flags.marchTeamwork) o.marchHeld=true;
    if (FO.flags.marchTeamwork && o.isCharge && src.alive && !o.braced) {
      FO.applyStatus(src,'stun',1.75,u);
      FO.fx.text(u.x,u.y-u.def.r-12,'Braced','#8de4ff',14);
    }
    FO.fx.ring(u.x,u.y,u.def.r+7,'#8de4ff',3);
    FO.fx.sparks(u.x,u.y-u.def.r,'#8de4ff',5,55,4,95);
    return {steady:true,kx:u.kx,ky:u.ky,amount:n*.5};
  }
  if (!u.marchGuards || u.marchCover>w.time || FO.hasStatus(u,'guarded')) return;
  for (const g of u.marchGuards) {
    if (g.marchTactic?.ally!==u || g.side!==u.side || !available(g) || dist(g,u)>guardRange) continue;
    u.marchCover=w.time+2;
    FO.fx.tracer(g.x,g.y-g.def.r,u.x,u.y-u.def.r,'#92f7c4',3);
    FO.fx.ring(g.x,g.y,g.def.r+5,'#92f7c4',2);
    g.flash=.09;
    return {guard:g,amount:min(g.hp,n*.5)};
  }
}
// Apply resistance to this impact only. Contact resolution may have
// used either a short shove or a longer skid with transferred momentum.
function cushion(u,p) {
  u.kx=(u.kx+p.kx)*.5;
  u.ky=(u.ky+p.ky)*.5;
  if (u.buckle) { u.buckle.x*=.5; u.buckle.y*=.5; }
}
FO.marchOrders={prepare,direct,defend,cushion,cover,pace,holdTime,reserveTime,guardRange};
})(window.FO);
