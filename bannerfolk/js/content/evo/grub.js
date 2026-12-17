/* Bannerfolk · evolution drawings: the Sand-grub and its tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2).
   The Giant worm is the last step of one branch and keeps its drawing from art.js. */
(function () {
'use strict';
FO.addArt(K => {
  // the family: a fat ringed body rising out of the ground and curling over to a round mouth that faces you
  const trunk = (c, ring) => `<path d="M20 92 C10 62 18 32 44 16 C62 6 88 14 92 36 C95 54 86 66 74 70 C78 80 76 88 72 92 Z" fill="${c}"/>
      <path d="M14 74 C30 81 58 81 75 75 M15 56 C28 62 44 65 56 64 M22 38 C28 45 36 50 44 54" fill="none" stroke="${ring}" stroke-width="3"/>`;
  // a ring of n teeth round (cx, cy): r1 = the gum, r0 = how far in the points reach
  const teeth = (cx, cy, r1, r0, n, c) => { let d = ''; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.2832, w = 3.1416 / n * 0.8; d += `M${(cx + Math.cos(a - w) * r1).toFixed(1)} ${(cy + Math.sin(a - w) * r1).toFixed(1)} L${(cx + Math.cos(a) * r0).toFixed(1)} ${(cy + Math.sin(a) * r0).toFixed(1)} L${(cx + Math.cos(a + w) * r1).toFixed(1)} ${(cy + Math.sin(a + w) * r1).toFixed(1)} Z `; } return `<path d="${d}" fill="${c || '#f4f1e6'}" stroke-width="2"/>`; };
  const maw = (cx, cy, R, lip, dark, n) => `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${lip}"/><circle cx="${cx}" cy="${cy}" r="${(R * 0.68).toFixed(1)}" fill="${dark}" stroke-width="3"/>${teeth(cx, cy, R * 0.86, R * 0.4, n)}<circle cx="${cx}" cy="${cy}" r="${(R * 0.25).toFixed(1)}" fill="#170b0b" stroke="none"/>`;
  return {
    // Sand-grub: the same worm, a good deal smaller and a good deal less sure of itself. Pale and soft, a little
    // ring of milk teeth, and two feelers.
    grub: {
      body: K.svg(`
        <path d="M26 92 C18 70 24 46 44 34 C58 26 78 32 82 48 C84 62 78 70 70 74 C72 82 70 88 68 92 Z" fill="#f0dcb8"/>
        <path d="M22 78 C34 84 56 84 70 78 M24 62 C34 67 46 69 56 68" fill="none" stroke="#c9a878" stroke-width="3"/>
        <path d="M60 36 C58 26 62 18 68 14 M72 38 C74 28 80 22 86 20" fill="none" stroke-width="5.5"/><path d="M60 36 C58 26 62 18 68 14 M72 38 C74 28 80 22 86 20" fill="none" stroke="#f0dcb8" stroke-width="2.4"/>
        ${maw(64, 52, 14, '#d88a8a', '#5a2424', 7)}
        <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="42" cy="54" rx="5" ry="3"/></g>
        ${K.gloss(32, 56, 7, 3.5, -55, 0.4)}`),
    },
    // Burrower: built for digging. Darker and harder, a plated head with a ring of blunt spades round the mouth,
    // and dirt flying off it.
    grub_borer: {
      body: K.svg(`
        ${trunk('#b08a5a', '#7a5c36')}
        <path d="M44 16 C62 6 88 14 92 36 C95 54 86 66 74 70 L56 60 C46 50 42 34 44 16 Z" fill="#6b5236" stroke-width="3"/>
        <path d="M52 20 C50 34 54 48 62 58 M64 14 C60 30 64 48 72 60" fill="none" stroke="#4a3622" stroke-width="2.4"/>
        <circle cx="68" cy="40" r="20" fill="#8a6a44"/><circle cx="68" cy="40" r="13" fill="#2e1c10" stroke-width="3"/>
        ${teeth(68, 40, 21, 9, 8, '#9aa0ab')}
        <circle cx="68" cy="40" r="4" fill="#170b0b" stroke="none"/>
        <g stroke="none" fill="#7a5c36"><circle cx="14" cy="30" r="3.4"/><circle cx="8" cy="46" r="2.4"/><circle cx="30" cy="12" r="2.6"/><circle cx="96" cy="72" r="3"/><circle cx="88" cy="84" r="2.2"/></g>`),
    },
    // Dune worm: sand-coloured, a ridge of spines down its back, and a wave of sand thrown up all round where it
    // has come through.
    grub_dune: {
      body: K.svg(`
        <path d="M0 92 C4 78 12 76 18 84 C22 72 30 74 30 86 M74 88 C78 76 88 74 90 84 C94 76 100 80 102 92 Z" fill="#e8cf96" stroke-width="2.8"/>
        <path d="M22 42 L10 34 L24 34 Z M32 26 L24 12 L40 20 Z M50 14 L48 -2 L60 10 Z M70 10 L76 -4 L82 12 Z M88 22 L100 14 L94 30 Z" fill="#c9a23a" stroke-width="2.8"/>
        ${trunk('#e8cf96', '#b89a5a')}
        ${maw(66, 38, 22, '#a8523a', '#3a1414', 10)}
        <g stroke="none" fill="#e8cf96"><circle cx="6" cy="64" r="3"/><circle cx="98" cy="60" r="3"/><circle cx="2" cy="78" r="2"/></g>
        ${K.gloss(28, 50, 8, 4, -55, 0.35)}`, { fit: 0.92 }),
    },
    // Leech: wet, black and swollen. No teeth to speak of, just a round red sucker, and a belly that has gone
    // tight and red with what is in it.
    grub_leech: {
      body: K.svg(`
        ${trunk('#3a2e3e', '#221a26')}
        <path d="M18 88 C14 74 16 62 22 52 C34 62 52 68 70 70 C76 80 74 88 70 92 H20 Z" fill="#8a1c2a" stroke-width="2.8"/>
        <path d="M22 74 C34 80 54 82 70 78" fill="none" stroke="#5a0f1a" stroke-width="2.6"/>
        <circle cx="66" cy="38" r="20" fill="#5a2a3a"/><circle cx="66" cy="38" r="13" fill="#c8102e" stroke-width="3"/>
        <circle cx="66" cy="38" r="6" fill="#3a0a14" stroke-width="2.4"/>
        <path d="M66 25 V30 M66 46 V51 M53 38 H58 M74 38 H79 M57 29 L60 32 M72 44 L75 47 M75 29 L72 32 M60 44 L57 47" fill="none" stroke="#f4f1e6" stroke-width="2"/>
        ${K.gloss(28, 44, 8, 4, -55, 0.5)}${K.gloss(40, 26, 5, 2.4, -40, 0.4)}
        <g stroke-width="1.8" fill="#c8102e"><path d="M88 62 C85 68 91 68 88 62 Z"/><path d="M94 74 C92 79 96 79 94 74 Z"/></g>`),
    },
    // Lamprey: grey-blue and long in the neck, a row of gill holes down its side, and a mouth that is rings of
    // hooked teeth all the way down.
    grub_lamprey: {
      body: K.svg(`
        ${trunk('#6a8a9a', '#3e5a6a')}
        <g stroke="none" fill="#243e4a"><ellipse cx="30" cy="30" rx="2.4" ry="4" transform="rotate(35 30 30)"/><ellipse cx="24" cy="40" rx="2.4" ry="4" transform="rotate(25 24 40)"/><ellipse cx="20" cy="50" rx="2.4" ry="4" transform="rotate(15 20 50)"/><ellipse cx="18" cy="62" rx="2.4" ry="4"/></g>
        <circle cx="66" cy="38" r="23" fill="#8aa8b8"/><circle cx="66" cy="38" r="17" fill="#3a1418" stroke-width="3"/>
        ${teeth(66, 38, 19, 12, 12)}${teeth(66, 38, 12, 7, 8, '#e8dcc0')}${teeth(66, 38, 6.5, 3, 5, '#d8c8a0')}
        <path d="M84 58 C84 66 80 70 82 76 M76 62 C76 68 74 72 76 76" fill="none" stroke="#c8102e" stroke-width="2.8"/>
        ${K.gloss(28, 54, 8, 4, -55, 0.4)}`),
    },
    // Maw: it is mostly mouth. The head has opened out wider than the body, three rings of teeth going back into
    // the dark, and somebody's boot and helmet on the lip.
    grub_maw: {
      body: K.svg(`
        <path d="M24 92 C18 78 20 62 28 50 L74 62 C78 74 78 86 74 92 Z" fill="#a8523a"/>
        <path d="M22 78 C36 84 60 84 76 78 M24 64 C36 70 56 72 72 70" fill="none" stroke="#6a2a1c" stroke-width="3"/>
        <circle cx="54" cy="38" r="40" fill="#8a2e2a"/><circle cx="54" cy="38" r="31" fill="#2a0c0c" stroke-width="3.4"/>
        ${teeth(54, 38, 35, 24, 14)}${teeth(54, 38, 24, 15, 10, '#e8dcc0')}${teeth(54, 38, 14, 8, 7, '#d8c8a0')}
        <circle cx="54" cy="38" r="6" fill="#0c0404" stroke="none"/>
        <path d="M10 26 C10 16 26 16 26 26 Z" fill="#9aa0ab" stroke-width="2.4" transform="rotate(-30 18 22)"/>
        <path d="M86 62 V70 H96 V66 H91 V62 Z" fill="#6b4a35" stroke-width="2.2"/>
        <path d="M84 72 C84 80 80 84 82 90" fill="none" stroke="#bfe0f2" stroke-width="3"/>`, { fit: 0.88 }),
    },
  };
});
})();
