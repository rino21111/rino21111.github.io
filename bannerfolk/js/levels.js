/* =====================================================================
   BANNERFOLK · levels (budget battles)
   A level is a battlefield with the enemy already on it. You get a points
   budget, a short list of fighters you may field and a zone to deploy
   them in; then it is fought hands-off like any other battle. Winning
   earns a star, winning cheaply earns more.

     FO.defineLevel({
       id, name, blurb,          shown in the levels list
       idea,                     the one thing this level is about, a few words
       budget,                   points you may spend
       silver, gold,             win having spent this or less for two / three stars
       roster: ['peasant', ...], the fighters on offer, and any props for sale (charge, mine, frost, barrel, beartrap)
       zone: [c0, r0, c1, r1],   where you may deploy, in tiles (or a list of such boxes)
       each: n,                  optional: at most this many of any one fighter
       field: [w, h],            optional: a bigger battlefield than usual, in world units (multiples of 100)
       build(b) { ... },         the map and the enemy, with the scenario builder; the enemy is team 1 (or any but 0)
     })

   You are always team 0. The sandbox knows nothing of any of this:
   FO.playing is null there, and every rule below is skipped.
     FO.lv.start(def) / leave()   enter and leave a level
     FO.lv.spent() / left()       points on the field / still to spend
     FO.lv.why(unitDef, x, y)     null if that fighter may go there, else 'zone', 'budget', 'each' or 'blocked'
     FO.lv.stars(def)             best stars so far (0 to 3), remembered on this device
     FO.lv.place(plan)            lay a written-down plan out on the field (the lab and the drills both use it)
   Emits 'level' when one is entered or left.
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world, T = FO.TILE;
const KEY = 'svgwars.levels', ME = 0;

FO.playing = null;        // { def, spent, result } while a level is being played
// (The game's own levels and drills are gone; the run makes its levels as it goes. defineLevel is kept for anything that wants a fixed one.)
FO.levels = [];
FO.defineLevel = function (d) {
  d.zones = (Array.isArray(d.zone[0]) ? d.zone : [d.zone]).map(z => ({ x0: z[0] * T, y0: z[1] * T, x1: z[2] * T, y1: z[3] * T }));
  FO.levels.push(d);
};
FO.levelById = id => FO.levels.find(l => l.id === id) || (FO.run && FO.run.byId(id)) || null;

let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* not remembered: storage is unavailable */ } };

// Fights in a level are seeded: the same army in the same places with the same orders always ends the same way,
// so a different result means a different plan.
const seedOf = def => { if (def.dice != null) return def.dice;      // (the run gives each battle its own dice)
  let h = 7; for (const c of def.id) h = h * 31 + c.charCodeAt(0) | 0; return h; };
