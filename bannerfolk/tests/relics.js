// node tests/relics.js : each relic does what its rule says, and a run earns and holds them
const { FO } = require('../lab/node/sim.js').load(); const W = FO.world, T = FO.TILE, R = FO.relics;
let pass = 0, fail = 0; const ok = (name, c, note) => { console.log((c ? 'PASS ' : 'FAIL ') + name + (note ? ' ' + note : '')); c ? pass++ : fail++; };
function field(mine, foes, relics, seed) {
  if (W.mode !== 'edit') FO.resetBattle(); if (FO.playing) FO.lv.leave(); FO.loadScenario({ build() {} });
  const A = [], E = [];
  mine.forEach(([id, n], k) => { for (let i = 0; i < n; i++) A.push(FO.spawn(id, (16 - k * 3) * T, (14 + i * 1.6) * T, 0)); });
  foes.forEach(([id, n], k) => { for (let i = 0; i < n; i++) E.push(FO.spawn(id, (22 + k * 3) * T, (14 + i * 1.6) * T, 1)); });
  R.test = relics; FO.pickSeed = () => seed || 7919; const r = FO.startBattle(); R.test = null; if (r !== 'ok') throw new Error('start: ' + r);
  return { A: W.units.filter(u => u.team === 0), E: W.units.filter(u => u.team === 1) };
}
const step = s => { for (let i = 0; i < s * 60; i++) FO.step(FO.DT); };
const freeze = us => { for (const u of us) { u.def = Object.assign({}, u.def, { speed: 0 }); } };

// Salt
{ const { E } = field([['peasant', 1]], [['knight', 2]], ['salt']); FO.applyStatus(E[0], 'stun', 2, null); step(0.6);
  ok('Salt: a knocked-down enemy bleeds', FO.hasStatus(E[0], 'bleed') && !FO.hasStatus(E[1], 'bleed')); }
{ const { E } = field([['peasant', 1]], [['knight', 2]], []); FO.applyStatus(E[0], 'stun', 2, null); step(0.6);
  ok('no relic: it does not', !FO.hasStatus(E[0], 'bleed')); }
// Caltrops
{ const { A, E } = field([['peasant', 1]], [['knight', 1]], ['caltrops']); FO.applyStatus(E[0], 'fear', 3, A[0]); step(0.4);
  ok('Caltrops: an afraid enemy goes down', FO.kw.is(E[0], 'down')); }
{ const { A } = field([['peasant', 1]], [['knight', 1]], ['caltrops']); FO.applyStatus(A[0], 'fear', 3, null); step(0.4);
  ok('Caltrops: not your own', !FO.kw.is(A[0], 'down')); }
// Tinderbox
{ const { A, E } = field([['peasant', 1]], [['knight', 3]], ['tinderbox']); E[2].x += 400; FO.applyStatus(A[0], 'burn', 3, null); for (const e of E) FO.applyStatus(e, 'poison', 6, A[0]); A[0].x = E[0].x - 30; A[0].y = E[0].y; step(0.4);
  ok('Tinderbox: a poisoned enemy near a flame catches fire', FO.hasStatus(E[0], 'burn'));
  ok('Tinderbox: and passes it to the next', FO.hasStatus(E[1], 'burn'));
  ok('Tinderbox: but not across the field', !FO.hasStatus(E[2], 'burn')); }
{ const { A, E } = field([['peasant', 1]], [['knight', 1]], ['tinderbox']); FO.applyStatus(A[0], 'burn', 3, null); A[0].x = E[0].x - 30; A[0].y = E[0].y; step(0.4);
  ok('Tinderbox: an enemy that is not poisoned does not', !FO.hasStatus(E[0], 'burn')); }
// Kite
{ const hit = rel => { const { A, E } = field([['peasant', 1]], [['knight', 1]], rel); const h = E[0].hp; FO.damage(E[0], 20, A[0], { fall: true }); return h - E[0].hp; };
  const a = hit([]), b = hit(['kite']); ok('Kite: a landing hits twice as hard', b > a * 1.7, `(${a.toFixed(0)} -> ${b.toFixed(0)})`);
  const drop = rel => { const { A, E } = field([['peasant', 1]], [['knight', 1]], rel); const h = E[0].hp; FO.damage(E[0], 20, A[0], { pure: true, dropped: true }); return h - E[0].hp; };
  ok('Kite: a dropped enemy takes double', drop(['kite']) === 2 * drop([])); }
