/* =====================================================================
   BANNERFOLK · trees
   Twenty fighters, each with two to four ways to grow and two steps along each: 20 bases, 84 steps. Every form is one rule,
   written in the shared vocabulary of js/keywords.js, so what one form puts on the field another can use, whoever
   brought it: a Water Wizard soaks the enemy and a Thunderhead, or anyone else's lightning, finds them; a Halberdier
   puts a charger down and a Picador finishes it.  (The design and the keyword graph: lab/design/trees.py,
   lab/reports/trees.md.)

     FO.trees[base] = { base, branches: ['A', 'B', ...], A: [id1, id2], B: [...], ... }   each branch's ids, step 1 then step 2
     def.tree = { base, branch: 'A' | 'B' | 'C' | 'D', tier: 1 | 2 | 3, from }     on every form; def.rule = its one line;
     def.kw = { writes: [...], reads: [...] }                      on every base and form (the chips in the info panel)
   A form is its parent with something added: step 2 keeps step 1's rule. Six forms are fighters the game already had
   (the Fire, Water, Frost and Air Wizards, Fire Archer, Crossbowman, Assassin, Lancer, Hoplite, Net fighter, Builder,
   Axeman, Sapper, Grenadier); the rest are drawn as their parent with a mark.
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world, fx = FO.fx, kw = FO.kw;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const near = kw.near;
const STRONG = FO.flags.strong !== false;      // (read once, as the trees are built: SVG_FLAGS=strong:off in Node)
const enemiesNear = (u, R, fn) => near(u.x, u.y, R, o => { if (o.side !== u.side && !o.untargetable && !o.carried) fn(o); });
const friendsNear = (u, R, fn) => near(u.x, u.y, R, o => { if (o.side === u.side && !o.carried) fn(o); });
const running = () => world.mode === 'running';
const every = (u, key, t, dt, first) => { const s = u.ts; s[key] = (s[key] == null ? (first == null ? t : first) : s[key]) - dt; if (s[key] > 0) return false; s[key] = t; return true; };
const living = o => !o.def.undead && !o.def.grid && o.def.ai !== 'box' && o.def.ai !== 'engine';

FO.defineStatus('roused', { name: 'Roused', color: 'rgba(255,120,60,.16)', rateMul: 1.3, speedMul: 1.15, tick(u) { if (FO.hasStatus(u, 'fear')) FO.clearStatus(u, 'fear'); } });
kw.tag('status', 'roused', ['rallied']);
FO.defineStatus('busy', { name: '', color: 'rgba(0,0,0,0)', stun: true, speedMul: 0 });      // (held out of its own AI while a rule moves it: tunnelling)
FO.defineStatus('mudrun', { name: '', color: 'rgba(0,0,0,0)', speedMul: 2.2 });
FO.defineStatus('dancing', { name: 'Dancing', color: 'rgba(120,200,220,.2)', onDamaged(u, amount) { return amount * 2; } });      // (to a Choir's tune: everyone hits it double)
kw.tag('status', 'dancing', ['held']);
// the standard bearer's tree (FO.flags.bearertree). A status's onDeal changes what its bearer's blows are worth (js/sim.js).
FO.defineStatus('surge', { name: 'Surge', color: 'rgba(255,140,40,.25)', speedMul: 2,      // (War drum: twice as fast, and the next blow lands double)
  onDeal(u, t, amount, o, s) { if (!o.direct || o.pure || s.used) return amount; s.used = true; s.t = Math.min(s.t, 0.15); return amount * 3; } });
kw.tag('status', 'surge', ['rallied']);
FO.defineStatus('oath', { name: 'Sworn', color: 'rgba(255,214,90,.35)',      // (Oathkeeper: nothing kills them, and they hit half as hard again)
  onDamaged(u, amount) { return Math.min(amount, Math.max(0, u.hp - 1)); },
  onDeal(u, t, amount, o) { return o.direct && !o.pure ? amount * 1.5 : amount; },
  tick(u) { if (FO.hasStatus(u, 'fear')) FO.clearStatus(u, 'fear'); } });
kw.tag('status', 'oath', ['rallied']);
FO.defineStatus('terror', { name: 'Terrified', color: 'rgba(90,40,120,.35)', stun: true });      // (Black flag: frozen in terror for a moment)
kw.tag('status', 'terror', ['afraid', 'down']);
// The standard itself, with the tree on: friends under it strike a fifth faster and a third harder, and never panic
FO.defineStatus('standard', { name: 'Under the standard', color: 'rgba(255,214,90,.16)', rateMul: 1.2,
  onDeal(u, t, amount, o) { return o.direct && !o.pure ? amount * 1.3 : amount; },
  tick(u) { if (FO.hasStatus(u, 'fear')) FO.clearStatus(u, 'fear'); } });
kw.tag('status', 'standard', ['rallied']);
// Oathkeeper: under his standard, a friend's first death is put off: sworn, for a few seconds nothing can kill them
FO.defineStatus('underoath', { name: '', color: 'rgba(0,0,0,0)',
  onDamaged(u, amount, src, o, s) {
    if (u.oathed || amount < u.hp) return amount;
    u.oathed = 1; FO.applyStatus(u, 'oath', s.time || 4, s.src); fx.text(u.x, u.y - u.def.r - 8, 'Not yet!', '#b8860b', 12); fx.dots(u.x, u.y, '#ffd84d', 8, 80, 2);
    return Math.max(0, u.hp - 1);
  } });
FO.defineStatus('skulls', { name: 'Under the skulls', color: 'rgba(60,20,30,.14)',      // (Skull pike: s.n skulls, each 6% on every blow)
  onDeal(u, t, amount, o, s) { return o.direct && !o.pure ? amount * (1 + 0.1 * (s.n || 0)) : amount; } });

/* =====================================================================
   THE RULES: traits named kw-*. Each does one thing; the form says which, with what numbers.
   ===================================================================== */
const T = (id, impl) => FO.defineTrait('kw-' + id, impl);
const fits = (t, reads) => reads.some(k => kw.is(t, k));

// My hits (p.how: 'blow' | 'shot' | 'any') on anything that is one of p.reads do p.mult times; p.ap: armour is no use.
T('vs', { onDeal(u, t, amount, o, p) {
  if (o.pure || o.bonus || (p.how === 'blow' && !kw.by(o, 'blow')) || (p.how === 'shot' && !o.shot) || (p.how !== 'any' && !o.direct)) return amount;
  const hit = p.reads ? fits(t, p.reads) : p.cmp ? kw.cmp(u, t, p.cmp) : false;
  if (!hit) return amount;
  if (p.ap) o.ap = true;
  if (p.tag && FO.chance(0.25)) fx.text(t.x, t.y - t.def.r - 6, p.tag, '#8a1c1c', 11);
  return amount * (p.mult || 1);
} });
// What my hits do to whoever they land on (p.status for p.time), if p.reads (any) or p.cmp is true of them
T('inflict', { onHit(u, t, dealt, o, p) {
  if (!t.alive || o.bonus || (p.how === 'blow' && o.shot) || (p.how === 'shot' && !o.shot)) return;
  if (p.reads && !fits(t, p.reads)) return;
  if (p.cmp && !kw.cmp(u, t, p.cmp)) return;
  if (p.living && !living(t)) return;
  if (p.cd && !((u.ts['inf' + p.status] || 0) <= world.time)) return;
  if (p.cd) u.ts['inf' + p.status] = world.time + p.cd;
  if (p.clear) for (const c of p.clear) { FO.clearStatus(t, c); if (c === 'wet') t.wet = false; }
  FO.applyStatus(t, p.status, p.time, u);
} });
// Every p.every seconds, p.status for p.time on everyone within p.R: p.who 'enemies' | 'friends' | 'all'
T('aura', { onUpdate(u, dt, p) {
  if (!running() || !every(u, 'au' + p.status, p.every || 0.5, dt)) return;
  near(u.x, u.y, p.R, o => {
    if (o.carried || o.untargetable && o.side !== u.side) return;
    if (p.who === 'enemies' ? o.side === u.side : p.who === 'friends' ? o.side !== u.side : false) return;
    if (p.living && !living(o)) return;
    if (p.undead && !o.def.undead) return;      // (Bone-king: only the dead)
    FO.applyStatus(o, p.status, p.time || (p.every || 0.5) + 0.3, u);
  });
  if (p.ring && FO.chance(0.3)) fx.ring(u.x, u.y, p.R, p.ring, 1.2);
} });
// What I leave on the ground as I go: p.kind ('fire' | 'glue' | 'mine') every p.every seconds, lasting p.life
T('trail', { onUpdate(u, dt, p) {
  if (!running() || !u.moving || u.carried || (p.dry && u.wet) || !every(u, 'tr', p.every || 0.35, dt)) return;
  kw.trail(u.x, u.y + u.def.r * 0.5, p.kind, u, p.life || 3);
  if (p.kind === 'fire' && FO.react && FO.chance(0.3)) FO.react.heat(u.x, u.y, 0);
} });
// The ground I walk on becomes p.tile
T('ground', { onUpdate(u, dt, p) {
  if (!running() || (!u.moving && !p.still) || u.carried || u.under && !p.under || !every(u, 'gr', p.every || 0.6, dt)) return;
  if (kw.tileTo(u.x, u.y + u.def.r * 0.3, p.tile) && FO.decal) FO.decal(u.x, u.y, u.def.r * 0.4, p.color || '#6b4f32');
} });
// A kill rouses me (p.R 0) or every friend within p.R; p.reads: only kills of those
T('rouse', { onKill(u, victim, p) {
  if (p.reads && !p.reads.some(k => k === 'big' ? victim.def.r >= 20 : kw.is(victim, k))) return;
  const time = (p.time || 5) * (p.last && kw.is(u, 'last-stand') ? 1.6 : 1);
  if (!p.R) { FO.applyStatus(u, 'roused', time, u); fx.text(u.x, u.y - u.def.r - 6, 'RAAH', '#c0392b', 12); return; }
  near(u.x, u.y, p.R, o => { if (o.side === u.side && (!p.kin || o.def.tree && o.def.tree.base === p.kin || o.def.id === p.kin)) FO.applyStatus(o, 'roused', time, u); });
  fx.ring(u.x, u.y, p.R * 0.6, '#ff7a3c', 2.5);
} });
// Shots my shield catches go back at whoever shot them (Mirror shield)
T('mirror', { onDamaged(u, amount, src, o, p) {
  if (!o.shot || o.pure || !src || !src.alive || src.side === u.side) return amount;
  FO.damage(src, amount * (p.back || 1), u, { pure: true, quiet: true }); if (FO.chance(0.5)) fx.beam(u, src, '#cfeaff');
  return amount;
} });
// My blows knock down anything no bigger than me (Shield-basher)
T('bash', { onHit(u, t, dealt, o, p) { if (t.alive && !o.shot && !o.bonus && !kw.cmp(u, t, 'bigger-than') && (u.ts.bash || 0) <= world.time) { u.ts.bash = world.time + (p.cd || 1.5); FO.applyStatus(t, 'stun', p.time || 0.8, u); } } });
// Whoever hits me up close takes part of the blow back, and a smaller one goes down (Spiked shield)
T('spikes', { onDamaged(u, amount, src, o, p) {
  if (!o.direct || o.shot || o.pure || !src || !src.alive || src.side === u.side) return amount;
  FO.damage(src, Math.max(4, amount * (p.back || 0.6)), u, { pure: true, quiet: true });
  if (src.alive && !kw.cmp(u, src, 'bigger-than')) FO.applyStatus(src, 'stun', 0.8, u);
  return amount;
} });
// What my healing does besides heal: p.status for p.time on whoever I heal; p.clear: states it ends (js/mechanics.js calls onMend)
T('mend', { onMend(u, t, got, p) {
  if (p.clear) for (const c of p.clear) FO.clearStatus(t, c);
  if (p.status) FO.applyStatus(t, p.status, p.time || 3, u);
} });
// Every p.every seconds, everyone on my side within p.R heals p.heal (Saint)
T('halo', { onUpdate(u, dt, p) {
  if (!running() || !every(u, 'halo', p.every || 1, dt)) return;
  let any = false; near(u.x, u.y, p.R, o => { if (o.side === u.side && FO.heal(o, p.heal) > 0) any = true; });
  if (any) fx.ring(u.x, u.y, p.R * 0.8, '#ffd84d', 1.6);
} });
// Once a battle (or every p.cd seconds), a friend who falls within p.R of me gets back up with p.hp of its health (Messiah)
T('miracle', { onAnyDeath(u, victim, killer, p) {
  if ((p.cd ? world.time < (u.ts.mirT || 0) : u.ts.miracle) || victim.side !== u.side || victim === u || victim.risen || victim.def.hidden || dist(victim, u) > (p.R || 140)) return;
  u.ts.miracle = 1; victim.risen = true; if (p.cd) u.ts.mirT = world.time + p.cd;      // (steps2: again every p.cd seconds, and nobody twice)
  const k = FO.spawn(victim.def, victim.x, victim.y, victim.team, { side: victim.side });
  if (!k) return;
  if (p.cd) k.risen = true;
  k.hp = Math.round(k.maxHp * (p.hp || 0.6)); if (victim.tag) k.tag = victim.tag; if (victim.nature && FO.nature) FO.nature.set(k, victim.nature);
  fx.beam(u, k, '#ffd84d'); fx.dots(k.x, k.y, '#fff3b0', 12, 110, 2.5); fx.text(k.x, k.y - k.def.r - 8, 'Arise', '#b8860b', 13);
} });
// Every p.every seconds my drum booms: friends within p.R surge (War drum)
T('drum', { onUpdate(u, dt, p) {
  if (!running() || !every(u, 'drum', p.every || 5, dt, 1)) return;
  near(u.x, u.y, p.R, o => { if (o.side === u.side && o !== u && !o.carried) { FO.clearStatus(o, 'surge'); FO.applyStatus(o, 'surge', p.time || 1.5, u); } });
  fx.ring(u.x, u.y, p.R, '#ff8a2a', 3); fx.text(u.x, u.y - u.def.r - 10, 'BOOM', '#c0392b', 14);
} });
// Friends within p.R of me who take a blow that would kill them swear the oath instead, once each: p.time seconds when
// nothing can kill them and they hit half as hard again (Oathkeeper)
T('oath', { onUpdate(u, dt, p) {
  if (!running() || !every(u, 'oa', 0.4, dt)) return;
  near(u.x, u.y, p.R, o => { if (o.side === u.side && o !== u && !o.carried && !o.oathed) { FO.applyStatus(o, 'underoath', 0.7, u); const s = o.st.find(x => x.id === 'underoath'); if (s) s.time = p.time; } });
} });
// An enemy falls within reach of my flag (p.R, more with skulls on it): the enemies within p.r2 of it freeze in terror for
// p.time. A terrified (or panicking) enemy who falls anywhere within three times that spreads it again: a rout (Black flag).
// (Panic that made them run did nothing: they came back unhurt. Frozen, they are hit.)
const flagR = (u, p) => (p.R || 160) + 15 * (u.ts.skulls || 0);
T('blackflag', { onAnyDeath(u, victim, killer, p) {
  if (!u.alive || victim.side === u.side) return;
  const d = dist(victim, u), R = flagR(u, p);
  if (!(d <= R || (d <= R * 3 && (FO.hasStatus(victim, 'fear') || FO.hasStatus(victim, 'terror'))))) return;
  let n = 0; near(victim.x, victim.y, p.r2 || 90, o => { if (o.side !== u.side && o.alive && o !== victim && !o.untargetable && !o.carried && living(o)) { FO.applyStatus(o, 'terror', p.time || 1, u); n++; } });
  if (n) { fx.ring(victim.x, victim.y, (p.r2 || 90) * 0.7, '#2a2c36', 2.5); if (d > R) fx.text(victim.x, victim.y - 14, 'Rout!', '#2a2c36', 12); }
} });
// Every enemy who falls within reach of my flag hangs a skull on it (at most p.max): each makes the reach 12 bigger, and
// every blow of a friend under it 6% harder (Skull pike)
T('skulls', {
  onAnyDeath(u, victim, killer, p) {
    if (!u.alive || victim.side === u.side || victim.def.hidden || dist(victim, u) > flagR(u, p) || (u.ts.skulls || 0) >= (p.max || 10)) return;
    u.ts.skulls = (u.ts.skulls || 0) + 1; fx.text(u.x, u.y - u.def.r - 12, '☠ ' + u.ts.skulls, '#2a2c36', 13);
  },
  onUpdate(u, dt, p) {
    if (!running() || !every(u, 'sk', 0.5, dt) || !u.ts.skulls) return;
    const R = flagR(u, p), n = u.ts.skulls;
    near(u.x, u.y, R, o => { if (o.side === u.side && !o.carried) { FO.applyStatus(o, 'skulls', 0.8, u); const s = o.st.find(x => x.id === 'skulls'); if (s) s.n = n; } });
    if (FO.chance(0.25)) fx.ring(u.x, u.y, R, '#5a1a24', 1.5);
  },
});
// Roused, I shrug off being knocked down (Berserker)
T('unstoppable', { onUpdate(u) { if (u.stunned && kw.is(u, 'rallied') && FO.hasStatus(u, 'stun')) FO.clearStatus(u, 'stun'); } });
// In smoke (mine or anyone's), nothing that needs to see me can hit me (Smoke-bomb)
T('smokedodge', { onDamaged(u, amount, src, o) { return (o.direct || o.shot) && !o.blast && kw.is(u, 'hidden') ? 0 : amount; } });
// Every kill makes me bigger: p.grow size, p.hp more health, p.dmg more damage, up to p.max times
T('feed', {
  onKill(u, victim, p) {
    const s = u.ts; if ((s.fed || 0) >= (p.max || 6)) return; s.fed = (s.fed || 0) + 1;
    const g = u.def.hp * (p.hp || 0.1); u.maxHp += g; u.hp = Math.min(u.maxHp, u.hp + g); u.size = Math.min(1.7, (u.size || 1) + (p.grow || 0.06)); u.pop = 0.25;
    if (FO.chance(0.5)) fx.text(u.x, u.y - u.def.r - 6, FO.pick(['gulp', 'more', 'nom']), '#7a5236', 12);
  },
  onDeal(u, t, amount, o, p) { return o.pure ? amount : amount * (1 + (p.dmg || 0.1) * (u.ts.fed || 0)); },
});
// Faster on mud (and anything wet underfoot)
T('mudfoot', { onUpdate(u, dt, p) { if (!running() || !every(u, 'mf', 0.25, dt)) return; if (kw.on(u.x, u.y, 'mud') || p.water && (kw.on(u.x, u.y, 'water') || kw.on(u.x, u.y, 'cold'))) FO.applyStatus(u, 'mudrun', 0.35, null); } });
// I hit p.mult harder while I stand on any of p.on
T('home', { onDeal(u, t, amount, o, p) { return !o.pure && o.direct && p.on.some(k => kw.on(u.x, u.y, k)) ? amount * p.mult : amount; },
  onDamaged(u, amount, src, o, p) { return p.take && p.on.some(k => kw.on(u.x, u.y, k)) ? amount * p.take : amount; } });
// What I take: p.mul[delivery or element or keyword] ...  e.g. { shot: 0.4, blast: 0.4 }
T('skin', { onDamaged(u, amount, src, o, p) {
  if (o.pure) return amount;
  for (const k in p.mul) if (kw.by(o, k) || (k === 'frozen' && FO.hasStatus(u, 'frozen'))) amount *= p.mul[k];
  if (p.heal && o.el && p.heal.indexOf(o.el) >= 0) { FO.heal(u, amount * 0.6); if (FO.chance(0.3)) fx.dots(u.x, u.y, '#ffb347', 3, 60, 2); return 0; }
  return amount;
} });

/* ---------- people ---------- */
// Halberdier: a charging enemy that reaches me goes down
T('halberd', { onUpdate(u, dt) {
  if (!running() || u.stunned || !every(u, 'hb', 0.15, dt)) return;
  enemiesNear(u, u.def.r + 26, o => {
    if (!kw.is(o, 'charging') || (o.ts.hbT || 0) > world.time) return;
    o.ts.hbT = world.time + 3; o.kx = o.ky = 0; FO.applyStatus(o, 'stun', 1.4, u); FO.damage(o, u.def.attack.dmg * 1.5, u, { direct: true, nx: Math.sign(o.x - u.x), ny: 0 });
    fx.text(o.x, o.y - o.def.r - 8, 'HALT', '#8a1c1c', 13); u.swing = 0.25;
  });
} });
// Charger: the lance's first blow knocks down whoever it lands on
T('lancedown', { onHit(u, t, dealt, o) { if (t.alive && !(FO.flags.coherence && o.braced) && (o.charge || 1) > 1.5 && t.def.r < 30) FO.applyStatus(t, 'stun', 1.2, u); } });
// Hook-shot: every few seconds my shot hooks an enemy shooter and drags it to my feet
T('hook', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'hk', p.cd || 5, dt, 2)) return;
  let best = null, bd = -1;
  enemiesNear(u, u.def.attack.range || 220, o => { if (o.def.r > 15 || o.def.flying || o.def.speed <= 0 || o.thrown || o.under || !p.any && !kw.is(o, 'backline')) return; const d = dist(o, u), sc = d + (FO.hasStatus(o, 'exposed') ? 1000 : 0) + (p.any && kw.is(o, 'backline') ? 500 : 0); if (d > 80 && sc > bd) { bd = sc; best = o; } });
  if (best) bd = dist(best, u);
  if (!best) { u.ts.hk = 0.6; return; }
  const k = (u.def.r + best.def.r + 14) / bd, x1 = u.x + (best.x - u.x) * k, y1 = u.y + (best.y - u.y) * k;
  FO.applyStatus(best, 'exposed', 5, u); best.carried = true; best.untargetable = true; best.st = best.st.filter(s => s.id === 'exposed');
  best.thrown = { t: 0, dur: 0.35 + bd / 900, x0: best.x, y0: best.y, x1, y1, fx: best.x, fy: best.y, h: 30, dir: x1 > best.x ? 1 : -1, dmg: 0, by: u };
  u.links = [{ to: best, color: '#7a7f8a', w: 2 }]; setTimeout0(u, 0.6, () => { u.links = null; });
  if (p.pin) setTimeout0(u, 0.45 + bd / 900, () => { if (best.alive && !best.thrown) FO.applyStatus(best, 'pinned', p.pin, u.alive ? u : null); });      // (Harpooner: it lands pinned)
  u.face = best.x > u.x ? 1 : -1; u.swing = 0.2; fx.say(best, FO.pick(['Hey!', 'Whoa', 'Let go!'])); FO.emit('shoot', u, 'whoosh');
} });
// Thunderhead: every few seconds a bolt runs through every wet enemy in reach
T('thunder', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'th', p.cd || 3, dt, 1.5)) return;
  const hit = []; enemiesNear(u, p.R || 280, o => { if (o.wet) hit.push(o); });
  if (!hit.length) { u.ts.th = 0.5; return; }
  hit.sort((a, b) => dist(a, u) - dist(b, u));
  let from = u;
  const got = new Set(hit);
  for (const o of hit.slice(0, p.max || 8)) {
    fx.bolt(from.x, from.y, o.x, o.y, '#ffe066'); FO.damage(o, p.dmg || 12, u, { el: 'shock', nx: Math.sign(o.x - from.x), ny: 0 }); from = o;
    if (!p.leap) continue;      // (Maelstrom: from each wet enemy to a dry one beside it, which is soaked too)
    let to = null, bd = p.leap; near(o.x, o.y, p.leap, q => { if (q.side === u.side || q.untargetable || q.carried || q.wet || got.has(q)) return; const d = dist(q, o); if (d < bd) { bd = d; to = q; } });
    if (to) { got.add(to); fx.bolt(o.x, o.y, to.x, to.y, '#9fd3ff'); FO.damage(to, (p.dmg || 12) * 0.5, u, { el: 'shock' }); FO.applyStatus(to, 'wet', 5, u); }
  }
  FO.emit('zap', u); u.swing = 0.25;
} });
// Smoke-bomb: hurt, I vanish in smoke
T('smoke', { onDamaged(u, amount, src, o, p) {
  if (amount > 0 && src && running() && (u.ts.smk || 0) <= world.time && FO.react) { u.ts.smk = world.time + (p.cd || 7); FO.react.puff(u.x, u.y, 'smoke', p.R || 36, p.time || 4); fx.text(u.x, u.y - 20, 'poof', '#555', 12); if (u.target) { u.target = null; u.retT = 0; } }
  return amount;
} });
// Plague-knife: my blow on a poisoned enemy spreads the poison to everyone beside it
T('plague', { onHit(u, t, dealt, o) {
  if (!o.direct || !FO.hasStatus(t, 'poison')) return;
  near(t.x, t.y, 34, q => { if (q !== t && q.side === t.side && !q.untargetable) { FO.applyStatus(q, 'poison', 3, u); fx.dots(q.x, q.y, '#6aa82e', 3, 60, 2); } });
} });
// Hot potato: my blow hands the enemy a lit bomb
T('potato', {
  onUpdate(u, dt) { if (!running()) return; const s = u.ts; s.lit = s.lit == null ? 0 : s.lit - dt; u.badges = s.lit <= 0 ? [{ g: '💣', s: 13, dx: 0.9, dy: -0.6 }] : null; },
  onHit(u, t, dealt, o, p) {
    const s = u.ts; if (s.lit > 0 || !t.alive || t.kwBomb || o.bonus) return;
    s.lit = p.relight || 4; t.kwBomb = { fuse: p.fuse || 2.5, src: u, chain: !!p.chain, cluster: p.cluster || 0 }; bombs.push(t);
    fx.text(t.x, t.y - t.def.r - 8, 'catch!', '#c0392b', 12);
  },
});
// Tunneller: I dig in at the start and come up under the enemy, and my bomb goes off
T('tunnel', {
  onUpdate(u, dt, p) {
    if (!running()) return;
    const s = u.ts;
    if (s.dug == null) { s.dug = true; FO.applyStatus(u, 'busy', 99, null); u.under = true; u.untargetable = true; fx.dots(u.x, u.y, '#b08a5a', 10, 120, 3); s.age = 0; }
    if (!u.under) return;
    s.age += dt;
    if (!s.goal || !s.goal.alive || every(u, 'tg', 0.6, dt)) { let best = null, bd = 1e9; for (const o of world.units) { if (!o.alive || o.side === u.side || o.untargetable || o.def.flying) continue; const d = dist(o, u); if (d < bd) { bd = d; best = o; } } s.goal = best; }
    const g = s.goal; if (!g) return surface(u, p);
    const d = dist(g, u); if (d < g.def.r + u.def.r || s.age > 16) return surface(u, p);
    const soft = kw.on(u.x, u.y, 'mud') || kw.on(u.x, u.y, 'earth');
    const v = u.def.speed * (soft ? 1.6 : 1) * dt; u.x += (g.x - u.x) / d * v; u.y += (g.y - u.y) / d * v; u.face = g.x > u.x ? 1 : -1;
    if (every(u, 'dm', 0.18, dt) && FO.decal) FO.decal(u.x, u.y + u.def.r * 0.4, u.def.r * 0.55, '#8a6a3e');
    if (p.mines && every(u, 'mn', 0.9, dt, 0.9)) kw.trail(u.x, u.y, 'mine', u, 30);
  },
});
function surface(u, p) {
  u.under = false; u.untargetable = false; FO.clearStatus(u, 'busy'); world.ensureDerived(); world.resolveTiles(u);
  fx.dots(u.x, u.y, '#b08a5a', 14, 150, 3); fx.glyph(u.x, u.y, '💥', 30, 0.5);
  FO.explode(u.x, u.y, p.R || 60, p.dmg || 80, u, u.side, { knock: 260, look: 'dirt' });
  enemiesNear(u, p.R || 60, o => FO.applyStatus(o, 'stun', 1, u));
  FO.kill(u, null);
}
// Man-flinger and Circus cannon: instead of a boulder, a friend from beside me, at the enemy's shooters
T('fling', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'fl', p.cd || 4.5, dt, 1.5)) return;
  let tg = null, bd = 1e9;
  for (const o of world.units) { if (!o.alive || o.side === u.side || o.untargetable || o.under) continue; const d = dist(o, u); if (d < 150 || d > 520) continue; const sc = d - (kw.is(o, 'backline') ? 400 : 0); if (sc < bd) { bd = sc; tg = o; } }
  if (!tg) { u.ts.fl = 0.6; return; }
  const ammo = []; near(u.x, u.y, u.def.r + 60, o => { if (o !== u && o.side === u.side && !o.carried && !o.under && !o.rider && !o.def.flying && !o.def.grid && o.def.r <= 16 && o.def.speed > 0) ammo.push(o); });
  ammo.sort((a, b) => dist(a, u) - dist(b, u));
  if (!ammo.length) { u.ts.fl = 0.6; return; }
  const d = dist(tg, u);
  ammo.slice(0, p.n || 1).forEach((a, i) => {
    a.carried = true; a.untargetable = true; a.st.length = 0;
    a.thrown = { t: 0, dur: 0.6 + d / 600, x0: u.x, y0: u.y - u.def.r * 0.6, x1: tg.x + (i ? 24 : 0), y1: tg.y + (i ? 12 : 0), fx: a.x, fy: a.y, h: 70 + d * 0.25, dir: tg.x > u.x ? 1 : -1, dmg: 20 + kw.mass(a) * 8, by: u, soft: !!p.soft, rally: p.soft ? 4 : 0, quake: p.quake || 0 };
    fx.say(a, FO.pick(['Wheee!', 'Here I come!', 'Not again']));
  });
  u.cd = Math.max(u.cd, 2); u.swing = 0.3; FO.emit('shoot', u, 'whoosh');
} });
// What my boulder or flask does to the ground where it lands
T('splat', { onShotLand(u, x, y, p) {
  if (p.tile) { for (let i = 0; i < (p.n || 3); i++) kw.tileTo(x + FO.rand(-p.R, p.R), y + FO.rand(-p.R, p.R), p.wetTile && kw.on(x, y, 'wet') ? p.wetTile : p.tile); }
  if (p.heat && FO.react) FO.react.heat(x, y, p.heat);
  if (p.gas && FO.react) FO.react.puff(x, y, 'gas', p.gas, 6);
  if (p.bleed) near(x, y, (u.def.attack.splash || 40) + 4, t => { if (t.side !== u.side && !t.def.undead && !t.def.grid && t.def.immune.indexOf('bleed') < 0) FO.applyStatus(t, 'bleed', 4, u); });
} });
// Wildfire: a burning enemy I hit bursts, setting everyone beside it alight
T('wildfire', { onHit(u, t, dealt, o) {
  if (!o.direct || !FO.hasStatus(t, 'burn') || (t.ts.wfT || 0) > world.time) return;
  t.ts.wfT = world.time + 1.5; fx.ring(t.x, t.y, 36, '#ff7a1a', 3); fx.dots(t.x, t.y, '#ffb347', 8, 120, 2.2);
  near(t.x, t.y, 36, q => { if (q !== t && q.side === t.side && !q.untargetable) FO.applyStatus(q, 'burn', 3, u); });
  if (FO.react) FO.react.heat(t.x, t.y, 20);
} });
// Cyclone: whoever my gust hits is flung onto its friends, and they go down
T('cyclone', { onHit(u, t, dealt, o, p) {
  if (!o.direct || !t.alive || (u.ts.cy || 0) > world.time || t.def.flying || t.def.r > 16 || t.thrown || t.under || t.carried || t.def.speed <= 0) return;
  u.ts.cy = world.time + (p.cd || 3);
  let to = null, bd = 0; near(t.x, t.y, 160, q => { if (q !== t && q.side === t.side && !q.def.flying) { const d = dist(q, t); if (d > 30 && (!to || d < bd)) { bd = d; to = q; } } });
  const ang = Math.atan2(t.y - u.y, t.x - u.x), x1 = to ? to.x : t.x + Math.cos(ang) * 110, y1 = to ? to.y : t.y + Math.sin(ang) * 110;
  t.carried = true; t.untargetable = true; t.st.length = 0;
  t.thrown = { t: 0, dur: 0.7, x0: t.x, y0: t.y, x1, y1, fx: t.x, fy: t.y, h: 70, dir: x1 > t.x ? 1 : -1, dmg: 14, fall: 14, drop: true, quake: 1, by: u };
  fx.say(t, FO.pick(['Whoaaa', 'Not the wind!', 'AAAH'])); fx.ring(t.x, t.y, 20, '#dfe8f0', 3);
} });
// Napalm: my fire catches even on the wet
T('napalm', { onShotLand(u, x, y) { near(x, y, (u.def.attack.splash || 30) + 6, t => { if (t.side !== u.side && t.wet) { FO.clearStatus(t, 'wet'); t.wet = false; FO.applyStatus(t, 'burn', 3, u); } }); } });

