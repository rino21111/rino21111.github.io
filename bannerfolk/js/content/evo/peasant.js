/* Bannerfolk · evolution drawings: the Peasant tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const MUD = '#7a5a38', MUDD = '#5e4329', MOSS = '#6f8f3a', FIRE = '#ff8c1a', GOLD = '#ffd34d', CHAR = '#5a3a24';
  // a small flame, base at (x, y), s = size
  const flame = (x, y, s, c1, c2) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M0 0 C-8 -2 -10 -10 -5 -18 C-4 -13 -1 -12 0 -15 C0 -20 3 -24 7 -26 C5 -20 9 -16 9 -11 C10 -4 6 0 0 0 Z" fill="${c1 || FIRE}" stroke-width="${(3 / s).toFixed(1)}"/>
      <path d="M0 -3 C-4 -4 -5 -8 -2 -12 C0 -9 2 -10 2 -13 C5 -11 5 -6 4 -4 C3 -3 2 -3 0 -3 Z" fill="${c2 || GOLD}" stroke="none"/></g>`;
  // a sharpened stake, butt at (x1, y1), point at (x2, y2), w wide
  const stake = (x1, y1, x2, y2, w) => {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy * w / 2, ny = ux * w / 2;
    const bx = x2 - ux * w * 1.6, by = y2 - uy * w * 1.6, f = v => v.toFixed(1);
    return `<path d="M${f(x1 + nx)} ${f(y1 + ny)} L${f(bx + nx)} ${f(by + ny)} L${f(x2)} ${f(y2)} L${f(bx - nx)} ${f(by - ny)} L${f(x1 - nx)} ${f(y1 - ny)} Z" fill="#c9a26b" stroke-width="3"/>` +
      `<path d="M${f(bx + nx * 0.9)} ${f(by + ny * 0.9)} L${f(x2)} ${f(y2)} L${f(bx - nx * 0.9)} ${f(by - ny * 0.9)} Z" fill="#e8cf9c" stroke="none"/>`;
  };
  return {

  // ---- A: fire ------------------------------------------------------------------------------------------------
  // Torchbearer: the same lad, now the village's fire-carrier. A leather quiver of spare torches on his back pokes up
  // over his left shoulder, each one alight. The straw hat is toasted flat, its crown burnt open and puffing smoke, its
  // brim charred ragged. A dark leather jerkin with a strap across it and a hot buckle, embers on it, soot on the cheek,
  // and the torch's glow as a hard orange rim down his right side.
  peasant_torch: {
    body: K.svg(`
      ${K.line('M30 74 L12 26', '#8a5a36', 4)}
      ${K.line('M36 70 L26 16', '#8a5a36', 4)}
      <path d="M8 27 L16 24 L18 30 L10 33 Z" fill="#c9a26b" stroke-width="2.5"/>
      <path d="M22 17 L30 15.5 L31 22 L23 23.5 Z" fill="#c9a26b" stroke-width="2.5"/>
      ${flame(13, 26, 0.6)}${flame(26.5, 16, 0.68)}
      <path d="M10 48 L22 43 L34 74 L22 79 Z" fill="#6b3a1e"/>
      <path d="M10 48 L22 43 L24 48 L12 53 Z" fill="#4a2a18" stroke-width="3"/>
      ${K.person(K.SKIN, '#7a4426')}
      <path d="M22.5 82 C36 87 66 87 79.5 82 C78 89 68 91 51 91 C34 91 24 89 22.5 82 Z" fill="#4a78bf" no-shade="1"/>
      ${K.line('M23 71 C34 78 46 84 58 90', '#3e2214', 3.5)}
      <rect x="35" y="74" width="9" height="9" rx="1.5" transform="rotate(30 39.5 78.5)" fill="${GOLD}" stroke-width="2.5"/>
      <rect x="37.5" y="76.5" width="4" height="4" transform="rotate(30 39.5 78.5)" fill="${FIRE}" stroke="none"/>
      <g stroke="none"><circle cx="66" cy="79" r="1.8" fill="${FIRE}"/><circle cx="71" cy="85" r="1.4" fill="${GOLD}"/><circle cx="58" cy="78" r="1.2" fill="${GOLD}"/></g>
      <path d="M74 46 C77 50 77.6 55 77.6 61 L77.6 78 C77.6 81 76.8 83.5 75 86" fill="none" stroke="${FIRE}" stroke-width="3.2"/>
      <path d="M30 34 C30 24 32 18 41 16.5 L45 21 L49 15.5 L54 20 L58 15.5 L61 19.5 C69 19 72 25 72 34 Z" fill="#c99a3c"/>
      <path d="M41 16.5 L45 21 L49 15.5 L54 20 L58 15.5 L61 19.5" fill="none" stroke="${CHAR}" stroke-width="2.5"/>
      <g fill="#b9b9c0" stroke-width="2.2"><circle cx="56" cy="11" r="3"/><circle cx="61" cy="5.5" r="3.6"/><circle cx="68.5" cy="3.5" r="2.8"/></g>
      <path d="M8 41 C14 35 22 33 30 32 C44 36 58 36 72 32 C80 33 88 35 94 41 L84 45 L79 40 L74 47 L58 47 L53 41 L48 48 L30 46 L25 40 L20 45 Z" fill="${CHAR}"/>
      <path d="M12 39 C18 35 24 34 30 33 C44 37 58 37 72 33 C80 34 86 36 90 39 L84 41 L79 36 L73 43 L58 43 L53 37 L48 44 L31 42 L25 36 L19 41 Z" fill="#c99a3c" stroke="none" no-shade="1"/>
      ${K.line('M30 31 C42 35.5 60 35.5 72 31', CHAR, 3)}
      <g stroke="none" fill="${FIRE}"><circle cx="38" cy="33.5" r="1.6"/><circle cx="62" cy="34" r="1.4"/></g>
      <g stroke="none" fill="#3a2a22"><circle cx="37" cy="61" r="1.5"/><circle cx="41.5" cy="63.5" r="1.3"/><circle cx="36" cy="66" r="1.1"/><circle cx="58" cy="60" r="1.1"/></g>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="72" cy="61" rx="3.6" ry="2.6"/></g>
      ${K.eyes(50, 54, 16)}
      <path d="M51 62 Q59 69 67 62" fill="none" stroke-width="3"/>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M50 96 V36" fill="none" stroke="${K.INK}" stroke-width="10"/>
      <path d="M50 96 V36" fill="none" stroke="#8a5a36" stroke-width="5"/>
      <path d="M40 30 H60 L58 44 H42 Z" fill="#c9a26b" stroke-width="3"/>
      <path d="M41 36 H59" fill="none" stroke="#8a6a4a" stroke-width="2"/>
      <path d="M50 32 C34 30 28 20 34 6 C37 13 41 15 43 11 C43 5 47 1 54 -1 C51 7 56 12 61 8 C69 16 67 30 50 32 Z" fill="${FIRE}"/>
      <path d="M50 30 C42 29 39 23 43 16 C45 20 49 20 49 14 C54 18 58 22 56 26 C55 29 53 30 50 30 Z" fill="${GOLD}" stroke="none"/>`),
  },

  // Arsonist: the hat has burnt down to its brim and he is crowned in flame. Sooty all over, charcoal overalls glowing at
  // the seams, a big amber oil flask on his hip, flames licking up behind him. The pitchfork is back, its tines red-hot.
  peasant_arson: {
    body: K.svg(`
      ${flame(9, 92, 0.95)}
      ${K.person('#e8bc92', '#3c3a44')}
      <path d="M38 73 V90 M64 73 V90" fill="none" stroke="${FIRE}" stroke-width="2.5"/>
      <path d="M22 72 C36 78 66 78 80 72" fill="none" stroke="${FIRE}" stroke-width="2.5"/>
      <path d="M16 79 C16 76 18 75 20.5 75 L21.5 75 C24 75 26 76 26 79 L26 85 C26 87.5 24.5 88.5 21 88.5 C17.5 88.5 16 87.5 16 85 Z" fill="#e0a030"/>
      <rect x="18" y="70" width="6" height="5.5" rx="1.5" fill="#c9a26b" stroke-width="2.5"/>
      <path d="M18.5 78.5 V84.5" fill="none" stroke="#fff3c0" stroke-width="2" opacity=".7"/>
      ${flame(33, 95, 0.62)}${flame(71, 95, 0.5)}
      <path d="M22 50 C16 36 18 24 26 16 C26 24 30 28 34 26 C32 16 36 6 46 1 C44 11 48 17 54 17 C56 9 62 4 70 2 C66 12 70 20 76 22 C82 28 84 40 80 50 C68 44 34 44 22 50 Z" fill="#ff6a1a"/>
      <path d="M32 44 C28 36 30 30 34 26 C36 32 40 32 42 28 C42 20 46 14 52 12 C51 20 56 24 60 22 C62 16 66 14 70 12 C68 20 72 26 74 30 C76 36 74 42 72 44 Z" fill="${GOLD}" stroke="none"/>
      <path d="M8 48 L14 44 L12 40 L20 41 L26 37 C42 42 62 42 76 37 L82 40 L88 39 L88 44 L94 47 C78 53 24 53 8 48 Z" fill="#4a3426"/>
      <path d="M14 47 C30 51 72 51 88 46" fill="none" stroke="${FIRE}" stroke-width="2"/>
      <g stroke="none" fill="#2a2228" opacity=".3"><ellipse cx="36" cy="64" rx="6" ry="4"/><ellipse cx="72" cy="56" rx="4" ry="3"/></g>
      <path d="M43 52 L54 54 M61 54 L70 51" fill="none" stroke-width="3"/>
      ${K.eyes(50, 59, 15, 3.8)}
      <path d="M46 66 Q58 77 72 64 Z" fill="#ffffff" stroke-width="2.8"/>
      <path d="M52 67 L53 71 M59 68 V72 M66 67 L65 70" fill="none" stroke-width="1.6"/>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M50 96 V34" fill="none" stroke="${K.INK}" stroke-width="10"/>
      <path d="M50 96 V34" fill="none" stroke="#4a3426" stroke-width="5"/>
      <path d="M32 12 V30 Q32 36 50 36 Q68 36 68 30 V12 M50 12 V36" fill="none" stroke="${K.INK}" stroke-width="9"/>
      <path d="M32 12 V30 Q32 36 50 36 Q68 36 68 30 V12 M50 12 V36" fill="none" stroke="#c9ced8" stroke-width="4"/>
      <path d="M32 12 V20 M50 12 V20 M68 12 V20" fill="none" stroke="${FIRE}" stroke-width="4"/>
      <path d="M32 12 V15 M50 12 V15 M68 12 V15" fill="none" stroke="${GOLD}" stroke-width="4"/>
      ${flame(32, 12, 0.55)}${flame(50, 11, 0.7)}${flame(68, 12, 0.55)}`),
  },

  // ---- B: mud -------------------------------------------------------------------------------------------------
  // Mudlark: a quick river-mud scavenger, leaning into a run. A floppy straw hat splashed brown, a mossy scarf streaming
  // back, mud kicked up behind him, overalls caked below the knee and a mud smear across the cheek. A mud hoe.
  peasant_mudlark: {
    body: K.svg(`
      <g fill="${MUD}" stroke-width="2.5">
        <path d="M22 86 C16 82 9 80 5 82 C2 84 3 89 7 89 C11 89 16 88 22 86 Z"/>
        <path d="M20 76 C15 72 10 69 6 70 C3 71 3 75 6 76 C10 77 15 77 20 76 Z"/>
        <path d="M24 92 C20 92 16 93 13 95 C12 97 15 98 17 97 C19 96 22 94 24 92 Z"/>
      </g>
      <g transform="rotate(7 50 90)">
      <path d="M28 64 C20 60 12 64 4 58 C8 66 4 70 0 74 C10 74 18 72 28 72 Z" fill="${MOSS}"/>
      <path d="M8 66 L14 67" fill="none" stroke="#4e6a28" stroke-width="2"/>
      ${K.person(K.SKIN, '#5b8fd6')}
      <path d="M40 74 V90 M62 74 V90" fill="none" stroke-width="3"/>
      <g stroke-width="2" fill="#f2c14e"><circle cx="40" cy="77" r="2.6"/><circle cx="62" cy="77" r="2.6"/></g>
      <path d="M22 82 C36 86 66 86 80 82 L80 84 C80 88 76 90 72 90.5 C72 94 66 94 66 90.8 C58 91.3 50 91.3 44 91 C44 95 37 95 37 90.5 C30 90 24 88 22 84 Z" fill="${MUD}"/>
      <path d="M28 85 Q30 87 33 86" fill="none" stroke="${MUDD}" stroke-width="2"/>
      <path d="M30 26 C30 14 40 9 51 9 C62 9 72 14 72 28 Z" fill="#e6c766"/>
      <path d="M6 54 C8 40 22 30 30 28 C44 32 60 32 72 28 C84 30 94 40 96 52 C90 48 84 42 74 40 C58 44 42 44 28 40 C18 42 12 48 6 54 Z" fill="#f0cf6b"/>
      ${K.line('M30 28 C44 32 60 32 72 28', '#7d6a3c', 3)}
      <g stroke="none" fill="${MUD}"><path d="M8 50 Q12 44 16 47 Q18 52 14 54 Q10 56 8 50 Z"/><path d="M86 44 Q92 44 92 49 Q90 53 86 51 Z"/><circle cx="60" cy="18" r="3"/><circle cx="48" cy="14" r="1.8"/></g>
      <path d="M28 58 L26 55 L30 55.5 C31 52 35 51 37 53.5 L40 51 L40 55 C43 55 45 58 42 60.5 L45 62 L41 63 C40 64.5 39 64.5 38 64 L38 69 C38 71 35.5 71 35.5 69 L35.5 64.5 C33 65 31 64 30.5 62 L27 63 L29 60.5 Z" fill="${MUD}" stroke="none"/><g fill="${MUD}" stroke="none"><circle cx="45" cy="66" r="1.4"/><circle cx="26" cy="51" r="1.2"/></g>
      ${K.eyes(50, 53, 16)}
      <path d="M51 61 Q59 70 68 61 Z" fill="#ffffff" stroke-width="2.6"/>
      </g>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M50 96 V20" fill="none" stroke="${K.INK}" stroke-width="10"/>
      <path d="M50 96 V20" fill="none" stroke="#9a6a3a" stroke-width="5"/>
      <path d="M46 12 L56 10 L82 30 L74 40 Z" fill="#9aa3ad"/>
      <path d="M70 30 C66 38 72 44 78 40 C84 42 88 36 84 32 C80 28 74 28 70 30 Z" fill="${MUD}"/>
      <path d="M76 42 Q76 48 79 46" fill="none" stroke="${MUD}" stroke-width="3"/>`),
  },

  // Bog-man: the mud has taken him over. A big dripping mound sitting in its own spreading puddle, moss on the shoulders,
  // two pale eyes, the peasant's grin, a scrap of blue overall with its yellow button, the rotten straw hat, and tall
  // cattails growing out of his back.
  peasant_bogman: {
    body: K.svg(`
      <ellipse cx="50" cy="89" rx="42" ry="5.5" fill="${MUDD}" stroke-width="3" no-shade="1"/>
      <g fill="#8a6d48" stroke-width="2"><circle cx="16" cy="89" r="2"/><circle cx="86" cy="88" r="2.6"/></g>
      ${K.line('M22 46 C18 34 14 22 6 12', '#557d36', 2.5)}
      ${K.line('M28 40 C28 28 30 18 30 6', '#557d36', 2.5)}
      ${K.line('M18 50 C14 46 11 43 8 40', '#557d36', 2.5)}
      <g fill="#6b4a2e" stroke-width="2.5">
        <rect x="-3" y="-7" width="6" height="15" rx="3" transform="translate(9 17) rotate(-36)"/>
        <rect x="-3" y="-7" width="6" height="15" rx="3" transform="translate(30 12) rotate(0)"/>
        <rect x="-3" y="-7" width="6" height="14" rx="3" transform="translate(10 36) rotate(-50)"/>
      </g>
      <path d="M14 64 C12 42 28 28 52 28 C76 28 90 42 88 64 L88 80 C88 87 84 90 79 89 C77 95 70 95 68 89 C62 92 56 93 50 90 C44 95 36 94 33 89 C26 92 14 88 14 80 Z" fill="${MUD}"/>
      <path d="M16 54 C18 42 28 34 40 32 C38 38 32 40 30 46 C26 44 22 50 16 54 Z" fill="${MOSS}" stroke-width="3"/>
      <path d="M86 56 C84 46 78 38 70 34 C72 40 76 42 76 48 C80 48 82 52 86 56 Z" fill="${MOSS}" stroke-width="3"/>
      <path d="M26 74 C36 70 48 72 54 77 L52 90 C44 92 34 92 28 90 Z" fill="#4a78bf" stroke-width="3"/>
      <circle cx="40" cy="80" r="3" fill="#f2c14e" stroke-width="2"/>
      <path d="M26 73 Q30 69 34 72 Q38 69 42 72 Q48 70 54 76" fill="none" stroke="${MUDD}" stroke-width="2.5"/>
      <path d="M72 70 Q74 78 72 82 M20 64 Q18 70 20 74" fill="none" stroke="${MUDD}" stroke-width="2.5"/>
      <path d="M32 30 C32 20 40 16 51 16 C62 16 70 20 70 32 Z" fill="#b89a4a"/>
      <path d="M12 42 C16 34 26 30 32 30 C44 34 58 34 70 30 C78 30 88 34 92 40 C86 42 80 38 72 38 C58 42 42 42 30 38 C22 38 16 42 12 42 Z" fill="#c9ab55"/>
      ${K.line('M32 29 C44 33 58 33 70 29', '#8a6d3a', 2.5)}
      <path d="M14 41 Q14 47 16 46 M88 40 Q88 46 90 44" fill="none" stroke="${MUD}" stroke-width="2.5"/>
      <ellipse cx="52" cy="54" rx="7" ry="7.5" fill="#f2ead0" stroke-width="3"/>
      <ellipse cx="72" cy="53" rx="6" ry="7" fill="#f2ead0" stroke-width="3"/>
      ${K.eye(54, 55, 3.6)}${K.eye(73, 54, 3.4)}
      ${K.lid(52, 54, 7, 7.5, MUD)}${K.lid(72, 53, 6, 7, MUD)}
      <path d="M50 67 Q61 76 74 66" fill="none" stroke-width="3.5"/>
      <path d="M58 70 Q58 76 60 74" fill="none" stroke="${MUDD}" stroke-width="2"/>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M50 96 L50 64 C48 50 44 40 46 26 C42 22 40 14 44 8 C50 4 58 6 60 12 C62 20 58 26 56 30 C56 44 54 54 54 64 L54 96 Z" fill="#5a3e28"/>
      <path d="M44 12 C48 8 56 8 58 14 C54 18 48 18 44 12 Z" fill="${MOSS}" stroke-width="2.5"/>
      <path d="M48 30 Q46 36 48 40 M55 40 Q57 46 55 50" fill="none" stroke="#3e2a1a" stroke-width="2"/>
      <path d="M56 22 Q60 30 58 34" fill="none" stroke="${MUD}" stroke-width="3"/>`),
  },

  // ---- C: building ----------------------------------------------------------------------------------------------
  // Engineer: the builder made a sapper. A pack frame of sharpened barricade stakes rising behind him, a thorny vine wound
  // round their feet, a teal work coat with a dark collar, the hard hat with a ridge and goggles. Swaps the hammer for a spade.
  builder_engineer: {
    body: K.svg(`
      ${stake(30, 78, 4, 6, 8)}
      ${stake(36, 74, 20, 1, 8)}
      ${stake(26, 82, -2, 26, 8)}
      <path d="M20 56 L34 54 L36 82 L22 84 Z" fill="#6b4a2e" stroke-width="3"/>
      ${K.line('M8 52 C16 46 26 50 30 44 C34 38 22 36 16 40 C10 44 14 56 24 58 C32 60 36 54 34 50', '#557d36', 4)}
      <g fill="#f2ead0" stroke-width="2.2"><path d="M7 50 L1 46 L6 56 Z"/><path d="M14 40 L9 32 L20 37 Z"/><path d="M30 42 L39 38 L34 48 Z"/><path d="M21 59 L19 67 L28 60 Z"/><path d="M20 47 L13 50 L20 52 Z"/></g>
      <path d="${K.BODY}" fill="${K.SKIN}"/>
      <path d="M22 66 C36 72 66 72 80 66 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#3f8a8e"/>
      <path d="M36 69 C42 73 60 73 66 69 L68 73 C60 77 42 77 34 73 Z" fill="#245256" stroke-width="3"/>
      <path d="M40 74 C44 76 58 76 62 74 L61 91 L41 91 Z" fill="#c9a26b" stroke-width="3"/>
      <path d="M45 80 H57 V87 H45 Z" fill="none" stroke-width="2"/>
      <path d="M22 78 C36 84 66 84 80 78" fill="none" stroke="${K.INK}" stroke-width="8"/>
      <path d="M22 78 C36 84 66 84 80 78" fill="none" stroke="#6b4a2e" stroke-width="3.5"/>
      <path d="M24 40 C24 22 36 10 52 10 C68 10 80 22 80 38 L92 40 C92 45 86 46 80 44 C62 40 40 40 24 40 Z" fill="#f2c14e"/>
      <path d="M45 11 C45 5 59 5 59 11 L59 39 L45 39 Z" fill="#e6a82e" stroke-width="3"/>
      <path d="M26 32 C40 29 64 29 80 33" fill="none" stroke="${K.INK}" stroke-width="7"/>
      <path d="M26 32 C40 29 64 29 80 33" fill="none" stroke="#6b4a2e" stroke-width="3"/>
      <circle cx="55" cy="29" r="6.5" fill="#9fd6f2" stroke-width="3"/>
      <circle cx="68.5" cy="30" r="6" fill="#9fd6f2" stroke-width="3"/>
      ${K.gloss(53, 27, 2.4, 1.4)}${K.gloss(66.5, 28, 2.2, 1.3)}
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="60" rx="4.5" ry="2.8"/><ellipse cx="74" cy="59" rx="4" ry="2.8"/></g>
      ${K.eyes(50, 52, 16)}
      ${K.smile(53, 60, 13)}`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M50 96 V36" fill="none" stroke="${K.INK}" stroke-width="10"/>
      <path d="M50 96 V36" fill="none" stroke="#9a6a3a" stroke-width="5"/>
      <path d="M38 40 V20 Q38 8 50 2 Q62 8 62 20 V40 Z" fill="#9aa3ad"/>
      <path d="M44 34 V20 Q44 13 49 9" fill="none" stroke="#ffffff" stroke-width="2.5" opacity=".6"/>
      <path d="M50 46 C58 50 58 56 50 60 C42 64 42 70 50 74" fill="none" stroke="${K.INK}" stroke-width="7"/>
      <path d="M50 46 C58 50 58 56 50 60 C42 64 42 70 50 74" fill="none" stroke="#557d36" stroke-width="3"/>
      <g fill="#f2ead0" stroke-width="2"><path d="M55 51 L63 48 L57 56 Z"/><path d="M45 65 L37 62 L44 69 Z"/></g>`),
  },
    // ---- third steps (FO.flags.evo3) ----
  // Wicker man: the arsonist has built himself into his own bonfire. A woven wicker body on a cross-pole with
  // straw at the ends, a bound sheaf for a head with his eyes inside it, and the fire already at his feet.
  peasant_wicker: {
    body: K.svg(`
      <clipPath id="peWk"><path d="${K.BODY}"/></clipPath>
      ${K.line('M3 54 H97', '#8a6a3e', 5)}
      <g fill="#e8c860" stroke-width="2.4"><path d="M6 54 L-2 44 L3 54 L-3 58 L4 60 L0 68 L10 58 Z"/><path d="M94 54 L102 44 L97 54 L103 58 L96 60 L100 68 L90 58 Z"/></g>
      <path d="${K.BODY}" fill="#c9a055"/>
      <g clip-path="url(#peWk)" fill="none" stroke="#8a6a3e" stroke-width="2.4">
        <path d="M10 60 L50 100 M22 44 L72 96 M38 36 L88 88 M56 36 L96 76 M72 36 L100 62"/>
        <path d="M90 60 L50 100 M78 44 L28 96 M62 36 L12 88 M44 36 L4 76 M28 36 L0 62"/>
      </g>
      <path d="${K.BODY}" fill="none"/>
      <path d="M34 54 C34 46 44 42 55 42 C66 42 74 46 74 54 C74 62 66 66 55 66 C44 66 34 62 34 54 Z" fill="#3a2a1c"/>
      <ellipse cx="47" cy="54" rx="6" ry="6.5" fill="#f2ead0" stroke-width="2.5"/><ellipse cx="63" cy="54" rx="6" ry="6.5" fill="#f2ead0" stroke-width="2.5"/>
      ${K.eye(48, 55, 3.2)}${K.eye(64, 55, 3.2)}
      ${K.lid(47, 54, 6, 6.5, '#c9a055')}${K.lid(63, 54, 6, 6.5, '#c9a055')}
      <path d="M36 40 L30 12 L40 24 L44 5 L50 21 L56 3 L60 21 L68 8 L66 25 L74 16 L70 40 C60 34 46 34 36 40 Z" fill="#e8c860"/>
      <path d="M44 10 L46 30 M56 8 L55 30 M66 14 L63 32" fill="none" stroke="#b8963a" stroke-width="2"/>
      ${K.line('M35 36 C46 40 60 40 71 36', '#8a6a3e', 3)}
      ${K.line('M22 72 C36 78 66 78 80 72', '#8a6a3e', 3)}
      ${flame(18, 95, 0.75)}${flame(50, 97, 0.55)}${flame(80, 95, 0.65)}`, { fit: 0.93 }),
  },
  // Mud-slinger: the bog-man has found his aim. The same mud body, moss and straw hat, with one arm up whirling a
  // sling, a ball of mud in it, more heaped at his feet and a splat on his hat.
  peasant_slinger: {
    body: K.svg(`
      <ellipse cx="50" cy="89" rx="42" ry="5.5" fill="${MUDD}" stroke-width="3" no-shade="1"/>
      ${K.line('M84 58 C94 50 95 38 89 27', MUD, 7)}
      ${K.line('M89 27 C86 10 64 2 50 12', '#c9ab55', 2)}
      <circle cx="46" cy="13" r="8" fill="${MUDD}" stroke-width="3"/>
      <path d="M42 20 Q41 26 43 25 M50 21 Q50 25 52 24" fill="none" stroke="${MUDD}" stroke-width="2.5"/>
      <path d="M14 64 C12 42 28 28 52 28 C76 28 90 42 88 64 L88 80 C88 87 84 90 79 89 C77 95 70 95 68 89 C62 92 56 93 50 90 C44 95 36 94 33 89 C26 92 14 88 14 80 Z" fill="${MUD}"/>
      <path d="M16 54 C18 42 28 34 40 32 C38 38 32 40 30 46 C26 44 22 50 16 54 Z" fill="${MOSS}" stroke-width="3"/>
      <path d="M26 74 C36 70 48 72 54 77 L52 90 C44 92 34 92 28 90 Z" fill="#4a78bf" stroke-width="3"/>
      <path d="M72 70 Q74 78 72 82 M20 64 Q18 70 20 74" fill="none" stroke="${MUDD}" stroke-width="2.5"/>
      <g transform="rotate(-9 52 30)">
        <path d="M32 30 C32 20 40 16 51 16 C62 16 70 20 70 32 Z" fill="#b89a4a"/>
        <path d="M12 42 C16 34 26 30 32 30 C44 34 58 34 70 30 C78 30 88 34 92 40 C86 42 80 38 72 38 C58 42 42 42 30 38 C22 38 16 42 12 42 Z" fill="#c9ab55"/>
        ${K.line('M32 29 C44 33 58 33 70 29', '#8a6d3a', 2.5)}
        <path d="M54 18 C50 20 50 25 54 25 C56 28 61 27 60 23 C63 21 60 17 57 19 Z" fill="${MUDD}" stroke-width="2.2"/>
      </g>
      <ellipse cx="52" cy="54" rx="7" ry="7.5" fill="#f2ead0" stroke-width="3"/>
      <ellipse cx="72" cy="53" rx="6" ry="7" fill="#f2ead0" stroke-width="3"/>
      ${K.eye(54, 54, 3.6)}${K.eye(73, 53, 3.4)}
      ${K.lid(52, 54, 7, 7.5, MUD)}${K.lid(72, 53, 6, 7, MUD)}
      <path d="M44 45 L58 48 M80 45 L68 48" fill="none" stroke-width="3"/>
      <path d="M50 66 Q61 77 74 65 Z" fill="#f2ead0" stroke-width="3"/>
      <g fill="${MUDD}" stroke-width="2.6"><circle cx="8" cy="86" r="6"/><circle cx="19" cy="88" r="5.5"/><circle cx="13" cy="79" r="5.5"/></g>
      <g stroke="none" fill="${MUDD}"><circle cx="30" cy="8" r="2"/><circle cx="64" cy="6" r="1.6"/><circle cx="24" cy="18" r="1.4"/></g>`, { fit: 0.93 }),
    weapon: null,
  },
  // Garrison: the engineer has finished the wall and stayed on it. The same yellow helmet, now banded in red,
  // looking over a palisade of pointed stakes with a stone in his raised hand and more stacked on the rail.
  builder_garrison: {
    body: K.svg(`
      ${K.line('M80 60 C91 52 93 40 89 30', K.SKIN, 7)}
      <path d="M80 24 L88 16 L97 20 L98 30 L90 35 L81 32 Z" fill="#9aa0ab"/>
      <path d="M86 22 L92 26 L90 31" fill="none" stroke="#6f7480" stroke-width="2"/>
      <path d="${K.BODY}" fill="${K.SKIN}"/>
      <path d="M22 66 C36 72 66 72 80 66 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#3f8a8e"/>
      <path d="M24 40 C24 22 36 10 52 10 C68 10 80 22 80 38 L92 40 C92 45 86 46 80 44 C62 40 40 40 24 40 Z" fill="#f2c14e"/>
      <path d="M45 11 C45 5 59 5 59 11 L59 39 L45 39 Z" fill="#e6a82e" stroke-width="3"/>
      <path d="M26 32 C40 29 64 29 80 33" fill="none" stroke="${K.INK}" stroke-width="8"/>
      <path d="M26 32 C40 29 64 29 80 33" fill="none" stroke="#c8453a" stroke-width="4"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="60" rx="4.5" ry="2.8"/><ellipse cx="74" cy="59" rx="4" ry="2.8"/></g>
      <path d="M43 46 L55 49 M72 46 L62 49" fill="none" stroke-width="3"/>
      ${K.eyes(50, 53, 16)}
      <path d="M52 60 Q60 67 68 59 Z" fill="#ffffff" stroke-width="2.6"/>
${[2, 18, 34, 50, 66, 82].map((x, i) => `      <path d="M${x} 97 V72 L${x + 8} 63 L${x + 16} 72 V97 Z" fill="${i % 2 ? '#96683a' : '#a8763e'}" stroke-width="3"/>`).join('\n')}
      ${K.line('M2 84 H98', '#6b4a2e', 4)}
      <g stroke="none" fill="#3a2a1c"><circle cx="10" cy="84" r="1.4"/><circle cx="26" cy="84" r="1.4"/><circle cx="42" cy="84" r="1.4"/><circle cx="58" cy="84" r="1.4"/><circle cx="74" cy="84" r="1.4"/><circle cx="90" cy="84" r="1.4"/></g>
      <g fill="#9aa0ab" stroke-width="2.6"><circle cx="10" cy="62" r="6"/><circle cx="20" cy="66" r="5"/></g>`, { fit: 0.93 }),
    weapon: null,
  },
    // ---- /third steps ----
  };
});
})();
