/* =====================================================================
   BANNERFOLK · interface
   Palette, toolbars, painting, camera, scoreboard.
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world, T = FO.TILE;
const biomes = FO.fine?.biomes;
let W = FO.W, H = FO.H;            // the field can change size (world.resize)
FO.on('field', () => { W = FO.W; H = FO.H; });
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

const ui = FO.ui = {
  tab: 'people',
  sel: { kind: 'unit', id: FO.fine ? 'knight' : 'peasant' },   // unit | terrain | power
  team: 0, brush: 36, erase: false, eraseWhat: 'all', recolor: false, keep: false, speed: 1,
  drawing: null,          // the points of a route being drawn
};
const canvas = $('stage');
const view = FO.view = { canvas, ctx: canvas.getContext('2d'), dpr: 1, vw: 0, vh: 0, cam: { x: 0, y: 0, z: 1 }, hover: null, cursor: null, hoverUnit: null };

/* ---------- small helpers ---------- */
let toastTimer = 0;
FO.toast = function (msg, ms) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms || 2400);
};
function tokenImg(def, team) {
  const spr = FO.portrait(def, team);
  if (!spr._url) spr._url = spr.toDataURL();
  const img = new Image(); img.alt = ''; img.src = spr._url; img.draggable = false;
  return img;
}
FO.tokenImg = tokenImg;
const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const selDef = () => ui.sel.kind === 'unit' ? FO.units[ui.sel.id] : ui.sel.kind === 'terrain' ? FO.terrainById[ui.sel.id] : ui.sel.kind === 'prop' ? FO.props[ui.sel.id] : ui.sel.kind === 'nature' ? FO.natures[ui.sel.id] : FO.powers.find(p => p.id === ui.sel.id);
function natureGlyph(n) {
  const g = el('span', 'glyph line');
  g.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${n.icon}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return g;
}
function iconImage(cv) {
  const i = new Image(); i.alt = ''; i.draggable = false;
  i.src = cv._url || (cv._url = cv.toDataURL());
  return i;
}
function powerImg(def) {
  const cv = FO.fine?.power(def);
  return cv ? iconImage(cv) : el('span', 'glyph', def.icon);
}
function propImg(def) {
  const cv = FO.fine?.prop(def); if (cv) return iconImage(cv);
  const i = new Image(); i.alt = ''; i.draggable = false; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(def.art); return i; }

/* =====================================================================
   TOYBOX
   ===================================================================== */
// The fighter strip scrolls sideways: arrows and faded edges show when there is more, and a mouse wheel scrolls it.
function syncStrip() {
  const c = $('cards'), s = c.parentNode;
  s.classList.toggle('more-l', c.scrollLeft > 4); s.classList.toggle('more-r', c.scrollLeft < c.scrollWidth - c.clientWidth - 4);
}
// A drawer: some fighters come in kinds (the Archer and the Fire Archer; the Wizard and the wizards of each element). The strip shows one
// card for the lot. Its corner opens the drawer; picking a kind puts that kind on the card (remembered while the page is open).
const variantsOf = id => FO.unitList.filter(u => u.variantOf === id && !u.hidden);
// The sandbox holds the fighters you have met. Forms are met in any order,
// so a family's card shows its base, or a form you have until you meet it.
const guide = FO.flags.discovery && FO.discovery;
const limited = () => guide && !guide.full() && !FO.playing;
const available = id => !guide || FO.playing || guide.visible(id);
const drawerPick = {};                                  // base id -> the kind now showing on its card
const kindsOf = base => [base, ...variantsOf(base.id)].filter(u => available(u.id));      // the ones you can place
const shown = base => { const have = kindsOf(base); return have.find(u => u.id === drawerPick[base.id]) || have[0] || base; };
function unitsIn(cat) { return FO.unitList.filter(u => u.category === cat && !u.hidden && !(u.variantOf && FO.units[u.variantOf]) && kindsOf(u).length); }
let drawerOpen = null;                                  // the base id whose drawer is open
function closeDrawer() {
  if (!drawerOpen) return;
  document.querySelector('.drawer')?.remove();
  document.querySelector('#cards .standardCard[aria-expanded=true]')?.setAttribute('aria-expanded', 'false');
  drawerOpen = null;
}
function showDrawer(box, card) {
  if (!box.isConnected) document.body.append(box);
  const r = card.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
  box.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px';
  box.style.top = Math.max(6, r.top - h - 8) + 'px';
}
function openDrawer(base, card) {
  closeDrawer(); drawerOpen = base.id;
  if (base.bannerId) return bannerDrawer(base, card);
  const box = el('div', 'drawer'); box.setAttribute('role', 'menu'); box.setAttribute('aria-label', `Kinds of ${shown(base).name}`);
  const kindCard = u => {
    if (!available(u.id)) return shadowCard(u);
    const b = el('button', 'unitcard'); b.setAttribute('role', 'menuitemradio'); b.setAttribute('aria-checked', String(shown(base) === u)); b.title = u.rule || u.desc;
    if (FO.fine) b.dataset.preview = u.id;
    b.append(tokenImg(u, ui.team), el('span', 'nm', u.name), el('span', 'ct', String(u.cost)));
    const ue = unitElement(u); if (ue) b.append(elPip(ue));
    b.addEventListener('click', () => { drawerPick[base.id] = u.id; closeDrawer(); renderCards(); select('unit', u.id); });
    return b;
  };
  // One you have not met keeps its place as a shadow. A tap asks the Field Guide how to meet it.
  const shadowCard = u => {
    const b = el('button', 'unitcard unmet'); b.setAttribute('role', 'menuitem'); b.setAttribute('aria-label', 'Fighter not met yet'); b.title = 'Not met yet';
    b.append(tokenImg(u, ui.team), el('span', 'nm', '?'));
    b.addEventListener('click', () => { closeDrawer(); FO.guide?.open(u.id); });
    return b;
  };
  const tr = FO.trees && FO.trees[base.id];
  if (tr) {      // a tree: the base, then each branch's two steps in a row (js/trees.js)
    box.classList.add('tree');
    const grid = el('div', 'tgrid'), b0 = kindCard(base); b0.classList.add('troot'); b0.style.gridRow = `1 / span ${tr.branches.length}`; grid.append(b0);
    const long = Math.max(...tr.branches.map(k => tr[k].length)); if (long > 2) grid.classList.add('long');
    for (const k of tr.branches) {
      const fs = tr[k].map(id => FO.units[id]).filter(Boolean); if (!fs.length) continue;
      for (let i = 0; i < long; i++) grid.append(...(fs[i] ? [el('span', 'tarr', '›'), kindCard(fs[i])] : [el('span'), el('span')]));
    }
    box.append(grid);
    const inTree = new Set([base.id, ...tr.branches.flatMap(k => tr[k])]), rest = variantsOf(base.id).filter(u => !inTree.has(u.id));
    if (rest.length) { const o = el('div', 'tother'); o.append(el('span', 'tlab', 'Other kinds')); const r = el('div', 'trow'); for (const u of rest) r.append(kindCard(u)); o.append(r); box.append(o); }
  } else for (const u of [base, ...variantsOf(base.id)]) box.append(kindCard(u));
  showDrawer(box, card);
}
window.addEventListener('pointerdown', e => { if (!e.target.closest('.drawer, .drawbtn, .standardCard')) closeDrawer(); }, true);
window.addEventListener('resize', () => {
  if (!drawerOpen) return;
  const box = document.querySelector('.drawer'), card = $('cards').querySelector('[data-base="'+drawerOpen+'"]');
  if (box && card) showDrawer(box,card); else closeDrawer();
});

// One roster slot, one click to inspect all seven standards. A drag still
// paints the last choice. On touch the player can read before confirming.
function standardCard(base) {
  const u = shown(base), flag = FO.banners.get(u.bannerId);
  const name = drawerPick[base.id] === u.id ? u.name : 'Standard Bearer';
  const b = card('unit', u.id, tokenImg(u, ui.team), name, String(u.cost), () => {
    if (drawerOpen === base.id) closeDrawer();
    else openDrawer(base, b);
  });
  b.classList.add('standardCard');
  b.dataset.base = base.id;
  b.title = 'Choose a banner';
  b.setAttribute('aria-label', 'Standard Bearer, ' + flag.name + ', choose a banner');
  b.setAttribute('aria-haspopup','menu');
  b.setAttribute('aria-expanded','false');
  b.setAttribute('aria-keyshortcuts','ArrowDown');
  b.append(el('span','drawbtn','+' + (kindsOf(base).length - 1)));
  b.addEventListener('keydown', e => {
    if (e.key === ' ') e.stopPropagation();
    if (e.key === 'ArrowDown') { e.preventDefault(); openDrawer(base,b); }
  });
  return b;
}
function bannerNotes(flag) {
  const notes = el('dl','standardNotes');
  notes.style.setProperty('--flag',flag.color);
  notes.append(el('dt',null,'Passive'),el('dd',null,flag.passive),
    el('dt',null,'Auto · ' + flag.cooldown + 's'),el('dd',null,flag.active));
  return notes;
}
function bannerDrawer(base, trigger) {
  closePops();
  const box = el('div','drawer standardPicker'), head = el('div','standardHead');
  const row = el('div','standardRow'), details = el('div','standardDetails');
  const touch = matchMedia('(pointer:coarse)').matches;
  const apply = touch && el('button','standardUse');
  const choices = kindsOf(base), current = shown(base);
  let preview;
  trigger.setAttribute('aria-expanded','true');
  row.setAttribute('role','menu');
  row.setAttribute('aria-label','Standard Bearer');
  const close = el('button','standardClose','×');
  close.setAttribute('aria-label','Close banners');
  close.onclick = () => { closeDrawer(); trigger.focus({preventScroll:true}); };
  head.append(el('b',null,'Standard Bearer'),close);
  function inspect(u) {
    if (preview === u) return;
    preview = u;
    const flag = FO.banners.get(u.bannerId);
    for (const b of row.children) b.classList.toggle('inspected',b.dataset.banner === u.bannerId);
    details.replaceChildren(bannerNotes(flag));
    if (touch) apply.textContent = 'Use ' + flag.name;
  }
  function equip(u, keyboard) {
    drawerPick[base.id] = u.id;
    closeDrawer();
    select('unit', u.id);
    if (find.value) clearSearch(); else renderCards();
    if (keyboard) $('cards').querySelector('.standardCard')?.focus({preventScroll:true});
  }
  for (const u of choices) {
    const flag = FO.banners.get(u.bannerId), b = el('button','standardChoice');
    b.dataset.banner = flag.id;
    b.setAttribute('role','menuitemradio');
    b.setAttribute('aria-checked',String(u === current));
    b.setAttribute('aria-label',flag.name + ', ' + flag.cost + ' points. ' + u.desc);
    b.style.setProperty('--flag',flag.color);
    b.innerHTML = FO.bannerArt?.icon(flag.id,44,true) || '';
    b.append(el('b',null,flag.name),el('small',null,String(flag.cost)));
    b.onpointerenter = b.onfocus = () => inspect(u);
    b.onclick = e => touch && e.detail ? inspect(u) : equip(u,!e.detail);
    row.append(b);
  }
  if (touch) apply.onclick = () => equip(preview,false);
  else row.onpointerleave = () => inspect(choices.find((u,i) => row.children[i].matches(':focus-visible')) || current);
  box.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Escape') return close.onclick();
    const step = {ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];
    if (!step) return;
    e.preventDefault();
    // Reopening under a stationary pointer can change the hover preview.
    // Arrow navigation always continues from the keyboard focus.
    const focus=Array.from(row.children).indexOf(document.activeElement);
    const index=focus<0 ? choices.indexOf(preview) : focus;
    row.children[(index+step+choices.length)%choices.length].focus();
  };
  box.append(head,row,details);
  if (touch) box.append(apply);
  inspect(current);
  showDrawer(box,trigger);
  if (trigger.matches(':focus-visible')) row.children[choices.indexOf(current)].focus();
}

function renderTabs() {
  const box = $('tabs'); box.innerHTML = '';
  if (FO.playing) {                                    // a level has two short lists: your fighters, and the orders you can give them
    for (const [id, name] of FO.playing.def.run ? [['platoons', 'Platoons'], ['orders', 'Orders']] : [['fighters', 'Fighters'], ['orders', 'Orders']]) {
      const b = el('button', null, name);
      b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String((ui.lvTab || 'fighters') === id));
      b.addEventListener('click', () => { ui.lvTab = id; renderTabs(); renderCards(); $('cards').scrollLeft = 0; FO.audio.play('click'); });
      box.append(b);
    }
    return;
  }
  let into = box, group = null;
  const tabs = FO.categories.filter(c => c.group !== 'fighters' || unitsIn(c.id).length);
  for (const c of tabs) {
    if ((c.group || null) !== group) { group = c.group || null; into = box; if (group) { into = el('span', 'tabgroup'); into.setAttribute('role', 'presentation'); box.append(into); } }
    const b = el('button', null, c.name);
    b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(ui.tab === c.id));
    b.addEventListener('click', () => { $('findUnit').value = ''; ui.tab = c.id; renderTabs(); renderCards(); $('cards').scrollLeft = 0; FO.audio.play('click'); });
    into.append(b);
  }
  const on = box.querySelector('[aria-selected="true"]');
  if (on && box.scrollWidth > box.clientWidth) box.scrollLeft = Math.max(0, on.offsetLeft - box.offsetLeft - (box.clientWidth - on.offsetWidth) / 2);
}

function card(kind, id, visual, name, sub, choose) {
  const b = el('button', 'unitcard');
  b.dataset.kind = kind; b.dataset.id = id;
  if (FO.fine && kind === 'unit') b.dataset.preview = id;
  b.setAttribute('aria-pressed', String(ui.sel.kind === kind && ui.sel.id === id));
  b.append(visual, el('span', 'nm', name));
  if (sub != null) b.append(el('span', 'ct', sub));
  b.addEventListener('click', () => { if (performance.now() - dragEndT > 250) choose ? choose() : select(kind, id); });
  b.addEventListener('pointerdown', e => { if (e.button === 0) cardDrag = { kind, id, visual, x0: e.clientX, y0: e.clientY, pid: e.pointerId, touch: e.pointerType !== 'mouse', ghost: null }; });
  return b;
}
// Only one hovered or keyboard-focused fighter plays. Leave the original
// image in the layout so dragging and selecting still use its portrait.
if (FO.fine) {
  const demo = document.createElement('canvas'), g = demo.getContext('2d');
  demo.width = 144; demo.height = 92; demo.className = 'castPreview';
  demo.setAttribute('aria-hidden', 'true');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let owner, frame;
  function stop() {
    cancelAnimationFrame(frame);
    owner?.classList.remove('showPose'); owner = null; demo.remove();
  }
  function start(e) {
    const b = e.target.closest?.('.unitcard[data-preview]');
    if (!b || b === owner || e.pointerType === 'touch' || still.matches || world.mode !== 'edit') return;
    if (e.type === 'pointerover' && b.contains(e.relatedTarget)) return;
    const d = FO.units[b.dataset.preview];
    if (!d || !FO.fine.has(d)) return;
    stop(); owner = b;
    const p = FO.fine.previewBounds(d), scale = p.scale;
    const since = performance.now();
    let last = -1;
    function paint(now) {
      if (!b.isConnected || still.matches || world.mode !== 'edit' || !b.matches(':hover,:focus-visible')) return stop();
      const age = (now-since)/1000, tick = Math.floor(age*24);
      if (tick !== last) {
        last = tick;
        const f = FO.fine.previewPose(d, age);
        g.clearRect(0,0,144,92); g.imageSmoothingEnabled = false;
        g.drawImage(f.cv,0,0,f.w,f.h,Math.round(72+(f.left-p.x)*scale),Math.round(46+(f.top-p.y)*scale),
          Math.round(f.w*scale),Math.round(f.h*scale));
        if (!demo.isConnected) { b.classList.add('showPose'); b.prepend(demo); }
      }
      frame = requestAnimationFrame(paint);
    }
    frame = requestAnimationFrame(paint);
  }
  document.addEventListener('pointerover', start);
  document.addEventListener('focusin', start);
  document.addEventListener('pointerdown', stop);
}
// Drag a card out of the strip and drop it on the field: the same as picking it and clicking there. A mouse drag
// starts in any direction; a finger has to pull upward, because sideways scrolls the strip.
let cardDrag = null, dragEndT = 0;
const overField = e => document.elementFromPoint(e.clientX, e.clientY) === canvas;
const fieldPoint = e => { const r = canvas.getBoundingClientRect(); return toWorld(e.clientX - r.left, e.clientY - r.top); };
function endCardDrag(e, drop) {
  const d = cardDrag; cardDrag = null;
  if (!d || !d.ghost) return;
  d.ghost.remove(); document.body.classList.remove('dragging');
  dragEndT = performance.now();
  view.hover = null;
  if (drop && overField(e)) { beginStroke(fieldPoint(e)); endStroke(); }
}
window.addEventListener('pointermove', e => {
  const d = cardDrag; if (!d || e.pointerId !== d.pid) return;
  if (!d.ghost) {
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (d.touch ? !(dy < -14 && -dy > Math.abs(dx)) : Math.hypot(dx, dy) < 8) return;
    select(d.kind, d.id); closePops(); closeDrawer();
    d.ghost = el('div', 'unitcard dragghost'); d.ghost.append(d.visual.cloneNode(true));
    document.body.append(d.ghost); document.body.classList.add('dragging');
  }
  d.ghost.style.left = e.clientX + 'px'; d.ghost.style.top = e.clientY + 'px';
  const on = overField(e);
  d.ghost.classList.toggle('over', on);
  view.hover = on ? fieldPoint(e) : null;
});
window.addEventListener('pointerup', e => { if (cardDrag && e.pointerId === cardDrag.pid) endCardDrag(e, true); });
window.addEventListener('pointercancel', e => { if (cardDrag && e.pointerId === cardDrag.pid) endCardDrag(e, false); });

const LEVEL_NATURES = ['marching', 'territorial', 'ambusher', 'aggressive'];
// Search all visible forms. Picking one also pins it to its family card.
const find = $('findUnit');
function clearSearch() {
  find.value = ''; renderTabs(); renderCards(); find.blur();
}
find.addEventListener('input', () => { closeDrawer(); renderCards(); $('cards').scrollLeft = 0; });
find.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); clearSearch(); }
  if (e.key === 'Enter') {
    const first = $('cards').querySelector('[data-id]');
    if (first?.classList.contains('standardCard')) {
      e.preventDefault(); openDrawer(FO.units.bearer, first);
      document.querySelector('.standardRow [aria-checked=true]')?.focus();
      return;
    }
    if (first && find.value.trim()) { select('unit', first.dataset.id); clearSearch(); }
  }
});
function renderCards() {
  const box = $('cards'); box.innerHTML = '';
  requestAnimationFrame(syncStrip);
  syncCtx();
  const query = FO.fine && !FO.playing && find.value.trim().toLowerCase();
  if (query) {
    const bearer = FO.units.bearer;
    const family = bearer?.bannerId && kindsOf(bearer).length > 1 && query.length >= 3 &&
      ('standard bearer'.startsWith(query) || 'banners'.startsWith(query) || query === 'bearer');
    if (family) box.append(standardCard(bearer));
    const matches = FO.unitList.filter(u => !u.hidden && available(u.id) && !(family && u.bannerId) &&
      (u.name.toLowerCase().includes(query) || u.bannerId && (u.bannerId + ' banner').includes(query)));
    matches.sort((a, b) => a.name.toLowerCase().indexOf(query) - b.name.toLowerCase().indexOf(query));
    for (const u of matches) {
      const c = card('unit', u.id, tokenImg(u, ui.team), u.name, String(u.cost));
      c.title = u.rule || u.desc;
      c.addEventListener('click', () => { if (ui.sel.id === u.id) clearSearch(); });
      box.append(c);
    }
    if (!box.children.length) box.append(el('span', 'noFighters', limited() ? 'No discovered fighters match' : 'No fighters found'));
    return;
  }
  if (FO.playing && FO.playing.def.run && ui.lvTab !== 'orders') {       // a run: your platoons, each placed whole
    const st = FO.run.state, all = el('button', 'unitcard setup lineup'); all.append(el('span', 'glyph', '≡'), el('span', 'nm', 'Line up'), el('span', 'ct', 'place the rest')); all.title = 'Put everyone who is not on the field yet in a plain order of battle';
    all.addEventListener('click', () => { if (world.mode !== 'edit') return; pushUndo(); if (!FO.run.lineUp()) { undo.pop(); undoTrim(); FO.toast('Everyone is already on the field'); } lastLevelBar = ''; renderCards(); syncUI(); FO.audio.play('place'); });
    box.append(all);
    (st ? st.platoons : []).forEach((p, i) => {
      const ty = FO.run.TYPES[p.t], u = FO.units[FO.run.unitOf(p)], on = FO.run.placed(i), b = el('button', 'unitcard setup platoon' + (p.n < 1 ? ' broke' : '')); b.title = u.desc;
      b.setAttribute('aria-pressed', String(ui.sel.kind === 'platoon' && ui.sel.id === i));
      b.append(tokenImg(u, FO.lv.ME), el('span', 'nm', FO.run.nameOf(p)), el('span', 'ct ' + (on ? 'win' : ''), on ? `✓ ${p.n} placed` : `${p.n} to place`));
      b.addEventListener('click', () => { ui.sel = { kind: 'platoon', id: i }; if (ui.erase) setErase(false); renderCards(); FO.audio.play('click'); });
      box.append(b);
    });
  } else if (FO.playing && ui.lvTab === 'orders') {
    for (const id of FO.playing.def.natures || LEVEL_NATURES) { const n = FO.natures[id]; if (n) { const c = card('nature', n.id, natureGlyph(n), n.name); c.title = n.desc; box.append(c); } }
  } else if (FO.playing) {
    const left = FO.lv.left();
    for (const id of FO.playing.def.roster) {
      const u = FO.units[id], pr = !u && FO.props[id]; if (!u && !pr) continue;
      const c = u ? card('unit', u.id, tokenImg(u, FO.lv.ME), u.name, String(u.cost)) : card('prop', pr.id, propImg(pr), pr.name, String(pr.cost || 0));
      const ue = u && unitElement(u); if (ue) c.append(elPip(ue));
      const d = u || pr;
      c.title = d.desc; c.classList.toggle('broke', (d.cost || 0) > left || FO.lv.usedUp(d));
      box.append(c);
    }
  } else if (ui.tab === 'terrain') {
    const list = FO.terrain.filter(t => t && !t.hidden && !t.after);
    for (const t of FO.terrain) if (t && !t.hidden && t.after) list.splice(list.findIndex(o => o.id === t.after) + 1, 0, t);     // (a later kind shown beside its family)
    for (const t of list) box.append(card('terrain', t.id, terrainSwatch(t), t.name));
    for (const p of FO.propList) box.append(card('prop', p.id, propImg(p), p.name));
  } else if (ui.tab === 'nature') {
    for (const n of FO.natureList) box.append(card('nature', n.id, natureGlyph(n), n.name));
  } else if (ui.tab === 'powers') {
    for (const p of FO.powers) box.append(card('power', p.id, powerImg(p), p.name));
  } else {
    for (const base of unitsIn(ui.tab)) {
      const u = shown(base), kinds = kindsOf(base).filter(k => k !== u);
      if (base.bannerId && kinds.length) { box.append(standardCard(base)); continue; }
      const c = card('unit', u.id, tokenImg(u, ui.team), u.name, String(u.cost));
      const ue = unitElement(u); if (ue) c.append(elPip(ue));
      c.title = u.rule || u.desc; c.dataset.base = base.id;
      if (!FO.fine) for (const k of kinds) FO.portrait(k, ui.team);    // (start their pictures loading now, so the drawer opens with them drawn)
      if (kinds.length) {                               // the corner that opens the drawer
        if (FO.fine) {
          c.setAttribute('aria-haspopup', 'menu');
          c.setAttribute('aria-keyshortcuts', 'ArrowDown');
          c.addEventListener('keydown', e => {
            if (e.key !== 'ArrowDown') return;
            e.preventDefault(); openDrawer(base, c);
            document.querySelector('.drawer [aria-checked=true]')?.focus();
          });
        }
        const d = el('span', 'drawbtn', '+' + kinds.length); d.setAttribute('role', 'button'); d.setAttribute('aria-label', `${kinds.length} more kinds of ${u.name}`); d.title = `More kinds of ${u.name}`;
        d.addEventListener('pointerdown', e => e.stopPropagation());
        d.addEventListener('click', e => { e.stopPropagation(); if (document.querySelector('.drawer')) closeDrawer(); else openDrawer(base, c); });
        c.append(d);
      }
      box.append(c);
    }
    if (limited()) {
      // Everyone else is a page away.
      const more = el('button','unitcard findMore');
      more.append(el('i',null,'?'),el('span','nm','Find more'));
      more.title = 'Field Guide';
      more.addEventListener('click',() => { if (performance.now() - dragEndT > 250) FO.guide?.open(); });
      box.append(more);
    }
  }
}

