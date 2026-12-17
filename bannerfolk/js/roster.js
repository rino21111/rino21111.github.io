/* =====================================================================
   BANNERFOLK · roster, first wave
   What the 2026 additions to the People and the Myths do. Each is one
   idea, built from the same parts as everything in mechanics.js:
     lance      a horseman's run-up (the rhino's charge, broken by rough ground)
     quiver     three javelins, then a knife; a javelin drags a shield down
     standard   friends near the banner never panic; they do when it falls
     builds     a builder hammers up a barricade where he stands, at the start
     frostpath  a frost wizard freezes the water in front of him
     engine     (an AI) a thing that stays where it is put: catapult, crypt
     spawner    something climbs out every few seconds
     clay       a golem's armour goes soft when wet, and shatters when frozen
     regen      a troll heals all the time, until fire sears it
     bridge     ...and is twice the troll on a bridge
     snatch     a harpy lifts a man-sized enemy and drops him on his friends
     maze       a minotaur is at home indoors and between walls
     heads      a hydra bites once per head, and a big blow grows another
     mimic      a doppelgänger starts the battle as a copy of an enemy
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world, fx = FO.fx, T = FO.TILE;
const tid = id => (FO.terrainById[id] ? FO.terrainById[id].index : 0);
const near = (u, R, fn) => world.forNear(u.x, u.y, R + FO.maxR, o => { if (o.alive && Math.hypot(o.x - u.x, o.y - u.y) <= R + o.def.r) fn(o); });

// Turn a fighter into another kind on the spot, keeping its share of health.
function morph(u, id) {
  // A temporary hex must return a trained ally to its own stats.
  const next = u.marchForm?.id===id ? u.marchForm : FO.units[id]; if (!next || next === u.def) return false;
  if (id==='frog' && u.def.marchPower) u.marchForm=u.def;
  FO.prepUnit(next);
  const frac = u.hp / u.maxHp;
  u.def = next; u.maxHp = next.hp; u.hp = Math.max(1, next.hp * frac); u.ts = {}; u.target = null; u.retT = 0; u.cd = Math.min(u.cd, 0.5); u.size = 1;
  if (next._onAnyDeath.length && world.watchers.indexOf(u) < 0) world.watchers.push(u);
  return true;
}
FO.morph = morph;

/* ---------- statuses ---------- */
FO.defineStatus('rallied', { name: 'Under the standard', color: 'rgba(255,214,90,.12)', rateMul: 1.25, tick(u) { if (FO.hasStatus(u, 'fear')) FO.clearStatus(u, 'fear'); } });
FO.defineStatus('rallied2', { name: 'Under the standard', color: 'rgba(255,214,90,.12)', tick(u) { u.rallied2 = world.time + 0.2; if (FO.hasStatus(u, 'fear')) FO.clearStatus(u, 'fear'); } });      // (rework: +3 a blow, see FO.damage)
FO.defineStatus('burdened', { name: 'Weighed down', color: 'rgba(150,110,60,.22)', speedMul: 0.85, tick(u) { u.noCatch = world.time + 0.2; } });

/* ---------- People ---------- */
// The lancer's run-up. Like the rhino's charge, but anything that slows a horse breaks it: mud, thorns, water, snow, a wood.
FO.defineTrait('lance', {
  label: 'Lance', desc: p => `After a clear run-up the first blow does ${p.mult || 3} times damage and bowls small fighters over. Mud, thorns, water, snow and woods break the run-up, and a pike stops it dead`,
  onUpdate(u, dt, p) {
    const td = world.terrainAt(u.x, u.y), rough = !!td && td.speedMul < 0.75;
    const on = FO.runUp(u, dt, rough) > (p.windup || 0.8);
    if (FO.flags.coherence) u.charging = on;
    if (on) { u.speedMul *= p.speed || 1.5; if (FO.chance(0.3)) fx.dots(u.x - u.vx * 0.05, u.y + u.def.r * 0.8, '#c9c2b4', 1, 30, 2.5); }
    u.hitMul = on ? (p.mult || 3) : 1;
  },
  onHit(u) { u.ts.run = 0; if (FO.flags.coherence) u.charging = false; },
});

FO.defineTrait('quiver', {
  label: 'Three javelins', desc: p => `Throws ${p.n || 3} javelins, then draws a knife. A javelin stuck in a shield drags it down: for six seconds that shield catches nothing`,
  onUpdate(u, dt, p) {
    const s = u.ts;
    if (u.firedT == null || u.firedT === s.last) return;
    s.last = u.firedT; s.n = (s.n || 0) + 1;
    if (s.n >= (p.n || 3)) morph(u, p.into);
  },
});

// The standard: the aura trait hands out 'rallied'; this is the other half, what happens when it falls.
FO.defineTrait('standard', {
  label: 'The standard', desc: p => FO.rw(p).noPanic ? `Friends within ${p.radius || 110} never panic, and every blow they land does 3 more damage` : `Friends within ${p.radius || 110} never panic and strike a quarter faster. When the standard falls, they panic`,
  onDeath(u, killer, p) {
    p = FO.rw(p);
    const R = p.radius || 110, src = killer && killer.alive ? killer : null;
    near(u, R, o => { if (o.side !== u.side || o === u) return; FO.clearStatus(o, 'rallied'); if (!p.noPanic) FO.applyStatus(o, 'fear', p.panic || 2, src || u); });
    fx.text(u.x, u.y - u.def.r - 8, 'The standard is down!', '#8a1c1c', 13);
  },
});
// He carries a flag, not a weapon: he keeps to the shoulder of the nearest friend who fights.
FO.ai.banner = function (u, dt) {
  const s = u.ts; s.t = (s.t || 0) - dt;
  if (s.t <= 0 || !u.friend || !u.friend.alive) {
    s.t = 0.4; let best = null, bd = Infinity;
    for (const o of world.units) {
      if (o === u || !o.alive || o.side !== u.side || o.def.ai !== 'fighter' || o.def.flying || o.carried) continue;
      const d = Math.hypot(o.x - u.x, o.y - u.y) + (FO.roleOf(o.def) === 'ranged' ? 0 : -60);      // (rather with the line than with the archers)
      if (d < bd) { bd = d; best = o; }
    }
    u.friend = best;
  }
  const f = u.friend; if (!f) return;
  // a few paces behind him, on the side away from whoever he is fighting
  const e = f.target && f.target.alive && f.target.side !== u.side ? f.target : null;
  let bx = -f.face, by = 0; if (e) { const q = Math.hypot(e.x - f.x, e.y - f.y) || 1; bx = (f.x - e.x) / q; by = (f.y - e.y) / q; }
  const gap = f.def.r + u.def.r + 26, spot = s.spot || (s.spot = { x: 0, y: 0 }); spot.x = FO.clamp(f.x + bx * gap, 12, FO.W - 12); spot.y = FO.clamp(f.y + by * gap, 12, FO.H - 12);
  FO.ai.sense(u, f, 'walk', dt);                                   // (the way to him, round walls if need be)
  if (u.wp) FO.ai.steer(u, f); else if (Math.hypot(spot.x - u.x, spot.y - u.y) > 10) { const d = Math.hypot(spot.x - u.x, spot.y - u.y); u.wantX = (spot.x - u.x) / d; u.wantY = (spot.y - u.y) / d; }
  u.face = f.face || u.face;
};