/* ---------- myths ---------- */
// Bone-pile: fallen, I stand again in a few seconds, unless I burnt or was shattered
T('bonepile', { onDeath(u, killer, p) {
  if (u.risen || u.ts.burnt || FO.hasStatus(u, 'burn') || FO.hasStatus(u, 'frozen') || u.lastEl === 'fire' || u.lastEl === 'cold') return;
  later.push({ t: world.time + (p.time || 4), fn: () => { const k = FO.spawn(u.def.id, u.x, u.y, u.team, { side: u.side }); if (k) { k.risen = true; fx.dots(k.x, k.y, '#e8e2d4', 8, 90, 2); } } });
  fx.glyph(u.x, u.y, '🦴', 16, p.time || 4);
} });
// Bone-wall: a skeleton that falls beside me stands again at once
T('bonewall', { onAnyDeath(u, victim, killer, p) {
  if (victim.side !== u.side || victim.risen || !victim.def.undead || victim.def.r > 13 || dist(victim, u) > (p.R || 70) || world.time < (u.ts.bw || 0)) return;
  u.ts.bw = world.time + (p.cd || 1.2); victim.risen = true;
  const k = FO.spawn(victim.def.id, victim.x, victim.y, u.team, { side: u.side }); if (k) { k.risen = true; fx.beam(u, k, '#e8e2d4'); }
} });
// Marrow: every blow I land heals the undead beside me
T('marrow', { onHit(u, t, dealt) { friendsNear(u, 50, o => { if (o.def.undead && o !== u) FO.heal(o, dealt * 0.5); }); } });
// Glue-pot: whoever strikes me by hand is stuck to me
T('glue', { onDamaged(u, amount, src, o) {
  if (o.direct && !o.shot && src && src.alive && src.side !== u.side && !src.def.flying && src.def.r < 30 && !FO.hasStatus(src, 'rooted')) {
    FO.applyStatus(src, 'rooted', 2, u); src.links = [{ to: u, color: '#b6dc8c', w: 3 }]; setTimeout0(src, 2, () => { src.links = null; });
  }
  return amount;
} });
// Hurler: every few seconds I pick up the enemy in front of me and throw it at its own friends
T('hurlfoe', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'hf', p.cd || 5, dt, 2)) return;
  let ammo = null, bd = 1e9; enemiesNear(u, u.def.r + 30, o => { if (o.def.r > (p.maxR || 16) || o.def.flying || o.under || o.def.speed <= 0 || o.thrown) return; const d = dist(o, u); if (d < bd) { bd = d; ammo = o; } });
  if (!ammo) { u.ts.hf = 0.5; return; }
  let to = null, td = 0; near(ammo.x, ammo.y, 300, q => { if (q.side === ammo.side && q !== ammo && !q.def.flying) { const d = dist(q, ammo); if (d > 60 && d > td) { td = d; to = q; } } });
  const x1 = to ? to.x : ammo.x + (ammo.x - u.x) * 3, y1 = to ? to.y : ammo.y + (ammo.y - u.y) * 3;
  ammo.carried = true; ammo.untargetable = true; ammo.st.length = 0;
  ammo.thrown = { t: 0, dur: 0.5 + dist({ x: x1, y: y1 }, ammo) / 600, x0: ammo.x, y0: ammo.y, x1, y1, fx: ammo.x, fy: ammo.y, h: 60, dir: x1 > ammo.x ? 1 : -1, dmg: p.dmg || 30, fall: p.fall || 30, drop: true, by: u };
  u.swing = 0.3; fx.say(ammo, FO.pick(['Put me down!', 'AAAH', 'Not like this'])); FO.emit('shoot', u, 'whoosh');
} });
// Rain-troll (and anyone with a cloud): everyone near me is soaked, fires go out, and the ground turns to mud
T('rain', { onUpdate(u, dt, p) {
  if (!running()) return;
  u.badges = [{ g: '🌧️', s: 22, dx: 0.3, dy: -2.1, a: 0.95 }];
  if (every(u, 'rd', 0.12, dt)) fx.dots(u.x + FO.rand(-24, 24), u.y - u.def.r * 1.3, '#5dade2', 2, 30, 1.4);
  if (!every(u, 'rn', 0.5, dt)) return;
  near(u.x, u.y, p.R || 52, o => { if (o.under || o.carried) return; FO.applyStatus(o, 'wet', 3, u); if (FO.hasStatus(o, 'burn')) FO.clearStatus(o, 'burn'); });
  if (FO.react) FO.react.douse(u.x, u.y);
  if (every(u, 'rm', 2.5, 0.5, 1)) kw.tileTo(u.x, u.y, 'mud');
  if (p.bolt && every(u, 'rb', p.boltCd || 3, 0.5, 1.5)) {      // (FO.flags.strong) thunder under the cloud: a bolt for one soaked enemy, and lightning does double to the wet
    let to = null, bd = 1e9; enemiesNear(u, p.R || 52, o => { if (!o.wet || o.under) return; const d = dist(o, u); if (d < bd) { bd = d; to = o; } });
    if (to) { fx.bolt(u.x, u.y - u.def.r * 1.6, to.x, to.y, '#ffe066'); FO.damage(to, p.bolt, u, { el: 'shock' }); FO.emit('zap', u); } else u.ts.rb = 0.5;
  }
} });
// Bog-troll: in mud I heal double, and anyone in the mud beside me is held
T('bog', { onUpdate(u, dt) {
  if (!running() || !kw.on(u.x, u.y, 'mud')) return;
  FO.heal(u, u.maxHp * 0.03 * dt);
  if (!every(u, 'bg', 1, dt)) return;
  enemiesNear(u, 60, o => { if (kw.on(o.x, o.y, 'mud') && !o.def.flying && o.def.r < 30) { FO.applyStatus(o, 'rooted', 1.2, u); fx.dots(o.x, o.y, '#6b4f32', 3, 50, 2); } });
} });
// Quake: my blow, or anything heavy landing near me, knocks everyone near down
T('quake', {
  onHit(u, t, dealt, o, p) { if (!o.direct || (u.ts.qk || 0) > world.time) return; u.ts.qk = world.time + (p.cd || 4); quake(u, p); },
});
function quake(u, p) {
  fx.ring(u.x, u.y, p.R || 64, '#8a6a3e', 4); fx.dots(u.x, u.y, '#b08a5a', 12, 160, 3); FO.shake && FO.shake(6);
  enemiesNear(u, p.R || 64, o => { if (!o.def.flying) { FO.applyStatus(o, 'stun', 1, u); o.kx += Math.sign(o.x - u.x) * 80; } });
}
FO.on('land', (v, t) => { if (!running() || kw.mass(v) < 4 && !(t && t.quake)) return; for (const u of world.units) if (u.alive && u.def._quake && dist(u, v) < 140 && (u.ts.qk || 0) <= world.time) { u.ts.qk = world.time + 2; quake(u, u.def._quake); } });
// Magnet-golem: every few seconds the nearest enemy in metal is yanked to me, off its feet
T('magnet', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'mg', p.cd || 3, dt, 1.5)) return;
  let best = null, bd = p.R || 240; const all = []; enemiesNear(u, bd, o => { if (!o.def.metal || o.def.speed <= 0) return; all.push(o); const d = dist(o, u); if (d < bd) { bd = d; best = o; } });
  if (!best) { u.ts.mg = 0.5; return; }
  for (const o of p.all ? all : [best]) {      // (Lodestone: every one of them at once)
    const d = dist(o, u) || 1; FO.damage(o, 1, u, { pure: true, nx: (u.x - o.x) / d, ny: (u.y - o.y) / d, knock: Math.min(900, d * 4) * o.def.mass }); FO.applyStatus(o, 'stun', 1, u);
    fx.ring(o.x, o.y, o.def.r + 4, '#d93a3a', 2); fx.beam(u, o, '#d93a3a');
  }
} });
// Roc's and Gale's harpy: Gale blows enemy shots aside and light enemies away
T('gale', { onUpdate(u, dt, p) {
  if (!running()) return;
  for (const s of world.shots) { if (s.side === u.side || s.dead || s.galed) continue; if (Math.hypot(s.x - u.x, s.y - u.y) < (p.R || 60)) { s.galed = true; s.vx = -(s.vx || 0) * 0.6 + FO.rand(-80, 80); s.vy = (s.vy || 0) * 0.3 + FO.rand(-120, 120); s.dmg *= 0.3; if (s.lob) s.lob.x1 += FO.rand(-60, 60); fx.dots(s.x, s.y, '#dfe8f0', 3, 60, 2); } }
  if (!every(u, 'gl', p.cd || 3, dt)) return;
  let any = false; enemiesNear(u, p.R || 60, o => { if (kw.is(o, 'light') || kw.is(o, 'airborne')) { any = true; const d = dist(o, u) || 1; o.kx += (o.x - u.x) / d * 420; o.ky += (o.y - u.y) / d * 420; } });
  if (world.cloud) { const T0 = FO.TILE, r = Math.ceil((p.R || 60) / T0), cx = Math.floor(u.x / T0), cy = Math.floor(u.y / T0); for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { const i = world.tileIndex(x * T0 + 1, y * T0 + 1); if (i >= 0 && world.cloud[i]) { world.cloud[i] = 0; any = true; } } }      // (smoke, steam and gas blow away)
  if (any) fx.ring(u.x, u.y, p.R || 60, '#dfe8f0', 3);
} });
// Storm-harpy: wet enemies under me are struck by lightning
T('storm', { onUpdate(u, dt, p) {
  if (!running() || !every(u, 'st', p.cd || 1, dt)) return;
  const up = [];
  enemiesNear(u, p.R || 56, o => { if (o.wet) { fx.bolt(u.x, u.y - 10, o.x, o.y, '#ffe066'); FO.damage(o, p.dmg || 10, u, { el: 'shock' }); if (p.toss) up.push(o); } else if (p.rain) FO.applyStatus(o, 'wet', 3, u); });
  for (const o of up) tossUp(o, u, 5);      // (Tempest: whoever it strikes goes up)
  if (p.rain) fx.dots(u.x + FO.rand(-20, 20), u.y + 4, '#5dade2', 3, 30, 1.4);
} });
// Plague-witch: when my frog wears off, the hex jumps to the nearest enemy beside it
T('plaguehex', {});
// Piper: small living enemies near me dance behind me instead of fighting; Choir: and everyone hits them double
T('piper', {
  onUpdate(u, dt, p) {
    if (!running()) return;
    const s = u.ts; s.quiet = (s.quiet || 0) - dt; s.charm = (s.charm || []).filter(o => o.alive && FO.hasStatus(o, 'song'));
    if (s.quiet > 0 || !every(u, 'pp', 0.4, dt)) return;
    const bx = u.x - (u.face || 1) * 34;
    enemiesNear(u, p.R || 150, o => {
      if (!living(o) || !(kw.is(o, 'small') || kw.cmp(u, o, 'smaller-than') && o.def.r <= 13 || p.big && o.def.r <= p.big) || (o.kwDeaf || 0) > world.time) return;      // (p.big: a Maestro's tune takes the man-sized too)
      if (!s.charm.includes(o) && s.charm.length >= (p.max || 6)) return;
      if (o.kwTune == null || world.time - o.kwTune > 7) o.kwTune = world.time;
      if (world.time - o.kwTune > 6) { o.kwDeaf = world.time + 6; FO.clearStatus(o, 'song'); FO.clearStatus(o, 'dancing'); return; }
      FO.applyStatus(o, 'song', 1, u); const q = o.st.find(z => z.id === 'song'); if (q) { q.x = bx + FO.rand(-15, 15); q.y = u.y + FO.rand(-20, 20); q.hp0 = -1e9; }
      if (p.choir) FO.applyStatus(o, 'dancing', 1, u);
      if (!s.charm.includes(o)) { s.charm.push(o); fx.glyph(o.x, o.y - o.def.r - 8, '🎵', 12, 1); }
    });
    u.badges = s.charm.length ? [{ g: '🎶', s: 14, dx: 0.9, dy: -1.3 }] : null;
  },
  onDamaged(u, amount, src) {
    const s = u.ts; if (amount > 0 && src && src.side !== u.side && s.charm && s.charm.length) { for (const c of s.charm) { FO.clearStatus(c, 'song'); FO.clearStatus(c, 'dancing'); } s.charm = []; s.quiet = 3; fx.text(u.x, u.y - 26, '♪?!', '#555', 12); }
    return amount;
  },
});
// Soul-eater: every death near me heals me and my undead
T('souls', { onAnyDeath(u, victim, killer, p) {
  if (dist(victim, u) > (p.R || 170)) return;
  FO.heal(u, p.heal || 14); fx.beam(victim, u, '#8a5cf6');
  friendsNear(u, 90, o => { if (o.def.undead) FO.heal(o, (p.heal || 14) * 0.6); });
} });
// A scream every few seconds: the living near me flee (Banshee-caller; the Howler's when it changes)
T('scream', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'sc', p.cd || 8, dt, p.first || 3)) return;
  let n = 0; enemiesNear(u, p.R || 110, o => { if (living(o) && o.def.r < 30) { FO.applyStatus(o, 'fear', p.time || 2.5, u); n++; } });
  if (n && p.rouse) friendsNear(u, p.R || 110, o => FO.applyStatus(o, 'roused', p.rouse, u));      // (Drill sergeant: and it rouses his own)
  if (n) { fx.ring(u.x, u.y, p.R || 110, '#7b5fc4', 3); fx.text(u.x, u.y - u.def.r - 8, p.cry || 'aaAAAH', '#7b5fc4', 13); }
} });
// Blizzard: everyone near me is chilled, and the ground under me is snow
T('blizzard', { onUpdate(u, dt, p) {
  if (!running()) return;
  if (every(u, 'bz', 0.15, dt)) fx.dots(u.x + FO.rand(-60, 60), u.y + FO.rand(-50, 30), '#ffffff', 1, 20, 1.8);
  if (!every(u, 'bc', 1, dt)) return;
  enemiesNear(u, p.R || 70, o => FO.applyStatus(o, 'chill', 1.5, u));
  if (every(u, 'bs', 3, 1, 1)) kw.tileTo(u.x, u.y, 'snow');
} });
// Avalanche: my snowballs grow as they fly: far shots hit harder and bowl small enemies over
T('avalanche', {
  onDeal(u, t, amount, o) { if (!o.shot || o.pure) return amount; return amount * (1 + Math.min(1.2, dist(u, t) / 200)); },
  onHit(u, t, dealt, o) { if (o.shot && t.alive && dist(u, t) > 140 && t.def.r * 1.2 < u.def.r) { FO.applyStatus(t, 'stun', 0.8, u); t.kx += Math.sign(t.x - u.x) * 160; } },
});
// Slush-man and Icebound: what wet ground near me becomes
T('slush', { onHit(u, t, dealt, o) { if (o.shot && (u.ts.sl || 0) <= world.time) { u.ts.sl = world.time + 1.5; kw.tileTo(t.x, t.y, 'mud'); } } });
T('icebound', { onUpdate(u, dt, p) {
  if (!running() || !every(u, 'ib', 1, dt)) return;
  if (FO.react) FO.react.chill(u.x, u.y, p.R || 70);
  enemiesNear(u, p.R || 70, o => { if ((o.wet || kw.on(o.x, o.y, 'water') || kw.on(o.x, o.y, 'mud')) && !o.def.flying && (o.ts.slip || 0) <= world.time) { o.ts.slip = world.time + 3; FO.applyStatus(o, 'stun', 0.7, u); fx.text(o.x, o.y - o.def.r - 6, 'slip', '#5aa9d6', 11); if (kw.on(o.x, o.y, 'mud')) kw.tileTo(o.x, o.y, 'ice'); } });
} });
// Werewolves: the pack changes together (Alpha)
T('pack-change', {});

// ---------------- the beasts' trees ----------------
// Whoever hits me up close gets p.status for p.time (Dart frog: poison skin; Porcupine: quills)
T('touch', { onDamaged(u, amount, src, o, p) {
  if (src && src.alive && src.side !== u.side && kw.by(o, 'blow') && !o.bonus && (src.ts['tc' + u.id] || 0) <= world.time) {
    src.ts['tc' + u.id] = world.time + 0.5; FO.applyStatus(src, p.status, p.time, u);
  }
  return amount;
} });
// Anaconda: every p.cd seconds my bite swallows a held enemy no bigger than p.maxR whole, and I heal p.heal
T('swallow', { onHit(u, t, dealt, o, p) {
  if (!t.alive || o.shot || t.def.r > (p.maxR || 14) || t.def.flying || t.def.grid || !(p.reads || ['held']).some(k => kw.is(t, k)) || (u.ts.sw || 0) > world.time) return;
  u.ts.sw = world.time + (p.cd || 6);
  const bones = p.bones && living(t) && !t.risen;
  FO.kill(t, u, { quiet: true }); FO.heal(u, p.heal || 60); u.pop = 0.3;
  if (bones) { t.risen = true; const k = FO.spawn('skeleton', FO.clamp(u.x - (u.face || 1) * (u.def.r + 12), 8, FO.W - 8), u.y, u.team, { side: u.side }); if (k) fx.text(k.x, k.y - 16, '*hack*', '#7a5236', 11); }      // (Titanoboa coughs up the bones)
  fx.text(u.x, u.y - u.def.r - 6, 'GULP', '#7a5236', 13);
} });
// Woolly rhino: charging, I run straight through anything smaller: it takes p.dmg and goes down for p.time
T('trample', { onUpdate(u, dt, p) {
  if (!running() || !kw.is(u, 'charging')) return;
  // The feet reach a victim only a few pixels before the first blow
  // consumes the charge. Sample that step and keep the victim's cooldown.
  if (!FO.flags.coherence && !every(u, 'tp', 0.1, dt)) return;
  const R = u.def.r * (u.size || 1) + 10;
  enemiesNear(u, R, o => {
    if (o.def.r >= u.def.r * 0.8 || o.def.flying || (o.ts.trampled || 0) > world.time) return;
    o.ts.trampled = world.time + 1.2;
    const dx = o.x - u.x, dy = o.y - u.y, d = Math.hypot(dx, dy) || 1;
    FO.damage(o, p.dmg || 30, u, { nx: dx / d, ny: dy / d, knock: 260 });
    if (o.alive) FO.applyStatus(o, 'stun', p.time || 1, u);
    if (FO.chance(0.4)) fx.text(o.x, o.y - o.def.r - 6, 'trampled', '#7a5236', 11);
  });
} });
// Cane toad: when I die I burst into a cloud of gas (p.R across, p.t seconds)
T('deathcloud', { onDeath(u, killer, p) {
  if (FO.react && FO.react.puff) FO.react.puff(u.x, u.y, 'gas', p.R || 40, p.t || 10);
  fx.dots(u.x, u.y, '#8fce3a', 10, 90, 2.6); fx.text(u.x, u.y - u.def.r - 6, 'POP', '#6aa82e', 13);
} });

// Up into the air where it stands, and down again a step away, on whoever is there (once every `again` seconds each)
function tossUp(o, by, again) {
  if (!o.alive || o.def.flying || o.def.r > 16 || o.thrown || o.under || o.carried || o.def.speed <= 0 || o.def.grid || (o.ts.tossT || 0) > world.time) return false;
  o.ts.tossT = world.time + (again || 4); const a = FO.rand(0, 6.28), k = FO.rand(20, 50);
  o.carried = true; o.untargetable = true; o.st.length = 0;
  o.thrown = { t: 0, dur: 0.8, x0: o.x, y0: o.y, x1: FO.clamp(o.x + Math.cos(a) * k, 8, FO.W - 8), y1: FO.clamp(o.y + Math.sin(a) * k, 8, FO.H - 8), fx: o.x, fy: o.y, h: 60, dir: Math.cos(a) > 0 ? 1 : -1, dmg: 10, fall: 18, drop: true, quake: 0.6, by };
  return true;
}

/* ---------- running it ---------- */
let bombs = [], later = [], twisters = [];
function setTimeout0(u, t, fn) { later.push({ t: world.time + t, fn }); }
FO.on('start', () => { bombs = []; later = []; twisters = []; });
FO.on('reset', () => { bombs = []; later = []; twisters = []; });
FO.on('shot-land', (x, y, s) => { const u = s.src; if (!u || !u.def._shotLand) return; for (const h of u.def._shotLand) h.impl.onShotLand(u, x, y, h.p); });
FO.treeTick = function (dt) {
  if (!running()) return;
  if (later.length) { const due = later.filter(l => l.t <= world.time); if (due.length) { later = later.filter(l => l.t > world.time); for (const l of due) l.fn(); } }
  if (twisters.length) twist(dt);
  for (let i = bombs.length - 1; i >= 0; i--) {
    const u = bombs[i], b = u.kwBomb; if (!b) { bombs.splice(i, 1); continue; }
    b.fuse -= dt;
    if (u.alive) u.badges = [{ g: '💣', s: 15, dy: -1.6 }];
    if (b.fuse > 0 && u.alive) { if (FO.chance(dt * 8)) fx.dots(u.x + u.def.r * 0.5, u.y - u.def.r * 1.9, '#ffb000', 1, 40, 1.4); continue; }
    u.kwBomb = null; if (u.alive) u.badges = null; bombs.splice(i, 1);
    const src = b.src && b.src.alive ? b.src : null;
    fx.glyph(u.x, u.y, '💥', 28, 0.5);
    FO.explode(u.x, u.y, 48, 50, src, b.src ? b.src.side : null, { knock: 260 });
    enemiesNear({ x: u.x, y: u.y, side: b.src ? b.src.side : null }, 48, o => FO.applyStatus(o, 'stun', 0.8, src));
    for (let i = 0; i < b.cluster; i++) {      // (Firecracker: each bomb throws out more)
      const x = FO.clamp(u.x + FO.rand(-56, 56), 8, FO.W - 8), y = FO.clamp(u.y + FO.rand(-56, 56), 8, FO.H - 8), side = b.src ? b.src.side : null;
      setTimeout0(u, 0.3 + 0.15 * i, () => { fx.glyph(x, y, '💥', 20, 0.4); FO.explode(x, y, 30, 26, b.src && b.src.alive ? b.src : null, side, { knock: 160 }); });
    }
    if (b.chain) { for (const o of bombs) if (o.kwBomb && dist(o, u) < 100) o.kwBomb.fuse = Math.min(o.kwBomb.fuse, 0.15); if (FO.react) FO.react.heat(u.x, u.y, 70); }      // (and the heat lights oil and gas)
  }
  // Plague-witch frogs: the hex jumps when it wears off
  for (const u of world.units) {
    if (!u.alive) continue;
    const h = u.st.length && u.st.find(s => s.id === 'hexed'); if (!h || !h.src || !h.src.def._plague || h.t > dt * 1.5 || h.jumped) continue;
    h.jumped = true; let to = null, bd = 80; near(u.x, u.y, 80, o => { if (o !== u && o.side === u.side && !o.untargetable && o.def.r <= 28 && !FO.hasStatus(o, 'hexed') && o.def.speed > 0 && !o.def.grid) { const d = dist(o, u); if (d < bd) { bd = d; to = o; } } });
    if (to) hexOne(h.src, to, 4);
  }
};
function hexOne(w, t, time) {
  const old = t.def.id; FO.applyStatus(t, 'hexed', time, w); const q = t.st.find(z => z.id === 'hexed'); if (!q) return;
  q.old = old; fx.beam(w.alive ? w : t, t, '#8fe36b'); fx.text(t.x, t.y - t.def.r - 8, 'ribbit', '#2f7a3a', 12);
  FO.morph(t, 'frog');
}
// (the hooks this file adds to the trait system: onShotLand, and a few flags read straight off the def)
const prep0 = FO.prepUnit;
FO.prepUnit = function (def) {
  if (def._ready) return def;
  prep0(def);
  def._shotLand = def.traits.filter(t => t.impl && t.impl.onShotLand);
  const q = def.traits.find(t => t.id === 'kw-quake'); def._quake = q ? q.p : null;
  def._plague = def.traits.some(t => t.id === 'kw-plaguehex');
  return def;
};
// remember the element of the last thing that hurt a fighter (a burnt or shattered bone-pile stays down)
const dmg0 = FO.damage;
FO.damage = function (t, amount, src, o) { if (o && t && t.alive) t.lastEl = o.el || (o.kind === 'burn' ? 'fire' : null); return dmg0(t, amount, src, o); };

/* =====================================================================
   HOW THEY LOOK: the parent's drawing with marks on it, in the drawing's 100 x 100 box
   ===================================================================== */
const S = 'stroke-width="2.5"';
const at = (x, y, s, r, body) => `<g transform="translate(${x} ${y}) rotate(${r || 0}) scale(${s || 1})" ${S}>${body}</g>`;
const M = {
  flame: (x, y, s, r) => at(x, y, s, r, `<path d="M0 10 C-8 4 -7 -5 0 -13 C1 -6 8 -4 7 3 C6 8 3 10 0 10 Z" fill="#ff8c1a"/><path d="M0 8 C-3 4 -2 0 0 -4 C2 0 3 4 0 8 Z" fill="#ffd34d" stroke="none"/>`),
  torch: (x, y) => at(x, y, 1, 20, `<path d="M0 0 V22" stroke="#7a4a22" stroke-width="5" fill="none"/>`) + M.flame(x - 2, y - 8, 0.9, 20),
  drops: (x, y, s) => at(x, y, s, 0, `<path d="M0 -8 C4 -2 5 2 0 5 C-5 2 -4 -2 0 -8 Z" fill="#5dade2"/><path d="M10 -2 C13 2 13 5 10 7 C7 5 7 2 10 -2 Z" fill="#5dade2"/>`),
  mudfeet: () => at(50, 92, 1, 0, `<path d="M-34 4 Q-30 -6 -20 -2 Q-14 -8 -6 -2 Q4 -7 10 -1 Q20 -6 26 0 Q34 -2 34 4 Z" fill="#7d5c3b"/><circle cx="-22" cy="-8" r="2.5" fill="#7d5c3b"/><circle cx="18" cy="-9" r="2" fill="#7d5c3b"/>`),
  mudsplat: (x, y, s) => at(x, y, s, 0, `<path d="M-8 0 Q-6 -7 0 -5 Q6 -9 8 -2 Q12 4 4 6 Q-4 9 -8 4 Z" fill="#7d5c3b"/>`),
  cloud: (x, y, s) => at(x, y, s, 0, `<path d="M-12 6 Q-16 -2 -8 -4 Q-6 -12 2 -10 Q10 -14 13 -5 Q19 -3 16 6 Z" fill="#c8d2dc"/><path d="M-8 10 l-2 5 M0 10 l-2 5 M8 10 l-2 5" stroke="#5dade2" fill="none" stroke-width="2.2"/>`),
  bolt: (x, y, s) => at(x, y, s, 0, `<path d="M2 -12 L-6 2 H0 L-3 12 L7 -3 H1 Z" fill="#ffe066"/>`),
  crystal: (x, y, s) => at(x, y, s, 0, `<path d="M0 -12 L6 -2 L0 12 L-6 -2 Z" fill="#bfe9ff"/><path d="M0 -12 V12" stroke="#ffffff" stroke-width="1.5" fill="none"/>`),
  snowcap: () => at(50, 24, 1, 0, `<path d="M-30 6 Q-26 -8 -12 -6 Q-4 -14 6 -8 Q18 -12 24 -2 Q32 0 30 6 Z" fill="#ffffff"/>`),
  snow: (x, y, s) => at(x, y, s, 0, `<path d="M0 -9 V9 M-8 -4.5 L8 4.5 M-8 4.5 L8 -4.5" stroke-width="5" fill="none"/><path d="M0 -9 V9 M-8 -4.5 L8 4.5 M-8 4.5 L8 -4.5" stroke="#bfe9ff" stroke-width="2.5" fill="none"/>`),
  crown: (x, y, s, c) => at(x, y, s, 0, `<path d="M-12 6 L-14 -8 L-6 -1 L0 -11 L6 -1 L14 -8 L12 6 Z" fill="${c || '#f2c14e'}"/>`),
  cape: (c) => at(14, 60, 1, 0, `<path d="M0 -22 Q-12 0 -4 26 Q4 30 10 24 Q6 4 12 -18 Z" fill="${c || '#c0392b'}"/>`),
  shield: (x, y, s, c, mark) => at(x, y, s, 0, `<path d="M-11 -12 H11 V0 Q11 10 0 14 Q-11 10 -11 0 Z" fill="${c || '#c9ced8'}"/>${mark === 'cross' ? '<path d="M0 -8 V10 M-7 -1 H7" stroke="#c0392b" stroke-width="3.5" fill="none"/>' : '<circle cx="0" cy="0" r="3" fill="#f2c14e"/>'}`),
  hook: (x, y) => at(x, y, 1, 0, `<path d="M0 -14 V4 Q0 12 -7 10 Q-12 8 -10 2" fill="none" stroke-width="5"/><path d="M0 -14 V4 Q0 12 -7 10 Q-12 8 -10 2" fill="none" stroke="#b9bdc9" stroke-width="2.5"/>`),
  reticle: (x, y) => at(x, y, 1, 0, `<circle r="8" fill="none" stroke="#c0392b" stroke-width="2.5"/><path d="M0 -12 V-4 M0 4 V12 M-12 0 H-4 M4 0 H12" stroke="#c0392b" stroke-width="2.2" fill="none"/>`),
  puffs: () => at(50, 86, 1, 0, `<g fill="#b4b7c2"><circle cx="-26" cy="0" r="8"/><circle cx="-12" cy="4" r="7"/><circle cx="20" cy="2" r="8"/><circle cx="32" cy="-4" r="6"/></g>`),
  vial: (x, y, c) => at(x, y, 1, -15, `<path d="M-3 -10 H3 V-4 L7 6 Q7 10 0 10 Q-7 10 -7 6 L-3 -4 Z" fill="${c || '#6aa82e'}"/>`),
  bubbles: (x, y, c) => at(x, y, 1, 0, `<g fill="${c || '#8fd14f'}"><circle cx="0" cy="0" r="4"/><circle cx="8" cy="-7" r="3"/><circle cx="2" cy="-14" r="2.4"/></g>`),
  bomb: (x, y, s) => at(x, y, s, 0, `<circle cx="0" cy="2" r="9" fill="#2a2c36"/><path d="M4 -6 q3 -6 8 -5" fill="none"/><circle cx="-3" cy="-1" r="2.5" fill="#ffffff" stroke="none" opacity=".6"/>`) + at(x + 12 * (s || 1), y - 7 * (s || 1), 1, 0, `<path d="M0 -3 l-2 3 M3 0 l-3 1" fill="none" stroke="#ffb000" stroke-width="2.5"/>`),
  shovel: (x, y) => at(x, y, 1, 25, `<path d="M0 -16 V8" stroke="#7a4a22" stroke-width="4" fill="none"/><path d="M-6 8 H6 L4 18 Q0 21 -4 18 Z" fill="#9aa3ad"/>`),
  mine: (x, y) => at(x, y, 1, 0, `<path d="M-9 4 Q-9 -6 0 -6 Q9 -6 9 4 Z" fill="#555b66"/><path d="M0 -6 V-10" stroke-width="3" fill="none"/><circle cx="0" cy="-11" r="2" fill="#e74c3c"/>`),
  bone: (x, y, r) => at(x, y, 1, r, `<path d="M-9 0 H9" stroke-width="6" fill="none"/><path d="M-9 0 H9" stroke="#f4f1e6" stroke-width="3" fill="none"/><g fill="#f4f1e6"><circle cx="-10" cy="-2.5" r="3"/><circle cx="-10" cy="2.5" r="3"/><circle cx="10" cy="-2.5" r="3"/><circle cx="10" cy="2.5" r="3"/></g>`),
  glue: () => at(50, 20, 1, 0, `<path d="M-20 0 Q-14 -6 -4 -2 Q6 -8 16 -2 Q22 2 20 6 Q18 16 14 8 Q10 14 6 6 Q0 18 -4 6 Q-10 12 -14 5 Q-18 10 -20 0 Z" fill="#a8d878"/>`),
  jaws: (x, y) => at(x, y, 1, 0, `<path d="M-10 0 L-6 -7 L-2 0 L2 -7 L6 0 L10 -7" fill="none" stroke="#f4f1e6" stroke-width="2.5"/><path d="M-10 4 L-6 11 L-2 4 L2 11 L6 4 L10 11" fill="none" stroke="#f4f1e6" stroke-width="2.5"/>`),
  slingshot: (x, y) => at(x, y, 1, 0, `<path d="M0 12 V0 L-6 -10 M0 0 L6 -10" stroke="#7a4a22" stroke-width="4" fill="none"/>`),
  trophy: (x, y) => at(x, y, 1, 0, `<path d="M-6 -8 H6 V-2 Q6 4 0 5 Q-6 4 -6 -2 Z" fill="#f2c14e"/><path d="M0 5 V9 M-4 10 H4" stroke-width="2.5" fill="none"/>`),
  bib: () => at(50, 72, 1, 0, `<path d="M-14 -4 Q0 2 14 -4 L10 12 Q0 16 -10 12 Z" fill="#ffffff"/><path d="M-4 4 V10 M0 4 V10 M4 4 V10" stroke="#c9ced8" stroke-width="1.5" fill="none"/>`),
  club: (x, y) => at(x, y, 1, -20, `<path d="M0 14 L-2 -6 Q-4 -16 4 -16 Q10 -14 6 -4 L4 14 Z" fill="#8a5a2e"/>`),
  stones: () => `<g fill="#9aa0a8" opacity=".95" ${S}><path d="M30 46 l8 -2 l2 7 l-8 2 Z"/><path d="M62 70 l9 -1 l1 7 l-9 2 Z"/><path d="M40 78 l6 -1 l1 5 l-6 1 Z"/></g>`,
  water: () => at(50, 92, 1, 0, `<path d="M-38 2 Q-28 -6 -18 2 Q-8 -6 2 2 Q12 -6 22 2 Q32 -6 40 2 V8 H-38 Z" fill="#5dade2" opacity=".85"/>`),
  wings: (c) => `<g ${S} fill="${c || '#8a6a4a'}"><path d="M28 46 Q6 30 2 8 Q16 18 30 26 Z"/><path d="M72 46 Q94 30 98 8 Q84 18 70 26 Z"/></g>`,
  swirl: (x, y) => at(x, y, 1, 0, `<path d="M-12 0 Q-12 -10 0 -10 Q10 -10 10 -2 Q10 6 2 6 Q-4 6 -4 0" fill="none" stroke="#dfe8f0" stroke-width="3"/>`),
  frog: (x, y) => at(x, y, 1, 0, `<ellipse cx="0" cy="2" rx="8" ry="6" fill="#6cc24a"/><circle cx="-4" cy="-4" r="3" fill="#6cc24a"/><circle cx="4" cy="-4" r="3" fill="#6cc24a"/><circle cx="-4" cy="-4" r="1" fill="#1c1d22" stroke="none"/><circle cx="4" cy="-4" r="1" fill="#1c1d22" stroke="none"/>`),
  pipe: (x, y) => at(x, y, 1, -35, `<rect x="-3" y="-16" width="6" height="32" rx="3" fill="#c8a35a"/><g fill="#1c1d22" stroke="none"><circle cx="0" cy="-8" r="1.3"/><circle cx="0" cy="-1" r="1.3"/><circle cx="0" cy="6" r="1.3"/></g>`),
  note: (x, y) => at(x, y, 1, 0, `<path d="M2 6 V-10 l8 -2 v10" fill="none" stroke-width="2.4"/><circle cx="0" cy="6" r="3" fill="#1c1d22" stroke="none"/><circle cx="8" cy="3" r="3" fill="#1c1d22" stroke="none"/>`),
  moon: (x, y) => at(x, y, 1, 0, `<path d="M4 -10 A11 11 0 1 0 4 10 A8 8 0 1 1 4 -10 Z" fill="#f2e3a0"/>`),
  blood: (x, y) => at(x, y, 1, 0, `<path d="M0 -8 C4 -2 5 2 0 5 C-5 2 -4 -2 0 -8 Z" fill="#c8102e"/>`),
  cracks: (c) => `<path d="M30 40 l8 8 l-4 8 l8 6 M66 34 l-6 10 l6 6 M58 70 l-6 6 l4 8" fill="none" stroke="${c || '#ff7a1a'}" stroke-width="3"/>`,
  magnet: (x, y) => at(x, y, 1, 28, `<path d="M-11 9 V-2 A11 11 0 0 1 11 -2 V9 H4.5 V-2 A4.5 4.5 0 0 0 -4.5 -2 V9 Z" fill="#d93a3a"/><path d="M-11 9 h6.5 v-5.5 h-6.5 Z M4.5 9 h6.5 v-5.5 h-6.5 Z" fill="#e6e9ef"/>`),
  glow: (c) => `<circle cx="50" cy="56" r="30" fill="${c || '#ff9b2e'}" opacity=".18" stroke="none"/>`,
  quake: () => at(50, 94, 1, 0, `<path d="M-30 0 l6 -4 l4 4 l6 -5 l5 5 l6 -4 l5 4 l6 -5 l5 5" fill="none" stroke="#8a6a3e" stroke-width="3"/>`),
  hood: (c) => at(50, 22, 1, 0, `<path d="M-26 14 Q-26 -12 0 -14 Q26 -12 26 14 Q14 4 0 4 Q-14 4 -26 14 Z" fill="${c || '#3a3246'}"/>`),
  feather: (x, y) => at(x, y, 1, 30, `<path d="M0 -14 Q8 -4 0 14 Q-8 -4 0 -14 Z" fill="#c98a3c"/><path d="M0 -12 V14" stroke-width="1.5" fill="none"/>`),
  halo: () => at(50, 6, 1, 0, `<ellipse cx="0" cy="0" rx="17" ry="5" fill="none" stroke="#1c1d22" stroke-width="5"/><ellipse cx="0" cy="0" rx="17" ry="5" fill="none" stroke="#ffd84d" stroke-width="3"/>`),
  scope: (x, y) => at(x, y, 1, -30, `<rect x="-10" y="-3.5" width="20" height="7" rx="2" fill="#3a3f4a"/><circle cx="10" cy="0" r="4.5" fill="#9fd3ff"/>`),
  pavise: () => at(20, 64, 1, 0, `<rect x="-11" y="-19" width="22" height="38" rx="4" fill="#8a6a3e"/><path d="M0 -15 V15" stroke="#f2c14e" stroke-width="3" fill="none"/>`),
  glare: () => at(20, 64, 1, 0, `<rect x="-8" y="-16" width="16" height="32" rx="3" fill="#e8f6ff"/><path d="M-4 -10 L2 -14 M-4 -2 L5 -9" stroke="#ffffff" stroke-width="2.5" fill="none"/>`),
  boss: () => at(22, 64, 1, 0, `<circle r="13" fill="#9aa3ad"/><circle r="5" fill="#d5dbe3"/>`),
  spikes: () => at(22, 64, 1, 0, `<g fill="#d5dbe3"><path d="M-3 -12 L0 -21 L3 -12 Z"/><path d="M-3 12 L0 21 L3 12 Z"/><path d="M-12 -3 L-21 0 L-12 3 Z"/><path d="M8 -9 L15 -15 L11 -6 Z"/><path d="M8 9 L15 15 L11 6 Z"/></g>`),
  crook: (x, y) => at(x, y, 1, 0, `<path d="M0 30 V-14 Q0 -24 -8 -22 Q-14 -20 -11 -13" fill="none" stroke-width="6"/><path d="M0 30 V-14 Q0 -24 -8 -22 Q-14 -20 -11 -13" fill="none" stroke="#b07a3e" stroke-width="3.2"/>`),
  leaf: (x, y, r) => at(x, y, 1, r, `<path d="M0 -10 Q9 -2 0 10 Q-9 -2 0 -10 Z" fill="#5fbf4a"/><path d="M0 -8 V9" stroke-width="1.5" fill="none"/>`),
  redcross: (x, y) => at(x, y, 1, 0, `<rect x="-8" y="-8" width="16" height="16" rx="3" fill="#ffffff"/><path d="M0 -5 V5 M-5 0 H5" stroke="#d93a3a" stroke-width="3.5" fill="none"/>`),
  drum: () => at(80, 70, 1, 0, `<ellipse cx="0" cy="-6" rx="11" ry="4" fill="#f4f1e6"/><path d="M-11 -6 V6 Q0 11 11 6 V-6" fill="#c0392b"/><path d="M-11 0 L-5 6 L1 0 L7 6 L11 2" fill="none" stroke="#f2c14e" stroke-width="2"/><path d="M-4 -18 L2 -8 M6 -18 L4 -8" stroke="#7a4a22" stroke-width="3" fill="none"/>`),
  horn: () => at(22, 66, 1, -20, `<path d="M-4 -10 Q8 -6 10 8 L4 10 Q2 0 -6 -4 Z" fill="#f2c14e"/><ellipse cx="7" cy="9" rx="5" ry="2.5" fill="#f2c14e"/>`),
  skull: (x, y, c) => at(x, y, 1, 0, `<path d="M-8 2 Q-9 -10 0 -10 Q9 -10 8 2 L5 4 V8 H-5 V4 Z" fill="${c || '#f4f1e6'}"/><g fill="#1c1d22" stroke="none"><circle cx="-3.5" cy="-2" r="2.4"/><circle cx="3.5" cy="-2" r="2.4"/></g>`),
  chevron: () => at(14, 14, 1, 0, `<path d="M-7 2 L0 -5 L7 2 M-7 8 L0 1 L7 8" fill="none" stroke="#f2c14e" stroke-width="3"/>`),
};
function dress(svg, marks, tier) {
  if (!svg) return svg;
  const b = svg.lastIndexOf('</g>'); if (b < 0) return svg;
  return svg.slice(0, b) + marks + (tier >= 2 ? M.chevron() : '') + (tier >= 3 ? at(14, 26, 1, 0, `<path d="M-7 2 L0 -5 L7 2" fill="none" stroke="#f2c14e" stroke-width="3"/>`) : '') + svg.slice(b);
}

/* =====================================================================
   THE TREES
   form: [id, name, rule, writes, reads, change, marks]   change(def) edits the copy of the parent; marks is an SVG string.
   A form whose id is already a fighter (fold) keeps that fighter, its drawing and its cost, and takes its place in the tree.
   ===================================================================== */