function bar(label, frac, text) {
  const track = el('span', 'track'); const i = el('i'); i.style.width = Math.round(FO.clamp(frac, 0.03, 1) * 100) + '%'; track.append(i);
  return [el('span', null, label), track, el('span', 'v', text)];
}
function renderInfo() {
  const box = $('info'); box.innerHTML = '';
  const d = selDef(), sb = $('selBtn'); sb.innerHTML = '';
  if (!d) return;
  sb.append(el('span', 'nm', d.name));
  if (ui.sel.kind === 'unit') sb.append(el('span', 'ct', String(d.cost)));
  sb.append(el('i', 'i', 'i'));
  const head = el('div', 'head'), titles = el('div');
  if (ui.sel.kind === 'unit') head.append(tokenImg(d, ui.team));
  else if (ui.sel.kind === 'terrain') head.append(terrainSwatch(d));
  else if (ui.sel.kind === 'prop') head.append(propImg(d));
  else if (ui.sel.kind === 'nature') head.append(natureGlyph(d));
  else head.append(powerImg(d));
  titles.append(el('h2', null, d.name));
  if (ui.sel.kind === 'unit') titles.append(el('span', 'cost', `${d.cost} points`));
  head.append(titles); box.append(head);
  if (d.bannerId) {
    const flag = FO.banners.get(d.bannerId), bars = el('div','bars');
    bars.append(...bar('Health', Math.log(d.hp)/Math.log(3000), String(d.hp)),
      ...bar('Speed', d.speed/125, String(d.speed)),
      ...bar('Radius', flag.radius/560, String(flag.radius)));
    box.append(bannerNotes(flag),bars);
    return;
  }
  if (!(ui.sel.kind === 'unit' && d.tree && d.tree.tier > 0)) box.append(el('p', null, ui.sel.kind === 'power' ? d.desc + ' Click the battlefield during a fight.' : d.desc));      // (a tree step: its rules are listed below instead)
  if (ui.sel.kind === 'nature' && !d.route) box.append(el('p', 'note', 'Paint it over fighters. A few have a mind of their own and ignore it.'));
  if (ui.sel.kind !== 'unit') return;

  const sd = d.opens ? FO.units[d.opens] : d;            // a box shows what might be inside it
  if (sd !== d) box.append(el('p', 'note', `Half the time, out comes ${sd.name.toLowerCase()}:`));
  const a = sd.attack, heals = a.type === 'heal', boom = sd.traits.find(t => t.id === 'volatile');
  const dps = (boom ? boom.p.dmg : a.dmg) / (boom ? 1 : a.cd) * (a.type === 'breath' ? 2 : 1);
  const bars = el('div', 'bars');
  bars.append(...bar('Health', Math.log(sd.hp) / Math.log(3000), String(sd.hp)));
  bars.append(...bar(heals ? 'Healing' : 'Damage', Math.log(1 + dps) / Math.log(240), boom ? `${Math.round(dps)} blast` : `${dps < 10 ? dps.toFixed(1) : Math.round(dps)}/s`));
  bars.append(...bar('Speed', sd.speed / 125, String(Math.round(sd.speed))));
  bars.append(...bar('Reach', a.range ? a.range / 560 : 0.03, a.range ? String(a.range) : 'Melee'));
  box.append(bars);

  if (d.tree && FO.treePath) {      // a tree form: each step's rule, and what it puts on the field and what it uses
    const path = FO.treePath(d).filter(x => x.tree && x.tree.tier > 0 && available(x.id));
    if (path.length) { const pl = el('ol', 'tpath'); for (const x of path) { const li = el('li'); li.append(el('b', null, x.name), el('span', null, ' ' + x.rule)); pl.append(li); } box.append(pl); }
    const kws = el('div', 'kws'), w = new Set(), r = new Set(), wk = new Set(), sp = new Set();
    for (const x of FO.treePath(d)) if (x.kw) { x.kw.writes.forEach(k => w.add(k)); x.kw.reads.forEach(k => r.add(k)); (x.kw.weak || []).forEach(k => wk.add(k)); (x.kw.stops || []).forEach(k => sp.add(k)); }
    const kwRow = (label, set, cls) => { if (!set.size) return; const row = el('div', 'kwrow'); row.append(el('span', 'lb', label)); for (const k of set) row.append(el('span', 'kw ' + cls, k)); kws.append(row); };
    kwRow('Makes', w, 'w'); kwRow('Uses', r, 'r'); kwRow('Weak to', wk, 'x'); kwRow('Stops', sp, 's');
    if (kws.children.length) box.append(kws);
  }
  const chips = el('div', 'chips');
  const add = (label, tip) => { const c = el('span', 'chip', label); if (tip) c.title = tip; chips.append(c); };
  if (d.flying) add('Flies', 'Ignores walls and terrain');
  if (d.armor) add('Armour ' + d.armor, `Every hit does ${d.armor} less`);
  if (a.type === 'lob') add('Lobs over walls'); if (a.type === 'zap') add('Chain lightning');
  if (a.splash && a.type === 'melee') add('Hits a crowd'); if (a.knock >= 200) add('Knockback');
  if (a.inflict) add((FO.statuses[a.inflict[0]] || {}).name ? 'Inflicts ' + FO.statuses[a.inflict[0]].name.toLowerCase() : a.inflict[0]);
  for (const t of d.traits) { const impl = FO.traits[t.id]; if (impl && impl.label) add(impl.label, impl.desc ? impl.desc(t.p) : ''); }
  if (chips.children.length) box.append(chips);

  // the elements: what its attack is, what it is made of, and so what hurts it more or less
  const deals = a.el || (a.type === 'zap' ? 'shock' : boom ? 'fire' : null), weak = [], shrugs = [], none = [];
  for (const e in FO.elements) { const m = FO.elMult(e, { def: sd }); if (m === 0) none.push(e); else if (m > 1) weak.push(e); else if (m < 1) shrugs.push(e); }
  for (const s of ['burn', 'poison']) { const e = s === 'burn' ? 'fire' : 'poison'; if (sd.immune.indexOf(s) >= 0 && none.indexOf(e) < 0 && sd.element !== e) shrugs.indexOf(e) < 0 && shrugs.push(e); }
  if (deals || sd.element || weak.length || shrugs.length || none.length) {
    const rows = el('div', 'elems');
    const row = (label, list) => { if (!list.length) return; const r = el('div', 'erow'); r.append(el('span', 'lb', label)); for (const e of list) r.append(elPip(e, true)); rows.append(r); };
    row('Made of', sd.element ? [sd.element] : []); row('Deals', deals ? [deals] : []); row('Weak to', weak); row('Shrugs off', shrugs); row('Immune to', none);
    box.append(rows);
    if (sd.metal) box.append(el('p', 'note', 'Wears metal, so lightning hits half as hard again.'));
    else if (sd.undead) box.append(el('p', 'note', 'Undead: fire hits half as hard again, poison does nothing.'));
  }
}
// A small badge for an element: its sign in its colour, with its name beside it when `named`.
const EL_SIGN = {
  fire: '<path d="M8 1.2C8.6 3.8 11.6 5.1 11.6 8.8A3.7 3.7 0 0 1 8 14.6A3.7 3.7 0 0 1 4.4 10.8C4.4 9.1 5.2 8.1 6.1 7.2C6.4 8.3 7 8.8 7.6 8.9C7.3 6.3 6.9 3.6 8 1.2Z"/>',
  water: '<path d="M8 1.3C10.2 4.4 12.3 6.9 12.3 9.6A4.3 4.3 0 0 1 8 14.6A4.3 4.3 0 0 1 3.7 9.6C3.7 6.9 5.8 4.4 8 1.3Z"/>',
  cold: '<path d="M8 1.5V14.5M2.4 4.7L13.6 11.3M13.6 4.7L2.4 11.3M6.3 2.8L8 4.4L9.7 2.8M6.3 13.2L8 11.6L9.7 13.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  shock: '<path d="M9.6 1L3.4 9H7.2L6 15L12.6 6.6H8.7Z"/>',
  poison: '<circle cx="5.4" cy="10" r="3.6"/><circle cx="11.2" cy="6.2" r="2.6"/><circle cx="10.8" cy="12.4" r="1.5"/><circle cx="5.6" cy="3.6" r="1.3"/>',
};
// the one element a card should show: what the unit is made of, or else what it hits with
const unitElement = u => { const d = u.opens ? null : u; return d ? d.element || d.attack.el || (d.attack.type === 'zap' ? 'shock' : null) : null; };
function elPip(e, named) {
  const E = FO.elements[e], s = el('span', 'elpip' + (named ? ' named' : ''));
  s.style.setProperty('--el', E.color);
  s.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">${EL_SIGN[e]}</svg>`;
  if (named) s.append(el('b', null, E.name)); else s.title = E.name;
  return s;
}

function select(kind, id) {
  if (kind==='unit' && !available(id)) return;
  ui.sel = { kind, id };
  if (FO.fine && kind === 'unit' && find.value) {
    const d = FO.units[id], base = FO.units[d.variantOf] || d;
    drawerPick[base.id] = id; ui.tab = base.category;
    requestAnimationFrame(() => {
      const c = $('cards').querySelector('[aria-pressed="true"]');
      if (c) c.scrollIntoView({block:'nearest', inline:'nearest'});
    });
  }
  if (ui.erase) setErase(false);
  if (ui.recolor) setRecolor(false);
  document.querySelectorAll('#cards .unitcard').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === kind && b.dataset.id === id)));
  renderInfo();
  FO.audio.play('click');
}
FO.select = select;
if (guide) {
  ui.takeFighter = id => {
    if (FO.march?.active || FO.playing || !available(id)) return;
    const d=FO.units[id], base=FO.units[d.variantOf] || d;
    ui.tab=base.category;
    drawerPick[base.id]=id;
    select('unit',id); clearSearch();
    $('cards').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  };
  let lastPalette='';
  function syncPalette() {
    if (FO.playing) return;
    const sig=limited()?guide.roster().join():'all';
    if (sig===lastPalette) return;
    lastPalette=sig;
    closeDrawer();
    find.value='';
    if (ui.sel.kind==='unit' && !available(ui.sel.id)) ui.sel={kind:'unit',id:'knight'};
    if (FO.categories.some(c=>c.id===ui.tab && c.group==='fighters')) {
      const d=ui.sel.kind==='unit' && FO.units[ui.sel.id];
      const base=d && (FO.units[d.variantOf] || d);
      ui.tab=base?.category || 'people';
      if (base) drawerPick[base.id]=d.id;
    }
    renderTabs(); renderCards(); renderInfo();
    $('cards').scrollLeft=0;
  }
  guide.onChange(()=>requestAnimationFrame(syncPalette));
}

let dirtyUnits = false;
FO.on('units-changed', () => {
  if (dirtyUnits) return; dirtyUnits = true;
  requestAnimationFrame(() => {
    dirtyUnits = false;
    if (ui.sel.kind === 'unit' && !FO.units[ui.sel.id]) ui.sel = { kind: 'unit', id: 'peasant' };
    const was = drawerOpen;
    renderTabs(); renderCards(); renderInfo();
    if (was) { const c = [...document.querySelectorAll('#cards .unitcard')].find(q => q.dataset.base === was); if (c) openDrawer(FO.units[was], c); else closeDrawer(); }      // (its pictures have just finished loading)
  });
});

/* =====================================================================
   TOOLBARS
   ===================================================================== */
function buildTeams() {
  const box = $('teams'); box.innerHTML = '';
  FO.teams.forEach((tm, i) => {
    const b = el('button', 'team'); b.style.background = tm.color;
    b.title = `${tm.name} team (${i + 1})`; b.setAttribute('aria-label', `${tm.name} team`); b.setAttribute('aria-pressed', String(ui.team === i));
    b.dataset.key = String(i + 1);
    b.addEventListener('click', () => setTeam(i));
    box.append(b);
  });
}
// Picking a new colour also turns on swapping: paint over fighters to bring them to this team (on empty ground you
// still paint whatever is selected).
function setTeam(i) {
  if (FO.playing) return;
  if (i !== ui.team) setRecolor(true);
  ui.team = i;
  document.querySelectorAll('#teams .team').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
  renderCards(); renderInfo();
}
function syncTool() {
  $('eraseBtn').setAttribute('aria-pressed', String(ui.erase)); $('recolorBtn').setAttribute('aria-pressed', String(ui.recolor));
  syncCtx();
}
// The row above the cards shows what goes with the tool in hand: what the eraser takes, the team colours, or keeping terrain.
function syncCtx() {
  const erasingNow = ui.erase && !FO.playing;
  $('eraseWhat').hidden = !erasingNow;
  $('keepChip').hidden = erasingNow || ui.tab !== 'terrain' || !!FO.playing;
  $('ctxTeams').hidden = erasingNow || ui.tab === 'terrain' || ui.tab === 'powers' || ui.tab === 'nature' || !!FO.playing;     // team colours only matter for fighters
  document.querySelectorAll('#eraseWhat button').forEach(b => { const on = b.dataset.v === ui.eraseWhat; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
}
document.querySelectorAll('#eraseWhat button').forEach(b => b.addEventListener('click', () => { ui.eraseWhat = b.dataset.v; syncCtx(); FO.audio.play('click'); }));
function setErase(v) { ui.erase = v; if (v) ui.recolor = false; syncTool(); }
function setRecolor(v) { if (FO.playing) v = false; ui.recolor = v; if (v) ui.erase = false; syncTool(); }
const MODE_BTNS = { teams: 'modeTeams', units: 'modeUnits', ffa: 'modeFFA' };
const MODE_NAMES = { teams: 'Teams', units: 'Units', ffa: 'Free-for-all' };
function syncModeBtns() {
  for (const [m, id] of Object.entries(MODE_BTNS)) $(id).setAttribute('aria-pressed', String(world.fightMode === m));
}
function setMode(m) {
  if (FO.playing) return;
  if (world.mode !== 'edit') return;
  FO.setMode(m); syncModeBtns(); updateTally(true); FO.toast(MODE_NAMES[m] + (m === 'teams' ? ': same colour fights together' : m === 'units' ? ': every kind of fighter is its own side' : ': every fighter for themselves'));
}
function buildSpeeds() {
  const box = $('speeds');
  [[0.5, '½×'], [1, '1×'], [2, '2×'], [4, '4×']].forEach(([v, label]) => {
    const b = el('button', null, label); b.dataset.v = v; b.title = `Speed ${label}`;
    b.setAttribute('aria-pressed', String(v === ui.speed));
    b.addEventListener('click', () => { ui.speed = v; box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.v === v))); });
    box.append(b);
  });
}
// Capture the map before deploying the fighters on its preview. The picker
// can then change views without ever disturbing the current battlefield.
function makeThumbs() {
  const pending = [];
  for (const sc of biomes ? [] : FO.scenarios) {
    if (sc.zones) FO.lv.load(sc); else FO.loadScenario(sc);
    const TW = 240, k = TW / W, TH = Math.round(H * k), TC = world.TC;
    const c = document.createElement('canvas'); c.width = TW * 2; c.height = TH * 2;
    const g = c.getContext('2d'); g.scale(2, 2);
    if (FO.fine) {
      const daylight = sc.scene != null && sc.scene < 4;
      const id = world.ground?.atlas;
      const separate = FO.fine.atlas && (id || daylight);
      if (separate) {
        // Only the scenery is independent of the live grid. Compose it
        // behind the captured layers when the browser has spare time.
        const w = W/2, h = H/2;
        sc._finishThumb = () => {
          const bg = id ? FO.fine.atlas.preview(id, w, h) : FO.fine.ground(sc.scene);
          for (const cv of [sc._thumb, sc._map]) {
            const ctx = cv.getContext('2d');
            ctx.save(); ctx.resetTransform(); ctx.globalCompositeOperation = 'destination-over';
            ctx.drawImage(bg, 0, 0, cv.width, cv.height); ctx.restore();
          }
          sc._finishThumb = null;
        };
        pending.push(sc);
      }
      if (daylight && !world.tiles.some(Boolean)) {
        if (!separate) g.drawImage(FO.fine.ground(sc.scene), 0, 0, TW, TH);
      } else {
        // No render loop runs between thumbnail builds. Invalidate the previous
        // scenario explicitly before sampling its replacement's terrain.
        FO.landscape.invalidate('all');
        // Composite both layers in native terrain pixels, then downsample
        // once. Resizing the chunks separately leaves hairlines at their seams.
        const over = document.createElement('canvas');
        const field = FO.fine.atlas ? document.createElement('canvas') : null;
        if (field) { field.width = W/2; field.height = H/2; }
        over.width = field?.width || c.width; over.height = field?.height || c.height;
        FO.landscape.paint(field?.getContext('2d') || g, over.getContext('2d'), field ? .5 : k * 2, 0, 0, null, !!separate);
        if (field) g.drawImage(field, 0, 0, TW, TH);
        g.drawImage(over, 0, 0, TW, TH);
      }
    } else {
      g.fillStyle = '#86ad58'; g.fillRect(0, 0, TW, TH);
      for (let i = 0; i < world.tiles.length; i++) {
        const t = world.tiles[i]; if (!t) continue;
        g.fillStyle = FO.terrain[t].color;
        g.fillRect((i % TC) * T * k, ((i / TC) | 0) * T * k, T * k + 0.4, T * k + 0.4);
      }
    }
    for (const p of world.props) {
      const img = FO.fine?.prop(p.def, p.spent);
      if (img) {
        const size = Math.max(4, p.def.r * k * p.def.artScale);
        g.drawImage(img, p.x*k-size/2, p.y*k-size/2, size, size);
      } else {
        g.fillStyle = p.def.id === 'barrel' ? '#d6453a' : p.def.id === 'banana' ? '#e6c02e' : '#6b6f78';
        g.beginPath(); g.arc(p.x * k, p.y * k, Math.max(1.5, p.def.r * k), 0, 6.29); g.fill();
      }
    }
    if (FO.fine?.atlas) {
      sc._map = document.createElement('canvas'); sc._map.width = c.width; sc._map.height = c.height;
      sc._map.getContext('2d').drawImage(c, 0, 0);
      sc._sides = FO.teams.map((_, team) => {
        const weights = new Map();
        let n = 0, lead, best = -1;
        for (const u of world.units) if (u.team === team) {
          n++;
          const score = (weights.get(u.def) || 0) + (u.def.cost || 1);
          weights.set(u.def, score);
          if (score > best) { best = score; lead = u.def; }
        }
        return { team, lead, n };
      }).filter(s => s.n);
      sc._size = world.units.length;
    }
    for (const u of world.units) {
      g.fillStyle = FO.teams[u.team].color;
      if (FO.fine) {
        const a = Math.max(3, u.def.r * k * 1.8);
        g.fillRect(u.x*k-a, u.y*k+a*.45, a*2, 1.6);
        g.save(); g.translate(u.x*k,u.y*k); g.scale(u.face,1);
        g.drawImage(FO.portrait(u.def, u.team), -a, -a*1.35, a*2, a*2);
        g.restore();
      } else { g.beginPath(); g.arc(u.x * k, u.y * k, Math.max(1.3, u.def.r * k * 0.9), 0, 6.29); g.fill(); }
    }
    if (sc.zones) { g.strokeStyle = FO.teams[FO.lv.ME].color; g.lineWidth = 1.6; g.setLineDash([4, 3]); for (const z of sc.zones) g.strokeRect(z.x0 * k, z.y0 * k, (z.x1 - z.x0) * k, (z.y1 - z.y0) * k); g.setLineDash([]); }
    sc._thumb = c;
  }
  if (FO.fine) FO.landscape.invalidate('all');
  makeTerrainIcons();
  FO.clearField(); world.resize(...FO.FIELD); FO.setMode('teams');
  // Opening the picker also completes pending cards, including in browsers
  // without an idle callback. Never compete with the battle animation.
  if (pending.length) window.requestIdleCallback?.(function finishNext() {
    if (world.mode !== 'edit') return;
    pending.shift()._finishThumb?.();
    if (pending.length) window.requestIdleCallback(finishNext);
  });
}
// A picture of each kind of terrain as it is really drawn: a two-by-two patch of it on grass, painted by the same code
// that paints the field. Built once at start-up, while the field is empty.
const terrainIcon = {};
function makeTerrainIcons() {
  const list = FO.terrain.filter(t => t), S = 96, VIEW = 2 * T, k = S / VIEW, Z = FO.landscape.Z;
  const at = i => [5 + (i % 8) * 8, 5 + Math.floor(i / 8) * 10];
  // Each icon is the block itself and nothing around it: a 2 x 2 patch filling the frame. A wood is cut from the middle
  // of a bigger one, so the crowns run off every side.
  const span = t => t.canopy || t.ragged ? 4 : 2;
  FO.loadScenario({ build(b) { list.forEach((t, i) => { const [c, r] = at(i), n = span(t); b.box(t.id, c, r, c + n, r + n); }); } });
  list.forEach((t, i) => {
    const [c, r] = at(i), n = span(t), cv = document.createElement('canvas'), top = document.createElement('canvas'); cv.width = cv.height = top.width = top.height = S;
    // (raised things are framed lower by their own height, so the face toward you is in the picture)
    const ox = (c + (n - 2) / 2) * T, oy = (r + (n - 2) / 2) * T + (Z[t.id] || 0);
    FO.landscape.paint(cv.getContext('2d'), top.getContext('2d'), k, ox, oy, { x0: c - 2, y0: r - 2, x1: c + n + 1, y1: r + n + 1 });
    cv.getContext('2d').drawImage(top, 0, 0);
    terrainIcon[t.id] = cv;
  });
}
function terrainSwatch(t) {
  const sw = el('span', 'swatch'), src = terrainIcon[t.id];
  if (!src) { sw.style.background = t.color; return sw; }
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0);
  sw.append(c); return sw;
}
function scenarioCard(sc, mapOnly = false) {
  sc._finishThumb?.();
  const b = el('button', 'sc');
  const c = document.createElement('canvas'), img = mapOnly ? sc._map : sc._thumb;
  c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0);
  b.append(c);
  if (FO.fine?.atlas) {
    b.dataset.scene = sc.id;
    const row = el('div', 'atlasCaption'), sides = el('div', 'atlasSides');
    row.append(el('b', null, sc.name));
    if (sc.fresh) b.append(el('span', 'atlasNew', 'New'));
    if (!mapOnly) {
      for (const { team, lead, n } of sc._sides) {
        const side = el('span', null, n);
        side.style.color = FO.teams[team].color;
        side.prepend(tokenImg(lead, team)); sides.append(side);
      }
      row.append(sides);
      b.title = sc.blurb;
    }
    b.setAttribute('aria-label', sc.name + (mapOnly ? ' map' : ', ' + sc._sides.map(s => s.n).join(' vs ') + '. ' + sc.blurb));
    b.append(row);
  } else b.append(el('b', null, sc.name), el('span', null, sc.blurb));
  const mode = sc.mode || 'teams';
  if (mode !== 'teams') b.append(el('span', 'tag', MODE_NAMES[mode]));
  b.addEventListener('click', () => { if (FO.playing) exitLevel(); pushUndo(); FO.loadScenario(sc, {mapOnly}); togglePop('battles', false); fitView(); FO.audio.play('click'); });
  return b;
}