FO.defineTrait('builds', { label: 'Builder', desc: () => 'When the battle starts he hammers up a barricade in front of himself. A row of builders makes a palisade' });
FO.defineTrait('mimic', { label: 'Copies', desc: p => `When the battle starts it becomes a copy of the most expensive enemy worth ${p.max || 300} or less, for the whole fight` });
const OPEN = new Set(['grass', 'mud', 'snow', 'road', 'floor', 'paving']);
FO.on('start', () => {
  let built = 0;
  const all = world.units.slice();
  for (const u of all) {
    if (!u.alive) continue;
    const bt = u.def.traits.find(t => t.id === 'builds');
    if (bt) {
      // one tile, the next one toward the enemy, if it is open ground and nobody is standing in it
      const tx = Math.floor(u.x / T) + (u.face > 0 ? 1 : -1), ty = Math.floor(u.y / T);
      if (tx < 0 || ty < 0 || tx >= world.TC || ty >= world.TR) continue;
      const i = ty * world.TC + tx, td = FO.terrain[world.tiles[i]];
      if (td && !OPEN.has(td.id)) continue;
      const cx = (tx + 0.5) * T, cy = (ty + 0.5) * T;
      let taken = false; world.forNear(cx, cy, T, o => { if (o.alive && Math.abs(o.x - cx) < T * 0.5 + o.def.r * 0.5 && Math.abs(o.y - cy) < T * 0.5 + o.def.r * 0.5) taken = true; });
      if (taken) continue;
      if (world.setTile(i, tid('barricade'))) { built++; fx.dots(cx, cy, '#b08654', 5, 90, 2.2); }
      if (bt.p.thorns) for (const dy of [-1, 1]) {      // (an Engineer, js/trees.js: thorns on either side of the barricade)
        const j = (ty + dy) * world.TC + tx, d2 = ty + dy >= 0 && ty + dy < world.TR ? FO.terrain[world.tiles[j]] : null;
        if (ty + dy < 0 || ty + dy >= world.TR || (d2 && !OPEN.has(d2.id))) continue;
        if (world.setTile(j, tid('thorns'))) { built++; fx.dots(cx, cy + dy * T, '#557d36', 4, 80, 2); }
      }
    } else {
      const m = u.def.traits.find(t => t.id === 'mimic'); if (!m) continue;
      let best = null, bc = -1, bd = Infinity;
      for (const o of all) {
        if (!o.alive || o === u || (m.p.friend ? o.side !== u.side : o.side === u.side) || o.def.cost > (m.p.max || 300) || o.def.hidden || o.def.traits.some(t => t.id === 'mimic')) continue;      // (p.friend: the Understudy copies its own side)
        const d = Math.hypot(o.x - u.x, o.y - u.y);
        if (o.def.cost > bc || (o.def.cost === bc && d < bd)) { bc = o.def.cost; bd = d; best = o; }
      }
      if (!best) continue;
      const id = best.def.id;
      const mp = m.p;
      if (morph(u, id)) {
        u.hp = u.maxHp; u.copied = true; fx.ring(u.x, u.y, u.def.r + 12, '#7b2ff7', 3); fx.text(u.x, u.y - u.def.r - 8, 'a copy', '#5a2ab8', 12);
        if (mp.guard && mp.friend) FO.applyStatus(best, 'guarded', 9999, u);      // (Stand-in: half of every blow meant for the one it copied)
        for (let k = 1; k < (mp.n || 1); k++) { const c = FO.spawn(id, u.x - u.face * (u.def.r * 2 + 4) * k, u.y, u.team, { side: u.side }); if (c) { c.copied = true; fx.ring(c.x, c.y, c.def.r + 12, '#7b2ff7', 3); } }      // (Double: the copy arrives as p.n)
      }
    }
  }
  if (built) world.commitTiles();
});

FO.on('soft-land', (x, y, s) => { if (s && s.boom === 'ice') { fx.ring(x, y, s.splash, '#7cc4ff', 2); fx.dots(x, y, '#bfe6ff', 6, 70, 2); } });      // a burst of frost
// A frost wizard freezes the water just ahead of him, so whoever follows walks across.
FO.defineTrait('frostpath', {
  label: 'Freezes water', desc: () => 'Water in front of him turns to ice, and what his frost hits is chilled; anything soaked freezes solid',
  onUpdate(u, dt) {
    if (world.mode !== 'running' || !FO.react) return;
    const s = u.ts; s.fp = (s.fp || 0) - dt; if (s.fp > 0) return; s.fp = 0.35;
    const dx = u.target && u.target.alive ? u.target.x - u.x : u.face, dy = u.target && u.target.alive ? u.target.y - u.y : 0, d = Math.hypot(dx, dy) || 1;
    for (const k of [0.3, 1.2, 2.2]) { const x = u.x + dx / d * T * k, y = u.y + dy / d * T * k, td = world.terrainAt(x, y); if (td && td.id === 'water') FO.react.chill(x, y, T * 0.9); }
  },
});

