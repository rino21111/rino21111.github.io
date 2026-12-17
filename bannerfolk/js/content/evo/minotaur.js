/* Bannerfolk · evolution drawings: the Minotaur's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2) */
(function () {
'use strict';
FO.addArt(K => {
  // the family: wide shoulders, a bull's head set low on them, a pale muzzle with a ring
  const torso = c => `<path d="M16 62 C16 46 24 40 34 38 L68 38 C78 40 86 46 86 62 L86 78 C86 88 76 91 51 91 C26 91 16 88 16 78 Z" fill="${c}"/>`;
  const head = (c, ear) => `<path d="M24 34 C24 18 36 10 51 10 C66 10 78 18 78 34 C78 50 70 62 51 62 C32 62 24 50 24 34 Z" fill="${c}"/>
      <path d="M24 30 C14 28 10 34 14 42 C18 38 22 38 26 40 Z M78 30 C88 28 92 34 88 42 C84 38 80 38 76 40 Z" fill="${ear || c}" stroke-width="3"/>`;
  const muzzle = (c, ring) => `<path d="M36 52 C36 44 42 40 52 40 C62 40 70 44 70 52 C70 60 62 66 53 66 C44 66 36 60 36 52 Z" fill="${c}"/>
      <g stroke="none" fill="#5a3a26"><ellipse cx="46" cy="52" rx="2.6" ry="3.4"/><ellipse cx="60" cy="52" rx="2.6" ry="3.4"/></g>${ring ? `<path d="M45 58 C45 68 61 68 61 58" fill="none" stroke="${ring}" stroke-width="3.5"/>` : ''}`;
  const look = (skin, white, brow) => `<circle cx="40" cy="32" r="5" fill="${white}" stroke-width="2.5"/><circle cx="64" cy="32" r="5" fill="${white}" stroke-width="2.5"/>${K.eye(41.5, 33, 2.6)}${K.eye(65.5, 33, 2.6)}${K.lid(40, 32, 5, 5, skin)}${K.lid(64, 32, 5, 5, skin)}<path d="${brow || 'M32 24 L46 29 M72 24 L58 29'}" fill="none" stroke-width="3.5"/>`;
  const horns = (c, d1, d2) => `<path d="${d1}" fill="${c}"/><path d="${d2}" fill="${c}"/>`;
  const H1 = 'M30 24 C16 22 6 12 8 0 C14 8 22 12 34 14 Z', H2 = 'M72 24 C86 22 96 12 94 0 C88 8 80 12 68 14 Z';
  return {
    // Bull: more bull than man. Darker, the head lowered between the shoulders, horns swung forward, steam from the
    // nostrils and a red rag caught on one horn.
    mino_bull: {
      body: K.svg(`
        ${horns('#f4ead2', 'M32 34 C18 36 6 30 2 18 C10 24 22 24 34 24 Z', 'M70 34 C84 36 96 30 100 18 C92 24 80 24 68 24 Z')}
        <path d="M2 18 L-2 30 L8 28 L6 38 L16 30 Z" fill="#c8102e" stroke-width="2.4"/>
        ${torso('#4a3026')}
        <path d="M24 44 C24 28 36 20 51 20 C66 20 78 28 78 44 C78 60 70 72 51 72 C32 72 24 60 24 44 Z" fill="#5a3a2c"/>
        <path d="M36 62 C36 54 42 50 52 50 C62 50 70 54 70 62 C70 70 62 76 53 76 C44 76 36 70 36 62 Z" fill="#c9a88a"/>
        <g stroke="none" fill="#3a2418"><ellipse cx="46" cy="62" rx="2.8" ry="3.6"/><ellipse cx="60" cy="62" rx="2.8" ry="3.6"/></g>
        <path d="M45 68 C45 78 61 78 61 68" fill="none" stroke="#f2c14e" stroke-width="3.5"/>
        <g stroke="none" fill="#ffffff" opacity=".75"><circle cx="34" cy="70" r="5"/><circle cx="26" cy="76" r="3.4"/><circle cx="72" cy="70" r="5"/><circle cx="80" cy="76" r="3.4"/></g>
        <circle cx="40" cy="42" r="5" fill="#ffd0c0" stroke-width="2.5"/><circle cx="64" cy="42" r="5" fill="#ffd0c0" stroke-width="2.5"/>
        ${K.eye(41.5, 43, 2.6)}${K.eye(65.5, 43, 2.6)}${K.lid(40, 42, 5, 5, '#5a3a2c')}${K.lid(64, 42, 5, 5, '#5a3a2c')}
        <path d="M30 32 L46 39 M74 32 L58 39" fill="none" stroke-width="4"/>`, { fit: 0.92 }),
    },
    // Gorer: the horns are the point. Twice as long, curved up to red tips, with somebody's helmet still hanging
    // from one of them.
    mino_gorer: {
      body: K.svg(`
        ${horns('#f4ead2', 'M30 26 C10 26 -2 12 4 -8 C10 6 20 10 36 14 Z', 'M72 26 C92 26 104 12 98 -8 C92 6 82 10 66 14 Z')}
        <path d="M4 -8 C4 0 6 4 10 6 L6 -2 Z M98 -8 C98 0 96 4 92 6 L96 -2 Z" fill="#c8102e" stroke-width="2"/>
        <path d="M86 4 C86 -6 102 -6 102 4 L104 10 H84 Z" fill="#9aa0ab" stroke-width="2.4"/>
        ${torso('#6b3f2c')}${head('#7a4a34')}
        <path d="M38 12 C44 18 58 18 64 12 C58 8 44 8 38 12 Z" fill="#3a2418" stroke-width="2.5"/>
        ${muzzle('#e3c3a2', '#f2c14e')}
        ${look('#7a4a34', '#fff6c9', 'M30 22 L46 30 M74 22 L58 30')}
        <path d="M20 72 C36 78 66 78 84 72" fill="none" stroke="#c8102e" stroke-width="3.5"/>
        <path d="M26 46 L32 50 M24 54 L30 56" fill="none" stroke="#4a2a1c" stroke-width="2.4"/>`, { fit: 0.88 }),
    },
    // Brazen bull: not a beast any more, a furnace cast in the shape of one. Riveted bronze plates, the seams and
    // the eyes glowing orange, a grille for a mouth and heat coming off it.
    mino_brazen: {
      body: K.svg(`
        ${horns('#e0a84a', H1, H2)}
        ${torso('#b8782e')}${head('#c98a3a', '#b8782e')}
        <path d="M51 10 V40 M24 34 H38 M64 34 H78 M16 62 H86 M51 62 V90" fill="none" stroke="#ff8a2a" stroke-width="2.6"/>
        <g stroke="none" fill="#7a4a14"><circle cx="30" cy="22" r="1.8"/><circle cx="72" cy="22" r="1.8"/><circle cx="24" cy="70" r="1.8"/><circle cx="78" cy="70" r="1.8"/><circle cx="40" cy="84" r="1.8"/><circle cx="62" cy="84" r="1.8"/></g>
        <path d="M36 46 H68 V60 C68 64 36 64 36 60 Z" fill="#3a1a0a" stroke-width="3"/>
        <path d="M42 46 V62 M48 46 V63 M54 46 V63 M60 46 V62" fill="none" stroke="#ff8a2a" stroke-width="2.6"/>
        <g stroke-width="2.5" fill="#ffd34d"><circle cx="40" cy="32" r="5"/><circle cx="64" cy="32" r="5"/></g>
        <g stroke="none" fill="#ffffff"><circle cx="40" cy="32" r="2"/><circle cx="64" cy="32" r="2"/></g>
        ${K.lid(40, 32, 5.3, 5.3, '#c98a3a')}${K.lid(64, 32, 5.3, 5.3, '#c98a3a')}
        <path d="M32 24 L46 28 M72 24 L58 28" fill="none" stroke-width="3.5"/>
        <path d="M10 40 C6 34 12 30 8 24 M92 40 C96 34 90 30 94 24 M50 4 C46 0 52 -4 50 -8" fill="none" stroke="#ff8a2a" stroke-width="2.6" opacity=".8"/>`, { fit: 0.9 }),
    },
    // Labyrinth-keeper: it carries the maze with it. A block of dressed stone up on one shoulder, a ring of keys at
    // the belt and brick-dust on its hide.
    mino_keeper: {
      body: K.svg(`
        ${horns('#f4ead2', H1, H2)}
        <path d="M58 6 H98 V34 H58 Z" fill="#b0a590" stroke-width="3.5"/>
        <path d="M58 20 H98 M72 6 V20 M86 20 V34 M66 20 V34" fill="none" stroke="#7d7462" stroke-width="2.4"/>
        ${torso('#8a5a3c')}${head('#9a6a48')}
        ${muzzle('#e3c3a2', '#f2c14e')}
        ${look('#9a6a48', '#fff6c9', 'M32 26 L46 28 M72 24 L58 29')}
        <path d="M20 72 C36 78 66 78 84 72" fill="none" stroke="#6b4228" stroke-width="3.5"/>
        <circle cx="34" cy="80" r="5" fill="none" stroke="#c9a84a" stroke-width="2.6"/>
        <path d="M34 85 V92 M34 89 H38 M30 84 L24 90 M24 90 L27 93" fill="none" stroke="#c9a84a" stroke-width="2.6"/>
        <g stroke="none" fill="#b0a590" opacity=".8"><circle cx="24" cy="50" r="2.4"/><circle cx="30" cy="58" r="1.8"/><circle cx="80" cy="56" r="2"/></g>`, { fit: 0.9 }),
    },
    // Headsman: a black hood over the whole head with the horns pushed through it and two slits to see by, and a
    // broad axe.
    mino_axe: {
      body: K.svg(`
        ${horns('#f4ead2', H1, H2)}
        ${torso('#6b4a3c')}
        <path d="M22 36 C22 16 36 8 51 8 C66 8 80 16 80 36 C80 52 74 66 51 70 C28 66 22 52 22 36 Z" fill="#2a2c36"/>
        <path d="M51 70 L44 80 L51 78 L58 80 Z" fill="#2a2c36" stroke-width="3"/>
        <path d="M32 28 L48 34 L48 38 L32 36 Z M70 28 L54 34 L54 38 L70 36 Z" fill="#ffd0c0" stroke-width="2.4"/>
        ${K.eye(42, 34.5, 2.2)}${K.eye(60, 34.5, 2.2)}
        ${K.lid(40, 33, 8, 4, '#2a2c36')}${K.lid(62, 33, 8, 4, '#2a2c36')}
        <path d="M40 52 H62 M44 58 H58" fill="none" stroke="#4a4c58" stroke-width="2.4"/>
        <path d="M16 70 C36 78 66 78 86 70" fill="none" stroke="#8a1c1c" stroke-width="4"/>
        <path d="M28 82 L34 88 M74 82 L68 88" fill="none" stroke="#4a3026" stroke-width="2.4"/>`, { fit: 0.92 }),
      weapon: K.svg(`
        ${K.line('M50 96 V20', '#6b4a35', 5)}
        <path d="M50 14 C62 6 80 10 84 26 C80 42 62 46 50 38 Z" fill="#cfd6de"/>
        <path d="M50 14 C40 10 28 14 24 24 C28 34 40 38 50 34 Z" fill="#9aa0ab"/>
        <path d="M78 16 C82 22 82 30 78 36" fill="none" stroke="#ffffff" stroke-width="2.4"/>
        <path d="M70 34 C72 38 70 42 72 46" fill="none" stroke="#c8102e" stroke-width="3"/>`),
    },
    // Maze-lord: a crown between gilded horns, a red cloak, and the plan of the labyrinth worked in gold across
    // its chest.
    mino_lord: {
      body: K.svg(`
        <path d="M14 60 C4 70 4 84 12 92 H90 C98 84 98 70 88 60 Z" fill="#8a1c1c"/>
        ${horns('#f4ead2', H1, H2)}
        <path d="M8 0 C10 6 14 10 18 12 L12 6 Z M94 0 C92 6 88 10 84 12 L90 6 Z" fill="#f2c14e" stroke-width="2"/>
        ${torso('#7a4a34')}
        <path d="M30 70 H72 V86 H36 V76 H64 V81 H44" fill="none" stroke="#f2c14e" stroke-width="2.8"/>
        ${head('#8a5a3c')}
        <path d="M36 14 L38 2 L45 10 L51 -2 L57 10 L64 2 L66 14 C58 18 44 18 36 14 Z" fill="#f2c14e" stroke-width="3"/>
        <circle cx="51" cy="10" r="2.6" fill="#c8102e" stroke-width="1.6"/>
        ${muzzle('#e3c3a2', '#f2c14e')}
        ${look('#8a5a3c', '#fff6c9', 'M32 26 L46 30 M72 26 L58 30')}`, { fit: 0.88 }),
    },
  };
});
})();
