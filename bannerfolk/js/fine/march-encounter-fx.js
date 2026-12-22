// One threatened fighter, one signal. Work in CSS pixels so the mark and its
// timer stay readable as the battle camera pulls out. All animation is driven
// by battle time, including flecks, arrows and the response at the point of impact.
(function(FO){
'use strict';
if(!FO.flags.marchEncounters)return;
const {min,max,round,ceil,hypot,sin,cos,PI}=Math;
const tau=2*PI, sat=n=>min(1,max(0,n));
const dark='#33222c', ember='#ff8051', amber='#ffd887', cream='#fff6c6', mint='#81f7cd', teal='#163f47';
const alert=[
  '.aaaaaaaaaaa.',
  'abbbbbbbbbbba',
  'abcccccccccba',
  'abcccdddcccba',
  'abcccdddcccba',
  'abcccdddcccba',
  'abcccdddcccba',
  'abccccdccccba',
  'abcccccccccba',
  '.abccdddccba.',
  '..abcdddcba..',
  '...abcccba...',
  '....abbba....',
  '.....aba.....',
  '......a......'
];
const guard=[
  '.....aaa.....',
  '...aabbbaa...',
  '.aabbcccbbaa.',
  'abbcccccccbba',
  'abcccccccdcba',
  'abccccccdddba',
  'abcccccdddcba',
  'abcddcdddccba',
  'abcdddddcccba',
  '.abcdddcccba.',
  '.abccdcccbba.',
  '..abbcccbba..',
  '...abbbbba...',
  '....abbba....',
  '......a......'
];
const hit=[
  '....aaaaa....',
  '..aabbbbbaa..',
  '.abbbcccbbba.',
  '.abcddcddcba.',
  'abccddcddccba',
  'abcccdddcccba',
  'abccccdccccba',
  'abcccdddcccba',
  'abccddcddccba',
  '.abcddcddcba.',
  '.abbbcccbbba.',
  '..aabbbbbaa..',
  '....aaaaa....'
];
function crest(p,x,y,s,safe,failed){
  const art=safe?guard:failed?hit:alert;
  const colors=safe?{a:teal,b:mint,c:'#267365',d:'#fffee0'}:{a:dark,b:'#ffb265',c:'#aa3732',d:cream};
  const x0=round(x-6.5*s),y0=round(y-art.length*s);
  for(let j=0;j<art.length;j++){
    const row=art[j];
    for(let i=0;i<row.length;){
      let end=i+1;
      while(row[i]===row[end])end++;
      if(colors[row[i]]){
        p.fillStyle=colors[row[i]];
        p.fillRect(x0+i*s,y0+j*s,(end-i)*s,s);
      }
      i=end;
    }
  }
}
// Sample in screen space, always using square pixels on the diagonals.
function stroke(p,x,y,X,Y,size,color){
  const dx=X-x,dy=Y-y,n=max(1,ceil(max(Math.abs(dx),Math.abs(dy))/size));
  p.fillStyle=color;
  for(let j=0;j<=n;j++)p.fillRect(round(x+dx*j/n-size/2),round(y+dy*j/n-size/2),size,size);
}
function arc(p,x,y,r,color,size,start,end){
  if(end<=start)return;
  p.beginPath();p.ellipse(x,y,r,r*.48,0,start,end);
  p.strokeStyle=color;p.lineWidth=size;p.stroke();
}
function timer(p,x,y,r,q,safe,guardFraction,inReach){
  const from=-PI*.5, end=from+q*tau;
  arc(p,x,y,r,dark+'aa',5,from,from+tau);
  arc(p,x,y,r,cream+'55',2,from,from+tau);
  arc(p,x,y,r,safe?mint:q>guardFraction?amber:ember,3,from,end);
  if(!safe && q>guardFraction){
    // The coral portion is the part of the count that can be guarded.
    arc(p,x,y,r,ember,3,from,from+guardFraction*tau);
  }
  for(const s of [-1,1]){
    const a=x+s*(r+2);
    if(inReach){
      barb(p,a,y,-s,0,6,amber);
      continue;
    }
    stroke(p,a,y,a+s*4,y,4,dark);
    stroke(p,a,y,a+s*4,y,2,safe?mint:cream);
  }
  if(q<1){
    const a=round(x+cos(end)*r),b=round(y+sin(end)*r*.48);
    p.fillStyle=cream;p.fillRect(a-2,b-2,4,4);
  }
}
// The little pair of barbs at a hostile's feet points at its real target.
function barb(p,x,y,nx,ny,size,color){
  for(const s of [-1,1]){
    const a=x-size*(nx+ny*s*.8),b=y-size*(ny-nx*s*.8);
    stroke(p,a,b,x,y,4,dark);
    stroke(p,a,b,x,y,2,color);
  }
}
// The warning is on an overlay, but its path should pass behind fighters.
function occluded(x,y){
  for(const u of FO.world.units){
    if(!u.alive || u.under || Math.abs(u.x-x)>u.def.r*1.1)continue;
    const dy=y-u.y+(u.z||0);
    if(dy>=-u.def.r*2 && dy<=u.def.r*.8)return true;
  }
  return false;
}
// A single ranging arc for a volley, two offset tracks for a pincer and
// straight footsteps for a rush. Stop before the threatened sprite.
function approach(p,kind,actors,X,Y,r,z,time,still){
  const count=kind==='flank'?min(actors.length,2):1;
  for(let n=0;n<count;n++){
    const a=actors[n?actors.length-1:0];
    const x=a.x*z,y=a.y*z+(kind==='volley'?-1:.75)*a.def.r*z;
    const dx=X-x,dy=Y-y,d=hypot(dx,dy);
    const gap=max(18,a.def.r*z*1.7);
    if(d<gap+r+32)continue;
    const bow=kind==='volley'?-min(d*.35,75):kind==='flank'?(n?1:-1)*min(d*.26,68):0;
    const step=still?0:(time*1.2)%1;
    const total=max(4,round(d/13));
    for(let i=1;i<total;i++){
      const t=(i+step)/total;
      if(d*t<gap || d*(1-t)<r+14)continue;
      const u=x+t*dx,v=y+t*dy+bow*sin(PI*t);
      if(occluded(u/z,v/z))continue;
      const w=round(u),h=round(v);
      p.fillStyle=dark+'9c';p.fillRect(w-2,h-2,5,5);
      p.fillStyle=amber;p.fillRect(w-1,h-1,3,3);
    }
  }
}
function arrows(p,actors,x,y,z,q,s){
  for(let i=0;i<6;i++){
    const a=actors[i%actors.length];
    const u=a.x*z,v=(a.y-a.def.r)*z;
    const dx=x+(i-2.5)*s*8-u,dy=y+((i*7)%5-2)*s*3-v;
    const t=(q-i*.036)/(1-i*.036);
    if(t<0)continue;
    const h=min(138,max(49,hypot(dx,dy)*.48))*(1-i*.078);
    const X=u+t*dx,Y=v+t*dy-4*h*t*(1-t);
    const vy=dy+4*h*(2*t-1),speed=hypot(dx,vy)||1;
    const aX=dx/speed*s,aY=vy/speed*s;
    stroke(p,X,Y,X-10*aX,Y-10*aY,s+2,dark);
    stroke(p,X,Y,X-10*aX,Y-10*aY,s,amber);
    stroke(p,X-8*aX,Y-8*aY,X-10*aX,Y-10*aY,s*2,ember);
    stroke(p,X,Y,X-aX,Y-aY,s+1,cream);
  }
}
function charge(p,actors,X,Y,z,q,s){
  for(const u of actors.slice(0,3)){
    const x=u.x*z,y=(u.y+u.def.r*.76)*z;
    const dx=X-x,dy=Y-y,d=hypot(dx,dy)||1;
    for(let j=-1;j<=1;j++){
      const k=sat(q*q-Math.abs(j)*.06);
      const a=x+k*dx-j*dy/d*7*s,b=y+k*dy+j*dx/d*7*s;
      const len=min(30*s,d*.5)*k/d;
      stroke(p,a,b,a-len*dx,b-len*dy,2*s,'#9a5737a6');
      stroke(p,a,b,a-len*dx*.67,b-len*dy*.67,s,j?ember:amber);
      if(!j)barb(p,a,b,dx/d,dy/d,s*4,cream);
    }
  }
}
function pincer(p,actors,X,Y,z,q,s){
  for(const sign of actors.length>1?[-1,1]:[-1]){
    const a=actors[sign<0?0:actors.length-1], x=a.x*z,y=a.y*z;
    const dx=X-x,dy=Y-y,offset=sign*max(52,min(100,hypot(dx,dy)*.35));
    for(let j=0;j<12;j++){
      const t=q*q-j*.017;
      if(t<0)break;
      const u=x+dx*t,v=y+dy*t+offset*sin(PI*t);
      p.fillStyle=j<3?cream:j<6?amber:'#d8564599';
      p.fillRect(round(u),round(v),s*2,s*2);
    }
  }
}
// Use the same moving radius as the banner. Its own planning and active
// rings take precedence. Only a successful call earns the mint check.
function reach(p,captain,z,inside,phase){
  if(phase==='paused' || FO.bannerFx.aiming || FO.banners.rallyRemaining(captain))return;
  p.save();
  if(!inside)p.setLineDash([6,7]);
  p.beginPath();p.arc(captain.x*z,captain.y*z,FO.banners.rallyRadius(captain)*z,0,tau);
  p.strokeStyle='#56392066';p.lineWidth=3;p.stroke();
  p.strokeStyle=inside?'#ffe398de':'#ffdda78f';p.lineWidth=inside?2:1.5;p.stroke();
  p.restore();
}
// Short twin wakes sit behind the feet of fighters who actually received
// the boost. Leave their heads and the melee clear for strikes and healing.
function momentum(p,z,still,age){
  const s=z<.92?1:2;
  for(const u of FO.world.units){
    if(!u.alive || u.under || u.untargetable || (u.carried && !u.riding))continue;
    const effect=u.st.find(status=>status.id==='raidMomentum');
    if(!effect)continue;
    p.globalAlpha=sat(effect.t*3)*(.67+.33*sat(1-age));
    const x=round((u.x+u.def.r*.83)*z),y=round((u.y+u.def.r*.65)*z);
    for(let j=0;j<2;j++){
      const t=still?.5:(age*1.4+j*.5+u.id*.13)%1;
      const len=(4+3*(1-t))*s;
      const a=x+round(t*5*s),b=y+j*s*2;
      stroke(p,a,b,a+len,b,s+1,dark);
      stroke(p,a,b,a+len,b,s,ember);
      stroke(p,a,b,a+s,b,s,cream);
    }
  }
}
// One brief clash at the recorded impact position, so a shove doesn't
// drag debris after the victim. A guard sends the sparks back upwards.
function impact(p,kind,x,y,age,s,safe){
  const t=sat(age/.64),ease=1-(1-t)**3;
  const c=safe?mint:ember;
  if(safe){
    arc(p,x,y,11+35*ease,mint,3*(1-t)+1,0,tau);
  }else if(kind==='flank' && t<.47){
    for(const dir of [-1,1])stroke(p,x-dir*12*s,y-20*s,x+dir*11*s,y+3*s,2*s,cream);
  }else if(kind==='volley'){
    for(let i=-2;i<=2;i++){
      const u=x+i*9*s,v=y+((i*i)%3)*s*3;
      stroke(p,u,v,u+4*s,v-9*s,s,dark);
      stroke(p,u+3*s,v-8*s,u+4*s,v-10*s,2*s,ember);
    }
  }
  for(let i=0;i<13;i++){
    const a=i*2.4,d=(12+5*(i%5))*ease*s;
    const dx=cos(a)*d,dy=sin(a)*d*.48;
    const u=x+dx,v=y+dy-4*t*(1-t)*s*((safe?15:5)+i%7);
    p.fillStyle=i%3?c:cream;
    p.fillRect(round(u),round(v),s*(i%2+1),s);
  }
}
const crestScale=z=>z>2.2?3:z<.73?1:2;
function onMark(point,cam,u){
  const z=cam.z,s=crestScale(z);
  const x=(u.x-cam.x)*z+(u.banner?4*s:0);
  const y=(u.y-cam.y-u.def.r*2.08-(u.z||0))*z-4-alert.length*s/2;
  return Math.abs(point.x-x)<=max(14,6.5*s+3) && Math.abs(point.y-y)<=max(14,alert.length*s/2+3);
}
function draw(p,z,reduced,plan,phase){
  if(!plan?.target || !['ready','fight','paused'].includes(phase))return;
  const {target:u,kind,at,guarded,resolved}=plan;
  const now=phase==='ready'?0:FO.world.time;
  const age=resolved?max(0,now-plan.ended):0;
  if(age>4 || resolved==='broken')return;
  const safe=guarded || resolved==='held';
  const still=reduced || phase==='ready';
  const x=(resolved?plan.x:u.x)*z,y=(resolved?plan.y:u.y)*z;
  const unitSize=u.def.r*z,s=max(1,min(3,round(z*1.26))),r=max(14,unitSize*1.38+5);
  const foot=y+unitSize*.75,top=y-unitSize*2.08-(u.z||0)*z;
  p.save();
  // Fractional camera offsets otherwise leave fine pixel detail striped.
  const cam=p.getTransform();
  p.setTransform(cam.a/z,0,0,cam.d/z,round(cam.e),round(cam.f));
  p.setLineDash([]);
  if(!resolved){
    const actors=plan.attackers.filter(a=>a.alive && a.side===0 && !a.under && !a.untargetable && (!a.carried || a.riding));
    if(kind==='flank')actors.sort((a,b)=>a.y-b.y);
    const before=at-now,open=now+1e-7>=plan.warn;
    const signal=open && !safe && plan.captain?.alive && plan.captain.side===1 && plan.captain.banner;
    const inside=signal && FO.encounters.inReach(plan.captain);
    if(signal)reach(p,plan.captain,z,inside,phase);
    if(!safe)for(const a of actors){
      const ax=a.x*z,ay=(a.y+a.def.r*.8)*z,dx=x-ax,dy=foot-ay,d=hypot(dx,dy);
      const l=a.def.r*z+8;
      if(d>l+r+8)barb(p,ax+l*dx/d,ay+l*dy/d,dx/d,dy/d,6,open?ember:amber);
    }
    if(actors.length){
      const duration=kind==='volley'?.72:.4;
      if(!safe && (before>duration || reduced))approach(p,kind,actors,x,foot,r,z,now,still);
      if(!still && before<=duration){
        const t=sat(1-before/duration);
        if(kind==='volley')arrows(p,actors,x,foot,z,t,s);
        else if(kind==='flank')pincer(p,actors,x,y,z,t,s);
        else charge(p,actors,x,foot,z,t,s);
      }
    }
    timer(p,x,foot,r,sat((reduced?ceil(before):before)/at),safe,(at-plan.warn)/at,inside);
  }else{
    if(resolved==='hit')momentum(p,z,still,age);
    if(age>1.08){p.restore();return;}
    if(!reduced && age<.64){
      p.globalAlpha=sat(1-age/.64);
      impact(p,kind,x,foot,age,s,safe);
    }
  }
  p.globalAlpha=sat((1.08-age)*3);
  const size=crestScale(z);
  const rise=still?0:Math.min(1,age/.5)*10;
  // Damage numbers rise above the fighter. Keep the hit result beneath
  // its footprint, where it cannot obscure the damage that was taken.
  if(resolved==='hit')crest(p,x,foot+size*14+5,size,false,true);
  else crest(p,x+(u.banner?size*4:0),top-4-rise,size,safe,false);
  p.restore();
}
FO.encounterFx={draw,onMark};
})(window.FO);
