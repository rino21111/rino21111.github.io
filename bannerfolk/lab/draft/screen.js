// The rough draft's screens: the draft, the result and who to keep. The fight
// in between is the game's own (js/march.js).
(function (FO) {
'use strict';
const R=FO.draftRules, box=document.getElementById('draft'), D=FO.draft, KEY='bannerfolk.draft.1';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const name=id=>FO.units[id].name;
const el=(tag,cls,text)=>{ const n=document.createElement(tag); if (cls) n.className=cls; if (text!=null) n.textContent=text; return n; };
const button=(cls,text,go)=>{ const b=el('button',cls,text); b.type='button'; b.onclick=go; return b; };
const face=(id,team)=>{ const i=FO.tokenImg(FO.units[id],team); i.draggable=false; return i; };
const say=id=>FO.units[id].rule||FO.units[id].desc||'';
const tier=id=>{ const r=R.rating(id); return r>=R.STAR?'star':r>=R.HIGH?'high':r>=R.MID?'mid':'low'; };
const number=id=>el('b','d-num '+tier(id),R.rating(id));
const plural=(n,one)=>n+' '+one+(n===1?'':one.endsWith('h')?'es':'s');
let game, picked, busy, news, kept, redraw, best=0;

// The whole season is a few numbers and names, so a reload carries on.
function save() { try { localStorage.setItem(KEY,JSON.stringify({game,best})); } catch (_) { /* It still plays. */ } }
function load() {
  try {
    const d=JSON.parse(localStorage.getItem(KEY));
    best=d.best||0;
    const g=d.game, m=g.match, known=l=>Array.isArray(l) && l.every(id=>R.type[id]!=null);
    if (known(m.mine) && known(m.foe) && known(m.pool) && ['draft','field','keep'].includes(g.stage)) game=g;
  } catch (_) { /* A new season, then. */ }
}
function season() {
  game={seed:Math.floor(Math.random()*2**31),wins:0,times:{},stage:'draft'};
  start([],[]);
}
function start(keep,released) {
  game.match=R.match(game.wins+1,keep,released,game.seed);
  game.kept=keep; game.stage='draft';
  picked=null; news=''; save(); draft(); foeTurn();
}

/* ---------- the draft ---------- */
function slots(squad,t,team) {
  const row=el('div','d-slots'), ids=squad.filter(id=>R.type[id]===t);
  for (let i=0;i<R.need[t];i++) {
    const id=ids[i], s=id?button('d-slot full',null,()=>{ picked=id; redraw(); }):el('span','d-slot');
    if (id) { s.append(face(id,team),number(id)); s.setAttribute('aria-label',name(id)+', '+R.rating(id)); if (id===picked) s.classList.add('on'); if (id===D.last) s.classList.add('new'); }
    row.append(s);
  }
  return row;
}
function board(m) {
  const b=el('div','d-board');
  b.append(el('strong','d-side us','You'),el('span'),el('strong','d-side them',m.captain.name));
  R.types.forEach((label,t)=>b.append(slots(m.mine,t,1),el('span','d-pos',label),slots(m.foe,t,0)));
  return b;
}
function draft() {
  const m=game.match, mine=m.turn==='mine', open=R.open(m.mine), done=!m.turn;
  const top=box.querySelector('.d-pool')?.scrollTop||0;
  box.hidden=false; D.cover=true; redraw=draft;
  const head=el('header','d-head');
  const title=el('div');
  title.append(el('h1',null,'Match '+m.n+': Captain '+m.captain.name),el('p',null,m.captain.tell+'.'+(m.captain.signed?' Brings '+plural(m.captain.signed,'fighter')+(m.captain.first?' and picks first.':'.'):'')));
  head.append(title);
  if (best) head.append(el('span','d-best','Best '+plural(best,'win')));
  const pool=el('div','d-pool');
  if (!m.pool.length) pool.append(el('p','d-done','Both squads are full. Whoever you left is on the other side.'));
  R.types.forEach((label,t)=>{
    const ids=m.pool.filter(id=>R.type[id]===t).sort((a,b)=>R.rating(b)-R.rating(a));
    if (!m.pool.length) return;
    const need=open[t], group=el('section','d-group'), h=el('h2'); group.dataset.t=t;
    h.append(label,el('span',need?'':'none',need?'need '+need:'full'));
    const cards=el('div','d-cards');
    for (const id of ids) {
      const c=button('d-card'+(need?'':' shut')+(id===picked?' on':''),null,()=>{ if (id===picked && mine && need) choose(id); else { picked=id; draft(); } });
      c.dataset.id=id;
      c.setAttribute('aria-label',name(id)+', '+label+', '+R.rating(id));
      c.append(number(id),face(id,1),el('span','d-name',name(id)));
      cards.append(c);
    }
    group.append(h,cards); pool.append(group);
  });
  const foot=el('footer','d-foot'), text=el('div','d-say');
  if (picked && !done) {
    const p=el('p'); p.append(el('b',null,name(picked)+' '),say(picked)); text.append(p);
  } else text.append(el('p',null,news||(m.n===1?'Take turns until you both have seven. Everyone you leave fights against you.':'Your fighters are in. Fill the open spots.')));
  const can=picked && m.pool.includes(picked) && open[R.type[picked]]>0;
  const go=done ? button('d-go','To the field',field)
    : button('d-go',mine?(can?'Pick '+name(picked):picked&&m.pool.includes(picked)?R.types[R.type[picked]]+' is full':'Your pick'):m.captain.name+' is choosing',()=>choose(picked));
  go.disabled=!done && !(mine && can);
  foot.append(text,go);
  box.replaceChildren(head,board(m),pool,foot);
  D.last=null;      // it lands once
  pool.scrollTop=top;
}
async function choose(id) {
  const m=game.match;
  if (busy || m.turn!=='mine' || !R.take(m,id)) return;
  FO.audio.unlock(); FO.audio.play('place');
  D.last=id; picked=null; news='You took '+name(id)+'.'; save(); draft();
  await foeTurn();
}
async function foeTurn() {
  const m=game.match;
  if (busy || m.turn!=='foe') return;
  busy=true;
  while (m===game.match && m.turn==='foe') {
    await wait(D.pace??850);
    const id=R.pick(m.captain.style,m.pool,m.foe,m.mine);
    R.take(m,id); D.last=id; if (picked===id) picked=null;
    news=m.captain.name+' takes '+name(id)+'.'; FO.audio.play('click'); save(); draft();
  }
  busy=false;
}

/* ---------- the fight ---------- */
function field() {
  const m=game.match;
  game.stage='field'; save();
  FO.audio.unlock();
  D.foes=R.ranks(m.foe); D.title='Match '+m.n+' · Captain '+m.captain.name;
  const crew=R.crew(m.mine), seed=(game.seed^Math.imul(m.n,0x2545f491))>>>0;
  const plan={seed,field:3,crew,draft:false,picking:false,locked:false,regroup:0,history:[],
    discovery:FO.discovery.snapshot(FO.discovery.read())};
  if (game.banner) {
    // The same fighter carries the banner while they stay in the squad.
    const lead=crew.find(p=>p.id===game.carrier)||crew.find(p=>R.leads(p.id));
    Object.assign(plan,{banner:game.banner,captain:lead?.uid,leader:game.manual===false?null:lead?.uid});
  }
  box.hidden=true; D.cover=false;
  FO.march.play(plan);
}
const after=(o,s)=>{
  game.banner=s.banner; game.manual=!!s.leader; game.carrier=s.crew.find(p=>p.uid===s.captain)?.id;
  game.report=s.crew.map((p,i)=>({id:p.id,kos:p.kills,fallen:!!o.crew?.[i]?.fallen}));
};
D.won=(o,s)=>{
  after(o,s); game.wins++; best=Math.max(best,game.wins); game.stage='keep'; save();
  setTimeout(()=>{ kept=[]; keep(); },700);
};
D.lost=(o,s)=>{
  after(o,s);
  const over=game; game=null; save(); game=over;
  setTimeout(lost,1100);
};
// Position by position, what you fielded against what you left them.
function compare(m) {
  const t=el('div','d-compare');
  t.append(el('strong','d-side us','You'),el('span'),el('strong','d-side them',m.captain.name));
  R.types.forEach((label,i)=>{
    const a=R.average(m.mine,i), b=R.average(m.foe,i);
    const x=el('span','d-avg'+(a>b?' up':''),a), y=el('span','d-avg'+(b>a?' up':''),b);
    t.append(x,el('span','d-pos',label),y);
  });
  return t;
}
function star() {
  const r=game.report.slice().sort((a,b)=>b.kos-a.kos)[0];
  return r?.kos ? name(r.id)+' did the most, with '+plural(r.kos,'KO')+'.' : '';
}
function lost() {
  const m=game.match;
  box.hidden=false; D.cover=true;
  const head=el('header','d-head'), title=el('div');
  title.append(el('h1',null,'Captain '+m.captain.name+' beat you'),el('p',null,(game.wins?'You won '+plural(game.wins,'match')+' this season. ':'')+star()));
  head.append(title);
  D.last=null;
  const pool=el('div','d-pool');
  pool.append(el('h2','d-lead','The two squads, by average'),compare(m),el('h2','d-lead','Who fought'),board(m));
  const foot=el('footer','d-foot'), text=el('div','d-say');
  text.append(el('p',null,picked?name(picked)+': '+say(picked):'Tap a fighter to see what they do.'));
  foot.append(text,button('d-go','New season',()=>season()));
  redraw=lost;
  box.replaceChildren(head,pool,foot);
}

/* ---------- who to keep ---------- */
function keep() {
  const m=game.match, spent=kept.reduce((n,id)=>n+R.cost(id,game.times[id]||0),0), left=R.BUDGET-spent;
  box.hidden=false; D.cover=true;
  const head=el('header','d-head'), title=el('div');
  title.append(el('h1',null,'You beat Captain '+m.captain.name),el('p',null,'Who stays with you? You have '+R.BUDGET+' to spend. The rest go back in the pool.'));
  head.append(title,el('span','d-purse',left+' left'));
  const pool=el('div','d-pool');
  R.types.forEach((label,t)=>{
    const group=el('section','d-group'), h=el('h2'), cards=el('div','d-cards');
    group.dataset.t=t; h.append(label);
    for (const r of game.report.filter(r=>R.type[r.id]===t)) {
      const id=r.id, c=R.cost(id,game.times[id]||0), on=kept.includes(id);
      const b=button('d-card d-keep'+(on?' on':'')+(!on && c>left?' shut':''),null,()=>{
        picked=id;
        if (on) kept=kept.filter(x=>x!==id); else if (c<=left) kept.push(id);
        keep();
      });
      b.setAttribute('aria-pressed',on);
      b.append(number(id),face(id,1),el('span','d-name',name(id)),el('span','d-cost',on?'Staying':'Costs '+c));
      cards.append(b);
    }
    group.append(h,cards); pool.append(group);
  });
  const foot=el('footer','d-foot'), text=el('div','d-say'), next=R.captain(game.wins+1), p=el('p');
  if (picked && R.type[picked]!=null && m.mine.includes(picked)) p.append(el('b',null,name(picked)+' '),say(picked));
  else p.append('Stronger fighters cost more, and so does anyone you have kept before. '+star());
  text.append(p);
  foot.append(text,button('d-go','Next: Captain '+next.name,()=>{
    const times={}; for (const id of kept) times[id]=(game.times[id]||0)+1;
    game.times=times;
    start(kept,m.mine.filter(id=>!kept.includes(id)));
  }));
  box.replaceChildren(head,pool,foot);
}
load();
if (!game) season();
else if (game.stage==='keep') { kept=[]; keep(); }
else { game.stage='draft'; draft(); foeTurn(); }
})(window.FO);
