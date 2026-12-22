// The March · one upgraded ranged ally can follow a landed melee strike.
// Everything follows from the crew's existing promotions. No assignment,
// accumulated resource or extra state to restore on a retry.
(function(FO){
'use strict';
if (!FO.flags.marchAssists) return;
const w=FO.world, fx=FO.fx, range=330, recovery=2.5;
const skills={
  pierce:{label:'Piercing shot',color:'#ffdb82',power:90},
  chill:{label:'Chill',color:'#83dafa',power:60},
  blast:{label:'Blast',color:'#ffad72',power:55},
  drain:{label:'Life drain',color:'#d3acff',power:50},
  heal:{label:'Heal',color:'#92edb3',power:90}
};
function style(id) {
  const {attack,tree}=FO.units[id];
  if (!attack.range) return 'melee';
  if (attack.type==='heal'||tree.base==='dryad') return 'heal';
  if (tree.base==='archer') return 'pierce';
  if (tree.base==='snowman'||attack.el==='cold') return 'chill';
  if (['witch','necromancer','banshee'].includes(tree.base)) return 'drain';
  return 'blast';
}
if(FO.flags.marchOpenings) {
  for(const skill of Object.values(skills))skill.power=Math.round(skill.power*.8);
}
function force(type,a,b) {
  // First, second and final shared promotions give 1×, 2× and 3×.
  return skills[type].power*Math.min(a,b);
}
function prepare(s,units) {
  const helpers=[];
  for (const u of units) {
    const p=u.tag && u.team===1 && s.crew[u.tag-1];
    if (!p?.steps) continue;
    const type=style(p.id);
    u.assist={type,rank:p.steps,next:0,count:0};
    if (type==='melee') u.assist.helpers=helpers;
    else helpers.push(u);
  }
  helpers.sort((a,b)=>b.assist.rank-a.assist.rank||a.tag-b.tag);
}
const alive=u=>u?.alive && u.hp>0 && !u.untargetable && !u.under && (!u.carried || u.riding) && !u.poss;
const distance=(u,v)=>Math.hypot(u.x-v.x,u.y-v.y);
function available(u) {
  return alive(u) && u.side===u.team && !u.stunned && !u.buckle &&
    !(u.marchTactic?.order==='reserve' && u.marchTactic.until>w.time) &&
    !u.st.some(s=>s.impl.stun||s.impl.blind||s.impl.lure||s.id==='fear');
}
function resolve(u,r,t) {
  if (!available(r) || !alive(u) || u.side!==r.side || distance(u,r)>range) return;
  const h=r.assist,type=h.type,k=skills[type],power=force(type,h.rank,u.assist.rank);
  const aid=type==='heal';
  if (aid ? !FO.heal(u,power) : !alive(t) || t.side===r.side) return;
  const target=aid?u:t;
  // Label the first response once, then let its coloured shot do the work.
  if (!h.count) fx.text(r.x,r.y-r.def.r*2-9,k.label,k.color,13);
  fx.tracer(r.x,r.y-r.def.r,target.x,target.y-target.def.r,k.color,2.5);
  fx.ring(r.x,r.y,r.def.r+4,k.color,2);
  u.assist.count++;
  h.count++;
  if (aid) fx.ring(u.x,u.y,u.def.r+7,k.color,2);
  else {
    // Power already incorporates both ranks. Normal armour, immunities
    // and deaths still apply. This is never a new primary weapon hit.
    const hit=(v,n)=>FO.damage(v,n/(r.def.marchPower||1),r,{bonus:true,ap:type==='pierce'});
    const hp=t.hp, dealt=hit(t,power);
    if (type==='blast') {
      fx.wave(t.x,t.y,72,k.color,3,.3);
      const near=w.units.filter(v=>v!==t && alive(v) && v.side!==r.side && distance(v,t)<72);
      near.sort((a,b)=>distance(a,t)-distance(b,t));
      for (const v of near.slice(0,3)) hit(v,power*.75);
    } else if (type==='chill' && dealt) FO.applyStatus(t,'chill',2,r);
    else if (type==='drain' && dealt && FO.heal(u,Math.min(hp,dealt)))
      fx.tracer(t.x,t.y-t.def.r,u.x,u.y-u.def.r,'#92edb3',2);
    fx.sparks(t.x,t.y,k.color,4,100,.04,200);
  }
  FO.emit('march-assist',u,r,target,type);
}
// A weapon that can create an opening gets first refusal after on-hit
// traits have run. All other members use the normal hit notification.
FO.on('hit',(t,n,u,o)=>{if(!u?.openers) respond(t,u,o);});
function respond(t,u,o){
  const f=u?.assist;
  if (f?.type!=='melee' || f.next>w.time || !o.direct || o.shot || o.bonus || o.charge==null ||
      !alive(u) || u.side!==u.team || u.side===t.side) return;
  if(u.setters && FO.marchOpenings.anticipate(u)){
    FO.later(.38,()=>{if(f.next<=w.time&&available(u)&&alive(t)&&u.side!==t.side)call(f,u,t);});
    return;
  }
  call(f,u,t);
}
function call(f,u,t){
  const r=f.helpers.find(a=>a.assist.next<=w.time && available(a) && distance(u,a)<=range &&
    (a.assist.type==='heal'?u.hp<u.maxHp:t.hp>0));
  if (!r) return;
  // Finish the initial weapon's on-hit and death hooks first. The helper
  // has a short wind-up, so taking them out really can break a combination.
  f.next=r.assist.next=w.time+recovery;
  FO.later(.09,()=>resolve(u,r,t));
}
FO.marchAssists={prepare,style,skills,force,range,recovery,respond};
})(window.FO);
