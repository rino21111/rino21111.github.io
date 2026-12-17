/* Bannerfolk · evolution drawings: the Golem tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // the family: clay, square dark eye sockets with a glowing eye in each, the ring sigil on the brow, a stitched mouth
  const CLAY = '#c08a5e', CRACK = '#7a4f30', GLOW = '#ffd34d', SOCK = '#3a2418';
  const STONE = '#a39a8c', STONE_D = '#6f675c';
  const IRON = '#76838f', IRON_L = '#93a0ab', RED = '#d8423a', STEEL = '#e6eaee';
  const TERRA = '#c9673d', BRICK = '#93432a', CRUST = '#4f3d37', LAVA = '#ff6a1a', HOT = '#ffd34d';

  // two square sockets, glowing eyes, and the blink lids
  const sockets = (x, y, gap, lidc, glow, r) =>
    `<path d="M${x} ${y} h16 v11 h-16 Z" fill="${SOCK}" stroke-width="3"/>` +
    `<path d="M${x + gap} ${y} h16 v11 h-16 Z" fill="${SOCK}" stroke-width="3"/>` +
    `<g stroke="none" fill="${glow || GLOW}"><circle cx="${x + 10}" cy="${y + 5.5}" r="${r || 3.4}"/><circle cx="${x + gap + 10}" cy="${y + 5.5}" r="${r || 3.4}"/></g>` +
    K.lid(x + 8, y + 5.5, 9, 6, lidc) + K.lid(x + gap + 8, y + 5.5, 9, 6, lidc);
  const sigil = (x, y, c) =>
    `<circle cx="${x}" cy="${y}" r="4.5" fill="none" stroke="${c || GLOW}" stroke-width="2.6"/>` +
    `<path d="M${x - 10} ${y} H${x - 7} M${x + 7} ${y} H${x + 10} M${x} ${y - 9} V${y - 7}" fill="none" stroke="${c || GLOW}" stroke-width="2.6"/>`;

  return {
    // Quake: the clay core has grown stone. A squat wedge of a body, boulder shoulders, a heavy stone brow and two
    // huge fists planted on the ground, with cracks running out from under it.
    golem_quake: {
      body: K.svg(`
        <path d="M12 40 L8 70 L26 72 L28 44 Z" fill="${STONE_D}"/>
        <path d="M88 40 L92 70 L74 72 L72 44 Z" fill="${STONE_D}"/>
        <path d="M27 28 C27 16 36 12 50 12 C64 12 73 16 73 28 L82 80 C82 89 70 92 50 92 C30 92 18 89 18 80 Z" fill="${CLAY}"/>
        <path d="M30 92 L34 84 L30 76 M50 92 L53 84 L49 78 M70 92 L66 84 L71 76" fill="none" stroke="${STONE_D}" stroke-width="3.2"/>
        ${sockets(32, 42, 24)}
        <path d="M25 33 C38 30 62 29 76 31 L78 41 C64 44 40 45 24 42 Z" fill="${STONE}"/>
        <path d="M44 40 L50 36 L56 40" fill="none" stroke="${STONE_D}" stroke-width="2.4"/>
        ${sigil(50, 22)}
        <path d="M44 15 L40 20 L43 23 M56 15 L60 20 L57 23" fill="none" stroke="${GLOW}" stroke-width="2.2"/>
        <rect x="36" y="60" width="32" height="10" rx="2" fill="${SOCK}" stroke-width="3"/>
        <path d="M37 65 H67 M44 60.5 V69.5 M52 60.5 V69.5 M60 60.5 V69.5" fill="none" stroke="#e9dcc2" stroke-width="2.2"/>
        <ellipse cx="19" cy="40" rx="12" ry="10" fill="${STONE}"/>
        <ellipse cx="81" cy="40" rx="12" ry="10" fill="${STONE}"/>
        <path d="M3 76 C2 63 12 58 22 60 C31 62 33 72 31 82 C29 91 18 93 10 91 C4 89 3 84 3 76 Z" fill="${STONE}"/>
        <path d="M97 74 C98 61 88 56 78 58 C69 60 67 70 69 80 C71 90 82 93 90 91 C96 89 97 82 97 74 Z" fill="${STONE}"/>
        <path d="M9 69 C13 67 18 67 22 70 M8 78 C12 76 17 76 21 79 M76 67 C80 65 85 65 89 68 M77 76 C81 74 86 74 90 77" fill="none" stroke="${STONE_D}" stroke-width="2.4"/>
        ${K.line('M14 90 L9 87 L6 92 L1 88 M86 90 L91 87 L94 92 L99 88 M33 91 L38 88 L42 92 M67 91 L62 88 L58 92', STONE_D, 3)}
        <g fill="#d8cfc0" stroke-width="2.4" no-shade="1">
          <path d="M1 92 C-2 92 -2 86 2 86 C2 82 8 81 9 84 C12 82 16 85 14 88 C16 89 15 92 13 92 Z" no-shade="1"/>
          <path d="M99 92 C102 92 102 86 98 86 C98 82 92 81 91 84 C88 82 84 85 86 88 C84 89 85 92 87 92 Z" no-shade="1"/>
        </g>
        ${K.gloss(14, 36, 4, 6, -30, 0.35)}${K.gloss(32, 22, 4, 8, -30, 0.3)}`, { fit: 0.93 }),
    },

    // Magnet-golem: iron has swallowed the stone. A blocky iron hulk with square riveted pauldrons, a helm crowned by
    // a horseshoe crest, clay showing only in the face plate, an iron block fist, and a huge horseshoe magnet hand
    // pulling bolts in through its field.
    golem_magnet: {
      body: K.svg(`
        <path d="M8 42 H22 V68 H8 Z" fill="#5d6973"/>
        <path d="M18 30 L82 30 L86 80 C86 88 70 91 50 91 C30 91 14 88 14 80 Z" fill="${IRON}"/>
        <path d="M50 66 V90 M17 74 H84" fill="none" stroke="${CLAY}" stroke-width="3"/>
        <g stroke="none" fill="#3c444c"><circle cx="45" cy="70" r="1.8"/><circle cx="55" cy="70" r="1.8"/><circle cx="45" cy="84" r="1.8"/><circle cx="55" cy="84" r="1.8"/><circle cx="22" cy="78" r="1.8"/><circle cx="32" cy="78" r="1.8"/></g>
        <path d="M23 36 H77 V54 C77 57 75 59 72 59 H28 C25 59 23 57 23 54 Z" fill="${CLAY}"/>
        <path d="M26 36 V26 C26 21 31 18 38 18 H62 C69 18 74 21 74 26 V36 Z" fill="${IRON_L}"/>
        <path d="M38 20 V12 A12 12 0 0 1 62 12 V20 H55 V12 A5 5 0 0 0 45 12 V20 Z" fill="${RED}"/>
        <path d="M38 14 H45 V20 H38 Z M55 14 H62 V20 H55 Z" fill="${STEEL}" stroke-width="3"/>
        ${sigil(50, 26, '#ffe58a')}
        <path d="M22 31 H78 V37 H22 Z" fill="${IRON}"/>
        <g stroke="none" fill="#3c444c"><circle cx="27" cy="34" r="1.6"/><circle cx="73" cy="34" r="1.6"/></g>
        ${sockets(28, 40, 27, CLAY)}
        <rect x="32" y="62" width="26" height="7" rx="1.5" fill="${SOCK}" stroke-width="3"/>
        <path d="M33 65.5 H57 M39 62.5 V68.5 M45 62.5 V68.5 M51 62.5 V68.5" fill="none" stroke="#e9dcc2" stroke-width="2"/>
        <rect x="0" y="24" width="24" height="21" rx="4" fill="${IRON_L}"/>
        <path d="M2 34.5 H22" fill="none" stroke-width="2.4"/>
        <g stroke="none" fill="#3c444c"><circle cx="6" cy="29" r="1.8"/><circle cx="18" cy="29" r="1.8"/><circle cx="6" cy="40" r="1.8"/><circle cx="18" cy="40" r="1.8"/></g>
        <rect x="76" y="24" width="24" height="21" rx="4" fill="${IRON_L}"/>
        <path d="M78 34.5 H98" fill="none" stroke-width="2.4"/>
        <g stroke="none" fill="#3c444c"><circle cx="82" cy="29" r="1.8"/><circle cx="94" cy="29" r="1.8"/><circle cx="82" cy="40" r="1.8"/><circle cx="94" cy="40" r="1.8"/></g>
        <rect x="2" y="64" width="26" height="25" rx="4" fill="${IRON_L}"/>
        <path d="M2 72 H28 M2 80 H28" fill="none" stroke-width="2.4"/>
        <g stroke="none" fill="#3c444c"><circle cx="8" cy="68" r="1.6"/><circle cx="22" cy="68" r="1.6"/></g>
        <path d="M88 52 H76 A19 19 0 0 0 76 90 H88 V80 H76 A9 9 0 0 1 76 62 H88 Z" fill="${RED}"/>
        <path d="M81 52 H88 V62 H81 Z M81 80 H88 V90 H81 Z" fill="${STEEL}" stroke-width="3"/>
        ${K.line('M90 55 C97 61 97 81 90 87', '#4a90d9', 3.5)}
        <g fill="#c9d0d6" stroke-width="2.4">
          <path d="M92 54 l4.3 -1.2 l3.1 3.2 l-1.2 4.3 l-4.3 1.2 l-3.1 -3.2 Z"/>
          <path d="M93 67 l4.4 0 l2.2 3.8 l-2.2 3.8 l-4.4 0 l-2.2 -3.8 Z"/>
          <path d="M92 88 l-1.2 -4.3 l3.1 -3.2 l4.3 1.2 l1.2 4.3 l-3.1 3.2 Z"/>
        </g>
        ${K.gloss(10, 31, 3, 5, -30, 0.4)}${K.gloss(34, 23, 3, 4, -40, 0.4)}${K.gloss(66, 66, 2, 5, -30, 0.35)}`, { fit: 0.93 }),
    },

    // Kiln: fired into a terracotta oven. A glazed beehive dome with brick courses, a chimney puffing smoke, and a
    // fire door for a mouth, burning inside.
    golem_kiln: {
      body: K.svg(`
        <path d="M60 24 V12 H72 V28 Z" fill="${BRICK}"/>
        <path d="M58 12 H74" fill="none" stroke-width="4"/>
        <path d="M72 10 C68 10 68 4 72 4 C73 0 79 -1 80 3 C83 0 89 2 88 6 C91 7 90 12 86 12 H74 C72 12 72 10 72 10 Z" fill="#d6d0c8" stroke-width="2.5" no-shade="1"/>
        <path d="M76 4 C77 2 79 2 80 3" fill="none" stroke-width="2"/>
        ${K.line('M57 1 L61 6 L58 7 L62 11', '#ffe14d', 2.6)}
        <path d="M8 62 C5 50 12 45 21 47 L23 72 C16 76 9 73 8 62 Z" fill="${TERRA}"/>
        <path d="M92 62 C95 50 88 45 79 47 L77 72 C84 76 91 73 92 62 Z" fill="${TERRA}"/>
        <path d="M16 82 C14 54 24 20 50 18 C76 20 86 54 84 82 C84 89 72 92 50 92 C28 92 16 89 16 82 Z" fill="${TERRA}"/>
        <path d="M22 50 C36 46 64 46 78 50 M20 68 C34 64 66 64 80 68" fill="none" stroke="${BRICK}" stroke-width="2.4"/>
        <path d="M30 34 C42 30 58 30 70 34" fill="none" stroke="${BRICK}" stroke-width="2.4"/>
        ${sigil(50, 26, '#ffb02e')}
        ${sockets(31, 38, 23, TERRA, '#ffb02e')}
        <path d="M34 91 V76 C34 64 66 64 66 76 V91 Z" fill="${BRICK}"/>
        <path d="M39 91 V77 C39 69 61 69 61 77 V91 Z" fill="#2a120a"/>
        <path d="M41 91 C39 84 44 80 45 75 C48 79 49 82 51 78 C53 82 56 79 56 74 C60 79 61 86 59 91 Z" fill="${LAVA}" stroke="none"/>
        <path d="M45 91 C44 87 47 85 48 82 C50 85 52 84 53 82 C55 86 55 89 54 91 Z" fill="${HOT}" stroke="none"/>
        ${K.gloss(30, 44, 4.5, 12, -20, 0.5)}${K.gloss(63, 17, 1.5, 3.5, -10, 0.4)}`, { fit: 0.93 }),
    },

    // Lava-golem: the kiln burst. A black-crusted volcano of a body erupting from its crater, lava running down it
    // through glowing cracks, the stitched mouth now a seam of fire, and a pool of lava where it stands.
    golem_lava: {
      body: K.svg(`
        <path d="M4 89 C4 85 16 85 28 87 C40 86 60 86 72 87 C84 85 96 85 96 89 C96 92 4 92 4 89 Z" fill="${LAVA}" no-shade="1"/>
        <path d="M6 62 C3 48 13 42 23 46 L27 70 C20 78 8 74 6 62 Z" fill="${CRUST}"/>
        <path d="M94 62 C97 48 87 42 77 46 L73 70 C80 78 92 74 94 62 Z" fill="${CRUST}"/>
        <path d="M12 56 L16 62 L13 68 M88 56 L84 62 L87 68" fill="none" stroke="${LAVA}" stroke-width="3.2"/>
        <path d="M12 86 C16 62 24 34 33 22 L67 22 C76 34 84 62 88 86 C88 90 76 92 50 92 C24 92 12 90 12 86 Z" fill="${CRUST}"/>
        <path d="M37 22 C34 12 41 7 45 11 C45 2 56 0 56 8 C60 3 67 8 63 14 C66 17 65 20 63 22 Z" fill="${LAVA}"/>
        <path d="M43 22 C42 16 46 14 48 16 C49 10 55 10 55 15 C58 14 59 18 57 22 Z" fill="${HOT}" stroke="none"/>
        <circle cx="30" cy="9" r="3" fill="${LAVA}" stroke-width="2.5"/>
        <circle cx="72" cy="6" r="2.6" fill="${LAVA}" stroke-width="2.5"/>
        <ellipse cx="50" cy="22" rx="17" ry="4.5" fill="${LAVA}" no-shade="1"/>
        <path d="M36 23 C35 28 38 31 36 36 C40 37 42 32 42 25 Z M60 23 C61 30 58 34 61 40 C65 40 66 32 64 24 Z" fill="${LAVA}" stroke-width="2.6"/>
        ${K.line('M22 78 L28 70 L24 62 M76 80 L72 70 L78 62 M30 90 L36 82 M68 90 L63 82', LAVA, 3.2)}
        ${K.line('M50 72 C45 78 55 83 49 91', LAVA, 4.5)}
        <path d="M22 78 L28 70 L24 62 M76 80 L72 70 L78 62 M50 72 C45 78 55 83 49 91" fill="none" stroke="${HOT}" stroke-width="1.6"/>
        ${sockets(32, 41, 24, CRUST, '#fff4b8', 4)}
        <g stroke="none" fill="${LAVA}" opacity=".55"><rect x="32" y="52" width="16" height="2"/><rect x="56" y="52" width="16" height="2"/></g>
        ${K.line('M38 66 C46 69 58 69 66 66', LAVA, 3.5)}
        <path d="M44 63 V70 M51 64 V71 M58 64 V71" fill="none" stroke-width="2.4"/>
        <circle cx="50" cy="34" r="4.5" fill="none" stroke="${HOT}" stroke-width="2.6"/>
        <path d="M40 34 H43 M57 34 H60" fill="none" stroke="${HOT}" stroke-width="2.6"/>`, { fit: 0.93 }),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Lodestone: the iron has gone and the raw magnet is left. Black faceted rock in pieces that hang together in
    // their own field: a head, a body and two fists, with the arrows it has pulled out of the air stuck in it.
    golem_lodestone: {
      body: K.svg(`
        ${K.line('M15 34 C3 50 3 72 15 88', '#4a90d9', 3)}${K.line('M85 34 C97 50 97 72 85 88', RED, 3)}
        <path d="M24 54 L38 47 L62 47 L77 55 L82 76 L70 90 L31 90 L18 76 Z" fill="#465261"/>
        <path d="M38 47 L44 61 L31 90 M62 47 L58 62 L70 90 M44 61 L58 62 M18 76 L44 61 M82 76 L58 62" fill="none" stroke="#2f3742" stroke-width="2.4"/>
        <path d="M27 54 l-3 -6 M34 49 l-1 -7 M66 48 l2 -7 M74 54 l4 -6 M22 62 l-6 -3 M79 62 l6 -3" fill="none" stroke-width="2.4"/>
        ${sigil(51, 74, '#ffe58a')}
        <path d="M29 15 L46 8 L66 10 L77 22 L73 38 L55 43 L34 41 L25 29 Z" fill="#5b6878"/>
        <path d="M46 8 L50 16 L66 10 M25 29 L33 20 M77 22 L69 20" fill="none" stroke="#2f3742" stroke-width="2.4"/>
        <path d="M33 19 H69 V36 C69 38 67 39 65 39 H37 C35 39 33 38 33 36 Z" fill="${CLAY}"/>
        ${sockets(34, 21, 19, CLAY)}
        <path d="M42 35.5 H60 M46 33.5 V37.5 M51 33.5 V37.5 M56 33.5 V37.5" fill="none" stroke-width="2.2"/>
        <g fill="#c9d0d6" stroke-width="2.2"><path d="M18 42 l4 -2 l3 3 l-2 4 l-4 0 Z"/><path d="M82 44 l-4 -3 l-3 3 l2 4 l4 0 Z"/><path d="M50 43 l3 2 l-3 2 l-3 -2 Z"/></g>
        <path d="M2 60 L11 53 L20 59 L20 72 L11 79 L2 72 Z" fill="#5b6878"/>
        <path d="M2 60 L11 53 L20 59 L20 63 L2 64 Z" fill="${RED}" stroke-width="3"/>
        <path d="M98 60 L89 53 L80 59 L80 72 L89 79 L98 72 Z" fill="#5b6878"/>
        <path d="M98 60 L89 53 L80 59 L80 63 L98 64 Z" fill="${STEEL}" stroke-width="3"/>
        ${K.line('M64 72 L88 88', '#b07a3e', 2)}<path d="M84 82 l6 2 l-1 6 M80 79 l6 2 l-1 6" fill="none" stroke="#e9dcc2" stroke-width="2"/>
        ${K.line('M34 70 L14 90', '#b07a3e', 2)}<path d="M19 80 l-6 3 l2 6 M23 76 l-6 3 l2 6" fill="none" stroke="#e9dcc2" stroke-width="2"/>
        ${K.gloss(36, 14, 3, 5, -35, 0.4)}${K.gloss(28, 62, 2.5, 6, -30, 0.3)}`, { fit: 0.93 }),
    },
    // Volcano: the lava-golem in full eruption. The cone has slumped wide under a black ash cloud, a fountain of fire
    // stands in the crater, obsidian spikes have pushed out of its shoulders and burning rock is in the air.
    golem_volcano: {
      body: K.svg(`
        <path d="M4 89 C4 85 16 85 28 87 C40 86 60 86 72 87 C84 85 96 85 96 89 C96 92 4 92 4 89 Z" fill="${LAVA}" no-shade="1"/>
        <path d="M17 70 L3 50 L25 58 Z M83 70 L97 50 L75 58 Z" fill="#2b2326"/>
        <path d="M8 87 C12 66 22 46 33 38 L67 38 C78 46 88 66 92 87 C92 90 76 92 50 92 C24 92 8 90 8 87 Z" fill="${CRUST}"/>
        <path d="M41 38 C39 30 43 27 44 22 L56 22 C57 27 61 30 59 38 Z" fill="${LAVA}"/>
        <path d="M46 38 C45 32 48 29 48 24 H52 C52 29 55 32 54 38 Z" fill="${HOT}" stroke="none"/>
        <path d="M30 26 C19 27 17 15 27 13 C25 4 39 0 45 6 C51 -1 65 1 66 9 C76 6 83 16 75 22 C79 28 69 31 63 27 C59 31 51 31 48 27 C43 31 34 31 30 26 Z" fill="#5a5057" no-shade="1"/>
        <path d="M33 16 C36 13 40 13 43 15 M55 12 C58 10 62 10 64 13" fill="none" stroke="#3c3439" stroke-width="2.2"/>
        ${K.line('M49 9 L53 14 L49 16 L53 22', '#ffe14d', 2.2)}
        <ellipse cx="50" cy="38" rx="17" ry="4.5" fill="${LAVA}" no-shade="1"/>
        <path d="M36 39 C35 45 38 48 36 53 C40 54 42 49 42 41 Z M60 39 C61 46 58 50 61 56 C65 56 66 48 64 40 Z" fill="${LAVA}" stroke-width="2.6"/>
        ${K.line('M20 82 L27 72 L22 64 L28 56 M80 82 L73 72 L78 64 L72 56', LAVA, 3.2)}
        <path d="M20 82 L27 72 L22 64 L28 56 M80 82 L73 72 L78 64 L72 56" fill="none" stroke="${HOT}" stroke-width="1.6"/>
        ${sockets(32, 55, 24, CRUST, '#fff4b8', 4)}
        <circle cx="50" cy="48" r="4" fill="none" stroke="${HOT}" stroke-width="2.6"/>
        <path d="M34 75 L41 71 L46 76 L52 71 L58 76 L63 71 L67 77 C60 85 42 85 34 78 Z" fill="${HOT}" stroke-width="3"/>
        <path d="M40 78 C46 81 56 81 62 78" fill="none" stroke="${LAVA}" stroke-width="2.4"/>
        <g fill="${LAVA}" stroke-width="2.5"><circle cx="7" cy="30" r="3.6"/><circle cx="93" cy="36" r="3.2"/><circle cx="88" cy="12" r="2.6"/><circle cx="12" cy="10" r="2.4"/></g>
        <path d="M11 34 L17 42 M89 40 L84 47" fill="none" stroke="${LAVA}" stroke-width="2.4"/>`, { fit: 0.93 }),
    },
    // ---- /third steps ----
  };
});
})();