/* ---------- things that stay where they are put ---------- */
// Stone gives way under a boulder: wall and window tiles within r go.
FO.smashAt = function (x, y, r, also) {
  const W = tid('wall'), WI = tid('window'), more = (also || []).map(tid); let n = 0;
  for (let ty = Math.max(0, Math.floor((y - r) / T)); ty <= Math.min(world.TR - 1, Math.floor((y + r) / T)); ty++)
    for (let tx = Math.max(0, Math.floor((x - r) / T)); tx <= Math.min(world.TC - 1, Math.floor((x + r) / T)); tx++) {
      const i = ty * world.TC + tx, t = world.tiles[i]; if (!t || (t !== W && t !== WI && more.indexOf(t) < 0)) continue;
      const cx = (tx + 0.5) * T, cy = (ty + 0.5) * T; if ((cx - x) ** 2 + (cy - y) ** 2 > r * r) continue;
      if (world.setTile(i, 0)) { n++; FO.emit('tile-broken', cx, cy, i); }
    }
  if (n) world.commitTiles();
  return n;
};
// An engine does not move. If it has a ranged attack it picks, among the enemies between its minimum range and its
// range, the one standing in the thickest crowd.
FO.ai.engine = function (u, dt) {
  const s = u.ts, a = u.def.attack;
  if (s.hx == null) { s.hx = u.x; s.hy = u.y; }
  u.x = s.hx; u.y = s.hy; u.kx = 0; u.ky = 0;
  if (!(a.range > 0)) return;
  s.look = (s.look || 0) - dt;
  if (s.look <= 0 || !u.target || !u.target.alive) {
    s.look = 0.5;
    const lo = a.min || 0, hi = a.range * FO.sightMul(u, a), R = a.splash || 40;
    let best = null, bs = -1;
    for (const o of world.units) {
      if (!o.alive || o.side === u.side || o.untargetable || o.under) continue;
      const d = Math.hypot(o.x - u.x, o.y - u.y); if (d < lo || d > hi) continue;
      let n = 0, mine = 0;
      world.forNear(o.x, o.y, R + FO.maxR, q => { if (!q.alive || Math.hypot(q.x - o.x, q.y - o.y) > R + q.def.r) return; if (q.side === u.side) mine += q.def.cost; else n += Math.min(60, q.def.cost); });
      const sc = n - (a.all ? mine * 1.5 : 0) + (o === u.target ? 8 : 0);
      if (sc > bs) { bs = sc; best = o; }
    }
    u.target = bs > 0 ? best : null;
  }
  // FO.flags.polish: once the field has gone quiet (world.limber, js/sim.js) an engine with nothing in reach is rolled
  // forward by its crew until something is. Catapults left on both sides, out of each other's reach, ended a third of the
  // fights against The battery in a standoff.
  if (!u.target && world.limber && FO.flags.polish !== false && world.time - world.limber < 40) {
    let e = null, bd = Infinity; for (const o of world.units) { if (!o.alive || o.side === u.side || o.untargetable) continue; const d = Math.hypot(o.x - u.x, o.y - u.y); if (d < bd) { bd = d; e = o; } }
    if (e && bd > a.range * FO.sightMul(u, a) * 0.95) { const v = 34 * dt, nx = s.hx + (e.x - u.x) / bd * v, ny = s.hy + (e.y - u.y) / bd * v, td = world.terrainAt(nx, ny);
      if (!(td && (td.solid || td.id === 'water'))) { s.hx = u.x = nx; s.hy = u.y = ny; u.face = e.x > u.x ? 1 : -1; world.rolling = world.time; s.look = Math.min(s.look, 0.2); } }
  }
  const tg = u.target; if (!tg) return;
  const dx = tg.x - u.x, dy = tg.y - u.y, d = Math.hypot(dx, dy) || 1;
  if (Math.abs(dx) > 2) u.face = dx > 0 ? 1 : -1;
  if (u.cd <= 0 && d >= (a.min || 0)) { u.def._atk.fire(u, tg, a, dx / d, dy / d, d); u.cd = a.cd * (0.9 + Math.random() * 0.2); u.firedT = world.time; u.swing = 0.3; }
};

FO.defineTrait('spawner', {
  label: 'Spawns', desc: p => `A ${FO.units[p.into] ? FO.units[p.into].name.toLowerCase() : 'fighter'} climbs out every ${p.every || 4} seconds, ${p.max || 15} in all`,
  onUpdate(u, dt, p) {
    if (world.mode !== 'running') return;
    const s = u.ts; s.sp = (s.sp == null ? 1.5 : s.sp) - dt;
    if (s.sp > 0 || (s.made || 0) >= (p.max || 15)) return;
    s.sp = p.every || 4;
    const nth = p.nth && FO.units[p.nth[1]] && ((s.made || 0) + 1) % p.nth[0] === 0;      // (Mausoleum: every p.nth[0]th one is a p.nth[1], with p.nth[2] times the health)
    const kid = FO.units[nth ? p.nth[1] : p.into]; if (!kid || (kid.undead && FO.hallowed(u.x, u.y, u.side))) return;
    for (let k = 0; k < 8; k++) {
      const a = (u.face > 0 ? 0 : Math.PI) + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.7, x = u.x + Math.cos(a) * (u.def.r + kid.r + 3), y = u.y + Math.sin(a) * (u.def.r + kid.r + 3);
      if (x < 8 || y < 8 || x > FO.W - 8 || y > FO.H - 8 || !world.fits(x, y, kid.r * 0.9)) continue;
      const c = FO.spawn(kid, x, y, u.team, { side: u.side });
      if (c) { s.made = (s.made || 0) + 1; c.face = u.face; fx.dots(x, y, '#cfc8bb', 4, 70, 2); if (nth && p.nth[2]) { c.maxHp *= p.nth[2]; c.hp = c.maxHp; c.size = 1.35; } }
      return;
    }
  },
});

/* ---------- Myths ---------- */
FO.defineTrait('clay', {
  label: 'Clay', desc: () => 'Wet, the clay goes soft and its armour is gone. Frozen and then struck, it shatters: three times the damage',
  onDamaged(u, amount, src, o) {
    if (FO.hasStatus(u, 'frozen')) { if (!o.quiet) fx.dots(u.x, u.y, '#d9c3a3', 4, 110, 2.4); return amount * 3; }
    return u.wet && !o.pure ? amount + u.def.armor : amount;
  },
});

FO.defineTrait('regen', {
  label: 'Heals', desc: p => `Heals ${Math.round((p.pct || 0.04) * 100)}% of its health every second. Fire stops that for the rest of the fight`,
  onUpdate(u, dt, p) {
    const s = u.ts;
    if (s.seared) return;
    if (FO.hasStatus(u, 'burn')) { s.seared = true; fx.text(u.x, u.y - u.def.r - 8, 'seared', '#c8452e', 13); return; }
    if (u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * (p.pct || 0.04) * dt);
  },
  onDamaged(u, amount, src, o) { if (o.el === 'fire' && !u.ts.seared) { u.ts.seared = true; fx.text(u.x, u.y - u.def.r - 8, 'seared', '#c8452e', 13); } return amount; },
});
// On a bridge: a road tile with water, a pit, lava, bog or ice beside it.
const LOW = new Set(['water', 'pit', 'lava', 'bog', 'ice']);
function onBridge(u) {
  const td = world.terrainAt(u.x, u.y); if (!td || td.id !== 'road') return false;
  for (const [dx, dy] of [[T, 0], [-T, 0], [0, T], [0, -T]]) { const n = world.terrainAt(u.x + dx, u.y + dy); if (n && LOW.has(n.id)) return true; }
  return false;
}
FO.defineTrait('bridge', {
  label: 'Under the bridge', desc: () => 'On a bridge it hits twice as hard and takes half the damage',
  onUpdate(u, dt) { const s = u.ts; s.bt = (s.bt || 0) - dt; if (s.bt <= 0) { s.bt = 0.3; s.br = onBridge(u); } if (s.br) u.hitMul = Math.max(u.hitMul, 2); },
  onDamaged(u, amount) { return u.ts.br ? amount * 0.5 : amount; },
});

