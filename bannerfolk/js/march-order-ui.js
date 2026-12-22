// The order palette is a planning tool. Tap any number of fighters, then
// return to normal selection. Only the order and the target UID are saved.
(function (FO) {
'use strict';
if (!FO.flags.marchOrders) return;
const $=id=>document.getElementById(id);
const teams=FO.flags.marchTeamwork, orders=FO.marchOrders;
const near=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)<=orders.guardRange;
const options = [
  ['advance','Advance','Move and attack normally','M5 5l7 7-7 7m8-14 7 7-7 7'],
  ['hold','Hold',teams?'Hold up to 8s. Braced melee halve the first hit and stun chargers.':'Stand up to 8s · Melee brace for half damage on first contact','M4 19V6h16v13M9 6v11m6-11v11M2 19h20'],
  ['reserve','Reserve','Wait 3s before joining','M6 3h12M6 21h12M7 3v4l10 10v4M17 3v4L7 17v4'],
  ['guard','Guard',teams?'Share half a hit every 2s. While close, the guard attacks half as often and the ally attacks or heals twice as often.':'Share half a nearby hit every 2s','M12 2l8 3v6c0 5-5 9-8 11-3-2-8-6-8-11V5zM12 7v9']
];
const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
const ink={hold:'#8de4ff',guard:'#92f7c4',reserve:'#ffcf81'};
const path=Object.fromEntries(options.map(([id,,,d])=>[id,new Path2D(d)]));
let menu,palette,hint,bar,button,reset,plan,save,source,active,guideText,candidate,mode='hold';
function init(root,onChange){
  save=onChange;
  hint=$('marchHint');
  bar=document.createElement('div');
  bar.id='moBar';
  hint.before(bar);
  bar.append(hint);
  bar.insertAdjacentHTML('beforeend','<button id="moToggle" aria-controls="moTools" aria-expanded="false" title="Set orders (O)">'+icon('M4 21V3m0 1h16l-4 5 4 5H4')+'<span>Orders</span></button>');
  button=$('moToggle');
  bar.insertAdjacentHTML('afterend',`<div id="moTools" hidden>
    <div id="moGuide" aria-live="polite"></div>
    <div id="moPalette" role="group" aria-label="Fighter orders">
      ${options.map(([key,label,help,d],i)=>'<button data-order="'+key+'" title="'+help+' ('+(i+1)+')">'+icon(d)+label+'</button>').join('')}
      <button id="moReset" title="Clear orders" aria-label="Clear orders">${icon('M4 5v6h6M5 10a8 8 0 1 1 1 8')}</button>
      <button id="moDone">Done</button>
    </div>
  </div>`);
  menu=$('moTools');palette=$('moPalette');reset=$('moReset');
  button.onclick=()=>open(true);
  $('moDone').onclick=()=>open(false);
  reset.onclick=()=>{
    for(const p of plan.crew){delete p.order;delete p.guard;}
    source=null;commit();
  };
  for(const b of palette.querySelectorAll('[data-order]'))b.onclick=()=>select(b.dataset.order);
  for(const box of [palette,button])box.addEventListener('keydown',e=>{
    if(e.key===' ' && e.target.matches('button:focus-visible'))e.stopPropagation();
  });
}
function select(id) { source=null;mode=id;sync(); }
function sync(note){
  const n=plan.crew.filter(p=>p.order).length;
  $('marchFight').disabled=!!source;
  button.querySelector('span').textContent=n?'Orders · '+n:'Orders';
  reset.disabled=!n;
  for(const b of palette.querySelectorAll('[data-order]'))b.setAttribute('aria-pressed',String(b.dataset.order===mode));
  const guide=source?'Choose who '+FO.units[source.id].name+' guards':mode==='guard'?'Guard → ally  ·  Share ½ a hit every 2s':
    mode==='hold'?'Select allies  ·  Hold up to 8s  ·  ½ first melee hit':
    'Select allies  ·  '+options.find(([id])=>id===mode)[2];
  let message=guide;
  if(teams && mode==='guard') {
    message=source ? 'Choose an ally · Nearby, they attack or heal twice as often' :
      'Choose a guard · Shares hits and attacks half as often';
  } else if(teams && mode==='hold') {
    message='Hold up to 8s · Melee fighters halve the first hit and stun chargers';
  }
  candidate=null;
  guideText=note||message;
  $('moGuide').textContent=guideText;
}
// Preview both sides of the trade in the existing hint. No extra labels
// across the formation. Tapping a pair also shows the partner's new rate.
function compare(hover) {
  const p=hover?.team===1 ? plan.crew[hover.tag-1] : null;
  if (p===candidate) return;
  candidate=p;
  const guide=$('moGuide');
  if (!p || p===source || (!source && !FO.units[p.id].speed)) {
    guide.textContent=guideText;
    return;
  }
  const {hp,power}=FO.marchCompany.stats(p), a=FO.marchCompany.attack(p);
  const hit=Math.round((a.dmg||0)*power);
  const job=source?'Protect ':'Guard with ';
  const speed=Math.round(a.cd*(source?50:200))/100;
  const kind=a.type==='heal'?' healing':' damage';
  guide.textContent=job+FO.units[p.id].name+' · '+hp+' HP · '+hit+kind+' every '+speed+'s when close';
}
function open(on){
  active=on;source=null;
  menu.hidden=!on;bar.hidden=on;
  button.setAttribute('aria-expanded',String(on));
  $('march').classList.toggle('mo-edit',on);
  sync();
}
function update(s,phase){
  plan=s;
  button.hidden=phase!=='ready';
  if(active || !button.hidden)open(false);
}
function commit(message){
  save();sync(message);FO.audio.play('place');
}
function assign(u){
  const p=u?.team===1 && plan.crew.find(p=>p.uid===u.tag);
  if(!p) { source=null;sync();return; }
  if(!source && !u.def.speed && (mode==='guard'||mode==='hold')) {
    sync(u.def.name+' is stationary');return;
  }
  if(mode==='guard'){
    if(!source){source=p;sync();return;}
    if(source===p){source=null;sync();return;}
    const guard=source;
    Object.assign(guard,{order:'guard',guard:p.uid});source=null;
    if(teams) {
      const pair=FO.units[guard.id].name+' guards '+FO.units[p.id].name;
      const a=FO.marchCompany.attack(p);
      const action=a.type==='heal'?'Heal':'Attack';
      const interval=Math.round(a.cd*100)/100+'s → '+Math.round(a.cd*50)/100+'s';
      const tip=p.guard===guard.uid ? 'Mutual guards cancel the speed boost' :
        p.order==='guard' ? 'Guards can pass the boost on' :
        plan.crew.some(q=>q!==guard && q.guard===p.uid) ? 'Extra guards don’t stack' :
        action+' when close  '+interval;
      commit(pair+'  ·  '+tip);
      return;
    }
  } else {
    delete p.guard;
    if(mode==='advance')delete p.order;
    else p.order=mode;
  }
  commit();
}
function key(k){
  if(k==='o'){open(!active);return true;}
  if(!active)return false;
  if(k===' '){if(!source)open(false);return true;}
  if(k==='escape'){if(source){source=null;sync();}else open(false);return true;}
  if(/^[1-4]$/.test(k)){select(options[+k-1][0]);return true;}
  return false;
}
// A formation remains legible at a glance. During combat the order symbols
// disappear on release, and the two timed orders count down around the icon.
function draw(p,v,phase,hover){
  const ready=phase==='ready';
  if(!ready && phase!=='fight' && phase!=='paused')return;
  const {cam,dpr}=v,w=FO.world;
  if (teams && active && mode==='guard')compare(hover);
  if (!active && !plan.crew.some(p=>p.order))return;
  const actors=w.units.filter(u=>u.alive && u.tag && u.team===1);
  const X=u=>Math.round((u.x-cam.x)*cam.z),Y=u=>Math.round((u.y-cam.y+u.def.r*.86)*cam.z);
  p.save();p.setTransform(dpr,0,0,dpr,0,0);
  // A solid link means the pair is close enough now. A dashed link
  // becomes active when the guard catches up. Hide lines during combat.
  const paired=new Set(), giving=new Set();
  if (ready) for(const u of actors){
    const m=plan.crew[u.tag-1];
    if(m?.order!=='guard')continue;
    const ward=actors.find(t=>t.tag===m.guard);
    if(!ward)continue;
    const linked=teams && near(u,ward) && !paired.has(ward);
    if(linked){paired.add(ward);giving.add(u);}
    p.beginPath();p.moveTo(X(u),Y(u));p.lineTo(X(ward),Y(ward));p.strokeStyle='#102430';p.lineWidth=3;p.stroke();
    p.strokeStyle=ink.guard;p.setLineDash(linked?[]:[4,3]);p.lineWidth=2;p.stroke();p.setLineDash([]);
    p.fillStyle=ink.guard;p.fillRect(X(ward)-3,Y(ward)-3,6,6);
  }
  for(const u of actors){
    const m=ready ? plan.crew[u.tag-1] : u.marchTactic;
    const x=X(u),y=Y(u),waiting=source?.uid===u.tag;
    if(active){
      p.beginPath();p.ellipse(x,y,Math.max(10,u.def.r*cam.z),Math.max(4,u.def.r*cam.z*.4),0,0,Math.PI*2);
      p.lineWidth=waiting||u===hover?3:1.5;
      p.strokeStyle=waiting?'#fff4a4':u===hover?'#fff9e5':'#89ddffb0';p.stroke();
    }
    if(teams && waiting){
      p.beginPath();p.arc(x,Math.round((u.y-cam.y)*cam.z),orders.guardRange*cam.z,0,Math.PI*2);
      p.strokeStyle=ink.guard;p.setLineDash([4,5]);p.lineWidth=1.5;p.stroke();p.setLineDash([]);
    }
    const badge=m && ink[m.order];
    if(teams && (ready ? paired.has(u) && !giving.has(u) :
        u.marchGuards && orders.pace(u)>1)){
      const cx=x+(badge?21:0);
      p.fillStyle='#10232b';p.fillRect(cx-11,y+2,23,16);
      p.fillStyle=ink.guard;p.font='800 12px system-ui';p.textAlign='center';
      p.textBaseline='middle';p.fillText('2×',cx,y+10);
    }
    if(!badge)continue;
    p.save();p.translate(x,y+10);
    p.fillStyle='#101b2bea';p.beginPath();p.arc(0,0,10,0,2*Math.PI);p.fill();
    p.lineWidth=1.6;p.strokeStyle=ink[m.order];
    const angle=m.until ? Math.max(0,1-w.time/m.until):1;
    p.beginPath();p.arc(0,0,10,-Math.PI/2,2*Math.PI*angle-Math.PI/2);p.stroke();
    p.scale(.62,.62);p.translate(-12,-12);p.lineWidth=2.5;p.lineJoin=p.lineCap='round';
    p.stroke(path[m.order]);p.restore();
  }
  p.restore();
}
FO.marchOrderUI={init,update,assign,draw,key,refresh:sync,get active(){return active;},get pending(){return !!source;}};
})(window.FO);
