// Fine action layer. Positions are in field units. All events and the effects
// list are observed read-only. Variation comes from the contact and its time.
(function (FO) {
'use strict';
const fine=FO.fine;
if(!fine)return;
const W=FO.world,I=fine.inks;
const {abs,round,min,max,sqrt,hypot,cos,sin,PI,floor}=Math;
const clamp=t=>min(1,max(0,t)),TAU=2*PI;
const seed=x=>{const n=sin(x*139.51+23)*44953;return n-floor(n)};
const any=()=>true;
const spare=()=>fine.vfx?.reduced||(fine.vfx?.load||0)>.63;
const crowdAt=(x,y)=>FO.flags.meleeRead&&fine.melee?.densityAt(x,y)||0;
// Four values from shadow through rim to the hottest highlight.
const steel=['#403469','#658de6','#9cefff','#fffcf2'];
const gold=['#9e3925','#f78828','#ffd75d','#fffada'];
const fire=['#922043','#fa4c22','#ffab19','#fff69a'];
const frost=['#305abb','#459ff5','#93f9ff','#ffffff'];
const arcane=['#5830bc','#9972ff','#5fe6ff','#f3ffff'];
const earth=['#493044','#97634b','#edaf6c','#fff0b7'];
const mist=['#44384d','#897181','#c09b8f','#f7d0a4'];
const venom=['#164960','#308e69','#afe946','#f1ffbf'];
const grace=['#104958','#0fc28e','#85ffc2','#f3ffd4'];
const materials={metal:steel,stone:earth,ice:frost,slime:venom,spirit:arcane};
const warmLight='#ff9424';
const casts={fire,burn:fire,shock:arcane,cold:frost,water:frost,wet:frost,chill:frost,
  frozen:frost,poison:venom,hexed:venom,heal:grace,cursed:arcane,fear:arcane};
const blasts={fire,dirt:earth,ice:frost,goo:venom,heal:grace,pie:mist,crumbs:earth};
function style(o){
  return casts[o.el]||casts[o.inflict?.[0]]||(o.flame?fire:null)
}

// Opaque shapes are stepped at the native pixel pitch. The only soft
// component is the light reflected off neighbouring pixels.
function rect(c,x,y,w,h){
  c.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)))
}
function dot(c,x,y,w,col){
  c.fillStyle=col;rect(c,x-w*.5,y-w*.5,w,w)
}
function light(c,x,y,r,col,alpha){
  if(!FO.glowSprite||alpha<.015)return;
  const a=c.globalAlpha;c.globalAlpha=a*min(.8,alpha);
  c.drawImage(FO.glowSprite(col),x-r,y-r,2*r,2*r);c.globalAlpha=a
}
// Box-stepped streak. Gathers a straight horizontal/vertical run into
// one rectangle. Ends of successive runs touch, including steep lines.
function streak(c,x,y,X,Y,w,col){
  c.fillStyle=col;
  const dx=X-x,dy=Y-y,s=max(abs(dx),abs(dy));
  if(s<2){rect(c,x-w/2,y-w/2,w,w);return}
  const n=max(1,round(min(abs(dx),abs(dy))/min(2,w)));
  const u=dx/n,v=dy/n,b=w*.5;
  if(abs(dx)>abs(dy)){
    x+=min(0,u)-b;y+=v*.5-b;
    for(let i=0;i<n;i++)rect(c,x+i*u,y+i*v,abs(u)+1,w)
  }else{
    x+=u*.5-b;y+=min(0,v)-b;
    for(let i=0;i<n;i++)rect(c,x+i*u,y+i*v,w,abs(v)+1)
  }
}
// A solid point with a long taper. Make the brightest line the shortest.
function spike(c,x,y,dx,dy,w,col){
  c.fillStyle=col;
  const n=max(1,round(max(abs(dx),abs(dy))/1.75));
  for(let i=0;i<n;i++){
    const k=i/n,b=max(1.65,w*(1-k));
    rect(c,x+dx*k-b*.5,y+dy*k-b*.5,b,b)
  }
}
function glint(c,x,y,r,col){
  c.fillStyle=col;
  const b=max(1,r*.25);
  rect(c,x-r*.84,y-b*.5,r*1.68,b);rect(c,x-b*.5,y-r,b,2*r);
  rect(c,x-b,y-b,b*2,b*2)
}
function plus(c,x,y,r){
  const b=max(2,round(r*.64));
  for(let i=1;i>=0;i--){
    c.fillStyle=i?grace[0]:grace[3];
    rect(c,x-r-i,y-b/2-i,2*r+2*i,b+2*i);
    rect(c,x-b/2-i,y-r-i,b+2*i,2*r+2*i)
  }
}
function chip(c,x,y,r,p,spin){
  // Alternate the broad and narrow faces of tumbling fragments.
  const w=r*(.55+.45*abs(cos(spin))),h=r*(.52+.48*abs(sin(spin)));
  c.fillStyle=p[0];rect(c,x-w,y-h,2*w,2*h);rect(c,x-w*.6,y-h*1.4,w*1.2,h*2.7);
  c.fillStyle=p[1];rect(c,x-w,y-h,w*1.6,h*1.35);
  c.fillStyle=p[2];rect(c,x-w*.5,y-h*1.35,w,h*.65)
}
function puff(c,x,y,r,p,drift){
  // A lit scalloped edge with the underside in shadow.
  if(r<1)return;
  c.fillStyle=p[0];rect(c,x-r,y-r*.22,2*r,.76*r);rect(c,x-r*.7,y-r*.55,r*1.52,r*1.28);
  c.fillStyle=p[1];rect(c,x-r*.9,y-r*.44,1.4*r,r*.72);rect(c,x+r*.23,y-r*.6,r*.55,r*.66);
  x+=drift*r*.24;
  rect(c,x-r*.65,y-r*.88,1.02*r,.84*r);
  c.fillStyle=p[2];rect(c,x-r*.51,y-r,r*.64,r*.31);rect(c,x-r*.84,y-r*.54,r*.37,r*.23)
}
function tongue(c,x,y,r,t,p=fire){
  if(p===fire&&fine.fire)return fine.fire.flame(c,x,y+r*.43,r*2.8,t*.093,x*.01+y*.1);
  const bend=sin(t)*r*.34;
  c.fillStyle=p[0];rect(c,x-r*.83,y-r,r*1.66,r*1.31);
  c.fillStyle=p[1];rect(c,x-r*.73,y-r*1.28,r*1.33,r*1.42);
  rect(c,x-r*.38+bend*.35,y-1.76*r,r*.72,r);
  rect(c,x+bend-r*.16,y-r*(2.12+.2*sin(t*1.7)),r*.36,r*.8);
  rect(c,x-r*.85,y-r*(1.52+.33*cos(t)),r*.31,r*.8);
  c.fillStyle=p[2];rect(c,x-r*.45,y-r*.68,r*.97,r);rect(c,x-r*.28+bend*.55,y-r*1.21,r*.58,r*.83);
  c.fillStyle=p[3];rect(c,x-r*.19,y-r*.37,r*.46,r*.66)
}
// The wavefront breaks up as it spreads. Bright facets travel sideways
// along it. Ground circles retain the actual area of an ability.
function front(c,x,y,R,flat,t,color,turn=0,weight=2){
  if(t>=1||R<3)return;
  const n=R>65?11:7,r=R*(1-.84*(1-t)**3),a=c.globalAlpha;
  c.globalAlpha*=clamp(2*(1-t));
  c.fillStyle=color;
  const size=max(1.5,weight*(1.1-t*.7)),pitch=max(2,size);
  const steps=max(2,round(r/n*TAU*(.95-t*.61)/pitch));
  for(let j=0;j<n;j++){
    const angle=turn+TAU*j/n+t*.14;
    for(let i=0;i<steps;i++){
      const q=angle+pitch*i/r;
      rect(c,x+cos(q)*r-size*.5,y+sin(q)*r*flat-size*.5,pitch,pitch)
    }
  }
  c.globalAlpha=a
}

const hits=[],bursts=[],touched=new WeakMap(),boltLift=new WeakMap(),links=new WeakMap();
let endClock,pairs=new WeakMap(),conductors=new WeakMap();
function clear(){hits.length=bursts.length=0;endClock=undefined;pairs=new WeakMap();conductors=new WeakMap()}
FO.on('start',clear);FO.on('reset',clear);
function remember(f){
  if(hits.length>=256)hits.shift();
  f.crowd=0;
  hits.push(f)
}
// A single contact replaces the ordinary hit and swing, including in
// the mixer. Match both fighters so other hits in the same step survive.
function paired(u,v){
  if(!FO.flags.exchanges)return false;
  const f=pairs.get(u);
  return f?.t===W.time&&(!v||v.id===f.target)
}
const sticky=['#692340','#e85b76','#ff9d96','#ffefd7'];
const steam=['#465270','#90acae','#dff6ee','#fffff5'];
const contactColor={spring:venom,quench:steam,thaw:steam,reel:sticky,backfire:sticky,
  wall:earth,crack:earth,bind:steel,catch:steel,rebound:steel,glance:steel};
const duration={hammer:.29,plant:.31,catch:.23,bind:.22,rebound:.24,glance:.17,slip:.16,
  snare:.215,vault:.24,drag:.24,scatter:.33,clip:.24,spring:.365,reel:.22,backfire:.24,
  wall:.35,ram:.185,quench:.38,thaw:.38,crack:.32};
