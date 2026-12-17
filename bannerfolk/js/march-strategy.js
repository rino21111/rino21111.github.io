// The latest recruit or promoted fighter leads one manoeuvre. These hooks
// live on a deployed copy for one battle. They never read the route, the
// forecast, the offer slot or the result of another rollout.
(function (FO) {
'use strict';
if (!FO.flags.marchStrategy) return;
const {world:w,fx}=FO;
const orders={
  rush:   ['Rush','Brace','Stop and stun rushers', '#f7c175',155],
  volley: ['Shooters','Cover','−85% shot damage nearby', '#83daf1',185],
  heavy:  ['Armour','Sunder','Pierce armour and giants', '#fac18e',265],
  swarm:  ['Infantry','Sweep','Blast 3+ clustered infantry', '#ffd776',230],
  flight: ['Flyers','Snare','Stun up to 3 flyers', '#9ce3d0',295],
  magic:  ['Casters','Disrupt','Interrupt up to 3 casters', '#dcadff',440]
};
const tactics={};
for (const [id,[target,label,rule,color,range]] of Object.entries(orders))
  tactics[id]={id,target,label,rule,color,range};

// Base hire, then one manoeuvre per branch. Folded forms such as a
// crossbowman follow the archer's third branch even if hired directly.
const lines={
  knight:'v r v', shielder:'v v r', pikeman:'r h r f', viking:'s h s',
  mummy:'m m h', slime:'r s r', zombie:'s r s', boar:'h h s', ninja:'m m s',
  harpy:'f m f', ghost:'m m f', vampire:'m f h', cub:'h r h', monkey:'f h f',
  lizard:'h h m', archer:'f s f h h', wizard:'m m r s v', snowman:'r s r',
  witch:'m h m', medic:'v m v', necromancer:'s s m', bearer:'v v h',
  banshee:'f s f', dryad:'r r v', alchemist:'s s h', skunk:'s s r',
  golem:'v v s', troll:'h h r', minotaur:'h h s', valkyrie:'f v f', catapult:'s h s'
};
const codes={r:'rush',v:'volley',h:'heavy',s:'swarm',f:'flight',m:'magic'};
function counter(id) {
  const {base,branch}=FO.units[id].tree;
  const key=lines[base]?.split(' ')[branch ? FO.trees[base].branches.indexOf(branch)+1 : 0];
  return tactics[codes[key]];
}
const roles=new WeakMap();
function role(d) {
  if (roles.has(d)) return roles.get(d);
  const base=d.tree?.base || d.id;
  let id;
  if (d.flying) id='flight';
  else if (d.traits.some(t=>['charge','lance','lunge'].includes(t.id)) ||
           ['ninja','werewolf','vampire','bomber'].includes(base)) id='rush';
  else if (['wizard','witch','medic','banshee','necromancer','dryad','bearer'].includes(base)) id='magic';
  else if (['shoot','longshot','lob'].includes(d.attack.type)) id='volley';
  else if (d.armor || d.r>=18 || d.hp>=500 || d.traits.some(t=>t.id==='shield')) id='heavy';
  else id='swarm';
  roles.set(d,id);
  return id;
}
function threats(field) {
  const types={};
  for (const p of field.foes) {
    const d=FO.units[p.id], id=role(d);
    const t=types[id] ||= {id,label:tactics[id].target,count:0,weight:0};
    t.count++;
    t.weight+=Math.max(18,d.cost);
  }
  const groups=Object.values(types).sort((a,b)=>b.weight-a.weight);
  // Two isolated foot soldiers don't make a pack to sweep.
  return groups.length>1 ? groups.filter(t=>t.id!=='swarm' || t.count>=3) : groups;
}

const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function signal(u,t,n) {
  const order=u.def.marchOrder;
  u.marchCount=(u.marchCount||0)+n;
  if (w.time<(u.marchCall||0)) return;
  u.marchCall=w.time+1.4;
  fx.text(t.x,t.y-t.def.r-18,order.label+(n>1?' ×'+n:''),order.color,14);
  fx.ring(t.x,t.y,t.def.r+12,order.color,3);
}
// The manoeuvre does its own damage. The regular attack multiplier is
// calibrated per form and is already applied once inside FO.damage.
function strike(u,t,damage,stun) {
  if (stun) FO.applyStatus(t,'stun',stun,u);
  const {id,color}=u.def.marchOrder;
  if (id==='magic') fx.bolt(u.x,u.y,t.x,t.y,color);
  else if (id==='flight') {
    fx.tracer(u.x,u.y,t.x,t.y,color,2.2);
    fx.ring(t.x,t.y-t.def.r,t.def.r+8,color,2);
  } else if (id!=='swarm') {
    const d=dist(u,t)||1;
    fx.tracer(u.x,u.y,t.x,t.y,color,id==='heavy'?4:2);
    fx.slash(t,(t.x-u.x)/d,(t.y-u.y)/d,color);
    fx.sparks(t.x,t.y,color,6,135,.06,280);
  }
  FO.damage(t,damage/(u.def.marchPower||1),u,{ap:true});
}
function manoeuvre(u) {
  if (u.stunned || u.untargetable || w.time<(u.marchNext||0)) return;
  const {id,color,range}=u.def.marchOrder;
  u.marchNext=w.time+.1;
  const enemies=w.units.filter(t=>t.alive && t.side!==u.side && !t.untargetable && role(t.def)===id);
  const nearest=(a,b)=>dist(u,a)-dist(u,b);
  if (id==='rush') {
    for (const t of enemies) {
      if (t.marchBraced || dist(u,t)>range) continue;
      t.marchBraced=true;
      signal(u,t,1);
      strike(u,t,44+t.maxHp*.28,1.85);
    }
  } else if (id==='swarm') {
    let best=[],center;
    for (const t of enemies) {
      if (dist(u,t)>range) continue;
      const group=enemies.filter(a=>dist(t,a)<=105);
      if (group.length>best.length) { best=group; center=t; }
    }
    if (best.length<3) return;
    signal(u,center,best.length);
    fx.wave(center.x,center.y,105,color,4);
    for (const t of best) strike(u,t,72,1);
    u.marchNext=w.time+2.5;
  } else if (id==='heavy') {
    const t=enemies.filter(t=>dist(u,t)<=range).sort((a,b)=>b.maxHp-a.maxHp || nearest(a,b))[0];
    if (!t) return;
    signal(u,t,1);
    strike(u,t,44+t.maxHp*.22,0);
    u.marchNext=w.time+1.3;
  } else {
    const fly=id==='flight';
    const targets=enemies.filter(t=>dist(u,t)<=range).sort(nearest).slice(0,3);
    if (!targets.length) return;
    signal(u,targets[0],targets.length);
    for (const t of targets) strike(u,t,fly?40+t.maxHp*.24:42,fly?1.6:1.85);
    u.marchNext=w.time+(fly?2.7:3.4);
  }
}
function defend(t,amount,src,o,u) {
  const missile=o.shot || (o.blast && src?.def.attack.type==='lob');
  if (!missile || !src || t.side===src.side || u.side!==t.side || !u.alive ||
      u.stunned || !u.def.marchOrder || dist(u,t)>u.def.marchOrder.range) return amount;
  signal(u,t,1);
  return amount*.15;
}
function prepare(units,pick) {
  if (!pick) return;
  const u=units.find(a=>a.tag===pick);
  if (!u) return;
  const order=counter(u.def.id);
  u.def={...u.def,marchPower:u.def.marchPower||1,marchOrder:order};
  if (order.id==='volley') {
    // The marker also makes a temporary hex restore the private copy.
    for (const ally of units) if (ally.side===u.side)
      ally.def={...ally.def,marchPower:ally.def.marchPower||1,
        _onDamaged:[...ally.def._onDamaged,{impl:{onDamaged:defend},p:u}]};
  } else {
    u.def._onUpdate=[...u.def._onUpdate,{impl:{onUpdate:manoeuvre}}];
  }
}
FO.marchStrategy={counter,threats,prepare,role,tactics};
})(window.FO);
