// Raising the banner is the company's big moment (?bannerMoment=off for the
// quiet version). The button says how many the call would reach and burns when
// the time is right. The call slows the battle for a third of a second, dims
// the field around the company, flies the colours overhead, and afterwards
// says what it won.
// Nothing here touches the battle: its steps, dice and timings are the same,
// the page only plays a few of them slower. js/standards.js has the rules.
(function (FO) {
'use strict';
if (!FO.flags.bannerMoment || !FO.banners) return;
const w=FO.world, B=FO.banners, {min,max,round,sin,cos,hypot,PI,floor}=Math, tau=PI*2;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const sat=n=>max(0,min(1,n));
const tune={freeze:.1,slow:.5,crawl:.06,dim:.5,show:1.15,reward:2.4};
const lasts={oak:3,horn:3,phoenix:6,wolf:3,raven:2,lantern:1.2,storm:.8};
const aim={oak:'to brace',horn:'to charge',phoenix:'to raise',wolf:'to hunt',raven:'to scare',lantern:'to heal',storm:'to strike'};
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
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
    hot:ready && u.banner.manual && !!timely(u,group)};
  if (sense.hot && called!==u.banner.uses) {
    called=u.banner.uses;
    sense.fresh=true;
    FO.emit('banner-call',u);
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
  const s=look(u), fresh=s.fresh;
  s.fresh=false;
  return {text:(s.hot?'Now · ':auto)+s.n+' '+aim[b.id],state:s.hot?'hot':'ready',fresh};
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
  tally={u,id,group:new Set(id==='wolf'?group.slice(1):group),mark:group[0],n:0,felled:0,label:n+' '+done,until:w.time+lasts[id]};
  if (id==='storm' && hurt?.at===w.time) {tally.n=hurt.n;tally.felled=hurt.felled;}
  if (id==='lantern' && health?.at===w.time) {
    let given=0;
    for (const [t,hp] of health.hp) given+=max(0,t.hp-hp);
    if (round(given)) tally.label='+'+round(given)+' health';
  }
  reward=null;
  show={u,d,t:0,label:tally.label,verb:FO.marchBanners.verbs[id],x:u.x,y:u.y,by:u.banner.manual,veteran:u.banner.veteran};
  const g=!reduced.matches && FO.glfx, c=rgb(d.color), k=show.by?1:.6;
  if (g) {
    g.shock(u.x,u.y,d.radius*1.5,.8*k);
    g.light(u.x,u.y-20,d.radius*1.7,c,.75*k,.7);
    g.flash(c,.16*k,.3);
  }
  if (show.by) FO.emit('banner-raise',u,id);
});
function settle() {
  const {id,n,felled,quarry,u}=tally, damage=round(n);
  const text=quarry?'Quarry down':id==='oak' && damage?damage+' blocked':
    felled?felled+' felled':id==='storm' && damage?damage+' damage':'';
  if (text && u.alive) reward={text,t:0,u,color:B.get(id).color};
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
  const t=show.t, a=sat(t/.09)*(1-sat((t-.3)/.45))**2;
  if (a<=0) return cam;
  const z=cam.z*(1+.09*a), jolt=t<.28?(1-t/.28)*7/cam.z:0;
  return {...cam,z,x:show.u.x-(show.u.x-cam.x)*cam.z/z+sin(t*71)*jolt*.5,y:show.u.y-(show.u.y-cam.y)*cam.z/z+cos(t*83)*jolt};
}

