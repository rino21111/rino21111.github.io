/* Bannerfolk · evolution drawings: the Ghost's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2) */
(function () {
'use strict';
FO.addArt(K => {
  // the family's sheet: a rounded top and a ragged hem; `hem` shifts the tatters
  const sheet = (c, top, hem) => `<path d="M18 56 C18 ${top + 18} 34 ${top} 52 ${top} C70 ${top} 86 ${top + 18} 86 56 L86 ${90 - hem} C82 ${92 - hem} 78 86 75 83 C71 88 68 92 64 90 C60 88 56 84 52 83 C48 86 44 92 40 90 C36 88 33 84 29 83 C26 86 22 ${92 - hem} 18 ${90 - hem} Z" fill="${c}"/>`;
  const hollow = (x, y, rx, ry, glow) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#1c1d22" stroke="none"/>${glow ? `<circle cx="${x}" cy="${y + 1}" r="${(rx * 0.42).toFixed(1)}" fill="${glow}" stroke="none"/>` : ''}`;
  return {
    // Possessor: it has learnt to reach. One long arm of itself stretched out ahead ending in a grasping hand, the
    // eyes gone violet and intent.
    ghost_possessor: {
      body: K.svg(`
        ${sheet('#ece8fb', 12, 0)}
        <path d="M80 50 C90 44 98 46 100 52 C96 52 94 54 94 58 C90 56 86 58 84 62 Z" fill="#ece8fb" stroke-width="3"/>
        <path d="M94 48 L99 42 M97 51 L104 49 M96 56 L102 59" fill="none" stroke-width="2.6"/>
        <path d="M18 64 C10 62 8 70 12 74 C14 70 16 68 19 68 Z" fill="#ece8fb" stroke-width="3"/>
        <g stroke-width="2.4" fill="#b9a2ff"><circle cx="46" cy="46" r="6.5"/><circle cx="68" cy="46" r="6.5"/></g>
        ${K.eye(48, 46, 3)}${K.eye(70, 46, 3)}
        <path d="M38 37 L52 41 M76 37 L62 41" fill="none" stroke-width="3"/>
        <path d="M48 62 Q57 68 66 62" fill="none" stroke-width="3.4"/>
        ${K.gloss(32, 30, 9, 4.5, -45, 0.8)}
        ${K.lid(46, 46, 6.8, 6.8, '#ece8fb')}${K.lid(68, 46, 6.8, 6.8, '#ece8fb')}`),
    },
    // Puppeteer: both hands up and out, threads of light hanging from every finger, and a showman's grin.
    ghost_puppet: {
      body: K.svg(`
        <path d="M22 44 C10 38 4 28 6 18 C12 22 18 24 24 30 Z M82 44 C94 38 100 28 98 18 C92 22 86 24 80 30 Z" fill="#e4dcfb" stroke-width="3"/>
        <path d="M6 18 V40 M12 22 V46 M98 18 V40 M92 22 V46" fill="none" stroke="#b9a2ff" stroke-width="2"/>
        <g stroke-width="2" fill="#b9a2ff"><circle cx="6" cy="42" r="3"/><circle cx="12" cy="48" r="3"/><circle cx="98" cy="42" r="3"/><circle cx="92" cy="48" r="3"/></g>
        ${sheet('#e4dcfb', 12, 0)}
        <g stroke-width="2.4" fill="#b9a2ff"><circle cx="42" cy="44" r="6.5"/><circle cx="64" cy="44" r="6.5"/></g>
        ${K.eye(43, 45, 3)}${K.eye(65, 45, 3)}
        <path d="M34 35 L48 38 M72 35 L58 38" fill="none" stroke-width="3"/>
        <path d="M38 58 C44 70 62 70 68 58 C58 62 48 62 38 58 Z" fill="#1c1d22" stroke-width="2.6"/>
        ${K.gloss(32, 28, 9, 4.5, -45, 0.8)}
        ${K.lid(42, 44, 6.8, 6.8, '#e4dcfb')}${K.lid(64, 44, 6.8, 6.8, '#e4dcfb')}`),
    },
    // Body-thief: it kept one. A stolen helmet sits crooked on the sheet and a stolen cloak is knotted round it,
    // the face underneath pleased with itself.
    ghost_thief: {
      body: K.svg(`
        <path d="M14 60 C8 74 10 86 16 92 C24 86 30 80 30 70 Z M90 60 C96 74 94 86 88 92 C80 86 74 80 74 70 Z" fill="#7a3a8a" stroke-width="3"/>
        ${sheet('#dcd2f7', 16, 0)}
        <path d="M22 62 C34 70 70 70 82 62 L84 70 C70 78 34 78 20 70 Z" fill="#7a3a8a" stroke-width="3"/>
        <circle cx="52" cy="71" r="5" fill="#f2c14e" stroke-width="2.4"/>
        <path d="M24 34 C22 14 38 4 54 4 C70 4 84 14 82 32 C66 26 40 26 24 34 Z" fill="#8f96a3" transform="rotate(-9 52 20)"/>
        <path d="M30 28 C44 22 62 22 78 26" fill="none" stroke="#5f6672" stroke-width="3" transform="rotate(-9 52 20)"/>
        <path d="M52 2 C56 -4 62 -2 62 4" fill="none" stroke="#c8453a" stroke-width="4" transform="rotate(-9 52 20)"/>
        <g stroke-width="2.4" fill="#b9a2ff"><circle cx="44" cy="46" r="6"/><circle cx="66" cy="46" r="6"/></g>
        ${K.eye(46, 47, 2.8)}${K.eye(68, 47, 2.8)}
        <path d="M46 58 Q56 66 68 56" fill="none" stroke-width="3.4"/>
        ${K.lid(44, 46, 6.3, 6.3, '#dcd2f7')}${K.lid(66, 46, 6.3, 6.3, '#dcd2f7')}`),
    },
    // Wraith: the sheet gone thin and blue, a deep hood of it over hollow eyes, frost on the hem and long
    // cold fingers.
    ghost_wraith: {
      body: K.svg(`
        <path d="M18 62 C8 62 4 72 8 80 M86 60 C96 60 100 70 96 78" fill="none" stroke-width="7"/>
        <path d="M18 62 C8 62 4 72 8 80 M86 60 C96 60 100 70 96 78" fill="none" stroke="#cfe6f7" stroke-width="3.4"/>
        <path d="M6 82 L4 88 M9 82 L10 89 M95 80 L93 87 M98 80 L100 86" fill="none" stroke-width="2.4"/>
        ${sheet('#cfe6f7', 8, 0)}
        <path d="M28 54 C26 30 38 18 52 18 C66 18 78 30 76 54 C70 66 34 66 28 54 Z" fill="#1c2a3a"/>
        ${hollow(44, 44, 5.5, 6.5, '#8fd8ff')}${hollow(62, 44, 5.5, 6.5, '#8fd8ff')}
        <path d="M46 58 L50 55 L54 58 L58 55 L62 58" fill="none" stroke="#8fd8ff" stroke-width="2.2"/>
        <path d="M24 78 L28 72 L32 78 M44 80 L48 74 L52 80 M66 78 L70 72 L74 78" fill="none" stroke="#ffffff" stroke-width="2.4"/>
        <g stroke="none" fill="#ffffff"><circle cx="12" cy="40" r="2"/><circle cx="92" cy="34" r="2.4"/><circle cx="88" cy="50" r="1.6"/></g>
        ${K.lid(44, 44, 5.8, 6.8, '#1c2a3a')}${K.lid(62, 44, 5.8, 6.8, '#1c2a3a')}`),
    },
    // Spectre: barely there. Only the outline and the face are solid; the rest is see-through, with a sword stuck
    // harmlessly through the middle of it.
    ghost_spectre: {
      body: K.svg(`
        <path d="M18 56 C18 30 34 12 52 12 C70 12 86 30 86 56 L86 90 C82 92 78 86 75 83 C71 88 68 92 64 90 C60 88 56 84 52 83 C48 86 44 92 40 90 C36 88 33 84 29 83 C26 86 22 92 18 90 Z" fill="#bfe0f2" opacity=".45" stroke="#1c1d22"/>
        <path d="M18 56 C18 30 34 12 52 12 C70 12 86 30 86 56 L86 90 C82 92 78 86 75 83 C71 88 68 92 64 90 C60 88 56 84 52 83 C48 86 44 92 40 90 C36 88 33 84 29 83 C26 86 22 92 18 90 Z" fill="none" stroke-dasharray="9 6"/>
        <path d="M4 78 L96 62" fill="none" stroke-width="7"/>
        <path d="M4 78 L96 62" fill="none" stroke="#cfd6de" stroke-width="3.4"/>
        <path d="M10 70 L14 86" fill="none" stroke-width="5"/>
        ${hollow(44, 42, 6, 7, '#ffffff')}${hollow(64, 42, 6, 7, '#ffffff')}
        <ellipse cx="54" cy="58" rx="5" ry="4" fill="#1c1d22" stroke="none"/>
        ${K.gloss(32, 28, 9, 4.5, -45, 0.9)}
        ${K.lid(44, 42, 6.3, 7.3, '#bfe0f2')}${K.lid(64, 42, 6.3, 7.3, '#bfe0f2')}`),
    },
    // Dread-wraith: winter itself in a sheet. A crown of icicles, a long jaw of them, the hem frozen into spikes
    // and the eyes white.
    ghost_dread: {
      body: K.svg(`
        <path d="M28 20 L24 2 L36 14 L42 -2 L50 12 L58 -2 L64 14 L76 2 L74 20 Z" fill="#e8f6ff" stroke-width="3"/>
        <path d="M18 56 C18 30 34 14 52 14 C70 14 86 30 86 56 L90 92 L78 80 L72 94 L62 80 L52 94 L42 80 L32 94 L26 80 L14 92 Z" fill="#a8d4f0"/>
        <path d="M28 56 C26 34 38 24 52 24 C66 24 78 34 76 56 C70 68 34 68 28 56 Z" fill="#12202e"/>
        ${hollow(44, 44, 6, 6.5, '#ffffff')}${hollow(62, 44, 6, 6.5, '#ffffff')}
        <path d="M36 37 L50 41 M70 37 L56 41" fill="none" stroke="#a8d4f0" stroke-width="2.6"/>
        <path d="M40 56 L43 66 L46 57 L50 68 L54 57 L58 66 L61 56" fill="#e8f6ff" stroke-width="1.8"/>
        <path d="M12 60 L2 54 L8 66 L0 72 L12 72 Z M92 58 L102 52 L96 64 L104 70 L92 70 Z" fill="#e8f6ff" stroke-width="2.6"/>
        <g stroke="none" fill="#ffffff"><circle cx="10" cy="34" r="2.4"/><circle cx="94" cy="30" r="2"/><circle cx="6" cy="46" r="1.6"/><circle cx="96" cy="44" r="1.6"/></g>
        ${K.lid(44, 44, 6.3, 6.8, '#12202e')}${K.lid(62, 44, 6.3, 6.8, '#12202e')}`, { fit: 0.9 }),
    },
  };
});
})();
