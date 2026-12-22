// The run's third rules (js/run.js, FO.flags.run3): a few enemies per battle, hearts, and prices by worth. In node, no browser:
//   node tests/run3.js
const S = require('../lab/node/sim.js'); const { FO } = S.load(); const R = FO.run, W = FO.world;
FO.flags.renown = false;      // (renown, js/run.js, moves the enemy's size and the pay with each result: its own checks are in tests/acts.js)
FO.flags.runmap = false;      // (these are the rules without the road: tests/road.js has the road)
let ok = 0, bad = 0; const check = (name, cond, info) => { if (cond) ok++; else bad++; console.log((cond ? 'PASS ' : 'FAIL ') + name, cond ? '' : JSON.stringify(info === undefined ? '' : info).slice(0, 300)); };
const fight = (win) => {      // a battle that ends the way we say: everyone on one side falls at once
  if (W.mode !== 'edit') FO.resetBattle();
  FO.lv.start(R.def()); R.lineUp(); FO.startBattle();
  for (const u of W.units) if (u.team === (win ? 1 : 0)) { u.alive = false; u.hp = 0; }
  FO.test.run(5); const l = R.last; if (W.mode !== 'edit') FO.resetBattle(); return l;
};

// ---- the act ----
check('every battle has two or more enemies, the elite and the boss three', R.ACTS.every(a => a.length >= 2) && R.ACTS[3].length === 3 && R.ACTS[6].length === 3, R.ACTS.map(a => a.length));
check('every enemy is made of fighters that exist', R.ACTS.every(a => a.every(g => g.mix.every(([id]) => FO.units[id]))), R.ACTS.flat().filter(g => g.mix.some(([id]) => !FO.units[id])).map(g => g.name));
check('the shares of each enemy add up to one', R.ACTS.every(a => a.every(g => Math.abs(g.mix.reduce((s, m) => s + m[1], 0) - 1) < 1e-6)));
R.begin(['mob', 'archers', 'knights'], 4242); const a1 = R.state.act.slice();
R.begin(['mob', 'archers', 'knights'], 4242); check('which enemies a run meets is fixed by its seed', JSON.stringify(R.state.act) === JSON.stringify(a1), [a1, R.state.act]);
const seen = R.ACTS.map(() => new Set()); for (let s = 1; s < 200; s++) { R.begin(['mob', 'archers', 'knights'], s); R.state.act.forEach((j, i) => seen[i].add(j)); }
check('over many runs, every enemy turns up', seen.every((x, i) => x.size === R.ACTS[i].length), seen.map(x => x.size));
R.begin(['mob', 'archers', 'knights'], 77); const tr = R.track();
check('the elite and the boss of this run are named from the start, the rest only when next', tr[3].name === R.info(4).name && tr[6].name === R.info(7).name && tr[1].name === null && tr[0].name === R.info(1).name, tr.map(t => t.name));
check('the battle is fought against this run\'s enemy', (() => { FO.lv.start(R.def()); const ids = new Set(W.units.filter(u => u.team === 1).map(u => u.def.id)); return R.info(1).mix.every(([id]) => ids.has(id)); })());
check('run-4.2 is the elite\'s second enemy, run-4 its first', R.byId('run-4.2').name === R.ACTS[3][1].name && R.byId('run-4').name === R.ACTS[3][0].name && R.byId('run-4.9') === null);

// ---- hearts ----
R.begin(['mob', 'archers', 'knights'], 77);
check('a run starts with three hearts', R.state.hearts === 3);
let l = fight(true); check('a win pays and moves on', l.win && R.state.battle === 2 && R.state.gold === 40 + R.reward(1) && R.state.hearts === 3, [l, R.state.battle]);
const g0 = R.state.gold, def0 = R.def(); R.recruit(R.state.recruits[0]);
l = fight(false);
check('a loss costs a heart, pays half, and the same battle comes again', !l.win && l.again && R.state.hearts === 2 && R.state.battle === 2 && R.state.gold === g0 + Math.round(R.reward(2) / 2 / 5) * 5 && !R.state.over, [l, R.state]);
check('...without a recruit, and on a new map', R.state.recruits === null && R.def().dice !== def0.dice);
l = fight(false); check('a second loss: one heart left', R.state.hearts === 1 && !R.state.over);
l = fight(false); check('the third loss ends the run', R.state.over === 'lost' && R.state.hearts === 0 && !l.again, [l, R.state.over]);
check('...and the best is the last battle won', R.state.best >= 1);

