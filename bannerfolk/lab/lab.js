/* =====================================================================
   SVG WARS · the lab (test-side; injected by lab/lab.py, never shipped)
   One entry point for experiments on the REAL simulation:
       LAB.run(spec) -> record
   spec   { id, A: [group], B: [group], terrain: 'js using b and fx', seed, mirror, tune: { rule: value },
            field: [w, h] (a bigger battlefield, in world units), level: 'id' (fight a level's own enemy; A is then the plan, or try: n for a drill's own set-up; layout: n scatters that enemy differently), until: seconds, every: seconds }
   group  { u: unit id, n, c, r (centre, in tiles), w, h (the box it is spread over), order: 'hold' | 'ambush' | 'evade',
            route: [[c, r], ...] }        or, in a level plan, { u | p, n, at: [c, r], deep, order, route } (as tools/plandefs.py)
   record { id, seed, mirror, outcome: 'A' | 'B' | 'draw', kind, t, contact, firstLoss: [tA, tB],
            start/end: [{ n, hp, cost }, ...], left: { unit: n } for A, margin (A's share of health left minus B's),
            engaged: [A, B] (mean fighters attacking at once, from first contact), timeline: [{ t, n, hp, x, y, eng } per side],
            types: [{ unit: { dealt, taken, kills, lost } }, ...], orders: [{ t, side, n, why }] }
   Army A is always team 0. `mirror` swaps the two ends of the field.
   ===================================================================== */
