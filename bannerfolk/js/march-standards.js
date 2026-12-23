// Banner decisions and the single in-battle button. The simulator owns all
// readiness checks, costs and targeting, including while the AI has command.
(function (FO) {
'use strict';
if (!FO.flags.marchBanners) return;
const B=FO.banners, $=id=>document.getElementById(id);
const verbs={oak:'Hold fast',horn:'Charge',phoenix:'Rise again',wolf:'Hunt',raven:'Terror',lantern:FO.flags.marchRally?'Mend':'Rally',storm:'Thunder'};
// Drawing a portrait must never prevent the player from raising a standard.
function icon(id,size,torn=false){
  try {
    const art=FO.bannerArt?.icon(id,size,true,torn);
    if(art)return art;
  } catch (_) { /* Canvas export may be unavailable. Keep the choice usable. */ }
  return '<span aria-hidden="true" class="mb-swatch" style="background:'+B.get(id).color+'"></span>';
}
const art=d=>'<span class="mb-cloth" aria-hidden="true">'+icon(d.id,84)+'</span>';
const set=(node,text)=>{if(node.textContent!==text) node.textContent=text;};
let preview, portrait, carrier;
// A paused order belongs to one live carrier and one pause. Never save it.
let queued=false, affected=[];
// In the first fields the hint line says how, until the first raise of a fight.
let teach=false, taught='';
const impact={oak:'braced',horn:'charging',phoenix:'raised',wolf:'hunting',raven:'scared',lantern:'healed',storm:'struck'};
FO.on('banner',(u,id,targets)=>{
  if (u!==carrier || !FO.march?.active) return;
  const n=targets.length-(id==='wolf'?1:0);
  u.banner.signal=targets.length?n+' '+impact[id]:'Cover';
  $('marchLive').textContent=verbs[id]+' · '+u.banner.signal;
});
function init(root,onUse) {
  $('marchFoot').insertAdjacentHTML('afterbegin','<section id="mbDraft" hidden></section>');
  $('marchLead').insertAdjacentHTML('beforebegin',`
    <div id="mbOrder" hidden>
      <div id="mbDetail" role="tooltip"></div>
      <button id="mbCall" aria-describedby="mbDetail">
        <span id="mbPortrait" aria-hidden="true"></span>
        <span class="mb-copy"><b id="mbVerb"></b><span id="mbStatus"></span></span>
        <kbd>Space</kbd><i></i>
      </button>
    </div>`);
  $('mbCall').onclick=onUse;
  $('mbCall').onpointerenter=()=>{ if(FO.bannerFx)FO.bannerFx.aiming=true; };
  $('mbCall').onpointerleave=()=>{ if(FO.bannerFx)FO.bannerFx.aiming=false; };
  root.classList.add('march-banners');
  if(FO.flags.marchRally) root.classList.add('march-rally');
  if(FO.bannerMoment) root.classList.add('banner-moment');
}
// Three of the player's banners, always with a steady one and a fierce one.
// The game's seed decides, so a reload deals the same three. The redraw brings
// in every banner it can that the first three left out.
const steady=['oak','phoenix','lantern'], hand=3;
function mix(n) {
  n=Math.imul(n^n>>>16,0x7feb352d);
  n=Math.imul(n^n>>>15,0x846ca68b);
  return (n^n>>>16)>>>0;
}
function unlocked(s) {
  return s.discovery?B.list.slice(0,FO.discovery.banners(s.discovery).length):B.list;
}
function deal(all,seed,skip=[]) {
  const order=all.map((d,i)=>[skip.includes(d),mix(seed+i*7919),d])
    .sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(row=>row[2]);
  const picks=[true,false].map(kind=>order.find(d=>steady.includes(d.id)===kind));
  for (const d of order) if (picks.length<hand && !picks.includes(d)) picks.push(d);
  return all.filter(d=>picks.includes(d));
}
function dealt(s) {
  const all=unlocked(s);
  if (!FO.flags.bannerDeal || all.length<=hand) return all;
  const first=deal(all,mix(s.seed+4721));
  return s.redrawn?deal(all,mix(s.seed+9133),first):first;
}
const canRedraw=s=>FO.flags.bannerDeal && !s.redrawn && unlocked(s).length>hand;
function draft(s,phase,choose,redraw) {
  const box=$('mbDraft');
  box.hidden=phase!=='banner' && phase!=='upgrade';
  box.replaceChildren();
  if (box.hidden) return;
  const d=B.get(s.banner);
  const available=dealt(s);
  if (phase==='upgrade') {
    box.style.setProperty('--cloth',d.color);
    box.innerHTML=`<div class="mb-head">${icon(d.id,56)}<div><small>Three victories</small><strong>Upgrade the ${d.name}</strong></div></div>
      <div class="mb-upgrades">${d.upgrades.map((a,i)=>`<button><kbd>${i+1}</kbd><b>${a.name}</b><span>${a.desc}</span></button>`).join('')}</div>`;
    box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>choose(i));
    return;
  }
  box.innerHTML=`<div class="mb-head"><strong>Choose your banner</strong>${canRedraw(s)?'<button id="mbRedraw" title="Draw other banners (R)">Redraw once</button>':''}</div>
    <div id="mbFlags" role="group" aria-label="Banner for this game">${available.map((a,i)=>`
      <button data-banner="${a.id}" style="--cloth:${a.color}">${art(a)}<b>${a.name}</b><kbd>${i+1}</kbd></button>`).join('')}</div>
    <div id="mbDecision"><div aria-live="polite" id="mbTraits">${available.map(a=>`
      <div class="mb-effect" aria-hidden="true"><div><b>Passive</b>${a.passive}</div><div><b>${verbs[a.id]}</b>${B.says(a)}</div>${FO.flags.oneRaise?'<div><b>Once a fight</b>Also saves nearby allies at half health or less.</div>':''}</div>`).join('')}</div><button id="mbRaise"></button></div>`;
  const group=$('mbFlags');
  if(s.discovery){
    group.style.setProperty('--available',available.length);
    group.dataset.count=available.length;
  }
  preview=-1;
  function show(i) {
    if(i===preview)return;
    const a=available[i];
    preview=i;
    box.style.setProperty('--cloth',a.color);
    for (const node of group.children) node.setAttribute('aria-pressed',String(node.dataset.banner===a.id));
    // All descriptions share one grid cell, reserving the tallest one
    // before focus can move the banner row under the pointer.
    for(const [j,panel] of [...$('mbTraits').children].entries())panel.setAttribute('aria-hidden',String(j!==i));
    $('mbRaise').textContent='Raise the '+a.name;
    FO.marchCompany.equip({...s},FO.world.units,a.id);
  }
  for (const [i,b] of [...group.children].entries()) {
    b.onclick=()=>{ show(i); FO.audio.play('click'); };
    b.onfocus=()=>show(i);
  }
  $('mbRaise').onclick=()=>choose(preview);
  if ($('mbRedraw')) $('mbRedraw').onclick=()=>{ redraw(); $('mbFlags').children[0].focus({preventScroll:true}); };
  show(Math.max(0,available.indexOf(d)));
}
function key(k) {
  const i=Number(k)-1;
  const count=$('mbFlags').children.length;
  if (i>=0 && i<count) $('mbFlags').children[i].click();
  else if (k==='arrowright'||k==='arrowleft') $('mbFlags').children[(preview+(k==='arrowright'?1:count-1))%count].focus();
  else if (k==='r' && $('mbRedraw')) $('mbRedraw').click();
  else if (k===' ') (document.activeElement===$('mbRedraw') && $('mbRedraw') || $('mbRaise')).click();
  else return false;
  return true;
}
function hud(s,phase,u) {
  const panel=$('mbOrder'), call=$('mbCall');
  const planning=FO.flags.marchCommander && phase==='paused';
  queued=false;
  affected=[];
  panel.classList.remove('mb-wind','bm-fresh');
  delete panel.dataset.state;
  call.removeAttribute('aria-pressed');
  if(FO.bannerFx)FO.bannerFx.aiming=false;
  panel.hidden=!s.banner || !['ready','fight','paused'].includes(phase);
  if (panel.hidden) {carrier=null; return;}
  const d=B.get(s.banner), upgrade=d.upgrades[s.bannerUpgrade], veteran=s.field>5;
  carrier=u;
  teach=!!FO.bannerMoment && phase==='fight' && s.field<4;taught='';
  const torn=FO.flags.marchRegroup && (s.regroup===false || s.regroup===0);
  const key=d.id+(torn?'-torn':'');
  if (portrait!==key) {
    portrait=key;
    panel.style.setProperty('--cloth',d.color);
    $('mbPortrait').innerHTML=icon(d.id,46,torn);
  }
  $('mbDetail').innerHTML=`<strong>${d.name} <small>${FO.flags.oneRaise?'Once a fight':d.cooldown+'s'}</small></strong>
    <div>${veteran?'<b>Veteran</b> · '+d.veteran:d.passive}</div><div><b>${verbs[d.id]}</b> · ${B.says(d)}</div>
    ${FO.flags.oneRaise?'<div><b>Save</b> · Allies nearby at half health or less heal 60% and take 70% less damage for 4s. If the leader falls first, the banner raises itself.</div>':''}
    ${upgrade?`<div><b>${upgrade.name}</b> · ${upgrade.desc}</div>`:''}
    ${FO.flags.marchRally?`<div><b>Rally · ${B.rallyDuration}s</b> · At half health or less in the gold ring, gain double attack speed and take 75% less damage for 3s. Once per fighter.</div>
    <div><b>Steady</b> · Hold ground for 1.2s before calling. Each wave of rallies heals the ring by 25% and readies attacks.</div>`:
      FO.flags.marchCommander?'<div><b>Second wind</b> · Once per fighter at half health or less. Raise the banner nearby for double attack speed and 75% less damage for 3s.</div>':''}`;
  if (FO.encounters?.active && !FO.encounters.active.resolved) {
    const tip=document.createElement('div');
    tip.textContent='Cover the mark in the final 4s. A block heals nearby allies by 15% and readies attacks. A hit speeds up nearby raiders for 4s.';
    $('mbDetail').append(tip);
  }
  const casting=phase==='fight' || planning;
  call.querySelector('kbd').hidden=!casting;
  call.setAttribute('aria-keyshortcuts',casting?'Space':'');
  $('mbVerb').textContent=casting?verbs[d.id]:d.name+(upgrade?' · '+upgrade.name:'');
  panel.classList.remove('mb-info');
  panel.dataset.mode=phase;
  if (casting) update();
  else {
    const action=phase==='ready' && s.field===1 && !torn?'Change banner':'View abilities';
    $('mbStatus').textContent=action;
    call.setAttribute('aria-label',action+' · '+d.name);
    panel.dataset.ready='false';
    call.style.setProperty('--remaining','0%');
  }
}
function update() {
  const panel=$('mbOrder'), u=carrier, b=u?.banner, call=$('mbCall');
  const planning=FO.flags.marchCommander && panel.dataset.mode==='paused';
  if (panel.hidden || !b || (!planning && panel.dataset.mode!=='fight')) return;
  const d=B.get(b.id), wait=B.remaining(u);
  const lead=FO.flags.marchRally && FO.marchLeader;
  const post=lead?.destination, pending=post?.signal;
  const canPlan=planning && lead && lead.canSchedule();
  if (FO.encounters) {
    const coverOnly=FO.encounters.canCover(u) && !B.targets(u).length;
    set($('mbVerb'),coverOnly?'Cover only':verbs[b.id]);
  }
  const reason=!u.alive?'Leader down':wait>0?B.single(u)?'Raised':Math.ceil(wait)+'s':B.reason(u,planning);
  const wounded=FO.flags.marchCommander && !reason && B.wounded(u).length;
  const left=FO.flags.marchRally && B.rallyRemaining(u);
  const steady=FO.flags.marchRally && (!reason || left>0) && B.rallySteady(u);
  const name=steady?'Steady':'Rally';
  const rally=wounded && (FO.flags.marchRally?name:'Second wind')+' ×'+wounded;
  const clock=left ? name+' '+Math.max(1,Math.ceil(left-1e-8))+'s' : '';
  // Once the call is available, the same strip fills gold as the leader settles.
  const remaining=FO.flags.marchRally && !reason ? 1-B.rallyProgress(u) : Math.min(1,wait/d.cooldown);
  call.style.setProperty('--remaining',(remaining*100).toFixed(1)+'%');
  panel.classList.toggle('mb-wind',FO.flags.marchRally ? steady : !!rally && b.manual);
  if (planning) {
    // Use the same query as the cast. The Wolf includes the quarry first.
    affected=canPlan || reason ? [] : B.targets(u);
    if (queued && canPlan) {
      queued=false;
      if (!pending) lead.schedule();
    }
    if (canPlan) {
      const status=post.signal?'Queued · Cancel':post.escort?'Queue cover':'Queue for Steady';
      set($('mbStatus'),status);
      panel.dataset.ready='true';
      call.setAttribute('aria-pressed',String(!!post.signal));
      call.setAttribute('aria-label',verbs[b.id]+' · '+status);
      return;
    }
    if (reason) queued=false;
    const n=Math.max(0,affected.length-(b.id==='wolf'?1:0));
    const group=b.id==='phoenix'?'fallen':b.id==='raven'||b.id==='storm'?
      (n===1?'foe':'foes'):(n===1?'ally':'allies');
    const status=clock || reason || (!queued && FO.encounters?.canCover(u)?'Queue cover':queued?'Queued · Cancel':'Queue · '+(rally || (steady?'Steady':n+' '+group)));
    set($('mbStatus'),status);
    panel.dataset.ready=String(!reason);
    call.setAttribute('aria-pressed',String(queued));
    call.setAttribute('aria-label',verbs[b.id]+' · '+status);
    return;
  }
  if (FO.bannerMoment) {
    const {text,state,fresh}=FO.bannerMoment.status(u,reason);
    set($('mbStatus'),text);
    if (fresh) {
      panel.classList.remove('bm-fresh');
      void panel.offsetWidth; // play it again
      panel.classList.add('bm-fresh');
    }
    const hint=$('marchHint'), single=B.single(u), ask=teach && (single?!reason:state==='hot') && !b.uses;
    if (ask) {
      // The leader's own hint is refreshed every frame, before this one.
      const n=single && B.hurt(u).length;
      if (single) taught=n?(matchMedia('(pointer: coarse)').matches?'Tap the banner':'Press Space')+' to save '+n:
        'One raise a fight  ·  Saves the hurt';
      else taught ||= (matchMedia('(pointer: coarse)').matches?'Tap the banner':'Press Space')+' to raise it now';
      set(hint,taught);
    }
    else if (taught) {
      if (hint.textContent===taught) hint.textContent=hint.dataset.prompt||'';
      taught='';
    }
    if (panel.dataset.state!==state) panel.dataset.state=state;
    panel.dataset.ready=String(!reason);
    call.setAttribute('aria-label',d.name+' · '+verbs[b.id]+' · '+text);
    return;
  }
  const missed=FO.flags.marchRally && u.alive && !wait && b.missedUntil>FO.world.time;
  const state=pending?'Queued · Cancel':missed?'Order expired':reason || (FO.encounters?.canCover(u)?'Cover now':'') || rally ||
    (steady?'Steady':'Ready')+(b.id==='storm'?' · '+Math.round(b.charge*100)+'%':'');
  const signal=u.alive && b.signal && FO.world.time-b.last<1.6;
  const status=signal ? (clock?clock+' · ':'')+b.signal :
    (b.manual || !u.alive?'':'Auto · ')+(clock || state);
  if ($('mbStatus').textContent!==status) {
    set($('mbStatus'),status);
    panel.dataset.ready=String(!reason);
    call.setAttribute('aria-label',d.name+' · '+verbs[b.id]+' · '+status);
  }
}
// The range preview freezes with the battle. Show eligible feet rather
// than covering fighter silhouettes, including the graves Phoenix can use.
function drawPlan(p,z) {
  const u=carrier;
  if (!u?.alive || !u.banner) return;
  if (!u.banner.manual && !queued && !(FO.flags.marchRally && affected.length)) return;
  // The live gold ring is already frozen beneath the company.
  if (FO.flags.marchRally && B.rallyRemaining(u)) return;
  const post=FO.flags.marchRally && FO.marchLeader.canSchedule() && FO.marchLeader.destination;
  const d=B.get(u.banner.id);
  p.save();
  p.strokeStyle=d.color;
  p.lineWidth=1.5/z;
  p.globalAlpha=queued || post?.signal ? .95 : .65;
  if (!queued && !post?.signal) p.setLineDash([8/z,7/z]);
  const centre=post || u;
  p.beginPath();p.arc(centre.x,centre.y,d.radius,0,Math.PI*2);p.stroke();
  p.globalAlpha=1;
  p.setLineDash([]);
  for (const t of affected) {
    const target=d.id==='wolf' && t===affected[0];
    const r=t.def.r;
    p.beginPath();p.ellipse(t.x,t.y+r*.8,r+4,r*.52,0,.1,Math.PI-.1);
    p.lineWidth=4/z;p.strokeStyle='#172029ad';p.stroke();
    p.lineWidth=2/z;p.strokeStyle=target?'#ffb08d':d.color;p.stroke();
  }
  p.restore();
}
function use(phase) {
  const lead=FO.flags.marchRally && FO.marchLeader;
  if (lead && (phase==='paused' || phase==='fight' && lead.destination?.signal) && lead.schedule()) {
    queued=false;
    update();
    $('marchLive').textContent=lead.destination.signal?(lead.destination.escort?'Cover queued':'Banner when Steady'):'Banner cancelled';
    return;
  }
  if (FO.flags.marchCommander && phase==='paused') {
    if (!carrier?.banner) return;
    queued=!queued;
    update();
    $('marchLive').textContent=queued?'Banner on resume':B.reason(carrier,true)||'Banner cancelled';
    return;
  }
  if (phase!=='fight') {
    $('mbOrder').classList.toggle('mb-info');
    return;
  }
  if (!carrier?.alive) return;
  FO.audio.unlock();
  FO.bannerMoment?.before(carrier);
  if (!B.activate(carrier)) {
    const reason=B.reason(carrier);
    $('marchLive').textContent=reason;
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
      $('mbCall').animate([{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:155});
  }
  update();
}
FO.marchBanners={verbs,icon,init,dealt,canRedraw,draft,key,hud,update,use,drawPlan,get queued(){return queued;}};
})(window.FO);
