// Footfalls, reflections and displaced material. Nothing in these lists is
// simulation state. Positions stay where a foot planted, even after a shove.
(function(FO){
'use strict';
const fine=FO.fine;
if(!fine)return;
const W=FO.world,T=FO.TILE,{sin,cos,PI,min,max,abs,floor,round,hypot}=Math;
const still=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const clamp=q=>min(1,max(0,q));
const fraction=x=>x-floor(x);
const seed=x=>fraction(sin(59.3*x+32.1)*29173.2);
const tide=['#15324f','#2b83a5','#79d8df','#d5ffff'];
const peat=['#354831','#5b8236','#9fbd54','#dde991'];
const dust=['#433045','#816159','#bb8663','#f3d99b'];
const soil=['#412937','#5e3c35','#8a6143','#b68a60'];
const flake=['#4f718d','#8fb0c9','#c6e4ee','#fffdf7'];
const frost=['#325a84','#4991b1','#91deed','#fbffff'];
const plank=['#362337','#775043','#ba8050','#ffcf7c'];
const leaf=['#18393a','#326746','#85a452','#c5ca71'];
const slate=['#26243a','#4d5362','#8493a2','#c3cbcc'];
const plate=['#293650','#4a6691','#99bcd0','#e3effc'];
const palettes={water:tide,bog:peat,grass:leaf,trees:leaf,snow:flake,ice:frost,deck:plank,floor:plank,
  mud:soil,pit:soil,rock:slate,paving:slate,cliff:slate,metal:plate};
// Bare tiles inherit their map. Frost should leave impressions even
// between snow banks, and a midnight charge kicks up cool grey grit.
const ash=['#152236','#354356','#657489','#9ca9af'];
function palette(m){
  if(palettes[m])return palettes[m];
  const scene=W.ground?.scene;
  if(!m&&scene===2)return flake;
  if(!m&&scene===1)return peat;
  return scene>=3?ash:dust
}
const isPool=m=>m==='water'||m==='bog';
const index=(x,y)=>x<0||y<0||x>=FO.W||y>=FO.H?-1:floor(x/T)+floor(y/T)*W.TC;
const tile=(x,y)=>FO.terrain[W.tiles[index(x,y)]]?.id;
const decks=new Map();
let version=-1;
function material(x,y){
  const k=index(x,y),kind=FO.terrain[W.tiles[k]]?.id;
  if(kind!=='road')return kind;
  if(version!==W.tileVersion){decks.clear();version=W.tileVersion}
  if(!decks.has(k))decks.set(k,fine.terrain?.deck?.(floor(x/T),floor(y/T)));
  const d=decks.get(k);
  return d?d.stone?'paving':'deck':'road'
}
function pixel(c,x,y,w,h,col){
  c.fillStyle=col;c.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)))
}
function clock(now){
  if(W.mode!=='over')return W.time;
  if(end==null)end=now;
  return W.time+max(0,now-end)
}

