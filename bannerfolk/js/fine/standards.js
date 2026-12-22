// The company colours. The seal is stitched into the cloth, so its highlights
// and shadows travel with the same folds in portraits, on the road and in combat.
(function (FO) {
'use strict';
if (!FO.flags.banners || !FO.fine) return;
const {round:q,max,min,sin,cos,abs,floor,PI}=Math;
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const ramp=s=>s.split(' ').map(c=>'#'+c);
const gold=ramp('8e5040 bf762d e29a36 f9c55d ffe291 fff6cb');
const pearl=ramp('6e6497 828ebc a8bddd d6e6ed f8f3e0 fffcf2');
const wood=ramp('342032 5c302a 96472f bc7746 f2bf73 ffe6aa');
// The fly is cut by hand, one horizontal row at a time. A separate mask
// for each device leaves air between the oak's limbs and the wolf's jaws.
// Values on the seal go from shade (1) to a linen glint (5).
const seals={
  oak:{
    field:ramp('132834 134338 166241 26804a 409e53 83be5b'),
    thread:ramp('8a672b c39631 e8bc40 f5da67 fff19e fffbd7'),
    fly:[31,31,30,30,29,29,29,29,30,30,31,31,30,30,29,29,29,30,30,31,31],
    apex:['..4','.454','35533','34521','.331','..1'],
    sigil:[
      '.......454',
      '...454455553454',
      '..45554444445553',
      '..44443333334442',
      '.454...434...454',
      '45554..434..45554',
      '344443..3..344443',
      '.33..43.4.34..33',
      '......34443',
      '.......453',
      '.......453',
      '.......453',
      '......34543',
      '....3344.4443',
      '...432..3..234',
    ]},
  horn:{
    field:ramp('451d3a 692239 91253a b52e3f d34346 f47250'),thread:gold,
    fly:[35,34,33,32,31,30,29,28,27,26,25,26,27,28,29,30,31,32,33,34,35],
    apex:['5.......5','45..5..54','.4555554','..33333','...121'],
    sigil:[
      '.............54',
      '.............554',
      '............4343',
      '...........45.34',
      '..........454.343',
      '.........4554.244',
      '54......45534.242',
      '444....445534..43',
      '.3444442453334.32',
      '..34443553422..2',
      '...33333321.4',
      '.....2222...4',
      '......4....4',
      '.......4334',
      '........32',
    ]},
  phoenix:{
    field:ramp('521531 801e36 b52b2b d74420 f15d22 ff952f'),thread:ramp('b53529 e56021 ffad24 ffd646 ffee82 fffbcb'),
    fly:[35,33,31,30,29,30,31,32,31,29,27,27,28,29,30,29,27,26,27,30,32],
    apex:['...5','..45','.354.3','355443','34553','.331'],
    sigil:[
      '5...............5',
      '54.......54....45',
      '455.....455...554',
      '.4554..45.3.4554',
      '..4455444.45544',
      '43..445444544..34',
      '.445..44544..544',
      '..3455445445543',
      '....345555543',
      '.....3455543',
      '....34.454.43',
      '...34..454..43',
      '......34543',
      '.....34.4.43',
      '.......343',
    ]},
  wolf:{
    field:ramp('101c32 142e48 184765 1e6483 2982a0 56aecc'),thread:pearl,
    fly:[25,26,27,28,29,30,31,32,33,34,35,34,33,32,31,30,29,28,27,26,25],
    apex:['5....5','44..44','354453','.3542','..22'],
    sigil:[
      '.....5....5',
      '.....55..45',
      '....45554554',
      '...4554434553',
      '..445544444553',
      '.344444454.4555',
      '34434434555.35554',
      '..33444445555444',
      '.334345544444',
      '334.345544.3344',
      '34..3445555334',
      '...33454.332',
      '..33344',
      '..23.34',
      '......3',
    ]},
  raven:{
    field:ramp('141127 24193e 3d245e 593483 754a9b 9a66b9'),
    thread:ramp('664198 9561bd b790e5 d9b9ff f3deff fff5fa'),
    fly:[34,32,33,31,30,31,30,28,31,33,32,30,28,27,29,31,30,27,28,27,29],
    apex:['..5','.454','35543','.443','..2','..3'],
    sigil:[
      '.....45555',
      '...455544443',
      '..45554.4544445',
      '.4554444443555444',
      '.454444333.....33',
      '.3444433',
      '34444444...5',
      '344444443.54',
      '.34433344344',
      '.333433344443',
      '..33.43334443',
      '...3..43.3343',
      '...2...33..33',
      '........23..3',
      '.........2',
    ]},
  lantern:{
    field:ramp('162338 184053 16576a 17747b 289997 63beb0'),thread:gold,
    fly:[30,30,29,28,29,30,29,28,29,30,29,28,29,30,29,28,29,30,29,30,30],
    apex:['..44','.45.4','.4..3','..43','.5453','..31'],
    sigil:[
      '.......44',
      '......4..4',
      '.......44',
      '......4554',
      '....45555543',
      '...3444444443',
      '....4..5...3',
      '.5..4..54..3..5',
      '454.4.4554.3.454',
      '.4..4.4554.3..4',
      '....3.3443.3',
      '....34444443',
      '...4555555443',
      '....34444432',
      '......3442',
    ]},
  storm:{
    field:ramp('171b46 202e66 2b459d 3864cc 528de4 7fc3fa'),
    thread:ramp('4686c4 52b4dc 62dcec a8f5fc e5ffff fffffc'),
    fly:[35,33,32,30,29,28,27,26,30,33,31,30,28,27,26,25,27,30,29,28,27],
    apex:['...5','..54','.54','45544','..43','.3'],
    sigil:[
      '........455555',
      '.......455554',
      '......455554',
      '......45554',
      '.....45554',
      '....45554',
      '...455555555555',
      '..344445555554',
      '.......455554',
      '......455554',
      '......45544',
      '.....4554',
      '....4554',
      '...454',
      '..44',
    ]}
};
const styles=Object.keys(seals);
const clamp=x=>max(0,min(1,x));
const level=n=>max(0,min(5,n));
const tau=PI*2, steps=24;
function canvas(w,h) {
  const cv=document.createElement('canvas');
  cv.width=w;cv.height=h;
  const c=cv.getContext('2d');
  c.imageSmoothingEnabled=false;
  return c;
}
function rect(c,x,y,w,h,ink) {
  c.fillStyle=ink;
  c.fillRect(q(x),q(y),w,h);
}
function line(c,x0,y0,x1,y1,ink,r=1) {
  const n=max(1,abs(x1-x0),abs(y1-y0));
  for(let i=0;i<=n;i++)rect(c,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,r,r,ink);
}
// Only the cloth is cached. Staff joints and hands stay locked to the pose.
// The weave hangs down at rest, then the two free ends stream out under load.
// Each fold has a lit shoulder, a dark return and a narrow reflected glint.
const cache=new Map();
// A spent Regroup frays the fly and opens two long rents. Cut the rows
// before folding so the torn tips still tuck behind the cloth in a turn.
const tornFly=[1,1,3,6,11,12,7,4,3,3,5,8,11,16,12,8,6,5,9,10,14];
function silk(id,frame,speed,flash,veteran,turn,torn) {
  const key=[id,frame,speed,flash,+veteran,turn,+torn].join(':');
  if(cache.has(key))return cache.get(key);
  const c=canvas(42,38), {field,thread,fly,sigil}=seals[id];
  const edge=['wolf','storm','raven'].includes(id)?pearl:gold;
  const phase=frame*tau/steps, wind=speed*.5;
  const hinge=[35,28,20,13,8][turn];
  for(let x=1;x<=35;x++) {
    const d=x/35, wave=phase-6.8*d, tip=sin(2*wave+2.4*d);
    // As the carrier turns the fly first folds over the front of the
    // cloth, then back again. Only the facing side catches the light.
    const pleat=floor((x-1)/hinge), col=pleat%2 ? (pleat+1)*hinge-x+1 : x-pleat*hinge;
    const bow=q(d*((1-wind)*3.4-1.8*wind+d*((2.45+wind)*sin(wave)+1.5*tip))+pleat);
    const lit=sin(wave+1.23)+.26*cos(2*wave-.25)+.2*cos(d*19);
    const ridge=lit<-.82?-2:lit<-.06?-1:lit<.6?0:1;
    const glint=flash&&abs(x-3-flash*7)<5;
    const offset=(glint?2:flash?1:0)-(pleat%2);
    for(let y=0;y<21;y++) {
      const fx=fly[y]-x-(torn?tornFly[y]:0);
      if(fx<0)continue;
      const half=min(y,20-y),near=x<=2,turn=half===0||fx===0;
      const crease=q(d*(y-10)*(sin(wave-.3)*.085+wind*.04));
      const i=sigil[y-3]?.[id==='storm'?22-x:x-6];
      const wash=clamp((y-16)/4);
      let ink=field[level(3+ridge+offset+(y<3?1:0)-(near?1:0)-q(wash))];
      if(torn && fx===0){
        ink=field[level((y%3===0?4:1)+ridge)];
      }else if(i&&i!=='.'){
        ink=thread[level(+i+min(0,ridge+1)+offset)];
      }else if(turn||half===1&&x%5===0&&veteran){
        ink=field[level((y<10?4:1)+ridge+offset)];
      }else if(half===1||fx===1||x===2){
        ink=edge[level(3+ridge+(y<10?1:0)+offset)];
      }else if((x===4||x===23&&fx>=3)&&(half===3||half===10)){
        ink=thread[level(4+ridge+offset)];
      }else if(half===2&&x<24){
        ink=field[level(1+ridge+offset)];
      }else if(fx<=3&&veteran){
        ink=gold[level(3+ridge)];
      }
      // Column compression on a turning fold. Adjacent pixels still touch.
      const cy=9+y+bow+crease;
      const next=q(d*(y-9)*(sin(wave-.3)*.085+wind*.04));
      rect(c,36-col,cy,1,next>crease&&y<20?2:1,ink);
    }
  }
  // One gilded corner and an embroidered double edge after the first boss.
  if(veteran)for(let k=0;k<5;k++)rect(c,35-k,9,1,5-k,gold[5-k]);
  if(cache.size>=280)cache.delete(cache.keys().next().value);
  cache.set(key,c.canvas);
  return c.canvas;
}
const ties=['d73c49 ff7661','236cc7 68d4ff','20895c 50edbc','da8229 ffdf58'].map(ramp);
function finial(c,id,x,y,phase,flash) {
  const {apex,thread}=seals[id],h=apex.length;
  const lead=floor(max(...apex.map(k=>k.length))/2);
  for(let row=0;row<h;row++){
    const pixels=apex[row];
    for(let i=0;i<pixels.length;i++)if(pixels[i]!=='.')
      rect(c,x+i-lead,y-h+row,1,1,thread[level(+pixels[i]+(flash?1:0))]);
  }
  for(const [n,col] of [[-1,2],[0,5],[1,1]])rect(c,x-2,y+n,5,1,gold[col]);
  rect(c,x-1,y,1,1,'#fffce8');
  if(flash||phase===0){
    rect(c,x-2,y-h,5,1,'#ffefba');
    rect(c,x,y-h-2,1,5,'#fffdf3');
  }
}
// The pennon and narrow team ribbons are tied to the staff at two points,
// independent from the movement of the free edge.
function standard(c,id,x,y,baseX,baseY,t,speed=0,team,flash=0,veteran=false,turn=0,charge=0,torn=false,portrait=false) {
  const frame=reduced?.matches?6:(floor(t*steps*.67)%steps+steps)%steps;
  const phase=frame*tau/steps;
  const ribbon=ties[team]||[seals[id].field[2],seals[id].field[5]];
  const dir=(baseX-x)/(baseY-y);
  const sx=k=>q(x+dir*k);
  // Light and shadow travel down opposite edges of the pole.
  for(let j=0;j<=baseY-y;j++){
    const xx=sx(j);
    rect(c,xx-1,y+j,3,1,wood[0]);rect(c,xx-1,y+j,2,1,wood[2]);
    rect(c,xx-1,y+j,1,1,j%11<8?wood[4]:wood[3]);
    if(j%13===7)rect(c,xx-1,y+j,2,1,wood[1]);
  }
  const silkX=x;
  c.drawImage(silk(id,frame,speed,flash,veteran,turn,torn),silkX-36,y-8);
  for(const j of [2,10,19]) {
    const xx=sx(j);
    line(c,silkX,y+j,xx+1,y+j,gold[2],2);
    line(c,silkX,y+j,xx+1,y+j,gold[4]);
  }
  const tx=sx(21),ty=y+21;
  for(let i=1;i<=16;i++){
    const u=i/16,off=sin(2*phase-u*6)*u*1.1;
    for(let j=0;j<2;j++){
      const py=q(ty+u*(5+j*3-speed*2+turn*1.3)+off+j);
      const px=tx-q(i*(1-turn*.2));
      rect(c,px,py,1,i<15?2:1,ribbon[0]);
      rect(c,px,py,1,1,j===0?ribbon[1]:gold[3]);
    }
  }
  rect(c,tx-2,ty-1,5,4,ribbon[0]);rect(c,tx-2,ty-1,4,2,ribbon[1]);
  rect(c,tx-1,ty,2,2,gold[4]);
  if(veteran){
    // Twin golden spurs and the hanging diamond awarded at the gate.
    for(const side of [-1,1]) {
      line(c,x+2*side,y,x+5*side,y-2,gold[4]);
      line(c,x+4*side,y-1,x+5*side,y-4,gold[3]);
    }
    for(let j=0;j<6;j++){
      const a=tx+1-j+q(2*sin(phase)*j/5);
      rect(c,a,ty+j,1,1,gold[3]);
      if(j===5){
        rect(c,a-2,ty+j+1,5,3,gold[2]);
        rect(c,a-1,ty+j,3,5,gold[4]);
        rect(c,a-1,ty+j+1,3,2,ribbon[1]);
        rect(c,a-1,ty+j+1,1,1,'#fff9e5');
      }
    }
  }
  finial(c,id,x,y,portrait ? -1 : frame,flash);
  if(charge>0){
    // The Storm's silver binding lights from the bottom eyelet upward.
    for(let j=0;j<q(charge*20);j++){
      const k=20-j;
      rect(c,sx(k),y+k,1,1,frame%5===j%5?'#ffffff':'#79faff');
    }
    if(charge>=1){
      rect(c,x-3,y-4,7,1,'#97dfff');rect(c,x,y-8,1,7,'#beffff');
      rect(c,x-1,y-5,3,3,'#ffffff');
    }
  }
}
// A fixed native canvas per portrait. A scrolling CSS atlas can show parts
// of adjacent flags at non-integer scales. The single-frame background also
// works before the next render and in views without a running game clock.
const iconCache=new Map(), poses=new WeakMap();
let portraits;
function paintIcon(c,id,torn,frame) {
  c.clearRect(0,0,44,44);
  standard(c,id,37,9,38,43,(frame+.2)/(steps*.67),0,undefined,0,false,0,0,torn,true);
}
function icon(id,size=48,animate=false,torn=false) {
  if(!styles.includes(id))return '';
  const key=id+Number(torn);
  if(!iconCache.has(key)){
    const c=canvas(44,44);
    paintIcon(c,id,torn,6);
    iconCache.set(key,c.canvas.toDataURL());
  }
  if(animate)portraits??=document.getElementsByClassName('bfCloth');
  const wind=animate?'data-wind="'+id+'"'+(torn?' data-torn':''):'';
  return '<canvas class="bfCloth" aria-hidden="true" width="44" height="44" '+wind+' style="position:static;display:inline-block;flex:none;width:'+size+'px;height:'+size+'px;image-rendering:pixelated;background:url('+iconCache.get(key)+') 0 0 / 100% 100% no-repeat"></canvas>';
}
function wave(now) {
  for(const cv of portraits){
    const id=cv.dataset.wind;
    if(!id)continue;
    // Let only the selected banner move in a picker. Start it from the
    // same pose as its still so changing the preview never jumps mid-fold.
    const still=reduced?.matches || cv.closest('button[aria-pressed=false],.standardChoice:not(.inspected)');
    let pose=poses.get(cv);
    if(still){
      if(pose){
        pose.c.clearRect(0,0,44,44);
        cv.style.backgroundSize='100% 100%';
        poses.delete(cv);
      }
      continue;
    }
    if(!pose){
      const c=cv.getContext('2d');
      if(!c)continue;
      pose={c,start:now};
      poses.set(cv,pose);
      cv.style.backgroundSize='0 0';
    }
    const frame=(6+floor((now-pose.start)*steps/2000))%steps;
    if(frame===pose.frame)continue;
    paintIcon(pose.c,id,cv.hasAttribute('data-torn'),frame);
    pose.frame=frame;
  }
}
// Distinguish the six cels of a hoist from the cadence of a normal walk.
// A long stride lifts the free corners, a hit first throws the pole forward
// and then drops the carrier's shoulder as the rear leg catches their weight.
const hoist=[[-1,2],[1,-4],[4,-6],[2,-5],[1,-3],[0,-1]];
function lift(u) {
  if(!u?.banner||reduced?.matches)return -1;
  const k=floor((FO.world.time-u.banner.last)*12);
  return k>=0&&k<hoist.length?k:-1;
}
const wardrobe={
  w:'#fff5db',a:'#ffe79e',g:'#f7bc50',j:'#a55d35',k:'#252236',b:'#372031',
  f:'#52607c',s:'#8ba0ba',r:'#ced4db',m:'#583628',n:'#95552a',p:'#a2613f',
  h:'#d98959',q:'#f5b37c',u:'#ffe1ad',d:'#38384d'
};
const gait=[
  [6,0,4,-1],[4,0,4,0],[0,0,2,0],[-3,0,0,1],
  [-6,0,-2,0],[-6,-2,-1,0],[-2,-4,3,-1],[4,-3,4,-1]
];
function bearer(c,ox,oy,master,s) {
  const id=s.def.bannerId, pigment=seals[id].field;
  const {time:t,hit,walk:w,swing:a}=s, recoil=s.recoil||0;
  const wave=sin(t*3.5),step=q((s.stride||0)*4/PI)&7;
  const wind=clamp(a/.32)*clamp((.45-a)/.13);
  const reach=clamp((a-.29)/.16)*clamp((.8-a)/.35);
  const follow=clamp((a-.44)/.22)*clamp((1-a)/.34);
  const front=s.backhit?-1:1;
  const h=lift(s.unit),raise=h<0?[0,0]:hoist[h];
  const dz=q(.6*wave*(1-w)+w*gait[step][3]+2*recoil-2*hit+wind-reach);
  const x=ox+q((1.5-wind)*w+reach*2-wind-front*3*hit);
  const y=oy-17+dz;
  const colors={...wardrobe,...pigment};
  function stamp(x,y,...rows) {
    for(const row of rows){
      for(let i=0;i<row.length;i++){
        const color=colors[row[i]];
        if(color)rect(c,x+i,y,1,1,color);
      }
      y++;
    }
  }
  function link(x,y,a,b,hue,far) {
    line(c,x-2,y-1,a-2,b-1,colors.k,4);
    line(c,x-2,y-1,a-2,b-1,colors[far?'d':hue],3);
    if(!far)line(c,x-2,y-1,a-2,b-1,colors.s);
  }
  const hip=ox+q((x-ox)*.45);
  for(const near of [0,1]){
    const [dx,dy,bend]=gait[(step+near*4)&7],d=near?-1:1;
    const ankle=ox+q(w*dx+(1-w)*(d*4+reach*(1+d)-recoil*(1-d)));
    const heel=oy-3+q(w*dy)-(1-near);
    const knee=ox+q(w*bend+(1-w)*(d*3+1)-hit);
    const ky=q((heel+y+5)*.5-1);
    link(hip+2*d,y+5,knee,ky,'f',!near);
    link(knee,ky,ankle,heel,'d',!near);
    stamp(ankle-2,heel-2,near?'ssff':'ffdd','fddk','nnmk','mnnmm','bkkkbk');
  }
  // Lined cloak, split skirt and crossed baldric.
  for(let j=0;j<10;j++){
    const tip=q(j*(.8+.36*w)+sin(t*5-j*.58)*j*.23);
    rect(c,x-6-tip,y+j,5+floor(j*.55),1,pigment[1]);
    rect(c,x-6-tip,y+j,3,1,pigment[3]);
    if(j===8)rect(c,x-6-tip,y+j,8,1,gold[2]);
  }
  stamp(hip-5,y,
    '..45555542','.4543344332','45434433221','34443333211','23343333221',
    '.222233221','.bmmbbaagmb','.bnnnnggjmb','.3433221132','24332...3211');
  line(c,x-4,y-1,hip+1,y+5,colors.m,2);line(c,x-4,y-1,hip+1,y+5,colors.j);
  // Forward glove higher, near one low. Both grips follow a single pole.
  const palm=x+q(11+wind+reach*2+follow-2*hit),liftY=q(raise[1]*.72-4*reach+wind+2*follow);
  const pole=palm+q(1+4*reach-2*wind+hit+raise[0]-w*2);
  const tip=y-44+liftY,foot=y+14+liftY;
  const bottom=palm-q((pole-palm)*.3);
  const gripY=y-3+liftY;
  const grip=palm+q((pole-palm)*.08);
  link(x+4,y,grip-1,gripY,'d',true);
  // A helm rounded into a dark band keeps the face open at a distance.
  const hx=x+q(1+w-wind+reach-front*hit),hy=y-8+q(2*reach+recoil);
  stamp(hx-5,hy,
    '...mmnnn','..mnpnhhhq','.mnnphhqquu','mmnnhqquuuh','mnpnhqhmmbb',
    'mnpnhquuwk','npmphqqqbk','mmnhhhqqqquu','.mnnphqhhhq','...nnnppmm',
    '....mmnppp');
  stamp(hx-7,hy-5,
    '.....wrrrss','...wrrrsrsff','..rsrrrffssfd','.rssrrrfffffd',
    '.rssrrsffffdd','.dffssfdddddk','..mmnggggjjmmb','rsrwwrrrrrrrsssf','..ffssffffddk');
  // Cloth plume behind the helm. Its colours echo the device.
  for(let j=1;j<9;j++){
    const py=hy-5+q(j*(.56-w*.4)+sin(t*6-j*.45)*j*.2);
    rect(c,hx-1-j,py,2,j<7?4:2,pigment[2]);
    rect(c,hx-1-j,py,2,2,pigment[4]);
    rect(c,hx-1-j,py,1,1,pigment[5]);
  }
  stamp(hx-3,hy-5,'.ag','gjj');
  stamp(x-5,y+1,'..4555442','.4333221');
  const flash=h<0?0:min(5,h+1);
  standard(c,id,pole,tip,bottom,foot,t,w>.4?1:0,s.unit?.team,flash,false,0,s.unit?.banner?.charge);
  stamp(bottom-1,foot-2,'agg','ggj','mjj');
  stamp(grip-2,gripY-1,'wrrs','rrssf','ssfff','fddd');
  const level=gripY+7;
  const hand=palm-q((pole-palm)*.17);
  link(x-4,y+1,x-2,y+6,'f',false);
  link(x-2,y+6,hand,level,'f',false);
  stamp(x-7,y-1,'..rsss','.rrssff','rssfffd','sfffdkk','gajjmm');
  stamp(x-1,y+2,'ag','gj');
  stamp(hand-4,level-2,'ssaarrrs','fsggrrsff','ffjjssfff','.fmmffdd');
}
for(const def of FO.unitList)if(def.bannerId&&seals[def.bannerId]){
  const art={master:def.r*2.3-2,draw:bearer,custom:true};
  // Oak inherits the original Bearer's stable ID, including in old saves.
  FO.fine.registry.set(def.id,art);
}

// A weapon can turn from one target to the next in a single tick. The
// flag needs a sustained reversal in movement before the wind catches it.
const wind=new WeakMap();
function trailing(u,t) {
  let state=wind.get(u);
  if(!state || t<state.at) {
    state={at:t,dir:u.team===0?-1:1,since:t,turned:-Infinity,fold:0};
    wind.set(u,state);
  }
  if(t===state.at||reduced?.matches)return state;
  state.at=t;
  const d=u.riding||u;
  if(!d.moving||d.vx*state.dir>-max(14,d.def.speed*.33)) state.since=t;
  if(t-state.since>.13&&t-state.turned>.4){
    state.turned=t;state.since=t;
  }
  const elapsed=t-state.turned;
  const k=min(8,floor(elapsed*30));
  if(k>=4&&state.switchPending){state.dir*=-1;state.switchPending=false}
  state.switchPending=k<4;
  state.fold=4-abs(4-k);
  return state;
}
// A leader carries the pole slung behind the shoulder. Follow the painted
// foot and mount anchors, then stamp the native grid once, even at fractional
// zoom. One reusable tile suffices for the company's single standard.
let tile, raised;
const tornOnField=u=>!!(u.tag && FO.flags.marchRegroup && FO.march?.state?.regroup===false);
function draw(c,u,s,clock,footX,footY,px) {
  const b=u.banner;
  if(!b||!seals[b.id]||u.def.bannerId)return;
  const mover=u.riding||u;
  const speed=mover.moving?(abs(mover.vx||0)>105||s.drive?2:1):0;
  const t=reduced?.matches?0:clock+u.id*.137;
  const r=u.def.r*(u.size||1),scale=min(1.45,max(1,r/24,px>0?.72/px:1))*(FO.bannerMoment?.swell(u)??1);
  const h=lift(u),[tilt,rise]=h<0?[0,0]:hoist[h];
  const stride=reduced?.matches?0:sin(s.stride)*s.walk, sway=sin(t*2.8);
  const shift=q((tilt-2*speed+stride+sway)*.8);
  const tip=q(-2.17*r/scale-32+rise+stride+sway),bottom=q(-.8*r/scale);
  const {dir,fold}=trailing(u,clock);
  const topX=q((-.38*r/scale+shift)*(1-fold*.25));
  const tailX=q(-.21*r/scale*(1-fold*.25));
  tile ||= canvas(72,176);
  tile.clearRect(0,0,72,176);
  standard(tile,b.id,40,10,40+tailX-topX,10+bottom-tip,t,speed,u.team,
    h<0?0:min(5,h+1),b.veteran,fold,b.charge,tornOnField(u));
  c.save();
  c.translate(footX,footY);
  c.scale(scale*dir,scale);
  c.drawImage(tile.canvas,topX-40,tip-10);
  raised={footX,footY,scale,dir,topX,tip,alpha:c.globalAlpha};
  c.restore();
}
function begin(now){
  raised=null;
  if(portraits?.length)wave(now??performance.now());
}
function over(c){
  // Flying units are drawn last and can mask the whole carrier. Keep the
  // cloth visible in these crowds, leaving both body and pole at real depth.
  if(!raised)return;
  const {footX,footY,scale,dir,topX,tip,alpha}=raised;
  c.save();
  c.imageSmoothingEnabled=false;c.globalAlpha=alpha;
  c.translate(footX,footY);c.scale(scale*dir,scale);
  c.drawImage(tile.canvas,0,0,72,35,topX-40,tip-10,72,35);
  c.restore();
  raised=null;
}
// Snapshot just the cloth at the fatal blow. The pole dips with the
// carrier, strikes the ground and skips once before the colours fade.
function fallen(u) {
  return {id:u.banner.id,dir:wind.get(u)?.dir||1,veteran:u.banner.veteran,torn:tornOnField(u)};
}
function drop(c,f,t,x,y) {
  const m=f.depart,{id,dir,veteran}=m.standard;
  const r=f.def.r*m.size,scale=min(1.45,max(1,r/24));
  const tilt=reduced?.matches?0:clamp(t/.59),bounce=sin(PI*clamp((t-.59)/.27));
  const snap=q(1.4*r/scale+32);
  tile ||= canvas(72,176);
  tile.clearRect(0,0,72,176);
  standard(tile,id,40,10,42,10+snap,FO.world.time+f.seed,0,f.team,0,veteran,q(tilt*2),0,m.standard.torn);
  c.save();
  c.globalAlpha*=1-clamp((t-.38)/.47);
  c.translate(x-dir*r*.28,y-(m.lift+r*.8)*(1-tilt*tilt)-r*.2*bounce);
  c.scale(dir*scale,scale);
  c.rotate(-1.48*tilt*tilt+.12*bounce);
  c.drawImage(tile.canvas,-42,-snap-10);
  c.restore();
}
FO.bannerArt={seal:id=>seals[id],icon,standard,draw,lift,begin,over,fallen,drop};
})(window.FO)
