// Optional discovery prototype. A veteran and a trained partner can
// change how their existing assist is spent. No roster tags or stored XP.
(function(FO){
'use strict';
if(!FO.flags.marchBuilds)return;
const A=FO.marchAssists,O=FO.marchOpenings,w=FO.world;
const kinds=['wall','down','bleed','heal'];
const moves={
  wall:{name:'Counter-shot',effect:'Shoot through an attacker who hits the guard.'},
  down:{name:'Sweep',effect:'Sweep nearby enemies when an ally stuns a foe.'},
  bleed:{name:'Pursuit',effect:'Rush a pinned or bleeding foe and strike harder as it weakens.'},
  heal:{name:'Rescue',effect:'When a hurt ally is hit, heal them and two nearby allies.'}
};
const S=FO.marchSpecialize;
if(S)moves.bleed.effect='Rush a trapped or bleeding foe and hit harder as it weakens.';
const profiles=new Map();
function profile(id){
  if(profiles.has(id))return profiles.get(id);
  if(S){const value=S.profile(id);profiles.set(id,value);return value;}
  const d=FO.units[id],a=d.attack,has=(...ids)=>d.traits.some(t=>ids.includes(t.id));
  const melee=d.ai==='fighter'&&a.type==='melee',p=O.profile(id),style=A.style(id);
  const guard=melee&&has('shield','phalanx','pike','kw-skin','kw-aura');
  const sweep=melee&&(p.takes.includes('down')||a.splash||has('berserk','kw-bash','kw-quake','kw-halberd'));
  const hunt=melee&&(p.takes.includes('bleed')||d.speed>=65||has('lunge','hop','net','berserk','lifesteal'));
  const result={wall:[guard,style==='pierce'],down:[p.sets.includes('down'),!!sweep],
    bleed:[p.sets.includes('bleed'),hunt],heal:[melee,style==='heal']};
  profiles.set(id,result);
  return result;
}
// All callers use promotions paid for in this March. Recruiting a
// Crossbowman doesn't grant the promotion an Archer spends to get there.
function level(u,v){
  if(S)return S.level(u,v);
  return u.steps&&v.steps ? u.steps+v.steps-2 : 0;
}
function links(crew,p){
  const list=[];
  if(!p?.steps)return list;
  for(const ally of crew){
    if(!ally.steps||ally.uid===p.uid)continue;
    for(const [u,v] of [[p,ally],[ally,p]]){
      const a=profile(u.id),b=profile(v.id);
      for(const k of kinds)if(a[k][0]&&b[k][1])list.push({u,v,ally,k,level:level(u,v)});
    }
  }
  return list.sort((a,b)=>b.level-a.level);
}
// Spend an existing training slot on a compatible branch when one
// comes up. Stop favouring that route once both members are veterans.
function offer(team,card){
  if(S)return S.fit(team,card);
  const options=links(team,card);
  if(!options.length)return 0;
  if(card.steps===2&&options.some(o=>o.ally.steps===1))return 30;
  if(card.steps===1)return 20;
  return 0;
}
function prepare(s,units){
  if(!s.discovery)return;
  const actors=units.filter(u=>u.assist&&u.tag&&u.team===1);
  const byId=new Map(actors.map(u=>[u.tag,u]));
  for(const u of actors){
    const p=s.crew[u.tag-1];
    for(const link of links(s.crew,p)){
      if(link.u!==p||!link.level)continue;
      const v=byId.get(link.v.uid),k=link.k;
      if(!v)continue;
      const move={v,k,level:link.level};
      if(k==='wall'||k==='heal'){
        (u.responses??=[]).push(move);
      }else{
        const old=u.openers?.find(c=>c.k===k&&c.v===v);
        if(old)old.build=move;
        else {
          (u.openers??=[]).push({v,k,build:move});
          (v.setters??=[]).push(u);
        }
      }
    }
  }
}
const dist=(u,t)=>Math.hypot(t.x-u.x,t.y-u.y);
const alive=u=>u?.alive&&u.hp>0&&!u.untargetable&&!u.under&&!u.poss&&!u.carried;
const present=u=>alive(u)&&u.team===u.side;
const free=v=>present(v)&&!v.stunned&&!v.buckle&&!v.thrown&&!v.marchOrder&&
  !(v.marchTactic?.order==='reserve'&&v.marchTactic.until>w.time)&&
  !v.st.some(s=>s.impl.stun||s.impl.blind||s.impl.lure||s.id==='fear');
const ready=(u,move)=>(FO.marchTradeoffs?.readyAt(u,move)??u.assist.next)<=w.time;
function counter(u,v,t,n){
  const d=dist(v,t)||1,x=(t.x-v.x)/d,y=(t.y-v.y)/d;
  // Only a second enemy standing behind the attacker, on the same line.
  let next,best=150;
  w.forNear(t.x,t.y,170,q=>{
    if(q===t||q.side===v.side||!alive(q))return;
    const dx=q.x-t.x,dy=q.y-t.y,along=dx*x+dy*y;
    if(along>0&&along<best&&Math.abs(dx*y-dy*x)<q.def.r+13){best=along;next=q;}
  });
  const shot=(q,amount)=>FO.damage(q,amount/(v.def.marchPower||1),v,
    {bonus:true,ap:true,shot:true,knock:160,nx:x,ny:y,inflict:S&&n>=4?['pinned',1.25]:undefined});
  const hit=shot(t,S?35+52*n:128+48*n);
  const through=next&&alive(next)&&next.side!==v.side?shot(next,S?18+32*n:78+32*n):0;
  return hit+through;
}
function rescue(u,v,n){
  const healed=FO.heal(u,S?36+49*n:96+42*n);
  if(!healed)return 0;
  if(S&&n>=4)FO.applyStatus(u,'shielded',2,v);
  const hurt=[];
  w.forNear(u.x,u.y,125,q=>{
    if(q!==u&&q.tag&&q.team===1&&present(q)&&q.hp<q.maxHp&&dist(q,u)<=125)hurt.push(q);
  });
  hurt.sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp||a.tag-b.tag);
  for(const q of hurt.slice(0,2))if(FO.heal(q,S?14+24*n:45+20*n)){
    if(S&&n>=4)FO.applyStatus(q,'shielded',2,v);
    FO.fx.tracer(u.x,u.y-u.def.r,q.x,q.y-q.def.r,'#92edb3',2);
  }
  return healed;
}
function respond(u,amount,t,o){
  if(!u.responses||!o.direct||o.bonus||!present(u)||!alive(t)||t.side===u.side)return;
  const valid=c=>free(c.v)&&dist(u,c.v)<=A.range&&
    (c.k==='heal'?u.hp<u.maxHp*.72:alive(t)&&t.side!==u.side&&dist(c.v,t)<=c.v.def.attack.range+100);
  const pick=u.responses.find(c=>ready(u,c)&&ready(c.v,c)&&valid(c));
  if(!pick)return;
  const {k,v,level:n}=pick;
  const due=w.time+A.recovery;
  u.assist.next=v.assist.next=due;
  FO.later(.11,()=>{
    if(!present(u)||!valid(pick)){
      for(const q of [u,v])if(q.assist.next===due)q.assist.next=w.time;
      return;
    }
    const healed=k==='heal';
    if(!(healed?rescue(u,v,n):counter(u,v,t,n)))return;
    u.assist.count++;v.assist.count++;
    FO.emit('march-build',u,v,healed?u:t,k);
  });
}
// The follow-up uses the real weapon, walking and windup. A missed
// opening, a dead target or a player order can still cancel it.
function strike(v,t,a,p){
  const n=p.build.level;
  if(S){
    const power=v.def.marchPower||1;
    if(p.k==='down')return {...a,sweep:true,splash:Math.max(a.splash||0,58+7*n),
      maxHits:n>=4?4:3,knock:190,dmg:a.dmg+(35+40*n)/power};
    const bonus=Math.min(75*n,(t.maxHp-t.hp)*.42);
    return {...a,dmg:a.dmg+(70+59*n+bonus)/power};
  }
  if(p.k==='down')return {...a,sweep:true,splash:Math.max(a.splash||0,68+5*n),
    maxHits:3,knock:190,dmg:a.dmg+(98+32*n)/(v.def.marchPower||1)};
  const wound=Math.min(325,(t.maxHp-t.hp)*.42);
  return {...a,dmg:a.dmg+(155+58*n+wound)/(v.def.marchPower||1)};
}
FO.on('hit',respond);
FO.marchBuilds={kinds,moves,profile,links,prepare,strike,offer};
})(window.FO);
