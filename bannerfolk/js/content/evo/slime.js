/* Bannerfolk · evolution drawings: the Slime's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2) */
(function () {
'use strict';
FO.addArt(K => {
  // the family's blob: a dome that sags to one side with a drip at the bottom right
  const blob = (c, o) => `<path d="M8 78 C6 30 28 14 52 14 C76 14 96 30 92 78 C88 84 84 86 78 86 C76 92 70 92 68 87 C50 92 22 92 8 78 Z" fill="${c}"${o ? ` opacity="${o}" stroke="#1c1d22"` : ''}/>`;
  const face = (x, y, gap, r, w) => `${K.eyes(x, y, gap, r)}<path d="M${x + gap / 2 - w / 2} ${y + 11} Q${x + gap / 2} ${y + 19} ${x + gap / 2 + w / 2} ${y + 11}" fill="none" stroke-width="3.5"/>`;
  return {
    // Ooze: it eats. Darker and see-through enough to show what is inside it: a helmet, a bone and a boot, drifting.
    slime_ooze: {
      body: K.svg(`
        ${blob('#3fb86a')}
        <path d="M22 62 C24 54 34 54 36 62 Z" fill="#9aa0ab" stroke-width="2.2"/>
        <path d="M62 70 L76 62" fill="none" stroke-width="6"/><path d="M62 70 L76 62" fill="none" stroke="#f4f1e6" stroke-width="2.8"/>
        <path d="M70 40 V48 H78 V44 H74 V40 Z" fill="#6b4a35" stroke-width="2.2"/>
        <g stroke="none" fill="#bff5d0" opacity=".6"><circle cx="30" cy="40" r="3"/><circle cx="56" cy="78" r="2.6"/><circle cx="82" cy="54" r="2"/></g>
        ${K.gloss(30, 30, 10, 5.5, -35, 0.6)}
        ${face(40, 46, 20, 4.8, 18)}
        <path d="M44 60 C48 66 56 66 58 60 Z" fill="#1c5a30" stroke-width="2.4"/>`),
    },
    // Engulfer: a wall of it. Squared-off and tall, with a whole arm and a sword sticking out where somebody went in,
    // and a mouth that is just a wide dark slot.
    slime_engulf: {
      body: K.svg(`
        <path d="M8 84 C4 50 6 20 14 12 C30 6 74 6 88 12 C96 20 98 50 94 84 C80 92 22 92 8 84 Z" fill="#35a860"/>
        <path d="M86 56 L104 46" fill="none" stroke-width="8"/><path d="M86 56 L104 46" fill="none" stroke="#f2c9a0" stroke-width="4"/>
        <path d="M14 70 L-2 60 M2 56 L-4 66" fill="none" stroke-width="6"/><path d="M14 70 L-2 60" fill="none" stroke="#cfd6de" stroke-width="2.8"/>
        <path d="M24 60 C26 50 38 50 40 60 Z" fill="#9aa0ab" stroke-width="2.2"/>
        <path d="M60 76 L74 70 M66 80 L62 68" fill="none" stroke="#f4f1e6" stroke-width="3"/>
        ${K.gloss(28, 24, 12, 6, -30, 0.55)}
        ${K.eyes(38, 34, 26, 5.4)}
        <path d="M30 46 H72 C76 46 76 56 72 56 H30 C26 56 26 46 30 46 Z" fill="#12381f" stroke-width="3"/>
        <g stroke="none" fill="#bff5d0" opacity=".55"><circle cx="80" cy="30" r="4"/><circle cx="18" cy="42" r="3"/><circle cx="50" cy="72" r="3"/></g>`, { fit: 0.9 }),
    },
    // Slime-mother: a great soft mound with little ones budding off her sides and one riding on top, all of them
    // with her face.
    slime_mother: {
      body: K.svg(`
        <path d="M4 80 C0 40 22 20 52 20 C80 20 100 40 96 80 C84 92 18 92 4 80 Z" fill="#5fd35a"/>
        <path d="M38 22 C38 8 66 8 66 22 C60 26 44 26 38 22 Z" fill="#8be67e" stroke-width="3"/>
        ${K.eyes(47, 16, 10, 2.4)}
        <path d="M-2 66 C-4 52 14 52 14 66 C10 72 2 72 -2 66 Z M88 62 C86 48 104 48 104 62 C100 68 92 68 88 62 Z" fill="#8be67e" stroke-width="3"/>
        ${K.eyes(3, 62, 6, 2)}${K.eyes(93, 58, 6, 2)}
        <path d="M70 84 C70 74 84 74 84 84 Z" fill="#8be67e" stroke-width="2.6"/>
        ${K.gloss(26, 38, 11, 6, -35, 0.6)}
        ${face(38, 48, 26, 5.6, 22)}
        <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="30" cy="60" rx="6" ry="3.4"/><ellipse cx="74" cy="60" rx="6" ry="3.4"/></g>
        <g stroke="none" fill="#bff5b5" opacity=".55"><circle cx="78" cy="38" r="4"/><circle cx="22" cy="74" r="3"/></g>`, { fit: 0.88 }),
    },
    // Acid slime: sharp yellow-green and fizzing. Bubbles rise off it, the drips smoke where they land, and it has
    // eaten half of a shield it is still holding in its mouth.
    slime_acid: {
      body: K.svg(`
        ${blob('#c8e63a')}
        <g stroke-width="2" fill="#f0ff9a"><circle cx="20" cy="20" r="5"/><circle cx="84" cy="14" r="4"/><circle cx="70" cy="6" r="3"/><circle cx="34" cy="8" r="2.6"/></g>
        ${K.gloss(30, 34, 10, 5.5, -35, 0.6)}
        ${K.eyes(42, 50, 22, 4.8)}
        <path d="M34 44 L48 46 M72 44 L58 46" fill="none" stroke-width="3"/>
        <path d="M38 62 H68 L66 72 L60 68 L56 76 L50 68 L44 74 L40 68 Z" fill="#9aa0ab" stroke-width="2.6"/>
        <path d="M38 62 H68" fill="none" stroke-width="3.5"/>
        <path d="M70 88 C70 94 76 94 76 88 M14 86 C14 92 20 92 20 86" fill="none" stroke="#8aa81e" stroke-width="3"/>
        <g stroke="none" fill="#f0ff9a" opacity=".7"><circle cx="72" cy="36" r="4"/><circle cx="24" cy="66" r="3"/><circle cx="80" cy="60" r="2.4"/></g>`),
    },
    // Tar slime: black and slow, with a rainbow sheen, long strings of it stretching down, and a feather and a
    // twig stuck to it for good.
    slime_tar: {
      body: K.svg(`
        <path d="M4 88 C20 82 30 86 40 88 C52 84 70 86 96 88 C80 96 20 96 4 88 Z" fill="#1c1d22" stroke-width="2.5"/>
        ${blob('#2e2a34')}
        <path d="M20 80 V92 M36 86 V95 M60 86 V94 M82 82 V92" fill="none" stroke-width="5"/>
        <path d="M22 34 C36 22 62 20 78 30" fill="none" stroke="#7a5cc4" stroke-width="3" opacity=".8"/>
        <path d="M24 40 C38 28 60 26 74 34" fill="none" stroke="#3ab8a8" stroke-width="2.4" opacity=".8"/>
        ${K.gloss(30, 44, 9, 4.5, -35, 0.5)}
        <g stroke-width="2.4" fill="#f4f1e6"><circle cx="42" cy="56" r="6"/><circle cx="64" cy="56" r="6"/></g>
        ${K.eye(43, 57, 2.8)}${K.eye(65, 57, 2.8)}
        <path d="M46 70 Q53 74 60 70" fill="none" stroke="#f4f1e6" stroke-width="3"/>
        <path d="M78 22 C88 16 94 20 92 28 C86 26 82 28 80 30 Z" fill="#f4f1e6" stroke-width="2.2"/>
        <path d="M10 50 L2 42 M6 46 L2 50" fill="none" stroke="#8a5a36" stroke-width="3"/>
        ${K.lid(42, 56, 6.3, 6.3, '#2e2a34')}${K.lid(64, 56, 6.3, 6.3, '#2e2a34')}`),
    },
    // Pitch slime: the tar has caught. The same black body with fire running over the top of it, the eyes and the
    // mouth lit from inside, embers in the strings.
    slime_pitch: {
      body: K.svg(`
        <path d="M18 34 C12 22 20 14 24 4 C30 14 36 12 38 2 C46 10 50 6 54 -2 C60 8 68 6 70 2 C74 12 82 12 82 6 C90 18 90 28 84 36 Z" fill="#ff7a1a" stroke-width="3"/>
        <path d="M30 32 C28 24 34 20 36 14 C40 22 46 20 50 12 C56 20 62 18 66 14 C70 22 74 24 72 32 Z" fill="#ffd34d" stroke="none"/>
        <path d="M8 78 C6 44 24 28 52 28 C78 28 96 44 92 78 C88 84 84 86 78 86 C76 92 70 92 68 87 C50 92 22 92 8 78 Z" fill="#2a2228"/>
        <path d="M20 82 V92 M40 88 V95 M84 82 V91" fill="none" stroke-width="5"/>
        <g stroke="none" fill="#ff7a1a"><circle cx="20" cy="94" r="2.4"/><circle cx="40" cy="97" r="2"/><circle cx="84" cy="93" r="2.2"/></g>
        <g stroke-width="2.4" fill="#ffd34d"><circle cx="40" cy="56" r="6.5"/><circle cx="64" cy="56" r="6.5"/></g>
        ${K.eye(41, 57, 2.8)}${K.eye(65, 57, 2.8)}
        <path d="M32 47 L46 50 M72 47 L58 50" fill="none" stroke-width="3"/>
        <path d="M40 70 C46 78 58 78 64 70 C56 72 48 72 40 70 Z" fill="#ff7a1a" stroke-width="2.4"/>
        <path d="M16 60 C22 56 24 64 20 70 M86 56 C80 54 78 62 82 68" fill="none" stroke="#ff7a1a" stroke-width="2.6"/>
        ${K.lid(40, 56, 6.8, 6.8, '#2a2228')}${K.lid(64, 56, 6.8, 6.8, '#2a2228')}`, { fit: 0.92 }),
    },
  };
});
})();
