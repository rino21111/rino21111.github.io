/* =====================================================================
   BANNERFOLK · terrain
   Each entry is a paintable tile type.
     solid      blocks movement
     blockShot  'hard' stops every shot, 'cover' only stops shots passing through
     speedMul   how fast ground units move across it
     navCost    how much pathfinding dislikes it (1 = normal ground)
     hazard     units route around it instead of walking straight through
     highGround units on it see 30% further and take 25% less from attackers below
     lowGround  the reverse: units in it see 20% less far and deal 25% less to anyone above; water pours in
     slick      slippery: hard to turn, and knockback sends you sliding
     breakable  (use with solid) explosions destroy it and giants walk through it
     color/edge the colours it is shown in on the toybox card and the small level pictures
     canopy     part of it (tree crowns) is drawn above the fighters
     ragged     it has no hard outline (bushes), so its toybox picture is cut from the middle of a patch
   How each kind is drawn on the field is in js/landscape.js.
     hidden     not offered in the toybox (things terrain turns into, like cooled rock)
   How it reacts (see js/reactions.js):
     flammable, burnTime, burnsTo   catches fire, burns this many seconds, leaves this terrain (or bare ground)
     meltsTo    what heat turns it into          freezesTo  what cold turns it into
     conducts   lightning spreads through it     floodable  spilling water can cover it
     spans      a bridge: water filling a pit carries on underneath it
     spread     how readily fire jumps to it (1 = like a wood)   smoky   how much smoke it gives off while burning
     gassy      gives off poison gas (the chance, per tile, five times a second)
   And for whoever stands on it:
     hides      shooters can't pick them out from a distance   cold    anything made of cold moves freely here
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO;

FO.defineTerrain({
  id: 'wall', name: 'Wall', desc: 'Blocks walking and shots. Flyers go over, lobbed things arc over.',
  solid: true, blockShot: 'hard', color: '#c9c1b2', edge: '#575148',
});

FO.defineTerrain({
  id: 'water', name: 'Water', desc: 'Slows anyone wading through and leaves them wet for a few seconds: wet fighters can’t burn, take double from lightning, and freeze solid when chilled. Lightning shocks everyone standing in the same water, cold freezes it over, fire raises steam from it, and it pours into pits and through broken barricades.',
  speedMul: 0.5, navCost: 2, freezesTo: 'ice', conducts: true, color: '#3a8fb2', edge: '#1f5677',
  onStand(u) { if (!u.def.waterWalk) FO.applyStatus(u, 'wet', 4, null); },      // (getting wet puts you out and washes oil off)
});

FO.defineTerrain({
  id: 'lava', name: 'Lava', desc: 'Burns whatever stands in it, and fast. Nobody walks in on purpose, but a shove, a blast or a banana peel can put them there. Sets nearby woods alight, and hardens into rock where water or cold touches it.',
  speedMul: 0.35, navCost: 14, hazard: true, freezesTo: 'rock', color: '#f2700f', edge: '#3a2a24',
  onStand(u, dt) {
    FO.applyStatus(u, 'burn', 2.5, null);
    FO.damage(u, 110 * dt, null, { pure: true, quiet: true, kind: 'burn', el: 'fire' });
  },
});

FO.defineTerrain({
  id: 'trees', name: 'Trees', desc: 'Cover, and slow going. Arrows and other shots do half damage to anyone standing in a wood, and flat shots can’t pass through one at all. Burns.',
  speedMul: 0.6, navCost: 1.6, flammable: true, burnTime: 5, blockShot: 'cover', color: '#5b9c46', edge: '#2a5628', canopy: true,
});

FO.defineTerrain({
  id: 'mud', name: 'Mud', desc: 'Deep and sticky. Everyone on foot slows to less than a third of their pace, so whoever is waiting on the far side gets a long look at them.',
  speedMul: 0.5, navCost: 2, floodable: true, color: '#7d5c3b', edge: '#3f2d1d',
});

FO.defineTerrain({
  id: 'hill', name: 'Hill', desc: 'High ground. Fighters up here see 30% further and take a quarter less damage from anyone attacking from below.',
  highGround: true, speedMul: 0.85, navCost: 1.4, color: '#a2c268', edge: '#5a4c2c',
});

FO.defineTerrain({
  id: 'road', name: 'Road', desc: 'Packed earth, a little quicker underfoot, and fighters finding their way round obstacles prefer it. Laid across water or a pit it is a bridge: a flood runs underneath and leaves it dry.',
  speedMul: 1.15, navCost: 0.8, spans: true, color: '#d4b47d', edge: '#80603a',
});

FO.defineTerrain({
  id: 'ice', name: 'Ice', desc: 'Fast but slippery. Nobody can turn quickly, and a shove sends fighters sliding a long way. Melts into water near fire.',
  slick: true, cold: true, speedMul: 1.2, meltsTo: 'water', color: '#d6eaf4', edge: '#86b6d1',
});

FO.defineTerrain({
  id: 'pit', name: 'Pit', desc: 'Low ground, the opposite of a hill. Slow to cross, and fighters down here see a fifth less far and deal a quarter less damage to anyone above them. Water next to it pours in and fills it.',
  lowGround: true, speedMul: 0.6, navCost: 2.2, floodable: true, color: '#6a5540', edge: '#2b2016',
});

FO.defineTerrain({
  id: 'barricade', name: 'Barricade', desc: 'Blocks walking and shots like a wall, but it doesn’t last. Fighters with no other way through hack it down, explosions blow it apart, and anything huge walks straight through. It burns, and if it was holding water back, the water spills out.',
  solid: true, blockShot: 'hard', breakable: true, flammable: true, burnTime: 6, color: '#b08654', edge: '#46301a',
});

// A clipped hedge: a green wall. Nobody hacks through it and blasts only singe it, but it burns, and once it has burnt
// there is nothing left. Mazes and gardens.
FO.defineTerrain({
  id: 'hedge', name: 'Hedge', desc: 'A green wall: blocks walking and shots, and nobody can hack through it. But it burns, and a burnt hedge leaves an open gap.',
  solid: true, blockShot: 'hard', flammable: true, burnTime: 3, spread: 4, color: '#4f8c45', edge: '#1a361a',
});

// Bare stone you can walk on: lava that has cooled, a rocky outcrop, the rubble of a fallen wall. Not paintable.
FO.defineTerrain({
  id: 'rock', name: 'Rock', desc: 'Bare stone: lava that met water or cold, an outcrop, or the rubble of a fallen wall. Safe to walk on.', hidden: true,
  color: '#8b8680', edge: '#33302c',
});
// A cliff: high ground above a hill. Climb onto it from a hill and jump down from it anywhere; from the flat it is a wall
// (world.js: the three heights). Nothing breaks it. Shown after the hill in the toybox.
FO.defineTerrain({
  id: 'cliff', name: 'Cliff', after: 'hill',
  desc: 'High ground. Climb on from a hill, jump down anywhere; from the flat it is a wall. On top: see 50% further, take 40% less from below, and shoot over other cliffs. From below you can only hit someone near its edge.',
  ledge: true, highGround: true, blockShot: 'ledge', navCost: 1.2, color: '#9a9184', edge: '#4a443c',
});
// What Medusa leaves behind: one tile of stone where a fighter stood. Blocks like a wall, but can be smashed like a barricade.
FO.defineTerrain({
  id: 'statue', name: 'Statue', desc: 'Someone who looked at Medusa. Blocks walking and shots until it is smashed.', hidden: true,
  solid: true, blockShot: 'hard', breakable: true, color: '#b3b7c5', edge: '#474a57',
});

/* ---------- the elements: ground that sets up, or punishes, a kind of fighter ---------- */
FO.defineTerrain({
  id: 'oil', name: 'Oil', desc: 'A black slick. Anyone wading through comes out oiled: slower, and when they catch fire they burn twice as long. One spark and the whole slick goes up at once, under thick smoke nobody can shoot through.',
  speedMul: 0.8, navCost: 1.6, flammable: true, burnTime: 7, spread: 7, smoky: 0.06, floodable: true, color: '#2f2a36', edge: '#15121a',
  onStand(u) { FO.applyStatus(u, 'oiled', 5, null); },
});
FO.defineTerrain({
  id: 'grass', name: 'Tall grass', desc: 'Hides whoever stands in it. Archers and other shooters can’t pick them out until they are close, so they have to walk in. Burns in moments, and the fire runs.',
  speedMul: 0.9, navCost: 1.1, flammable: true, burnTime: 1.6, spread: 5, hides: true, floodable: true, canopy: true, color: '#b3c453', edge: '#5f7a2a',
});
FO.defineTerrain({
  id: 'bog', name: 'Poison bog', desc: 'Slows and poisons whoever wades in. It gives off gas that drifts on the wind, poisons anyone breathing it, flyers too, and explodes when fire touches it. The undead don’t mind any of it.',
  speedMul: 0.55, navCost: 5, gassy: 0.0007, color: '#7c9a3a', edge: '#3a4a1c',
  onStand(u) { FO.applyStatus(u, 'poison', 3, null); },
});
FO.defineTerrain({
  id: 'thorns', name: 'Thorns', desc: 'A bramble thicket that tears at anyone pushing through: very slow going, and they come out bleeding. Flyers pass over. Burns.',
  speedMul: 0.45, navCost: 4, flammable: true, burnTime: 3.5, spread: 2, floodable: true, ragged: true, color: '#557d36', edge: '#2f4f24',
  onStand(u, dt) { FO.applyStatus(u, 'bleed', 3, null); FO.damage(u, 6 * dt, null, { pure: true, quiet: true, kind: 'bleed' }); },
});
FO.defineTerrain({
  id: 'metal', name: 'Metal floor', desc: 'Steel plate. Lightning that lands on it hits everyone standing anywhere on the same plate, the way it does in water. Never burns, never floods.',
  speedMul: 1.05, navCost: 0.9, conducts: true, color: '#9aa5b1', edge: '#3d4651',
});
FO.defineTerrain({
  id: 'snow', name: 'Snow', desc: 'Deep snow. Slow going for everyone but snowmen, who are at home in it. Nothing on it burns, and heat melts it to mud.',
  speedMul: 0.65, navCost: 1.8, meltsTo: 'mud', cold: true, floodable: true, color: '#f1f6fa', edge: '#a9bccd',
});


/* ---------- building materials: floors and windows (the map generator's buildings use them too) ---------- */
FO.defineTerrain({
  id: 'floor', name: 'Floor', after: 'road',
  desc: 'A wooden floor, the inside of a house or a barn. Walks like open ground, but it burns, and fire runs from room to room.',
  flammable: true, burnTime: 4, spread: 2, color: '#b98a55', edge: '#5a3a1e',
});
FO.defineTerrain({
  id: 'paving', name: 'Paving', after: 'floor',
  desc: 'Stone paving: courtyards, squares and great halls. A little quicker underfoot, and it never burns.',
  speedMul: 1.1, navCost: 0.85, color: '#cfc8bb', edge: '#6e6a62',
});
FO.defineTerrain({
  id: 'window', name: 'Window', after: 'wall',
  desc: 'A window in a wall. Nobody walks through it, but a shooter standing right at it can fire out (and be shot at). Fighters with no other way in can break it.',
  solid: true, blockShot: 'cover', breakable: true, color: '#b9c6cf', edge: '#575148',
});

})();