const marks=[],cells=new Map();
let tracks,locks,end,last;
function reset(){
  tracks=new WeakMap();locks=new WeakMap();last=end=undefined;marks.length=0;cells.clear();decks.clear()
}
reset();
FO.on('reset',reset);FO.on('start',reset);FO.on('field',reset);
function mark(x,y,m,dx,dy,r,force,mode,id){
  // Suppress coincident marks at the same spot. An entry or a landing
  // always takes precedence over a quiet step.
  const hard=mode==='land'||mode==='enter'||mode==='exit'||mode==='hit';
  const k=round(x/16)+round(y/13)*4096;
  const t=W.time;
  if(t-(cells.get(k)??-1)<(hard?.045:.14)){
    if(!hard&&mode!=='plant')return;
    const old=cells.get(k);
    for(let i=marks.length-1;i>=0&&marks[i].t>=old;i--){
      const other=marks[i];
      if(other.cell!==k)continue;
      if(other.hard&&mode!=='land')return;
      marks.splice(i,1);break
    }
  }
  if(cells.size>1024)cells.clear();
  cells.set(k,t);
  const P=palette(m);
  const life=isPool(m)?hard?.94:.68:m==='grass'?1.25:P===flake||P===soil?2.6:
    m==='ice'?.95:m==='deck'?.41:.52;
  if(marks.length>=144)marks.shift();
  marks.push({x,y,m,dx,dy,r,force,mode,hard,t,life,P,key:id*13+t*37,cell:k});
  // The end of a loaded board taps the water along the posts.
  if(m==='deck'&&force>.88){
    const across=decks.get(index(x,y))?.across;
    for(let side=-1;side<=1;side+=2){
      const X=across?x:floor(x/T)*T+T/2+T*side;
      const Y=across?floor(y/T)*T+T/2+T*side:y;
      if(tile(X,Y)==='water')mark(X,Y,'water',across?0:-side,across?-side:0,8,.48,'wake',id)
    }
  }
}
function forceAt(u,m,dx,dy,force,mode){
  if(!(hypot(dx,dy)>0)){dx=u.face||1;dy=0}
  const r=u.def.r,d=hypot(dx,dy);
  const y=u.y+(u.swimming?.16:.73)*r;
  mark(u.x,material(u.x,y)===m?y:u.y,m,dx/d,dy/d,r,force,mode,u.id)
}
// Thrown fighters land even if the camera missed the ascent. Combat owns
// the blow itself. The contact layer displaces the surface under the feet.
FO.on('land',(u,t)=>{
  if(still?.matches||fine.vfx?.reduced||W.mode!=='running')return;
  forceAt(u,material(u.x,u.y),t.x1-t.x0,t.y1-t.y0,t.soft?.8:1.5,'land');
  tracks.delete(u)
});
// A second rank can move without taking damage. Its material response
// starts at the impulse and the furrow follows the actual slide.
FO.on('skid',(u,speed)=>{
  if(still?.matches||fine.vfx?.reduced||W.mode!=='running'||speed<95||!u.buckle)return;
  const m=material(u.x,u.y);
  if(m!=='lava'&&m!=='oil')forceAt(u,m,u.buckle.x,u.buckle.y,min(1.4,.53+speed/310),'hit')
});
FO.on('hit',(u,amount,src,o)=>{
  if(still?.matches||fine.vfx?.reduced||W.mode!=='running'||amount<35||u.def.flying||u.under||u.carried||u.z>1)return;
  const m=material(u.x,u.y);
  const element=FO.flags.coherence?o?.el:u.lastEl;
  if(m==='deck'||isPool(m)||(!element&&m!=='lava'&&m!=='oil')){
    const directed=FO.flags.coherence&&(o?.nx||o?.ny);
    const dx=directed?o.nx||0:src?u.x-src.x:u.kx,dy=directed?o.ny||0:src?u.y-src.y:u.ky;
    forceAt(u,m,dx,dy,min(1.5,.85+amount*.005),'hit')
  }
});

// A gap has no footprint. Save the actual replacement's plant, including
// a lock reached between draws, where the last step finished.
function settle(u,at){
  if(!u?.alive||u.z||u.def.flying||u.under||u.carried||u.buckle)return;
  const m=material(u.x,u.y),line=FO.ranks?.state(u);
  if(m!=='lava'&&m!=='oil'){
    const moving=hypot(u.vx,u.vy)>8;
    forceAt(u,m,moving?u.vx:line?.ax,moving?u.vy:line?.ay,.98,'plant')
  }
  locks.set(u,at)
}
FO.on('rank',({kind,u,other,at})=>{
  if(!FO.flags.ranks||still?.matches||fine.vfx?.reduced||kind!=='filled'&&kind!=='rally')return;
  settle(u,at);
  if(other&&other!==u)settle(other,at+.034)
});

// The shield has just turned into place. Sweep one narrow reflection
// over its painted face, in the same coordinates as the lodged arrows.
function lock(c,u,s,anchor,z){
  if(!anchor||!FO.flags.ranks||!s.active||still?.matches||fine.vfx?.reduced)return;
  const at=locks.get(u);
  if(at==null)return;
  const t=(W.time-at)/.23;
  if(t<0||t>=1)return;
  const a=c.globalAlpha,n=u.def.shotCatch?6:4;
  c.globalAlpha*=.82*sin(PI*t);
  for(let j=-3;j<=3;j++){
    const i=round((2*t-1)*(n+2)-j*.5);
    if(abs(i)+abs(j)*.48>=n)continue;
    pixel(c,(anchor.x+i)*z,(anchor.y+j-1)*z,z*1.6,z+1,plate[3]);
    if(j<1)pixel(c,(anchor.x+i-1)*z,(anchor.y+j-1)*z,z,z+1,plate[2])
  }
  c.globalAlpha=a
}

