/* Bannerfolk · evolution drawings: the Boar tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // The lineage: a squat grey-brown hog with the rhino's face (big head on the right, one eye under a cross brow, a pink
  // blush, a grumpy smile) and cream ivory up front. Ivory becomes the rhino's horn on one road and great gores on the other.
  const HIDE = '#8f8079', HEAD = '#9d8e86', SEAM = '#6c5d56', BRISTLE = '#4b3b35', SNOUT = '#d7a29c', IVORY = '#f4f1e6';
  const INKC = K.INK, TAWNY = '#a8652e', BLOOD = '#c8323a';
  const WOOL = '#8a6040', WOOL2 = '#6e4a2e', RHINO = '#a7b3bf', FROST = '#dff1ff', ICE = '#a9d8f2';
  const STEEL = '#b9c0cc', IRON = '#7d8794', BRASS = '#d9a441', CLOTH = '#8a2f2a';
  const brow = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" fill="none" stroke-width="3.5"/>`;
  const blush = (x, y) => `<g stroke="none" fill="#f4a3b6" opacity=".45"><ellipse cx="${x}" cy="${y}" rx="5" ry="3"/></g>`;
  const curl = (x, y) => `<path d="M${x} ${y} C${x - 8} ${y - 4} ${x - 13} ${y + 4} ${x - 8} ${y + 9} C${x - 3} ${y + 13} ${x + 1} ${y + 6} ${x - 4} ${y + 3}" fill="none" stroke-width="2.6"/>`;
  const rivets = pts => `<g stroke="none" fill="#4a525e">${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5"/>`).join('')}</g>`;
  const drop = (x, y, r) => `<path d="M${x} ${y - 1.9 * r} C${x + 0.5 * r} ${y - 1.2 * r} ${x + r} ${y - 0.6 * r} ${x + r} ${y} A${r} ${r} 0 0 1 ${x - r} ${y} C${x - r} ${y - 0.6 * r} ${x - 0.5 * r} ${y - 1.2 * r} ${x} ${y - 1.9 * r} Z" fill="${BLOOD}" stroke-width="2"/>`;
  const flake = (x, y, r) => `<path d="M${x - r} ${y} H${x + r} M${x - r / 2} ${y - r * 0.87} L${x + r / 2} ${y + r * 0.87} M${x + r / 2} ${y - r * 0.87} L${x - r / 2} ${y + r * 0.87}" fill="none" stroke="${FROST}" stroke-width="1.8"/>`;
  return {
    // Boar: the rhino as a piglet would be. Same build (barrel body left, big head right, ears up), but brown-grey and
    // small, with a ridge of dark bristles down the back, a pink snout disc, a curly tail and two little cream tusks
    // where the horn will one day grow. Head low: always about to charge.
    boar: {
      body: K.svg(`
        ${curl(16, 58)}
        <path d="M14 68 C14 52 26 44 42 44 C54 44 62 48 66 54 L66 82 C64 89 54 91 41 91 C24 91 14 86 14 68 Z" fill="${HIDE}"/>
        <path d="M30 46 C27 58 27 74 31 89 M20 64 C24 66 27 66 30 64" fill="none" stroke="${SEAM}" stroke-width="2.5"/>
        <path d="M18 56 L18 44 L25 50 L28 38 L34 46 L39 34 L44 44 L50 36 L53 46 L59 40 L60 52 C50 46 30 46 18 56 Z" fill="${BRISTLE}" stroke-width="3"/>
        <path d="M58 46 C54 36 59 30 65 38 Z" fill="${SEAM}" stroke-width="3"/>
        <path d="M68 41 C67 30 76 29 76 40 Z" fill="${SEAM}" stroke-width="3"/>
        <path d="M54 62 C54 48 63 40 75 40 C86 40 92 48 92 58 C92 71 85 79 74 79 C62 79 54 73 54 62 Z" fill="${HEAD}"/>
        <path d="M82 52 C86 51 90 51 93 52 L93 68 C90 69 86 69 82 68 Z" fill="${SNOUT}" stroke-width="3"/>
        <ellipse cx="93" cy="60" rx="3.6" ry="8.2" fill="${SNOUT}" stroke-width="3"/>
        <g stroke="none" fill="${INKC}"><ellipse cx="93.2" cy="56.5" rx="1.1" ry="1.8"/><ellipse cx="93.2" cy="63.5" rx="1.1" ry="1.8"/></g>
        <path d="M76 74 C78 67 82 61 86.5 55.5 C87.4 63 86 69.5 82 74.5 Z" fill="${IVORY}" stroke-width="2.6"/>
        ${K.eye(71, 55, 3.5)}
        ${brow(64, 48, 76, 51)}
        <path d="M70 72 Q76 75 81 72" fill="none" stroke-width="3"/>
        ${blush(66, 65)}
        ${K.gloss(28, 52, 7, 3.5, -30, 0.3)}`, { fit: 0.95 }),
    },

    // Woolly rhino: the rhino grown for the ice. A great shoulder hump and a shaggy rust coat over the grey hide, the
    // front horn grown into a great forward-swept plough rimed with frost, a wool forelock and beard: a moving wall.
    rhino_woolly: {
      body: K.svg(`
        ${K.line('M10 54 C3 56 2 63 4 69', WOOL2, 4)}
        <path d="${K.fluff(4, 71, 3.5, 4.5, 5)}" fill="${WOOL2}" stroke-width="2.5"/>
        <path d="M6 64 C6 46 16 36 28 32 C36 21 54 20 62 32 C68 38 72 46 72 54 L72 82 L66 90 L61 84 L55 92 L49 85 L43 92 L37 85 L31 92 L25 85 L19 90 L14 83 L8 86 C6 80 6 72 6 64 Z" fill="${WOOL}"/>
        <path d="M26 34 C32 40 34 50 32 60 M46 26 C50 34 50 44 48 52 M16 50 C20 58 20 68 18 76 M40 62 C42 70 42 78 40 84" fill="none" stroke="${WOOL2}" stroke-width="2.5"/>
        <path d="M20 40 C28 24 50 18 62 32 C56 31 52 33 48 30 C44 33 38 32 34 34 C30 33 26 37 20 40 Z" fill="${FROST}" stroke-width="2.6"/>
        ${flake(38, 44, 3.5)}${flake(24, 72, 3)}${flake(56, 66, 3)}
        <path d="M58 42 C53 30 61 26 66 36 Z" fill="${WOOL2}" stroke-width="3"/>
        <path d="M56 62 C56 48 64 41 75 41 C82 41 87 44 91 49 L97 56 C99.5 60 99.5 68 97 72 C94 77 88 80 79 80 C65 80 56 74 56 62 Z" fill="${RHINO}"/>
        <path d="M50 46 L58 48 L62.5 52 L58 55.5 L63 59.5 L58 63 L63 67 L58.5 70.5 L62 74.5 L52 78 Z" fill="${WOOL}" stroke="none"/>
        <path d="M58 48 L62.5 52 L58 55.5 L63 59.5 L58 63 L63 67 L58.5 70.5 L62 74.5 L57 77" fill="none" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M61 76 L63 87 L68 81 L72 90 L76 82 L81 89 L84 81 L89 85 L90 78 C81 81 70 81 61 76 Z" fill="${WOOL}" stroke-width="2.6"/>
        <path d="${K.fluff(65, 46, 6, 4, 6)}" fill="${WOOL}" stroke-width="2.6"/>
        <path d="M67 44 C67 36 69 31 72 25 C75.5 31 76.5 38 75.5 44 Z" fill="${IVORY}" stroke-width="3"/>
        <path d="M79 47 C84 33 92 20 104 9 C105.5 26 102 44 97 58 Z" fill="${IVORY}"/>
        <path d="M96.5 17 C99 14 101.5 11.5 104 9 C104.6 13 104.6 17 104.3 21 L102.2 18.6 L100.6 20.6 L99 18 Z" fill="${FROST}" stroke-width="2.2"/>
        <path d="M95 27 C92 34 90.5 41 90.5 49" fill="none" stroke="#c9c2ad" stroke-width="2"/>
        ${K.eye(71, 58, 3.6)}
        ${brow(64, 51, 77, 54)}
        <ellipse cx="95" cy="64" rx="1.8" ry="2.6" fill="#1c1d22" stroke="none"/>
        <path d="M82 74 Q90 76 96 71" fill="none" stroke-width="3"/>
        ${blush(70, 67)}
        ${K.gloss(30, 38, 7, 3, -30, 0.3)}`, { fit: 0.87 }),
    },
    // Warthog: the boar grown lean and mean. High rump and a back that slopes down into the head, a tucked-up waist, a
    // long tawny mane, a tail held straight up like an aerial, fleshy warts on the face, and two great tusks curling up
    // over the snout, one red with blood and dripping.
    boar_warthog: {
      body: K.svg(`
        ${K.line('M18 58 C14 48 13 38 15 28', SEAM, 2.5)}
        <path d="M15 30 L10 20 L15 24 L17 18 L19 26 Z" fill="${BRISTLE}" stroke-width="2.2"/>
        <path d="M14 66 C12 52 20 42 32 42 C44 42 56 47 64 54 L66 84 C60 87 52 86 46 84 C42 83 38 83 34 86 C24 90 14 84 14 66 Z" fill="${HIDE}"/>
        <path d="M30 44 C27 56 27 72 31 86" fill="none" stroke="${SEAM}" stroke-width="2.5"/>
        <path d="M18 52 C15 44 19 39 23 44 C22 35 29 32 30 39 C31 30 39 29 38 36 C41 29 49 30 47 37 C52 31 59 34 55 40 C61 36 67 40 62 46 L62 54 C50 47 32 44 18 52 Z" fill="${TAWNY}" stroke-width="3"/>
        <path d="M56 47 C50 37 54 31 62 39 Z" fill="${SEAM}" stroke-width="3"/>
        <path d="M70 40 C70 30 78 30 77 41 Z" fill="${SEAM}" stroke-width="3"/>
        <path d="M50 60 C50 46 60 39 71 39 C80 39 86 43 89 49 L93 55 L93 72 C88 78 80 80 70 80 C57 80 50 73 50 60 Z" fill="${HEAD}"/>
        <path d="M61.5 63.5 C63.5 58.5 68 56 73 55 C72.5 59.5 69.5 62.8 65.5 64.5 Z" fill="${HEAD}" stroke-width="2.5"/>
        <path d="M51.5 63 C46 64.5 44.5 70 46.5 74 C50 74.5 53 73 55.5 71 L55 65 Z" fill="${HEAD}" stroke="none"/>
        <path d="M51 63.2 C46 64.5 44.5 70 46.5 74 C50 74.5 52.6 73.2 54.6 71.5" fill="none" stroke-width="2.6"/>
        <path d="M80 55 C86 54 91 54 95 55 L95 71 C91 72 86 72 80 71 Z" fill="${SNOUT}" stroke-width="3"/>
        <ellipse cx="95" cy="63" rx="3.4" ry="8.4" fill="${SNOUT}" stroke-width="3"/>
        <g stroke="none" fill="#1c1d22"><ellipse cx="95.3" cy="59.8" rx="1.1" ry="1.8"/><ellipse cx="95.3" cy="66.2" rx="1.1" ry="1.8"/></g>
        <path d="M74 64 C80 60 84 54 84 46 C80 52 78 56 72 58 Z" fill="${IVORY}" stroke-width="2.6"/>
        <path d="M74 73 C88 72 96 60 93 36 C88 50 84 58 74 63 Z" fill="${IVORY}" stroke-width="3"/>
        <path d="M93 36 C95 42 94.2 48 93.3 52 L91.2 50 L89.6 53.5 L88 50.4 L86.4 51.6 C88 48 90.5 43 93 36 Z" fill="${BLOOD}" stroke-width="2"/>
        ${drop(94, 80, 2.6)}${drop(97.5, 88, 2)}
        ${K.eye(66, 53, 3.5)}
        ${brow(58, 45, 71, 49)}
        <path d="M62 75 Q68 78 73 75" fill="none" stroke-width="3"/>
        ${blush(67, 70)}
        ${K.gloss(26, 54, 6, 3, -30, 0.3)}`, { fit: 0.93 }),
    },

    // War-pig: the warthog grown into a siege engine. A massive hunched shoulder hump sloping down to a low rump, a heavy
    // jaw, armour in three overlapping lames down the back with a brass boss, the tawny mane bristling between the
    // plates, a spiked iron cap over the brow, a broad iron ram shod over the snout, and two pairs of tusks (a long lower
    // and a short upper) capped in riveted iron: blows ring off it, and its charge flattens what it meets.
    boar_warpig: {
      body: K.svg(`
        ${K.line('M15 62 C11 52 11 42 13 32', SEAM, 2.5)}
        <path d="M13 34 L8 24 L13 28 L15 22 L17 30 Z" fill="${BRISTLE}" stroke-width="2.2"/>
        <path d="M12 74 C10 62 16 54 24 50 C32 38 42 30 52 30 C62 30 70 38 72 48 L72 84 C66 90 52 92 38 92 C22 92 12 86 12 74 Z" fill="${HIDE}"/>
        <path d="M12 76 C26 81 54 83 72 77 L72 88 C64 93 26 93 13 87 Z" fill="${CLOTH}"/>
        <path d="M18 89 L22 83 L26 89 M32 91 L36 85 L40 91 M46 91 L50 85 L54 91 M60 90 L64 84 L67 89" fill="none" stroke="#5e1c1a" stroke-width="2"/>
        <path d="M17 58 L13 48 L21 50 L21 38 L29 44 L31 30 L38 37 L41 22 L47 30 L53 18 L56 29 L63 22 L64 33 L71 30 L68 44 Z" fill="${TAWNY}" stroke-width="3"/>
        <path d="M10 79 C7 66 12 57 21 51 C25 48 29 45 33 42 C30 55 30 68 33 81 C24 83 15 83 10 79 Z" fill="${STEEL}"/>
        <path d="M29 82 C26 67 27 53 32 42 C37 36 42 32 47.5 30 C44 45 44 64 47 83 C40 85 34 84 29 82 Z" fill="${STEEL}"/>
        <path d="M43 83 C40 65 41 45 46 30 C54 26 64 29 70 37 C74 43 75 52 75 60 L75 78 C65 83 52 84 43 83 Z" fill="${STEEL}"/>
        ${rivets([[16, 66], [17, 75], [33, 54], [32, 65], [33, 76], [48, 42], [47, 55], [47, 68], [48, 78]])}
        <circle cx="53" cy="62" r="5" fill="${BRASS}" stroke-width="2.6"/>
        <path d="M60 44 C54 34 58 27 66 36 Z" fill="${SEAM}" stroke-width="3"/>
        <path d="M58 64 C58 48 67 40 78 40 C88 40 93 46 94 54 L94 70 C94 80 86 86 74 86 C64 86 58 78 58 64 Z" fill="${HEAD}"/>
        <path d="M62 51 C62 42 68 35.5 76 35.5 C82 35.5 85 39 85.5 45 C80 45.5 76 47 71 49.5 C67 51.5 64 52.5 62 51 Z" fill="${IRON}"/>
        <path d="M68 37 L70 25 L77 36 Z" fill="${STEEL}" stroke-width="2.6"/>
        <g stroke="none" fill="#cfd5de"><circle cx="66" cy="47" r="1.4"/><circle cx="74" cy="40" r="1.4"/><circle cx="81" cy="41" r="1.4"/></g>
        ${K.eye(72, 54.5, 3.5)}
        ${brow(64, 49.5, 79, 52.5)}
        <path d="M86 56 C90 55 93 55.6 95 57 L100 64 L95 71 C93 72.4 90 73 86 72 Z" fill="${IRON}"/>
        <path d="M89 64 L98.5 64" fill="none" stroke="#c3cad4" stroke-width="2"/>
        ${rivets([[90.5, 59.5], [90.5, 68.5]])}
        <path d="M71 72 C77.5 70 81.5 63 82 52 C79 58 76 62 69.5 65 Z" fill="${IVORY}" stroke-width="2.6"/>
        <path d="M82 52 C82.4 55 82 58 81.2 60.4 L77.4 62.4 C79.6 59.4 81.3 56 82 52 Z" fill="${IRON}" stroke-width="2.2"/>
        <path d="M71 85 C83.5 85 90 72 90 33 C87 52 83.5 66 72 78 Z" fill="${IVORY}" stroke-width="3"/>
        <path d="M90 33 C91.3 38 91.8 42.5 91.7 47 L86.8 48.4 C88.6 43.6 89.6 38.6 90 33 Z" fill="${IRON}" stroke-width="2.4"/>
        <g stroke="none" fill="#cfd5de"><circle cx="90" cy="43" r="1.1"/><circle cx="81" cy="57.5" r="0.9"/></g>
        <path d="M57 78 Q62 81 67 78" fill="none" stroke-width="3"/>
        ${blush(62, 68)}
        ${K.gloss(20, 60, 5, 2.5, -40, 0.55)}${K.gloss(36, 46, 5, 2.5, -40, 0.55)}${K.gloss(56, 36, 6, 2.5, -20, 0.55)}${K.gloss(78, 38, 6, 2.5, -15, 0.55)}`, { fit: 0.95 }),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Mammoth: bigger than the woolly rhino and older. The same shaggy brown coat and frosted back, but a high domed
    // head, a small ear, a trunk curling under and two great tusks sweeping out in front.
    rhino_mammoth: {
      body: K.svg(`
        ${K.line('M10 54 C3 56 2 63 4 69', WOOL2, 4)}
        <path d="${K.fluff(4, 71, 3.5, 4.5, 5)}" fill="${WOOL2}" stroke-width="2.5"/>
        <path d="M6 64 C6 44 14 30 30 24 C40 13 58 13 66 28 C72 36 74 46 74 54 L74 82 L68 90 L62 84 L56 92 L50 85 L44 92 L38 85 L32 92 L26 85 L20 90 L14 83 L8 86 C6 80 6 72 6 64 Z" fill="${WOOL}"/>
        <path d="M26 30 C32 38 34 50 32 60 M44 22 C48 32 48 44 46 52 M16 48 C20 58 20 68 18 76 M40 62 C42 70 42 78 40 84" fill="none" stroke="${WOOL2}" stroke-width="2.5"/>
        <path d="M18 34 C28 17 52 11 64 26 C58 25 54 28 50 25 C46 28 40 27 36 29 C30 28 24 32 18 34 Z" fill="${FROST}" stroke-width="2.6"/>
        ${flake(36, 42, 3.5)}${flake(24, 70, 3)}
        <path d="M52 50 C52 30 60 16 75 15 C89 15 97 28 96 44 C96 54 92 60 86 62 L84 70 C76 77 62 75 56 66 C53 62 52 56 52 50 Z" fill="#9a6e4a"/>
        <path d="M64 20 C68 16 76 14 82 17 M58 30 C60 26 62 24 66 22" fill="none" stroke="${WOOL2}" stroke-width="2.4"/>
        <path d="M57 38 C48 34 45 49 51 59 C58 58 61 46 57 38 Z" fill="${WOOL2}" stroke-width="3"/>
        ${K.line('M90 50 C101 58 100 78 91 86 C86 90 80 88 82 81', '#a67c5a', 8)}
        <path d="M94 62 L99 60 M94 70 L99 70 M91 78 L95 81" fill="none" stroke="${WOOL2}" stroke-width="2"/>
        <path d="M74 60 C72 84 94 96 108 72 C98 84 84 78 83 58 Z" fill="${IVORY}" stroke-width="3"/>
        <path d="M66 62 C62 80 76 92 90 84 C80 86 72 78 74 62 Z" fill="${IVORY}" stroke-width="3"/>
        <path d="M100 80 C103 78 106 75 108 72" fill="none" stroke="${FROST}" stroke-width="2.2"/>
        ${K.eye(76, 42, 3.6)}
        ${brow(69, 35, 82, 38)}
        ${blush(74, 52)}
        ${K.gloss(30, 30, 7, 3, -30, 0.3)}${K.gloss(70, 22, 4, 2.4, -30, 0.3)}`, { fit: 0.87 }),
    },
    // Razorback: the war-pig's mane is gone and blades stand in its place. Blackened plate with a saw of steel
    // along the spine, two scythes swept back off the flank, steel-shod tusks, and blood on the edges.
    boar_razorback: {
      body: K.svg(`
        ${K.line('M15 62 C11 52 11 42 13 32', SEAM, 2.5)}
        <path d="M32 80 C18 82 6 76 0 62 C10 68 20 70 34 70 Z" fill="#e6eaf0" stroke-width="3"/>
        <path d="M12 74 C10 62 16 54 24 50 C32 38 42 30 52 30 C62 30 70 38 72 48 L72 84 C66 90 52 92 38 92 C22 92 12 86 12 74 Z" fill="${HIDE}"/>
        <path d="M17 58 L11 40 L21 47 L23 28 L31 41 L36 18 L43 34 L51 10 L56 30 L66 14 L66 34 L74 27 L68 46 Z" fill="${STEEL}" stroke-width="3"/>
        <path d="M21 47 L24 56 M31 41 L33 52 M43 34 L44 46 M56 30 L55 42 M66 34 L64 44" fill="none" stroke="#8d96a3" stroke-width="2"/>
        <path d="M10 79 C7 66 12 57 21 51 C25 48 29 45 33 42 C30 55 30 68 33 81 C24 83 15 83 10 79 Z" fill="#59616d"/>
        <path d="M29 82 C26 67 27 53 32 42 C37 36 42 32 47.5 30 C44 45 44 64 47 83 C40 85 34 84 29 82 Z" fill="#59616d"/>
        <path d="M43 83 C40 65 41 45 46 30 C54 26 64 29 70 37 C74 43 75 52 75 60 L75 78 C65 83 52 84 43 83 Z" fill="#59616d"/>
        ${K.line('M11 70 C24 75 54 76 74 70', BRASS, 2.4)}
        ${rivets([[16, 62], [33, 54], [32, 64], [48, 42], [47, 55], [47, 65]])}
        <path d="M48 88 C32 96 14 94 2 82 C16 86 30 84 46 78 Z" fill="#e6eaf0" stroke-width="3"/>
        <path d="M8 84 C18 87 30 86 42 82" fill="none" stroke="#aab2be" stroke-width="2"/>
        ${drop(3, 67, 2.4)}${drop(6, 90, 2.2)}
        <path d="M60 44 C54 34 58 27 66 36 Z" fill="${SEAM}" stroke-width="3"/>
        <path d="M58 64 C58 48 67 40 78 40 C88 40 93 46 94 54 L94 70 C94 80 86 86 74 86 C64 86 58 78 58 64 Z" fill="${HEAD}"/>
        <path d="M62 51 C62 42 68 35.5 76 35.5 C82 35.5 85 39 85.5 45 C80 45.5 76 47 71 49.5 C67 51.5 64 52.5 62 51 Z" fill="#59616d"/>
        <path d="M66 38 L66 20 L76 34 Z M75 36 L80 22 L84 38 Z" fill="${STEEL}" stroke-width="2.6"/>
        ${K.eye(72, 54.5, 3.5)}
        ${brow(64, 49.5, 79, 52.5)}
        <path d="M86 56 C90 55 93 55.6 95 57 L100 64 L95 71 C93 72.4 90 73 86 72 Z" fill="#59616d"/>
        ${rivets([[90.5, 59.5], [90.5, 68.5]])}
        <path d="M71 72 C77.5 70 81.5 63 82 52 C79 58 76 62 69.5 65 Z" fill="#e6eaf0" stroke-width="2.6"/>
        <path d="M71 85 C83.5 85 90 72 90 33 C87 52 83.5 66 72 78 Z" fill="#e6eaf0" stroke-width="3"/>
        <path d="M76 78 C82 72 86 62 88 48" fill="none" stroke="#aab2be" stroke-width="2"/>
        ${drop(91, 30, 2.4)}
        <path d="M57 78 Q62 81 67 78" fill="none" stroke-width="3"/>
        ${blush(62, 68)}
        ${K.gloss(20, 62, 5, 2.5, -40, 0.4)}${K.gloss(36, 48, 5, 2.5, -40, 0.4)}${K.gloss(56, 38, 6, 2.5, -20, 0.4)}`, { fit: 0.95 }),
    },
    // ---- /third steps ----
  };
});
})();
