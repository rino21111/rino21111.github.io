// The road (js/run.js, FO.flags.runmap): a branching map of battles and stops. In node:  node tests/road.js
const S = require('../lab/node/sim.js'); const { FO } = S.load(); const R = FO.run, W = FO.world;
FO.flags.renown = false;      // (renown, js/run.js, moves the enemy's size and the pay with each result: its own checks are in tests/acts.js)
FO.flags.tight = false;      // (these checks were written for a run that starts with two free places)
const FREE = FO.flags.freeevo; FO.flags.freeevo = true;      // (free upgrades are switched off, js/core.js: the old checks below see that they still work when asked for)
let ok = 0, bad = 0; const check = (name, cond, info) => { if (cond) ok++; else bad++; console.log((cond ? 'PASS ' : 'FAIL ') + name, cond ? '' : JSON.stringify(info === undefined ? '' : info).slice(0, 300)); };
const fight = (win) => { if (W.mode !== 'edit') FO.resetBattle(); FO.lv.start(R.def()); R.lineUp(); FO.startBattle(); for (const u of W.units) if (u.team === (win ? 1 : 0)) { u.alive = false; u.hp = 0; } FO.test.run(5); const l = R.last; if (W.mode !== 'edit') FO.resetBattle(); return l; };
const open = t => R.options().find(o => o.node.t === t);
// a seed whose road has what a check needs
const seedWith = f => { for (let s = 1; s < 400; s++) { R.begin(['mob', 'archers', 'knights'], s); if (f(R.state.map)) return s; } return 0; };

R.begin(['mob', 'archers', 'knights'], 77); const m = R.state.map;
check('eleven steps: seven battles in order, the elite and the boss alone', m.length === 11 && m.filter(l => l[0].t === 'b').map(l => l[0].k).join('') === '1234567' && m[5].length === 1 && m[10].length === 1, m.map(l => l.length));
check('every node leads somewhere, and every node can be reached', m.every((l, i) => i === 10 || l.every(n => n.to.length)) && m.every((l, i) => i === 0 || l.every((_, j) => m[i - 1].some(n => n.to.includes(j)))));
check('every fork of battles has a hard one and an ordinary one', m.filter(l => l[0].t === 'b' && l.length > 1).every(l => l.some(n => n.hard) && l.some(n => !n.hard)));
R.begin(['mob', 'archers', 'knights'], 77); check('the road is fixed by the seed', JSON.stringify(R.state.map) === JSON.stringify(m));
check('the first battle is chosen for you', !!R.def() && R.chosen().k === 1);
fight(true);
check('after a win you stand on that node and the road forks', R.state.pos.join() === '0,0' && R.options().length === 2 && R.state.sel === null && R.def() === null, R.state.pos);
const hard = R.options().find(o => o.node.hard), easy = R.options().find(o => !o.node.hard);
R.go(easy.i); const p0 = R.def().build ? R.info(2).pts : 0, pay0 = R.reward(2);
R.state.act[1] = hard.node.j; const ep = (() => { FO.lv.start(R.def()); return W.units.filter(u => u.team === 1).reduce((s, u) => s + u.def.cost, 0); })(); R.go(easy.i);
R.go(hard.i); check('you can change your mind until you fight', R.state.sel === hard.i && R.info(2).name === R.ACTS[1][hard.node.j].name);
const cnt = d => { FO.lv.start(d); const n = W.units.filter(u => u.team === 1).reduce((s, u) => s + u.def.cost, 0); return n; };
const hp = cnt(R.def()); FO.flags.runmap = true;
check('a hard battle pays half as much again', R.reward(2) === Math.round(70 * 1.5 / 5) * 5 && pay0 === 70, [pay0, R.reward(2)]);
check('...against a quarter more enemies', hp > ep * 1.12, [hp, ep]);
let l = fight(false); check('a loss: the same step again, and you may take the other road', R.state.pos.join() === '0,0' && R.options().length === 2 && R.state.hearts === 2);
l = fight(true); check('a hard win brings veterans: recruits a step along their tree', l.vet && R.state.forms && Object.keys(R.state.forms).length > 0 && l.gold === 105, [l, R.state.forms]);
const vt = Object.keys(R.state.forms)[0]; R.recruit(vt); check('a veteran joins in its form', R.state.platoons[3].f === R.state.forms || R.state.platoons[3].f !== undefined, R.state.platoons[3]);

