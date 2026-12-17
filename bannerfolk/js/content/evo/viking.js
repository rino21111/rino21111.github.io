/* Bannerfolk · evolution drawings: the Viking tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const SKIN = K.SKIN, BEARD = '#e08a3c', STEEL = '#c9ced8', HORN = '#f4f1e6', GOLD = '#f2c14e', PAINT = '#c8453a';
  // a horn sticking out from the side of the head; flip mirrors it to the right
  const horn = (d, fill) => `<path d="${d}" fill="${fill || HORN}"/>`;
  return {
    // Berserker: the helmet is off. A mane of flame-orange hair, the horns on a bare iron band, a red war-paint stripe
    // across the eyes, bared teeth in a roaring beard. Bare, flushed chest with a red handprint, only a belt below.
    viking_berserker: {
      body: K.svg(`
        <path d="${K.BODY}" fill="#f0b892"/>
        <path d="M22 81 C36 86 66 86 80 81 L80 82 C80 88 70 91 51 91 C32 91 22 88 22 82 Z" fill="#5c3b26" stroke-width="3"/>
        <g fill="${PAINT}" stroke="none" no-shade="1"><ellipse cx="28" cy="74" rx="3.6" ry="4"/><path d="M25 70 L23.5 64 M27.5 69.5 L27 63 M30 70 L30.5 63.5 M31.5 72 L34 67.5 M25 74 L21 72" fill="none" stroke="${PAINT}" stroke-width="2.2"/></g>
        ${K.dome(30)}
        <path d="M20 54 C14 46 14 36 20 30 L8 22 L24 22 L18 8 L34 16 L38 2 L48 14 L58 0 L64 14 L76 4 L76 18 L92 14 L84 28 C90 36 88 46 82 54 C80 44 70 36 52 36 C36 36 24 44 20 54 Z" fill="#d9662a"/>
        <path d="M24 40 C38 33 66 33 80 40 L80 47 C66 40 38 40 24 47 Z" fill="#8d93a3" stroke-width="3"/>
        ${horn('M26 42 C10 40 4 26 10 14 C14 24 22 30 32 34 Z')}
        ${horn('M78 42 C94 40 98 26 92 14 C88 24 82 30 72 34 Z')}
        <path d="M33 50 C46 48 66 47 79 47 L80 55 C66 55 46 56 33 57 Z" fill="${PAINT}" no-shade="1" stroke="none" opacity=".7"/>
        <path d="M40 46 L54 50 M77 45 L64 50" fill="none" stroke-width="3.2"/>
        ${K.eyes(50, 53, 16, 3.6)}
        <path d="M30 59 C38 63 48 62 54 59 C60 62 72 63 82 59 C86 72 82 82 76 90 L70 83 L64 92 L58 84 L50 92 L45 84 L38 90 C30 82 28 70 30 59 Z" fill="${BEARD}"/>
        <path d="M49 64 C52 74 68 74 72 64 C66 66 56 66 49 64 Z" fill="#7a1f1f" stroke-width="3"/>
        <path d="M52 65.5 L54 69 L56 66 L58 70 L61 66 L63 70 L66 66 L68 69 L70 65" fill="#ffffff" stroke-width="1.6"/>
        <path d="M44 76 V84 M58 78 V86 M68 76 V84" fill="none" stroke="#a5521f" stroke-width="2.4"/>`, { fit: 0.9 }),
      // a heavy bearded axe, bloodied on the edge, red rag wound round the haft
      weapon: K.svg(`
        ${K.line('M50 96 V12', '#5c3b26', 5)}
        <path d="M50 10 C74 0 94 18 90 48 C80 36 64 34 50 42 Z" fill="${STEEL}"/>
        ${K.line('M58 6 C78 4 92 22 90 46', PAINT, 3)}
        <path d="M50 14 C36 10 28 18 30 30 C38 26 44 28 50 32 Z" fill="${STEEL}"/>
        <path d="M45 52 L55 56 M45 60 L55 64" fill="none" stroke="${PAINT}" stroke-width="4"/>
        ${K.gloss(66, 20, 6, 3, -30, 0.5)}`),
    },

    // Jarl: the berserker made a lord. Still bare-headed, the flame mane grown taller and wilder, now crowned with a
    // spiked gold circlet that carries the curled horns. The red war paint is gone for gold cheek marks, the snarl is a
    // commanding shout, the beard combed into two gold-ringed braids. Red cloak and fur mantle broaden him, and a curved
    // ivory war horn on his chest rouses his friends.
    viking_jarl: {
      body: K.svg(`
        <path d="M5 88 C4 68 16 58 32 60 H70 C86 58 98 68 97 88 C90 93 72 95 51 95 C30 95 12 93 5 88 Z" fill="#b8322c"/>
        <path d="${K.BODY}" fill="#f0b892"/>
        <path d="M18 58 C10 50 10 38 16 30 L2 22 L20 20 L10 4 L30 12 L32 -4 L44 8 L52 -8 L60 8 L72 -4 L74 12 L94 4 L84 20 L100 22 L86 30 C92 38 92 50 84 58 C80 46 70 38 52 38 C34 38 22 46 18 58 Z" fill="#d9662a"/>
        ${K.dome(30)}
        <path d="M28 40 L29 27 L36 37 Z M40 37 L43 22 L48 36 Z M46 36 L52 15 L58 36 Z M56 36 L61 22 L64 37 Z M68 37 L75 27 L76 40 Z" fill="${GOLD}" stroke-width="3"/>
        ${horn('M26 45 C6 45 -2 29 4 12 C10 26 18 32 30 37 Z')}
        ${horn('M78 45 C98 45 106 29 100 12 C94 26 86 32 74 37 Z')}
        <path d="M4 15 L9 20 M100 15 L95 20" fill="none" stroke="${GOLD}" stroke-width="4"/>
        <path d="M22 38 C38 33 66 33 82 38 L82 46 C66 41 38 41 22 46 Z" fill="${GOLD}" stroke-width="3"/>
        <path d="M52 35.5 L55.5 39 L52 42.5 L48.5 39 Z" fill="${PAINT}" stroke-width="2"/>
        <path d="M40 47 L54 49.5 M77 46 L64 49.5" fill="none" stroke-width="3.2"/>
        <path d="M34 57 L40 55 M35 60.5 L41 58.5 M71 55 L77 57 M70 58.5 L76 60.5" fill="none" stroke="${GOLD}" stroke-width="2.6"/>
        ${K.eyes(50, 53, 16, 3.6)}
        <path d="${K.fluff(51, 79, 31, 7, 10)}" fill="#ece6d6" stroke-width="2.6"/>
        <path d="M32 59 C38 63 48 62 54 59 C60 62 70 63 80 59 C80 68 74 74 66 76 L66 82 C66 88 62 93 58 93 C54 91 54 86 54 80 L52 76 L50 80 C50 86 48 91 44 93 C40 93 38 88 38 82 L38 75 C33 71 31 65 32 59 Z" fill="${BEARD}"/>
        <path d="M50 63 C51 73 69 73 70 63 C64 65 56 65 50 63 Z" fill="#7a1f1f" stroke-width="3"/>
        <path d="M51.5 63.6 C57 65.2 63 65.2 68.5 63.6 L68 66.4 C63 67.6 57 67.6 52 66.4 Z" fill="#ffffff" stroke-width="1.6" no-shade="1"/>
        <rect x="37" y="80" width="13" height="5" rx="2" fill="${GOLD}" stroke-width="2.4"/>
        <rect x="54" y="80" width="13" height="5" rx="2" fill="${GOLD}" stroke-width="2.4"/>
        <path d="M4 74 C6 92 26 96 34 78 L22 70 C20 84 10 86 7 73 Z" fill="#ead39c" stroke-width="3"/>
        <ellipse cx="28" cy="74" rx="7.2" ry="3.2" transform="rotate(34 28 74)" fill="#c9ad6e" stroke-width="2.6" no-shade="1"/>
        <ellipse cx="28.3" cy="74.4" rx="4.4" ry="1.5" transform="rotate(34 28.3 74.4)" fill="#5a3a22" stroke="none" no-shade="1"/>
        ${K.line('M12 81 L11.5 87.5', GOLD, 3)}
        ${K.line('M19.5 78.5 L26 87', GOLD, 3)}
        <circle cx="88" cy="70" r="5.5" fill="${GOLD}" stroke-width="3"/>
        <circle cx="88" cy="70" r="2" fill="${PAINT}" stroke="none"/>`, { fit: 0.86 }),
      // a lord's broad axe: wide steel crescent edged in gold, a gold spike on top and a red pennant to rally to
      weapon: K.svg(`
        ${K.line('M50 96 V14', '#6b4a2e', 5)}
        <path d="M52 13 L84 15 L75 20.5 L84 26 L52 27 Z" fill="${PAINT}" stroke-width="3"/>
        <path d="M50 31 C70 24 92 38 88 64 C78 54 64 52 50 56 Z" fill="${STEEL}"/>
        ${K.line('M58 29 C76 26 90 42 88 62', GOLD, 3)}
        <path d="M50 38 C40 36 34 42 35 52 C40 50 45 51 50 54 Z" fill="${STEEL}"/>
        <path d="M50 2 L55 16 H45 Z" fill="${GOLD}" stroke-width="3"/>
        <rect x="45" y="58" width="10" height="5" rx="2" fill="${GOLD}" stroke-width="2.4"/>
        ${K.gloss(64, 36, 6, 3, -30, 0.5)}`),
    },

    // Sea-wolf: the axeman under a blue-grey wolf-head hood worn over his brow: short broad ears laid back, a snout with
    // a black nose, yellow wolf eyes and a shaggy fur fringe, falling into a sea-blue cloak. The fur collar is sea-foam,
    // one pale wave line runs round the dark hem, and spray trails off behind him.
    viking_seawolf: {
      body: K.svg(`
        ${K.line('M3 61 H13', '#bfe6f0', 2.6)}
        ${K.line('M0 70 H10', '#bfe6f0', 2.6)}
        ${K.line('M4 79 H12', '#bfe6f0', 2.6)}
        <path d="M14 86 C10 62 14 44 24 34 L78 34 C86 40 88 48 88 56 L88 84 C80 90 66 92 51 92 C34 92 20 90 14 86 Z" fill="#2f6f8a"/>
        <path d="${K.BODY}" fill="${SKIN}"/>
        <path d="M22 70 C36 76 66 76 80 70 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#1f4f6a"/>
        ${K.line('M25 83 C29 79 33 79 36.5 83 C40 87 44 87 47.5 83 C51 79 55 79 58.5 83 C62 87 66 87 69.5 83 C73 79 76 80 78 82', '#5fb3cc', 3)}
        <path d="${K.fluff(51, 77, 28, 5, 12)}" fill="#e3f4f8" stroke-width="2.5"/>
        <path d="M25 31 L15 6 L43 16 Z M72 30 L62 1 L51 15 Z" fill="#7d93a8"/>
        <path d="M24 22 L19.5 11 L33 15.5 Z M68.5 21 L63 8 L56.5 15 Z" fill="#4f6478" stroke="none" no-shade="1"/>
        <path d="M20 44 L14 40 L18 35.5 L12.5 31 L18 27 C22 17 35 11 51 11 C67 11 80 17 84 27 L89.5 31 L84 35.5 L88 40 L82 44 L77 38.5 L73 44 L68 38 L63 42.5 L57 37.5 L51 41.5 L45 37.5 L39 42.5 L34 38 L29 44 L25 38.5 Z" fill="#7d93a8"/>
        <path d="M33 22 Q39 17.5 46 22.5 Q38 25.5 33 22 Z M69 22 Q63 17.5 56 22.5 Q64 25.5 69 22 Z" fill="#f2c14e" stroke-width="2"/>
        <path d="M40 19.5 V24 M62 19.5 V24" fill="none" stroke-width="2"/>
        <rect x="43" y="26" width="16" height="10" rx="5" fill="#9fb2c4" stroke-width="3"/>
        <path d="M46.5 26.5 H55.5 L51 31.5 Z" fill="${K.INK}" stroke-width="2.4"/>
        <path d="M47 36 L48.5 39.5 L50 36 M52 36 L53.5 39.5 L55 36" fill="#ffffff" stroke-width="1.6"/>
        ${K.eyes(48, 52, 17, 3.6)}
        <path d="M40 47 L52 49.5 M74 47 L62 49.5" fill="none" stroke-width="3"/>
        <path d="M36 58 C40 82 68 82 78 58 C70 64 62 62 57 59 C52 62 44 64 36 58 Z" fill="#c2622d"/>
        <path d="M46 70 V77 M57 71 V79 M68 70 V77" fill="none" stroke="#8f4420" stroke-width="2.2"/>`, { fit: 0.92 }),
      // a sea-ice harpoon-axe: a broad wave-etched ice blade forward, a small back hook, a harpoon barb on top and a
      // rope-wound haft
      weapon: K.svg(`
        ${K.line('M50 96 V12', '#8a5a36', 5)}
        <path d="M50 12 C68 6 82 14 86 30 C82 46 68 52 50 44 Z" fill="#a9dbe8"/>
        <path d="M50 13 C44 12 40 16 41 22 C44 21 47 22 50 25 Z" fill="#a9dbe8"/>
        <path d="M61 31 C65 25 73 26 74 32 C70 30 66 32 65 37" fill="none" stroke="#3f8aa6" stroke-width="2.2"/>
        <path d="M46 10 H54 V46 H46 Z" fill="#2f6f8a" stroke-width="3"/>
        <path d="M50 0 L57 12 L50 9 L43 12 Z" fill="#dfe3ec" stroke-width="3"/>
        <path d="M46 54 L54 57 M46 60 L54 63 M46 66 L54 69" fill="none" stroke="#d9cdb8" stroke-width="2.6"/>
        ${K.gloss(72, 20, 6, 3, -30, 0.5)}`),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Skald: the jarl who would rather sing about it. The same mane, horns and braided beard under a blue cloak,
    // a gold circlet where the crown was, his mouth wide open and a lyre in his arm.
    viking_skald: {
      body: K.svg(`
        <path d="M5 88 C4 68 16 58 32 60 H70 C86 58 98 68 97 88 C90 93 72 95 51 95 C30 95 12 93 5 88 Z" fill="#2f5f9a"/>
        <path d="${K.BODY}" fill="#f0b892"/>
        <path d="M18 58 C10 50 10 38 16 30 L6 24 L20 20 L14 8 L30 13 L34 2 L44 10 L52 0 L60 10 L70 2 L74 13 L90 8 L84 20 L98 24 L86 30 C92 38 92 50 84 58 C80 46 70 38 52 38 C34 38 22 46 18 58 Z" fill="#d9662a"/>
        ${K.dome(30)}
        ${horn('M26 45 C6 45 -2 29 4 12 C10 26 18 32 30 37 Z')}
        ${horn('M78 45 C98 45 106 29 100 12 C94 26 86 32 74 37 Z')}
        <path d="M22 37 C38 32 66 32 82 37 L82 43 C66 38 38 38 22 43 Z" fill="${GOLD}" stroke-width="3"/>
        <circle cx="52" cy="36.5" r="3.4" fill="#3f86dc" stroke-width="2"/>
        <path d="M40 47 Q47 43 54 47 M64 47 Q71 43 78 47" fill="none" stroke-width="3"/>
        ${K.eyes(50, 53, 16, 3.6)}
        <path d="${K.fluff(51, 79, 31, 7, 10)}" fill="#ece6d6" stroke-width="2.6"/>
        <path d="M32 59 C38 63 48 62 54 59 C60 62 70 63 80 59 C80 68 74 74 66 76 L66 82 C66 88 62 93 58 93 C54 91 54 86 54 80 L52 76 L50 80 C50 86 48 91 44 93 C40 93 38 88 38 82 L38 75 C33 71 31 65 32 59 Z" fill="${BEARD}"/>
        <path d="M50 63 C50 59 70 59 70 63 C70 72 65 76 60 76 C55 76 50 72 50 63 Z" fill="#7a1f1f" stroke-width="3"/>
        <path d="M54 71 C57 68 63 68 66 71 C64 75 56 75 54 71 Z" fill="#e2777a" stroke="none"/>
        <rect x="37" y="82" width="13" height="5" rx="2" fill="${GOLD}" stroke-width="2.4"/>
        <rect x="54" y="82" width="13" height="5" rx="2" fill="${GOLD}" stroke-width="2.4"/>
        <path d="M6 60 C1 80 8 95 22 95 C36 95 43 80 38 60" fill="none" stroke="${K.INK}" stroke-width="8"/>
        <path d="M6 60 C1 80 8 95 22 95 C36 95 43 80 38 60" fill="none" stroke="${GOLD}" stroke-width="4"/>
        ${K.line('M3 62 H41', '#8a5a36', 3.5)}
        <path d="M13 63 V91 M19 63 V93 M25 63 V93 M31 63 V91" fill="none" stroke="#f4f1e6" stroke-width="1.8"/>
        ${[[88, 62, 1], [96, 46, 0.8], [86, 34, 0.7]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 V-13 L8 -15 V-4" fill="none" stroke-width="2.6"/><ellipse cx="-2.5" cy="0" rx="3.4" ry="2.6" fill="${K.INK}" stroke="none"/><ellipse cx="5.5" cy="-4" rx="3.4" ry="2.6" fill="${K.INK}" stroke="none"/></g>`).join('')}`, { fit: 0.86 }),
    },
    // Frost-reaver: the sea-wolf after a winter on the ice. The wolf pelt has gone white, his beard is hung with
    // icicles, the cloak is the colour of a glacier, and the ground under his boots has frozen.
    viking_frost: {
      body: K.svg(`
        <path d="M2 91 L16 85 H86 L98 91 L86 96 H16 Z" fill="#cfeaff" stroke-width="3" no-shade="1"/>
        <path d="M24 88 L32 92 L40 88 M62 93 L70 88 L80 92" fill="none" stroke="#8fc7e6" stroke-width="2"/>
        <path d="M14 86 C10 62 14 44 24 34 L78 34 C86 40 88 48 88 56 L88 84 C80 90 66 92 51 92 C34 92 20 90 14 86 Z" fill="#9fcfe2"/>
        <path d="${K.BODY}" fill="${SKIN}"/>
        <path d="M22 70 C36 76 66 76 80 70 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#5f9ab8"/>
        <path d="${K.fluff(51, 77, 28, 5, 12)}" fill="#ffffff" stroke-width="2.5"/>
        <path d="M25 31 L15 6 L43 16 Z M72 30 L62 1 L51 15 Z" fill="#eef3f8"/>
        <path d="M24 22 L19.5 11 L33 15.5 Z M68.5 21 L63 8 L56.5 15 Z" fill="#b9c8d8" stroke="none" no-shade="1"/>
        <path d="M20 44 L14 40 L18 35.5 L12.5 31 L18 27 C22 17 35 11 51 11 C67 11 80 17 84 27 L89.5 31 L84 35.5 L88 40 L82 44 L77 38.5 L73 44 L68 38 L63 42.5 L57 37.5 L51 41.5 L45 37.5 L39 42.5 L34 38 L29 44 L25 38.5 Z" fill="#eef3f8"/>
        <path d="M33 22 Q39 17.5 46 22.5 Q38 25.5 33 22 Z M69 22 Q63 17.5 56 22.5 Q64 25.5 69 22 Z" fill="#7fd6ff" stroke-width="2"/>
        <path d="M40 19.5 V24 M62 19.5 V24" fill="none" stroke-width="2"/>
        <rect x="43" y="26" width="16" height="10" rx="5" fill="#cdd9e6" stroke-width="3"/>
        <path d="M46.5 26.5 H55.5 L51 31.5 Z" fill="${K.INK}" stroke-width="2.4"/>
        <path d="M47 36 L48.5 39.5 L50 36 M52 36 L53.5 39.5 L55 36" fill="#ffffff" stroke-width="1.6"/>
        ${K.eyes(48, 52, 17, 3.6)}
        <path d="M40 47 L52 49.5 M74 47 L62 49.5" fill="none" stroke-width="3"/>
        <path d="M36 58 C40 82 68 82 78 58 C70 64 62 62 57 59 C52 62 44 64 36 58 Z" fill="#dfeef6"/>
        <path d="M43 73 L45 84 L48 76 Z M54 78 L57 90 L60 78 Z M66 75 L69 85 L71 72 Z" fill="#cfeaff" stroke-width="2.2"/>
        <path d="M6 30 l3 -6 l3 6 l-3 6 Z M92 48 l3 -5 l3 5 l-3 5 Z" fill="#dff3ff" stroke-width="2.2"/>`, { fit: 0.92 }),
    },
    // ---- /third steps ----
  };
});
})();
