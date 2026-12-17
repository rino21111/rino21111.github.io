/* Bannerfolk · evolution drawings: the Siren's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2) */
(function () {
'use strict';
FO.addArt(K => {
  // the family: a rock, a fish's tail curled up on it, a girl from the waist up with a great deal of hair, singing
  const rock = c => `<path d="M6 82 C6 70 26 64 50 64 C74 64 94 70 94 82 C94 90 80 92 50 92 C20 92 6 90 6 82 Z" fill="${c}"/>`;
  const tail = (c, d) => `<path d="M30 70 C22 60 8 62 4 50 C14 52 20 48 24 44 C30 50 38 58 42 68 Z" fill="${c}"/>
      <path d="M30 66 C30 56 40 52 52 52 C66 52 74 58 74 68 C74 78 64 82 52 82 C40 82 30 78 30 66 Z" fill="${c}"/>
      <path d="M38 62 C44 66 60 66 68 62 M36 70 C44 75 60 75 70 70" fill="none" stroke="${d}" stroke-width="2.4"/>`;
  const head = skin => `<path d="M36 44 C36 30 44 22 55 22 C66 22 74 30 74 44 C74 54 66 60 55 60 C44 60 36 54 36 44 Z" fill="${skin}"/>`;
  const hair = c => `<path d="M30 60 C22 40 30 14 54 12 C76 12 86 30 80 58 C78 44 74 32 62 28 C50 26 40 30 36 40 C34 48 34 54 30 60 Z" fill="${c}"/>`;
  const sing = (c, open) => `${K.eyes(50, 42, 14, 3.4)}<ellipse cx="58" cy="52" rx="${open || 4}" ry="${(open || 4) * 1.25}" fill="${c || '#5a0f0f'}" stroke-width="2.4"/>`;
  const note = (x, y, c) => `<path d="M${x} ${y} V${y + 14} M${x} ${y} L${x + 8} ${y - 2} V${y + 10}" fill="none" stroke="${c}" stroke-width="3"/><g stroke="none" fill="${c}"><ellipse cx="${x - 3}" cy="${y + 15}" rx="4" ry="3"/><ellipse cx="${x + 5}" cy="${y + 11}" rx="4" ry="3"/></g>`;
  const heart = (x, y, s) => `<path d="M${x} ${y + 3 * s} C${x - 6 * s} ${y - 3 * s} ${x - 2 * s} ${y - 6 * s} ${x} ${y - 2 * s} C${x + 2 * s} ${y - 6 * s} ${x + 6 * s} ${y - 3 * s} ${x} ${y + 3 * s} Z" fill="#e86a9a" stroke-width="1.8"/>`;
  return {
    // Lorelei: the one on the rock in the river. Long gold hair she is combing, a pink tail, and the notes she
    // sings come out as hearts.
    siren_lorelei: {
      body: K.svg(`
        ${rock('#8d877b')}${tail('#e88aa8', '#b85a7a')}${head(K.SKIN)}
        <path d="M30 60 C20 40 28 14 54 12 C78 12 88 30 82 58 C84 70 80 82 74 88 C76 74 76 60 72 48 C70 36 62 28 54 28 C44 28 38 34 36 42 C34 54 34 70 26 84 C22 76 26 68 30 60 Z" fill="#f2c94a"/>
        ${K.eyes(50, 42, 14, 3.4)}
        <path d="M52 51 C55 49 58 49 60 51 C62 49 64 50 64 52 C62 56 56 56 52 52 Z" fill="#e2574c" stroke-width="2"/>
        <g stroke="none" fill="#f08f8a" opacity=".6"><ellipse cx="44" cy="50" rx="4" ry="2.4"/><ellipse cx="68" cy="50" rx="4" ry="2.4"/></g>
        <path d="M82 40 H96 V46 H82 Z" fill="#c9a84a" stroke-width="2.2"/><path d="M84 46 V54 M88 46 V55 M92 46 V54" fill="none" stroke="#c9a84a" stroke-width="2.4"/>
        ${heart(90, 22, 1.2)}${heart(10, 30, 0.9)}${heart(18, 14, 0.7)}`, { fit: 0.94 }),
    },
    // Drowner: she has been under a long time. Grey-green skin, weed for hair, pale lamp eyes, and the rock is
    // going under in a rising pool.
    siren_drowner: {
      body: K.svg(`
        <path d="M0 84 C0 72 22 66 50 66 C78 66 100 72 100 84 C100 92 80 94 50 94 C20 94 0 92 0 84 Z" fill="#3a8fb2" stroke-width="3"/>
        <path d="M8 80 C20 76 30 78 40 80 M60 82 C72 78 84 80 94 82" fill="none" stroke="#bfe6f7" stroke-width="2.4"/>
        ${tail('#2a6a6a', '#1a4a4a')}${head('#a8c8b8')}
        <path d="M30 60 C22 40 30 14 54 12 C76 12 86 30 80 58 C82 68 86 74 82 86 C78 76 76 64 76 52 C74 38 66 28 56 28 C46 28 38 32 36 42 C36 56 30 68 24 82 C20 72 26 66 30 60 Z" fill="#2f5a3a"/>
        <path d="M26 30 C22 40 24 52 20 62 M84 30 C88 40 86 50 90 60" fill="none" stroke="#4f8a4a" stroke-width="3"/>
        <g stroke-width="2.4" fill="#eaffd8"><circle cx="50" cy="42" r="5"/><circle cx="64" cy="42" r="5"/></g>
        <g stroke="none" fill="#1c1d22"><circle cx="50" cy="42" r="1.6"/><circle cx="64" cy="42" r="1.6"/></g>
        ${K.lid(50, 42, 5.3, 5.3, '#a8c8b8')}${K.lid(64, 42, 5.3, 5.3, '#a8c8b8')}
        <path d="M50 52 Q57 56 64 52" fill="none" stroke-width="2.8"/>
        <g stroke-width="1.8" fill="#bfe6f7"><circle cx="90" cy="24" r="3.4"/><circle cx="12" cy="40" r="2.6"/><circle cx="94" cy="44" r="2.2"/></g>`, { fit: 0.92 }),
    },
    // Tide-caller: the sea comes when she calls. A crown of coral and shell, a conch at her lips, and a wave
    // standing up behind her about to fall.
    siren_tide: {
      body: K.svg(`
        <path d="M0 70 C4 30 30 6 62 4 C86 4 100 20 96 36 C90 26 78 24 70 30 C84 34 90 46 86 60 C92 66 98 72 100 84 H0 Z" fill="#3a8fb2"/>
        <path d="M62 4 C74 8 80 16 78 26 M10 60 C16 44 26 30 40 22" fill="none" stroke="#eaf7ff" stroke-width="3.4"/>
        <g stroke="none" fill="#eaf7ff"><circle cx="92" cy="30" r="3"/><circle cx="98" cy="42" r="2.4"/><circle cx="84" cy="14" r="2.4"/></g>
        ${rock('#6e7a86')}${tail('#2f7fb2', '#1f5a86')}${head(K.SKIN)}${hair('#1f5a86')}
        <path d="M36 22 L34 8 L42 16 L46 2 L52 14 L58 2 L62 16 L70 8 L68 22 Z" fill="#f08a6a" stroke-width="2.6"/>
        <circle cx="52" cy="16" r="2.6" fill="#f4f1e6" stroke-width="1.6"/>
        ${K.eyes(50, 42, 14, 3.4)}
        <path d="M58 50 C64 46 76 44 84 50 C86 56 80 60 72 58 C66 58 60 56 58 50 Z" fill="#f7e3c8" stroke-width="2.6"/>
        <path d="M66 48 C68 52 72 54 78 54" fill="none" stroke="#d8a888" stroke-width="2"/>`, { fit: 0.9 }),
    },
    // Muse: she sings for her own side. A laurel wreath, a white drape over one shoulder and a small lyre, her tail
    // gone gold.
    siren_muse: {
      body: K.svg(`
        ${rock('#b8b2a6')}${tail('#d8b24a', '#a8842a')}${head(K.SKIN)}${hair('#6b4a35')}
        <path d="M30 28 C36 18 46 14 54 14 C64 14 74 18 78 28" fill="none" stroke-width="7"/><path d="M30 28 C36 18 46 14 54 14 C64 14 74 18 78 28" fill="none" stroke="#6cbf78" stroke-width="3.4"/>
        <g stroke-width="1.8" fill="#6cbf78"><ellipse cx="32" cy="24" rx="4" ry="2.4" transform="rotate(-50 32 24)"/><ellipse cx="42" cy="16" rx="4" ry="2.4" transform="rotate(-25 42 16)"/><ellipse cx="66" cy="16" rx="4" ry="2.4" transform="rotate(25 66 16)"/><ellipse cx="76" cy="24" rx="4" ry="2.4" transform="rotate(50 76 24)"/></g>
        <path d="M34 62 C44 56 60 58 72 66 C66 72 46 74 34 68 Z" fill="#f7f7fb" stroke-width="2.6"/>
        ${sing()}
        <path d="M80 40 C74 52 78 66 88 68 C98 66 102 52 96 40" fill="none" stroke-width="7"/><path d="M80 40 C74 52 78 66 88 68 C98 66 102 52 96 40" fill="none" stroke="#c9a84a" stroke-width="3.4"/>
        <path d="M80 42 H96 M84 42 V66 M88 42 V68 M92 42 V66" fill="none" stroke="#f4ecd0" stroke-width="1.8"/>
        ${note(12, 22, '#c9a84a')}`, { fit: 0.92 }),
    },
    // War-singer: the same song with a drum under it. A crested helmet pushed back on her hair, a red stripe across
    // her eyes, and a war drum on the rock.
    siren_war: {
      body: K.svg(`
        ${rock('#8d877b')}${tail('#b23a3a', '#7a1c1c')}${head(K.SKIN)}${hair('#2a2c36')}
        <path d="M34 30 C34 12 46 6 56 6 C68 6 78 14 78 30 C66 24 46 24 34 30 Z" fill="#c9a84a" stroke-width="3"/>
        <path d="M56 6 C52 -4 66 -6 72 0 C78 6 76 14 72 18 C72 10 66 6 56 6 Z" fill="#c8102e" stroke-width="2.6"/>
        <path d="M38 40 H74 V45 H38 Z" fill="#c8102e" stroke="none"/>
        ${sing('#5a0f0f', 5)}
        <path d="M34 34 L46 39 M74 34 L62 39" fill="none" stroke-width="3"/>
        <path d="M76 62 H98 V84 H76 Z" fill="#8a5a36" stroke-width="3"/>
        <ellipse cx="87" cy="62" rx="11" ry="4.5" fill="#f4ecd0" stroke-width="3"/>
        <path d="M78 66 L84 82 L90 66 L96 82" fill="none" stroke="#c9a84a" stroke-width="2"/>
        <path d="M70 52 L84 58" fill="none" stroke-width="5"/><path d="M70 52 L84 58" fill="none" stroke="#f4ecd0" stroke-width="2.2"/>
        ${note(10, 24, '#c8102e')}`, { fit: 0.92 }),
    },
    // Diva: the top of her range. A tower of piled-up hair with a comb in it, pearls, the mouth wide open on a
    // note that is breaking a wine glass in mid-air.
    siren_diva: {
      body: K.svg(`
        ${rock('#8d877b')}${tail('#8a4ab8', '#5f2f86')}${head(K.SKIN)}
        <path d="M30 58 C24 40 28 26 36 20 C30 8 44 -4 56 0 C70 -4 82 8 76 20 C84 28 86 44 80 58 C78 46 74 34 62 30 C50 28 40 32 36 42 C34 48 34 54 30 58 Z" fill="#f4f1e6"/>
        <path d="M40 16 C46 10 64 10 70 16 M44 6 C50 2 60 2 66 6" fill="none" stroke="#cfc8bb" stroke-width="2.6"/>
        <path d="M66 -2 L80 -8 L76 6 Z" fill="#e86a9a" stroke-width="2.4"/>
        <path d="M44 36 L52 40 M72 36 L64 40" fill="none" stroke-width="2.8"/>
        ${K.eyes(50, 43, 14, 3)}
        <ellipse cx="58" cy="53" rx="6.5" ry="7" fill="#5a0f0f" stroke-width="2.6"/><path d="M53 49 H63" fill="none" stroke="#ffffff" stroke-width="2"/>
        <g stroke-width="1.8" fill="#ffffff"><circle cx="42" cy="62" r="2.6"/><circle cx="48" cy="65" r="2.6"/><circle cx="55" cy="66" r="2.6"/><circle cx="62" cy="65" r="2.6"/><circle cx="68" cy="62" r="2.6"/></g>
        <path d="M84 34 L98 34 L94 46 C93 50 89 50 88 46 Z M91 49 V58 M86 59 H96" fill="none" stroke="#bfe6f7" stroke-width="2.6"/>
        <path d="M86 28 L82 22 M92 28 V20 M98 30 L102 24 M100 40 L106 40" fill="none" stroke="#e86a9a" stroke-width="2.6"/>
        ${note(8, 20, '#e86a9a')}`, { fit: 0.9 }),
    },
  };
});
})();
