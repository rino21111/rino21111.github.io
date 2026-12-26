// The screens: who sets out, the draft, what came of the battle, what a boss leaves
// behind, who is given up for the banner, who evolves, the next chapter, and the
// end. All but the first and the last two stand on the battlefield (lab/draft/stage.js). The battle is the game's own.
(function (FO) {
'use strict';
const R=FO.draftRules, C=FO.chapterRules, P=FO.patches, S=FO.draftStage, Road=FO.journeyRoad, D=FO.draft;
const w=FO.world, v=FO.view, box=document.getElementById('draft'), KEY='bannerfolk.patches.3';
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
let game, picked, over, aim, cover, busy, view, stitching=null;
FO.fx.say=()=>{};
// The banner is not raised here, so there is no button for it and no hint.
Object.assign(FO.marchBanners,{update(){},use(){}});
const isHero=id=>!!id && !!game?.hero && id===game.hero.id, called=id=>isHero(id)?game.hero.name:name(id), lead=()=>game.hero.name;
const boss=()=>C.boss(game), nth=['','one','two','three','four','five','six'];
const chapter=()=>C.chapter(Math.min(C.LAST,game.n)), brings=(c,n=C.ahead(game))=>C.brings(c,n);

/* ---------- keeping a run ---------- */
let last=Date.now();
function save() { const now=Date.now(); if (game) game.time=(game.time||0)+Math.min(now-last,120000); last=now; try { localStorage.setItem(KEY,JSON.stringify(game)); } catch (_) { /* It still plays. */ } }
const minutes=()=>{ const n=Math.max(1,Math.round((game.time||0)/60000)); return n+(n===1?' minute':' minutes'); };
function load() {
  try {
    const g=JSON.parse(localStorage.getItem(KEY)), ok=l=>l.every(id=>R.table[id]);
    if (g.road.length===C.LAST && g.road.every(C.who) && (!g.hero || ok([g.hero.id,...g.band,...g.banner.map(x=>x.id)])) && (!g.match || ok([...g.match.mine,...g.match.foe,...g.match.pool]))) game=g;
    if (game?.match) game.match.captain=C.who(game.match.captain.name);
  } catch (_) { game=null; }
}
function start() { game={...C.begin(Math.floor(Math.random()*2**31)),since:{},sum:{}}; go(home,'home'); }
function go(screen,stage) {
  picked=over=aim=cover=null; view=screen; busy=false; stitching=null;
  if (stage) { game.stage=stage; save(); }
  box.hidden=false; box.className='';
  screen(true);
}
// The land of a battle stays until the next one is met.
function field(screen,stage) { S.open(C.land(Math.min(C.LAST,game.n))); box.replaceChildren(S.layer); go(screen,stage); }
const refresh=()=>view();
S.onsize=()=>{ if (!stitching) refresh(); };
addEventListener('resize',()=>{ if ([home,road,end].includes(view)) { clearTimeout(refresh.t); refresh.t=setTimeout(Road.fit,80); } });

/* ---------- patches ---------- */
// What somebody would leave, or has left: its name in its own colour.
const patch=f=>P.patches[f]||P.trophies[f], tint=f=>patch(f).color, tag=f=>`<b class="b-tag" style="--c:${tint(f)}">${patch(f).name}</b>`;
const num=n=>Math.round(n).toLocaleString('en');
// The patch itself, cut from cloth and sewn on.
const swatch=(x,cls='')=>`<i class="b-patch ${cls}" style="--c:${tint(x.family)}">${mug(x.id)}<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="4.500" y="4.500" width="51" height="51" rx="3" pathLength="100"/></svg>${stars(x.stars)}</i>`;
// What a boss left, cut round. All that is on the banner, one after another.
const medal=(n,cls='')=>`<i class="b-patch b-medal ${cls}" style="--c:${tint(n)}">${mug(patch(n).id,0)}</i>`;
const piece=(x,cls='')=>x.boss?medal(x.boss,cls):swatch(x,cls+(x.hero?' b-lead':'')), keyOf=x=>x.boss||x.family, whole=(l,won)=>[...l,...won.map(boss=>({boss}))];
// What can be done once in a battle: the hero's own call, the patches, and what the bosses left.
const calls=m=>whole(C.calls(m),m.won), best=id=>!!C.BEST&&id===game.best;
// Whose call was not used and is there twice in the next battle.
const twice=f=>game.kept?.[f]?'<u class="b-twice">×2</u>':'';
// The whole banner: its places, those that are taken, maybe one to come, and the
// bosses at the ends of the pole. tap: what a tap on a patch does.
function cloth(o={}) {
  const all=game.banner, room=Math.max(C.places(game),all.length), cols=room>4?3:2, b=el('div','b-banner'+(o.small?' small':'')+(cols>2?' wide':'')+(o.tap?' pick':''));
  b.append(FO.cloth.paint(cols));
  for (let i=0;i<room;i++) {
    const old=all[i], ghost=o.ghost&&(o.at!=null?i===o.at:i===all.length), x=ghost?{family:key(o.ghost),id:o.ghost,stars:C.starsOf(game,o.ghost)}:old;
    const s=el(old?'button':'span','b-place'+(ghost?' ghost':'')+(old?' full':''),x?swatch(x,ghost?'maybe':'')+(ghost?'':twice(old.family)):''), row=Math.floor(i/cols), in_=Math.min(cols,room-row*cols);
    s.style.setProperty('--x',(i%cols-(in_-1)/2).toFixed(2)); s.style.setProperty('--y',row); s.style.setProperty('--turn',[-2.5,2,1.5,-2,2.5,-1.5][i]+'deg'); s.dataset.i=i;
    if (old) { s.type='button'; s.setAttribute('aria-label',patch(old.family).name); s.onclick=()=>o.tap?o.tap(i):about_(old); }
    b.append(s);
  }
  game.won.forEach((n,i)=>{ const s=el('button','b-end e'+i,medal(n)+twice(n)); s.type='button'; s.setAttribute('aria-label',patch(n).name); s.onclick=()=>about_({boss:n}); b.append(s); });
  return b;
}
function about_(x) {
  const f=keyOf(x), n=game.sum[f]||0;
  over_page('j-page b-about',patch(f).name,`${piece(x,'large')}<h2 style="color:${tint(f)}">${patch(f).name}</h2><p>${x.boss?patch(f).say:P.say(f,x.stars)}</p>${n?`<p class="soft">So far: ${tell(f,n)}.</p>`:''}<p class="soft">${x.boss?'From '+text(the(x.boss)):`From the ${text(name(x.id))}, given up after battle ${x.n}`}.</p>`,'Close');
}
const verbs={healed:n=>`<b>${n}</b> health healed`,blocked:n=>`<b>${n}</b> damage blocked`,damage:n=>`<b>${n}</b> damage done`,held:n=>`Held for <b>${n}</b> seconds`};
const tell=(f,n)=>n>0.5?verbs[patch(f).kind](num(n)):'did nothing';

/* ---------- parts the screens share ---------- */
const acts=(...b)=>{ const a=el('div','d-acts'), q=button('d-back j-help','?',guide); q.setAttribute('aria-label','How to play'); a.append(q,...b); return a; };
const deck=(cards,per)=>{ const d=el('div','deck'); d.style.setProperty('--per',per); d.append(...cards); return d; };
const ask=html=>el('div','say ask',`<p>${html}</p>`);
function card(id,o={}) {
  const b=el(o.go?'button':'div',`card t${step(id)}${o.on?' on':''}${o.off?' off '+o.off:''}${o.eye?' eye':''}`), t=text(o.as||called(id));
  b.innerHTML=`<span class="c-art">${mug(id)}</span>${stars(step(id))}${o.mark||''}<strong${t.length>13?' class="long longer"':t.length>9?' class="long"':''}>${t}</strong>${o.under??(`<small class="vs b-vs" style="--c:${tint(key(id))}">${patch(key(id)).name}</small>`)}`;
  if (o.go) { b.type='button'; b.onclick=()=>{ FO.audio.unlock(); FO.audio.play('click'); o.go(); }; b.setAttribute('aria-label',called(id)); if (o.off) b.disabled=true; }
  return b;
}
function show(h,...rows) {
  box.querySelector('.d-head')?.remove(); box.querySelector('.d-foot')?.remove();
  const f=el('footer','d-foot'); f.append(...rows.filter(Boolean)); if (h) box.append(h); box.append(f);
  // Who comes next stays on one line, whatever they bring.
  const n=box.querySelector('.b-next'), size=n&&parseFloat(getComputedStyle(n).fontSize), over=n?n.scrollWidth/n.clientWidth:1;
  if (over>1) n.style.setProperty('font-size',Math.max(10.5,size/over-.1).toFixed(2)+'px','important');
  return f;
}
// Where the chapter stands: five battles and the boss.
const stretch=(c=view===give||view===evolve?C.ahead(game):chapter())=>game.road.slice((c-1)*C.PER,c*C.PER).map((r,i)=>({c:C.who(r),n:(c-1)*C.PER+i+1,x:game.log[(c-1)*C.PER+i]}));
function trail(tap) {
  const t=el('ol','j-trail');
  for (const {c,n,x} of stretch()) {
    const l=el('li',(c.boss?'boss':'draft')+(x?x.won?' won':' lost':n===game.log.length+1?' now':''));
    l.innerHTML=`<b>${x?x.won?'⚑':'✕':mug(c.id,0)}</b>`; l.title=c.name; t.append(l);
  }
  if (tap) { const b=button('b-trail','',ahead); b.setAttribute('aria-label','Who is coming'); b.append(t); return b; }
  return t;
}
// Who is still to come in this chapter and what they bring, and the bosses after it.
function ahead() {
  const c=C.ahead(game), row=({c:l,n,x})=>`<li class="${x?'been':n===game.log.length+1?'now':''}">${mug(l.id,0)}<span><b>${l.name}</b><small>${x?x.won?'You won.':'You lost.':`Brings ${brings(l)} and picks ${many[l.style]}.`}${l.boss&&!x?' '+l.does:''}</small></span>${!x&&(l.boss||n===game.log.length+1)?`<ol class="b-line-up">${C.groups(C.coming(game,n)).map(tile).join('')}</ol>`:''}</li>`;
  const later=[]; for (let k=c+1;k<=C.CHAPTERS;k++) { const b=C.boss(game,k); later.push(`<li class="far">${mug(b.id,0)}<span><b>${b.name}</b><small>Boss of chapter ${k}. ${b.does}</small></span></li>`); }
  over_page('j-page b-road','The road',`<h2>Chapter ${c} of ${C.CHAPTERS}</h2><ol>${stretch(c).map(row).join('')}${later.join('')}</ol>`,'Close');
}
function head(title,line,extra) {
  const h=el('header','d-head'); h.append(el('div','d-you',`<h1>${text(title)}</h1>`)); if (extra) h.append(extra); if (line) h.append(el('p','b-next',line)); return h;
}
// Whoever comes next, in a few words.
const coming=c=>{ const b=boss(), say=(w,c)=>`<span>${w}: <b>${c.name}</b>, ${brings(c)}</span>`; return c===b?say('Next, the boss',b):say('Next',c)+say('Boss',b); };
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
  const x=game.banner[0]||{family:'troll',id:'troll',stars:0}, each=l=>l.map((n,i)=>`${nth[n]} in chapter ${i+1}`).join(', ').replace(/, ([^,]*)$/,' and $1');
  over_page('j-page','How to play',`<h2>How to play</h2><ul>
    <li><h3>Your team</h3><p>Before every battle you and your rival take turns to pick fighters. Whoever you pick stays with you. After a battle one of your fighters gains a star, which adds ${Math.round(C.STEP*100)}% health and damage.</p></li>
    <li><h3>Your banner</h3>${swatch(x,'large')}<p>After a battle you can give up one fighter for good. They become a patch, and you can call them back once in every battle. Whoever did the most damage in the last battle gets one star more as a patch.</p><p>There is room for ${each(C.PLACES)}. After that a new patch covers an old one.</p></li>
    <li><h3>In a battle</h3><p>Tap a button, then the place. Time nearly stops while you choose. Every button works once in a battle. If you win without using it, it works twice in the next battle.</p><p>Tap the field and ${game.hero?text(lead()):'your hero'} goes there, stays, and only fights whoever comes close enough. Tap an enemy and ${game.hero?text(lead()):'your hero'} attacks. Tap ${game.hero?text(lead()):'your hero'} and they fight on their own again. If ${game.hero?text(lead())+' falls':'your hero falls'}, you have ${P.grace.lasts} seconds left for calls.</p></li>
    <li><h3>Chapters</h3><p>Five battles and a boss. A rival who beats you fights beside the boss, and if the boss beats you the run is over. Once in every chapter you can fight a lost battle again, and pick your new fighters for it again.</p></li></ul>`,'Close');
  if (game.hero) box.querySelector('.j-page').append(button('d-back b-new','Start a new run',()=>{ S.close(); start(); }));
}

/* ---------- who sets out ---------- */
const NEAR={ogre_stomper:1,medusa_gazer:1.7,hydra_great:.85,necro_king:2.1};
const put=p=>{ const old=box.querySelector('.j-panel'), same=old.offsetHeight; old.replaceWith(p); if (p.offsetHeight!==same) p.style.minHeight=same+'px'; };
const far=c=>({boss:c.id,near:NEAR[c.id]||1.2});
function leaveRoad(then) { const c=Road.fade(); D.frame=null; then(); if (c) { box.append(c); c.onanimationend=()=>c.remove(); } }
function home(first) {
  const all=C.heroes(game.seed), h=all[picked], p=el('div','j-panel'), b=boss();
  p.append(el('div','j-title','<h1>Choose a hero</h1>'),deck(all.map((x,i)=>card(x.id,{as:x.name,on:picked===i,under:`<small class="does">${name(x.id)}</small>`,go:()=>{ picked=i; home(); }})),3),
    h?el('div','say',`<p><b class="who">${text(name(h.id))}</b> ${does(h.id)}</p><p>Once in every battle: ${tag(key(h.id))} ${P.say(key(h.id),0)}</p>`):ask(`${big(nth[C.CHAPTERS])} chapters, with a boss at the end of each. Your hero fights in every battle.`));
  const ok=button('d-go',h?'Set out with '+h.name:'Choose a hero',()=>{ game.hero={...h}; FO.audio.play('raise'); leaveRoad(meet); });
  ok.disabled=!h; p.append(acts(ok));
  if (first) {
    Road.open(box,{land:C.land(1),crew:all.map(x=>x.id),...far(b)},p);
    const t=el('div','j-title sky'), plate=button('j-plate','',ahead);
    plate.innerHTML=`${mug(b.id,0)}<span><b>${b.name}</b><small>Boss of chapter 1</small></span>`; t.append(plate); box.append(t);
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
    `<div class="foe${m.turn==='foe'?' now':''}">${mug(c.id,0)}<span><b>${c.name}</b><small>Brings ${brings(c)}</small><small>Picks ${many[c.style]}</small></span></div>`;
  return h;
}
// Everything about a fighter: how they fight, and what they would leave.
function about(id,o={}) {
  const d=el('div','say b-say'), f=key(id), s=step(id);
  d.innerHTML=`<p><b class="who">${text(called(id))}</b> <span class="b-kind">${one[R.kind(id)]}</span> ${does(id)}</p>`+(o.theirs?'':`<p class="b-line"><i class="b-pin" style="--c:${tint(f)}"></i><span>${tag(f)} ${P.say(f,s)}</span></p>`);
  return d;
}
// In which order they come: who, how many, and after how long.
const faces=g=>`<i>${g.who.map(([id,n])=>(id==='?'?'<q>?</q>':mug(id,0))+(n>1?`<u>×${n}</u>`:'')).join('')}</i>`;
const tile=g=>`<li>${faces(g)}<small>${g.at?`After ${g.at} seconds`:'At the start'}${g.behind?', <b>from behind</b>':''}</small></li>`;
const order=m=>el('div','b-order',`<h3>How they come</h3><ol>${C.groups(m).map(tile).join('')}</ol>`);
function draft() {
  const m=game.match, id=over||picked, mine=m.turn==='mine'&&!busy, can=picked&&m.pool.includes(picked), c=m.captain.name;
  if (game.on!==m.n) { const o=Object.keys(R.kinds); game.on=m.n; game.order=m.pool.slice().sort((a,b)=>step(a)-step(b)||o.indexOf(R.kind(a))-o.indexOf(R.kind(b))||(a<b?-1:1)); }
  const ok=!m.turn?button('d-go','To battle',battle):button('d-go',!mine?c+' picks':can?'Pick '+name(picked):'Pick a fighter',()=>choose(picked));
  ok.disabled=!!m.turn&&!(mine&&can);
  const n=game.order.length, cards=deck(game.order.map(x=>card(x,{on:x===picked,eye:x===game.eye,off:m.pool.includes(x)?'':m.mine.includes(x)?'mine':'foe',go:look(x)})),S.tall()?n>6||n===4?4:3:n);
  const full=m.mine.length>=C.FULL&&!m.log.some(x=>x.side==='mine');
  show(versus(m),m.turn?cards:null,id?about(id,{theirs:m.foe.includes(id)}):!m.turn?order(m):!mine?ask(full?`Your team is full. ${c} is choosing.`:`${c} is choosing.`):game.n===1&&!m.log.some(x=>x.side==='mine')?ask('Tap a card to see how a fighter fights, and what they do when you call them back.'):order(m),acts(ok));
  const {full:size,list}=sides(m); S.link([]); stand(list);
  S.mark([...Array.from({length:m.mine.length+m.left.mine},(_,i)=>spot(place('mine',i,size),blue)),...Array.from({length:slots(m)},(_,i)=>spot(place('foe',i,slots(m)),m.last?violet:red))]);
  const wide=Math.max(...m.mine.map(id=>FO.units[id].r)), left=IN+(Math.ceil(size/3)-1)*FILE+Math.max(48,wide*1.5+18); S.look({x0:700-left,x1:700+reach(m)+(S.tall()?0:m.aides.length?110:74),y0:MID-RANK-62,y1:MID+RANK+38});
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
// Everyone who can be called back, on buttons under the field (hand.js).
function handUp() {
  D.first=game.n===2?'move':!game.calls||game.calls<4;
  D.whom=id=>[game.match.captain,...game.match.aides].find(c=>c.id===id)?.name||(isHero(id)?lead():name(id));
  FO.hand.up(calls(game.match).map(x=>{ const f=keyOf(x); return {f,html:piece(x),name:patch(f).name,words:x.boss?patch(f).say:P.say(f,x.stars),kept:game.match.kept?.[f]||0,more:game.match.kept?.[f]?'You kept a call, so it works twice in this battle.':''}; }),text(lead()),C.groups(game.match).map(g=>({at:g.at,behind:g.behind,html:faces(g)})));
}
async function battle() {
  const m=game.match; if (busy) return;
  busy=true; picked=over=null; FO.audio.unlock(); FO.audio.play('march');
  D.match=m; D.foes=C.foes(m); D.scene=C.land(m.n); D.name=m.captain.name; D.title='';
  const crew=R.crew(m.mine), left=m.crew.map((id,i)=>['crew'+i,id]), at=id=>{ const i=left.findIndex(x=>x[1]===id); return i<0?null:left.splice(i,1)[0][0]; };
  const lineup=D.foes.map(p=>({key:p.id===m.captain.id?'captain':m.aides.some(a=>a.id===p.id)?'aide'+m.aides.findIndex(a=>a.id===p.id):at(p.id)||key(p.id),id:p.id,x:p.x,y:p.y,team:0,far:p.far})).filter(p=>!p.far);
  stand([...crew.map(p=>({key:key(p.id),id:p.id,x:p.x,y:p.y,team:1})),...lineup]);
  S.mark([]); S.look({x0:500,x1:940,y0:250,y1:620}); box.classList.add('leaving'); await wait(1100);
  const first=crew.find(p=>isHero(p.id)), seed=(game.seed^Math.imul(m.n,0x2545f491))>>>0;
  const plan={seed,field:3,crew,draft:false,picking:false,locked:false,regroup:0,history:[],discovery:FO.discovery.snapshot(FO.discovery.read()),captain:first.uid,banner:'horn',leader:game.manual===false?null:first.uid};
  const from={...S.camera}; busy=false; view=null;
  S.close(); box.hidden=true; box.classList.remove('leaving'); D.wait=false;
  if (!FO.march.active) w.mode='edit';
  FO.march.play(plan); P.rest(); handUp();
  document.getElementById('march').classList.toggle('j-knows',m.n>1);
  const to={...v.cam}, t0=performance.now();
  (function glide(t) { const k=Math.min(1,(t-t0)/450), q=1-(1-k)**3; if (FO.march.phase==='fight') return; for (const c of ['x','y','z']) v.cam[c]=from[c]+(to[c]-from[c])*q; if (k<1) requestAnimationFrame(glide); })(t0);
}
FO.on('dusk',()=>document.getElementById('march').classList.remove('j-knows'));
function done(won,s) {
  const m=game.match; FO.hand.down(); game.manual=!!s.leader; game.used={...P.used}; game.left=C.unused(); game.calls=(game.calls||0)+Object.keys(P.used).length; game.won_=won; game.late=!won&&w.result?.kind==='stalemate'; game.did={...P.done}; game.seen=P.report();
  for (const f in P.done) game.sum[f]=(game.sum[f]||0)+P.done[f];
  // A battle that can be fought again is not settled yet.
  if (!won&&C.canAgain(game)) { game.open=true; game.stage='after'; save(); setTimeout(()=>field(after),1300); return; }
  settle(won); setTimeout(()=>game.stage==='end'?go(end):field(after),won?900:1300);
}
function settle(won) { const m=game.match; game.open=false; C.after(game,m,won,game.left,game.seen); game.stage=C.over(game,m,won)?'end':'after'; save(); }
D.won=(o,s)=>done(true,s); D.lost=(o,s)=>done(false,s);

/* ---------- what came of it ---------- */
// How much each patch did, next to each other, so they can be compared.
function tally(list,did) {
  const top=Math.max(1,...list.filter(x=>!x.boss).map(x=>did[x.family]||0));
  return `<ul class="b-tally${list.length>4?' many':''}">${list.map(x=>{ const f=keyOf(x), n=did[f]||0; return `<li style="--c:${tint(f)};--n:${patch(f).kind==='held'?0:Math.min(100,n/top*100).toFixed(0)}%">${piece(x)}<span><b>${patch(f).name}</b><small>${game.used&&!game.used[f]?'Not called':tell(f,n)}</small><i><u></u></i></span></li>`; }).join('')}</ul>`;
}
const pct=x=>`<b>${Math.max(x>0?1:0,Math.round(x*100))}%</b>`;
// Who a line is about: yours by name, theirs by name or as a crowd.
const whom=(id,m)=>{ const c=[m.captain,...m.aides].find(x=>x.id===id), n=m.crew.filter(x=>x===id).length; return c?c.name:n>1?'Their '+brings(m.captain,m.chapter).replace(/^\d+ /,''):'Their '+name(id); };
const life=(cls,who,x)=>`<div class="${cls}"><span>${who}</span><i><u style="width:${(x*100).toFixed(0)}%"></u></i>${pct(x)}</div>`;
// Who did most of the damage on either side, and how much of it was fire.
function news(m,s) {
  const l=[], row=(pic,words)=>l.push(`<li><i>${pic}</i><span>${words}</span></li>`);
  if (s.worst) row(mug(s.worst.id,0,'foe'),`<b>${text(whom(s.worst.id,m))}</b> did ${pct(s.worst.part*(1-(s.fire||0)))} of the damage to your team.`);
  // Only when it was a good part of what they have.
  const [id,n]=Object.entries(s.healed||{}).sort((a,b)=>b[1]-a[1])[0]||[];
  if (id&&n>s.whole*.25) row(mug(id,0,'foe'),`<b>${text(whom(id,m))}</b> healed <b>${Math.round(n).toLocaleString('en')}</b> health by themselves.`);
  if (s.fire>.12) row(mug('alch_firebrand'),`<b>Fire</b> did ${pct(s.fire)} of the damage to your team. It burns friends too.`);
  if (s.best) row(mug(s.best.id),`${isHero(s.best.id)?text(lead()):'Your '+text(name(s.best.id))} did ${pct(s.best.part)} of the damage to theirs.`);
  return el('ul','j-news',l.join(''));
}
function keeps() { const l=calls({hero:game.hero,banner:game.banner,won:game.won}).map(keyOf).filter(f=>game.kept?.[f]); return !l.length?'':l.length>3?'Every call you did not use works twice in the next battle.':`${and(l.map(tag))} ${l.length>1?'work':'works'} twice in the next battle.`; }
function after(first) {
  const m=game.match, won=game.won_, c=m.captain, s=game.seen||{mine:0,theirs:0};
  const h=head(won?'Victory':'Defeat','',trail(true)); h.classList.add('big',won?'won':'lost');
  const on=()=>{ if (game.open) settle(false); if (game.stage==='end') { S.close(); go(end); } else m.last?go(prize,'prize'):go(give,'give'); };
  const acts_=game.open?acts(button('d-go','Fight again',()=>{ C.again(game); game.open=false; meet(); })):acts(button('d-go','Continue',on));
  if (game.open) acts_.insertBefore(button('d-back',m.last?'End the run':'Go on',on),acts_.lastChild);
  const f=show(h,el('div','b-life',life('mine','Your team',s.mine)+life('foe',c.name,s.theirs)),news(m,s),el('div','b-did','<h3>What your calls did</h3>'+tally(calls(m),game.did)),
    ask(`${game.late?'Time ran out, which counts as a loss. ':''}${won?'':game.open?`Once in every chapter you can fight a lost battle again${m.log.some(x=>x.side==='mine')?', and pick your new fighters again':''}${m.last?'.':`. If you go on, ${text(c.name)} fights beside ${text(the(boss().name))}.`}`:`${text(c.name)} will fight beside ${text(the(boss().name))}.`} ${game.open?'':keeps()}`),acts_);
  f.classList.add('result','told');
  band(); S.look({x0:700-170,x1:700+170,y0:MID-120,y1:MID+80},first);
}

/* ---------- what a boss leaves ---------- */
async function prize(first) {
  const n=game.won.at(-1), c=tint(n), f=patch(n);
  show(head('Your banner','',trail(true)),el('div','b-give',`<h2 style="color:${c}">${f.name}</h2><p>${f.say}</p><p class="soft">${text(big(the(n)))} leaves this on your banner. You can use it once in every battle.</p>`),acts(button('d-go','Continue',()=>go(give,'give'))));
  const hung=cloth(); hang(hung); band(); under(first);
  if (first&&!calm.matches) { const m=hung.querySelector('.b-end:last-child'); m.classList.add('new'); FO.audio.play('raise'); await wait(650); if (view!==prize) return; FO.audio.play('thump'); hung.classList.add('beat'); for (const id of all()) { const u=S.unit(key(id)); if (u) { FO.fx.wave(u.x,u.y+u.def.r*.8,u.def.r*2.6,c,3,.45); FO.fx.glow(u.x,u.y,u.def.r*2.6,c,.6,.45); } } }
}

/* ---------- giving somebody up ---------- */
// Everyone with you, the hero in the middle of the front.
const DEEP=46, seat=(i,n)=>{ const rows=n>4?2:1, c=Math.ceil(n/rows), r=Math.floor(i/c), in_=Math.min(c,n-r*c); return {x:700+(i%c-(in_-1)/2)*72+(r%2?18:-18)*(rows-1)*(n%2?0:1),y:MID+(r-(rows-1)/2)*DEEP}; };
// Whoever joined for a battle that can be fought again is with you too.
const all=()=>game.open?game.match.mine:[game.hero.id,...game.band];
function band(o={}) {
  const list=all(), n=list.length;
  stand(list.map((id,i)=>({key:key(id),id,...seat(i,n),...(o.at?.[id]||{}),team:1,hop:true,look:'b-who'+(o.on===id?' on':''),words:stars(step(id)),say:called(id),...(o.go&&!isHero(id)?{go:o.go(id)}:{})})));
  S.mark([]); S.link([]);
}
const wideOf=n=>Math.max(150,36*Math.ceil(n/(n>4?2:1))+34), low=n=>(n>4?DEEP/2:0)+46;
// The banner hangs over the field, and the band stands under it.
function hang(node) { let h=box.querySelector('.b-hang'); if (!h) { h=el('div','b-hang'); box.append(h); } h.replaceChildren(...(node?[node]:[])); return h; }
const grows=(f,s)=>P.worth(f,3)!==P.worth(f,0)?`<div class="b-steps" aria-label="By stars">${[0,1,2,3,...(s>3?[4]:[])].map(n=>`<span class="${n===s?'on':''}">${n?stars(n):'<i class="d-star none">☆</i>'}<b>${P.worth(f,n)}${patch(f).unit}</b></span>`).join('')}</div>`:'';
function give(first) {
  if (stitching) return;
  const id=picked, f=id&&key(id), free=C.roomLeft(game), full=free<1, at=full?cover:null, old=at!=null&&game.banner[at], n=game.band.length, say=el('div','b-give');
  const choose=x=>()=>{ picked=picked===x?null:x; cover=null; give(); };
  if (id) say.innerHTML=`<p>${tag(f)} ${P.say(f,C.starsOf(game,id))}</p>${old?`<p>It covers ${tag(old.family)}, which is gone then. ${P.say(old.family,old.stars)}</p>`:full?'':grows(f,C.starsOf(game,id))}${full&&!old?'<p>Your banner is full. Tap the patch it should cover.</p>':''}<p class="soft${old?' b-long':''}">${record(id)}</p>`;
  else say.innerHTML=`<p>Give up one fighter for good, and you can call them back once in every battle. ${full?'Your banner is full, so their patch covers an old one.':free===1?'There is room for <b>one</b> more patch.':`There is room for <b>${free}</b> patches.`}</p>${game.best&&game.band.includes(game.best)?`<p>Your ${text(name(game.best))} did the most damage. As a patch they get one star more now.</p>`:''}`;
  const yes=button('d-go b-yes',!id?'Give up one':full&&!old?'Choose a patch':'Give up the '+name(id),()=>stitch(id,at)), no=button('d-back',id?'Back':'Keep everyone',()=>{ if (id) { if (cover!=null) cover=null; else picked=null; give(); } else { FO.audio.play('click'); go(evolve,'evolve'); } });
  yes.disabled=!id||full&&!old; const row=acts(yes); row.insertBefore(no,yes);
  show(head('Your banner',coming(next()),trail(true)),deck(game.band.map(x=>card(x,{on:x===id,mark:best(x)?'<i class="d-star b-plus">+★</i>':'',go:choose(x)})),S.tall()?n>4?4:Math.max(3,n):n),say,row); box.classList.add('giving'); box.classList.toggle('two',n>4&&S.tall());
  hang(cloth({ghost:full&&!old?null:id,at,tap:id&&full?i=>{ FO.audio.play('click'); cover=cover===i?null:i; give(); }:null}));
  band({on:id,go:x=>()=>{ FO.audio.unlock(); FO.audio.play('click'); choose(x)(); }});
  under(first);
}
// The band, with room above for the banner.
function under(first) { const n=all().length, x=wideOf(n); S.look({x0:700-x,x1:700+x,y0:MID-low(n)-hangs(x),y1:MID+low(n)},first); }
// How much of the field the banner covers, in the field's own measure.
const hangs=x=>{ const h=(box.querySelector('.b-banner')?.offsetHeight||0)+(game.won.length?15:6), {h:room}=S.room(), n=all().length; return h/Math.min(v.vw/(2*x),Math.max(60,room-h)/(2*low(n)),2.6); };
function record(id) {
  const n=game.n+1-(game.since[key(id)]||game.n), s=game.seen||{}, part=l=>`<b>${Math.round((l?.[id]||0)*100)}%</b>`, held=Math.round(s.held?.[id]||0);
  return `${best(id)?'Most damage of all, so one star more. ':`<span class="b-long">${n===1?'One battle':n+' battles'} with you. </span>`}Last battle: ${part(s.did)} of your damage, ${part(s.took)} of the hits taken${held>4?`, enemies held for <b>${held}</b> seconds`:''}.`;
}
// They walk up to the banner, come apart in threads, and are sewn on. Then
// everybody else gets their piece, one after another.
async function stitch(id,at) {
  if (stitching||!game.band.includes(id)) return;
  const f=key(id), s=C.starsOf(game,id), c=tint(f), fx=FO.fx, go_on=()=>{ stitching=null; go(evolve,'evolve'); }, place_=at??game.banner.length, mine=()=>stitching===f&&view===give;
  stitching=f; box.classList.add('sewing'); box.querySelectorAll('.d-foot button').forEach(b=>{ b.disabled=true; });
  FO.audio.unlock(); FO.audio.play('march');
  const high=MID-low(all().length)-14;
  band({on:id,at:{[id]:{x:700,y:high}}}); await wait(1000); if (!mine()) return;
  const u=S.unit(f), from=on(u), {x,y}=u, r=u.def.r;
  // From here on it is done, also for whoever loads the page again.
  C.giveUp(game,id,at); game.stage='evolve'; save();
  fx.pillar(x,y+r*.8,r*2.6,260,c,.8); fx.glow(x,y,r*3.4,'#fff2b8',.9,.6); fx.sparks(x,y,c,26,200,.06); FO.audio.play('raise');
  band(); const hung=cloth(); hang(hung); hung.classList.add('sewn');
  const place=hung.querySelector(`[data-i="${place_}"]`), b=place.getBoundingClientRect(), p=place.firstChild;
  if (!calm.matches) p.animate([{transform:`translate(${from.x-b.x-b.width/2}px,${from.y-b.y-b.height/2}px) scale(.5) rotate(-16deg)`,opacity:.2},{transform:'translate(0,-12px) scale(1.25) rotate(3deg)',opacity:1,offset:.7},{transform:'none'}],{duration:850*(D.pace??1),easing:'cubic-bezier(.3,.8,.4,1)'});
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
  const able=all().filter(id=>C.can(id,game).length), id=picked, ways=id?C.can(id,game):[], top=C.CAP[C.ahead(game)-1], say_=(f,a,b)=>`<p>${tag(f)} <span class="b-from">${P.worth(f,a)}</span> → <b>${P.worth(f,b)}${patch(f).unit}</b></p>`;
  hang(null);
  if (!able.length) return onward();
  let cards, say, ok, back;
  if (!id) {
    cards=deck(able.map(x=>card(x,{go:()=>{ picked=x; aim=null; evolve(); }})),S.tall()?able.length>6||able.length===4?4:3:able.length);
    say=ask(`One of them gains a star. Every star adds ${Math.round(C.STEP*100)}% health and damage, and their call gets stronger. ${top<3?`In chapter ${C.ahead(game)} fighters can have ${nth[top]} star${top>1?'s':''} at most.`:''}`); ok=button('d-go','Choose who evolves',()=>{}); ok.disabled=true;
  } else {
    cards=deck(ways.map(x=>card(x,{as:name(x),on:aim===x,under:`<small class="does">${text(does(x))}</small>`,go:()=>{ aim=x; evolve(); }})),S.tall()?ways.length>4?3:Math.min(3,Math.max(2,ways.length)):Math.max(3,ways.length));
    say=el('div','say ask',say_(key(id),step(id),step(id)+1));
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
function onward() { game.n++; game.match=null; FO.audio.play('march'); if (C.part(game.n)===1) go(road,'chapter'); else meet(); }

/* ---------- the next chapter ---------- */
// The road again, and what is different from here on.
function road(first) {
  const c=chapter(), b=boss(), p=el('div','j-panel b-chapter'), fresh=C.folk.filter(f=>P.patches[f].from===c), row=(pic,words)=>`<li><i>${pic}</i><span>${words}</span></li>`;
  p.append(el('div','j-title',`<h1>Chapter ${c}</h1>`),el('ul','j-news',
    row(stars(C.CAP[c-1]),`Fighters can have <b>${nth[C.CAP[c-1]]}</b> stars now.`)+
    row('<i class="b-spare"></i>',`Your banner has room for <b>${nth[C.PLACES[c-1]]}</b> patches.`)+
    row(mug(fresh[0]),`New fighters can join you: ${and(fresh.map(f=>name(f).toLowerCase()))}.`)),
    acts(button('d-go','Set out',()=>{ FO.audio.play('raise'); leaveRoad(meet); })));
  Road.open(box,{land:C.land(game.n),crew:all(),...far(b)},p);
  const t=el('div','j-title sky'), plate=button('j-plate','',ahead);
  plate.innerHTML=`${mug(b.id,0)}<span><b>${b.name}</b><small>Boss of chapter ${c}</small></span>`; t.append(plate); box.append(t);
  if (first) FO.audio.play('win');
}

/* ---------- the end ---------- */
function end(first) {
  const m=game.match, won=game.won_, b=m.captain, s=game.seen||{}, all_=calls(m), lines=[];
  // The boss may have fallen while those beside them were still standing.
  const fell=!won&&!game.late&&!!s.up&&!s.up.includes(b.id), up=fell?m.aides.filter(a=>s.up.includes(a.id)).map(a=>a.name):[];
  const p=el('div','j-panel end'+(!won&&all_.length>4?' long':'')), t=el('div','j-title',`<h1>${won?'You won':fell?'Defeat':b.name+' won'}</h1><p>${won?`You beat all ${nth[C.CHAPTERS]} bosses`:`You reached the boss of chapter ${m.chapter}`} in ${minutes()}.</p>`);
  t.prepend(trail());
  if (game.late) lines.push('Time ran out, which counts as a loss.');
  if (fell) lines.push(`${text(b.name)} fell, but ${up.length?and(up.map(text)):'some of their fighters'} did not.`);
  else if (m.aides.length) lines.push(`${and(m.aides.map(a=>text(a.name)))} fought beside ${text(the(b.name))}.`);
  p.append(cloth({small:true}),t); if (lines.length) p.append(ask(lines.join(' '))); p.append(news(m,s));
  p.append(all_.length?el('div','b-did','<h3>What your calls did in this battle</h3>'+tally(all_,game.did)):ask('Your banner had no patches.'),acts(button('d-go','Play again',()=>leaveRoad(start))));
  if (first) { Road.open(box,won?{land:C.land(1),crew:all(),boss:null}:{land:C.land(m.n),crew:[],...far(b)},p); FO.audio.play(won?'win':'lose'); }
}

load();
D.called=u=>u.team===1&&isHero(u.def.id)?lead():'';
D.health=u=>Math.round(R.health(u.def.id)*(isHero(u.def.id)?C.tough(u.def.id):1));
D.debug={get game(){return game;},set game(g){game=g;},go,field,meet,screens:{home,draft,after,prize,give,evolve,road,end}};
if (!game) start();
else if (game.stage==='home') go(home);
else if (game.stage==='chapter') go(road);
else if (game.stage==='end') go(end);
else field({draft,after,prize,give,evolve}[game.stage]);
})(window.FO);
