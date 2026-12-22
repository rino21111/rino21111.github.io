// Live animation. The simulator owns movement, targets and cooldowns. Poses
// observe them without advancing the simulation or touching its random stream.
(function(FO){
'use strict';
const fine=FO.fine;
if(!fine)return;
const world=FO.world,{sin,cos,min,max,round,floor,abs,hypot,PI}=Math;
const mouths=new WeakMap(), seats=new WeakMap(), wounds=new WeakMap();
fine.muzzle=u=>{
  const p=mouths.get(u);
  return p&&p.at===world.time?p:undefined
};
// The sandbox's Health button. The game has its own switch, in Settings.
fine.bars=false;
fine.gameBars=true;
try { fine.gameBars=localStorage.getItem('bannerfolk.healthBars')!=='off'; } catch (_) {}
fine.setGameBars=on=>{
  fine.gameBars=!!on;
  try { localStorage.setItem('bannerfolk.healthBars',on?'on':'off'); } catch (_) {}
};
// A dodge is an actual evasion from the damage hook. Do not react to a miss as a hit.
const dodges=new WeakMap();
FO.on('dodge',u=>dodges.set(u,world.time));
function evade(u){
  const t=world.time-dodges.get(u);
  return t>=0&&t<.26?sin(PI*t/.26):0
}
fine.arrow=function(c,p){
  const y=p.y-(p.z||0),angle=Math.atan2(p.vy,p.vx);
  c.save();c.translate(round(p.x),round(y));c.rotate(angle);
  c.fillStyle='#342338';c.fillRect(-17,-1.5,19,3);c.fillRect(-4,-3,4,6);
  c.fillStyle=p.flame?'#ff772e':'#edc788';c.fillRect(-15,-.5,15,1);
  c.fillStyle=p.flame?'#ffef73':'#e3f7fc';c.fillRect(-3,-2,2,4);c.fillRect(-1,-1,3,2);
  c.fillStyle=FO.teams[p.src?.team]?.color||'#b2a4a2';c.fillRect(-17,-2,4,4);
  if(p.flame){c.fillStyle='#ff622c';c.fillRect(-11,-2,10,4);c.fillStyle='#ffe682';c.fillRect(-6,-1,6,2)}
  c.restore()
};
// Fix the launch point once so a second throw cannot tug the first one
// around. Use the original aim distance for the arc, including on a miss.
const throws=new WeakMap();
fine.snowball=function(c,p){
  const age=p.max-p.life,range=max(1,hypot(p.ax-p.ox,p.ay-p.oy));
  const distance=hypot(p.x-p.ox,p.y-p.oy),f=clamp(distance/range);
  let hand=throws.get(p);
  if(!hand&&age<.095){
    hand=fine.muzzle(p.src);if(hand)throws.set(p,hand)
  }
  const emerge=(1-ease(age/.105))*(1-f);
  const lift=5+(reduced?.matches?0:min(22,range*.105)*4*f*(1-f));
  const x=round(p.x+(hand?hand.x-p.ox:0)*emerge);
  const y=round(p.y-lift+(hand?hand.y-p.oy+5:0)*emerge);
  const grow=min(p.src.def.growShot||0,distance/200);
  const r=round(max(4,p.rad||0)*(1+grow*1.1)),q=max(2,round(r*.65));
  const speed=hypot(p.vx,p.vy)||1,dx=p.vx/speed,dy=p.vy/speed;
  c.save();
  if(!reduced?.matches)for(let i=1;i<=5;i++){
    const off=(i%2?1:-1)*r*.32*i,back=r*(.65+.55*i);
    const size=max(1,round(r*(.85-i*.13)));
    c.globalAlpha=.9-i*.14;c.fillStyle=i%2?'#fffaff':'#98e1ff';
    c.fillRect(round(x-dx*back-dy*off),round(y-dy*back+dx*off),size,size)
  }
  c.globalAlpha=1;
  c.fillStyle='#295481';c.fillRect(x-r-1,y-q,2*r+3,2*q+1);c.fillRect(x-q,y-r-1,2*q+1,r*2+3);
  c.fillStyle='#68b7e3';c.fillRect(x-r,y-q,2*r+1,2*q+1);c.fillRect(x-q,y-r,2*q+1,2*r+1);
  c.fillStyle='#d5faff';c.fillRect(x-r,y-q,r+q+1,2*q);c.fillRect(x-q,y-r,2*q+1,r+q);
  c.fillStyle='#ffffff';c.fillRect(x-q,y-q,q+1,q);c.fillRect(x-q+1,y-q-1,q,2);
  c.fillStyle='#75bee9';c.fillRect(x+round(q*cos(age*15)),y+round(q*sin(age*15)),2,2);
  c.restore()
};

// Store the direction at contact, since the attacker can turn, disappear,
// or run past its victim during recovery. A physical shove takes precedence
// over the attacker's position (especially for splash and falling rocks).
function normal(dx,dy,fallback){
  const len=hypot(dx,dy);
  return len>.01?[dx/len,dy/len]:[fallback,0]
}
function direction(u,src){
  const shove=hypot(u.kx,u.ky);
  if(shove>22)return [u.kx/shove,u.ky/shove];
  if(src&&src!==u)return normal(u.x-src.x,u.y-src.y,-u.face);
  return [-u.face,0]
}
// The contact frame and the preceding draw must use the same hand. Retain
// the attack's original bearing even when an on-hit hook clears the target.
const strikes=new WeakMap(),gestures=new WeakMap(),sightings=new WeakMap();
// Marching archers don't choose a target until they stop to fire. Use the
// enemy already seen by their formation to start the first draw in time.
FO.on('sighting',(u,t)=>sightings.set(u,t));
fine.strikeOf=u=>strikes.get(u);
fine.beginAttack=function(u,t,charged,action){
  if(!u?.def||!t||u.def.attack.type==='breath')return;
  if(action){strikes.set(u,action);return}
  const [dx,dy]=normal(t.x-u.x,t.y-u.y,u.face);
  const prior=strikes.get(u),alt=prior?!prior.alt:!!(u.id&1);
  strikes.set(u,{dx,dy,face:u.face,t:world.time,charged,aim:t.y-u.y,alt,def:u.def,
    stopped:t.def?.shotCatch&&!(t.noCatch>world.time)||t.def?.thrust})
};
// Abilities that act outside the normal attack cooldown. Only the first
// recipient of a multi-target spell sets the caster's orientation.
const casts=new Set(['spawner','raiseDead','raiseFallen','hex','kw-omen','kw-stare','stoneGaze',
  'kw-miracle','kw-bury','kw-scarabs','kw-dive','kw-possession','kw-possess','kw-blink']);
fine.gesture=function(u,t,id){
  if(!casts.has(id)||!u?.alive||!t||world.mode!=='running'||gestures.get(u)?.at===world.time)return;
  gestures.set(u,{at:world.time,def:u.def,dir:Math.sign(t.x-u.x)||u.face})
};
FO.on('gaze',(u,t)=>fine.gesture(u,t,'stoneGaze'));
// Legacy visual ripple for ?buckle=off. A physical shove only animates
// the fighters it actually reaches, using their own direction and speed.
const jolts=[],reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
function clearJolts(){jolts.length=0}
FO.on('start',clearJolts);FO.on('reset',clearJolts);
function pressure(u){
  let push=0;
  for(let i=jolts.length-1;i>=0;i--){
    const j=jolts[i],age=world.time-j.at;
    if(age>.56){jolts.splice(0,i+1);break}
    if(j.side!==u.team||j.id===u.id||u.face*j.dx>-.36)continue;
    const x=u.x-j.x,y=u.y-j.y,depth=x*j.dx+y*j.dy;
    if(depth<0||depth>107)continue;
    const side=abs(y*j.dx-x*j.dy);
    if(side>48)continue;
    const t=(age-hypot(depth,side)/525)/.32;
    if(t<0||t>1)continue;
    const amp=(1-depth/120)*(1-side/49)*j.dx;
    const f=amp*(sin(PI*min(1,t*1.52))-.28*sin(PI*clamp((t-.62)/.38)));
    if(abs(f)>abs(push))push=f
  }
  return push
}
FO.on('swing',(u,charged,impact)=>{
  if(impact?.landed===false)return;
  const target=impact?.target||u.target;
  if(!FO.flags.buckle&&charged&&target&&guardBody(target.def)&&!reduced?.matches){
    const hit=wounds.get(target);
    if(hit?.guard&&hit.t===world.time){
      if(jolts.length>=24)jolts.shift();
      jolts.push({x:target.x,y:target.y,dx:hit.dx,dy:hit.dy,at:world.time,side:target.team,id:target.id})
    }
  }
});
FO.on('hit',(u,damage,src,o={})=>{
  const last=wounds.get(u);
  // A spear or arrow arriving in the middle of a giant's blow shouldn't
  // cancel the stagger. The particles for both impacts are still shown.
  if(last&&world.time-last.t<.095&&last.damage>damage*(last.t===world.time?1:2))return;
  const [dx,dy]=hypot(o.nx||0,o.ny||0)>.01?normal(o.nx||0,o.ny||0,-u.face):direction(u,src);
  const a=(o.action?.def||src?.def)?.attack,element=o.el||o.inflict?.[0]||a?.el;
  const melee=o.action?o.action.kind==='melee'&&!o.projectile:a?.type==='melee'&&(!FO.spec||FO.spec.trait==='atk-melee');
  const victim=o.action?.target||src?.target;
  const splash=melee&&a?.splash&&victim&&victim!==u;
  const block=u.ts.clangT===world.time&&!melee;
  const guard=block||guardBody(u.def)&&!(u.noCatch>world.time)&&melee&&dx*u.face<-.18;
  const tint=block?'#9cefff':element==='cold'?'#a1faff':element==='fire'?'#ffb259':element==='shock'||a?.type==='zap'?'#bcefff':element==='poison'?'#bcea76':melee?'#ffda80':'#ffe8ad';
  const force=block?.65:clamp(Math.sqrt(damage/max(12,u.def.r*1.72)));
  const weight=block?0:clamp((damage-10)/43+hypot(u.kx,u.ky)/420);
  const flash=damage>max(1,u.maxHp*.003)&&(!last||world.time-last.lit>.14);
  wounds.set(u,{dx,dy,t:world.time,damage,tint,force,weight,block,guard,splash,
    shock:element==='shock'||a?.type==='zap',pull:a?.type==='tongue'&&o.direct,
    back:!guard&&dx*u.face>.22,
    duration:block?.19:.215+.172*weight,lit:flash?world.time:last?.lit??-1})
});
const clamp=x=>min(1,max(0,x));
function ease(x){x=clamp(x);return x*x*(3-2*x)}
// The target of a fighter is not necessarily the one about to hit it.
// Look along each incoming attack once per picture, including arrows aimed
// past the front rank. No retargeting or collision decisions here.
const threats=new Map(),skids=new WeakMap();
function guardBody(d){return FO.flags.coherence?FO.bodyOf(d).guard:d.shotCatch}
function shield(d){return guardBody(d)||(FO.flags.coherence?d.guardPose:d.id==='knight'||d.id.startsWith('knight_'))}
function warn(u,amount){
  if(amount>(threats.get(u)||0))threats.set(u,amount)
}
function anticipate(units){
  threats.clear();
  if(world.mode!=='running'&&world.mode!=='paused')return;
  if(!units.some(u=>shield(u.def)))return;
  for(const foe of units){
    const u=foe.target,d=foe.def,a=d.attack;
    if(!u?.alive||u.side===foe.side||!shield(u.def)||!foe.shotOK||foe.stunned||foe.unseen||a.type!=='melee')continue;
    const dx=foe.x-u.x,dy=foe.y-u.y,dist=hypot(dx,dy)||1;
    if(dx*u.face<dist*.18)continue;
    const gap=dist-d._atk.reach(foe,u,a)*FO.sightMul(foe,a);
    const speed=max(1,(dx*(u.vx-foe.vx)+dy*(u.vy-foe.vy))/dist);
    const lead=FO.isCharging(foe)&&foe.ts.run ? .82 : d.r>=20 ? .51 : .34;
    const time=max(0,gap/speed,foe.cd/max(.01,foe.rateMul));
    if(time<lead)warn(u,ease((lead-time)/(lead*.72))*(d.r>=20||lead>.6?1:.77))
  }
  for(const p of world.shots){
    if(p.lob||p.look==='puff')continue;
    const speed=hypot(p.vx,p.vy);if(!speed)continue;
    const x=p.vx/speed,y=p.vy/speed;
    const span=min(120,min(.25,p.life)*speed);if(!(span>0))continue;
    world.forNear(p.x+x*span*.5,p.y+y*span*.5,span*.5+40,u=>{
      if(!u.alive||u.untargetable||u.side===p.side||!shield(u.def)||x*u.face>-.25||p.hitIds?.includes(u.id))return;
      const dx=u.x-p.x,dy=u.y-p.y;
      const ahead=dx*x+dy*y,reach=u.def.r+(u.def.shotCatch||0)+p.rad;
      if(ahead<0||ahead>span+reach||abs(dx*y-dy*x)>reach)return;
      warn(u,ease(1-(ahead-reach)/span))
    })
  }
}
FO.on('skid',(u,speed)=>{
  const b=u.buckle;
  if(!b||speed<34)return;
  skids.set(u,{at:b.at,nx:b.x/speed,ny:b.y/speed,force:clamp((speed-28)/155)})
});
function slide(u){
  const b=u.buckle,last=skids.get(u);
  if(!FO.flags.buckle||(!b&&!last)||reduced?.matches||u.def.flying||u.swimming||u.z||u.spin||u.def.grid||u.def.roll)return;
  const speed=b?hypot(b.x,b.y):0,age=world.time-(b||last).at;
  if(age<0||(!b&&age>.53))return;
  // Speed is shared with the next rank almost instantly. Keep the initial
  // lurch and let the knee straighten after friction has stopped the feet.
  const k=clamp((speed-28)/134),recent=last&&last.at===(b||last).at;
  const load=max(k*(2-k),recent?last.force*(1-ease((age-.17)/.36)):0);
  if(!load)return;
  return {nx:recent?last.nx:b.x/speed,ny:recent?last.ny:b.y/speed,age,load}
}

// Both bodies sample the same contact clock, even if one turns or dies.
// Keep one motion per fighter. A wall or second collision can interrupt a
// throw, but a shower of glancing shots shouldn't pin anyone in a flinch.
const spans={hammer:.54,plant:.47,rebound:.39,catch:.48,vault:.47,snare:.46,
  spring:.53,reel:.41,backfire:.46,scatter:.51,wall:.35,ram:.36,quench:.31,
  crack:.34,glance:.24,clip:.46,bind:.4,slip:.37,drag:.47,conduct:.34,thaw:.43,check:.33};
const single=new Set(['wall','glance','clip','quench','conduct','thaw','check']);
const springDelay=.105;
let exchanges=new WeakMap();
function clearExchanges(){exchanges=new WeakMap()}
FO.on('start',clearExchanges);FO.on('reset',clearExchanges);
FO.on('exchange',(src,target,e)=>{
  const {kind,at,power}=e;
  if(!FO.flags.exchanges||reduced?.matches||!spans[kind])return;
  const local=!single.has(kind)&&(kind!=='slip'||src.def.attack.type==='melee');
  const spring=kind==='spring'?{src:src.id,target:target.id}:null;
  function note(u,attacker){
    const d=u.def,old=exchanges.get(u);
    if(d.grid||d.roll||u.carried)return;
    const priority=(kind==='wall'?4:kind==='ram'||kind==='slip'?3:local?2:1)+power;
    if(u.hp>0&&old&&at>=old.e.at&&at-old.e.at<.14&&old.priority>=priority)return;
    // The simulator moves the feet across the field. A short ballistic
    // arc above them is shared by the pose and its footprint. Never add
    // another jump on top of a real throw or a swimmer's waterline.
    let up=0,start=.02,end=.29;
    if(attacker){
      if(kind==='spring'){up=1.08;start=springDelay;end=.39}
      if(kind==='vault'){up=d.flying?1.03:.88;start=.056;end=.34}
      if(kind==='backfire'){up=.85;start=.039;end=.32}
      if(kind==='rebound'){up=.37;start=.04;end=.24}
    }else{
      if(kind==='hammer'){up=1.52;end=.375}
      if(kind==='scatter'){up=1.18;end=.33}
      if(kind==='catch')up=.55;
      if(kind==='reel')up=.43;
      if(kind==='ram')up=.32
    }
    const strength=.36+.64*power;
    up*=strength*(d.speed?min(1,18/d.r):0);
    exchanges.set(u,{e,attacker,def:d,priority,strength,start,end,up,spring})
  }
  if(local&&src!==target)note(src,true);
  note(target,false)
});
// A second impact can split the slime or carry a fighter out of reach
// before the return impulse. Only a real release starts the bounce.
FO.on('spring-release',(src,target)=>{
  const a=exchanges.get(src),b=exchanges.get(target);
  if(a?.spring?.target===target.id)a.spring.released=true;
  if(b?.spring?.src===src.id)b.spring.released=true
});
function exchangeOf(u){
  if(!FO.flags.exchanges||reduced?.matches||u.carried||u.spin||
    world.mode!=='running'&&world.mode!=='paused')return;
  const a=exchanges.get(u);
  if(!a||u.def!==a.def)return;
  const age=world.time-a.e.at;
  if(a.spring&&!a.spring.released&&age>springDelay+.1)return;
  if(age>=0&&age<spans[a.e.kind])return a
}
function altitude(u,a){
  if(!a?.up||u.z||u.swimming||a.spring&&!a.spring.released)return 0;
  const f=clamp((world.time-a.e.at-a.start)/(a.end-a.start));
  return 4*f*(1-f)*a.up
}

// Articulate the hands, feet and head with the same quantised poses used
// by each rig. Keep contact at .45, then let a pin hold or a parry snap
// the arm back. Never retime another swing or create an attack on a miss.
function articulate(s,a){
  const {e,attacker}=a,{kind,at,nx}=e;
  const age=world.time-at,t=age/spans[kind],u=s.unit;
  const guard=!attacker&&(kind==='glance'||kind==='rebound'||kind==='vault')&&
    shield(s.def)&&nx*s.dir<0&&!(u.noCatch>world.time);
  const set=guard||kind==='catch'&&attacker;
  const air=altitude(u,a),plant=1-ease((t-.47)/.47);
  if(s.active&&attacker&&s.stroke?.t===at&&s.swing>.45){
    const f=(s.swing-.45)/.55;
    const hold=kind==='catch'||kind==='snare'||kind==='drag'||kind==='slip';
    const snap=kind==='rebound'||kind==='vault'||kind==='crack';
    if(hold||snap)s.swing=round((.45+.55*(hold?f*f:f*(2-f)))*40)/40
  }
  if(set&&s.active)s.brace=max(s.brace,round(6*plant)/6);
  if(air)s.brace=round(6*s.brace*(1-clamp(air*2)))/6;
  if(kind==='catch'&&!attacker)s.drive=round(6*s.drive*(1-ease(t/.24)))/6;
  if(!attacker&&kind!=='slip'&&kind!=='glance'&&kind!=='quench'){
    // A shoulder-to-shoulder collision and a wall need a recovery step
    // even though neither supplies a wound or a damage flash.
    const strain=a.strength*(guard?.45:1);
    if(kind==='ram'||kind==='wall'){
      s.hit=max(s.hit,round(6*strain*(1-ease(t/.47)))/6);
      s.backhit=(kind==='wall'?-nx:nx)*s.dir>.18
    }
    s.recoil=max(s.recoil,round(6*strain*ease(t/.37)*(1-ease((t-.56)/.44)))/6)
  }
  if(!s.def.flying&&s.active&&!u.z&&!u.swimming){
    if(air&&kind==='backfire'){
      s.beastCue=-round(10*(age-a.start)/(a.end-a.start))/10
    }else if(air&&kind==='vault'&&s.family==='cub')s.beastCue=-round(8*air)/8;
    if(kind==='check'){
      const trip=ease((t-.21)/.56);
      s.walk=round(4*max(s.walk*(1-plant),sin(PI*t)))/4;
      s.gait=round(16*trip);s.stride=s.gait*PI/16;
      s.drive=round(6*s.drive*trip)/6
    }else if(air||kind==='bind'||kind==='slip'){
      // Take a crossing step in the direction of the wheel. Small
      // airborne fighters kick their feet out and tuck before landing.
      const wheel=kind==='bind'||kind==='slip';
      const kick=wheel?sin(PI*t):min(1,air);
      const turn=wheel?(attacker?-1:1)*(e.turn||1):nx*s.dir;
      s.walk=round(4*max(s.walk*(1-plant),kick))/4;
      s.gait=(round(8+turn*t*32)+32)%32;s.stride=s.gait*PI/16
    }else if(set||kind==='plant'||kind==='snare'||kind==='spring'||kind==='drag'||kind==='conduct'){
      s.walk=round(4*s.walk*(1-plant))/4
    }
  }
  s.exchange=a
}

// The cadence belongs to the line. A stationary guard can lower a
// shoulder with the others, but only a moving fighter takes a step.
fine.rankStep=.44;
const marchingDead=new Set(['mummy','skeleton','zombie','vampire']);
function rankOf(u){
  if(!FO.flags.ranks||reduced?.matches||world.mode!=='running'&&world.mode!=='paused')return;
  const r=FO.ranks?.state(u);
  if(!r||world.time<r.since||world.time<r.beat||!u.alive||u.stunned||u.carried||u.under||
    u.z||u.swimming||u.thrown||u.def.flying||u.def.grid||u.def.roll||u.spin||u.slick||u.blind||
    u.buckle||FO.isCharging(u)||u.swing>0||u.fleeT>0||u.slipT>0||u.kx*u.kx+u.ky*u.ky>32*32)return;
  return r
}
function marchStep(u,r){
  if(r?.mode!=='advance'||!u.moving)return;
  const m=fine.rhythm(u.def);
  // A shuffle keeps its own drag between steps. Non-walkers keep their
  // full native cycles, including hops, slithers and the slime's squash.
  if(m.gait!=='march'&&m.gait!=='guard'&&!marchingDead.has(m.base))return;
  const hit=wounds.get(u);
  if(hit&&world.time-hit.t<hit.duration||u.firedT!=null&&world.time-u.firedT<m.recover||exchangeOf(u)||evade(u))return;
  return (world.time-r.beat)/fine.rankStep
}
const looseFoot=fine.foot;
fine.rankWalk=u=>marchStep(u,rankOf(u))!=null;
fine.foot=u=>{
  const step=marchStep(u,rankOf(u));
  return step==null?looseFoot(u):floor(step)
};

// Keep the existing gait, shield anchor and attack frames. The group
// only directs weight over a planted foot. The sim owns positions.
function linePose(s,r){
  const u=s.unit,d=s.def,age=world.time-r.since;
  const into=ease(age/.15),first=into*(1-ease((age-.16)/.28));
  const speed=s.walk?clamp(hypot(u.vx,u.vy)/max(1,d.speed)):0;
  const x=r.x-u.x,y=r.y-u.y,dist=hypot(x,y);
  const toward=dist?x/dist:0,across=dist?(r.ax*y-r.ay*x)/dist:0;
  const forward=abs(r.ax)>.23?Math.sign(r.ax):s.dir;
  const shielded=shield(d)&&!(u.noCatch>world.time);
  let guard=0,lean=0,turn=0,press=0,narrow=0;
  if(r.mode==='advance'){
    const step=marchStep(u,r);
    let plant=0;
    if(step!=null){
      // These native rigs swing on sine, the rest on cosine. Align
      // the heel strikes and shorten the stride as the column slows.
      const sine=d.id==='shielder'||marchingDead.has(s.family);
      const phase=(step%2)*PI;
      const drag=s.rhythm.gait==='shuffle'?.29*(1-cos(phase*2)):0;
      s.gait=round((phase+drag)*16/PI+(sine?8:0))%32;
      s.stride=s.gait*PI/16;
      s.walk=round(4*clamp(speed*1.26))/4;
      plant=speed*(1-ease((step%1)/.43))
    }
    const set=first*(1-speed);
    guard=.46-.21*speed+.13*plant+.21*set;
    press=.058*plant+.076*set;
    lean=forward*(.047*speed+.065*set);
    turn=forward*(.049*plant-.023*speed)
  }else if(r.mode==='cover'){
    // Close the shoulder over the gap, without stepping out of line.
    guard=.88-.27*speed;
    press=.063+.052*first;
    lean=forward*(.078+.067*first);
    turn=toward*.086+forward*.05*across;
    narrow=.05*abs(across)
  }else if(r.mode==='fill'||r.mode==='return'){
    const fill=r.mode==='fill',far=ease((dist/d.r-.52)/1.53);
    const facing=far*toward+(1-far)*r.ax;
    // A separated fighter turns edge-on, then opens the stance as
    // the line comes within reach. Keep a raised guard facing a threat.
    if(!fill&&s.brace<.5&&abs(facing)>.4&&age>.084)s.dir=Math.sign(facing);
    const pivot=fill?0:sin(PI*clamp(age/.21));
    const drive=speed*far;
    guard=fill?.71-.43*drive:.45*(1-far);
    press=.074*drive+.093*first+.054*(1-far);
    lean=facing*((fill?.21:.13)*drive+.09*first);
    turn=toward*(fill?.078:.13)*drive+across*(.095*first+.06*drive);
    narrow=.21*pivot+.13*abs(across)*drive
  }else return;
  if(shielded||s.family==='pikeman')s.brace=max(s.brace,round(6*guard*into)/6);
  s.line={lean:lean*into,turn:turn*into,press:press*into,narrow:narrow*into}
}
// Both the roster and the battle sample the native drawing on these
// curves. The clock and the target belong exclusively to the battle.
function gather(rhythm,pull){
  if(rhythm.style==='draw'||rhythm.style==='bolt')return .39*ease(pull/.91);
  const start=rhythm.start;
  return .27*ease(pull/(start-.08))+.135*ease((pull-start)/(1-start))
}
function follow(rhythm,dt,recover,charged,driving,quick){
  const hold=min(.29,(charged?.074:rhythm.hold)/recover);
  const f=clamp((dt/recover-hold)/(1-hold));
  return .45+.55*(driving?f*(.74+.26*f):quick?f*(1.45-.45*f):f)
}
// Local demonstration poses only. There is no preview unit in the world,
// no temporary cooldown, and hovering a card never fires a combat event.
fine.previewPose=function(def,age){
  const rhythm=fine.rhythm(def),{lead,recover,style}=rhythm;
  const span=lead+recover+1.22,tick=floor(age*24)%Math.ceil(span*48);
  const step=floor(tick/24/span),t=tick/24-span*step,dt=t-.76-lead;
  const walk=def.speed?round(4*ease((.78-t)/.19))/4:0;
  const gait=walk?round(fine.stride({def,phase:t*min(9,def.speed/(4+def.r*.8))})*16/PI)%32:0;
  let swing=t<.76?0:dt<0?gather(rhythm,1+dt/lead):dt<recover?
    follow(rhythm,dt,recover,false,def.r>=20,def.speed>=85):0;
  const breath=style==='inhale'&&dt>=0?clamp(1-(dt-.12)/.28):0;
  if(style==='inhale')swing=dt>=0?0:min(.27,swing);
  return fine.frame(def,{def,unit:null,variant:0,team:0,face:1,tick,time:tick/24,walk,gait,stride:gait*PI/16,
    swing:round(swing*40)/40,alt:!!(step%2),hit:0,recoil:0,backhit:false,aimY:0,breath:round(breath*8)/8,
    brace:guardBody(def)?ease(swing/.28)*(1-ease((swing-.46)/.54)):0,drive:0})
};
function state(u,clock){
  const def=u.def,a=def.attack,time=world.time,march=u.ts.fm&&!u.ts.fm.firing;
  const t=march?sightings.get(u):u.target||(FO.flags.coherence&&u.ts.contactTarget);
  const active=world.mode!=='over'&&!u.stunned&&(!u.carried||!!(FO.flags.coherence&&u.riding&&!u.thrown));
  const rhythm=fine.rhythm(def),family=rhythm.base,dragon=family==='babydragon'||def.id==='dragon';
  const heavy=def.r>=20,bow=rhythm.style==='draw'||rhythm.style==='bolt';
  const spell=a.type==='zap'||a.type==='heal'||rhythm.style==='grow'||family==='wizard'||family==='witch'||family==='necromancer';
  const quick=a.type==='melee'&&!heavy&&def.speed>=85&&!def.thrust;
  const rate=world.units.length>600?14:24;
  const variant=u.id%4,tick=floor((u.stunned?0:clock)*rate)+(u.id%12)*7;
  // Vary the weight shift and the recovery, keeping impact locked to the
  // simulator's strike. Adjacent fighters don't all wind up on one tick.
  const timing=((u.id*47)%31)/30;
  const dt=u.firedT==null?Infinity:time-u.firedT;
  let swing=0,breath=0,aimY=0,brace=0,drive=0;
  const contact=strikes.get(u),stroke=contact&&contact.def===def&&contact.t===u.firedT?contact:null;
  const gesture=gestures.get(u);
  const stream=FO.flags.coherence&&FO.streamOf(u);
  let casting=false;
  if(active&&world.mode!=='edit'){
    const driving=a.type==='melee'&&(heavy||stroke?.charged);
    const period=(a.cd||1)/max(.1,u.rateMul);
    const recover=min(period*.52,(stroke?.charged?max(.43,rhythm.recover):rhythm.recover)*(1.09-.16*timing));
    const lead=(a.type==='breath'||a.type==='kamikaze'?rhythm.lead:min(period*.46,rhythm.lead))*(.87+.27*timing);
    if(FO.flags.coherence&&u.riseK<1){
      // Eruption and the first deliberate bite are separate beats.
      swing=gather(rhythm,u.riseK)
    }else if(dt>=0&&dt<recover){
      // Contact is frame .45 on every rig. Hold the fastest part of
      // the gesture for two frames, follow through, then ease home.
      swing=follow(rhythm,dt,recover,stroke?.charged,driving,quick)
    }else if(u.swing>0&&dt>.22){
      // Trait attacks such as a healer's last stand use a swing timer.
      swing=.45+.55*clamp(1-u.swing/.22)
    }else if(t?.alive&&u.shotOK&&u.cd<lead*u.rateMul){
      const distance=hypot(t.x-u.x,t.y-u.y);
      const reach=FO.flags.coherence&&u.riding?FO.mountedReach(u)+t.def.r:
        def._atk.reach(u,t,a)*FO.sightMul(u,a)*(march?.92:1);
      // Start to brace as the gap closes. A predicted strike is a pose
      // only, and never produces an impact flash or recoil.
      const approach=max(1,((t.x-u.x)*(u.vx-t.vx)+(t.y-u.y)*(u.vy-t.vy))/max(1,distance));
      const travel=(distance-reach)/approach;
      const remaining=max(0,u.cd/max(.01,u.rateMul),travel);
      if(remaining<lead&&!(a.min>distance)){
        const pull=1-remaining/lead;
        // Leave time for a silhouette to read before accelerating into
        // contact. No anticipatory frame can drop an arrow or emit a hit.
        swing=gather(rhythm,pull)
      }
    }
    if(a.type==='breath'){
      breath=clamp((.38-dt)/.24);
      swing=breath?0:min(.27,swing)
    }
    if(stream?.def===def&&time>=stream.at){
      breath=max(breath,clamp((.31-(time-stream.at))/.19))
    }
    if(family==='siren'){
      // The verse clock pauses when the singer is stunned.
      const ph=u.ts.ph??2;
      swing=u.ts.on?.46+.18*(1+sin(ph*PI*2.5)):.31*ease(1-ph/.45)
    }else if(family==='crypt'){
      const sp=u.ts.sp;
      if(sp>0&&sp<.52)swing=.31*ease(1-sp/.52)
    }else if(family==='bearer'&&u.friend?.alive){
      // Raise the standard to the cadence of the fighter being followed.
      const dt=time-u.friend.firedT;
      if(dt>=0&&dt<.46)swing=.45+.55*dt/.46
    }
    if(gesture?.def===def&&time-gesture.at<.46&&time>=gesture.at&&dt>.22){
      casting=true;swing=.45+.55*ease((time-gesture.at)/.46)
    }
    // Keep the weapon drawn as the fighter closes. The normal contact
    // frame still comes exclusively from the simulation's next strike.
    const reply=u.reply;
    if(reply && !u.stunned && dt>.16){
      swing=gather(rhythm,clamp((time-reply.at)/(reply.wind-reply.at)))
    }
    if(heavy&&!dragon&&swing){
      const offset=stroke&&swing>=.45?stroke.aim:t?t.y-u.y:0;
      aimY=FO.clamp(round(offset),-7,8)
    }
  }
  const wound=wounds.get(u),age=wound?time-wound.t:1;
  const hitAge=world.mode==='over'||age<0||!wound?1:clamp(age/wound.duration);
  const hurt=hitAge===1?0:wound.force*(1-ease((hitAge-.12)/.82));
  const recoil=hitAge===1?0:round(6*wound.force*ease((hitAge-.21)/.38)*(1-ease((hitAge-.62)/.38)))/6;
  // Let a blow to the back fold the body over the front foot.
  const hit=hurt*(wound?.back?.78:clamp(.55-.53*u.face*(wound?.dx||0)));
  const face=casting?gesture.dir:stroke&&dt<(heavy||stroke.charged?.24:.13)&&swing>=.45?stroke.face:u.face;
  const alt=!!swing&&(contact?(swing<.45?!contact.alt:contact.alt):!!(u.id&1));
  const planted=(bow||spell)&&swing>.11&&swing<.77&&hypot(u.vx,u.vy)<def.speed*.6;
  const skid=active?slide(u):null;
  if(active&&world.mode!=='edit'&&!u.swimming&&!u.z){
    if(shield(def)&&!(u.noCatch>time)){
      brace=threats.get(u)||0;
      if(t?.alive&&u.shotOK&&t.side!==u.side&&(t.x-u.x)*face>0){
        const gap=hypot(t.x-u.x,t.y-u.y)-def.r-t.def.r;
        // The wedge is visible from the second and third ranks, but only
        // the actual point of contact should react to the impact.
        // Hold through the front rank's impact until the shove reaches
        // this rank. A charge ends on the first strike in the simulation.
        const attack=strikes.get(t);
        const charge=FO.isCharging(t)&&t.ts.run&&t.moving ? 1 :
          attack?.charged ? 1-ease((time-attack.t-.09)/.24) : 0;
        if(charge){
          const reach=143+timing*28;
          brace=max(brace,charge*ease((reach-gap)/113))
        }
        brace=max(brace,(.33+.08*timing)*ease(1-gap/32))
      }
      if(wound?.guard&&age>=0)brace=max(brace,1-ease((age-.13)/.28));
      if(skid)brace=max(brace,skid.load);
      if(family==='knight')brace*=1-ease((swing-.25)/.19)*(1-ease((swing-.61)/.39));
    }
    if(u.ts.run&&FO.isCharging(u)&&u.moving&&t?.alive){
      const gap=hypot(t.x-u.x,t.y-u.y)-def.r-t.def.r;
      drive=ease(1-gap/(106+timing*22))
    }else if(stroke?.charged&&dt>=0)drive=1-ease((dt-.05)/.22)
  }
  brace=round(brace*6)/6;drive=round(drive*6)/6;
  let walk=active&&u.moving&&!planted&&!u.riding?1:0;
  let gait=walk&&(!dragon||!def.flying)?round((fine.stride(u)%(2*PI))*16/PI):0;
  if(skid&&skid.load>.12){
    // Halt the march. Both soles stay planted at full extension, then
    // the boots take a single backward step to catch the sliding body.
    walk=0;gait=0;
    if(guardBody(def)){
      const step=ease((skid.age-.088)/.2);
      walk=round(min(1,skid.load*2.3)*4)/4;
      // Base shield uses sine to spread the feet. Its upgrades use cosine.
      gait=((def.id==='shielder'?8:0)+round(32*step*(skid.nx*face>0?1:-1))+32)%32
    }
  }
  const pose={def,unit:u,team:u.team,variant,tick,gait,time:tick/rate,stride:gait*PI/16,brace,drive,
    rhythm,casting,alt,backhit:hitAge<1&&wound.back,hitAge,
    face:1,walk,swing:round(swing*40)/40,hit:round(hit*6)/6,
    breath:round(breath*8)/8,aimY,scared:!!(u.st.length&&FO.hasStatus(u,'fear')),dragon,
    heavy,bow,spell,quick,active,dir:face,hurt,wound,stroke,family,recoil,skid};
  pose.beastCue=fine.beastCue?.(pose)||0;
  const exchange=exchangeOf(u);
  if(exchange)articulate(pose,exchange);
  else if(FO.flags.ranks&&active&&!skid&&!pose.swing&&!pose.scared&&!pose.beastCue&&!drive&&
    hitAge===1&&!casting&&!breath&&!evade(u)){
    const rank=rankOf(u);
    if(rank)linePose(pose,rank)
  }
  return pose
}
fine.poseState=state;
fine.pose=(u,clock)=>fine.frame(u.def,state(u,clock));
function stamp(c,pose,z){
  c.drawImage(pose.cv,0,0,pose.w,pose.h,pose.left*z,pose.top*z,pose.w*z,pose.h*z)
}
// One scratch surface, never the shared pose canvas. Source-in keeps the
// flash inside the exact silhouette, including holes and loose clothing.
let mask;
function flash(c,pose,z,alpha,tint,wound,dir){
  if(alpha<.035)return;
  if(!mask){
    const cv=document.createElement('canvas');cv.width=176;cv.height=134;
    mask=cv.getContext('2d')
  }
  const {w,h}=pose;
  mask.clearRect(0,0,w,h);
  mask.globalCompositeOperation='source-over';
  mask.drawImage(pose.cv,0,0,w,h,0,0,w,h);
  mask.globalCompositeOperation='source-in';mask.fillStyle=tint;mask.fillRect(0,0,w,h);
  // Keep the lit edge that faces the blow. A faint interior tint carries
  // the signal through crowds without bleaching out the face and armour.
  if(wound){
    const depth=pose.master>28?3:2;
    mask.globalCompositeOperation='destination-out';mask.globalAlpha=wound.guard?.92:.72;
    mask.drawImage(pose.cv,0,0,w,h,round(wound.dx*dir*depth),round(wound.dy*depth*.64)+1,w,h);
    mask.globalAlpha=1
  }
  const base=c.globalAlpha;c.globalAlpha=base*alpha;
  c.drawImage(mask.canvas,0,0,w,h,pose.left*z,pose.top*z,w*z,h*z);
  c.globalAlpha=base
}

// On the first beat both bodies load, then the loser gives way. The last
// beat is the supporting leg taking the weight back. Distances are in body
// radii along the original line of force. Airborne rotation pivots about
// the hips, then transfers back to the planted foot on landing.
function counterpose(u,s,m){
  const {e,attacker:lead,strength:k}=s.exchange;
  const {kind,nx,ny}=e,age=world.time-e.at,t=age/spans[kind];
  const air=altitude(u,s.exchange);
  const tangent=-ny*(e.turn||0);
  const load=(.54+.46*ease(t/.13))*(1-ease((t-.15)/.25));
  const release=ease((t-.11)/.27)*(1-ease((t-.43)/.37));
  const settle=sin(PI*clamp((t-.6)/.4));
  let press=0,rock=0,lean=0,shift=0,lift=0,pinch=0,bank=0;
  switch(kind){
    case 'hammer':
    case 'scatter':{
      const high=kind==='scatter';
      if(lead){
        // Drive down through a light foe, reach up after a flying one.
        const reach=high?-1:1;
        press=reach*(.09*load+.08*release);
        shift=.12*release;rock=reach*(.08*load+.13*release)-.08*settle;
        lean=.12*release
      }else{
        press=.23*load-.12*release+.21*settle;
        rock=.21*load+(high?.8:.97)*release-.19*settle;
        lean=-.17*release;
        if(high){lift=-.34*settle;bank=.41*tangent*release}
      }
      break
    }
    case 'plant':
      // The rear heel never leaves the ground. Resistance travels back
      // through the bent knees to the shoulder that delivered the blow.
      press=.17*load+.11*release-.04*settle;
      rock=lead?.04*load-.25*release+.07*settle:.17*load-.09*release;
      lean=lead?-.1*release:.1*load-.17*release;break;
    case 'rebound':
    case 'vault':
      if(lead){
        const leap=kind==='vault';
        press=.19*load-.12*release+.16*settle;
        shift=-(leap?.19:.29)*release;
        rock=(leap?.13:0)*load-(leap?.47:.38)*release+.14*settle;
        lean=-.14*release;lift=leap?.13*settle:0;
        bank=-tangent*(leap?.27:.14)*release
      }else{
        press=.12*load-.046*release;
        lean=.13*load-.23*release+.06*settle;
        shift=.07*load-.12*release
      }
      break;
    case 'catch':
      press=lead?.18*load+.07*release:.17*load-.14*release+.22*settle;
      rock=lead?-.13*load+.09*release:.58*release-.18*settle;
      shift=lead?-.18*load+.11*release:0;
      lean=lead?.11*release:.13*release;break;
    case 'snare':
      press=lead?.14*release:.16*load+.24*release-.09*settle;
      rock=lead?.22*release-.07*settle:.26*load+.17*release-.1*settle;
      lift=lead?-(s.def.flying?.53:.2)*release+.13*settle:0;
      shift=lead?.17*release:.08*load;break;
    case 'spring':{
      const store=1-ease((age-springDelay)/.10);
      if(!s.exchange.spring.released){
        press=(lead?.16:.33)*store;
        if(lead)rock=.14*store;
        else lean=.19*store;
        break
      }
      const snap=ease((age-springDelay)/.093)*(1-ease((t-.4)/.28));
      if(lead){
        press=.16*store-.1*snap+.21*settle;
        rock=.14*store-.49*snap+.18*settle;shift=-.18*snap
      }else{
        press=.33*store-.28*snap+.16*settle;
        lean=.19*store-.24*snap+.13*settle;
        lift=.14*snap
      }
      break
    }
    case 'drag':
    case 'reel':
    case 'backfire':{
      const grab=kind==='drag',stuck=kind==='backfire';
      if(stuck&&!lead){
        lean=-.092*load+.05*release;press=.05*release
      }else if(lead&&!stuck){
        press=.13*load+.11*release;
        shift=(grab?.16:0)*load-.17*release;
        rock=(grab?.18:0)*load-.26*release+.09*settle
      }else{
        const pull=stuck?1:-1;
        shift=pull*.24*release;
        press=.12*load-.1*release+.19*settle;
        rock=pull*(.13*load+.34*release-.13*settle);
        lean=pull*.17*release
      }
      if(grab)bank=tangent*(lead?-.12:.28)*release;
      break
    }
    case 'wall':
      pinch=.35*load*abs(nx);press=.33*load*abs(ny)-.09*release+.11*settle;
      rock=.16*load-.39*release+.1*settle;shift=-.17*release;break;
    case 'ram':
      press=.16*load+.12*settle;
      rock=lead?.19*load-.29*release:.16*load+.36*release-.15*settle;
      lean=(lead?-.11:.12)*release;break;
    case 'crack':{
      const rattle=cos(age*63)*(1-ease(t));
      shift=(lead?-.1:.058)*rattle;
      rock=lead?-.23*release+.08*rattle:.11*rattle;
      pinch=lead?.12*load:0;break
    }
    case 'glance':
      pinch=.13*load;rock=.13*load-.08*release;
      lean=-.1*release;break;
    case 'clip':
      // One wing folds, the other banks; climb again on the downbeat.
      lift=-.59*release+.22*settle;
      rock=.19*load+.49*release-.28*settle;
      pinch=.19*release;bank=tangent*.36*release;break;
    case 'quench':
      press=.21*load-.11*release+.05*settle;
      lift=.13*release;lean=.11*(load-release);break;
    case 'thaw':
      press=.12*load+.26*release-.08*settle;
      lean=.18*release;rock=-.1*settle;break;
    case 'conduct':{
      // A soft body ripples. A rigid one locks upright before buckling.
      const wave=cos(age*58)*(1-ease(t));
      if(s.rhythm.gait==='ooze'){
        press=.23*wave+.12*release;lean=.22*wave
      }else{
        press=-.14*load+.16*release;
        bank=s.dir*.13*wave;lift=.12*load;rock=.16*release
      }
      break
    }
    case 'check':
      rock=.26*load+.13*release-.16*settle;
      lean=.13*load-.13*release;press=.12*release;
      lift=.13*release;bank=tangent*.19*release;break;
    case 'slip':
    case 'bind':{
      // In a bind the shoulders pass on opposite sides. When the target
      // dodges, the attacker oversteps into the space just vacated.
      const miss=kind==='slip',side=(lead?-1:1)*(abs(ny)>.55?tangent:(e.turn||1));
      press=.13*load+.07*settle;pinch=.21*release;
      bank=side*(.32*release-.11*settle);
      rock=miss&&lead?.22*release-.13*settle:(lead?-1:1)*.16*load;
      shift=miss&&lead?.33*release:0;
      lift=miss&&!lead?.27*release:.08*release;break
    }
  }
  const tilt=nx*rock+bank;
  const pivot=min(1,air);
  const step=u.def.speed?shift:0;
  // Keep the arc centred over the shadow. Let the rig resume its usual
  // attack and stride progressively as the heel touches down.
  const keep=1-.68*release;
  if(FO.flags.frames){
    // Only an airborne body turns as a rigid object. The guard, catching
    // step and recoil of a grounded fighter are drawn in articulate().
    m.turn=air?FO.clamp(tilt*k*pivot,-1,1):0;
    m.dx=m.dx*keep+k*nx*step-pivot*sin(m.turn);
    m.dy=m.dy*keep+k*(ny*.69*step-lift)-air-pivot*(1-cos(m.turn));
    return
  }
  m.turn=FO.clamp(m.turn*keep+k*tilt,-1,1);
  m.lean=m.lean*keep+nx*lean*k;
  m.width=FO.clamp(1+(m.width-1)*keep+k*(.69*press-pinch),.61,1.47);
  m.height=FO.clamp(1+(m.height-1)*keep+k*(.5*pinch-press),.53,1.39);
  m.dx=m.dx*keep+k*nx*step-pivot*sin(m.turn);
  m.dy=m.dy*keep+k*(ny*.69*step-lift)-air-pivot*(1-cos(m.turn))
}
// The boots and the contact hand already move inside each drawing. Only
// carry the whole body when it actually crosses ground or leaves its feet.
// Index 6 is contact. Heavier bodies finish the step after the blow.
const advance=[0,-.02,-.04,-.05,-.02,.01,.11,.14,.10,.07,.03,0];
const bound=[0,0,-.04,-.05,.07,.17,.29,.26,.17,.07,.02,0];
const dive=[0,-.11,-.22,-.24,-.09,.06,.32,.41,.17,-.06,-.08,0];
const jumps={
  hop:[0,.04,.18,.36,.46,.34,.14,0],
  skip:[0,.08,.19,.09,0,0,0,0],
  ooze:[0,0,.05,.11,.14,.10,.04,0]
};
function travel(u,s,skip){
  const {def:d,dir,rhythm,stroke,wound}=s, r=d.r;
  const m={dx:0,dy:0,lean:0,turn:0,width:1,height:1};
  if(s.active&&!d.grid&&!d.roll&&!u.spin){
    const i=fine.strokeFrame(s), gait=rhythm.gait, style=rhythm.style;
    if(s.walk&&!u.z&&!u.swimming&&jumps[gait]){
      m.dy=-s.walk*jumps[gait][round(s.stride*4/PI)&7]
    }
    if(i&&d.attack.type==='melee'&&!u.riding){
      const leap=style==='pounce'||style==='rake';
      const reach=leap?bound[i]:advance[i]*(s.heavy?.67:1);
      const aiming=i>=6&&stroke;
      m.dx=reach*(aiming?stroke.dx:dir);
      m.dy+=reach*(aiming?stroke.dy:0);
      if(d.flying)m.dy+=dive[i];
      else if(leap&&!u.z)m.dy-=max(0,bound[i])
    }
    if(u.reply&&!reduced?.matches&&!u.z&&!u.swimming){
      const p=u.reply, t=p.t;
      const left=max(0,hypot(u.x-t.x,u.y-t.y)-d._atk.reach(u,t,d.attack));
      const gone=hypot(u.x-p.x,u.y-p.y),travelled=gone/max(1,gone+left);
      // Step through the same discrete take-off and landing poses at
      // different distances. A point-blank reply keeps its feet planted.
      if(p.chain){
        // Coil, launch and drop into the bite without scaling the rig.
        const grounded=clamp((world.time-p.at)/(p.wind-p.at));
        const arc=sin(PI*travelled)*min(1,(gone+left)/68);
        const low=FO.marchOpenings.profile(d.id).move==='drain';
        m.dy=-round((low?5:12)*arc)/8;
        m.dx+=dir*(.19*arc-.23*sin(PI*grounded)*(1-arc))
      }else if(FO.marchOpenings.profile(d.id).move==='pounce'){
        const lift=sin(PI*travelled)*min(1.12,(gone+left)/60);
        m.dy=-round(8*lift)/8
      }else if(!d.flying){
        m.dx-=dir*.12*sin(PI*clamp((world.time-p.at)/(p.wind-p.at)))
      }
    }
    if(skip){m.dx-=dir*skip*.63;m.dy-=skip*.94}
  }
  if(s.hitAge<1&&!d.grid&&(!s.exchange||s.exchange.attacker)){
    const k=wound.force*(s.heavy?.5:wound.guard?.36:1);
    const push=k*max(0,1-abs(s.hitAge-.26)/.42);
    m.dx+=wound.dx*.12*push;m.dy+=wound.dy*.09*push;
    if(d.flying)m.dy+=.23*push
  }
  if(s.exchange)counterpose(u,s,m);
  const scale=r*(reduced?.matches?.32:1);
  m.dx*=scale;m.dy*=scale;
  return m
}
// Each rig still draws its own limbs. Move the centre of mass about the
// planted foot, in field coordinates, with separate timing for each gesture.
function balance(u,s,skip){
  const {def:d,dir,walk,heavy,family,wound,stroke,skid}=s;
  const {gait,style}=s.rhythm;
  const r=d.r,a=s.swing,fly=d.flying,attack=d.attack.type;
  let dx=0,dy=0,lean=0,turn=0,width=1,height=1;
  if(s.active&&!d.grid&&!d.roll&&!u.spin){
    const pace=walk&&!skid?clamp(hypot(u.vx,u.vy)/max(1,d.speed)):0;
    const vx=pace?FO.clamp(u.vx/max(1,d.speed),-1,1):0;
    if(fly){
      // A wing stroke carries the body up just after the wrist turns.
      // The hovering families already have their own undulating shapes.
      const wing=family==='harpy'?11:family==='valkyrie'?8:family==='bee'?16:
        family==='mouse'?14:family==='vampire'?8:style==='dive'?6:0;
      lean=vx*(s.dragon?.036:family==='bee'?.19:.09);
      if(wing){
        const beat=sin(s.time*wing-.72);
        turn+=dir*beat*.048*pace;
        dy-=beat*(family==='bee'?.13:.074)*(1-.8*s.hurt)
      }
      if(style==='haunt'){
        // The hem trails the head through each change of direction.
        dx+=dir*sin(s.time*3.4)*.12;lean+=dir*sin(s.time*3.4-.73)*.082;
        dy-=.14*cos(s.time*3.4)
      }
    }else if(family==='snowman'){
      // The skater shifts its weight sideways before each push.
      dx+=.12*sin(s.stride)*pace;
      lean+=vx*.087+.069*pace*cos(s.stride)
    }else if(pace&&d.speed&&!u.swimming&&!u.z){
      const foot=abs(sin(s.stride)),drive=pace*(1-a*.47);
      const contact=drive*max(0,1-abs(sin(s.stride-.24))*1.78);
      const gallop=gait==='lope';
      const bound=gallop?max(0,sin(s.stride)):max(0,foot-.28);
      height-=contact*(heavy?.066:.037);width+=contact*.026;
      // Keep weight on the supporting foot. Only the bounding animals
      // and sprinters have an airborne phase between footfalls.
      if(gallop||s.quick&&gait!=='scuttle'&&gait!=='hop')dy-=bound*bound*drive*(gallop?.115:.14);
      dx+=dir*cos(s.stride)*drive*(heavy?.067:.036);
      lean+=vx*(gallop?.05:s.quick?.117:.067)+cos(s.stride-.52)*drive*.021;
      if(gallop)turn-=dir*cos(s.stride)*.085*drive;
      // One physical action per stride. A shamble hangs over the
      // supporting leg, a skitter has almost no vertical travel.
      const phase=s.stride;
      switch(gait){
        case 'stamp':
          height-=contact*.052;lean+=dir*drive*.062*sin(phase-.54);
          dx+=dir*drive*.075*sin(phase);break;
        case 'shuffle':
          lean+=dir*drive*(.074+.127*sin(phase));
          height-=drive*.085*max(0,sin(phase));break;
        case 'stalk':
          height-=drive*.066;dx+=dir*drive*.12*sin(phase*2-.5);break;
        case 'scuttle':
          turn+=dir*drive*.081*sin(phase*2);dx+=dir*drive*.07*sin(phase*2);break;
        case 'skip':
          dy-=drive*.19*max(0,sin(phase));turn+=dir*drive*.058*cos(phase);break;
        case 'slither':
          lean=dir*.10*drive*sin(phase);dx=dir*.095*drive*cos(phase);
          dy=.057*drive*sin(phase*2);width+=drive*.036*cos(phase*2);break;
        case 'ooze':case 'hop':{
          const rise=.5-.5*cos(phase),soft=gait==='ooze';
          const squash=drive*(1-ease(rise/.37));
          width+=squash*(soft?.185:.092);height-=squash*(soft?.17:.115);
          dy-=drive*rise*(soft?.13:.45);turn-=dir*drive*.105*sin(phase);break
        }
      }
      if(s.scared&&pace){lean-=dir*.21*pace;dy-=foot*.14*pace}
      if(FO.isCharging(u)){
        // A run-up gathers low and pitches from hind to fore feet.
        const push=pace*(1-ease(a/.45));
        turn+=dir*(.078+.062*sin(s.stride-.5))*push;
        dy-=foot*push*.103;height-=(.063+.05*contact)*push;
        width+=.062*push;dx+=dir*.072*push
      }
    }
    if(s.brace){
      const leanIn=s.brace*(1-max(s.hurt,skid?.load||0));
      height-=.052*s.brace;lean+=dir*.143*leanIn;dx+=dir*.045*leanIn;
      width+=.023*s.brace
    }
    if(s.line){
      turn+=s.line.turn;lean+=s.line.lean;
      height-=s.line.press;width+=.46*s.line.press-s.line.narrow
    }
    if(guardBody(d)&&!u.z&&!u.swimming&&!(u.noCatch>world.time)){
      if(!FO.flags.buckle&&jolts.length){
        const push=pressure(u);
        turn+=.245*push;dx+=.26*push;height-=.118*abs(push);lean+=.069*push
      }
    }
    if(s.breath){
      const jet=s.breath,beat=sin(19*s.time);
      dx-=dir*jet*(.095+.024*beat);lean-=dir*jet*.053;
      height-=jet*.031;turn-=dir*beat*jet*.024
    }
    if(a>0){
      const ready=ease(a/.265)-ease((a-.285)/.165);
      const lunge=ease((a-.29)/.16)-ease((a-.48)/.32);
      const through=ease((a-.46)/.19)-ease((a-.65)/.35);
      if(family==='siren'||family==='crypt'||family==='bearer'||s.casting){
        // Fixed objects stay rooted even during a summon. A singer
        // stretches upwards as she holds a note.
        const cast=family==='siren'?sin(a*PI):lunge-.55*through;
        if(family==='crypt'){height+=.077*cast-.087*ready;width+=.066*ready}
        else {
          lean+=dir*(.092*cast-.081*ready);height+=.084*cast-.041*through;
          if(family!=='bearer')dy-=.074*cast
        }
      }else if(attack==='melee'||attack==='tongue'){
        const goal=u.target;
        let nx=dir,ny=0;
        if(a>=.45&&stroke){nx=stroke.dx;ny=stroke.dy}
        else if(goal)[nx,ny]=normal(goal.x-u.x,goal.y-u.y,dir);
        const shield=guardBody(d),charge=stroke?.charged&&a>=.45;
        const crush=heavy&&!fly&&!d.thrust&&!charge;
        const dash=s.quick&&!shield&&!charge;
        const reach=shield?.16:crush?.22:d.thrust?.34:dash?.39:.23;
        const carry=ease((a-.4)/.19)-ease((a-.6)/.35);
        const weight=lunge*reach-ready*(crush?.14:.095)+carry*(crush?.15:.055);
        dx+=nx*weight*(crush?.65:1);dy+=ny*weight*(crush?.24:1);
        lean+=nx*(lunge*.055-ready*.036+through*.025);
        width+=lunge*.036+ready*.018;height-=ready*.062+through*.044;
        if(charge){
          // A caught charge checks sooner. A clean hit carries on past
          // contact before the feet find their next foothold.
          const brake=stroke.stopped?.29:.17;
          dx-=nx*brake*through;dy-=ny*brake*through;
          turn+=nx*(.14*lunge-through*brake*.84);
          height-=lunge*.12;width-=.105*carry;dy-=.087*through
        }else if(style==='tongue'||style==='coil'){
          // The tongue takes the reach. Its owner digs in and pulls.
          const snap=style==='tongue';
          dx+=nx*((snap?-.19:.18)*lunge-.145*ready-.23*through);
          dy+=ny*(snap?-.17:.12)*lunge;
          height-=.143*ready+.071*through;width+=.10*ready;
          turn+=nx*(.097*lunge-.135*through)
        }else if(style==='engulf'){
          height+=.10*ready-.208*carry;width+=.20*carry-.053*ready;
          dy-=.161*ready;lean+=nx*(.15*lunge-.121*through)
        }else if(style==='haunt'){
          dx+=nx*(.35*lunge-.14*through);dy+=ny*.27*lunge-.21*ready;
          lean+=nx*(.13*lunge-.09*through)
        }else if(fly){
          // Fold into a dive, then climb back to the original height.
          const dive=family==='harpy'||family==='valkyrie'?.4:family==='bee'?.26:.15;
          dy+=dive*(lunge+.24*carry-.63*ready-.38*through);
          turn+=nx*dive*(.5*lunge-.35*ready-.24*through)
        }else if(style==='pounce'||style==='rake'){
          const reach=style==='pounce'?.32:.14;
          dx+=nx*(reach*lunge-.11*ready);dy-=reach*(lunge+.27*through);
          turn+=nx*(.17*carry-.105*ready);
          height-=.12*ready+.109*through;width+=.075*through
        }else if(style==='bite'||style==='grab'||style==='drain'){
          const clutch=style==='grab'?.13:style==='drain'?.26:.18;
          dx+=nx*(clutch*carry-.21*through);dy+=ny*clutch*carry;
          turn+=nx*(.135*lunge-.09*through);height-=.081*ready+.057*through
        }else if(dash){
          // Low coil, dart past the front foot, spring off the toe.
          const spring=ease((a-.55)/.2)-ease((a-.75)/.25);
          height-=.083*ready+.051*carry;
          turn+=nx*(.14*lunge-.085*ready-.088*spring);
          dx-=nx*.127*spring;dy-=.156*spring
        }else if(crush){
          // Overhead blows unwind through the shoulder. Compress at the
          // bottom of the stroke before shifting back onto the rear heel.
          turn+=nx*(-.131*ready+.10*lunge+.11*carry-.043*through);
          height+=.102*ready-.104*carry;width+=.051*carry;
          dy+=.045*(ready+carry)
        }else{
          const twist=shield?.043:d.thrust?.064:.089;
          turn+=nx*twist*(lunge-.76*ready+.31*carry-.47*through);
          if(style==='chop'){
            const reverse=s.alt?-.56:1;
            turn+=nx*reverse*(.138*carry-.108*ready);
            height+=reverse*(.068*ready-.103*carry)
          }
        }
      }else if(s.bow){
        const draw=ease(a/.35)-ease((a-.42)/.23);
        const snap=ease((a-.42)/.06)-ease((a-.48)/.27);
        const stock=style==='bolt';
        dx-=dir*(.072*draw+(stock?.2:.076)*snap);
        lean+=dir*(.074*draw-.086*snap);
        turn-=dir*snap*(stock?.076:.042);
        height-=.041*draw;width+=.028*draw
      }else if(style==='inhale'||style==='wail'){
        const fill=ease(a/.26)-ease((a-.26)/.2);
        width+=.084*fill;height+=.098*fill;lean-=dir*.105*fill;
        if(style==='wail'){
          dx+=dir*.171*lunge;dy-=.19*ready;
          lean+=dir*.16*lunge;turn+=dir*.064*through
        }
      }else if(style==='siege'){
        // Recoil over the rear axle, rebound, then settle to reload.
        const kick=ease((a-.42)/.059)-ease((a-.48)/.17);
        turn-=dir*(.106*kick-.044*through);
        dx-=dir*(.132*kick-.042*through);height-=.058*ready+.048*through
      }else if(style==='pitch'||style==='spit'){
        const overarm=style==='pitch';
        turn+=dir*(.13*lunge-.155*ready+.093*through);
        dx+=dir*((overarm?.155:.23)*lunge-.14*ready-.061*through);
        height-=.076*through+.054*ready
      }else if(s.spell||style==='cast'){
        const lift=ease(a/.32)-ease((a-.48)/.38);
        if(style==='raise'||style==='grow'){
          dy-=lift*(style==='raise'?.201:.094);height+=.096*lift;
          lean+=dir*(.07*lunge-.10*ready-.081*through)
        }else if(attack==='heal'){
          dy-=.154*lift;height+=.057*lift-.037*through
        }else{
          // The staff rises, leads the casting hand and kicks back.
          const kick=ease((a-.45)/.13)-ease((a-.58)/.34);
          lean+=dir*(.123*lunge-.061*ready-.09*kick);
          height+=.053*ready-.079*through;
          dx+=dir*(.114*lunge-.077*ready-.146*kick)
        }
      }else if(!s.dragon){
        lean+=dir*(.09*lunge-.085*ready);dx+=dir*(.093*lunge-.057*ready)
      }
    }
  }
  if(s.hitAge<1&&!d.grid&&(s.exchange?.attacker||s.exchange?.e.at!==wound.t)){
    const t=s.hitAge,{dx:nx,dy:ny,guard,weight,block}=wound;
    const mass=heavy?.52:guard?.72:1;
    const force=mass*wound.force;
    const squeeze=force*(1-ease(t/.4));
    const recoil=force*(.22+.78*ease(t/.28))*(1-ease((t-.31)/.53));
    const rebound=force*sin(PI*clamp((t-.59)/.41));
    const rattle=recoil-.29*rebound;
    // Rock the upper body at contact. The feet also slide if the blow
    // has enough force to push this fighter out of position.
    if(guard){
      dx+=nx*rattle*(block?.06:.13);dy+=ny*.065*rattle;
      turn+=nx*(rattle*.135-.066*rebound);
      lean+=nx*(.052*rattle-.035*rebound);
      width-=.115*squeeze;height-=.061*squeeze
    }else{
      dx+=nx*rattle*(.155+weight*.16);
      dy+=ny*.19*rattle-(fly?.05:.12)*weight*recoil;
      turn+=nx*(.108+weight*.15)*rattle;
      lean+=nx*(.068*squeeze+.039*rattle);
      height-=.118*squeeze+.048*rebound;width+=.079*squeeze-.058*recoil;
      // The same impulse has a different recovery according to how the
      // fighter supports its weight.
      if(gait==='ooze'){
        width+=.205*squeeze-.135*rebound;height-=.215*squeeze-.119*rebound;
        lean+=nx*.22*rattle
      }else if(fly){
        dy+=.293*recoil-.186*rebound;turn+=nx*.136*rattle
      }else if(gait==='stamp'||gait==='guard'){
        dx*=.76;turn-=nx*.064*rattle;height-=.047*recoil
      }else if(gait==='scuttle'||gait==='skip'||gait==='hop'){
        dy-=.24*recoil;dx+=nx*.109*rattle
      }else if(gait==='shuffle'){
        lean+=nx*.13*rattle;height-=.099*recoil
      }
      if(wound.pull){
        const yank=force*ease(t/.29)*(1-ease((t-.5)/.5));
        lean-=.20*nx*yank;turn-=.126*nx*yank;dx-=.36*nx*yank
      }else if(wound.shock){
        turn+=dir*.123*recoil*(t<.3?1:t<.59?-1:1);dy-=.118*recoil
      }
    }
  }
  if(skid&&!s.exchange){
    const {nx,ny,age,load}=skid;
    // Tip about the back heel, then drive the shoulder forward as the
    // front foot finds purchase. The simulator owns all translation.
    const tip=(.22+.78*ease(age/.078))*(1-ease((age-.109)/.163));
    const catchStep=sin(PI*clamp((age-.193)/.238));
    const rock=load*(tip-.65*catchStep);
    turn+=nx*rock*(heavy?.135:.21);
    lean+=nx*(.085*rock-.055*load);
    width+=.048*load;
    height-=load*(.051+.058*tip+.083*catchStep)*(1-.34*s.brace);
    dy+=ny*.09*rock-.072*abs(nx*rock)
  }
  if(FO.flags.coherence&&u.riding&&!u.thrown){
    // Keep the lower body seated. Let the shoulders rise on the draw
    // and fold over the neck on the downstroke.
    const draw=ease(a/.26)-ease((a-.28)/.16);
    const cut=ease((a-.31)/.15)-ease((a-.53)/.37);
    turn+=dir*(.21*cut-.11*draw);lean+=dir*(.20*cut-.115*draw);
    dy=dy*.3+.085*cut-.12*draw;dx=dx*.5+dir*(.29*cut-.1*draw)
  }
  if(skip){
    dx-=dir*skip*.63;dy-=skip*.94;lean-=dir*skip*.31;
    height-=.11*skip;width+=.045*skip
  }
  if(reduced?.matches){
    dx*=.32;dy*=.32;lean*=.35;turn*=.32;
    height=1+(height-1)*.42;width=1+(width-1)*.42
  }
  const m={dx,dy,lean,turn:FO.clamp(turn,-.31,.31),width,height};
  if(s.exchange)counterpose(u,s,m);
  m.dx*=r;m.dy*=r;
  return m
}
// A short broken wave aligned with the direction of the actual yell.
// Space the gaps evenly in field pixels, independent of the caster size.
function shout(c,s,x,y,r){
  const a=s.def.attack,t=(s.swing-.45)/.55;
  if(t>=.86||reduced?.matches)return;
  const nx=s.stroke?.dx??s.dir,ny=s.stroke?.dy??0;
  c.save();
  for(let i=0;i<2;i++){
    const f=clamp((t-i*.14)/.72);if(!f||f===1)continue;
    const radius=r*.68+(a.range-r*.68)*f*(2-f);
    const count=max(4,round(radius*.21)),size=i?2:3;
    c.globalAlpha=(1-f*f)*(i?.44:.71);
    c.fillStyle=i?'#fff4ec':a.color||'#ff89ad';
    for(let j=-count;j<=count;j++){
      if((j+i)%5===0&&abs(j)>2)continue;
      const arc=j/count*(1.24-.21*i),dx=radius*cos(arc),dy=radius*sin(arc);
      c.fillRect(round(x+nx*dx-ny*dy),round(y+ny*dx+nx*dy),size,size)
    }
  }
  c.restore()
}
// Transform anchors exactly as the pixel sprite. The rider follows every
// stride, recoil and lean of its mount even when it attacks independently.
function anchor(cache,u,point,x,y,z,sx,sy,m){
  const yy=point.y*sy*z,xx=point.x*sx*z-m.lean*yy,C=cos(m.turn),S=sin(m.turn);
  cache.set(u,{x:x+xx*C-yy*S,y:y+xx*S+yy*C,at:world.time})
}
// A rolling face starts upright. The simulation seeds the walk phase at
// random, so only use its change since the last frame. On planting or
// winding up, finish on the nearest upright turn before the next hit.
const rolls=new WeakMap();
function rollAngle(u,s){
  if(!FO.flags.likeness)return u.phase*.5;
  if(reduced?.matches||world.mode==='edit'||world.mode==='over')return 0;
  const time=world.time;
  let r=rolls.get(u);
  if(!r||time<r.time){
    r={angle:0,time,phase:u.phase};
    rolls.set(u,r)
  }
  const dt=time-r.time;
  if(dt>0){
    if(s.walk&&!s.swing){
      r.angle+=(u.phase-r.phase)*(.8+4/u.def.r)*s.dir;
      r.angle-=round(r.angle/(2*PI))*2*PI
    }else{
      const step=min(abs(r.angle),dt*17);
      r.angle-=Math.sign(r.angle)*step
    }
    r.time=time;r.phase=u.phase
  }
  return r.angle
}
fine.unit=function(c,u,clock,bob,px){
  const d=u.def,r=d.r,s=state(u,clock),pose=fine.frame(d,s);
  const swim=u.swimming&&world.mode!=='over',rise=clamp(u.riseK??1);
  const skip=s.active&&!reduced?.matches?evade(u):0;
  const framed=FO.flags.frames;
  const m=(framed?travel:balance)(u,s,s.exchange?.e.kind==='slip'?0:skip);
  const hover=(s.dragon&&world.mode!=='over'?-(u.z||0):bob)+m.dy;
  const pop=u.pop>0&&(world.mode==='running'||world.mode==='paused')?sin(clamp(u.pop/.25)*PI)*.16:0;
  const group=fine.melee?.read(u);
  const z=r*2.3/pose.master*(u.size||1)*(framed?1:(1+pop)*(group?.size??1));
  const seat=FO.flags.coherence&&u.riding&&!u.thrown&&seats.get(u.riding);
  const mounted=seat&&seat.at===world.time;
  let x=(mounted?seat.x:u.x)+m.dx,y=mounted?seat.y+m.dy:u.y+r*.79+hover;
  // Pin the native pixel grid to a display pixel, even at fractional zoom.
  if(framed&&px>0){x=round(x*px)/px;y=round(y*px)/px}
  c.save();c.imageSmoothingEnabled=false;
  if(pose.soles?.length&&!swim&&!mounted&&!u.z&&!u.thrown&&!u.spin&&!d.roll&&
     rise===1&&abs(hover)<r*.16&&abs(m.turn)<.12){
    const ground=round(u.y+r*.79),sx=z*m.width,sole=pose.soles;
    c.fillStyle='#21162c65';
    for(let i=0;i<sole.length;i+=2){
      const left=s.dir>0?sole[i]:-sole[i]-sole[i+1];
      c.fillRect(round(x+sx*left)-1,ground-1,round(sx*sole[i+1])+2,2)
    }
  }
  if(d.ground==='hole'){
    c.fillStyle='#291e2a';c.beginPath();c.ellipse(x,y,r,r*.33,0,0,2*PI);c.fill()
  }
  if(swim){
    c.strokeStyle=FO.teams[u.team].color;c.lineWidth=1.8;c.beginPath();
    c.ellipse(x,u.y+r*.16,r*1.08,r*.34,0,0,2*PI);c.stroke();
    c.beginPath();c.rect(x-4*r,u.y-4.2*r,8*r,4.44*r);c.clip()
  }
  if(skip>.21){
    // A receding silhouette and two wake lines trace the actual evasion.
    c.save();c.globalAlpha*=skip*.26;c.translate(u.x,y+skip*.59*r);
    c.scale(s.dir,1);stamp(c,pose,z);c.restore();
    c.fillStyle='#caf5ffc4';
    c.fillRect(round(x-r),round(y+r*.27),r*1.2,1.5);
    c.fillRect(round(x-r*.45),round(y+r*.47),r*1.4,1.5)
  }
  if(framed&&rise<1){
    // The burrower emerges from below the soil at its actual size.
    c.beginPath();c.rect(x-5*r,y-6*r,10*r,6*r);c.clip();
    y+=max(0,-pose.top*z)*(1-rise)
  }
  if(u.banner) FO.bannerArt?.draw(c,u,s,clock,x,y,px);
  c.translate(x,y);
  if(u.spin||d.roll){
    c.translate(0,-r);c.rotate(u.spin||rollAngle(u,s));c.translate(0,r)
  }
  const sx=s.dir*m.width,sy=framed?1:m.height*max(.03,rise);
  if(m.turn)c.rotate(m.turn);
  if(framed)c.scale(s.dir,1);
  else c.transform(sx,0,-m.lean*sy,sy,0,0);
  if(u.blind){
    c.globalAlpha*=.5;c.translate(-r*.22,0);stamp(c,pose,z);c.translate(r*.44,0)
  }
  stamp(c,pose,z);
  fine.light?.rim?.(c,u,pose,z);
  if(group?.hit){
    // Follow the drawn torso through a lunge, stagger or mounted blow,
    // even when the simulator positions are restored later.
    const chest=pose.master*z*.57*sy;
    group.cx=x+chest*(m.lean*cos(m.turn)+sin(m.turn));
    group.cy=y-chest*(cos(m.turn)-m.lean*sin(m.turn))
  }
  if(s.wound&&s.hurt&&px*r>=4){
    const k=clamp(1-(world.time-s.wound.lit)/.105);
    flash(c,pose,z,(s.wound.splash?.35:.64)*s.hurt*k,s.wound.tint,s.wound,s.dir)
  }
  fine.debris?.attached(c,u,s,pose.shield,z);
  fine.contact?.lock?.(c,u,s,pose.shield,z);
  // Small rigs without a painted jaw still need a nozzle on the leading
  // edge of the head. Use the same pose transform as the muzzle anchors.
  const point=pose.point||(FO.flags.coherence&&s.breath&&{x:.36*pose.master,y:-.55*pose.master});
  if(point)anchor(mouths,u,point,x,y,z,sx,sy,m);
  if(FO.flags.coherence&&u.rider&&pose.seat)anchor(seats,u,pose.seat,x,y,z,sx,sy,m);
  if(u.specs&&!u.blind){
    c.fillStyle='#211a34';c.fillRect(0,-1.51*r,.94*r,.15*r);
    c.fillRect(.06*r,-1.41*r,.38*r,.22*r);c.fillRect(.6*r,-1.41*r,.33*r,.22*r)
  }
  c.restore();
  fine.action?.wind(c,u,s,x,y);
  if(d.attack.type==='shout'&&s.swing>=.45)shout(c,s,x,y-r*.85,r);
  if(u.st.length&&FO.spec?.on()&&px*r>=3){
    c.save();c.translate(m.dx,0);FO.spec.over(c,u,clock,r,hover);c.restore()
  }
};
// Keep only the last few footfalls of a charge. Coordinates stay where
// the runner planted its feet, even when it turns or gets knocked back.
const steps=[],lastStep=new WeakMap();
function clearSteps(){steps.length=0}
FO.on('reset',clearSteps);
FO.on('start',clearSteps);
function dust(c,x,y,size,t,drift){
  const a=c.globalAlpha,w=size*(.5+.62*t);
  x=round(x+drift*t*(2-t));y=round(y-size*t*.71);
  c.globalAlpha=a*(1-t)*.56;
  c.fillStyle='#76534c';c.fillRect(x-round(w),y,round(w*2),round(w*.56));
  c.fillStyle='#e7b888';c.fillRect(x-round(w*.73),y-round(w*.39),round(w*1.46),round(w*.68));
  c.fillStyle='#fff0bb';c.fillRect(x-round(w*.3),y-round(w*.65),round(w*.64),round(w*.35));
  c.globalAlpha=a
}
fine.shadows=function(c,units,visible){
  anticipate(units);
  const teams=world.fightMode==='teams';
  c.save();c.imageSmoothingEnabled=false;
  for(let i=steps.length-1;i>=0;i--){
    const p=steps[i],age=world.time-p.t;
    if(age>.45||age<0||world.mode==='over'){
      steps[i]=steps[steps.length-1];steps.pop();continue
    }
    if(!age||!visible(p.x,p.y,30))continue;
    c.globalAlpha=(1-age/.45)*.5;
    c.fillStyle='#322234'; c.fillRect(p.x,p.y,4,2);
    c.fillStyle='#ffe2af'; c.fillRect(p.x+2,p.y-round(age*23),3,2);
    if(p.weight&&age<.34){
      c.globalAlpha=.86;dust(c,p.x,p.y,p.weight,age/.34,-p.dir*p.weight*1.6)
    }
  }
  for(const u of units){
    const r=u.def.r;
    if((FO.flags.coherence&&u.riding)||!visible(u.x,u.y,r*2)||((u.under||u.swimming)&&world.mode!=='over'))continue;
    const air=clamp((u.z||0)/(r*4)+evade(u)*.3+altitude(u,exchangeOf(u))*.65);
    const y=u.y+r*.8,rx=r*(u.def.flying?.89:1.03)*(1-.28*air);
    if(world.mode==='running'&&u.moving&&!u.def.flying&&!u.z&&!u.swimming&&!u.stunned&&
       (u.def.id==='boar'||r>=20||abs(u.vx)+abs(u.vy)>106)&&steps.length<280&&!fine.contact){
      const step=fine.foot(u);
      if(step!==lastStep.get(u)){
        const weight=r>=20||FO.isCharging(u)?min(9,r*.35):0;
        steps.push({t:world.time,x:round(u.x-u.face*r*.65),y:round(y+(step%2?1:-2)),dir:u.face,weight});
        lastStep.set(u,step)
      }
    }
    c.globalAlpha=u.unseen?.33:1;
    fine.vfx.shadow(c,u,teams,rx,y)
  }
  c.restore()
};
// Clip a finishing blow once, at impact. Only the drawing leaves the
// death point. Keep the wall and map checks out of the drawing loop.
function launch(u,e){
  const {x,y}=u,r=u.def.r,{nx,ny,power}=e;
  const range=min(110,39+4*r)*power;
  let limit=range;
  if(nx)limit=min(limit,((nx>0?FO.W-r:r)-x)/nx);
  if(ny)limit=min(limit,((ny>0?FO.H-r:r)-y)/ny);
  limit=max(0,limit);
  if(world.navNeeded){
    const clear=d=>world.walkClear(x,y,x+nx*d,y+ny*d,r);
    if(!clear(limit)){
      let lo=0;
      for(let i=0;i<5;i++){
        const m=(lo+limit)*.5;
        if(clear(m))lo=m;else limit=m
      }
      limit=lo
    }
  }
  return {range,limit,height:min(42,15+1.39*r)*power,landing:.63}
}
function distanceAt(flight,t){
  const d=flight.range*t*(1.34-.34*t);
  // Leave the wall with a fraction of the incoming speed.
  return d<=flight.limit?d:max(.5*flight.limit,flight.limit-.23*(d-flight.limit))
}
// Snapshot just the final pose and impulse. The frame pool reuses its
// canvases and a raised fighter may have a different form or head count.
fine.departure=function(f,u,src){
  if(!fine.has(u.def))return;
  const s=state(u,world.time),d=u.def,r=d.r;
  const hit=s.exchange?.e;
  const flight=hit?.at===world.time&&!s.exchange.attacker&&(hit.kind==='hammer'||hit.kind==='scatter')?
    launch(u,hit):null;
  const [dx,dy]=flight?[hit.nx,hit.ny]:direction(u,src);
  const lifted=d.flying&&!s.dragon?r*.45+4-sin(world.time*3+u.id)*2.5:0;
  const kind=FO.hasStatus(u,'frozen')||(FO.flags.coherence?FO.bodyOf(d).material==='ice':d.element==='cold')?'ice':
    (FO.flags.coherence?FO.bodyOf(d).material==='spirit':s.family==='ghost'||s.family==='banshee')?'spirit':
    (FO.flags.coherence?FO.bodyOf(d).elastic:d.id.startsWith('slime'))?'splat':'fall';
  const impulse=clamp(hypot(u.kx,u.ky)/190+(s.wound?.force||.45)*.5);
  s.unit={ts:{heads:u.ts?.heads,wind:!!u.ts?.wind}};
  f.depart={s,dx,dy,impulse,kind,flight,ground:u.y+.79*r,
    lift:lifted+(u.z||0),size:u.size||1,seed:u.id*1.723};
  if(u.banner&&!d.bannerId)f.depart.standard=FO.bannerArt?.fallen(u);
  f.y=u.y
};
function spirit(c,p,z,face,t,seed,violet){
  const r=p.master*z*.45;
  c.scale(face,1);
  const end=1-ease((t-.48)/.52);
  // Patches of the hem pull free first. The eyes and crown linger.
  for(let i=0;i<p.h;i+=3){
    const h=min(3,p.h-i),u=i/p.h;
    const dissolve=clamp(t*1.78+u*.72-.74+.14*sin(i*11+seed));
    const x=p.left*z+sin(seed+t*7+i*.17)*dissolve*r*.71;
    const y=(p.top+i)*z-r*t*(1+.93*dissolve);
    c.globalAlpha=end*(1-dissolve);
    c.drawImage(p.cv,0,i,p.w,h,x,y,p.w*z,h*z)
  }
  c.globalAlpha=sin(t*PI);
  for(let i=0;i<10;i++){
    const k=i*2.4+seed+t*3;
    c.fillStyle=i%3===0?'#fffbeb':violet?'#dfadff':'#83e8ff';
    c.fillRect(round(r*cos(k)*(.4+t)),round(-r*(.3+i*.15+2*t)),2,round(2+4*t))
  }
}
function shatter(c,p,z,face,t,seed){
  const r=p.master*z*.45;
  c.scale(face,1);
  if(t<.1){
    stamp(c,p,z);flash(c,p,z,.88,'#daffff');return
  }
  const v=(t-.1)/.9;
  // Fragments are actual rectangular pieces of the pose. A snowman's
  // hat flies free of its scarf, a frozen knight keeps the shield colours.
  const pitch=max(4,round(p.master/4));
  for(let y=0;y<p.h;y+=pitch)for(let x=0;x<p.w;x+=pitch){
    const w=min(pitch,p.w-x),h=min(pitch,p.h-y);
    const q=seed+x*.73+y*1.27;
    const u=(p.left+x)*z,b=(p.top+y)*z;
    const mx=u*(1+v*.91)+r*v*cos(q)*1.12;
    const my=b*(1-v)+r*v*(v*2.47-2.73+sin(q)*1.24);
    const size=z*(1-v*.69);
    c.globalAlpha=clamp((1-v)*1.8);
    c.drawImage(p.cv,x,y,w,h,mx,my,w*size,h*size)
  }
  for(let j=0;j<10;j++){
    const a=seed+j*2.4;
    const x=round(r*(.48+v*1.76)*sin(a)),y=round(r*(-1+cos(a)*1.2+v*(v*3.82-2.93)));
    c.fillStyle='#529ff2';c.fillRect(x,y,4,4);
    c.fillStyle=j%2?'#a1fdff':'#ffffff';c.fillRect(x-1,y-2,3,4)
  }
}
// Puncture, split, two crests, then a shallow pool. Each row is in
// pixels relative to the middle of the splash, bottom row at the feet.
const pools=[
  ['......vv','.....vwhv','....vhhhv','...vhhvvhv','..vhvhhvhvv','.vvvvvhhvhvv','..ddddddddd'],
  ['...v','...hv....h','...whv..vhh','..vhhvvvhwhv','.hhvhvvvhhvvvh','vhhvvvvvvvvvvhv','.ddddddddddddd'],
  ['.h............v','.vh..........vh','..hh..vv....vhv.','..vhhvvvhvhhwhvv','vvhvwwvvvvvvvvvvv','.ddddddddddddddd'],
  ['.v..............h','..hh....vv.....hv','.vwhvvvhhhhvvvhhvv','vhvvvwhvvvvvvwvvvvv','..ddddddddddddddd'],
  ['...vvvvvv..vvvvv','.vvhhwwvvvvvvhhvvv','vvhvvvvvvhhvvvvvvvvv','..dddddddddddddddd'],
  ['...vvvvvvvvvvvvvv','vvvhhhwvvvvvvhhhvvvv','.ddddddddddddddddd']
];
const gelDyes={
  slime_tar:['#17152b','#464464','#827eab','#d1d5e8'],
  slime_pitch:['#372338','#ab3624','#ff8f27','#ffea90'],
  slime_engulf:['#352052','#7650aa','#c681df','#f4caff'],
  slime_ooze:['#144253','#1a8880','#55d7cc','#cdf9e3'],
  slime_acid:['#33732b','#82b924','#d9f644','#faffac'],
  slime:['#186255','#279c59','#a2e451','#e3ffab']
};
function splat(c,p,z,face,t,seed,id){
  const r=p.master*z*.45,colors=gelDyes[id]||gelDyes.slime;
  c.save();
  if(!FO.flags.frames){
    const squash=ease(t/.28),spread=1-(1-t)**3;
    c.scale(face*(1+spread*.66),1-.92*squash);stamp(c,p,z)
  }else if(t<.1){
    c.scale(face,1);stamp(c,p,z)
  }else{
    const rows=pools[t<.18?0:t<.25?1:t<.34?2:t<.46?3:t<.62?4:5];
    const pixel=max(1,round(r/5));
    c.scale(face,1);
    for(let y=0;y<rows.length;y++){
      const row=rows[y],left=floor(rows[rows.length-2].length/2);
      for(let x=0;x<row.length;x++)if(row[x]!=='.'){
        c.fillStyle=colors['dvhw'.indexOf(row[x])];
        c.fillRect((x-left)*pixel,(y-rows.length)*pixel,pixel,pixel)
      }
    }
  }
  c.restore();
  if(t<.1)return;
  const dark=id==='slime_tar'||id==='slime_pitch',acid=id==='slime_acid';
  for(let j=0;j<6;j++){
    const v=clamp(t*1.5-.15),a=seed+j*1.47;
    const x=round(cos(a)*r*2*v),y=round((sin(a)*.36+3.7*(v-1))*v*r);
    const size=round((.11+.06*(j%2))*r+1);
    c.fillStyle=FO.flags.frames?colors[0]:dark?'#17152b':'#21875f';
    c.fillRect(x-size,y-size,2*size,round((2-v)*size));
    c.fillStyle=FO.flags.frames?colors[2]:dark?'#74729f':acid?'#d9f644':'#b9ee59';
    c.fillRect(x-size+1,y-size-1,size,size)
  }
}
function touchdown(f,m){
  return m.flight?m.flight.landing:f.def.flying?.58:f.def.r>=20?.51:.44
}
// Keep the exact last living pose for the flash. The guard opens in
// flight, elbows and knees fold on impact, then the body settles.
function fallingPose(f,m,t){
  if(!FO.flags.frames||m.kind!=='fall'||reduced?.matches||t<.07)return m.s;
  const dt=t-touchdown(f,m);
  const [hit,recoil,brace]=dt<-.18?[1,0,0]:dt<0?[.5,1,0]:
    dt<.105?[1,0,1]:dt<.22?[.5,.5,.5]:[2/3,0,.5];
  return {...m.s,swing:0,drive:0,casting:false,breath:0,beastCue:0,
    walk:0,gait:0,stride:0,hit,recoil,brace}
}
function tumble(c,f,meta,p,z,t,x,y){
  const {dx,dy,impulse,lift,seed,ground,flight}=meta;
  const r=f.def.r,fly=f.def.flying,huge=r>=20,face=f.face||1;
  const side=abs(dx)>.18?Math.sign(dx):-face;
  const contact=touchdown(f,meta);
  const u=clamp(t/contact),v=clamp((t-contact)/.32);
  const rise=4*u*(1-u),bounce=4*v*(1-v),land=sin(PI*clamp(v/.45));
  const hop=flight?.46:huge?.095:fly?.26:.21;
  const apex=flight?flight.height:r*((huge?.16:.28)+.37*impulse);
  const zoff=lift*(1-u*u)+apex*rise+r*hop*bounce;
  const roll=fly?1.77:huge?1.49:1.54;
  const angle=side*(flight?PI*(meta.kind==='fall'?1.5:2)*u-.37*bounce+.15*land:
    roll*(.2*u+.8*u*u-hop*.58*bounce+.071*land));
  // The body pivots at the hips in the air, then rests on its side.
  const pivot=r*(1-(huge?.11:.32)*u*u),flatten=FO.flags.frames?0:land*(flight?.32:huge?.23:.13);
  c.save();
  c.globalAlpha*=.46;
  c.fillStyle='#111226';c.beginPath();
  c.ellipse(x,y,r*(.82+.29*u),.24*r,0,0,PI*2);c.fill();c.restore();
  c.save();c.translate(x,y-zoff-pivot*(1-flatten));
  if(flatten)c.scale(1+flatten*.29,1-flatten);
  c.rotate(angle);c.scale(face,1);c.translate(0,r);
  stamp(c,p,z);
  if(t<.15)flash(c,p,z,.58*(1-t/.15),meta.s.wound?.tint||'#fff1c7',meta.s.wound,meta.s.dir);
  c.restore();
  if((huge||fly||flight)&&t>contact){
    const age=(t-contact)/(1-contact);
    const hit=1-(1-contact)**2;
    const d=flight?distanceAt(flight,contact):0;
    const X=f.x+dx*(flight?d:r*hit*(.57+impulse*.72)),Y=ground+dy*(flight?d:r*.63*hit);
    for(let i=0;i<(huge?8:4);i++){
      const a=i*2.4+seed;
      const span=r*cos(a),speed=r*(.8+.15*(i%3));
      dust(c,X+.37*span,Y+r*.27*sin(a),r*(.22+.07*(i%3)),age,span*1.16);
      c.fillStyle=i%2?'#533443':'#f1c583';
      c.fillRect(round(X+span*age*1.7),round(Y+speed*age*(age-1)*2.04),3,2)
    }
  }
}
fine.fall=function(c,f,k){
  const t=1-k,r=f.def.r,face=f.face||1;
  const m=f.depart;
  if(!m)return;
  const pose=fine.frame(f.def,fallingPose(f,m,t)),z=r*2.3*m.size/pose.master;
  const drift=t*(2-t),travel=m.kind==='fall'?.57+.72*m.impulse:.42;
  const d=m.flight?distanceAt(m.flight,t):0;
  const x=f.x+m.dx*(m.flight?d:r*drift*travel),y=m.ground+m.dy*(m.flight?d:r*drift*.63);
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=clamp(k*2.65);
  if(m.standard)FO.bannerArt.drop(c,f,t,x,y);
  if(reduced?.matches){
    c.globalAlpha=k;c.translate(f.x,m.ground-m.lift*k);
    c.scale(face,FO.flags.frames?1:1-.28*t);stamp(c,pose,z)
  }else if(m.kind==='fall'||m.flight&&t<m.flight.landing)tumble(c,f,m,pose,z,t,x,y);
  else{
    const phase=m.flight?(t-m.flight.landing)/(1-m.flight.landing):t;
    c.translate(x,y-(m.flight?0:m.lift*(1-t)));
    if(m.kind==='ice')shatter(c,pose,z,face,phase,m.seed);
    else if(m.kind==='splat')splat(c,pose,z,face,phase,m.seed,f.def.id);
    else spirit(c,pose,z,face,phase,m.seed,m.s.family==='banshee')
  }
  c.restore()
};
const streams={
  cold:['#5696f0','#79d6ff','#c2fcff','#fcfeff'],
  gold:['#d0771a','#ffbf17','#fff152','#fffaca'],
  fire:['#cb311d','#ff6412','#ffcc21','#fff7af']
};
fine.breath=function(c,p){
  const jaw=mouths.get(p.src);
  if(!jaw||jaw.at!==world.time)return false;
  const age=p.max-p.life,f=clamp(age/.32);
  // Project the very first segment from the snout. A simulated puff
  // starts inside the muzzle, especially during a forward lunge.
  const emerge=clamp(1-age/.23);
  const x=p.x+(jaw.x-p.ox)*emerge,y=p.y-6+(jaw.y-p.oy+6)*emerge;
  // Trace the actual stream as it moves away from the jaw. Old puffs
  // separate, so a turning dragon never sweeps a beam through its back.
  const since=FO.flags.coherence?world.time-(FO.streamOf(p.src)?.at??p.released??world.time-age):world.time-p.src.firedT;
  const k=clamp(max((age-.32)/.19,(since-.13)/.16,p.vx*p.src.face<0?1:0)),reach=min(.125,age);
  const x0=jaw.x+(x-p.vx*reach-jaw.x)*k,y0=jaw.y+(y-p.vy*reach-jaw.y)*k;
  const len=hypot(x-x0,y-y0),colors=streams[p.tint]||streams.fire;
  if(len<1){
    if(FO.flags.coherence){
      c.fillStyle=colors[2];c.fillRect(round(x)-1,round(y)-1,3,3)
    }
    return true
  }
  c.save();c.translate(x0,y0);c.rotate(Math.atan2(y-y0,x-x0));c.globalAlpha*=min(1,p.life*6);
  if(colors===streams.fire&&fine.fire){
    fine.fire.jet(c,p,len,age,k);
    c.restore();return true
  }
  for(let i=0;i<4;i++){
    c.fillStyle=colors[i];
    for(let j=0;j<len;j+=3){
      const u=j/len,curl=sin(j*.2+age*20)*2*u;
      const size=(1.6+f*5*u+3*u+sin(j*.35-age*14)*1.2)*[1,.81,.57,.28][i];
      c.fillRect(j,round(curl-size),4,round(2*size)+1)
    }
  }
  c.restore();return true
};
})(window.FO);
