/* Bannerfolk · evolution drawings: the Lion Cub tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // the lion's own palette (js/content/art.js): tawny coat, cream muzzle, rust fluff, dark ear centres
  const COAT = '#e6b35a', DEEP = '#d9a24e', CREAM = '#f6dfaa', RUST = '#c9762a', EARIN = '#b8641c', TUFT = '#8a4a16';
  const TIGER = '#ec8a2c', TIGER_D = '#cf7424', SNOW = '#f7f1e6', SABRE = '#d4843a', STRIPE = '#2a1a12', CREAM2 = '#f2e2c0', STEEL = '#8e98a8', SHIELD = '#a8433a', RIM = '#e0b84a', BLOOD = '#c8323a', MAW = '#6a1f24';
  const blush = (x1, y1, x2, y2) => `<g stroke="none" fill="#f08f8a" opacity=".45"><ellipse cx="${x1}" cy="${y1}" rx="3.6" ry="2.3"/><ellipse cx="${x2}" cy="${y2}" rx="3.6" ry="2.3"/></g>`;
  // whisker dots on a muzzle
  const dots = (x, y, c) => `<g stroke="none" fill="${c}"><circle cx="${x - 7}" cy="${y}" r="1"/><circle cx="${x + 7}" cy="${y}" r="1"/><circle cx="${x - 5}" cy="${y + 2.5}" r="1"/><circle cx="${x + 5}" cy="${y + 2.5}" r="1"/></g>`;
  // a little four-point white star: dazed
  const star = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="#fff6c8" stroke-width="1.6" no-shade="1"/>`;
  // a falling drop of blood, its point up
  const drop = (x, y, r) => `<path d="M${x} ${y - r * 2.2} C${x + r * 0.5} ${y - r} ${x + r} ${y - r * 0.4} ${x + r} ${y} A${r} ${r} 0 0 1 ${x - r} ${y} C${x - r} ${y - r * 0.4} ${x - r * 0.5} ${y - r} ${x} ${y - r * 2.2} Z" fill="${BLOOD}" stroke-width="1.8"/>`;
  // a lioness in a low stalk, facing right: flat back, shoulder blade up, a reaching front paw, ears pressed back
  // big level amber almonds with round pupils, for a lioness's face (stalker coordinates)
  const ALMONDS = w => `<path d="M55 45.4 Q61.5 41.2 68 45 Q61.5 50.6 55 45.4 Z M71 44.4 Q77.5 40.2 84 44 Q77.5 49.6 71 44.4 Z" fill="#f2c14a" stroke-width="${w}"/>
          <ellipse cx="62.2" cy="45.6" rx="1.9" ry="2.6" fill="${K.INK}" stroke="none"/><ellipse cx="78.2" cy="44.6" rx="1.9" ry="2.6" fill="${K.INK}" stroke="none"/>
          <circle cx="60.6" cy="44.2" r=".9" fill="#fff" stroke="none"/><circle cx="76.6" cy="43.2" r=".9" fill="#fff" stroke="none"/>`;
  const stalker = (c, ghost) => { const ns = ghost ? ' no-shade="1"' : '';
    return `<path d="M24 56 L48 56 C52 49 61 47 66 52 L76 62 C80 70 80 78 76 84 C64 86 50 86 40 85 C36 88 32 91 24 91 C16 90 12 82 13 72 C14 62 18 56 24 56 Z" fill="${c}"${ns}/>
      ${ghost ? '' : `<path d="M41 83 C52 82 64 81.5 76.5 80.5 L76.5 83.5 C64 86 52 86 41 85 Z" fill="${CREAM}" stroke="none"/>`}
      <path d="M29 62 C39 66 41 78 35 86" fill="none" stroke-width="2.8"/>
      <path d="M66 64 L71 86 C72 90 78 91 85 91 C91 91 92 87 88 85 L84 84 L80 64 Z" fill="${c}"${ns}/>
      <path d="M85.5 86 L86 89 M89 86.5 L89.5 89" fill="none" stroke-width="1.8"/>
      <path d="M58 38 C53 33 49 29 52 27.5 C56 26.5 62 30 65 34 Z" fill="${c}" stroke-width="3"${ns}/>
      <path d="M74 34.5 C71 29 70 25.5 73.5 25.5 C78 26 81 30.5 81 35 Z" fill="${c}" stroke-width="3"${ns}/>
      <path d="M58 34 C55 31 54 29.5 55.5 29.5 C58 30 60 32 61 33.5 Z M75 32 C74 29.5 74 28 75.5 28.3 C77.5 29 78.5 31 78.5 33 Z" fill="${EARIN}" stroke="none"/>
      <path d="M50 49 C50 39 59 34 70 34 C81 34 90 39 90 49 C90 58 81 63 70 63 C59 63 50 58 50 49 Z" fill="${c}"${ns}/>
      <path d="M72 56 C72 50.5 77 48.5 83 48.5 C89.5 48.5 94 51 94 56 C94 61 89.5 64 83 64 C77 64 72 61 72 56 Z" fill="${CREAM}" stroke-width="3"${ns}/>`; };
  return {
    // Lion Cub: the lion in small. A big round head on a little body, no mane yet, only a rust cowlick where it will
    // grow; faint cub spots, huge eyes, and one paw up ready to pounce.
    cub: {
      body: K.svg(`
        ${K.line('M32 84 C18 86 13 75 17 66', DEEP, 4)}
        <path d="${K.fluff(17, 62, 4.5, 5, 5)}" fill="${RUST}" stroke-width="3"/>
        <path d="M30 79 C30 67 38 62 50 62 C62 62 70 67 70 79 L70 83 C70 89 62 91 50 91 C38 91 30 89 30 83 Z" fill="${COAT}"/>
        <path d="M41 77 C43 71 55 71 57 77 C57 84 53 88 49 88 C45 88 41 84 41 77 Z" fill="${CREAM}" stroke="none"/>
        <g stroke="none" fill="${DEEP}"><circle cx="35" cy="76" r="2.2"/><circle cx="37" cy="84" r="1.8"/><circle cx="64" cy="81" r="2"/></g>
        <circle cx="35" cy="25" r="8.5" fill="${COAT}" stroke-width="3.5"/><circle cx="72" cy="24" r="8.5" fill="${COAT}" stroke-width="3.5"/>
        <circle cx="35" cy="25" r="4" fill="${EARIN}" stroke="none"/><circle cx="72" cy="24" r="4" fill="${EARIN}" stroke="none"/>
        <circle cx="54" cy="45" r="23" fill="${COAT}"/>
        <path d="M45 24 C43 15 51 13 53 20 C54 12 63 13 61 22 C60 20 58 19 56 21" fill="${RUST}" stroke-width="3"/>
        <ellipse cx="60" cy="56" rx="11" ry="8" fill="${CREAM}" stroke-width="3"/>
        <path d="M56.5 50.5 L63.5 50.5 L60 54.5 Z" fill="${K.INK}" stroke-width="2"/>
        <path d="M60 54.5 V57" fill="none" stroke-width="2.2"/>
        <path d="M55.5 57.5 Q60 65.5 64.5 57.5 Q60 59.5 55.5 57.5 Z" fill="${MAW}" stroke-width="2.2"/>
        <ellipse cx="60" cy="61.3" rx="2.2" ry="1.3" fill="#e46a74" stroke="none"/>
        ${dots(60, 55, RUST)}
        ${K.eyes(45, 42, 18, 4.8)}
        ${blush(39, 53, 74, 46)}
        <path d="M66 74 C72 66 82 66 83 73 C84 79 76 82 70 81 Z" fill="${COAT}"/>
        <path d="M76 69 L77 72 M80.5 70.5 L80.5 73.5" fill="none" stroke-width="2"/>`, { fit: 0.93 }),
    },

    // Lioness: the cub grown long and lean, crouched to spring. No mane (that is the lion's): the cub's round ears with
    // brown centres, its cream muzzle and dark nose, on a wide flat cat's head held high; a long back rising from a
    // gathered haunch to a shoulder hump, one front leg braced steeply forward, a long tail curling up to a dark tuft.
    cub_lioness: {
      body: K.svg(`
        ${K.line('M16 66 C5 62 4 46 11 34', DEEP, 4.5)}
        <path d="${K.fluff(12, 30, 4.2, 4.5, 5)}" fill="${TUFT}" stroke-width="3"/>
        <path d="M62 52 C60 40 54 34 46 34 C38 34 24 42 16 54 C10 63 10 77 14 83 C18 88 24 88 30 87 C44 87 58 87 70 85 C76 76 74 60 62 52 Z" fill="${COAT}"/>
        <path d="M38 84.5 C48 85 58 84.5 69 83 L70 85.5 C58 87.5 48 87.5 38 87 Z" fill="${CREAM}" stroke="none"/>
        <path d="M18 56 C31 53 38 65 35 80 L39 83 C43 84.5 43 90 39 90 L21 90 C15 87 11 79 11.5 70 C12 63 14 58 18 56 Z" fill="${DEEP}"/>
        <path d="M37.5 86.5 L38 89.5 M41 86.5 L41.5 89.5" fill="none" stroke-width="1.8"/>
        <path d="M51 54 C58 64 66 76 74 86 C76.5 89.5 81 91 87 91 C92.5 91 93.5 86.5 89 84.5 L86 83.5 C82 72 77 62 71 51 Z" fill="${COAT}"/>
        <path d="M86 86.5 L86.5 89.5 M89.5 86.5 L90 89.5" fill="none" stroke-width="1.8"/>
        <circle cx="57" cy="27.5" r="5.8" fill="${COAT}" stroke-width="3.4"/><circle cx="78" cy="25.5" r="5.8" fill="${COAT}" stroke-width="3.4"/>
        <circle cx="57" cy="27.5" r="2.6" fill="${EARIN}" stroke="none"/><circle cx="78" cy="25.5" r="2.6" fill="${EARIN}" stroke="none"/>
        <ellipse cx="68" cy="40" rx="20" ry="14" fill="${COAT}"/>
        <ellipse cx="77" cy="46" rx="8.5" ry="6.5" fill="${CREAM}" stroke-width="3"/>
        <path d="M74 42.2 L82 42.2 L78 47.2 Z" fill="${K.INK}" stroke-width="1.2"/>
        <path d="M78 46.5 V48.4 M74.8 48.6 Q78 50.8 81.2 48.6" fill="none" stroke-width="1.9"/>
        <g stroke="none" fill="${RUST}"><circle cx="71.6" cy="44.5" r="0.9"/><circle cx="72" cy="47" r="0.9"/><circle cx="82.6" cy="44.5" r="0.9"/><circle cx="82.2" cy="47" r="0.9"/></g>
        ${K.eyes(60, 35, 12, 3.3)}
        <path d="M55.5 30 L63.5 31.5 M76.5 29 L69 31" fill="none" stroke-width="2.6"/>
        <g stroke="none" fill="#f08f8a" opacity=".4"><ellipse cx="58" cy="42.5" rx="3.2" ry="2"/></g>`, { fit: 0.93 }),
    },

    // Tiger: the cub grown into a young adult, half-crouched and heavy in the shoulder, its head held low and forward.
    // Burnt orange now with black stripes: three bars on the brow, wedges down the back and haunch, a long S-curved
    // tail with a black tip. A smaller, broad flat face with white cheek ruffs jutting out, a white muzzle and angry
    // brows. One whole foreleg swipes out from the shoulder, claws bared, three red slashes off them: what it does to
    // the wounded.
    cub_tiger: {
      body: K.svg(`
        ${K.line('M15 68 C4 67 1 57 7 49 C12 42 10 34 4 30', TIGER, 5.5)}
        <path d="M2 59 L8 61.5 M4 51 L10 52.5 M7.5 43 L13 41.5" fill="none" stroke-width="2.6"/>
        ${K.line('M9 36 C8.5 33.5 6.8 31.5 4 30', K.INK, 5)}
        <path d="M37 72 L37 87 C37 90.5 40.5 91 45 91 C49.5 91 50.5 88 47.5 86.5 L45 72 Z" fill="${TIGER_D}"/>
        <path d="M12 70 C11 61 17 56.5 27 56 C35 55.5 40 46 49 44 L72 54 C78 62 78 72 74 78 C62 82 46 82 30 82 C18 82 12 78 12 70 Z" fill="${TIGER}"/>
        <path d="M36 79.5 C47 80.5 60 79 70 75.5 L71 78 C61 81.5 47 82.5 36 82 Z" fill="${SNOW}" stroke="none"/>
        <path d="M21 56.6 L24 64.5 L27.5 56.2 Z M30 55.2 L33 63 L36 52.5 Z M38.5 48.8 L41 57.5 L44.5 45.8 Z" fill="${STRIPE}" stroke="none"/>
        <path d="M17 61.5 C26 58 36 64 36 74 C36 78 34 81 33 84 L37 85 C41 86 41 90.5 37.5 90.5 L21 90.5 C17 86 13.5 78 13.5 70 C13.5 66 15 63 17 61.5 Z" fill="${TIGER}"/>
        <path d="M14 69 L21.5 71.5 L14.5 75 Z M20 80 L27 79 L23 85 Z M27 62.5 L29 69 L32 64 Z" fill="${STRIPE}" stroke="none"/>
        <path d="M53 64 L52 87 C52 90.5 56 91 61.5 91 C67 91 68 88 65 86.5 L64 64 Z" fill="${TIGER}"/>
        <path d="M52.6 75 L57.5 77.5 L52.6 80.5 Z" fill="${STRIPE}" stroke="none"/>
        <path d="M34.5 87.5 L35 90 M38 87 L38.5 90 M59 87.5 L59.5 90 M62.5 87.5 L63 90" fill="none" stroke-width="1.8"/>
        <circle cx="48" cy="28.5" r="5.8" fill="${TIGER}" stroke-width="3.4"/><circle cx="78" cy="28.5" r="5.8" fill="${TIGER}" stroke-width="3.4"/>
        <circle cx="48" cy="28.5" r="2.5" fill="${SNOW}" stroke="none"/><circle cx="78" cy="28.5" r="2.5" fill="${SNOW}" stroke="none"/>
        <path d="M47 43 L37.5 44.5 L42.5 48 L35.5 52 L42.5 53.5 L39 58 L50 55.5 Z M79 43 L87.5 44.5 L83 48 L88.5 52 L82 54 L76 55.5 Z" fill="${SNOW}" stroke-width="3"/>
        <ellipse cx="63" cy="42" rx="20" ry="16" fill="${TIGER}"/>
        <path d="M63 26.3 L60.5 32 L65.5 32 Z M53 28.6 L52.6 33 L56.6 32 Z M73 28.6 L73.4 33 L69.4 32 Z M43.3 40 L50 42.5 L43.6 45.5 Z M82.7 40 L76 42.5 L82.4 45.5 Z" fill="${STRIPE}" stroke="none"/>
        <ellipse cx="55" cy="35.6" rx="3.6" ry="2" fill="${SNOW}" stroke="none"/><ellipse cx="71" cy="35.6" rx="3.6" ry="2" fill="${SNOW}" stroke="none"/>
        <ellipse cx="66" cy="50.5" rx="11" ry="6.5" fill="${SNOW}" stroke-width="3"/>
        <path d="M61.5 45 L70.5 45 L66 49 Z" fill="#e0707a" stroke-width="2"/>
        <path d="M66 49 V51 M60 52 Q66 55.5 72 52" fill="none" stroke-width="2.4"/>
        ${dots(66, 51, '#9a8a7a')}
        ${K.eyes(55.5, 40.5, 15, 3.4)}
        <path d="M49.5 35.8 L58.5 38.6 M76.5 35.8 L67.5 38.6" fill="none" stroke-width="3"/>
        <path d="M59 63 C67 63 74 61.5 81 58.5 L87 70 C80 73.5 72 76 63 77 Z" fill="${TIGER}"/>
        <path d="M66 63 L69.5 69.5 L72.5 62 Z M74 61 L77 67 L79.5 59.5 Z" fill="${STRIPE}" stroke="none"/>
        <path d="M79.5 63 C80 57 87.5 54.5 92.5 57 C97 59.5 97.5 67 93 70.5 C89 73 83 72.5 80.5 68.5 Z" fill="${TIGER}"/>
        <path d="M84.5 64.5 L88 68 M88 61.5 L92 64.5" fill="none" stroke-width="1.8"/>
        ${[[93.5, 57], [96.6, 61.6], [96.2, 67.4]].map(([x, y]) => `<path d="M${x - 1.8} ${y + 1.2} C${x} ${y - 2} ${x + 2.5} ${y - 3.2} ${x + 4} ${y - 3} C${x + 3.2} ${y - 1} ${x + 2} ${y + 1} ${x + 0.4} ${y + 2.4} Z" fill="#fbf6ea" stroke-width="1.6"/>`).join('')}
        ${['M85 40 L89.5 29', 'M89.5 45 L94 34', 'M94 49 L98.5 38'].map(d => `<path d="${d}" fill="none" stroke="${BLOOD}" stroke-width="3.4"/>`).join('')}`, { fit: 0.93 }),
    },

    // Sabre-tooth: the tiger grown heavy and ice-age. Still orange (duskier) with bold black wedges, the same three
    // brow bars and tucked white ruffs, but a sloped back rising to a great shoulder, a bobbed tail, a narrow head
    // and two huge fangs dripping blood. One front paw pins a toppled enemy shield flat: the held.
    cub_sabre: {
      body: K.svg(`
        <path d="${K.fluff(11, 57, 4.5, 4.5, 5)}" fill="${SABRE}" stroke-width="3"/>
        <path d="M15 62 C12 74 15 84 19 90 L31 90 C33 87 30 84 28 83 C31 76 33 70 31 62 Z" fill="${SABRE}"/>
        <path d="M12 64 C12 55 18 51 26 49 C33 43 37 31 47 28.5 C57 26 64 32 66 41 L66 68 C60 75 45 77 31 76 C20 76 12 72 12 64 Z" fill="${SABRE}"/>
        <path d="M33 74 C44 75.5 56 74 64 70 L64 73 C56 77 44 78 33 77 Z" fill="${CREAM2}" stroke="none"/>
        <path d="M20 50.5 L24 61 L27 49 Z M29 45 L32 58 L36 41 Z M38 34 L41 49 L45 30 Z M48 29 L49 41 L54 29 Z M14 60 L22 64 L13.5 67 Z M19 70 L27 69 L22 75 Z" fill="${STRIPE}" stroke="none"/>
        <path d="M44 62 L44 87 C44 91 48 92 53 92 C59 92 61 89 58 87 L57 62 Z" fill="${SABRE}"/>
        <path d="M44.5 72 L50 74 L44.5 77 Z" fill="${STRIPE}" stroke="none"/>
        <path d="M51 88 L51.5 91 M55 88 L55.5 91" fill="none" stroke-width="1.8"/>
        <path d="M60 28 C58 21 60 17 64 17 C68 18 69 22 68 26 Z M80 26 C80 21 82 17 86 18 C89 19 89 24 86 29 Z" fill="${SABRE}" stroke-width="3.2"/>
        <path d="M62 24.5 C61.5 21 62.5 19.6 64 19.8 C65.6 20.2 66 22 65.6 24 Z M82.4 24 C82.6 21 83.6 20 85 20.4 C86.4 21 86.4 23 85.4 25.5 Z" fill="${SNOW}" stroke="none"/>
        <path d="M62 46 L58.5 52 L61.5 52.5 L60.5 57 L67 55 Z M86 46 L89.5 52 L86.5 52.5 L87.5 57 L81 55 Z" fill="${SNOW}" stroke-width="2.8"/>
        <path d="M59 38 C59 27 66 22 74 22 C82 22 89 27 89 38 C89 48 83 54 74 54 C65 54 59 48 59 38 Z" fill="${SABRE}"/>
        <path d="M74 22.5 L72 29 L76 29 Z M66.5 25 L66 30.5 L69.5 29.5 Z M81.5 25 L82 30.5 L78.5 29.5 Z M59.5 38 L64 39.5 L60 41.5 Z M88.5 38 L84 39.5 L88 41.5 Z" fill="${STRIPE}" stroke="none"/>
        <path d="M66 49 C66 44.5 70 43 74 43 C78 43 82 44.5 82 49 C82 53.5 78 55.5 74 55.5 C70 55.5 66 53.5 66 49 Z" fill="${SNOW}" stroke-width="3"/>
        <path d="M70.5 43.5 L77.5 43.5 L74 47.5 Z" fill="#e0707a" stroke-width="2"/>
        <path d="M74 47.5 V50 M68 51 Q74 54 80 51" fill="none" stroke-width="2.4"/>
        ${K.eyes(67.5, 36, 13, 3.3)}
        <path d="M62 31 L71 33.6 M86 31 L77 33.6" fill="none" stroke-width="3.2"/>
        <ellipse cx="80" cy="87.5" rx="16" ry="6" fill="${RIM}" stroke-width="3.5"/>
        <ellipse cx="80" cy="87.5" rx="11.5" ry="4.2" fill="${SHIELD}" stroke-width="2" no-shade="1"/>
        <ellipse cx="74" cy="88" rx="3.6" ry="1.8" fill="${STEEL}" stroke-width="2"/>
        <ellipse cx="73.2" cy="87.4" rx="1.4" ry=".6" fill="#fff" stroke="none" opacity=".7"/>
        ${star(89, 68, 3.6)}${star(96, 72.5, 2.8)}
        <path d="M58 60 C66 66 74 72 80 75 L90 75 C96 75 97 82 92 84 L80 84.5 C72 82 62 77 55 72 Z" fill="${SABRE}"/>
        <path d="M64 66.5 L71 72 L66 74 Z" fill="${STRIPE}" stroke="none"/>
        <path d="M86 80 L86.5 84 M90.5 79.5 L91 83.5" fill="none" stroke-width="1.8"/>
        <path d="M68.5 51 C68 59 68.8 67 71 74 C73.4 67 73.8 59 73.2 51.8 Z M79.5 51 C80 59 79.2 67 77 74 C74.6 67 74.2 59 74.8 51.8 Z" fill="#fbf6ea" stroke-width="2.4"/>
        <path d="M70 69.5 C70.3 71.5 70.6 73 71 74 C71.7 72.5 72.2 71 72.5 69.5 Z M78 69.5 C77.7 71.5 77.4 73 77 74 C76.3 72.5 75.8 71 75.5 69.5 Z" fill="${BLOOD}" stroke="none"/>
        ${drop(68.5, 79, 2.6)}${drop(79, 78, 2.3)}${drop(73.5, 84, 2)}`, { fit: 0.93 }),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Nemean lion: the lion nobody could hurt. Head-on like the lion, but the coat has turned to gold, the mane
    // is a sunburst, and the arrows that found it lie bent beside it.
    lion_nemean: {
      body: K.svg(`
        ${K.line('M24 76 C8 78 3 62 9 54', '#f2a81e', 5)}
        <circle cx="9" cy="51" r="6" fill="#b8641c" stroke-width="3"/>
        <path d="${Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.2832, r = i % 2 ? 26 : 36; return (i ? 'L' : 'M') + (52 + Math.sin(a) * r).toFixed(1) + ' ' + (38 - Math.cos(a) * r).toFixed(1); }).join(' ')} Z" fill="#f2a81e"/>
        <path d="M26 70 C26 56 38 52 52 52 C66 52 78 56 78 70 L78 82 C78 90 68 93 52 93 C36 93 26 90 26 82 Z" fill="#ffd34d"/>
        <path d="M40 68 C44 63 60 63 64 68 C66 81 60 90 52 90 C44 90 38 81 40 68 Z" fill="#fff0b8" stroke-width="3"/>
        <circle cx="35" cy="22" r="6.5" fill="#ffd34d"/><circle cx="69" cy="22" r="6.5" fill="#ffd34d"/>
        <g stroke="none" fill="${EARIN}"><circle cx="35" cy="22" r="2.8"/><circle cx="69" cy="22" r="2.8"/></g>
        <circle cx="52" cy="38" r="21" fill="#ffd34d"/>
        <path d="M36 29 L47 33 M68 29 L57 33" fill="none" stroke-width="3.4"/>
        ${K.eyes(44, 37, 16, 3.4)}
        <ellipse cx="52" cy="47" rx="10" ry="7" fill="#fff0b8" stroke-width="2.6"/>
        <path d="M48 43 H56 L52 47.5 Z" fill="#7a3a12" stroke-width="2"/>
        <path d="M52 47.5 V50 M47 51 Q52 54 57 51" fill="none" stroke-width="2.2"/>
        ${dots(52, 47, '#b8641c')}
        ${K.line('M90 34 L97 26', '#9a6a3a', 2.4)}<path d="M88 31 L84 37 L92 37 Z" fill="#c9ced8" stroke-width="2"/>
        ${K.line('M2 30 L10 34 L8 40', '#9a6a3a', 2.4)}
        ${star(88, 56, 5)}${star(14, 16, 4.5)}${star(80, 12, 3.5)}
        ${K.gloss(41, 25, 7, 3.4, -35, 0.7)}${K.gloss(34, 62, 3, 7, -20, 0.6)}`, { fit: 0.93 }),
    },
    // Manticore: the sabre-tooth out of an older book. The same long fangs on a red lion's body, with small bat
    // wings on its back and a scorpion's tail curling over it, the sting a knot of spines it can throw.
    cub_manticore: {
      body: K.svg(`
        <path d="M14 60 C-2 42 4 14 30 8 C46 4 58 10 62 22" fill="none" stroke="#1c1d22" stroke-width="12"/>
        <path d="M14 60 C-2 42 4 14 30 8 C46 4 58 10 62 22" fill="none" stroke="#b8431f" stroke-width="7"/>
        <path d="M5 44 L12 42 M5 30 L12 31 M12 16 L17 21 M26 8 L28 15 M42 6 L41 13 M54 10 L51 16" fill="none" stroke-width="2"/>
        <path d="M56 20 L50 12 M60 16 L60 6 M66 18 L72 10 M68 24 L78 22 M66 30 L74 36" fill="none" stroke-width="5.5"/>
        <path d="M56 20 L50 12 M60 16 L60 6 M66 18 L72 10 M68 24 L78 22 M66 30 L74 36" fill="none" stroke="#f4f1e6" stroke-width="2.2"/>
        <circle cx="62" cy="24" r="7.5" fill="#7a1f24"/>
        ${K.line('M84 20 L96 14', '#f4f1e6', 2)}
        <path d="M36 48 C28 32 36 20 50 22 C46 26 48 30 52 31 C48 35 50 39 54 41 C48 44 42 46 36 48 Z" fill="#7a1f24"/>
        <path d="M8 64 C8 50 20 44 38 44 H64 C74 44 80 52 80 62 L80 76 C80 82 74 84 68 84 L66 93 H56 L56 84 H32 L30 93 H20 L20 84 C12 84 8 80 8 74 Z" fill="#c9522a"/>
        <path d="M22 48 L26 58 M32 46 L36 57 M42 46 L45 56" fill="none" stroke="${STRIPE}" stroke-width="3"/>
        <path d="M62 34 C55 44 55 60 62 70 C68 62 68 44 66 36 Z" fill="#7a1f24"/>
        <path d="M64 34 L62 22 L72 30 Z M86 34 L90 22 L80 30 Z" fill="#c9522a"/>
        <circle cx="76" cy="50" r="17" fill="#d9682a"/>
        <path d="M66 42 L74 46 M88 42 L80 46" fill="none" stroke-width="3.2"/>
        ${K.eyes(71, 49, 11, 3)}
        <ellipse cx="77" cy="57" rx="8" ry="5.5" fill="${CREAM2}" stroke-width="2.4"/>
        <path d="M74 54 H80 L77 57.5 Z" fill="#3a1a12" stroke-width="1.8"/>
        <path d="M70 59 L72 74 L75 60 Z M79 60 L82 74 L84 59 Z" fill="#ffffff" stroke-width="2"/>
        ${K.gloss(68, 40, 4, 2.4, -35, 0.4)}`, { fit: 0.93 }),
    },
    // ---- /third steps ----
  };
});
})();
