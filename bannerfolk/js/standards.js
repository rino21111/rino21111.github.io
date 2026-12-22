// Battle rules shared by the March carrier and the Sandbox standard bearers.
// All clocks, including the AI's decision interval, use simulation time.
(function (FO) {
'use strict';
if (!FO.flags.banners) return;
const w = FO.world;
const list = [
  {id:'oak', name:'Oak', color:'#b7df76', cost:65, radius:190, cooldown:10,
    passive:'Nearby allies resist half of knockback.',
    active:'Hold fast for 3s. Half damage, no knockback.',
    upgrades:[
      {name:'Thorns', desc:'Each defender stuns the first melee attacker.'},
      {name:'Canopy', desc:'Block all incoming shots while braced.'}
    ], veteran:'Nearby allies resist 75% of knockback.'},
  {id:'horn', name:'Horn', color:'#ffc66c', cost:75, radius:210, cooldown:10,
    passive:'Nearby allies move 12% faster.',
    active:'Charge for 3s. Double speed, +60% on the first hit.',
    upgrades:[
      {name:'Trample', desc:'The first melee hit knocks the target down.'},
      {name:'War cry', desc:'Attack 50% faster throughout the charge.'}
    ], veteran:'Nearby allies move 20% faster.'},
  {id:'phoenix', name:'Phoenix', color:'#ff8a5c', cost:105, radius:245, cooldown:14,
    passive:'When an ally falls nearby, attack 35% faster for 3s.',
    active:'Raise up to 3 fallen fighters at half health for 6s.',
    upgrades:[
      {name:'Rekindle', desc:'Fighters rise at full health.'},
      {name:'Wildfire', desc:'Each return burns nearby enemies.'}
    ], veteran:'When an ally falls nearby, attack 35% faster for 5s.'},
  {id:'wolf', name:'Wolf', color:'#8fe8ef', cost:80, radius:260, cooldown:9,
    passive:'Nearby allies hit the marked foe 20% harder.',
    active:'Sprint after one foe for 3s. Ready the next attack.',
    upgrades:[
      {name:'Hamstring', desc:'Slow the quarry by 70% during the hunt.'},
      {name:'Feast', desc:'Slay the quarry to heal hunters by 25%.'}
    ], veteran:'Nearby allies hit the marked foe 30% harder.'},
  {id:'raven', name:'Raven', color:'#c5a0ff', cost:85, radius:180, cooldown:11,
    passive:'Nearby deaths boost allied hits by 25% for 4s.',
    active:'Send nearby enemies fleeing for 2s.',
    upgrades:[
      {name:'Dread', desc:'Freeze foes in terror instead of scattering them.'},
      {name:'Rout', desc:'Fleeing enemies take 50% more damage.'}
    ], veteran:'Nearby deaths boost allied hits by 25% for 6s.'},
  {id:'lantern', name:'Lantern', color:'#ffde8c', cost:95, radius:200, cooldown:12,
    passive:'Nearby allies slowly recover health.',
    active:'Restore 30% health and dispel fear nearby.',
    upgrades:[
      {name:'Purify', desc:'Also clear burns, poison, stun and frost.'},
      {name:'Sanctuary', desc:'Protect the rallied from 40% of damage for 3s.'}
    ], veteran:'Nearby allies recover 50% faster.'},
  {id:'storm', name:'Storm', color:'#8dbbff', cost:90, radius:165, cooldown:10,
    passive:'Movement charges the wave. Allies strike faster at full charge.',
    active:'Blast nearby foes back with lightning.',
    upgrades:[
      {name:'Thunderclap', desc:'Stun enemies caught in the wave for 1s.'},
      {name:'Eye of the storm', desc:'Pull enemies inward and deal 50% more damage.'}
    ], veteran:'Charge twice as fast on the move. Allies strike faster at full charge.'}
];
const byId = new Map(list.map(d => [d.id, d]));
const get = id => byId.get(id);
// One raise a fight (?oneRaise=off). A company's own banner no longer comes back
// every ten seconds: it has one bigger call, and it also saves everyone nearby
// at half health or less. Early it helps a healthy line. Late it saves more of
// them, if the bearer and the wounded last that long. So the question is when.
// time: how long the call lasts, hit: Horn's first blow, up: how many the
// Phoenix raises, heal: the Lantern, blast: the Storm. The Sandbox's standard
// bearers keep the small calls.
const once = {
  oak:{time:3,say:'Hold fast for 3s. Half damage, no knockback.'},
  horn:{time:3,hit:1.6,say:'Charge for 3s. Double speed, +60% on the first hit.'},
  phoenix:{time:6,up:3,say:'Raise up to 3 fallen fighters at half health for 6s.'},
  wolf:{time:3,say:'Sprint after one foe for 3s. Ready the next attack.'},
  raven:{time:2,say:'Send nearby enemies fleeing for 2s.'},
  lantern:{time:3,heal:.3,say:'Restore 30% health and dispel fear nearby.'},
  storm:{blast:1,say:'Blast nearby foes back with lightning.'}
};
const says = d => FO.flags.oneRaise ? once[d.id].say : d.active;
// at: hurt enough to be saved, back: health given, guard: seconds of cover.
const save = {at:.5,back:.6,guard:4,take:.3};
const small = {
  oak:{time:3}, horn:{time:3,hit:1.6}, phoenix:{time:6,up:3}, wolf:{time:3},
  raven:{time:2}, lantern:{time:3,heal:.3}, storm:{blast:1}
};
const single = u => !!(FO.flags.oneRaise && u?.tag && u.banner && u.team===1 && u.side===1);
const call = u => (single(u)?once:small)[u.banner.id];

const carriers = new Set();
let deployed = new WeakSet();
const distance = (a,b) => Math.hypot(b.x-a.x,b.y-a.y);
const visible = t => t?.alive && t.hp>0 && !t.untargetable && !t.under && (!t.carried || t.riding);
const fighter = t => t.def.ai==='fighter' && t.def.attack.dmg>0;
const foe = (u,t) => visible(t) && t.side!==u.side;
const enabled = u => visible(u) && !u.poss && !u.stunned && !u.st.some(s=>s.impl.stun);
const pulseTime = .2;

// The editor can create and remove thousands of units. Only keep references
// to the deployed carriers, re-indexing after the seeded start recreates them.
function attach(u,id,upgrade=null,manual=false,veteran=false) {
  if (!u || !byId.has(id)) return null;
  if (w.mode==='running') carriers.add(u);
  return u.banner={id,upgrade:upgrade===0||upgrade===1 ? upgrade : null,manual,veteran,
    last:-Infinity,uses:0,next:0,charge:0,mark:null};
}
FO.on('start',()=>{
  carriers.clear();
  deployed = new WeakSet(w.units);
  for (const u of w.units) {
    if (!u.banner && u.def.bannerId) attach(u,u.def.bannerId); // a mimic
    if (u.banner) carriers.add(u);
  }
});
FO.on('reset',()=>{ carriers.clear(); deployed=new WeakSet(); });

// A repeated aura refreshes the same status. Numerous copies of a single
// standard cannot compound damage, speed or attack-rate multipliers.
const status=(id,name,color,impl,k)=>{
  FO.defineStatus(id,{name,color,...impl});
  if (k) FO.kw?.tag('status',id,[k]);
};
const strike=(u,t,o)=>t.side!==u.side && !o.bonus && !o.quiet && (o.direct||o.blast);
status('oakBrace','Hold fast','rgba(121,188,93,.13)',{
  onDamaged(t,n,u,o,s) {
    if (u===t) return n;
    if (s.src.banner?.upgrade===1 && o.shot) return 0;
    if (s.src.banner?.upgrade===0 && !s.counter && u?.alive && u.side!==t.side && o.direct && !o.shot) {
      s.counter=true;
      FO.applyStatus(u,'stun',1,t);
    }
    return n*.5;
  }
},'shield');
status('hornPace','Quick march','rgba(245,177,91,.04)',{speedMul:1.12});
status('hornRush','Charge','rgba(255,159,60,.14)',{
  speedMul:2,
  onDeal(u,t,n,o,s) {
    if (s.spent || !strike(u,t,o)) return n;
    s.spent=true;
    if (s.src.banner?.upgrade===0 && o.direct && !o.shot) FO.applyStatus(t,'stun',1.2,u);
    return call(s.src).hit*n;
  }
},'rallied');
status('phoenixFury','From the ashes','rgba(255,115,35,.12)',{rateMul:1.35},'rallied');
status('wolfPack','Pack','rgba(97,200,222,.04)',{
  tick(u,s) {
    const h=u.bannerHunt;
    s.sm=h?.until>w.time && foe(u,h.target) ? 1.3 : 1;
  },
  onDeal(u,t,n,o,s) {
    return s.src.alive && s.src.side===u.side && s.src.banner?.mark===t && strike(u,t,o) ?
      n*(s.src.banner.veteran?1.3:1.2) : n;
  }
});
status('wolfLimp','Hamstrung','rgba(93,220,230,.17)',{speedMul:.3},'held');
status('ravenFeast','Carrion','rgba(172,120,228,.10)',{
  onDeal(u,t,n,o){return strike(u,t,o) ? n*1.25 : n;}
},'rallied');
status('ravenRout','Routed','rgba(183,130,235,.13)',{
  onDamaged(t,n){return FO.hasStatus(t,'fear') ? n*1.5 : n;}
});
status('lanternGuard','Sanctuary','rgba(255,228,130,.14)',{
  onDamaged(t,n){return n*.6;}
},'shield');
status('saved','Saved','rgba(255,226,140,.16)',{onDamaged(t,n,src){return src===t?n:n*save.take;}},'shield');
status('stormPace','Static','rgba(102,173,232,.08)',{rateMul:1.2},'rallied');

function near(u,radius,allies) {
  const group=[];
  w.forNear(u.x,u.y,radius,t=>{
    if (visible(t) && (u.side===t.side)===allies && distance(u,t)<=radius) group.push(t);
  });
  return group;
}
function quarry(u) {
  const b=u.banner;
  if (w.time-b.last<(b.id==='wolf'?call(u).time:3) && foe(u,b.mark)) return b.mark;
  const marked = FO.marchLeader?.actor===u && FO.marchLeader.target;
  if (marked && foe(u,marked)) return marked;
  const preferred=u.target || u.friend?.target;
  if (foe(u,preferred) && distance(u,preferred)<=440) return preferred;
  let best=null,r=440;
  w.forNear(u.x,u.y,r,t=>{
    if (!foe(u,t)) return;
    const d=distance(u,t);
    if (d<=r) { best=t; r=d; }
  });
  return best;
}
function passive(u,d) {
  const b=u.banner;
  if (d.id==='raven' || d.id==='phoenix') return; // triggered on death
  if (d.id==='wolf') b.mark=quarry(u);
  if (d.id==='storm' && b.charge<1) return;
  for (const t of near(u,d.radius,true)) {
    const duration=pulseTime+.06;
    switch(d.id) {
      case 'oak':
        if (t.oakUntil>w.time && !t.oakSlip) break; // active brace
        t.oakUntil=w.time+duration;
        t.oakSlip=b.veteran ? .25 : .5;
        break;
      case 'horn':
        if (!FO.hasStatus(t,'hornRush')) {
          FO.applyStatus(t,'hornPace',duration,u);
          const pace=t.st.find(s=>s.id==='hornPace');
          if (pace) pace.sm=b.veteran?1.2:1.12;
        }
        break;
      case 'wolf':
        FO.applyStatus(t,'wolfPack',duration,u);
        break;
      case 'lantern':
        if (t.hp<t.maxHp && !(t.nextLantern>w.time)) {
          t.nextLantern=w.time+pulseTime-.01;
          FO.heal(t,Math.min(2.8,t.maxHp*.012)*pulseTime*(b.veteran?1.5:1));
        }
        break;
      case 'storm':
        FO.applyStatus(t,'stormPace',duration,u);
        break;
    }
  }
}

FO.on('death',t=>{
  // A leader who falls with the raise unspent spends it going down.
  if (carriers.has(t) && single(t) && !t.banner.uses && w.mode==='running') lastCall(t);
  carriers.delete(t);
  if (t.huntedBy?.until>w.time) {
    for (const hunter of t.huntedBy.pack) if (hunter.alive && hunter.side!==t.side)
      FO.heal(hunter,hunter.maxHp*.25);
  }
  if (t.phoenixUntil || t.def.grid || !carriers.size) return;
  for (const u of carriers) {
    const b=u.banner, phoenix=b?.id==='phoenix';
    if (!b || (phoenix?t.side!==u.side:b.id!=='raven') || !enabled(u)) continue;
    const r=get(b.id).radius;
    if (distance(u,t)>r) continue;
    for (const a of near(u,r,true)) {
      if (phoenix) FO.applyStatus(a,'phoenixFury',b.veteran?5:3,u);
      else FO.applyStatus(a,'ravenFeast',b.veteran?6:4,u);
    }
  }
});

// A spirit is a separate, untagged life. March's original casualty stays
// fallen for the win procession. Summons and echoes are never eligible.
function fallen(u,r) {
  if (w.units.length>=FO.MAX_UNITS) return [];
  const bodies=[];
  for (let i=w.fallen.length-1;i>=0 && bodies.length<call(u).up;i--) {
    const t=w.fallen[i];
    if (t.side!==u.side || t.risen || !deployed.has(t) || t.def.hidden || !fighter(t) ||
        t.def.grid || distance(u,t)>r || w.solidAt(t.x,t.y) || FO.hallowed?.(t.x,t.y,u.side)) continue;
    bodies.push(t);
  }
  return bodies;
}
function rise(u,bodies) {
  const raised=[];
  for (const t of bodies) {
    // Do not repeat a death-spawn, drop a second bomb or inherit the
    // current March order. Reuse the fighter's trained hp and attacks.
    const d={...t.def,_onDeath:[],_onAnyDeath:[],bannerId:null};
    if (d.marchOrder) {
      d.marchOrder=null;
      d._onUpdate=FO.prepUnit(FO.units[d.id])._onUpdate;
    }
    const a=FO.spawn(d,t.x,t.y,u.team,{side:u.side});
    if (!a) break;
    t.risen=a.risen=true;
    a.hp=a.maxHp*(u.banner.upgrade===0?1:.5);
    a.phoenixUntil=w.time+call(u).time;
    a.cd=Math.min(a.cd,.18);
    raised.push(a);
    if (u.banner.upgrade===1) {
      for (const e of near(a,90,false)) FO.applyStatus(e,'burn',4,u);
    }
    FO.later(call(u).time,()=>{
      if (!a.alive) return;
      FO.kill(a,null,{quiet:true});
    });
  }
  return raised;
}
const fear=['fear','terror'];
const purify=[...fear,'burn','poison','stun','chill','frozen'];
// Previewing a call is read-only. The same geometry and immunity checks
// feed the range highlights, button availability and the actual cast.
function ravenTarget(t,b) {
  return !(t.nextRaven>w.time) && !t.def.immune.includes('fear') &&
    (b.upgrade===0 || t.def.ai==='fighter');
}
function targets(u,d=get(u?.banner?.id)) {
  if (!d || !u?.alive) return [];
  const b=u.banner;
  switch (d.id) {
    case 'phoenix': return fallen(u,d.radius);
    case 'wolf': {
      const target=quarry(u);
      if (!target || distance(u,target)>440) return [];
      const pack=near(u,d.radius,true).filter(t=>fighter(t) && !(t.bannerHunt?.until>w.time));
      return pack.length ? [target,...pack] : [];
    }
    case 'raven':
      return near(u,d.radius,false).filter(t=>ravenTarget(t,b));
    case 'storm':
      return near(u,d.radius,false).filter(t=>!(t.nextStorm>w.time));
    case 'lantern': {
      const clean=b.upgrade===0?purify:fear;
      return near(u,d.radius,true).filter(t=>!(t.nextRally>w.time) &&
        (t.hp<t.maxHp || t.st.some(s=>clean.includes(s.id))));
    }
    case 'oak': return near(u,d.radius,true).filter(t=>!FO.hasStatus(t,'oakBrace'));
    case 'horn': return near(u,d.radius,true).filter(t=>fighter(t) && !FO.hasStatus(t,'hornRush'));
  }
}
const missing={
  oak:'Already braced', horn:'No fighters', phoenix:'No fallen', wolf:'No target in range',
  raven:'No foes nearby', lantern:'No wounded', storm:'No foes nearby'
};
function remaining(u) {
  const b=u?.banner;
  if (b && single(u)) return b.uses ? Infinity : 0;
  return b ? Math.max(0,b.last+get(b.id).cooldown-w.time) : 0;
}
function blocked(u,preview=false) {
  if (!u?.banner) return 'No banner';
  if (!u.alive) return 'Leader down';
  if (w.mode!=='running' && !(preview && FO.flags.marchCommander && w.mode==='paused')) return 'Not fighting';
  if (!carriers.has(u)) return 'No banner';
  if (!enabled(u)) return 'Disabled';
  return remaining(u)>0 ? single(u)?'Raised':'Cooling down' : '';
}
function reason(u,preview=false) {
  const why=blocked(u,preview);
  if (why) return why;
  if (FO.encounters?.canCover(u)) return '';
  const b=u.banner, d=get(b.id);
  if (hurt(u).length) return '';
  if (b.id==='raven') {
    const foes=near(u,d.radius,false);
    if (foes.some(t=>ravenTarget(t,b))) return '';
    if (!foes.length) return missing.raven;
    return foes.every(t=>t.def.immune.includes('fear'))?'Immune to fear':'No valid targets';
  }
  return targets(u,d).length ? '' : missing[b.id];
}
const ready=u=>!reason(u);

function hunt(u) {
  const order=u.bannerHunt;
  if (order.until>w.time && foe(u,order.target) && fighter(u) && !u.poss && !u.under && !u.nature) return order;
  u.bannerHunt=null;
  return null;
}
function wave(u,group) {
  const b=u.banner, pull=b.upgrade===1;
  for (const t of group) {
    const len=distance(t,u)||1;
    const sign=pull?-1:1, nx=(t.x-u.x)*sign/len, ny=(t.y-u.y)*sign/len;
    t.nextStorm=w.time+1.5;
    if (b.upgrade===0) FO.applyStatus(t,'stun',1,u);
    FO.damage(t,(20+32*b.charge)*call(u).blast*(pull?1.5:1)/(u.def.marchPower||1),u,{nx,ny,el:'shock',blast:true});
    if (!t.alive) continue;
    let speed=(260+230*b.charge)/Math.sqrt(Math.max(1,FO.bodyOf(t.def).mass*.48));
    if (pull) speed=Math.min(speed,Math.max(0,len-u.def.r-t.def.r)*4);
    if (FO.flags.buckle && !t.def.flying && !t.z) FO.pushBody(t,nx*speed,ny*speed);
    else { t.kx+=nx*speed; t.ky+=ny*speed; }
  }
  b.charge=0;
}
// One signal can give battered members of the company time to answer.
// Same radius, cooldown, original bodies and effect on Auto or by hand.
// Capture before Lantern heals or Phoenix spawns a temporary fighter.
const rallyDuration=4;
// Only company standards can rally. A leader needn't stand on a pixel.
// Track one patch of ground on the same clock as the normal banner AI.
const settleTime=1.2, footing=40;
function rallyCarrier(u) {
  return FO.flags.marchRally && u?.tag && u.banner && u.team===1 && u.side===1 && u.alive;
}
function rallyProgress(u) {
  if (!rallyCarrier(u)) return 0;
  const b=u.banner;
  if (rallyRemaining(u)) return b.held ? 1 : 0;
  return b.anchor ? Math.min(1,(w.time-b.anchor.t+1e-8)/settleTime) : 0;
}
function rallySteady(u) {
  return rallyProgress(u)>=1;
}
function rallyRemaining(u) {
  return rallyCarrier(u) ?
    Math.max(0,(u.banner.rallyUntil||0)-w.time) : 0;
}
function rallyRadius(u) {
  if (FO.encounters?.active && !FO.encounters.active.resolved) return 88;
  return FO.flags.marchRally ? 145 : (get(u?.banner?.id)?.radius || 0);
}
function wounded(u) {
  if (!FO.flags.marchCommander || !u?.tag || !u.banner || u.team!==1 || u.side!==1 || !enabled(u)) return [];
  return near(u,rallyRadius(u),true).filter(t=>t.tag && t.team===1 &&
    t.hp<=t.maxHp*.5 && !t.secondWind);
}
if (FO.flags.marchCommander) status('secondWind','Second wind','rgba(255,202,99,.13)',{
  rateMul:2,
  onDamaged(t,n,src){return src===t?n:n*.25;}
});
function rally(u) {
  const saved=wounded(u);
  for (const t of saved) {
    t.secondWind=w.time+3;
    FO.applyStatus(t,'secondWind',3,u);
  }
  if (!saved.length) return;
  // One response per wave of wounded, regardless of the number caught
  // on the same pulse. Never refresh the fighter's own second wind.
  if (FO.flags.marchRally && u.banner.held) {
    for (const a of near(u,rallyRadius(u),true)) if (a.tag && a.team===1) {
      a.cd=0;
      FO.heal(a,a.maxHp*.25);
    }
  }
  FO.emit('march-rally',u,saved);
}
// Everyone a single raise would save now.
const hurt=u=>single(u) && u.alive ? near(u,get(u.banner.id).radius,true).filter(t=>t.tag && t.hp<=t.maxHp*save.at) : [];
function play(u,group) {
  const saved=hurt(u);
  if (single(u)) u.banner.saved=saved.length;
  for (const t of saved) {
    t.secondWind=w.time+save.guard; // the chevrons over its head
    FO.heal(t,t.maxHp*save.back);
    FO.applyStatus(t,'saved',save.guard,u);
  }
  if (rallyCarrier(u)) {
    u.banner.held=rallySteady(u);
    u.banner.rallyUntil=w.time+rallyDuration;
  }
  rally(u);
  if (!group.length) { FO.emit('banner',u,u.banner.id,group); return; }

  const b=u.banner, {time,heal}=call(u);
  switch (b.id) {
    case 'oak':
      for (const a of group) {
        a.oakUntil=w.time+time; a.oakSlip=0; a.buckle=null; a.kx=a.ky=0;
        FO.applyStatus(a,'oakBrace',time,u);
      }
      break;
    case 'horn':
      for (const a of group) {
        FO.clearStatus(a,'hornPace');
        FO.applyStatus(a,'hornRush',time,u);
        if (b.upgrade===1) {
          const rush=a.st.find(s=>s.id==='hornRush');
          if (rush) rush.rm=1.5;
        }
      }
      break;
    case 'phoenix':
      group=rise(u,group);
      break;
    case 'wolf': {
      const [target,...pack]=group;
      b.mark=target;
      if (b.upgrade===0) FO.applyStatus(target,'wolfLimp',time,u);
      if (b.upgrade===1) target.huntedBy={until:w.time+time,pack};
      for (const a of pack) {
        a.bannerHunt={target,until:w.time+time};
        a.cd=0;
        FO.applyStatus(a,'wolfPack',time,u);
      }
      break;
    }
    case 'raven':
      for (const t of group) {
        t.nextRaven=w.time+6;
        FO.applyStatus(t,b.upgrade===0?'terror':'fear',time,u);
        // Ordinary panic speeds up the runner. The Raven breaks their
        // stride so the pursuing line has a chance to close the gap.
        const fleeing=t.st.find(s=>s.id==='fear' && s.src===u);
        if (fleeing) fleeing.sm=.85;
        if (b.upgrade===1) FO.applyStatus(t,'ravenRout',time,u);
      }
      break;
    case 'lantern': {
      const clean=b.upgrade===0?purify:fear;
      for (const a of group) {
        a.nextRally=w.time+2;
        a.st=a.st.filter(s=>!clean.includes(s.id));
        if (b.upgrade===1) FO.applyStatus(a,'lanternGuard',time,u);
        FO.heal(a,a.maxHp*heal);
      }
      break;
    }
    case 'storm':
      wave(u,group);
      break;
  }
  FO.emit('banner',u,b.id,group);
}
function activate(u) {
  if (blocked(u)) return false;
  const b=u.banner, group=targets(u,get(b.id));
  if (!group.length && !hurt(u).length && !FO.encounters?.canCover(u)) return false;
  b.last=w.time;
  b.uses++;
  // Manual casts can occur between game steps. Spawning an echo or dealing
  // damage must draw reproducible dice even when no seeded step is running.
  FO.withSeed((u.id*65537+b.uses*8191+Math.round(w.time/FO.DT))>>>0,()=>play(u,group));
  return true;
}

function lastCall(u) {
  const b=u.banner;
  u.alive=true; // for the look around only: it has no health, so it saves others, not itself
  const group=targets(u,get(b.id)), any=group.length || hurt(u).length;
  if (any) {
    b.last=w.time;b.uses++;b.fell=true;
    FO.withSeed((u.id*65537+Math.round(w.time/FO.DT))>>>0,()=>play(u,group));
  }
  u.alive=false;
}
// Let the front rank take the initiative. A standard bearer follows one
// step behind and often cannot reach the target personally.
function auto(u,d) {
  if (remaining(u)) return;
  const b=u.banner;
  // Left to itself the company calls as soon as anyone is hurt. That is a fair
  // moment, and a player who watches can find a better one.
  if (single(u)) {
    if (hurt(u).length) activate(u);
    return;
  }
  switch (d.id) {
    case 'oak':
    case 'horn': {
      const radius=d.id==='oak'?105:285;
      const contact=near(u,d.radius,true).some(t=>fighter(t) && (w.time-t.hurtT<.35 ||
        (foe(t,t.target) && distance(t,t.target)<radius+t.def.r+t.target.def.r)));
      if (!contact) return;
      break;
    }
    case 'wolf': if (!b.mark || distance(u,b.mark)>320) return; break;
    case 'raven': if (!near(u,145,false).length) return; break;
    case 'storm': if (!near(u,125,false).length) return; break;
    case 'lantern': {
      const wounded=targets(u,d);
      if (!wounded.some(a=>a.hp<=a.maxHp*.67 || a.st.some(s=>fear.includes(s.id))) &&
          wounded.reduce((n,a)=>n+1-a.hp/a.maxHp,0)<.55) return;
      break;
    }
    case 'phoenix': {
      const bodies=fallen(u,d.radius);
      if (!bodies.length) { b.wait=null; return; }
      if (b.wait==null) b.wait=w.time;
      if (bodies.length<2 && w.time-b.wait<.8 && u.hp>u.maxHp*.4) return;
      b.wait=null;
      break;
    }
  }
  activate(u);
}
function tick(dt) {
  for (const u of carriers) {
    const b=u.banner;
    if (!b || !u.alive) { carriers.delete(u); continue; }
    if (!enabled(u)) continue;
    if (b.id==='storm' && b.charge<1 && u.moving && !u.buckle) {
      const speed=u.travelSpeed ?? Math.hypot(u.vx,u.vy);
      b.charge=Math.min(1,b.charge+speed*dt/(b.veteran?110:220));
    }
    if (w.time<b.next) continue;
    b.next=w.time+pulseTime-.0001;
    const d=get(b.id);
    if (rallyCarrier(u)) {
      if (!b.anchor || distance(u,b.anchor)>footing) b.anchor={x:u.x,y:u.y,t:w.time};
      if (rallyRemaining(u)) rally(u);
    }
    passive(u,d);
    if (!b.manual) auto(u,d);
  }
}
FO.banners={once,save,says,hurt,single,call,list,get,attach,wounded,rallyDuration,rallyRemaining,rallyRadius,rallySteady,rallyProgress,activate,remaining,ready,reason,targets,tick,hunt};
})(window.FO);
