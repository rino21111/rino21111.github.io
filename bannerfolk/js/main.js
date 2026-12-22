/* =====================================================================
   BANNERFOLK · boot + main loop
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world, view = FO.view;

FO.unitList.forEach(FO.prepUnit);
FO.initUI();
FO.syncUI();
const launch = new URL(location.href);
if (FO.march && launch.searchParams.get('march') === '1') {
  // A restart link can only open the prompt. Reloads resume normally.
  const askRestart = launch.searchParams.get('new') === '1';
  if (askRestart && location.protocol !== 'file:') {
    launch.searchParams.delete('new');
    history.replaceState(history.state,'',launch);
  }
  FO.march.enter(askRestart);
  if (!FO.march.active) FO.home?.open(false);
} else if (!['sandbox','blank','scene'].some(k => launch.searchParams.has(k))) FO.home?.open(false);

let last = performance.now(), acc = 0, hudT = 0;
// The frame counter in the corner: frames drawn a second, averaged over the last half second, and how many fighters are on the field.
// Tap it for a graph of the last two minutes: one reading every half second.
const fpsEl = document.getElementById('fps'); let fpsN = 0, fpsT = last;
const KEEP = 240, hist = [];                       // { f: frames a second, n: fighters }
const graph = document.getElementById('fpsGraph'), gc = document.getElementById('fpsCanvas'), ghead = document.getElementById('fpsHead');
let gHover = -1;
function drawFps() {
  if (!graph || graph.classList.contains('hidden')) return;
  const dpr = Math.min(3, window.devicePixelRatio || 1), cw = gc.clientWidth, ch = gc.clientHeight;
  if (gc.width !== Math.round(cw * dpr)) { gc.width = Math.round(cw * dpr); gc.height = Math.round(ch * dpr); }
  const g = gc.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cw, ch);
  const top = Math.max(60, Math.ceil(Math.max(0, ...hist.map(h => h.f)) / 30) * 30), L = 24, R = 4, T0 = 5, B = 4;
  const x = i => L + (cw - L - R) * (KEEP - hist.length + i) / (KEEP - 1), y = f => T0 + (ch - T0 - B) * (1 - Math.min(f, top) / top);
  g.font = '10px system-ui, sans-serif'; g.textAlign = 'right'; g.textBaseline = 'middle'; g.lineWidth = 1;
  for (let v = 0; v <= top; v += top > 120 ? 60 : 30) {                     // quiet guide lines; text in a muted ink, never the line's colour
    g.strokeStyle = v === 0 ? 'rgba(255,255,255,.4)' : 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(L, Math.round(y(v)) + 0.5); g.lineTo(cw - R, Math.round(y(v)) + 0.5); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.62)'; g.fillText(String(v), L - 5, y(v));
  }
  if (hist.length > 1) {
    g.strokeStyle = '#ffd43b'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
    hist.forEach((h, i) => { if (i) g.lineTo(x(i), y(h.f)); else g.moveTo(x(i), y(h.f)); }); g.stroke();
  }
  const at = gHover >= 0 && gHover < hist.length ? gHover : -1;
  if (at >= 0) {                                                             // the reading under the pointer
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(x(at)) + 0.5, T0); g.lineTo(Math.round(x(at)) + 0.5, ch - B); g.stroke();
    g.fillStyle = '#ffd43b'; g.strokeStyle = '#1c1d22'; g.lineWidth = 2; g.beginPath(); g.arc(x(at), y(hist[at].f), 4, 0, 6.29); g.fill(); g.stroke();
    const ago = (hist.length - 1 - at) / 2;
    ghead.textContent = `${ago ? ago.toFixed(ago % 1 ? 1 : 0) + ' s ago' : 'now'}: ${hist[at].f} fps · ${hist[at].n.toLocaleString()} fighters`;
  } else if (hist.length) {
    const fs = hist.map(h => h.f), avg = Math.round(fs.reduce((a, b) => a + b, 0) / fs.length);
    ghead.textContent = `now ${fs[fs.length - 1]} · lowest ${Math.min(...fs)} · average ${avg} fps`;
  } else ghead.textContent = 'Collecting…';
}
if (fpsEl && graph) {
  fpsEl.addEventListener('click', () => { const open = graph.classList.toggle('hidden'); fpsEl.setAttribute('aria-expanded', String(!open)); gHover = -1; drawFps(); });
  const pick = e => { const r = gc.getBoundingClientRect(), k = (e.clientX - r.left - 24) / (r.width - 28); gHover = Math.round(k * (KEEP - 1)) - (KEEP - hist.length); drawFps(); };
  gc.addEventListener('pointermove', pick); gc.addEventListener('pointerdown', pick);
  gc.addEventListener('pointerleave', () => { gHover = -1; drawFps(); });
}
function frame(now) {
  if (fpsEl && ++fpsN && now - fpsT >= 500) {
    const f = Math.round(fpsN * 1000 / (now - fpsT)); fpsN = 0; fpsT = now;
    fpsEl.textContent = `${f} fps · ${world.units.length}`;
    hist.push({ f, n: world.units.length }); if (hist.length > KEEP) { hist.shift(); if (gHover >= 0) gHover--; }
    drawFps();
  }
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (FO.home?.active) {                   // the menu has its own picture; the field behind it can wait
    acc = 0;
    FO.home.frame(now / 1000);
    requestAnimationFrame(frame);
    return;
  }
  if (FO.march?.active) {
    acc = 0;
    FO.march.frame(dt);
    requestAnimationFrame(frame);
    return;
  }
  if (world.mode === 'running') {
    const slow = FO.timeScale ? FO.timeScale() : 1;      // a marked moment plays slow (js/ui.js); the simulation's own steps are unchanged
    acc += dt * FO.ui.speed * slow;
    let n = 0;
    while (acc >= FO.DT && n < 10 && world.mode === 'running') { FO.step(FO.DT); acc -= FO.DT; n++; }
    if (n === 10) acc = 0;
    FO.updateFx(dt * FO.ui.speed * slow);
  } else {
    acc = 0;
    if (world.mode !== 'paused') { for (const u of world.units) u.moving = false; FO.updateFx(dt); }
    world.rebuildGrid();
  }
  FO.updatePointer();
  if (FO.direct) FO.direct(dt);            // the camera follows the fight on a small screen (js/ui.js)
  FO.render(view);
  FO.fine?.replay.sample(view);
  FO.fine?.director.title(view);
  if (FO.placeMapTag) FO.placeMapTag();
  if (FO.glfx) FO.glfx.frame(view);        // screen effects, when there are any to show
  hudT -= dt;
  if (hudT <= 0) { FO.updateTally(); hudT = 0.12; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(() => { FO.fitView(); requestAnimationFrame(frame); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => FO.fitView());

/* Hooks for automated tests (and for poking at things from the console). */
FO.test = {
  clear() { FO.clearField(); FO.syncUI(); },
  start() { const r = FO.startBattle(); FO.syncUI(); return r; },
  speed(v) { FO.ui.speed = v; },
  ffa(v) { FO.setMode(v ? 'ffa' : 'teams'); },
  mode(m) { FO.setMode(m); },
  spawn(id, x, y, team) { world.rebuildGrid(); return !!FO.spawn(id, x, y, team); },
  build(fn) { world.rebuildGrid(); fn(FO.builder()); },
  state() {
    return { mode: world.mode, t: world.time, alive: world.units.length, byTeam: FO.teams.map((_, i) => world.units.filter(u => u.team === i).length),
      result: world.result ? world.result.kind : null, shots: world.shots.length, fx: world.fx.length };
  },
  // run the simulation flat out, without rendering, until it ends or `seconds` of battle time pass
  renderMs(n) { const t0 = performance.now(); for (let i = 0; i < n; i++) FO.render(FO.view); return (performance.now() - t0) / n; },
  run(seconds) {
    const t0 = performance.now(); let steps = 0;
    while (world.mode === 'running' && world.time < seconds) { FO.step(FO.DT); steps++; }
    return { ms: performance.now() - t0, steps };
  },
};
})();
