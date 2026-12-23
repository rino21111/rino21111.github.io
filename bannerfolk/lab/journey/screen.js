// The rough journey's screens: who sets out, the road, arriving at a place, the
// draft there, what came of the battle, the camp, and the end. All but the road
// stand on the battlefield (lab/draft/stage.js). The battle is the game's own.
(function (FO) {
'use strict';
const R=FO.draftRules, J=FO.journeyRules, S=FO.draftStage, A=FO.journeyPlaces, Road=FO.journeyRoad, D=FO.draft;
const w=FO.world, v=FO.view, box=document.getElementById('draft'), KEY='bannerfolk.journey.1';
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
    const g=JSON.parse(localStorage.getItem(KEY)), known=l=>l.every(id=>R.table[id]);
    if (g.stage==='home') return;
    if (known([g.hero.id,...g.band,...g.raised.map(x=>x.id),...g.friends.map(x=>x.id)]) && (!g.match || known([...g.match.mine,...g.match.foe,...g.match.pool]))) game=g;
  } catch (_) { /* A new journey, then. */ }
  if (game) { R.hero=game.hero; if (game.match) game.match.hero=game.hero; }
}
const here=()=>J.place(game.match.place);
function start() { R.hero=null; game={...J.begin(Math.floor(Math.random()*2**31)),stage:'home'}; go(home); }
// Every screen starts from a clear box.
function go(screen,stage) {
  picked=over=aim=null; quote=''; view=screen; busy=false;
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
  return under.call(this,c,...rest);
};
const key2=id=>R.table[id]?key(id):null;
// Everyone to their place, the hero a little larger than the others.
function stand(list) {
  S.stand(list);
  for (const p of list) if (p.team===1 && isHero(p.id)) S.unit(p.key).size=game.hero.size;
}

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
const future=id=>{ const l=R.paths(id); return l.length?`<p class="d-grow">Can become ${l.map(x=>`<span>${text(name(x))}${prey(x)}</span>`).join(' ')}</p>`:''; };
const kindly=id=>{ const l=R.prey(id), miss=Object.keys(R.kinds).filter(k=>!l.includes(k)); return miss.length<3?(miss.length?`Beats all but ${and(miss.map(k=>`<span>${icon(k)}${kinds[k]}</span>`))}`:'Beats every kind there is'):`Beats ${and(l.map(p=>`<span>${icon(p)}${kinds[p]}</span>`))}`; };
// The one being looked at, large, with who they beat and who beats them.
function foot(id,hint,...buttons) {
  const f=el('footer','d-foot'), m=game.match, grow=game.stage==='draft' && !m.foe.includes(id) && !isHero(id);
  if (id) {
    const theirs=m.foe.includes(id), others=game.stage==='camp'?[]:theirs?m.mine:m.foe, k=R.kind(id), pic=el('div','d-hero k-'+k);
    const good=others.filter(x=>R.beats(id,x)), bad=others.filter(x=>R.beats(x,id)), from=game.stage==='draft'&&m.from[id];
    pic.append(face(id,theirs?0:1));
    f.append(pic,el('div','d-say',`<h3>${isHero(id)?text(lead())+'<small>'+text(name(id))+'</small>':text(name(id))}${shine(id)}</h3><p class="d-who"><span class="d-is">${icon(k)}${one[k]}</span>${kindly(id)}</p>`+
      (from?`<p class="d-from">${theirs?'You passed them up at':'Fought beside you at'} ${text(from)}.</p>`:'')+
      (good.length||bad.length?`<p class="d-now">${good.length?`<span class="up">Beats ${text(names(good))}.</span> `:''}${bad.length?`<span class="down">${text(names(bad))} beat${bad.length>1?'':'s'} them.</span>`:''}</p>`:from||grow&&R.paths(id).length?'':`<p>${text(say(id))}</p>`)+(grow&&!from?future(id):'')));
  } else f.append(el('div','d-say hint',`<p>${hint}</p>`));
  const b=el('div','d-acts'); b.append(...buttons); f.append(b);
  return f;
}
function show(h,f) { box.querySelector('.d-head')?.remove(); box.querySelector('.d-foot')?.remove(); if (h) box.append(h); if (f) box.append(f); }
function threads(id) {
  const m=game.match;
  if (!id) return S.link([]);
  const others=m.foe.includes(id)?m.mine:m.foe;
  S.link(others.flatMap(x=>[R.beats(id,x)&&{from:key(id),to:key(x),look:'up'},R.beats(x,id)&&{from:key(x),to:key(id),look:'down'}].filter(Boolean)));
}
const badge=id=>`<span class="d-vs${R.prey(id).length>3?' many':R.prey(id).length>2?' three':''}">${icon(R.kind(id))}<u></u>${prey(id)}</span>`;
const tag=(id,more='')=>`<small${isHero(id)?' class="hero"':name(id).length>12?' class="long"':''}>${text(called(id))}${stars(id)}</small>${badge(id)}${more}`;
const look=id=>()=>{ picked=id; refresh(); };
const hover=id=>on=>{ over=on?id:over===id?null:over; clearTimeout(hover.t); hover.t=setTimeout(refresh,on?0:60); };