// A planted foot leaves a furrow only while the impulse is actually
// carrying it along. Join short stretches of the observed path so the
// marks turn with a glancing push and stop at a wall or a change of tile.
function drag(u,prev,m,vx,vy,dx,dy,speed){
  const r=u.def.r,x=u.x,y=u.y+r*.78,t=W.time;
  if(material(x,y)!==m||material(x-vx,y-vy)!==m)return;
  let e=prev.drag;
  if(!e||e.m!==m||e.length>=16||t-e.t>.14||dx*e.dx+dy*e.dy<.91||
     abs(x-vx-e.x)+abs(y-vy-e.y)>.1){
    const P=palette(m);
    const life=P===soil||P===flake?1.74:P===plank?.67:.98;
    e=prev.drag={x0:x-vx,y0:y-vy,m,P,r,t,life,mode:'drag',key:u.id*31+t*13,
      force:.6+.7*clamp(speed/240)};
    if(marks.length>=144)marks.shift();
    marks.push(e)
  }
  e.x=x;e.y=y;e.dx=dx;e.dy=dy;e.length=hypot(x-e.x0,y-e.y0)
}

function step(u,t,view){
  const {x,y,def:d}=u;
  const s=fine.foot(u),m=material(x,y),r=d.r;
  let prev=tracks.get(u);
  if(!prev){
    tracks.set(u,{x,y,m,s,t,z:u.z||0,wake:t,travel:0});return
  }
  const vx=x-prev.x,vy=y-prev.y,dist=hypot(vx,vy),dt=t-prev.t;
  const before=prev.m,foot=s!==prev.s,landed=prev.z>1&&!(u.z>1);
  prev.t=t;prev.s=s;prev.z=u.z||0;prev.x=x;prev.y=y;prev.m=m;
  if(u.z>1||dt<=0||dt>.35||dist>max(58,dt*710))return;
  const dx=dist?vx/dist:u.face,dy=dist?vy/dist:0;
  if(landed){
    forceAt(u,m,dx,dy,1,'land');return
  }
  if(dist<dt*5)return;
  const family=d.tree?.base||d.id;
  const gait=FO.flags.coherence&&FO.bodyOf(d).foot;
  const hoof=gait?gait==='hoof':family==='boar'||family==='rhino'||family==='minotaur'||d.id==='lancer';
  const speed=dist/dt,shoved=FO.flags.buckle&&u.buckle&&speed>14&&u.buckle.x*dx+u.buckle.y*dy>18;
  const heavy=hoof||shoved||FO.isCharging(u)||(gait?gait==='stomp':r>=20);
  const line=FO.flags.ranks&&u.moving&&!u.stunned&&!u.buckle&&FO.ranks?.state(u);
  const march=line?.mode==='advance'&&fine.rankWalk(u);
  const sameBeat=march&&line.beat===prev.beat;
  prev.beat=march?line.beat:null;
  const shift=line&&(line.mode==='fill'||line.mode==='cover'||line.mode==='return');
  const force=min(1.25,(heavy?.91:march?.7:shift?.79:.48)+clamp((speed-50)/180)*.38);
  if(isPool(m)||isPool(before)){
    const exit=!isPool(m),entry=m!==before;
    prev.travel+=dist;
    if(entry||(march?foot&&sameBeat:prev.travel>=max(7,r*.84)||t-prev.wake>.32&&prev.travel>4)){
      prev.travel=0;prev.wake=t;
      const X=exit?x-vx:x,Y=exit?y-vy:y,A=exit?before:m;
      const feet=Y+r*(u.swimming?.16:.7);
      mark(X,tile(X,feet)===A?feet:Y,A,dx,dy,r,entry?force+.55:force,exit?'exit':entry?'enter':'wake',u.id)
    }
    return
  }
  if(shoved&&before===m&&m!=='lava'&&m!=='oil'){
    drag(u,prev,m,vx,vy,dx,dy,speed);return
  }
  if(gait==='none'&&!d.roll)return;
  const glide=m==='ice'||m==='snow'&&(family==='snowman'||d.roll)||u.slipT>0;
  // A short shuffle may finish before a full walking cycle. Wait for
  // displacement so a stationary fighter holding a shoulder stays still.
  if(march&&!sameBeat)return;
  if(shift&&!glide){
    if(prev.since!==line.since){prev.since=line.since;prev.distance=0;prev.scuff=null}
    prev.distance+=dist;
    const stride=prev.scuff==null?3:foot?r*.65:r;
    if(prev.distance<stride||prev.scuff!=null&&t-prev.scuff<.15)return;
    prev.scuff=t;prev.distance=0
  }else if(glide){
    prev.travel+=dist;
    if(prev.travel<max(10,r*.85))return;
    prev.travel=0
  }else if(!foot||!u.moving||u.stunned)return;
  if(r*view<3&&!heavy)return;
  const special=glide||(!m&&W.ground?.scene===2)||m==='grass'||m==='snow'||m==='mud'||m==='deck';
  if(!special&&!heavy&&!shift&&!march&&speed<=106)return;
  if(m==='deck'&&!heavy&&!march&&!shift&&speed<71&&s%2)return;
  if(m==='lava'||m==='oil')return;
  const side=(s%2?1:-1)*r*.24;
  const X=x-r*dx*.42-side*dy,Y=y+r*.76-r*dy*.42+side*dx;
  const mode=glide?'skid':shift?'shuffle':march?'march':hoof?'hoof':'step';
  if(material(X,Y)===m)mark(X,Y,m,dx,dy,r,force,mode,u.id);
  else mark(x,y,m,dx,dy,r,force,mode,u.id)
}

