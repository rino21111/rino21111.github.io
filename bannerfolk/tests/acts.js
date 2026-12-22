// The second act and the harder enemies (js/run.js, FO.flags.acts and FO.flags.harder). In node:  node tests/acts.js
const S = require('../lab/node/sim.js'); const { FO } = S.load(); const R = FO.run, W = FO.world;
let ok = 0, bad = 0; const check = (name, cond, info) => { if (cond) ok++; else bad++; console.log((cond ? 'PASS ' : 'FAIL ') + name, cond ? '' : JSON.stringify(info === undefined ? '' : info).slice(0, 300)); };
const fight = win => { if (W.mode !== 'edit') FO.resetBattle(); FO.lv.start(R.def()); FO.withSeed(7, () => R.lineUp()); FO.pickSeed = () => 7; if (FO.startBattle() !== 'ok') throw new Error('start');
  for (let i = 0; i < 600 && W.mode === 'running'; i++) { for (const u of W.units.filter(u => u.alive && (u.team === 0) !== win)) FO.kill(u, null); FO.step(FO.DT); }      // (again each step: some enemies raise their dead)
  const l = R.last; if (W.mode !== 'edit') FO.resetBattle(); return l; };
// walk to the next battle (stops are left alone, a pending relic is left), then fight it
function next(win) {
  for (let g = 0; g < 6; g++) {
    if (FO.relics.offer()) FO.relics.leave();
    const s = R.state; if (s.stop) { if (s.stop.kind === 'shrine') R.shrine('gold'); else if (s.stop.kind === 'event') R.event('b'); else s.stop = null; }
    const o = R.options(); if (!o.length) break;
    const b = o.find(x => x.node.t === 'b' && !x.node.hard) || o.find(x => x.node.t === 'b');
    if (b) { R.go(b.i); break; } R.go(o[0].i);
  }
  if (R.state.recruits && R.canSkip()) R.skip();
  return fight(win);
}
const begin = seed => { if (W.mode !== 'edit') FO.resetBattle(); return R.begin(R.offer(seed).slice(0, 3), seed); };
const foePts = () => { FO.lv.start(R.def()); const p = W.units.filter(u => u.team === 1).reduce((s, u) => s + u.def.cost, 0); FO.resetBattle(); return p; };

check('two acts: fourteen battles, seven to an act', R.BATTLES === 14 && R.PER === 7 && R.ACTS.length === 14, [R.BATTLES, R.PER]);
check('the second act has an elite at 11 and a boss at 14, three of each', R.ACTS[10].every(w => w.kind === 'elite') && R.ACTS[13].every(w => w.kind === 'boss') && R.ACTS[10].length === 3 && R.ACTS[13].length === 3);
check('its bosses are bigger than the first act\'s', Math.min(...R.ACTS[13].map(w => w.pts)) > Math.max(...R.ACTS[6].map(w => w.pts)), R.ACTS[13].map(w => w.pts));

