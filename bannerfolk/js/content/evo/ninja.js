/* Bannerfolk · evolution drawings: the Ninja tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const { svg, eyes, line, gloss, lid, SKIN, INK } = K;
  // a merged cloud: an ink outline of every puff first, then the fills on top, so the inside overlaps show no lines
  const cloud = (puffs, fill) =>
    `<g fill="${INK}" stroke="none">${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 2.2}"/>`).join('')}</g>` +
    `<g fill="${fill}" stroke="none">${puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` +
    `<g fill="#ffffff" stroke="none" opacity=".45">${puffs.filter((p, i) => i % 2 === 0).map(([x, y, r]) => `<circle cx="${x - r * 0.3}" cy="${y - r * 0.35}" r="${r * 0.35}"/>`).join('')}</g>`;
  // a small round bomb with a fuse
  const bomb = (x, y) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#24252e" stroke-width="3"/>` +
    `<circle cx="${x - 1.8}" cy="${y - 1.8}" r="1.5" fill="#ffffff" stroke="none" opacity=".6"/>` +
    `<path d="M${x + 3} ${y - 4} q2 -3 5 -3" fill="none" stroke-width="2"/>` +
    `<circle cx="${x + 8.5}" cy="${y - 7}" r="2.6" fill="#ff9a2e" stroke-width="1.6" no-shade="1"/>` +
    `<circle cx="${x + 8.5}" cy="${y - 7}" r="1" fill="#ffe35a" stroke="none"/>`;
  // a corked vial of green poison
  const vial = (x, y) => `<path d="M${x - 4} ${y} h8 v3 c3 1 4 4 4 7 c0 5 -4 7 -8 7 c-4 0 -8 -2 -8 -7 c0 -3 1 -6 4 -7 Z" fill="#8ee04e" stroke-width="2.8"/>` +
    `<rect x="${x - 3}" y="${y - 4}" width="6" height="5" fill="#a8743e" stroke-width="2.4"/>`;

  return {
    // Smoke-bomb: the ninja's hood grows a little peak, the red band turns smoky plum, a strap of bombs crosses the
    // chest, and the body dissolves into a grey cloud at the bottom.
    ninja_smoke: {
      body: svg(`
      ${cloud([[12, 30, 6], [6, 22, 4]], '#d9d5e4')}
      <path d="M22 46 C12 44 6 40 2 34 C4 44 6 50 14 54 C8 56 4 62 2 70 C10 64 16 60 24 60 Z" fill="#a8445c"/>
      <path d="M20 62 C20 38 30 22 44 18 C40 14 40 8 44 3 C50 12 58 16 66 19 C76 26 82 40 82 62 L82 82 C82 88 72 91 51 91 C30 91 20 88 20 82 Z" fill="#3b3d52"/>
      <path d="M36 44 H82 V58 H36 Q31 51 36 44 Z" fill="${SKIN}"/>
      ${eyes(54, 52, 15, 3.4)}
      <path d="M45 45 L58 48.5 M80 45 L67 48.5" fill="none" stroke-width="3.3"/>
      ${line('M20 41 C40 36 62 36 82 40', '#a8445c', 4)}
      ${line('M24 66 C40 70 62 78 80 86', '#6b5a48', 4)}
      ${bomb(32, 68)}${bomb(51, 74)}${bomb(70, 80)}
      ${cloud([[22, 88, 8], [34, 92, 8], [48, 91, 8], [62, 92, 8], [76, 89, 8], [86, 82, 6], [14, 80, 6]], '#d9d5e4')}
      ${gloss(36, 30, 6, 3, -40, 0.22)}`, { fit: 0.93 }),
      weapon: svg(`
      <path d="M50 4 C59 16 60 34 55 50 H45 C40 34 41 16 50 4 Z" fill="#dfe3ec"/>
      <path d="M50 10 V46" fill="none" stroke="#9aa1b2" stroke-width="2"/>
      <path d="M41 50 H59 V55 H41 Z" fill="#a8445c"/>
      <path d="M46 55 H54 V78 H46 Z" fill="#2a2c36"/>
      <path d="M46 61 L54 65 M46 68 L54 72" fill="none" stroke="#6b5a48" stroke-width="2"/>
      <circle cx="50" cy="85" r="6" fill="none" stroke-width="3.5"/>`),
    },

    // Poisoner: a new, softer outline: a cowl that droops forward into a point over the brow, a toxic face-wrap that
    // drips, and an ooze hem. The ninja's eyes, brows and trailing band tails stay; a smaller gourd rides behind.
    ninja_poison: {
      body: svg(`
      <g transform="translate(20 42) scale(.8) translate(-22 -40)">
      <path d="M14 30 C14 24 18 21 22 21 C26 21 30 24 30 30 C38 34 40 44 36 52 C32 60 14 60 9 52 C4 44 6 34 14 30 Z" fill="#9be35a"/>
      <path d="M16 16 H28 V23 H16 Z" fill="#a8743e" stroke-width="3"/>
      <path d="M12 44 C16 50 24 52 30 48" fill="none" stroke="#5aa832" stroke-width="2.5"/>
      ${gloss(13, 38, 3, 6, 10, 0.55)}
      </g>
      <path d="M22 50 C14 52 8 56 2 62 C9 63 13 62 17 60 C13 66 13 72 15 78 C19 70 21 64 25 60 Z" fill="#7ccf4a"/>
      <path d="M20 82 C18 64 18 46 26 34 C34 24 46 18 58 18 C72 18 83 28 83 42 L83 82 C83 88 72 91 51 91 C30 91 20 88 20 82 Z" fill="#26382f"/>
      <path d="M36 40 H82 V58 H36 Q31 49 36 40 Z" fill="${SKIN}"/>
      ${eyes(54, 50, 16, 3.4)}
      <path d="M45 43.5 L59 46 M80 42 L66 46" fill="none" stroke-width="3.3"/>
      ${line('M20 40 C40 35 62 35 83 38', '#7ccf4a', 4.5)}
      <path d="M28 32 C32 14 48 2 63 5 C77 8 86 20 87 34 C87 39 82 41 80 37 C77 29 69 25 58 25 C46 25 36 28 28 32 Z" fill="#26382f"/>
      <path d="M40 20 C50 12 64 12 74 18" fill="none" stroke="#3f5a4a" stroke-width="2.5"/>
      <path d="M34 57 C48 60 68 60 83 56 L83 65 C81 65.5 79 66 78 66.2 L78 67.5 A3.5 3.5 0 0 1 71 67.5 L71 66.8 C68 67 66 67 64.5 67 L64.5 70.5 A4 4 0 0 1 56.5 70.5 L56.5 67 C54 67 52 66.9 50.5 66.8 L50.5 67.5 A3.5 3.5 0 0 1 43.5 67.5 L43.5 66.3 C40 66 37 66 35 66 Q31 61 34 57 Z" fill="#7ccf4a" no-shade="1"/>
      <path d="M38 61 C50 63 66 63 80 60" fill="none" stroke="#5aa832" stroke-width="2"/>
      <path d="M19 77 C26 73 30 79 36 76 C42 73 46 79 52 76 C58 73 62 79 68 76 C74 73 78 78 83 75 L83 83 C80 83.5 77 84 75 84 L75 85.5 A3.5 3.5 0 0 1 68 85.5 L68 84.3 C63 84.6 59 84.7 56 84.7 L56 86.5 A4 4 0 0 1 48 86.5 L48 84.6 C44 84.5 40 84.3 37 84 L37 84.5 A3.5 3.5 0 0 1 30 84.5 L30 83.4 C26 83 22 82.5 20 82 Z" fill="#9be35a" no-shade="1"/>
      ${gloss(46, 14, 7, 3.5, -30, 0.22)}`, { fit: 0.93 }),
      weapon: svg(`
      <path d="M46 60 C42 52 50 46 46 38 C42 30 50 24 47 16 L52 2 C58 12 52 20 56 28 C60 36 52 42 56 50 C58 54 56 58 55 60 Z" fill="#a6e06a"/>
      <path d="M50 8 C52 18 48 26 51 34 C54 42 50 50 51 58" fill="none" stroke="#5aa832" stroke-width="2"/>
      <path d="M57 46 C60 50 60 54 57 55 C54 54 54 50 57 46 Z" fill="#7ccf4a" stroke-width="2.4"/>
      <path d="M38 60 H62 V66 H38 Z" fill="#26382f"/>
      <path d="M46 66 H54 V88 H46 Z" fill="#7ccf4a"/>
      <path d="M46 72 L54 75 M46 79 L54 82" fill="none" stroke-width="2"/>`),
    },

    // Plague-knife: a hunched, bigger cowl in the same swamp green with a ragged lime mantle, round green goggles and a
    // sharp hooked bone-green beak for the fumes, a bigger gourd bubbling over, and gas spreading out to both sides.
    ninja_plague: {
      body: svg(`
      ${cloud([[10, 14, 4], [20, 8, 3]], '#b8ec7a')}
      <path d="M10 34 C10 26 15 22 21 22 C27 22 32 26 32 34 C42 38 44 50 39 59 C34 68 12 68 6 59 C1 50 2 40 10 34 Z" fill="#9be35a"/>
      <path d="M13 17 H28 V25 H13 Z" fill="#a8743e" stroke-width="3"/>
      <path d="M8 50 C14 58 26 60 34 54" fill="none" stroke="#5aa832" stroke-width="2.5"/>
      ${gloss(11, 42, 3, 7, 10, 0.55)}
      <path d="M16 66 C16 40 26 22 42 14 C48 8 56 4 64 6 C58 10 60 14 66 16 C80 24 86 38 86 58 L86 82 C86 89 72 91 51 91 C30 91 16 89 16 82 Z" fill="#26382f"/>
      <path d="M32 46 C32 36 42 31 58 31 C74 31 82 36 82 46 C82 52 74 54 58 54 C42 54 32 52 32 46 Z" fill="${SKIN}"/>
      ${line('M57 42 L62 42', '#3f5a4a', 3)}
      <circle cx="51" cy="42" r="6.2" fill="#b8ec7a" stroke-width="3" no-shade="1"/>
      <circle cx="68" cy="42" r="6.2" fill="#b8ec7a" stroke-width="3" no-shade="1"/>
      ${eyes(51, 42, 17, 3.2)}
      <path d="M42 32 L57 35.5 M80 32 L66 35.5" fill="none" stroke-width="3.3"/>
      ${line('M18 30 C34 20 70 18 84 28', '#7ccf4a', 4.5)}
      <path d="M14 66 C32 72 68 72 88 64 L88 74 L82 82 L76 74 L68 84 L60 75 L52 85 L44 75 L36 84 L28 74 L21 82 L14 73 Z" fill="#9bc43a"/>
      <path d="M54 48 C68 46 84 48 93 53 Q99 57 96 64 Q94 60 89 59.5 C78 60.5 66 60 58 58 C52 56 50 50 54 48 Z" fill="#d8e4b0"/>
      <path d="M58 53 C70 52 82 54 92 58" fill="none" stroke="#9fae74" stroke-width="2"/>
      <circle cx="66" cy="51" r="1.4" fill="${INK}" stroke="none"/>
      ${cloud([[8, 80, 5], [5, 72, 3.5], [12, 86, 3.5]], '#b8ec7a')}
      ${cloud([[92, 78, 5], [95, 70, 3.5], [88, 86, 3.5]], '#b8ec7a')}
      ${gloss(34, 24, 7, 3.5, -40, 0.22)}`, { fit: 0.93 }),
      weapon: svg(`
      <path d="M46 62 V34 C46 18 56 8 74 6 C72 12 64 14 60 20 C56 26 56 32 56 40 V62 Z" fill="#a6e06a"/>
      <path d="M50 58 V34 C50 22 58 14 68 10" fill="none" stroke="#5aa832" stroke-width="2"/>
      <path d="M57 44 C60 49 60 53 57 54 C54 53 54 49 57 44 Z" fill="#7ccf4a" stroke-width="2.4"/>
      <path d="M38 62 H62 V68 H38 Z" fill="#9bc43a"/>
      <path d="M46 68 H54 V92 H46 Z" fill="#26382f"/>`),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Phantom: the assassin half gone already. The same curled hood and red scarf, but pale and see-through, the
    // face a dark hollow with two lit eyes, and everything below the scarf coming apart into smoke.
    assassin_phantom: {
      body: svg(`
        ${line('M12 52 C6 46 11 38 5 31', '#8f86a8', 3)}${line('M90 48 C96 42 90 34 95 27', '#8f86a8', 3)}
        <g opacity=".82">
          <path d="M20 62 C20 30 34 8 54 6 C58 2 66 2 68 8 C64 6 60 8 60 12 C72 22 80 40 80 62 L80 78 C80 88 70 91 50 91 C30 91 20 88 20 78 Z" fill="#6a5a8c"/>
          <path d="M28 66 C26 46 32 28 46 16" fill="none" stroke="#4a3d68" stroke-width="2.5"/>
        </g>
        <path d="M34 50 C34 42 44 38 56 38 C68 38 76 42 76 50 C76 56 68 60 56 60 C44 60 34 56 34 50 Z" fill="#1c1d22"/>
        <g stroke="none" fill="#e8f6ff"><circle cx="48" cy="49" r="4.2"/><circle cx="65" cy="49" r="4.2"/></g>
        ${lid(48, 49, 4.6, 4.6, '#1c1d22')}${lid(65, 49, 4.6, 4.6, '#1c1d22')}
        <path d="M22 66 C12 65 6 71 0 68 C4 76 12 79 22 75 Z" fill="#8a1f3a"/>
        <path d="M21 63 C36 70 66 70 81 63 L81 72 C66 79 36 79 21 72 Z" fill="#a8284a"/>
        ${cloud([[14, 84, 9], [28, 90, 8], [44, 87, 10], [60, 90, 9], [76, 86, 9], [88, 80, 7], [6, 76, 6]], '#a39ab8')}`, { fit: 0.93 }),
    },
    // Miasma: the plague-knife's poison has got out of the bottle. A black-green hood and lit green goggles inside a
    // rolling yellow cloud, a smoking censer swinging on its chain, and a skull drifting in the fumes.
    ninja_miasma: {
      body: svg(`
        ${cloud([[12, 40, 12], [10, 62, 11], [18, 82, 12], [88, 36, 11], [92, 58, 10], [84, 84, 12], [50, 92, 12], [30, 16, 10], [72, 14, 10]], '#c3d94a')}
        <path d="M8 22 C8 15 20 15 20 22 C20 26 18 27 17 30 H11 C10 27 8 26 8 22 Z" fill="#f4f1e6" stroke-width="2.4"/>
        <g stroke="none" fill="${INK}"><circle cx="12" cy="22" r="1.6"/><circle cx="16.4" cy="22" r="1.6"/></g>
        <path d="M20 62 C20 30 34 8 54 6 C50 14 80 30 80 62 L80 78 C80 88 70 91 50 91 C30 91 20 88 20 78 Z" fill="#1f3a2a"/>
        <path d="M34 52 C34 44 44 40 56 40 C68 40 76 44 76 52 C76 58 68 62 56 62 C44 62 34 58 34 52 Z" fill="${SKIN}"/>
        <g fill="rgba(160,240,90,.65)" stroke-width="3.6"><circle cx="47" cy="50" r="7.6"/><circle cx="65" cy="50" r="7.6"/></g>
        ${eyes(47, 51, 18, 3)}
        <path d="M32 56 C44 63 68 63 78 56 L78 64 C68 71 44 71 32 64 Z" fill="#1f3a2a" stroke-width="3"/>
        <path d="M48 62 V68 M56 63 V69 M64 62 V68" fill="none" stroke="#8ee04e" stroke-width="2"/>
        <path d="M22 76 L28 82 L34 76 L40 82 L46 76 L52 82 L58 76 L64 82 L70 76 L76 82 L80 78" fill="none" stroke="#8ee04e" stroke-width="3"/>
        ${vial(30, 62)}
        ${line('M82 52 L91 70', '#9aa3ad', 2)}
        <circle cx="92" cy="76" r="7.5" fill="#b08a3e" stroke-width="3"/>
        <g stroke="none" fill="${INK}"><circle cx="89" cy="75" r="1.3"/><circle cx="93" cy="78" r="1.3"/><circle cx="95" cy="74" r="1.3"/></g>
        ${cloud([[94, 62, 4], [97, 54, 3.2], [92, 48, 2.6]], '#8ee04e')}`, { fit: 0.93 }),
    },
    // ---- /third steps ----
  };
});
})();