// Project the visible part of a pose below its waterline. All strips
// follow the moving surface used for lamp light. The top and bottom of a
// channel are inset to leave the piles and hanging ropes dry.
function mirror(c,cv,w,h,x,y,face,left,top,z,clipY,t){
  const a=round(left*z),b=round(top*z*.68),width=round(w*z);
  const pitch=max(2,round(h*z*.68/11)),height=round(h*z*.68);
  const x1=x+(face>0?a:-a-width)-6,x2=x1+width+12,y2=y-b;
  const water=FO.terrainById.water.index,road=FO.terrainById.road.index;
  const TC=W.TC,tiles=W.tiles;
  let wet=false;
  c.beginPath();
  for(let j=max(0,floor(clipY/T));j<min(W.TR,Math.ceil(y2/T));j++){
    for(let i=max(0,floor(x1/T));i<min(TC,Math.ceil(x2/T));i++){
      const k=j*TC+i;
      if(tiles[k]!==water)continue;
      const v=max(j*T+(tiles[k-TC]===road?12:0),clipY);
      const H=(j+1)*T-(tiles[k+TC]===road?10:0)-v;
      if(H<=0||y2<=v)continue;
      c.rect(i*T,v,T,H);wet=true
    }
  }
  if(!wet)return false;
  c.save();c.clip();c.translate(round(x),round(y));c.scale(face,-1);
  const storm=W.ground?.storm,swell=fine.terrain.swell;
  for(let v=0;v<height;v+=pitch){
    const q=v/height,d=min(pitch,height-v);
    const wave=swell(x,y2-v,t);
    const shift=round((1.23+2.75*(1-q))*wave*(storm?1.38:1));
    c.globalAlpha=(.19+q*.24)*(.87+.29*wave);
    const start=round(h*q),end=round(h*(v+d)/height);
    if(end>start)c.drawImage(cv,0,start,w,end-start,a+shift,b+v,width,max(1,d-(wave<-.3?1:0)))
  }
  c.restore();return true
}
function reflect(c,u,time,t){
  const {x,y,def:d}=u,r=d.r,Y=y+r*(u.swimming?.2:.81);
  const fly=d.flying&&d.tree?.base!=='babydragon'&&d.id!=='dragon';
  const lift=(u.z||0)+(fly?r*.45+4-sin(time*3+u.id)*2.5:0);
  const base=Y+2+.68*(lift-(u.swimming?r*.59:0));
  const end=base+r*1.28;
  if(tile(x,Y)!=='water'&&tile(x,base+r*.71)!=='water'&&tile(x-r*.77,end)!=='water'&&tile(x+r*.77,end)!=='water')return false;
  if(!fine.has(d))return false;
  const p=fine.pose(u,time);
  return mirror(c,p.cv,p.w,p.h,x,base,u.face,p.left,p.top,r*2.3/p.master*(u.size||1),Y,t)
}
let rotated;
function propMirror(c,p,time,t){
  const {x,y,def:d}=p,Y=y+d.r*.77;
  if(tile(x,Y)!=='water'&&tile(x,Y+d.r)!=='water')return false;
  let cv=fine.prop(d,p.spent);
  if(!cv)return false;
  if(p.rot){
    if(!rotated){
      const b=document.createElement('canvas');b.width=b.height=cv.width;
      rotated=b.getContext('2d');rotated.imageSmoothingEnabled=false
    }
    rotated.clearRect(0,0,cv.width,cv.width);
    rotated.save();rotated.translate(cv.width/2,cv.width/2);rotated.rotate(p.rot);
    rotated.drawImage(cv,-cv.width/2,-cv.width/2);rotated.restore();cv=rotated.canvas
  }
  const s=d.r*d.artScale*(p.fuse!=null?1.1+sin(time*60)*.08:1);
  return mirror(c,cv,cv.width,cv.height,x,Y+.68*(Y-y),1,-cv.width/2,-cv.height/2,s/cv.width,Y,t)
}

