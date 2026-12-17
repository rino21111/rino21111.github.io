/* Bannerfolk · evolution drawings: the Banshee's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees) */
(function () {
'use strict';
FO.addArt(K => {
  // the family's face: two hollow eyes with a spark in each, and a mouth that is open more or less
  const sockets = (x1, x2, y, rx, ry, skin, spark) => `
      <ellipse cx="${x1}" cy="${y}" rx="${rx}" ry="${ry}" fill="#22303a" stroke-width="2.5"/>
      <ellipse cx="${x2}" cy="${y}" rx="${rx}" ry="${ry}" fill="#22303a" stroke-width="2.5"/>
      <g stroke="none" fill="${spark}"><circle cx="${x1 + 1}" cy="${y + 2}" r="2.2"/><circle cx="${x2 + 1}" cy="${y + 2}" r="2.2"/></g>
      ${K.lid(x1, y, rx, ry, skin)}${K.lid(x2, y, rx, ry, skin)}`;
  const skull = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 -1 C-6 -8 6 -8 6 -1 C6 3 4 4 3 5 L3 8 H-3 L-3 5 C-4 4 -6 3 -6 -1 Z" fill="#f4f1e6" stroke-width="2"/><circle cx="-2.4" cy="-1" r="1.5" fill="#22303a" stroke="none"/><circle cx="2.4" cy="-1" r="1.5" fill="#22303a" stroke="none"/></g>`;
  return {
    // Shrieker: all mouth. The same pale sheet, bent forward into the scream, hair blown straight back by it, and the
    // sound coming off her in three wide rings.
    bansh_shrieker: {
      body: K.svg(`
        <path d="M34 26 C16 18 4 22 0 34 C10 30 20 32 30 38 Z" fill="#6fae9c"/>
        <path d="M30 38 C12 36 2 46 2 60 C10 50 20 48 30 50 Z" fill="#6fae9c"/>
        <path d="M32 52 C16 54 8 66 10 80 C16 70 24 66 32 64 Z" fill="#6fae9c"/>
        <path d="M22 62 C20 32 36 10 56 10 C74 10 84 28 82 56 L80 88 L71 80 L62 91 L52 82 L43 91 L34 80 L22 89 Z" fill="#d3f2e6"/>
        <path d="M36 34 C32 22 42 12 56 11 C46 16 42 24 42 34 Z" fill="#6fae9c" stroke-width="2.5"/>
        ${sockets(50, 70, 36, 5.5, 6, '#d3f2e6', '#9ff3e2')}
        <path d="M42 26 L55 32 M78 26 L65 32" fill="none" stroke-width="3"/>
        <ellipse cx="61" cy="62" rx="11" ry="16" fill="#22303a" stroke-width="2.8"/>
        <path d="M54 50 L57 55 L60 50 M62 50 L65 55 L68 50" fill="#f4f1e6" stroke-width="1.6"/>
        <path d="M84 50 C89 56 89 68 84 74 M90 42 C98 52 98 72 90 82 M96 34 C106 48 106 76 96 90" fill="none" stroke="#7b5fc4" stroke-width="3" stroke-linecap="round"/>
        ${K.gloss(34, 30, 5, 10, -20, 0.5)}`, { fit: 0.9 }),
    },
    // Death-knell: she has taken to announcing them. A dark hood over the pale face, the mouth still open, and a
    // bronze hand-bell held out, swinging.
    bansh_knell: {
      body: K.svg(`
        <path d="M28 34 C10 32 2 50 6 76 C12 64 18 60 26 58 Z" fill="#3f5d66"/>
        <path d="M20 62 C20 32 34 12 53 12 C72 12 84 32 84 62 L84 88 L74 80 L64 91 L54 82 L44 91 L34 80 L22 89 Z" fill="#cfe4e2"/>
        <path d="M22 50 C20 24 36 6 54 6 C72 6 86 24 84 50 C78 30 68 22 54 22 C40 22 28 30 22 50 Z" fill="#3f5d66"/>
        <path d="M22 50 C18 62 18 74 22 86 L30 78 C26 68 26 58 28 46 Z" fill="#3f5d66" stroke-width="2.6"/>
        ${sockets(45, 65, 42, 6, 7.5, '#cfe4e2', '#9ff3e2')}
        <ellipse cx="56" cy="62" rx="6.5" ry="9" fill="#22303a" stroke-width="2.5"/>
        <path d="M70 62 C78 60 84 62 86 66" fill="none" stroke-width="9" stroke-linecap="round"/>
        <path d="M70 62 C78 60 84 62 86 66" fill="none" stroke="#cfe4e2" stroke-width="5" stroke-linecap="round"/>
        <path d="M86 62 V68" fill="none" stroke-width="4" stroke-linecap="round"/>
        <path d="M78 84 C78 74 81 68 87 68 C93 68 96 74 96 84 Z" fill="#c9923a" stroke-width="2.8"/>
        <path d="M76 84 H98" fill="none" stroke-width="3.4" stroke-linecap="round"/>
        <circle cx="87" cy="89" r="2.6" fill="#8a5a1c" stroke-width="2"/>
        <path d="M70 76 C68 80 68 84 70 88 M100 72 C102 76 102 80 100 84" fill="none" stroke="#7b5fc4" stroke-width="2.4" stroke-linecap="round"/>
        ${K.gloss(36, 16, 8, 3, -30, 0.3)}`, { fit: 0.92 }),
    },
    // Dread queen: the hood became a crown. Tall black iron points set with violet, a long dark veil, a pale lilac
    // shroud, lit violet eyes, and three rings of sound: she only needs three.
    bansh_queen: {
      body: K.svg(`
        <path d="M26 30 C8 30 0 52 4 82 C10 68 16 62 24 60 Z" fill="#4a3a78"/>
        <path d="M80 30 C94 34 98 52 96 78 C92 66 88 62 82 60 Z" fill="#4a3a78"/>
        <path d="M20 62 C20 34 34 16 52 16 C70 16 84 34 84 62 L84 88 L74 80 L64 91 L54 82 L44 91 L34 80 L22 89 Z" fill="#e6dcf5"/>
        <path d="M30 28 L26 4 L38 16 L44 0 L52 14 L60 0 L66 16 L78 4 L74 28 C62 20 42 20 30 28 Z" fill="#2b2a30" stroke-width="2.8"/>
        <g fill="#b48cff" stroke-width="1.6"><circle cx="44" cy="12" r="2.6"/><circle cx="60" cy="12" r="2.6"/><circle cx="52" cy="20" r="2.2"/></g>
        ${sockets(44, 64, 44, 6.5, 8, '#e6dcf5', '#c9a8ff')}
        <path d="M36 34 L50 38 M72 34 L58 38" fill="none" stroke-width="2.8"/>
        <ellipse cx="54" cy="66" rx="7.5" ry="11" fill="#22303a" stroke-width="2.5"/>
        <path d="M30 78 C40 84 66 84 76 78" fill="none" stroke="#b48cff" stroke-width="2.4"/>
        <path d="M88 54 C92 58 92 66 88 70 M93 48 C99 56 99 68 93 76 M98 42 C106 54 106 70 98 82" fill="none" stroke="#7b2ff7" stroke-width="2.8" stroke-linecap="round"/>
        ${K.gloss(32, 34, 5, 10, -20, 0.5)}`, { fit: 0.9 }),
    },
    // Omen: she has stopped screaming and started pointing. Blue-grey, the mouth a small shut line, one long arm
    // out with a finger on the end of it, and over the finger the mark she leaves.
    bansh_omen: {
      body: K.svg(`
        <path d="M30 30 C10 28 2 48 6 76 C12 64 18 58 26 56 Z" fill="#6f7fb0"/>
        <path d="M26 24 C12 16 4 26 2 38 C10 32 18 32 26 36 Z" fill="#6f7fb0"/>
        <path d="M20 60 C20 30 34 10 52 10 C70 10 80 30 80 58 L80 88 L71 80 L62 91 L52 82 L43 91 L34 80 L22 89 Z" fill="#cfd9ea"/>
        <path d="M34 34 C30 22 40 12 52 11 C44 16 40 24 40 34 Z" fill="#6f7fb0" stroke-width="2.5"/>
        ${sockets(45, 65, 42, 6.5, 8, '#cfd9ea', '#c9a8ff')}
        <path d="M37 32 L51 34 M73 32 L59 34" fill="none" stroke-width="2.6"/>
        <path d="M50 62 C54 60 58 60 62 62" fill="none" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M70 66 C80 62 88 60 97 58" fill="none" stroke-width="9" stroke-linecap="round"/>
        <path d="M70 66 C80 62 88 60 97 58" fill="none" stroke="#cfd9ea" stroke-width="5" stroke-linecap="round"/>
        ${skull(90, 40, 1)}
        <path d="M90 50 V54" fill="none" stroke="#7b2ff7" stroke-width="2.4" stroke-linecap="round"/>
        ${K.gloss(32, 30, 5, 10, -20, 0.5)}`, { fit: 0.92 }),
    },
    // Grave-singer: the ones she names come when she calls. Pale green now, the mouth a round singing O, a wreath of
    // grave flowers in her hair, a lantern of ghost-light held up, and a small ghost already at her shoulder.
    bansh_grave: {
      body: K.svg(`
        <path d="M30 30 C10 28 2 48 6 76 C12 64 18 58 26 56 Z" fill="#6aa88a"/>
        <path d="M6 30 C6 20 22 20 22 30 L22 44 L18 40 L14 44 L10 40 L6 44 Z" fill="#f4f6fb" stroke-width="2.4"/>
        <g stroke="none" fill="#22303a"><circle cx="11" cy="30" r="1.6"/><circle cx="17" cy="30" r="1.6"/></g>
        <path d="M20 60 C20 30 34 12 52 12 C70 12 80 30 80 58 L80 88 L71 80 L62 91 L52 82 L43 91 L34 80 L22 89 Z" fill="#cfe8d9"/>
        <path d="M30 26 C36 14 66 12 74 24" fill="none" stroke="#3f7a52" stroke-width="5" stroke-linecap="round"/>
        <g fill="#f4f1e6" stroke-width="1.8"><circle cx="36" cy="20" r="3.4"/><circle cx="50" cy="14" r="3.4"/><circle cx="66" cy="17" r="3.4"/></g>
        <g fill="#f2c14e" stroke="none"><circle cx="36" cy="20" r="1.2"/><circle cx="50" cy="14" r="1.2"/><circle cx="66" cy="17" r="1.2"/></g>
        ${sockets(44, 64, 42, 6.5, 8, '#cfe8d9', '#9ff3e2')}
        <circle cx="54" cy="64" r="6" fill="#22303a" stroke-width="2.5"/>
        <path d="M72 62 C80 56 86 52 88 46" fill="none" stroke-width="8" stroke-linecap="round"/>
        <path d="M72 62 C80 56 86 52 88 46" fill="none" stroke="#cfe8d9" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M88 44 V50" fill="none" stroke-width="2.6"/>
        <path d="M81 52 H95 L93 72 H83 Z" fill="#b8f04a" stroke-width="2.8"/>
        <path d="M80 52 H96 M82 72 H94" fill="none" stroke-width="3.4" stroke-linecap="round"/>
        <ellipse cx="88" cy="62" rx="3" ry="5" fill="#f4ffd0" stroke="none"/>
        <path d="M72 30 V20 L78 18 V28" fill="none" stroke="#3f7a52" stroke-width="2.4"/>
        <g fill="#3f7a52" stroke="none"><ellipse cx="70" cy="31" rx="3" ry="2.2"/><ellipse cx="76" cy="29" rx="3" ry="2.2"/></g>
        ${K.gloss(32, 34, 5, 10, -20, 0.5)}`, { fit: 0.93 }),
    },
    // Pale lady: white as the ones she keeps. Long white hair falling both sides, a thin silver circlet, the arm still
    // pointing, and three marks hanging in the air where there used to be one.
    bansh_pale: {
      body: K.svg(`
        <path d="M28 26 C8 30 2 56 8 88 C14 72 20 64 28 62 Z" fill="#dfe4f0"/>
        <path d="M76 26 C88 34 90 56 86 84 C82 70 78 64 74 62 Z" fill="#dfe4f0"/>
        <path d="M20 62 C20 32 34 12 52 12 C70 12 82 32 82 60 L82 88 L72 80 L63 91 L53 82 L44 91 L34 80 L22 89 Z" fill="#f4f6fb"/>
        <path d="M24 44 C22 22 38 10 52 10 C66 10 82 22 80 44 C74 30 64 24 52 24 C40 24 30 30 24 44 Z" fill="#dfe4f0" stroke-width="2.6"/>
        <path d="M30 28 C40 20 64 20 74 28" fill="none" stroke-width="5" stroke-linecap="round"/>
        <path d="M30 28 C40 20 64 20 74 28" fill="none" stroke="#c9ced8" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M52 17 L55 22 L52 27 L49 22 Z" fill="#b48cff" stroke-width="1.6"/>
        ${sockets(44, 64, 44, 6.5, 8, '#f4f6fb', '#ffffff')}
        <path d="M50 64 C54 62 58 62 62 64" fill="none" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M72 68 C80 66 88 66 96 66" fill="none" stroke-width="9" stroke-linecap="round"/>
        <path d="M72 68 C80 66 88 66 96 66" fill="none" stroke="#f4f6fb" stroke-width="5" stroke-linecap="round"/>
        ${skull(90, 48, 0.85)}${skull(96, 30, 0.7)}${skull(84, 16, 0.7)}
        <path d="M32 78 C42 84 64 84 74 78" fill="none" stroke="#c9ced8" stroke-width="2.4"/>
        ${K.gloss(34, 34, 5, 10, -20, 0.4)}`, { fit: 0.9 }),
    },
  };
});
})();