const TREES = FO.TREE_SPEC = {};
const KWB = FO.KW_BASE = {};      // base id -> [rule, writes, reads]
const add = (d, ...tr) => { d.traits = d.traits.concat(tr.map(t => Array.isArray(t) ? { id: t[0], p: t[1] || {} } : { id: t, p: {} })); };
const atk = (d, a) => { d.attack = Object.assign({}, d.attack, a); };
const BR = 'ABCD';
function tree(base, info, ...steps) { KWB[base] = info; const t = TREES[base] = {}; let k = 0; for (let i = 0; i < steps.length;) { if (Array.isArray(steps[i])) t[BR[k++]] = steps[i++]; else { t[BR[k++]] = [steps[i], steps[i + 1]]; i += 2; } } }      // (two steps a branch; an array is a longer branch)
const fold = (id, name, rule, writes, reads, change) => ({ fold: true, id, name, rule, writes, reads, change });
const F = (id, name, rule, writes, reads, change, marks) => ({ id, name, rule, writes, reads, change, marks: marks || '' });

// ---------------- people ----------------
tree('peasant', ['Cheap and cheerful; best in a crowd.', '', 'crowded'],
  F('peasant_torch', 'Torchbearer', 'My blows set the enemy alight.', 'fire', '',
    d => { atk(d, { inflict: ['burn', 2.5], el: 'fire' }); d.weapon = '🔥'; if (d.art) d.art.weapon = null; }, M.torch(84, 50)),
  F('peasant_arson', 'Arsonist', 'Fire can\'t hurt me, and the ground I cross burns.', 'fire', 'fire oil',
    d => { d.immune = d.immune.concat(['burn']); add(d, ['kw-trail', { kind: 'fire', every: 0.35, life: 3 }]); }, M.flame(30, 88, 0.8) + M.flame(70, 90, 0.7)),
  F('peasant_mudlark', 'Mudlark', 'I\'m fast in mud, and whoever I hit in mud is stuck.', 'held', 'mud',
    d => { add(d, 'kw-mudfoot', ['kw-inflict', { status: 'rooted', time: 1.5, reads: ['mud'] }]); }, M.mudfeet() + M.mudsplat(32, 56, 0.7)),
  F('peasant_bogman', 'Bog-man', 'The ground I walk on turns to mud.', 'mud', '',
    d => { add(d, ['kw-ground', { tile: 'mud', every: 0.3 }]); }, M.mudsplat(30, 40, 1) + M.mudsplat(68, 70, 0.9) + M.mudsplat(46, 22, 0.8)),
  fold('builder', 'Builder', 'When the battle starts I hammer up a barricade in front of me.', 'wall', ''),
  F('builder_engineer', 'Engineer', 'Beside my barricade I plant thorns: whoever pushes through bleeds.', 'wall bleed', '',
    d => { d.traits = d.traits.map(t => t.id === 'builds' ? { id: 'builds', p: Object.assign({}, t.p, { thorns: true }) } : t); }, M.shovel(82, 50) + `<g ${S}><path d="M12 84 l4 -8 l4 8 M20 86 l4 -9 l4 9" fill="#557d36"/></g>`));

tree('pikeman', ['A long spear, set against anything big.', '', 'big charging'],
  F('pike_halberd', 'Halberdier', 'A charging enemy that reaches me goes down.', 'down', 'charging',
    d => { add(d, 'kw-halberd'); d.weapon = '🪓'; }, M.shield(20, 64, 0.7, '#9aa3ad')),
  F('pike_impaler', 'Impaler', 'My blow on a downed or bleeding enemy pins it, for double.', 'held bleed', 'down bleed',
    d => { add(d, ['kw-vs', { reads: ['down', 'bleed'], mult: 2, how: 'blow', tag: 'pinned!' }], ['kw-inflict', { status: 'pinned', time: 2.5, reads: ['down', 'bleed'], how: 'blow' }]); }, M.blood(78, 40) + M.blood(84, 52)),
  fold('hoplite', 'Hoplite', 'Stronger for each hoplite at my shoulder.', 'shield', 'crowded'),
  F('hoplite_phalanx', 'Phalanx', 'Shots and blasts at friends beside me do half.', 'shield', 'shot blast',
    d => { add(d, ['kw-aura', { status: 'shielded', R: 46, who: 'friends', every: 0.4 }]); }, M.shield(22, 60, 1, '#c98a3c')),
  fold('netter', 'Net fighter', 'Every few seconds my net holds a man-sized enemy where it stands.', 'held', ''),
  F('netter_retiarius', 'Retiarius', 'My trident does double, through armour, to anyone held.', '', 'held',
    d => { add(d, ['kw-vs', { reads: ['held'], mult: 2, how: 'blow', ap: true }]); }, `<g ${S}><path d="M10 40 l12 8 M10 48 l12 -8 M16 36 v16" stroke="#9aa3ad" fill="none"/></g>` + M.crown(50, 10, 0.9, '#c98a3c')));

tree('knight', ['Heavily armoured; small hits barely scratch him.', 'metal', ''],
  fold('lancer', 'Lancer', 'After a clear run-up my first blow is triple and knocks down.', 'down charging', '',
    d => { add(d, 'kw-lancedown'); }),
  F('lancer_picador', 'Picador', 'My blows on a downed enemy do double.', '', 'down',
    d => { add(d, ['kw-vs', { reads: ['down'], mult: 2, how: 'blow', tag: '¡olé!' }]); }, M.cape('#c0392b')),
  F('knight_paladin', 'Paladin', 'Shots and blasts at friends beside me do half.', 'shield', 'shot blast',
    d => { add(d, ['kw-aura', { status: 'shielded', R: 56, who: 'friends', every: 0.4, ring: 'rgba(200,210,255,.6)' }]); }, M.shield(22, 62, 1, '#e6e9ef')),
  F('knight_templar', 'Templar', 'Burning, poison and hexes can\'t touch me or friends beside me.', 'shield', 'fire poison hexed',
    d => { add(d, ['kw-aura', { status: 'warded', R: 56, who: 'friends', every: 0.4 }]); }, M.shield(22, 62, 1.1, '#ffffff', 'cross')));

tree('viking', ['Attacks faster the more hurt he is.', '', 'last-stand'],
  F('viking_berserker', 'Berserker', 'Every kill rouses me, longer when I\'m nearly dead; roused, nothing knocks me down.', 'rallied', 'kill rallied last-stand',
    d => { add(d, ['kw-rouse', { time: 5, last: true }], 'kw-unstoppable'); }, M.blood(30, 50) + M.blood(66, 40)),
  F('viking_jarl', 'Jarl', 'Every kill I make rouses every friend near me.', 'rallied', 'kill',
    d => { d.traits = d.traits.filter(t => t.id !== 'kw-rouse'); add(d, ['kw-rouse', { R: 150, time: 5 }]); d.hp = Math.round(d.hp * 1.15); }, M.crown(50, 10, 1.2)),
  fold('axeman', 'Axeman', 'Every slow swing of my axe hits everyone close to my target.', '', 'crowded'),
  F('viking_seawolf', 'Sea-wolf', 'I\'m fast in water and on ice, and hit double from them.', '', 'water cold',
    d => { add(d, ['kw-mudfoot', { water: true }], ['kw-home', { on: ['water', 'cold'], mult: 2, take: 0.7 }]); }, M.water()));

tree('archer', ['Shoots from a distance, at whatever is lit up first.', 'shot', 'exposed'],
  fold('firearcher', 'Fire Archer', 'My arrows set what they hit alight.', 'fire', ''),
  F('firearcher_flare', 'Flare', 'A burning enemy I hit is lit up: every shooter goes for it.', 'exposed', 'fire',
    d => { add(d, ['kw-inflict', { status: 'exposed', time: 5, reads: ['fire'], how: 'shot' }]); }, M.flame(18, 20, 1.1) + M.flame(30, 12, 0.7)),
  F('archer_hook', 'Hook-shot', 'Every few seconds I hook an enemy shooter to my feet and light it up, a lit-up one first.', 'airborne down exposed', 'backline exposed',
    d => { add(d, ['kw-hook', { cd: 5 }]); }, M.hook(84, 30)),
  F('archer_skeet', 'Skeet', 'My shots on anything in the air do double and bring it down.', 'down', 'airborne flying',
    d => { add(d, ['kw-vs', { reads: ['airborne'], mult: 2, how: 'shot' }], ['kw-inflict', { status: 'stun', time: 1, reads: ['flying'], how: 'shot', cd: 3 }]); }, M.reticle(84, 22)),
  fold('crossbow', 'Crossbowman', 'A slow, flat bolt that goes through armour and two fighters.', 'shot', 'metal'),
  F('crossbow_arbalest', 'Arbalest', 'My bolt pins whoever it hits where it stands, bleeding.', 'held bleed', '',
    d => { add(d, ['kw-inflict', { status: 'pinned', time: 2, how: 'shot' }]); }, M.blood(80, 30) + `<g ${S}><path d="M8 44 H30 M24 38 L30 44 L24 50" fill="none" stroke-width="3"/></g>`),
  fold('longbow', 'Longbowman', 'Once I have stood still for two seconds I shoot half as far again. Nothing up close.', 'shot', 'backline',
    d => { d.hidden = false; }),
  F('archer_marksman', 'Marksman', 'One huge shot from across the field at whoever is worth the most: the bigger, the harder.', 'shot', 'big backline',
    d => { const sn = FO.units.sniper; d.attack = Object.assign({}, sn.attack); d.traits = d.traits.filter(t => t.id !== 'longbow').concat([{ id: 'bigGame', p: { pct: 0.08, max: 400 } }]); d.hp = sn.hp; d.speed = sn.speed; d.weapon = sn.weapon; if (d.art) d.art.weapon = null; }, M.scope(80, 30)));

tree('wizard', ['Lightning that jumps from enemy to enemy.', 'shock', 'wet metal'],
  fold('waterwizard', 'Water Wizard', 'A jet of water: soaks, pushes back, puts out fires.', 'wet water', 'fire'),
  F('waterwizard_thunder', 'Thunderhead', 'Every few seconds lightning runs through every wet enemy.', 'shock', 'wet',
    d => { add(d, ['kw-thunder', { cd: 3, dmg: 14 }]); }, M.cloud(76, 14, 1) + M.bolt(80, 34, 0.8)),
  fold('frostwizard', 'Frost Wizard', 'Frost that chills a crowd and freezes the wet solid.', 'cold down', 'wet'),
  F('frostwizard_glacier', 'Glacier', 'Frozen or stone enemies I hit shatter: triple.', 'cold', 'down cold stone',
    d => { add(d, ['kw-vs', { reads: ['cold', 'stone'], mult: 3, how: 'any', tag: 'shatter' }]); }, M.crystal(20, 30, 1.1) + M.crystal(82, 70, 0.9) + M.crystal(30, 84, 0.7)),
  fold('firewizard', 'Fire Wizard', 'Fireballs: they burn whoever they hit, and what they stand in.', 'fire', ''),
  F('firewizard_wildfire', 'Wildfire', 'A burning enemy I hit bursts, setting everyone beside it alight.', 'fire', 'fire crowded',
    d => { add(d, 'kw-wildfire'); }, M.flame(20, 24, 1.1) + M.flame(82, 70, 0.9) + M.flame(26, 82, 0.8)),
  fold('airwizard', 'Air Wizard', 'Arrows blow aside near me, and my gust throws whoever it hits.', 'airborne air', 'shot light'),
  F('airwizard_cyclone', 'Cyclone', 'Whoever my gust hits is flung onto its friends, knocking them down.', 'airborne fall down', 'light crowded',
    d => { add(d, ['kw-cyclone', { cd: 3 }]); }, M.swirl(18, 30) + M.swirl(84, 62) + M.swirl(24, 80)));

tree('ninja', ['Fast and hard to hit.', '', ''],
  F('ninja_smoke', 'Smoke-bomb', 'Hurt, I vanish in smoke; in any cloud, blades and arrows miss me.', 'hidden air', 'hidden air',
    d => { add(d, ['kw-smoke', { cd: 7, R: 38, time: 4 }], 'kw-smokedodge'); }, M.puffs()),
  fold('assassin', 'Assassin', 'Unseen until I strike; the first strike does four times.', '', 'hidden'),
  F('ninja_poison', 'Poisoner', 'My blades poison.', 'poison', '',
    d => { atk(d, { inflict: ['poison', 3], el: 'poison' }); }, M.vial(20, 66)),
  F('ninja_plague', 'Plague-knife', 'My blow on a poisoned enemy poisons everyone beside it.', 'poison', 'poison crowded',
    d => { add(d, 'kw-plague'); }, M.vial(20, 66) + M.bubbles(80, 30)));

tree('catapult', ['A boulder every few seconds, a long way, a wide blast that breaks walls.', 'blast', 'wall'],
  F('catapult_trebuchet', 'Trebuchet', 'My boulder knocks down everyone in its blast, shields or not.', 'down blast', 'shield',
    d => { atk(d, { inflict: ['stun', 1.2], splash: Math.round(d.attack.splash * 1.1) }); add(d, ['kw-vs', { reads: ['shield'], mult: 2, how: 'any' }]); }, M.stones()),
  F('catapult_shaker', 'Earth-shaker', 'Where my boulder lands the ground turns to mud.', 'mud', '',
    d => { add(d, ['kw-splat', { tile: 'mud', R: 40, n: 5 }]); }, M.mudsplat(30, 70, 1.2) + M.mudsplat(72, 80, 1)),
  F('catapult_flinger', 'Man-flinger', 'Every few seconds I fling the friend beside me at their shooters.', 'airborne fall', 'backline light',
    d => { add(d, ['kw-fling', { cd: 4.5 }]); atk(d, { all: false }); }, M.slingshot(80, 26)),
  F('catapult_circus', 'Circus cannon', 'I fling two at a time, and they land on their feet, roused.', 'airborne fall rallied', 'backline',
    d => { d.traits = d.traits.filter(t => t.id !== 'kw-fling'); add(d, ['kw-fling', { cd: 4.5, n: 2, soft: true }]); }, M.slingshot(80, 26) + `<g ${S}><path d="M14 28 L22 18 L30 28 Z" fill="#e74c3c"/><path d="M14 28 H30" stroke="#f2c14e" stroke-width="3"/></g>`));

tree('alchemist', ['Throws flasks of oil: slippery, and it burns with a spark.', 'oil', 'fire'],
  F('alch_firebrand', 'Firebrand', 'My flasks are already lit.', 'fire oil', '',
    d => { atk(d, { inflict: ['burn', 3], el: 'fire', dmg: d.attack.dmg + 6 }); add(d, ['kw-splat', { heat: 20 }]); }, M.flame(76, 30, 1)),
  F('alch_napalm', 'Napalm', 'My fire catches even on the wet.', 'fire', 'wet',
    d => { add(d, 'kw-napalm'); }, M.flame(76, 30, 1) + M.flame(24, 40, 0.8)),
  F('alch_acid', 'Acid-thrower', 'My flasks are acid: poison, and armour, stone and shields melt.', 'poison', 'metal stone shield',
    d => { atk(d, { inflict: ['poison', 4], el: 'poison', dmg: d.attack.dmg + 8, flask: '#6aa82e' }); add(d, ['kw-vs', { reads: ['metal', 'stone', 'shield'], mult: 1.5, how: 'any', ap: true }]); }, M.vial(78, 34, '#8fd14f')),
  F('alch_gas', 'Gas-cloud', 'My flasks burst into gas: poison to breathe, a blast at any spark.', 'poison air', 'fire shock',
    d => { add(d, ['kw-splat', { gas: 34 }]); }, M.vial(78, 34, '#8fd14f') + M.bubbles(20, 36)));

tree('bomber', ['Runs at the enemy with a bomb.', 'blast fire', ''],
  F('bomber_potato', 'Hot potato', 'My blow hands the enemy a lit bomb.', 'blast down', '',
    d => { atk(d, { type: 'melee', dmg: 8, cd: 0.9 }); add(d, ['kw-potato', { fuse: 2.5, relight: 4 }]); d.ai = 'fighter'; }, M.bomb(80, 66, 0.8)),
  F('bomber_chain', 'Chain-fuse', 'My bombs set off every bomb, oil and gas near them.', 'blast fire', 'blast oil air',
    d => { d.traits = d.traits.filter(t => t.id !== 'kw-potato'); add(d, ['kw-potato', { fuse: 2.5, relight: 3, chain: true }]); }, M.bomb(80, 66, 0.8) + M.bomb(22, 30, 0.6)),
  fold('sapper', 'Sapper', 'I blow a hole in the nearest wall in the way, stone included.', 'blast', 'wall'),
  F('bomber_tunnel', 'Tunneller', 'Walls or none, I dig under the field, faster through mud, and come up beneath them, bomb first.', 'hidden blast down', 'mud',
    d => { d.ai = 'fighter'; d.traits = d.traits.filter(t => t.id !== 'charge-layer' && t.id !== 'volatile'); add(d, ['kw-tunnel', { R: 72, dmg: 130 }]); }, M.shovel(80, 50) + M.mudfeet()),
  fold('grenadier', 'Grenadier', 'I lob a bomb every few seconds; the blast hurts friends too.', 'blast', ''),
  F('grenadier_shrapnel', 'Shrapnel', 'My bombs are packed with nails: the living they catch bleed.', 'blast bleed', '',
    d => { add(d, ['kw-splat', { bleed: true }]); }, M.bomb(80, 30, 0.7) + `<g stroke-width="2" stroke="#9aa3ad"><path d="M14 50 l6 2 M16 60 l6 -1 M12 70 l6 1"/></g>`));

// ---------------- myths ----------------
tree('skeleton', ['Weak, but cheap, and already dead.', 'undead', ''],
  F('skel_pile', 'Bone-pile', 'Fallen, I stand again in 4 s, unless burnt or shattered.', 'undead', 'fire cold',
    d => { add(d, ['kw-bonepile', { time: 4 }]); }, M.bone(30, 86, 10) + M.bone(70, 88, -15)),
  F('skel_wall', 'Bone-wall', 'Skeletons that fall beside me stand again at once.', 'undead', 'kill',
    d => { add(d, ['kw-bonewall', { R: 70, cd: 1.2 }]); d.hp = Math.round(d.hp * 1.4); }, M.bone(30, 86, 10) + M.shield(20, 60, 0.8, '#e8e2d4')),
  F('skel_thrower', 'Bone-thrower', 'I throw bones; shooters I hit lose their aim.', 'shot hexed', 'backline',
    d => { d.attack = { type: 'shoot', dmg: 6, cd: 1.2, range: 140, look: 'glyph', glyph: '🦴', speed: 320 }; add(d, ['kw-inflict', { status: 'blurry', time: 2.5, reads: ['backline'] }]); d.weapon = null; if (d.art) d.art.weapon = null; }, M.bone(82, 30, 40)),
  F('skel_marrow', 'Marrow', 'My bones poison the living, and every hit heals the undead near me.', 'poison', 'undead',
    d => { atk(d, { inflict: ['poison', 3] }); add(d, 'kw-marrow'); }, M.bone(82, 30, 40) + M.bubbles(22, 40)));

tree('goblin', ['Fast cowards: harder for each goblin near, gone when it turns bad, unless roused.', 'small', 'crowded afraid rallied'],
  F('gob_glue', 'Glue-pot', 'I leave glue as I run, and whoever hits me is stuck to me.', 'held', '',
    d => { add(d, ['kw-trail', { kind: 'glue', every: 0.3, life: 5 }], 'kw-glue'); }, M.glue()),
  F('gob_flytrap', 'Flytrap', 'My blows on a stuck enemy ignore armour and do double.', '', 'held',
    d => { add(d, ['kw-vs', { reads: ['held'], mult: 2, how: 'blow', ap: true }]); }, M.glue() + M.jaws(80, 64)),
  F('gob_underdog', 'Underdog', 'I hit double against anything bigger than me.', '', 'bigger-than',
    d => { add(d, ['kw-vs', { cmp: 'bigger-than', mult: 2, how: 'blow' }]); }, M.slingshot(82, 52)),
  F('gob_giantkiller', 'Giant-killer', 'When something big falls to me, every goblin is roused.', 'rallied', 'big kill',
    d => { add(d, ['kw-rouse', { R: 9999, reads: ['big'], time: 6, kin: 'goblin' }]); }, M.slingshot(82, 52) + M.trophy(22, 28)));

tree('ogre', ['A slow giant that hits whole crowds, and throws small friends.', 'big heavy airborne', ''],
  F('ogre_glutton', 'Glutton', 'Every kill feeds me: bigger and harder.', 'big', 'kill',
    d => { add(d, ['kw-feed', { grow: 0.05, hp: 0.06, dmg: 0.08, max: 8 }]); }, M.bib()),
  F('ogre_bully', 'Bully', 'I hit half again as hard on anything smaller, and knock it flat.', 'down', 'smaller-than',
    d => { add(d, ['kw-vs', { cmp: 'smaller-than', mult: 1.5, how: 'blow' }], ['kw-inflict', { status: 'stun', time: 0.6, cmp: 'smaller-than', how: 'blow' }]); }, M.bib() + M.club(18, 70)),
  F('ogre_hurler', 'Hurler', 'Every few seconds I throw the enemy before me at its friends.', 'airborne fall', '',
    d => { d.traits = d.traits.filter(t => t.id !== 'hurl'); add(d, ['kw-hurlfoe', { cd: 4, maxR: 16, dmg: 40, fall: 40 }]); }, M.feather(80, 20)),
  F('ogre_juggler', 'Juggler', 'I throw friends too, and they land on their feet, roused.', 'airborne fall rallied', 'backline',
    d => { add(d, ['hurl', { cd: 4, soft: true }]); }, M.feather(80, 20) + M.crown(50, 8, 1, '#e74c3c')));

tree('troll', ['Heals fast, all the time, until fire sears it.', 'big', 'fire'],
  F('troll_stone', 'Stone-troll', 'Stone skin: shots, blasts and falls do little, but frozen I shatter.', 'stone', 'cold shot blast fall',
    d => { d.stone = true; add(d, ['kw-skin', { mul: { shot: 0.4, blast: 0.5, fall: 0.4, frozen: 3 } }]); }, M.stones()),
  F('troll_bridge', 'Bridge-troll', 'In water I\'m twice the troll, and I throw whoever crosses.', 'airborne fall', 'water',
    d => { add(d, ['kw-home', { on: ['water'], mult: 2, take: 0.5 }], ['kw-hurlfoe', { cd: 5, maxR: 16, dmg: 30, fall: 30 }]); }, M.stones() + M.water()),
  F('troll_rain', 'Rain-troll', STRONG ? 'A cloud follows me: everyone near is soaked, the ground turns to mud, and its lightning finds the soaked.' : 'A cloud follows me: everyone near is soaked, and the ground turns to mud.', STRONG ? 'wet mud shock' : 'wet mud', 'fire',
    d => { add(d, ['kw-rain', STRONG ? { R: 54, bolt: 40 } : { R: 54 }]); }, M.cloud(70, 10, 1.1)),
  F('troll_bog', 'Bog-troll', 'In mud I heal double, and whoever is in my mud is stuck.', 'held', 'mud',
    d => { add(d, 'kw-bog'); }, M.cloud(70, 10, 1.1) + M.mudfeet()));

tree('golem', ['Clay: wet it goes soft; frozen and struck it shatters.', 'stone heavy', 'wet cold'],
  F('golem_quake', 'Quake', 'My blow, or anything heavy landing near me, knocks everyone near down.', 'down', 'fall heavy',
    d => { add(d, ['kw-quake', { R: 64, cd: 4 }]); }, M.quake()),
  F('golem_magnet', 'Magnet-golem', 'Every few seconds I yank the nearest enemy in metal to me.', 'down', 'metal',
    d => { add(d, ['kw-magnet', { cd: 3, R: 240 }]); }, M.quake() + M.magnet(84, 18)),
  F('golem_kiln', 'Kiln', 'Fired hard: fire and lightning heal me, and water can\'t soften me.', 'fire', 'fire shock',
    d => { d.immune = d.immune.concat(['wet', 'burn']); add(d, ['kw-skin', { mul: {}, heal: ['fire', 'shock'] }]); }, M.glow() + M.cracks('#ff9b2e')),
  F('golem_lava', 'Lava-golem', 'I\'m lava: the ground I cross burns, unless I\'m wet.', 'fire', 'water',
    d => { d.element = 'fire'; add(d, ['kw-trail', { kind: 'fire', every: 0.3, life: 4, dry: true }]); }, M.glow('#ff5a1a') + M.cracks('#ff5a1a')));

tree('harpy', ['Flies in, lifts a man-sized enemy, drops him on his friends.', 'flying airborne fall', 'big heavy'],
  F('harpy_snatcher', 'Snatcher', 'I lift bigger things, and drop them from higher.', 'airborne fall down', 'big',
    d => { d.traits = d.traits.map(t => t.id === 'snatch' ? { id: 'snatch', p: Object.assign({}, t.p, { maxR: 20, fall: 70, hit: 35 }) } : t); }, M.feather(20, 40) + M.feather(80, 40)),
  F('harpy_roc', 'Roc', 'What I drop knocks down everyone it lands on.', 'down fall', 'crowded',
    d => { d.traits = d.traits.map(t => t.id === 'snatch' ? { id: 'snatch', p: Object.assign({}, t.p, { quake: 1.2 }) } : t); d.hp = Math.round(d.hp * 1.3); }, M.wings('#6a4a2a')),
  F('harpy_gale', 'Gale', 'My wings blow enemy shots, clouds and anything light away.', 'air', 'shot light airborne air',
    d => { add(d, ['kw-gale', { R: 64, cd: 3 }]); }, M.swirl(18, 30) + M.swirl(84, 64)),
  F('harpy_storm', 'Storm-harpy', 'Rain and lightning follow me: enemies under me are soaked, then struck.', 'shock wet', 'wet',
    d => { add(d, ['kw-storm', { R: 56, cd: 1, dmg: 12, rain: true }]); }, M.swirl(18, 30) + M.bolt(82, 26, 1)));

tree('witch', ['Every few seconds the most valuable enemy in range is a frog.', 'hexed', ''],
  F('witch_frog', 'Frog-witch', 'Twice as many frogs.', 'hexed small', '',
    d => { d.traits = d.traits.map(t => t.id === 'hex' ? { id: 'hex', p: Object.assign({}, t.p, { cd: 4, rework: Object.assign({}, t.p.rework, { cd: 3.5 }) }) } : t); }, M.frog(80, 26)),
  F('witch_plague', 'Plague-witch', 'When my frog wears off, the hex jumps to the enemy beside it.', 'hexed', 'hexed crowded',
    d => { add(d, 'kw-plaguehex'); }, M.frog(80, 26) + M.bubbles(22, 34, '#8fe36b')),
  F('witch_piper', 'Piper', 'Small enemies near me dance behind me instead of fighting.', 'held', 'small smaller-than',
    d => { add(d, ['kw-piper', { R: 150, max: 6 }]); }, M.pipe(80, 64)),
  F('witch_choir', 'Choir', 'Enemies dancing to my tune take double from everyone.', '', 'held',
    d => { d.traits = d.traits.filter(t => t.id !== 'kw-piper'); add(d, ['kw-piper', { R: 150, max: 6, choir: true }]); }, M.pipe(80, 64) + M.note(20, 30) + M.note(36, 14)));

tree('necromancer', ['Raises the dead nearby as skeletons.', 'undead', 'kill'],
  F('necro_lord', 'Grave-lord', 'Every death in a wide ring round me, either side, raises a skeleton for me.', 'undead', 'kill',
    d => { d.traits = d.traits.map(t => t.id === 'raiseDead' ? { id: 'raiseDead', p: Object.assign({}, t.p, { radius: 420, cd: 0.4 }) } : t); }, M.crown(50, 10, 1, '#8a5cf6')),
  F('necro_lich', 'Lich', 'My skeletons are bone-piles, and shots pass through me.', 'undead', 'kill shot',
    d => { d.undead = true; d.immune = d.immune.concat(['poison']); d.traits = d.traits.map(t => t.id === 'raiseDead' ? { id: 'raiseDead', p: Object.assign({}, t.p, { into: 'skel_pile' }) } : t); add(d, ['kw-skin', { mul: { shot: 0.3 } }]); }, M.crown(50, 10, 1, '#8a5cf6') + M.bone(80, 70, 30)),
  F('necro_souls', 'Soul-eater', 'Every death near me heals me and my undead.', '', 'kill undead',
    d => { add(d, ['kw-souls', { R: 170, heal: 14 }]); }, M.bubbles(80, 34, '#b9a2ff') + M.bubbles(20, 46, '#b9a2ff')),
  F('necro_banshee', 'Banshee-caller', 'Every few seconds my scream sends the living near me running.', 'afraid', '',
    d => { add(d, ['kw-scream', { cd: 8, R: 115, time: 2.6 }]); }, M.bubbles(80, 34, '#b9a2ff') + M.bubbles(20, 46, '#b9a2ff') + M.hood('#5a3a8a')));

tree('snowman', ['Snowballs that slow, and freeze the wet solid.', 'cold', 'wet'],
  F('snow_blizzard', 'Blizzard', 'Snow falls round me: everyone near is chilled, the ground is snow.', 'cold', '',
    d => { add(d, ['kw-blizzard', { R: 72 }]); }, M.snow(20, 20, 1) + M.snow(82, 30, 0.8) + M.snow(30, 6, 0.6)),
  F('snow_avalanche', 'Avalanche', 'My snowballs grow as they fly: far shots bowl small enemies over.', 'down', 'smaller-than',
    d => { add(d, 'kw-avalanche'); atk(d, { rad: 6 }); d.growShot = 1.2; }, M.snow(20, 20, 1) + M.snowcap()),
  F('snow_slush', 'Slush-man', 'My snowballs leave them soaked, so the next one freezes them solid.', 'wet mud down', 'wet',
    d => { atk(d, { color: '#9ac6e0' }); add(d, 'kw-slush', ['kw-inflict', { status: 'wet', time: 4, how: 'shot' }]); }, M.drops(78, 26, 1) + M.mudsplat(30, 84, 0.9)),
  F('snow_icebound', 'Icebound', 'Wet ground near me freezes, and the wet on it slip and fall.', 'cold down', 'wet water mud',
    d => { add(d, ['kw-icebound', { R: 72 }]); }, M.drops(78, 26, 1) + M.crystal(22, 30, 1)));

tree('shielder', [FO.flags.buckle ? 'Catches incoming shots. A charge can drive him into the ranks behind him.' : 'Catches arrows meant for whoever is behind him, and can’t be shoved aside.', 'shield', 'shot'],
  F('shield_pavise', 'Pavise', 'A shield like a door: it catches shots from further out, and blasts do me less.', 'shield', 'shot blast',
    d => { d.shotCatch = (d.shotCatch || 16) + 12; add(d, ['kw-skin', { mul: { blast: 0.45 } }]); }, M.pavise()),
  F('shield_mirror', 'Mirror shield', 'Every shot my shield catches goes straight back at whoever shot it.', 'shield', 'shot',
    d => { add(d, ['kw-mirror', { back: 1 }]); }, M.pavise() + M.glare()),
  F('shield_basher', 'Shield-basher', 'My shield blow knocks down anything no bigger than me.', 'down', '',
    d => { atk(d, { dmg: d.attack.dmg + 6 }); add(d, ['kw-bash', { time: 0.8, cd: 1.5 }]); }, M.boss()),
  F('shield_spiked', 'Spiked shield', 'Whoever hits me up close takes part of it back, and goes down unless it is bigger than me.', 'down', '',
    d => { add(d, ['kw-spikes', { back: 0.6 }]); }, M.boss() + M.spikes()));

tree('medic', ['Heals friends, and doesn’t fight.', '', ''],
  [fold('priest', 'Priest', 'Friends I heal are warded: no burning, poison or hexes for a while. Near me the dead burn and nothing gets back up.', 'warded', 'undead',
    d => { const m = FO.units.medic; d.ai = 'support'; delete d.role; delete d.peaceful; d.attack = Object.assign({}, m.attack); d.hp = m.hp; d.speed = m.speed; d.cost = 80; d.desc = 'heals friends, and his healing wards them; near him the dead burn and nothing gets back up'; d.traits.push({ id: 'kw-mend', p: { status: 'warded', time: 4 } }); }),
  F('medic_prophet', 'Prophet', 'Besides the one I tend, I heal everyone near me a little, all the time.', 'warded', '',
    d => { add(d, ['kw-halo', { R: 110, heal: 9, every: 1 }]); d.quips = ['Be well', 'Peace', 'Listen']; }, M.glow('#ffd84d') + M.crook(86, 56)),
  F('medic_messiah', 'Messiah', FO.flags.steps2 ? 'Every few seconds, a friend who falls near me gets back up.' : 'Once a battle, the first friend to fall near me gets back up.', 'warded', 'kill',
    d => { add(d, ['kw-miracle', FO.flags.steps2 ? { R: 150, hp: 0.6, cd: 3 } : { R: 140, hp: 0.6 }]); d.hp = Math.round(d.hp * 1.25); d.quips = ['Rise', 'Peace', 'Not yet']; }, M.glow('#ffd84d') + M.crook(86, 56) + M.halo())],
  F('medic_herbal', 'Herbalist', 'Friends I heal are roused for a moment: faster, and fear can’t touch them.', 'rallied', '',
    d => { add(d, ['kw-mend', { status: 'roused', time: 3 }]); }, M.leaf(80, 30, 20) + M.leaf(88, 46, 60)),
  F('medic_surgeon', 'Surgeon', 'I heal half as much again, twice as often, and a friend I heal stops burning, bleeding and being poisoned.', 'rallied', '',
    d => { atk(d, { cd: d.attack.cd / 2, dmg: Math.round(d.attack.dmg * 0.75) }); d.traits = d.traits.filter(t => t.id !== 'kw-mend'); add(d, ['kw-mend', { status: 'roused', time: 3, clear: ['burn', 'bleed', 'poison'] }]); }, M.leaf(80, 30, 20) + M.redcross(22, 64)));

