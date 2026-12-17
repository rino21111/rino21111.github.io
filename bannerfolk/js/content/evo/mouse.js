/* Bannerfolk · evolution drawings: the Mouse tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const PINK = '#f4b6c0', TAIL = '#f08a9b', RAT = '#8d8379';
  // A small rat head facing right, centred on its cheek: brown fur, pink ear, eye, pink nose and a cross brow.
  const ratHead = (tx, ty, s) => `<g transform="translate(${tx} ${ty}) scale(${s})">
        <circle cx="-3" cy="-10" r="6" fill="${RAT}"/><circle cx="-3" cy="-10" r="3" fill="${PINK}" stroke="none"/>
        <path d="M-11 3 C-11 -7 -5 -12 2 -12 C9 -12 13 -7 16 -2 L20 1 C22 3 21 6 18 6 C14 10 6 12 0 12 C-7 12 -11 9 -11 3 Z" fill="${RAT}"/>
        <ellipse cx="2" cy="5" rx="4" ry="2.4" fill="#e0603a" stroke="none" opacity=".7"/>
        ${K.eye(8, 0, 2.6)}
        <path d="M3 -6 L11 -3" fill="none" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="20" cy="2" r="2.6" fill="${TAIL}" stroke-width="2"/>
      </g>`;
  return {

  // Rat: the mouse grown long, lean and mean. Brown-grey fur, bristle tufts down the back, a small notched pink ear
  // set back, a long pointed snout and a long ringed pink tail. Two big yellow buck teeth, one streaked red, and a fat
  // drop of blood: it bites to bleed.
  mouse_rat: {
    body: K.svg(`
      <path d="M16 80 C4 82 0 70 4 60 C7 52 4 46 2 40" fill="none" stroke-width="9"/>
      <path d="M16 80 C4 82 0 70 4 60 C7 52 4 46 2 40" fill="none" stroke="${TAIL}" stroke-width="4.5"/>
      <path d="M4 74 L9 72 M2 64 L7 64 M4 54 L8 56" fill="none" stroke="#c4677a" stroke-width="1.8"/>
      <g fill="#5f5650" stroke-width="3"><path d="M15 62 L15 50 L24 55 Z"/><path d="M24 54 L27 41 L34 49 Z"/><path d="M34 49 L39 37 L44 47 Z"/></g>
      <path d="M12 72 C12 56 26 46 44 46 C58 46 70 50 80 58 L96 68 C99 71 97 75 92 75 C86 85 70 90 46 90 C26 90 12 84 12 72 Z" fill="${RAT}"/>
      <path d="M50 46 C46 34 51 29 56 29 L57.5 35 L61 30.5 C67 33 68 44 62 50 Z" fill="${RAT}"/>
      <path d="M54 44 C52 38 54 35 56 35 L58 37.5 C62 38 62 42 60 46 Z" fill="${PINK}" stroke="none"/>
      <path d="M30 82 C42 88 62 88 76 80 C70 89 42 91 30 82 Z" fill="#d9d0c4" stroke="none"/>
      <rect x="82" y="73" width="5.5" height="9" rx="1.5" fill="#f2d36b" stroke-width="2.4"/>
      <rect x="87" y="73" width="5" height="8" rx="1.5" fill="#f2d36b" stroke-width="2.4"/>
      <path d="M84.7 75 L84.7 81" fill="none" stroke="#c8102e" stroke-width="2" stroke-linecap="round"/>
      <path d="M85.5 82.5 C82 86.5 81.5 91.5 85.5 91.5 C89.5 91.5 89 86.5 85.5 82.5 Z" fill="#c8102e" stroke-width="2"/>
      <circle cx="84.2" cy="88" r="1.1" fill="#ffffff" stroke="none"/>
      ${K.eye(72, 58, 3.6)}
      <path d="M66 52 L77 55" fill="none" stroke-width="3"/>
      <circle cx="95" cy="70" r="3.6" fill="${TAIL}" stroke-width="2.4"/>
      <path d="M82 66 L96 60 M84 69 L98 66" fill="none" stroke-width="1.6"/>
      ${K.gloss(30, 60, 7, 3, -25, 0.3)}`, { fit: 0.93 }),
  },

  // Rat king: a real rat king, a knot of rats. The fat crowned rat leads at the front; two smaller rats peek out
  // behind it, brows down and riled up, all three tails twisted into one ringed knot. The king squeaks orders (the
  // shout arcs): friends near it are roused.
  mouse_ratking: {
    body: K.svg(`
      <g fill="none">
        <path d="M14 30 C0 36 -1 66 18 84 M18 84 C10 90 4 88 3 81 M36 80 C30 86 26 88 18 84" stroke-width="9"/>
        <path d="M14 30 C0 36 -1 66 18 84 M18 84 C10 90 4 88 3 81 M36 80 C30 86 26 88 18 84" stroke="${TAIL}" stroke-width="4.5"/>
      </g>
      ${ratHead(25, 34, 1)}
      ${ratHead(13, 62, 1)}
      <circle cx="18" cy="83" r="7" fill="${TAIL}" stroke-width="3"/>
      <path d="M13 79 C17 82 20 85 21 89 M12 86 L22 78" fill="none" stroke="#c4677a" stroke-width="2"/>
      <circle cx="52" cy="38" r="8" fill="#7a6e66"/><circle cx="52" cy="38" r="4" fill="${PINK}" stroke="none"/>
      <path d="M34 72 C34 50 48 38 62 38 C76 38 82 46 84 54 L90 59 C93 62 92 68 88 69 C84 82 74 90 58 90 C42 90 34 84 34 72 Z" fill="#7a6e66"/>
      <circle cx="82" cy="43" r="8" fill="#7a6e66"/><circle cx="82" cy="43" r="4" fill="${PINK}" stroke="none"/>
      <path d="M60 40 L58 20 L64 28 L69 16 L74 28 L80 20 L78 41 C72 38 66 38 60 40 Z" fill="#f2c14e" stroke-width="3"/>
      <circle cx="69" cy="33" r="2.6" fill="#c8102e" stroke-width="1.6"/>
      <path d="M44 84 C54 90 68 88 76 81 C72 90 52 92 44 84 Z" fill="#d9d0c4" stroke="none"/>
      ${K.eye(74, 55, 3.8)}
      <path d="M68 48 L79 51" fill="none" stroke-width="3"/>
      <path d="M76 70 C77 78 84 79 87 71 Z" fill="#7a2030" stroke-width="2.6"/>
      <rect x="79" y="70" width="4" height="4.5" rx="1" fill="#f2d36b" stroke-width="1.8"/>
      <circle cx="90" cy="62" r="3.6" fill="${TAIL}" stroke-width="2.4"/>
      <path d="M92 68 Q95.5 73 92 78 M96 64 Q101 73 96 82" fill="none" stroke-width="3" stroke-linecap="round"/>
      ${K.gloss(50, 64, 7, 3, -25, 0.3)}`, { fit: 0.93 }),
  },

  // Bat: the mouse's grey fur, big round pink ears and pink nose, now a round little bat with a snub upturned snout
  // and wide dusky-lilac wings held up. A drop of blood off its fang turns into a pink heart: its bites heal it.
  mouse_bat: {
    body: K.svg(`
      <path d="M46 56 L28 14 C26 22 18 28 6 28 C11 34 11 40 8 47 C15 47 20 51 22 58 C29 56 35 59 38 66 Z" fill="#7c7494"/>
      <path d="M46 56 L28 14 M43 58 L6 28 M40 62 L8 47" fill="none" stroke="#5c5574" stroke-width="2.4"/>
      <path d="M60 54 L76 12 C79 20 87 24 97 22 C92 28 92 34 95 41 C88 41 84 45 82 52 C76 50 72 52 68 58 Z" fill="#6c6484"/>
      <path d="M60 54 L76 12 M64 56 L97 22 M66 58 L95 41" fill="none" stroke="#4e4866" stroke-width="2.4"/>
      <circle cx="54" cy="42" r="10" fill="#979ba8"/><circle cx="54" cy="42" r="5" fill="#e9a3b0" stroke="none"/>
      <path d="M36 70 C36 56 46 48 60 48 C72 48 80 53 84 59 C88 60 90 64 88 68 C86 71 84 72 83 73 C79 83 70 88 60 88 C46 88 36 83 36 70 Z" fill="#a9adb9"/>
      <circle cx="72" cy="42" r="11" fill="#a9adb9"/><circle cx="72" cy="42" r="6" fill="${PINK}" stroke="none"/>
      <path d="M46 80 C52 86 64 86 72 80 C68 88 50 89 46 80 Z" fill="#e9eaf0" stroke="none"/>
      ${K.eye(71, 60, 4)}
      <path d="M84 63 C86 58 92 58 92 62 C92 66 88 68 85 67 Z" fill="${TAIL}" stroke-width="2.3"/>
      <circle cx="88.5" cy="62.5" r="1" fill="${K.INK}" stroke="none"/>
      <path d="M74 75 C77 78 80 77 82 74" fill="none" stroke-width="2.2"/>
      <path d="M77 76.5 L78.5 81 L80 76" fill="#ffffff" stroke-width="1.8"/>
      <path d="M78.6 83 C76.8 85.4 76.8 87.6 78.6 87.6 C80.4 87.6 80.4 85.4 78.6 83 Z" fill="#c8102e" stroke-width="1.6"/>
      <path d="M86 79 C86 75 91 74 92 78 C93 74 98 75 98 79 C98 83 92 87 92 87 C92 87 86 83 86 79 Z" fill="#e8607a" stroke-width="2.4"/>
      ${K.gloss(46, 62, 6, 3, -30, 0.35)}`, { fit: 0.93 }),
  },

  // Vampire bat: the bat gone to the dark. Charcoal fur, pointed ears, bigger hooked wings lined in blood red, red eyes
  // and fangs. A little lilac bat (a new Bat) flies at its heel: whoever it kills gets up as one of these.
  mouse_vampbat: {
    body: K.svg(`
      <path d="M42 58 L20 10 L22 18 C16 24 8 26 0 24 C6 32 6 38 2 46 C10 46 16 50 18 56 C24 56 30 60 34 68 Z" fill="#2e2a38"/>
      <path d="M40 58 L22 18 C18 27 12 31 6 32 C10 36 10 40 8 43 C14 44 19 48 21 53 C27 54 31 58 34 63 Z" fill="#a8132e" stroke-width="2.4"/>
      <path d="M60 56 L82 8 L80 16 C86 22 94 24 100 22 C95 30 95 36 99 44 C91 44 86 48 84 56 C78 54 72 58 68 66 Z" fill="#2e2a38"/>
      <path d="M62 56 L80 16 C83 24 89 28 95 29 C92 33 92 37 94 40 C88 41 83 45 81 51 C75 51 71 55 68 60 Z" fill="#a8132e" stroke-width="2.4"/>
      <path d="M20 10 L17 6 M82 8 L85 4" fill="none" stroke="#e6e3f0" stroke-width="3"/>
      <path d="M46 46 L50 22 L62 42 Z" fill="#3c3848"/><path d="M50 30 L54 41 L49 42 Z" fill="#c4505e" stroke="none"/>
      <path d="M30 72 C30 56 42 46 56 46 C72 46 84 54 88 64 C92 68 91 73 86 75 C82 86 70 90 56 90 C40 90 30 84 30 72 Z" fill="#3c3848"/>
      <path d="M66 46 L76 18 L84 46 Z" fill="#3c3848"/><path d="M72 40 L76 26 L80 40 Z" fill="#d9606a" stroke="none"/>
      <path d="M58 48 L64 56 L70 48" fill="#2e2a38" stroke="none"/>
      <path d="M44 82 C50 88 66 88 74 82 C70 90 48 91 44 82 Z" fill="#6a6478" stroke="none"/>
      <circle cx="73" cy="61" r="4.4" fill="#ff3046" stroke="none"/><circle cx="71.6" cy="59.6" r="1.5" fill="#ffffff" stroke="none"/>
      ${K.lid(73, 61, 5, 5, '#3c3848')}
      <path d="M66 55 L78 57" fill="none" stroke-width="3"/>
      <circle cx="89" cy="68" r="3.4" fill="#c4505e" stroke-width="2.3"/>
      <path d="M76 75 L78 82 L80 75 M82 75 L83.5 80 L85 75" fill="#ffffff" stroke-width="1.8"/>
      <g transform="translate(14 80) scale(0.44)">
        <path d="M-6 2 L-20 -24 C-21 -16 -26 -12 -32 -11 C-28 -6 -28 -1 -30 4 C-24 3 -20 6 -18 10 Z" fill="#7c7494" stroke-width="5.5"/>
        <path d="M6 2 L20 -24 C21 -16 26 -12 32 -11 C28 -6 28 -1 30 4 C24 3 20 6 18 10 Z" fill="#7c7494" stroke-width="5.5"/>
        <circle cx="-6" cy="-10" r="6.5" fill="#a9adb9" stroke-width="5.5"/><circle cx="6" cy="-10" r="6.5" fill="#a9adb9" stroke-width="5.5"/>
        <circle cx="-6" cy="-10" r="3" fill="${PINK}" stroke="none"/><circle cx="6" cy="-10" r="3" fill="${PINK}" stroke="none"/>
        <circle cx="0" cy="4" r="12" fill="#a9adb9" stroke-width="5.5" no-shade="1"/>
        <circle cx="5" cy="1" r="3.4" fill="#ff3046" stroke="none"/>
        <path d="M2 10 L4 14 L6 10" fill="#ffffff" stroke-width="3"/>
      </g>
      ${K.gloss(42, 62, 6, 3, -30, 0.25)}`, { fit: 0.9 }),
  },
    // ---- third steps (FO.flags.evo3) ----
    // Capybara: the rat king abdicated. The biggest rodent there is, barrel-shaped and entirely calm, an orange
    // balanced on its head, a mouse asleep on its back and the old crown left on the ground behind it.
    mouse_capybara: {
      body: K.svg(`
        <path d="M2 86 L5 76 L10 83 L14 74 L18 83 L23 76 L25 86 Z" fill="#f2c14e" stroke-width="2.4"/>
        <path d="M8 72 C8 52 22 41 44 41 H62 C80 41 92 53 92 69 L92 80 C92 88 84 92 72 92 H26 C14 92 8 86 8 78 Z" fill="#b08a5a"/>
        <path d="M20 62 C24 56 30 54 36 56 M30 76 C34 72 40 72 44 76" fill="none" stroke="#8f6c42" stroke-width="2.4"/>
        <path d="M22 92 V96 H34 V92 M62 92 V96 H74 V92" fill="#5e4428" stroke-width="2.6"/>
        <ellipse cx="32" cy="36" rx="9" ry="6.5" fill="${RAT}"/>
        <circle cx="38" cy="30" r="3.4" fill="${PINK}" stroke-width="2"/>
        <path d="M24 38 C16 40 14 32 20 30" fill="none" stroke="${TAIL}" stroke-width="2.4"/>
        <path d="M34 35 Q36.5 37 39 35" fill="none" stroke-width="1.6"/>
        <circle cx="64" cy="31" r="5" fill="#b08a5a"/><circle cx="64" cy="31" r="2" fill="#8f6c42" stroke="none"/>
        <path d="M54 54 C54 37 65 29 78 29 C90 29 97 37 97 49 L97 59 C97 65 92 69 84 69 H68 C60 69 54 63 54 54 Z" fill="#b9935f"/>
        <path d="M72 40 H84" fill="none" stroke-width="3"/>
        ${K.eye(78, 44, 3)}
        <ellipse cx="93" cy="47" rx="2" ry="2.8" fill="#3a2a22" stroke="none"/>
        <path d="M84 60 Q90 62 95 59" fill="none" stroke-width="2.4"/>
        <g stroke="none" fill="#f08f8a" opacity=".45"><ellipse cx="72" cy="56" rx="4.5" ry="2.8"/></g>
        <circle cx="76" cy="21" r="7" fill="#f2994a"/>
        <path d="M76 14 C78 10 82 9 85 11 C82 14 79 15 76 14 Z" fill="#5f9e3a" stroke-width="2"/>
        ${K.gloss(73, 18, 2, 1.4, -30, 0.6)}${K.gloss(22, 52, 6, 3, -35, 0.3)}`, { fit: 0.93 }),
    },
    // Vampire: the vampire bat, risen in the world. Upright in a high-collared cape lined in red, a widow's peak
    // between its ears, a medallion at its throat and two of its own already on the wing.
    mouse_vampire: {
      body: K.svg(`
        <path d="M30 22 L20 4 L42 30 Z M70 22 L80 4 L58 30 Z" fill="#1f1a2c"/>
        <path d="M8 93 C4 60 13 32 30 21 L37 40 H63 L70 21 C87 32 96 60 92 93 L82 86 L72 94 L62 86 L50 94 L38 86 L28 94 L18 86 Z" fill="#1f1a2c"/>
        <path d="M24 88 C22 64 28 46 38 41 H62 C72 46 78 64 76 88 L66 82 L58 90 L50 82 L42 90 L34 82 Z" fill="#a8203a" stroke-width="3"/>
        <path d="M35 64 C35 50 42 44 50 44 C58 44 65 50 65 64 L65 78 C65 86 59 90 50 90 C41 90 35 86 35 78 Z" fill="#3a3446"/>
        <path d="M43 56 L50 74 L57 56 C53 59 47 59 43 56 Z" fill="#f4f1e6" stroke-width="2.4"/>
        <circle cx="50" cy="60" r="3.4" fill="#f2c14e" stroke-width="2"/><circle cx="50" cy="60" r="1.3" fill="#c8102e" stroke="none"/>
        <path d="M38 26 L31 5 L47 20 Z M62 26 L69 5 L53 20 Z" fill="#3a3446"/>
        <path d="M38 21 L35 11 L43 18 Z M62 21 L65 11 L57 18 Z" fill="${PINK}" stroke-width="1.8"/>
        <circle cx="50" cy="35" r="16" fill="#3a3446"/>
        <path d="M35 32 C37 21 46 18 50 25 C54 18 63 21 65 32 C59 27 54 29 50 34 C46 29 41 27 35 32 Z" fill="#15131f" stroke-width="2.6"/>
        <g stroke="none" fill="#ff3a4a"><circle cx="43.5" cy="38" r="3.4"/><circle cx="56.5" cy="38" r="3.4"/></g>
        <g stroke="none" fill="#ffffff"><circle cx="42.6" cy="37" r="1"/><circle cx="55.6" cy="37" r="1"/></g>
        ${K.lid(43.5, 38, 3.8, 3.8, '#3a3446')}${K.lid(56.5, 38, 3.8, 3.8, '#3a3446')}
        <path d="M43 45 Q50 49 57 45" fill="none" stroke-width="2.4"/>
        <path d="M45 45.6 L46.5 50.5 L48 46.4 Z M52 46.4 L53.5 50.5 L55 45.6 Z" fill="#ffffff" stroke-width="1.4"/>
        <g fill="#3a3446" stroke-width="2"><path d="M4 22 L9 18 L11 22 L13 18 L18 22 L13 24 L11 22 L9 24 Z"/><path d="M84 12 L88 9 L90 12 L92 9 L96 12 L92 14 L90 12 L88 14 Z"/></g>
        ${K.gloss(43, 26, 4, 2, -30, 0.3)}`, { fit: 0.93 }),
    },
    // ---- /third steps ----
  };
});
})();