const ORDER = { hold: 'territorial', ambush: 'ambusher', evade: 'skittish' };
const lv = FO.lv = {
  ME,
  stars: def => (saved[def.id] && saved[def.id].stars) || 0,
  best: def => (saved[def.id] && saved[def.id].spent) || 0,
  // points on the field: what is standing there while you set up, what you started with once it is fought
  spent() {
    const L = FO.playing; if (!L) return 0;
    if (world.mode !== 'edit' && L.spent != null) return L.spent;
    let s = 0; for (const u of world.units) if (u.alive && u.team === ME) s += u.def.cost;
    for (const p of world.props) if (!p.dead && p.team === ME) s += p.def.cost || 0;           // charges, mines, barrels you bought
    return s;
  },
  left() { return FO.playing ? FO.playing.def.budget - lv.spent() : Infinity; },
  // has this level's limit on any one fighter been reached for this one?
  usedUp(def) {
    const L = FO.playing; if (!L || !L.def.each) return false;
    let n = 0; for (const u of world.units) if (u.alive && u.team === ME && u.def === def) n++;
    for (const p of world.props) if (!p.dead && p.team === ME && p.def === def) n++;
    return n >= L.def.each;
  },
  inZone(x, y) { const L = FO.playing; return !L || L.def.zones.some(z => x >= z.x0 && x <= z.x1 && y >= z.y0 && y <= z.y1); },
  why(def, x, y) {
    if (!lv.inZone(x, y)) return 'zone';
    if (lv.usedUp(def)) return 'each';
    if (def.cost > lv.left()) return 'budget';
    return (FO.props[def.id] === def ? FO.canPlaceProp(def, x, y) : FO.canPlace(def, x, y)) ? null : 'blocked';
  },
  rate(def, spent) { return spent <= def.gold ? 3 : spent <= def.silver ? 2 : 1; },
  start(def, layout) {
    FO.playing = { def, spent: null, result: null };
    lv.load(def, layout);
    FO.emit('level', def);
  },
  // Lay the level out: the same map and enemy every time, on the level's own size of field.
  // (layout: a different seed, so the enemy stands a little differently. Only the lab asks for that, to check a result isn't one lucky arrangement.)
  load(def, layout) { FO.withSeed((layout != null ? layout : seedOf(def)) ^ 0x5bd1e995, () => FO.loadScenario({ mode: 'teams', build: def.build, field: def.field })); },
  retry() { const L = FO.playing; if (L) { L.result = null; L.spent = null; } },
  leave() {
    if (!FO.playing) return;
    FO.playing = null; FO.clearField(); world.resize(...FO.FIELD); FO.setMode('teams');
    FO.emit('level', null);
  },
  next(def) { const i = FO.levels.indexOf(def); return i >= 0 && i + 1 < FO.levels.length ? FO.levels[i + 1] : null; },
  // Put a written-down plan on the field as a player would place it: a list of groups
  //   { u: unit id | p: prop id, n, at: [c, r] (the middle of the group, in tiles), deep: files (2), gap: spacing (1 = shoulder to shoulder),
  //     order: 'hold' | 'ambush' | 'evade', route: [[c, r], ...] to march first }
  // Returns how many could not go where the plan says. The lab and the drills place armies with this, so they agree exactly.
  place(plan) {
    let bad = 0;
    for (const g of plan || []) {
      if (g.p) { const pd = FO.props[g.p], x = g.at[0] * T, y = g.at[1] * T, w = lv.why(pd, x, y); if (w === 'zone' || w === 'blocked') { bad++; continue; } FO.placeProp(g.p, x, y).team = ME; continue; }
      const def = FO.units[g.u], s = (def.r * 2.3 + 2) * (g.gap || 1), deep = g.deep || 2, rows = Math.ceil(g.n / deep);
      for (let i = 0; i < g.n; i++) {
        const col = i % deep, row = (i / deep) | 0, x = g.at[0] * T - col * s + (deep - 1) * s / 2, y = g.at[1] * T + (row - (rows - 1) / 2) * s, w = lv.why(def, x, y);
        if (w === 'zone' || w === 'blocked') { bad++; continue; }
        const u = FO.spawn(def, x, y, ME); world.rebuildGrid(); if (u && g.order) FO.nature.set(u, ORDER[g.order] || g.order);
      }
      if (g.route) world.orders.push({ pts: [[g.at[0] * T, g.at[1] * T]].concat(g.route.map(q => [q[0] * T, q[1] * T])) });
    }
    return bad;
  },
  // remove everything you have placed
  clearMine() { world.units = world.units.filter(u => u.team !== ME); world.props = world.props.filter(p => p.team !== ME); world.orders = world.orders.filter(o => o.fixed); world.rebuildGrid(); },
};

FO.on('start', () => { const L = FO.playing; if (!L) return; L.spent = null; L.spent = lv.spent(); L.result = null; });
FO.on('reset', () => lv.retry());
FO.on('end', r => {
  const L = FO.playing; if (!L) return;
  const win = r.kind === 'win' && r.winnerTeam === ME, def = L.def;
  const stars = win ? lv.rate(def, L.spent) : 0, before = lv.stars(def);
  L.result = { win, stars, spent: L.spent, better: stars > before };
  if (win && !def.run) {                            // (a wave of a run keeps its own score: js/run.js)
    const s = saved[def.id] || (saved[def.id] = { stars: 0, spent: 0 });
    if (stars > s.stars) s.stars = stars;
    if (!s.spent || L.spent < s.spent) s.spent = L.spent;
    store();
  }
});
})();
