// Persistent effects have no particle emitter. Paint the same frame at the
// same battle time, including while stepping, pausing or changing camera.
(function(FO){
'use strict';
const fine=FO.fine;
if(!fine)return;
const W=FO.world,I=fine.inks,P=fine.action.palette;
const {min,max,floor,round,sin,cos,abs,sqrt,hypot,PI}=Math,TAU=2*PI;
const clamp=x=>max(0,min(1,x)),fract=x=>x-floor(x);
const palette={...P,holy:P.gold,shock:P.arcane,toxic:P.venom,water:P.frost,wind:P.steel,
  dread:['#35204f','#803dda','#d89cff','#fff4ff'],blood:['#601637','#cb233d','#ff6541','#ffc485']};
const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const v=fine.vfx={tile,palette,reduced:!!media?.matches,load:0};
let px=1,clock=0;
const pools=new Set();
v.begin=function(view,now,scale){
  px=scale;clock=now;pools.clear();
  v.reduced=!!media?.matches;
  // Use the area on screen. A tight close-up of a large battle still deserves full detail.
  const area=min(1,view.vw*view.vh/(view.cam.z*view.cam.z*FO.W*FO.H));
  v.load=clamp(((W.fx.length+W.units.length*1.15)*sqrt(area)-125)/500)
};
function box(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)))
}
function spark(c,x,y,s,p){
  const k=max(1,round(s/3));
  box(c,x-k,y-s,k*2,2*s,p[0]);box(c,x-s,y-k,2*s,k*2,p[0]);
  box(c,x-k*.5,y-s,k,2*s-k,p[2]);box(c,x-s,y-k*.5,2*s-k,k,p[2]);
  box(c,x-k,y-k,2*k,2*k,p[3])
}
function pool(c,x,y,w,h,color,alpha){
  const a=c.globalAlpha;
  c.globalAlpha=a*alpha;c.globalCompositeOperation='lighter';
  c.drawImage(FO.glowSprite(color),x-w,y-h,w*2,h*2);
  c.globalCompositeOperation='source-over';c.globalAlpha=a
}
// Pixel tiles for the edges of larger effects, drawn once at native pitch.
function tile(pattern,colors=I){
  let bitmap;
  return ()=>bitmap||(bitmap=raster(pattern,colors))
}
function raster(pattern,colors){
  const rows=pattern.split('/'),cv=document.createElement('canvas');
  cv.width=max(...rows.map(s=>s.length));cv.height=rows.length;
  const g=cv.getContext('2d');
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
    const col=colors[rows[j][i]];
    if(col){g.fillStyle=col;g.fillRect(i,j,1,1)}
  }
  return cv
}
function stamp(c,image,x,y,s){
  const t=image();
  const w=round(t.width*s),h=round(t.height*s);
  c.drawImage(t,round(x-w*.5),round(y-h*.5),w,h)
}
const mine=tile('....nnn/..kkrrrkk/.kfssfffdk/kkdddddddkk/kjjkgggkjjk/.kkkkkkkkk');
const goo=tile('...ABBB.....BB/...BCDCBBBBCCCB/.BBDFDDCCCCDCB/BDCCCDDCDEDDCBB/BCCCCDDDDCCCBBB/.BBBBCBBBBBB/...BB');
const dirt=tile('....GGGG/..GGmmjjG/.GmjajjmHG/GHmmmHHHHG/.GGGGGGGG');
function hazards(c,visible){
  const trails=FO.kwTrails?.();if(!trails)return;
  for(const t of trails){
    const left=t.life-W.time+t.t;
    if(left<=0||t.gone||t.kind==='fire'||!visible(t.x,t.y,15))continue;
    const x=t.x,y=t.y,phase=fract((v.reduced?0:clock)*1.35+x*.07);
    if(t.kind==='glue'){
      c.globalAlpha=min(.8,left*2);stamp(c,goo,x,y,1.36);
      if(phase<.42)box(c,x-4+phase*9,y-phase*12,2,2,I.E)
    }else if(t.kind==='mine'){
      c.globalAlpha=min(1,left*3);stamp(c,mine,x,y,1.2);
      if(!v.reduced&&phase<.24)box(c,x-1,y-3,3,2,I.y)
    }
  }
  c.globalAlpha=1
}
// Short facets show the true edge of an aura. Overlapping sources have
// independent boundaries, but share the wash and ambient motes.
function aura(c,u,a){
  const {x,y}=u,R=a.R,p=palette[a.el],phase=clock*(v.reduced?0:1);
  const scale=max(28,R*.55),key=a.el+':'+round(x/scale)+':'+round(y/scale);
  const first=!pools.has(key);
  if(first){
    pools.add(key);
    pool(c,x,y,R*1.25,R*1.25,p[1],.125-.05*v.load)
  }
  const n=R>100?12:8,b=R*.027;
  for(let i=0;i<n;i++){
    const t=i*TAU/n,h=.5+.5*cos(t*2+phase*1.3+u.id);
    c.globalAlpha=(first?.48:.23)*(.44+.56*h);
    for(let j=-1;j<=1;j++){
      const angle=t+j*.033;
      box(c,x+cos(angle)*R-1,y+sin(angle)*R-1,2+abs(sin(t))*b,2+abs(cos(t))*b,p[j?1:2])
    }
  }
  if(first&&!v.reduced){
    const count=round((6+R*.05)*(1-.48*v.load));
    for(let i=0;i<count;i++){
      const t=fract(phase*(a.el==='water'?1.85:.58)+i*.3819+u.id*.23),angle=u.id+i*2.4;
      const d=R*sqrt((i+.5)/count),X=x+d*cos(angle),Y=y+d*sin(angle);
      c.globalAlpha=sin(PI*t)*.86;
      if(a.el==='water')box(c,X-t*8,Y+(t-1)*33,1,6,p[2]);
      else if(a.el==='frost')box(c,X+sin(7*t+i)*5,Y+(t-1)*22,2,2,p[3]);
      else box(c,X,Y-14*t,2,2+(a.el==='dread'?3:0),p[t<.55?2:3])
    }
  }
  c.globalAlpha=1
}
function mantle(c,u,sp,r){
  const f=sp.fury?clamp((1-u.hp/u.maxHp)/.75):0;
  if(!sp.halo&&f<.34)return;
  const p=f>.34?palette.blood:palette[sp.el],x=u.x,y=u.y+r*.8;
  const t=(v.reduced?0:clock)*(1+f),big=sp.tier>=3||r>=30;
  const w=r*(big?2.25:1.8);
  pool(c,x,y,w,w*.39,p[1],(.28+.12*f+.08*sin(t*2.2+u.id))*(1-.32*v.load));
  if(!big&&f<.34)return;
  for(let i=0;i<6;i++){
    const a=i*2.4+u.id,k=fract(t*.94+i*.37+u.id*.43),s=1+r*.045;
    const x0=x+cos(a)*r*(1.28+.2*k),y0=y+sin(a)*r*.44;
    c.globalAlpha=sin(k*PI)*.84;
    box(c,x0,y0-r*k*(f+1)*.8,s,s*(1+f),p[k<.4?1:2]);
    if(!v.reduced&&v.load<.68)box(c,x0-s,y0,s*2,1,p[2])
  }
  c.globalAlpha=1
}
v.ground=function(c,units,visible){
  c.save();c.imageSmoothingEnabled=false;
  hazards(c,visible);
  if(FO.spec?.on())for(let i=0;i<units.length;i++){
    const u=units[i],r=u.def.r;
    if(!u.alive||u.carried||u.under||u.unseen||px*r<3)continue;
    const sp=FO.spec.specOf(u.def);
    if(sp.aura&&visible(u.x,u.y,sp.aura.R))aura(c,u,sp.aura);
    if((sp.halo||sp.fury)&&visible(u.x,u.y,r*2.5))mantle(c,u,sp,r)
  }
  c.restore()
};
// Reconstruct a few earlier points on the flight arc. This leaves a short
// wake even when a single render spans multiple simulation steps.
v.under=function(c,u,now,r){
  const th=u.thrown;
  if(!th?.dur||v.reduced||!Number.isFinite(th.x0))return;
  const p=th.dive?P.fire:P.steel,a=c.globalAlpha,count=th.dive?12:6;
  for(let j=count;j>0;j--){
    const q=(th.t-j*.012)/th.dur;
    if(q<=0)continue;
    const x=th.x0+(th.x1-th.x0)*q,y=th.y0+(th.y1-th.y0)*q-sin(q*PI)*(th.h||0);
    const k=1-j/(count+1),s=(th.dive?.72:.38)*r*k+1;
    c.globalAlpha=a*k*.78;
    box(c,x-s*.5,y-s*.5+sin(j*2.4)*r*.25,s,s,p[k>.7?2:1])
  }
  c.globalAlpha=a
};
v.mound=function(c,u,now){
  const r=u.def.r,t=v.reduced?0:now*(u.moving?2.2:1);
  c.save();c.imageSmoothingEnabled=false;
  box(c,u.x-.83*r,u.y-r*.14,r*1.66,r*.37,'#241a30a8');
  for(let i=0;i<8;i++){
    const a=i*TAU/8,x=u.x+r*cos(a)*.66,y=u.y+r*sin(a)*.26;
    const k=fract(t+i*.367+u.id*.51);
    stamp(c,dirt,x,y-r*.13*sin(k*PI),r*(.055+.028*fract(i*.6)));
    if(k<.64)box(c,x+r*k*cos(a),y-sin(PI*k/.64)*r*.69,3,2,I.j)
  }
  stamp(c,dirt,u.x,u.y-r*(.17+.05*sin(t*7)),r*.107);
  c.restore()
};