// ---- stops ----
seedWith(mm => mm[2].some(n => n.t === 'shrine') && mm[1][0].to.some(i => mm[2][i].t === 'shrine')); fight(true); R.go(0); fight(true);
let sh = open('shrine'); R.go(sh.i);
check('walking to a shrine: you stand there, and the road waits for an answer', R.state.stop.kind === 'shrine' && R.options().length === 0 && R.state.pos[0] === 2);
check('full hearts: no healing', R.shrine('heal') === false);
R.state.hearts = 2; check('the shrine gives a heart back', R.shrine('heal') && R.state.hearts === 3 && !R.state.stop && R.options().length > 0);
R.state.stop = { kind: 'shrine' }; const g = R.state.gold; R.shrine('evolve'); const ei = R.state.platoons.findIndex((p, i) => R.evolveOffer(i).length), eid = R.evolveOffer(ei)[0];
check('...or a free step of evolving, once', R.evolveCost(ei, eid) === 0 && R.evolve(ei, eid) && R.state.gold === g && (R.evolveOffer(ei).length === 0 || R.evolveCost(ei, R.evolveOffer(ei)[0]) > 0));
seedWith(mm => mm[1][0].to.some(i => mm[2][i].t === 'market')); fight(true); R.go(0); fight(true); R.go(open('market').i); R.state.gold = 500;
const goods = R.state.stop.goods.slice(), n0 = R.state.platoons.length, g1 = R.state.gold;
check('the market sells three platoons', goods.length === 3 && R.buy(goods[0]) && R.state.platoons.length === n0 + 1 && R.state.gold === g1 - R.price(goods[0]) && R.state.stop.goods.length === 2);
check('...and one place, for less', R.marketSlot() && R.state.slots === 6 && !R.marketSlot());
check('you can walk on from a market', R.options().length > 0 && !!R.go(R.options()[0].i) && !R.state.stop);
const ev = e => { seedWith(mm => mm[1][0].to.some(i => mm[2][i].t === 'event' && mm[2][i].e === e)); fight(true); R.go(0); fight(true); R.go(R.options().find(o => o.node.e === e).i); };
ev('lender'); let g2 = R.state.gold; check('moneylender: gold for a heart', R.event('a') === '+120g' && R.state.gold === g2 + 120 && R.state.hearts === 2 && !R.state.stop);
ev('deserters'); let n1 = R.state.platoons.length; R.event('a'); check('deserters: a free platoon, and the next loss costs two hearts', R.state.platoons.length === n1 + 1 && R.state.curse === 1);
R.go(R.options()[0].i); fight(false); check('...it does', R.state.hearts === 1 && !R.state.over && !R.state.curse, R.state.hearts);
ev('drill'); const tot = () => R.state.platoons.reduce((s, p) => s + p.max, 0), t0 = tot(); R.event('a'); check('drill: a platoon grows, the next enemy is bigger', tot() > t0 && R.state.alarm === R.tune.drill);
ev('dice'); g2 = R.state.gold; const msg = R.event('a'); check('dice: 40g staked, 100 or nothing', (R.state.gold === g2 + 60 || R.state.gold === g2 - 40) && !!msg, [g2, R.state.gold]);
ev('dice'); g2 = R.state.gold; check('an event can be left', R.event('b') && R.state.gold === g2 && !R.state.stop);

