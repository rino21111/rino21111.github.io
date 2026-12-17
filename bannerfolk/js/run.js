/* =====================================================================
   BANNERFOLK · the run (a roguelite of platoons)
   An act is seven battles, each on a different map. Battle 4 is harder
   (an elite) and battle 7 is a boss; what those two involve is known from
   the start, so everything before them is preparation.
   A run is two acts (FO.flags.acts, ?acts=off): the first boss down brings a
   heart back, relics to choose from and a new road of battles 8 to 14 against
   grown forms. FO.flags.harder (?harder=off): every enemy's points times
   FO.run.tune.foe.
   Your army is made of PLATOONS: a kind of fighter and how many of them.
   You start with three, chosen from six. A platoon is placed whole and
   fights; whoever falls is back for the next battle, so every battle is
   fought at full strength and can be a close one. Between battles is the
   CAMP: recruit one new platoon from three (free), and spend gold in the
   store on making the army bigger. Lose one battle and the run is over.

   A battle is an ordinary level (js/levels.js) made on the spot, on a map from the generator.
     FO.run.state        { seed, battle, gold, slots, platoons: [{ t, n, max }], recruits, over, best } or null
     FO.run.TYPES        the kinds of platoon: id -> { id, name, u (unit id), n, kind: 'line' | 'shot' | 'odd' }
     FO.run.offer(seed) / begin(ids, seed) / abandon()
     FO.run.track()      the seven battles: [{ k, name, kind, hint, done, next }]  (name and hint only where they are known)
     FO.run.def()        the level for the next battle
     FO.run.place(i, x, y) / lineUp() / placed(i)     putting platoons on the field
     FO.run.recruit(t) / dismiss(i) / enlarge(i) / buySlot() / reroll()   the camp; each returns true if it happened
     FO.run.cost         { enlarge, slot, reroll }
     Evolving (FO.flags.evolve): a platoon whose fighter is on a tree (js/trees.js) can grow along it in camp, one step
     at a time: a base has two or more ways to go, and each step leads to the next along its way.  A platoon keeps the form it has reached as p.f.
       FO.run.canEvolve(i) / evolveOffer(i)   the forms platoon i could become now
       FO.run.evolve(i, id) / unlearn(i) / evolveCost(i, id)     take a step (for gold), or go back one (free, no refund)
       FO.run.unitOf(p) / nameOf(p)           the unit a platoon is made of now, and what to call it
     FO.run.last         what the last battle did: { win, battle, gold, platoons: [{ name, before, after }], done }
     FO.run.byId('run-4')   battle 4 on a fixed map with nothing of yours on it (for the lab)
   Everything random comes from the run's seed.
   ===================================================================== */
