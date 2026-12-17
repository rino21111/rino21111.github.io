/* Bannerfolk · evolution drawings: the Troll tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const { svg, eye, lid, line } = K;
  // the troll's face, kept through every step: cream eyes under heavy brows, a bulb nose, an underbite with two tusks
  const face = (skin, nose, ex, ey) => `
      <circle cx="${ex}" cy="${ey}" r="6.5" fill="#fff6c9" stroke-width="2.5"/><circle cx="${ex + 24}" cy="${ey}" r="6.5" fill="#fff6c9" stroke-width="2.5"/>
      ${eye(ex + 2, ey + 1, 3)}${eye(ex + 26, ey + 1, 3)}
      ${lid(ex, ey, 6.5, 6.5, skin)}${lid(ex + 24, ey, 6.5, 6.5, skin)}`;
  const tusks = (x, y, w) => `<path d="M${x - 4} ${y} C${x + 6} ${y + 6} ${x + w - 6} ${y + 6} ${x + w + 4} ${y}" fill="none" stroke-width="3.5"/>
      <path d="M${x} ${y + 2} L${x + 2} ${y - 7} L${x + 6} ${y + 3} Z M${x + w - 6} ${y + 3} L${x + w - 3} ${y - 7} L${x + w} ${y + 1} Z" fill="#fff6c9" stroke-width="2.2"/>`;
  return {
    // Stone-troll: the same troll gone to rock. Faceted head, slab ears, boulder shoulders and nose, cracks, the old
    // green left only as moss.
    troll_stone: {
      body: svg(`
      <path d="M2 72 L5 57 L18 51 L24 70 L12 81 Z" fill="#878f86"/>
      <path d="M98 70 L95 55 L82 51 L76 70 L88 81 Z" fill="#878f86"/>
      <path d="M20 42 L6 30 L4 48 L18 52 Z" fill="#8f988c"/>
      <path d="M82 40 L96 28 L97 46 L84 50 Z" fill="#8f988c"/>
      <path d="M16 62 L19 34 L32 16 L54 10 L74 15 L85 32 L87 60 L87 79 C86 88 76 91 51 91 C26 91 16 88 15 79 Z" fill="#a3ab9f"/>
      <path d="M25 26 L32 16 L54 10 L60 12 C52 16 50 22 46 26 C40 22 32 22 25 26 Z" fill="#7fae6b" stroke-width="2.5"/>
      <path d="M78 66 C84 64 86 70 86 74 C82 76 78 72 78 66 Z" fill="#7fae6b" stroke-width="2"/>
      <path d="M22 44 L28 50 L26 58 M80 50 L74 56 M30 76 L38 72 L44 78 M66 82 L70 76" fill="none" stroke="#5f665c" stroke-width="2.8"/>
      <path d="M17 70 C34 75 66 75 86 70" fill="none" stroke="#5f665c" stroke-width="2.8"/>
      ${face('#a3ab9f', '', 44, 45)}
      <path d="M33 33 L52 37 L51 41 L34 39 Z M79 33 L60 37 L61 41 L78 39 Z" fill="#6c7468" stroke-width="2.6"/>
      <path d="M50 48 L64 46 L70 55 L65 66 L53 67 L47 58 Z" fill="#8f988c" stroke-width="3"/>
      ${tusks(42, 74, 34)}
      `, { fit: 0.93 }),
    },
    // Bridge-troll: the stone troll grown into its bridge. The head is an arch of dressed blocks hung with weed and
    // capped with the old moss, and it stands in the river it guards. Carries a plank torn from the deck.
    troll_bridge: {
      body: svg(`
      <path d="M12 52 L2 44 L3 60 L12 62 Z" fill="#7a8898"/>
      <path d="M90 50 L99 42 L98 58 L90 60 Z" fill="#7a8898"/>
      <path d="M8 64 A43 50 0 0 1 94 64 L94 80 C94 88 80 91 51 91 C22 91 8 88 8 80 Z" fill="#8797a8"/>
      <path d="M8 64 A43 50 0 0 1 94 64 L85 64 A34 41 0 0 0 17 64 Z" fill="#c9b78e"/>
      <path d="M10.6 46.9 L19 50 M20.6 28.6 L27 35 M34.9 17.6 L38.3 26 M67.1 17.6 L63.7 26 M81.4 28.6 L75 35 M91.4 46.9 L83 50" fill="none" stroke-width="2.6"/>
      <path d="M45 12 L57 12 L56 25 L46 25 Z" fill="#e0d2ad" stroke-width="2.6"/>
      <path d="M42 15 C42 7 60 7 60 15 C58 18 56 14 54 18 C53 21 51 21 50 17 C48 14 45 19 42 15 Z" fill="#7fae6b" stroke-width="2.4"/>
      <path d="M19 50 C17 56 19 60 22 62 C22 58 22 54 24 52 M27 35 C24 40 25 46 28 48 M76 36 C80 40 80 46 77 50 M84 52 C86 56 85 60 82 62" fill="none" stroke="#5c8a50" stroke-width="3.2"/>
      ${face('#8797a8', '', 40, 40)}
      <path d="M28 29 L48 33 L47 37 L29 35 Z M76 29 L56 33 L57 37 L75 35 Z" fill="#5f6d7c" stroke-width="2.6"/>
      <path d="M45 42 L57 41 L61 47 L58 53 L47 54 L42 48 Z" fill="#7a8898" stroke-width="3"/>
      <path d="M31 66 L34 57 L38 68 Z M50 69 L53 59 L56 69 Z M70 68 L74 57 L77 66 Z" fill="#fff6c9" stroke-width="2.2"/>
      <path d="M28 64 C42 71 66 71 82 64" fill="none" stroke-width="3.8"/>
      <path d="M8 84 Q15 80 22 83 Q29 86 36 83 Q43 80 50 83 Q57 86 64 83 Q71 80 78 83 Q85 86 94 82 L94 84 C94 88 80 91 51 91 C22 91 8 88 8 84 Z" fill="#4f9fd6" no-shade="1"/>
      <path d="M19 86.5 Q22 85 25 86.5 M59 86.5 Q62 85 65 86.5 M84 86.5 Q87 85 90 86.5" fill="none" stroke="#ffffff" stroke-width="2.2"/>
      `, { fit: 0.93 }),
      weapon: svg(`
      <path d="M44 14 L56 10 L57 74 L45 76 Z" fill="#a87b4f"/>
      <path d="M48 22 L49 50 M53 34 L53.5 64" fill="none" stroke="#7a5534" stroke-width="2.2"/>
      <path d="M44 14 L50 12 L51 18 L45 21 Z" fill="#c9a274" stroke-width="2"/>
      <circle cx="51" cy="24" r="2.2" fill="#b8bcc4" stroke-width="1.6"/>
      ${line('M43 58 L58 55 M43 65 L58 62', '#d9c08a', 2.2)}`),
    },
    // Rain-troll: the troll soaked through. Its own cloud rains on it, the body sags like a drip, hair and ears hang
    // plastered down, and it stands in the mud puddle it makes.
    troll_rain: {
      body: svg(`
      <g fill="none" stroke="#5dade2" stroke-width="2.6"><path d="M10 34 L7 46 M14 52 L11 62 M92 34 L95 46 M89 52 L92 62 M30 26 L29 31 M52 29 L51 33 M74 26 L75 31"/></g>
      <path d="M26 46 C16 46 10 56 8 70 C14 66 20 60 26 58 Z" fill="#5f9c8c"/>
      <path d="M78 46 C88 46 94 56 96 70 C90 66 84 60 78 58 Z" fill="#5f9c8c"/>
      <path d="M22 60 C20 38 34 30 52 30 C70 30 84 38 82 60 C88 72 90 84 86 90 L18 90 C14 84 16 72 22 60 Z" fill="#6fb3a0"/>
      <path d="M22 76 C36 82 68 82 86 76" fill="none" stroke="#4f8a7c" stroke-width="3"/>
      <path d="M38 31 C30 34 28 40 29 45 M48 30 C42 34 40 38 41 42 M58 30 C64 34 66 38 65 42 M68 31 C74 34 77 40 76 45" fill="none" stroke="#3f7f72" stroke-width="4" stroke-linecap="round"/>
      <path d="M14 22 C6 22 4 13 11 10 C11 3 21 0 27 4 C31 -3 47 -3 51 2 C57 -3 71 -1 73 5 C81 1 94 6 90 14 C98 16 96 26 86 24 C80 29 70 28 66 24 C60 29 46 29 40 24 C34 28 22 28 20 24 C18 26 16 25 14 22 Z" fill="#aab6c8"/>
      <path d="M18 21 C24 23 30 22 34 20 M48 23 C54 25 62 24 66 21" fill="none" stroke="#7d8ba2" stroke-width="2.4"/>
      ${face('#6fb3a0', '', 40, 50)}
      <path d="M31 42 L47 45 M77 42 L61 45" fill="none" stroke-width="3.5"/>
      <path d="M48 52 C46 63 50 70 58 70 C66 70 68 63 64 54 Z" fill="#5f9c8c" stroke-width="3"/>
      <path d="M56 72 C54 76 54 79 56 80 C58 79 58 76 56 72 Z" fill="#9fd4f2" stroke-width="2"/>
      ${tusks(40, 76, 34)}
      <g fill="#dff2ee" stroke="none"><circle cx="30" cy="54" r="2"/><circle cx="28" cy="60" r="1.4"/></g>
      <path d="M8 88 C8 84 18 84 26 85 C34 83 46 84 54 84 C66 83 78 84 86 85 C92 85 96 87 94 89 C92 92 76 92 66 91 C54 93 36 92 26 92 C16 92 8 91 8 88 Z" fill="#7d5c3b" no-shade="1"/>
      <path d="M14 87 C30 85.4 70 85.4 88 87" fill="none" stroke="#5dade2" stroke-width="2.4"/>`, { fit: 0.93 }),
    },
    // Bog-troll: the rain has turned it to swamp. It sits slumped in a pool of its own mud under a darker cloud,
    // reeds sprouting from its head, mud running down it, and a lost helmet sinking beside it.
    troll_bog: {
      body: svg(`
      <path d="M30 34 C28 24 26 16 24 8 M44 32 C44 22 44 14 45 6" fill="none" stroke-width="7"/>
      <path d="M30 34 C28 24 26 16 24 8 M44 32 C44 22 44 14 45 6" fill="none" stroke="#7fae6b" stroke-width="3"/>
      <rect x="19.5" y="4" width="9" height="15" rx="4.5" fill="#6b4a2e" stroke-width="3" no-shade="1" transform="rotate(-10 24 11.5)"/>
      <rect x="40.5" y="2" width="9" height="15" rx="4.5" fill="#6b4a2e" stroke-width="3" no-shade="1"/>
      <path d="M38 32 C32 26 32 20 34 14 C38 20 40 26 40 31 Z M52 31 C52 25 55 19 59 16 C58 22 56 27 54 31 Z" fill="#5c8a50" stroke-width="2.4"/>
      <path d="M66 22 C60 22 58 14 64 11 C64 4 74 1 78 6 C83 1 93 4 92 11 C99 12 99 21 92 22 C88 26 80 26 77 23 C73 26 68 25 66 22 Z" fill="#5f6878"/>
      <path d="M70 28 L68 34 M80 28 L78 34 M89 27 L87 33" fill="none" stroke="#5dade2" stroke-width="2.6"/>
      <path d="M24 52 C12 52 6 62 6 74 C12 68 18 64 24 64 Z" fill="#6d7a42"/>
      <path d="M80 52 C92 52 98 62 98 74 C92 68 86 64 80 64 Z" fill="#6d7a42"/>
      <path d="M8 90 C6 82 14 78 16 68 C16 42 30 30 52 30 C74 30 86 42 86 66 C88 76 96 80 94 90 Z" fill="#7f8c4c"/>
      <path d="M16 50 C16 36 30 28 52 28 C74 28 88 36 87 50 C86 56 86 64 86 70 C86 74 82 74 82 70 L81 44 C77 40 72 38 68 39 C64 40 62 37 58 39 L57 43 C57 46 54 46 54 43 L54 38 C50 36 46 39 42 38 C38 38 34 40 30 40 L29 56 C29 60 25 60 25 56 L22 46 C20 52 20 62 20 68 C20 72 16 72 16 68 Z" fill="#7d5c3b" stroke-width="3"/>
      <g stroke="none" fill="#5e6a34"><circle cx="34" cy="70" r="2.6"/><circle cx="72" cy="72" r="2.2"/></g>
      <circle cx="44" cy="52" r="6.5" fill="#e9e27a" stroke-width="2.5"/><circle cx="68" cy="52" r="6.5" fill="#e9e27a" stroke-width="2.5"/>
      ${eye(46, 54, 3)}${eye(70, 54, 3)}
      ${lid(44, 52, 6.5, 6.5, '#7f8c4c')}${lid(68, 52, 6.5, 6.5, '#7f8c4c')}
      <path d="M37 49 C40 45 48 45 51 49 Z M61 49 C64 45 72 45 75 49 Z" fill="#7f8c4c" stroke-width="2.6" no-shade="1"/>
      <path d="M50 56 C48 65 52 70 60 70 C68 70 70 65 66 58 Z" fill="#6d7a42" stroke-width="3"/>
      <path d="M38 72 C48 78 68 78 78 72" fill="none" stroke-width="3.5"/>
      <path d="M42 74 L44 66 L48 75 Z M70 75 L73 66 L76 73 Z" fill="#fff6c9" stroke-width="2.2"/>
      <ellipse cx="50" cy="87.5" rx="48" ry="5.5" fill="#6b4a2e" no-shade="1"/>
      <path d="M18 84.5 A4.2 4.2 0 0 1 26.4 84.5 Z M56 83 A3.4 3.4 0 0 1 62.8 83 Z" fill="#8a6a48" stroke-width="2.2" no-shade="1"/>
      <path d="M76 88 C76 79 92 79 92 88 Z" fill="#9aa3ad" stroke-width="2.6"/>
      <path d="M84 80 L84 88" fill="none" stroke-width="2.2"/>
      <path d="M72 88 C78 85.5 90 85.5 96 88 C90 91 78 91 72 88 Z" fill="#6b4a2e" stroke-width="2.4" no-shade="1"/>
      `, { fit: 0.93 }),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Flood-troll: the bridge has gone and the river has come through. The same grey troll with the stubs of the
    // arch on his shoulders, a torrent pouring off his head and down both sides, and the water up to his chin.
    troll_flood: {
      body: svg(`
      <path d="M12 52 L2 44 L3 60 L12 62 Z" fill="#7a8898"/>
      <path d="M90 50 L99 42 L98 58 L90 60 Z" fill="#7a8898"/>
      <path d="M8 64 A43 50 0 0 1 94 64 L94 80 C94 88 80 91 51 91 C22 91 8 88 8 80 Z" fill="#7f93a6"/>
      <path d="M8 64 A43 50 0 0 1 22 31 L30 38 L26 42 L31 46 A34 41 0 0 0 17 64 Z" fill="#c9b78e"/>
      <path d="M94 64 A43 50 0 0 0 80 31 L72 38 L76 42 L71 46 A34 41 0 0 1 85 64 Z" fill="#c9b78e"/>
      <path d="M10.6 46.9 L19 50 M91.4 46.9 L83 50" fill="none" stroke-width="2.6"/>
      <path d="M28 28 C34 12 68 12 74 28 C68 23 60 26 51 23 C42 26 34 23 28 28 Z" fill="#4f9fd6"/>
      ${line('M30 26 C22 38 18 52 17 70', '#4f9fd6', 6)}${line('M72 26 C80 38 84 52 85 70', '#4f9fd6', 6)}
      <path d="M27 34 C23 44 21 54 20 64 M75 34 C79 44 81 54 82 64 M40 19 C46 17 56 17 62 19" fill="none" stroke="#ffffff" stroke-width="2"/>
      ${face('#7f93a6', '', 40, 42)}
      <path d="M28 31 L48 35 L47 39 L29 37 Z M76 31 L56 35 L57 39 L75 37 Z" fill="#5f6d7c" stroke-width="2.6"/>
      <path d="M45 44 L57 43 L61 49 L58 55 L47 56 L42 50 Z" fill="#7a8898" stroke-width="3"/>
      <path d="M31 67 L34 58 L38 69 Z M50 70 L53 60 L56 70 Z M70 69 L74 58 L77 67 Z" fill="#fff6c9" stroke-width="2.2"/>
      <path d="M28 65 C42 72 66 72 82 65" fill="none" stroke-width="3.8"/>
      <path d="M2 80 Q12 73 22 78 Q32 83 42 78 Q52 73 62 78 Q72 83 82 78 Q92 73 99 79 L99 88 C99 92 80 95 51 95 C22 95 2 92 2 88 Z" fill="#4f9fd6" no-shade="1"/>
      <path d="M12 84 Q16 82 20 84 M46 85 Q50 83 54 85 M78 84 Q82 82 86 84" fill="none" stroke="#ffffff" stroke-width="2.2"/>
      <path d="M86 20 C90 15 97 17 98 22 C96 27 90 28 86 24 L82 28 L82 16 Z" fill="#f2994a" stroke-width="2.4"/>
      <circle cx="94" cy="21" r="1.2" fill="#1c1d22" stroke="none"/>`, { fit: 0.93 }),
    },
    // Moss-troll: the bog has gone to seed on him. Greener, a thick cap of moss with toadstools and a daisy in it,
    // a kinder mouth round the same tusks, and his cloud raining something that does you good.
    troll_moss: {
      body: svg(`
      <path d="${K.fluff(77, 13, 17, 8, 8)}" fill="#7f8aa0" stroke-width="3"/>
      <g fill="#6fd08a" stroke-width="2"><path d="M66 30 C66 34 71 34 71 30 L68.5 25 Z"/><path d="M80 34 C80 38 85 38 85 34 L82.5 29 Z"/><path d="M90 28 C90 32 95 32 95 28 L92.5 23 Z"/></g>
      <path d="M10 56 L0 50 L3 66 L11 66 Z M92 56 L100 50 L97 66 L91 66 Z" fill="#5f7d32"/>
      <ellipse cx="51" cy="91" rx="45" ry="5.5" fill="#5c8a50" stroke-width="3" no-shade="1"/>
      <path d="M10 66 A41 46 0 0 1 92 66 L92 80 C92 88 80 91 51 91 C22 91 10 88 10 80 Z" fill="#6f8f3a"/>
      <path d="${K.fluff(49, 28, 33, 12, 12)}" fill="#8fc24a"/>
      <path d="${K.fluff(19, 72, 9, 5, 6)}" fill="#8fc24a" stroke-width="2.6"/><path d="${K.fluff(84, 74, 9, 5, 6)}" fill="#8fc24a" stroke-width="2.6"/>
      <path d="M28 24 V14 H33 V24 Z M61 18 V8 H66 V18 Z" fill="#f4f1e6" stroke-width="2.4"/>
      <path d="M21 15 C21 4 40 4 40 15 Z M55 9 C55 -1 72 -1 72 9 Z" fill="#d8453a" stroke-width="2.8"/>
      <g stroke="none" fill="#ffffff"><circle cx="27" cy="10" r="1.8"/><circle cx="34" cy="11" r="1.5"/><circle cx="61" cy="4" r="1.6"/><circle cx="67" cy="5" r="1.4"/></g>
      <g fill="#ffffff" stroke-width="1.8"><circle cx="47" cy="12" r="2.6"/><circle cx="52" cy="14.5" r="2.6"/><circle cx="46" cy="18" r="2.6"/><circle cx="42" cy="14.5" r="2.6"/></g>
      <circle cx="47" cy="15" r="2.2" fill="#ffd34d" stroke-width="1.6"/>
      ${face('#6f8f3a', '', 39, 48)}
      <path d="M30 40 C36 37 42 38 46 41 M57 41 C61 38 67 37 73 40" fill="none" stroke-width="3.6"/>
      <circle cx="52" cy="57" r="7.5" fill="#5f7d32" stroke-width="3"/>
      <path d="M30 69 C40 78 62 78 74 69" fill="none" stroke-width="3.6"/>
      <path d="M36 73 L38 64 L42 75 Z M62 75 L66 64 L68 73 Z" fill="#fff6c9" stroke-width="2.2"/>
      <path d="M14 30 H20 M17 27 V33 M88 44 H94 M91 41 V47" fill="none" stroke="#6fd08a" stroke-width="2.6"/>`, { fit: 0.93 }),
    },
    // ---- /third steps ----
  };
});
})();