function scenarioGallery(box, close) {
  const head = el('div', 'atlasHead'), filters = el('div','atlasFilters'), grid = el('div', 'scgrid');
  const mode = el('div','atlasMode'), title = el('h3', null, 'Scenarios');
  const groups = [
    ['All', () => true],
    ['New', s => s.fresh],
    ['100+ units', s => s._size >= 100],
    ['Crossings', s => ['night','storm','fork','river','swamp','tide','ambush','kilns'].includes(s.id)],
    ['Strongholds', s => ['dragon','hillfort','breach','wormsign','friday','outbreak'].includes(s.id)]
  ];
  let selected = 0, mapOnly = false;
  function refresh() {
    const cards = FO.scenarios.filter(groups[selected][1]);
    if (!selected) {
      const fresh = cards.filter(sc => sc.fresh);
      cards.splice(0, cards.length, ...cards.filter(sc => !sc.fresh));
      cards.splice(4, 0, ...fresh);
    }
    grid.replaceChildren(...cards.map(sc => scenarioCard(sc, mapOnly)));
    Array.from(filters.children).forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === selected)));
    Array.from(mode.children).forEach((btn, i) => btn.setAttribute('aria-pressed', String(!!i === mapOnly)));
    box.scrollTop = 0;
  }
  groups.forEach(([name, test], i) => {
    const button = el('button', null, name);
    button.append(el('small', null, FO.scenarios.filter(test).length));
    button.addEventListener('click', () => { selected = i; refresh(); });
    filters.append(button);
  });
  for (const name of ['Armies', 'Map only']) {
    const b = el('button', null, name);
    b.addEventListener('click', () => { mapOnly = b === mode.lastChild; refresh(); });
    mode.append(b);
  }
  head.append(title, filters, mode, close);
  box.classList.add('atlasGallery');
  box.append(head, grid);
  refresh();
}
const starRow = (n, cls) => { const s = el('span', 'stars' + (cls ? ' ' + cls : '')); s.setAttribute('aria-label', `${n} of 3 stars`); for (let i = 0; i < 3; i++) s.append(el('i', i < n ? 'on' : null, '★')); return s; };
/* ---------- the run: an act of seven battles fought with platoons (the rules are in js/run.js) ---------- */
// A kind of platoon on offer, as a card: its fighter's picture, how many, and what they do.
function draftCard(ty, on) {
  const u = FO.units[ty.u], b = el('button', 'draft'); b.setAttribute('aria-pressed', 'false');
  const pic = el('span', 'dpic'); pic.append(tokenImg(u, FO.lv.ME)); const ue = unitElement(u); if (ue) pic.append(elPip(ue)); pic.append(el('em', null, `×${ty.n}`));
  const info = el('span', 'dinfo', 'i'); info.setAttribute('role', 'button'); info.setAttribute('aria-label', `About ${ty.name}`);
  info.addEventListener('click', e => { e.stopPropagation(); unitInfo(u.id, ty.name, ty.n); FO.audio.play('click'); });
  b.append(info, pic, el('b', 'dname', ty.name), badges(u));
  const st = FO.run.state, mates = st && !st.over && st.platoons ? linksWith(ty.u, st.platoons) : [];
  if (mates.length) { const w = el('span', 'mates', '+ ' + mates[0].name + (mates.length > 1 ? ` +${mates.length - 1}` : '')); w.title = 'Works with ' + mates.map(m => `${m.name} (${m.kw.join(', ')})`).join(', '); b.append(w); }
  b.addEventListener('click', () => { on(b); FO.audio.play('click'); });
  return b;
}
// What a fighter does, as its keyword badges (js/keywords.js): what it makes (yellow) and what it uses (blue); and what hurts it (red, a broken heart)
// and what it shrugs off or puts out (grey, struck through), which are not links to a friend (WEAK, STOPS in js/trees.js)
const KWSAY = { w: 'Makes ', r: 'Uses ', x: 'Weak to ', s: 'Stops ' };
function badges(d, max) {
  const box = el('span', 'badges'); if (!d || !d.kw) return box;
  const all = [...(d.kw.writes || []).map(k => [k, 'w']), ...(d.kw.reads || []).map(k => [k, 'r']), ...(d.kw.weak || []).map(k => [k, 'x']), ...(d.kw.stops || []).map(k => [k, 's'])].slice(0, max || 4);
  for (const [k, c] of all) { const x = el('span', 'kw ' + c, k); x.title = KWSAY[c] + k; box.append(x); }
  return box;
}
// A popup over the run: a fighter's line, its badges, and where it can grow; with `evo` (a platoon's index), the steps it can take now
function unitInfo(id, title, n, evo) {
  const old = document.querySelector('.runinfo'); if (old) old.remove();
  const R = FO.run, st = R.state, d = FO.units[id], wrap = el('div', 'runinfo'), box = el('div', 'rib');
  const close = () => wrap.remove();
  wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  const x = el('button', 'ribx', '×'); x.setAttribute('aria-label', 'Close'); x.addEventListener('click', close);
  const head = el('div', 'ribh'); head.append(tokenImg(d, FO.lv.ME)); const t = el('div'); t.append(el('b', null, title || d.name), el('span', 'sub', n ? `${n} × ${d.name}` : '')); head.append(t, x);
  box.append(head, el('p', 'ribd', (d.rule || d.desc).replace(/^./, c => c.toUpperCase()).replace(/([^.!])$/, '$1.')), kwChips(d));
  const chain = from => { const out = []; let c = FO.treeChildren(from); while (c.length === 1) { out.push(c[0]); c = FO.treeChildren(c[0]); } return out; };
  const kids = FO.treeChildren(id);
  if (kids.length) {
    box.append(el('h4', null, evo != null ? 'Evolve' : 'Evolves into'));
    for (const k of kids) {
      const f = FO.units[k], row = el('div', 'ribo');
      const top = el('div', 'ribot'); top.append(tokenImg(f, FO.lv.ME), el('b', null, f.name));
      const later = chain(k); if (later.length) top.append(el('span', 'then', '› ' + later.map(i => FO.units[i].name).join(' › ')));
      row.append(top, el('span', 'ribd', f.rule), kwChips(f));
      if (evo != null) {
        const cost = R.evolveCost(evo, k), more = R.stepGain ? R.stepGain(evo, k) : 0, go = el('button', 'tool sm primary', st.gold >= cost ? `Evolve · ${cost}g` : `${cost}g`); go.disabled = st.gold < cost;
        if (more) { const n0 = st.platoons[evo].max, m = el('b', 'then', `👥 ${n0} › ${n0 + more}`); m.title = more > 0 ? `${more} more join` : `${-more} fewer: each is worth far more`; top.append(m); }      // (FO.flags.polish: a cheaper form brings more fighters, a far dearer one fewer)
        go.addEventListener('click', () => { if (R.evolve(evo, k)) FO.toast(`${R.nameOf(st.platoons[evo])}!`); close(); buildBattles('run'); FO.audio.play('click'); });
        row.append(go);
      }
      box.append(row);
    }
  }
  if (evo != null && st.platoons[evo]) {             // your own platoon: more fighters, a step back, or send it home
    const p = st.platoons[evo], acts = el('div', 'ribacts'), redo = () => { buildBattles('run'); if (st.platoons[evo] === p) unitInfo(R.unitOf(p), R.nameOf(p), p.max, evo); else close(); FO.audio.play('click'); };
    const bc = R.enlargeCost(evo), big = el('button', 'tool sm', `+${R.more(evo)} fighter${R.more(evo) === 1 ? "" : "s"}, ${bc}g`); big.disabled = st.gold < bc; big.addEventListener('click', () => { R.enlarge(evo); redo(); });
    acts.append(big);
    if (p.f) { const b = el('button', 'tool sm quiet', '↶ Step back'); b.title = 'The gold is not returned'; b.addEventListener('click', () => { if (b.dataset.sure) { R.unlearn(evo); redo(); } else { b.dataset.sure = 1; b.textContent = 'Step back, no refund?'; } }); acts.append(b); }
    if (st.platoons.length > 1) { const b = el('button', 'tool sm quiet', 'Dismiss'); b.addEventListener('click', () => { if (b.dataset.sure) { R.dismiss(evo); close(); buildBattles('run'); } else { b.dataset.sure = 1; b.textContent = 'Dismiss for good?'; } }); acts.append(b); }
    box.append(acts);
  }
  wrap.append(box); document.body.append(wrap);
}
// Which of your platoons a fighter works with: one makes what the other uses (js/keywords.js). The everyday keywords
// (crowded, small, metal...) are about what a fighter is, not something a friend gives it, so they are left out.
const AMBIENT = new Set(['kill', 'crowded', 'backline', 'big', 'small', 'heavy', 'light', 'shot', 'metal', 'undead', 'last-stand', 'outnumbered', 'smaller-than', 'bigger-than', 'charging', 'flying', 'stone', 'water']);
function linksWith(uid, platoons) {
  const me = FO.units[uid] && FO.units[uid].kw; if (!me) return [];
  const out = [];
  for (const p of platoons) {
    const d = FO.units[FO.run.unitOf(p)], k = d && d.kw; if (!k) continue;
    const kw = [...new Set([...(me.reads || []).filter(x => (k.writes || []).includes(x)), ...(me.writes || []).filter(x => (k.reads || []).includes(x))])].filter(x => !AMBIENT.has(x));
    if (kw.length) out.push({ name: FO.run.nameOf(p), kw });
  }
  return out;
}
// What a form puts on the field and what it uses, as two rows of small chips (js/keywords.js)
function kwChips(d) {
  const box = el('span', 'kws'); if (!d.kw) return box;
  const row = (label, list, cls) => { if (!list.length) return; const r = el('span', 'kwrow'); r.append(el('span', 'lb', label)); for (const k of list) r.append(el('span', 'kw ' + cls, k)); box.append(r); };
  row('Makes', d.kw.writes, 'w'); row('Uses', d.kw.reads, 'r'); row('Weak to', d.kw.weak || [], 'x'); row('Stops', d.kw.stops || [], 's');
  return box;
}
// An enemy's hint is a hover title, which a phone never shows: a tap on its card or strip shows the line, another hides it.
function hintTap(box, hint) { box.classList.add('hasHint'); box.addEventListener('click', () => { const h = box.querySelector('.foehint'); if (h) h.remove(); else box.append(el('em', 'foehint', hint)); }); }
function startBattleOfRun() { const d = FO.run.def(); if (!d) return; enterLevel(d); }
// The act as a row of marks, then who is next and who the elite and the boss are, each as a name and their fighters' pictures
const foeFaces = (w, cls) => { const pics = el('span', cls || 'fp'), seen = new Set(); for (const [id] of w.mix) if (FO.units[id] && !seen.has(id)) { seen.add(id); pics.append(tokenImg(FO.units[id], 1)); } return pics; };
function foeRow(label, w, cls) {
  const r = el('div', 'foe' + (cls ? ' ' + cls : '')); r.title = w.hint || '';
  r.append(el('span', 'fl', label), el('b', null, w.name), foeFaces(w)); return r;
}
function actTrack() {
  const box = el('div', 'acttrack'), row = el('div', 'actrow'), tr = FO.run.track();
  for (const b of tr) { const m = el('span', 'actpip ' + b.kind + (b.done ? ' done' : '') + (b.next ? ' next' : ''), b.done ? '✓' : b.kind === 'boss' ? '☠' : b.kind === 'elite' ? '◆' : String(b.k)); m.title = b.name || 'Not known yet'; row.append(m); }
  box.append(row);
  for (const b of tr) if (b.name && !b.done && (b.next || b.kind !== 'battle')) box.append(foeRow(b.next ? 'Next' : b.kind === 'boss' ? '☠' : '◆', FO.run.info(b.k), b.next ? 'next' : ''));
  return box;
}
// The road (FO.flags.runmap): the act as a board. Every battle is its enemy's face, every stop a token. Where you can go
// next bobs; a tap takes it. A tap anywhere else only looks: the strip under the board says who or what is there.
const ROADGLYPH = { shrine: '♥', market: '$', event: '?' };
const STOPSAY = { shrine: 'Shrine: a heart back, or a free evolve', market: 'Market: platoons for gold', event: 'Event: a choice with a price' };
let roadPeek = '';
function roadMap(again) {
  const R = FO.run, rd = R.road(), st = R.state, wrap = el('div', 'roadwrap'), mapEl = el('div', 'board'), N = rd.map.length;
  const X = l => 6 + l / (N - 1) * 88, Y = (l, i) => 13 + (i + 0.5) / rd.map[l].length * 74, on = (l, i) => rd.path.some(p => p[0] === l && p[1] === i);
  let lines = '';
  rd.map.forEach((L, l) => L.forEach((n, i) => { for (const j of n.to || []) { const walked = on(l, i) && (on(l + 1, j) || (rd.step === l + 1 && rd.sel === j)), live = rd.pos && rd.pos[0] === l && rd.pos[1] === i;
    lines += `<line x1="${X(l)}" y1="${Y(l, i)}" x2="${X(l + 1)}" y2="${Y(l + 1, j)}" class="${walked ? 'w' : live ? 'l' : ''}"/>`; } }));
  mapEl.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>`;
  rd.map.forEach((L, l) => L.forEach((n, i) => {
    const w = n.t === 'b' ? R.ACTS[n.k - 1][n.j] : null, open = rd.step === l && rd.open.includes(i), here = rd.pos && rd.pos[0] === l && rd.pos[1] === i, past = on(l, i) && !here;
    const b = el('button', 'rn ' + (n.t === 'b' ? (w.kind || 'battle') : n.t) + (n.hard ? ' hard' : '') + (past ? ' past' : '') + (here ? ' here' : '') + (open ? ' open' : '') + (rd.step === l && rd.sel === i ? ' sel' : '') + (roadPeek === l + ',' + i ? ' peek' : ''));
    if (past) b.textContent = '✓'; else if (w) { b.append(tokenImg(FO.units[w.mix[0][0]], 1)); if (n.hard) b.append(el('i', 'hx', '!')); } else b.textContent = ROADGLYPH[n.t];
    b.style.left = X(l) + '%'; b.style.top = Y(l, i) + '%';
    b.title = w ? (n.hard ? 'Hard: ' : '') + w.name : STOPSAY[n.t]; b.setAttribute('aria-label', b.title);
    b.addEventListener('click', () => { if (open) { R.go(i); roadPeek = ''; } else roadPeek = roadPeek === l + ',' + i ? '' : l + ',' + i; again(); FO.audio.play('click'); });
    mapEl.append(b);
  }));
  wrap.append(mapEl);
  // the strip: what you tapped to look at, or else the battle you have chosen
  const pk = roadPeek ? roadPeek.split(',').map(Number) : null, node = pk ? rd.map[pk[0]][pk[1]] : R.chosen(), strip = el('div', 'foestrip' + (node && node.hard ? ' hard' : ''));
  if (node && node.t === 'b') {
    const w = R.ACTS[node.k - 1][node.j]; strip.title = w.hint || '';
    strip.append(el('b', null, w.name), foeFaces(w));
    if (w.hint) hintTap(strip, w.hint);
    if (node.hard) strip.append(el('span', 'hardtag', `Hard: +${Math.round((R.tune.hardPts - 1) * 100)}% enemies, +${Math.round((R.tune.hardPay - 1) * 100)}% gold${FO.flags.freeevo === true ? ', veteran recruits' : ''}`));
  } else if (node) strip.append(el('b', null, STOPSAY[node.t]));
  else if (!st.stop && rd.open.length) strip.append(el('b', 'ask', 'Choose your road'));
  if (strip.childNodes.length) wrap.append(strip);
  return wrap;
}
// Relics (js/relics.js): what the run holds, as a strip of pictures (a tap shows the words), and the three to choose from, each with what it does
let relicSel = '', relicDrop = '', relicPeek = '';
function relicStrip(again) {
  const X = FO.relics, held = X.held(), offer = X.offer(), row = el('div', 'relicrow'), full = !!(offer || X.forSale()) && held.length >= X.max;
  for (let k = 0; k < X.max; k++) {
    const a = X.BY[held[k]], b = el('button', 'rlslot' + (a ? '' : ' empty') + (a && full && relicDrop === a.id ? ' drop' : ''), a ? a.icon : '');
    if (a) { b.setAttribute('aria-label', a.name); b.addEventListener('click', () => { if (full) relicDrop = relicDrop === a.id ? '' : a.id; else relicPeek = relicPeek === a.id ? '' : a.id; again(); FO.audio.play('click'); }); } else b.disabled = true;
    row.append(b);
  }
  const p = !full && X.BY[relicPeek]; if (p && held.includes(p.id)) { const h = el('span', 'rlsay'); h.append(el('b', null, p.name), el('em', null, p.rule)); row.append(h); }
  return row;
}
function relicCard(again) {
  const X = FO.relics, offer = X.offer(), held = X.held(), full = held.length >= X.max, card = el('div', 'stopcard relicpick'), row = el('div', 'rllist');
  if (!offer.includes(relicSel)) relicSel = ''; if (!held.includes(relicDrop)) relicDrop = '';
  card.append(el('h3', 'sh', 'Relic'));
  for (const id of offer) { const a = X.BY[id], b = el('button', 'rlpick'), w = el('span', 'rlwords'); b.setAttribute('aria-pressed', String(relicSel === id));
    w.append(el('b', null, a.name), el('small', null, a.rule)); b.append(el('span', 'rlicon', a.icon), w);
    b.addEventListener('click', () => { relicSel = relicSel === id ? '' : id; again(); FO.audio.play('click'); }); row.append(b); }
  card.append(row);
  const a = X.BY[relicSel];
  const acts = el('div', 'row rlacts'), take = el('button', 'tool primary', !a ? 'Pick one' : full && !relicDrop ? 'Tap one of yours to swap' : full ? `Swap for ${X.BY[relicDrop].name}` : `Take ${a.name}`), leave = el('button', 'tool', 'Leave');
  take.disabled = !a || (full && !relicDrop);
  take.addEventListener('click', () => { if (X.take(relicSel, full ? relicDrop : undefined)) { relicPeek = relicSel; relicSel = relicDrop = ''; } again(); FO.audio.play('click'); });
  leave.addEventListener('click', () => { if (leave.dataset.sure) { X.leave(); relicSel = relicDrop = ''; again(); } else { leave.dataset.sure = 1; leave.textContent = 'Leave it?'; } FO.audio.play('click'); });
  acts.append(take, leave); card.append(acts);
  return card;
}
// The stop you are standing at: a shrine, a market or an event, as a card of choices
function stopCard(again) {
  const R = FO.run, st = R.state, s = st.stop, card = el('div', 'stopcard ' + s.kind), row = el('div', 'choices');
  const btn = (label, note, can, fn) => { const b = el('button', 'choice'); b.append(el('b', null, label)); if (note) b.append(el('small', null, note)); b.disabled = !can; b.addEventListener('click', () => { const m = fn(); if (typeof m === 'string') FO.toast(m); again(); FO.audio.play('click'); }); row.append(b); };
  if (s.kind === 'shrine') {
    card.append(el('h3', 'sh', 'Shrine'));
    btn('♥', 'A heart back', st.hearts < R.heartMax, () => R.shrine('heal'));
    if (FO.flags.freeevo === true) btn('★', 'Free evolve', st.platoons.some((p, i) => R.evolveOffer(i).length), () => R.shrine('evolve'));
    btn('40g', 'Gold', true, () => R.shrine('gold'));
    card.append(row);
  } else if (s.kind === 'event') {
    const e = R.EVENTS[s.e]; card.append(el('h3', 'sh', e.name));
    const x = R.eventNote(s.e);
    if (x) { const r = el('div', 'draftrow'); r.append(draftCard(x.f ? { id: x.t, u: x.f, n: R.TYPES[x.t].n, name: R.nameOf({ t: x.t, f: x.f }) } : R.TYPES[x.t], () => {})); card.append(r); }
    btn(x ? x.label : e.a, x ? x.note : e.an, R.eventCan('a'), () => R.event('a')); btn(e.b, e.bn, true, () => R.event('b'));
    card.append(row);
  } else {
    card.append(el('h3', 'sh', 'Market'));
    const goods = el('div', 'draftrow'), full = st.platoons.length >= st.slots;
    for (const t of s.goods) { const c = draftCard(R.TYPES[t], () => { if (!R.buy(t)) FO.toast(full ? 'No free place' : 'Not enough gold'); again(); }); c.append(el('span', 'price', R.price(t) + 'g')); if (full || st.gold < R.price(t)) c.classList.add('cant'); goods.append(c); }
    card.append(goods);
    const sale = FO.relics && FO.relics.forSale();      // a relic for gold (FO.flags.relics2); with five held, one of yours goes
    if (sale) { const X = FO.relics, a = X.BY[sale.id], heldFull = X.held().length >= X.max, swap = heldFull && X.held().includes(relicDrop) ? relicDrop : '', b = el('button', 'rlpick rlsale'), w = el('span', 'rlwords');
      w.append(el('b', null, a.name), el('small', null, heldFull && !swap ? 'Tap one of yours to swap' : a.rule)); b.append(el('span', 'rlicon', a.icon), w, el('span', 'rlprice', sale.price + 'g'));
      b.disabled = st.gold < sale.price || (heldFull && !swap);
      b.addEventListener('click', () => { if (X.buy(swap || undefined)) { relicPeek = sale.id; relicDrop = ''; } again(); FO.audio.play('click'); });
      card.append(b); }
  }
  return card;
}
let runSeed = 0, dismissAsk = -1, evoAsk = '';
function runView(box) {
  const left = FO.run.check(), st = FO.run.state, N = FO.run.BATTLES, R = FO.run, again = () => buildBattles('run');
  const hearts = n => { const h = el('b', 'hearts'); for (let k = 0; k < (R.heartMax || 3); k++) h.append(el('i', k < n ? '' : 'gone', '♥')); h.title = `${n} lost battle${n === 1 ? '' : 's'} left`; return h; };
  if (left) box.append(el('p', 'note', 'You left mid-battle: that run is over.'));
  const hud = (title, sub, gold) => { const h = el('div', 'hud'); h.append(el('h3', 'hudt', title)); if (sub) h.append(el('span', 'hudn', sub)); const r = el('span', 'hudr'); if (FO.flags.run3 !== false) r.append(hearts(st && !st.over && st.hearts != null ? st.hearts : R.tune.hearts || 3)); if (gold != null) { const c = el('b', 'coin', String(gold)); c.title = 'Gold'; r.append(c); } h.append(r); return h; };
  if (st && !st.over) {                               // the camp
    const onRoad = !!R.road();
    box.append(hud(`Battle ${st.battle}`, `of ${N}`, st.gold), onRoad ? roadMap(again) : actTrack());
    const pills = el('div', 'pills');
    if (st.level) pills.append(el('span', null, '💀'.repeat(st.level)));
    if (R.renown) { const rn = el('span', 'renown' + (R.renown < 0 ? ' low' : ''), `${R.renown > 0 ? '🔥 +' : '🕊 −'}${Math.abs(Math.round((R.renownMul - 1) * 100))}%`);      // FO.flags.renown: the enemy answers how you have been winning
      rn.addEventListener('click', () => FO.toast(R.renown > 0 ? `Easy wins bring a bigger enemy, and +${R.tune.renownPay * R.renown}g for beating it.` : 'After a loss the enemy is smaller.', 4500)); pills.append(rn); }
    if (R.act > 0) pills.append(el('span', null, `Act ${R.act + 1}`));
    if (st.tries && R.last && R.last.again) pills.append(el('span', null, 'Same enemy, new map'));
    if (st.freeEvo) pills.append(el('span', null, '★ Next evolve is free'));
    if (st.curse) pills.append(el('span', null, 'Next loss costs ♥♥'));
    if (st.alarm && Math.round((st.alarm - 1) * 100)) { const a = Math.round((st.alarm - 1) * 100); pills.append(el('span', null, `Next enemy ${a > 0 ? '+' : '−'}${Math.abs(a)}%`)); }
    if (st.bounty) pills.append(el('span', null, 'Next win pays ×2'));
    if (pills.childNodes.length) box.append(pills);
    const relOffer = FO.relics && FO.relics.offer(), relOn = FO.relics && FO.flags.relics !== false && (relOffer || FO.relics.held().length > 0 || FO.relics.forSale());
    if (relOffer) box.append(relicCard(again));
    if (relOn) box.append(relicStrip(again));
    if (st.stop) box.append(stopCard(again));
    // your army: a tile a platoon (a tap opens it: more fighters, evolving, sending it home), then the empty places
    const army = el('div', 'army');
    st.platoons.forEach((p, i) => {
      const u = FO.units[R.unitOf(p)], t = el('button', 'prow ptile'); t.title = u.rule || u.desc;
      const name = el('span', 'pname'); name.append(tokenImg(u, FO.lv.ME), el('b', null, R.nameOf(p)));
      t.append(name, el('em', null, String(p.max)));
      if (p.s && FO.units[p.s.id]) { const o = tokenImg(FO.units[p.s.id], FO.lv.ME); o.className = 'oddone'; t.append(o); }      // (its odd one: js/accidents.js)
      const offer = R.evolveOffer(i);
      if (offer.length) { const can = st.gold >= Math.min(...offer.map(id => R.evolveCost(i, id))), s = el('i', 'evob' + (can ? ' can' : ''), '★'); s.title = can ? 'Can evolve now' : 'Can evolve'; t.append(s); }
      t.addEventListener('click', () => { unitInfo(R.unitOf(p), R.nameOf(p), p.max, i); FO.audio.play('click'); });
      army.append(t);
    });
    for (let k = st.platoons.length; k < st.slots; k++) army.append(el('span', 'ptile empty'));
    const slotCost = st.stop && st.stop.kind === 'market' && !st.stop.slot ? R.marketSlotCost : R.cost.slot;
    if (st.slots < R.MAX_SLOTS) { const b = el('button', 'ptile buy'); b.append(el('b', null, '+'), el('small', null, slotCost + 'g')); b.title = 'One more place for a platoon'; b.setAttribute('aria-label', `${b.title}, ${slotCost} gold`); b.disabled = st.gold < slotCost;
      b.addEventListener('click', () => { if (slotCost !== R.cost.slot) R.marketSlot(); else R.buySlot(); again(); FO.audio.play('click'); }); army.append(b); }
    army.style.setProperty('--n', Math.max(6, army.children.length));
    box.append(army);
    if (st.recruits) {
      const full = st.platoons.length >= st.slots, h = el('div', 'sect');
      h.append(el('h4', null, full ? 'No free place for a recruit' : st.forms ? 'Veterans: take one' : 'Take one'));
      const roll = el('button', 'reroll', `Reroll ${R.cost.reroll}g`); roll.disabled = st.gold < R.cost.reroll; roll.addEventListener('click', () => { R.reroll(); again(); FO.audio.play('click'); }); h.append(roll);
      if (R.canSkip()) { const sk = el('button', 'reroll', `Skip +${R.tune.skip}g`); sk.addEventListener('click', () => { R.skip(); again(); FO.audio.play('click'); }); h.append(sk); }
      const row = el('div', 'draftrow');
      const asForm = t => { const f = st.forms && st.forms[t]; return f ? { id: t, u: f, n: R.TYPES[t].n, name: R.nameOf({ t, f }) } : R.TYPES[t]; };
      for (const t of st.recruits) row.append(draftCard(asForm(t), () => { if (!R.recruit(t)) FO.toast('No free place'); again(); }));
      box.append(h, row);
    }
    const row = el('div', 'row marchrow'), ready = !relOffer && (!onRoad || !!R.chosen() || (R.options().length === 1 && R.options()[0].node.t === 'b'));
    const cn = onRoad ? R.chosen() || (R.options().length === 1 ? R.options()[0].node : null) : null, foeName = cn && cn.t === 'b' ? R.ACTS[cn.k - 1][cn.j].name : R.info(st.battle).name;
    const go = el('button', 'tool primary fightbig', ready ? `Fight ${foeName}` : relOffer || (st.stop && st.stop.kind !== 'market') ? 'Choose first' : 'Choose your road');
    go.disabled = !ready;
    go.addEventListener('click', () => { startBattleOfRun(); FO.audio.play('click'); });
    const quit = el('button', 'quit', 'Abandon run'); quit.addEventListener('click', () => { if (quit.dataset.sure) { R.abandon(); runSeed = 0; again(); } else { quit.dataset.sure = 1; quit.textContent = 'Abandon for good?'; } });
    row.append(go); box.append(row, quit);
    return;
  }
  if (!runSeed) runSeed = (Date.now() ^ Math.floor(Math.random() * 1e9)) & 0x7fffffff;
  const offer = R.offer(runSeed), chosen = new Set(), go = el('button', 'tool primary fightbig', 'Pick 3'); go.disabled = true;
  box.append(hud('New run', st && st.best ? `best ${st.best} of ${N}` : ''));
  if (FO.flags.tales !== false) { const tb = el('button', 'talebtn' + (profile().fresh ? ' fresh' : ''), '📖'); tb.setAttribute('aria-label', 'Tall tales'); tb.addEventListener('click', () => { talesPage(); tb.classList.remove('fresh'); }); box.querySelector('.hud').append(tb); }
  const peek = FO.flags.run3 !== false && R.peekAct ? R.peekAct(runSeed) : null;
  if (peek) {                                        // who waits on this road: the elite and the boss
    const w = el('div', 'wanted');
    for (const f of [peek.elite, peek.boss]) { const c = el('div', 'wcard' + (f === peek.boss ? ' boss' : '')); c.title = f.hint || ''; c.append(foeFaces(f), el('b', null, f.name)); if (f.hint) hintTap(c, f.hint); w.append(c); }
    box.append(w);
  }
  if (FO.flags.levels !== false && FO.flags.harder !== false && FO.flags.run3 !== false) {      // how hard: one, two or three skulls
    const lv = el('div', 'lvrow');
    for (let L = 1; L <= R.tune.levels.length; L++) { const t = R.tune.levels[L - 1], b = el('button', 'lvpick'); b.append(el('b', null, L > 3 ? '💀×' + L : '💀'.repeat(L)), el('small', null, `boss ×${(t[0] * (1 + t[1])).toFixed(1)}`));
      b.setAttribute('aria-pressed', String(R.level === L)); b.setAttribute('aria-label', `Level ${L} of ${R.tune.levels.length}`); b.title = 'How much bigger the last enemy is';
      b.addEventListener('click', () => { R.level = L; again(); FO.audio.play('click'); }); lv.append(b); }
    box.append(lv);
  }
  const h = el('div', 'sect'); h.append(el('h4', null, 'Pick three platoons')); box.append(h);
  const row = el('div', 'draftrow');
  for (const t of offer) row.append(draftCard(R.TYPES[t], b => {
    if (chosen.has(t)) chosen.delete(t); else if (chosen.size < 3) chosen.add(t); else { FO.toast('Three. Tap one to put it back.'); return; }
    b.setAttribute('aria-pressed', String(chosen.has(t))); go.disabled = chosen.size !== 3; go.textContent = chosen.size === 3 ? 'Begin' : `Pick ${3 - chosen.size}`;
  }));
  go.addEventListener('click', () => { R.begin(offer.filter(t => chosen.has(t)), runSeed); runSeed = 0; if (FO.relics && FO.relics.offer()) again(); else startBattleOfRun(); FO.audio.play('click'); });      // (a relic to choose first: the camp)
  const foot = el('div', 'row marchrow'); foot.append(go); box.append(row, foot);
}
// On the field in a run: put the chosen platoon down where the field was tapped (or move it there).
function placePlatoon(w) {
  const i = ui.sel.id, st = FO.run.state; if (!st || !st.platoons[i]) return;
  pushUndo();
  if (!FO.run.place(i, w.x, w.y)) { undo.pop(); undoTrim(); FO.toast(FO.lv.inZone(w.x, w.y) ? 'No room for the whole platoon there' : 'Platoons go inside your zone'); return; }
  FO.audio.play('place');
  const next = st.platoons.findIndex((p, k) => p.n > 0 && !FO.run.placed(k)); if (next >= 0) ui.sel = { kind: 'platoon', id: next };       // on to the next one still waiting
  lastLevelBar = ''; renderCards(); syncUI();
}
// One dialog, two lists: the run, and scenarios (ready-made sandbox battlefields). Each opens from its own menu button.
let battlesView = FO.fine ? 'scenarios' : 'run';
function buildBattles(viewName) {
  if (viewName) battlesView = FO.fine ? 'scenarios' : viewName;
  const box = $('battles'); box.innerHTML = '';
  const x = el('button', 'round close', '×'); x.setAttribute('aria-label', 'Close'); x.addEventListener('click', () => togglePop('battles', false));
  if (battlesView === 'run') { box.append(x); runView(box); return; }
  if (FO.fine?.atlas) return scenarioGallery(box, x);
  const grid = el('div', 'scgrid');
  box.append(x, el('p', 'lead', FO.fine ? 'Scenarios' : 'Ready-made battlefields for the sandbox. Press Fight, or repaint them into something of your own.'));
  for (const sc of FO.scenarios) grid.append(scenarioCard(sc));
  box.append(grid);
}
function openBattles(viewName) { if (biomes) return; buildBattles(viewName); togglePop('battles', true); }
FO.openBattles = openBattles;      // (the browser tests redraw the run page with it)

/* ---------- levels: in and out, and the bar that shows the budget ---------- */
function enterLevel(def) {
  if (world.mode !== 'edit') FO.resetBattle();
  undo.length = 0;
  FO.lv.start(def);
  ui.team = FO.lv.ME; ui.erase = ui.recolor = false; syncTool();
  ui.sel = { kind: FO.units[def.roster[0]] ? 'unit' : 'prop', id: def.roster[0] }; ui.lvTab = 'fighters';
  if (def.run) { const st = FO.run.state; ui.sel = { kind: 'platoon', id: Math.max(0, st.platoons.findIndex(p => p.n > 0)) }; ui.lvTab = 'platoons'; if (FO.flags.lineup !== false) FO.run.lineUp(); }      // (the army arrives lined up; tap a platoon, then the field, to move it)
  renderTabs(); renderCards(); renderInfo();
  closePops(); fitView(); syncUI();
  FO.toast(def.blurb, 6500);          // the briefing: the list hides it on a phone
}
function exitLevel(showList) {
  if (!FO.playing) return;
  if (world.mode !== 'edit') FO.resetBattle();
  FO.lv.leave(); undo.length = 0;
  ui.sel = { kind: 'unit', id: 'peasant' }; ui.lvTab = 'fighters'; if (!FO.categories.some(c => c.id === ui.tab)) ui.tab = 'people';
  renderTabs(); renderCards(); renderInfo(); fitView(); syncUI();
  if (showList) openBattles('run');
}
let lastLevelBar = '';
function syncLevel() {
  const L = FO.playing, bar = $('levelBar');
  $('app').classList.toggle('level', !!L);
  bar.classList.toggle('hidden', !L);
  if (!L) { lastLevelBar = ''; return; }
  const d = L.def, spent = FO.lv.spent(), left = d.budget - spent, tier = spent <= d.gold ? 3 : spent <= d.silver ? 2 : 1;
  const key = d.id + '|' + spent + '|' + world.mode + (d.run ? '|' + world.units.length : '');
  if (key === lastLevelBar) return; lastLevelBar = key;
  $('levelName').textContent = d.run ? `Battle ${d.battle} of ${FO.run.BATTLES} · ${d.name}` : d.name;
  $('levelPar').hidden = !!d.run; if (d.run) $('levelPar').innerHTML = '';
  if (d.run) { const st = FO.run.state, fit = st ? st.platoons.filter(p => p.n > 0).length : 0, on = st ? st.platoons.filter((p, i) => FO.run.placed(i)).length : 0;
    $('levelPts').classList.remove('none'); $('levelPts').textContent = world.mode === 'edit' ? `${on} of ${fit} platoons placed` : d.kind === 'boss' ? 'The boss' : d.kind === 'elite' ? 'A hard one' : ''; return; }
  $('levelPts').innerHTML = `<b>${left}</b><u> of ${d.budget}</u> points left` + (d.each ? `<i>${d.each === 1 ? 'one of each' : 'up to ' + d.each + ' of each'}</i>` : '');
  $('levelPts').classList.toggle('none', left < Math.min(...d.roster.map(id => FO.units[id] ? FO.units[id].cost : 1e9)));
  if (!d.run) $('levelPar').innerHTML = `<span class="${spent && tier >= 2 ? 'on' : ''}">★★ <u>spend </u>${d.silver}<u> or less</u></span><span class="${spent && tier >= 3 ? 'on' : ''}">★★★ ${d.gold}<u> or less</u></span>`;
  document.querySelectorAll('#cards .unitcard').forEach(c => { const u = c.dataset.kind === 'unit' ? FO.units[c.dataset.id] : c.dataset.kind === 'prop' ? FO.props[c.dataset.id] : null; if (u) c.classList.toggle('broke', (u.cost || 0) > left || FO.lv.usedUp(u)); });
}
const POPS = ['biomePop', 'battles', 'help', 'brushPop', 'menuPop', 'info', 'clearPop', 'mapPop'];
const ANCHOR = { brushPop: 'brushBtn', info: 'selBtn' }, POP_BTN = { biomePop: 'biomeBtn', brushPop: 'brushBtn', menuPop: 'menuBtn', info: 'selBtn', mapPop: 'mapTag' };
function closePops() { for (const id of POPS) togglePop(id, false); }
function togglePop(id, show) {
  const p = $(id), on = show == null ? p.classList.contains('hidden') : show;
  for (const other of POPS) if (other !== id) $(other).classList.add('hidden');
  p.classList.toggle('hidden', !on);
  const anchor = ANCHOR[id];
  if (on && anchor) {            // these open just above the dock, lined up with their button
    const a = $(anchor).getBoundingClientRect(), box = $('arena').getBoundingClientRect(), dock = $('dock').getBoundingClientRect();
    if (a.bottom < dock.top - 8) {     // the button floats beside the field (wide screens): open next to it
      p.style.bottom = 'auto'; p.style.top = FO.clamp(a.top - box.top - 8, 8, Math.max(8, box.height - p.offsetHeight - 8)) + 'px';
      p.style.left = (a.right - box.left + 12) + 'px';
    } else {
      p.style.top = 'auto'; p.style.bottom = (box.bottom - dock.top + 8) + 'px';
      p.style.left = FO.clamp(a.left - box.left, 8, Math.max(8, box.width - p.offsetWidth - 8)) + 'px';
    }
  }
  for (const [pop, btn] of Object.entries(POP_BTN)) $(btn).setAttribute('aria-expanded', String(!$(pop).classList.contains('hidden')));
}

function syncUI() {
  if (FO.march?.active) return;
  $('marchBtn').disabled = !FO.home && world.mode !== 'edit';
  if (biomes) syncBiome();
  syncMapTag();
  const f = $('fightBtn'), m = world.mode;
  const runOver = m === 'over' && FO.playing && FO.playing.def.run && !(FO.run.last && FO.run.last.stalemate);
  f.textContent = m === 'edit' ? 'Fight!' : m === 'running' ? 'Pause' : m === 'paused' ? 'Resume' : runOver ? 'Onward' : 'Again!';
  if (FO.fine) {
    f.textContent = f.textContent.replace('!', '');
    $('stepTime').disabled = m !== 'paused';
  }
  f.classList.toggle('running', m === 'running');
  f.classList.toggle('again', m === 'over');
  f.classList.toggle('idle', m === 'edit' && world.units.length > 0);
  $('resetBtn').disabled = !world.snap;
  $('balanceBtn').disabled = $('railBalance').disabled = world.fightMode === 'ffa' || m === 'running' || m === 'paused';
  $('genBtn').disabled = m === 'running' || m === 'paused';
  $('app').classList.toggle('fighting', m === 'running' || m === 'paused');     // no Scenarios / Random mid-fight
  $('railDouble').disabled = $('doubleBtn').disabled = m === 'running' || m === 'paused';
  $('undoBtn').disabled = m !== 'edit' || !undo.length;
  for (const id of Object.values(MODE_BTNS)) $(id).disabled = m !== 'edit';
  const dock = $('dock'), battle = m !== 'edit';
  if (dock.classList.contains('battle') !== battle) {       // the toybox folds away when a fight starts and comes back afterwards
    dock.classList.toggle('battle', battle); setDock(!battle);
    if (battle) for (const id of ['brushPop', 'info']) togglePop(id, false);
  }
  syncModeBtns();
  syncLevel();
  if (m !== 'over') $('results').classList.add('hidden');
  updateTally(true);
}
FO.syncUI = syncUI;

let lastFit = null;
function setDock(open) {
  if (FO.fine && open) stopWatching();
  const dock = $('dock'), untouched = lastFit && lastFit.x === view.cam.x && lastFit.y === view.cam.y && lastFit.z === view.cam.z;
  dock.classList.toggle('shut', !open); $('dockToggle').setAttribute('aria-expanded', String(open)); $('dockToggle').textContent = FO.fine ? (open ? 'Hide' : 'Roster') : open ? 'Hide toybox' : 'Toybox';
  requestAnimationFrame(syncStrip);
  if (untouched || !lastFit) fitView();                     // re-frame the field, unless the view has been moved by hand
}
// In a run there is no second go: a wave that has been fought can't be fought again, and a fight can't be walked away from.
function runLocked() {
  const L = FO.playing; if (!L || !L.def.run) return false;
  if (world.mode === 'over' && !(FO.run.last && FO.run.last.stalemate)) { FO.toast('That wave is done. Carry on from the results.'); return true; }
  return false;
}
function fight() {
  if (world.mode === 'over' && FO.playing && FO.playing.def.run && !(FO.run.last && FO.run.last.stalemate)) { exitLevel(true); return; }
  if (runLocked()) return;
  FO.audio.unlock();
  const m = world.mode;
  if (m === 'edit') {
    const r = FO.startBattle();
    if (r === 'empty') FO.toast('Paint some fighters first');
    else if (r === 'one-team') FO.toast(FO.playing ? 'Place some fighters in your zone first' : 'Only one team so far. Pick another colour and paint an enemy.');
    else if (r === 'ffa-one') FO.toast('A free-for-all needs at least two fighters');
    else if (r === 'units-one') FO.toast('Units mode needs at least two different kinds of fighter');
  } else if (m === 'running') world.mode = 'paused';
  else if (m === 'paused') world.mode = 'running';
  else if (m === 'over') { const mode = world.snapMode; FO.resetBattle(); FO.setMode(mode); FO.startBattle(); }
  syncUI();
}
// Balance and Generate work on the painted field, so a finished battle is put back first.
function toEdit() { if (world.mode !== 'edit') { const mode = world.snapMode; FO.resetBattle(); FO.setMode(mode); } }
ui.toEdit = () => { toEdit(); syncUI(); };
function balance() {
  if (FO.playing) return;
  toEdit();
  if (world.fightMode === 'ffa') { FO.toast('Free-for-all has no sides to balance'); return; }
  const before = world.snapshot(), r = FO.balance();
  if (r.err === 'one') { FO.toast(world.fightMode === 'units' ? 'Paint at least two kinds of fighter first' : 'Paint at least two teams first'); return; }
  undo.push(before); if (undo.length > 40) undo.shift();
  const fmt = s => (world.fightMode === 'units' ? FO.units[s.key].name : FO.teams[s.team].name) + ' ' + s.after.toLocaleString();
  FO.toast(r.added || r.removed ? `Balanced: ${r.sides.map(fmt).join(' · ')} points` : 'Already as even as it gets');
  FO.audio.play('place'); syncUI();
}
function double() {
  if (FO.playing) return;
  toEdit();
  if (!world.units.length) { FO.toast('Paint some fighters first'); return; }
  pushUndo();
  const r = FO.multiply();
  if (!r.added) { undo.pop(); FO.toast('No room for any more fighters'); return; }
  FO.toast(r.capped ? `Added ${r.added}: that’s as many fighters as the field holds`
    : r.added < r.before * 0.97 ? `Added ${r.added} of ${r.before}: the rest had no room nearby` : `Doubled: ${r.before} → ${r.before + r.added} fighters`);
  FO.audio.play('place'); syncUI();
}
// Random: a new map from a random seed (or from the one given). Whatever stands on the field stays, moved off anything
// the new map puts solid or burning under it; the barrels and traps the last map brought go with that map.
function generate(seed) {
  if (FO.playing) return;
  toEdit();
  if (world.TC * T !== FO.FIELD[0] || world.TR * T !== FO.FIELD[1]) { FO.clearField(); world.resize(...FO.FIELD); undo.length = 0; }   // (a scenario left another size)
  pushUndo();
  const m = FO.mapgen.make(seed == null ? FO.mapgen.randomSeed() : seed);
  world.props = world.props.filter(p => !p.fromMap);
  const had = world.props.length;
  FO.mapgen.apply(m);
  world.props.forEach((p, i) => { if (i >= had) p.fromMap = true; });
  world.props = world.props.filter(p => p.fromMap || world.fits(p.x, p.y, p.def.r * 0.8));
  const lost = settle();
  FO.toast(m.desc + (lost ? ` ${lost} fighter${lost > 1 ? 's' : ''} had nowhere to stand.` : ''), 4200);
  FO.audio.play('place'); fitView(); syncUI(); syncMapTag();
}
// Fighters the new ground put inside rock or lava step to the nearest place they can stand. Returns how many found none.
function settle() {
  const standOn = u => u.def.flying || (world.fits(u.x, u.y, u.def.r * 0.95) && !(world.terrainAt(u.x, u.y) || {}).hazard);
  const bad = world.units.filter(u => u.alive && !standOn(u));
  if (!bad.length) return 0;
  world.units = world.units.filter(u => bad.indexOf(u) < 0); world.rebuildGrid();
  let lost = 0;
  for (const u of bad) {
    const tx = Math.floor(u.x / T), ty = Math.floor(u.y / T); let spot = null;
    for (let k = 0; k <= 16 && !spot; k++) {
      const ring = [];
      for (let y = ty - k; y <= ty + k; y++) for (let x = tx - k; x <= tx + k; x++) if (Math.max(Math.abs(x - tx), Math.abs(y - ty)) === k) ring.push([(x + 0.5) * T, (y + 0.5) * T]);
      ring.sort((a, b) => Math.hypot(a[0] - u.x, a[1] - u.y) - Math.hypot(b[0] - u.x, b[1] - u.y));
      spot = ring.find(([x, y]) => FO.canPlace(u.def, x, y));
    }
    if (spot) { u.x = spot[0]; u.y = spot[1]; world.units.push(u); world.gridAdd(u); } else lost++;
  }
  world.rebuildGrid();
  return lost;
}

/* ---------- sandbox biomes ---------- */
function syncBiome() {
  const btn=$('biomeBtn'), id=biomes.selected();
  const name=biomes.list.find(b=>b.id===id)?.name || world.ground?.info?.name;
  btn.title=name ? 'Biomes · '+name : 'Biomes';
  btn.querySelector('span').textContent=name || 'Change the landscape';
  btn.disabled=world.mode!=='edit';
  if (btn.disabled && !$('biomePop').classList.contains('hidden')) togglePop('biomePop',false);
  $('biomeOriginal').hidden=!world.ground?.original;
  for (const button of $('biomeChoices').children)
    button.setAttribute('aria-pressed',String(id===button.dataset.biome));
}
function closeBiomes() {
  togglePop('biomePop',false);
  $(WIDE.matches?'biomeBtn':'menuBtn').focus({preventScroll:true});
}
function changeBiome(id) {
  if (world.mode!=='edit' || FO.playing) return;
  if (id!==biomes.selected() || !id) {
    pushUndo();
    biomes.set(id);
    syncUI();
    FO.audio.play('click');
  }
  closeBiomes();
}
function openBiomes() {
  if (world.mode!=='edit' || FO.playing) return;
  const grid=$('biomeChoices');
  if (!grid.childElementCount) for (const {id,name,thumb} of biomes.list) {
    const b=el('button');
    b.dataset.biome=id;
    b.style.backgroundPosition=thumb%4*100/3+'% '+Math.floor(thumb/4)*50+'%';
    b.append(el('b',null,name));
    b.onclick=()=>changeBiome(id);
    grid.append(b);
  }
  closeDrawer();
  syncBiome();
  togglePop('biomePop',true);
  (grid.querySelector('[aria-pressed=true]') || grid.firstChild).focus({preventScroll:true});
}
$('biomeBtn').onclick=()=>{
  if ($('biomePop').classList.contains('hidden')) openBiomes();
  else closeBiomes();
};
$('biomeClose').onclick=closeBiomes;
$('biomeOriginal').onclick=()=>changeBiome(null);

/* ---------- the map's name tag ---------- */
// A generated map's name sits on the top edge of the board, and opens its description and seed.
let tagAt = ''; const WIDE = window.matchMedia('(min-width:1100px)');
function syncMapTag() {
  const info = world.ground && world.ground.info, show = !!info && world.mode === 'edit';
  $('mapTag').classList.toggle('hidden', !show);
  if (!show) { if (!$('mapPop').classList.contains('hidden')) togglePop('mapPop', false); return; }
  $('mapName').textContent = info.name; $('mapCode').textContent = info.code;
  $('mpName').textContent = info.name; $('mpDesc').textContent = info.desc; $('mpCode').textContent = info.code;
  const sandbox = !FO.playing;
  $('mpForm').hidden = $('mpNew').hidden = !sandbox;
  tagAt = '';
}
function placeMapTag() {
  const tag = $('mapTag'); if (tag.classList.contains('hidden')) return;
  const c = view.cam, top = (0 - c.y) * c.z, left = (W / 2 - c.x) * c.z, wide = WIDE.matches;
  const y = Math.round(Math.max(wide ? 62 : 50, top - 14)), x = Math.round(FO.clamp(left, 90, view.vw - 90));
  const key = x + ',' + y; if (key === tagAt) return; tagAt = key;
  tag.style.top = y + 'px'; tag.style.left = x + 'px';
  if (!$('mapPop').classList.contains('hidden')) placeMapPop();
}
function placeMapPop() {
  const p = $('mapPop'), t = $('mapTag').getBoundingClientRect(), box = $('arena').getBoundingClientRect();
  p.style.top = (t.bottom - box.top + 8) + 'px';
  p.style.left = FO.clamp(t.left + t.width / 2 - box.left - p.offsetWidth / 2, 8, Math.max(8, box.width - p.offsetWidth - 8)) + 'px';
}
FO.placeMapTag = placeMapTag;
for (const ev of ['map', 'reset', 'scenario', 'start']) FO.on(ev, () => setTimeout(syncMapTag));
$('mapTag').addEventListener('click', () => { togglePop('mapPop'); if (!$('mapPop').classList.contains('hidden')) placeMapPop(); });
$('mpCopy').addEventListener('click', () => {
  const code = world.ground && world.ground.info ? world.ground.info.code : '';
  const done = () => FO.toast(`Seed ${code} copied`);
  try { navigator.clipboard.writeText(code).then(done, () => FO.toast(`The seed is ${code}`)); } catch (e) { FO.toast(`The seed is ${code}`); }
});
$('mpForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('mpSeed').value.trim(); if (!v) { $('mpSeed').focus(); return; }
  $('mpSeed').value = ''; $('mpSeed').blur(); togglePop('mapPop', false); generate(FO.mapgen.parse(v));
});
$('mpNew').addEventListener('click', () => { togglePop('mapPop', false); generate(); });
function reset() {
  if (runLocked()) return;
  if (FO.playing && FO.playing.def.run && (world.mode === 'running' || world.mode === 'paused')) { FO.toast('No retreat in a run: this fight is to the finish'); return; }
  const mode = world.snapMode; if (FO.resetBattle()) { FO.setMode(mode); syncUI(); } }
const clearQText = $('clearQ').textContent;
// Clear asks first, in a small popup beside the button that was pressed (or near the top on narrow screens).
function askClear(btn) {
  if (FO.playing ? !world.units.some(u => u.team === FO.lv.ME) : !world.units.length && !world.props.length && !world.tiles.some(t => t)) { closePops(); FO.toast(FO.playing ? 'You have nobody on the field yet' : 'The field is already empty'); return; }
  $('clearQ').textContent = FO.playing ? 'Take all your fighters back?' : clearQText;
  togglePop('clearPop', true);
  const p = $('clearPop'), box = $('arena').getBoundingClientRect(), b = btn.getBoundingClientRect();
  if (btn.offsetParent && b.width && btn.id === 'railClear') { p.style.left = (b.right - box.left + 12) + 'px'; p.style.top = (b.top - box.top + b.height / 2 - p.offsetHeight / 2) + 'px'; p.style.transform = 'none'; }
  else { p.style.left = '50%'; p.style.top = '64px'; p.style.transform = 'translateX(-50%)'; }
  $('clearNo').focus();
}
function clearAll() {
  if (FO.playing) { if (world.mode !== 'edit') return; pushUndo(); FO.lv.clearMine(); undoTrim(); syncUI(); return; }      // in a level only your own side goes
  if (world.mode === 'edit') pushUndo();
  const chosen=biomes && world.ground?.biome;
  FO.clearField();
  if (chosen) biomes.set(chosen,false);
  undoTrim(); syncUI();
}

/* ---------- undo ---------- */
const undo = [];
FO.on('field', () => {
  if (FO.march?.active) return; // the editor and its undo history resume at their original size
  undo.length = 0; world.snap = null; if (view.vw) fitView();
});
function pushUndo() { if (world.mode !== 'edit') return; undo.push(world.snapshot()); if (undo.length > 40) undo.shift(); $('undoBtn').disabled = false; }
function undoTrim() { $('undoBtn').disabled = world.mode !== 'edit' || !undo.length; }
function doUndo() {
  if (world.mode !== 'edit' || !undo.length) return;
  world.restore(undo.pop()); undoTrim(); syncUI();
}

/* =====================================================================
   TALLY + RESULTS
   ===================================================================== */
let lastTally = '';
function spriteURL(def, team) { const s = FO.portrait(def, team); if (!s._url) s._url = s.toDataURL(); return s._url; }
function updateTallyUnits(force) {
  const battle = world.mode !== 'edit', by = new Map();
  for (const u of world.units) if (u.alive) {
    const d = battle ? FO.units[FO.kindOf(u)] || u.def : u.def;
    const e = by.get(d) || { def: d, team: u.team, n: 0, pts: 0 }; e.n++; e.pts += u.def.cost; by.set(d, e);
  }
  if (battle) for (const id in world.typeStats) { const s = world.typeStats[id]; if (s.start && !by.has(s.def)) by.set(s.def, { def: s.def, team: s.team, n: 0, pts: 0 }); }
  const list = [...by.values()].sort((a, b) => b.n - a.n || b.pts - a.pts);
  let html = battle ? `<div class="clock">${fmtTime(world.time)}</div>` : '';
  list.slice(0, 7).forEach(e => {
    const start = battle && world.typeStats[e.def.id] ? world.typeStats[e.def.id].start : 0;
    html += `<div class="tchip${battle && !e.n ? ' out' : ''}" title="${e.def.name.replace(/"/g, '')}"><img alt="" src="${spriteURL(e.def, e.team)}"><b>${e.n}</b>` +
      (battle ? `<small>of ${Math.max(start, e.n)}</small>` : `<small>${e.pts.toLocaleString()} pts</small>`) + '</div>';
  });
  if (list.length > 7) html += `<div class="tchip more">+${list.length - 7} more kinds</div>`;
  if (html !== lastTally || force) { $('tally').innerHTML = html; lastTally = html; }
}
function updateTally(force) {
  if (FO.fine) $('tally').classList.toggle('byKind', world.fightMode === 'units');
  if (FO.fine && (world.fightMode !== 'teams' || world.mode !== 'running' && world.mode !== 'paused')) $('tally').classList.remove('duel');
  if (world.fightMode === 'units') return updateTallyUnits(force);
  const counts = FO.teams.map(() => 0), value = FO.teams.map(() => 0);
  for (const u of world.units) if (u.alive) { counts[u.team]++; value[u.team] += u.def.cost; }
  const battle = world.mode !== 'edit';
  let html = battle ? `<div class="clock">${fmtTime(world.time)}</div>` : '';
  if (FO.fine && battle && world.mode !== 'over' && world.fightMode === 'teams') {
    const sides = FO.teams.map((_,i)=>i).filter(i=>counts[i] || world.teamStats[i].start);
    if (sides.length !== 2) $('tally').classList.remove('duel');
    if (sides.length === 2) {
      const tally = $('tally'), hp = counts.map(()=>0);
      for (const u of world.units) if (u.alive) hp[u.team] += Math.max(0,u.hp);
      tally.classList.add('duel');
      // Keep the portraits and health meters mounted while the clock,
      // life totals and unit counts change. Replacing them drops the hit trail.
      const key = 'armies:' + sides.join(',');
      if (key !== lastTally) {
        html = '<div class="clock"></div>';
        for (const i of sides) {
          const team = FO.teams[i], leader = FO.fine.director.leader(i);
          const portrait = leader ? '<img alt="" src="'+spriteURL(leader,i)+'">' : '';
          html += '<div class="armyPennon" style="--side:'+team.color+'">'+portrait+
            '<b></b><div class="armyLine"><i></i></div></div>';
        }
        tally.innerHTML = html; lastTally = key;
      }
      const clock = tally.firstElementChild, time = fmtTime(world.time);
      if (clock.textContent !== time) clock.textContent = time;
      sides.forEach((i,j) => {
        const pennon = tally.children[j+1], line = pennon.lastElementChild, count = line.previousElementSibling;
        if (count.textContent !== String(counts[i])) count.textContent = counts[i];
        line.title = Math.ceil(hp[i])+' HP';
        const share = Math.min(100,hp[i]*100/Math.max(1,FO.fine.director.hp(i)));
        pennon.style.setProperty('--remaining', share+'%');
      });
      return;
    }
  }
  FO.teams.forEach((tm, i) => {
    const start = battle ? world.teamStats[i].start : 0;
    if (!counts[i] && !start) return;
    const meter = FO.fine ? ' style="--side:' + tm.color + ';--left:' + (battle ? Math.min(100, counts[i]*100/Math.max(1,start)) : 100) + '%"' : '';
    html += `<div class="tchip${battle && !counts[i] ? ' out' : ''}"${meter}><span class="dot" style="background:${tm.color}"></span><b>${counts[i]}</b>` +
      (battle ? `<small>of ${Math.max(start, counts[i])}</small>` : `<small>${value[i].toLocaleString()} pts</small>`) + '</div>';
  });
  if (html !== lastTally || force) { $('tally').innerHTML = html; lastTally = html; }
}
FO.updateTally = updateTally;

