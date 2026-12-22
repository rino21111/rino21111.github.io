// The March. Enemy companies keep a recognisable shape across return visits.
// A field only depends on its number and the expedition seed. Scouting never
// samples the game's random stream or changes the opposition after a pick.
(function (FO) {
'use strict';
if (!FO.flags.march) return;

const opening = [
  ['Mill Green', 3, [['skeleton',787,352], ['imp',757,442], ['goblin',784,535], ['crossbow',821,392]]],
  ['Foxwood', 0, [['crossbow',779,370], ['crossbow',851,413], ['archer',831,487], ['boar',740,450], ['boar',731,520]]]
];

// Each string is one rank from the front to the rear. The first ten
// fields introduce the fast flanks, shot cover, and the first two giants.
const road = [
  ['Bone Marsh', 1, ...(FO.flags.marchPicks ? [
    ['skel_giant skeleton zombie skeleton skel_giant', 'skel_marrow necro_lord skel_marrow'],
    ['zombie skeleton vampire skeleton skeleton', 'skel_marrow necro_lord skel_marrow']
  ] : [
    ['zombie skel_giant skeleton skel_giant zombie', 'skel_marrow necromancer skel_marrow'],
    ['skeleton zombie vampire zombie skeleton', 'skel_marrow necromancer skel_marrow']
  ])],
  ['Rimewatch', 2,
    ['shielder knight shielder', 'snowman wizard snowman'],
    ['shielder pikeman shielder', 'snow_blizzard wizard snow_blizzard']],
  ['The Gorer', 3,
    ['pikeman mino_gorer pikeman'],
    ['mino_gorer', 'boar']],
  ['Red Orchard', 0,
    ['ninja viking viking ninja', 'crossbow crossbow', 'firearcher firearcher'],
    ['ninja viking viking viking ninja', 'archer crossbow crossbow archer']],
  ['The Rookery', 1,
    ['harpy_snatcher harpy_roc harpy_snatcher', 'vampire vampire', 'witch bansh_shrieker witch'],
    ['harpy_snatcher harpy_roc harpy_snatcher', 'vampire vampire vampire', 'witch bansh_shrieker witch']],
  ['Ivory Pass', 2,
    ['boar_warthog rhino boar_warthog', 'snowman snow_blizzard snowman'],
    ['boar rhino boar', 'snow_avalanche snow_blizzard snow_avalanche']],
  ['King’s Guard', 3,
    ['shielder knight knight shielder', 'pikeman lancer pikeman', 'crossbow_arbalest bearer crossbow_arbalest'],
    ['shield_basher knight knight shield_basher', 'pikeman pikeman', 'wizard wizard', 'medic']],
  ['The Stomper', 0,
    ['ogre_stomper', 'gob_glue gob_glue gob_glue gob_glue', 'firearcher firearcher'],
    ['ogre_stomper', 'gob_glue gob_glue gob_glue gob_glue', 'bomber bomber']]
];

// After the second boss, each stretch visits all four landscapes. Revisit
// a landscape with a new company and, in later stretches, its veterans.
const companies = [
  [
    ['Hearthwood', 'knight knight knight', 'firearcher firewizard firearcher', 'bomber bomber', 'wizard wizard'],
    ['Wolf Run', 'wolf_howler werewolf werewolf wolf_howler', 'viking viking_berserker viking', 'wolf_howler werewolf wolf_howler'],
    ['Boar Hunt', 'boar boar_warpig boar boar_warpig boar', 'crossbow archer crossbow', 'lancer lancer']
  ], [
    ['Saltmere', 'frog gator gator frog', 'lizard_caiman lizard_caiman', 'waterwizard wizard', 'hydraling'],
    ['The Ossuary', 'skel_giant skeleton skeleton skeleton skel_giant', 'mummy mummy mummy', 'necro_lord skel_marrow necro_lord', 'vamp_drinker vamp_drinker'],
    ['Blood Fen', 'vampire vamp_drinker vampire vamp_drinker vampire', 'ghost bansh_shrieker ghost', 'vamp_count vamp_count']
  ], [
    ['The White Guard', 'shielder shield_pavise knight shield_pavise shielder', 'snowman frostwizard frostwizard snowman', 'archer archer_marksman archer', 'valkyrie'],
    ['Frost Teeth', 'viking_berserker viking viking_jarl viking viking_berserker', 'valkyrie snow_avalanche valkyrie', 'rhino'],
    ['The Long Winter', 'rhino minotaur rhino', 'snowman snowman snowman snowman']
  ], [
    ['The Pride', 'cub_lioness lion cub_lioness lion cub_lioness', 'lion'],
    ['High Meadow', 'hoplite pikeman hoplite pikeman hoplite', 'lancer lancer lancer', 'wizard medic wizard', 'lancer'],
    ['Granite Walk', 'golem golem', 'pikeman shield_basher pikeman', 'crossbow crossbow', 'golem golem']
  ]
];
const bosses = [
  ['The Hydra', 1, 'hydra', 'mummy banshee mummy', 'gator gator', 'waterwizard wizard'],
  ['The Brazen Bull', 0, 'mino_brazen', 'imp_cinder firewizard imp_cinder'],
  ['The Last Herd', 2, 'rhino rhino_mammoth rhino', 'snowman snow_avalanche snowman'],
  ['The Dragon', 3, 'dragon', 'imp imp imp imp'],
  ['The Ice Queen', 2, 'knight knight knight', 'valk_queen', 'frostwizard_glacier snow_blizzard frostwizard_glacier'],
  ['Nine Heads', 1, 'hydra_fire', 'slime mummy slime']
];
const veterans = [
  ['mino_gorer', 'drg_scorcher', 'mino_brazen', 'dragon', 'drg_comet'],
  ['gator', 'vamp_terror', 'vamp_lord', 'hydra_fire', 'hydra_hell'],
  ['rhino_woolly', 'drg_frostling', 'rhino_mammoth', 'drg_ice', 'drg_blizzard'],
  ['lion', 'lion_nemean', 'ogre_hurler', 'drg_storm', 'drg_thunder']
];
function veteransFor(scene, cycle) {
  const types = veterans[scene];
  const strength = Math.min(types.length - 1, Math.floor((cycle - 1) / 2));
  // Increase strength first, then numbers. Two supporting ranks fit even
  // the largest troops without stacking their starting circles.
  const n = cycle > 9 ? Math.min(5, cycle - 7) : (cycle % 2 ? 2 : 3);
  const extra = [Array(n).fill(types[strength]).join(' ')];
  if (cycle >= 3) extra.push(Array(n).fill(types[strength - 1]).join(' '));
  return extra;
}

// The sandbox can disable entire trees through the URL. Keep the same
// family in the line when a particular form isn't registered.
const substitutes = {
  skel_giant:'skel_wall', skel_lancer:'skel_thrower', bearer_drummer:'bearer', zombie:'zombie', slime:'slime', mino:'minotaur', bansh:'banshee', ogre:'ogre_bully',
  hydraling:'gator', vamp:'vampire', imp:'imp', rhino:'rhino_woolly',
  valk:'valkyrie', mummy:'mummy', knight:'knight', hydra:'hydra', drg:'dragon', lion:'lion'
};
function available(id) {
  if (FO.flags.marchBanners && id==='bearer') return 'shielder';
  return FO.units[id] ? id : substitutes[id] || substitutes[id.split('_')[0]];
}

function formation(ranks, flip) {
  const foes = [];
  let x = 782;
  for (const rank of ranks) {
    const row = rank.split(' ').map(available);
    const radius = Math.max(...row.map(id => FO.units[id].r));
    const pitch = Math.max(54, radius * 2 + 6, Math.min(84, 94 - 6 * row.length));
    row.forEach((id, i) => {
      const off = i - (row.length - 1) / 2;
      foes.push({id, x:x + Math.round(Math.abs(off) * 7), y:440 + off * pitch * flip});
    });
    x += Math.max(78, radius + 55);
  }
  return foes;
}
function make(field, seed = 0) {
  const boss = field % 5 === 0;
  if (field <= 2) {
    const [name,scene,group] = opening[field-1];
    return {name,scene,boss,foes:group.map(([id,x,y]) => ({id,x,y}))};
  }
  let name, scene, ranks;
  if (field <= 10) {
    const [title,land,a,b] = road[field - 3];
    name = title;
    scene = land;
    ranks = (seed >>> ((field - 3) * 4)) & 1 ? a : b;
  } else {
    const cycle = Math.floor((field - 11) / 5);
    if (boss) [name,scene,...ranks] = bosses[cycle % bosses.length];
    else {
      scene = (field % 5 + cycle + seed) & 3;
      const pool = companies[scene];
      [name,...ranks] = pool[((seed >>> (scene*4)) + cycle) % pool.length];
    }
    if (cycle) ranks.push(...veteransFor(scene,cycle));
  }
  return {name,scene,boss,foes:formation(ranks,(seed ^ field) & 1 ? 1 : -1)};
}

// One encounter per landscape at each depth. A draw changes both the
// kind of opposition and the shape of its ranks. Every fifth field is a
// boss. The original make() remains intact for expeditions already saved.
const paths = [
  [
    ['Ember Path', 'imp goblin imp', 'peasant_torch firearcher'],
    ['Lost Cairn', 'skeleton skeleton zombie skeleton', 'skel_thrower skel_thrower'],
    ['The Ice Road', 'peasant viking peasant', 'snowman'],
    ['Mill Green', 'goblin pikeman goblin', 'archer archer']
  ],
  [
    ['Foxwood', 'boar boar', 'crossbow archer crossbow'],
    ['The Mire', 'frog lizard_caiman frog', 'waterwizard tadpole_dart'],
    ['Crow Peak', 'viking viking', 'snowman frostwizard snowman'],
    ['The Palisade', 'shielder knight shielder', 'crossbow archer']
  ],
  [
    ['Red Orchard', 'ninja viking ninja', 'firearcher firewizard firearcher', 'bomber'],
    ['Bone Marsh', 'skel_giant skeleton zombie skeleton skel_giant', 'skel_marrow necro_lord skel_marrow'],
    ['White Pines', 'werewolf werewolf', 'snowman snowman'],
    ['The Lances', 'lancer lancer', 'pikeman pikeman', 'archer crossbow']
  ],
  [
    ['The Crucible', 'imp imp imp imp', 'golem', 'firewizard firewizard'],
    ['The Mire Queen', 'slime slime_ooze slime', 'witch witch', 'banshee'],
    ['Rimewatch', 'shielder knight shielder', 'snowman wizard snowman'],
    ['The Warren', 'peasant peasant peasant peasant peasant', 'viking knight viking', 'crossbow bearer archer']
  ],
  [
    ['The Gorer', 'pikeman mino_gorer pikeman', 'crossbow crossbow'],
    ['The Blood Count', 'vamp_drinker vamp_count vamp_drinker', 'bansh_shrieker bansh_shrieker', 'skel_marrow skel_marrow'],
    ['Ivory Pass', 'boar_warthog rhino boar_warthog', 'snow_blizzard snow_blizzard'],
    ['The Stone King', 'golem_quake', 'gob_glue gob_flytrap gob_flytrap gob_glue', 'crossbow_arbalest crossbow crossbow_arbalest']
  ],
  [
    ['The Black Flag', 'ninja viking viking ninja', 'crossbow crossbow', 'firearcher firearcher', 'bearer'],
    ['Fen Raiders', 'frog gator frog', 'lizard_caiman lizard_caiman', 'waterwizard waterwizard'],
    ['White Wall', 'shielder shield_pavise knight shield_pavise shielder', 'snowman frostwizard snowman', 'longbow longbow'],
    ['Grand Tourney', 'pikeman knight pikeman', 'lancer lancer lancer', 'medic']
  ],
  [
    ['Ash Court', 'knight knight knight', 'firearcher firewizard firearcher', 'bomber bomber', 'wizard wizard'],
    ['The Eyrie', 'harpy_snatcher harpy_roc harpy_snatcher', 'vampire vampire', 'witch bansh_shrieker witch'],
    ['The Valkyries', 'viking viking_berserker viking', 'valkyrie valk_maiden valkyrie', 'snowman'],
    ['Lion Ridge', 'cub_lioness lion cub_lioness lion cub_lioness']
  ],
  [
    ['The Stampede', 'boar boar_warpig boar boar_warpig boar', 'crossbow archer crossbow', 'lancer'],
    ['Barrow Keep', 'skel_wall skel_giant skel_wall', 'zombie_ghoul zombie zombie_ghoul', 'necro_lord skel_lancer necro_lord', 'mummy mummy'],
    ['Glacier', 'boar rhino boar', 'snow_avalanche snow_blizzard snow_avalanche', 'frostwizard frostwizard'],
    ['Thunderplain', 'knight knight knight', 'waterwizard wizard waterwizard', 'wizard wizard']
  ],
  [
    ['The Pack', 'wolf_scent wolf_howler wolf_scent', 'ninja ninja', 'archer_marksman archer'],
    ['The Wake', 'gargoyle', 'ghost bansh_shrieker ghost', 'harpy harpy harpy', 'vamp_count'],
    ['Raven Banner', 'viking viking_berserker viking_jarl viking_berserker viking', 'bearer', 'snowman valkyrie snowman'],
    ['Royal Guard', 'shielder knight knight shielder', 'pikeman lancer pikeman', 'crossbow_arbalest bearer crossbow_arbalest', 'medic']
  ],
  [
    ['The Stomper', 'ogre_stomper', 'gob_glue gob_glue gob_glue gob_glue', 'firearcher firearcher'],
    ['The Black Tide', 'slime slime_mother slime', 'waterwizard wizard', 'mummy mummy_accursed mummy', 'banshee banshee'],
    ['The Mammoth', 'rhino_mammoth', 'snowman snowman snowman', 'frostwizard frostwizard'],
    ['The Golden Lion', 'cub_lioness lion_nemean cub_lioness', 'lion lion', 'lancer lancer']
  ]
];

// A rank is one column, from top to bottom. Keep the road's names, draws
// and terrain. Here the actual troops and their starting geometry tell
// the player what will hit them. No bonuses tied to an encounter name.
const deployments = {
  // Second field
  'Foxwood': ['charge', 'boar boar boar', 'ninja ninja', 'crossbow'],
  'The Mire': ['pack', 'lizard lizard lizard lizard lizard', 'frog frog frog', 'tadpole_dart tadpole_dart'],
  'Crow Peak': ['wings', 'harpy harpy harpy harpy', 'ghost ghost ghost ghost', 'harpy'],
  'The Palisade': ['battery', 'shielder shielder', 'crossbow longbow crossbow', 'longbow longbow'],

  'Red Orchard': ['battery', 'viking viking', 'firearcher firearcher firearcher', 'crossbow crossbow crossbow'],
  'Bone Marsh': ['pack', 'skel_wall skeleton skeleton skeleton skel_wall', 'zombie zombie', 'necro_lord necromancer', 'skel_marrow skel_marrow'],
  'White Pines': ['guard', 'troll', 'snowman snowman snowman', 'frostwizard'],
  'The Lances': ['charge', 'lancer lancer lancer', 'pikeman pikeman', 'crossbow crossbow'],

  'The Crucible': ['guard', 'golem golem', 'knight', 'firewizard firewizard'],
  'The Mire Queen': ['guard', 'slime slime_ooze slime', 'witch witch', 'waterwizard wizard', 'banshee'],
  'Rimewatch': ['wall', 'hoplite hoplite hoplite hoplite hoplite', 'troll', 'snowman wizard snowman'],
  'The Warren': ['pack', 'peasant peasant peasant peasant peasant peasant peasant', 'viking knight viking', 'peasant viking peasant viking peasant', 'crossbow bearer archer'],

  'The Gorer': ['charge', 'pikeman mino_gorer pikeman', 'lancer lancer', 'crossbow crossbow'],
  'The Blood Count': ['wings', 'harpy_snatcher harpy_snatcher', 'vamp_drinker vamp_count vamp_drinker', 'bansh_shrieker bansh_shrieker', 'valkyrie'],
  'Ivory Pass': ['charge', 'boar_warthog rhino boar_warthog', 'boar boar', 'snow_blizzard snow_blizzard', 'frostwizard frostwizard'],
  'The Stone King': ['battery', 'golem_quake', 'gob_glue gob_flytrap gob_flytrap gob_glue', 'crossbow_arbalest crossbow crossbow_arbalest', 'archer_marksman longbow'],

  // Second chapter
  'The Black Flag': ['battery', 'viking viking', 'ninja bearer ninja', 'crossbow crossbow crossbow', 'firearcher firearcher firearcher firearcher'],
  'Fen Raiders': ['pack', 'frog frog frog frog', 'lizard_caiman gator lizard_caiman', 'lizard lizard lizard lizard', 'waterwizard waterwizard'],
  'White Wall': ['wall', 'shielder shield_pavise knight shield_pavise shielder', 'hoplite hoplite hoplite hoplite', 'knight_warden', 'snowman frostwizard snowman', 'longbow longbow'],
  'Grand Tourney': ['charge', 'lancer lancer lancer lancer', 'pikeman knight pikeman', 'medic medic'],

  'Ash Court': ['guard', 'knight knight knight', 'firearcher firewizard firearcher', 'bomber bomber', 'wizard wizard'],
  'The Eyrie': ['wings', 'harpy_snatcher harpy_roc harpy_snatcher', 'harpy harpy', 'valkyrie valkyrie', 'witch bansh_shrieker witch'],
  'The Valkyries': ['wings', 'viking viking_berserker viking', 'valkyrie valk_maiden valkyrie', 'snowman snowman', 'valkyrie'],
  'Lion Ridge': ['wings', 'cub_lioness cub_lioness', 'lion lion lion', 'cub_lioness cub_lioness'],

  'The Stampede': ['charge', 'boar boar_warpig boar boar_warpig boar', 'lancer lancer lancer', 'crossbow archer crossbow'],
  'Barrow Keep': ['pack', 'skel_wall skel_giant skel_wall', 'zombie_ghoul zombie zombie_ghoul', 'mummy mummy', 'necro_lord skel_lancer necro_lord', 'necromancer necromancer'],
  'Glacier': ['battery', 'boar rhino boar', 'snow_avalanche snow_blizzard snow_avalanche', 'frostwizard frostwizard', 'snowman archer_marksman snowman'],
  'Thunderplain': ['guard', 'knight knight knight', 'waterwizard wizard waterwizard', 'wizard wizard', 'waterwizard waterwizard'],

  'The Pack': ['wings', 'wolf_scent wolf_howler wolf_scent', 'lion lion', 'ninja ninja', 'werewolf werewolf'],
  'The Wake': ['wings', 'ghost ghost ghost ghost', 'harpy harpy_roc harpy', 'valkyrie bansh_shrieker valkyrie', 'banshee vamp_count banshee'],
  'Raven Banner': ['pack', 'viking viking_berserker viking_jarl viking_berserker viking', 'viking bearer viking', 'valkyrie valkyrie', 'viking_berserker viking_berserker'],
  'Royal Guard': ['wall', 'shielder knight knight shielder', 'pikeman lancer pikeman', 'crossbow_arbalest bearer crossbow_arbalest', 'medic', 'archer_marksman archer_marksman'],

  'The Stomper': ['guard', 'ogre_stomper', 'gob_glue gob_glue gob_glue gob_glue', 'firearcher firearcher', 'bomber bomber', 'boar boar'],
  'The Black Tide': ['pack', 'slime slime_mother slime', 'mummy mummy_accursed mummy', 'waterwizard wizard waterwizard', 'banshee banshee', 'mummy mummy'],
  'The Mammoth': ['charge', 'rhino_mammoth', 'boar_warthog boar_warthog', 'snowman snowman snowman', 'frostwizard frostwizard'],
  'The Golden Lion': ['wings', 'cub_lioness lion_nemean cub_lioness', 'lion lion', 'lancer lancer', 'lion'],

  // Later companies bring heavier troops before regional reinforcements arrive.
  'Hearthwood': ['battery', 'shield_pavise knight knight shield_pavise', 'firearcher firewizard firewizard firearcher', 'crossbow_arbalest crossbow_arbalest', 'catapult catapult'],
  'Wolf Run': ['wings', 'wolf_howler werewolf werewolf wolf_howler', 'viking viking_berserker viking', 'wolf_howler werewolf wolf_howler', 'boar_warpig boar_warpig'],
  'Boar Hunt': ['charge', 'boar boar_warpig boar boar_warpig boar', 'crossbow archer crossbow', 'lancer lancer', 'boar rhino boar'],
  'Saltmere': ['guard', 'frog gator gator frog', 'lizard_caiman lizard_caiman', 'waterwizard wizard wizard waterwizard', 'hydraling'],
  'The Ossuary': ['pack', 'skel_giant skeleton skeleton skeleton skel_giant', 'mummy mummy_accursed mummy mummy_accursed mummy', 'necro_lord skel_marrow necro_lord', 'vamp_drinker vamp_drinker'],
  'Blood Fen': ['wings', 'vampire vamp_drinker vampire vamp_drinker vampire', 'ghost bansh_shrieker ghost', 'vamp_mist vamp_mist vamp_mist'],
  'The White Guard': ['battery', 'shielder shield_pavise knight shield_pavise shielder', 'snowman frostwizard frostwizard snowman', 'archer archer_marksman archer_marksman archer', 'valk_maiden'],
  'Frost Teeth': ['pack', 'viking_berserker viking viking_jarl viking viking_berserker', 'viking viking_berserker viking viking_berserker viking', 'valkyrie snow_avalanche valkyrie', 'rhino'],
  'The Long Winter': ['charge', 'rhino minotaur rhino', 'snowman snowman snowman snowman', 'frostwizard frostwizard', 'rhino'],
  'The Pride': ['wings', 'cub_lioness lion cub_lioness lion cub_lioness', 'lion lion_nemean lion', 'cub_lioness cub_lioness'],
  'High Meadow': ['wall', 'hoplite hoplite hoplite hoplite hoplite', 'lancer lancer lancer lancer', 'wizard medic wizard', 'wizard medic wizard'],
  'Granite Walk': ['wall', 'golem golem', 'pikeman shield_basher pikeman', 'crossbow_arbalest crossbow_arbalest crossbow_arbalest', 'golem_quake golem_quake'],
  'The Hydra': ['guard', 'hydra', 'mummy banshee mummy', 'gator gator', 'waterwizard wizard waterwizard'],
  'The Brazen Bull': ['charge', 'mino_brazen', 'imp_cinder firewizard imp_cinder', 'mino_gorer mino_gorer'],
  'The Last Herd': ['charge'],
  'The Dragon': ['wings', 'dragon', 'imp imp imp imp', 'harpy_snatcher harpy_roc harpy_snatcher'],
  'The Ice Queen': ['guard', 'knight knight knight', 'valk_maiden valk_queen valk_maiden', 'frostwizard_glacier snow_blizzard frostwizard_glacier', 'valkyrie'],
  'Nine Heads': ['guard']
};

// Horizontal gap, vertical pitch and how far the outer fighters trail
// the point of the rank. A battery buys space to shoot. A wall keeps
// adjacent hoplites in phalanx range. Wings split around the centre.
const spacing = {
  charge:[78,67,21], wings:[62,72,12], battery:[92,72,0],
  pack:[40,29,5], guard:[56,53,10], wall:[42,32,0]
};
function deploy(ranks,flip,shape,breakAfter) {
  const foes=[];
  const [gap,spread,trail]=spacing[shape];
  let x=782, edge=700;
  for (const [index,rank] of ranks.entries()) {
    const row=rank.split(' ').map(available);
    const radius=Math.max(...row.map(id=>FO.units[id].r));
    const pitch=Math.max(radius*2+6,spread);
    x=Math.max(x,edge+radius+6);
    row.forEach((id,i)=>{
      const off=i-(row.length-1)/2;
      const wing=shape==='wings' && index===0 ? Math.sign(off)*102 : 0;
      const lag=Math.round(Math.abs(off)*trail);
      foes.push({id,x:x+lag,y:440+(off*pitch+wing)*flip});
      edge=Math.max(edge,x+lag+radius);
    });
    x+=gap+(breakAfter?.[index]||0);
  }
  return foes;
}

function mix(n) {
  n = Math.imul(n ^ n >>> 16, 0x7feb352d);
  n = Math.imul(n ^ n >>> 15, 0x846ca68b);
  return (n ^ n >>> 16) >>> 0;
}
function order(n, seed) {
  const pool=Array.from({length:n},(_,i)=>i);
  for (let i=n-1;i>0;i--) {
    const j=(seed=mix(seed+1))%(i+1);
    [pool[i],pool[j]]=[pool[j],pool[i]];
  }
  return pool;
}
function bossFor(chapter, seed) {
  if (chapter<2) {
    const scene=mix(seed ^ (chapter?0xeca48cb3:0x691b2715))%4;
    const [name,...ranks]=paths[chapter*5+4][scene];
    return [name,scene,...ranks];
  }
  // The six later bosses form a deck. See all six before any returns.
  const deck=order(bosses.length,seed ^ 0x443cf6ed);
  return bosses[deck[(chapter-2)%deck.length]];
}

// The veteran ranks gain strength at the start of a chapter. Fill the
// spaces between those jumps with a growing escort, then thin it again
// as the next heavy rank arrives. Each landscape has its own reserves.
const escorts = [
  ['crossbow_arbalest','firewizard_wildfire','wizard','knight','archer_marksman'],
  ['waterwizard','bansh_shrieker','vamp_drinker','witch','wizard'],
  ['frostwizard','snow_avalanche','valkyrie','frostwizard_glacier','viking_berserker'],
  ['lancer','wizard','crossbow_arbalest','knight','archer_marksman']
];
const firstEscort = [0,0,1,2,4], fullEscort = [2,3,3,4,5];
const advanceEscort = [[0,1,2,3,0], [2,2,3,4,4], fullEscort];

// The one-fight counters used to erase whole ranks. Start banner marches
// from the smaller companies and add escorts as the standard grows.
const bannerEscort=[
  [], [], [],
  ['','skel_thrower','frostwizard','pikeman'],
  ['knight','waterwizard','pikeman knight','viking viking'],
  ['knight','','boar boar',''],
  ['viking','lizard','hoplite hoplite','knight'],
  ['','harpy','snowman','cub_lioness'],
  ['archer','','snowman','knight'],
  ['ninja ninja','harpy_roc','viking viking','pikeman knight'],
  ['boar','','boar_warthog','lancer']
];

// Keep the threats shown by the scout. Break up the opening collision
// where successive ranks used to arrive together, without modifying a
// creature's damage or health. Late veterans still arrive as usual.
function paceRanks(name,ranks) {
  switch (name) {
    case 'The Mire': ranks[0]='lizard lizard lizard lizard'; break;
    case 'The Stomper':
      ranks[1]='gob_glue gob_glue gob_glue';
      ranks[2]='firearcher archer';
      ranks.length=3;
      break;
    case 'The Pride': ranks.length=2; break;
    case 'The Ossuary': ranks[3]='vamp_drinker'; break;
    case 'Frost Teeth': ranks[1]='viking viking_berserker viking viking'; break;
  }
}
// A gap after a rank moves all following ranks, including veteran escorts.
const delayedRanks={
  'Ivory Pass':{1:132},
  'The Long Winter':{2:68},
  'The Pride':{0:50}
};
function route(field, seed=0, profile) {
  if(profile && FO.discoveryFields)return FO.discoveryFields.route(field,seed,profile);
  const chapter=Math.floor((field-1)/5), i=(field-1)%5;
  let [name,scene,...ranks]=bossFor(chapter,seed);
  if (i!==4) {
    const lands=order(4,seed ^ Math.imul(chapter+1,0xfce61b91));
    // The two swaps use different interior stops, so neither can undo
    // the other. Avoid two successive battles in the same landscape.
    if (lands[3]===scene) [lands[1],lands[3]]=[lands[3],lands[1]];
    if (chapter && lands[0]===bossFor(chapter-1,seed)[1])
      [lands[0],lands[2]]=[lands[2],lands[0]];
    scene=lands[i];
    if (chapter<2) [name,...ranks]=paths[field-1][scene];
    else {
      const pool=companies[scene], deck=order(pool.length,seed ^ Math.imul(scene+1,0x61c88647));
      [name,...ranks]=pool[deck[(chapter-2)%deck.length]];
    }
  }
  const camp=FO.flags.marchStrategy && field>1 && deployments[name];
  if (FO.flags.marchBanners && field>=3 && field<=10) {
    const escort=bannerEscort[field][scene];
    if (escort) ranks.push(escort);
  } else if (camp?.length>1) {
    ranks=camp.slice(1);
    if (FO.flags.marchBanners && field===2) {
      if (scene===1) ranks[1]='frog frog';
      if (scene===2) ranks.pop();
    }
  }
  if (FO.flags.marchBalance) paceRanks(name,ranks);
  if (camp && chapter>=2 && chapter<=4) {
    // These companies arrive with their own veterans. Introduce the
    // regional reinforcements one at a time before the full late ranks.
    const n=chapter-2;
    if (n) ranks.push(Array(n).fill(veterans[scene][0]).join(' '));
    const escort=advanceEscort[n][i];
    if (escort) ranks.push(escorts[scene].slice(0,escort).join(' '));
  } else if (chapter>2) {
    ranks.push(...veteransFor(scene,chapter-2));
    const n=(chapter===3 ? firstEscort : fullEscort)[i];
    if (n) ranks.push(escorts[scene].slice(0,n).join(' '));
  }
  const flip=mix(seed ^ Math.imul(field,0x13579bdf))&1 ? 1 : -1;
  const delay=FO.flags.marchBalance && chapter<5 && delayedRanks[name];
  const foes=camp ? deploy(ranks,flip,camp[0],delay) : formation(ranks,flip);
  if (FO.objectives && field>1 && i!==4) {
    const deck=order(4,seed ^ Math.imul(chapter+1,0x23e1a481));
    const objective=['breakthrough','ambush','siege','stand'][deck[i]];
    FO.objectives.deploy(objective,foes,chapter,flip);
    return {name,scene,boss:false,foes,objective};
  }
  if (FO.flags.marchEncounters && i!==4 && field>1) {
    const room=Math.max(0,Math.min(100,...foes.map(a=>1390-a.x-FO.units[a.id].r)));
    for (const a of foes) a.x+=room;
    return {name,scene,boss:false,foes,shape:camp?.[0]};
  }
  return {name,scene,boss:i===4,foes};
}

FO.marchFields = {make, route};
})(window.FO);
