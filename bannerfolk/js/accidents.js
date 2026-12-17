/* =====================================================================
   BANNERFOLK · battlefield accidents   (FO.flags.accidents: OFF since 21 November, "lets remove the anomalies for now - we should
   flesh out the core game first"; ?accidents=on brings them back)
   In a battle of a run, one of your fighters caught in the right mess turns,
   there and then, into something nobody can buy: a goblin that makes a kill
   while it is on fire becomes an imp. The changed fighter stays with its
   platoon for the rest of the run as its odd one (platoon.s = { id, n }):
   at the start of each later battle that many of the platoon are it already.
   Every deed is a count or a state. Nothing here rolls a die, so the lab's
   seeded fights stay repeatable. The looks (ring, dots, the "?") go through
   fx, which draws nothing in node.
   Emits 'accident' (the fighter, the entry, what it was) and 'rumour' (the
   entry's id, once a counted deed is half done): js/ui.js listens to both.
   ===================================================================== */
(function () {
'use strict';
if (window.FO.flags.fine) return;
const FO = window.FO, world = FO.world, fx = FO.fx;
const baseOf = d => (d.tree ? d.tree.base : d.id);
const has = (u, id) => FO.hasStatus(u, id);
// id: what it becomes (a fighter that is already drawn); from: what can become it; keep: how many a platoon keeps;
// worth: a big monster arrives cut down to about this many points (health and blows scaled alike); deed: for the record page
const LIST = FO.accidents = [
  { id: 'imp', from: 'any goblin', keep: 5, deed: ['fire', 'kill'] },
  { id: 'ghost', from: 'a peasant mob', keep: 10, deed: ['all fall'] },
  { id: 'crypt', from: 'bone-piles', keep: 1, deed: ['risen ×15'] },
  { id: 'zeno', from: 'any hedgehog', keep: 1, deed: ['untouched', 'idle'] },
  { id: 'gargoyle', from: 'any harpy', keep: 3, deed: ['frozen'] },
  { id: 'slime', from: 'any alchemist', keep: 3, deed: ['oil', 'poison'] },
  { id: 'doppelganger', from: 'a smoke-bomb ninja', keep: 1, deed: ['hidden ×3'] },
  { id: 'medusa', from: 'any witch', keep: 1, worth: 180, deed: ['hexed ×3'] },
  { id: 'siren', from: 'a piper', keep: 1, deed: ['wet', 'held ×4'] },
  { id: 'vampire', from: 'a vampire bat', keep: 1, deed: ['kill ×4'] },
  { id: 'hydra', from: 'an anaconda', keep: 1, worth: 220, deed: ['gulp ×3'] },
  { id: 'dragon', from: 'a komodo', keep: 1, worth: 300, deed: ['kill ×6', 'fire'] },
];
const BY = {}; for (const a of LIST) BY[a.id] = a;
let DEMO = false; try { DEMO = /[?&]accdemo/.test(location.search); } catch (e) { /* no page */ }
let B = { n: {}, start: {}, hint: {}, t: 0 };

const on = () => FO.flags.accidents !== false && FO.playing && FO.playing.def.run && FO.run && FO.run.state && !FO.run.state.over && world.mode === 'running';
const ME = () => FO.lv.ME;
const mine = u => u.team === ME() && u.tag > 0;
const platoon = u => FO.run.state.platoons[u.tag - 1];
function room(u, a) {            // may this fighter become that? (not twice, not past what the platoon keeps, one kind of odd one per platoon)
  if (!u.alive || u.acc || !mine(u) || !FO.units[a.id]) return false;
  const p = platoon(u); if (!p || (p.s && p.s.id !== a.id)) return false;
  let n = 0; for (const o of world.units) if (o.alive && o.tag === u.tag && o.acc) { if (o.acc !== a.id) return false; n++; }
  return n < a.keep;
}
function dress(u, a) {           // the monster's size for a run: a dragon that joins a platoon of lizards is a small one
  const d = u.def, f = a.worth && d.cost > a.worth ? Math.sqrt(a.worth / d.cost) : 1;
  if (f < 1) { const fr = u.hp / u.maxHp; u.maxHp = Math.round(d.hp * f); u.hp = Math.max(1, u.maxHp * fr); u.hitMul = (u.hitMul || 1) * f; u.size = Math.max(0.55, Math.sqrt(f)); }
  u.acc = a.id;
}
function flourish(u, a, old) {
  const r = u.def.r * (u.size || 1);
  fx.ring(u.x, u.y, r + 28, '#f2b600', 4); fx.dots(u.x, u.y, '#ffd43b', 14, 170, 3); fx.text(u.x, u.y - r - 10, '!?', '#1c1d22', 18);
  u.pop = 0.25; if (FO.shake) FO.shake(6);
  FO.emit('accident', u, a, old);
}
function become(u, id, quiet) {
  const a = BY[id], old = u.def; if (!a || (!quiet && !room(u, a)) || !FO.morph(u, id)) return false;
  dress(u, a); if (!quiet) flourish(u, a, old);
  return true;
}
function arrive(id, x, y, like) {       // a new body (ghosts, a crypt) that belongs to the fallen fighter's platoon
  const a = BY[id], u = FO.spawn(id, x, y, like.team, { side: like.side }); if (!u) return null;
  u.tag = like.tag; dress(u, a); return u;
}
function hint(a, u) { if (B.hint[a.id]) return; B.hint[a.id] = 1; fx.text(u.x, u.y - u.def.r - 10, '?', '#7048e8', 20); FO.emit('rumour', a.id); }
const count = (key, u) => (B.n[key + u.tag] = (B.n[key + u.tag] || 0) + 1);
const tagFree = (tag, id) => { const p = FO.run.state.platoons[tag - 1]; return p && (!p.s || p.s.id === id) && !world.units.some(o => o.alive && o.tag === tag && o.acc); };

FO.on('start', () => {
  B = { n: {}, start: {}, hint: {}, t: 0 };
  if (FO.flags.accidents === false || !FO.playing || !FO.playing.def.run || !FO.run.state) return;
  for (const u of world.units) if (mine(u)) B.start[u.tag] = (B.start[u.tag] || 0) + 1;
  FO.run.state.platoons.forEach((p, i) => {            // the odd ones a platoon already has come to the battle as they are
    if (!p.s || !BY[p.s.id]) return; let n = p.s.n;
    for (const u of world.units) { if (n <= 0) break; if (u.alive && u.team === ME() && u.tag === i + 1 && !u.acc && become(u, p.s.id, true)) n--; }
  });
});

FO.on('death', (t, src, o) => {
  if (!on()) return;
  if (src && src !== t && src.alive && mine(src) && t.team !== src.team) {
    const d = src.def;
    if (baseOf(d) === 'goblin' && has(src, 'burn')) become(src, 'imp');
    else if (d.id === 'mouse_vampbat') { if (src.kills >= 4) become(src, 'vampire'); else if (src.kills >= 2) hint(BY.vampire, src); }
    else if (d.id === 'snake_anaconda' && o && o.quiet) { src.gulps = (src.gulps || 0) + 1; if (src.gulps >= 3) become(src, 'hydra'); else if (src.gulps >= 2) hint(BY.hydra, src); }
    else if (d.id === 'lizard_komodo' && src.kills >= 3) hint(BY.dragon, src);
  }
  if (!mine(t)) return;
  const foes = world.units.some(u => u.alive && u.team !== t.team);
  if (t.def.id === 'peasant' && foes && (B.start[t.tag] || 0) >= 12 && tagFree(t.tag, 'ghost') && !world.units.some(u => u.alive && u.tag === t.tag && u.team === t.team)) {
    const dead = world.fallen.filter(u => u.tag === t.tag && u.team === t.team).slice(-Math.min(BY.ghost.keep, B.start[t.tag] >> 1)); let first = null;      // the whole mob is down and the fight is still on: half of them get up
    for (const f of dead) { const g = arrive('ghost', f.x, f.y, t); if (g && !first) first = g; }
    if (first) flourish(first, BY.ghost, t.def);
  }
  if ((t.def.traits || []).some(x => x.id === 'kw-bonepile') && !t.acc) {
    const n = count('bones', t);
    if (n >= 15 && !B.n['crypt' + t.tag] && tagFree(t.tag, 'crypt')) { B.n['crypt' + t.tag] = 1; const c = arrive('crypt', t.x, t.y, t); if (c) flourish(c, BY.crypt, t.def); }
    else if (n >= 8) hint(BY.crypt, t);
  }
});

// Called by FO.step (js/sim.js). The deeds that are states, looked at three times a second.
FO.accTick = function () {
  if (world.time < B.t || !on()) return; B.t = world.time + 0.33;
  if ((DEMO || FO.accDemo) && world.time >= 4 && !B.demo) { FO.accDemo = false;            // ?accdemo: four seconds in, one fighter of each platoon has an accident, to show what one looks like
    B.demo = 1; const seen = {};
    for (const u of world.units) if (u.alive && mine(u) && !u.acc && !seen[u.tag]) { seen[u.tag] = 1; become(u, LIST[(u.tag + FO.run.state.battle * 5) % LIST.length].id); }
  }
  let hexed = 0, held = 0; const me = ME();
  for (const u of world.units) if (u.alive && u.team !== me) { if (has(u, 'hexed')) hexed++; if (has(u, 'song') || has(u, 'dancing')) held++; }
  for (const u of world.units) {
    if (!u.alive || u.acc || !mine(u)) continue;
    const d = u.def, base = baseOf(d);
    if (base === 'harpy') { if (has(u, 'frozen')) u.accFz = 1; else if (u.accFz) { u.accFz = 0; become(u, 'gargoyle'); } }
    else if (base === 'alchemist') { if ((u.oiled || has(u, 'oiled')) && has(u, 'poison')) become(u, 'slime'); }
    else if (d.id === 'ninja_smoke') { const h = has(u, 'smoke') || !!u.hidden; if (h && !u.accHid) { u.accN = (u.accN || 0) + 1; if (u.accN >= 3) become(u, 'doppelganger'); else if (u.accN >= 2) hint(BY.doppelganger, u); } u.accHid = h; }
    else if (d.id === 'lizard_komodo') { if (u.kills >= 6 && has(u, 'burn')) become(u, 'dragon'); }
    else if (d.id === 'witch_piper' || d.id === 'witch_choir') { if (held >= 4 && has(u, 'wet')) become(u, 'siren'); else if (held >= 4) hint(BY.siren, u); }
    else if (base === 'witch') { if (hexed >= 3) become(u, 'medusa'); else if (hexed >= 2) hint(BY.medusa, u); }
  }
};

// The end of a battle (this file loads after js/run.js, so the run has already dealt with the result): what each platoon
// came out with is what it keeps. A fighter that changed and then fell is kept too: nobody stays dead in a run.
FO.on('end', r => {
  if (FO.flags.accidents === false || !FO.playing || !FO.playing.def.run || !FO.run.state || !FO.run.state.platoons) return;
  const me = ME(), st = FO.run.state, won = r.kind === 'win' && r.winnerTeam === me;
  if (won && world.time >= 20) {            // the hedgehog nobody touched, that touched nobody
    const h = world.units.find(u => u.alive && u.team === me && u.tag > 0 && !u.acc && baseOf(u.def) === 'hedgehog' && !u.taken && !u.dmg && tagFree(u.tag, 'zeno'));
    if (h && FO.morph(h, 'zeno')) { dress(h, BY.zeno); flourish(h, BY.zeno, FO.units[FO.run.unitOf(st.platoons[h.tag - 1])]); }
  }
  const all = world.units.concat(world.fallen); let changed = false;
  st.platoons.forEach((p, i) => {
    const got = all.filter(u => u.team === me && u.tag === i + 1 && u.acc); if (!got.length) return;
    const id = got[0].acc, a = BY[id], n = Math.min(a.keep, got.filter(u => u.acc === id).length);
    if (!p.s || p.s.id !== id || p.s.n < n) { p.s = { id, n: Math.max(n, p.s && p.s.id === id ? p.s.n : 0) }; changed = true; }
  });
  if (changed && FO.run.save) FO.run.save();
});
})();
