// The rough journey's screens: who sets out, the road, arriving at a place, the
// draft there, what came of the battle, the camp, and the end. All but the road
// stand on the battlefield (lab/draft/stage.js). The battle is the game's own.
(function (FO) {
'use strict';
const R=FO.draftRules, J=FO.journeyRules, G=FO.signs, S=FO.draftStage, A=FO.journeyPlaces, Road=FO.journeyRoad, D=FO.draft;
const w=FO.world, v=FO.view, box=document.getElementById('draft'), KEY='bannerfolk.journey.5';
const wait=ms=>new Promise(r=>setTimeout(r,ms*(D.pace??1)));
const el=(tag,cls,html)=>{ const n=document.createElement(tag); if (cls) n.className=cls; if (html!=null) n.innerHTML=html; return n; };
const text=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const button=(cls,words,go)=>{ const b=el('button',cls,text(words)); b.type='button'; b.onclick=go; return b; };
const name=id=>FO.units[id].name, say=id=>(FO.abilities[id]||'').replace(/\.$/,'');
const and=l=>l.length>2?l.slice(0,-1).join(', ')+' and '+l.at(-1):l.join(' and ');
const icons={
  foot:'M12 1l3 3-7 7 2 2-1.500 1.500-2-2L3 16l-3-3 3.500-3.500-2-2L3 6l2 2z',
  armour:'M8 1 14 3v5c0 4-3 6-6 7-3-1-6-3-6-7V3z',
  fast:'M1 2h4l5 6-5 6H1l5-6zM8 2h3l5 6-5 6H8l5-6z',
  flyer:'M8 6c2-4 5-5 8-5-1 2-1 3-3 4 1 0 1 1 0 2-1 1-2 1-2 2-1 1-1 1-3 4-2-3-2-3-3-4 0-1-1-1-2-2-1-1-1-2 0-2C1 4 1 3 0 1c3 0 6 1 8 5z',
  shooter:'M8 0a8 8 0 1 0 .01 0zM8 2.500a5.500 5.500 0 1 1-.01 0zM8 5a3 3 0 1 0 .01 0z',
  caster:'M8 0 10 6 16 8 10 10 8 16 6 10 0 8 6 6z',
  giant:'M8 0 16 15H0zM8 5 5.500 10 8 9l2.500 1z',
};
const icon=k=>`<svg class="k-${k}" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="${icons[k]}"/></svg>`;
const hue={foot:'#f0b27a',armour:'#a9c3dd',fast:'#ffd95e',flyer:'#8ff0dc',shooter:'#a5e07a',caster:'#d3a8ff',giant:'#ff9d8a'};
const kinds={foot:'soldiers',armour:'armour',fast:'runners',flyer:'flyers',shooter:'shooters',caster:'casters',giant:'giants'};
const one={foot:'Soldier',armour:'Armour',fast:'Runner',flyer:'Flyer',shooter:'Shooter',caster:'Caster',giant:'Giant'};
// The five signs.
const glyphs={
  fire:'M9 0c1 4 5 5 5 10a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 2 2 3 3 1-2 2-4 2-7z',
  cold:'M7 0h2v4.200l2-2 1.400 1.400L9.200 7H16v2H9.200l3.200 3.400-1.400 1.400-2-2V16H7v-4.200l-2 2-1.400-1.400L6.800 9H0V7h6.800L3.600 3.600 5 2.200l2 2z',
  blood:'M8 0c3 4 5.500 7 5.500 10a5.500 5.500 0 0 1-11 0C2.500 7 5 4 8 0z',
  held:'M15 1C7 1 2 4 2 10c0 1 .2 2 .7 2.800L1 15l1.400 1 1.700-2.200C10 16 15 11 15 1zM12 4C9 6 6 8.500 4.500 11.500 4.500 7.500 8 5 12 4z',
  curse:'M8 0a7 7 0 0 0-7 7c0 3 1.500 4.500 3 5.500V16h8v-3.500c1.500-1 3-2.500 3-5.500a7 7 0 0 0-7-7zM5.200 6a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600zM10.800 6a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600z',
};
const glyph=s=>`<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="${glyphs[s]}"/></svg>`;
const word=s=>G.signs[s].word, banner=()=>FO.banners.get(G.signs[game.sign].banner);
const big=s=>s[0].toUpperCase()+s.slice(1);
// Kinds and signs look the same wherever they are named: their picture, their
// word, their colour.
const kw=k=>`<b class="w k-${k}">${icon(k)}${kinds[k]}</b>`, sw=s=>`<b class="w s-${s}">${glyph(s)}${big(word(s))}</b>`;
const gem=(s,n=1,cls='')=>`<i class="gem s-${s} ${cls}">${glyph(s)}${n>1?'<b>2</b>':''}</i>`;
const times=n=>['no','one','two','three','four','five','six','seven','eight'][n]||n;
// What a boss does, and what it has gained since you last won.
const powers={
  Medusa:['M8 3C4 3 1 6 0 8c1 2 4 5 8 5s7-3 8-5c-1-2-4-5-8-5zM8 5a3 3 0 1 1-.01 0z','Turns one of yours to stone every few seconds.'],
  'The Ogre':['M6 0h4v6h4L8 12 2 6h4zM0 13h16v3H0z','Stomps, and everyone near him falls over.'],
  'The Hydra':['M6.500 16V10L1 6V0h3v4.500l4 3 4-3V0h3v6L9.500 10v6z','Grows two heads for each one it loses.'],
  'The Dragon':[glyphs.fire,'Flies, burns the ground and dives onto crowds.'],
  Vale:[glyphs.curse,'Raises the dead to fight for him.'],
};
const tricks={rise:['M8 0l6 7h-4v5H6V7H2zM1 14h14v2H1z','Gets up once after falling.'],rage:['M9 0 2 9h5l-1 7 8-10H9z','Hits harder the longer it lasts.'],hunt:['M8 0a8 8 0 1 0 .01 0zM8 2.500a5.500 5.500 0 1 1-.01 0zM7 4h2v3h3v2H9v3H7V9H4V7h3z','Goes for your hero.'],barbs:['M8 0l2 5 6-1-4 4 4 4-6-1-2 5-2-5-6 1 4-4-4-4 6 1z','Hurts whoever hits it up close.']};
const draw=(d,cls='')=>`<svg class="${cls}" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
const ahead_=()=>game.stage==='camp'||game.stage==='prize'?1:0, bossOf=(c=J.chapter(Math.min(J.LAST,game.n+ahead_())))=>game.bosses[c-1];
const the=n=>n.replace(/^The /,'the '), whose=b=>J.who(b.name).id;
// A ring with a line through it: this does nothing, or next to nothing.
const never=(pic,cls='')=>`<i class="j-never ${cls}">${pic}</i>`;
const mug=(id,team=1,cls='')=>{ const i=face(id,team); i.className=cls; return i.outerHTML; };
// A boss in brief: who they are and what is no use against them. The rest is a tap away.
const immune=b=>`Immune to ${and(b.signs.map(sw))}`, resists=b=>`Resists ${and(b.kinds.map(k=>kw(k)))}`;
function plate(b,far) {
  const p=button('j-plate'+(far?' far':''),'',()=>meetBoss(b)), n=J.CHAPTERS-game.bosses.length+game.bosses.indexOf(b)+1;
  p.innerHTML=far?`${mug(whose(b),0)}<span>Chapter ${n}: <b>${b.name}</b></span>`:`${mug(whose(b),0)}<span><b>${b.name}</b><small>${immune(b)}</small><small>${resists(b)}</small></span>`; return p;
}
// Who waits at the end of a chapter, once when it begins and whenever they are tapped.
function meetBoss(b) {
  const row=(pic,words)=>`<li>${pic}<span>${words}</span></li>`, n=J.CHAPTERS-game.bosses.length+game.bosses.indexOf(b)+1;
  over_page('j-meet',b.name,`<div class="j-loom">${mug(whose(b),0)}</div><p>The boss of chapter ${n}</p><h2>${b.name}</h2><ul>`+
    [powers[b.name],...b.tricks.map(x=>tricks[x])].map(([d,t])=>row(`<i class="j-power">${draw(d)}</i>`,t)).join('')+
    row(never(glyph(b.signs[0]),'s-'+b.signs[0]),`Immune to ${and(b.signs.map(sw))}.`)+
    row(never(icon(b.kinds[0]),'k-'+b.kinds[0]),`Your ${and(b.kinds.map(k=>kw(k)))} barely hurt it.`)+'</ul>');
}
// What will be worth little against the boss.
const useless=s=>bossOf().signs.includes(s), dull=id=>bossOf().kinds.includes(R.kind(id));
// The share of an enemy's health that a burst takes, in hundredths.
const power=s=>G.START+(game.grown[s]||0);

/* ---------- a fighter's card ---------- */
// The same everywhere: at a draft, in camp, and for a form to grow into. The
// colour of its frame is how many stars they have. What is lit does something
// here and now: a sign somebody else in the band has too, or a kind that the
// other side has. o: go, on, band, foes, off (taken by), as (another name).
function card(id,o={}) {
  const b=el(o.go?'button':'div',`card t${R.step(id)}${o.on?' on':''}${o.off?' off '+o.off:''}${o.eye?' eye':''}${o.in_?' in':''}`), prey=R.prey(id), hot=!!o.foes?.some(x=>R.beats(id,x)), title=text(o.as||called(id));
  const own=all_.filter(s=>known(id).includes(s)).map(s=>gem(s,often(id,s),gate()&&useless(s)?'no':o.band&&mates(id,s,o.band).length?'lit':'')).join('');
  const line=gate()&&dull(id)?'<small class="vs bad">Resisted</small>':prey.length>1?`<small class="vs${hot?' hot':''}">2× ${prey.map(k=>icon(k)).join('')}</small>`:`<small class="vs k-${prey[0]}${hot?' hot':''}">2× ${kinds[prey[0]]}</small>`;
  b.innerHTML=`<span class="c-art">${mug(id)}</span><span class="c-gems">${own}</span>${shine(id)}<strong${title.length>13?' class="long longer"':title.length>9?' class="long"':''}>${title}</strong>${o.under??line}`;
  if (o.go) { b.type='button'; b.onclick=()=>{ FO.audio.unlock(); o.go(); }; b.setAttribute('aria-label',`${called(id)}, ${one[R.kind(id)]}, ${gate()&&dull(id)?'resisted':'double damage to '+beaten(id)}${known(id).length?', '+[...new Set(known(id))].map(word).join(', '):''}`); if (o.off) b.disabled=true; }
  return b;
}
// The same card for a thing: a sign, a kind to beat, a prize.
function thing(pic,title,line,o={}) {
  const b=el('button','card thing'+(o.on?' on':'')); b.type='button';
  b.innerHTML=`<span class="c-art">${pic}</span><strong>${title}</strong><small>${line}</small>`; b.onclick=()=>{ FO.audio.unlock(); FO.audio.play('click'); o.go(); }; return b;
}
const deck=(cards,per)=>{ const d=el('div','deck'); d.style.setProperty('--per',per); d.append(...cards); return d; };
// How many in a band have each sign. One is waiting for a second. `then` is the band
// as it would be, to show what a choice changes.
function bar(band,then=band) {
  const d=el('div','bar');
  for (const s of all_) {
    const n=carry(band,s), m=carry(then,s); if (!m) continue;
    const live=m>1&&!(gate()&&useless(s)), b=el('button',`pill s-${s}${live?' lit':''}${m>n?' more':''}${gate()&&useless(s)?' no':''}`,`${glyph(s)}${big(word(s))} <b>${m}</b>`);
    b.type='button'; b.onclick=()=>about_(s); d.append(b);
  }
  return d;
}
const carry=(band,s)=>band.filter(id=>known(id).includes(s)).length;
// What a sign does, for whoever taps it.
function about_(s) {
  over_page('j-page',word(s),`<h2>${big(word(s))}</h2>${combo(s,game.hero?.id||'knight').outerHTML}<p>When two of your ${sw(s)} fighters hit the same enemy, it bursts and loses <b>${power(s)}%</b> of its health.</p><p>One ${sw(s)} fighter alone does nothing. The sign that bursts most grows stronger after every battle.</p>${useless(s)?`<p class="bad">${bossOf().name} is immune to ${sw(s)}.</p>`:''}`,'Close');
}
// What somebody has learned. In camp, a form not taken yet has one thing more.
let maybe={};
const known=id=>maybe[id]||G.has(id), often=(id,s)=>Math.min(2,known(id).filter(x=>x===s).length), all_=Object.keys(G.signs);
// Who else in a band has that sign.
const mates=(id,s,band)=>band.filter(x=>key(x)!==key(id) && known(x).includes(s));
// The next battle is a boss's. Whoever it resists is strong against nobody there.
const gate=()=>!!game.match && game.match.n+ahead_()<=J.LAST && J.type(game.match.n+ahead_())==='boss';
// Who does double damage to whom in the battle at hand.
const strong=(a,b)=>R.beats(a,b)&&!(gate()&&dull(a)&&!game.match.foe.includes(a));
const key=R.family, beaten=id=>and(R.prey(id).map(k=>kinds[k]));
// A star for every step along a path. Phones write three as 3★.
const shine=id=>R.step(id)?`<i class="d-star">${'★'.repeat(R.step(id))}</i>`:'';
const stars=id=>S.tall()&&R.step(id)>1?`<i class="d-star">${R.step(id)}★</i>`:shine(id);
const face=(id,team)=>{ const i=FO.tokenImg(FO.units[id],team); i.draggable=false; return i; };
let game, picked, over, aim, busy, kept, heroTo, view, falls=[], scenery=null, beat=0;
// Nobody says anything in a fight.
FO.fx.say=()=>{};
const isHero=id=>!!id && !!game?.hero && key(id)===game.hero.family;
// The hero goes by their own name.
const called=id=>isHero(id)?game.hero.name:name(id);
const lead=()=>game.hero.name;

/* ---------- the journey, a few names and numbers ---------- */
function save() { clock(); try { localStorage.setItem(KEY,JSON.stringify(game)); } catch (_) { /* It still plays. */ } }
// How long this run has been played, without the time it was left alone.
let last=Date.now();
function clock() { const now=Date.now(); if (game) game.time=(game.time||0)+Math.min(now-last,120000); last=now; }
const minutes=()=>{ const n=Math.max(1,Math.round((game.time||0)/60000)); return n+(n===1?' minute':' minutes'); };
function load() {
  try {
    const g=JSON.parse(localStorage.getItem(KEY)), all=l=>l.every(id=>R.table[id]);
    if (g.stage==='home') { if (g.bosses?.length===J.CHAPTERS && (!g.sign || G.signs[g.sign])) game=g; return; }
    if (all([g.hero.id,...g.band,...g.raised.map(x=>x.id),...g.friends.map(x=>x.id)]) && (!g.match || all([...g.match.mine,...g.match.foe,...g.match.pool]))) game=g;
  } catch (_) { /* A new journey, then. */ }
  if (game) { R.hero=game.hero; if (game.match) J.open(Object.assign(game.match,{hero:game.hero})); }
}
const here=()=>({land:J.landAt(game.match.n),...J.place(game.match.place)});
// How often a run was won. The last boss has one trick more each time.
const wins=n=>{ try { if (n!=null) localStorage.setItem(KEY+'.wins',n); return +localStorage.getItem(KEY+'.wins')||0; } catch (_) { return n||0; } };
function start() { J.open(null); game=J.begin(Math.floor(Math.random()*2**31),wins()); go(home,'home'); }
// Every screen starts from a clear box.
function go(screen,stage) {
  picked=over=aim=null; maybe={}; view=screen; busy=false;
  if (stage) { game.stage=stage; save(); }
  box.hidden=false; box.className=''; clearTimeout(beat);
  screen(true);
}
function field(screen,stage) {
  const p=here(); scenery={id:p.id,y:262};
  S.open(p.land); box.replaceChildren(S.layer);
  go(screen,stage);
}
const refresh=()=>view();
S.onsize=refresh;
addEventListener('resize',()=>{ if ([home,road,end].includes(view)) { clearTimeout(refresh.t); refresh.t=setTimeout(Road.fit,80); } });

/* ---------- on the ground: the place, and a ring under the hero ---------- */
const under=FO.fine.shadows;
FO.fine.shadows=function (c,...rest) {
  if (scenery) { c.save(); A.paint(c,scenery.id,700,scenery.y,2,w.time); c.restore(); }
  const h=game?.hero;
  if (h && scenery) for (const u of w.units) if (u.team===1 && u.alive!==false && key2(u.def.id)===h.family) {
    // One arc for every kind the hero has learned to beat, in its colour.
    const n=h.learned.length, rx=u.def.r*1.25+4, ry=rx*.42, y=u.y+u.def.r*.8;
    c.save(); c.lineWidth=2.5; c.globalAlpha=.9; c.strokeStyle='#ffd873'; c.beginPath(); c.ellipse(u.x,y,rx,ry,0,0,Math.PI*2); c.stroke();
    c.globalAlpha=.16; c.fillStyle='#ffd873'; c.fill();
    c.globalAlpha=.95; c.lineWidth=3;
    h.learned.forEach((k,i)=>{ const a=w.time*.5+i*Math.PI*2/n; c.strokeStyle=hue[k]; c.beginPath(); c.ellipse(u.x,y,rx+5,ry+2.5,0,a,a+Math.PI*2/n-.25); c.stroke(); });
    c.restore();
  }
  if (!D.frame) for (const u of w.units) if (u.signs && u.alive) {
    const l=Object.keys(u.signs).filter(s=>G.bears(u,s) && w.units.some(o=>o.alive && o.side!==u.side && o.knows?.some(x=>x[0]===s))), y=u.y-u.def.r*2.500-(u.z||0)-11;
    l.forEach((s,i)=>{ const x=u.x+(i-(l.length-1)/2)*13; c.save(); c.translate(x,y); c.fillStyle=G.signs[s].color; c.strokeStyle='#0a1220'; c.lineWidth=1.5; c.beginPath(); c.arc(0,0,7,0,7); c.fill(); c.stroke(); c.scale(.62,.62); c.translate(-8,-8); c.fillStyle='#0a1220'; c.fill(paths[s],'evenodd'); c.restore(); });
  }
  return under.call(this,c,...rest);
};
const paths=Object.fromEntries(Object.entries(glyphs).map(([s,d])=>[s,new Path2D(d)]));
const key2=id=>R.table[id]?key(id):null;
// Everyone to their place, the hero a little larger than the others.
function stand(list) {
  S.stand(list);
  for (const p of list) if (p.team===1 && isHero(p.id)) S.unit(p.key).size=game.hero.size;
}

// Every burst is counted, because the next of that sign will be stronger.
const score=el('div','j-score'); score.hidden=true; document.body.append(score);
const count=()=>{ const t=G.tally.mine; score.innerHTML=Object.keys(G.signs).filter(s=>t[s]||game.grown[s]).map(s=>`<span class="s-${s}${t[s]?'':' old'}">${glyph(s)}${power(s)+(t[s]?.n||0)}%</span>`).join(''); };
FO.on('sign',(u,s,by,n)=>{
  const r=u.def.r, c=G.signs[s].color;
  FO.fx.wave(u.x,u.y,r*1.500+Math.min(44,n),c,3,.35); FO.fx.sparks(u.x,u.y,c,5+Math.min(14,n>>1),120+Math.min(160,n*2),.05);
  if (by.side!==1) return;
  FO.fx.text(u.x,u.y-r*2.200-10,n+'%',c,13+Math.min(11,n*.15)); count();
});

/* ---------- parts the field's screens use ---------- */
// The top of the screen: a title, and to the right whoever is next.
function head(title,line,extra) {
  const h=el('header','d-head'); h.append(el('div','d-you',`<h1>${text(title)}</h1>${line?`<p>${line}</p>`:''}`));
  if (extra) h.append(extra);
  return h;
}
// Two sides, how far along they are, and whose turn it is.
function versus(m) {
  const h=el('header','d-head versus'), l=m.captain, side=(cls,pic,title,line,n,now)=>`<div class="${cls}${now?' now':''}">${pic}<span><b>${title}</b><small>${line}</small><i class="pips">${Array.from({length:m.size},(_,i)=>`<u${i<n?' class="on"':''}></u>`).join('')}</i></span></div>`;
  h.innerHTML=side('mine',mug(game.hero.id),text(lead()),text(here().name),m.mine.length,m.turn==='mine')+
    side('foe',l?mug(l.id,0):'',l?l.name:'Enemies',l?m.last?resists(bossOf()):`Picks ${kw(l.style)}`:'Small battle',m.foe.length,m.turn==='foe');
  return h;
}
const list_=l=>l.length>3?`${text(called(l[0]))}, ${text(called(l[1]))} and ${l.length-2} more`:and(l.map(x=>text(called(x))));
// What is worth saying about whoever is being looked at. The card says the rest.
function about(id) {
  const m=game.match, d=el('div','say'), theirs=m.foe.includes(id), k=R.kind(id), others=game.stage!=='draft'?[]:theirs?m.mine:m.foe, last=gate();
  const good=others.filter(x=>strong(id,x)), bad=others.filter(x=>strong(x,id));
  d.innerHTML=`<p><b class="who">${text(called(id))}</b> <b class="w k-${k}">${icon(k)}${one[k]}</b> ${text(say(id))}.</p>`+
    (good.length||bad.length?`<p>${good.length?`<em class="up">▲&nbsp;Strong against ${list_(good)}.</em> `:''}${bad.length?`<em class="down">▼&nbsp;Weak&nbsp;to ${list_(bad)}.</em>`:''}</p>`:'')+
    (last&&!theirs&&dull(id)?`<p class="bad">${bossOf().name} resists ${kinds[k]}.</p>`:'');
  return d;
}
const prompt_=html=>el('div','say ask',`<p>${html}</p>`);
const fresh=()=>game.n===1&&game.wins<1;
// The desk below the picture: everything there is to choose, one row at a time.
function show(h,...rows) {
  box.querySelector('.d-head')?.remove(); box.querySelector('.d-foot')?.remove();
  const f=el('footer','d-foot'); f.append(...rows.filter(Boolean)); if (h) box.append(h); box.append(f); return f;
}

/* ---------- where everyone stands ---------- */
// Two sides face each other, in files of three, the first ones in front.
const files=m=>Math.ceil(m.size/3), MID=446, IN=44, FILE=58, RANK=54;
const depth=m=>IN+(files(m)-1)*FILE+46;
function place(side,i,size) {
  const col=Math.floor(i/3), row=i%3, n=Math.min(3,size-col*3), s=side==='mine'?-1:1;
  return {x:700+s*(IN+col*FILE+(row%2)*16),y:MID+(row-(n-1)/2)*RANK};
}
const tint={mine:'#2f86ff',foe:'#ff4a3a',vale:'#8a4dff',camp:'#ffb04a'};
const spot=(side,p)=>({x:p.x,y:p.y+13,w:40,h:17,tint:tint[side]});
const spots=m=>['mine','foe'].flatMap(side=>Array.from({length:m.size},(_,i)=>({...spot(side,place(side,i,m.size)),tint:side==='foe'&&m.last?tint.vale:tint[side]})));
// Around whoever is there, with the captain on a wide screen.
function area(m) { const x=depth(m), wide=S.tall()?0:120; return {x0:700-x-wide,x1:700+x+wide,y0:MID-RANK-60,y1:MID+RANK+38}; }
const boss=m=>[m.captain,...m.aides].filter(Boolean).map((c,i)=>({key:i?'aide '+c.name:'captain',id:c.id,...(S.tall()?{x:700+i*60,y:-60}:{x:700+depth(m)+44,y:MID+(i%2?-1:1)*Math.ceil(i/2)*(m.aides.length>3?52:74)}),team:0,look:'d-boss',words:i?`<small>${c.name}</small>`:''}));
// Over those on the field: who the one you look at is strong against, who they
// have to look out for, and who in their own band has the same sign.
function badge(x,id) {
  if (!id || key(x)===key(id)) return '';
  const m=game.match, foe=m.foe.includes(id), last=gate(), out=[];
  if (m.foe.includes(x)!==foe) {
    if (strong(id,x)) out.push('<b class="up">▲</b>');
    if (strong(x,id)) out.push('<b class="down">▼</b>');
  } else if (!(last&&foe)) for (const s of all_) if (known(id).includes(s)&&known(x).includes(s)&&!(last&&useless(s))) out.push(gem(s,1,'lit'));
  return out.length?`<span class="over">${out.join('')}</span>`:'';
}
const look=id=>()=>{ picked=picked===id?null:id; FO.audio.play('click'); refresh(); };
const hover=id=>on=>{ over=on?id:over===id?null:over; clearTimeout(hover.t); hover.t=setTimeout(refresh,on?0:60); };
function sides(m,id) {
  return ['mine','foe'].flatMap(side=>m[side].map((x,i)=>({key:key(x),id:x,...place(side,i,m.size),team:side==='mine'?1:0,words:shine(x)+badge(x,id),look:'in '+side+(x===id?' on':''),go:look(x),over:hover(x),say:called(x)+', '+one[R.kind(x)],hop:side==='mine',done:()=>FO.audio.play('thump')})));
}

/* ---------- who sets out ---------- */
// What each banner does when it is raised, once in a battle.
const raise={phoenix:'brings back 3 fallen fighters',storm:'blasts nearby enemies back',wolf:'sends your team after one enemy',oak:'halves the damage your team takes for 3 seconds',raven:'scares nearby enemies away'};
function home(first) {
  const panel=el('div','j-panel'), all=J.heroes(game.seed), three=game.sign?all:J.banners(game), pick=i=>()=>{ picked=i; FO.audio.play('click'); swap(home); };
  if (first) scenery=null;
  let go_;
  if (!game.sign) {
    const s=three[picked], d=s&&FO.banners.get(G.signs[s].banner);
    panel.append(el('div','j-title',`<h1>Choose a banner</h1>${game.wins?`<p>Won so far: ${game.wins}</p>`:''}`),
      deck(three.map((s,i)=>{ const d=FO.banners.get(G.signs[s].banner); return thing(FO.bannerArt.icon(d.id,84,true),d.name,sw(s),{on:picked===i,go:pick(i)}); }),3),
      prompt_(d?`Your hero starts with ${sw(s)}. Once per battle, the banner ${raise[d.id]}.`:'Every banner has its own sign and its own power.'));
    go_=button('d-go',d?'Take '+d.name:'Choose a banner',()=>{ J.carry(game,s); picked=null; save(); FO.audio.play('raise'); swap(home); });
  } else {
    const h=three[picked]; G.book={}; three.forEach(x=>{ G.book[key(x.id)]=[game.sign]; });
    panel.append(el('div','j-title','<h1>Choose a hero</h1>'),deck(three.map((h,i)=>card(h.id,{as:h.name,on:picked===i,go:pick(i)})),3));
    if (h) {
      const no=game.bosses.filter(b=>b.kinds.includes(R.kind(h.id))), k=R.kind(h.id);
      panel.append(el('div','say',`<p><b class="who">${text(name(h.id))}</b> <b class="w k-${k}">${icon(k)}${one[k]}</b> ${text(say(h.id))}.</p>${no.length?`<p class="bad">${and(no.map(b=>b.name))} resists ${kinds[k]}.</p>`:''}`));
    } else panel.append(prompt_('Your hero fights in every battle and grows with you.'));
    go_=button('d-go',h?'Set out with '+h.name:'Choose a hero',()=>{ J.choose(game,h); FO.audio.play('raise'); leaveRoad(()=>go(road,'road')); });
  }
  go_.disabled=picked==null; panel.append(acts(go_));
  if (first) Road.open(box,{land:3,crew:all.map(h=>h.id),...giant(1)},panel); else put(panel);
}

/* ---------- short scenes that show how things work ---------- */
// Two with the same sign hit somebody, and they burst.
const partner=(s,not)=>Object.keys(R.table).find(id=>R.step(id)===1 && G.lesson[id]===s && key(id)!==key(not) && FO.units[id].r<18)||Object.keys(R.table)[0];
function combo(s,id,n=power(s)) {
  const foe=R.table.gob_brute?'gob_brute':'goblin';
  return el('div','j-scene s-'+s,`<span class="one">${gem(s,1,'lit')}${mug(id)}</span><span class="them">${gem(s,1,'lit')}<b>−${n}%</b>${mug(foe,0)}<i class="hp"><u style="--n:${n}%"></u></i></span><span class="two">${gem(s,1,'lit')}${mug(partner(s,id))}</span>`);
}
// One who beats the other's kind hits twice as hard.
function duel(id) {
  const k=R.prey(id)[0], foe=Object.keys(R.table).find(x=>!R.step(x)&&R.kind(x)===k);
  return el('div','j-scene duel',`<span class="one">${mug(id)}</span><span class="them"><b>2×</b>${mug(foe,0)}<i class="hp"><u style="--n:50%"></u></i></span>`);
}
// Change the panel without starting the picture again.
const put=panel=>{ const old=box.querySelector('.j-panel'), same=old.offsetHeight; old.replaceWith(panel); if (panel.offsetHeight!==same) { panel.style.minHeight=same+'px'; } };
const swap=screen=>screen(false);
function leaveRoad(next) { const c=Road.fade(); D.frame=null; next(); if (c) { box.append(c); c.onanimationend=()=>c.remove(); } }

/* ---------- how to play ---------- */
// One page, open from any screen, with the same signs the game uses.
const acts=(...buttons)=>{ const b=el('div','d-acts'), q=button('d-back j-help','?',guide); q.setAttribute('aria-label','How to play'); b.append(q,...buttons); return b; };
function guide() {
  const s=game.sign||'fire', first=J.heroes(game.seed)[0].id, id=game.hero?.id||first, k=R.prey(first)[0], row=(title,pic,words)=>`<li><h3>${title}</h3>${pic}<p>${words}</p></li>`;
  over_page('j-page','How to play',`<h2>How to play</h2><ul>`+
    row('Strong against',duel(first).outerHTML,`${one[R.kind(first)]==='Armour'?'This fighter':'The '+text(name(first))} does double damage to ${kw(k)}. Everybody is strong against somebody.`)+
    row('Signs',combo(s,id,G.START).outerHTML,`When two of your ${sw(s)} fighters hit the same enemy, it bursts for ${G.START}% of its health.`)+
    row('Camp',`<div class="j-pics">${mug(id)}<i class="d-star">★</i>${mug(R.next(id)[0]||id)}</div>`,'Some of your team stay, and one of them evolves and gains a sign.')+
    row('Bosses',`<div class="j-pics">${mug(whose(bossOf()),0)}</div>`,`Beat the boss to finish the chapter. Lose and the run is over. ${bossOf().name} is immune to ${and(bossOf().signs.map(sw))}, and your ${and(bossOf().kinds.map(k=>kw(k)))} barely hurt anyone there.`)+
    '</ul>','Close');
}
// Something over the whole screen, gone at a tap or Escape.
function over_page(cls,label,html,words) {
  const all=el('div','j-guide '+(words?'':'tap')), page=el('div',cls,html), was=document.activeElement;
  const shut=()=>{ all.remove(); removeEventListener('keydown',keys,true); was?.isConnected&&was.focus({preventScroll:true}); }, keys=e=>{ if (e.key==='Escape') { e.stopPropagation(); shut(); } };
  page.setAttribute('role','dialog'); page.setAttribute('aria-modal','true'); page.setAttribute('aria-label',label);
  const ok=button('d-go',words||'Continue',shut); page.append(ok); all.append(page); all.onclick=e=>{ if (!words||e.target===all) shut(); };
  addEventListener('keydown',keys,true); box.append(all); FO.audio.unlock(); FO.audio.play('click'); ok.focus({preventScroll:true});
}

/* ---------- the road ---------- */
// A sign to be won.
const prize_=s=>`<b class="chip s-${s}">${glyph(s)}${big(word(s))}</b>`;
// This chapter's stops: what came of them, and what is still ahead.
const signs_={draft:'⚔',stop:'•',boss:'♛'};
function trail(g) {
  const t=el('ol','j-trail'), c=J.chapter(Math.min(J.LAST,g.n+ahead_())), from=(c-1)*J.PER;
  t.append(el('li','name','Chapter '+c));
  for (let i=1;i<=J.PER;i++) {
    const n=from+i, x=g.log[n-1], type=J.type(n), now=n===g.n && !x, l=el('li',type+(x?x.won===false?' lost':x.won?' won':' been':now?' now':''));
    l.innerHTML=`<b>${x&&x.type!=='boss'?x.won===false?'✕':x.won?'⚑':'•':signs_[type]}</b>`; l.title=x?J.place(x.place).name+(x.who?(x.won?': you beat ':': lost to ')+x.who:''):type==='boss'?g.bosses[c-1].name:type==='draft'?'Battle':'Quick stop';
    t.append(l);
  }
  return t;
}
// The boss ahead in the picture of the road, larger with every stop.
const NEAR={ogre_stomper:1,medusa_gazer:1.7,hydra_great:.85,drg_comet:.85,necro_king:2.3};
const giant=n=>{ const id=whose(game.bosses[J.chapter(n)-1]), k=NEAR[id]||1.2; return {boss:id,near:k*(1+.09*J.part(n))}; };
function road(first) {
  J.open({has:game.has,hero:game.hero,grown:game.grown,vale:bossOf()});
  const ways=J.fork(game), panel=el('div','j-panel'), row=el('div','j-ways'+(ways.length<2?' one':'')), last=J.type(game.n)==='boss';
  if (first) scenery=null;
  if (ways.length<2) picked=0;
  const t=el('div','j-title sky'), at=game.bosses.indexOf(bossOf()); t.append(trail(game),...game.bosses.slice(at).map((b,i)=>plate(b,i>0)));
  ways.forEach((m,i)=>{
    const p={land:J.landAt(game.n),...J.place(m.place)}, b=el('button','j-way'+(picked===i?' on':'')+(m.captain?'':' quick')), art=document.createElement('canvas'), l=m.captain;
    b.type='button'; art.className='j-art'; art.width=A.W; art.height=A.H; A.paint(art.getContext('2d'),p.id,A.W/2,A.G,1,2.4); b.dataset.land=p.land;
    b.append(art,el('h2',null,text(p.name)));
    // The rival stands in front of the place, with those they like to pick.
    if (l) b.append(el('div','j-rival',`${m.aides.map(a=>mug(a.id,0,'aide')).join('')}${mug(l.id,0)}`));
    const s=m.teaches&&(l?G.lesson[m.teaches]:m.teaches), more=s&&l&&!R.prey(game.hero.id).includes(l.style);
    const folk=el('div','j-folk'); for (const id of m.pool.slice().sort((a,b)=>R.step(b)-R.step(a)||(R.kind(a)<R.kind(b)?-1:1))) folk.append(face(id,1));
    if (last) b.append(el('p','j-line',m.aides.length?`${and(m.aides.map(a=>`<b class="foe">${a.name}</b>`))} fights here too.`:`<b class="foe">${l.name}</b>`),folk);
    else if (l) b.append(el('p','j-line',`<b class="foe">${l.name}</b> picks ${kw(l.style)}`),el('p','j-loot',`<span>Reward</span>${prize_(s)}${more?`<i>or</i><b class="chip k-${l.style}">2× ${kinds[l.style]}</b>`:''}`),folk);
    else if (m.type==='recruit') b.append(el('p','j-line','One of these joins you after a small battle.'),folk);
    else b.append(el('p','j-line',m.type==='train'?'One of your fighters evolves.':''),...(m.type==='train'?[]:[el('p','j-loot',`<span>Reward</span>${prize_(s)}`)]));
    b.onclick=()=>{ if (picked===i) return; picked=i; FO.audio.unlock(); FO.audio.play('click'); swap(road); };
    row.append(b);
  });
  const p=ways[picked] && J.place(ways[picked].place);
  const walk=button('d-go',!p?'Choose where to go':ways[picked].captain?'Fight '+the(ways[picked].captain.name):'Go to '+the(p.name),()=>{
    const m=game.match=J.open({...ways[picked],log:[]}), quick={train:[camp,'camp'],shrine:[after,'after']}[m.type];
    if (m.type==='shrine') { game.was=game.hero.hp; game.taken=[]; game.told=0; J.learn(game,m,'mark'); game.log.push({n:game.n,type:m.type,place:m.place}); }
    FO.audio.play('march'); leaveRoad(()=>field(...quick||[draft,'draft']));
  });
  walk.disabled=!p; panel.append(row,acts(walk));
  if (first) {
    Road.open(box,{land:J.landAt(game.n),crew:[game.hero.id,...game.band],...giant(game.n),host:game.raised.map(x=>x.id)},panel);
    box.append(t);
    if (J.part(game.n)===0 && game.met!==game.n) { game.met=game.n; save(); meetBoss(bossOf()); }
  } else put(panel);
}

/* ---------- the draft ---------- */
function draft() {
  const m=game.match, turn=m.turn==='mine'&&!busy, id=over||picked, l=m.captain?.name;
  if (game.on!==m.n) {
    const o=Object.keys(R.kinds);
    game.on=m.n; game.order=m.pool.concat(m.log.map(x=>x.id)).sort((a,b)=>R.step(a)-R.step(b)||o.indexOf(R.kind(a))-o.indexOf(R.kind(b))||(a<b?-1:1));
  }
  scenery.y=MID-RANK-14;
  const can=picked && m.pool.includes(picked), done=!m.turn, n=game.order.length;
  const next=done ? button('d-go','To battle',battle) : button('d-go',!turn?l+' picks':can?'Pick '+name(picked):'Pick a fighter',()=>choose(picked));
  next.disabled=!done && !(turn && can);
  const cards=done?null:deck(game.order.map(x=>{ const gone=m.pool.includes(x)?'':m.mine.includes(x)?'mine':'foe'; return card(x,{on:x===picked,eye:x===game.eye,off:gone,band:m.mine,foes:m.foe,go:look(x)}); }),S.tall()?[3,5,6,9].includes(n)?3:4:Math.min(12,Math.max(3,n)));
  show(versus(m),bar(m.mine,id&&m.pool.includes(id)?m.mine.concat(id):m.mine),cards,
    id?about(id):done?prompt_('Both teams are ready.'):!turn?prompt_(`${l} is choosing.`):fresh()&&!m.log.some(x=>x.side==='mine')?prompt_('Tap a card. A green arrow marks who it is strong against, a red one who it is weak to.'):prompt_('Your turn to pick.'),
    acts(next));
  stand(sides(m,id).concat(boss(m))); S.mark(spots(m)); S.look(area(m)); S.link([]);
  if (m.turn==='foe' && !busy) foeTurn();
}
async function choose(id) {
  const m=game.match;
  if (busy || m.turn!=='mine' || !m.pool.includes(id)) return;
  J.take(m,id); m.log.push({side:'mine',id});
  FO.audio.unlock(); FO.audio.play('raise');
  picked=over=null; save();
  busy=true; draft();
  if (m.turn==='foe') { await wait(850); await foeTurn(true); } else { busy=false; draft(); }
}
async function foeTurn(going) {
  const m=game.match;
  if (m.turn!=='foe' || busy&&!going) return;
  busy=true; draft();
  while (m===game.match && view===draft && m.turn==='foe') {
    const id=J.pick(m), others=R.shuffle(m.pool.filter(x=>x!==id),Math.random).slice(0,2);
    for (const x of [...others,id]) { game.eye=x; draft(); FO.audio.play('click'); await wait(x===id?420:260); }
    game.eye=null;
    J.take(m,id); m.log.push({side:'foe',id}); if (picked===id) picked=null;
    FO.audio.play('whoosh'); save(); draft();
    if (m.turn==='foe') await wait(700);
  }
  busy=false; if (view===draft) draft();
}

/* ---------- to the battle and back ---------- */
async function battle() {
  const m=game.match, p=here();
  if (busy) return;
  busy=true; picked=over=null; scenery.y=262;
  FO.audio.unlock(); FO.audio.play('march');
  D.match={...m,hero:game.hero}; D.foes=R.ranks(m.foe,m.captain,m.aides); D.scene=p.land; D.name=p.name;
  D.title='';
  const crew=R.crew(m.mine), spots=new Map([[m.captain?.id,'captain'],...m.aides.map(a=>[a.id,'aide '+a.name])]);
  // Both sides run to their lines, and the fight opens on that same field.
  stand([...crew.map(p=>({key:key(p.id),id:p.id,x:p.x,y:p.y,team:1})),...D.foes.map(p=>({key:!m.foe.includes(p.id)&&spots.get(p.id)||key(p.id),id:p.id,x:p.x,y:p.y,team:0}))]);
  S.mark([]); S.link([]); S.look({x0:500,x1:920,y0:250,y1:600});
  box.classList.add('leaving');
  await wait(1100);
  const first=crew.find(p=>isHero(p.id)), seed=(game.seed^Math.imul(m.n,0x2545f491))>>>0;
  const now={seed,field:3,crew,draft:false,picking:false,locked:false,regroup:0,history:[],discovery:FO.discovery.snapshot(FO.discovery.read()),captain:first.uid};
  Object.assign(now,{banner:banner().id,leader:game.manual===false?null:first.uid});
  const from={...S.camera};
  falls=[]; busy=false; view=null;
  S.close(); box.hidden=true; box.classList.remove('leaving'); D.wait=false;
  if (!FO.march.active) w.mode='edit';
  FO.march.play(now);
  G.tally.mine={}; count(); score.hidden=false;
  // How to move is only told in the first battle.
  document.getElementById('march').classList.toggle('j-knows',m.n>1||game.wins>0);
  const to={...v.cam}, t0=performance.now();
  (function glide(t) {
    const k=Math.min(1,(t-t0)/450), q=1-(1-k)**3;
    if (FO.march.phase==='fight') return;
    for (const c of ['x','y','z']) v.cam[c]=from[c]+(to[c]-from[c])*q;
    if (k<1) requestAnimationFrame(glide);
  })(t0);
}
FO.on('dusk',()=>document.getElementById('march').classList.remove('j-knows'));
FO.on('death',(u,killer)=>{ if (!D.frame && killer?.def) falls.push({id:u.def.id,team:u.team,by:killer.def.id,side:killer.team}); });
// Three minutes, or a while with nobody hurt, and the game calls it off.
const LATE='Time ran out, which counts as a loss.';
function over_(won,s) {
  const m=game.match, seen=new Set(); m.hero=game.hero;
  score.hidden=true; game.manual=!!s.leader; game.kos={}; game.bursts=Object.fromEntries(Object.entries(G.tally.mine).map(([k,x])=>[k,x.n]));
  // Only those who were called count, once each, not whatever rose in the fight.
  for (const f of falls) if (f.side!==f.team && (R.table[f.id]||f.team===0) && !seen.has(f.team+f.id)) { seen.add(f.team+f.id); const by=(f.side?'':'their ')+f.by; game.kos[by]=(game.kos[by]||0)+1; }
  game.won=won; game.late=!won&&w.result?.kind==='stalemate'; game.was=game.hero.hp; game.taken=J.after(game,m,won,game.kos,game.bursts); game.told=0; game.learned=null;
  const stage=m.last && (!won || m.n===J.LAST)?'end':'after'; game.stage=stage; save(); if (won && stage==='end') wins(game.wins+1);
  setTimeout(()=>stage==='end'?go(end):field(after),won?900:1300);
}
D.won=(o,s)=>over_(true,s);
D.lost=(o,s)=>over_(false,s);
const top=ids=>ids.filter(id=>game.kos?.[id]).sort((a,b)=>game.kos[b]-game.kos[a])[0];

/* ---------- what came of it ---------- */
// A battle, big or small, a shrine, or a boss. After a draft that was won, the
// hero takes one of two things from it.
function after(first) {
  const m=game.match, h=game.hero, won=m.type==='shrine'||game.won, tall=S.tall(), l=m.captain, x=game.taken, quick=!l, boss=m.last, new_=m.type==='recruit'&&m.mine.at(-1);
  const at={x:tall?650:610,y:468}, them={x:tall?760:790,y:462}, on=()=>{ game.match=null; go(road,'road'); };
  const t=m.teaches&&(l?G.lesson[m.teaches]:m.teaches), offers=m.type==='draft'?J.offers(game,m,won):[], grew=m.type!=='shrine'&&game.log.at(-1).grew;
  const boss_=text(the(bossOf().name)), news=(pic,words,cls='')=>`<li class="j-beat ${cls}"><i>${pic}</i><span>${words}</span></li>`, lines=[
    ...(!won&&m.type!=='shrine'&&game.late?[news('⌛',LATE)]:[]),
    ...(new_?[news(mug(new_),`The ${text(name(new_))} ${won?'joins you':'leaves'}.`)]:[]),
    ...(m.type==='shrine'||offers.length===1?[news(gem(t,1,'lit'),`${text(lead())} gains ${sw(t)}.`)]:[]),
    ...(grew?[news(gem(grew[0],1,'lit'),`${sw(grew[0])} bursts now take <b>${power(grew[0])}%</b>, up from ${power(grew[0])-grew[1]}%.`)]:[]),
    ...(x.length?[news(mug(x[0].id,0,'foe'),won?`The ${text(name(x[0].id))} joins ${boss_}’s army.`:`${and([l.name,...x.map(t=>'the '+text(name(t.id)))])} join ${boss_}’s army.`,'two')]:[])];
  const camping=what=>()=>{ J.learn(game,m,what); game.told=1; FO.audio.play('raise'); field(camp,'camp'); };
  const choosing=offers.length>1, seenAll=game.told||!first, f=el('footer','d-foot result'+(seenAll?' told':'')), take=i=>()=>{ picked=i; after(false); };
  const next=quick?button('d-go','Continue',()=>{ J.onward(game); on(); }):boss?button('d-go','Continue',()=>{ game.told=1; go(prize,'prize'); }):button('d-go',!choosing?'Make camp':picked==null?'Choose a reward':'Take it',()=>camping(picked?'kind':'mark')());
  next.disabled=choosing&&picked==null;
  f.append(el('ul','j-news',lines.join('')));
  if (choosing) f.append(deck([thing(gem(t,1,'lit large'),big(word(t)),`${text(lead())} gains this sign`,{on:picked===0,go:take(0)}),
    thing(`<i class="gem kind k-${l.style} lit large">${icon(l.style)}</i>`,'2× '+kinds[l.style],`${text(lead())} hits them twice as hard`,{on:picked===1,go:take(1)})],2));
  f.append(acts(next));
  const h_=head(m.type==='shrine'?here().name:won?'Victory':'Defeat',''); h_.classList.add('big',won?'won':'lost');
  box.querySelector('.d-head')?.remove(); box.querySelector('.d-foot')?.remove(); box.append(h_,f);
  const tag_=`<small class="hero">${text(lead())}</small>`;
  const cast=stage=>[
    {key:key(h.id),id:h.id,...at,...(!won&&stage>1?{x:tall?600:480,y:500}:{}),team:1,words:tag_,look:'plain'},
    ...(new_&&(won||!stage)?[{key:key(new_),id:new_,...them,team:won?1:3,face:-1,words:`<small>${text(name(new_))}</small>`,look:'plain'}]:[]),
    ...(!l||won&&stage>1?[]:[{key:'captain',id:l.id,...them,...(won&&stage?{x:them.x+260,y:them.y-20}:{}),team:0,words:`<small class="vile">${l.name}</small>`,look:'plain'}]),
    ...x.map((t,i)=>({key:'raised'+i,id:t.id,x:(tall?700:704)+i*(tall?104:120)-(x.length-1)*(tall?52:60),y:360,team:0,words:stage>1?`<small class="vale">${text(name(t.id))}</small>`:'',look:'plain'}))];
  S.mark([]); S.link([]); S.look(tall?{x0:540,x1:860,y0:170,y1:v.vh<700?600:560}:{x0:430,x1:970,y0:170,y1:560},first);
  if (seenAll) { clearTimeout(beat); stand(cast(2)); return; }
  stand(cast(0)); h.size>1.01&&won&&(S.unit(key(h.id)).size=h.size-.05);
  const fx=FO.fx, flash=(u,a,b)=>{ if (!u) return; const {x,y}=u, r=u.def.r; fx.pillar(x,y+r*.8,r*2.6,300,a,.8); fx.glow(x,y,r*3.6,b,.9,.7); fx.wave(x,y+r*.8,r*3.4,a,4,.6); fx.sparks(x,y,a,20,190,.06); };
  const step=(ms,f)=>{ beat=setTimeout(()=>{ if (view===after) f(); },ms*(D.pace??1)); };
  step(1300,()=>{
    if (won) { stand(cast(1)); const u=S.unit(key(h.id)); u.size=h.size; flash(u,t?G.signs[t].color:'#ffd873','#fff2b8'); FO.audio.play('raise'); }
    f.classList.add('one');
    step(x.length?1700:500,()=>{ stand(cast(2)); x.forEach((t,i)=>flash(S.unit('raised'+i),'#8a4dff','#d9c2ff')); FO.audio.play('whoosh'); f.classList.add('told'); game.told=1; save(); });
  });
}

/* ---------- a boss's reward ---------- */
const person='M8 0a3.500 3.500 0 1 1-.01 0zM1 16c0-5 3-8 7-8s7 3 7 8z';
function prize(first) {
  const panel=el('div','j-panel'), m=game.match, s=J.top(game), three=J.prizes(game);
  if (first) scenery=null;
  const what={
    seat:[`<i class="gem kind lit large">${draw(person)}</i>`,'+1 place','One more can stay at every camp'],
    marks:[gem(s,1,'lit large'),`${big(word(s))} +${J.PRIZE}%`,`Its bursts take ${power(s)+J.PRIZE}%, not ${power(s)}%`],
    stars:['<i class="d-star large">★★★</i>','Three evolve','At this camp, not just one'],
  };
  panel.append(el('div','j-title',`<h1>Choose a reward</h1><p>${bossOf(J.chapter(m.n)).name} is beaten. Chapter ${J.chapter(m.n)+1} is next.</p>`),deck(three.map((id,i)=>thing(...what[id],{on:picked===i,go:()=>{ picked=i; swap(prize); }})),3));
  const take=button('d-go',picked==null?'Choose a reward':'Take it',()=>{ J.prize(game,three[picked]); FO.audio.play('raise'); leaveRoad(()=>field(camp,'camp')); });
  take.disabled=picked==null; panel.append(acts(take));
  if (first) Road.open(box,{land:J.landAt(m.n),crew:[game.hero.id,...m.mine.filter(id=>!isHero(id))],boss:null},panel); else put(panel);
}

/* ---------- the camp ---------- */
// One question at a time: what the hero becomes, who stays, who evolves.
let ask;
const seat=(i,n)=>{ const rows=n>4?2:1, c=Math.ceil(n/rows), row=Math.floor(i/c), in_=Math.min(c,n-row*c); return {x:700+(i%c-(in_-1)/2)*84+(row%2)*10,y:MID+(row-(rows-1)/2)*72}; };
// The two who could be next, so a path can be chosen with both in mind.
function ahead() {
  const n=game.n+(J.type(game.n+1)==='stop'?2:1), next=J.fork({...game,n}), last=next[0].last;
  return el('div','d-next'+(last?' last':''),`<small>${last?'Next':'Next, one of'}</small>${next.map(({captain:c})=>`<span>${mug(c.id,0)}<b>${c.name}</b>${last?'':kw(c.style)}</span>`).join('')}`);
}
// Nobody can have more stars than this chapter allows.
const capped=id=>!isHero(id) && R.next(id).length>0 && R.step(id)>=J.cap(game.n);
// What somebody can grow into, and the sign each form brings.
const grows=id=>R.next(id).length?`<p class="grows">${capped(id)?'Next chapter: ':'Can become '}${R.next(id).map(x=>`<span>${text(name(x))}${gem(G.lesson[x],1,'lit')}</span>`).join(' or ')}</p>`:'';
function camp(first) {
  const m=game.match, H=game.hero, forms=J.can(game,H.id), room=J.room(game), yard=m.type==='train', squad=m.mine.filter(x=>!isHero(x));
  if (first) {
    kept=new Map(); heroTo=forms.length?null:H.id; ask=forms.length?'hero':'stay'; box.classList.add('camp'); scenery={id:here().id,y:MID-RANK-14};
    if (yard || squad.length<=room.seats) for (const id of squad) kept.set(id,id);
  }
  if (ask==='stay' && (yard || squad.length<=room.seats)) ask='evolve';
  const left=room.evolve-[...kept].filter(([a,b])=>a!==b).length, able=[...kept.keys()].filter(id=>kept.get(id)===id && J.can(game,id).length);
  if (ask==='evolve' && (left<1 || !able.length)) ask='done';
  // Everybody as they will be tomorrow, and the forms they could take tonight.
  G.book={...m.has,[key(H.id)]:game.has[key(H.id)]}; maybe={};
  kept.forEach((to,id)=>{ if (to!==id) G.book[key(id)]=[...J.has(m,id),G.lesson[to]]; });
  const band=[heroTo||H.id,...kept.values()], ways=ask==='hero'?forms:ask==='evolve'&&picked?J.can(game,picked):[];
  if (ask==='evolve' && picked) { maybe[picked]=J.has(m,picked); ways.forEach(x=>{ maybe[x]=[...J.has(m,picked),G.lesson[x]]; }); }
  const again=()=>{ picked=aim=null; camp(); }, click=f=>()=>{ FO.audio.play('click'); f(); camp(); };
  const grow=(x,done)=>{ const u=S.unit(ask==='hero'?key(H.id):key(picked)); done(); FO.audio.play('win'); picked=aim=null; busy=true; camp(); wait(900).then(()=>{ busy=false; if (view===camp) camp(); }); };
  let title='Camp', line='', cards=[], per=3, say_, go_, back_, then=band;
  if (ask==='hero') {
    title=lead()+' evolves'; line='Choose a form.'; per=Math.max(2,ways.length);
    cards=ways.map(x=>card(x,{as:name(x),on:aim===x,go:click(()=>{ aim=x; }),under:`<small class="does">${text(say(x))}</small>`}));
    say_=null; go_=button('d-go',aim?'Become '+name(aim):'Choose a form',()=>grow(aim,()=>{ heroTo=aim; ask='stay'; }));
    go_.disabled=!aim;
  } else if (ask==='stay') {
    line=`Choose who stays: <b>${kept.size} of ${room.seats}</b>`; per=S.tall()?squad.length===4||squad.length>6?4:3:squad.length;
    const full=kept.size>=room.seats;
    cards=squad.map(x=>card(x,{in_:kept.has(x),on:picked===x,band,go:click(()=>{ picked=x; if (kept.has(x)) kept.delete(x); else if (!full) kept.set(x,x); })}));
    if (picked) { say_=about(picked); say_.insertAdjacentHTML('beforeend',full&&!kept.has(picked)?'<p class="bad">No room for more. Tap somebody who stays to let them go.</p>':grows(picked)); }
    else say_=prompt_('The others leave.');
    go_=button('d-go','Continue',()=>{ ask='evolve'; again(); });
  } else if (ask==='evolve' && !picked) {
    title=yard?here().name:'Camp'; line=left>1?`<b>${big(times(left))}</b> of them can evolve.`:'Choose who evolves.'; per=S.tall()?able.length===4||able.length>6?4:Math.max(3,Math.min(3,able.length)):Math.max(3,able.length);
    cards=able.map(x=>card(x,{band,go:click(()=>{ picked=x; aim=null; })}));
    say_=prompt_('Evolving brings a star and a new sign.'); go_=button('d-go','Choose who evolves',()=>{}); go_.disabled=true;
  } else if (ask==='evolve') {
    title=name(picked); line='What do they become?'; per=Math.max(2,Math.min(4,ways.length));
    cards=ways.map(x=>card(x,{on:aim===x,band:band.filter(y=>key(y)!==key(x)),go:click(()=>{ aim=x; })}));
    if (aim) then=band.map(y=>y===picked?aim:y);
    say_=aim?about(aim):prompt_('Each form is strong against somebody else, and brings another sign.');
    go_=button('d-go',aim?'Become '+name(aim):'Choose a form',()=>grow(aim,()=>{ kept.set(picked,aim); })); go_.disabled=!aim;
    back_=button('d-back','Back',click(()=>{ picked=aim=null; }));
  } else {
    title=yard?here().name:'Camp'; line='Your team is ready.'; per=S.tall()?band.length>6||band.length===4?4:3:band.length;
    cards=band.map(x=>card(x,{band})); say_=null;
    go_=button('d-go','Move on',()=>{ if (yard) game.log.push({n:game.n,type:m.type,place:m.place}); J.leave(game,m,heroTo,[...kept]); game.match=null; maybe={}; FO.audio.play('march'); go(road,'road'); });
  }
  if (busy) go_.disabled=true;
  show(head(title,line,ahead()),ask==='hero'?null:bar(band,then),deck(cards,per),say_,acts(go_,...(back_?[back_]:[])));
  // Those who stay stand together, whoever is being looked at in the light.
  const all=ask==='hero'?[H.id]:band;
  stand(all.map((x,i)=>{ const from=i?[...kept.keys()][i-1]:H.id; return {key:key(from),id:x,...seat(i,all.length),team:1,hop:true,words:shine(x)+(aim&&ask==='evolve'?badge2(x):''),look:'in mine'+(from===picked&&ask==='evolve'?' on':''),say:called(x)}; }));
  S.look({x0:700-Math.max(150,42*Math.ceil(all.length/(all.length>4?2:1))+40),x1:700+Math.max(150,42*Math.ceil(all.length/(all.length>4?2:1))+40),y0:MID-128,y1:MID+90},first);
  S.link([]); S.mark([]);
}
// Whoever would share a sign with the form being looked at.
const badge2=x=>{ const l=key(x)===key(aim)?[]:all_.filter(s=>known(aim).includes(s)&&known(x).includes(s)); return l.length?`<span class="over">${l.map(s=>gem(s,1,'lit')).join('')}</span>`:''; };

/* ---------- the end ---------- */
function reasons() {
  const m=game.match, out=[], k=game.kos||{}, by=[...m.foe,m.captain.id,...m.aides.map(a=>a.id)].filter(id=>k['their '+id]).sort((a,b)=>k['their '+b]-k['their '+a])[0];
  const why=(pic,words)=>out.push(`<li><i>${pic}</i><span>${words}</span></li>`), L=text(the(m.captain.name)), who=id=>m.aides.concat(m.captain).find(a=>a.id===id)?.name||'The '+text(name(id));
  if (game.won) {
    const best=top(m.mine);
    if (best) why(mug(best),`${isHero(best)?text(lead()):'The '+text(name(best))} beat ${k[best]} ${k[best]===1?'enemy':'enemies'}, more than anyone else.`);
  } else {
    if (game.late) why('⌛',LATE);
    if (by) why(mug(by,0,'foe'),`${who(by)} beat ${k['their '+by]} of yours.${m.from[by]?` You met them at ${text(the(m.from[by]))}.`:''}`);
    if (m.aides.length) why(mug(m.aides[0].id,0,'foe'),`${and(m.aides.map(a=>a.name))} fought for ${L}, because you lost to them.`);
    const weak=m.mine.filter(x=>!isHero(x)&&dull(x)), idle=m.mine.filter(x=>!all_.some(t=>!useless(t)&&known(x).includes(t)&&mates(x,t,m.mine).length));
    if (weak.length) why(mug(weak[0]),`${big(times(weak.length))} of your ${times(m.mine.length)} barely hurt ${L}: it ${resists(bossOf()).replace(/^R/,'r')}.`);
    if (idle.length) why(mug(idle[0]),`${big(times(idle.length))} shared no sign with anyone.`);
  }
  const s=Object.keys(game.grown).sort((a,b)=>power(b)-power(a))[0], n=s&&game.bursts?.[s]||0;
  if (n) why(gem(s,1,'lit'),`${sw(s)} burst ${n===1?'once':n+' times'}, for up to ${power(s)}% each.`);
  return out.slice(0,5);
}
function end(first) {
  const m=game.match, H=game.hero, won=game.won, panel=el('div','j-panel end'), t=el('div','j-title',`<h1>${won?'You won':m.captain.name+' won'}</h1><p>${won?'Chapter 3 isn’t made yet. ':''}You played for ${minutes()}.</p>`);
  scenery=null; t.prepend(trail(game));
  const list=el('ul','j-news',reasons().join(''));
  panel.append(t,list,acts(button('d-go','Play again',()=>{ leaveRoad(start); })));
  if (first) {
    Road.open(box,won?{land:3,crew:m.mine,boss:null}:{land:J.landAt(m.n),crew:[],...giant(m.n),host:[...m.foe.slice(0,4),H.id]},panel);
    FO.audio.play(won?'win':'lose');
  }
}

load();
// What the leader's button says before a fight: the hero's name, and the health
// they will really have once it starts (R.rally).
D.called=u=>isHero(u.def.id)?lead():'';
D.health=u=>isHero(u.def.id)?game.hero.hp:Math.round(R.health(u.def.id));
D.debug={get game(){return game;},set game(g){game=g;R.hero=g.hero;},go,field,screens:{home,road,draft,after,camp,prize,end}};
if (!game) start();
else if (game.stage==='home') go(home);
else if (game.stage==='road') go(road);
else if (game.stage==='end') go(end);
else if (game.stage==='prize') go(prize);
else field({draft,after,camp}[game.stage]);
})(window.FO);
