// The screens of the journey with full-strength groups. They began as those of
// lab/journey/screen.js: who sets out, the road, arriving at a place, the
// draft there, what came of the battle, the camp, and the end. All but the road
// stand on the battlefield (lab/draft/stage.js). The battle is the game's own.
(function (FO) {
'use strict';
const R=FO.draftRules, J=FO.journeyRules, S=FO.draftStage, A=FO.journeyPlaces, Road=FO.journeyRoad, D=FO.draft;
const w=FO.world, v=FO.view, box=document.getElementById('draft'), KEY='bannerfolk.armies.1';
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
const banner=()=>FO.banners.get(game.sign);
const big=s=>s[0].toUpperCase()+s.slice(1);
// Kinds look the same wherever they are named: picture, word, colour.
const kw=k=>`<b class="w k-${k}">${icon(k)}${kinds[k]}</b>`;
const pct=x=>Math.round(x*100)+'%';
const times=n=>['no','one','two','three','four','five','six','seven','eight'][n]||n;
// What a boss does, short and in full.
const powers={
  Medusa:['M8 3C4 3 1 6 0 8c1 2 4 5 8 5s7-3 8-5c-1-2-4-5-8-5zM8 5a3 3 0 1 1-.01 0z','Turns one fighter to stone every few seconds.','Turns them to stone, one by one'],
  'The Ogre':['M6 0h4v6h4L8 12 2 6h4zM0 13h16v3H0z','Stomps, and everyone near him falls over.','Stomps on whoever is near'],
  'The Hydra':['M6.500 16V10L1 6V0h3v4.500l4 3 4-3V0h3v6L9.500 10v6z','Grows two heads for each one it loses.','Grows its heads back'],
  'The Dragon':['M9 0c1 4 5 5 5 10a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 2 2 3 3 1-2 2-4 2-7z','Flies, burns the ground and dives onto crowds.','Flies and burns crowds'],
  Vale:['M8 0a7 7 0 0 0-7 7c0 3 1.500 4.500 3 5.500V16h8v-3.500c1.500-1 3-2.500 3-5.500a7 7 0 0 0-7-7z','Raises the dead to fight for him.','Raises the dead'],
};
const draw=(d,cls='')=>`<svg class="${cls}" viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
const ahead_=()=>game.stage==='camp'||game.stage==='prize'?1:0, bossOf=(c=J.chapter(Math.min(J.LAST,game.n+ahead_())))=>game.bosses[c-1];
const the=n=>n.replace(/^The /,'the '), whose=b=>J.who(b.name).id;
const mug=(id,team=1,cls='')=>{ const i=face(id,team); i.className=cls; return i.outerHTML; };
function plate(b,far) {
  const p=button('j-plate'+(far?' far':''),'',()=>meetBoss(b)), n=J.CHAPTERS-game.bosses.length+game.bosses.indexOf(b)+1;
  p.innerHTML=far?`${mug(whose(b),0)}<span>Chapter ${n}: <b>${b.name}</b></span>`:`${mug(whose(b),0)}<span><b>${b.name}</b><small>${powers[b.name][1]}</small></span>`; return p;
}
// Who waits at the end of a chapter, once when it begins and whenever they are tapped.
function meetBoss(b) {
  const row=(pic,words)=>`<li>${pic}<span>${words}</span></li>`, n=J.CHAPTERS-game.bosses.length+game.bosses.indexOf(b)+1;
  over_page('j-meet',b.name,`<div class="j-loom">${mug(whose(b),0)}</div><p>The boss of chapter ${n}</p><h2>${b.name}</h2><ul>`+
    row(`<i class="j-power">${draw(powers[b.name][0])}</i>`,powers[b.name][1])+
    row(`<i class="j-power">${draw(crowd)}</i>`,'Everyone who beats you on the way joins its army.')+'</ul>');
}
const crowd='M4.500 1a2.500 2.500 0 1 1-.01 0zM11.500 1a2.500 2.500 0 1 1-.01 0zM0 15c0-5 2-8 4.500-8S8 9 8 11c0-2 1-4 3.500-4S16 10 16 15z';

/* ---------- a fighter's card ---------- */
// The same everywhere: at a draft, in camp, and for a form to grow into. The
// number is how many of them there are, and the colour of its frame how many stars
// they have. o: go, on, off (taken by), as (another name), n (how many), under.
function card(id,o={}) {
  const k=R.kind(id), title=text(o.as||called(id)), b=el(o.go?'button':'div',`card t${R.step(id)}${o.on?' on':''}${o.off?' off '+o.off:''}${o.eye?' eye':''}${o.in_?' in':''}`), more=game.more?.[k]&&!o.theirs&&!isHero(id);
  b.innerHTML=`<span class="c-art">${mug(id)}</span>${o.n?`<b class="c-n">${o.n}</b>`:''}${shine(id)}<strong${title.length>13?' class="long longer"':title.length>9?' class="long"':''}>${title}</strong>${o.under??`<small class="vs k-${k}${more?' hot':''}">${icon(k)}${more?'+'+pct(game.more[k]):kinds[k]}</small>`}`;
  if (o.go) { b.type='button'; b.onclick=()=>{ FO.audio.unlock(); o.go(); }; b.setAttribute('aria-label',`${o.n?o.n+' ':''}${called(id)}, ${one[k]}`); if (o.off) b.disabled=true; }
  return b;
}
// The same card for a thing: a sign, a kind to beat, a prize.
function thing(pic,title,line,o={}) {
  const b=el('button','card thing'+(o.on?' on':'')); b.type='button';
  b.innerHTML=`<span class="c-art">${pic}</span><strong>${title}</strong><small>${line}</small>`; b.onclick=()=>{ FO.audio.unlock(); FO.audio.play('click'); o.go(); }; return b;
}
const deck=(cards,per)=>{ const d=el('div','deck'); d.style.setProperty('--per',per); d.append(...cards); return d; };
// What has been added to your groups so far, kind by kind.
function bar() {
  const l=Object.keys(kinds).filter(k=>game.more[k]); if (!l.length) return null;
  const d=el('div','bar'); d.append(...l.map(k=>el('span',`pill lit k-${k}`,`${icon(k)}${big(kinds[k])} <b>+${pct(game.more[k])}</b>`))); return d;
}
const key=R.family;
// How many there are in a group: yours with what was added, theirs without. At
// camp, as many as in the next battle.
const soon=()=>{ let n=game.match?.n??game.n; if (ahead_()) for (n++;n<J.LAST&&J.type(n)==='stop';n++); return Math.min(n,J.LAST); };
const mine=id=>isHero(id)?0:J.many(game,id,soon()), foes=id=>J.theirs(id,soon());
const size=id=>game.match?.foe.includes(id)?foes(id):mine(id);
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
    if (g.stage==='home') { if (g.bosses?.length===J.CHAPTERS && (!g.sign || FO.banners.get(g.sign))) game=g; return; }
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
  picked=over=aim=null; view=screen; busy=false;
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
const under=FO.fine.shadows, leader=u=>u.team===1&&u.alive!==false&&(D.frame?u.lead_:u.lead);
// Leaders are larger from the moment both sides stand ready, not from the first blow.
function lead_() {
  const {hero,captain,aides=[]}=D.match, foes=[captain,...aides].filter(Boolean);
  for (const u of w.units) if (!u.lead) { const l=u.team===1?u.tag===1&&u.def.id===hero.id&&hero:foes.find(c=>c.id===u.def.id); if (l) { u.lead=true; u.size=l.size||1; } }
}
FO.fine.shadows=function (c,...rest) {
  if (!D.frame && D.match && FO.march.phase==='ready') lead_();
  if (scenery) { c.save(); A.paint(c,scenery.id,700,scenery.y,2,w.time); c.restore(); }
  for (const u of w.units) if (leader(u)) {
    const rx=u.def.r*(u.size||1)*1.25+5, ry=rx*.42, y=u.y+u.def.r*.8;
    c.save(); c.strokeStyle=c.fillStyle='#ffd873'; c.beginPath(); c.ellipse(u.x,y,rx,ry,0,0,Math.PI*2); c.globalAlpha=.3; c.fill(); c.globalAlpha=1; c.lineWidth=3.5; c.stroke(); c.restore();
  }
  return under.call(this,c,...rest);
};
// An arrow over the hero, drawn last, so they are never lost among the others.
const paint=FO.render;
FO.render=function (view,...rest) {
  const out=paint.call(this,view,...rest); if (D.frame) return out;
  const u=w.units.find(leader); if (!u) return out;
  const c=view.ctx||view.canvas.getContext('2d'), z=view.cam.z, k=view.canvas.width/view.vw, x=(u.x-view.cam.x)*z, y=(u.y-u.def.r*2.6*(u.size||1)-(u.z||0)-view.cam.y)*z-14+Math.sin(w.time*4)*2;
  c.save(); c.setTransform(k,0,0,k,0,0); c.fillStyle='#ffd873'; c.strokeStyle='#0a1220'; c.lineWidth=3; c.lineJoin='round'; c.beginPath(); c.moveTo(x-8,y-9); c.lineTo(x+8,y-9); c.lineTo(x,y+2); c.closePath(); c.stroke(); c.fill(); c.restore();
  return out;
};
// Everyone to their place, the hero larger than the others and with a ring.
function stand(list) {
  S.stand(list);
  for (const p of list) if (p.team===1 && isHero(p.id)) { const u=S.unit(p.key); u.size=game.hero.size; u.lead_=true; }
}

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
    side('foe',l?mug(l.id,0):'',l?l.name:'Enemies',l?m.last?powers[l.name][2]:`Picks ${kw(l.style)}`:'Small battle',m.foe.length,m.turn==='foe');
  return h;
}
// What is worth saying about whoever is being looked at. The card says the rest.
function about(id) {
  const k=R.kind(id), n=size(id);
  return el('div','say',`<p><b class="who">${n?n+' ':''}${text(n===1||!n?called(id):plural(id))}</b> <b class="w k-${k}">${icon(k)}${one[k]}</b> ${text(say(id))}.</p>`);
}
const group_=id=>mine(id)>1?`${mine(id)} ${text(plural(id)).toLowerCase()}`:'The '+text(name(id)).toLowerCase();
const odd={'Sea-wolf':'Sea-wolves','Plague-knife':'Plague-knives','Storm-harpy':'Storm-harpies',Heartless:'Heartless','Body-thief':'Body-thieves','Hot potato':'Hot potatoes',Caiman:'Caimans','Warden of the dead':'Wardens of the dead','Patient zero':'Patient zeroes'};
const plural=id=>odd[name(id)]||FO.units[id].plural||(n=>/(s|x|ch|sh)$/.test(n)?n+'es':/[^aeiou]y$/.test(n)?n.slice(0,-1)+'ies':/man$/.test(n)?n.slice(0,-2)+'en':n+'s')(name(id));
const prompt_=html=>el('div','say ask',`<p>${html}</p>`);
const fresh=()=>game.n===1&&game.wins<1;
// The desk below the picture: everything there is to choose, one row at a time.
function show(h,...rows) {
  box.querySelector('.d-head')?.remove(); box.querySelector('.d-foot')?.remove();
  const f=el('footer','d-foot'); f.append(...rows.filter(Boolean)); if (h) box.append(h); box.append(f); return f;
}

/* ---------- where everyone stands ---------- */
// Two sides face each other, in files of three, the first ones in front.
const files=m=>Math.ceil(m.size/3), MID=446, IN=58, FILE=94, RANK=96;
const depth=m=>IN+(files(m)-1)*FILE+58;
function place(side,i,size) {
  const col=Math.floor(i/3), row=i%3, n=Math.min(3,size-col*3), s=side==='mine'?-1:1;
  return {x:700+s*(IN+col*FILE+(row%2)*10),y:MID+(row-(n-1)/2)*RANK};
}
// A group stands close together. Those who find no room are not shown until the
// battle: the number under them says how many there are.
function pack(id,n,wide=86,high=74) {
  const gap=Math.max(12,FO.units[id].r*1.6), low=gap*.78, cols=Math.max(1,Math.floor(wide/gap)), rows=Math.max(1,Math.floor(high/low)), shown=Math.min(n,Math.max(2,cols*rows)), across=Math.min(cols,Math.max(1,Math.ceil(Math.sqrt(shown*1.3)))), deep=Math.ceil(shown/across), out=[];
  for (let i=0;i<shown;i++) { const row=Math.floor(i/across), there=Math.min(across,shown-row*across); out.push([(i%across-(there-1)/2+(row%2?.25:-.25)*(across>1?1:0))*gap,(row-(deep-1)/2)*low]); }
  return out.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));
}
// Everyone in a group, for the stage. The first one has the tag.
function group(k,id,n,at,o={}) {
  if (isHero(id)||!n) return [{key:k,id,...at,...o,at:{...at,y:at.y+30,r:34}}];
  return pack(id,n).map(([x,y],i)=>({key:i?k+'#'+i:k,id,x:at.x+x,y:at.y+y,...o,...(i?{quiet:true,words:undefined,go:undefined,done:undefined}:{at:{x:at.x,y:at.y+36,r:36}})}));
}
const tint={mine:'#2f86ff',foe:'#ff4a3a',vale:'#8a4dff',camp:'#ffb04a'};
const spot=(side,p)=>({x:p.x,y:p.y+10,w:78,h:44,tint:tint[side]});
const spots=m=>['mine','foe'].flatMap(side=>Array.from({length:m.size},(_,i)=>({...spot(side,place(side,i,m.size)),tint:side==='foe'&&m.last?tint.vale:tint[side]})));
// Around whoever is there, with the captain on a wide screen.
function area(m) { const x=depth(m), wide=S.tall()?0:120; return {x0:700-x-wide,x1:700+x+wide,y0:MID-RANK-66,y1:MID+RANK+82}; }
const boss=m=>[m.captain,...m.aides].filter(Boolean).map((c,i)=>({key:i?'aide '+c.name:'captain',id:c.id,...(S.tall()?{x:700+i*60,y:-60}:{x:700+depth(m)+44,y:MID+(i%2?-1:1)*Math.ceil(i/2)*(m.aides.length>3?52:74)}),team:0,look:'d-boss',words:i?`<small>${c.name}</small>`:''}));
const look=id=>()=>{ picked=picked===id?null:id; FO.audio.play('click'); refresh(); };
const hover=id=>on=>{ over=on?id:over===id?null:over; clearTimeout(hover.t); hover.t=setTimeout(refresh,on?0:60); };
function sides(m,id) {
  return ['mine','foe'].flatMap(side=>m[side].flatMap((x,i)=>group(key(x),x,size(x),place(side,i,m.size),{team:side==='mine'?1:0,words:isHero(x)?'':`<b class="g-n">${size(x)}</b>`,look:'in '+side+(x===id?' on':''),go:look(x),over:hover(x),say:(size(x)?size(x)+' ':'')+called(x)+', '+one[R.kind(x)],hop:side==='mine',done:()=>FO.audio.play('thump')})));
}

/* ---------- who sets out ---------- */
// What each banner does when it is raised, once in a battle.
const raise={phoenix:'brings back fallen fighters around it for 6 seconds',storm:'blasts nearby enemies back',wolf:'sends your team after one enemy',oak:'halves the damage your team takes for 3 seconds',raven:'scares nearby enemies away'};
function home(first) {
  const panel=el('div','j-panel'), all=J.heroes(game.seed), three=game.sign?all:J.banners(game), pick=i=>()=>{ picked=i; FO.audio.play('click'); swap(home); };
  if (first) scenery=null;
  let go_;
  if (!game.sign) {
    const s=three[picked], d=s&&FO.banners.get(s);
    panel.append(el('div','j-title',`<h1>Choose a banner</h1>${game.wins?`<p>Won so far: ${game.wins}</p>`:''}`),
      deck(three.map((s,i)=>thing(FO.bannerArt.icon(s,84,true),FO.banners.get(s).name,'',{on:picked===i,go:pick(i)})),3),
      prompt_(d?`Once per battle, the banner ${raise[s]}.`:'Your hero carries it. Every banner has its own power.'));
    go_=button('d-go',d?'Take '+d.name:'Choose a banner',()=>{ J.carry(game,s); picked=null; save(); FO.audio.play('raise'); swap(home); });
  } else {
    const h=three[picked];
    panel.append(el('div','j-title','<h1>Choose a hero</h1>'),deck(three.map((h,i)=>card(h.id,{as:h.name,on:picked===i,go:pick(i)})),3));
    if (h) { const k=R.kind(h.id); panel.append(el('div','say',`<p><b class="who">${text(name(h.id))}</b> <b class="w k-${k}">${icon(k)}${one[k]}</b> ${text(say(h.id))}.</p>`)); }
    else panel.append(prompt_('Your hero is one fighter as strong as a whole group.'));
    go_=button('d-go',h?'Set out with '+h.name:'Choose a hero',()=>{ J.choose(game,h); FO.audio.play('raise'); leaveRoad(()=>go(road,'road')); });
  }
  go_.disabled=picked==null; panel.append(acts(go_));
  if (first) Road.open(box,{land:3,crew:all.map(h=>h.id),...giant(1)},panel); else put(panel);
}

// Change the panel without starting the picture again.
const put=panel=>{ const old=box.querySelector('.j-panel'), same=old.offsetHeight; old.replaceWith(panel); if (panel.offsetHeight!==same) { panel.style.minHeight=same+'px'; } };
const swap=screen=>screen(false);
function leaveRoad(next) { const c=Road.fade(); D.frame=null; next(); if (c) { box.append(c); c.onanimationend=()=>c.remove(); } }

/* ---------- how to play ---------- */
// One page, open from any screen, with the same signs the game uses.
const acts=(...buttons)=>{ const b=el('div','d-acts'), q=button('d-back j-help','?',guide); q.setAttribute('aria-label','How to play'); b.append(q,...buttons); return b; };
function guide() {
  const n=game.match?.n??game.n, id=J.heroes(game.seed)[0].id, lot=(x,k)=>`<span class="lot"><b>${k}</b>${mug(x)}</span>`, row=(title,pic,words)=>`<li><h3>${title}</h3>${pic}<p>${words}</p></li>`;
  const two=['goblin','knight','troll'].map(x=>lot(x,R.count(x,J.big(n)))).join('');
  over_page('j-page','How to play',`<h2>How to play</h2><ul>`+
    row('Groups',`<div class="j-pics">${two}</div>`,'One pick is a whole group. The number is how many you get. Strong fighters come in small numbers.')+
    row('Rewards',`<div class="j-pics">${lot('goblin',R.count('goblin',1))}${prize_('fast')}${lot('goblin',R.count('goblin',1,J.MORE))}</div>`,'Win battles to get more fighters of one kind for the rest of the run, or a stronger hero. Enemy groups grow too.')+
    row('Camp',`<div class="j-pics">${mug(id)}<i class="d-star">★</i>${mug(R.next(id)[0]||id)}</div>`,'Some of your groups stay, and one of them evolves.')+
    row('Bosses',`<div class="j-pics">${mug(whose(bossOf()),0)}</div>`,`Beat the boss to finish the chapter. Lose and the run is over. ${bossOf().name}: ${powers[bossOf().name][1][0].toLowerCase()+powers[bossOf().name][1].slice(1)}`)+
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
// More of a kind, to be won.
const prize_=k=>`<b class="chip k-${k}">+${pct(J.MORE)} ${kinds[k]}</b>`;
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
  J.open({hero:game.hero});
  const ways=J.fork(game), panel=el('div','j-panel'), row=el('div','j-ways'+(ways.length<2?' one':'')), last=J.type(game.n)==='boss';
  if (first) scenery=null;
  if (ways.length<2) picked=0;
  const t=el('div','j-title sky'), at=game.bosses.indexOf(bossOf()); t.append(trail(game),...game.bosses.slice(at).map((b,i)=>plate(b,i>0)));
  // Groups are bigger than at the last stop, and the other side's more so.
  const more=J.GROW[game.n-1], bigger=game.n>1&&J.big(game.n)>J.big(game.n-1);
  if (bigger) t.append(el('p','j-big',`<b>Bigger armies</b> Every group is now ${J.big(game.n)>=2?'twice':'1.5 times'} its first size.`));
  if (more && J.type(game.n)!=='stop') t.append(el('p','j-big foe',`Enemy groups have ${pct(more)} more fighters.`));
  ways.forEach((m,i)=>{
    const p={land:J.landAt(game.n),...J.place(m.place)}, b=el('button','j-way'+(picked===i?' on':'')+(m.captain?'':' quick')), art=document.createElement('canvas'), l=m.captain;
    b.type='button'; art.className='j-art'; art.width=A.W; art.height=A.H; A.paint(art.getContext('2d'),p.id,A.W/2,A.G,1,2.4); b.dataset.land=p.land;
    b.append(art,el('h2',null,text(p.name)));
    // The rival stands in front of the place, with those they like to pick.
    if (l) b.append(el('div','j-rival',`${m.aides.map(a=>mug(a.id,0,'aide')).join('')}${mug(l.id,0)}`));
    const folk=el('div','j-folk'); for (const id of m.pool.slice().sort((a,b)=>R.step(b)-R.step(a)||(R.kind(a)<R.kind(b)?-1:1))) folk.append(face(id,1));
    if (last) b.append(el('p','j-line',m.aides.length?`${and(m.aides.map(a=>`<b class="foe">${a.name}</b>`))} fights here too.`:`<b class="foe">${l.name}</b>`),folk);
    else if (l) b.append(el('p','j-line',`<b class="foe">${l.name}</b> picks ${kw(l.style)}`),el('p','j-loot',`<span>Reward</span>${prize_(m.gives)}<i>or</i><b class="chip up">Stronger ${text(lead())}</b>`),folk);
    else if (m.type==='recruit') b.append(el('p','j-line','One of these groups joins you after a small battle.'),folk);
    else b.append(el('p','j-line',m.type==='train'?'One of your groups evolves.':''),...(m.type==='train'?[]:[el('p','j-loot',`<span>Reward</span>${prize_(m.gives)}`)]));
    b.onclick=()=>{ if (picked===i) return; picked=i; FO.audio.unlock(); FO.audio.play('click'); swap(road); };
    row.append(b);
  });
  const p=ways[picked] && J.place(ways[picked].place);
  const walk=button('d-go',!p?'Choose where to go':ways[picked].captain?'Fight '+the(ways[picked].captain.name):'Go to '+the(p.name),()=>{
    const m=game.match=J.open({...ways[picked],log:[]}), quick={train:[camp,'camp'],shrine:[after,'after']}[m.type];
    if (m.type==='shrine') { game.taken=[]; game.told=0; J.learn(game,m,'more'); game.log.push({n:game.n,type:m.type,place:m.place}); }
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
  const next=done ? button('d-go','To battle',battle) : button('d-go',!turn?l+' picks':can?'Pick '+(mine(picked)>1?plural(picked):name(picked)):'Pick a group',()=>choose(picked));
  next.disabled=!done && !(turn && can);
  const cards=done?null:deck(game.order.map(x=>{ const gone=m.pool.includes(x)?'':m.mine.includes(x)?'mine':'foe'; return card(x,{on:x===picked,eye:x===game.eye,off:gone,theirs:gone==='foe',n:gone==='foe'?foes(x):mine(x),go:look(x)}); }),S.tall()?[3,5,6,9].includes(n)?3:4:Math.min(12,Math.max(3,n)));
  show(versus(m),bar(),cards,
    id?about(id):done?prompt_(`${m.mine.reduce((n,x)=>n+(mine(x)||1),0)} of yours against ${m.foe.reduce((n,x)=>n+foes(x),1+m.aides.length)} of theirs.`):!turn?prompt_(`${l} is choosing.`):fresh()&&!m.log.some(x=>x.side==='mine')?prompt_('The number is how many you get. Tap a card to see what they do.'):prompt_('Your turn to pick.'),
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
  const l=m.captain, crew=R.crew(m.mine.slice(1).map(id=>({id,n:mine(id)})),game.hero);
  D.match={captain:l,aides:m.aides,hero:game.hero}; D.foes=R.ranks(m.foe.map(id=>({id,n:foes(id)})),0,[l,...m.aides].filter(Boolean)); D.scene=p.land; D.name=p.name; D.title='';
  // Both sides run to their lines, those who found no room before from further
  // back, and the fight opens on that same field.
  const seen=new Map(), all=[...crew.map(p=>({...p,team:1})),...D.foes.map(p=>({...p,team:0}))].map(p=>{
    const c=p.lead, k=c?c===l?'captain':'aide '+c.name:key(p.id), i=seen.get(k+p.team)||0; seen.set(k+p.team,i+1);
    return {key:p.team&&p.uid===1?key(p.id):i?k+'#'+i:k,id:p.id,x:p.x,y:p.y,team:p.team,...(c?{size:c.size}:{}),quiet:true};
  });
  stand(all.map(p=>S.unit(p.key)?p:{...p,x:p.x+(p.team?-460:460)})); stand(all);
  S.mark([]); S.link([]); const xs=all.map(p=>p.x), ys=all.map(p=>p.y); S.look({x0:Math.min(...xs)-40,x1:Math.max(...xs)+40,y0:Math.min(...ys)-50,y1:Math.max(...ys)+40});
  box.classList.add('leaving');
  await wait(1300);
  const first=crew[0], seed=(game.seed^Math.imul(m.n,0x2545f491))>>>0;
  const now={seed,field:3,crew,draft:false,picking:false,locked:false,regroup:0,history:[],discovery:FO.discovery.snapshot(FO.discovery.read()),captain:first.uid};
  Object.assign(now,{banner:banner().id,leader:game.manual===false?null:first.uid});
  const from={...S.camera};
  falls=[]; busy=false; view=null;
  S.close(); box.hidden=true; box.classList.remove('leaving'); D.wait=false;
  if (!FO.march.active) w.mode='edit';
  FO.march.play(now);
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
  const m=game.match; m.hero=game.hero;
  game.manual=!!s.leader; game.kos={};
  for (const f of falls) if (f.side!==f.team && (R.table[f.id]||f.team===0)) { const by=(f.side?'':'their ')+f.by; game.kos[by]=(game.kos[by]||0)+1; }
  game.won=won; game.late=!won&&w.result?.kind==='stalemate'; game.taken=J.after(game,m,won,game.kos); game.told=0;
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
  const offers=m.type==='draft'?J.offers(game,m,won):[], gem=k=>`<i class="gem kind k-${k} lit">${icon(k)}</i>`;
  const boss_=text(the(bossOf().name)), news=(pic,words,cls='')=>`<li class="j-beat ${cls}"><i>${pic}</i><span>${words}</span></li>`, lines=[
    ...(!won&&m.type!=='shrine'&&game.late?[news('⌛',LATE)]:[]),
    ...(new_?[news(mug(new_),`${group_(new_)} ${won?'join you':'leave'}.`)]:[]),
    ...(m.type==='shrine'?[news(gem(m.gives),`Your ${kw(m.gives)} groups are ${pct(J.MORE)} bigger from now on.`)]:[]),
    ...(x.length?[news(mug(x[0].id,0,'foe'),won?`${text(plural(x[0].id))} join ${boss_}’s army.`:`${and([l.name,...x.map(t=>text(plural(t.id)).toLowerCase())])} join ${boss_}’s army.`,'two')]:[])];
  const camping=what=>()=>{ if (what) J.learn(game,m,what); game.told=1; FO.audio.play('raise'); field(camp,'camp'); };
  const choosing=offers.length>1, seenAll=game.told||!first, f=el('footer','d-foot result'+(seenAll?' told':'')), take=i=>()=>{ picked=i; after(false); };
  const next=quick?button('d-go','Continue',()=>{ J.onward(game); on(); }):boss?button('d-go','Continue',()=>{ game.told=1; go(prize,'prize'); }):button('d-go',!choosing?'Make camp':picked==null?'Choose a reward':'Take it',()=>camping(choosing?offers[picked]:null)());
  next.disabled=choosing&&picked==null;
  f.append(el('ul','j-news',lines.join('')));
  if (choosing) f.append(deck([thing(`<i class="gem kind k-${m.gives} lit large">${icon(m.gives)}</i>`,`+${pct(J.MORE)} ${kinds[m.gives]}`,`Half as many fighters again in every ${one[m.gives].toLowerCase()} group`,{on:picked===0,go:take(0)}),
    thing(mug(h.id),'Stronger '+text(lead()),`${pct(J.HERO_UP)} more health and damage`,{on:picked===1,go:take(1)})],2));
  f.append(acts(next));
  const h_=head(m.type==='shrine'?here().name:won?'Victory':'Defeat',''); h_.classList.add('big',won?'won':'lost');
  box.querySelector('.d-head')?.remove(); box.querySelector('.d-foot')?.remove(); box.append(h_,f);
  const tag_=`<small class="hero">${text(lead())}</small>`;
  const cast=stage=>[
    {key:key(h.id),id:h.id,...at,...(!won&&stage>1?{x:tall?600:480,y:500}:{}),team:1,words:tag_,look:'plain'},
    ...(new_&&(won||!stage)?[{key:key(new_),id:new_,...them,team:won?1:3,face:-1,words:`<small>${text(plural(new_))}</small>`,look:'plain'}]:[]),
    ...(!l||won&&stage>1?[]:[{key:'captain',id:l.id,...them,...(won&&stage?{x:them.x+260,y:them.y-20}:{}),team:0,words:`<small class="vile">${l.name}</small>`,look:'plain'}]),
    ...x.map((t,i)=>({key:'raised'+i,id:t.id,x:(tall?700:704)+i*(tall?104:120)-(x.length-1)*(tall?52:60),y:360,team:0,words:stage>1?`<small class="vale">${text(plural(t.id))}</small>`:'',look:'plain'}))];
  S.mark([]); S.link([]); S.look(tall?{x0:540,x1:860,y0:170,y1:v.vh<700?600:560}:{x0:430,x1:970,y0:170,y1:560},first);
  if (seenAll) { clearTimeout(beat); stand(cast(2)); return; }
  stand(cast(0));
  const fx=FO.fx, flash=(u,a,b)=>{ if (!u) return; const {x,y}=u, r=u.def.r; fx.pillar(x,y+r*.8,r*2.6,300,a,.8); fx.glow(x,y,r*3.6,b,.9,.7); fx.wave(x,y+r*.8,r*3.4,a,4,.6); fx.sparks(x,y,a,20,190,.06); };
  const step=(ms,f)=>{ beat=setTimeout(()=>{ if (view===after) f(); },ms*(D.pace??1)); };
  step(1300,()=>{
    if (won) { stand(cast(1)); const u=S.unit(key(h.id)); u.size=h.size; flash(u,m.gives?hue[m.gives]:'#ffd873','#fff2b8'); FO.audio.play('raise'); }
    f.classList.add('one');
    step(x.length?1700:500,()=>{ stand(cast(2)); x.forEach((t,i)=>flash(S.unit('raised'+i),'#8a4dff','#d9c2ff')); FO.audio.play('whoosh'); f.classList.add('told'); game.told=1; save(); });
  });
}

/* ---------- a boss's reward ---------- */
const person='M8 0a3.500 3.500 0 1 1-.01 0zM1 16c0-5 3-8 7-8s7 3 7 8z';
function prize(first) {
  const panel=el('div','j-panel'), m=game.match, k=J.top(game,m), three=J.prizes(game);
  if (first) scenery=null;
  const what={
    seat:[`<i class="gem kind lit large">${draw(person)}</i>`,'+1 place','One more can stay at every camp'],
    more:[`<i class="gem kind k-${k} lit large">${icon(k)}</i>`,`+${pct(J.PRIZE)} ${kinds[k]}`,`More in every ${one[k].toLowerCase()} group`],
    stars:['<i class="d-star large">★★★</i>','Three evolve','At this camp, not just one'],
  };
  panel.append(el('div','j-title',`<h1>Choose a reward</h1><p>${bossOf(J.chapter(m.n)).name} is beaten. Chapter ${J.chapter(m.n)+1} is next.</p>`),deck(three.map((id,i)=>thing(...what[id],{on:picked===i,go:()=>{ picked=i; swap(prize); }})),3));
  const take=button('d-go',picked==null?'Choose a reward':'Take it',()=>{ J.prize(game,three[picked],m); FO.audio.play('raise'); leaveRoad(()=>field(camp,'camp')); });
  take.disabled=picked==null; panel.append(acts(take));
  if (first) Road.open(box,{land:J.landAt(m.n),crew:[game.hero.id,...m.mine.filter(id=>!isHero(id))],boss:null},panel); else put(panel);
}

/* ---------- the camp ---------- */
// One question at a time: what the hero becomes, who stays, who evolves.
let ask;
const spread=(i,n)=>{ const rows=n>4?2:1, c=Math.ceil(n/rows), row=Math.floor(i/c), in_=Math.min(c,n-row*c); return {x:700+(i%c-(in_-1)/2)*104+(row%2)*10,y:MID+(row-(rows-1)/2)*96}; };
// The two who could be next, so a path can be chosen with both in mind.
function ahead() {
  const n=game.n+(J.type(game.n+1)==='stop'?2:1), next=J.fork({...game,n}), last=next[0].last;
  return el('div','d-next'+(last?' last':''),`<small>${last?'Next':'Next, one of'}</small>${next.map(({captain:c})=>`<span>${mug(c.id,0)}<b>${c.name}</b>${last?'':kw(c.style)}</span>`).join('')}`);
}
// Nobody can have more stars than this chapter allows.
const paths=id=>R.next(id).filter(x=>isHero(id)||R.fits(x,J.big(J.LAST))), capped=id=>!isHero(id) && paths(id).length>0 && R.step(id)>=J.cap(game.n);
// What somebody can grow into.
const grows=id=>paths(id).length?`<p class="grows">${capped(id)?'Next chapter: ':J.can(game,id).length?'Can become ':'Later: '}${paths(id).map(x=>`<span>${text(plural(x))}</span>`).join(' or ')}</p>`:'';
function camp(first) {
  const m=game.match, H=game.hero, forms=J.can(game,H.id), room=J.room(game), yard=m.type==='train', squad=m.mine.filter(x=>!isHero(x));
  if (first) {
    kept=new Map(); heroTo=forms.length?null:H.id; ask=forms.length?'hero':'stay'; box.classList.add('camp'); scenery={id:here().id,y:MID-RANK-14};
    if (yard || squad.length<=room.seats) for (const id of squad) kept.set(id,id);
  }
  if (ask==='stay' && (yard || squad.length<=room.seats)) ask='evolve';
  const left=room.evolve-[...kept].filter(([a,b])=>a!==b).length, able=[...kept.keys()].filter(id=>kept.get(id)===id && J.can(game,id).length);
  if (ask==='evolve' && (left<1 || !able.length)) ask='done';
  const band=[heroTo||H.id,...kept.values()], ways=ask==='hero'?forms:ask==='evolve'&&picked?J.can(game,picked):[];
  const again=()=>{ picked=aim=null; camp(); }, click=f=>()=>{ FO.audio.play('click'); f(); camp(); };
  const grow=(x,done)=>{ const u=S.unit(ask==='hero'?key(H.id):key(picked)); done(); FO.audio.play('win'); picked=aim=null; busy=true; camp(); wait(900).then(()=>{ busy=false; if (view===camp) camp(); }); };
  let title='Camp', line='', cards=[], per=3, say_, go_, back_;
  if (ask==='hero') {
    title=lead()+' evolves'; line='Choose a form.'; per=Math.max(2,ways.length);
    cards=ways.map(x=>card(x,{as:name(x),on:aim===x,go:click(()=>{ aim=x; }),under:`<small class="does">${text(say(x))}</small>`}));
    say_=null; go_=button('d-go',aim?'Become '+name(aim):'Choose a form',()=>grow(aim,()=>{ heroTo=aim; ask='stay'; }));
    go_.disabled=!aim;
  } else if (ask==='stay') {
    line=`Choose who stays: <b>${kept.size} of ${room.seats}</b>`; per=S.tall()?squad.length===4||squad.length>6?4:3:squad.length;
    const full=kept.size>=room.seats;
    cards=squad.map(x=>card(x,{in_:kept.has(x),on:picked===x,n:mine(x),go:click(()=>{ picked=x; if (kept.has(x)) kept.delete(x); else if (!full) kept.set(x,x); })}));
    if (picked) { say_=about(picked); say_.insertAdjacentHTML('beforeend',full&&!kept.has(picked)?'<p class="bad">No room for more. Tap somebody who stays to let them go.</p>':grows(picked)); }
    else say_=prompt_('The others leave.');
    go_=button('d-go','Continue',()=>{ ask='evolve'; again(); });
  } else if (ask==='evolve' && !picked) {
    title=yard?here().name:'Camp'; line=left>1?`<b>${big(times(left))}</b> of them can evolve.`:'Choose who evolves.'; per=S.tall()?able.length===4||able.length>6?4:Math.max(3,Math.min(3,able.length)):Math.max(3,able.length);
    cards=able.map(x=>card(x,{n:mine(x),go:click(()=>{ picked=x; aim=null; })}));
    say_=prompt_('Evolving gives a group a new form and a star.'); go_=button('d-go','Choose who evolves',()=>{}); go_.disabled=true;
  } else if (ask==='evolve') {
    title=big(plural(picked)); line='What do they become?'; per=Math.max(2,Math.min(4,ways.length));
    cards=ways.map(x=>card(x,{on:aim===x,n:mine(x),go:click(()=>{ aim=x; })}));
    say_=aim?about(aim):prompt_('Every form fights in its own way.');
    go_=button('d-go',aim?'Become '+plural(aim):'Choose a form',()=>grow(aim,()=>{ kept.set(picked,aim); })); go_.disabled=!aim;
    back_=button('d-back','Back',click(()=>{ picked=aim=null; }));
  } else {
    title=yard?here().name:'Camp'; line='Your team is ready.'; per=S.tall()?band.length>6||band.length===4?4:3:band.length;
    cards=band.map(x=>card(x,{n:mine(x)})); say_=null;
    go_=button('d-go','Move on',()=>{ if (yard) game.log.push({n:game.n,type:m.type,place:m.place}); J.leave(game,m,heroTo,[...kept]); game.match=null; FO.audio.play('march'); go(road,'road'); });
  }
  if (busy) go_.disabled=true;
  show(head(title,line,ahead()),ask==='hero'?null:bar(),deck(cards,per),say_,acts(go_,...(back_?[back_]:[])));
  // Those who stay stand together, whoever is being looked at in the light.
  const all=ask==='hero'?[H.id]:band;
  stand(all.flatMap((x,i)=>{ const from=i?[...kept.keys()][i-1]:H.id; return group(key(from),x,mine(x),spread(i,all.length),{team:1,hop:true,words:mine(x)?`<b class="g-n">${mine(x)}</b>`:'',look:'in mine'+(from===picked&&ask==='evolve'?' on':''),say:called(x)}); }));
  S.look({x0:700-Math.max(170,52*Math.ceil(all.length/(all.length>4?2:1))+44),x1:700+Math.max(170,52*Math.ceil(all.length/(all.length>4?2:1))+44),y0:MID-140,y1:MID+110},first);
  S.link([]); S.mark([]);
}
/* ---------- the end ---------- */
function reasons() {
  const m=game.match, out=[], k=game.kos||{}, by=[...m.foe,m.captain.id,...m.aides.map(a=>a.id)].filter(id=>k['their '+id]).sort((a,b)=>k['their '+b]-k['their '+a])[0];
  const why=(pic,words)=>out.push(`<li><i>${pic}</i><span>${words}</span></li>`), L=text(the(m.captain.name)), who=id=>m.aides.concat(m.captain).find(a=>a.id===id)?.name||'The '+text(plural(id)).toLowerCase();
  if (game.won) {
    const best=top(m.mine);
    if (best) why(mug(best),`${isHero(best)?text(lead()):'The '+text(plural(best)).toLowerCase()} beat ${k[best]} ${k[best]===1?'enemy':'enemies'}, more than anyone else.`);
  } else {
    if (game.late) why('⌛',LATE);
    if (by) why(mug(by,0,'foe'),`${who(by)} beat ${k['their '+by]} of yours.${m.from[by]?` You met them at ${text(the(m.from[by]))}.`:''}`);
    if (m.aides.length) why(mug(m.aides[0].id,0,'foe'),`${and(m.aides.map(a=>a.name))} fought for ${L}, because you lost to them.`);
    if (by!==m.captain.id && k['their '+m.captain.id]) why(mug(m.captain.id,0,'foe'),`${big(L)} beat ${k['their '+m.captain.id]} of yours.`);
  }
  const all=m.mine.slice(1), n=all.reduce((s,id)=>s+mine(id),1);
  why(draw(crowd),`You brought ${n}, against ${m.foe.reduce((s,id)=>s+foes(id),1+m.aides.length)}.`);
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
D.health=u=>isHero(u.def.id)&&u.tag===1?Math.round(u.def.hp*game.hero.might):u.def.hp;
D.debug={get game(){return game;},set game(g){game=g;R.hero=g.hero;},go,field,screens:{home,road,draft,after,camp,prize,end}};
if (!game) start();
else if (game.stage==='home') go(home);
else if (game.stage==='road') go(road);
else if (game.stage==='end') go(end);
else if (game.stage==='prize') go(prize);
else field({draft,after,camp}[game.stage]);
})(window.FO);