// The standard bearer (FO.flags.bearertree; ?bearertree=off leaves it without a tree): the colours for friends, or a black flag for the enemy
// (the flag's gold, and its shading from js/content/art.js's polish, become c and sh; the Dread banner starts from the black flag)
const flagColour = (d, c, sh) => { if (d.art && d.art.weapon) d.art = Object.assign({}, d.art, { weapon: d.art.weapon.replace(/#(f2c14e|2a2c36)/gi, c).replace(/#(d3a84c|1f2028)/gi, sh) }); };
if (FO.flags.bearertree !== false && FO.units.bearer) {      // (with the tree, the standard itself is worth carrying: a bigger reach, a stronger lift, a tougher bearer)
  const b = FO.units.bearer, say = 'carries the standard, not a weapon. Friends near it never panic, strike a fifth faster and a third harder';
  b.traits = b.traits.map(t => t.id === 'aura' ? { id: 'aura', p: { radius: 160, status: 'standard' } } : t.id === 'standard' ? { id: 'standard', p: { radius: 160, noPanic: true } } : t);
  b.hp = 160; b.cost = 22; b.desc = b.descRework = b.desc0 = say;
  b.traits.find(t => t.id === 'standard').p.say = 'Friends within 160 never panic, strike a fifth faster and a third harder';
  const d0 = FO.traits.standard.desc; FO.traits.standard.desc = p => p.say || d0(p);
}
if (FO.flags.bearertree !== false) tree('bearer', ['Carries the standard: friends near it never panic, strike faster and hit harder.', 'rallied', ''],
  F('bearer_drummer', 'War drum', 'Every 4 seconds my drum booms: friends near me charge at double speed, and their next blow lands three times as hard.', 'rallied', '',
    d => { add(d, ['kw-drum', { R: 180, every: 4, time: 2 }]); d.quips = ['BOOM!', 'Charge!', 'Keep the beat!']; }, M.drum()),
  F('bearer_oath', 'Oathkeeper', 'A friend near me who should fall fights on: for 4 seconds nothing can kill them, and they hit half as hard again. Once each.', 'rallied last-stand', '',
    d => { add(d, ['kw-oath', { R: 160, time: 4 }]); d.quips = ['Swear it!', 'To the last!', 'Never let it fall!']; }, M.drum() + M.horn()),
  F('bearer_black', 'Black flag', 'When an enemy falls near my flag, those around it freeze in terror for a moment, and every terrified one who falls spreads it.', 'afraid down', 'kill afraid',
    d => { add(d, ['kw-blackflag', { R: 160, r2: 100, time: 1.2 }]); flagColour(d, '#2a2c36', '#1f2028'); d.quips = ['No mercy!', 'Run!', 'Look at the flag!']; }, M.skull(80, 70)),
  F('bearer_skulls', 'Skull pike', 'Every enemy who falls near my flag hangs a skull on it: each makes its reach bigger and every blow under it a tenth harder.', 'afraid', 'kill afraid',
    d => { add(d, ['kw-skulls', { R: 160, max: 10 }]); flagColour(d, '#8a1c1c', '#6e1414'); d.quips = ['Another for the pike!', 'Tremble!', 'Who\u2019s next?']; }, M.skull(80, 70, '#e8d6a0') + M.skull(84, 50, '#e8d6a0')));

tree('werewolf', ['A villager until hurt or twelve seconds pass; then fast and hungry.', 'afraid', 'kill'],
  F('wolf_howler', 'Howler', 'When I change, every living enemy near me is afraid.', 'afraid', '',
    null, M.moon(80, 16)),
  F('wolf_alpha', 'Alpha', 'Frightened enemies take double from me.', '', 'afraid',
    null, M.moon(80, 16) + M.crown(50, 8, 1)),
  F('wolf_scent', 'Blood-scent', 'My bites make them bleed, and the bleeding take double.', 'bleed', 'bleed',
    null, M.blood(78, 30) + M.blood(86, 44)),
  F('wolf_maneater', 'Man-eater', 'Every kill feeds me: bigger, tougher, harder.', 'big', 'kill',
    null, M.blood(78, 30) + M.bib()));
// What each werewolf form adds, to the changed beast (the villager is only a villager)
const WOLF = {
  wolf_howler: d => add(d, ['kw-scream', { cd: 99, first: 0.1, R: 130, time: 3, cry: 'AWOOO' }]),
  wolf_alpha: d => add(d, ['kw-vs', { reads: ['afraid'], mult: 2, how: 'blow' }]),
  wolf_scent: d => add(d, ['kw-inflict', { status: 'bleed', time: 3, how: 'blow' }], ['kw-vs', { reads: ['bleed'], mult: 2, how: 'blow' }]),
  wolf_maneater: d => add(d, ['kw-feed', { grow: 0.07, hp: 0.12, dmg: 0.12, max: 6 }]),
};

// ---------------- beasts ----------------
// (a beast's step sets its own body: size, health, bite. Gorilla, Lion, Alligator, Frog, Rhino and Chad Bee were beasts
// of their own and are now the grown forms of smaller ones.)
const body = (d, r, hp, speed, a) => { d.r = r; d.hp = hp; if (speed) d.speed = speed; if (a) atk(d, a); };
const drop = (d, ...ids) => { d.traits = d.traits.filter(t => !ids.includes(t.id)); };
tree('bee', ['Flies over everything; the sting poisons.', 'poison flying', ''],
  F('bee_gym', 'Gym bee', 'Every kill pumps me up: bigger, tougher, harder.', 'big', 'kill',
    d => { body(d, 7, 14, 0, { dmg: 3 }); add(d, ['kw-feed', { grow: 0.12, hp: 0.6, dmg: 0.3, max: 5 }]); d.quips = ['Gains!', 'Bzzt. Reps.', 'Pollen shake']; }),
  fold('chadbee', 'Chad Bee', 'Friends near me move and strike faster, and a quarter of blows miss me.', 'rallied', ''),
  F('bee_killer', 'Killer bee', 'My sting does double to anyone already poisoned.', 'poison', 'poison',
    d => { body(d, 7, 9, 130, { dmg: 2.5 }); add(d, ['kw-vs', { reads: ['poison'], mult: 2, how: 'blow' }]); d.quips = ['BZZZ!', 'Again!']; }),
  F('bee_queen', 'Queen bee', 'A new bee hatches beside me every few seconds.', 'crowded', '',
    d => { body(d, 11, 70, 85, { dmg: 4 }); add(d, ['spawner', { into: 'bee', every: 3, max: 4 }]); d.quips = ['Hatch!', 'My hive', 'Bzz, darlings']; }));

tree('monkey', ['Quick, nimble and hard to hit.', '', ''],
  F('monkey_chimp', 'Chimp', 'I leap at whoever comes close, and my first blow knocks them down.', 'down', '',
    d => { body(d, 15, 230, 92, { dmg: 16, cd: 0.75, knock: 90, reach: 4 }); drop(d, 'hop', 'dodge'); add(d, ['dodge', { chance: 0.15 }], ['lunge', { range: 110, cd: 4, speed: 480 }], ['kw-inflict', { status: 'stun', time: 0.8, how: 'blow', cd: 4 }]); d.quips = ['OOH OOH AH!', '*leaps*', '*grabs*']; }),
  fold('gorilla', 'Gorilla', 'I hit hard and send whole men flying.', 'airborne', ''),
  F('monkey_baboon', 'Baboon', 'A troop: I hit a quarter harder for each baboon near me.', '', 'crowded',
    d => { body(d, 12, 120, 100, { dmg: 10 }); add(d, ['pack', { per: 0.25, max: 4, radius: 120 }]); d.quips = ['WAHOO!', '*bark*', 'Troop!']; }),
  F('monkey_mandrill', 'Mandrill', 'Every few seconds I bare my fangs: the living near me panic and run.', 'afraid', '',
    d => { body(d, 14, 180, 0, { dmg: 13 }); add(d, ['kw-scream', { cd: 7, first: 2, R: 110, time: 2.2, cry: 'HRAAA!' }]); d.quips = ['HRAAA!', '*bares fangs*', '*thumps ground*']; }));

tree('cub', ['Pounces on anything that comes close.', '', ''],
  F('cub_lioness', 'Lioness', 'A pride: I hit a quarter harder for each lioness near me, and come round the side.', '', 'crowded',
    d => { body(d, 13, 190, 92, { dmg: 14, cd: 0.75, reach: 4, knock: 50 }); d.role = 'skirmisher'; add(d, ['pack', { per: 0.25, max: 3, radius: 140 }]); d.quips = ['*stalks*', '*low growl*', 'Flank them']; }),
  fold('lion', 'Lion', 'Every few seconds my roar sends small enemies running; harder in a pride.', 'afraid', 'crowded'),
  F('cub_tiger', 'Tiger', 'My blows on anyone badly hurt do double.', '', 'last-stand',
    d => { body(d, 14, 230, 90, { dmg: 17, cd: 0.8, reach: 4, knock: 60 }); add(d, ['kw-vs', { reads: ['last-stand'], mult: 2, how: 'blow', tag: 'finish' }]); d.quips = ['*stalks*', 'GRRR', '*tail flick*']; }),
  F('cub_sabre', 'Sabre-tooth', 'Every few seconds my fangs pin an enemy, bleeding; on the held my bite goes through armour, half again as hard.', 'held bleed', 'held',
    d => { body(d, 19, 470, 84, { dmg: 32 }); add(d, ['kw-inflict', { status: 'pinned', time: 1.6, how: 'blow', cd: 3 }], ['kw-vs', { reads: ['held'], mult: 1.5, how: 'blow', ap: true }]); d.quips = ['*ROAR*', '*fangs*', 'Ice age.']; }));

tree('snake', ['A weak bite with a slow poison.', 'poison', ''],
  F('snake_viper', 'Viper', 'My bite does double to anyone already poisoned.', 'poison', 'poison',
    d => { body(d, 10, 65, 70, { dmg: 7, inflict: ['poison', 8] }); add(d, ['kw-vs', { reads: ['poison'], mult: 2, how: 'blow' }]); }),
  F('snake_cobra', 'Cobra', 'I spit venom from a distance: shooters it hits can\'t aim.', 'poison hexed', 'backline',
    d => { body(d, 11, 90, 60); d.attack = { type: 'shoot', dmg: 7, cd: 1.3, range: 130, look: 'glyph', glyph: '💧', speed: 300, inflict: ['poison', 6] }; d.role = 'ranged'; add(d, ['kw-inflict', { status: 'blurry', time: 2.5, reads: ['backline'], how: 'shot' }]); d.quips = ['*spits*', 'Hssst!', '*hood flares*']; }),
  F('snake_python', 'Python', 'I coil round whoever I bite: they can\'t move.', 'held', '',
    d => { body(d, 15, 230, 52, { dmg: 10, cd: 1.1, inflict: undefined }); add(d, ['kw-inflict', { status: 'rooted', time: 1.8, how: 'blow', cd: 2.5 }]); d.quips = ['*squeeze*', 'Hug?', 'Ssstay']; }),
  F('snake_anaconda', 'Anaconda', 'Every few seconds I swallow a held enemy, man-sized or smaller, whole.', 'held', 'held',
    d => { body(d, 21, 480, 46, { dmg: 16 }); d.armor = 1; add(d, ['kw-swallow', { maxR: 14, cd: 6, heal: 80 }]); d.quips = ['*GULP*', 'Room for one more', '*digesting*']; }));

tree('lizard', ['Fast, and drops its tail to live through the first deathblow.', '', ''],
  F('lizard_caiman', 'Caiman', 'I lurk in water and lunge at whatever comes close; shots mostly splash.', '', 'water',
    d => { body(d, 15, 250, 50, { dmg: 20, cd: 1.0, reach: 5, knock: 50 }); d.armor = 1; d.swims = 2.2; d.element = 'water'; add(d, ['lunge', { range: 115, cd: 3.5, speed: 500 }], ['submerged', { chance: 0.5 }]); d.quips = ['*snap*', '*bubbles*']; }),
  fold('gator', 'Alligator', 'I wait in the water, lunge, and roll whatever I catch.', 'held', 'water'),
  F('lizard_frill', 'Frill-neck', 'When enemies come close I flare my frill: the living near me panic and run.', 'afraid', '',
    d => { body(d, 12, 95, 0, { dmg: 9 }); add(d, ['kw-scream', { cd: 5, first: 1, R: 70, time: 1.5, cry: 'HSSSS!' }]); d.quips = ['HSSSS!', '*frill flare*', 'Boo.']; }),
  F('lizard_komodo', 'Komodo', 'My bite festers, and every kill feeds me: bigger and harder.', 'poison big', 'kill',
    d => { body(d, 18, 430, 55, { dmg: 22, cd: 0.9, reach: 5, inflict: ['poison', 10] }); d.armor = 1; add(d, ['kw-feed', { grow: 0.06, hp: 0.1, dmg: 0.1, max: 6 }]); d.quips = ['*flick*', '*drool*', 'Patience.']; }));

tree('tadpole', ['Small, and quick in the water.', 'water', ''],
  fold('frog', 'Frog', 'My long tongue drags an enemy to me.', '', ''),
  F('frog_bull', 'Bullfrog', 'Every few seconds I croak: every enemy near me is knocked down.', 'down', '',
    d => { body(d, 18, 320, 0, { dmg: 26 }); add(d, ['kw-aura', { status: 'stun', R: 75, who: 'enemies', every: 5, time: 0.8, ring: 'rgba(120,160,60,.7)' }]); d.quips = ['CROAK', 'BRRRUMP', '*inflates*']; }),
  F('tadpole_dart', 'Dart frog', 'My skin is poison: whoever hits me up close is poisoned, and so is whoever I hit.', 'poison', '',
    d => { body(d, 9, 90, 85, { dmg: 8, inflict: ['poison', 3] }); d.noFeet = false; d.immune = d.immune.concat(['poison']); add(d, 'hop', ['kw-touch', { status: 'poison', time: 4 }]); d.quips = ['*hop*', 'Don\'t touch', 'Ribbit']; }),
  F('tadpole_toad', 'Cane toad', 'When I die I burst into a cloud of gas: poison to breathe, a blast at any spark.', 'poison air', 'fire',
    d => { body(d, 14, 180, 55, { dmg: 10 }); add(d, ['kw-deathcloud', { R: 45, t: 10 }]); d.quips = ['*warty croak*', 'Lick me. I dare you', 'Brrup']; }));

tree('mouse', ['Tiny: bring hundreds.', 'small', 'crowded'],
  F('mouse_rat', 'Rat', 'My bites make them bleed.', 'bleed', '',
    d => { body(d, 8, 16, 0, { dmg: 3, cd: 0.5 }); add(d, ['kw-inflict', { status: 'bleed', time: 2, how: 'blow' }]); d.quips = ['Squeak!', '*gnaw*', '*scurry*']; }),
  F('mouse_ratking', 'Rat king', 'Friends near me are roused: faster, and they hit harder.', 'rallied', '',
    d => { body(d, 15, 160, 70, { dmg: 9, cd: 0.6 }); add(d, ['kw-aura', { status: 'roused', R: 90, who: 'friends', every: 0.5 }]); d.quips = ['SQUEAK!', 'All hail', '*many squeaks*']; }),
  F('mouse_bat', 'Bat', 'I fly over everything, and my bites heal me.', 'flying', '',
    d => { body(d, 8, 14, 140, { dmg: 3 }); d.flying = true; add(d, ['lifesteal', { pct: 0.7 }]); d.quips = ['*eep*', '*flap flap*', '*click*']; }),
  F('mouse_vampbat', 'Vampire bat', 'Whoever I kill gets back up as a bat, on my side.', 'flying', 'kill',
    d => { body(d, 10, 30, 0, { dmg: 5 }); add(d, ['infect', { into: 'mouse_bat' }]); d.quips = ['*EEP*', 'Bleh', 'Join us']; }));

tree('hedgehog', ['Hurts to hit.', '', ''],
  F('hog_porcupine', 'Porcupine', 'My quills: whoever hits me up close bleeds.', 'bleed', '',
    d => { body(d, 13, 170, 36, { dmg: 5 }); add(d, ['kw-touch', { status: 'bleed', time: 3 }]); d.quips = ['Bristle!', 'Go on, hit me']; }),
  F('hog_quill', 'Quillback', 'I shoot quills: whoever they hit bleeds.', 'bleed shot', '',
    d => { body(d, 15, 200, 34); d.attack = { type: 'shoot', dmg: 7, cd: 1.0, range: 110, speed: 340, inflict: ['bleed', 2] }; d.role = 'ranged'; d.quips = ['*thwip*', 'Quills away!']; }),
  F('hog_armadillo', 'Armadillo', 'An armoured ball: shots and blasts do little.', '', 'shot blast',
    d => { body(d, 12, 160, 48); d.armor = 3; add(d, ['kw-skin', { mul: { shot: 0.35, blast: 0.5 } }]); d.quips = ['*rolls up*', '*clonk*']; }),
  F('hog_glypto', 'Glyptodon', 'A shell like a boulder, and my tail club knocks down whatever it hits.', 'down big', 'shot blast',
    d => { body(d, 22, 650, 36, { dmg: 26, cd: 1.3, knock: 200, reach: 6 }); d.armor = 4; d.mass = 6; add(d, ['kw-inflict', { status: 'stun', time: 0.8, how: 'blow', cd: 2.5 }]); d.quips = ['*THUD*', '*slow stomp*', 'Ancient.']; }));

tree('skunk', ['Leaves a cloud of gas that poisons everyone in it, and goes up at a spark.', 'poison air', 'fire'],
  F('skunk_stinker', 'Stinker', 'I reek: the living near me panic and run.', 'afraid', '',
    d => { add(d, ['kw-aura', { status: 'fear', R: 55, who: 'enemies', every: 1, time: 1.2, living: true }]); d.quips = ['*waft*', 'Smell that?', 'Pee-yew']; }),
  F('skunk_bigstink', 'Big Stink', 'My clouds are huge and last twice as long.', 'poison air', 'fire',
    d => { body(d, 13, 120, 60); atk(d, { cloud: ['gas', 55, 16], splash: 34 }); d.quips = ['*BIG waft*', 'Evacuate!', 'You\'re welcome']; }),
  F('skunk_badger', 'Badger', 'I fight up close, nothing frightens me, and I bite faster the more I\'m hurt.', '', 'last-stand',
    d => { body(d, 13, 220, 70); d.attack = { type: 'melee', dmg: 14, cd: 0.7, reach: 3, knock: 40 }; d.armor = 1; d.immune = d.immune.concat(['fear']); add(d, 'berserk'); d.quips = ['*snarl*', 'Get off my sett', '*dig dig*']; }),
  F('skunk_honey', 'Honey badger', 'Poison, fear, bleeding and knock-downs can\'t touch me, and I shrug off the first deathblow.', '', '',
    d => { body(d, 14, 270, 72, { dmg: 17 }); d.immune = d.immune.concat(['stun', 'bleed']); add(d, ['secondWind', { hp: 0.5, lines: ['Don\'t care.', 'That tickled', 'Again?'] }]); d.quips = ['Don\'t care.', '*shrug*', 'Bees? Lunch.']; }));

tree('boar', ['Charges: the first blow after a run-up lands hard. Smells what hides.', 'charging', ''],
  fold('rhino', 'Rhino', 'A long run-up, then I hit like a wall. A knight can ride me.', 'charging', ''),
  F('rhino_woolly', 'Woolly rhino', 'Charging, I run straight through anything smaller, knocking it down. Cold can\'t touch me.', 'down charging', '',
    d => { body(d, 30, 1500, 0, { dmg: 40 }); d.immune = d.immune.concat(['chill', 'frozen']); add(d, ['kw-trample', { dmg: 30, time: 1 }]); d.quips = ['*thundering*', '*snort of frost*', 'MOVE']; }),
  F('boar_warthog', 'Warthog', 'My tusks gore: whoever they hit bleeds.', 'bleed', '',
    d => { body(d, 15, 290, 70, { dmg: 19 }); add(d, ['kw-inflict', { status: 'bleed', time: 3, how: 'blow' }]); d.quips = ['*snort*', 'Tusk tusk', '*grunt*']; }),
  F('boar_warpig', 'War-pig', 'Plated in iron: blows barely scratch me, and my charge knocks them down.', 'down metal charging', '',
    d => { body(d, 17, 400, 64); d.armor = 5; d.metal = true; add(d, 'kw-lancedown'); d.quips = ['*CLANK*', 'OINK OF WAR', '*snort*']; }));

/* =====================================================================
   PAYOFF STEPS (FO.flags.cashins, ?cashins=off)
   Many forms knock enemies down, frighten them or make them bleed, and few forms gain by it. These steps were flat
   (bigger numbers) or said what another step already says; with the flag on each cashes in a state the army makes.
   id: [rule, writes, reads, change(def) on top of the step's own]
   ===================================================================== */
// My own state pays (p.self: 'rallied', 'alone', ...): while it is true of me my hits do p.mult times
T('when', { onDeal(u, t, amount, o, p) {
  if (o.pure || o.bonus || (p.how === 'blow' && !kw.by(o, 'blow')) || (p.how !== 'any' && !o.direct) || !kw.is(u, p.self)) return amount;
  if (p.tag && FO.chance(0.25)) fx.text(u.x, u.y - u.def.r - 6, p.tag, '#8a1c1c', 11);
  return amount * (p.mult || 1);
} });
const CASH = {
  // second batch: no stronger alone, stronger beside what makes the state (the lioness's pattern)
  monkey_baboon: ['A troop: I hit a quarter harder for each baboon near me, and double on anyone bleeding.', '', 'crowded bleed',
    d => add(d, ['kw-vs', { reads: ['bleed'], mult: 2, how: 'blow', tag: 'BLOOD!' }])],
  bee_gym: ['Every kill pumps me up: bigger, tougher, harder. While I am roused I hit double.', 'big', 'kill rallied',
    d => add(d, ['kw-when', { self: 'rallied', mult: 2, how: 'blow', tag: 'PUMPED' }])],
  skunk_honey: ['Poison, fear, bleeding and knock-downs can\'t touch me, I shrug off the first deathblow, and with no friend near I hit double.', '', 'alone',
    d => add(d, ['kw-when', { self: 'alone', mult: 2, how: 'blow', tag: 'MINE.' }])],
  knight_paladin: ['Shots and blasts at friends beside me do half, and my blows on the undead do double.', 'shield', 'shot blast undead',
    d => add(d, ['kw-vs', { reads: ['undead'], mult: 2, how: 'blow', tag: 'SMITE' }])],
  axeman: ['Every slow swing of my axe hits everyone close to my target, and does double to whoever is knocked down.', '', 'crowded down',
    d => add(d, ['kw-vs', { reads: ['down'], mult: 2, how: 'blow', tag: 'CHOP' }])],
  cub_lioness: ['A pride: I hit a quarter harder for each lioness near me, come round the side, and pounce on whoever is knocked down for double.', '', 'crowded down',
    d => add(d, ['kw-vs', { reads: ['down'], mult: 2, how: 'blow', tag: 'POUNCE' }])],      // (the pride stays: without it she lost to vikings she used to beat)
  ogre_bully: ['I knock anything smaller flat, and whatever is down I hit double.', 'down', 'smaller-than down',
    d => add(d, ['kw-vs', { reads: ['down'], mult: 2, how: 'blow', tag: 'SQUASH' }])],
  bee_killer: ['My sting does double to anyone poisoned or bleeding.', 'poison', 'poison bleed',
    d => { d.traits = d.traits.filter(t => t.id !== 'kw-vs'); add(d, ['kw-vs', { reads: ['poison', 'bleed'], mult: 2, how: 'blow' }]); }],
  monkey_mandrill: ['Every few seconds I bare my fangs and the living near me panic. Whoever is afraid, I hit double.', 'afraid', 'afraid',
    d => add(d, ['kw-vs', { reads: ['afraid'], mult: 2, how: 'blow', tag: 'CHASE' }])],
  grenadier_shrapnel: [null, null, '+airborne', d => add(d, ['kw-vs', { reads: ['airborne'], mult: 3, how: 'any', tag: 'FLAK' }]), ' Anything in the air takes triple.'],
  medic_surgeon: ['I heal half as much again, twice as often, and a friend I heal is back in the fight: no longer burning, bleeding, poisoned, stunned, frozen or afraid.', 'rallied', '',
    d => { d.traits = d.traits.filter(t => t.id !== 'kw-mend'); add(d, ['kw-mend', { status: 'roused', time: 3, clear: ['burn', 'bleed', 'poison', 'stun', 'frozen', 'chill', 'fear'] }]); }],
};
if (FO.flags.cashins !== false) for (const b in TREES) for (const k in TREES[b]) for (const f of TREES[b][k]) {
  const c = CASH[f.id]; if (!c) continue; const own = f.change;
  if (c[0]) f.rule = c[0]; else if (c[4]) f.rule += c[4];
  if (c[1] != null) f.writes = c[1];
  if (c[2] != null) f.reads = c[2][0] === '+' ? (f.reads + ' ' + c[2].slice(1)).trim() : c[2];
  f.change = d => { if (own) own(d); c[3](d); };
}

/* =====================================================================
   THIRD STEPS (FO.flags.evo3; ?evo3=off)
   Upgrading was the best part of a run, and it stopped after two steps (Ryan, 19 November). The ten trees picked most
   go one step further on every branch: 25 forms; the other 23 trees follow below (47 more). Each is something new to watch, not a bigger number, and most make
   or use a state another form cares about.   EVO3[the second step's id] = the step after it
   ===================================================================== */
// War wolf: every boulder I throw is three (the others come down round the first)
T('salvo', { onUpdate(u, dt, p) {
  if (!running() || u.firedT == null || u.firedT === u.ts.sv) return;
  u.ts.sv = u.firedT; const tg = u.target, a = u.def.attack; if (!tg || !tg.alive) return;
  for (let i = 1; i < (p.n || 3); i++) {
    const o = { x: tg.x + FO.rand(-70, 70), y: tg.y + FO.rand(-70, 70), vx: 0, vy: 0 }, dx = o.x - u.x, dy = o.y - u.y, d = Math.hypot(dx, dy) || 1;
    FO.attacks.lob.fire(u, o, a, dx / d, dy / d, d, FO.flags.coherence ? FO.actionOf(u) : undefined);
  }
} });
// Dread pike: whoever I kill is left on a stake, and the living who see it panic
T('dread', { onKill(u, v, p) {
  if (!running() || (u.ts.dr || 0) > world.time) return; u.ts.dr = world.time + (p.cd || 1.5);
  let n = 0; near(v.x, v.y, p.R || 80, o => { if (o.side !== u.side && o !== v && living(o) && o.def.r < 30 && !o.untargetable) { FO.applyStatus(o, 'fear', p.time || 1.6, u); n++; } });
  fx.glyph(v.x, v.y - v.def.r, '☠️', 18, 1.2); if (n) fx.ring(v.x, v.y, p.R || 80, '#7b5fc4', 2.5);
} });
// Testudo: with p.n more of the phalanx beside me our shields lock: shots do p.take, and nothing knocks us down
T('testudo', {
  onUpdate(u, dt, p) {
    if (!every(u, 'td', 0.3, dt)) return; let n = 0;
    friendsNear(u, p.R || 44, o => {
      if (o === u) return;
      if (FO.flags.coherence ? FO.phalanxMate(o) : o.def.tree && o.def.tree.base === u.def.tree.base && o.def.tree.branch === u.def.tree.branch) n++;
    });
    u.ts.locked = n >= (p.n || 2); if (u.ts.locked && FO.hasStatus(u, 'stun')) FO.clearStatus(u, 'stun');
  },
  onDamaged(u, amount, src, o, p) { if (!u.ts.locked || !o.shot || o.pure) return amount; if (FO.chance(0.3)) fx.text(u.x, u.y - u.def.r - 6, 'tink', '#8a6a3e', 10); return amount * (p.take || 0.15); },
});
// Dragnet: the net holds everyone beside whoever it lands on (the net is the only thing a net fighter shoots)
T('dragnet', { onHit(u, t, dealt, o, p) {
  if (!o.shot || !running() || (u.ts.dn || 0) > world.time) return; u.ts.dn = world.time + 1;
  near(t.x, t.y, p.R || 44, q => { if (q !== t && q.side !== u.side && !q.untargetable && !q.def.flying && q.def.r < 22) FO.applyStatus(q, 'rooted', p.hold || 3, u); });
  fx.ring(t.x, t.y, p.R || 44, '#c9c2b4', 3); fx.glyph(t.x, t.y, '🕸️', 30, 0.6);
} });
// Ice age: whoever I kill shatters, and everyone beside it is frozen solid (chilled, if it thawed a moment ago)
T('iceage', { onKill(u, v, p) {
  if (!running()) return; fx.ring(v.x, v.y, p.R || 42, '#bfe9ff', 3); fx.dots(v.x, v.y, '#e8f7ff', 10, 140, 2.4); fx.text(v.x, v.y - v.def.r - 6, 'CRACK', '#4a90b8', 12);
  near(v.x, v.y, p.R || 42, q => {
    if (q === v || q.side === u.side || q.untargetable) return;
    if (q.def.immune.indexOf('frozen') < 0 && world.time >= (q.thawT || 0)) { q.thawT = world.time + 4; FO.applyStatus(q, 'frozen', p.time || 1.3, u); } else FO.applyStatus(q, 'chill', 2.5, u);
  });
} });
// Phoenix: the first deathblow burns everyone round me instead, and I get up from the ashes
T('phoenix', { onDamaged(u, amount, src, o, p) {
  const s = u.ts; if (s.px || amount < u.hp || !running()) return amount;
  s.px = true; u.hp = u.maxHp * (p.hp || 0.6); u.st = []; u.pop = 0.3;
  fx.ring(u.x, u.y, p.R || 60, '#ff7a1a', 4); fx.dots(u.x, u.y, '#ffb347', 16, 160, 2.8); fx.glyph(u.x, u.y - u.def.r, '🔥', 30, 0.8); fx.say(u, FO.pick(['Again.', 'From the ashes', 'Not yet']));
  setTimeout0(u, 0, () => FO.explode(u.x, u.y, p.R || 60, p.dmg || 40, u.alive ? u : null, u.side, { look: 'fire', inflict: ['burn', 3], gentle: true, knock: 120 }));
  return 0;
} });
// Tornado: every p.cd seconds a whirlwind starts where my target stands. It wanders after the enemy for p.life seconds
// and flings whoever it touches (man-sized or smaller) onto their friends.
T('tornado', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'tw', p.cd || 7, dt, 2.5)) return;
  const tg = u.target; if (!tg || !tg.alive || tg.side === u.side || dist(tg, u) > 280) { u.ts.tw = 0.5; return; }
  twisters.push({ x: tg.x, y: tg.y, t: p.life || 5, side: u.side, src: u, n: 0 }); fx.text(tg.x, tg.y - 22, 'twister', '#7f97a8', 12); u.swing = 0.25;
} });
function twist(dt) {
  for (let i = twisters.length - 1; i >= 0; i--) {
    const w = twisters[i]; w.t -= dt; if (w.t <= 0) { twisters.splice(i, 1); continue; }
    let to = null, bd = 1e9; for (const o of world.units) { if (!o.alive || o.side === w.side || o.untargetable || o.def.flying || o.thrown) continue; const d = Math.hypot(o.x - w.x, o.y - w.y); if (d < bd) { bd = d; to = o; } }
    if (to && bd > 4) { w.x += (to.x - w.x) / bd * 70 * dt; w.y += (to.y - w.y) / bd * 70 * dt; }
    if (FO.chance(dt * 14)) fx.dots(w.x + FO.rand(-14, 14), w.y + FO.rand(-10, 10), '#dfe8f0', 2, 90, 2.2);
    w.n -= dt; if (w.n > 0) continue; w.n = 0.35; fx.glyph(w.x, w.y - 12, '🌪️', 34, 0.4);
    const src = w.src && w.src.alive ? w.src : null; let done = false;
    near(w.x, w.y, 26, o => {
      if (done || o.side === w.side || o.untargetable || o.def.flying || o.def.r > 16 || o.thrown || o.under || o.carried || o.def.speed <= 0 || o.def.grid) return; done = true;
      const a = FO.rand(0, 6.28), k = FO.rand(70, 120); o.carried = true; o.untargetable = true; o.st.length = 0;
      o.thrown = { t: 0, dur: 0.7, x0: o.x, y0: o.y, x1: FO.clamp(o.x + Math.cos(a) * k, 8, FO.W - 8), y1: FO.clamp(o.y + Math.sin(a) * k, 8, FO.H - 8), fx: o.x, fy: o.y, h: 70, dir: Math.cos(a) > 0 ? 1 : -1, dmg: 12, fall: 12, drop: true, quake: 1, by: src };
    });
  }
}
// Razorback: blades on my flanks. Whoever I run past is cut, and bleeds
T('razor', { onUpdate(u, dt, p) {
  if (!running() || !u.moving || u.carried || !every(u, 'rz', 0.15, dt)) return;
  enemiesNear(u, u.def.r * (u.size || 1) + 8, o => {
    if (o.def.flying || (o.ts.rz || 0) > world.time) return; o.ts.rz = world.time + 1.5;
    FO.damage(o, p.dmg || 8, u, {}); fx.dots(o.x, o.y, '#c8102e', 3, 70, 2);
    if (o.alive && !o.def.undead && !o.def.grid && o.def.immune.indexOf('bleed') < 0) FO.applyStatus(o, 'bleed', p.time || 3, u);
  });
} });
// Volcano: every p.cd seconds, p.n lumps of burning rock on the enemy round me, and fire where each lands.
T('erupt', {
  onUpdate(u, dt, p) {
    if (!running() || u.stunned || !every(u, 'er', p.cd || 5, dt, 2.5)) return;
    const tg = []; enemiesNear(u, p.R || 230, o => { if (!o.def.flying) tg.push(o); });
    if (!tg.length) { u.ts.er = 0.6; return; }
    fx.ring(u.x, u.y, u.def.r + 10, '#ff6a1a', 4); fx.text(u.x, u.y - u.def.r - 8, 'ERUPTS', '#c8452e', 13); if (FO.shake) FO.shake(4); FO.emit('shoot', u, 'whoosh');
    for (let i = 0; i < (p.n || 4); i++) {
      const o = tg[Math.min(tg.length - 1, Math.floor(FO.rand(0, tg.length)))], d = dist(o, u), dur = 0.7 + d / 500;
      FO.shoot({ look: 'glyph', glyph: '🔥', x: u.x, y: u.y - u.def.r, vx: 0, vy: 0, life: dur, dmg: p.dmg || 24, side: u.side, src: u, splash: 28, inflict: ['burn', p.burn || 3], knock: 60, soft: true, air: true, el: 'fire',
        lob: { x1: o.x + FO.rand(-14, 14), y1: o.y + FO.rand(-14, 14), dur, h: 70 + d * 0.3 } });
    }
  },
  onShotLand(u, x, y, p) { kw.trail(x, y, 'fire', u, p.life || 4); if (FO.react) FO.react.heat(x, y, 16); },
});
// Sticky end: when I fall I burst, and everyone near me is stuck fast
T('stickyend', { onDeath(u, killer, p) {
  if (!running()) return; fx.ring(u.x, u.y, p.R || 40, '#d8c36a', 3); fx.dots(u.x, u.y, '#e6d88a', 8, 90, 2.6);
  for (let i = 0; i < 4; i++) kw.trail(u.x + FO.rand(-16, 16), u.y + FO.rand(-16, 16), 'glue', u, 5);
  near(u.x, u.y, p.R || 40, o => { if (o.side !== u.side && !o.untargetable && !o.def.flying && o.def.r < 22) FO.applyStatus(o, 'rooted', p.time || 2.5, null); });
} });
// Toppler: something big brought below half its health by my blow crashes down flat, on whoever stands beside it. Once each.
T('topple', { onHit(u, t, dealt, o, p) {
  if (!t.alive || !kw.is(t, 'big') || t.def.flying || t.def.grid || t.def.speed <= 0 || t.ts.toppled || t.hp > t.maxHp * 0.5) return;
  t.ts.toppled = true; FO.applyStatus(t, 'stun', p.time || 3, u); fx.text(t.x, t.y - t.def.r - 10, 'TIMBER!', '#5c7a2a', 15); fx.ring(t.x, t.y, t.def.r + 34, '#8a6a3e', 4); if (FO.shake) FO.shake(6);
  near(t.x, t.y, t.def.r + 34, q => { if (q !== t && q.side === t.side && !q.untargetable && !q.def.flying) { FO.damage(q, p.dmg || 30, u, { fall: true }); if (q.alive) FO.applyStatus(q, 'stun', 1.2, u); } });
} });
// Champion: a kill gives the charge back. The next blow within 4 s is triple and counts as a charge (it knocks down)
T('champion', {
  onKill(u) { if (!running()) return; u.ts.champ = world.time + 4; if (FO.chance(0.5)) fx.text(u.x, u.y - u.def.r - 6, 'AGAIN!', '#c0392b', 12); },
  onDeal(u, t, amount, o, p) { if (!((u.ts.champ || 0) > world.time) || !o.direct || o.pure || o.bonus || (o.charge || 1) > 1.5) return amount; u.ts.champ = 0; o.charge = p.mult || 3; return amount * (p.mult || 3); },
});
// Warden: half of every blow on a friend beside him lands on his armour instead
FO.defineStatus('guarded', { name: 'Guarded', color: 'rgba(230,200,120,.14)', onDamaged(u, amount, src, o, s) {
  const w = s.src; if (!w || !w.alive || w === u || o.pure || o.warded || u.def.warden || dist(w, u) > 90) return amount;
  FO.damage(w, amount * 0.5, src, { quiet: true, warded: true }); if (FO.chance(0.25)) fx.beam(u, w, '#f2d27a');
  return amount * 0.5;
} });
kw.tag('status', 'guarded', ['shield']);
// Silverback: a friend falls within p.R and I rage
FO.defineStatus('rage', { name: 'Rage', color: 'rgba(200,40,30,.28)', rateMul: 1.5, speedMul: 1.4,
  onDeal(u, t, amount, o) { return o.direct && !o.pure ? amount * 1.5 : amount; },
  tick(u) { if (FO.hasStatus(u, 'fear')) FO.clearStatus(u, 'fear'); if (FO.hasStatus(u, 'stun')) FO.clearStatus(u, 'stun'); } });
kw.tag('status', 'rage', ['rallied']);
T('rage', { onAnyDeath(u, v, killer, p) {
  if (!running() || v.side !== u.side || v === u || v.def.grid || dist(v, u) > (p.R || 170)) return;
  if (!FO.hasStatus(u, 'rage')) { fx.text(u.x, u.y - u.def.r - 10, 'RAAAGH', '#c0392b', 15); fx.ring(u.x, u.y, u.def.r + 12, '#c0392b', 4); }
  FO.applyStatus(u, 'rage', p.time || 5, u);
} });
// Fire-rain: every p.cd seconds my arrow calls down p.n more, burning, on its target and round it
T('firerain', { onHit(u, t, dealt, o, p) {
  if (!o.shot || !o.direct || !running() || (u.ts.fr || 0) > world.time) return;
  u.ts.fr = world.time + (p.cd || 6); const x = t.x, y = t.y; fx.text(x, y - 26, 'fire-rain', '#c8452e', 12);
  for (let i = 0; i < (p.n || 6); i++) setTimeout0(u, 0.12 * i, () => {
    if (!u.alive) return; const x1 = x + FO.rand(-34, 34), y1 = y + FO.rand(-34, 34), d = Math.hypot(x1 - u.x, y1 - u.y), dur = 0.55 + d / 700;
    FO.shoot({ look: 'arrow', pinpoint: true, air: true, x: u.x, y: u.y - u.def.r * 0.4, vx: 0, vy: 0, life: dur, dmg: p.dmg || 7, side: u.side, src: u, inflict: ['burn', 2.5], el: 'fire', flame: true, lob: { x1, y1, dur, h: 80 + d * 0.3 } });
  });
} });
// Deadeye: a kill, and the next shot is ready in a moment (1.2 s, not 3.2)
T('deadeye', { onKill(u) { if (!running()) return; setTimeout0(u, 0.05, () => { if (u.alive) u.cd = Math.min(u.cd, 1.2); }); fx.text(u.x, u.y - u.def.r - 6, 'next', '#3a3f4a', 11); } });

