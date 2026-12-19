// Banner decisions and the single in-battle button. The simulator owns all
// readiness checks, costs and targeting, including while the AI has command.
(function (FO) {
'use strict';
if (!FO.flags.marchBanners) return;
const B=FO.banners, $=id=>document.getElementById(id);
const verbs={oak:'Hold fast',horn:'Charge',phoenix:'Rise again',wolf:'Hunt',raven:'Terror',lantern:'Rally',storm:'Thunder'};
// Drawing a portrait must never prevent the player from raising a standard.
function icon(id,size){
  try {
    const art=FO.bannerArt?.icon(id,size,true);
    if(art)return art;
  } catch (_) { /* Canvas export may be unavailable. Keep the choice usable. */ }
  return '<span aria-hidden="true" class="mb-swatch" style="background:'+B.get(id).color+'"></span>';
}
const art=d=>'<span class="mb-cloth" aria-hidden="true">'+icon(d.id,84)+'</span>';
const set=(node,text)=>{if(node.textContent!==text) node.textContent=text;};
let preview, portrait, carrier;
const impact={oak:'braced',horn:'charging',phoenix:'raised',wolf:'hunting',raven:'scared',lantern:'healed',storm:'struck'};
FO.on('banner',(u,id,targets)=>{
  if (u!==carrier || !FO.march?.active) return;
  const n=targets.length-(id==='wolf'?1:0);
  u.banner.signal=n+' '+impact[id];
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
}
function draft(s,phase,choose) {
  const box=$('mbDraft');
  box.hidden=phase!=='banner' && phase!=='upgrade';
  box.replaceChildren();
  if (box.hidden) return;
  const d=B.get(s.banner);
  if (phase==='upgrade') {
    box.style.setProperty('--cloth',d.color);
    box.innerHTML=`<div class="mb-head">${icon(d.id,56)}<div><small>Three victories</small><strong>Upgrade the ${d.name}</strong></div></div>
      <div class="mb-upgrades">${d.upgrades.map((a,i)=>`<button><kbd>${i+1}</kbd><b>${a.name}</b><span>${a.desc}</span></button>`).join('')}</div>`;
    box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>choose(i));
    return;
  }
  box.innerHTML=`<div class="mb-head"><strong>Choose your banner</strong></div>
    <div id="mbFlags" role="group" aria-label="Banner for this march">${B.list.map((a,i)=>`
      <button data-banner="${a.id}" style="--cloth:${a.color}">${art(a)}<b>${a.name}</b><kbd>${i+1}</kbd></button>`).join('')}</div>
    <div id="mbDecision"><div aria-live="polite" id="mbTraits"></div><button id="mbRaise"></button></div>`;
  const group=$('mbFlags');
  function show(i) {
    const a=B.list[i];
    preview=i;
    box.style.setProperty('--cloth',a.color);
    for (const node of group.children) node.setAttribute('aria-pressed',String(node.dataset.banner===a.id));
    $('mbTraits').innerHTML=`<div><b>Passive</b>${a.passive}</div><div><b>${verbs[a.id]}</b>${a.active}</div>`;
    $('mbRaise').textContent='Raise the '+a.name;
    FO.marchCompany.equip({...s},FO.world.units,a.id);
  }
  for (const [i,b] of [...group.children].entries()) {
    b.onclick=()=>{ show(i); FO.audio.play('click'); };
    b.onfocus=()=>show(i);
  }
  $('mbRaise').onclick=()=>choose(preview);
  show(Math.max(0,B.list.indexOf(d)));
}
function key(k) {
  const i=Number(k)-1;
  if (B.list[i]) $('mbFlags').children[i].click();
  else if (k==='arrowright'||k==='arrowleft') $('mbFlags').children[(preview+(k==='arrowright'?1:6))%7].focus();
  else if (k===' ') $('mbRaise').click();
  else return false;
  return true;
}
function hud(s,phase,u) {
  const panel=$('mbOrder'), call=$('mbCall');
  if(FO.bannerFx)FO.bannerFx.aiming=false;
  panel.hidden=!s.banner || !['ready','fight','paused'].includes(phase);
  if (panel.hidden) {carrier=null; return;}
  const d=B.get(s.banner), upgrade=d.upgrades[s.bannerUpgrade], veteran=s.field>5;
  carrier=u;
  if (portrait!==d.id) {
    portrait=d.id;
    panel.style.setProperty('--cloth',d.color);
    $('mbPortrait').innerHTML=icon(d.id,46);
  }
  $('mbDetail').innerHTML=`<strong>${d.name} <small>${d.cooldown}s</small></strong>
    <div>${veteran?'<b>Veteran</b> · '+d.veteran:d.passive}</div><div><b>${verbs[d.id]}</b> · ${d.active}</div>
    ${upgrade?`<div><b>${upgrade.name}</b> · ${upgrade.desc}</div>`:''}`;
  call.querySelector('kbd').hidden=phase!=='fight';
  call.setAttribute('aria-keyshortcuts',phase==='fight'?'Space':'');
  $('mbVerb').textContent=phase==='fight'?verbs[d.id]:d.name+(upgrade?' · '+upgrade.name:'');
  panel.classList.remove('mb-info');
  panel.dataset.mode=phase;
  if (phase==='fight') update();
  else {
    const action=phase==='ready' && s.field===1?'Change banner':'View abilities';
    $('mbStatus').textContent=action;
    call.setAttribute('aria-label',action+' · '+d.name);
    panel.dataset.ready='false';
    call.style.setProperty('--remaining','0%');
  }
}
function update() {
  const panel=$('mbOrder'), u=carrier, b=u?.banner, call=$('mbCall');
  if (panel.hidden || panel.dataset.mode!=='fight' || !b) return;
  const d=B.get(b.id), wait=B.remaining(u);
  const reason=!u.alive?'Leader down':wait>0?Math.ceil(wait)+'s':B.reason(u);
  const state=reason || (b.id==='storm'?'Ready · '+Math.round(b.charge*100)+'%':'Ready');
  const status=u.alive && b.signal && FO.world.time-b.last<1.6 ? b.signal :
    (b.manual || !u.alive?'':'Auto · ')+state;
  if ($('mbStatus').textContent!==status) {
    set($('mbStatus'),status);
    panel.dataset.ready=String(!reason);
    call.setAttribute('aria-label',d.name+' · '+verbs[b.id]+' · '+status);
  }
  call.style.setProperty('--remaining',Math.min(100,wait*100/d.cooldown).toFixed(1)+'%');
}
function use(phase) {
  if (phase!=='fight') {
    $('mbOrder').classList.toggle('mb-info');
    return;
  }
  if (!carrier?.alive) return;
  FO.audio.unlock();
  if (!B.activate(carrier)) {
    const reason=B.reason(carrier);
    $('marchLive').textContent=reason;
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
      $('mbCall').animate([{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'none'}],{duration:155});
  }
  update();
}
FO.marchBanners={init,draft,key,hud,update,use};
})(window.FO);
