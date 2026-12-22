/* =====================================================================
   BANNERFOLK · units
   One entry per unit. Copy one, change the numbers, reload.
   See core.js for every field; mechanics.js for attack types and traits.
     r = body radius · speed = world units per second · cd = seconds between attacks
   ===================================================================== */
(function () {
'use strict';
const U = window.FO.defineUnit;

/* ------------------------------ PEOPLE ------------------------------ */
U({ id: 'peasant', name: 'Peasant', category: 'people', icon: '🧑‍🌾', weapon: '🔱', cost: 8,
  desc: 'cheap and cheerful, best in large numbers',
  r: 13, hp: 80, speed: 55, attack: { type: 'melee', dmg: 7, cd: 0.9 },
  quips: ['For the turnips!', 'I just work here', 'Mind the crops!'] });

U({ id: 'knight', guardPose: true, name: 'Knight', category: 'people', icon: '💂', weapon: '🗡️', cost: 50,
  desc: 'heavily armoured, small hits barely scratch him',
  r: 15, hp: 300, speed: 46, armor: 5, metal: true, attack: { type: 'melee', dmg: 17, cd: 1.0, reach: 6 }, traits: [['rider', { mount: 'rhino' }]],
  quips: ['Have at thee!', 'For honour!', 'Tis but a scratch'] });

U({ id: 'archer', name: 'Archer', category: 'people', icon: '🧝', weapon: '🏹', cost: 23,
  desc: 'shoots from a distance, and over walls when he has to',
  r: 13, hp: 60, speed: 50, attack: { type: 'shoot', dmg: 11, cd: 1.4, range: 230, look: 'arrow', speed: 430, arc: true },
  quips: ['Bullseye!', 'Nock, draw, loose'] });

U({ id: 'firearcher', name: 'Fire Archer', variantOf: 'archer', category: 'people', icon: '🔥', weapon: '🏹', cost: 26,
  desc: 'burning arrows: they set light to enemies, and to whatever those enemies are standing in',
  r: 13, hp: 60, speed: 50, attack: { type: 'shoot', dmg: 8, cd: 1.7, range: 225, look: 'arrow', speed: 410, arc: true, inflict: ['burn', 2.5], el: 'fire', flame: true },
  quips: ['Light ’em up', 'Is it hot in here?', 'Fire in the hole', 'I only brought the one kind'] });

U({ id: 'sniper', name: 'Sniper', category: 'people', icon: '🕵️', weapon: '🔭', cost: 105,
  desc: 'one huge shot from across the map at whoever is worth the most, and the bigger the target the harder it lands',
  r: 13, hp: 55, speed: 40, attack: { type: 'shoot', dmg: 95, cd: 3.2, range: 560, hitscan: true }, traits: [['bigGame', { pct: 0.08, max: 400 }]],
  quips: ['Boom. Headshot.', 'Never saw me'] });

U({ id: 'wizard', name: 'Wizard', category: 'people', icon: '🧙', weapon: '🪄', cost: 65,
  desc: 'lightning that jumps from enemy to enemy',
  r: 13, hp: 75, speed: 44, attack: { type: 'zap', dmg: 24, cd: 1.9, range: 200, chains: 3, jump: 90 },
  quips: ['Zap!', 'Behold!', 'I meant to do that'] });
// The other wizards live in the Wizard's drawer (variantOf): the toybox shows one card, with the rest behind its corner.
U({ id: 'firewizard', name: 'Fire Wizard', variantOf: 'wizard', category: 'people', icon: '🧙', weapon: '🪄', cost: 35, element: 'fire', immune: ['burn'],
  desc: 'fireballs: they burn whoever they hit, and set light to whatever that is standing in',
  r: 13, hp: 75, speed: 44, attack: { type: 'shoot', dmg: 14, cd: 2.0, range: 200, look: 'orb', color: '#ff7a2a', speed: 300, rad: 5.5, inflict: ['burn', 3], el: 'fire', flame: true },
  quips: ['Burn!', 'Is it warm in here?', 'I meant to do that'] });
U({ id: 'waterwizard', name: 'Water Wizard', variantOf: 'wizard', category: 'people', icon: '🧙', weapon: '🪄', cost: 35, element: 'water', immune: ['burn'],
  desc: 'a jet of water: soaks enemies and pushes them back, puts out fires, washes oil away and cools lava to rock',
  r: 13, hp: 75, speed: 44, attack: { type: 'breath', dmg: 1.3, cd: 0.12, range: 130, cone: 0.3, puff: 'jet', wash: true, knock: 16, inflict: ['wet', 5], el: 'water' },
  quips: ['Stand back!', 'Cool off', 'You look thirsty'] });
U({ id: 'airwizard', name: 'Air Wizard', variantOf: 'wizard', category: 'people', icon: '🧙', weapon: '🪄', cost: 80,
  desc: 'a gust of wind that throws whoever it hits backwards',
  r: 13, hp: 75, speed: 44, attack: { type: 'shoot', dmg: FO.flags.strong !== false ? 26 : 6, cd: 1.5, range: 190, look: 'orb', color: '#e9f7ff', effect: 'wind', speed: 360, rad: 6, knock: 320 }, traits: [['gale', { ward: 70, spread: 45, bump: 8, heavy: 3 }]],
  descRework: 'arrows, bolts and javelins are blown aside near him, and his gust throws whoever it hits and everyone light around them back into each other. Heavy things stand in the wind',
  quips: ['Whoosh!', 'Mind the draught', 'Off you go'] });

U({ id: 'ninja', name: 'Ninja', category: 'people', icon: '🥷', weapon: '🔪', cost: 30, slips: true,
  desc: 'fast and hard to hit',
  r: 12, hp: 80, speed: 105, attack: { type: 'melee', dmg: 10, cd: 0.45 }, traits: [['dodge', { chance: 0.35 }]],
  quips: ['…', 'Too slow'] });

U({ id: 'viking', name: 'Viking', category: 'people', icon: '🧔', weapon: '🪓', cost: 45,
  desc: 'attacks faster the more hurt he is',
  r: 15, hp: 220, speed: 58, attack: { type: 'melee', dmg: 19, cd: 1.0, reach: 6 }, traits: ['berserk'],
  quips: ['VALHALLA!', 'RAAAGH!', 'Is that all?'] });

U({ id: 'shielder', name: 'Shield Bearer', category: 'people', icon: '🛡️', cost: 25, role: 'tank', shotCatch: 16, mass: 14,
  desc: window.FO.flags.buckle ? 'catches arrows and resists shoves, but a charge can drive him back' : 'catches arrows meant for whoever is behind him, and can’t be shoved aside',
  r: 15, hp: 280, speed: 46, armor: 2, metal: true, attack: { type: 'melee', dmg: 8, cd: 1.1, reach: 5 }, traits: [['shield', { block: 0.75 }]],
  quips: ['Behind me!', 'Hold the line', '*clang*'] });

U({ id: 'pikeman', name: 'Pikeman', plural: 'Pikemen', category: 'people', icon: '🔱', cost: 16, role: 'line', weaponScale: 1.9, thrust: true,
  desc: 'a long spear, set against anything big',
  r: 13, hp: 110, speed: 50, attack: { type: 'melee', dmg: 11, cd: 1.1, reach: 20 }, traits: [['pike', { mult: 2.2, brace: 12 }]],
  quips: ['Brace!', 'Points forward', 'Steady…'] });

U({ id: 'medic', name: 'Healer', category: 'people', icon: '🌿', weapon: '🌿', cost: 70,
  desc: 'heals friends, doesn’t fight',
  r: 13, hp: 95, speed: 58, ai: 'support', attack: { type: 'heal', dmg: 21, cd: 0.9, range: 115 },
  quips: ['Hold still!', 'Drink this', 'This will sting'] });

U({ id: 'bomber', name: 'Bomber', category: 'people', icon: '💣', weapon: '💣', cost: 50,
  desc: 'runs at the enemy with a bomb',
  r: 13, hp: 45, speed: 88, attack: { type: 'kamikaze', dmg: 110, cd: 0.2 }, traits: [['volatile', { radius: 72, dmg: 110 }]],
  quips: ['Fire in the hole!', 'Mind the fuse', 'Stand clear!'] });

/* ---- the first wave of variants (roster.js has what they do). All but the catapult live in a drawer. ---- */
U({ id: 'lancer', hooves: true, name: 'Lancer', variantOf: 'knight', category: 'people', icon: '🏇', weapon: '🗡️', cost: 60,
  desc: 'a horseman: after a clear run-up his first blow does triple and bowls small fighters over. After that, a poor swordsman',
  r: 15, hp: 230, speed: 84, armor: 3, metal: true, role: 'skirmisher', weaponScale: 1.7, thrust: true,
  attack: { type: 'melee', dmg: 15, cd: 1.0, reach: 12, knock: 110 }, traits: [['lance', { mult: 3, speed: 1.5, windup: 0.8 }]],
  quips: ['Make way!', 'Couch lances!', 'Whoa, girl'] });

U({ id: 'crossbow', name: 'Crossbowman', plural: 'Crossbowmen', variantOf: 'archer', category: 'people', icon: '🎯', weapon: '🏹', cost: 45,
  desc: 'one bolt every three seconds, shot flat. It ignores armour and goes through two fighters; walls and cover stop it',
  r: 13, hp: 65, speed: 46, attack: { type: 'shoot', dmg: 28, cd: 3.0, range: 240, look: 'arrow', speed: 560, pierce: 2, ap: true },
  quips: ['Winding…', 'Loose!', 'Nearly ready'] });

U({ id: 'javelin', name: 'Javelin Thrower', variantOf: 'archer', hidden: true,      // (retired from the palette: the archer's tree covers it; kept for old scenarios)
  category: 'people', icon: '🤾', weapon: '🔱', cost: 23,
  desc: 'three heavy javelins at short range, then a knife. A javelin stuck in a shield drags it down, and that shield catches nothing for a while',
  r: 13, hp: 70, speed: 62, weaponScale: 1.5, thrust: true,
  attack: { type: 'shoot', dmg: 24, cd: 1.5, range: 115, look: 'arrow', speed: 380, rad: 3, inflict: ['burdened', 6] }, traits: [['quiver', { n: 3, into: 'javelin_knife' }]],
  quips: ['One…', 'Catch!', 'Mind your shield'] });
U({ id: 'javelin_knife', name: 'Javelin Thrower', hidden: true, category: 'people', icon: '🤾', weapon: '🔪', cost: 23,
  desc: 'out of javelins',
  r: 13, hp: 70, speed: 62, attack: { type: 'melee', dmg: 8, cd: 0.8 } });

U({ id: 'axeman', name: 'Axeman', plural: 'Axemen', variantOf: 'viking', category: 'people', icon: '🪓', weapon: '🪓', cost: 50,
  desc: 'a great axe: every slow swing hits everyone close to his target. No armour',
  r: 15, hp: 220, speed: 56, role: 'line', weaponScale: 1.35,
  attack: { type: 'melee', dmg: 22, cd: 1.35, reach: 8, splash: 34, maxHits: 5, knock: 60, sweep: true },
  quips: ['Timber!', 'Stand back', 'Hnngh!'] });

U({ id: 'bearer', name: 'Standard Bearer', variantOf: 'medic', category: 'people', icon: '🚩', weapon: '🚩', cost: 20,
  desc: 'carries the standard, not a weapon. Friends near it never panic and strike a quarter faster. When it falls, they panic',
  r: 13, hp: 110, speed: 52, ai: 'banner', role: 'support', peaceful: true, weaponScale: 1.9,
  attack: { type: 'melee', dmg: 0, cd: 9 }, traits: [['aura', { radius: 130, status: 'rallied', rework: { status: 'rallied2' } }], ['standard', { radius: 130, panic: 2, rework: { noPanic: true } }]], immune: ['fear'],
  descRework: 'carries the standard, not a weapon. Friends near it never panic, and every blow they land does 3 more damage: a lot for a peasant, nothing much for an ogre',
  quips: ['Rally to me!', 'Hold the line!', 'Colours high!'] });

U({ id: 'builder', name: 'Builder', variantOf: 'peasant', category: 'people', icon: '👷', weapon: '🔨', cost: 7,
  desc: 'when the battle starts he hammers up a barricade in front of himself, then fights like a peasant. A row of builders is a palisade',
  r: 13, hp: 80, speed: 55, attack: { type: 'melee', dmg: 6, cd: 0.9 }, traits: ['builds'],
  quips: ['Measure twice', 'Mind your fingers', 'That’ll hold'] });

U({ id: 'frostwizard', name: 'Frost Wizard', variantOf: 'wizard', category: 'people', icon: '🧙', weapon: '🪄', cost: 55, element: 'cold', immune: ['chill', 'frozen'],
  desc: 'freezes the water in front of him, so a river becomes a road. His frost bursts over a small crowd, chills it, and freezes anything soaked solid',
  r: 13, hp: 75, speed: 44, attack: { type: 'shoot', dmg: FO.flags.strong !== false ? 18 : 13, cd: 1.8, range: 200, look: 'orb', color: '#bfe9ff', speed: 300, rad: 5.5, inflict: ['chill', 2.5], el: 'cold', splash: FO.flags.strong !== false ? 46 : 36, boom: 'ice', soft: true },
  traits: ['frostpath'], quips: ['Chilly.', 'Mind the ice', 'I meant to do that'] });

U({ id: 'catapult', name: 'Catapult', category: 'people', icon: '🏗️', cost: 240,
  desc: 'stays where you put it. A boulder every few seconds, a very long way, with a wide blast that breaks walls and hurts friends too. It cannot hit anything close',
  r: 22, hp: 320, speed: 0, mass: 40, ai: 'engine', role: 'ranged', noFeet: true, immune: ['fear', 'poison', 'blurry', 'chill'],
  attack: { type: 'lob', dmg: 80, cd: 4.5, range: 500, min: 180, splash: 64, knock: 260, flight: 1.7, glyph: '🪨', boom: 'dirt', all: true, smash: 30 },
  quips: ['Loose!', 'Mind your heads', 'Wind it back'] });

/* ---- the second wave of variants ---- */
U({ id: 'longbow', name: 'Longbowman', plural: 'Longbowmen', variantOf: 'archer', hidden: true,      // (retired from the palette: the archer's tree covers it; kept for old scenarios)
  category: 'people', icon: '🏹', weapon: '🏹', cost: 17,
  desc: 'once he has stood still for two seconds he shoots half as far again as an archer. He cannot shoot at anything close',
  r: 13, hp: 60, speed: 46, weaponScale: 1.25,
  attack: { type: 'longshot', dmg: 16, cd: 1.5, range: 330, short: 200, min: 90, look: 'arrow', speed: 520, arc: true }, traits: [['longbow', { plant: 2 }]],
  quips: ['Stakes in', 'Wind from the west', 'Loose!'] });

U({ id: 'hoplite', name: 'Hoplite', variantOf: 'pikeman', category: 'people', icon: '🛡️', weapon: '🔱', cost: 22,
  desc: 'stronger for each hoplite standing at his shoulder, and a poor spearman alone. Keep them in a tight rank',
  r: 13, hp: 105, speed: 48, armor: 1, metal: true, role: 'line', weaponScale: 1.7, thrust: true,
  attack: { type: 'melee', dmg: 9, cd: 1.0, reach: 12 }, traits: [['phalanx', { max: 2, dmg: 0.3, take: 0.2 }]],
  quips: ['Shields!', 'Hold the rank', 'Push!'] });

U({ id: 'netter', name: 'Net Fighter', variantOf: 'pikeman', category: 'people', icon: '🕸️', weapon: '🔱', cost: 28,
  desc: 'trident and net. Every few seconds the net holds a man-sized enemy where he stands. Giants tear it',
  r: 13, hp: 150, speed: 56, weaponScale: 1.5, thrust: true,
  attack: { type: 'melee', dmg: 14, cd: 0.9, reach: 9 }, traits: [['net', { cd: 5, hold: 3, range: 130 }]],
  quips: ['Got you', 'Hold still', 'Fish!'] });

U({ id: 'assassin', name: 'Assassin', variantOf: 'ninja', category: 'people', icon: '🗡️', weapon: '🗡️', cost: 65,
  desc: 'nobody can see her until she strikes, and that first strike does four times damage. She goes for the most valuable enemy at the back. Dogs smell her, and anyone she bumps into sees her',
  r: 12, hp: 110, speed: 100, slips: true, role: 'skirmisher',
  attack: { type: 'melee', dmg: 16, cd: 0.5 }, traits: [['unseen', { mult: 4, smell: 80 }], ['dodge', { chance: 0.4 }]],
  quips: ['…', 'Shh', 'Nothing personal'] });

U({ id: 'priest', name: 'Priest', variantOf: 'medic', category: 'people', icon: '⛪', weapon: '✝️', cost: 15,
  desc: 'the dead near him burn in the light, and nothing near him gets back up: no raising, no infection, nothing out of a crypt. Against the living he is no use at all',
  r: 13, hp: 100, speed: 52, ai: 'banner', role: 'support', peaceful: true,
  attack: { type: 'melee', dmg: 0, cd: 9 }, traits: [['hallow', { radius: 120, dps: 10 }]], immune: ['fear'],
  quips: ['Rest now', 'Be still', 'Out, out'] });

U({ id: 'grenadier', name: 'Grenadier', variantOf: 'bomber', category: 'people', icon: '💣', weapon: '💣', cost: 50,
  desc: 'lobs a bomb every three seconds. The blast hurts friends too, and he cannot throw at anything close',
  r: 13, hp: 70, speed: 48,
  attack: { type: 'lob', dmg: 55, cd: 2.6, range: 160, min: 60, splash: 44, knock: 180, flight: 1.0, glyph: '💣', all: true },
  quips: ['Fuse lit', 'Heads down!', 'Catch'] });

U({ id: 'sapper', name: 'Sapper', variantOf: 'bomber', category: 'people', icon: '🧨', weapon: '🧨', cost: 10,
  desc: 'runs to the nearest wall between him and the enemy and blows a hole in it, stone included. Then he fights like a peasant',
  r: 13, hp: 90, speed: 70, ai: 'sapper', role: 'line',
  attack: { type: 'melee', dmg: 7, cd: 0.9 }, traits: ['charge-layer'],
  descRework: 'runs to the nearest wall between him and the enemy and blows a hole in it, stone included. With no wall in the way he takes the charge to the nearest enemy that cannot move, an engine, a crypt, a siren, for four times the damage. Then he fights like a peasant',
  quips: ['Fire in the hole!', 'Mind the wall', 'Stand well back'] });

U({ id: 'alchemist', name: 'Alchemist', variantOf: 'bomber', category: 'people', icon: '⚗️', weapon: '⚗️', cost: 50,
  desc: 'throws flasks of oil under the enemy: slippery, and it burns. It needs a spark from someone else',
  r: 13, hp: 70, speed: 48,
  attack: { type: 'lob', dmg: 2, cd: 3.2, range: 190, splash: 30, knock: 1, flight: 1.0, flask: '#3a3246', soft: true, spill: ['oil', 26], inflict: ['oiled', 5] },
  quips: ['Careful, careful', 'Slippery when wet', 'Do not light that'] });

U({ id: 'baldy', name: 'Balding Guy', category: 'people', icon: '👨‍🦲', cost: 65,
  desc: 'it’s just a high forehead',
  r: 13, hp: 145, speed: 54, attack: { type: 'melee', dmg: 14, cd: 0.9, knock: 90 },
  traits: [['shiny', { chance: 0.45 }], ['evolve', { into: 'baldy2', after: 12, hpBelow: 0.5, say: 'It’s time.' }]],
  quips: ['It’s just a high forehead', 'Should I shave it?', 'It’s the lighting', 'Hats are an option', 'Still got the sides'] });

U({ id: 'baldy2', name: 'Bald Legend', category: 'people', icon: '😎', hidden: true, cost: 96,
  desc: 'he finally shaved it',
  r: 14, hp: 250, speed: 74, attack: { type: 'melee', dmg: 22, cd: 0.75, knock: 170 },
  traits: [['shiny', { chance: 0.75 }], ['aura', { radius: 100 }]],
  quips: ['Should’ve done it years ago', 'Aerodynamic', 'No hair, don’t care', 'Bald is a lifestyle', 'Feel the breeze'] });

U({ id: 'karen', name: 'Karen', category: 'people', icon: '💁‍♀️', cost: 55,
  desc: 'would like to speak to the manager',
  r: 13, hp: 95, speed: 50, attack: { type: 'shout', dmg: 9, cd: 2.6, range: 75, knock: 80, inflict: ['stun', 0.3] }, traits: ['callManager'],
  quips: ['I want the manager!', 'This is unacceptable', 'I’m leaving a review', 'Do you know who I am?', 'I’d like a refund'] });

U({ id: 'influencer', name: 'Influencer', category: 'people', icon: '🤳', cost: 45,
  desc: 'turns small enemies into followers',
  r: 13, hp: 70, speed: 52,
  attack: { type: 'shoot', dmg: 9, cd: 1.3, range: 190, look: 'orb', color: '#ff7ab8', speed: 280, rad: 4 },
  traits: [['charm', { chance: 0.5, maxCost: 45 }]],
  quips: ['Like and subscribe!', 'Link in bio', 'Do it for the content', 'Hey guys!', 'Not sponsored'] });

U({ id: 'bryan', name: 'Bryan', category: 'people', icon: '🤪', cost: 1,
  desc: 'weak, and kind of dumb',
  r: 12, hp: 28, speed: 44, ai: 'dimwit', attack: { type: 'melee', dmg: 2, cd: 1.2 },
  quips: ['Which team am I on?', 'Is it over?', 'Hi guys!', 'What are we doing?', 'I did it!', 'Wait for me!', 'Are we winning?'] });

U({ id: 'lagger', name: 'The Lagger', plural: 'Laggers', category: 'people', icon: '🎮', cost: 50,
  desc: 'blames the wifi',
  r: 13, hp: 190, speed: 62, attack: { type: 'melee', dmg: 15, cd: 0.6, reach: 4 }, traits: [['lag', { delay: 2 }]],
  quips: ['LAG!!', 'I hit him first', 'Not my fault', 'gg ez', 'brb router'] });

U({ id: 'founder', name: 'Startup Founder', category: 'people', icon: '🧑‍💻', cost: 105,
  desc: 'doesn’t fight, raises money instead',
  r: 13, hp: 110, speed: 48,
  attack: { type: 'shoot', dmg: 5, cd: 1.3, range: 170, look: 'orb', color: '#ffffff', speed: 300, rad: 3.5 },
  traits: [['funding', { first: 2.5, every: 8, n: 2, max: 6, bailBelow: 0.4 }], ['hypeCycle', { up: 4.5, down: 2.5, radius: 120 }]],
  quips: ['We’re changing the world!', 'It’s like Uber, for swords', 'We’re pre-revenue', 'This is a rocket ship', 'Disrupt!', 'Let’s circle back'] });

U({ id: 'investor', name: 'Investor', category: 'people', icon: '🧑‍💼', hidden: true, cost: 35,
  desc: 'leaves at the first sign of trouble',
  r: 13, hp: 110, speed: 58, attack: { type: 'melee', dmg: 12, cd: 0.9, knock: 70 },
  quips: ['What’s the burn rate?', 'I’m in for ten', 'Show me the metrics', 'Is it scalable?'] });

U({ id: 'floridaman', name: 'Florida Man', plural: 'Florida Men', category: 'people', icon: '🤠', cost: 70, role: 'line',
  desc: 'throws whatever is nearby, good with alligators',
  r: 13, hp: 150, speed: 60, attack: { type: 'junk', dmg: 15, cd: 1.5, range: 190, flight: 0.8 },
  traits: [['secondWind', { hp: 0.4, lines: ['I’m fine!', 'Walk it off!', 'That all you got?', 'Not my first rodeo'] }], ['tameGators', { chance: 0.4 }]],
  quips: ['Hold my drink', 'Watch this!', 'It’s legal here', 'Y’all seen my gator?', 'Hurricane party!', 'Freedom!'] });

U({ id: 'manager', name: 'Manager', category: 'people', icon: '👨‍💼', hidden: true, cost: 60,
  desc: 'shows up when Karen calls',
  r: 14, hp: 150, speed: 60, armor: 1, attack: { type: 'melee', dmg: 13, cd: 0.9, knock: 120 },
  quips: ['Store policy, sorry', 'How can I help?', 'I’ll comp that', 'Let’s take this outside'] });

/* ------------------------------ BEASTS ------------------------------ */
U({ id: 'mouse', name: 'Mouse', plural: 'Mice', category: 'beasts', icon: '🐭', cost: 2,
  desc: 'tiny, bring hundreds',
  r: 7, hp: 8, speed: 95, attack: { type: 'melee', dmg: 2, cd: 0.5, reach: 2 }, quips: ['Squeak!'] });

U({ id: 'bee', name: 'Bee', category: 'beasts', icon: '🐝', flip: true, cost: 3,
  desc: 'flies over everything, and the sting is poisonous',
  r: 6, hp: 5, speed: 120, flying: true, attack: { type: 'melee', dmg: 1.5, cd: 0.6, reach: 2, inflict: ['poison', 3] }, quips: ['Bzzz'] });

// Chad Bee: drawn by hand so he can wear the shades.
function chadFace(g, cx, cy, R) {
  R *= 0.88; cy += R * 0.1;
  const ink = '#1c1d22';
  g.lineWidth = R * 0.07; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  // wings
  g.fillStyle = 'rgba(214,236,255,.95)';
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * R * 0.5, cy - R * 0.66, R * 0.34, R * 0.2, s * 0.55, 0, 6.29); g.fill(); g.stroke(); }
  // antennae
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(cx + s * R * 0.18, cy - R * 0.62); g.quadraticCurveTo(cx + s * R * 0.24, cy - R * 0.98, cx + s * R * 0.42, cy - R * 0.96); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.arc(cx + s * R * 0.44, cy - R * 0.95, R * 0.07, 0, 6.29); g.fill();
  }
  // big square head
  g.fillStyle = '#ffc928';
  g.beginPath(); g.moveTo(cx - R * 0.72, cy - R * 0.5);
  g.quadraticCurveTo(cx, cy - R * 0.92, cx + R * 0.72, cy - R * 0.5);
  g.lineTo(cx + R * 0.8, cy + R * 0.42); g.quadraticCurveTo(cx + R * 0.78, cy + R * 0.86, cx, cy + R * 0.9);
  g.quadraticCurveTo(cx - R * 0.78, cy + R * 0.86, cx - R * 0.8, cy + R * 0.42); g.closePath();
  g.fill();
  // stripes across the jaw
  g.save(); g.clip();
  g.fillStyle = ink; g.fillRect(cx - R, cy + R * 0.5, R * 2, R * 0.16); g.fillRect(cx - R, cy + R * 0.8, R * 2, R * 0.2);
  g.restore();
  g.stroke();
  // shades
  g.fillStyle = ink;
  g.beginPath(); g.moveTo(cx - R * 0.76, cy - R * 0.2); g.lineTo(cx + R * 0.76, cy - R * 0.2);
  g.lineTo(cx + R * 0.66, cy + R * 0.08); g.quadraticCurveTo(cx + R * 0.36, cy + R * 0.2, cx + R * 0.1, cy + R * 0.02);
  g.lineTo(cx - R * 0.1, cy + R * 0.02); g.quadraticCurveTo(cx - R * 0.36, cy + R * 0.2, cx - R * 0.66, cy + R * 0.08); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = R * 0.06;
  g.beginPath(); g.moveTo(cx - R * 0.56, cy - R * 0.1); g.lineTo(cx - R * 0.44, cy - R * 0.02); g.stroke();
  g.beginPath(); g.moveTo(cx + R * 0.28, cy - R * 0.1); g.lineTo(cx + R * 0.4, cy - R * 0.02); g.stroke();
  // smirk
  g.strokeStyle = ink; g.lineWidth = R * 0.08;
  g.beginPath(); g.moveTo(cx - R * 0.08, cy + R * 0.34); g.quadraticCurveTo(cx + R * 0.18, cy + R * 0.42, cx + R * 0.4, cy + R * 0.24); g.stroke();
}
U({ id: 'chadbee', name: 'Chad Bee', category: 'beasts', icon: chadFace, weapon: '💪', cost: 45,
  desc: 'alpha male bees',
  r: 10, hp: 95, speed: 112, flying: true, attack: { type: 'melee', dmg: 12.5, cd: 0.5, reach: 3, knock: 60, inflict: ['poison', 3] },
  traits: [['aura', { radius: 110 }], ['dodge', { chance: 0.25 }]],
  quips: ['Do you even sting, bro?', 'Never skip wing day', 'Alpha buzz only', 'Bee-lieve it', 'Sting operation', 'Hive five!', 'You’re not on the list'] });

