// Battlefield accidents (js/accidents.js): each deed turns the right fighter, and the platoon keeps its odd one.   node tests/accidents.js
const { FO } = require('../lab/node/sim.js').load();
const W = FO.world, R = FO.run;
FO.flags.runmap = false;      // (the plain seven battles: no road to choose between fights)
const WAS = FO.flags.accidents; FO.flags.accidents = true;      // (anomalies are switched off for now, js/core.js: these check they still work when asked for)
let ok = 0, bad = 0; const check = (name, cond, info) => { if (cond) ok++; else bad++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : '   ' + JSON.stringify(info || '').slice(0, 300))); };
const TYPE = id => Object.keys(R.TYPES).find(t => R.TYPES[t].u === id);
// a run with one platoon of `unit` (as form `form`), on the field with the fight started; returns that platoon's fighters
function setup(unit, form, n) {
  if (W.mode !== 'edit') FO.resetBattle();
  R.abandon(); R.begin([TYPE(unit)], 7);
  const p = R.state.platoons[0]; if (form) p.f = form; if (n) { p.n = p.max = n; }
  FO.lv.start(R.def()); FO.withSeed(7, () => R.lineUp()); FO.pickSeed = () => 7;
  const r = FO.startBattle(); if (r !== 'ok') throw new Error('start: ' + r);
  return W.units.filter(u => u.alive && u.team === FO.lv.ME && u.tag === 1);
}
const foe = () => W.units.find(u => u.alive && u.team !== FO.lv.ME);
const tick = () => { W.time += 1; FO.accTick(); };
const is = (u, id) => u.def.id === id && u.acc === id;
let seen = []; FO.on('accident', (u, a) => seen.push(a.id));

let us = setup('goblin');
FO.applyStatus(us[0], 'burn', 5, us[0]); FO.kill(foe(), us[0]);
check('a goblin that kills while burning becomes an imp', is(us[0], 'imp'), us[0].def.id);
FO.kill(foe(), us[1]); check('a goblin that kills without fire stays a goblin', us[1].def.id === 'goblin');

us = setup('peasant'); const n0 = us.length;
for (const u of us) FO.kill(u, foe());
const ghosts = W.units.filter(u => u.alive && u.def.id === 'ghost' && u.tag === 1);
check(`a whole peasant mob (${n0}) falls and half rise as ghosts`, ghosts.length === Math.min(10, n0 >> 1), ghosts.length);

us = setup('skeleton', 'skel_pile');
for (let i = 0; i < 15; i++) FO.kill(us[i], foe());
check('fifteen bone-piles fall and a crypt stands', W.units.some(u => u.alive && is(u, 'crypt') && u.tag === 1));

us = setup('harpy');
FO.applyStatus(us[0], 'frozen', 2, foe()); tick(); FO.clearStatus(us[0], 'frozen'); tick();
check('a harpy frozen and thawed becomes a gargoyle', is(us[0], 'gargoyle'), us[0].def.id);

us = setup('alchemist');
FO.applyStatus(us[0], 'oiled', 5, foe()); us[0].oiled = true; FO.applyStatus(us[0], 'poison', 5, foe()); tick();
check('an alchemist oiled and poisoned becomes a slime', is(us[0], 'slime'), us[0].def.id);

us = setup('ninja', 'ninja_smoke');
for (let i = 0; i < 3; i++) { us[0].hidden = true; tick(); us[0].hidden = false; FO.clearStatus(us[0], 'smoke'); tick(); }
check('a smoke-bomb ninja that vanishes three times becomes a doppelgänger', us[0].acc === 'doppelganger', us[0].def.id);

us = setup('witch'); let fs = W.units.filter(u => u.alive && u.team !== FO.lv.ME).slice(0, 3);
for (const f of fs) FO.applyStatus(f, 'hexed', 9, us[0]); tick();
check('a witch with three enemies hexed becomes a medusa', W.units.some(u => u.alive && is(u, 'medusa')), us.map(u => u.def.id));
const med = W.units.find(u => u.acc === 'medusa');
check('only one of the platoon becomes it', W.units.filter(u => u.acc === 'medusa').length === 1);

us = setup('witch', 'witch_piper'); fs = W.units.filter(u => u.alive && u.team !== FO.lv.ME).slice(0, 4);
for (const f of fs) FO.applyStatus(f, 'song', 9, us[0]); FO.applyStatus(us[0], 'wet', 5, us[0]); tick();
check('a soaked piper with four under her tune becomes a siren', is(us[0], 'siren'), us[0].def.id);

us = setup('mouse', 'mouse_vampbat');
for (let i = 0; i < 4; i++) FO.kill(foe(), us[0]);
check('a vampire bat with four kills becomes a vampire', is(us[0], 'vampire'), us[0].def.id);

us = setup('snake', 'snake_anaconda');
for (let i = 0; i < 3; i++) FO.kill(foe(), us[0], { quiet: true });
check('an anaconda that swallows three becomes a hydra', is(us[0], 'hydra'), us[0].def.id);
check('the hydra arrives cut down to size', us[0].maxHp < FO.units.hydra.hp && us[0].hitMul < 1, [us[0].maxHp, FO.units.hydra.hp]);

us = setup('lizard', 'lizard_komodo');
us[0].kills = 6; FO.applyStatus(us[0], 'burn', 5, us[0]); tick();
check('a komodo fed six and set alight becomes a dragon', is(us[0], 'dragon'), us[0].def.id);
// the platoon keeps it: end the battle, then the next battle starts with one dragon in the platoon
for (const u of W.units.filter(u => u.alive && u.team !== FO.lv.ME)) FO.kill(u, us[0]);
FO.test.run(5);
check('the platoon keeps its odd one after the battle', JSON.stringify(R.state.platoons[0].s) === '{"id":"dragon","n":1}', R.state.platoons[0].s);
FO.resetBattle(); FO.lv.start(R.def()); FO.withSeed(8, () => R.lineUp()); FO.startBattle();
const mineNow = W.units.filter(u => u.team === FO.lv.ME && u.tag === 1);
check('and brings it to the next battle', mineNow.filter(u => u.def.id === 'dragon').length === 1 && mineNow.filter(u => u.def.id === 'lizard_komodo').length === mineNow.length - 1, mineNow.map(u => u.def.id));

us = setup('hedgehog'); W.time = 25; for (const u of W.units.filter(u => u.alive && u.team !== FO.lv.ME)) FO.kill(u, null); FO.test.run(30);
check('an untouched, idle hedgehog in a won fight becomes the tortoise', R.state.platoons[0].s && R.state.platoons[0].s.id === 'zeno', R.state.platoons[0].s);

FO.flags.accidents = false; us = setup('goblin'); FO.applyStatus(us[0], 'burn', 5, us[0]); FO.kill(foe(), us[0]);
check('with the flag off nothing changes', us[0].def.id === 'goblin'); FO.flags.accidents = true;
check('each accident announced itself', ['imp', 'ghost', 'crypt', 'gargoyle', 'slime', 'doppelganger', 'medusa', 'siren', 'vampire', 'hydra', 'dragon', 'zeno'].every(id => seen.includes(id)), seen);
check('anomalies are off unless asked for', WAS === false, WAS);
console.log(`${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