window.LAB = (function () {
'use strict';
const FO = window.FO, W = FO.world, T = FO.TILE;
const ORDER = { hold: 'territorial', ambush: 'ambusher', evade: 'skittish' };
let rec = null;                                   // the record being filled in, while a fight is running

// telemetry, from the game's own record-keeping hooks
const keepHit = FO.stats.hit;
FO.stats.hit = function (t, amount, src) {
  if (rec) {
    const real = Math.min(amount, t.hp), tt = type(t.team, t);
    tt.taken += real;
    if (src && src !== t) { type(src.team, src).dealt += real; if (rec.contact == null && src.side !== t.side) rec.contact = +W.time.toFixed(2); }
  }
  return keepHit.apply(this, arguments);
};
// Prototype rules, for trying an idea before anything in the game is changed. They live here, not in the game, and are off unless a
// spec's `tune` names them:   lethal: n  every blow between the sides does n times the damage
// (Rear damage began here as a prototype; it is now a real switch in the game, FO.tune.rear, with FO.tune.turn.)
const keepDamage = FO.damage;
FO.damage = function (t, amount, src, o) {
  const k = FO.tune;
  if (rec && k.lethal && src && src !== t && src.side !== t.side && !(o && o.pure)) {
    if (k.lethal) amount *= k.lethal;
  }
  return keepDamage.call(this, t, amount, src, o);
};
FO.on('death', (t, src) => { if (!rec) return; type(t.team, t).lost++; if (src && src !== t) type(src.team, src).kills++; if (rec.firstLoss[t.team] == null) rec.firstLoss[t.team] = +W.time.toFixed(2); });
FO.on('order-dropped', (u, why) => { if (!rec) return; const l = rec.orders[rec.orders.length - 1], t = +W.time.toFixed(1);
  if (l && l.t === t && l.side === u.team && l.why === why) l.n++; else rec.orders.push({ t, side: u.team, n: 1, why }); });
function type(team, u) { const m = rec.types[team] || (rec.types[team] = {}), id = FO.kindOf ? FO.kindOf(u) : u.def.id; return m[id] || (m[id] = { dealt: 0, taken: 0, kills: 0, lost: 0 }); }

function side(k) {
  let n = 0, hp = 0, cost = 0, x = 0, y = 0, eng = 0;
  for (const u of W.units) { if (!u.alive || u.team !== k) continue; n++; hp += u.hp; cost += u.def.cost; x += u.x; y += u.y; if (W.time - (u.firedT == null ? -9 : u.firedT) < 1) eng++; }
  return { n, hp: Math.round(hp), cost, x: n ? Math.round(x / n / T * 10) / 10 : null, y: n ? Math.round(y / n / T * 10) / 10 : null, eng };
}

function setUp(spec) {
  const fx = c => spec.mirror ? W.TC - c : c;
  // (a group with `at` is drawn up in ranks the way a player places one, facing the other side; without, it is scattered over its box)
  const ranks = (g, team) => { const def = FO.units[g.u], s = (def.r * 2.3 + 2) * (g.gap || 1), deep = g.deep || 2, rows = Math.ceil(g.n / deep), dir = (team === 0) !== !!spec.mirror ? 1 : -1;
    for (let i = 0; i < g.n; i++) { const col = i % deep, row = (i / deep) | 0, u = FO.spawn(def, fx(g.at[0]) * T - dir * (col * s - (deep - 1) * s / 2), g.at[1] * T + (row - (rows - 1) / 2) * s, team); W.rebuildGrid(); if (u && g.order) FO.nature.set(u, ORDER[g.order] || g.order); }
    if (g.route) W.orders.push({ pts: [[fx(g.at[0]) * T, g.at[1] * T]].concat(g.route.map(q => [fx(q[0]) * T, q[1] * T])) }); };
  const put = (b, groups, team) => { for (const g of groups || []) {
    if (g.at) { ranks(g, team); continue; }
    if (g.order) b.nature(ORDER[g.order] || g.order); b.troop(g.u, team, fx(g.c), g.r, g.w, g.h, g.n); if (g.order) b.nature(null);
    if (g.route) b.order([[fx(g.c), g.r]].concat(g.route.map(p => [fx(p[0]), p[1]]))); } };
  if (spec.level) {                                 // a level: its own map and enemy, and A placed the way a player would place it
    const d = FO.levelById(spec.level); if (!d) throw new Error('no level ' + spec.level);
    if (W.mode !== 'edit') FO.resetBattle();
    FO.lv.start(d, spec.layout == null ? undefined : spec.layout);          // (layout: scatter the level's enemy differently)
    return FO.lv.place(spec.try != null ? d.tries[spec.try].plan : spec.A);          // (a drill's own set-up, or the plan given)
  }
  if (FO.playing) FO.lv.leave();
  if (spec.field) W.resize(...spec.field);          // (a bigger field: set before anything is mirrored, so fx() knows how wide it is)
  // (where each fighter lands inside its box is dice too: seed it, or the same spec would not be the same fight twice)
  const build = () => FO.loadScenario({ field: spec.field, build(b) { if (spec.terrain) new Function('b', 'fx', spec.terrain)(b, fx); put(b, spec.A, 0); put(b, spec.B, 1); } });
  if (spec.seed == null) build(); else FO.withSeed((spec.seed | 0) ^ 0x5bd1e995, build);
  return 0;
}

function run(spec) {
  const keepTune = Object.assign({}, FO.tune), keepSeed = FO.pickSeed, every = spec.every || 0.5, until = spec.until || 180;
  Object.assign(FO.tune, spec.tune || {});
  let out;
  try {
    if (spec.level && !FO.levelById(spec.level)) return { id: spec.id, err: 'no such level: ' + spec.level, misplaced: 0 };
    const misplaced = setUp(spec);
    if (spec.level) FO.playing.seed = spec.seed == null ? null : spec.seed; else FO.pickSeed = () => (spec.seed == null ? null : spec.seed);
    rec = { id: spec.id, seed: spec.seed, mirror: !!spec.mirror, tune: spec.tune || {}, contact: null, firstLoss: [null, null], types: [{}, {}], orders: [], timeline: [], misplaced };
    rec.start = [side(0), side(1)];
    if (FO.startBattle() !== 'ok') { rec = null; return { id: spec.id, err: 'could not start', misplaced }; }
    for (let t = every; t <= until && W.mode === 'running'; t += every) { FO.test.run(t); const a = side(0), b = side(1); rec.timeline.push({ t: +W.time.toFixed(2), A: a, B: b }); }
    const end = [side(0), side(1)], res = W.result || {};
    rec.end = end; rec.t = +W.time.toFixed(2); rec.kind = W.mode === 'running' ? 'timeout' : res.kind || 'over';
    rec.outcome = W.mode === 'running' || res.kind === 'stalemate' ? 'draw' : spec.level ? (FO.playing.result && FO.playing.result.win ? 'A' : 'B') : res.winnerTeam === 0 ? 'A' : res.winnerTeam === 1 ? 'B' : 'draw';
    rec.margin = +(end[0].hp / (rec.start[0].hp || 1) - end[1].hp / (rec.start[1].hp || 1)).toFixed(3);
    rec.left = {}; for (const u of W.units) if (u.alive && u.team === 0) rec.left[u.def.id] = (rec.left[u.def.id] || 0) + 1;
    const live = rec.timeline.filter(s => rec.contact != null && s.t >= rec.contact), mean = k => live.length ? +(live.reduce((s, x) => s + x[k].eng, 0) / live.length).toFixed(2) : 0;
    rec.engaged = [mean('A'), mean('B')];
    for (const m of rec.types) for (const k in m) { m[k].dealt = Math.round(m[k].dealt); m[k].taken = Math.round(m[k].taken); }
    out = rec;
  } finally { rec = null; Object.assign(FO.tune, keepTune); for (const k in FO.tune) if (!(k in keepTune)) delete FO.tune[k]; FO.pickSeed = keepSeed; if (W.mode !== 'edit') FO.resetBattle(); }
  return out;
}

// Set a fight up and run it to time t, leaving it on screen (for replay frames). Returns the clock.
function show(spec, t) {
  Object.assign(FO.tune, spec.tune || {});
  if (W.mode !== 'edit') FO.resetBattle();
  setUp(spec);
  if (spec.level) FO.playing.seed = spec.seed == null ? null : spec.seed; else { const s = spec.seed; FO.pickSeed = () => (s == null ? null : s); }
  if (t > 0) { FO.startBattle(); FO.test.run(t); }
  if (FO.syncUI) FO.syncUI();
  return +W.time.toFixed(2);
}
return { run, show };
})();
