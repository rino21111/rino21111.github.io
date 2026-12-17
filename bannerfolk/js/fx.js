/* =====================================================================
   BANNERFOLK · effects
   Short-lived visuals (particles, rings, lightning, speech bubbles).
   Mechanics call FO.fx.*; render.js draws whatever is in world.fx.
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world;
const MAX_FX = 1400;
// Leave space for attacks, status cues and departures during dense volleys.
// A fall may replace a loose particle even if the reserve is already full.
const particles = new Set(['dot', 'spark', 'flame', 'smoke', 'shard']);
function push(f) {
  const list = world.fx;
  if (FO.flags.coherence && list.length >= MAX_FX - 96 && particles.has(f.kind)) return false;
  if (list.length < MAX_FX) list.push(f);
  else {
    if (!FO.flags.coherence || f.kind !== 'ghost') return false;
    const i = list.findIndex(p => particles.has(p.kind));
    if (i < 0) return false;
    list[i] = f;
  }
  return true;
}

const fx = FO.fx = {
  dots(x, y, color, n, speed, size) {
    for (let i = 0; i < n; i++) {
      const a = FO.vrand() * 6.28, s = (speed || 100) * (0.35 + FO.vrand() * 0.65), life = 0.3 + FO.vrand() * 0.35;
      push({ kind: 'dot', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: (size || 2) * (0.6 + FO.vrand() * 0.8), color, life, max: life });
    }
  },
  ring(x, y, r, color, width) { push({ kind: 'ring', x, y, r, color: color || '#1c1d22', w: width || 3, life: 0.32, max: 0.32 }); },
  slash(tg, nx, ny, color) {
    push({ kind: 'slash', x: tg.x - nx * tg.def.r * 0.5, y: tg.y - ny * tg.def.r * 0.5, a: Math.atan2(ny, nx), r: Math.max(8, tg.def.r * 0.9), color, life: 0.12, max: 0.12 });
  },
  tracer(x, y, x2, y2, color, w, a, b) {
    const life = FO.fine && a && b ? .25 : .14;
    push({ kind: 'tracer', x, y, x2, y2, color: color || '#ffb000', w: w || 2.2, life, max: life, a, b });
  },
  bolt(x, y, x2, y2, color) {
    const pts = [[x, y]], n = Math.max(2, Math.round(Math.hypot(x2 - x, y2 - y) / 16));
    for (let i = 1; i < n; i++) pts.push([x + (x2 - x) * i / n + (FO.vrand() - 0.5) * 14, y + (y2 - y) * i / n + (FO.vrand() - 0.5) * 14]);
    pts.push([x2, y2]);
    push({ kind: 'bolt', pts, color: color || '#7c5cff', life: 0.2, max: 0.2 });
  },
  beam(a, b, color, effect) { push({ kind: 'beam', a, b, color: color || '#27c26c', effect, life: 0.3, max: 0.3 }); },
  text(x, y, str, color, size) { push({ kind: 'text', x, y, str, color: color || '#1c1d22', size: size || 13, life: 0.8, max: 0.8 }); },
  glyph(x, y, g, size, life) { push({ kind: 'glyph', x, y, g, size: size || 14, life: life || 0.7, max: life || 0.7 }); },
  ghost(u, src) {
    const f = { kind: 'ghost', x: u.x, y: u.y + (u.def.flying ? -u.def.r * 0.45 : 0), def: u.def, team: u.team, face: u.face, life: 0.5, max: 0.5 };
    if (!push(f)) return false;
    if (FO.fine?.departure) FO.fine.departure(f, u, src);
    return true;
  },
  /* ---- the louder kit (FO.flags.spectacle; drawn in js/render.js, recipes in js/spectacle.js). Visual dice only. ---- */
  glow(x, y, r, color, a, life) { life = life || 0.35; push({ kind: 'glow', x, y, r, color, a: a == null ? 0.8 : a, life, max: life }); },
  wave(x, y, r, color, w, life) { life = life || 0.5; push({ kind: 'wave', ground: true, x, y, r, color, w: w || 6, life, max: life }); },
  pillar(x, y, w, h, color, life) { life = life || 0.45; push({ kind: 'pillar', x, y, w, h: h || 420, color, life, max: life }); },
  lance(x, y, x2, y2, color, w, life) { life = life || 0.4; push({ kind: 'lance', x, y, x2, y2, color, w: w || 10, life, max: life }); },
  fbolt(x, y, x2, y2, color, forks, w) {      // lightning with a glow, and forks that wander off it
    const line = (x, y, x2, y2, j) => { const pts = [[x, y]], n = Math.max(2, Math.round(Math.hypot(x2 - x, y2 - y) / 14)); for (let i = 1; i < n; i++) pts.push([x + (x2 - x) * i / n + (FO.vrand() - 0.5) * j, y + (y2 - y) * i / n + (FO.vrand() - 0.5) * j]); pts.push([x2, y2]); return pts; };
    const main = line(x, y, x2, y2, 18), br = [];
    for (let i = 0; i < (forks || 0); i++) { const q = main[1 + Math.floor(FO.vrand() * Math.max(1, main.length - 2))], a = Math.atan2(y2 - y, x2 - x) + (FO.vrand() - 0.5) * 2, L = 18 + FO.vrand() * 34; br.push(line(q[0], q[1], q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L, 10)); }
    push({ kind: 'fbolt', x, y, pts: main, br, color: color || '#ffe066', w: w || 3, life: 0.26, max: 0.26 });
  },
  sparks(x, y, color, n, speed, len, g) {
    for (let i = 0; i < n; i++) { const a = FO.vrand() * 6.283, s = (speed || 180) * (0.4 + FO.vrand() * 0.6), life = 0.25 + FO.vrand() * 0.3; push({ kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: g == null ? 260 : g, len: len || 0.05, color, life, max: life }); }
  },
  flames(x, y, color, n, spread, size, rise) {
    for (let i = 0; i < n; i++) { const life = 0.35 + FO.vrand() * 0.4; push({ kind: 'flame', x: x + (FO.vrand() - 0.5) * 2 * (spread || 10), y: y + (FO.vrand() - 0.5) * (spread || 10), vx: (FO.vrand() - 0.5) * 26, vy: -(rise || 60) * (0.6 + FO.vrand() * 0.7), r: (size || 9) * (0.6 + FO.vrand() * 0.7), color, life, max: life }); }
  },
  smoke(x, y, n, size, color) {
    for (let i = 0; i < n; i++) { const life = 0.6 + FO.vrand() * 0.6; push({ kind: 'smoke', x: x + (FO.vrand() - 0.5) * size, y: y + (FO.vrand() - 0.5) * size * 0.6, vx: (FO.vrand() - 0.5) * 20, vy: -18 - FO.vrand() * 22, r: (size || 12) * (0.4 + FO.vrand() * 0.4), color: color || 'rgba(40,36,44,1)', life, max: life }); }
  },
  shards(x, y, color, n, speed, size) {
    for (let i = 0; i < n; i++) { const a = FO.vrand() * 6.283, s = (speed || 200) * (0.4 + FO.vrand() * 0.6), life = 0.4 + FO.vrand() * 0.35; push({ kind: 'shard', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, rot: a, vr: (FO.vrand() - 0.5) * 16, r: (size || 5) * (0.6 + FO.vrand() * 0.8), color, life, max: life }); }
  },
  crack(x, y, r, n) {
    const rays = []; for (let i = 0; i < (n || 6); i++) { const a = i / (n || 6) * 6.283 + FO.vrand() * 0.6, pts = [[0, 0]]; let d = 0; while (d < r) { d += r * (0.2 + FO.vrand() * 0.2); const b = a + (FO.vrand() - 0.5) * 0.7; pts.push([Math.cos(b) * d, Math.sin(b) * d * 0.7]); } rays.push(pts); }
    push({ kind: 'crack', ground: true, x, y, r, rays, life: 1.6, max: 1.6 });
  },
  sigil(x, y, r, color, life, n) { life = life || 0.9; push({ kind: 'sigil', ground: true, x, y, r, color, n: n || 5, spin: FO.vrand() * 6.283, life, max: life }); },
  call(x, y, str, color, size) {      // an ability's name, shouted: it pops, then drifts
    let n = 0; for (const f of world.fx) if (f.kind === 'call') { if (f.str === str && Math.abs(f.x - x) + Math.abs(f.y - y) < 60) return; n++; }
    if (n >= 10) return;
    push({ kind: 'call', x, y, str, color: color || '#1c1d22', size: size || 16, life: 1, max: 1 });
  },
  say(u, text) {
    if (!text) return;
    let n = 0;
    for (const f of world.fx) if (f.kind === 'bubble') { if (f.u === u) return; n++; }
    if (n >= 6) return;
    push({ kind: 'bubble', u, text, life: 1.9, max: 1.9 });
  },
};