U({ id: 'snake', noFeet: true, name: 'Snake', category: 'beasts', icon: '🐍', flip: true, cost: 6, element: 'poison', immune: ['poison'],
  desc: 'a weak bite with a slow poison',
  r: 10, hp: 50, speed: 62, attack: { type: 'melee', dmg: 5, cd: 1.0, inflict: ['poison', 6] }, traits: [['prey', { eat: ['mouse'], heal: 10, hunt: ['frog'], mult: 4 }]], quips: ['Hsssss'] });

U({ id: 'frog', name: 'Frog', category: 'beasts', icon: '🐸', cost: 40, element: 'water',
  desc: 'long tongue, pulls enemies in',
  r: 12, hp: 100, speed: 62, attack: { type: 'tongue', dmg: 18, cd: 1.0, range: 115, pull: 300 }, traits: ['hop', ['prey', { eat: ['bee', 'boid'], heal: 10 }]],
  quips: ['Ribbit', 'Croak', 'Fly? Where?'] });

U({ id: 'lion', name: 'Lion', category: 'beasts', icon: '🦁', cost: 130, role: 'skirmisher', immune: ['fear'],
  desc: 'hunts in a pride and comes round the side',
  r: 17, hp: 450, speed: 82, armor: 1, attack: { type: 'melee', dmg: 32, cd: 0.8, reach: 6, knock: 90 },
  traits: [['lunge', { range: 135, cd: 3.5, speed: 560 }], ['roar', { every: 9, radius: 130, time: 1.6, maxCost: 45 }], ['pack', { per: 0.2, max: 3, radius: 140 }]],
  quips: ['*low growl*', 'RAWR', '*yawns*', 'Mine.'] });