// Status art occupies three distinct places: the silhouette, the shoulders,
// and above the head. Keep the strongest signal in each place, regardless
// of which status the simulation happened to tick first.
const shell=tile([
  '...........cwwc','.......cccwwcccii','......cwwwwccaaaiic','.....cwwcbbbaaaaaccc',
  '....cwcbbbaaaaaaaacww','...cwcbaaaaaaaaaaaacwi','..iwcaaaabaaaaaaaaaaci',
  '..icaaaabaaaaaaaaaaabi','..ibaaabaaaaaaaaaaabbic','.icaaabaaaaaaaaaaaabbi',
  '.icbaaaaaaaaaaaaaaabbi','.ibbaaaaaaaaaaaaaaabbic','icbbaaaaaaaaaaaaaaabbci',
  'iwcbaaaaaaaaaaaaaaabcci','iwcbaaaaaaaaaaaaaaaacii','icbbaaaaaaaaaaaaaaabcci',
  'ibcbaaaaaaaaaaaaaaabcwi','.ibcbaaaaaaaaaaaaabcwi','.ibbcaaaaaaaaaaaabcwi',
  '.iccbbaaaaaaaaaaabcii','..icccbaaaaaaaaabcci','...iiwcccbbbbcccwwi',
  '.....iiwwwwwwwwiii','.......iiiiiiii'
].join('/'),{i:'#3464c9',c:'#72deff',w:'#e8ffff',b:'#69d9ff73',a:'#54baff37'});
const shard=tile('..w/.wc/.wci/wcci/wcib/cib/ib');
const stone=tile('...fss/..fswws/.fsssffb/.fsfffdd/fsffdfdd/fdfddddk/kkkddkkk');
const vine=tile('...A.....AA....A/..ADAA...ADAA.ADA/.ACECEA...ACA.ACA/.ACACA....ACAAACA/.ACACA....ACCCCA/ADACCAA...AACCA/ACCAAACAAAAACCA/.ACCCACCDDDCCA/..AAACAAACCACA/.....AAAAAAA');
const note=tile('...kkkkk/...kvvwk/...kwkkk/...kvk/...kvk/.kkkvk/kwvvvk/kvvvpk/.kkkk');
const bubble=tile('.AAA/AEEDA/AEDCA/ACCCA/.AAA');
const tear=tile('..b/.bib/.bcb/bwcib/bccib/.bbb');
const drop=tile('..G/.GIG/.GIG/GJIHG/GIIHG/.GHG');
const oil=tile('..k/.kdk/.kfk/kvfdk/kfddk/.kkk');
const skull=tile('..kkkkk/.kvwwwvk/kvwwwwwvk/kvkkvkkvk/kvkkvkkvk/.kpvkvpk/..kvvvk/..kkkkk');
const gauze=tile('......111/....113341/..11332441/.133322241/133333241/.1444411/..1111',
  {1:P.grace[0],2:P.grace[1],3:P.grace[3],4:'#b6d8c4'});
