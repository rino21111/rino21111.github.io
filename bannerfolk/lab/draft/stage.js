// The draft happens on the battlefield. This stands fighters on it, runs them
// from place to place and keeps a tag over each. The screens say who goes where.
(function (FO) {
'use strict';
const w=FO.world, v=FO.view, D=FO.draft, box=document.getElementById('draft');
const {min,max,hypot,sin,PI,round}=Math;
const still=matchMedia('(prefers-reduced-motion: reduce)');
const layer=document.createElement('div'); layer.className='d-layer';
const web=document.createElementNS('http://www.w3.org/2000/svg','svg'); web.setAttribute('class','d-web'); web.setAttribute('aria-hidden','true');
let threads=[], painted=[];
const actors=new Map(), marks=[];
let cam, aim, area, size='', onsize;
const tall=()=>v.vw<v.vh*1.05;

function open(scene) {
  document.body.classList.add('march-open','drafting');
  if (FO.W!==1400||FO.H!==880) w.resize(1400,880);
  FO.clearField(); actors.clear(); layer.replaceChildren(web); marks.length=0; link([]);
  w.ground={scene}; w.touchTiles(); w.rebuildGrid(); w.nextId=1; w.mode='paused';
  cam=null; D.frame=frame;
}
function close() {
  D.frame=null; actors.clear(); layer.replaceChildren(web); marks.length=0; link([]);
  document.body.classList.remove('drafting');
}
// Send everyone on the list to their place. New arrivals simply stand there. The
// `quiet` ones have no tag: they stand with somebody whose tag is for all, `at` the
// middle of them.
function stand(list) {
  const keep=new Set(list.map(p=>p.key));
  for (const [key,a] of actors) if (!keep.has(key)) { a.gone=true; a.tag?.remove(); actors.delete(key); }
  const here=new Set([...actors.values()].map(a=>a.u)); w.units=w.units.filter(u=>here.has(u));
  for (const p of list) {
    let a=actors.get(p.key);
    if (!a) {
      const u=FO.spawn(p.id,p.x,p.y,p.team);
      u.face=p.face??(p.team===0?-1:1); u.pop=0;
      a={u,key:p.key}; actors.set(p.key,a);
    } else if (hypot(p.x-a.u.x,p.y-a.u.y)>2) {
      a.run=still.matches?null:{x:a.u.x,y:a.u.y,t:0,time:min(1.05,.25+hypot(p.x-a.u.x,p.y-a.u.y)/420),hop:p.hop,done:p.done};
      if (still.matches) { a.u.x=p.x; a.u.y=p.y; }
    }
    if (!p.quiet && (!a.tag || !a.go!==!p.go)) label(a,!!p.go);
    a.at=p.at; a.x=p.x; a.y=p.y; a.go=p.go; a.over=p.over; a.face=p.face??(p.team===0?-1:1);
    if (a.u.def.id!==p.id) become(a,p);
    if (p.size) a.u.size=p.size;
    if (a.u.team!==p.team) a.u.team=a.u.side=p.team;
    if (p.quiet) continue;
    a.tag.className='d-tag '+(p.look||'');
    if (a.words!==p.words) { a.words=p.words; a.tag.innerHTML=p.words||''; }
    if (p.say) a.tag.setAttribute('aria-label',p.say);
  }
  w.rebuildGrid();
}
// A tag over a fighter, or a button if there is something to do with them.
function label(a,button) {
  a.tag?.remove(); a.words=null;
  a.tag=document.createElement(button?'button':'span'); layer.append(a.tag);
  if (!button) return;
  a.tag.type='button'; a.tag.onclick=()=>a.go();
  a.tag.onpointerenter=e=>{ if (e.pointerType==='mouse') a.over?.(true); }; a.tag.onpointerleave=e=>{ if (e.pointerType==='mouse') a.over?.(false); };
}
// The same fighter in a new form, in a flash of light.
function become(a,p) {
  const {x,y}=a.u, u=FO.spawn(p.id,x,y,p.team), r=u.def.r, fx=FO.fx;
  u.pop=0; w.units=w.units.filter(o=>o!==a.u); a.u=u; if (p.quiet) return;
  fx.pillar(x,y+r*.8,r*2.4,260,'#ffe08a',.6); fx.glow(x,y,r*3.4,'#fff2b8',.9,.5); fx.wave(x,y+r*.8,r*3,'#ffce7e',4,.5); fx.sparks(x,y,'#ffe08a',18,190,.06);
}
// Places on the ground and words over it, fixed to the field. A tint is
// painted under everyone's feet, a look is an element above them.
function mark(all) {
  painted=all.filter(p=>p.tint);
  const list=all.filter(p=>p.look);
  while (marks.length>list.length) marks.pop().el.remove();
  list.forEach((p,i)=>{
    const m=marks[i]||(marks[i]={el:layer.insertBefore(document.createElement('i'),web)});
    m.html=null; Object.assign(m,p); m.el.className=p.look; if (p.html!=null) m.el.innerHTML=p.html; else m.el.textContent=p.text||'';
  });
}
// Lines from one fighter to another: who goes after whom.
function link(list) {
  threads=list; web.replaceChildren();
  for (const t of threads) { t.el=document.createElementNS(web.namespaceURI,'path'); t.el.setAttribute('class',t.look); if (t.color) t.el.style.stroke=t.color; web.append(t.el); }
}
const under=FO.fine.shadows;
FO.fine.shadows=function (c,...rest) {
  if (D.frame) {
    c.save();
    for (const p of painted) {
      const {x,y,w,h}=p; c.strokeStyle=c.fillStyle=p.tint; c.beginPath();
      if (p.zone) c.roundRect(x-w/2,y-h/2,w,h,14); else c.ellipse(x,y,w/2,h/2,0,0,2*PI);
      if (!p.zone) c.setLineDash([5,4]);
      c.lineWidth=p.zone?2.5:1.5; c.globalAlpha=p.zone?.3:.2; c.fill(); c.globalAlpha=p.zone?.9:.6; c.stroke(); c.setLineDash([]);
    }
    c.restore();
  }
  return under.call(this,c,...rest);
};
const look=(rect,now)=>{ area=rect; aim=null; if (now) cam=null; };
// The field between the head and the foot. On phones it reaches into the soft
// edge of both.
function room() {
  const soft=tall()?12:0, top=(box.querySelector('.d-head')?.offsetHeight||soft)-soft, low=(box.querySelector('.d-foot')?.offsetHeight||soft)-soft;
  return {top,h:max(120,v.vh-top-low)};
}
function target() {
  const {top,h}=room(), z=min(v.vw/(area.x1-area.x0),h/(area.y1-area.y0),2.6);
  return {z,x:(area.x0+area.x1)/2-v.vw/2/z,y:(area.y0+area.y1)/2-(top+h/2)/z};
}
function frame(dt) {
  const now=v.vw+'x'+v.vh+'x'+(box.querySelector('.d-foot')?.offsetHeight||0);
  if (now!==size) { const first=!size; size=now; if (!first) onsize?.(); aim=null; }
  w.time+=dt; FO.updateFx(dt);
  for (const a of actors.values()) {
    const u=a.u, r=a.run;
    if (!r) { u.moving=false; u.face=a.face; continue; }
    const before=u.x, up=u.y;
    r.t+=dt;
    const k=min(1,r.t/r.time), q=k<.5?2*k*k:1-2*(1-k)*(1-k);
    u.x=r.x+(a.x-r.x)*q; u.y=r.y+(a.y-r.y)*q;
    const pace=hypot(u.x-before,u.y-up);
    u.moving=true; u.phase+=pace/(u.def.r*.8+4);
    if (Math.abs(u.x-before)>.2) u.face=u.x>before?1:-1;
    u.z=r.hop&&k<.3?sin(k/.3*PI)*u.def.r*.9:0;
    if (!u.def.flying && (r.dust=(r.dust||0)+pace)>26) { r.dust=0; FO.fx.dots(u.x,u.y+u.def.r*.8,'#d9cdb4',2,30,2.4); }
    if (k===1) { a.run=null; u.z=0; u.moving=false; r.done?.(); }
  }
  aim=aim||target();
  if (!cam) cam={...aim};
  const k=still.matches?1:1-Math.exp(-7*dt);
  for (const c of ['x','y','z']) cam[c]+=(aim[c]-cam[c])*k;
  Object.assign(v.cam,cam);
  FO.render(v); FO.glfx?.frame(v);
  const put=(el,x,y)=>{ el.style.transform=`translate(${((x-cam.x)*cam.z).toFixed(1)}px,${((y-cam.y)*cam.z).toFixed(1)}px)`; };
  layer.style.setProperty('--z',cam.z.toFixed(3));
  for (const a of actors.values()) if (a.tag) {
    // One tag for all who stand together keeps to their middle.
    put(a.tag,a.u.x+(a.at?a.at.x-a.x:0),a.u.y+(a.at?a.at.y-a.y:a.u.def.r*.85)); a.tag.style.setProperty('--r',a.at?.r||a.u.def.r);
  }
  for (const m of marks) put(m.el,m.x,m.y);
  for (const t of threads) {
    const a=actors.get(t.from)?.u, b=actors.get(t.to)?.u;
    if (!a||!b) { t.el.setAttribute('d',''); continue; }
    const p=u=>[(u.x-cam.x)*cam.z,(u.y-cam.y)*cam.z], [x0,y0]=p(a), [x1,y1]=p(b), d=hypot(x1-x0,y1-y0)||1;
    const ux=(x1-x0)/d, uy=(y1-y0)/d, s=a.def.r*cam.z*1.3, e=b.def.r*cam.z*1.5, bend=min(46,d*.16);
    const tx=x1-ux*e, ty=y1-uy*e, cx=(x0+x1)/2, cy=(y0+y1)/2-bend;
    // The head follows the end of the curve.
    const h=Math.atan2(ty-cy,tx-cx), q=9;
    t.el.setAttribute('d',`M${x0+ux*s} ${y0+uy*s}Q${cx} ${cy} ${tx} ${ty}M${tx-q*Math.cos(h-.5)} ${ty-q*Math.sin(h-.5)}L${tx} ${ty}L${tx-q*Math.cos(h+.5)} ${ty-q*Math.sin(h+.5)}`);
  }
}
FO.draftStage={layer,open,close,stand,mark,look,link,tall,room,actors,unit:key=>actors.get(key)?.u,get camera(){return cam;},set onsize(f){onsize=f;}};
})(window.FO);
