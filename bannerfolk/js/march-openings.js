// The March · act on a teammate's real stun, wound or pin.
// A response commits the next regular weapon swing. Nothing here deals
// damage directly, moves a body across a gap, or grants a second attack.
(function(FO){
'use strict';
if(!FO.flags.marchOpenings || !FO.marchAssists)return;
const w=FO.world,A=FO.marchAssists;
const finishers=FO.flags.marchFinishers;
const traits=new Map();
// An arrow may arrive after the shooter's next commitment. Track the
// actual hit until its own on-hit hook applies the pin on that enemy.
const pinHits=new WeakMap();
const names={down:'Knockdown',bleed:'Bleed'};
function profile(id) {
  if(traits.has(id))return traits.get(id);
  const d=FO.units[id], sets=[], takes=[];
  const has=t=>d.traits.some(a=>a.id===t);
  const inflicts=s=>d.attack.inflict?.[0]===s ||
    d.traits.some(a=>a.id==='kw-inflict' && a.p.status===s);
  // Inherited attacks can keep a trait that the latest card no longer
  // mentions. A generic 'down' tag can mean ice, terrain or an air throw.
  if(inflicts('stun') || has('kw-bash') || has('kw-lancedown') ||
     has('kw-halberd') || has('kw-quake') || has('kw-trample')) sets.push('down');
  if(inflicts('bleed') || inflicts('pinned')) sets.push('bleed');
  if(d.ai==='fighter' && d.attack.type==='melee')
    for(const k of Object.keys(names))
      if(d.traits.some(t=>t.id==='kw-vs' && t.p.reads?.includes(k)))takes.push(k);
  const move=inflicts('pinned')?'pin':d.attack.splash?'cleave':has('lifesteal')?'drain':
    has('lunge')||has('hop')?'pounce':'strike';
  const bite=finishers && takes.includes('bleed') && (move==='pounce'||move==='drain');
  // A pin weapon can commit its regular attack to a downed or wounded
  // foe. Its on-hit trait must still land, with its own cooldown.
  if(finishers && move==='pin' && d.ai==='fighter'){
    for(const k of Object.keys(names))if(!takes.includes(k))takes.push(k);
  }
  const out={sets,takes,move,bite};
  traits.set(id,out);
  return out;
}
function links(a,b) {
  const from=profile(a),to=profile(b);
  return from.sets.filter(k=>to.takes.includes(k) &&
    !(finishers && k==='bleed' && from.move==='pin' && to.move==='pin'));
}
// The same three roles drive steering, card previews and the lab.
// Actor identity (including two copies of one form) is checked by callers.
function trio(a,b,c){
  if(!finishers || !profile(c).bite || profile(b).move!=='pin')return false;
  return links(a,b).length>0;
}
function prepare(units) {
  const trained=units.filter(u=>u.assist && u.tag && u.team===1);
  for(const u of trained){
    const list=[];
    for(const v of trained)if(v!==u)for(const k of links(u.def.id,v.def.id))list.push({v,k});
    if(list.length){
      u.openers=list;
      for(const {v} of list)(v.setters??=[]).push(u);
    }
  }
}
const alive=u=>u.alive && u.hp>0 && !u.untargetable && !u.under && !u.carried && !u.poss;
const ready=u=>alive(u) && u.side===u.team && u.assist.next<=w.time;
const free=u=>alive(u) && u.side===u.team && !u.stunned && !u.buckle && !u.thrown &&
  !u.marchOrder && !u.marchTactic && !(u.bannerHunt?.until>w.time) &&
  !u.st.some(s=>s.impl.stun || s.impl.blind || s.impl.lure || s.id==='fear');
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function hunter(u,pin,t){
  let pick, best=-Infinity;
  for(const {v} of pin.openers||[]){
    if(v===u || v===pin || !profile(v.def.id).bite || v.reply || !ready(v) || !free(v) ||
       dist(v,pin)>A.range)continue;
    const gap=Math.max(0,dist(v,t)-v.def._atk.reach(v,t,v.def.attack));
    const score=22*v.assist.rank-gap;
    if(gap<=205 && score>best){pick=v;best=score;}
  }
  return pick;
}
// One real pin can lead to one more commitment. The first two fighters
// have already paid recovery. The third has to pay its own and arrive
// before the victim is freed. A bite can never hand off a second time.
function followPin(pin,t,status,prior){
  const u=prior.u;
  if(prior.chain || !prior.landed || prior.t!==t || u.side!==pin.side ||
     status.t<.32 || status.src!==pin || t.def.immune.includes('bleed'))return;
  const v=hunter(u,pin,t);
  if(!v)return;
  commit(pin,v,t,status,'bleed',prior);
}
function crowd(t){
  let n=0;
  w.forNear(t.x,t.y,100,o=>{
    if(o!==t && o.side===t.side && alive(o) && dist(o,t)<72+o.def.r)n++;
  });
  return n;
}
function offer(u,t,status) {
  const k=status.id==='stun'?'down':(status.id==='pinned'||status.id==='bleed'||(status.id==='rooted' && FO.marchSpecialize && u.openers?.some(o=>o.build?.k==='bleed')))?'bleed':null;
  if(!k || status.src!==u || t.side===u.side || !alive(t) || !alive(u) || u.team!==u.side || status.t<.2 ||
     u.marchTactic?.order==='reserve' || dist(u,t)>A.range)return;
  if(finishers){
    const hit=pinHits.get(t);
    if(status.id==='pinned' && hit?.actor===u && hit.time===w.time){
      pinHits.delete(t);
      FO.marchOpenings.followPin(u,t,status,hit.opening);
      return;
    }
    if(FO.activeAction(u)?.opening)return;
  }
  // In the earlier rules a pin can guide one more ally's normal
  // targeting. No cooldown change or powered recursive reaction.
  if(FO.activeAction(u)?.opening){
    let nearest,limit=120;
    for(const {v,k:kind} of u.openers){
      if(kind!==k || !free(v) || v.reply || v===FO.activeAction(u).opening.u)continue;
      const gap=dist(v,t);
      if(gap<limit){limit=gap;nearest=v;}
    }
    if(nearest){nearest.target=t;nearest.retT=.8;}
    return;
  }
  let best,high=-Infinity,wait=Infinity,near;
  for(const c of u.openers){
    const v=c.v;
    if(c.k!==k || v.reply||!free(v)||dist(u,v)>A.range)continue;
    // A pin can outlast a previous assist. Recheck at the first shared
    // recovery, never queue an attack against a vanished wound.
    const T=FO.marchTradeoffs;
    const due=Math.max(T?T.readyAt(u,c.build):u.assist.next,T?T.readyAt(v,c.build):v.assist.next);
    if(due>w.time){
      wait=Math.min(wait,due-w.time);
      continue;
    }
    const gap=Math.max(0,dist(v,t)-v.def._atk.reach(v,t,v.def.attack));
    const move=profile(v.def.id).move;
    const stride=c.build ? (k==='bleed'?265:155) : k==='bleed'||move==='pounce'?162:112;
    if(gap>stride || gap>Math.max(0,status.t-.15)*260)continue;
    let score=(c.build?220+c.build.level*20:0)+36*Math.min(u.assist.rank,v.assist.rank)-gap;
    if(finishers){
      if(move==='pin' && status.id==='pinned')continue;
      // The same opening cannot fund both moves. Favour a sweep against
      // packed bodies and a supported pin on an isolated, durable target.
      if(move==='cleave' && k==='down' && (near??=crowd(t))>=2)score+=240;
      if(move==='pin'){
        if(t.def.immune.includes('pinned') || v.ts.infpinned>w.time)continue;
        if(t.hp>150 && !t.def.immune.includes('bleed') && hunter(u,v,t))score+=140;
      }
    }
    if(score>high){best=v;high=score;}
  }
  if(!best){
    if(wait>0 && wait<status.t-.22 && !(status.check>w.time)){
      status.check=w.time+wait;
      FO.later(wait,()=>{
        if(status.src===u && t.st.includes(status))offer(u,t,status);
      });
    }
    return;
  }
  commit(u,best,t,status,k);
}
function commit(u,v,t,status,k,chain){
  const build=u.openers?.find(c=>c.k===k&&c.v===v)?.build;
  const window=build?(k==='down'?.95:1.3):chain?1.08:k==='down'?.72:.93;
  v.reply={u,t,status,k,chain,build,at:w.time,until:w.time+window,x:v.x,y:v.y,
    wind:Math.max(w.time+(chain?.25:.16),(v.firedT??-1)+(chain?.5:.35))};
  v.assist.next=w.time+A.recovery;
  if(!chain)u.assist.next=v.assist.next;
  const p=v.reply;
  FO.later(window,()=>{if(v.reply===p)cancel(v);});
  FO.emit('march-opening',u,v,t,k);
}
function live(v,p){
  return w.time<=p.until && p.u.side===v.side && free(v) && alive(p.t) && p.t.side!==v.side &&
    p.t.st.includes(p.status) && p.status.t>0 && p.status.src===p.u;
}
// A missed window costs the pursuit time, but no assist cooldown.
function cancel(v){
  const p=v.reply;
  v.assist.next=w.time;
  // A second hunter can commit just before a long pursuit expires.
  // Return only the turn reserved by this particular opening.
  if(!p.chain && (!FO.marchTradeoffs || p.u.assist.next===p.at+A.recovery))
    p.u.assist.next=w.time;
  v.reply=null;
}
function direct(v,order){
  const p=v.reply;
  if(order || !live(v,p)){cancel(v);return order;}
  const t=p.t,gap=dist(v,t)-v.def._atk.reach(v,t,v.def.attack);
  // Wind up even when already touching. Stop at normal weapon reach.
  // Walking uses the normal path, acceleration, collision and terrain rules.
  if(gap>0 && v.def.speed)
    v.speedMul*=Math.min(1+gap/10,(p.k==='bleed'?375:300)/v.def.speed);
  return {target:t,opening:p};
}
function strike(v,t,a){
  const p=v.reply;
  if(p.t!==t || p.wind>w.time || !live(v,p)){cancel(v);return a;}
  v.reply=null;
  const level=Math.min(p.u.assist.rank,v.assist.rank);
  // Share the assist budget with the actual blow. Its existing trait
  // doubles the damage on a valid target. Armour and dodge still apply.
  // Bite scales with the victim, not with the number of links in the
  // party. Preserve lifesteal, pack damage, shields and the attack clock.
  const power=p.chain ? 135+Math.min(400,.145*t.maxHp) :
    p.k==='down' ? 102*level : 92*level+Math.min(155,t.maxHp*.09);
  if(p.k==='down' && a.sweep)a={...a,splash:a.splash+(finishers?38:18)};

  const action=FO.activeAction(v);
  if(action)action.opening=p;
  if(p.build)return FO.marchBuilds.strike(v,t,a,p);
  // Never amplify a whole piercing volley for one intended pin.
  if(a.type==='shoot')return a;
  // A supported pin holds the victim for the bite. Keep its natural
  // weapon bonus and reserve the extra assist damage for the finisher.
  if(finishers && profile(v.def.id).move==='pin' && !t.def.immune.includes('bleed') &&
     hunter(p.u,v,t))return a;
  return {...a,dmg:a.dmg+power/(v.def.marchPower||1)};
}
FO.on('hit',(t,n,v,o)=>{
  const p=o.action?.opening;
  if(!p || !o.direct || p.t!==t || p.landed || v!==o.action.source)return;
  if(o.shot && (!p.t.st.includes(p.status) || p.status.src!==p.u || p.status.t<=0))return;
  p.landed=true;p.damage=n;
  if(finishers && !p.chain && profile(v.def.id).move==='pin')
    pinHits.set(t,{actor:v,time:w.time,opening:p});
  v.assist.count++;p.u.assist.count++;
  FO.emit('march-follow',p.u,v,t,p.k);
  if(p.build)FO.emit('march-build',p.u,v,t,p.k);
  if(p.chain)FO.emit('march-bite',p.chain.u,p.u,v,t);
});
// When the next swing can create an opening for a nearby specialist,
// allow one beat for it to land before spending the ordinary response.
function anticipate(v){
  return v.setters?.some(u=>ready(u)&&u.cd<.38 && u.target && dist(u,u.target)<92 && dist(u,v)<145);
}
function balance(p,hp,power){
  const {base,branch}=FO.units[p.id].tree;
  if(base==='monkey' && branch==='B'){
    hp=Math.round(hp*1.53);
    if(p.steps===1)power=Math.round(power*117)/100;
  }
  return {hp,power};
}
FO.marchOpenings={profile,links,trio,followPin,prepare,offer,direct,strike,anticipate,balance,names};
})(window.FO);