/* ---------- end-of-battle statistics ---------- */
const LINE = FO.fine ? FO.teams.map(t => t.color) : ['#ef4444', '#3b6cf6', '#1faa66', '#c48600'];      // team colours, gold darkened to read on white
const SVGNS = 'http://www.w3.org/2000/svg';
const sv = (tag, attrs, text) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; };
const sideName = i => FO.playing ? (i === FO.lv.ME ? 'You' : 'Enemy') : FO.teams[i].name;      // in a level the sides are you and the enemy, not colours
const named = w => `${w.def.name} (${FO.playing ? (w.team === FO.lv.ME ? 'yours' : 'enemy') : FO.teams[w.team].name})`;
const num = n => Math.round(n).toLocaleString();
let chartView = 'count';

// Line chart of strength over the battle, three ways: head count, share of the starting army, points.
// One line per team in a team battle, one per kind of fighter in a units battle, one for everybody in a free-for-all.
const KIND_LINE = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'];      // checked for colour-blind separation; never cycled
const OTHER_LINE = '#8a8f9c';
let kindColor = {};                                  // def id → line colour, for the table under the chart
function chartSeries(r, S) {
  const sum = a => a.reduce((x, y) => x + y, 0);
  if (r.mode === 'teams') return FO.teams.map((tm, i) => ({ name: sideName(i), color: LINE[i], raw: (s, pts) => (pts ? s.p : s.c)[i] })).filter(q => S.some(s => q.raw(s, false) > 0));
  if (r.mode !== 'units' || !S[0].k) return [{ name: 'Everyone', color: FO.fine ? '#ffda85' : '#1c1d22', raw: (s, pts) => sum(pts ? s.p : s.c) }];
  // Which kinds get a line of their own: whoever is left at the end, then the biggest armies, counting both heads and
  // points so a crowd of peasants and a pair of gorillas both make it. That order also fixes each kind's colour.
  const peak = {}, last = S[S.length - 1].k;
  for (const s of S) for (const id in s.k) { const e = peak[id] || (peak[id] = [0, 0]); e[0] = Math.max(e[0], s.k[id][0]); e[1] = Math.max(e[1], s.k[id][1]); }
  const tot = [1, 1]; for (const id in peak) { tot[0] += peak[id][0]; tot[1] += peak[id][1]; }
  const weight = id => (last[id] ? 10 : 0) + peak[id][0] / tot[0] + peak[id][1] / tot[1];
  const ids = Object.keys(peak).sort((a, b) => weight(b) - weight(a));
  const shown = ids.length > KIND_LINE.length ? ids.slice(0, KIND_LINE.length - 1) : ids, rest = ids.slice(shown.length);
  const at = (s, id, pts) => (s.k[id] || [0, 0])[pts ? 1 : 0];
  const out = shown.map((id, i) => { kindColor[id] = KIND_LINE[i]; return { name: FO.units[id] ? FO.units[id].name : id, def: FO.units[id], color: KIND_LINE[i], raw: (s, pts) => at(s, id, pts) }; });
  if (rest.length) out.push({ name: `${rest.length} other kinds`, color: OTHER_LINE, raw: (s, pts) => rest.reduce((x, id) => x + at(s, id, pts), 0) });
  return out;
}
function strengthChart(r) {
  const S = world.stats.samples; if (S.length < 3) return null;
  kindColor = {};
  const series = chartSeries(r, S), many = series.length > 4;
  // "% of start" is measured from the first moment a line has anybody at all, so kinds that turn up mid-battle still read
  for (const q of series) { const f = S.find(s => q.raw(s, false) > 0); q.base = f ? q.raw(f, false) : 0; }
  const VIEWS = [['count', 'Fighters'], ['share', '% of start'], ['points', 'Strength']];
  const val = (s, q, v) => v === 'share' ? (q.base ? q.raw(s, false) / q.base * 100 : 0) : q.raw(s, v === 'points');
  const fmt = (x, v) => v === 'share' ? Math.round(x) + '%' : num(x);
  const wrap = el('div', 'chart'), head = el('div', 'charthead'), seg = el('div', 'seg small'), legend = el('div', 'legend'), plot = el('div', 'plot'), tip = el('div', 'tip hidden');
  seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Strength measure');
  head.append(el('b', null, 'Strength left'), seg);
  if (series.length > 1) for (const q of series) { const k = el('span'), d = el('i'); d.style.background = q.color; k.append(d, document.createTextNode(q.name)); legend.append(k); }
  wrap.append(head, legend, plot);
  const Wd = 420, Ht = 132, L = 6, R = 44, Tp = 8, B = 18, tEnd = S[S.length - 1].t || 1;
  const X = t => L + t / tEnd * (Wd - L - R);
  function draw() {
    const v = chartView;
    for (const b of seg.children) b.classList.toggle('on', b.dataset.v === v);
    let max = 1; for (const s of S) for (const q of series) max = Math.max(max, val(s, q, v));
    if (v === 'share') max = Math.max(100, max);
    const Y = x => Tp + (1 - x / max) * (Ht - Tp - B);
    const svg = sv('svg', { viewBox: `0 0 ${Wd} ${Ht}`, role: 'img', 'aria-label': `${VIEWS.find(a => a[0] === v)[1]} left over time` });
    svg.append(sv('line', { x1: L, x2: Wd - R, y1: Y(max), y2: Y(max), class: 'grid' }), sv('line', { x1: L, x2: Wd - R, y1: Y(0), y2: Y(0), class: 'axis' }));
    if (v === 'share' && max > 100) svg.append(sv('line', { x1: L, x2: Wd - R, y1: Y(100), y2: Y(100), class: 'grid' }));
    svg.append(sv('text', { x: L, y: Ht - 4, class: 'tick' }, '0:00'), sv('text', { x: Wd - R, y: Ht - 4, class: 'tick', 'text-anchor': 'end' }, fmtTime(tEnd)),
      sv('text', { x: L + 2, y: Y(max) + 11, class: 'tick' }, fmt(max, v)));
    const ends = [];
    for (const q of series) {
      svg.append(sv('polyline', { points: S.map(s => X(s.t).toFixed(1) + ',' + Y(val(s, q, v)).toFixed(1)).join(' '), fill: 'none', stroke: q.color, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
      const last = val(S[S.length - 1], q, v);
      if (many && last <= 0) continue;                  // with many lines, only the survivors get an end marker and a number
      svg.append(sv('circle', { cx: X(tEnd), cy: Y(last), r: 4, fill: q.color, stroke: '#fff', 'stroke-width': 2 }));
      ends.push({ y: Y(last), text: fmt(last, v) });
    }
    ends.sort((a, b) => a.y - b.y);                     // end labels: nudge apart so they never overlap
    for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 12) ends[k].y = ends[k - 1].y + 12;
    for (let k = ends.length - 1; k >= 0; k--) { const cap = Ht - B - (ends.length - 1 - k) * 12; if (ends[k].y > cap) ends[k].y = cap; }
    for (const e of ends) svg.append(sv('text', { x: X(tEnd) + 8, y: e.y + 4, class: 'endlbl' }, e.text));
    const cross = sv('line', { y1: Tp, y2: Ht - B, class: 'cross', visibility: 'hidden' }); svg.append(cross);
    const move = e => {
      const b = svg.getBoundingClientRect(), t = Math.max(0, Math.min(tEnd, ((e.clientX - b.left) / b.width * Wd - L) / (Wd - L - R) * tEnd));
      let s = S[0]; for (const q of S) if (Math.abs(q.t - t) < Math.abs(s.t - t)) s = q;
      cross.setAttribute('x1', X(s.t)); cross.setAttribute('x2', X(s.t)); cross.setAttribute('visibility', 'visible');
      tip.innerHTML = ''; tip.append(el('b', null, fmtTime(s.t)));
      const rows = series.map(q => [val(s, q, v), q]);
      if (many) rows.sort((x, y) => y[0] - x[0]);       // biggest first, and nobody who has nothing left
      for (const [x, q] of rows) { if (many && x <= 0) continue; const row = el('span'), d = el('i'); d.style.background = q.color; row.append(d, document.createTextNode(`${q.name} ${fmt(x, v)}`)); tip.append(row); }
      tip.classList.remove('hidden');
      const px = X(s.t) / Wd * b.width; tip.style.left = Math.max(0, Math.min(b.width - tip.offsetWidth, px < b.width / 2 ? px + 10 : px - tip.offsetWidth - 10)) + 'px';
    };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move);
    svg.addEventListener('pointerleave', () => { cross.setAttribute('visibility', 'hidden'); tip.classList.add('hidden'); });
    plot.innerHTML = ''; plot.append(svg, tip);
  }
  for (const [v, label] of VIEWS) { const b = el('button', null, label); b.type = 'button'; b.dataset.v = v; b.addEventListener('click', () => { chartView = v; draw(); }); seg.append(b); }
  draw();
  return wrap;
}

// Awards, running totals and a per-fighter table, tucked under the scoreboard.
function moreStats(r, alive) {
  const s = world.stats, everyone = world.units.concat(world.fallen || []), out = el('div', 'more');
  const awards = el('div', 'awards');
  const award = (label, who, line) => { const a = el('div', 'award'), t = el('div'); t.append(el('span', 'lbl', label), el('b', null, who.def.name), el('span', null, line)); a.append(tokenImg(who.def, who.team), t); awards.append(a); };
  if (s.first) award('FIRST BLOOD', s.first.by, `Dropped ${named(s.first.on)} at ${fmtTime(s.first.t)}`);
  if (s.bigHit && s.bigHit.amount >= 20) award('BIGGEST HIT', s.bigHit.by, `${num(s.bigHit.amount)} damage to ${named(s.bigHit.on)} in one blow`);
  let top = null, tank = null, close = null;
  for (const u of everyone) {
    if (u.kills > 1 && (!top || u.kills > top.kills)) top = u;
    if (u.taken > 0 && (!tank || u.taken > tank.taken)) tank = u;
  }
  for (const u of alive) if (u.hp < u.maxHp * 0.35 && (!close || u.hp / u.maxHp < close.hp / close.maxHp)) close = u;
  if (top && top !== r.mvp) award('MOST KNOCKOUTS', top, `${top.kills} knockouts${top.alive ? '' : ' · fell in battle'}`);
  if (tank) award('PUNCHING BAG', tank, `Soaked up ${num(tank.taken)} damage${tank.alive ? ' and lived' : ''}`);
  if (close) award('CLOSEST CALL', close, `Finished on ${Math.max(1, Math.round(close.hp))} of ${Math.round(close.maxHp)} health`);
  const types = Object.values(world.typeStats).filter(t => t.dmg > 0 && t.def.cost > 0);
  if (types.length > 1) {
    const worth = t => t.dmg / ((t.start + (t.born || 0)) * t.def.cost);
    const best = types.reduce((a, b) => worth(b) > worth(a) ? b : a);
    award('BEST VALUE', best, `${worth(best) >= 10 ? Math.round(worth(best)) : worth(best).toFixed(1)} damage for every point spent`);
  }
  if (awards.children.length) { const d = el('details'); d.append(el('summary', null, `Awards (${awards.children.length})`), awards); out.append(d); }

  const chips = el('div', 'chips');
  const chip = (n, label) => { const c = el('span'); c.append(el('b', null, num(n)), document.createTextNode(' ' + label)); chips.append(c); };
  chip(s.dmg, 'damage dealt');
  if (s.healed >= 1) chip(s.healed, 'healed');
  if (s.shots) chip(s.shots, 'shots fired');
  if (s.born) chip(s.born, 'joined mid-battle');

  const rows = Object.values(world.typeStats).sort((a, b) => (b.dmg || 0) - (a.dmg || 0)).slice(0, 8);
  if (r.mode !== 'units' && rows.length > 1) {
    const d = el('details'), table = el('table', 'score'), head = el('tr');
    d.append(el('summary', null, 'By fighter'));
    ['Fighter', 'Fielded', 'Left', 'Knockouts', 'Damage'].forEach(t => head.append(el('th', null, t)));
    table.append(head);
    for (const t of rows) {
      const tr = el('tr'), name = el('td');
      name.append(tokenImg(t.def, t.team), document.createTextNode(t.def.name));
      tr.append(name, el('td', null, String(t.start + (t.born || 0))), el('td', null, String(alive.filter(u => FO.kindOf(u) === t.def.id).length)), el('td', null, String(t.kills)), el('td', null, num(t.dmg || 0)));
      table.append(tr);
    }
    d.append(table); out.append(d);
  }
  out.append(chips);
  return out;
}

function showResults(r) {
  const box = $('results'); box.innerHTML = '';
  const alive = world.units.filter(u => u.alive);
  let title, sub, color = '#1c1d22';
  if (r.kind === 'stalemate') { title = 'Stalemate'; sub = `Nobody can get at anybody · ${fmtTime(r.time)}`; }
  else if (r.kind === 'wipeout' || !alive.length) { title = 'Nobody wins'; sub = `Mutual destruction in ${fmtTime(r.time)}`; }
  else if (r.mode === 'ffa') {
    const u = alive[0]; color = FO.teams[u.team].dark;
    title = `${u.def.name} wins!`; sub = `Last one standing of ${world.startTotal} · ${fmtTime(r.time)}`;
  } else if (r.mode === 'units') {
    const d = FO.units[FO.kindOf(alive[0])] || alive[0].def, s = world.typeStats[d.id]; color = FO.teams[alive[0].team].dark;
    const many = alive.length > 1, plural = d.plural || (/[sz]$/i.test(d.name) ? d.name : d.name + 's');
    title = many ? `${plural} win!` : `${d.name} wins!`; sub = `${alive.length} of ${Math.max(s ? s.start : 0, alive.length)} still standing · ${fmtTime(r.time)}`;
  } else {
    const t = r.winnerTeam; color = FO.teams[t].dark;
    title = `${FO.teams[t].name} wins!`; sub = `${alive.length} of ${Math.max(world.teamStats[t].start, alive.length)} still standing · ${fmtTime(r.time)}`;
  }
  const L = FO.playing, res = L && L.result;
  if (res) {                                       // a level: did you beat it, and how cheaply
    const d = L.def;
    title = res.win ? 'Victory!' : r.kind === 'stalemate' ? 'Stalemate' : 'Defeated';
    color = res.win ? FO.teams[FO.lv.ME].dark : '#1c1d22';
    sub = res.win ? `Won with ${res.spent} of ${d.budget} points · ${fmtTime(r.time)}` : r.kind === 'stalemate' ? `Nobody can get at anybody. No star for that · ${fmtTime(r.time)}` : `The enemy is still standing · ${fmtTime(r.time)}`;
  }
  if (FO.fine) color = FO.teams.find(t => t.dark === color)?.color || 'var(--ink)';
  const h = el('h2', null, title); h.style.color = color;
  box.append(h);
  const RUN = res && L.def.run ? FO.run.last : null;
  if (RUN) {                                       // a battle of a run: what it cost each platoon, and what it paid
    const w = FO.run.info(RUN.battle);
    h.textContent = RUN.done ? (FO.run.BATTLES > FO.run.PER ? 'Run complete!' : 'Act complete!') : RUN.act ? `Act ${RUN.act} complete` : RUN.win ? `Battle ${RUN.battle} won` : RUN.stalemate ? 'Stalemate' : RUN.again ? `Battle ${RUN.battle} lost` : 'The run ends here';
    box.append(el('p', 'sub', RUN.win ? `${w.name} · ${RUN.standoff ? (RUN.dusk ? '🌙 dusk, theirs were falling faster · ' : '⚖ standoff, more of yours standing · ') : ''}${fmtTime(r.time)} · +${RUN.gold}g${RUN.loot ? ` (🪙${RUN.loot})` : ''}` : RUN.stalemate ? 'Nobody can reach anybody. Set up again.'
      : RUN.again ? `${w.name} · ${RUN.standoff ? (RUN.dusk ? '🌙 dusk, yours were falling faster · ' : '⚖ standoff, more of theirs standing · ') : ''}+${RUN.gold}g · ${'♥'.repeat(RUN.hearts)} left` : `Battle ${RUN.battle}/${FO.run.BATTLES} · ${w.name} · ${fmtTime(r.time)}`));
    const runOver = RUN.done || (!RUN.win && !RUN.again && !RUN.stalemate), ec = runOver && FO.flags.finale !== false ? endCard() : null;
    if (ec) box.append(ec);
    if (mom.feats && mom.feats.length && FO.flags.tales !== false) { const fr = el('div', 'talerow'); for (const id of mom.feats) { const s = el('button', 'stamp', FEATS[id][0]); s.addEventListener('click', () => FO.toast(FEATS[id][1], 3000)); fr.append(s); } box.append(fr); }
    if (RUN.platoons && RUN.platoons.length && FO.flags.blame !== false && RUN.platoons[0].u) box.append(blameTable(RUN.platoons));
    else if (RUN.platoons && RUN.platoons.length) {
      const tb = el('table', 'score runsum'), hd = el('tr'); ['Platoon', 'Went in', 'Still standing'].forEach(t => hd.append(el('th', null, t))); tb.append(hd);
      for (const p of RUN.platoons) { const tr = el('tr'); tr.append(el('td', null, p.name), el('td', null, String(p.before)), el('td', p.after < p.before ? 'loss' : null, String(p.after))); tb.append(tr); }
      box.append(tb);
    }
    if (RUN.win || RUN.stalemate || true) {          // the way on comes first: the charts are below it
      const r2 = el('div', 'row runrow'), go = el('button', 'tool primary', RUN.stalemate ? 'Set up again' : (RUN.win || RUN.again) && !RUN.done ? 'To the camp' : RUN.done ? 'Start another run' : 'Try another run');
      go.addEventListener('click', RUN.stalemate ? reset : () => exitLevel(true)); r2.append(go);
      if (ec) {                                      // a run that is over: a new road, or the same one again
        const same = el('button', 'tool', 'Same road'), seed = FO.run.state.seed; same.addEventListener('click', () => { runSeed = seed; exitLevel(true); });
        go.textContent = 'New road'; if (RUN.done) r2.append(same); else { go.className = 'tool'; same.className = 'tool primary'; r2.prepend(same); }
      }
      box.append(r2);
      const tops = FO.flags.moments !== false ? mom.log.slice().sort((a, b) => b.score - a.score).slice(0, 3) : [];
      if (tops.length) { const mt = el('div', 'momtiles'); for (const m of tops) { const t = el('span', 'momtile'); if (m.a) t.append(tokenImg(m.a.def, m.a.team)); t.append(el('b', null, m.fig)); if (m.b) t.append(tokenImg(m.b.def, m.b.team)); mt.append(t); } box.append(mt); }
    }
  } else if (res) {
    box.append(starRow(res.stars, 'big'));
    const d = L.def, more = res.win && res.stars < 3 ? (res.stars === 1 ? `★★ for winning with ${d.silver} points or less, ★★★ with ${d.gold} or less` : `★★★ for winning with ${d.gold} points or less`) : res.win ? 'Three stars. Nothing left to prove here.' : '';
    box.append(el('p', 'sub', sub));
    if (more) box.append(el('p', 'sub more', more));
  } else box.append(el('p', 'sub', sub));

  FO.fine?.replay.mount(box,tokenImg,fmtTime);
  const drill = false;
  const chart = strengthChart(r); if (chart && !drill) box.append(chart);

  const table = el('table', 'score'), head = el('tr');
  [r.mode === 'units' ? 'Kind' : 'Team', 'Started', 'Left', 'Knockouts'].forEach(t => head.append(el('th', null, t)));
  table.append(head);
  if (r.mode === 'units') {
    const rows = Object.values(world.typeStats).filter(s => s.start).map(s => ({ s, left: alive.filter(u => FO.kindOf(u) === s.def.id).length }))
      .sort((a, b) => b.left - a.left || b.s.kills - a.s.kills || b.s.start - a.s.start);
    if (rows.length > 8) table.classList.add('long');
    for (const { s, left } of rows) {
      const tr = el('tr'), name = el('td'), dot = el('span', 'dot key'); dot.style.background = kindColor[s.def.id] || OTHER_LINE;
      name.append(dot, tokenImg(s.def, s.team), document.createTextNode(s.def.name));
      tr.append(name, el('td', null, String(s.start)), el('td', null, String(left)), el('td', null, String(s.kills)));
      table.append(tr);
    }
  } else FO.teams.forEach((tm, i) => {
    const s = world.teamStats[i]; if (!s.start) return;
    const tr = el('tr'), name = el('td'), dot = el('span', 'dot'); dot.style.background = tm.color;
    name.append(dot, document.createTextNode(sideName(i)));
    tr.append(name, el('td', null, String(s.start)), el('td', null, String(alive.filter(u => u.team === i).length)), el('td', null, String(s.kills)));
    table.append(tr);
  });
  if (!drill) box.append(table);
  const m = r.mvp;
  if (m && m.dmg > 0 && !drill) {
    const row = el('div', 'mvp'), txt = el('div');
    txt.append(el('span', 'lbl', 'MOST VALUABLE FIGHTER'), el('b', null, named(m)),
      el('span', null, `${m.kills} knockout${m.kills === 1 ? '' : 's'} · ${Math.round(m.real != null ? m.real : m.dmg).toLocaleString()} damage${m.alive ? '' : ' · fell in battle'}`));
    row.append(tokenImg(m.def, m.team), txt); box.append(row);
  }
  const extra = drill ? null : moreStats(r, alive); if (extra) box.append(extra);
  if (FO.fine && box.classList.contains('hasReplay')) {
    const mvp=box.querySelector('.mvp'), replay=box.querySelector('.koReplay');
    if (mvp) replay.append(mvp);
  }
  const row = el('div', 'row');
  const again = el('button', 'tool primary', 'Rematch'); again.addEventListener('click', fight); again.title = 'Rematch (Space)'; again.dataset.key = 'Space';
  const edit = el('button', 'tool', res ? 'Change my army' : 'Change the armies'); edit.addEventListener('click', reset); edit.title = 'Back to the field (Esc)'; edit.dataset.key = 'Esc';
  if (RUN) { /* its button is up under the summary */
  } else if (res) {
    const nx = FO.lv.next(L.def), list = el('button', 'tool', 'All levels'); list.addEventListener('click', () => exitLevel(true));
    if (res.win && nx) { const go = el('button', 'tool primary', 'Next level'); go.addEventListener('click', () => { enterLevel(nx); FO.audio.play('click'); }); again.className = 'tool'; row.append(go, edit, again, list); }
    else if (res.win) row.append(edit, again, list);
    else { edit.className = 'tool primary'; again.className = 'tool'; row.append(edit, again, list); }
    if (res.win) edit.textContent = res.stars < 3 ? 'Try for more stars' : 'Change my army';
  } else row.append(again, edit);
  box.append(row);
  box.classList.remove('hidden');
}
FO.on('end', r => {
  if (FO.march?.active) return;
  syncUI();
  if (r.kind === 'win' && !(FO.playing && r.winnerTeam !== FO.lv.ME)) {      // (no confetti for the enemy's win)
    const c = FO.teams[world.units.find(u => u.alive).team].color;
    for (let i = 0; i < 26; i++) FO.fx.dots(FO.rand(60, W - 60), FO.rand(40, H * 0.5), FO.pick([c, '#ffd43b', '#ffffff', c]), 5, 220, 4);
  }
  setTimeout(() => { if (world.result === r) showResults(r); }, 650);
});
FO.on('reset', () => {
  $('results').classList.add('hidden');
  if (FO.fine) $('results').replaceChildren();
});
FO.on('scenario', () => syncUI());

/* =====================================================================
   CAMERA
   ===================================================================== */
function resize() {
  const a = $('arena');
  view.dpr = Math.min(2, window.devicePixelRatio || 1);
  view.vw = a.clientWidth; view.vh = a.clientHeight;
  canvas.width = Math.round(view.vw * view.dpr); canvas.height = Math.round(view.vh * view.dpr);
}
function fitView() {
  if (FO.march?.active) return;
  const wide = window.matchMedia('(min-width:1100px)').matches, top = wide ? 64 : 56, bottom = view.vh - $('dock').offsetTop + 14, side = wide && world.mode === 'edit' ? 78 : 14;
  const z = Math.min((view.vw - side * 2) / W, (view.vh - top - bottom) / H);
  view.cam.z = Math.max(0.12, z);
  view.cam.x = W / 2 - (view.vw / 2) / view.cam.z;
  view.cam.y = H / 2 - ((top + (view.vh - bottom)) / 2) / view.cam.z;
  lastFit = { x: view.cam.x, y: view.cam.y, z: view.cam.z };
}
FO.fitView = fitView;
/* The director (FO.flags.director, ?director=off). On a small screen the fitted field is a strip a quarter of the screen
   high, so during a fight the camera fills the screen's height instead and slides to where the fighting is; with six or
   fewer left it moves in on them. A drag, pinch or wheel takes over for a few seconds. Looks only: the simulation never
   reads the camera, and nothing here rolls a die. */
const dir = { heat: [], on: false, hold: 0 };
FO.on('start', () => { dir.heat.length = 0; dir.hold = 0; });
FO.on('dusk', n => FO.toast(`🌙 ${n}s`, 3500));      // (FO.flags.strong: twenty seconds before a run battle is called, js/sim.js checkEnd)
FO.on('hit', (t, amount) => { if (dir.heat.length < 500) dir.heat.push({ x: t.x, y: t.y, w: amount || 1, t: world.time }); });
FO.on('death', t => { dir.heat.push({ x: t.x, y: t.y, w: 80 + ((t.def && t.def.cost) || 0), t: world.time }); });
FO.on('reset', () => { dir.heat.length = 0; if (dir.on) { dir.on = false; fitView(); } });
// Follow the living formation while preserving the far archers and flanking units.
// Ease in gradually, but back out fast enough to include newly spawned units.
let follow = FO.flags.director !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches;
// When the roster is folded, clicks are for watching. Keep the actual
// fighter reference so transformations, summons and deaths stay unambiguous.
const watch = $('watchUnit');
let tracking = null, detailKey = '', downAt = 0;
function stopWatching() {
  if (!tracking) return;
  tracking = view.tracked = null; detailKey = ''; downAt = 0;
  watch.hidden = true;
}
function inspectAt(p) {
  const u = fighterAt(p);
  if (!u || u === tracking) { stopWatching(); if (world.mode === 'paused') fitView(); return; }
  tracking = view.tracked = u; downAt = 0;
  watch.hidden = false;
  if (world.mode === 'paused') trackFighter(10);
}
function fighterAt(p) {
  let best = null, distance = Infinity;
  for (const u of world.units) {
    if (!u.alive || u.under) continue;
    const r = u.def.r, dy = u.def.flying ? r*.5 : 0;
    const d = Math.hypot(u.x-p.x, u.y-(u.z||0)-dy-p.y);
    if (d < Math.max(r*1.34, 9/view.cam.z) && d < distance) { best = u; distance = d; }
  }
  return best;
}
function trackFighter(dt) {
  const u = tracking, target = u.target?.alive ? u.target : null, hp = Math.max(0, Math.ceil(u.hp));
  const cooldown = u.banner && Math.ceil(FO.banners.remaining(u));
  const key = [u.def.id,u.team,hp,u.maxHp,u.kills,Math.round(u.dmg),u.alive,target?.def.id,u.banner?.uses,cooldown].join('/');
  if (key !== detailKey) {
    detailKey = key;
    const info = el('span', 'watchData');
    info.append(el('b', null, u.def.name), el('small', null, u.alive ? hp + ' / ' + u.maxHp + ' HP' : 'Fallen'));
    const record = el('span', 'watchRecord');
    if (u.banner) {
      const casts = u.banner.uses;
      record.append(casts + (casts === 1 ? ' use' : ' uses'),
        el('small', null, cooldown ? cooldown + 's' : 'Auto'));
    } else record.append(u.kills + ' KO', el('small', null, Math.round(u.dmg) + ' dmg'));
    const portrait = tokenImg(u.def, u.team);
    watch.replaceChildren(portrait, info, record);
    if (u.alive && target) {
      const them = tokenImg(target.def, target.team); them.title = target.def.name; them.alt = target.def.name;
      watch.append(el('span','toTarget','›'), them);
    }
    watch.append(el('span','unpin','×'));
    watch.style.setProperty('--side',FO.teams[u.team].color);
    watch.style.setProperty('--hp',FO.clamp(u.hp/u.maxHp*100,0,100)+'%');
  }
  if (!u.alive) {
    if (!downAt) downAt = world.time;
    if (world.time-downAt>1) stopWatching();
    return;
  }
  const c = view.cam, w = view.vw, h = $('dock').offsetTop - 60, mid = 55+h*.5;
  const z = FO.clamp(Math.min(w,h)/Math.max(235,u.def.r*10), Math.max(1.25,lastFit.z), 3.4);
  const x = c.x + w*.5/c.z, y = c.y + mid/c.z;
  let tx = u.x, ty = u.y-(u.z||0);
  if (target) {
    tx += FO.clamp((target.x-tx)*.35, -w*.14/z, w*.14/z);
    ty += FO.clamp((target.y-ty)*.35, -h*.14/z, h*.14/z);
  }
  const k = 1-Math.exp(-dt/.22);
  c.z += (z-c.z)*(1-Math.exp(-dt/.38));
  c.x = x+(tx-x)*k-w*.5/c.z; c.y = y+(ty-y)*k-mid/c.z;
  dir.on = true;
}
if (FO.fine) {
  for (const event of ['reset','scenario','end','start']) FO.on(event, stopWatching);
  watch.addEventListener('click', () => { stopWatching(); if (!follow || world.mode === 'paused') fitView(); });
}
function setFollow(on) {
  stopWatching();
  follow = on && FO.flags.director !== false;
  $('followCam').setAttribute('aria-pressed', String(follow));
}
function stepFrame() {
  if (world.mode !== 'paused') return;
  world.mode = 'running';
  FO.step(FO.DT); FO.updateFx(FO.DT);
  if (world.mode === 'running') world.mode = 'paused';
  syncUI();
}
if (FO.fine) {
  setFollow(follow);
  $('followCam').disabled = FO.flags.director === false;
  $('followCam').addEventListener('click', () => {
    setFollow(!follow);
    if (!follow) fitView();
    else if (world.mode === 'paused') frameBattle(10);
  });
  $('showHp').addEventListener('click', () => {
    FO.fine.bars = !FO.fine.bars;
    $('showHp').setAttribute('aria-pressed', String(FO.fine.bars));
  });
  $('stepTime').addEventListener('click', stepFrame);
  $('overview').addEventListener('click', e => {
    setFollow(false);
    if (!e.detail || !lastFit) { fitView(); return; }
    const b = $('miniField').getBoundingClientRect(), c = view.cam;
    const x = FO.clamp((e.clientX-b.left)/b.width,0,1)*W, y = FO.clamp((e.clientY-b.top)/b.height,0,1)*H;
    c.z = Math.max(c.z, lastFit.z*1.65);
    c.x = x-view.vw*.5/c.z; c.y = y-($('dock').offsetTop+55)*.5/c.z;
    dir.on = true;
  });
}
function frameBattle(dt) {
  if (!lastFit || !world.units.length) return;
  FO.fine.director.frame(dt, lastFit, $('dock').offsetTop - 12);
  dir.on = true;
}
function camera(dt) {
  if (FO.fine) {
    if (tracking && lastFit) { trackFighter(world.mode === 'paused' ? 0 : dt); return; }
    if (!follow || !lastFit || world.mode !== 'running') return;
    if (pan) { if (!pan.tap) setFollow(false); return; }
    frameBattle(dt); return;
  }
  if (FO.flags.director === false || !lastFit || lastFit.z >= 0.5 || (world.mode !== 'running' && world.mode !== 'over')) return;
  const now = performance.now(), c = view.cam;
  if (pan) dir.hold = now + 2500;
  if (now < dir.hold) return;
  const top = 56, bottom = view.vh - $('dock').offsetTop + 14, boxH = view.vh - top - bottom, sy0 = top + boxH / 2;
  const zc = Math.min(1.2, boxH / H); if (zc < lastFit.z * 1.3) return;
  while (dir.heat.length && dir.heat[0].t < world.time - 2) dir.heat.shift();
  let z = lastFit.z, cx = W / 2, cy = H / 2;                       // until the first blow lands: the whole field, as before
  let sw = 0, sx = 0;
  for (const h of dir.heat) { const w = h.w * (1 - (world.time - h.t) / 2); sw += w; sx += h.x * w; }
  if (sw > 0 || dir.on) {
    const live = world.units;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const u of live) { x0 = Math.min(x0, u.x); x1 = Math.max(x1, u.x); y0 = Math.min(y0, u.y); y1 = Math.max(y1, u.y); }
    const zb = live.length ? Math.min((view.vw - 40) / (x1 - x0 + 170), boxH / (y1 - y0 + 190)) : 0;
    if (live.length && (live.length <= 6 || world.mode === 'over') && zb >= zc) { z = Math.min(1.2, zb); cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; }      // the last few: move in on them
    else { z = zc; cx = sw > 0 ? sx / sw : live.length ? (x0 + x1) / 2 : c.x + view.vw / 2 / c.z; }                                       // the column: full height, sliding sideways
    const half = view.vw / 2 / z; cx = W <= half * 2 ? W / 2 : Math.max(half - 24, Math.min(W - half + 24, cx));
    dir.on = true;
  }
  const f = momFocus(now); if (f) { z = Math.max(zc, 1.15); cx = f.x; cy = f.y; dir.on = true; }      // a marked moment, or an entrance: move in on it
  const kz = 1 - Math.exp(-dt / (f ? 0.14 : 0.45)), kx = 1 - Math.exp(-dt / (f ? 0.14 : 0.6));
  const ox = c.x + view.vw / 2 / c.z, oy = c.y + sy0 / c.z, nz = c.z + (z - c.z) * kz, nx = ox + (cx - ox) * kx, ny = oy + (cy - oy) * kz;
  c.z = nz; c.x = nx - view.vw / 2 / nz; c.y = ny - sy0 / nz;
};
/* Marked moments (FO.flags.moments, ?moments=off): in a battle of a run, at most two moments are slowed for a second, the
   camera moves in, and a picture card says what happened (a portrait and one figure). The last blow plays slow too.
   The entrance (FO.flags.finale): the elite and the boss are shown for two seconds before their fight starts; a tap skips it.
   All of it is on the looking side: the simulation's steps and dice are untouched, only how fast the page plays them. */
