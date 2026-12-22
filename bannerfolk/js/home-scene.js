// The title screen's picture. Your company halts on a ridge at first light:
// home and its windmill behind them, the enemy's host and your next boss ahead.
// It is painted on one small canvas, so a scene pixel is a whole number of
// screen pixels and the fighters keep the size they were drawn at.
// js/home.js owns the menu and tells this file what to show.
(function (FO) {
'use strict';
if (!FO.flags.home || !FO.fine) return;
const {round:q,floor,ceil,max,min,sin,cos,abs,exp,PI}=Math;
const fine=FO.fine, reduced=matchMedia('(prefers-reduced-motion: reduce)');
const list=s=>s.split(' ').map(c=>'#'+c);

// One light for each kind of field in discovery-fields.js, so the picture is
// set where your game is. Ramps run from the top of the sky down, and from
// the lit turf down.
const lands=[
  {name:'autumn',drift:'leaves',
    sky:list('21163a 321c48 4d2652 6f3155 943f52 b9524a d66d48 ea8e4e f6b05f ffce7a ffe49d fff2c0'),
    sun:list('fffbe2 fff0b8 ffd98c'),cloud:list('5c3158 8a4458 c0624f ee9650 ffd083'),
    rock:list('56305a 7a4058 b8604f e89a5c ffdc9c'),haze:'#f0a060',far:'#7d4260',host:'#47284f',edge:'#ffb765',
    home:list('402c4c 62384a 8c4d44'),homeEdge:'#ffc66c',tree:list('4b2740 8c3c3a cb6239 f6a64e'),
    turf:list('ffe08a e0a04e b8703e 8c4f3c 663c40 4a3040 35273c 271f35 1b182c 131322'),flower:list('ffe29a ff8a4a ffd05c')},
  {name:'fen',drift:'fireflies',night:true,
    sky:list('0a1026 0d1732 112244 173154 1e4264 275672 336c7f 47858a 659f94 8eba9f b6d2ac d8e6be'),
    sun:list('fdfff2 e9f6df c6e6d2'),cloud:list('16304c 21485f 35687a 64989a a9cfb4'),
    rock:list('18324c 21465c 356a76 639a94 bfdcbc'),haze:'#6fa79a',far:'#24505f',host:'#142a40',edge:'#a5dcb4',
    home:list('142c3c 1b4048 2a5a55'),homeEdge:'#a4d8a6',tree:list('0f2434 19404a 2f6a5e 7fb98a'),
    turf:list('c9eeb0 7cb98c 4e9079 35706c 27555e 1d4150 173143 112437 0d1a2b 0a1322'),flower:list('d8fff0 9ff0d2 f6ffc4')},
  {name:'snow',drift:'snow',
    sky:list('17264d 203664 2d4c80 40669a 5a82ae 799dc0 9ab7d0 bacdd9 d8dbd8 f0dfca fbe4c0 fff1d6'),
    sun:list('ffffff fff5dc ffe6bd'),cloud:list('5b7da8 86a5c4 b7cbd9 ecdfd2 fff4e2'),
    rock:list('3d5a88 5c7fa8 8fb0cb dfe6ea ffffff'),haze:'#d5d6d2',far:'#6d8fb3',host:'#3d5782',edge:'#fff0d4',
    home:list('4b6e98 7499bd a9c6db'),homeEdge:'#ffffff',tree:list('22395c 31557a 5787a5 f3fbff'),
    turf:list('ffffff e2eff7 bcd5e8 8fb1d0 6790b8 4a6d98 36527b 273e61 1a2c49 121f36'),flower:list('ffffff e4f3ff ffffff')},
  {name:'meadow',drift:'motes',
    sky:list('151a40 1d2352 2b2d64 423774 62437e 88527f ad647b ce7b72 e8976c f8b872 ffd588 ffeba9'),
    sun:list('fffbe6 fff1b9 ffdc8e'),cloud:list('5f4680 8f5e8a c98383 f5b98b ffe4b0'),
    rock:list('55427a 765288 b47388 eba487 ffdfb4'),haze:'#f0b083',far:'#6d5084',host:'#3c3168',edge:'#ffbf80',
    home:list('274759 325f5b 4d7b55'),homeEdge:'#e6cd76',tree:list('1a3646 2b574e 4b8251 adbd5c'),
    turf:list('ffe98c b4c75a 78a44e 4c844c 32664a 244d4b 1b3945 15293b 101e32 0c1628'),flower:list('ff5a4c fff3d7 ffce5a')}
];

// The wordmark, as in css/wordmark.svg.
const wordmark=[
  '######........................................ooooooo.....................',
  '#######.......................................ooooooo.....................',
  '##...##...###...##...##.##...##.######.#####..oo......ooooo..oo....oo...oo',
  '##...##..#####..###..##.###..##.######.######.oo.....ooooooo.oo....oo..ooo',
  '######..###.###.####.##.####.##.##.....##..##.oooooo.oo...oo.oo....oo.ooo.',
  '#######.##...##.#######.#######.#####..######.oooooo.oo...oo.oo....ooooo..',
  '##...##.#######.##.####.##.####.#####..######.oo.....oo...oo.oo....ooooo..',
  '##...##.#######.##..###.##..###.##.....##.##..oo.....oo...oo.oo....oo.ooo.',
  '#######.##...##.##...##.##...##.######.##.###.oo.....ooooooo.ooooo.oo..ooo',
  '######..##...##.##...##.##...##.######.##..##.oo......ooooo..ooooo.oo...oo'];
// Capitals on a grid of five by seven. Each number is one row of bits.
const type={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],
  E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[7,2,2,2,2,2,7],
  J:[7,2,2,2,18,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],
  O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],
  T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],
  Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],0:[14,17,17,17,17,17,14],1:[2,6,2,2,2,2,7],2:[14,17,1,6,8,16,31],
  3:[30,1,1,14,1,1,30],4:[17,17,17,31,1,1,1],5:[31,16,30,1,1,17,14],6:[14,16,16,30,17,17,14],7:[31,1,2,4,4,4,4],
  8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],'·':[0,0,0,1,0,0,0],'-':[0,0,0,7,0,0,0],"'":[1,1,0,0,0,0,0],' ':[0,0,0,0,0,0,0]};