// Horizontal foam breaks make the rings feel low against the water.
// Restrict the wake to the trailing side of a moving unit.
const arcs=Array.from({length:24},(_,i)=>[cos(i*PI/12),sin(i*PI/12)]);
function wake(c,e,q,detail){
  const {x,y,dx,dy,m,P,r,force,hard}=e;
  const spread=q*(2-q),radius=min(40,5+r*.64+(hard?25:15)*force*spread);
  const shift=hard?0:spread*7;
  const a=(1-q)*min(.9,.37+force*.34);
  const spacing=detail&&(hard||q<.45)?1:2;
  for(let i=0;i<arcs.length;i+=spacing){
    const [u,v]=arcs[i];
    if(!hard&&u*dx+v*dy>.46||hard&&(i+floor(e.key))%8===0)continue;
    const X=x+u*radius-dx*shift,Y=y+v*radius*.45-dy*shift;
    if(tile(X,Y)!==m)continue;
    const w=2+abs(v)*min(6,radius*.2);
    c.globalAlpha=a;
    pixel(c,X-w/2,Y,w,2,i%4?P[2]:P[3]);
    if(detail&&hard&&i%3===0){
      c.globalAlpha=a*.52;
      pixel(c,X-u*5-1,Y-v*4,w*.73,1,P[3])
    }
  }
}

// Successive planks catch a sliver of light as the weight travels through
// the deck. The board closest to the boot dips first, then rebounds.
function flex(c,e,q){
  const {x,y,force}=e,across=decks.get(index(x,y))?.across;
  if(across==null)return;
  const a=across?x:y,b=across?y:x,n=force>.83?2:1;
  const base=floor(a/10)*10;
  for(let i=-n;i<=n;i++){
    const t=q-abs(i)*.092;
    if(t<0)continue;
    const u=base+i*10;
    const h=max(7,min(24,e.r*.55+force*8));
    const pulse=sin(t*PI*2.4)*(1-t)**2;
    const start=floor((b-h)/T),end=floor((b+h)/T);
    for(let j=start;j<=end;j++){
      const v=max(b-h,j*T),l=min(b+h,j*T+T)-v;
      if(l<2)continue;
      const X=across?u+4:v,Y=across?v:u+4;
      if(material(X,Y)!=='deck'||decks.get(index(X,Y))?.across!==across)continue;
      c.globalAlpha=clamp(abs(pulse)*force*(.8-abs(i)*.19));
      const side=pulse>0?0:6;
      if(across){
        pixel(c,u,v,8,l,'#231a33b8');
        pixel(c,u+side,v,2,l,plank[3]);
        pixel(c,u+2,v+1,5,2,plank[2])
      }else{
        pixel(c,v,u,l,8,'#231a33b8');
        pixel(c,v,u+side,l,2,plank[3]);
        pixel(c,v+1,u+2,2,5,plank[2])
      }
    }
  }
}

function track(c,e,q){
  const {x,y,r,dx,dy,m,P,mode,force}=e,w=min(8,2+r*.18);
  c.globalAlpha=clamp((1-q)*1.8)*.73;
  if(mode==='drag'){
    const n=max(1,min(18,round(e.length/3))),spread=min(5,r*.22);
    const grit=P===slate||P===plate||P===frost||P===plank;
    for(let i=0;i<n;i++){
      const t=min(1,(i+.5)*3/e.length),X=e.x0+t*(x-e.x0),Y=e.y0+t*(y-e.y0);
      if(material(X,Y)!==m)continue;
      // The loaded heel cuts deeper. Break up the lighter track and let
      // the edge crumble rather than drawing two straight rails.
      const k=seed(i+e.key),w=2+round(k*2);
      for(let side=-1;side<=1;side+=2){
        if(side<0&&k<.38)continue;
        const a=X+dy*side*spread-w*.5,b=Y-dx*side*spread+k*1.5,h=grit?1:side<0?2:w;
        pixel(c,a,b,w,h,P[side>0?0:1]);
        if(k>.32)pixel(c,a,b+h,w,grit?2:1,P[3]);
        if(!grit&&k>.74)pixel(c,a-2,b+h+2,2,2,P[1])
      }
    }
    if(m==='deck'&&q<.46)flex(c,e,q/.46)
  }else if(mode==='skid'){
    for(let i=0;i<5;i++){
      const X=x-i*dx*3,Y=y-i*dy*3;
      if(tile(X,Y)!==m)break;
      pixel(c,X-1,Y,3,2,P[1]);pixel(c,X-1,Y+2,3,1,P[3]);
      if(m==='ice')pixel(c,X-1+dy*5,Y-dx*5,3,1,P[3])
    }
  }else if(mode==='shuffle'&&m!=='deck'){
    // A few broken ridges on the trailing side of a sideways step.
    for(let i=0;i<4;i++){
      const X=x-dx*i*3,Y=y-dy*i*2.4;
      if(material(X,Y)!==m)break;
      pixel(c,X-2,Y,4,2,P[0]);pixel(c,X-1,Y+2,i%2?3:2,1,P[2])
    }
  }else if(P===flake||P===soil){
    if(mode==='hoof'){
      pixel(c,x-w,y-1,w,3,P[1]);pixel(c,x+1,y-2,w,3,P[1]);
      pixel(c,x-w,y+2,w*2,1,P[3])
    }else{
      pixel(c,x-w*.6,y-1,w*1.2,3,P[1]);
      pixel(c,x-w*.5+dx*3,y+dy*3,w,2,P[1]);
      pixel(c,x-w*.5,y+2,w,1,P[3])
    }
  }else if(m==='grass'){
    pixel(c,x-w*1.5,y-2,w*3,4,leaf[0])
  }else if(m==='deck')flex(c,e,q);
  else if(P===dust||P===soil||P===leaf||P===ash||P===peat){
    c.globalAlpha=(1-q)*.6;
    pixel(c,x-w,y,w*1.45,2,P[0]);
    if(force>.8&&q<.72&&mode!=='plant'&&mode!=='march'){
      const X=x-dx*q*12,Y=y-5*q-dy*q*12;
      c.globalAlpha=(.72-q)*.62;
      pixel(c,X-w,Y-3,w*2,4,P[1]);pixel(c,X-w*.5,Y-5,w*1.5,4,P[2]);
      pixel(c,X,Y-6,w*.7,2,P[3])
    }
  }
}