const liftable = (o, p) => o.alive && !o.carried && !o.under && !o.rider && !o.untargetable && !o.def.flying && !o.def.grid && o.def.speed > 0 && o.def.r <= (p.maxR || 14) && o.def.mass <= (p.maxMass || 2.6);
FO.defineTrait('snatch', {
  label: 'Snatches', desc: p => `Every ${p.cd || 5}s she lifts a man-sized enemy into the air and drops him on his own side. The fall hurts him and whoever he lands on. Anyone big or heavy stays put`,
  onUpdate(u, dt) { if (u.ts.sn > 0) u.ts.sn -= dt; },
  onHit(u, tg, dealt, o, p) {
    const s = u.ts;
    if (s.sn > 0 || o.bonus || world.mode !== 'running' || !liftable(tg, p)) return;
    s.sn = p.cd || 5;
    // drop him on the nearest of his friends who is a little way off; failing that, where he stood
    let to = null, bd = Infinity;
    world.forNear(tg.x, tg.y, 200, q => { if (!q.alive || q === tg || q.side !== tg.side || q.def.flying) return; const d = Math.hypot(q.x - tg.x, q.y - tg.y); if (d > 34 && d < 200 && d < bd) { bd = d; to = q; } });
    const x1 = to ? to.x : tg.x, y1 = to ? to.y : tg.y;
    tg.carried = true; tg.untargetable = true; tg.st.length = 0;
    tg.thrown = { t: 0, dur: 1.15, x0: tg.x, y0: tg.y, x1, y1, fx: tg.x, fy: tg.y, h: 95, dir: x1 >= tg.x ? 1 : -1, dmg: p.hit || 25, fall: p.fall || 40, drop: true, by: u, quake: p.quake || 0 };
    u.target = null; u.retT = 0;
    fx.say(tg, FO.pick(['Put me down!', 'Aaaah', 'Not the face']));
    FO.emit('shoot', u, 'whoosh');
  },
});

FO.defineTrait('maze', {
  label: 'At home in a maze', desc: p => `Indoors, or with walls close on both sides, it hits ${p.dmg || 1.5} times as hard and takes ${Math.round((1 - (p.take || 0.6)) * 100)}% less. In the open it is an ordinary brute`,
  onUpdate(u, dt, p) {
    const s = u.ts; s.mt = (s.mt || 0) - dt;
    if (s.mt <= 0) {
      s.mt = 0.3;
      const td = world.terrainAt(u.x, u.y), R = u.def.r + 2.2 * T, sol = (dx, dy) => world.solidAt(u.x + dx, u.y + dy);
      const was = s.in; s.in = !!(td && (td.id === 'floor' || td.id === 'paving')) || (sol(R, 0) && sol(-R, 0)) || (sol(0, R) && sol(0, -R));
      if (s.in && !was && world.mode === 'running') fx.ring(u.x, u.y, u.def.r + 8, '#8a1c1c', 3);
    }
    if (s.in) u.hitMul = Math.max(u.hitMul, p.dmg || 1.5);
  },
  onDamaged(u, amount, src, o, p) { return u.ts.in ? amount * (p.take || 0.6) : amount; },
});

FO.defineTrait('heads', {
  label: 'Many heads', desc: p => `One bite for each head, ${p.n || 3} to begin with. A single blow of ${p.cut || 60} or more takes a head off and two grow back (up to ${p.max || 9}), unless it is burning: fire sears the stump`,
  onHit(u, tg, dealt, o, p) {
    if (o.bonus || !o.direct) return;
    const n = (u.ts.heads || p.n || 3) - 1, a = u.def.attack, reach = u.def.r + (a.reach || 4) + 16, list = [];
    world.forNear(u.x, u.y, reach + FO.maxR, q => { if (!q.alive || q === tg || q.side === u.side || q.untargetable) return; const d = Math.hypot(q.x - u.x, q.y - u.y) - q.def.r; if (d < reach) list.push([d, q]); });
    list.sort((x, y) => x[0] - y[0]);
    for (const [, q] of list.slice(0, n)) { const dx = q.x - u.x, dy = q.y - u.y, d = Math.hypot(dx, dy) || 1; FO.damage(q, a.dmg, u, { nx: dx / d, ny: dy / d, knock: a.knock, bonus: true }); fx.slash(q, dx / d, dy / d, FO.teams[u.team].dark); }
    if (tg.alive && list.length < n) FO.damage(tg, a.dmg * Math.min(2, n - list.length) * 0.5, u, { bonus: true });      // heads with nobody else to bite go for the same one, half-heartedly
  },
  onDamaged(u, amount, src, o, p) {
    const s = u.ts, h = s.heads || p.n || 3;
    if (o.bonus || o.quiet || amount < (p.cut || 60) || h >= (p.max || 9) || (!p.fireproof && (o.el === 'fire' || FO.hasStatus(u, 'burn')))) return amount;      // (fireproof: the Fire hydra's stumps do not sear)
    s.heads = h + 1; u.size = 1 + 0.04 * (s.heads - (p.n || 3));
    const gain = u.def.hp * (p.grow || 0.08); u.maxHp += gain; u.hp += gain;
    fx.text(u.x, u.y - u.def.r - 10, s.heads + ' heads!', '#2f7a3a', 15); fx.ring(u.x, u.y, u.def.r + 10, '#4bb543', 3); u.pop = 0.25;
    return amount;
  },
});

/* =====================================================================
   The second wave
     longshot   (an attack) a longbow: far further once he has stood still, nothing up close
     phalanx    a hoplite is stronger for each hoplite at his shoulder
     net        a net fighter's net holds a man-sized enemy where he is
     unseen     an assassin cannot be seen until she strikes, or is smelt, or bumped into
     hallow     the dead burn near a priest, and nothing near him gets back up
     sapper     (an AI) runs at the wall in the way and blows a hole in it
     curse      whoever kills a mummy is cursed, unless it burned
     song       a siren's song walks the living toward her
     warden     (an AI) cerberus keeps to the spot it was put on
     thicket    a dryad's thorns spring up round her, and her roots hold whoever stands in green
     hex        a witch turns the dearest enemy in range into a frog for a while
     perch      (an AI) a gargoyle is a statue until someone comes close
     skittish   goblins run when the odds near them are bad
   ===================================================================== */
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/* ---------- People ---------- */
FO.defineAttack('longshot', {
  los: 'shot',
  reach: (u, tg, a) => (u.ts.planted ? a.range : a.short || 200),
  fire(u, tg, a, nx, ny, d) { FO.attacks.shoot.fire(u, tg, a, nx, ny, d); },
});
FO.defineTrait('longbow', {
  label: 'Longbow', desc: p => `Once he has stood still for ${p.plant || 2} seconds he shoots half as far again as an archer. He cannot shoot at anything close`,
  onUpdate(u, dt, p) { const s = u.ts; s.still = u.moving ? 0 : (s.still || 0) + dt; const was = s.planted; s.planted = s.still >= (p.plant || 2); if (s.planted && !was && world.mode === 'running') fx.dots(u.x, u.y + u.def.r * 0.8, '#b9793d', 3, 40, 2); },
});

