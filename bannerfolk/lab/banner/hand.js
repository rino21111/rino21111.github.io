// The banner in a battle: a button for everyone who can be called back. Tap one,
// time nearly stops, and the field shows whom it would reach. Tap the field and
// they appear there. The rules are in calls.js; this is only what you touch and see.
(function (FO) {
'use strict';
const P=FO.patches, w=FO.world, v=FO.view, D=FO.draft, {min,max,hypot,sin,cos,PI}=Math;
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const el=(tag,cls,html)=>{ const n=document.createElement(tag); if (cls) n.className=cls; if (html!=null) n.innerHTML=html; return n; };
const bar=el('div','b-hand'), words=el('p','h-say'), life=el('div','h-life','<b></b><i><u></u></i>'), hand=el('div','h-calls'), row=el('div','h-row'), field=el('div','b-aim');
const over_=el('div','h-over'); over_.append(life,hand); bar.append(words,over_,row); bar.hidden=field.hidden=true; field.setAttribute('aria-hidden','true');
// Who of theirs is still to come, on the side they come from.
const soon=el('div','b-soon'); soon.hidden=true; soon.setAttribute('aria-hidden','true');
document.body.append(field,bar,soon);
const MIN=.06;                                   // how fast time goes while you aim
let held=null, items=[], calls={all:0,kept:0}, shown='', read=null, aim=null, at=null, come=[], pace=1, boss=null, said='', why='', forget=0;
// The field says what a call did, and nothing else shouts over it.
const tell=FO.fx.text; FO.fx.text=FO.fx.call=()=>{};
const line=f=>P.line(f), rad=f=>line(f).r||P.NEAR;
const many_s=t=>Math.ceil(t)+' s';
const fighting=()=>FO.march?.active!==false&&FO.march.phase==='fight'&&!w.result;

/* ---------- whom it would reach ---------- */
const call=u=>D.whom?.(u.def.id)||u.def.name;
const many=n=>n===1?'1 enemy':n+' enemies', team=n=>n===1?'1 of your fighters':n+' of your fighters';
function reach(f,q) {
  const a=line(f).aim, foes=P.foes(), mates=P.mates();
  if (a==='row') return foes.filter(u=>Math.abs(u.y-q.y)<rad(f)+u.def.r);
  if (a==='foes') return P.near(foes,q,rad(f));
  if (a==='mates') return P.near(mates,q,rad(f));
  if (a==='spot') return [];
  const u=P.closest(a==='foe'?foes:mates,q); return u?[u]:[];
}
// Calls that would be lost: nobody to bring back, or whoever it is cannot be hurt just now.
function lost(f,q) {
  if (f==='valkyrie'&&!P.next) return 'None of yours has fallen yet.';
  if (f==='necromancer'&&!P.fallen.length) return 'No enemy has fallen yet.';
  // What stays there for a while can wait for them.
  if (q&&!['catapult','alchemist'].includes(f)&&line(f).aim!=='spot'&&!reach(f,q).length) return 'Nobody is in reach.';
  if (q&&f==='cub'&&!reach(f,q).some(u=>P.weak(u,P.on[f]))) return 'Nobody near is weak enough yet.';
  const u=q&&line(f).aim==='foe'&&line(f).kind==='damage'&&reach(f,q)[0]; return u&&P.safe(u)?`${call(u)} cannot be hurt right now.`:'';
}
function says(f) {
  const a=line(f).aim;
  const no=lost(f,at); if (no) return no;
  if (!at&&why) return why;
  if (!at) return a==='foe'?'Tap an enemy.':a==='mate'?'Tap one of your fighters.':a==='row'?'Tap the height at which they cross.':'Tap the place.';
  const l=reach(f,at), n=l.length;
  if (f==='cub') { const k=l.filter(u=>P.weak(u,P.on[f])).length; return `${many(k)} would fall.`; }
  if (a==='spot') return f==='necromancer'?`${min(P.fallen.length,P.on[f])} would get up.`:f==='valkyrie'?`${call({def:FO.units[P.next.id]})} would get up.`:'';
  // Captains and bosses are not that easily hurt or held.
  const less=u=>u.chief&&line(f).kind!=='held'?'a quarter':'half';
  const big=a!=='mate'&&a!=='mates'&&!['pikeman','archer','mummy'].includes(f)&&l.find(u=>u.boss), half=big?`. Only ${less(big)} of it for ${call(big)}`:'';
  // More damage is of no use to somebody who still has to walk there.
  if (f==='viking'&&n) { const u=l[0], r=u.def.r+(u.def.attack.range||0)+45; if (!P.foes().some(e=>hypot(e.x-u.x,e.y-u.y)<r+e.def.r)) return `${call(u)}. No enemy is near.`; }
  return (a==='foe'||a==='mate'?n?call(l[0]):'':a==='mates'?team(n):many(n))+half;
}

/* ---------- the buttons ---------- */
// list: [{f, html, name, words}]. hero: who carries the banner.
// groups: [{at, behind, html}]
// calls: how many there are in this battle (all), and how many of them were kept from the last one.
function up(list,hero,groups=[],have={}) {
  calls={all:0,kept:0,...have}; shown='';
  soon.replaceChildren(...groups.filter(g=>g.at).map(g=>{ const n=el('div','w-in'+(g.behind?' back':''),`${g.html}<b></b>`); n.at=g.at; return n; })); soon.hidden=false; count();
  items=list; boss=hero; aim=at=read=null; come=[]; pace=1; row.replaceChildren(); said=null;
  for (const x of list) {
    const b=el('button','',`${x.html}<b>${x.name}</b>`); b.type='button'; b.dataset.f=x.f; b.style.setProperty('--c',line(x.f).color);
    b.addEventListener('pointerdown',e=>{ if (e.button) return; e.preventDefault(); FO.audio.unlock(); pick(x.f); if (aim) grab(e,b); });
    b.addEventListener('click',e=>{ if (e.detail===0) pick(x.f); });      // from the keyboard
    b.setAttribute('aria-label',`${x.name}. ${x.words.replace(/<[^>]+>/g,'')}`); row.append(b);
  }
  row.className='h-row n'+list.length; bar.hidden=!list.length; document.getElementById('march')?.classList.toggle('has-hand',!!list.length); sync();
}
function down() { bar.hidden=field.hidden=soon.hidden=true; aim=at=null; pace=1; document.getElementById('march')?.classList.remove('has-hand'); }
function pick(f) {
  why='';
  // Before the battle there is time to read what each of them does.
  if (w.mode!=='running'&&!w.result&&FO.march.phase==='ready') { read=read===f?null:f; FO.audio.play('click'); return sync(); }
  read=null;
  if (!P.ready(f)||!fighting()) { if (aim) drop(); return; }
  if (aim===f) return drop();
  aim=f; at=null; field.hidden=false; FO.audio.play('click'); sync();
}
function drop() { aim=at=null; field.hidden=true; sync(); }
// Dragged from the button straight onto the field.
function grab(e,b) {
  const id=e.pointerId, from={x:e.clientX,y:e.clientY}; let out=false;
  const move=e=>{ if (e.pointerId!==id) return; if (!out&&hypot(e.clientX-from.x,e.clientY-from.y)>14) out=true; if (out) { at=over(e)?null:spot(e,true); sync(); } };
  const end=e=>{ if (e.pointerId!==id) return; removeEventListener('pointermove',move); removeEventListener('pointerup',end); removeEventListener('pointercancel',end); if (out&&e.type==='pointerup') { if (at) send(); else drop(); } };
  addEventListener('pointermove',move); addEventListener('pointerup',end); addEventListener('pointercancel',end);
}
const over=e=>{ const r=bar.getBoundingClientRect(); return e.clientY>r.top-6; };
// A tap counts where it lands. Whoever drags a finger sees the place above it.
const spot=(e,drag)=>({x:v.cam.x+e.clientX/v.cam.z,y:v.cam.y+(e.clientY-(drag&&e.pointerType==='touch'?30:0))/v.cam.z});
let down_=null; const dragged=e=>down_&&(down_.far||=hypot(e.clientX-down_.x,e.clientY-down_.y)>12);
field.addEventListener('pointerdown',e=>{ if (e.button) return drop(); e.preventDefault(); held=e.pointerId; down_={x:e.clientX,y:e.clientY}; at=spot(e); sync(); });
field.addEventListener('pointermove',e=>{ if (e.pointerType==='touch'&&held!==e.pointerId) return; at=spot(e,dragged(e)); sync(); });
field.addEventListener('pointerup',e=>{ if (e.button) return; held=null; at=spot(e,dragged(e)); down_=null; send(); });
field.addEventListener('contextmenu',e=>{ e.preventDefault(); drop(); });
addEventListener('keydown',e=>{ if (bar.hidden) return; if (e.key==='Escape'&&aim) { e.stopPropagation(); drop(); } const i=+e.key-1; if (i>=0&&items[i]&&fighting()) { e.stopPropagation(); pick(items[i].f); } },true);
function send() {
  const f=aim, q=at; if (!f||!q) return;
  // The finger is gone by then, so the reason stays for a moment.
  if (why=lost(f,q)) { FO.audio.play('click'); at=null; clearTimeout(forget); forget=setTimeout(()=>{ why=''; sync(); },1800); return sync(); }
  drop(); P.call(f,q); sync();
}
function sync() {
  bar.classList.toggle('over',!!w.result); const up_=!!P.holder(), wait=P.grace(), html=w.result?'':read&&w.mode!=='running'?`<span class="on">${items.find(x=>x.f===read).words}</span>`:aim?`<span class="on">${items.find(x=>x.f===aim).words}</span><small>${says(aim)||'&nbsp;'}</small>`:!up_&&w.mode==='running'?`<span>${boss} has fallen. ${wait&&P.left().length?`<b>${many_s(wait)}</b> left to call.`:'No more calls.'}</span>`:!P.leader()&&P.on&&w.mode==='running'?`<span>A ghost has ${boss} fight for them.</span>`:w.time>P.LONG&&w.mode==='running'?'<span>Everybody hits harder and harder now.</span>':D.first&&!P.on?'<span>Tap a button to read what it does.</span>':D.first==='move'?`<span>Tap the field and <b>${boss}</b> goes there and stays. Tap an enemy and ${boss} attacks.</span>`:!P.left().length||!D.first?'':`<span>${items.length>1?'Tap a button to call that fighter back.':`Tap <b>${items[0].name}</b> to use it. It works in every battle.`}</span>`;
  const h=P.holder(), left=!P.on?1:h?max(0,h.hp/h.maxHp):0; life.firstChild.textContent=boss; life.querySelector('u').style.width=(left*100).toFixed(0)+'%'; life.classList.toggle('low',left<.35); life.hidden=!!w.result;
  if (html!==said) { said=html; words.innerHTML=html; } const open=!!aim||!!read&&w.mode!=='running'; bar.classList.toggle('aiming',open&&!w.result);
  // How many calls are left, those kept from the last battle first in line.
  const all=calls.all, n=P.on?P.spare():all, now=`${n}/${all}`; hand.hidden=!!w.result||!all;
  if (now!==shown) { shown=now; hand.innerHTML='<b>Calls</b>'+Array.from({length:all},(_,i)=>`<i class="${i>=n?'gone':i>=all-calls.kept?'kept':''}"></i>`).join(''); hand.setAttribute('aria-label',`${n} of ${all} calls left`); }
  for (const b of row.children) { const f=b.dataset.f, off=P.on&&!P.ready(f); b.classList.toggle('on',f===aim||f===read&&w.mode!=='running'); b.classList.toggle('used',w.mode==='running'&&!P.times(f)); b.classList.toggle('off',!!off&&w.mode==='running'); }
}
// Seconds until each group is there.
function count() { const fight=w.mode==='running'; for (const n of soon.children) { const off=fight&&!P.away.some(u=>u.late===n.at)&&w.time>0, t=Math.max(1,Math.ceil(n.at-(fight?w.time:0))); n.hidden=off; const b=n.lastChild, words=t+' s'; if (b.textContent!==words) b.textContent=words; n.classList.toggle('near',t<=3); } }
FO.on('hero-fell',q=>{ FO.audio.play('thump'); FO.shake(6); FO.fx.wave(q.x,q.y,120,'#ffd376',5,.6); sync(); });
// Whoever was told to stay somewhere stays where they come back, too.
FO.on('hero-back',u=>{ const L=FO.marchLeader; if (FO.march.active!==false&&L) { L.bind(u); if (post) L.command(null,{x:u.x,y:u.y}); } sync(); });
FO.on('late',l=>{ FO.audio.play('march'); for (const u of l) { FO.fx.wave(u.x,u.y+u.def.r*.8,u.def.r*2,'#ff6a5a',3,.4); } count(); });
D.waiting=u=>w.mode!=='running'&&u.side!==1&&u.x>1290;
D.handHeight=()=>bar.hidden?0:bar.offsetHeight+8;
// With nobody left to call or to move, the rest goes by faster.
D.slow=()=>{ const to=aim?MIN:w.mode==='running'&&!w.result&&P.on&&!P.holder()&&!(P.grace()&&P.left().length)?2:1; pace+=(to-pace)*(to<pace?.45:.3); return pace; };

/* ---------- who comes ---------- */
FO.on('call',(f,q,id,t)=>{ come.push({f,q,id,t0:w.time,hit:t,row:line(f).aim==='row'}); FO.audio.play('raise'); sync(); });
FO.on('call-hit',(f,q,list,n)=>{
  const c=line(f).color, fx=FO.fx, a=line(f).aim, r=a==='foe'||a==='mate'?46:rad(f), boom=(look,k=1)=>FO.emit('boom',q.x,q.y,r*k,look);
  if (a!=='row') { fx.wave(q.x,q.y,r,c,5,.55); fx.glow(q.x,q.y,r*1.1,c,.5,.5); }
  for (const u of list) { fx.sparks(u.x,u.y-u.def.r*.4,c,6,150,.06); }
  if (f==='bomber') { boom('fire'); FO.shake(6); }
  else if (f==='wizard') { let p={x:q.x,y:q.y-300}; for (const u of list) { fx.fbolt(p.x,p.y,u.x,u.y,c,3,3.4); fx.glow(u.x,u.y,40,c,.9,.3); p=u; } FO.audio.play('zap'); }
  else if (f==='snowman') boom('ice');
  else if (f==='troll'||f==='golem'||f==='valkyrie') { FO.audio.play('heal'); for (const u of list) fx.pillar(u.x,u.y+u.def.r*.8,u.def.r*2,150,c,.5); }
  else if (f==='minotaur'||f==='The Ogre'||f==='boar') { FO.shake(7); FO.audio.play('thump'); if (a!=='row') fx.crack(q.x,q.y,r*.8,8); }
  else if (f==='ninja'||f==='pikeman'||f==='cub') { for (const u of list) { fx.lance(u.x-50,u.y-60,u.x+40,u.y+34,c,9,.3); } FO.audio.play('thump'); }
  else if (f==='vampire') { for (const u of list) for (const m of P.mates().slice(0,3)) fx.beam(u,m,c); FO.audio.play('heal'); }
  else FO.audio.play(a==='foe'||a==='foes'?'thump':'heal');
  if (n>=1&&line(f).kind!=='held') tell(q.x,q.y-r*.5-20,Math.round(n).toLocaleString('en'),c,22);
});
FO.on('call-land',(q,r,f)=>{ const c=line(f).color; FO.emit('boom',q.x,q.y,r,f==='catapult'?'dirt':'fire'); FO.fx.wave(q.x,q.y,r,c,5,.5); FO.fx.crack(q.x,q.y,r*.8,8); FO.shake(8); sync(); });
FO.on('patch-rise',(u,foe,from)=>{ const c=line(from).color, r=u.def.r; FO.fx.pillar(u.x,u.y+r*.8,r*2.2,200,c,.5); FO.fx.wave(u.x,u.y+r*.8,r*2.4,c,3,.4); });

/* ---------- on the field ---------- */
const plain=(def,tick)=>({def,unit:null,team:1,tick,time:tick/24,stride:0,gait:0,walk:0,swing:0,hit:0,breath:0,variant:0,face:1});
let last=0, post=false;
D.draw=(p,view)=>{
  if (FO.marchLeader?.actor?.alive) post=!!FO.marchLeader.destination;
  const {cam,dpr}=view, z=cam.z, X=x=>(x-cam.x)*z, Y=y=>(y-cam.y)*z, now=w.time;
  if (now-last>.2||now<last||pace<.2) { last=now; count(); sync(); if (aim&&!P.ready(aim)) drop(); }
  p.save(); p.setTransform(dpr,0,0,dpr,0,0);
  const ring=(x,y,r,c,wide=3,fill=0,dash)=>{ p.beginPath(); p.arc(X(x),Y(y),r*z,0,PI*2); if (fill) { p.globalAlpha=fill; p.fillStyle=c; p.fill(); p.globalAlpha=1; } p.setLineDash(dash||[]); p.lineWidth=wide+2; p.strokeStyle='#0007'; p.stroke(); p.lineWidth=wide; p.strokeStyle=c; p.stroke(); p.setLineDash([]); };
  const feet=(u,c,k=1,wide=2.5)=>{ p.beginPath(); p.ellipse(X(u.x),Y(u.y+u.def.r*.75),u.def.r*1.25*k*z,u.def.r*.6*k*z,0,0,PI*2); p.lineWidth=wide+1.5; p.strokeStyle='#0008'; p.stroke(); p.lineWidth=wide; p.strokeStyle=c; p.stroke(); };
  // What lasts a while.
  for (const u of w.units) if (u.alive) { const l=[u.marked,u.walled,u.thorny,u.quick_,u.angry].filter(x=>x?.until>now); if (u.cursed_) l.push(u.cursed_); l.forEach((x,i)=>feet(u,line(x.f).color,1.1+i*.22+.06*sin(now*7))); }
  for (const g of P.grounds) if (g.until>now) { ring(g.q.x,g.q.y,rad(g.f),line(g.f).color,2,.14); if (!calm.matches&&w.mode==='running') for (let i=0;i<3;i++) if (Math.random()<.6*pace+.02) { const t=Math.random()*6.283, r=Math.sqrt(Math.random())*rad(g.f)*.9; FO.fx.flames(g.q.x+cos(t)*r,g.q.y+sin(t)*r,line(g.f).color,3,12,9,70); } }
  // Whom you are about to reach.
  if (aim) {
    const f=aim, c=line(f).color, a=line(f).aim, l=at?reach(f,at):a==='mate'||a==='mates'?P.mates():a==='spot'?[]:P.foes();
    if (at) {
      if (a==='row') { const r=rad(f); p.globalAlpha=.2; p.fillStyle=c; p.fillRect(0,Y(at.y-r),view.vw,2*r*z); p.globalAlpha=1; p.fillStyle=c; p.fillRect(0,Y(at.y-r),view.vw,2); p.fillRect(0,Y(at.y+r),view.vw,2); }
      else if (a==='foe'||a==='mate') { if (l[0]) { p.beginPath(); p.moveTo(X(at.x),Y(at.y)); p.lineTo(X(l[0].x),Y(l[0].y)); p.lineWidth=2; p.setLineDash([5,5]); p.strokeStyle=c; p.stroke(); p.setLineDash([]); ring(l[0].x,l[0].y-l[0].def.r*.2,l[0].def.r*1.7,c,3.5,.16); } }
      else if (a==='spot') ring(at.x,at.y,46,c,3,.18);
      else ring(at.x,at.y,rad(f),c,3,.16);
    }
    for (const u of l) feet(u,at?'#fff':c,at?1.05:1,at?3:2);
  }
  // Whoever was called: down onto the place, or straight across.
  come=come.filter(x=>x.id&&now-x.t0<1.15&&now>=x.t0);
  for (const x of come) {
    const t=now-x.t0, def=FO.units[x.id], c=line(x.f).color, k=min(1,t/x.hit), size=max(def.r*3.6,64)*z*1.25, gone=max(0,(t-.72)/.43);
    let px=X(x.q.x), py=Y(x.q.y)-size*.35;
    if (x.row) { const q=min(1,t/.85); px=-size+(view.vw+size*2)*q; if (!calm.matches&&Math.random()<.8) FO.fx.flames(cam.x+px/z-14,x.q.y+(Math.random()-.5)*40,c,x.f==='babydragon'?4:1,14,x.f==='babydragon'?12:5,50); }
    else if (!calm.matches) { py-=(1-k)*(1-k)*180; if (k<1) { p.globalAlpha=.5*k; p.fillStyle='#0008'; p.beginPath(); p.ellipse(X(x.q.x),Y(x.q.y)+4,size*.3*k,size*.12*k,0,0,PI*2); p.fill(); } }
    p.globalAlpha=1-gone; p.imageSmoothingEnabled=false; p.shadowColor=c; p.shadowBlur=18;
    const pose=FO.fine?.has?.(def)?FO.fine.frame(def,plain(def,Math.floor(now*10)*2)):null;
    if (pose) { const s=size/pose.h; p.drawImage(pose.cv,0,0,pose.w,pose.h,px-pose.w*s/2,py-size/2-gone*20,pose.w*s,size); } else { const img=FO.tokenImg(def,1); if (img.complete!==false) p.drawImage(img,px-size/2,py-size/2-gone*20,size,size); }
    p.shadowBlur=0; p.globalAlpha=1;
  }
  p.restore();
};
FO.hand={up,down,sync,pick,get aim(){return aim;}};
})(window.FO);