// A line's heels lift a set of small, low puffs on the same frame. The
// foot closing a hole throws grit both ways as it takes the load.
const soleLife={plant:.34,shuffle:.24,march:.22};
function boots(c,e,age){
  const {x,y,P,r,dx,dy,key,mode}=e;
  const plant=mode==='plant',shuffle=mode==='shuffle';
  const t=age/soleLife[mode];
  const soft=P===dust||P===soil||P===flake||P===ash||P===peat;
  const k=t*(2-t),lift=4*t*(1-t),w=min(r,17)*(plant?.53:.41);
  for(let j=0;j<(plant?2:1);j++){
    const d=k*(shuffle?14:10);
    const X=x-d*dx+(plant?(j?1:-1)*(.74*r+7*k):0),Y=y-d*dy;
    if(material(X,Y)!==e.m)continue;
    c.globalAlpha=(plant?.91:.79)*(1-t*t);
    if(soft){
      const h=2+w*lift;
      pixel(c,X-w,Y-h*.5,2*w,h*.65,P[1]);
      pixel(c,X-w*.72,Y-h*.94,w*1.42,h*.67,P===dust?'#e6ad70':P[2]);
      pixel(c,X-w*.39,Y-h,w*.75,2,P===dust?'#ffe09c':P[3])
    }
    const a=seed(key+j),u=X+(a-.5)*17*k,v=Y-lift*(4+7*a);
    pixel(c,u,v,3,2,P[1]);pixel(c,u,v-1,2,2,P[3])
  }
}

// The canopy is composited after sprites. Show the returning tips here
// so the foot's trail reads through the higher stems at the front.
function flattened(c,e,q){
  const {x,y,dx,dy,r}=e;
  const w=min(10,r*.6),angle=clamp(1-q*q*1.8);
  c.globalAlpha=clamp((1-q)*1.65)*.58;
  pixel(c,x-w,y-3,w*2,5,leaf[0]);
  pixel(c,x-w*.77,y-5,w*1.5,8,leaf[0]);
  for(let i=-2;i<3;i++){
    const X=x+i*w*.34,Y=y-2+i%2;
    const u=dx*angle*4,v=dy*angle*3-4*(1-angle);
    pixel(c,X+u*.5,Y+v*.5,3,2,leaf[1]);
    pixel(c,X+u,Y+v,2,2,leaf[2])
  }
}

