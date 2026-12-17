/* =====================================================================
   BANNERFOLK · armies
   FO.balance()   evens out the sides' points, keeping each army's mix
   FO.multiply()  doubles every army, each twin placed beside the original
   Both work on the field as painted; terrain and props are kept. (Random makes a new map: js/mapgen.js.)
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world, T = FO.TILE;
let W = FO.W, H = FO.H;            // the field can change size (world.resize)
FO.on('field', () => { W = FO.W; H = FO.H; });
const cost = d => Math.max(1, d.cost || 1);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- balance ---------- */
// what a "side" is for balancing purposes in each mode
const groupKey = u => world.fightMode === 'units' ? u.def.id : u.team;

// Try to put one more `def` next to one of `near` (fighters of the same kind and team).
function addNear(def, team, near) {
  if (world.units.length >= FO.MAX_UNITS) return null;
  const s = def.r * 2.2 + 2;
  for (let tries = 0; tries < 40; tries++) {
    const o = pick(near);
    let x, y;
    if (def.grid) {                                         // chickens: a free tile in a widening ring
      const ring = 1 + (tries / 8 | 0), cx = Math.floor(o.x / T) + Math.round(rnd(-ring, ring)), cy = Math.floor(o.y / T) + Math.round(rnd(-ring, ring));
      x = (cx + 0.5) * T; y = (cy + 0.5) * T;
    } else {
      const a = rnd(0, 6.283), d = s * (1 + tries / 10) * rnd(0.9, 1.4);
      x = o.x + Math.cos(a) * d; y = o.y + Math.sin(a) * d;
    }
    if (FO.canPlace(def, x, y)) { const u = FO.spawn(def, x, y, team); world.rebuildGrid(); if (u) { if (o.nature) FO.nature.set(u, o.nature); near.push(u); return u; } }
  }
  return null;
}

// Work out new counts per kind so a group lands on `target` points with its mix intact.
function plan(kinds, target) {
  const P = kinds.reduce((s, k) => s + k.n * cost(k.def), 0), f = target / P;
  for (const k of kinds) { k.want = k.n * f; k.to = Math.max(1, Math.floor(k.want)); }
  let pts = kinds.reduce((s, k) => s + k.to * cost(k.def), 0);
  for (;;) {                                                // top up whichever kind is furthest below its share
    let best = null, gap = -1;
    for (const k of kinds) { const g = (k.want - k.to) / Math.max(1, k.want); if (g > gap && target - pts >= cost(k.def) / 2) { gap = g; best = k; } }
    if (!best) break;
    best.to++; pts += cost(best.def);
  }
  for (;;) {                                                // a kind that can't be split (one ogre) can overshoot: trim the others back
    let best = null, over = -1;
    for (const k of kinds) { if (k.to <= 1 || pts - target < cost(k.def) / 2) continue; const o = (k.to - k.want) / Math.max(1, k.want); if (o > over) { over = o; best = k; } }
    if (!best) break;
    best.to--; pts -= cost(best.def);
  }
  return pts;
}

FO.balance = function () {
  if (world.fightMode === 'ffa') return { err: 'ffa' };
  const groups = new Map();
  for (const u of world.units) {
    if (!u.alive) continue;
    const g = groupKey(u);
    if (!groups.has(g)) groups.set(g, { key: g, team: u.team, kinds: new Map() });
    const kinds = groups.get(g).kinds;
    const kk = u.def.id + '|' + u.team;
    if (!kinds.has(kk)) kinds.set(kk, { def: u.def, team: u.team, n: 0, list: [] });
    const k = kinds.get(kk); k.n++; k.list.push(u);
  }
  if (groups.size < 2) return { err: 'one' };
  const gs = [...groups.values()].map(g => ({ ...g, kinds: [...g.kinds.values()] }));
  for (const g of gs) { g.pts = g.kinds.reduce((s, k) => s + k.n * cost(k.def), 0); g.min = g.kinds.reduce((s, k) => s + cost(k.def), 0); }
  // meet in the middle, unless a side can't shrink that far without losing a kind of fighter altogether
  const target = Math.max(gs.reduce((s, g) => s + g.pts, 0) / gs.length, ...gs.map(g => g.min));
  let added = 0, removed = 0;
  for (const g of gs) {
    plan(g.kinds, target);
    for (const k of g.kinds) {
      if (k.to < k.n) {
        shuffle(k.list);
        for (const u of k.list.slice(0, k.n - k.to)) { u.alive = false; removed++; }
        k.list = k.list.filter(u => u.alive);
      }
    }
  }
  world.units = world.units.filter(u => u.alive); world.rebuildGrid();
  for (const g of gs) for (const k of g.kinds) for (let i = k.list.length; i < k.to; i++) { if (!addNear(k.def, k.team, k.list)) break; added++; }
  const after = new Map();
  for (const u of world.units) after.set(groupKey(u), (after.get(groupKey(u)) || 0) + cost(u.def));
  return { added, removed, sides: gs.map(g => ({ key: g.key, team: g.team, before: g.pts, after: after.get(g.key) || 0 })) };
};

/* ---------- double ---------- */
// Every fighter on the field gets a twin placed right beside it, so each army keeps its mix and its shape.
FO.multiply = function () {
  const all = world.units.filter(u => u.alive), room = FO.MAX_UNITS - world.units.length;
  let added = 0;
  for (const u of shuffle(all.slice())) {
    if (added >= room) break;
    if (addNear(u.def, u.team, [u])) added++;
  }
  world.rebuildGrid();
  return { before: all.length, added, capped: added < all.length && world.units.length >= FO.MAX_UNITS };
};

})();
