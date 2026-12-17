/* Bannerfolk · evolution drawings: the Bomber tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const { eyes, gloss, line, person, SKIN } = K;
  // a little yellow spark at the end of a fuse
  const spark = (x, y, s) => `<path d="M${x} ${y - 7 * s} L${x + 2.2 * s} ${y - 2.2 * s} L${x + 7 * s} ${y} L${x + 2.2 * s} ${y + 2.2 * s} L${x} ${y + 7 * s} L${x - 2.2 * s} ${y + 2.2 * s} L${x - 7 * s} ${y} L${x - 2.2 * s} ${y - 2.2 * s} Z" fill="#ffd34d" stroke-width="2.2"/>`;
  // the heat-proof mitt the Hot potato line hands its bombs over with (hand at 50, 62)
  const MITT = `
      <path d="M33 56 C31 49 37 47 41 51 C45 55 55 55 59 51 C63 47 69 49 67 56 L63 68 H37 Z" fill="#e0653a"/>
      <path d="M44 58 V66 M50 58 V67 M56 58 V66" fill="none" stroke="#a8401f" stroke-width="2.2"/>
      <path d="M36 66 H64 V76 H36 Z" fill="#f4f1e6" stroke-width="3.5"/>`;
  // a nail with a blood-red point, from (x1, y1) out to (x2, y2)
  const nail = (x1, y1, x2, y2) => `${line(`M${x1} ${y1} L${x2} ${y2}`, '#9aa3ad', 3)}<circle cx="${x2}" cy="${y2}" r="2.6" fill="#a82a2a" stroke-width="1.8"/>`;
  // a glowing, burning length of fuse
  const hotFuse = d => `${line(d, '#e8542a', 3.2)}<path d="${d}" fill="none" stroke="#ffcf5a" stroke-width="1.2"/>`;
  // one curved shoulder plate (lame) of the Shrapnel's armour, left end at x, top near y - 3, bottom at y + 12
  const lame = (x, y) => `<path d="M${x} ${y + 6} C${x + 5} ${y - 2} ${x + 18} ${y - 3} ${x + 27} ${y + 1} L${x + 26} ${y + 8} C${x + 18} ${y + 4} ${x + 8} ${y + 6} ${x + 2} ${y + 12} Z" fill="#6e7686" no-shade="1" stroke-width="3"/>
      <circle cx="${x + 16}" cy="${y + 4}" r="1.8" fill="#c4cad4" stroke-width="1.4"/>`;
  return {

  // Hot potato: the bomber in heat-proof kit, welder's visor hinged up on its straps, grinning, steaming, rust apron.
  // Hands over a red-hot bomb in an oven mitt.
  bomber_potato: {
    body: K.svg(`${person(SKIN, '#b8582c')}
      <path d="M32 72 C42 75 62 75 72 72 L72 91 L32 91 Z" fill="#d99a52" stroke-width="3"/>
      <path d="M44 76 V90 M60 76 V90" fill="none" stroke="#a8682e" stroke-width="2.2"/>
      <path d="M24 46 C24 26 38 16 52 16 C66 16 80 26 80 46 C66 40 38 40 24 46 Z" fill="#3a3c47"/>
      <path d="M24 46 C38 40 66 40 80 46" fill="none" stroke="#8a8d99" stroke-width="3"/>
      ${line('M26 38 C23 46 23 52 25 60', '#3a3c47', 3.5)}
      ${line('M78 38 C81 44 81 48 80 52', '#3a3c47', 3.5)}
      <g transform="rotate(-8 52 36)">
        <path d="M25 36 L31 6 C44 2 60 2 73 6 L79 36 C62 32 42 32 25 36 Z" fill="#5b5e6b"/>
        <path d="M37 12 C46 9 58 9 67 12 L69 25 C58 23 46 23 35 25 Z" fill="#f08a3a" stroke-width="3"/>
        ${gloss(45, 16, 3, 6, 60, 0.6)}
        <g fill="#8a8d99" stroke-width="2"><circle cx="31" cy="30" r="2.4"/><circle cx="73" cy="30" r="2.4"/></g>
      </g>
      <circle cx="26" cy="38" r="4.5" fill="#8a8d99" stroke-width="2.5"/><circle cx="78" cy="38" r="4.5" fill="#8a8d99" stroke-width="2.5"/>
      <g stroke="none" fill="#3a3c47"><circle cx="26" cy="38" r="1.4"/><circle cx="78" cy="38" r="1.4"/></g>
      <path d="M19 31 C15 25 21 21 17 15 M25 16 C21 11 26 7 23 2" fill="none" stroke="#f4f1e6" stroke-width="3" opacity=".9"/>
      ${eyes(48, 54, 16)}
      <path d="M42 62 Q55 76 68 62 Z" fill="#ffffff" stroke-width="2.8"/>
      <g stroke="none" fill="#f0703a" opacity=".55"><ellipse cx="37" cy="62" rx="5" ry="3"/><ellipse cx="74" cy="61" rx="4" ry="2.8"/></g>`, { fit: 0.93 }),
    weapon: K.svg(`
      <circle cx="50" cy="32" r="26" fill="#ffb347" stroke="none" opacity=".35"/>
      <path d="M50 14 C50 6 58 6 60 2" fill="none" stroke="#c9a26b" stroke-width="3.5"/>
      ${spark(61, 7, 0.75)}
      <path d="M43 13 H57 V20 H43 Z" fill="#3a3c47" stroke-width="3"/>
      <circle cx="50" cy="38" r="19" fill="#d8462a"/>
      <circle cx="45" cy="31" r="6" fill="#ffcf5a" stroke="none" opacity=".8"/>
      ${MITT}`),
  },

  // Chain-fuse: sealed into a steel bomb-shaped disposal helmet with an orange porthole (the potato's visor glass) and a
  // fuse of its own on top; a chain of strapped bombs across a bulky rust suit, each with its own lit fuse. Throws a
  // cluster of three iron bombs linked by one burning fuse, sparking at every joint, flame licking at the top.
  bomber_chain: {
    body: K.svg(`
      <path d="M16 64 C16 50 30 44 51 44 C72 44 86 50 86 64 L86 80 C86 89 72 92 51 92 C30 92 16 89 16 80 Z" fill="#a8401f"/>
      <path d="M26 56 V88 M76 56 V88" fill="none" stroke="#7d2e17" stroke-width="2.4"/>
      <path d="M34 70 C44 72 60 72 70 70 L70 91 L34 91 Z" fill="#d99a52" stroke-width="3"/>
      <path d="M44 72 V90 M60 72 V90" fill="none" stroke="#a8682e" stroke-width="2.2"/>
      <path d="M49 10 C49 4 56 4 58 2" fill="none" stroke="#c9a26b" stroke-width="3.5"/>
      ${spark(59, 4, 0.7)}
      <path d="M42 10 H56 V18 H42 Z" fill="#3a3c47" stroke-width="3"/>
      <circle cx="49" cy="38" r="25" fill="#4a5a6e"/>
      <path d="M27 28 C33 18 44 14 55 15" fill="none" stroke="#7d93ad" stroke-width="4"/>
      <circle cx="49" cy="40" r="17.5" fill="#f08a3a"/>
      <circle cx="49" cy="40" r="14" fill="${SKIN}"/>
      ${eyes(43, 38, 13, 3.5)}
      <path d="M42 45 Q50 54 58 45 Z" fill="#ffffff" stroke-width="2.6"/>
      <g stroke="none" fill="#f0703a" opacity=".5"><ellipse cx="38.5" cy="46" rx="3.2" ry="2"/><ellipse cx="61" cy="45.5" rx="3" ry="2"/></g>
      <circle cx="49" cy="40" r="14" fill="#bfe6f5" stroke="none" opacity=".12"/>
      ${gloss(41, 33, 2, 4.5, 40, 0.7)}
      <g fill="#3a3c47" stroke-width="2"><circle cx="49" cy="22.5" r="2.2"/><circle cx="66.5" cy="40" r="2.2"/><circle cx="31.5" cy="40" r="2.2"/><circle cx="49" cy="57.5" r="2.2"/></g>
      ${line('M20 60 C28 68 38 74 48 77 C58 80 70 83 84 82', '#c9a26b', 3)}
      ${hotFuse('M27 60 C28 56 31 55 32 53')}${hotFuse('M51 73 C52 69 55 68 56 66')}${hotFuse('M75 78 C76 74 79 73 80 71')}
      <g fill="#2a2c36" stroke-width="3"><circle cx="24" cy="65" r="7"/><circle cx="48" cy="78" r="7"/><circle cx="72" cy="83" r="7"/></g>
      <g stroke="none" fill="#ffffff" opacity=".35"><circle cx="22" cy="62" r="2"/><circle cx="46" cy="75" r="2"/><circle cx="70" cy="80" r="2"/></g>
      ${spark(33, 52, 0.45)}${spark(57, 65, 0.45)}${spark(81, 70, 0.45)}`, { fit: 0.9 }),
    weapon: K.svg(`
      ${hotFuse('M53 31 C52 23 46 21 41 24')}
      ${hotFuse('M31 20 C31 13 38 10 45 13')}
      ${hotFuse('M53 9 C53 6 55 5 57 5')}
      <path d="M57 7 C53 4 55 -1 59 -4 C59 -1 64 0 63 4 C62 7 59 8 57 7 Z" fill="#f08a3a" stroke-width="2.4"/>
      <path d="M58 5.5 C57 4 58 2 59 0.5 C60 2 61.5 3 61 4.5 Z" fill="#ffd34d" stroke="none"/>
      <path d="M48 27 H58 V33 H48 Z" fill="#1c1d22" stroke-width="2"/>
      <circle cx="53" cy="42" r="10" fill="#2a2c36"/>
      <path d="M27 17 H35 V22 H27 Z" fill="#1c1d22" stroke-width="2"/>
      <circle cx="31" cy="29" r="8" fill="#4a4c56"/>
      <path d="M49 8 H57 V13 H49 Z" fill="#1c1d22" stroke-width="2"/>
      <circle cx="53" cy="19" r="7" fill="#2a2c36"/>
      <g stroke="none" fill="#ffffff" opacity=".35"><circle cx="49" cy="38" r="2.6"/><circle cx="28" cy="26" r="2.2"/><circle cx="50" cy="16" r="1.9"/></g>
      ${spark(41, 24, 0.55)}${spark(45, 13, 0.55)}
      ${MITT}`),
  },

  // Tunneller: the sapper gone fully underground. Bursting up out of a lumpy crater to the chin, clods flying,
  // battered mud-caked miner's helmet with a dent, a headlamp beaming up and forward, round brass mole goggles. A lit
  // bomb comes up first, at the front of the mound; the sapper's dynamite is half-buried behind. Swings a muddy spade.
  bomber_tunnel: {
    body: K.svg(`
      <path d="M46 30 L68 0 L93 10 Z" fill="#fff3a8" stroke="none" opacity=".55"/>
      <path d="M8 91 C8 82 11 75 15 71 C14 64 22 61 27 65 C31 61 38 62 41 66 L62 66 C64 61 72 60 76 64 C80 60 88 63 86 70 C90 75 92 83 92 91 Z" fill="#7a5230"/>
      <ellipse cx="51" cy="72" rx="34" ry="8" fill="#3a2a1c" no-shade="1"/>
      <path d="M11 62 H17 V82 H11 Z M18 58 H24 V82 H18 Z" fill="#c8453a" stroke-width="3"/>
      <path d="M21 58 C21 52 26 50 26 46" fill="none" stroke="#c9a26b" stroke-width="3"/>
      ${person(SKIN, '#6b5440')}
      <path d="M22 46 C22 34 25 29 30 26 L35 31 L37 23 C41 20 46 18 52 18 C68 18 82 28 82 46 Z" fill="#6e6a62"/>
      <path d="M30 26 L35 31 L37 23 C41 20 46 18 52 18 C64 18 75 24 80 34 C75 32 72 37 66 34 C60 31 57 36 50 33 C44 30 40 36 34 33 C30 31 27 34 24 36 C25 31 27 28 30 26 Z" fill="#8a5a2e" stroke-width="3"/>
      <path d="M14 44 H90 V50 H14 Z" fill="#57534c" stroke-width="3.5"/>
      <circle cx="46" cy="33" r="7.5" fill="#ffd34d" stroke-width="3"/>
      <circle cx="46" cy="33" r="3.5" fill="#fff6c8" stroke="none"/>
      <path d="M22 60 H34 M81 59 C82 57 82 55 81 53" fill="none" stroke="#3a3028" stroke-width="4"/>
      <circle cx="45" cy="60" r="11" fill="#d9a441" no-shade="1" stroke-width="3"/>
      <circle cx="70" cy="60" r="11" fill="#d9a441" no-shade="1" stroke-width="3"/>
      <circle cx="45" cy="60" r="6.5" fill="#cfe9ef" stroke-width="2.5"/>
      <circle cx="70" cy="60" r="6.5" fill="#cfe9ef" stroke-width="2.5"/>
      ${eyes(46, 61, 25, 3.2)}
      <path d="M55.5 59 H59.5" fill="none" stroke="#d9a441" stroke-width="3"/>
      <path d="M51 73 Q58 79 65 73 Z" fill="#ffffff" stroke-width="2.6"/>
      <path d="M9 91 C10 86 13 82 18 82 C21 77 30 76 34 80 C39 76 48 76 52 79 C57 75 66 76 69 80 C75 78 84 80 87 84 C90 86 91 88 91 91 Z" fill="#8a5a2e"/>
      <g fill="#8a5a2e" stroke-width="2.5"><circle cx="29" cy="77" r="3.5"/><circle cx="60" cy="76" r="3"/></g>
      <g stroke="none" fill="#3a2a1c"><ellipse cx="25" cy="87" rx="3" ry="2"/><ellipse cx="50" cy="88" rx="3.5" ry="2"/><ellipse cx="66" cy="86" rx="2.4" ry="1.6"/></g>
      <path d="M80 62 C80 57 84 56 86 52" fill="none" stroke="#c9a26b" stroke-width="3"/>
      ${spark(87, 50, 0.6)}
      <path d="M75 61 H85 V67 H75 Z" fill="#3a3c47" stroke-width="3"/>
      <circle cx="80" cy="75" r="9.5" fill="#2a2c36"/>
      ${gloss(76, 71, 2.3, 4.2, -30, 0.45)}
      <g fill="#7a5230" stroke-width="2.5"><circle cx="12" cy="40" r="3.5"/><circle cx="18" cy="30" r="3"/><circle cx="10" cy="22" r="2.5"/><circle cx="89" cy="40" r="3.2"/></g>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M50 96 V40" fill="none" stroke="#1c1d22" stroke-width="9"/>
      <path d="M50 96 V40" fill="none" stroke="#8a5a36" stroke-width="4.5"/>
      <path d="M34 40 V20 C34 12 44 6 50 2 C56 6 66 12 66 20 V40 Z" fill="#9aa3ad"/>
      <path d="M34 30 C40 26 44 34 50 30 C56 26 60 34 66 30 V40 H34 Z" fill="#8a5a2e" stroke-width="3"/>
      ${gloss(42, 16, 2.5, 7, 30, 0.5)}
      <path d="M45 40 H55 V48 H45 Z" fill="#6e7686" stroke-width="3"/>`),
  },

  // Shrapnel: the grenadier gone grim. Nails bristle from the tall hat (now iron-banded, with a flaming-grenade badge), a shoulder of overlapping
  // iron plates with nails standing out of the top one, a red coat with the grenadier's white strap under a bandolier
  // of nail pouches, a plaster on the cheek, angry brows and a bigger moustache. Every nail point is blood-red.
  // Lobs an iron bomb studded with nails, dripping.
  grenadier_shrapnel: {
    body: K.svg(`
      ${person(SKIN, '#8e2424')}
      ${nail(30, 26, 15, 20)}${nail(34, 14, 23, 5)}${nail(46, 6, 42, 0)}${nail(64, 6, 70, 0)}${nail(74, 16, 85, 7)}
      <path d="M28 40 C24 16 40 2 54 2 C68 2 80 16 76 40 C62 34 42 34 28 40 Z" fill="#2a2c36"/>
      <path d="M26.5 30 C42 24 62 24 77.5 30 L76 40 C62 34 42 34 28 40 Z" fill="#9aa3ad" stroke-width="3"/>
      <g stroke="none" fill="#5a606c"><circle cx="34" cy="33" r="1.6"/><circle cx="46" cy="30" r="1.6"/><circle cx="58" cy="30" r="1.6"/><circle cx="70" cy="33" r="1.6"/></g>
      <path d="M28 40 C42 34 62 34 76 40" fill="none" stroke="#f2c14e" stroke-width="4"/>
      <path d="M48 15.5 C46.8 12.5 47.8 10.2 49 9.5 C49.4 11 50.3 11.7 51 11.7 C50.9 10 51.8 8.4 53 7.8 C53.4 9.8 54 11 55 11.6 C55.4 11.1 55.9 10.6 56.4 10.1 C57.3 12.2 56.8 14.3 56 15.5 Z" fill="#ff8a3d" no-shade="1" stroke-width="1.8"/>
      <circle cx="52" cy="19" r="4.5" fill="#f2c14e" no-shade="1" stroke-width="2.2"/>
      ${eyes(50, 54, 16)}
      <path d="M44 47 L54 50 M62 50 L71 46" fill="none" stroke-width="3"/>
      <path d="M40 66 C44 58 54 58 58 62 C62 58 72 58 78 64 C72 64 66 66 58 64 C50 66 46 66 40 66 Z" fill="#5a3a26" stroke-width="2.5"/>
      <rect x="28" y="54" width="11" height="5.5" rx="2" transform="rotate(-30 33.5 56.75)" fill="#e8d6b0" stroke-width="2"/>
      <circle cx="33.5" cy="56.75" r="1.3" fill="#c0392b" stroke="none"/>
      <path d="M72 70 L79 72 L44 91 L34 90 Z" fill="#f4f1e6" stroke-width="3"/>
      <path d="M22 71 L32 69 L80 82 L80 90 Z" fill="#3a2a22" stroke-width="3"/>
      <g fill="#9aa3ad" stroke-width="2"><rect x="44" y="73.6" width="6" height="6" rx="1.5" transform="rotate(16 47 76.6)"/><rect x="56" y="77" width="6" height="6" rx="1.5" transform="rotate(16 59 80)"/><rect x="68" y="80.4" width="6" height="6" rx="1.5" transform="rotate(16 71 83.4)"/></g>
      ${lame(5, 78)}${lame(8, 73)}
      ${nail(17, 70, 7, 63)}${nail(25, 69, 17, 61)}
      ${lame(11, 68)}`, { fit: 0.9 }),
    weapon: K.svg(`
      ${nail(50, 32, 27, 32)}${nail(50, 32, 73, 32)}${nail(50, 32, 30, 20.5)}${nail(50, 32, 70, 20.5)}${nail(50, 32, 38, 12)}${nail(50, 32, 69, 43)}
      <circle cx="50" cy="32" r="14" fill="#4a4f5a"/>
      <g stroke="none" fill="#a8b0bc"><circle cx="44" cy="37" r="1.6"/><circle cx="57" cy="29" r="1.6"/><circle cx="55" cy="39" r="1.6"/></g>
      <path d="M45 14 H55 V19 H45 Z" fill="#6e7686" stroke-width="3"/>
      <path d="M50 14 C50 7 56 6 58 2" fill="none" stroke="#c9a26b" stroke-width="3.5"/>
      <circle cx="59" cy="3" r="3.6" fill="#ffd34d" stroke-width="2"/>
      ${gloss(45, 27, 3, 5.5, -30, 0.35)}
      <path d="M73 36 C71.5 39 71.5 40.5 73 41.5 C74.5 40.5 74.5 39 73 36 Z" fill="#c0392b" stroke-width="1.8"/>`),
  },
    // ---- third steps (FO.flags.evo3) ----
    // Firecracker: the chain-fuse has gone festive. A red coat with a bandolier of paper firecrackers, a rocket
    // strapped to his head with its fuse already lit, soot on his cheeks and sparks everywhere.
    bomber_cracker: {
      body: K.svg(`
        ${person(SKIN, '#c8322c')}
        <path d="M34 38 V13 H68 V38 Z" fill="#c8322c"/>
        <path d="M34 20 H68 M34 31 H68" fill="none" stroke="#f2c14e" stroke-width="3"/>
        <path d="M30 14 L51 -5 L72 14 Z" fill="#f2c14e"/>
        ${hotFuse('M68 34 C78 32 82 24 86 16')}
        ${spark(88, 12, 0.9)}
        ${line('M30 40 C36 46 40 56 40 64', '#3a2a22', 2.5)}
        <g stroke="none" fill="#2a2228" opacity=".3"><ellipse cx="38" cy="62" rx="5" ry="3.4"/><ellipse cx="72" cy="60" rx="4" ry="3"/></g>
        <path d="M43 48 L55 51 M72 48 L62 51" fill="none" stroke-width="3"/>
        ${eyes(50, 56, 16)}
        <path d="M48 64 Q58 74 70 63 Z" fill="#ffffff" stroke-width="2.6"/>
        ${line('M22 72 C38 80 62 86 80 82', '#3a2a22', 3)}
${[[24, 70, -18], [34, 74, -14], [44, 78, -10], [54, 81, -6], [64, 82, -2], [74, 81, 4]].map(([x, y, a]) => `        <g transform="rotate(${a} ${x} ${y})"><rect x="${x - 3.5}" y="${y - 2}" width="7" height="14" rx="2" fill="#e2443a" stroke-width="2.4"/><path d="M${x - 3.5} ${y + 2} H${x + 3.5}" fill="none" stroke="#f2c14e" stroke-width="2"/><path d="M${x} ${y - 2} V${y - 6}" fill="none" stroke-width="1.8"/></g>`).join('\n')}
        ${spark(12, 30, 0.8)}${spark(92, 52, 0.6)}${spark(16, 8, 0.5)}
        ${gloss(42, 16, 2.4, 6, -10, 0.4)}`, { fit: 0.93 }),
    },
    // Minelayer: the tunneller no longer comes up empty-handed. The same lamp, cap and big gold goggles, waist-deep
    // in his own spoil heap with spiked mines sown round it and a warning sign he put up himself.
    bomber_mines: {
      body: K.svg(`
        ${line('M88 78 V50', '#8a5a36', 3)}
        <path d="M78 52 L88 34 L98 52 Z" fill="#f2c14e"/>
        <path d="M88 40 V46 M88 48.5 V49.5" fill="none" stroke-width="2.6"/>
        ${person(SKIN, '#6b4a2e')}
        <path d="M24 40 C24 22 36 12 52 12 C68 12 80 22 80 40 Z" fill="#8a5a36"/>
        <path d="M17 40 H87" fill="none" stroke="${K.INK}" stroke-width="9"/>
        <path d="M17 40 H87" fill="none" stroke="#6b4a2e" stroke-width="4"/>
        <circle cx="52" cy="25" r="7.5" fill="#ffe36b" stroke-width="3"/>
        <circle cx="52" cy="25" r="3" fill="#ffffff" stroke="none"/>
        <g fill="#bfe3f2" stroke-width="3"><circle cx="41" cy="54" r="9.5"/><circle cx="64" cy="54" r="9.5"/></g>
        <g fill="none" stroke="#d9a441" stroke-width="2.2"><circle cx="41" cy="54" r="9.5"/><circle cx="64" cy="54" r="9.5"/></g>
        <path d="M50.5 54 H54.5" fill="none" stroke-width="3"/>
        ${eyes(41, 55, 23, 3.2)}
        <path d="M46 68 Q53 73 60 68" fill="none" stroke-width="3"/>
        <path d="M2 94 C8 78 26 73 50 73 C74 73 92 78 98 94 Z" fill="#8a6a3e"/>
        <path d="M20 84 L26 80 L32 84 M62 82 L68 78 L74 82" fill="none" stroke="#6b4f32" stroke-width="2.4"/>
${[[15, 86, 7], [50, 91, 8], [84, 87, 6.5]].map(([x, y, r]) => `        <path d="M${x - r - 3} ${y} H${x + r + 3} M${x} ${y - r - 3} V${y} M${x - r * 0.9} ${y - r * 0.9} L${x + r * 0.9} ${y - r * 0.2} M${x + r * 0.9} ${y - r * 0.9} L${x - r * 0.9} ${y - r * 0.2}" fill="none" stroke-width="3.4"/><circle cx="${x}" cy="${y}" r="${r}" fill="#24252e" stroke-width="3"/><circle cx="${x}" cy="${y - 1}" r="1.8" fill="#e2443a" stroke="none"/>`).join('\n')}`, { fit: 0.93 }),
    },
    // Mortar: the grenadier has stopped throwing them. The same shako and moustache behind a stubby mortar on its
    // bipod, a finned bomb on its way down the tube, and his fingers in his ears.
    grenadier_mortar: {
      body: K.svg(`
        ${person(SKIN, '#8a2f2a')}
        <path d="M30 70 L50 88 M72 70 L52 88" fill="none" stroke="#f4f1e6" stroke-width="4"/>
        <path d="M30 40 V12 C30 6 72 6 72 12 V40 Z" fill="#24262c"/>
        <path d="M44 6 C42 -2 52 -4 54 2 C56 -2 62 0 60 6 Z" fill="#c8453a" stroke-width="2.6"/>
        <path d="M26 40 H78" fill="none" stroke="${K.INK}" stroke-width="8"/>
        <path d="M26 40 H78" fill="none" stroke="#d9a441" stroke-width="3.5"/>
        <path d="M51 16 L57 25 L51 34 L45 25 Z" fill="#d9a441" stroke-width="2.4"/>
        <path d="M42 47 L54 50 M72 47 L62 50" fill="none" stroke-width="3.2"/>
        ${eyes(49, 54, 16)}
        <path d="M40 63 C46 58 54 60 57 63 C60 60 68 58 74 63 C68 66 62 66 57 64 C52 66 46 66 40 63 Z" fill="#7a4a2a" stroke-width="2.6"/>
        <g fill="${SKIN}" stroke-width="2.6"><circle cx="25" cy="56" r="5"/><circle cx="81" cy="56" r="5"/></g>
        ${line('M58 96 L70 78 M92 96 L80 78', '#5d6372', 3)}
        <g transform="rotate(24 76 74)">
          <path d="M64 56 H88 V88 C88 93 64 93 64 88 Z" fill="#5d6372"/>
          <path d="M64 66 H88 M64 80 H88" fill="none" stroke="#8d93a3" stroke-width="2.4"/>
          <ellipse cx="76" cy="56" rx="12" ry="4.5" fill="#24262c" stroke-width="3"/>
        </g>
        <g transform="rotate(24 86 34)">
          <path d="M80 34 C80 26 92 26 92 34 L90 44 H82 Z" fill="#24252e" stroke-width="3"/>
          <path d="M82 44 L78 52 M90 44 L94 52 M86 44 V53" fill="none" stroke-width="3"/>
          <circle cx="84" cy="32" r="1.6" fill="#ffffff" stroke="none" opacity=".6"/>
        </g>
        <path d="M70 26 L64 22 M72 18 L68 12" fill="none" stroke="#f4f1e6" stroke-width="2.4"/>`, { fit: 0.93 }),
    },
    // ---- /third steps ----

  };
});
})();
