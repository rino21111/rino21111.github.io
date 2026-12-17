/* Bannerfolk · evolution drawings: the Doppelgänger's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2).
   What it looks like before the battle: once it starts, it looks like whoever it copied. */
(function () {
'use strict';
FO.addArt(K => {
  // the family: a grey blank of a person, half its face a white mask
  const blank = (skin, cloth, dx) => `<g transform="translate(${dx || 0} 0)">${K.person(skin, cloth)}<path d="M26 52 C26 30 38 20 52 20 C66 20 78 30 78 52 Z" fill="${skin}" stroke="none" no-shade="1"/><path d="M27 54 C25 30 38 19 52 19 C66 19 79 30 77 54" fill="none" stroke-width="4"/></g>`;
  const mask = (c, mood) => `<path d="M52 20 C66 20 78 30 78 50 C78 62 70 70 54 70 Z" fill="${c}" stroke-width="3"/>
      <path d="M58 44 C62 40 68 40 72 44 C68 48 62 48 58 44 Z" fill="#1c1d22" stroke-width="2"/><path d="${mood || 'M58 58 C62 62 68 62 72 56'}" fill="none" stroke-width="2.6"/>`;
  const plain = `${K.eye(42, 48, 3.6)}<path d="M36 62 H46" fill="none" stroke-width="2.6"/>`;
  return {
    // Mirror-image: the mask is a looking-glass now. A silver oval in a gilt frame where the face should be, with
    // somebody else's eye in it.
    dop_mirror: {
      body: K.svg(`
        ${blank('#c4c2d0', '#5f5c72')}
        <ellipse cx="52" cy="46" rx="21" ry="25" fill="#c9a84a" stroke-width="3.5"/>
        <ellipse cx="52" cy="46" rx="15" ry="19" fill="#dfeaf2" stroke-width="2.6"/>
        ${K.gloss(46, 36, 7, 3, -40, 0.9)}
        ${K.eyes(46, 46, 12, 3.2)}
        <path d="M46 56 Q52 60 58 56" fill="none" stroke-width="2.4"/>
        <g stroke-width="1.8" fill="#c9a84a"><circle cx="52" cy="20" r="3"/><circle cx="52" cy="72" r="3"/></g>`),
    },
    // Double: there are two of it. One standing a little behind the other, the same blank body and the same half
    // mask, like a misprint.
    dop_double: {
      body: K.svg(`
        <g opacity=".9">${blank('#a8a6b8', '#4a4860', -12)}<g transform="translate(-12 0)">${mask('#dcd8e4')}</g></g>
        ${blank('#c4c2d0', '#5f5c72', 10)}
        <g transform="translate(10 0)">${mask('#f4f1e6')}${plain}</g>`, { fit: 0.9 }),
    },
    // Changeling: it cannot settle. The body is a patchwork of other people's colours and it is holding a fan of
    // three different masks.
    dop_legion: {
      body: K.svg(`
        <path d="M22 60 C22 44 34 36 52 36 C70 36 80 44 80 60 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#c4c2d0"/>
        <path d="M22 60 C22 50 28 42 38 38 L44 90 C30 90 22 88 22 78 Z" fill="#5b8fd6" stroke-width="2.6"/>
        <path d="M66 38 C76 42 80 50 80 60 L80 78 C80 88 72 90 60 91 Z" fill="#c8453a" stroke-width="2.6"/>
        <path d="M26 52 C26 30 38 20 52 20 C66 20 78 30 78 52 Z" fill="#c4c2d0" stroke="none" no-shade="1"/>
        <path d="M27 54 C25 30 38 19 52 19 C66 19 79 30 77 54" fill="none" stroke-width="4"/>
        <path d="M36 22 C44 16 60 16 68 22 L66 60 C58 68 46 68 38 60 Z" fill="#f4f1e6" stroke-width="3"/>
        <path d="M42 38 C45 35 49 35 52 38 M56 38 C59 35 63 35 66 38 M44 52 C50 58 58 58 62 52" fill="none" stroke-width="2.6"/>
        <path d="M8 48 C8 38 24 38 24 48 C24 58 16 62 12 60 Z" fill="#f2c14e" stroke-width="2.6"/><path d="M12 46 H16 M12 54 C14 56 18 56 20 54" fill="none" stroke-width="2"/>
        <path d="M78 48 C78 38 94 38 94 48 C94 58 88 62 82 60 Z" fill="#8fbf7a" stroke-width="2.6"/><path d="M84 46 H88 M82 56 C84 53 88 53 90 56" fill="none" stroke-width="2"/>
        <path d="M6 22 C6 16 12 14 15 18 C17 21 13 23 12 26 M12 31 V32 M88 20 C88 14 94 12 97 16 C99 19 95 21 94 24 M94 29 V30" fill="none" stroke="#7b2ff7" stroke-width="3"/>`, { fit: 0.93 }),
    },
    // Understudy: it has been watching its own side. The mask pushed up on its head, a script in its hand and a
    // hopeful look.
    dop_under: {
      body: K.svg(`
        ${blank('#c4c2d0', '#3a6a8a')}
        <path d="M32 24 C40 12 62 12 70 24 C66 34 38 34 32 24 Z" fill="#f4f1e6" stroke-width="3"/>
        <path d="M42 22 C44 20 47 20 49 22 M55 22 C57 20 60 20 62 22" fill="none" stroke-width="2.2"/>
        ${K.eyes(44, 50, 16, 3.6)}
        <path d="M38 42 L48 40 M68 42 L58 40" fill="none" stroke-width="2.6"/>
        <path d="M46 62 Q52 66 58 62" fill="none" stroke-width="2.8"/>
        <path d="M70 62 H96 V88 H70 Z" fill="#f4ecd0" stroke-width="2.8" transform="rotate(8 83 75)"/>
        <path d="M75 69 H91 M75 75 H91 M75 81 H86" fill="none" stroke="#8a8f9c" stroke-width="2" transform="rotate(8 83 75)"/>`),
    },
    // Stand-in: it takes the knocks. A bandage round the head, one arm in a sling, a target painted on its chest
    // and the mask cracked.
    dop_stand: {
      body: K.svg(`
        ${blank('#c4c2d0', '#5f5c72')}
        ${mask('#f4f1e6', 'M58 60 C62 56 68 56 72 60')}
        <path d="M62 22 L60 32 L66 38 L62 46" fill="none" stroke-width="2"/>
        ${K.eye(42, 48, 3.6)}<path d="M36 62 C39 59 43 59 46 62" fill="none" stroke-width="2.6"/>
        <path d="M27 34 C40 28 64 28 77 34 L76 40 C64 34 40 34 28 40 Z" fill="#f4f1e6" stroke-width="2.6"/>
        <circle cx="34" cy="38" r="2.4" fill="#c8102e" stroke="none"/>
        <circle cx="50" cy="80" r="9" fill="#f4f1e6" stroke-width="2.6"/><circle cx="50" cy="80" r="5.5" fill="#c8102e" stroke-width="2"/><circle cx="50" cy="80" r="2" fill="#f4f1e6" stroke="none"/>
        <path d="M80 44 L70 76 H84 Z" fill="#f4f1e6" stroke-width="2.6"/>`),
    },
    // Body double: dressed as someone who matters. A tin crown, a cloak a size too big, a painted-on moustache, and
    // the mask still showing at the edge.
    dop_body: {
      body: K.svg(`
        <path d="M14 62 C6 72 6 84 12 92 H90 C96 84 96 72 88 62 Z" fill="#8a1c1c"/>
        <path d="M14 62 C30 70 72 70 88 62" fill="none" stroke="#f4f1e6" stroke-width="5"/>
        ${blank('#c4c2d0', '#3a2c4a')}
        ${mask('#f4f1e6')}
        ${K.eye(42, 48, 3.6)}
        <path d="M34 60 C38 56 42 58 44 60 C46 58 50 56 52 60" fill="none" stroke-width="3.2"/>
        <path d="M30 26 L32 10 L40 20 L46 6 L52 18 L58 6 L64 20 L72 10 L74 26 C60 32 44 32 30 26 Z" fill="#cfd6de" stroke-width="3"/>
        <g stroke-width="1.6" fill="#c8102e"><circle cx="46" cy="22" r="2.2"/><circle cx="58" cy="22" r="2.2"/></g>
        <path d="M70 12 L74 8 M76 18 L82 16" fill="none" stroke="#8a8f9c" stroke-width="2"/>`, { fit: 0.92 }),
    },
  };
});
})();