/* ---------------- on the field ---------------- */
// Beneath the fighters: the field falls dark and the company stands in the light.
function ground(c,z) {
  if (!FO.march?.active || FO.march.phase==='ready') return;
  if (show) {
    const {u,d,t,by}=show, r=d.radius;
    const a=(by?1:.45)*sat(t/.07)*(1-sat((t-.42)/.55));
    if (a>0) {
      c.save();
      c.fillStyle=ink('#070b1c',a*tune.dim*(reduced.matches?.6:1));
      c.fillRect(-3000,-3000,FO.W+6000,FO.H+6000);
      const g=c.createRadialGradient(u.x,u.y,0,u.x,u.y,r);
      g.addColorStop(0,ink(d.color,.62*a));g.addColorStop(.55,ink(d.color,.3*a));g.addColorStop(1,ink(d.color,0));
      c.fillStyle=g;c.beginPath();c.arc(u.x,u.y,r,0,tau);c.fill();
      if (!reduced.matches) {
        c.translate(u.x,u.y);c.scale(1,.72);
        for (let i=0;i<14;i++) {
          const s=i*tau/14+t*.5, len=r*(i%2?1.25:.95)*sat(t/.16), half=i%2?.045:.085;
          const ray=c.createRadialGradient(0,0,12,0,0,max(13,len));
          ray.addColorStop(0,ink('#fff6d0',.55*a));ray.addColorStop(1,ink(d.color,0));
          c.fillStyle=ray;c.beginPath();c.moveTo(0,0);
          c.lineTo(cos(s-half)*len,sin(s-half)*len);c.lineTo(cos(s+half)*len,sin(s+half)*len);c.fill();
        }
      }
      c.restore();
    }
  }
  // A banner waiting for its moment glows where it is carried.
  const s=sense;
  if (!show && !tally && s?.hot && s.u.alive && s.uses===s.u.banner.uses) {
    const u=s.u, col=B.get(u.banner.id).color, y=u.y+u.def.r*.7;
    const k=reduced.matches?.5:w.time*1.1%1;
    c.save();c.translate(u.x,y);c.scale(1,.55);
    const g=c.createRadialGradient(0,0,2,0,0,u.def.r*2.6);
    g.addColorStop(0,ink(col,.6));g.addColorStop(1,ink(col,0));
    c.fillStyle=g;c.beginPath();c.arc(0,0,u.def.r*2.6,0,tau);c.fill();
    c.beginPath();c.arc(0,0,u.def.r*(1.2+1.9*k),0,tau);
    c.lineWidth=3/z;c.strokeStyle=ink(col,.95*(1-k));c.stroke();
    c.restore();
  }
}
let cloth;
function word(p,text,x,y,size,fill) {
  p.font='800 '+size+'px Georgia,serif';
  p.lineWidth=max(4,size*.2);p.strokeStyle='#1a1524';p.strokeText(text,x,y);
  p.fillStyle=fill;p.fillText(text,x,y);
}
// Over everything, in screen pixels: the colours, the order, and what it won.
function draw(p,v,phase) {
  if (phase!=='fight' && phase!=='paused' || !show && !reward) return;
  const {cam,dpr}=v, small=v.vw<=680 || v.vh<=540, still=reduced.matches;
  p.save();p.setTransform(dpr,0,0,dpr,0,0);
  p.textAlign='center';p.lineJoin='round';
  if (show) {
    const {u,d,t,label,verb,by,veteran}=show;
    const size=by?(small?32:46):(small?20:26);
    const out=1-sat((t-.72)/.4), pop=still?1:1+.75*(1-sat(t/.13))**2;
    const half=max(size*verb.length*.36,by?70:40);
    // Keep the word on the screen and clear of the header.
    const x=max(half,min(v.vw-half,(u.x-cam.x)*cam.z));
    const y=max(by?(small?230:262):120,(u.y-u.def.r*2-(u.z||0)-cam.y)*cam.z-(small?28:40))-(still?0:14*sat(t/1.1));
    if (by && FO.bannerArt) {
      // The cloth unfurls from the staff, at a whole number of screen pixels.
      cloth ||= Object.assign(document.createElement('canvas'),{width:72,height:64});
      const c=cloth.getContext('2d'), k=small || y-size*.4-256<58?3:4, open=still?1:sat(t/.17), rise=1-(1-open)**3;
      c.clearRect(0,0,72,64);
      FO.bannerArt.standard(c,d.id,40,12,40,62,t*1.6+.3,1,u.team,t<.3 && !still?min(5,floor(t*18)+1):0,veteran);
      p.globalAlpha=out*.96*sat(t/.05);
      p.imageSmoothingEnabled=false;
      const width=round(72*k*rise), height=64*k;
      p.drawImage(cloth,round(x+8*k-40*k*rise),round(y-size*.4-height+(1-rise)*50),width,height);
    }
    p.globalAlpha=out*sat(t/.05);
    p.translate(x,y);p.scale(pop,pop);
    const g=p.createLinearGradient(0,-size*.8,0,0);
    g.addColorStop(0,'#fffdf0');g.addColorStop(.45,'#fff3c9');g.addColorStop(1,d.color);
    word(p,verb+'!',0,0,size,g);
    if (by) word(p,label,0,size*.55,small?15:19,'#fff3d7');
  } else if (reward.u.alive) {
    const {u,text,t,color}=reward, k=sat(t/.12);
    p.globalAlpha=1-sat((t-1.1)/.4);
    word(p,text,max(60,min(v.vw-60,(u.x-cam.x)*cam.z)),
      (u.y-u.def.r*2-cam.y)*cam.z-52-(still?0:10*sat(t)),round((small?18:23)*(still?1:1+.4*(1-k))),color);
  }
  p.restore();
}
FO.bannerMoment={tune,before,status,pace,lens,ground,draw,get showing(){return show;},get tally(){return tally;},get reward(){return reward;}};
})(window.FO);