// The same shoulder can support a stronger blow and a locked shield.
// A carried or hidden ally cannot hold their place in the line.
FO.phalanxMate = o => !o.carried && !o.under && !o.untargetable && (o.def.marchLine || o.def.traits.some(t => t.id === 'phalanx'));
FO.defineTrait('phalanx', {
  label: 'Phalanx', desc: p => `For each hoplite at his shoulder (up to ${p.max || 2}) he hits ${Math.round((p.dmg || 0.3) * 100)}% harder and takes ${Math.round((p.take || 0.2) * 100)}% less. Alone he is a poor spearman`,
  onUpdate(u, dt, p) {
    const s = u.ts; s.pt = (s.pt || 0) - dt;
    if (s.pt <= 0) {
      s.pt = 0.3; let n = 0;
      world.forNear(u.x, u.y, 40, o => {
        if (o === u || !o.alive || o.side !== u.side || dist(o, u) >= u.def.r * 2 + 12) return;
        if (FO.flags.coherence ? FO.phalanxMate(o) : o.def.id === u.def.id) n++;
      });
      s.n = Math.min(p.max || 2, n);
    }
    if (s.n) u.hitMul = Math.max(u.hitMul, 1 + (p.dmg || 0.3) * s.n);
  },
  onDamaged(u, amount, src, o, p) { return amount * (1 - (p.take || 0.2) * (u.ts.n || 0)); },
});

FO.defineTrait('net', {
  label: 'Net', desc: p => `Every ${p.cd || 5}s he throws a net that holds a man-sized enemy where it stands for ${p.hold || 3}s. Giants tear it`,
  onUpdate(u, dt, p) {
    const s = u.ts; s.net = (s.net == null ? 1 : s.net) - dt;
    const tg = u.target;
    if (s.net > 0 || world.mode !== 'running' || u.stunned || !tg || !tg.alive || tg.side === u.side || tg.def.r >= 22 || FO.hasStatus(tg, 'rooted')) return;
    const d = dist(tg, u); if (d > (p.range || 130) || d < 20) return;
    s.net = p.cd || 5;
    const spd = 420, a = Math.atan2(tg.y + tg.vy * d / spd - u.y, tg.x + tg.vx * d / spd - u.x);
    FO.shoot({ look: 'glyph', glyph: '🕸️', x: u.x, y: u.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, ax: tg.x, ay: tg.y, life: (p.range || 130) * 1.4 / spd, dmg: 2, side: u.side, src: u, rad: 6, air: true, inflict: ['rooted', p.hold || 3] });
    FO.emit('shoot', u, 'whoosh');
  },
});

// Unseen: nobody can target or hurt her. She makes for the most valuable enemy at the back. She is seen when she
// strikes (four times as hard), when an enemy with a nose (a boar) comes near, or when she bumps into an enemy on the way.
FO.defineTrait('unseen', {
  label: 'Unseen', desc: p => `Nobody can see her until she strikes, and that first strike does ${p.mult || 4} times damage. She goes for the most valuable enemy at the back. Boars smell her, and anyone she bumps into sees her`,
  onUpdate(u, dt, p) {
    const s = u.ts;
    if (world.mode !== 'running') { u.unseen = false; return; }
    if (s.seen) return;
    if (s.seen == null) { s.seen = false; u.unseen = true; u.untargetable = true; }
    s.ut = (s.ut || 0) - dt;
    if (s.ut <= 0) {
      s.ut = 0.25; let found = false, best = null, bs = -1;
      for (const o of world.units) {
        if (!o.alive || o.side === u.side || o.untargetable) continue;
        const d = dist(o, u);
        if ((o.def.nose && d < (p.smell || 80)) || (o !== s.mark && d < o.def.r + u.def.r + 3)) { found = true; break; }
        const role = FO.roleOf(o.def), sc = o.def.cost * (role === 'ranged' || role === 'support' ? 2 : 1) - d * 0.05;
        if (sc > bs && o.def.r < 22) { bs = sc; best = o; }
      }
      if (found) return reveal(u, 'Seen!');
      s.mark = best;
    }
    if (s.mark && s.mark.alive) { u.target = s.mark; u.retT = 1; u.hitMul = p.mult || 4; }
  },
  onHit(u) { if (u.ts.seen === false) reveal(u, null); },
});
function reveal(u, say) { u.ts.seen = true; u.unseen = false; u.untargetable = false; u.retT = 0; if (say) u.hitMul = 1; if (say) fx.text(u.x, u.y - u.def.r - 6, say, '#8a1c1c', 12); fx.ring(u.x, u.y, u.def.r + 8, '#2a2c36', 2); }

// Holy ground: within a priest's reach the dead burn, and nothing gets back up (FO.hallowed is asked by the
// necromancer, the zombie and the crypt).
const priests = [];
FO.hallowed = (x, y, side) => { for (const q of priests) if (q.u.alive && q.u.side !== side && Math.hypot(q.u.x - x, q.u.y - y) < q.R) return true; return false; };
FO.defineTrait('hallow', {
  label: 'Holy ground', desc: p => `The dead within ${p.radius || 120} burn in the light, and nothing there gets back up: no raising, no infection, nothing out of a crypt`,
  onSpawn(u, p) { priests.push({ u, R: p.radius || 120 }); },
  onUpdate(u, dt, p) {
    if (world.mode !== 'running') return;
    const s = u.ts; s.ht = (s.ht || 0) - dt; if (s.ht > 0) return; s.ht = 0.25;
    near(u, p.radius || 120, o => { if (o.side === u.side || !o.def.undead) return; FO.damage(o, (p.dps || 10) * 0.25, u, { pure: true, quiet: true }); if (FO.chance(0.3)) fx.dots(o.x, o.y - o.def.r * 0.4, '#fff3c4', 1, 40, 2); });
  },
});
FO.on('start', () => { for (let i = priests.length - 1; i >= 0; i--) if (!priests[i].u.alive || world.units.indexOf(priests[i].u) < 0) priests.splice(i, 1); });
FO.on('field', () => { priests.length = 0; });

// (rework) The Air Wizard's gale: arrows, bolts and javelins that come near him are blown aside, and the gust that hits one
// enemy throws everything light around it back too, into each other. Anything heavy stands in the wind.
FO.defineTrait('gale', {
  label: 'Gale', desc: p => `Arrows, bolts and javelins that come within ${p.ward || 70} of him are blown aside. His gust throws the enemy it hits and everything light within ${p.spread || 45} of it back, and they hurt each other landing. Nothing heavy is moved`,
  onUpdate(u, dt, p) {
    if (!FO.flags.rework || world.mode !== 'running' || u.stunned) return;
    const R = p.ward || 70, R2 = R * R, sh = world.shots;
    for (let i = sh.length - 1; i >= 0; i--) {
      const q = sh[i]; if (q.side === u.side || !(q.look === 'arrow' || q.pinpoint)) continue;
      const dx = q.x - u.x, dy = q.y - u.y; if (dx * dx + dy * dy > R2) continue;
      if (Math.random() < 0.5) fx.dots(q.x, q.y, '#e9f7ff', 3, 70, 1.6);
      sh[i] = sh[sh.length - 1]; sh.pop();
    }
  },
  onHit(u, t, amount, o, p) {
    if (!FO.flags.rework || !o.shot) return;
    const S = p.spread || 45, nx = o.nx || 0, ny = o.ny || 0;
    world.forNear(t.x, t.y, S + FO.maxR, q => {
      if (!q.alive || q === t || q.side === u.side || q.untargetable || q.def.mass >= (p.heavy || 3) || dist(q, t) > S + q.def.r) return;
      FO.damage(q, p.bump || 8, u, { nx, ny, knock: 320 });
    });
    if (t.alive && t.def.mass < (p.heavy || 3)) FO.damage(t, p.bump || 8, u, { pure: true, quiet: true });
  },
});