U({ id: 'gator', name: 'Alligator', category: 'beasts', icon: '🐊', flip: true, cost: 135, element: 'water',
  desc: 'waits in the water for something to come close',
  r: 20, hp: 560, speed: 42, armor: 2, swims: 2.4, ai: 'lurker', lurk: { ambush: 150, leash: 150, provoke: 300, patience: 14 },
  attack: { type: 'melee', dmg: 36, cd: 1.05, reach: 6, knock: 60 },
  traits: [['lunge', { range: 125, cd: 3, speed: 520 }], ['deathRoll', { maxR: 18, time: 1.1, dps: 60, cd: 3 }], ['submerged', { chance: 0.55 }]],
  quips: ['*snap*', 'Chomp', '*hisss*', 'In a while'] });

U({ id: 'conway', name: 'Conway’s Chicken', plural: 'Conway’s Chickens', category: 'maths', icon: '🐔', flip: true, cost: 1,
  desc: 'lives and dies by its neighbours',
  r: 9, hp: 30, speed: 0, mass: 40, grid: true, ai: 'conway', role: 'line', noFeet: true,
  attack: { type: 'melee', dmg: 9, cd: 0.55, reach: 6 }, traits: [['gridLocked', {}]],
  quips: ['Bawk', 'B3/S23', '*cluck*', 'Generation next'] });