// ---- the second batch of events (FO.flags.events2) ----
ev('mercs'); R.state.gold = 500; let mc = R.state.stop.merc, n2 = R.state.platoons.length; R.event('a');
check('mercenaries: a veteran platoon, for gold', R.state.platoons.length === n2 + 1 && R.state.platoons[n2].f === mc.f && !!mc.f && R.state.gold === 500 - mc.price && mc.price > R.price(mc.t), mc);
ev('mercs'); R.state.gold = 0; check('...not without the gold', R.eventCan('a') === false && R.eventCan('b'));
ev('scout'); R.state.gold = 100; R.event('a'); R.go(R.options()[0].i);
const sp = cnt(R.def()); R.state.alarm = null; const sp0 = cnt(R.def());
check('scout: 30g, and the next enemy is smaller', R.state.gold === 70 && sp < sp0 * 0.95, [sp, sp0]);
ev('pilgrims'); R.state.gold = 100; check('pilgrims: no heart to give at full hearts', R.eventCan('a') === false);
R.state.hearts = 2; R.event('a'); check('pilgrims: 50g for a heart', R.state.hearts === 3 && R.state.gold === 50);
ev('bounty'); R.event('a'); R.go(R.options()[0].i); const bp = R.reward(R.state.battle); l = fight(true);
check('bounty: the next win pays double', l.gold === bp * 2 && !R.state.bounty && !R.state.curse, [l.gold, bp]);
ev('bounty'); R.event('a'); R.go(R.options()[0].i); fight(false); check('...and a loss costs two hearts', R.state.hearts === 1 && !R.state.bounty);
ev('hermit'); const hb = JSON.stringify(R.state.platoons); R.event('a'); const hp2 = R.state.platoons, ho = JSON.parse(hb), hi = hp2.findIndex((p, i) => p.f !== ho[i].f);
check('hermit: a platoon evolves free and shrinks', hi >= 0 && hp2[hi].max < ho[hi].max && hp2[hi].max >= 1, [ho, hp2]);
ev('well'); const wb = R.state.platoons.map(p => p.t + p.f), wn = R.state.platoons.length; R.event('a'); const wa = R.state.platoons.map(p => p.t + p.f);
check('strange well: one platoon turns into another kind', wa.length === wn && wa.filter((x, i) => x !== wb[i]).length === 1 && R.state.platoons.some((p, i) => p.t !== wb[i].slice(0, p.t.length) ));
FO.flags.events2 = false; let only4 = true; for (let s = 1; s < 60; s++) { R.begin(['mob', 'archers', 'knights'], s); for (const L of R.state.map) for (const n of L) if (n.t === 'event' && R.EVENTS[n.e].v2) only4 = false; }
check('events2 off: only the first four events', only4); FO.flags.events2 = true;
let seen = new Set(); for (let s = 1; s < 200; s++) { R.begin(['mob', 'archers', 'knights'], s); for (const L of R.state.map) for (const n of L) if (n.t === 'event') seen.add(n.e); }
check('all ten events turn up', seen.size === 10, [...seen]);

// ---- a whole road, to the end ----
R.begin(['mob', 'archers', 'knights'], 5);
for (let i = 0; i < 40 && !R.state.over; i++) { const s = R.state; if (s.stop) { s.stop.kind === 'shrine' ? R.shrine('gold') : s.stop.kind === 'event' ? R.event('b') : 0; } const o = R.options(); if (o.length && s.sel == null) { R.go(o[0].i); if (o[0].node.t !== 'b') continue; } fight(true); if (R.state.recruits) R.state.recruits = null; }
check('walking the whole road wins the act', R.state.over === 'won' && R.state.path.length === 11, [R.state.over, R.state.path && R.state.path.length]);
// free upgrades off (the default): a shrine has no free step, and a hard win's recruits are plain
check('free upgrades are off unless asked for', FREE === false, FREE);
FO.flags.freeevo = false;
{ R.begin(['mob', 'archers', 'knights'], 77); R.state.stop = { kind: 'shrine' }; const no = R.shrine('evolve'), still = !!R.state.stop && !R.state.freeEvo, gold0 = R.state.gold, yes = R.shrine('gold');
  check('freeevo off: a shrine gives a heart or gold, never a free step', no === false && still && yes === true && R.state.gold === gold0 + 40, [no, still, yes]); }
{ const s = seedWith(mp => mp[1] && mp[1].some(n => n.hard)); R.begin(['mob', 'archers', 'knights'], s); fight(true); const h = R.options().find(o => o.node.hard); let l = null; if (h) { R.go(h.i); l = fight(true); }
  check('freeevo off: a hard win pays its gold, and the recruits are plain', !!l && l.win && !l.vet && !R.state.forms, [s, !!h, l && l.vet, R.state.forms]); }
FO.flags.freeevo = true;
FO.flags.runmap = false; R.begin(['mob', 'archers', 'knights'], 5); fight(true);
check('runmap off: no road, the next battle just comes', !R.state.map && !!R.def() && R.road() === null); FO.flags.runmap = true;
console.log(`${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
