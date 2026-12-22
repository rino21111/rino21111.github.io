// Orders belong to a single living member of the company. Never save a
// reference to a fighter, because starting a battle rebuilds the world.
(function (FO) {
'use strict';
if (!FO.flags.leader) return;
const w = FO.world, commander=FO.flags.marchCommander;
const directions = new Set(['w','a','s','d']);
const keys = new Set(), hits = [];
const order = {x:0,y:0,target:null};
let actor, mover, destination;
const eligible = u=>u?.alive && u.tag && u.team===1 && u.def.ai==='fighter' && u.def.attack.dmg>0;
const available = ()=>eligible(actor) && !actor.poss && !actor.under && (!actor.carried || actor.riding);
function detach() {
  if (mover?.marchOrder) {
    mover.marchOrder = null;
    mover.retT = 0;
  }
  mover = null;
}
function release() {
  keys.clear();
  order.x = order.y = 0;
  if (!order.target) detach();
}
function clear() {
  order.target = destination = null;
  release();
  hits.length=0;
  actor=null;
}
function bind(u) {
  clear();
  if (eligible(u)) actor=u;
}
function key(k,down) {
  if (!directions.has(k) || !available()) return false;
  if (down) { keys.add(k); destination=null; }
  else keys.delete(k);
  steer();
  return true;
}
function enemy(u) {
  return u?.alive && u.side!==actor?.side && !u.untargetable && !u.under && !u.carried;
}
function command(u,point) {
  if (!available()) return false;
  // A move to an ally's feet should work in a crowd, including on touch.
  const p=FO.encounters?.active;
  const mark=p && !p.guarded && !p.resolved && u===p.target;
  if (commander && u && (u!==actor || mark) && u.side===actor.side) {
    point={x:u.x,y:u.y};
    u=null;
  }
  // A second click releases the mark. A floor click moves to the flag
  // and leaves ordinary combat in charge on arrival.
  if (u && !enemy(u) && u!==actor) return false;
  order.target = u!==order.target && enemy(u) ? u : null;
  destination = u ? null : {x:FO.clamp(point.x,0,FO.W),y:FO.clamp(point.y,0,FO.H),until:w.time+8};
  // A click at the threatened fighter's feet follows them until covered.
  if (destination && (mark || (p && !p.guarded && !p.resolved && p.target!==actor &&
      Math.hypot(destination.x-p.target.x,destination.y-p.target.y)<24))) destination.escort=p;
  steer();
  return true;
}
// Tie a planned signal to this post. Replacing the order, switching to
// Auto, losing the captain or abandoning a blocked route discards it.
function canSchedule() {
  return !!(FO.flags.marchRally && destination && available() && actor.banner?.manual &&
    !FO.banners.remaining(actor) && (w.mode==='running' || w.mode==='paused'));
}
function schedule() {
  if (!canSchedule()) return false;
  destination.signal=!destination.signal;
  return true;
}
function steer() {
  if (!actor) return;
  if (!available()) {
    destination=order.target=null;
    release();
    return;
  }
  const body=actor.riding||actor;
  if (body!==mover) detach();
  if (!enemy(order.target)) order.target=null;
  let x=keys.has('d')-keys.has('a'), y=keys.has('s')-keys.has('w');
  if (destination && !x && !y) {
    const p=destination.escort;
    if(p){
      if(p.resolved || p.guarded || !p.target.alive) {
        destination=null; steer(); return;
      }
      destination.x=p.target.x;
      destination.y=p.target.y;
    }
    const dx=destination.x-body.x,dy=destination.y-body.y;
    const d=Math.hypot(dx,dy);
    if (p) {
      if (d>FO.banners.rallyRadius(actor)-16) { x=dx; y=dy; }
      destination.hold=!x&&!y;
    } else if (commander) {
      // Accept the nearest footing if the marker is occupied. Release
      // a route blocked further away. A shove still moves the captain.
      const planned=destination.signal;
      const crowded=!destination.hold && destination.signal && d<body.def.r+45 && w.time>=destination.stalled;
      if ((d<body.def.r+6 || crowded) && !destination.hold) {
        if (crowded) { destination.x=body.x; destination.y=body.y; }
        destination.hold=w.time+(FO.flags.marchRally?5:2.5);
      }
      if (destination.hold) {
        if (w.time>=destination.hold) destination=null;
        else if (!crowded && d>body.def.r+20) {x=dx;y=dy;}
      } else if (w.time>destination.until || w.time>=destination.stalled) destination=null;
      else {
        if (destination.best==null || d<destination.best-4) {
          destination.best=d;
          destination.stalled=w.time+1.25;
        }
        x=dx;y=dy;
      }
      if (planned && !destination) actor.banner.missedUntil=w.time+1.2;
    } else if (d<Math.max(6,body.def.r*.65) || w.time>destination.until) destination=null;
    else { x=dx; y=dy; }
  }
  // A queued banner still requires a legal target. Never spend it on
  // a blocked approach or before the company is actually in position.
  if (destination?.signal && destination.hold && !x && !y && w.mode==='running') {
    const ready=destination.escort ? FO.encounters.canCover(actor) : FO.banners.rallySteady(actor);
    if (ready && FO.banners.activate(actor)) destination.signal=false;
  }
  const length=Math.hypot(x,y);
  if (commander) order.posted=!!destination?.hold;
  if (!length && !order.target && !order.posted) { detach(); return; }
  order.x=x/(length||1);
  order.y=y/(length||1);
  mover=body;
  mover.marchOrder=order;
}
FO.on('hit',(victim,amount,source)=>{
  if (!actor || source!==actor || victim.side===actor.side || !amount) return;
  // HP has already been deducted. Combine bursts on the same victim
  // and clamp overkill in the same way as the results tally.
  const dealt=Math.max(0,amount+Math.min(0,victim.hp));
  const last=hits.find(h=>h.victim===victim && w.time-h.start<.22);
  if (last) last.amount+=dealt;
  else hits.push({victim,x:victim.x,y:victim.y-victim.def.r*2,amount:dealt,start:w.time});
  if (hits.length>5) hits.shift();
});
function draw(p,v,reduced) {
  if (!actor) return;
  const {cam,dpr}=v, z=cam.z;
  const X=x=>Math.round((x-cam.x)*z), Y=y=>Math.round((y-cam.y)*z);
  p.save();
  p.setTransform(dpr,0,0,dpr,0,0);
  if (actor.alive) {
    const x=X(actor.x),y=Y(actor.y-actor.def.r*2.05-(actor.z||0))-12;
    const color=actor.poss?'#dd9cff':'#ffd376';
    // The cloth itself identifies the leader on a banner march.
    if (!actor.banner) {
      p.fillStyle='#352333';
      p.fillRect(x-7,y-7,2,5);p.fillRect(x+5,y-7,2,5);
      p.fillRect(x-10,y-5,20,11);
      p.fillRect(x-3,y-8,6,4);
      p.fillStyle=color;
      p.fillRect(x-8,y-4,3,6);p.fillRect(x+5,y-4,3,6);p.fillRect(x-2,y-7,4,9);
      p.fillRect(x-8,y,16,4);
      p.fillStyle='#fff8c6';p.fillRect(x-7,y+1,14,1);
      p.fillStyle='#c66339';p.fillRect(x-1,y,2,3);
    }
    const target=order.target;
    if (enemy(target)) {
      const tx=X(target.x),ty=Y(target.y-target.def.r*.4),r=Math.max(14,Math.round(target.def.r*z*1.5));
      p.beginPath();
      for (const i of [-1,1]) for (const j of [-1,1]) {
        const arm=Math.max(7,Math.round(r*.37));
        p.moveTo(tx+i*r,ty+j*(r-arm));p.lineTo(tx+i*r,ty+j*r);p.lineTo(tx+i*(r-arm),ty+j*r);
      }
      p.lineWidth=5;p.strokeStyle='#41222c';p.stroke();
      p.lineWidth=3;p.strokeStyle='#ffdf88';p.stroke();
      const bar=Math.min(r,30);
      p.fillStyle='#41222c';p.fillRect(tx-bar-1,ty+r-2,bar*2+2,5);
      p.fillStyle='#ff9d74';p.fillRect(tx-bar,ty+r-1,Math.round(Math.max(0,target.hp/target.maxHp)*bar*2),3);
    }
    if (destination) {
      const dx=X(destination.x),dy=Y(destination.y);
      p.beginPath();p.ellipse(dx,dy,10,5,0,0,Math.PI*2);
      p.strokeStyle='#452f21';p.lineWidth=4;p.stroke();
      p.strokeStyle=color;p.lineWidth=2;p.stroke();
      p.fillStyle=color;p.fillRect(dx-1,dy-17,2,17);p.fillRect(dx+1,dy-17,9,6);
    }
  }
  while (hits.length && w.time-hits[0].start>.72) hits.shift();
  p.font='bold 18px system-ui';p.textAlign='center';p.lineJoin='round';p.lineWidth=4;
  for (const h of hits) {
    const age=(w.time-h.start)/.72, n=Math.round(h.amount);
    if (!n) continue;
    const x=X(h.x), y=Y(h.y)-9-(reduced?10:age*28);
    p.globalAlpha=Math.min(1,(1-age)*3);
    p.strokeStyle='#351f2a';p.strokeText(n,x,y);
    p.fillStyle='#ffeb97';p.fillText(n,x,y);
  }
  p.restore();
}
window.addEventListener('blur',release);
window.addEventListener('keyup',e=>{if(keys.size) key(e.key.toLowerCase(),false);});
FO.marchLeader={eligible,bind,clear,release,key,steer,command,canSchedule,schedule,enemy,draw,get destination(){return destination;},get actor(){return actor;},get target(){return order.target;}};
})(window.FO);