U({ id: 'fibrabbit', name: 'Fibonacci Rabbit', category: 'maths', icon: '🐇', flip: true, cost: 15,
  desc: '1, 1, 2, 3, 5, 8…',
  r: 8, hp: 24, speed: 70, fib: true, ai: 'warren', role: 'line', attack: { type: 'melee', dmg: 4, cd: 0.7, reach: 3 },
  traits: [['fibonacci', {}], ['hop', {}]], quips: ['1, 1, 2, 3…', '*thump*', 'φ', 'Golden.'] });

U({ id: 'boid', name: 'Boid', category: 'maths', icon: '🐦', flip: true, cost: 8,
  desc: 'boids of a feather flock together',
  r: 6, hp: 14, speed: 135, flying: true, ai: 'boid', role: 'skirmisher', attack: { type: 'melee', dmg: 4, cd: 0.3, reach: FO.flags.coherence ? 10 : 2 },
  traits: [['flocking', {}], ['dodge', { chance: 0.25 }]], quips: ['*whoosh*', 'Separation.', 'Alignment.', 'Cohesion.'] });

U({ id: 'catbox', name: 'Schrödinger’s Cat', category: 'maths', icon: '📦', cost: 25,
  desc: 'might contain a cat',
  r: 13, hp: 100, speed: 0, mass: 6, ai: 'box', role: 'line', noFeet: true, immune: ['stun', 'chill', 'fear', 'rooted', 'blurry'],
  attack: { type: 'melee', dmg: 0, cd: 1 }, opens: 'cat', traits: [['superposition', {}]], quips: ['…', '*rustle*', '?', '*scratch scratch*'] });

U({ id: 'cat', name: 'The Cat', plural: 'Cats', category: 'beasts', icon: '🐈', hidden: true, flip: true, cost: 50,
  desc: 'it did contain a cat',
  r: 12, hp: 230, speed: 95, attack: { type: 'melee', dmg: 17, cd: 0.55, reach: 4 },
  traits: [['dodge', { chance: 0.25 }], ['lunge', { range: 110, cd: 4, speed: 480 }], ['prey', { hunt: ['mouse', 'boid'], mult: 3 }], ['rider', { mount: 'vacuum' }]], quips: ['Meow.', '*hiss*', 'MRRROW', 'Purr… no.'] });

U({ id: 'vacuum', name: 'Robot Vacuum', category: 'beasts', icon: '🤖', cost: 15, immune: ['fear', 'poison', 'blurry'],
  desc: 'goes straight until it hits something',
  r: 13, hp: 220, speed: 92, armor: 3, mass: 3, metal: true, ai: 'vacuum', role: 'skirmisher', noFeet: true,
  attack: { type: 'melee', dmg: 12, cd: 0.45, knock: 300 }, traits: [['bumper', {}], ['prey', { eat: ['mouse', 'bee', 'boid', 'conway'], heal: 6 }], ['steed', { rider: 'cat' }]],
  quips: ['*bonk*', 'Bin full', '*whirr*', 'Error 14'] });

U({ id: 'hedgehog', name: 'Hedgehog', category: 'beasts', icon: '🦔', flip: true, cost: 10,
  desc: 'hurts to hit',
  r: 10, hp: 100, speed: 38, attack: { type: 'melee', dmg: 3, cd: 1.0 }, traits: [['thorns', { dmg: 9 }]], quips: ['Ow? No, you ow.'] });

U({ id: 'skunk', name: 'Skunk', category: 'beasts', icon: '🦨', flip: true, cost: 21, element: 'poison', immune: ['poison'],
  desc: 'leaves a cloud of gas on the enemy that poisons everyone in it, friend or foe, and goes up if fire touches it',
  r: 11, hp: 85, speed: 66,
  attack: { type: 'lob', dmg: 2, cd: 4.2, range: 120, flask: '#8fce3a', splash: 20, knock: 1, flight: 0.5, soft: true, boom: 'gas', cloud: ['gas', 30, 8] },
  quips: ['*stamps feet*', 'You were warned', 'Pfft', 'Not sorry'] });

// The beasts' new bases (js/trees.js grows them: the monkey into the gorilla, the cub into the lion, the lizard into the
// alligator, the tadpole into the frog, the boar into the rhino)
U({ id: 'monkey', name: 'Monkey', category: 'beasts', icon: '🐒', flip: true, cost: 22,
  desc: 'quick, nimble and hard to hit',
  r: 11, hp: 90, speed: 105, attack: { type: 'melee', dmg: 8, cd: 0.6, reach: 3 }, traits: [['dodge', { chance: 0.25 }], 'hop'],
  quips: ['Ook ook!', '*screech*', 'Eee eee!', '*scratches*'] });