// ---- prices ----
R.begin(['mob', 'troll', 'knights'], 5); R.state.gold = 1000;
const T = R.tune, wo = id => FO.units[id].cost;
check('bigger: what the new fighters are worth (at least the least)', R.enlargeCost(0) === Math.max(T.bigMin, Math.round(R.more(0) * wo('peasant') * T.big / 5) * 5) && R.enlargeCost(1) === Math.round(wo('troll') * T.big / 5) * 5 && R.more(0) === (FO.flags.even !== false ? 6 : 5) && R.more(1) === 1, [R.enlargeCost(0), R.enlargeCost(1)]);
const gb = R.state.gold, cb = R.enlargeCost(1); R.enlarge(1);
check('a bigger troll platoon costs what a troll is worth', R.state.gold === gb - cb && R.state.platoons[1].max === 2);
const c1 = R.evolveCost(2, 'lancer'); check('a first step: its base price plus a share of the gain', c1 === (FO.flags.polish !== false ? T.evoP : T.evo)[0] + Math.round(Math.max(0, wo('lancer') - wo('knight')) * 4 * T.evoShare / 5) * 5, c1);
R.evolve(2, 'lancer'); const c2 = R.evolveCost(2, 'lancer_picador'); check('a second step starts dearer', c2 >= T.evo[1], c2);
R.begin(['gale', 'mob', 'knights'], 5); check('a big step is priced by what it gains (no cap)', R.evolveCost(0, 'airwizard_cyclone') > 200, R.evolveCost(0, 'airwizard_cyclone'));

// ---- the old rules ----
FO.flags.run3 = false;
R.begin(['mob', 'troll', 'knights'], 5);
check('run3 off: no hearts, no enemies drawn, the old prices', R.state.hearts === undefined && R.state.act === undefined && R.enlargeCost(1) === 80 && R.info(4).name === 'The shield wall');
fight(true); l = fight(false); check('run3 off: one loss ends the run', R.state.over === 'lost', R.state);
FO.flags.run3 = true;
// ---- the dragons' hoard (FO.flags.dragontree): coins pay out after a win, FO.run.tune.hoard at most ----
if (R.TYPES.dragons) { R.begin(['mob', 'archers', 'dragons'], 4242); const g0 = R.state.gold, k0 = R.state.battle, pay0 = R.reward(k0);
  if (W.mode !== 'edit') FO.resetBattle(); FO.lv.start(R.def()); R.lineUp(); FO.startBattle(); FO.hoard[0] = 40; FO.hoard[1] = 9;
  for (const u of W.units) if (u.team === 1) { u.alive = false; u.hp = 0; } FO.test.run(5); const l = R.last; if (W.mode !== 'edit') FO.resetBattle();
  check('the hoard pays out after a win, capped', l && l.win && l.loot === R.tune.hoard && R.state.gold === g0 + pay0 + R.tune.hoard, [l && l.loot, g0, pay0, R.state.gold]); }