FO.on('exchange',(u,v,e)=>{
  const {kind,nx,ny,at,power}=e;
  if(!FO.flags.exchanges)return;
  // Keep a chain on its original staggered clock, even if several
  // of its targets conduct. The hit below finds the incoming bolt.
  if(kind==='conduct'){conductors.set(v,at);return}
  if(!duration[kind])return;
  const r=v.def.r,ice=kind==='crack'&&FO.hasStatus(v,'frozen');
  const surface=FO.flags.coherence?materials[FO.bodyOf(v.def).material]:
    v.def.metal||v.def.shotCatch?steel:null;
  const p=ice?frost:contactColor[kind]||surface||gold;
  const lift=(v.def.flying?r*.45+4:0)+(v.z||0);
  const f={kind,t:at,power,nx,ny,x:e.x,y:e.y-.29*r-lift,r,p,turn:e.turn||1,
    seed:v.id*11+(u?.id||0)+at,ground:v.y+r*.66,target:v.id};
  if(kind==='rebound')f.guard=true;
  if(kind==='plant'||kind==='hammer'){
    f.heavy=true;f.radius=min(31,u.def.r);f.groundX=v.x
  }
  if(kind==='drag'||kind==='snare'){
    f.move='bite';f.arc=p;f.radius=min(r,u.def.r);
  }
  // A thrown body can collide with a wall or a bystander without
  // dealing damage. A braced pike answers a hit in the other direction.
  if(kind!=='wall'&&kind!=='ram'){
    const source=kind==='catch'?v:u;
    f.source=source;
    if(kind==='catch')f.target=u.id;
    pairs.set(source,f);
    if(kind==='hammer')touched.set(source,f)
  }
  remember(f)
});
FO.on('spring-release',(u,v)=>{
  const f=pairs.get(u);
  if(!FO.flags.exchanges||f?.kind!=='spring'||f.target!==v.id)return;
  f.released=W.time-f.t
});
// Store contact points immediately, before knockback, death or a retarget.
// 'swing' follows the actual hits, including splash, and identifies charges.
FO.on('hit',(v,damage,u,o={})=>{
  if(!v.def||u===v||paired(u,v))return;
  const action=FO.flags.coherence&&o.action,body=FO.flags.coherence&&FO.bodyOf(v.def);
  const a=FO.flags.coherence?o.projectile||action?.def?.attack:u?.def?.attack;
  const r=v.def.r,dt=W.time;
  const directed=abs(o.nx||0)+abs(o.ny||0)>.01;
  const dx=directed?o.nx||0:u?v.x-u.x:0,dy=directed?o.ny||0:u?v.y-u.y:1,len=hypot(dx,dy)||1;
  const nx=dx/len,ny=dy/len;
  const direct=FO.flags.coherence?action?.kind==='melee'&&!o.projectile:
    a?.type==='melee'&&(!FO.spec||FO.spec.trait==='atk-melee');
  const primary=direct&&(action?action.target===v:!u.target||u.target===v);
  const splash=direct&&!primary&&!!a?.splash;
  const block=v.ts.clangT===dt&&!direct;
  const guard=block||direct&&(body?body.guard:v.def.shotCatch)&&!(v.noCatch>dt)&&nx*v.face<-.18;
  const material=body?materials[body.material]:v.def.metal||v.def.shotCatch?steel:
    v.def.element==='cold'?frost:v.def.id.startsWith('slime')?venom:
    v.def.armor>=6?earth:null;
  const zap=FO.flags.coherence?o.chain!=null:a?.type==='zap';
  const p=style(o)||(a&&style(a))||(zap?arcane:null)||material||gold;
  const lift=(v.def.flying?r*.45+4:0)+(v.z||0);
  let bolt;
  if(zap){
    // A bolt is emitted immediately before each hit, sometimes with a few
    // sparks. Its destination is the foot of the victim's shadow.
    for(let i=W.fx.length-1;i>=max(0,W.fx.length-16);i--){
      const f=W.fx[i],end=f.pts?.[f.pts.length-1];
      if(end&&end[0]===v.x&&end[1]===v.y){boltLift.set(f,lift);bolt=f;break}
    }
  }
  const f={x:v.x-(guard?.91:.57)*nx*r,y:v.y-ny*.45*r-.29*r-lift,ground:v.y+r*.66,
    nx,ny,r,d:damage,p,material,seed:v.id*11+(u?.id||0)+dt,t:dt,heavy:false,melee:false,
    block,guard,splash,bolt};
  if(o.el==='shock'&&FO.flags.exchanges&&conductors.get(v)===dt)f.conduct=true;
  if(splash){
    const shove=hypot(v.kx,v.ky);
    if(shove>16){f.nx=v.kx/shove;f.ny=v.ky/shove}
  }
  if(primary){f.source=u;f.target=v.id;touched.set(u,f)}
  remember(f)
});
// Camera, debris, gusts and the mixer respond to the same result, even
// when an on-hit trait changes the attacker's form or current target.
function onStrike(land,miss){
  FO.on('swing',(u,charged,result)=>{
    const impact=FO.flags.coherence&&result;
    const respond=impact?.landed===false?miss:land;
    if(respond)respond(u,charged,impact?.action?.def||u.def,impact?impact.target:u.target)
  })
}
onStrike((u,charged,d)=>{
  const f=touched.get(u);
  if(!f||f.t!==W.time)return;
  const a=d.attack;
  const {base,style:move}=fine.rhythm(d),stroke=fine.strikeOf(u);
  f.move=move;f.alt=stroke?.alt;
  f.heavy=charged||!!a.splash||d.r>=20&&a.dmg>=24||a.dmg>=38;
  f.melee=true;f.charged=charged;f.thrust=move==='jab'||move==='sting';
  f.blade=move==='slash'||move==='chop'||move==='knife'||a.sweep;
  f.crush=f.heavy&&!charged&&(move==='crush'||move==='rush');
  f.arc=style(a)||(f.crush?earth:base==='viking'||a.sweep?gold:steel);
  if(f.crush||charged)f.p=style(a)||gold;
  f.radius=min(52,max(d.r,(a.splash||0)*.58));
  // On a high strike the arc descends from the attacker's real elevation.
  // Keep the mark on the victim and lengthen only the approaching edge.
  if(FO.flags.coherence&&f.blade&&stroke?.z>d.r){
    f.radius=min(46,max(f.radius,stroke.z*1.05));
    f.alt=false
  }
  f.side=stroke?.face||u.face||1
});
FO.on('zap',u=>{
  if(!u)return;
  // Move the first link up to the crystal and later links up to flying
  // victims. Ease the displacement through the existing jagged path.
  let i=W.fx.length-1;
  for(;i>=0;i--){
    const q=W.fx[i].pts?.[0];
    if(q&&q[0]===u.x&&q[1]===u.y)break
  }
  if(i<0)return;
  const staff=!FO.flags.coherence&&u.def.id==='wizard';
  let x=u.x,y=u.y,dx=staff?u.face*20:0,dy=staff?-14:0,order=0;
  for(;i<W.fx.length;i++){
    const f=W.fx[i],pts=f.pts;
    if(!pts||pts[0][0]!==x||pts[0][1]!==y)continue;
    const h=boltLift.get(f)||0;
    links.set(f,{caster:order===0?u:null,delay:FO.chainDelay(order++),pts:pts.map(([X,Y],j)=>{
      const a=j/(pts.length-1);
      return [X+dx*(1-a),Y+dy*(1-a)-h*a]
    })});
    [x,y]=pts[pts.length-1];dx=0;dy=-h
  }
});
function burst(x,y,r,look,soft=false){
  if(bursts.length>=40)bursts.shift();
  bursts.push({x,y,r,p:blasts[look]||fire,t:W.time,soft})
}
FO.on('boom',burst);
FO.on('soft-land',(x,y,s)=>burst(x,y,s.splash,s.boom||(s.flask||s.cloud?'goo':s.el==='fire'?'fire':'dirt'),true));