const feather=tile('1/121/12311/1233211/.12333211/.11233221/...12211/....11',
  {1:P.gold[0],2:P.gold[2],3:P.gold[3]});
const vapor=tile('.....bb/....bccb...b/..bbccccbbbcb/.bccddddcccca/accbaa..bbba/.aa',
  {a:'#4f4878',b:'#837bb7',c:'#b2bce8',d:'#f4eefe'});
const body={glued:1,pinned:2,rooted:3,shielded:4,warded:4,guarded:4,petrified:5,entombed:6,frozen:7};
if(FO.flags.coherence)Object.assign(body,{dressing:3.5,oath:4.5,mist:4.75});
const side={oiled:1,wet:2,bleed:3,chill:4,infected:5,choking:5,poison:5,burn:6};
const head={gilded:1,chosen:1,rage:2,roused:2,surge:2,pumped:2,hyped:2,song:3,dancing:3,
  possessed:4,hexed:4,cursed:4,named:5,doom:5,terror:6,fear:6,stun:7};
function armor(c,id,x,y,r,t,seed,remaining){
  const pulse=sin(t*3+seed),k=r*.11;
  if(id==='dressing'){
    stamp(c,gauze,x-.64*r,y+.08*r,k);
    return
  }
  if(id==='oath'){
    // A pair of gold pinions folds against the body as protection runs out.
    const open=clamp(remaining/.44),spread=r*(.83+open*(.34+.09*pulse));
    c.save();c.translate(round(x),round(y+r*(.16-pulse*.12)));
    for(let i=0;i<2;i++){
      stamp(c,feather,-spread,0,k*(.72+.32*open));c.scale(-1,1)
    }
    c.restore();
    return
  }
  if(id==='mist'){
    const a=c.globalAlpha;
    for(let i=0;i<3;i++){
      const q=t*3.6+seed+i*TAU/3;
      c.globalAlpha=a*(.72+.21*cos(q));
      stamp(c,vapor,x+r*sin(q),y+r*(.78-i*.48+.16*cos(q)),k*(1+.25*cos(q)))
    }
    c.globalAlpha=a;
    return
  }
  if(id==='frozen'){
    const split=clamp(1-remaining/.26);
    stamp(c,shell,x,y-.15*r,k);
    for(let i=0;i<5;i++){
      const a=i*2.4+seed,X=x+r*(1+split*.46)*cos(a),Y=y+r*(.53+.42*sin(a)-split*.72);
      stamp(c,shard,X,Y,k*(.72+.22*cos(i*5)));
    }
    const glint=sin(t*5+seed);
    if(glint>0)spark(c,x-.75*r,y-.99*r,r*.33*glint,P.frost);
    return
  }
  if(id==='rooted'||id==='glued'||id==='pinned'){
    if(id==='rooted')stamp(c,vine,x,y+.51*r,k*1.27);
    else if(id==='glued')stamp(c,goo,x,y+.7*r,k*1.37);
    else for(let i=-3;i<=3;i++){
      const d=r*.26*i,a=abs(i)*r*.055;
      box(c,x+d,y+.42*r-a,r*.28,k*2,I.k);box(c,x+d,y+.42*r-a,r*.26,k,I.a);
      box(c,x+d,y+.71*r-a,r*.28,k,I.j)
    }
    return
  }
  if(id==='petrified'||id==='entombed'){
    for(let i=0;i<5;i++){
      const d=i-2;
      stamp(c,stone,x+d*r*.41,y+r*(.65-.21*abs(d)),k*(id==='entombed'?1.36:1.06))
    }
    return
  }
  // A ward refracts in two crescents, with the glint running along the rim.
  const R=r*(1.31+pulse*.041),p=id==='warded'?P.gold:P.frost,s=max(1,round(r*.091));
  for(let d=-1;d<=1;d+=2){
    for(let i=-6;i<=6;i++){
      const q=i*.151,X=x+d*R*sqrt(1-q*q),Y=y+R*q;
      const lit=abs(q-d*pulse)<.17,w=s*(1+floor(abs(q)*2.3));
      box(c,X-w*.5,Y,w,max(s,R*.155),lit?p[3]:p[2]);
      if(abs(q)<.75)box(c,X-w*.5-s*d,Y,s,max(s,R*.155),lit?p[2]:p[0])
    }
  }
}
function shoulders(c,id,x,y,r,t,seed,n){
  if(id==='chill'){
    for(let i=0;i<n;i++){
      const a=t*2.4+seed+i*TAU/n;
      spark(c,x+cos(a)*r*1.04,y+(sin(a)*.69-.17)*r,r*.24,P.frost)
    }
    return
  }
  const liquid=id==='bleed'?drop:id==='wet'?tear:id==='oiled'?oil:null;
  for(let i=0;i<n;i++){
    const k=fract(t*(liquid?1.5:1.17)+i/n+seed),d=cos(i*4+seed)<0?-1:1;
    const X=x+d*r*(.63+.22*sin(i*6.7+k*3+seed));
    if(liquid)stamp(c,liquid,X,y+(1.46*k*k-.46)*r,.074*r*(1.1-.4*k));
    else{
      const Y=y-(k*1.49-.11)*r;
      if(k<.82)stamp(c,bubble,X,Y,r*.12*(.64+.54*k));
      else for(let j=-1;j<=1;j++)box(c,X+j*r*.24,Y-(!j?r*.19:0),2,2,I.E)
    }
  }
}
function crown(c,id,x,y,r,t,seed,n){
  const k=r*.1,a=c.globalAlpha;
  switch(head[id]){
    case 7:
      for(let i=0;i<n;i++){
        const angle=t*5+seed+i*TAU/n;
        spark(c,x+cos(angle)*r*.96,y-r*(1.54-sin(angle)*.25),r*(.25+.07*sin(angle)),P.gold)
      }
      break;
    case 6:
      for(let i=-1;i<=1;i+=2){
        const q=v.reduced?.55:fract(t*2.3+seed+i*.25);
        stamp(c,tear,x+i*r*(.58+q*.86),y-r*(.9+.48*sin(q*PI)),k*(1.22-.65*q))
      }
      break;
    case 5:
      stamp(c,skull,x,y-r*(1.62+.11*sin(t*4+seed)),k);
      break;
    case 4:
      for(let i=0;i<2;i++)for(let j=0;j<6;j++){
        const q=t*3+seed+i*PI-j*.15,s=r*(.23-.026*j);
        box(c,x+cos(q)*r*1.23-s*.5,y+sin(q)*r*1.17-s*.5,s,s,palette.dread[j===0?3:j<3?2:1])
      }
      break;
    case 3:
      stamp(c,note,x+cos(t*3+seed)*r*.62,y-r*(1.52+.15*sin(t*5+seed)),k*1.08);
      break;
    case 2:
      for(let i=0;i<n;i++){
        const q=fract(t*1.93+seed+i/n);
        c.globalAlpha=a*(1-q*q);
        box(c,x+r*cos(i*2.4+seed)*.82,y-r*(.44+q*1.31),2,3+r*.25*q,palette.blood[q<.54?2:3])
      }
      c.globalAlpha=a;
      break;
    case 1:
      for(let i=0;i<n;i++){
        const q=sin(t*5+i*2+seed);
        if(q>0)spark(c,x+r*cos(i*2.4+seed),y+r*(sin(i*2.4+seed)-.2),r*.32*q,P.gold)
      }
      break
  }
}
v.over=function(c,u,now,r,bob){
  let b,h,s;
  for(let i=0;i<u.st.length;i++){
    const st=u.st[i],id=st.id;
    if(body[id]>(body[b?.id]||0))b=st;
    if(head[id]>(head[h]||0))h=id;
    if(side[id]>(side[s]||0))s=id
  }
  if(!(b||h||s))return;
  const x=u.x,y=u.y+(bob||0),seed=u.id*.769,t=v.reduced?0:now,n=r*px<9||v.load>.72?2:3;
  c.save();c.imageSmoothingEnabled=false;
  if(b)armor(c,b.id,x,y,r,t,seed,b.t);
  if(s==='burn')fine.fire.burn(c,u,x,y,r,t);
  else if(s&&!(s==='chill'&&b?.id==='frozen'))shoulders(c,s,x,y,r,t,seed,n);
  if(h)crown(c,h,x,y,r,t,seed,n);
  c.restore()
};