// A sapper: the first wall on the straight line between him and the enemy. He runs to it, lights a fuse, and it goes.
FO.defineTrait('charge-layer', { label: 'Sapper', desc: () => FO.flags.rework ? 'Runs to the nearest wall between him and the enemy and blows a hole in it, stone included. With no wall in the way he takes the charge to the nearest enemy that cannot move (an engine, a crypt, a siren) for four times the damage' + (FO.flags.strong !== false ? ', and with none of those he sets it off under the first enemy he reaches' : '') + '. Then he fights like a peasant' : 'Runs to the nearest wall between him and the enemy and blows a hole in it, stone included. Then he fights like a peasant. With no wall in the way he is only a peasant' });
function wallAhead(u) {
  let ex = 0, ey = 0, n = 0; for (const o of world.units) if (o.alive && o.side !== u.side) { ex += o.x; ey += o.y; n++; }
  if (!n) return null; ex /= n; ey /= n;
  const d = Math.hypot(ex - u.x, ey - u.y) || 1, sx = (ex - u.x) / d, sy = (ey - u.y) / d;
  for (let k = T * 0.5; k < Math.min(d, 900); k += T * 0.5) {
    const x = u.x + sx * k, y = u.y + sy * k, td = world.terrainAt(x, y);
    if (td && td.solid && (td.id === 'wall' || td.id === 'window' || td.id === 'barricade' || td.id === 'hedge')) return { x: (Math.floor(x / T) + 0.5) * T, y: (Math.floor(y / T) + 0.5) * T, bx: x - sx * (T * 0.6 + u.def.r), by: y - sy * (T * 0.6 + u.def.r) };
  }
  return null;
}
// (rework) With no wall to breach he takes his charge to the nearest enemy that cannot move: an engine, a crypt, a siren.
function stillAhead(u) {
  let best = null, bd = 900;
  for (const o of world.units) { if (!o.alive || o.side === u.side || o.untargetable || !(o.def.speed <= 0 || o.def.ai === 'engine')) continue; const d = dist(o, u); if (d < bd) { bd = d; best = o; } }
  if (!best) return null;
  const d = dist(best, u) || 1, sx = (best.x - u.x) / d, sy = (best.y - u.y) / d, off = best.def.r + u.def.r + 4;
  return { x: best.x, y: best.y, bx: best.x - sx * off, by: best.y - sy * off, still: best };
}
FO.ai.sapper = function (u, dt) {
  const s = u.ts;
  if (s.done) {
    // FO.flags.strong: with nothing to breach he still has the charge. It goes down at the feet of the first enemy he
    // reaches (19 sappers were worth a quarter less than the 3 bombers they had been: a peasant with a fuse he never lit).
    if (s.sat === 1 && u.target && u.target.alive && dist(u.target, u) < u.def.r + u.target.def.r + 14) { s.sat = 2; s.px = u.target.x; s.py = u.target.y; s.fz = 0.7; fx.text(u.x, u.y - u.def.r - 6, 'Fire in the hole!', '#1c1d22', 12); }
    if (s.sat === 2) { s.fz -= dt; if (FO.chance(dt * 14)) fx.dots(s.px, s.py, FO.chance(0.5) ? '#ffd34d' : '#ff8a2a', 1, 50, 2);
      if (s.fz <= 0) { s.sat = 0; FO.explode(s.px, s.py, 50, 100, u, u.side, { knock: 220, gentle: true }); } }
    return FO.ai.fighter(u, dt);
  }
  if (s.wall === undefined) s.wall = wallAhead(u) || (FO.flags.rework ? stillAhead(u) : null);
  const w = s.wall; if (!w) { s.done = true; if (FO.flags.strong !== false) s.sat = 1; return; }
  if (w.still && !w.still.alive && s.fuse == null) { s.wall = undefined; return; }      // somebody else got it first: look again
  if (s.fuse != null) {
    s.fuse -= dt; if (FO.chance(dt * 14)) fx.dots(w.x, w.y, FO.chance(0.5) ? '#ffd34d' : '#ff8a2a', 1, 50, 2);
    if (s.fuse <= 0) {
      if (w.still) { if (w.still.alive) FO.damage(w.still, 135, u, { pure: true }); FO.explode(w.x, w.y, 46, 45, u, null, { knock: 220, skip: u, gentle: true }); }      // four times the blast, all on the thing that could not get away
      else { FO.smashAt(w.x, w.y, T * 1.6, ['barricade', 'hedge']); FO.explode(w.x, w.y, 46, 45, u, null, { knock: 220, skip: u }); }
      s.done = true;
    }
    else if (s.fuse < 0.9) { const d = Math.hypot(u.x - w.x, u.y - w.y) || 1; u.wantX = (u.x - w.x) / d; u.wantY = (u.y - w.y) / d; }      // stand back
    return;
  }
  const d = Math.hypot(w.bx - u.x, w.by - u.y);
  if (d < 10 || Math.hypot(w.x - u.x, w.y - u.y) < (w.still ? w.still.def.r + 6 : T * 0.9) + u.def.r) { s.fuse = 1.3; fx.text(u.x, u.y - u.def.r - 6, 'Fire in the hole!', '#1c1d22', 12); return; }
  s.t = (s.t || 0) + dt; if (s.t > 25) { s.done = true; return; }                  // never got there: give up and fight
  FO.ai.sense(u, { x: w.bx, y: w.by, def: u.def, side: u.side }, 'walk', dt);
  if (u.wp) FO.ai.steer(u, w); else { u.wantX = (w.bx - u.x) / d; u.wantY = (w.by - u.y) / d; }
  u.face = w.x >= u.x ? 1 : -1;
};

/* ---------- Myths ---------- */
FO.defineStatus('cursed', { name: 'Cursed', color: 'rgba(90,40,120,.3)', rateMul: 0.5, tick(u) { u.cursed = world.time + 0.2; if (FO.chance(0.06)) fx.dots(u.x, u.y - u.def.r * 0.6, '#7b2ff7', 1, 30, 2); } });
FO.defineTrait('curse', {
  label: 'Curse', desc: p => `Whoever lands the killing blow is cursed for ${p.time || 12}s: double damage taken, half as many attacks. A mummy that dies burning curses nobody`,
  onDamaged(u, amount, src, o) { u.ts.fire = o.el === 'fire'; return amount; },
  onDeath(u, killer, p) {
    if (!killer || !killer.alive || killer.side === u.side || u.ts.fire || FO.hasStatus(u, 'burn')) return;
    FO.applyStatus(killer, 'cursed', p.time || 12, u); fx.beam ? fx.beam(u, killer, '#7b2ff7') : 0; fx.text(killer.x, killer.y - killer.def.r - 8, 'cursed', '#5a2ab8', 13);
  },
});