const mom = { n: 0, lastT: -99, t0: -1e9, hold: 0, focus: null, log: [], kills: [], deaths: [], fin: 0, finish: false, once: {}, med: 1 };
const inRun = () => FO.playing && FO.playing.def.run;
function momFocus(now) { return now < mom.hold || now - mom.t0 < 1300 ? mom.focus : null; }
FO.timeScale = function () {
  if (FO.fine) return follow && !tracking && ui.speed === 1 ? FO.fine.director.rate() : 1;
  const now = performance.now(); if (now < mom.hold) return 0;
  const e = now - mom.t0; if (e < 1000) return 0.3; if (e < 1300) return 0.3 + 0.7 * (e - 1000) / 300;
  return mom.finish ? 0.5 : 1;
};
function momCard(parts, cls, ms) {
  let c = $('momcard'); if (!c) { c = el('div', 'momcard'); c.id = 'momcard'; $('arena').append(c); }
  c.className = 'momcard ' + (cls || ''); c.textContent = '';
  for (const p of parts) c.append(typeof p === 'string' ? el('b', null, p) : p);
  void c.offsetWidth; c.classList.add('show'); clearTimeout(c._t); c._t = setTimeout(() => c.classList.remove('show'), ms || 1800);
}
function mark(m) {       // m: { score, a: the doer, fig, b: who it was done to, x, y, good }
  mom.log.push({ score: m.score, fig: m.fig, a: m.a && { def: m.a.def, team: m.a.team }, b: m.b && { def: m.b.def, team: m.b.team } });
  if (FO.flags.moments === false || world.time < 3 || mom.n >= 2 || world.time - mom.lastT < 6 || m.score < (mom.n ? 80 : 60)) return;
  mom.n++; mom.lastT = world.time; mom.t0 = performance.now(); mom.focus = { x: m.x, y: m.y };
  const parts = []; if (m.a) parts.push(tokenImg(m.a.def, m.a.team)); parts.push(m.fig); if (m.b) parts.push(tokenImg(m.b.def, m.b.team));
  momCard(parts, m.good ? 'good' : 'bad'); FO.audio.play(m.good ? 'raise' : 'thump');
}
FO.on('start', () => {
  Object.assign(mom, { n: 0, lastT: -99, t0: -1e9, hold: 0, focus: null, log: [], kills: [], deaths: [], fin: 0, finish: false, once: {}, photo: 0, sweep: 0, feats: [] });
  const costs = world.units.map(u => u.def.cost || 0).sort((a, b) => a - b); mom.med = costs[costs.length >> 1] || 1;
  for (const u of world.units) u.real = 0;
  const d = inRun() && FO.playing.def; if (!d || FO.flags.finale === false || (d.kind !== 'boss' && d.kind !== 'elite')) return;
  const foes = world.units.filter(u => u.team !== FO.lv.ME); if (!foes.length) return;
  const big = foes.reduce((a, b) => ((b.def.cost || 0) > (a.def.cost || 0) ? b : a)), ms = FO.run.state && FO.run.state.tries ? 900 : 2000;
  mom.hold = performance.now() + ms; mom.focus = { x: big.x, y: big.y };
  const seen = new Set(), parts = []; for (const u of foes.slice().sort((a, b) => (b.def.cost || 0) - (a.def.cost || 0))) if (!seen.has(u.def.id) && seen.size < 4) { seen.add(u.def.id); parts.push(tokenImg(u.def, u.team)); }
  parts.push(d.name); momCard(parts, 'boss', ms); FO.audio.play('roar');
});
FO.on('reset', () => { mom.hold = 0; mom.t0 = -1e9; mom.finish = false; const c = $('momcard'); if (c) c.classList.remove('show'); });
canvas.addEventListener('pointerdown', () => { if (performance.now() < mom.hold) mom.hold = 0; });
FO.on('death', (t, src) => {
  if (!inRun()) return;
  const ME = FO.lv.ME, real = src && src !== t;
  mom.deaths.push({ vt: t.team, vtag: t.tag || 0, st: real ? src.team : -1, stag: real ? src.tag || 0 : 0, sid: real ? FO.kindOf(src) : null, vc: t.def.cost || 0, sc: real ? src.def.cost || 0 : 0, fire: t.lastEl === 'fire' || FO.hasStatus(t, 'burn') });
  if (real) mom.kills.push({ src, t: world.time, own: src.team === t.team, x: t.x, y: t.y });
  const cost = t.def.cost || 0, giant = cost >= 150 && cost >= 4 * mom.med;
  if (giant || (cost >= 60 && cost >= 3 * mom.med)) mark({ score: giant ? 100 : 75, a: real ? src : null, fig: 'KO', b: t, x: t.x, y: t.y, good: t.team !== ME });
  let mineN = 0, foeN = 0, last = null; for (const u of world.units) if (u.alive) { if (u.team === ME) { mineN++; last = u; } else foeN++; }
  if (mineN && foeN && mineN <= 2 && foeN <= 2) mom.photo = 1;
  if (mineN === 1 && foeN >= 2 && !mom.once.stand) { mom.once.stand = 1; mark({ score: 85, a: last, fig: `1 v ${foeN}`, x: last.x, y: last.y, good: false }); }
  else if (mineN && foeN && mineN <= 3 && foeN <= 3 && !mom.once.show) { mom.once.show = 1; mark({ score: 80, a: last, fig: `${mineN} v ${foeN}`, x: t.x, y: t.y, good: true }); }
});
function momTick(dt) {
  if (world.mode !== 'running' || !inRun()) { mom.finish = false; return; }
  const ME = FO.lv.ME, by = new Map();
  mom.kills = mom.kills.filter(k => k.t >= world.time - 0.7);
  for (const k of mom.kills) { const key = k.src.id + (k.own ? 'o' : 'e'); if (!by.has(key)) by.set(key, []); by.get(key).push(k); }
  for (const ks of by.values()) {            // several felled by one fighter at a stroke: a sweep, or (your own side) a blooper
    const newest = ks[ks.length - 1].t; if (ks.length < 3 || world.time - newest < 0.08 || newest - ks[0].t > 0.5) continue;
    const s = ks[0].src, n = ks.length;
    if (!ks[0].own && s.team === ME) mom.sweep = Math.max(mom.sweep || 0, n);
    if (!ks[0].own) mark({ score: Math.min(90, 50 + 4 * n), a: s, fig: `x${n}`, x: ks[0].x, y: ks[0].y, good: s.team === ME });
    else if (s.team === ME) mark({ score: 55 + 5 * n, a: s, fig: `x${n} !`, x: ks[0].x, y: ks[0].y, good: false });
    mom.kills = mom.kills.filter(k => !ks.includes(k));
  }
  let a = null, b = null, an = 0, bn = 0; for (const u of world.units) if (u.alive) { if (u.team === ME) { an++; a = u; } else { bn++; b = u; } }
  const low = u => u.hp <= u.maxHp * 0.35, fin = FO.flags.moments !== false && an && bn && ((an === 1 && low(a)) || (bn === 1 && low(b)));
  if (fin) mom.fin += dt * 1000;
  mom.finish = !!fin && mom.fin < 2500;      // the last blow plays slow (2.5 s of it at most)
}
FO.direct = function (dt) {
  momTick(dt); camera(dt);
  if (FO.fine && lastFit) {
    FO.fine.director.map(view,lastFit);
    FO.fine.director.notice(tokenImg);
  }
};
/* Tall tales (FO.flags.tales, ?tales=off): what outlasts a run. Feats are odd things that happened in a battle of a run,
   stamped on its results; the record (localStorage svgwars.profile) keeps how often each has happened, the accidents found
   (js/accidents.js) and a few records of folly. It is a brag book, not a list to complete: nothing in the game needs it. */
