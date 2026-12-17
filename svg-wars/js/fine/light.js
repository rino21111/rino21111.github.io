// Light on the ground and air above the fight use the same clock as the
// poses. All halos share small cached masks. No per-fighter image filters.
(function(FO){
'use strict';
const fine=FO.fine;if(!fine)return;
const world=FO.world,{floor,round,sin,cos,PI,min,max,abs}=Math;
const still=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const reduced=()=>still?.matches||fine.vfx?.reduced;
const masks=new Map(), magic=new Map();
function halo(c,x,y,w,h,rgb,k){
  let mask=masks.get(rgb);
  if(!mask){
    mask=document.createElement('canvas');mask.width=mask.height=112;
    const b=mask.getContext('2d'),g=b.createRadialGradient(56,56,0,56,56,56);
    for(const [i,a] of [[0,'ff'],[.13,'cb'],[.31,'81'],[.54,'39'],[.82,'09'],[1,'00']])g.addColorStop(i,rgb+a);
    b.fillStyle=g;b.fillRect(0,0,112,112);masks.set(rgb,mask)
  }
  c.globalAlpha=k;c.drawImage(mask,x-w,y-h,w*2,h*2)
}
function rect(c,x,y,w,h,color){
  c.fillStyle=color;c.fillRect(round(x),round(y),w,h)
}
function flicker(t,i){
  return .83+.075*sin(7*t+2*i)+.06*cos(17*t+i)+.03*sin(27*t+4*i)
}
const iron='#191524',brass='#dfa65a',hot='#ffcd6b',edge='#913e26';
// Metal slats hide part of the fire. Draw the front of the grate separately
// so even a flame blown almost horizontal still sits inside its bowl.
const braziers=new Map();
function forge(type){
  if(braziers.has(type))return braziers.get(type);
  const tall=type!==1,stone=type===2;
  const cv=()=>{const b=document.createElement('canvas');b.width=46;b.height=48;return b};
  const back=cv(),front=cv();
  let g=back.getContext('2d');
  const px=(x,y,w,h,f)=>rect(g,x+23,y+44,w,h,f);
  function row(y,r,h,f){px(-r,y,2*r+1,h,f)}
  function masonry(y,r,h){
    row(y,r,h+1,'#101420');row(y,r-1,h,'#363447');
    px(-r+1,y+1,r+3,h-1,'#69505a');px(-r+1,y+1,2,h-1,'#91716c');
    row(y,r-2,1,'#cc905c');px(-r+2,y,4,1,'#ffc978');
    px(3,y+1,2,h-1,'#392738');px(-r+1,y+h-1,2*r-1,1,'#29202e')
  }
  // Anchor stones, two chamfered faces, lamp foot and a worn brass collar.
  masonry(-4,11,5);masonry(-7,9,3);
  const base=stone?24:tall?17:9;
  if(stone){
    masonry(-15,7,8);masonry(-23,7,8);
    for(let v=-3;v<=3;v++)row(-16+v,3-abs(v),1,v===0?'#f4a14a':iron);
    row(-16,1,1,hot)
  }else if(tall){
    row(-17,5,10,iron);row(-17,4,9,'#6c392f');
    px(-3,-17,2,9,'#a44e2e');px(2,-16,2,8,'#42202a');
    row(-11,5,3,iron);row(-11,5,1,'#b46432');px(-4,-11,2,1,brass)
  }
  masonry(-base-1,8,3);
  const y=-base-10;
  row(y+6,6,4,iron);row(y+7,6,1,edge);row(y+8,4,1,'#70332b');
  for(let j=-3;j<9;j++){
    const r=j<0?12+j:12-floor(j*.75);
    row(y+j,r,1,iron);row(y+j,r-1,1,j<5?'#cf3219':'#842529')
  }
  for(let k=-9;k<10;k+=2){
    px(k,y+round(sin(k*.81)),2,2,k%3?'#ff8125':hot)
  }
  g=front.getContext('2d');
  for(let j=0;j<9;j++){
    const r=12-floor(j*.75);
    for(const d of [-1,1]){
      px(d*r-1,y+j,3,1,iron);px(d*(r-1),y+j,1,1,j<6?'#fb7736':'#ae502b');
      if(j<7){
        px(d*round(r*.55)-1,y+j,3,1,'#3b1921');
        px(d*round(r*.55),y+j,1,1,j<3?'#b63719':'#8a3120')
      }
    }
    px(-1,y+j,3,1,'#461724');px(0,y+j,1,1,edge)
  }
  row(y+6,9,3,iron);row(y+6,8,1,'#cc6937');
  row(y,14,2,iron);row(y-1,14,1,'#e85521');row(y-2,12,1,hot);
  px(-11,y-2,7,1,'#fff69d');px(-7,y,14,1,'#953620');
  for(const d of [-1,1]){
    px(13*d-1,y-6,3,8,iron);px(13*d,y-6,1,5,'#d25c25');px(13*d,y-6,1,1,hot);
    px(d*9,y+1,1,2,brass);px(d*5,y+7,1,1,brass)
  }
  const art={front,back,lift:-y-3,height:stone?39:tall?32:26};
  braziers.set(type,art);return art
}
// Walk each exposed edge of a deck once per terrain revision. A light
// sits just inside each end. The same scan works on a north-south bridge.
let version=-1,field,furnaces;
function fixturesFor(ground){
  if(version===world.tileVersion&&field===ground)return furnaces;
  version=world.tileVersion;field=ground;furnaces=[];
  function add(x,y,i,type,dir,side,across=true){
    furnaces.push({x,y,i,type,dir,side,across,seed:i*4.717+2})
  }
  const {TC,TR,tiles}=world,T=FO.TILE,road=FO.terrainById.road.index;
  if(!FO.flags.coherence){
    const count=ground.scene===5?0:ground.storm?4:12;
    for(let i=0;i<count;i++){
      const [x,base]=fine.night.lamps[i],dir=i%2?-1:1,side=i%4<2?-1:1;
      const y=base+(ground.storm?40*side:0);
      if(tiles[world.tileIndex(x+dir*16,y-side*10)]===road)add(x,y,i,side<0?0:1,dir,side)
    }
  }else{
    const spans=new Int8Array(TC*TR);
    for(let k=0;k<tiles.length;k++){
      if(tiles[k]!==road)continue;
      const d=fine.terrain.deck(k%TC,floor(k/TC));
      if(d)spans[k]=d.across?1:-1
    }
    for(const across of [true,false])for(const side of [-1,1]){
      const width=across?TC:TR,height=across?TR:TC;
      for(let j=0;j<height&&furnaces.length<32;j++){
        let start=-1;
        for(let i=0;i<=width;i++){
          const k=across?j*TC+i:i*TC+j;
          if(i<width&&spans[k]===(across?1:-1)&&
             (j+side<0||j+side>=height||!spans[k+side*(across?TC:1)])){
            if(start<0)start=i;
            continue
          }
          if(start<0)continue;
          if(i-start>=3&&furnaces.length<32){
            const edge=side<0?j*T-3:(j+1)*T+4,inset=min(1.2,(i-start)*.22)*T;
            for(const dir of [1,-1]){
              const end=round(dir>0?start*T+inset:i*T-inset);
              add(across?end:edge,across?edge:end,furnaces.length,side<0?0:1,dir,side,across)
            }
          }
          start=-1
        }
      }
    }
  }
  fine.camp(ground).lamps.forEach(([x,y],i)=>add(x,y,i+12,2));
  return furnaces.sort((a,b)=>a.y-b.y)
}
const lit=[];let cursor=0,clock=0;
const gusts=[],rimLight=new WeakMap();
// Every impulse is local. A tight formation's leading edge and heavy
// strikes throw sparks downstream without changing terrain or pathfinding.
function gust(x,y,r,v){
  if(!(world.ground?.scene>=4)||gusts.length>=28)return;
  gusts.push({x,y,r,v,t:world.time})
}
FO.on('boom',(x,y,r)=>gust(x,y,r+110,1.3));
fine.action.onStrike((u,charged,d)=>{
  if(charged||d.r>=21)gust(u.x,u.y,d.r*2+80,charged?1.1:.72)
});
FO.on('land',u=>gust(u.x,u.y,58+2*u.def.r,.78));
function illuminate(c,t,visible){
  clock=t;cursor=0;lit.length=0;
  for(let j=gusts.length-1;j>=0;j--)if(world.time-gusts[j].t>.68||world.mode==='over')gusts.splice(j,1);
  const storm=world.ground.storm&&!reduced();
  for(const l of fixturesFor(world.ground)){
    const {x,y,i,type,seed}=l;
    if(!visible(x,y,180))continue;
    l.art=forge(type);
    const v=t+seed,b=flicker(t,i);
    let wind=.1+.09*sin(t*1.35+y*.014)+.065*cos(v*2.4);
    if(storm)wind+=.39+.12*cos(t*3.9-y*.009)+.09*sin(t*6.1+x*.023);
    let shock=0;
    if(!reduced()){
      for(const g of gusts){
        const d=Math.hypot(g.x-x,g.y-y),age=(world.time-g.t-d*.00085)/.46;
        if(age<0||age>1||d>=g.r)continue;
        const p=(1-d/g.r)*sin(PI*Math.sqrt(age))*g.v;
        wind+=(x>g.x?1:-1)*p;shock=max(shock,p)
      }
    }
    l.wind=wind;l.shock=shock;l.b=b;l.strength=type===1?.76:type===2?1.06:1;
    l.alpha=1;l.flare=0;lit.push(l)
  }
  // Scatter the light into the timber and grass. A darker, broad outer
  // pool makes the falloff visible even over saturated green turf.
  for(const l of lit){
    const {x,y,b,strength:s,art}=l;
    c.globalCompositeOperation='source-over';
    halo(c,x,y-5,126*s,94*s,'#d6481a',b*.43);
    c.globalCompositeOperation='lighter';
    halo(c,x,y-7,86*s,63*s,'#ff7616',b*.45);
    halo(c,x,y-art.lift,116*s,99*s,'#fc4c08',.18*b);
    if(l.type!==2)reflection(c,l,t);
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    rect(c,x-16,y-1,32,6,'#190f217a');
    rect(c,x-10,y+2,21,4,'#190f214a')
  }
}
function torch(c,x,y,h,t,seed,wind){
  fine.fire.flame(c,x,y,h,t,seed,wind);
  fine.fire.flame(c,x-6,y+1,h*.56,t,seed+5.2,wind)
}

// Mirror the actual grate and flame onto the nearest water. The upstream
// side of the bridge catches only the glow. On the downstream side the
// fire itself breaks into short gold strips in the moving current.
let lampCopy;
function reflection(c,l,t){
  const {x,y,i,b,art,wind,seed,shock,across}=l;
  const dir=across?l.dir:l.side,side=across?l.side:l.dir;
  const water=FO.terrainById.water.index,T=FO.TILE;
  const wet=(x,y)=>world.tiles[world.tileIndex(x,y)]===water;
  let start=x;
  while(abs(start-x)<68&&!wet(start,y+side*20))start+=4*dir;
  if(abs(start-x)>=68)return;
  const center=start+dir*15,storm=world.ground.storm;
  const pitch=storm?1.4:1,T0=floor(t*16)/16;
  const swell=fine.terrain.swell;
  c.save();c.beginPath();
  for(let j=floor((y+(side<0?-72:0))/T);j<=floor((y+(side<0?0:72))/T);j++){
    for(let k=floor((center-44)/T);k<=floor((center+44)/T);k++){
      if(world.tiles[j*world.TC+k]===water)c.rect(k*T,j*T,T,T)
    }
  }
  c.clip();c.imageSmoothingEnabled=false;
  halo(c,center,y+side*26,47,59,'#fc5916',.27*b);
  if(side>0){
    if(!lampCopy){
      const cv=document.createElement('canvas');cv.width=80;cv.height=88;
      lampCopy=cv.getContext('2d')
    }
    const g=lampCopy;
    g.clearRect(0,0,80,88);
    g.drawImage(art.back,17,42);
    torch(g,40,86-art.lift,art.height*(.95+.05*sin(t*9+i)+shock*.36),t,seed,wind);
    g.drawImage(art.front,17,42)
  }
  for(let j=0;j<27;j++){
    const q=j/27,yy=y+side*(6+j*2),wave=swell(center,yy,T0);
    const shift=round((4+6*q)*wave*pitch),X=center+shift;
    if(side>0){
      c.globalAlpha=(.44-.26*q)*(.88+.32*wave);
      c.drawImage(lampCopy.canvas,0,82-j*3,80,3,X-40,yy,80,wave<-.3?1:2)
    }
    const intensity=.53+.47*sin(t*2.1+i+j*5);
    const w=round((1+10*intensity)*(1-q*.72));
    c.globalAlpha=b*(1-q)*(side>0?.69:.57)*(.19+.76*intensity);
    if(w<3)continue;
    rect(c,X-w+sin(i+j*.83+t)*6,yy,w*1.9,j%3?2:1,'#ff8028');
    if(w>7)rect(c,X-w*.6,yy,w,1,'#ffd75b')
  }
  c.restore()
}
function brazier(c,l){
  const {x,y,i,art,seed,wind,shock,b,alpha}=l;
  const fire=fine.fire,sy=y-art.lift,h=art.height*(.95+.05*sin(clock*9+i)+shock*.36);
  c.save();c.imageSmoothingEnabled=false;c.globalAlpha=alpha;
  fire.soot(c,x,sy,h,clock,seed,wind+.03,.17);
  c.drawImage(art.back,x-23,y-44);
  const lean=wind+l.flare;
  fire.glow(c,x,sy-h*.3,h*1.46,.49*b);
  torch(c,x,sy,h,clock,seed,lean);
  c.drawImage(art.front,x-23,y-44);
  fire.sparks(c,x,sy,h,clock,seed,lean+.16,5);
  if(shock>.1){
    c.globalAlpha*=min(1,shock*2.4);
    fire.sparks(c,x,sy,h*1.25,clock*1.5,seed+2,lean+.45,10)
  }
  c.restore()
}
function fixtures(c,depth){
  while(cursor<lit.length&&lit[cursor].y<=depth)brazier(c,lit[cursor++])
}
// Loom the stripes and crest into columns of cloth so folds move through
// them and the tip can move independently of the pole.
function standard(c,x,y,d,t){
  const blue=d>0,col=blue?['#142149','#173e94','#285ecc','#4da1ff','#9fe6ff']:['#401739','#841e3c','#c6293f','#ef4944','#ffc275'];
  const crest=blue?['     *     ','    ***    ','*    *    *','**  ***  **',' *** * *** ','  *******  ','   ** **   ','    ***    ','     *     ']:
    ['     *     ',' *   *   * ',' ** *** ** ',' ********* ','  * *** *  ','  *******  ','  * *** *  ','    * *    ','   ** **   '];
  const storm=world.ground.storm;
  c.save();c.translate(x,y);c.scale((storm?1:d)*2,2);
  const box=(x,y,w,h,f)=>rect(c,x,y,w,h,f);
  box(-7,0,17,3,'#0a112a99');box(-2,-68,4,69,'#150e23');box(-1,-68,2,65,'#9f7048');box(0,-65,1,61,'#ffdf88');
  for(let i=0;i<=38;i++){
    const q=i/38,speed=storm?5.8:3, wave=sin(t*speed-i*.24+d), fold=cos(t*speed-i*.24+d);
    const k=fold<-.45?1:fold<.45?2:3;
    const sy=round(-60+q*(wave*(storm?4.4:3.3)+sin(t*4)*1.5)-sin(q*PI)*2);
    const h=round(27+2*sin(i*.7)-max(0,q-.35)*12);
    const torn=max(0,i-27);
    const len=h+(i%7===1?-round(torn*.44):0);
    box(i,sy-1,1,len+2,col[0]);box(i,sy,1,len,col[k]);box(i,sy,1,1,col[k+1]);
    box(i,sy+2,1,1,'#f8cb74');box(i,sy+len-2,1,1,'#e7a256');
    if(i>3&&i<26)for(let j=0;j<crest.length;j++)if(crest[j][floor((i-4)/2)]==='*')box(i,sy+5+j*2,1,2,k===1?'#f8ba63':'#fff0ad')
  }
  for(const i of [-62,-35]){box(-2,i,5,3,'#5b3928');box(-2,i,4,2,'#ffbd59')}
  for(let j=0;j<10;j++){
    const w=round(j<6?j*.5:(10-j)*.7);
    box(-w,-73+j,2*w+1,1,'#9c5d33');box(-w,-73+j,w+1,1,'#ffe79a')
  }
  box(-5,-4,10,5,'#282332');box(-4,-4,8,2,'#b56b37');box(-3,-4,6,1,'#ffe08e');
  c.restore()
}
// Keep the illumination on the same ground as the impact. Adjacent
// ticks of a breath weapon feed one patch instead of bleaching it white.
const P=fine.action.palette,chains=new WeakMap();
const tones={fire:P.fire,cold:P.frost,shock:P.arcane,water:P.frost,heal:P.grace,poison:P.venom,dust:P.earth};
function spill(x,y,key,power,r,delay=0){
  if(reduced()||world.mode!=='running')return;
  const k=floor(x/56)+8192*floor(y/56),old=magic.get(k);
  const now=world.time,life=key==='shock'?.245:key==='dust'?.22:.38;
  if(old&&old.power*(1-(now-old.t)/old.life)>power)return;
  if(!old&&magic.size>=64)magic.delete(magic.keys().next().value);
  magic.set(k,{x,y,color:tones[key],r,power,t:now+delay,life,art:fireLift})
}
function clear(){magic.clear();gusts.length=lit.length=0;active=false}
FO.on('start',clear);FO.on('reset',clear);FO.on('field',clear);
FO.on('hit',(v,n,u,o)=>{
  if(!v||n<5)return;
  const a=u?.def?.attack,el=FO.flags.coherence?o?.el:v.lastEl||a?.el;
  const key=tones[el]?el:!FO.flags.coherence&&a?.type==='zap'?'shock':n>=49?'dust':null;
  let delay=0;
  if(FO.flags.coherence){
    if(o?.chain!=null)delay=FO.chainDelay(o.chain)
  }else if(a?.type==='zap'&&key==='shock'){
    let chain=chains.get(u);
    if(!chain||chain.t!==world.time){
      chain={t:world.time,links:0};chains.set(u,chain)
    }
    delay=FO.chainDelay(chain.links++)
  }
  if(key)spill(v.x,v.y,key,min(1,.59+n*.008),min(140,78+n*.9),delay)
});
FO.on('heal',(u,target)=>{
  if(FO.flags.coherence)u=target||u;
  else if(u?.def?.attack?.type==='heal'&&u.target?.side===u.side)u=u.target;
  if(u)spill(u.x,u.y,'heal',.64,72)
});
FO.on('boom',(x,y,r,look)=>{
  const key=look==='ice'?'cold':tones[look]?look:look==='dirt'?'dust':null;
  if(key)spill(x,y,key,1,min(176,58+r*1.28))
});
// The contact shade under every fighter stays dark. This second,
// directional shadow follows the map's key light or a stronger local one.
const day={dx:74,dy:46,k:.54},moon={dx:-51,dy:31,k:.41};
const winter={dx:42,dy:45,k:.47};
function daylight(){
  switch(world.ground?.scene){
    case 0:return day;
    case 1:case 3:return moon;
    case 2:return winter;
    default:return world.ground?.scene>=4?null:day
  }
}
// Pack the silhouettes for this frame into one sheet. Project its dark
// copy onto the ground, then subtract a shifted copy for the lit edge.
// Keeping the two composites outside the fighter loop avoids a GPU flush
// per fighter. Leave a gutter for the two-pixel offset and cap the sheet.
let pass=0,mask,active=false;
const atlasWidth=768,atlasHeight=640;
const cast=[],clusters=new Map(),fireLift={lift:16};
// A spreading fire lights the edge facing the burning stand. Use one
// centre of heat per four-by-four group so the cost stays bounded.
function emitters(t,visible,c){
  if(!world.burning?.size&&!magic.size)return lit;
  const lights=lit.slice(),tile=FO.TILE,cols=world.TC;
  const night=world.ground?.scene>=4||world.ground?.scene===1;
  const energy=1-.45*(fine.vfx?.load||0);
  c.globalCompositeOperation='lighter';
  for(const [key,l] of magic){
    const q=(world.time-l.t)/l.life;
    if(q>=1||world.mode==='over'){magic.delete(key);continue}
    if(q<0||reduced()||!visible(l.x,l.y,l.r))continue;
    const k=l.power*(1-q)**2*energy;
    if(k<.03)continue;
    halo(c,l.x,l.y+4,l.r,l.r*.68,l.color[1],k*(night?.36:.26));
    l.b=k*1.38;
    if(l.b>.19&&lights.length<32)lights.push(l)
  }
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  if(!world.burning?.size)return lights;
  clusters.clear();
  for(const i of world.burning){
    const col=i%cols,row=floor(i/cols),x=(col+.5)*tile,y=(row+.5)*tile;
    if(!visible(x,y,150))continue;
    const key=(row>>2)*cols+(col>>2);
    let l=clusters.get(key);
    if(!l){
      if(lights.length>=48)continue;
      l={x:0,y:0,b:0,art:fireLift,heat:0};
      lights.push(l);clusters.set(key,l)
    }
    const b=min(1,world.fire[i])*flicker(t,i);
    l.heat+=b;
    if(l.heat>0){
      l.x+=(x-l.x)*b/l.heat;l.y+=(y-l.y)*b/l.heat;
      l.b=min(.96,l.heat*.74)
    }
  }
  return lights
}
function shade(c,visible,t){
  pass++;cast.length=0;active=false;
  const lights=emitters(reduced()?0:t,visible,c);
  const sun=daylight(),busy=world.units.length>200;
  if(!lights.length&&!sun)return;
  let x0=2,y0=2,row=0,edges=0;
  if(!mask){
    const cv=document.createElement('canvas');
    cv.width=atlasWidth;cv.height=atlasHeight;
    mask=cv.getContext('2d')
  }
  mask.clearRect(0,0,atlasWidth,atlasHeight);
  c.globalCompositeOperation='source-over';c.fillStyle='#11112b';
  for(const u of world.units){
    if(!u.alive||u.under||u.unseen||u.carried||u.def.grid||!visible(u.x,u.y,66))continue;
    const r=u.def.r,x=u.x,y=u.y+r*.73;
    let dx=0,dy=0,light,k=0;
    for(const l of lights){
      const a=x-l.x,b=y-l.y,d=a*a+b*b;
      const radius=l.r||146;
      if(d>=radius*radius)continue;
      const weight=(1-Math.sqrt(d)/radius)*l.b;
      if(weight>k){k=weight;dx=a;dy=b;light=l}
      if(l.art===fireLift)continue;
      if(abs(a)<r+10&&b<1&&b>-r-52)l.alpha=min(l.alpha,.54);
      if(d<2100&&u.moving&&!reduced()&&(world.mode==='running'||world.mode==='paused')){
        l.flare=max(-.51,min(.51,l.flare+max(-.3,min(.3,(u.vx||0)/310))*(1-d/2100)))
      }
    }
    const ambient=sun&&k<.25;
    if(ambient){k=sun.k;dx=sun.dx;dy=sun.dy}
    if(k<.04)continue;
    const d=Math.hypot(dx,dy)||1,ground=!u.swimming&&!u.def.flying&&!(u.z>0);
    if(!ambient&&ground){
      const reach=r*(.52+d/148);
      c.globalAlpha=.29*k;
      c.beginPath();c.ellipse(x+dx*reach/d,y+dy*reach/d,reach+r*.76,r*.56,Math.atan2(dy,dx),0,2*PI);c.fill()
    }
    if(k<.22||!fine.pose||busy&&r<20||!fine.has(u.def))continue;
    if(ambient&&(!ground||r<10))continue;
    if(!ambient)edges++;
    const tint=ambient?null:light.color?.[2]||'#ffac44';
    const ty=ambient?0:dy+light.art.lift-1.5*r;
    const p=fine.pose(u,t);
    if(x0+p.w+2>atlasWidth){x0=2;y0+=row+6;row=0}
    if(y0+p.h+2>atlasHeight)continue;
    const hit=rimLight.get(u)||{};
    Object.assign(hit,{x,y,p,dx,dy,d,k,ground,face:u.face,r,ty,tint,ambient,x0,y0,id:pass});
    rimLight.set(u,hit);cast.push(hit);
    mask.drawImage(p.cv,0,0,p.w,p.h,x0,y0,p.w,p.h);
    x0+=p.w+6;row=max(row,p.h)
  }
  if(!cast.length)return;
  mask.globalCompositeOperation='source-in';mask.fillStyle='#180e22';
  mask.fillRect(0,0,atlasWidth,atlasHeight);
  for(const {p,x,y,x0,y0,k,ground,r,d,dx,dy,face,ambient} of cast){
    if(!ground||r<10)continue;
    const scale=r*2.3/p.master,reach=ambient?.66:1;
    c.globalAlpha=.44*k;c.save();
    c.transform(face*scale*.82,0,-dx*scale/max(26,d)*.95*reach,-dy*scale/max(26,d)*.69*reach,x,y);
    c.imageSmoothingEnabled=false;
    c.drawImage(mask.canvas,x0,y0,p.w,p.h,p.left,p.top,p.w,p.h);c.restore()
  }
  // Only local lights draw a bright rim. Daylight needs the shadow
  // alone, so skip the edge composite on most frames.
  if(!edges){mask.globalCompositeOperation='source-over';return}
  active=true;
  mask.globalCompositeOperation='destination-out';
  for(const {p,x0,y0,dx,ty,face,ambient} of cast){
    if(ambient)continue;
    const a=1.65/(Math.hypot(dx,ty)||1);
    mask.drawImage(p.cv,0,0,p.w,p.h,x0+round(dx*face*a),y0+round(ty*a),p.w,p.h)
  }
  // Source-atop tints one packed sprite at a time without clearing
  // neighbouring masks, unlike a per-sprite source-in.
  mask.globalCompositeOperation='source-atop';
  for(const {p,x0,y0,tint} of cast){
    if(!tint)continue;
    mask.fillStyle=tint;mask.fillRect(x0,y0,p.w,p.h)
  }
  mask.globalCompositeOperation='source-over'
}
function rim(c,u,p,z){
  if(!active)return;
  const h=rimLight.get(u);
  if(!h||h.ambient||h.id!==pass||h.p!==p)return;
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=min(.78,.81*h.k);
  c.drawImage(mask.canvas,h.x0,h.y0,p.w,p.h,p.left*z,p.top*z,p.w*z,p.h*z);c.restore()
}
function ground(c,clock,visible){
  const night=world.ground?.scene>=4,t=reduced()?0:clock;
  c.save();
  lit.length=0;
  if(night){
    illuminate(c,t,visible);
    for(const [x,y,d] of fine.camp(world.ground).standards)standard(c,x,y,d,t);
  }
  shade(c,visible,clock);
  if(night){
    c.globalCompositeOperation='lighter';
    for(let i=0;i<18;i++){
      const x=(i*413+t*(8+i%5))%2000-290,y=(i*9)%5*170+60+sin(t*.46+i)*14;
      if(visible(x,y,280))halo(c,x,y,200+70*sin(i),23+9*cos(i),'#6fb9df',.064)
    }
  }
  c.restore()
}
function air(c,clock,visible){
  const night=world.ground?.scene>=4,t=reduced()?0:clock;
  c.save();
  if(night){
    c.globalCompositeOperation='lighter';
    for(let i=0;i<(world.ground.storm?16:134);i++){
      const a=t*.54+i*1.37,x=(i*778.93)%1740-170+cos(a)*17,y=(i*193.4)%880+sin(a*1.4)*13-10;
      const pulse=sin(t*1.6+i*11);
      if(pulse<-.42||!visible(x,y,12))continue;
      const col=world.ground.scene===5?'#ff7432':i%3?'#8dffb1':'#ffe378',p=(.28+.66*pulse)*(1-.65*(fine.vfx?.load||0));
      halo(c,x,y,13,13,col,p*.32);
      c.globalAlpha=p;rect(c,x-1,y-1,2,2,col)
    }
  }
  c.restore()
}
fine.light={ground,air,fixtures,rim};
})(window.FO);