FO.updateFx = function (dt) {
  const list = world.fx;
  for (let i = list.length - 1; i >= 0; i--) {
    const f = list[i];
    f.life -= dt;
    if (f.kind === 'dot') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.9; f.vy *= 0.9; }
    else if (f.kind === 'text' || f.kind === 'glyph') f.y -= 26 * dt;
    else if (f.kind === 'spark' || f.kind === 'shard') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.g == null ? 420 : f.g) * dt; f.vx *= 0.97; if (f.vr) f.rot += f.vr * dt; }
    else if (f.kind === 'flame') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.94; }
    else if (f.kind === 'smoke') { f.x += f.vx * dt; f.y += f.vy * dt; f.r += 14 * dt; }
    else if (f.kind === 'call') f.y -= 12 * dt;
    else if (f.kind === 'bubble' && !f.u.alive) f.life = Math.min(f.life, 0.15);
    if (f.life <= 0) { list[i] = list[list.length - 1]; list.pop(); }
  }
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 40);
};
FO.shake = amt => { world.shake = Math.min(14, Math.max(world.shake, amt)); };

/* ---------- reactions to game events ---------- */
const GENERIC_KILL = ['Ha!', 'Next!', 'Got one!', 'Too easy', 'Boop', 'Sorry!', 'Who’s next?'];
const GENERIC_START = ['Charge!', 'Let’s go!', 'For glory!', 'Uh oh', 'Aaaah!'];