const FEATS = { last: ['🧍', 'Won with one fighter left'], own: ['🤦', 'Five or more of your own, felled by your own'], giant: ['🗡️', 'A fighter felled one worth ten of it'], clean: ['✨', 'A win with nobody down'],
  blow: ['💥', 'Five felled at one stroke'], doze: ['💤', 'Won while a platoon never landed a blow'], bag: ['🥊', 'One fighter took 1,000 damage and lived'], photo: ['📸', 'Both sides down to two or fewer'],
  back: ['🔄', 'Won from under a quarter of your strength'], roast: ['🔥', 'Ten enemies died burning'], crown: ['👑', 'The road won without losing a heart'] };
const PKEY = 'svgwars.profile'; let prof = null;
function profile() {
  if (!prof) { try { prof = JSON.parse(localStorage.getItem(PKEY) || '{}') || {}; } catch (e) { prof = {}; } for (const k of ['acc', 'rum', 'feats', 'rec']) prof[k] = prof[k] || {}; }
  return prof;
}
const saveProf = () => { try { localStorage.setItem(PKEY, JSON.stringify(prof)); } catch (e) { /* no storage */ } };
const talesOn = () => FO.flags.tales !== false;
FO.on('accident', (u, a, old) => {
  mark({ score: 95, a: old ? { def: old, team: u.team } : null, fig: '›', b: u, x: u.x, y: u.y, good: true });
  if (!talesOn()) return; const p = profile(); p.acc[a.id] = (p.acc[a.id] || 0) + 1; p.rum[a.id] = 1; p.fresh = 1; saveProf();
});
FO.on('rumour', id => { if (!talesOn()) return; const p = profile(); if (!p.rum[id]) { p.rum[id] = 1; p.fresh = 1; saveProf(); } });
FO.on('end', r => {
  mom.feats = []; if (!inRun() || !talesOn() || r.kind === 'stalemate') return;
  const ME = FO.lv.ME, win = r.kind === 'win' && r.winnerTeam === ME, ds = mom.deaths, f = mom.feats, all = world.units.concat(world.fallen), st = FO.run.state || {};
  const left = world.units.filter(u => u.alive && u.team === ME).length, own = ds.filter(x => x.st === ME && x.vt === ME).length, sent = world.teamStats[ME] ? world.teamStats[ME].start : 0;
  if (win && left === 1 && sent > 1) f.push('last');
  if (own >= 5) f.push('own');
  if (ds.some(x => x.st === ME && x.vt !== ME && x.sc > 0 && x.vc >= 10 * x.sc)) f.push('giant');
  if (win && !ds.some(x => x.vt === ME) && FO.playing.def.battle >= 2) f.push('clean');
  if ((mom.sweep || 0) >= 5) f.push('blow');
  if (win) { const by = {}; for (const u of all) if (u.team === ME && u.tag > 0) { const b = by[u.tag] || (by[u.tag] = { real: 0, can: false }); b.real += u.real || 0; if (u.def.dmg > 0) b.can = true; } if (Object.values(by).some(b => b.can && !b.real)) f.push('doze'); }
  if (world.units.some(u => u.alive && u.team === ME && (u.taken || 0) >= 1000)) f.push('bag');
  if (mom.photo) f.push('photo');
  const s = world.stats.samples; if (win && s.length && s[0].p[ME] > 0 && s.some(x => x.p[ME] < 0.25 * s[0].p[ME] && x.p[1 - ME] > 0.5 * s[0].p[1 - ME])) f.push('back');
  if (ds.filter(x => x.vt !== ME && x.fire).length >= 10) f.push('roast');
  if (st.over === 'won' && st.hearts >= (FO.run.tune.hearts || 3)) f.push('crown');
  const p = profile(), rec = p.rec, big = world.stats.bigHit;
  for (const id of f) { if (!p.feats[id]) p.fresh = 1; p.feats[id] = (p.feats[id] || 0) + 1; }
  if (big && big.by && big.by.team === ME && big.amount > (rec.hit ? rec.hit.n : 0)) rec.hit = { n: Math.round(big.amount), u: big.by.def.id };
  if (own > (rec.own || 0)) rec.own = own;
  if (win && sent > 1 && (!rec.thin || left / sent < rec.thin.l / rec.thin.s)) rec.thin = { l: left, s: sent };
  if (st.over) { p.runs = (p.runs || 0) + 1; if (st.over === 'won') p.wins = (p.wins || 0) + 1; }
  saveProf();
});
function talesPage() {
  const old = document.querySelector('.runinfo'); if (old) old.remove();
  const p = profile(), wrap = el('div', 'runinfo'), box = el('div', 'rib talebox'), close = () => wrap.remove();
  wrap.addEventListener('click', e => { if (e.target === wrap) close(); });
  const x = el('button', 'ribx', '×'); x.setAttribute('aria-label', 'Close'); x.addEventListener('click', close);
  const head = el('div', 'ribh'), t = el('div'); t.append(el('b', null, 'Tall tales'), el('span', 'sub', `${p.wins || 0} won · ${p.runs || 0} run${p.runs === 1 ? '' : 's'}`)); head.append(el('span', 'stamp big', '📖'), t, x); box.append(head);
  const say = el('p', 'ribd talesay', ''), tell = (node, text) => node.addEventListener('click', () => { say.textContent = text; FO.audio.play('click'); });
  const feats = el('div', 'talerow');
  for (const id in FEATS) { const n = p.feats[id] || 0, s = el('button', 'stamp' + (n ? '' : ' none'), n ? FEATS[id][0] : '?'); if (n > 1) s.append(el('i', null, '×' + n)); tell(s, n ? FEATS[id][1] : 'Not yet.'); feats.append(s); }
  const accs = el('div', 'talerow');
  for (const a of FO.accidents || []) {
    const d = FO.units[a.id]; if (!d) continue; const n = p.acc[a.id] || 0, known = n || p.rum[a.id], s = el('button', 'taleacc' + (n ? ' found' : known ? ' rumour' : ''));
    s.append(tokenImg(d, FO.lv.ME)); if (n > 1) s.append(el('i', null, '×' + n)); else if (!n && known) s.append(el('i', null, '?'));
    tell(s, n ? `${d.name}: from ${a.from} (${a.deed.join(' + ')}).` : known ? `Something happens to ${a.from}: ${a.deed.join(' + ')}.` : 'Nobody has seen this yet.'); accs.append(s);
  }
  const rec = el('div', 'talerec'), r = p.rec, chip = (icon, text) => { const c = el('span'); c.append(el('b', null, icon), document.createTextNode(' ' + text)); rec.append(c); };
  if (r.hit) chip('💢', String(r.hit.n)); if (r.thin) chip('😅', `${r.thin.l}/${r.thin.s}`); if (r.own) chip('🤦', String(r.own));
  const demo = el('button', 'tool sm quiet', 'Show me one'); demo.addEventListener('click', () => { FO.accDemo = true; say.textContent = 'Next battle, four seconds in: an anomaly in each platoon.'; });      // (a look at what an accident is like; js/accidents.js)
  if (FO.flags.accidents !== false) box.append(feats, accs, rec, say, demo); else box.append(feats, rec, say);      // (anomalies are off for now: no row of them in the book, no demo)
  wrap.append(box); document.body.append(wrap);
  if (p.fresh) { p.fresh = 0; saveProf(); }
}
FO.talesPage = talesPage;
// What each platoon did in the battle just fought, and what dropped it (FO.flags.blame): a row each of pictures and numbers.
function blameTable(rows) {
  const ME = FO.lv.ME, all = world.units.concat(world.fallen), ds = mom.deaths, tb = el('table', 'score runsum blame'), hd = el('tr');
  ['', 'In', 'Left', 'KO', 'Lost to'].forEach(t => hd.append(el('th', null, t))); tb.append(hd);
  for (const p of rows) {
    const tag = p.i + 1, d = FO.units[p.u];
    const ko = ds.filter(x => x.stag === tag && x.st === ME && x.vt !== ME).length, own = ds.filter(x => x.stag === tag && x.st === ME && x.vt === ME).length;
    const dealt = all.filter(u => u.tag === tag && u.team === ME).reduce((s, u) => s + (u.real || 0), 0);
    const by = {}; for (const x of ds) if (x.vtag === tag && x.vt === ME && x.sid) { const key = (x.st === ME ? 'o:' : 'e:') + x.sid; by[key] = (by[key] || 0) + 1; }
    const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    const tr = el('tr'), nm = el('td'), kc = el('td'), lost = el('td', 'lostto');
    if (d) nm.append(tokenImg(d, ME)); nm.append(document.createTextNode(p.name));
    if (!dealt && !ko && !own && d && d.dmg > 0) kc.append(el('span', 'dozed', 'zzz')); else { kc.textContent = String(ko); if (own) kc.append(el('span', 'owngoal', ' −' + own)); }
    if (top) { const o = top[0][0] === 'o', kd = FO.units[top[0].slice(2)]; if (kd) { const im = tokenImg(kd, o ? ME : 1); if (o) im.className = 'ownhit'; lost.append(im); } lost.append(document.createTextNode('×' + top[1])); }
    tr.append(nm, el('td', null, String(p.before)), el('td', p.after < p.before ? 'loss' : null, String(p.after)), kc, lost); tb.append(tr);
  }
  return tb;
}
// The card a run ends on (FO.flags.finale): the enemies fought, in order, each won or lost; then the army as it ended.
function endCard() {
  const R = FO.run, st = R.state; if (!st || !st.log || !st.log.length) return null;
  const box = el('div', 'endcard'), road = el('div', 'endroad'), army = el('div', 'endarmy');
  for (const e of st.log) {
    const w = R.ACTS[e.k - 1] && R.ACTS[e.k - 1][e.j]; if (!w) continue;
    const n = el('span', 'endnode' + (e.win ? '' : ' lostn') + (e.hard ? ' hardn' : '')), f = w.mix.find(([id]) => FO.units[id]);
    if (f) n.append(tokenImg(FO.units[f[0]], 1)); n.append(el('i', null, e.win ? '✓' : '♥')); n.title = w.name; road.append(n);
  }
  for (const p of st.platoons || []) { const d = FO.units[R.unitOf(p)]; if (!d) continue; const a = el('span', 'endunit'); a.append(tokenImg(d, FO.lv.ME), el('b', null, '×' + p.max)); army.append(a); }
  box.append(road, army, el('div', 'endline', `${st.level ? '💀'.repeat(st.level) + ' · ' : ''}${'♥'.repeat(Math.max(0, st.hearts || 0)) || '♡'} · ${fmtTime(st.log.reduce((s, e) => s + (e.t || 0), 0))}`));
  return box;
}
const toWorld = (sx, sy) => ({ x: sx / view.cam.z + view.cam.x, y: sy / view.cam.z + view.cam.y });
function zoomAt(sx, sy, f) {
  if (FO.fine && world.mode !== 'edit') setFollow(false);
  const before = toWorld(sx, sy);
  view.cam.z = Math.max(0.12, Math.min(5, view.cam.z * f));
  view.cam.x = before.x - sx / view.cam.z; view.cam.y = before.y - sy / view.cam.z;
}
const local = e => { const r = canvas.getBoundingClientRect(); return { sx: e.clientX - r.left, sy: e.clientY - r.top }; };