const wide=k=>'I1'.includes(k)||k==='-'?3:"·'".includes(k)?1:k===' '?3:5;
const measure=s=>[...s].reduce((n,k)=>n+wide(k)+1,-1);
// Hand each lit pixel of a line of type to a painter.
function letters(text,dot) {
  let x=0;
  for (const k of text) {
    const w=wide(k), rows=type[k]||type[' '];
    rows.forEach((bits,y)=>{for (let i=0;i<w;i++) if (bits>>(w-1-i)&1) dot(x+i,y);});
    x+=w+1;
  }
  return x-1;
}
// The same capitals for the menu's own buttons.
function lettering(text) {
  let d='';
  const t=text.toUpperCase(), w=letters(t,(x,y)=>{d+='M'+x+' '+y+'h1v1h-1z';});
  return `<svg aria-hidden="true" class="hm-type" viewBox="0 0 ${w} 7" style="--w:${w}" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
}

function sheet(w,h) {
  const cv=document.createElement('canvas');
  cv.width=max(1,ceil(w)); cv.height=max(1,ceil(h));
  const c=cv.getContext('2d');
  c.imageSmoothingEnabled=false;
  return c;
}
function rect(c,x,y,w,h,ink) {c.fillStyle=ink;c.fillRect(q(x),q(y),w,h);}
function line(c,x0,y0,x1,y1,ink,r=1) {
  const n=max(1,ceil(max(abs(x1-x0),abs(y1-y0))));
  for (let i=0;i<=n;i++) rect(c,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,r,r,ink);
}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function mix(a,b,k) {
  const x=rgb(a), y=rgb(b);
  return '#'+x.map((v,i)=>q(v+(y[i]-v)*k).toString(16).padStart(2,'0')).join('');
}
const pack=h=>{const [r,g,b]=rgb(h);return (0xff000000|b<<16|g<<8|r)>>>0;};
// Paint a layer a pixel at a time. The painter returns a packed colour or 0.
function pixels(c,w,h,at) {
  const im=c.createImageData(w,h), out=new Uint32Array(im.data.buffer);
  for (let y=0,i=0;y<h;y++) for (let x=0;x<w;x++,i++) out[i]=at(x,y);
  c.putImageData(im,0,0);
}
// The picture keeps its own dice: the battles' random numbers are not touched.
const dice=n=>()=>{n=Math.imul(n^n>>>15,0x2c1b3c6d)+0x9e3779b9|0;let x=n^n>>>13;x=Math.imul(x,0x5bd1e995);return ((x^x>>>15)>>>0)/4294967296;};
const hash=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296;};
function noise(x,y=0) {
  const a=floor(x), b=floor(y), s=x-a, t=y-b, u=s*s*(3-2*s), v=t*t*(3-2*t);
  const top=hash(a,b)*(1-u)+hash(a+1,b)*u, low=hash(a,b+1)*(1-u)+hash(a+1,b+1)*u;
  return top*(1-v)+low*v;
}
const grain=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(n=>(n+.5)/16);
const dither=(x,y)=>grain[(y&3)*4+(x&3)];

const cv=document.createElement('canvas');
cv.className='hm-scene';
cv.setAttribute('aria-hidden','true');
const ctx=cv.getContext('2d');
let S=3, W=0, H=0, R=0, tall=false, land=lands[3], art=null, show=null, began=0, last=-1;
let layers={}, crew=[], clouds=[], flags=[], blades=[], specks=[], flock=[], mill, smoke=[], act=null, nextAct=5;

// The lines the picture hangs on.
const crest=x=>R+2.2*sin(x*.031+.5)+1.3*sin(x*.083+2)+(tall?5:13)*Math.pow(abs(2*x/W-1),3.2);
const homeAt=()=>tall?.17:.135, hostAt=()=>tall?.86:.88;
const rise=()=>tall?66:40;
function homeHill(x) {
  const d=(x-W*homeAt())/(tall?W*.42:W*.2);
  return R+10-(rise()+6)*exp(-d*d*(d>0?1.1:.35))+1.4*sin(x*.13);
}
function hostHill(x) {
  const k=1/(1+exp(-(x-W*(tall?.6:.68))/(tall?9:13)));
  return R+8-(rise()+12)*k+1.7*sin(x*.07+1)+sin(x*.19);
}

function paintSky() {
  const c=sheet(W,H), ramp=land.sky.map(pack), n=ramp.length-1, low=R-rise()*.55;
  const sx=art.sunX, sy=art.sunY;
  pixels(c,W,min(H,R+20),(x,y)=>{
    const k=min(1,y/low), dx=x-sx, dy=(y-sy)*1.25, far=Math.sqrt(dx*dx+dy*dy);
    // Light pools around the sun and lies in long level bands.
    const band=.55*(noise(x*.011+7,y*.16)-.5)*k;
    const v=n*Math.pow(k,tall?1.45:1.3)+band*2+3.1*exp(-far/(tall?26:38))*(land.night?1:.9);
    return ramp[max(0,min(n,floor(v+.5+(dither(x,y)-.5)*.55)))];
  });
  const rnd=dice(land.night?9:31);
  for (let i=0;i<(land.night?W*.5:W*.16);i++) {
    const x=floor(rnd()*W), y=floor(rnd()*low*(land.night?.75:.34));
    rect(c,x,y,1,1,mix(land.sky[2],'#ffffff',.25+.6*rnd()));
    if (land.night && i%17===0) {rect(c,x-1,y,3,1,'#cfeee0');rect(c,x,y-1,1,3,'#cfeee0');rect(c,x,y,1,1,'#ffffff');}
  }
  const r=land.night?11:tall?13:15;
  for (let y=-r-3;y<=r+3;y++) for (let x=-r-3;x<=r+3;x++) {
    const d=Math.hypot(x,y);
    if (d<r-1.2) rect(c,sx+x,sy+y,1,1,land.sun[0]);
    else if (d<r+.3) rect(c,sx+x,sy+y,1,1,land.sun[1]);
    else if (d<r+2.6 && dither(x&3,y&3)<.5) rect(c,sx+x,sy+y,1,1,land.sun[2]);
  }
  if (land.night) for (const [x,y,r] of [[-4,-3,2],[3,2,3],[2,-6,1],[-5,4,1],[6,-2,1]])
    for (let j=-r;j<=r;j++) for (let i=-r;i<=r;i++) if (i*i+j*j<=r*r) rect(c,sx+x+i,sy+y+j,1,1,land.sun[2]);
  layers.sky=c.canvas;
}
// Heaped clouds, lit along the side that faces the sun.
function cloud(w,h,seed) {
  const side=ceil(h*.8), c=sheet(w+2*side,h+8), rnd=dice(seed), puffs=[], ink=land.cloud.map(pack);
  for (let i=0;i<9;i++) {
    const k=(i+.5)/9, r=h*(.24+.3*sin(PI*k))*(.75+.5*rnd());
    puffs.push([side+w*(.08+.84*k),4+h-r*.75,r]);
  }
  pixels(c,w+2*side,h+8,(x,y)=>{
    if (y>h+2) return 0;
    let top=-9, hit=null;
    for (const [px,py,r] of puffs) {
      const dx=(x-px)/1.35, dy=y-py, d=r-Math.hypot(dx,dy);
      if (d>0 && d>top) {top=d;hit=[dx/r,dy/r];}
    }
    if (!hit) return 0;
    const base=max(0,(y-h*.55)/(h*.45));
    const v=2.1+1.5*hit[0]-1.25*hit[1]-1.3*base+(dither(x,y)-.5)*.8;
    return ink[max(0,min(4,floor(v)))];
  });
  return c.canvas;
}
function peak(c,px,top,base,left,right,seed) {
  const [shade,mid,lit,snow,bright]=land.rock, h=base-top, cap=h*(land.name==='snow'?.62:.34);
  for (let d=0;d<h;d++) {
    const y=top+d, k=d/h;
    const ridge=px+5*(noise(d*.13,seed)-.5)*min(1,d/6)+d*.12*(noise(d*.05,seed+4)-.5);
    const a=px-d*left-5*(noise(d*.21,seed+1)-.35)*k-2, b=px+d*right+5*(noise(d*.19,seed+2)-.35)*k+2;
    for (let x=floor(max(0,a));x<min(W,b);x++) {
      const side=x>ridge, u=side?(x-ridge)/max(1,b-ridge):(ridge-x)/max(1,ridge-a);
      const gully=noise(u*4.6+seed*3,d*.055+(side?0:9));
      let ink=side?(gully>.6?mid:lit):(gully>.66?mid:shade);
      if (d<cap*(.55+.9*noise(x*.24,seed+7))) ink=side?(gully>.64?snow:bright):(gully>.58?snow:mix(mid,snow,.35));
      const fog=max(0,(k-.42)*1.25)+(dither(x,y)-.5)*.2;
      rect(c,x,y,1,1,fog>.62?mix(ink,land.haze,.85):fog>.4?mix(ink,land.haze,.62):fog>.18?mix(ink,land.haze,.38):mix(ink,land.haze,.16));
    }
  }
}
function paintFar() {
  const c=sheet(W,H), base=R-rise()*.45, u=tall?1.12:1;
  const row=tall?[[.02,60,.8,.9],[.3,82,.72,.86],[.56,58,.9,.8],[.98,62,.85,.8]]
    :[[.01,56,.95,.9],[.2,78,.8,.95],[.36,54,.9,.9],[.5,70,.85,.9],[.62,46,1,1],[1,60,.9,.9]];
  row.map((p,i)=>[...p,i]).sort((a,b)=>b[1]-a[1]).forEach(([x,h,l,r,i])=>peak(c,q(W*x),q(base-h*u),q(base+14),l,r,i*5+3));
  // Two lines of wooded hills in the haze.
  for (const [n,up,amp,k] of [[0,.62,7,.58],[1,.36,6,.3]]) {
    const ink=mix(land.far,land.haze,k), edge=mix(ink,land.edge,.4);
    for (let x=0;x<W;x++) {
      const y=q(R-rise()*up-amp*(noise(x*.027+n*31,n)+.6*sin(x*.021+n*2))-1.6*noise(x*.6,n+3));
      rect(c,x,y,1,R+12-y,ink);
      rect(c,x,y,1,1,edge);
      for (let j=3;j<22;j+=1) if (dither(x,y+j)<(j-4)/34) rect(c,x,y+j,1,1,mix(ink,land.haze,.3));
    }
  }
  layers.far=c.canvas;
}
function tree(c,x,y,r,kind=0) {
  const [a,b,m,l]=land.tree;
  if (kind===1) {                       // a cypress or a fir
    for (let j=0;j<r*3.4;j++) {
      const w=max(1,q(land.name==='snow'?(j%5)/2+j*.26:min(r*.62,1+j*.32)*(j>r*2.9?.7:1)));
      rect(c,x-w,y-r*3.4+j,w*2+1,1,b); rect(c,x-w,y-r*3.4+j,max(1,w-1),1,a);
      if (j%3!==1) rect(c,x+w-1,y-r*3.4+j,1,1,land.name==='snow'?l:m);
    }
    rect(c,x,y-1,1,2,a);
    return;
  }
  rect(c,x-1,y-r,2,r+1,a);
  const lobes=[[0,-r*1.5,r],[-r*.7,-r*1.05,r*.72],[r*.75,-r*1.1,r*.7]];
  for (const [ox,oy,s] of lobes) for (let j=-ceil(s);j<=s;j++) for (let i=-ceil(s);i<=s;i++) {
    if (i*i+j*j>s*s+.5) continue;
    const v=(i*.8-j)/s+(dither(x+ox+i&3,y+oy+j&3)-.5)*.9;
    rect(c,x+ox+i,y+oy+j,1,1,v>.85?l:v>.05?m:v>-.6?b:a);
  }
}
function cottage(c,x,y,flip) {
  const roof=land.name==='snow'?['#c9deec','#ffffff']:['#7c3340','#c65a3e'], wall=land.night?['#4a4a5c','#6d6a72']:['#a27760','#efc892'];
  rect(c,x-7,y-6,14,7,wall[0]);rect(c,x+(flip?-7:1),y-6,6,7,wall[1]);
  for (let j=0;j<6;j++) {rect(c,x-9+j,y-7-j,18-2*j,1,roof[0]);rect(c,x+1,y-7-j,8-j,1,roof[1]);}
  rect(c,x-4,y-4,2,3,'#ffd873');rect(c,x+3,y-3,2,4,'#4a2c3c');rect(c,x-6,y-15,2,5,wall[0]);
  smoke.push([x-5,y-16]);
}
function tower(c,x,y) {
  // Whitewashed courses under a tiled cap. The sails turn, so they come later.
  const lit=land.night?list('3f5563 5c7c80 8fb3a6 c9e2c4'):land.name==='snow'?list('7f92ae b3c2d0 e6dfd6 fff8ea'):list('7b5668 b17f70 eebb88 ffe6b4');
  for (let j=0;j<34;j++) {
    const w=q(6+j*.13);
    for (let i=-w;i<=w;i++) {
      const v=(i+w)/(2*w);
      rect(c,x+i,y-33+j,1,1,lit[v<.22?0:v<.48?1:v<.82?2:3]);
      if ((j%5===0) && (i+j)%4!==0 && v<.82) rect(c,x+i,y-33+j,1,1,lit[v<.3?0:1]);
    }
  }
  rect(c,x-2,y-7,5,8,'#3a2536');rect(c,x-1,y-6,3,7,'#5b3440');
  for (const [i,j] of [[-1,-19],[2,-27]]) {rect(c,x+i,y+j,2,3,land.night?'#ffd76e':'#3a2536');}
  const roof=land.name==='snow'?list('5b7598 b8d0e2 ffffff'):list('6c2c3c b94a38 f58a4a');
  for (let j=0;j<11;j++) {
    const w=q(9.5*Math.sqrt(max(0,(j+1)/11)));
    rect(c,x-w,y-44+j,2*w+1,1,roof[0]);rect(c,x-w+2,y-44+j,2*w-1,1,roof[1]);rect(c,x+q(w*.35),y-44+j,max(1,q(w*.6)),1,roof[2]);
  }
  rect(c,x-10,y-33,21,1,'#4a2636');
  rect(c,x,y-47,1,3,'#4a2636');
  mill={x:x+1,y:y-37};
}
// Read the sails back from where each pixel would sit on an unturned arm, so
// every angle stays crisp.
function sails(c,x,y,turn) {
  // A quarter turn looks like none at all, so forty drawings cover every angle.
  const step=((floor(turn/(PI/2)*40)%40)+40)%40, n=27;
  const key='sail'+step;
  if (layers[key]) {c.drawImage(layers[key],x-n-1,y-n-1);return;}
  const out=c, ox=x, oy=y, g=sheet(2*n+3,2*n+3);
  c=g; x=y=n+1; turn=step*PI/80;
  const cloth=land.night?list('5f8184 a9cdbd dcefd2'):list('c98f58 ffe0a0 fff7d8'), spar='#53303a';
  for (let j=-n;j<=n;j++) for (let i=-n;i<=n;i++) {
    if (i*i+j*j>n*n) continue;
    for (let k=0;k<4;k++) {
      const a=turn+k*PI/2, u=i*cos(a)+j*sin(a), v=-i*sin(a)+j*cos(a);
      if (u<1 || u>n-1) continue;
      if (abs(v)<.72) {rect(c,x+i,y+j,1,1,spar);break;}
      if (u>6 && v>0 && v<6.6) {
        const lath=floor(u)%5===0 || v>5.7;
        rect(c,x+i,y+j,1,1,lath?cloth[0]:v<2.4?cloth[2]:cloth[1]);
        break;
      }
    }
  }
  rect(c,x-2,y-2,5,5,spar);rect(c,x-1,y-1,3,3,'#ffbe58');rect(c,x-1,y-1,2,1,'#fff2c5');
  layers[key]=g.canvas;
  out.drawImage(g.canvas,ox-n-1,oy-n-1);
}
function paintMid() {
  const c=sheet(W,H), rnd=dice(77);
  smoke=[]; flags=[];
  // The valley floor: strips of field, a river that holds the sky, mist.
  const floorY=x=>R-rise()*.2-2*noise(x*.04,8);
  for (let x=0;x<W;x++) {
    const y=q(floorY(x));
    for (let j=0;y+j<R+14;j++) {
      const strip=noise(x*.05+j*.22,floor(j/4)+20);
      const ink=mix(mix(land.home[1],land.far,.45),land.haze,.34-.012*j);
      rect(c,x,y+j,1,1,strip>.62?mix(ink,land.homeEdge,.16):strip<.35?mix(ink,land.host,.2):ink);
    }
  }
  const bend=W*(tall?.5:.6);
  for (let j=0;j<26;j++) {
    const y=q(R-rise()*.2)+j, w=1+j*.55, x=bend+9*sin(j*.24)*(1+j*.05);
    rect(c,x-w,y,q(2*w),1,land.sky[j%4===1?9:10]);
    rect(c,x-w,y,1,1,land.sky[7]);
  }
  // The enemy, drawn up along the far hill.
  const dark=land.host, back=mix(dark,land.haze,.2);
  for (let x=q(W*(tall?.36:.55));x<W;x++) {
    const y=q(hostHill(x));
    for (let j=0;y+j<R+14;j++) {
      const k=j/(rise()+8)+(dither(x,y+j)-.5)*.12;
      rect(c,x,y+j,1,1,k<.05?land.edge:k<.12?mix(dark,land.edge,.3):k<.5?dark:k<.75?mix(dark,land.haze,.16):mix(dark,land.haze,.34));
    }
  }
  const from=W*(tall?.6:.675);
  const chief=FO.units[show.boss], part=chief?min(34,chief.r*.95):0;       // the front rank parts around him
  for (const [rank,down] of [[0,0],[1,9]]) for (let x=from+rank*7;x<W+4;x+=(rank?9.5:7)+rnd()*2.5) {
    if (!rank && abs(x-W*hostAt())<part) continue;
    const y=q(hostHill(x)+down), ink=mix(dark,'#0a0a1c',rank?.5:.2), lit=mix(ink,land.edge,rank?.42:.7), i=q(x), kind=rnd();
    rect(c,i-1,y-5,3,4,ink);rect(c,i-1,y-1,1,2,ink);rect(c,i+1,y-1,1,2,ink);     // body and legs
    rect(c,i-1,y-8,2,2,ink);rect(c,i-1,y-8,1,1,lit);rect(c,i-2,y-5,1,3,lit);     // helm and shield, facing us
    if (kind<.5) {const n=5+floor(rnd()*3);rect(c,i+2,y-7-n,1,7+n,ink);rect(c,i+2,y-8-n,1,2,lit);}
    else if (kind<.62) rect(c,i-2,y-9,4,1,ink);
    if (kind>(rank?.93:.86)) {rect(c,i+2,y-18,1,18,ink);flags.push([i+2,y-18,rnd()*9]);}
  }
  // A camp behind them.
  for (const f of tall?[.98]:[.735,.955]) {
    const x=q(W*f), y=q(hostHill(x));
    for (let j=0;j<9;j++) {rect(c,x-j,y-9+j,2*j+1,1,mix(dark,land.haze,.12));rect(c,x-j,y-9+j,max(1,j-2),1,mix(dark,land.edge,.4));}
  }
  // Home.
  for (let x=0;x<W*(tall?.85:.56);x++) {
    const y=q(homeHill(x));
    for (let j=0;y+j<R+16;j++) {
      const v=j*.05+1.1*noise(x*.05,(y+j)*.09)+(dither(x,y+j)-.5)*.5;
      rect(c,x,y+j,1,1,j<1?land.homeEdge:v<.75?land.home[2]:v<1.75?land.home[1]:land.home[0]);
    }
    if (x%2 && noise(x*.3,2)>.5) rect(c,x,y-1,1,1,land.homeEdge);
  }
  const at=(f,d=0)=>{const x=q(W*f);return [x,q(homeHill(x))+d];};
  const spots=tall?[[.42,5,3],[.02,4,6],[.36,3,9]]:[[.245,5,3],[.012,5,3],[.285,4,6],[.055,4,9],[.33,3,8]];
  for (const [f,r,d] of spots) {const [x,y]=at(f,d);tree(c,x,y,r);}
  for (const [f,r,d] of tall?[[.005,4,2],[.3,4,3]]:[[.035,4,2],[.05,3,3],[.225,4,2],[.36,3,6]]) {const [x,y]=at(f,d);tree(c,x,y,r,1);}
  if (!tall) cottage(c,...at(.2,7));
  cottage(c,...at(tall?.31:.082,tall?12:9),true);
  tower(c,...at(homeAt(),2));
  layers.mid=c.canvas;
}
function paintRidge() {
  const c=sheet(W,H), ramp=land.turf.map(pack), steps=[1,3,7,13,21,32,46,64,90], rnd=dice(5), ink=land.turf;
  const tops=Array.from({length:W},(_,x)=>q(crest(x)));
  const tone=(x,d)=>{
    const v=d*(1.3-.6*noise(x*.024+3,d*.05))+(dither(x,d)-.5)*(3+d*.16)*(d>2?1:0);
    let i=0; while (i<steps.length && v>=steps[i]) i++;
    return i;
  };
  pixels(c,W,H,(x,y)=>{const d=y-tops[x];return d<0?0:ramp[tone(x,d)];});
  // Grass in clumps, stones, and whatever is in flower.
  for (let i=0;i<W*2.1;i++) {
    const x=floor(rnd()*W), d=floor(Math.pow(rnd(),2)*(tall?74:60)), y=tops[x]+d, k=max(0,tone(x,d)-1), n=2+floor(rnd()*3);
    rect(c,x,y-n,1,n,ink[k]);
    if (rnd()<.7) {rect(c,x-1,y-n+1,1,n-1,ink[min(9,k+1)]);rect(c,x-2,y-n+1,1,1,ink[min(9,k+1)]);}
    if (rnd()<.7) {rect(c,x+1,y-n+1,1,n-1,ink[k]);rect(c,x+2,y-n,1,1,ink[k]);}
  }
  for (let x=0;x<W;x++) if (rnd()<.42) rect(c,x,tops[x]-1-floor(rnd()*2.2),1,3,rnd()<.5?ink[0]:ink[1]);
  for (let i=0;i<W*.03;i++) {
    const x=floor(rnd()*W), d=4+floor(rnd()*22), y=tops[x]+d, w=3+floor(rnd()*5), k=tone(x,d);
    const rock=[land.rock[0],land.rock[1],land.rock[2]].map(s=>mix(s,ink[min(9,k+1)],.35+d*.02));
    rect(c,x,y-1,w,2,rock[0]);rect(c,x+1,y-2,w-2,2,rock[1]);rect(c,x+floor(w/2),y-3,max(1,w-3),1,rock[2]);rect(c,x+w-2,y-2,1,1,rock[2]);
  }
  if (land.name!=='snow') for (let i=0;i<W*.2;i++) {
    const x=floor(rnd()*W), d=floor(rnd()*rnd()*24), y=tops[x]+d-3, hue=land.flower[floor(rnd()*3)];
    rect(c,x,y,1,4,ink[3]);
    rect(c,x-1,y-1,3,1,hue);rect(c,x,y-2,1,1,hue);if (rnd()<.4) rect(c,x,y-1,1,1,'#fff6d0');
  }
  layers.ridge=c.canvas;
  // Tall stalks close to us, thickest in the corners.
  blades=[];
  for (let i=0;i<W*(tall?.75:.62);i++) {
    const front=i>W*.24, k=rnd(), x=k<.5?W*2*k*k*.9:W-W*2*(1-k)*(1-k)*.9;
    const near=Math.pow(abs(2*x/W-1),front?2.6:1.8);
    blades.push({x,front,h:(front?4:9)+rnd()*7+near*(tall?26:front?44:58)*(.4+.6*rnd()),lean:(x<W/2?1:-1)*(3+rnd()*9)*(rnd()<.8?1:-1),seed:rnd()*6,
      ink:front?mix(land.turf[9],'#04070f',.45):land.turf[7],lit:front?land.turf[7]:land.turf[5],ear:rnd()<(front?.16:.3)});
  }
  blades.sort((a,b)=>a.front-b.front||b.h-a.h);
}

const plain=(def,tick)=>({def,unit:null,team:0,tick,time:tick/24,stride:0,gait:0,walk:0,swing:0,hit:0,breath:0,variant:0,
  face:1,aimY:0,alt:false,recoil:0,backhit:false,brace:0,drive:0});
// Stand the company along the crest, its banner in the middle.
function muster() {
  const bearer=FO.unitList.find(d=>d.bannerId===show.banner)||FO.units.bearer;
  const size=d=>{                       // the width of the body, not of a wing or a spear
    const p=fine.still(d);
    return max(19,min(d.r*2.1,p.w));
  };
  const room=tall?W*.88:W*.46, picked=[bearer];
  let used=size(bearer);
  for (const id of show.crew) {
    const d=FO.units[id];
    if (!d || d.bannerId || !fine.has(d) || used+size(d)>room || picked.length>8) continue;
    picked.push(d); used+=size(d);
  }
  const row=[picked[0]];
  picked.slice(1).forEach((d,i)=>i%2?row.unshift(d):row.push(d));
  const gap=min(9,(room-used)/max(1,row.length-1));
  let x=W*(tall?.48:.475)-(used+gap*(row.length-1))/2;
  crew=row.map((def,i)=>{
    const w=size(def), u={def,x:x+w/2,w,wait:.12*(row.length-i)+.1*(i%2),seed:i*7+3};
    x+=w+gap;
    return u;
  });
  clouds=[];
  const rnd=dice(12), low=R-rise()-26;
  for (let i=0;i<(tall?4:6);i++) {
    const w=q((tall?46:64)*(.6+.9*rnd())), h=q(w*(.24+.1*rnd()));
    clouds.push({art:cloud(w,h,i*13+4),x:W*((i+.3+.4*rnd())/(tall?3.2:5)),y:q(low*(.5+.42*rnd()))-(i%2?6:0),v:.5+.9*rnd()});
  }
  flock=Array.from({length:7},(_,i)=>({x:-i*7-(i%2)*3,y:(i%2?1:-1)*i*2.2,seed:rnd()*3}));
  specks=Array.from({length:land.drift==='snow'?q(W*.32):land.drift==='leaves'?22:26},()=>({x:rnd()*W,y:rnd(),v:.5+rnd(),seed:rnd()*7}));
}
function standing(u,t) {
  const T=1.9+u.wait, k=min(1,t/T);
  if (k<1 && !reduced.matches) {        // the last steps up to the crest
    const left=1-k, off=74*Math.pow(left,1.5), pace=74*1.5*Math.sqrt(left)/T;
    const phase=-off*.64/(4+u.def.r*.8)+u.seed;
    const stride=fine.stride({def:u.def,phase});
    const tick=floor(t*24)+u.seed;
    return {x:u.x-off,pose:fine.frame(u.def,{...plain(u.def,tick),walk:q(4*min(1,pace/26))/4,gait:((q(stride*16/PI)%32)+32)%32,stride})};
  }
  if (act && act.u===u) {
    const {lead,recover}=fine.rhythm(u.def), age=t-act.at;
    if (age<lead+recover) return {x:u.x,pose:fine.previewPose(u.def,.76+age)};
    act=null;
  }
  const s=plain(u.def,reduced.matches?0:floor(t*24)+u.seed);
  if (u.def.bannerId) s.walk=.42;       // the wind is up: the cloth streams
  return {x:u.x,pose:fine.frame(u.def,s)};
}
const stage={};
function company(c,t) {
  const h=150, top=R-126;
  stage.c=stage.c&&stage.c.canvas.width===W?stage.c:sheet(W,h);
  const g=stage.c;
  g.globalCompositeOperation='source-over';
  g.clearRect(0,0,W,h);
  const order=[...crew].sort((a,b)=>!!b.def.bannerId-!!a.def.bannerId||b.def.r-a.def.r);
  for (const u of order) {
    const {x,pose}=standing(u,t), y=q(crest(x))+1+(u.def.r<20&&!u.def.bannerId&&u.seed%2?2:0);
    if (!pose) continue;
    const w=u.def.r*1.9;
    // The sun is low and ahead, so shadows fall long and behind.
    for (let j=0;j<4;j++) rect(c,x-w*.5-7-j*4,y-1+j,q(w+6-j*2),1,'#0a122a'+['70','60','48','28'][j]);
    const lift=u.def.flying?6+q(2*sin(t*2+u.seed)):0;
    g.drawImage(pose.cv,0,0,pose.w,pose.h,q(x+pose.left),y+pose.top-top-lift,pose.w,pose.h);
    u.box=[q(x-u.w/2),y-u.def.r*2.6,u.w,u.def.r*2.7];
  }
  g.globalCompositeOperation='source-atop';
  const warm=g.createLinearGradient(0,0,0,h);
  warm.addColorStop(.35,land.edge+(land.night?'12':'20'));warm.addColorStop(.72,land.edge+'08');warm.addColorStop(.86,land.turf[6]+'66');
  g.fillStyle=warm;g.fillRect(0,0,W,h);
  c.drawImage(g.canvas,0,top);
}
// What waits at the end of the road stands over its own army, seen through
// miles of air.
const loomed=new WeakMap();
// A man-sized boss is drawn twice as tall. Corners are cut as they grow, so the
// outline stays as fine as everything round it.
function loom(pose) {
  if (pose.h>46 || pose.w>56) return pose;
  let cv=loomed.get(pose.cv);
  if (!cv) {
    const w=pose.w, h=pose.h, from=sheet(w,h), to=sheet(w*2,h*2);
    from.drawImage(pose.cv,0,0,w,h,0,0,w,h);
    const a=new Uint32Array(from.getImageData(0,0,w,h).data.buffer), out=to.createImageData(w*2,h*2), b=new Uint32Array(out.data.buffer);
    const at=(x,y)=>x<0||y<0||x>=w||y>=h?0:a[y*w+x];
    for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
      const p=at(x,y), n=at(x,y-1), s=at(x,y+1), e=at(x+1,y), l=at(x-1,y), i=y*4*w+x*2;
      b[i]=l===n&&l!==s&&n!==e?n:p;b[i+1]=n===e&&n!==l&&e!==s?e:p;
      b[i+2*w]=s===l&&s!==e&&l!==n?l:p;b[i+2*w+1]=e===s&&e!==n&&s!==l?s:p;
    }
    to.putImageData(out,0,0);
    loomed.set(pose.cv,cv=to.canvas);
  }
  return {cv,left:pose.left*2,top:pose.top*2,w:pose.w*2,h:pose.h*2};
}
function giant(c,t) {
  const def=FO.units[show.boss];
  if (!def || !fine.has(def)) return;
  const pose=loom(fine.frame(def,plain(def,reduced.matches?0:floor(t*8)*3))), w=pose.w+4, h=pose.h+4;
  stage.b=stage.b&&stage.b.canvas.width===w&&stage.b.canvas.height===h?stage.b:sheet(w,h);
  const g=stage.b;
  const cut=(ink,dx,dy)=>{
    g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);
    g.save();g.translate(w,0);g.scale(-1,1);
    g.drawImage(pose.cv,0,0,pose.w,pose.h,2,2,pose.w,pose.h);g.restore();
    g.globalCompositeOperation='source-atop';g.fillStyle=ink;g.fillRect(0,0,w,h);
    const x=q(W*hostAt())-pose.left-pose.w-2, y=q(hostHill(W*hostAt()))+3+pose.top-2-(def.flying?4+q(2*sin(t*1.3)):0);
    c.drawImage(g.canvas,x+dx,y+dy);
  };
  cut(land.edge,-1,-1);cut(land.edge,-1,0);
  const air=stage.b.createLinearGradient(0,0,0,h);
  air.addColorStop(0,mix(land.host,land.haze,.02)+'e6');air.addColorStop(.6,mix(land.host,land.haze,.14)+'ec');air.addColorStop(1,mix(land.host,land.haze,.5)+'f8');
  cut(air,0,0);
}

function flag(c,x,y,w,h,t,inks) {
  for (let i=0;i<w;i++) {
    const s=sin(i*.62-t*7), dy=q(s*min(1,i/4)*1.1), notch=i>w-4?i-(w-4):0;
    rect(c,x+i,y+dy+notch,1,h-2*notch>0?h-2*notch:1,inks[s>.45?2:s<-.45?0:1]);
  }
}
function logo(c,t) {
  const k=art.logoK, x0=art.logoX, y0=art.logoY;
  if (!layers.logo) {
    const g=sheet(74*k+8,10*k+12), solid=(x,y)=>wordmark[y]?.[x] && wordmark[y][x]!=='.';
    const put=(ox,oy,ink)=>{for (let y=0;y<10;y++) for (let x=0;x<74;x++) if (solid(x,y)) rect(g,x*k+ox,y*k+oy,k,k,typeof ink==='string'?ink:ink(x,y));};
    const shade='#140f2c';
    for (let j=0;j<=k+3;j++) for (const i of [2,3,4,5,6]) put(i,2+j,shade);
    for (let j=k;j>0;j--) put(4,4+j,(x,y)=>wordmark[y][x]==='o'?'#a8432f':'#9a5a62');
    const cream=list('fffef2 fffae6 fff3d7 fce3bc f2c99c'), gold=list('fff0a8 ffdd7c ffc65a f9a645 e98338');
    put(4,4,(x,y)=>(wordmark[y][x]==='o'?gold:cream)[min(4,floor(y/2))]);
    for (let y=0;y<10;y++) for (let x=0;x<74;x++) if (solid(x,y)) {
      const o=wordmark[y][x]==='o';
      if (!solid(x,y-1)) rect(g,x*k+4,y*k+4,k,1,o?'#fff8cf':'#ffffff');
      if (!solid(x,y+1)) rect(g,x*k+4,y*k+k+3,k,1,o?'#d2662f':'#d9a184');
    }
    layers.logo=g.canvas;
  }
  // The F is a flagstaff.
  const fx=x0+4+46*k, top=y0+4-6*k, cloth=show.cloth;
  rect(c,fx-1,top-1,k+2,6*k+4,'#140f2c');
  rect(c,fx,top,k,6*k+1,'#e98338');rect(c,fx,top,1,6*k+1,'#ffdd7c');
  rect(c,fx-1,top-3,k+2,3,'#140f2c');rect(c,fx,top-3,k,2,'#fff0a8');
  const n=q(8.5*k), hgt=q(3.6*k);
  flag(c,fx+k-1,top,n+2,hgt+2,t,['#140f2c','#140f2c','#140f2c']);
  flag(c,fx+k,top+1,n,hgt,t,[cloth[1],cloth[3],cloth[4]]);
  c.drawImage(layers.logo,x0,y0);
  if (show.best) {
    const s=show.best.toUpperCase(), w=measure(s), x=q(W/2-w/2), y=y0+11*k+10;
    letters(s,(i,j)=>rect(c,x+i-1,y+j-1,3,4,'#140f2c'));
    letters(s,(i,j)=>rect(c,x+i,y+j,1,1,'#ffe2a6'));
  }
}
// The first choice is stitched on the company's own cloth, strung between two
// poles in the grass.
function cloth(c,t,b) {
  const {x,y,w,h}=b, f=show.cloth, hot=b.hot;
  const id=[w,h,show.main,show.sub,show.banner,hot].join();
  if (layers.clothId!==id) {
    const g=sheet(w,h+4);
    rect(g,0,0,w,h,f[hot?3:2]);
    for (let j=0;j<h;j++) for (let i=0;i<w;i++) if (dither(i,j)<(j/h-.45)*.9) rect(g,i,j,1,1,f[hot?2:1]);
    rect(g,0,0,w,1,f[4]);rect(g,0,h-1,w,1,f[0]);
    const trim=['#b9722d','#f7bf55','#ffe796'];
    for (const j of [2,h-4]) {rect(g,0,j,w,1,trim[1]);for (let i=0;i<w;i+=2) rect(g,i,j+(j===2?1:-1),1,1,trim[i%4?0:1]);}
    for (let i=0;i<w;i+=3) {rect(g,i,h,2,2,trim[1]);rect(g,i,h+2,1,1,trim[0]);}
    const big=measure(show.main)*2+1, x0=q((w-big)/2), y0=q((h-(show.sub?24:14))/2)+(show.sub?0:0);
    // Letters ride the cloth whole. Its folds never cut through them.
    layers.words=[];
    const stitch=(text,x,y,k,paint)=>{
      for (const a of text) {
        if (a!==' ') {const s=sheet(wide(a)*k+1,7*k+2);paint(s,a);layers.words.push([s.canvas,x,y]);}
        x+=(wide(a)+1)*k;
      }
    };
    stitch(show.main,x0,y0,2,(s,a)=>{
      letters(a,(i,j)=>rect(s,i*2,j*2+1,3,3,f[0]));
      letters(a,(i,j)=>rect(s,i*2,j*2,3,2,j<3?'#fffdf0':'#ffeec6'));
    });
    if (show.sub) stitch(show.sub,q((w-measure(show.sub))/2),y0+17,1,(s,a)=>{
      letters(a,(i,j)=>rect(s,i,j+1,1,1,f[0]));
      letters(a,(i,j)=>rect(s,i,j,1,1,'#ffdc86'));
    });
    const seal=FO.bannerArt?.seal?.(show.banner), side=(w-big)/2;
    if (seal && side>25) seal.sigil.forEach((row,j)=>[...row].forEach((k,i)=>{
      if (k==='.') return;
      const yy=(show.sub?y0-1:q((h-seal.sigil.length)/2))+j, ink=seal.thread[min(5,+k)];
      rect(g,q(side/2-9)+1+i,yy,1,1,ink);rect(g,w-q(side/2-9)-2-i,yy,1,1,ink);
    }));
    layers.cloth=g.canvas; layers.clothId=id;
  }
  rect(c,x+3,y+h+4,w-6,2,'#060b1a55');
  const speed=hot?3.4:2, hold=i=>min(1,min(i,w-1-i)/16);
  const swell=i=>q(hold(i)*(1.1*sin(i*.06-t*speed)+.45*sin(i*.03-t*speed*.7)));
  for (let i=0;i<w;i++) {
    const dy=swell(i), slope=cos(i*.06-t*speed)*hold(i);
    c.drawImage(layers.cloth,i,0,1,h+4,x+i,y+dy,1,h+4);
    if (abs(slope)>.6) rect(c,x+i,y+dy,1,h,slope>0?'#fff0c41c':'#0a082426');
  }
  for (const [s,i,j] of layers.words) c.drawImage(s,x+i,y+j+swell(i+s.width/2));
  for (const px of [x-3,x+w]) {
    rect(c,px-1,y-8,5,h+20,'#160f24');
    rect(c,px,y-7,3,h+19,'#5c302a');rect(c,px,y-7,2,h+19,'#96472f');rect(c,px,y-7,1,h+19,'#dc9a58');
    rect(c,px-1,y-12,5,5,'#160f24');rect(c,px,y-12,3,4,'#f9c55d');rect(c,px,y-12,2,2,'#fff6cb');rect(c,px+1,y-14,1,2,'#f9c55d');
    for (const j of [3,h-5]) rect(c,px-1,y+j,5,2,'#f9c55d');
    for (let i=-3;i<6;i++) rect(c,px+i,y+h+10-(i*7&3),1,4+(i*7&3),land.turf[i&1?6:5]);
  }
}
function drift(c,t) {
  for (const p of specks) {
    if (land.drift==='snow') {
      const y=(p.y*H+t*(9+9*p.v))%H, x=(p.x+6*sin(t*.7+p.seed)-t*5*p.v+9*W)%W;
      rect(c,x,y,p.v>1.1?2:1,p.v>1.1?2:1,p.v>1.1?'#ffffff':'#dcecf7');
    } else if (land.drift==='leaves') {
      const y=(p.y*H+t*8*p.v)%(H*.9), x=((p.x-t*16*p.v+5*sin(t+p.seed))%W+W)%W, flat=sin(t*4*p.v+p.seed)>0;
      rect(c,x,y,flat?3:2,flat?1:2,land.tree[p.seed>3.5?2:3]);
    } else {
      const glow=.5+.5*sin(t*(land.night?1.7:.8)*p.v+p.seed*3), y=R-(land.night?46:52)+p.y*(land.night?58:50)-5*sin(t*.35*p.v+p.seed), x=((p.x+t*2.4*p.v)%W+W)%W;
      if (glow<.35) continue;
      const ink=land.night?'#e9ff9e':'#ffe9a8';
      rect(c,x,y,1,1,ink+(glow>.75?'ff':'99'));
      if (land.night && glow>.75) {rect(c,x-1,y,3,1,ink+'55');rect(c,x,y-1,1,3,ink+'55');}
    }
  }
}
function paint(t) {
  const c=ctx;
  c.imageSmoothingEnabled=false;
  c.drawImage(layers.sky,0,0);
  for (const k of clouds) c.drawImage(k.art,q((k.x+t*k.v)%(W+k.art.width*2)-k.art.width),k.y);
  // A skein of birds crosses now and then.
  const fly=(t*13+W*.2)%(W*3), by=q(R*.5);
  for (const b of flock) {
    const x=q(fly+b.x), y=q(by+b.y+3*sin(t*.5)), up=floor(t*5+b.seed*3)%3;
    rect(c,x,y,1,1,land.host);
    rect(c,x-1,y-(up?1:0),1,1,land.host);rect(c,x+1,y-(up?1:0),1,1,land.host);
    rect(c,x-2,y-(up===1?2:up?1:-1),1,1,land.host);rect(c,x+2,y-(up===1?2:up?1:-1),1,1,land.host);
  }
  c.drawImage(layers.far,0,0);
  giant(c,t);
  c.drawImage(layers.mid,0,0);
  for (const [x,y,s] of flags) flag(c,x+1,y,8,5,t*.8+s,['#6b1c3c','#b4304a','#e2584e']);
  for (const [x,y] of smoke) for (let i=0;i<9;i++) {
    const k=(t*.16+i/9)%1, r=1+floor(k*3.4);
    rect(c,x+k*13+2*sin(k*7+t*.4),y-k*26,r,r,mix(land.home[2],land.haze,.55)+(k>.65?'44':k>.3?'77':'aa'));
  }
  if (mill) sails(c,mill.x,mill.y,t*.42+.5);
  c.drawImage(layers.ridge,0,0);
  company(c,t);
  grass(t);
  c.drawImage(layers.grass.canvas,0,0);
  if (art.button) cloth(c,t,art.button);
  drift(c,t);
  logo(c,t);
}
// The wind moves the near grass twelve times a second, as it does the fighters.
function grass(t) {
  const beat=floor(t*12), c=layers.grass||=sheet(W,H);
  if (layers.beat===beat) return;
  layers.beat=beat; t=beat/12;
  c.clearRect(0,0,W,H);
  for (const b of blades) {
    const blow=1.6*sin(t*1.5+b.x*.045)+.8*sin(t*2.7+b.seed);
    for (let j=0;j<b.h;j++) {
      const k=j/b.h, x=b.x+(b.lean+blow)*k*k, w=b.front?(k<.35?3:k<.72?2:1):k<.4?2:1;
      rect(c,x,H-j,w,1,b.ink);
      if (k>.3 && k<.95) rect(c,x+w-1,H-j,1,1,b.lit);
      if (b.ear && j>b.h-7) {rect(c,x-1+(j&1),H-j,2,1,b.lit);rect(c,x+(j&1),H-j,1,1,b.front?land.turf[4]:land.turf[3]);}
    }
  }
}

// js/home.js measures the menu and hands over its box in screen pixels.
function layout({vw,vh,nav,button,best}) {
  const dpr=window.devicePixelRatio||1;
  tall=vw/vh<.95;
  const want=tall?min(vw/188,vh/330):min(vh/262,vw/400);
  S=max(ceil(dpr),q(want*dpr))/dpr;
  if (S<1.5) S=ceil(1.5*dpr)/dpr;
  W=ceil(vw/S); H=ceil(vh/S);
  const need=nav/S;
  R=q(max(H*.36,min(H*(tall?.6:.655),H-need-(H<230?16:24))));
  art={sunX:q(W*(tall?.6:.7)),sunY:q(R-rise()-(tall?22:17))};
  const k=!tall&&W>=360&&R>=140?3:2;
  art.logoK=k; art.logoX=q((W-74*k)/2)-4;
  const free=R-rise()-(tall?46:R>=140?44:30);
  art.logoY=q(max(6*k+6,6*k+(free-6*k-10*k-(best?14:0))*.5));
  art.button=null;
  cv.width=W; cv.height=H;
  Object.assign(cv.style,{width:W*S+'px',height:H*S+'px'});
  const top=R+(H-R-need)*(tall?.4:.46);
  return {s:S,top:q(max(R+(H<230?9:14),min(H-need-4,top)))*S};
}
FO.homeScene={
  canvas:cv, measure, lettering, layout,
  // show: land, crew, banner, boss, main, sub, best. button: its box in screen pixels.
  set(next,button) {
    show=next;
    land=lands[show.land]||lands[3];
    show.cloth=FO.bannerArt?.seal?.(show.banner)?.field||list('451d3a 692239 91253a b52e3f d34346 f47250');
    art.button={x:q(button.x/S),y:q(button.y/S),w:q(button.w/S),h:q(button.h/S),hot:false};
    layers={}; act=null; mill=null;
    paintSky(); paintFar(); paintMid(); paintRidge(); muster();
    last=-1;
  },
  hot(on) {if (art?.button) {art.button.hot=on;last=-1;}},
  // Begin the arrival again. Without it a redraw keeps the company standing.
  begin(now) {began=now;nextAct=5;},
  arrived(now) {began=now-9;},
  frame(now) {
    if (!show || !W) return;
    const t=reduced.matches?9:max(0,now-began), tick=floor(t*30);
    if (tick===last) return;
    last=tick;
    if (!reduced.matches && t>nextAct && !act) {
      act={u:crew[floor(hash(tick,3)*crew.length)],at:t};
      nextAct=t+3.5+4*hash(tick,8);
    }
    paint(t);
  },
  // A tap on one of the company has them show their stroke.
  poke(px,py,now) {
    const x=px/S, y=py/S, u=[...crew].reverse().find(({box:b})=>b && x>=b[0] && x<b[0]+b[2] && y>=b[1] && y<b[1]+b[3]);
    if (u && !reduced.matches) act={u,at:max(0,now-began)};
    return !!u;
  },
  // Leave a copy behind that fades over whatever opens next.
  fade() {
    if (reduced.matches || !W) return;
    const c=sheet(W,H), out=c.canvas;
    c.drawImage(cv,0,0);
    out.className='hm-scene hm-fade'; out.setAttribute('aria-hidden','true');
    Object.assign(out.style,{width:cv.style.width,height:cv.style.height});
    return out;
  },
  get scale() {return S;}, get land() {return land.name;}
};
})(window.FO);