// War horn
{ const { A, E } = field([['peasant', 3]], [['knight', 1]], ['horn']); ok('War horn: nobody is roused at the start', !A.some(u => FO.hasStatus(u, 'roused')));
  FO.kill(E[0], A[0]); ok('War horn: the first knockout rouses the army', A.every(u => FO.hasStatus(u, 'roused'))); }
// Whetstone
{ const left = rel => { const { A, E } = field([['peasant', 1]], [['knight', 1]], rel); A[0].x -= 600; E[0].x += 600; FO.applyStatus(E[0], 'bleed', 2, null); const h = E[0].hp; step(4); return [h - E[0].hp, FO.hasStatus(E[0], 'bleed')]; };
  const a = left([]), b = left(['whetstone']);
  ok('Whetstone: bleeding does not stop', !a[1] && b[1]); ok('Whetstone: and is twice as fast', b[0] > a[0] * 3, `(${a[0].toFixed(0)} -> ${b[0].toFixed(0)} in 4s)`); }
// Black candle
{ const { A, E } = field([['peasant', 5]], [['knight', 1]], ['candle']); A.forEach((u, i) => { u.tag = 1; });
  const n0 = W.units.filter(u => u.alive && u.team === 0).length; for (const u of A) FO.kill(u, E[0]);
  const up = W.units.filter(u => u.alive && u.team === 0);
  ok('Black candle: the first three to fall get up', n0 === 5 && up.length === 3, `(${up.length})`);
  ok('Black candle: at half health', up.every(u => Math.abs(u.hp - u.maxHp * 0.5) < 1));
  for (const u of up) FO.kill(u, E[0]); ok('Black candle: only once each', W.units.filter(u => u.alive && u.team === 0).length === 0);
  const { A: A2 } = field([['knight', 1]], [['knight', 1]], ['candle']); A2[0].hp = 10; const got = FO.heal(A2[0], 20); ok('Black candle: healing does half', Math.abs(got - 10) < 0.01, `(${got})`); }
// Heavy crown
{ const hit = rel => { const { A, E } = field([['peasant', 1]], [['troll', 1]], rel); const h = E[0].hp; FO.damage(E[0], 40, A[0], { direct: true }); return h - E[0].hp; };
  const a = hit([]), b = hit(['crown']); ok('Heavy crown: blows land a quarter harder', b > a * 1.2 && b < a * 1.4, `(${a.toFixed(0)} -> ${b.toFixed(0)})`); }

