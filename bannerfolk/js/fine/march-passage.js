// The March, between two battles. Travel happens on a continuous strip of
// landscape. No pathing orders, terrain changes or combat ticks are needed.
(function (FO) {
'use strict';
if (!FO.flags.march || !FO.fine) return;
const {fine, world} = FO;
const {min, max, round, floor, sin, cos, abs, PI} = Math;
const clamp = x => max(0, min(1, x));
const mix = (a, b, k) => a + (b-a)*k;
function ease(a, b, t) {
  const q = clamp((t-a)/(b-a));
  return q*q*(3-2*q);
}
function canvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  return c;
}
function rect(c,x,y,w,h,col) {
  c.fillStyle=col;
  c.fillRect(round(x),round(y),round(w),round(h));
}
function glow(c,x,y,r,col) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col); g.addColorStop(1,col.slice(0,7)+'00');
  rect(c,x-r,y-r,r*2,r*2,g);
}
function star(c,x,y,r,color) {
  rect(c,x-r,y-1,r*2,2,color);rect(c,x-1,y-r,2,r*2,color);
}
const ink='#0e1421', gold='#ffd683', ivory='#fff7db', mint='#a6fff0';

// Capture the native two-world-unit pixels, including the mist outside a
// field. Both scenery painters look up their climate on world.ground.
const padX=1000, padY=640;
function field(scene) {
  const w=FO.W,h=FO.H, c=canvas(w/2+padX,h/2+padY);
  rect(c,0,0,c.canvas.width,c.canvas.height,ink);
  c.setTransform(.5,0,0,.5,padX/2,padY/2);
  const previous=world.ground;
  try {
    world.ground={scene};
    if(FO.flags.atlas)fine.daylight.edges(c,w,h);
    c.drawImage(fine.ground(scene),0,0,w,h);
    fine.horizon?.finish(c,w,h);
  } finally {world.ground=previous}
  // Phone portrait can see past this temporary strip. Finish the mist
  // before the cache runs out, even at the widest step of the pan.
  c.resetTransform();
  const W=c.canvas.width,H=c.canvas.height;
  for(const [x,y,a,b] of [[0,0,210,0],[W,0,W-210,0],[0,0,0,128],[0,H,0,H-128]]) {
    const g=c.createLinearGradient(x,y,a,b);
    g.addColorStop(0,ink);g.addColorStop(.95,ink+'00');
    rect(c,min(x,a),min(y,b),abs(x-a)||W,abs(y-b)||H,g);
  }
  return c.canvas;
}
// Stagger the join in each row. Only a short swath around the gate needs
// a mask. The rest of each landscape stays pixel-identical to the board.
function join(left,right,gate,offset) {
  const h=left.height, x0=round((padX+gate)/2)-80;
  const c=canvas(right.width+offset/2,h), strip=canvas(160,h);
  const mask=strip.createImageData(160,h);
  for(let y=0,i=3;y<h;y++) {
    const bend=11*sin(y*.062)+5*sin(y*.178)+3*sin(y*.73);
    for(let x=0;x<160;x++,i+=4) {
      mask.data[i]=255*ease(22,138,x+bend+4*sin(x*3.741+y*8.263));
    }
  }
  strip.putImageData(mask,0,0);
  strip.globalCompositeOperation='source-in';
  strip.drawImage(right,offset/2-x0,0);
  c.drawImage(left,0,0);
  c.drawImage(strip.canvas,x0,0);
  const x1=x0+160, sx=x1-offset/2;
  c.drawImage(right,sx,0,right.width-sx,h,x1,0,right.width-sx,h);
  return c.canvas;
}

