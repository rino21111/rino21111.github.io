/* Bannerfolk · evolution drawings: the Harpy tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const S = K.SKIN;
  // the harpy's face: skin mask, scowl and yellow beak. dy moves it up or down; hook gives the beak a downward hook.
  const face = (dy, hook) => `
      <path d="M36 ${50 + dy} C36 ${40 + dy} 44 ${34 + dy} 54 ${34 + dy} C66 ${34 + dy} 74 ${40 + dy} 74 ${50 + dy} C74 ${58 + dy} 66 ${62 + dy} 55 ${62 + dy} C44 ${62 + dy} 36 ${58 + dy} 36 ${50 + dy} Z" fill="${S}"/>
      ${K.eyes(49, 48 + dy, 13, 3.4)}
      <path d="M43 ${42 + dy} L52 ${45 + dy} M68 ${42 + dy} L60 ${45 + dy}" fill="none" stroke-width="2.6"/>
      ${hook
        ? `<path d="M53 ${51 + dy} C58 ${50 + dy} 64 ${51 + dy} 66 ${55 + dy} C67 ${59 + dy} 64 ${62 + dy} 61 ${61 + dy} C61 ${59 + dy} 59 ${58 + dy} 57 ${58 + dy} L53 ${59 + dy} Z" fill="#f2c14e" stroke-width="2.4"/>`
        : `<path d="M53 ${52 + dy} L62 ${55 + dy} L53 ${59 + dy} Z" fill="#f2c14e" stroke-width="2.4"/>`}`;
  return {

  // Snatcher: a diving grabber. Body flat out in a dive, lilac wings fanned back, a dark crest and rust mane
  // streaming behind, one wing swept forward under the body with rust tips, and a big open gold talon reaching ahead.
  harpy_snatcher: {
    body: K.svg(`
      <path d="M44 40 C34 34 22 32 6 36 C14 40 18 42 20 45 C12 46 6 50 2 56 C14 54 24 54 32 56 Z" fill="#8a5fa8"/>
      <path d="M48 34 C40 22 28 16 12 16 C20 22 24 26 26 30 C30 34 38 38 44 40 Z" fill="#8a5fa8"/>
      <path d="M56 32 C54 20 46 10 34 4 C36 12 38 18 38 24 C42 28 48 32 52 34 Z" fill="#8a5fa8"/>
      <path d="M14 42 C24 42 32 44 40 46 M22 24 C30 28 38 32 44 38" fill="none" stroke="#5f3f7a" stroke-width="2.5"/>
      <path d="M20 68 C18 50 32 40 50 40 C68 40 82 50 82 66 L80 78 C78 88 66 91 48 91 C30 91 20 86 20 76 Z" fill="#9a68bc"/>
      <path d="M24 80 C34 86 62 86 78 80 C76 88 66 91 48 91 C32 91 24 88 24 80 Z" fill="#eadcf2" stroke-width="2.5"/>
      <path d="M30 40 C40 36 46 44 46 54 C46 62 40 66 34 68 L36 62 L28 64 L32 57 L24 56 L30 50 L22 46 Z" fill="#8a5a3a"/>
      <path d="M38 40 C38 30 48 26 60 26 C72 26 82 32 80 44 C74 38 66 36 60 38 C52 36 44 38 38 44 Z" fill="#2e1f36"/>
      <path d="M42 50 C42 40 50 34 60 34 C72 34 80 40 80 50 C80 58 72 62 61 62 C50 62 42 58 42 50 Z" fill="${S}"/>
      ${K.eyes(55, 48, 13, 3.4)}
      <path d="M49 42 L58 45 M74 42 L66 45" fill="none" stroke-width="3"/>
      <path d="M59 51 C64 50 70 51 72 55 C73 59 70 62 67 61 C67 59 65 58 63 58 L59 59 Z" fill="#f2c14e" stroke-width="2.4"/>
      ${K.line('M54 80 L66 86', '#f2c14e', 7.5)}
      <path d="M24 66 C34 58 56 60 72 64 L90 64 L84 70 L92 74 L83 77 L87 83 L74 81 L68 87 L64 81 L56 88 L52 81 L44 87 L42 80 C32 80 24 74 24 66 Z" fill="#7a4c9c"/>
      <path d="M72 64 L90 64 L84 70 L92 74 L83 77 L87 83 L74 81 C77 75 76 69 72 64 Z" fill="#8a5a3a" stroke-width="3"/>
      <path d="M44 80 L48 72 M56 81 L60 72 M66 81 L68 72" fill="none" stroke="#54326e" stroke-width="2.5"/>
      ${K.line('M66 87 L84 80', '#f2c14e', 6.5)}
      ${K.line('M66 87 L88 89', '#f2c14e', 6.5)}
      ${K.line('M66 87 L56 92', '#f2c14e', 6.5)}
      <g fill="#fff6c9" stroke-width="2.6">
        <path d="M82 76 C88 75 93 78 93 84 C90 83 87 83 84 84 Z"/>
        <path d="M86 85 C91 85 95 88 95 93 C92 92 89 92 86 93 Z"/>
        <path d="M58 89 C54 89 50 91 49 95 C52 94 55 94 58 95 Z"/>
      </g>
      <ellipse cx="66" cy="87" rx="8" ry="6.5" fill="#f2c14e" stroke-width="3"/>`, { fit: 0.93 }),
  },

  // Roc: the giant. Brown eagle wings lined with the old purple, a broad plum body, a feathered eagle cap with a crest
  // swept back, a cream breast with chevrons, and a lumpy boulder gripped in gold talons, about to drop.
  harpy_roc: {
    body: K.svg(`
      <path d="M38 58 C20 58 6 46 2 24 L10 26 L3 12 L14 16 L12 2 L22 10 L27 0 C39 12 46 30 46 48 Z" fill="#7a5232"/>
      <path d="M40 54 C28 52 18 44 13 32 C24 34 34 38 44 44 Z" fill="#8a5fa8" stroke-width="3"/>
      <path d="M62 56 C80 56 94 44 98 22 L90 24 L97 10 L86 14 L88 2 L78 10 L73 0 C61 12 56 30 56 46 Z" fill="#7a5232"/>
      <path d="M60 54 C72 52 82 44 87 32 C76 34 66 38 56 44 Z" fill="#8a5fa8" stroke-width="3"/>
      <path d="M20 66 C20 42 35 30 53 30 C71 30 86 42 86 66 L86 78 C86 88 72 91 53 91 C34 91 20 88 20 78 Z" fill="#7a4a8c"/>
      <path d="M26 64 C34 60 62 60 70 64 C74 78 64 89 48 89 C34 89 24 78 26 64 Z" fill="#f1e3c8" stroke-width="3"/>
      <path d="M34 70 L40 74 L46 70 L52 74 L58 70 M38 79 L44 83 L50 79 L56 83" fill="none" stroke="#9a6a48" stroke-width="2.6"/>
      <g fill="#d9ad6a" stroke-width="3.2">
        <path d="M48 26 C40 14 28 7 11 7 C19 15 25 22 33 32 Z"/>
        <path d="M42 32 C33 23 21 19 5 21 C13 28 21 34 29 40 Z"/>
        <path d="M38 40 C30 34 19 32 5 35 C13 40 21 44 29 48 Z"/>
      </g>
      <path d="M41 25 C34 18 26 13 18 11 M36 31 C28 26 20 23 12 22 M33 40 C26 37 19 35 12 35" fill="none" stroke="#8a5a3a" stroke-width="2.2"/>
      <path d="M36 50 C36 38 44 31 54 31 C66 31 74 38 74 48 C74 57 66 61 55 61 C44 61 36 57 36 50 Z" fill="${S}"/>
      <path d="M31 48 C22 28 36 17 54 17 C72 17 86 28 78 48 L73 43 L70 36 L65 41 L61 33 L56 39 L52 33 L47 39 L43 34 L39 42 L36 37 Z" fill="#7a5232"/>
      <path d="M44 24 C48 21 54 20 60 21 M62 25 C66 24 70 25 74 28" fill="none" stroke="#5a3a22" stroke-width="2.2"/>
      ${K.eyes(49, 47, 13, 3.6)}
      <path d="M43 41 L53 44 M69 41 L59 44" fill="none" stroke-width="4"/>
      <path d="M52 50 C58 48 66 50 68 55 C69 60 66 63 62 62 C62 59 60 58 58 58 L52 59 Z" fill="#f2c14e" stroke-width="2.6"/>
      <path d="M84 84 L91 81 L91 87 L97 89 L91 92 L94 97 L86 95 L83 99 L80 94 L74 97 L75 90 Z" fill="#ffe066" stroke-width="3"/>
      <path d="M64 74 L69 68 L78 66 L87 67 L93 72 L95 80 L91 87 L82 91 L71 90 L65 85 L62 79 Z" fill="#9aa0ab"/>
      <path d="M82 78 L90 76 L92 82 L88 87 L81 86 Z" fill="#767c89" stroke="none"/>
      <path d="M68 80 L72 82 L70 86 M86 70 L89 73" fill="none" stroke="#5c6270" stroke-width="2.4"/>
      ${K.line('M56 78 L68 68', '#f2c14e', 7)}
      ${K.line('M67 68 C73 61 82 60 87 64', '#f2c14e', 4.5)}
      ${K.line('M68 68 C71 64 76 63 79 66', '#f2c14e', 4.5)}
      ${K.line('M64 71 C60 70 58 73 60 76', '#f2c14e', 4.5)}
      <g fill="${K.INK}" stroke="none">
        <path d="M85 62 C90 62 93 66 90 71 C89 68 87 67 84 67 Z"/>
        <path d="M77 63 C81 63 83 67 81 71 C80 69 78 68 76 68 Z"/>
        <path d="M62 73 C58 74 58 78 61 81 C61 78 62 77 64 76 Z"/>
      </g>
      <path d="M62 92 L64 97 M70 94 L71 98" fill="none" stroke="${K.INK}" stroke-width="2.6"/>
`, { fit: 0.93 }),
  },

  // Gale: sleek and pale, a swift built for wind. A slim teardrop body leaning into the wind with tail streamers,
  // wings and crest streaming back, and big gust arcs (one curling into a spiral) blowing out ahead of it.
  harpy_gale: {
    body: K.svg(`
      <path d="M58 44 C52 26 38 10 12 0 C16 6 18 10 19 14 C13 12 7 12 1 14 C8 18 12 22 14 26 C9 27 5 29 1 33 C22 34 38 42 46 56 Z" fill="#9db3ef"/>
      <path d="M19 14 C30 20 40 30 48 42 M14 26 C26 30 36 36 44 46" fill="none" stroke="#7088d6" stroke-width="2.5"/>
      <path d="M40 60 C28 60 14 64 1 70 C6 62 12 57 18 54 C12 52 6 48 2 43 C18 42 32 46 44 50 Z" fill="#a58ad8"/>
      ${K.line('M24 87 C16 84 10 83 3 84', '#e2e9ff', 3)}
      ${K.line('M26 89 C18 91 12 93 5 93', '#e2e9ff', 3)}
      <path d="M56 34 C72 34 82 46 80 62 C78 78 66 87 50 88 L20 88 C26 82 30 74 30 62 C30 44 42 34 56 34 Z" fill="#b2a2e8"/>
      <path d="M31 70 C36 76 42 76 47 70 C52 76 58 76 63 70 C68 76 74 75 79 68 C76 80 66 87 50 88 L22 88 C27 83 30 77 31 70 Z" fill="#f4f6ff" stroke-width="2.5"/>
      ${K.line('M8 66 C16 62 24 60 32 59', '#ffffff', 2.2)}
      <path d="M32 46 C26 34 38 24 54 25 C66 25 78 32 76 44 C70 37 62 35 54 37 C46 35 38 38 32 46 Z" fill="#33305e"/>
      ${K.line('M40 28 C32 22 22 20 12 22', '#e2e9ff', 3)}
      ${K.line('M54 25 C48 16 40 12 30 10', '#e2e9ff', 3)}
      ${face(0, 0)}
      ${K.line('M80 20 C88 20 94 26 94 34', '#ffffff', 4.5)}
      ${K.line('M80 44 C90 41 95 49 92 55 C89 60 83 57 85 52', '#ffffff', 4.5)}
      ${K.line('M84 70 C90 70 94 74 94 80', '#ffffff', 4.5)}`, { fit: 0.93 }),
  },

  // Storm-harpy: the gale grown into a thundercloud. The same swept-back wings turned slate with jagged lightning
  // tips and a bolt along the lead feather, a storm-cloud crown, glowing eyes, and a billowing cloud skirt raining.
  harpy_storm: {
    body: K.svg(`
      <path d="M58 44 C52 26 38 10 12 0 L18 9 L3 8 L14 17 L1 21 L14 27 L1 33 C22 34 38 42 46 56 Z" fill="#454a74"/>
      <path d="M24 26 C34 30 40 36 46 46" fill="none" stroke="#2c2f52" stroke-width="2.5"/>
      ${K.line('M34 26 L24 19 L28 16 L17 9 L21 7 L11 2', '#ffe066', 2.6)}
      <path d="M40 60 C28 60 14 64 1 70 L9 61 L1 57 L12 53 L2 44 C18 42 32 46 44 50 Z" fill="#454a74"/>
      <path d="M10 62 C18 58 26 56 34 56" fill="none" stroke="#2c2f52" stroke-width="2.5"/>
      <path d="M56 34 C72 34 82 46 80 62 L80 72 L28 72 C28 48 40 34 56 34 Z" fill="#5d628f"/>
      <path d="M30 64 C40 59 66 59 76 63 C84 62 90 68 87 75 C92 81 86 88 79 86 C75 91 67 91 63 87 C58 91 49 91 45 87 C40 91 32 91 28 86 C20 88 15 81 20 76 C15 70 22 62 30 64 Z" fill="#b6bdd8"/>
      <path d="M30 78 C34 82 40 82 44 78 M58 79 C62 83 68 83 72 79" fill="none" stroke="#8a92b6" stroke-width="2.5"/>
      <path d="${K.fluff(54, 26, 27, 12, 10)}" fill="#6f7499"/>
      <path d="M58 12 L50 26 L57 26 L52 37" fill="none" stroke="${K.INK}" stroke-width="6.5"/>
      <path d="M58 12 L50 26 L57 26 L52 37" fill="none" stroke="#ffe066" stroke-width="3"/>
      <path d="M36 50 C36 40 44 34 54 34 C66 34 74 40 74 50 C74 58 66 62 55 62 C44 62 36 58 36 50 Z" fill="${S}"/>
      <g stroke="none" fill="#ffe066" opacity=".8"><circle cx="49" cy="48" r="6"/><circle cx="62" cy="48" r="6"/></g>
      ${K.eyes(49, 48, 13, 3.4)}
      <path d="M42 41 L53 45 M69 41 L59 45" fill="none" stroke-width="3"/>
      <path d="M53 52 L62 55 L53 59 Z" fill="#f2c14e" stroke-width="2.4"/>
      <g stroke-width="2.2" fill="#5dade2"><path d="M12 90 C12 94 18 94 18 90 L15 84 Z"/><path d="M33 92 C33 96 39 96 39 92 L36 86 Z"/><path d="M52 92 C52 96 58 96 58 92 L55 86 Z"/><path d="M71 92 C71 96 77 96 77 92 L74 86 Z"/><path d="M88 90 C88 94 94 94 94 90 L91 84 Z"/></g>`, { fit: 0.93 }),
  },
    // ---- third steps (FO.flags.evo3) ----
  // Griffin: the roc has come down to earth on four feet. The same great brown wings and hooked beak on a tawny
  // lion's body, with a white eagle's hood and ear tufts, a feathered ruff, a tufted tail and yellow talons in front.
  harpy_griffin: {
    body: K.svg(`
      <path d="M38 58 C20 58 6 46 2 24 L10 26 L3 12 L14 16 L12 2 L22 10 L27 0 C39 12 46 30 46 48 Z" fill="#7a5232"/>
      <path d="M40 54 C28 52 18 44 13 32 C24 34 34 38 44 44 Z" fill="#c98a3c" stroke-width="3"/>
      <path d="M62 56 C80 56 94 44 98 22 L90 24 L97 10 L86 14 L88 2 L78 10 L73 0 C61 12 56 30 56 46 Z" fill="#7a5232"/>
      <path d="M60 54 C72 52 82 44 87 32 C76 34 66 38 56 44 Z" fill="#c98a3c" stroke-width="3"/>
      ${K.line('M82 80 C95 80 99 68 93 60', '#d9a24e', 4.5)}
      <path d="M93 61 C86 57 88 47 95 50 C100 53 98 60 93 61 Z" fill="#7a5232" stroke-width="3"/>
      <path d="M20 70 C20 50 35 42 53 42 C71 42 86 50 86 70 L86 80 C86 89 72 92 53 92 C34 92 20 89 20 80 Z" fill="#d9a24e"/>
      <path d="M36 74 C42 70 62 70 68 74 C70 84 62 90 52 90 C42 90 34 84 36 74 Z" fill="#f1dba4" stroke-width="3"/>
      <path d="M70 66 C78 66 84 72 84 80" fill="none" stroke="#b07a2e" stroke-width="2.6"/>
      <path d="M27 58 L33 68 L40 60 L47 70 L54 61 L61 70 L68 60 L75 68 L81 58 C76 48 32 48 27 58 Z" fill="#f4efe2" stroke-width="3"/>
      <path d="M35 22 L30 4 L46 14 Z M73 22 L78 4 L62 14 Z" fill="#f4efe2"/>
      <path d="M36 46 C36 34 44 27 54 27 C66 27 74 34 74 44 C74 53 66 57 55 57 C44 57 36 53 36 46 Z" fill="${S}"/>
      <path d="M31 44 C22 24 36 13 54 13 C72 13 86 24 78 44 L73 39 L70 32 L65 37 L61 29 L56 35 L52 29 L47 35 L43 30 L39 38 L36 33 Z" fill="#f4efe2"/>
      <path d="M44 20 C48 17 54 16 60 17 M62 21 C66 20 70 21 74 24" fill="none" stroke="#c9c0aa" stroke-width="2.2"/>
      ${K.eyes(49, 43, 13, 3.6)}
      <path d="M43 37 L53 40 M69 37 L59 40" fill="none" stroke-width="4"/>
      <path d="M52 46 C58 44 66 46 68 51 C69 56 66 59 62 58 C62 55 60 54 58 54 L52 55 Z" fill="#f2c14e" stroke-width="2.6"/>
      <g fill="#f2c14e" stroke-width="2.6"><path d="M28 86 C28 82 40 82 40 86 L42 94 L37 91 L34 95 L31 91 L26 94 Z"/><path d="M60 86 C60 82 72 82 72 86 L74 94 L69 91 L66 95 L63 91 L58 94 Z"/></g>`, { fit: 0.93 }),
  },
  // Tempest: the storm has swallowed the harpy from the waist down. Black wings edged with lightning, a crown of
  // three bolts, and where the cloud skirt was a spinning funnel with stones caught up in it.
  harpy_tempest: {
    body: K.svg(`
      <path d="M58 40 C52 24 38 10 12 0 L18 9 L3 8 L14 17 L1 21 L14 27 L1 33 C22 34 38 40 46 52 Z" fill="#2f3560"/>
      ${K.line('M36 26 L26 19 L30 16 L19 9 L23 7 L13 2', '#ffe066', 2.6)}
      <path d="M40 56 C28 56 14 60 1 66 L9 57 L1 53 L12 49 L2 40 C18 38 32 42 44 46 Z" fill="#2f3560"/>
      ${K.line('M30 50 L20 50 L24 54 L12 56', '#ffe066', 2.4)}
      <path d="M22 58 C40 53 68 53 86 58 C82 70 72 76 65 82 C60 88 56 92 52 98 C50 90 44 84 37 80 C29 74 25 66 22 58 Z" fill="#8f97bb"/>
      <path d="M27 65 C42 61 66 61 80 65 M35 75 C46 72 60 72 69 76 M45 86 C50 84 55 84 59 87" fill="none" stroke="#5d628f" stroke-width="2.6"/>
      <path d="M56 30 C72 30 82 42 80 58 L28 58 C28 44 40 30 56 30 Z" fill="#454a74"/>
      <path d="${K.fluff(54, 24, 28, 12, 10)}" fill="#3c4068"/>
      ${K.line('M38 18 L34 10 L39 9 L35 2', '#ffe066', 2.6)}${K.line('M55 14 L51 7 L56 6 L53 0', '#ffe066', 2.6)}${K.line('M71 18 L75 10 L70 9 L74 2', '#ffe066', 2.6)}
      <path d="M36 48 C36 38 44 32 54 32 C66 32 74 38 74 48 C74 56 66 60 55 60 C44 60 36 56 36 48 Z" fill="${S}"/>
      <g stroke="none" fill="#ffe066" opacity=".85"><circle cx="49" cy="46" r="6.5"/><circle cx="62" cy="46" r="6.5"/></g>
      ${K.eyes(49, 46, 13, 3.4)}
      <path d="M42 39 L53 43 M69 39 L59 43" fill="none" stroke-width="3.4"/>
      <path d="M53 49 C58 48 64 49 66 53 C67 57 64 60 61 59 C61 57 59 56 57 56 L53 57 Z" fill="#f2c14e" stroke-width="2.4"/>
      <g fill="#9aa0ab" stroke-width="2.2"><path d="M9 78 l6 -2 l3 4 l-4 4 Z"/><path d="M87 72 l6 1 l1 5 l-6 1 Z"/><path d="M76 89 l4 -3 l4 3 l-3 4 Z"/></g>
      ${K.line('M12 90 C22 96 34 96 43 92', '#ffffff', 3)}${K.line('M62 95 C73 97 85 93 91 85', '#ffffff', 3)}`, { fit: 0.93 }),
  },
    // ---- /third steps ----
  };
});
})();
