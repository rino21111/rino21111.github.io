/* Bannerfolk · evolution drawings: Medusa's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2) */
(function () {
'use strict';
FO.addArt(K => {
  // one snake of her hair: a curve, and a head at its far end with two yellow eyes and a tongue
  const snake = (d, c, hx, hy, open) => `<path d="${d}" fill="none" stroke-width="10"/><path d="${d}" fill="none" stroke="${c}" stroke-width="5.5"/>
      <circle cx="${hx}" cy="${hy}" r="5.6" fill="${c}" stroke-width="3" no-shade="1"/><g stroke="none" fill="#ffe14a"><circle cx="${hx - 1.6}" cy="${hy - 1.2}" r="1.5"/><circle cx="${hx + 1.8}" cy="${hy - 0.6}" r="1.5"/></g>${open ? `<path d="M${hx - 3} ${hy + 3} L${hx} ${hy + 8} L${hx + 3} ${hy + 3} Z" fill="#e2574c" stroke-width="1.6"/>` : ''}`;
  const hair = (a, b, open) => snake('M30 42 C16 40 8 30 14 19', a, 14, 17, open) + snake('M36 38 C27 25 29 12 40 8', b, 41, 7, open) + snake('M50 36 C47 22 55 11 67 12', a, 68, 12, open) + snake('M62 38 C69 26 81 21 88 28', b, 89, 29, open) + snake('M72 44 C84 41 93 48 90 59', a, 90, 61, open) + snake('M27 50 C13 52 8 62 13 71', b, 13, 72, open);
  const slit = (x, y, rx, ry, c, skin) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke-width="2.5"/><ellipse cx="${x + 0.5}" cy="${y}" rx="1.5" ry="${ry * 0.8}" fill="#1c1d22" stroke="none"/>${K.lid(x, y, rx, ry, skin)}`;
  const mouth = `<path d="M44 65 Q53 69 62 63" fill="none" stroke-width="3"/><path d="M57 65.5 L58.5 70 L60.5 64.5 Z" fill="#ffffff" stroke-width="1.5"/>`;
  return {
    // Stone-gazer: the eyes are the whole of her now. Wide, white-gold, with rays coming off them, and every snake
    // turned to look the same way she does.
    medusa_gazer: {
      body: K.svg(`
        ${hair('#3f9a5a', '#57b574')}
        ${K.person('#a9d6a0', '#6b4a8c')}
        <path d="M30 71 C40 77 62 77 72 71" fill="none" stroke="#f2c14e" stroke-width="3"/>
        <path d="M70 50 L98 44 M72 56 L100 56 M70 62 L98 68" fill="none" stroke="#fff3a8" stroke-width="3" opacity=".85"/>
        ${slit(42, 54, 8, 7, '#fff3a8', '#a9d6a0')}${slit(63, 54, 8, 7, '#fff3a8', '#a9d6a0')}
        <path d="M32 43 L48 46 M73 43 L57 46" fill="none" stroke-width="3.5"/>
        ${mouth}`, { fit: 0.95 }),
    },
    // Gorgon: the old kind. Grey-green and scaled, bronze claws, small tusks, and a broken stone hand she keeps.
    medusa_gorgon: {
      body: K.svg(`
        ${hair('#5a7a5a', '#7a9a6a')}
        ${K.person('#8fae8a', '#4a3a2a')}
        <path d="M28 60 q3 -3 6 0 q3 -3 6 0 M62 62 q3 -3 6 0 q3 -3 6 0 M40 44 q3 -3 6 0" fill="none" stroke="#5f7e5a" stroke-width="2"/>
        ${slit(42, 54, 7, 6, '#ffe14a', '#8fae8a')}${slit(63, 54, 7, 6, '#ffe14a', '#8fae8a')}
        <path d="M32 43 L48 48 M73 43 L57 48" fill="none" stroke-width="3.8"/>
        <path d="M42 64 Q53 70 64 64" fill="none" stroke-width="3"/>
        <path d="M44 65 L45.5 59 L48 65.5 Z M58 65.5 L60.5 59 L62 65 Z" fill="#f4f1e6" stroke-width="1.6"/>
        <path d="M78 66 L92 60 M80 72 L95 70 M78 78 L92 82" fill="none" stroke-width="5.5"/><path d="M78 66 L92 60 M80 72 L95 70 M78 78 L92 82" fill="none" stroke="#c98a3a" stroke-width="2.4"/>
        <path d="M6 82 H20 V72 L17 66 V72 L13 64 V72 L9 66 V72 L6 70 Z" fill="#b9bcc8" stroke-width="2.4"/>`, { fit: 0.95 }),
    },
    // Gorgon queen: a crown of gold in among the snakes, a robe of scales, and the stare going out in every
    // direction at once.
    medusa_queen: {
      body: K.svg(`
        <g stroke="#fff3a8" stroke-width="3" fill="none" opacity=".8"><path d="M51 54 L2 30"/><path d="M51 54 L0 62"/><path d="M51 54 L100 30"/><path d="M51 54 L102 62"/><path d="M51 54 L20 2"/><path d="M51 54 L82 2"/></g>
        ${hair('#2f7a6a', '#3f9a8a')}
        ${K.person('#a9d6a0', '#c9a23a')}
        <path d="M24 74 q5 -4 9 0 q5 -4 9 0 q5 -4 9 0 q5 -4 9 0 q5 -4 9 0 q5 -4 9 0 M28 82 q5 -4 9 0 q5 -4 9 0 q5 -4 9 0 q5 -4 9 0 q5 -4 9 0" fill="none" stroke="#8a6a1c" stroke-width="2"/>
        <path d="M34 38 L36 24 L44 34 L51 20 L58 34 L66 24 L68 38 C58 42 44 42 34 38 Z" fill="#f2c14e" stroke-width="3"/>
        <circle cx="51" cy="33" r="3" fill="#c8102e" stroke-width="1.8"/>
        ${slit(42, 55, 8, 7, '#ffffff', '#a9d6a0')}${slit(63, 55, 8, 7, '#ffffff', '#a9d6a0')}
        <path d="M32 45 L48 48 M73 45 L57 48" fill="none" stroke-width="3.5"/>
        ${mouth}`, { fit: 0.93 }),
    },
    // Viper-crown: the snakes are not hair any more, they are a ring of open mouths. Banded red and black, every
    // one striking outward.
    medusa_viper: {
      body: K.svg(`
        ${hair('#c8452e', '#2a2c36', true)}
        ${K.person('#a9d6a0', '#3a2c4a')}
        <path d="M30 71 C40 77 62 77 72 71" fill="none" stroke="#c8452e" stroke-width="3"/>
        ${slit(42, 55, 6, 5, '#ffe14a', '#a9d6a0')}${slit(62, 55, 6, 5, '#ffe14a', '#a9d6a0')}
        <path d="M33 45 L47 50 M71 45 L57 50" fill="none" stroke-width="3.5"/>
        <path d="M42 64 C48 72 58 72 64 64 C58 66 48 66 42 64 Z" fill="#5a1414" stroke-width="2.4"/>
        <path d="M47 65.5 L48.5 70 L50.5 66 Z M56 66 L58 70 L59.5 65.5 Z" fill="#ffffff" stroke-width="1.4"/>
        <g stroke="none" fill="#9be03a"><circle cx="8" cy="30" r="2"/><circle cx="96" cy="44" r="2"/><circle cx="6" cy="84" r="2"/><circle cx="76" cy="4" r="2"/></g>`, { fit: 0.95 }),
    },
    // Serpent-mother: there are more of them than her head can hold. One is sliding down her arm, one is already on
    // the ground, and there are eggs in the fold of her dress.
    medusa_nest: {
      body: K.svg(`
        ${hair('#3f9a5a', '#8fce5a')}
        ${K.person('#a9d6a0', '#6b4a8c')}
        <path d="M22 60 C10 64 6 76 14 86" fill="none" stroke-width="9"/><path d="M22 60 C10 64 6 76 14 86" fill="none" stroke="#8fce5a" stroke-width="5"/>
        <circle cx="15" cy="88" r="5" fill="#8fce5a" stroke-width="2.6" no-shade="1"/><g stroke="none" fill="#ffe14a"><circle cx="13.5" cy="87" r="1.3"/><circle cx="17" cy="88" r="1.3"/></g>
        <path d="M70 92 C78 84 92 86 96 94" fill="none" stroke-width="8"/><path d="M70 92 C78 84 92 86 96 94" fill="none" stroke="#3f9a5a" stroke-width="4.4"/>
        <g stroke-width="2.2" fill="#f4f1e6"><ellipse cx="44" cy="82" rx="4.5" ry="5.5"/><ellipse cx="54" cy="84" rx="4.5" ry="5.5"/><ellipse cx="63" cy="81" rx="4.5" ry="5.5"/></g>
        ${slit(42, 55, 6, 5, '#ffe14a', '#a9d6a0')}${slit(62, 55, 6, 5, '#ffe14a', '#a9d6a0')}
        <path d="M33 47 L47 46 M71 47 L57 46" fill="none" stroke-width="3.2"/>
        <path d="M44 64 Q53 71 62 64" fill="none" stroke-width="3"/>`, { fit: 0.93 }),
    },
    // Lamia: no legs under that dress after all. From the waist down she is one thick coil of snake, banded and
    // looped round on itself with the tip raised.
    medusa_lamia: {
      body: K.svg(`
        ${hair('#2f7a4a', '#57b574')}
        <path d="M14 78 C14 62 40 60 60 66 C84 72 96 82 86 90 C70 96 26 96 14 90 C8 86 10 80 14 78 Z" fill="#3f9a5a"/>
        <path d="M84 84 C96 80 100 66 92 58 C90 66 86 70 80 72 Z" fill="#3f9a5a" stroke-width="3"/>
        <path d="M24 72 L28 90 M40 66 L42 92 M56 66 L56 93 M72 72 L70 92" fill="none" stroke="#ffe14a" stroke-width="3"/>
        <path d="M24 60 C24 44 36 36 52 36 C68 36 78 44 78 60 C78 70 68 74 52 74 C36 74 24 70 24 60 Z" fill="#a9d6a0"/>
        <path d="M28 66 C40 72 64 72 76 66" fill="none" stroke="#f2c14e" stroke-width="3.5"/>
        ${slit(42, 53, 6.5, 5.5, '#ffe14a', '#a9d6a0')}${slit(62, 53, 6.5, 5.5, '#ffe14a', '#a9d6a0')}
        <path d="M33 43 L47 48 M71 43 L57 48" fill="none" stroke-width="3.5"/>
        <path d="M44 61 Q53 66 62 60" fill="none" stroke-width="3"/>
        <path d="M52 62.5 V68 M52 68 L49.5 71 M52 68 L54.5 71" fill="none" stroke="#e2574c" stroke-width="1.8"/>`, { fit: 0.9 }),
    },
  };
});
})();
