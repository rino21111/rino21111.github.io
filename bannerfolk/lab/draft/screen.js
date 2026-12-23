// The rough draft's screens: the draft, who to keep and the end of a season.
// They all stand on the battlefield (stage.js). The fight in between is the
// game's own (js/march.js).
(function (FO) {
'use strict';
const R=FO.draftRules, S=FO.draftStage, w=FO.world, v=FO.view, box=document.getElementById('draft'), D=FO.draft, KEY='bannerfolk.draft.5';
const wait=ms=>new Promise(r=>setTimeout(r,ms*(D.pace??1)));
const name=id=>FO.units[id].name, sum=l=>l.reduce((n,x)=>n+x,0);
const el=(tag,cls,html)=>{ const n=document.createElement(tag); if (cls) n.className=cls; if (html!=null) n.innerHTML=html; return n; };
const text=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const say=id=>FO.units[id].rule||FO.units[id].desc||'';
const plural=(n,one)=>n+' '+one+(n===1?'':one.endsWith('h')?'es':'s');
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
const kinds={foot:'foot soldiers',armour:'armour',fast:'fast fighters',flyer:'flyers',shooter:'shooters',caster:'casters',giant:'giants'};
const one={foot:'Foot soldier',armour:'Armour',fast:'Fast',flyer:'Flyer',shooter:'Shooter',caster:'Caster',giant:'Giant'};
// A star for every step along a path.
const shine=id=>R.step(id)?`<i class="d-star">${'★'.repeat(R.step(id))}</i>`:'';
const key=R.family, list2=l=>l.length>2?l.slice(0,-1).join(', ')+' and '+l.at(-1):l.join(' and '), prey=id=>R.prey(id).map(icon).join(''), beaten=id=>list2(R.prey(id).map(k=>kinds[k]));
const button=(cls,words,go)=>{ const b=el('button',cls,text(words)); b.type='button'; b.onclick=go; return b; };
let game, picked, over, busy, quote='', kept, aim, view, falls=[], best=0;

/* ---------- the season, a few names and numbers ---------- */
function save() { try { localStorage.setItem(KEY,JSON.stringify({game,best})); } catch (_) { /* It still plays. */ } }
function load() {
  try {
    const d=JSON.parse(localStorage.getItem(KEY));
    best=d.best||0;
    const g=d.game, m=g.match, known=l=>Array.isArray(l) && l.every(id=>R.table[id]);
    if (known(m.mine) && known(m.foe) && known(m.pool) && Array.isArray(m.log) && ['draft','keep'].includes(g.stage)) game=g;
  } catch (_) { /* A new season, then. */ }
}
function season() {
  game={seed:Math.floor(Math.random()*2**31),wins:0};
  start([],[]);
}
function start(keep,released) {
  game.match={...R.match(game.wins+1,keep,released,game.seed),log:[]};
  game.stage='draft'; save(); raise(draft); foeTurn();
}
const plan=()=>({seed:(game.seed^Math.imul(game.match.n,0x2545f491))>>>0,field:3});
const scene=()=>FO.marchFields.route(3,plan().seed,FO.discovery.snapshot(FO.discovery.read())).scene;
// Put a screen up on a clear field.
function raise(screen) {
  picked=over=aim=null; quote=''; view=screen;
  box.hidden=false; S.open(scene());
  box.replaceChildren(S.layer);
  screen();
}
const refresh=()=>view();
S.onsize=refresh;

/* ---------- parts every screen uses ---------- */
const face=(id,team)=>{ const i=FO.tokenImg(FO.units[id],team); i.draggable=false; return i; };
function head(title,line,m,extra) {
  const h=el('header','d-head'), you=el('div','d-you',`<h1>${text(title)}</h1><p>${text(line)}</p>`);
  h.append(you);
  if (m) {
    const c=el('div','d-cap'), t=el('div',null,`<h2>Captain ${m.captain.name}</h2><p>${text(m.captain.tell)}</p>`);
    c.append(t,face(m.captain.id,0)); h.append(c);
    if (quote) h.append(el('q','d-quote',text(quote)));
  }
  if (extra) h.append(extra);
  return h;
}
// The one being looked at, large, with who they beat and who beats them.
const names=l=>l.length>3?l.slice(0,2).map(name).join(', ')+' and '+(l.length-2)+' more':l.map(name).join(l.length===2?' and ':', ').replace(/, ([^,]*)$/,' and $1');
// What someone in the draft could turn into, if they stay.
const future=id=>{ const l=R.paths(id); return l.length?`<p class="d-grow">Can become ${l.map(x=>`<span>${text(name(x))}${prey(x)}</span>`).join(' ')}</p>`:''; };
function foot(id,hint,...buttons) {
  const f=el('footer','d-foot'), m=game.match, grow=game.stage==='draft' && !m.foe.includes(id);
  if (id) {
    const theirs=m.foe.includes(id), others=game.stage==='keep'?[]:theirs?m.mine:m.foe, k=R.kind(id), pic=el('div','d-hero k-'+k);
    const good=others.filter(x=>R.beats(id,x)), bad=others.filter(x=>R.beats(x,id));
    pic.append(face(id,theirs?0:1));
    f.append(pic,el('div','d-say',`<h3>${text(name(id))}${shine(id)}</h3><p class="d-who"><span class="d-is">${icon(k)}${one[k]}</span>Beats ${list2(R.prey(id).map(p=>`<span>${icon(p)}${kinds[p]}</span>`))}</p>`+
      (good.length||bad.length?`<p class="d-now">${good.length?`<span class="up">Beats ${text(names(good))}.</span> `:''}${bad.length?`<span class="down">${text(names(bad))} beat${bad.length>1?'':'s'} them.</span>`:''}</p>`:grow&&R.paths(id).length?'':`<p>${text(say(id))}</p>`)+(grow?future(id):'')));
  } else f.append(el('div','d-say hint',`<p>${hint}</p>`));
  const b=el('div','d-acts'); b.append(...buttons); f.append(b);
  return f;
}
// The same thing on the field.
function threads(id) {
  const m=game.match;
  if (!id) return S.link([]);
  const others=m.foe.includes(id)?m.mine:m.foe;
  S.link(others.flatMap(x=>[R.beats(id,x)&&{from:key(id),to:key(x),look:'up'},R.beats(x,id)&&{from:key(x),to:key(id),look:'down'}].filter(Boolean)));
}
function show(h,f) {
  box.querySelector('.d-head')?.remove(); box.querySelector('.d-foot')?.remove();
  box.append(h,f);
}
// Phones write three stars as 3★, so names have room.
const stars=id=>S.tall()&&R.step(id)>1?`<i class="d-star">${R.step(id)}★</i>`:shine(id);
const tag=(id,more='')=>`<small${name(id).length>12?' class="long"':''}>${text(name(id))}${stars(id)}</small><span class="d-vs${R.prey(id).length>2?' three':''}">${icon(R.kind(id))}<u></u>${prey(id)}</span>${more}`;
const look=id=>()=>{ picked=id; refresh(); };
const hover=id=>on=>{ over=on?id:over===id?null:over; clearTimeout(hover.t); hover.t=setTimeout(refresh,on?0:60); };
// Phones are planned from top to bottom: rows of fighters, each with room for
// the tallest one in it and for the words under their feet, which do not shrink
// with the field. The field is then as large as fits.
const TOP=140, WORDS={full:40,badge:23,cost:22,all:60};
const tallest=ids=>Math.max(15,...ids.map(id=>FO.units[id].r))*2.75;
function stack(rows,most=9) {
  const h=S.room().h, px=sum(rows.map(r=>r.px)), u=sum(rows.map(r=>r.u)), z=Math.max(.45,Math.min(most,v.vw/376,(h-px)/u));
  return spread(rows,h,z,TOP,Math.max(0,h-px-u*z));
}
function spread(rows,h,z,top,left) {
  let y=0; const gap=left/(rows.length+1);
  return {z,h,at:rows.map(r=>{ y+=gap+r.u*z; const feet=top+y/z; y+=r.px; return feet; })};
}
let lay;
// The draft: their name, their squad, the pool, your squad, your name.
function phone() {
  const rows=[]; for (let i=0;i<game.order.length;i+=4) rows.push(game.order.slice(i,i+4));
  // Those who beat three kinds need two lines in a squad.
  WORDS.badge=game.order.concat(game.match.mine,game.match.foe).some(id=>R.prey(id).length>2)?36:23;
  return lay=stack([{u:0,px:17},{u:46,px:WORDS.badge+7},...rows.map(l=>({u:tallest(l),px:WORDS.full})),{u:50,px:WORDS.badge},{u:0,px:17}]);
}
const span=()=>v.vw/lay.z, stride=()=>Math.min(100,(span()-14)/7);
// Where someone's feet are is what lines up in a row, whatever their size.
const feet=(id,y)=>y-(id?FO.units[id].r:15)*.85;
// Seven places a side. Wide screens fight left to right, phones top to bottom.
function place(side,i,id) {
  const s=side==='mine'?-1:1, col=Math.floor(i/4);
  if (S.tall()) return {x:700+(i-3)*stride(),y:feet(id,lay.at.at(side==='mine'?-2:1))};
  return {x:700+s*(412-col*76),y:330+(i%4)*74+col*37};
}
function sides(m) {
  const list=[];
  for (const side of ['mine','foe']) m[side].forEach((id,i)=>{
    const team=side==='mine'?1:0;
    list.push({key:key(id),id,...place(side,i,id),team,words:tag(id),look:'in '+side+(id===picked?' on':''),go:look(id),over:hover(id),say:name(id)+', beats '+beaten(id),hop:side==='mine',done:()=>FO.audio.play('thump')});
  });
  return list;
}
// Each side has its own ground, well clear of everyone still to be picked.
const tint={mine:'#2f86ff',foe:'#ff4a3a'};
const spot=(side,p)=>({x:p.x,y:p.y+13,w:44,h:19,tint:tint[side]});
const ground=(y,words)=>({x:700,y:y+(words/lay.z-46)/2,w:span()-14,h:46+words/lay.z+8,tint:tint.mine,zone:true});
const under=words=>lay.at.at(-2)+4+(words+11)/lay.z;
const seats=m=>['mine','foe'].flatMap(side=>{
  const mine=side==='mine', long=S.tall(), x=mine?326:1074, y=long&&lay.at.at(mine?-2:1);
  return [long?{...ground(y,WORDS.badge),tint:tint[side]}:{x,y:446,w:176,h:334,tint:tint[side],zone:true},
    {...(long?{x:700,y:mine?under(WORDS.badge):y-52-8/lay.z}:{x,y:265}),look:'d-name '+side,text:mine?'Your squad':m.captain.name+'’s squad'},
    ...Array.from({length:R.SQUAD},(_,i)=>spot(side,place(side,i)))];
});
const area=()=>S.tall()?{x0:700-span()/2,x1:700+span()/2,y0:TOP,y1:TOP+lay.h/lay.z}:{x0:222,x1:1240,y0:252,y1:622};
// The captain waits at the edge, on phones just out of sight, and fights too.
const boss=m=>[{key:'captain',id:m.captain.id,...(S.tall()?{x:700,y:-60}:{x:1204,y:446}),team:0,look:'d-boss',words:''}];

/* ---------- the draft ---------- */
// Everyone waiting to be picked, those of a kind next to each other.
function crowd(m) {
  const long=S.tall(), n=game.order.length, across=long?4:5, rows=Math.ceil(n/across), dx=long?Math.min(190,(span()-6)/4):108, list=[];
  game.order.forEach((id,i)=>{
    const row=Math.floor(i/across), size=Math.min(across,n-row*across);
    list.push({id,x:700+(i%across-(size-1)/2)*dx,y:long?feet(id,lay.at[2+row]):436+(row-(rows-1)/2)*112+(i%2)*9});
  });
  return list.filter(p=>m.pool.includes(p.id));
}
function draft() {
  const m=game.match, turn=m.turn==='mine'&&!busy, id=over||picked;
  if (game.on!==m.n) {
    const o=Object.keys(R.kinds);
    game.on=m.n; game.order=m.pool.concat(m.log.map(x=>x.id)).sort((a,b)=>o.indexOf(R.kind(a))-o.indexOf(R.kind(b))||(a<b?-1:1));
  }
  const can=picked && m.pool.includes(picked), done=!m.turn;
  const go=done ? button('d-go','To the field',field)
    : button('d-go',!turn?m.captain.name+' is choosing':can?'Take '+name(picked):'Your pick',()=>choose(picked));
  go.disabled=!done && !(turn && can);
  const hint=done ? `Both squads are full. You have your banner, and ${m.captain.name} fights beside their squad.`
    : m.n===1 && !m.mine.length ? 'Take turns until you both have seven. Everyone is good against one kind of fighter, so watch who the captain takes. Whoever you leave fights against you.'
    : m.log.length?'Tap a fighter to see what they do.':(m.foe.length?m.captain.name+' brings trained fighters too. ':'')+'Each ★ is a step along a path, and makes a fighter a little stronger.';
  const line=done?'Ready to fight':m.pool.length+' left to pick';
  show(head('Match '+m.n,line,m),foot(id,hint,go));
  if (S.tall()) phone();
  const list=sides(m).concat(boss(m));
  for (const p of crowd(m)) {
    list.push({key:key(p.id),...p,team:3,face:-1,words:tag(p.id),go:()=>{ if (picked===p.id && turn) choose(p.id); else look(p.id)(); },over:hover(p.id),
      look:'free'+(p.id===picked?' on':'')+(p.id===game.eye?' eye':''),say:name(p.id)+', '+one[R.kind(p.id)]+', beats '+beaten(p.id)});
  }
  S.stand(list); S.mark(seats(m)); S.look(area()); threads(id);
}
async function choose(id) {
  const m=game.match;
  if (busy || m.turn!=='mine' || !m.pool.includes(id)) return;
  const wanted=R.pick(m.captain.style,m.pool,m.foe,m.mine);
  R.take(m,id); m.log.push({side:'mine',id});
  FO.audio.unlock(); FO.audio.play('raise');
  picked=over=null; quote=id===wanted&&m.pool.length?m.captain.mind:''; save(); draft();
  if (m.turn==='foe') { busy=true; draft(); await wait(850); busy=false; }
  await foeTurn();
}
async function foeTurn() {
  const m=game.match;
  if (busy || m.turn!=='foe') return;
  busy=true; draft();
  while (m===game.match && m.turn==='foe') {
    const id=R.pick(m.captain.style,m.pool,m.foe,m.mine);
    // Their eye runs over a few of them first.
    const others=R.shuffle(m.pool.filter(x=>x!==id),Math.random).slice(0,2);
    for (const x of [...others,id]) { game.eye=x; draft(); FO.audio.play('click'); await wait(x===id?420:260); }
    game.eye=null;
    R.take(m,id); m.log.push({side:'foe',id}); if (picked===id) picked=null;
    const n=m.log.filter(x=>x.side==='foe').length;
    quote=m.captain.lines[n%m.captain.lines.length];
    FO.audio.play('whoosh'); save(); draft();
    if (m.turn==='foe') await wait(700);
  }
  busy=false; draft();
}

/* ---------- to the fight and back ---------- */
async function field() {
  const m=game.match;
  if (busy) return;
  busy=true; picked=over=null; quote='';
  FO.audio.unlock(); FO.audio.play('march');
  D.match=m; D.foes=R.ranks(m.foe,m.captain); D.title='Match '+m.n+' · Captain '+m.captain.name;
  const crew=R.crew(m.mine);
  // Both squads run to their lines, and the fight opens on that same field.
  S.stand([...crew.map(p=>({key:key(p.id),id:p.id,x:p.x,y:p.y,team:1})),...D.foes.map(p=>({key:p.id===m.captain.id?'captain':key(p.id),id:p.id,x:p.x,y:p.y,team:0}))]);
  S.mark([]); S.link([]); S.look({x0:500,x1:920,y0:320,y1:600});
  box.classList.add('leaving');
  await wait(1100);
  const lead=crew.find(p=>p.id===game.carrier)||crew.find(p=>R.leads(p.id));
  const now={...plan(),crew,draft:false,picking:false,locked:false,regroup:0,history:[],discovery:FO.discovery.snapshot(FO.discovery.read())};
  if (game.banner) Object.assign(now,{banner:game.banner,captain:lead?.uid,leader:game.manual===false?null:lead?.uid});
  const from={...S.camera};
  falls=[]; busy=false;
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
const after=(o,s)=>{
  game.banner=s.banner; game.manual=!!s.leader; game.carrier=s.crew.find(p=>p.uid===s.captain)?.id;
  // Only drafted fighters count, once each, not whatever was raised in the fight.
  const seen=new Set(); game.kos={};
  for (const f of falls) if (f.side!==f.team && R.table[f.id] && !seen.has(f.team+f.id)) { seen.add(f.team+f.id); const by=(f.side?'':'their ')+f.by; game.kos[by]=(game.kos[by]||0)+1; }
};
D.won=(o,s)=>{
  after(o,s); game.wins++; best=Math.max(best,game.wins); game.stage='keep'; save();
  setTimeout(()=>{ kept=new Map(); raise(keep); },900);
};
D.lost=(o,s)=>{
  after(o,s);
  const last=game; game=null; save(); game=last;
  setTimeout(()=>raise(lost),1300);
};
const top=ids=>ids.filter(id=>game.kos?.[id]).sort((a,b)=>game.kos[b]-game.kos[a])[0];

/* ---------- who stays, and what they become ---------- */
// The four who stay stand apart enough for their names to fit.
const seat=(i,id)=>S.tall()?{x:700+(i-1.5)*Math.min(190,(span()-6)/4),y:feet(id,lay.at.at(-2))}:{x:352+(i%2)*116,y:366+Math.floor(i/2)*126};
// Phones: everyone in two rows, or in one with the paths below. Your ground is
// at the bottom of both, so the field keeps its size.
function phone2(rest,tiers) {
  const low=[{u:50,px:WORDS.full+4},{u:0,px:17}], one={u:44,px:WORDS.cost}, tree=l=>[one,...l.map(ids=>({u:tallest(ids),px:WORDS.full+4})),...low];
  const all=[{u:tallest(rest.slice(0,4)),px:WORDS.all},{u:tallest(rest.slice(4)),px:WORDS.all},...low];
  const z=Math.min(stack(all).z,stack(tree([[],[],[]])).z,stack(tree(tiers)).z,1);
  return lay=stack(picked?tree(tiers):all,z);
}
// Wide screens: the same, on a field that never changes size.
function wide(tiers) {
  const a=area(), h=S.room().h, z=Math.min(v.vw/(a.x1-a.x0),h/(a.y1-a.y0)), rows=[{u:44,px:46},...tiers.map(ids=>({u:tallest(ids),px:48}))];
  return lay=spread(rows,h,z,(a.y0+a.y1)/2-h/2/z,h-sum(rows.map(r=>r.px+r.u*z)));
}
const spare=()=>R.budget(game.wins)-sum([...kept.keys()].map(R.cost));
// The next two captains, so a path can be chosen with both in mind.
function ahead() {
  const row=el('div','d-next');
  ['Next','Then'].forEach((when,i)=>{
    const c=R.captain(game.wins+1+i,game.seed), one=el('div',null,`<p>${when}<b>${c.name}</b>${R.kinds[c.style]?`Loves ${icon(c.style)}<span>${kinds[c.style]}</span>`:'Answers<span> you</span>'}</p>`);
    one.prepend(face(c.id,0)); row.append(one);
  });
  return row;
}
function keep() {
  const m=game.match, long=S.tall(), left=spare(), squad=m.mine, staying=[...kept.keys()], rest=squad.filter(x=>!kept.has(x));
  const next=picked?R.paths(picked):[], full=picked&&!kept.has(picked)&&(R.cost(picked)>left||staying.length>=R.SEATS);
  const back=()=>{ picked=aim=null; keep(); };
  const stay=()=>{ if (full || !aim) return; kept.set(picked,aim); FO.audio.play('win'); picked=aim=over=null; keep(); };
  const star=top(squad), who=over||aim||picked, buttons=[];
  if (picked) {
    const have=kept.get(picked), b=button('d-go',have===aim&&aim?'Let them go':full?(staying.length>=R.SEATS?'No room left':'Costs too much'):!aim?'Choose a path':aim===picked?'Keep '+name(aim):'Become '+name(aim),
      have===aim&&aim?()=>{ kept.delete(picked); back(); }:stay);
    b.disabled=full||!aim; buttons.push(b,button('d-back','Back',back));
  } else buttons.push(button('d-go','Next: Captain '+R.captain(game.wins+1,game.seed).name,()=>start([...kept.values()],rest)));
  show(head('You beat '+m.captain.name,'Who stays, and what do they become?',null,ahead()),
    foot(who,`Tap whoever should stay, and choose what they become. They cost one for every ★ they’ll have. The rest go back in the pool.${star?` ${text(name(star))} did the most, with ${plural(game.kos[star],'KO')}.`:''}`,...buttons));
  const tiers=[]; for (let l=next;l.length;l=l.flatMap(R.paths)) tiers.push(l);
  if (long) phone2(rest,tiers); else wide(tiers);
  const room=long?span():600;
  const mid=long?700:850, list=[], links=[];
  const go=id=>()=>{ picked=id; aim=kept.get(id)||null; if (!R.paths(id).length) aim=id; FO.audio.play('click'); keep(); };
  staying.forEach((x,i)=>{ const to=kept.get(x); list.push({key:key(x),id:to,...seat(i,to),team:1,hop:true,words:tag(to),look:'free'+(x===picked?' on':''),go:go(x),over:hover(to),say:name(to)+', staying'}); });
  // Everyone else stands together, and steps back in a row while you look at one.
  rest.forEach((x,i)=>{
    const n=picked?rest.length:i<4?Math.min(4,rest.length):rest.length-4, j=picked||i<4?i:i-4, off=j-(n-1)/2;
    const at=picked?{x:mid+off*Math.min(long?80:92,room/(n+.3)),y:feet(x,lay.at[0])}:{x:mid+off*Math.min(120,room/4.3),y:long?feet(x,lay.at[i<4?0:1]):400+(i<4?0:124)};
    list.push({key:key(x),id:x,...at,team:1,words:tag(x,`<em class="cost"><span>Costs </span>${R.cost(x)}★</em>`),look:'free'+(picked?' row':'')+(x===picked?' on':'')+(R.cost(x)>left||staying.length>=R.SEATS?' shut':''),over:hover(x),say:name(x)+', costs '+R.cost(x),go:go(x)});
  });
  // The paths, each with where it leads after that, one step a row.
  next.forEach((x,i)=>{
    const at=mid+(i-(next.length-1)/2)*Math.min(150,room/next.length);
    let from=key(picked), deep=0;
    for (let y=x;y;y=R.paths(y)[0]) {
      const first=y===x, to='to '+y;
      list.push({key:to,id:y,x:at,y:feet(y,lay.at[1+deep]),team:3,words:tag(y),look:first?'free path'+(x===aim?' on':''):'free later',over:hover(y),say:(first?'Become ':'Later ')+name(y)+', beats '+beaten(y),
        go:()=>{ if (first && x===aim) stay(); else { aim=x; FO.audio.play('click'); keep(); } }});
      links.push({from,to,look:x===aim?'gold':'path'}); from=to; deep++;
    }
  });
  S.stand(list); S.look(area()); S.link(links);
  S.mark([long?ground(lay.at.at(-2),WORDS.full):{x:410,y:440,w:270,h:300,tint:tint.mine,zone:true},
    {...(long?{x:700,y:under(WORDS.full)}:{x:410,y:276}),look:'d-name mine',text:`Staying with you · ${left} of ${R.budget(game.wins)}★ left`},...Array.from({length:R.SEATS},(_,i)=>spot('mine',seat(i)))]);
}

/* ---------- the end of a season ---------- */
// The fighter who hurt you most, and the pick when you let them go.
function turning(m) {
  const by=top([...m.foe,m.captain.id].map(x=>'their '+x)), id=by?.slice(6);
  if (!id) return '';
  if (id===m.captain.id) return `Captain ${m.captain.name} beat ${plural(game.kos[by],'fighter')} of yours.`;
  const hurt=`${text(name(id))} beat ${plural(game.kos[by],'fighter')} of yours.`, at=m.log.findIndex(x=>x.id===id);
  if (at<0) return `${hurt} ${m.captain.name} brought them along.`;
  const mine=m.log.slice(0,at).filter(x=>x.side==='mine').pop();
  return mine?`${hurt} You had the chance to take them, and took ${text(name(mine.id))}.`:`${hurt} ${m.captain.name} took them before you could.`;
}
function lost() {
  const m=game.match, id=over||picked;
  const them=el('div','d-cap'); them.append(face(m.captain.id,0));
  show(head(m.captain.name+' beat you',game.wins?'You won '+plural(game.wins,'match')+' this season. Best: '+best+'.':'Out in the first match.',null,them),
    foot(id,'Tap a fighter to see who they were good against.',button('d-go','New season',season)));
  if (S.tall()) phone();
  S.stand(sides(m).concat(boss(m))); S.mark(seats(m).concat([{x:700,y:S.tall()?TOP+lay.h/lay.z/2-52/lay.z:420,look:'d-score'}])); S.look(area());
  const s=S.layer.querySelector('.d-score'), pairs=(l,o)=>l.reduce((n,a)=>n+o.filter(b=>R.beats(a,b)).length,0);
  s.innerHTML=`<span><b>${pairs(m.mine,m.foe)}</b>times yours beat theirs</span><span><b>${pairs(m.foe,m.mine)}</b>times theirs beat yours</span><p>${turning(m)}</p>`;
  threads(id);
}

load();
if (!game) season();
else if (game.stage==='keep') { kept=new Map(); raise(keep); }
else { game.on=0; raise(draft); foeTurn(); }
})(window.FO);
