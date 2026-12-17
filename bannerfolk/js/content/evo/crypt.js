/* Bannerfolk · evolution drawings: the Crypt's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2) */
(function () {
'use strict';
FO.addArt(K => {
  // the family: a little stone house with a pitched roof and a dark doorway something is climbing out of
  const door = (x, y, w, h, c) => `<path d="M${x} 91 V${y + w / 2} C${x} ${y - w * 0.1} ${x + w} ${y - w * 0.1} ${x + w} ${y + w / 2} V91 Z" fill="${c || '#1f1c24'}"/>`;
  const peep = (x, y, c) => `<g stroke="none" fill="${c}"><circle cx="${x}" cy="${y}" r="2.4"/><circle cx="${x + 10}" cy="${y}" r="2.4"/></g>`;
  const hand = (x, c) => `<path d="M${x} 80 C${x} 74 ${x + 4} 72 ${x + 6} 76 C${x + 6} 70 ${x + 10} 70 ${x + 11} 75 C${x + 12} 70 ${x + 16} 71 ${x + 16} 76 C${x + 18} 73 ${x + 21} 75 ${x + 20} 80 L${x + 20} 91 H${x} Z" fill="${c}" stroke-width="2.5"/>`;
  const skull = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0 C-7 -9 7 -9 7 0 C7 4 5 5 4 6 V9 H-4 V6 C-5 5 -7 4 -7 0 Z" fill="#f4f1e6" stroke-width="2.2"/><g stroke="none" fill="#1f1c24"><circle cx="-3" cy="0" r="1.9"/><circle cx="3" cy="0" r="1.9"/></g></g>`;
  return {
    // Ossuary: built of its dead. The walls are courses of skulls and long bones, the lintel is a thigh bone, and
    // a pile of loose ones is climbing out.
    crypt_ossuary: {
      body: K.svg(`
        <path d="M14 40 H86 V91 H14 Z" fill="#e3dccb"/>
        <path d="M6 42 L50 8 L94 42 Z" fill="#cfc8bb"/>
        ${skull(24, 52, 1)}${skull(40, 50, 1)}${skull(60, 50, 1)}${skull(76, 52, 1)}${skull(22, 72, 0.9)}${skull(78, 72, 0.9)}
        <path d="M14 62 H86 M14 82 H30 M70 82 H86" fill="none" stroke="#a89f8a" stroke-width="2"/>
        ${door(36, 60, 28)}
        <path d="M30 60 H70" fill="none" stroke-width="8"/><path d="M30 60 H70" fill="none" stroke="#f4f1e6" stroke-width="4"/>
        <g stroke-width="2" fill="#f4f1e6"><circle cx="30" cy="60" r="3.4"/><circle cx="70" cy="60" r="3.4"/></g>
        ${skull(50, 80, 1.1)}
        <path d="M40 90 L46 86 M54 86 L60 90" fill="none" stroke="#f4f1e6" stroke-width="3"/>
        ${skull(50, 26, 1.1)}`, { fit: 0.94 }),
    },
    // Catacomb: it goes down a long way. Low and wide, a stair dropping into the dark, rows of niches with a
    // skull in each and candles burning on the step.
    crypt_catacomb: {
      body: K.svg(`
        <path d="M6 44 H96 V91 H6 Z" fill="#a8a294"/>
        <path d="M2 46 C20 22 82 22 100 46 Z" fill="#bdb6a6"/>
        <g stroke-width="2.4" fill="#1f1c24"><path d="M12 54 H26 V68 H12 Z"/><path d="M12 74 H26 V88 H12 Z"/><path d="M76 54 H90 V68 H76 Z"/><path d="M76 74 H90 V88 H76 Z"/></g>
        ${skull(19, 61, 0.7)}${skull(19, 81, 0.7)}${skull(83, 61, 0.7)}${skull(83, 81, 0.7)}
        <path d="M32 91 V58 C32 46 70 46 70 58 V91 Z" fill="#1f1c24"/>
        <path d="M36 91 V84 H66 V91 M40 84 V78 H62 V84 M44 78 V73 H58 V78" fill="none" stroke="#6e6a62" stroke-width="2.4"/>
        ${peep(46, 66, '#9ff3e2')}
        <path d="M28 91 V84 M74 91 V84" fill="none" stroke-width="5"/><path d="M28 91 V84 M74 91 V84" fill="none" stroke="#f4f1e6" stroke-width="2.4"/>
        <path d="M28 82 C26 78 30 78 28 74 M74 82 C72 78 76 78 74 74" fill="none" stroke="#ffb347" stroke-width="2.6"/>
        <path d="M50 28 V40 M45 33 H55" fill="none" stroke="#6e6a62" stroke-width="3.5"/>`, { fit: 0.92 }),
    },
    // Mausoleum: somebody important is in here. Four columns, a dome, bronze doors standing open, and a very large
    // bony hand coming round one of them.
    crypt_mausoleum: {
      body: K.svg(`
        <path d="M24 36 C24 12 78 12 78 36 Z" fill="#d8d2c4"/>
        <path d="M51 14 V2 M46 6 H56" fill="none" stroke="#c9a84a" stroke-width="3.4"/>
        <path d="M6 36 H96 V46 H6 Z" fill="#cfc8bb" stroke-width="3.5"/>
        <path d="M12 46 H90 V91 H12 Z" fill="#b9b4a8"/>
        <g stroke-width="3" fill="#e8e2d4"><path d="M12 46 H22 V91 H12 Z"/><path d="M28 46 H36 V91 H28 Z"/><path d="M66 46 H74 V91 H66 Z"/><path d="M80 46 H90 V91 H80 Z"/></g>
        <path d="M38 91 V56 H64 V91 Z" fill="#1f1c24"/>
        <path d="M38 56 L30 62 V91 L38 91 Z M64 56 L72 62 V91 L64 91 Z" fill="#a8763a" stroke-width="2.6"/>
        ${peep(46, 66, '#9ff3e2')}
        <path d="M56 86 C56 74 60 72 62 78 C62 68 68 68 68 78 C70 72 74 74 73 82 L72 91 H56 Z" fill="#f4f1e6" stroke-width="2.6"/>
        <path d="M16 88 C22 86 24 90 28 88 M78 60 C82 60 84 64 82 68" fill="none" stroke="#6f9a5e" stroke-width="3"/>`, { fit: 0.92 }),
    },
    // Sealed vault: nothing gets in. The doorway is an iron door barred and chained with a great padlock, the stone
    // banded with iron and white with frost.
    crypt_vault: {
      body: K.svg(`
        <path d="M14 40 H86 V91 H14 Z" fill="#9fb0bc"/>
        <path d="M6 42 L50 8 L94 42 Z" fill="#b8c8d2"/>
        <path d="M14 52 H86 M14 78 H86" fill="none" stroke-width="7"/><path d="M14 52 H86 M14 78 H86" fill="none" stroke="#5f6672" stroke-width="3.4"/>
        ${door(34, 58, 32, 0, '#6e7480')}
        <path d="M50 58 V91 M34 70 H66" fill="none" stroke="#3a3e48" stroke-width="2.6"/>
        <path d="M32 62 L68 88 M68 62 L32 88" fill="none" stroke-width="6"/><path d="M32 62 L68 88 M68 62 L32 88" fill="none" stroke="#8f96a3" stroke-width="2.6" stroke-dasharray="5 3"/>
        <path d="M44 70 H56 V82 H44 Z" fill="#c9a84a" stroke-width="2.6"/><path d="M46 70 C46 62 54 62 54 70" fill="none" stroke-width="2.8"/><circle cx="50" cy="76" r="1.8" fill="#1c1d22" stroke="none"/>
        <path d="M22 40 L24 47 L27 40 L30 46 L33 40 M68 40 L71 46 L74 40 L77 47 L80 40 M10 42 L12 48 M90 42 L88 48" fill="#ffffff" stroke-width="1.8"/>
        <g stroke="none" fill="#ffffff"><circle cx="20" cy="64" r="2"/><circle cx="80" cy="66" r="2.2"/><circle cx="24" cy="86" r="1.8"/><circle cx="50" cy="24" r="2.4"/></g>`, { fit: 0.94 }),
    },
    // Plague-pit: no building at all. A hole with boards thrown over it, a crooked warning post, lime on the edge,
    // and green hands coming up between the planks.
    crypt_pit: {
      body: K.svg(`
        <path d="M4 70 C4 54 26 46 50 46 C74 46 96 54 96 70 C96 86 74 92 50 92 C26 92 4 86 4 70 Z" fill="#8a7a5a"/>
        <path d="M14 70 C14 60 30 54 50 54 C70 54 86 60 86 70 C86 80 70 86 50 86 C30 86 14 80 14 70 Z" fill="#1c1a16"/>
        <path d="M10 60 C18 54 26 52 34 52 M70 52 C78 52 86 56 92 62" fill="none" stroke="#f4f1e6" stroke-width="3.4"/>
        <path d="M18 58 L46 84 L54 78 L26 52 Z M82 58 L58 86 L50 80 L74 52 Z" fill="#9a7a4a" stroke-width="2.8"/>
        ${hand(40, '#8fbf7a')}
        <path d="M64 78 C64 72 68 70 69 76 C70 70 74 71 74 77 L74 86 H64 Z" fill="#8fbf7a" stroke-width="2.4"/>
        <path d="M22 50 V18" fill="none" stroke-width="7"/><path d="M22 50 V18" fill="none" stroke="#6b4a35" stroke-width="3.4"/>
        <path d="M8 12 H38 V30 H8 Z" fill="#f4ecd0" stroke-width="3" transform="rotate(-8 22 20)"/>
        <path d="M17 16 L27 26 M27 16 L17 26" fill="none" stroke="#c8102e" stroke-width="3.4" transform="rotate(-8 22 20)"/>
        <g stroke="none" fill="#a8d84a" opacity=".6"><circle cx="60" cy="40" r="5"/><circle cx="72" cy="32" r="3.6"/><circle cx="48" cy="34" r="3"/></g>`, { fit: 0.92 }),
    },
    // Charnel-house: they roofed the pit. A plank shed on posts over the hole with a dead-cart beside it, a lantern
    // hung in the door and more green hands than before.
    crypt_charnel: {
      body: K.svg(`
        <path d="M6 76 C6 66 26 60 50 60 C74 60 94 66 94 76 C94 88 74 92 50 92 C26 92 6 88 6 76 Z" fill="#8a7a5a"/>
        <path d="M16 76 C16 70 30 66 50 66 C70 66 84 70 84 76 C84 84 70 88 50 88 C30 88 16 84 16 76 Z" fill="#1c1a16"/>
        <path d="M16 78 V30 M84 78 V30" fill="none" stroke-width="8"/><path d="M16 78 V30 M84 78 V30" fill="none" stroke="#6b4a35" stroke-width="4"/>
        <path d="M4 34 L50 6 L96 34 L90 40 H10 Z" fill="#7a5a3a"/>
        <path d="M22 28 L50 12 L78 28 M30 36 L50 22 L70 36" fill="none" stroke="#5a3e24" stroke-width="2.4"/>
        <path d="M50 40 V50" fill="none" stroke-width="2.6"/><path d="M45 50 H55 V60 H45 Z" fill="#b8ff7a" stroke-width="2.4"/>
        ${hand(28, '#8fbf7a')}${hand(54, '#7dad69')}
        <path d="M84 70 H102 L98 82 H86 Z" fill="#9a7a4a" stroke-width="2.6"/><circle cx="94" cy="88" r="5" fill="#6b4a35" stroke-width="2.6"/>
        <path d="M88 70 C88 64 96 64 96 70" fill="none" stroke="#8fbf7a" stroke-width="4"/>
        <g stroke="none" fill="#a8d84a" opacity=".55"><circle cx="34" cy="50" r="5"/><circle cx="68" cy="48" r="4"/></g>`, { fit: 0.9 }),
    },
  };
});
})();