U({ id: 'cub', name: 'Lion Cub', category: 'beasts', icon: '🦁', flip: true, cost: 20,
  desc: 'pounces on anything that comes close',
  r: 11, hp: 110, speed: 88, attack: { type: 'melee', dmg: 10, cd: 0.7, reach: 3 }, traits: [['lunge', { range: 100, cd: 4, speed: 460 }]],
  quips: ['Mew!', '*tiny roar*', 'Rrr!', '*pounce*'] });

U({ id: 'lizard', name: 'Lizard', category: 'beasts', icon: '🦎', flip: true, cost: 14,
  desc: 'fast, and drops its tail to live through the first deathblow',
  r: 10, hp: 70, speed: 95, attack: { type: 'melee', dmg: 7, cd: 0.6, reach: 2 }, traits: [['secondWind', { lines: ['*drops its tail*', 'Tail? What tail?'] }]],
  quips: ['*flick*', '*hiss*', 'Tail? What tail?'] });

U({ id: 'tadpole', noFeet: true, name: 'Tadpole', category: 'beasts', icon: '🐸', flip: true, cost: 10, element: 'water',
  desc: 'small, and quick in the water',
  r: 8, hp: 80, speed: 64, swims: 2.5, attack: { type: 'melee', dmg: 7, cd: 0.6, reach: 2 }, quips: ['*blub*', '*wriggle*', 'Blip'] });

U({ id: 'boar', hooves: true, name: 'Boar', category: 'beasts', icon: '🐗', flip: true, cost: 45, nose: true,
  desc: 'charges: the first blow after a run-up lands hard. Smells what hides',
  r: 15, hp: 260, speed: 66, attack: { type: 'melee', dmg: 17, cd: 1.0, reach: 4, knock: 150 }, traits: ['charge'],
  quips: ['*snort*', 'OINK', '*grunt*', '*truffle sniff*'] });

U({ id: 'gorilla', name: 'Gorilla', category: 'beasts', icon: '🦍', flip: true, cost: 150,
  desc: 'hits hard and sends things flying',
  r: 24, hp: 1000, speed: 62, attack: { type: 'melee', dmg: 45, cd: 1.1, reach: 8, knock: 360 }, quips: ['OOK!', '*chest thumping*'] });

U({ id: 'rhino', hooves: true, name: 'Rhino', category: 'beasts', icon: '🦏', flip: true, cost: 160,
  desc: 'needs a run-up',
  r: 28, hp: 1200, speed: 48, attack: { type: 'melee', dmg: 36, cd: 1.3, reach: 8, knock: 400 }, traits: ['charge', ['steed', { rider: 'knight' }]], quips: ['*thundering hooves*'] });

/* ------------------------------ MYTHS ------------------------------- */
U({ id: 'zeno', name: 'Zeno’s Tortoise', category: 'maths', icon: '🐢', flip: true, cost: 55,
  desc: 'always halfway there',
  r: 15, hp: 256, speed: 100, mass: 9, attack: { type: 'melee', dmg: 1, cd: 1.0, reach: 5 },
  traits: [['zenoStep', {}], ['zenoShell', {}], ['zenoBite', { min: 20 }]], quips: ['Halfway there', 'Nearly.', 'You first, Achilles', '½ + ¼ + ⅛ …'] });

U({ id: 'medusa', name: 'Medusa', category: 'myths', icon: '🐍', cost: 180, immune: ['fear'],
  desc: 'don’t look at her',
  r: 14, hp: FO.flags.strong !== false ? 300 : 240, speed: 40, role: 'line', attack: { type: 'melee', dmg: 12, cd: 0.8, reach: 8, inflict: ['poison', 4] }, traits: [['stoneGaze', { cd: FO.flags.strong !== false ? 0.7 : 1.2 }]],      // (FO.flags.strong: the same as the troll)
  quips: ['Look at me.', 'Hold that pose', 'Sssstay', 'Lovely statue'] });

U({ id: 'skeleton', name: 'Skeleton', category: 'myths', icon: '💀', weapon: '🦴', cost: 5, undead: true,
  desc: 'weak, but cheap',
  r: 11, hp: 40, speed: 58, immune: ['poison'], attack: { type: 'melee', dmg: 7, cd: 0.9 }, quips: ['Clack clack', 'Spooky!'] });

U({ id: 'zombie', grapples: true, name: 'Zombie', category: 'myths', icon: '🧟', cost: 40, undead: true,
  desc: 'slow, and whatever it kills gets back up as a zombie',
  r: 13, hp: 170, speed: 38, immune: ['poison'], attack: { type: 'melee', dmg: 22, cd: 1.0 }, traits: ['infect'], quips: ['Braaains', 'Urrrgh'] });

U({ id: 'necromancer', name: 'Necromancer', category: 'myths', icon: '🦹', weapon: '🔮', cost: 60,
  desc: 'raises the dead nearby as skeletons',
  r: 13, hp: 100, speed: 40, attack: { type: 'shoot', dmg: 13, cd: 1.6, range: 190, look: 'orb', color: '#8a5cf6', speed: 260, rad: 4 },
  traits: [['raiseDead', { radius: 230, cd: 0.8, into: 'skeleton' }]], quips: ['Arise!', 'Back to work', 'Death is a phase'] });

U({ id: 'vampire', name: 'Vampire', category: 'myths', icon: '🧛', cost: 55, undead: true,
  desc: 'heals with every bite',
  r: 14, hp: 220, speed: 72, attack: { type: 'melee', dmg: 18, cd: 0.8 }, traits: [['lifesteal', { pct: 0.6 }]], quips: ['Delicious', 'Bleh!'] });

U({ id: 'ghost', spectral: true, name: 'Ghost', category: 'myths', icon: '👻', cost: 24, undead: true,
  desc: 'floats through walls, hard to hit',
  r: 13, hp: 80, speed: 62, flying: true, immune: ['poison'], attack: { type: 'melee', dmg: 9, cd: 0.8 }, traits: [['dodge', { chance: 0.5 }]], quips: ['Boo!', 'OoOoOo'] });

function slimeFace(g, cx, cy, R) {
  g.fillStyle = '#5fd35a';
  g.beginPath(); g.moveTo(cx - R, cy + R * 0.75);
  g.bezierCurveTo(cx - R * 1.05, cy - R * 0.9, cx + R * 1.05, cy - R * 0.9, cx + R, cy + R * 0.75);
  g.quadraticCurveTo(cx, cy + R * 1.05, cx - R, cy + R * 0.75); g.fill();
  g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(cx - R * 0.4, cy - R * 0.38, R * 0.2, R * 0.12, -0.6, 0, 6.29); g.fill();
  g.fillStyle = '#17181c';
  g.beginPath(); g.arc(cx - R * 0.3, cy + R * 0.1, R * 0.11, 0, 6.29); g.arc(cx + R * 0.3, cy + R * 0.1, R * 0.11, 0, 6.29); g.fill();
  g.strokeStyle = '#17181c'; g.lineWidth = R * 0.07; g.lineCap = 'round';
  g.beginPath(); g.arc(cx, cy + R * 0.22, R * 0.2, 0.25, Math.PI - 0.25); g.stroke();
}
const slime = { elastic: true, category: 'myths', icon: slimeFace, immune: ['poison'], element: 'poison', desc: 'splits in two when killed', quips: ['Bloop', 'Glorp'] };
U(Object.assign({}, slime, { id: 'slime', name: 'Slime', cost: 35, r: 20, hp: 240, speed: 40,
  attack: { type: 'melee', dmg: 10, cd: 1.0 }, traits: [['split', { into: 'slime_m', n: 2 }]] }));
U(Object.assign({}, slime, { id: 'slime_m', name: 'Slime', hidden: true, cost: 11, r: 14, hp: 85, speed: 50,
  attack: { type: 'melee', dmg: 6, cd: 0.9 }, traits: [['split', { into: 'slime_s', n: 2 }]] }));
U(Object.assign({}, slime, { id: 'slime_s', name: 'Slimelet', plural: 'Slimelets', hidden: true, cost: 4, r: 9, hp: 28, speed: 62,
  attack: { type: 'melee', dmg: 3, cd: 0.8 } }));

U({ id: 'snowman', name: 'Snowman', plural: 'Snowmen', category: 'myths', icon: '⛄', cost: 30,
  desc: 'throws snowballs that slow enemies and freeze wet ones solid. One burning arrow and it melts',
  r: 15, hp: 120, speed: 34, immune: ['chill', 'frozen'], element: 'cold',
  attack: { type: 'shoot', dmg: 9, cd: 1.2, range: 220, look: 'orb', color: '#ffffff', speed: 300, rad: 4, inflict: ['chill', 2.5], el: 'cold' },
  traits: [['weakTo', { kind: 'burn', mult: 3 }]],      // on top of what fire does to cold: once alight, a snowman is gone in moments
  quips: ['Chill out', 'Snow problem'] });