FO.on('hit', (t, amount) => {
  if (amount >= 60) { fx.text(t.x, t.y - t.def.r - 6, String(Math.round(amount)), '#1c1d22', amount >= 150 ? 18 : 14); }
  if (amount >= 80) FO.shake(Math.min(8, amount / 30));
});

FO.on('death', (t, src, o) => {
  const team = FO.teams[t.team];
  if (!(o && o.quiet)) {
    fx.dots(t.x, t.y, team.color, Math.min(16, 5 + (t.def.r / 3) | 0), 140, 1.5 + t.def.r * 0.12);
    fx.ghost(t, src);
    if (FO.decal) FO.decal(t.x, t.y, t.def.r, team.color);
    if (t.def.r >= 20) FO.shake(4 + t.def.r / 8);
  }
  if (src && src.alive && src !== t) {
    const q = src.def.quips;
    if (FO.chance(q ? 0.05 : 0.012)) fx.say(src, FO.pick(q || GENERIC_KILL));
  }
});

FO.on('boom', (x, y, R, look) => {
  const colors = look === 'dirt' ? ['#c9a26b', '#8a6a3e', '#e6cf9f'] : look === 'ice' ? ['#bfe6ff', '#7cc4ff', '#ffffff'] : look === 'pie' ? ['#f6d7a8', '#d9534f', '#fff3d6']
    : look === 'heal' ? ['#9af0be', '#27c26c', '#ffffff'] : look === 'goo' ? ['#8fe36b', '#4bb543', '#d9ffc9'] : ['#ffd34d', '#ff8a2a', '#e8452c'];
  for (const c of colors) fx.dots(x, y, c, Math.min(14, 4 + R / 8), 80 + R * 2, 2 + R / 28);
  fx.ring(x, y, R, look === 'ice' ? '#4aa8f0' : look === 'heal' ? '#27c26c' : '#1c1d22', 3);
  if (look === 'fire' && FO.decal) FO.decal(x, y, R * 0.55, '#3a2a22', 'scorch');
  if (look !== 'heal') FO.shake(Math.min(10, R / 9));
});

FO.on('tile-hit', (x, y) => { fx.dots(x, y, '#d9a066', 2, 80, 2); if (FO.audio) FO.audio.play('hit'); });
FO.on('tile-broken', (x, y) => { fx.dots(x, y, '#b9793d', 6, 130, 2.8); fx.dots(x, y, '#5a3a1e', 3, 90, 2); if (FO.audio) FO.audio.play('thump'); });
FO.on('shot-blocked', (x, y) => fx.dots(x, y, '#666a75', 3, 90, 1.3));

FO.on('start', () => {
  const us = world.units.slice().sort(() => FO.vrand() - 0.5);
  for (let i = 0; i < Math.min(5, us.length); i++) {
    const u = us[i];
    if (FO.chance(0.6)) fx.say(u, FO.pick(u.def.quips || GENERIC_START));
  }
});
})();