const stone='#292736',warm='#dbb680';
function tower() {
  const c=canvas(96,86);
  c.translate(55,72);
  const px=(x,y,w,h,col)=>rect(c,x,y,w,h,col);
  // The recessed face looks west. Rows of broken brick wrap around the
  // sunlit corner under the battlements.
  for(let j=0;j<10;j++)px(-30-j*2,j-5,52+j*2,1,'#251f334d');
  px(-19,-52,38,51,stone);
  const row=['#52506a','#68657a','#555169','#726674'];
  const day=['#a08574','#ad8b70','#98796b','#a58c7c'];
  for(let j=0;j<8;j++) {
    const y=j*6-49;
    for(let k=0;k<5;k++) {
      const x=k*10-18-(j%2)*6,a=max(-18,x),b=min(x+9,18);
      if(b<=a)continue;
      const lit=a>=0;
      px(a,y,b-a,5,(lit?day:row)[(j+k*3)%4]);
      px(a,y,b-a-1,1,lit?'#d4ac80':'#82788a');
      px(a,y+4,b-a,1,lit?'#846662':'#4f4b60');
      if((k+j)%3)px(a,y+1,1,1,lit?'#e6c388':'#8d8794');
    }
  }
  function ledge(y,w) {
    px(-w,y,w*2,5,stone);px(-w+1,y,w*2-2,3,'#756976');
    px(2,y,w-3,3,'#b18c73');px(-w+1,y,w*2-2,1,warm);
    px(-w+2,y+1,2,1,'#a48c82');px(12,y,4,1,ivory);
  }
  ledge(-8,21);ledge(-4,23);ledge(-51,21);
  px(-22,-58,44,6,stone);px(-20,-57,40,3,'#504453');
  for(let k=-22;k<22;k+=12) {
    px(k,-63,9,10,stone);px(k+1,-62,7,8,'#716573');
    px(k+3,-62,5,8,'#b39678');px(k,-63,9,2,'#ecc28e');
    px(k+4,-60,4,1,'#d4aa7d');
  }
  ledge(-54,23);
  // Blue company standard with a woven gold star.
  px(-9,-45,17,2,'#33283d');px(-10,-46,19,1,warm);
  for(let x=-7;x<=6;x++) {
    const n=28-floor(abs(x+.5)*.72);
    px(x,-44,1,n,abs(x)>5?'#142745':x<0?'#184467':'#286e91');
    px(x,n-47,1,1,'#ecac5c');
  }
  px(-5,-44,2,20,'#28618a');px(1,-44,1,22,'#448dac');
  for(let i=-5;i<=5;i++) {
    const w=abs(i)<=1?4-abs(i)*2:1;
    px(-w,-33+i,2*w,1,abs(i)===5?warm:gold);
  }
  for(const side of [-1,1]) {
    px(side*14-2,-35,4,11,stone);px(side*14-4,-35,8,3,stone);
    px(side*14-3,-35,6,1,warm);px(side*14,-31,1,5,'#a36b53');
  }
  return c.canvas;
}
let parapet;
function bastion(c,y,t,company) {
  c.save();c.translate(0,y);c.scale(2,2);
  if(!parapet)parapet=tower();
  c.drawImage(parapet,-55,-72);
  const px=(x,y,w,h,col)=>rect(c,x,y,w,h,col);
  px(-2,-96,3,39,stone);px(-1,-96,1,39,warm);
  if(company&&FO.bannerArt) {
    FO.bannerArt.standard(c,company.id,0,-96,0,-58,t,0,1,0,company.veteran);
  } else for(let j=1;j<=29;j++) {
    const k=sin(j*.29+t*5),f=sin(j*.22+t*4);
    const top=-92+round(k*j*.075+j*.08),h=13-max(0,j-22);
    px(-j-1,top,1,h,'#14334f');
    px(-j-1,top,1,h-2,f<-.4?'#246482':f>.64?'#479db0':'#3385a7');
    px(-j-1,top,1,1,gold);
    if(abs(j-10)<5) {
      const w=abs(j-10)<2?3:1;
      px(-j-1,top+6-w,1,2*w,ivory);
    }
  }
  if(!company) star(c,0,-96,3,gold);
  for(const side of [-1,1]) {
    const x=side*14,phase=t*13+side;
    glow(c,x,-38,18+2*sin(phase),'#ff9537aa');
    px(x-3,-39,6,4,'#e85523');px(x-2,-41+sin(phase),4,6,'#ffb63c');
    px(x-1+sin(phase*.75),-43+cos(phase),2,5,'#ffae29');px(x-1,-39,2,4,ivory);
    for(let j=0;j<4;j++) {
      const f=(t*1.1+j*.25)%1;
      px(x-4*f+sin(j*7+f*5)*2,-42-13*f,1,1,j%2?gold:ivory);
    }
  }
  c.restore();
}
// The doors retract into the stonework. Their opening coincides with the
// first ranks narrowing to pass between the watchtowers.
function doors(c,t) {
  const k=ease(1.68,2.24,t);
  c.save();c.translate(0,434);c.scale(2,2);
  // Broken stone sills under the iron runners, with a worn centre track.
  for(let j=0;j<24;j++) {
    const y=j*6-71;
    for(let i=-2;i<=2;i++) {
      const x=i*10-4-(j%2)*4;
      const grit=sin(i*357+j*179);
      if(abs(x)>15+9*grit)continue;
      const w=7+round(1.8*grit);
      rect(c,x,y,w,5,'#392d393f');
      rect(c,x+1,y,w-1,4,grit<0?'#85706170':'#a58d7066');
      rect(c,x+1,y,w-2,1,'#ffd79a54');
    }
  }
  if(k<1) {
    c.beginPath();c.rect(-20,-65,40,130);c.clip();
    for(let j=-8;j<8;j++) {
      const y=j*8+(j<0?-1:1)*round(k*66);
      rect(c,-12,y,24,8,'#382635');rect(c,-11,y,22,6,'#754332');
      rect(c,-8,y,12,6,'#a25937');rect(c,-6,y,4,6,'#bc7444');
      rect(c,-11,y,22,1,'#e8a960');rect(c,6,y+1,4,6,'#563137');
      for(const x of [-9,5]) {
        rect(c,x,y,4,8,'#3b3645');rect(c,x+1,y,2,8,'#61555a');
        rect(c,x+1,y+3,2,2,warm);
      }
    }
    for(const d of [-1,1]){
      const y=d*round(k*66);
      for(let i=0;i<6;i++)rect(c,i-6,y+d*i,12-2*i,1,i<2?ivory:gold);
      // A brief scuff of dust where the bolts slide along the track.
      for(let j=0;k>0&&j<6;j++) {
        const q=(k*3+j*.37)%1;
        rect(c,(j%2?1:-1)*(8+q*7),y-d*q*10,2+q*2,2,'#f5d29f66');
      }
    }
  }
  c.restore();
}

