/* =====================================================================
   BANNERFOLK · relics   (FO.flags.relics, ?relics=off)
   A relic is one rule for the whole army that lasts the run. Most of them join two of the shared states (js/keywords.js):
   with Salt, whatever your army knocks down also bleeds, so everything that knocks down now feeds everything that pays
   for bleeding. You hold three at most (FO.run.tune.relicMax); a fourth means dropping one.
   Earned, not bought: beat a hard battle of the road, or the elite, and choose one of three (state.relicOffer).
   state.relics = [id, ...] is what the run holds. FO.relics.test = [id, ...] turns relics on outside a run (tests, the lab).
   Nothing here rolls a die: the lab's seeded fights stay repeatable. This file loads after js/run.js.
   FO.flags.relics2 (?relics2=off): relics come sooner and oftener. A run begins with a choice of three, every market has
   one for gold (FO.run.tune.relicPrice), you hold five (relicMax2), and there are six more of them (v2 in LIST).
   ===================================================================== */
(function () {
'use strict';
if (window.FO.flags.fine) return;
const FO = window.FO, world = FO.world, fx = FO.fx, kw = FO.kw;
const has = (u, id) => FO.hasStatus(u, id);
// FO.flags.even (?even=off), 22 November: every relic measured alone (lab/gen/relics1.py). The Chalice was worth four battles a
// run and the next best two and a half (it now heals by the size of the fallen, so a mob is not a meal); the Hourglass and the Passing bell were worth nothing (six seconds is the walk to the
// enemy; the last five is a battle already won). Read once, as the file loads.
const EV = FO.flags.even !== false;
// icon, name and rule: what you see. from, to: the two states it joins (the lab's bot reads them; the page shows the rule).
const LIST = [
  { id: 'salt', icon: '🧂', name: 'Salt', from: 'down', to: 'bleed', rule: 'Knocked-down enemies bleed.' },
  { id: 'caltrops', icon: '✴️', name: 'Caltrops', from: 'afraid', to: 'down', rule: 'Frightened enemies trip and fall.' },
  { id: 'tinderbox', icon: '🪔', name: 'Tinderbox', from: 'poison', to: 'fire', rule: 'Poisoned enemies catch fire near a flame.' },
  { id: 'kite', icon: '🪁', name: 'Kite', from: 'airborne', to: 'fall', rule: 'Anything thrown or dropped lands twice as hard on enemies.' },
  { id: 'horn', icon: '📯', name: 'War horn', from: 'kill', to: 'rallied', rule: 'Your first knockout each battle rouses your army.' },
  { id: 'whetstone', icon: '🔪', name: 'Whetstone', from: 'bleed', to: 'bleed', rule: 'Bleeding enemies never stop, and bleed twice as fast.' },
  { id: 'candle', icon: '🕯️', name: 'Black candle', from: 'kill', to: 'undead', price: 'heal ½', rule: 'Your first three to fall get up at half health. Healing does half.' },
  { id: 'crown', icon: '👑', name: 'Heavy crown', from: '', to: '', price: '−1 place', gain: '+25%', rule: 'Your army hits 25% harder. One place fewer.' },
  // the second batch (FO.flags.relics2)
  { id: 'shackles', icon: '⛓️', name: 'Shackles', from: 'held', to: '', v2: 1, rule: 'Held enemies take half as much again from your army.' },
  { id: 'frostbite', icon: '❄️', name: 'Frostbite', from: 'cold', to: 'down', v2: 1, rule: 'Chilled enemies freeze solid.' },
  { id: 'venom', icon: '🧪', name: 'Venom', from: 'bleed', to: 'poison', v2: 1, rule: 'Bleeding enemies are poisoned too.' },
  { id: 'skull', icon: '💀', name: 'Death’s head', from: '', to: 'afraid', v2: 1, rule: 'When one of yours falls, enemies near it take fright.' },
  { id: 'bugle', icon: '🎺', name: 'Bugle', from: '', to: 'rallied', v2: 1, rule: 'Your army starts every battle roused.' },
  { id: 'chalice', icon: '🏆', name: 'Chalice', from: 'kill', to: '', v2: 1, rule: EV ? 'A knockout heals whoever made it: a quarter of the fallen’s health.' : 'A knockout heals whoever made it by a quarter.' },
  // the third batch (FO.flags.relics3; Ryan, 21 November: "the variety and quantity of relics is underwhelming still").
  // Kinds the first two did not have. The run itself (the rules for these are in js/run.js, `holds`):
  { id: 'tithe', icon: '🪙', name: 'Tithe', from: '', to: '', v3: 1, rule: 'Every battle you win pays 15 more gold.' },
  { id: 'ledger', icon: '📒', name: 'Ledger', from: '', to: '', v3: 1, rule: 'Evolving costs a quarter less.' },
  { id: 'contract', icon: '📜', name: 'Contract', from: '', to: '', v3: 1, rule: 'Making a platoon bigger costs a third less.' },
  { id: 'spyglass', icon: '🔭', name: 'Spyglass', from: '', to: '', v3: 1, rule: 'Four recruits to choose from, not three.' },
  { id: 'locket', icon: '💟', name: 'Locket', from: '', to: '', v3: 1, rule: 'One more heart, now and for the rest of the run.' },
  // ...the whole army, every battle:
  { id: 'soup', icon: '🍲', name: 'Stone soup', from: '', to: '', v3: 1, rule: 'Your army has a tenth more health.' },
  { id: 'mirror', icon: '🪞', name: 'Mirror shard', from: '', to: '', v3: 1, rule: 'The first blow against each of your fighters does nothing.' },
  { id: 'hourglass', icon: '⏳', name: 'Hourglass', from: '', to: '', v3: 1, rule: EV ? 'For the first twelve seconds of a battle the enemy moves and strikes at half speed.' : 'For the first six seconds of a battle the enemy moves and strikes at half speed.' },
  { id: 'drumbeat', icon: '🥁', name: 'Marching drum', from: '', to: 'rallied', v3: 1, rule: 'Every ten seconds your whole army is roused for three.' },
  { id: 'trophy', icon: '🦌', name: 'Trophy rack', from: 'kill', to: '', v3: 1, rule: 'Each knockout makes your army hit 1% harder for the rest of the battle, up to 30%.' },
  // ...one kind of fighter (something to build an army round):
  { id: 'collar', icon: '🐾', name: 'Collar', from: '', to: '', v3: 1, who: 'beasts', rule: 'Your beasts strike a fifth faster.' },
  { id: 'gravedirt', icon: '⚰️', name: 'Grave dirt', from: 'undead', to: '', v3: 1, who: 'undead', rule: 'Your undead take a quarter less.' },
  { id: 'quiver', icon: '🏹', name: 'Quiver', from: 'shot', to: '', v3: 1, who: 'shooters', rule: 'Your shots do a fifth more.' },
  { id: 'belt', icon: '🥋', name: 'Giant’s belt', from: 'big', to: '', v3: 1, who: 'big', rule: 'Your big fighters have a third more health.' },
  { id: 'antfarm', icon: '🐜', name: 'Ant farm', from: 'small', to: '', v3: 1, who: 'small', rule: 'Your small fighters hit a third harder.' },
  { id: 'bellows', icon: '🔥', name: 'Bellows', from: 'fire', to: '', v3: 1, rule: 'Burning enemies take half again from your army.' },
  // ...a bargain with a price:
  { id: 'glass', icon: '🗡️', name: 'Glass sword', from: '', to: '', v3: 1, price: '−25% health', gain: '+50%', rule: 'Your army hits half again as hard, and has a quarter less health.' },
  { id: 'idol', icon: '🗿', name: 'Cursed idol', from: '', to: '', v3: 1, price: 'enemies +10%', gain: '+30g', rule: 'Every battle you win pays 30 more gold. Every enemy is a tenth bigger.' },
  // ...and a moment in the battle:
  { id: 'feather', icon: '🪶', name: 'Phoenix feather', from: '', to: '', v3: 1, rule: 'Once a battle, the first of yours worth 50 or more to fall gets back up, whole.' },
  { id: 'ribbon', icon: '🎗️', name: 'Martyr’s ribbon', from: '', to: 'rallied', v3: 1, rule: 'When one of yours falls, the friends near it are roused.' },
  { id: 'hook', icon: '🪝', name: 'Butcher’s hook', from: '', to: '', v3: 1, rule: 'An enemy under a fifth of its health falls to any blow from your army. Giants excepted.' },
  { id: 'bell', icon: '🔔', name: 'Passing bell', from: '', to: 'afraid', v3: 1, rule: EV ? 'When half the enemy has fallen, the rest take fright.' : 'When the enemy is down to its last five, they all take fright.' },
];
const BY = {}; for (const a of LIST) BY[a.id] = a;
const NONE = [];
let H = new Set(), B = { t: 0, horn: 0, risen: 0, kills: 0, drum: 10, feather: 0, bell: 0 };
// the third batch's two states: a beast under the Collar, an enemy under the Hourglass
FO.defineStatus('rlpack', { name: 'Collared', color: 'rgba(200,140,60,.12)', rateMul: 1.2 });
FO.defineStatus('rlslow', { name: 'Hourglass', color: 'rgba(200,190,150,.3)', speedMul: 0.5, rateMul: 0.5 });
const isSmall = u => u.def.r <= 11 || kw.is(u, 'small'), isBig = u => u.def.r >= 20, shooter = u => u.def.attack && u.def.attack.type !== 'melee' && u.def.attack.type !== 'heal';
const ME = () => FO.lv.ME;
const run = () => FO.run;
const st = () => (run() && run().state && !run().state.over ? run().state : null);
const flag = () => FO.flags.relics !== false;
const flag2 = () => flag() && FO.flags.relics2 !== false;
const flag3 = () => flag2() && FO.flags.relics3 !== false;
const max = () => (run() && (flag3() ? run().tune.relicMax3 : flag2() ? run().tune.relicMax2 : run().tune.relicMax)) || 3;      // (three, five, or seven with the third batch)
const ids = () => LIST.filter(a => (!a.v2 || flag2()) && (!a.v3 || flag3())).map(a => a.id);
function holding() {
  if (FO.relics.test) return FO.relics.test;
  return flag() && FO.playing && FO.playing.def.run && st() && st().relics || NONE;
}
const credit = (u, id) => { const s = id && u.st.find(x => x.id === id), a = (s && s.src) || u.lastSrc; return a && a.alive && a.team === ME() ? a : null; };
const say = (u, t, c) => fx.text(u.x, u.y - u.def.r * (u.size || 1) - 8, t, c, 13);

FO.on('start', () => { H = new Set(holding()); B = { t: 0, horn: 0, risen: 0, kills: 0, drum: 10, feather: 0, bell: 0 }; B.foe0 = world.units.filter(o => o.alive && o.team !== ME() && !o.def.hidden).length;
  if (H.has('hourglass')) { for (const u of world.units) if (u.alive && u.team !== ME() && !u.untargetable) FO.applyStatus(u, 'rlslow', EV ? 12 : 6, null); } if (H.has('candle')) for (const u of world.units) if (u.team === ME()) u.rlOwn = 1;
  if (H.has('bugle')) for (const u of world.units) if (u.alive && u.team === ME()) FO.applyStatus(u, 'roused', 6, null); });      // (rlOwn: it came to the battle, it was not raised or summoned in it)
FO.on('reset', () => { H = new Set(); });

// The states that turn into other states, looked at four times a second (called by FO.step in js/sim.js).
// The third batch: what a fighter of yours is given when it first appears (so the summoned and the risen get it too), and the drum.
function outfit(me) {
  const soup = H.has('soup'), belt = H.has('belt'), glass = H.has('glass'), collar = H.has('collar');
  if (soup || belt || glass || collar) for (const u of world.units) {
    if (!u.alive || u.team !== me || u.rlFit) continue; u.rlFit = 1;
    const m = (soup ? 1.1 : 1) * (belt && isBig(u) ? 4 / 3 : 1) * (glass ? 0.75 : 1);
    if (m !== 1) { const f = u.hp / u.maxHp; u.maxHp *= m; u.hp = u.maxHp * f; }
    if (collar && u.def.category === 'beasts') FO.applyStatus(u, 'rlpack', 9999, null);
  }
  if (H.has('drumbeat') && world.time >= B.drum) { B.drum = world.time + 10; let n = 0; for (const u of world.units) if (u.alive && u.team === me) { FO.applyStatus(u, 'roused', 3, null); n++; } if (n) fx.text(FO.W / 2, 40, '🥁', '#b8862e', 22); }
}
FO.relicTick = function () {
  if (!H.size || world.time < B.t) return; B.t = world.time + 0.25;
  outfit(ME());
  const salt = H.has('salt'), cal = H.has('caltrops'), tin = H.has('tinderbox'), whet = H.has('whetstone'), frost = H.has('frostbite'), ven = H.has('venom');
  if (!salt && !cal && !tin && !whet && !frost && !ven) return;
  const me = ME(), flames = tin ? world.units.filter(u => u.alive && has(u, 'burn')) : NONE;
  for (const u of world.units) {
    if (!u.alive || u.team === me || u.untargetable) continue;
    if (cal && (u.rlTrip || 0) < world.time && !u.stunned && kw.is(u, 'afraid')) { u.rlTrip = world.time + 4; FO.applyStatus(u, 'stun', 1.2, credit(u, 'fear')); say(u, 'trip', '#7048e8'); }
    if (frost && has(u, 'chill') && !has(u, 'frozen') && world.time >= (u.thawT || 0) && u.def.immune.indexOf('frozen') < 0) { u.thawT = world.time + 5; FO.applyStatus(u, 'frozen', 1.3, credit(u, 'chill')); if (has(u, 'frozen')) say(u, '❄️', '#4dabf7'); }
    if (ven && !has(u, 'poison') && kw.is(u, 'bleed')) { FO.applyStatus(u, 'poison', 4, credit(u, 'bleed')); if (has(u, 'poison')) say(u, '🧪', '#6aa82e'); }
    if (salt && !has(u, 'bleed') && kw.is(u, 'down')) { FO.applyStatus(u, 'bleed', 5, credit(u)); say(u, '🧂', '#c8102e'); }
    if (tin && flames.length && has(u, 'poison') && !has(u, 'burn')) {
      for (const f of flames) if (f !== u && Math.hypot(f.x - u.x, f.y - u.y) < 70 + f.def.r + u.def.r) { FO.applyStatus(u, 'burn', 3, credit(u, 'poison')); if (has(u, 'burn')) { say(u, '🔥', '#ff7a1a'); flames.push(u); } break; }
    }
    if (whet) for (const s of u.st) if (s.id === 'bleed') { if (s.t < 1) s.t = 1; FO.damage(u, 3 * 0.25, s.src, { pure: true, quiet: true, kind: 'bleed' }); break; }      // (a bleed is 3 a second: this is the same again)
  }
};

// Kite and Heavy crown: what a blow is worth.
const dmg0 = FO.damage;
FO.damage = function (t, amount, src, o) {
  if (H.size && t && t.team !== ME() && !(o && o.guarded)) {
    if (o && (o.fall || o.dropped) && H.has('kite')) amount *= 2;
    if (src && src !== t && src.team === ME() && !(o && o.pure) && H.has('crown')) amount *= 1.25;
    if (src && src !== t && src.team === ME() && !(o && o.pure) && H.has('shackles') && kw.is(t, 'held')) amount *= 1.5;
    if (src && src !== t && src.team === ME() && !(o && o.pure)) {      // (the third batch: what your army's blows are worth)
      if (H.has('glass')) amount *= 1.5;
      if (H.has('quiver') && o && o.shot) amount *= 1.2;
      if (H.has('antfarm') && isSmall(src)) amount *= 4 / 3;
      if (H.has('bellows') && has(t, 'burn')) amount *= 1.5;
      if (H.has('trophy') && B.kills) amount *= 1 + Math.min(30, B.kills) / 100;
      if (H.has('hook') && amount > 0 && t.alive && t.def.r < 30 && t.hp < t.maxHp * 0.2) { say(t, '🪝', '#8a1c1c'); FO.kill(t, src); return 0; }
    }
  } else if (H.size && t && t.team === ME() && src && src.team !== ME() && !(o && (o.pure || o.guarded)) && amount > 0) {      // (...and what blows against it are)
    if (H.has('mirror') && !t.rlMirror) { t.rlMirror = 1; say(t, '🪞', '#7fb6d6'); fx.ring(t.x, t.y, t.def.r + 8, '#bfe6f7', 3); return 0; }
    if (H.has('gravedirt') && t.def.undead) amount *= 0.75;
  }
  return dmg0(t, amount, src, o);
};
// Black candle: its price.
const heal0 = FO.heal;
FO.heal = function (t, amount) { return heal0(t, H.size && t && t.team === ME() && H.has('candle') ? amount * 0.5 : amount); };

FO.on('death', (t, src) => {
  if (!H.size) return;
  const me = ME();
  if (t.team !== me && src && src.team === me && !B.horn && H.has('horn')) {
    B.horn = 1;
    for (const u of world.units) if (u.alive && u.team === me) FO.applyStatus(u, 'roused', 7, null);
    if (src.alive) { fx.ring(src.x, src.y, 60, '#f2b600', 3); say(src, '📯', '#f2b600'); }
  }
  if (t.team !== me && src && src.alive && src.team === me && src.hp < src.maxHp && H.has('chalice')) { FO.heal(src, (EV ? Math.min(src.maxHp, t.maxHp) : src.maxHp) * 0.25); say(src, '🏆', '#2f9e44'); }
  if (t.team !== me && src && src.team === me && H.has('trophy') && B.kills < 30) { B.kills++; if (B.kills % 5 === 0 && src.alive) say(src, '🦌 +' + B.kills + '%', '#8a5a2e'); }
  if (t.team !== me && H.has('bell') && !B.bell) {      // (the last five: counted without what cannot be fought)
    const left = world.units.filter(o => o.alive && o.team !== me && !o.def.hidden);
    if (left.length && left.length <= (EV ? Math.max(1, Math.floor((B.foe0 || 10) / 2)) : 5)) { B.bell = 1; for (const o of left) if (!o.untargetable) FO.applyStatus(o, 'fear', 4, null); fx.text(FO.W / 2, 40, '🔔', '#b8862e', 22); }
  }
  if (t.team === me && H.has('ribbon')) { let n = 0; for (const o of world.units) if (o.alive && o.team === me && Math.hypot(o.x - t.x, o.y - t.y) < 90 + o.def.r) { FO.applyStatus(o, 'roused', 4, null); n++; } if (n) fx.ring(t.x, t.y, 90, '#e2574c', 3); }
  if (t.team === me && H.has('feather') && !B.feather && t.def.cost >= 50 && !t.def.hidden && world.units.some(u => u.alive && u.team !== me)) {
    const u = FO.spawn(t.def.id, t.x, t.y, me, { side: t.side });
    if (u) { B.feather = 1; t.rlRisen = 1; u.tag = t.tag; u.rlRisen = 1; u.rlFit = 1; u.maxHp = t.maxHp; u.hp = u.maxHp; u.pop = 0.3; fx.ring(u.x, u.y, u.def.r + 18, '#ff8a2a', 4); say(u, '🪶', '#ff7a1a'); }
  }
  if (t.team === me && H.has('skull')) {      // (an enemy takes fright this way once in six seconds, however many fall beside it)
    let n = 0; for (const o of world.units) if (o.alive && o.team !== me && !o.untargetable && (o.rlFear || -1) < world.time && Math.hypot(o.x - t.x, o.y - t.y) < 90 + o.def.r) { o.rlFear = world.time + 6; FO.applyStatus(o, 'fear', 2, null); n++; }
    if (n) { fx.ring(t.x, t.y, 90, '#3b2a4a', 3); fx.text(t.x, t.y - 14, '💀', '#3b2a4a', 15); }
  }
  if (t.team === me && t.rlOwn && !t.rlRisen && B.risen < 3 && H.has('candle') && world.units.some(u => u.alive && u.team !== me)) {
    const u = FO.spawn(t.def.id, t.x, t.y, me, { side: t.side }); if (!u) return;
    B.risen++; u.tag = t.tag; u.rlRisen = 1;
    if (t.acc) { u.acc = t.acc; u.maxHp = t.maxHp; u.hitMul = t.hitMul; u.size = t.size; }      // (an anomaly gets up as what it was)
    u.hp = Math.max(1, u.maxHp * 0.5); u.pop = 0.25;
    fx.ring(u.x, u.y, u.def.r + 16, '#3b2a4a', 3); say(u, '🕯️', '#3b2a4a');
  }
});

// ---- the run: earning and holding ----
function rng(a) { return () => { a = (a + 0x6D2B79F5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
// Does the army feed this relic? (one for the whole army always does; one that joins two states does if a platoon makes the first)
function fits(id, s) { const a = BY[id]; if (!a.from || a.from === 'kill') return true;
  return s.platoons.some(p => { const d = FO.units[run().unitOf(p)]; return !!(d && d.kw && d.kw.writes.includes(a.from)); }); }
function three(seed, not, s) {      // three to choose from, and at least one of them is of use to the army as it stands
  const r = rng(seed | 0), pool = ids().filter(id => !not.includes(id)), out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
  if (s && out.length === 3 && !out.some(id => fits(id, s))) { const ok = pool.filter(id => fits(id, s)); if (ok.length) out[2] = ok[Math.floor(r() * ok.length)]; }
  return out;
}
// The end of a battle (the run has dealt with the result already): a hard battle or the elite, won, brings relics to choose from.
FO.on('end', r => {
  const s = st(); if (!s || !flag() || !FO.playing || !FO.playing.def.run || !run().last || !run().last.win || run().last.done) return;
  const l = s.log && s.log[s.log.length - 1]; if (!l || !l.win) return;
  const w = run().ACTS[l.k - 1] && run().ACTS[l.k - 1][Math.max(0, l.j)];
  if (!(l.hard || (w && (w.kind === 'elite' || w.kind === 'boss')))) return;      // (a boss that does not end the run: the first act's)
  s.relicOffer = three((s.seed | 0) ^ (l.k * 0x2C1B3C6D) ^ ((s.relics || NONE).length * 0x297A2D39), s.relics || NONE, s);
  if (!s.relicOffer.length) s.relicOffer = null;
  run().save();
});

// A run begins with a choice of three (FO.flags.relics2), so there is something to build round from the first recruit.
FO.on('run', s => { if (s && !s.over && s.platoons && s.platoons.length && flag2() && s.battle === 1 && !s.relics && !s.relicOffer && !(s.log && s.log.length)) { s.relicOffer = three((s.seed | 0) ^ 0x1B873593, NONE, s); run().save(); } });
function add(s, id, drop) {      // into what the run holds; with no room, in place of drop
  const have = s.relics = s.relics || [];
  if (have.length >= max()) { if (!have.includes(drop)) return false; have.splice(have.indexOf(drop), 1); if (drop === 'crown') s.slots = Math.min(run().MAX_SLOTS, s.slots + 1); }
  if (drop === 'locket') s.hearts = Math.max(1, Math.min(s.hearts, run().tune.hearts));
  have.push(id); if (id === 'crown') s.slots = Math.max(1, s.slots - 1); if (id === 'locket') s.hearts = (s.hearts || 0) + 1;
  return true;
}

FO.relics = {
  LIST, BY, test: null, fits: id => !!st() && fits(id, st()),
  get max() { return max(); },
  held: () => (st() && flag() && st().relics) || NONE,
  offer: () => (st() && flag() && st().relicOffer) || null,
  // Take one of the offered relics. With three already, name the one to drop.
  take(id, drop) {
    const s = st(); if (!s || !s.relicOffer || !s.relicOffer.includes(id) || !add(s, id, drop)) return false;
    s.relicOffer = null; run().save(); FO.emit('relic', id, drop || null); return true;
  },
  // The market's relic (FO.flags.relics2): one you do not hold, for gold. { id, price } or null.
  forSale() {
    const s = st(); if (!s || !flag2() || !s.stop || s.stop.kind !== 'market' || s.stop.relicSold || !s.pos) return null;
    if (!s.stop.relic) { const pool = ids().filter(id => !(s.relics || NONE).includes(id)); if (!pool.length) return null;
      s.stop.relic = pool[Math.floor(rng((s.seed | 0) ^ Math.imul(s.pos[0] + 1 + run().act * 16, 0x68E31DA4))() * pool.length)]; run().save(); }
    return (s.relics || NONE).includes(s.stop.relic) ? null : { id: s.stop.relic, price: run().tune.relicPrice || 90 };
  },
  buy(drop) {
    const s = st(), x = FO.relics.forSale(); if (!x || s.gold < x.price || !add(s, x.id, drop)) return false;
    s.gold -= x.price; s.stop.relicSold = 1; run().save(); FO.emit('relic', x.id, drop || null); return true;
  },
  leave() { const s = st(); if (!s || !s.relicOffer) return false; s.relicOffer = null; run().save(); return true; },
};
})();