// Additional timing marks around heavy starts. The pose, not a second
// combat clock, controls this. A target can evade or leave before contact.
function wind(c,u,s,x,y){
  const a=s.def.attack,r=s.def.r,dir=s.dir;
  if(u.moving&&u.ts.run&&FO.isCharging(u)&&!u.stunned&&W.mode!=='over'){
    const speed=hypot(u.vx,u.vy)||1,dx=u.vx/speed||dir,dy=u.vy/speed;
    // Short tapered slipstream locked to the actual line of travel.
    const crowd=crowdAt(x,y),runs=spare()||crowd>.4?1:3;
    for(let i=0;i<runs;i++){
      const k=(s.time*4+seed(u.id+i))%1,off=(i-1)*.46*r;
      const X=x-dx*r*(.6+k)-dy*off,Y=y-dy*r*(.6+k)+dx*off-.6*r;
      const span=r*(.42+1.1*k)*(1-.39*crowd);
      spike(c,X,Y,-dx*span,-dy*span,2.5-k,i===1?'#fff0c6ae':'#ffefc568')
    }
  }
  if(s.swing<.08||s.swing>=.45)return;
  const t=clamp(s.swing/.31);
  const move=s.rhythm.style;
  if(a.type==='zap'||a.type==='heal'||move==='cast'||move==='raise'||move==='grow'||move==='chill'){
    const p=a.type==='heal'||move==='grow'?grace:style(a)||arcane;
    const m=fine.muzzle?.(u);
    x=m?m.x:x+dir*r*(1.13-.33*t);y=m?m.y:y-r*(a.type==='heal'?1.1+.46*t:1.69+.63*t);
    const k=1-t;
    light(c,x,y,21*t,p[1],.65);glint(c,x,y,t*6,p[3]);
    for(let i=0;i<(spare()?1:3);i++){
      const q=i*TAU/3+u.id+s.time*5,dx=cos(q),dy=sin(q),b=15*k+6;
      if(move==='raise'){
        const h=(s.time*1.7+i/3)%1;
        const X=u.x+dir*(r*.77+cos(i*4.2)*r)*(1-h)+(x-u.x)*h;
        const Y=u.y+(y-u.y)*h;
        spike(c,X,Y,2*dx,8*t,2.5,p[2])
      }else if(move==='grow')chip(c,x+dx*b,y+dy*b,1+t,p,q);
      else if(move==='mend')plus(c,x+dx*b,y+dy*b,2+t*2);
      else streak(c,x+dx*b,y+dy*b,x+dx*(b+5*t),y+dy*(b+5*t),2,p[2])
    }
  }else if(move==='inhale'&&t>.26){
    const m=fine.muzzle(u),p=style(a)||fire;
    if(m)light(c,m.x,m.y,r*.89,p[1],t*.45)
  }else if(r>=19&&a.type==='melee'&&a.dmg>=24&&!s.def.flying){
    for(let i=0,n=crowdAt(x,y)>.4?1:3;i<n;i++){
      const X=x-dir*r*(.13+.27*i),Y=y-r*(1.62+.14*i);
      streak(c,X,Y,X+dir*r*.29*t,Y-r*.25*t,2,'#fff2c895')
    }
  }
}
// The rim of a swing sweeps through the contact, retaining the attacker's
// orientation at the instant of impact even if they turn to the next enemy.
function sweep(c,f,t){
  const {x,y,nx,ny,heavy,side,crush,arc}=f;
  const reach=f.radius*(heavy?1.47:1.21)*(1-.35*f.crowd);
  const fade=c.globalAlpha;c.globalAlpha*=clamp((1-t)*1.75);
  if(f.thrust){
    const span=reach*(1.68-t);
    spike(c,x,y,-nx*span,-ny*span,4*(1-t),arc[1]);
    spike(c,x,y-1,-nx*span*.8,-ny*span*.8,2,arc[3])
  }else{
    // A club falls from overhead. A sword slices obliquely across the
    // line between fighters, independent of the direction of travel.
    const slide=1-(1-t)**3;
    const end=.065+(crush?.57:1.3)*slide,start=end-(crush?1.57:1.35)*(1-.83*t);
    const n=max(6,round((end-start)*reach*.62));
    const width=(crush?8:heavy?5.5:3.4)*(1-t*.7)*(1-.29*f.crowd);
    for(let j=0;j<(heavy&&f.crowd<.4?3:2);j++){
      const rad=j===2?.76:j===1?1.036:1;
      c.fillStyle=arc[j===1?(crush?2:3):j===2?2:1];
      c.globalAlpha=fade*(1-t)*(j===1?1:j===2?.67:.86);
      for(let i=0;i<=n;i++){
        const v=i/n;
        if(j===2&&(v>.65||v<.14))continue;
        const q=start+v*(end-start),w=max(1.7,width*sqrt(sin(v*PI))*(j===0?1:j===1?.55:.33));
        const reverse=f.alt&&(f.move==='chop'||f.move==='knife'||f.move==='slash');
        const d=(cos(q)*rad-1)*reach,h=sin(q)*rad*reach*(reverse?-1:1);
        const X=crush?x+d*side:x+(d+reach*t*.16)*nx-h*side*ny;
        const Y=crush?y+h*.96:y+(d+reach*t*.16)*ny+h*side*nx;
        rect(c,X-w*.5,Y-w*.5,w,w)
      }
    }
  }
  c.globalAlpha=fade
}
// A caught shot or the leading edge of a charge. A curved pressure line
// hugs the face of the shield, with chips peeling tangentially off it.
function clash(c,f,t,busy){
  const {x,y,nx,ny,guard,block,charged,crowd}=f,k=1-t;
  const p=guard?steel:gold,r=min(22,f.r)*(charged?1.43:block?.92:.86)*(1-.38*crowd);
  const turn=f.turn||(seed(f.seed)>.5?1:-1);
  const snap=clamp(1-t*(charged?1.76:2.4))*(1-.31*crowd);
  if(charged&&snap>0){
    // The shock runs out along the shield rim, then breaks at the ends.
    c.globalAlpha=snap;
    light(c,x,y,r*2.12,p[2],.54);
    for(const side of [-1,1]){
      const a=r*(.64+t*1.65)*side,b=r*(.24+t*.38);
      const X=x+b*nx-a*ny,Y=y+b*ny+a*nx;
      const vx=(b*.31+.23*r)*nx-a*.6*ny,vy=(b*.31+.23*r)*ny+a*.6*nx;
      spike(c,X,Y,vx,vy,5.7*snap,p[1]);
      spike(c,X,Y,vx*.78,vy*.78,3.8*snap,p[3])
    }
    glint(c,x,y,r*.75*snap,p[3])
  }
  if(snap){
    c.globalAlpha=snap;
    for(let i=-7;i<=7;i++){
      const u=i/7,X=(.28*u*u+.26*t)*r,Y=u*r;
      dot(c,x+X*nx-Y*ny,y+X*ny+Y*nx,2.5+2*(1-abs(u)),p[1]);
      dot(c,x+(X-1)*nx-Y*ny,y+(X-1)*ny+Y*nx,1.5+1.5*(1-abs(u)),p[2])
    }
    spike(c,x,y,-ny*r*turn, nx*r*turn,5*snap,gold[3]);
    spike(c,x,y,-nx*r*.58,-ny*r*.58,5*snap,gold[2])
  }
  const n=crowd>.4?2:charged&&!busy?6:block?4:3;
  c.globalAlpha=clamp(2*k)*(1-.38*crowd);
  for(let i=0;i<n;i++){
    const u=seed(f.seed+i),side=(i%2?1:-1)*turn;
    const d=guard?-.15-u*.84:.21+u*.75;
    const tx=nx*d-ny*side,ty=ny*d+nx*side;
    const travel=r*(.34+seed(i-f.seed))*(.26+2.1*(1-k*k));
    const X=x+tx*travel,Y=y+ty*travel+r*t*(1.7*t-.72);
    const len=r*k*k*(i?.41:.87);
    spike(c,X,Y,-tx*len,-ty*len,1.4+1.8*k,(i%2?gold:p)[i===0?3:2]);
    if(i===1)dot(c,X,Y,2.8*k,gold[3])
  }
}
// Short, directional contact shapes in place of a generic starburst.
// The silhouette always points back along the line of the actual blow.
function mark(c,f,age,busy){
  const {move,x,y,nx,ny}=f;
  const r=min(21,max(7,f.radius*.88))*(1-.23*f.crowd),side=f.alt?-1:1;
  if(move==='rake'||move==='pounce'||move==='dive'){
    const t=age/.194;
    if(t>=1)return true;
    const p=f.arc===steel?gold:f.arc;
    const a=side*(move==='dive'?.95:.69),dx=nx*.62-ny*a,dy=ny*.62+nx*a;
    for(let i=busy?0:-1;i<=1;i++){
      const b=r*(.67-1.13*(1-t)**3),off=i*r*.33;
      const X=x+dx*b-dy*off,Y=y+dy*b+dx*off;
      const length=r*(1.23-t)*(i?.94:1.32);
      c.globalAlpha=clamp(1-t*t);
      spike(c,X,Y,-dx*length,-dy*length,3.4-t,p[1]);
      spike(c,X-1,Y-1,-dx*length*.79,-dy*length*.79,2.1-t,p[3])
    }
    return true
  }
  if(move==='bite'||move==='coil'||move==='drain'){
    const t=age/(move==='drain'?.29:.191);
    if(t>=1)return true;
    const p=move==='drain'?mist:f.arc===steel?gold:f.arc;
    const gap=r*(.094+.57*max(0,1-3.1*t)+.17*t);
    c.globalAlpha=clamp(1.75-2*t);
    for(const j of [-1,1]){
      const X=x-ny*j*gap,Y=y+nx*j*gap;
      const w=r*(.45+.55*(1-t));
      const dx=(-nx-ny*j*.57)*w,dy=(-ny+nx*j*.57)*w;
      spike(c,X,Y,dx,dy,4.5*(1-t),p[1]);spike(c,X,Y,dx*.8,dy*.8,2.4,p[3])
    }
    if(move==='drain'){
      c.globalAlpha=sin(t*PI);
      for(let i=0;i<3;i++){
        const q=clamp(t*1.4-i*.19),v=r*sin(q*PI)*(i-1)*.52;
        dot(c,x-nx*r*q*1.62-ny*v,y-ny*r*q*1.62+nx*v,3.2,i?'#ee4062':'#ffca8c')
      }
    }else if(t<.49)glint(c,x,y,r*.51*sin(t*PI*2),p[3]);
    return true
  }
  if(move==='haunt'||move==='engulf'){
    const t=age/.295;
    if(t>=1)return true;
    const p=move==='haunt'?arcane:venom;
    c.globalAlpha=(1-t)*.96;
    for(let i=0;i<(busy?3:6);i++){
      const q=i*2.4+f.seed,span=r*(.32+.84*t);
      const X=x+cos(q)*span+nx*r*t,Y=y+sin(q)*span*.65;
      if(move==='haunt')spike(c,X,Y-t*r,side*sin(q+t*6)*3,r*(1-t),3,p[2]);
      else chip(c,X,Y-r*3*t*(1-t),2.8*(1-t)+1,p,q+t*4)
    }
    return true
  }
  return false
}
// Momentum reads along the normal. A hard stop sends it sideways, a
// deflection sends it back, and a miss carries it past the target.
function exchange(c,f,age,busy){
  const {kind,x,y,nx,ny,p,power,turn}=f;
  const t=age/duration[kind],k=1-t,travel=1-k*k,flash=clamp(1-2.5*t);
  const r=(7+min(20,f.r)*.4)*(power*.69+.56)*(1-.22*f.crowd);
  if(fine.vfx.reduced){
    c.globalAlpha=.66*k;
    if(kind!=='slip')glint(c,x,y,4,p[2]);
    return
  }
  c.globalAlpha=clamp(2*k);
  if(kind==='rebound'){
    clash(c,f,t,busy);
    return
  }
  if(kind==='spring'){
    // The gel spreads sideways until the spring actually releases.
    // The droplets follow the recoiling attacker back out of the dent.
    const load=clamp(age/.105),out=f.released?clamp((age-f.released)/.26):0;
    if(!f.released)c.globalAlpha*=clamp((.2-age)/.095);
    const dent=r*(.18+.35*load)*(1-out)**3;
    for(let i=busy?-1:-2;i<=(busy?1:2);i++){
      const j=seed(f.seed+i),s=i*(busy?.88:.51),b=s*r*(.22+.29*load+out);
      const d=dent*(1-s*s)-r*out*(1.16+1.72*j);
      const X=x+d*nx-b*ny,Y=y+d*ny+b*nx+r*(.27+out*(2.9*out-2.1-j));
      const a=r*(.15+.06*j)*(1-out*.77);
      c.fillStyle=p[1];rect(c,X-.9*a,Y-1.24*a,1.8*a,2.48*a);rect(c,X-1.3*a,Y-.81*a,2.6*a,1.62*a);
      dot(c,X,Y-1,1.55*a,p[2]);dot(c,X-1,Y-2,.61*a,p[3])
    }
    return
  }
  if(p===steam){
    // The last couple of embers vanish into a cool plume.
    for(let i=0;i<(busy?2:4);i++){
      const off=seed(i+f.seed)-.5;
      const X=x+r*(off*(.51+1.64*t)+nx*.63*t),Y=y-t*r*(1.82+seed(i-f.seed));
      c.globalAlpha=.76*k;
      puff(c,X,Y,r*(.18+.38*t)*(1+off*.5),p,off);
      if(kind==='thaw'&&!(i%2))chip(c,X+off*r*t,y-r*t*(1.21-2*t),3*k,frost,t*8+i);
      else if(i<2&&flash)dot(c,x+off*r*1.48,y-r*t,4*flash,fire[2])
    }
    return
  }
  if(kind==='crack'||kind==='wall'){
    // Show a fracture propagating into the surface first, then eject
    // pieces towards the side the blow came from.
    if(flash)for(let s=-1;s<=1;s++){
      const d=r*(.49+.89*travel),u=nx*d,v=ny*d;
      const a=s?.36:.69,b=s?.69*s:-.15;
      const X=x+u*a-v*b,Y=y+v*a+u*b;
      streak(c,x,y,X,Y,2.5,p[0]);
      streak(c,X,Y,X+u*.45-v*.41,Y+v*.45+u*.41,2,p[0]);
      streak(c,x-1,y,X-1,Y,1.4,p[2])
    }
    for(let i=0;i<(busy?3:6);i++){
      const q=seed(f.seed+17*i),b=r*travel*(i%2?1:-1)*(.22+q),d=r*travel*(.29+seed(f.seed-i));
      const X=x-nx*d-ny*b,Y=y-ny*d+nx*b+r*t*(2.9*t-1.88-q);
      chip(c,X,Y,(1.73+2.72*q)*(1-t*.61),p,i+8*t)
    }
    return
  }
  if(kind==='reel'||kind==='backfire'){
    // Keep the tongue clear. Little beads on either side travel with
    // whoever actually got pulled.
    const sign=kind==='reel'?-1:1;
    for(const s of [-1,1]){
      const b=r*s*(.51+.23*t),d=sign*r*(travel-.5)*1.7;
      const X=x+nx*d-ny*b,Y=y+ny*d+nx*b,tail=-sign*r*.93*k;
      spike(c,X,Y,nx*tail,ny*tail,3,p[1]);dot(c,X,Y-1,2.8,p[3])
    }
    return
  }
  if(kind==='drag'||kind==='snare'){
    mark(c,f,age,busy);
    return
  }
  if(kind==='bind'||kind==='plant'||kind==='catch'||kind==='ram'){
    // At a bind the two edges cross and slide apart. A pike flexes
    // behind its tip. Between two heavy bodies the seam stays put.
    const bind=kind==='bind',stop=kind==='catch';
    const span=r*(kind==='ram'?.62:1)*(1+.54*travel);
    if(stop){
      const d=r*k*1.63,b=r*sin(t*PI*5)*k*.24;
      spike(c,x,y,-nx*d-ny*b,-ny*d+nx*b,3.4*k,p[2])
    }
    for(const s of [-1,1]){
      const b=s*turn*span*((bind?.43:.17)+.97*travel),d=bind?span*.49:stop?-span*.27:0;
      const X=x+nx*d-ny*b,Y=y+ny*d+nx*b,tail=-s*span*k*turn;
      const u=(bind?-1.17:stop?.25:0)*span*k,rim=bind&&s<0?gold:p;
      spike(c,X,Y,nx*u-ny*tail,ny*u+nx*tail,5*k,rim[1]);
      spike(c,X-1,Y-1,nx*u-ny*tail,ny*u+nx*tail,2.6*k,rim[3]);
      if(bind){
        const a=r*(.28+1.6*travel)*s;
        spike(c,x-nx*a-ny*b,y-ny*a+nx*b,nx*a*k,ny*a*k,3*k,gold[2])
      }
    }
    if(flash&&kind!=='ram'&&!bind)glint(c,x,y,flash*r*.58,gold[3]);
    return
  }
  if(kind==='hammer'&&f.crush&&t<.58)sweep(c,f,t/.58);
  // A hard blow launches a bright wedge. A vaulted attack peels up
  // and back. A clipped wing sheds a few curling trails of air.
  const wing=kind==='scatter'||kind==='clip',miss=kind==='slip';
  const back=kind==='vault'||kind==='glance';
  const force=kind==='hammer'||kind==='scatter'?2.47:1.78;
  const n=busy||miss?2:kind==='hammer'?5:3;
  if(!miss&&flash)glint(c,x,y,flash*r*(back?.51:.75),p[3]);
  for(let i=0;i<n;i++){
    const j=i%2?1:-1,a=seed(f.seed+17*i);
    const b=turn*(wing?.51:miss?-.29:kind==='vault'?-.69+j*.28:i?j*(.19+a*.53):0);
    const d=(back?-1:1)*(1-i*.095),h=r*(.16+force*travel);
    const ux=nx*d-ny*b,uy=ny*d+nx*b;
    const lift=miss?0:kind==='glance'?1.48:wing||back?1.12:.74;
    const X=x+ux*h,Y=y+uy*h-r*lift*travel*(1+a*.73-t);
    const tail=r*k*(i?.78:1.32),w=miss||wing?2.4:i?3.2:5.3;
    const curl=wing?j*r*sin(PI*t)*.56:miss?j*r*.24:0;
    spike(c,X,Y+curl,-tail*ux,-tail*(uy-lift*.46)-curl,w*k,miss||wing?steel[2]:p[2]);
    if(!i&&!miss)spike(c,X,Y,-tail*ux*.76,-tail*(uy-lift*.46)*.76,2.5*k,p[3])
  }
}
function collide(c,f,age,busy){
  const {x,y,nx,ny,p,d,heavy,crowd}=f;
  busy=busy||crowd>.4;
  if(f.bolt)age-=(links.get(f.bolt)?.delay||0);
  if(age<0)return;
  if(f.kind)return exchange(c,f,age,busy);
  if(f.splash){
    // The main contact carries the flash. Adjacent bodies carry the wave
    // outwards in the direction of their own knockback.
    const t=age/.21;
    if(t>=1)return;
    const k=1-t,r=min(16,f.r)*(.24+1.21*t);
    c.globalAlpha=k*.81*(1-.6*crowd);
    for(let i=0;i<(busy?1:2);i++){
      const X=x+r*(nx-ny*i*.53),Y=y+r*(ny+nx*i*.53);
      chip(c,X,Y-16*t*k,1.3+1.3*k,f.material||earth,f.seed+t*7)
    }
    return
  }
  if(f.block||f.charged||f.guard&&!heavy){
    const t=age/(f.charged?.34:.21);
    if(t<1)clash(c,f,t,busy);
    return
  }
  if(f.melee&&!f.guard&&!fine.vfx.reduced&&mark(c,f,age,busy))return;
  // Splinter, splash or ignite along the incoming vector. A shield
  // still gets its own stopped-blow response above.
  if(!f.melee&&(p===fire||p===frost||p===venom||p===arcane)){
    const t=age/(p===arcane?.16:.275);
    if(t>=1)return;
    const k=1-t,r=min(f.r,5+sqrt(d)*1.17)*(1-.27*crowd);
    c.globalAlpha=clamp(2*k);
    if(t<.5)glint(c,x,y,r*(1.2-2*t),p[3]);
    if(f.conduct&&!fine.vfx.reduced){
      const a=min(25,f.r),X=x+nx*a*.57,Y=y+ny*a*.45;
      for(let i=0;i<(busy?1:2);i++){
        const q=f.seed+PI*(t+i),u=cos(q)*a,v=sin(q)*a;
        streak(c,X+u-v*.63,Y+v+u*.63,X+u*.64,Y+v*.64,2.7,arcane[1]);
        streak(c,X+u*.64,Y+v*.64,X+u+v*.42,Y+v-u*.42,2,arcane[3])
      }
      return
    }
    const n=busy?2:p===arcane?3:5;
    for(let i=0;i<n;i++){
      const a=(i+.27)*TAU/n+f.seed,j=seed(i+f.seed);
      const spread=r*(.8+j)*(1-.82*k*k),dx=cos(a),dy=sin(a);
      const X=x+spread*(dx+.36*nx),Y=y+spread*(dy+.36*ny)-r*t*(p===fire?1.6:k);
      if(p===fire){
        if(i===0||i===2)tongue(c,X,Y,r*.62*k,i+8*t);
        else dot(c,X,Y,2+2*k,p[i%2+2])
      }else if(p===venom){
        chip(c,X,Y+r*t*t*1.6,1+r*.24*k,p,a+t*9)
      }else if(p===arcane){
        const v=r*.38*k;
        streak(c,X,Y,X-dy*v,Y+dx*v,2,p[2]);
        streak(c,X-dy*v,Y+dx*v,X+dx*v,Y+dy*v,2,p[3])
      }else{
        spike(c,X,Y,dx*r*k,dy*r*k,1+4*k,p[1]);
        spike(c,X-1,Y-1,dx*r*.8*k,dy*r*.8*k,1+2*k,p[3])
      }
    }
    return
  }
  const hard=heavy||d>=52,mid=hard||d>=12;
  const t=age/(hard?.32:mid?.215:.145);
  if(t>=1)return;
  const r=(hard?min(24,10+sqrt(d)*1.15):min(11,3+sqrt(d)))*(1-.4*crowd);
  const flash=clamp(1-t*2.75),k=1-t;
  c.globalAlpha=clamp(k*2)*(1-.34*crowd);
  if(f.melee&&(f.crush||(mid||f.move==='knife'&&!busy)&&f.blade||f.thrust&&!busy)&&t<.73)sweep(c,f,t/.73);
  if(flash>0){
    if(hard)light(c,x,y,r*1.62,p[1],.43*flash);
    const a=r*flash;
    if(f.crush){
      // Squat, asymmetric burst, like a wedge driven into the ground.
      for(let i=-2;i<=2;i++){
        const X=i*.77*a,Y=-(1.63-.49*abs(i))*a;
        spike(c,x,y,X,Y,8*flash,p[1]);
        if(i!==1)spike(c,x,y,X*.77,Y*.73,5*flash,p[2])
      }
      spike(c,x,y,1.73*nx*a,.21*ny*a,6*flash,p[3]);
      dot(c,x,y,a*.48,p[3])
    }else{
      spike(c,x,y,a*nx*1.32,a*ny*1.32,r*.63*flash,p[1]);
      spike(c,x,y,-ny*a*.81,nx*a*.81,a*.5,p[2]);
      spike(c,x,y,ny*a*.63,-nx*a*.63,a*.43,p[2]);
      dot(c,x,y,a*.52,p[3])
    }
  }
  const n=crowd>.4?(hard?3:2):hard?(busy?5:8):mid?3:2;
  for(let i=0;i<n;i++){
    const q=(i/n-.5)*3.9+(seed(f.seed+i)-.5)*.47;
    const ux=cos(q)*nx-sin(q)*ny,uy=sin(q)*nx+cos(q)*ny;
    const len=(.6+.78*seed(f.seed+i+12))*r;
    const b=len*(.19+2.15*(1-k*k)),z=.63*len*k*k;
    const X=x+ux*b,Y=y+uy*b+len*(t*t*.95-t*.84);
    if(f.material&&f.material!==steel&&(i%3===2||!hard&&i===1)){
      chip(c,X,Y,1+2*k,f.material,t*9+i)
    }else spike(c,X,Y,-ux*z,-uy*z,1.3+(hard?1.8:1)*k,p[i%3?2:3])
  }
}