function glimmer(c,u,q) {
  if(q<=0||q>=1)return;
  const x=u.x,y=u.y+u.def.r*.8,r=max(12,u.def.r);
  c.save();c.globalAlpha=sin(PI*q);
  glow(c,x,y-r,3.6*r,'#80ffeac2');
  c.strokeStyle=mint;c.lineWidth=1.4;
  c.beginPath();c.ellipse(x,y,r*(1+1.2*q),r*(.34+.47*q),0,0,2*PI);c.stroke();
  for(let i=0;i<16;i++) {
    const a=i*7.72,b=y-r*(.3+q*(1+(i%4)));
    const px=x+cos(a)*r*(.4+q+.5*sin(i));
    if(i%5===1)star(c,px,b,2.7,ivory);
    else rect(c,px,b,1.7,2.8,i%2?mint:gold);
  }
  if(q<.42)star(c,x,y-5-1.8*r*q,5,mint);
  c.restore();
}
function dust(c,u,t) {
  const r=u.def.r;
  c.save();
  for(let j=0;j<3;j++) {
    const k=(t*2.7+u.id*.42+j/3)%1;
    c.globalAlpha=.43*(1-k);
    rect(c,u.x-r*(.45+1.7*k),u.y+r*.8-4*k+sin(u.id+j)*3,3+5*k,2,j===1?'#d7c4a0':'#fff0bc');
  }
  c.restore();
}

