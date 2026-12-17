// Fragments are cosmetic. Their paths are evaluated at battle time, so a
// dropped shield lands in the same place at any camera speed or frame rate.
(function(FO){
'use strict';
const fine=FO.fine;if(!fine)return;
const W=FO.world,I=fine.inks,{sin,cos,abs,min,max,floor,round,hypot,PI,exp}=Math;
const rand=n=>{const x=sin(37*n+24.61)*18767;return x-floor(x)};
const clamp=t=>max(0,min(1,t)),wet=m=>m==='water'||m==='bog';
const {tile}=fine.vfx;
const art={
  helm:tile('...nnnn/...rrrnr/..kkkkk/.ksswssk/kfwwsfffk/ksfffffdkk/kddkddgggk/.kffkkk/..kkk'),
  shield:tile('..kkkkkk/.kggggggk/kgiiibbggk/kgibggbbgk/kgbgyygbgk/.kbbggbgk/.kbfbbbgk/..kfbggk/...kgdk/....kk'),
  bow:tile('..kk/...jk/.kkak/k..mak/k...jk/k...jk/k..mak/.kkak/..kjk/..kk'),
  staff:tile('..kkk/.kccik/kwcwibk/.kbbbkk/..kgk/..kjk/..kjk/..kmk/..kmk/..kmk/...k'),
  bone:tile('kk.kk/ksssk/.kwk/.ksk/.ksk/.ksk/kswsk/kk.kk'),
  splinter:tile('..j/.ka/.ma/kmj/kj/km/k'),
  plate:tile('.sf/kws/ksf/kfd/.k'),
  glaze:tile('..w/.wc/.ci/wci/ib/.b'),
  stone:tile('..ff/.sfdd/fsfdd/dddkk/.kkk')
};
const pieces=[],scars=[],fly=[],wood=['#23152b','#543342','#85534b','#d99364'];
const arrowPalette=new Map();
let guards=new WeakMap(),end;
function reset(){
  guards=new WeakMap();pieces.length=scars.length=fly.length=0;end=undefined
}
FO.on('reset',reset);FO.on('start',reset);FO.on('field',reset);
function time(now){
  if(W.mode!=='over')return W.time;
  if(end===undefined)end=now;
  return W.time+max(0,now-end)
}
function rect(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)))
}
function arrowTile(team){
  if(!arrowPalette.has(team)){
    const colors={...I,R:FO.teams[team]?.color||I.f};
    arrowPalette.set(team,tile('...........kkk/kkkkkkkkkkkwwk/jaaaaaaaaaRRRk/.kkkkkkkkkkRRk/...........kkk',colors))
  }
  return arrowPalette.get(team)
}
// Two arcs. The second is a much shorter bounce. Start at the last
// visible hand (or board), keep the horizontal component through landing.
function toss(pic,x,y,lift,dx,dy,height,dur,spin,angle,size,life){
  const m=fine.contact.material(x+dx,y+dy);
  if(m==='lava'||m==='pit')return;
  if(pieces.length>=175)pieces.shift();
  const sink=wet(m),skip=fine.vfx.reduced;
  pieces.push({pic,x,y,dx,dy,lift,height,dur,spin,angle,size,m,sink,
    at:W.time,life:sink?dur+.44:life,skip})
}
function release(u,a){
  const d=u.face||1,r=u.def.r;
  toss(a.pic,u.x+d*.92*r,u.y+r*.6,r*.8,d*(8+18*a.seed),17*a.seed-8,
    8,.29,d*2.44,d>0?0:PI,1,3.1)
}
// Magnetic attraction can intercept a shot without a shield to lodge it in.
const shield=d=>FO.flags.coherence?FO.bodyOf(d).guard:d.shotCatch;
FO.on('arrow-stop',(p,u)=>{
  if(W.mode!=='running'||p.splash||p.x<0||p.y<0||p.x>FO.W||p.y>FO.H)return;
  const pic=arrowTile(p.src?.team),s=rand(p.ox*.6+p.y*2+W.time);
  const d=p.vx>0?1:-1;
  if(u){
    if(!u.alive||u.under||u.unseen||u.noCatch>W.time||!shield(u.def)||
       u.ts.clangT==null||W.time-u.ts.clangT>.121)return;
    let a=guards.get(u);
    if(!a){a=[];guards.set(u,a)}
    if(a.length===2){
      const old=a.shift();
      if(W.time-old.at<5)release(u,old)
    }
    a.push({pic,at:W.time,seed:s,hot:p.flame||p.el==='fire',angle:-min(.96,abs(p.vy)/(abs(p.vx)+140))-.22*s});
    return
  }
  // A spent shaft skips off a hard surface. A falling one stands up
  // with its coloured fletching visible until trampled into the floor.
  const pin=p.pinpoint||abs(p.vy)>abs(p.vx);
  toss(pic,p.x,p.y,2,pin?d*2:d*10,p.vy*.012,pin?0:3,pin?.06:.17,pin?0:d*1.1,
    (d>0?PI:0)+(pin?.95:.09)*d,.91,3.8+s*3)
});
function attached(c,u,s,anchor,z){
  if(!anchor||!shield(u.def))return;
  const x=anchor.x*z,y=anchor.y*z;
  if(u.hp<u.maxHp*.6){
    // A pale edge and the dark split right below it. The scratch follows
    // the actual shield, even as it tilts in the bracing pose.
    const count=u.hp<u.maxHp*.24?2:1;
    for(let i=0;i<count;i++){
      const X=x+z*(i?1:-4),Y=y+z*(i?2:-3);
      rect(c,X,Y,3*z,z,I.k);rect(c,X+z*2,Y-z,2*z,z,I.f);rect(c,X,Y-z,z*2,1,I.y)
    }
  }
  const a=guards.get(u);
  if(!a)return;
  for(let i=0;i<a.length;i++){
    const pin=a[i],t=W.time-pin.at;
    if(t<0||t>=5)continue;
    const Y=y+(i?2.5:-2.4)*z;
    const wobble=fine.vfx.reduced?0:.43*sin(65*t)*exp(-13*t);
    c.save();c.translate(x+z*2,Y);
    c.globalAlpha*=min(1,(5-t)*3);
    c.rotate(pin.angle+wobble);c.drawImage(pin.pic(),0,-2,15,5);
    if(pin.hot&&t<.65)fine.fire.flame(c,2,0,10*(1-t/.65),t,pin.seed);
    c.restore()
  }
}
FO.on('skid',(u,speed)=>{
  if(speed<150)return;
  const pins=guards.get(u);
  if(pins?.length){
    for(const a of pins)if(W.time-a.at<5)release(u,a);
    guards.delete(u)
  }
});
FO.on('death',(u,src,o)=>{
  if(o?.quiet||u.under||u.carried||W.mode!=='running')return;
  const d=u.def,r=d.r,family=d.tree?.base||d.id;
  const body=FO.flags.coherence&&FO.bodyOf(d);
  const pic=FO.hasStatus(u,'frozen')||(body?body.material==='ice':d.element==='cold')?art.glaze:
    shield(d)?art.shield:family==='knight'?art.helm:family==='archer'?art.bow:
    family==='wizard'?art.staff:family==='skeleton'?art.bone:
    body?.material==='stone'?art.stone:(body?body.material==='metal':d.metal)?art.plate:null;
  if(!pic)return;
  const a=rand(u.id+W.time),b=rand(u.id*3.37);
  const dir=Math.sign(u.kx||u.x-src?.x||-u.face);
  const force=clamp(hypot(u.kx,u.ky)/280);
  const s=min(1.7,r/12),glass=pic===art.glaze;
  const Y=u.y+r*.78,L=(u.z||0)+r*(pic===art.helm?1.71:.92);
  toss(pic,u.x,Y,L,dir*(11+24*a+21*force),b*36-18,r*(.7+1.6*force+.66*b),
    .39+b*.19,dir*(3.6+4.2*a),.2-a*.6,s,glass?1.72:6+a*3);
  if(glass)toss(pic,u.x,Y,L*.6,-dir*(7+17*b),10*a,13,.32,b*5,3,.84,1.5)
});

