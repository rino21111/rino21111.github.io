/* Bannerfolk · evolution drawings: the Hydra hatchling and its tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2).
   The old Hydra is this tree's first step on one branch and keeps its drawing from art.js. */
(function () {
'use strict';
FO.addArt(K => {
  // the family: a low round body and necks coming up out of it, each ending in a blunt head. One neck:
  // from (x0, 58) up to a head at (hx, hy); c = neck, h = head, e = eye colour (null: a plain eye)
  const neck = (x0, hx, hy, c, h, e, w) => {
    const W = w || 8, mx = (x0 + hx) / 2 + (hx > 50 ? 4 : -4), my = (58 + hy) / 2;
    return `<path d="M${x0 - W} 60 C${mx - W} ${my + 6} ${hx - W} ${hy + 18} ${hx - W + 1} ${hy + 6} L${hx + W - 1} ${hy + 6} C${hx + W} ${hy + 18} ${mx + W} ${my + 6} ${x0 + W} 60 Z" fill="${c}"/>
      <path d="M${hx - 12} ${hy + 4} C${hx - 14} ${hy - 6} ${hx - 6} ${hy - 12} ${hx + 2} ${hy - 12} C${hx + 12} ${hy - 12} ${hx + 16} ${hy - 4} ${hx + 14} ${hy + 3} C${hx + 10} ${hy + 9} ${hx - 6} ${hy + 10} ${hx - 12} ${hy + 4} Z" fill="${h}"/>
      ${e ? `<circle cx="${hx + 4}" cy="${hy - 4}" r="3" fill="${e}" stroke-width="1.8"/><circle cx="${hx + 4.6}" cy="${hy - 4}" r="1.1" fill="#1c1d22" stroke="none"/>${K.lid(hx + 4, hy - 4, 3.3, 3.3, h)}` : K.eye(hx + 4, hy - 4, 2.6)}
      <path d="M${hx - 4} ${hy + 4} L${hx + 12} ${hy + 2} M${hx + 2} ${hy + 3} L${hx + 3} ${hy + 7}" fill="none" stroke-width="2.2"/>`;
  };
  const belly = (c, d) => `<path d="M10 76 C10 62 26 54 50 54 C74 54 90 62 90 76 C90 88 76 91 50 91 C24 91 10 88 10 76 Z" fill="${c}"/><path d="M20 78 C34 84 66 84 80 78 M24 68 C36 72 64 72 76 68" fill="none" stroke="${d}" stroke-width="2.5"/>`;
  const tongue = (x, y) => `<path d="M${x} ${y} L${x + 6} ${y - 2} L${x + 2} ${y + 4}" fill="none" stroke="#e2574c" stroke-width="2.4"/>`;
  return {
    // Hydra hatchling: just out of the egg, and already two of it. Short necks, big heads, a piece of shell still
    // stuck to its back.
    hydraling: {
      body: K.svg(`
        ${belly('#6cbf78', '#4f9a5b')}
        <path d="M60 56 L66 46 L72 54 L78 46 L84 58 C78 62 66 62 60 56 Z" fill="#f4f1e6" stroke-width="2.6"/>
        ${neck(34, 30, 34, '#6cbf78', '#8fd68a')}${neck(58, 62, 28, '#6cbf78', '#8fd68a')}
        ${tongue(46, 38)}${tongue(78, 32)}
        <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="24" cy="38" rx="3.4" ry="2"/><ellipse cx="56" cy="32" rx="3.4" ry="2"/></g>`, { fit: 0.92 }),
    },
    // Great hydra: five heads at five heights, the green gone dark and old, scales down the necks and scars where
    // heads have been before.
    hydra_great: {
      body: K.svg(`
        ${belly('#3b7a45', '#2a5a32')}
        ${neck(20, 10, 34, '#3b7a45', '#4f9a5b', '#ffe14a', 6)}${neck(80, 90, 30, '#3b7a45', '#4f9a5b', '#ffe14a', 6)}
        ${neck(34, 28, 16, '#458a50', '#5fae6a', '#ffe14a', 7)}${neck(68, 72, 14, '#458a50', '#5fae6a', '#ffe14a', 7)}
        ${neck(50, 50, 4, '#4f9a5b', '#6cbf78', '#ffe14a', 7)}
        <path d="M22 54 L26 50 M30 60 L36 56 M70 58 L76 54 M46 62 L52 58" fill="none" stroke="#2a5a32" stroke-width="2.4"/>
        <path d="M14 70 L20 66 M82 70 L88 66" fill="none" stroke="#e2574c" stroke-width="2"/>`, { fit: 0.86 }),
    },
    // Undying hydra: one of the heads is not like the others. Gold, calm, with a ring of light round it, and the
    // other four gathered close to it.
    hydra_undying: {
      body: K.svg(`
        ${belly('#3a5a6a', '#243e4a')}
        ${neck(20, 10, 36, '#3a5a6a', '#4f7a8a', '#bfefff', 6)}${neck(80, 90, 32, '#3a5a6a', '#4f7a8a', '#bfefff', 6)}
        ${neck(34, 28, 20, '#44687a', '#5f8a9a', '#bfefff', 7)}${neck(68, 72, 18, '#44687a', '#5f8a9a', '#bfefff', 7)}
        <circle cx="52" cy="4" r="17" fill="none" stroke="#ffe89a" stroke-width="3" opacity=".9"/>
        ${neck(50, 50, 6, '#c9a23a', '#f2c94a', '#ffffff', 8)}
        <path d="M44 -8 L46 -16 L52 -10 L58 -16 L60 -8" fill="#f2c94a" stroke-width="2.4"/>
        <path d="M24 60 L30 56 M72 60 L78 56 M46 64 L52 60" fill="none" stroke="#243e4a" stroke-width="2.4"/>`, { fit: 0.82 }),
    },
    // Venom hydra: three hooded heads like cobras, purple, with long fangs and green dripping off every one.
    hydra_venom: {
      body: K.svg(`
        ${belly('#6a4a8a', '#4a2f66')}
        <path d="M8 40 C4 26 14 14 26 14 C38 14 46 26 42 40 C34 46 16 46 8 40 Z M34 26 C30 12 40 0 52 0 C64 0 74 12 70 26 C62 32 42 32 34 26 Z M62 38 C58 24 68 12 80 12 C92 12 100 24 96 38 C88 44 70 44 62 38 Z" fill="#5a3a7a" stroke-width="3"/>
        ${neck(28, 24, 32, '#6a4a8a', '#8a6aaa', '#c8ff5a', 7)}${neck(72, 78, 30, '#6a4a8a', '#8a6aaa', '#c8ff5a', 7)}${neck(50, 50, 18, '#7a5a9a', '#9a7aba', '#c8ff5a', 7)}
        <path d="M30 40 L31 48 L34 40 M56 26 L57 34 L60 26 M84 38 L85 46 L88 38" fill="#f4f1e6" stroke-width="1.6"/>
        <path d="M31 50 V58 M57 36 V46 M85 48 V56" fill="none" stroke="#9be03a" stroke-width="2.6"/>
        <g stroke="none" fill="#9be03a"><circle cx="31" cy="62" r="2.2"/><circle cx="57" cy="50" r="2.2"/><circle cx="85" cy="60" r="2.2"/><circle cx="12" cy="84" r="2"/><circle cx="92" cy="82" r="2"/></g>`, { fit: 0.86 }),
    },
    // Fire hydra: red and orange, the stumps of two lost heads glowing and already sprouting, and the tallest head
    // with its mouth open on a flame.
    hydra_fire: {
      body: K.svg(`
        ${belly('#b8381e', '#7a1c10')}
        <path d="M82 52 C80 44 86 40 92 42 C94 48 90 54 84 56 Z M10 56 C8 48 14 44 20 46 C22 52 18 58 12 60 Z" fill="#ff8a2a" stroke-width="2.6"/>
        <path d="M86 44 L88 38 M14 48 L12 42" fill="none" stroke="#ffd34d" stroke-width="2.6"/>
        ${neck(28, 22, 34, '#b8381e', '#d8522a', '#ffd34d', 7)}${neck(70, 78, 30, '#b8381e', '#d8522a', '#ffd34d', 7)}${neck(50, 46, 12, '#c8452a', '#e8623a', '#ffd34d', 8)}
        <path d="M58 12 C70 6 86 8 98 0 C94 10 96 18 104 22 C90 26 72 26 60 20 Z" fill="#ff7a1a" stroke-width="2.6"/>
        <path d="M62 14 C72 12 82 12 90 8 C88 14 90 18 94 20 C82 22 70 20 62 18 Z" fill="#ffd34d" stroke="none"/>
        <path d="M24 62 L30 58 M70 62 L76 58" fill="none" stroke="#ff8a2a" stroke-width="2.4"/>`, { fit: 0.84 }),
    },
    // Hell-hydra: black as a burnt log, cracked, the fire showing through, and every one of its four heads
    // breathing at once.
    hydra_hell: {
      body: K.svg(`
        ${belly('#2e2428', '#ff7a1a')}
        ${neck(20, 10, 36, '#2e2428', '#3e3034', '#ff8a2a', 6)}${neck(80, 90, 32, '#2e2428', '#3e3034', '#ff8a2a', 6)}${neck(36, 32, 16, '#342a2e', '#463a3e', '#ff8a2a', 7)}${neck(66, 70, 12, '#342a2e', '#463a3e', '#ff8a2a', 7)}
        <g stroke-width="2.4" fill="#ff7a1a"><path d="M-2 38 C-12 34 -14 26 -10 20 C-6 26 0 26 4 30 Z"/><path d="M102 34 C112 30 114 22 110 16 C106 22 100 22 96 26 Z"/><path d="M42 18 C40 6 46 -2 54 -6 C54 2 60 6 58 16 Z"/><path d="M82 12 C86 2 94 -2 102 -2 C98 4 100 10 96 16 Z"/></g>
        <g stroke="none" fill="#ffd34d"><path d="M-4 32 C-8 30 -8 26 -6 24 C-4 28 0 28 0 30 Z"/><path d="M48 12 C48 6 50 2 52 0 C52 6 56 8 54 14 Z"/></g>
        <path d="M18 62 L24 56 L28 64 M44 60 L50 66 L56 58 M72 64 L76 56 L82 62 M14 46 L18 50 M84 42 L88 46 M34 30 L38 36 M68 26 L72 32" fill="none" stroke="#ff7a1a" stroke-width="2.4"/>
        <g stroke="none" fill="#6a5a5a" opacity=".5"><circle cx="24" cy="6" r="5"/><circle cx="76" cy="-4" r="4"/></g>`, { fit: 0.8 }),
    },
  };
});
})();
