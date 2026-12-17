/* Bannerfolk · evolution drawings: the Vampire's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2) */
(function () {
'use strict';
FO.addArt(K => {
  // the family's face: a widow's peak, red eyes under slanted brows, two fangs
  const face = (skin, hair, y, eye) => `
      <path d="M24 ${y + 2} C22 ${y - 22} 38 ${y - 34} 52 ${y - 34} C68 ${y - 34} 82 ${y - 22} 80 ${y + 2} C74 ${y - 6} 66 ${y - 10} 58 ${y - 10} L52 ${y} L46 ${y - 10} C38 ${y - 10} 30 ${y - 6} 24 ${y + 2} Z" fill="${hair}"/>
      <path d="M37 ${y + 1} L49 ${y + 5} M73 ${y + 1} L61 ${y + 5}" fill="none" stroke-width="3"/>
      <g stroke="none" fill="${eye || '#c8102e'}"><circle cx="45" cy="${y + 9}" r="4.2"/><circle cx="65" cy="${y + 9}" r="4.2"/></g>
      <g stroke="none" fill="#ffffff"><circle cx="43.6" cy="${y + 7.6}" r="1.4"/><circle cx="63.6" cy="${y + 7.6}" r="1.4"/></g>
      <path d="M46 ${y + 17} Q56 ${y + 23} 68 ${y + 16}" fill="none" stroke-width="3"/>
      <path d="M50 ${y + 19} L52.5 ${y + 25.5} L55 ${y + 20.5} Z M60 ${y + 20.5} L62.5 ${y + 25.5} L64.5 ${y + 19} Z" fill="#ffffff" stroke-width="1.5"/>
      ${K.lid(45, y + 9, 4.4, 4.4, skin)}${K.lid(65, y + 9, 4.4, 4.4, skin)}`;
  const wing = (c, m, s) => `<g transform="translate(51 0) scale(${s} 1) translate(-51 0)"><path d="M30 60 C14 56 4 40 2 18 C12 26 16 22 20 30 C24 24 28 28 30 36 C32 30 36 34 38 44 Z" fill="${c}"/><path d="M30 58 C22 50 12 34 2 18 M30 58 C26 46 22 36 20 30 M32 56 C32 48 31 42 30 36" fill="none" stroke="${m}" stroke-width="2.2"/></g>`;
  return {
    // Nightwing: the cape was never a cape. It opens into two bat wings and he is off the ground, ears gone pointed.
    vamp_wing: {
      body: K.svg(`
        ${wing('#3a2c4a', '#8a6aa8', 1)}${wing('#3a2c4a', '#8a6aa8', -1)}
        <path d="M30 26 L24 10 L38 20 Z M72 26 L78 10 L64 20 Z" fill="#e6e3f0" stroke-width="3"/>
        ${K.person('#e6e3f0', '#2a2c36')}
        ${face('#e6e3f0', '#1c1d22', 48)}
        <path d="M34 80 L38 90 L44 82 L51 91 L58 82 L64 90 L68 80" fill="#2a2c36" stroke-width="3"/>`, { fit: 0.95 }),
    },
    // Mist-walker: half of him is already somewhere else. From the chest down he trails off into curling grey mist,
    // the wings folded to a high collar.
    vamp_mist: {
      body: K.svg(`
        <path d="M22 62 C10 50 10 30 22 18 C26 30 32 38 38 44 Z M80 62 C92 50 92 30 80 18 C76 30 70 38 64 44 Z" fill="#4a4660"/>
        <path d="M22 60 C22 44 34 36 52 36 C70 36 80 44 80 60 C80 68 76 72 70 72 C76 78 70 86 62 82 C60 90 50 92 46 84 C40 90 30 88 30 80 C22 80 18 70 22 60 Z" fill="#cfcde4"/>
        <path d="M22 60 C22 44 34 36 52 36 C70 36 80 44 80 60 C70 66 34 66 22 60 Z" fill="#e6e3f0" stroke="none"/>
        <path d="M34 76 C38 72 44 74 44 78 M56 78 C60 74 66 76 66 80 M14 84 C18 80 24 82 24 86 M78 86 C82 82 88 84 88 88" fill="none" stroke="#8a86b0" stroke-width="2.6"/>
        ${face('#e6e3f0', '#1c1d22', 48, '#d8d6ff')}
        <g stroke="none" fill="#cfcde4" opacity=".7"><circle cx="12" cy="72" r="5"/><circle cx="90" cy="74" r="6"/><circle cx="50" cy="94" r="4"/></g>`, { fit: 0.94 }),
    },
    // Night-terror: what comes out of the mist. Huge ragged wings, a face stretched long with a gaping mouth of
    // teeth, white eyes, claws out.
    vamp_terror: {
      body: K.svg(`
        ${wing('#1c1d22', '#7b5fc4', 1.12)}${wing('#1c1d22', '#7b5fc4', -1.12)}
        <path d="M28 24 L20 4 L40 18 Z M74 24 L82 4 L62 18 Z" fill="#b9b3d6" stroke-width="3"/>
        <path d="${K.TALL}" fill="#b9b3d6"/>
        <path d="M20 70 C36 78 66 78 82 70 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#1c1d22"/>
        <path d="M34 40 L48 46 M70 40 L56 46" fill="none" stroke-width="3.4"/>
        <g stroke-width="2.4" fill="#ffffff"><ellipse cx="42" cy="50" rx="5.5" ry="4.5"/><ellipse cx="62" cy="50" rx="5.5" ry="4.5"/></g>
        <path d="M36 60 C40 82 64 82 68 60 C58 64 46 64 36 60 Z" fill="#3a0a14" stroke-width="2.8"/>
        <path d="M40 62 L43 70 L46 63.5 M50 64 L52 71 L55 64 M59 63.5 L62 70 L64 62 M44 77 L46 72 L49 77 M56 77 L58 72 L61 77" fill="#ffffff" stroke-width="1.5"/>
        <path d="M14 66 L4 72 M14 70 L6 80 M88 66 L98 72 M88 70 L96 80" fill="none" stroke-width="3"/>
        ${K.lid(42, 50, 5.8, 4.8, '#b9b3d6')}${K.lid(62, 50, 5.8, 4.8, '#b9b3d6')}`, { fit: 0.9 }),
    },
    // Blood-drinker: he has stopped being careful. Red down the chin and the shirt front, a full glass in his hand.
    vamp_drinker: {
      body: K.svg(`
        <path d="M26 74 C12 64 6 40 9 16 C22 25 33 38 40 50 Z M76 74 C90 64 96 40 93 16 C80 25 69 38 62 50 Z" fill="#5a0f1c"/>
        ${K.person('#e6e3f0', '#2a2c36')}
        <path d="M41 72 L51 86 L61 72 Z" fill="#f4f1e6" stroke-width="2.5"/>
        <path d="M48 74 C48 80 50 84 51 86 C52 84 55 80 54 74 Z" fill="#c8102e" stroke="none"/>
        ${face('#e6e3f0', '#1c1d22', 48)}
        <path d="M52 70 C52 74 50 76 52 80 M62 70 C63 73 61 75 62 78" fill="none" stroke="#c8102e" stroke-width="2.6"/>
        <path d="M78 58 H92 L90 70 C90 74 80 74 80 70 Z" fill="#c8102e" stroke-width="2.5"/>
        <path d="M85 73 V82 M80 83 H90" fill="none" stroke-width="2.8"/>
        <path d="M79 61 H91" fill="none" stroke="#ff8a96" stroke-width="1.6"/>`),
    },
    // Count: old money. A high stiff collar lined red, a medal on a ribbon, hair swept back grey at the temples,
    // and a bat on his shoulder.
    vamp_count: {
      body: K.svg(`
        <path d="M22 66 C8 54 6 30 16 12 C24 26 34 36 42 46 Z M80 66 C94 54 96 30 86 12 C78 26 68 36 60 46 Z" fill="#1c1d22"/>
        <path d="M24 60 C14 50 13 34 19 22 C25 32 32 40 38 46 Z M78 60 C88 50 89 34 83 22 C77 32 70 40 64 46 Z" fill="#c8102e" stroke-width="2.5"/>
        ${K.person('#e6e3f0', '#3a1a2a')}
        <path d="M41 72 L51 83 L61 72 Z" fill="#f4f1e6" stroke-width="2.5"/>
        <path d="M51 78 L46 90 M51 78 L56 90" fill="none" stroke="#c8102e" stroke-width="3"/>
        <circle cx="51" cy="80" r="4.5" fill="#f2c14e" stroke-width="2"/>
        ${face('#e6e3f0', '#2a2c36', 48)}
        <path d="M28 36 C30 28 36 22 42 20 M76 36 C74 28 68 22 62 20" fill="none" stroke="#b9b3d6" stroke-width="3"/>
        <path d="M80 24 L72 14 L80 17 L84 10 L88 17 L96 14 L88 24 Z" fill="#3a2c4a" stroke-width="2.4"/>
        <g stroke="none" fill="#c8102e"><circle cx="82" cy="19" r="1.3"/><circle cx="86" cy="19" r="1.3"/></g>`),
    },
    // Blood-lord: a crown of dark iron, a mantle with a fur edge, and blood standing in the air round him in drops,
    // drawn towards his open hand.
    vamp_lord: {
      body: K.svg(`
        <path d="M14 78 C4 58 6 30 18 14 C26 28 36 38 44 46 L58 46 C66 38 76 28 84 14 C96 30 98 58 88 78 Z" fill="#7a0f1e"/>
        <path d="M14 78 C22 72 26 80 32 74 C38 80 44 72 51 78 C58 72 64 80 70 74 C76 80 80 72 88 78" fill="none" stroke="#f4f1e6" stroke-width="5"/>
        ${K.person('#dcd8ea', '#1c1d22')}
        <path d="M41 72 L51 83 L61 72 Z" fill="#c8102e" stroke-width="2.5"/>
        ${face('#dcd8ea', '#1c1d22', 50, '#ff2a4a')}
        <path d="M30 20 L32 6 L40 16 L46 2 L52 14 L58 2 L64 16 L72 6 L74 20 C60 26 44 26 30 20 Z" fill="#4a4c58"/>
        <g stroke="none" fill="#c8102e"><circle cx="46" cy="16" r="2.4"/><circle cx="58" cy="16" r="2.4"/></g>
        <g stroke-width="1.8" fill="#c8102e"><path d="M92 40 C89 46 95 46 92 40 Z"/><path d="M8 50 C5 56 11 56 8 50 Z"/><path d="M96 60 C93 66 99 66 96 60 Z"/><path d="M4 30 C1 36 7 36 4 30 Z"/><path d="M86 26 C83 32 89 32 86 26 Z"/></g>`, { fit: 0.92 }),
    },
  };
});
})();