// An impact scuffs the material under it. Loose objects already at rest
// nearby can be kicked up again, but a single stampede cannot juggle one.
function strike(x,y,r,force,look){
  if(W.mode!=='running')return;
  const m=fine.contact.material(x,y);
  if(wet(m)||m==='lava'||m==='pit')return;
  const seed=rand(x+y*3+W.time),deck=m==='deck';
  const P=deck?wood:m==='ice'||W.ground?.scene===2?fine.action.palette.frost:fine.action.palette.earth;
  if(scars.length>=60)scars.shift();
  scars.push({x,y,m,P,seed,deck,at:W.time,r,look});
  if(fine.vfx.reduced)return;
  let count=3;
  for(const p of pieces){
    if(!count)break;
    if(p.sink||p.lifted||W.time-p.at<p.dur*1.35||W.time-p.at>=p.life)continue;
    const dx=p.x+p.dx-x,dy=p.y+p.dy-y,d=hypot(dx,dy)||1;
    if(d>r*1.5)continue;
    p.life-=W.time-p.at;p.life=max(p.life,.9);p.at=W.time;p.lifted=true;
    p.x+=p.dx;p.y+=p.dy;p.lift=0;p.height=8+force*10;
    p.angle+=p.spin;p.spin*=.52;p.dur=.28;
    p.dx=dx/d*r*.51;p.dy=dy/d*r*.37;
    p.m=fine.contact.material(p.x+p.dx,p.y+p.dy);p.sink=wet(p.m);
    if(p.sink)p.life=p.dur+.44;
    count--
  }
  const n=fine.vfx.load>.73?2:deck?5:3;
  for(let i=0;i<n;i++){
    const angle=seed*PI+i*2.4,d=r*(.35+rand(i+seed));
    const pic=deck?art.splinter:look==='ice'||m==='ice'?art.glaze:art.stone;
    toss(pic,x,y,1,cos(angle)*d,sin(angle)*d*.6,(9+17*force)*(.7+rand(angle)*.62),
      .29+.17*rand(i+angle),cos(angle)*5,angle,.51+.72*seed,1.5+rand(d)*2.5)
  }
}
FO.on('boom',(x,y,r,look)=>{
  if(r>=36&&(look==='fire'||look==='dirt'||look==='ice'))strike(x,y,min(55,r*.66),1,look)
});
fine.action.onStrike((u,charged,d,t)=>{
  if(!t||!charged&&(!d.attack.splash||d.r<20))return;
  const x=t.x,y=t.y+t.def.r*.69;
  if(charged&&fine.contact.material(x,y)!=='deck')return;
  strike(x,y,charged?17:min(d.r*1.36,42),charged?.52:.93,'dirt')
});
function scar(c,o,t){
  const {x,y,r,P,deck,seed}=o,a=t-o.at;
  if(fine.contact.material(x,y)!==o.m)return;
  const alpha=min(1,(11-a)*.5)*(.6-.23*fine.vfx.load);
  const size=r*min(1,.4+a*6);
  c.globalAlpha=alpha;
  for(let j=-3;j<=3;j++){
    const width=size*(.83-.13*abs(j)),h=size*.12;
    rect(c,x-width+rand(seed+j)*5,y+j*h,width*1.9,h+1,P[0])
  }
  if(deck){
    for(let j=0;j<5;j++){
      const X=x+(j-2)*size*.25,L=size*(.21+.39*rand(j+seed));
      rect(c,X,y-L,3,L*2,wood[0]);rect(c,X+1,y-L,1,L*1.3,wood[3]);
      rect(c,X+2,y-L*.63,2,L*.47,wood[2])
    }
  }else{
    for(let j=0;j<10;j++){
      const X=x+cos(j*2.4+seed)*size*.77,Y=y+sin(j*2.4+seed)*size*.41;
      rect(c,X,Y,3+j%4,2,P[j%2+1])
    }
  }
  if(o.look==='fire'&&a<2.1){
    c.globalAlpha=min(1,(2.1-a)*1.6)*.8;
    for(let j=0;j<6;j++){
      const X=x+cos(j+seed)*size*.58,Y=y+sin(j*2.6+seed)*size*.31;
      rect(c,X,Y,4,2,j%2?'#ec5531':'#ffba39')
    }
  }
}
function draw(c,p){
  const img=p.pic(),w=round(img.width*p.size),h=round(img.height*p.size);
  c.save();c.globalAlpha=p.opacity;c.translate(round(p.X),round(p.Y-p.z));
  c.rotate(p.rot);c.scale(1,p.squeeze);
  c.drawImage(img,-round(w*.5),-round(h*.5),w,h);c.restore()
}
function ground(c,now,visible){
  const t=time(now);
  c.save();c.imageSmoothingEnabled=false;
  let n=0;
  for(const o of scars){
    const a=t-o.at;if(a<0||a>=11)continue;
    if(visible(o.x,o.y,o.r*2))scar(c,o,t);
    scars[n++]=o
  }
  scars.length=n;fly.length=0;n=0;
  for(const p of pieces){
    const age=t-p.at;if(age<0||age>=p.life)continue;
    pieces[n++]=p;
    if(!visible(p.x,p.y,p.lift+abs(p.dx)+95))continue;
    const q=p.skip?1.4:age/p.dur,k=min(q,1);
    const bounce=p.sink?0:clamp((q-1)/.35),rise=4*bounce*(1-bounce);
    const drift=p.sink?1:.85+.15*bounce*(2-bounce);
    const h=(1-k)*p.lift+4*k*(1-k)*p.height+.18*p.height*rise;
    const X=p.x+p.dx*k*drift,Y=p.y+p.dy*k*drift;
    const settle=p.sink?1:clamp((q-1)/.4);
    p.X=X;p.Y=Y;p.z=h;p.rot=p.angle+p.spin*(k*.8+settle*.2);
    p.squeeze=1-.49*settle;
    const f=min(1,(p.life-age)*1.4);
    p.opacity=(1-settle*.4)*f;
    if(p.sink&&q>=1){
      if(!p.skip){
        const wave=clamp((age-p.dur)/.44);
        c.globalAlpha=1-wave;
        for(let i=0;i<10;i++){
          const angle=2*PI*i/10;
          rect(c,X+cos(angle)*(2+wave*14),Y+sin(angle)*(1+wave*6),3,1.5,'#b5fdff')
        }
        if(wave<.54){
          const yy=Y-sin(wave*PI/.54)*10;
          rect(c,X-wave*11,yy,2,4,I.c);rect(c,X+wave*9,yy+3,3,3,I.w)
        }
      }
      continue
    }
    c.globalAlpha=.41*f;
    rect(c,X-4*p.size,Y,8*p.size,2,I.k);
    if(h>3)fly.push(p);else draw(c,p)
  }
  pieces.length=n;c.restore()
}
function air(c){
  if(!fly.length)return;
  c.save();c.imageSmoothingEnabled=false;
  for(const p of fly)draw(c,p);
  c.restore()
}
fine.debris={attached,ground,air};
})(window.FO);
