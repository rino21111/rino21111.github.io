/* Bannerfolk · evolution drawings: the Skunk tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const BLK = '#26262e', BLK2 = '#2e2e38', WHITE = '#f4f1e6', PINK = '#f08fa6';
  const GAS = '#8fce3a', GAS2 = '#c9eb8a', GASD = '#6f9f2e', MAW = '#5a1a22';
  const CHAR = '#4e505a', GRIZ = '#6e707c', SILVER = '#d6d8de', CLAW = '#ece5cf';
  const HONEY = '#f2b632', HONEYD = '#c98a1a', SHAFT = '#8a5a36', FLETCH = '#d9606a';
  // a smug eye: the skunk's own round eye with a lid drawn half over it (the lid is in the fur's colour)
  const smug = (x, y, r, fur) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${WHITE}" stroke-width="2.2" no-shade="1"/>${K.eye(x + r * 0.28, y + r * 0.22, r * 0.55)}` +
    `<path d="M${x - r} ${(y - r * 0.15).toFixed(1)} A${r} ${r} 0 0 1 ${x + r} ${(y - r * 0.15).toFixed(1)} Z" fill="${fur}" stroke-width="2.2" no-shade="1"/>${K.lid(x, y, r, r, fur)}`;
  // digging claws poking forward (they sit in front of the game's own front foot)
  const claws = (x, y) => `<path d="M${x} ${y} L${x + 9} ${y + 1.5} L${x + 1} ${y + 4.5} Z M${x + 1} ${y + 5} L${x + 10} ${y + 7.5} L${x + 1} ${y + 9} Z M${x} ${y + 9.5} L${x + 8} ${y + 13} L${x - 1} ${y + 13} Z" fill="${CLAW}" stroke-width="1.8"/>`;
  // a soft puff of stink: pale, lightly outlined, unshaded
  // a wavy wisp of stink drifting off: pale, with a thin dark-green edge (not ink, so it reads as vapour, not a worm)
  const waft = d => `<path d="${d}" fill="none" stroke="${GASD}" stroke-width="7.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${GAS2}" stroke-width="4" stroke-linecap="round"/>`;
  const puff = (x, y, r) => `<path d="${K.fluff(x, y, r, r * 0.8, 5)}" fill="${GAS2}" stroke="${GASD}" stroke-width="2.5" no-shade="1"/>`;
  return {
    // Stinker: the skunk has stopped curling its tail back and hoisted it straight up: one broad, puffed plume with
    // its tip curling forward and its white stripe running up the middle. Rump high, head low (the stance before it
    // sprays), the eye half-shut and smug, a toothy smirk, and pale stink wisps with puffs drifting off the plume.
    skunk_stinker: {
      body: K.svg(`
        <path d="M30 56 Q17 52 18 42 Q11 36 16 28 Q11 20 18 13 Q17 4 27 3 Q33 -1 40 3 C49 5 52 13 49 19 C47 23 42 23 41 19 C40 24 41 30 43 36 C45 42 47 50 46 58 Z" fill="${BLK}"/>
        <path d="M37 54 C31 42 27 28 28 16 C29 10 35 8 40 11" fill="none" stroke="${WHITE}" stroke-width="7"/>
        <path d="M30 91 C21 76 22 54 36 44 C48 36 62 42 70 52 C76 60 79 70 77 80 C75 88 68 91 56 91 Z" fill="${BLK2}"/>
        <path d="M34 56 C40 46 52 42 62 48 C68 52 72 58 75 64" fill="none" stroke="${WHITE}" stroke-width="6"/>
        <path d="M66 70 C67 62 76 58 84 61 C90 64 95 70 97 77 C98 82 95 86 90 86 C87 91 78 92 73 89 C68 85 66 78 66 70 Z" fill="${BLK2}"/>
        <path d="M71 63 L72 53 L80 61 Z" fill="${BLK2}" stroke-width="3"/>
        <circle cx="96" cy="79" r="3.6" fill="${PINK}" stroke-width="2.5"/>
        ${smug(83, 71, 4.6, BLK2)}
        <path d="M78 82 Q86 88 93 81 Q86 84 78 82 Z" fill="${MAW}" stroke-width="2.4"/>
        <path d="M84 83.6 L85.4 86.2 L87 83.4 Z M88.5 83.2 L89.8 85.6 L91 82.6 Z" fill="#ffffff" stroke-width="1.4"/>
        ${waft('M55 18 Q62 11 68 17 Q74 23 80 16')}${puff(87, 14, 7.5)}
        ${waft('M50 34 Q58 29 64 35 Q70 42 79 40')}${puff(86, 40, 6)}
        ${waft('M8 38 Q2 44 7 50 Q11 56 5 62')}${puff(8, 68, 6.5)}`, { fit: 0.9 }),
    },

    // Big Stink: a puffed-up, round skunk whose plume has grown into a bushy mass rising off its rump, its tips lost in
    // one huge lumpy stink cloud over the front half of the box (pale core, older darker cloud behind it at the upper
    // left: they last). Wide white stripes, a smooth round head, an open toothy grin under a cocky raised brow.
    skunk_bigstink: {
      body: K.svg(`
        <path d="M20 88 C12 86 10 82 14 78 Q5 72 10 62 Q4 54 12 46 Q7 38 16 34 Q8 28 15 22 C12 13 21 11 22 19 C22 10 31 9 30 19 C31 9 39 10 38 20 C40 12 48 14 45 22 Q53 24 48 33 C45 38 45 42 47 47 L40 62 Z" fill="${BLK}"/>
        <path d="M24 66 C22 52 26 38 36 24" fill="none" stroke="${WHITE}" stroke-width="8"/>
        <path d="${K.fluff(30, 17, 18, 10, 8)}" fill="#a9cf6a" stroke="${GASD}" stroke-width="2.6" no-shade="1"/>
        <path d="${K.fluff(68, 21, 28, 13, 11)}" fill="${GAS2}" stroke="${GASD}" stroke-width="2.8" no-shade="1"/>
        <path d="${K.fluff(65, 18, 16, 7, 9)}" fill="#e6f6c6" stroke="none" no-shade="1"/>
        <path d="M24 92 C8 74 18 48 46 44 C62 42 74 46 80 54 L82 86 C76 91 68 93 58 93 Z" fill="${BLK2}"/>
        <path d="M28 76 C36 60 52 50 70 50" fill="none" stroke="${WHITE}" stroke-width="9"/>
        <path d="M34 87 C42 78 52 72 62 70" fill="none" stroke="${WHITE}" stroke-width="5"/>
        <path d="M71 63 C71 53 80 48 89 51 C95 54 97 61 97 66 C98 72 95 76 90 77 C86 81 80 82 76 80 C70 78 66 74 66 69 C66 66 68 64 71 63 Z" fill="${BLK2}"/>
        <path d="M76 52 L77 43 L86 50 Z" fill="${BLK2}" stroke-width="3"/>
        <path d="M78 52 C85 51 92 55 95 61" fill="none" stroke="${WHITE}" stroke-width="4.5"/>
        <circle cx="96" cy="66" r="4" fill="${PINK}" stroke-width="2.5"/>
        <circle cx="84" cy="62.5" r="4.3" fill="${WHITE}" stroke-width="2.2" no-shade="1"/>
        ${K.eye(85.4, 63.2, 2.4)}${K.lid(84, 62.5, 4.3, 4.3, BLK2)}
        <path d="M79 57 L89 52.5 L89.5 55.5 L80 59 Z" fill="${BLK}" stroke-width="2" no-shade="1"/>
        <path d="M75 69 Q85 87 95.5 68.5 Q85 72.5 75 69 Z" fill="${MAW}" stroke-width="2.6"/>
        <path d="M80.5 71 L82.3 74.8 L84.4 71.6 Z M87.6 71.6 L89.3 75.2 L91.2 70.9 Z" fill="#ffffff" stroke-width="1.4"/>`, { fit: 0.9 }),
    },

    // Badger: the skunk's cousin built for a brawl. The curled tail is gone (a black stub), the body is a stocky,
    // low, charcoal grizzle, and the skunk's white stripe now runs from the nose over the head onto the shoulders,
    // with a black band through the eye: the badger's mask. Brow down, teeth bared, digging claws out.
    skunk_badger: {
      body: K.svg(`
        <path d="M13 70 L3 63 L4 78 L13 80 Z" fill="${BLK}" stroke-width="3"/>
        <path d="M8 86 C6 64 22 46 44 45 C62 44 76 52 80 64 C82 78 78 90 66 92 L18 92 C11 92 8 90 8 86 Z" fill="${CHAR}"/>
        <path d="M8 78 C26 86 60 86 82 74 C82 84 78 91 66 92 L18 92 C11 92 8 90 8 78 Z" fill="${BLK2}"/>
        <path d="M20 64 l5 -4 M32 60 l5 -4 M26 72 l5 -4 M40 68 l5 -4 M52 64 l5 -4" fill="none" stroke="${GRIZ}" stroke-width="2.6"/>
        <path d="M60 46 C40 44 28 48 18 56" fill="none" stroke="${WHITE}" stroke-width="7"/>
        <path d="M58 46 C54 36 64 33 67 40 Z" fill="${BLK}" stroke-width="3"/>
        <path d="M56 62 C54 46 66 38 78 40 C88 42 95 52 99 62 C100 68 97 70 92 70 L84 76 C70 82 57 74 56 62 Z" fill="${WHITE}"/>
        <path d="M59 51 C69 45 84 48 96 62" fill="none" stroke="${BLK}" stroke-width="9"/>
        <circle cx="97" cy="63.5" r="3.4" fill="${PINK}" stroke-width="2.5"/>
        <circle cx="78" cy="51" r="4" fill="${WHITE}" stroke-width="2" no-shade="1"/>
        ${K.eye(79.4, 52.2, 2.3)}
        <path d="M72.5 44.5 L84 47.5 L83.5 51.6 L72.8 47.6 Z" fill="${BLK}" stroke-width="2.2" no-shade="1"/>
        ${K.lid(78, 51, 4, 4, BLK)}
        <path d="M79 72 L95 68.5 C93 76.5 87 80 81 76 Z" fill="${MAW}" stroke-width="2.6"/>
        <path d="M82 71.8 L83.6 75.4 L85.6 71.3 Z M88 70.5 L89.6 74.2 L91.4 70 Z" fill="#ffffff" stroke-width="1.6"/>
        ${claws(76, 79)}`, { fit: 0.93 }),
    },

    // Honey badger: bigger, hunched into a high hump and utterly unbothered. Jet black with a thick silver saddle
    // over the hump, a bored half-lidded eye, a dripping slab of honeycomb clamped in its jaws, an arrow stuck in its
    // back and a snapped stub of another beside it that it hasn't noticed. Silver over the crown to the brow, the same digging claws.
    skunk_honey: {
      body: K.svg(`
        <path d="M10 76 L0 72 L3 84 L12 86 Z" fill="${BLK}" stroke-width="3"/>
        ${K.line('M36 34 L22 10', SHAFT, 3.4)}
        <path d="M22 10 L14 6 L17 14 Z M25 15 L17 12 L20 19 Z" fill="${FLETCH}" stroke-width="2.2"/>
        <path d="M56 36 L59.5 22 L58.5 18.5 L61 20.5 L62 16 L63.5 20 L66 18 L65.5 23 L62 37 Z" fill="${SHAFT}" stroke-width="2.6"/>
        <path d="M59.5 22 L58.5 18.5 L61 20.5 L62 16 L63.5 20 L66 18 L65.5 23 Z" fill="#f1dcae" stroke-width="2" no-shade="1"/>
        <path d="M8 86 C5 76 6 66 10 58 C22 44 60 40 78 52 C82 60 82 72 80 80 C78 88 70 92 56 92 L18 92 C11 92 8 90 8 86 Z" fill="${BLK}"/>
        <path d="M8 80 C4 70 5 58 10 50 Q12 42 19 40 Q21 33 29 33 Q33 27 41 28 Q47 25 53 29 Q61 28 64 34 Q72 36 72 42 Q78 45 78 51 C80 55 82 58 82 62 L76 60 L70 64 L62 59 L54 65 L46 59 L38 65 L30 60 L22 67 L14 63 L9 70 Z" fill="${SILVER}"/>
        <path d="M22 46 l5 -4 M34 39 l5 -4 M48 37 l5 -4 M60 41 l5 -4" fill="none" stroke="#a9adb8" stroke-width="2.6"/>
        <path d="M72 72 L92 68 L90 86 L74 84 Z" fill="${MAW}" stroke-width="2.6"/>
        <g transform="rotate(-10 92 76)">
          <rect x="82" y="68" width="19" height="16" rx="3" fill="${HONEY}" stroke-width="3" no-shade="1"/>
          <path d="M88 71.5 L90.5 73 L90.5 76 L88 77.5 L85.5 76 L85.5 73 Z M95 71.5 L97.5 73 L97.5 76 L95 77.5 L92.5 76 L92.5 73 Z M91.5 77.5 L94 79 L94 82 L89 82 L89 79 Z" fill="${HONEYD}" stroke-width="1.6" no-shade="1"/>
        </g>
        <path d="M96 82 C96 86 96.8 91 97.8 91 C98.8 91 99.3 86 98.8 82 Z M88 85 C88 87.5 88.6 90 89.4 90 C90.2 90 90.6 87.5 90.2 85 Z" fill="${HONEY}" stroke-width="2"/>
        <path d="M66 66 C64 54 72 48 82 50 C90 52 96 57 99 63 C99.5 66 98 68 95 68.5 L86 70 C76 74 68 74 66 66 Z" fill="${BLK}"/>
        <path d="M64 60 C65 51 73 46 82 47 C90 48 95 53 98 58 L94 60.5 C90 56 85 54.5 80 55 C74 55.5 70 58 68 63 Z" fill="${SILVER}" stroke-width="2.6"/>
        <path d="M70 80 L86 84 C84 90 76 91 70 88 Z" fill="${BLK}" stroke-width="2.6"/>
        <path d="M70 52 C68 45 74 43 77 48 Z" fill="${BLK}" stroke-width="3"/>
        <circle cx="97.5" cy="62" r="3.2" fill="${PINK}" stroke-width="2.5"/>
        ${smug(83, 58.5, 4.6, BLK)}
        ${claws(62, 80)}`, { fit: 0.89 }),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Reek: the big stink, past the point where it bothers even him. The same striped skunk standing in a bank of
    // his own fog with a clothes-peg on his nose, flies in attendance and the flowers dead.
    skunk_reek: {
      body: K.svg(`
        <path d="${K.fluff(20, 28, 20, 14, 9)}" fill="${GAS}" stroke-width="3"/><path d="${K.fluff(56, 18, 23, 14, 9)}" fill="${GAS2}" stroke-width="3"/><path d="${K.fluff(88, 34, 11, 9, 7)}" fill="${GAS}" stroke-width="3"/>
        ${waft('M72 46 C76 40 70 34 75 28')}
        <path d="M24 72 C6 62 6 34 22 26 C34 22 41 32 37 42 C33 52 35 62 42 68 Z" fill="${BLK}"/>
        <path d="M22 62 C14 52 16 38 24 32" fill="none" stroke="${WHITE}" stroke-width="5"/>
        <path d="M22 78 C22 61 34 53 52 53 C68 53 78 61 80 71 L80 81 C72 87 30 89 22 83 Z" fill="${BLK}"/>
        <path d="M30 62 C42 56 58 56 70 62 M28 72 C42 66 60 66 74 72" fill="none" stroke="${WHITE}" stroke-width="4.5"/>
        <path d="M68 56 L64 46 L74 52 Z" fill="${BLK}" stroke-width="2.6"/>
        <path d="M64 68 C64 56 74 52 84 54 C94 56 98 64 96 70 C94 78 86 82 78 82 C70 82 64 76 64 68 Z" fill="${BLK}"/>
        <path d="M74 54 C78 58 82 62 86 68" fill="none" stroke="${WHITE}" stroke-width="4"/>
        ${smug(80, 66, 4.6, BLK)}
        <circle cx="96" cy="69" r="3.2" fill="${PINK}" stroke-width="2"/>
        <path d="M91 56 L97 58 L96 70 L90 68 Z" fill="#d9a441" stroke-width="2.4"/>
        <path d="M93.5 57 L93 69" fill="none" stroke-width="1.6"/>
        <path d="M78 76 Q84 79 90 76" fill="none" stroke-width="2.4"/>
        <path d="${K.fluff(50, 91, 46, 7, 14)}" fill="${GAS2}" stroke-width="3"/>
        ${K.line('M8 92 C8 82 10 76 14 72', '#6b5a2e', 2.4)}
        <path d="M14 72 C10 68 12 64 16 66 C16 62 22 62 21 67 C25 68 23 73 19 72 C19 76 14 76 14 72 Z" fill="#8a7a4a" stroke-width="2.2"/>
        <g fill="#26262e" stroke="none"><circle cx="44" cy="40" r="1.8"/><circle cx="90" cy="48" r="1.6"/><circle cx="8" cy="52" r="1.6"/></g>
        <path d="M42 38 l-3 -2 M46 38 l3 -2 M88 46 l-3 -2 M92 46 l3 -2 M6 50 l-3 -2 M10 50 l3 -2" fill="none" stroke="#d6ecff" stroke-width="2"/>`, { fit: 0.93 }),
    },
    // Dire badger: the honey badger, three deaths later. Bigger, the silver saddle scarred, more iron stuck in his
    // back than before and a sword with it, one leg bandaged, and his mouth open.
    skunk_dire: {
      body: K.svg(`
        ${K.line('M30 44 L17 14', SHAFT, 3)}<path d="M13 16 L16 8 L21 14 Z" fill="${FLETCH}" stroke-width="2"/>
        ${K.line('M44 40 L41 10', SHAFT, 3)}<path d="M37 12 L41 4 L45 11 Z" fill="${FLETCH}" stroke-width="2"/>
        ${K.line('M58 42 L65 12', '#c9ced8', 4)}
        ${K.line('M58 16 L72 19', '#f2c14e', 3.4)}
        <circle cx="66.5" cy="8" r="3.4" fill="#f2c14e" stroke-width="2.2"/>
        <path d="M10 80 C8 59 22 45 44 43 C62 43 74 51 78 63 L78 83 C68 89 24 91 12 85 Z" fill="${BLK}"/>
        <path d="M11 68 C13 51 28 43 46 43 C60 43 72 49 76 59 L69 63 L62 57 L54 65 L46 57 L38 65 L30 57 L22 65 L16 61 Z" fill="${SILVER}"/>
        <path d="M24 52 L32 50 M36 48 L40 54 M50 47 L56 52 M60 50 L66 49" fill="none" stroke="${GRIZ}" stroke-width="2.4"/>
        <path d="M18 80 H30 V92 H18 Z" fill="${WHITE}" stroke-width="2.6"/>
        <path d="M18 84 L30 86 M18 88 L30 90" fill="none" stroke="#b8b09a" stroke-width="1.8"/>
        ${claws(18, 86)}${claws(66, 84)}
        <path d="M62 70 C62 57 72 53 82 55 C92 57 98 65 96 71 C94 79 86 84 78 84 C68 84 62 78 62 70 Z" fill="${BLK}"/>
        <path d="M64 64 C66 55 76 52 86 55 L84 61 C78 58 70 59 64 66 Z" fill="${SILVER}"/>
        ${smug(81, 66, 4.4, BLK)}
        <path d="M72 59 L88 64" fill="none" stroke-width="4"/>
        <path d="M84 58 L80 72" fill="none" stroke="#c9706a" stroke-width="2"/>
        <path d="M76 73 L97 71 L95 81 C90 85 82 85 77 81 Z" fill="${MAW}" stroke-width="2.8"/>
        <path d="M80 73.4 L82 79 L84.5 73 Z M89 72.4 L91 78 L93.5 71.8 Z M81 82 L83 77.5 L85 82.6 Z" fill="#ffffff" stroke-width="1.4"/>
        <ellipse cx="97" cy="67" rx="3.4" ry="3" fill="#1c1d22"/>
        ${K.gloss(26, 48, 6, 2.6, -30, 0.45)}`, { fit: 0.93 }),
    },
    // ---- /third steps ----
  };
});
})();
