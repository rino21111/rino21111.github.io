// The March lives beside the editor. Only deployment and company history
// persist. Each fight uses the normal combat engine, including its seeded reset.
(function (FO) {
'use strict';
if (!FO.flags.march) return;
const w = FO.world, v = FO.view, $ = id => document.getElementById(id);
const root = $('march'), blue = 1, red = 0;
const lead = FO.marchLeader, impact = FO.marchImpact, banners = FO.marchBanners;
const roads = FO.flags.marchRoads, company = FO.marchCompany, strategy = FO.marchStrategy;
const battlefield = roads ? FO.marchFields.route : FO.marchFields.make;
const {min,max,round,hypot} = Math;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const opening = [['archer',645,355],['knight',619,442],['firewizard',638,535],['crossbow',534,390],['frostwizard',532,505]];
const ranks = [[576,350],[635,423],[585,490],[516,388],[514,465]];
const early = ['pikeman','viking','boar','shielder','ninja','medic','archer','bearer','slime','snowman','wizard'];
const late = ['banshee','harpy','mummy','valkyrie','troll','minotaur','medusa'];
// Keep the exact seeds, opponents and pending rewards of classic saves.
const key = banners ? 'bannerfolk.march.banners.1' : strategy ? 'svgwars.march.strategy.1' : roads ? 'svgwars.march.roads.1' : 'svgwars.march.1';
let starters, pool, selected, scouting;
let s, field, phase, editor, passage, offers, casualties, seen, elapsed, acc;
let focus, pointer, hover, preview, manual, speed, outcome, changed, lastSize, best = 0;
let saved = null, canSave = true;
const planning = () => ['ready','choice','company','banner','upgrade'].includes(phase);
const live = () => phase === 'fight' || phase === 'paused';
const liveMember = uid => w.units.find(u => u.tag === uid);
const battleSeed = () => s.field === 1 ? 12 : s.field === 2 ? 98 : hash(s.seed + s.field);
function hash(n) {
  n = Math.imul(n ^ n >>> 16, 0x7feb352d);
  n = Math.imul(n ^ n >>> 15, 0x846ca68b);
  return (n ^ n >>> 16) >>> 0;
}
function recruit(id,x,y) {
  return {uid:s.crew.length+1,id,x,y,joined:s.field,kills:0,returns:0};
}
function load() {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (!data) return;
    best = Number.isSafeInteger(data.best) ? max(0,data.best) : 0;
    const a = data.plan;
    if (a && Number.isSafeInteger(a.field) && a.field > 0 && Number.isInteger(a.seed) &&
        Array.isArray(a.crew) && a.crew.length >= opening.length && a.crew.length <= 200 &&
        a.crew.every((p,i) => p?.uid===i+1 && FO.units[p.id]?.tree && p.x>0 && p.x<700 && p.y>0 && p.y<880)) {
      for (const slot of ['leader','captain','pick']) {
        if (!a.crew.some(p=>p.uid===a[slot])) delete a[slot];
      }
      if (roads && (!Array.isArray(a.history) ||
          !a.crew.every(p=>Number.isInteger(p.steps) && p.steps>=0 && p.steps<=3))) return;
      if (banners) {
        if (a.banner && !FO.banners.get(a.banner)) return;
        if (!a.picking && a.field>1 && !a.banner) return;
        if (a.bannerUpgrade!=null && ![0,1].includes(a.bannerUpgrade)) return;
      }
      saved=a;
    }
  } catch (_) { /* Storage is optional for a local game. */ }
}
function save(plan) {
  saved = plan;
  try { localStorage.setItem(key, JSON.stringify({best,plan})); }
  catch (_) { canSave = false; }
}
function fresh(seed = Math.floor(Math.random()*0x100000000)) {
  s = {seed,field:1,crew:[],draft:false,locked:false};
  if (roads) {
    s.history=[]; s.picking=true;
    s.crew=company.starts(seed)[0].crew;
  } else for (const trio of opening) s.crew.push(recruit(...trio));
  speed = 1;
  save(s);
  deploy();
}
// Never open or replace a save when a required script failed to load.
// The banner-free rules have their own storage key.
const missingStandards = FO.flags.marchBanners && (!FO.banners || !banners);
function loadNotice() {
  if ($('marchLoad')) return;
  const box = document.createElement('dialog');
  box.id = 'marchLoad';
  box.setAttribute('aria-labelledby','marchLoadTitle');
  box.innerHTML = `<strong id="marchLoadTitle">Banners couldn’t load</strong>
    <p>Your March is safe. You can retry or play without banners using a separate save.</p>
    <button autofocus>Retry</button>
    <button>Play without banners</button>
    <button>Back to sandbox</button>`;
  const [retry, alternate, back] = box.querySelectorAll('button');
  const page = new URL(location.href);
  page.searchParams.set('march','1');
  retry.onclick = () => location.assign(page.href);
  alternate.onclick = () => {
    page.searchParams.set('banners','off');
    location.assign(page.href);
  };
  back.onclick = () => box.close();
  box.onclose = () => box.remove();
  document.body.append(box);
  box.showModal();
}
function enter(askRestart = false) {
  if (editor || w.mode !== 'edit' || FO.playing) return;
  if (missingStandards) return loadNotice();
  editor = {picture:w.snapshot(),mode:w.fightMode,width:FO.W,height:FO.H,cam:{...v.cam},speed:FO.ui.speed,
    rng:w.rng,nextId:w.nextId,viewWidth:v.vw,viewHeight:v.vh,focus:document.activeElement};
  w.resize(1400,880); FO.setMode('teams');
  document.body.classList.add('march-open');
  root.hidden = false;
  v.hover = v.cursor = v.hoverUnit = null;
  FO.audio.unlock();
  speed = 1;
  const resuming = !!saved;
  if (!resuming) fresh();
  else {
    s = saved;
    deploy();
    if (s.locked) fight();
  }
  root.focus({preventScroll:true});
  if (resuming && askRestart) requestRestart();
}
function exit() {
  if (!editor) return;
  restart.close();
  lead?.clear(); impact?.clear();
  const e = editor;
  pointer = passage = preview = focus = hover = null;
  root.hidden = true;
  document.body.classList.remove('march-open','march-travel');
  FO.clearField(); w.resize(e.width,e.height);
  FO.setMode(e.mode); FO.ui.speed = e.speed;
  w.restore(e.picture); w.rng = e.rng; w.nextId = max(e.nextId,w.nextId);
  w.rebuildGrid();
  editor = s = field = phase = null;
  FO.syncUI();
  if (v.vw===e.viewWidth && v.vh===e.viewHeight) Object.assign(v.cam,e.cam);
  else FO.fitView();
  if (e.focus?.isConnected && e.focus!==document.body) e.focus.focus({preventScroll:true});
  else $('marchBtn').focus({preventScroll:true});
}
function mode(next) {
  phase = next; elapsed = 0; pointer = focus = hover = preview = null;
  scout(null);
  if (!live()) lead?.clear();
  if (phase==='paused') lead?.release();
  if (phase==='ready' && s.leader) lead?.bind(liveMember(s.leader));
  root.dataset.phase = next;
  document.body.classList.toggle('march-travel',next === 'passage');
  interfaceForPhase();
}
function prepare(crew=s.crew) {
  FO.clearField();
  w.ground = {scene:field.scene}; w.touchTiles(); w.rebuildGrid();
  w.nextId = 1;
  for (const p of crew) {
    const u = FO.spawn(p.id,p.x,p.y,blue);
    u.tag = p.uid; u.face = 1;
    if (roads) company.train(u,p);
  }
  if (banners) company.equip(s,w.units);
  for (const p of field.foes) FO.spawn(p.id,p.x,p.y,red).face = -1;
  w.mode = 'paused'; w.rebuildGrid();
}
function deploy() {
  field = battlefield(s.field,s.seed);
  manual = false; acc = 0; passage = changed = outcome = null;
  starters=s.picking?company.starts(s.seed):[];
  selected=0;
  pool=roads && s.draft ? company.options(s,field) : [];
  offers = s.draft ? (roads ? company.featured(s,field,pool) : drawOffers()) : [];
  // If a very long march fills every slot and finishes every branch, the
  // company can still keep fighting without an empty reward screen.
  if (s.draft && !offers.length) {
    s.draft=false;
    if (strategy) s.pick=null;
    save(s);
  }
  if (strategy && offers[0]?.uid) selected=offers[0].uid;
  prepare();
  mode(s.picking ? 'company' : banners && !s.banner ? 'banner'
    : banners && s.field>3 && s.bannerUpgrade==null ? 'upgrade' : s.draft ? 'choice' : 'ready');
  fit();
}

// Keep formation decisions across fields. A recruit looks for a free spot
// near its own rank. The same test applies when a promotion needs more room.
function fits(id,x,y,except) {
  if (roads) return company.fits(s.crew,id,x,y,except);
  const r = FO.units[id].r;
  return x>=100+r && x<=690-r && y>=90+r && y<=790-r &&
    s.crew.every(p => p===except || hypot(p.x-x,p.y-y)>=r+FO.units[p.id].r+5);
}
function place(id,member) {
  const d = FO.units[id], back = d.attack.range>95 || ['medic','bearer','banshee'].includes(id);
  const x = member?.x ?? (back?493:628), y = member?.y ?? (s.field===2 ? 354 : 432);
  if (fits(id,x,y,member)) return {x,y};
  let spot, score = Infinity;
  for (let j=0;j<15;j++) for (let i=0;i<13;i++) {
    const a = 642-i*42, b = 438+(j-7)*44;
    const cost = hypot((a-x)*1.75,b-y);
    if (cost<score && fits(id,a,b,member)) { score = cost; spot = {x:a,y:b}; }
  }
  return spot;
}
// Keep one way to develop a recent pick and one way to respond to the
// visible formation. Neither drawing nor hovering rerolls the encounter.
function companyDraft(recruits,candidates,training,pick) {
  const foes = field.foes.map(p=>FO.units[p.id]);
  const allies = s.crew.map(p=>FO.units[p.id]);
  const trait = (d,id)=>d.traits.some(t=>t.id===id);
  const phalanx = allies.filter(d=>trait(d,'phalanx')).length;
  const useful = id=>{
    if (id==='hoplite') return phalanx>0 || allies.filter(d=>d.id==='pikeman').length>1;
    if (id==='hoplite_testudo') return phalanx>=3;
    if (id==='viking_seawolf') return allies.some(d=>d.kw?.writes.includes('wet'));
    if (id==='banshee') return foes.some(d=>!d.undead && d.r<=21);
    if (id==='archer_skeet') return foes.some(d=>d.flying || d.traits.some(t=>t.id==='leap'));
    return true;
  };
  const answers = new Set();
  if (foes.some(d=>d.undead)) answers.add('knight_paladin').add('priest');
  if (foes.some(d=>d.flying)) answers.add('archer_skeet').add('netter');
  if (foes.some(d=>d.r>=17)) answers.add('archer_marksman').add('pike_halberd').add('crossbow_arbalest');
  if (foes.some(d=>d.shotCatch)) answers.add('firewizard_wildfire').add('airwizard').add('shield_basher');
  if (foes.some(d=>d.attack.type==='shoot')) answers.add('shield_pavise').add('shield_mirror').add('archer_hook');
  if (foes.length>=7) answers.add('axeman').add('firewizard_wildfire').add('crossbow_ballista');

  const cards = [];
  const distinct = o=>!cards.some(c=>c.id===o.id);
  const newType = o=>!allies.includes(FO.units[o.id]);
  const hires = recruits.filter(useful).map(id=>({id,...place(id)}));
  const ups = candidates.filter(o=>useful(o.id));
  function add(list,preferred) {
    let pool = list.filter(distinct);
    if (!pool.length) return false;
    for (const test of [o=>!o.uid || !cards.some(c=>c.uid===o.uid),preferred,newType]) {
      const subset = test && pool.filter(test);
      if (subset?.length) pool=subset;
    }
    cards.push(pick(pool));
    return true;
  }
  if (s.field===2) {
    add(hires,o=>o.id==='shielder');
    add(ups,o=>o.id==='archer_hook');
    add(ups,o=>o.id==='crossbow_arbalest');
  } else {
    if (!training) add(hires);
    add(ups,o=>s.field===3 ? o.id==='knight_paladin' : answers.has(o.id));
    add(ups,o=>o.uid===s.pick);
  }
  while (cards.length<3 && (add(ups) || add(hires))) { /* Fill a sparse tree. */ }
  return cards;
}
function drawOffers() {
  let seed = hash(s.seed + 7919*s.field);
  const pick = list => list[(seed=hash(seed+1)) % list.length];
  const pool = early.concat(s.field>=6 ? late.slice(0,s.field>=11?late.length:4) : []);
  const recruits = pool.filter(id=>FO.units[id]?.tree && place(id));
  const fresh = recruits.filter(id=>!s.crew.some(p=>p.id===id));
  const candidates = [];
  for (const p of s.crew) {
    for (const id of FO.treeChildren(p.id)) {
      const spot = place(id,p);
      if (spot) candidates.push({id,uid:p.uid,...spot});
    }
  }
  const cards = [];
  // Two training stops per chapter keep head count from deciding every draft.
  const training = candidates.length>=2 && (s.field%5===3 || s.field%5===0);
  if (FO.flags.marchPicks) return companyDraft(recruits,candidates,training,pick);
  if (!training && recruits.length) {
    const id = s.field===2 ? 'shielder' : pick(fresh.length ? fresh : recruits);
    cards.push({id,...place(id)});
  }
  if (candidates.length) {
    const up = s.field===2 ? candidates.find(c=>c.id==='archer_hook') : pick(candidates);
    cards.push(up || candidates[0]);
    if (cards.length===1 && candidates.length>1) {
      const others = candidates.filter(c=>c.id!==cards[0].id);
      cards.push(pick(others.length ? others : candidates.filter(c=>c!==cards[0])));
    }
  } else if (recruits.length>1) {
    const id = pick(recruits.filter(id=>id!==cards[0].id));
    cards.push({id,...place(id)});
  }
  return cards;
}
function choose(index) {
  if (phase==='company' && starters[index]) {
    const start=starters[index];
    s.crew=start.crew; s.company=start.name; s.picking=false;
    save(s); deploy(); FO.audio.play('place');
    return;
  }
  if (phase==='banner' && FO.banners.list[index]) {
    s.banner=FO.banners.list[index].id;
    const carrier=company.equip(s,w.units);
    if (s.leader===undefined) s.leader=carrier?.tag;
    save(s); deploy(); FO.audio.play('raise');
    return;
  }
  if (phase==='upgrade' && (index===0 || index===1)) {
    s.bannerUpgrade=index;
    save(s); deploy(); FO.audio.play('raise');
    return;
  }
  if (phase!=='choice' || !offers[index]) return;
  const {uid,id,x,y} = offers[index];
  const p = roads ? company.apply(s,offers[index],pool) : uid ? s.crew.find(m=>m.uid===uid) : recruit(id,x,y);
  if (!roads) {
    if (uid) Object.assign(p,{id,x,y});
    else s.crew.push(p);
  }
  s.pick = FO.flags.marchPicks ? p.uid : null;
  s.report = null;
  s.draft = false; save(s); deploy();
  changed = p.uid; FO.audio.play(uid?'raise':'place');
}
function fight() {
  if (phase!=='ready') return;
  pointer = null; casualties = new Map(); seen = new Map(); outcome = null;
  s.locked = true; save(s);
  FO.ui.speed = speed;
  w.mode = 'edit';
  const ok = roads ? company.fight(s) : FO.startBattle(battleSeed());
  if (ok!=='ok') { s.locked=false; save(s); deploy(); return; }
  w.dusk = 180; // Use the engine's stalemate cutoff for endlessly healing formations.
  for (const u of w.units) {
    u.face = u.team===blue ? 1 : -1;
    if (u.tag) seen.set(u.tag,u);
  }
  if (s.leader) lead?.bind(seen.get(s.leader));
  if (s.pick) impact?.start(seen.get(s.pick));
  acc = 0; changed = null; manual = false;
  mode('fight');
}
FO.on('death',u=>{
  if (editor && phase==='fight' && seen.get(u.tag)===u) {
    casualties.set(u.tag,{x:u.x,y:u.y,at:w.time});
    if (lead && u.tag===s.captain) leaderHud();
  }
});
FO.on('end',r=>{
  if (!editor || phase!=='fight') return;
  const won = r.kind==='win' && r.winnerTeam===blue;
  const crew = s.crew.map(p=>{
    const u = seen.get(p.uid), fallen = !u.alive || !w.units.includes(u);
    const pos = fallen && casualties.get(p.uid) || u;
    p.kills += u.kills || 0;
    if (won && fallen) p.returns++;
    return {uid:p.uid,x:pos.x,y:pos.y,fallen};
  });
  const cleared = s.field - (won?0:1);
  outcome = {crew,cleared,draw:r.kind!=='win',field};
  if (impact && s.pick) s.report = impact.finish();
  best = max(best,cleared);
  w.mode = 'paused';
  if (!won) {
    save(null);
    mode('defeat');
    return;
  }
  // Give the company room in Foxwood unless the player chose a formation.
  if (!roads && s.field===1 && !s.formed) s.crew.forEach((p,i)=>{ [p.x,p.y] = ranks[i]; });
  s.field++; s.locked = false; s.draft = true;
  if (!s.leader && !banners) s.captain=null;
  save(s);
  manual = false;
  mode('won');
});
function advance() {
  const fromScene = field.scene, fromCamera = {...v.cam};
  field = battlefield(s.field,s.seed);
  prepare();
  const actors = outcome.crew.map(p=>{
    const u = liveMember(p.uid);
    return {...p,u,tx:u.x,ty:u.y};
  });
  const foes = w.units.filter(u=>u.team===red);
  const toCamera = camera(w.units,'choice');
  passage = FO.marchPassage.create({fromScene,toScene:field.scene,actors,foes,fromCamera,toCamera});
  mode('passage');
}
function skip() {
  if (phase==='won' || phase==='passage') deploy();
}
function pause() {
  if (!live()) return;
  w.mode = phase==='fight'?'paused':'running';
  mode(phase==='fight'?'paused':'fight');
  if (phase==='fight') FO.audio.unlock();
}

// The field stays visible during every decision. The compact controls replace
// the sandbox chrome only while a march is open.
root.tabIndex = -1;
root.innerHTML = `
  <canvas id="marchInk" aria-hidden="true"></canvas>
  <header class="march-head">
    <button id="marchExit" aria-label="Return to sandbox" title="Return to sandbox · Progress saved"><svg viewBox="0 0 24 24"><path d="M10 5l-7 7 7 7M3 12h17"/></svg></button>
    <div class="march-title"><small id="marchField"></small><strong id="marchName"></strong></div>
    <div id="marchRoute"></div>
    <div class="march-controls">
      <span id="marchBest"></span>
      <button id="marchNew" aria-haspopup="dialog">New march</button>
      <button id="marchSound" aria-label="Sound" title="Sound (M)"><svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4Z"/><path class="march-wave" d="M16 8c2 2 2 6 0 8m3-11c4 4 4 10 0 14"/><path class="march-mute" d="m16 10 5 5m0-5-5 5"/></svg></button>
      <button id="marchFit" aria-label="Fit fighters" title="Fit fighters (F)"><svg viewBox="0 0 24 24"><path d="M9 4H4v5M15 4h5v5M4 15v5h5m6 0h5v-5"/></svg></button>
      <button id="marchSpeed" title="Battle speed">1×</button>
    </div>
  </header>
  <div id="marchTip" hidden></div>
  <div id="marchIntel" hidden></div>
  <div id="marchNext" hidden></div>
  <div id="marchScout" hidden></div>
  <button id="marchLead" aria-pressed="false" hidden>
    <svg aria-hidden="true" viewBox="0 0 20 16"><path d="M1 4h3v3h3V4h2V1h2v3h2v3h3V4h3v9H1zM2 14h16v1H2z"/></svg>
    <span><b id="marchLeadName"></b><span id="marchLeadInfo" hidden></span></span><kbd id="marchLeadKey">L</kbd>
  </button>
  <div id="marchFoot">
    <strong id="marchVictory" hidden></strong>
    <div id="marchActions">
      <div id="marchHint"></div>
      <div class="march-command">
        <div class="march-count march-blue"><span></span><b id="marchBlue"></b></div>
        <button id="marchFight"></button>
        <div class="march-count march-red"><b id="marchRed"></b><span></span></div>
      </div>
      <button id="marchYield" hidden>End march</button>
    </div>
    <div id="marchReport" hidden></div>
    <div id="marchSelect" hidden></div>
    <div id="marchCards" hidden></div>
    <button id="marchSkip" hidden>Skip <span>›</span></button>
  </div>
  <aside id="marchResult" hidden></aside>
  <dialog id="marchRestart" aria-labelledby="marchRestartTitle" aria-describedby="marchRestartInfo">
    <strong id="marchRestartTitle">Start a new march?</strong>
    <p id="marchRestartInfo"></p>
    <div>
      <button id="marchCancel" autofocus>Cancel</button>
      <button id="marchConfirm">Start new march</button>
    </div>
  </dialog>
  <div id="marchLive" aria-live="polite"></div>`;
const restart = $('marchRestart');
function requestRestart() {
  if (restart.open || !(planning() || live())) return;
  if (phase==='fight') pause();
  $('marchRestartInfo').textContent = 'This replaces your run at field '+s.field+'. You keep your best score.';
  restart.showModal();
}
$('marchNew').onclick = requestRestart;
$('marchCancel').onclick = () => restart.close();
$('marchConfirm').onclick = () => {
  restart.close();
  impact?.clear();
  fresh();
  root.focus({preventScroll:true});
};
const ink = $('marchInk'), pen = ink.getContext('2d'), tip = $('marchTip');
root.classList.toggle('march-roads',roads);
root.classList.toggle('march-strategy',!!strategy);
function useBanner() {
  if (phase==='ready' && s.field===1 && !s.locked) {
    mode('banner'); fit();
  } else banners.use(phase);
}
banners?.init(root,useBanner);
const name = id => FO.units[id].name;
const rules = {
  shielder:'Intercept incoming shots', archer_hook:'Pull a shooter into your line',
  medic:'Restore health to nearby allies', boar:'Charge through the front line',
  knight:'Shrug off small hits', crossbow:'Pierce armour and two fighters',
  ninja:'Dodge enemy attacks', pikeman:'Long reach against large enemies',
  firewizard:'Set enemies and ground ablaze', frostwizard:'Chill crowds and freeze wet enemies',
  archer:'Shoot from the back line', slime:'Split into smaller slimes on death',
  knight_paladin:'Protect nearby allies from shots and blasts. Double damage to undead.',
  longbow:'Stand still to gain 50% range. Cannot shoot up close.',
  firearcher:'Set targets on fire', archer_marksman:'A powerful shot at the most valuable enemy',
  firearcher_firerain:'Rain burning arrows around your target',
  archer_harpoon:'Pull and pin human-sized enemies twice as often',
  crossbow_arbalest:'Pin enemies and make them bleed',
  crossbow_ballista:'Pin a whole line and drive smaller enemies back',
  firewizard_phoenix:'On first death, ignite nearby enemies and rise again',
  shield_pavise:'Intercept more shots and resist blasts',
  shield_spiked:'Return melee damage and topple attackers your size or smaller',
  hoplite_testudo:'Two more nearby form a wall against shots and knockdowns',
  bearer:'Nearby allies resist panic and hit harder and faster',
  bearer_drummer:'Rally nearby allies for a double-speed charge and a triple hit',
  bearer_black:'Enemy deaths spread panic around the flag',
  bearer_oath:'Each nearby ally gets four final seconds of invincible fury',
  bearer_skulls:'Each nearby enemy death increases the flag’s reach and damage bonus',
  priest:'Ward healed allies. Prevent nearby resurrections.',
  medic_surgeon:'Heal faster and clear harmful effects',
  medic_hospital:'Heal three allies and turn excess healing into shields',
  viking_berserker:'Kills trigger a frenzy that resists knockdowns',
  axeman:'Hit nearby enemies together. Double damage against fallen foes.',
  waterwizard_maelstrom:'Chain lightning from wet targets to dry ones, soaking both',
  airwizard_tornado:'Send a wandering whirlwind through the enemy ranks',
  valkyrie:'Raise a nearby fallen ally worth 40 points or more',
  minotaur:'A heavy front-line fighter, strongest between walls',
  bansh_omen:'Mark a valuable enemy to take 50% more damage',
  bansh_knell:'Deaths of terrified enemies spread panic',
  bansh_pale:'Mark three foes at once. Their ghosts frighten nearby enemies.',
  medusa_gazer:'Briefly petrify a valuable nearby enemy',
  medusa_lamia:'Hold enemies and deal double damage to trapped targets',
  troll_rain:'Soak the field in mud and strike wet enemies with lightning',
  troll_flood:'Flood nearby ground and soak enemies',
  rhino_woolly:'Trample smaller foes and ignore cold'
};
const draftRules = {
  shielder:'Catch shots for allies and take 75% less from them',
  archer_hook:'Pull a shooter into your line every 5s',
  crossbow_arbalest:'Pin for 2s and bleed for 3 damage/s',
  knight_paladin:'2× vs undead. Nearby allies take half damage from shots and blasts.',
  archer_skeet:'2× vs airborne foes. Ground fliers on hit.',
  firewizard_wildfire:'Hit a burning foe to ignite its neighbours',
  frostwizard_glacier:'3× vs chilled, frozen or stone foes',
  shield_basher:'Knock down foes your size or smaller',
  shield_pavise:'Wider shot cover and blast resistance',
  shield_mirror:'Reflect caught shots at their shooter',
  lancer:'3× charge hit and knockdown. Lose 70 HP and 2 armour.',
  longbow:'Range 200 → 330 after 2s still. No shots up close.',
  archer_marksman:'95 damage + 8% of max HP (up to 400 extra)',
  wizard:'Chain lightning between enemies',
  pikeman:'Stop charges and deal 2.2× damage to large foes',
  viking:'Attack faster as health drops',
  snowman:'Slow enemies with snowballs',
  rhino:'1,200 HP and a heavy charge',
  boar_warthog:'Faster charges that cause bleeding',
  airwizard:'Deflect arrows and toss enemies back'
};
function rule(id) {
  const d = FO.units[id];
  if (roads && id==='rhino') return 'Heavy charge that scatters a line';
  if (roads && id==='hoplite_testudo') return 'Two nearby shields, knights or pikes lock the line against shots and knockdowns.';
  if (roads && (id==='hoplite'||id==='hoplite_phalanx')) return 'Fight beside shields, knights or pikes for extra damage and protection.';
  if (roads && id==='waterwizard') return 'Soak and push back enemies. Douse fire.';
  if (roads && id==='witch') return 'Hex a valuable foe into a frog for 2.5s.';
  if (roads && id==='lancer') return 'Charge for a triple hit and knockdown. Lose 2 armour.';
  if (roads && id==='archer_marksman') return 'Target the most valuable foe. Add 8% of max HP to the shot.';
  if (FO.flags.marchPicks && draftRules[id]) return draftRules[id];
  return rules[id] || d.rule || d.desc || '';
}
function syncAudio() {
  $('marchSound').setAttribute('aria-pressed',FO.audio.on);
  $('marchSpeed').textContent = speed+'×';
}
function threatLine(land) {
  return strategy.threats(land).slice(0,2).map(t=>t.label+' ×'+t.count).join('   ·   ');
}
function scout(n) {
  const panel=$('marchScout');
  panel.replaceChildren();
  panel.hidden=!n;
  scouting=n;
  followUp(null);
  for (const b of $('marchRoute').querySelectorAll('button'))
    b.setAttribute('aria-expanded',String(+b.dataset.field===n));
  if (!n) return;
  const land=battlefield(n,s.seed), counts=new Map();
  for (const p of land.foes) counts.set(p.id,(counts.get(p.id)||0)+1);
  const title=document.createElement('small');
  title.textContent=(land.boss?'Boss':'Field '+n)+' · '+land.name;
  panel.append(title);
  if (strategy) {
    const groups=document.createElement('b');
    groups.textContent=threatLine(land);
    panel.append(groups);
  }
  for (const [id,num] of counts) {
    const token=document.createElement('div');
    token.title=name(id)+' — '+rule(id);
    token.append(FO.tokenImg(FO.units[id],red),name(id)+(num>1?' ×'+num:''));
    panel.append(token);
  }
}
function route(n) {
  const first = n-(n-1)%5, road = $('marchRoute');
  road.setAttribute('aria-label','Field '+n+' · Boss at '+(first+4));
  road.title = 'Boss at field '+(first+4);
  road.replaceChildren();
  for (let i=first;i<=first+4;i++) {
    const canScout=roads && planning() && i>=n;
    const mark = document.createElement(canScout?'button':'span');
    mark.className = (i<n?'passed':i===n?'now':'')+(i===first+4?' boss':'');
    mark.textContent = i<n?'✓':i;
    if (canScout) {
      const land=battlefield(i,s.seed);
      mark.dataset.field=i;
      mark.setAttribute('aria-label','Scout field '+i+' · '+land.name);
      mark.setAttribute('aria-expanded','false');
      mark.setAttribute('aria-controls','marchScout');
      mark.title=land.name;
      mark.onclick=()=>scout(scouting===i?null:i);
    }
    road.append(mark);
  }
}
function companyCards() {
  const cards=$('marchCards');
  cards.className='march-three';
  cards.replaceChildren();
  $('marchSelect').textContent='Choose your company';
  starters.forEach(({name:title,style,crew},i)=>{
    const b=document.createElement('button');
    b.className='march-start';
    b.innerHTML='<strong></strong><small></small><span></span><kbd></kbd>';
    b.querySelector('strong').textContent=title;
    b.querySelector('small').textContent=style;
    b.querySelector('kbd').textContent=i+1;
    b.title=crew.map(p=>name(p.id)).join(' · ');
    for (const p of crew) {
      const img=FO.tokenImg(FO.units[p.id],blue);
      img.alt=img.title=name(p.id);
      b.querySelector('span').append(img);
    }
    b.setAttribute('aria-pressed',String(i===0));
    const show=()=>{
      if (selected===i || phase!=='company') return;
      selected=i; focus=hover=null;
      for (const card of cards.children) card.setAttribute('aria-pressed',String(b===card));
      prepare(crew); fit();
    };
    b.onpointerenter=b.onfocus=show;
    b.onclick=()=>choose(i);
    cards.append(b);
  });
}
function selectMember(uid) {
  if (!roads || phase!=='choice') return;
  if (uid && !pool.some(o=>o.uid===uid)) return;
  if (!uid && strategy && !pool.some(o=>!o.uid)) return;
  selected=uid;
  offers=uid ? pool.filter(o=>o.uid===uid) : company.featured(s,field,pool);
  preview=hover=focus=null;
  for (const tab of $('marchSelect').querySelectorAll('button'))
    tab.setAttribute('aria-pressed',String(+tab.dataset.uid===uid));
  offerCards();
}
function promotionBar() {
  const row=$('marchSelect');
  row.replaceChildren();
  function tab(uid,label,img) {
    const b=document.createElement('button');
    b.dataset.uid=uid; b.title=label;
    b.setAttribute('aria-label',label);
    b.setAttribute('aria-pressed',String(uid===selected));
    b.append(img||label);
    b.onclick=()=>selectMember(uid);
    row.append(b);
    return b;
  }
  if (strategy) {
    const label=document.createElement('small');
    label.textContent='Pick 1';
    row.append(label);
    if (pool.some(o=>!o.uid)) tab(0,'Recruit');
  } else tab(0,'Offers');
  const owners=new Set(pool.filter(o=>o.uid).map(o=>o.uid));
  if (!owners.size) return;
  const caption=document.createElement('small');
  caption.textContent=strategy?'or upgrade':'Upgrade';
  row.append(caption);
  for (const p of (strategy ? [...owners].map(uid=>s.crew[uid-1]) : s.crew)) {
    const eligible=owners.has(p.uid);
    const b=tab(p.uid,(eligible?'Upgrade ':'Final form · ')+name(p.id),FO.tokenImg(FO.units[p.id],blue));
    b.disabled=!eligible;
    if (strategy) {
      const paths=pool.filter(o=>o.uid===p.uid);
      const labels=banners ? [paths.length===1?name(paths[0].id):paths.length+' paths']
        : [...new Set(paths.map(o=>strategy.counter(o.id).label))];
      const text=document.createElement('span'), order=document.createElement('em');
      text.textContent=name(p.id);
      order.textContent=labels.join(' · ');
      text.append(order);
      b.append(text);
      b.title+=' · '+order.textContent;
      b.setAttribute('aria-label',b.title);
    }
    b.onpointerenter=b.onfocus=()=>{hover=liveMember(p.uid);};
    b.onpointerleave=b.onblur=()=>{hover=null;};
  }
}
function numbers(p) {
  const d=FO.units[p.id], info=company.stats(p);
  const hit=round(info.power*(company.attack(p).dmg||0));
  return info.hp+' HP'+(hit?'  ·  '+hit+(d.attack.type==='heal'?' heal':' hit'):'');
}
// One of the two training places follows the latest pick. Preview that
// follow-up without drawing a new hand or looking beyond a chapter boss.
function followUp(card) {
  const panel=$('marchNext');
  panel.hidden=!strategy || !card || phase!=='choice' || !!scouting;
  if (panel.hidden) return;
  panel.replaceChildren();
  if (card.uid) {
    const current=s.crew[card.uid-1];
    const stats=document.createElement('div');
    stats.className='march-before';
    stats.textContent=name(current.id)+'  ·  '+numbers(current);
    panel.append(stats);
  }
  const heading=document.createElement('small');
  heading.textContent='Next offer if you win';
  panel.append(heading);
  if (!field.boss) {
    const land=battlefield(s.field+1,s.seed), next=document.createElement('div');
    next.textContent=land.name+'  ·  '+threatLine(land);
    panel.append(next);
  }
  const paths=FO.treeChildren(card.id);
  if (!paths.length) {
    panel.append('Final form');
    return;
  }
  for (const id of paths) {
    const row=document.createElement('span'), tactic=document.createElement('b');
    tactic.textContent=banners?'':strategy.counter(id).label;
    row.append(FO.tokenImg(FO.units[id],blue),name(id),tactic);
    panel.append(row);
  }
}
function offerCards() {
  followUp(null);
  const cards = $('marchCards');
  cards.replaceChildren();
  cards.classList.toggle('march-three',offers.length===3);
  cards.classList.toggle('march-four',offers.length===4);
  cards.classList.toggle('march-single',offers.length===1);
  offers.forEach((o,i)=>{
    const prior = s.crew.find(p=>p.uid===o.uid), d = FO.units[o.id];
    const btn = document.createElement('button');
    btn.className = 'march-choice';
    btn.innerHTML = `<span class="march-portrait"></span>
      <span class="march-copy"><small></small><strong></strong><span></span></span><kbd>${i+1}</kbd>`;
    btn.querySelector('.march-portrait').append(FO.tokenImg(d,blue));
    btn.querySelector('small').textContent = prior?'Upgrade '+name(prior.id):'Recruit';
    btn.querySelector('strong').textContent = d.name;
    btn.querySelector('.march-copy span').textContent = rule(o.id);
    if (FO.flags.marchPicks) {
      const line = document.createElement('span'), next=FO.treeChildren(o.id);
      line.className='march-future';
      if (roads) line.textContent=numbers({...o,joined:prior?.joined??s.field})+
        (next.length===1?'  ›  '+name(next[0]):next.length?'  ·  '+next.length+' paths':'  ·  Final');
      else if (!prior) line.textContent='+1 ally  ·  '+d.hp+' HP';
      else if (next.length===1) line.textContent='Leads to '+name(next[0]);
      else line.textContent=next.length?next.length+' paths':'Final form';
      btn.querySelector('.march-copy').append(line);
    }
    btn.title = (roads&&prior?numbers(prior)+' → '+numbers({...o,joined:prior.joined})+'\n':'')+rule(d.id);
    if (strategy && !banners) {
      const {label,rule:effect}=strategy.counter(o.id);
      const tactic=document.createElement('div');
      tactic.className='march-tactic';
      const caption=document.createElement('b');
      caption.textContent=label;
      const duration=document.createElement('small');
      duration.textContent='This fight';
      tactic.append(duration,caption,effect);
      btn.append(tactic);
      const next=FO.treeChildren(o.id);
      btn.title+='\nThis fight · '+label+' · '+effect;
      if (next.length) btn.title+='\nNext offer · '+next.map(id=>name(id)+' ('+strategy.counter(id).label+')').join(', ');
    }
    const show = ()=>{ preview = o; hover = focus = null; followUp(o); };
    const hide = ()=>{ if (preview===o) {preview=null;followUp(null);} };
    if (strategy && matchMedia('(hover: hover) and (min-width: 1000px)').matches) {
      // Keep the native tooltip from covering the choice or its preview.
      btn.setAttribute('aria-description',btn.title);
      btn.removeAttribute('title');
    }
    btn.addEventListener('pointerenter',show); btn.addEventListener('focus',show);
    btn.addEventListener('pointerleave',hide); btn.addEventListener('blur',hide);
    btn.onclick = ()=>choose(i);
    cards.append(btn);
  });
}
function result() {
  const box = $('marchResult');
  const ranked = [...s.crew].sort((a,b)=>b.kills-a.kills || b.returns-a.returns);
  const first = ranked[0];
  box.innerHTML = `<div class="march-summary">
    <small>THE MARCH &nbsp; / &nbsp; FIELD ${s.field}</small>
    <h2>${outcome.draw?'Stalemate':outcome.retired?'Retired':'Defeat'}</h2>
    <div class="march-numbers"><div><b>${outcome.cleared}</b>Cleared</div><div><b>${ranked.reduce((n,p)=>n+p.kills,0)}</b>KOs</div><div><b>${best}</b>Best</div></div>
    <div class="march-veteran"><div><small>MOST KOs</small><strong></strong><span>${historyLine(first)}</span></div></div>
    <div id="marchLast" hidden></div>
    <button id="marchAgain">March again</button>
    <button id="marchBack">Sandbox</button></div>`;
  box.querySelector('strong').textContent = name(first.id);
  box.querySelector('.march-veteran').prepend(FO.tokenImg(FO.units[first.id],blue));
  if (impact && s.pick && s.report && !outcome.retired) {
    $('marchLast').textContent=name(s.crew[s.pick-1].id)+' · '+s.report;
    $('marchLast').hidden=false;
  }
  $('marchAgain').onclick = ()=>fresh(); $('marchBack').onclick = exit;
  if (roads) {
    const again=document.createElement('button');
    again.id='marchRetry'; again.textContent='Retry same route';
    again.onclick=()=>fresh(s.seed);
    $('marchAgain').after(again);
  }
}
function historyLine(p) {
  return p.kills+' KO'+(p.kills===1?'':'s')+' · '+p.returns+(p.returns===1?' return':' returns');
}
function heading(n,land) {
  $('marchField').textContent = 'Field '+n+(land.boss?' · Boss':'');
  $('marchName').textContent = land.name;
  route(n);
}
// The crown stays with one company member through upgrades and revivals.
// During combat the player can hand back control, but cannot jump bodies.
function appoint(u) {
  if (!lead.eligible(u)) return;
  s.leader=s.captain=u.tag;
  if (banners) {
    if (phase==='ready') company.equip(s,w.units);
    else if (u.banner) u.banner.manual=true;
  }
  lead.bind(u); save(s); leaderHud();
  focus=hover=null;
}
function toggleLead() {
  if (!lead || !(phase==='ready'||live())) return;
  if (lead.actor) {
    if (lead.actor.banner) lead.actor.banner.manual=false;
    lead.clear(); s.leader=null;
    save(s); leaderHud();
  } else {
    const selected=lead.eligible(focus) && (!live() || !s.captain);
    const pick=selected ? focus : liveMember(s.captain||2) || (!s.captain && w.units.find(lead.eligible));
    if (pick) appoint(pick);
  }
}
function leaderHud() {
  const button=$('marchLead'), ready=phase==='ready', u=lead?.actor;
  if (banners) banners.hud(s,phase,live() ? seen.get(s.captain) : liveMember(s.captain));
  button.hidden=!lead || !(ready || live());
  if (button.hidden) return;
  const fallen=live() && !!s.captain && !(u || seen.get(s.captain))?.alive;
  button.setAttribute('aria-pressed',!!u);
  button.disabled=fallen;
  button.title=fallen?'Returns after victory':u?'Return to automatic combat (L)':'Take control of one fighter (L)';
  $('marchLeadName').textContent=u?u.def.name:fallen?'Leader down':'Take lead';
  $('marchLeadInfo').hidden=!u;
  $('marchLeadKey').hidden=fallen;
  button.setAttribute('aria-label',fallen?'Leader down':u?'Return '+u.def.name+' to automatic combat':'Take lead');
  const touch=matchMedia('(pointer: coarse)').matches;
  const hint=ready ? (u?'Choose a blue fighter  ·  Drag to arrange':s.field===1?'Blue is yours  ·  Drag to arrange  ·  One life':'Drag to arrange')
    : fallen?'Leader down  ·  Company fighting on'
    : !u?'':touch?'Tap to move  ·  Tap a foe to attack':'WASD to move  ·  Click a foe to attack';
  const prompt=ready?(touch?'Tap':'Click')+' a fighter to lead  ·  Drag to arrange'
    : !u?'Automatic combat':touch?'Tap to move or attack':'WASD to move  ·  Click to attack  ·  P to pause';
  $('marchHint').textContent=banners && !fallen ? prompt : hint;
  $('marchHint').dataset.prompt=$('marchHint').textContent;
  leaderStats();
}
function leaderStats() {
  const u=lead?.actor;
  if (!u) return;
  const info=$('marchLeadInfo');
  const stats=phase==='ready'?u.maxHp+' HP':(u.alive?Math.ceil(u.hp)+' HP':'Fallen')+' · '+round(u.real||0)+' damage';
  if (info.textContent!==stats) info.textContent=stats;
  const hint=$('marchHint'), target=lead.target;
  const label=target?.alive && u.alive ? 'Target  ·  '+target.def.name+'  ·  '+Math.ceil(target.hp)+' HP' : hint.dataset.prompt;
  if (hint.textContent!==label) hint.textContent=label;
}
function interfaceForPhase() {
  const leaving = phase==='won' || phase==='passage';
  const n = leaving ? s.field-1 : s.field;
  const land = leaving ? outcome.field : field;
  heading(n,land);
  const intel=$('marchIntel');
  intel.hidden=!(strategy && (phase==='choice' || phase==='ready' || !banners && (live() || phase==='won') && s.pick));
  if (!intel.hidden) {
    intel.replaceChildren();
    if (planning()) {
      const row=document.createElement('span');
      row.textContent=threatLine(land);
      intel.append(row);
    }
    if (s.pick && !banners && phase!=='choice') {
      const uid=s.pick, id=s.crew[uid-1].id, order=strategy.counter(id);
      const active=document.createElement('b');
      active.id='marchActive';
      active.textContent=name(id)+'  ·  '+order.label;
      if (live()) active.append(document.createElement('span'));
      if (phase==='won') active.textContent=name(id)+'  ·  '+s.report;
      intel.append(active);
    }
  }
  $('marchVictory').textContent = land.boss ? 'Boss defeated' : 'Field cleared';
  if (banners && leaving && s.field===6) $('marchVictory').textContent+='  ·  Veteran '+FO.banners.get(s.banner).name;
  $('marchVictory').hidden = !leaving;
  $('marchBest').textContent = 'Best  '+best;
  $('marchBest').hidden = !best;
  $('marchNew').hidden = leaving || phase==='defeat';
  $('marchActions').hidden = !(phase==='ready' || live());
  $('marchCards').hidden = phase!=='choice' && phase!=='company';
  $('marchSelect').hidden = !roads || $('marchCards').hidden;
  $('marchSkip').hidden = phase!=='won' && phase!=='passage';
  $('marchFit').hidden = phase==='won' || phase==='passage' || phase==='defeat';
  $('marchSpeed').hidden = !live();
  $('marchYield').hidden = phase!=='paused';
  $('marchYield').textContent = 'End march';
  $('marchHint').textContent = phase==='ready' ? (s.field===1?'Blue is yours  ·  Drag to arrange  ·  One life':'Drag to arrange') : '';
  banners?.draft(s,phase,choose);
  leaderHud();
  const report=$('marchReport');
  report.hidden=!(phase==='choice' && impact && s.report && s.pick);
  if (!report.hidden) report.textContent='Last field   ·   '+name(s.crew[s.pick-1].id)+'   ·   '+s.report;
  $('marchFight').textContent = phase==='ready' ? (field.boss?'Fight boss':'Fight') : phase==='paused' ? 'Resume' : 'Pause';
  if (banners && s.field===6 && phase==='choice') {
    const d=FO.banners.get(s.banner);
    report.textContent='Veteran '+d.name+'  ·  '+d.veteran;
    report.hidden=false;
  }
  $('marchFight').title = $('marchFight').textContent+(banners && live()?' (P)':' (Space)');
  $('marchResult').hidden = phase!=='defeat';
  $('marchExit').title = 'Return to sandbox'+(phase==='defeat'?'':canSave?' · Progress saved':' · Saved for this tab');
  tip.hidden=true;
  if (phase==='company') companyCards();
  if (phase==='choice') {
    if (roads) promotionBar();
    offerCards();
  }
  if (phase==='defeat') result();
  $('marchLive').textContent = 'Field '+n+' · '+land.name+' · '+({company:'Choose your company',won:'Victory',choice:'Choose one reward',passage:'Marching onward'}[phase]||phase);
  syncAudio(); counts();
}
function counts() {
  if (strategy && !banners && live() && s.pick) {
    const user=seen.get(s.pick), active=$('marchActive').lastChild;
    const value=' ×'+(user.marchCount||0)+(user.alive?'':' · Fallen');
    if (active.textContent!==value) active.textContent=value;
  }
  let friends=0,foes=0;
  for (const u of w.units) if (u.alive) u.team===blue ? friends++ : foes++;
  for (const [id,value] of [['marchBlue',friends],['marchRed',foes]]) {
    if ($(id).textContent!==String(value)) $(id).textContent=value;
  }
}
function inspect(u) {
  if (!u || !u.alive || preview || pointer?.drag) { tip.hidden=true; return; }
  if (tip.unit!==u) {
    tip.unit = u;
    tip.innerHTML = '<strong></strong><small></small><span></span>';
    tip.querySelector('strong').textContent = u.def.name;
    tip.querySelector('small').textContent = u.team===blue?'Ally':'Enemy';
    tip.querySelector('small').style.color = FO.teams[u.team].color;
    tip.querySelector('span').textContent = u.def.rule || u.def.desc || '';
    if (strategy && u.team===red) {
      const role=strategy.role(u.def);
      tip.querySelector('small').textContent=strategy.tactics[role].target;
    }
    if (u.tag && u.team===blue && phase!=='company') {
      const member=s.crew.find(p=>p.uid===u.tag);
      if (member) {
        if (roads) {
          tip.querySelector('small').textContent=u.maxHp+' HP';
          tip.querySelector('span').textContent=rule(member.id);
        }
        const career=document.createElement('div');
        career.textContent='Since field '+(member.joined||1)+' · '+historyLine(member);
        tip.append(career);
      }
    }
  }
  tip.hidden = false;
  const x=(u.x-v.cam.x)*v.cam.z, y=(u.y-v.cam.y)*v.cam.z, gap=u.def.r*v.cam.z;
  const top = y-gap*2-tip.offsetHeight-12;
  tip.style.left = max(6,min(v.vw-tip.offsetWidth-6,x-tip.offsetWidth/2))+'px';
  tip.style.top = (top>58?top:y+gap+12)+'px';
}

// Camera fits the fighters, leaving space for the choices at the gate.
// During combat expand only as needed. A manual pan or zoom holds until Fit.
function camera(units,stage) {
  const compact = v.vw<=780 || v.vh<=540;
  const staged=strategy && (stage==='choice'||stage==='ready');
  const top = v.vw<=600 && v.vh>480 ? (staged?140:95) : compact ? 58 : 88;
  const bottom = stage==='banner' || stage==='upgrade' ? $('mbDraft').offsetHeight+44
    : stage==='company' ? (v.vw<=600 ? 304 : compact ? 165 : 242)
    : stage==='choice' && banners ? (v.vw<=600 ? 374 : compact ? 210 : 276)
    : stage==='choice' && strategy ? (v.vw<=600 ? 480 : compact ? 248 : 331)
    : stage==='choice' && roads ? (v.vw<=600 ? 367 : compact ? 216 : 274)
    : stage==='choice' && FO.flags.marchPicks ? (v.vw<=600 ? 355 : compact ? 164 : 217)
    : stage==='choice' ? (v.vw<=600 ? 210 : compact ? 110 : 168)
    : banners && v.vw<=680 && v.vh>480 ? 164 : stage==='ready' ? compact?92:126 : compact?64:90;
  const height = max(130,v.vh-top-bottom), center = (v.vh+top-bottom)/2;
  let x0=FO.W,y0=FO.H,x1=0,y1=0;
  for (const u of units) {
    const pad = max(u.banner?72:45,(u.def?.r||16)*2.4+10);
    x0=min(x0,u.x-pad); x1=max(x1,u.x+pad); y0=min(y0,u.y-pad); y1=max(y1,u.y+pad);
  }
  if (!units.length) return {...v.cam};
  const z = min(v.vw*.91/max(490,x1-x0),height/max(330,y1-y0),2.55);
  return {z,x:(x0+x1)/2-v.vw*.5/z,y:(y0+y1)/2-center/z};
}
function fit() {
  manual=false;
  Object.assign(v.cam,camera(w.units,phase));
}
function frameAction(dt) {
  if (manual || pointer || reduced.matches && phase!=='won') return;
  const t = phase==='won' ? outcome.crew : w.units;
  if (!t.length) return;
  const target=camera(t,phase), cam=v.cam;
  const z = min(target.z,cam.z);
  let x = cam.x, y = cam.y;
  for (const u of t) {
    const r = (u.def?.r||16)*2;
    x = max(u.x+r-(v.vw-18)/z,min(x,u.x-r-18/z));
    y = max(u.y+r-(v.vh-76)/z,min(y,u.y-r-64/z));
  }
  const k=phase==='won'?min(1,dt*10):min(1,dt*6);
  cam.x+=(x-cam.x)*k; cam.y+=(y-cam.y)*k; cam.z+=(z-cam.z)*k;
}
function frame(dt) {
  if (!editor) return;
  const size=v.canvas.width+'x'+v.canvas.height;
  if (size!==lastSize) {
    lastSize=size;ink.width=v.canvas.width;ink.height=v.canvas.height;
    if (phase!=='passage') fit();
  }
  const previous = elapsed;
  elapsed += dt;
  if (phase==='fight') {
    const step = dt*speed;
    acc+=step;
    while (acc>=FO.DT && phase==='fight') {
      lead?.steer(); FO.step(FO.DT); acc-=FO.DT;
    }
    leaderStats();
    banners?.update();
    FO.updateFx(step);
    if (phase==='fight' && w.duskTold) $('marchHint').textContent='Stalemate in '+Math.ceil(w.dusk-w.time)+'s';
    if (phase==='fight') frameAction(dt);
    counts();
  } else if (phase==='won') {
    w.time+=dt; FO.updateFx(dt); frameAction(dt);
    if (elapsed>=.68) advance();
  } else if (planning()) w.time += dt;
  pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,ink.width,ink.height);
  if (phase==='passage') {
    w.time=elapsed;
    if (elapsed < passage.duration) {
      if (elapsed>=.94) $('marchVictory').hidden=true;
      const crossing=passage.duration>1 ? 2.65 : passage.duration/2;
      if (previous<crossing && elapsed>=crossing) heading(s.field,field);
      if (passage.duration>1) {
        for (const [at,sound] of [[.28,'raise'],[1.32,'march'],[1.73,'timber'],[2.01,'march'],[2.35,'march'],[2.74,'march'],[3.14,'march']])
          if (previous<at && elapsed>=at && (sound!=='raise'||outcome.crew.some(p=>p.fallen))) FO.audio.play(sound);
      }
      passage.draw(v,elapsed);
      return;
    }
    deploy();
  }
  FO.render(v); FO.glfx?.frame(v);
  highlight();
}
function highlight() {
  const cam=v.cam,px=cam.z*v.dpr;
  pen.setTransform(px,0,0,px,-cam.x*px,-cam.y*px);
  pen.lineWidth=2/cam.z;
  if (pointer?.drag && pointer.u) {
    pen.fillStyle='#24406442';pen.fillRect(0,0,690,880);
    pen.strokeStyle='#9cdfffaf';pen.setLineDash([5,5]);pen.strokeRect(100,90,590,700);pen.setLineDash([]);
  }
  let subject = focus || hover;
  const promoted = planning() && changed && elapsed<.95 && liveMember(changed);
  if (promoted && !reduced.matches) {
    const k=elapsed/.95, a=promoted.x, b=promoted.y+promoted.def.r*.8;
    pen.save();
    pen.globalAlpha=Math.sin(k*Math.PI);
    pen.strokeStyle='#fff6ca'; pen.beginPath();
    pen.ellipse(a,b,17+24*k,5+8*k,0,0,Math.PI*2);pen.stroke();
    for (let j=0;j<18;j++) {
      const x=round(a+Math.cos(j*7.6)*(18+9*k)), y=round(b-(18+j%7*8)*k);
      pen.fillStyle=j%2?'#ffdc87':'#e5ffff';
      pen.fillRect(x-1,y-2,2,4);
      if (j%4===0) pen.fillRect(x-3,y-1,6,2);
    }
    pen.restore();
  }
  const marked = preview?.uid ? liveMember(preview.uid) : preview || (phase==='choice' && selected ? liveMember(selected) : null);
  // Show the actual engagement distance on the board as a card is
  // inspected or the new specialist is dragged into formation.
  const actor=strategy && !banners && (preview || (phase==='ready' && s.pick && liveMember(s.pick)));
  if (actor) {
    const order=strategy.counter(actor.def?.id || actor.id);
    const highlightAllies=order.id==='volley';
    pen.save();
    pen.lineWidth=1.5/cam.z;
    pen.strokeStyle=order.color+'aa';
    pen.setLineDash([6/cam.z,6/cam.z]);
    pen.beginPath();pen.arc(actor.x,actor.y,order.range,0,Math.PI*2);pen.stroke();
    pen.setLineDash([]);
    for (const t of w.units) {
      if (highlightAllies ? t.team!==blue : t.team!==red || strategy.role(t.def)!==order.id) continue;
      const near=hypot(actor.x-t.x,actor.y-t.y)<=order.range;
      if (!near && highlightAllies) continue;
      pen.strokeStyle=order.color;
      pen.globalAlpha=near?1:.55;
      const r=t.def.r;
      pen.beginPath();pen.ellipse(t.x,t.y+r*.83,r+5,r*.57+2,0,0,Math.PI*2);pen.stroke();
    }
    pen.restore();
  }
  const u = marked || subject;
  if (u?.alive || marked) {
    const r = u.def?.r || FO.units[u.id].r;
    const color = pointer?.invalid ? '#ff8e75' : marked?'#ffe0a3':'#abecff';
    pen.strokeStyle=color;pen.beginPath();
    pen.ellipse(u.x,u.y+r*.83,r+6,r*.59+2,0,0,2*Math.PI);pen.stroke();
    if (preview && !preview.uid) {
      const img=FO.portrait(FO.units[u.id],blue);
      pen.imageSmoothingEnabled=false;pen.globalAlpha=.78;
      pen.drawImage(img,u.x-r*1.8,u.y-r*2.35,r*3.6,r*3.6);pen.globalAlpha=1;
    }
  }
  if (live() || phase==='won') for (const p of casualties.values()) {
    const x=p.x,y=p.y+10,alt=reduced.matches?0:Math.sin((w.time-p.at)*3)*2;
    pen.fillStyle='#75e4fa60';pen.beginPath();pen.ellipse(x,y,9,3,0,0,Math.PI*2);pen.fill();
    pen.fillStyle='#d4ffff';pen.fillRect(x-1,y-13+alt,2,10);pen.fillRect(x-4,y-9+alt,8,2);
  }
  lead?.draw(pen,v,reduced.matches);
  inspect(lead?.actor?.alive && phase==='fight' ? null : subject);
}