const swap = (d, id, p) => { d.traits = d.traits.map(t => t.id === id ? { id, p: Object.assign({}, t.p, p) } : t); };
const EVO3 = {
  // ---- catapult ----
  catapult_shaker: F('catapult_warwolf', 'War wolf', 'Three boulders at a time.', 'down blast mud', 'shield',
    d => { add(d, ['kw-salvo', { n: 3 }]); d.plural = 'War wolves'; }),
  catapult_circus: F('catapult_finale', 'Grand finale', 'I fling three at a time, and each lands with a bang: everyone round it goes down.', 'airborne fall rallied down', 'backline',
    d => { swap(d, 'kw-fling', { n: 3, quake: 1.2 }); }),
  // ---- harpy ----
  harpy_roc: F('harpy_griffin', 'Griffin', 'Nothing is too big for me to lift.', 'airborne fall down', 'big heavy',
    d => { swap(d, 'snatch', { maxR: 45, maxMass: 99, fall: 90, hit: 45 }); d.r = 13; d.hp = Math.round(d.hp * 1.4); d.quips = ['*SCREE*', 'Up you come', '*wingbeat*']; }),
  harpy_storm: F('harpy_tempest', 'Tempest', 'My lightning throws whoever it strikes into the air.', 'shock wet airborne fall', 'wet',
    d => { swap(d, 'kw-storm', { R: 64, toss: true }); }),
  // ---- pikeman ----
  pike_impaler: F('pike_dread', 'Dread pike', 'Whoever I kill is left on a stake: the living who see it panic.', 'afraid', 'kill',
    d => { add(d, ['kw-dread', { R: 80, time: 1.6 }]); }),
  hoplite_phalanx: F('hoplite_testudo', 'Testudo', 'With two beside me our shields lock: shots bounce off, and nothing knocks us down.', 'shield', 'crowded shot',
    d => { add(d, ['kw-testudo', { n: 2, take: 0.15 }]); d.plural = 'Testudos'; }),
  netter_retiarius: F('netter_dragnet', 'Dragnet', 'My net is wide: it holds everyone beside my target too.', 'held', 'crowded',
    d => { add(d, ['kw-dragnet', { R: 44, hold: 3 }]); }),
  // ---- wizard ----
  waterwizard_thunder: F('waterwizard_maelstrom', 'Maelstrom', 'My lightning leaps from each wet enemy to a dry one beside it, and soaks that one too.', 'shock wet', 'wet crowded',
    d => { swap(d, 'kw-thunder', { leap: 70 }); }),
  frostwizard_glacier: F('frostwizard_iceage', 'Ice age', 'Whoever I kill shatters: everyone beside it is frozen solid.', 'cold down', 'kill crowded',
    d => { add(d, ['kw-iceage', { R: 42, time: 1.3 }]); d.plural = 'Ice ages'; }),
  firewizard_wildfire: F('firewizard_phoenix', 'Phoenix', 'The first time I fall I burst into flame, burn everyone round me, and rise from the ashes.', 'fire', '',
    d => { d.immune = d.immune.concat(['burn']); add(d, ['kw-phoenix', { R: 60, dmg: 40, hp: 0.6 }]); }),
  airwizard_cyclone: F('airwizard_tornado', 'Tornado', 'Every few seconds my gust leaves a whirlwind that wanders through them, flinging whoever it touches.', 'airborne fall down air', 'light crowded',
    d => { add(d, ['kw-tornado', { cd: 9, life: 4 }]); d.plural = 'Tornadoes'; }),
  // ---- boar ----
  rhino_woolly: F('rhino_mammoth', 'Mammoth', 'Every few seconds my tusks toss the enemy before me onto its friends.', 'airborne fall down charging', '',
    d => { body(d, 33, 2000, 0, { dmg: 46 }); add(d, ['kw-hurlfoe', { cd: 3.5, maxR: 20, dmg: 40, fall: 40 }]); d.quips = ['*TRUMPET*', '*the ground shakes*', 'Ice age.']; }),
  boar_warpig: F('boar_razorback', 'Razorback', 'Blades on my flanks: whoever I run past is cut, and bleeds.', 'bleed', '',
    d => { add(d, ['kw-razor', { dmg: 8, time: 3 }]); d.quips = ['*shing*', 'Mind the edges', '*snort*']; }),
  // ---- golem ----
  golem_magnet: F('golem_lodestone', 'Lodestone', 'Arrows and bolts swerve into me and barely scratch, and I yank every enemy in metal near me at once.', 'down shield', 'metal shot',
    d => { d.shotCatch = 60; add(d, ['kw-skin', { mul: { shot: 0.3 } }]); swap(d, 'kw-magnet', { all: true, cd: 4 }); }),
  golem_lava: F('golem_volcano', 'Volcano', 'Every few seconds I erupt: burning rock rains on the enemy round me.', 'fire blast', '',
    d => { add(d, ['kw-erupt', { cd: 7, n: 2, dmg: 14, R: 170, burn: 1.5, life: 2 }]); d.plural = 'Volcanoes'; }),
  // ---- goblin ----
  gob_flytrap: F('gob_sticky', 'Sticky end', 'When I fall I burst: everyone near me is stuck fast.', 'held', '',
    d => { add(d, ['kw-stickyend', { R: 40, time: 2.5 }]); d.weapon = null; }),
  gob_giantkiller: F('gob_toppler', 'Toppler', 'Anything big I bring below half its health crashes down flat, on top of its friends.', 'down fall', 'big',
    d => { add(d, ['kw-topple', { time: 3, dmg: 30 }]); }),
  // ---- knight ----
  lancer_picador: F('lancer_champion', 'Champion', 'Every kill gives me my charge back: the next blow is triple and knocks down.', 'down charging', 'kill',
    d => { add(d, ['kw-champion', { mult: 3 }]); d.quips = ['Again!', 'Next!', 'For the crowd!']; }),
  knight_templar: F('knight_warden', 'Warden', 'Half of every blow on a friend beside me lands on my armour instead.', 'shield', '',
    d => { d.warden = true; d.hp = Math.round(d.hp * 1.3); add(d, ['kw-aura', { status: 'guarded', R: 56, who: 'friends', every: 0.4 }]); d.quips = ['Behind me', 'I have you', 'Stand fast']; }),
  // ---- monkey ----
  gorilla: F('gorilla_silverback', 'Silverback', 'When a friend falls near me I rage: faster, half again as hard, and nothing stops me.', 'rallied', 'kill',
    d => { add(d, ['kw-rage', { R: 170, time: 5 }]); d.quips = ['*chest beat*', 'MINE.', '*low rumble*']; }),
  monkey_mandrill: F('monkey_drill', 'Drill sergeant', 'My bark frightens them and rouses us: friends near me move and strike faster.', 'afraid rallied', 'afraid',
    d => { swap(d, 'kw-scream', { cd: 6, R: 120, cry: 'MOVE IT!', rouse: 4 }); d.quips = ['MOVE IT!', 'Sound off!', 'Drop and give me twenty']; }),
  // ---- archer ----
  firearcher_flare: F('firearcher_firerain', 'Fire-rain', 'Every few seconds my arrow calls down a rain of burning arrows on its target and everyone beside it.', 'fire exposed', 'fire crowded',
    d => { add(d, ['kw-firerain', { cd: 6, n: 6, dmg: 7 }]); }),
  archer_skeet: F('archer_harpoon', 'Harpooner', 'My hook takes anyone man-sized, twice as often, and they land pinned at my feet.', 'airborne down exposed held bleed', 'backline exposed airborne flying',
    d => { swap(d, 'kw-hook', { cd: 2.5, any: true, pin: 2.5 }); }),
  crossbow_arbalest: F('crossbow_ballista', 'Ballista', FO.flags.steps2 ? 'My great bolt goes through the whole line, pinning everyone and carrying the man-sized back with it.' : 'My bolt goes through the whole line, pinning every one it passes through.', FO.flags.steps2 ? 'held bleed shot down' : 'held bleed shot', 'crowded metal',
    d => { if (FO.flags.steps2) { atk(d, { pierce: 99, dmg: d.attack.dmg + 8, rad: 7, speed: 620 }); add(d, ['kw-skewer', { push: 170, r: 16, time: 0.5 }]); } else atk(d, { pierce: 99, dmg: d.attack.dmg + 6, rad: 4 }); d.plural = 'Ballistas'; d.weapon = null; }),
  archer_marksman: F('archer_deadeye', 'Deadeye', 'A kill, and my next shot is ready in a moment.', 'shot', 'big backline kill',
    d => { add(d, 'kw-deadeye'); }),
};
/* ---------- the other 23 trees (20 November): 47 more third steps ---------- */
// Turned to stone for a moment (Aegis, Basilisk): it cannot move or strike, and it counts as stone, so a Glacier shatters it
FO.defineStatus('petrified', { name: 'Stone', color: 'rgba(150,150,150,.75)', stun: true, speedMul: 0 });
kw.tag('status', 'petrified', ['stone', 'down', 'held']);
// Wicker man: when I fall I go up like a bonfire
T('pyre', { onDeath(u, killer, p) {
  if (!running()) return; const x = u.x, y = u.y, side = u.side;
  fx.ring(x, y, p.R || 44, '#ff7a1a', 4); fx.dots(x, y, '#ffb347', 14, 150, 2.8);
  for (let i = 0; i < 6; i++) kw.trail(x + FO.rand(-22, 22), y + FO.rand(-22, 22), 'fire', u, p.life || 6);
  setTimeout0(u, 0, () => FO.explode(x, y, p.R || 44, p.dmg || 22, null, side, { look: 'fire', inflict: ['burn', 3], gentle: true, knock: 80 }));
} });
// Skald: roused friends near me heal with every blow they land
FO.defineStatus('bloodsong', { name: 'Saga', color: 'rgba(200,60,60,.14)', onDeal(u, t, amount, o) { if (o.direct && !o.pure && amount > 0) FO.heal(u, amount * 0.3); return amount; } });
T('skald', { onUpdate(u, dt, p) {
  if (!running() || !every(u, 'sk', 0.5, dt)) return;
  friendsNear(u, p.R || 150, o => { if (kw.is(o, 'rallied')) FO.applyStatus(o, 'bloodsong', 0.9, u); });
  if (FO.chance(0.2)) fx.glyph(u.x + 10, u.y - u.def.r - 10, '🎵', 12, 0.8);
} });
// Phantom: a kill, and a moment later nobody can see her again (the unseen trait hides her when its `seen` is unset)
T('vanish', { onKill(u, v, p) {
  if (!running() || (u.ts.vn || 0) > world.time) return; u.ts.vn = world.time + (p.cd || 3);
  setTimeout0(u, 0.7, () => { if (!u.alive || u.carried) return; u.ts.seen = null; fx.dots(u.x, u.y, '#3a3246', 10, 90, 3); fx.text(u.x, u.y - u.def.r - 6, 'gone', '#3a3246', 11); });
} });
// Miasma: whoever dies poisoned near me leaves a cloud of gas
T('miasma', { onAnyDeath(u, v, killer, p) {
  if (!running() || v.side === u.side || dist(v, u) > (p.R || 220) || !v.st.some(s => s.id === 'poison') || !FO.react) return;
  FO.react.puff(v.x, v.y, 'gas', p.rad || 24, p.t || 6); fx.dots(v.x, v.y, '#8fce3a', 8, 80, 2.6);
} });
// Firestorm: whoever dies burning near me goes up in a blast of flame
T('firestorm', { onAnyDeath(u, v, killer, p) {
  if (!running() || v.side === u.side || dist(v, u) > (p.R || 240) || !v.st.some(s => s.id === 'burn')) return;
  const x = v.x, y = v.y; fx.ring(x, y, p.rad || 36, '#ff7a1a', 3); fx.glyph(x, y, '🔥', 24, 0.5);
  setTimeout0(u, 0.12, () => FO.explode(x, y, p.rad || 36, p.dmg || 24, u.alive ? u : null, u.side, { look: 'fire', inflict: ['burn', 3], gentle: true, knock: 100 }));
} });
// Plague doctor: friends near him can't be poisoned
FO.defineStatus('masked', { name: 'Masked', color: 'rgba(120,160,90,.12)', tick(u) { if (FO.hasStatus(u, 'poison')) FO.clearStatus(u, 'poison'); }, onDamaged(u, amount, src, o) { return o.el === 'poison' || o.kind === 'poison' ? 0 : amount; } });
// Bone-giant: every skeleton that falls near me makes me bigger and harder
T('bonegrow', {
  onAnyDeath(u, v, killer, p) {
    const s = u.ts; if (!running() || v.side !== u.side || v === u || !v.def.undead || dist(v, u) > (p.R || 90) || (s.fed || 0) >= (p.max || 8)) return;
    s.fed = (s.fed || 0) + 1; const g = u.def.hp * (p.hp || 0.2); u.maxHp += g; u.hp = Math.min(u.maxHp, u.hp + g); u.size = Math.min(2, (u.size || 1) + (p.grow || 0.09)); u.pop = 0.25;
    fx.beam(v, u, '#e8e2d4');
  },
  onDeal(u, t, amount, o, p) { return o.pure ? amount : amount * (1 + (p.dmg || 0.15) * (u.ts.fed || 0)); },
});
// Boulderer: with nobody in reach, a rock torn out of the ground and thrown
T('rock', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'rk', p.cd || 5, dt, 2)) return;
  const tg = u.target, d = tg && tg.alive ? dist(tg, u) : 0; if (!tg || !tg.alive || tg.side === u.side || d < (p.min || 110) || d > (p.range || 380)) { u.ts.rk = 0.5; return; }
  const dur = 0.8 + d / 500;
  FO.shoot({ look: 'glyph', glyph: '🪨', x: u.x, y: u.y - u.def.r, vx: 0, vy: 0, life: dur, dmg: p.dmg || 60, side: u.side, src: u, splash: p.splash || 46, knock: 260, boom: 'dirt', air: true, smash: 30,
    lob: { x1: tg.x + (tg.vx || 0) * dur * 0.6, y1: tg.y + (tg.vy || 0) * dur * 0.6, dur, h: 50 + d * 0.25 } });
  u.swing = 0.3; FO.emit('shoot', u, 'whoosh');
} });
// Flood-troll: the ground round me floods, and enemies near me are soaked
T('flood', { onUpdate(u, dt, p) {
  if (!running() || u.carried || !every(u, 'fd', 0.6, dt)) return;
  for (let i = 0; i < 2; i++) kw.tileTo(u.x + FO.rand(-(p.R || 44), p.R || 44), u.y + FO.rand(-(p.R || 44), p.R || 44), 'water');
  kw.tileTo(u.x, u.y + u.def.r * 0.3, 'water');
  enemiesNear(u, (p.R || 44) + 16, o => FO.applyStatus(o, 'wet', 3, u));
} });
// Crone: each of my hexes takes the enemy beside it too (the second frog does not take a third)
T('twinhex', { onUpdate(u, dt, p) {
  if (!running() || !every(u, 'tx', 0.2, dt)) return;
  enemiesNear(u, 260, o => {
    const h = o.st.find(z => z.id === 'hexed'); if (!h || h.src !== u || h.twin) return; h.twin = true;
    let to = null, bd = p.R || 60; near(o.x, o.y, bd, q => { if (q !== o && q.side === o.side && !q.untargetable && !q.carried && q.def.r <= 28 && q.def.speed > 0 && !q.def.grid && q.def.id !== 'frog' && !FO.hasStatus(q, 'hexed') && q.def.immune.indexOf('hexed') < 0) { const d = dist(q, o); if (d < bd) { bd = d; to = q; } } });
    if (!to) return; hexOne(u, to, Math.max(2, h.t)); const q = to.st.find(z => z.id === 'hexed'); if (q) q.twin = true;
  });
} });
// Reaper: the living who die afraid near me rise as banshees on my side (p.max of them at a time)
T('reap', { onAnyDeath(u, v, killer, p) {
  if (!running() || v.side === u.side || v.risen || !living(v) || v.def.flying || v.def.r > 16 || dist(v, u) > (p.R || 220) || !v.st.some(s => s.id === 'fear' || s.id === 'terror' || s.id === 'doom')) return;
  if ((u.ts.rp || 0) > world.time || world.units.filter(o => o.alive && o.def.id === 'banshee' && o.side === u.side).length >= (p.max || 3) || !FO.units.banshee) return;
  u.ts.rp = world.time + (p.cd || 2); v.risen = true;
  const k = FO.spawn('banshee', v.x, v.y, u.team, { side: u.side }); if (k) { fx.beam(u, k, '#b9a2ff'); fx.dots(k.x, k.y, '#b9a2ff', 8, 90, 2.4); }
} });
// Permafrost: nothing frozen near me thaws
T('permafrost', { onUpdate(u, dt, p) {
  if (!running() || !every(u, 'pf', 0.3, dt)) return;
  enemiesNear(u, p.R || 90, o => { const s = o.st.find(z => z.id === 'frozen'); if (s && s.t < 0.8) { s.t = 0.8; if (FO.chance(0.2)) fx.dots(o.x, o.y, '#e8f7ff', 2, 40, 2); } });
} });
// Aegis: whoever strikes the shield up close is turned to stone for a moment (once every 5 s each)
T('gorgon', { onDamaged(u, amount, src, o, p) {
  if (!o.direct || o.shot || o.pure || !src || !src.alive || src.side === u.side || src.def.r >= 30 || (src.ts.gz || 0) > world.time) return amount;
  src.ts.gz = world.time + (p.cd || 5); FO.applyStatus(src, 'petrified', p.time || 1.5, u); fx.beam(u, src, '#b9c0cc'); fx.text(src.x, src.y - src.def.r - 6, 'stone', '#6f675c', 11);
  return amount;
} });
// Field hospital: healing a friend can't use becomes a dressing that soaks up the next blows (p.max at most)
FO.defineStatus('dressing', { name: 'Dressed', color: 'rgba(255,255,255,.22)', onDamaged(u, amount, src, o, s) {
  if (o.pure || !(s.pool > 0)) return amount; const take = Math.min(s.pool, amount); s.pool -= take; if (s.pool <= 0) s.t = 0; return amount - take;
} });
T('dress', { onMend(u, t, got, p) {
  const over = (u.def.attack.dmg || 0) - got; if (!(over > 1) || !t.alive) return;
  FO.applyStatus(t, 'dressing', 8, u); const s = t.st.find(z => z.id === 'dressing'); if (s) s.pool = Math.min(p.max || 40, (s.pool || 0) + over);
} });
// Field hospital (steps2): each heal also tends the p.n most hurt other friends in reach, with everything else my healing does
T('triage', { onMend(u, t, got, p) {
  if (u.ts.tri) return; const a = u.def.attack, R = a.range || 115, more = [];
  friendsNear(u, R, o => { if (o !== t && o !== u && o.alive && o.hp < o.maxHp && !o.def.hidden) more.push(o); });
  more.sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp); u.ts.tri = 1;
  for (const o of more.slice(0, p.n || 2)) {
    const g = FO.heal(o, a.dmg); if (!(g > 0)) continue; fx.beam(u, o, '#27c26c', 'heal');
    for (const tr of u.def.traits) { const im = FO.traits[tr.id]; if (im && im.onMend && tr.id !== 'kw-triage') im.onMend(u, o, g, tr.p || {}); }
  }
  u.ts.tri = 0;
} });
// Ballista (steps2): everyone no bigger than p.r that my bolt passes through is carried back along its line and knocked flat
T('skewer', { onHit(u, t, dealt, o, p) {
  if (!o.shot || !t.alive || t.def.r > (p.r || 16)) return; const d = dist(u, t) || 1;
  t.kx += (t.x - u.x) / d * (p.push || 200); t.ky += (t.y - u.y) / d * (p.push || 200); FO.applyStatus(t, 'stun', p.time || 0.6, u);
} });
// Eagle: every kill a friend makes under my standard heals everyone under it
T('eagle', { onAnyDeath(u, v, killer, p) {
  if (!running() || v.side === u.side || !killer || killer.side !== u.side || dist(v, u) > (p.R || 160) + 40 || (u.ts.eg || 0) > world.time) return;
  u.ts.eg = world.time + 0.5; friendsNear(u, p.R || 160, o => FO.heal(o, p.heal || 10)); fx.ring(u.x, u.y, (p.R || 160) * 0.6, '#27c26c', 2.5);
} });
// Doom banner: enemies under my flag are afraid, and slow to strike
FO.defineStatus('doom', { name: 'Doomed', color: 'rgba(90,40,120,.2)', rateMul: 0.85, speedMul: 0.92 });
kw.tag('status', 'doom', ['afraid']);
// Moon-mad: changed, every kill is another howl
T('killhowl', { onKill(u, v, p) {
  if (!running() || (u.ts.kh || 0) > world.time) return; u.ts.kh = world.time + (p.cd || 3);
  let n = 0; enemiesNear(u, p.R || 110, o => { if (living(o) && o.def.r < 30) { FO.applyStatus(o, 'fear', p.time || 2, u); n++; } });
  fx.text(u.x, u.y - u.def.r - 8, 'AWOOO', '#7b5fc4', 13); if (n) fx.ring(u.x, u.y, p.R || 110, '#7b5fc4', 3);
} });
// Beehemoth: bees near me bulk up with every kill they make (four times at most, each)
FO.defineStatus('pumped', { name: 'Pumped', color: 'rgba(255,200,60,.2)', onDeal(u, t, amount, o) { return o.pure ? amount : amount * (1 + 0.3 * (u.ts.pump || 0)); } });
T('spotter', { onAnyDeath(u, v, killer, p) {
  const k = killer; if (!running() || !k || !k.alive || k === u || k.side !== u.side || v.side === u.side || dist(k, u) > (p.R || 140) || !(k.def.id === 'bee' || k.def.tree && k.def.tree.base === 'bee') || (k.ts.pump || 0) >= (p.max || 4)) return;
  k.ts.pump = (k.ts.pump || 0) + 1; const g = k.def.hp * 0.6; k.maxHp += g; k.hp = Math.min(k.maxHp, k.hp + g); k.size = Math.min(1.9, (k.size || 1) + 0.18); k.pop = 0.3;
  FO.applyStatus(k, 'pumped', 999, u); if (FO.chance(0.5)) fx.text(k.x, k.y - 12, FO.pick(['gains', 'one more', 'bzz!']), '#c98a1c', 11);
} });
// Manticore: poisoned spines from the tail at whoever is out of reach
T('spines', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'sp', p.cd || 2.2, dt, 1)) return;
  const tg = u.target, d = tg && tg.alive ? dist(tg, u) : 0; if (!tg || !tg.alive || tg.side === u.side || d < (p.min || 50) || d > (p.range || 210)) { u.ts.sp = 0.4; return; }
  const spd = 420, a = Math.atan2(tg.y - u.y, tg.x - u.x);
  FO.shoot({ look: 'arrow', color: '#7a4a8c', x: u.x, y: u.y - u.def.r * 0.4, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: (p.range || 210) * 1.2 / spd, dmg: p.dmg || 14, side: u.side, src: u, rad: 3, inflict: ['poison', 5], el: 'poison' });
  FO.emit('shoot', u, 'twang');
} });
// Fire-drake: every p.cd seconds, a second of fire at whatever it is fighting
T('firebreath', { onUpdate(u, dt, p) {
  if (!running() || u.stunned) return; const s = u.ts, tg = u.target;
  if (every(u, 'fbc', p.cd || 4.5, dt, 1.5)) { if (tg && tg.alive && tg.side !== u.side && dist(tg, u) < (p.range || 110) + tg.def.r) { s.fb = p.time || 1; fx.text(u.x, u.y - u.def.r - 8, 'FWOOSH', '#c8452e', 12); } else s.fbc = 0.4; }
  if (!(s.fb > 0)) return; s.fb -= dt; if (!tg || !tg.alive || !every(u, 'fbp', 0.08, dt)) return;
  const ang = Math.atan2(tg.y - u.y, tg.x - u.x) + FO.rand(-0.22, 0.22), spd = FO.rand(230, 300), r = u.def.r;
  FO.shoot({ look: 'puff', x: u.x + Math.cos(ang) * r * 0.9, y: u.y + Math.sin(ang) * r * 0.9, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: ((p.range || 110) + 30) / spd, dmg: p.dmg || 5, side: u.side, src: u, rad: 5, air: true, inflict: ['burn', 2.5], el: 'fire' });
} });
// Gas-bag: every p.cd seconds, with an enemy near, a belch of gas where it stands
T('belch', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !FO.react || !every(u, 'bl', p.cd || 6, dt, 2.5)) return;
  let any = false; enemiesNear(u, p.R || 90, () => { any = true; }); if (!any) { u.ts.bl = 0.5; return; }
  FO.react.puff(u.x, u.y, 'gas', p.rad || 28, p.t || 7); fx.text(u.x, u.y - u.def.r - 6, 'BRAAP', '#6aa82e', 12); u.pop = 0.25;
} });
// Capybara: nothing frightens whoever is near it
FO.defineStatus('calm', { name: 'Calm', color: 'rgba(170,200,150,.1)', tick(u) { if (FO.hasStatus(u, 'fear')) FO.clearStatus(u, 'fear'); if (FO.hasStatus(u, 'terror')) FO.clearStatus(u, 'terror'); } });
// Thornback: struck up close, quills in every direction (once every p.cd seconds)
T('burst', { onDamaged(u, amount, src, o, p) {
  if (!o.direct || o.shot || o.pure || !src || src.side === u.side || !running() || (u.ts.bu || 0) > world.time) return amount;
  u.ts.bu = world.time + (p.cd || 2.5); const n = p.n || 10, spd = 340; u.pop = 0.25;
  setTimeout0(u, 0, () => { if (!u.alive) return; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; FO.shoot({ look: 'arrow', x: u.x + Math.cos(a) * u.def.r, y: u.y + Math.sin(a) * u.def.r, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: (p.range || 90) / spd, dmg: p.dmg || 6, side: u.side, src: u, rad: 2, inflict: ['bleed', 2] }); } });
  return amount;
} });
// Ankylosaur: the tail club sends whoever it hits flying onto its friends, and they go down
T('launch', { onHit(u, t, dealt, o, p) {
  if (!o.direct || o.shot || !t.alive || (u.ts.ln || 0) > world.time || t.def.flying || t.def.r > (p.maxR || 18) || t.thrown || t.under || t.carried || t.def.speed <= 0 || t.def.grid) return;
  u.ts.ln = world.time + (p.cd || 3);
  let to = null, bd = 0; near(t.x, t.y, 170, q => { if (q !== t && q.side === t.side && !q.def.flying) { const d = dist(q, t); if (d > 30 && (!to || d < bd)) { bd = d; to = q; } } });
  const ang = Math.atan2(t.y - u.y, t.x - u.x), x1 = to ? to.x : FO.clamp(t.x + Math.cos(ang) * 120, 8, FO.W - 8), y1 = to ? to.y : FO.clamp(t.y + Math.sin(ang) * 120, 8, FO.H - 8);
  t.carried = true; t.untargetable = true; t.st.length = 0;
  t.thrown = { t: 0, dur: 0.8, x0: t.x, y0: t.y, x1, y1, fx: t.x, fy: t.y, h: 80, dir: x1 > t.x ? 1 : -1, dmg: p.dmg || 25, fall: p.fall || 25, drop: true, quake: 1, by: u };
  fx.text(t.x, t.y - t.def.r - 8, 'THWACK', '#7a5236', 13);
} });
// Reek: whoever breathes gas near me chokes: slow, and slow to strike
FO.defineStatus('choking', { name: 'Choking', color: 'rgba(143,206,58,.25)', speedMul: 0.6, rateMul: 0.6 });
T('choke', { onUpdate(u, dt, p) {
  if (!running() || !FO.react || !every(u, 'ck', 0.4, dt)) return;
  enemiesNear(u, p.R || 220, o => { if (living(o) && FO.react.cloudAt(o.x, o.y) === 3) FO.applyStatus(o, 'choking', 1, u); });
} });
// Dire badger: it gets back up p.n times, angrier each time
T('grudge', {
  onDamaged(u, amount, src, o, p) {
    const s = u.ts; if (amount < u.hp || (s.up || 0) >= (p.n || 3) || !running()) return amount;
    s.up = (s.up || 0) + 1; u.hp = u.maxHp * (p.hp || 0.5); u.st = []; u.pop = 0.3;
    fx.say(u, FO.pick(['Still here.', 'Again.', 'Is that all?'])); fx.dots(u.x, u.y, '#ffd43b', 10, 110, 2.4);
    return 0;
  },
  onDeal(u, t, amount, o, p) { return o.pure ? amount : amount * (1 + (p.dmg || 0.25) * (u.ts.up || 0)); },
});
// (a beast's third step keeps its parent's size: a platoon of fifty still has to fit on the field)
WOLF.wolf_moonmad = d => add(d, ['kw-killhowl', { R: 110, time: 2, cd: 3 }]);
WOLF.wolf_lycan = d => add(d, ['infect', { into: 'werewolf' }]);
Object.assign(EVO3, {
  // ---- peasant ----
  peasant_arson: F('peasant_wicker', 'Wicker man', 'When I fall I go up like a bonfire: everyone round me burns, and the fire stays.', 'fire', '',
    d => { add(d, ['kw-pyre', { R: 44, dmg: 22, life: 6 }]); d.quips = ['*creak*', 'Light me', 'Straw for brains']; }),
  peasant_bogman: F('peasant_slinger', 'Mud-slinger', 'I sling mud: where it lands is mud, and whoever it hits can\'t aim.', 'mud hexed', 'backline',
    d => { d.attack = { type: 'lob', dmg: 1, cd: 4.2, range: 150, min: 40, splash: 20, knock: 10, flight: 0.9, glyph: '🟤', soft: true, inflict: ['blurry', 1.5] }; add(d, ['kw-splat', { tile: 'mud', R: 16, n: 4 }]); d.role = 'ranged'; d.weapon = null; }),
  builder_engineer: F('builder_garrison', 'Garrison', 'I hold my barricade, throwing stones over it.', 'wall bleed shot', '',
    d => { d.attack = { type: 'lob', dmg: 10, cd: 2, range: 160, min: 30, splash: 20, knock: 60, flight: 0.9, glyph: '🪨', soft: true }; d.role = 'ranged'; d.weapon = null; }),
  // ---- viking ----
  viking_jarl: F('viking_skald', 'Skald', 'Roused friends near me heal with every blow they land.', 'rallied', 'kill rallied',
    d => { add(d, ['kw-skald', { R: 150 }]); d.quips = ['Sing it!', 'A verse for you', 'Louder!']; }),
  viking_seawolf: F('viking_frost', 'Frost-reaver', 'The ground I cross freezes to ice, so I am always at home.', 'cold', 'water cold',
    d => { add(d, ['kw-ground', { tile: 'ice', every: 0.1, color: '#cfeaff' }]); d.immune = d.immune.concat(['chill', 'frozen']); }),
  // ---- ninja ----
  assassin: F('assassin_phantom', 'Phantom', 'Every kill, and I vanish again.', 'hidden', 'hidden kill',
    d => { add(d, ['kw-vanish', { cd: 3 }]); d.quips = ['...', 'Behind you', 'Shh']; }),
  ninja_plague: F('ninja_miasma', 'Miasma', 'Whoever dies poisoned near me leaves a cloud of gas.', 'poison air', 'poison kill',
    d => { d.immune = d.immune.concat(['poison']); add(d, ['kw-miasma', { R: 220, rad: 24, t: 6 }]); d.plural = 'Miasmas'; }),
  // ---- alchemist ----
  alch_napalm: F('alch_firestorm', 'Firestorm', 'Whoever dies burning near me goes up in a blast of flame.', 'fire blast', 'fire kill',
    d => { add(d, ['kw-firestorm', { R: 240, rad: 36, dmg: 24 }]); }),
  alch_gas: F('alch_doctor', 'Plague doctor', 'My clouds are bigger, and friends near me can\'t be poisoned.', 'poison air', 'poison',
    d => { swap(d, 'kw-splat', { gas: 46 }); d.immune = d.immune.concat(['poison']); add(d, ['kw-aura', { status: 'masked', R: 100, who: 'friends', every: 0.4 }]); d.quips = ['Breathe in', 'Hold still', '*sniff*']; }),
  // ---- bomber ----
  bomber_chain: F('bomber_cracker', 'Firecracker', 'Each of my bombs throws out three more.', 'blast fire down', 'blast oil air',
    d => { swap(d, 'kw-potato', { cluster: 3 }); }),
  bomber_tunnel: F('bomber_mines', 'Minelayer', 'I leave mines behind me as I dig.', 'hidden blast down', 'mud',
    d => { swap(d, 'kw-tunnel', { mines: true }); }),
  grenadier_shrapnel: F('grenadier_mortar', 'Mortar', 'I lob from twice as far, and my bombs spare my own side.', 'blast bleed', 'backline airborne',
    d => { atk(d, { range: 300, min: 90, all: false, flight: 1.4 }); }),
  // ---- skeleton ----
  skel_wall: F('skel_giant', 'Bone-giant', 'Every skeleton that falls near me makes me bigger and harder.', 'undead big', 'kill',
    d => { add(d, ['kw-bonegrow', { R: 90, max: 6, hp: 0.12, dmg: 0.1 }]); }),
  skel_marrow: F('skel_lancer', 'Bone-lancer', 'My bones go through three.', 'poison shot', 'undead crowded',
    d => { atk(d, { pierce: 2, dmg: 6, speed: 360 }); }),
  // ---- ogre ----
  ogre_bully: F('ogre_stomper', 'Stomper', 'Every few seconds I stomp, and everyone near me goes down.', 'down', 'smaller-than down',
    d => { add(d, ['kw-aura', { status: 'stun', R: 85, who: 'enemies', every: 5, time: 1, ring: 'rgba(138,106,62,.8)' }]); d.quips = ['STOMP', 'Down!', 'Bugs.']; }),
  ogre_juggler: F('ogre_boulder', 'Boulderer', 'With no one in reach I tear up a rock and throw it.', 'airborne fall rallied blast', 'backline',
    d => { add(d, ['kw-rock', { cd: 5, dmg: 60, splash: 46 }]); d.weapon = null; }),
  // ---- troll ----
  troll_bridge: F('troll_flood', 'Flood-troll', 'The ground round me floods: I\'m always in water, and enemies near me are soaked.', 'airborne fall wet water', 'water',
    d => { add(d, ['kw-flood', { R: 44 }]); swap(d, 'kw-home', { mult: 1.5, take: 0.7 }); }),
  troll_bog: F('troll_moss', 'Moss-troll', 'Friends under my cloud heal, as I do.', 'held wet mud', 'mud',
    d => { add(d, ['kw-halo', { R: 60, heal: 7, every: 1 }]); }),
  // ---- witch ----
  witch_plague: F('witch_crone', 'Crone', 'Every hex takes the enemy beside it too.', 'hexed small', 'hexed crowded',
    d => { add(d, ['kw-twinhex', { R: 60 }]); d.quips = ['Ribbit, dearie', 'Two for one', 'And you']; }),
  witch_choir: F('witch_maestro', 'Maestro', 'Anyone man-sized dances to my tune, ten at a time.', 'held', 'held',
    d => { swap(d, 'kw-piper', { max: 10, big: 15 }); d.quips = ['From the top!', 'And one, and two', 'Bravo']; }),
  // ---- necromancer ----
  necro_lich: F('necro_king', 'Bone-king', FO.flags.steps2 ? 'The dead near me are roused, and every fourth one I raise is a Bone-giant.' : 'The dead near me are roused: faster, and they strike faster.', FO.flags.steps2 ? 'undead rallied big' : 'undead rallied', 'kill shot undead',
    d => { add(d, ['kw-aura', { status: 'roused', R: 200, who: 'friends', every: 0.5, undead: true }]); if (FO.flags.steps2) d.traits = d.traits.map(t => t.id === 'raiseDead' ? { id: 'raiseDead', p: Object.assign({}, t.p, { nth: [4, 'skel_giant', 3] }) } : t); }),
  necro_banshee: F('necro_reaper', 'Reaper', 'The living who die afraid near me rise as banshees, on my side.', 'afraid undead', 'afraid kill',
    d => { d.traits.unshift({ id: 'kw-reap', p: { R: 220, max: 3, cd: 2 } }); }),
  // ---- snowman ----
  snow_avalanche: F('snow_roller', 'Snow-roller', 'My snowball rolls on through them, bowling over everyone small in its path.', 'cold down', 'smaller-than crowded',
    d => { atk(d, { pierce: 3, rad: 8, speed: 240, dmg: 6, cd: 1.5 }); d.weapon = null; }),
  snow_icebound: F('snow_permafrost', 'Permafrost', 'Nothing frozen near me thaws.', 'cold down', 'wet water mud cold',
    d => { add(d, ['kw-permafrost', { R: 90 }]); d.plural = 'Permafrosts'; }),
  // ---- shield bearer ----
  shield_mirror: F('shield_aegis', 'Aegis', 'Whoever strikes my shield up close is turned to stone for a moment.', 'shield stone down', 'shot',
    d => { add(d, ['kw-gorgon', { time: 1.5, cd: 5 }]); }),
  shield_spiked: F('shield_ram', 'Battering ram', 'Every few seconds I ram forward into them, and whoever I hit goes down.', 'down charging', '',
    d => { add(d, ['lunge', { range: 130, cd: 5, speed: 460 }]); swap(d, 'kw-bash', { cd: 1 }); }),
  // ---- healer ----
  medic_surgeon: F('medic_hospital', 'Field hospital', FO.flags.steps2 ? 'I tend three friends at once, and healing a friend can\'t use becomes a dressing that soaks up the next blows.' : 'Healing a friend can\'t use becomes a dressing that soaks up the next blows.', 'rallied shield', '',
    d => { if (FO.flags.steps2) add(d, ['kw-triage', { n: 2 }]); add(d, ['kw-dress', { max: 40 }]); d.quips = ['Next!', 'Hold still', 'You\'ll live']; }),
  // ---- standard bearer ----
  bearer_oath: F('bearer_eagle', 'Eagle', 'Every kill a friend makes under my standard heals everyone under it.', 'rallied last-stand', 'kill',
    d => { add(d, ['kw-eagle', { R: 160, heal: 10 }]); d.quips = ['For the eagle!', 'Hold the line!', 'Onward!']; }),
  bearer_skulls: F('bearer_doom', 'Doom banner', 'Enemies under my flag are afraid: slower to strike, and easy prey.', 'afraid', 'kill afraid',
    d => { add(d, ['kw-aura', { status: 'doom', R: 160, who: 'enemies', every: 0.5, living: true }]); d.quips = ['Look up.', 'Your turn', 'It is written']; }),
  // ---- werewolf (what the changed beast gains is in WOLF) ----
  wolf_alpha: F('wolf_moonmad', 'Moon-mad', 'I change almost at once, and every kill I howl again.', 'afraid', 'afraid kill',
    d => { swap(d, 'evolve', { after: 0.8 }); }),
  wolf_maneater: F('wolf_lycan', 'Lycanthrope', 'The living I kill get back up as villagers, on my side. They change too.', 'big', 'kill',
    null),
  // ---- bee ----
  chadbee: F('chadbee_hemoth', 'Beehemoth', 'I\'m enormous, and bees near me bulk up with every kill they make.', 'rallied big', 'kill',
    d => { body(d, 11, 150, 95, { dmg: 14, knock: 120 }); add(d, ['kw-spotter', { R: 140, max: 4 }]); d.quips = ['One more rep!', 'Light weight', 'Bzzzeast mode']; }),
  bee_queen: F('bee_hive', 'Hive', 'I carry the hive: when I fall, eight bees pour out.', 'crowded', 'poison bleed',
    d => { body(d, 11, 130, 70); add(d, ['split', { into: 'bee', n: 8 }]); d.quips = ['*hum*', 'Full house', 'Mind the door']; }),
  // ---- lion cub ----
  lion: F('lion_nemean', 'Nemean lion', 'Arrows and blades barely scratch my golden hide.', 'afraid', 'crowded shot',
    d => { d.armor = (d.armor || 0) + 4; d.hp = Math.round(d.hp * 1.2); add(d, ['kw-skin', { mul: { shot: 0.3 } }]); d.quips = ['*ROAR*', 'Is that a spear?', '*yawn*']; }),
  cub_sabre: F('cub_manticore', 'Manticore', 'My tail throws poisoned spines at whoever is out of reach.', 'held bleed poison shot', 'held',
    d => { body(d, 19, 520, 84); add(d, ['kw-spines', { cd: 2.2, dmg: 14, range: 210 }]); d.quips = ['*hiss-roar*', '*tail rattle*', 'Riddle me']; }),
  // ---- snake ----
  snake_cobra: F('snake_basilisk', 'Basilisk', 'Every few seconds my spit turns whoever it hits to stone for a moment.', 'poison hexed stone down', 'backline',
    d => { body(d, 11, 140, 55); add(d, ['kw-inflict', { status: 'petrified', time: 1.5, how: 'shot', cd: 4, living: true }]); d.quips = ['Look at me', 'Hssstill', '*stare*']; }),
  snake_anaconda: F('snake_titan', 'Titanoboa', 'I swallow bigger prey, and cough up its bones: a skeleton, on my side.', 'held undead', 'held',
    d => { body(d, 21, 520, 44, { dmg: 16 }); swap(d, 'kw-swallow', { maxR: 18, cd: 6.5, heal: 70, bones: true }); d.quips = ['*GULP*', '*hack*', 'Bones disagree with me']; }),
  // ---- lizard ----
  gator: F('gator_terror', 'Terror croc', 'Bigger prey for the roll, and my tail sweeps everyone round me off their feet.', 'held down', 'water',
    d => { body(d, 21, 800, 42, { dmg: 44 }); swap(d, 'deathRoll', { maxR: 26 }); add(d, ['kw-aura', { status: 'stun', R: 58, who: 'enemies', every: 4, time: 0.8, ring: 'rgba(90,120,70,.8)' }]); d.quips = ['*SNAP*', '*tail lash*', 'Old as rivers']; }),
  lizard_komodo: F('lizard_drake', 'Fire-drake', 'Every few seconds I breathe fire.', 'poison big fire', 'kill',
    d => { body(d, 18, 560, 58, { dmg: 26 }); d.immune = d.immune.concat(['burn']); add(d, ['kw-firebreath', { cd: 4.5, time: 1, dmg: 5, range: 110 }]); d.quips = ['*FWOOSH*', '*smoke curl*', 'Finally.']; }),
  // ---- tadpole ----
  frog_bull: F('frog_devil', 'Devil frog', 'I swallow whoever is knocked down, if it fits.', 'down', 'down held',
    d => { body(d, 18, 460, 62, { dmg: 30 }); add(d, ['kw-swallow', { maxR: 14, cd: 5, heal: 60, reads: ['down', 'held'] }]); d.quips = ['*GULP*', 'CROAK', 'Room for more']; }),
  tadpole_toad: F('tadpole_gasbag', 'Gas-bag', 'Every few seconds I belch a cloud of gas, and still burst when I die.', 'poison air', 'fire',
    d => { body(d, 14, 240, 55); add(d, ['kw-belch', { cd: 6, rad: 28, t: 7 }]); d.quips = ['BRAAP', '*swells*', 'Excuse me']; }),
  // ---- mouse ----
  mouse_ratking: F('mouse_capybara', 'Capybara', 'Unbothered. Friends near me heal, and nothing frightens them.', 'rallied', '',
    d => { body(d, 15, 200, 60, { dmg: 9 }); add(d, ['kw-halo', { R: 95, heal: 3, every: 1 }], ['kw-aura', { status: 'calm', R: 95, who: 'friends', every: 0.5 }]); d.quips = ['...', 'ok', '*chews*']; }),
  mouse_vampbat: F('mouse_vampire', 'Vampire', 'Whoever I kill gets up as a vampire bat, and its kills get up too.', 'flying', 'kill',
    d => { body(d, 10, 45, 0, { dmg: 6 }); drop(d, 'infect'); add(d, ['infect', { into: 'mouse_vampbat' }]); d.quips = ['Bleh!', 'Good evening', '*swish*']; }),
  // ---- hedgehog ----
  hog_quill: F('hog_thornback', 'Thornback', 'Struck up close, I fire quills in every direction.', 'bleed shot', 'crowded',
    d => { body(d, 15, 240, 34); add(d, ['kw-burst', { cd: 2.5, n: 10, dmg: 6 }]); d.quips = ['*FWIP*', 'You asked', 'Bristle!']; }),
  hog_glypto: F('hog_ankylo', 'Ankylosaur', 'My tail club sends whoever it hits flying onto its friends.', 'down big airborne fall', 'shot blast',
    d => { body(d, 22, 900, 34, { dmg: 30, knock: 260 }); d.armor = 5; add(d, ['kw-launch', { cd: 3, maxR: 18 }]); d.quips = ['*THWACK*', '*slow stomp*', 'Older.']; }),
  // ---- skunk ----
  skunk_bigstink: F('skunk_reek', 'Reek', 'Whoever breathes my clouds chokes: slow, and slow to strike.', 'poison air hexed', 'fire air',
    d => { add(d, ['kw-choke', { R: 220 }]); d.quips = ['*cough*', 'Deep breath', 'Mine.']; }),
  skunk_honey: F('skunk_dire', 'Dire badger', 'I get back up three times, angrier each time.', '', 'alone last-stand',
    d => { body(d, 14, 300, 74, { dmg: 19 }); drop(d, 'secondWind'); add(d, ['kw-grudge', { n: 3, hp: 0.5, dmg: 0.25 }]); d.quips = ['Still here.', 'Again.', 'Is that all?']; }),
});
/* ---------------- the dragon's tree (FO.flags.dragontree) ----------------
   A baby dragon grows four ways: fire, frost, storm, or a hoard of gold. Each is three steps (the third in EVO3). */