/* =====================================================================
   PAINTING
   ===================================================================== */
let stroke = null, pan = null, shiftDown = false, limitWarned = 0;
const pointers = new Map();
const erasing = () => ui.erase || shiftDown;
const terrainBrush = () => Math.max(T * 0.5, ui.brush * 0.6);

function placeUnits(x, y) {
  const def = FO.units[ui.sel.id]; if (!def || !available(def.id)) return;
  if (world.units.length >= FO.MAX_UNITS) {
    if (performance.now() - limitWarned > 2500) { FO.toast(`That’s the limit: ${FO.MAX_UNITS} fighters`); limitWarned = performance.now(); }
    return;
  }
  // in a level a fighter must also be inside your zone and within your budget
  const L = FO.playing; let why = null;
  const ok = (px, py) => L ? !(why = FO.lv.why(def, px, py)) : FO.canPlace(def, px, py);
  let placed = 0;
  if (def.grid && ui.brush >= T * 1.2) {
    // a big brush scatters a random soup, the same tiles every pass so dragging doesn't fill it solid
    const r = ui.brush, seed = stroke.seed || (stroke.seed = 1 + Math.random() * 1e4 | 0);
    for (let cy = Math.floor((y - r) / T); cy <= (y + r) / T; cy++) for (let cx = Math.floor((x - r) / T); cx <= (x + r) / T; cx++) {
      const px = (cx + 0.5) * T, py = (cy + 0.5) * T;
      if (Math.hypot(px - x, py - y) > r) continue;
      let h = Math.imul(cx * 73856093 ^ cy * 19349663 ^ seed, 2654435761) >>> 0; h = (h ^ h >>> 15) >>> 0;
      if (h % 100 >= 42 || world.units.length >= FO.MAX_UNITS) continue;
      if (ok(px, py)) { FO.spawn(def, px, py, ui.team); world.rebuildGrid(); placed++; }
    }
  }
  // A single bearer stands at the centre of the reach preview.
  else if (ui.brush < def.r * 1.6 || def.grid || (def.bannerId && ui.brush <= 36)) {
    if (ok(x, y)) { FO.spawn(def, x, y, ui.team); placed++; }
  }
  else {
    const n = Math.min(28, Math.max(1, Math.round((ui.brush * ui.brush) / ((def.r * 1.3) ** 2) * 0.16)));
    for (let i = 0; i < n * 2 && placed < n && world.units.length < FO.MAX_UNITS; i++) {
      const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * ui.brush;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      if (ok(px, py)) { FO.spawn(def, px, py, ui.team); placed++; }
      else if (why === 'budget' || why === 'each') break;
    }
  }
  if (placed) { stroke.changed = true; FO.audio.play('place'); }
  if (L) {
    if (placed) syncLevel();
    else if ((why === 'zone' || why === 'budget' || why === 'each') && !stroke.told) {
      stroke.told = true;
      FO.toast(why === 'zone' ? 'Deploy inside your zone, the shaded area'
        : why === 'each' ? (L.def.each === 1 ? `There is only one ${def.name}` : `No more than ${L.def.each} of any one fighter here`)
        : `Not enough points left for a ${def.name} (${def.cost})`);
    }
  }
}
function eraseAt(x, y) {
  const r = Math.max(ui.brush, 14);
  let hit = false;
  if (FO.playing) {                                  // only your own fighters; the map and the enemy are the level's
    for (const u of world.units) if (u.team === FO.lv.ME && Math.hypot(u.x - x, u.y - y) < r + u.def.r * 0.5) { u.alive = false; hit = true; }
    const before = world.props.length;
    world.props = world.props.filter(p => !(p.team === FO.lv.ME && Math.hypot(p.x - x, p.y - y) < r + p.def.r * 0.5));
    if (world.props.length !== before) hit = true;
    if (hit) { world.units = world.units.filter(u => u.alive); stroke.changed = true; syncLevel(); }
    return;
  }
  const what = ui.eraseWhat;                         // all · terrain (and props) · units
  if (what !== 'terrain') {
    for (const u of world.units) if (Math.hypot(u.x - x, u.y - y) < r + u.def.r * 0.5) { u.alive = false; hit = true; }
    if (hit) world.units = world.units.filter(u => u.alive);
  }
  if (what !== 'units') {
    const before = world.props.length;
    world.props = world.props.filter(p => Math.hypot(p.x - x, p.y - y) >= r + p.def.r * 0.5);
    if (world.props.length !== before) hit = true;
    if (world.paintTiles(x, y, r, 0)) hit = true;
  }
  if (hit) stroke.changed = true;
}
// Swapping is on and there are fighters of another team under the brush (on empty ground a stroke paints as usual).
function swapping(w) {
  if (!ui.recolor || !w || FO.playing) return false;
  const r = Math.max(ui.brush, 14);
  return world.units.some(u => u.alive && u.team !== ui.team && Math.hypot(u.x - w.x, u.y - w.y) < r + u.def.r * 0.5);
}
// Move every fighter under the brush to the selected team. Mid-battle they switch sides on the spot.
function recolorAt(x, y) {
  const r = Math.max(ui.brush, 14), team = ui.team, tm = FO.teams[team], live = world.mode !== 'edit';
  let n = 0;
  for (const u of world.units) {
    if (!u.alive || u.team === team || Math.hypot(u.x - x, u.y - y) >= r + u.def.r * 0.5) continue;
    u.team = team;
    if (!live) { u.side = team; u.face = team % 2 === 0 ? 1 : -1; }
    else {
      if (world.fightMode === 'teams') u.side = team;   // in the other modes colour doesn't decide sides
      u.target = null; u.retT = 0; u.losT = 0; u.path = null; u.wp = null; u.pop = 0.25;
      if (FO.chance(0.15)) FO.fx.say(u, FO.pick(['Wait, what?', 'I’m with them now', 'Traitor!', 'New team, who dis']));
    }
    FO.fx.dots(u.x, u.y, tm.color, 5, 90, 2);
    n++;
  }
  if (n) { stroke.changed = true; FO.audio.play('place'); }
}
// Give every fighter under the brush the selected nature.
function natureAt(x, y) {
  const r = Math.max(ui.brush, 14), id = ui.sel.id, want = id === 'aggressive' ? undefined : id;
  let n = 0;
  for (const u of world.units) {
    if (!u.alive || Math.hypot(u.x - x, u.y - y) >= r + u.def.r * 0.5 || (FO.playing && u.team !== FO.lv.ME)) continue;
    if (!want) { const o = FO.tactics.orderFor([u]); if (o) { world.orders.splice(world.orders.indexOf(o), 1); n++; } }      // Attack clears a route too
    if (u.nature === want) continue;
    if (!FO.nature.set(u, id)) { if (!stroke.told) { stroke.told = true; FO.toast(`${u.def.plural || u.def.name + 's'} have a mind of their own`); } continue; }
    FO.fx.dots(u.x, u.y, '#1c1d22', 4, 80, 1.8);
    n++;
  }
  if (n) { stroke.changed = true; FO.audio.play('place'); }
}
function apply(x, y) {
  if (FO.playing && stroke.kind !== 'erase' && stroke.kind !== 'unit' && stroke.kind !== 'nature' && stroke.kind !== 'prop') return;
  if (stroke.kind === 'erase') eraseAt(x, y);
  else if (stroke.kind === 'recolor') recolorAt(x, y);
  else if (stroke.kind === 'nature') natureAt(x, y);
  else if (stroke.kind === 'unit') placeUnits(x, y);
  else if (stroke.kind === 'terrain') { if (world.paintTiles(x, y, terrainBrush(), FO.terrainById[ui.sel.id].index, ui.keep)) stroke.changed = true; }
  else if (stroke.kind === 'prop') {
    const d = FO.props[ui.sel.id]; if (!d) return;
    const L = FO.playing, why = L ? FO.lv.why(d, x, y) : FO.canPlaceProp(d, x, y) ? null : 'blocked';
    if (!why) { const p = FO.placeProp(d.id, x, y); if (L) { p.team = FO.lv.ME; syncLevel(); } stroke.changed = true; FO.audio.play('place'); }
    else if (L && why !== 'blocked' && !stroke.told) { stroke.told = true; FO.toast(why === 'zone' ? 'Place it inside your zone, the shaded area' : why === 'each' ? `No more than ${L.def.each} of those here` : `Not enough points left for a ${d.name} (${d.cost})`); }
  }
}
const powerReady = {};
function castPower(x, y) {
  const p = selDef(); if (!p) return;
  if (world.mode === 'edit') { FO.toast('Powers work once the fight has started'); return; }
  if (world.mode !== 'running') return;
  const now = performance.now();
  if (now < (powerReady[p.id] || 0)) return;
  powerReady[p.id] = now + p.cooldown * 1000;
  p.cast(FO.clamp(x, 0, W), FO.clamp(y, 0, H), ui.team);
}
// The March order: drag from a group to draw the route it will march; a tap on a group with a route cancels it.
function beginOrder(w) {
  if (world.mode !== 'edit') return;
  const g = FO.tactics.groupAt(w.x, w.y, FO.playing ? FO.lv.ME : null);
  if (!g) { FO.toast(FO.playing ? 'Start the route on one of your groups' : 'Start on a group of fighters'); return; }
  if (g.loner) { FO.toast(`${g.loner.def.plural || g.loner.def.name + 's'} charge on their own and take no orders`); return; }
  pushUndo();
  stroke = { kind: 'order', members: g.members, had: FO.tactics.orderFor(g.members), last: w, acc: 0, changed: false, pts: [[w.x, w.y]], len: 0 };
  ui.drawing = stroke.pts;
}
function moveOrder(w) {
  const p = stroke.pts[stroke.pts.length - 1], d = Math.hypot(w.x - p[0], w.y - p[1]);
  if (d < 18 || stroke.pts.length >= 60) return;
  stroke.pts.push([FO.clamp(w.x, 0, W), FO.clamp(w.y, 0, H)]); stroke.len += d;
}
function endOrder() {
  const st = stroke; ui.drawing = null;
  let o; while ((o = FO.tactics.orderFor(st.members))) world.orders.splice(world.orders.indexOf(o), 1);     // one order per group
  if (st.len >= 30) world.orders.push({ pts: st.pts });
  else if (!st.had) FO.toast('Drag from the group to draw its route');
  st.changed = st.len >= 30 || !!st.had; if (st.changed) FO.audio.play('place');
}
// Moving: with a fighter card selected, press on a placed fighter and drag. Everyone under the brush comes along, with any
// route drawn from them; if they can't all stand where they are dropped, they go back.
const movable = u => u.alive && !u.def.grid && (!FO.playing || u.team === FO.lv.ME);
function unitAt(w) {
  let best = null, bd = w.slack || 4;
  for (const u of world.units) { if (!movable(u)) continue; const d = Math.hypot(u.x - w.x, u.y - w.y) - u.def.r; if (d < bd) { bd = d; best = u; } }
  return best;
}
// Who comes along when `hit` is picked up at w: it, and its team-mates under the brush.
function pickedAt(w, hit) {
  const R = Math.max(ui.brush, 14), out = [];
  for (const u of world.units) if (movable(u) && u.team === hit.team && (u === hit || Math.hypot(u.x - w.x, u.y - w.y) < R + u.def.r * 0.5)) out.push(u);
  return out;
}
function beginMove(w, hit) {
  const picks = pickedAt(w, hit).map(u => ({ u, x: u.x, y: u.y }));
  const orders = [];
  for (const o of world.orders) {                       // a route goes along if the fighter standing at its start does
    if (o.fixed) continue;
    const at = unitAt({ x: o.pts[0][0], y: o.pts[0][1], slack: 34 });
    if (at && picks.some(p => p.u === at)) orders.push({ o, x: o.pts[0][0], y: o.pts[0][1] });
  }
  pushUndo();
  stroke = { kind: 'move', picks, orders, from: w, last: w, acc: 0, changed: false };
  canvas.classList.add('panning');
}
function moveMove(w) {
  const dx = w.x - stroke.from.x, dy = w.y - stroke.from.y;
  for (const p of stroke.picks) { const r = p.u.def.r; p.u.x = FO.clamp(p.x + dx, r, W - r); p.u.y = FO.clamp(p.y + dy, r, H - r); }
  for (const q of stroke.orders) { q.o.pts[0][0] = q.x + dx; q.o.pts[0][1] = q.y + dy; }
}
function endMove() {
  const st = stroke, mine = new Set(st.picks.map(p => p.u));
  canvas.classList.remove('panning');
  let why = null;
  for (const { u } of st.picks) {
    if (FO.playing && !FO.lv.inZone(u.x, u.y)) { why = 'Fighters have to stay inside your zone'; break; }
    if (!u.def.flying && !world.fits(u.x, u.y, u.def.r * 0.95)) { why = 'They can’t stand there'; break; }
    for (const o of world.units) if (o.alive && !mine.has(o) && Math.hypot(o.x - u.x, o.y - u.y) < (o.def.r + u.def.r) * 0.92) { why = 'Someone is standing there'; break; }
    if (why) break;
  }
  const moved = st.picks.length && Math.hypot(st.picks[0].u.x - st.picks[0].x, st.picks[0].u.y - st.picks[0].y) > 2;
  if (why || !moved) {
    for (const p of st.picks) { p.u.x = p.x; p.u.y = p.y; }
    for (const q of st.orders) { q.o.pts[0][0] = q.x; q.o.pts[0][1] = q.y; }
    if (why && moved) FO.toast(why);
  } else {
    for (const { u } of st.picks) { u.hx = u.x; u.hy = u.y; }          // a fighter told to hold, holds the new spot
    st.changed = true; FO.audio.play('place');
  }
  world.rebuildGrid();
}
function beginStroke(w) {
  FO.audio.unlock();
  if (FO.playing && FO.playing.def.run && world.mode === 'edit') {         // a run: platoons are placed whole, and nobody is rubbed out one by one
    if (erasing()) { FO.toast('Tap a platoon, then the field, to move it'); return; }
    if (ui.sel.kind === 'platoon') { placePlatoon(w); return; }
    if (ui.sel.kind === 'unit' || ui.sel.kind === 'prop') { FO.toast('Choose a platoon below, then tap the field'); return; }
  }
  const swap = !erasing() && swapping(w);
  if (world.mode === 'edit' && !erasing() && !swap && ui.sel.kind === 'unit') { const hit = unitAt(w); if (hit) { beginMove(w, hit); return; } }
  if (!erasing() && !swap && ui.sel.kind === 'nature' && selDef() && selDef().route) { if (world.mode === 'edit') beginOrder(w); return; }
  if (FO.playing && (world.mode !== 'edit' || (!erasing() && ui.sel.kind !== 'unit' && ui.sel.kind !== 'nature' && ui.sel.kind !== 'prop'))) return;      // a level is set up, then watched
  if (!erasing() && !swap && ui.sel.kind === 'power') { castPower(w.x, w.y); return; }
  if (world.mode === 'over') return;
  pushUndo();
  world.rebuildGrid();
  const kind = erasing() ? 'erase' : swap ? 'recolor' : ui.sel.kind;
  stroke = { kind, last: w, acc: 0, changed: false };
  apply(w.x, w.y);
}
function moveStroke(w) {
  if (stroke.kind === 'order') { moveOrder(w); return; }
  if (stroke.kind === 'move') { moveMove(w); return; }
  const def = selDef();
  const stepLen = stroke.kind === 'unit' ? (def.grid ? T * 0.5 : Math.max(def.r * 2.1, ui.brush * 0.55)) : stroke.kind === 'terrain' ? T * 0.5 : stroke.kind === 'prop' ? def.r * 2 + 12 : 8;
  let dx = w.x - stroke.last.x, dy = w.y - stroke.last.y, d = Math.hypot(dx, dy);
  while (stroke.acc + d >= stepLen) {
    const k = (stepLen - stroke.acc) / d, px = stroke.last.x + dx * k, py = stroke.last.y + dy * k;
    apply(px, py);
    stroke.last = { x: px, y: py }; stroke.acc = 0;
    dx = w.x - px; dy = w.y - py; d = Math.hypot(dx, dy);
    if (d < 1e-6) break;
  }
  stroke.acc += d; stroke.last = w;
}
function endStroke() {
  if (!stroke) return;
  if (stroke.kind === 'order') endOrder();
  if (stroke.kind === 'move') endMove();
  if (stroke.kind === 'terrain' && stroke.changed) {
    world.ensureDerived();
    for (const u of world.units) if (!u.def.flying) world.resolveTiles(u);   // nobody gets bricked in
  }
  if (!stroke.changed && world.mode === 'edit') undo.pop();
  stroke = null;
  syncUI();
}

canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  if (!$('biomePop').classList.contains('hidden')) { closePops(); return; }
  canvas.setPointerCapture(e.pointerId);
  const p = local(e);
  if (FO.fine && document.activeElement === find) find.blur();
  pointers.set(e.pointerId, p);
  closePops();
  if (pointers.size === 2) {
    cancelTouch();                                   // a second finger: this is a pinch, and the first finger's touch was never meant to paint
    const [a, b] = [...pointers.values()];
    pan = { pinch: true, d: Math.hypot(a.sx - b.sx, a.sy - b.sy), mx: (a.sx + b.sx) / 2, my: (a.sy + b.sy) / 2 };
    return;
  }
  if (e.button === 1 || e.button === 2) { if (FO.fine && world.mode !== 'edit') setFollow(false); pan = { x: p.sx, y: p.sy }; canvas.classList.add('panning'); return; }
  if (e.button !== 0) return;
  if (FO.fine && $('dock').classList.contains('shut')) {
    if (world.mode !== 'over') pan = { x:p.sx, y:p.sy, tap:p };
    return;
  }
  shiftDown = e.shiftKey;
  if (e.pointerType === 'touch') {                   // a finger might be the first of a pinch: wait a moment, or for it to move or lift, before acting on it
    pending = { pid: e.pointerId, sx: p.sx, sy: p.sy, w: toWorld(p.sx, p.sy), timer: setTimeout(commitTouch, 160) };
    return;
  }
  beginStroke(toWorld(p.sx, p.sy));
});
let pending = null, strokeT = 0;
function commitTouch() {
  if (!pending) return;
  const q = pending; clearTimeout(q.timer); pending = null;
  beginStroke(q.w); strokeT = performance.now();
}
// Take back a touch that turned out to be the start of a pinch: forget it if it hasn't acted yet, undo it if it only just did.
function cancelTouch() {
  if (pending) { clearTimeout(pending.timer); pending = null; return; }
  if (!stroke) return;
  if (performance.now() - strokeT > 450 || world.mode !== 'edit') { endStroke(); return; }
  ui.drawing = null; canvas.classList.remove('panning'); stroke = null;
  if (undo.length) world.restore(undo.pop());
  undoTrim(); syncUI();
}
canvas.addEventListener('pointermove', e => {
  const p = local(e);
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, p);
  view.hover = toWorld(p.sx, p.sy);
  shiftDown = e.shiftKey;
  if (pan) {
    if (pan.pinch && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.sx - b.sx, a.sy - b.sy), mx = (a.sx + b.sx) / 2, my = (a.sy + b.sy) / 2;
      view.cam.x -= (mx - pan.mx) / view.cam.z; view.cam.y -= (my - pan.my) / view.cam.z;
      zoomAt(mx, my, d / pan.d);
      pan.d = d; pan.mx = mx; pan.my = my;
    } else if (!pan.pinch) {
      if (pan.tap) {
        if (Math.hypot(p.sx-pan.tap.sx, p.sy-pan.tap.sy)<5) return;
        pan.tap = null; setFollow(false);
      }
      view.cam.x -= (p.sx - pan.x) / view.cam.z; view.cam.y -= (p.sy - pan.y) / view.cam.z;
      pan.x = p.sx; pan.y = p.sy;
    }
    return;
  }
  if (pending && e.pointerId === pending.pid && Math.hypot(p.sx - pending.sx, p.sy - pending.sy) > 8) commitTouch();
  if (stroke) moveStroke(view.hover);
});
function endPointer(e) {
  if (pending && e.pointerId === pending.pid) { if (e.type === 'pointerup') commitTouch(); else { clearTimeout(pending.timer); pending = null; } }     // a tap acts when the finger lifts
  if (pan?.tap && e.type === 'pointerup') inspectAt(toWorld(pan.tap.sx,pan.tap.sy));
  pointers.delete(e.pointerId);
  if (pan && (pointers.size === 0 || !pan.pinch)) { pan = null; canvas.classList.remove('panning'); }
  endStroke();
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('pointerleave', () => { if (!stroke) view.hover = null; });
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const p = local(e);
  zoomAt(p.sx, p.sy, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015))); dir.hold = performance.now() + 2500;
}, { passive: false });

// Called every frame by main.js: what the brush cursor should look like, and which unit is under it.
FO.updatePointer = function () {
  view.cursor = null; view.hoverUnit = null;
  if (!view.hover || pan) { canvas.classList.remove('grab'); view.picked = null; return; }
  const d = selDef(), tm = FO.teams[ui.team];
  if (erasing()) view.cursor = { r: Math.max(ui.brush, 14), color: '#1c1d22', fill: 'rgba(28,29,34,.07)' };
  else if (swapping(view.hover)) view.cursor = { r: Math.max(ui.brush, 14), color: tm.dark, fill: tm.color + '38' };
  else if (ui.sel.kind === 'unit' && d) {
    view.cursor = { r: Math.max(ui.brush, d.r), color: tm.color };
    if (d.bannerId) {
      const flag = FO.banners.get(d.bannerId);
      view.cursor.bannerRadius = flag.radius;
      view.cursor.bannerColor = flag.color;
    }
  }
  else if (ui.sel.kind === 'terrain' && d) view.cursor = ui.keep ? { r: terrainBrush(), color: d.edge || '#1c1d22', keep: true } : { r: terrainBrush(), color: d.edge || '#1c1d22', fill: 'rgba(28,29,34,.06)' };
  else if (ui.sel.kind === 'prop' && d) view.cursor = { r: d.r, color: '#1c1d22', fill: 'rgba(28,29,34,.06)' };
  else if (ui.sel.kind === 'nature' && d && d.route) view.cursor = world.mode === 'edit' ? { r: 7, color: '#1c1d22', fill: 'rgba(28,29,34,.25)' } : null;
  else if (ui.sel.kind === 'nature' && d) view.cursor = { r: Math.max(ui.brush, 14), color: '#1c1d22', fill: 'rgba(255,255,255,.22)' };
  else if (ui.sel.kind === 'power' && d) view.cursor = { r: d.radius, color: '#1c1d22', fill: world.mode === 'running' ? 'rgba(255,212,59,.3)' : 'rgba(28,29,34,.05)' };
  // Fighters that can be picked up here, or are being carried: ringed, with the brush drawn as the hand that has them.
  view.picked = null;
  const carrying = stroke && stroke.kind === 'move';
  const grabHit = !carrying && world.mode === 'edit' && !stroke && ui.sel.kind === 'unit' && !erasing() && !ui.recolor ? unitAt(view.hover) : null;
  canvas.classList.toggle('grab', !!grabHit);
  if (carrying || grabHit) {
    view.picked = carrying ? stroke.picks.map(p => p.u) : pickedAt(view.hover, grabHit);
    view.cursor = { r: Math.max(ui.brush, 14), color: '#1c1d22', fill: carrying ? 'rgba(28,29,34,.1)' : 'rgba(28,29,34,.05)', solid: true };
  }
  if (world.mode !== 'edit' && !stroke) {
    if (FO.fine && $('dock').classList.contains('shut')) view.cursor = null;
    if (FO.fine) {
      if (!tracking) view.hoverUnit = fighterAt(view.hover);
      return;
    }
    const h = view.hover; let best = null, bd = Infinity;
    world.forNear(h.x, h.y, FO.maxR, u => {
      if (!u.alive || u.under) return;
      const dd = Math.hypot(u.x - h.x, u.y - h.y);
      if (dd < u.def.r + 3 && dd < bd) { bd = dd; best = u; }
    });
    view.hoverUnit = best;
  }
};

/* =====================================================================
   WIRING
   ===================================================================== */
$('fightBtn').addEventListener('click', fight);
$('resetBtn').addEventListener('click', reset);
$('clearBtn').addEventListener('click', e => askClear(e.currentTarget));
$('clearYes').addEventListener('click', () => { closePops(); clearAll(); FO.toast('Cleared. Undo (Z) brings it back'); });
$('clearNo').addEventListener('click', () => togglePop('clearPop', false));
$('undoBtn').addEventListener('click', doUndo);
$('eraseBtn').addEventListener('click', () => setErase(!ui.erase));
$('recolorBtn').addEventListener('click', () => setRecolor(!ui.recolor));
for (const [m, id] of Object.entries(MODE_BTNS)) $(id).addEventListener('click', () => setMode(m));
$('brush').addEventListener('input', e => { ui.brush = +e.target.value; $('brushVal').textContent = ui.brush; });
function stepBrush(d) { ui.brush = FO.clamp(Math.round((ui.brush + d) / 10) * 10, 0, 140); $('brush').value = ui.brush; $('brushVal').textContent = ui.brush; }
$('brushDown').addEventListener('click', () => stepBrush(-10));
$('brushUp').addEventListener('click', () => stepBrush(10));
function setKeep(v) { ui.keep = v; $('keepBtn').setAttribute('aria-checked', String(v)); $('keepChip').setAttribute('aria-checked', String(v)); $('brushBtn').classList.toggle('keep', v); $('brushBtn').title = v ? 'Brush size and options (keeping existing terrain)' : 'Brush size and options'; }
$('keepBtn').addEventListener('click', () => setKeep(!ui.keep));
$('keepChip').addEventListener('click', () => setKeep(!ui.keep));
$('battlesBtn').addEventListener('click', () => { const open = !$('battles').classList.contains('hidden') && battlesView === 'scenarios'; closePops(); if (!open) openBattles('scenarios'); });
$('levelsBtn').addEventListener('click', () => { const open = !$('battles').classList.contains('hidden') && battlesView === 'run'; closePops(); if (!open) openBattles('run'); });
let leaveAsk = 0;
$('levelExit').addEventListener('click', () => {
  const mid = FO.playing && FO.playing.def.run && (world.mode === 'running' || world.mode === 'paused');
  if (mid && performance.now() - leaveAsk > 3500) { leaveAsk = performance.now(); FO.toast('Leaving now ends the run. Tap again to leave.', 3500); return; }
  leaveAsk = 0; exitLevel(true);
});
$('levelName').addEventListener('click', () => { if (FO.playing && FO.playing.def.blurb) FO.toast(FO.playing.def.blurb, 6500); });
$('genBtn').addEventListener('click', () => { closePops(); generate(); });
// The sandbox's field size: each tap steps to the next one. A new size starts with an empty field (a second tap confirms if there is anything to lose).
// (the last number is the most fighters that size allows: the limit is only a guard against a frozen page, and there is more room on a bigger field)
const SIZES = [['Normal', 1400, 880, 2500], ['Big', 2100, 1320, 5000], ['Huge', 2800, 1760, 10000], ['Vast', 4200, 2640, 20000]];
let sizeAsk = 0;
const syncSize = () => {
  const s = SIZES.find(q => q[1] === FO.FIELD[0]) || SIZES[0], b = $('sizeBtn');
  b.querySelector('b').textContent = 'Field: ' + s[0]; b.querySelector('span').textContent = `${s[1] / T} × ${s[2] / T} tiles. Tap for ${s === SIZES[SIZES.length - 1] ? 'the usual size' : 'a bigger field'}`;
};
$('sizeBtn').addEventListener('click', () => {
  if (FO.playing || world.mode !== 'edit') { FO.toast('Change the field size in the sandbox, between fights'); return; }
  const busy = world.units.length || world.props.length || world.tiles.some(t => t);
  if (busy && (!sizeAsk || performance.now() - sizeAsk > 5000)) { sizeAsk = performance.now(); FO.toast('A new size starts with an empty field. Tap again to go ahead.', 5000); return; }
  sizeAsk = 0;
  const n = SIZES[(SIZES.findIndex(q => q[1] === FO.FIELD[0]) + 1) % SIZES.length];
  const chosen=biomes && world.ground?.biome;
  FO.FIELD = [n[1], n[2]]; FO.MAX_UNITS = n[3]; FO.clearField(); world.resize(n[1], n[2]); FO.setMode('teams'); undo.length = 0; undoTrim();
  if (chosen) biomes.set(chosen,false);
  fitView(); syncUI(); syncSize(); FO.audio.play('click');
  FO.toast(`${n[0]} field: ${n[1] / T} × ${n[2] / T} tiles, up to ${n[3].toLocaleString()} fighters`, 3200);
});
$('balanceBtn').addEventListener('click', () => { closePops(); balance(); });
$('menuBtn').addEventListener('click', () => togglePop('menuPop'));
$('selBtn').addEventListener('click', () => togglePop('info'));
$('dockToggle').addEventListener('click', () => setDock($('dock').classList.contains('shut')));
$('brushBtn').addEventListener('click', () => togglePop('brushPop'));
$('helpBtn').addEventListener('click', () => togglePop('help'));
$('helpIco').addEventListener('click', () => togglePop('help'));
$('soundIco').addEventListener('click', () => { FO.audio.toggle(); syncSound(); FO.audio.play('click'); });
$('railBalance').addEventListener('click', () => { closePops(); balance(); });
$('railDouble').addEventListener('click', () => { closePops(); double(); });
$('doubleBtn').addEventListener('click', () => { closePops(); double(); });
$('railClear').addEventListener('click', e => askClear(e.currentTarget));
const soundBtn = $('soundBtn');
const syncSound = () => { soundBtn.textContent = FO.audio.on ? 'Sound on' : 'Sound off'; $('soundIco').classList.toggle('muted', !FO.audio.on); $('soundIco').title = FO.audio.on ? 'Sound is on (M)' : 'Sound is off (M)'; };
soundBtn.addEventListener('click', () => { FO.audio.toggle(); syncSound(); FO.audio.play('click'); });
// The experimental manoeuvre rules (FO.tune lock, turn, rear, wait: see js/sim.js) were taken out of the menu: always off.
Object.assign(FO.tune, { lock: 0, turn: 0, rear: 0, wait: false });
FO.rulesOn = () => false;

window.addEventListener('keydown', e => {
  if (FO.march?.active || FO.home?.active) return;
  const tag = e.target.tagName;
  if (!$('biomePop').classList.contains('hidden')) {
    if (e.key==='Escape') closeBiomes();
    return;
  }
  if (FO.fine?.atlas && !$('battles').classList.contains('hidden')) {
    if (e.key === 'Escape') { togglePop('battles', false); $('battlesBtn').focus(); }
    return;
  }
  if (e.target.closest?.('.koReplay') && (e.code === 'Space' || e.key.startsWith('Arrow'))) return;
  if (tag === 'INPUT' && e.target.type !== 'range') return;
  if (e.key === 'Shift') { shiftDown = true; return; }
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) fight(); return; }
  const k = e.key.toLowerCase();
  if (e.key === '?') { const on = !document.body.classList.contains('hints'); setHints(on); FO.toast(on ? 'Shortcut hints on (? to hide)' : 'Shortcut hints off'); return; }
  if ((e.metaKey || e.ctrlKey) && k === 'z') { e.preventDefault(); doUndo(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (FO.playing && 'tgbxk1234'.includes(k)) return;          // sandbox tools: not in a level
  if (k >= '1' && k <= String(FO.teams.length)) setTeam(+k - 1);
  else if (k === 'e') setErase(!ui.erase);
  else if (k === 't') setRecolor(!ui.recolor);
  else if (k === 'z') doUndo();
  else if (k === 'r') reset();
  else if (k === 'f') { if (FO.fine && world.mode !== 'edit') setFollow(false); fitView(); }
  else if (FO.fine && k === 'h') $('showHp').click();
  else if (FO.fine && k === 'c' && world.mode !== 'edit') $('followCam').click();
  else if (FO.fine && k === 'arrowright' && world.mode === 'paused') { e.preventDefault(); stepFrame(); }
  else if (FO.fine && k === '/' && !FO.playing) { e.preventDefault(); setDock(true); find.focus(); }
  else if (k === 'g') generate();
  else if (k === 'b') balance();
  else if (k === 'x') double();
  else if (k === 'm') { FO.audio.toggle(); syncSound(); }
  else if (k === 'escape') {
    if (tracking) { watch.click(); return; }
    if (drawerOpen) {
      const base = drawerOpen; closeDrawer();
      if (FO.fine) document.querySelector('#cards [data-base="'+base+'"]')?.focus();
      return;
    }
    const anyPop = POPS.some(id => !$(id).classList.contains('hidden'));
    closePops(); setErase(false); setRecolor(false);
    if (!anyPop && (world.mode === 'over' || world.mode === 'paused')) reset();        // paused, or on the results screen: put everyone back where they started
  }
  else if (k === '[' || k === '-' || k === '_') stepBrush(-10);
  else if (k === ']' || k === '+' || k === '=') stepBrush(10);
  else if (k === 'k') setKeep(!ui.keep);
});
window.addEventListener('keyup', e => { if (e.key === 'Shift') shiftDown = false; });
window.addEventListener('blur', () => { shiftDown = false; });

$('cards').addEventListener('scroll', syncStrip, { passive: true });
$('cards').addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); $('cards').scrollBy({ left: e.deltaY, behavior: 'auto' }); } }, { passive: false });
$('cardsL').addEventListener('click', () => $('cards').scrollBy({ left: -$('cards').clientWidth * 0.7 }));
$('cardsR').addEventListener('click', () => $('cards').scrollBy({ left: $('cards').clientWidth * 0.7 }));
window.addEventListener('resize', syncStrip);
// Who-fights-whom sits above Fight on wide screens and in the menu otherwise.
const wideMQ = window.matchMedia('(min-width:1100px)');
function placeMode() {
  const seg = $('modeSeg');
  if (wideMQ.matches) $('fightBtn').before(seg); else document.querySelector('#menuPop .menusec').append(seg);
}
wideMQ.addEventListener('change', placeMode);
// Shortcut hints: faint key letters beside the tools (keyboards only). Off by default; the choice is remembered.
function setHints(on) {
  document.body.classList.toggle('hints', on); $('hintsBtn').setAttribute('aria-checked', String(on));
  try { localStorage.setItem('svgwars.hints', on ? '1' : '0'); } catch (e) { /* storage unavailable: not remembered */ }
}
$('hintsBtn').addEventListener('click', () => setHints(!document.body.classList.contains('hints')));
FO.initUI = function () {
  if (FO.guide) {
    $('fieldGuideBtn').addEventListener('click', () => {
      closePops(); closeDrawer(); FO.guide.open();
    });
  }
  if (FO.march) {
    const btn = $('marchBtn');
    btn.hidden = false;
    btn.classList.toggle('toHome', !!FO.home);
    if (!FO.home) { btn.querySelector('b').textContent = 'Play'; btn.querySelector('span').textContent = 'Lead a company'; }
    btn.addEventListener('click', () => {
      closePops(); closeDrawer(); stopWatching();
      if (FO.home) FO.home.open(); else FO.march.enter();
    });
  }
  let hintsOn = false; try { hintsOn = localStorage.getItem('svgwars.hints') === '1'; } catch (e) { /* default off */ }
  setHints(hintsOn);
  placeMode();
  $('biomeBtn').hidden=!biomes;
  $('battlesBtn').hidden=!!biomes;
  makeThumbs();
  if (FO.fine) {
    const q = new URLSearchParams(location.search);
    const scene=FO.scenarios.find(sc=>sc.id===q.get('scene')) || (!biomes && FO.scenarios[0]);
    if (!q.has('blank') && scene) FO.loadScenario(scene);
  }
  renderTabs(); renderCards(); renderInfo(); buildTeams(); buildSpeeds(); syncSound();
  if (!biomes && !FO.fine?.atlas) buildBattles();
  resize();
  new ResizeObserver(() => { resize(); fitView(); }).observe($('arena'));
  syncUI();
};
})();