// the tuned set (FO.flags.tuned): on, and ?tuned=off puts the old pool back
{ process.env.SVG_FLAGS = 'tuned:off'; const O = require('../lab/node/sim.js').load().FO.run; delete process.env.SVG_FLAGS;
  check('tuned off: every platoon kind is offered, at its old size', O.kinds.length === 65 && O.kinds.includes('gale') && O.kinds.includes('flasks') && O.TYPES.witches.n === 2 && O.TYPES.harpies.n === 9, [O.kinds.length, O.TYPES.witches.n]);
  var OLD_RUN = O; }
{ const T = FO; const K = T.run.kinds, pts = id => T.run.TYPES[id].n * T.units[T.run.TYPES[id].u].cost;
  check('tuned on: no offer is a step of another tree bought ready-made, and the alchemists are out', K.length === 50 && !K.some(id => (T.units[T.run.TYPES[id].u].tree || {}).tier > 0) && !K.includes('flasks') && !!T.run.TYPES.gale, [K.length, K.filter(id => (T.units[T.run.TYPES[id].u].tree || {}).tier > 0)]);
  const two = T.flags.even !== false ? 'minotaur' : '';      // (even: two minotaurs, 270 points, win as often as the others' 150)
  check('tuned on: every offer starts at 120 to 240 points (the colours and the baby dragon apart' + (two ? ', and two minotaurs' : '') + ')', K.every(id => id === 'colours' || id === 'dragons' || id === two || (pts(id) >= 120 && pts(id) <= 240)), K.filter(id => pts(id) < 120 || pts(id) > 240).map(id => id + ':' + pts(id)));
  if (T.flags.picks !== false) check('picks: lizards and imps come in greater numbers', T.run.TYPES.lizards.n === 14 && T.run.TYPES.imps.n === 12, [T.run.TYPES.lizards.n, T.run.TYPES.imps.n]);
  if (two) check('even: the picks that won most are smaller, the ones that won least bigger', ['crypts:2', 'banshees:3', 'necros:2', 'dryads:3', 'zombies:3', 'mob:24', 'monkeys:10', 'minotaur:2'].every(x => T.run.TYPES[x.split(':')[0]].n === +x.split(':')[1]));
  check('tuned on: enemies are a tenth bigger, to keep runs as hard as they were', (() => { T.run.begin(['mob', 'archers', 'knights'], 11); const on = T.run.foeMul(3); OLD_RUN.begin(['mob', 'archers', 'knights'], 11); const off = OLD_RUN.foeMul(3); return Math.abs(on / off - 1.1) < 1e-9; })(), [T.run.foeMul(3), OLD_RUN.foeMul(3)]);
  check('tuned on: a new run can still be offered two line, two shot and two more', (() => { const o = T.run.offer(7); return o.length === 6 && new Set(o).size === 6 && o.every(id => K.includes(id)); })(), T.run.offer(7)); }
// ---- FO.flags.polish: a step never leaves a platoon worth less ----
if (FO.flags.polish !== false) {
  R.begin(['storm', 'knights', 'troll'], 5, 1); R.state.gold = 500; const p = R.state.platoons[0], U = FO.units, n0 = p.max, w0 = n0 * U.wizard.cost;
  const more = R.stepGain(0, 'firewizard'), cost = R.evolveCost(0, 'firewizard');
  check('polish: a cheaper form brings more fighters, enough for a quarter more worth', more > 0 && Math.abs((n0 + more) * U.firewizard.cost - w0 * R.tune.stepUp) <= U.firewizard.cost / 2 && R.stepGain(1, 'knight_paladin') === 0 && R.stepGain(2, 'troll_stone') === 0, [n0, more]);
  check('polish: the step\'s price counts the fighters it brings', cost === R.tune.evoP[0] + Math.round(((n0 + more) * U.firewizard.cost - w0) * R.tune.evoShare / 5) * 5, cost);
  R.evolve(0, 'firewizard'); const grown = p.max === n0 + more && p.n === p.max && p.f === 'firewizard'; R.unlearn(0);
  check('polish: they come with the step, and a step back takes them away', grown && p.max === n0 && !p.f, [grown, p.max]);
  R.begin(['mice', 'bees', 'knights'], 5, 1); R.state.gold = 5000; R.evolve(0, 'mouse_rat'); const rats = R.state.platoons[0].max, less = R.stepGain(0, 'mouse_ratking'), kc = R.evolveCost(0, 'mouse_ratking');
  check('polish: a form worth far more comes as fewer (Rat kings: at most four times the rats\' worth, and they fit on the field)', less < 0 && (rats + less) * FO.units.mouse_ratking.cost <= rats * FO.units.mouse_rat.cost * R.tune.stepMax + FO.units.mouse_ratking.cost / 2 && kc < 400, [rats, less, kc]);
  FO.flags.polish = false; R.begin(['storm', 'knights', 'troll'], 5, 1); R.state.gold = 500; const none = R.stepGain(0, 'firewizard') === 0 && R.evolveCost(0, 'firewizard') === R.tune.evo[0]; R.evolve(0, 'firewizard');
  check('polish off: a step changes the form and nothing else', none && R.state.platoons[0].max === n0); FO.flags.polish = true;
}
// ---- FO.flags.polish: engines out of each other's reach roll forward once the field goes quiet ----
{ const W = FO.world, TL = FO.TILE, was = FO.flags.polish, go = on => { FO.flags.polish = on; if (W.mode !== 'edit') FO.resetBattle(); if (FO.playing) FO.lv.leave(); FO.loadScenario({ build() {} });
    FO.spawn('catapult', 8 * TL, 20 * TL, 0); FO.spawn('catapult', 8 * TL, 26 * TL, 0); FO.spawn('catapult', 62 * TL, 22 * TL, 1); FO.pickSeed = () => 11; FO.startBattle(); FO.test.run(200); return W.result && W.result.kind; };
  const off = go(false), on = go(true); FO.flags.polish = was; if (W.mode !== 'edit') FO.resetBattle();
  check('polish: catapults too far apart to hit each other roll forward and fight it out (off: a stalemate)', on === 'win' && off === 'stalemate', [on, off]); }