/* ---------- where everyone stands ---------- */
// Phones are planned from top to bottom: rows of fighters, each with room for
// the tallest one in it and for the words under their feet, which do not shrink
// with the field. The field is then as large as fits.
const TOP=140, WORDS={full:40,badge:23,cost:22,all:60,seat:40};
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
// A side of more than seven stands in two rows.
const deep=m=>m.size>7?2:1, across=m=>deep(m)>1?5:m.size;
function phone() {
  const m=game.match, rows=[], n=deep(m);
  for (let i=0;i<game.order.length;i+=4) rows.push(game.order.slice(i,i+4));
  // Those who beat three kinds need two lines in a squad.
  WORDS.badge=game.order.concat(m.mine,m.foe).some(id=>R.prey(id).length>2)?36:23;
  const side=u=>Array.from({length:n},(_,i)=>({u,px:WORDS.badge+(i===n-1&&u===46?7:0)}));
  return lay=stack([{u:0,px:17},...side(46),...rows.map(l=>({u:tallest(l),px:WORDS.full})),...side(50),{u:0,px:17}]);
}
const span=()=>v.vw/lay.z, stride=m=>Math.min(100,(span()-14)/across(m));
const feet=(id,y)=>y-(id?FO.units[id].r:15)*.85;
function place(side,i,id) {
  const m=game.match, s=side==='mine'?-1:1;
  if (S.tall()) { const c=across(m), row=Math.floor(i/c), n=Math.min(c,m.size-row*c); return {x:700+(i%c-(n-1)/2)*stride(m),y:feet(id,lay.at.at(side==='mine'?-1-deep(m)+row:1+row))}; }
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
  const mine=side==='mine', long=S.tall(), n=deep(m), x=mine?326:1074, a=long&&lay.at.at(mine?-1-n:1), b=long&&lay.at.at(mine?-2:n), col=mine||m.captain.name!=='Vale'?tint[side]:tint.vale;
  return [long?ground(a,b,WORDS.badge,col):{x,y:446,w:176,h:334,tint:col,zone:true},
    {...(long?{x:700,y:mine?b+4+(WORDS.badge+11)/lay.z:a-52-8/lay.z}:{x,y:265}),look:'d-name '+side,text:mine?lead()+'’s band':m.captain.name+'’s side'},
    ...Array.from({length:m.size},(_,i)=>({...spot(side,place(side,i)),tint:col}))];
});
const area=()=>S.tall()?{x0:700-span()/2,x1:700+span()/2,y0:TOP,y1:TOP+lay.h/lay.z}:{x0:222,x1:1240,y0:252,y1:622};
// Vale's people wait at the edge, on phones just out of sight, and fight too.
const boss=m=>[m.captain,...m.aides].map((c,i)=>({key:i?'aide '+c.name:'captain',id:c.id,...(S.tall()?{x:700+i*60,y:-60}:{x:1204,y:446+(i%2?-1:1)*Math.ceil(i/2)*82}),team:0,look:'d-boss',words:i?`<small>${c.name}</small>`:''}));

