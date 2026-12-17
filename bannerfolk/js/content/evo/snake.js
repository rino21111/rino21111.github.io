/* Bannerfolk · evolution drawings: the Snake tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // the snake's own palette and its yellow slit eye
  const GREEN = '#6fbf4a', TONGUE = '#e2574c', EYE = '#ffe36b', VENOM = '#c6f03a';
  // viper and cobra: the poison line turns yellow-olive with a dark zigzag
  const VIP = '#a9c23e', VIP2 = '#93ad2e', ZIG = '#4b5a1a';
  const COB = '#b9b246', COB2 = '#9f9a32', HOODIN = '#efe6a8';
  // python and anaconda: the squeezing line turns deep emerald, then anaconda green
  const PY = '#3f9e4a', PY2 = '#2f8640', SADDLE = '#eef0b8';
  const ANA = '#5d8f3c', ANA2 = '#4b7a30', GUT = '#24401a', BELLY = '#e6d070';
  const NECK = 'M32 64 C18 60 13 50 20 41 C25 35 34 33 44 32 C52 31 56 30 64 29';
  const slit = (x, y, rx, ry, lidColour, iris) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${iris || EYE}" stroke-width="2.5"/>` +
    `<ellipse cx="${x + rx * 0.2}" cy="${y}" rx="${(rx * 0.3).toFixed(1)}" ry="${(ry * 0.75).toFixed(1)}" fill="#1c1d22" stroke="none"/>` +
    `<circle cx="${(x - rx * 0.35).toFixed(1)}" cy="${(y - ry * 0.4).toFixed(1)}" r="${(rx * 0.25).toFixed(1)}" fill="#ffffff" stroke="none"/>` + K.lid(x, y, rx, ry, lidColour);
  const fork = (x, y, s) => `<path d="M${x} ${y} L${x + 5 * s} ${y} M${x + 5 * s} ${y} L${x + 9 * s} ${y - 3 * s} M${x + 5 * s} ${y} L${x + 9 * s} ${y + 3 * s}" fill="none" stroke="${TONGUE}" stroke-width="2.5"/>`;
  const drop = (x, y, r) => `<path d="M${x} ${y - r * 1.8} C${x + r * 0.4} ${y - r * 0.9} ${x + r} ${y - r * 0.4} ${x + r} ${y + r * 0.2} A${r} ${r} 0 0 1 ${x - r} ${y + r * 0.2} C${x - r} ${y - r * 0.4} ${x - r * 0.4} ${y - r * 0.9} ${x} ${y - r * 1.8} Z" fill="${VENOM}" stroke-width="2"/>`;
  return {
    // Viper: the snake turned yellow-olive, a dark adder zigzag down its back, the neck drawn back in an S to strike.
    // The head is a wide arrowhead with a brow ridge, the jaw hangs open on two long fangs, and one drips venom.
    snake_viper: {
      body: K.svg(`
        <path d="M8 78 C8 66 92 66 92 78 C92 92 8 92 8 78 Z" fill="${VIP2}"/>
        <path d="M18 80 L26 74 L34 81 L42 74 L50 81 L58 74 L66 81 L74 74 L82 80" fill="none" stroke="${ZIG}" stroke-width="3"/>
        <path d="M16 66 C16 56 72 56 72 66 C72 76 16 76 16 66 Z" fill="${VIP}"/>
        <path d="M24 66 L31 61 L38 67 L45 61 L52 67 L59 61 L66 66" fill="none" stroke="${ZIG}" stroke-width="3"/>
        ${K.line('M44 64 C24 58 20 42 32 36 C42 31 50 38 58 32', VIP, 13)}
        <path d="M54 36 L76 44 L92 42 C94 46 90 50 84 50 L66 50 C58 48 54 42 54 36 Z" fill="${VIP2}" stroke-width="3"/>
        <path d="M60 41 L84 45" fill="none" stroke="#7a2a2a" stroke-width="2.5"/>
        <path d="M50 26 C52 14 64 10 74 15 L92 26 C96 29 95 35 90 36 L64 40 C54 40 48 34 50 26 Z" fill="${VIP}"/>
        <path d="M80 34.5 L82 46 L85 34 Z M88 33.5 L89.5 41 L91.5 33 Z" fill="#ffffff" stroke-width="1.8"/>
        ${drop(82, 54, 2.6)}
        <path d="M58 16 L66 20 L74 18" fill="none" stroke="${ZIG}" stroke-width="3"/>
        ${slit(70, 25, 4.6, 5, VIP)}
        <path d="M63 18.5 L77 21" fill="none" stroke-width="3.6"/>
        <circle cx="89" cy="28" r="1.3" fill="#1c1d22" stroke="none"/>
        ${K.gloss(60, 20, 5, 2.4)}`, { fit: 0.93 }),
    },
    // Cobra: the viper risen up tall. A great golden-olive hood spreads behind a slimmer head, banded down its cream
    // throat; the coil keeps the viper's zigzag. Mouth open, it spits a spray of venom forward at the far rank.
    snake_cobra: {
      body: K.svg(`
        <path d="M8 80 C8 68 92 68 92 80 C92 94 8 94 8 80 Z" fill="${COB2}"/>
        <path d="M18 82 L26 76 L34 83 L42 76 L50 83 L58 76 L66 83 L74 76 L82 82" fill="none" stroke="${ZIG}" stroke-width="3"/>
        ${K.line('M30 76 C34 68 44 66 48 58', COB, 13)}
        <path d="M46 8 C66 6 80 20 80 38 C80 54 66 62 58 74 L42 74 C34 62 18 54 18 38 C18 20 28 8 46 8 Z" fill="${COB}"/>
        <path d="M24 36 C24 26 30 18 38 16 M74 36 C74 26 70 20 64 16" fill="none" stroke="${COB2}" stroke-width="3"/>
        <path d="M38 28 C44 25 54 25 60 28 C60 46 56 60 54 72 L46 72 C44 60 38 46 38 28 Z" fill="${HOODIN}" stroke-width="3"/>
        <path d="M39 40 C45 43 53 43 59 40 M41 52 C46 55 52 55 57 52 M43.5 63 C47 65 53 65 55.5 63" fill="none" stroke="${ZIG}" stroke-width="3.2"/>
        <path d="M60 22 L74 28 L86 27 C88 30 85 33 80 33 L68 33 C62 32 60 27 60 22 Z" fill="${COB2}" stroke-width="3"/>
        <path d="M44 16 C46 6 58 2 68 6 L84 13 C90 16 90 23 84 24 L62 26 C50 26 42 24 44 16 Z" fill="${COB}"/>
        <path d="M80 23 L81.5 30 L84 23 Z" fill="#ffffff" stroke-width="1.6"/>
        ${K.line('M86 21 C90 14 95 12 98 16', VENOM, 4)}
        ${drop(96, 26, 2.6)}${drop(91, 33, 2.2)}${drop(97, 38, 2)}
        ${slit(64, 13, 4.2, 4.6, COB)}
        <path d="M57 7.5 L70 9" fill="none" stroke-width="3.4"/>
        <circle cx="83" cy="16" r="1.2" fill="#1c1d22" stroke="none"/>
        ${K.gloss(32, 22, 6, 3)}`, { fit: 0.93 }),
    },

    // Python: the snake grown thick and deep emerald with cream saddles, piled in three heavy rings. Its tail end
    // curls forward into an empty loop, ready to wrap round whoever it bites; a blunt head and a smug half-lidded eye.
    snake_python: {
      body: K.svg(`
        <path d="M4 80 C4 68 96 68 96 80 C96 94 4 94 4 80 Z" fill="${PY2}"/>
        ${K.line('M72 86 C86 88 93.5 80 93.5 64 L93.5 58 A10.5 10.5 0 1 0 83 68.5', PY, 6)}
        <path d="M10 67 C10 56 70 56 70 67 C70 78 10 78 10 67 Z" fill="${PY}"/>
        <path d="M22 54 C22 44 66 44 66 54 C66 63 22 63 22 54 Z" fill="${PY}"/>
        <g fill="${SADDLE}" stroke-width="2.2">
          <path d="M14 76 C18 72 24 73 26 77 C22 80 16 80 14 76 Z"/><path d="M40 78 C44 74 52 74 54 78 C50 81 43 81 40 78 Z"/>
          <path d="M22 62 C26 58 32 58 34 62 C30 65 25 65 22 62 Z"/><path d="M50 62 C54 58 60 59 62 63 C58 66 53 66 50 62 Z"/>
          <path d="M28 50 C32 46 38 47 39 51 C35 53 30 53 28 50 Z"/>
        </g>
        ${K.line('M50 50 C46 40 50 32 60 30', PY, 15)}
        <path d="M50 30 C50 20 60 16 72 17 L84 19 C93 21 95 31 92 36 C90 40 84 41 78 41 L60 42 C52 42 50 36 50 30 Z" fill="${PY}"/>
        <path d="M55 37 C58 32 62 30 66 31" fill="none" stroke="${SADDLE}" stroke-width="3"/>
        <path d="M62 36 C70 38 80 38 90 35" fill="none" stroke-width="2.6"/>
        <g fill="#1c1d22" stroke="none"><circle cx="76" cy="40" r="0.9"/><circle cx="81" cy="40" r="0.9"/><circle cx="86" cy="39" r="0.9"/></g>
        ${slit(71, 26, 4.6, 4.8, PY)}
        <path d="M66 23.5 C69 21 74 21 76 23.5 L76 24.5 L66 24.5 Z" fill="${PY}" stroke="none"/>
        <path d="M65.5 24 L76.5 24" fill="none" stroke-width="2.6"/>
        <circle cx="90" cy="25" r="1.3" fill="#1c1d22" stroke="none"/>
        ${fork(94, 33, 0.7)}
        ${K.gloss(60, 22, 5, 2.4)}`, { fit: 0.93 }),
    },

    // Anaconda: the python grown huge, green with the python's cream saddles now ringed thick in black, and a
    // yellow belly. Two heavy coils, and a neck that arches up with a fresh lump in it: a swallowed soldier, helmet
    // dome and sword tip stretching the skin. A big blunt head rests on top, eye half shut, smiling, with a burp.
    snake_anaconda: {
      body: K.svg(`
        <path d="M2 80 C2 67 98 67 98 80 C98 94 2 94 2 80 Z" fill="${ANA2}"/>
        <path d="M14 88 C30 92 70 92 86 88" fill="none" stroke="${BELLY}" stroke-width="3"/>
        <path d="M6 66 C6 54 80 54 80 66 C80 79 6 79 6 66 Z" fill="${ANA}"/>
        <path d="M14 75 C28 79 58 79 72 75" fill="none" stroke="${BELLY}" stroke-width="2.6"/>
        ${K.line(NECK, ANA, 11)}
        <path d="M17 36 C16 27 23 22 31 22 C39 22 45 28 44 35 C47 39 49 44 50 49 C45 47 40 46 33 46 C24 46 18 43 17 36 Z" fill="${ANA}" no-shade="1"/>
        <path d="${NECK}" fill="none" stroke="${ANA}" stroke-width="11"/>
        <path d="M21 42 C26 45 33 45.5 40 44.5" fill="none" stroke="${ANA2}" stroke-width="3" stroke-linecap="round"/>
        <g fill="none" stroke="${GUT}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 38 C20 31 24 27 28.5 27 C33 27 37 31 37 38 M18.5 38 L39 38 M28.5 27 L28.5 24"/>
          <path d="M35 39 L48 47.5 M40 37 L36.5 42.5"/>
        </g>
        <g fill="${SADDLE}" stroke-width="3">
          <path d="M8 80 C12 75 19 76 20 80 C16 84 10 84 8 80 Z"/><path d="M36 84 C40 80 48 80 50 84 C46 88 39 88 36 84 Z"/>
          <path d="M66 84 C70 80 77 80 79 84 C75 88 68 88 66 84 Z"/><path d="M88 75 C91 72 95 73 95 76 C92 79 89 79 88 75 Z"/>
          <path d="M10 65 C14 60 20 61 21 65 C17 69 12 69 10 65 Z"/><path d="M44 68 C48 63 55 64 56 68 C52 72 46 72 44 68 Z"/>
          <path d="M64 61 C67 58 72 58 73 61 C70 64 66 64 64 61 Z"/>
          <path d="M14 55 C15 51 19 50 21 52 C21 56 17 58 14 55 Z"/><path d="M48 28 C50 25 55 25 56 28 C54 31 50 31 48 28 Z"/>
        </g>
        <path d="M58 28 C58 18 68 13 79 14 L89 16 C98 18 100 28 98 34 C96 40 89 42 81 42 L68 42 C61 42 58 36 58 28 Z" fill="${ANA}"/>
        <path d="M65 40 C74 46 88 45 96 38 C95 43 89 46 81 46 C73 46 68 44 65 40 Z" fill="${BELLY}" stroke-width="2.4"/>
        <path d="M64 33 C66 37 70 38 74 38 C82 38 90 37 97 32" fill="none" stroke-width="3"/>
        <path d="M66 18 C70 15 75 14 80 15" fill="none" stroke="${SADDLE}" stroke-width="3"/>
        ${slit(74, 25, 5, 5.2, ANA)}
        <path d="M68.5 22 C71 19.3 77 19.3 79.5 22 L79.5 23.4 L68.5 23.4 Z" fill="${ANA}" stroke="none"/>
        <path d="M68 23 L80 23" fill="none" stroke-width="2.8"/>
        <circle cx="92" cy="23" r="1.4" fill="#1c1d22" stroke="none"/>
        <g fill="#eef3e0" stroke-width="2"><circle cx="93" cy="50" r="3"/><circle cx="98" cy="45.5" r="2"/></g>
        ${K.gloss(28, 27, 4, 2, -30, 0.5)}${K.gloss(70, 18, 5, 2.4)}`, { fit: 0.93 }),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Basilisk: the cobra crowned. The same reared hood, gone the grey-green of old stone, a gold crest on its
    // head, an eye that shines, and beside it the last thing that looked at it.
    snake_basilisk: {
      body: K.svg(`
        <ellipse cx="44" cy="87" rx="40" ry="8" fill="#6d8a6a"/>
        <path d="M14 86 L22 82 L30 88 L38 82 L46 88 L54 82 L62 88 L70 83" fill="none" stroke="#4a6248" stroke-width="2.6"/>
        <path d="M24 80 C8 62 10 30 32 18 C48 9 66 15 70 30 C72 38 68 44 62 47 C60 60 56 72 50 82 Z" fill="#7fa37a"/>
        <path d="M22 60 C20 44 26 30 36 24" fill="none" stroke="#5f8260" stroke-width="2.6"/>
        <path d="M40 47 C40 60 42 72 46 82 L53 82 C50 70 50 58 53 47 Z" fill="#dfe8c8" stroke-width="2.6"/>
        <path d="M41 56 H52 M42 64 H51 M44 72 H51" fill="none" stroke="#9fb58a" stroke-width="2.2"/>
        <path d="M40 25 C40 15 50 10 62 12 C76 14 90 22 92 30 C92 36 84 41 72 41 C56 41 40 37 40 25 Z" fill="#7fa37a"/>
        <path d="M44 15 L42 2 L50 10 L54 -2 L59 10 L66 2 L66 14 Z" fill="#f2c14e" stroke-width="2.8"/>
        ${K.line('M68 24 L99 18 M68 26 L99 28', '#bff4ff', 1.8)}
        ${slit(62, 25, 5.6, 5, '#7fa37a', '#bff4ff')}
        <path d="M52 17 L68 20" fill="none" stroke-width="3.2"/>
        <path d="M58 35 C68 37 80 36 90 32" fill="none" stroke-width="2.8"/>
        ${fork(91, 32, 0.9)}
        <path d="M76 94 V76 C76 64 94 64 94 76 V94 Z" fill="#9aa0ab"/>
        <path d="M80 74 l3 3 m0 -3 l-3 3 M87 74 l3 3 m0 -3 l-3 3" fill="none" stroke-width="1.8"/>
        <path d="M82 82 H88 M78 86 L83 90 L80 94" fill="none" stroke="#6f7480" stroke-width="2"/>
        ${K.gloss(30, 34, 4, 9, 20, 0.4)}`, { fit: 0.93 }),
    },
    // Titanoboa: the anaconda's ancestor, and you can see what it ate. Coils that fill the frame, a lump the
    // shape of a helmet halfway down, a heavy-browed head and a bone still in the corner of its mouth.
    snake_titan: {
      body: K.svg(`
        <path d="M8 84 C22 97 78 97 92 84" fill="none" stroke="#1c1d22" stroke-width="25"/>
        <path d="M8 84 C22 97 78 97 92 84" fill="none" stroke="${ANA}" stroke-width="19"/>
        <path d="M14 90 C30 97 70 97 86 90" fill="none" stroke="${BELLY}" stroke-width="3"/>
        <g fill="${SADDLE}" stroke-width="2.2"><ellipse cx="26" cy="86" rx="5" ry="3"/><ellipse cx="50" cy="90" rx="5" ry="3"/><ellipse cx="74" cy="86" rx="5" ry="3"/></g>
        <path d="M12 64 C30 77 70 77 90 62" fill="none" stroke="#1c1d22" stroke-width="24"/>
        <path d="M12 64 C30 77 70 77 90 62" fill="none" stroke="${ANA}" stroke-width="18"/>
        <ellipse cx="36" cy="68" rx="15" ry="13" fill="${ANA}"/>
        <path d="M28 72 C28 62 44 62 44 72 M26 72 H46" fill="none" stroke="${ANA2}" stroke-width="2.6"/>
        <g fill="${SADDLE}" stroke-width="2.2"><ellipse cx="60" cy="72" rx="5" ry="3"/><ellipse cx="78" cy="66" rx="4.5" ry="3"/><ellipse cx="14" cy="64" rx="4" ry="3"/></g>
        <path d="M82 60 C90 50 86 38 74 34" fill="none" stroke="#1c1d22" stroke-width="22"/>
        <path d="M82 60 C90 50 86 38 74 34" fill="none" stroke="${ANA}" stroke-width="16"/>
        <path d="M36 24 C36 11 52 6 68 8 C84 10 96 18 96 28 C96 37 84 43 70 43 C52 43 36 37 36 24 Z" fill="${ANA}"/>
        <path d="M48 12 C54 9 62 9 68 11" fill="none" stroke="${SADDLE}" stroke-width="2.6"/>
        ${slit(62, 23, 5.4, 4.6, ANA)}
        <path d="M50 15 L70 19" fill="none" stroke-width="4"/>
        <path d="M52 36 C64 38 80 37 94 31" fill="none" stroke-width="3"/>
        ${K.line('M56 38 L46 46', '#f4f1e6', 3)}
        <g fill="#f4f1e6" stroke-width="2"><circle cx="45" cy="45" r="2.6"/><circle cx="43" cy="49" r="2.6"/></g>
        ${fork(95, 30, 0.8)}
        ${K.gloss(50, 12, 5, 2.4, -20, 0.4)}`, { fit: 0.93 }),
    },
    // ---- /third steps ----
  };
});
})();