function detonate(c,b,t){
  const {x,y,r,p,soft}=b,a=r*(soft?.57:1),k=1-t;
  const n=spare()?(soft?4:7):soft?7:r>60?15:11;
  if(p===grace){
    for(let i=0;i<n;i++){
      const q=i*2.4,d=r*sqrt((i+.5)/n)*(.72+.25*t);
      const z=sin(PI*clamp(t*1.35-.32*seed(i)));
      if(z>.2)plus(c,x+d*cos(q),y+d*sin(q)-30*t,6*z)
    }
    return
  }
  // A very short incandescent core. Debris follows different parabolas
  // according to mass, travelling further than the core.
  const flash=clamp(1-3.15*t);
  if(flash){
    light(c,x,y,a*.81,p[1],.74*flash);
    if(p===fire){
      // Overlapping lobes billow up, then separate and expose the
      // background through the centre before the last embers land.
      const phase=1-flash,core=min(37,a*.43)*(.46+.69*sin(PI*phase));
      const count=spare()?4:7;
      for(let i=0;i<count;i++){
        const q=TAU*i/count+seed(x+y),d=core*(.36+.9*phase);
        const X=x+cos(q)*d,Y=y+sin(q)*d*.64-phase*core*.71;
        const size=core*sqrt(flash)*(.67+.33*seed(i+x));
        tongue(c,X,Y,size*(i%2?.75:1.03),q+phase*7)
      }
      const z=core*flash;
      if(z>1){
        c.fillStyle=p[3];
        for(let j=-4;j<=4;j++){
          const w=z*sqrt(1-(j/4.4)**2);
          rect(c,x-w,y+z*(j-2)*.18,2*w,z*.18+1)
        }
        if(phase<.33)glint(c,x,y,z*1.5,p[3])
      }
    }else glint(c,x,y,flash*a*.32,p[3])
  }
  for(let i=0;i<n;i++){
    const q=TAU*(i+.72*seed(i+x+y))/n,dx=cos(q),dy=sin(q);
    const v=seed(i+y),scale=a*(.67+.4*v);
    if(t<.43&&(p!==fire||i%3===0)){
      const d=scale*(1-(1-t*1.63)**2);
      const len=scale*(.14+.54*seed(i*17+x))*clamp(1-t*2.32);
      const X=x+dx*d,Y=y+dy*d*.87;
      spike(c,X,Y,len*dx,len*dy,a*.126*(1-t*2),p[1]);
      spike(c,X,Y,len*dx*.91,len*dy*.91,a*.061*(1-t*2),p[3])
    }
    const g=clamp(t*(1.09+.49*v)-.085);
    if(g<=0)continue;
    if(g>=1)continue;
    const X=x+dx*scale*g,Y=y+dy*scale*g*.8-a*2.1*g*(1-g)*(.45+v);
    if(p===frost){
      spike(c,X,Y,-dx*12*k,-dy*12*k,6*k+1,p[1]);
      spike(c,X-1,Y-1,-dx*9*k,-dy*9*k,3*k+1,p[3]);
      if(g>.48)glint(c,X,Y,k*6,p[3])
    }else if(i%3===2||p===earth||p===mist){
      chip(c,X,Y,min(6,max(2,a*.075))*(1-g*.56),p===fire?earth:p,i+g*9)
    }else if(p===fire){
      tongue(c,X,Y,min(10,a*.12)*(1-g),g*7+i)
    }else dot(c,X,Y,3+6*(1-g),p[2])
  }
}
function groundBurst(c,b,t){
  const {x,y,r,p,soft}=b;
  c.globalAlpha=soft?.55:.82;
  const pace=t*1.53;
  light(c,x,y,r*1.38,p[1],.57*clamp(1-t*1.6));
  if(p!==fire)front(c,x,y,r,1,pace,p[2],0,soft?2:4);
  if(p===grace||p===frost){
    front(c,x,y,r*.85,1,t,p[3],-.27);
    if(p===grace)for(let j=0;j<9;j++){
      const q=j*2.4,d=r*.8*sqrt((j+1)/9);
      const a=x+cos(q)*d,Y=y+sin(q)*d;
      c.globalAlpha=.35*sin(t*PI);c.fillStyle=p[2];rect(c,a,Y-46*t,4,46*t)
    }
  }else{
    const f=t*(soft?1.49:1);
    if(f>=1)return;
    for(let i=0;i<(soft?5:10);i++){
      const q=i*2.4,d=r*(.41+.52*seed(y+i))*(1-(1-f)**3);
      const X=x+cos(q)*d,Y=y+sin(q)*d*.87-f*24;
      const z=min(22,r*.27)*sqrt(sin(f*PI));
      c.globalAlpha=.74*(1-f);
      puff(c,X,Y,z,p===fire?mist:p,cos(q));
      if(p===fire&&f<.54){c.globalAlpha=1-f;tongue(c,X,Y,z*.8,17*f+q)}
    }
  }
}
// The busy chain-reaction case can join the same pair multiple times.
// Distinct links keep their endpoints. A short double pulse bends the
// middle of the bolt and breaks the afterimage into small forks.
function lightning(c,f,t,dense){
  const link=links.get(f),pts=link?.pts||f.pts,from=pts[0],to=pts[pts.length-1];
  // The casting hand is available only after this frame's pose has
  // rendered. Attach once, so the fading arc stays at its point of origin.
  if(link?.caster){
    const m=fine.muzzle?.(link.caster);
    if(m){
      const dx=m.x-from[0],dy=m.y-from[1];
      for(let i=0;i<pts.length-1;i++){
        const k=1-i/(pts.length-1);
        pts[i][0]+=dx*k;pts[i][1]+=dy*k
      }
    }
    link.caster=null
  }
  // Offset each hop within the original lifetime. The leading pulse
  // passes the charge to its neighbour, followed by a thin remnant.
  if(link){
    t=(t*f.max-link.delay)/(f.max-link.delay);
    if(t<0)return;
  }
  const head=clamp(t*8+.24),tail=clamp((t-.51)*2.1);
  const still=fine.vfx?.reduced;
  const hot=/^#ff[dfe]/i.test(f.color||'')&&f.color!=='#ffffff';
  const p=hot?gold:arcane;
  const pulse=still?1-t*.45:t<.21?1:t<.34?.47:t<.55?.97:.66;
  const strength=clamp((1-t)*2.65)*pulse;
  const width=max(1.5,(f.w||2.1)*(.5+.53*strength)*(dense?.8:1));
  const beat=still?0:t<.34?0:t<.64?1:2;
  c.globalAlpha=1;
  if(!dense){
    light(c,from[0],from[1],22,p[2],strength*.62);
    if(head===1)light(c,to[0],to[1],32,p[1],strength*.54)
  }
  for(let j=0;j<=(dense?0:1);j++){
    const points=j?f.br?.[0]:pts;
    if(!points)continue;
    let start=from;
    if(j){
      // A fork shares its first point with one vertex of the main trace.
      start=points[0];
      if(pts!==f.pts){
        const i=f.pts.findIndex(q=>q[0]===start[0]&&q[1]===start[1]);
        if(i>=0)start=pts[i]
      }
    }
    if(j&&head<1)continue;
    const size=(j?width*.5:width)*(1-.35*tail);
    const count=points.length-1,stop=max(1,Math.ceil(head*count));
    for(let pass=j||dense?1:0;pass<3;pass++){
      c.globalAlpha=(pass===0?.33:pass===1?.89:1)*strength;
      let x=start[0],y=start[1];
      for(let i=1;i<=stop;i++){
        const q=points[i],k=i===points.length-1?0:beat===0?0:4;
        const X=q[0]+k*sin(i*3.1+beat),Y=q[1]+k*cos(i*4.7+beat);
        const q1=i/count;
        if(q1>=tail){
          streak(c,x,y,X,Y,max(1.3,size*(pass===0?4:pass===1?2.1:.76)),p[pass+1]);
          if(!j&&pass===2&&i===stop&&head<1)glint(c,X,Y,5,p[3])
        }
        x=X;y=Y
      }
    }
  }
  c.globalAlpha=strength;
  if(head===1)glint(c,to[0],to[1],7*strength+2,p[3])
}
function mend(c,f,t){
  const A=f.a,B=f.b;if(!A||!B)return;
  const m=fine.muzzle?.(A),dir=B.x>A.x?1:-1;
  const x=m?m.x:A.x+dir*11,y=m?m.y:A.y-10;
  const dx=B.x-x,dy=B.y-y-4-(B.z||0)-(B.def?.flying?B.def.r*.45:0);
  const len=hypot(dx,dy),height=min(34,len*.22);
  // Two braided strands tighten into a pulse at the recipient.
  const head=clamp(t*3.1+.14),tail=clamp((t-.19)*1.54);
  const n=min(38,max(4,round(len*(head-tail)/6))),dense=spare();
  c.globalAlpha=clamp((1-t)*3);
  let X=x,Y=y;
  for(let j=0;j<(dense?1:2);j++){
    for(let i=0;i<=n;i++){
      const q=tail+i/n*(head-tail),bend=4*q*(1-q);
      const wave=sin(q*TAU*1.55-t*5)*bend*(j?-6:2);
      const U=x+q*dx-wave*dy/(len||1),V=y+q*dy-height*bend+wave*dx/(len||1);
      if(i){
        streak(c,X,Y,U,V,j?1.7:4.6,j?grace[2]:grace[1]);
        if(!j)streak(c,X,Y,U,V,1.7,grace[3])
      }
      X=U;Y=V
    }
  }
  glint(c,X,Y,6,grace[3]);
  if(t>.24){
    const radius=B.def?.r||14;
    light(c,X,Y,radius*1.8,grace[1],.49);
    for(let i=0;i<4;i++){
      const q=t*3+PI*.5*i;
      glint(c,X+cos(q)*radius,Y+sin(q)*radius*.45-radius*(t-.5),3.6,grace[2])
    }
  }
}
function shaft(c,f,t){
  const h=f.h*(1-.58*t*t),w=f.w*(1-.81*t);
  c.globalAlpha=clamp((1-t)*2)*.42;
  c.fillStyle=f.color;rect(c,f.x-w*.5,f.y-h,w,h);
  for(let i=-2;i<=2;i++){
    const b=i*w*.54,d=h*(.35+seed(i+f.x)*.65),k=seed(f.y+i)*.24;
    c.fillStyle=i?'#fff3bf':'#ffffff';
    c.globalAlpha=(i?.53:.94)*clamp((1-t)*2);
    rect(c,f.x+b,f.y-d*(1+k*t),i?2:w*.14,d)
  }
  glint(c,f.x,f.y,w*.84,I.w)
}
function ray(c,f,t){
  const w=(f.w||4)*(.4+.6*(1-t));
  const X=f.x,Y=f.y,dx=f.x2-X,dy=f.y2-Y;
  const v=clamp(t*1.4-.4),u=clamp(.35+t*3);
  c.globalAlpha=clamp(2-2*t)*.71;
  streak(c,X+dx*v,Y+dy*v,X+dx*u,Y+dy*u,w,f.color);
  c.globalAlpha=clamp(2-2*t);
  streak(c,X+dx*v,Y+dy*v,X+dx*u,Y+dy*u,w*.36,I.w);
  glint(c,X+dx*u,Y+dy*u,w*.88,I.w)
}