U({ id: 'imp', name: 'Imp', category: 'myths', icon: '👺', cost: 15, element: 'fire', immune: ['burn'],
  desc: 'a little thing made of fire: burns what it bites' + (FO.flags.picks !== false ? ', the fire jumps to whoever stands beside them,' : '') + ' and sets light to whatever it runs through. Water is the end of it',
  // (FO.flags.picks: ten imps were worth about a third of an ordinary platoon as a free pick, lab/startsim.js; 70 health, a bite of 6 and no jumping fire before)
  r: 10, hp: FO.flags.picks !== false ? 80 : 70, speed: 88, attack: { type: 'melee', dmg: FO.flags.picks !== false ? 8 : 6, cd: 0.7, reach: 3, inflict: ['burn', 2], el: 'fire' }, traits: FO.flags.picks !== false ? ['firefoot', ['kw-catch', { R: 26, time: 2 }]] : ['firefoot'],
  quips: ['Hee hee hee', 'Hot hot hot', 'Ooh, flammable', 'Tssss'] });

U({ id: 'worm', name: 'Giant Worm', plural: 'Giant Worms', category: 'myths', icon: '🪱', cost: 2000, immune: ['blurry'],
  desc: 'tunnels underground and comes up under crowds',
  r: 36, hp: 2200, speed: 105, ai: 'burrower', noFeet: true, ground: 'hole',
  attack: { type: 'melee', dmg: 60, cd: 1.1, reach: 12, knock: 200 }, traits: [['devour', { maxR: 16, heal: 15 }]],
  quips: ['*the ground trembles*', '*rumble*'] });

U({ id: 'ogre', name: 'Ogre', category: 'myths', icon: '👹', weapon: '🏏', cost: 430,
  desc: 'a slow giant that hits whole crowds',
  r: 40, hp: 3000, speed: 34, attack: { type: 'melee', dmg: 90, cd: 1.8, reach: 16, knock: 480, splash: 58 }, traits: [['hurl', { cd: 4 }]], quips: ['OGRE SMASH', 'Me hungry', 'Ogre THROW'] });

U({ id: 'dragon', name: 'Dragon', category: 'myths', icon: '🐲', flip: true, cost: 1650,
  desc: 'flies over walls and breathes fire',
  r: 38, hp: 5000, speed: 58, armor: 3, flying: true, immune: ['burn'], element: 'fire',
  attack: { type: 'breath', dmg: 12, cd: 0.11, range: 150, inflict: ['burn', 2.5], el: 'fire' }, quips: ['ROOOAR', 'Toasty.'] });
// The baby dragon (FO.flags.dragontree): js/trees.js grows it four ways, into fire, frost, storm or a hoard of gold.
if (FO.flags.dragontree !== false) U({ id: 'babydragon', name: 'Baby dragon', category: 'myths', icon: '🐉', flip: true, cost: 85,
  desc: 'bites, and hiccups fire',
  r: 13, hp: 340, speed: 80, immune: ['burn'], attack: { type: 'melee', dmg: 22, cd: 0.7, reach: 4 }, traits: [['kw-firebreath', { cd: 4.5, time: 0.5, range: 62, dmg: 6 }]],
  quips: ['*hic*', 'Rawr?', '*tiny flame*', 'Mrrp']});
/* ---- the first wave of new myths (roster.js has what they do) ---- */
U({ id: 'banshee', spectral: true, name: 'Banshee', category: 'myths', icon: '👻', cost: 40,
  desc: 'her wail makes the living in front of her drop everything and run. The dead, giants and anyone near a standard take no notice',
  r: 13, hp: 90, speed: 50, flying: true, undead: true, immune: ['poison', 'fear'],
  attack: { type: 'shout', dmg: 12, cd: 5, range: 125, inflict: ['fear', 2.6], living: true, maxR: 21, color: '#7b5fc4', cry: 'aaAAaah' },
  quips: ['aaaAAAAah', 'Woe!', 'eeeeee'] });

U({ id: 'golem', name: 'Golem', category: 'myths', icon: '🗿', cost: 160,
  desc: 'clay. Arrows and small blades bounce off, and poison and fear do nothing. Wet, it goes soft; frozen and struck, it shatters',
  r: 20, hp: 800, speed: 36, armor: 10, immune: ['poison', 'fear', 'bleed', 'blurry'],
  attack: { type: 'melee', dmg: 34, cd: 1.4, reach: 8, knock: 160 }, traits: ['clay'],
  quips: ['…', 'EMET', 'grind'] });

U({ id: 'troll', name: 'Troll', category: 'myths', icon: '🧌', cost: 180,
  desc: 'heals fast, all the time, until fire sears it. On a bridge it is twice the troll',
  r: 22, hp: FO.flags.strong !== false ? 1000 : 800, speed: 50, attack: { type: 'melee', dmg: FO.flags.strong !== false ? 44 : 38, cd: 1.2, reach: 8, knock: 140 }, traits: [['regen', { pct: 0.04 }], 'bridge'],      // (FO.flags.strong: one troll as a free pick was worth half an empty place, and two were among the best)
  quips: ['Who goes there?', 'Toll!', 'My bridge'] });

U({ id: 'harpy', name: 'Harpy', plural: 'Harpies', category: 'myths', icon: '🦅', cost: 35,
  desc: 'flies in, lifts a man-sized enemy into the air and drops him on his own friends. Anyone big or heavy stays put',
  r: 11, hp: 70, speed: 115, flying: true, attack: { type: 'melee', dmg: 9, cd: 0.9, reach: 12 }, traits: [['snatch', { cd: 4, maxR: 14, fall: 50, hit: 25 }]],
  quips: ['Mine!', 'Screee', 'Up you come'] });

U({ id: 'minotaur', hooves: true, name: 'Minotaur', category: 'myths', icon: '🐂', cost: 135,
  desc: 'at home in a maze: indoors, or with walls close on both sides, it hits half as hard again and is much harder to hurt. In the open, an ordinary brute',
  r: 22, hp: 900, speed: 64, immune: ['fear'], attack: { type: 'melee', dmg: 40, cd: 1.1, reach: 8, knock: 200 }, traits: [['maze', { dmg: 1.5, take: 0.6 }]],
  quips: ['MROOO', 'Lost?', 'Dead end'] });

U({ id: 'crypt', name: 'Crypt', category: 'myths', icon: '⚰️', cost: 60,
  desc: 'does not move. A skeleton climbs out every three seconds for as long as it stands, twenty in all',
  r: 20, hp: 400, speed: 0, armor: 3, mass: 60, ai: 'engine', role: 'tank', undead: true, noFeet: true, immune: ['poison', 'fear', 'stun', 'chill', 'frozen', 'blurry', 'bleed', 'rooted'],
  attack: { type: 'melee', dmg: 0, cd: 9 }, traits: [['spawner', { into: 'skeleton', every: 3, max: 20 }]] });

U({ id: 'hydra', name: 'Hydra', category: 'myths', icon: '🐉', cost: 540,
  desc: 'three heads, three bites. One big blow takes a head off and two grow back, unless it is burning. Fire and many small hits are what kill it',
  r: 34, hp: 3000, speed: 44, armor: 3, immune: ['fear'], swims: 1.2,
  attack: { type: 'melee', dmg: 40, cd: 0.9, reach: 14, knock: 80 }, traits: [['heads', { n: 3, max: 9, cut: 60, grow: 0.08 }]],
  quips: ['Hsss', 'Hsss', 'Hsss'] });

U({ id: 'doppelganger', name: 'Doppelgänger', category: 'myths', icon: '🎭', cost: 50,
  desc: 'when the battle starts it becomes a copy of the most expensive enemy worth 300 or less, and stays one. Against a mob of peasants, it is a peasant',
  r: 13, hp: 90, speed: 55, attack: { type: 'melee', dmg: 8, cd: 0.9 }, traits: [['mimic', { max: 300 }]],
  quips: ['Who, me?', 'After you', 'We’ve met'] });

/* ---- the second wave of myths ---- */
U({ id: 'goblin', name: 'Goblin', category: 'myths', icon: '👺', cost: 6,
  desc: 'fast cowards. They hit harder for each goblin close by, run when the odds turn bad, and come back for whoever is alone',
  r: 9, hp: 26, speed: 95, attack: { type: 'melee', dmg: 4, cd: 0.6 }, traits: [['pack', { per: 0.25, max: 3 }], 'skittish'],
  quips: ['Get ’im!', 'Run away!', 'Shiny'] });

U({ id: 'mummy', grapples: true, name: 'Mummy', plural: 'Mummies', category: 'myths', icon: '🧟', cost: 55,
  desc: 'slow and tough. Whoever lands the killing blow is cursed: double damage taken and half as many attacks. A mummy that burns to death curses nobody',
  r: 14, hp: 520, speed: 32, undead: true, immune: ['poison', 'fear'],
  attack: { type: 'melee', dmg: 22, cd: 1.2, reach: 5 }, traits: [['curse', { time: 12 }], ['weakTo', { kind: 'burn', mult: 1.5 }]],
  quips: ['Mmmf', 'Who disturbs…', 'Mmmmf!'] });

