// The rough journey's screens: who sets out, the road, arriving at a place, the
// draft there, what came of the battle, the camp, and the end. All but the road
// stand on the battlefield (lab/draft/stage.js). The battle is the game's own.
(function (FO) {
'use strict';
const R=FO.draftRules, J=FO.journeyRules, G=FO.signs, S=FO.draftStage, A=FO.journeyPlaces, Road=FO.journeyRoad, D=FO.draft;
const w=FO.world, v=FO.view, box=document.getElementById('draft'), KEY='bannerfolk.journey.2';
const wait=ms=>new Promise(r=>setTimeout(r,ms*(D.pace??1)));
const el=(tag,cls,html)=>{ const n=document.createElement(tag); if (cls) n.className=cls; if (html!=null) n.innerHTML=html; return n; };
const text=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const button=(cls,words,go)=>{ const b=el('button',cls,text(words)); b.type='button'; b.onclick=go; return b; };
const name=id=>FO.units[id].name, say=id=>FO.units[id].rule||FO.units[id].desc||'', sum=l=>l.reduce((n,x)=>n+x,0);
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
const kinds={foot:'foot soldiers',armour:'armour',fast:'fast fighters',flyer:'flyers',shooter:'shooters',caster:'casters',giant:'giants'};
const one={foot:'Foot soldier',armour:'Armour',fast:'Fast',flyer:'Flyer',shooter:'Shooter',caster:'Caster',giant:'Giant'};
// The five signs. A full disc leaves the sign on a foe, an empty ring strikes it.
const glyphs={
  fire:'M9 0c1 4 5 5 5 10a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 2 2 3 3 1-2 2-4 2-7z',
  cold:'M7 0h2v4.200l2-2 1.400 1.400L9.200 7H16v2H9.200l3.200 3.400-1.400 1.400-2-2V16H7v-4.200l-2 2-1.400-1.400L6.800 9H0V7h6.800L3.600 3.600 5 2.200l2 2z',
  blood:'M8 0c3 4 5.500 7 5.500 10a5.500 5.500 0 0 1-11 0C2.500 7 5 4 8 0z',
  held:'M15 1C7 1 2 4 2 10c0 1 .2 2 .7 2.800L1 15l1.400 1 1.700-2.200C10 16 15 11 15 1zM12 4C9 6 6 8.500 4.500 11.500 4.500 7.500 8 5 12 4z',
  curse:'M8 0a7 7 0 0 0-7 7c0 3 1.500 4.500 3 5.500V16h8v-3.500c1.500-1 3-2.500 3-5.500a7 7 0 0 0-7-7zM5.200 6a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600zM10.800 6a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600z',
};
const glyph=s=>`<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="${glyphs[s]}"/></svg>`;
const word=s=>G.signs[s].word, banner=()=>FO.banners.get(G.signs[game.sign].banner);
const does=(t,twice)=>(t[0]==='+'?'leaves foes ':'strikes the ')+word(t.slice(1))+(twice?' ×2':'');
const coin=(t,n=1,cls='')=>`<i class="j-t ${t[0]==='+'?'leave':'strike'} s-${t.slice(1)}${n>1?' two':''} ${cls}">${glyph(t.slice(1))}</i>`;
// What somebody has learned. In camp, a form not taken yet has one thing more.
let maybe={};
const known=id=>maybe[id]||G.has(id), split=l=>[...new Set(l)].sort().map(t=>[t,l.filter(x=>x===t).length]);
// Someone in that band to set them up, or to strike what they leave.
const other=t=>(t[0]==='+'?'!':'+')+t.slice(1), partners=(id,t,band)=>band.filter(x=>x!==id && key(x)!==key(id) && known(x).includes(other(t)));
// Only the hero has a use for who beats whom at the gate.
const gate=()=>!!game.match && game.match.n+(game.stage==='camp'?1:0)===J.LAST;
const key=R.family, prey=id=>R.prey(id).map(icon).join(''), beaten=id=>and(R.prey(id).map(k=>kinds[k]));
// A star for every step along a path. Phones write three as 3★.
const shine=id=>R.step(id)?`<i class="d-star">${'★'.repeat(R.step(id))}</i>`:'';
const stars=id=>S.tall()&&R.step(id)>1?`<i class="d-star">${R.step(id)}★</i>`:shine(id);
const face=(id,team)=>{ const i=FO.tokenImg(FO.units[id],team); i.draggable=false; return i; };
let game, picked, over, aim, busy, quote='', kept, heroTo, view, falls=[], scenery=null, beat=0;
const isHero=id=>!!id && !!game?.hero && key(id)===game.hero.family;
// The hero goes by their own name.
const called=id=>isHero(id)?game.hero.name:name(id);
const lead=()=>game.hero.name;

/* ---------- the journey, a few names and numbers ---------- */
function save() { try { localStorage.setItem(KEY,JSON.stringify(game)); } catch (_) { /* It still plays. */ } }
function load() {
  try {
    const g=JSON.parse(localStorage.getItem(KEY)), all=l=>l.every(id=>R.table[id]);
    if (g.stage==='home') { if (!g.sign || G.signs[g.sign]) game=g; return; }
    if (all([g.hero.id,...g.band,...g.raised.map(x=>x.id),...g.friends.map(x=>x.id)]) && (!g.match || all([...g.match.mine,...g.match.foe,...g.match.pool]))) game=g;
  } catch (_) { /* A new journey, then. */ }
  if (game) { R.hero=game.hero; if (game.match) J.open(Object.assign(game.match,{hero:game.hero})); }
}
const here=()=>J.place(game.match.place);
function start() { J.open(null); game={...J.begin(Math.floor(Math.random()*2**31))}; go(home,'home'); }
// Every screen starts from a clear box.
function go(screen,stage) {
  picked=over=aim=null; quote=''; maybe={}; view=screen; busy=false;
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
    const l=Object.keys(u.signs).filter(s=>G.bears(u,s) && w.units.some(o=>o.alive && o.side!==u.side && o.strikes?.some(x=>x[0]===s))), y=u.y-u.def.r*2.500-(u.z||0)-11;
    l.forEach((s,i)=>{ const x=u.x+(i-(l.length-1)/2)*13; c.save(); c.translate(x,y); c.fillStyle='#0a1220d0'; c.beginPath(); c.arc(0,0,7,0,7); c.fill(); c.scale(.62,.62); c.translate(-8,-8); c.fillStyle=G.signs[s].color; c.fill(paths[s],'evenodd'); c.restore(); });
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
const count=()=>{ const t=G.tally.mine; score.innerHTML=Object.keys(G.signs).filter(s=>t[s]).map(s=>`<span class="s-${s}">${glyph(s)}×${t[s].n}</span>`).join(''); };
FO.on('sign',(u,s,by,n)=>{
  const r=u.def.r, c=G.signs[s].color;
  FO.fx.wave(u.x,u.y,r*1.500+Math.min(40,n*2),c,3,.35); FO.fx.sparks(u.x,u.y,c,5+Math.min(14,n),120+n*4,.05);
  if (by.side!==1) return;
  FO.fx.text(u.x,u.y-r*2.200-10,'×'+n,c,13+Math.min(11,n*.7)); count();
});

/* ---------- parts the field's screens use ---------- */
function head(title,line,m,extra) {
  const h=el('header','d-head'); h.append(el('div','d-you',`<h1>${text(title)}</h1><p>${text(line)}</p>`));
  if (m) {
    const c=el('div','d-cap'); c.append(el('div',null,`<h2>${m.captain.name}</h2><p>${text(m.captain.tell)}</p>`),face(m.captain.id,0)); h.append(c);
    if (quote) h.append(el('q','d-quote',text(quote)));
  }
  if (extra) h.append(extra);
  return h;
}
const names=l=>l.length>3?l.slice(0,2).map(called).join(', ')+' and '+(l.length-2)+' more':and(l.map(called));
const next=id=>R.next(id).map(x=>`<span>${text(name(x))} ${coin(G.lesson[x])}</span>`);
const future=id=>{ const l=next(id); return l.length?`<p class="d-grow">Can become ${l.join(' ')}</p>`:''; };
// What they do for the band, and who does the other half.
function deeds(id,band) {
  const l=split(known(id));
  // The hero learns too much for a line each.
  if (l.length>3) return ['+','!'].map(k=>{ const all=l.filter(([t])=>t[0]===k); return all.length?`<span class="j-do">${k==='+'?'Leaves foes':'Strikes the'} ${all.map(([t,n])=>`${coin(t,n)}${word(t.slice(1))}`).join(' ')}</span>`:''; }).join('');
  return split(known(id)).map(([t,n])=>{
    const l=band?partners(id,t,band):[], say=does(t,n>1);
    return `<span class="j-do${band&&!l.length?' alone':''}">${coin(t,n)}${say[0].toUpperCase()+say.slice(1)}${l.length?`<small>${t[0]==='+'?'for':'after'} ${text(called(l[0]))}${l.length>1?' +'+(l.length-1):''}</small>`:''}</span>`;
  }).join('');
}
const kindly=id=>{ const l=R.prey(id); if (l.length>2 && S.tall()) return `Beats <span>${l.map(p=>icon(p)).join('')}</span>`; const miss=Object.keys(R.kinds).filter(k=>!l.includes(k)); return miss.length<3?(miss.length?`Beats all but ${and(miss.map(k=>`<span>${icon(k)}${kinds[k]}</span>`))}`:'Beats every kind there is'):`Beats ${and(l.map(p=>`<span>${icon(p)}${kinds[p]}</span>`))}`; };
// The one being looked at, large, with who they beat and who beats them.
function foot(id,hint,...buttons) {
  const f=el('footer','d-foot'), m=game.match, camping=game.stage==='camp', grow=game.stage==='draft' && !m.last && !m.foe.includes(id) && !isHero(id);
  if (id) {
    const theirs=m.foe.includes(id), bare=gate()&&!isHero(id), others=camping||bare||gate()&&theirs?[]:theirs?m.mine:m.foe, k=R.kind(id), pic=el('div','d-hero k-'+k);
    const good=others.filter(x=>R.beats(id,x)), bad=gate()?[]:others.filter(x=>R.beats(x,id)), from=game.stage==='draft'&&m.from[id], do_=gate()&&theirs?'':deeds(id,camping?[heroTo||game.hero.id,...kept.values()]:theirs?m.foe:m.mine);
    pic.append(face(id,theirs?0:1));
    f.append(pic,el('div','d-say',`<h3>${isHero(id)?text(lead())+'<small>'+text(name(id))+'</small>':text(name(id))}${shine(id)}</h3>`+
      (bare?theirs?'<p class="d-who">Dead, and hard to put down</p>':'':`<p class="d-who"><span class="d-is">${icon(k)}${one[k]}</span>${kindly(id)}</p>`)+
      (do_?`<p class="j-does">${do_}</p>`:'')+
      (from?`<p class="d-from">${theirs?'You passed them up at':'Fought beside you at'} ${text(from)}.</p>`:'')+
      (good.length||bad.length?`<p class="d-now">${good.length?`<span class="up">Beats ${text(names(good))}.</span> `:''}${bad.length?`<span class="down">${text(names(bad))} beat${bad.length>1?'':'s'} them.</span>`:''}</p>`:from||grow&&R.next(id).length||camping&&tired(id)?'':`<p class="j-say">${text(say(id))}</p>`)+(grow&&!from?future(id):'')));
  } else f.append(el('div','d-say hint',`<p>${hint}</p>`));
  const b=el('div','d-acts'); b.append(...buttons); f.append(b);
  return f;
}
function show(h,f) { box.querySelector('.d-head')?.remove(); box.querySelector('.d-foot')?.remove(); if (h) box.append(h); if (!f) return; box.append(f);
  // On a small screen, the least important words go first.
  for (const c of ['less','little','least']) if (f.scrollHeight>f.clientHeight+1) f.classList.add(c);
}
function threads(id) {
  const m=game.match;
  if (!id) return S.link([]);
  const theirs=m.foe.includes(id), others=theirs?m.mine:m.foe, band=theirs?m.foe:m.mine, dead=gate()&&theirs;
  const pairs=others.flatMap(x=>[R.beats(id,x)&&(!gate()||isHero(id))&&{from:key(id),to:key(x),look:'up'},R.beats(x,id)&&(!gate()||isHero(x))&&{from:key(x),to:key(id),look:'down'}].filter(Boolean));
  const signs=dead?[]:split(known(id)).flatMap(([t])=>partners(id,t,band).map(x=>({from:key(t[0]==='+'?id:x),to:key(t[0]==='+'?x:id),look:'sign',color:G.signs[t.slice(1)].color})));
  S.link(pairs.concat(signs));
}
// For every sign, how many of a band leave it (full) and strike it (empty).
// Anyone being looked at is shown as if they had already joined.
function meter(band,more) {
  const n=G.sides(band), add=more?split(known(more)).flatMap(([t,k])=>Array(k).fill(t)):[];
  const all=add.length+sum(Object.values(n).map(x=>x.leave+x.strike));
  return Object.keys(n).map(s=>{
    const dots=(k,c,t)=>`<i class="${c}"></i>`.repeat(n[s][k])+`<i class="${c} new"></i>`.repeat(add.filter(x=>x===t+s).length);
    const d=dots('leave','l','+')+dots('strike','k','!');
    return d?`<span class="j-m s-${s}${all>14?' small':''}">${glyph(s)}${d}</span>`:'';
  }).join('');
}
// Who they beat, then what they have learned. A coin is dim until someone in
// their band does the other half.
function badge(id,band) {
  const dead=gate()&&game.match.foe.includes(id), m=game.match, side=band||(m?m.foe.includes(id)?m.foe:m.mine:null), l=dead?[]:split(known(id));
  const beats=gate()&&!isHero(id)?dead&&R.hero.learned.includes(R.kind(id))?icon(R.kind(id)):'':`${icon(R.kind(id))}<u></u>${prey(id)}`;
  return `<span class="j-b">${beats?`<span class="d-vs">${beats}</span>`:''}${l.map(([t,n])=>coin(t,n,side&&!partners(id,t,side).length?'dim':'')).join('')}</span>`;
}
const tag=(id,more='',band)=>`<small${isHero(id)?' class="hero"':name(id).length>12?' class="long"':''}>${text(called(id))}${stars(id)}</small>${badge(id,band)}${more}`;
const look=id=>()=>{ picked=id; refresh(); };
const hover=id=>on=>{ over=on?id:over===id?null:over; clearTimeout(hover.t); hover.t=setTimeout(refresh,on?0:60); };

/* ---------- where everyone stands ---------- */
// Phones are planned from top to bottom: rows of fighters, each with room for
// the tallest one in it and for the words under their feet, which do not shrink
// with the field. The field is then as large as fits.
const TOP=140, WORDS={full:40,mine:23,foe:23,seat:40};
// How tall somebody's coins and icons are when they wrap to a narrow place.
const lines=(id,width)=>{ const bare=gate()&&!isHero(id), coins=split(known(id)).length, kinds=bare?0:Math.ceil((1+R.prey(id).length)*13/(width-8)); return 8+kinds*17+Math.ceil(coins*17/width)*17; };
const tallest=ids=>Math.max(15,...ids.map(id=>FO.units[id].r*(isHero(id)?game.hero.size:1)))*2.75;
function stack(rows,most=9) {
  const h=S.room().h, px=sum(rows.map(r=>r.px)), u=sum(rows.map(r=>r.u)), z=Math.max(.36,Math.min(most,v.vw/376,(h-px)/u));
  return spread(rows,h,z,TOP,Math.max(0,h-px-u*z));
}
function spread(rows,h,z,top,left) {
  let y=0; const gap=left/(rows.length+1);
  return {z,h,at:rows.map(r=>{ y+=gap+r.u*z; const feet=top+y/z; y+=r.px; return feet; })};
}
let lay;
// More than seven of your own stand in two rows. Theirs have fewer words.
const deep=(m,side)=>m.size>7&&side==='mine'?2:1, across=(m,side)=>deep(m,side)>1?5:m.size;
function phone() {
  const m=game.match, rows=[], two=deep(m,'mine')>1, wide=Math.min(74,v.vw/across(m,'mine'));
  for (let i=0;i<game.order.length;i+=4) rows.push(game.order.slice(i,i+4));
  // The hero has the most to show, and is always in the first row.
  const first=lines(m.mine[0],wide), rest=Math.max(...game.order.concat(m.mine.slice(1)).map(id=>lines(id,wide)));
  box.style.setProperty('--n',across(m,'mine'));
  WORDS.mine=two?rest:Math.max(first,rest); WORDS.foe=27;
  return lay=stack([{u:0,px:17},{u:46,px:WORDS.foe},...rows.map(l=>({u:tallest(l),px:WORDS.full})),...(two?[{u:46,px:Math.max(first,rest)}]:[]),{u:50,px:WORDS.mine},{u:0,px:22}]);
}
const span=()=>v.vw/lay.z, stride=(m,side)=>Math.min(Math.max(100,76/lay.z),(span()-14)/across(m,side));
const feet=(id,y)=>y-(id?FO.units[id].r:15)*.85;
function place(side,i,id) {
  const m=game.match, s=side==='mine'?-1:1;
  if (S.tall()) { const c=across(m,side), row=Math.floor(i/c), n=Math.min(c,m.size-row*c); return {x:700+(i%c-(n-1)/2)*stride(m,side),y:feet(id,lay.at.at(side==='mine'?-1-deep(m,side)+row:1+row))}; }
  const per=m.size>7?5:4, col=Math.floor(i/per);
  return {x:700+s*(412-col*76),y:(per>4?322:330)+(i%per)*(per>4?62:74)+col*(per>4?31:37)};
}
function sides(m) {
  const list=[];
  for (const side of ['mine','foe']) m[side].forEach((id,i)=>{
    const theirs=side==='foe'&&m.from[id];
    list.push({key:key(id),id,...place(side,i,id),team:side==='mine'?1:0,words:tag(id),look:'in '+side+(theirs?' raised':'')+(id===picked?' on':''),go:look(id),over:hover(id),say:called(id)+', beats '+beaten(id),hop:side==='mine',done:()=>FO.audio.play('thump')});
  });
  return list;
}
const tint={mine:'#2f86ff',foe:'#ff4a3a',vale:'#8a4dff',camp:'#ffb04a'};
const spot=(side,p)=>({x:p.x,y:p.y+13,w:44,h:19,tint:tint[side]});
// Ground from the first of some rows to the last, with room for the words.
const ground=(first,last,words,col)=>{ const y0=first-50, y1=last+words/lay.z+4; return {x:700,y:(y0+y1)/2,w:span()-14,h:y1-y0,tint:col,zone:true}; };
const seats=m=>['mine','foe'].flatMap(side=>{
  const mine=side==='mine', long=S.tall(), n=deep(m,side), x=mine?326:1074, a=long&&lay.at.at(mine?-1-n:1), b=long&&lay.at.at(mine?-2:n), col=mine||m.captain.name!=='Vale'?tint[side]:tint.vale;
  return [long?ground(a,b,WORDS[side],col):{x,y:446,w:176,h:334,tint:col,zone:true},
    {...(long?{x:700,y:mine?b+4+(WORDS.mine+13)/lay.z:a-52-8/lay.z}:{x,y:265}),look:'d-name '+side,html:mine?`<b>${text(lead())}’s band</b>${meter(m.mine,m.pool.includes(over||picked)?over||picked:null)}`:m.captain.name+'’s side'},
    ...Array.from({length:m.size},(_,i)=>({...spot(side,place(side,i)),tint:col}))];
});
const area=()=>S.tall()?{x0:700-span()/2,x1:700+span()/2,y0:TOP,y1:TOP+lay.h/lay.z}:{x0:222,x1:1240,y0:252,y1:622};
// Vale's people wait at the edge, on phones just out of sight, and fight too.
const boss=m=>[m.captain,...m.aides].map((c,i)=>({key:i?'aide '+c.name:'captain',id:c.id,...(S.tall()?{x:700+i*60,y:-60}:{x:1204,y:446+(i%2?-1:1)*Math.ceil(i/2)*82}),team:0,look:'d-boss',words:i?`<small>${c.name}</small>`:''}));

/* ---------- who sets out ---------- */
function home(first) {
  const panel=el('div','j-panel'), row=el('div','j-heroes'), three=game.sign?J.heroes(game.seed):J.banners(game.seed);
  if (first) scenery=null;
  const card=(i,pic,words)=>{ const b=el('button','j-hero'+(picked===i?' on':'')); b.type='button'; b.append(pic,el('div',null,words)); b.onclick=()=>{ picked=i; FO.audio.unlock(); FO.audio.play('click'); swap(home); }; row.append(b); };
  let note, go_;
  if (!game.sign) {
    panel.append(el('div','j-title','<h1>Vale is coming down the valley</h1><p>His dead have no weaknesses. Only a band that fights as one will stop him. Which banner do you raise?</p>'));
    three.forEach((s,i)=>{ const d=FO.banners.get(G.signs[s].banner); card(i,el('span','j-cloth',FO.bannerArt.icon(d.id,84,true)),`<b>${d.name}</b><p>${coin('+'+s)}Your hero leaves foes ${word(s)}</p>`); });
    const s=three[picked], d=s&&FO.banners.get(G.signs[s].banner);
    note=d?`Whoever strikes the ${word(s)} will be worth more to you. Raised in a battle: ${text(FO.banners.says(d))}`:'Your banner is with you to the end. It decides who fits your band.';
    go_=button('d-go',d?'Raise the '+d.name:'Choose your banner',()=>{ J.carry(game,s); picked=null; save(); FO.audio.play('raise'); swap(home); });
  } else {
    panel.append(el('div','j-title',`<h1>Who carries the ${banner().name}?</h1><p>They never leave you, and every place on the road teaches them something.</p>`));
    three.forEach((h,i)=>card(i,face(h.id,1),`<b>${h.name}</b><span>${text(name(h.id))}</span><p>Beats ${R.prey(h.id).map(k=>icon(k)+kinds[k]).join(' ')}</p>`));
    const h=three[picked];
    note=h?`${text(say(h.id))}${/[.!?]$/.test(say(h.id))?'':'.'} Can become ${next(h.id).join(' ')}`:'Everyone else you meet on the road.';
    go_=button('d-go',h?'Set out as '+h.name:'Choose your hero',()=>{ J.choose(game,h); FO.audio.play('raise'); leaveRoad(()=>go(road,'road')); });
  }
  go_.disabled=picked==null; panel.append(row,el('p','j-note',note),go_);
  if (first) Road.open(box,{land:3,crew:J.heroes(game.seed).map(h=>h.id),boss:J.vale.id,near:2.5},panel); else put(panel);
}
// Change the panel without starting the picture again.
const put=panel=>{ const old=box.querySelector('.j-panel'), same=old.offsetHeight; old.replaceWith(panel); if (panel.offsetHeight!==same) { panel.style.minHeight=same+'px'; } };
const swap=screen=>screen(false);
function leaveRoad(next) { const c=Road.fade(); D.frame=null; next(); if (c) { box.append(c); c.onanimationend=()=>c.remove(); } }

/* ---------- the road ---------- */
// Every place so far, won or lost, and what is still ahead.
function trail(g) {
  const t=el('ol','j-trail');
  for (let i=1;i<=J.LAST;i++) {
    const x=g.log[i-1], now=i===g.n && !x, l=el('li',x?(x.won?'won':'lost'):now?'now':'');
    l.innerHTML=i===J.LAST?'<b>♛</b>':x?`<b>${x.won?'⚑':'✕'}</b>`:'<b></b>'; l.title=x?J.place(x.place).name+(x.won?': you beat ':': lost to ')+x.who:i===J.LAST?'Vale’s Gate':'';
    t.append(l);
  }
  return t;
}
function taunt() {
  const last=game.log.at(-1), x=game.raised.at(-1);
  if (!last) return '';
  if (game.n===J.LAST) return 'The gate is open. Come in.';
  return last.won?`You left the ${name(x.id)} to die. I did not.`:`${last.who} says you run well.`;
}
const stories={1:'First light. Two places ask for help, and there is time for one.',2:'The leaves are down, and Vale is a day closer.',3:'The road goes under water here.',4:'It snows all night. You can see his fires from the pass.',5:'The last night. His gate is over the next hill.',6:'There is no more road.'};
const host=()=>{ const n=game.raised.length; return n?`${n===1?'One of the dead waits':n+' of the dead wait'} at his gate.`:''; };
function road(first) {
  J.open({has:game.has,hero:game.hero});
  const ways=J.fork(game), panel=el('div','j-panel'), row=el('div','j-ways'+(ways.length<2?' one':'')), last=game.n===J.LAST;
  if (first) scenery=null;
  if (last) picked=0;
  const say=taunt(), t=el('div','j-title sky',`<p>${stories[game.n]} ${last?'':host()}</p>`); t.prepend(trail(game));
  ways.forEach((m,i)=>{
    const p=J.place(m.place), b=el('button','j-way'+(picked===i?' on':'')), art=document.createElement('canvas'), l=m.captain, new_=!R.prey(game.hero.id).includes(l.style);
    b.type='button'; art.className='j-art'; art.width=A.W; art.height=A.H; A.paint(art.getContext('2d'),p.id,A.W/2,A.G,1,2.4); b.dataset.land=p.land;
    const folk=el('div','j-folk'); for (const id of (last?m.pool:m.pool.slice()).sort((a,b)=>R.step(b)-R.step(a)||(R.kind(a)<R.kind(b)?-1:1))) folk.append(face(id,1));
    const foes=el('div','j-foe'); foes.append(face(l.id,0),el('p',null,last?m.aides.length?`<b>Vale</b>, with ${and(m.aides.map(a=>`<b>${a.name}</b>`))} at his side`:'<b>Vale</b> stands alone. You beat every lieutenant you met.':`<b>${l.name}</b> ${text(l.tell.replace('Wants','wants'))}`));
    b.append(art,el('h2',null,text(p.name)),el('p','j-news',text(p.news)),foes);
    if (!last) {
      const t=G.lesson[m.teaches], again=G.has(game.hero.id).includes(t), learn=el('p','j-learn'); learn.append(face(m.teaches,1));
      learn.append(el('span',null,`${lead()} learns to ${coin(t)}${does(t).replace('leaves','leave').replace('strikes','strike')}${again?' twice as well':''}<small>${J.evolves(game.n)?'and could become':'halfway to'} ${text(name(m.teaches))}</small>`));
      b.append(learn,el('p','j-prize',new_?`Beat ${l.name} to beat ${icon(l.style)}${kinds[l.style]} from then on`:`${lead()} already beats ${icon(l.style)}${kinds[l.style]}`));
    }
    b.append(folk);
    b.onclick=()=>{ if (picked===i && !last) return; picked=i; FO.audio.unlock(); FO.audio.play('click'); swap(road); };
    row.append(b);
  });
  const p=ways[picked] && J.place(ways[picked].place);
  const walk=button('d-go',last?'Go through the gate':p?'Go to '+p.name.replace(/^The /,'the '):'Which way?',()=>{
    game.match=J.open({...ways[picked],log:[]}); FO.audio.play('march'); leaveRoad(()=>field(arrive,'arrive'));
  });
  walk.disabled=!p; panel.append(row,walk);
  if (first) {
    Road.open(box,{land:J.places.find(p=>p.at===game.n).land,crew:[game.hero.id,...game.band],boss:J.vale.id,near:[2.3,2.6,2.9,3.2,3.5,3.8][game.n-1],host:game.raised.map(x=>x.id)},panel);
    box.append(t); if (say) t.append(el('q','j-taunt',text(say)));
  } else put(panel);
}

/* ---------- arriving ---------- */
const bubble=s=>`<q class="j-bubble">${text(s)}</q>`;
function arrive(first) {
  const m=game.match, p=here(), last=m.n===J.LAST, tall=S.tall();
  quote='';
  const who=last?`The dead have no weaknesses. Only what your band does together counts here, and what ${lead()} has learned.${m.pool.some(id=>m.from[id])?' The friends you let go have come back.':''}`
    :`${m.captain.name} is one of Vale’s lieutenants, and wants ${m.captain.tell.replace('Wants ','')}. You take turns to call people to your side.`;
  show(head(p.name,p.here),foot(null,text(who),button('d-go',last?'Call your friends':'Call for fighters',()=>go(draft,'draft'))));
  const list=[], crowd=m.pool.slice().sort((a,b)=>FO.units[b].r-FO.units[a].r), per=Math.ceil(crowd.length/2), bosses=[m.captain,...m.aides];
  // The two who meet stand face to face, with their people behind them.
  const behind=(i,s)=>tall?last?{x:700+s*(30+(i%4)*39),y:564+Math.floor(i/4)*42+(i%2)*9}:{x:700+s*(34+(i%3)*50),y:572+Math.floor(i/3)*40+(i%3===1?7:0)}:{x:700+s*(196+Math.floor(i/3)*52),y:426+(i%3)*46+(Math.floor(i/3)%2)*14}, face_=s=>({x:700+s*(tall?84:132),y:tall?490:474});
  m.mine.forEach((id,i)=>list.push({key:key(id),id,...(i?behind(i-1,-1):face_(-1)),team:1,words:i?'':`<small class="hero">${text(lead())}</small>`,look:'plain'}));
  bosses.forEach((c,i)=>list.push({key:i?'aide '+c.name:'captain',id:c.id,...(i?behind(i-1,1):face_(1)),team:0,words:(i?'':bubble(c.meet))+`<small class="vile">${c.name}</small>`,look:'plain'}));
  m.foe.forEach((id,i)=>list.push({key:key(id),id,...behind(i+bosses.length-1,1),team:0,look:'plain'}));
  crowd.forEach((id,i)=>{ const row=Math.floor(i/per), n=Math.min(per,crowd.length-row*per); list.push({key:key(id),id,x:700+(i%per-(n-1)/2)*(tall?46:62)+(row%2)*12,y:(tall?302:316)+row*46+((i*7)%5)*3,team:3,face:i%2?1:-1,look:'plain'}); });
  if (first) { stand(list.map(q=>q.team===1?{...q,x:q.x-340}:q)); setTimeout(()=>{ if (view===arrive) stand(list); },260); } else stand(list);
  S.mark([]); S.link([]); S.look(tall?{x0:535,x1:865,y0:118,y1:648}:{x0:400,x1:1000,y0:150,y1:560},first);
}

/* ---------- the draft ---------- */
function crowd(m) {
  const long=S.tall(), n=game.order.length, per=long?4:5, rows=Math.ceil(n/per), dx=long?Math.min(190,(span()-6)/4):108, list=[];
  game.order.forEach((id,i)=>{
    const row=Math.floor(i/per), size=Math.min(per,n-row*per);
    list.push({id,x:700+(i%per-(size-1)/2)*dx,y:long?feet(id,lay.at[2+row]):446+(row-(rows-1)/2)*112+(i%2)*9});
  });
  return list.filter(p=>m.pool.includes(p.id));
}
function draft() {
  const m=game.match, turn=m.turn==='mine'&&!busy, id=over||picked;
  if (game.on!==m.n) {
    const o=Object.keys(R.kinds);
    game.on=m.n; game.order=m.pool.concat(m.log.map(x=>x.id)).sort((a,b)=>o.indexOf(R.kind(a))-o.indexOf(R.kind(b))||(a<b?-1:1));
  }
  scenery.y=S.tall()?130:258;
  const can=picked && m.pool.includes(picked), done=!m.turn, l=m.captain.name;
  const next=done ? button('d-go','To battle',battle)
    : button('d-go',!turn?l+' is choosing':can?'Call '+name(picked):'Your call',()=>choose(picked));
  next.disabled=!done && !(turn && can);
  const hint=done ? `Everyone has chosen a side. ${m.aides.length?and([l,...m.aides.map(a=>a.name)])+' fight':l+' fights'} beside theirs.`
    : m.n===1 && !m.log.length ? `You and ${l} take turns to call someone. Everyone is good against one kind of fighter, and whoever you pass up fights against you.`
    : m.log.length?'Tap a fighter to see what they do.':m.n===J.LAST?'Tap a fighter to see where you met them.':`${l} brought ${m.foe.length>1?m.foe.length+' fighters':'a fighter'} along. Whoever does the most against you today, Vale will raise.`;
  show(head(here().name,done?'Ready to fight':m.pool.length+' still to choose',m),foot(id,hint,next));
  if (S.tall()) phone();
  const list=sides(m).concat(boss(m));
  for (const p of crowd(m)) {
    list.push({key:key(p.id),...p,team:3,face:-1,words:tag(p.id),go:()=>{ if (picked===p.id && turn) choose(p.id); else look(p.id)(); },over:hover(p.id),
      look:'free'+(p.id===picked?' on':'')+(p.id===game.eye?' eye':'')+(m.from[p.id]?' friend':''),say:name(p.id)+', '+one[R.kind(p.id)]+', beats '+beaten(p.id)+known(p.id).map(t=>', '+does(t)).join('')});
  }
  stand(list); S.mark(seats(m)); S.look(area()); threads(id);
  if (m.turn==='foe' && !busy) foeTurn();
}
async function choose(id) {
  const m=game.match;
  if (busy || m.turn!=='mine' || !m.pool.includes(id)) return;
  const wanted=J.pick(m);
  R.take(m,id); m.log.push({side:'mine',id});
  FO.audio.unlock(); FO.audio.play('raise');
  picked=over=null; quote=id===wanted&&m.pool.length?m.captain.mind:''; save();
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
    R.take(m,id); m.log.push({side:'foe',id}); if (picked===id) picked=null;
    const n=m.log.filter(x=>x.side==='foe').length;
    quote=m.captain.lines[n%m.captain.lines.length];
    FO.audio.play('whoosh'); save(); draft();
    if (m.turn==='foe') await wait(700);
  }
  busy=false; if (view===draft) draft();
}

/* ---------- to the battle and back ---------- */
async function battle() {
  const m=game.match, p=here();
  if (busy) return;
  busy=true; picked=over=null; quote=''; scenery.y=262;
  FO.audio.unlock(); FO.audio.play('march');
  D.match={...m,hero:game.hero}; D.foes=R.ranks(m.foe,m.captain,m.aides); D.scene=p.land; D.name=p.name;
  D.title=and([lead(),m.captain.name]).replace(' and ',' against ');
  const crew=R.crew(m.mine), spots=new Map([[m.captain.id,'captain'],...m.aides.map(a=>[a.id,'aide '+a.name])]);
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
  const to={...v.cam}, t0=performance.now();
  (function glide(t) {
    const k=Math.min(1,(t-t0)/450), q=1-(1-k)**3;
    if (FO.march.phase==='fight') return;
    for (const c of ['x','y','z']) v.cam[c]=from[c]+(to[c]-from[c])*q;
    if (k<1) requestAnimationFrame(glide);
  })(t0);
}
FO.on('death',(u,killer)=>{ if (!D.frame && killer?.def) falls.push({id:u.def.id,team:u.team,by:killer.def.id,side:killer.team}); });
function over_(won,s) {
  const m=game.match, seen=new Set(); m.hero=game.hero;
  score.hidden=true; game.manual=!!s.leader; game.kos={}; game.bursts=Object.fromEntries(Object.entries(G.tally.mine).map(([k,x])=>[k,x.n]));
  // Only those who were called count, once each, not whatever rose in the fight.
  for (const f of falls) if (f.side!==f.team && (R.table[f.id]||f.team===0) && !seen.has(f.team+f.id)) { seen.add(f.team+f.id); const by=(f.side?'':'their ')+f.by; game.kos[by]=(game.kos[by]||0)+1; }
  game.won=won; game.was=game.hero.hp; game.taken=J.after(game,m,won,game.kos); game.told=0;
  const stage=m.n===J.LAST?'end':'after'; game.stage=stage; save();
  setTimeout(()=>stage==='end'?go(end):field(after),won?900:1300);
}
D.won=(o,s)=>over_(true,s);
D.lost=(o,s)=>over_(false,s);
const top=ids=>ids.filter(id=>game.kos?.[id]).sort((a,b)=>game.kos[b]-game.kos[a])[0];

/* ---------- what came of it ---------- */
const kinder=id=>`the ${name(id)}`;
function after(first) {
  const m=game.match, h=game.hero, won=game.won, tall=S.tall(), l=m.captain, x=game.taken, k=x[0]&&x[0].kos;
  const list=[], at={x:tall?650:610,y:468}, them={x:tall?760:790,y:462};
  const t=G.lesson[m.teaches], learned=`${coin(t)}<b>${does(t).replace('leaves','leave').replace('strikes','strike')}</b>`, burst=sum(Object.values(game.bursts||{}));
  const lines=[`<p class="j-beat">${won?`${lead()} beats ${icon(l.style)}<b>${kinds[l.style]}</b> from now on, and learned to`:`<b>${l.name} will be waiting at Vale’s Gate.</b> ${lead()} still learned to`} ${learned}. Health ${game.was} <b>→ ${h.hp}</b>.</p>`,
    `<p class="j-beat two">Vale raises ${and(x.map(t=>kinder(t.id)))} you passed up${x.length===1&&k?`, who beat ${k} of yours`:''}.</p>`];
  const seenAll=game.told||!first;
  const f=foot(null,'',button('d-go','Make camp',()=>{ game.told=1; field(camp,'camp'); }));
  f.querySelector('.hint').innerHTML=lines.join(''); f.classList.toggle('told',!!seenAll);
  show(head(won?`${l.name} is beaten`:`${l.name} holds ${here().name.replace(/^The /,'the ')}`,burst?`Your signs burst ${burst} time${burst>1?'s':''}.`:won?here().name:'You get everyone out.',null),f);
  const gem=`<small class="hero">${text(lead())}</small>${badge(h.id)}`;
  const cast=stage=>[
    {key:key(h.id),id:h.id,...at,...(!won&&stage>1?{x:tall?600:480,y:500}:{}),team:1,words:stage||won===false?gem:'<small class="hero">'+text(lead())+'</small>',look:'plain'},
    ...(won&&stage>1?[]:[{key:'captain',id:l.id,...them,...(won&&stage?{x:them.x+260,y:them.y-20}:{}),team:0,words:(stage?'':bubble(won?l.beaten:l.wins))+`<small class="vile">${l.name}</small>`,look:'plain'}]),
    ...x.map((t,i)=>({key:'raised'+i,id:t.id,x:(tall?700:704)+i*(tall?104:70)-(x.length-1)*(tall?52:35),y:360,team:0,words:stage>1?`<small class="vale">${text(name(t.id))}</small>`:'',look:'plain'}))];
  S.mark([]); S.link([]); S.look(tall?{x0:540,x1:860,y0:170,y1:560}:{x0:430,x1:970,y0:170,y1:560},first);
  if (seenAll) { stand(cast(2)); return; }
  stand(cast(0)); h.size>1.01&&won&&(S.unit(key(h.id)).size=h.size-.05);
  const fx=FO.fx, flash=(u,a,b)=>{ if (!u) return; const {x,y}=u, r=u.def.r; fx.pillar(x,y+r*.8,r*2.6,300,a,.8); fx.glow(x,y,r*3.6,b,.9,.7); fx.wave(x,y+r*.8,r*3.4,a,4,.6); fx.sparks(x,y,a,20,190,.06); };
  const step=(ms,f)=>{ beat=setTimeout(()=>{ if (view===after) f(); },ms*(D.pace??1)); };
  step(1300,()=>{
    if (won) { stand(cast(1)); const u=S.unit(key(h.id)); u.size=h.size; flash(u,hue[l.style],'#fff2b8'); FO.audio.play('raise'); }
    f.classList.add('one');
    step(1700,()=>{ stand(cast(2)); x.forEach((t,i)=>flash(S.unit('raised'+i),'#8a4dff','#d9c2ff')); FO.audio.play('whoosh'); f.classList.add('told'); game.told=1; save(); });
  });
}

/* ---------- the camp: who stays, and what they become ---------- */
// The hero first, then up to four more.
const many=()=>1+J.room(game,game.won).seats;
const seat=(i,id)=>{ const n=many(); return S.tall()?{x:700+(i-(n-1)/2)*Math.min(190,(span()-6)/n),y:feet(id,lay.at.at(-2))}:i?n>5?{x:314+((i-1)%3)*96,y:434+Math.floor((i-1)/3)*106}:{x:352+((i-1)%2)*116,y:434+Math.floor((i-1)/2)*106}:{x:410,y:340}; };
function phone2(rest,tiers) {
  box.style.setProperty('--n',many());
  WORDS.seat=Math.max(...[...kept.values(),heroTo||game.hero.id].map(id=>lines(id,Math.min(74,v.vw/many()))+(isHero(id)?14:14)),46);
  const low=[{u:52,px:WORDS.seat},{u:0,px:22}], one={u:Math.min(66,tallest(rest)),px:14}, tree=l=>[one,...l.map(ids=>({u:tallest(ids),px:WORDS.full+6})),...low];
  const all=[{u:tallest(rest.slice(0,4)),px:WORDS.full+4},{u:tallest(rest.slice(4)),px:WORDS.full+4},...low];
  const z=Math.min(stack(all).z,stack(tree(tiers)).z,1);
  return lay=stack(picked?tree(tiers):all,z);
}
function wide(tiers) {
  const a=area(), h=S.room().h, z=Math.min(v.vw/(a.x1-a.x0),h/(a.y1-a.y0)), rows=[{u:44,px:30},...tiers.map(ids=>({u:tallest(ids),px:48}))];
  return lay=spread(rows,h,z,(a.y0+a.y1)/2-h/2/z,h-sum(rows.map(r=>r.px+r.u*z)));
}
// The two who could be next, so a path can be chosen with both in mind.
function ahead() {
  const row=el('div','d-next'), next=J.fork({...game,n:game.n+1});
  if (next[0].captain.name==='Vale') { const d=el('div',null,'<p>Next<b class="vale">Vale</b>No weaknesses</p>'); d.prepend(face(J.vale.id,0)); row.append(d); return row; }
  next.forEach((m,i)=>{ const c=m.captain, d=el('div',null,`<p>${i?'or':'Next'}<b>${c.name}</b>Wants ${icon(c.style)}<span>${kinds[c.style]}</span></p>`); d.prepend(face(c.id,0)); row.append(d); });
  return row;
}
const tired=id=>game.rest.includes(key(id)) && R.next(id).length>0 && !isHero(id);
function camp(first) {
  const m=game.match, H=game.hero, long=S.tall(), forms=J.can(game,H.id), room=J.room(game,game.won), one_=n=>n===1?'One':n===2?'Two':n===3?'Three':n===4?'Four':'Five';
  if (first) {
    kept=new Map(); heroTo=forms.length?null:H.id; box.classList.add('camp'); scenery={id:here().id,y:long?130:258};
    if (!heroTo) { picked=H.id; aim=forms.length===1?forms[0]:null; }
  }
  const squad=m.mine.filter(x=>!isHero(x)), staying=[...kept.keys()], rest=(heroTo?[]:[H.id]).concat(squad.filter(x=>!kept.has(x)));
  const mineNow=!!picked&&isHero(picked), here_=picked&&!mineNow&&kept.has(picked), grew=[...kept].filter(([a,b])=>a!==b).length, left=room.evolve-grew, seats=room.seats-staying.length;
  // Everybody as they will be tomorrow, and the forms they could take tonight.
  G.book={...m.has,[key(H.id)]:game.has[key(H.id)]}; maybe={};
  kept.forEach((to,id)=>{ if (to!==id) G.book[key(id)]=[...J.has(m,id),G.lesson[to]]; });
  const ways=!picked?[]:mineNow?forms:J.can(game,picked);
  const can=left+(here_&&kept.get(picked)!==picked?1:0)>0;
  if (picked && !mineNow) { maybe[picked]=J.has(m,picked); ways.forEach(x=>{ maybe[x]=[...J.has(m,picked),G.lesson[x]]; }); }
  const full=picked&&!mineNow&&!here_&&seats<1, back=()=>{ picked=aim=null; camp(); };
  const stay=()=>{ if (full || !aim || aim!==picked&&!mineNow&&!can) return; const up=aim!==picked; if (mineNow) heroTo=aim; else kept.set(picked,aim); FO.audio.play(up?'win':'raise'); picked=aim=over=null; camp(); };
  const star=top(m.mine), who=over||aim||picked, buttons=[];
  if (picked) {
    const same=here_&&kept.get(picked)===aim, b=button('d-go',same?'Let them go':full?'No room for more':!aim?`What does ${lead()} become?`:aim===picked&&!mineNow?'Keep them as they are':!can&&!mineNow?'No one else can evolve tonight':'Become '+name(aim),same?()=>{ kept.delete(picked); back(); }:stay);
    b.disabled=!!full||!aim||!same&&aim!==picked&&!mineNow&&!can; buttons.push(b); if (!mineNow||heroTo) buttons.push(button('d-back','Back',back));
  } else buttons.push(button('d-go',heroTo?'Back on the road':`Choose what ${lead()} becomes`,()=>{
    if (!heroTo) { picked=H.id; return camp(); }
    J.leave(game,m,heroTo,[...kept]); game.match=null; maybe={}; FO.audio.play('march'); go(road,'road');
  }));
  const hint=game.n===1?`Every star teaches a fighter one thing, for good. ${coin('+fire')}A full disc leaves a sign on a foe. ${coin('!fire')}An empty ring makes it burst, if somebody else left it. Every burst of a sign hits harder than the last.`
    :`${seats>0?`${one_(seats)} more can stay`:'Everyone has a place'}, and ${left>0?`${one_(left).toLowerCase()} more can evolve`:'nobody else can evolve'} tonight. Whoever you let go will come to the gate as you left them.${star?` ${text(called(star))} did the most today, beating ${game.kos[star]}.`:''}`;
  const f=foot(who,hint,...buttons), d=f.querySelector('.d-say');
  if (who && tired(who)) d.append(el('p','j-tired','Needs a battle before evolving again.'));
  show(head('Camp',mineNow&&!heroTo?`${lead()} has grown. What now?`:`${one_(room.seats)} can stay, ${one_(room.evolve).toLowerCase()} can evolve`,null,ahead()),f);
  const tiers=ways.length?[ways]:[];
  if (long) phone2(rest,tiers); else wide(tiers);
  const width=long?span():600, mid=long?700:850, list=[], links=[], band=[heroTo||H.id,...kept.values()];
  const goTo=id=>()=>{ picked=id; aim=isHero(id)?heroTo&&heroTo!==H.id?heroTo:forms.length===1?forms[0]:null:kept.get(id)||id; if (isHero(id)&&!forms.length) aim=id; FO.audio.play('click'); camp(); };
  if (heroTo) list.push({key:key(H.id),id:heroTo,...seat(0,heroTo),team:1,hop:true,words:tag(heroTo,'',band),look:'free in'+(mineNow?' on':''),go:forms.length?goTo(H.id):()=>{ over=over===heroTo?null:heroTo; picked=null; camp(); },over:hover(heroTo),say:lead()});
  staying.forEach((x,i)=>{ const to=kept.get(x); list.push({key:key(x),id:to,...seat(1+i,to),team:1,hop:true,words:tag(to,'',band),look:'free in'+(x===picked?' on':''),go:goTo(x),over:hover(to),say:name(to)+', staying'}); });
  rest.forEach((x,i)=>{
    const n=picked?rest.length:i<4?Math.min(4,rest.length):rest.length-4, j=picked||i<4?i:i-4, off=j-(n-1)/2;
    const at=picked?{x:mid+off*Math.min(long?80:92,width/(n+.3)),y:feet(x,lay.at[0])}:{x:mid+off*Math.min(120,width/4.3),y:long?feet(x,lay.at[i<4?0:1]):400+(i<4?0:124)};
    list.push({key:key(x),id:x,...at,team:1,words:tag(x,'',band),look:'free'+(picked?' row':'')+(x===picked?' on':'')+(!isHero(x)&&seats<1?' shut':''),over:hover(x),say:called(x),go:goTo(x)});
  });
  ways.forEach((x,i)=>{
    const to='to '+x;
    list.push({key:to,id:x,x:mid+(i-(ways.length-1)/2)*Math.min(150,width/ways.length),y:feet(x,lay.at[1]),team:3,words:tag2(x,band,ways.length>3),look:'free path'+(x===aim?' on':'')+(can||mineNow?'':' shut'),over:hover(x),say:'Become '+name(x)+', beats '+beaten(x)+', '+does(G.lesson[x]),
      go:()=>{ if (x===aim) stay(); else { aim=x; FO.audio.play('click'); camp(); } }});
    links.push({from:key(picked),to,look:x===aim?'gold':'path'});
  });
  stand(list); S.look(area(),first); S.link(links);
  S.mark([long?ground(lay.at.at(-2),lay.at.at(-2),WORDS.seat,tint.camp):{x:410,y:446,w:many()>5?312:270,h:334,tint:tint.camp,zone:true},
    {...(long?{x:700,y:lay.at.at(-2)+4+(WORDS.seat+13)/lay.z}:{x:410,y:265}),look:'d-name mine',html:`<b>With ${text(lead())}</b>${meter(band,null)}`},...Array.from({length:many()},(_,i)=>({...spot('camp',seat(i)),tint:i?tint.camp:'#ffe08a'}))]);
}
// A form not taken yet, with what it would teach set apart.
const tag2=(id,band,many_)=>{ const t=G.lesson[id]; return `<small${name(id).length>12||many_?' class="long"':''}>${text(name(id))}${stars(id)}</small><span class="j-b">${gate()&&!isHero(id)?'':`<span class="d-vs">${icon(R.kind(id))}<u></u>${prey(id)}</span>`}${isHero(id)&&game.hero.seen.includes(id)?'':'<b>+</b>'}${coin(t,1,partners(id,t,band).length?'':'dim')}</span>`; };

/* ---------- the end ---------- */
function reasons() {
  const m=game.match, H=game.hero, out=[], k=game.kos||{}, by=[...m.foe,m.captain.id,...m.aides.map(a=>a.id)].filter(id=>k['their '+id]).sort((a,b)=>k['their '+b]-k['their '+a])[0];
  if (game.won) {
    const best=top(m.mine), old=m.pool.concat(m.mine).filter(id=>m.from[id]&&m.mine.includes(id));
    if (k[H.id]) out.push(`${lead()} beat ${k[H.id]} of them in the last battle.`);
    if (best && !isHero(best)) out.push(`The ${name(best)} did the most, beating ${k[best]}.`);
    if (old.length) out.push(`${old.length===1?`The ${name(old[0])}`:`${old.length} old friends`} came back for the last battle, and stayed.`);
  } else {
    if (by) out.push(m.from[by]?`The ${name(by)} you passed up at ${m.from[by].replace(/^The /,'the ')} beat ${k['their '+by]} of yours.`:by===m.captain.id?`Vale beat ${k['their '+by]} of yours.`:`${m.aides.find(a=>a.id===by)?.name||'The '+name(by)} beat ${k['their '+by]} of yours.`);
    if (m.aides.length) out.push(`You never beat ${and(m.aides.map(a=>a.name))}, so ${m.aides.length>1?'they were':a1(m)+' was'} there at the end.`);
    const idle=m.mine.filter(x=>!split(known(x)).some(([t])=>partners(x,t,m.mine).length));
    if (idle.length) out.push(`${idle.length===1?`The ${text(name(idle[0]))} had`:`${idle.length} of your nine had`} nobody to work with.`);
  }
  const l=Object.entries(game.bursts||{}).sort((a,b)=>b[1]-a[1]), all=sum(l.map(x=>x[1]));
  if (all) out.push(`Your signs burst ${all} times, ${l.length>1?`${l[0][1]} of them`:'all of them'} ${word(l[0][0])}.`); else {
    out.push('Not one sign burst in the last battle.');
  }
  return out;
}
const a1=m=>m.aides[0].name;
function end(first) {
  const m=game.match, H=game.hero, won=game.won, panel=el('div','j-panel end'), t=el('div','j-title',`<h1>${won?'Vale is gone':'Vale has the valley'}</h1><p>${won?`${lead()} the ${text(name(H.id))} walks home, and nobody walks alone.`:`${lead()} got as far as the gate. Now there is one more in his army.`}</p>`);
  scenery=null; t.prepend(trail({...game,n:0}));
  const list=el('ul','j-why',reasons().map(x=>`<li>${text(x)}</li>`).join(''));
  panel.append(t,list,button('d-go','Set out again',()=>{ leaveRoad(start); }));
  if (first) {
    Road.open(box,won?{land:3,crew:m.mine,boss:null}:{land:5,crew:[],boss:J.vale.id,near:3.4,host:[...m.foe.slice(0,4),H.id]},panel);
    if (!won) box.append(el('q','j-taunt last',text(J.vale.wins)));
    FO.audio.play(won?'win':'lose');
  }
}

load();
// What the leader's button says before a fight: the hero's name, and the health
// they will really have once it starts (R.rally).
D.called=u=>isHero(u.def.id)?lead():'';
D.health=u=>isHero(u.def.id)?game.hero.hp:Math.round(R.health(u.def.id));
D.debug={get game(){return game;},set game(g){game=g;R.hero=g.hero;},go,field,screens:{home,road,arrive,draft,after,camp,end}};
if (!game) start();
else if (game.stage==='home') go(home);
else if (game.stage==='road') go(road);
else if (game.stage==='end') go(end);
else field({arrive,draft,after,camp}[game.stage]);
})(window.FO);