// Keep each team colour anchored to the contact shadow. A short coloured
// lip tapers into the two sides. The dark edge stays visible on snow.
const bases=new Map();
function footprint(r,team){
  const key=(r<<3)+team+1;
  if(bases.has(key))return bases.get(key);
  const cv=document.createElement('canvas'),h=max(3,round(r*.31));
  cv.width=r*2+2;cv.height=h*2+4;
  const c=cv.getContext('2d'),cx=r+1;
  for(let j=-h;j<h;j++){
    const q=(j+.5)/h,w=round(r*sqrt(1-q*q));
    c.fillStyle=abs(q)>.75?'#1412254d':'#120f276b';c.fillRect(cx-w,j+h,w*2,1)
  }
  for(let pass=0;team>=0&&pass<2;pass++){
    const w=max(2,min(3,round(r*.14)))+1-pass;
    c.fillStyle=pass?FO.teams[team].color:'#1c162dce';
    for(let i=0;i<r;i++){
      const y=h+round(h*sqrt(1-((i+.5)/r)**2));
      const thick=i>r*.88?max(1,w-1):w;
      c.fillRect(cx-i-1,y,1,thick);c.fillRect(cx+i,y,1,thick)
    }
  }
  bases.set(key,cv);return cv
}
v.shadow=function(c,u,teams,rx,y){
  const mark=footprint(max(5,round(u.def.r)),teams?u.team:-1);
  c.drawImage(mark,round(u.x-rx-1),round(y-mark.height/2+2),round(rx*2)+2,mark.height)
};
v.track=function(c,u,z){
  const t=fine.melee?.partner(u)||u.target,r=u.def.r,s=max(1,round(2/z)),time=v.reduced?0:clock;
  const y=u.y+r*.82;
  c.save();c.imageSmoothingEnabled=false;
  if(t?.alive){
    const dx=t.x-u.x,dy=t.y-u.y,len=Math.hypot(dx,dy)||1;
    const step=max(6,10/z);
    for(let i=r+step*fract(time*1.5);i<len-t.def.r;i+=step){
      const X=u.x+dx*i/len,Y=u.y+dy*i/len;
      box(c,X-1,Y-1,s+2,s+2,'#171528aa');box(c,X,Y,s,s,I.y)
    }
  }
  for(let d=-1;d<=1;d+=2){
    const x=u.x+d*(r*1.08+s*(2.3+.69*cos(time*5)));
    for(let j=0;j<3;j++){
      const h=s*(1+j*2);
      box(c,x+d*j*s-1,y-h*.5-1,s+2,h+2,I.k)
    }
    for(let j=0;j<3;j++)box(c,x+d*j*s,y-s*(j+.5),s,s,j===0?I.w:I.g)
  }
  c.restore()
};
const streak=fine.action.streak;
v.chain=function(c,u,y,l,Y){
  const dx=l.to.x-u.x,dy=Y-y,d=Math.hypot(dx,dy);
  const vine=l.color==='#b6dc8c',n=min(100,max(1,round(d/6)));
  const bow=min(16,d*.1)*(1.1+(v.reduced?0:sin(clock*8+u.id)*.17));
  let X=u.x,B=y;
  for(let i=1;i<=n;i++){
    const k=i/n,x=u.x+dx*k,b=y+dy*k+4*bow*k*(1-k);
    streak(c,X,B,x,b,4,I.k);
    streak(c,X,B,x,b,i%2?2:1,vine?I.D:i%2?I.s:I.f);
    if(!(i%2))box(c,X-1,B-2,2,2,vine?I.E:I.w);
    X=x;B=b
  }
};
v.sigil=function(c,f,k){
  const q=1-k,R=f.r*(v.reduced?1:1-.78*Math.pow(max(0,1-4*q),3));
  const n=f.n*2,spin=f.spin+(v.reduced?0:q*.83),alpha=min(1,k*3);
  pool(c,f.x,f.y,R,R*.59,f.color,alpha*.18);
  for(let i=0;i<n;i++){
    const a=spin+i*TAU/n,b=a+TAU/n;
    const x=R*cos(a),y=R*.6*sin(a),X=R*cos(b),Y=R*.6*sin(b);
    c.globalAlpha=.74*alpha;
    streak(c,f.x+x,f.y+y,f.x+X,f.y+Y,2,f.color);
    const reach=i%2?.65:.41;
    streak(c,f.x+x*.84,f.y+y*.84,f.x+X*reach,f.y+Y*reach,1.5,f.color);
    if(!(i%2))spark(c,f.x+x,f.y+y,min(5,R*.14),P.arcane)
  }
  c.globalAlpha=1
};
v.tracer=function(c,f,k){
  if(f.a&&f.b){
    // A tongue stays attached as its catch moves. Let go before
    // retracting so the tip doesn't drag a dead target through the air.
    const mouth=fine.muzzle(f.a),victim=f.b;
    const x=mouth?.x??f.x,y=mouth?.y??f.y;
    const moving=victim.alive&&hypot(victim.x-f.x2,victim.y-f.y2)<86;
    const dx=(moving?victim.x:f.x2)-x,dy=(moving?victim.y-(victim.z||0):f.y2)-y-victim.def.r*.35;
    const q=v.reduced?1:clamp(k*1.82),reach=q*(2-q);
    const bend=v.reduced?0:sin(PI*q)*min(26,hypot(dx,dy)*.23);
    const n=bend>1?6:1;
    c.globalAlpha=clamp(k*3);
    for(let pass=0;pass<3;pass++){
      const color=['#68263e','#e85b76','#ffc1a6'][pass];
      let X=x,Y=y-pass*.5;
      for(let i=1;i<=n;i++){
        const t=i/n,u=x+dx*reach*t,v=y+dy*reach*t+bend*4*t*(1-t)-pass*.5;
        streak(c,X,Y,u,v,5-pass*1.8,color);X=u;Y=v
      }
      box(c,X-4+pass,Y-3+pass,8-pass*2,7-pass*2,color)
    }
    return
  }
  const q=v.reduced?0:(1-k)**2,x=f.x+(f.x2-f.x)*q,y=f.y+(f.y2-f.y)*q;
  c.globalAlpha=k*.8;
  streak(c,x,y,f.x2,f.y2,f.w+1,f.color);
  c.globalAlpha=k;streak(c,(x+f.x2)*.5,(y+f.y2)*.5,f.x2,f.y2,1,I.w)
};
})(window.FO);