// A low bow wave and two fans of spray. The bright lip rises first,
// breaks apart, then leaves only the spreading rings on the ground.
function spray(c,e,age,detail){
  const {x,y,r,P,force,dx,dy,hard}=e;
  const t=age/(hard?.48:.31);
  if(t>=1)return;
  const u=4*t*(1-t),width=min(22,r*(hard?.72:.48));
  const push=e.mode==='wake'?-1:1;
  const X=x+push*dx*force*10*t,Y=y+push*dy*force*7*t;
  if(t<.61){
    const lift=(1-t/.61)*min(1,force);
    c.globalAlpha=lift*.95;
    pixel(c,X-width,Y,width*2,3,P[1]);pixel(c,X-width*.55,Y-1,width*1.1,2,P[2]);
    for(let i=-1;i<=1;i+=2){
      const a=X+i*width*(.62+.48*u),h=2+lift*force*(hard?8:3);
      pixel(c,a-2,Y-h*.5,5,h*.66,P[2]);
      pixel(c,a-1+i*2,Y-h,3,h*.65,P[3]);
      pixel(c,a-3+i*5,Y-h-1,3,2,P[3])
    }
  }
  const n=hard&&detail?10:hard?6:3;
  for(let i=0;i<n;i++){
    const k=seed(e.key+i),side=i%2?1:-1;
    const X0=X+side*(width*.61+force*(7+13*k)*t);
    const Y0=Y+width*(k-.52)*t-u*(hard?11:6)*(.42+1.17*k)*force;
    const size=k>.58?3:2;
    c.globalAlpha=clamp(1.9*(1-t))*(hard?.93:.7);
    pixel(c,X0,Y0,size,size+u*2,P[i%3?2:3]);
    if(hard&&detail&&i%2)pixel(c,X0,Y0-1,2,2,P[3])
  }
}
function scatter(c,e,age,detail){
  const {x,y,dx,dy,force,P,hard}=e;
  const t=age/(hard?.48:.31);
  if(t>=1)return;
  if(e.mode==='drag'){
    // Material piles up just ahead of the heel and spills to one side.
    // Hard surfaces shed small chips, not the cloud of loose ground.
    const side=seed(e.key)<.5?-1:1,along=min(16,e.r*.82)+t*7,across=(5+t*10)*side;
    const X=x+dx*along-dy*across,Y=y+dy*along*.69+dx*across*.56-9*t;
    if(P===dust||P===soil||P===flake||P===ash){
      const w=(6+6*t)*force;
      c.globalAlpha=(1-t)*.82;
      pixel(c,X-w,Y,w*2,w*.55,P[1]);
      pixel(c,X-.82*w,Y-w*.49,1.53*w,w*.76,P===dust?'#ecb879':P[2]);
      pixel(c,X-w*.67,Y-w*.67,w*.94,w*.48,P[3]);
      pixel(c,X-w*.25,Y-w*.83,w*.71,w*.33,P===dust?'#ffedb7':P[3])
    }
    c.globalAlpha=clamp(2*(1-t))*.91;
    for(let i=0;i<(detail?3:1);i++){
      const a=seed(e.key+i+7),px=X+(a-.5)*22*t,py=Y+(9-4*(1-t)*(11+14*a)*force)*t;
      pixel(c,px,py,3,3,P[0]);pixel(c,px,py-1,3,2,P[i?2:3])
    }
    return
  }
  const n=hard?(detail?7:4):force>.8?3:1;
  const length=hard?23:14;
  for(let i=0;i<n;i++){
    const a=seed(e.key+i),b=seed(e.key-i-13);
    const w=hard&&b>.42?4:2,v=4*t*(1-t);
    const X=x+((a*2-1)*length-dx*(hard?-7:8))*t;
    const Y=y+((b-.45)*length*.52-dy*6)*t-v*(.5+b)*force*(hard?12:7);
    c.globalAlpha=clamp(2*(1-t))*(hard?.87:.7);
    if(P===plank){
      pixel(c,X,Y,w+1,2,P[1]);pixel(c,X+sin(i+t*7)*2,Y-1,w,1,P[3])
    }else if(P===leaf){
      pixel(c,X,Y,w,2,P[1]);pixel(c,X+cos(t*9)*2,Y-1,w,2,P[2])
    }else{
      pixel(c,X,Y,w,w,P[1]);pixel(c,X,Y-1,w-1,2,P[b>.43?3:2])
    }
  }
}

