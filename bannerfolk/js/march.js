// The game itself, called The March until 22 December. It lives beside the
// sandbox editor. Only deployment and company history
// persist. Each fight uses the normal combat engine, including its seeded reset.
(function (FO) {
'use strict';
if (!FO.flags.march) return;
const w = FO.world, v = FO.view, $ = id => document.getElementById(id);
const root = $('march'), blue = 1, red = 0;
const lead = FO.marchLeader, impact = FO.marchImpact, banners = FO.marchBanners;
const regroup = FO.marchRegroup, assists=FO.marchAssists, cues=FO.openingCues;
const roads = FO.flags.marchRoads, company = FO.marchCompany, strategy = FO.marchStrategy;
const closer = FO.marchCloser, forecast = FO.marchForecast;
const battlefield = roads ? FO.marchFields.route : FO.marchFields.make;
const {min,max,round,hypot} = Math;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const opening = [['archer',645,355],['knight',619,442],['firewizard',638,535],['crossbow',534,390],['frostwizard',532,505]];
const ranks = [[576,350],[635,423],[585,490],[516,388],[514,465]];
const early = ['pikeman','viking','boar','shielder','ninja','medic','archer','bearer','slime','snowman','wizard'];
const late = ['banshee','harpy','mummy','valkyrie','troll','minotaur','medusa'];
// Keep the exact seeds, opponents and pending rewards of classic saves.
const commander = FO.flags.marchCommander;
// Local practice pages supply a snapshot before this script loads. Their
// fights, retries and subsequent fields never touch an expedition save.
const trial = commander && FO.commanderTrial;
const guide = FO.flags.discovery && FO.discoveryFields && FO.discoveryCompany && FO.discovery;
const answers = guide && FO.marchAnswers;
const key = answers ? 'bannerfolk.march.answers.1' : FO.flags.marchTradeoffs ? 'bannerfolk.march.tradeoffs.1' :
  FO.flags.marchSpecialize ? 'bannerfolk.march.specialize.1' : FO.flags.marchBuilds ? 'bannerfolk.march.builds.1' : guide ? 'bannerfolk.march.discovery.1' : FO.flags.marchBonus ? 'bannerfolk.march.bonus.1' :
  FO.flags.marchObjectives ? 'bannerfolk.march.objectives.1' :
  FO.flags.marchEncounters ? 'bannerfolk.march.encounters.1' :
  FO.flags.marchRally ? 'bannerfolk.march.rally.1' : commander ? 'bannerfolk.march.commander.1' : FO.flags.marchScout ? 'bannerfolk.march.scout.1' :
  FO.flags.marchFinishers ? 'bannerfolk.march.finishers.1' : banners ? 'bannerfolk.march.banners.1' : strategy ? 'svgwars.march.strategy.1' : roads ? 'svgwars.march.roads.1' : 'svgwars.march.1';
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
        regroup?.restore(a);
        if (!FO.marchForecast?.valid(a.forecast)) delete a.forecast;
      }
      for (const p of a.crew) if (!answers?.validMedals(p.medals)) delete p.medals;
      if (guide && !guide.validSnapshot(a.discovery)) return;
      if (guide) {
        // Keep a dealt hand and a promised boss intact across a game update.
        a.discovery.paceVersion??=0;
        a.discovery.bossVersion??=0;
      }
      saved=a;
    }
  } catch (_) { /* Storage is optional for a local game. */ }
}
function save(plan) {
  saved = plan;
  if (trial) return;
  if (plan?.retryPlan && phase==='ready') retryHint();
  try { localStorage.setItem(key, JSON.stringify({best,plan})); }
  catch (_) { canSave = false; }
}
function fresh(seed = Math.floor(Math.random()*0x100000000)) {
  s = {seed,field:1,crew:[],draft:false,locked:false};
  if (regroup) s.regroup=closer?closer.full():true;
  if (guide) s.discovery=guide.snapshot(guide.read());
  if (roads) {
    s.history=[]; s.picking=true;
    s.crew=company.starts(seed,s.discovery)[0].crew;
  } else for (const trio of opening) s.crew.push(recruit(...trio));
  speed = 1;
  save(s);
  deploy();
}
// Never open or replace a save when a required script failed to load.
// The banner-free rules have their own storage key.
const missingStandards = FO.flags.marchBanners && (!FO.banners || !banners);
function loadNotice(missingGuide=false) {
  if ($('marchLoad')) return;
  const box = document.createElement('dialog');
  box.id = 'marchLoad';
  box.setAttribute('aria-labelledby','marchLoadTitle');
  box.innerHTML = `<strong id="marchLoadTitle">Banners couldn’t load</strong>
    <p>Your game is safe. You can retry or play without banners using a separate save.</p>
    <button autofocus>Retry</button>
    <button>Play without banners</button>
    <button>${FO.home?'Main menu':'Back to sandbox'}</button>`;
  const [retry, alternate, back] = box.querySelectorAll('button');
  if (missingGuide) {
    box.querySelector('strong').textContent='The Field Guide couldn’t load';
    box.querySelector('p').textContent='Your game is safe. Retry or open the previous version with its own save.';
    alternate.textContent='Play previous version';
  }
  const page = new URL(location.href);
  page.searchParams.set('march','1');
  retry.onclick = () => location.assign(page.href);
  alternate.onclick = () => {
    page.searchParams.set(missingGuide?'discovery':'banners','off');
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
  if (FO.flags.discovery && (!guide || !FO.guide)) return loadNotice(true);
  editor = {picture:w.snapshot(),mode:w.fightMode,width:FO.W,height:FO.H,cam:{...v.cam},speed:FO.ui.speed,
    rng:w.rng,nextId:w.nextId,viewWidth:v.vw,viewHeight:v.vh,focus:document.activeElement};
  w.resize(1400,880); FO.setMode('teams');
  document.body.classList.add('march-open');
  root.hidden = false;
  FO.home?.place('march');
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
  FO.home?.open();
}
// What the main menu says about the saved game. Nothing to carry on with until
// a company has been chosen.
const blocked = () => missingStandards || FO.flags.discovery && (!guide || !FO.guide);
const ceil5 = n => Math.ceil(n/5)*5;      // the field where the chapter's boss waits
function summary() {
  if (blocked()) return {best:0};
  if (!saved || saved.field===1 && saved.picking) return {best};
  const {name,scene}=battlefield(saved.field,saved.seed,saved.discovery);
  const boss=battlefield(ceil5(saved.field),saved.seed,saved.discovery).bossId;
  return {best,field:saved.field,name,scene,boss,banner:saved.banner,crew:saved.crew.map(p=>p.id)};
}
// A new game from the menu. The old one goes only once this one has opened.
function begin() {
  if (editor) return;
  const old=saved;
  saved=null;
  enter();
  if (!editor) saved=old;
}
function mode(next) {
  phase = next; elapsed = 0; pointer = focus = hover = preview = null;
  scout(null);
  if (!live()) lead?.clear();
  if (phase==='paused') lead?.release();
  if (phase==='ready' && s.leader) lead?.bind(liveMember(s.leader));
  if (next==='ready') FO.encounters?.preview(s,w.units);
  if (next==='ready'||next==='choice') FO.objectives?.preview(s,w.units,field);
  root.dataset.phase = next;
  document.body.classList.toggle('march-travel',next === 'passage');
  interfaceForPhase();
  if (FO.encounters) encounterHud();
  if (FO.objectives) objectiveHud();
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
  for (const p of field.foes) FO.spawn(p.id,p.x,p.y,red).face =
    field.objective==='ambush' && p.x<100 ? 1 : -1;
  w.mode = 'paused'; w.rebuildGrid();
}
// The field as it stands: a second try meets fewer of them.
const muster = land=>closer?closer.muster(s,land):land;
// Try out the field after this one while there is time (js/march-forecast.js).
function lookAhead(plan) {
  if (guide && forecast) forecast.ask(plan,battlefield(plan.field,plan.seed,plan.discovery));
}
// What the trials said of this field is written down once, before its cards.
function settle() {
  if (guide && s.draft && s.field>1 && forecast?.settle(s)) save(s);
}
function deploy() {
  settle();
  const whole = battlefield(s.field,s.seed,s.discovery);
  field = muster(whole);
  manual = false; acc = 0; passage = changed = outcome = null;
  starters=s.picking?company.starts(s.seed,s.discovery):[];
  selected=0;
  pool=roads && s.draft ? company.options(s,whole) : [];      // the hand they were dealt
  offers = s.draft ? (roads ? company.featured(s,whole,pool) : drawOffers()) : [];
  // If a very long march fills every slot and finishes every branch, the
  // company can still keep fighting without an empty reward screen.
  if (s.draft && !offers.length) {
    s.draft=false;
    if (strategy) s.pick=null;
    save(s);
  }
  if (!guide && strategy && offers[0]?.uid) selected=offers[0].uid;
  if (regroup && s.rout) regroup.restoreBoard(s.rout,field);
  else prepare();
  mode(regroup && s.rout ? 'routed' : s.picking ? 'company' : banners && !s.banner ? 'banner'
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
  if (phase==='banner' && banners.dealt(s)[index]) {
    s.banner=banners.dealt(s)[index].id;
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
  regroup?.checkpoint(s);
  if (guide) s.hand=pool.map(c=>c.id);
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
// Three other banners, once a game. The first three are gone, chosen or not.
function redraw() {
  if (phase!=='banner' || !banners.canRedraw(s)) return;
  s.redrawn=true; delete s.banner;
  save(s); mode('banner'); fit(); FO.audio.play('place');
}
function fight() {
  if (phase!=='ready') return;
  pointer = null; casualties = new Map(); seen = new Map(); outcome = null;
  s.locked = true; save(s);
  FO.ui.speed = speed;
  w.mode = 'edit';
  const ok = roads ? company.fight(s) : FO.startBattle(battleSeed());
  if (ok!=='ok') { s.locked=false; save(s); deploy(); return; }
  if (guide) {
    guide.begin(s,field);
    save(s);
    lookAhead({...s,field:s.field+1,discovery:guide.snapshot(guide.read(),s.discovery,s.field+1)});
  }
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
FO.on('death',(u,killer)=>{
  if (editor && phase==='fight' && seen.get(u.tag)===u) {
    casualties.set(u.tag,{x:u.x,y:u.y,at:w.time,killer:killer?.team===red?killer.def.id:null});
    if (lead && u.tag===s.captain) leaderHud();
  }
});
FO.on('end',r=>{
  if (!editor || phase!=='fight') return;
  const won = r.kind==='win' && r.winnerTeam===blue;
  const canRegroup = !won && regroup && s.regroup;
  const crew = s.crew.map(p=>{
    const u = seen.get(p.uid), fallen = !u.alive || !w.units.includes(u);
    const pos = fallen && casualties.get(p.uid) || u;
    if (!canRegroup) p.kills += u.kills || 0;
    if (won && fallen) p.returns++;
    return {uid:p.uid,x:pos.x,y:pos.y,fallen};
  });
  const cleared = s.field - (won?0:1);
  outcome = {crew,cleared,draw:r.kind!=='win',field,objective:FO.objectives?.active?.reason};
  if (impact && s.pick) s.report = impact.finish();
  best = max(best,cleared);
  w.mode = 'paused';
  if (!won) {
    if (regroup) {
      outcome.loss=regroup.summary(s,r,seen,casualties);
      if (canRegroup) {
        s.rout=outcome.loss;
        s.locked=false;
        save(s);
        mode('routed');
        return;
      }
    }
    save(null);
    mode('defeat');
    return;
  }
  // Give the company room in Foxwood unless the player chose a formation.
  if (!roads && s.field===1 && !s.formed) s.crew.forEach((p,i)=>{ [p.x,p.y] = ranks[i]; });
  if (regroup) {
    delete s.lastPick;
    delete s.retryPlan;
    delete s.tried;
    outcome.restored=field.boss && (closer?s.regroup<closer.full():!s.regroup);
    if (field.boss) s.regroup=closer?closer.full():true;
  }
  // Won without the answer: that fighter wears a medal from here on.
  const hero=answers?.won(s,field);
  outcome.medal=hero?.uid;
  s.field++; s.locked = false; s.draft = true;
  if (guide) {
    delete s.hand;
    s.discovery=guide.snapshot(guide.read(),s.discovery,s.field);
  }
  if (!s.leader && !banners) s.captain=null;
  save(s);
  lookAhead(s);
  manual = false;
  mode('won');
});
function advance() {
  const fromScene = field.scene, fromCamera = {...v.cam};
  settle();
  field = battlefield(s.field,s.seed,s.discovery);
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
  // Resume before activating, while positions and the selected foe are
  // still exactly as the player left them. Changing mode clears the queue.
  const call=commander && phase==='paused' && banners?.queued;
  w.mode = phase==='fight'?'paused':'running';
  mode(phase==='fight'?'paused':'fight');
  if (phase==='paused') FO.featBook?.pause();
  if (phase==='fight') {
    FO.audio.unlock();
    if (call) banners.use(phase);
  }
}

// The field stays visible during every decision. The compact controls replace
// the sandbox chrome only while a march is open.
root.tabIndex = -1;
root.innerHTML = `
  <canvas id="marchInk" aria-hidden="true"></canvas>
  <header class="march-head">
    <button id="marchExit" aria-label="Main menu"><svg viewBox="0 0 24 24"><path d="M10 5l-7 7 7 7M3 12h17"/></svg></button>
    <div class="march-title"><small id="marchField"></small><strong id="marchName"></strong></div>
    <div id="marchRoute"></div>
    <div id="marchThreat" hidden></div>
    <div id="marchObjective" hidden></div>
    <div class="march-controls">
      <span id="marchBest"></span>
      <button id="marchNew" aria-haspopup="dialog">New game</button>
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
    <div id="marchUnlock" hidden></div>
    <div id="marchActions">
      <div id="marchHint"></div>
      <div class="march-command">
        <div class="march-count march-blue"><span></span><b id="marchBlue"></b></div>
        <button id="marchFight"></button>
        <div class="march-count march-red"><b id="marchRed"></b><span></span></div>
      </div>
      <button id="marchYield" hidden>Give up</button>
    </div>
    <div id="marchReport" hidden></div>
    <div id="marchSelect" hidden></div>
    <div id="marchCards" hidden></div>
    <button id="marchSkip" hidden>Skip <span>›</span></button>
  </div>
  <aside id="marchResult" hidden></aside>
  <dialog id="marchRestart" aria-labelledby="marchRestartTitle" aria-describedby="marchRestartInfo">
    <strong id="marchRestartTitle">Start a new game?</strong>
    <p id="marchRestartInfo"></p>
    <div>
      <button id="marchCancel" autofocus>Cancel</button>
      <button id="marchConfirm">New game</button>
    </div>
  </dialog>
  <div id="marchLive" aria-live="polite"></div>`;
const restart = $('marchRestart');
function requestRestart() {
  if (restart.open || !(planning() || live() || phase==='routed')) return;
  if (phase==='fight') pause();
  $('marchRestartInfo').textContent = 'This replaces your game at field '+s.field+(guide?'. You keep your Field Guide and best score.':'. You keep your best score.');
  restart.showModal();
}
$('marchNew').onclick = requestRestart;
// The main menu has it, and a phone needs the room.
if (FO.flags.home && !trial) $('marchNew').style.display='none';
if (trial) {
  $('marchNew').textContent='Retry';
  $('marchNew').title='Replay the original battle';
  $('marchNew').removeAttribute('aria-haspopup');
  $('marchNew').onclick=()=>location.reload();
}
$('marchCancel').onclick = () => restart.close();
$('marchConfirm').onclick = () => {
  restart.close();
  impact?.clear();
  fresh();
  root.focus({preventScroll:true});
};
const ink = $('marchInk'), pen = ink.getContext('2d'), tip = $('marchTip');
root.classList.toggle('march-roads',roads);
root.classList.toggle('march-commander',!!commander);
root.classList.toggle('march-strategy',!!strategy);
const simpleOffers=!!(guide||FO.flags.marchEncounters||FO.flags.marchObjectives);
root.classList.toggle('march-encounters',simpleOffers);
function useBanner() {
  if (phase==='ready' && s.field===1 && !s.locked && (!regroup || (closer?!s.tried:s.regroup))) {
    mode('banner'); fit();
  } else banners.use(phase);
}
banners?.init(root,useBanner);
FO.marchIntel?.init(root,scout);
const orderUI=FO.marchOrderUI;
orderUI?.init(root,()=>save(s));
const name = id => FO.units[id].name;
if(guide){
  root.classList.add('march-discovery');
  if(FO.marchTradeoffs)root.classList.add('march-tradeoffs');
  if(answers)root.classList.add('march-answers');
  const open=document.createElement('button');
  open.id='marchGuide';
  open.setAttribute('aria-label','Field Guide');
  open.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 6C8 3 5 4 2 5v14c3-1 6-1 10 1 4-2 7-2 10-1V5c-3-1-6-1-10 1v14"/></svg><span></span>'+(answers?'<i id="marchFresh" hidden></i>':'');
  open.onclick=()=>{
    const fresh=answers && $('marchFresh').hidden===false && unlocks()[0];
    FO.guide?.open(fresh?.id);
    if (fresh) { told=s.foundAt;$('marchFresh').hidden=true; }
  };
  open.onkeydown=e=>e.stopPropagation();
  $('marchNew').before(open);
}
// Fighters the last battle added to the Field Guide. told: the ones looked at.
let told;
const unlocks=()=>(Array.isArray(s.found)?s.found:[]).filter(a=>guide.has(a?.id));
// News about them comes while the company marches on, when there is nothing to
// choose. After that a count waits on the Field Guide button.
function unlockNews() {
  const row=$('marchUnlock'),gifts=unlocks().sort((a,b)=>!!b.feat-!!a.feat),done=guide.feats.filter(f=>gifts.some(a=>a.feat===f.id));
  const label=document.createElement('b');
  label.textContent=done.length>1?done.length+' feats':done.length?'Feat · '+done[0].name:'Unlocked';
  row.replaceChildren(label);
  for (const a of gifts.slice(0,3)) {
    const who=document.createElement('span');
    who.append(FO.tokenImg(FO.units[a.id],1),name(a.id));
    row.append(who);
  }
  if (gifts.length>3) row.append('+'+(gifts.length-3));
  row.hidden=!gifts.length;
}
// Discoveries wait for the next quiet moment. No notifications during a hit.
function discoveries(row,before=null){
  const gifts=unlocks();
  if(!gifts.length)return;
  const btn=document.createElement('button');
  btn.className='march-found';
  const gift=gifts.find(a=>a.feat)||gifts[0];
  const feat=guide.feats.find(f=>f.id===gift.feat);
  btn.title=(feat?feat.name+' · ':'')+gifts.map(o=>name(o.id)).join(', ')+' · Field Guide';
  const label=feat?'Feat · '+feat.name:(answers?'Unlocked · ':'New · ')+name(gift.id);
  btn.append(FO.tokenImg(FO.units[gift.id],1),label+(gifts.length>1?' +'+(gifts.length-1):''));
  btn.onclick=()=>FO.guide?.open(gift.id);
  btn.onkeydown=e=>e.stopPropagation();
  row.insertBefore(btn,before);
}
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
  if (FO.marchIntel && !answers) return FO.marchIntel.summary(land);
  return strategy.threats(land).slice(0,2).map(t=>t.label+' ×'+t.count).join('   ·   ');
}
// A field shows its own recruits. The boss shows every unspent stop
// through the end of the chapter, including a reopened Regroup draft.
function firstRecruitField() {
  return max(2,s.field+(s.draft?0:1));
}
function scoutRecruits(panel,n,boss) {
  const first=firstRecruitField();
  if (n<first || s.crew.length>=200) return;
  const table=document.createElement('table');
  table.id='marchRecruits';
  const caption=table.createCaption();
  caption.textContent='Recruits by field';
  const note=document.createElement('span');
  note.textContent='Select a recruit to see training';
  caption.append(note);
  // Inspecting a future recruit never changes the offer or buys a unit.
  // A new hire keeps its training slot for the following stop.
  const details=document.createElement('section');
  details.id='marchTraining';
  details.hidden=true;
  details.setAttribute('aria-live','polite');
  let current;
  function inspect(button,id,i) {
    current?.setAttribute('aria-expanded','false');
    details.replaceChildren();
    details.hidden=current===button;
    current=details.hidden?null:button;
    if (!current) return;
    current.setAttribute('aria-expanded','true');
    const heading=document.createElement('strong');
    heading.textContent=name(id)+' · Train from field '+(i+1)+(i%5?'':' (after the boss)');
    details.append(heading);
    for (const next of FO.treeChildren(id)) {
      const line=document.createElement('p'), label=document.createElement('b');
      label.textContent=name(next);
      const text=document.createElement('span');
      const skill=assists.skills[assists.style(next)];
      label.textContent+=skill?' · '+skill.label:'';
      text.append(label,'  ',rule(next));
      line.append(FO.tokenImg(FO.units[next],blue),text);
      details.append(line);
    }
    panel.scrollTop+=Math.max(0,details.getBoundingClientRect().bottom-panel.getBoundingClientRect().bottom+12);
  }
  for (let i=boss?first:n;i<=n;i++) {
    const row=table.insertRow();
    row.dataset.field=i;
    const label=document.createElement('th');
    label.scope='row';
    label.textContent=i;
    label.setAttribute('aria-label','Field '+i);
    row.append(label);
    for (const id of company.hires(s.seed,i)) {
      const cell=row.insertCell();
      cell.dataset.id=id;
      const button=document.createElement('button');
      button.type='button';
      button.setAttribute('aria-label',name(id)+' · Field '+i+' · Preview training');
      button.setAttribute('aria-expanded','false');
      button.setAttribute('aria-controls',details.id);
      button.append(FO.tokenImg(FO.units[id],blue),name(id));
      button.onkeydown=e=>{ if (e.key===' ') e.stopPropagation(); };
      button.onclick=()=>inspect(button,id,i);
      cell.append(button);
    }
  }
  panel.append(table,details);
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
  const whole=battlefield(n,s.seed,s.discovery), land=n===s.field?muster(whole):whole, counts=new Map();
  for (const p of land.foes) counts.set(p.id,(counts.get(p.id)||0)+1);
  const title=document.createElement('small');
  title.textContent=(land.boss?'Boss':'Field '+n)+' · '+land.name;
  panel.append(title);
  if (strategy) {
    const groups=document.createElement('b');
    groups.textContent=threatLine(land);
    panel.append(groups);
    const detail=FO.marchIntel?.detail(land);
    if (detail) {
      const note=document.createElement('small');
      note.textContent=detail;
      panel.append(note);
    }
  }
  for (const [id,num] of counts) {
    const token=document.createElement('div');
    token.title=name(id)+' — '+rule(id);
    token.append(FO.tokenImg(FO.units[id],red),name(id)+(num>1?' ×'+num:''));
    panel.append(token);
  }
  if (FO.flags.marchScout) {
    scoutRecruits(panel,n,land.boss);
    panel.scrollTop=0;
  }
}
// The marked group, and who in the company meets it.
function answerLine(row,land) {
  const t=answers.mark(land),p=phase==='ready' && s.crew[s.pick-1];
  const by=p && answers.answer(p.id,land)?p:answers.holder(s.crew,land,s.field);
  row.className='march-mark';
  row.style.setProperty('--mark',answers.calls[t.id].color);
  const who=document.createElement('b');
  who.textContent=t.label+' ×'+t.count;
  row.append(who);
  if (by) {
    const img=FO.tokenImg(FO.units[by.id],blue);
    img.alt=name(by.id);
    row.append(img,'✓ Countered');
  } else if (phase==='ready') {
    const bet=answers.pending(s,land);
    row.classList.add(bet?'dare':'open');
    row.append(bet?'★ '+(forecast?'For a medal':bet.risk):'Not countered');
  } else {
    // The mark has outgrown a veteran: say who to train.
    const old=answers.lapsed(s.crew,land,s.field);
    if (!old) return;
    const img=FO.tokenImg(FO.units[old.id],blue);
    img.alt=name(old.id);
    row.append(img,'Train again');
    row.title=name(old.id)+' needs another promotion to counter '+t.label+' from here on.';
  }
}
// How the company did against this field out of sight, once for the whole hand.
function forecastWord() {
  const level=forecast?.level(s);
  if (level===undefined) return '';
  const word=document.createElement('em');
  word.className='march-forecast risk-'+level;
  word.textContent=forecast.words[level];
  word.title='How your company did against this enemy in three practice fights, before it takes a card.';
  return word;
}
// How long an answer lasts, for a chip.
const lasts=n=>n===Infinity?'For good':n>=s.field?'Through field '+n:'This fight';
// What this card answers. Lit when it meets the marked group.
function answerBadge(o) {
  const a=answers.badge(s.crew,o,field,s.field);
  if (!a) return;
  const note=document.createElement('div'),call=document.createElement('b');
  note.className='march-answer'+(a.now?' now':'');
  note.style.setProperty('--mark',a.color);
  call.textContent='Counters';
  const what=document.createElement('span');
  what.textContent=a.now?a.target+' ×'+a.count:calls[a.id];
  note.append(call,what);
  const span=document.createElement('em'),gate=s.field+4-(s.field-1)%5;
  // A promotion that will meet the boss at the end of the road says so.
  const boss=!a.now && answers.mark(battlefield(gate,s.seed,s.discovery)).id===a.id;
  if (boss) note.classList.add('boss');
  if (boss) span.innerHTML='<i>For the </i>boss';
  else span.textContent=lasts(a.until);
  note.append(span);
  note.title=a.label+': '+a.rule.toLowerCase()+(a.until===Infinity?', every fight from now on.':a.until>=s.field?', through field '+a.until+'. Promote again to keep it longer.':', this fight only. Promote to keep it.');
  return note;
}
function medals(n) {
  const b=document.createElement('i');
  b.className='march-stars';
  b.textContent='★'.repeat(n);
  b.setAttribute('aria-label',n+(n===1?' medal':' medals'));
  return b;
}
// Another card than the answer: what winning without it earns, and how the
// company measures up to this enemy with the card in it.
function medalBadge(o) {
  const bet=answers.dare(s,pool,o,field);
  if (!bet) return;
  const note=document.createElement('div'),star=document.createElement('b');
  note.className='march-answer medal';
  star.textContent='★ Win: +'+bet.gain+'%';
  const gains='HP & '+(/healing/.test(numbers(o))?'healing':'damage');
  const what=document.createElement('span');
  what.textContent=gains;
  note.append(star,what);
  note.title='Win this fight and '+name(o.id)+' keeps +'+bet.gain+'% '+gains+'.';
  // The forecast is said once, on the scout line. Without it, each card has its odds.
  if (!forecast) {
    const odds=document.createElement('em');
    odds.textContent=bet.risk;
    note.classList.add('risk-'+bet.level);
    note.append(odds);
    note.title+=' '+bet.risk+': how your company compares with this enemy.';
  }
  return note;
}
const calls=answers && Object.fromEntries(Object.values(answers.calls).map(a=>[a.id,a.target]));
function route(n) {
  const first = n-(n-1)%5, road = $('marchRoute');
  road.setAttribute('aria-label','Field '+n+' · Boss at '+(first+4));
  road.title = 'Boss at field '+(first+4);
  road.replaceChildren();
  for (let i=first;i<=first+4;i++) {
    const canScout=roads && planning() && i>=n && ((!commander && !guide) || i===n || i===first+4);
    const mark = document.createElement(canScout?'button':'span');
    mark.className = (i<n?'passed':i===n?'now':'')+(i===first+4?' boss':'');
    mark.textContent = i<n?'✓':i;
    if (canScout) {
      const land=battlefield(i,s.seed,s.discovery);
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
  cards.className=starters.length===3?'march-three':'';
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
  if (guide || !roads || phase!=='choice') return;
  if (uid && !pool.some(o=>o.uid===uid)) return;
  if (!uid && strategy && !pool.some(o=>!o.uid)) return;
  selected=uid;
  offers=uid ? pool.filter(o=>o.uid===uid) : company.featured(s,field,pool);
  preview=hover=focus=null;
  for (const tab of $('marchSelect').querySelectorAll('button[data-uid]'))
    tab.setAttribute('aria-pressed',String(+tab.dataset.uid===uid));
  offerCards();
}
// Use the real promotion branches for this offer. A few upgrades (e.g.
// Badger) change from ranged to melee, even within a single tree.
function lineOf(p) {
  return assists.style(p.id)==='melee'?'Melee':'Ranged';
}
function partners(p) {
  return s.crew.filter(q=>q.steps && q.uid!==p.uid && lineOf(p)!==lineOf(q))
    .sort((a,b)=>b.steps-a.steps||a.uid-b.uid);
}
function followThrough(p,other) {
  const type=assists.style(lineOf(p)==='Melee'?other.id:p.id);
  const power=assists.force(type,p.steps,other.steps);
  const effect={pierce:'piercing damage',blast:'blast damage',chill:'damage + chill',drain:'life drain',heal:'healing'}[type];
  return power+' '+effect;
}
function assistText(p) {
  const special=cues?.preview(s.crew,p);
  if(special?.move)return special.link+(special.effect?'. '+special.effect:'');
  if(special?.team)return special.link+'. One enemy, three trained allies.';
  if(special)return special.link+(special.lost?'':'. One nearby ally follows.');
  const melee=lineOf(p)==='Melee', allies=partners(p);
  if (!allies.length) {
    if (melee) return 'Needs an upgraded ranged ally';
    return assists.skills[assists.style(p.id)].label+' · Needs upgraded melee';
  }
  if (melee) return 'Hits call one nearby ally every '+assists.recovery+'s. '+
    allies.slice(0,2).map(q=>name(q.id)+' · '+followThrough(p,q)).join(' / ');
  return 'After '+name(allies[0].id)+' hits, add '+followThrough(p,allies[0])+'. Ready every '+assists.recovery+'s.';
}
function assistPreview(p) {
  const note=document.createElement('div'), allies=partners(p);
  note.className='march-assist';
  const special=cues?.preview(s.crew,p);
  if(special){cues.note(note,special);return note;}
  if (!allies.length) {
    note.classList.add('waiting');
    note.textContent=assistText(p);
    return note;
  }
  const melee=lineOf(p)==='Melee';
  // Each reply is a possibility. Only one helper responds to a hit.
  for (const q of allies.slice(0,melee?2:1)) {
    const img=FO.tokenImg(FO.units[q.id],blue);
    img.alt=name(q.id);
    const word=melee ? (allies.length>1?'':name(q.id)+(simpleOffers?' adds ':' · ')) : name(q.id)+' hits → ';
    const group=document.createElement('span');
    const shared=min(p.steps,q.steps);
    group.append(img,word+followThrough(p,q));
    if (shared>1) {
      const badge=document.createElement('b');
      badge.textContent=shared+'×';
      group.append(badge);
    }
    if (note.childElementCount) note.append('or');
    note.append(group);
  }
  if (melee && allies.length>2) note.append('+'+(allies.length-2));
  return note;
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
  if (guide) {
    row.append('Choose one');
    if (!answers) discoveries(row);
  } else if (strategy) {
    const label=document.createElement('small');
    label.textContent=simpleOffers?'Choose one':'Pick 1';
    row.append(label);
    if (pool.some(o=>!o.uid)) tab(0,'Recruit');
  } else tab(0,'Offers');
  const owners=new Set(guide?[]:pool.filter(o=>o.uid).map(o=>o.uid));
  if (!owners.size && !simpleOffers) return;
  if (owners.size) {
    const caption=document.createElement('small');
    caption.textContent=strategy && (!simpleOffers || pool.some(o=>!o.uid))?'or upgrade':'Upgrade';
    row.append(caption);
  }
  for (const p of (strategy ? [...owners].map(uid=>s.crew[uid-1]) : s.crew)) {
    const eligible=owners.has(p.uid);
    const b=tab(p.uid,(eligible?'Upgrade ':'Final form · ')+name(p.id),FO.tokenImg(FO.units[p.id],blue));
    b.disabled=!eligible;
    if (strategy) {
      const paths=pool.filter(o=>o.uid===p.uid);
      const roles=assists ? [...new Set(paths.map(lineOf))] : [];
      const labels=assists ? [roles.join(' / '),paths.length===1?name(paths[0].id):paths.length+' paths'] :
        banners ? [paths.length===1?name(paths[0].id):paths.length+' paths']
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
  if (simpleOffers) {
    const more=document.createElement('button');
    more.className='march-details';
    more.textContent='Details';
    more.setAttribute('aria-controls','marchCards marchReport marchNext');
    more.setAttribute('aria-expanded',String(root.classList.contains('offer-details')));
    more.onkeydown=e=>{if(e.key===' ')e.stopPropagation();};
    more.onclick=()=>{
      const open=root.classList.toggle('offer-details');
      more.setAttribute('aria-expanded',String(open));
      followUp(open?preview:null);
    };
    row.append(more);
  }
}
function numbers(p) {
  const d=FO.units[p.id], info=company.stats(p);
  const a=company.attack(p), hit=round(info.power*(a.dmg||0));
  const heal=d.attack.type==='heal';
  const kind=FO.flags.marchTeamwork ? (heal?' healing':' damage')+' / '+round(a.cd*100)/100+'s'
    : heal?' heal':' hit';
  return info.hp+' HP'+(hit?'  ·  '+hit+kind:'');
}
// One of the two training places follows the latest pick. Preview that
// follow-up without drawing a new hand or looking beyond a chapter boss.
function followUp(card) {
  const panel=$('marchNext');
  panel.hidden=!strategy || !card || phase!=='choice' || !!scouting ||
    (simpleOffers && !root.classList.contains('offer-details'));
  if (panel.hidden) return;
  panel.replaceChildren();
  if (card.uid) {
    const current=s.crew[card.uid-1];
    const stats=document.createElement('div');
    stats.className='march-before';
    stats.textContent=name(current.id)+'  ·  '+numbers(current);
    panel.append(stats);
  }
  const move=FO.marchBuilds&&cues?.preview(s.crew,card);
  if(move?.effect){
    const tip=document.createElement('div');
    tip.textContent=move.effect;
    panel.append(tip);
  }
  const heading=document.createElement('small');
  heading.textContent=guide?'Training paths':'Next offer if you win';
  panel.append(heading);
  if (!field.boss && !commander && !guide) {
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
    if (assists) tactic.textContent=cues?.path(s.crew,card,id) || assists.skills[assists.style(id)]?.label || 'Melee';
    if(cues){
      const info=document.createElement('small');
      info.className='march-projection';
      const joined=s.crew[card.uid-1]?.joined??s.field;
      info.textContent=numbers({id,steps:(card.steps||0)+1,joined});
      const block=document.createElement('section');
      block.append(name(id),info);
      row.append(FO.tokenImg(FO.units[id],blue),block,tactic);
    }else row.append(FO.tokenImg(FO.units[id],blue),name(id),tactic);
    panel.append(row);
  }
}
// Keep the first read about this pick. Details still shows the full
// training values, the next forms and any unmet assist requirements.
const fieldRules={
  mummy:'Curse the killing enemy to take double damage and attack half as often',
  zombie:'Raise defeated enemies as zombies',
  harpy:'Drop a small enemy onto its allies',
  ghost:'Move through walls and dodge half of incoming shots',
  vampire:'Heal with every bite',
  cub:'Pounce on nearby enemies',
  monkey:'Move quickly and dodge attacks',
  lizard:'Shed your tail to survive the first lethal hit',
  necromancer:'Raise nearby dead as skeletons',
  banshee:'Frighten living enemies into retreat',
  dryad:'Root nearby fighters and heal in vegetation',
  alchemist:'Throw slippery oil that allies can ignite',
  skunk:'Poison both sides with flammable gas',
  pike_halberd:'Knock down charging foes',
  netter:'Hold a small enemy in place with a net',
  mummy_accursed:'Briefly curse melee attackers',
  mummy_embalmed:'Take half damage from shots and resist ignition',
  slime_ooze:'Swallow small foes to grow larger',
  slime_acid:'Corrode armour, stone and shields',
  zombie_ghoul:'Move faster and raise kills as ghouls',
  zombie_bloat:'Release gas on death',
  ninja_smoke:'Vanish when hurt. Dodge blows and shots in smoke.',
  ninja_poison:'Poison enemies with each strike',
  harpy_snatcher:'Lift larger enemies and drop them from higher up',
  harpy_gale:'Blow away shots, clouds and light foes',
  ghost_possessor:'Turn a small enemy against its allies briefly',
  ghost_wraith:'Chill foes and deal double damage to chilled targets',
  vamp_wing:'Fly over the front line to attack the rear',
  vamp_drinker:'Cause bleeding and deal double damage to bleeding foes',
  axeman:'Hit nearby enemies together. Double vs knocked-down foes.',
  cub_lioness:'+25% per nearby Lioness. Double vs knocked-down foes.',
  cub_tiger:'Deal double damage to badly hurt enemies',
  monkey_chimp:'Leap at enemies and knock them down',
  monkey_baboon:'+25% per nearby Baboon. Double vs bleeding foes.',
  lizard_caiman:'Ambush from water and evade most shots there',
  lizard_frill:'Frighten nearby living foes',
  snow_blizzard:'Chill nearby fighters and cover the ground in snow',
  snow_slush:'Soak enemies and freeze them with the next snowball',
  witch_frog:'Turn twice as many enemies into frogs',
  witch_piper:'Lure small foes away from the fight',
  medic_herbal:'Speed up healed allies and protect them from fear',
  necro_lord:'Raise skeletons from nearby deaths on both sides',
  necro_souls:'Nearby deaths heal you and your undead',
  bansh_shrieker:'Frighten giants and reach more distant enemies',
  dryad_briar:'Root enemies more often and draw blood with seeds',
  dryad_blossom:'Continuously heal nearby allies',
  alch_firebrand:'Throw burning flasks that ignite on impact',
  alch_acid:'Poison enemies and melt armour, stone and shields',
  skunk_stinker:'Drive nearby living enemies away in panic',
  skunk_badger:'Fight up close without fear. Bite faster as health falls.',
  mino_bull:'Charge across open ground for a 2.5× opening hit',
  mino_keeper:'Raise walls to hit 50% harder and take 40% less damage',
  mino_gorer:'Throw enemies onto their allies',
  mino_axe:'Cleave the front line. Double vs knocked-down foes.',
  // Longer in the Field Guide. Two lines on a phone card.
  monkey_mandrill:'Panic nearby living foes. Double vs the frightened.',
  cub_sabre:'Pin foes and make them bleed. Pierce armour of the held for 50% more.',
  skunk_honey:'Survive the first lethal hit. Double damage with no friend near.',
  imp:'Burn whoever it bites. The fire jumps to foes beside them.',
  bomber_tunnel:'Dig under walls and lines, then come up bomb first',
  grenadier_shrapnel:'Bombs make the living bleed. Triple vs flyers.',
  golem_lodestone:'Draw in arrows and bolts. Yank nearby foes in metal.',
  gargoyle:'Ignored until a foe comes close. The first blow is double.',
  garg_vigil:'Asleep, shield nearby friends from fire, poison and hexes',
  dragon:'Fly over walls and lines, and leave the ground burning',
  drg_blizzard:'Bring a blizzard that chills foes and blinds shooters',
  drg_storm:'Soak foes below. Lightning hits the wet for 50% more.',
  drg_thunder:'Strike the biggest foe with a bolt and knock down those beside it',
  drg_gilder:'Turn three foes to gold. They can’t move, and pay double.'
};
function offerGain(o,prior) {
  const current={...o,joined:prior?.joined??s.field,medals:prior?.medals};
  const stats=company.stats(current), attack=company.attack(current);
  const signed=n=>n>0?'+'+n:String(n);
  const parts=[];
  const old=prior && company.stats(prior);
  const hp=stats.hp-(old?.hp||0);
  if (hp) parts.push((prior?signed(hp):hp)+' HP');
  const before=prior && company.attack(prior);
  const hit=round(stats.power*(attack.dmg||0));
  // A changed attack type is a replacement, not a numerical increase.
  if (hit) {
    const comparable=before?.type===attack.type && before?.dmg && before.cd===attack.cd;
    const amount=comparable ? hit-round(old.power*before.dmg) : hit;
    const pace=prior && !comparable && attack.cd ? ' / '+round(attack.cd*100)/100+'s' : '';
    if (amount) parts.push((comparable?signed(amount):amount)+(attack.type==='heal'?' healing':' damage')+pace);
  }
  return parts.join('   ·   ');
}
// All cards show the final stats of the offered form.
function showTrade(btn,gain,card,prior){
  const mode=FO.marchTradeoffs?.stance(card);
  if(!mode){
    gain.textContent=numbers({...card,joined:prior?.joined??s.field,medals:prior?.medals});
    return;
  }
  const p={...card,joined:prior.joined,medals:prior.medals};
  const {hp,power}=company.stats(p),a=company.attack(p);
  const amount=round(power*(a.dmg||0));
  const guard=mode==='guard',type=a.type==='heal'?'healing':'damage';
  const heading=document.createElement('b');
  heading.className='march-specialty';
  heading.textContent=guard?'Defense':'Offense';
  btn.dataset.trade=mode;
  btn.querySelector('small').append(' · ',heading);
  const life=document.createElement('b'),hit=document.createElement('b');
  life.textContent=hp+' HP';
  hit.textContent=amount+' '+type;
  gain.replaceChildren(life);
  if(amount)gain.append(' · ',hit,' / '+round(a.cd*100)/100+'s');
}
// The card's one line: the counter or the medal, then the partner who joins in.
// The rest waits behind Details, where every note has a row of its own.
function keyLine(o,bet,mark,team) {
  const row=document.createElement('div');
  row.className='march-key';
  const later=mark && !mark.classList.contains('now'), boss=later && mark.classList.contains('boss');
  const special=team && cues?.preview(s.crew,o);
  const joined=team && !special?.pending && !team.classList.contains('waiting') || special?.lost;
  // A counter for later fields, or a partner still to train, only fills an empty line.
  if (later && (bet || joined) && !boss) mark.classList.add('march-more');
  if (team && !joined && (bet || mark)) team.classList.add('march-more');
  if (joined && !special?.team) {
    const long=document.createElement('span'),short=document.createElement('span');
    const pics=[...team.children].filter(e=>e.tagName==='IMG');
    long.className='march-long';
    short.className='march-short';
    long.append(...[...team.childNodes].filter(e=>!pics.includes(e)));
    short.textContent=special?.lost||special?.move?special.link.split(/ with | · /)[0]:special?'Follow-up':'Assist';
    team.append(long,short);
  }
  row.append(...[bet,mark,team].filter(Boolean));
  const notes=row.querySelectorAll(':scope>:not(.march-more)').length;
  row.classList.toggle('full',notes>1);
  row.classList.toggle('three',notes>2);
  return row;
}
function offerCards() {
  followUp(null);
  const report=$('marchReport');
  if (assists && !report.hidden) {
    // Use the existing report line only while a promotion is selected.
    // Bring the battle recap back when returning to the recruits.
    report.textContent=report.dataset.recap;
    if (selected) {
      const both=offers.find(p=>p.steps>1 && partners(p).length);
      if (both && !offers.some(p=>cues?.preview(s.crew,p))) {
        const q=partners(both)[0];
        const level=both.steps;
        if (q.steps>=level && offers.every(p=>lineOf(p)===lineOf(both)))
          report.textContent=level+'× assist power with '+name(q.id)+' after this upgrade';
        else if (FO.treeChildren(q.id).length)
          report.textContent=level===3 && q.steps===2 ? 'Upgrade both allies three times to triple assist power' :
            'Upgrade both allies twice to double assist power';
      }
    }
  }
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
    btn.querySelector('small').textContent = prior?'Upgrade '+name(prior.id):assists&&!guide?'Recruit · '+lineOf(o):'Recruit';
    btn.querySelector('strong').textContent = d.name;
    btn.querySelector('.march-copy span').textContent = (simpleOffers && fieldRules[o.id]) || rule(o.id);
    if (simpleOffers) {
      const gain=document.createElement('span');
      gain.className='march-gain';
      gain.textContent=offerGain(o,prior);
      if(FO.marchTradeoffs)showTrade(btn,gain,o,prior);
      btn.querySelector('.march-copy').append(gain);
    }
    if (FO.flags.marchPicks) {
      const line = document.createElement('span'), next=FO.treeChildren(o.id);
      line.className='march-future';
      const later=!prior && cues?.prospect(s.crew,o,next);
      if(later)line.textContent=numbers({...o,joined:s.field})+'  ›  '+later;
      else if (roads) line.textContent=numbers({...o,joined:prior?.joined??s.field,medals:prior?.medals})+
        (next.length===1?'  ›  '+name(next[0]):next.length?'  ·  '+next.length+' paths':'  ·  Final');
      else if (!prior) line.textContent='+1 ally  ·  '+d.hp+' HP';
      else if (next.length===1) line.textContent='Leads to '+name(next[0]);
      else line.textContent=next.length?next.length+' paths':'Final form';
      btn.querySelector('.march-copy').append(line);
    }
    btn.title = (roads&&prior?numbers(prior)+' → '+numbers({...o,joined:prior.joined,medals:prior.medals})+'\n':'')+rule(d.id);
    let team;
    if (assists && prior) {
      team=assistPreview(o);
      btn.append(team);
      btn.title+='\n'+assistText(o);
    }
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
    const bet=answers && medalBadge(o);
    if (bet) {
      btn.title+='\n'+bet.title;
    }
    if (prior?.medals) btn.querySelector('strong').append(' ',medals(prior.medals));
    const mark=answers && answerBadge(o);
    if (mark) {
      btn.title+='\n'+mark.title;
    }
    if (answers) {
      const from=document.createElement('em');
      from.className='march-from';
      from.textContent=prior?'from '+name(prior.id):'Recruit';
      btn.querySelector('strong').after(from);
      btn.append(keyLine(o,bet,mark,team));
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
  // Shared assists describe the whole choice. Keep different links (and
  // warnings about losing one) next to their individual promotions.
  if (simpleOffers && selected && offers.length>1 && assists) {
    const notes=[...cards.querySelectorAll('.march-assist')];
    const first=notes[0];
    if (notes.length===offers.length && !first.classList.contains('waiting') && notes.every(n=>n.isEqualNode(first))) {
      notes.slice(1).forEach(n=>n.remove());
      first.prepend(offers.length===2?'Either upgrade  ·':'All upgrades  ·');
      cards.append(first);
    }
  }
}
function routed() {
  regroup.present($('marchResult'),s,field,(action)=>{
    if (phase!=='routed' || !s.rout || !s.regroup) return;
    if (action==='finish') {
      outcome={cleared:s.field-1,draw:s.rout.draw,loss:s.rout};
      s.crew.forEach((p,i)=>{p.kills+=s.rout.kills[i];});
      save(null);
      mode('defeat');
      return;
    }
    regroup.spend(s,action==='repick');
    save(s);
    deploy();
    root.focus({preventScroll:true});
    FO.audio.play('raise');
  });
}
function result() {
  const box = $('marchResult');
  const ranked = [...s.crew].sort((a,b)=>b.kills-a.kills || b.returns-a.returns);
  const first = ranked[0];
  box.innerHTML = `<div class="march-summary">
    <small>FIELD ${s.field} &nbsp; / &nbsp; ${field.name}</small>
    <h2>${outcome.draw?'Stalemate':outcome.retired?'Retired':outcome.objective||'Defeat'}</h2>
    <div class="march-numbers"><div><b>${outcome.cleared}</b>Cleared</div><div><b>${ranked.reduce((n,p)=>n+p.kills,0)}</b>KOs</div><div><b>${best}</b>Best</div></div>
    <div class="march-veteran"><div><small>MOST KOs</small><strong></strong><span>${historyLine(first)}</span></div></div>
    <div id="marchLast" hidden></div>
    <button id="marchAgain">Play again</button>
    <button id="marchBack">${FO.home?'Main menu':'Sandbox'}</button></div>`;
  box.querySelector('strong').textContent = name(first.id);
  box.querySelector('.march-veteran').prepend(FO.tokenImg(FO.units[first.id],blue));
  if (impact && s.pick && s.report && !outcome.retired) {
    $('marchLast').textContent=name(s.crew[s.pick-1].id)+' · '+s.report;
    $('marchLast').hidden=false;
  }
  if (outcome.loss) regroup.final($('marchLast'),outcome.loss);
  $('marchAgain').onclick = ()=>fresh(); $('marchBack').onclick = exit;
  if (guide) discoveries($('marchLast').parentNode,$('marchAgain'));
  if (roads && !guide) {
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
    if (phase==='ready') { company.equip(s,w.units); FO.encounters?.preview(s,w.units); }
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
  const hint=ready ? (u?'Choose a blue fighter  ·  Drag to arrange':s.field===1?'Blue is yours  ·  Drag to arrange':'Drag to arrange')
    : fallen?'Leader down  ·  Company fighting on'
    : !u?'':touch?'Tap to move  ·  Tap a foe to attack':'WASD to move  ·  Click a foe to attack';
  const prompt=ready?(touch?'Tap':'Click')+' to lead  ·  Drag to arrange'
    : !u?'Automatic combat':touch?'Tap to move or attack':'WASD to move  ·  Click to attack  ·  P to pause';
  $('marchHint').textContent=banners && !fallen ? prompt : hint;
  if (commander) {
    if (FO.flags.marchRally && ready && u && !touch) $('marchHint').textContent='Drag to arrange  ·  P to start paused';
    $('marchLeadKey').textContent=u?'Auto · L':'L';
    if (u && !fallen && live()) {
      $('marchHint').textContent=phase==='paused'
        ? touch?'Tap to move or attack':'Right-click to move  ·  Click a foe to attack'
        : touch?'Tap to move or attack  ·  Pause to plan':'Click to move or attack  ·  WASD  ·  P to plan';
      if (FO.flags.marchRally) {
        $('marchHint').textContent=phase==='paused'
          ? touch?'Tap ground  ·  Tap banner to queue':'Right-click to hold  ·  Space to queue'
          : touch?'Tap ground to hold  ·  Call when Steady':'Right-click to hold  ·  Space when Steady  ·  P to plan';
      }
    }
  }
  $('marchHint').dataset.prompt=$('marchHint').textContent;
  leaderStats();
  retryHint();
}
function retryHint() {
  if (!regroup || !s?.retryPlan || phase!=='ready') return;
  const hint=$('marchHint');
  hint.textContent=s.retryPlan!==regroup.plan(s) ? hint.dataset.prompt :
    s.leader?'Same plan · Try new orders or timing':'Same plan · Change orders or formation';
}
// Keep the boss preview until deployment. Once fighting, give the
// centre of the header to this field's single objective.
function objectiveHud() {
  const p=FO.objectives.active,node=$('marchObjective');
  const playing=!!(p || FO.objectives.missed) && live();
  const planning=p && (phase==='ready'||phase==='choice');
  if (node.hidden===playing) node.hidden=!playing;
  if(root.classList.contains('has-objective')!==playing)root.classList.toggle('has-objective',playing);
  if(!p){
    if(playing && node.dataset.state!=='missed'){
      node.dataset.state='missed';
      node.textContent=$('marchLive').textContent='Defeat the remaining enemies';
    }
    return;
  }
  const {kind,goal,count,limit}=p;
  if (planning) {
    const label={breakthrough:'Get '+goal+' allies across',stand:'Hold '+goal+'s · 2+ allies, match or beat red',
      ambush:phase==='choice'?'Keep half alive':'Keep '+goal+' of '+p.allies.length+' alive',
      siege:goal===1?'Destroy the catapult':'Destroy all '+goal+' catapults'}[kind];
    const row=$('marchIntel').firstElementChild;
    if(row){
      row.textContent=label+' · '+limit+'s';
      if(FO.flags.marchBonus){
        const alt=document.createElement('span');
        alt.className='march-alternative';
        alt.textContent='or defeat all enemies';
        row.append(alt);
      }
      $('marchLive').textContent+=' · '+label+' within '+limit+' seconds'+(FO.flags.marchBonus?' or defeat all enemies':'');
    }
  }
  const left=Math.max(0,Math.ceil(limit-w.time-1e-7));
  const ring=p.holding?'Holding':p.inside.length<2?'Need 2':'Outnumbered';
  const progress=kind==='stand'?ring+' '+Math.floor(count+1e-7)+'/'+goal+'s':
    kind==='breakthrough'?'Across '+count+'/'+goal:
    kind==='ambush'?(w.time<1e-7?p.allies.length:count)+' alive · Need '+goal:'Destroyed '+count+'/'+goal;
  const value=p.done?p.reason:progress+' · '+left+'s';
  if(node.textContent!==value)node.textContent=value;
  const flag=p.done|| (left<=5?'soon':kind==='stand' && p.holding?'holding':'open');
  if(node.dataset.state!==flag){
    node.dataset.state=flag;
    if(playing)$('marchLive').textContent=value;
  }
}
function encounterHud() {
  const p=FO.encounters?.active,ready=phase==='ready',node=$('marchThreat');
  const visible=!!p && live() && (!p.resolved || w.time-p.ended<2.8);
  if (node.hidden===visible) node.hidden=!visible;
  if (root.classList.contains('march-threat')!==visible) root.classList.toggle('march-threat',visible);
  if (!p || !(ready || visible)) return;
  const name=p.target.def.name,kind={flank:'Flank',rush:'Rush',volley:'Volley'}[p.kind];
  const seconds=Math.max(1,Math.ceil(p.at-w.time-1e-7));
  if (ready) {
    const summary=$('marchIntel').firstElementChild;
    if (summary) {
      const text=kind+' → '+name+'  ·  '+p.at+'s';
      if (summary.textContent!==text) summary.textContent=text;
    }
    return;
  }
  const state=p.resolved || (p.guarded?'safe':seconds<=4?'open':'soon');
  const text=state==='held'?kind+' blocked  ·  Counterattack':
    state==='broken'?(p.fell?name+' fell':kind+' disrupted'):
    state==='hit'?kind+' hit  ·  Enemy surge':
    (p.guarded?name+' covered':kind+' → '+name)+'  ·  '+seconds+'s';
  if (node.textContent!==text) node.textContent=text;
  if (node.dataset.state!==state) {
    node.dataset.state=state;
    $('marchLive').textContent=text;
  }
  const u=lead.actor;
  if (!u?.alive || !u.banner || p.resolved || p.guarded || FO.banners.remaining(u)>0) return;
  const touch=matchMedia('(pointer: coarse)').matches,post=lead.destination;
  const order=post?.escort,close=FO.encounters.inReach(u),paused=phase==='paused';
  const cue=order && post.signal?'Cover queued  ·  '+(paused?'Resume when ready':'Following '+name):
    paused && !order?(touch?'Tap':'Click')+' the mark to plan cover':
    !close && !order?(touch?'Tap':'Click')+' the marked ally to escort':
    paused && order?(touch?'Tap banner':'Space')+' to queue cover':
    seconds>4?(order?'Escorting':'In reach')+'  ·  Raise banner at 4s':
    !close?'Closing in  ·  Raise banner by impact':
    (touch?'Tap banner':'Space')+(paused?' to queue cover':' to cover '+name);
  const hint=$('marchHint');
  if (hint.textContent!==cue) hint.textContent=cue;
}
function leaderStats() {
  const u=lead?.actor;
  if (!u) return;
  const info=$('marchLeadInfo');
  const stats=phase==='ready'?u.maxHp+' HP':(u.alive?Math.ceil(u.hp)+' HP':'Fallen')+' · '+round(u.real||0)+' damage';
  if (info.textContent!==stats) info.textContent=stats;
  const hint=$('marchHint'), target=lead.target;
  const label=target?.alive && u.alive ? 'Target  ·  '+target.def.name+'  ·  '+Math.ceil(target.hp)+' HP' : hint.dataset.prompt;
  const raid=FO.encounters?.active;
  if (raid && live() && !raid.resolved && !raid.guarded && u.alive && u.banner &&
      !FO.banners.remaining(u)) return; // The encounter owns the hint until the call.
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
      if (answers && s.field>1 && (phase==='choice'||phase==='ready')) {answerLine(row,land);row.append(forecastWord());}
      else row.textContent=threatLine(land);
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
  if (leaving && outcome.objective) $('marchVictory').textContent=outcome.objective;
  if (banners && leaving && s.field===6 && !outcome.medal) $('marchVictory').textContent+='  ·  Veteran '+FO.banners.get(s.banner).name;
  if (leaving && outcome.medal) $('marchVictory').textContent+='  ·  ★ '+name(s.crew[outcome.medal-1].id);
  if (leaving && outcome.restored) $('marchVictory').textContent+=outcome.medal?'  ·  ↻'+Number(s.regroup):closer?'  ·  Regroups refilled':'  ·  Regroup restored';
  $('marchVictory').hidden = !leaving;
  $('marchUnlock').hidden = true;
  $('marchBest').textContent = 'Best  '+best;
  $('marchBest').hidden = !best;
  $('marchNew').hidden = (!trial && leaving) || phase==='defeat' || phase==='routed';
  $('marchActions').hidden = !(phase==='ready' || live());
  $('marchCards').hidden = phase!=='choice' && phase!=='company';
  $('marchSelect').hidden = !roads || $('marchCards').hidden;
  $('marchSkip').hidden = phase!=='won' && phase!=='passage';
  $('marchFit').hidden = phase==='won' || phase==='passage' || phase==='defeat';
  $('marchSpeed').hidden = !live();
  $('marchYield').hidden = phase!=='paused';
  $('marchYield').textContent = 'Give up';
  $('marchHint').textContent = phase==='ready' ? 'Drag to arrange' : '';
  banners?.draft(s,phase,choose,redraw);
  leaderHud();
  const report=$('marchReport');
  report.hidden=!(phase==='choice' && impact && s.report && s.pick);
  if (!report.hidden) report.textContent='Last field   ·   '+name(s.crew[s.pick-1].id)+'   ·   '+s.report;
  if (assists && phase==='choice' && s.field<=5) {
    const trained=s.crew.filter(p=>p.steps);
    if (!trained.length || (!partners(trained[0]).length && !trained.some(p=>cues?.pairs(trained,p).length))) {
      report.hidden=false;
      if(cues)report.textContent=trained.length?'Train a partner to unlock a follow-up':'Train allies to unlock assists';
      else report.textContent=!trained.length?'Upgrade a melee and a ranged ally to unlock assists' :
        lineOf(trained[0])==='Melee'?'Upgrade a ranged ally to follow up on '+name(trained[0].id)+'’s hits' :
        'Upgrade a melee ally to call in '+name(trained[0].id)+'’s help';
    }
  }
  $('marchFight').textContent = phase==='ready' ? (field.boss?'Fight boss':'Fight') : phase==='paused' ? 'Resume' : 'Pause';
  if (banners && s.field===6 && phase==='choice') {
    const d=FO.banners.get(s.banner);
    report.textContent='Veteran '+d.name+'  ·  '+d.veteran;
    report.hidden=false;
  }
  $('marchFight').title = $('marchFight').textContent+(banners && live()?' (P)':' (Space)');
  $('marchResult').hidden = phase!=='defeat' && phase!=='routed';
  $('marchExit').title = (FO.home?'Main menu':'Return to sandbox')+(phase==='defeat'?'':canSave?' · Progress saved':' · Saved for this tab');
  tip.hidden=true;
  if (phase==='company') companyCards();
  if (phase==='choice') {
    if (simpleOffers) report.classList.toggle('march-veteran-report',s.field===6);
    if (assists) report.dataset.recap=report.textContent;
    if (roads) promotionBar();
    offerCards();
  }
  if (phase==='defeat') result();
  if (phase==='routed') {
    routed();
    if (guide) discoveries($('marchRegroup').parentNode,$('marchRegroup'));
  }
  if (guide) {
    const btn=$('marchGuide');
    btn.hidden=live() || leaving || phase==='routed' || phase==='defeat';
    btn.querySelector('span').textContent=guide.roster().length;
    btn.title='Field Guide · '+guide.roster().length+' fighters'+(guide.persistent?'':' · Saved for this tab');
    if (answers) {
      const gifts=told===s.foundAt?[]:unlocks();
      $('marchFresh').textContent='+'+gifts.length;
      $('marchFresh').hidden=!gifts.length;
      if (gifts.length) btn.title+=' · Unlocked '+gifts.map(a=>name(a.id)).join(', ');
    }
    if (phase==='choice' && s.field!==6) report.hidden=true;
  }
  // The two fields where marks get tougher say so, once.
  const tougher=answers && phase==='choice' && {[answers.tune.second]:'Two promotions',[answers.tune.third]:'A final form'}[s.field];
  if (tougher) {
    report.textContent='Tougher enemies  ·  '+tougher+' to counter them';
    report.hidden=false;
  }
  if (answers) report.classList.toggle('march-veteran-report',phase==='choice' && (s.field===6 || !!tougher));
  if (trial && (phase==='routed' || phase==='defeat')) {
    const retry=phase==='routed'?$('marchRegroup'):$('marchAgain');
    retry.textContent='Retry practice';
    retry.onclick=()=>location.reload();
    if (phase==='routed') {
      $('mg-again').textContent='Same company · Same battle';
      $('mg-change').hidden=true;
    } else if ($('marchRetry')) $('marchRetry').hidden=true;
  }
  $('marchLive').textContent = 'Field '+n+' · '+land.name+' · '+({company:'Choose your company',won:'Victory',choice:'Choose one reward',passage:'Marching onward'}[phase]||phase);
  syncAudio(); counts();
  FO.marchIntel?.update(s,phase,land);
  const boss=FO.flags.marchScout && $('marchBoss');
  if (boss && +boss.dataset.field>=firstRecruitField() && s.crew.length<200) {
    boss.classList.add('march-hiring');
    boss.title+=' · Scout upcoming recruits';
    boss.setAttribute('aria-label',boss.title);
  }
  FO.marchRegroup?.update(s,phase,land);
  orderUI?.update(s,phase);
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
      tip.querySelector('small').textContent=FO.marchIntel?.threat(u.def) || strategy.tactics[role].target;
    }
    if (u.tag && u.team===blue && phase!=='company') {
      const member=s.crew.find(p=>p.uid===u.tag);
      if (member) {
        if (roads) {
          tip.querySelector('small').textContent=u.maxHp+' HP';
          tip.querySelector('span').textContent=rule(member.id);
          if (FO.flags.marchTeamwork && planning()) {
            const speed=document.createElement('div');
            speed.textContent=numbers(member);
            tip.querySelector('small').textContent='Ally';
            tip.append(speed);
            if (assists && member.steps) {
              const note=document.createElement('div');
              note.textContent=assistText(member);
              tip.append(note);
            }
          }
        }
        const last=answers && member.steps && answers.until(member);
        if (last>=s.field) {
          const cover=document.createElement('div'),a=answers.calls[answers.kind(member.id)];
          cover.textContent='Counters '+a.target+' · '+lasts(last);
          cover.style.color=a.color;
          // High up: the bar over the cards can hide the foot of a long tip.
          tip.querySelector('span').after(cover);
        }
        const career=document.createElement('div');
        career.textContent=(member.medals?'★'.repeat(member.medals)+' +'+round(member.medals*answers.tune.medal*100)+'% · ':'')+'Since field '+(member.joined||1)+' · '+historyLine(member);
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
  const goal=FO.objectives?.active;
  if (goal && ['choice','ready','fight','paused'].includes(stage)) {
    if(goal.kind==='stand') {
      const pad=goal.r+38;
      x0=min(x0,goal.x-pad); x1=max(x1,goal.x+pad);
      y0=min(y0,goal.y-pad); y1=max(y1,goal.y+pad);
    }
    if(goal.kind==='breakthrough') x1=max(x1,goal.line+65);
  }
  if (!units.length) return {...v.cam};
  const z = min(v.vw*.91/max(490,x1-x0),height/max(330,y1-y0),2.55);
  return {z,x:(x0+x1)/2-v.vw*.5/z,y:(y0+y1)/2-center/z};
}
function fit() {
  manual=false;
  const units=phase==='routed' ? w.units.concat(s.rout.graves||[]) : w.units;
  Object.assign(v.cam,camera(units,phase));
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
  if (FO.objectives?.active && phase==='fight') {
    const a=FO.objectives.active;
    if(a.kind==='stand'||a.kind==='breakthrough') {
      x=max(x,(a.kind==='stand'?a.x+a.r+30:a.line+45)-v.vw/z);
      if(a.kind==='stand')y=max(a.y+a.r+40-(v.vh-90)/z,min(y,a.y-a.r-40-75/z));
    }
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
    const step = dt*speed*(FO.bannerMoment?.pace(dt,speed) ?? 1);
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
    // A slow machine gets a moment longer to finish its first trial.
    if (elapsed>=.68 && (elapsed>1.8 || !forecast?.waiting())) advance();
  } else if (phase==='routed' && elapsed<3) {
    FO.updateFx(dt);
  } else if (planning()) w.time += dt;
  pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,ink.width,ink.height);
  if (phase==='passage') {
    w.time=elapsed;
    if (elapsed < passage.duration) {
      if (elapsed>=.94 && !$('marchVictory').hidden) {
        $('marchVictory').hidden=true;
        if (answers) unlockNews();
      }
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
  if (FO.encounters && (live() || phase==='ready')) encounterHud();
  if (FO.objectives && live()) objectiveHud();
  // The banner's push of the camera is only for the picture.
  const cam=v.cam;
  if (phase==='fight' && FO.bannerMoment) v.cam=FO.bannerMoment.lens(cam);
  FO.render(v); FO.glfx?.frame(v);
  highlight();
  v.cam=cam;
}
function highlight() {
  const cam=v.cam,px=cam.z*v.dpr;
  pen.setTransform(px,0,0,px,-cam.x*px,-cam.y*px);
  if (phase==='routed') {regroup.mark(pen,s,elapsed);return;}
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
  if (answers && s.field>1 && (phase==='choice'||phase==='ready')) {
    // Ring the marked group, so the scout line has faces.
    const t=answers.mark(field);
    pen.save();
    pen.lineWidth=2/cam.z;
    pen.strokeStyle=answers.calls[t.id].color;
    for (const u of w.units) if (u.team===red && strategy.role(u.def)===t.id) {
      pen.beginPath();pen.ellipse(u.x,u.y+u.def.r*.83,u.def.r+6,u.def.r*.57+3,0,0,Math.PI*2);pen.stroke();
    }
    pen.restore();
  }
  const actor=strategy && (!banners || answers) && (preview || (phase==='ready' && s.pick && liveMember(s.pick)));
  if (actor && (!answers || s.field>1 && answers.answer(actor.def?.id || actor.id,field))) {
    const order=(answers?answers.calls[answers.kind(actor.def?.id || actor.id)]:strategy.counter(actor.def?.id || actor.id));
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
  if (answers && (planning() || phase==='won')) {
    pen.save();
    pen.fillStyle='#ffd76b';pen.strokeStyle='#26221c';pen.lineWidth=3/cam.z;
    pen.font='700 '+round(10/cam.z)+'px system-ui';pen.textAlign='center';
    for (const p of s.crew) if (p.medals) {
      const u=liveMember(p.uid);
      if (!u?.alive) continue;
      const y=u.y+u.def.r*1.35+10/cam.z,text='★'.repeat(p.medals);
      pen.strokeText(text,u.x,y);pen.fillText(text,u.x,y);
    }
    pen.restore();
  }
  // Only show possible partners while the player is inspecting a fighter.
  // The ring breaks into dashes for someone who would need to move closer.
  const u = marked || subject;
  if (assists && (phase==='choice'||phase==='ready') && !orderUI?.active) {
    const card=preview || (u?.tag && s.crew[u.tag-1]);
    if (card?.steps) {
      pen.save();
      const build=FO.marchBuilds&&cues?.preview(s.crew,card);
      const links=build?.move?[build]:cues?.pairs(s.crew,card);
      const trio=cues?.chain(s.crew,card);
      const choices=trio?trio.team.filter(q=>q.uid!==card.uid):
        links?.length?[...new Set(links.map(o=>o.ally).filter(Boolean))]:partners(card);
      for (const ally of choices) {
        const a=liveMember(ally.uid);
        if (!a) continue;
        const pivot=trio?.team[1]||card;
        const from=ally.uid===pivot.uid?card:pivot;
        const near=hypot(a.x-from.x,a.y-from.y)<=assists.range;
        pen.setLineDash(near?[]:[4/cam.z,4/cam.z]);
        pen.strokeStyle='#94f6cf';
        pen.beginPath();
        pen.ellipse(a.x,a.y+a.def.r*.83,a.def.r+6,a.def.r*.59+2,0,0,2*Math.PI);
        pen.stroke();
      }
      pen.restore();
    }
  }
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
  if (commander && phase==='paused') banners?.drawPlan(pen,cam.z);
  if(live() || phase==='won'){cues?.draw(pen,cam.z,reduced.matches);FO.buildCues?.draw(pen,cam.z,reduced.matches);}
  FO.objectiveFx?.draw(pen,cam.z,reduced.matches,FO.objectives?.active,phase);
  if (phase==='ready' || live()) FO.encounterFx?.draw(pen,cam.z,reduced.matches,FO.encounters?.active,phase);
  lead?.draw(pen,v,reduced.matches);
  orderUI?.draw(pen,v,phase,subject);
  inspect(orderUI?.active || (lead?.actor?.alive && (phase==='fight' || commander && live())) ? null : subject);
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
  FO.encounters?.preview(s,w.units);
  return true;
}
function issue(unit,e) {
  if (!live() || !lead?.command(unit,worldPoint(point(e)))) return false;
  focus=hover=null;
  if (commander && phase==='paused') {
    leaderStats();
    banners.update();
  }
  return true;
}
// A precise ground order, even inside a crowd. Keep native context menus
// everywhere else, including when control has returned to the company.
if (commander) root.addEventListener('contextmenu',e=>{
  if (e.button===2 && (e.target===root || e.target===ink) && issue(null,e)) e.preventDefault();
});
root.addEventListener('pointerdown',e=>{
  if (scouting && !e.target.closest('#marchRoute,#marchScout')) scout(null);
  if (e.target!==root && e.target!==ink || e.button!==0 || pointer || !(planning()||live())) return;
  const p=point(e),guard=live() && lead?.actor?.alive && FO.encounters?.active;
  // Keep the marked ally clickable even with an enemy overlapping it.
  const spot=worldPoint(p),t=guard?.target;
  const escort=t && !guard.resolved && !guard.guarded &&
    (FO.encounterFx?.onMark(p,v.cam,t) ||
      hypot(spot.x-t.x,spot.y-t.y+t.def.r*.36)<max(t.def.r*1.6,18/v.cam.z));
  const u=escort?t:(live() && lead?.actor?.alive && nearest(p,true)) || nearest(p);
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
    if (orderUI?.active) orderUI.refresh();
  } else if (!pointer.drag && e.type==='pointerup') {
    if (phase==='ready' && orderUI?.active) {
      orderUI.assign(pointer.unit);
      focus=hover=null;
    } else if (issue(pointer.unit,e)) {
      // Leader commands take priority over inspecting a fighter.
    } else if (!guide && roads && phase==='choice' && pointer.unit?.tag && pool.some(o=>o.uid===pointer.unit.tag)) {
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
  if (phase==='ready' && orderUI?.pending) return;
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
  if ($('marchYield').textContent!=='Confirm: give up') {
    $('marchYield').textContent='Confirm: give up';
    return;
  }
  outcome={cleared:s.field-1,retired:true};
  guide?.quit(s);
  impact?.clear();
  save(null);mode('defeat');
};
window.addEventListener('keydown',e=>{
  if (!editor || restart.open || $('fieldGuide')?.open || e.metaKey || e.ctrlKey || e.altKey) return;
  if (phase==='routed' && e.key!=='Escape') return;
  const k=e.key.toLowerCase();
  if (e.repeat) { if (k===' ') e.preventDefault(); return; }
  if (phase==='ready' && orderUI?.key(k)) { /* deployment orders */ }
  else if (phase==='banner' && banners.key(k)) { /* preview or raise */ }
  else if (k===' ' && banners && (phase==='fight' || commander && phase==='paused')) useBanner();
  else if (k==='p' && FO.flags.marchRally && phase==='ready') {
    // Keep all normal deployment checks and allow an opening order
    // without racing the first simulation frame.
    primary();
    if (phase==='fight') pause();
  }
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
if (trial) saved=structuredClone(trial);
else if (!missingStandards) load();
FO.march = {enter,begin,summary,exit,frame,get active(){return !!editor;},get state(){return s;},get phase(){return phase;}};
})(window.FO);
