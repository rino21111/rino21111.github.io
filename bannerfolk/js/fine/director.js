// A wide master shot, a first contact push, then short close shots of
// active fronts. A cut is never driven by a single stray projectile.
(function(FO){
'use strict';
const fine=FO.fine;if(!fine)return;
const world=FO.world,{max,min,abs,exp,round,floor,hypot}=Math;
const ease=t=>{const a=FO.clamp(t,0,1);return a*a*(3-2*a)};
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
let first,focus,next,slow,previous,last,record,leaders,startHP,drive;
const pile=new Map(),recent=[],slides=[],streak=new WeakMap();
const id=s=>document.getElementById(s);
function reset(){
  punch.t=-1;hold=drive=-100;
  first=next=Infinity;focus=previous=record=last=null;slow=-100;
  pile.clear();recent.length=slides.length=0;
  leaders=FO.teams.map(()=>null);startHP=FO.teams.map(()=>0);
  for(const u of world.units){
    if(!leaders[u.team]||u.def.cost>leaders[u.team].cost)leaders[u.team]=u.def;
    startHP[u.team]+=u.maxHp
  }
}
FO.on('reset',reset);FO.on('start',reset);
// Keep both flanks in view while the centre folds. Reframe once the
// initial wave has passed through the ranks, not on every new contact.
FO.on('skid',(u,velocity)=>{
  if(drive>=0||world.mode!=='running')return;
  // A bow or a flier can score the first hit ahead of the charge.
  if(world.time-first>3.5)return;
  let x=u.x,y=u.y;
  if(FO.flags.coherence){
    // Look for momentum travelling through a line. Two isolated duels
    // across the map or one bouncing fighter don't count as a wave.
    if(velocity<60)return;
    while(slides.length&&(world.time-slides[0].t>.24||slides.length>=16))slides.shift();
    let weight=velocity;
    for(const a of slides){
      if(a.u===u||a.u.side!==u.side||hypot(u.x-a.x,u.y-a.y)>165)continue;
      weight+=a.velocity;
      x+=(a.x-x)*a.velocity/weight;y+=(a.y-y)*a.velocity/weight
    }
    slides.push({u,x:u.x,y:u.y,velocity,t:world.time});
    if(weight===velocity||weight<285)return
  }else if(velocity<=180||!u.def.shotCatch)return;
  drive=slow=world.time;first=min(first,drive);next=drive+6.1;
  focus={x,y,t:drive,formation:true}
});
function clash(u,weight){
  const time=world.time,x=u.x,y=u.y;
  const key=round(y/145)*1000+round(x/185);
  let a=pile.get(key);
  if(!a){a={x,y,power:0,t:time};pile.set(key,a)}
  const old=a.power*exp((a.t-time)*1.7);
  a.power=old+weight;
  a.x+=(x-a.x)*weight/a.power;a.y+=(y-a.y)*weight/a.power;a.t=time;
  if(!Number.isFinite(first)){
    first=time;next=time+6.1;slow=time
  }
}
FO.on('hit',(u,n)=>{
  if(world.mode!=='running'||n<1)return;
  clash(u,min(100,n)+7);
  if(n>=120&&world.time-slow>8&&focus&&hypot(u.x-focus.x,u.y-focus.y)<140)slow=world.time
});
// Score the place where the two bodies meet. Keep the existing shot
// length and camera limits, so a busy exchange never forces a cut.
FO.on('exchange',(a,b,e)=>{
  if(!FO.flags.exchanges||world.mode!=='running'||reduced?.matches)return;
  const {kind,power,nx,ny}=e;
  if(kind==='catch'||kind==='plant'||kind==='hammer'||kind==='wall'){
    clash(e,38+power*51);
    // The incoming rush already has a kick on swing. A brace reverses
    // it, and a collision with terrain recoils along the wall normal.
    if(kind==='catch'||kind==='wall')kick(e.x,e.y,nx,ny,2+power*3.3);
    else if(kind==='plant')kick(e.x,e.y,nx,ny+.28,1.4+power*2.5)
  }else if(kind==='spring'||kind==='backfire'||kind==='vault'||FO.flags.coherence&&kind==='ram'){
    clash({x:(a.x+b.x)*.5,y:(a.y+b.y)*.5},30+power*38)
  }
});
FO.on('rank',e=>{
  if(!FO.flags.coherence||!FO.flags.ranks||world.mode!=='running'||!isFinite(first))return;
  if(e.kind==='split'||e.kind==='rally')clash(e,28+min(42,e.count*4))
});
FO.on('death',(u,a)=>{
  if(world.mode!=='running')return;
  const time=world.time;
  clash(u,min(165,u.def.cost)+34);
  if(!a||a===u||u.team===a.team||!a.def)return;
  let s=streak.get(a);
  if(!s||time-s.t>1.4)s={n:0};
  s.t=time;s.n++;streak.set(a,s);
  const weight=(s.n>1?65*s.n:0)+min(280,u.def.cost||0);
  if(weight>=86&&(!record||weight>record.weight||time-record.t>1.9)){
    record={u,a,n:s.n,t:time,weight};
    if(s.n>2&&time-slow>7)slow=time
  }
  if(recent.length<90)recent.push({x:u.x,y:u.y,t:time,side:u.team})
});
function best(time,center){
  let strongest=0,p=null;
  for(const [key,a] of pile){
    if(time-a.t>2.4){pile.delete(key);continue}
    // Slight preference for the central lane at first contact, then
    // favour a different active front if both are equally busy.
    const bias=center?1.35-min(.86,abs(a.y-FO.H*.5)/FO.H*2):
      previous&&hypot(a.x-previous.x,a.y-previous.y)<160?.6:1;
    const score=a.power*exp((a.t-time)*1.25)*bias;
    if(score>strongest){strongest=score;p=a}
  }
  return p&&{x:p.x,y:p.y}
}
function frame(dt,fit,bottom){
  const view=FO.view,c=view.cam,time=world.time,w=view.vw,h=max(100,bottom-60),mid=55+h*.5;
  const speed=FO.ui.speed;
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,count=0;
  let rush=0,aimX=0,aimY=0;
  for(const u of world.units){
    if(!u.alive||u.under)continue;
    const r=u.def.r*1.45;
    x0=min(x0,u.x-r);x1=max(x1,u.x+r);
    y0=min(y0,u.y-r-(u.z||0)-(u.def.flying?r*.6:0));y1=max(y1,u.y+r);count++
    if(!isFinite(first)&&u.moving&&u.target?.alive){
      const a=u.target;
      if(FO.flags.coherence){
        if(!FO.isCharging(u))continue;
        const dx=a.x-u.x,dy=a.y-u.y;
        if((u.vx-a.vx)*dx+(u.vy-a.vy)*dy<=32*hypot(dx,dy))continue
      }else if(!(u.ts.run&&u.hitMul>1.5&&(a.def.shotCatch||FO.flags.exchanges&&a.def.thrust)))continue;
      const lead=ease((390-hypot(a.x-u.x,a.y-u.y))/240);
      rush+=lead;aimX+=lead*(.72*a.x+.28*u.x);aimY+=lead*(.72*a.y+.28*u.y)
    }
  }
  if(!count)return;
  const width=x1-x0+115,height=y1-y0+88;
  const mobile=w<760;
  const maxZoom=mobile?1.95:3.45, base=max(fit.z,min(w/width,h/height,maxZoom));
  let cx=(x0+x1)/2,cy=(y0+y1)/2,z=base;
  const age=time-first;
  if(!reduced?.matches&&speed<=2){
    if(age>=0&&age<1&&!focus){
      focus=best(time,true);
      if(focus)focus.t=first
    }
    if(time>=next){
      previous=focus;
      const a=best(time,false);
      if(a){focus={...a,t:time};next=time+8.3}
      else next=time+.65
    }
    // Hold a selected front. Follow its centre of mass, ignoring short
    // spikes in firepower from another fight until the next wide shot.
    if(focus){
      const elapsed=time-focus.t;
      let nearby=0,weight=0,x=0,y=0;
      for(const a of pile.values()){
        if(time-a.t>1.3||hypot(a.x-focus.x,a.y-focus.y)>194)continue;
        const v=a.power*exp((a.t-time)*2);x+=a.x*v;y+=a.y*v;weight+=v;nearby++
      }
      if(nearby){
        const k=1-exp(-dt/.78);
        focus.x+=(x/weight-focus.x)*k;focus.y+=(y/weight-focus.y)*k
      }
      const wave=focus.formation;
      const hold=wave||focus.t===first?3.3:3.85;
      // A tracking pan here would cancel the retreat on screen. Leave the
      // ground fixed while the first few ranks give way.
      if(wave&&!mobile){
        if(elapsed<.58)return;
        // Resume from the held composition without first pulling back.
        if(!focus.start)focus.start={x:c.x+w*.5/c.z,y:c.y+mid/c.z,z:c.z};
        const a=1-ease((elapsed-1.5)/.5);
        cx+=(focus.start.x-cx)*a;cy+=(focus.start.y-cy)*a;z+=(focus.start.z-z)*a
      }
      let push=ease((elapsed+(wave?-.58:.25))/(wave?.92:1.05))*(1-ease((elapsed-hold)/1.6));
      if(mobile)push=.88+.12*push;
      const close=min(maxZoom,max(base,min(w/480,h/290)));
      z+=(close-z)*push;cx+=(focus.x-cx)*push;cy+=(focus.y-12-cy)*push;
      if(elapsed>hold+1.65&&mobile&&!nearby){
        const a=best(time,false);if(a){focus.x=a.x;focus.y=a.y}
      }
    }else if(!isFinite(first)){
      // Follow the advance even when the archers at the rear stand still.
      const approach=1+.25*ease(time/2.8);
      z=min(maxZoom,z*approach);
      // Frame a massed rush before the lines meet, leaving the rear
      // ranks in the shot so displacement has a stationary reference.
      if(!mobile&&rush>1){
        const a=ease((rush-1)/3.5);
        cx+=(aimX/rush-cx)*a;cy+=(aimY/rush-cy)*a;
        z+=max(0,min(maxZoom,w/705,h/425)-z)*a
      }
    }
  }
  if(mobile)z=max(z,min(.83,h/FO.H*1.45));
  const x=c.x+w*.5/c.z,y=c.y+mid/c.z;
  const k=1-exp(-dt/(mobile?.45:.34));
  c.z+=(z-c.z)*(1-exp(-dt/(z<c.z?.5:.39)));
  c.x=x+(cx-x)*k-w*.5/c.z;c.y=y+(cy-y)*k-mid/c.z
}
// One damped recoil per local collision, in the direction of the force.
// A stampede concentrates into the first big hit rather than rattling the
// view with a new random offset for every attacker in the line.
const punch={t:-1,weight:0,dx:0,dy:0};
let hold=-100;
function kick(x,y,dx,dy,weight){
  const view=FO.view,time=world.time;
  if(!view?.vw||reduced?.matches||world.mode!=='running'||FO.flags.director===false)return;
  const c=view.cam,offset=max(abs((x-c.x)*c.z/view.vw-.5),abs((y-c.y)*c.z/view.vh-.5));
  const amp=weight*max(0,min(1,1.95-offset*3.8))*min(1,view.vw/980);
  if(amp<1||time-punch.t<.32&&amp<punch.weight*1.38)return;
  const d=hypot(dx,dy)||1;
  punch.t=time;punch.weight=min(6.5,amp);
  punch.dx=dx/d;punch.dy=dy/d;
  if(amp>=4.5&&time-hold>2.8&&time-slow>1.1)hold=time
}
fine.action.onStrike((u,charged,d,t)=>{
  if(!charged&&d.r<20&&!d.attack.splash)return;
  if(!t)return;
  const dx=t.x-u.x,dy=t.y-u.y;
  kick(t.x,t.y,dx,dy+(charged?0:30),charged?4.3:min(6,d.r*.16))
});
FO.on('land',(u,t)=>{if(!t.soft)kick(u.x,u.y,(t.x1-t.x0)*.1,96,2+u.def.r*.14)});
FO.on('boom',(x,y,r,kind)=>{if(kind!=='heal')kick(x,y,0,1,r*.066)});
function recoil(){
  const t=world.time-punch.t;
  if(world.mode!=='running'||t<0||t>.33||FO.ui.speed>2||reduced?.matches)return null;
  const a=punch.weight*exp(-11*t)*Math.sin(47*t)*1.47;
  return [punch.dx*a,punch.dy*a]
}
function rate(){
  const t=world.time-slow;
  if(reduced?.matches||FO.flags.moments===false)return 1;
  const wave=world.time-drive;
  if(wave>=0&&wave<.84)return .21+.24*ease(wave/.095)+.55*ease((wave-.37)/.47);
  const contact=world.time-hold;
  if(contact>=0&&contact<.085)return .38+.62*ease(contact/.085);
  if(t<0||t>.54)return 1;
  return .44+.56*ease((t-.15)/.39)
}
// A playable overview doubles as a jump control when the director looks
// closely at one front. Its map is cached until the underlying tiles change.
let version=-1,baseMap;
function map(view,fit){
  const wrap=id('overview'),c=view.cam;
  if(!wrap)return;
  const active=world.mode==='running'||world.mode==='paused';
  wrap.hidden=!active||view.vw<980||view.vh<570||c.z<fit.z*1.22||!id('dock').classList.contains('shut');
  if(wrap.hidden)return;
  const m=id('miniField'),g=m.getContext('2d'),W=m.width,H=m.height;
  const k=W/FO.W,l=H/FO.H;
  if(!baseMap||version!==world.tileVersion){
    baseMap=document.createElement('canvas');baseMap.width=W;baseMap.height=H;
    const b=baseMap.getContext('2d');b.fillStyle='#1e3440';b.fillRect(0,0,W,H);
    const art=fine.atlas?.ground() || fine.ground(world.ground?.scene??3);
    b.drawImage(art,0,0,W,H);
    b.fillStyle='#12172c88';b.fillRect(0,0,W,H);
    for(let i=0;i<world.tiles.length;i++){
      const tile=FO.terrain[world.tiles[i]];if(!tile)continue;
      b.fillStyle=({water:'#387698',road:'#957256',trees:'#0d242e',wall:'#7b879d'})[tile.id]||tile.color;
      b.fillRect((i%world.TC)*FO.TILE*k,floor(i/world.TC)*FO.TILE*l,FO.TILE*k+.3,FO.TILE*l+.3)
    }
    version=world.tileVersion
  }
  g.drawImage(baseMap,0,0);
  const x=round(c.x*k),y=round(c.y*l),w=round(view.vw/c.z*k),h=round(view.vh/c.z*l);
  g.fillStyle='#ffe6b215';g.fillRect(x,y,w,h);
  for(let i=recent.length-1;i>=0;i--){
    const r=recent[i],t=world.time-r.t;
    if(t>.65){recent.splice(i,1);continue}
    g.globalAlpha=1-t/.65;g.strokeStyle='#ffde8a';g.lineWidth=2;
    g.beginPath();g.arc(r.x*k,r.y*l,4+15*t,0,6.29);g.stroke()
  }
  g.globalAlpha=1;
  for(const u of world.units){
    if(!u.alive||u.under)continue;
    const r=u.def.r>=19?4:2;
    g.fillStyle=FO.teams[u.team].color;g.fillRect(round(u.x*k)-r,round(u.y*l)-r,2*r+1,2*r+1)
  }
  g.strokeStyle='#ffe5ac';g.lineWidth=2;g.strokeRect(x,y,w,h)
}
function notice(token){
  const card=id('battleMark');
  if(!card)return;
  if(!record||world.time-record.t>2.1||FO.view.tracked||world.mode==='edit'||world.mode==='over'){
    card.hidden=true;return
  }
  if(last!==record){
    const {u,a,n}=record;
    const victim=token(u.def,u.team);victim.alt=u.def.name;
    const attacker=token(a.def,a.team);attacker.alt=a.def.name;
    const badge=document.createElement('strong');
    badge.textContent=n>1?'×'+n:'›';
    card.style.setProperty('--side',FO.teams[a.team].color);
    card.replaceChildren(attacker,badge,victim);card.title=a.def.name+'  ›  '+u.def.name;
    last=record
  }
  card.hidden=false
}
// Printed on the stage so the introduction sits in the same coordinate
// system in recordings, high-DPI displays and the live battle.
function title(view){
  if(world.ground?.biome||world.mode!=='running'||world.time>2||reduced?.matches||view.vh<490)return;
  const scene=world.ground?.scene,id=world.ground?.encounter||(world.ground?.storm?'storm':null);
  const title=FO.scenarios.find(d=>id?d.id===id:d.scene!=null&&d.scene===scene)?.name;
  if(!title)return;
  const c=view.ctx,s=view.dpr,t=world.time,a=ease(t/.22)*(1-ease((t-1.17)/.78));
  const width=min(view.vw*.84,460),y=round(view.vh*.8+9*(1-ease(t/.3)));
  c.save();c.setTransform(s,0,0,s,round(view.vw*s*.5),y*s);c.globalAlpha=a;
  const half=round(width*.5),grad=c.createLinearGradient(-half,0,half,0);
  grad.addColorStop(0,'#090e1a00');grad.addColorStop(.22,'#090e1aec');
  grad.addColorStop(.78,'#090e1aec');grad.addColorStop(1,'#090e1a00');
  c.fillStyle=grad;c.fillRect(-half,-30,width,60);
  const l=round(half*(.66+.17*ease(t/.66)));
  for(const d of [-1,1]){
    c.fillStyle='#e5ad60';c.fillRect(-l,d*24,l*2,1);
    c.fillRect(l*d-2,-2,5,5);c.fillRect(l*d-5,-1,11,3);
    c.fillStyle='#fff0ac';c.fillRect(l*d-1,-1,3,3)
  }
  c.font='bold '+round(width/20)+'px Georgia,serif';
  c.textAlign='center';c.textBaseline='middle';
  if('letterSpacing' in c)c.letterSpacing='2px';
  c.fillStyle='#fff0c2';c.fillText(title.toUpperCase(),0,1,width*.66);
  c.restore()
}
fine.director={frame,rate,map,notice,title,recoil,
  leader:i=>leaders?.[i],hp:i=>startHP?.[i]||1};
})(window.FO);