(function () {
'use strict';
if (window.FO.flags.fine) return;
const FO = window.FO, world = FO.world, T = FO.TILE, KEY = 'svgwars.run2', ME = 0;
const ZONE = [2, 2, 28, 42], START_SLOTS = 5, MAX_SLOTS = 7, START_GOLD = 40;
const P = (id, name, u, n, kind) => ({ id, name, u, n, kind, retired: !!(FO.units[u] && FO.units[u].hidden) });      // (retired: no longer offered; a saved run that has one keeps it)
const LIST = [
  P('mob', 'Peasant mob', 'peasant', 20, 'line'), P('pikes', 'Pike block', 'pikeman', 10, 'line'), P('knights', 'Knights', 'knight', 4, 'line'),
  P('shields', 'Shield wall', 'shielder', 5, 'line'), P('vikings', 'Vikings', 'viking', 4, 'line'), P('bones', 'Skeletons', 'skeleton', 30, 'line'),
  P('archers', 'Archers', 'archer', 8, 'shot'), P('fire', 'Fire archers', 'firearcher', 4, 'shot'), P('snow', 'Snowmen', 'snowman', 6, 'shot'), P('marks', 'Marksmen', 'sniper', 2, 'shot'),
  P('storm', 'Storm wizards', 'wizard', 3, 'shot'), P('flame', 'Fire wizards', 'firewizard', 3, 'shot'), P('tide', 'Water wizards', 'waterwizard', 3, 'shot'), P('gale', 'Air wizards', 'airwizard', 3, 'shot'),
  P('ninjas', 'Ninjas', 'ninja', 6, 'odd'), P('healers', 'Healers', 'medic', 3, 'odd'), P('bombers', 'Bombers', 'bomber', 2, 'odd'),
  // the first wave of the bigger roster (js/roster.js)
  P('axes', 'Axemen', 'axeman', 4, 'line'), P('golem', 'A golem', 'golem', 1, 'line'), P('troll', 'A troll', 'troll', 1, 'line'),
  P('xbows', 'Crossbowmen', 'crossbow', 4, 'shot'), P('javelins', 'Javelin throwers', 'javelin', 8, 'shot'), P('frost', 'Frost wizards', 'frostwizard', 3, 'shot'), P('engine', 'A catapult', 'catapult', 1, 'shot'),
  P('lancers', 'Lancers', 'lancer', 3, 'odd'), P('harpies', 'Harpies', 'harpy', 9, 'odd'), P('banshees', 'Banshees', 'banshee', 3, 'odd'), P('builders', 'Builders', 'builder', 16, 'odd'), P('colours', 'The colours', 'bearer', 4, 'odd'),
  // ...and the second
  P('phalanx', 'A phalanx', 'hoplite', 9, 'line'), P('wolves', 'Werewolves', 'werewolf', 2, 'line'), P('mummies', 'Mummies', 'mummy', 2, 'line'),
  P('longbows', 'Longbowmen', 'longbow', 3, 'shot'), P('grenades', 'Grenadiers', 'grenadier', 3, 'shot'),
  P('nets', 'Net fighters', 'netter', 5, 'odd'), P('knives', 'Assassins', 'assassin', 3, 'odd'), P('goblins', 'Goblins', 'goblin', 40, 'odd'), P('valkyrie', 'A valkyrie', 'valkyrie', 1, 'odd'), P('witches', 'Witches', 'witch', 2, 'odd'),
  // ...and the trees (js/trees.js): the two bases that had no platoon
  P('flasks', 'Alchemists', 'alchemist', 3, 'shot'), P('necros', 'Necromancers', 'necromancer', 2, 'odd'),
  // ...and the beasts' trees (the war dogs became boars)
  P('bees', 'Bee swarm', 'bee', 30, 'odd'), P('monkeys', 'Monkeys', 'monkey', 7, 'line'), P('cubs', 'Lion cubs', 'cub', 7, 'line'), P('snakes', 'Snakes', 'snake', 20, 'odd'),
  P('lizards', 'Lizards', 'lizard', 10, 'line'), P('tadpoles', 'Tadpoles', 'tadpole', 14, 'odd'), P('mice', 'Mice', 'mouse', 50, 'odd'), P('hedgehogs', 'Hedgehogs', 'hedgehog', 12, 'line'),
  P('skunks', 'Skunks', 'skunk', 6, 'shot'), P('boars', 'Boars', 'boar', 4, 'line'),
  // ...and the baby dragons (FO.flags.dragontree)
  P('dragons', 'A baby dragon', 'babydragon', 1, 'odd'),
  // ...and the other myths (FO.flags.mythtrees2): each has a tree. The hydra and the worm start as a hatchling and a grub
  ...(FO.flags.mythtrees2 !== false && FO.trees && FO.trees.zombie ? [
    P('zombies', 'Zombies', 'zombie', 4, 'line'), P('vampires', 'Vampires', 'vampire', 3, 'line'), P('ghosts', 'Ghosts', 'ghost', 6, 'odd'), P('imps', 'Imps', 'imp', 10, 'odd'), P('slimes', 'Slimes', 'slime', 4, 'line'),
    P('medusa', 'A medusa', 'medusa', 1, 'odd'), P('minotaur', 'A minotaur', 'minotaur', 1, 'line'), P('cerberus', 'A cerberus', 'cerberus', 1, 'line'), P('dryads', 'Dryads', 'dryad', 4, 'shot'), P('gargoyles', 'Gargoyles', 'gargoyle', 3, 'odd'),
    P('crypts', 'Crypts', 'crypt', 2, 'odd'), P('sirens', 'Sirens', 'siren', 3, 'odd'), P('doubles', 'Doppelgängers', 'doppelganger', 3, 'odd'), P('hydra', 'A hydra hatchling', 'hydraling', 1, 'line'), P('grub', 'A sand-grub', 'grub', 1, 'odd'),
  ] : []),
].filter(p => FO.units[p.u]);
// The tuned set (FO.flags.tuned, on since Ryan said "turn on", 21 November; ?tuned=off; lab/reports/cut.md). A recruit is a free pick of one in three, so every offer should be
// a real one. Three things made some not: fourteen platoons are only a step of another tree bought ready-made (MID: you reach
// them by evolving, so nothing is lost); platoons began anywhere from 60 to 315 points (SIZE evens them to about 150-180);
// and alchemists end runs sooner in every set of bot runs (CUT, until they are mended). A saved run keeps what it has.
if (FO.flags.tuned === true) {
  const SIZE = { witches: 5, valkyrie: 2, bees: 50, bombers: 3, mice: 80, mummies: 3, banshees: 4, sirens: 4, crypts: 3, necros: 3, harpies: 5, goblins: 28 }, CUT = { flasks: 1 };
  for (const p of LIST) { const d = FO.units[p.u]; if (SIZE[p.id]) p.n = SIZE[p.id]; if (CUT[p.id] || (d.tree && d.tree.tier > 0)) p.cut = true; }
}
// FO.flags.even (?even=off), 22 November: sizes again, from every kind tried as one free pick beside the same partners in
// battles 1, 3 and 4 (lab/startsim.js, lab/gen/starts.py). SIZE went by points; this goes by battles won. Crypts, banshees
// and necromancers go back to what they were before SIZE, three dryads and three zombies not four; a bigger mob, ten
// monkeys, two minotaurs. (Zombies stay the best pick against a mob: see the infect trait in js/mechanics.js.)
if (FO.flags.tuned === true && FO.flags.even !== false) {
  const SIZE2 = { crypts: 2, banshees: 3, necros: 2, dryads: 3, zombies: 3, mob: 24, monkeys: 10, minotaur: 2 };
  for (const p of LIST) if (SIZE2[p.id]) { p.n = SIZE2[p.id]; if (p.id === 'minotaur') p.name = 'Minotaurs'; }
}
// FO.flags.picks (?picks=off), 22 November: the three free picks that stayed weak. An empty place scores about -23 on the
// same measure and ten imps scored -14, ten lizards -9, four sirens -12 (hardly more than one). Lizards and imps come in
// greater numbers; the imp and the siren have new rules of their own (js/content/units.js, kw-catch in js/mechanics.js).
if (FO.flags.tuned === true && FO.flags.picks !== false) { const SIZE3 = { lizards: 14, imps: 12 }; for (const p of LIST) if (SIZE3[p.id]) p.n = SIZE3[p.id]; }
const TYPES = {}; for (const p of LIST) TYPES[p.id] = p;
const evo = () => FO.flags.evolve && FO.trees;
const onTree = id => !!(FO.units[id] && FO.units[id].tree);
const canEvo = t => !!(TYPES[t] && FO.treeChildren && FO.treeChildren(TYPES[t].u).length);      // (which kinds of platoon can grow)
const OFFERED = LIST.filter(p => !p.retired && !p.cut);
const ofKind = k => OFFERED.filter(p => p.kind === k).map(p => p.id);
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const take = (r, list, n) => { const a = list.slice(), out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; };

// ---- maps: a different one every battle, from the map generator (js/mapgen.js) with the battle's dice. Your half is
// kept open enough to deploy in, and the ground where the enemy stands is kept clear.
const KEEP = [
  { c0: ZONE[0], r0: ZONE[1], c1: ZONE[2], r1: ZONE[3], solid: 0.1 }, { c0: 46, r0: 2, c1: 68, r1: 42, solid: 0.1 },
  { c0: 49, r0: 14, c1: 56, r1: 31, clear: true }, { c0: 56, r0: 14, c1: 62, r1: 31, clear: true },
  { c0: 50, r0: 3, c1: 58, r1: 10, clear: true }, { c0: 50, r0: 35, c1: 58, r1: 42, clear: true },
];
function map(seed) { FO.mapgen.apply(FO.mapgen.make(seed, { cols: world.TC, rows: world.TR, keep: KEEP })); }
// ---- the act: seven battles ----
const AT = { front: [52, 22, 3, 14], back: [59, 22, 2, 14], north: [54, 6, 4, 3], south: [54, 38, 4, 3] };
// Each battle of the act is one of a few enemies (FO.flags.run3): which one is dice at the start of the run, and the elite and
// the boss are told from the start, so a run is built toward them. The first of each is the act as it always was.
const ACTS = [
  [{ name: 'Bandits', pts: 260, hint: 'A mob of peasants with a few archers behind.', mix: [['peasant', 0.65, 'front'], ['archer', 0.35, 'back']] },
   { name: 'Goblins', pts: 260, hint: 'A rabble of goblins, brave while they are many. Some leave glue behind them.', mix: [['goblin', 0.7, 'front'], ['gob_glue', 0.3, 'front']] }],
  [{ name: 'Bowmen', pts: 400, hint: 'Archers behind a screen of knights.', mix: [['archer', 0.6, 'back'], ['knight', 0.4, 'front']] },
   { name: 'The bone pit', pts: 400, hint: 'Skeletons in front, and more behind throwing bones that spoil your shooters’ aim.', mix: [['skeleton', 0.55, 'front'], ['skel_thrower', 0.45, 'back']] }],
  [{ name: 'Raiders', pts: 730, hint: 'Vikings in front, and ninjas in the north corner looking for someone soft.', mix: [['viking', 0.6, 'front'], ['ninja', 0.4, 'north']] },
   { name: 'Harpies', pts: 660, hint: 'Pikemen hold the middle while harpies come over both flanks, lift your fighters and drop them on their friends.', mix: [['pikeman', 0.4, 'front'], ['harpy', 0.3, 'north'], ['harpy', 0.3, 'south']] }],
  [{ name: 'The shield wall', pts: 600, kind: 'elite', hint: 'Shield bearers in front of archers and a wizard. Arrows don’t get through the front of it: something has to go through or round.',
     mix: [['shielder', 0.4, 'front'], ['archer', 0.4, 'back'], ['wizard', 0.2, 'back']] },
   { name: 'The coven', pts: 860, kind: 'elite', hint: 'Halberdiers (a charge that reaches them goes down) guard witches who turn your best fighters into frogs.',
     mix: [['pike_halberd', 0.45, 'front'], ['witch', 0.3, 'back'], ['witch_frog', 0.25, 'back']] },
   { name: 'The siege', pts: 1000, kind: 'elite', hint: 'A catapult behind a phalanx. Its boulders break walls and crowds: get to it, or spread out.',
     mix: [['hoplite', 0.6, 'front'], ['catapult', 0.4, 'back']] }],
  [{ name: 'Sappers', pts: 1080, hint: 'Vikings, and behind them bombers with lit fuses.', mix: [['viking', 0.55, 'front'], ['bomber', 0.45, 'back']] },
   { name: 'Winter', pts: 810, hint: 'A troll in front of snowmen and frost wizards. Get wet and you freeze; fire is what a troll fears.', mix: [['troll', 0.3, 'front'], ['snowman', 0.4, 'back'], ['frostwizard', 0.3, 'back']] }],
  [{ name: 'The hunt', pts: 960, hint: 'A rhino with a run-up, Vikings beside it, and boars coming round the north.', mix: [['rhino', 0.3, 'front'], ['viking', 0.4, 'front'], ['boar', 0.3, 'north']] },
   { name: 'The charge', pts: 1450, hint: 'Lancers with a long run-up, paladins behind them, and crossbows whose bolts go through two.', mix: [['lancer', 0.45, 'front'], ['knight_paladin', 0.3, 'front'], ['crossbow', 0.25, 'back']] }],
  [{ name: 'The Ogre', pts: 940, kind: 'boss', hint: 'An ogre: slow, huge, and it flattens whatever stands next to it. Knights round it, archers and fire wizards behind.',
     mix: [['ogre', 0.36, 'front'], ['knight', 0.3, 'front'], ['archer', 0.18, 'back'], ['firewizard', 0.16, 'back']] },
   { name: 'The Lich', pts: 880, kind: 'boss', hint: 'A lich and his necromancers raise everyone who falls. Mummies curse whoever kills them, banshees wail from the north.',
     mix: [['necro_lich', 0.2, 'back'], ['necromancer', 0.15, 'back'], ['mummy', 0.3, 'front'], ['skeleton', 0.15, 'front'], ['banshee', 0.2, 'north']] },
   { name: 'The forge', pts: 1660, kind: 'boss', hint: 'A lava-golem that sets the ground alight, alchemists throwing burning oil, and fire archers. Water puts it out.',
     mix: [['golem_lava', 0.35, 'front'], ['alch_firebrand', 0.35, 'back'], ['firearcher', 0.3, 'back']] }],
];
// The second act (FO.flags.acts): seven more battles, 8 to 14, against grown forms. Its elite is battle 11 and its boss battle 14.
const PER = ACTS.length;
ACTS.push(
  [{ name: 'The pack', pts: 2060, hint: 'Villagers until they are hurt, then wolves. Howlers frighten whoever is near, and alphas hit the frightened double.', mix: [['wolf_howler', 0.35, 'front'], ['wolf_alpha', 0.45, 'front'], ['boar_warthog', 0.2, 'north']] },
   { name: 'The legion', pts: 2000, hint: 'A phalanx that halves shots, arbalests whose bolts pin, and war drums that send the line charging.', mix: [['hoplite_phalanx', 0.45, 'front'], ['crossbow_arbalest', 0.35, 'back'], ['bearer_drummer', 0.2, 'front']] }],
  [{ name: 'The marsh', pts: 1220, hint: 'Bog-trolls heal in their own mud, bullfrogs croak everyone near them flat, and a plague-witch’s hex jumps to the next fighter.', mix: [['troll_bog', 0.5, 'front'], ['frog_bull', 0.38, 'front'], ['witch_plague', 0.12, 'back']] },
   { name: 'The menagerie', pts: 2120, hint: 'Gorillas send whole men flying, tigers finish the badly hurt, and rocs drop things on the rest.', mix: [['gorilla', 0.35, 'front'], ['cub_tiger', 0.35, 'front'], ['harpy_roc', 0.3, 'north']] }],
  [{ name: 'The storm', pts: 1500, hint: 'Storm-harpies soak whoever is under them, and thunderheads run lightning through the wet. Spiked shields hold the front.', mix: [['shield_spiked', 0.35, 'front'], ['harpy_storm', 0.35, 'north'], ['waterwizard_thunder', 0.3, 'back']] },
   { name: 'Deep winter', pts: 1800, hint: 'Stone-trolls shrug off shots. Blizzards chill everyone near, and what freezes a glacier wizard shatters.', mix: [['troll_stone', 0.4, 'front'], ['snow_blizzard', 0.25, 'back'], ['frostwizard_glacier', 0.35, 'back']] }],
  [{ name: 'The mirror wall', pts: 1610, kind: 'elite', hint: 'Mirror shields send every shot back at whoever shot it. Marksmen pick off your biggest, and surgeons mend the wall.',
     mix: [['shield_mirror', 0.4, 'front'], ['archer_marksman', 0.35, 'back'], ['medic_surgeon', 0.25, 'back']] },
   { name: 'The choir', pts: 2660, kind: 'elite', hint: 'Pipers make small fighters dance until something hits the piper. The choir doubles what a dancer takes, and a scream sends the living running. Impalers wait in front.',
     mix: [['pike_impaler', 0.35, 'front'], ['witch_piper', 0.2, 'back'], ['witch_choir', 0.2, 'back'], ['necro_banshee', 0.25, 'back']] },
   { name: 'The battery', pts: 2790, kind: 'elite', hint: 'Trebuchets knock a whole crowd down, shields or not, behind pavises and chain-fuse bombers. Get to them, or spread out.',
     mix: [['shield_pavise', 0.3, 'front'], ['catapult_trebuchet', 0.45, 'back'], ['bomber_chain', 0.25, 'back']] }],
  [{ name: 'The crusade', pts: 2720, hint: 'Templars: fire, poison and hexes cannot touch them. A prophet heals them all, and an oathkeeper will not let them fall.', mix: [['knight_templar', 0.45, 'front'], ['lancer', 0.25, 'front'], ['medic_prophet', 0.15, 'back'], ['bearer_oath', 0.15, 'front']] },
   { name: 'The dead march', pts: 2130, hint: 'Whoever a zombie kills gets up a zombie. Mummies curse their killers, and every death raises a skeleton for the grave-lords.', mix: [['zombie', 0.35, 'front'], ['mummy', 0.3, 'front'], ['necro_lord', 0.15, 'back'], ['necro_souls', 0.2, 'back']] }],
  [{ name: 'Stampede', pts: 2700, hint: 'Woolly rhinos run straight through anything smaller. War-pigs in iron plate beside them, and a minotaur coming round the north.', mix: [['rhino_woolly', 0.4, 'front'], ['boar_warpig', 0.35, 'front'], ['minotaur', 0.25, 'north']] },
   { name: 'The quarry', pts: 2900, hint: 'Golems whose blows knock everyone near them down, and glyptodons with a shell like a boulder. Catapults behind.', mix: [['golem_quake', 0.4, 'front'], ['hog_glypto', 0.35, 'front'], ['catapult', 0.25, 'back']] }],
  [{ name: 'The Ogre brothers', pts: 3100, kind: 'boss', hint: 'Ogres: two flatten you, one throws your fighters at each other, one grows with every kill. Goblins at their feet.',
     mix: [['ogre_bully', 0.4, 'front'], ['ogre_hurler', 0.21, 'front'], ['ogre_glutton', 0.19, 'front'], ['gob_giantkiller', 0.2, 'front']] },
   { name: 'The Worm', pts: 3170, kind: 'boss', hint: 'A giant worm that tunnels and comes up under crowds: spread out. Thorn dryads hold whoever comes close.',
     mix: [['worm', 0.9, 'front'], ['dryad', 0.1, 'front']] },
   { name: 'The gate', pts: 2760, kind: 'boss', hint: 'Cerberus guards its ground: three bites, and no back to stab. Soul-eaters feed on every death, and minotaurs hold the flanks.',
     mix: [['cerberus', 0.4, 'front'], ['necro_souls', 0.25, 'back'], ['minotaur', 0.35, 'south']] }],
);
// The curve (FO.flags.curve, ?curve=off; 21 November, Ryan: "most of the battles are a steamroll with zero thought still").
// The sensible bot won battles 6, 7 (the boss) and 14 (the last boss) more often than battles 2, 9 and 12: a few walls and a
// lot of pushovers. Each enemy's points are moved towards a curve that starts easy and makes the elite and the bosses the
// hardest (lab/results/core2/curve.json has the old points and how these were reached).
const CURVE = { 'Bandits': 1.02, 'Goblins': 1.15, 'Bowmen': 0.94, 'The bone pit': 0.85, 'Harpies': 0.87, 'Raiders': 1.08, 'The coven': 1.1, 'The shield wall': 1.03, 'The siege': 1.02, 'Sappers': 0.98, 'Winter': 1.08, 'The charge': 1.05, 'The hunt': 1.18, 'The Lich': 1.3, 'The Ogre': 1.3, 'The forge': 1.25, 'The legion': 0.88, 'The pack': 1.13, 'The marsh': 0.82, 'The menagerie': 0.9, 'Deep winter': 0.97, 'The storm': 1.04, 'The battery': 1.01, 'The choir': 1.05, 'The mirror wall': 0.86, 'The crusade': 0.82, 'The dead march': 0.81, 'Stampede': 0.97, 'The quarry': 1.19, 'The Ogre brothers': 1.3, 'The Worm': 1.3, 'The gate': 1.3 };
if (FO.flags.curve !== false) for (const a of ACTS) for (const w of a) if (CURVE[w.name]) w.pts = Math.round(w.pts * CURVE[w.name] / 10) * 10;
// FO.flags.flat (?flat=off), 22 November: every battle about as hard as the next for one player. Measured at three skulls with
// the same bot against enemies of three sizes (lab/results/feel/, lab/gen/flatten.py): before this, a player who won the
// first three battles 95% of the time won the first boss 35%. One number per battle, on top of CURVE.
const FLAT = [2, 1.57, 1.6, 1.25, 1.31, 1.06, 0.88, 0.97, 1.16, 0.88, 0.76, 1.07, 0.77, 0.97];      // (two passes: lab/results/feel/*-off, then feel/p2; battles 3 and 11 eased after feel/p3, checked in feel/p4)
if (FO.flags.flat !== false) ACTS.forEach((a, k) => { for (const w of a) w.pts = Math.round(w.pts * (FLAT[k] || 1) / 10) * 10; });
// FO.flags.even (?even=off), 22 November: the enemies of one battle about as hard as each other. In the bot runs behind
// FLAT the same armies won 91% of first tries against The mirror wall and 35% against The choir, which share a battle
// (lab/gen/foes.py, lab/results/feel/p3 and p4; checked in feel/p5, where each is within ten points of its battle; the choir and the battery
// nudged once more after feel/p6, not re-measured). One number
// per enemy, on top of CURVE and FLAT; an enemy not listed is 1.
const EVEN = { 'Bandits': 0.9, 'Goblins': 1.13, 'The coven': 0.88, 'The siege': 1.09, 'Sappers': 1.13, 'Winter': 0.91, 'The hunt': 1.05, 'The forge': 0.94, 'The legion': 0.96, 'The pack': 1.05, 'The marsh': 1.13, 'The menagerie': 0.93, 'Deep winter': 0.93, 'The storm': 1.1, 'The battery': 1.06, 'The choir': 0.8, 'The mirror wall': 1.4, 'The Worm': 0.91, 'The gate': 1.17 };
if (FO.flags.even !== false) for (const a of ACTS) for (const w of a) if (EVEN[w.name]) w.pts = Math.round(w.pts * EVEN[w.name] / 10) * 10;
// FO.flags.polish (?polish=off), 22 November ("continue until game is in a strong state"): the shape once more, from 380 runs
// after `even` and `picks` (lab/results/feel/p6 to p8). Two players of different strength agreed on three battles: the
// first boss was won 71% and 79% of first tries where the battles round it were 68% and 80%; the second elite 40% and 52%;
// the last boss 43% and 44%. Battle 8 was a dip for the weaker of the two only, so it moves half as far.
const FLAT2 = { 7: 1.15, 8: 0.92, 11: 0.87, 14: 0.9 };
if (FO.flags.polish !== false) ACTS.forEach((a, k) => { if (FLAT2[k + 1]) for (const w of a) w.pts = Math.round(w.pts * FLAT2[k + 1] / 10) * 10; });
// FO.flags.strong: the enemies of one battle evened a second time, on 3,000 first tries pooled from every set of bot runs
// since EVEN (lab/gen/foes.py; about seven tenths of each gap). The troll is half as strong again under the same flag and
// costs what it did, so the three enemies with trolls got harder: Winter by the nine points it was easy (left alone), Deep
// winter and The marsh by more (a second set of runs, lab/results/feel/q3: -12 and -27; then lab/runcal.js on the armies
// that reached them, until each won as often as the other enemy of its battle), which is in their numbers here. Battles 2, 9
// and 11 were then easier than their neighbours for both bot players (q4), so their enemies are a little bigger.
const EVEN2 = { 'Bowmen': 1.08, 'The bone pit': 1.03, 'The menagerie': 1.12, 'The coven': 0.9, 'The siege': 1.05, 'Sappers': 0.94, 'The charge': 0.95, 'The hunt': 1.1, 'The Lich': 0.92, 'The Ogre': 1.1, 'The marsh': 0.71, 'Deep winter': 0.8, 'The battery': 1.1, 'The choir': 0.93, 'The mirror wall': 1.15, 'The crusade': 1.05, 'The dead march': 0.94, 'The quarry': 0.96, 'The Ogre brothers': 0.85, 'The Worm': 1.15 };
if (FO.flags.strong !== false) for (const a of ACTS) for (const w of a) if (EVEN2[w.name]) w.pts = Math.round(w.pts * EVEN2[w.name] / 10) * 10;
const ACT = ACTS.map(a => a[0]);      // (the act as it always was: every battle's first enemy)
const run3 = () => FO.flags.run3 !== false;
const acts = () => run3() && FO.flags.acts !== false;      // (two acts: fourteen battles)
const N = () => (acts() ? ACTS.length : PER);
// FO.flags.horde (?horde=off): the army keeps growing. A run starts with five places and can have twelve, and a place is cheap.
const horde = () => run3() && FO.flags.horde !== false;
const maxSlots = () => (horde() ? run.tune.placesMax : MAX_SLOTS);
// FO.flags.levels (?levels=off): a run is begun at one of three levels (state.level, 1 to 3). Each is [points x at battle 1,
// how much more by the last battle]: the enemy grows faster than the old flat number, so the end of a run pushes back.
// The level a new player starts at. Ryan steamrolled the old two skulls (22 November). Under FO.flags.flat the ladder is
// new: its two skulls is about a quarter harder for the bot than the old one, its three about 60%, and renown takes a
// player up from two without costing hearts, where coming down from three costs them. So: two. The key is renamed
// whenever the ladder or the default changes, so a level remembered from before does not hold the old one in place.
const LEVEL_KEY = 'svgwars.level.c', LEVEL0 = 2;
let levelPick = LEVEL0; try { levelPick = Math.max(1, Math.min(5, +(localStorage.getItem(LEVEL_KEY) || LEVEL0))) || LEVEL0; } catch (e) { /* not remembered */ }
const foeMul = k => { if (!run3() || FO.flags.harder === false) return 1;
  const L = FO.flags.levels !== false && state && state.level ? run.tune.levels[state.level - 1] : null;
  return (L ? L[0] * (1 + L[1] * (k - 1) / (ACTS.length - 1)) : (run.tune.foe || 1)) * (FO.flags.tuned === true ? run.tune.tunedFoe || 1 : 1) * (holds('idol') ? 1.1 : 1) * renownMul(); };      // (tuned: every pick is a good one, so the same bots won twice as often; enemies x1.1 puts that back)
// FO.flags.renown (?renown=off): the enemy answers how the last battle went. A battle won with most of the army standing
// puts renown up a step (two for a walkover); a loss takes it down (two when the enemy was hardly hurt). Each step is
// tune.renown more enemy, between renownMin and renownMax steps, and tune.renownPay more gold for the win. So an army far
// ahead meets more, an army behind meets less, and a retried battle is a smaller one.
const renownOn = () => run3() && FO.flags.renown !== false && FO.flags.harder !== false;
const renownMul = () => (renownOn() && state && state.renown ? 1 + run.tune.renown * state.renown : 1);
function renownAfter(win, kept, hurt) {
  if (!renownOn()) return 0; const t = run.tune, was = state.renown || 0;
  const d = win ? (kept >= t.renownWalk ? 2 : kept >= t.renownEasy ? 1 : 0) : (hurt < t.renownWall ? -2 : -1);
  state.renown = Math.max(t.renownMin, Math.min(t.renownMax, was + d)); return state.renown - was;
}
const OLD = [230, 380, 640, 670, 900, 1550, 1550].map((pts, i) => Object.assign({}, ACT[i], { pts }));      // (the old rules' act, as it was)
const pick = k => (!run3() ? OLD[k - 1] : state && state.act ? ACTS[k - 1][state.act[k - 1]] || ACT[k - 1] : ACT[k - 1]);
// relics that change the run itself, not the battle (js/relics.js, FO.flags.relics3): gold, prices, hearts, what is offered
const holds = id => FO.flags.relics !== false && FO.flags.relics3 !== false && !!(state && state.relics && state.relics.includes(id));
const reward = k => Math.round((50 + 10 * k + (ACT[k - 1].kind === 'elite' ? 40 : 0)) * (state && chosen() && chosen().hard ? run.tune.hardPay : 1) / 5) * 5 + (holds('tithe') ? 15 : 0) + (holds('idol') ? 30 : 0) + (renownOn() && state && state.renown > 0 ? run.tune.renownPay * state.renown : 0);
function enemy(b, w) {
  // (a box is made wider and taller when what has to stand in it would not fit: a big rabble, or a hard battle)
  const need = {}, count = ([id, share]) => Math.max(1, Math.round(w.pts * share / FO.units[id].cost));
  for (const m of w.mix) if (FO.units[m[0]]) need[m[2]] = (need[m[2]] || 0) + count(m) * Math.pow(FO.units[m[0]].r * 2.5 / T, 2) * 1.35;
  for (const m of w.mix) {
    const u = FO.units[m[0]]; if (!u) continue;
    let [c, r, bw, bh] = AT[m[2]];
    if (need[m[2]] > bw * bh) { const tall = m[2] === 'front' || m[2] === 'back'; bh = Math.min(tall ? 30 : 5, Math.max(bh, need[m[2]] / bw)); bw = Math.max(bw, need[m[2]] / bh); if (m[2] === 'front') c += (bw - AT.front[2]) / 4; }
    b.troop(m[0], 1, c, r, bw, bh, count(m));
  }
}
// ---- the road (FO.flags.runmap): the act as a branching map. Eleven steps: the seven battles, with stops between some of
// them. Where the road forks you choose: an ordinary battle or a hard one (more enemies, more gold, veteran recruits), a
// shrine (a heart back, or a free step of evolving), a market (platoons for gold) or an event (a choice with a price).
//   state.map    the steps: [[node, ...], ...]; a node is { t: 'b', k, j, hard } or { t: 'shrine' | 'market' | 'event', e }, and
//                node.to lists which nodes of the next step it leads to
//   state.pos    [step, index] of where you are (null before the first battle); state.path, everywhere you have been
//   state.sel    which node of the next step you have chosen to fight (null: not chosen yet)
//   state.stop   the stop you are standing at and have not finished with: { kind, e, goods }
const runmap = () => run3() && FO.flags.runmap !== false;
const ROAD = [['b', 1, 1], ['b', 2, 2], ['s', 0, 3], ['b', 3, 3], ['s', 0, 2], ['b', 4, 1], ['s', 0, 3], ['b', 5, 3], ['b', 6, 2], ['s', 1, 2], ['b', 7, 1]];
const EVENTS = {
  deserters: { name: 'Deserters', a: 'Take them in', an: 'Free platoon. Next loss costs ♥♥.', b: 'Send them off', bn: '+20g' },
  dice: { name: 'Dice game', a: 'Stake 40g', an: 'Even odds to win 100g.', b: 'Walk on', bn: '' },
  lender: { name: 'Moneylender', a: 'Borrow', an: '+120g for a ♥.', b: 'Walk on', bn: '' },
  drill: { name: 'Drill sergeant', a: 'Drill', an: 'A platoon grows. Next enemy +35%.', b: 'Walk on', bn: '' },
  // the second batch (FO.flags.events2; ?events2=off leaves only the four above on new roads)
  mercs: { name: 'Mercenaries', a: 'Hire', an: 'A veteran platoon, for gold.', b: 'Walk on', bn: '', v2: 1 },
  scout: { name: 'Scout', a: 'Pay 30g', an: 'Next enemy −25%.', b: 'Walk on', bn: '', v2: 1 },
  pilgrims: { name: 'Pilgrims', a: 'Give 50g', an: '+♥', b: 'Walk on', bn: '', v2: 1 },
  bounty: { name: 'Bounty', a: 'Take it', an: 'Next win pays ×2. Next loss costs ♥♥.', b: 'Walk on', bn: '', v2: 1 },
  hermit: { name: 'Hermit', a: 'Learn', an: 'A platoon evolves free, and loses a third.', b: 'Walk on', bn: '', v2: 1 },
  well: { name: 'Strange well', a: 'Drink', an: FO.flags.freeevo === true ? 'A platoon turns into another kind, a veteran.' : 'A platoon turns into another kind.', b: 'Walk on', bn: '', v2: 1 },
};
const eventKinds = () => Object.keys(EVENTS).filter(e => !EVENTS[e].v2 || FO.flags.events2 !== false);
// the platoons an event could pick: the hermit's (can evolve, more than one fighter) and the well's (any, if you have two or more)
const hermitOf = () => state.platoons.map((p, i) => i).filter(i => run.evolveOffer(i).length && state.platoons[i].max > 1);
function makeRoad(seed, act, a) {      // (a: which act, 0 or 1. Each act has a road of its own; the second is made when the first boss falls)
  a = a || 0; const r = rng((seed | 0) ^ 0x51ED270B ^ Math.imul(a, 0x7F4A7C15)), layers = [];
  for (const [t, k0, w] of ROAD) {
    let nodes = []; const k = t === 'b' ? k0 + a * PER : k0;
    if (t === 'b') {
      if (w === 1) nodes = [{ t: 'b', k, j: act[k - 1] || 0 }];
      else {
        const n = ACTS[k - 1].length, js = take(r, ACTS[k - 1].map((_, j) => j), n);
        for (let i = 0; i < w; i++) nodes.push({ t: 'b', k, j: js[i % n] });
        nodes[w === 3 ? 2 : Math.floor(r() * 2)].hard = 1; nodes = take(r, nodes, w);
      }
    } else {
      const kinds = k ? ['shrine', 'market'] : take(r, ['shrine', 'market', 'event'], w);
      nodes = kinds.map(kind => (kind === 'event' ? { t: kind, e: take(r, eventKinds(), 1)[0] } : { t: kind }));
    }
    layers.push(nodes);
  }
  for (let l = 0; l + 1 < layers.length; l++) {      // which nodes lead where: the ones nearly straight ahead
    const a = layers[l], b = layers[l + 1];
    a.forEach((n, i) => { n.to = b.map((_, j) => j).filter(j => Math.abs((j + 0.5) / b.length - (i + 0.5) / a.length) < 0.34); });
    if (a.length === 2 && b.length === 2) { const i = Math.floor(r() * 2); a[i].to = [0, 1]; }
  }
  return layers;
}
const road = () => (runmap() && state && state.map ? state.map : null);
const nextStep = () => (state.pos ? state.pos[0] + 1 : 0);
const chosen = () => { const m = road(); return m && state.sel != null && m[nextStep()] ? m[nextStep()][state.sel] : null; };      // the battle node you are about to fight

function battleDef(k, seed, w) {
  w = w || pick(k); const s = (seed | 0) + k * 7919;
  const d = { id: 'run-' + k, run: true, battle: k, name: w.name, kind: w.kind || 'battle', blurb: w.hint, idea: 'Battle ' + k, budget: 99999, silver: 99999, gold: 99999, roster: [], zone: ZONE,
    dice: s, build(b) { map(s); enemy(b, w); } };
  d.zones = [{ x0: ZONE[0] * T, y0: ZONE[1] * T, x1: ZONE[2] * T, y1: ZONE[3] * T }];
  return d;
}

let state = null;
// FO.flags.polish (?polish=off): a step never leaves a platoon worth less. Some forms are older fighters folded into a tree
// at their own price, and that price is below their parent's: three storm wizards (65) became three fire wizards (35), and
// as a platoon they won 15 points fewer battles (lab/gen/steps.py s1). So when a form's price is under tune.stepUp (1.25)
// times its parent's, more of them join, enough to make the platoon worth that much more. p.g remembers what each step
// brought, so a step back takes them away again.
// And the other way: a form that costs more than tune.stepMax (4) times its parent comes as fewer, so the platoon is worth
// at most that much more. Eighty rats became eighty Rat kings for 645g: too big to fit on the field, so the platoon was not
// placed and won 27 points fewer battles; fifty Chad bees cost 740g, more than an act pays.
const stepGain = (p, id) => { if (FO.flags.polish === false || FO.flags.run3 === false) return 0; const from = FO.units[p.f || TYPES[p.t].u], to = FO.units[id]; if (!from || !to) return 0;
  const w = p.max * from.cost, lo = Math.round(w * run.tune.stepUp / to.cost), hi = Math.max(1, Math.round(w * run.tune.stepMax / to.cost)); return (p.max < lo ? lo : p.max > hi ? hi : p.max) - p.max; };
const grow = (p, id) => { if (FO.flags.polish === false || FO.flags.run3 === false) return 0; const k = stepGain(p, id); p.max += k; p.n = p.max; (p.g = p.g || []).push(k); return k; };
try { state = JSON.parse(localStorage.getItem(KEY) || 'null'); if (state && state.platoons) for (const p of state.platoons) if (p.t === 'dogs') { p.t = 'boars'; delete p.f; p.n = Math.min(p.n, 4); p.max = Math.min(p.max || 4, 4); }      // (the war dogs are gone: a saved run gets boars)
  if (state && state.platoons) for (const p of state.platoons) if (p.t === 'dragons' && !p.d1) { p.d1 = 1; p.max = Math.max(1, Math.round((p.max || 4) / 4)); p.n = Math.min(p.n, p.max); if (p.f === 'drg_firewing') p.f = 'dragon'; }      // (a saved run's four little dragons are one big one now)
  if (state && state.platoons && state.platoons.some(p => !TYPES[p.t])) state = null; } catch (e) { state = null; }
if (state && state.platoons && !state.over && FO.flags.run3 !== false && state.hearts == null) { state.hearts = 3; state.tries = 0; }      // (a run begun under the old rules gets its hearts)
if (state && state.platoons) for (const p of state.platoons) { p.n = p.max; if (p.k == null) p.k = state.nk = (state.nk || 0) + 1; delete p.is; delete p.does; if (p.f && !onTree(p.f)) delete p.f; }          // (platoons are always at full strength: older saves kept losses)
if (state && state.act) while (state.act.length < ACTS.length) state.act.push(0);      // (a run begun before the second act)
const save = () => { try { if (state) localStorage.setItem(KEY, JSON.stringify(state)); else localStorage.removeItem(KEY); } catch (e) { /* not remembered */ } };
const live = () => state && !state.over;
const offerRecruits = (k, salt) => {
  const r = rng((state.seed | 0) ^ (k * 0x9E3779B1) ^ ((salt | 0) * 0x85EBCA6B)), out = take(r, OFFERED.map(p => p.id), 3 + (holds('spyglass') ? 1 : 0));
  state.forms = null;
  if (state.vet && evo()) { state.forms = {}; for (const t of out) { const c = FO.treeChildren(TYPES[t].u); if (c.length) state.forms[t] = c[Math.floor(r() * c.length)]; } }      // (veterans: a step along their tree already)
  return out;
};
const join = (t, f) => { const p = { t, n: TYPES[t].n, max: TYPES[t].n, k: state.nk = (state.nk || 0) + 1 }; if (f) p.f = f; if (t === 'dragons') p.d1 = 1; state.platoons.push(p); return p; };
const mine = i => world.units.filter(u => u.alive && u.team === ME && u.tag === i + 1);
// what a side has standing, in points (a hurt fighter counts for the health it has left)
const standing = me => world.units.reduce((q, u) => q + (u.alive && (u.team === ME) === me ? (u.def.cost || 0) * Math.max(0, u.hp / u.maxHp) : 0), 0);
let stood = null;
let fielded = null;                                  // which platoons went into the battle now being fought: { index: how many }

const run = FO.run = {
  get BATTLES() { return N(); }, PER, TYPES, get MAX_SLOTS() { return maxSlots(); }, last: null,
  get level() { return levelPick; }, get levels() { return run.tune.levels.length; }, set level(v) { levelPick = Math.max(1, Math.min(run.tune.levels.length, v | 0)) || LEVEL0; try { localStorage.setItem(LEVEL_KEY, String(levelPick)); } catch (e) { /* not remembered */ } },      // the level the next run begins at
  foeMul,
  get act() { return live() ? Math.floor((state.battle - 1) / PER) : 0; },      // which act the run is in: 0 or 1
  get state() { return state; },
  get kinds() { return OFFERED.map(p => p.id); },
  get renown() { return renownOn() && state ? state.renown || 0 : 0; }, get renownMul() { return renownMul(); },
  get heartMax() { return run.tune.hearts + (holds('locket') ? 1 : 0); },      // (the Locket: one more heart)      // (what can be offered as a recruit)
  offer(seed) {
    const r = rng(seed | 0);
    const a = take(r, ofKind('line'), 2), b = take(r, ofKind('shot'), 2); return [...a, ...b, ...take(r, OFFERED.map(p => p.id).filter(id => !a.includes(id) && !b.includes(id)), 2)];
  },
  begin(ids, seed, level) {
    const r = rng((seed | 0) ^ 0x2545F491);
    state = { seed: seed | 0, battle: 1, gold: START_GOLD, slots: horde() ? run.tune.places2 : FO.flags.tight !== false ? Math.min(START_SLOTS, run.tune.places || ids.length) : START_SLOTS, platoons: ids.map((t, i) => ({ t, n: TYPES[t].n, max: TYPES[t].n, k: i + 1 })), nk: ids.length, recruits: null, rolls: 0, over: null, best: (state && state.best) || 0 };
    if (run3()) { state.act = ACTS.map(a => Math.floor(r() * a.length)); state.hearts = run.tune.hearts; state.tries = 0; if (FO.flags.levels !== false && FO.flags.harder !== false) state.level = Math.max(1, Math.min(run.tune.levels.length, (level | 0) || levelPick)); }
    if (runmap()) { state.map = makeRoad(seed, state.act); state.pos = null; state.path = []; state.sel = 0; }
    run.last = null; save(); FO.emit('run', state); return state;
  },
  abandon() { const best = state ? state.best || 0 : 0; state = best ? { over: 'left', best, platoons: [] } : null; run.last = null; save(); FO.emit('run', state); },
  // The seven battles. The next one, the elite and the boss are named; the rest are not known until you get there.
  track() { const a0 = run.act * PER; return ACT.slice(a0, a0 + PER).map((_, i) => { const k = a0 + i + 1, w = pick(k), done = live() ? k < state.battle : false, next = live() && k === state.battle, known = done || next || !!w.kind;
    return { k, kind: w.kind || 'battle', done, next, name: known ? w.name : null, hint: known ? w.hint : null }; }); },
  info: k => pick(k), reward, ACTS,
  // the elite and the boss a run begun with this seed would meet (the same dice begin() throws)
  peekAct(seed) { if (!run3()) return null; const r = rng((seed | 0) ^ 0x2545F491), act = ACTS.map(a => Math.floor(r() * a.length)); return { elite: ACTS[3][act[3]], boss: ACTS[6][act[6]] }; },
  check() { if (live() && state.mid && world.mode !== 'running' && world.mode !== 'paused') { state.mid = false; state.best = Math.max(state.best || 0, state.battle - 1); state.over = 'left'; save(); return 'left'; } return null; },
  def() {      // (a battle fought again is on a new map)
    if (!live()) return null;
    let w = pick(state.battle), m = foeMul(state.battle);      // (FO.flags.harder: every enemy bigger, by the run's level)
    if (road()) {
      if (state.sel == null) { const o = run.options(); if (o.length === 1 && o[0].node.t === 'b') run.go(o[0].i); }
      const n = chosen(); if (!n) return null;
      m *= (n.hard ? run.tune.hardPts : 1) * (state.alarm || 1); w = pick(state.battle);
    }
    if (m !== 1) w = Object.assign({}, w, { pts: Math.round(w.pts * m) });
    return battleDef(state.battle, (state.seed | 0) + (state.tries || 0) * 104729, w);
  },
  // ---- the road ----
  EVENTS,
  road: () => (road() ? { map: state.map, pos: state.pos, path: state.path || [], step: nextStep(), sel: state.sel, open: run.options().map(o => o.i) } : null),
  chosen: () => (live() ? chosen() : null),
  // where you can go now: [{ i, node }] in the next step (none while a shrine or an event waits for an answer)
  options() {
    const m = live() && road(); if (!m || !m[nextStep()] || (state.stop && state.stop.kind !== 'market')) return [];
    const idx = state.pos ? m[state.pos[0]][state.pos[1]].to || [] : [0];
    return idx.map(i => ({ i, node: m[nextStep()][i] }));
  },
  // Take the road to node i of the next step. A battle is only chosen (you can change your mind until you fight); a stop is walked to.
  go(i) {
    const o = run.options().find(x => x.i === i); if (!o) return null;
    const n = o.node;
    if (n.t === 'b') { state.sel = i; state.act[n.k - 1] = n.j; if (state.stop) state.stop = null; }
    else {
      const l = nextStep(); state.pos = [l, i]; (state.path = state.path || []).push([l, i]); state.sel = null; state.stop = { kind: n.t, e: n.e };
      if (n.t === 'market') state.stop.goods = take(rng((state.seed | 0) ^ (l * 0x27D4EB2F)), OFFERED.map(p => p.id), 3);
      if (n.e === 'mercs') { const rr = rng((state.seed | 0) ^ (l * 0x3C6EF372)), t = take(rr, OFFERED.map(p => p.id).filter(canEvo), 1)[0], c = FO.treeChildren(TYPES[t].u);
        state.stop.merc = { t, f: evo() && c.length ? c[Math.floor(rr() * c.length)] : null, price: Math.round(run.price(t) * run.tune.merc / 5) * 5 }; }
    }
    save(); return n;
  },
  // the shrine: 'heal' (a heart back), 'evolve' (your next step of evolving is free) or 'gold'
  shrine(what) {
    if (!live() || !state.stop || state.stop.kind !== 'shrine') return false;
    if (what === 'heal') { if ((state.hearts || 0) >= run.heartMax) return false; state.hearts++; }
    else if (what === 'evolve') { if (FO.flags.freeevo !== true || !state.platoons.some((p, i) => run.evolveOffer(i).length)) return false; state.freeEvo = true; }      // (freeevo, off: Ryan, 21 November, "the free unit upgrades kill the progression of the game". A shrine is a heart or gold.)
    else state.gold += 40;
    state.stop = null; save(); return true;
  },
  // the market: platoons for gold, and a place for less
  price: t => Math.max(40, Math.min(110, Math.round(TYPES[t].n * FO.units[TYPES[t].u].cost * 0.45 / 5) * 5)),
  buy(t) {
    const st = live() && state.stop; if (!st || st.kind !== 'market' || !st.goods.includes(t) || state.platoons.length >= state.slots || state.gold < run.price(t)) return false;
    state.gold -= run.price(t); join(t); st.goods = st.goods.filter(x => x !== t); save(); return true;
  },
  marketSlot() { const st = live() && state.stop; if (!st || st.kind !== 'market' || st.slot || state.slots >= maxSlots() || state.gold < run.marketSlotCost) return false; state.gold -= run.marketSlotCost; state.slots++; st.slot = 1; save(); return true; },
  // an event: 'a' (take it) or 'b' (leave it). Returns what happened, in a few words (or false: it can't be taken)
  eventCan(c) { const st = live() && state.stop; if (!st || st.kind !== 'event') return false; if (c !== 'a') return true;
    const e = st.e;
    return e === 'deserters' ? state.platoons.length < maxSlots() : e === 'dice' ? state.gold >= 40 : e === 'lender' ? state.hearts > 1
      : e === 'mercs' ? !!st.merc && state.platoons.length < state.slots && state.gold >= st.merc.price
      : e === 'scout' ? state.gold >= 30 : e === 'pilgrims' ? state.gold >= 50 && state.hearts < run.heartMax
      : e === 'bounty' ? !state.bounty : e === 'hermit' ? !!evo() && hermitOf().length > 0 : e === 'well' ? state.platoons.length > 1 : true; },
  // what taking an event costs and brings, when that depends on the run (the mercenaries' platoon and price)
  eventNote(e) { const st = live() && state.stop; if (e !== 'mercs' || !st || !st.merc) return null; const m = st.merc, d = m.f && FO.units[m.f];
    return { label: `Hire ${m.price}g`, note: (d ? (TYPES[m.t].n > 1 ? d.plural || d.name + 's' : d.name) : TYPES[m.t].name) + (d ? ' (veteran)' : ''), t: m.t, f: m.f }; },
  event(c) {
    if (!run.eventCan(c)) return false;
    const e = state.stop.e, r = rng((state.seed | 0) ^ (nextStep() * 0x165667B1)); let msg = 'On you go';
    if (c === 'a') {
      if (e === 'deserters') { const t = take(r, OFFERED.map(p => p.id), 1)[0]; join(t); state.slots = Math.max(state.slots, state.platoons.length); state.curse = 1; msg = `${TYPES[t].name} join`; }
      else if (e === 'dice') { state.gold -= 40; if (r() < 0.5) { state.gold += 100; msg = 'You win 100g'; } else msg = 'You lose 40g'; }
      else if (e === 'lender') { state.hearts--; state.gold += 120; msg = '+120g'; }
      else if (e === 'drill') { const i = Math.floor(r() * state.platoons.length), p = state.platoons[i], k = run.more(i); p.max += k; p.n += k; state.alarm = (state.alarm || 1) * run.tune.drill; msg = `${run.nameOf(p)} +${k}`; }
      else if (e === 'mercs') { const m = state.stop.merc; state.gold -= m.price; const p = join(m.t, m.f); msg = `${run.nameOf(p)} join`; }
      else if (e === 'scout') { state.gold -= 30; state.alarm = (state.alarm || 1) * run.tune.scout; msg = `Next enemy −${Math.round((1 - run.tune.scout) * 100)}%`; }
      else if (e === 'pilgrims') { state.gold -= 50; state.hearts++; msg = '+♥'; }
      else if (e === 'bounty') { state.bounty = 1; state.curse = 1; msg = 'Bounty taken'; }
      else if (e === 'hermit') { const c = hermitOf(), i = c[Math.floor(r() * c.length)], p = state.platoons[i], o = run.evolveOffer(i), was = run.nameOf(p);
        const f2 = o[Math.floor(r() * o.length)]; grow(p, f2); p.f = f2; const k = Math.min(p.max - 1, Math.max(1, Math.round(p.max * run.tune.hermit))); p.max -= k; p.n = p.max; msg = `${was} › ${run.nameOf(p)}`; }
      else if (e === 'well') { const i = Math.floor(r() * state.platoons.length), p = state.platoons[i], was = run.nameOf(p), t = take(r, OFFERED.map(x => x.id).filter(x => x !== p.t), 1)[0], c = evo() && FO.flags.freeevo === true ? FO.treeChildren(TYPES[t].u) : [];
        const q = { t, n: TYPES[t].n, max: TYPES[t].n, k: p.k }; if (c.length) q.f = c[Math.floor(r() * c.length)]; state.platoons[i] = q; msg = `${was} › ${run.nameOf(q)}`; }
    } else if (e === 'deserters') { state.gold += 20; msg = '+20g'; }
    state.stop = null; save(); return msg;
  },
  // battle 4 on a fixed map with nothing of yours on it; 'run-4.2' is the battle's second enemy (for the lab)
  byId(id) { const m = /^run-(\d+)(?:\.(\d+))?$/.exec(id || ''), k = m ? +m[1] : 0, j = m && m[2] ? +m[2] - 1 : 0; return k >= 1 && k <= ACT.length && ACTS[k - 1][j] ? battleDef(k, 1, ACTS[k - 1][j]) : null; },

  // ---- on the field ----
  placed: i => mine(i).length > 0,
  // Put platoon i down in ranks with its middle at (x, y), taking it up from wherever it was. Returns how many stand there (0: no room).
  place(i, x, y) {
    const p = live() && state.platoons[i]; if (!p || p.n < 1 || world.mode !== 'edit') return 0;
    const ty = TYPES[p.t], uid = run.unitOf(p), old = mine(i).map(u => [u.x, u.y, u.nature]);
    const clear = () => { for (const u of mine(i)) u.alive = false; world.units = world.units.filter(u => u.alive); world.rebuildGrid(); };
    clear();
    const deep = ty.kind === 'line' ? (p.n <= 6 ? 1 : p.n <= 18 ? 2 : 3) : p.n <= 12 ? 2 : 3, before = new Set(world.units);
    FO.lv.place([{ u: uid, n: p.n, at: [x / T, y / T], deep }]);
    const got = world.units.filter(u => !before.has(u));
    if (got.length < p.n) {                          // some of it would not fit (off your ground, or in a wall): put it back as it was
      for (const u of got) u.alive = false; world.units = world.units.filter(u => u.alive);
      for (const [ox, oy, nat] of old) { const u = FO.spawn(uid, ox, oy, ME); if (u) { u.tag = i + 1; if (nat) FO.nature.set(u, nat); } }
      world.rebuildGrid(); return 0;
    }
    for (const u of got) u.tag = i + 1;
    world.rebuildGrid(); return got.length;
  },
  // Everyone who is not on the field yet, in a plain order of battle: the line in front, shooters behind it, the rest at the back.
  lineUp() {
    if (!live() || world.mode !== 'edit') return 0;
    let n = 0;
    for (const [kind, col] of [['line', 24], ['shot', 18], ['odd', 12]]) {
      const todo = state.platoons.map((p, i) => i).filter(i => TYPES[state.platoons[i].t].kind === kind && state.platoons[i].n > 0 && !run.placed(i));
      const tall = i => { const p = state.platoons[i], ty = TYPES[p.t], deep = ty.kind === 'line' ? (p.n <= 6 ? 1 : p.n <= 18 ? 2 : 3) : p.n <= 12 ? 2 : 3; return Math.ceil(p.n / deep) * (FO.units[run.unitOf(p)].r * 2.3 + 2) / T + 1.2; };
      let y = 22 - todo.reduce((s, i) => s + tall(i), 0) / 2;
      for (const i of todo) { const h = tall(i), cy = Math.max(4 + h / 2, Math.min(40 - h / 2, y + h / 2)); y += h;
        // (if its place is taken, or a wall or water is in the way, try a little up or down the field, then further back)
        let ok = false;
        for (const dx of [0, -3, -6, -9, -12, 3]) { for (const dy of [0, -5, 5, -10, 10, -15, 15]) { const yy = cy + dy; if (yy - h / 2 < 2.5 || yy + h / 2 > 41.5) continue; if (run.place(i, (col + dx) * T, yy * T)) { ok = true; break; } } if (ok) break; }
        if (!ok) for (let x = 26; x >= 4 && !ok; x -= 2) for (let yy = 5; yy <= 39 && !ok; yy += 2) ok = !!run.place(i, x * T, yy * T);      // (a big army: anywhere on your ground it fits)
        if (ok) n++; }
    }
    return n;
  },

  // ---- the camp ----
  cost: { enlarge: 80, get slot() { return horde() ? run.tune.slot2 : 120; }, reroll: 25 },
  get marketSlotCost() { return horde() ? run.tune.marketSlot2 : run.tune.marketSlot; },
  // The rules of FO.flags.run3, and their numbers (the lab tries others through here):
  //   hearts    battles you can lose: a lost battle costs a heart, pays half, and is fought again on a new map after a camp
  //   big       making a platoon bigger costs what the new fighters are worth, times this (at least bigMin)
  //   evo       a step costs evo[tier - 1] plus evoShare of what the platoon's fighters gain in worth
  //   hardPts, hardPay   a hard battle on the road: its enemy's points and its pay, times these;  marketSlot: a place at the market
//   events (lab/eventreport.py): drill and scout, the next enemy's points times these; hermit, the share of the platoon it loses; merc, the market's price times this
  tune: { dusk: 180, duskGap: 0.08, stepUp: 1.25, stepMax: 4, evoP: [20, 40, 60], renown: 0.07, renownMin: -3, renownMax: 6, renownEasy: 0.6, renownWalk: 0.85, renownWall: 0.35, renownPay: 5, tunedFoe: 1.1, hoard: 15, hearts: 3, big: 1.2, bigMin: 45, evo: [30, 55, 80], evoShare: 0.35, hardPts: 1.25, hardPay: 1.5, marketSlot: 80, drill: 1.35, scout: 0.75, hermit: 1 / 3, merc: 1.1, skip: 40, places: 4, relicMax: 3, relicMax2: 5, relicMax3: 7, relicPrice: 90, foe: 1.1, places2: 5, placesMax: 12, slot2: 80, marketSlot2: 60, levels: FO.flags.flat !== false ? [[0.95, 1.15], [1.2, 1.15], [1.55, 1.15], [1.95, 1.15], [2.45, 1.15]] : [[1.25, 0.65], [1.4, 0.9], [1.55, 1.15], [1.75, 1.45], [2, 1.8]] },      // (flat: every level grows the same way, so a battle is as hard for its place in the run at one skull as at five; three skulls is unchanged)      // foe: every enemy's points times this (FO.flags.harder)      // places: how many a run starts with under FO.flags.tight
  // what making platoon i bigger costs, and how many it adds
  more: i => { const p = state && state.platoons[i]; return p ? Math.max(1, Math.ceil(TYPES[p.t].n * 0.25)) : 0; },
  enlargeCost(i) {
    const p = state && state.platoons[i]; if (!p) return 0; if (!run3()) return run.cost.enlarge;
    return Math.max(holds('contract') ? 30 : run.tune.bigMin, Math.round(run.more(i) * FO.units[run.unitOf(p)].cost * run.tune.big * (holds('contract') ? 2 / 3 : 1) / 5) * 5);
  },
  // ---- evolving: along the platoon's tree ----
  unitOf: p => (p.f && FO.units[p.f] ? p.f : TYPES[p.t].u),
  save() { save(); },
  // Pass up the recruits for gold (FO.flags.skip): taking one is then a choice, not a formality.
  canSkip: () => !!(live() && FO.flags.skip !== false && state.recruits && state.recruits.length),
  skip() { if (!run.canSkip()) return 0; const g = run.tune.skip || 0; state.gold += g; state.recruits = null; save(); return g; },
  nameOf: p => { if (!p.f || !FO.units[p.f]) return TYPES[p.t].name; const d = FO.units[p.f]; return TYPES[p.t].n > 1 ? d.plural || d.name + 's' : 'A ' + d.name.charAt(0).toLowerCase() + d.name.slice(1); },
  canEvolve: i => !!(live() && evo() && state.platoons[i] && run.evolveOffer(i).length),
  canEvolveType: canEvo,
  // What a step costs: about half what the platoon's fighters would cost more as that form, between 30 and 120 gold
  // (FO.flags.polish: every step now adds a quarter to the platoon's worth and is charged for it, so the flat part is
  // smaller, tune.evoP: the flattest step costs about what it did)
  evolveCost(i, id) {
    const p = live() && state.platoons[i]; if (!p) return 0;
    const from = FO.units[run.unitOf(p)], to = FO.units[id || run.evolveOffer(i)[0]]; if (!to) return 0;
    if (state.freeEvo) return 0;      // (the shrine's gift)
    if (run3()) { const T = run.tune, E = FO.flags.polish !== false ? T.evoP : T.evo, base = E[Math.min(E.length, Math.max(1, (to.tree && to.tree.tier) || 1)) - 1]; return Math.round((base + Math.round(Math.max(0, to.cost * (p.max + stepGain(p, to.id)) - from.cost * p.max) * T.evoShare / 5) * 5) * (holds('ledger') ? 0.75 : 1) / 5) * 5; }
    return Math.max(30, Math.min(120, Math.round((to.cost - from.cost) * p.max * 0.6 / 5) * 5));
  },
  stepGain(i, id) { const p = live() && state.platoons[i]; return p ? stepGain(p, id) : 0; },      // (how many more fighters that step brings, or fewer if under 0: FO.flags.polish)
  evolveOffer(i) { const p = live() && evo() && state.platoons[i]; return p && FO.treeChildren ? FO.treeChildren(run.unitOf(p)) : []; },
  evolve(i, id) {
    const p = live() && state.platoons[i], cost = run.evolveCost(i, id); if (!p || !run.evolveOffer(i).includes(id) || state.gold < cost) return false;
    grow(p, id); p.f = id; state.gold -= cost; state.freeEvo = false; save(); return true;
  },
  unlearn(i) {      // one step back down the tree (free; the gold is not returned)
    const p = live() && state.platoons[i]; if (!p || !p.f) return false;
    const from = FO.units[p.f].tree.from; if (from && from !== TYPES[p.t].u) p.f = from; else delete p.f;
    if (p.g && p.g.length) { const k = p.g.pop(); p.max = Math.max(1, p.max - k); p.n = p.max; }      // (and the fighters the step brought, or sent home, go back with it)
    save(); return true;
  },
  recruit(t) { if (!live() || !state.recruits || !state.recruits.includes(t) || state.platoons.length >= state.slots) return false; join(t, state.forms && state.forms[t]); state.recruits = null; state.forms = null; save(); return true; },
  dismiss(i) { if (!live() || !state.platoons[i] || state.platoons.length < 2) return false; state.platoons.splice(i, 1); save(); return true; },
  enlarge(i) { const p = live() && state.platoons[i], c = run.enlargeCost(i); if (!p || state.gold < c) return false; const k = run.more(i); p.max += k; p.n += k; state.gold -= c; save(); return true; },
  buySlot() { if (!live() || state.slots >= maxSlots() || state.gold < run.cost.slot) return false; state.slots++; state.gold -= run.cost.slot; save(); return true; },
  reroll() { if (!live() || !state.recruits || state.gold < run.cost.reroll) return false; state.gold -= run.cost.reroll; state.rolls = (state.rolls || 0) + 1; state.recruits = offerRecruits(state.battle, state.rolls); save(); return true; },
};

// A battle that has started has to be finished: leaving, or reloading, in the middle of one loses the run.
FO.on('start', () => {
  const L = FO.playing; if (!L || !L.def.run || !live()) return;
  fielded = {}; state.platoons.forEach((p, i) => { const n = mine(i).length; if (n) fielded[i] = n; });
  stood = [standing(true), standing(false)];
  if (FO.flags.strong !== false) FO.world.dusk = run.tune.dusk;      // (no run battle outlasts this: js/sim.js checkEnd)
  state.mid = true; save();
});
// The end of a battle. A win pays gold and brings three recruits to choose from; a loss ends the run. Nobody stays dead.
FO.on('end', r => {
  const L = FO.playing; if (!L || !L.def.run || !live()) return;
  const k = L.def.battle; let win = r.kind === 'win' && r.winnerTeam === ME, so = null; state.mid = false;
  if (r.kind === 'stalemate') {      // FO.flags.standoff: nobody can reach anybody, so whoever has more of their army standing has it
    if (FO.flags.standoff === false || !stood) { run.last = { win: false, stalemate: true, battle: k }; save(); return; }
    so = [standing(true) / (stood[0] || 1), standing(false) / (stood[1] || 1)]; win = so[0] > so[1];
    const tr = FO.flags.strong !== false && world.trend;      // (called at dusk: whoever was falling faster in the last 45 s loses, unless there is little in it)
    if (tr) { let foe = 0; for (const t in tr) if (+t !== ME) foe = Math.max(foe, tr[t]); const me = tr[ME] || 0; if (Math.abs(me - foe) > run.tune.duskGap) { win = me < foe; so.dusk = true; } }
  }
  const kept = stood ? standing(true) / (stood[0] || 1) : 0, hurt = stood ? 1 - standing(false) / (stood[1] || 1) : 0;
  const rows = [], cn = chosen(), foeJ = cn && cn.t === 'b' ? cn.j : ACTS[k - 1] ? ACTS[k - 1].indexOf(pick(k)) : -1, wasHard = !!(cn && cn.hard);
  for (const i in fielded || {}) { const p = state.platoons[i]; rows.push({ i: +i, u: run.unitOf(p), name: run.nameOf(p), before: fielded[i], after: Math.min(p.max, mine(+i).length) }); }      // (for the record only: everyone is back next battle)
  if (win) {
    const loot = FO.hoard ? Math.min(run.tune.hoard, FO.hoard[ME] | 0) : 0;      // (the dragons' hoard: a coin a kill, so much a battle at most)
    const done = k >= N(), pay = reward(k) * (state.bounty ? 2 : 1) + loot, n = chosen();
    state.gold += pay; state.best = Math.max(state.best || 0, k);
    state.vet = FO.flags.freeevo === true && !!(n && n.hard); state.curse = null;      // (freeevo off: a hard battle pays more gold, and its recruits are plain)
    state.alarm = null; state.bounty = null;
    if (road() && state.sel != null) { const l = nextStep(); state.pos = [l, state.sel]; (state.path = state.path || []).push([l, state.sel]); state.sel = null; }
    if (done) state.over = 'won'; else { state.battle = k + 1; state.rolls = 0; state.recruits = offerRecruits(k + 1, 0); }
    const newAct = !done && k % PER === 0 ? k / PER : 0;      // the first boss is down: a heart back, and the second act's road
    if (newAct) { if (run3() && state.hearts < run.heartMax) state.hearts++; if (road()) { state.map = makeRoad(state.seed, state.act, newAct); state.pos = null; state.path = []; state.sel = 0; state.stop = null; } }
    run.last = { win: true, battle: k, gold: pay, loot, platoons: rows, done, vet: state.vet, act: newAct };
  } else if (run3() && (state.hearts || 0) > (state.curse ? 2 : 1)) {      // a heart lost: half pay, a camp (no recruit), and the same enemy again on a new map
    const pay = Math.round(reward(k) / 2 / 5) * 5; state.hearts -= state.curse ? 2 : 1; state.curse = null; state.bounty = null; state.tries = (state.tries || 0) + 1; state.gold += pay; state.recruits = null; state.rolls = 0;
    run.last = { win: false, battle: k, platoons: rows, gold: pay, hearts: state.hearts, again: true };
  } else { state.best = Math.max(state.best || 0, k - 1); if (run3()) state.hearts = 0; state.over = 'lost'; run.last = { win: false, battle: k, platoons: rows }; }
  if (so) { run.last.standoff = [so[0], so[1]]; if (so.dusk) run.last.dusk = true; }
  run.last.kept = kept; run.last.renown = renownAfter(win, kept, hurt);
  (state.log = state.log || []).push({ k, j: foeJ, hard: wasHard, win, t: Math.round(r.time) });      // the road walked, for the card a run ends on
  save();
});
})();
