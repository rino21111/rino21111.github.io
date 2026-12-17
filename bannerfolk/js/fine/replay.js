// Keep a short silent loop of one memorable exchange as the player saw
// it. Store only the battlefield pixels, never the page or audio. The two
// fixed-size sets of canvases are reused and released on returning to edit.
(function(FO){
'use strict';
const fine=FO.fine;if(!fine)return;
const world=FO.world,{max,min,round,hypot}=Math;
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const W=448,H=252,lead=20,length=31;
let last,next,best,free=[],tail=[],chain,pending=null;
function reset(){
  tail=[];best=pending=null;last=-1;next=0;free=[];chain=new WeakMap()
}
FO.on('reset',reset);FO.on('start',reset);
function canvas(){
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;return cv
}
// Only rank a knockout if it is in the camera's view. Prefer a clear
// close shot, high-value fighters, and several falls in a single exchange.
FO.on('death',(unit,src,options)=>{
  if(!src?.def||src===unit||options?.quiet||!tail.length||world.mode!=='running')return;
  if(src.team===unit.team&&world.fightMode==='teams')return;
  const t=world.time,v=FO.view,c=v.cam;
  const x=(unit.x-c.x)*c.z/v.vw,y=(unit.y-c.y)*c.z/v.vh;
  const dist=hypot(x-.5,y-.5);
  if(x<.06||x>.94||y<.06||y>.94)return;
  const prior=chain.get(src);
  const n=prior&&t-prior.t<1?prior.n+1:1;
  chain.set(src,{t,n});
  const score=(50+min(205,unit.def.cost||0)+min(4,n-1)*62)*(1-dist)*min(1.4,.6+.35*c.z);
  if(score<=(pending?.score||0)||score<=(best?.score||0))return;
  pending={t,score,n,who:src.def,target:unit.def,team:src.team,other:unit.team}
});
function sample(v){
  if(world.mode!=='running'||!v.vw||!v.vh||FO.flags.moments===false)return;
  const t=world.time;
  if(t<next&&t>=last)return;
  last=t;next=t+.066;
  if(pending){
    if(best)free.push(...best.frames.filter(f=>!tail.includes(f)));
    best=pending;pending=null;best.frames=tail.slice()
  }
  const b=free.pop()||canvas(),g=b.getContext('2d');
  // Preserve the full composition, including the flanks on wide displays.
  const k=min(W/v.canvas.width,H/v.canvas.height);
  const w=round(v.canvas.width*k),h=round(v.canvas.height*k);
  g.fillStyle='#090e19';g.fillRect(0,0,W,H);
  g.drawImage(v.canvas,round((W-w)/2),round((H-h)/2),w,h);
  b.stamp=t;
  if(best&&best.frames.length<length)best.frames.push(b);
  tail.push(b);
  if(tail.length>lead){
    const oldest=tail.shift();
    if(!best?.frames.includes(oldest))free.push(oldest)
  }
}
function mount(box,token,fmt){
  box.classList.remove('hasReplay');
  if(!best||best.frames.length<6||!best.frames.some(f=>f.stamp>=best.t))return;
  const play=best,frames=best.frames;
  // The results don't need the rolling window. Drop unused surfaces.
  tail=[];free=[];
  const section=document.createElement('section');section.className='koReplay';
  const cv=canvas(),g=cv.getContext('2d'), toggle=document.createElement('button');
  const caption=document.createElement('div'),controls=document.createElement('div');
  const scrub=document.createElement('input'),clock=document.createElement('span');
  const label=document.createElement('b');
  label.textContent=play.n>1?play.who.name+'  ×'+play.n:play.who.name+'  ›  '+play.target.name;
  caption.append(token(play.who,play.team),label,token(play.target,play.other));
  controls.className='koControls';scrub.type='range';scrub.min='0';scrub.max=frames.length-1;
  scrub.setAttribute('aria-label','Replay frame');toggle.type='button';
  controls.append(toggle,scrub,clock);
  const title=document.createElement('h3');title.textContent='Battle replay';
  section.append(title,cv,controls,caption);box.append(section);box.classList.add('hasReplay');
  let idx=0,playing=false,nextFrame=0;
  function show(i){
    idx=i;g.drawImage(frames[i],0,0);scrub.value=i;
    clock.textContent=fmt(frames[i].stamp)+'.'+Math.floor((frames[i].stamp%1)*10)
  }
  function togglePlay(on){
    playing=on;toggle.textContent=playing?'Ⅱ':'▶';
    toggle.setAttribute('aria-label',playing?'Pause replay':'Play replay')
  }
  toggle.addEventListener('click',()=>togglePlay(!playing));
  scrub.addEventListener('input',()=>{togglePlay(false);show(+scrub.value)});
  function loop(now){
    if(!section.isConnected||best!==play||world.mode!=='over')return;
    if(playing&&now>=nextFrame){
      show((idx+1)%frames.length);
      nextFrame=now+(idx===frames.length-1?540:Math.min(175,Math.max(74,(frames[idx+1].stamp-frames[idx].stamp)*1340)))
    }
    requestAnimationFrame(loop)
  }
  show(0);togglePlay(!reduced?.matches);requestAnimationFrame(loop)
}
fine.replay={sample,mount};
})(window.FO);