// A low, broken fan rolls away from a planted body. Keep it below
// silhouettes. Shards and blades travel farther than the soft ridge.
function displace(c,e,age){
  const {P,x,y,r,dx,dy,force,key}=e;
  const t=age/.41,slip=1-(1-t)**3;
  const soft=P===dust||P===soil||P===flake||P===ash||P===peat;
  const land=e.mode==='land',reach=min(25,r)*.55+force*14;
  for(let i=0;i<6;i++){
    const a=seed(key+i),b=seed(key-i-7);
    const angle=(i+a)*(land?2*PI:PI)/6-(land?0:PI*.5);
    const sn=sin(angle),cs=cos(angle);
    const nx=dx*cs-dy*sn,ny=dy*cs+dx*sn;
    const d=r*.43+(1+b)*reach*.72*slip;
    const X=x+nx*d,Y=y+.62*ny*d;
    if(material(X,Y)!==e.m)continue;
    const w=(soft?6:3)+a*5*force;
    const h=max(1,(soft?5:2)*force*(1-t));
    c.globalAlpha=(1-t)*.59;
    pixel(c,X-w*.5,Y,w,2,P[0]);
    pixel(c,X-w*.44,Y-h,w*.88,h+1,P[2]);
    pixel(c,X-w*.29,Y-h-1,w*.61,2,P[3]);
    c.globalAlpha=clamp(2*(1-t))*.82;
    const rise=(7+6*a)*4*t*(1-t);
    pixel(c,X+nx*7*t,Y-rise,2+2*b,2,P[1]);
    pixel(c,X+nx*7*t,Y-rise-1,2,2,P[3])
  }
}

const any=()=>true;
function under(c,now,visible=any){
  if(still?.matches||fine.vfx?.reduced)return;
  const t=clock(now),z=FO.view?.cam?.z??1;
  // A frame advanced with the paused step control still has a new time.
  const moving=(W.mode==='running'||W.mode==='paused')&&last!==t;
  const detail=z>.62&&W.units.length<430;
  const tick=floor(now*16)/16;
  let mirrors=detail?26:8,props=8;
  c.save();c.imageSmoothingEnabled=false;
  for(const p of W.props){
    if(!props)break;
    if(visible(p.x,p.y,p.def.r*3)&&propMirror(c,p,now,tick))props--
  }
  for(const u of W.units){
    if(!u.alive||u.under||u.carried||u.unseen||u.def.grid)continue;
    if(!visible(u.x,u.y,u.def.r*3))continue;
    if(moving&&!u.def.flying)step(u,t,z);
    if(mirrors&&u.def.r*z>=6&&reflect(c,u,now,tick))mirrors--;
  }
  last=t;
  let kept=0;
  for(const e of marks){
    if(t>=e.t&&t-e.t<e.life&&material(e.x,e.y)===e.m)marks[kept++]=e
  }
  marks.length=kept;
  const load=fine.vfx?.load||0;
  let budget=(detail?116:63)*(1-.23*load),fans=round((detail?10:5)*(1-.55*load));
  for(let i=marks.length-1;i>=0&&budget>0;i--){
    const e=marks[i],q=(t-e.t)/e.life;
    if(!visible(e.x,e.y,52))continue;
    if(isPool(e.m)){wake(c,e,q,detail);budget-=3}
    else {
      if(fans>0&&e.hard&&e.m!=='deck'&&e.m!=='lava'&&e.m!=='oil'&&t-e.t<.41){
        displace(c,e,t-e.t);fans--
      }
      track(c,e,q);
      // Dust stays below nearby silhouettes, even in a tight column.
      if(t-e.t<soleLife[e.mode])boots(c,e,t-e.t);
      budget-=e.m==='deck'?2:1
    }
  }
  c.restore()
}
function over(c,now,visible=any){
  if(still?.matches||fine.vfx?.reduced||W.mode==='edit')return;
  const t=clock(now),z=FO.view?.cam?.z??1,detail=z>.62&&W.units.length<430;
  let budget=(detail?74:38)*(1-.4*(fine.vfx?.load||0)),bent=detail?22:10,slides=detail?16:8;
  c.save();
  for(let i=marks.length-1;i>=0&&(budget>0||bent>0||slides>0);i--){
    const e=marks[i],age=t-e.t;
    if(age<0||!visible(e.x,e.y,50))continue;
    if(e.m==='grass'&&bent>0){flattened(c,e,age/e.life);bent--}
    // The hoofbeats of a whole charging column must not crowd out
    // the defenders whose boots are sliding at its leading edge.
    if(e.mode==='drag'){
      if(slides>0&&e.length>=4&&age<.31){
        scatter(c,e,age,detail);slides--;budget-=3
      }
      continue
    }
    if(budget<=0||age>(e.hard?.48:.31))continue;
    if(isPool(e.m)){
      spray(c,e,age,detail);budget-=e.hard?10:3
    }else if(!soleLife[e.mode]&&(e.hard||e.force>.75||e.m==='grass'||e.m==='ice')){
      // Heavy combat impacts already supply their own chips and dust.
      if(e.mode==='hit')continue;
      scatter(c,e,age,detail);budget-=e.hard?7:3
    }
  }
  c.restore()
}
fine.contact={under,over,material,lock};
})(window.FO);