// Firewing: whatever I am breathing on, the ground under it burns too
T('scorch', { onUpdate(u, dt, p) {
  const tg = u.target; if (!running() || u.stunned || !tg || !tg.alive || tg.side === u.side || !every(u, 'sc', p.every || 0.5, dt)) return;
  if (dist(tg, u) < (u.def.attack.range || 100) + tg.def.r + u.def.r) { kw.trail(tg.x + FO.rand(-8, 8), tg.y + FO.rand(-4, 8), 'fire', u, p.life || 3); if (FO.react) FO.react.heat(tg.x, tg.y, 12); }
} });
// Comet: every p.cd seconds I climb and come down on the thickest of them; what I land on is hit, floored and set alight
T('dive', {
  onUpdate(u, dt, p) {
    if (!running() || u.stunned || u.thrown || u.carried || !every(u, 'dv', p.cd || 9, dt, p.first || 3)) return;
    let best = null, bn = 0;
    enemiesNear(u, p.range || 330, o => { if (o.under || dist(o, u) < 70) return; let n = 0; near(o.x, o.y, 60, q => { if (q.side !== u.side) n += q.def.r >= 20 ? 3 : 1; }); if (n > bn) { bn = n; best = o; } });
    if (!best) { u.ts.dv = 1; return; }
    const d = dist(best, u);
    u.carried = true; u.untargetable = true; u.st.length = 0; u.face = best.x > u.x ? 1 : -1;
    u.thrown = { t: 0, dur: 0.75 + d / 700, x0: u.x, y0: u.y, x1: best.x, y1: best.y, fx: u.x, fy: u.y, h: 120, dir: 0, dmg: p.dmg || 60, quake: p.down || 1, by: u, soft: true, dive: true };
    fx.say(u, FO.pick(['Look up.', 'INCOMING', 'Wheee'])); FO.emit('shoot', u, 'roar');
  },
  onLand(u, t, p) {
    if (!t.dive) return;
    FO.explode(u.x, u.y, p.R || 75, p.blast || 40, u, u.side, { gentle: true, inflict: ['burn', 3], knock: 160 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; kw.trail(u.x + Math.cos(a) * 30, u.y + Math.sin(a) * 22, 'fire', u, 4); }
    world.shake = Math.max(world.shake || 0, 7); fx.text(u.x, u.y - u.def.r - 10, 'WHAM', '#c8452e', 16);
  },
});
// Blizzard dragon: a blizzard goes where I go. Enemies in it are chilled, and can't see to aim
T('snowstorm', { onUpdate(u, dt, p) {
  if (!running()) return; const R = p.R || 130;
  if (FO.chance(dt * 14)) { const a = FO.rand(0, 6.2832), k = Math.sqrt(Math.random()) * R; fx.dots(u.x + Math.cos(a) * k, u.y + Math.sin(a) * k * 0.8, '#ffffff', 1, 60, 2.2); }
  if (!every(u, 'bz', 0.5, dt)) return;
  enemiesNear(u, R, o => { if (p.dmg) FO.damage(o, p.dmg, u, { el: 'cold', blast: true }); if (!o.alive) return; FO.applyStatus(o, 'chill', 1.2, u); if (kw.is(o, 'backline')) FO.applyStatus(o, 'blurry', 1.2, u); });      // (blurry blinds: shooters only)
  if (FO.chance(0.35)) fx.ring(u.x, u.y, R, 'rgba(200,235,255,.8)', 1.5);
} });
// Storm dragon: it rains under me. Enemies near me are soaked
T('downpour', { onUpdate(u, dt, p) {
  if (!running()) return; const R = p.R || 120;
  if (FO.chance(dt * 16)) { const a = FO.rand(0, 6.2832), k = Math.sqrt(Math.random()) * R; fx.dots(u.x + Math.cos(a) * k, u.y + Math.sin(a) * k * 0.8, '#6fb8ee', 1, 30, 2); }
  if (!every(u, 'rn', 0.6, dt)) return;
  enemiesNear(u, R, o => { FO.applyStatus(o, 'wet', 2.5, u); });
} });
// Thunder dragon: every p.cd seconds a bolt from the sky on the biggest enemy in reach; it and whoever is beside it go down
T('skybolt', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'sb', p.cd || 6, dt, p.first || 2.5)) return;
  let tg = null; enemiesNear(u, p.range || 290, o => { if (o.under) return; if (!tg || o.def.r > tg.def.r || (o.def.r === tg.def.r && o.hp > tg.hp)) tg = o; });
  if (!tg) { u.ts.sb = 0.6; return; }
  const x = tg.x, y = tg.y;
  fx.bolt(x + FO.rand(-30, 30), y - 430, x, y, '#ffffff'); fx.bolt(x + FO.rand(-50, 50), y - 430, x, y, '#ffe066');
  FO.damage(tg, p.dmg || 140, u, { el: 'shock' });
  near(x, y, p.R || 55, o => { if (o.side === u.side || o.untargetable || o.carried) return; if (o !== tg) FO.damage(o, p.splash || 35, u, { el: 'shock', blast: true }); if (o.alive) FO.applyStatus(o, 'stun', p.down || 1, u); });
  fx.ring(x, y, p.R || 55, '#ffe066', 4); fx.text(x, y - tg.def.r - 12, 'KRAKOOM', '#c9a400', 16); world.shake = Math.max(world.shake || 0, 6); FO.emit('zap', u); u.swing = 0.25;
} });
// The hoard: a coin for every kill. A run pays them out after a win (FO.run.tune.hoard at most a battle)
FO.hoard = {};
FO.on('start', () => { FO.hoard = {}; });
function coin(u, x, y, n) {
  FO.hoard[u.team] = (FO.hoard[u.team] || 0) + n;
  if (fx.glyph) fx.glyph(x, y - 8, '🪙', 15, 0.7); fx.dots(x, y - 6, '#ffd84a', 4 * n, 70, 2);
}
// Hoarder: every kill is a coin, and each coin (up to p.max) makes me tougher
T('hoard', { onKill(u, victim, p) {
  if (!running() || victim.side === u.side) return;
  const s = u.ts; s.coins = (s.coins || 0) + 1; coin(u, victim.x, victim.y, p.g || 1);
  if (s.coins <= (p.max || 10)) { const g = u.def.hp * (p.hp || 0.05); u.maxHp += g; u.hp = Math.min(u.maxHp, u.hp + g); u.size = Math.min(1.35, (u.size || 1) + 0.025); u.pop = 0.2; }
} });
// Gold dragon: the living near me want my gold, and come for me instead of whoever they were after
T('glitter', { onUpdate(u, dt, p) {
  if (!running()) return;
  if (FO.chance(dt * 5)) fx.dots(u.x + FO.rand(-1, 1) * u.def.r, u.y - FO.rand(0, 1.4) * u.def.r, '#fff6c2', 1, 20, 1.8);
  if (!every(u, 'gl', 1, dt, 0.5)) return;
  enemiesNear(u, p.R || 150, o => { if (!living(o) || o.stunned || o.target === u) return; o.target = u; o.retT = 1.3; if (FO.chance(0.12)) fx.say(o, FO.pick(['Shiny!', 'Gold!', 'Mine!', 'Ooh'])); });
} });
// Gilder: every p.cd seconds my breath turns up to p.n enemies in front of me to gold. They can't move, and are worth p.g coins if they die gold
FO.defineStatus('gilded', { name: 'Gold', color: 'rgba(255,205,60,.85)', stun: true, speedMul: 0 });
kw.tag('status', 'gilded', ['stone', 'held', 'down']);
T('gild', {
  onUpdate(u, dt, p) {
    if (!running() || u.stunned || !every(u, 'gd', p.cd || 5, dt, p.first || 2)) return;
    const got = []; enemiesNear(u, (p.range || 95) + u.def.r, o => { if (o.def.r <= (p.maxR || 24) && !o.def.grid && !o.under && !FO.hasStatus(o, 'gilded')) got.push(o); });
    if (!got.length) { u.ts.gd = 0.5; return; }
    got.sort((a, b) => dist(a, u) - dist(b, u));
    for (const o of got.slice(0, p.n || 2)) {
      const ang = Math.atan2(o.y - u.y, o.x - u.x), d = dist(o, u);
      for (let i = 0; i < 6; i++) { const a = ang + FO.rand(-0.2, 0.2), spd = FO.rand(230, 300); FO.shoot({ look: 'puff', tint: 'gold', x: u.x + Math.cos(a) * u.def.r * 0.9, y: u.y + Math.sin(a) * u.def.r * 0.9, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: (d + 10) / spd, dmg: 0.5, side: u.side, src: u, rad: 4, air: true }); }
      FO.applyStatus(o, 'gilded', p.time || 3.5, u); fx.dots(o.x, o.y, '#ffd84a', 8, 80, 2.2);
    }
    u.swing = 0.25; fx.text(u.x, u.y - u.def.r - 8, 'GILD', '#c9a400', 12); FO.emit('shoot', u, 'roar');
  },
  onAnyDeath(u, victim, killer, p) { if (running() && victim.side !== u.side && victim.st.some(s => s.id === 'gilded') && !victim.ts.paid) { victim.ts.paid = 1; coin(u, victim.x, victim.y, p.g || 2); } },
});
const cold = d => { d.immune = d.immune.filter(x => x !== 'burn').concat(['chill', 'frozen']); d.element = null; drop(d, 'kw-firebreath'); };
if (FO.units.babydragon) {
  // One dragon, not a platoon of little ones: each step is a real step up. The second step is as big as the old Dragon
  // (which IS the fire branch's second step now: 'dragon', folded in), and the third is bigger.
  const sweep = { splash: 34, maxHits: 5, sweep: true };
  tree('babydragon', ['Bites, and hiccups fire.', 'fire', ''],
    // fire
    F('drg_scorcher', 'Scorcher', 'I breathe a steady stream of fire.', 'fire', '',
      d => { body(d, 22, 1700, 68); d.armor = 1; d.attack = { type: 'breath', dmg: 7.5, cd: 0.12, range: 110, inflict: ['burn', 2], el: 'fire' }; d.element = 'fire'; drop(d, 'kw-firebreath'); d.quips = ['FWOOSH', 'Toasty.', '*smoke ring*']; }),
    fold('dragon', 'Fire dragon', 'I take wing, over walls and over their line, and the ground under what I burn stays alight.', 'fire flying', '',
      d => { d.cost = 1110; d.name = 'Fire dragon'; d.plural = 'Fire dragons'; d.desc = 'flies over walls, and the ground under what it burns stays alight'; add(d, ['kw-scorch', { every: 0.5, life: 3 }]); }),
    // frost
    F('drg_frostling', 'Frostling', 'My breath chills: they slow, and strike slower.', 'cold', '',
      d => { body(d, 22, 2000, 66); d.armor = 1; cold(d); d.attack = { type: 'breath', dmg: 6.5, cd: 0.12, range: 110, inflict: ['chill', 2.5], el: 'cold', tint: 'cold' }; d.quips = ['*brrr*', 'Chilly?', '*frosty sneeze*']; }),
    F('drg_ice', 'Ice dragon', 'Every second or so my breath freezes one of them solid.', 'cold down', '',
      d => { body(d, 36, 6000, 54, { dmg: 11, range: 140 }); d.armor = 4; add(d, ['kw-inflict', { status: 'frozen', time: 2, how: 'shot', cd: 0.9 }]); d.quips = ['*crackle*', 'Hold still.', 'Brrr.']; }),
    // storm
    F('drg_spark', 'Spark dragon', 'I spit lightning from a distance, and it jumps to two more.', 'shock', 'crowded',
      d => { body(d, 20, 950, 88); cold(d); d.immune = ['burn']; d.attack = { type: 'zap', dmg: 40, cd: 1.2, range: 160, chains: 2, jump: 90, falloff: 0.65 }; d.role = 'ranged'; d.quips = ['Bzzt!', '*crackle*', 'Zap.']; }),
    F('drg_storm', 'Storm dragon', 'I fly, and it rains under me: enemies near are soaked, and the wet take half again from my lightning.', 'shock wet flying', 'wet',
      d => { body(d, 34, 2100, 84, { dmg: 46, cd: 1.1, range: 180, chains: 4, jump: 100 }); d.armor = 1; d.flying = true; add(d, ['kw-downpour', { R: 150 }], ['kw-vs', { reads: ['wet'], mult: 1.5, how: 'any' }]); d.quips = ['*rumble*', 'Bring a coat.', 'Bzzt!']; }),
    // the hoard
    F('drg_hoarder', 'Hoarder', 'Every kill is a coin for my hoard, and each coin toughens me. A run pays the coins out.', 'gold big', 'kill',
      d => { body(d, 22, 1600, 64, { dmg: 50, cd: 0.8, reach: 6, knock: 50 }); d.armor = 2; add(d, ['kw-hoard', { g: 1, hp: 0.05, max: 10 }]); d.quips = ['Mine.', '*counts*', 'Ooh, shiny']; }),
    F('drg_gold', 'Gold dragon', 'My gold glitters: the living near me come for it, and their blows glance off.', 'gold', 'kill',
      d => { body(d, 36, 3800, 56, Object.assign({ dmg: 70, cd: 0.9, reach: 8, knock: 90 }, sweep)); d.armor = 5; add(d, ['kw-glitter', { R: 180 }]); d.quips = ['Look, don\'t touch.', '*gleams*', 'Mine.']; }));
  Object.assign(EVO3, {
    dragon: F('drg_comet', 'Comet', 'Every few seconds I climb and come down on the thickest of them like a falling star.', 'fire flying down', 'crowded',
      d => { body(d, 46, 6000, 62, { dmg: 13, range: 160 }); d.armor = 4; add(d, ['kw-dive', { cd: 9, first: 3, dmg: 140, blast: 70, R: 95, down: 1.2 }]); d.quips = ['Look up.', 'ROOOAR', 'Make a wish.']; }),
    drg_ice: F('drg_blizzard', 'Blizzard dragon', 'A blizzard goes where I go: it bites and chills the enemies in it, and shooters in it can\'t see to aim.', 'cold hexed flying', 'backline',
      d => { body(d, 46, 10000, 56, { dmg: 20, range: 160 }); d.armor = 5; d.flying = true; add(d, ['kw-snowstorm', { R: 180, dmg: 1 }]); d.quips = ['*howling wind*', 'Winter.', 'Brrr.']; }),
    drg_storm: F('drg_thunder', 'Thunder dragon', 'Every few seconds a bolt from the sky strikes the biggest enemy in reach: it and everyone beside it go down.', 'shock down flying', 'big',
      d => { body(d, 44, 2400, 80, { dmg: 54, chains: 5 }); d.armor = 2; add(d, ['kw-skybolt', { cd: 7, first: 2.5, dmg: 150, splash: 60, R: 70, down: 1, range: 330 }]); d.quips = ['KRAKOOM', '*rumble*', 'Count the seconds.']; }),
    drg_gold: F('drg_gilder', 'Gilder', 'Every few seconds my breath turns three enemies to gold: they can\'t move, and are worth two coins if they die gold.', 'gold stone held', 'kill',
      d => { body(d, 46, 5600, 52, { dmg: 95, reach: 10, splash: 40 }); d.armor = 6; add(d, ['kw-gild', { cd: 4.5, first: 2, n: 3, time: 4, g: 2, maxR: 26, range: 120 }]); d.quips = ['Hold that pose.', 'Priceless.', 'Mine.']; }),
  });
}
/* ---------------- the banshee's, the mummy's and the valkyrie's trees (FO.flags.mythtrees) ---------------- */
// Death-knell: the living who die afraid near me scream as they go, and the living beside them run too
T('knell', { onAnyDeath(u, victim, killer, p) {
  if (!running() || victim.side === u.side || !living(victim) || dist(victim, u) > (p.R || 260) || !victim.st.some(s => s.id === 'fear' || s.id === 'terror')) return;
  const x = victim.x, y = victim.y; let n = 0;
  near(x, y, p.r || 65, o => { if (o.side === u.side || o === victim || !living(o) || o.def.r > 21 || o.untargetable) return; FO.applyStatus(o, 'fear', p.time || 2, u); n++; });
  if (n) { fx.ring(x, y, p.r || 65, '#7b5fc4', 3); fx.text(x, y - 14, 'aaAAh', '#7b5fc4', 12); }
} });
// Dread queen: the third time my wail reaches one of the living, it dies of fright (the big lose a quarter instead)
T('thrice', { onHit(u, t, dealt, o, p) {
  if (!t.alive || !o.inflict || o.inflict[0] !== 'fear' || !living(t)) return;
  const k = 'w' + u.id, n = t.ts[k] = (t.ts[k] || 0) + 1;
  if (n < 3) { fx.text(t.x, t.y - t.def.r - 16, String(n), '#7b5fc4', 13); return; }
  t.ts[k] = 0;
  if (t.def.r <= (p.maxR || 21)) { fx.text(t.x, t.y - t.def.r - 10, 'dead of fright', '#5a2ab8', 12); FO.kill(t, u); }
  else FO.damage(t, t.maxHp * 0.25, u, { pure: true, bonus: true });
} });
// Omen: every p.cd seconds I name the most valuable living enemy in reach (p.n at a time). The named take half again from everyone.
// Grave-singer (p.ghost): one I named, dead, gets up as a ghost on my side. Pale lady (p.wail): and it wails as it rises.
FO.defineStatus('named', { name: 'Named', color: 'rgba(123,47,247,.3)', onDamaged(u, amount, src, o) { return o.pure ? amount : amount * 1.5; }, tick(u) { if (FO.chance(0.012) && fx.glyph) fx.glyph(u.x, u.y - u.def.r - 12, '💀', 13, 0.6); } });
kw.tag('status', 'named', ['hexed', 'exposed']);
T('omen', {
  onUpdate(u, dt, p) {
    if (!running() || u.stunned || !every(u, 'om', p.cd || 6, dt, p.first || 1.5)) return;
    const mine = u.ts.named = (u.ts.named || []).filter(o => o.alive && FO.hasStatus(o, 'named'));
    const room = (p.n || 1) - mine.length; if (room <= 0) { u.ts.om = 0.5; return; }
    const c = []; enemiesNear(u, p.R || 230, o => { if (living(o) && !FO.hasStatus(o, 'named')) c.push(o); });
    if (!c.length) { u.ts.om = 0.5; return; }
    c.sort((a, b) => b.def.cost - a.def.cost);
    for (const o of c.slice(0, room)) { FO.applyStatus(o, 'named', p.time || 12, u); mine.push(o); fx.beam(u, o, '#7b2ff7'); fx.text(o.x, o.y - o.def.r - 10, 'named', '#5a2ab8', 12); }
    FO.emit('shoot', u, 'whoosh');
  },
  onAnyDeath(u, victim, killer, p) {
    if (!p.ghost || !running() || !u.alive || !(u.ts.named || []).includes(victim)) return;
    u.ts.named = u.ts.named.filter(o => o !== victim); u.ts.om = Math.min(u.ts.om == null ? 9 : u.ts.om, 0.3);
    const x = victim.x, y = victim.y; if (world.solidAt(x, y)) return;
    setTimeout0(u, 0.6, () => {
      if (!u.alive || !running()) return; const g = FO.spawn('ghost', x, y, u.team, { side: u.side }); if (!g) return;
      fx.ring(x, y, 20, '#cfc4f5', 3); fx.dots(x, y, '#e6e0ff', 8, 80, 2);
      if (p.wail) { near(x, y, p.wail, o => { if (o.side !== u.side && living(o) && o.def.r <= 21 && !o.untargetable) FO.applyStatus(o, 'fear', 2, u); }); fx.ring(x, y, p.wail, '#7b5fc4', 2); fx.text(x, y - 18, 'ooOOoo', '#7b5fc4', 12); }
    });
  },
});
// Scarab-host: struck up close, a scarab climbs out of my wrappings (p.max at a time)
T('scarabs', { onDamaged(u, amount, src, o, p) {
  if (!running() || !o.direct || o.shot || o.pure || !src || src.side === u.side || (u.ts.sc || 0) > world.time) return amount;
  const mine = u.ts.brood = (u.ts.brood || []).filter(q => q.alive); if (mine.length >= (p.max || 6)) return amount;
  u.ts.sc = world.time + (p.cd || 1.2);
  setTimeout0(u, 0, () => { if (!u.alive) return; const a = FO.rand(0, 6.2832), k = FO.spawn(p.into || 'scarab', u.x + Math.cos(a) * (u.def.r + 6), u.y + Math.sin(a) * (u.def.r + 6), u.team, { side: u.side }); if (k) { mine.push(k); if (src.alive) k.target = src; fx.dots(k.x, k.y, '#2f8aa8', 4, 50, 1.6); } });
  return amount;
} });
// Pharaoh: the cursed who die near me rise as mummies, on my side (p.max at a time)
T('servants', { onAnyDeath(u, victim, killer, p) {
  if (!running() || !u.alive || victim.side === u.side || !living(victim) || victim.def.r > 16 || victim.def.flying || dist(victim, u) > (p.R || 220) || !victim.st.some(s => s.id === 'cursed')) return;
  const s = u.ts, mine = s.court = (s.court || []).filter(q => q.alive); if (mine.length + (s.rising || 0) >= (p.max || 3) || world.solidAt(victim.x, victim.y)) return;
  const x = victim.x, y = victim.y; s.rising = (s.rising || 0) + 1;
  setTimeout0(u, 1, () => {
    s.rising--; if (!u.alive || !running()) return; const k = FO.spawn('mummy', x, y, u.team, { side: u.side }); if (!k) return;
    k.hp = k.maxHp * (p.hp || 0.5); mine.push(k); fx.beam(u, k, '#d6aa3c'); fx.ring(x, y, 18, '#d6aa3c', 3); fx.text(x, y - 18, 'rise', '#8a6a1c', 12);
  });
} });
// Embalmed: wrapped tight, shots do half
T('wrapped', { onDamaged(u, amount, src, o) { return o.shot && !o.blast && !o.pure ? amount * 0.5 : amount; } });
// Tomb-lord: badly hurt, I shut the lid. Nothing touches me while I mend (once every p.cd seconds)
FO.defineStatus('entombed', { name: 'In its tomb', color: 'rgba(214,170,60,.85)', stun: true, speedMul: 0, tick(u, s, dt) { u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.1 * dt); }, onDamaged() { return 0; } });
kw.tag('status', 'entombed', ['shield']);
T('tomb', { onDamaged(u, amount, src, o, p) {
  if (!running() || (u.ts.tb || 0) > world.time || u.hp - amount > u.maxHp * (p.at || 0.4)) return amount;
  u.ts.tb = world.time + (p.cd || 14); u.st = u.st.filter(s => s.id !== 'burn' && s.id !== 'poison');
  FO.applyStatus(u, 'entombed', p.time || 3.5, u); fx.text(u.x, u.y - u.def.r - 10, 'THUD', '#8a6a1c', 14); fx.ring(u.x, u.y, u.def.r + 8, '#d6aa3c', 4);
  return Math.min(amount, Math.max(0, u.hp - 1));
} });
// Hall-queen: those she raises come back golden (raiseFallen's p.gold): their blows are worth that much more
FO.defineStatus('chosen', { name: 'Chosen', color: 'rgba(255,215,80,.35)', onDeal(u, t, amount, o, s) { return o.pure ? amount : amount * (s.mult || 1.4); } });
kw.tag('status', 'chosen', ['rallied']);
// Reaver: a kill heals me and I strike again at once
T('reave', { onKill(u, victim, p) { if (!running() || victim.side === u.side) return; FO.heal(u, p.heal || 60); u.pop = 0.2; setTimeout0(u, 0, () => { if (u.alive) u.cd = Math.min(u.cd, 0.08); }); } });
// Sun-spear: every p.cd seconds a spear of light through everyone in its line
T('sunspear', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'ss', p.cd || 5, dt, p.first || 2)) return;
  const tg = u.target, d = tg && tg.alive && tg.side !== u.side ? dist(tg, u) : 0; if (!d || d > (p.range || 280)) { u.ts.ss = 0.4; return; }
  const a = Math.atan2(tg.y - u.y, tg.x - u.x), spd = 620;
  FO.shoot({ look: 'arrow', color: '#ffd84a', x: u.x, y: u.y - u.def.r * 0.3, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: (p.range || 280) * 1.15 / spd, dmg: p.dmg || 55, side: u.side, src: u, rad: 6, pierce: p.pierce || 8, air: true });
  fx.beam(u, tg, '#fff0a8'); u.swing = 0.25; FO.emit('shoot', u, 'whoosh');
} });
if (FO.flags.mythtrees !== false && FO.units.banshee && FO.units.mummy && FO.units.valkyrie) {
  FO.defineUnit({ id: 'scarab', name: 'Scarab', category: 'beasts', icon: '🪲', flip: true, hidden: true, cost: 3,
    desc: 'out of a mummy\'s wrappings. Triple to the cursed', r: 5, hp: 9, speed: 115, attack: { type: 'melee', dmg: 3, cd: 0.5, reach: 2 }, traits: [['kw-vs', { reads: ['hexed'], mult: 3, how: 'blow' }]] });
  tree('banshee', ['Her wail makes the living in front of her drop everything and run.', 'afraid flying undead', ''],
    F('bansh_shrieker', 'Shrieker', 'My wail carries: further, and giants hear it too.', 'afraid', 'crowded',
      d => { d.hp = 130; atk(d, { range: 170, maxR: 999, inflict: ['fear', 3] }); d.quips = ['EEEEEE', 'aaAAAAH', 'Hear me']; }),
    F('bansh_knell', 'Death-knell', 'The living who die afraid near me scream as they go: the living beside them run too.', 'afraid', 'afraid kill',
      d => { d.hp = 190; atk(d, { dmg: 18, cd: 4.5 }); add(d, ['kw-knell', { R: 260, r: 65, time: 2 }]); d.quips = ['*toll*', 'One more', 'aaAAAAH']; }),
    F('bansh_omen', 'Omen', 'Every few seconds I name the most valuable living enemy in reach: it takes half again from everyone.', 'hexed exposed', '',
      d => { d.hp = 130; add(d, ['kw-omen', { cd: 6, n: 1, R: 230, time: 12 }]); d.quips = ['You.', 'Soon', 'I know your name']; }),
    F('bansh_grave', 'Grave-singer', 'Whoever I named and dies gets up as a ghost, on my side.', 'undead hexed', 'kill',
      d => { d.hp = 190; swap(d, 'kw-omen', { ghost: 1, cd: 5 }); d.quips = ['Come along', 'You.', 'Rise and sing']; }));
  tree('mummy', ['Slow and tough. Whoever lands the killing blow is cursed.', 'hexed undead', 'fire'],
    F('mummy_accursed', 'Accursed', 'My curse does not wait: whoever strikes me up close is cursed for a moment.', 'hexed', '',
      d => { d.hp = 640; add(d, ['kw-touch', { status: 'cursed', time: 3 }]); d.quips = ['Mmmf', 'Touch me. Go on', 'Cursed!']; }),
    F('mummy_scarab', 'Scarab-host', 'Struck, scarabs pour out of my wrappings. They do triple to the cursed.', 'hexed crowded', 'hexed',
      d => { d.hp = 800; atk(d, { dmg: 26 }); add(d, ['kw-scarabs', { max: 4, cd: 2 }]); d.quips = ['*skittering*', 'Mmmf', 'They itch']; }),
    F('mummy_embalmed', 'Embalmed', 'Wrapped tight and sealed: shots do half, and I can\'t be set alight.', 'shield', 'shot',
      d => { d.hp = 700; drop(d, 'weakTo'); d.immune = d.immune.concat(['burn']); add(d, 'kw-wrapped'); d.quips = ['Mmmf', '*creak*', 'Sealed']; }),
    F('mummy_heartless', 'Heartless', 'My heart is in a jar: I get back up twice, angrier each time.', '', 'last-stand',
      d => { d.hp = 800; atk(d, { dmg: 28 }); add(d, ['kw-grudge', { n: 2, hp: 0.5, dmg: 0.25 }]); d.quips = ['Still here.', 'Mmmf', 'Not in there']; }));
  tree('valkyrie', ['Flies with a good spear. A living friend worth 40 or more who falls near her gets back up.', 'flying', 'kill'],
    F('valk_maiden', 'Shield-maiden', 'Whoever I raise comes back shielded and roused.', 'shield rallied flying', 'kill',
      d => { d.hp = 420; swap(d, 'raiseFallen', { give: [['shielded', 8], ['roused', 8]], cd: 5 }); d.quips = ['Shields up', 'Rise', 'Not yet']; }),
    F('valk_chooser', 'Chooser', 'I raise anyone, however cheap: one every three seconds, at full health.', 'rallied flying', 'kill crowded',
      d => { d.hp = 560; swap(d, 'raiseFallen', { minCost: 0, cd: 3, hp: 1, radius: 190 }); d.quips = ['You. Up.', 'Rise', 'Again']; }),
    F('valk_diver', 'Spear-diver', 'I dive on whoever comes in reach, and that blow knocks them flat.', 'down flying', '',
      d => { d.hp = 420; atk(d, { dmg: 32 }); add(d, ['lunge', { range: 170, cd: 4.5, speed: 540 }], ['kw-inflict', { status: 'stun', time: 1, how: 'blow', cd: 4.5 }]); d.quips = ['Down!', 'To me!', '*dives*']; }),
    F('valk_reaver', 'Reaver', 'A kill heals me, and I strike again at once.', 'flying', 'kill',
      d => { d.hp = 520; d.armor = 2; atk(d, { dmg: 34 }); add(d, ['kw-reave', { heal: 40 }]); d.quips = ['Next', 'And you', 'Again']; }));
  Object.assign(EVO3, {
    bansh_knell: F('bansh_queen', 'Dread queen', 'The third time my wail reaches one of the living, it dies of fright.', 'afraid', 'afraid',
      d => { d.hp = 300; atk(d, { cd: 4, range: 180 }); add(d, ['kw-thrice', { maxR: 21 }]); d.quips = ['One. Two.', 'aaAAAAH', 'Three']; }),
    bansh_grave: F('bansh_pale', 'Pale lady', 'I name three at a time, and each ghost wails as it rises: the living beside it run.', 'undead hexed afraid', 'kill',
      d => { d.hp = 300; swap(d, 'kw-omen', { n: 3, wail: 70 }); d.quips = ['You, you, and you', 'Come along', 'Sing']; }),
    mummy_scarab: F('mummy_pharaoh', 'Pharaoh', 'The cursed who die near me rise as mummies, on my side. Two at a time.', 'hexed undead', 'hexed kill',
      d => { d.hp = 900; atk(d, { dmg: 30 }); add(d, ['kw-servants', { max: 2, R: 220, hp: 0.25 }]); d.quips = ['Kneel', 'Serve', 'Mmmf']; }),
    mummy_heartless: F('mummy_tomb', 'Tomb-lord', 'Badly hurt, I shut myself in my sarcophagus: nothing touches me while I mend.', 'shield', 'last-stand',
      d => { d.hp = 1200; d.armor = 2; atk(d, { dmg: 34 }); add(d, ['kw-tomb', { at: 0.4, cd: 14, time: 3.5 }]); d.quips = ['*THUD*', 'Do not disturb', 'Mmmf']; }),
    valk_chooser: F('valk_queen', 'Hall-queen', 'Those I raise come back golden: tougher, and hitting harder, than they fell.', 'rallied flying', 'kill crowded',
      d => { d.hp = 800; d.armor = 2; swap(d, 'raiseFallen', { gold: 1.4 }); d.quips = ['Rise, chosen', 'To the hall', 'Again']; }),
    valk_reaver: F('valk_sun', 'Sun-spear', 'Every few seconds I hurl a spear of light through everyone in its line.', 'shot flying', 'crowded',
      d => { d.hp = 760; atk(d, { dmg: 38 }); add(d, ['kw-sunspear', { cd: 6, dmg: 40, pierce: 6, range: 280 }]); d.quips = ['Light!', 'Next', 'Through them']; }),
  });
}
/* ---------------- trees for the other myths (FO.flags.mythtrees2, ?mythtrees2=off) ----------------
   Fifteen myths that had no tree: two branches of three each. The hydra and the worm are too big for a platoon, so each
   has a small new base (Hydra hatchling, Sand-grub) and is folded in as a later step, as the old Dragon was. */