// The song: while she sings, the living who can hear lower their weapons and walk to her. A blow wakes them.
FO.defineStatus('song', { name: 'Enchanted', color: 'rgba(120,200,220,.2)', lure: true, onApply(u, s) { s.hp0 = u.hp; },
  tick(u, s) { if (s.exposed) { u.exposed = world.time + 0.15; u.noCatch = world.time + 0.15; } } });      // (rework: guard down, see FO.damage)
FO.defineTrait('sings', {
  label: 'Song', desc: p => FO.rw(p).expose ? `She sings for ${p.on || 4}s in every ${(p.on || 4) + (p.off || 4)}. The living within ${p.radius || 200} (further if she is by water) lower their guard and walk to her: no armour, no shield, half as much again from every blow, until the verse ends or a blade reaches them. The dead, giants and flyers do not hear` : `She sings for ${p.on || 4}s in every ${(p.on || 4) + (p.off || 4)}. The living within ${p.radius || 200} (further if she is by water) lower their weapons and walk to her until the verse ends or something hits them. The dead, giants and flyers do not hear`,
  onUpdate(u, dt, p) {
    if (world.mode !== 'running' || u.stunned) return;
    p = FO.rw(p); const s = u.ts; s.ph = (s.ph == null ? 2 : s.ph) - dt;
    if (s.ph <= 0) { s.on = !s.on; s.ph = s.on ? (p.on || 4) : (p.off || 4); if (s.on) { s.shore = null; fx.text(u.x, u.y - u.def.r - 8, '♪ ♫', '#2f8fb2', 16); fx.ring(u.x, u.y, 60, '#7cc4ff', 2); } }
    if (!s.on) return;
    s.st = (s.st || 0) - dt; if (s.st > 0) return; s.st = 0.4;
    if (s.shore == null) { s.shore = false; for (const [dx, dy] of [[T, 0], [-T, 0], [0, T], [0, -T], [0, 0]]) { const td = world.terrainAt(u.x + dx, u.y + dy); if (td && td.id === 'water') s.shore = true; } }
    const R = (p.radius || 200) * (s.shore ? 1.5 : 1);
    near(u, R, o => {
      if (o.side === u.side || o.def.undead || o.def.flying || o.def.r >= 30 || o.def.speed <= 0 || o.def.immune.indexOf('song') >= 0) return;
      if (FO.flags.coherence ? o.def.traits.some(t => t.id === 'guards') : o.def.id === 'cerberus') {
        FO.applyStatus(o, 'stun', 0.6, u); return;     // a guard sleeps instead of following the singer
      }
      if (world.time < (o.deafT || 0)) return;
      if (world.time - (o.songT || -9) > 0.7) { o.songHp = o.hp; o.songWoke = false; }            // newly enchanted
      else if (p.expose ? o.songWoke : o.hp < o.songHp - 3) { o.deafT = world.time + 2.5; o.songWoke = false; FO.clearStatus(o, 'song'); return; }      // a blow woke him (rework: only one at arm's length): he is not fooled again at once
      o.songT = world.time;
      FO.applyStatus(o, 'song', Math.min(s.ph + 0.1, 0.6), u);
      const q = o.st.find(z => z.id === 'song'); if (q) { q.x = u.x; q.y = u.y; q.hp0 = o.songHp; q.exposed = !!p.expose; }
    });
  },
});

// Cerberus keeps to the spot it was put on: it fights whatever comes within its leash and goes back when nothing does.
let wardT = -1, wardOut = {};
FO.ai.warden = function (u, dt) {
  const s = u.ts, L = (u.def.leash || 150);
  if (s.hx == null) { s.hx = u.x; s.hy = u.y; }
  // FO.flags.strong: two things take a guard off its post. Hit from beyond its leash, it goes for whoever did it (it used
  // to stand and be shot). And when nobody else on its side can still walk, the guards hunt: the last boss's seventeen
  // stood at their posts while your sirens and catapults stood at theirs, and that fight never ended.
  if (FO.flags.strong !== false) {
    if (world.time < wardT || world.time - wardT > 0.5) { wardT = world.time; const g = {}, n = {}; for (const o of world.units) if (o.alive && !o.untargetable) { if (o.def.ai === 'warden') g[o.side] = 1; else if (o.def.speed > 0 && o.def.ai !== 'engine') n[o.side] = 1; } wardOut = {}; for (const k in g) if (!n[k]) wardOut[k] = 1; }
    if (wardOut[u.side]) { if (!s.out) { s.out = 1; fx.text(u.x, u.y - u.def.r - 8, 'LOOSE!', '#b3261e', 14); } u.retT = 1; return FO.ai.fighter(u, dt); }
    if (s.grudge) { if (s.grudge.alive && world.time < s.gT) { u.target = s.grudge; u.retT = 1; return FO.ai.fighter(u, dt); } s.grudge = null; }
  }
  s.wt = (s.wt || 0) - dt;
  if (s.wt <= 0 || (s.e && !s.e.alive)) { s.wt = 0.3; let e = null, bd = Infinity; world.forNear(s.hx, s.hy, L + FO.maxR, o => { if (!o.alive || o.side === u.side || o.untargetable) return; const d = Math.hypot(o.x - s.hx, o.y - s.hy) - o.def.r; if (d < L && d < bd) { bd = d; e = o; } }); s.e = e; }
  if (s.e) { u.target = s.e; u.retT = 1; return FO.ai.fighter(u, dt); }
  u.target = null; const d = Math.hypot(s.hx - u.x, s.hy - u.y);
  if (d > 8) { u.wantX = (s.hx - u.x) / d; u.wantY = (s.hy - u.y) / d; }
};
FO.defineTrait('guards', { label: 'Guards its spot', desc: () => 'Stays where it is put, fights whatever comes near, and never chases far' + (FO.flags.strong !== false ? ', unless it is hit from out of reach, or it is the last of its side that can walk' : '') + '. Three heads: it cannot be taken from behind. Music sends it to sleep',
  onDamaged(u, amount, src) {      // (FO.flags.strong) hit from beyond the leash: after whoever did it, for six seconds
    if (FO.flags.strong !== false && amount > 0 && src && src.alive && src.side !== u.side && !src.untargetable && u.def.ai === 'warden') { const s = u.ts; if (s.hx != null && Math.hypot(src.x - s.hx, src.y - s.hy) > (u.def.leash || 150)) { s.grudge = src; s.gT = world.time + 6; } }
    return amount; } });