// Keep the event queues bounded even when simulating many steps between
// draws. During pause W.time and existing effects both stand still. At
// victory let the final hit finish its animation without a simulation tick.
function clock(now){
  if(W.mode!=='over')return W.time;
  if(endClock==null)endClock=now;
  return W.time+max(0,now-endClock)
}
function trim(list,time,lifetime){
  let i=0;
  while(i<list.length&&time-list[i].t>lifetime)i++;
  if(i)list.splice(0,i)
}
const replaced=new Set('slash bolt fbolt beam lance pillar wave ring crack flame smoke spark shard'.split(' '));
function owns(f){
  if(f.kind==='dot')return f.max<(W.fx.length>440?.62:.54);
  if(f.kind==='glow')return f.color==='rgba(255,255,255,1)'&&f.max===.18||W.fx.length>550&&f.r<38;
  return replaced.has(f.kind)
}
// A local budget keeps clusters of coincident attacks readable. Unlike a
// frame-wide limit it leaves room for the skirmishes away from the centre.
const cells=new Set(),beams=new Set();
const cell=(x,y,s)=>round(x/s)*8192+round(y/s);
// In a scrum, use the same contact for the ground and air passes. Give
// direct blows a short head start over incidental chips in the same space.
// A delayed chain link competes only once the bolt has reached its victim.
const leads=new Map();
function selectContacts(time){
  leads.clear();
  for(const h of hits){
    h.crowd=crowdAt(h.x,h.y);
    if(!h.crowd)continue;
    h.cell=cell(h.x,h.y,38);
    const age=time-h.t-(h.bolt?links.get(h.bolt)?.delay||0:0);
    if(age<0||h.kind&&age>=duration[h.kind])continue;
    const pair=h.source&&fine.melee.read(h.source)?.hit;
    const priority=pair&&pair.t===h.t&&pair.v.id===h.target?.16:
      h.kind?.12:h.melee?.1:h.block||h.conduct?.065:h.splash?0:.025;
    h.rank=priority+(h.heavy?.015:0)-age;
    const prev=leads.get(h.cell);
    if(!prev||h.rank>=prev.rank)leads.set(h.cell,h)
  }
}
function under(c,now,px,visible=any){
  const time=clock(now);
  trim(hits,time,.4);trim(bursts,time,.84);
  selectContacts(time);
  c.save();c.imageSmoothingEnabled=false;
  cells.clear();
  for(const b of bursts){
    if(!visible(b.x,b.y,b.r+36))continue;
    cells.add(cell(b.x,b.y,18));
    groundBurst(c,b,(time-b.t)/.84)
  }
  let waves=0,smoke=0;
  for(const f of W.fx){
    const {x,y,r,kind}=f;
    if(kind!=='ring'&&kind!=='wave'&&kind!=='crack'&&kind!=='smoke')continue;
    if(!visible(x,y,r+10))continue;
    const k=f.life/f.max,t=1-k;
    if(kind==='smoke'){
      if(smoke>=55||f.max<.77)continue;
      const p=f.color.includes('110,190')?venom:f.color.includes('60,30')?arcane:
        f.color.includes('120,95')?earth:mist;
      c.globalAlpha=.56*k;
      puff(c,x,y,r*.84,p,sin(f.max*34+2*t));smoke++;
    }else if(kind==='crack'){
      c.globalAlpha=.73*clamp(k*1.67);
      for(const a of f.rays)for(let i=1;i<a.length;i++){
        const [u,v]=a[i-1],[U,V]=a[i];
        streak(c,x+u,y+v+1,x+U,y+V+1,2,'#cfb18d88');
        streak(c,x+u,y+v,x+U,y+V,2,I.k)
      }
    }else{
      // The contact itself draws the air displaced by a charge.
      if(kind==='wave'&&f.color==='#ffffff'&&f.w===5&&f.max===.35)continue;
      const key=cell(x,y,18);
      if(cells.has(key)||waves>=30)continue;
      cells.add(key);waves++;
      c.globalAlpha=r<24?.39:.65;
      front(c,x,y,r,1,t,f.color==='#1c1d22'?I.y:f.color,.4,max(2,f.w*.76))
    }
  }
  cells.clear();
  for(const h of hits){
    if(!h.heavy||!visible(h.x,h.y,84))continue;
    if(h.crowd){
      if(leads.get(h.cell)!==h)continue
    }else{
      const z=cell(h.x,h.y,35);
      if(cells.has(z))continue;
      cells.add(z)
    }
    const t=(time-h.t)/.4,q=1-t,k=1-q*q;
    c.globalAlpha=q*.76*(1-.4*h.crowd);
    if(h.kind){
      // The two planted feet kick up dust on either side of the gap.
      // A launched fighter leaves a shorter skid in one direction.
      if(fine.vfx.reduced)continue;
      const plant=h.kind==='plant',r=min(26,h.radius),d=plant?h.x:h.groundX;
      for(const j of [-1,1]){
        const a=plant?j*(.83+1.1*k):1.57*k,b=j*k*(plant?.31:.73);
        const x=d+r*(a*h.nx-b*h.ny),y=h.ground+r*(a*h.ny+b*h.nx)*.84;
        puff(c,x,y,r*(plant?.44:.28)*sin(PI*t),mist,j);
        chip(c,x+5*j*k,y-r*2.34*t*q,2.5*q,earth,t*9+j)
      }
      continue
    }
    front(c,h.x+h.radius*h.nx*k*.61,h.ground+h.ny*k*h.radius*.45,
      h.radius*1.59,.32,t*1.36,h.crush?earth[2]:h.p[2],h.seed,3);
    const spanCount=h.crowd>.4?1:2;
    for(let j=-spanCount;j<=spanCount;j++){
      const span=(j*.82+h.nx)*h.radius;
      c.globalAlpha=q*.77*(1-.4*h.crowd);
      const x=h.x+span*k,y=h.ground+(8*seed(h.seed+j)-3+h.ny*h.radius*.77)*k;
      puff(c,x,y,h.radius*.37*sin(t*PI),mist,j*.5);
      chip(c,x+9*j*k,y-h.radius*3.35*q*t,2.6*q,earth,t*9+j)
    }
  }
  c.restore()
}
function over(c,now,px,visible=any){
  const time=clock(now),busy=spare()||W.fx.length>370||hits.length>42||px<.66;
  c.save();c.imageSmoothingEnabled=false;
  let sparks=0,flames=0,shards=0,bolts=0;
  beams.clear();
  for(const f of W.fx){
    const {x,y,kind}=f,k=f.life/f.max;
    if(kind==='beam'&&!FO.flags.coherence){
      // Legacy beams emit a second, stationary lance with the same lifetime.
      beams.add(f.life)
    }else if(kind==='fbolt'||kind==='bolt'){
      bolts++
    }else if((kind!=='flame'&&kind!=='spark'&&kind!=='shard')||!visible(x,y,38))continue;
    else if(kind==='flame'&&flames<72&&(!busy||f.max>.47)){
      c.globalAlpha=clamp(k*2.35);
      tongue(c,x,y,f.r*(.27+.31*k),10*k+f.max*13);flames++
    }else if(kind==='spark'&&sparks<104&&f.max>(busy?.49:.36)){
      c.globalAlpha=clamp(k*1.92);
      streak(c,x,y,x-f.vx*k*f.len,y-f.vy*k*f.len,1.9,f.color);
      dot(c,x,y,2.6,I.w);sparks++
    }else if(kind==='shard'&&shards<52&&(!busy||f.max>.55)){
      c.globalAlpha=clamp(k*2);
      const p=f.color==='#b98a4e'?earth:f.color==='#b9b9b9'?steel:frost;
      chip(c,x,y,f.r*(.28+.42*k),p,f.rot);shards++
    }
  }
  for(const f of W.fx){
    const t=1-f.life/f.max;
    if(f.kind==='lance'){
      if(FO.flags.coherence||f.w>11||f.w<5||f.w===7||!beams.has(f.life))ray(c,f,t)
    }else if(f.kind==='beam'&&f.a&&f.b){
      if(FO.flags.coherence?f.effect==='heal':f.color==='#27c26c')mend(c,f,t);
      else ray(c,{x:f.a.x,y:f.a.y,x2:f.b.x,y2:f.b.y,color:f.color},t)
    }else if(f.kind==='pillar'&&visible(f.x,f.y,f.h))shaft(c,f,t)
  }
  cells.clear();
  let links=0;
  if(bolts)for(const f of W.fx){
    if(f.kind!=='bolt'&&f.kind!=='fbolt')continue;
    const [x,y]=f.pts[0],[X,Y]=f.pts[f.pts.length-1];
    if(!visible((x+X)/2,(y+Y)/2,abs(x-X)*.5+abs(y-Y)*.5+36))continue;
    const key=cell(x,y,12)*1e7+cell(X,Y,12);
    if(cells.has(key))continue;
    cells.add(key);
    lightning(c,f,1-f.life/f.max,bolts>10||busy);
    if(++links>=55)break
  }
  cells.clear();
  for(let i=hits.length-1;i>=0;i--){
    const h=hits[i];
    if(h.kind&&time-h.t>=duration[h.kind])continue;
    if(!visible(h.x,h.y,64))continue;
    if(h.crowd){
      if(leads.get(h.cell)!==h)continue
    }else{
      const key=cell(h.x,h.y,h.heavy?25:busy?33:18);
      if(cells.has(key)&&(!h.heavy||h.kind))continue;
      cells.add(key)
    }
    collide(c,h,time-h.t,busy)
  }
  c.globalAlpha=1;
  for(const b of bursts)if(visible(b.x,b.y,b.r*1.5+10))detonate(c,b,(time-b.t)/.84);
  c.restore()
}