const rise = (u, into, x, y, col) => { const k = FO.units[into] && !world.solidAt(x, y) ? FO.spawn(into, x, y, u.team, { side: u.side }) : null; if (k) { k.risen = true; fx.dots(x, y, col || '#8fe36b', 8, 90, 2); fx.ring(x, y, k.def.r + 6, col || '#8fe36b', 2.5); } return k; };
const turnable = v => living(v) && !v.def.flying && v.def.r <= 16 && !v.risen;
// Plague-bearer: whoever I bite is infected for p.time; an infected one who dies, whoever kills it, gets up for me (p.into).
// Patient zero (p.turn): an infected one I bite again below p.turn of its health turns where it stands.
FO.defineStatus('infected', { name: 'Infected', color: 'rgba(120,200,80,.3)', tick(u) { if (FO.chance(0.03)) fx.dots(u.x, u.y - u.def.r * 0.5, '#8fe36b', 1, 30, 2); } });
kw.tag('status', 'infected', ['poison']);
T('contagion', {
  onHit(u, t, dealt, o, p) {
    if (!t.alive || o.shot || t.side === u.side || !turnable(t)) return;
    if (p.turn && FO.hasStatus(t, 'infected') && t.hp < t.maxHp * p.turn) { const x = t.x, y = t.y; t.risen = true; FO.kill(t, u, { quiet: true }); rise(u, p.into, x, y); fx.text(x, y - 16, 'turned', '#4d7a3e', 12); return; }
    FO.applyStatus(t, 'infected', p.time || 8, u);
  },
  onAnyDeath(u, victim, killer, p) {
    if (!running() || !u.alive || victim.side === u.side || !turnable(victim) || !FO.hasStatus(victim, 'infected')) return;
    if (FO.hallowed && FO.hallowed(victim.x, victim.y, u.side)) return;
    victim.risen = true; const x = victim.x, y = victim.y; setTimeout0(u, 0.5, () => { if (running()) rise(u, p.into, x, y); });
  },
});
// Mist-walker: hurt below p.at, I am mist for p.time: nothing touches me (once every p.cd). Night-terror: I leave it healed (p.heal) and the living near run (p.fear)
FO.defineStatus('mist', { name: 'Mist', color: 'rgba(205,205,235,.6)', speedMul: 1.5, onDamaged(u, amount, src, o) { return o.pure ? amount : 0; } });
kw.tag('status', 'mist', ['hidden']);
T('mist', { onDamaged(u, amount, src, o, p) {
  if (!running() || o.pure || (u.ts.mi || 0) > world.time || u.hp - amount > u.maxHp * (p.at || 0.5)) return amount;
  u.ts.mi = world.time + (p.cd || 9); u.st = u.st.filter(s => !['burn', 'poison', 'bleed', 'pinned', 'rooted', 'glued', 'stun'].includes(s.id));
  FO.applyStatus(u, 'mist', p.time || 2, u); fx.dots(u.x, u.y, '#d8d6ee', 12, 90, 3); fx.text(u.x, u.y - u.def.r - 8, 'mist', '#8a86b0', 12);
  if (p.heal || p.fear) setTimeout0(u, p.time || 2, () => {
    if (!u.alive || !running()) return; if (p.heal) FO.heal(u, u.maxHp * p.heal);
    if (p.fear) { enemiesNear(u, p.fear, o2 => { if (living(o2) && o2.def.r < 30) FO.applyStatus(o2, 'fear', 2.5, u); }); fx.ring(u.x, u.y, p.fear, '#7b5fc4', 3); fx.text(u.x, u.y - u.def.r - 8, 'BLEH!', '#7b5fc4', 13); }
  });
  return Math.min(amount, Math.max(0, u.hp - 1));
} });
// Blood-lord: every p.cd seconds I drink p.dmg from every living enemy within p.R, and heal for all of it
T('feast', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'bf', p.cd || 5, dt, 2.5)) return;
  let got = 0, n = 0;
  enemiesNear(u, p.R || 75, o => { if (!living(o)) return; const h = o.hp; FO.damage(o, p.dmg || 20, u, { pure: true, bonus: true }); got += Math.max(0, h - Math.max(0, o.hp)); n++; fx.beam(o, u, '#c8102e'); });
  if (!n) { u.ts.bf = 0.5; return; }
  FO.heal(u, got); fx.ring(u.x, u.y, p.R || 75, '#c8102e', 3); fx.text(u.x, u.y - u.def.r - 8, 'drink', '#8f0f22', 13);
} });
// Possessor: every p.cd seconds I slip into the most valuable man-sized living enemy within p.R: it fights for us for p.time
// (p.n at a time). Body-thief (p.ghost): one that dies with me inside gets up a ghost.
FO.defineStatus('possessed', { name: 'Possessed', color: 'rgba(170,150,255,.5)', tick(u) { if (FO.chance(0.04)) fx.dots(u.x, u.y - u.def.r, '#cfc4f5', 1, 30, 2); } });
kw.tag('status', 'possessed', ['hexed']);
const unpossess = o => { const h = o.poss; o.poss = null; if (!h || !o.alive) return; o.team = h.team; o.side = h.side; o.target = null; FO.clearStatus(o, 'possessed'); fx.dots(o.x, o.y, '#e6e0ff', 6, 70, 2); };
T('possess', {
  onUpdate(u, dt, p) {
    if (!running() || u.stunned || !every(u, 'po', p.cd || 9, dt, p.first || 3)) return;
    const mine = u.ts.held = (u.ts.held || []).filter(o => o.alive && o.poss && o.poss.by === u);
    if (mine.length >= (p.n || 1)) { u.ts.po = 0.5; return; }
    let free = 0; for (const o of world.units) if (o.alive && o.side !== u.side && !o.poss && !o.def.hidden) free++;      // (never the last one standing: the fight is not won by borrowing it)
    if (free < 2) { u.ts.po = 0.5; return; }
    let best = null; enemiesNear(u, p.R || 130, o => { if (!living(o) || o.def.r > (p.maxR || 16) || o.poss || o.def.speed <= 0 || o.thrown || o.def.flying) return; if (!best || o.def.cost > best.def.cost) best = o; });
    if (!best) { u.ts.po = 0.5; return; }
    const o = best; FO.applyStatus(o, 'possessed', (p.time || 4) + 0.2, u);
    o.poss = { by: u, team: o.team, side: o.side }; o.team = u.team; o.side = u.side; o.target = null; mine.push(o);
    fx.beam(u, o, '#b9a2ff'); fx.text(o.x, o.y - o.def.r - 10, 'mine', '#7b5fc4', 12);
    setTimeout0(u, p.time || 4, () => { if (o.poss && o.poss.by === u) unpossess(o); });
  },
  onAnyDeath(u, victim, killer, p) {
    if (!victim.poss || victim.poss.by !== u) return; victim.poss = null;
    if (!p.ghost || !running()) return; const x = victim.x, y = victim.y;
    setTimeout0(u, 0.5, () => { if (running()) rise(u, 'ghost', x, y, '#cfc4f5'); });
  },
  onDeath(u) { for (const o of u.ts.held || []) if (o.poss && o.poss.by === u) unpossess(o); },
});
// Spectre: blades and claws pass through me (p.mul of the blow lands); shots, fire and magic do not
T('spectral', { onDamaged(u, amount, src, o, p) { return !o.pure && kw.by(o, 'blow') && !o.el ? amount * (p.mul || 0.3) : amount; } });
// Trickster: every p.cd seconds I vanish and come out behind the most valuable enemy shooter or healer within p.R
T('blink', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || u.carried || u.thrown || !every(u, 'bl', p.cd || 5, dt, p.first || 2)) return;
  let best = null; enemiesNear(u, p.R || 420, o => { const a = o.def.attack.type; if ((a !== 'shoot' && a !== 'heal') || o.def.flying || dist(o, u) < 50) return; if (!best || o.def.cost > best.def.cost) best = o; });
  if (!best) { u.ts.bl = 1; return; }
  const d = dist(best, u) || 1, R = best.def.r + u.def.r + 2, x = best.x + (best.x - u.x) / d * R, y = best.y + (best.y - u.y) / d * R;
  if (world.solidAt(x, y) || x < 8 || y < 8 || x > FO.W - 8 || y > FO.H - 8) { u.ts.bl = 1; return; }
  fx.dots(u.x, u.y, '#5a4a4a', 8, 80, 3); u.x = x; u.y = y; u.kx = u.ky = 0; u.target = best; u.path = null; u.pop = 0.25;
  fx.dots(x, y, '#ff8a3c', 8, 80, 3); fx.text(x, y - u.def.r - 6, 'hee!', '#c8452e', 12);
} });
// Lorelei's kiss, the Diva's high note and other things that happen to enemies of one kind near me, every p.cd seconds
T('pulse', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'pu' + p.status, p.cd || 6, dt, p.first || 2.5)) return;
  let n = 0; enemiesNear(u, p.R || 100, o => { if ((p.living && !living(o)) || (p.shooters && o.def.attack.type !== 'shoot') || o.def.r >= (p.maxR || 30)) return; FO.applyStatus(o, p.status, p.time || 1.5, u); if (p.dmg) FO.damage(o, p.dmg, u, { pure: true, bonus: true }); if (p.push) { const d = dist(o, u) || 1; o.kx += (o.x - u.x) / d * p.push; o.ky += (o.y - u.y) / d * p.push; } n++; });
  if (!n) { u.ts['pu' + p.status] = 0.6; return; }
  fx.ring(u.x, u.y, p.R || 100, p.color || '#7b5fc4', 3); if (p.cry) fx.text(u.x, u.y - u.def.r - 8, p.cry, p.color || '#7b5fc4', 13);
} });
// Stone-gazer: every p.cd seconds the p.n most valuable enemies within p.range are stone for p.time. Gorgon queen (p.cone): everyone in front of me
T('stare', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'sg', p.cd || 4.5, dt, p.first || 2)) return;
  const c = []; enemiesNear(u, p.range || 150, o => { if (o.def.r < 30 && !FO.hasStatus(o, 'petrified') && (!p.cone || (o.x - u.x) * u.face > -10)) c.push(o); });
  if (!c.length) { u.ts.sg = 0.5; return; }
  if (!p.cone) c.sort((a, b) => b.def.cost - a.def.cost);
  for (const o of p.cone ? c : c.slice(0, p.n || 1)) { FO.applyStatus(o, 'petrified', p.time || 2.5, u); fx.beam(u, o, '#b9c0cc'); fx.text(o.x, o.y - o.def.r - 6, 'stone', '#6f675c', 11); }
  if (p.cone) { fx.ring(u.x, u.y, p.range || 150, '#b9c0cc', 3); fx.text(u.x, u.y - u.def.r - 10, 'LOOK AT ME', '#6f675c', 14); }
} });
// Labyrinth-keeper: while I fight, a wall rises on each side of me every p.cd seconds, so I am between walls (the minotaur's maze)
let MAZEWALL = -1;
T('walls', { onUpdate(u, dt, p) {
  if (!running() || u.stunned || !every(u, 'wl', p.cd || 4, dt, 1.2)) return;
  const tg = u.target; if (!tg || !tg.alive || dist(tg, u) > u.def.r + tg.def.r + 70) { u.ts.wl = 0.5; return; }
  if (MAZEWALL < 0) MAZEWALL = FO.terrain.findIndex(t => t && t.id === 'wall');
  const R = u.def.r + 2.2 * FO.TILE, ax = Math.abs(tg.x - u.x) > Math.abs(tg.y - u.y);      // (walls go up across the way the enemy is coming from)
  for (const k of [-1, 1]) {
    const x = u.x + (ax ? 0 : k * R), y = u.y + (ax ? k * R : 0); if (x < 30 || y < 30 || x > FO.W - 30 || y > FO.H - 30 || world.solidAt(x, y)) continue;
    let taken = false; near(x, y, FO.TILE * 0.8, o => { taken = true; }); if (taken) continue;
    world.paintTiles(x, y, 1, MAZEWALL, true); fx.dots(x, y, '#9a8f80', 8, 90, 2.6); fx.ring(x, y, 14, '#8a1c1c', 2.5);
  }
} });
// Stone-maker: what I kill (man-sized, living or not) is a statue where it stood
let STATUE = -1;
T('stonekill', { onKill(u, victim, p) {
  if (!running() || victim.side === u.side || victim.def.r > (p.maxR || 18) || victim.def.flying) return;
  if (STATUE < 0) STATUE = FO.terrain.findIndex(t => t && t.id === 'statue');
  const x = victim.x, y = victim.y; if (world.solidAt(x, y)) return;
  let taken = false; near(x, y, FO.TILE * 0.7, o => { if (o !== victim && o.alive) taken = true; });
  if (!taken) world.paintTiles(x, y, 1, STATUE, true); fx.dots(x, y, '#b9bcc8', 8, 90, 2.4); fx.text(x, y - 14, 'stone', '#6a6f80', 12);
} });
// Catacomb: every living thing that dies within p.R of me, either side, is one more for me to send out
T('bury', { onAnyDeath(u, victim, killer, p) {
  if (!running() || victim === u || !living(victim) || victim.def.r > 16 || dist(victim, u) > (p.R || 200) || !(u.ts.made > 0) || (u.ts.buT || 0) > world.time) return;
  u.ts.buT = world.time + 0.4; u.ts.made--; fx.beam(victim, u, '#cfc8bb');
} });
// Tide-caller: when her verse ends, a wave from where she sits: everyone within p.R takes p.dmg and is thrown back, soaked and off their feet
// Muse: she cannot follow the army, so her song does. While she sings, every friend on the field has p.give (statuses).
// Diva (p.note): each verse ends on a high note, and every enemy shooter on the field is stunned for p.note seconds. A shooter is
// caught once in six seconds at most, however many Divas there are.
T('anthem', { onUpdate(u, dt, p) {
  if (!running()) return;
  if (u.ts.anT == null) {      // (a choir takes turns: each of my side's singers starts her verse for friends a little after the last, so three between them never stop. The song that lures the enemy keeps its own time)
    const all = world.units.filter(o => o.alive && o.side === u.side && o.def.traits.some(t => t.id === 'kw-anthem')), k = Math.max(0, all.indexOf(u));
    u.ts.anT = -2 - k * 8 / all.length;
  }
  u.ts.anT += dt; const on = u.ts.anT >= 0 && u.ts.anT % 8 < 4 && !u.stunned;
  if (on && every(u, 'an', 0.5, dt, 0)) for (const o of world.units) if (o.alive && o.side === u.side && o !== u && !o.carried) for (const g of p.give || ['roused']) FO.applyStatus(o, g, 0.8, u);
  if (p.note && u.ts.wasSung && !on) {
    let n = 0; for (const o of world.units) if (o.alive && o.side !== u.side && !o.untargetable && o.def.attack.type === 'shoot' && o.def.r < 30 && !((o.ts.noteT || 0) > world.time)) { o.ts.noteT = world.time + 6; FO.applyStatus(o, 'stun', p.note, u); fx.dots(o.x, o.y - o.def.r, '#e86a9a', 5, 70, 2.2); n++; }
    if (n) { fx.ring(u.x, u.y, 90, '#e86a9a', 4); fx.text(u.x, u.y - u.def.r - 10, '\u266a!!', '#e86a9a', 16); }
  }
  u.ts.wasSung = on;
} });
T('tide', { onUpdate(u, dt, p) {
  const on = !!u.ts.on;
  if (u.ts.wasOn && !on && running()) {
    enemiesNear(u, p.R || 150, o => { if (o.def.r >= 30 || o.def.flying) return; const d = dist(o, u) || 1; FO.damage(o, p.dmg || 26, u, { el: 'water', blast: true }); if (!o.alive) return; o.kx += (o.x - u.x) / d * (p.push || 300); o.ky += (o.y - u.y) / d * (p.push || 300); FO.applyStatus(o, 'wet', 5, u); FO.applyStatus(o, 'stun', p.time || 1.2, u); });
    fx.ring(u.x, u.y, p.R || 150, '#7cc4ff', 4); fx.ring(u.x, u.y, (p.R || 150) * 0.6, '#eaf7ff', 3); fx.text(u.x, u.y - u.def.r - 10, 'CRASH', '#2f8fb2', 14);
  }
  u.ts.wasOn = on;
} });
const POST = [];      // (run once every tree is built: the gargoyles' woken forms take their statues' drawings)
if (FO.flags.mythtrees2 !== false && FO.flags.mythtrees !== false) {
  const BAT = FO.units.mouse_vampbat ? 'mouse_vampbat' : 'ghost';
  // ---- zombie ----
  tree('zombie', ['Slow, and whatever it kills gets back up a zombie.', 'undead', 'kill'],
    F('zombie_ghoul', 'Ghoul', 'Fast for a dead thing, and what I kill gets up a ghoul.', 'undead', 'kill',
      d => { body(d, 13, 190, 66, { dmg: 20, cd: 0.8 }); swap(d, 'infect', { into: 'zombie_ghoul' }); d.quips = ['Hsss', 'Fresh', 'Mine']; }),
    F('zombie_plague', 'Plague-bearer', 'Whoever I bite is infected: if it dies soon, whoever kills it, it gets up for me.', 'undead poison', 'kill',
      d => { d.hp = 260; add(d, ['kw-contagion', { time: 8, into: 'zombie_ghoul' }]); d.quips = ['*cough*', 'Share', 'Hsss']; }),
    F('zombie_bloat', 'Bloater', 'When I die I burst into a cloud of gas.', 'undead poison air', 'kill',
      d => { body(d, 16, 280, 34); add(d, ['kw-deathcloud', { R: 46, t: 9 }]); d.quips = ['*gurgle*', 'Urrrp', 'Braaains']; }),
    F('zombie_abom', 'Abomination', 'Sewn from several: big, and every kill makes me bigger.', 'undead big', 'kill',
      d => { body(d, 21, 700, 36, { dmg: 42, cd: 1.1, reach: 6, knock: 120 }); drop(d, 'kw-deathcloud'); add(d, ['kw-feed', { max: 6, hp: 0.12, dmg: 0.1 }]); d.quips = ['MORE', 'Urrrgh', 'Braaains']; }));
  // ---- vampire ----
  tree('vampire', ['Fast, and heals with every bite.', 'undead', ''],
    F('vamp_wing', 'Nightwing', 'I fly, over their line and on to whoever stands at the back.', 'undead flying', 'backline',
      d => { d.flying = true; d.role = 'skirmisher'; d.speed = 92; d.hp = 240; d.quips = ['*swish*', 'Good evening', 'Bleh!']; }),
    F('vamp_mist', 'Mist-walker', 'Hurt, I turn to mist for a moment: nothing touches me.', 'undead flying hidden', 'backline last-stand',
      d => { d.hp = 320; atk(d, { dmg: 24 }); add(d, ['kw-mist', { at: 0.5, cd: 9, time: 2 }]); d.quips = ['Missed', '*hiss*', 'Bleh!']; }),
    F('vamp_drinker', 'Blood-drinker', 'My bite makes them bleed, and I do double to the bleeding.', 'undead bleed', 'bleed',
      d => { d.hp = 280; atk(d, { inflict: ['bleed', 4] }); add(d, ['kw-vs', { reads: ['bleed'], mult: 2, how: 'blow' }]); d.quips = ['Delicious', 'A good year', 'Bleh!']; }),
    F('vamp_count', 'Count', 'Whoever I kill gets up a vampire bat, on my side.', 'undead bleed flying', 'bleed kill',
      d => { d.hp = 380; atk(d, { dmg: 24 }); add(d, ['infect', { into: BAT }]); d.quips = ['One. Ah ah ah', 'Rise, my children', 'Bleh!']; }));
  // ---- ghost ----
  tree('ghost', ['Floats through walls, and half of what is thrown at it misses.', 'undead flying', ''],
    F('ghost_possessor', 'Possessor', 'Every few seconds I slip into a man-sized enemy: for a while it fights for us.', 'undead hexed', '',
      d => { d.hp = 100; add(d, ['kw-possess', { cd: 9, time: 4, n: 1, R: 130 }]); d.quips = ['Move over', 'Boo!', 'My turn']; }),
    F('ghost_puppet', 'Puppeteer', 'Two at a time, and for longer.', 'undead hexed', '',
      d => { d.hp = 140; swap(d, 'kw-possess', { cd: 7, time: 5, n: 2, R: 150 }); d.quips = ['Dance', 'Boo!', 'Strings']; }),
    F('ghost_wraith', 'Wraith', 'My touch chills to the bone, and I do double to the chilled.', 'undead cold', 'cold',
      d => { d.hp = 110; atk(d, { dmg: 11, inflict: ['chill', 3], el: 'cold' }); add(d, ['kw-vs', { reads: ['cold'], mult: 2, how: 'blow' }]); d.quips = ['Cold?', 'OoOoOo', 'Brrr']; }),
    F('ghost_spectre', 'Spectre', 'Blades pass through me. Shots, fire and magic do not.', 'undead cold', 'cold',
      d => { d.hp = 150; atk(d, { dmg: 14 }); add(d, ['kw-spectral', { mul: 0.3 }]); d.quips = ['Missed', 'OoOoOo', 'Through me']; }));
  // ---- imp ----
  tree('imp', [FO.flags.picks !== false ? 'A little thing made of fire: it burns what it bites, and the fire jumps to whoever stands beside them.' : 'A little thing made of fire: it burns what it bites and what it runs through.', 'fire small', ''],
    F('imp_cinder', 'Cinder', 'I leave a trail of fire behind me.', 'fire small', '',
      d => { d.hp = 85; add(d, ['kw-trail', { kind: 'fire', every: 0.4, life: 3, dry: true }]); d.quips = ['Hot hot hot', 'Hee hee', 'Tssss']; }),
    F('imp_hellion', 'Hellion', 'When I die I go off like a bomb.', 'fire small blast', '',
      d => { d.hp = 100; add(d, ['kw-pyre', { R: 40, dmg: 16, life: 4 }]); d.quips = ['Catch!', 'Hee hee hee', 'BOOM']; }),
    F('imp_gremlin', 'Gremlin', 'My bite is a jinx: the bitten strike half as fast.', 'fire small hexed', '',
      d => { d.hp = 85; atk(d, { inflict: ['cursed', 2.5] }); d.quips = ['Oops', 'Hee hee', 'Butterfingers']; }),
    F('imp_trick', 'Trickster', 'Every few seconds I vanish, and come out behind their best shooter.', 'fire small hexed hidden', 'backline',
      d => { d.hp = 100; atk(d, { dmg: 8 }); add(d, ['kw-blink', { cd: 5, R: 420 }]); d.quips = ['Behind you', 'Hee!', 'Peekaboo']; }));
  // ---- slime ----
  tree('slime', ['Splits in two when killed, and those split again.', 'poison crowded', ''],
    F('slime_ooze', 'Ooze', 'I swallow anyone small whole, and grow with every one.', 'poison', 'small kill',
      d => { d.hp = 300; add(d, ['devour', { maxR: 11, heal: 20 }], ['kw-feed', { max: 8, hp: 0.12, dmg: 0.08 }]); d.quips = ['Glorp', 'Nom', 'Bloop']; }),
    F('slime_engulf', 'Engulfer', 'Bigger prey, and whoever hits me up close is stuck in me.', 'poison held big', 'small kill',
      d => { body(d, 27, 640, 36, { dmg: 18, reach: 6 }); swap(d, 'devour', { maxR: 14, heal: 30 }); add(d, ['kw-touch', { status: 'glued', time: 2 }]); d.quips = ['GLORP', 'Stay', 'Bloop']; }),
    F('slime_acid', 'Acid slime', 'My touch eats through armour, stone and shields.', 'poison', 'metal stone shield',
      d => { d.hp = 260; atk(d, { dmg: 14, inflict: ['poison', 4], el: 'poison' }); add(d, ['kw-vs', { reads: ['metal', 'stone', 'shield'], mult: 2, how: 'blow', ap: true }]); d.quips = ['Fssss', 'Bloop', 'Tasty armour']; }),
    F('slime_tar', 'Tar slime', 'I leave tar behind me: whoever crosses it is stuck.', 'poison held', 'metal stone shield',
      d => { d.hp = 340; add(d, ['kw-trail', { kind: 'glue', every: 0.4, life: 6 }]); d.quips = ['Glub', 'Sticky', 'Bloop']; }));
  Object.assign(EVO3, {
    zombie_plague: F('zombie_zero', 'Patient zero', 'The infected I bite again, once they are badly hurt, turn where they stand.', 'undead poison', 'kill',
      d => { body(d, 14, 380, 60, { dmg: 24 }); swap(d, 'kw-contagion', { time: 12, turn: 0.4 }); d.quips = ['It started with me', 'Share', '*cough*']; }),
    zombie_abom: F('zombie_heap', 'Corpse-heap', 'When I fall I come apart into four zombies.', 'undead big crowded', 'kill',
      d => { body(d, 26, 950, 32, { dmg: 46, reach: 8, knock: 180, splash: 24, maxHits: 4, sweep: true }); add(d, ['split', { into: 'zombie', n: 4 }]); d.quips = ['WE', 'Urrrgh urrrgh', 'Braaains (all)']; }),
    vamp_mist: F('vamp_terror', 'Night-terror', 'I come out of the mist healed, and the living near me run.', 'undead flying hidden afraid', 'backline last-stand',
      d => { d.hp = 340; atk(d, { dmg: 26 }); swap(d, 'kw-mist', { heal: 0.25, fear: 95, cd: 10 }); d.quips = ['BLEH!', 'Sleep well', '*hiss*']; }),
    vamp_count: F('vamp_lord', 'Blood-lord', 'Every few seconds I drink from every living thing near me, and heal for all of it.', 'undead bleed flying', 'bleed kill crowded',
      d => { body(d, 16, 420, 74, { dmg: 26 }); add(d, ['kw-feast', { cd: 6, R: 70, dmg: 14 }]); d.quips = ['A toast', 'To the last drop', 'Kneel']; }),
    ghost_puppet: F('ghost_thief', 'Body-thief', 'Whoever dies with me inside it gets up a ghost.', 'undead hexed', 'kill',
      d => { d.hp = 200; swap(d, 'kw-possess', { ghost: 1, cd: 6 }); d.quips = ['Keep it', 'Boo!', 'Finders keepers']; }),
    ghost_spectre: F('ghost_dread', 'Dread-wraith', 'The chilled I touch freeze solid, and the frozen I hit shatter.', 'undead cold down', 'cold',
      d => { body(d, 15, 240, 66, { dmg: 18 }); add(d, ['kw-inflict', { status: 'frozen', time: 2, reads: ['cold'], how: 'blow', cd: 2.5 }], ['kw-vs', { reads: ['down'], mult: 2, how: 'blow' }]); d.quips = ['Still', 'OoOoOo', 'Crack']; }),
    imp_hellion: F('imp_fiend', 'Pit-fiend', 'Bigger, fire heals me, and I breathe it.', 'fire blast', 'fire',
      d => { body(d, 16, 260, 80, { dmg: 13, reach: 5 }); add(d, ['kw-skin', { mul: {}, heal: ['fire'] }], ['kw-firebreath', { cd: 4, time: 0.5, range: 70, dmg: 5 }]); swap(d, 'kw-pyre', { R: 56, dmg: 30 }); d.quips = ['HA HA HA', 'Burn', 'Tssss']; }),
    imp_trick: F('imp_devil', 'Little devil', 'Whoever I kill comes back an imp.', 'fire small hexed hidden', 'backline kill',
      d => { d.hp = 130; atk(d, { dmg: 11 }); add(d, ['infect', { into: 'imp' }]); d.quips = ['Join us', 'Hee hee hee', 'One of us']; }),
    slime_engulf: F('slime_mother', 'Slime-mother', 'I bud off a slimelet every few seconds, and split in three when I fall.', 'poison held big crowded', 'small kill',
      d => { body(d, 32, 1100, 32, { dmg: 26, reach: 8 }); swap(d, 'split', { n: 3 }); add(d, ['spawner', { into: 'slime_s', every: 2.5, max: 30 }]); d.quips = ['GLORP GLORP', 'Children!', 'Bloop']; }),
    slime_tar: F('slime_pitch', 'Pitch slime', 'I am alight: whoever touches me burns, and the tar I leave is fire.', 'poison held fire', 'metal stone shield',
      d => { d.hp = 460; d.immune = d.immune.concat(['burn']); d.element = 'fire'; atk(d, { dmg: 16, inflict: ['burn', 3], el: 'fire' }); swap(d, 'kw-trail', { kind: 'fire', life: 5 }); add(d, ['kw-touch', { status: 'burn', time: 2 }]); d.quips = ['Fwoosh', 'Glub', 'Hot tar']; }),
  });
  // ---- medusa ----
  const SNAKE = FO.units.snake ? 'snake' : 'scarab';
  tree('medusa', ['Whoever strikes her from the front turns to stone.', 'stone', ''],
    F('medusa_gazer', 'Stone-gazer', 'My gaze reaches: every few seconds the best of them near me is stone for a moment.', 'stone down held', '',
      d => { d.hp = STRONG ? 350 : 300; add(d, ['kw-stare', { cd: 3.5, range: 150, time: 3, n: 1 }]); d.quips = ['Look at me.', 'Hold still', 'Lovely']; }),
    F('medusa_gorgon', 'Gorgon', 'Two at a time, and I do triple to anything stone.', 'stone down held', 'stone',
      d => { d.hp = STRONG ? 470 : 420; atk(d, { dmg: 16 }); swap(d, 'kw-stare', { n: 2, cd: 4 }); add(d, ['kw-vs', { reads: ['stone'], mult: 3, how: 'blow' }]); d.quips = ['Both of you', 'Crack', 'Sssstay']; }),
    F('medusa_viper', 'Viper-crown', 'My snakes bite everyone who comes near me.', 'stone poison', '',
      d => { d.hp = STRONG ? 350 : 300; add(d, ['kw-pulse', { status: 'poison', time: 4, R: 46, cd: 1.6, first: 1, dmg: 6, color: '#3f9a5a' }]); d.quips = ['Sssss', 'They bite', 'Closer']; }),
    F('medusa_nest', 'Serpent-mother', 'Struck, a snake drops out of my hair and fights for me.', 'stone poison crowded', '',
      d => { d.hp = STRONG ? 490 : 440; add(d, ['kw-scarabs', { into: SNAKE, max: 6, cd: 1.5 }]); d.quips = ['Go on, dear', 'Sssss', 'My babies']; }));
  // ---- minotaur ----
  tree('minotaur', ['At home in a maze: indoors or between walls it hits half again as hard and is much harder to hurt.', 'big', 'wall'],
    F('mino_bull', 'Bull', 'I charge: the first blow after a run-up lands far harder.', 'big charging', 'wall',
      d => { d.hp = 1000; d.speed = 70; add(d, ['charge', { windup: 0.6, speed: 1.8, mult: 2.5 }]); d.quips = ['MROOO', '*snort*', 'Toro']; }),
    F('mino_gorer', 'Gorer', 'Whoever I hit goes over my horns and lands on its friends.', 'big charging airborne fall down', 'wall',
      d => { d.hp = 1250; atk(d, { dmg: 46 }); add(d, ['kw-launch', { cd: 2.5, dmg: 30, maxR: 18 }]); d.quips = ['MROOO', 'Up you go', '*snort*']; }),
    F('mino_keeper', 'Labyrinth-keeper', 'Walls rise beside me as I fight: I am always in my maze.', 'big wall', 'wall',
      d => { d.hp = 1050; add(d, ['kw-walls', { cd: 4 }]); d.quips = ['Dead end', 'No way round', 'MROOO']; }),
    F('mino_axe', 'Headsman', 'My axe takes everyone in front of me, and whoever is down takes double.', 'big wall', 'wall down',
      d => { d.hp = 1300; atk(d, { dmg: 50, cd: 1.3, reach: 12, splash: 32, maxHits: 5, sweep: true }); add(d, ['kw-vs', { reads: ['down'], mult: 2, how: 'blow' }]); d.quips = ['Next', 'Kneel', 'MROOO']; }));
  // ---- cerberus ----
  tree('cerberus', ['Three heads, three bites. It guards its spot and cannot be taken from behind.', 'big', ''],
    F('cerb_hound', 'Hell-hound', 'Off the chain: I hunt them down, wherever they are.', 'big', '',
      d => { delete d.ai; delete d.leash; drop(d, 'guards'); d.speed = 96; d.quips = ['GRRR', 'grr', '*bark bark bark*']; }),
    F('cerb_fire', 'Fire-hound', 'One of my heads breathes fire.', 'big fire', '',
      d => { d.hp = 1400; d.immune = d.immune.concat(['burn']); add(d, ['kw-firebreath', { cd: 3.5, time: 0.7, range: 90, dmg: 8 }]); d.quips = ['GRRR', 'FWOOSH', 'grr']; }),
    F('cerb_gate', 'Gatekeeper', 'Nobody passes: whoever I bite is held where it stands.', 'big held', '',
      d => { d.hp = 1500; d.armor = 3; d.leash = 190; add(d, ['kw-inflict', { status: 'pinned', time: 1.5, how: 'blow', cd: 1.5 }]); d.quips = ['GRRR', 'Stay', 'grr']; }),
    F('cerb_bay', 'Bay-hound', 'Every few seconds, three howls: the living near me run, and friends are roused.', 'big held afraid rallied', '',
      d => { d.hp = 1700; add(d, ['kw-scream', { cd: 7, R: 130, time: 2.2, rouse: 4, cry: 'AROOO' }]); d.quips = ['AROOO', 'AROOO', 'aroo']; }));
  // ---- dryad ----
  tree('dryad', ['Her roots hold whoever comes to blows near her, and she heals among green things.', 'held', 'fire'],
    F('dryad_briar', 'Briar-witch', 'My roots take hold more often, their thorns cut deeper, and my seeds draw blood.', 'held bleed', 'fire',
      d => { d.hp = 160; atk(d, { dmg: 11, inflict: ['bleed', 4] }); swap(d, 'thicket', { every: 4, rework: { every: 3, hold: 2.5, near: 110, thorn: 30 } }); d.quips = ['Mind the thorns', 'Hush', 'Grow']; }),
    F('dryad_grove', 'Grove-keeper', 'Tall grass springs up where I walk, and friends near me heal.', 'held bleed', 'fire',
      d => { d.hp = 220; add(d, ['kw-ground', { tile: 'grass', still: true, every: 0.8, color: '#4f9a5b' }], ['kw-halo', { R: 85, heal: 5, every: 1 }]); d.quips = ['Grow', 'Rest here', 'Hush']; }),
    F('dryad_blossom', 'Blossom', 'Friends near me heal, all the time.', 'held', 'fire',
      d => { d.hp = 160; add(d, ['kw-halo', { R: 100, heal: 6, every: 1 }]); d.quips = ['There, there', 'Bloom', 'Hush']; }),
    F('dryad_spore', 'Spore-mother', 'My seeds burst into pollen: everyone it reaches chokes: slow, and slow to strike.', 'held air', 'fire',
      d => { d.hp = 210; atk(d, { dmg: 10, splash: 34, inflict: ['choking', 3], color: '#f2d24a', rad: 5 }); d.quips = ['Achoo', 'Breathe in', 'Bloom']; }));
  // ---- gargoyle ----  (a step is two fighters: the statue, and what it wakes as, `<id>_awake`, hidden)
  const awake = (d, mod) => {
    const a = copyDef(d, d.id + '_awake'); Object.assign(a, { hidden: true, speed: 95, flying: true, role: 'skirmisher', noFeet: false, mass: undefined }); delete a.ai; delete a.tree; delete a.kw; delete a.variantOf;
    a.traits = a.traits.filter(t => t.id !== 'perched' && !(t.p && t.p.asleep)); atk(a, { reach: 12 }); if (mod) mod(a);
    a.traits = a.traits.map(t => [t.id, t.p]); FO.defineUnit(a); swap(d, 'perched', { into: a.id });
    POST.push(() => { const s = FO.units[d.id], w = FO.units[a.id]; if (s && w) { w.art = s.art; w.rule = s.rule; } });
  };
  tree('gargoyle', ['A statue the enemy ignores until someone comes close. Then it flies, and its first blow is double.', 'stone flying hidden', ''],
    F('garg_grotesque', 'Grotesque', 'Heavier stone: blades barely mark me, and every few seconds my blow knocks them flat.', 'stone flying hidden down', '',
      d => { d.hp = 300; d.armor = 5; awake(d, a => add(a, ['kw-inflict', { status: 'stun', time: 1.2, how: 'blow', cd: 3.5 }])); }),
    F('garg_maker', 'Stone-maker', 'What I kill turns to stone where it stood.', 'stone flying hidden down wall', '',
      d => { d.hp = 420; d.armor = 5; atk(d, { dmg: 24 }); awake(d, a => add(a, ['kw-inflict', { status: 'stun', time: 1.2, how: 'blow', cd: 3.5 }], ['kw-stonekill', {}])); }),
    F('garg_vigil', 'Vigil', 'Asleep, I watch over friends near me: no fire, poison or hex touches them. Awake, I am faster.', 'stone flying hidden shield', '',
      d => { d.hp = 240; add(d, ['kw-aura', { status: 'warded', R: 120, who: 'friends', every: 0.5, asleep: true }]); awake(d, a => { a.speed = 120; }); }),
    F('garg_spout', 'Waterspout', 'Awake, I spit a jet of water: it soaks them and pushes them back.', 'stone flying hidden shield wet', '',
      d => { d.hp = 360; awake(d, a => { a.speed = 110; a.attack = Object.assign({}, FO.units.waterwizard ? FO.units.waterwizard.attack : a.attack, { dmg: 3.4, range: 120 }); }); }));
  Object.assign(EVO3, {
    medusa_gorgon: F('medusa_queen', 'Gorgon queen', 'My stare takes everyone in front of me at once.', 'stone down held', 'stone crowded',
      d => { body(d, 16, 720, 44, { dmg: 20 }); swap(d, 'kw-stare', { cone: 1, range: 160, cd: 5.5, time: 2.4 }); d.quips = ['LOOK AT ME', 'All of you', 'A garden of you']; }),
    medusa_nest: F('medusa_lamia', 'Lamia', 'Half serpent, and fast. Whoever I bite is held in my coils, and I do double to the held.', 'stone poison crowded held', 'held',
      d => { body(d, 20, 900, 72, { dmg: 28, reach: 10 }); add(d, ['kw-inflict', { status: 'pinned', time: 1.5, how: 'blow', cd: 2 }], ['kw-vs', { reads: ['held'], mult: 2, how: 'blow' }]); d.quips = ['Sssqueeze', 'Mine', 'Closer']; }),
    mino_gorer: F('mino_brazen', 'Brazen bull', 'Bronze, and red-hot: whoever hits me burns, and so does whoever I hit.', 'big charging airborne fall down fire metal', 'wall',
      d => { body(d, 28, 1800, 68, { dmg: 52, reach: 10, inflict: ['burn', 3], el: 'fire' }); d.armor = 4; d.immune = d.immune.concat(['burn']); add(d, ['kw-touch', { status: 'burn', time: 3 }]); d.quips = ['MROOOO', '*hiss of steam*', 'CLANG']; }),
    mino_axe: F('mino_lord', 'Maze-lord', 'Every few seconds the living near me lose their way and wander off.', 'big wall afraid', 'wall down',
      d => { body(d, 28, 2100, 60, { dmg: 62 }); add(d, ['kw-pulse', { status: 'fear', time: 1.8, R: 105, cd: 6, living: true, cry: 'LOST', color: '#8a1c1c' }]); d.quips = ['Lost?', 'This way. No.', 'MROOO']; }),
    cerb_fire: F('cerb_three', 'Hellmouth', 'Fire from one head, and the other two bite poison and frost.', 'big fire poison cold', '',
      d => { body(d, 30, 2000, 92, { dmg: 32, reach: 12, inflict: ['poison', 4] }); add(d, ['kw-inflict', { status: 'chill', time: 3, how: 'blow' }]); swap(d, 'kw-firebreath', { range: 110, dmg: 10, cd: 3 }); d.quips = ['GRRR', 'HSSS', 'FWOOSH']; }),
    cerb_bay: F('cerb_warden', 'Warden of the dead', 'Nothing rises near me, and every death near me heals me.', 'big held afraid rallied', 'kill undead',
      d => { body(d, 30, 2600, 78, { dmg: 34, reach: 12 }); d.armor = 3; add(d, ['kw-souls', { R: 170, heal: 40 }], ['hallow', { radius: 170 }]); d.quips = ['GRRR', 'Stay down', 'AROOO']; }),
    dryad_grove: F('dryad_treant', 'Treant', 'A walking oak: my blows root whoever they land on.', 'held bleed big', 'fire',
      d => { body(d, 26, 1100, 34, null); d.attack = { type: 'melee', dmg: 38, cd: 1.2, reach: 10, knock: 120, splash: 28, maxHits: 4, sweep: true }; d.weapon = null; add(d, ['kw-inflict', { status: 'rooted', time: 2, how: 'blow', cd: 1.5 }]); d.quips = ['Hoom', '*creak*', 'Do not be hasty']; }),
    dryad_spore: F('dryad_may', 'May queen', 'A friend who falls near me is caught by my roots and gets back up, one every few seconds.', 'held air rallied', 'fire kill',
      d => { d.hp = 320; add(d, ['kw-miracle', { R: 150, hp: 0.6, cd: 6 }]); d.quips = ['Up you get', 'Not yet, dear', 'Bloom']; }),
    garg_maker: F('garg_cathedral', 'Cathedral beast', 'Huge, and every few seconds my wings knock everyone near me flat.', 'stone flying hidden down wall big', '',
      d => { body(d, 22, 800, 0, { dmg: 38, reach: 10 }); d.armor = 5; awake(d, a => { a.speed = 80; add(a, ['kw-inflict', { status: 'stun', time: 1.2, how: 'blow', cd: 3.5 }], ['kw-stonekill', {}], ['kw-pulse', { status: 'stun', time: 1, R: 62, cd: 6, push: 200, cry: 'WHUMP', color: '#9a9aa6' }]); }); }),
    garg_spout: F('garg_storm', 'Storm-drain', 'My water carries lightning: every few seconds it runs through every wet enemy near me.', 'stone flying hidden shield wet shock', 'wet',
      d => { d.hp = 460; awake(d, a => { a.speed = 110; a.attack = Object.assign({}, FO.units.waterwizard ? FO.units.waterwizard.attack : a.attack, { dmg: 3.6, range: 130 }); add(a, ['kw-thunder', { cd: 3.5, R: 200, dmg: 26 }]); }); }),
  });
  // ---- crypt ----
  const PILE = TREES.skeleton ? 'skel_pile' : 'skeleton';
  tree('crypt', ['Does not move. A skeleton climbs out every three seconds, twenty in all.', 'undead crowded', ''],
    F('crypt_ossuary', 'Ossuary', 'Bone-piles climb out: knocked down, they get back up.', 'undead crowded', '',
      d => { d.hp = 460; swap(d, 'spawner', { into: PILE, every: 3.5, max: 20 }); }),
    F('crypt_catacomb', 'Catacomb', 'Every living thing that dies near me, on either side, is one more to climb out.', 'undead crowded', 'kill',
      d => { d.hp = 600; add(d, ['kw-bury', { R: 200 }]); }),
    F('crypt_vault', 'Sealed vault', 'Thick cold stone: enemies near me are chilled to the bone.', 'undead crowded cold', '',
      d => { d.hp = 800; d.armor = 6; add(d, ['kw-aura', { status: 'chill', R: 85, who: 'enemies', every: 0.5 }]); }),
    F('crypt_pit', 'Plague-pit', 'Zombies climb out of me, not skeletons.', 'undead crowded cold', 'kill',
      d => { d.hp = 900; swap(d, 'spawner', { into: 'zombie', every: 9, max: 5 }); }));
  // ---- siren ----
  tree('siren', ['Sits still and sings: the living who hear lower their guard and walk to her.', 'held exposed', 'water'],
    F('siren_lorelei', 'Lorelei', 'Whoever reaches me is dazed by a kiss.', 'held exposed down', 'water',
      d => { d.hp = 220; swap(d, 'sings', { radius: FO.flags.picks !== false ? 550 : 270 }); add(d, ['kw-pulse', { status: 'stun', time: 1.5, R: 44, cd: 3, living: true, color: '#e86a9a', cry: 'mwah' }]); d.quips = ['Closer', 'Mwah', '♪']; }),
    F('siren_drowner', 'Drowner', 'The ground round me floods: I am always by the water, and they arrive soaked.', 'held exposed down wet water', 'water',
      d => { d.hp = 300; add(d, ['kw-flood', { R: 46 }]); d.quips = ['Come in', 'The water is lovely', '♪']; }),
    F('siren_muse', 'Muse', 'My song carries across the whole field: while one of us sings, every friend is roused.', 'held exposed rallied', 'water',
      d => { d.hp = 200; add(d, ['kw-anthem', { give: ['roused'] }]); d.quips = ['For you', 'La la laaa', '♪']; }),
    F('siren_war', 'War-singer', 'And while we sing, they heal with every blow they land.', 'held exposed rallied', 'water',
      d => { d.hp = 280; swap(d, 'kw-anthem', { give: ['roused', 'bloodsong'] }); d.quips = ['Sing with me', 'Onward', '♫']; }));
  // ---- doppelganger ----
  tree('doppelganger', ['When the battle starts it becomes a copy of the most expensive enemy worth 300 or less.', 'hidden', ''],
    F('dop_mirror', 'Mirror-image', 'I copy an enemy worth up to 500.', 'hidden', 'big',
      d => { d.hp = 110; swap(d, 'mimic', { max: 500 }); d.quips = ['Who, me?', 'Snap', 'After you']; }),
    F('dop_double', 'Double', 'And my copy arrives as two.', 'hidden crowded', 'big',
      d => { d.hp = 130; swap(d, 'mimic', { n: 2 }); d.quips = ['We’ve met', 'Twice', 'Snap, snap']; }),
    F('dop_under', 'Understudy', 'I copy my most valuable friend instead, worth up to 400.', 'hidden', 'big',
      d => { d.hp = 110; swap(d, 'mimic', { friend: 1, max: 400 }); d.quips = ['I know the part', 'Ready', 'Break a leg']; }),
    F('dop_stand', 'Stand-in', 'And I take half of every blow meant for the one I copied.', 'hidden shield', 'big',
      d => { d.hp = 130; swap(d, 'mimic', { guard: 1, max: 500 }); d.quips = ['Hit me instead', 'I know the part', 'Ready']; }));
  // ---- hydra ----  (the hatchling is the platoon; the old Hydra is the first step of one branch, as the old Dragon is)
  if (FO.units.hydra) {
    FO.defineUnit({ id: 'hydraling', name: 'Hydra hatchling', category: 'myths', icon: '🐍', cost: 150, immune: ['fear'], swims: 1.2,
      desc: 'two heads, two bites. A big blow takes one off and two grow back, unless it is burning',
      r: 18, hp: 850, speed: 52, armor: 1, attack: { type: 'melee', dmg: 26, cd: 0.9, reach: 8, knock: 40 }, traits: [['heads', { n: 2, max: 4, cut: 45, grow: 0.1 }]], quips: ['Hss', 'hss'] });
    tree('hydraling', ['Two heads, two bites. A big blow takes one off and two grow back, unless it is burning.', 'big', 'fire'],
      [fold('hydra', 'Hydra', 'Three heads, three bites, and room for nine.', 'big', 'fire'),
       F('hydra_great', 'Great hydra', 'Five heads to begin with, and room for twelve.', 'big crowded', 'fire',
         d => { body(d, 40, 5200, 44, { dmg: 46, reach: 16, knock: 110 }); d.armor = 4; swap(d, 'heads', { n: 5, max: 12, cut: 70, grow: 0.06 }); d.quips = ['Hsss', 'Hsss', 'Hsss', 'Hsss', 'Hsss']; })],
      [F('hydra_venom', 'Venom hydra', 'Three heads, and every bite is poison.', 'big poison', 'fire',
         d => { body(d, 30, 2400, 48, { dmg: 34, reach: 13, knock: 70, inflict: ['poison', 4] }); d.armor = 2; swap(d, 'heads', { n: 3, max: 6, cut: 55 }); d.quips = ['Hsss', 'Ssssp', 'Hsss']; }),
       F('hydra_fire', 'Fire hydra', 'Fire cannot sear my stumps, and one of my heads breathes it.', 'big poison fire', '',
         d => { body(d, 36, 3000, 46, { dmg: 40, reach: 14, knock: 90 }); d.armor = 3; d.immune = d.immune.concat(['burn']); swap(d, 'heads', { n: 4, max: 9, cut: 60, fireproof: 1 }); add(d, ['kw-firebreath', { cd: 3.5, time: 0.8, range: 110, dmg: 7 }]); d.quips = ['Hsss', 'FWOOSH', 'Hsss']; })]);
    Object.assign(EVO3, {
      hydra_great: F('hydra_undying', 'Undying hydra', 'One head cannot die: killed, I get back up with all my heads.', 'big crowded', 'fire last-stand',
        d => { body(d, 44, 6800, 44, { dmg: 54 }); d.armor = 5; add(d, ['kw-grudge', { n: 1, hp: 0.6, dmg: 0.2 }]); d.quips = ['Hsss', 'Still here', 'Hsss']; }),
      hydra_fire: F('hydra_hell', 'Hell-hydra', 'Every head breathes at once: a ring of fire round me every few seconds.', 'big poison fire blast', '',
        d => { body(d, 44, 4200, 46, { dmg: 48, reach: 16 }); d.armor = 4; swap(d, 'kw-firebreath', { range: 125, dmg: 9, cd: 3 }); add(d, ['kw-pulse', { status: 'burn', time: 3, R: 85, cd: 5, dmg: 14, color: '#ff7a1a', cry: 'FWOOSH' }]); d.quips = ['FWOOSH', 'Hsss', 'FWOOSH']; }),
    });
  }
  // ---- worm ----  (a grub is the platoon; the Giant worm is the last step of one branch)
  if (FO.units.worm) {
    FO.defineUnit({ id: 'grub', name: 'Sand-grub', category: 'myths', icon: '🪱', cost: 140, immune: ['blurry'],
      desc: 'tunnels under the field and comes up under them. Small, for a worm',
      r: 16, hp: 600, speed: 92, ai: 'burrower', noFeet: true, ground: 'hole', attack: { type: 'melee', dmg: 28, cd: 1.0, reach: 6, knock: 80 }, traits: [['devour', { maxR: 9, heal: 10, maxEat: 2 }]], quips: ['*scritch*', '*rumble*'] });
    tree('grub', ['Tunnels under the field and comes up under them. Swallows anything tiny.', 'big', 'small'],
      F('grub_borer', 'Burrower', 'Bigger, and it swallows anyone small whole.', 'big', 'small',
        d => { body(d, 26, 1800, 100, { dmg: 46, reach: 9, knock: 140 }); swap(d, 'devour', { maxR: 13, heal: 15, maxEat: 3 }); d.quips = ['*rumble*', '*the ground shifts*']; }),
      F('grub_dune', 'Dune worm', 'Everyone near where I come up is thrown off their feet.', 'big down', 'small crowded',
        d => { body(d, 32, 2800, 104, { dmg: 56, reach: 11, knock: 180, splash: 34, maxHits: 5, sweep: true }); swap(d, 'devour', { maxR: 15, maxEat: 6 }); add(d, ['kw-pulse', { status: 'stun', time: 1, R: 60, cd: 5, push: 180, color: '#b08a5a', cry: 'WHUMP' }]); d.quips = ['*the ground trembles*', '*rumble*']; }),
      F('grub_leech', 'Leech', 'Every bite heals me.', 'big', 'small',
        d => { body(d, 22, 1500, 92, { dmg: 38, reach: 8 }); add(d, ['lifesteal', { pct: 0.6 }]); d.quips = ['*slurp*', '*scritch*']; }),
      F('grub_lamprey', 'Lamprey', 'I latch on: whoever I bite is held, bleeding, and I do double to the bleeding.', 'big held bleed', 'small bleed',
        d => { body(d, 28, 2800, 96, { dmg: 46, reach: 10, inflict: ['bleed', 4] }); swap(d, 'devour', { maxR: 13, maxEat: 4 }); add(d, ['kw-inflict', { status: 'pinned', time: 1.5, how: 'blow', cd: 2 }], ['kw-vs', { reads: ['bleed'], mult: 2, how: 'blow' }]); d.quips = ['*slurp*', '*rumble*']; }));
    Object.assign(EVO3, {
      grub_dune: fold('worm', 'Giant worm', 'Huge. It swallows the man-sized whole, and heals with every one.', 'big down', 'small crowded', d => { d.cost = 3200; }),      // (it was 2000, and measured at over twice that; The Worm, the boss, still fields one)
      grub_lamprey: F('grub_maw', 'Maw', 'I swallow anything up to the size of a horse, and every one makes me bigger.', 'big held bleed', 'small bleed kill',
        d => { body(d, 34, 2400, 98, { dmg: 50, reach: 12, knock: 200 }); swap(d, 'devour', { maxR: 19, heal: 50, maxEat: 6 }); add(d, ['kw-feed', { max: 6, hp: 0.08, dmg: 0.05 }]); d.quips = ['*GULP*', '*the ground trembles*']; }),
    });
  }
  Object.assign(EVO3, {
    crypt_catacomb: F('crypt_mausoleum', 'Mausoleum', 'Every fifth to climb out is a Bone-giant.', 'undead crowded big', 'kill',
      d => { body(d, 26, 1200, 0, null); d.armor = 5; swap(d, 'spawner', { max: 26, nth: [5, 'skel_giant', 3] }); }),
    crypt_pit: F('crypt_charnel', 'Charnel-house', 'They climb out sooner, and whoever dies near me is one more to come.', 'undead crowded cold', 'kill',
      d => { body(d, 26, 1400, 0, null); swap(d, 'spawner', { every: 7, max: 7 }); add(d, ['kw-bury', { R: 200 }]); }),
    siren_drowner: F('siren_tide', 'Tide-caller', 'Every verse ends in a wave: everyone it reaches is thrown back, soaked and off their feet.', 'held exposed down wet water', 'water',
      d => { d.hp = 420; add(d, ['kw-tide', { R: 120, dmg: 8, push: 240, time: 0.8 }]); d.quips = ['And... crash', 'Come in', '♪']; }),
    siren_war: F('siren_diva', 'Diva', 'Every verse ends on my high note: every enemy shooter on the field is stunned.', 'held exposed rallied down', 'water backline',
      d => { d.hp = 400; swap(d, 'kw-anthem', { note: 1.6 }); d.quips = ['Mi mi MIII', 'Bravo, me', '♫']; }),
    dop_double: F('dop_legion', 'Changeling', 'I copy anything worth up to 1,000, twice over.', 'hidden crowded', 'big',
      d => { d.hp = 160; swap(d, 'mimic', { max: 1000 }); d.quips = ['Which one is real?', 'Both', 'Neither']; }),
    dop_stand: F('dop_body', 'Body double', 'I copy a friend worth up to 800, and still take half its blows.', 'hidden shield', 'big',
      d => { d.hp = 160; swap(d, 'mimic', { max: 800 }); d.quips = ['Not the face', 'I am him', 'Hit me instead']; }),
  });
}
if (FO.flags.evo3 !== false) for (const b in TREES) for (const k in TREES[b]) { const last = TREES[b][k][TREES[b][k].length - 1], f = last && EVO3[last.id]; if (f) TREES[b][k].push(f); }

