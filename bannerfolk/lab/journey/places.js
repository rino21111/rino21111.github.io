// What stands at each place on the road, painted once on a small sheet of field
// pixels (one is two world units, as the ground is). Fire, smoke, lanterns and
// runes are drawn over it as they move. Lit from the upper left, like the field.
(function (FO) {
'use strict';
const {round:q,floor,ceil,max,min,sin,cos,abs,hypot,PI}=Math;
const W=168, H=96, G=84;       // the sheet, and the line everything stands on
const list=s=>s.split(' ').map(c=>'#'+c), ink='#141a2c';
const still=matchMedia('(prefers-reduced-motion: reduce)');
function sheet() { const cv=document.createElement('canvas'); cv.width=W; cv.height=H; return cv.getContext('2d'); }
const r=(c,x,y,w,h,col)=>{ c.fillStyle=col; c.fillRect(q(x),q(y),q(w),q(h)); };
const hash=(x,y)=>{ let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0; n=Math.imul(n^n>>>13,1274126177); return ((n^n>>>16)>>>0)/4294967296; };
function line(c,x0,y0,x1,y1,col,w=1) {
  const n=max(1,ceil(max(abs(x1-x0),abs(y1-y0))));
  for (let i=0;i<=n;i++) r(c,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,w,w,col);
}
// A dark edge round everything painted so far, and a shadow on the ground.
function finish(c) {
  const im=c.getImageData(0,0,W,H), d=im.data, a=(x,y)=>x<0||y<0||x>=W||y>=H?0:d[(y*W+x)*4+3], out=[];
  for (let y=0;y<H;y++) for (let x=0;x<W;x++) if (a(x,y)<128 && (a(x-1,y)>200||a(x+1,y)>200||a(x,y-1)>200||a(x,y+1)>200)) out.push(x,y);
  for (let i=0;i<out.length;i+=2) r(c,out[i],out[i+1],1,1,ink);
  c.globalCompositeOperation='destination-over';
  for (let x=0;x<W;x++) {
    let foot=-1; for (let y=H-1;y>=0;y--) if (a(x,y)>200) { foot=y; break; }
    if (foot>G-14) for (let k=0;k<5;k++) r(c,x+2+k*2,foot+1+k*.6,2,1,'#0c142a2e');
  }
  c.globalCompositeOperation='source-over';
}
/* ---------- building blocks ---------- */
const stone=list('3a3f52 575d70 7b8190 a3a8ae c9cbc4'), cold=list('2c3a56 45587a 6b83a3 9bb3c8 d2e2ea'), dark=list('16182a 25273d 393a54 555573 78789a');
const wood=list('3b2331 5d3636 845040 ad7449 d59d5f'), thatch=list('5a3a2e 8a5a36 b98544 deb35c f6d98a'), tile=list('4a1f33 7a2f3c a8443e d16a45 ee9a58');
const dirt=list('33292c 54403a 7a5c46 9b7b55 bb9c6b');
const snow=list('7d9cc0 a9c6dd d3e6f0 ffffff ffffff'), plaster=list('6d5860 96786f c4a283 e5c89a f8e4b8'), slate=list('242c48 36436a 4e6190 6f86b4 98aed2');
// Courses of stone or planks, lighter to the left.
function wall(c,x,y,w,h,k,{course=4,brick=6}={}) {
  for (let j=0;j<h;j++) for (let i=0;i<w;i++) {
    const v=1-i/w, seam=(j%course===course-1)||((i+floor(j/course)*3)%brick===0);
    let n=v>.72?3:v>.3?2:1; if (seam) n--; else if (hash(x+i,y+j)>.93) n=min(4,n+1);
    r(c,x+i,y+j,1,1,k[max(0,n)]);
  }
}
function planks(c,x,y,w,h,k,step=4) {
  for (let i=0;i<w;i++) { const v=1-i/w; r(c,x+i,y,1,h,k[i%step===0?0:v>.6?3:v>.25?2:1]); }
  for (let i=0;i<w;i+=step) if (hash(x+i,y)>.5) r(c,x+i+1,y+q(hash(i,y)*h*.7),2,1,k[1]);
}
// A gable from the front: the near slope catches the light.
function roof(c,x,y,w,h,k,over=3) {
  for (let j=0;j<h;j++) {
    const half=(w/2+over)*(j+1)/h, mid=x+w/2;
    for (let i=-ceil(half);i<half;i++) { const n=i<-half*.2?3:i<half*.4?2:1; r(c,mid+i,y+j,1,1,k[(j%3===2)?n-1:n]); }
  }
  r(c,x-over,y+h-1,w+2*over,1,k[0]);
}
// A long roof seen from the side.
function slope(c,x,y,w,h,k,lean=5) {
  for (let j=0;j<h;j++) { const a=lean*(1-(j+1)/h); for (let i=a;i<w-a;i++) r(c,x+i,y+j,1,1,k[max(0,(j<h*.3?4:j<h*.65?3:2)-((j%3===2)||((q(i)+floor(j/3)*2)%5===0)?1:0))]); }
  r(c,x,y+h-1,w,1,k[0]);
}
const door=(c,x,y,w,h,lit)=>{ r(c,x,y,w,h,lit||'#23192b'); r(c,x,y,w,1,'#0f1020'); if (lit) r(c,x+1,y+h-3,w-2,3,'#fff0b0'); };
function round(c,x,y,rad,h,k,top) {
  for (let j=0;j<h;j++) for (let i=-rad;i<=rad;i++) { const v=(i+rad)/(2*rad), n=v<.18?2:v<.5?3:v<.8?2:1; r(c,x+i,y+j,1,1,k[max(0,n-((j%5===4)||((i+floor(j/5)*3+30)%7===0)?1:0))]); }
  if (top==='teeth') { r(c,x-rad-1,y-2,2*rad+3,3,k[2]); for (let i=-rad-1;i<=rad+1;i+=4) r(c,x+i,y-5,2,3,k[i<0?3:2]); }
  else if (top) for (let j=0;j<12;j++) { const w=(rad+2)*(j+1)/12; for (let i=-ceil(w);i<=w;i++) r(c,x+i,y-12+j,1,1,top[i<-w*.2?3:i<w*.4?2:1]); }
}
function wheel(c,x,y,rad,k) { for (let j=-rad;j<=rad;j++) for (let i=-rad;i<=rad;i++) { const d=hypot(i,j); if (d<=rad+.3 && d>rad-1.6) r(c,x+i,y+j,1,1,k[i<0?3:1]); } line(c,x-rad+1,y,x+rad-1,y,k[2]); line(c,x,y-rad+1,x,y+rad-1,k[2]); r(c,x-1,y-1,3,3,k[4]); }
function pole(c,x,y,h,flag,dir=1) { r(c,x,y-h,1,h,wood[4]); r(c,x+1,y-h,1,h,wood[1]); if (flag) for (let i=0;i<11;i++) r(c,x+(dir>0?2:-1)+dir*i,y-h+1+q(1.2*sin(i*.6)),1,max(1,6-(i>7?(i-7)*2:0)),flag[i%5<2?1:0]); }
function tent(c,x,y,w,h,a,b) {
  for (let j=0;j<h;j++) { const half=1+(w/2)*Math.pow((j+1)/h,1.35); for (let i=-ceil(half);i<half;i++) { const s=floor((i/half+1)*4)&1, lit=i<0; r(c,x+i,y-h+j,1,1,s?(lit?a[2]:a[1]):(lit?b[2]:b[1])); } }
  r(c,x-w/2-1,y-3,w+2,3,a[0]); for (let i=-w/2;i<w/2;i+=4) r(c,x+i,y-3,2,2,b[1]);
  for (let j=0;j<h*.42;j++) { const half=j*.24+.5; r(c,x-half,y-h*.42+j,2*half+1,1,'#1b1526'); }
}
function bush(c,x,y,rad,k) { for (let j=-rad;j<=rad*.6;j++) for (let i=-rad;i<=rad;i++) if (hypot(i,j*1.15)<rad*(.8+.25*hash(x+i,y+j))) r(c,x+i,y+j,1,1,k[i+j<-rad*.6?3:i+j<rad*.3?2:1]); }
function bare(c,x,y,h,col,lit) { // A dead tree.
  line(c,x,y,x+1,y-h*.6,col,3); r(c,x,y-h*.55,1,h*.55,lit);
  for (const [a,b,d,e] of [[1,-.55,-9,-.9],[1,-.5,10,-.82],[-6,-.78,-13,-.8],[7,-.7,8,-1],[0,-.6,2,-1.05]]) line(c,x+a,y+b*h,x+d,y+e*h,col,abs(a)>3?1:2);
}
/* ---------- the places ---------- */
const reds=['#6b1c3c','#b4304a','#e2584e'], cream=['#8a6b5a','#d8b98c','#fff0c8'], blues=['#243a72','#3f63ac','#6f98dc'], golds=['#8a5a2a','#d79a3a','#ffd36a'], violet=['#2e1b52','#5b36a0','#9b6bea'];
const art={
  mill(c,on) {
    wall(c,34,G-26,40,26,plaster,{course:9,brick:13}); slope(c,29,G-44,50,20,thatch,8); door(c,50,G-13,8,13); r(c,39,G-18,5,6,'#ff9a3c'); r(c,64,G-18,5,6,'#ffd05a');
    for (let j=0;j<44;j++) { const w=10+j*.14; for (let i=-w;i<=w;i++) { const v=(i+w)/(2*w); r(c,112+i,G-44+j,1,1,stone[max(0,(v<.2?2:v<.5?4:v<.8?3:2)-((j%6===5)?1:0))]); } }
    for (let j=0;j<12;j++) { const w=13*Math.sqrt((j+1)/12); for (let i=-w;i<w;i++) r(c,112+i,G-56+j,1,1,tile[i<-w*.2?3:i<w*.4?2:1]); }
    door(c,107,G-14,9,14); r(c,109,G-30,4,5,'#ff9a3c');
    for (const a of [.5,2.07,3.64,5.21]) { const u=cos(a), v=sin(a); line(c,112,G-50,112+u*30,G-50+v*30,wood[3],2); for (let k=9;k<29;k+=1) for (let s=1;s<7;s++) if (!(a>5&&k>17) && hash(k,s+q(a*9))>.12) r(c,112+u*k-v*s,G-50+v*k+u*s,1,1,k%5===0?wood[2]:cream[s<4?2:1]); }
    r(c,110,G-52,5,5,wood[1]);
    for (let i=0;i<4;i++) { r(c,84+i*4,G-5,3,5,wood[3]); r(c,84+i*4,G-5,3,1,wood[4]); }
    on.fire.push([30,G-42,46,15],[104,G-55,18,12],[36,G-24,12,7]); on.smoke.push([52,G-52],[112,G-62]);
  },
  show(c,on) {
    tent(c,84,G-4,62,58,reds,cream); pole(c,84,G-60,9,golds);
    for (const [x,open] of [[26,1],[138,0]]) {
      r(c,x-22,G-34,44,5,reds[1]); r(c,x-22,G-34,44,1,reds[2]); r(c,x-24,G-30,48,2,golds[1]); r(c,x-21,G-28,42,18,'#1b1526'); r(c,x-22,G-10,44,4,wood[2]); r(c,x-22,G-10,44,1,wood[4]);
      for (let i=-20;i<21;i+=5) if (!(open&&i>-2)) { r(c,x+i,G-28,1,18,golds[2]); r(c,x+i+1,G-28,1,18,golds[0]); }
      if (open) { for (let i=0;i<4;i++) line(c,x+22+i*4,G-26+i*1.5,x+24+i*4,G-8+i,golds[1]); line(c,x+21,G-26,x+37,G-20,golds[2],2); }
      wheel(c,x-13,G-4,6,wood); wheel(c,x+13,G-4,6,wood);
    }
  },
  gaol(c,on) {
    wall(c,20,G-30,128,30,stone); for (let i=20;i<148;i+=8) if (hash(i,3)>.2) r(c,i,G-34,5,4,stone[3]);
    round(c,26,G-52,12,52,stone,'teeth'); round(c,142,G-46,12,46,stone,'teeth');
    wall(c,58,G-58,52,58,stone); for (let i=58;i<110;i+=8) r(c,i,G-62,5,4,stone[3]);
    for (const [x,y] of [[66,-50],[80,-50],[95,-50],[22,-40],[138,-34]]) { r(c,x,G+y,7,8,'#141726'); r(c,x+1,G+y,1,8,stone[2]); r(c,x+4,G+y,1,8,stone[2]); }
    for (let j=0;j<26;j++) { const w=j<8?4+j:12; r(c,84-w,G-26+j,2*w,1,'#12141f'); }
    line(c,70,G-24,62,G-1,wood[3],3); line(c,74,G-22,66,G-1,wood[2],3); line(c,98,G-20,108,G-4,wood[2],3); line(c,95,G-2,112,G-2,wood[3],2);
    for (const x of [50,118]) on.torch.push([x,G-24]);
  },
  fair(c,on) {
    tent(c,34,G,48,46,blues,cream); tent(c,132,G-1,46,42,reds,golds); pole(c,34,G-44,10,reds); pole(c,132,G-41,10,blues);
    r(c,62,G-14,46,14,wood[2]); planks(c,62,G-12,46,12,wood); slope(c,58,G-34,54,9,[reds[0],reds[0],reds[1],reds[2],cream[2]],3); for (let i=58;i<112;i+=6) r(c,i,G-26,3,3,cream[2]);
    r(c,60,G-26,2,26,wood[1]); r(c,108,G-26,2,26,wood[1]); for (let i=0;i<5;i++) { r(c,66+i*8,G-17,5,4,['#d64545','#e8a33a','#8dbb4a','#e8a33a','#d64545'][i]); }
    let px=34; for (let i=0;i<13;i++) { const x=34+i*7.6, y=G-52+q(9*sin(i/12*PI)); r(c,x,y,1,1,wood[4]); for (let j=0;j<5;j++) r(c,x+j*.4,y+1+j,5-j*.9,1,[reds[2],golds[2],blues[2]][i%3]); }
    for (const x of [16,152]) { r(c,x-5,G-10,10,10,wood[2]); r(c,x-4,G-10,3,10,wood[3]); r(c,x-5,G-8,10,1,stone[1]); r(c,x-5,G-3,10,1,stone[1]); }
  },
  graves(c,on) {
    bare(c,20,G,52,'#1b2038','#3a4a66'); bare(c,150,G,40,'#1b2038','#3a4a66');
    wall(c,62,G-34,44,34,dark,{course:5,brick:8}); roof(c,60,G-52,48,18,dark,4); r(c,83,G-60,2,9,stone[3]); r(c,80,G-57,8,2,stone[3]);
    for (let j=0;j<22;j++) { const w=j<6?3+j*.7:7; r(c,84-w,G-22+j,2*w,1,'#0d1a26'); } r(c,64,G-34,3,34,dark[4]); r(c,101,G-34,3,34,dark[2]);
    for (const [x,h,lean,t] of [[36,14,1,0],[48,10,-1,1],[118,13,-1,0],[132,16,1,1],[122,7,0,0],[28,7,0,1]]) { for (let j=0;j<h;j++) { const d=q(lean*(h-j)*.18); r(c,x-4+d,G-h+j,9,1,stone[1]); r(c,x-4+d,G-h+j,3,1,stone[3]); r(c,x-1+d,G-h+j,4,1,stone[2]); } if (t) { r(c,x-1+q(lean*h*.18),G-h-4,3,4,stone[3]); r(c,x-3+q(lean*h*.18),G-h-2,7,2,stone[2]); } else r(c,x-3+q(lean*h*.18),G-h-1,7,1,stone[3]); }
    on.glow.push([84,G-11,17,'#7dffc9']); on.water=[14,G-2,142];
  },
  lanterns(c,on) {
    planks(c,58,G-30,46,30,wood,5); for (let j=0;j<30;j++) { const w=2+j*1.12, bend=q((30-j)*(30-j)*.012); for (let i=-w;i<w;i++) r(c,81+bend+i,G-60+j,1,1,violet[0]&&['#231a3a','#3a2b5c','#584286','#7a62b0'][max(0,(i<-w*.2?3:i<w*.4?2:1)-(j%4===3?1:0))]); }
    door(c,76,G-17,9,17,'#ffb347'); r(c,63,G-22,7,7,'#ffd873'); r(c,66,G-22,1,7,wood[1]); r(c,92,G-22,7,7,'#ffd873'); r(c,95,G-22,1,7,wood[1]);
    line(c,58,G,50,G-2,wood[2],2); line(c,103,G,112,G-2,wood[2],2);
    for (const [x,h,s] of [[22,44,1],[44,34,-1],[126,36,1],[148,46,-1]]) { line(c,x,G,x+s*2,G-h,wood[2],2); line(c,x+s*2,G-h,x+s*9,G-h+1,wood[2],1); const lx=x+s*9; r(c,lx-2,G-h+4,5,6,'#ffce5a'); r(c,lx-1,G-h+3,3,1,wood[1]); r(c,lx-2,G-h+10,5,1,wood[1]); r(c,lx-1,G-h+5,2,3,'#fff6c8'); on.glow.push([lx,G-h+7,13,'#ffb84d']); }
    on.glow.push([80,G-9,16,'#ffb84d']); on.smoke.push([94,G-52]);
  },
  caravan(c,on) {
    for (const [x,tilt] of [[42,2],[118,-3]]) {
      for (let j=0;j<24;j++) { const w=j<8?14+j*1.1:23; for (let i=-w;i<w;i++) { const rib=(q(i+40)%9)===0; r(c,x+i,G-40+j+q(i*tilt*.05),1,1,cream[rib?0:i<w*.1?2:1]); } }
      for (let i=-25;i<25;i++) { r(c,x+i,G-16+q(i*tilt*.05),1,7,wood[i%6===0?1:i<0?3:2]); r(c,x+i,G-16+q(i*tilt*.05),1,1,wood[4]); }
      wheel(c,x-15,G-6+q(-15*tilt*.05),7,wood); wheel(c,x+15,G-6+q(15*tilt*.05),7,wood);
      for (let i=-18;i<16;i++) r(c,x+i,G-42+q(i*tilt*.05),1,2+q(2*hash(i,x)),dirt[i<0?3:2]);
    }
    wheel(c,80,G-7,8,wood); r(c,72,G-3,6,6,wood[3]);
    for (let x=6;x<162;x++) { const h=4+7*Math.pow(sin(x*.043+1),2)+2.5*sin(x*.21); for (let j=0;j<h;j++) r(c,x,G+5-j,1,1,dirt[j>h-2?3:j>h*.5?2:1]); }
    pole(c,80,G-10,26,reds);
  },
  hall(c,on) {
    planks(c,28,G-26,112,26,wood,5); slope(c,18,G-58,132,34,[snow[0],snow[0],snow[1],snow[2],snow[3]],16);
    for (const s of [-1,1]) for (let i=0;i<11;i++) { r(c,84+s*(58+i*.9)-1,G-56-i*1.1,3,2,wood[i>8?4:2]); }
    roof(c,64,G-56,40,30,wood,5); for (let j=0;j<30;j++) { const w=(25)*(j+1)/30; r(c,84-w-1,G-57+j,4,2,snow[3]); r(c,84+w-2,G-57+j,3,2,snow[2]); }
    planks(c,66,G-27,36,27,wood,4); for (let j=0;j<24;j++) { const w=j<6?3+j:9; r(c,84-w,G-24+j,2*w,1,j>16?'#fff0b0':j>8?'#ffcf62':'#ff9d3c'); }
    for (const x of [36,50,114,128]) { for (let j=-5;j<=5;j++) for (let i=-5;i<=5;i++) if (hypot(i,j)<5.4) r(c,x+i,G-14+j,1,1,hypot(i,j)>4?golds[1]:(i*j>0?reds[i<0?2:1]:cream[i<0?2:1])); r(c,x-1,G-15,3,3,golds[2]); }
    for (let x=18;x<150;x+=1) if (hash(x,9)>.55) r(c,x,G-25,1,2+q(3*hash(x,2)),snow[3]);
    on.glow.push([84,G-10,24,'#ffb84d']); on.smoke.push([112,G-60]);
  },
  fort(c,on) {
    for (let x=12;x<156;x+=5) { const h=26+q(3*hash(x,1)); if (x>72&&x<94) continue; r(c,x,G-h,4,h,wood[2]); r(c,x,G-h,2,h,wood[3]); r(c,x+3,G-h,1,h,wood[1]); r(c,x+1,G-h-2,2,2,wood[4]); }
    r(c,12,G-17,144,2,wood[1]);
    for (const x of [62,106]) { r(c,x-9,G-52,18,3,wood[4]); r(c,x-8,G-49,2,49,wood[3]); r(c,x+6,G-49,2,49,wood[1]); line(c,x-7,G-30,x+6,G-8,wood[2]); line(c,x+6,G-30,x-7,G-8,wood[2]); r(c,x-9,G-60,2,9,wood[3]); r(c,x+7,G-60,2,9,wood[1]); planks(c,x-9,G-57,18,6,wood,3); roof(c,x-9,G-70,18,11,slate,3); }
    for (let i=0;i<20;i+=3) { r(c,74+i,G-24,2,24,wood[1]); } r(c,72,G-28,24,4,wood[3]); r(c,72,G-28,24,1,wood[4]);
    pole(c,62,G-69,9,blues,-1); pole(c,106,G-69,9,blues);
    tent(c,34,G+4,28,19,golds,cream); tent(c,138,G+4,28,19,blues,cream);
    on.torch.push([70,G-32],[97,G-32]);
  },
  stones(c,on) {
    const rock=(x,w,h,lean)=>{ for (let j=0;j<h;j++) { const ww=w*(.78+.22*sin((j/h)*2.6+.4)), d=q(lean*(h-j)*.12); for (let i=0;i<ww;i++) { const v=i/ww; r(c,x-ww/2+i+d,G-h+j,1,1,cold[max(0,(v<.22?4:v<.55?3:v<.8?2:1)-(hash(x+i,j>>1)>.86?1:0)-(j>h-4?1:0))]); } } };
    rock(24,14,36,1); rock(146,14,38,-1); rock(48,16,48,-.4); rock(122,16,46,.5); rock(66,15,54,0); rock(102,15,54,0);
    for (let j=0;j<10;j++) for (let i=0;i<58;i++) r(c,55+i,G-63+j+q(sin(i*.2)),1,1,cold[max(0,(j<3?4:j<7?3:1)-(hash(i>>1,j)>.88?1:0))]);
    for (const [x,y] of [[24,-22],[146,-24],[48,-32],[122,-30],[66,-36],[102,-36]]) on.rune.push([x,G+y]);
    for (const [x,w] of [[36,9],[84,11],[134,8]]) { r(c,x-w/2,G-4,w,5,cold[2]); r(c,x-w/2,G-4,w*.5,2,cold[3]); }
    on.glow.push([84,G-20,26,'#7fd8ff']);
  },
  gate(c,on) {
    wall(c,0,G-34,168,34,dark,{course:5,brick:9}); for (let i=0;i<168;i+=9) r(c,i,G-39,6,5,dark[3]);
    for (const x of [44,124]) { round(c,x,G-66,15,66,dark,'teeth'); for (let j=0;j<16;j++) { const w=15*(j+1)/16; r(c,x-w,G-88+j,2*w+1,1,dark[1]); r(c,x-w,G-88+j,w*.7,1,dark[3]); } r(c,x-2,G-50,5,8,'#c08bff'); r(c,x-1,G-49,2,5,'#f2dcff'); }
    for (const x of [8,160]) { round(c,x,G-46,9,46,dark,'teeth'); r(c,x-1,G-34,3,6,'#c08bff'); }
    wall(c,60,G-56,48,56,dark,{course:5,brick:9}); for (let i=60;i<108;i+=8) r(c,i,G-60,5,4,dark[3]);
    for (let j=0;j<38;j++) { const w=j<14?5+j*.9:17.5; r(c,84-w-2,G-38+j,2*w+4,1,dark[4]); r(c,84-w,G-38+j,2*w,1,j<20?'#3a1f6e':j<30?'#6a3cc0':'#a878ff'); }
    for (let i=-14;i<16;i+=5) { r(c,84+i,G-36,1,36,'#120f22'); } r(c,68,G-20,32,1,'#120f22'); r(c,68,G-10,32,1,'#120f22');
    r(c,79,G-52,11,8,cream[2]); r(c,81,G-44,7,3,cream[1]); r(c,81,G-49,2,3,'#7a3cff'); r(c,86,G-49,2,3,'#7a3cff'); r(c,78,G-55,2,3,golds[1]); r(c,83,G-56,3,4,golds[2]); r(c,89,G-55,2,3,golds[1]);
    on.glow.push([84,G-12,30,'#8a4dff'],[44,G-46,11,'#8a4dff'],[124,G-46,11,'#8a4dff']); on.torch.push([62,G-14],[106,G-14]);
  },
  quarry(c,on) {
    // Three cut steps of rock, a crane over them and blocks waiting below.
    for (const [x,y,w,h] of [[46,64,72,22],[24,46,118,22],[3,28,162,28]]) { for (let j=0;j<h;j++) { const lean=q((h-j)*.18); for (let i=lean;i<w-lean;i++) { const n=(j<2?4:i<w*.35?3:i<w*.72?2:1)-(j>1&&(hash((x+i)>>2,(y-j)>>3)>.8||(i+j*3)%23===0)?1:0); r(c,x+i,G-y+j,1,1,stone[max(0,n)]); } } }
    for (let j=0;j<20;j++) { const w=j<5?6+j:11; r(c,84-w,G-20+j,2*w,1,'#12141f'); } r(c,72,G-22,24,3,wood[3]); r(c,72,G-22,3,22,wood[2]); r(c,93,G-22,3,22,wood[1]);
    line(c,136,G-28,136,G-80,wood[3],3); line(c,136,G-78,102,G-72,wood[3],2); line(c,136,G-64,118,G-75,wood[2],2); line(c,105,G-72,105,G-58,wood[1],1); r(c,99,G-58,13,9,cold[3]); r(c,99,G-58,13,2,cold[4]); r(c,108,G-56,4,7,cold[1]);
    for (const [x,w,h] of [[22,17,13],[40,12,9],[140,18,14],[124,11,8]]) { r(c,x-w/2,G-h,w,h,stone[2]); r(c,x-w/2,G-h,w,2,stone[4]); r(c,x-w/2,G-h+2,3,h-2,stone[3]); r(c,x+w/2-3,G-h+2,3,h-2,stone[1]); }
    wheel(c,56,G-4,5,wood); wheel(c,64,G-4,5,wood); r(c,50,G-13,20,6,wood[3]); r(c,50,G-13,20,1,wood[4]);
  },
  crater(c,on) {
    // A broken rim with fire at the bottom.
    for (let x=0;x<168;x++) { const d=abs(x-84)/84, h=26+24*Math.pow(1-abs(d-.55)/.55,2)*(d<1.1?1:0)+4*sin(x*.33)+3*sin(x*.9); for (let j=0;j<h;j++) { const n=(j>h-2?4:j>h*.7?3:j>h*.35?2:1)-(hash(x>>1,j>>1)>.82?1:0)-(x>84&&j<h-2?1:0); r(c,x,G-j,1,1,dark[max(0,n)]); } }
    for (let j=0;j<16;j++) { const w=30+j*1.1; r(c,84-w,G-30+j*1.9,2*w,2,j<3?'#ffd873':j<7?'#ff9a3c':j<11?'#d9502c':'#8a2a2c'); }
    for (const [x,y,l] of [[30,-12,14],[46,-6,20],[122,-8,22],[140,-16,12],[14,-6,10]]) { line(c,x,G+y,x+l*.5,G+y-4,'#ff7a34',1); line(c,x+l*.5,G+y-4,x+l,G+y-1,'#ffb347',1); }
    for (const [x,h] of [[20,16],[150,14],[38,10],[132,9]]) for (let j=0;j<h;j++) { const w=(h-j)*.4+1; r(c,x-w,G-j,w,1,dark[3]); r(c,x,G-j,w,1,dark[1]); }
    on.fire.push([58,G-26,52,14]); on.glow.push([84,G-22,46,'#ff6a28']); on.smoke.push([70,G-34],[98,G-36]);
  },
  den(c,on) {
    // The first boss's cave, with what is left of whoever came before.
    for (let x=2;x<166;x++) { const u=(x-84)/82, h=68*Math.sqrt(max(0,1-u*u))+4*sin(x*.4)+2*sin(x*1.1); for (let j=0;j<h;j++) { const v=(x/168)+(1-j/h)*.35, n=(j>h-2?4:v<.45?3:v<.8?2:1)-((j%9===8)||hash(x>>2,j>>2)>.86?1:0); r(c,x,G-j,1,1,stone[max(0,n)]); } }
    for (let j=0;j<46;j++) { const w=j<18?8+j*1.05:27+sin(j)*1; r(c,84-w-2,G-46+j,2*w+4,1,stone[0]); r(c,84-w,G-46+j,2*w,1,'#0d0f1a'); }
    for (const [x,h] of [[64,9],[74,6],[93,7],[103,10]]) for (let j=0;j<h;j++) r(c,x-(h-j)*.25,G-41+j+abs(x-84)*.42,max(1,(h-j)*.5),1,stone[3]);
    for (const [x,y] of [[30,0],[142,1],[52,2]]) { r(c,x-4,G+y-7,8,6,cream[2]); r(c,x-3,G+y-1,6,2,cream[1]); r(c,x-3,G+y-5,2,2,'#1b1526'); r(c,x+1,G+y-5,2,2,'#1b1526'); }
    for (const [x,l] of [[18,9],[40,7],[122,10],[152,8]]) { line(c,x,G,x+l,G-2,cream[2],2); r(c,x-1,G-1,3,3,cream[2]); r(c,x+l-1,G-3,3,3,cream[2]); }
    bare(c,14,G-20,30,'#2a2030','#5a4a52'); bare(c,154,G-22,26,'#2a2030','#5a4a52');
    r(c,76,G-24,5,3,'#ffcf62'); r(c,88,G-24,5,3,'#ffcf62'); on.glow.push([84,G-22,18,'#ff9a3c']); on.torch.push([46,G-14],[122,G-14]);
  },
  peak(c,on) {
    // The second boss's: a horned mountain on fire inside.
    for (let x=0;x<168;x++) { const d=abs(x-84), h=(d<14?80-d*.2:max(0,84-d*1.02))+3*sin(x*.5)+2*sin(x*1.3); for (let j=0;j<h;j++) { const n=(j>h-2?4:x<78?3:x<100?2:1)-((q(j+x*.4)%11===0)||hash(x>>1,j>>2)>.84?1:0); r(c,x,G-j,1,1,dark[max(0,n)]); } }
    for (const s of [-1,1]) for (let i=0;i<26;i++) r(c,84+s*(13+i*.75+(i>14?(i-14)*.5:0))-2,G-74-i*.75+(i>20?(i-20):0),5-i*.13,2,cream[s<0?2:1]);
    for (let j=0;j<44;j++) { const w=j<16?4+j*1.1:21; r(c,84-w-2,G-44+j,2*w+4,1,dark[0]); r(c,84-w,G-44+j,2*w,1,j<14?'#5a1c26':j<26?'#a83a2a':j<36?'#f07a34':'#ffd873'); }
    for (const x of [70,79,88,97]) for (let j=0;j<8;j++) r(c,x-(8-j)*.3,G-38+j+abs(x-84)*.4,max(1,(8-j)*.6),1,cream[2]);
    for (const [x,y,l] of [[38,-14,16],[52,-34,12],[112,-28,14],[124,-10,18]]) { line(c,x,G+y,x+l*.4,G+y-6,'#ff7a34',1); line(c,x+l*.4,G+y-6,x+l,G+y-3,'#ffb347',1); }
    on.glow.push([84,G-14,40,'#ff6a28']); on.fire.push([66,G-1,36,13]); on.smoke.push([84,G-78]);
  },
  inn(c,on) {
    wall(c,40,G-22,84,22,stone,{course:5,brick:9}); wall(c,40,G-42,84,20,plaster,{course:99,brick:99}); for (const x of [40,54,68,82,96,110,121]) r(c,x,G-42,3,20,wood[2]); r(c,40,G-24,84,3,wood[2]); r(c,40,G-24,84,1,wood[4]);
    slope(c,32,G-66,100,25,tile,9); r(c,108,G-76,9,16,stone[2]); r(c,108,G-76,9,2,stone[4]); r(c,114,G-74,3,14,stone[1]);
    door(c,76,G-17,12,17,'#ffb347'); for (const x of [47,60,100,112]) { r(c,x-2,G-15,9,8,wood[1]); r(c,x-1,G-14,7,6,'#ffd873'); r(c,x+2,G-14,1,6,wood[1]); } for (const x of [59,87,101]) { r(c,x,G-37,7,8,'#ffce5a'); r(c,x+3,G-37,1,8,wood[1]); }
    r(c,129,G-52,2,52,wood[3]); r(c,129,G-52,18,2,wood[3]); r(c,134,G-49,12,10,wood[2]); r(c,135,G-48,10,8,golds[1]); r(c,138,G-46,4,5,cream[2]); r(c,142,G-45,1,3,cream[2]);
    for (const x of [24,150]) { r(c,x-6,G-11,11,11,wood[2]); r(c,x-5,G-11,4,11,wood[3]); r(c,x-6,G-9,11,1,stone[1]); r(c,x-6,G-3,11,1,stone[1]); }
    on.glow.push([82,G-10,20,'#ffb84d']); on.smoke.push([112,G-78]);
  },
  yard(c,on) {
    for (let x=8;x<160;x+=9) { r(c,x,G-19,3,19,wood[3]); r(c,x+2,G-19,1,19,wood[1]); r(c,x,G-21,2,2,wood[4]); } r(c,8,G-14,152,2,wood[2]); r(c,8,G-7,152,2,wood[1]);
    slope(c,56,G-52,56,14,slate,5); r(c,60,G-38,3,38,wood[3]); r(c,105,G-38,3,38,wood[1]); r(c,60,G-26,48,2,wood[2]);
    for (const [x,k] of [[68,3],[76,4],[84,3],[92,4],[100,3]]) { line(c,x,G-2,x,G-30,wood[k],1); r(c,x-1,G-35,3,6,stone[4]); r(c,x+1,G-34,1,5,stone[2]); }
    for (const x of [26,42]) { r(c,x,G-34,3,34,wood[2]); r(c,x-9,G-26,21,3,wood[3]); r(c,x-5,G-29,13,14,golds[1]); r(c,x-5,G-29,4,14,golds[2]); r(c,x+5,G-29,3,14,golds[0]); r(c,x-3,G-39,9,9,cream[2]); r(c,x+3,G-38,3,8,cream[1]); r(c,x-5,G-23,13,1,wood[1]); }
    for (const x of [126,146]) { line(c,x-7,G,x-2,G-32,wood[2],2); line(c,x+8,G,x+3,G-32,wood[1],2); for (let j=-11;j<=11;j++) for (let i=-11;i<=11;i++) { const d=hypot(i,j); if (d<11.3) r(c,x+i,G-24+j,1,1,d<3?golds[2]:d<6?reds[i<0?2:1]:d<9?cream[i<0?2:1]:reds[i<0?1:0]); } }
    pole(c,84,G-51,18,blues); on.torch.push([56,G-20],[112,G-20]);
  },
  shrine(c,on) {
    for (const [y,w] of [[0,96],[-4,80],[-8,64]]) { r(c,84-w/2,G+y-4,w,5,cold[2]); r(c,84-w/2,G+y-4,w,1,cold[4]); r(c,84+w/2-6,G+y-3,6,4,cold[1]); }
    for (const x of [56,112]) { round(c,x,G-54,4,43,cold); r(c,x-7,G-57,14,4,cold[3]); r(c,x-7,G-57,14,1,cold[4]); r(c,x-6,G-14,12,3,cold[3]); }
    r(c,48,G-63,72,6,cold[3]); r(c,48,G-63,72,1,cold[4]); r(c,48,G-58,72,1,cold[0]); roof(c,50,G-79,68,16,cold,3);
    r(c,74,G-24,20,13,cold[2]); r(c,74,G-24,6,13,cold[3]); r(c,71,G-27,26,4,cold[3]); r(c,71,G-27,26,1,cold[4]);
    for (let j=-7;j<=7;j++) for (let i=-7;i<=7;i++) { const d=hypot(i,j); if (d<7.4) r(c,84+i,G-36+j,1,1,d<3?'#ffffff':d<5.5?'#c8f4ff':'#7fd8ff'); }
    bush(c,26,G-6,9,['#1d3a34','#2c5a48','#4a8460','#7fb57a']); bush(c,144,G-6,10,['#1d3a34','#2c5a48','#4a8460','#7fb57a']); for (const x of [38,130]) { r(c,x-3,G-13,7,13,cold[2]); r(c,x-3,G-13,2,13,cold[3]); r(c,x-4,G-15,9,3,cold[3]); }
    on.glow.push([84,G-36,30,'#7fd8ff']); on.rune.push([56,G-34],[112,G-34]); on.fire.push([35,G-15,7,8],[127,G-15,7,8]);
  },
};
const sheets={};
function sheetOf(id) {
  if (!sheets[id]) { const c=sheet(), on={fire:[],smoke:[],torch:[],glow:[],rune:[],water:null}; art[id](c,on); finish(c); sheets[id]={cv:c.canvas,on}; }
  return sheets[id];
}
/* ---------- what moves ---------- */
const flame=list('6b1a2c c83a2a f4742c ffb23e ffe27a fff8cf');
function fire(c,x,y,w,h,t) {
  const k=floor(t*12);
  for (let i=0;i<w;i++) {
    const a=.5+.5*sin(i*.9+k*.7)*sin(i*.37-k*.45), top=h*(.35+.65*a)*(.5+.5*sin(PI*(i+.5)/w))*(.8+.4*hash(i,k));
    for (let j=0;j<top;j++) r(c,x+i,y-j,1,1,flame[min(5,max(0,q(5*(1-j/top)-.6*hash(i+k,j))))]);
  }
}
function glow(c,x,y,rad,col,a=1) {
  const g=c.createRadialGradient(x,y,0,x,y,rad), h=n=>q(255*n*a).toString(16).padStart(2,'0');
  g.addColorStop(0,col+h(.5)); g.addColorStop(.5,col+h(.17)); g.addColorStop(1,col+'00'); c.fillStyle=g; c.fillRect(x-rad,y-rad,rad*2,rad*2);
}
// Paint a place with its feet at (x,y), k canvas pixels to one of its own.
function paint(c,id,x,y,k,t) {
  const {cv,on}=sheetOf(id); if (still.matches) t=1;
  c.save(); c.translate(q(x-W/2*k),q(y-G*k)); c.scale(k,k); c.imageSmoothingEnabled=false;
  c.drawImage(cv,0,0);
  if (on.water) {
    const [a,b,w]=on.water;
    for (let j=0;j<9;j++) { const half=w/2*Math.sqrt(1-((j-3.500)/6)**2); r(c,a+w/2-half,b+j,half*2,1,j===0?'#4f9aa0':'#1d4a5cd8'); }
    for (let i=0;i<15;i++) { const u=hash(i,5), s=.5+.5*sin(t*1.3+i*2.1), l=3+q(7*s*hash(i,8)); r(c,a+14+u*(w-34)+q(2*sin(t*.6+i)),b+1+(i%7),l,1,s>.55?'#9be6d6':'#3f8c94'); }
  }
  c.globalCompositeOperation='lighter';
  for (const [a,b,rad,col] of on.glow) glow(c,a,b,rad,col,.85+.15*sin(t*2+a));
  for (const [a,b] of on.torch) glow(c,a,b-3,17,'#ff8a32',.8+.2*sin(t*9+a));
  for (const [a,b,w,h] of on.fire) glow(c,a+w/2,b-h*.3,w*.95,'#ff6a28',.8+.2*sin(t*7+a));
  c.globalCompositeOperation='source-over';
  for (const [a,b] of on.smoke) for (let i=0;i<12;i++) { const u=(t*.13+i/12)%1, z=2+u*7; r(c,a+u*20+3*sin(u*6+t*.5)-z/2,b-u*38,z,z,(on.fire.length?'#2a2030':'#cfd6de')+(u>.7?'22':u>.35?'44':'66')); }
  for (const [a,b,w,h] of on.fire) fire(c,a,b+2,w,h,t+a);
  for (const [a,b] of on.torch) { r(c,a-.5,b,2,9,wood[2]); r(c,a-1,b-1,3,2,stone[1]); fire(c,a-2,b-1,5,8,t+a); }
  for (const [a,b] of on.rune) { const g=.55+.45*sin(t*1.7+a), col=g>.6?'#e4fbff':'#8fdcff'; for (const [i,j] of [[0,-4],[0,-3],[0,-2],[-2,-1],[-1,-1],[0,-1],[1,-1],[2,-1],[0,0],[0,1],[-1,2],[-2,3],[1,2],[2,3]]) r(c,a+i,b+j,1,1,col); }
  c.restore();
}
FO.journeyPlaces={paint,W,H,G,ids:Object.keys(art)};
})(window.FO);