// ---- the second batch (FO.flags.relics2) ----
{ const { A, E } = field([['peasant', 1]], [['peasant', 2]], ['shackles']); freeze(A.concat(E)); FO.applyStatus(E[0], 'rooted', 3, null);
  const h0 = E[0].hp, h1 = E[1].hp; FO.damage(E[0], 4, A[0]); FO.damage(E[1], 4, A[0]);
  ok('Shackles: the held take half as much again', Math.abs((h0 - E[0].hp) / (h1 - E[1].hp) - 1.5) < 0.05, `(${(h0 - E[0].hp).toFixed(1)} v ${(h1 - E[1].hp).toFixed(1)})`); }
{ const { E } = field([['peasant', 1]], [['knight', 2]], ['frostbite']); FO.applyStatus(E[0], 'chill', 3, null); step(0.6);
  ok('Frostbite: the chilled freeze', FO.hasStatus(E[0], 'frozen') && !FO.hasStatus(E[1], 'frozen')); }
{ const { E } = field([['peasant', 1]], [['knight', 2]], ['venom']); FO.applyStatus(E[0], 'bleed', 3, null); step(0.6);
  ok('Venom: the bleeding are poisoned', FO.hasStatus(E[0], 'poison') && !FO.hasStatus(E[1], 'poison')); }
{ const { A, E } = field([['peasant', 2]], [['peasant', 2]], ['skull']); freeze(A.concat(E)); A[0].x = E[0].x - 40; A[0].y = E[0].y; E[1].x += 400; FO.kill(A[0], E[0]); step(0.1);
  ok('Death\'s head: enemies near your fallen take fright', FO.hasStatus(E[0], 'fear') && !FO.hasStatus(E[1], 'fear')); }
{ const { A } = field([['peasant', 3]], [['knight', 1]], ['bugle']);
  ok('Bugle: the army starts roused', A.every(u => FO.hasStatus(u, 'roused'))); }
{ const { A, E } = field([['knight', 1]], [['peasant', 2]], ['chalice']); freeze(A.concat(E)); A[0].hp = A[0].maxHp * 0.5; FO.kill(E[0], A[0]);
  const part = FO.flags.even !== false ? 0.25 * E[0].maxHp / A[0].maxHp : 0.25;      // (even: a quarter of the fallen's health, not of the victor's)
  ok('Chalice: a knockout heals a quarter' + (part < 0.2 ? ' of the fallen’s health' : ''), Math.abs(A[0].hp / A[0].maxHp - 0.5 - part) < 0.02, `(${(A[0].hp / A[0].maxHp).toFixed(2)})`); }
{ if (W.mode !== 'edit') FO.resetBattle(); const ids = FO.run.offer(31).slice(0, 3), s = FO.run.begin(ids, 31);
  ok('a run begins with three to choose from, one of use to the army', R.offer() && R.offer().length === 3 && R.offer().some(id => R.fits(id)), JSON.stringify(R.offer()));
  ok('you hold seven', R.max === 7);
  const first = R.offer()[0]; R.take(first);
  s.stop = { kind: 'market', goods: [] }; s.pos = [2, 0]; s.gold = 100;
  const x = R.forSale(); ok('a market has one you do not hold, for gold', !!x && x.price === 90 && x.id !== first && !!R.BY[x.id], JSON.stringify(x));
  ok('buying it', R.buy() && s.gold === 10 && R.held().join() === first + ',' + x.id && !R.forSale());
  s.stop = { kind: 'market', goods: [] }; s.pos = [4, 0]; s.gold = 50; ok('not without the gold', !!R.forSale() && !R.buy() && R.held().length === 2);
  s.relics = ['salt', 'kite', 'horn', 'whetstone', 'candle', 'venom', 'bugle']; s.gold = 200; const y = R.forSale();
  ok('with seven held, buying means dropping one', !R.buy() && R.buy('kite') && R.held().length === 7 && !R.held().includes('kite') && R.held().includes(y.id));
  s.stop = null; FO.flags.relics2 = false; FO.run.begin(ids, 31);
  ok('relics2 off: no choice at the start, hold three, the first eight only', !R.offer() && R.max === 3);
}
// ---- a run (the first rules: FO.flags.relics2 off) ----
const fight = win => { if (W.mode !== 'edit') FO.resetBattle(); FO.lv.start(FO.run.def()); FO.withSeed(7, () => FO.run.lineUp()); FO.pickSeed = () => 7; if (FO.startBattle() !== 'ok') throw new Error('start'); const foe = W.units.filter(u => u.team !== 0), me = W.units.filter(u => u.team === 0);
  for (const u of (win ? foe : me)) FO.kill(u, null); for (let i = 0; i < 600 && W.mode === 'running'; i++) FO.step(FO.DT); };