// ---- FO.flags.strong: every battle ends ----
{ const W = FO.world, TL = FO.TILE, was = FO.flags.strong, go = (on, dusk) => { FO.flags.strong = on; if (W.mode !== 'edit') FO.resetBattle(); if (FO.playing) FO.lv.leave(); FO.loadScenario({ build() {} });
    FO.spawn('troll', 30 * TL, 20 * TL, 0); FO.spawn('troll', 32.4 * TL, 20 * TL, 1); FO.pickSeed = () => 11; FO.startBattle(); if (dusk) W.dusk = dusk; FO.test.run(150); return [W.result && W.result.kind, Math.round(W.time)]; };
  const off = go(false), on = go(true), dusk = go(true, 9); FO.flags.strong = was; if (W.mode !== 'edit') FO.resetBattle();
  if (was !== false) check('strong: two trolls who heal as fast as they are hurt are called after forty seconds of nothing gained (off: it never ends)', on[0] === 'stalemate' && on[1] > 40 && on[1] < 70 && off[0] == null, [on, off]);      // (the trolls' numbers are the flag's too, read as the game loads)
  check('strong: at dusk the battle is over, whatever is happening', dusk[0] === 'stalemate' && dusk[1] >= 9 && dusk[1] <= 13, dusk);
  if (was !== false) { FO.flags.runmap = false; R.begin(['mob', 'archers', 'knights'], 77, 1); if (W.mode !== 'edit') FO.resetBattle(); FO.lv.start(R.def()); R.lineUp(); FO.startBattle(); const d = W.dusk; FO.resetBattle();
    check('strong: a run battle has its dusk set, and a battle outside a run has none', d === R.tune.dusk && d > 0 && on[0] === 'stalemate', d); } }
if (FO.flags.strong !== false) { const W = FO.world; FO.flags.runmap = false;      // called at dusk: the side that was still falling loses, however few of the other are left
  const duskFight = bleed => { R.begin(['mob', 'archers', 'knights'], 77, 1); if (W.mode !== 'edit') FO.resetBattle(); FO.lv.start(R.def()); R.lineUp(); FO.startBattle(); W.dusk = 30;
    const mine = W.units.filter(u => u.team === 0), foes = W.units.filter(u => u.team === 1); mine.slice(1).forEach(u => { u.alive = false; u.hp = 0; }); mine[0].maxHp = mine[0].hp = 99999;
    for (const u of foes) { u.maxHp = u.hp = 99999; FO.applyStatus(u, 'stun', 999, null); } foes.slice(0, Math.floor(foes.length / 2)).forEach(u => { u.alive = false; u.hp = 0; });
    for (let t = 3; t <= 36 && W.mode === 'running'; t += 3) { FO.test.run(t); if (bleed) { const e = W.units.find(u => u.alive && u.team === 1); if (e && W.units.filter(u => u.alive && u.team === 1).length > 2) { e.alive = false; e.hp = 0; } } }
    const l = R.last; if (W.mode !== 'edit') FO.resetBattle(); return l; };
  const a = duskFight(true), b = duskFight(false);
  check('strong: called at dusk, the side still losing fighters loses, though more of it is left; with nobody falling, the larger share has it', a && a.win && a.dusk && a.standoff[0] < a.standoff[1] && b && !b.win && !b.dusk, [a && [a.win, a.dusk, a.standoff], b && [b.win, b.dusk, b.standoff]]); }
console.log(`${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
