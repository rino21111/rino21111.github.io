// Fire is a cutout, in the same pixel grid as the fighter art. Each
// filament sheds hot pockets into the one above it. Wind and the strength
// of a fire are applied at draw time, so all sizes can use one sheet.
(function(FO){
'use strict';
const fine=FO.fine;if(!fine)return;
const w=FO.world,{round,floor,sin,cos,min,max,abs,PI}=Math;
const still=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const N=48,F=48,H=52,B=47,T=FO.TILE;
const palette=['#ff4f1455','#fb4318','#ff6612','#ff9515','#ffcc28','#ffed69','#fff7bd','#fffde6'];
let sheet,haze;
function bake(){
  sheet=document.createElement('canvas');sheet.width=F*8;sheet.height=H*(N/8);
  const ctx=sheet.getContext('2d'),pix=ctx.createImageData(sheet.width,sheet.height);
  const ink=palette.map(k=>[parseInt(k.slice(1,3),16),parseInt(k.slice(3,5),16),parseInt(k.slice(5,7),16),parseInt(k.slice(7,9)||'ff',16)]);
  const curve=new Float32Array(F);
  for(let f=0;f<N;f++){
    const a=2*PI*f/N,ox=f%8*F,oy=floor(f/8)*H;
    for(let j=-2;j<B;j++){
      const y=max(0,j),q=y/35;
      // The large billow gives the silhouette its direction. Its upper
      // half curls back in a counter-eddy. Both move up through the fuel.
      const b=.31*y-4*a,e=.48*y-6*a;
      const drift=q*(4*sin(b*.5)+2.6*sin(a)+4)+sin(b)*(.5+q*3.6);
      const base=drift+.78*sin(e);
      const fuel=1.5*sin(b-1)+1.2*cos(e*.5)+.61*sin(e*2);
      curve.fill(-9);
      function strand(cx,h,r,heat,v){
        // Pinch at the neck, wider above it where a piece breaks loose.
        const width=r*(1-y/h)+(y<6?.4:y/h)*v;
        if(width<-.9)return;
        const off=F/2+cx;
        const k=heat+.45*cos(e+cx*.44)-1.9*y/h;
        for(let i=max(0,floor(off-width-1));i<=min(F-1,off+width+1);i++){
          const d=width-abs(i-off);
          curve[i]=max(curve[i],min(d*1.79+.25,d*.82+k))
        }
      }
      strand(base,34+3.5*sin(a*3),9.3,1.2,fuel*1.54);
      strand(1+drift*.66+2*cos(e*.5),25+4*cos(a*4),7.4,2.7,1.35*sin(e+1));
      for(const s of [-1,1]){
        const wave=sin(b+s*2);
        const x=s*(8.4+2*wave+1.1*q)+drift*.56+cos(e+s)*q*3;
        strand(x,19+6*sin(a*3+s*.9),4.4,.95,2.1*cos(e+s*4)+wave)
      }
      for(let i=0;i<F;i++){
        let heat=curve[i];
        if(heat<-.68)continue;
        const dx=i-F/2;
        if(j<1)heat+=.82*(j-1)-.022*dx*dx;
        if(heat<-.6)continue;
        const white=5.1+.88*sin(b*.5)+.8*sin(a*2)-.48*y-.47*abs(dx-1.2*sin(e));
        const k=heat<0?0:heat<.77?1:heat<1.62?2:heat<2.7?3:heat<3.84?4:heat<4.75?5:white>1.35?7:6;
        const idx=4*((oy+B-j)*pix.width+ox+i);
        pix.data.set(ink[k],idx)
      }
    }
  }
  ctx.putImageData(pix,0,0);
  haze=document.createElement('canvas');haze.width=haze.height=84;
  const g=haze.getContext('2d'),h=g.createRadialGradient(42,42,0,42,42,42);
  h.addColorStop(0,'#ff671ee7');h.addColorStop(.32,'#fe4d12a0');h.addColorStop(.66,'#ec250d35');h.addColorStop(1,'#bc170000');
  g.fillStyle=h;g.fillRect(0,0,84,84)
}
const phase=(t,seed)=>((floor((still?.matches?0:t)*22+seed*13)%N)+N)%N;
function flame(c,x,y,size,t,seed=0,lean=0){
  if(size<1)return;
  if(!sheet)bake();
  const f=phase(t,seed),sx=f%8*F,sy=floor(f/8)*H,a=size/34;
  c.save();c.imageSmoothingEnabled=false;
  c.translate(round(x),round(y));
  c.transform(1,0,-lean,1,0,0);
  c.drawImage(sheet,sx,sy,F,H,-a*F/2,-a*B,F*a,H*a);c.restore()
}
function glow(c,x,y,r,strength){
  if(!sheet)bake();
  const op=c.globalCompositeOperation,a=c.globalAlpha;
  c.globalCompositeOperation='lighter';c.globalAlpha=a*strength;
  c.drawImage(haze,x-r,y-r,r*2,r*2);
  c.globalAlpha=a;c.globalCompositeOperation=op
}
// Curved glowing ash trajectories. The short bright part of the arc
// gives way to a single dark fleck as it cools.
function sparks(c,x,y,h,t,seed,wind,n){
  const a=c.globalAlpha;
  for(let j=1;j<=n;j++){
    const speed=.58+.29*sin(j*71+seed),age=(t*speed+j*.315+seed*2.3)%1;
    const k=sin(j*38+seed*5),drift=age*wind+(cos(j*2+age*6+seed)-cos(j*2+seed))*.12;
    const u=round(x+h*(drift+k*(.15+age*.31))),v=round(y-h*(.24+age*(1.5-.45*age))*(1.4+speed));
    const d=max(1,round(h*.053));
    c.globalAlpha=a*(1-age*age);
    c.fillStyle=age<.25?'#fff987':age<.56?'#ffba36':'#f25819';
    c.fillRect(u,v,d,age<.33?d*2:d)
  }
  c.globalAlpha=a
}
// Torches, the tops of burning stands of trees and a few hot embers
// breathe out soft-edged clusters with a lit underside.
let clouds;
function soot(c,x,y,h,t,seed,wind,opacity){
  if(!clouds){
    clouds=[];
    for(let k=0;k<6;k++){
      const tile=document.createElement('canvas');tile.width=tile.height=32;
      const s=tile.getContext('2d');
      for(let j=0;j<8;j++){
        const r=4+round(3*(1+sin(k*3+j*7))),a=16+round(cos(j*4+k*2)*5),b=15+round(sin(j*3+k)*5);
        for(let v=-r;v<=r;v++){
          const dx=round(Math.sqrt(r*r-v*v));
          s.fillStyle=v>r*.68?'#814638':j%2?'#332837':'#454051';
          s.fillRect(a-dx,b+v,dx*2+1,1)
        }
      }
      clouds.push(tile)
    }
  }
  const a=c.globalAlpha;
  for(let j=0;j<4;j++){
    const t0=(t*.58+j*.25+seed)%1;
    const u=x+h*(wind*t0*2+sin(t*.95+j*2+seed)*.18),v=y-h*(.46+t0*1.83);
    const d=h*(.61+t0*1.34);
    c.globalAlpha=a*opacity*4*t0*(1-t0);
    c.drawImage(clouds[floor(abs(seed*9+j))%6],round(u-d/2),round(v-d/2),round(d),round(d))
  }
  c.globalAlpha=a
}
function burn(c,u,x,y,r,t){
  const a=u.id*.673;
  t=still?.matches?0:t;
  // Flames climb the trailing shoulder, leaving eyes and team paint visible.
  const d=u.face||1;
  const lean=u.moving?-.31*d:.09;
  c.save();c.imageSmoothingEnabled=false;
  glow(c,x,y-r*.27,r*2.14,.36);
  flame(c,x-d*r*.61,y+r*.08,r*1.33,t,a,lean);
  flame(c,x+d*r*.48,y+r*.47,r*.8,t,a+2,lean);
  sparks(c,x,y,r*1.4,t,a,lean,4);
  c.restore()
}
function trails(c,t,visible){
  if(still?.matches)t=0;
  const tr=FO.kwTrails?.();if(!tr?.length)return;
  c.save();c.imageSmoothingEnabled=false;
  for(const p of tr){
    if(p.gone||p.kind!=='fire'||!visible(p.x,p.y,28))continue;
    const end=p.life-w.time+p.t;if(end<=0)continue;
    const seed=abs(p.x*.072+p.y*.13),d=min(1,end*2);
    c.globalAlpha=d;
    c.fillStyle='#321f2bad';c.fillRect(round(p.x)-6,round(p.y)-2,12,5);
    glow(c,p.x,p.y-3,22,.43);
    const a=(13+cos(seed*5.1)*5)*(.52+.48*d);
    flame(c,p.x,p.y+2,a,t,seed,.13);
    sparks(c,p.x,p.y,a,t,seed,.35,2)
  }
  c.restore()
}
// Use shared bases across adjacent burning tiles, separate tongues over
// the canopy and scattered pockets that actually taper as fuel runs out.
// Paint fuel, ground fire and soot below the fighters. Only the burning
// treetops belong above them, after the canopy itself is drawn.
const crowns=[];
function fuel(c,t){
  crowns.length=0;
  const set=w.burning;if(!set?.size)return;
  t=still?.matches?0:t;
  const nearby=FO.onScreen||(()=>true);
  c.save();c.imageSmoothingEnabled=false;
  const load=fine.vfx?.load||0;
  const tc=w.TC,ground=[];
  for(const i of set){
    const x=(i%tc+.5)*T,y=(floor(i/tc)+.5)*T;
    if(!nearby(x,y,90))continue;
    const tree=FO.terrain[w.tiles[i]]?.id==='trees';
    const seed=i*1.71,d=min(1,w.fire[i]/1.1);
    const cross=set.has(i+1)||set.has(i-1);
    const height=(tree?38:24)*(.83+.28*sin(seed*7)+.16*cos(seed*5+t*3))*(.35+.65*d);
    const lean=.12+.13*sin(t*2+x*.015)+.06*cos(t*5+seed);
    const base=y+1+round(sin(seed*13)*7);
    const edge=!set.has(i-tc);
    const heat=(edge?.44:i%3===0?.21:0)*(1-load*.46)*(tree?.72:1);
    (tree?crowns:ground).push({x:x+sin(seed*14)*4,y:base,seed,height,d,lean,cross,heat});
    c.globalAlpha=d;
    c.fillStyle='#36192aae';
    for(let j=-2;j<=2;j++)c.fillRect(x-10+abs(j)*2,base+j*2,21-abs(j)*3,2);
    for(let j=0;j<4;j++){
      const xx=x+round(sin(j+seed)*9),yy=base+round(cos(j*14+seed)*4);
      c.fillStyle=j%3?'#e14522':'#ffb72b';c.fillRect(xx,yy,3,2)
    }
    if(edge)soot(c,x,base,height,t,seed,lean+.13,.32)
  }
  c.restore();
  terrain(c,t,ground)
}
function terrain(c,t,spots=crowns){
  if(!spots.length)return;
  t=still?.matches?0:t;
  const dense=w.burning.size>160||fine.vfx?.load>.72;
  c.save();c.imageSmoothingEnabled=false;
  spots.sort((a,b)=>a.y-b.y);
  for(const {x,y,height,d,heat} of spots)if(heat)glow(c,x,y-height*.21,height*1.8,d*heat);
  // Preserve the hot interior when two tongues overlap, instead of
  // drawing a fresh dark edge in the middle of the neighbouring tile.
  if(spots.length>1&&!dense)c.globalCompositeOperation='lighten';
  for(const {x,y,seed,height,d,lean,cross} of spots){
    c.globalAlpha=d*(.75+.17*sin(seed*3+t*3));
    flame(c,x-3,y,height,t,seed,lean);
    if(cross||!dense)flame(c,x+7,y+round(4*sin(seed*7)),height*.68,t,seed+1.4,lean*.7);
    if(!dense&&!still?.matches)sparks(c,x,y,height,t,seed,lean+.22,cross?2:4)
  }
  c.restore()
}
// The cloud simulation decides which tiles actually block sight. Each
// billow is shaded underneath, with a smaller curling crown lifting out.
const vapours=[null,['#6fa0c0','#a6d5dd','#dbffff'],['#2b2738','#464054','#756476'],['#486345','#8fbe55','#d0e46e']];
const stamps=[];
function cloudPic(kind,variant){
  const key=kind*4+variant;if(stamps[key])return stamps[key];
  const tile=document.createElement('canvas');tile.width=tile.height=34;
  const c=tile.getContext('2d'),pal=vapours[kind];
  for(let j=0;j<=6;j++){
    const angle=j*2.18+variant*5;
    const x=17+round(cos(angle)*7),y=18+round(sin(angle)*5)-j*.38;
    const r=round(6+2*sin(j+variant*7));
    for(let i=-r;i<=r;i++){
      const k=round(Math.sqrt(r*r-i*i));
      c.fillStyle=pal[i<-.66*r?2:i>r*.55?0:1];
      c.fillRect(x-k,round(y)+i,2*k+1,1)
    }
  }
  stamps[key]=tile;return tile
}
// The floor carries the full extent of each cloud. Only broken wisps
// pass over the fighters, and travel in the simulation's drift direction.
function vapour(c,t,wind,above){
  const list=w.clouds;if(!list?.size)return;
  const [dx,dy]=wind,dense=list.size>240||(fine.vfx?.load||0)>.7;
  const reduced=still?.matches;
  if(reduced){if(above)return;t=0}
  c.save();c.imageSmoothingEnabled=false;
  for(const i of list){
    const k=w.cloud[i],x=(i%w.TC+.5)*T,y=(floor(i/w.TC)+.5)*T;
    if(!k||FO.onScreen&&!FO.onScreen(x,y,68))continue;
    const a=min(1,w.cloudT[i]*.92),phase=t*(k===1?.74:k===2?.48:.33);
    const drift=sin(i*5+phase*2)*4;
    if(!above){
      const width=round(T*(2+.3*sin(i*39+phase*3))),h=round(width*(.79+.13*cos(i*32)));
      c.globalAlpha=a*(k===2?.44:k===3?.49:.31);
      c.drawImage(cloudPic(k,i%4),round(x-width*.5+drift+dx*3),round(y-h*.57+dy*3+sin(i*8+phase)*5),width,h);
      continue
    }
    if(sin(i*19.3)<(dense?.61:.02))continue;
    const q=(i*.17+phase)%1,r=round(T*(.58+.58*q));
    const X=x+dx*q*17+drift,Y=y+dy*q*11-q*(k===3?14:32);
    c.globalAlpha=a*(k===1?.28:.39)*4*q*(1-q);
    c.drawImage(cloudPic(k,(i+1)%4),round(X-r*.5),round(Y-r*.5),r,r)
  }
  c.restore()
}
// A flood crest runs from the source into each newly wet tile. The same
// droplets spray upward where water suddenly turns to steam.
const fronts=new Map();
function clearFronts(){fronts.clear()}
FO.on('reset',clearFronts);FO.on('start',clearFronts);FO.on('field',clearFronts);
function front(i,dx=0,dy=0){
  if(still?.matches)return;
  if(fronts.size>=96)fronts.delete(fronts.keys().next().value);
  fronts.set(i,{dx,dy,t:w.time})
}
function spray(c){
  if(!fronts.size)return;
  c.save();
  for(const [i,{dx,dy,t}] of fronts){
    const q=(w.time-t)/.42;
    if(q<0||q>=1||still?.matches){fronts.delete(i);continue}
    const flood=dx||dy,s=T*(q*(2-q)-.62);
    const x=(i%w.TC+.5)*T+dx*s,y=(floor(i/w.TC)+.5)*T+dy*s;
    if(FO.onScreen&&!FO.onScreen(x,y,32))continue;
    c.globalAlpha=1-q*q;
    if(flood){
      for(let j=-2;j<=2;j++){
        const u=round(x+dy*j*4-dx*j*j),v=round(y-dx*j*4-dy*j*j);
        c.fillStyle='#358bc9';c.fillRect(u-2,v-1,5,4);
        c.fillStyle='#b9ffff';c.fillRect(u-2,v-2,5,2)
      }
    }
    for(let j=0;j<4;j++){
      const vx=sin(i+j*48)*13,h=11+cos(i*3+j*41)*6;
      c.fillStyle=j%2?'#89defc':'#e5ffff';
      c.fillRect(round(x+vx*q),round(y-4*q*(1-q)*h),2,q<.3?4:2)
    }
  }
  c.restore()
}
// Rebuild each arc once from the simulation's flood order. A branch can
// turn a corner through conducting water, but cannot cross an island.
const currents=new WeakMap();
function trace(tiles){
  const nodes=new Map(),routes=[];
  let longest=0;
  for(const i of tiles){
    const col=i%w.TC,row=floor(i/w.TC);
    const above=nodes.get(i-w.TC)||nodes.get(i+w.TC);
    const beside=(col&&nodes.get(i-1))||(col<w.TC-1&&nodes.get(i+1));
    let parent=above||beside;
    if(above&&beside)parent=above.d===beside.d?(sin(i*15)>0?above:beside):above.d<beside.d?above:beside;
    const d=parent?parent.d+1:0;
    const node={i,x:round((col+.5)*T+sin(i)*4),y:round((row+.5)*T+cos(i*3)*4),parent,d};
    nodes.set(i,node);
    if(parent)routes.push(node);
    longest=max(longest,d)
  }
  // Retain a few continuous paths all the way to the banks. The other
  // cells only receive reflected light, keeping the floor visible.
  for(let j=routes.length-1;j>=0;j--){
    let n=routes[j];
    if(n.d<longest&&n.i%7!==0)continue;
    while(n&&!n.lit){n.lit=true;n=n.parent}
  }
  const arc={nodes,longest};currents.set(tiles,arc);return arc
}
function lightning(c,shocked,t){
  const {nodes,longest}=currents.get(shocked.tiles)||trace(shocked.tiles);
  const age=1-shocked.t/.45,p=fine.action?.palette.arcane;
  const beat=still?.matches?0:floor(t*18);
  c.save();
  for(const {i,x,y,parent,d,lit} of nodes.values()){
    if(FO.onScreen&&!FO.onScreen(x,y,48))continue;
    const a=age-.59*d/(longest||1);
    if(a<0||a>.6)continue;
    const k=min(1,3*(.6-a),4*(1-age));
    c.globalAlpha=k*.35;
    c.fillStyle='#47cdff';
    c.fillRect(x-11,y-2,22,3);
    c.fillRect(x-6,y+4,13,2);
    if(!lit||!parent){
      if(d===0){c.globalAlpha=k;c.fillStyle='#e2ffff';c.fillRect(x-2,y-7,4,13)}
      continue
    }
    const dx=parent.x-x,dy=parent.y-y;
    const steps=max(1,round(max(abs(dx),abs(dy))/2));
    const bend=sin(i*11+beat*3)*.22;
    c.globalAlpha=k;
    for(let pass=0;pass<2;pass++){
      c.fillStyle=pass?(a<.19?'#f3ffff':'#5fe6ff'):(p?.[1]||'#9972ff');
      const half=pass?1:2;
      for(let j=0;j<=steps;j++){
        const q=j/steps,jump=bend*min(1,4*q,4*(1-q))*sin(8*q);
        const X=x+round(q*dx+dy*jump),Y=y+round(q*dy-dx*jump);
        c.fillRect(X-half,Y-half,2*half+1,2*half+1)
      }
    }
  }
  c.restore()
}
// Fragments of fuel remain on tiles which actually burned down. Dowsing
// an intact stand or flooding the spot leaves no phantom flames or stumps.
const coals=new Map();
FO.on('reset',()=>coals.clear());FO.on('start',()=>coals.clear());
function char(i){
  if(coals.size>=256)coals.delete(coals.keys().next().value);
  coals.set(i,w.time)
}
function embers(c,t,visible){
  if(!coals.size)return;
  c.save();
  for(const [i,born] of coals){
    const age=w.time-born,x=(i%w.TC+.5)*T,y=(floor(i/w.TC)+.5)*T;
    if(age>16||w.tiles[i]){coals.delete(i);continue}
    if(!visible(x,y,40))continue;
    const heat=max(0,1-age/4);
    c.globalAlpha=min(.7,(16-age)*.2);
    c.fillStyle='#271c28';
    for(let j=-4;j<=4;j++){
      const r=round(13-j*j*.57+sin(i+j*7)*2);
      c.fillRect(x-r,y+j*2,r*2,2)
    }
    for(let j=0;j<11;j++){
      const dx=round(sin(j*8-i)*10),dy=round(cos(j*2+i)*7);
      c.fillStyle=j%2?'#4e3a3d':'#695254';c.fillRect(x+dx,y+dy,4,2);
      if(heat>0&&sin(t*6+i+j*18)>1-1.56*heat){
        c.fillStyle=j%3?'#ff5319':'#ffbd4c';c.fillRect(x+dx,y+dy,2,1)
      }
    }
    if(heat>0){glow(c,x,y,24,heat*.41);soot(c,x,y,17,t,i,.44,heat*.35)}
  }
  c.restore()
}
// A jet opens into rolling billows. Build the hot throat and the cooler
// rising edges along the actual direction of each puff, including turns.
function jet(c,p,len,age,k){
  const t=w.time,f=min(1,age/.37),seed=abs(p.vx*.12+p.vy*.25);
  const py=sin(seed*53)*4*f;
  c.imageSmoothingEnabled=false;
  const reach=max(.02,min(1,len/34)),radius=4+11*f;
  glow(c,len,py,radius*2.75,.28);
  const wave=t*27-seed;
  for(let layer=0;layer<4;layer++){
    c.fillStyle=['#df391b','#ff7812','#ffca1b','#fff29b'][layer];
    const m=[1,.84,.63,.34][layer],end=len+radius*reach*(.9-.16*layer);
    for(let i=0;i<end;i+=2){
      const d=min(1,i/len),q=d+(1-d)*k*.74;
      const off=sin(i*.13-wave)*q*1.53+py*d;
      const z=(2.3+q*(radius-2.3+sin(wave-i*.25)*2.48+sin(i*.55+seed)*1.22))*m;
      const h=i<len?z:z*Math.sqrt(max(0,1-((i-len)/(end-len))**2));
      c.fillRect(round(i),round(off-h),3,max(1,round(h*2)))
    }
  }
  if(f<.2)return;
  c.save();c.translate(len*.94,py);c.rotate(PI/2);
  flame(c,0,0,radius*1.44,t,seed,.28*sin(seed));
  c.restore();
  for(let j=0;j<6;j++){
    const g=(seed+j*.23+age*2)%1,d=sin(7*j+seed),s=1-g;
    c.fillStyle=g<.4?'#fff49a':'#ff8f0d';
    c.fillRect(round(len*(.52+.48*g)),round(d*(radius+g*10)+py),round(s*4)+1,2)
  }
}
fine.fire={fuel,vapour,front,spray,jet,char,embers,flame,glow,sparks,soot,burn,terrain,trails,lightning};
})(window.FO);
