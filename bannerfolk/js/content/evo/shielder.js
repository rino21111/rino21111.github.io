/* Bannerfolk · evolution drawings: the Shield Bearer tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const { svg, eyes, gloss, line, SKIN, BODY, CLOTH } = K;
  // the shield bearer's signature: a broad-brimmed kettle hat with a ridge down the crown, round eyes under the brim,
  // and a steel-rimmed shield with a round boss. dx/dy move the hat, rot tips it forward.
  const hat = (dx, dy, rot, dome, brim, ridge, rivet, top, over) => `<g transform="translate(${dx} ${dy}) rotate(${rot} 52 40)">
      ${top || ''}
      <path d="M26 36 C26 18 38 9 52 9 C66 9 78 18 78 36 Z" fill="${dome}"/>
      <path d="M11 40 C11 35 19 33 26 33 H78 C85 33 93 35 93 40 C93 45 80 46 52 46 C24 46 11 45 11 40 Z" fill="${brim}"/>
      <path d="M52 9 V33" fill="none" stroke="${ridge}" stroke-width="2.5"/>
      ${gloss(38, 20, 7, 3.5, -40, 0.55)}
      <g stroke="none" fill="${rivet}"><circle cx="24" cy="39.5" r="1.7"/><circle cx="40" cy="40.5" r="1.7"/><circle cx="64" cy="40.5" r="1.7"/><circle cx="80" cy="39.5" r="1.7"/></g>
      ${over || ''}</g>`;
  const body = (dx, dy, cloth, extra) => `<g transform="translate(${dx} ${dy})"><path d="${BODY}" fill="${SKIN}"/><path d="${CLOTH}" fill="${cloth}"/>${extra || ''}</g>`;
  return {
    /* ---------------- A: Pavise > Mirror shield. He steps behind a shield as tall as a door and peeks round its
       edge: the little round shield becomes a planked wall with a gold spine, and he swaps his tunic for a quilted
       coat (blasts do him less). The Mirror shield is the same wall arched and faced in polished glass in a gold
       frame: an arrow glances off it straight back the way it came. A blue plume, a gold brim. ---------------- */
    shield_pavise: {
      body: svg(`
      <clipPath id="shPq"><path d="${CLOTH}"/></clipPath>
      ${body(-12, 0, '#e6d5a8', `<g clip-path="url(#shPq)" fill="none" stroke="#b49a63" stroke-width="2"><path d="M20 66 L46 96 M34 66 L60 96 M48 66 L74 96 M20 92 L46 62 M34 94 L60 62 M48 94 L74 62"/></g>
        <path d="M22 70 C36 76 66 76 80 70" fill="none" stroke-width="3"/>`)}
      <path d="M23 43 L29 64" fill="none" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M23 43 L29 64" fill="none" stroke="#6f7584" stroke-width="3" stroke-linecap="round"/>
      <g transform="translate(-12 0)">
        <path d="M27 38 C26 14 38 4 52 4 C66 4 78 14 77 38 Z" fill="#aeb4c2"/>
        <path d="M37 37 C37 20 44 10 52 8 M67 37 C67 20 60 10 52 8" fill="none" stroke="#8d93a3" stroke-width="2.2"/>
        ${gloss(39, 18, 6, 3.2, -40, 0.5)}
        <path d="M13 49 C15 40 21 35 27 35 H77 C85 35 92 40 95 49 C88 47.5 76 45.5 52 45.5 C28 45.5 19 47.5 13 49 Z" fill="#8d93a3"/>
        <g stroke="none" fill="#5d6372"><circle cx="22" cy="41.5" r="1.7"/><circle cx="36" cy="39.6" r="1.7"/><circle cx="68" cy="39.6" r="1.7"/><circle cx="84" cy="41.5" r="1.7"/></g>
      </g>
      <path d="M28 48 L37 50 M55 48 L47 50" fill="none" stroke-width="2.8"/>
      <path d="M39.5 43 H44 V53.5 L41.75 56 L39.5 53.5 Z" fill="#8d93a3" stroke-width="2.4"/>
      ${eyes(33, 54, 17, 3.6)}
      <path d="M36 65.5 Q41 68 46 65.5" fill="none" stroke-width="3"/>
      <path d="M58 21 C58 15 61 12 66 12 H89 C94 12 97 15 97 21 V88 C97 93 94 96 89 96 H66 C61 96 58 93 58 88 Z" fill="#c9ced8"/>
      <path d="M63 22 C63 19 64 17 67 17 H88 C91 17 92 19 92 22 V87 C92 90 91 91 88 91 H67 C64 91 63 90 63 87 Z" fill="#b9793d" stroke-width="2.4"/>
      <path d="M69.5 18 V90 M85.5 18 V90" fill="none" stroke="#8a5a36" stroke-width="2"/>
      <path d="M73.5 17 H81.5 V91 H73.5 Z" fill="#f2c14e" stroke-width="2.4"/>
      <path d="M63 34 H92 M63 74 H92" fill="none" stroke="#8d93a3" stroke-width="3.2"/>
      <circle cx="77.5" cy="54" r="6.5" fill="#dfe3ec"/>
      ${gloss(75.5, 52, 2.6, 1.6, -35, 0.7)}
      <g stroke="none" fill="#6f7584"><circle cx="60.6" cy="24" r="1.4"/><circle cx="94.4" cy="24" r="1.4"/><circle cx="60.6" cy="54" r="1.4"/><circle cx="94.4" cy="54" r="1.4"/><circle cx="60.6" cy="84" r="1.4"/><circle cx="94.4" cy="84" r="1.4"/></g>
      ${gloss(63, 16, 4, 1.6, -30, 0.6)}
      <path d="M61 55 C55 55 52.5 58.5 52.5 62 C52.5 66 55.5 69 61 69 C63 69 64 67.5 64 66 V58 C64 56.5 63 55 61 55 Z" fill="${SKIN}" stroke-width="3"/>
      <path d="M55 60 H61 M54.5 64.5 H61" fill="none" stroke-width="2"/>`, { fit: 0.93 }),
      weapon: null,
    },

    shield_mirror: {
      body: svg(`
      <clipPath id="shMc"><path d="${CLOTH}"/></clipPath>
      <clipPath id="shMg"><path d="M63 36 C63 22 69 14 77.5 10.5 C86 14 92 22 92 36 V87 C92 89.5 90.5 91 88 91 H67 C64.5 91 63 89.5 63 87 Z"/></clipPath>
      ${body(-12, 0, '#3d5fa8', `<path d="M22 70 C36 76 66 76 80 70" fill="none" stroke="#f2c14e" stroke-width="3.5"/><path d="M22 70 C36 76 66 76 80 70" fill="none" stroke-width="1.5" opacity=".5"/>`)}
      ${hat(-12, 0, 0, '#e6eaf2', '#f2c14e', '#b9bfcc', '#b07f2a',
        `<path d="M50 11 C46 1 34 -3 20 3 C28 5 33 9 35 15 C40 13 45 13 49 15 Z" fill="#5b8fd6" stroke-width="3.2"/>
         <path d="M46 10 C40 5 32 3.5 26 4" fill="none" stroke="#3d5fa8" stroke-width="2"/>`)}
      <path d="M28 46.5 L38 48.5 M56 46.5 L47 48.5" fill="none" stroke-width="2.8"/>
      ${eyes(34, 53, 15, 3.6)}
      <path d="M33 64.5 Q38 69 43 64.5" fill="none" stroke-width="3"/>
      <path d="M57 36 C57 18 66 8 77.5 4 C89 8 98 18 98 36 V88 C98 93 94 96 89 96 H66 C61 96 57 93 57 88 Z" fill="#f2c14e"/>
      <path d="M63 36 C63 22 69 14 77.5 10.5 C86 14 92 22 92 36 V87 C92 89.5 90.5 91 88 91 H67 C64.5 91 63 89.5 63 87 Z" fill="#cdeefc" stroke-width="2.6"/>
      <g clip-path="url(#shMg)" stroke="none">
        <path d="M56 60 L100 22 V38 L56 76 Z" fill="#ffffff" opacity=".85"/>
        <path d="M56 84 L100 46 V52 L56 90 Z" fill="#ffffff" opacity=".7"/>
        <path d="M56 98 L100 70 V100 Z" fill="#8cc8e8" opacity=".55"/>
      </g>
      <g stroke="none" fill="#b07f2a"><circle cx="60" cy="40" r="1.5"/><circle cx="95" cy="40" r="1.5"/><circle cx="60" cy="66" r="1.5"/><circle cx="95" cy="66" r="1.5"/><circle cx="77.5" cy="93.5" r="1.5"/></g>
      <path d="M77.5 0.5 L80 6 L77.5 11.5 L75 6 Z M72 6 L77.5 3.5 L83 6 L77.5 8.5 Z" fill="#ffffff" stroke-width="1.8"/>
      <path d="M86 52 L89 59 L96 62 L89 65 L86 72 L83 65 L76 62 L83 59 Z" fill="#ffffff" stroke-width="2"/>
      <path d="M61 55 C55 55 52.5 58.5 52.5 62 C52.5 66 55.5 69 61 69 C63 69 64 67.5 64 66 V58 C64 56.5 63 55 61 55 Z" fill="${SKIN}" stroke-width="3"/>
      <path d="M55 60 H61 M54.5 64.5 H61" fill="none" stroke-width="2"/>`, { fit: 0.92 }),
      weapon: null,
    },

    /* ---------------- B: Shield-basher > Spiked shield. He stops hiding and charges: hat tipped down, brows
       knotted, body lunging forward behind a round red shield with a fist-sized steel boss, speed lines behind him.
       The Spiked shield goes black iron, ringed with steel spikes and a spike in the boss; his hat grows a spike, his
       shoulder a spiked pauldron, and his tunic turns blood red. ---------------- */
    shield_basher: {
      body: svg(`
      <path d="M2 54 H12 M0 64 H10 M3 74 H13" fill="none" stroke-width="3.2"/>
      ${body(-8, 2, '#8a5634', `<path d="M22 72 C36 78 66 78 80 72" fill="none" stroke="#3a2412" stroke-width="5"/><rect x="44" y="70.5" width="8" height="7" rx="1.5" fill="#f2c14e" stroke-width="2.2" no-shade="1"/>`)}
      ${hat(-8, 6, 9, '#c9ced8', '#aeb4c2', '#8d93a3', '#6f7584')}
      <path d="M26 52 L38 56.5 M57 51 L45.5 56.5" fill="none" stroke-width="3.4"/>
      ${eyes(33, 61, 14, 3.6)}
      <circle cx="72" cy="69" r="23" fill="#c9ced8"/>
      <circle cx="72" cy="69" r="17.5" fill="#c8453a" stroke-width="2.6"/>
      <path d="M72 51.5 V86.5 M54.5 69 H89.5" fill="none" stroke="#9a2f27" stroke-width="3"/>
      <g stroke="none" fill="#6f7584"><circle cx="72" cy="48.5" r="1.5"/><circle cx="92.5" cy="69" r="1.5"/><circle cx="72" cy="89.5" r="1.5"/><circle cx="51.5" cy="69" r="1.5"/><circle cx="57.5" cy="54.5" r="1.4"/><circle cx="86.5" cy="54.5" r="1.4"/><circle cx="57.5" cy="83.5" r="1.4"/><circle cx="86.5" cy="83.5" r="1.4"/></g>
      <circle cx="72" cy="69" r="10" fill="#dfe3ec"/>
      ${gloss(68.5, 65.5, 4, 2.4, -35, 0.8)}
      ${gloss(60, 52, 6, 2.2, -40, 0.5)}
      <path d="M95 45 L99 40 M97 54 L100 52" fill="none" stroke-width="3"/>`, { fit: 0.93 }),
      weapon: null,
    },

    shield_spiked: {
      body: svg(`
      <path d="M12 60 L3 49 L17 55 Z M7 70 L-1 66 L8 75 Z M9 80 L2 85 L13 83 Z" fill="#dfe3ec" stroke-width="2.6"/>
      <path d="M5 72 C4 61 11 55 21 56 C27 61 28 71 25 80 C18 84 8 82 5 72 Z" fill="#4d525e"/>
      <g stroke="none" fill="#c9ced8"><circle cx="11" cy="64" r="1.5"/><circle cx="12" cy="76" r="1.5"/></g>
      ${body(-8, 2, '#8e2a20', `<path d="M22 72 C36 78 66 78 80 72" fill="none" stroke="#2a1a12" stroke-width="5"/><rect x="44" y="70.5" width="8" height="7" rx="1.5" fill="#c9ced8" stroke-width="2.2" no-shade="1"/>`)}
      ${hat(-8, 6, 9, '#5e6472', '#4d525e', '#3a3e48', '#c9ced8',
        `<path d="M47 12 L52 -6 L57 12 Z" fill="#dfe3ec" stroke-width="3"/>`,
        `<g fill="#dfe3ec" stroke-width="2.2"><path d="M13 41 L5 44 L13 44.5 Z"/><path d="M91 41 L99 44 L91 44.5 Z"/></g>`)}
      <path d="M26 51 L38.5 56.5 M57 50.5 L45.5 56.5" fill="none" stroke-width="3.8"/>
      ${eyes(33, 61, 14, 3.6)}
      <g fill="#dfe3ec" stroke-width="2.6">
        <path d="M66 48 L72 36 L78 48 Z"/><path d="M85 52 L97 47 L90 59 Z"/><path d="M92 63 L100 69 L92 75 Z"/>
        <path d="M90 79 L97 91 L85 86 Z"/><path d="M78 90 L72 99 L66 90 Z"/><path d="M59 86 L49 93 L54 81 Z"/>
      </g>
      <circle cx="72" cy="69" r="22" fill="#3f4450"/>
      <circle cx="72" cy="69" r="16.5" fill="#5e6472" stroke-width="2.6"/>
      <path d="M72 52.5 V85.5 M55.5 69 H88.5" fill="none" stroke="#8e2a20" stroke-width="3.6"/>
      <g stroke="none" fill="#c9ced8"><circle cx="58.5" cy="55.5" r="1.5"/><circle cx="85.5" cy="55.5" r="1.5"/><circle cx="58.5" cy="82.5" r="1.5"/><circle cx="85.5" cy="82.5" r="1.5"/></g>
      <circle cx="72" cy="69" r="10" fill="#c9ced8"/>
      <path d="M72 58.5 L76 66 L83 69 L76 72 L72 79.5 L68 72 L61 69 L68 66 Z" fill="#f4f6fa" stroke-width="2.4"/>
      ${gloss(70, 67, 2.4, 1.4, -35, 0.9)}
      ${gloss(59, 52, 5, 2, -40, 0.35)}`, { fit: 0.9 }),
      weapon: null,
    },
    // ---- third steps (FO.flags.evo3) ----
    // Aegis: the mirror now has a face in it. A bronze helm with the same blue plume, and a round bronze shield
    // with a green gorgon's head on it, snakes and all, that nobody should hit while looking at.
    shield_aegis: {
      body: svg(`
        <path d="${BODY}" fill="${SKIN}"/><path d="${CLOTH}" fill="#3f5fae"/>
        ${line('M22 70 C36 76 66 76 80 70', '#d9a441', 3)}
        <path d="M40 16 C34 2 48 -3 60 2 C52 4 50 9 51 16 Z" fill="#4a78bf"/>
        <path d="M24 44 C24 24 36 12 52 12 C68 12 80 24 80 44 Z" fill="#d9a441"/>
        <path d="M52 12 V44" fill="none" stroke="#b9793d" stroke-width="3"/>
        <path d="M16 44 H88" fill="none" stroke="#1c1d22" stroke-width="9"/>
        <path d="M16 44 H88" fill="none" stroke="#f2c14e" stroke-width="4"/>
        <path d="M24 46 V60 L32 54 V46 Z M80 46 V60 L72 54 V46 Z" fill="#d9a441" stroke-width="3"/>
        <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="42" cy="64" rx="4" ry="2.6"/><ellipse cx="70" cy="63" rx="3.6" ry="2.4"/></g>
        <path d="M41 50 L52 52 M68 50 L59 52" fill="none" stroke-width="2.8"/>
        ${eyes(47, 57, 16)}
        <path d="M50 65 Q56 69 62 65" fill="none" stroke-width="3"/>
        ${gloss(36, 22, 6, 3, -40, 0.5)}`, { fit: 0.93 }),
      weapon: svg(`
        <circle cx="50" cy="54" r="38" fill="#d9a441"/>
        <circle cx="50" cy="54" r="30" fill="#b9793d" stroke-width="3"/>
        ${[[-70, 18], [-35, 20], [0, 20], [35, 20], [70, 18], [-105, 15], [105, 15]].map(([a, l]) => `<g transform="rotate(${a} 50 54)"><path d="M50 40 C44 ${36 - l * 0.3} 56 ${34 - l * 0.6} 50 ${38 - l}" fill="none" stroke="#1c1d22" stroke-width="7"/><path d="M50 40 C44 ${36 - l * 0.3} 56 ${34 - l * 0.6} 50 ${38 - l}" fill="none" stroke="#6fae3a" stroke-width="3.2"/><circle cx="50" cy="${37 - l}" r="3" fill="#6fae3a" stroke-width="2.2"/></g>`).join('')}
        <circle cx="50" cy="56" r="16" fill="#8fc27a"/>
        <g fill="#ffffff" stroke-width="2.2"><ellipse cx="43.5" cy="53" rx="4.4" ry="5"/><ellipse cx="56.5" cy="53" rx="4.4" ry="5"/></g>
        <g stroke="none" fill="#c8102e"><circle cx="43.5" cy="54" r="1.8"/><circle cx="56.5" cy="54" r="1.8"/></g>
        <path d="M37 46 L47 49 M63 46 L53 49" fill="none" stroke-width="3"/>
        <path d="M43 63 C46 66 54 66 57 63 L56 68 C53 70 47 70 44 68 Z" fill="#3a1f1f" stroke-width="2.2"/>
        <path d="M45.5 63.6 L46.5 67 L48 64 Z M52 64 L53.5 67 L54.5 63.6 Z" fill="#ffffff" stroke-width="1.2"/>
        ${gloss(24, 36, 5, 3, -45, 0.5)}`),
    },
    // Battering ram: the spiked shield, taken literally. A dark helm with a ram's curled horns, the same scowl and
    // red scarf, and a shield forged as a ram's head to put through whoever is standing in the way.
    shield_ram: {
      body: svg(`
        <path d="${BODY}" fill="${SKIN}"/><path d="${CLOTH}" fill="#8a2f2a"/>
        <path d="M24 44 C24 24 36 12 52 12 C68 12 80 24 80 44 Z" fill="#4a4e5a"/>
        <path d="M52 12 L50 2 L56 11 Z" fill="#c9ced8" stroke-width="2.6"/>
        <path d="M16 44 H88" fill="none" stroke="#1c1d22" stroke-width="9"/>
        <path d="M16 44 H88" fill="none" stroke="#6b7280" stroke-width="4"/>
        <path d="M26 30 C8 24 0 42 10 52 C18 60 30 52 24 44 C20 40 15 42 16 46" fill="none" stroke="#1c1d22" stroke-width="10"/>
        <path d="M26 30 C8 24 0 42 10 52 C18 60 30 52 24 44 C20 40 15 42 16 46" fill="none" stroke="#e8d6a0" stroke-width="5"/>
        <path d="M78 30 C96 24 104 42 94 52 C86 60 74 52 80 44 C84 40 89 42 88 46" fill="none" stroke="#1c1d22" stroke-width="10"/>
        <path d="M78 30 C96 24 104 42 94 52 C86 60 74 52 80 44 C84 40 89 42 88 46" fill="none" stroke="#e8d6a0" stroke-width="5"/>
        <path d="M40 50 L52 54 M70 50 L60 54" fill="none" stroke-width="3.4"/>
        ${eyes(47, 58, 16)}
        <path d="M42 67 C48 63 54 65 56 67 C58 65 64 63 70 67 C64 70 60 70 56 68.5 C52 70 48 70 42 67 Z" fill="#3a2a22" stroke-width="2.4"/>
        ${gloss(38, 22, 6, 3, -40, 0.35)}`, { fit: 0.93 }),
      weapon: svg(`
        <path d="M28 24 H72 L76 56 C76 72 62 84 50 92 C38 84 24 72 24 56 Z" fill="#6b7280"/>
        <path d="M42 30 H58 L62 60 C62 70 56 78 50 82 C44 78 38 70 38 60 Z" fill="#8d95a3" stroke-width="3"/>
        <path d="M32 26 C12 16 0 36 12 48 C22 58 36 48 30 38 C26 32 18 36 20 42" fill="none" stroke="#1c1d22" stroke-width="11"/>
        <path d="M32 26 C12 16 0 36 12 48 C22 58 36 48 30 38 C26 32 18 36 20 42" fill="none" stroke="#e8d6a0" stroke-width="5.5"/>
        <path d="M68 26 C88 16 100 36 88 48 C78 58 64 48 70 38 C74 32 82 36 80 42" fill="none" stroke="#1c1d22" stroke-width="11"/>
        <path d="M68 26 C88 16 100 36 88 48 C78 58 64 48 70 38 C74 32 82 36 80 42" fill="none" stroke="#e8d6a0" stroke-width="5.5"/>
        <g stroke="none" fill="#1c1d22"><ellipse cx="44" cy="46" rx="2.4" ry="3"/><ellipse cx="56" cy="46" rx="2.4" ry="3"/><ellipse cx="47" cy="74" rx="1.4" ry="2"/><ellipse cx="53" cy="74" rx="1.4" ry="2"/></g>
        <path d="M40 40 L47 43 M60 40 L53 43" fill="none" stroke-width="2.6"/>
        ${gloss(46, 36, 3, 6, -15, 0.4)}`),
    },
    // ---- /third steps ----
  };
});
})();
