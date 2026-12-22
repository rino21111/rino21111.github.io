// The front door. Bannerfolk opens here: carry on, start again, or go to the
// sandbox, the Field Guide or settings. js/home-scene.js paints the picture.
// ?home=off opens straight into the sandbox. ?march=1 and ?sandbox=1 skip it.
(function (FO) {
'use strict';
// Practice pages in lab/ replay one fight and have nowhere else to go.
if (!FO.flags.home || !FO.march || !FO.homeScene || FO.commanderTrial) return;
const w=FO.world, v=FO.view, scene=FO.homeScene, $=id=>document.getElementById(id);
const root=document.createElement('section');
root.id='home';
root.setAttribute('aria-label','Main menu');
root.hidden=true;
const item=(id,label,more='')=>`<button id="${id}"${more}>${scene.lettering(label)}<b>${label}</b><span></span></button>`;
root.innerHTML=`
  <h1>Bannerfolk</h1>
  <nav aria-label="Main menu">
    ${item('homeGo','Continue')}
    ${item('homeNew','New game')}
    ${item('homeSandbox','Sandbox')}
    ${item('homeGuide','Field Guide',' aria-haspopup="dialog"')}
    ${item('homeSettings','Settings',' aria-haspopup="dialog"')}
  </nav>`;
root.prepend(scene.canvas);
$('march').before(root);

function box(id,html) {
  const d=document.createElement('dialog');
  d.id=id; d.className='hm-box'; d.innerHTML=html;
  d.setAttribute('aria-labelledby',id+'Title');
  d.addEventListener('keydown',e=>e.stopPropagation());
  // A tap outside closes it.
  d.addEventListener('click',e=>{if (e.target===d) d.close();});
  document.body.append(d);
  return d;
}
const ask=box('homeAsk',`<div><strong id="homeAskTitle">Start a new game?</strong>
  <p></p>
  <div class="hm-pair"><button id="homeKeep" autofocus>Cancel</button><button id="homeReplace">New game</button></div></div>`);
const settings=box('homeSet',`<div><header><strong id="homeSetTitle">Settings</strong><button id="homeSetClose" aria-label="Close settings" autofocus>×</button></header>
  <button role="switch" id="setSound"><b>Sound</b><i></i></button>
  <label id="setLevelRow"><b>Volume</b><input type="range" id="setLevel" min="5" max="100" step="5"></label>
  <button role="switch" id="setBars"><span><b>Health bars</b><small>Over hurt fighters in the game</small></span><i></i></button>
  <button role="switch" id="setRoster"><span>${FO.featBook?'<b>Unlock everything</b><small>Cheat: every fighter in the sandbox</small>':'<b>All fighters in the sandbox</b><small>Off: only the ones you have met</small>'}</span><i></i></button>
  <button role="switch" id="setHints"><span><b>Keyboard hints</b><small>Key letters beside the sandbox tools</small></span><i></i></button></div>`);

// Reloading, or coming back to a tab the phone has dropped, lands where you were.
function place(name) {
  if (location.protocol==='file:') return;
  const page=new URL(location.href);
  for (const k of ['march','sandbox']) page.searchParams.delete(k);
  if (name) page.searchParams.set(name,'1');
  history.replaceState(history.state,'',page);
}
let up=false;
const clock=()=>performance.now()/1000;
const nav=root.querySelector('nav');
// Before there is a game: a mixed company, the first banner, a boss to dread.
const cast={scene:3,banner:'horn',boss:'dragon',crew:['knight','wizard','viking','archer','minotaur','frostwizard']};
function draw() {
  const game=FO.march.summary(), going=!!game.field, main=$(going?'homeGo':'homeNew');
  $('homeGo').hidden=!going;
  $('homeGo').querySelector('span').textContent=going?'Field '+game.field+' · '+game.name:'';
  $('homeNew').querySelector('span').textContent=game.best?'Best '+game.best:'';
  for (const b of nav.children) {b.classList.toggle('hm-main',b===main);b.removeAttribute('style');}
  $('homeGuide').hidden=!FO.guide;
  if (FO.guide) $('homeGuide').querySelector('span').textContent=FO.guide.tally().join(' of ')+' fighters';
  const show={...cast,...Object.fromEntries(Object.entries(game).filter(([k,x])=>x!=null && k in cast))};
  // The strongest of a long company come forward.
  show.crew=[...show.crew].map(id=>FO.units[id]).filter(Boolean).sort((a,b)=>going?b.cost-a.cost:0).map(d=>d.id);
  show.land=show.scene;
  show.main=main.querySelector('b').textContent.toUpperCase();
  show.sub=$(main.id).querySelector('span').textContent.toUpperCase();
  if (!going) show.sub='';
  show.best=game.best?'Best · Field '+game.best:'';
  // The first choice hangs on a banner in the picture. Its button lies over it.
  const vw=root.clientWidth, vh=root.clientHeight, size={vw,vh,nav:0,best:show.best};
  let {s}=scene.layout(size);
  const wide=Math.min(Math.floor(vw/s)-22,Math.max(152,scene.measure(show.sub)+22)), tall=show.sub?38:30;
  root.style.setProperty('--s',s+'px');
  Object.assign(main.style,{width:wide*s+'px',height:tall*s+'px'});
  size.nav=nav.offsetHeight;
  const {top}=scene.layout(size);
  nav.style.top=top+'px';
  const a=main.getBoundingClientRect(), b=root.getBoundingClientRect();
  scene.set(show,{x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height});
}
let shape='';
function frame(now) {
  const size=[root.clientWidth,root.clientHeight,window.devicePixelRatio].join();
  if (size!==shape) {
    if (shape) scene.arrived(now);      // a resize redraws the picture with everyone in place
    shape=size;draw();
  }
  scene.frame(now);
}
function open(focus=true) {
  if (up || FO.march.active) return;
  if (w.mode==='running') w.mode='paused';
  up=true;
  v.hover=v.cursor=v.hoverUnit=null;
  document.querySelector('.hm-fade')?.remove();
  document.body.classList.add('home-open');
  root.hidden=false;
  shape='';scene.begin(clock());frame(clock());place();
  if (focus) nav.querySelector('button.hm-main').focus({preventScroll:true});
}
function close(where) {
  if (!up) return;
  up=false;
  const veil=scene.fade();
  if (veil) {root.after(veil);setTimeout(()=>veil.remove(),600);}
  root.hidden=true;
  document.body.classList.remove('home-open');
  place(where);
  FO.fitView();
  FO.syncUI();
}
// The company answers a tap, and its banner stirs under the pointer.
root.addEventListener('pointerdown',e=>{
  if (e.target.closest('button')) return;
  const r=scene.canvas.getBoundingClientRect();
  scene.poke(e.clientX-r.left,e.clientY-r.top,clock());
});
for (const kind of ['pointerover','pointerout','focusin','focusout']) nav.addEventListener(kind,()=>
  requestAnimationFrame(()=>scene.hot(!!nav.querySelector('.hm-main:is(:hover,:focus-visible)'))));
function play(start) {
  // A battle left running in the sandbox goes back to how it was set up.
  FO.ui.toEdit();
  close();
  FO.march[start]();
  if (!FO.march.active) open();      // a script failed to load; its notice is up
}
$('homeGo').onclick=()=>play('enter');
$('homeNew').onclick=()=>{
  const game=FO.march.summary();
  if (!game.field) return play('begin');
  ask.querySelector('p').textContent='This replaces your game at field '+game.field+'. You keep your Field Guide and best score.';
  ask.showModal();
};
$('homeKeep').onclick=()=>ask.close();
$('homeReplace').onclick=()=>{ask.close();play('begin');};
$('homeSandbox').onclick=()=>close('sandbox');
$('homeGuide').onclick=()=>FO.guide.open();

function sync() {
  const on=(id,yes)=>$(id).setAttribute('aria-checked',String(!!yes));
  on('setSound',FO.audio.on);
  $('setLevel').disabled=!FO.audio.on;
  $('setLevel').value=Math.round(FO.audio.level*100);
  on('setBars',FO.fine.gameBars);
  $('setRoster').hidden=!FO.guide;
  if (FO.guide) on('setRoster',FO.discovery.full());
  $('setHints').hidden=!matchMedia('(hover:hover) and (pointer:fine)').matches;
  on('setHints',document.body.classList.contains('hints'));
}
$('homeSettings').onclick=()=>{sync();settings.showModal();};
$('homeSetClose').onclick=()=>settings.close();
$('setSound').onclick=()=>{$('soundIco').click();sync();};
$('setLevel').oninput=()=>FO.audio.setLevel($('setLevel').value/100);
$('setLevel').onchange=()=>FO.audio.play('raise');
$('setBars').onclick=()=>{FO.fine.setGameBars(!FO.fine.gameBars);sync();};
$('setRoster').onclick=()=>{FO.discovery.setFull(!FO.discovery.full());sync();};
$('setHints').onclick=()=>{$('hintsBtn').click();sync();};

window.addEventListener('keydown',e=>{
  if (!up || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key.toLowerCase()==='m') $('soundIco').click();
  else if (/^Arrow(Up|Down|Left|Right)$/.test(e.key)) {
    const list=[...nav.querySelectorAll('button:not([hidden])')], i=list.indexOf(document.activeElement);
    list[i<0?0:(i+(/Down|Right/.test(e.key)?1:-1)+list.length)%list.length].focus();
    e.preventDefault();
  }
});
FO.home={open,place,frame,sandbox(){close('sandbox');},get active(){return up;}};
})(window.FO);
