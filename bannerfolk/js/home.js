// The front door. Bannerfolk opens here: carry on, start again, or go to the
// sandbox, the Field Guide or settings. The sandbox's field is the backdrop.
// ?home=off opens straight into the sandbox. ?march=1 and ?sandbox=1 skip it.
(function (FO) {
'use strict';
// Practice pages in lab/ replay one fight and have nowhere else to go.
if (!FO.flags.home || !FO.march || FO.commanderTrial) return;
const w=FO.world, v=FO.view, $=id=>document.getElementById(id);
const root=document.createElement('section');
root.id='home';
root.setAttribute('aria-label','Main menu');
root.hidden=true;
root.innerHTML=`
  <div class="hm-title" role="heading" aria-level="1" aria-label="Bannerfolk"><img src="css/windmill.svg" alt=""><img src="css/wordmark.svg" alt=""></div>
  <div class="hm-crew" aria-hidden="true"></div>
  <nav aria-label="Main menu">
    <button id="homeGo"><b>Continue</b><span></span></button>
    <button id="homeNew"><b>New game</b><span></span></button>
    <button id="homeSandbox"><b>Sandbox</b><span>Stage any battle</span></button>
    <button id="homeGuide" aria-haspopup="dialog"><b>Field Guide</b><span></span></button>
    <button id="homeSettings" aria-haspopup="dialog"><b>Settings</b><span></span></button>
  </nav>`;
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
  <button role="switch" id="setRoster"><span><b>All fighters in the sandbox</b><small>Off: only the ones you have met</small></span><i></i></button>
  <button role="switch" id="setHints"><span><b>Keyboard hints</b><small>Key letters beside the sandbox tools</small></span><i></i></button></div>`);

// Reloading, or coming back to a tab the phone has dropped, lands where you were.
function place(name) {
  if (location.protocol==='file:') return;
  const page=new URL(location.href);
  for (const k of ['march','sandbox']) page.searchParams.delete(k);
  if (name) page.searchParams.set(name,'1');
  history.replaceState(history.state,'',page);
}
let up=false, cam;
const cast=['wizard','archer','viking','knight','minotaur'];
function draw() {
  const game=FO.march.summary(), going=!!game.field;
  $('homeGo').hidden=!going;
  if (going) $('homeGo').lastElementChild.textContent='Field '+game.field+' · '+game.name;
  $('homeNew').classList.toggle('hm-main',!going);
  $('homeNew').lastElementChild.textContent=game.best?'Best '+game.best:'';
  const met=FO.guide && FO.discovery?.read().known.length;
  $('homeGuide').hidden=!FO.guide;
  if (met) $('homeGuide').lastElementChild.textContent=met+' fighters';
  // Your own company once you have one. The strongest stand in the middle.
  const crew=(going?game.crew:cast).map(id=>FO.units[id]).filter(Boolean);
  const best=crew.sort((a,b)=>b.cost-a.cost).slice(0,7), row=[];
  best.forEach((d,i)=>i%2?row.push(d):row.unshift(d));
  root.querySelector('.hm-crew').replaceChildren(...row.map(d=>FO.tokenImg(d,1)));
}
// Fill the screen with the field, whatever its shape.
function frame() {
  const z=Math.max(v.vw/FO.W,v.vh/FO.H)*1.04;
  Object.assign(v.cam,{z,x:(FO.W-v.vw/z)/2,y:(FO.H-v.vh/z)/2});
}
function open(focus=true) {
  if (up || FO.march.active) return;
  if (w.mode==='running') w.mode='paused';
  up=true;
  cam=focus && {...v.cam,vw:v.vw,vh:v.vh};      // at start-up the field has not been fitted yet
  v.hover=v.cursor=v.hoverUnit=null;
  document.body.classList.add('home-open');
  root.hidden=false;
  draw(); frame(); place();
  if (focus) root.querySelector('nav button:not([hidden])').focus({preventScroll:true});
}
function close(where) {
  if (!up) return;
  up=false;
  root.hidden=true;
  document.body.classList.remove('home-open');
  if (cam && cam.vw===v.vw && cam.vh===v.vh) Object.assign(v.cam,{x:cam.x,y:cam.y,z:cam.z});
  else FO.fitView();
  place(where);
  FO.syncUI();
}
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
$('setRoster').onclick=()=>{FO.discovery.setFull(!FO.discovery.full());sync();};
$('setHints').onclick=()=>{$('hintsBtn').click();sync();};

window.addEventListener('keydown',e=>{
  if (!up || document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key.toLowerCase()==='m') $('soundIco').click();
  else if (e.key==='ArrowDown' || e.key==='ArrowUp') {
    const list=[...root.querySelectorAll('nav button:not([hidden])')], i=list.indexOf(document.activeElement);
    list[i<0?0:(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();
    e.preventDefault();
  }
});
FO.home={open,place,frame,sandbox(){close('sandbox');},get active(){return up;}};
})(window.FO);
