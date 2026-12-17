/* Bannerfolk · evolution drawings: the Pikeman tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
// an arrow stuck point-first at (tx, ty), its shaft running out to (ex, ey) where the fletching sits
const arrow = (tx, ty, ex, ey) => {
  const L = Math.hypot(ex - tx, ey - ty), ux = (ex - tx) / L, uy = (ey - ty) / L, px = -uy, py = ux;
  const P = (a, b) => `${(ex + ux * a + px * b).toFixed(1)} ${(ey + uy * a + py * b).toFixed(1)}`;
  return `${K.line(`M${tx} ${ty} L${ex} ${ey}`, '#9a6a3a', 2.6)}` +
    `<path d="M${P(0, 0)} L${P(1.5, 4)} L${P(-6, 4)} L${P(-7, 0)} Z M${P(0, 0)} L${P(1.5, -4)} L${P(-6, -4)} L${P(-7, 0)} Z" fill="#f4f1e6" stroke-width="2.2" no-shade="1"/>`;
};
// a lead teardrop hanging on a cord of length len from the net's hem at (x, y)
const drop = (x, y, len) => { const t = y + len;
  return `<path d="M${x} ${y} V${t}" fill="none" stroke="#7d776b" stroke-width="1.8"/>` +
    `<path d="M${x} ${t} C${x + 3} ${t + 2.5} ${x + 3.3} ${t + 5.5} ${x} ${t + 6} C${x - 3.3} ${t + 5.5} ${x - 3} ${t + 2.5} ${x} ${t} Z" fill="#5d6372" stroke-width="2" no-shade="1"/>`; };
return {
  // Halberdier: the pikeman in his best kit. A polished breastplate over the ochre jacket, a tall steel comb with a
  // big red plume streaming back, the brim swept up hard, a puffed slashed sleeve, a set jaw. The halberd's axe
  // chops a charger off its feet.
  pike_halberd: {
    body: K.svg(`
      <path d="M46 13 C38 -3 16 -4 2 7 C9 9 13 12 15 15 C9 16 5 20 3 25 C12 21 21 22 27 28 C32 21 39 16 46 13 Z" fill="#e2574c"/>
      <path d="M10 9 C20 9 28 13 34 19 M8 22 C16 21 23 23 28 26" fill="none" stroke="#b83a30" stroke-width="2.2"/>
      <path d="${K.BODY}" fill="${K.SKIN}"/>
      <path d="M22 70 C36 76 66 76 80 70 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#c9ced8"/>
      ${K.line('M22 70 C36 76 66 76 80 70', '#f2c14e', 3)}
      <path d="M51 76 V90" fill="none" stroke="#8d93a3" stroke-width="2.5"/>
      <g stroke="none" fill="#6f7584"><circle cx="30" cy="80" r="1.8"/><circle cx="72" cy="80" r="1.8"/></g>
      ${K.gloss(38, 81, 5, 2.4, -20, 0.6)}
      <path d="M12 66 C10 55 24 52 30 60 C35 66 34 76 28 80 C20 85 12 77 12 66 Z" fill="#c8453a"/>
      <clipPath id="phSl"><path d="M12 66 C10 55 24 52 30 60 C35 66 34 76 28 80 C20 85 12 77 12 66 Z"/></clipPath>
      <g clip-path="url(#phSl)"><path d="M17.5 50 H25.5 L27.5 90 H19.5 Z" fill="#f2c14e" stroke-width="2.4" no-shade="1"/></g>
      <path d="M12 66 C10 55 24 52 30 60 C35 66 34 76 28 80 C20 85 12 77 12 66 Z" fill="none" stroke-width="3.5"/>
      <path d="M36 25 C36 -6 66 -8 72 22 C62 13 46 14 36 25 Z" fill="#c9ced8"/>
      <path d="M6 33 C15 40 23 39 27 35 C27 19 38 11 52 11 C66 11 77 19 77 35 C81 39 89 40 96 32 C91 46 70 49 52 49 C34 49 12 47 6 33 Z" fill="#c9ced8"/>
      <path d="M27 35 C40 39.5 64 39.5 77 35" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#f2c14e"><circle cx="38" cy="43" r="1.9"/><circle cx="52" cy="44.5" r="1.9"/><circle cx="66" cy="43" r="1.9"/></g>
      ${K.gloss(38, 24, 7, 3.5, -40, 0.6)}
            <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="38" cy="63" rx="4.5" ry="2.8"/><ellipse cx="73" cy="62" rx="4" ry="2.8"/></g>
      <path d="M43 51 L54 53.5 M60 53.5 L71 51" fill="none" stroke-width="3"/>
      ${K.eyes(49, 58, 16, 3.6)}
      <path d="M51 67 Q57.5 70 64 66" fill="none" stroke-width="3"/>`, { fit: 0.93 }),
    weapon: K.svg(`
      ${K.line('M50 97 V14', '#9a6a3a', 4)}
      <path d="M50 0 L55.5 17 H44.5 Z" fill="#dfe3ec" stroke-width="3"/>
      <path d="M53 20 C62 18 71 21 75 26 C77 32 76 40 72 46 C67 41 60 39 53 39 Z" fill="#dfe3ec"/>
      <path d="M58 24 C65 23 70 26 72 30" fill="none" stroke="#ffffff" stroke-width="2.5"/>
      <path d="M47 25 L35 21 L38 30 L47 32 Z" fill="#c9ced8" stroke-width="3"/>
      <path d="M45.5 17 H54.5 V40 H45.5 Z" fill="#8d93a3" stroke-width="3"/>
      <path d="M46 41 H54 L57 50 H43 Z" fill="#e2574c" stroke-width="2.5"/>`),
  },

  // Impaler: the halberdier gone grim. The same breastplate and morion, blackened, with a crimson tabard over the
  // plate, dull gold rivets, and the red plume hardened into a saw. His halberd is blackened too: a long barbed spike
  // to run a downed man through, and a rear hook to pin him.
  pike_impaler: {
    body: K.svg(`
      <path d="M32 27 L32 10 L36 1 L40 9 L44 1 L48 9 L52 1 L56 9 L60 1 L64 9 L68 1 L72 10 L72 27 C60 17 44 17 32 27 Z" fill="#c8453a" stroke-width="3.2"/>
      <path d="${K.BODY}" fill="${K.SKIN}"/>
      <path d="M22 70 C36 76 66 76 80 70 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#5d6372"/>
      <path d="M41 74.6 C48 75.8 55 75.8 63 74.4 L61 91 H43 Z" fill="#9e2b2b"/>
      <path d="M45 82 L52 88 L59 82" fill="none" stroke="#d9a441" stroke-width="2.4"/>
      ${K.line('M22 70 C36 76 66 76 80 70', '#d9a441', 3)}
      <g stroke="none" fill="#a07a2c"><circle cx="30" cy="80" r="1.8"/><circle cx="72" cy="80" r="1.8"/></g>
      ${K.gloss(31, 82, 3.5, 2, -20, 0.35)}
      <path d="M12 64 C10 55 22 53 28 59 C33 63 34 74 28 79 C20 84 11 76 12 64 Z" fill="#5d6372"/>
      <path d="M15 58 L10 51 L19 55 M24 56 L23 47 L29 56" fill="#5d6372" stroke-width="2.5"/>
      <circle cx="21" cy="68" r="2" fill="#a07a2c" stroke="none"/>
      <path d="M3 27 C13 40 23 39 27 35 C27 19 38 11 52 11 C66 11 77 19 77 35 C81 39 91 39 98 26 L97.5 38 L92 36.5 L91 43 L85.5 41.5 L83.5 47.5 C73 50 62 50.5 52 50.5 C42 50.5 31 50 21 47.5 L19 41.5 L13 43 L12 36.5 L6.5 38 Z" fill="#5d6372"/>
      <path d="M27 35 C40 39.5 64 39.5 77 35" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#a07a2c"><circle cx="38" cy="43.5" r="1.9"/><circle cx="52" cy="45" r="1.9"/><circle cx="66" cy="43.5" r="1.9"/></g>
      ${K.gloss(38, 24, 6, 3, -40, 0.35)}
      <path d="M41 52 L55 56.5 M59 56.5 L73 52" fill="none" stroke-width="3.6"/>
      ${K.eyes(49, 60, 16, 3.4)}
      <path d="M70 58 L75 66" fill="none" stroke="#b5605a" stroke-width="2"/>
      <path d="M49 66.5 Q57.5 74 66 65.5 Z" fill="#ffffff" stroke-width="2.6"/>
      <path d="M54 68 V70.5 M60 67.8 V70.5" fill="none" stroke-width="1.6"/>`, { fit: 0.93 }),
    weapon: K.svg(`
      ${K.line('M50 97 V30', '#6b4a2e', 4)}
      <path d="M50 0 L54 10 L59 13 L54.5 15 L55 21 L60 25 L55 27 L55.5 32 H44.5 L45 27 L40 25 L45 21 L45.5 15 L41 13 L46 10 Z" fill="#5d6372" stroke-width="3"/>
      <path d="M50 5 V27" fill="none" stroke="#c8453a" stroke-width="2.6"/>
      <path d="M54 33 C62 31 69 34 72 39 C74 44 73 50 70 55 C66 51 60 49 54 49 Z" fill="#5d6372"/>
      <path d="M58 36 C63 35.5 67 37.5 69 41" fill="none" stroke="#8d93a3" stroke-width="2.2"/>
      <path d="M72 47 C72.5 50 71.5 53 70 55" fill="none" stroke="#c8453a" stroke-width="2.6"/>
      <path d="M46 36 C40 36 35 32 33 26 C37 29 41 30 46 30 Z" fill="#5d6372" stroke-width="3"/>
      <path d="M45.5 30 H54.5 V50 H45.5 Z" fill="#3d414c" stroke-width="3"/>
      <path d="M53 53 L72 56 L66 60 L73 64 L53 67 Z" fill="#9e2b2b" stroke-width="2.5"/>`),
  },

  // Phalanx: the hoplite as the wall's front rank. A wide transverse crest, a helm that peers over the rim of a huge
  // aspis, a red tunic under the bronze, and a comrade's shield locked in behind his. The arrows meant for his friends
  // stick in his shield.
  hoplite_phalanx: {
    body: K.svg(`
      <path d="M25 25 L18 3 H86 L80 25 C70 13 35 13 25 25 Z" fill="#c8453a"/>
      <path d="M28 7 L31 16 M37 6 V14 M46 6 V13 M55 6 V13 M64 6 V13 M73 6 V14 M80 7 L77 16" fill="none" stroke="#8f2a22" stroke-width="2.4"/>
      <path d="M20 58 C20 30 32 14 50 14 C68 14 82 30 82 58 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#c9a24e"/>
      ${K.gloss(36, 24, 7, 3.5, -40, 0.5)}
      <path d="M20 62 C36 68 66 68 82 62 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#c8453a"/>
      <path d="M66 70 V90 M75 69 V88" fill="none" stroke="#8f2a22" stroke-width="2.4"/>
      ${K.line('M20 61 C36 67 66 67 82 61', '#8f6a2a', 4.5)}
      ${K.line('M30 28 C42 22 66 22 80 30', '#8f6a2a', 3.5)}
      <path d="M47 33 H82 V54 H71 V44 H64 V54 H50 Q43 43 47 33 Z" fill="#2a2c36"/>
      <g stroke="none" fill="#ffffff"><circle cx="56" cy="40" r="4"/><circle cx="76" cy="40" r="4"/></g>
      <g stroke="none" fill="#1c1d22"><circle cx="57" cy="41" r="2"/><circle cx="77" cy="41" r="2"/></g>
      ${K.lid(56, 40, 4.2, 4.2, '#2a2c36')}${K.lid(76, 40, 4.2, 4.2, '#2a2c36')}
      <circle cx="21" cy="58" r="26" fill="#7d4c24"/>
      <circle cx="21" cy="58" r="21" fill="none" stroke="#d9a441" stroke-width="2.6"/>
      <circle cx="31" cy="66" r="28" fill="#b9793d"/>
      <circle cx="31" cy="66" r="20" fill="#d9a441" stroke-width="3"/>
      <circle cx="31" cy="66" r="11" fill="#c8453a" stroke-width="3"/>
      <path d="M25.5 60 L31 73 L36.5 60" fill="none" stroke="#f4f1e6" stroke-width="3.2"/>
      ${K.gloss(18, 51, 6, 3, -45, 0.55)}
      ${arrow(22, 48, 8, 38)}
      ${arrow(13, 68, 3, 71)}
      ${arrow(19, 84, 10, 94)}`, { fit: 0.9 }),
  },

  // Retiarius: the net fighter turned arena star. Bare-headed with a messy fringe under a gold band, a riveted steel
  // shoulder-guard strapped across his chest, a gold belt, and a big weighted net hanging loose from his arm. The
  // trident is longer, barbed and gold-tipped: it finds the gap in any armour on a held man.
  netter_retiarius: {
    body: K.svg(`
      <path d="${K.BODY}" fill="${K.SKIN}"/>
      ${K.dome(24)}
      <path d="M22 77 C36 83 66 83 80 77 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#7a5236"/>
      ${K.line('M30 58 C42 64 54 70 62 79', '#4a3122', 5)}
      ${K.line('M22 75 C36 81 66 81 80 75', '#f2c14e', 4.5)}
      <path d="M48 80 L54 91 L60 80" fill="#7a5236" stroke-width="2.5"/>
      <path d="M26 47 C23 33 29 26 35 23 L36 15 L43 20 L48 12 L53 19 L60 13 L63 21 L71 18 L70 25 C76 30 79 37 78 45 C70 38 60 35 52 35 C42 35 33 39 26 47 Z" fill="#4a3122"/>
      ${K.line('M27 43 C38 36 64 34 78 41', '#f2c14e', 3.5)}
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="63" rx="4.5" ry="2.8"/><ellipse cx="74" cy="62" rx="4" ry="2.8"/></g>
      <path d="M45 49 L54 48 M61 47 L71 49" fill="none" stroke="#4a3122" stroke-width="3"/>
      ${K.eyes(50, 55, 16)}
      <path d="M53 64 Q61 69 69 62" fill="none" stroke-width="3"/>
      <path d="M5 37 C12 28 28 24 38 29 C37 42 36 54 36 65 C29 69 20 69 14 66 C9 57 6 47 5 37 Z" fill="#8d93a3"/>
      <path d="M6.5 47 C14 39 28 36 37.3 40 M9.5 57 C16 50 28 48 36.6 52" fill="none" stroke-width="2.6"/>
      ${K.gloss(17, 34, 7, 2.2, -22, 0.6)}
      <path d="M13 51 C19 46.5 26 45.5 31 46" fill="none" stroke="#c9ced8" stroke-width="2.2"/>
      <g stroke="none" fill="#3d414c"><circle cx="12" cy="39" r="1.8"/><circle cx="21" cy="33.5" r="1.8"/><circle cx="31" cy="31.5" r="1.8"/></g>
      <path d="M15 58 C20 55 28 55 33 58 C35 66 37 73 39 80 C35 83 31 79 27 82 C22 86 17 82 12 87 C8 90 4 88 2 85 C5 75 9 66 15 58 Z" fill="#d9cdb8"/>
      <clipPath id="prNet"><path d="M15 58 C20 55 28 55 33 58 C35 66 37 73 39 80 C35 83 31 79 27 82 C22 86 17 82 12 87 C8 90 4 88 2 85 C5 75 9 66 15 58 Z"/></clipPath>
      <g clip-path="url(#prNet)" fill="none" stroke="#7d776b" stroke-width="2.2">
        <path d="M-6 66 L24 96 M2 58 L36 92 M10 52 L46 88 M20 50 L50 80 M30 50 L52 72"/>
        <path d="M-6 92 L36 50 M2 96 L44 54 M14 96 L50 60 M26 96 L54 68 M-8 82 L28 46"/>
      </g>
      <path d="M15 58 C20 55 28 55 33 58 C35 66 37 73 39 80 C35 83 31 79 27 82 C22 86 17 82 12 87 C8 90 4 88 2 85 C5 75 9 66 15 58 Z" fill="none" stroke-width="3.2"/>
      <path d="M14 58.5 C20 54.5 28 54.5 34 58.5" fill="none" stroke="#7d776b" stroke-width="3"/>
      ${drop(4, 88, 4)}${drop(13, 85.5, 1)}${drop(24, 83.5, 5)}${drop(36, 81, 2)}
`, { fit: 0.93 }),
    weapon: K.svg(`
      ${K.line('M50 98 V30', '#9a6a3a', 4)}
      <path d="M28 8 V24 Q28 33 50 33 Q72 33 72 24 V8 M50 4 V33" fill="none" stroke="#1c1d22" stroke-width="9"/>
      <path d="M28 8 V24 Q28 33 50 33 Q72 33 72 24 V8 M50 4 V33" fill="none" stroke="#e6e9f0" stroke-width="4"/>
      <path d="M50 12 V24" fill="none" stroke="#f2c14e" stroke-width="2.5"/>
      <path d="M22 13 L28 2 L34 13 Z M66 13 L72 2 L78 13 Z" fill="#e6e9f0" stroke-width="3"/>
      <path d="M44 11 L50 1.5 L56 11 Z" fill="#f2c14e" stroke-width="3"/>
      <path d="M43 33 H57 V41 H43 Z" fill="#f2c14e" stroke-width="3"/>`),
  },
    // ---- third steps (FO.flags.evo3) ----
  // Dread pike: the impaler in black. A crown of iron stakes, blackened helm and pauldrons, a dark red cloak, a bone
  // jaw strapped over his mouth, and on the pike a skull and a ragged banner.
  pike_dread: {
    body: K.svg(`
      <path d="M30 28 L30 6 L34 14 L38 0 L42 12 L46 2 L50 12 L54 0 L58 12 L62 2 L66 12 L70 6 L72 28 C60 18 42 18 30 28 Z" fill="#3d414c" stroke-width="3.2"/>
      <path d="M18 60 C8 70 4 82 4 95 C12 91 18 95 25 90 Z M84 60 C94 70 98 82 98 95 C90 91 84 95 77 90 Z" fill="#7a1f24"/>
      <path d="${K.BODY}" fill="${K.SKIN}"/>
      <path d="M22 70 C36 76 66 76 80 70 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#2f323c"/>
      <path d="M41 74.6 C48 75.8 55 75.8 63 74.4 L61 91 H43 Z" fill="#7a1f24"/>
      <path d="M47 82 C47 77 57 77 57 82 C57 85 55 85.5 55 87.5 H49 C49 85.5 47 85 47 82 Z" fill="#f4f1e6" stroke-width="2"/>
      <g stroke="none" fill="#1c1d22"><circle cx="50" cy="82" r="1.3"/><circle cx="54" cy="82" r="1.3"/></g>
      ${K.line('M22 70 C36 76 66 76 80 70', '#e9e2cf', 3)}
      <path d="M12 64 C10 55 22 53 28 59 C33 63 34 74 28 79 C20 84 11 76 12 64 Z M90 64 C92 55 80 53 74 59 C69 63 68 74 74 79 C82 84 91 76 90 64 Z" fill="#2f323c"/>
      <path d="M15 58 L9 48 L19 55 M24 56 L22 45 L29 56 M87 58 L93 48 L83 55 M78 56 L80 45 L73 56" fill="#2f323c" stroke-width="2.5"/>
      <path d="M3 27 C13 40 23 39 27 35 C27 19 38 11 52 11 C66 11 77 19 77 35 C81 39 91 39 98 26 L97.5 38 L92 36.5 L91 43 L85.5 41.5 L83.5 47.5 C73 50 62 50.5 52 50.5 C42 50.5 31 50 21 47.5 L19 41.5 L13 43 L12 36.5 L6.5 38 Z" fill="#2f323c"/>
      <path d="M27 35 C40 39.5 64 39.5 77 35" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#e9e2cf"><circle cx="38" cy="43.5" r="1.9"/><circle cx="52" cy="45" r="1.9"/><circle cx="66" cy="43.5" r="1.9"/></g>
      ${K.gloss(38, 24, 6, 3, -40, 0.25)}
      <path d="M41 52 L55 56.5 M59 56.5 L73 52" fill="none" stroke-width="3.6"/>
      ${K.eyes(49, 60, 16, 3.4)}
      <path d="M40 65 H74 V70 C74 75 66 78 57 78 C48 78 40 75 40 70 Z" fill="#f4f1e6" stroke-width="2.8"/>
      <path d="M46 66 V75 M52 66 V77 M58 66 V77.5 M64 66 V77 M70 66 V74" fill="none" stroke-width="1.8"/>
      <path d="M40 67 L33 63 M74 67 L80 63" fill="none" stroke="#7d776b" stroke-width="2.4"/>`, { fit: 0.93 }),
    weapon: K.svg(`
      ${K.line('M50 97 V14', '#3d2a1c', 4)}
      <path d="M50 0 L56 15 H44 Z" fill="#c9ced8" stroke-width="3"/>
      <path d="M41 28 C41 19 59 19 59 28 C59 33 56 34 55 38 H45 C44 34 41 33 41 28 Z" fill="#f4f1e6" stroke-width="3"/>
      <g stroke="none" fill="#1c1d22"><circle cx="46.5" cy="28" r="2.4"/><circle cx="53.5" cy="28" r="2.4"/></g>
      <path d="M48 34 V38 M52 34 V38" fill="none" stroke-width="1.6"/>
      <path d="M53 44 L76 46 L69 52 L77 58 L67 62 L73 69 L53 70 Z" fill="#7a1f24" stroke-width="2.6"/>
      <path d="M58 52 L66 54 M58 60 L63 61" fill="none" stroke="#2f323c" stroke-width="2.4"/>`),
  },
  // Testudo: the phalanx has closed up. One long red shield held overhead and another in front, more to either
  // side, the bronze helm looking out through the gap, and arrows standing in the wood.
  hoplite_testudo: {
    body: K.svg(`
      <path d="M30 16 L26 1 H78 L72 16 C62 8 40 8 30 16 Z" fill="#c8453a"/>
      <path d="M36 4 L38 11 M46 3 V9 M54 3 V9 M62 3 V9 M70 4 L68 11" fill="none" stroke="#8f2a22" stroke-width="2.4"/>
      <path d="M0 46 H18 V90 H0 Z M84 46 H100 V90 H84 Z" fill="#a8382f"/>
      <path d="M4 50 H14 V86 H4 Z M88 50 H97 V86 H88 Z" fill="none" stroke="#b98a2e" stroke-width="2.2"/>
      <path d="M24 34 C40 27 62 27 78 34 L80 52 H22 Z" fill="#c9a24e"/>
      <path d="M36 37 H76 V47 H36 Q33 42 36 37 Z" fill="#2a2c36"/>
      <g stroke="none" fill="#ffffff"><circle cx="48" cy="42" r="3.6"/><circle cx="66" cy="42" r="3.6"/></g>
      <g stroke="none" fill="#1c1d22"><circle cx="49" cy="43" r="1.8"/><circle cx="67" cy="43" r="1.8"/></g>
      ${K.lid(48, 42, 3.8, 3.8, '#2a2c36')}${K.lid(66, 42, 3.8, 3.8, '#2a2c36')}
      <path d="M8 28 C28 12 74 12 94 28 L90 41 C70 30 32 30 12 41 Z" fill="#c8453a"/>
      <path d="M14 30 C32 19 70 19 88 30" fill="none" stroke="#d9a441" stroke-width="2.6"/>
      <ellipse cx="51" cy="24" rx="8" ry="4.5" fill="#d9a441" stroke-width="3"/>
      <path d="M20 50 H82 V82 C82 90 70 95 51 95 C32 95 20 90 20 82 Z" fill="#c8453a"/>
      <path d="M25 55 H77 V81 C77 87 67 90.5 51 90.5 C35 90.5 25 87 25 81 Z" fill="none" stroke="#d9a441" stroke-width="2.6"/>
      <path d="M51 61 L60 66 V76 L51 81 L42 76 V66 Z" fill="#d9a441" stroke-width="3"/>
      <path d="M51 61 V81 M42 66 L60 76 M60 66 L42 76" fill="none" stroke="#8f6a2a" stroke-width="2"/>
      <path d="M33 61 L37 65 M69 61 L65 65 M33 84 L37 80 M69 84 L65 80" fill="none" stroke="#f4f1e6" stroke-width="2.4"/>
      ${K.gloss(27, 62, 3, 8, -10, 0.4)}${K.gloss(26, 24, 6, 2.4, -25, 0.45)}
      ${arrow(30, 23, 17, 5)}
      ${arrow(72, 24, 86, 8)}
      ${arrow(70, 70, 92, 60)}
      ${arrow(32, 74, 14, 70)}`, { fit: 0.9 }),
  },
  // Dragnet: the retiarius has traded the hand net for the whole trawl. It stands spread behind him like a sail,
  // corks along the head rope and lead along the foot, with a helmet and a shield already in it.
  netter_dragnet: {
    body: K.svg(`
      <clipPath id="prDrag"><path d="M2 62 C2 26 24 5 50 5 C76 5 98 26 98 62 C84 52 68 47 50 47 C32 47 16 52 2 62 Z"/></clipPath>
      <path d="M2 62 C2 26 24 5 50 5 C76 5 98 26 98 62 C84 52 68 47 50 47 C32 47 16 52 2 62 Z" fill="#d9cdb8"/>
      <g clip-path="url(#prDrag)" fill="none" stroke="#7d776b" stroke-width="2.2">
        <path d="M-10 30 L40 80 M0 14 L56 70 M14 4 L70 60 M30 0 L86 56 M48 0 L100 52 M66 0 L110 44"/>
        <path d="M110 30 L60 80 M100 14 L44 70 M86 4 L30 60 M70 0 L14 56 M52 0 L0 52 M34 0 L-10 44"/>
      </g>
      <path d="M2 62 C2 26 24 5 50 5 C76 5 98 26 98 62 C84 52 68 47 50 47 C32 47 16 52 2 62 Z" fill="none" stroke-width="3.2"/>
      <path d="M13 34 C13 25 27 25 27 34 Z" fill="#8d93a3" stroke-width="2.6"/>
      <path d="M11 34 H29" fill="none" stroke-width="2.6"/>
      <circle cx="80" cy="30" r="7" fill="#b9793d" stroke-width="2.6"/><circle cx="80" cy="30" r="2.6" fill="#d9a441" stroke-width="1.8"/>
      <g stroke-width="2.4"><circle cx="5" cy="46" r="3.8" fill="#c8453a"/><circle cx="11" cy="29" r="3.8" fill="#f4f1e6"/><circle cx="23" cy="15" r="3.8" fill="#c8453a"/><circle cx="40" cy="7" r="3.8" fill="#f4f1e6"/><circle cx="60" cy="7" r="3.8" fill="#c8453a"/><circle cx="77" cy="15" r="3.8" fill="#f4f1e6"/><circle cx="89" cy="29" r="3.8" fill="#c8453a"/><circle cx="95" cy="46" r="3.8" fill="#f4f1e6"/></g>
      ${drop(6, 60, 3)}${drop(15, 55, 5)}${drop(85, 55, 5)}${drop(94, 60, 3)}
      <path d="${K.BODY}" fill="${K.SKIN}"/>
      ${K.dome(24)}
      <path d="M22 77 C36 83 66 83 80 77 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#7a5236"/>
      ${K.line('M72 58 C60 64 48 70 40 79', '#4a3122', 5)}
      ${K.line('M22 75 C36 81 66 81 80 75', '#f2c14e', 4.5)}
      <path d="M26 47 C23 33 29 26 35 23 L36 15 L43 20 L48 12 L53 19 L60 13 L63 21 L71 18 L70 25 C76 30 79 37 78 45 C70 38 60 35 52 35 C42 35 33 39 26 47 Z" fill="#4a3122"/>
      ${K.line('M27 43 C38 36 64 34 78 41', '#f2c14e', 3.5)}
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="63" rx="4.5" ry="2.8"/><ellipse cx="74" cy="62" rx="4" ry="2.8"/></g>
      <path d="M45 48 L54 50 M61 50 L71 48" fill="none" stroke="#4a3122" stroke-width="3"/>
      ${K.eyes(50, 55, 16)}
      <path d="M50 63 Q60 72 70 62 Z" fill="#ffffff" stroke-width="2.6"/>
      <g fill="none" stroke-width="5.5"><ellipse cx="80" cy="80" rx="8" ry="5"/></g>
      <g fill="none" stroke="#c9a66b" stroke-width="2.6"><ellipse cx="80" cy="80" rx="8" ry="5"/><ellipse cx="80" cy="80" rx="4" ry="2"/></g>
      <path d="M12 58 C12 50 22 48 28 54 C32 60 30 70 24 73 C16 76 12 68 12 58 Z" fill="#8d93a3"/>
      <g stroke="none" fill="#3d414c"><circle cx="17" cy="58" r="1.6"/><circle cx="24" cy="57" r="1.6"/></g>`, { fit: 0.93 }),
  },
    // ---- /third steps ----
};
});
})();
