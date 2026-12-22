// Raising the banner should land like a blow (?bannerMoment=off for the old
// version). The button says how many the call would reach and fills with colour
// when the time is right. The call stops the battle for a beat, the bearer's own
// flag swings up, and a wave crosses the ground and lights each fighter it
// reaches. Afterwards the button says what it won. No titles, no fanfare: an
// earlier version had both and Ryan found it corny.
// Nothing here touches the battle: its steps, dice and timings are the same,
// the page only plays a few of them slower. js/standards.js has the rules.
(function (FO) {
'use strict';
if (!FO.flags.bannerMoment || !FO.banners) return;
const w=FO.world, B=FO.banners, {min,max,round,sin,cos,hypot,PI}=Math, tau=PI*2;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const sat=n=>max(0,min(1,n));
const tune={freeze:.09,slow:.36,crawl:.04,dim:.3,show:.9,reward:2.4,wave:.3};
const lasts={oak:3,horn:3,phoenix:6,wolf:3,raven:2,lantern:1.2,storm:.8};
const aim={oak:'to brace',horn:'to charge',phoenix:'to raise',wolf:'to hunt',raven:'to scare',lantern:'to heal',storm:'to strike'};
const ink=(hex,a)=>hex+round(sat(a)*255).toString(16).padStart(2,'0');

// show: the call on screen now, on the page's clock. tally: what it is winning,
// on the battle's clock. sense: a tenth-of-a-second look at the field.
let health=null;
let show=null, tally=null, reward=null, sense=null, hurt=null, called=-1;
function reset() { show=tally=reward=sense=hurt=null; called=-1; }
FO.on('start',reset);
FO.on('reset',reset);
const ours=u=>!!(u?.tag && u.banner && FO.march?.active);

// The same signs the company looks for when it raises the banner by itself.
function timely(u,group) {
  const b=u.banner, near=(r,t)=>t?.alive && hypot(t.x-u.x,t.y-u.y)<=r+t.def.r;
  switch (b.id) {
    case 'oak': case 'horn': {
      const reach=b.id==='oak'?105:285;
      return group.some(t=>w.time-t.hurtT<.35 || t.target?.alive && t.target.side!==t.side &&
        hypot(t.target.x-t.x,t.target.y-t.y)<reach+t.def.r+t.target.def.r);
    }
    case 'phoenix': return group.length>1 || u.hp<=u.maxHp*.4;
    case 'wolf': return near(320,group[0]);
    case 'raven': return group.some(t=>near(145,t));
    case 'storm': return b.charge>=.6 && group.some(t=>near(125,t));
    case 'lantern': return group.some(t=>t.hp<=t.maxHp*.67) || group.reduce((n,t)=>n+1-t.hp/t.maxHp,0)>=.55;
  }
}
function look(u) {
  if (sense && sense.u===u && sense.uses===u.banner.uses && w.time>=sense.at && w.time-sense.at<.1) return sense;
  const ready=B.ready(u), group=ready?B.targets(u):[];
  sense={u,uses:u.banner.uses,at:w.time,ready,n:group.length-(ready && u.banner.id==='wolf'?1:0),
    hot:ready && u.banner.manual && !!timely(u,group),saw:sense?.u===u?sense.saw:0};
  if (sense.hot && called!==u.banner.uses) {
    called=u.banner.uses;
    sense.fresh=true;
  }
  return sense;
}
// Called just before a raise by hand, so the Lantern can say what it gave back.
function before(u) {
  health=u?.banner?.id==='lantern'?{at:w.time,hp:new Map(B.targets(u).map(t=>[t,t.hp]))}:null;
}
// What the button says. `why` is the reason the banner can't be raised.
function status(u,why) {
  const b=u.banner;
  if (u.alive && tally?.u===u) return {text:tally.label,state:'live'};
  if (reward && u.alive) return {text:reward.text,state:'won'};
  const auto=b.manual || !u.alive?'':'Auto · ';
  if (why) return {text:auto+why,state:'wait'};
  const s=look(u);
  // One raise a fight: say how many it would save and leave the moment to the
  // player. Lighting the button up would only turn the choice into a reflex.
  if (B.single(u)) {
    const n=B.hurt(u).length, more=n>s.saw;
    s.saw=n;
    return {text:auto+(n?n+' to save':s.n+' '+aim[b.id]),state:n?'save':'ready',fresh:more};
  }
  const fresh=s.fresh;
  s.fresh=false;
  return {text:auto+s.n+' '+aim[b.id],state:s.hot?'hot':'ready',fresh};
}

/* ---------------- what a call wins ---------------- */
FO.on('hit',(t,n,src)=>{
  // Storm lands its blows before it announces itself.
  if (ours(src) && src.banner.id==='storm' && src.banner.last===w.time) {
    if (hurt?.at!==w.time) hurt={at:w.time,n:0,felled:0};
    hurt.n+=max(0,n+min(0,t.hp));
  }
  if (tally?.id==='oak' && tally.group.has(t) && src && src.side!==t.side) tally.n+=n;
});
FO.on('death',(t,src)=>{
  if (hurt?.at===w.time && ours(src)) hurt.felled++;
  if (!tally || t.side===tally.u.side) return;
  if (tally.id==='wolf') tally.quarry ||= t===tally.mark;
  if (tally.id==='raven' ? tally.group.has(t) : tally.group.has(src)) tally.felled++;
});
FO.on('banner',(u,id,group)=>{
  if (!ours(u)) return;
  const d=B.get(id), n=group.length-(id==='wolf'?1:0);
  const done={oak:'braced',horn:'charging',phoenix:'raised',wolf:'hunting',raven:'scared',lantern:'healed',storm:'struck'}[id];
  tally={u,id,group:new Set(id==='wolf'?group.slice(1):group),mark:group[0],n:0,felled:0,label:n+' '+done,until:w.time+(B.single(u) && B.call(u).time || lasts[id])};
  if (u.banner.saved) tally.label=u.banner.saved+' saved';
  if (id==='storm' && hurt?.at===w.time) {tally.n=hurt.n;tally.felled=hurt.felled;}
  if (id==='lantern' && health?.at===w.time) {
    let given=0;
    for (const [t,hp] of health.hp) given+=max(0,t.hp-hp);
    if (round(given)) tally.label='+'+round(given)+' health';
  }
  reward=null;
  show={u,d,t:0,by:u.banner.manual,x:u.x,y:u.y,group:group.map(t=>({t,at:hypot(t.x-u.x,t.y-u.y)/d.radius*tune.wave}))};
  if (show.by && !reduced.matches) FO.glfx?.shock(u.x,u.y,d.radius*1.3,.7);
  if (show.by) FO.emit('banner-raise',u,id);
});
function settle() {
  const {id,n,felled,quarry,u}=tally, damage=round(n);
  const text=quarry?'Quarry down':id==='oak' && damage?damage+' blocked':
    felled?felled+' felled':id==='storm' && damage?damage+' damage':'';
  if (text && u.alive) reward={text,t:0};
  tally=null;
}

/* ---------------- the page's clock ---------------- */
// Called once a frame during a fight, before the battle steps. Returns how fast
// to play it. The battle's own steps keep their length.
function pace(dt,speed=1) {
  if (tally && (w.time>=tally.until || !tally.u.alive)) settle();
  if (reward && (reward.t+=dt)>tune.reward) reward=null;
  if (!show) return 1;
  const t=show.t*(speed>1?1.6:1);
  show.t+=dt;
  if (show.t>tune.show) show=null;
  if (!show?.by || reduced.matches || t>=tune.slow) return 1;
  if (t<tune.freeze) return tune.crawl;
  const k=(t-tune.freeze)/(tune.slow-tune.freeze);
  return tune.crawl+(1-tune.crawl)*k*k;
}
// A short push toward the bearer and a jolt as the staff lands. Drawing only:
// the caller puts the camera back, so taps and framing never see it.
function lens(cam) {
  if (!show?.by || reduced.matches) return cam;
  const t=show.t, a=sat(t/.05)*(1-sat((t-.12)/.3))**2;
  if (a<=0) return cam;
  const z=cam.z*(1+.035*a), jolt=t<.28?(1-t/.28)*7/cam.z:0;
  return {...cam,z,x:show.u.x-(show.u.x-cam.x)*cam.z/z+sin(t*71)*jolt*.5,y:show.u.y-(show.u.y-cam.y)*cam.z/z+cos(t*83)*jolt};
}

/* ---------------- on the field ---------------- */
// How far the bearer's own flag swells as it swings up (js/fine/standards.js).
function swell(u) {
  if (show?.u!==u || reduced.matches) return 1;
  const t=show.t;
  return 1+(show.by?.75:.35)*sat(t/.07)*(1-sat((t-.3)/.45))**2;
}
// Beneath the fighters: the ground dips dark and the wave runs out across it.
function ground(c,z) {
  if (!show || !FO.march?.active) return;
  const {x,y,d,t,by,group}=show, a=(by?1:.4)*sat(t/.04)*(1-sat((t-.2)/.5));
  c.save();
  if (a>0) {
    c.fillStyle=ink('#070b1c',a*tune.dim);
    c.fillRect(-3000,-3000,FO.W+6000,FO.H+6000);
  }
  if (!reduced.matches && t<tune.wave+.12) {
    const k=sat(t/tune.wave), r=max(1,d.radius*k), fade=(by?1:.5)*(1-sat((t-tune.wave*.7)/(tune.wave*.3+.12)));
    const g=c.createRadialGradient(x,y,r*.72,x,y,r);
    g.addColorStop(0,ink(d.color,0));g.addColorStop(1,ink(d.color,.5*fade));
    c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
    c.lineWidth=2/z;c.strokeStyle=ink('#fff6dc',.6*fade);c.stroke();
  }
  // Each fighter's patch of ground flares as the wave gets there.
  for (const {t:who,at} of group) {
    const k=t-at;
    if (k<0 || k>.45 || !who.alive) continue;
    const r=who.def.r*2.1;
    c.save();c.translate(who.x,who.y+who.def.r*.7);c.scale(1,.5);
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,ink('#fff6dc',(by?.95:.5)*(1-k/.45)));g.addColorStop(.45,ink(d.color,(by?.7:.35)*(1-k/.45)));g.addColorStop(1,ink(d.color,0));
    c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.restore();
  }
  c.restore();
}
FO.bannerMoment={tune,before,status,pace,lens,ground,swell,get showing(){return show;},get tally(){return tally;},get reward(){return reward;}};
})(window.FO);
