// Stormwatch is a visual weather system. Rain marks the surface of the
// field without applying "wet" or changing elemental interactions.
(function(FO){
'use strict';
const fine=FO.fine;if(!fine)return;
const W=FO.world,{min,max,sin,floor,round,exp}=Math;
const fract=x=>x-floor(x),rnd=n=>fract(sin(n*8.149+11.2)*38173.3);
const drops=[],wet=[];
let lightning=0,bank=0,last=-1,flashMask;
const peals=[1.36,6.28,14.8,21.37],period=29;
function reset(){last=-1;lightning=0}
FO.on('start',reset);FO.on('reset',reset);
function sky(){
  // Only the advancing simulation can start a peal. Never replay it while
  // paused or on a second draw of the same frame.
  const t=W.time;
  lightning=0;
  if(W.mode!=='running'&&W.mode!=='paused')return;
  const cycle=floor(t/period);
  for(let i=0;i<peals.length;i++){
    const born=peals[i]+period*cycle,age=t-born;
    if(age<0||age>.85)continue;
    bank=i%2?1:-1;
    if(last<born&&W.mode==='running')FO.emit('thunder',700+bank*306,320);
    if(!fine.vfx.reduced){
      const q=max(0,age-.135);
      lightning=.72*exp(-age*16)+.62*exp(-q*5)*min(1,q*42)
    }
  }
  last=t
}
function seedRain(){
  const count=FO.flags.atlas?1510:1180;
  for(let i=0;i<count;i++)drops.push({
    key:i*29+731,y:rnd(i+4671),rate:1.4+1.8*rnd(i+393),near:i%5===1,
    bright:.4+.6*rnd(i+154),span:99+114*rnd(i+937)
  });
  for(let i=0;i<146;i++)wet.push({
    x:70+round(rnd(i)*1260),y:90+round(rnd(i+301)*700),p:rnd(1300+i)
  })
}
function rect(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(round(x),round(y),max(1,round(w)),max(1,round(h)))
}
// Fractured patches of sky reflected between the tufts of grass and on
// the lacquered boards. Test the underlying terrain after a player edit.
function sheen(c,t,visible){
  for(const spot of wet){
    const {x,y,p}=spot;
    if(!visible(x,y,27))continue;
    const m=fine.contact.material(x,y);
    if(m&&m!=='road'&&m!=='deck'&&m!=='mud')continue;
    const plank=m==='deck';
    const b=.24+.19*sin(t*2+p*24)+lightning*.6;
    c.globalAlpha=.45;
    const w=plank?5:12+14*p;
    rect(c,x-w*.4,y,w,4,'#0b1c35a3');
    rect(c,x-w*.72,y+2,w*.72,2,'#122237af');
    c.globalAlpha=min(.7,b);
    rect(c,x-w*.51,y,w*.81,1,'#95dced');
    rect(c,x+w*.28,y+3,w*.37,1,'#d9faff');
    if(FO.flags.atlas&&!plank&&p>.64){
      // Shallow puddles break up the exposed stone outside the crossing.
      const a=fract(t*(.6+p*.47)+p*36);
      c.globalAlpha=.15+lightning*.24;
      rect(c,x-w*.65,y+1,w*1.16,4,'#7fbed4');
      rect(c,x-w*.37,y+5,w*.64,2,'#4e8dad');
      c.globalAlpha=(1-a)*.7;
      ripple(c,x-round(w*.19),y+3,a,false)
    }
  }
  c.globalAlpha=1
}
function ripple(c,x,y,k,deck){
  const w=(deck?4:9)*k+2;
  if(k<.44){
    const h=2+sin(k*7)*4;
    rect(c,x-w*.6,y-h,1,3,'#e0ffff');
    rect(c,x+w*.6,y-h*.6,2,2,'#b7e2f9')
  }
  rect(c,x-w,y,min(3,w*.5),1,'#abdae9');
  rect(c,x+w-2,y,2,1,'#adebff');
  if(!deck)rect(c,x-w*.35,y+w*.24,w*.7,1,'#6eacc9')
}
function rain(c,t,visible,front){
  if(fine.vfx.reduced)return;
  const atlas=FO.flags.atlas,upper=(atlas?drops.length:1180)*(1-fine.vfx.load*.36);
  // Each streak travels between a fixed source and landing point in a
  // gust. Its last pixel seeds a small crown exactly where it touched.
  for(let i=0;i<upper;i++){
    const d=drops[i],time=t*d.rate+d.y,cycle=floor(time),k=fract(time);
    const impact=k>.74;
    if(front!==(!impact&&d.near))continue;
    if(cycle!==d.cycle){
      const seed=cycle*30.791+d.key;
      d.cycle=cycle;d.X=-260+rnd(seed)*1920;d.Y=-120+rnd(seed+126)*1260
    }
    const x=d.X,y=d.Y;
    if(impact){
      if(!visible(x,y,14)||x<0||y<0||x>FO.W||y>FO.H)continue;
      const m=fine.contact.material(x,y);
      if(m!=='water'&&m!=='deck'&&i%11!==0)continue;
      const a=(k-.74)/.26;
      c.globalAlpha=(1-a)*d.bright*(m==='water'?.8:.52);
      ripple(c,x,y,a,m!=='water');
      continue
    }
    // A gust travels across the field as one sheet. It leans the
    // nearest drops hardest and picks up the distant ones behind them.
    const gust=atlas?.5+.5*sin(2*t-.006*x+.003*y):0;
    const q=1-k/.74,lean=.32+.11*sin(t*.96-y*.002)+.045*sin(t*2+x*.01)+gust*(d.near?.22:.16);
    const X=x-d.span*q*lean,Y=y-d.span*q;
    if(!visible(X,Y,26))continue;
    const long=(d.near?18:9)*(.5+.65*d.bright)*(1+gust*.34);
    c.globalAlpha=(d.near?.5:.36)*d.bright*(1+lightning)*min(1,k*12)*(1+gust*(front?.09:.35));
    const n=d.near?5:3;
    c.fillStyle=d.near?'#b1e1ff':'#81c9f0';
    for(let j=0;j<n;j++){
      const h=long*j/n;
      c.fillRect(round(X-h*lean),round(Y-h),d.near?2:1,round(long/n))
    }
  }
  c.globalAlpha=1
}
function back(c,now,visible){
  if(FO.flags.atlas)fine.night.ambient(c,now,visible);
  if(!W.ground?.storm)return;
  sky();
  if(!drops.length)seedRain();
  const t=fine.vfx.reduced?0:now;
  c.save();c.imageSmoothingEnabled=false;
  c.fillStyle=FO.flags.atlas?'#06173733':'#06173742';
  if(FO.flags.horizon){
    c.save();c.resetTransform();c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore()
  }else c.fillRect(-1100,-800,3600,2480);
  sheen(c,t,visible);
  rain(c,t,visible,false);
  c.restore()
}
function air(c,now,visible){
  if(!W.ground?.storm)return;
  c.save();rain(c,now,visible,true);
  if(lightning>.005){
    // A rolling cold light from one bank, kept below clipping against
    // the much brighter magic bolts. Never a full white frame.
    if(!flashMask)flashMask=FO.glowSprite('#83caff');
    const x=700+bank*528;
    c.globalCompositeOperation='lighter';c.globalAlpha=lightning*.52;
    c.drawImage(flashMask,x-1480,-980,2960,2170);
    c.globalAlpha=lightning*.53;
    for(let j=0;j<96;j++){
      const X=530+rnd(421+j)*337,Y=rnd(j*9)*880;
      if(fine.contact.material(X,Y)==='water')
        rect(c,X,Y,6+7*sin(j*31+now*6),2,'#acfcff')
    }
  }
  c.restore()
}
fine.storm={back,air};
})(window.FO);
