/* Bannerfolk · evolution drawings: the Dryad's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2) */
(function () {
'use strict';
FO.addArt(K => {
  // the family: a bark body with a pale face set in it, and whatever is growing on her head
  const bark = (c, g) => `<path d="M24 62 C24 46 36 38 52 38 C68 38 80 46 80 62 L80 78 C80 88 70 91 52 91 C34 91 24 88 24 78 Z" fill="${c}"/>
      <path d="M30 60 C28 70 30 80 34 88 M74 58 C76 70 74 80 70 88 M46 82 C48 86 50 88 52 90" fill="none" stroke="${g}" stroke-width="2.5"/>`;
  const face = (c, mouth) => `<path d="M34 54 C34 46 44 42 54 42 C66 42 74 46 74 56 C74 64 66 68 54 68 C42 68 34 64 34 54 Z" fill="${c}"/>${K.eyes(49, 54, 15, 3.4)}${mouth || K.smile(52, 60, 11)}`;
  const hands = c => `<path d="M22 72 C14 70 8 74 6 82 C14 82 20 80 24 76 Z M80 70 C88 66 94 70 96 78 C88 80 82 78 78 74 Z" fill="${c}" stroke-width="2.5"/>`;
  return {
    // Briar-witch: the leaves have gone and what is left is bramble. A tangle of dark thorned canes for hair with
    // three red roses in it, thorns down her arms.
    dryad_briar: {
      body: K.svg(`
        <path d="M22 36 C10 28 12 10 26 8 C24 18 30 22 36 26 M36 30 C30 14 42 2 54 6 C48 12 50 20 54 28 M58 30 C60 14 76 8 86 16 C76 18 72 24 70 32 M72 36 C84 30 94 36 92 48 C86 42 80 42 76 44" fill="none" stroke-width="9"/>
        <path d="M22 36 C10 28 12 10 26 8 C24 18 30 22 36 26 M36 30 C30 14 42 2 54 6 C48 12 50 20 54 28 M58 30 C60 14 76 8 86 16 C76 18 72 24 70 32 M72 36 C84 30 94 36 92 48 C86 42 80 42 76 44" fill="none" stroke="#3a6a3a" stroke-width="4.5"/>
        <path d="M14 22 L8 18 M18 12 L14 6 M38 12 L32 8 M48 6 L46 0 M68 12 L66 6 M82 14 L86 8 M90 36 L96 32" fill="none" stroke-width="2.6"/>
        ${bark('#7a5230', '#4f3218')}
        ${face('#d9b98a', '<path d="M46 62 Q54 66 62 61" fill="none" stroke-width="3"/>')}
        <path d="M40 46 L50 49 M68 46 L58 49" fill="none" stroke-width="2.8"/>
        <g stroke-width="2.2" fill="#d8322a"><circle cx="26" cy="30" r="6"/><circle cx="56" cy="20" r="6.5"/><circle cx="80" cy="34" r="5.5"/></g>
        <g stroke="none" fill="#8a1414"><circle cx="26" cy="30" r="2.2"/><circle cx="56" cy="20" r="2.4"/><circle cx="80" cy="34" r="2"/></g>
        <path d="M20 68 L10 62 M18 74 L6 76 M20 80 L10 88 M82 66 L92 60 M84 74 L96 74" fill="none" stroke="#3a6a3a" stroke-width="3.4"/>`, { fit: 0.92 }),
    },
    // Grove-keeper: a small wood of her own. A broad crown of light and dark leaf, a sapling growing off one
    // shoulder, grass round her feet and a bird sitting in her hair.
    dryad_grove: {
      body: K.svg(`
        <path d="${K.fluff(50, 22, 42, 22, 15)}" fill="#3f8a4b"/>
        <path d="${K.fluff(34, 18, 16, 11, 8)}" fill="#6cbf78" stroke-width="2.5"/>
        <path d="${K.fluff(68, 24, 13, 9, 7)}" fill="#8fd68a" stroke-width="2.5"/>
        <path d="M84 60 V42" fill="none" stroke-width="6"/><path d="M84 60 V42" fill="none" stroke="#7a5230" stroke-width="2.8"/>
        <path d="M84 44 C76 42 74 34 80 30 C84 34 86 38 84 44 Z M84 44 C92 42 96 36 92 30 C86 32 84 38 84 44 Z" fill="#8fd68a" stroke-width="2.4"/>
        ${bark('#9a6a3a', '#6b4524')}
        ${face('#d9b98a')}
        ${hands('#6cbf78')}
        <path d="M16 92 L20 80 L24 92 L28 82 L32 92 M70 92 L74 82 L78 92 L82 80 L86 92" fill="#6cbf78" stroke-width="2.4"/>
        <path d="M50 6 C52 0 60 0 62 6 C60 10 52 10 50 6 Z" fill="#e2574c" stroke-width="2.2"/><path d="M62 5 L67 4" fill="none" stroke="#f2c14e" stroke-width="2.4"/><circle cx="58" cy="4" r="1.2" fill="#1c1d22" stroke="none"/>`, { fit: 0.9 }),
    },
    // Treant: she has stopped pretending to be a person. A thick trunk with the face deep in the bark, two heavy
    // branches for arms, roots for feet and a whole crown of leaves.
    dryad_treant: {
      body: K.svg(`
        <path d="M24 46 C4 44 -2 28 4 16 M78 46 C98 44 104 28 98 16" fill="none" stroke-width="13"/>
        <path d="M24 46 C4 44 -2 28 4 16 M78 46 C98 44 104 28 98 16" fill="none" stroke="#7a5230" stroke-width="8"/>
        <path d="${K.fluff(51, 16, 40, 18, 15)}" fill="#3f8a4b"/>
        <path d="${K.fluff(6, 14, 11, 8, 7)}" fill="#6cbf78" stroke-width="2.5"/><path d="${K.fluff(96, 14, 11, 8, 7)}" fill="#6cbf78" stroke-width="2.5"/>
        <path d="M26 30 C24 50 22 70 14 90 H88 C80 70 78 50 76 30 C66 24 36 24 26 30 Z" fill="#8a5a32"/>
        <path d="M32 34 C32 52 30 70 26 86 M70 34 C70 52 72 70 76 86 M50 72 C50 80 48 86 46 90 M60 74 C60 82 62 86 64 90" fill="none" stroke="#5f3c1c" stroke-width="2.6"/>
        <path d="M38 44 C38 40 46 40 46 46 C46 52 38 52 38 44 Z M56 44 C56 40 64 40 64 46 C64 52 56 52 56 44 Z" fill="#2a1a0c" stroke-width="2.4"/>
        <g stroke="none" fill="#bff55a"><circle cx="42" cy="46" r="2.2"/><circle cx="60" cy="46" r="2.2"/></g>
        ${K.lid(42, 46, 4.6, 5.6, '#8a5a32')}${K.lid(60, 46, 4.6, 5.6, '#8a5a32')}
        <path d="M34 36 L46 40 M68 36 L56 40" fill="none" stroke-width="3.2"/>
        <path d="M40 60 C44 68 58 68 62 60 C56 62 46 62 40 60 Z" fill="#2a1a0c" stroke-width="2.4"/>
        <g stroke="none" fill="#e2574c"><circle cx="30" cy="12" r="3"/><circle cx="66" cy="8" r="3"/><circle cx="80" cy="20" r="2.6"/></g>`, { fit: 0.86 }),
    },
    // Blossom: spring. The leaves are a cloud of pink blossom, petals drifting off it, and her bark has gone pale
    // and smooth like a young cherry's.
    dryad_blossom: {
      body: K.svg(`
        <path d="${K.fluff(50, 24, 36, 21, 14)}" fill="#f4a3c0"/>
        <path d="${K.fluff(36, 20, 14, 10, 8)}" fill="#ffd0e0" stroke-width="2.5"/>
        <path d="${K.fluff(66, 16, 10, 7, 7)}" fill="#ffffff" stroke-width="2.2"/>
        ${bark('#b8866a', '#8a5e46')}
        ${face('#f0d4b0')}
        <g stroke="none" fill="#f08f8a" opacity=".55"><ellipse cx="41" cy="60" rx="4" ry="2.4"/><ellipse cx="67" cy="60" rx="4" ry="2.4"/></g>
        ${hands('#f4a3c0')}
        <g stroke="none" fill="#f2c14e"><circle cx="30" cy="30" r="2.4"/><circle cx="62" cy="14" r="2.4"/><circle cx="74" cy="32" r="2.2"/><circle cx="46" cy="10" r="2"/></g>
        <g stroke-width="1.6" fill="#ffd0e0"><ellipse cx="10" cy="50" rx="4" ry="2.4" transform="rotate(30 10 50)"/><ellipse cx="92" cy="54" rx="4" ry="2.4" transform="rotate(-40 92 54)"/><ellipse cx="88" cy="86" rx="4" ry="2.4" transform="rotate(20 88 86)"/><ellipse cx="14" cy="90" rx="4" ry="2.4" transform="rotate(-20 14 90)"/></g>`, { fit: 0.92 }),
    },
    // Spore-mother: not a tree at all, a toadstool. A broad red cap with white spots where the leaves were, pale
    // gills under it, and yellow dust puffing out from the rim.
    dryad_spore: {
      body: K.svg(`
        <path d="M4 40 C4 14 26 2 51 2 C76 2 98 14 98 40 C82 46 20 46 4 40 Z" fill="#d8322a"/>
        <path d="M4 40 C20 46 82 46 98 40 C92 48 76 50 51 50 C26 50 10 48 4 40 Z" fill="#f4ecd0" stroke-width="3"/>
        <path d="M20 44 V49 M32 46 V50 M44 46 V50 M58 46 V50 M70 46 V50 M82 44 V49" fill="none" stroke="#cfc4a0" stroke-width="2"/>
        <g stroke-width="2.2" fill="#ffffff"><ellipse cx="30" cy="20" rx="7" ry="5"/><ellipse cx="58" cy="12" rx="8" ry="5"/><ellipse cx="78" cy="28" rx="6" ry="4"/><circle cx="16" cy="32" r="3.4"/><circle cx="46" cy="30" r="3"/></g>
        ${bark('#e3d6b8', '#b8a880')}
        ${face('#f4ecd0', '<ellipse cx="55" cy="62" rx="3.4" ry="2.6" fill="#1c1d22" stroke="none"/>')}
        ${hands('#e3d6b8')}
        <g stroke="none" fill="#f2d24a" opacity=".8"><circle cx="2" cy="52" r="4"/><circle cx="100" cy="50" r="4.5"/><circle cx="8" cy="64" r="2.6"/><circle cx="94" cy="64" r="3"/><circle cx="-2" cy="38" r="2.4"/><circle cx="102" cy="36" r="2.4"/></g>`, { fit: 0.9 }),
    },
    // May queen: crowned and garlanded. A ring of flowers of every colour on her head with ribbons flying from it,
    // a white dress over the bark and a garland across it.
    dryad_may: {
      body: K.svg(`
        <path d="M22 30 C8 36 4 52 8 66 M80 30 C94 36 98 52 94 66" fill="none" stroke-width="7"/>
        <path d="M22 30 C8 36 4 52 8 66" fill="none" stroke="#e2574c" stroke-width="3.4"/><path d="M80 30 C94 36 98 52 94 66" fill="none" stroke="#5b8fd6" stroke-width="3.4"/>
        <path d="${K.fluff(50, 26, 32, 16, 13)}" fill="#6cbf78"/>
        <g stroke-width="2.2"><circle cx="22" cy="26" r="6" fill="#e2574c"/><circle cx="36" cy="14" r="6.5" fill="#f2d24a"/><circle cx="52" cy="10" r="7" fill="#ffffff"/><circle cx="68" cy="14" r="6.5" fill="#f4a3c0"/><circle cx="80" cy="26" r="6" fill="#8a6ad8"/></g>
        <g stroke="none" fill="#f2a01c"><circle cx="22" cy="26" r="2"/><circle cx="36" cy="14" r="2.2"/><circle cx="52" cy="10" r="2.4"/><circle cx="68" cy="14" r="2.2"/><circle cx="80" cy="26" r="2"/></g>
        ${bark('#9a6a3a', '#6b4524')}
        <path d="M24 70 C36 76 68 76 80 70 L80 78 C80 88 70 91 52 91 C34 91 24 88 24 78 Z" fill="#f7f7fb"/>
        ${face('#d9b98a')}
        <path d="M24 72 C36 82 68 82 80 72" fill="none" stroke="#6cbf78" stroke-width="3.4"/>
        <g stroke-width="1.8"><circle cx="34" cy="78" r="3.4" fill="#f4a3c0"/><circle cx="52" cy="81" r="3.6" fill="#f2d24a"/><circle cx="70" cy="78" r="3.4" fill="#e2574c"/></g>
        ${hands('#6cbf78')}`, { fit: 0.92 }),
    },
  };
});
})();
