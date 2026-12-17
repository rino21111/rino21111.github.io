// Local legibility at battle scale. Leave collision radii, targets, feet and
// draw order alone. Space the figures within their footprints, then light
// both ends of an actual contact for the duration of the follow-through.
(function(FO){
'use strict';
const fine=FO.fine;
if(!fine||!FO.flags.meleeRead)return;
const W=FO.world,{max,min,round,floor,sqrt,abs}=Math;
const clamp=x=>max(0,min(1,x));
const CELL=64,LIFE=.29;
const bins=new Map(),pool=[],drawn=new WeakMap(),events=[],pairs=[];
let frame=0,scale=1,focus=null,time=0;
function reset(){
  events.length=pairs.length=pool.length=0;bins.clear();frame++;focus=null
}
FO.on('start',reset);FO.on('reset',reset);
const lift=u=>(u.z||0)+(u.def.flying?u.def.r*.45+4:0);

// Record the resolved hit. Swing also fires on misses, and its landed bit
// can be set by a different fighter caught in splash. Don't read u.target.
FO.on('hit',(v,n,u,o={})=>{
  const a=o.action;
  if(!(n>0&&u&&v&&u!==v&&o.direct&&a?.kind==='melee'&&a.source===u&&a.target===v)||
      o.projectile||o.shot||o.blast||u.under||v.under||u.unseen||v.unseen)return;
  const x=(u.x+v.x)/2,y=(u.y+v.y)/2,t=W.time;
  const space=max(37,min(61,u.def.r+v.def.r+10));
  // Reserve an exchange once, on the simulation clock. A crowded-out hit
  // never springs into view halfway through its recovery at a lower FPS.
  let reserved=true;
  for(let i=events.length-1;i>=0;i--){
    const f=events[i];
    if(t-f.t>.17)break;
    if(!f.reserved)continue;
    if(u===f.u||u===f.v||v===f.u||v===f.v||
      (x-f.x)**2+(y-f.y)**2<max(space,f.space)**2){reserved=false;break}
  }
  if(events.length>=256)events.shift();
  events.push({u,v,t,x,y,space,reserved,team:u.team,charged:a.charged,style:fine.rhythm?.(a.def).style,
    ax:u.x,ay:u.y-lift(u),bx:v.x,by:v.y-lift(v),ar:u.def.r,br:v.def.r})
});

function read(u){
  const p=drawn.get(u);
  return p?.frame===frame?p:undefined
}
function partner(u){return read(u)?.other}
function grade(s){
  const p=read(s.unit);
  if(!p)return 0;
  const strength=round(4*(p.hit?.light||0));
  if(strength)return -strength-4*(p.source?p.hit.team:4);
  if(s.swing>0&&s.swing<.45&&s.def.attack.type==='melee'&&s.swing*p.pack>.15)
    return -1-4*s.unit.team;
  return p.grade
}
function key(x,y){return y*65536+x}
// A separate, small drawing grid sees lagged positions and never changes
// the simulator's neighbour lists. The weight goes to zero at cell radius.
function densityAt(x,y,body){
  const X=floor(x/CELL),Y=floor(y/CELL);
  let count=0,packed=0;
  for(let j=Y-1;j<=Y+1;j++)for(let i=X-1;i<=X+1;i++){
    const cell=bins.get(key(i,j));
    if(!cell)continue;
    for(let k=0;k<cell.length;k++){
      const q=cell[k],dx=x-q.x,dy=y-q.y,d2=dx*dx+dy*dy;
      if(d2>=CELL*CELL)continue;
      count+=min(1,1.65*(1-d2/(CELL*CELL)));
      if(body&&body!==q){
        // Crests and raised arms overlap before feet touch.
        const r=body.r+q.r;
        packed+=clamp((1.98-d2/(r*r))*.8);
      }
      if(count>=7&&(!body||packed>=3))break
    }
  }
  const density=clamp((count-2)/5);
  if(body)body.pack=density*clamp(packed/3);
  return density
}
function add(f,watch){
  const a=read(f.u),b=read(f.v);
  if(!a&&!b||a?.other||b?.other||f.u.unseen||f.v.unseen||f.u.under||f.v.under)return;
  const crowd=densityAt(f.x,f.y);
  if(!watch&&crowd<.08)return;
  const age=(time-f.t)/LIFE;
  f.q=clamp(age);f.watch=watch;
  f.light=clamp((1-age)*2.6)*(watch?1:min(1,crowd*2.6));
  if(a){a.other=f.v;a.hit=f;a.source=true}
  if(b){b.other=f.u;b.hit=f;b.source=false}
  pairs.push(f)
}
function begin(units,view,visible,now){
  frame++;bins.clear();pairs.length=0;
  if(W.mode==='edit')return;
  time=W.mode==='over'?fine.action.clock(now):W.time;
  while(events.length&&time-events[0].t>=LIFE)events.shift();
  if(W.mode==='over'&&!events.length)return;
  scale=view.cam.z;focus=view.tracked||view.hoverUnit;
  let used=0;
  for(const u of units){
    const at=u.lag&&!u.carried&&W.mode!=='over'?u.lag:u;
    if(!u.alive||u.under||u.unseen||!visible(at.x,at.y,96+u.def.r))continue;
    let p=drawn.get(u);
    if(!p)drawn.set(u,p={});
    p.frame=frame;p.x=at.x;p.y=at.y;p.r=u.def.r;
    p.cx=at.x;p.cy=at.y-.48*p.r-(u.z||0);
    p.hit=p.other=undefined;p.source=false;
    const id=key(floor(at.x/CELL),floor(at.y/CELL));
    let cell=bins.get(id);
    if(!cell){
      cell=pool[used]||(pool[used]=[]);used++;cell.length=0;
      bins.set(id,cell)
    }
    cell.push(p)
  }
  if(focus)for(let i=events.length-1;i>=0;i--){
    const f=events[i];
    if(f.u===focus||f.v===focus){add(f,true);break}
  }
  for(let i=events.length-1;i>=0;i--){
    const f=events[i];
    if(f.reserved)add(f,false)
  }
  for(const u of units){
    const p=read(u);if(!p)continue;
    densityAt(p.x,p.y,p);
    // Keep riders on their saddles and all fixed foundations in place.
    // A steady change based on neighbours avoids pulsing on every hit.
    const pack=(u.riding||u.rider||u.def.grid||u.def.ground||u.swimming)?0:p.pack;
    p.size=1-.16*pack*clamp((p.r*scale-3)/5);
    const shade=focus===u?0:round(4*p.pack*(1-(p.hit?.light||0)));
    p.grade=shade?shade+4*(W.fightMode==='teams'?u.team:4):0
  }
}

// The ribbon starts in the attacker's colour and ends in a hot spark on
// the struck side. The endpoints follow drawn shoulders, including recoil.
// A knockout leaves the spark at the point of contact. Never stretch the
// stroke into a beam if either fighter flies away during the follow-through.
function stroke(c,f){
  const a=read(f.u),b=read(f.v),q=f.q;
  const ax=a?.cx??f.ax,ay=a?.cy??f.ay-f.ar*.48;
  const bx=b?.cx??f.bx,by=b?.cy??f.by-f.br*.48;
  const dx=bx-ax,dy=by-ay,len=sqrt(dx*dx+dy*dy);
  if(len<4||len>f.space*2.5)return;
  const nx=dx/len,ny=dy/len;
  const lead=min(len*.08,f.ar*.16),end=min(len*.12,f.br*.23);
  const x=ax+nx*lead,y=ay+ny*lead,d=len-lead-end;
  const tm=FO.teams[f.team],still=fine.vfx.reduced;
  // Carry the original gesture into the trace. A thrust goes straight in,
  // a bite snaps shut, and a wide cut glances over the recipient.
  const jab=f.style==='jab'||f.style==='sting'||f.charged;
  const bite=f.style==='bite'||f.style==='pounce'||f.style==='grab';
  const curve=jab?.045:bite?.14:f.style==='chop'?.31:.24;
  const bow=min(12,d*curve)*(still?.72:1-(bite?.95:.36)*q);
  const unit=min(1.75,max(.78,1/scale)),weight=(f.charged||f.watch?1.18:jab?.77:1)*unit;
  const tail=still?0:.48*q*q;
  const steps=max(5,round(d*(1-tail)/unit)),core=still?.82:min(1,.32+2*q);
  const alpha=(still?.67:1)*f.light;
  // Discrete dabs match the sprite grid. A smaller, fast highlight runs
  // into the contact during the first few frames, leaving the colour behind.
  for(let layer=0;layer<3;layer++){
    c.fillStyle=layer===0?tm.dark:layer===1?tm.color:tm.light;
    c.globalAlpha=alpha*(layer===0?.8:1);
    for(let i=0;i<=steps;i++){
      const t=tail+(1-tail)*i/steps,h=4*bow*t*(1-t);
      if(layer===2&&abs(t-core)>.21)continue;
      const width=weight*(1+5*(1-abs(1.4*t-1)**2))*(1-.39*q);
      const w=max(1,round(layer===0?width+2:layer===1?width:width*.43));
      c.fillRect(round(x+t*d*nx+ny*h-w*.5),round(y+t*d*ny-nx*h-w*.5+(layer===0?1:0)),w,w)
    }
  }
  const X=round(x+nx*d),Y=round(y+ny*d);
  const k=max(1,round(weight*(still?1.5:2.1-1.35*q)));
  c.fillStyle='#fe8237';c.fillRect(X-3*k,Y-k,6*k,k*2);c.fillRect(X-k,Y-3*k,2*k,6*k);
  c.fillStyle='#fff5cd';c.fillRect(X-k,Y-2*k,k*2,4*k);c.fillRect(X-2*k,Y-k,k*4,k*2);
  c.fillStyle='#ffd96b';
  if(!still)for(const side of [-1,1]){
    const push=(5+7*q)*unit,spread=side*push*.61;
    c.fillRect(round(X+nx*push-ny*spread),round(Y+ny*push+nx*spread),k+1,k+1)
  }
}
function over(c){
  if(!pairs.length)return;
  c.save();
  for(let i=pairs.length-1;i>=0;i--)stroke(c,pairs[i]);
  c.restore()
}
fine.melee={begin,read,partner,densityAt,grade,over}
})(window.FO);