/* ---------- who sets out ---------- */
function home(first) {
  const three=J.heroes(game.seed), panel=el('div','j-panel'), row=el('div','j-heroes');
  if (first) scenery=null;
  panel.append(el('div','j-title','<h1>Vale is coming down the valley</h1><p>He is a necromancer, and he raises everyone he finds alone. Who goes to stop him?</p>'));
  three.forEach((h,i)=>{
    const b=el('button','j-hero'+(picked===i?' on':'')); b.type='button';
    b.append(face(h.id,1),el('div',null,`<b>${h.name}</b><span>${text(name(h.id))}</span><p>Beats ${R.prey(h.id).map(k=>icon(k)+kinds[k]).join(' ')}</p>`));
    b.onclick=()=>{ picked=i; FO.audio.unlock(); FO.audio.play('click'); swap(home); };
    row.append(b);
  });
  const h=three[picked], set=button('d-go',h?'Set out as '+h.name:'Choose your hero',()=>{ J.choose(game,h); FO.audio.play('raise'); game.ways=null; leaveRoad(()=>go(road,'road')); });
  set.disabled=!h; panel.append(row,el('p','j-note',h?`${text(say(h.id))} ${h.name} stays with you to the end, and grows with every battle.`:'Your hero never leaves you. Everyone else you meet on the road.'),set);
  if (first) Road.open(box,{land:3,crew:three.map(h=>h.id),boss:J.vale.id,near:2.5},panel); else put(panel);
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
function road(first) {
  const ways=J.fork(game), panel=el('div','j-panel'), row=el('div','j-ways'+(ways.length<2?' one':'')), last=game.n===J.LAST;
  if (first) scenery=null;
  if (last) picked=0;
  const say=taunt(), t=el('div','j-title sky',`<p>${stories[game.n]}</p>`); t.prepend(trail(game));
  ways.forEach((m,i)=>{
    const p=J.place(m.place), b=el('button','j-way'+(picked===i?' on':'')), art=document.createElement('canvas'), l=m.captain, new_=!R.prey(game.hero.id).includes(l.style);
    b.type='button'; art.className='j-art'; art.width=A.W; art.height=A.H; A.paint(art.getContext('2d'),p.id,A.W/2,A.G,1,2.4); b.dataset.land=p.land;
    const folk=el('div','j-folk'); for (const id of (last?m.pool:m.pool.slice()).sort((a,b)=>R.step(b)-R.step(a)||(R.kind(a)<R.kind(b)?-1:1))) folk.append(face(id,1));
    const foes=el('div','j-foe'); foes.append(face(l.id,0),el('p',null,last?m.aides.length?`<b>Vale</b>, with ${and(m.aides.map(a=>`<b>${a.name}</b>`))} at his side`:'<b>Vale</b> stands alone. You beat every lieutenant you met.':`<b>${l.name}</b> ${text(l.tell.replace('Wants','wants'))}`));
    b.append(art,el('h2',null,text(p.name)),el('p','j-news',text(p.news)),foes);
    if (!last) b.append(el('p','j-prize',new_?`Beat ${l.name}, and ${lead()} learns to beat ${icon(l.style)}${kinds[l.style]}`:`${lead()} already beats ${icon(l.style)}${kinds[l.style]}, and gets stronger`));
    b.append(folk);
    b.onclick=()=>{ if (picked===i && !last) return; picked=i; FO.audio.unlock(); FO.audio.play('click'); swap(road); };
    row.append(b);
  });
  const p=ways[picked] && J.place(ways[picked].place);
  const walk=button('d-go',last?'Go through the gate':p?'Go to '+p.name.replace(/^The /,'the '):'Which way?',()=>{
    game.match={...ways[picked],log:[]}; FO.audio.play('march'); leaveRoad(()=>field(arrive,'arrive'));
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
  const who=last?`Vale has ${m.foe.length} fighters you passed up on the way. ${m.pool.some(id=>m.from[id])?'The friends you let go have come back for you. ':''}Call to them before he does.`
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
    list.push({id,x:700+(i%per-(size-1)/2)*dx,y:long?feet(id,lay.at[1+deep(m)+row]):446+(row-(rows-1)/2)*112+(i%2)*9});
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
      look:'free'+(p.id===picked?' on':'')+(p.id===game.eye?' eye':'')+(m.from[p.id]?' friend':''),say:name(p.id)+', '+one[R.kind(p.id)]+', beats '+beaten(p.id)});
  }
  stand(list); S.mark(seats(m)); S.look(area()); threads(id);
  if (m.turn==='foe' && !busy) foeTurn();
}
const pick=(m,style)=>R.pick(style,m.pool,m.foe,m.mine,undefined,m.size);
async function choose(id) {
  const m=game.match;
  if (busy || m.turn!=='mine' || !m.pool.includes(id)) return;
  const wanted=pick(m,m.captain.style);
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
    const id=pick(m,m.captain.style), others=R.shuffle(m.pool.filter(x=>x!==id),Math.random).slice(0,2);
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
  if (game.banner) Object.assign(now,{banner:game.banner,leader:game.manual===false?null:first.uid});
  const from={...S.camera};
  falls=[]; busy=false; view=null;
  S.close(); box.hidden=true; box.classList.remove('leaving'); D.wait=false;
  if (!FO.march.active) w.mode='edit';
  FO.march.play(now);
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
  game.banner=s.banner; game.manual=!!s.leader; game.kos={};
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
  const lines=won?[`<p class="j-beat">${icon(l.style)}${lead()} takes ${l.name}’s ${l.prize}, and <b>beats ${kinds[l.style]}</b>${oldPrey(h).includes(l.style)?' even harder than before':' from now on'}. Health ${game.was} <b>→ ${h.hp}</b>.</p>`]
    :[`<p class="j-beat">${lead()} gets away. <b>${l.name} will be waiting at Vale’s Gate.</b></p>`];
  lines.push(`<p class="j-beat two">Vale raises ${and(x.map(t=>kinder(t.id)))} you passed up${x.length===1&&k?`, who beat ${k} of yours`:''}. You will meet again.</p>`);
  const seenAll=game.told||!first;
  const f=foot(null,'',button('d-go','Make camp',()=>{ game.told=1; field(camp,'camp'); }));
  f.querySelector('.hint').innerHTML=lines.join(''); f.classList.toggle('told',!!seenAll);
  show(head(won?`${l.name} is beaten`:`${l.name} holds ${here().name.replace(/^The /,'the ')}`,won?here().name:'You get everyone out.',null),f);
  const gem=`<small class="hero">${text(lead())}</small>${badge(h.id)}`;
  const cast=stage=>[
    {key:key(h.id),id:h.id,...at,...(!won&&stage>1?{x:tall?590:480,y:500}:{}),team:1,words:stage||won===false?gem:'<small class="hero">'+text(lead())+'</small>',look:'plain'},
    ...(won&&stage>1?[]:[{key:'captain',id:l.id,...them,...(won&&stage?{x:them.x+260,y:them.y-20}:{}),team:0,words:(stage?'':bubble(won?l.beaten:l.wins))+`<small class="vile">${l.name}</small>`,look:'plain'}]),
    ...x.map((t,i)=>({key:'raised'+i,id:t.id,x:(tall?700:704)+i*70-(x.length-1)*35,y:360,team:0,words:stage>1?`<small class="vale">${text(name(t.id))}</small>`:'',look:'plain'}))];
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
// What the hero beat before anything they learned.
const oldPrey=h=>{ const keep=R.hero; R.hero=null; const l=R.prey(h.id); R.hero=keep; return l; };

/* ---------- the camp: who stays, and what they become ---------- */
// The hero first, then up to four more.
const many=()=>1+J.room(game,game.won).seats;
const seat=(i,id)=>{ const n=many(); return S.tall()?{x:700+(i-(n-1)/2)*Math.min(190,(span()-6)/n),y:feet(id,lay.at.at(-2))}:i?{x:352+((i-1)%2)*116,y:434+Math.floor((i-1)/2)*106}:{x:410,y:340}; };
function phone2(rest,tiers) {
  const hero=R.prey(game.hero.id).length>3; WORDS.seat=hero?54:44;
  const low=[{u:52,px:WORDS.seat},{u:0,px:17}], one={u:Math.min(66,tallest(rest)),px:WORDS.cost}, tree=l=>[one,...l.map(ids=>({u:tallest(ids),px:ids.some(id=>R.prey(id).length>3)?56:WORDS.full+4})),...low];
  const all=[{u:tallest(rest.slice(0,4)),px:WORDS.all+(hero?14:0)},{u:tallest(rest.slice(4)),px:WORDS.all},...low];
  const z=Math.min(stack(all).z,stack(tree([[],[],[]])).z,stack(tree(tiers)).z,1);
  return lay=stack(picked?tree(tiers):all,z);
}
function wide(tiers) {
  const a=area(), h=S.room().h, z=Math.min(v.vw/(a.x1-a.x0),h/(a.y1-a.y0)), rows=[{u:44,px:46},...tiers.map(ids=>({u:tallest(ids),px:48}))];
  return lay=spread(rows,h,z,(a.y0+a.y1)/2-h/2/z,h-sum(rows.map(r=>r.px+r.u*z)));
}
const spare=()=>J.room(game,game.won).budget-sum([...kept.keys()].map(R.cost));
// The two who could be next, so a path can be chosen with both in mind.
function ahead() {
  const row=el('div','d-next'), next=J.fork({...game,n:game.n+1});
  if (next[0].captain.name==='Vale') { const d=el('div',null,'<p>Next<b class="vale">Vale</b>Answers<span> you</span></p>'); d.prepend(face(J.vale.id,0)); row.append(d); return row; }
  next.forEach((m,i)=>{ const c=m.captain, d=el('div',null,`<p>${i?'or':'Next'}<b>${c.name}</b>Wants ${icon(c.style)}<span>${kinds[c.style]}</span></p>`); d.prepend(face(c.id,0)); row.append(d); });
  return row;
}
function camp(first) {
  const m=game.match, H=game.hero, long=S.tall();
  if (first) { kept=new Map(); heroTo=R.paths(H.id).length?null:H.id; if (!heroTo) picked=H.id; box.classList.add('camp'); scenery={id:here().id,y:long?130:258}; }
  const left=spare(), squad=m.mine.filter(x=>!isHero(x)), staying=[...kept.keys()], room=J.room(game,game.won), rest=(heroTo?[]:[H.id]).concat(squad.filter(x=>!kept.has(x)));
  const mineNow=picked&&isHero(picked), next=picked?R.paths(picked):[], full=picked&&!mineNow&&!kept.has(picked)&&(R.cost(picked)>left||staying.length>=room.seats);
  const back=()=>{ picked=aim=null; camp(); };
  const stay=()=>{ if (full || !aim) return; if (mineNow) heroTo=aim; else kept.set(picked,aim); FO.audio.play('win'); picked=aim=over=null; camp(); };
  const star=top(m.mine), who=over||aim||picked, buttons=[];
  if (picked) {
    const have=mineNow?heroTo:kept.get(picked), b=button('d-go',have===aim&&aim&&!mineNow?'Let them go':full?(staying.length>=room.seats?'No room left':'Costs too much'):!aim?(mineNow?`What does ${lead()} become?`:'Choose a path'):aim===picked?(mineNow?'Done':'Keep '+name(aim)):'Become '+name(aim),
      have===aim&&aim&&!mineNow?()=>{ kept.delete(picked); back(); }:stay);
    b.disabled=full||!aim; buttons.push(b); if (!mineNow||heroTo) buttons.push(button('d-back','Back',back));
  } else {
    const b=button('d-go',heroTo?'Back on the road':`Choose ${lead()}’s path`,()=>{ if (!heroTo) { picked=H.id; return camp(); } J.leave(game,m,heroTo,[...kept.values()]); game.match=null; FO.audio.play('march'); go(road,'road'); }); buttons.push(b);
  }
  const hint=`Tap whoever should come with you, and choose what they become. They cost one for every ★ they’ll have. The others go home${game.n>1?'':', but you may see them again'}.${star&&!isHero(star)?` ${text(name(star))} did the most, beating ${game.kos[star]}.`:star?` ${lead()} beat ${game.kos[star]} today.`:''}`;
  show(head('Camp',mineNow&&!heroTo?`${lead()} has grown. What next?`:'Who comes with you?',null,ahead()),foot(who,hint,...buttons));
  const tiers=[]; for (let l=next;l.length;l=l.flatMap(R.paths)) tiers.push(l);
  if (long) phone2(rest,tiers); else wide(tiers);
  const width=long?span():600, mid=long?700:850, list=[], links=[], ok=id=>isHero(id)||!(R.cost(id)>left||staying.length>=room.seats);
  const goTo=id=>()=>{ picked=id; aim=isHero(id)?heroTo:kept.get(id)||null; if (!R.paths(id).length) aim=id; FO.audio.play('click'); camp(); };
  if (heroTo) list.push({key:key(H.id),id:heroTo,...seat(0,heroTo),team:1,hop:true,words:tag(heroTo),look:'free'+(mineNow?' on':''),go:goTo(H.id),over:hover(heroTo),say:lead()});
  staying.forEach((x,i)=>{ const to=kept.get(x); list.push({key:key(x),id:to,...seat(1+i,to),team:1,hop:true,words:tag(to),look:'free'+(x===picked?' on':''),go:goTo(x),over:hover(to),say:name(to)+', staying'}); });
  rest.forEach((x,i)=>{
    const n=picked?rest.length:i<4?Math.min(4,rest.length):rest.length-4, j=picked||i<4?i:i-4, off=j-(n-1)/2;
    const at=picked?{x:mid+off*Math.min(long?80:92,width/(n+.3)),y:feet(x,lay.at[0])}:{x:mid+off*Math.min(120,width/4.3),y:long?feet(x,lay.at[i<4?0:1]):400+(i<4?0:124)};
    list.push({key:key(x),id:x,...at,team:1,words:tag(x,isHero(x)?'<em class="cost">★</em>':`<em class="cost"><span>Costs </span>${R.cost(x)}★</em>`),look:'free'+(picked?' row':'')+(x===picked?' on':'')+(ok(x)?'':' shut'),over:hover(x),say:called(x)+(isHero(x)?'':', costs '+R.cost(x)),go:goTo(x)});
  });
  next.forEach((x,i)=>{
    const at=mid+(i-(next.length-1)/2)*Math.min(150,width/next.length);
    let from=key(picked), deepest=0;
    for (let y=x;y;y=R.paths(y)[0]) {
      const near=y===x, to='to '+y;
      list.push({key:to,id:y,x:at,y:feet(y,lay.at[1+deepest]),team:3,words:`<small${name(y).length>12?' class="long"':''}>${text(name(y))}${stars(y)}</small>${badge(y)}`,look:near?'free path'+(x===aim?' on':''):'free later',over:hover(y),say:(near?'Become ':'Later ')+name(y)+', beats '+beaten(y),
        go:()=>{ if (near && x===aim) stay(); else { aim=x; FO.audio.play('click'); camp(); } }});
      links.push({from,to,look:x===aim?'gold':'path'}); from=to; deepest++;
    }
  });
  stand(list); S.look(area(),first); S.link(links);
  S.mark([long?ground(lay.at.at(-2),lay.at.at(-2),WORDS.seat,tint.camp):{x:410,y:446,w:270,h:334,tint:tint.camp,zone:true},
    {...(long?{x:700,y:lay.at.at(-2)+4+(WORDS.seat+11)/lay.z}:{x:410,y:265}),look:'d-name mine',text:`With ${lead()} · ${left} of ${room.budget}★ left`},...Array.from({length:many()},(_,i)=>({...spot('camp',seat(i)),tint:i?tint.camp:'#ffe08a'}))]);
}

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
    const pairs=(a,b)=>a.reduce((n,x)=>n+b.filter(y=>R.beats(x,y)).length,0), a=pairs(m.mine,m.foe), b=pairs(m.foe,m.mine);
    out.push(`Your side was good against theirs ${a} times, and theirs against yours ${b} times.`);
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
else if (game.stage==='road') go(road);
else if (game.stage==='end') go(end);
else field({arrive,draft,after,camp}[game.stage]);
})(window.FO);