const point = e => {
  const box = root.getBoundingClientRect();
  return {x:e.clientX-box.left,y:e.clientY-box.top};
};
const worldPoint = p => ({x:round(v.cam.x+p.x/v.cam.z),y:round(v.cam.y+p.y/v.cam.z)});
function nearest(p,enemiesOnly=false) {
  const spot=worldPoint(p);
  let nearest,dist=Infinity;
  for (const u of w.units) {
    if (!u.alive || enemiesOnly && !lead.enemy(u)) continue;
    const d=hypot(spot.x-u.x,spot.y-u.y+u.def.r*.36);
    if (d<dist && d<max(u.def.r*1.6,18/v.cam.z)) { nearest=u;dist=d; }
  }
  return nearest;
}
function reposition(u,p) {
  const member=s.crew.find(m=>u.tag===m.uid);
  const {x,y}=worldPoint(p);
  if (!member || !fits(member.id,x,y,member)) return false;
  Object.assign(member,{x,y});u.x=x;u.y=y; w.rebuildGrid();s.formed=true;
  return true;
}
root.addEventListener('pointerdown',e=>{
  if (scouting && !e.target.closest('#marchRoute,#marchScout')) scout(null);
  if (e.target!==root && e.target!==ink || e.button!==0 || pointer || !(planning()||live())) return;
  const p=point(e),u=(live() && lead?.actor?.alive && nearest(p,true)) || nearest(p);
  root.setPointerCapture(e.pointerId);
  pointer={id:e.pointerId,start:p,unit:u,u:phase==='ready' && u?.team===blue ? u : null,cam:{...v.cam}};
  hover = null; changed = null;
});
root.addEventListener('pointermove',e=>{
  const p=point(e);
  if (!pointer) {
    if (e.pointerType!=='touch') hover=(planning()||live()) && e.target===root ? nearest(p) : null;
    return;
  }
  if (pointer.id!==e.pointerId) return;
  const dx=p.x-pointer.start.x,dy=p.y-pointer.start.y;
  if (hypot(dx,dy)>4) pointer.drag=true;
  if (!pointer.drag) return;
  if (pointer.u) {
    pointer.invalid=!reposition(pointer.u,p);
    focus=pointer.u;
  } else {
    manual=true;v.cam.x=pointer.cam.x-dx/v.cam.z;v.cam.y=pointer.cam.y-dy/v.cam.z;
  }
});
function release(e) {
  if (!pointer || pointer.id!==e.pointerId) return;
  if (pointer.drag && pointer.u) {
    save(s);FO.audio.play('place');focus=null;
  } else if (!pointer.drag && e.type==='pointerup') {
    if (live() && lead?.command(pointer.unit,worldPoint(point(e)))) {
      focus=hover=null;
    } else if (roads && phase==='choice' && pointer.unit?.tag && pool.some(o=>o.uid===pointer.unit.tag)) {
      selectMember(pointer.unit.tag);
    } else if (phase==='ready' && (banners || lead?.actor) && lead.eligible(pointer.unit)) {
      appoint(pointer.unit);
    } else {
      if (phase==='ready' && !pointer.unit && focus?.team===blue && reposition(focus,point(e))) {
        save(s); FO.audio.play('place');
      }
      focus=focus===pointer.unit?null:pointer.unit;
    }
  }
  pointer=null;
}
for (const event of ['pointerup','pointercancel','lostpointercapture']) root.addEventListener(event,release);
root.addEventListener('pointerleave',()=>{hover=null;});
root.addEventListener('wheel',e=>{
  if (!(planning()||live()) || e.target!==root) return;
  e.preventDefault();manual=true;
  const p=point(e), a=worldPoint(p),cam=v.cam;
  cam.z=max(.24,min(5,cam.z*Math.exp(-e.deltaY*.0015)));
  cam.x=a.x-p.x/cam.z;cam.y=a.y-p.y/cam.z;
},{passive:false});
function primary() {
  if (phase==='ready') fight();
  else if (live()) pause();
  else skip();
}
$('marchFight').onclick = primary;
$('marchLead').onclick = toggleLead;
$('marchExit').onclick = exit;
$('marchSkip').onclick = skip;
$('marchFit').onclick = fit;
$('marchSpeed').onclick = ()=>{speed=FO.ui.speed=speed===1?2:1;syncAudio();};
$('marchSound').onclick = ()=>{$('soundIco').click();syncAudio();};
$('marchYield').onclick = ()=>{
  if (phase!=='paused') return;
  if ($('marchYield').textContent!=='Confirm retreat') {
    $('marchYield').textContent='Confirm retreat';
    return;
  }
  outcome={cleared:s.field-1,retired:true};
  impact?.clear();
  save(null);mode('defeat');
};
window.addEventListener('keydown',e=>{
  if (!editor || restart.open || e.metaKey || e.ctrlKey || e.altKey) return;
  const k=e.key.toLowerCase();
  if (e.repeat) { if (k===' ') e.preventDefault(); return; }
  if (phase==='banner' && banners.key(k)) { /* preview or raise */ }
  else if (k===' ' && banners && phase==='fight') useBanner();
  else if (k==='p' && banners && live()) pause();
  else if (k===' ') primary();
  else if (k==='1'||k==='2'||k==='3'||k==='4') choose(+k-1);
  else if (k==='l') $('marchLead').click();
  else if (phase==='fight' && lead?.key(k,true)) { /* movement */ }
  else if (k==='m') $('marchSound').click();
  else if (k==='f') fit();
  else if (k==='escape') {
    if (scouting) scout(null);
    else if (phase==='banner' && s.banner) deploy();
    else if (phase==='banner') {s.picking=true; save(s); deploy();}
    else if (phase==='choice' && selected) selectMember(0);
    else if (focus) focus=null;
    else if (live()) pause();
    else if (phase==='passage'||phase==='won') skip();
    else exit();
  } else return;
  e.preventDefault();
});
document.addEventListener('visibilitychange',()=>{if (document.hidden && editor && phase==='fight') pause();});
if (!missingStandards) load();
FO.march = {enter,exit,frame,get active(){return !!editor;},get state(){return s;},get phase(){return phase;}};
})(window.FO);