FO.defineTrait('thicket', {
  label: 'Thicket', desc: p => FO.rw(p).near ? `Every ${FO.rw(p).every}s her roots hold anyone who has come to blows within ${FO.rw(p).near} of her, and anyone standing in woods, thorns or tall grass within ${p.radius || 150}, for ${FO.rw(p).hold}s, and the thorns draw blood (${FO.rw(p).thorn || 0}). Thorns spring up round her when the battle starts, and she heals among green things` : `Thorns spring up round her when the battle starts. Every ${p.every || 6}s her roots hold enemies standing in woods, thorns or tall grass near her, and she heals among green things`,
  onUpdate(u, dt, p) {
    if (world.mode !== 'running') return;
    const s = u.ts; s.rt = (s.rt == null ? 3 : s.rt) - dt; s.gt = (s.gt || 0) - dt;
    if (s.gt <= 0) { s.gt = 0.5; s.green = false; for (const [dx, dy] of [[0, 0], [T, 0], [-T, 0], [0, T], [0, -T]]) { const td = world.terrainAt(u.x + dx, u.y + dy); if (td && GREEN.has(td.id)) s.green = true; } }
    if (s.green && u.hp < u.maxHp && !FO.hasStatus(u, 'burn')) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.03 * dt);
    if (s.rt > 0) return; p = FO.rw(p); s.rt = p.every || 6; let n = 0;
    near(u, Math.max(p.radius || 150, p.near || 0), o => {
      if (o.side === u.side || o.def.flying || o.def.r >= 30) return;
      const td = world.terrainAt(o.x, o.y), green = td && GREEN.has(td.id) && dist(o, u) < (p.radius || 150);
      const close = p.near && o.def.attack.type === 'melee' && dist(o, u) < p.near + o.def.r;      // (rework: her roots reach whoever comes to blows near her, wherever she stands)
      if (green || close) { FO.applyStatus(o, 'rooted', p.hold || 2, u); if (p.thorn) FO.damage(o, p.thorn, u, {}); fx.dots(o.x, o.y + o.def.r * 0.6, '#4f8c45', 4, 50, 2); n++; } });
    if (n) fx.ring(u.x, u.y, 40, '#4f8c45', 2);
  },
});
const GREEN = new Set(['trees', 'thorns', 'grass', 'hedge']);
FO.on('start', () => {
  let grew = 0;
  for (const u of world.units.slice()) {
    if (!u.alive) continue;
    if (u.def.traits.some(t => t.id === 'thicket')) {
      const cx = Math.floor(u.x / T), cy = Math.floor(u.y / T);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; const tx = cx + dx, ty = cy + dy; if (tx < 0 || ty < 0 || tx >= world.TC || ty >= world.TR) continue;
        const i = ty * world.TC + tx, td = FO.terrain[world.tiles[i]]; if (td && !(td.id === 'grass' || td.id === 'mud' || td.id === 'snow')) continue;
        const x = (tx + 0.5) * T, y = (ty + 0.5) * T; let taken = false; world.forNear(x, y, T, o => { if (o.alive && o !== u && Math.abs(o.x - x) < T * 0.5 + o.def.r * 0.6 && Math.abs(o.y - y) < T * 0.5 + o.def.r * 0.6) taken = true; });
        if (!taken && world.setTile(i, tid('thorns'))) grew++;
      }
    }
  }
  if (grew) world.commitTiles();
});

FO.defineStatus('hexed', { name: 'A frog, for now', color: 'rgba(120,220,90,.2)', onEnd(u, s) { if (u.alive && s.old && FO.units[s.old]) { morph(u, s.old); fx.dots(u.x, u.y, '#8fe36b', 8, 90, 2.2); } } });
FO.defineTrait('hex', {
  label: 'Hex', desc: p => (p = FO.rw(p), `Every ${p.cd || 8}s the most valuable enemy within ${p.range || 180}${p.maxR > 28 ? ', however big' : ', up to the size of a rhino'}, is a frog for ${p.time || 5}s`),
  onUpdate(u, dt, p) {
    if (world.mode !== 'running' || u.stunned) return;
    const s = u.ts; s.hx = (s.hx == null ? 2.5 : s.hx) - dt; if (s.hx > 0) return;
    p = FO.rw(p); let best = null, bc = (p.min || 30) - 1;
    near(u, p.range || 180, o => { if (o.side === u.side || o.untargetable || o.carried || o.def.r > (p.maxR || 28) || o.def.speed <= 0 || o.def.grid || o.def.id === 'frog' || FO.hasStatus(o, 'hexed') || o.def.immune.indexOf('hexed') >= 0) return; if (o.def.cost > bc) { bc = o.def.cost; best = o; } });
    if (!best) { s.hx = 0.5; return; }
    s.hx = p.cd || 8; const old = best.def.id;
    FO.applyStatus(best, 'hexed', p.time || 5, u); const q = best.st.find(z => z.id === 'hexed'); if (!q) return;
    q.old = old; fx.beam ? fx.beam(u, best, '#8fe36b') : 0; fx.ring(best.x, best.y, best.def.r + 10, '#4bb543', 3); fx.text(best.x, best.y - best.def.r - 8, 'ribbit', '#2f7a3a', 13);
    morph(best, 'frog');
  },
});

// A gargoyle on its perch is stone: nobody targets it. It wakes when an enemy comes close, or when it is all that is left.
FO.defineTrait('perched', { label: 'Stone until woken', desc: p => `Placed, it is a statue and the enemy takes no notice of it. It wakes when an enemy comes within ${p.wake || 90}, flies, and strikes twice as hard the first time` });
FO.ai.perch = function (u, dt) {
  const s = u.ts, p = (u.def.traits.find(t => t.id === 'perched') || { p: {} }).p;
  if (s.hx == null) { s.hx = u.x; s.hy = u.y; }
  u.x = s.hx; u.y = s.hy; u.kx = 0; u.ky = 0; u.untargetable = true;
  s.pt = (s.pt || 0) - dt; if (s.pt > 0) return; s.pt = 0.2;
  let wake = false, others = false;
  for (const o of world.units) { if (!o.alive || o === u) continue; if (o.side === u.side) { if (o.def.ai !== 'perch') others = true; } else if (!o.untargetable && dist(o, u) < (p.wake || 90) + o.def.r) wake = true; }
  if (!wake && others) return;
  u.untargetable = false; morph(u, p.into || 'gargoyle_awake'); u.hitMul = 2; u.pop = 0.25; fx.dots(u.x, u.y, '#9a9aa6', 8, 100, 2.4);
};

FO.defineTrait('skittish', {
  label: 'Cowards', desc: () => 'When there are more enemies than goblins close by, they run, and come back to look for someone alone',
  onUpdate(u, dt) {
    if (world.mode !== 'running') return;
    const s = u.ts; s.sk = (s.sk == null ? Math.random() * 0.5 : s.sk) - dt; if (s.sk > 0) return; s.sk = 0.5;
    let mine = 1, theirs = 0, nearest = null, bd = Infinity;
    world.forNear(u.x, u.y, 80 + FO.maxR, o => { if (!o.alive || o === u || o.untargetable) return; const d = dist(o, u); if (d > 80 + o.def.r) return; if (o.side === u.side) mine += o.def.id === u.def.id ? 1 : 0.5; else { theirs += Math.max(1, o.def.cost / 12); if (d < bd) { bd = d; nearest = o; } } });
    if (nearest && theirs > mine * 1.5 && world.time > (s.brave || 0)) { FO.applyStatus(u, 'fear', 1.3, nearest); s.brave = world.time + 3.5; }
  },
});
})();
