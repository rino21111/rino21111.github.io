/* Bannerfolk · evolution drawings: the Tadpole tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // the frog family's eye: a dome of skin, a big white and a pupil looking right, with a lid for the blink frame.
  // heavy > 0 drops a sullen upper lid of skin over the top of the white (the bullfrog and the toad).
  const frogEye = (x, y, dome, white, pupil, skin, heavy) => `
      <circle cx="${x}" cy="${y}" r="${dome}" fill="${skin}"/>
      <circle cx="${x + 1}" cy="${y}" r="${white}" fill="#ffffff" stroke-width="3"/>
      ${K.eye(x + 1 + white * 0.25, y + (heavy ? white * 0.2 : 0), pupil)}
      ${heavy ? `<path d="M${x + 1 - white - 1.5} ${y - white * heavy * 0.4} C${x - white * 0.4} ${y - white * 1.6} ${x + white * 1.4} ${y - white * 1.6} ${x + 1 + white + 1.5} ${y - white * heavy * 0.4} C${x + white * 0.5} ${y - white * (1 - heavy)} ${x - white * 0.5} ${y - white * (1 - heavy)} ${x + 1 - white - 1.5} ${y - white * heavy * 0.4} Z" fill="${skin}" stroke-width="3" no-shade="1"/>` : ''}
      ${K.lid(x + 1, y, white, white, skin)}`;
  return {

  // Tadpole: the frog before it is a frog. The same green, the same domed white eyes and pink blush and cream chin,
  // but a round head-body and a long wavy fin of a tail behind it, two little leg buds coming in, and a bubble or two.
  tadpole: {
    body: K.svg(`
      <path d="M44 66 C34 58 26 70 16 62 C10 57 6 56 2 60 C6 66 8 72 14 74 C22 77 28 72 34 78 C38 82 42 86 48 86 Z" fill="#8cc46a"/>
      <path d="M46 72 C38 68 30 74 22 70 C16 67 12 64 6 62" fill="none" stroke="#5c9c3e" stroke-width="2.6"/>
      <path d="M40 82 C34 84 30 88 32 92 C36 92 40 90 44 86 Z" fill="#438a30" stroke-width="3"/>
      <path d="M34 70 C34 52 48 44 64 44 C82 44 94 54 94 70 C94 84 80 91 64 91 C46 91 34 84 34 70 Z" fill="#4f9a3a"/>
      <path d="M58 84 C68 90 82 88 89 79 C88 90 64 94 58 84 Z" fill="#f2d98a" stroke-width="3"/>
      <g stroke="none" fill="#3d7c2c"><circle cx="44" cy="64" r="3.5"/><circle cx="50" cy="76" r="2.6"/><circle cx="66" cy="58" r="2.4"/></g>
      ${frogEye(58, 46, 10, 6.5, 3, '#4f9a3a')}${frogEye(78, 45, 10, 6.5, 3, '#4f9a3a')}
      <path d="M74 70 Q83 76 91 67" fill="none" stroke-width="3.2"/>
      <ellipse cx="86" cy="62" rx="4" ry="2.5" fill="#f08a9b" stroke="none" opacity=".55"/>
      ${K.gloss(46, 58, 6, 3, -30, 0.3)}
      <g fill="#cfeaf6" stroke-width="2.4"><circle cx="20" cy="40" r="4"/><circle cx="30" cy="28" r="2.6"/></g>`, { fit: 0.93 }),
  },

  // Bullfrog: the frog grown huge and grumpy. Wider and squatter, darker olive with black blotches, a heavy brow lid
  // over each eye, the round eardrums of a bullfrog, and the yellow throat blown up into a taut balloon mid-CROAK,
  // with sound rings rolling off both sides.
  frog_bull: {
    body: K.svg(`
      <path d="M12 86 C0 84 -2 64 8 58 C18 54 24 68 22 82 Z M88 86 C100 84 102 64 92 58 C82 54 76 68 78 82 Z" fill="#46701f"/>
      ${K.line('M6 22 Q0 32 4 42', '#f2d36a', 3)}${K.line('M94 22 Q100 32 96 42', '#f2d36a', 3)}
      <path d="M4 66 C4 44 26 34 50 34 C74 34 96 44 96 66 C96 82 80 89 50 89 C20 89 4 82 4 66 Z" fill="#5a8a2c"/>
      <g stroke="none" fill="#3e6420"><ellipse cx="16" cy="60" rx="5" ry="4"/><ellipse cx="86" cy="58" rx="4.5" ry="3.5"/><ellipse cx="50" cy="44" rx="4" ry="3"/><circle cx="10" cy="74" r="3"/><circle cx="92" cy="72" r="2.6"/></g>
      ${frogEye(32, 30, 16, 8.5, 4, '#5a8a2c', 0.45)}${frogEye(68, 30, 16, 8.5, 4, '#5a8a2c', 0.45)}
      <g stroke="none" fill="#1c1d22"><circle cx="45" cy="52" r="1.7"/><circle cx="55" cy="52" r="1.7"/></g>
      <path d="M10 58 Q50 70 90 58" fill="none" stroke-width="3.8"/>
      <path d="M22 72 C22 62 78 62 78 72 C80 88 68 97 50 97 C32 97 20 88 22 72 Z" fill="#f2d36a"/>
      <path d="M34 72 C40 76 60 76 66 72" fill="none" stroke="#d6b04a" stroke-width="2.4"/>
      ${K.gloss(36, 76, 7, 3.5, -20, 0.55)}
      ${K.gloss(24, 46, 7, 3.5, -30, 0.25)}`, { fit: 0.9 }),
  },

  // Dart frog: the tadpole grown into a small, sleek, upright frog in a warning colour. Electric blue with bold black
  // spots and darker blue haunches, the family's white eyes and blush, and glistening drops of lime poison beading
  // on its back and dripping off: don't touch.
  tadpole_dart: {
    body: K.svg(`
      <path d="M22 86 C12 84 10 68 18 62 C26 58 30 70 30 82 Z M78 86 C88 84 90 68 82 62 C74 58 70 70 70 82 Z" fill="#1f63b8"/>
      <path d="M18 66 C18 46 32 36 50 36 C68 36 82 46 82 66 C82 82 70 90 50 90 C30 90 18 82 18 66 Z" fill="#2e8fe8"/>
      <path d="M32 78 C40 86 60 86 68 78 C64 91 36 91 32 78 Z" fill="#9fd4ff" stroke-width="3"/>
      <g stroke="none" fill="#1c1d22">
        <ellipse cx="26" cy="64" rx="4.5" ry="3.5"/><ellipse cx="74" cy="62" rx="4" ry="5"/><ellipse cx="50" cy="44" rx="4" ry="3"/>
        <ellipse cx="38" cy="50" rx="2.5" ry="3.5"/><ellipse cx="64" cy="51" rx="3" ry="2.2"/><circle cx="22" cy="76" r="2.5"/><circle cx="80" cy="74" r="2.2"/>
        <circle cx="16" cy="70" r="2"/><circle cx="84" cy="70" r="2"/>
      </g>
      ${frogEye(35, 34, 12, 7, 3.6, '#2e8fe8')}${frogEye(65, 34, 12, 7, 3.6, '#2e8fe8')}
      <path d="M36 64 Q52 74 68 62" fill="none" stroke-width="3.4"/>
      <g stroke="none" fill="#f08a9b" opacity=".5"><ellipse cx="30" cy="70" rx="4" ry="2.5"/><ellipse cx="72" cy="68" rx="4" ry="2.5"/></g>
      <g fill="#a6e22e" stroke-width="2.4">
        <path d="M84 54 C84 50 87 46 88 44 C89 46 92 50 92 54 C92 57 90 58 88 58 C86 58 84 57 84 54 Z"/>
        <path d="M10 48 C10 44 13 40 14 38 C15 40 18 44 18 48 C18 51 16 52 14 52 C12 52 10 51 10 48 Z"/>
        <path d="M88 82 C88 79 90 76 91 75 C92 76 94 79 94 82 C94 84 93 85 91 85 C89 85 88 84 88 82 Z"/>
      </g>
      <g stroke="none" fill="#c8f56a"><circle cx="44" cy="58" r="2"/><circle cx="58" cy="60" r="1.6"/></g>
      ${K.gloss(28, 52, 6, 3, -30, 0.5)}${K.gloss(64, 46, 3, 1.6, -30, 0.5)}`, { fit: 0.93 }),
  },

  // Cane toad: the dart frog gone fat and foul. A wide, bloated body in a dull dark blue, covered in warts, heavy-lidded
  // smug eyes, a huge lime poison gland swelling behind each eye, and green gas already wisping out of them: a balloon
  // full of poison waiting to pop.
  tadpole_toad: {
    body: K.svg(`
      <g fill="#b9dc6e" opacity=".8" stroke-width="2.6">
        <path d="${K.fluff(12, 16, 9, 6.5, 6)}"/><path d="${K.fluff(88, 12, 8, 6, 6)}"/>
        <circle cx="4" cy="4" r="3"/><circle cx="96" cy="2" r="2.6"/><circle cx="20" cy="26" r="2.4"/><circle cx="82" cy="23" r="2.2"/>
      </g>
      <path d="M12 88 C0 86 -2 66 8 60 C18 56 24 70 22 84 Z M88 88 C100 86 102 66 92 60 C82 56 76 70 78 84 Z" fill="#33557a"/>
      <path d="M2 66 C2 42 24 32 50 32 C76 32 98 42 98 66 C98 84 80 92 50 92 C20 92 2 84 2 66 Z" fill="#4a7098"/>
      <path d="M28 82 C38 90 62 90 72 82 C68 95 32 95 28 82 Z" fill="#c9cfa0" stroke-width="3"/>
      <g fill="#2f4d70" stroke="none">
        <circle cx="12" cy="66" r="4"/><circle cx="20" cy="76" r="3.4"/><circle cx="88" cy="66" r="4"/><circle cx="82" cy="76" r="3.4"/>
        <circle cx="50" cy="42" r="3.4"/><circle cx="42" cy="48" r="2.6"/><circle cx="58" cy="48" r="2.6"/><circle cx="8" cy="54" r="2.6"/><circle cx="93" cy="55" r="2.6"/><circle cx="30" cy="80" r="2.6"/><circle cx="70" cy="80" r="2.6"/>
      </g>
      <g fill="#86a8cc" stroke="none"><circle cx="10.6" cy="64.4" r="1.4"/><circle cx="18.8" cy="74.6" r="1.2"/><circle cx="86.6" cy="64.4" r="1.4"/><circle cx="80.8" cy="74.6" r="1.2"/><circle cx="48.8" cy="40.6" r="1.2"/><circle cx="41.1" cy="47.0" r="0.9"/><circle cx="57.1" cy="47.0" r="0.9"/><circle cx="7.1" cy="53.0" r="0.9"/><circle cx="92.1" cy="54.0" r="0.9"/><circle cx="29.1" cy="79.0" r="0.9"/><circle cx="69.1" cy="79.0" r="0.9"/></g>
      <path d="M8 44 C6 34 16 26 24 30 C30 34 28 44 22 48 C16 50 10 50 8 44 Z" fill="#b8d43e"/>
      <path d="M92 44 C94 34 84 26 76 30 C70 34 72 44 78 48 C84 50 90 50 92 44 Z" fill="#b8d43e"/>
      <g stroke="none" fill="#7f9a24"><circle cx="15" cy="38" r="1.8"/><circle cx="20" cy="43" r="1.5"/><circle cx="85" cy="38" r="1.8"/><circle cx="80" cy="43" r="1.5"/></g>
      ${frogEye(34, 34, 13, 7.5, 3.6, '#4a7098', 0.55)}${frogEye(66, 34, 13, 7.5, 3.6, '#4a7098', 0.55)}
      <g stroke="none" fill="#1c1d22"><circle cx="46" cy="56" r="1.6"/><circle cx="54" cy="56" r="1.6"/></g>
      <path d="M14 64 Q50 78 86 64" fill="none" stroke-width="4"/>
      <path d="M78 66 Q84 64 86 62" fill="none" stroke-width="3"/>
      ${K.gloss(26, 56, 7, 3, -30, 0.25)}`, { fit: 0.9 }),
  },
    // ---- third steps (FO.flags.evo3) ----
    // Devil frog: the bullfrog's prehistoric cousin. Wider than it is tall, olive and mottled, a horn over each
    // eye, and a mouth open the whole width of its head with somebody's boots still sticking out of it.
    frog_devil: {
      body: K.svg(`
        <path d="M22 22 L15 3 L32 14 Z M78 22 L85 3 L68 14 Z" fill="#e8d6a0"/>
        <circle cx="32" cy="30" r="14" fill="#6b7a2c"/><circle cx="68" cy="30" r="14" fill="#6b7a2c"/>
        <path d="M5 70 C5 46 24 35 50 35 C76 35 95 46 95 70 C95 86 78 94 50 94 C22 94 5 86 5 70 Z" fill="#6b7a2c"/>
        <g stroke="none" fill="#4f5c20"><circle cx="14" cy="62" r="4"/><circle cx="22" cy="50" r="3"/><circle cx="86" cy="62" r="4"/><circle cx="78" cy="50" r="3"/><circle cx="50" cy="42" r="2.6"/></g>
        <g fill="#fff6c9" stroke-width="2.6"><circle cx="32" cy="30" r="8.5"/><circle cx="68" cy="30" r="8.5"/></g>
        ${K.eye(33, 31, 3.8)}${K.eye(69, 31, 3.8)}
        ${K.lid(32, 30, 8.5, 8.5, '#6b7a2c')}${K.lid(68, 30, 8.5, 8.5, '#6b7a2c')}
        <path d="M22 23 L40 27 M78 23 L60 27" fill="none" stroke-width="4"/>
        <path d="M12 60 C28 52 72 52 88 60 C86 80 70 89 50 89 C30 89 14 80 12 60 Z" fill="#7a1f24"/>
        <path d="M34 78 C42 71 58 71 66 78 C62 86 38 86 34 78 Z" fill="#e2777a" stroke-width="2.6"/>
        <path d="M41 62 V46 H49 V62 Z M53 62 V48 H61 V62 Z" fill="#6b4a2e"/>
        <path d="M39 46 H51 V50 H39 Z M51 48 H63 V52 H51 Z" fill="#3a2a22" stroke-width="2.6"/>
        <path d="M12 60 C28 52 72 52 88 60" fill="none" stroke-width="4"/>
        <path d="M6 88 l-3 6 M12 91 l-1 6 M94 88 l3 6 M88 91 l1 6" fill="none" stroke-width="3"/>
        ${K.gloss(20, 44, 6, 3, -35, 0.35)}`, { fit: 0.93 }),
    },
    // Gas-bag: the cane toad, blown up. Round as a ball and going purple, its belly stretched pale, the glands
    // behind its eyes venting and its mouth pursed round the next one.
    tadpole_gasbag: {
      body: K.svg(`
        <path d="${K.fluff(15, 18, 13, 9, 7)}" fill="#a9d94a" stroke-width="3"/><path d="${K.fluff(86, 16, 12, 9, 7)}" fill="#a9d94a" stroke-width="3"/>
        <circle cx="34" cy="27" r="12" fill="#6a78b8"/><circle cx="66" cy="27" r="12" fill="#6a78b8"/>
        <path d="M6 62 C6 36 25 23 50 23 C75 23 94 36 94 62 C94 82 76 94 50 94 C24 94 6 82 6 62 Z" fill="#6a78b8"/>
        <ellipse cx="13" cy="42" rx="6" ry="8" fill="#c6f03a" stroke-width="2.8"/><ellipse cx="87" cy="42" rx="6" ry="8" fill="#c6f03a" stroke-width="2.8"/>
        <ellipse cx="50" cy="73" rx="31" ry="18" fill="#d6e09a" stroke-width="3"/>
        <path d="M30 70 C36 66 42 66 46 70 M56 76 C62 72 68 72 72 76 M40 82 C46 79 54 79 60 82" fill="none" stroke="#a9b56a" stroke-width="2.2"/>
        <g stroke="none" fill="#4f5c9a"><circle cx="20" cy="56" r="2.6"/><circle cx="80" cy="56" r="2.6"/><circle cx="26" cy="44" r="2"/><circle cx="74" cy="44" r="2"/><circle cx="50" cy="32" r="2"/></g>
        <g fill="#fff6c9" stroke-width="2.6"><circle cx="34" cy="27" r="7.5"/><circle cx="66" cy="27" r="7.5"/></g>
        ${K.eye(35, 28, 3.2)}${K.eye(67, 28, 3.2)}
        ${K.lid(34, 27, 7.5, 7.5, '#6a78b8')}${K.lid(66, 27, 7.5, 7.5, '#6a78b8')}
        <path d="M26 22 H42 M58 22 H74" fill="none" stroke-width="3.4"/>
        <ellipse cx="50" cy="50" rx="5.5" ry="4.5" fill="#3a1f2a" stroke-width="2.8"/>
        <g stroke="none" fill="#3a3f6a"><circle cx="46" cy="42" r="1.3"/><circle cx="54" cy="42" r="1.3"/></g>
        <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="34" cy="52" rx="5" ry="3"/><ellipse cx="66" cy="52" rx="5" ry="3"/></g>
        <path d="${K.fluff(50, 12, 8, 5, 6)}" fill="#c9eb8a" stroke-width="2.6"/>
        ${K.gloss(24, 38, 5, 9, -30, 0.4)}`, { fit: 0.93 }),
    },
    // ---- /third steps ----
  };
});
})();