{ const s = begin(21); const road1 = JSON.stringify(s.map);
  for (let k = 1; k <= 6; k++) next(true);
  check('six wins in, the boss is next', s.battle === 7 && !s.over, s.battle);
  s.hearts = 2; const l = next(true);
  check('the first boss down does not end the run', !s.over && s.battle === 8 && l.win && !l.done && l.act === 1, [s.over, s.battle, l]);
  check('a heart comes back', s.hearts === 3, s.hearts);
  check('it brings relics to choose from', !!FO.relics.offer() && FO.relics.offer().length === 3);
  const m = s.map;
  check('a new road: eleven steps, battles 8 to 14', m.length === 11 && JSON.stringify(m) !== road1 && m.filter(x => x[0].t === 'b').map(x => x[0].k).join() === '8,9,10,11,12,13,14' && s.pos === null && !s.path.length, m.map(x => x[0].k || x[0].t));
  check('the run page is in act two', R.act === 1 && R.track().length === 7 && R.track()[0].k === 8 && R.track()[6].kind === 'boss');
  for (let k = 8; k <= 13; k++) next(true);
  check('thirteen wins in, the last boss is next', s.battle === 14 && !s.over, s.battle);
  const e = next(true);
  check('the second boss down wins the run', s.over === 'won' && e.done && !FO.relics.offer(), [s.over, e]);
  check('the road walked is all fourteen', s.log.filter(x => x.win).length === 14, s.log.length);
}
{ const s = begin(22); for (let k = 1; k <= 7; k++) next(true);
  s.hearts = 1; next(false);
  check('a run can be lost in the second act', s.over === 'lost' && s.battle === 8, [s.over, s.battle]);
}
{ const s1 = R.begin(R.offer(23).slice(0, 3), 23, 1), a1 = foePts(), m1 = R.foeMul(1), m14 = R.foeMul(14); R.begin(R.offer(23).slice(0, 3), 23, 3); const a3 = foePts();
  check('levels: a run is begun at one of three, and the enemy grows through it', s1.level === 1 && m14 > m1 * 1.4 && Math.abs(m1 - R.tune.levels[0][0] * (FO.flags.tuned ? R.tune.tunedFoe : 1)) < 1e-9, [s1.level, m1, m14]);      // (the tuned set: every enemy a tenth bigger)
  check('a higher level is a bigger enemy from the first battle', a3 > a1 * 1.1 && R.state.level === 3, [a1, a3]);
  R.level = 3; check('the level you choose is the next run\'s', R.begin(R.offer(23).slice(0, 3), 23).level === 3); R.level = 2;
  { const s = begin(31), m0 = R.foeMul(1), p0 = R.reward(1), raw = k => R.foeMul(k) / (1 + R.tune.renown * (s.renown || 0));      // renown: the enemy answers the last result
    next(true); const up = s.renown;
    check('renown: a walkover brings a bigger enemy and more pay', up === 2 && Math.abs(R.foeMul(1) / m0 - (1 + 2 * R.tune.renown)) < 1e-9 && R.reward(1) === p0 + 2 * R.tune.renownPay, [up, m0, R.foeMul(1), R.reward(1)]);
    next(false); check('renown: a loss brings a smaller one', s.renown < up, [s.renown]);
    s.renown = 99; s.hearts = 3; next(true); check('renown: it stops at its top step', s.renown === R.tune.renownMax, s.renown);
    for (let i = 0; i < 12 && !s.over; i++) { s.hearts = 3; next(false); } check('renown: and at its bottom', s.renown === R.tune.renownMin && R.reward(3) === R.reward(3), s.renown);
    const low = R.foeMul(3); FO.flags.renown = false; check('renown off: the enemy is the level\'s', R.renown === 0 && R.foeMul(3) > low, [low, R.foeMul(3)]); FO.flags.renown = true; }
  check('a big army: five places to start, twelve at most, a place for 80', R.state.slots === 5 && R.MAX_SLOTS === 12 && R.cost.slot === 80, [R.state.slots, R.MAX_SLOTS, R.cost.slot]);
  FO.flags.horde = false; check('horde off: four places, seven at most, 120', R.begin(R.offer(23).slice(0, 3), 23).slots === 4 && R.MAX_SLOTS === 7 && R.cost.slot === 120); FO.flags.horde = true;
}
FO.flags.levels = false;
{ begin(23); R.tune.foe = 1; const p1 = foePts(); R.tune.foe = 1.5; const p2 = foePts();
  check('harder: every enemy is bigger by the number', p2 > p1 * 1.3 && p2 < p1 * 1.7, [p1, p2]);
  FO.flags.harder = false; const p3 = foePts(); FO.flags.harder = true;
  check('harder off: the enemy as it was', Math.abs(p3 - p1 / (FO.flags.tuned ? R.tune.tunedFoe : 1)) < p3 * 0.03, [p1, p3]);      // (an army is whole fighters: near enough)
}
{ FO.flags.acts = false; const s = begin(21);
  check('acts off: seven battles', R.BATTLES === 7);
  for (let k = 1; k <= 6; k++) next(true); const l = next(true);
  check('acts off: the boss ends the run', s.over === 'won' && l.done && !FO.relics.offer(), s.over);
  FO.flags.acts = true;
}
console.log(`${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
