/* Bannerfolk · evolution drawings: the Mummy's tree and its scarab (FO.addArt, js/content/art.js; FO.flags.mythtrees) */
(function () {
'use strict';
FO.addArt(K => {
  // the family's face: a dark slit in the wrappings with two lit eyes in it
  const slot = (skin, glow, y) => `
      <path d="M34 ${y} C34 ${y - 6} 44 ${y - 8} 56 ${y - 8} C68 ${y - 8} 78 ${y - 6} 78 ${y + 2} C78 ${y + 8} 68 ${y + 10} 56 ${y + 10} C44 ${y + 10} 34 ${y + 8} 34 ${y} Z" fill="#2a2418" stroke-width="3"/>
      <g stroke="none" fill="${glow}"><circle cx="48" cy="${y + 1}" r="3.4"/><circle cx="66" cy="${y + 1}" r="3.4"/></g>
      ${K.lid(48, y + 1, 5, 4.5, skin)}${K.lid(66, y + 1, 5, 4.5, skin)}`;
  const wraps = c => `<path d="M21 34 C40 40 62 40 81 34 M20 48 C40 42 62 42 82 48 M20 60 C40 66 62 66 82 60 M21 72 C40 78 62 78 82 72 M26 26 C40 30 62 30 76 26 M22 84 C40 88 62 88 80 84" fill="none" stroke="${c}" stroke-width="2.5"/>`;
  const beetle = (x, y, s, r) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><ellipse cx="0" cy="0" rx="6" ry="4.4" fill="#2f8aa8" stroke-width="2"/><path d="M-5 0 H5" fill="none" stroke-width="1.4"/><circle cx="6.6" cy="0" r="2.4" fill="#1f5a70" stroke-width="1.8"/></g>`;
  return {
    // Accursed: the curse no longer waits inside. The same wrapped body gone grey, violet light in the eye-slit, a
    // spiral of it burnt into the chest, and wisps of it coming off the loose ends.
    mummy_accursed: {
      body: K.svg(`
        <path d="${K.TALL}" fill="#d0c6b4"/>
        ${wraps('#8f8470')}
        ${slot('#d0c6b4', '#c9a8ff', 44)}
        <path d="M56 70 C52 70 52 64 56 64 C62 64 64 72 56 74 C48 76 44 66 52 60 C60 56 70 62 68 72" fill="none" stroke="#7b2ff7" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M80 62 C90 66 92 76 88 84 M22 78 C12 80 10 88 14 92" fill="none" stroke="#d0c6b4" stroke-width="4"/>
        <path d="M80 62 C90 66 92 76 88 84 M22 78 C12 80 10 88 14 92" fill="none" stroke="#8f8470" stroke-width="1.5"/>
        <path d="M88 60 C92 54 88 50 92 44 M14 74 C8 70 12 64 8 58 M30 12 C26 8 30 4 28 0" fill="none" stroke="#7b2ff7" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`, { fit: 0.93 }),
    },
    // Scarab-host: something lives in there. A torn dark gap in the wrappings at the belly with a beetle climbing out
    // of it, two more already on the shoulders, and turquoise in the eye-slit.
    mummy_scarab: {
      body: K.svg(`
        <path d="${K.TALL}" fill="#dccfa8"/>
        ${wraps('#a08c5c')}
        ${slot('#dccfa8', '#5fe0d0', 42)}
        <path d="M38 66 L46 62 L52 66 L60 61 L68 67 L64 76 L56 80 L46 79 L40 74 Z" fill="#2a2418" stroke-width="2.8"/>
        ${beetle(56, 70, 1.1, -20)}${beetle(28, 30, 0.9, -50)}${beetle(74, 56, 0.8, 30)}${beetle(34, 86, 0.8, 10)}
        <path d="M80 60 C90 62 94 72 90 82 M22 76 C12 78 10 86 14 92" fill="none" stroke="#dccfa8" stroke-width="4"/>
        <path d="M80 60 C90 62 94 72 90 82 M22 76 C12 78 10 86 14 92" fill="none" stroke="#a08c5c" stroke-width="1.5"/>
        ${beetle(92, 86, 0.8, 70)}`, { fit: 0.92 }),
    },
    // Pharaoh: it remembered who it was. A striped blue and gold head-cloth over the wrappings, a broad gold collar,
    // gold bands at the arms, a braided false beard, and gold in the eye-slit.
    mummy_pharaoh: {
      body: K.svg(`
        <path d="M18 60 C10 44 14 22 28 12 L30 58 Z" fill="#2f5fb8"/>
        <path d="M84 60 C92 44 88 22 74 12 L72 58 Z" fill="#2f5fb8"/>
        <path d="M17 50 L29 46 M16 38 L29 34 M19 26 L29 23 M85 50 L73 46 M86 38 L73 34 M83 26 L73 23" fill="none" stroke="#f2c230" stroke-width="3"/>
        <path d="${K.TALL}" fill="#e3d9bf"/>
        ${wraps('#a89878')}
        <path d="M24 30 C24 12 36 4 51 4 C66 4 78 12 78 30 C70 24 60 22 51 22 C42 22 32 24 24 30 Z" fill="#2f5fb8"/>
        <path d="M34 10 L36 24 M44 6 L44 22 M58 6 L58 22 M68 10 L66 24" fill="none" stroke="#f2c230" stroke-width="3"/>
        <path d="M51 4 C47 8 47 14 51 16 C55 14 55 8 51 4 Z" fill="#f2c230" stroke-width="2"/>
        ${slot('#e3d9bf', '#ffd84a', 40)}
        <path d="M52 52 L49 66 H57 L54 52 Z" fill="#2f5fb8" stroke-width="2.2"/>
        <path d="M49.6 57 H56.4 M49 62 H57" fill="none" stroke="#f2c230" stroke-width="1.6"/>
        <path d="M22 64 C38 74 66 74 82 64 L82 72 C66 82 38 82 22 72 Z" fill="#f2c230" stroke-width="2.8"/>
        <path d="M30 71 V77 M40 74 V80 M52 75 V81 M64 74 V80 M74 71 V77" fill="none" stroke="#2f5fb8" stroke-width="2.6"/>`, { fit: 0.93 }),
    },
    // Embalmed: done properly this time. Clean white linen wound tight in a diamond pattern, no loose ends, arms
    // crossed over the chest and the whole thing sealed with amber resin.
    mummy_embalmed: {
      body: K.svg(`
        <path d="${K.TALL}" fill="#f1ece0"/>
        <path d="M24 28 L50 52 L78 28 M20 46 L50 72 L82 46 M20 64 L50 90 L82 64 M30 18 L50 34 L72 18 M22 80 L34 90 M80 80 L68 90" fill="none" stroke="#b9ae96" stroke-width="2.2"/>
        ${slot('#f1ece0', '#b8f04a', 40)}
        <path d="M26 74 C36 62 50 58 70 56 M76 74 C66 62 52 58 32 56" fill="none" stroke-width="10" stroke-linecap="round"/>
        <path d="M26 74 C36 62 50 58 70 56 M76 74 C66 62 52 58 32 56" fill="none" stroke="#f1ece0" stroke-width="6" stroke-linecap="round"/>
        <path d="M40 62 l4 5 M60 62 l-4 5 M33 68 l3 4 M68 68 l-3 4" fill="none" stroke="#b9ae96" stroke-width="2"/>
        <g fill="#d98a1c" stroke-width="2"><circle cx="51" cy="64" r="5"/><circle cx="30" cy="84" r="3.6"/><circle cx="72" cy="84" r="3.6"/><circle cx="51" cy="14" r="3.6"/></g>
        <g stroke="none" fill="#f6c66a"><circle cx="49.6" cy="62.6" r="1.6"/><circle cx="29" cy="83" r="1.1"/><circle cx="71" cy="83" r="1.1"/></g>`, { fit: 0.95 }),
    },
    // Heartless: it keeps the important part somewhere safe. A ragged hole through the chest you can see daylight in,
    // a clay jar with a stopper held tight under one arm, and a red light in the eye-slit.
    mummy_heartless: {
      body: K.svg(`
        <path d="${K.TALL}" fill="#d9ccb0"/>
        ${wraps('#9c8a66')}
        ${slot('#d9ccb0', '#ff7a4a', 42)}
        <path d="M34 64 C30 58 36 54 40 58 C44 54 50 58 46 64 L40 72 Z" fill="#2a2418" stroke-width="2.6"/>
        <path d="M34 70 l-4 6 M46 68 l5 4 M40 74 l0 6" fill="none" stroke="#9c8a66" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M60 66 C60 60 82 60 82 66 L84 82 C84 92 58 92 58 82 Z" fill="#b5653a" stroke-width="2.8"/>
        <path d="M60 66 H82" fill="none" stroke-width="3"/>
        <path d="M64 60 C64 52 78 52 78 60 Z" fill="#8a4424" stroke-width="2.8"/>
        <path d="M62 74 H82 M62 80 H82" fill="none" stroke="#f2c230" stroke-width="2"/>
        <path d="M71 70 C69 68 67 70 68 72 L71 76 L74 72 C75 70 73 68 71 70 Z" fill="#e0344a" stroke-width="1.6"/>
        <path d="M54 62 C62 58 76 60 84 66" fill="none" stroke-width="8" stroke-linecap="round"/>
        <path d="M54 62 C62 58 76 60 84 66" fill="none" stroke="#d9ccb0" stroke-width="4.6" stroke-linecap="round"/>
        <path d="M22 78 C12 80 10 88 14 92" fill="none" stroke="#d9ccb0" stroke-width="4"/>
        <path d="M22 78 C12 80 10 88 14 92" fill="none" stroke="#9c8a66" stroke-width="1.5"/>`, { fit: 0.94 }),
    },
    // Tomb-lord: it brought the box. The whole mummy stood inside a gold sarcophagus banded in blue, the face of the
    // case cut away so the eye-slit shows, and the lid slung on its back ready to shut.
    mummy_tomb: {
      body: K.svg(`
        <path d="M8 30 C8 14 18 8 26 10 L24 86 C16 88 10 82 8 72 Z" fill="#a87c14" stroke-width="3"/>
        <path d="M10 40 H24 M9 56 H24 M11 72 H24" fill="none" stroke="#2f5fb8" stroke-width="3"/>
        <path d="M22 34 C22 14 34 4 52 4 C70 4 82 14 82 34 L86 78 C86 88 74 92 52 92 C30 92 18 88 18 78 Z" fill="#e8b923"/>
        <path d="M20 56 C36 62 68 62 84 56 M19 68 C36 74 68 74 85 68 M19 80 C36 86 68 86 85 80" fill="none" stroke="#2f5fb8" stroke-width="3.4"/>
        <path d="M30 34 C30 20 40 14 52 14 C64 14 74 20 74 34 C74 46 64 52 52 52 C40 52 30 46 30 34 Z" fill="#e3d9bf" stroke-width="3"/>
        <path d="M32 26 C42 30 62 30 72 26 M31 42 C42 46 62 46 73 42" fill="none" stroke="#a89878" stroke-width="2.2"/>
        <path d="M36 34 C36 30 44 28 52 28 C60 28 68 30 68 35 C68 39 60 41 52 41 C44 41 36 39 36 34 Z" fill="#2a2418" stroke-width="2.8"/>
        <g stroke="none" fill="#b8f04a"><circle cx="46" cy="35" r="3"/><circle cx="59" cy="35" r="3"/></g>
        ${K.lid(46, 35, 4.6, 4, '#e3d9bf')}${K.lid(59, 35, 4.6, 4, '#e3d9bf')}
        <path d="M52 4 C48 8 48 13 52 15 C56 13 56 8 52 4 Z" fill="#2f5fb8" stroke-width="2"/>
        <path d="M44 62 L52 70 L60 62" fill="none" stroke="#fff0a8" stroke-width="3"/>
        ${K.gloss(30, 18, 8, 3, -35, 0.45)}`, { fit: 0.93 }),
    },
    // Scarab: what comes out of a Scarab-host. A small teal beetle with a split shell, six legs and a pair of horns.
    scarab: {
      body: K.svg(`
        <path d="M30 34 L18 22 M30 62 L16 74 M50 28 L46 12 M50 70 L46 88 M68 34 L78 20 M68 64 L78 80" fill="none" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="46" cy="50" rx="30" ry="24" fill="#2f8aa8"/>
        <path d="M18 50 H76 M50 27 C56 40 56 60 50 73" fill="none" stroke="#1f5a70" stroke-width="3"/>
        <path d="M70 34 C84 36 90 44 90 50 C90 56 84 64 70 66 Z" fill="#1f5a70" stroke-width="3"/>
        <path d="M88 44 L98 38 M88 56 L98 62" fill="none" stroke-width="4" stroke-linecap="round"/>
        <g stroke="none" fill="#f4f1e6"><circle cx="82" cy="45" r="2.6"/><circle cx="82" cy="55" r="2.6"/></g>
        ${K.gloss(34, 38, 10, 4, -20, 0.5)}`, { fit: 0.9 }),
    },
  };
});
})();
