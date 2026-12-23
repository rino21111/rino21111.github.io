// One guide shared by the sandbox and the game. Only the player's discoveries
// have a name and a face here. Everyone still to be met stands beside them as
// a shadow, in its family. Free play changes the palette only.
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
trigger.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6C8 3 5 4 2 5v14c3-1 6-2 10 1 4-3 7-2 10-1V5c-3-1-6-2-10 1v14"/></svg><b>Field Guide</b><span>Fighters and banners you have met</span>`;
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
    <span id="fgStatus"></span>
  </footer>`;
document.body.append(panel);
const grid=$('fgGrid'), notes=$('fgNotes'), search=$('fgFind'), pick=$('fgPick');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let chapter,profile,roster,current,frame;
const met=id=>book.has(id);
const banner=id=>book.banners(profile).includes(id);

// Fill whatever is drawn on a canvas with one ink.
function dusk(g,ink) {
  g.globalCompositeOperation='source-in';
  g.fillStyle=ink;g.fillRect(0,0,g.canvas.width,g.canvas.height);
  g.globalCompositeOperation='source-over';
}
function shade(d) {
  const cv=el('canvas'),g=cv.getContext('2d');
  cv.width=cv.height=96;
  g.drawImage(FO.portrait(d,1),0,0,96,96);
  dusk(g,'#4a5d77');
  return cv;
}
// Draw only the selected fighter using its actual walk and attack frames.
function landscape(d,dark=false) {
  const scene=$('fgScene');
  scene.replaceChildren();
  const a=FO.fine;
  if (!a?.has(d)) {scene.append(dark?shade(d):FO.tokenImg(d,1));return;}
  const veil=dark && el('canvas').getContext('2d');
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
      g.fillStyle=dark?'#15233a9c':'#0d172b48';g.fillRect(0,0,600,320);
      g.fillStyle='#07131f6b';
      g.beginPath();g.ellipse(300,246,78,14,0,0,Math.PI*2);g.fill();
      const f=a.previewPose(d,t);
      let cv=f.cv;
      if (dark) {
        cv=veil.canvas;cv.width=f.w;cv.height=f.h;
        veil.drawImage(f.cv,0,0,f.w,f.h,0,0,f.w,f.h);
        dusk(veil,'#080e19');
      }
      g.drawImage(cv,0,0,f.w,f.h,Math.round(300+(f.left-p.x)*scale),Math.round(171+(f.top-p.y)*scale),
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
// How to meet someone, in a line or two. Never who they are.
const lands=['the autumn woods','the marshes','the snow','the meadows'];
function ways(d) {
  const F=FO.discoveryFields,{lands:at,after}=F.haunts(d.id),wait=after>profile.battles?' after '+after+' battles':'';
  const {base,from}=d.tree||{},feat=book.feats.find(f=>f.unit===d.id),out=[];
  if (at.length) out.push('Look in '+at.map(i=>lands[i]).join(at.length>2?', ':' and ').replace(/, (?=[^,]*$)/,' and ')+wait+'.');
  else if (!from) out.push(wait?'Turns up'+wait+'.':'Could turn up in any land.');
  const or=(first,next)=>out.push(out.length?next:first);
  if (met(from)) or('Upgrade the '+FO.units[from].name+'.','Or upgrade the '+FO.units[from].name+'.');
  else if (met(base)) or('A later upgrade of the '+FO.units[base].name+'.','Also a later upgrade of the '+FO.units[base].name+'.');
  else if (from) or('An upgrade of a fighter you have not met.','Also an upgrade of a fighter you have not met.');
  if (feat) out.push('Or finish the feat “'+feat.name+'”.');
  if (F.chiefs.includes(d.id)) out.push('It is one of the bosses.');
  return out;
}
const sentence=t=>t[0].toUpperCase()+t.slice(1)+(/[.…!?]$/.test(t)?'':'.');
const count=f=>el('b',null,book.progress(f).toLocaleString('en')+' of '+f.need.toLocaleString('en'));
const kinOf=id=>FO.unitList.filter(d=>d.tree?.base===id && !d.hidden).length;
function show(id) {
  current=id;
  cancelAnimationFrame(frame);
  // One stop for the Tab key. The arrows walk between the others.
  for (const card of grid.querySelectorAll('button')) {
    card.setAttribute('aria-pressed',String(card.dataset.id===id));
    card.tabIndex=card.dataset.id===id?0:-1;
  }
  notes.replaceChildren();
  $('fgScene').replaceChildren();
  $('fgScene').classList.remove('fgDusk');
  pick.hidden=true;
  if (chapter==='feats') {
    const feat=book.feats.find(f=>f.id===id), earned=profile.feats.includes(id);
    landscape(FO.units[feat.unit],!earned);
    notes.append(el('h3',null,feat.name),el('p',null,feat.desc));
    if (feat.tally && !earned) notes.append(count(feat));
    if (earned) {
      pick.hidden=false;
      pick.textContent='View '+FO.units[feat.unit].name;
      pick.onclick=()=>page('fighters',feat.unit);
    }
  } else if (chapter==='banners') {
    const d=FO.banners.get(id), won=banner(id);
    $('fgScene').append(flag(id,130));
    $('fgScene').classList.toggle('fgDusk',!won);
    if (!won) {
      const n=book.bannerNeeds(profile,FO.banners.list.indexOf(d));
      notes.append(el('h3',null,'Not found yet'),el('p',null,'Meet '+n+' more '+(n===1?'fighter':'fighters')+' to unlock it.'));
    } else notes.append(el('h3',null,d.name),el('p',null,d.passive),el('b',null,'When raised'),el('p',null,FO.banners.says(d)));
  } else if (!met(id) && book.gift(id)) {
    // Nobody meets these. A feat brings them, and the guide says which.
    const feat=book.gift(id),all=kinOf(feat.unit);
    landscape(FO.units[id],true);
    notes.append(el('h3',null,feat.name),el('p',null,feat.desc));
    if (feat.tally) notes.append(count(feat));
    if (all>1) notes.append(el('p',null,'Unlocks all '+all+' of this family.'));
  } else if (!met(id)) {
    const d=FO.units[id];
    landscape(d,true);
    notes.append(el('h3',null,'Not met yet'),...ways(d).map(s=>el('p',null,s)));
  } else {
    const d=FO.units[id];
    landscape(d);
    notes.append(el('h3',null,d.name),el('p',null,sentence(d.rule||d.desc)));
    const stats=el('dl');
    for (const [key,n] of [['Health',d.hp],['Speed',d.speed],['Reach',d.attack.range||'Melee']]) {
      const pair=el('div');
      pair.append(el('dt',null,key),el('dd',null,String(typeof n==='number'?Math.round(n):n)));
      stats.append(pair);
    }
    notes.append(stats);
    if (!FO.march?.active && !FO.playing) {
      pick.hidden=false;
      pick.textContent='Use in the sandbox';
      pick.onclick=()=>{panel.close();FO.home?.sandbox();FO.ui.takeFighter(id);};
    }
  }
  $('fgDetail').scrollTop=0;
}
// Every family together: the fighter it starts from, then a row for each path.
const everyone=()=>[...new Set([...(FO.discoveryFields?.fighters?.()||[]),...book.read().known])].filter(id=>FO.units[id]&&!FO.units[id].hidden);
// Their portraits are painted as they come near the screen.
const painter=new IntersectionObserver(all=>{
  for (const {isIntersecting,target} of all) {
    if (!isIntersecting) continue;
    painter.unobserve(target);
    for (const b of target.querySelectorAll('button')) b.prepend(b.classList.contains('unmet')?shade(FO.units[b.dataset.id]):FO.tokenImg(FO.units[b.dataset.id],1));
  }
},{root:grid,rootMargin:'500px'});
function families() {
  painter.disconnect();
  const all=new Set(everyone()), kin=new Map();
  for (const d of FO.unitList) {
    if (!all.has(d.id)) continue;
    const base=d.tree?.base||d.id;
    if (!kin.has(base)) kin.set(base,[]);
    kin.get(base).push(d);
  }
  function tile(d) {
    const b=el('button'),known=met(d.id);
    b.dataset.id=d.id;
    b.classList.toggle('unmet',!known);
    b.setAttribute('aria-label',known?d.name:'Fighter not met yet');
    if (known) b.title=d.name;
    b.onclick=()=>{
      // On a phone the notes above grow and shrink. Hold the list still under the finger.
      const y=b.getBoundingClientRect().top;
      show(d.id);
      grid.scrollTop+=b.getBoundingClientRect().top-y;
    };
    return b;
  }
  function section(name,some,pack) {
    const part=el('div','fgPart'),title=el('h3',null,name),have=some.filter(d=>met(d.id)).length;
    title.append(el('span',null,have+'/'+some.length));
    title.style.setProperty('--got',have/some.length);
    part.append(title,pack);
    grid.append(part);
  }
  const alone=[];
  for (const {id,name} of FO.categories) {
    const here=[...kin].filter(([base])=>FO.units[base].category===id),clans=here.filter(([base])=>FO.units[base].tree);
    alone.push([name,here.filter(([base])=>!FO.units[base].tree).flatMap(([,ds])=>ds),!clans.length]);
    if (!clans.length) continue;
    const pack=el('div','fgClans');
    const paths=base=>FO.trees[base]?.branches||[];
    // Families of a size stand side by side.
    clans.sort(([a],[b])=>paths(b).length-paths(a).length);
    for (const [base,ds] of clans) {
      const card=el('div','fgKin'),tree=el('div','fgTree'),n=ds.filter(d=>met(d.id)).length,label=el('div','fgName');
      const named=met(base)?FO.units[base].name:'';
      card.setAttribute('role','group');card.setAttribute('aria-label',named||'A family you have not met');
      card.classList.toggle('whole',n===ds.length);
      label.append(el('span',null,named||'?'),el('i',null,n+'/'+ds.length));
      const rows=paths(base);
      tree.style.setProperty('--paths',rows.length||1);
      for (const d of ds) {
        const b=tile(d);
        b.classList.toggle('root',d.id===base);
        b.classList.toggle('first',d.tree.tier===1);
        b.style.gridArea=d.id===base?'1/1/span '+(rows.length||1):(rows.indexOf(d.tree.branch)+1)+'/'+(d.tree.tier+1);
        tree.append(b);
      }
      card.append(label,tree);
      pack.append(card);
      painter.observe(card);
    }
    section(name,clans.flatMap(([,ds])=>ds),pack);
  }
  // Then the ones with no family. A kind of their own, or an oddball.
  const odd=alone.flatMap(([,ds,own])=>own?[]:ds);
  for (const [name,ds] of [...alone.filter(a=>a[2]),['Oddballs',odd]]) {
    if (!ds.length) continue;
    const pack=el('div','fgSolo');
    for (const d of ds) {
      const b=tile(d);
      b.append(el('span',null,met(d.id)?d.name:'?'));
      pack.append(b);
    }
    section(name,ds,pack);
    painter.observe(pack);
  }
}
function fill(id,centre=false) {
  const q=search.value.trim().toLowerCase(), whole=chapter==='fighters' && !q;
  const list=chapter==='fighters' ? roster.filter(d=>d.name.toLowerCase().includes(q)) :
    chapter==='banners' ? FO.banners.list : book.feats;
  grid.replaceChildren();
  grid.classList.toggle('fgWhole',whole);
  if (whole) {
    $('fgDetail').hidden=false;
    families();
    // Open on the newest arrival. A new guide opens at its first page.
    const start=everyone().includes(id)?id:profile.newest||profile.fresh.at(-1);
    show(start||grid.querySelector('button:not(.unmet)').dataset.id);
    if (start) grid.querySelector('[aria-pressed=true]').closest('.fgKin,.fgSolo').scrollIntoView({block:centre?'center':'nearest'});
    else grid.scrollTop=0;
    return;
  }
  for (const d of list) {
    const b=el('button');
    b.dataset.id=d.id;
    if (chapter==='fighters') b.append(FO.tokenImg(d,1));
    else if (chapter==='banners') {
      const won=banner(d.id);
      b.append(flag(d.id,54));
      b.classList.toggle('unmet',!won);
      if (!won) b.setAttribute('aria-label','Banner not found yet');
    } else {
      const earned=profile.feats.includes(d.id);
      b.classList.toggle('earned',earned);
      b.append(earned?FO.tokenImg(FO.units[d.unit],1):shade(FO.units[d.unit]));
      if (earned) b.setAttribute('aria-label',d.name+' · Earned');
    }
    b.append(el('span',null,chapter==='banners' && !banner(d.id)?'?':d.name));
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
function page(which,id,centre) {
  chapter=which;
  panel.dataset.page=chapter;
  profile=book.read();
  roster=book.roster().map(id=>FO.units[id]);
  const counts={fighters:tally().join('/'),banners:book.banners(profile).length+'/'+FO.banners.list.length,feats:profile.feats.length+'/'+book.feats.length};
  for (const b of panel.querySelectorAll('nav button')) {
    b.setAttribute('aria-pressed',String(b.dataset.page===chapter));
    b.firstElementChild.textContent=counts[b.dataset.page];
    b.onclick=()=>page(b.dataset.page);
  }
  const left=book.nextBanner(profile);
  const dealt=FO.flags.bannerDeal?' Each game offers three of yours.':'';
  const hints={
    fighters:'Shadows are fighters you have not met yet.',
    banners:left?'Meet '+left+' more '+(left===1?'fighter':'fighters')+' to unlock a banner.'+dealt:'All banners discovered.'+dealt,
    feats:'Each feat unlocks its fighter.'
  };
  $('fgHint').textContent=hints[chapter];
  search.hidden=chapter!=='fighters'||roster.length<13;
  search.value='';
  fill(id,centre);
}
// How many you have met, and how many there are.
function tally() {
  const all=everyone();
  return [all.filter(id=>book.has(id)).length,all.length];
}
function rosterSetting() {
  $('fgAll').setAttribute('aria-checked',String(book.full()));
  $('fgStatus').classList.toggle('warn',!book.persistent);
  // The cheat lives in Settings, where there is one.
  for (const n of panel.querySelectorAll('footer>:not(span)')) n.hidden=!!FO.home && !!FO.featBook;
  panel.querySelector('footer').hidden=!!FO.home && !!FO.featBook && book.persistent;
  $('fgStatus').textContent=book.persistent?'Sandbox battles add nothing here.':'Storage unavailable. Discoveries last for this tab.';
}
function open(id) {
  if (!panel.open) panel.showModal();
  rosterSetting();
  page('fighters',id,true);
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
grid.addEventListener('keydown',e=>{
  const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key], here=e.target.closest('button');
  if (!step || !here) return;
  e.preventDefault();
  // The nearest one that way. A sideways miss counts double.
  const at=b=>{const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];}, [x,y]=at(here);
  let next,least=Infinity;
  for (const b of grid.querySelectorAll('button')) {
    const [bx,by]=at(b), dx=bx-x, dy=by-y, on=dx*step[0]+dy*step[1], off=Math.abs(dx*step[1])+Math.abs(dy*step[0]);
    if (on>4 && on+off*2<least) {least=on+off*2;next=b;}
  }
  if (next) {show(next.dataset.id);next.focus();}
});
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
  if(profile!==book.read() || roster.length!==book.roster().length)page(chapter,current);
});
FO.guide={open,tally};
})(window.FO);
