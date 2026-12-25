// The chapter's screens: who sets out, the draft, what came of the battle, who
// is given up for the banner, who evolves, and the end. All but the first and the
// last stand on the battlefield (lab/draft/stage.js). The battle is the game's own.
(function (FO) {
'use strict';
const R=FO.draftRules, C=FO.chapterRules, P=FO.patches, S=FO.draftStage, Road=FO.journeyRoad, D=FO.draft;
const w=FO.world, v=FO.view, box=document.getElementById('draft'), KEY='bannerfolk.patches.1';
const wait=ms=>new Promise(r=>setTimeout(r,ms*(D.pace??1))), calm=matchMedia('(prefers-reduced-motion: reduce)');
const el=(tag,cls,html)=>{ const n=document.createElement(tag); if (cls) n.className=cls; if (html!=null) n.innerHTML=html; return n; };
const text=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const button=(cls,words,go)=>{ const b=el('button',cls,text(words)); b.type='button'; b.onclick=go; return b; };
const name=id=>FO.units[id].name, does=id=>(FO.abilities[id]||'').replace(/\.$/,'')+'.';
const and=l=>l.length>2?l.slice(0,-1).join(', ')+' and '+l.at(-1):l.join(' and ');
const big=s=>s[0].toUpperCase()+s.slice(1), the=n=>n.replace(/^The /,'the ');
const one={foot:'Soldier',armour:'Armour',fast:'Runner',flyer:'Flyer',shooter:'Shooter',caster:'Caster',giant:'Giant'};
const many={foot:'soldiers',armour:'armour',fast:'runners',flyer:'flyers',shooter:'shooters',caster:'casters',giant:'giants'};
const key=R.family, step=R.step;
const face=(id,team)=>{ const i=FO.tokenImg(FO.units[id],team); i.draggable=false; return i; };
const mug=(id,team=1,cls='')=>{ const i=face(id,team); i.className=cls; return i.outerHTML; };
const stars=n=>n?`<i class="d-star">${'★'.repeat(n)}</i>`:'';
let game, picked, over, aim, busy, view, stitching=null, kills={}, tags={};
FO.fx.say=()=>{};
// The banner is not raised here, so there is no button for it and no hint.
Object.assign(FO.marchBanners,{update(){},use(){}});
const isHero=id=>!!id && !!game?.hero && id===game.hero.id, called=id=>isHero(id)?game.hero.name:name(id), lead=()=>game.hero.name;
const boss=()=>C.who(game.road.at(-1));

/* ---------- keeping a run ---------- */
let last=Date.now();
function save() { const now=Date.now(); if (game) game.time=(game.time||0)+Math.min(now-last,120000); last=now; try { localStorage.setItem(KEY,JSON.stringify(game)); } catch (_) { /* It still plays. */ } }
const minutes=()=>{ const n=Math.max(1,Math.round((game.time||0)/60000)); return n+(n===1?' minute':' minutes'); };
function load() {
  try {
    const g=JSON.parse(localStorage.getItem(KEY)), ok=l=>l.every(id=>R.table[id]);
    if (g.road.every(C.who) && (!g.hero || ok([g.hero.id,...g.band,...g.banner.map(x=>x.id)])) && (!g.match || ok([...g.match.mine,...g.match.foe,...g.match.pool]))) game=g;
    if (game?.match) game.match.captain=C.who(game.match.captain.name);
  } catch (_) { game=null; }
}
function start() { game={...C.begin(Math.floor(Math.random()*2**31)),kos:{},since:{},sum:{}}; go(home,'home'); }
function go(screen,stage) {
  picked=over=aim=null; view=screen; busy=false; stitching=null;
  if (stage) { game.stage=stage; save(); }
  box.hidden=false; box.className='';
  screen(true);
}
// The land of a battle stays until the next one is met.
function field(screen,stage) { S.open(C.land(Math.min(C.LAST,game.n))); box.replaceChildren(S.layer); go(screen,stage); }
const refresh=()=>view();
S.onsize=()=>{ if (!stitching) refresh(); };
addEventListener('resize',()=>{ if (view===home||view===end) { clearTimeout(refresh.t); refresh.t=setTimeout(Road.fit,80); } });

/* ---------- patches ---------- */
// What somebody would leave, or has left: its name in its own colour.
const patch=f=>P.patches[f], tint=f=>patch(f).color, tag=f=>`<b class="b-tag" style="--c:${tint(f)}">${patch(f).name}</b>`;
const num=n=>Math.round(n).toLocaleString('en');
// The patch itself, cut from cloth and sewn on.
const swatch=(x,cls='')=>`<i class="b-patch ${cls}" style="--c:${tint(x.family)}">${mug(x.id)}<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="4.500" y="4.500" width="51" height="51" rx="3" pathLength="100"/></svg>${stars(x.stars)}</i>`;
// The whole banner: four places, those that are taken, and maybe one to come.
function cloth(ghost,small) {
  const b=el('div','b-banner'+(small?' small':'')), art=FO.cloth.paint(), all=game.banner;
  b.append(art);
  for (let i=0;i<C.SLOTS;i++) {
    const x=all[i], next=!x&&i===all.length&&ghost, s=el(x?'button':'span','b-place p'+i+(x?' full':next?' ghost':''),x?swatch(x):next?swatch({family:key(ghost),id:ghost,stars:step(ghost)},'maybe'):'');
    if (x) { s.type='button'; s.setAttribute('aria-label',patch(x.family).name); s.onclick=()=>about_(x); }
    b.append(s);
  }
  return b;
}
function about_(x) {
  const n=game.sum[x.family]||0;
  over_page('j-page b-about',patch(x.family).name,`${swatch(x,'large')}<h2 style="color:${tint(x.family)}">${patch(x.family).name}</h2><p>${P.say(x.family,x.stars)}</p>${n?`<p class="soft">So far: ${tell(x.family,n)}.</p>`:''}<p class="soft">From the ${text(name(x.id))}, given up after battle ${x.n}.</p>`,'Close');
}
const verbs={healed:n=>`<b>${n}</b> health healed`,blocked:n=>`<b>${n}</b> damage blocked`,damage:n=>`<b>${n}</b> damage done`};
const tell=(f,n)=>n>0.5?verbs[patch(f).kind](num(n)):'did nothing';

/* ---------- parts the screens share ---------- */
const acts=(...b)=>{ const a=el('div','d-acts'), q=button('d-back j-help','?',guide); q.setAttribute('aria-label','How to play'); a.append(q,...b); return a; };
const deck=(cards,per)=>{ const d=el('div','deck'); d.style.setProperty('--per',per); d.append(...cards); return d; };
const ask=html=>el('div','say ask',`<p>${html}</p>`);
function card(id,o={}) {
  const b=el(o.go?'button':'div',`card t${step(id)}${o.on?' on':''}${o.off?' off '+o.off:''}${o.eye?' eye':''}`), t=text(o.as||called(id));
  b.innerHTML=`<span class="c-art">${mug(id)}</span>${stars(step(id))}<strong${t.length>13?' class="long longer"':t.length>9?' class="long"':''}>${t}</strong>${o.under??(isHero(id)?'':`<small class="vs b-vs" style="--c:${tint(key(id))}">${patch(key(id)).name}</small>`)}`;
  if (o.go) { b.type='button'; b.onclick=()=>{ FO.audio.unlock(); FO.audio.play('click'); o.go(); }; b.setAttribute('aria-label',called(id)); if (o.off) b.disabled=true; }
  return b;
}
function show(h,...rows) {
  box.querySelector('.d-head')?.remove(); box.querySelector('.d-foot')?.remove();
  const f=el('footer','d-foot'); f.append(...rows.filter(Boolean)); if (h) box.append(h); box.append(f); return f;
}
// Where the chapter stands: five battles and the boss.
function trail(tap) {
  const t=el('ol','j-trail');
  game.road.forEach((r,i)=>{
    const x=game.log[i], l=el('li',(i===C.LAST-1?'boss':'draft')+(x?x.won?' won':' lost':i===game.log.length?' now':'')), c=C.who(r);
    l.innerHTML=`<b>${x?x.won?'⚑':'✕':mug(c.id,0)}</b>`; l.title=c.name; t.append(l);
  });
  if (tap) { const b=button('b-trail','',ahead); b.setAttribute('aria-label','Who is coming'); b.append(t); return b; }
  return t;
}
// Who is still to come, and what they bring.
function ahead() {
  const rows=game.road.map((r,i)=>{ const c=C.who(r), x=game.log[i]; return `<li class="${x?'been':i===game.log.length?'now':''}">${mug(c.id,0)}<span><b>${c.name}</b><small>${x?x.won?'You won.':'You lost.':`Brings ${c.brings} and picks ${many[c.style]}.`}${c.boss&&!x?' '+c.does:''}</small></span></li>`; }).join('');
  over_page('j-page b-road','The road',`<h2>The road</h2><ol>${rows}</ol>`,'Close');
}
function head(title,line,extra) {
  const h=el('header','d-head'); h.append(el('div','d-you',`<h1>${text(title)}</h1>`)); if (extra) h.append(extra); if (line) h.append(el('p','b-next',line)); return h;
}
// Whoever comes next, in a few words.
const coming=c=>{ const b=boss(), say=(w,c)=>`<span>${w}: <b>${c.name}</b>, ${c.brings}</span>`; return c===b?say('Next, the boss',b):say('Next',c)+say('Boss',b); };
const next=()=>C.who(game.road[Math.min(C.LAST,game.log.length+1)-1]);
// Something over the whole screen, gone at a tap or Escape.
function over_page(cls,label,html,words) {
  const all=el('div','j-guide'), page=el('div',cls,html), was=document.activeElement;
  const shut=()=>{ all.remove(); removeEventListener('keydown',keys,true); was?.isConnected&&was.focus({preventScroll:true}); }, keys=e=>{ if (e.key==='Escape') { e.stopPropagation(); shut(); } };
  page.setAttribute('role','dialog'); page.setAttribute('aria-modal','true'); page.setAttribute('aria-label',label);
  const ok=button('d-go',words,shut); page.append(ok); all.append(page); all.onclick=e=>{ if (e.target===all) shut(); };
  addEventListener('keydown',keys,true); box.append(all); FO.audio.unlock(); FO.audio.play('click'); ok.focus({preventScroll:true});
}
function guide() {
  const x=game.banner[0]||{family:'troll',id:'troll',stars:0};
  over_page('j-page','How to play',`<h2>How to play</h2><ul>
    <li><h3>Your team</h3><p>Before every battle you and your rival take turns to pick fighters. Whoever you pick stays with you.</p></li>
    <li><h3>Your banner</h3>${swatch(x,'large')}<p>After a battle you can give up one fighter for good. They become a patch, and everyone still with you gets a piece of what that fighter did.</p><p>There is room for ${C.SLOTS} patches. With one star a patch is twice as strong, with two it is three times as strong.</p></li>
    <li><h3>Stars</h3><p>After every battle one fighter evolves and gains a star.</p></li>
    <li><h3>The boss</h3><p>If you lose a battle you go on, but that rival fights beside the boss. Beat ${text(the(boss().name))} to win.</p></li></ul>`,'Close');
  if (game.hero) box.querySelector('.j-page').append(button('d-back b-new','Start a new run',()=>{ S.close(); start(); }));
}

/* ---------- who sets out ---------- */
const NEAR={ogre_stomper:1,medusa_gazer:1.7,hydra_great:.85,necro_king:2.1};
const put=p=>{ const old=box.querySelector('.j-panel'), same=old.offsetHeight; old.replaceWith(p); if (p.offsetHeight!==same) p.style.minHeight=same+'px'; };
function leaveRoad(then) { const c=Road.fade(); D.frame=null; then(); if (c) { box.append(c); c.onanimationend=()=>c.remove(); } }
function home(first) {
  const all=C.heroes(game.seed), h=all[picked], p=el('div','j-panel'), b=boss();
  p.append(el('div','j-title','<h1>Choose a hero</h1>'),deck(all.map((x,i)=>card(x.id,{as:x.name,on:picked===i,under:`<small class="does">${name(x.id)}</small>`,go:()=>{ picked=i; home(); }})),3),
    h?el('div','say',`<p><b class="who">${text(name(h.id))}</b> ${does(h.id)}</p>`):ask('Your hero fights in every battle. You can’t give them up.'));
  const ok=button('d-go',h?'Set out with '+h.name:'Choose a hero',()=>{ game.hero={...h}; FO.audio.play('raise'); leaveRoad(meet); });
  ok.disabled=!h; p.append(acts(ok));
  if (first) {
    Road.open(box,{land:3,crew:all.map(x=>x.id),boss:b.id,near:NEAR[b.id]||1.2},p);
    const t=el('div','j-title sky'), plate=button('j-plate','',ahead);
    plate.innerHTML=`${mug(b.id,0)}<span><b>${b.name}</b><small>${C.LAST-1} battles away</small></span>`; t.append(plate); box.append(t);
  } else put(p);
}

/* ---------- the draft ---------- */
function meet() { game.match=C.meet(game); if (game.n===1) game.since={}; field(draft,'draft'); }
const MID=446, IN=44, FILE=58, RANK=54, blue='#2f86ff', red='#ff4a3a', violet='#8a4dff';
const spot=(p,c)=>({x:p.x,y:p.y+13,w:40,h:17,tint:c});
function place(side,i,size,wide=FILE,tall=RANK,from=IN,rows=3) {
  const col=Math.floor(i/rows), row=i%rows, n=Math.min(rows,size-col*rows), s=side==='mine'?-1:1;
  return {x:700+s*(from+col*wide+(row%2)*14),y:MID+(row-(n-1)/2)*tall};
}
// Theirs: whom they picked in front, whom they brought behind.
const slots=m=>m.foe.length+m.left.foe;
function theirs(m) {
  const small=FO.units[m.crew[0]].r<=12, rows=small?4:3, wide=small?38:52, tall=small?40:RANK, from=IN+FILE+6, n=m.crew.length;
  return m.crew.map((id,i)=>({key:'crew'+i,id,...place('foe',i,n,wide,tall,from,rows),team:0,words:'',look:'plain'}));
}
const reach=m=>{ const c=theirs(m); return Math.max(...c.map(p=>p.x-700))+34; };
const look=id=>()=>{ picked=picked===id?null:id; FO.audio.play('click'); refresh(); };
const hover=id=>on=>{ over=on?id:over===id?null:over; clearTimeout(hover.t); hover.t=setTimeout(refresh,on?0:60); };
function sides(m) {
  const full=Math.max(m.mine.length+m.left.mine,4), chosen=over||picked, fighter=(side,size)=>(id,i)=>({key:key(id),id,...place(side,i,size),team:side==='mine'?1:0,hop:side==='mine',look:'in '+side+(id===chosen?' on':''),words:stars(step(id)),go:look(id),over:hover(id),say:called(id),done:()=>FO.audio.play('thump')});
  const x=reach(m), cap=S.tall()?{x:700,y:-90}:{x:700+x+30,y:MID};
  return {full,list:[...m.mine.map(fighter('mine',full)),...m.foe.map(fighter('foe',slots(m))),...theirs(m),{key:'captain',id:m.captain.id,...cap,team:0,look:'d-boss',words:''},
    ...m.aides.map((a,i)=>({key:'aide'+i,id:a.id,...(S.tall()?{x:700+60*i,y:-90}:{x:700+x+66,y:MID+(i?-1:1)*52}),team:0,look:'plain',words:''}))]};
}
function versus(m) {
  const h=el('header','d-head versus'), c=m.captain, pips=(n,all)=>`<i class="pips">${Array.from({length:all},(_,i)=>`<u${i<n?' class="on"':''}></u>`).join('')}</i>`;
  h.innerHTML=`<div class="mine${m.turn==='mine'?' now':''}">${mug(game.hero.id)}<span><b>${text(lead())}</b><small>${m.left.mine?`Pick ${m.left.mine} more`:'Team of '+m.mine.length}</small>${pips(m.mine.length,C.FULL)}</span></div>`+
    `<div class="foe${m.turn==='foe'?' now':''}">${mug(c.id,0)}<span><b>${c.name}</b><small>Brings ${c.brings}</small><small>Picks ${many[c.style]}</small></span></div>`;
  return h;
}
// Everything about a fighter: how they fight, and what they would leave.
function about(id,o={}) {
  const d=el('div','say b-say'), f=key(id), s=step(id);
  d.innerHTML=`<p><b class="who">${text(called(id))}</b> <span class="b-kind">${one[R.kind(id)]}</span> ${does(id)}</p>`+(isHero(id)||o.theirs?'':`<p class="b-line"><i class="b-pin" style="--c:${tint(f)}"></i><span>${tag(f)} ${P.say(f,s)}</span></p>`);
  return d;
}
function draft() {
  const m=game.match, id=over||picked, mine=m.turn==='mine'&&!busy, can=picked&&m.pool.includes(picked), c=m.captain.name;
  if (game.on!==m.n) { const o=Object.keys(R.kinds); game.on=m.n; game.order=m.pool.slice().sort((a,b)=>step(a)-step(b)||o.indexOf(R.kind(a))-o.indexOf(R.kind(b))||(a<b?-1:1)); }
  const ok=!m.turn?button('d-go','To battle',battle):button('d-go',!mine?c+' picks':can?'Pick '+name(picked):'Pick a fighter',()=>choose(picked));
  ok.disabled=!!m.turn&&!(mine&&can);
  const n=game.order.length, cards=deck(game.order.map(x=>card(x,{on:x===picked,eye:x===game.eye,off:m.pool.includes(x)?'':m.mine.includes(x)?'mine':'foe',go:look(x)})),S.tall()?n>6||n===4?4:3:n);
  const full=m.mine.length>=C.FULL&&!m.log.some(x=>x.side==='mine');
  show(versus(m),m.turn?cards:null,id?about(id,{theirs:m.foe.includes(id)}):!m.turn?ask('Both teams are ready.'):!mine?ask(full?`Your team is full. ${c} is choosing.`:`${c} is choosing.`):ask(game.n===1&&!m.log.some(x=>x.side==='mine')?'Tap a card to see how a fighter fights, and the patch they would leave.':'Your turn to pick.'),acts(ok));
  const {full:size,list}=sides(m); S.link([]); stand(list);
  S.mark([...Array.from({length:m.mine.length+m.left.mine},(_,i)=>spot(place('mine',i,size),blue)),...Array.from({length:slots(m)},(_,i)=>spot(place('foe',i,slots(m)),m.last?violet:red))]);
  const left=IN+(Math.ceil(size/3)-1)*FILE+48; S.look({x0:700-left,x1:700+reach(m)+(S.tall()?0:m.aides.length?110:74),y0:MID-RANK-62,y1:MID+RANK+38});
  if (m.turn==='foe'&&!busy) foeTurn();
}
function stand(list) { S.stand(list); for (const p of list) if (p.team===1&&isHero(p.id)) S.unit(p.key).size=1.12; }
async function choose(id) {
  const m=game.match; if (busy||m.turn!=='mine'||!m.pool.includes(id)) return;
  C.take(m,id); game.since[key(id)]=m.n; FO.audio.unlock(); FO.audio.play('raise'); picked=over=null; save();
  busy=true; draft();
  if (m.turn==='foe') { await wait(750); await foeTurn(true); } else { busy=false; draft(); }
}
async function foeTurn(going) {
  const m=game.match; if (m.turn!=='foe'||busy&&!going) return;
  busy=true; draft();
  while (m===game.match&&view===draft&&m.turn==='foe') {
    const id=C.pick(m), others=R.shuffle(m.pool.filter(x=>x!==id),Math.random).slice(0,1);
    for (const x of [...others,id]) { game.eye=x; draft(); FO.audio.play('click'); await wait(x===id?420:260); }
    game.eye=null; C.take(m,id); if (picked===id) picked=null;
    FO.audio.play('whoosh'); save(); draft(); if (m.turn==='foe') await wait(600);
  }
  busy=false; if (view===draft) draft();
}

/* ---------- to the battle and back ---------- */
const hud=el('div','b-hud'); hud.hidden=true; document.body.append(hud);
let shown={}, lit={}, told={};
function hudUp() {
  shown={}; lit={}; told={}; hud.replaceChildren(...game.match.banner.map(x=>{ const s=el('span','',`${swatch(x)}<b></b>`); s.dataset.f=x.family; return s; })); hud.hidden=!game.match.banner.length;
}
// Every patch says when it works: it lights up and counts, and there is a spark
// of its colour where it happened. The first time in a battle it says its name.
FO.on('patch',(f,n,u)=>{
  const s=hud.querySelector(`[data-f="${f}"]`); if (!s) return;
  const now=w.time;
  if (!(shown[f]>now-.2&&shown[f]<=now)) { shown[f]=now; s.lastChild.textContent=num(P.done[f]); }
  if (!(lit[f]>now-.5&&lit[f]<=now)) {
    lit[f]=now; s.classList.remove('hot'); void s.offsetWidth; s.classList.add('hot');
    if (u) { FO.fx.dots(u.x,u.y-u.def.r*.6,tint(f),5,70,2.6); if (!told[f]) { told[f]=true; FO.fx.text(u.x,u.y-u.def.r*2.4,patch(f).name,tint(f),16); } }
  }
});
FO.on('patch-rise',(u,foe)=>{ const c=tint(foe?'necromancer':'valkyrie'), r=u.def.r; FO.fx.pillar(u.x,u.y+r*.8,r*2.2,200,c,.5); FO.fx.wave(u.x,u.y+r*.8,r*2.4,c,3,.4); });
async function battle() {
  const m=game.match; if (busy) return;
  busy=true; picked=over=null; FO.audio.unlock(); FO.audio.play('march');
  D.match=m; D.foes=C.foes(m); D.scene=C.land(m.n); D.name=m.captain.name; D.title='';
  const crew=R.crew(m.mine), left=m.crew.map((id,i)=>['crew'+i,id]), at=id=>{ const i=left.findIndex(x=>x[1]===id); return i<0?null:left.splice(i,1)[0][0]; };
  const lineup=D.foes.map(p=>({key:p.id===m.captain.id?'captain':m.aides.some(a=>a.id===p.id)?'aide'+m.aides.findIndex(a=>a.id===p.id):at(p.id)||key(p.id),id:p.id,x:p.x,y:p.y,team:0}));
  stand([...crew.map(p=>({key:key(p.id),id:p.id,x:p.x,y:p.y,team:1})),...lineup]);
  S.mark([]); S.look({x0:500,x1:940,y0:250,y1:620}); box.classList.add('leaving'); await wait(1100);
  const first=crew.find(p=>isHero(p.id)), seed=(game.seed^Math.imul(m.n,0x2545f491))>>>0;
  const plan={seed,field:3,crew,draft:false,picking:false,locked:false,regroup:0,history:[],discovery:FO.discovery.snapshot(FO.discovery.read()),captain:first.uid,banner:'horn',leader:game.manual===false?null:first.uid};
  const from={...S.camera}; kills={}; tags=Object.fromEntries(crew.map(p=>[p.uid,key(p.id)])); busy=false; view=null;
  S.close(); box.hidden=true; box.classList.remove('leaving'); D.wait=false;
  if (!FO.march.active) w.mode='edit';
  FO.march.play(plan); hudUp();
  document.getElementById('march').classList.toggle('j-knows',m.n>1);
  const to={...v.cam}, t0=performance.now();
  (function glide(t) { const k=Math.min(1,(t-t0)/450), q=1-(1-k)**3; if (FO.march.phase==='fight') return; for (const c of ['x','y','z']) v.cam[c]=from[c]+(to[c]-from[c])*q; if (k<1) requestAnimationFrame(glide); })(t0);
}
FO.on('dusk',()=>document.getElementById('march').classList.remove('j-knows'));
FO.on('death',(u,by)=>{ const f=!D.frame&&u.side!==1&&tags[by?.tag]; if (f) kills[f]=(kills[f]||0)+1; });
function done(won,s) {
  const m=game.match; hud.hidden=true; game.manual=!!s.leader; game.won=won; game.late=!won&&w.result?.kind==='stalemate'; game.did={...P.done}; game.last=kills;
  for (const f in kills) game.kos[f]=(game.kos[f]||0)+kills[f];
  for (const f in P.done) game.sum[f]=(game.sum[f]||0)+P.done[f];
  C.after(game,m,won); const stage=m.last?'end':'after'; game.stage=stage; save();
  setTimeout(()=>m.last?go(end):field(after),won?900:1300);
}
D.won=(o,s)=>done(true,s); D.lost=(o,s)=>done(false,s);

/* ---------- what came of it ---------- */
// How much each patch did, next to each other, so they can be compared.
function tally(list,did) {
  const top=Math.max(1,...list.map(x=>did[x.family]||0));
  return `<ul class="b-tally">${list.map(x=>{ const n=did[x.family]||0; return `<li style="--c:${tint(x.family)};--n:${(n/top*100).toFixed(0)}%">${swatch(x)}<span><b>${patch(x.family).name}</b><small>${tell(x.family,n)}</small><i><u></u></i></span></li>`; }).join('')}</ul>`;
}
const best=()=>game.match.mine.filter(id=>game.last?.[key(id)]).sort((a,b)=>game.last[key(b)]-game.last[key(a)])[0];
function after(first) {
  const m=game.match, won=game.won, c=m.captain, top=best(), row=(pic,words)=>`<li><i>${pic}</i><span>${words}</span></li>`, news=[];
  if (!won) news.push(row(mug(c.id,0,'foe'),`${game.late?'Time ran out, which counts as a loss. ':''}<b>${c.name}</b> will fight beside ${text(the(boss().name))}.`));
  if (top) news.push(row(mug(top),`${isHero(top)?text(lead()):'The '+text(name(top))} beat <b>${game.last[key(top)]}</b>, more than anyone else.`));
  const h=head(won?'Victory':'Defeat','',trail(true)); h.classList.add('big',won?'won':'lost');
  const f=show(h,el('ul','j-news',news.join('')),m.banner.length?el('div','b-did','<h3>What your banner did</h3>'+tally(m.banner,game.did)):null,acts(button('d-go','Continue',()=>go(C.roomLeft(game)&&game.band.length?give:evolve,C.roomLeft(game)&&game.band.length?'give':'evolve'))));
  f.classList.add('result','told');
  band(); S.look({x0:700-170,x1:700+170,y0:MID-120,y1:MID+80},first);
}

/* ---------- giving somebody up ---------- */
// Everyone with you, the hero in the middle of the front.
const DEEP=46, seat=(i,n)=>{ const rows=n>4?2:1, c=Math.ceil(n/rows), r=Math.floor(i/c), in_=Math.min(c,n-r*c); return {x:700+(i%c-(in_-1)/2)*72+(r%2?18:-18)*(rows-1)*(n%2?0:1),y:MID+(r-(rows-1)/2)*DEEP}; };
const all=()=>[game.hero.id,...game.band];
function band(o={}) {
  const list=all(), n=list.length;
  stand(list.map((id,i)=>({key:key(id),id,...seat(i,n),...(o.at?.[id]||{}),team:1,hop:true,look:'b-who'+(o.on===id?' on':''),words:stars(step(id)),say:called(id),...(o.go&&!isHero(id)?{go:o.go(id)}:{})})));
  S.mark([]); S.link([]);
}
const wideOf=n=>Math.max(150,36*Math.ceil(n/(n>4?2:1))+34), low=n=>(n>4?DEEP/2:0)+46;
// The banner hangs over the field, and the band stands under it.
function hang(node) { let h=box.querySelector('.b-hang'); if (!h) { h=el('div','b-hang'); box.append(h); } h.replaceChildren(...(node?[node]:[])); return h; }
const grows=(f,s)=>patch(f).whole||P.worth(f,3)!==P.worth(f,0)?`<div class="b-steps" aria-label="By stars">${[0,1,2,3].map(n=>`<span class="${n===s?'on':''}">${n?stars(n):'<i class="d-star none">☆</i>'}<b>${P.worth(f,n)}${patch(f).whole||f==='knight'?'':'%'}</b></span>`).join('')}</div>`:'';
function give(first) {
  if (stitching) return;
  const id=picked, f=id&&key(id), free=C.roomLeft(game), list=all(), say=el('div','b-give'), choose=x=>()=>{ picked=picked===x?null:x; give(); };
  if (id) say.innerHTML=`<p>${tag(f)} ${P.say(f,step(id))}</p>${grows(f,step(id))}<p class="soft">${record(id)}</p>`;
  else say.innerHTML=`<p>Give up one fighter for good, and everyone else gets a piece of what they did. ${free===1?'There is room for <b>one</b> more patch.':`There is room for <b>${free}</b> patches.`}</p>`;
  const yes=button('d-go b-yes',id?'Give up the '+name(id):'Give up one',()=>stitch(id)), no=button('d-back',id?'Back':'Keep everyone',()=>{ if (id) { picked=null; give(); } else { FO.audio.play('click'); go(evolve,'evolve'); } });
  yes.disabled=!id; const row=acts(yes); row.insertBefore(no,yes);
  const n=game.band.length;
  show(head('Your banner',coming(next()),trail(true)),deck(game.band.map(x=>card(x,{on:x===id,go:choose(x)})),S.tall()?n>4?4:Math.max(3,n):n),say,row); box.classList.add('giving');
  hang(cloth(id));
  band({on:id,go:x=>()=>{ FO.audio.unlock(); FO.audio.play('click'); choose(x)(); }});
  under(first);
}
// The band, with room above for the banner.
function under(first) { const n=all().length, x=wideOf(n); S.look({x0:700-x,x1:700+x,y0:MID-low(n)-hangs(x),y1:MID+low(n)},first); }
// How much of the field the banner covers, in the field's own measure.
const hangs=x=>{ const h=(box.querySelector('.b-banner')?.offsetHeight||0)+6, {h:room}=S.room(), n=all().length; return h/Math.min(v.vw/(2*x),Math.max(60,room-h)/(2*low(n)),2.6); };
function record(id) {
  const n=game.n+1-(game.since[key(id)]||game.n), k=game.kos[key(id)]||0;
  return `${n===1?'One battle':n+' battles'} with you, ${k||'no'} ${k===1?'enemy':'enemies'} beaten.`;
}
// They walk up to the banner, come apart in threads, and are sewn on. Then
// everybody else gets their piece, one after another.
async function stitch(id) {
  if (stitching||!game.band.includes(id)) return;
  const f=key(id), s=step(id), c=tint(f), fx=FO.fx, go_on=()=>{ stitching=null; go(evolve,'evolve'); }, mine=()=>stitching===f&&view===give;
  stitching=f; box.classList.add('sewing'); box.querySelectorAll('.d-foot button').forEach(b=>{ b.disabled=true; });
  FO.audio.unlock(); FO.audio.play('march');
  const high=MID-low(all().length)-14;
  band({on:id,at:{[id]:{x:700,y:high}}}); await wait(1000); if (!mine()) return;
  const u=S.unit(f), at=on(u), {x,y}=u, r=u.def.r;
  // From here on it is done, also for whoever loads the page again.
  C.giveUp(game,id); game.stage='evolve'; save();
  fx.pillar(x,y+r*.8,r*2.6,260,c,.8); fx.glow(x,y,r*3.4,'#fff2b8',.9,.6); fx.sparks(x,y,c,26,200,.06); FO.audio.play('raise');
  band(); const hung=cloth(); hang(hung); hung.classList.add('sewn');
  const place=hung.querySelector('.p'+(game.banner.length-1)), b=place.getBoundingClientRect(), p=place.firstChild;
  if (!calm.matches) p.animate([{transform:`translate(${at.x-b.x-b.width/2}px,${at.y-b.y-b.height/2}px) scale(.5) rotate(-16deg)`,opacity:.2},{transform:'translate(0,-12px) scale(1.25) rotate(3deg)',opacity:1,offset:.7},{transform:'none'}],{duration:850*(D.pace??1),easing:'cubic-bezier(.3,.8,.4,1)'});
  await wait(850); if (!mine()) return;
  place.classList.add('stitch'); FO.audio.play('thump'); await wait(750); if (!mine()) return;
  // The piece everyone gets.
  show(head('Your banner','',trail(true)),el('div','b-give',`<h2 style="color:${c}">${patch(f).name}</h2><p>${P.say(f,s)}</p>`),acts(button('d-go','Continue',go_on)));
  hung.classList.add('beat');
  for (const id of all()) { const u=S.unit(key(id)); if (!u||!mine()) return; const r=u.def.r; fx.wave(u.x,u.y+r*.8,r*2.6,c,3,.45); fx.glow(u.x,u.y,r*2.6,c,.6,.45); fx.sparks(u.x,u.y,c,9,130,.05); FO.audio.play('heal'); await wait(170); }
}
const on=u=>{ const c=S.camera; return {x:(u.x-c.x)*c.z,y:(u.y-c.y)*c.z}; };

/* ---------- evolving ---------- */
function evolve(first) {
  const able=all().filter(id=>C.can(id).length), id=picked, ways=id?C.can(id):[], say_=(f,a,b)=>`<p>${tag(f)} <span class="b-from">${P.worth(f,a)}</span> → <b>${P.worth(f,b)}${patch(f).whole||f==='knight'?'':'%'}</b></p>`;
  hang(null);
  if (!able.length) return onward();
  let cards, say, ok, back;
  if (!id) {
    cards=deck(able.map(x=>card(x,{go:()=>{ picked=x; aim=null; evolve(); }})),S.tall()?able.length>6||able.length===4?4:3:able.length);
    say=ask('One of them gains a star. They get stronger, and so does the patch they would leave.'); ok=button('d-go','Choose who evolves',()=>{}); ok.disabled=true;
  } else {
    cards=deck(ways.map(x=>card(x,{as:name(x),on:aim===x,under:`<small class="does">${text(does(x))}</small>`,go:()=>{ aim=x; evolve(); }})),S.tall()?ways.length>4?3:Math.min(3,Math.max(2,ways.length)):Math.max(3,ways.length));
    say=el('div','say ask',isHero(id)?`<p>${text(lead())} is your hero and leaves no patch.</p>`:say_(key(id),step(id),step(id)+1));
    ok=button('d-go',aim?'Become '+name(aim):'Choose a form',()=>grow(id,aim)); ok.disabled=!aim; back=button('d-back','Back',()=>{ picked=aim=null; FO.audio.play('click'); evolve(); });
  }
  const row=acts(ok); if (back) row.insertBefore(back,ok);
  if (busy) row.querySelectorAll('button').forEach(b=>{ b.disabled=true; });
  show(head(id?called(id):'Who evolves?',id?'What do they become?':coming(next()),trail(true)),busy?null:cards,busy?null:say,row);
  band({on:id}); const n=all().length, x=wideOf(n); S.look({x0:700-x,x1:700+x,y0:MID-100,y1:MID+low(n)+10},first);
}
async function grow(id,to) {
  if (busy) return; busy=true; C.evolve(game,id,to); FO.audio.play('win'); picked=aim=null; save();
  evolve(); await wait(1100); if (view===evolve) onward();
}
function onward() { game.n++; game.match=null; FO.audio.play('march'); meet(); }

/* ---------- the end ---------- */
function end(first) {
  const m=game.match, won=game.won, b=m.captain, p=el('div','j-panel end'), t=el('div','j-title',`<h1>${won?'You won':b.name+' won'}</h1><p>You played for ${minutes()}.</p>`);
  t.prepend(trail());
  const lines=[]; if (game.late) lines.push('Time ran out, which counts as a loss.'); if (game.lost.length) lines.push(`${and(game.lost)} fought beside ${text(the(b.name))}.`);
  p.append(cloth(null,true),t); if (lines.length) p.append(ask(lines.join(' ')));
  p.append(game.banner.length?el('div','b-did','<h3>What your banner did in this battle</h3>'+tally(game.banner,game.did)):ask('Your banner had no patches.'),acts(button('d-go','Play again',()=>leaveRoad(start))));
  if (first) { Road.open(box,won?{land:3,crew:all(),boss:null}:{land:C.land(C.LAST),crew:[],boss:b.id,near:NEAR[b.id]||1.2},p); FO.audio.play(won?'win':'lose'); }
}

load();
D.called=u=>u.team===1&&isHero(u.def.id)?lead():'';
D.health=u=>Math.round(R.health(u.def.id)*(isHero(u.def.id)?C.HERO:1));
D.debug={get game(){return game;},set game(g){game=g;},go,field,meet,screens:{home,draft,after,give,evolve,end}};
if (!game) start();
else if (game.stage==='home') go(home);
else if (game.stage==='end') go(end);
else field({draft,after,give,evolve}[game.stage]);
})(window.FO);