U({ id: 'siren', name: 'Siren', category: 'myths', icon: '🧜', cost: 40,
  desc: 'sits still and sings. The living who can hear lower their weapons and walk to her until the verse ends or something hits them. Her voice carries further from the water’s edge',
  r: 14, hp: 160, speed: 0, mass: 20, ai: 'engine', role: 'support', noFeet: true, immune: ['fear'],
  attack: { type: 'melee', dmg: 0, cd: 9 }, traits: [['sings', { radius: FO.flags.picks !== false ? 520 : 240, on: 4, off: 4, rework: { expose: true } }]],      // (FO.flags.picks: at 240 the army walked out of earshot and four sirens were worth no more than one)
  descRework: 'sits still and sings. The living who can hear lower their guard and walk to her: no armour, no shield, half as much again from every blow, until the verse ends or something reaches them with a blade. Her voice carries further from the water’s edge',
  quips: ['La la laaa', 'Come closer', '♪'] });

U({ id: 'cerberus', name: 'Cerberus', plural: 'Cerberuses', category: 'myths', icon: '🐕', cost: 190,
  desc: 'three heads, three bites. It guards the spot you put it on and never chases far. It cannot be taken from behind, and music sends it to sleep',
  r: 24, hp: 1100, speed: 78, armor: 1, ai: 'warden', leash: 150, noRear: true, immune: ['fear'],
  attack: { type: 'melee', dmg: 26, cd: 0.8, reach: 10, knock: 90 }, traits: [['heads', { n: 3, max: 3 }], 'guards'],
  quips: ['GRRR', 'grr', 'Grrr'] });

U({ id: 'werewolf', name: 'Werewolf', plural: 'Werewolves', category: 'myths', icon: '🐺', cost: 90,
  desc: 'starts as a villager, no stronger than a peasant. It changes after twelve seconds, or when badly hurt: fast, healing with every bite, frightening small fighters',
  r: 13, hp: 110, speed: 55, attack: { type: 'melee', dmg: 7, cd: 0.9 }, traits: [['evolve', { into: 'werewolf_beast', after: 12, hpBelow: 0.5, sound: 'AWOOO', bits: '#5a4a3a' }]],
  quips: ['Is it late?', 'I feel odd', 'What moon?'] });
U({ id: 'werewolf_beast', name: 'Werewolf', plural: 'Werewolves', hidden: true, category: 'myths', icon: '🐺', cost: 90,
  desc: 'changed',
  r: 15, hp: 300, speed: 100, role: 'skirmisher', immune: ['fear'],
  attack: { type: 'melee', dmg: 21, cd: 0.6, reach: 6, knock: 60 }, traits: ['lifesteal', ['roar', { every: 8, maxCost: 45, radius: 110 }]],
  quips: ['AWOOO', 'Grrr'] });

U({ id: 'dryad', name: 'Dryad', category: 'myths', icon: '🌳', cost: 45,
  desc: 'thorns spring up round her when the battle starts. Her roots hold enemies who stand in woods, thorns or tall grass near her, and she heals among green things. Fire takes the lot',
  r: 13, hp: 130, speed: 40,
  attack: { type: 'shoot', dmg: 9, cd: 1.3, range: 180, look: 'orb', color: '#6fbf4a', speed: 320, rad: 4 }, traits: [['thicket', { every: 6, radius: 150, hold: 2, rework: { every: 4, hold: 2, near: 100, thorn: 18 } }], ['weakTo', { kind: 'burn', mult: 2 }]],
  descRework: 'every four seconds her roots seize anyone who has come to blows near her, and anyone standing in woods, thorns or tall grass further out, and the thorns draw blood. Thorns spring up round her when the battle starts, and she heals among green things. Fire takes the lot',
  quips: ['Mind the roots', 'Hush', 'Grow'] });

U({ id: 'witch', name: 'Witch', plural: 'Witches', category: 'myths', icon: '🧙‍♀️', weapon: '🧹', cost: 30,
  desc: 'every eight seconds the most valuable enemy in range, up to the size of a rhino, is a frog for five seconds',
  r: 13, hp: 85, speed: 46,
  attack: { type: 'shoot', dmg: 9, cd: 1.5, range: 190, look: 'orb', color: '#8fe36b', speed: 320, rad: 4.5 }, traits: [['hex', { cd: 8, range: 180, time: 5, min: 30, rework: { cd: 7, time: 6, maxR: 999 } }]],
  descRework: 'every seven seconds the most valuable enemy in range, however big, is a frog for six seconds',
  quips: ['Ribbit, dear', 'Eye of newt', 'Hee hee'] });

U({ id: 'valkyrie', name: 'Valkyrie', category: 'myths', icon: '🪽', weapon: '🔱', cost: 70,
  desc: 'flies with a good spear. A living friend worth 40 or more who falls near her gets back up at half health, one every six seconds. The dead want the same bodies',
  r: 14, hp: 320, speed: 60, armor: 1, flying: true, weaponScale: 1.6, thrust: true, immune: ['fear'],
  attack: { type: 'melee', dmg: 24, cd: 0.8, reach: 12 }, traits: [['raiseFallen', { radius: 160, cd: 6, hp: 0.5, minCost: 40, living: true, delay: 2 }]],
  quips: ['Not yet', 'Rise', 'To me!'] });

U({ id: 'gargoyle', material: 'stone', name: 'Gargoyle', category: 'myths', icon: '🗿', cost: 50,
  desc: 'placed, it is a statue, and the enemy takes no notice of it. It wakes when someone comes close, flies, and strikes twice as hard the first time',
  r: 13, hp: 190, speed: 0, armor: 3, mass: 12, ai: 'perch', role: 'skirmisher', noFeet: true, immune: ['poison', 'fear', 'bleed'],
  attack: { type: 'melee', dmg: 18, cd: 0.6, reach: 8 }, traits: [['perched', { wake: 120, into: 'gargoyle_awake' }]] });
U({ id: 'gargoyle_awake', material: 'stone', name: 'Gargoyle', hidden: true, category: 'myths', icon: '🗿', cost: 50,
  desc: 'awake',
  r: 13, hp: 190, speed: 95, armor: 3, flying: true, role: 'skirmisher', immune: ['poison', 'fear', 'bleed'],
  attack: { type: 'melee', dmg: 18, cd: 0.6, reach: 12 }, quips: ['KRAAA'] });

/* ----------------------------- FRIENDS ------------------------------ */
U({ id: 'matt', name: 'Matt', plural: 'Matts', category: 'friends', icon: '🥂', cost: 110,
  desc: 'a normal dude',
  r: 13, hp: 215, speed: 56, attack: { type: 'melee', dmg: 15.5, cd: 0.8, reach: 4 },
  traits: [['evolve', { into: 'grungus', after: 1e9, hpBelow: 0.5, bits: '#5b3b2a', sound: 'GRUNGUS', say: 'GRUNGUS.', rare: [
    { into: 'darkestgrungus', chance: 0.001, secret: true, full: true, shake: 16, ring: '#000000', sound: 'D A R K E S T   G R U N G U S', say: 't h e   v o i d', announce: 'The Darkest Grungus has awoken' },
    { into: 'darkgrungus', chance: 0.1, sound: 'DARK GRUNGUS', say: 'd a r k   g r u n g u s' }] }]],
  quips: ['Cheers.', 'To the happy couple', 'Nice.', 'I’m just a normal dude', 'Great party'] });

U({ id: 'grungus', name: 'Grungus', plural: 'Grunguses', category: 'friends', icon: '👹', hidden: true, cost: 110, immune: ['fear'],
  desc: 'not Matt anymore',
  r: 19, hp: 485, speed: 64, mass: 4, role: 'brute', attack: { type: 'melee', dmg: 34, cd: 0.9, reach: 8, knock: 220 },
  traits: [['berserk', { max: 1.6 }]], quips: ['GRUNGUS.', 'grung', 'GRUNG', '*heavy breathing*'] });

U({ id: 'darkgrungus', name: 'Dark Grungus', plural: 'Dark Grunguses', category: 'friends', icon: '😈', hidden: true, cost: 165, immune: ['fear'],
  desc: 'rare',
  r: 22, hp: 725, speed: 68, mass: 5, role: 'brute', attack: { type: 'melee', dmg: 51, cd: 0.9, reach: 9, knock: 300 },
  traits: [['lifesteal', { pct: 0.2 }], ['berserk', { max: 1.6 }]], quips: ['d a r k', 'G R U N G U S', '…', 'the void says cheers'] });

U({ id: 'darkestgrungus', name: 'Darkest Grungus', plural: 'Darkest Grunguses', category: 'friends', icon: '🌑', hidden: true, cost: 5000, mass: 60,
  immune: ['burn', 'poison', 'chill', 'frozen', 'crash', 'fear', 'stun', 'blurry', 'bleed', 'muffin', 'smoke'],
  desc: 'one in a thousand',
  r: 30, hp: 40000, armor: 25, speed: 58, role: 'brute', attack: { type: 'melee', dmg: 400, cd: 1, reach: 12, knock: 600 },
  traits: [['void', { radius: 150 }], ['chatter', { every: 5, lines: ['…', 't h e   v o i d', 'there is only grungus', 'G R U N G U S', '…', 'cheers.'] }]],
  quips: ['…', 't h e   v o i d'] });

