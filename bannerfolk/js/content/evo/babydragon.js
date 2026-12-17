/* Bannerfolk · evolution drawings: the Baby dragon's tree (FO.addArt, js/content/art.js; FO.flags.dragontree) */
(function () {
'use strict';
FO.addArt(K => {
  // the family's eye: a big slit-pupil eye, the iris in the branch's colour
  const slit = (x, y, rx, ry, skin, iris) => `
      <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${iris || '#ffe36b'}" stroke-width="2.6"/>
      <ellipse cx="${x + 1}" cy="${y + 0.5}" rx="${(rx * 0.32).toFixed(1)}" ry="${(ry * 0.74).toFixed(1)}" fill="#1c1d22" stroke="none"/>
      <circle cx="${(x - rx * 0.32).toFixed(1)}" cy="${(y - ry * 0.4).toFixed(1)}" r="1.6" fill="#ffffff" stroke="none"/>
      ${K.lid(x, y, rx, ry, skin)}`;
  const star = (x, y, s) => `<path d="M${x} ${y - 5 * s} L${x + 1.5 * s} ${y - 1.5 * s} L${x + 5 * s} ${y} L${x + 1.5 * s} ${y + 1.5 * s} L${x} ${y + 5 * s} L${x - 1.5 * s} ${y + 1.5 * s} L${x - 5 * s} ${y} L${x - 1.5 * s} ${y - 1.5 * s} Z" fill="#fffbe0" stroke-width="1.3" no-shade="1"/>`;
  // the head the flying forms share a place for (each fills and dresses it its own way)
  const flyHead = c => `<path d="M58 44 C58 32 67 25 77 26 C85 27 90 32 90 38 C96 39 99 43 98 48 C97 53 91 55 84 54 C78 58 68 58 63 54 C59 51 58 48 58 44 Z" fill="${c}"/>`;
  const flyBody = c => `<path d="M26 66 C28 54 40 48 54 50 C66 52 74 58 74 66 C74 76 62 82 48 82 C36 82 25 76 26 66 Z" fill="${c}"/>`;
  const feet = c => `<ellipse cx="42" cy="84" rx="6" ry="3.4" fill="${c}" stroke-width="3"/><ellipse cx="60" cy="83" rx="6" ry="3.4" fill="${c}" stroke-width="3"/>`;
  return {
    // Baby dragon: just out of the egg and still wearing some of it. All head, a round belly, wings too small to use.
    babydragon: {
      body: K.svg(`
        ${K.line('M26 78 C12 80 8 68 16 62', '#5fbf5a', 6)}
        <path d="M16 62 L9 57 L19 54 Z" fill="#3f9a4a" stroke-width="2.6"/>
        <path d="M38 58 C30 46 22 44 16 46 C20 50 20 54 24 56 C22 58 24 62 28 62 C30 64 34 64 38 62 Z" fill="#8fd67a" stroke-width="3"/>
        <path d="M24 72 C24 58 34 52 46 52 C58 52 66 60 66 73 C66 85 58 91 45 91 C32 91 24 85 24 72 Z" fill="#5fbf5a"/>
        <path d="M36 70 C38 62 54 62 56 70 L56 80 C54 88 38 88 36 80 Z" fill="#f4e6a8" stroke-width="3"/>
        <path d="M37 72 H55 M37 78 H55" fill="none" stroke="#d2bf6e" stroke-width="2"/>
        <path d="M58 66 C64 66 68 70 66 74 C63 73 60 72 57 72 Z" fill="#5fbf5a" stroke-width="3"/>
        <path d="M40 38 C40 22 52 14 64 14 C76 14 84 22 85 32 C92 33 96 38 95 44 C94 51 86 54 78 52 C70 58 54 58 46 52 C42 48 40 44 40 38 Z" fill="#5fbf5a"/>
        <path d="M45 24 C47 11 61 4 73 9 C78 11 82 16 83 21 L77 17 L72 24 L66 16 L60 24 L54 17 L50 25 Z" fill="#fbf7ea" stroke-width="3"/>
        <path d="M70 48 C78 51 86 50 93 46" fill="none" stroke-width="2.8"/>
        <path d="M76 49.5 L77.6 53.5 L79.6 49.8 Z" fill="#ffffff" stroke-width="1.5"/>
        <ellipse cx="90" cy="38" rx="1.5" ry="2" fill="#1c1d22" stroke="none"/>
        <g fill="#d4d8e0" stroke-width="2"><circle cx="94" cy="28" r="3" no-shade="1"/><circle cx="97" cy="20" r="2.2" no-shade="1"/></g>
        ${slit(66, 35, 7.5, 8.5, '#5fbf5a')}
        <ellipse cx="55" cy="47" rx="4" ry="2.4" fill="#f29a8a" stroke="none" opacity=".7"/>
        ${K.gloss(48, 26, 5, 2.5, -40, 0.4)}${K.gloss(32, 62, 4, 2, -40, 0.35)}`, { fit: 0.95 }),
    },

    // ---- fire ----
    // Scorcher: the hiccup became a habit. Red, up on its hind legs, horns through, wings out, and a mouth that is open
    // because there is a flame coming out of it.
    drg_scorcher: {
      body: K.svg(`
        ${K.line('M28 80 C12 84 6 70 14 60', '#d9482b', 7)}
        <path d="M14 60 L5 55 L12 49 L19 54 Z" fill="#8f2716" stroke-width="2.6"/>
        <path d="M40 56 C30 38 18 28 6 26 C8 34 8 40 12 46 C16 44 20 46 22 50 C26 48 30 50 32 54 C35 54 38 56 40 60 Z" fill="#f08a3c"/>
        <path d="M39 57 L8 28 M39 57 L13 45 M39 57 L23 50" fill="none" stroke="#b5521c" stroke-width="2"/>
        <path d="M30 60 L24 51 L35 54 Z M37 53 L33 43 L43 48 Z" fill="#8f2716" stroke-width="2.6"/>
        <path d="M26 72 C26 58 36 50 48 50 C60 50 68 58 68 72 C68 85 60 91 47 91 C34 91 26 85 26 72 Z" fill="#d9482b"/>
        <path d="M40 68 C42 60 58 60 60 68 L60 80 C58 88 42 88 40 80 Z" fill="#f6c66a" stroke-width="3"/>
        <path d="M41 70 H59 M41 76 H59 M42 82 H58" fill="none" stroke="#d09a3a" stroke-width="2"/>
        <path d="M60 64 C67 63 72 67 70 72 C67 71 63 70 60 70 Z" fill="#d9482b" stroke-width="3"/>
        <path d="M52 22 C48 14 48 8 52 3 C55 9 58 13 60 18 Z" fill="#f4e6c0" stroke-width="3"/>
        <path d="M64 17 C64 11 67 6 72 5 C70 10 71 13 73 17 Z" fill="#f4e6c0" stroke-width="3"/>
        <path d="M66 48 C72 50 80 50 87 48 C87 54 80 58 72 57 C68 56 66 53 66 48 Z" fill="#b93a22" stroke-width="3"/>
        <path d="M44 38 C44 24 54 16 65 17 C75 18 81 24 82 31 C90 31 96 34 96 40 C96 44 92 46 86 46 L70 48 C64 56 52 56 47 50 C45 46 44 42 44 38 Z" fill="#d9482b"/>
        <path d="M73 47 L74.6 51 L76.4 46.8 Z M80 46.6 L81.6 50.4 L83.4 46.2 Z" fill="#ffffff" stroke-width="1.5"/>
        <path d="M84 49 C91 44 100 46 99 52 C96 50 94 53 97 58 C90 61 85 56 84 52 Z" fill="#ff8a2a" stroke-width="2.6"/>
        <path d="M87 51 C91 48 96 49 96 52 C93 52 93 55 95 57 C91 58 88 55 87 51 Z" fill="#ffd34d" stroke="none"/>
        <ellipse cx="91" cy="37" rx="1.4" ry="1.8" fill="#1c1d22" stroke="none"/>
        ${slit(64, 33, 6.5, 7.5, '#d9482b')}
        <path d="M55 25 C59 22 66 22 72 26" fill="none" stroke-width="3.4"/>
        ${K.gloss(50, 28, 5, 2.5, -40, 0.4)}${K.gloss(34, 62, 4, 2, -40, 0.35)}`, { fit: 0.93 }),
    },
    // Fire dragon (the old Dragon, 'dragon', folded into the tree as the fire branch's second step: this drawing replaces
    // the green one in art.js). The wings caught up with the rest of it. Off the ground for good, legs tucked, two great
    // orange sails and a tail that ends in a flame.
    dragon: {
      body: K.svg(`
        <path d="M56 50 C58 30 70 14 88 6 C88 16 90 24 88 32 C84 30 80 32 79 36 C75 34 71 37 70 41 C66 41 61 45 58 52 Z" fill="#c8451f"/>
        <path d="M57 50 L87 8 M58 50 L79 35 M58 50 L70 40" fill="none" stroke="#8a2a12" stroke-width="2"/>
        <path d="M44 54 C36 32 24 14 6 4 C4 16 3 28 6 40 C11 36 16 38 18 43 C22 39 28 41 30 46 C34 44 39 47 42 52 Z" fill="#f2792b"/>
        <path d="M43 55 L8 7 M43 55 L6 38 M43 55 L18 42 M43 55 L30 45" fill="none" stroke="#a8401a" stroke-width="2.2"/>
        ${K.line('M30 68 C16 72 8 80 7 88', '#c73a22', 6)}
        <path d="M7 90 C0 86 2 77 8 75 C7 79 10 81 12 78 C15 84 12 91 7 90 Z" fill="#ffb02e" stroke-width="2.4"/>
        ${feet('#c73a22')}
        ${flyBody('#c73a22')}
        <path d="M34 74 C44 80 60 79 70 72" fill="none" stroke="#f6c66a" stroke-width="4"/>
        <path d="M34 60 L30 52 L40 56 Z M44 54 L42 46 L51 51 Z" fill="#8f2716" stroke-width="2.6"/>
        <path d="M66 30 C58 26 53 20 53 13 C60 16 67 20 72 26 Z" fill="#f4e6c0" stroke-width="3"/>
        <path d="M76 26 C73 20 73 14 77 10 C79 15 82 20 84 26 Z" fill="#f4e6c0" stroke-width="3"/>
        ${flyHead('#c73a22')}
        <path d="M76 51 C83 54 91 53 97 49" fill="none" stroke-width="2.8"/>
        <path d="M80 52.4 L81.6 56 L83.4 52.6 Z M88 52 L89.6 55.6 L91.4 51 Z" fill="#ffffff" stroke-width="1.5"/>
        <ellipse cx="94" cy="43" rx="1.4" ry="1.8" fill="#1c1d22" stroke="none"/>
        <g fill="#b9bcc8" stroke-width="2"><circle cx="97" cy="35" r="2.6" no-shade="1"/><circle cx="96" cy="28" r="1.9" no-shade="1"/></g>
        ${slit(76, 39, 5.5, 6.5, '#c73a22')}
        <path d="M68 32 C72 30 78 30 83 33" fill="none" stroke-width="3.2"/>
        ${K.gloss(40, 58, 6, 2.6, -20, 0.35)}`, { fit: 0.94 }),
    },
    // Comet: what is left when a Firewing stops caring about landing gently. Burnt dark, cracked and glowing through the
    // cracks, wings swept back, black horns, and a tail of fire behind the whole animal.
    drg_comet: {
      body: K.svg(`
        <path d="M44 62 C24 52 10 34 2 12 C12 22 17 24 20 21 C16 13 18 7 25 1 C27 14 33 20 39 21 C39 13 43 9 50 6 C47 18 52 28 60 36 Z" fill="#ff8a2a" stroke-width="3"/>
        <path d="M42 54 C29 46 21 36 15 24 C22 31 27 31 29 26 C31 34 37 38 43 39 C43 33 45 29 49 26 C49 36 51 42 55 46 Z" fill="#ffd34d" stroke="none"/>
        <path d="M46 64 C30 60 14 66 3 82 C11 79 17 80 20 85 C26 80 32 82 35 87 C41 82 47 82 52 78 Z" fill="#b5301c"/>
        <path d="M46 65 L5 81 M47 66 L20 84 M48 67 L35 86" fill="none" stroke="#6e1810" stroke-width="2"/>
        <ellipse cx="46" cy="86" rx="6" ry="3.4" fill="#5e1814" stroke-width="3"/><ellipse cx="63" cy="85" rx="6" ry="3.4" fill="#5e1814" stroke-width="3"/>
        <path d="M30 67 C32 55 44 49 58 51 C70 53 78 61 76 71 C74 81 62 87 50 86 C38 85 28 79 30 67 Z" fill="#7a1f1a"/>
        <path d="M38 63 L44 69 L40 75 M54 59 L58 67 L52 73 L56 79 M67 63 L64 71" fill="none" stroke="#ffb02e" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M37 78 C47 85 62 84 72 76" fill="none" stroke="#ffd34d" stroke-width="3.6"/>
        <path d="M68 29 C58 26 48 18 46 8 C56 12 66 18 74 25 Z" fill="#2b2a30" stroke-width="3"/>
        <path d="M78 25 C74 18 74 10 80 3 C82 12 85 19 87 26 Z" fill="#2b2a30" stroke-width="3"/>
        <path d="M74 51 C82 55 92 54 99 49 L97 55 C91 60 80 60 74 56 Z" fill="#ffb02e" stroke-width="2.6"/>
        <path d="M58 44 C58 31 68 24 78 25 C86 26 91 31 91 37 C97 38 100 43 99 48 C98 51 94 53 88 52 L72 53 C67 57 62 56 60 52 C59 50 58 47 58 44 Z" fill="#7a1f1a"/>
        <path d="M78 52.4 L79.6 56.4 L81.4 52.4 Z M86 52.2 L87.6 56 L89.4 51.8 Z" fill="#ffffff" stroke-width="1.5"/>
        <path d="M64 46 L68 50 M62 38 L66 36" fill="none" stroke="#ffb02e" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="95" cy="42" rx="1.4" ry="1.8" fill="#ffd34d" stroke="none"/>
        ${slit(77, 38, 5.5, 6.5, '#7a1f1a', '#ffb02e')}
        <path d="M69 31 C73 29 79 29 84 32" fill="none" stroke-width="3.4"/>`, { fit: 0.93 }),
    },

    // ---- frost ----
    // Frostling: the fire went out and something colder came in. Pale blue, a ruff of white fur at the neck, two icicles
    // for horns, and a little round mouth blowing frost.
    drg_frostling: {
      body: K.svg(`
        ${K.line('M28 80 C14 84 8 72 16 65', '#8fcdf0', 6)}
        <circle cx="15" cy="62" r="5.5" fill="#ffffff" stroke-width="2.6"/>
        <path d="M38 58 C30 44 20 40 12 42 C16 47 16 52 20 54 C19 58 23 61 27 60 C30 63 35 63 38 62 Z" fill="#c9ecff" stroke-width="3"/>
        <path d="M26 73 C26 59 36 52 48 52 C60 52 68 60 68 73 C68 85 60 91 47 91 C34 91 26 85 26 73 Z" fill="#8fcdf0"/>
        <path d="M38 71 C40 64 56 64 58 71 L58 80 C56 88 40 88 38 80 Z" fill="#f4fbff" stroke-width="3"/>
        <path d="M60 68 C66 68 70 72 68 76 C65 75 62 74 59 74 Z" fill="#8fcdf0" stroke-width="3"/>
        <path d="M52 20 L47 3 L58 17 Z" fill="#e6f7ff" stroke-width="2.8"/>
        <path d="M66 15 L70 1 L75 17 Z" fill="#e6f7ff" stroke-width="2.8"/>
        <path d="M42 36 C42 22 53 15 64 15 C75 15 82 22 83 31 C90 32 95 37 94 43 C93 50 85 53 77 51 C69 57 55 56 48 51 C44 47 42 42 42 36 Z" fill="#8fcdf0"/>
        <path d="M37 54 C34 48 40 45 43 49 C45 43 51 43 53 49 C56 44 62 45 63 51 C67 48 72 52 69 57 C62 62 46 62 40 59 C37 58 36 56 37 54 Z" fill="#ffffff" stroke-width="3"/>
        <ellipse cx="90.5" cy="45" rx="2.6" ry="3.1" fill="#35506b" stroke-width="2"/>
        <g fill="#ffffff" stroke="#9fd0f2" stroke-width="1.8"><circle cx="96.5" cy="47" r="3.2" no-shade="1"/><circle cx="98" cy="39" r="2.4" no-shade="1"/><circle cx="96" cy="55" r="2" no-shade="1"/></g>
        <ellipse cx="88" cy="36" rx="1.3" ry="1.7" fill="#35506b" stroke="none"/>
        ${slit(66, 34, 7, 8, '#8fcdf0', '#dff7ff')}
        <ellipse cx="56" cy="45" rx="4" ry="2.4" fill="#f2a8c0" stroke="none" opacity=".7"/>
        <g fill="#ffffff" stroke="none"><circle cx="30" cy="34" r="1.6"/><circle cx="22" cy="24" r="1.3"/><circle cx="86" cy="12" r="1.5"/></g>
        ${K.gloss(50, 26, 5, 2.5, -40, 0.45)}${K.gloss(33, 64, 4, 2, -40, 0.4)}`, { fit: 0.92 }),
    },
    // Ice dragon: it stopped trying to fly and grew armour instead. Low and heavy, the wings gone to a rack of ice
    // crystals along the back, a crown of ice over a blunt head, and icicles where the teeth were.
    drg_ice: {
      body: K.svg(`
        ${K.line('M22 76 C10 76 6 66 10 58', '#5aa9dd', 8)}
        <path d="M10 60 L3 48 L12 43 L18 53 Z" fill="#dff4ff" stroke-width="2.6"/>
        <path d="M27 60 L23 35 L37 50 Z" fill="#bfe6ff" stroke-width="2.8"/>
        <path d="M37 54 L40 22 L53 48 Z" fill="#dff4ff" stroke-width="2.8"/>
        <path d="M51 52 L60 29 L67 52 Z" fill="#bfe6ff" stroke-width="2.8"/>
        <path d="M40 24 L44 50 M60 31 L59 51 M24 37 L31 56" fill="none" stroke="#7fbfe6" stroke-width="1.8"/>
        <path d="M16 74 C16 60 30 50 48 50 C64 50 76 58 76 72 C76 84 64 91 46 91 C28 91 16 86 16 74 Z" fill="#5aa9dd"/>
        <path d="M24 82 C38 88 60 88 72 80" fill="none" stroke="#e8f7ff" stroke-width="4"/>
        <path d="M28 66 l5 4 M40 61 l5 4 M52 63 l5 4 M34 74 l5 4 M48 73 l5 4" fill="none" stroke="#3f86b8" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M64 43 L69 28 L75 40 L81 30 L86 44 Z" fill="#dff4ff" stroke-width="2.8"/>
        <path d="M58 56 C58 44 68 38 78 39 C86 40 92 44 93 50 C98 52 100 57 98 62 C96 68 88 70 80 68 C72 72 62 70 59 64 C58 61 58 58 58 56 Z" fill="#5aa9dd"/>
        <path d="M72 64 C80 67 90 66 97 61" fill="none" stroke-width="2.8"/>
        <path d="M79 65.6 L80.8 72 L83 65.8 Z M87 64.8 L88.8 70.4 L90.6 63.8 Z" fill="#ffffff" stroke-width="1.5"/>
        <ellipse cx="95" cy="55" rx="1.4" ry="1.8" fill="#1c1d22" stroke="none"/>
        ${slit(76, 51, 5.2, 5.8, '#5aa9dd', '#dff7ff')}
        <path d="M68 45 C72 43 79 43 84 46" fill="none" stroke-width="3.4"/>
        ${K.gloss(30, 60, 6, 2.6, -25, 0.4)}${K.gloss(43, 32, 2, 5, 10, 0.5)}`, { fit: 0.93 }),
    },
    // Blizzard dragon: the ice let go of the ground. White all over, ragged wings hung with icicles, a mane of fur,
    // long blue crystal horns, a deep blue eye, and the wind it brings curling round it.
    drg_blizzard: {
      body: K.svg(`
        <path d="M1 66 C8 60 15 68 23 62 M76 92 C84 86 91 94 99 88 M30 90 C38 86 44 92 52 88" fill="none" stroke="#bfe6ff" stroke-width="3" stroke-linecap="round"/>
        <path d="M58 48 C60 28 72 12 92 4 C92 14 94 22 92 30 L88 37 L86 30 L82 41 L79 34 L76 45 L72 38 L68 49 Z" fill="#cfeaff"/>
        <path d="M58 49 L90 7 M59 49 L86 31 M60 49 L79 35" fill="none" stroke="#8fc4ea" stroke-width="2"/>
        <path d="M44 52 C36 30 24 12 4 4 C3 16 2 28 6 38 L10 47 L13 39 L18 51 L22 43 L27 54 L31 46 L36 56 Z" fill="#f4fbff"/>
        <path d="M43 53 L6 7 M43 53 L7 37 M43 53 L18 44 M43 53 L28 47" fill="none" stroke="#9fd0f2" stroke-width="2.2"/>
        ${K.line('M30 68 C18 74 10 80 9 88', '#e3f3ff', 6)}
        <path d="M9 86 L2 90 L7 97 L15 94 L16 87 Z" fill="#9fd8ff" stroke-width="2.6"/>
        ${feet('#e3f3ff')}
        ${flyBody('#e3f3ff')}
        <path d="M34 74 C44 80 60 79 70 72" fill="none" stroke="#9fd0f2" stroke-width="4"/>
        <path d="M66 30 L51 7 L73 24 Z" fill="#9fd8ff" stroke-width="2.8"/>
        <path d="M76 26 L78 3 L86 27 Z" fill="#9fd8ff" stroke-width="2.8"/>
        ${flyHead('#e3f3ff')}
        <path d="M50 52 C47 46 53 43 56 47 C57 41 63 42 64 47 C67 44 71 47 70 51 C72 54 69 58 65 57 C60 61 53 60 51 56 C50 55 49 54 50 52 Z" fill="#ffffff" stroke-width="3"/>
        <path d="M76 51 C83 54 91 53 97 49" fill="none" stroke-width="2.8"/>
        <path d="M72 55 L74 66 L78 56 Z" fill="#dff4ff" stroke-width="2.4"/>
        <ellipse cx="94" cy="43" rx="1.4" ry="1.8" fill="#35506b" stroke="none"/>
        ${slit(76, 39, 5.5, 6.5, '#e3f3ff', '#3f7fe0')}
        <path d="M68 32 C72 30 78 30 83 33" fill="none" stroke-width="3.2"/>
        <g fill="#ffffff" stroke="#9fd0f2" stroke-width="1.2"><circle cx="50" cy="20" r="2" no-shade="1"/><circle cx="96" cy="64" r="1.8" no-shade="1"/><circle cx="22" cy="80" r="2" no-shade="1"/></g>`, { fit: 0.93 }),
    },

    // ---- storm ----
    // Spark dragon: slimmer and quicker, the colour of a sky about to break. A long neck, a crest and a tail that have
    // both gone the shape of lightning, and a spark at the mouth.
    drg_spark: {
      body: K.svg(`
        <path d="M32 80 L16 79 L21 69 L6 65 L13 54 L18 61 L29 62 L25 72 L34 72 Z" fill="#ffd84a" stroke-width="3"/>
        <path d="M40 62 C34 44 26 34 13 30 C15 38 17 44 21 48 C25 46 29 50 30 54 C34 54 38 58 40 64 Z" fill="#a79bf0"/>
        <path d="M39 61 L15 32 M39 61 L22 48" fill="none" stroke="#6e62c0" stroke-width="2"/>
        <path d="M30 74 C30 62 38 56 48 56 C58 56 64 63 64 74 C64 85 57 91 47 91 C37 91 30 85 30 74 Z" fill="#6b62b8"/>
        <path d="M40 73 C42 67 54 67 56 73 L56 81 C54 88 42 88 40 81 Z" fill="#d9d4ff" stroke-width="3"/>
        ${K.line('M52 62 C53 52 57 47 64 43', '#6b62b8', 10)}
        <path d="M54 27 L43 21 L52 18 L45 9 L56 12 L56 3 L67 17 Z" fill="#ffd84a" stroke-width="2.8"/>
        <path d="M52 34 C52 24 60 18 69 19 C77 20 82 25 83 31 C90 32 96 36 96 41 C95 46 88 48 81 47 C75 51 63 51 57 46 C53 43 52 38 52 34 Z" fill="#6b62b8"/>
        <path d="M72 44 C79 47 88 46 94 42" fill="none" stroke-width="2.8"/>
        <path d="M77 45.6 L78.6 49.4 L80.4 45.8 Z" fill="#ffffff" stroke-width="1.5"/>
        <path d="M90 50 L94 53 L92 56 L98 58 L91 62 L93 58 L88 56 Z" fill="#ffe066" stroke-width="1.8"/>
        <ellipse cx="91" cy="37" rx="1.3" ry="1.7" fill="#1c1d22" stroke="none"/>
        ${slit(69, 32, 5.5, 6.5, '#6b62b8')}
        <path d="M61 26 C65 24 72 24 77 27" fill="none" stroke-width="3.2"/>
        <path d="M60 66 l4 -3 M58 72 l5 -2" fill="none" stroke="#4a4290" stroke-width="2" stroke-linecap="round"/>
        ${K.gloss(58, 25, 4, 2, -40, 0.4)}${K.gloss(36, 66, 4, 2, -40, 0.35)}`, { fit: 0.95 }),
    },
    // Storm dragon: it went up into the weather and came back wearing it. Slate blue, wings that are two banks of cloud
    // with rain coming off them, long yellow whiskers, and the lightning crest grown tall.
    drg_storm: {
      body: K.svg(`
        <path d="M58 46 C56 38 62 32 68 34 C68 26 78 22 83 28 C89 22 99 28 95 36 C100 41 96 50 88 48 C84 54 74 54 70 50 C66 52 60 50 58 46 Z" fill="#8b93a8"/>
        <path d="M44 52 C36 54 28 48 30 40 C22 40 16 32 20 24 C14 16 22 6 32 10 C36 2 50 2 54 12 C62 12 66 22 60 28 C64 36 58 44 50 44 C50 48 48 51 44 52 Z" fill="#aab2c6"/>
        <path d="M30 22 C34 18 40 18 43 22 M38 32 C42 29 47 30 49 34" fill="none" stroke="#7d869c" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M22 44 l-3 9 M14 36 l-3 9 M30 52 l-3 9 M10 22 l-3 9" fill="none" stroke="#6fb8ee" stroke-width="2.6" stroke-linecap="round"/>
        ${K.line('M30 68 C18 72 10 80 9 88', '#4a5a8c', 6)}
        <path d="M11 84 L3 86 L8 91 L2 96 L14 94 L11 90 Z" fill="#ffd84a" stroke-width="2.4"/>
        ${feet('#4a5a8c')}
        ${flyBody('#4a5a8c')}
        <path d="M34 74 C44 80 60 79 70 72" fill="none" stroke="#c9d4f2" stroke-width="4"/>
        <path d="M64 33 L52 27 L61 23 L54 12 L66 18 L67 8 L76 25 Z" fill="#ffd84a" stroke-width="2.8"/>
        ${flyHead('#4a5a8c')}
        <path d="M76 51 C83 54 91 53 97 49" fill="none" stroke-width="2.8"/>
        <path d="M92 52 C98 56 100 62 96 68 M86 54 C89 60 87 66 83 70" fill="none" stroke="#1c1d22" stroke-width="4.6" stroke-linecap="round"/>
        <path d="M92 52 C98 56 100 62 96 68 M86 54 C89 60 87 66 83 70" fill="none" stroke="#ffd84a" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="94" cy="43" rx="1.4" ry="1.8" fill="#1c1d22" stroke="none"/>
        ${slit(76, 39, 5.5, 6.5, '#4a5a8c')}
        <path d="M68 32 C72 30 78 30 83 33" fill="none" stroke-width="3.2"/>
        ${K.gloss(40, 58, 6, 2.6, -20, 0.3)}`, { fit: 0.94 }),
    },
    // Thunder dragon: no wings left at all, and none needed. A long dark body that rides the storm in coils, a mane of
    // thundercloud, yellow antlers, whiskers, and a bolt already on its way down.
    drg_thunder: {
      body: K.svg(`
        <path d="M14 84 L3 83 L9 77 L1 71 L14 73 Z" fill="#ffd84a" stroke-width="2.6"/>
        ${K.line('M14 82 C2 68 16 54 30 62 C44 70 40 86 54 86 C68 86 74 72 64 62 C57 55 59 48 67 45', '#2f3a6e', 13)}
        <path d="M17 70 C22 66 28 67 31 70 M44 82 C48 86 56 87 61 83" fill="none" stroke="#8f9ad6" stroke-width="3" stroke-linecap="round"/>
        <path d="M22 60 L24 51 L31 58 Z M62 60 L71 57 L68 66 Z M40 72 L49 71 L45 79 Z" fill="#ffd84a" stroke-width="2.4"/>
        <path d="M84 60 L75 76 H82 L77 92 L93 71 H86 L91 60 Z" fill="#ffe066" stroke-width="2.6"/>
        <path d="M50 44 C42 44 40 34 47 31 C44 23 54 17 60 22 C63 15 74 16 75 24 C80 28 76 36 70 36 C68 44 56 48 50 44 Z" fill="#aab2c6"/>
        <path d="M66 26 L60 8 M63 17 L54 13 M72 24 L74 4 M73 14 L82 9" fill="none" stroke="#1c1d22" stroke-width="6.4" stroke-linecap="round"/>
        <path d="M66 26 L60 8 M63 17 L54 13 M72 24 L74 4 M73 14 L82 9" fill="none" stroke="#ffd84a" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M58 42 C58 30 67 23 77 24 C85 25 90 30 90 36 C96 37 99 41 98 46 C97 51 91 53 84 52 C78 56 68 56 63 52 C59 49 58 46 58 42 Z" fill="#2f3a6e"/>
        <path d="M76 49 C83 52 91 51 97 47" fill="none" stroke-width="2.8"/>
        <path d="M80 50.4 L81.6 54 L83.4 50.6 Z M88 50 L89.6 53.6 L91.4 49 Z" fill="#ffffff" stroke-width="1.5"/>
        <path d="M93 50 C99 54 100 59 97 64 M88 51 C92 57 91 62 88 66" fill="none" stroke="#1c1d22" stroke-width="4.6" stroke-linecap="round"/>
        <path d="M93 50 C99 54 100 59 97 64 M88 51 C92 57 91 62 88 66" fill="none" stroke="#ffd84a" stroke-width="2.2" stroke-linecap="round"/>
        <ellipse cx="94" cy="41" rx="1.4" ry="1.8" fill="#ffe066" stroke="none"/>
        ${slit(76, 37, 5.5, 6.5, '#2f3a6e', '#fff6a8')}
        <path d="M68 30 C72 28 78 28 83 31" fill="none" stroke-width="3.4"/>`, { fit: 0.94 }),
    },

    // ---- the hoard ----
    // Hoarder: it found a coin and that was that. Olive green, sat on a small pile, one coin held tight, and the look
    // of something counting.
    drg_hoarder: {
      body: K.svg(`
        <path d="M12 91 C12 82 28 77 48 77 C68 77 86 82 88 91 Z" fill="#f2c230" stroke-width="3"/>
        <path d="M20 86 q5 -4 10 0 M34 83 q5 -4 10 0 M66 84 q5 -4 10 0 M24 90 q5 -3 10 0 M72 89 q4 -3 8 0" fill="none" stroke="#b8860b" stroke-width="1.8"/>
        ${K.line('M28 78 C12 82 8 70 16 64 C22 60 28 64 26 70', '#7fa83a', 6)}
        <path d="M38 54 C30 42 22 40 15 42 C19 46 19 50 23 52 C21 55 24 58 28 58 C30 60 34 60 38 58 Z" fill="#b5d66a" stroke-width="3"/>
        <path d="M26 68 C26 54 36 48 48 48 C60 48 68 56 68 68 C68 79 60 85 47 85 C34 85 26 79 26 68 Z" fill="#7fa83a"/>
        <path d="M37 66 C39 59 53 59 55 66 L55 75 C53 82 39 82 37 75 Z" fill="#f4e6a8" stroke-width="3"/>
        <circle cx="62" cy="71" r="9.5" fill="#ffd84a" stroke-width="3"/>
        <circle cx="62" cy="71" r="5.6" fill="none" stroke="#c9a400" stroke-width="1.8"/>
        <path d="M50 63 C57 60 65 62 67 67 C62 68 57 69 52 69 Z" fill="#7fa83a" stroke-width="3"/>
        <path d="M52 20 C49 14 50 9 54 6 C56 10 58 14 60 17 Z" fill="#f4e6c0" stroke-width="2.8"/>
        <path d="M66 15 C66 10 69 7 73 6 C72 10 73 13 74 16 Z" fill="#f4e6c0" stroke-width="2.8"/>
        <path d="M42 36 C42 22 53 14 64 14 C75 14 82 21 83 30 C90 31 95 36 94 42 C93 49 85 52 77 50 C69 56 55 55 48 50 C44 46 42 41 42 36 Z" fill="#7fa83a"/>
        <path d="M68 46 C76 51 87 49 93 43" fill="none" stroke-width="2.8"/>
        <path d="M91 42 C93 43 94 45 93 47" fill="none" stroke-width="2.4"/>
        <ellipse cx="89" cy="35" rx="1.4" ry="1.8" fill="#1c1d22" stroke="none"/>
        ${slit(66, 33, 7, 7.5, '#7fa83a')}
        <path d="M56 24 L75 29" fill="none" stroke-width="3.6" stroke-linecap="round"/>
        ${star(84, 68, 1)}${star(16, 76, 0.7)}
        ${K.gloss(50, 25, 5, 2.5, -40, 0.4)}${K.gloss(33, 60, 4, 2, -40, 0.35)}`, { fit: 0.95 }),
    },
    // Gold dragon: the hoard is on the outside now. Scaled in coin gold from nose to tail, a ruby set in the chest,
    // a crown of pale horns, the wings folded like a cloak, and a green eye.
    drg_gold: {
      body: K.svg(`
        ${K.line('M28 82 C12 86 6 72 14 63', '#e8b923', 7)}
        <path d="M14 64 L5 60 L12 52 L20 57 Z" fill="#c9951a" stroke-width="2.6"/>
        <path d="M40 54 C28 44 16 44 7 52 C12 56 12 62 14 68 C18 66 22 68 22 74 C28 72 34 74 38 70 Z" fill="#c9951a"/>
        <path d="M39 55 L9 53 M39 56 L14 67 M39 58 L22 73" fill="none" stroke="#8f6a10" stroke-width="2"/>
        <path d="M26 70 C26 56 36 48 49 48 C62 48 70 57 70 70 C70 84 61 91 48 91 C35 91 26 84 26 70 Z" fill="#f2c230"/>
        <path d="M30 66 q4 4 8 0 M29 74 q4 4 8 0 M32 82 q4 4 8 0 M62 62 q3 4 6 0" fill="none" stroke="#c9951a" stroke-width="1.8"/>
        <path d="M42 66 C44 59 60 59 62 66 L62 80 C60 88 44 88 42 80 Z" fill="#ffe680" stroke-width="3"/>
        <path d="M52 64 L58 71 L52 79 L46 71 Z" fill="#e0344a" stroke-width="2.4"/>
        <path d="M52 66.5 L49 71 L52 71 Z" fill="#ff9aa8" stroke="none"/>
        <path d="M62 64 C69 63 74 67 72 72 C69 71 65 70 62 70 Z" fill="#f2c230" stroke-width="3"/>
        <path d="M49 25 L45 6 L56 16 L62 1 L68 15 L77 5 L77 21 Z" fill="#fff0a8" stroke-width="2.8"/>
        <path d="M44 38 C44 24 54 16 65 17 C75 18 82 24 83 32 C90 33 96 37 95 43 C94 50 86 53 78 51 C70 57 56 56 49 51 C46 47 44 42 44 38 Z" fill="#f2c230"/>
        <path d="M70 47 C78 50 87 49 93 45" fill="none" stroke-width="2.8"/>
        <path d="M76 48.6 L77.6 52.4 L79.4 48.8 Z M84 48.6 L85.6 52 L87.4 47.8 Z" fill="#ffffff" stroke-width="1.5"/>
        <ellipse cx="90" cy="38" rx="1.4" ry="1.8" fill="#1c1d22" stroke="none"/>
        ${slit(66, 34, 6.5, 7.5, '#f2c230', '#5fd67a')}
        <path d="M57 26 C61 23 68 23 74 27" fill="none" stroke-width="3.4"/>
        <path d="M50 42 q3 3 6 0 M48 34 q2 3 5 1" fill="none" stroke="#c9951a" stroke-width="1.8"/>
        ${star(86, 62, 1)}${star(20, 36, 0.8)}${star(34, 22, 0.6)}
        ${K.gloss(52, 27, 5, 2.5, -40, 0.55)}${K.gloss(33, 60, 4, 2, -40, 0.5)}`, { fit: 0.94 }),
    },
    // Gilder: old, enormous, and lying on all of it. Antique gold with gems set down its back, a proper crown, a long
    // pale beard, one heavy eye open, and molten gold running from the corner of its mouth.
    drg_gilder: {
      body: K.svg(`
        <path d="M3 93 C5 79 24 71 50 71 C76 71 95 79 97 93 Z" fill="#f2c230" stroke-width="3"/>
        <path d="M10 88 q5 -4 10 0 M26 91 q5 -3 10 0 M78 88 q5 -4 10 0 M62 91 q5 -3 10 0 M44 90 q4 -3 8 0" fill="none" stroke="#b8860b" stroke-width="1.8"/>
        <path d="M84 80 L89 85 L84 91 L79 85 Z" fill="#e0344a" stroke-width="2.2"/>
        <path d="M14 80 L19 84 L14 89 L9 84 Z" fill="#3fa0e8" stroke-width="2.2"/>
        <path d="M34 50 C24 38 12 38 5 46 C10 50 10 55 12 60 C16 58 20 60 21 65 C26 63 31 64 35 60 Z" fill="#a87c14"/>
        <path d="M34 51 L7 47 M34 52 L12 59 M35 54 L21 64" fill="none" stroke="#6e5008" stroke-width="2"/>
        <path d="M12 70 C12 57 27 49 46 49 C62 49 75 56 75 68 C75 78 62 83 44 83 C26 83 12 81 12 70 Z" fill="#d9a520"/>
        <path d="M20 68 q4 4 8 0 M32 74 q4 4 8 0 M46 72 q4 4 8 0 M24 76 q3 3 6 0" fill="none" stroke="#a87c14" stroke-width="1.8"/>
        <circle cx="24" cy="57" r="3.4" fill="#e0344a" stroke-width="2.2"/><circle cx="36" cy="52.5" r="3.4" fill="#3fbf6a" stroke-width="2.2"/><circle cx="48" cy="51.5" r="3.4" fill="#3fa0e8" stroke-width="2.2"/>
        ${K.line('M16 74 C5 76 5 87 17 88 C30 89 40 87 46 84', '#d9a520', 6)}
        <path d="M58 35 L55 15 L64 24 L69 10 L74 23 L83 14 L83 33 C75 28 66 29 58 35 Z" fill="#fff0a8" stroke-width="2.8"/>
        <circle cx="69" cy="22" r="2.4" fill="#e0344a" stroke-width="1.8"/>
        <path d="M54 50 C54 37 64 30 75 31 C84 32 90 37 90 43 C96 44 100 49 99 54 C98 60 91 62 84 61 C78 65 66 65 60 60 C56 57 54 54 54 50 Z" fill="#d9a520"/>
        <path d="M72 62 C72 70 69 75 64 78 M79 63 C81 71 79 76 75 80" fill="none" stroke="#1c1d22" stroke-width="5.4" stroke-linecap="round"/>
        <path d="M72 62 C72 70 69 75 64 78 M79 63 C81 71 79 76 75 80" fill="none" stroke="#fff0a8" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M72 57 C80 61 90 60 98 55" fill="none" stroke-width="2.8"/>
        <path d="M91 58 C91 64 95 67 94 72 C93 76 88 75 89 70 C89 66 88 62 88 59 Z" fill="#ffd84a" stroke-width="2.2"/>
        <ellipse cx="95" cy="49" rx="1.4" ry="1.8" fill="#1c1d22" stroke="none"/>
        ${slit(74, 45, 6, 6.5, '#d9a520', '#5fd67a')}
        <path d="M65 40 L84 43" fill="none" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M60 50 q3 3 6 0 M58 44 q2 3 5 1" fill="none" stroke="#a87c14" stroke-width="1.8"/>
        ${star(40, 64, 0.8)}${star(92, 78, 0.9)}
        ${K.gloss(62, 37, 5, 2.5, -40, 0.5)}`, { fit: 0.93 }),
    },
  };
});
})();
