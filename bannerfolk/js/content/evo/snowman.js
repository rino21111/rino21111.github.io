/* Bannerfolk · evolution drawings: the Snowman tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // the snowman's lineage: round snow body, coal eyes and coal grin, a carrot nose, a red scarf, twig arms
  const SNOW = '#ffffff', RED = '#e2574c', CARROT = '#f08a3c', TWIG = '#7a5236', COAL = '#1c1d22';
  const STORM = '#76839e', STORM_DK = '#5a6680', ROCK = '#8794a8', FROST = '#bfe9ff';
  const SLUSH = '#d3e0e8', SLUSH_DK = '#a9bccb', MUD = '#8c6b4a', WATER = '#5aa9d6', SOGGY = '#b8473f', TIN = '#a3adb9';
  const ICE = '#c9f0ff', ICE_MID = '#8fd6f2', ICE_DK = '#5fb6dc';
  const coal = pts => `<g stroke="none" fill="${COAL}">${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2] || 1.6}"/>`).join('')}</g>`;
  const flake = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -6 V6 M-5.2 -3 L5.2 3 M-5.2 3 L5.2 -3" fill="none" stroke-width="4.5"/><path d="M0 -6 V6 M-5.2 -3 L5.2 3 M-5.2 3 L5.2 -3" fill="none" stroke="#ffffff" stroke-width="2"/></g>`;
  const drop = (x, y, s, c) => `<path d="M${x} ${y - 6 * s} C${x + 4 * s} ${y - 1 * s} ${x + 4 * s} ${y + 4 * s} ${x} ${y + 4 * s} C${x - 4 * s} ${y + 4 * s} ${x - 4 * s} ${y - 1 * s} ${x} ${y - 6 * s} Z" fill="${c || WATER}" stroke-width="2.5"/>`;
  return {
    // Blizzard: the bottom ball has become a whirlwind of snow that tapers to a twisting tip and trails wind-torn
    // streaks behind him. His hat is gone; a storm cloud hovers back over his head and drops snow past him, and he
    // stands in a drift of his own snow. Frost-blue, squinting into the wind, scarf streaming.
    snow_blizzard: {
      body: K.svg(`
      <path d="M2 90 C6 84 14 82 22 85 C30 80 40 82 46 85 C54 80 64 81 70 85 C78 81 90 82 98 88 C98 93 80 94 50 94 C20 94 2 93 2 90 Z" fill="${SNOW}"/>
      <path d="M76 58 L94 46 M88 50 L96 52 M88 50 L90 42" fill="none" stroke="${TWIG}" stroke-width="3.5"/>
      <path d="M20 52 C30 44 70 42 84 50 C86 58 78 66 70 72 C64 78 60 84 55 91 C52 86 48 82 42 79 L26 80 L36 74 L14 70 L30 65 L6 60 L24 57 Z" fill="#eaf3ff"/>
      <path d="M26 58 C40 63 62 61 80 54 M34 68 C46 71 58 69 70 64 M44 78 C50 79 56 77 62 74" fill="none" stroke="#9fbde0" stroke-width="3"/>
      <path d="M2 64 H12 M4 74 H16 M14 82 H24" fill="none" stroke="#9fbde0" stroke-width="2.5"/>
      <path d="M33 48 C24 44 14 50 2 44 L6 52 L2 58 C14 62 26 56 36 56 Z" fill="${RED}"/>
      <circle cx="54" cy="36" r="17" fill="#e8f4ff"/>
      <path d="M34 46 C44 54 64 54 73 46 L73 53 C64 61 44 61 34 53 Z" fill="${RED}"/>
      <ellipse cx="34" cy="12" rx="26" ry="5.5" fill="${STORM_DK}"/>
      <path d="${K.fluff(34, 8, 27, 5, 11)}" fill="${STORM}"/>
      <path d="M13 13 C24 16 44 16 56 13" fill="none" stroke="${STORM_DK}" stroke-width="3"/>
      <g fill="none" stroke-width="5.5"><path d="M14 21 L8 33 M24 21 L16 39 M34 21 L29 31 M12 44 L7 53 M90 56 L86 64 M88 16 L84 23"/></g>
      <g fill="none" stroke="#ffffff" stroke-width="2.4"><path d="M14 21 L8 33 M24 21 L16 39 M34 21 L29 31 M12 44 L7 53 M90 56 L86 64 M88 16 L84 23"/></g>
      ${K.eyes(49, 33, 12, 3.2)}
      <path d="M44 28.5 L54 31 L54 28 Z M56 27.5 L66 30.5 L66 27 Z" fill="#e8f4ff" stroke="none" no-shade="1"/>
      <path d="M44 29 L54 31.5 M56 28 L66 31" fill="none" stroke-width="2.8"/>
      <path d="M64 36 L88 41 L64 45 Z" fill="${CARROT}" stroke-width="2.5"/>
      ${coal([[47, 43.5, 1.5], [52, 45, 1.5], [57, 44.5, 1.5], [54, 62, 2.6], [56, 72, 2.4]])}`, { fit: 0.93 }),
    },

    // Avalanche: the whirlwind has packed itself into one huge rolling snowball, still striped with Blizzard's
    // frost-blue swirls, spraying snow and shedding clumps behind as it rumbles forward. Blizzard's frost-blue head
    // and squint ride on top under a rocky snow-capped peak; a frosted twig arm hefts a boulder of a snowball.
    snow_avalanche: {
      body: K.svg(`
      <path d="${K.fluff(13, 74, 11, 9, 6)}" fill="${SNOW}"/>
      <path d="M2 63 H18 M4 84 H16 M6 42 H18" fill="none" stroke="#9fbde0" stroke-width="3"/>
      <path d="M33 47 C24 42 14 50 2 44 L6 52 L2 58 C12 62 22 56 32 57 Z" fill="${RED}"/>
      <circle cx="50" cy="62" r="29" fill="#e8f4ff"/>
      <path d="M30 46 C42 38 62 40 68 54 C72 66 62 76 50 74 C40 72 38 62 46 58 C52 56 56 60 54 64" fill="none" stroke="#9fbde0" stroke-width="3.5"/>
      <path d="M24 72 C30 86 50 92 66 84 M74 50 C78 56 79 64 77 70" fill="none" stroke="#9fbde0" stroke-width="3"/>
      <circle cx="22" cy="88" r="6" fill="#e8f4ff" stroke-width="3"/>
      <circle cx="19" cy="38" r="5" fill="#e8f4ff" stroke-width="3"/>
      <circle cx="9" cy="30" r="3.5" fill="#e8f4ff" stroke-width="2.5"/>
      <circle cx="56" cy="30" r="17" fill="#e8f4ff"/>
      <path d="M36 40 C46 48 66 48 75 40 L75 47 C66 55 46 55 36 47 Z" fill="${RED}"/>
      <path d="M34 22 L46 6 L52 11 L62 -2 L84 22 C68 17 50 17 34 22 Z" fill="${ROCK}"/>
      <path d="M62 -2 L84 22 C76 20 70 19 64 19 L66 10 Z" fill="${STORM}" stroke="none" no-shade="1"/>
      <path d="M34 22 L46 6 L52 11 L62 -2 L84 22 C68 17 50 17 34 22 Z" fill="none"/>
      <path d="M40 14 L46 6 L52 11 L62 -2 L72 11 L67 10 L64 15 L58 10 L53 16 L48 12 L44 16 Z" fill="${SNOW}" stroke-width="2.5"/>
      ${K.eyes(52, 29, 12, 3.2)}
      <path d="M46 22 L58 26 L58 29.2 L47 28.2 Z M58 26 L71 21 L70 28.2 L58 29.2 Z" fill="#e8f4ff" stroke="none" no-shade="1"/>
      <path d="M48 28.3 L57 29.2 M59 29.2 L68.5 28.3" fill="none" stroke-width="2.4"/>
      <path d="M46 22.5 L57.5 26.5 M70.5 21.5 L59 25.5" fill="none" stroke-width="3.4"/>
      <path d="M67 31 L92 36 L67 40 Z" fill="${CARROT}" stroke-width="2.5"/>
      ${coal([[50, 38.5, 1.5], [55, 40, 1.6], [60, 40, 1.6], [65, 38.5, 1.5]])}
      <path d="M72 62 L94 48 M86 53 L92 58" fill="none" stroke="${TWIG}" stroke-width="4"/>
      <path d="M90 50.5 L94 48 M89.5 56 L92 58" fill="none" stroke="#ffffff" stroke-width="2.4"/>
      ${coal([[50, 62, 2.8], [52, 74, 2.6]])}`, { fit: 0.93 }),
      weapon: K.svg(`
      <circle cx="50" cy="60" r="15.5" fill="#e8f4ff"/>
      <path d="M40 54 C46 48 58 50 60 58 C62 66 52 70 47 65 C44 62 48 58 51 60" fill="none" stroke="#9fbde0" stroke-width="2.8"/>
      <path d="M54 70 L57 68 L60 70 L57 72 Z" fill="${ROCK}" stroke-width="2"/>
      ${K.gloss(44, 53, 4, 2.5, -35, 0.6)}`),
    },

    // Slush-man: thawing. He slumps into a muddy puddle, the scarf hangs soggy, the carrot droops, and his hat is now
    // a leaky tin bucket sloshing water down his face.
    snow_slush: {
      body: K.svg(`
      <path d="M26 61 L8 67 M13 65 L6 73 M76 59 L94 65 M89 63 L95 71" fill="none" stroke="${TWIG}" stroke-width="3.5"/>
      <path d="M4 88 C4 80 18 78 30 80 C42 76 62 76 74 80 C86 78 97 80 96 88 C96 92 84 93 50 93 C16 93 4 92 4 88 Z" fill="${MUD}"/>
      <path d="M16 86 C24 84 32 84 38 86 M62 85 C70 83 78 84 84 86" fill="none" stroke="#b39070" stroke-width="2.5"/>
      <path d="M16 86 C12 66 26 48 50 48 C74 48 88 66 84 86 C78 90 64 88 58 90 C50 86 40 90 32 87 C26 89 20 89 16 86 Z" fill="${SLUSH}"/>
      <path d="M26 64 C24 70 26 76 28 76 C30 76 31 70 30 64 M72 62 C72 68 73 72 75 72 C77 72 77 68 76 62" fill="none" stroke="${SLUSH_DK}" stroke-width="2.5"/>
      <path d="M33 38 C33 26 42 20 52 20 C64 20 72 28 72 40 C72 50 66 54 52 54 C40 54 33 50 33 38 Z" fill="${SLUSH}"/>
      <path d="M34 48 C44 54 62 55 72 48 L72 55 C62 61 44 61 34 55 Z" fill="${SOGGY}"/>
      <path d="M40 55 L38 76 C38 80 46 80 46 76 L46 57 Z" fill="${SOGGY}"/>
      ${drop(42, 85, 0.6)}
      <path d="M36 8 L68 4 L66 24 L40 26 Z" fill="${TIN}"/>
      <path d="M38 14 L67 11" fill="none" stroke="#7e8996" stroke-width="2.5"/>
      <path d="M36 8 C44 4 58 2 68 4 C70 8 72 12 72 18 C72 22 69 22 69 18 L68 10 C60 9 46 10 37 11 Z" fill="${WATER}" stroke-width="2.5"/>
      ${drop(72, 29, 0.5)}${drop(74, 37, 0.42)}
      <path d="M42 30 C45 32 48 32 50 31" fill="none" stroke-width="2.4"/>
      ${K.eye(47, 37, 3)}${K.eye(59, 35, 3)}
      <path d="M63 40 L80 54 L61 46 Z" fill="${CARROT}" stroke-width="2.5"/>
      <path d="M45 49 C49 47 53 50 57 47" fill="none" stroke-width="2.6"/>
      ${coal([[52, 66, 2.8], [50, 77, 2.8]])}
      ${drop(84, 46, 0.8)}${drop(18, 52, 0.7)}${drop(90, 62, 0.55)}`, { fit: 0.93 }),
    },

    // Icebound: the slush has frozen hard. A faceted ice giant on a spiked frozen puddle, a crown of ice shards where
    // the bucket was, icicles dripping from chin and scarf, crystal arms. Coal eyes and carrot still show through.
    snow_icebound: {
      body: K.svg(`
      <path d="M26 62 L4 50 L10 64 Z" fill="${ICE_MID}" stroke-width="3"/>
      <path d="M76 60 L98 46 L92 64 Z" fill="${ICE_MID}" stroke-width="3"/>
      <path d="M2 92 L4 82 L9 86 L13 76 L18 84 C30 82 70 82 82 84 L87 76 L91 86 L96 82 L98 92 Z" fill="${ICE_MID}"/>
      <path d="M2 90 C2 86 20 84 50 84 C80 84 98 86 98 90 C98 93 80 94 50 94 C20 94 2 93 2 90 Z" fill="#e4f8ff" no-shade="1"/>
      <path d="M24 89 L17 70 L30 52 L70 50 L85 68 L77 89 Z" fill="${ICE}"/>
      <path d="M40 70 L38 89 M58 68 L62 89 M17 70 L40 70 L58 68 L85 68" fill="none" stroke="${ICE_MID}" stroke-width="2.5"/>
      <path d="M6 90 L18 87.5 M84 87.5 L94 89.5" fill="none" stroke="#ffffff" stroke-width="2.5"/>
      <path d="M80 92 C84 90 88 91 92 89 M10 93 C14 91 18 92 22 90" fill="none" stroke="${ICE_DK}" stroke-width="2"/>
      <path d="M34 52 L30 32 L42 17 L64 16 L75 30 L72 52 Z" fill="#dcf6ff"/>
      <path d="M36 21 L37 3 L45 15 L52 0 L58 15 L67 4 L68 21 C58 18 46 18 36 21 Z" fill="${ICE_MID}"/>
      <path d="M41 12 L45 15 M52 6 V13 M64 10 L60 15" fill="none" stroke="#ffffff" stroke-width="2"/>
      <path d="M34 58 L20 72 L23 76 L26 72 L28 79 L32 72 L36 76 L42 60 Z" fill="${SOGGY}" stroke-width="3"/>
      <path d="M22 74 L22 80 L24 76 M30 74 L30 82 L32 76" fill="${ICE_MID}" stroke-width="2"/>
      <path d="M30 50 C44 54 60 53 74 47 L76 56 C62 62 44 63 30 59 Z" fill="${SOGGY}"/>
      <path d="M31 51 C44 55 60 54 73 48" fill="none" stroke="${FROST}" stroke-width="2.5"/>
      <path d="M58 59 L66 57.5 L64 68 L61 63 Z" fill="${ICE_MID}" stroke-width="2.5"/>
      <path d="M42 27 L51 30 M71 26 L62 29" fill="none" stroke-width="3"/>
      ${K.eyes(48, 34, 13, 3.4)}
      <path d="M64 37 L89 41 L64 45 Z" fill="${CARROT}" stroke-width="2.5"/>
      <path d="M78 39.5 L89 41 L78 42.5" fill="${FROST}" stroke="none"/>
      ${coal([[46, 44.5], [52, 45.5, 1.8], [58, 44.5]])}
      <g stroke="none" fill="${ICE_DK}"><path d="M50 74 L54 78 L50 82 L46 78 Z"/></g>
      ${K.gloss(26, 66, 5, 2.5, -50, 0.7)}${K.gloss(39, 26, 4, 2, -40, 0.7)}`, { fit: 0.93 }),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Snow-roller: the avalanche has made one snowball and kept it. The snowman is behind it now, just his head,
    // peaked hat and stick arms showing over a ball twice his size with a boot and a helmet already rolled into it.
    snow_roller: {
      body: K.svg(`
      <path d="M2 58 H12 M0 70 H10 M3 82 H12" fill="none" stroke="#9fbde0" stroke-width="3"/>
      <path d="M36 30 C26 25 14 32 3 27 L8 35 L3 41 C14 46 26 40 38 38 Z" fill="${RED}"/>
      <circle cx="50" cy="21" r="16" fill="${SNOW}"/>
      <path d="M35 13 L44 -2 L50 5 L56 -3 L65 13 C56 9 44 9 35 13 Z" fill="${ROCK}"/>
      <path d="M41 3 L44 -2 L47 2 L45 5 Z M54 1 L56 -3 L59 2 L56 4 Z" fill="${SNOW}" stroke-width="2"/>
      <path d="M40 15 L48 18 M60 15 L52 18" fill="none" stroke-width="3"/>
      ${K.eyes(44, 20, 12, 2.6)}
      <path d="M50 23 L67 27 L50 29 Z" fill="${CARROT}" stroke-width="2.6"/>
      ${coal([[42, 31], [46, 33], [50, 34]])}
      ${K.line('M36 34 L22 44', TWIG, 3)}${K.line('M64 34 L78 44', TWIG, 3)}
      <circle cx="50" cy="64" r="33" fill="#e8f4ff"/>
      <path d="M26 46 C40 36 64 38 72 54 C78 68 66 82 50 80 C38 78 34 64 44 58 C52 54 58 60 56 66" fill="none" stroke="#9fbde0" stroke-width="3.5"/>
      <path d="M22 76 C30 92 54 98 72 88" fill="none" stroke="#9fbde0" stroke-width="3"/>
      <path d="M70 82 L80 80 L84 86 L72 90 Z" fill="#7a5236" stroke-width="2.6"/>
      <path d="M18 70 C18 62 30 62 30 70 Z" fill="#9aa3ad" stroke-width="2.6"/>
      ${K.line('M64 44 L74 36 M70 39 L76 42', TWIG, 2.4)}
      <path d="${K.fluff(88, 90, 9, 6, 6)}" fill="${SNOW}" stroke-width="2.6"/>
      ${K.gloss(32, 50, 5, 10, -35, 0.6)}`, { fit: 0.93 }),
      weapon: null,
    },
    // Permafrost: the icebound snowman, a few thousand years on. The ice has gone deep blue and hard, rimed white
    // at the shoulders, with something old frozen inside it, a taller crown and icicles off everything.
    snow_permafrost: {
      body: K.svg(`
      <path d="M4 93 L18 85 H82 L96 93 Z" fill="${ICE}" stroke-width="3" no-shade="1"/>
      <path d="M18 66 L1 56 L15 76 Z M82 66 L99 56 L85 76 Z" fill="${ICE}"/>
      <path d="M22 86 L17 58 L30 46 H70 L83 58 L78 86 Z" fill="#4f9fd0"/>
      <path d="M30 46 L40 62 L32 86 M70 46 L60 62 L68 86 M40 62 H60" fill="none" stroke="#2f6f9a" stroke-width="2.4"/>
      <path d="M43 74 H57 M57 74 L62 70 M57 74 L62 78 M47 71 V77 M51 71 V77" fill="none" stroke="#dff3ff" stroke-width="1.8" opacity=".8"/>
      <path d="M30 48 L27 24 L40 14 H60 L73 24 L70 48 Z" fill="${ICE_MID}"/>
      <path d="M29 22 L25 3 L38 15 L42 -2 L50 13 L58 -2 L62 15 L75 3 L71 22 Z" fill="${ICE}"/>
      <path d="M42 -2 L43 12 M58 -2 L57 12" fill="none" stroke="${ICE_DK}" stroke-width="2"/>
      <path d="M36 25 L46 28 M64 25 L54 28" fill="none" stroke-width="3"/>
      ${K.eyes(42, 31, 16, 3)}
      <path d="M50 34 L71 38 L50 41 Z" fill="${CARROT}" stroke-width="2.6"/>
      <path d="M62 39 L64 46 L66 39.5 Z" fill="${ICE}" stroke-width="1.8"/>
      ${coal([[41, 43], [46, 45], [51, 45.5], [56, 45]])}
      <path d="M25 47 C40 53 60 53 75 47 L75 55 C60 61 40 61 25 55 Z" fill="${RED}"/>
      <path d="M30 58 L32 70 L36 59 Z M64 59 L67 69 L70 58 Z" fill="${ICE}" stroke-width="2.2"/>
      <path d="${K.fluff(22, 58, 7, 4, 5)}" fill="${SNOW}" stroke-width="2.4"/><path d="${K.fluff(78, 58, 7, 4, 5)}" fill="${SNOW}" stroke-width="2.4"/>
      ${flake(9, 32, 0.8)}${flake(92, 36, 0.7)}
      ${K.gloss(26, 66, 3, 9, -15, 0.45)}${K.gloss(34, 26, 3, 6, -20, 0.5)}`, { fit: 0.93 }),
    },
    // ---- /third steps ----
  };
});
})();