/* =====================================================================
   BUILDING THEM
   ===================================================================== */
const COST = [1, 1.4, 1.85, 2.4];      // (a step with no measured price: 1.4 times its base, a second step 1.85)
// What each step costs, from what the lab measured it to be worth against its base (lab/gen/treeprice.py)
// The third steps (FO.flags.evo3) are priced by hand from the lab: the second step's price times how much more the third is
// worth, both measured at a like cost (lab/results/trees/re3-, re3p-; beasts/fix5-), and never under a tenth more. The payoff
// steps (Silverback, Toppler, Testudo, Lodestone, Champion) are no stronger alone, by design.
// The banshee's, mummy's and valkyrie's steps are their base's price times the worth ratio (lab/results/myths/m1- to m3-); the valkyrie's
// raising line is a support the lab reads badly, so it sits near the floor (a quarter more a step).
// The dragon's tree (drg_*, and the old 'dragon' as its fire second step: 1110 there) is priced at its measured worth, one dragon a platoon (lab/results/dragon/e2- to e4-: calibrate.py worth --budget 300, fielded near that cost).
// PRICES (lab/gen/treeprice.py --write)
const PRICES = { bee_gym: 6, bee_killer: 5, monkey_chimp: 50, monkey_baboon: 46, cub_lioness: 46, cub_tiger: 41, snake_viper: 12, snake_python: 18, lizard_caiman: 46, lizard_frill: 23, tadpole_dart: 17, mouse_rat: 3, mouse_bat: 3, hog_porcupine: 21, hog_armadillo: 27, skunk_stinker: 65, skunk_badger: 40, boar_warthog: 59, bee_queen: 28, monkey_mandrill: 66, cub_sabre: 107, snake_cobra: 20, snake_anaconda: 44, lizard_komodo: 92, frog_bull: 80, tadpole_toad: 25, mouse_ratking: 24, mouse_vampbat: 8, hog_quill: 36, hog_glypto: 114, skunk_bigstink: 101, skunk_honey: 83, rhino_woolly: 299, boar_warpig: 94, bearer_drummer: 85, bearer_oath: 250, bearer_black: 100, bearer_skulls: 305, shield_pavise: 30, shield_mirror: 36, shield_basher: 51, shield_spiked: 87, archer_marksman: 88, medic_prophet: 185, medic_messiah: 205, medic_herbal: 80, medic_surgeon: 95, alch_firebrand: 55, alch_acid: 50, alch_napalm: 59, alch_gas: 66, archer_hook: 32, firearcher_flare: 26, archer_skeet: 32, crossbow_arbalest: 91, bomber_potato: 67, bomber_chain: 67, bomber_tunnel: 49, grenadier_shrapnel: 50, catapult_trebuchet: 337, catapult_flinger: 337, catapult_shaker: 530, catapult_circus: 423, gob_glue: 7, gob_underdog: 9, gob_flytrap: 9, gob_giantkiller: 10, golem_quake: 191, golem_kiln: 184, golem_magnet: 191, golem_lava: 226, harpy_snatcher: 67, harpy_gale: 37, harpy_roc: 85, harpy_storm: 110, knight_paladin: 62, lancer_picador: 60, knight_templar: 64, necro_lord: 60, necro_souls: 82, necro_lich: 78, necro_banshee: 109, ninja_smoke: 57, ninja_poison: 30, ninja_plague: 30, ogre_glutton: 609, ogre_hurler: 699, ogre_bully: 667, ogre_juggler: 699, peasant_torch: 11, peasant_mudlark: 9, peasant_arson: 13, peasant_bogman: 10, builder_engineer: 8, pike_halberd: 16, pike_impaler: 16, hoplite_phalanx: 28, netter_retiarius: 44, skel_pile: 8, skel_thrower: 8, skel_wall: 14, skel_marrow: 17, snow_blizzard: 36, snow_slush: 32, snow_avalanche: 45, snow_icebound: 35, troll_stone: 193, troll_rain: 180, troll_bridge: 251, troll_bog: 222, viking_berserker: 49, viking_jarl: 59, viking_seawolf: 52, wolf_howler: 96, wolf_scent: 149, wolf_alpha: 112, wolf_maneater: 203, witch_frog: 31, witch_piper: 30, witch_plague: 31, witch_choir: 30, waterwizard_thunder: 80, frostwizard_glacier: 77, firewizard_wildfire: 42, airwizard_cyclone: 312, catapult_warwolf: 826, catapult_finale: 465, harpy_griffin: 123, harpy_tempest: 130, pike_dread: 18, hoplite_testudo: 31, netter_dragnet: 53, waterwizard_maelstrom: 88, frostwizard_iceage: 92, firewizard_phoenix: 75, airwizard_tornado: 398, golem_lodestone: 210, golem_volcano: 351, gob_sticky: 11, gob_toppler: 12, lancer_champion: 68, knight_warden: 79, firearcher_firerain: 35, archer_harpoon: 58, crossbow_ballista: 100, archer_deadeye: 150, rhino_mammoth: 505, boar_razorback: 113, gorilla_silverback: 165, monkey_drill: 75, peasant_wicker: 21, peasant_slinger: 18, builder_garrison: 17, viking_skald: 77, viking_frost: 88, assassin_phantom: 72, ninja_miasma: 33, alch_firestorm: 106, alch_doctor: 80, bomber_cracker: 74, bomber_mines: 54, grenadier_mortar: 56, skel_giant: 27, skel_lancer: 26, ogre_stomper: 734, ogre_boulder: 914, troll_flood: 393, troll_moss: 266, witch_crone: 35, witch_maestro: 56, necro_king: 86, necro_reaper: 120, snow_roller: 73, snow_permafrost: 45, shield_aegis: 45, shield_ram: 96, medic_hospital: 120, bearer_eagle: 450, bearer_doom: 335, wolf_moonmad: 128, wolf_lycan: 365, chadbee_hemoth: 87, bee_hive: 46, lion_nemean: 212, cub_manticore: 118, snake_basilisk: 29, snake_titan: 122, gator_terror: 202, lizard_drake: 188, frog_devil: 122, tadpole_gasbag: 31, mouse_capybara: 78, mouse_vampire: 13, hog_thornback: 45, hog_ankylo: 219, skunk_reek: 169, skunk_dire: 161, drg_scorcher: 358, drg_frostling: 317, drg_spark: 364, drg_hoarder: 371, drg_ice: 1205, drg_storm: 1285, drg_gold: 1323, drg_comet: 2457, drg_blizzard: 2440, drg_thunder: 2631, drg_gilder: 2606, bansh_shrieker: 67, bansh_knell: 116, bansh_queen: 184, bansh_omen: 61, bansh_grave: 73, bansh_pale: 100, mummy_accursed: 113, mummy_scarab: 207, mummy_pharaoh: 371, mummy_embalmed: 76, mummy_heartless: 150, mummy_tomb: 276, valk_maiden: 77, valk_chooser: 143, valk_queen: 188, valk_diver: 111, valk_reaver: 184, valk_sun: 377 };
// /PRICES
// A fighter's ledger. Some of what a rule "reads" is not something a friend can give it: WEAK is what hurts it (a troll and
// fire), STOPS what it shrugs off or puts out (a shield and shots). With FO.flags.weakness those leave `reads` (so they are
// no longer a "works with" link) and get badges of their own (js/ui.js). ?weakness=off: all three are "uses", as before.
const WEAK = { hydraling: 'fire', hydra: 'fire', hydra_great: 'fire', hydra_venom: 'fire', hydra_undying: 'fire', dryad: 'fire', dryad_briar: 'fire', dryad_grove: 'fire', dryad_treant: 'fire', dryad_blossom: 'fire', dryad_spore: 'fire', dryad_may: 'fire', troll: 'fire', golem: 'wet cold', mummy: 'fire', goblin: 'afraid', skel_pile: 'fire cold', troll_stone: 'cold', golem_lava: 'water' };
const STOPS = { waterwizard: 'fire', troll_rain: 'fire', peasant_arson: 'fire', knight_templar: 'fire poison hexed', alch_doctor: 'poison', airwizard: 'shot', harpy_gale: 'shot air',
  shielder: 'shot', shield_pavise: 'shot blast', shield_mirror: 'shot', shield_aegis: 'shot', hoplite_phalanx: 'shot blast', hoplite_testudo: 'shot', knight_paladin: 'shot blast',
  troll_stone: 'shot blast fall', golem_lodestone: 'shot', necro_lich: 'shot', necro_king: 'shot', lion_nemean: 'shot', hog_armadillo: 'shot blast', hog_glypto: 'shot blast', hog_ankylo: 'shot blast', mummy_embalmed: 'shot' };
function ledger(id, w, r) {
  const L = x => (x || '').split(' ').filter(Boolean), k = { writes: L(w), reads: L(r), weak: [], stops: [] };
  if (FO.flags.weakness === false) return k;
  k.weak = L(WEAK[id]).filter(x => k.reads.includes(x)); k.stops = L(STOPS[id]).filter(x => k.reads.includes(x));
  k.reads = k.reads.filter(x => !k.weak.includes(x) && !k.stops.includes(x));
  return k;
}
// steps2: four third steps were worth no more than the step before; with their new rules they are, and cost it (lab/results/cal/d*-, lab/reports/calibration.md)
// mythtrees2: priced from lab/results/myth2/ (worth, twice; the sirens as supports; the doppelgängers by judgment: they are worth what they copy)
Object.assign(PRICES, { zombie_ghoul: 62, zombie_plague: 76, zombie_zero: 147, zombie_bloat: 53, zombie_abom: 145, zombie_heap: 360, vamp_wing: 72, vamp_mist: 130, vamp_terror: 340, vamp_drinker: 75, vamp_count: 160, vamp_lord: 290, ghost_possessor: 57, ghost_puppet: 95, ghost_thief: 150, ghost_wraith: 51, ghost_spectre: 100, ghost_dread: 165, imp_cinder: 19, imp_hellion: 31, imp_fiend: 75, imp_gremlin: 20, imp_trick: 28, imp_devil: 50, slime_ooze: 40, slime_engulf: 110, slime_mother: 215, slime_acid: 50, slime_tar: 56, slime_pitch: 105, medusa_gazer: 200, medusa_gorgon: 270, medusa_queen: 430, medusa_viper: 250, medusa_nest: 360, medusa_lamia: 465, mino_bull: 150, mino_gorer: 245, mino_brazen: 570, mino_keeper: 150, mino_axe: 310, mino_lord: 470, cerb_hound: 250, cerb_fire: 545, cerb_three: 820, cerb_gate: 225, cerb_bay: 300, cerb_warden: 520, dryad_briar: 105, dryad_grove: 250, dryad_treant: 380, dryad_blossom: 135, dryad_spore: 150, dryad_may: 175, garg_grotesque: 80, garg_maker: 128, garg_cathedral: 260, garg_vigil: 58, garg_spout: 84, garg_storm: 165, crypt_ossuary: 96, crypt_catacomb: 108, crypt_mausoleum: 225, crypt_vault: 92, crypt_pit: 310, crypt_charnel: 440, siren_lorelei: 46, siren_drowner: 72, siren_tide: 200, siren_muse: 46, siren_war: 75, siren_diva: 100, dop_mirror: 90, dop_double: 180, dop_legion: 350, dop_under: 80, dop_stand: 120, dop_body: 200, hydra_great: 1170, hydra_undying: 2200, hydra_venom: 450, hydra_fire: 1400, hydra_hell: 2800, grub_borer: 450, grub_dune: 1700, grub_leech: 410, grub_lamprey: 1300, grub_maw: 2900 });
if (FO.flags.steps2) Object.assign(PRICES, { crossbow_ballista: 105, necro_king: 100, medic_messiah: 220, medic_hospital: 190 });
FO.trees = {};
function copyDef(src, id) {
  const d = Object.assign({}, src, { id, attack: Object.assign({}, src.attack), immune: (src.immune || []).slice(), traits: (src.traits || []).map(t => ({ id: t.id, p: t.p })) });
  for (const f in d) if (f[0] === '_') delete d[f];
  delete d.mass; delete d.descRework; delete d.desc0; delete d.formOf; delete d.hidden;
  return d;
}
// A step drawn on its own (js/content/evo/<base>.js) wears that drawing instead of its parent's with marks. Its weapon is
// its own if the drawing has a weapon key (null: none), else whatever the parent's was after the step's change.
function ownArt(d, id) {
  const own = FO.art && FO.art[id]; if (!own || !own.body) return false;
  d.art = { body: own.body, blink: own.blink, weapon: 'weapon' in own ? own.weapon : d.art && d.art.weapon };
  return true;
}
function artOf(id) { const a = FO.art && FO.art[id] || FO.units[id] && FO.units[id].art; return a ? Object.assign({}, a) : null; }
function build(base, branch, tier, f, parentId) {
  const bd = FO.units[base]; if (!bd) return null;
  const info = { base, branch, tier, from: parentId };
  if (f.fold) {
    const d = FO.units[f.id]; if (!d) return null;
    if (f.change) { const c = copyDef(d, d.id); c.mass = d.mass; c.hidden = d.hidden; f.change(c); c.traits = c.traits.map(t => [t.id, t.p]); FO.defineUnit(c); }
    const u = FO.units[f.id];
    u.variantOf = base; u.tree = info; u.rule = f.rule; u.kw = ledger(f.id, f.writes, f.reads);
    return u.id;
  }
  const p = FO.units[parentId];
  const d = copyDef(p, f.id);
  const art = artOf(parentId), mk = marksOf(f, parentId);
  d.art = art ? { body: dress(art.body, mk, tier), blink: art.blink ? dress(art.blink, mk, tier) : undefined, weapon: art.weapon } : undefined;
  d.artFrom = undefined;
  d.name = f.name; d.plural = f.name.replace(/man$/, 'men').replace(/(s|sh|ch|x)$/, '$1e').replace(/([^e])$/, '$1') + (/men$/.test(f.name.replace(/man$/, 'men')) ? '' : 's'); d.desc = f.rule; d.rule = f.rule; d.variantOf = base; d.tree = info;
  d.kw = ledger(f.id, f.writes, f.reads);
  d.cost = PRICES[f.id] || Math.max(Math.round(p.cost * 1.25) + (p.cost < 8 ? 1 : 0), Math.round(bd.cost * COST[tier]));
  d.quips = p.quips;
  if (f.change) f.change(d);
  // copyDef discards radius-derived mass. A retained shield also has a
  // planted weight for crowd pressure, independent of its bearer's size.
  if (FO.flags.coherence && d.mass == null && d.r === p.r && d.traits.some(t => t.id === 'shield')) d.mass = p.mass;
  ownArt(d, f.id);
  if (d.art && d.art.weapon === null) delete d.art.weapon;
  d.traits = d.traits.map(t => [t.id, t.p]);
  FO.defineUnit(d);
  return d.id;
}
function buildWolf(id, parentId) {      // a werewolf form changes into its own beast
  const beast0 = FO.units[(FO.units[parentId].traits.find(t => t.id === 'evolve') || { p: {} }).p.into || 'werewolf_beast'];
  const bd = copyDef(beast0, id + '_beast'); bd.hidden = true; bd.variantOf = undefined; bd.name = FO.units[id].name; bd.formOf = id;
  bd.traits = bd.traits.map(t => [t.id, t.p]); bd.traits = bd.traits.map(t => ({ id: t[0], p: t[1] }));
  WOLF[id](bd);
  bd.traits = bd.traits.map(t => [t.id, t.p]);
  const art = artOf(beast0.id) || {}, mk = marksOf(findForm(id), parentId), tier = FO.units[id].tree.tier;
  bd.art = art.body ? { body: dress(art.body, mk, tier), blink: art.blink ? dress(art.blink, mk, tier) : undefined, weapon: art.weapon } : undefined;
  ownArt(bd, bd.id);
  FO.defineUnit(bd);
  const u = FO.units[id];
  u.traits = u.traits.map(t => t.id === 'evolve' ? { id: 'evolve', p: Object.assign({}, t.p, { into: bd.id }) } : t);
  if (id === 'wolf_alpha') u.traits.push({ id: 'kw-pack-change', p: {} });
}
// a second step's marks, less the ones its first step already drew
const marksOf = (f, parentId) => { const pf = findForm(parentId), pm = pf && pf.marks; return pm && f.marks.startsWith(pm) ? f.marks.slice(pm.length) : f.marks; };
const findForm = id => { for (const b in TREES) for (const k in TREES[b]) for (const f of TREES[b][k]) if (f.id === id) return f; return null; };

// The alchemist was a kind of bomber; now it has a tree of its own.
if (FO.units.alchemist) FO.units.alchemist.variantOf = undefined;
// ...and the standard bearer was a kind of healer: it carries a flag, not bandages, so it stands on its own.
if (FO.units.bearer) FO.units.bearer.variantOf = undefined;
// The sniper is now the archer's Marksman (kept, hidden, for old scenarios and saves)
if (FO.units.sniper) FO.units.sniper.hidden = true;
// Fighters with no tree still say what they do, in the same badges (writes, reads)
for (const [id, w, r] of [['banshee', 'afraid', ''], ['bearer', 'rallied', ''], ['mummy', 'undead', 'kill'], ['valkyrie', 'flying', '']])
  if (FO.units[id] && !FO.units[id].kw) FO.units[id].kw = ledger(id, w, r);
for (const base in TREES) {
  const bd = FO.units[base]; if (!bd) continue;
  const [rule, w, r] = KWB[base];
  bd.rule = rule; bd.kw = ledger(base, w, r); bd.tree = { base, tier: 0 };
  const t = FO.trees[base] = { base, branches: Object.keys(TREES[base]) };
  for (const k of t.branches) {
    const ids = []; let from = base;
    TREES[base][k].forEach((f, i) => { const id = from && build(base, k, i + 1, f, from); ids.push(id); from = id; });
    t[k] = ids;
    if (base === 'werewolf') { buildWolf(ids[0], base); buildWolf(ids[1], ids[0]); if (ids[2]) buildWolf(ids[2], ids[1]); }
  }
}
for (const fn of POST) fn();
// Alpha: when it changes, so does every werewolf near it
FO.on('raise', u => {
  if (!u || !u.def || u.def.id !== 'wolf_alpha_beast' || !running()) return;
  for (const o of world.units) {
    if (!o.alive || o === u || o.side !== u.side || dist(o, u) > 220) continue;
    const ev = o.def.traits.find(t => t.id === 'evolve'); if (!ev || !(o.def.id === 'werewolf' || o.def.tree && o.def.tree.base === 'werewolf')) continue;
    o.ts.age = 99;      // (its own evolve trait changes it on its next step)
  }
});
// Names of everything on a tree's path (for the info panel): base, step 1, step 2
FO.treePath = def => { const out = []; let d = def; while (d && d.tree && d.tree.tier > 0) { out.unshift(d); d = FO.units[d.tree.from]; } if (d) out.unshift(d); return out; };
FO.treeChildren = id => { const d = FO.units[id]; if (!d || !d.tree) return []; const t = FO.trees[d.tree.base]; if (!t) return []; if (d.tree.tier === 0) return t.branches.map(k => t[k][0]).filter(Boolean); return [t[d.tree.branch][d.tree.tier]].filter(Boolean); };
})();
