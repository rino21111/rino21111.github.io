// Keep a memory of the marching group after individual fighters break
// ranks. Local vacancies and connected sections are sampled in battle
// time. Like footwork, this layer can only ask for a walking direction.
(function (F) {
'use strict';
const w = F.world;
const {hypot, min, max, abs} = Math;
const distance = (a,b) => hypot(a.x-b.x,a.y-b.y);
let members, squads, next;
function reset() { members=new WeakMap(); squads=[]; next=0; }
reset();
F.on('reset',reset);
F.on('field',reset);

// Membership comes from tactics.formUp. Keep special movement independent
// and give the back line its own neighbours, even in a mixed column.
function eligible(u) {
  const d=u.def, cycle=F.walkCycle(d);
  return !u.nature && !u.ts.fm.hold && d.speed>0 && !d.grid && !d.roll &&
    !cycle.selfPaced && !cycle.lunge;
}
const present = m => m.u.alive && m.u.side===m.s.side && m.u.def===m.def &&
  !m.u.carried && !m.u.under && !m.u.untargetable;
function free(u) {
  return !u.buckle && !u.stunned && !u.blind && !u.thrown && !u.ts.locked && !u.ts.run &&
    !u.locked && !u.nature && !u.inHazard && !u.slick && !(u.z>0 || u.fleeT>0 || u.slipT>0) &&
    u.kx*u.kx+u.ky*u.ky<50*50 && !u.st.some(s=>s.id==='fear'||s.impl.lure);
}
function clear(u,x,y) {
  const r=u.def.r;
  return x>=r && y>=r && x<=F.W-r && y<=F.H-r && (!w.navNeeded ||
    (w.walkClear(u.x,u.y,x,y,r*.94) && !w.hazardBetween(u.x,u.y,x,y)));
}
function signal(kind,m,x,y,other) {
  const s=m.s;
  F.emit('rank',{kind,u:m.u,other:other?.u,side:s.side,team:m.u.team,x,y,at:w.time,count:s.live.length});
}
function goal(m,mode,x,y,speed=1) {
  if (mode!==m.mode) m.since=w.time;
  m.mode=mode; m.x=x; m.y=y; m.speed=speed; m.beat=m.s.beat;
  m.assigned=true;
}
function own(s,u) {
  const m=members.get(u);
  return m && m.s===s && present(m) ? m : null;
}

F.on('start',()=>{
  reset();
  if(!F.flags.ranks || w.ffa || F.tactics.loose)return;
  const byMarch=new Map();
  for(const u of w.units) {
    const g=u.ts.fm?.g;
    if(!g || !eligible(u))continue;
    if(!byMarch.has(g))byMarch.set(g,[[],[]]);
    const ranged=F.roleOf(u.def)==='ranged';
    byMarch.get(g)[ranged?1:0].push(u);
  }
  for(const [g,rows] of byMarch)for(const group of rows) {
    if(group.length<3)continue;
    const s={g,ranged:group===rows[1],side:g.side,roster:[],
      gaps:[],beat:0,live:[],links:[],nextSplit:0,nextRally:0};
    for(const u of group) {
      const m={u,s,def:u.def,mode:null,since:0,ready:0};
      s.roster.push(m); members.set(u,m);
    }
    squads.push(s);
  }
});

// Wait until the last drawn waypoint. A U-turn can make the original
// rear row the new front and changes which neighbour is on the left.
function align(s) {
  const {ax,ay,x,y}=s.g;
  s.ax=ax; s.ay=ay; s.x0=x; s.y0=y;
  const across=m=>m.u.y*ax-m.u.x*ay;
  s.roster.sort((a,b)=>across(a)-across(b)||a.u.id-b.u.id);
  let file=-1,edge=-Infinity;
  for(const m of s.roster) {
    if(across(m)>edge) { file++; edge=across(m)+1.37*m.def.r; }
    Object.assign(m,{file,ax,ay,ox:m.u.x,oy:m.u.y});
  }
  neighbours(s);
}

// Capture the place that opened up, including an impact that dislodges
// someone who survives. Wait for their body to leave before committing.
function loss(u,skid) {
  const m=members.get(u);
  if(!m || !F.flags.ranks || w.mode!=='running' || u.side!==m.s.side ||
      m.s.g.route || m.s.g.stay || m.ready>w.time)return;
  const s=m.s;
  if(s.gaps.length>=min(48,s.roster.length))return;
  if(s.gaps.some(h=>distance(h,u)<1.55*u.def.r))return;
  s.gaps.push({x:u.x,y:u.y,at:w.time,old:m,skid});
}
F.on('death',u=>loss(u,false));
F.on('skid',(u,v)=>{if(v>175)loss(u,true)});

function assign(s,h) {
  const {ax,ay}=s, r=h.old.def.r;
  let behind=null, best=Infinity, left=null, right=null, occupied=false, ahead=false;
  w.forNear(h.x,h.y,135,u=>{
    const m=own(s,u);
    if(!m || m===h.old)return;
    const dx=u.x-h.x, dy=u.y-h.y, dist=hypot(dx,dy);
    if(dist>132)return;
    const f=dx*ax+dy*ay, side=dy*ax-dx*ay, rr=r+u.def.r;
    if(dist<rr*.7)occupied=true;
    if(f>rr*.6 && f<rr*2.4 && abs(side)<rr*.78)ahead=true;
    if(abs(f)<rr*.91 && abs(side)<rr*2.28 && clear(u,h.x,h.y)) {
      if(side<0 && (!left||distance(left.u,h)>dist))left=m;
      if(side>=0 && (!right||distance(right.u,h)>dist))right=m;
    }
    if(f>-rr*.5 || m.claim || m.ready>w.time || m.engaged || !free(u) || abs(side)>rr*2.3)return;
    const score=dist+abs(side)*1.18+(m.file===h.old.file?0:9);
    if(score<best && clear(u,h.x,h.y)){ behind=m; best=score; }
  });
  // A loss in the rear, a hole already occupied, or a straggler outside
  // the company is not a breach in its front.
  if(ahead || occupied || (!behind && !(left&&right)))return false;
  if(s.ranged && (left?.engaged || right?.engaged))return false;
  h.steps=[]; h.edges=[];
  if(behind) {
    h.steps.push(behind);
    // Reserve the vacated second place as well. Its owner must actually
    // step out before anyone starts through. Avoid pulling a whole
    // column out of position when only one file was hit.
    const rear=behind.behind;
    if(rear && present(rear) && !rear.claim && !rear.engaged && free(rear.u) &&
        distance(rear.u,behind.u)<82 && clear(rear.u,behind.u.x,behind.u.y)) {
      rear.follow={lead:behind,x:behind.u.x,y:behind.u.y,at:w.time};
    }
    for(const m of [left,right])if(m&&!m.claim&&free(m.u))h.edges.push(m);
  } else {
    // Out of reserves. Both neighbours move half way, leaving each
    // other a body width. Never pull a fighter out of a live duel.
    if([left,right].some(m=>m.claim||m.engaged||m.ready>w.time||!free(m.u)))return false;
    h.steps.push(left,right);
  }
  h.go=w.time; h.startX=h.x; h.startY=h.y;
  h.posts=h.edges.map(m=>({m,x:m.u.x,y:m.u.y}));
  for(const m of h.steps)m.claim=h;
  h.old.ready=w.time+1.35;
  signal('gap',h.steps[0],h.x,h.y);
  return true;
}

function vacancy(s,h) {
  const {ax,ay}=s;
  if(!h.steps) {
    if(w.time-h.at<.11)return true;
    if(h.skid && present(h.old) && distance(h,h.old.u)<h.old.def.r*1.9)
      return w.time-h.at<.44;
    if(!assign(s,h))return false;
  }
  const age=w.time-h.go;
  const pair=h.steps.length===2;
  // Follow the surviving shoulders. If the opponent has poured through,
  // meet them at their leading edge rather than aiming behind their back.
  let move=0,n=0;
  for(const post of h.posts)if(present(post.m)){
    move+=(post.m.u.x-post.x)*ax+(post.m.u.y-post.y)*ay;
    n++;
  }
  move=F.clamp(move/(n||1),-24,48);
  const r=h.steps[0].def.r;
  w.forNear(h.x,h.y,r+w.liveMaxR+24,v=>{
    if(!v.alive || v.side===s.side || v.under || v.carried || v.untargetable || v.def.flying)return;
    const dx=v.x-h.startX,dy=v.y-h.startY, ahead=dx*ax+dy*ay, side=dy*ax-dx*ay;
    if(ahead>=-r && abs(side)<r+v.def.r)
      move=min(move,max(-20,ahead-Math.sqrt((r+v.def.r)**2-side*side)));
  });
  h.x=h.startX+move*ax; h.y=h.startY+move*ay;
  let closed=true;
  for(let i=0;i<h.steps.length;i++){
    const m=h.steps[i],u=m.u;
    if(!present(m) || age>2.65 || s.ranged && m.engaged)return false;
    const side=pair?(i?1:-1)*u.def.r:0;
    const x=h.x-ay*side, y=h.y+ax*side;
    if(!clear(u,x,y))return false;
    const d=hypot(u.x-x,u.y-y);
    if(d>u.def.r*.95 || hypot(u.x-h.startX,u.y-h.startY)>u.def.r+18)closed=false;
    goal(m,pair?'cover':'fill',x,y,age<.07?.36:1);
  }
  for(const m of h.edges) {
    if(!present(m)||m.claim||m.assigned||age>1.8)continue;
    const u=m.u, side=(u.y-h.y)*ax-(u.x-h.x)*ay;
    const offset=Math.sign(side)*(u.def.r+h.steps[0].def.r+2);
    goal(m,'cover',h.x-ay*offset,h.y+ax*offset,.69);
  }
  if(!closed)return true;
  for(const m of h.steps) {
    m.ready=w.time+.65;
    takePlace(m);
  }
  signal('filled',h.steps[0],h.x,h.y,h.steps[1]);
  return false;
}

function takePlace(m) {
  // A replacement still on the march inherits its new position. Only
  // the offset changes, including when the march is halted by archers.
  const u=m.u,f=u.ts.fm;
  if(f && f.g===m.s.g) {
    f.ox=u.x-f.g.x; f.oy=u.y-f.g.y;
    m.ox=m.s.x0+f.ox; m.oy=m.s.y0+f.oy;
  }
}

// Keep at most two links per fighter: the next shoulder and the shield
// ahead. A wall can cut the first row in two while the rear is intact.
function neighbours(s) {
  for(const m of s.roster) {
    const {u,ax,ay}=m;
    let right, lead, sideScore=Infinity, leadScore=Infinity;
    w.forNear(u.x,u.y,F.tune.link,v=>{
      if(v===u)return;
      const n=own(s,v);
      if(!n)return;
      const dx=v.x-u.x, dy=v.y-u.y;
      const side=dy*ax-dx*ay, along=dx*ax+dy*ay, dist=hypot(dx,dy);
      if(dist>=F.tune.link || dist<1)return;
      if(side>abs(along)*1.24 && dist+abs(along)<sideScore) {
        right=n; sideScore=dist+abs(along);
      }
      if(along>abs(side)*1.24 && dist+abs(side)<leadScore) {
        lead=n; leadScore=dist+abs(side);
      }
    });
    for(const n of [right,lead])if(n) {
      const v=n.u, d=distance(u,v);
      s.links.push({a:m,b:n,d,along:n===lead});
      if(n===lead) {
        m.ahead=n;
        if(!n.behind || distance(u,n.u)<distance(n.behind.u,n.u))n.behind=m;
      }
      else { m.right=n; n.left=m; }
    }
  }
}

// One side closes on the other, the outside files wheel in behind it.
// The resulting curve propagates outwards rather than the entire line
// turning at once. Cap both the response time and the steering distance.
function wheel(m,other,across,side,depth) {
  const {u,ax,ay}=m, v=other.u;
  if(m.engaged || m.assigned || !free(u) || m.ready>w.time)return;
  const dx=v.x-u.x,dy=v.y-u.y, front=dx*ax+dy*ay;
  const lateral=dy*ax-dx*ay;
  let pull=0,forward=0;
  if(across) {
    pull=side*min(44,max(0,(abs(lateral)-u.def.r-v.def.r-3)*.69));
    // Stay level with a section that is still rounding the corner.
    forward=F.clamp(26+front*.58,-8,46);
  } else {
    pull=F.clamp(lateral,-26,26);
    forward=F.clamp(front-u.def.r-v.def.r+12,0,55);
  }
  const x=u.x+ax*forward-ay*pull, y=u.y+ay*forward+ax*pull;
  // Original pathfinding takes units around the obstruction first.
  if(!clear(u,x,y))return;
  goal(m,'return',x,y);
  if(depth<2 && across && abs(pull)>15) {
    const wing=side>0?m.left:m.right;
    if(wing && present(wing) && !wing.assigned && !wing.engaged && free(wing.u) &&
        distance(u,wing.u)<66)wheel(wing,other,true,side,depth+1);
  }
}

function section(s,l) {
  const {a,b,d,along}=l, u=a.u,v=b.u;
  if(!present(a)||!present(b)){l.split=0;l.blocked=false;return}
  const dist=distance(u,v);
  const x=(u.x+v.x)*.5, y=(u.y+v.y)*.5;
  if(!l.split) {
    if(dist<max(d*1.59,d+31) || dist>223 || l.retry>w.time ||
       a.claim || b.claim || a.engaged&&b.engaged) { l.open=0;return }
    if(!l.open){ l.open=w.time; return }
    if(w.time-l.open<.25)return;
    l.split=w.time; l.open=0;
    if(w.time>=s.nextSplit) {signal('split',a,x,y);s.nextSplit=w.time+1.6}
  }
  const normal=dist<max(u.def.r+v.def.r+13,d+7);
  const separated=w.navNeeded && (w.solidBetween(u.x,u.y,v.x,v.y)||w.hazardBetween(u.x,u.y,v.x,v.y));
  // Wait until the two halves can see each other across clear ground.
  // Repeated scans of the same obstruction must not renew the wait.
  if(l.blocked && !separated && s.contact==null)s.dressUntil=w.time+3.4;
  l.blocked=separated;
  if(normal && !separated) {
    l.split=0; l.retry=w.time+1.45;
    if(w.time>=s.nextRally && (s.dressing||a.mode==='return'||b.mode==='return')) {
      s.beat=w.time; s.nextRally=w.time+1.75;
      signal('rally',a,x,y,b);
    }
    return;
  }
  if(dist>243 || w.time-l.split>7) {
    l.split=0; l.blocked=false; l.retry=w.time+3; return;
  }
  if(separated || dist<1 || a.claim || b.claim || s.dressing)return;
  // Don't drag two separate fights toward each other or turn a unit
  // back through an enemy. A clear return window follows a local rout.
  if(a.engaged && b.engaged)return;
  const dx=v.x-u.x,dy=v.y-u.y, side=dy*s.ax-dx*s.ay, ahead=dx*s.ax+dy*s.ay;
  if(along || abs(ahead)>abs(side)*1.34) {
    if(ahead>=0)wheel(a,b,false,1,0);
    else wheel(b,a,false,1,0);
  } else {
    const sign=side>0?1:-1;
    wheel(a,b,true,sign,0);
    wheel(b,a,true,-sign,0);
  }
}

// After a column divides around terrain, let the leading files check
// their pace while the inside files close the seam. Reconstruct the
// starting offsets from the *live* centre, never the old march marker
// (which can be a long way through the obstacle by now).
function reform(s) {
  let dx=0,dy=0,n=0;
  for(const m of s.live) {
    // A straggler still navigating the obstacle should not pin the line.
    if(m.u.wp || !m.u.pathOK)continue;
    dx+=m.u.x-m.ox; dy+=m.u.y-m.oy; n++;
  }
  if(n<2)return;
  dx/=n; dy/=n;
  for(const m of s.live) {
    const u=m.u;
    if(m.assigned || m.engaged || u.wp || !u.pathOK || !free(u))continue;
    const ex=m.ox+dx-u.x, ey=m.oy+dy-u.y;
    const side=ey*m.ax-ex*m.ay, depth=ex*m.ax+ey*m.ay;
    const lead=F.clamp(28+depth,5,51), turn=F.clamp(side*1.5,-54,54);
    const x=u.x+lead*m.ax-turn*m.ay, y=u.y+lead*m.ay+turn*m.ax;
    if(!clear(u,x,y))continue;
    const speed=F.clamp(.78*s.g.pace/m.def.speed+depth*.022+abs(side)*.013,.35,1);
    goal(m,abs(side)>10||abs(depth)>16?'return':'advance',x,y,speed);
    m.dress=true;
  }
}

function guide(m) {
  if(m.assigned)return;
  const u=m.u;
  const follow=m.follow;
  if(follow) {
    const age=w.time-follow.at;
    if(age>2.45 || m.engaged || !present(follow.lead) || !clear(u,follow.x,follow.y))m.follow=null;
    else if(free(u) && age>.24 && distance(follow,follow.lead.u)>u.def.r+8) {
      goal(m,'fill',follow.x,follow.y);
      if(distance(u,follow)<u.def.r*.88) { takePlace(m); m.follow=null; }
      return;
    }
  }
  // Give the front a brief fighting interval before committing its
  // reserve. It can still thrust or attack any enemy in reach.
  const n=m.ahead;
  if(!m.s.ranged && n && present(n) && n.engaged && !m.engaged && !m.claim && !u.ts.fm && free(u)) {
    const v=n.u, along=(v.x-u.x)*m.ax+(v.y-u.y)*m.ay;
    if(along>12 && distance(u,v)<81 && w.time-m.s.contact<2.38) {
      const depth=u.def.r+v.def.r+10;
      const x=v.x-m.ax*depth,y=v.y-m.ay*depth;
      if(clear(u,x,y)) { goal(m,'cover',x,y,.74); return; }
    }
  }
  if(u.ts.fm && !u.ts.fm.firing && free(u)) {
    goal(m,'advance',u.x+m.ax*34,u.y+m.ay*34);
  }else m.mode=null;
}

function update(s) {
  s.live=s.roster.filter(present);
  if(s.live.length<2 || s.g.stay || s.g.route) {
    for(const m of s.roster)m.mode=null;
    s.gaps.length=0; return;
  }
  if(s.ax==null)align(s);
  for(const m of s.live) {
    const u=m.u;
    m.assigned=false; m.engaged=false; m.dress=false;
    const r=u.def.r+(s.ranged?67:8);
    w.forNear(u.x,u.y,r+w.liveMaxR,v=>{
      if(v.alive && v.side!==u.side && !v.under && !v.carried && !v.untargetable &&
          (v.x-u.x)**2+(v.y-u.y)**2<(r+v.def.r)**2) {
        m.engaged=true; return false;
      }
    });
    if(m.engaged && s.contact==null)s.contact=w.time;
  }
  for(let i=s.gaps.length-1;i>=0;i--){
    const h=s.gaps[i];
    if(vacancy(s,h))continue;
    for(const m of h.steps||[])if(m.claim===h)m.claim=null;
    s.gaps.splice(i,1);
  }
  s.dressing=s.contact==null && s.dressUntil>w.time && !s.g.halted;
  for(const l of s.links)section(s,l);
  if(s.dressing)reform(s);
  for(const m of s.live)guide(m);
}
function tick() {
  if(!squads.length || w.time<next)return;
  next=w.time+.12;
  for(const s of squads)update(s);
}
function state(u) {
  if(!F.flags.ranks)return;
  const m=members.get(u);
  if(m?.mode && present(m))return m;
}
function steer(u) {
  const m=state(u);
  if(!m || m.mode==='advance'&&!m.dress || !free(u) || m.s.g.stay || m.s.g.route)return false;
  if(u.wp || !u.pathOK)return false;
  // Shooting positions can close laterally, but never walk through a
  // retreat, leave a hill or disrupt the release of a shot.
  if(m.s.ranged && (m.engaged || u.high || u.ts.fm?.firing || u.ts.th?.alive ||
      w.time-u.firedT<.19 || u.wantX*m.ax+u.wantY*m.ay<-.15))return false;
  const dx=m.x-u.x, dy=m.y-u.y, dist=hypot(dx,dy);
  // Keep following a detour or a new front. A reunion should never
  // send the fighter straight back along the path it just walked.
  if((m.mode==='return'||m.dress) && dx*u.wantX+dy*u.wantY<0)return false;
  if(!clear(u,m.x,m.y))return false;
  if(m.engaged && m.mode!=='cover')return false;
  const speed=min(m.speed,dist/11);
  const k=speed/max(.001,dist);
  u.wantX=dx*k; u.wantY=dy*k;
  if(abs(u.wantX)>.35 && !m.engaged)u.face=u.wantX>0?1:-1;
  return true;
}
F.ranks={state,tick,steer};
})(window.FO);