// A continuous speed at the gate keeps even a rearmost unit striding
// through it. The two endpoint speeds are zero, so the party comes to rest.
function position(p,gate,offset,t) {
  const {x,y,tx,ty,u,row,cross,start,end}=p;
  const a=cross-start,b=end-cross;
  const dx=gate-x,ex=tx+offset-gate,speed=min(dx/a,ex/b)*1.42;
  const left=t<cross, q=left?clamp((t-start)/a):clamp((t-cross)/b);
  const s=q*q*(3-2*q);
  u.x=left ? x+dx*s-speed*a*q*q*(1-q) : gate+ex*s+speed*b*q*(1-q)*(1-q);
  const into=ease(start,cross-.18,t),out=ease(cross+.18,end,t);
  u.y=mix(mix(y,row,into),ty,out);
  const pace=left ? 6*q*(1-q)*dx/a+speed*q*(3*q-2) : 6*q*(1-q)*ex/b+speed*(1-q)*(1-3*q);
  u.moving=pace>9;
  u.travelSpeed=u.vx=pace;
  u.phase=u.id*1.73+(u.x-x)*.64/(4+u.def.r*.8);
}
function assemble(actors) {
  const line=[...actors].sort((a,b)=>a.y-b.y);
  const lanes=Array.from({length:min(line.length,5)},()=>[]),party=[];
  line.forEach((p,i)=>lanes[floor(i*lanes.length/line.length)].push(p));
  // Keep the front ranks first and the wounded stragglers separated.
  // An offset per lane avoids the whole company snapping into one file.
  lanes.forEach((group,lane)=>{
    group.sort((a,b)=>(b.x+b.tx)-(a.x+a.tx));
    const spread=min(1.02,(group.length-1)*.235);
    group.forEach((p,col)=>{
      const lead=clamp((p.x+p.tx-900)/450);
      const rank=col/max(1,group.length-1)-.5;
      const stagger=(.5-lead)*(.4-spread*.3);
      const cross=2.72+stagger+rank*spread;
      party.push({...p,u:{...p.u,pop:0,face:1},row:429+(lane-(lanes.length-1)*.5)*39,
        start:1.04+.04*(lane%3)+.13*(1-lead),cross,end:4.02+.05*(lane%3),
        time:.025+.05*(lane%5)});
    });
  });
  return party;
}
function create({fromScene,toScene,actors,foes,fromCamera,toCamera}) {
  const reduced=!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const duration=reduced ? .7 : 4.2;
  const gate=round(max(1120,...actors.map(p=>p.x+152))/2)*2;
  const offset=gate-round(min(308,...actors.map(p=>p.tx-145))/2)*2;
  const old=field(fromScene),next=fromScene===toScene?old:field(toScene);
  const strip=reduced?null:join(old,next,gate,offset);
  const party=assemble(actors),waiting=foes.map(u=>({...u,x:u.x+offset,face:-1,moving:false,pop:0}));
  const company=party.find(p=>p.u.banner)?.u.banner;
  const fallen=new Map(party.filter(p=>p.fallen).map(p=>[p.u,p.time]));
  const visible=()=>true;
  function draw(view,elapsed) {
    const {ctx:c,vw,vh,dpr}=view;
    // Show the whole company restored in place, then dissolve directly
    // to their next formation if the player prefers reduced motion.
    const t=reduced ? (elapsed<duration/2 ? .84 : 4.2) : min(duration,elapsed);
    const out=ease(.87,1.46,t),enter=ease(3.38,4.13,t);
    const travel=ease(1.03,4.16,t),over=ease(1.04,2.6,t)*(1-ease(2.61,4.16,t));
    // Both pennants stay below the route while the gate is centred.
    const middle=min(vw/720,vh/700,fromCamera.z*1.08,toCamera.z*1.08);
    const z=mix(mix(fromCamera.z,toCamera.z,travel),middle,over);
    const cx=mix(fromCamera.x+vw/(2*fromCamera.z),toCamera.x+offset+vw/(2*toCamera.z),travel);
    const cy=mix(mix(fromCamera.y+vh/(2*fromCamera.z),toCamera.y+vh/(2*toCamera.z),travel),407,over);
    c.save();
    c.resetTransform();c.globalCompositeOperation='source-over';c.globalAlpha=1;c.imageSmoothingEnabled=false;
    rect(c,0,0,c.canvas.width,c.canvas.height,ink);
    c.setTransform(z*dpr,0,0,z*dpr,(vw/2-cx*z)*dpr,(vh/2-cy*z)*dpr);
    function backdrop(cv,x) {c.drawImage(cv,x-padX,-padY,cv.width*2,cv.height*2)}
    if(out<1)backdrop(old,0);
    if(out>0&&enter<1) {
      c.globalAlpha=out;backdrop(strip,0);
      c.save();c.translate(gate,0);
      doors(c,t);bastion(c,310,t,company);
      c.restore()
    }
    if(enter>0) {
      c.globalAlpha=enter;backdrop(next,offset);
    }
    c.globalAlpha=1;
    if(!reduced&&FO.flags.atlas) {
      // Weather belongs to its field. Leaves on one side of the threshold
      // can coexist with snow on the other.
      const seam=gate+(1-out)*FO.W-enter*FO.W;
      c.save();
      c.beginPath();c.rect(seam-3*FO.W,-FO.H,3*FO.W,3*FO.H);c.clip();
      fine.daylight.weather(c,t,fromScene);
      c.restore();
      c.save();
      c.beginPath();c.rect(seam,-FO.H,3*FO.W,3*FO.H);c.clip();
      c.translate(offset,0);fine.daylight.weather(c,t,toScene);
      c.restore();
    }
    const units=[];
    for(const p of party) {
      const {u,fallen,time}=p;
      position(p,gate,offset,t);
      if(fallen&&t<time+.22)continue;
      units.push(u);
    }
    if(out>0)units.push(...waiting);
    units.sort((a,b)=>(!!a.def.flying-!!b.def.flying)||a.y-b.y);
    fine.shadows(c,out>.5?units:units.filter(u=>u.team),visible);
    for(const u of units) {
      const time=fallen.get(u);
      const up=time==null?1:ease(time+.22,time+.58,t);
      const r=u.def.r;
      if(!u.team)c.globalAlpha=out;
      if(u.moving&&!u.def.flying)dust(c,u,t);
      if(up<1) {
        c.save();
        c.beginPath();c.rect(u.x-5*r,u.y-6*r,10*r,6.82*r);c.clip();
        c.translate(0,2.6*r*(1-up)-sin(PI*up)*r*.64);
      }
      const hover=u.def.flying?-.4*r+sin(t*4+u.id)*2:0;
      fine.unit(c,u,t,hover,z*dpr);
      if(up<1)c.restore();
      c.globalAlpha=1;
    }
    for(const p of party)if(p.fallen)glimmer(c,p.u,(t-p.time)/.96);
    if(out>0&&enter<1) {
      c.save();c.translate(gate,0);c.globalAlpha=out*(1-enter);bastion(c,704,t,company);c.restore();
    }
    if(reduced) {
      c.resetTransform();c.globalAlpha=1-abs(clamp(elapsed/duration)*2-1);
      rect(c,0,0,c.canvas.width,c.canvas.height,ink);
    }
    c.restore();
  }
  return {duration,draw};
}
FO.marchPassage={create};
})(window.FO);
