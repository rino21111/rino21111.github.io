// One guide shared by the Sandbox and The March. Every entry comes from
// the player's discoveries. Free play changes the palette only.
(function (FO) {
'use strict';
const book=FO.flags.discovery && FO.discovery;
if (!book || !FO.banners) return;
const $=id=>document.getElementById(id);
function el(tag,cls,text) {
  const n=document.createElement(tag);
  if (cls) n.className=cls;
  if (text!=null) n.textContent=text;
  return n;
}
const trigger=el('button','start');
trigger.id='fieldGuideBtn';
trigger.setAttribute('aria-haspopup','dialog');
trigger.setAttribute('aria-controls','fieldGuide');
trigger.addEventListener('keydown',e=>{if (e.code==='Space') e.stopPropagation();});
trigger.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6C8 3 5 4 2 5v14c3-1 6-2 10 1 4-3 7-2 10-1V5c-3-1-6-2-10 1v14"/></svg><b>Field Guide</b><span>Fighters, banners and Sandbox roster</span>`;
$('marchBtn').after(trigger);

const panel=el('dialog');
panel.id='fieldGuide';
panel.setAttribute('aria-labelledby','fgTitle');
panel.innerHTML=`
  <header>
    <h2 id="fgTitle">Field Guide</h2>
    <nav aria-label="Guide pages">
      <button data-page="fighters">Fighters <span></span></button>
      <button data-page="banners">Banners <span></span></button>
      <button data-page="feats">Feats <span></span></button>
    </nav>
    <button id="fgClose" aria-label="Close Field Guide" autofocus>×</button>
  </header>
  <div class="fgBody">
    <section id="fgShelf" aria-label="Collection">
      <input type="search" id="fgFind" placeholder="Find a discovered fighter" aria-label="Find a discovered fighter" autocomplete="off" spellcheck="false">
      <div id="fgGrid"></div>
      <p id="fgHint"></p>
    </section>
    <aside id="fgDetail" aria-live="polite" aria-atomic="true">
      <div id="fgScene"></div>
      <div id="fgNotes"></div>
      <button id="fgPick"></button>
    </aside>
  </div>
  <footer>
    <label for="fgAll">Sandbox roster</label>
    <button id="fgAll" role="switch" aria-label="All fighters in Sandbox"><i></i>All fighters</button>
    <span id="fgStatus">Only The March adds discoveries.</span>
  </footer>`;
document.body.append(panel);
const grid=$('fgGrid'), notes=$('fgNotes'), search=$('fgFind'), pick=$('fgPick');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let chapter,profile,roster,current,frame;

// Draw only the selected fighter using its actual walk and attack frames.
function landscape(d) {
  const scene=$('fgScene');
  scene.replaceChildren();
  const a=FO.fine;
  if (!a?.has(d)) {scene.append(FO.tokenImg(d,1));return;}
  const pic=el('canvas');
  pic.width=600; pic.height=320;
  const g=pic.getContext('2d'),bg=a.ground(d.undead?4:d.element==='fire'?0:d.element==='cold'?2:3);
  const p=a.previewBounds(d),scale=p.scale*2.2,start=performance.now();
  scene.append(pic);
  let last=-1;
  function paint(time) {
    if (!panel.open || !pic.isConnected) return;
    const t=reduced.matches?0:(time-start)/1000;
    if (Math.floor(t*24)!==last) {
      last=Math.floor(t*24);
      g.imageSmoothingEnabled=false;
      g.drawImage(bg,0,0,bg.width,bg.width*320/600,0,0,600,320);
      g.fillStyle='#0d172b48';g.fillRect(0,0,600,320);
      g.fillStyle='#07131f6b';
      g.beginPath();g.ellipse(300,246,78,14,0,0,Math.PI*2);g.fill();
      const f=a.previewPose(d,t);
      g.drawImage(f.cv,0,0,f.w,f.h,Math.round(300+(f.left-p.x)*scale),Math.round(171+(f.top-p.y)*scale),
        Math.round(f.w*scale),Math.round(f.h*scale));
    }
    if (!reduced.matches) frame=requestAnimationFrame(paint);
  }
  paint(start);
}
function flag(id,size) {
  const icon=el('div','fgCloth');
  const art=FO.bannerArt?.icon(id,size,!reduced.matches);
  if(art)icon.innerHTML=art;
  else icon.style.background=FO.banners.get(id).color;
  return icon;
}
function show(id) {
  current=id;
  cancelAnimationFrame(frame);
  for (const card of grid.querySelectorAll('button'))
    card.setAttribute('aria-pressed',String(card.dataset.id===id));
  notes.replaceChildren();
  $('fgScene').replaceChildren();
  pick.hidden=true;
  if (chapter==='feats') {
    const feat=book.feats.find(f=>f.id===id), earned=profile.feats.includes(id);
    if (earned) landscape(FO.units[feat.unit]);
    else $('fgScene').append(el('span','fgMystery','?'));
    notes.append(el('h3',null,feat.name),el('p',null,feat.desc));
    if (earned) {
      pick.hidden=false;
      pick.textContent='View '+FO.units[feat.unit].name;
      pick.onclick=()=>page('fighters',feat.unit);
    }
  } else if (chapter==='banners') {
    const d=FO.banners.get(id);
    $('fgScene').append(flag(id,130));
    notes.append(el('h3',null,d.name),el('p',null,d.passive),el('b',null,'When raised'),el('p',null,d.active));
  } else {
    const d=FO.units[id];
    landscape(d);
    notes.append(el('h3',null,d.name),el('p',null,d.rule||d.desc));
    const stats=el('dl');
    for (const [key,n] of [['Health',d.hp],['Speed',d.speed],['Reach',d.attack.range||'Melee']]) {
      const pair=el('div');
      pair.append(el('dt',null,key),el('dd',null,String(typeof n==='number'?Math.round(n):n)));
      stats.append(pair);
    }
    notes.append(stats);
    if (!FO.march?.active && !FO.playing) {
      pick.hidden=false;
      pick.textContent='Select in Sandbox';
      pick.onclick=()=>{panel.close();FO.ui.takeFighter(id);};
    }
  }
  $('fgDetail').scrollTop=0;
}
function fill(id) {
  const q=search.value.trim().toLowerCase();
  const list=chapter==='fighters' ? roster.filter(d=>d.name.toLowerCase().includes(q)) :
    chapter==='banners' ? book.banners(profile).map(FO.banners.get) : book.feats;
  grid.replaceChildren();
  for (const d of list) {
    const b=el('button');
    b.dataset.id=d.id;
    if (chapter==='fighters') b.append(FO.tokenImg(d,1));
    else if (chapter==='banners') b.append(flag(d.id,54));
    else {
      const earned=profile.feats.includes(d.id);
      b.classList.toggle('earned',earned);
      b.append(earned?FO.tokenImg(FO.units[d.unit],1):el('span','fgMystery','?'));
      if (earned) b.setAttribute('aria-label',d.name+' · Earned');
    }
    b.append(el('span',null,d.name));
    b.onclick=()=>show(d.id);
    grid.append(b);
  }
  $('fgDetail').hidden=!list.length;
  if (!list.length) {
    cancelAnimationFrame(frame);
    grid.append(el('p',null,'No matches in your guide.'));
    return;
  }
  show(list.some(d=>d.id===id)?id:list[0].id);
  grid.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function page(which,id) {
  chapter=which;
  panel.dataset.page=chapter;
  profile=book.read();
  roster=[...new Set([...profile.fresh.slice().reverse(),...profile.known])]
    .filter(id=>profile.known.includes(id) && FO.units[id] && !FO.units[id].hidden)
    .map(id=>FO.units[id]);
  const counts={fighters:roster.length,banners:book.banners(profile).length,feats:profile.feats.length+'/'+book.feats.length};
  for (const b of panel.querySelectorAll('nav button')) {
    b.setAttribute('aria-pressed',String(b.dataset.page===chapter));
    b.firstElementChild.textContent=counts[b.dataset.page];
    b.onclick=()=>page(b.dataset.page);
  }
  const left=book.nextBanner(profile);
  const hints={
    fighters:'Meet fighters or train new forms in The March.',
    banners:left?'Discover '+left+' more '+(left===1?'form':'forms')+' to unlock a banner for your next March.':'All banners discovered.',
    feats:'Complete a feat to discover its fighter.'
  };
  $('fgHint').textContent=hints[chapter];
  search.hidden=chapter!=='fighters'||roster.length<13;
  search.value='';
  fill(id);
}
function rosterSetting() {
  $('fgAll').setAttribute('aria-checked',String(book.full()));
  $('fgStatus').textContent=book.persistent?'Only The March adds discoveries.':'Storage unavailable. Discoveries last for this tab.';
}
function open(id) {
  if (!panel.open) panel.showModal();
  rosterSetting();
  page('fighters',id);
}
$('fgClose').onclick=()=>panel.close();
$('fgAll').onclick=()=>{
  book.setFull(!book.full());
  rosterSetting();
};
panel.addEventListener('click',e=>{
  if (e.target!==panel) return;
  const r=panel.getBoundingClientRect();
  if (e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom) panel.close();
});
search.oninput=()=>fill(current);
// Keep arrows, numbers, Space and Escape local to this dialog.
panel.addEventListener('keydown',e=>e.stopPropagation());
panel.addEventListener('close',()=>{
  if (panel.open) return;
  cancelAnimationFrame(frame);
  if (!FO.march?.active && $('menuBtn').offsetWidth) $('menuBtn').focus();
});
book.onChange(()=>{
  if(!panel.open)return;
  rosterSetting();
  if(profile!==book.read() || roster.length!==book.read().known.length)page(chapter,current);
});
FO.guide={open};
})(window.FO);