// Shared tiny tiles for objects in flight and the same items left on
// the ground. Match the fighter palette and edge treatment, but keep
// these tiles independent of the fighter frame pool.
const tiles={
  '🪨':'...ssss../..swwssf./.swssfff./.ssfffffd/sfffdsffd/fffddfffd/.fdddddd./..dddkd',
  '☄':'...gggg/..gwwooo/.gwwounr/.gouddnu/goonddnr/onunnduu/.uouunr/..rooo',
  '🔥':'....o/....go/.o..go..o/.o.ogg..o/ooogwgooo/roggwggoo/roggwwgor/.rogygor/..rooor',
  '💣':'.......g/....g.gwg/...gg..g/..fff/.ssffd/swwffdd/swffddd/ffddddd/.ddddd/..ddd',
  '🧨':'.....g.g/....gggg/...a..g/..rrrn/..rhrn/..rrrn/..gggo/..rrrn/..nnnn',
  '🎆':'....r/...rgr/..rgggr/...www/...rir/...iwi/...rrr/....h/....o/...ogo',
  '🪑':'gg/aj/aj/aj/ajaajjaa/jjjjjjjj/mm....mm/mm....mm',
  '🥫':'..sssss/.swwwwws/.frhrrrn/.frhrrrn/.fwwwwwn/.fwwwwwn/.frhrrrn/.frhrrrn/.fsssssf',
  '🦩':'...hhh/...hkrh/..hr..h/..rh/...rrr/hrrhhhrr/.nrrrrrr/..hr..o/..o...o/..o..oo',
  '🛞':'..fffff/.ffssffd/ffdddffdd/fsdkkkdff/fsdkakdsd/fsdkkkdsd/ffddddsdd/.fdsssdd/..ddddd',
  '🟤':'..hhha/.haaaaj/.hajjjj/jajjjjm/jjjjmmm/.jmmmm/..mmm',
  '💍':'..wwww/..cwwc/...cc/..gggg/.g....g/g......g/g......g/.g....g/..gggg',
  '💎':'..cwwwc/.cwwwwcc/ccwwcccii/.bccccib/..bciib/...bib/....b',
  '💧':'...l/...E/..EEl/..Ell/.FEllD/FElllDD/EDlllDD/.DDDDD/..CCC',
  '🦴':'.....ww/.....wws/....wwsww/...wws.s/..wws/.wws/wwsww/wwsw/..ss',
  '🧁':'....r/...rr/..www/.wyyww/wwwyyww/.ojajjo/.ojgjjo/..ooo',
  '🩸':'..r/.rr/.hrr/hrrrn/rrrnn/.nnn',
  '💀':'..www/.wwwww/wwwwwww/wkkwkkw/wkkwkkw/.wwkww/..www/..s.s',
  '🕸':'w...s...w/.wwwwwsw/.sw.c.ws/.w.wcw.w/sssswssss/.w.wsw.w/.sw.s.ws/.wwwwwww/w...s...w',
  '🎵':'...wwwww/...wwwww/...w...w/...w...w/...w..ww/.www.ww/wwww/.ww',
  '🌪':'...ccwwwwc/.wwwwwwwww/www.....cc/.ccwwwww/..wwwwc/...cwww/....wwc/...wc',
  '🪙':'..yyy/.ygogo/ygoyogo/ygoyogo/ygoyogo/.ygogo/..ooo',
  '💥':'....y/..w.g...w/..gogo.g/.ogwyggg/ygywwwggy/.ogwwygo/..gygog/...go..y/..y'
};
Object.assign(tiles,fine.friendItems);
tiles['☠']=tiles['💀'];
tiles['🎶']=tiles['🎵'];
tiles['💖']=tiles['❤']='.hh..hh/hwwhhrhr/hhrrrrrr/.rrrrrr/..rrrr/...rr';
tiles['🌧']='....sss/...swwws/.sswssssf/swwsssssff/ssffssffff/.ffffffff/..c..c..c/..i..i..i';
const tileCache=new Map();
function glyph(symbol,px){
  if(typeof symbol!=='string'||!symbol)return null;
  const name=symbol.replace(/\ufe0f/g,''),data=tiles[name];
  if(!data)return null;
  const size=round(px||16),key=name+size;
  if(tileCache.has(key))return tileCache.get(key);
  const rows=data.split('/'),n=max(rows.length,...rows.map(r=>r.length));
  const cv=document.createElement('canvas');
  cv.height=cv.width=n+2;cv.px=size*1.19;
  const g=cv.getContext('2d');
  for(let pass=FO.flags.painted?1:0;pass<2;pass++){
    for(let j=0;j<rows.length;j++){
      const row=rows[j];
      for(let i=0;i<row.length;i++){
        if(row[i]==='.')continue;
        g.fillStyle=pass?I[row[i]]:I.k;
        if(pass)g.fillRect(i+1,j+1,1,1);
        else{g.fillRect(i+1,j,1,3);g.fillRect(i,j+1,3,1)}
      }
    }
  }
  if(tileCache.size>100)tileCache.clear();
  tileCache.set(key,cv);return cv
}
function trailing(c,p,x,y,r,hot){
  // Trace backwards along the very same parabola the simulation uses.
  // As the rock crests and falls, its shrinking shadow catches up.
  const L=p.lob,k=L.t/L.dur;
  const steps=hot?10:3;
  let x0=x,y0=y;
  for(let j=1;j<=steps;j++){
    const t=k-.013*j/L.dur;
    if(t<0)break;
    const X=L.x0+(L.x1-L.x0)*t,Y=L.y0+(L.y1-L.y0)*t-4*L.h*t*(1-t),w=1-j/(steps+1);
    c.globalAlpha=w*.74;
    streak(c,x0,y0,X,Y,hot?r*1.6*w:3,hot?fire[1]:I.w);
    if(hot){
      streak(c,x0,y0,X,Y,r*.91*w,fire[2]);
      dot(c,X+r*sin(j*5+k*8),Y+r*cos(j*7+k*8),3,fire[3])
    }
    x0=X;y0=Y
  }
  c.globalAlpha=1;
  c.fillStyle='#13152a66';
  const a=r*(1-.55*sin(k*PI));
  rect(c,x-a,p.y-.24*a,2*a,.48*a);rect(c,x-a*.6,p.y-.4*a,1.2*a,.8*a)
}
// Draw at the bow or casting hand on release, easing into simulation
// coordinates over the first few frames. Keep the launch offset after a turn.
const launches=new WeakMap();
function release(p,age){
  if(age>.09||!p.src||!fine.muzzle)return;
  if(!launches.has(p)){
    const m=fine.muzzle(p.src);
    launches.set(p,m&&hypot(m.x-p.ox,m.y-p.oy)<p.src.def.r*2.2?
      {x:m.x-p.ox,y:m.y-p.oy}:null)
  }
  return launches.get(p)
}
function arrow(c,p,x,y,age,px){
  // The tangent follows the actual parabola, including the dive behind a wall.
  const L=p.lob,k=L?L.t/L.dur:0;
  const vx=L?L.x1-L.x0:p.vx,vy=L?L.y1-L.y0-4*L.h*(1-2*k):p.vy;
  const wide=p.ap||p.rad>3,P=style(p),hot=P===fire;
  const long=p.rad>4?23:wide?14:18;
  if(L){c.fillStyle='#191d3973';rect(c,x-4,p.y,8,2)}
  if(P)light(c,x,y,hot?18:12,P[1],.48);
  c.translate(round(x),round(y));c.rotate(Math.atan2(vy,vx));
  // A quick wake ends at the feathers, leaving the shaft silhouette clean.
  const a=min(1,age*11);
  if(!spare()&&a>.32){
    spike(c,-long,0,-15*a,0,2.5,hot?'#ffa93c99':'#fff7ce78')
  }
  c.fillStyle=I.k;rect(c,-long-1,-1,long+2,px<.86?3:2.4);
  rect(c,-long-1,-2,5,5);rect(c,-4,-2,wide?7:5,5);
  c.fillStyle=wide?'#e7ae6b':'#ffda97';rect(c,-long,-1,long-2,1);
  c.fillStyle=FO.teams[p.src?.team]?.color||I.s;
  rect(c,-long,-2,4,4);rect(c,-long+3,-1,2,2);
  c.fillStyle=I.w;rect(c,-long,-2,3,1);
  if(hot&&fine.fire){
    c.rotate(-PI/2);fine.fire.flame(c,0,1,15,age,p.ox);return
  }
  spike(c,-3,0,wide?9:7,0,wide?6:4,(P||steel)[0]);
  spike(c,-3,-.3,wide?7:5,0,wide?4:2.7,P?P[2]:'#effafa');
  if(P&&!spare())dot(c,-7,-3,2,P[2])
}
function missile(c,p,x,y,r,P,age){
  const d=hypot(p.vx,p.vy)||1,dx=p.vx/d,dy=p.vy/d;
  const jet=p.look==='jet'||p.look==='spray',water=p.el==='water'||jet;
  const air=FO.flags.coherence?p.effect==='wind':p.color==='#e9f7ff',dense=spare(),q=floor(age*24)*.39;
  const L=min(d*max(0,age),jet?13:r*5);
  if(!jet)light(c,x,y,r*3.5,P[1],.43);
  if(P===fire&&fine.fire){
    c.save();c.translate(round(x),round(y));c.rotate(Math.atan2(dy,dx)-PI/2);
    fine.fire.flame(c,0,r*.65,r*4.8,age,p.oy);
    c.restore();
    if(!dense)for(let j=1;j<=3;j++){
      const k=(age*3+j*.37)%1,a=r*k*(j%2?-1.5:1.5);
      dot(c,x-dx*L*k-dy*a,y-dy*L*k+dx*a,3-k,P[k>.65?1:2])
    }
    glint(c,x,y,r*.77,P[3]);return
  }
  if(!air){
    const side=water?sin(q)*r*.56:0;
    spike(c,x,y,-dx*L-dy*side,-dy*L+dx*side,(jet?1.38:1.08)*r,P[1]+'a4')
  }
  if(!dense&&!jet)for(let i=1;i<=3;i++){
    const v=(age*3+i*.35)%1,a=r*sin(q+i*2)*(.48+v);
    const X=x-dx*L*v-dy*a,Y=y-dy*L*v+dx*a;
    if(P===venom)chip(c,X,Y,1.9-v,P,i);
    else spike(c,X,Y,-dx*L*.34,-dy*L*.34,2.2-v,P[i===3?3:2])
  }
  if(P===frost&&!water){
    // Split a translucent ice lance into its lit and shaded facets.
    spike(c,x,y,dx*1.88*r,dy*1.88*r,r*1.92,P[0]);
    spike(c,x,y,-dx*1.46*r,-dy*1.46*r,r*1.92,P[1]);
    const X=x+dy*r*.28,Y=y-dx*r*.28;
    spike(c,X,Y,dx*1.46*r,dy*1.46*r,r,P[2]);
    spike(c,X,Y,-dx*r,-dy*r,r*.88,P[3]);
    if(!dense)glint(c,X,Y,r*(.58+.36*sin(q)),P[3])
  }else if(air){
    // Gale is hollow. White curls overtake one another around its eye.
    for(let j=0;j<3;j++)for(let i=0;i<6;i++){
      const t=q+j*TAU/3-i*.29;
      dot(c,x+r*cos(t),y+r*sin(t),3.4-.32*i,i<2?P[3]:P[2])
    }
  }else if(P===arcane){
    for(let i=-1;i<=1;i++){
      spike(c,x,y,r*1.2*i,-r*(1.5-abs(i)),r*.95,P[1]);
      spike(c,x,y,r*1.2*i,r*(1.5-abs(i)),r*.95,P[0])
    }
    glint(c,x,y,r,P[2]);dot(c,x,y,r*.72,P[3])
  }else{
    // Water and venom bead up, with their brightest edge facing the sky.
    const shade=jet?P[1]:P[0];
    c.fillStyle=shade;rect(c,x-r,y-.6*r,2*r,1.2*r);rect(c,x-r*.62,y-r,1.24*r,2*r);
    c.fillStyle=jet?P[2]:p.color||P[2];rect(c,x-r*.76,y-.77*r,1.36*r,1.26*r);
    dot(c,x-r*.26,y-r*.48,r*.62,P[3])
  }
}
function shot(c,p,px=1){
  if(p.look==='puff')return false;
  const age=p.lob?p.lob.t:p.max-p.life;
  const m=release(p,age),k=m?(1-age/.09)**2:0;
  const x=p.x+(m?m.x*k:0),y=p.y-(p.z||0)+(m?m.y*k:0);
  const hot=p.glyph==='☄️'||p.glyph==='🔥'||p.el==='fire';
  const tile=p.look==='glyph'?glyph(p.glyph||'🪨',p.size||16):null;
  if(!tile&&p.look==='glyph')return false;
  c.save();c.imageSmoothingEnabled=false;
  if(p.look==='arrow'){arrow(c,p,x,y,age,px);c.restore();return true}
  if(p.lob)trailing(c,p,x,y,tile?tile.px*.43:5,hot);
  if(tile){
    if(hot)light(c,x,y,tile.px*1.13,warmLight,.72);
    c.translate(round(x),round(y));
    if(p.lob&&p.glyph!=='🔥'||p.glyph==='🦴')c.rotate(round(age*20)*PI/10);
    const w=round(tile.px);
    c.drawImage(tile,-w*.5,-w*.5,w,w)
  }else if(p.look==='flask'){
    c.translate(round(x),round(y));c.rotate(round(age*24)*PI/8);
    c.fillStyle=I.k;rect(c,-6,-3,12,9);rect(c,-4,-9,8,16);
    c.fillStyle=I.s;rect(c,-2,-6,4,9);rect(c,-5,-2,10,6);
    c.fillStyle=p.color||I.z;rect(c,-4,0,8,5);rect(c,-3,4,6,2);
    c.fillStyle=I.a;rect(c,-2,-8,4,3);dot(c,-2,1,2,I.w)
  }else{
    const v=1-p.life/p.max,jet=p.look==='jet'||p.look==='spray';
    const gr=FO.spec?.on()&&p.src?.def.growShot;
    const r=jet?2+4*v:(p.rad||3)*(gr?1+1.1*min(gr,hypot(x-p.ox,y-p.oy)/200):1);
    const P=jet?p.look==='jet'?frost:earth:style(p)||steel;
    c.globalAlpha=jet?1-v*.58:1;
    missile(c,p,x,y,r,P,age)
  }
  c.restore();return true
}
fine.action={under,over,wind,owns,shot,glyph,streak,paired,onStrike,clock,palette:{steel,gold,fire,frost,arcane,earth,mist,venom,grace}};
})(window.FO);