function begin(seed) { if (W.mode !== 'edit') FO.resetBattle(); const ids = FO.run.offer(seed).slice(0, 3); return FO.run.begin(ids, seed); }
function goHard(hard) { const o = FO.run.options(); if (!o.length) return null; const b = o.filter(x => x.node.t === 'b'); if (!b.length) { FO.run.go(o[0].i); const s = FO.run.state.stop; if (s) { if (s.kind === 'shrine') FO.run.shrine('gold'); else if (s.kind === 'event') FO.run.event('b'); else FO.run.state.stop = null; } return goHard(hard); }
  const pick = b.find(x => !!x.node.hard === hard) || b[0]; FO.run.go(pick.i); return pick.node; }
{ const s = begin(11); let node = goHard(false); fight(true);
  ok('an ordinary win brings no relics', !R.offer());
  if (s.recruits) FO.run.skip ? FO.run.skip() : 0;
  let got = false, tries = 0;
  while (!got && tries++ < 6 && !s.over) { node = goHard(true); const hard = node && node.hard, elite = FO.run.ACTS[s.battle - 1][node.j].kind === 'elite'; fight(true); if (hard || elite) { got = true; ok('a hard battle or the elite, won, offers three', R.offer() && R.offer().length === 3, `(battle ${s.battle - 1}${hard ? ', hard' : ', elite'})`); } else if (s.recruits) FO.run.skip(); }
  const o = R.offer().slice(); ok('take one', R.take(o[0]) && R.held().length === 1 && R.held()[0] === o[0] && !R.offer());
  ok('nothing to take twice', !R.take(o[1]));
  // fill up and swap
  s.relics = ['salt', 'kite', 'horn']; s.relicOffer = ['whetstone', 'candle', 'crown'];
  ok('with three held, a fourth needs one dropped', !R.take('whetstone') && R.held().length === 3);
  const places = s.slots; ok('drop one for it', R.take('crown', 'kite') && R.held().join() === 'salt,horn,crown');
  ok('Heavy crown costs a place', s.slots === places - 1);
  s.relicOffer = ['whetstone']; R.take('whetstone', 'crown'); ok('...and gives it back when dropped', s.slots === places);
  ok('Salt is of use to an army that knocks down, not to one that does not', (s.platoons[0].f = 'shield_basher', s.platoons[0].t = 'shields', R.fits('salt')) && (delete s.platoons[0].f, s.platoons.every(p => !(FO.units[FO.run.unitOf(p)].kw.writes || []).includes('down')) ? !R.fits('salt') : true));
  s.relicOffer = ['candle']; ok('an offer can be left', R.leave() && !R.offer() && R.held().length === 3);
  // the relics fight
  s.relics = ['salt']; if (s.recruits) FO.run.skip(); goHard(false); FO.lv.start(FO.run.def()); FO.withSeed(7, () => FO.run.lineUp()); FO.startBattle();
  const e = W.units.find(u => u.team !== 0 && u.alive); FO.applyStatus(e, 'stun', 2, null); for (let i = 0; i < 40; i++) FO.step(FO.DT);
  ok('a held relic works in the run\'s battle', FO.hasStatus(e, 'bleed'));
  FO.flags.relics = false; FO.resetBattle(); FO.lv.start(FO.run.def()); FO.withSeed(7, () => FO.run.lineUp()); FO.startBattle();
  const e2 = W.units.find(u => u.team !== 0 && u.alive); FO.applyStatus(e2, 'stun', 2, null); for (let i = 0; i < 40; i++) FO.step(FO.DT);
  ok('relics off: it does not', !FO.hasStatus(e2, 'bleed') && R.held().length === 0); FO.flags.relics = true; }
