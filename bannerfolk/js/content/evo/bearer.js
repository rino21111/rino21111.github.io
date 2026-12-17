/* Bannerfolk · evolution drawings: the Standard Bearer tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const { svg, eyes, line, gloss } = K;
  const SKIN = K.SKIN, PURPLE = '#8a3ab0', GOLD = '#f2c14e', CREAM = '#f4f1e6', POLE = '#b9793d';
  const RED = '#c0392b', CRIMSON = '#8a1c1c', NIGHT = '#2a2c36', PLUM = '#4b2d5e', BONE = '#e8d6a0', IRON = '#5a5e6c';
  const cheeks = `<g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="64" rx="4.5" ry="2.8"/><ellipse cx="74" cy="63" rx="4" ry="2.8"/></g>`;
  // a cartoon skull, centred on (x, y), about 2s wide
  const skull = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s / 8})">
      <path d="M-8 1 C-9 -8 -5 -11 0 -11 C5 -11 9 -8 8 1 L5 3 V8 H-5 V3 Z" fill="${c || BONE}" stroke-width="${(24 / s).toFixed(1)}" no-shade="1"/>
      <g fill="#1c1d22" stroke="none"><ellipse cx="-3.4" cy="-2" rx="2.6" ry="2.9"/><ellipse cx="3.4" cy="-2" rx="2.6" ry="2.9"/><path d="M0 1.5 L-1.4 4 H1.4 Z"/></g>
      <path d="M-2.5 5 V8 M0 5 V8 M2.5 5 V8" fill="none" stroke-width="${(12 / s).toFixed(1)}"/></g>`;
  return {
    /* ---------------- A: War drum > Oathkeeper. The bearer becomes the band: the feathered hat grows into a tall
       drummer's shako with a white plume, a purple bandsman's jacket, a big red drum on the belly and sticks mid-beat.
       Then sworn: a gilt open helm under a sweeping purple crest, a gold breastplate and purple tabard with the
       flag's star, a gold-edged purple mantle; the banner becomes a hanging gonfalon. ---------------- */
    bearer_drummer: {
      body: svg(`
      <path d="${K.BODY}" fill="${SKIN}"/>
      <path d="M22 66 C36 72 66 72 80 66 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="${PURPLE}"/>
      <path d="M24 66 L44 76 M80 66 L60 76" fill="none" stroke="${GOLD}" stroke-width="3"/>
      <path d="M44 6 C34 -2 20 2 16 12 C24 10 30 14 34 20 C30 14 36 10 44 14 Z" fill="${CREAM}" stroke-width="3"/>
      <path d="M33 42 L35 13 C44 9 62 9 70 13 L73 42 Z" fill="${PURPLE}"/>
      <path d="M34 34 C46 36 62 36 73 34 L73.5 42 C62 44 46 44 33.5 42 Z" fill="${GOLD}" stroke-width="3"/>
      <path d="M35 16 C44 26 62 26 71 16" fill="none" stroke="${GOLD}" stroke-width="2.6"/>
      <path d="M58 41 C70 40 82 42 88 47 C78 49 66 48 56 45 Z" fill="${NIGHT}" stroke-width="3"/>
      ${cheeks}
      ${eyes(50, 55, 16)}
      <path d="M52 62 C53 72 66 72 68 62 Z" fill="#7a1f1f" stroke-width="2.6"/>
      <path d="M53 62.5 H67" fill="none" stroke="#ffffff" stroke-width="2.4"/>
      ${line('M40 73 L16 58', '#e0b080', 3)}<circle cx="15" cy="57" r="4" fill="${CREAM}" stroke-width="2.6"/>
      ${line('M64 73 L88 60', '#e0b080', 3)}<circle cx="89" cy="59" r="4" fill="${CREAM}" stroke-width="2.6"/>
      <path d="M28 77 V88 C38 95 66 95 76 88 V77 Z" fill="${RED}"/>
      <ellipse cx="52" cy="77" rx="24" ry="6" fill="${CREAM}"/>
      <path d="M28 81 L35 90 L42 82 L49 91 L56 82 L63 91 L70 82 L76 88" fill="none" stroke="${GOLD}" stroke-width="2.6"/>
      <path d="M28 88 C38 95 66 95 76 88" fill="none" stroke="${GOLD}" stroke-width="2.4"/>`, { fit: 0.93 }),
      // a long red streamer, rippling forward, with gold "charge" chevrons
      weapon: svg(`
      ${line('M50 98 V6', POLE, 4)}
      <path d="M52 8 C64 4 74 12 84 8 C90 6 94 8 97 10 L88 20 L97 30 C90 28 86 30 80 32 C70 36 62 30 52 34 Z" fill="${RED}"/>
      <path d="M58 14 L66 20 L58 27 M68 14 L76 20 L68 27" fill="none" stroke="${GOLD}" stroke-width="3.4"/>
      <circle cx="50" cy="5" r="5" fill="${GOLD}" stroke-width="3"/>`),
    },
    bearer_oath: {
      body: svg(`
      <path d="M14 58 C14 44 30 38 51 38 C72 38 88 44 88 58 L90 84 C90 91 74 94 51 94 C28 94 12 91 12 84 Z" fill="${PURPLE}"/>
      <path d="M14 58 C12 70 14 80 18 88 M88 58 C90 70 90 80 86 88" fill="none" stroke="${GOLD}" stroke-width="3"/>
      <path d="${K.BODY}" fill="${SKIN}"/>
      <path d="M22 67 C36 74 66 74 80 67 L80 80 C80 89 70 92 51 92 C32 92 22 89 22 80 Z" fill="${GOLD}"/>
      <path d="M38 71 C46 73 56 73 64 71 L64 92 C56 93 46 93 38 92 Z" fill="${PURPLE}" stroke-width="3"/>
      <path d="M51 74 L53.6 79.2 L59.3 80 L55.2 84 L56.2 89.6 L51 86.9 L45.8 89.6 L46.8 84 L42.7 80 L48.4 79.2 Z" fill="${GOLD}" stroke-width="2.2" no-shade="1"/>
      ${gloss(29, 75, 4, 2)}
      <path d="M34 68 L20 80" fill="none" stroke="${RED}" stroke-width="3"/>
      <path d="M8 79 V89 C12 93 26 93 30 89 V79 Z" fill="${RED}"/>
      <path d="M8 82 L12 88 L16 83 L20 89 L24 83 L28 88 L30 85" fill="none" stroke="${GOLD}" stroke-width="2"/>
      <ellipse cx="19" cy="79" rx="11" ry="4" fill="${CREAM}" stroke-width="3"/>
      <path d="M50 22 C40 14 40 2 48 -3 C50 4 58 6 59 14 C59 18 57 21 55 22 Z" fill="${CREAM}"/>
      <path d="M48 24 L49 18 H56 L57 24 Z" fill="${RED}" stroke-width="2.6"/>
      <path d="M22 62 C18 36 32 20 52 20 C70 20 82 32 81 46 L44 46 C38 48 33 54 32 62 Z" fill="${GOLD}"/>
      ${gloss(38, 30, 7, 3)}
      <path d="M57 21 V39" fill="none" stroke="#c9952a" stroke-width="2.6"/>
      <path d="M38 39 H81.5 L81.2 46.5 H44 C41 46.5 39 47.5 37 49 Z" fill="${RED}" stroke-width="3"/>
      <path d="M41 44 L45 40.5 L49 45 L53 40.5 L57 45 L61 40.5 L65 45 L69 40.5 L73 45 L77 40.5 L80.5 44" fill="none" stroke="${GOLD}" stroke-width="1.8"/>
      ${cheeks}
      <path d="M43 50 L55 51.5 M75 50 L63 51.5" fill="none" stroke-width="3"/>
      ${eyes(50, 57, 16)}
      <path d="M52 64 Q60 70 68 63" fill="none" stroke-width="3"/>`, { fit: 0.92 }),
      // a hanging gonfalon off a crossbar: purple, gold-edged, the flag's star grown big, three tails
      weapon: svg(`
      ${line('M50 98 V8', POLE, 4)}
      ${line('M50 12 H90', POLE, 3.6)}
      <path d="M54 14 H88 V48 L82 56 L76 48 L71 56 L66 48 L60 56 L54 48 Z" fill="${PURPLE}"/>
      <path d="M58 18 H84 V46" fill="none" stroke="${GOLD}" stroke-width="2.4"/>
      <path d="M71 22 L74.5 29 L82 30 L76.5 35 L78 42.5 L71 38.8 L64 42.5 L65.5 35 L60 30 L67.5 29 Z" fill="${GOLD}" stroke-width="2.6" no-shade="1"/>
      <path d="M50 -2 L55 6 L50 10 L45 6 Z" fill="${GOLD}" stroke-width="3"/>`),
    },

    /* ---------------- B: Black flag > Skull pike. The bearer turns raider: the purple hat goes black and three-cornered
       with a ragged crow feather, a plum coat with a torn hem, a blood-red scarf, scowl and toothy grin. Then a warlord:
       horned iron helm, iron breastplate with a skull buckle, a ragged crimson cloak and shoulder spikes. ------------ */
    bearer_black: {
      body: svg(`
      <path d="M26 64 C16 64 10 70 6 80 L13 78 L10 87 C20 82 26 76 32 70 Z" fill="${CRIMSON}" stroke-width="3"/>
      <path d="${K.BODY}" fill="${SKIN}"/>
      <path d="M22 66 C36 72 66 72 80 66 L80 82 L74 90 L67 85 L59 91 L51 85 L43 91 L35 85 L27 90 L22 82 Z" fill="${PLUM}"/>
      <path d="M43 71 L51 85 L59 71" fill="${CRIMSON}" stroke-width="3"/>
      <path d="M24 63 C36 70 66 70 80 63 L80 69 C66 76 36 76 22 69 Z" fill="${CRIMSON}" stroke-width="3"/>
      <path d="M32 26 C22 10 8 10 3 18 L10 19 L5 25 L13 24 L10 30 C18 26 24 28 30 32 Z" fill="#3a3a46" stroke-width="3"/>
      <path d="M30 42 C30 26 40 17 52 17 C64 17 72 26 72 40 Z" fill="#33303e"/>
      <path d="M8 34 C20 44 42 46 58 44 C74 42 86 36 95 28 C93 40 84 48 70 50 C52 52 30 50 18 46 C12 44 8 40 8 34 Z" fill="#33303e"/>
      <path d="M30 39 C42 42 60 42 72 38" fill="none" stroke="#d23a3a" stroke-width="6"/>
      ${skull(53, 28, 5.5)}
      <path d="M42 50 L55 53 M74 49 L62 53" fill="none" stroke-width="3.2"/>
      ${eyes(50, 57, 16)}
      <path d="M48 63 Q60 75 72 62 Z" fill="#ffffff" stroke-width="2.6"/>
      <path d="M54 64 V69 M60 64.5 V70.5 M66 64 V69" fill="none" stroke-width="1.8"/>`, { fit: 0.93 }),
      // a tattered black flag with a grinning skull, on a dark pole with an iron spike
      weapon: svg(`
      ${line('M50 98 V10', '#6b4423', 4)}
      <path d="M52 10 H94 L88 16 L95 22 L86 26 L93 33 L84 36 L90 42 H52 Z" fill="${NIGHT}"/>
      <circle cx="80" cy="18" r="1.6" fill="#e9e4d6" stroke="none"/>
      ${skull(69, 27, 9, CREAM)}
      <path d="M50 -2 L55 10 H45 Z" fill="#8d93a3" stroke-width="3"/>`),
    },
    bearer_skulls: {
      body: svg(`
      <path d="M28 62 C14 62 6 70 2 84 L10 81 L5 93 L16 87 L16 95 C24 86 30 76 36 68 Z" fill="${CRIMSON}" stroke-width="3"/>
      <path d="${K.BODY}" fill="${SKIN}"/>
      <path d="M20 66 C36 73 66 73 82 66 L82 86 L77 94 L70 88 L63 95 L56 88 L49 95 L42 88 L35 95 L28 88 L21 93 L20 86 Z" fill="${PLUM}"/>
      <path d="M25 70 C38 76 64 76 77 70 L77 82 C77 87 66 89 51 89 C36 89 25 87 25 82 Z" fill="#8d93a3"/>
      <ellipse cx="34" cy="76" rx="6" ry="2.4" transform="rotate(-20 34 76)" fill="#c9ced8" stroke="none"/>
      ${skull(51, 81, 6.5)}
      <path d="M22 63 C36 70 66 70 80 63 L80 70 C66 77 36 77 22 70 Z" fill="#d23a3a" stroke-width="3"/>
      <path d="M22 69 L12 56 L30 65 Z M80 69 L92 55 L74 65 Z" fill="#b8bdc8" stroke-width="3"/>
      <path d="M14 61 V70 M89 61 V70" fill="none" stroke-width="2"/>
      ${skull(14, 75, 5)}
      ${skull(89, 75, 5)}
      <path d="M30 26 C20 8 6 8 2 16 L9 17 L4 23 L12 22 L8 28 C16 24 22 26 28 30 Z" fill="#3a3a46" stroke-width="3"/>
      <path d="M32 30 C20 26 12 16 14 2 C19 13 27 18 37 21 Z" fill="${BONE}" stroke-width="3"/>
      <path d="M71 28 C83 24 92 14 90 1 C85 11 78 16 67 20 Z" fill="${BONE}" stroke-width="3"/>
      <path d="M30 42 C28 24 40 13 52 13 C66 13 75 23 73 40 Z" fill="#33303e"/>
      ${gloss(42, 22, 6, 2.6)}
      <path d="M30 37 C42 40 60 40 73 36" fill="none" stroke="#d23a3a" stroke-width="5"/>
      ${skull(54, 26, 5.5)}
      <path d="M5 28 C18 42 42 46 58 44 C74 42 86 34 97 22 L94 32 L98 35 C92 44 82 49 70 51 C52 53 30 51 18 47 L13 49 L13 44 C8 41 5 36 5 28 Z" fill="#33303e"/>
      <path d="M43 51 L56 55 M76 50 L63 55" fill="none" stroke-width="3.4"/>
      ${eyes(51, 59, 16)}
      <path d="M48 65 Q60 77 73 64 Z" fill="#ffffff" stroke-width="2.6"/>
      <path d="M52 65.5 L54 71 L56 66.5 M67 66 L69 71 L71 65" fill="none" stroke-width="1.8"/>`, { fit: 0.9 }),
      // a pike, not a flagpole: an iron spearhead, skulls stacked down the shaft, a ragged crimson banner hanging below
      weapon: svg(`
      ${line('M50 98 V12', '#4a2e18', 4)}
      <path d="M52 30 H92 L86 37 L93 43 L84 48 L90 55 L78 56 L72 60 L66 56 H52 Z" fill="${CRIMSON}"/>
      ${skull(50, 20, 8)}
      ${skull(50, 38, 8)}
      <path d="M50 -4 L57 10 L50 13 L43 10 Z" fill="#8d93a3" stroke-width="3"/>`),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Eagle: the oathkeeper has been given the legion's eagle. A gold helm with a red crest and a laurel on it, a red
    // cloak over the purple, and on the pole a gold eagle with its wings out above a red tablet.
    bearer_eagle: {
      body: svg(`
        <path d="M14 60 C6 74 7 87 11 95 C19 91 26 93 31 86 Z M88 60 C96 74 95 87 91 95 C83 91 76 93 71 86 Z" fill="${RED}"/>
        <path d="${K.BODY}" fill="${SKIN}"/><path d="${K.CLOTH}" fill="${PURPLE}"/>
        <circle cx="51" cy="82" r="6" fill="${GOLD}" stroke-width="3"/>
        <path d="M51 78.5 L52.2 81 L55 81.3 L53 83.2 L53.6 86 L51 84.6 L48.4 86 L49 83.2 L47 81.3 L49.8 81 Z" fill="${RED}" stroke="none"/>
        <path d="M30 18 C34 0 70 0 74 18 C66 11 38 11 30 18 Z" fill="${RED}"/>
        <path d="M38 6 L40 14 M46 3 V12 M54 3 V12 M62 5 L60 14" fill="none" stroke="${CRIMSON}" stroke-width="2.2"/>
        <path d="M24 46 C24 26 36 14 52 14 C68 14 80 26 80 46 Z" fill="${GOLD}"/>
        <path d="M18 46 H86" fill="none" stroke="#1c1d22" stroke-width="9"/>
        <path d="M18 46 H86" fill="none" stroke="#d9a441" stroke-width="4"/>
        <g fill="#5f9e3a" stroke-width="2"><path d="M26 40 C28 34 34 34 36 38 C32 38 29 39 26 40 Z"/><path d="M36 36 C39 31 45 32 46 36 C42 35 39 35 36 36 Z"/><path d="M58 36 C59 32 65 31 68 36 C65 35 62 35 58 36 Z"/><path d="M68 38 C70 34 76 34 78 40 C75 39 72 38 68 38 Z"/></g>
        <path d="M24 48 V60 L31 55 V48 Z M80 48 V60 L73 55 V48 Z" fill="${GOLD}" stroke-width="3"/>
        ${cheeks}
        <path d="M41 51 L52 53 M70 51 L60 53" fill="none" stroke-width="2.8"/>
        ${eyes(48, 58, 16)}
        <path d="M50 66 Q57 71 64 65" fill="none" stroke-width="3"/>
        ${gloss(36, 24, 6, 3, -40, 0.55)}`, { fit: 0.93 }),
      weapon: svg(`
        ${line('M50 98 V30', POLE, 4.5)}
        <path d="M44 20 C30 10 14 12 4 24 C16 22 28 26 40 32 Z M56 20 C70 10 86 12 96 24 C84 22 72 26 60 32 Z" fill="${GOLD}"/>
        <path d="M14 20 C22 18 30 20 38 26 M86 20 C78 18 70 20 62 26" fill="none" stroke="#b98a2e" stroke-width="2.2"/>
        <path d="M50 4 C57 4 59 11 57 17 L61 32 H39 L43 17 C41 11 43 4 50 4 Z" fill="${GOLD}"/>
        <path d="M54 9 L62 11 L55 14 Z" fill="#b98a2e" stroke-width="2"/>
        <circle cx="52" cy="9" r="1.4" fill="#1c1d22" stroke="none"/>
        <path d="M34 32 H66 V38 H34 Z" fill="${GOLD}" stroke-width="3"/>
        <path d="M37 40 H63 V56 H37 Z" fill="${RED}" stroke-width="3"/>
        <path d="M41 45 H59 M41 50 H55" fill="none" stroke="${GOLD}" stroke-width="2.2"/>
        <path d="M39 56 V64 M45 56 V66 M55 56 V66 M61 56 V64" fill="none" stroke="${GOLD}" stroke-width="2.4"/>`),
    },
    // Doom banner: the skull pike's bearer, with nothing left of him showing. A black helm with down-curled horns,
    // an iron mask with two red lights in the slit, a plum cloak in rags, and a black banner with an hourglass.
    bearer_doom: {
      body: svg(`
        <path d="M12 60 C3 74 5 88 9 96 L19 88 L27 96 L32 84 Z M90 60 C99 74 97 88 93 96 L83 88 L75 96 L70 84 Z" fill="${PLUM}"/>
        <path d="${K.BODY}" fill="${IRON}"/><path d="${K.CLOTH}" fill="${NIGHT}"/>
        <path d="M34 52 H76 V61 H34 Z" fill="#15131f" stroke-width="3"/>
        <g stroke="none" fill="#ff5a4a"><circle cx="46" cy="56.5" r="3.2"/><circle cx="64" cy="56.5" r="3.2"/></g>
        ${K.lid(46, 56.5, 3.6, 3.6, '#15131f')}${K.lid(64, 56.5, 3.6, 3.6, '#15131f')}
        <g stroke="none" fill="#1c1d22"><circle cx="46" cy="67" r="1.4"/><circle cx="52" cy="68" r="1.4"/><circle cx="58" cy="68" r="1.4"/><circle cx="64" cy="67" r="1.4"/></g>
        <path d="M26 32 C8 26 -2 40 4 56 C8 46 16 42 28 42 Z M78 32 C96 26 106 40 100 56 C96 46 88 42 76 42 Z" fill="${BONE}"/>
        <path d="M22 46 C22 24 36 12 52 12 C68 12 82 24 82 46 Z" fill="${NIGHT}"/>
        <path d="M16 46 H88" fill="none" stroke="#1c1d22" stroke-width="9"/>
        <path d="M16 46 H88" fill="none" stroke="${CRIMSON}" stroke-width="4"/>
        ${skull(52, 29, 9)}
        ${line('M26 74 C38 82 64 82 78 74', '#8d93a3', 2.4)}
        <g fill="none" stroke-width="2"><circle cx="34" cy="78" r="2.4"/><circle cx="44" cy="81" r="2.4"/><circle cx="60" cy="81" r="2.4"/><circle cx="70" cy="78" r="2.4"/></g>
        ${gloss(36, 22, 6, 3, -40, 0.3)}`, { fit: 0.93 }),
      weapon: svg(`
        ${line('M50 98 V16', '#3a2a22', 4.5)}
        <path d="M53 14 H94 L87 32 L94 50 L85 70 L76 62 L66 73 L53 64 Z" fill="#3a2f4a"/>
        <path d="M64 28 H80 L72 40 L80 52 H64 L72 40 Z" fill="${CREAM}" stroke-width="2.6"/>
        <path d="M68 49 H76" fill="none" stroke="${CRIMSON}" stroke-width="2.4"/>
        ${skull(50, 10, 9)}
        <path d="M58 70 L56 78 M70 72 L70 80 M84 70 L86 77" fill="none" stroke="#3a2f4a" stroke-width="3"/>`),
    },
    // ---- /third steps ----
  };
});
})();