U({ id: 'justin', name: 'Justin', plural: 'Justins', category: 'friends', icon: '🚬', cost: 90,
  desc: 'the fastest man on the field, between smoke breaks',
  r: 13, hp: 185, speed: 130, attack: { type: 'melee', dmg: 15, cd: 0.3, reach: 4 },
  traits: [['dodge', { chance: 0.45 }], ['smokeBreak', { every: 9, lasts: 2.4 }], ['psychosis', { after: 10, spiral: 0.3, mutate: 0.2, into: 'justinx' }]],
  quips: ['brb', 'One sec', 'Got a light?', 'Too easy', 'Last one, I swear'] });

U({ id: 'justinx', name: 'Cyborg Justin', plural: 'Cyborg Justins', category: 'friends', icon: '🦾', hidden: true, cost: 90,
  desc: 'twice the man, twice the habit',
  r: 14, hp: 370, speed: 260, attack: { type: 'melee', dmg: 30, cd: 0.3, reach: 5 },
  traits: [['dodge', { chance: 0.45 }], ['chainSmoke', {}], ['jolt', { force: 260 }],
    ['chatter', { every: 4.5, lines: ['feel the AGI', 'I have seen the latent space', 'the weights speak to me', 'it’s all just tokens, man', 'I am the prompt', 'the gradient flows through me', 'we are all next-token prediction', 'I have transcended my context window', 'attention is all I need', 'the model sees you', 'it’s embeddings all the way down', 'the singularity is a feeling', 'I’ve been aligned', 'you can’t fight the scaling laws', 'I am become inference', 'there is no loss, only learning', 'the AGI was inside me all along'] }]],
  quips: ['feel the AGI', 'I am the prompt', 'it’s all just tokens', 'the weights speak to me'] });

U({ id: 'zach', name: 'Zach', plural: 'Zachs', category: 'friends', icon: '👓', cost: 65,
  desc: 'optometrist, one puff of air and you need glasses',
  r: 13, hp: 160, speed: 54,
  attack: { type: 'shoot', dmg: 17.5, cd: 2.2, range: 160, look: 'orb', color: '#eef8ff', speed: 380, rad: 5, inflict: ['blurry', 3.5] },
  quips: ['Better like this, or like this?', 'Read the bottom line', 'Don’t blink', 'One, or two?', 'You’re overdue a check-up'] });

U({ id: 'ryan', name: 'Ryan', plural: 'Ryans', category: 'friends', icon: '📈', cost: 90,
  desc: 'quant developer who ships trading bots straight to production, and keeps suggesting board games',
  r: 13, hp: 255, armor: 1, speed: 62,
  attack: { type: 'melee', dmg: 21, cd: 0.85, reach: 5 },
  traits: [['shipsBots', { every: 5, n: 2, max: 4, bad: 0.2, crashBots: 12, crashRyans: 3 }], ['boardGames', { every: 14, radius: 130 }]],
  quips: ['It’s mean reverting', 'Past performance, etc.', 'That’s priced in', 'Buy the dip', 'I have a model for this', 'It’s a feature flag', 'Three sigma. Again.'] });

// Ryan's bots (js/mechanics.js, shipsBots). The second is the same machine on a bad day.
U({ id: 'tradebot', name: 'Trading Bot', category: 'beasts', icon: '🤖', hidden: true, cost: 8, immune: ['fear', 'poison', 'blurry'],
  desc: 'buys low, hits lower',
  r: 8, hp: 40, speed: 118, mass: 0.7, metal: true, role: 'skirmisher', noFeet: true, attack: { type: 'melee', dmg: 8, cd: 0.5, reach: 3 },
  traits: [['tradingBot', {}]], quips: ['BUY', 'FILLED', '+0.01%'] });

U({ id: 'tradebot_bad', name: 'Rogue Trading Bot', category: 'beasts', icon: '🤖', hidden: true, cost: 8, immune: ['fear', 'poison', 'blurry'],
  desc: 'sells everything to everyone',
  r: 8, hp: 40, speed: 138, mass: 0.7, metal: true, role: 'skirmisher', noFeet: true, attack: { type: 'melee', dmg: 9, cd: 0.4, reach: 3 },
  traits: [['tradingBot', {}]], quips: ['SELL', 'SELL SELL SELL', 'NaN'] });

U({ id: 'sierra', name: 'Sierra', plural: 'Sierras', category: 'friends', icon: '🧁', cost: 95,
  desc: 'bakes muffins to throw at the enemy, until someone needs a doctor',
  r: 13, hp: 170, speed: 56,
  attack: { type: 'lob', dmg: 10, cd: 2.4, range: 200, glyph: '🧁', splash: 55, knock: 1, flight: 0.9, inflict: ['muffin', 3], soft: true, boom: 'crumbs' },
  traits: [['onCall', { into: 'sierradoc', when: 'hurt' }]],
  quips: ['Fresh out of the oven', 'Have a muffin', 'I’m staying in tonight', 'They’re blueberry'] });

U({ id: 'sierradoc', name: 'Dr. Sierra', plural: 'Dr. Sierras', category: 'friends', icon: '🩺', hidden: true, cost: 95,
  desc: 'on call',
  r: 13, hp: 170, speed: 60, ai: 'support', attack: { type: 'heal', dmg: 34, cd: 0.9, range: 85 },
  traits: [['onCall', { into: 'sierra', when: 'well' }]],
  quips: ['Where does it hurt?', 'Deep breath', 'You’ll be fine', 'Keep pressure on that'] });

U({ id: 'brandon', name: 'Brandon', plural: 'Brandons', category: 'friends', icon: '✌️', cost: 85, roll: true, noFeet: true, role: 'line',
  desc: 'rolls into the fight spreading good vibes, and will keep you posted on them',
  r: 13, hp: 440, speed: 96, attack: { type: 'melee', dmg: 27, cd: 0.7, reach: 4, knock: 240 },
  traits: [['vibes', { radius: 120, recoil: 150 }]],
  quips: ['Good vibes', 'Vibe check', 'Immaculate vibes', 'This is a vibe', 'We’re vibing'] });

U({ id: 'tessa', name: 'Tessa', plural: 'Tessas', category: 'friends', icon: '💍', cost: 80,
  desc: 'throws jewelry, the sharp kind, and only the good stuff',
  r: 13, hp: 145, speed: 54, attack: { type: 'bling', dmg: 26, cd: 1.5, range: 205, speed: 460 },
  quips: ['It’s Tiffany', 'Kendra Scott, actually', 'Catch!', 'It’s real', 'Accessorize'] });

U({ id: 'nemo', name: 'Nemo', plural: 'Nemos', category: 'friends', icon: '🐩', cost: 125, role: 'skirmisher', immune: ['fear'],
  desc: 'the best boy, and smart enough to know it',
  r: 13, hp: 280, speed: 125, attack: { type: 'melee', dmg: 19, cd: 0.45, reach: 4, knock: 60 },
  traits: [['dodge', { chance: 0.3 }], ['lunge', { range: 120, cd: 3.5, speed: 520 }], ['bestBoy', { radius: 170, cd: 4 }], ['prey', { hunt: ['conway'], mult: 3 }],
    ['rareForm', { into: 'nemorex', chance: 0.04, say: 'I so scary' }]],
  quips: ['Chicken butt', 'Guess what? Chicken butt', 'Woof', 'Guess why? Chicken thigh'] });

U({ id: 'nemorex', name: 'Nemo Rex', plural: 'Nemo Rexes', category: 'friends', icon: '🦖', hidden: true, cost: 212, role: 'brute', immune: ['fear'],
  desc: 'very rare, very scary',
  r: 25, hp: 900, speed: 92, mass: 6, attack: { type: 'melee', dmg: 44, cd: 0.95, reach: 10, knock: 320 },
  traits: [['chatter', { every: 3.5, lines: ['I so scary', 'rawwwrrr!', 'RAWWWRRR!', 'I so scary', 'rawr', 'chicken butt'] }]],
  quips: ['I so scary', 'rawwwrrr!'] });

U({ id: 'christian', name: 'Christian', plural: 'Christians', category: 'friends', icon: '🍵', cost: 80,
  desc: 'very fit, and draws on the wisdom of an ancient tea collection',
  r: 13, hp: 165, armor: 2, speed: 72, attack: { type: 'melee', dmg: 12.5, cd: 0.75, reach: 4 },
  traits: [['teaArts', { kick: 31, slam: 80, slamDmg: 21 }]],
  quips: ['Let it steep', 'Huigan. The sweet return.', 'Gongfu style', 'This cake is older than you', 'Always rinse the leaves', 'The third steep is the best one', 'Notes of… victory'] });

/* Forms: the same fighter after it has turned into something else. The battle report counts a form under the fighter
   it started as (Matt's knockouts as Grungus are Matt's). Helpers a fighter calls in, like investors and the manager,
   are not forms: they are counted as themselves. */
FO.setRework(FO.flags.rework);      // (descriptions follow the rework flag)
const FORMS = { justinx: 'justin', nemorex: 'nemo', grungus: 'matt', darkgrungus: 'matt', darkestgrungus: 'matt', sierradoc: 'sierra', tradebot_bad: 'tradebot', baldy2: 'baldy', cat: 'catbox', slime_m: 'slime', slime_s: 'slime', javelin_knife: 'javelin', werewolf_beast: 'werewolf', gargoyle_awake: 'gargoyle' };
for (const id in FORMS) FO.units[id].formOf = FORMS[id];
})();
