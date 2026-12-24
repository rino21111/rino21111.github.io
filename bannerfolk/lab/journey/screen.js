// The rough journey's screens: who sets out, the road, arriving at a place, the
// draft there, what came of the battle, the camp, and the end. All but the road
// stand on the battlefield (lab/draft/stage.js). The battle is the game's own.
(function (FO) {
'use strict';
const R=FO.draftRules, J=FO.journeyRules, G=FO.signs, S=FO.draftStage, A=FO.journeyPlaces, Road=FO.journeyRoad, D=FO.draft;
const w=FO.world, v=FO.view, box=document.getElementById('draft'), KEY='bannerfolk.journey.4';
const wait=ms=>new Promise(r=>setTimeout(r,ms*(D.pace??1)));
const el=(tag,cls,html)=>{ const n=document.createElement(tag); if (cls) n.className=cls; if (html!=null) n.innerHTML=html; return n; };
const text=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const button=(cls,words,go)=>{ const b=el('button',cls,text(words)); b.type='button'; b.onclick=go; return b; };
const name=id=>FO.units[id].name, say=id=>(FO.abilities[id]||'').replace(/\.$/,''), sum=l=>l.reduce((n,x)=>n+x,0);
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
// The five signs. A round disc adds the mark, a bright burst sets it off.
const glyphs={
  fire:'M9 0c1 4 5 5 5 10a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 2 2 3 3 1-2 2-4 2-7z',
  cold:'M7 0h2v4.200l2-2 1.400 1.400L9.200 7H16v2H9.200l3.200 3.400-1.400 1.400-2-2V16H7v-4.200l-2 2-1.400-1.400L6.800 9H0V7h6.800L3.600 3.600 5 2.200l2 2z',
  blood:'M8 0c3 4 5.500 7 5.500 10a5.500 5.500 0 0 1-11 0C2.500 7 5 4 8 0z',
  held:'M15 1C7 1 2 4 2 10c0 1 .2 2 .7 2.800L1 15l1.400 1 1.700-2.200C10 16 15 11 15 1zM12 4C9 6 6 8.500 4.500 11.500 4.500 7.500 8 5 12 4z',
  curse:'M8 0a7 7 0 0 0-7 7c0 3 1.500 4.500 3 5.500V16h8v-3.500c1.500-1 3-2.500 3-5.500a7 7 0 0 0-7-7zM5.200 6a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600zM10.800 6a1.800 1.800 0 1 1 0 3.600 1.800 1.800 0 0 1 0-3.600z',
};
const glyph=s=>`<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="${glyphs[s]}"/></svg>`;
const word=s=>G.signs[s].word, banner=()=>FO.banners.get(G.signs[game.sign].banner);
const does=(t,twice)=>`${t[0]==='+'?'adds':'sets off'} ${word(t.slice(1))} marks${twice?' ×2':''}`, big=s=>s[0].toUpperCase()+s.slice(1);
// Kinds and marks look the same wherever they are named: their picture, their
// word, their colour.
const kw=(k,n=1)=>`<b class="j-w k-${k}">${icon(k)}${kinds[k]}${n>1?' ×'+n:''}</b>`, sw=s=>`<b class="j-w s-${s}">${glyph(s)}${word(s)}</b>`;
const deed=t=>`${t[0]==='+'?'add':'set off'} ${sw(t.slice(1))}`, deeds_=t=>`${t[0]==='+'?'adds':'sets off'} ${sw(t.slice(1))}`;
const times=n=>['no','one','two','three','four','five','six','seven','eight'][n]||n;
const BANG='M12 0.6L14.8 5.16L20.1 3.94L18.8 9.17L23.4 12L18.8 14.8L20.1 20.1L14.8 18.8L12 23.4L9.17 18.8L3.94 20.1L5.16 14.8L0.6 12L5.16 9.17L3.94 3.94L9.17 5.16z';
const bang=s=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path class="bang" d="${BANG}"/><path class="sign" transform="translate(6 6) scale(.75)" fill-rule="evenodd" d="${glyphs[s]}"/></svg>`;
const coin=(t,n=1,cls='')=>`<i class="j-t ${t[0]==='+'?'leave':'strike'} s-${t.slice(1)}${n>1?' two':''}${useless(t)?' no':''} ${cls}">${t[0]==='+'?glyph(t.slice(1)):bang(t.slice(1))}</i>`;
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
const arrow='<u class="j-to"></u>';
// A boss in brief: who they are and what is no use against them. The rest is a tap away.
const ignores=b=>`Ignores ${and(b.signs.map(sw))}`, resists=b=>`Resists ${and(b.kinds.map(k=>kw(k)))}`;
function plate(b,far) {
  const p=button('j-plate'+(far?' far':''),'',()=>meetBoss(b)), n=J.CHAPTERS-game.bosses.length+game.bosses.indexOf(b)+1;
  p.innerHTML=far?`${mug(whose(b),0)}<span>Chapter ${n}: <b>${b.name}</b></span>`:`${mug(whose(b),0)}<span><b>${b.name}</b><small>${ignores(b)}</small><small>${resists(b)}</small></span>`; return p;
}
// Who waits at the end of a chapter, once when it begins and whenever they are tapped.
function meetBoss(b) {
  const row=(pic,words)=>`<li>${pic}<span>${words}</span></li>`, n=J.CHAPTERS-game.bosses.length+game.bosses.indexOf(b)+1;
  over_page('j-meet',b.name,`<div class="j-loom">${mug(whose(b),0)}</div><p>The boss of chapter ${n}</p><h2>${b.name}</h2><ul>`+
    [powers[b.name],...b.tricks.map(x=>tricks[x])].map(([d,t])=>row(`<i class="j-power">${draw(d)}</i>`,t)).join('')+
    row(never(glyph(b.signs[0]),'s-'+b.signs[0]),`Your ${and(b.signs.map(sw))} combos do nothing to this army.`)+
    row(never(icon(b.kinds[0]),'k-'+b.kinds[0]),`Your ${and(b.kinds.map(k=>kw(k)))} barely hurt it.`)+'</ul>');
}
// Which of somebody's gifts will be worth little against the boss.
const useless=t=>bossOf().signs.includes(t.slice(1)), dull=id=>bossOf().kinds.includes(R.kind(id));
// The share of an enemy's health that setting off a mark takes, in hundredths.
const power=s=>G.START+(game.grown[s]||0);
// What somebody has learned. In camp, a form not taken yet has one thing more.
let maybe={};
const known=id=>maybe[id]||G.has(id), split=l=>[...new Set(l)].sort().map(t=>[t,l.filter(x=>x===t).length]);
// Someone in that band to set them up, or to strike what they leave.
const other=t=>(t[0]==='+'?'!':'+')+t.slice(1), partners=(id,t,band)=>band.filter(x=>x!==id && key(x)!==key(id) && known(x).includes(other(t)));
// Only the hero has a use for who beats whom against a boss.
const gate=()=>!!game.match && game.match.n+ahead_()<=J.LAST && J.type(game.match.n+ahead_())==='boss';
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
    const l=Object.keys(u.signs).filter(s=>G.bears(u,s) && w.units.some(o=>o.alive && o.side!==u.side && o.strikes?.some(x=>x[0]===s))), y=u.y-u.def.r*2.500-(u.z||0)-11;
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
function head(title,line,m,extra) {
  const h=el('header','d-head'); h.append(el('div','d-you',`<h1${title.length>15?' class="long"':''}>${text(title)}</h1>${line?`<p>${line}</p>`:''}`));
  if (m?.captain) {
    const c=el('div','d-cap'); c.append(el('div',null,`<h2>${m.captain.name}</h2>${m.last?`<p>${ignores(bossOf())}</p><p>${resists(bossOf())}</p>`:`<p>Likes ${kw(m.captain.style)}</p>`}`),face(m.captain.id,0)); h.append(c);
  }
  if (extra) h.append(extra);
  return h;
}
const list_=l=>l.length>2?`${text(called(l[0]))} and ${l.length-1} more`:and(l.map(x=>text(called(x))));
// Everything about somebody, in the order it matters, one line for each thing.
function facts(id) {
  const m=game.match, camping=game.stage==='camp', theirs=m.foe.includes(id), last=gate(), out=[], add=(name,html,cls='')=>out.push(`<li class="${cls}"><span>${name}</span><p>${html}</p></li>`);
  const others=camping?[]:theirs?m.mine:m.foe, band=camping?[heroTo||game.hero.id,...kept.values()]:theirs?m.foe:m.mine;
  if (!last || isHero(id)) {
    const good=others.filter(x=>R.beats(id,x)), bad=others.filter(x=>R.beats(x,id)&&(!last||isHero(x)));
    add('Beats',and(R.prey(id).map(k=>kw(k)))+(good.length?` <em class="up">${list_(good)}</em>`:''));
    if (bad.length) add('Beaten by',`<em class="down">${list_(bad)}</em>`);
  } else if (theirs && R.hero.learned.includes(R.kind(id))) add('Beaten by',`<em class="up">${text(lead())}</em>`);
  if (!(last&&theirs)) {
    const l=split(known(id)), with_=t=>partners(id,t,band);
    if (l.length>2) {
      // The hero ends up with too many for a line each.
      const signs=[...new Set(l.map(([t])=>t.slice(1)))].filter(s=>!useless('+'+s)), ok=signs.filter(s=>l.some(([t])=>t.slice(1)===s&&with_(t).length)), no=signs.filter(s=>!ok.includes(s));
      if (ok.length) add('Combos',and(ok.map(sw)));
      if (no.length) add('Not yet',`${and(no.map(sw))} <em>${no.length>1?'need':'needs'} a teammate</em>`);
    } else for (const [t,n] of l) {
      const w=with_(t), twice=n>1?' twice':'';
      add('Combo',useless(t)?`${big(deeds_(t))}. <em class="down">${bossOf().name} ignores it</em>`
        :`${big(deeds_(t))}${twice}. `+(w.length?`<em class="up">${list_(w)} ${t[0]==='+'?w.length>1?'set it off':'sets it off':w.length>1?'add it':'adds it'}</em>`:`<em>Nobody ${t[0]==='+'?'sets it off':'adds it'} yet</em>`));
    }
  }
  if (!theirs && dull(id)) add('Boss',`<em class="down">Barely hurts ${text(the(bossOf().name))}</em>`);
  if (game.stage==='draft' && !theirs && !last && !isHero(id) && R.next(id).length) add('Becomes',R.next(id).map(x=>text(name(x))).join(', '),'later');
  return out.join('');
}
// The one being looked at, large.
function foot(id,hint,...buttons) {
  const f=el('footer','d-foot');
  if (id) {
    const k=R.kind(id), pic=el('div','d-hero k-'+k); pic.append(face(id,game.match.foe.includes(id)?0:1));
    f.append(pic,el('div','d-say',`<h3>${text(called(id))}${shine(id)}</h3><p class="j-say"><b class="j-w k-${k}">${icon(k)}${one[k]}</b> ${text(say(id))}</p>`),el('ul','j-facts',facts(id)));
  } else { const d=el('div','d-say hint'); d.append(...[hint].flat().filter(Boolean)); f.append(d); }
  f.append(acts(...buttons));
  return f;
}
// What a team can do, for when nobody is being looked at: which kinds it beats,
// which combos work, and what the others still need.
function team(band,count) {
  const last=gate(), beats={}, out=[]; for (const x of last?band.filter(isHero):band) for (const k of R.prey(x)) beats[k]=(beats[k]||0)+1;
  const has=t=>band.some(x=>known(x).includes(t)), works=[], sets=[], adds=[], gone=[];
  for (const s of Object.keys(G.signs)) {
    if (!has('+'+s) && !has('!'+s)) continue;
    if (useless('+'+s)) gone.push(s);
    else if (band.some(x=>known(x).includes('+'+s)&&partners(x,'+'+s,band).length)) works.push(s);
    else (has('+'+s)?sets:adds).push(s);
  }
  const row=(name,html,cls='')=>`<li class="${cls}"><span>${name}</span><p>${html}</p></li>`, either=l=>l.map(sw).join(' or ');
  const miss=[sets.length&&`someone to set off ${either(sets)}`,adds.length&&`someone to add ${either(adds)}`].filter(Boolean).join(', ');
  return el('div','j-team',`<h4>Your team<small>${count}</small></h4><ul class="j-facts">`+
    row(last?text(lead())+' beats':'Beats',Object.keys(beats).sort((a,b)=>beats[b]-beats[a]).map(k=>kw(k,beats[k])).join(' '))+
    (works.length?row('Combos',works.map(s=>`<span class="j-works s-${s}">${glyph(s)}${big(word(s))} <b>${power(s)}%</b></span>`).join(' ')):'')+
    (miss?row('Missing',big(miss)):'')+(gone.length&&!last?row('No use',`${bossOf().name} ignores ${and(gone.map(sw))}`,'later'):'')+'</ul>');
}
// Something new, explained once with a scene.
const tip=(scene,words)=>{ const t=el('div','j-tip'); t.append(scene,el('p',null,words)); return t; };
const fresh=()=>game.n===1&&game.wins<1;
function show(h,f) { box.querySelector('.d-head')?.remove(); box.querySelector('.d-foot')?.remove(); if (h) box.append(h); if (!f) return; box.append(f);
  // On a small screen, the least important words go first.
  for (const c of ['less','little','least']) if (f.lastChild.getBoundingClientRect().bottom>f.getBoundingClientRect().bottom-8) f.classList.add(c);
}
function threads(id) {
  const m=game.match;
  if (!id) return S.link([]);
  const theirs=m.foe.includes(id), others=theirs?m.mine:m.foe, band=theirs?m.foe:m.mine, dead=gate()&&theirs;
  const pairs=others.flatMap(x=>[R.beats(id,x)&&(!gate()||isHero(id))&&{from:key(id),to:key(x),look:'up'},R.beats(x,id)&&(!gate()||isHero(x))&&{from:key(x),to:key(id),look:'down'}].filter(Boolean));
  const signs=dead?[]:split(known(id)).flatMap(([t])=>partners(id,t,band).map(x=>({from:key(t[0]==='+'?id:x),to:key(t[0]==='+'?x:id),look:'sign',color:G.signs[t.slice(1)].color})));
  S.link(pairs.concat(signs));
}
// Under everybody one line that matters: what those you can have beat, what
// theirs are, and any combo they would make with your team.
const line=(cls,html)=>`<i class="j-l ${cls}">${html}</i>`;
const pairs=(id,band)=>gate()&&game.match.foe.includes(id)?[]:[...new Set(split(known(id)).filter(([t])=>!useless(t)&&partners(id,t,band).length).map(([t])=>t.slice(1)))];
function badge(id,band) {
  const m=game.match, theirs=m.foe.includes(id), side=band||(theirs?m.foe:m.mine), free=!side.includes(id), k=R.prey(id), out=[], l=pairs(id,side);
  if (theirs) { if (!gate()||R.hero.learned.includes(R.kind(id))) out.push(line('k-'+R.kind(id),one[R.kind(id)])); }
  else if (!free && (S.tall()||m.size>7)) return '';
  else if (!gate()||isHero(id)) out.push(k.length>1?line('all',`Beats ${k.length} kinds`):line('k-'+k[0],'Beats '+kinds[k[0]]));
  if (free&&l.length || gate()&&!theirs&&!isHero(id)) out.push(l.length?line('s-'+l[0]+' combo',l.length>1?l.length+' combos':big(word(l[0]))+' combo'):line('none','No combo'));
  return `<span class="j-b">${out.join('')}</span>`;
}
const tag=(id,more='',band)=>`<small${isHero(id)?' class="hero"':name(id).length>12?' class="long"':''}>${text(called(id))}${stars(id)}</small>${badge(id,band)}${more}`;
const look=id=>()=>{ picked=id; refresh(); };
const hover=id=>on=>{ over=on?id:over===id?null:over; clearTimeout(hover.t); hover.t=setTimeout(refresh,on?0:60); };

/* ---------- where everyone stands ---------- */
// Phones are planned from top to bottom: rows of fighters, each with room for
// the tallest one in it and for the words under their feet, which do not shrink
// with the field. The field is then as large as fits.
const TOP=140, WORDS={mine:22,foe:20,seat:24};
const room_=(ids,band)=>ids.some(x=>pairs(x,band).length)&&!gate()?54:37;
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
  const m=game.match, rows=[], two=deep(m,'mine')>1;
  for (let i=0;i<game.order.length;i+=4) rows.push(game.order.slice(i,i+4));
  return lay=stack([{u:0,px:22},{u:46,px:WORDS.foe},...rows.map(l=>({u:tallest(l),px:room_(l,m.mine)})),{u:0,px:20},...(two?[{u:46,px:WORDS.mine}]:[]),{u:50,px:WORDS.mine}]);
}
const span=()=>v.vw/lay.z, stride=(m,side)=>Math.min(Math.max(100,76/lay.z),(span()-14)/across(m,side));
const feet=(id,y)=>y-(id?FO.units[id].r:15)*.85;
function place(side,i,id) {
  const m=game.match, s=side==='mine'?-1:1;
  if (S.tall()) { const c=across(m,side), row=Math.floor(i/c), n=Math.min(c,m.size-row*c); return {x:700+(i%c-(n-1)/2)*stride(m,side),y:feet(id,lay.at.at(side==='mine'?-deep(m,side)+row:1+row))}; }
  const full=m.size>7, per=full?Math.ceil(m.size/2):4, col=Math.floor(i/per), step=full?per>4?61:68:74;
  return {x:700+s*(416-col*98),y:(full?316:330)+(i%per)*step+col*step/2};
}
function sides(m) {
  const list=[];
  for (const side of ['mine','foe']) m[side].forEach((id,i)=>{
    const theirs=side==='foe'&&m.from[id];
    list.push({key:key(id),id,...place(side,i,id),team:side==='mine'?1:0,words:tag(id),look:'in '+side+(m.size>7?' thin':'')+(theirs?' raised':'')+(id===picked?' on':''),go:look(id),over:hover(id),say:called(id)+', beats '+beaten(id),hop:side==='mine',done:()=>FO.audio.play('thump')});
  });
  return list;
}
const tint={mine:'#2f86ff',foe:'#ff4a3a',vale:'#8a4dff',camp:'#ffb04a'};
const spot=(side,p)=>({x:p.x,y:p.y+13,w:44,h:19,tint:tint[side]});
// Ground from the first of some rows to the last, with room for the words.
const ground=(first,last,words,col)=>{ const y0=first-50, y1=last+words/lay.z+4; return {x:700,y:(y0+y1)/2,w:span()-14,h:y1-y0,tint:col,zone:true}; };
const seats=m=>['mine','foe'].flatMap(side=>{
  const mine=side==='mine', long=S.tall(), n=deep(m,side), x=mine?336:1064, a=long&&lay.at.at(mine?-n:1), b=long&&lay.at.at(mine?-1:n), col=mine||!m.last?tint[side]:tint.vale;
  return [long?ground(a,b,WORDS[side],col):{x,y:446,w:206,h:334,tint:col,zone:true},
    {...(long?{x:700,y:a-50-9/lay.z}:{x,y:265}),look:'d-name '+side,html:mine?'Your team':m.captain?`${m.captain.name}’s team`:'Enemies'},
    ...Array.from({length:m.size},(_,i)=>({...spot(side,place(side,i)),tint:col}))];
});
const area=()=>S.tall()?{x0:700-span()/2,x1:700+span()/2,y0:TOP,y1:TOP+lay.h/lay.z}:{x0:222,x1:1240,y0:252,y1:622};
// Captains wait at the edge, on phones just out of sight, and fight too.
const boss=m=>[m.captain,...m.aides].filter(Boolean).map((c,i)=>({key:i?'aide '+c.name:'captain',id:c.id,...(S.tall()?{x:700+i*60,y:-60}:{x:1204,y:446+(i%2?-1:1)*Math.ceil(i/2)*(m.aides.length>3?64:82)}),team:0,look:'d-boss',words:i?`<small>${c.name}</small>`:''}));

/* ---------- who sets out ---------- */
// What each banner does when it is raised, once in a battle.
const raise={phoenix:'brings back 3 fallen fighters',storm:'blasts nearby enemies back',wolf:'sends your team after one enemy',oak:'halves the damage your team takes for 3 seconds',raven:'scares nearby enemies away'};
function home(first) {
  const panel=el('div','j-panel'), row=el('div','j-heroes'), all=J.heroes(game.seed), three=game.sign?all:J.banners(game), under=el('div','j-under');
  if (first) scenery=null;
  const card=(i,pic,words)=>{ const b=el('button','j-hero'+(picked===i?' on':'')); b.type='button'; b.append(pic,el('div',null,words)); b.onclick=()=>{ picked=i; FO.audio.unlock(); FO.audio.play('click'); swap(home); }; row.append(b); };
  let go_;
  if (!game.sign) {
    panel.append(el('div','j-title',`<h1>Choose a banner</h1><p>It decides which mark your hero leaves on enemies.${game.wins?` Won so far: ${game.wins}.`:''}</p>`));
    three.forEach((s,i)=>{ const d=FO.banners.get(G.signs[s].banner); card(i,el('span','j-cloth',FO.bannerArt.icon(d.id,84,true)),`<b>${d.name}</b><p>${sw(s)} marks</p>`); });
    const s=three[picked], d=s&&FO.banners.get(G.signs[s].banner);
    under.append(combo(s||three[0],all[0].id));
    under.append(el('p','j-note',d?`Once per battle, your banner ${raise[d.id]}.`:'Then a teammate sets the mark off, for big damage.'));
    go_=button('d-go',d?'Choose '+d.name:'Choose a banner',()=>{ J.carry(game,s); picked=null; save(); FO.audio.play('raise'); swap(home); });
  } else {
    panel.append(el('div','j-title','<h1>Choose a hero</h1><p>Your hero fights in every battle.</p>'));
    three.forEach((h,i)=>card(i,face(h.id,1),`<b>${h.name}</b><small>${text(name(h.id))}</small><p>Beats ${kw(R.prey(h.id)[0])}</p>`));
    const h=three[picked];
    if (h) {
      // Who they can become, and any boss they will hardly hurt.
      under.append(el('p','j-note',text(say(h.id))+'. Can become:'),el('div','j-tree',R.next(h.id).map(x=>`<span>${mug(x)}<b>${text(name(x))}</b><small>${deeds_(G.lesson[x])}</small></span>`).join('')));
      const no=game.bosses.filter(b=>b.kinds.includes(R.kind(h.id)));
      if (no.length) under.append(el('p','j-note down',`Barely hurts ${and(no.map(b=>text(the(b.name))))}, the boss of chapter ${game.bosses.indexOf(no[0])+1}.`));
    } else under.append(duel(three[0].id),el('p','j-note','Everyone beats one kind of enemy: double damage to them.'));
    go_=button('d-go',h?'Start as '+h.name:'Choose a hero',()=>{ J.choose(game,h); FO.audio.play('raise'); leaveRoad(()=>go(road,'road')); });
  }
  go_.disabled=picked==null; panel.append(row,under,acts(go_));
  if (first) Road.open(box,{land:3,crew:all.map(h=>h.id),...giant(1)},panel); else put(panel);
}

/* ---------- short scenes that show how things work ---------- */
// Somebody who does a thing with a mark, for the scenes to use.
const partner=(t,not)=>Object.keys(R.table).find(id=>R.step(id)===1 && G.lesson[id]===t && key(id)!==key(not) && FO.units[id].r<18)||Object.keys(R.table)[0];
// One adds a mark, another sets it off, and the enemy loses a share of their health.
function combo(s,id,n=power(s)) {
  const foe=R.table.gob_brute?'gob_brute':'goblin', bare=t=>coin(t,1,'plain').replace(' no','');
  return el('div','j-scene s-'+s,`<span class="one">${mug(id)}<small>Adds ${sw(s)}</small></span><span class="them">${bare('+'+s)}<b>−${n}%</b>${mug(foe,0)}<i class="hp"><u style="--n:${n}%"></u></i></span><span class="two">${mug(partner('!'+s,id))}<small>Sets off ${sw(s)}</small></span>`);
}
// One who beats the other's kind hits twice as hard.
function duel(id) {
  const k=R.prey(id)[0], foe=Object.keys(R.table).find(x=>!R.step(x)&&R.kind(x)===k);
  return el('div','j-scene duel',`<span class="one">${mug(id)}<small>Beats ${kw(k)}</small></span><span class="them"><b>2×</b>${mug(foe,0)}<i class="hp"><u style="--n:50%"></u></i><small class="k-${k}">${one[k]}</small></span>`);
}
// Change the panel without starting the picture again.
const put=panel=>{ const old=box.querySelector('.j-panel'), same=old.offsetHeight; old.replaceWith(panel); if (panel.offsetHeight!==same) { panel.style.minHeight=same+'px'; } };
const swap=screen=>screen(false);
function leaveRoad(next) { const c=Road.fade(); D.frame=null; next(); if (c) { box.append(c); c.onanimationend=()=>c.remove(); } }

/* ---------- how to play ---------- */
// One page, open from any screen, with the same signs the game uses.
const acts=(...buttons)=>{ const b=el('div','d-acts'), q=button('d-back j-help','?',guide); q.setAttribute('aria-label','How to play'); b.append(q,...buttons); return b; };
function guide() {
  const s=game.sign||'fire', id=game.hero?.id||J.heroes(game.seed)[0].id, b=bossOf(), row=(title,pic,words)=>`<li><h3>${title}</h3>${pic}<p>${words}</p></li>`;
  over_page('j-page','How to play',`<h2>How to play</h2><ul>`+
    row('Kinds',duel(J.heroes(game.seed)[0].id).outerHTML,'Every fighter beats one kind of enemy, for double damage.')+
    row('Combos',combo(s,id,G.START).outerHTML,`One fighter adds a mark, another sets it off for ${G.START}% of an enemy’s health. The mark you use most gets stronger after every battle.`)+
    row('Camp',`<div class="j-pics">${mug(id)}${arrow}${mug(R.next(id)[0]||id)}<i class="d-star">★</i></div>`,'Keep some of your team and evolve one of them. Evolving teaches a mark.')+
    row('Bosses',`<div class="j-pics">${mug(whose(b),0)}</div>`,'Beat the boss to finish the chapter. Lose and the run is over. Only your hero does double damage to bosses.')+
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
    const t=m.teaches&&(l?G.lesson[m.teaches]:m.teaches), more=t&&l&&!R.prey(game.hero.id).includes(l.style), row_=(name,html)=>`<li><span>${name}</span><p>${html}</p></li>`;
    const folk=el('div','j-folk'); for (const id of (last?m.pool:m.pool.slice()).sort((a,b)=>R.step(b)-R.step(a)||(R.kind(a)<R.kind(b)?-1:1))) folk.append(face(id,1));
    if (last) b.append(el('p','j-line',m.aides.length?`${and(m.aides.map(a=>`<b class="foe">${a.name}</b>`))} joined, because you lost to them.`:'Nobody joined, because you lost to no one.'),folk);
    else if (l) b.append(el('ul','j-facts',row_('Rival',`<b class="foe">${l.name}</b> likes ${kw(l.style)}`)+row_('You learn',`to ${deed(t)}${more?`,<br>or to beat ${kw(l.style)}`:''}`)),folk);
    else if (m.type==='recruit') b.append(el('p','j-line','Pick one of these three. Win a small battle and they join you.'),folk);
    else b.append(el('p','j-line',m.type==='train'?'One of your fighters evolves. No battle.':`${text(lead())} learns to ${deed(t)}. No battle.`));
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
function crowd(m) {
  const long=S.tall(), n=game.order.length, per=long?4:5, rows=Math.ceil(n/per), list=[];
  game.order.forEach((id,i)=>{
    const row=Math.floor(i/per), size=Math.min(per,n-row*per), dx=long?Math.min(Math.max(190,96/lay.z),(span()-6)/Math.max(3,size)):100;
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
  const can=picked && m.pool.includes(picked), done=!m.turn, l=m.captain?.name;
  const next=done ? button('d-go','To battle',battle)
    : button('d-go',!turn?l+' picks':can?'Pick '+name(picked):'Tap a fighter',()=>choose(picked));
  next.disabled=!done && !(turn && can);
  // With nobody picked out: what your team can do so far. The first battle
  // shows how kinds work instead.
  const hint=m.type==='recruit'&&!m.log.length ? el('p','j-note','Pick one to fight beside you. If you win, they stay.') : fresh()&&m.log.length<4 ? tip(duel(game.hero.id),`Take turns picking. Everyone beats one kind, for double damage, so watch what ${l} picks.`) : team(m.mine,`${m.mine.length} of ${m.size}`);
  show(head(here().name,done?'Ready to fight':m.captain?'You pick in turns':'Small battle',m),foot(id,hint,next));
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
  // What changed, one line for each, in the order it happens on the field.
  const say_=(pic,words,cls='')=>`<li class="j-beat ${cls}"><i>${pic}</i><span>${words}</span></li>`, boss_=text(the(bossOf().name)), lines=[
    ...(!won&&m.type!=='shrine'&&game.late?[say_('⌛',LATE)]:[]),
    ...(new_?[say_(mug(new_),`The ${text(name(new_))} ${won?'joins you':'leaves'}.`)]:[]),
    ...(m.type==='shrine'||offers.length===1?[say_(mug(h.id),`${text(lead())} learned to ${deed(t)}.`)]:[]),
    ...(grew?[say_(coin('!'+grew[0],1,'plain'),`Your ${sw(grew[0])} combos are stronger: <b>${power(grew[0])}%</b> of an enemy’s health, up from ${power(grew[0])-grew[1]}%.`)]:[]),
    ...(x.length?[say_(mug(x[0].id,0,'foe'),won?`The ${text(name(x[0].id))} you left behind joins ${boss_}’s army.`:`${and([l.name,...x.map(t=>'the '+text(name(t.id)))])} join ${boss_}’s army.`,'two')]:[])];
  const camping=what=>()=>{ J.learn(game,m,what); game.told=1; FO.audio.play('raise'); field(camp,'camp'); };
  const choice=(what,html)=>{ const b=button('d-go j-pick','',camping(what)); b.innerHTML=html; return b; };
  const buttons=quick?[button('d-go','Continue',()=>{ J.onward(game); on(); })]:boss?[button('d-go','Choose a reward',()=>{ game.told=1; go(prize,'prize'); })]
    :offers.length>1?[choice('mark',`<span><i>${big(deed(t))}</i><small>${t[0]==='+'?'on every hit':`for ${power(t.slice(1))}% of their health`}</small></span>`),choice('kind',`<span><i>Beat ${kw(l.style)}</i><small>double damage</small></span>`)]:[button('d-go','Make camp',camping('mark'))];
  const seenAll=game.told||!first;
  const f=foot(null,'',...buttons);
  f.querySelector('.hint').innerHTML=`<ul class="j-news">${lines.join('')}</ul>${offers.length>1?`<p class="j-ask">What should ${text(lead())} learn?</p>`:''}`; f.classList.toggle('told',!!seenAll);
  show(head(m.type==='shrine'?here().name:won?'Battle won':'Battle lost','',null),f); box.querySelector('.d-head').classList.add('big',won?'won':'lost');
  const gem=`<small class="hero">${text(lead())}</small>`;
  const cast=stage=>[
    {key:key(h.id),id:h.id,...at,...(!won&&stage>1?{x:tall?600:480,y:500}:{}),team:1,words:stage||won===false?gem:'<small class="hero">'+text(lead())+'</small>',look:'plain'},
    ...(new_&&(won||!stage)?[{key:key(new_),id:new_,...them,team:won?1:3,face:-1,words:`<small>${text(name(new_))}</small>`,look:'plain'}]:[]),
    ...(!l||won&&stage>1?[]:[{key:'captain',id:l.id,...them,...(won&&stage?{x:them.x+260,y:them.y-20}:{}),team:0,words:`<small class="vile">${l.name}</small>`,look:'plain'}]),
    ...x.map((t,i)=>({key:'raised'+i,id:t.id,x:(tall?700:704)+i*(tall?104:120)-(x.length-1)*(tall?52:60),y:360,team:0,words:stage>1?`<small class="vale">${text(name(t.id))}</small>`:'',look:'plain'}))];
  S.mark([]); S.link([]); S.look(tall?{x0:540,x1:860,y0:170,y1:v.vh<700?600:560}:{x0:430,x1:970,y0:170,y1:560},first);
  if (seenAll) { stand(cast(2)); return; }
  stand(cast(0)); h.size>1.01&&won&&(S.unit(key(h.id)).size=h.size-.05);
  const fx=FO.fx, flash=(u,a,b)=>{ if (!u) return; const {x,y}=u, r=u.def.r; fx.pillar(x,y+r*.8,r*2.6,300,a,.8); fx.glow(x,y,r*3.6,b,.9,.7); fx.wave(x,y+r*.8,r*3.4,a,4,.6); fx.sparks(x,y,a,20,190,.06); };
  const step=(ms,f)=>{ beat=setTimeout(()=>{ if (view===after) f(); },ms*(D.pace??1)); };
  step(1300,()=>{
    if (won) { stand(cast(1)); const u=S.unit(key(h.id)); u.size=h.size; flash(u,t?G.signs[t.slice(1)].color:'#ffd873','#fff2b8'); FO.audio.play('raise'); }
    f.classList.add('one');
    step(x.length?1700:500,()=>{ stand(cast(2)); x.forEach((t,i)=>flash(S.unit('raised'+i),'#8a4dff','#d9c2ff')); FO.audio.play('whoosh'); f.classList.add('told'); game.told=1; save(); });
  });
}

/* ---------- a boss's reward ---------- */
const person='M8 0a3.500 3.500 0 1 1-.01 0zM1 16c0-5 3-8 7-8s7 3 7 8z';
function prize(first) {
  const panel=el('div','j-panel'), row=el('div','j-heroes'), m=game.match, s=J.top(game), three=J.prizes(game);
  if (first) scenery=null;
  const crowd=n=>`<span class="j-crowd">${draw(person).repeat(n)}</span>`, what={
    seat:[crowd(1)+'<b class="j-big">+1</b>','Bigger team','One more can stay at every camp.'],
    marks:[coin('!'+s,1,'large plain'),`Stronger ${word(s)}`,`${big(word(s))} combos take ${power(s)+J.PRIZE}%, not ${power(s)}%.`],
    stars:['<i class="d-star j-big">★★★</i>','Evolve three','At this camp, instead of one.'],
  };
  panel.append(el('div','j-title',`<h1>Choose a reward</h1><p>Your team goes on to chapter ${J.chapter(m.n)+1}.</p>`));
  three.forEach((id,i)=>{ const [pic,title,line]=what[id], b=el('button','j-hero'+(picked===i?' on':'')); b.type='button'; b.append(el('span','j-cloth',pic),el('div',null,`<b>${title}</b><p>${line}</p>`)); b.onclick=()=>{ picked=i; FO.audio.unlock(); FO.audio.play('click'); swap(prize); }; row.append(b); });
  const take=button('d-go',picked==null?'Choose one':'Take it',()=>{ J.prize(game,three[picked]); FO.audio.play('raise'); leaveRoad(()=>field(camp,'camp')); });
  take.disabled=picked==null; panel.append(row,acts(take));
  if (first) Road.open(box,{land:J.landAt(m.n),crew:[game.hero.id,...m.mine.filter(id=>!isHero(id))],boss:null},panel); else put(panel);
}

/* ---------- the camp: who stays, and what they become ---------- */
// The hero first, then up to seven more.
const many=()=>1+J.room(game).seats;
const seat=(i,id)=>{ const n=many(); return S.tall()?{x:700+(i-(n-1)/2)*Math.min(190,(span()-6)/n),y:feet(id,lay.at.at(-1))}:i?n>7?{x:276+((i-1)%4)*90,y:440+Math.floor((i-1)/4)*106}:n>5?{x:314+((i-1)%3)*96,y:434+Math.floor((i-1)/3)*106}:{x:352+((i-1)%2)*116,y:434+Math.floor((i-1)/2)*106}:{x:410,y:340}; };
function phone2(rest,tiers) {
  const band=[heroTo||game.hero.id,...kept.values()], low=[{u:0,px:20},{u:52,px:WORDS.seat}], one={u:Math.min(66,tallest(rest)),px:14}, tree=l=>[one,...l.map(ids=>({u:tallest(ids),px:54})),...low];
  const all=[{u:tallest(rest.slice(0,4)),px:room_(rest.slice(0,4),band)+4},{u:tallest(rest.slice(4)),px:rest.length>4?room_(rest.slice(4),band)+4:0},...low];
  const z=Math.min(stack(all).z,stack(tree(tiers)).z,1);
  return lay=stack(picked?tree(tiers):all,z);
}
function wide(tiers) {
  const a=area(), h=S.room().h, z=Math.min(v.vw/(a.x1-a.x0),h/(a.y1-a.y0)), rows=[{u:44,px:30},...tiers.map(ids=>({u:tallest(ids),px:48}))];
  return lay=spread(rows,h,z,(a.y0+a.y1)/2-h/2/z,h-sum(rows.map(r=>r.px+r.u*z)));
}
// The two who could be next, so a path can be chosen with both in mind.
function ahead() {
  const row=el('div','d-next'), n=game.n+(J.type(game.n+1)==='stop'?2:1), next=J.fork({...game,n});
  for (const {captain:c,last} of next) { const d=el('div',null,`<p><b>${c.name}</b> ${last?'is next':'likes '+kw(c.style)}</p>`); d.prepend(face(c.id,0)); if (last) d.className='vale'; row.append(d); }
  if (!next[0].last) row.prepend(el('small',null,'Next, one of'));
  return row;
}
// Nobody can have more stars than this chapter allows.
const capped=id=>!isHero(id) && R.next(id).length>0 && R.step(id)>=J.cap(game.n);
function camp(first) {
  const m=game.match, H=game.hero, long=S.tall(), forms=J.can(game,H.id), room=J.room(game), yard=m.type==='train';
  if (first) {
    kept=new Map(); heroTo=forms.length?null:H.id; box.classList.add('camp'); scenery={id:here().id,y:long?130:258};
    if (!heroTo) { picked=H.id; aim=forms.length===1?forms[0]:null; }
    // In the yard everyone is staying already.
    if (yard) for (const id of m.mine.slice(1)) kept.set(id,id);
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
  const who=over||aim||picked, buttons=[];
  if (picked) {
    const same=!yard&&here_&&kept.get(picked)===aim, b=button('d-go',yard&&kept.get(picked)===aim?(ways.length?'Choose a form':'Can’t evolve'):same?'Let them go':full?'No room for more':!aim?'Choose a form':aim===picked&&!mineNow?'Keep as is':!can&&!mineNow?'Can’t evolve more':'Become '+name(aim),same?()=>{ kept.delete(picked); back(); }:stay);
    b.disabled=!!full||!aim||!same&&aim!==picked&&!mineNow&&!can||yard&&kept.get(picked)===aim; buttons.push(b); if (!mineNow||heroTo) buttons.push(button('d-back','Back',back));
  } else buttons.push(button('d-go',heroTo?'Continue':'Evolve '+lead(),()=>{
    if (!heroTo) { picked=H.id; return camp(); }
    if (yard) game.log.push({n:game.n,type:m.type,place:m.place});
    J.leave(game,m,heroTo,[...kept]); game.match=null; maybe={}; FO.audio.play('march'); go(road,'road');
  }));
  const mates=[heroTo||H.id,...kept.values()], hint=fresh()&&!yard&&!grew?tip(combo(game.sign,heroTo||H.id),'Evolving teaches a mark. When one fighter adds it and another sets it off, that’s a combo.'):team(mates,`${staying.length} of ${room.seats} staying`);
  const f=foot(who,hint,...buttons);
  if (who && capped(who) && !ways.length) f.querySelector('.j-facts')?.append(el('li','','<span>Evolves</span><p>Next chapter</p>'));
  show(head(yard?here().name:'Camp',mineNow&&!heroTo?`Choose what ${text(lead())} becomes`:yard?left>0?'Choose who evolves':'All done':seats<1&&left<1?'All done':big([seats>0&&`keep <b>${seats}</b>${staying.length?' more':''}`,left>0&&`evolve <b>${left}</b>${grew?' more':''}`].filter(Boolean).join(', ')),null,ahead()),f);
  const tiers=ways.length?[ways]:[];
  if (long) phone2(rest,tiers); else wide(tiers);
  const width=long?span():600, mid=long?700:850, list=[], links=[], band=[heroTo||H.id,...kept.values()];
  const goTo=id=>()=>{ picked=id; aim=isHero(id)?heroTo&&heroTo!==H.id?heroTo:forms.length===1?forms[0]:null:kept.get(id)||id; if (isHero(id)&&!forms.length) aim=id; FO.audio.play('click'); camp(); };
  if (heroTo) list.push({key:key(H.id),id:heroTo,...seat(0,heroTo),team:1,hop:true,words:tag(heroTo,'',band),look:'free in'+(mineNow?' on':''),go:forms.length?goTo(H.id):()=>{ over=over===heroTo?null:heroTo; picked=null; camp(); },over:hover(heroTo),say:lead()});
  staying.forEach((x,i)=>{ const to=kept.get(x); list.push({key:key(x),id:to,...seat(1+i,to),team:1,hop:true,words:tag(to,'',band),look:'free in'+(x===picked?' on':''),go:goTo(x),over:hover(to),say:name(to)+', staying'}); });
  rest.forEach((x,i)=>{
    const n=picked?rest.length:i<4?Math.min(4,rest.length):rest.length-4, j=picked||i<4?i:i-4, off=j-(n-1)/2;
    const at=picked?{x:mid+off*Math.min(long?80:92,width/(n+.3)),y:feet(x,lay.at[0])+(!long&&n>6&&i%2?24:0)}:{x:mid+off*Math.min(long?112/lay.z:120,width/(n+.2)),y:long?feet(x,lay.at[i<4?0:1]):400+(i<4?0:124)};
    list.push({key:key(x),id:x,...at,team:1,words:picked?'':tag(x,'',band),look:'free'+(picked?' row':'')+(x===picked?' on':'')+(!isHero(x)&&seats<1?' shut':''),over:hover(x),say:called(x),go:goTo(x)});
  });
  ways.forEach((x,i)=>{
    const to='to '+x;
    list.push({key:to,id:x,x:mid+(i-(ways.length-1)/2)*Math.min(150,width/ways.length),y:feet(x,lay.at[1]),team:3,words:tag2(x,band,ways.length>3),look:'free path'+(x===aim?' on':'')+(can||mineNow?'':' shut'),over:hover(x),say:'Become '+name(x)+', beats '+beaten(x)+', '+does(G.lesson[x]),
      go:()=>{ if (x===aim) stay(); else { aim=x; FO.audio.play('click'); camp(); } }});
    links.push({from:key(picked),to,look:x===aim?'gold':'path'});
  });
  stand(list); S.look(area(),first); S.link(links);
  S.mark([long?ground(lay.at.at(-1),lay.at.at(-1),WORDS.seat,tint.camp):{x:410,y:446,w:many()>7?380:many()>5?312:270,h:334,tint:tint.camp,zone:true},
    {...(long?{x:700,y:lay.at.at(-1)-50-9/lay.z}:{x:410,y:265}),look:'d-name mine',html:'Staying'},...Array.from({length:many()},(_,i)=>({...spot('camp',seat(i)),tint:i?tint.camp:'#ffe08a'}))]);
}
// A form not taken yet, with what it would teach set apart.
const tag2=(id,band,many_)=>{ const t=G.lesson[id], k=R.prey(id), has=partners(id,t,band).length&&!useless(t);
  return `<small${name(id).length>12||many_?' class="long"':''}>${text(name(id))}${stars(id)}</small><span class="j-b">${isHero(id)||gate()?'':line('k-'+k[0],'Beats '+kinds[k[0]])}${isHero(id)&&game.hero.seen.includes(id)?line('does',text(say(id))):line(`s-${t.slice(1)} learns${has?' combo':''}`,`${big(deeds_(t)).replace(/<[^>]+>/g,'')}`)}</span>`; };

/* ---------- the end ---------- */
function reasons() {
  const m=game.match, out=[], k=game.kos||{}, by=[...m.foe,m.captain.id,...m.aides.map(a=>a.id)].filter(id=>k['their '+id]).sort((a,b)=>k['their '+b]-k['their '+a])[0];
  const why=(pic,words)=>out.push(`<li><i>${pic}</i><span>${words}</span></li>`), L=text(the(m.captain.name)), who=id=>m.aides.concat(m.captain).find(a=>a.id===id)?.name||'The '+text(name(id));
  if (game.won) {
    const best=top(m.mine);
    if (best) why(mug(best),`${isHero(best)?text(lead()):'The '+text(name(best))} beat ${k[best]} ${k[best]===1?'enemy':'enemies'}, more than anyone else.`);
  } else {
    if (game.late) why('⌛',LATE);
    if (by) why(mug(by,0,'foe'),`${who(by)} beat ${k['their '+by]} of yours.${m.from[by]?` You left them at ${text(the(m.from[by]))}.`:''}`);
    if (m.aides.length) why(mug(m.aides[0].id,0,'foe'),`${and(m.aides.map(a=>a.name))} fought for ${L}, because you lost to them.`);
    const weak=m.mine.filter(x=>!isHero(x)&&dull(x)), idle=m.mine.filter(x=>!split(known(x)).some(([t])=>!useless(t)&&partners(x,t,m.mine).length));
    if (weak.length) why(mug(weak[0]),`${big(times(weak.length))} of your ${times(m.mine.length)} barely hurt ${L}: it ${resists(bossOf()).replace(/^R/,'r')}.`);
    if (idle.length) why(mug(idle[0]),`${big(times(idle.length))} had no working combo.`);
  }
  const s=Object.keys(game.grown).sort((a,b)=>power(b)-power(a))[0], n=s&&game.bursts?.[s]||0;
  if (n) why(coin('!'+s,1,'plain'),`Your ${sw(s)} combos went off ${n===1?'once':n+' times'}, for up to ${power(s)}% each.`);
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