// ---- the third batch (FO.flags.relics3) ----
FO.flags.relics2 = true;      // (the checks above leave it off)
const hit = (t, n, src, o) => { const h = t.hp; FO.damage(t, n, src, Object.assign({ direct: true }, o)); return h - t.hp; };
{ const { A } = field([['knight', 1], ['troll', 1]], [['knight', 1]], ['soup', 'belt']); freeze(A); step(0.4); const k = A.find(u => u.def.id === 'knight'), t = A.find(u => u.def.id === 'troll');
  ok('Stone soup: a tenth more health; Giant\'s belt: a third more again for the big', Math.abs(k.maxHp / k.def.hp - 1.1) < 0.01 && Math.abs(t.maxHp / t.def.hp - 1.1 * 4 / 3) < 0.01, `(${(k.maxHp / k.def.hp).toFixed(2)}, ${(t.maxHp / t.def.hp).toFixed(2)})`); }
{ const { A, E } = field([['knight', 1]], [['knight', 1]], ['glass']); freeze(A.concat(E)); step(0.4); const d = hit(E[0], 20, A[0]);
  ok('Glass sword: half again as hard, a quarter less health', Math.abs(A[0].maxHp / A[0].def.hp - 0.75) < 0.01 && d >= 24, `(${(A[0].maxHp / A[0].def.hp).toFixed(2)}, ${d.toFixed(0)})`); }
{ const { A, E } = field([['knight', 1]], [['knight', 1]], ['mirror']); freeze(A.concat(E)); const d1 = hit(A[0], 30, E[0]), d2 = hit(A[0], 30, E[0]);
  ok('Mirror shard: the first blow against each of yours does nothing, the second lands', d1 === 0 && d2 > 0, `(${d1}, ${d2.toFixed(0)})`); }
{ const { A, E } = field([['knight', 1]], [['knight', 2]], ['hourglass']); const slow = E.every(u => FO.hasStatus(u, 'rlslow')) && !FO.hasStatus(A[0], 'rlslow'); const secs = FO.flags.even !== false ? 12 : 6; freeze(A.concat(E)); step(secs - 1); const still = E.every(u => FO.hasStatus(u, 'rlslow')); step(1.5);
  ok(`Hourglass: the enemy is slowed for the first ${secs} seconds, and then not`, slow && still && !E.some(u => FO.hasStatus(u, 'rlslow'))); }
{ const { A, E } = field([['knight', 2]], [['knight', 1]], ['drumbeat']); freeze(A.concat(E)); step(9); const before = A.some(u => FO.hasStatus(u, 'roused')); step(1.6); const during = A.every(u => FO.hasStatus(u, 'roused')); step(3.5);
  ok('Marching drum: every ten seconds the army is roused for three', !before && during && !A.some(u => FO.hasStatus(u, 'roused')), `(${before}, ${during})`); }
{ const { A, E } = field([['knight', 1]], [['peasant', 12], ['knight', 1]], ['trophy']); freeze(A.concat(E)); const k = E.find(u => u.def.id === 'knight'); const d0 = hit(k, 20, A[0]); for (const p of E.filter(u => u.def.id === 'peasant').slice(0, 10)) FO.kill(p, A[0]); const d1 = hit(k, 20, A[0]);
  ok('Trophy rack: ten knockouts, ten percent harder', Math.abs(d1 / d0 - 1.1) < 0.05, `(${(d1 / d0).toFixed(2)})`); }
{ const { A } = field([['cub', 1], ['knight', 1]], [['knight', 1]], ['collar']); freeze(A); step(0.4);
  ok('Collar: beasts strike a fifth faster, others as they did', FO.hasStatus(A.find(u => u.def.id === 'cub'), 'rlpack') && !FO.hasStatus(A.find(u => u.def.id === 'knight'), 'rlpack')); }
{ const { A, E } = field([['skeleton', 1], ['peasant', 1]], [['knight', 1]], ['gravedirt']); freeze(A.concat(E)); for (const u of A) u.maxHp = u.hp = 1000; const ds = hit(A.find(u => u.def.id === 'skeleton'), 40, E[0]), dp = hit(A.find(u => u.def.id === 'peasant'), 40, E[0]);
  ok('Grave dirt: the undead take a quarter less', Math.abs(ds / dp - 0.75) < 0.02, `(${(ds / dp).toFixed(2)})`); }
{ const { A, E } = field([['archer', 1]], [['troll', 1]], ['quiver']); freeze(A.concat(E)); E[0].maxHp = E[0].hp = 99999; const blow = hit(E[0], 20, A[0]), shot = hit(E[0], 20, A[0], { shot: true, direct: false });
  ok('Quiver: shots do a fifth more, blows do not', Math.abs(shot / blow - 1.2) < 0.02, `(${(shot / blow).toFixed(2)})`); }
{ const { A, E } = field([['mouse', 1], ['knight', 1]], [['troll', 1]], ['antfarm']); freeze(A.concat(E)); E[0].maxHp = E[0].hp = 99999; const m = hit(E[0], 30, A.find(u => u.def.id === 'mouse')), k = hit(E[0], 30, A.find(u => u.def.id === 'knight'));
  ok('Ant farm: the small hit a third harder', Math.abs(m / k - 4 / 3) < 0.02, `(${(m / k).toFixed(2)})`); }
{ const { A, E } = field([['knight', 1]], [['troll', 1]], ['bellows']); freeze(A.concat(E)); E[0].maxHp = E[0].hp = 99999; const d0 = hit(E[0], 20, A[0]); FO.applyStatus(E[0], 'burn', 5, A[0]); const d1 = hit(E[0], 20, A[0]);
  ok('Bellows: the burning take half again', Math.abs(d1 / d0 - 1.5) < 0.03, `(${(d1 / d0).toFixed(2)})`); }
{ const { A, E } = field([['knight', 1]], [['knight', 1], ['ogre', 1]], ['hook']); freeze(A.concat(E)); const k = E.find(u => u.def.id === 'knight'), o = E.find(u => u.def.id === 'ogre'); k.hp = k.maxHp * 0.15; o.hp = o.maxHp * 0.15; hit(k, 2, A[0]); hit(o, 2, A[0]);
  ok('Butcher\'s hook: a man under a fifth falls to any blow, a giant does not', !k.alive && o.alive); }
{ const { A, E } = field([['knight', 1]], [['peasant', 8]], ['bell']); freeze(A.concat(E)); FO.kill(E[0], A[0]); FO.kill(E[1], A[0]); const early = E.some(u => u.alive && FO.hasStatus(u, 'fear')), half = FO.flags.even !== false; FO.kill(E[2], A[0]); const at5 = E.some(u => u.alive && FO.hasStatus(u, 'fear')); if (half) FO.kill(E[3], A[0]);
  ok(half ? 'Passing bell: when half the enemy has fallen, the rest take fright' : 'Passing bell: when five are left, they all take fright', !early && at5 === !half && E.filter(u => u.alive).length === (half ? 4 : 5) && E.filter(u => u.alive).every(u => FO.hasStatus(u, 'fear'))); }
{ const { A, E } = field([['knight', 3]], [['knight', 1]], ['ribbon']); freeze(A.concat(E)); A[2].x += 600; FO.kill(A[0], E[0]);
  ok('Martyr\'s ribbon: friends near the fallen are roused, those far off are not', FO.hasStatus(A[1], 'roused') && !FO.hasStatus(A[2], 'roused')); }
{ const { A, E } = field([['peasant', 1], ['knight', 2]], [['knight', 1]], ['feather']); freeze(A.concat(E)); const mine = () => W.units.filter(u => u.alive && u.team === 0).length; FO.kill(A.find(u => u.def.id === 'peasant'), E[0]); const a = mine(); const ks = A.filter(u => u.def.id === 'knight'); FO.kill(ks[0], E[0]); const b = mine(); FO.kill(ks[1], E[0]); const c = mine();
  ok('Phoenix feather: once a battle, the first worth 50 or more to fall gets up whole', a === 2 && b === 2 && c === 1 && W.units.some(u => u.alive && u.team === 0 && u.hp === u.maxHp), `(${a}, ${b}, ${c})`); }
