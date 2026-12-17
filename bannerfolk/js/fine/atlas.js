// Scenery for the sandbox. Paint the board and its surroundings together,
// then let the ordinary tile painter cover it. No props or collision objects
// are added by this layer. One landscape pixel is two world units.
(function (FO) {
'use strict';
if (!FO.flags.atlas || !FO.fine) return;
const {sin, cos, round, max, min, abs, floor, sqrt, PI} = Math;
const profiles = {
  // terrain season, ground colours (deep to lit), dressing
  dragon:   [0, '3a3342 574444 785746 8b6549 9e7953 b88f60 d49b5c', 'caldera'],
  river:    [0, '482e36 664040 80503c a06548 b27753 c38a5e d7a573', 'canyon'],
  ice:      [2, '283957 405b7a 5c7693 7089a4 89a1bc a1b9ce bddce3', 'snow'],
  hillfort: [3, '273445 3e5146 556745 6b7a4e 7f8a51 9d9d5a bcbc74', 'keep'],
  ambush:   [3, '242a3a 373d4a 464c59 565960 64655f 77776b 939484', 'granite'],
  swamp:    [1, '142334 1d3640 254846 33574b 476950 5c8154 899d59', 'marsh'],
  wormsign: [0, '613c3c 845242 a96a47 c48352 d6985d e6b571 f6cf89', 'dune'],
  outbreak: [3, '372b3c 4d414b 5d5356 70615b 847163 958571 b39d88', 'town'],
  friday:   [1, '181e36 262e43 333e53 414f62 4f5d68 657077 809390', 'crypt'],
  maths:    [3, '2e3544 434a57 5e6168 737475 8a887c 9f9984 b8ab8b', 'dial'],
  refinery: [3, '201d30 332a39 443743 584544 705449 83624d a47e56', 'works'],
  fen:      [1, '142533 233440 343f42 454f46 5e6449 777a4e 95995b', 'bog'],
  kilns:    [3, '1e1c30 292439 392e3d 463b46 59474a 72554b 9f6244', 'kiln'],
  crowns:   [3, '312e47 45445b 606071 777480 89878a 9e9991 bbb39d', 'court'],
  tide:     [3, '183441 264e50 336461 478677 699c7c 8eb081 aabd84', 'delta']
};
for (const profile of Object.values(profiles)) profile[1] = profile[1].split(' ').map(s => '#' + s);
function setting(id) {
  const p=profiles[id];
  return {scene:p[0],atlas:id,crags:['caldera','canyon','granite','snow','dune'].includes(p[2])};
}
FO.on('scenario', sc => {
  if (profiles[sc.id]) FO.world.ground=setting(sc.id);
});

const horizon = !!FO.flags.horizon;
const padX = horizon ? 280 : 158, padY = horizon ? 200 : 108;
// Mapgen's colour map still supplies its local transitions. Sample its outer
// cells for the vegetation and geology that continue past each edge.
const climates = {
  meadow:'hillfort', forest:'hillfort', autumn:'dragon', marsh:'swamp',
  moor:'ambush', tundra:'ice', taiga:'ice', steppe:'river', desert:'wormsign',
  volcanic:'kilns', blight:'fen'
};
function canvas(x,y) {
  const c = document.createElement('canvas');
  c.width=x; c.height=y;
  return c;
}
function paint(id,base,w=FO.W/2,h=FO.H/2) {
  const map=base && FO.world.ground;
  const p=profiles[map?climates[id]:id][1], kind=map?id:profiles[id][2];
  const full=canvas(w+2*padX,h+2*padY);
  const g=full.getContext('2d'), smoke=[], fires=[];
  const left=-padX, top=-padY, right=w+padX, bottom=h+padY;
  const ore=kind==='works'||kind==='kiln', paved=ore||['court','dial','town'].includes(kind);
  const wet=['marsh','bog','delta','blight'].includes(kind), sand=['dune','canyon','desert','steppe'].includes(kind);
  g.translate(padX,padY);
  let seed = map?.info?.seed ?? 191;
  for (const t of id) seed = (seed*31+t.charCodeAt(0))>>>0;
  function rand(n) { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return floor(seed/4294967296*n); }
  function rect(x,y,a,b,c) { g.fillStyle=c; g.fillRect(round(x),round(y),round(a),round(b)); }
  function oval(x,y,a,b,c) {
    g.fillStyle=c; x=round(x); y=round(y);
    for(let i=-b;i<=b;i++) {
      const r=round(a*sqrt(1-(i/(b+.25))**2));
      g.fillRect(x-r,y+i,2*r+1,1);
    }
  }
  function line(x,y,u,v,c,d=1) {
    const n=max(1,Math.ceil(max(abs(u-x),abs(v-y))));
    g.fillStyle=c;
    for(let i=0;i<=n;i++)g.fillRect(round(x+(u-x)*i/n),round(y+(v-y)*i/n),d,d);
  }
  function glow(x,y,r,c) {
    const a=g.createRadialGradient(x,y,0,x,y,r);
    a.addColorStop(0,c); a.addColorStop(1,c.slice(0,7)+'00');
    rect(x-r,y-r,2*r,2*r,a);
  }
  const shade='#15132950';
  // Terraced bands with a broken, directional grain. Keep the silhouettes of
  // the armies over the quiet middle values. High contrast belongs at the rim.
  rect(left,top,full.width,full.height,p[3]);
  // Shallow, broken bands instead of round airbrush marks.
  const strata=Array.from({length:256},()=>rand(200)*.01-1);
  function noise(x,y){
    const i=floor(x),j=floor(y),u=x-i,v=y-j,k=i+17*j;
    return ((1-u)*strata[k&255]+u*strata[(k+1)&255])*(1-v)
      +((1-u)*strata[(k+17)&255]+u*strata[(k+18)&255])*v;
  }
  g.globalAlpha=.56;
  for(let y=top;y<bottom;y+=2){
    let start=left, band=3;
    for(let x=left;x<=right;x+=4) {
      const offset=noise(x/62,y/44)*12;
      const n=noise(x/96,(y+offset)/48)*1.74+noise(x/37,(y-offset)/17)*.95+noise(x/13,y/7)*.45;
      const next=min(5,max(1,round(n+3)));
      if(next!==band||x===right) {
        if(band!==3)rect(start,y,x-start,2,p[band]);
        start=x;band=next;
      }
    }
  }
  g.globalAlpha=1;
  if (sand) {
    for(let y=top;y<bottom;y+=19+rand(31)){
      const phase=rand(40);
      for(let x=left;x<right;x+=2){
        const v=sin(x*.019+phase)+.24*sin(x*.05+y*.2);
        const r=y+round(11*v), b=round(7+v*4);
        rect(x,r,2,b,'#6c35302c');rect(x,r,2,round(b*.42),'#6e38332b');
        rect(x,r-1,2,1+rand(2),'#ffce7a41');
      }
    }
  }
  if(paved){
    for(let y=top;y<bottom;y+=9)for(let x=left+(y%2?9:0);x<right;x+=18){
      if(rand(5)===0)continue;
      rect(x,y,17,8,rand(3)?'#211c3412':'#ffdfb214');
      rect(x,y+8,18,1,'#1a132525');rect(x-1,y,1,8,'#1a13251f');
      rect(x+rand(6),y,2+rand(9),1,'#ffe4bd1a');
    }
  }
  const flecks=horizon?floor(full.width*full.height/145):4700;
  for(let i=0;i<flecks;i++){
    const x=left+rand(full.width), y=top+rand(full.height);
    const light=rand(3), a=rand(8)+1;
    rect(x,y,a,1,light?'#ffecb915':'#22132927');
    if(!rand(4))rect(x+a+2,y-1,1+rand(3),1,'#ffe6a820');
    if(rand(13) || paved)continue;
    oval(x+1,y+1,3,1,'#16183138');
    for(let j=0;j<3;j++){
      const u=x-3+rand(6), b=rand(4);
      line(u,y,u-1+rand(3),y-b,p[2]);rect(u,y-b,1,1,p[5]);
    }
  }
  // Layered ledges. The striations continue round the sides but break
  // where the face turns away from the light.
  function outcrop(x,y,r,t,a) {
    const sandstone=a===ochre;
    t=max(3,round(t*(sandstone?.58:.7)));
    r=round(r*(sandstone?1.48:1.24));
    oval(x+6,y+2,r+6,round(r*.46)+1,shade);
    const cut=rand(9)-4, tier=4+rand(6), edge=rand(6), turn=rand(r);
    for(let i=0;i<t;i++){
      const s=r-floor(i/tier)*2, z=y-i, u=x+round(cut*i/t);
      const lip=(i+edge)%tier, e=u-s+rand(2), end=u+s-rand(2);
      rect(e,z,end-e,1,a[lip===0?0:1]);
      rect(e,z,round(s*.75+turn*.45),1,a[lip<2?1:2]);
      rect(e,z,round(s*.37),1,a[lip<2?2:3]);
      if(lip===tier-1)rect(e-1,z,s+rand(4),1,a[3]);
      if(!rand(4))rect(e,z,1+rand(s),1,a[4]);
    }
    const topR=max(4,r-floor((t-1)/tier)*2), v=y-t;
    oval(x+cut,v+1,topR,3,a[3]);oval(x+cut-1,v,topR,3,a[4]);
    rect(x+cut-topR+2,v-2,topR,1,a[5]);
    for(let i=0;i<6;i++){
      const u=x+rand(r*3)-r*1.5, v=y+rand(7)-2, s=rand(5)+2;
      rect(u,v,s,2,a[1]);rect(u,v-1,s-1,1,a[4]);rect(u,v-1,2,1,a[5]);
    }
  }
  const woodland=['#142234','#20353b','#274b43','#35624c','#548159','#91a45b'];
  const cypress=['#111932','#172a3e','#213d4b','#31575b','#45716b','#73937b'];
  const shale=['#202338','#343245','#4a4550','#605862','#807678','#aaa094'];
  const ochre=['#45273a','#663746','#974940','#b96142','#da874a','#f1b867'];
  const frost=['#223354','#364d76','#46678f','#5988ad','#a1c7e5','#dff5f6'];
  const copper=['#321f31','#67323a','#9f4632','#c65d33','#e98741','#f6c468'];
  function spire(x,y,t,a) {
    const r=round(t*.23);
    oval(x+3,y+1,r+3,4,shade);
    rect(x-2,y-t+4,4,t-4,a[0]);rect(x-2,y-8,1,8,a[3]);
    for(let j=0;j<5;j++){
      const k=1-j*.155,b=round(t*.45*k);
      for(let v=0;v<b;v++){
        const s=round(r*k*(1-(v/b)**.68)), u=x-s-rand(2), z=y-5-round(t*j*.195)-v;
        rect(u,z,2*s+2,1,a[0]); rect(u,z,round(s*1.35)+1,1,a[1]);
        if(v<2)continue;
        rect(u,z,s+1,1,a[2]);rect(u,z,rand(s+1)+1,1,a[3]);
        if(v>b*.55||!rand(4))rect(u-1,z,1+rand(3),1,a[4]);
        if(!rand(7))rect(u,z,2,1,a[5]);
      }
    }
  }
  // Moss and drooping branches grow in clusters on the wet banks.
  function willow(x,y,t,a) {
    oval(x+4,y,20,5,shade);
    if(map) {
      // Flared roots and an off-centre fork. Autumn and orchard trees
      // hold their lower branches much closer to the ground.
      if(a!==cypress)t=round(t*.64);
      const lean=rand(7)-3;
      for(let j=0;j<t;j++){
        const u=x+round(lean*j/t),r=j<6?7-j:2;
        rect(u-r,y-j,2*r+1,1,a[0]);
        rect(u-r,y-j,r,1,a[1]);
        if(j>3)rect(u-r,y-j,1,1,a[2]);
      }
      for(const d of [-1,1]) {
        line(x-2,y-t*.35,x+d*10,y-t+5,a[1],3);
        line(x-2,y-t*.35,x+d*9,y-t+6,a[2]);
      }
    }
    else for(const d of [-1,1]){
      line(x-3,y-t,x-3+d*2,y-3,a[0],5);
      line(x-1+d*5,y-10,x+d*11,y-1,a[1],2);
      line(x-2,y-t*.32,x+d*15,y-t+5,a[1],3);
      line(x-2,y-t*.32,x+d*14,y-t+5,a[3]);
    }
    for(let i=0;i<29;i++){
      const u=x+rand(37)-18, v=y-t+round(abs(x-u)*.45)+rand(9)-5, r=4+rand(7);
      oval(u,v+4,r,6,a[0]);oval(u-1,v,r,5,a[2]);oval(u-2,v-2,r-2,3,a[3]);
      for(let j=0;j<5;j++)rect(u-r+rand(2*r),v-4+rand(4),rand(4)+1,1,a[4]);
      if(i<10 || !wet)continue;
      const n=rand(15)+5;
      rect(u,v,2,n,a[1]);rect(u,v,1,n-2,a[3]);rect(u,v+n+1,1,2,a[4]);
    }
  }
  function reeds(x,y){
    oval(x+1,y,8,2,shade);
    for(let i=0;i<11;i++){
      const u=x+rand(12)-6,v=y-3-rand(10),d=rand(7)-3;
      line(u,y,u+d,v,i%3?'#3d6052':'#98a94e');
      if(!rand(4))rect(u+d,v-2,2,3,'#bf9053');
    }
  }
  function agave(x,y) {
    oval(x+1,y+1,8,2,shade);
    for(let j=-3;j<=3;j++){
      const u=x+j*3,v=y-6-rand(9)+abs(j)*2;
      line(x,y,u,v,'#443843',2);
      line(x,y-1,u,v-1,j&1?'#758050':'#b5a156');
    }
    if(!rand(3)){
      rect(x-1,y-16,1,14,'#6c6e3f');
      rect(x-2,y-18,3,4,'#b3342a');rect(x-2,y-18,2,1,'#ffb649');
    }
  }
  function bones(x,y,d){
    // Weathered ribs emerging from a drift, painted from back to front.
    for(let i=0;i<8;i++){
      const u=x+d*i*9, v=y+round(sin(.55*i)*6), h=round(4+sin(.42*i)*16);
      oval(u+4,v+1,8,2,shade);
      for(let j=0;j<h;j++){
        const a=u-d*round(sin(PI*.87*j/h)*4);
        rect(a,v-j,5,1,'#8f5943');rect(a,v-j-1,3,1,'#ce9767');rect(a,v-j-1,1,1,'#ffe2a0');
      }
      line(u,v,u+9*d,v+2,'#9d6848',3);line(u,v,u+9*d,v+2,'#f2c689');
    }
  }
  // Cut stone, tiled roofs and forge stacks. The exterior lights use these
  // same sockets at runtime so the fire never floats away from the hearth.
  function masonry(x,y,a,b,pal) {
    rect(x,y,a,b,pal[0]);
    for(let j=0;j<b;j+=5)for(let i=j%2?-5:0;i<a;i+=10){
      const u=max(0,i),v=min(a,i+10), span=v-u-1, col=i>=a*.58?1:2;
      rect(x+u,y+j,span,4,pal[col+rand(2)]);
      rect(x+u,y+j,span,1,pal[col+1]);rect(x+u,y+j,1,3,pal[col+1]);
    }
    rect(x,y,a,2,pal[0]);rect(x,y,a,1,pal[4]);
  }
  function beacon(x,y){
    glow(x,y,16,'#ff803a75');rect(x-2,y-3,5,6,'#a94732');
    rect(x-1,y-3,3,5,'#ff9841');rect(x-1,y-1,2,3,'#ffe88a');fires.push([x,y]);
  }
  function tower(x,y,roof) {
    const a=kind==='court'?['#353049','#594d60','#82707a','#b39485','#dfc19c','#ffeac0']:shale;
    oval(x+4,y,22,6,shade);masonry(x-12,y-30,25,30,a);
    for(const i of [-7,0,7])rect(x+i-1,y-20,3,8,a[0]);
    masonry(x-15,y-34,31,6,a);rect(x-17,y-31,35,2,a[1]);
    if(roof){
      for(let j=0;j<21;j++){
        const r=round(17*(1-j/21)**1.42);
        rect(x-r,y-34-j,2*r+1,1,j%5?'#3c3148':'#211e36');
        rect(x-r,y-34-j,r+2,1,j%5?'#8e4143':'#5e3443');
        rect(x-r,y-34-j,round(r*.4)+1,1,j%5===1?'#e89155':'#c56042');
      }
      rect(x,y-65,1,12,'#d99b60');
      for(let j=0;j<6;j++)rect(x+1,y-65+j,13-j*2,1,j<3?'#d25242':'#963a44');
    }else{
      for(let j=-2;j<=2;j++)masonry(x+j*7-2,y-39,5,5,a);
      beacon(x,y-16);
    }
  }
  function house(x,y,a) {
    const r=round(a/2);
    oval(x+6,y,a,6,shade);masonry(x-r,y-20,a,20,shale);
    rect(x-r+1,y-15,a-3,11,'#805342');rect(x-3,y-11,7,11,'#302537');
    for(const i of [-1,1]){rect(x+i*(r-6)-3,y-13,7,9,'#392133');beacon(x+i*(r-6),y-9);}
    for(let j=0;j<19;j++){
      const b=r+3-round(j*.25);
      rect(x-b,y-15-j,b*2,1,j%4===0?'#56273b':'#a6443b');
      rect(x-b,y-15-j,2,1,'#e08956');rect(x+b-6,y-15-j,6,1,'#71303b');
      if(j%4===1)for(let i=-b;i<b-6;i+=5)rect(x+i,y-15-j,rand(4)+1,1,'#ce6347');
    }
    rect(x-r+1,y-34,a-1,2,'#f29452');
    masonry(x+4,y-43,7,15,shale);smoke.push([x+7,y-43,0]);
  }
  function pipe(x,y,n,vertical=false){
    const stripe=(i,j,a,b,c)=>vertical?rect(x+j,y+i,b,a,c):rect(x+i,y+j,a,b,c);
    stripe(2,2,n,10,shade);
    const metal=['#271e30','#754035','#c97141','#ec9b51','#b65d35','#84422e','#522d2a','#342235'];
    for(let j=0;j<8;j++)stripe(0,j,n,1,metal[j]);
    for(let i=0;i<n-4;i+=19){
      stripe(i,-1,5,10,'#221f32');stripe(i+1,-1,3,9,'#65545a');
      stripe(i+1,1,3,2,'#b7a085');stripe(i+1,-1,1,9,'#9a7660');
    }
  }
  function chimney(x,y,t) {
    oval(x+6,y,19,5,shade);
    masonry(x-12,y-21,25,21,shale);
    for(let i=0;i<t;i++){
      const r=i>t*.7?6:i>t*.35?7:9;
      rect(x-r,y-16-i,r*2+1,1,i%6?'#472737':'#241b2e');
      rect(x-r,y-16-i,r+2,1,i%6?'#934339':'#5e3137');
      if(i%6)rect(x-r,y-16-i,3,1,i%6===5?'#da8052':'#b85a3a');
      if(i%11===0){
        rect(x-r-1,y-17-i,r*2+3,3,'#211a2e');rect(x-r-1,y-17-i,r+1,1,'#89706b');
      }
    }
    const u=y-t-16;rect(x-9,u-3,19,6,'#341c2d');rect(x-9,u-3,19,2,'#b85c3c');
    rect(x-6,u-3,13,1,'#ffbc58');glow(x,u,19,'#ff693a70');
    smoke.push([x,u-3,1]);beacon(x,y-11);
    for(let i=-4;i<=4;i+=4)rect(x+i,y-16,1,10,'#342234');
  }
  function ring(x,y,r,aspect,col,d=1) {
    const n=round(7*r);
    for(let i=0;i<n;i++){
      const a=2*PI*i/n;
      rect(x+r*cos(a),y+aspect*r*sin(a),d,d,col);
    }
  }
  function dial(x,y,r) {
    const a=.74, brass='#f7c58076';
    for(const k of [.34,.41,.74,.93,1]){
      ring(x,y,r*k,a,shade,2);ring(x,y-1,r*k,a,brass);
    }
    for(let j=0;j<80;j++){
      const t=j*PI/40,u=cos(t),v=a*sin(t), s=j%10===0;
      line(x+.94*r*u,y+.94*r*v,x+(s?.72:.89)*r*u,y+(s?.72:.89)*r*v,brass,s?2:1);
      if(!s)continue;
      for(const side of [-1,1]){
        const b=t+side*.36;
        line(x+.34*r*cos(b),y+.34*r*a*sin(b),x+.74*r*u,y+.74*r*v,brass);
        line(x+.34*r*cos(b),y+.34*r*a*sin(b),x+.14*r*u,y+.14*r*v,shade);
      }
    }
  }
  if(kind==='court')dial(350,220,125);
  if(kind==='dial'){
    dial(350,220,247);
    for(const [x,y] of [[65,67],[641,358],[111,348],[582,73]])dial(x,y,48);
  }
  if(kind==='crypt'){
    for(let i=0;i<57;i++){
      const x=rand(710),y=rand(2)?rand(24):424+rand(21);
      oval(x+2,y+1,6,2,shade);rect(x-2,y-11,5,10,shale[2]);rect(x-4,y-8,9,3,shale[2]);
      rect(x-2,y-12,4,1,shale[5]);rect(x-4,y-9,9,1,shale[4]);
    }
    for(const y of [192,253]){tower(354,y,false);tower(692,y,false);}
  }
  if(kind==='keep'){
    for(const [x,y] of [[-16,189],[-16,289],[711,125],[711,343],[456,23],[558,22],[532,464],[612,463]])tower(x,y,true);
  }
  if(kind==='dune'){bones(135,75,1);bones(242,388,-1);bones(688,38,-1);}
  if(kind==='caldera') {
    glow(45,325,162,'#dd401f98');
    for(let i=0;i<80;i++){
      const x=rand(140),y=rand(140)+260;
      rect(x,y,rand(4)+1,1,'#e2854670');
    }
  }
  if(ore && horizon){
    // Separate runs feed the stacks. Several disappear under the slag heaps.
    // Leave room for the lava and for the approach to each foundry.
    for(const [x,y,n,turn] of [
      [-82,2,218,-63],[54,-54,236,76],[285,15,102,-74],[505,9,167,-86],
      [612,-56,148,90],[-94,344,86,142],[-17,454,171,-60],[126,474,122,91],
      [398,458,168,76],[529,499,196,-58],[644,446,172,-95]
    ]){
      pipe(x,y,n);pipe(x,y+10,n);
      pipe(x+n-8,min(y,y+turn),abs(turn)+18,true);
    }
    for(const [x,y] of [[-22,74],[-42,284],[720,42],[739,272]]){
      pipe(x,y,103,true);pipe(x-10,y,103,true);
      pipe(x-64,y+92,72);
    }
  }
  if(ore && !horizon) {
    for(const y of (kind==='kiln'?[-17,442]:[7,418])){
      pipe(-80,y,905);pipe(-80,y+10,905);
      for(let x=-52;x<798;x+=88)pipe(x,y-8,31,true);
    }
    for(const x of [-27,716]){
      pipe(x,10,420,true);pipe(x-11,10,420,true);
      for(const y of [95,228,374])pipe(x-15,y,36);
    }
  }
  if(ore){
    for(const [x,y] of [[39,46],[67,32],[295,31],[579,40],[607,52],[669,28],[-14,161],[-19,355],[719,216],[720,339],[113,466],[146,454],[399,473],[554,481],[662,454]]){
      chimney(x,y,22+rand(30));
    }
  }
  // Draw the perimeter in depth order. The largest silhouettes are rooted
  // outside the editable board and the nearest canopy breaks its lower edge.
  if(map && horizon){
    // The climate wash contains only broad colours. Reflect those across
    // every edge and corner, stretching them gently into the distance.
    // Grain, ground cover and landmarks each continue independently.
    g.globalAlpha=.7;
    for(const a of [-1,0,1])for(const b of [-1,0,1]){
      g.save();
      g.translate(a===1?right:0,b===1?bottom:0);
      g.scale(a?-1:1,b?-1:1);
      const u=a?min(w,padX*.77):w, v=b?min(h,padY*.77):h;
      g.drawImage(base,a===1?w-u:0,b===1?h-v:0,u,v,0,0,a?padX:w,b?padY:h);
      g.restore();
    }
    g.globalAlpha=1;
  }else if(map){
    // Blend the existing biome map at native size. Extend its outermost
    // strips into the margins to preserve snow lines and dry banks.
    g.globalAlpha=.7;g.drawImage(base,0,0,w,h);
    g.globalAlpha=.45;
    for(const d of [0,1]){
      g.drawImage(base,0,d*(h-6),w,6,0,d?h:-padY,w,padY);
      g.drawImage(base,d*(w-6),0,6,h,d?w:-padX,0,padX,h);
    }
    g.globalAlpha=1;
  }
  const rim=[];
  if(horizon){
    // A broken treeline. Clumps share a centre, with denser cover on the
    // ridge and a few outliers straying into the clearing. Use the canopy
    // centre for clearance so south-facing branches can hang over the edge.
    for(let v=top;v<bottom;v+=36)for(let u=left;u<right;u+=48){
      if(u>40&&u<w-88&&v>48&&v<h-84)continue;
      const x=u+rand(48),y=v+rand(36);
      const ridge=noise(x/123,y/87)+.45*noise(x/52,y/43);
      const n=round(2.3+ridge*2.8+rand(3)-1);
      for(let i=0;i<n;i++){
        const a=x+rand(74)-37,b=y+rand(52)-26;
        const distance=max(-a,a-w,-b,b-h);
        if(distance<max(-13,noise(a/72,b/56)*21-4))continue;
        rim.push([a,b+16]);
      }
    }
    if(kind==='town'){
      // A handful of crooked streets leave open spaces between the blocks.
      for(const [x,y,dx,dy,n] of [
        [-113,6,38,5,5],[155,-43,37,3,3],[313,-14,39,-4,5],[596,10,38,-5,5],
        [-24,130,-5,44,3],[-61,306,10,41,4],[740,82,6,37,3],[719,321,3,46,4],
        [-43,498,39,-8,6],[216,465,37,5,3],[406,492,38,-7,4],[652,453,37,9,3]
      ])for(let i=0;i<n;i++)rim.push([x+i*dx+rand(5),y+i*dy+rand(7),1]);
    }
  }else{
    for(let i=0;i<470*(w/700)**2;i++){
      const x=left+rand(full.width),y=top+rand(full.height);
      if(x>4&&x<w-4&&y>18&&y<h+25)continue;
      rim.push([x,y]);
    }
    for(let i=0;i<80*w/700;i++){
      const x=rand(w),y=rand(2)?rand(21):h+19+rand(20);
      if(!(kind==='kiln'&&abs(x-333)<24))rim.push([x,y]);
    }
    if(kind==='town'){
      for(const x of [-18,718])for(let y=8;y<515;y+=45)rim.push([x,y,1]);
      for(let x=13;x<705;x+=37)for(const y of [14,460])rim.push([x+rand(5),y+rand(5),1]);
    }
  }
  for(const [x,y,home] of rim.sort((a,b)=>a[1]-b[1])){
    const t=19+rand(32), r=6+rand(14);
    if(map){
      const {TC,TR}=FO.world;
      const i=min(TC-1,max(0,floor((horizon?reflect(x,w):x)/10)));
      const j=min(TR-1,max(0,floor((horizon?reflect(y,h):y)/10)));
      const local=map.biomes[map.at[j*TC+i]] || id;
      switch(local){
        case 'taiga': case 'tundra':
          if(rand(local==='taiga'?6:2))spire(x,y,t,frost);
          else outcrop(x,y,r,t*.62,frost);
          break;
        case 'marsh': case 'blight':
          if(rand(3))willow(x,y,t,cypress); else reeds(x,y);
          break;
        case 'volcanic': case 'moor':
          outcrop(x,y,r,t,shale);
          if(local==='volcanic'&&!rand(6))glow(x,y,18,'#e14e2988');
          break;
        case 'desert': case 'steppe':
          if(rand(4))outcrop(x,y,r,rand(t),ochre);else agave(x,y);
          break;
        case 'autumn': willow(x,y,t,copper);break;
        default: if(rand(4))willow(x,y,t,woodland);else spire(x,y,t,woodland);
      }
      continue;
    }
    if(home){house(x,y,26+rand(8));continue;}
    if(ore){if(y<3||y>470||x<-43||x>739)outcrop(x,y,r,t/3,shale);continue;}
    if(sand){
      if(!rand(3))agave(x,y);
      else if(rand(3))outcrop(x,y,r,t*(rand(3)?.46:1.1),ochre);
      continue;
    }
    if(kind==='town'||kind==='dial'||kind==='court'||kind==='crypt'){
      if(!rand(5)&&kind==='court'&&(!horizon||max(-x,x-w,-y,y-h)<54))tower(x,y,false);
      else if(rand(4))spire(x,y,t+8,cypress);
      else outcrop(x,y,r,9,shale);
    }else if(wet){
      if(rand(3))willow(x,y,t,kind==='delta'?woodland:cypress);
      else if(rand(2))reeds(x,y);
      else outcrop(x,y,r,8,cypress);
    }else if(kind==='snow') {
      if(rand(3))spire(x,y,t,frost);else outcrop(x,y,r,t*.6,frost);
    }else if(kind==='granite'||(kind==='caldera'&&x<200))outcrop(x,y,r,t,shale);
    else if(horizon&&kind==='caldera')willow(x,y,t,copper);
    else if(rand(4))willow(x,y,t,woodland);
    else spire(x,y,t,woodland);
  }
  if(wet){
    for(let i=0;i<175;i++){
      const x=rand(w+24)-12,y=rand(h+22)-11;
      if(x<22||x>w-22||y<39||y>h-38)reeds(x,y);
    }
  }
  // Fade into the same colour at any camera aspect, retaining a subtle
  // boundary cue at the first editable tile.
  if(!horizon)for(const [x,y,u,v] of [[0,0,left,0],[w,0,right,0],[0,0,0,top],[0,h,0,bottom]]){
    const grad=g.createLinearGradient(x,y,u,v);
    grad.addColorStop(0,'#0c11234d');grad.addColorStop(.28,'#0c112375');grad.addColorStop(1,'#0c1123');
    rect(min(x,u),min(y,v),x===u?w:abs(u-x),y===v?h:abs(v-y),grad);
    if(x===u){rect(left,min(y,v),padX,abs(v-y),grad);rect(w,min(y,v),padX,abs(v-y),grad);}
    else {rect(min(x,u),top,abs(u-x),padY,grad);rect(min(x,u),h,abs(u-x),padY,grad);}
  }
  const field=canvas(w,h);
  field.getContext('2d').drawImage(full,-padX,-padY);
  // terrain.biome() lays this wash over live tiles. Match it outside too.
  if(horizon && map)rect(left,top,full.width,full.height,'#1d22433c');
  return {id,full,field,smoke,fires,wet,sand,ore,map,w,h};
}
function reflect(x,size){return x<0?-x*.77:x>size?size-(x-size)*.77:x;}

// Thumbnails visit every scene at startup. Hold just one full-size painting
// through its chunk passes, so browsing does not pin a canvas per scenario.
let last;
function current(base){
  const ground=FO.world.ground;
  if(!ground)return null;
  if(ground.at&&climates[ground.main]){
    if(last?.map!==ground&&base)last=paint(ground.main,base);
    return last?.map===ground?last:null;
  }
  const id=ground.atlas;
  if(!id||!profiles[id])return null;
  if(last?.id!==id||last.map||last.w!==FO.W/2||last.h!==FO.H/2)last=paint(id);
  return last;
}
// Continue channels and tracks through the non-playable margins. Recheck
// just the perimeter after an edit, flood or melt. The live field provides
// the colours so the shore stays attached even on a repainted map.
const streams = new Set(['water','ice','road','lava','pit']);
const cover = new Set(['grass','mud','snow','bog','hill','cliff']);
// Bend the watercourse away from its mouth. Each bank meanders separately
// and the first scanline matches the actual edge. Small ground patches end
// outside the field instead of being clipped along a straight line.
function spill(c,ground,across,far,start,n,id,size,length){
  const patch=cover.has(id), road=id==='road';
  const phase=start*.027+(far?2:0), bend=road?9:22;
  if(patch)length=min(48,15+round(n*.36));
  const strip=(x,y,w,h)=>across?c.fillRect(x,y,w,h):c.fillRect(y,x,h,w);
  const ripple=id==='water'?'#b4ffec58':id==='lava'?'#ffdf4770':null;
  for(let i=0;i<length;i++){
    const s=i/length,k=min(1,i/22);
    const flow=across?i:i*.34;
    const depth=i<8?i:floor(4.5+3*sin(flow*.71)+1.33*cos(flow*1.83));
    const curve=bend*(sin(i*.026+phase)-sin(phase))*.72;
    const width=round(n*(patch?1-s**3:1+k*(.089*sin(phase+i*.047)+.036*sin(i*.126))));
    const u=start+round(curve+(n-width)/2+k*sin(i*.216)), v=far?size+i:-1-i;
    const src=far?size-1-depth:depth;
    if(!width)break;
    c.globalAlpha=patch?(1-s*s)**2:1;
    // Resample broad channels in short runs to avoid stretching a single
    // bright reflection, reed or rock along the full length of the river.
    for(let j=0;j<width;){
      const span=n<22||i<4?width:min(width-j,across?14:7);
      const scale=n/width, mid=(j+span*.5)*scale;
      const sway=round(min(mid*.78,(n-mid)*.78,29)*k*
        (.64*sin(j*.02+flow*.129)+.36*sin(j*.23+flow*.55)));
      const len=max(1,round(span*scale));
      const sample=start+max(0,min(n-len,round(j*scale)+sway));
      if(across)c.drawImage(ground,sample,src,len,1,u+j,v,span,1);
      else c.drawImage(ground,src,sample,1,len,v,u+j,1,span);
      j+=span;
    }
    if(patch)continue;
    c.fillStyle='#171428';c.globalAlpha=k*(road?.24:.48);
    strip(u-2,v,2,1);strip(u+width,v,2,1);
    if(ripple&&sin(i*6.76+phase)>.6){
      c.fillStyle=ripple;
      const x=u+round(width*(.48+.36*cos(i*9+phase)));
      strip(x-1,v,across?4:1,across?1:3);
    }
  }
}
function banks(a,ground,mx=padX,my=padY){
  const {w,h}=a;
  const {tiles,TC,TR,tileVersion}=FO.world;
  if(a.version===tileVersion)return a.extended;
  a.version=tileVersion;
  const mouths=[];
  for(const across of [true,false])for(const far of [false,true]){
    const length=across?TC:TR, offset=far?(across?TC*(TR-1):TC-1):0;
    const at=i=>{
      const id=FO.terrain[tiles[offset+i*(across?1:TC)]]?.id;
      return horizon&&id==='wall'&&FO.world.ground?.crags?'cliff':id;
    };
    for(let i=0;i<length;i++){
      const id=at(i);
      if(!streams.has(id)&&!(horizon&&cover.has(id)))continue;
      let j=i+1;
      while(j<length&&at(j)===id)j++;
      mouths.push([across,far,i*10,(j-i)*10,id]);
      i=j-1;
    }
  }
  const key=JSON.stringify(mouths);
  if(key===a.key)return a.extended;
  a.key=key;
  if(!mouths.length)return a.extended=a.full;
  if(!a.extended||a.extended===a.full)a.extended=canvas(a.full.width,a.full.height);
  const c=a.extended.getContext('2d');
  c.drawImage(a.full,0,0);
  c.save();c.translate(mx,my);c.imageSmoothingEnabled=false;
  for(const [across,far,start,n,id] of mouths) {
    const length=across?my:mx,size=across?h:w;
    if(horizon){
      spill(c,ground,across,far,start,n,id,size,length);
      continue;
    }
    const amp=id==='road'?4:17;
    for(let i=0;i<length;i++){
      const s=i/length, depth=round(4-4*cos(i*.36));
      const curve=round(amp*(sin(s*4+start)-sin(start))*.55);
      const u=start+curve, v=far?size+i:-1-i, src=far?size-1-depth:depth;
      c.globalAlpha=1;
      if(across)c.drawImage(ground,start,src,n,1,u,v,n,1);
      else c.drawImage(ground,src,start,1,n,v,u,1,n);
      c.fillStyle='#0c1123';c.globalAlpha=.31+.69*s;
      if(across)c.fillRect(u,v,n,1);else c.fillRect(v,u,1,n);
      c.globalAlpha=.55;
      if(across){c.fillRect(u-2,v,2,1);c.fillRect(u+n,v,2,1);}
      else {c.fillRect(v,u-2,1,2);c.fillRect(v,u+n,1,2);}
    }
  }
  c.restore();
  return a.extended;
}
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
FO.fine.atlas={
  banks,setting,
  // No live world reads or cache swaps when a gallery preview is completed.
  preview(id,w,h){return paint(id,null,w,h).field;},
  ground(base){return current(base)?.field;},
  edges(g,W,H,ground){
    const art=current();if(!art)return false;
    const {w,h}=art;
    if(horizon){
      FO.fine.horizon.draw(g,W,H,banks(art,ground),padX,padY,w,h);
      return true;
    }
    g.save();g.fillStyle='#0c1123';g.fillRect(-4*W,-4*H,9*W,9*H);
    g.drawImage(banks(art,ground),-padX*W/w,-padY*H/h,art.full.width*W/w,art.full.height*H/h);
    g.restore();return true;
  },
  weather(g,t){
    const a=current();if(!a||a.id==='ice'||a.id==='hillfort')return false;
    if(reduced?.matches)return true;
    const {w,h}=a;
    if(a.map && ['tundra','taiga','autumn'].includes(a.id)){
      FO.fine.daylight.weather(g,t,a.id==='autumn'?0:2);
      return true;
    }
    const time=floor(t*15)/15;
    g.save();g.scale(FO.W/w,FO.H/h);
    for(const [x,y,hot] of a.smoke){
      // Outlying landmarks are under the veil and may be covered by
      // extended channels. Keep their baked light without live particles.
      if(horizon&&(x<0||x>=w||y<0||y>=h))continue;
      for(let j=0;j<6;j++){
        const f=(time*.36+j/6+x*.033)%1,r=2+floor(f*5);
        g.globalAlpha=.36*(1-f);
        g.fillStyle=hot&&f<.17?'#ff883b':hot?'#211b30':'#edd5b6';
        g.fillRect(round(x+f*14+sin(f*8+x)*2-r),round(y-f*34-r),r*2,r*2-1);
      }
    }
    g.fillStyle='#ffce5c';
    for(const [x,y] of a.fires){
      if(horizon&&(x<0||x>=w||y<0||y>=h))continue;
      g.globalAlpha=.44+.26*sin(5*time+x)+.17*sin(9*time+y);
      g.fillRect(x-1,y-2,3,4);
    }
    if(a.wet||a.sand||a.ore||a.id==='friday'||a.id==='dragon'||a.id==='volcanic'){
      g.fillStyle=a.wet?'#e4ff9c':a.sand?'#ffe3a7':a.id==='friday'?'#91f9ea':'#ff984d';
      for(let i=0;i<68;i++){
        const x=(i*77.617+time*(a.sand?32:3)+9*sin(time+i))%(w+58)-27;
        const y=(i*173.377+h+170-((time*(a.ore?14:3))%(h+170)))%(h+170)-77;
        if(x>123&&x<w-123&&y>93&&y<h-96)continue;
        g.globalAlpha=.3+.27*sin(time*2+i);
        g.fillRect(round(x),round(y+3*sin(time+i)),a.sand?4:1,1);
      }
    }
    g.restore();return true;
  }
};
})(window.FO);
