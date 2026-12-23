// Signals travel out from the staff. Their marks follow the fighters who
// answered, so the player can see which part of a formation got the order.
(function (FO) {
'use strict';
if (!FO.flags.banners) return;
const w=FO.world, {round:q,min,max,abs,hypot,sin,cos,PI,floor}=Math;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const live=[], tau=PI*2;
const sat=n=>max(0,min(1,n));
const frac=x=>x-floor(x);
const seed=i=>frac(sin(i*7.189+13.77)*47111.31);
const reset=()=>{live.length=0;};
FO.on('start',reset);
FO.on('reset',reset);
FO.on('banner',(u,id,units)=>{
  const d=FO.banners.get(id), x=u.x, y=u.y;
  // Reserve the front of large charges for the most visible accents.
  const hits=units.slice(0,22).map(t=>({t,x:t.x,y:t.y,delay:min(.16,hypot(t.x-x,t.y-y)/1100)}));
  if (live.length===16) live.shift();
  live.push({d,x,y,u,hits,at:w.time,pull:u.banner.upgrade===1,dur:{oak:3,horn:3,phoenix:6,wolf:3,raven:2,lantern:1.2,storm:.8}[id]});
});
function box(c,x,y,width,height,ink) {
  c.fillStyle=ink;
  c.fillRect(q(x),q(y),q(width),q(height));
}
function line(c,x,y,X,Y,ink,r=1) {
  const dx=X-x,dy=Y-y,n=max(1,q(max(abs(dx),abs(dy))/r));
  c.fillStyle=ink;
  for(let i=0;i<=n;i++) c.fillRect(q(x+dx*i/n),q(y+dy*i/n),r,r);
}
function shine(c,x,y,r,col) {
  box(c,x-r,y,r*2+1,1,col);box(c,x,y-r*1.4,1,r*2.8+1,col);
  box(c,x-1,y-1,3,3,'#fff8cb');
}
function halo(c,x,y,r,color,stretch=.6) {
  c.save();c.translate(x,y);c.scale(1,stretch);
  const g=c.createRadialGradient(0,0,1,0,0,r);
  g.addColorStop(0,color+'9a');g.addColorStop(.5,color+'33');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore();
}
// An open arc, interrupted by the silhouettes of soldiers under its protection.
function range(c,z,u) {
  const b=u.banner,d=FO.banners.get(b.id),r=d.radius;
  c.save();
  c.lineWidth=1.2/z;c.strokeStyle=d.color+'8c';
  c.beginPath();c.arc(u.x,u.y,r,0,tau);c.fillStyle=d.color+'0c';c.fill();
  c.setLineDash([8/z,7/z]);c.stroke();c.setLineDash([]);
  const hostiles=b.id==='raven'||b.id==='storm';
  const active=w.mode==='running';
  const affected=active?FO.banners.targets(u):w.units;
  c.strokeStyle=d.color;c.lineWidth=1.6/z;
  for(const t of affected) {
    if(t===u || !active && (!t.alive || (t.side===u.side)===hostiles || hypot(t.x-u.x,t.y-u.y)>r))continue;
    c.beginPath();c.ellipse(t.x,t.y+t.def.r*.7,t.def.r+4,t.def.r*.57,0,.1,PI-.1);c.stroke();
  }
  c.restore();
}
// Keep the full reach on the ground as the brighter rim counts down.
// Simulation time freezes the same ring on pause, including on Auto.
function rallyRing(c,z,u,left=0) {
  const post=FO.march?.phase==='paused' && FO.marchLeader.canSchedule() && FO.marchLeader.destination;
  const {x,y}=post || u,r=FO.banners.rallyRadius(u);
  const steady=FO.banners.rallySteady(u),count=left>0 && !reduced.matches;
  const start=-PI/2, portion=count ? sat(left/FO.banners.rallyDuration) : 1;
  c.save();
  c.globalAlpha=left ? sat(left*5) : .77;
  const edge=c.createRadialGradient(x,y,r*.84,x,y,r);
  edge.addColorStop(0,'#ffd67c00');edge.addColorStop(1,steady?'#ffd67c38':'#ffd67c20');
  c.beginPath();c.arc(x,y,r,0,tau);
  c.fillStyle=edge;c.fill();
  c.lineWidth=3/z;c.strokeStyle='#54321247';c.stroke();
  c.lineWidth=1.25/z;c.strokeStyle='#ffe1a468';c.stroke();
  const end=start+tau*portion;
  c.beginPath();c.arc(x,y,r,start,end);
  c.lineWidth=(steady?2.5:2)/z;c.strokeStyle=steady?'#ffe392':'#ffdb84cf';c.stroke();
  if(count) {
    c.translate(x+r*cos(end),y+r*sin(end));c.rotate(PI/4);
    c.fillStyle='#583422';c.fillRect(-3.5/z,-3.5/z,7/z,7/z);
    c.fillStyle='#ffe799';c.fillRect(-2.5/z,-2.5/z,5/z,5/z);
  }
  c.restore();
}
function ground(c,z) {
  FO.bannerMoment?.ground(c,z);
  const m=FO.march;
  const preview=m?.active && (m.phase==='ready' && (!FO.objectives?.active || FO.bannerFx.aiming) || m.phase==='fight' && FO.bannerFx.aiming);
  // Once someone could be saved, show how far the one raise reaches.
  const bearer=FO.flags.oneRaise && !preview && m?.active && m.phase==='fight' && w.units.find(u=>u.tag && u.alive && u.banner);
  if(bearer && FO.banners.ready(bearer) && FO.banners.hurt(bearer).length) {
    const {radius,color}=FO.banners.get(bearer.banner.id);
    c.save();c.lineWidth=2/z;c.strokeStyle=color+'d0';c.setLineDash([8/z,7/z]);
    c.beginPath();c.arc(bearer.x,bearer.y,radius,0,tau);c.stroke();c.restore();
  }
  const rally=FO.flags.marchRally && m?.active && (m.phase==='fight' || m.phase==='paused');
  if(preview || rally) {
    const carrier=w.units.find(u=>u.tag && u.alive && u.banner);
    const left=rally && carrier && FO.banners.rallyRemaining(carrier);
    if(left) rallyRing(c,z,carrier,left);
    else if(carrier) {
      if(preview) range(c,z,carrier);
      // Preview the smaller rally area within the normal banner reach.
      // On pause drawPlan handles the outer ring and prospective targets.
      if(FO.flags.marchRally && (m.phase==='ready' || (preview || m.phase==='paused') && (!FO.banners.reason(carrier,true) || m.phase==='paused' && FO.marchLeader.canSchedule()))) {
        rallyRing(c,z,carrier);
      }
    }
  } else if(w.mode==='edit') {
    const picked=FO.view?.picked?.find(u=>u.banner);
    if (picked) range(c,z,picked);
  }
  for(let j=live.length-1;j>=0;j--) {
    const e=live[j], a=w.time-e.at;
    if(a>e.dur || a<0) {live.splice(j,1);continue;}
    const {d,x,y}=e;
    c.save();
    // The company's own call has its wave in js/fine/banner-moment.js.
    if(!reduced.matches && a<.48 && !(FO.bannerMoment && e.u.tag && FO.march?.active)) {
      const k=a/.48, storm=d.id==='storm', r=d.radius*(storm && e.pull?(1-k)**2:1-(1-k)**3);
      c.globalAlpha=(1-k)**1.7*(storm?.8:.45);
      const g=c.createRadialGradient(x,y,r*.68,x,y,max(r,1));
      g.addColorStop(0,d.color+'00');g.addColorStop(1,d.color+'b4');
      c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
      c.lineWidth=storm?3:1.5;c.strokeStyle=d.color;c.stroke();
    }
    for (const {t,delay} of e.hits) {
      if(!t.alive || a<delay) continue;
      const k=a-delay, foot=t.y+t.def.r*.56;
      if(k<.7) {
        c.globalAlpha=.82*sat(1-k/.7);
        halo(c,t.x,foot,2.4*t.def.r,d.color);
      }
      c.globalAlpha=.9*sat((e.dur-a)*4);
      if(d.id==='oak' && k<3) {
        // The roots spread along the ground and grip each braced foot.
        const l=(t.def.r+4)*sat(k*5);
        for(const sign of [-1,1]){
          for(const h of [0,1]) {
            const color=h?'#e0dc86':'#614436',y=foot+3-2*h;
            line(c,t.x,y,t.x+sign*l*.65,y+2,color,2);
            line(c,t.x+sign*l*.65,y+2,t.x+sign*l*1.45,y-4,color,2);
            line(c,t.x+sign*l*.8,y+1,t.x+sign*l*1.14,y+5,color);
          }
        }
      }
      if(d.id==='horn' && !reduced.matches) {
        const h=frac(k*2.4);
        c.globalAlpha*=k<.8?.94:t.moving?.54:.16;
        for(let i=0;i<3;i++){
          const xx=t.x+(t.face||1)*(t.def.r+7+i*7+6*h);
          for(const sign of [-1,1]) line(c,xx,foot,xx-5*t.face,foot+sign*5,i===0?'#fff4ae':d.color,2);
        }
      }
    }
    c.restore();
  }
}
const birds=[
  ['21........12','.31......13.','.331....133.','..23144132..','....2122....','.....11.....'],
  ['............','......4.....','122122313322','.3312112122.','..2..11..3..','.....1......'],
  ['............','......4.....','....3123....','..13211221..','.131.11.231.','13........31']
];
function bird(c,x,y,i,k) {
  const f=birds[[0,1,2,1][(floor(k*18)+i)%4]];
  const pal=['','#191830','#34244e','#8363aa','#e0b6ff'];
  f.forEach((row,j)=>{for(let m=0;m<row.length;m++)if(row[m]!=='.')box(c,x+m-6,y+j-3,1,1,pal[row[m]]);});
}
function wings(c,x,y,k) {
  const a=sat(k*5),flap=sin(k*6);
  for(let i=0;i<7;i++) {
    const span=(32-i*2)*a;
    for(const s of [-1,1]) {
      const X=x+s*span,Y=y-(1-i*.21)*span*(.46+flap*.46);
      line(c,x+s*3,y+i,X,Y,'#e8552c',3);
      line(c,x+s*3,y+i-1,x+(X-x)*.85,Y,'#ffb334',2);
      line(c,x+s*3,y+i-1,x+(X-x)*.54,Y*.6+y*.4,'#fff4ae');
    }
  }
}
function bolt(c,x,y,X,Y,k,i) {
  let px=x,py=y;
  const n=max(4,q(hypot(X-x,Y-y)/9)),frame=floor(k*24);
  for(let j=1;j<=n;j++) {
    const r=j===n?0:9;
    const nx=x+(X-x)*j/n+r*(seed(j*5+i+frame)-.5),ny=y+(Y-y)*j/n+r*(seed(j+frame*2)-.5);
    line(c,px-1,py-1,nx-1,ny-1,'#668eff',3);
    line(c,px,py,nx,ny,'#d9fbff');
    px=nx;py=ny;
  }
}
// A single gold chevron marks allies who could rally now. Once the
// call lands the chevron rises and splits, then fades with the effect.
function secondWind(c,z) {
  const m=FO.march;
  if(!m?.active || (m.phase!=='fight' && m.phase!=='paused'))return;
  const carrier=FO.flags.oneRaise?w.units.find(u=>u.tag && u.alive && u.banner):FO.marchLeader?.actor;
  const ready=carrier?.banner && !FO.banners.reason(carrier,m.phase==='paused');
  const waiting=ready?FO.flags.oneRaise?FO.banners.hurt(carrier):FO.banners.wounded(carrier):[];
  c.save();
  for(const u of w.units) {
    if(!u.tag || !u.alive || u.under || u.untargetable)continue;
    const active=u.secondWind>w.time;
    if(!active && !waiting.includes(u))continue;
    const elapsed=active?3+w.time-u.secondWind:0;
    const lift=active&&!reduced.matches?6*sat(elapsed/.4):0;
    const unit=FO.flags.oneRaise?max(1.5,2.4/z):max(1,1.7/z),x=u.x,y=u.y-u.def.r*2.2-(u.z||0)-(FO.flags.oneRaise?12:7)-lift;
    c.globalAlpha=active?sat((u.secondWind-w.time)*2):.98;
    if(active && elapsed<.5 && !reduced.matches)halo(c,x,y,15,'#ffcb69');
    for(let j=0;j<=(active?1:0);j++){
      const a=y-j*unit*3;
      for(let i=-2;i<=2;i++) {
        const dx=x+i*unit,dy=a+abs(i)*unit*.7;
        box(c,dx-unit*.55,dy-unit*.45,unit*2,unit*2.25,'#573620');
      }
      for(let i=-2;i<=2;i++)box(c,x+i*unit,y+(abs(i)*.7-j*3)*unit,unit,1.25*unit,i?'#ffca55':'#fffbd3');
    }
  }
  c.restore();
}
function over(c,z) {
  if(FO.flags.marchCommander || FO.flags.oneRaise && w.mode!=='edit')secondWind(c,z);
  for(const e of live) {
    const {x,y,u,hits,d}=e, a=w.time-e.at;
    if(a<0 || a>e.dur) continue;
    c.save();
    if(a<.38) {
      c.globalAlpha=sat(1-a/.38);
      halo(c,u.x,u.y-u.def.r*2-16,31,d.color,1);
      shine(c,u.x,u.y-u.def.r*2-16,8*(1-a/.38),d.color);
    }
    hits.forEach(({t,delay},i)=>{
      const k=a-delay;
      if(k<0 || !t.alive && d.id!=='storm')return;
      const r=t.def.r, X=t.x, Y=t.y-r*1.95-(t.z||0);
      c.globalAlpha=sat((e.dur-a)*4);
      if(reduced.matches) {
        if(k<.75)shine(c,X,Y-4,3,d.color);
        return;
      }
      switch(d.id) {
        case 'oak':
          if(k>.88)return;
          for(let j=0;j<7;j++){
            const t=frac(k*1.1+j*.15),s=j%2?1:-1;
            const x=X+s*(r+4+sin(j*71+k*4)*6), y=Y+2*r-41*t;
            c.globalAlpha=sin(PI*t)*sat((.88-k)*4);
            line(c,x,y,x+sin(k*14+j)*3,y-2,j%3?'#bad962':'#67a649',2);
            box(c,x,y-1,2,1,'#fff79a');
          }
          break;
        case 'horn':
          if(k>1.28 || !t.moving && k>.35)return;
          for(let j=0;j<4;j++){
            const h=frac(k*1.8+i*.7+j*.25), len=12+22*h;
            const x=X-t.face*(r+len), y=Y+r*.72+j*4;
            c.globalAlpha=sin(h*PI)*sat((1.28-k)*1.6);
            line(c,x,y,x+len*.67*t.face,y-2,j%2?'#ffc960':'#fff0ba',j%2?2:1);
          }
          break;
        case 'wolf': {
          const mark=hits[0].t;
          if(!mark.alive)return;
          if(!i) {
            const size=r+9+sin(k*7);
            for(const sign of [-1,1]){
              const cx=X+sign*size,cy=Y+r*.9;
              line(c,cx,cy,cx+sign*5,cy-9,d.color,2);
              line(c,cx,cy,cx+sign*5,cy+5,'#fcffff',2);
              line(c,cx,cy-3,cx-sign*4,cy-2,d.color,2);
            }
          } else if(k<.52) {
            const h=1-(1-k/.52)**2, dx=mark.x-X,dy=mark.y-mark.def.r-Y-r;
            for(let j=0;j<3;j++){
              const z=max(0,h-.14),dip=16+j*4;
              line(c,X+dx*z,Y+r+dy*z-dip*sin(z*PI),X+dx*h,Y+r+dy*h-dip*sin(h*PI),j===0?'#edfffd':d.color);
            }
          }
          break;
        }
        case 'phoenix':
          if(k<.62) {
            c.globalAlpha=sat((.62-k)*4);
            wings(c,X,Y+13-k*27,k);
          }
          if(!t.phoenixUntil)return;
          for(let j=0;j<7;j++){
            const h=frac(k*(1.4+j*.05)+j/7);
            c.globalAlpha=sat((e.dur-a)*2)*sin(h*PI);
            box(c,X+sin(i+j*2.6+h*3)*(r+5),Y+2*r+4-h*48,2,4-3*h,j%2?'#ff9d32':'#ffeb77');
          }
          break;
        case 'raven':
          if(k>1.32 || i>=10)return;
          for(let j=0;j<2;j++){
            const s=(i+j)%2?1:-1,h=1-(1-k/1.32)**2;
            const x=X+s*(h*51+7*j+sin(i+k*10)*8);
            const y=Y-h*(41+seed(12*i+j)*38)+j*10;
            c.globalAlpha=sat((1.32-k)*2);
            bird(c,x,y,i+j,k);
            box(c,x-4*s,y+sin(k*5+j)*4+10,2,3,'#a076cc');
          }
          break;
        case 'lantern':
          if(k>.96)return;
          for(let j=0;j<5;j++){
            const h=frac(k+j*.2);
            const x=X+sin(h*5+j*3)*(r+1), y=Y+2*r+5-h*(r*2+30);
            c.globalAlpha=sin(h*PI)*sat((.96-k)*3);
            if(j%2)shine(c,x,y,3,d.color);
            else {box(c,x,y,2,6,'#fff29f');box(c,x-2,y+2,6,2,'#fff29f');}
          }
          break;
        case 'storm':
          if(k>.38 || i>=10)return;
          c.globalAlpha=sat((.38-k)*5);
          bolt(c,x,y-u.def.r,X,Y+r,k,i);
          shine(c,X,Y+r,4,'#aefaff');
          break;
      }
    });
    c.restore();
  }
}
FO.bannerFx={ground,over,aiming:false};
})(window.FO);