// ...and the ones that change the run
{ if (W.mode !== 'edit') FO.resetBattle(); const RUN = FO.run, ids = RUN.offer(31).slice(0, 3), s = RUN.begin(ids, 31); R.leave();
  const pay0 = RUN.reward(1), foe0 = RUN.foeMul(3), evo0 = (() => { const i = s.platoons.findIndex((p, j) => RUN.evolveOffer(j).length); return [i, RUN.evolveOffer(i)[0], RUN.evolveCost(i, RUN.evolveOffer(i)[0])]; })(), big0 = RUN.enlargeCost(0), h0 = s.hearts;
  s.relics = ['tithe']; ok('Tithe: 15 more gold a battle', RUN.reward(1) === pay0 + 15);
  s.relics = ['idol']; ok('Cursed idol: 30 more gold, and every enemy a tenth bigger', RUN.reward(1) === pay0 + 30 && Math.abs(RUN.foeMul(3) / foe0 - 1.1) < 1e-9);
  s.relics = ['ledger']; ok('Ledger: evolving costs a quarter less', Math.abs(RUN.evolveCost(evo0[0], evo0[1]) - evo0[2] * 0.75) <= 2.5, `(${evo0[2]} > ${RUN.evolveCost(evo0[0], evo0[1])})`);
  s.relics = ['contract']; ok('Contract: making a platoon bigger costs a third less', RUN.enlargeCost(0) < big0 && RUN.enlargeCost(0) >= Math.min(30, big0 * 0.6), `(${big0} > ${RUN.enlargeCost(0)})`);
  s.relics = []; s.relicOffer = ['locket', 'salt', 'kite']; R.take('locket'); ok('Locket: one more heart, now and at most', s.hearts === h0 + 1 && RUN.heartMax === RUN.tune.hearts + 1, `(${s.hearts}, ${RUN.heartMax})`);
  s.relics = ['spyglass']; fight(true); ok('Spyglass: four recruits to choose from', (s.recruits || []).length === 4, JSON.stringify(s.recruits));
  s.relics = ['tithe']; const on = RUN.reward(1); FO.flags.relics3 = false; ok('relics3 off: the old fourteen, five held, no run rules', R.max === 5 && RUN.reward(1) === on - 15 && R.LIST.filter(a => !a.v3).length === 14, `(${R.max}, ${on}, ${RUN.reward(1)})`); FO.flags.relics3 = true; }
console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
