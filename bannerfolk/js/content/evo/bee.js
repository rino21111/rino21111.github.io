/* Bannerfolk · evolution drawings: the Bee tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const Y = '#ffc928', AMBER = '#f29a1f', WING = '#d6ecff', DUSK = '#e7e0f2';
  return {

  // Gym bee: the bee hitting the weights on the way to Chad. Same yellow, same stripes and smile-side face, but the
  // round body has gone tall and barrel-chested, the wings look small on it, a red sweatband sits on the brow, and a
  // stubby arm curls a dumbbell. Halfway between the side-on bee and front-on Chad.
  bee_gym: {
    body: K.svg(`
      <ellipse cx="28" cy="20" rx="13" ry="8" transform="rotate(-28 28 20)" fill="${WING}"/>
      <ellipse cx="44" cy="14" rx="13" ry="8" transform="rotate(8 44 14)" fill="${WING}"/>
      <path d="M24 18 L34 22 M39 12 L50 14" fill="none" stroke="#9cc6ea" stroke-width="2"/>
      <path d="M17 56 L2 60 L17 68 Z" fill="${K.INK}"/>
      <path d="M13 56 C13 32 31 22 54 22 C77 22 91 34 91 56 C91 80 75 92 52 92 C30 92 13 80 13 56 Z" fill="${Y}"/>
      <path d="M31 27 C22 44 22 74 31 89 M48 23 C40 44 40 72 47 92" fill="none" stroke-width="10"/>
      <path d="M58 26 C70 25 82 28 90 36 L91 45 C82 38 70 35 58 35 Z" fill="#e8453c" stroke-width="3"/>
      <path d="M58 27 L49 22 L50 29 L45 33 L58 34 Z" fill="#e8453c" stroke-width="3"/>
      <path d="M62 29.5 C71 29 80 31 87 36" fill="none" stroke="#ffffff" stroke-width="2" opacity=".7"/>
      ${K.eye(75, 47, 4.6)}
      <path d="M68 40.5 L82 43" fill="none" stroke-width="3.4"/>
      <path d="M68 55 Q75 59.5 82 54" fill="none" stroke-width="3"/>
      <path d="M76 22 C77 13 82 8 88 8" fill="none" stroke-width="3.5"/><circle cx="88" cy="8" r="3.2" fill="${K.INK}" stroke="none"/>
      <path d="M95 16 C97.5 20 97.5 23 95 25 C92.5 23 92.5 20 95 16 Z" fill="#9fd4ff" stroke-width="2"/>
      <path d="M52 90 C66 93 82 92 89 86 C94 82 95 72 94 64 C93 57 83 56 82 62 C81 67 82 71 81 75 C76 66 64 65 59 72 C55 77 52 82 52 90 Z" fill="${Y}" stroke-width="3.5"/>
      <path d="M83.5 66 Q88 64 92.5 66" fill="none" stroke-width="2.4"/>
      <path d="M64 74 C66 71 70 70 73 72" fill="none" stroke="#ffffff" stroke-width="2.4" opacity=".7"/>
      ${K.gloss(64, 37, 5, 2.5, -25, 0.5)}`, { fit: 0.93 }),
  },

  // Killer bee: the bee gone bad. Amber, not yellow, with fat black bands; a dark fuzzy waist; the body tipped into a
  // dive with the rear swung down so the sting leads; dusky blade wings swept back; a scowl, mandibles, and a long
  // sting that drips green poison.
  bee_killer: {
    body: K.svg(`
      <path d="M58 40 C46 20 28 10 10 10 C20 20 32 32 50 44 Z" fill="${DUSK}"/>
      <path d="M64 38 C60 22 50 10 36 4 C40 16 46 30 56 44 Z" fill="${DUSK}"/>
      <path d="M22 18 L42 34 M44 12 L54 32" fill="none" stroke="#b8acd0" stroke-width="2"/>
      <g transform="rotate(-20 40 60)">
        <path d="M14 55 L-1 60 L14 65 Z" fill="${K.INK}"/><path d="M5 57.5 L-1 60 L5 62.5 Z" fill="#7ad04a" stroke-width="2"/>
        <ellipse cx="38" cy="60" rx="25" ry="18" fill="${AMBER}"/>
        <path d="M27 43 C22 52 22 68 27 77 M41 42 C36 52 36 68 41 78" fill="none" stroke-width="9"/>
      </g>
      <path d="M3.5 76 C0 82 0 87 4 89 C8 87 8 82 3.5 76 Z" fill="#7ad04a" stroke-width="2.4"/>
      <circle cx="11" cy="92" r="2.4" fill="#7ad04a" stroke-width="2"/>
      <circle cx="60" cy="50" r="12" fill="#3a2a22"/>
      <path d="M52 42 l2 3 M60 39 v3.5 M67 42 l-2 3" fill="none" stroke="#6a5444" stroke-width="2"/>
      <circle cx="76" cy="48" r="15" fill="${AMBER}"/>
      ${K.eye(80, 46, 4.5)}
      <path d="M71 37.5 L87 43" fill="none" stroke-width="3.6"/>
      <path d="M84 57 C89 57 92 60 90 64 C88 62 86 61 83 61 Z M78 60 C82 62 83 66 80 68 C79 66 77 64 75 63 Z" fill="#fff6c9" stroke-width="2.4"/>
      <path d="M72 34 C70 26 74 18 82 16" fill="none" stroke-width="3"/><path d="M82 16 L88 18" fill="none" stroke-width="3"/>
      ${K.gloss(70, 40, 5, 2.5, -30, 0.5)}`, { fit: 0.93 }),
  },

  // Queen bee: the killer bee's amber grown regal and huge. A long heavy abdomen trailing behind, big dusky wings,
  // a white fur ruff, a gold crown, a smug lidded eye, and a fresh little yellow bee popping out of an egg beside her.
  bee_queen: {
    body: K.svg(`
      <path d="M56 40 C42 16 22 6 2 8 C12 18 26 32 48 46 Z" fill="${DUSK}"/>
      <path d="M62 38 C58 20 46 6 30 0 C34 14 40 30 54 44 Z" fill="${DUSK}"/>
      <path d="M14 14 L40 36 M38 10 L52 34" fill="none" stroke="#b8acd0" stroke-width="2"/>
      <g transform="rotate(-14 40 62)">
        <path d="M8 59 L-2 62 L8 65 Z" fill="${K.INK}"/>
        <ellipse cx="36" cy="62" rx="30" ry="21" fill="${AMBER}"/>
        <path d="M18 46 C14 54 14 70 18 78 M31 42 C26 52 26 72 31 82 M45 42 C40 52 40 72 45 82" fill="none" stroke-width="7"/>
        ${K.gloss(40, 48, 9, 3.5, -10, 0.45)}
      </g>
      <path d="${K.fluff(62, 54, 12, 13, 9)}" fill="#fff6e6" stroke-width="3"/>
      <circle cx="77" cy="47" r="14.5" fill="${AMBER}"/>
      ${K.eye(81, 47, 4.2)}
      <path d="M76 42 Q81 40 86 42" fill="none" stroke-width="3"/>
      <path d="M85 41 L88 38 M86.5 43 L90 41" fill="none" stroke-width="2"/>
      <path d="M80 56 Q85 58 89 54" fill="none" stroke-width="2.6"/>
      <path d="M64 35 L64 19 L70.5 27 L76 14 L81.5 26 L88 18 L89 34 C82 31 72 31 64 35 Z" fill="#f6c844" stroke-width="3"/>
      <g stroke="none" fill="#d9353f"><circle cx="76" cy="27" r="2.6"/><circle cx="68" cy="30" r="1.8"/><circle cx="84" cy="29" r="1.8"/></g>
      <path d="M86 24 C92 20 96 22 96 26" fill="none" stroke-width="2.6"/>
      <ellipse cx="84" cy="73" rx="7" ry="4.5" transform="rotate(-25 84 73)" fill="${WING}" stroke-width="2.5"/>
      <circle cx="84" cy="81" r="8" fill="${Y}" stroke-width="3"/>
      <path d="M81 74 C79 78 79 84 81 88" fill="none" stroke-width="3.5"/>
      ${K.eye(87, 80, 2.2)}
      <path d="M73 83 L76 87 L79 82 L83 88 L87 82 L91 87 L95 83 C95 90 90 95 84 95 C78 95 73 90 73 83 Z" fill="#fbf7ee" stroke-width="3"/>
      ${K.gloss(72, 40, 5, 2.5, -30, 0.5)}`, { fit: 0.93 }),
  },
    // ---- third steps (FO.flags.evo3) ----
  // Beehemoth: the Chad Bee after another year of it. A chest like a barrel on a tiny waist, both arms up in a
  // flex, wings far too small for him now, and the shades slid down so he can look at you over them.
  chadbee_hemoth: {
    body: K.svg(`
      <ellipse cx="27" cy="16" rx="9" ry="6" transform="rotate(-25 27 16)" fill="${WING}"/><ellipse cx="73" cy="16" rx="9" ry="6" transform="rotate(25 73 16)" fill="${WING}"/>
      <path d="M17 46 C2 46 -3 31 5 20 C10 12 22 13 24 23 C28 32 24 42 17 46 Z" fill="${Y}"/>
      <path d="M83 46 C98 46 103 31 95 20 C90 12 78 13 76 23 C72 32 76 42 83 46 Z" fill="${Y}"/>
      <circle cx="9" cy="12" r="7.5" fill="${Y}"/><circle cx="91" cy="12" r="7.5" fill="${Y}"/>
      <path d="M6 9 V15 M10 8 V15 M90 8 V15 M94 9 V15" fill="none" stroke-width="1.8"/>
      <path d="M8 30 C10 24 16 23 20 27 M92 30 C90 24 84 23 80 27" fill="none" stroke="${AMBER}" stroke-width="2.6"/>
      <path d="M14 42 C14 27 30 21 50 21 C70 21 86 27 86 42 C86 64 74 87 50 93 C26 87 14 64 14 42 Z" fill="${Y}"/>
      <path d="M21 62 C36 68 64 68 79 62 L75 71 C62 77 38 77 25 71 Z M31 79 C40 83 60 83 69 79 L63 87 C56 90 44 90 37 87 Z" fill="#1c1d22" stroke="none"/>
      <path d="M50 44 V58 M28 50 C34 59 46 59 50 54 C54 59 66 59 72 50" fill="none" stroke="${AMBER}" stroke-width="2.8"/>
      ${K.line('M42 10 C40 4 36 2 32 3', '#1c1d22', 1.6)}${K.line('M58 10 C60 4 64 2 68 3', '#1c1d22', 1.6)}
      <path d="M34 30 C34 15 42 8 50 8 C58 8 66 15 66 30 C66 37 60 41 50 41 C40 41 34 37 34 30 Z" fill="${Y}"/>
      <path d="M38 14 L47 16 M62 14 L53 16" fill="none" stroke-width="2.8"/>
      ${K.eyes(44, 20, 12, 2.6)}
      <path d="M32 24 H68 V30 C68 34 60 35 58 31 L56 27 H44 L42 31 C40 35 32 34 32 30 Z" fill="#1c1d22" stroke-width="2.4"/>
      <path d="M36 26.5 L40 30 M60 26.5 L64 30" fill="none" stroke="#ffffff" stroke-width="1.8"/>
      <path d="M44 36 Q50 39 57 35" fill="none" stroke-width="2.6"/>
      ${K.gloss(28, 32, 6, 3, -35, 0.45)}`, { fit: 0.93 }),
    weapon: null,
  },
  // Hive: the queen has stopped flying and moved the whole colony in with her. A straw skep on a board, honey
  // running down it, her crowned face in the doorway and the workers going in and out.
  bee_hive: {
    body: K.svg(`
      <path d="M12 85 C12 40 28 11 50 11 C72 11 88 40 88 85 Z" fill="#e0b040"/>
      <path d="M25 30 C40 24 60 24 75 30 M18 46 C36 39 64 39 82 46 M14 62 C34 55 66 55 86 62 M12 76 C34 70 66 70 88 76" fill="none" stroke="#b8862a" stroke-width="2.6"/>
      <path d="M30 26 C30 36 32 44 35.5 44 C39 44 40 36 39 26 Z M66 34 C66 40 67 46 69.5 46 C72 46 73 40 72 34 Z" fill="${AMBER}" stroke-width="2.4"/>
      <path d="M4 85 H96 V93 H4 Z" fill="#8a5a36"/>
      <path d="M35 85 V68 C35 55 65 55 65 68 V85 Z" fill="#3a2412"/>
      <circle cx="50" cy="73" r="10.5" fill="${AMBER}" stroke-width="3"/>
      ${K.eyes(46, 72, 8, 2.4)}
      <path d="M46 78 Q50 81 54 78" fill="none" stroke-width="2.2"/>
      <path d="M41 62 L43 53 L47 59 L50 51 L53 59 L57 53 L59 62 Z" fill="#f2c14e" stroke-width="2.4"/>
      <g stroke="none" fill="#e2577a"><circle cx="46" cy="60" r="1.3"/><circle cx="54" cy="60" r="1.3"/></g>
${[[9, 28, 1], [91, 22, -1], [90, 56, -1], [8, 60, 1]].map(([x, y, f]) => `      <ellipse cx="${x - 2 * f}" cy="${y - 5}" rx="4.4" ry="2.8" fill="${WING}" stroke-width="1.8"/><ellipse cx="${x}" cy="${y}" rx="5.6" ry="4" fill="${Y}" stroke-width="2.4"/><path d="M${x} ${y - 4} V${y + 4}" fill="none" stroke-width="2"/>`).join('\n')}
      ${K.gloss(34, 26, 4, 9, -25, 0.45)}`, { fit: 0.93 }),
  },
    // ---- /third steps ----
  };
});
})();
