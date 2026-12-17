/* Bannerfolk · evolution drawings: the Necromancer tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // The family: a deep violet cowl, a pitch-black face with two green-glowing eyes, a lilac trim and a skull on a staff.
  const INK = K.INK, BONE = '#f4f1e6', ROBE = '#3a2f52', ROBE_D = '#2a2140', VOID = '#15131f', GLOW = '#7dffb0';
  const TRIM = '#b78aff', VIOLET = '#8a5cf6', SOUL = '#b9a2ff', SOUL_L = '#e4dbff', TEAL = '#7fb8ae', MIST = '#d9efe9', WAVE = '#7b5fc4';
  // two glowing eyes in the dark of the hood, with blink lids in the void colour
  const glowEyes = (x1, x2, y, rx, ry, c) => `<g stroke="none" fill="${c || GLOW}"><ellipse cx="${x1}" cy="${y}" rx="${rx}" ry="${ry}"/><ellipse cx="${x2}" cy="${y}" rx="${rx}" ry="${ry}"/></g>
      <g stroke="none" fill="#ffffff" opacity=".7"><circle cx="${x1 - rx * 0.35}" cy="${y - ry * 0.4}" r="${rx * 0.32}"/><circle cx="${x2 - rx * 0.35}" cy="${y - ry * 0.4}" r="${rx * 0.32}"/></g>
      ${K.lid(x1, y, rx + 0.2, ry + 0.2, VOID)}${K.lid(x2, y, rx + 0.2, ry + 0.2, VOID)}`;
  // a little skull, centred on (x, y), s = scale; the ink stays the same weight whatever the scale
  const skullet = (x, y, s, eye) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-10 0 C-10 -8 -5 -12 0 -12 C5 -12 10 -8 10 0 C10 4 8 6 6 7 V11 H-6 V7 C-8 6 -10 4 -10 0 Z" fill="${BONE}" stroke-width="${(3 / s).toFixed(2)}" no-shade="1"/>
      <g stroke="none" fill="${eye || VOID}"><circle cx="-4.2" cy="0" r="3.2"/><circle cx="4.2" cy="0" r="3.2"/></g>
      <path d="M-2.5 7 V11 M2.5 7 V11" fill="none" stroke-width="${(1.6 / s).toFixed(2)}"/></g>`;
  // a soul: a teardrop wisp with a tiny face, its tail trailing back along angle a (degrees)
  const soul = (x, y, s, a, c) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">
      <path d="M0 -8 C6 -8 9 -4 9 0 C9 5 5 8 0 8 C-6 8 -12 12 -24 9 C-15 6 -12 3 -12 -1 C-10 -6 -6 -8 0 -8 Z" fill="${c || SOUL}" stroke-width="${(2.6 / s).toFixed(2)}" no-shade="1"/>
      <g stroke="none" fill="${INK}"><circle cx="1" cy="-2.5" r="1.5"/><circle cx="1" cy="2.5" r="1.5"/><ellipse cx="5" cy="0" rx="1.4" ry="1.8"/></g></g>`;

  return {
    // ---- A: master of the graveyard, then undead himself -------------------------------------------------------------
    // Grave-lord: the cowl grows into a lord's mantle, wide shoulders capped with skulls, a crown of bone on the hood
    // and green grave-mist curling round the hem. Wider and heavier than the plain necromancer: he rules a big ring.
    necro_lord: {
      body: K.svg(`
        <path d="M4 76 C4 60 14 50 30 50 H72 C88 50 96 60 96 76 L92 84 C86 91 70 93 50 93 C30 93 14 91 8 84 Z" fill="${ROBE_D}"/>
        <path d="M21 66 C21 36 34 16 51 14 C68 16 81 36 81 66 L81 80 C81 89 70 92 51 92 C32 92 21 89 21 80 Z" fill="${ROBE}"/>
        <path d="M32 60 C32 46 42 38 55 38 C68 38 76 46 76 60 C76 70 68 76 55 76 C42 76 32 70 32 60 Z" fill="${VOID}"/>
        ${glowEyes(49, 65, 56, 5.2, 6.5)}
        <path d="M30 34 L27 14 L37 24 L43 7 L51 21 L59 7 L65 24 L75 14 L72 34 C62 29 40 29 30 34 Z" fill="${BONE}" stroke-width="3.5"/>
        <g stroke="none" fill="${GLOW}"><circle cx="51" cy="27" r="3"/><circle cx="38" cy="29" r="2"/><circle cx="64" cy="29" r="2"/></g>
        <path d="M21 80 C36 86 66 86 81 80" fill="none" stroke="${INK}" stroke-width="8"/>
        <path d="M21 80 C36 86 66 86 81 80" fill="none" stroke="${TRIM}" stroke-width="4"/>
        ${skullet(14, 60, 0.85)}${skullet(87, 60, 0.85)}
        ${skullet(51, 84, 0.6, VIOLET)}
        <g fill="none" stroke="${GLOW}" stroke-width="2.6" opacity=".85"><path d="M6 90 C10 84 16 88 18 82"/><path d="M84 82 C86 88 92 86 95 90"/><path d="M28 93 C32 89 36 92 38 88"/></g>
        <g stroke="none" fill="${GLOW}"><circle cx="8" cy="44" r="2"/><circle cx="93" cy="42" r="2.4"/><circle cx="88" cy="34" r="1.4"/></g>`, { fit: 0.93 }),
      // the skull staff grows a ring of green fire round the skull: the wide ring he raises the dead in
      weapon: K.svg(`
        ${K.line('M50 94 V34', '#4a3a5e', 5)}
        <circle cx="50" cy="20" r="15" fill="none" stroke="${INK}" stroke-width="8"/>
        <circle cx="50" cy="20" r="15" fill="none" stroke="${GLOW}" stroke-width="3.5"/>
        <path d="M40 18 C40 9 60 9 60 18 C60 24 57 27 55 28 V32 H45 V28 C43 27 40 24 40 18 Z" fill="${BONE}" stroke-width="3"/>
        <g stroke="none" fill="${VIOLET}"><circle cx="46" cy="19" r="3"/><circle cx="54" cy="19" r="3"/></g>
        <g stroke="none" fill="${GLOW}"><circle cx="50" cy="3" r="2.4"/><circle cx="36" cy="10" r="1.8"/><circle cx="64" cy="10" r="1.8"/></g>`),
    },
    // Lich: the hood has fallen back and there is nothing but a crowned skull inside it, green fire in the sockets, a
    // tall spiked collar, and below the waist the robe thins into a see-through ghost tail: arrows go right through.
    necro_lich: {
      body: K.svg(`
        <path d="M10 22 C18 40 26 50 34 58 L72 58 C80 50 88 40 94 22 C84 36 70 42 52 42 C34 42 20 36 10 22 Z" fill="${ROBE_D}"/>
        ${K.line('M12 84 H92', '#8a5a36', 2.5)}
        <path d="M12 79 L3 84 L12 89 Z" fill="#c9ced8" stroke-width="2.5" no-shade="1"/>
        <path d="M86 79 L80 84 L86 89 M92 79 L86 84 L92 89" fill="none" stroke="#e05a4a" stroke-width="2.5"/>
        <path d="M22 70 C22 60 34 56 52 56 C70 56 82 60 82 70 L86 82 L76 78 L70 94 L60 84 L52 96 L44 84 L34 94 L28 78 L18 82 Z" fill="${SOUL}" opacity=".55" stroke="${INK}" stroke-width="3"/>
        <path d="M23 76 C23 60 36 56 52 56 C68 56 81 60 81 76 C70 80 62 74 52 78 C42 74 34 80 23 76 Z" fill="${ROBE}"/>
        <path d="M29 76 C40 80 46 75 52 78.5 C58 75 66 80 75 76" fill="none" stroke="${TRIM}" stroke-width="3"/>
        <path d="M46 58 V74 M58 58 V74" fill="none" stroke="${ROBE_D}" stroke-width="3"/>
        <path d="M34 40 C34 26 42 20 53 20 C64 20 72 26 72 40 C72 48 68 52 64 54 V61 H42 V54 C38 52 34 48 34 40 Z" fill="${BONE}"/>
        <g stroke="none" fill="${VOID}"><ellipse cx="46" cy="40" rx="6.5" ry="7.5"/><ellipse cx="62" cy="40" rx="6.5" ry="7.5"/><path d="M54 47 L51 53 H57 Z"/></g>
        <g stroke="none" fill="${GLOW}"><ellipse cx="47" cy="41" rx="3.2" ry="3.8"/><ellipse cx="63" cy="41" rx="3.2" ry="3.8"/></g>
        ${K.lid(47, 41, 4.6, 5.2, VOID)}${K.lid(63, 41, 4.6, 5.2, VOID)}
        <path d="M42 56 H64 M47 56 V61 M53 56 V61 M59 56 V61" fill="none" stroke-width="2.4"/>
        <path d="M36 28 L33 8 L42 18 L48 2 L54 16 L60 2 L65 18 L74 8 L71 28 C60 24 46 24 36 28 Z" fill="${VIOLET}" stroke-width="3.5"/>
        <path d="M54 12 L57.5 17 L54 22 L50.5 17 Z" fill="${GLOW}" stroke-width="2"/>
        <g fill="none" stroke="${GLOW}" stroke-width="2.4"><path d="M38 36 C34 30 36 26 32 22"/><path d="M71 35 C76 30 74 25 79 21"/></g>
        <g stroke="none" fill="${GLOW}"><circle cx="12" cy="56" r="2"/><circle cx="91" cy="58" r="2.2"/><circle cx="16" cy="66" r="1.4"/></g>
        ${K.gloss(42, 28, 6, 3.5, -30, 0.7)}`, { fit: 0.93 }),
      // a bone staff that ends in a claw of finger bones gripping a green phylactery crystal
      weapon: K.svg(`
        ${K.line('M50 94 V30', BONE, 5)}
        <path d="M47 60 H53 M47 76 H53" fill="none" stroke-width="2.5"/>
        <path d="M50 4 L62 18 L50 34 L38 18 Z" fill="${GLOW}" stroke-width="3.5"/>
        <path d="M50 8 L50 30 M42 18 H58" fill="none" stroke="#3fbf7a" stroke-width="2" opacity=".7"/>
        <g fill="none" stroke="${INK}" stroke-width="7"><path d="M50 34 C40 34 34 28 34 18"/><path d="M50 34 C60 34 66 28 66 18"/></g>
        <g fill="none" stroke="${BONE}" stroke-width="3"><path d="M50 34 C40 34 34 28 34 18"/><path d="M50 34 C60 34 66 28 66 18"/></g>
        ${K.gloss(45, 13, 3, 1.8, -45, 0.8)}`),
    },

    // ---- B: the soul-eater, then the screamer --------------------------------------------------------------------------
    // Soul-eater: fat and greedy, the cowl puffed out with all it has swallowed. The dark of the hood has a mouth now,
    // a jagged grin, and pale lilac souls of the fallen swirl round him on their way in.
    necro_souls: {
      body: K.svg(`
        <path d="M14 66 C14 36 30 14 52 10 C50 4 58 0 64 4 C60 6 60 12 64 16 C80 24 88 42 88 66 L88 80 C88 90 72 93 51 93 C30 93 14 90 14 80 Z" fill="#46305e"/>
        <path d="M28 58 C28 44 40 34 56 34 C72 34 80 44 80 58 C80 72 70 80 55 80 C40 80 28 72 28 58 Z" fill="${VOID}"/>
        ${glowEyes(47, 65, 50, 5, 5.5)}
        <path d="M38 61 C46 64 64 64 74 59 C70 70 62 74 55 74 C46 74 40 69 38 61 Z" fill="#6a3f8a" stroke-width="3"/>
        <path d="M38 61 L42 66 L46 62.5 L50 67 L54 63 L58 67 L62 62.5 L66 66 L70 61.5 L74 59" fill="${BONE}" stroke-width="2"/>
        <path d="M14 82 C34 90 68 90 88 82" fill="none" stroke="${INK}" stroke-width="8"/>
        <path d="M14 82 C34 90 68 90 88 82" fill="none" stroke="${SOUL}" stroke-width="4"/>
        <g stroke="none" fill="${SOUL}" opacity=".5"><ellipse cx="51" cy="86" rx="18" ry="2.5"/></g>
        ${soul(34, 12, 0.85, 20)}${soul(13, 30, 0.9, 40)}${soul(9, 64, 0.8, -70, SOUL_L)}
        <g stroke="none" fill="${SOUL}"><circle cx="80" cy="20" r="1.8"/><circle cx="12" cy="48" r="1.6"/></g>`, { fit: 0.93 }),
      // the skull staff becomes a crook with a lantern hanging from it, a soul glowing inside
      weapon: K.svg(`
        ${K.line('M44 94 V22 C44 8 64 6 66 18 V24', '#4a3a5e', 5)}
        <path d="M66 24 V28" fill="none" stroke-width="2.5"/>
        <path d="M58 30 H74 L76 48 H56 Z" fill="${SOUL}" stroke-width="3.5"/>
        <path d="M62 36 C62 32 70 32 70 37 C70 42 66 44 64 46 C66 42 62 40 62 36 Z" fill="${SOUL_L}" stroke-width="2"/>
        <path d="M56 48 H76 M58 30 H74" fill="none" stroke="${INK}" stroke-width="5"/>
        <path d="M60 30 L57 48 M72 30 L75 48" fill="none" stroke="${INK}" stroke-width="2.5"/>
        ${K.gloss(60, 36, 1.5, 4, 0, 0.7)}`),
    },
    // Banshee-caller: the souls he ate come back out as a scream. His cowl is blown back into long sea-green tatters, the
    // dark of the hood is all open mouth glowing pale, sound rings roll out ahead, and a little banshee rides his shoulder.
    necro_banshee: {
      body: K.svg(`
        <path d="M30 34 C12 28 2 40 3 58 C8 50 14 48 20 50 C8 58 6 72 10 84 C16 72 22 68 28 68 Z" fill="${TEAL}"/>
        <path d="M20 66 C18 44 24 26 38 18 C28 14 16 16 8 20 C18 6 48 4 62 14 C76 24 84 42 84 66 L84 80 C84 90 70 92 52 92 C32 92 20 90 20 80 Z" fill="#43345e"/>
        <path d="M30 60 C30 44 40 34 56 34 C70 34 78 44 78 60 C78 72 70 80 56 80 C42 80 30 72 30 60 Z" fill="${VOID}"/>
        <g stroke="none" fill="${GLOW}"><path d="M40 46 L54 50 L52 54 C46 54 42 51 40 46 Z"/><path d="M76 46 L62 50 L64 54 C70 54 74 51 76 46 Z"/></g>
        ${K.lid(47, 50, 6, 3.6, VOID)}${K.lid(69, 50, 6, 3.6, VOID)}
        <ellipse cx="58" cy="66" rx="8" ry="10" fill="${MIST}" stroke-width="3"/>
        <ellipse cx="58" cy="68" rx="4.5" ry="6.5" fill="${TEAL}" stroke="none"/>
        <path d="M20 80 C36 86 68 86 84 80" fill="none" stroke="${INK}" stroke-width="8"/>
        <path d="M20 80 C36 86 68 86 84 80" fill="none" stroke="${TEAL}" stroke-width="4"/>
        <g fill="none" stroke="${INK}" stroke-width="7"><path d="M86 56 C92 62 92 72 86 78"/><path d="M92 48 C101 58 101 76 92 86"/></g>
        <g fill="none" stroke="${MIST}" stroke-width="3"><path d="M86 56 C92 62 92 72 86 78"/><path d="M92 48 C101 58 101 76 92 86"/></g>
        <g transform="translate(14 8)">
          <path d="M0 22 C0 10 6 2 14 2 C22 2 28 10 28 22 L24 19 L20 25 L14 20 L8 25 L4 19 Z" fill="${MIST}" stroke-width="3" no-shade="1"/>
          <g stroke="none" fill="${VOID}"><ellipse cx="11" cy="11" rx="2.4" ry="3"/><ellipse cx="20" cy="11" rx="2.4" ry="3"/><ellipse cx="16" cy="18" rx="2.4" ry="3.4"/></g>
        </g>`, { fit: 0.93 }),
      // the staff's skull screams too: jaw dropped wide, rings rolling off it
      weapon: K.svg(`
        ${K.line('M50 94 V38', '#4a3a5e', 5)}
        <path d="M36 16 C36 4 64 4 64 16 C64 22 61 25 58 26 L60 38 H40 L42 26 C39 25 36 22 36 16 Z" fill="${BONE}"/>
        <g stroke="none" fill="${VOID}"><ellipse cx="44" cy="15" rx="4.5" ry="5"/><ellipse cx="56" cy="15" rx="4.5" ry="5"/><ellipse cx="50" cy="30" rx="5" ry="6"/></g>
        <g stroke="none" fill="${TEAL}"><circle cx="44" cy="16" r="2"/><circle cx="56" cy="16" r="2"/></g>
        <g fill="none" stroke="${WAVE}" stroke-width="3"><path d="M70 10 C75 15 75 23 70 28"/><path d="M30 10 C25 15 25 23 30 28"/></g>`),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Bone-king: the lich has crowned himself. The same skull and green stare under a gold crown set with long
    // bones, the high dark collar, and a royal mantle hemmed with the little skulls of his court.
    necro_king: {
      body: K.svg(`
        <path d="M10 24 C18 42 26 52 34 60 L72 60 C80 52 88 42 94 24 C84 38 70 44 52 44 C34 44 20 38 10 24 Z" fill="${ROBE_D}"/>
        <path d="M14 72 C14 60 34 56 52 56 C70 56 90 60 90 72 L92 93 H12 Z" fill="#6b2d5e"/>
        <path d="M46 58 V90 M58 58 V90" fill="none" stroke="#4a1f42" stroke-width="3"/>
        <path d="M12 84 C30 90 74 90 92 84 L92 93 H12 Z" fill="${BONE}" stroke-width="3"/>
        ${skullet(22, 88, 0.3)}${skullet(37, 90, 0.3)}${skullet(52, 91, 0.3)}${skullet(67, 90, 0.3)}${skullet(82, 88, 0.3)}
        <path d="M30 42 C30 26 40 18 52 18 C64 18 74 26 74 42 C74 50 70 54 66 56 L66 62 H38 L38 56 C34 54 30 50 30 42 Z" fill="${BONE}"/>
        <g stroke="none" fill="${INK}"><ellipse cx="44" cy="40" rx="6.5" ry="7.5"/><ellipse cx="60" cy="40" rx="6.5" ry="7.5"/><path d="M52 47 L49 53 H55 Z"/></g>
        ${glowEyes(44.5, 60.5, 41, 3, 3.6)}
        <path d="M38 56 H66 M44 56 V62 M50 56 V62 M56 56 V62 M62 56 V62" fill="none" stroke-width="2.4"/>
        <path d="M31 22 L27 3 L39 19 Z M42 19 L42 -2 L49 18 Z M54 18 L58 -3 L61 19 Z M65 20 L73 2 L73 24 Z" fill="${BONE}" stroke-width="2.8"/>
        <path d="M29 22 C40 16 64 16 75 22 L75 30 C64 24 40 24 29 30 Z" fill="#f2c14e" stroke-width="3"/>
        <g fill="${VIOLET}" stroke-width="1.8"><circle cx="40" cy="23" r="2.4"/><circle cx="52" cy="21.5" r="2.8"/><circle cx="64" cy="23" r="2.4"/></g>
        ${K.gloss(38, 28, 3, 5, -30, 0.5)}`, { fit: 0.93 }),
    },
    // Reaper: the banshee-caller has stopped calling and started collecting. A black hood in rags at the hem, the
    // same green eyes in the dark of it, two small ghosts keeping him company, and a scythe.
    necro_reaper: {
      body: K.svg(`
        <path d="M20 62 C20 30 34 8 54 6 C50 14 80 30 80 62 L85 93 L75 86 L67 95 L59 86 L51 95 L43 86 L35 95 L27 86 L15 93 Z" fill="#1f1a2c"/>
        <path d="M28 66 C26 46 32 28 46 16" fill="none" stroke="#3a2f52" stroke-width="2.5"/>
        <path d="M34 54 C34 42 44 36 56 36 C68 36 76 42 76 54 C76 64 68 70 56 70 C44 70 34 64 34 54 Z" fill="${VOID}"/>
        ${glowEyes(47, 65, 52, 4.6, 3.4)}
        <path d="M40 46 L52 49 M72 46 L60 49" fill="none" stroke="${GLOW}" stroke-width="2"/>
        ${K.line('M23 74 C38 82 64 82 79 74', TEAL, 3)}
        <g fill="${MIST}" stroke-width="2.4">
          <path d="M3 34 C3 24 17 24 17 34 V44 L13.5 41 L10 44 L6.5 41 L3 44 Z"/>
          <path d="M84 62 C84 53 97 53 97 62 V71 L94 68.5 L90.5 71 L87 68.5 L84 71 Z"/>
        </g>
        <g stroke="none" fill="${INK}"><circle cx="8" cy="33" r="1.5"/><circle cx="12.5" cy="33" r="1.5"/><circle cx="88.5" cy="61" r="1.4"/><circle cx="92.5" cy="61" r="1.4"/></g>
        <path d="M30 80 l3 6 l3 -6 M66 80 l3 6 l3 -6" fill="none" stroke="${BONE}" stroke-width="2.4"/>`, { fit: 0.93 }),
      weapon: K.svg(`
        ${K.line('M50 97 V10', '#3a2a22', 4.5)}
        <path d="M50 10 C70 2 92 12 99 34 C84 22 68 20 52 25 Z" fill="#c9ced8"/>
        <path d="M54 14 C70 10 86 16 94 28" fill="none" stroke="${GLOW}" stroke-width="2.2"/>
        <path d="M44 8 H56 V26 H44 Z" fill="#3a2f52" stroke-width="3"/>
        <path d="M45 60 H55 V66 H45 Z" fill="${TEAL}" stroke-width="2.6"/>`),
    },
    // ---- /third steps ----
  };
});
})();
