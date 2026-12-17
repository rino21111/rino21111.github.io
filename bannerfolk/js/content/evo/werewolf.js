/* Bannerfolk · evolution drawings: the Werewolf tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const SKIN = K.SKIN, HAIR = '#5a4a3a', TUNIC = '#6b5a48', GOLDEYE = '#ffd34d', PINK = '#c98a8a';
  const NIGHT = '#3b4a78', MOON = '#f4e3a0', SILVER = '#dfe4ee', GOLD = '#f2c14e';
  const KERCH = '#a8262e', BLOOD = '#c8323a', MAW = '#5a1a22', BIB = '#efe8da', STEEL = '#c9ced8';
  // a crescent moon, its open side to the right
  const moon = (cx, cy, r, fill) => `<path d="M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx} ${cy + r} A${(r * 1.25).toFixed(1)} ${(r * 1.25).toFixed(1)} 0 0 1 ${cx} ${cy - r} Z" fill="${fill}" stroke-width="2.4"/>`;
  // a fat crescent (a 'C' shape) for badges that must read small
  const fatMoon = (cx, cy, r, fill) => { const sx = (cx + r * 0.57).toFixed(1), y1 = (cy - r * 0.82).toFixed(1), y2 = (cy + r * 0.82).toFixed(1), ri = (r * 0.85).toFixed(1);
    return `<path d="M${sx} ${y1} A${r} ${r} 0 1 0 ${sx} ${y2} A${ri} ${ri} 0 0 1 ${sx} ${y1} Z" fill="${fill}" stroke-width="2.2"/>`; };
  // the werewolf's own eyes: yellow, with a pupil that blinks shut and a lid in the fur's colour
  const wolfEye = (x, y, r, lidColour, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill || GOLDEYE}" stroke-width="2.4"/>${K.eye(x + r * 0.27, y + 0.5, r * 0.47)}${K.lid(x, y, r, r, lidColour)}`;
  const zigzag = y => `<path d="M24 ${y} L30 ${y + 6} L38 ${y} L46 ${y + 8} L54 ${y} L62 ${y + 8} L70 ${y} L78 ${y + 6}" fill="none" stroke-width="3"/>`;
  const blush = `<g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="63" rx="4.5" ry="2.8"/><ellipse cx="75" cy="62" rx="4" ry="2.8"/></g>`;
  return {
    // Howler: the villager under a night-blue cloak whose hood has two pointed wolf ears. A moon clasp at the throat,
    // and the mouth already rounded in a low "ooo".
    wolf_howler: {
      body: K.svg(`
        <path d="M16 86 C12 66 14 44 24 30 L20 4 L40 17 C46 15 56 15 62 17 L82 4 L78 30 C88 44 90 66 86 86 C78 92 64 93 51 93 C36 93 22 92 16 86 Z" fill="${NIGHT}"/>
        <path d="M25 11 L27 23 L35 18 Z M77 11 L67 18 L75 23 Z" fill="${PINK}" stroke-width="2"/>
        <path d="M38 75 C46 79 62 79 70 75 L74 92 C64 94 44 94 34 92 Z" fill="${TUNIC}"/>
        <path d="M37 86 L43 91 L49 86 L55 91 L61 86 L67 91 L72 86" fill="none" stroke-width="2.6"/>
        <g transform="rotate(-9 54 56)">
        <path d="M30 56 C30 40 40 31 54 31 C68 31 78 40 78 56 C78 68 68 76 54 76 C40 76 30 68 30 56 Z" fill="${SKIN}"/>
        <path d="M29 52 C28 38 40 28 54 28 C68 28 80 38 79 52 L73 44 L68 50 L63 41 L57 48 L51 40 L45 48 L39 42 L35 50 Z" fill="${HAIR}"/>
        <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="64" rx="4" ry="2.6"/><ellipse cx="74" cy="63" rx="3.6" ry="2.6"/></g>
        ${wolfEye(48, 55, 4.6, SKIN)}${wolfEye(64, 55, 4.6, SKIN)}
        <path d="M43 46 L52 50.5 M69 46 L60 50.5" fill="none" stroke-width="3"/>
        <ellipse cx="59" cy="67" rx="5.6" ry="7.8" fill="${MAW}" stroke-width="2.8"/>
        <path d="M55.2 72 C56.6 69.6 61.4 69.6 62.8 72 C61.8 74.6 56.2 74.6 55.2 72 Z" fill="#e46a74" stroke="none"/>
        <path d="M55.4 61.6 L57.4 66.6 L59.8 59.6 Z" fill="#ffffff" stroke-width="1.6"/>
        </g>
        ${['M80 48 Q87 57 82 66', 'M86 41 Q95 56 89 72', 'M91 34 Q100 56 94 78'].map(d => K.line(d, MOON, 3)).join('')}
        ${fatMoon(54, 80, 6, MOON)}`, { fit: 0.93 }),
    },

    // Alpha: the hood is down. A great silver mane swept up into two wolf points, a gold circlet with the moon on it,
    // grey sideburns, a scar, a smirk with fangs. Broad shoulders in the night cloak with a silver fur collar.
    wolf_alpha: {
      body: K.svg(`
        <path d="M4 90 C1 66 10 52 28 50 H74 C92 52 101 66 98 90 C88 94 70 95 51 95 C30 95 12 94 4 90 Z" fill="${NIGHT}"/>
        <path d="M10 70 C12 62 18 57 26 56 M92 70 C90 62 84 57 76 56" fill="none" stroke="#5a6aa0" stroke-width="2.6"/>
        <path d="${K.BODY}" fill="${SKIN}"/>
        <path d="${K.CLOTH}" fill="${TUNIC}"/>
        ${K.dome(22)}
        <path d="M21 62 L13 52 L19 47 L11 37 L21 32 L16 20 L28 20 L29 0 L43 11 C49 9 56 9 62 11 L86 1 L77 20 L88 21 L82 32 L91 38 L83 46 L89 53 L81 60 L76 54 C77 44 71 38 62 36 C56 34 48 34 42 36 C33 38 27 44 28 54 Z" fill="#a3a9b8"/>
        <path d="M30 6 L31 17 L38 13 Z M82 6 L69 13 L76 17 Z" fill="${PINK}" stroke-width="2"/>
        <path d="M51 11 C47 18 47 26 51 33" fill="none" stroke="#6e7486" stroke-width="3"/>
        <path d="M28 50 L25 66 L31 61 L35 71 L38 60 C35 58 34 55 34 52 Z" fill="#a3a9b8" stroke-width="2.6"/>
        <path d="M27 41 C40 36 64 36 77 41 L77 46 C64 41 40 41 27 46 Z" fill="${GOLD}" stroke-width="3"/>
        <circle cx="51" cy="40" r="6.5" fill="${NIGHT}" stroke-width="2.6"/>${fatMoon(50.5, 40, 4.2, MOON)}
        <path d="M70 61 L73.5 65.5" fill="none" stroke="#c9706a" stroke-width="2.8"/>
        ${wolfEye(52, 54, 4.8, SKIN)}${wolfEye(68, 54, 4.8, SKIN)}
        <path d="M43 45.5 L58 51.5 M77 44.5 L62 51.5" fill="none" stroke-width="3.8"/>
        <path d="M50 66 Q60 70 70 63" fill="none" stroke-width="3"/>
        <path d="M52 67 L55 74.8 L58.6 68.4 Z M62 67.7 L65.8 74 L68 65.6 Z" fill="#ffffff" stroke-width="1.8"/>
        <path d="M8 82 L14 73 L20 78 L26 71 L32 77 L39 72 L45 78 L51 73 L57 78 L63 72 L70 77 L76 71 L82 78 L88 73 L94 82 C84 91 68 93 51 93 C34 93 18 91 8 82 Z" fill="${SILVER}" stroke-width="3"/>
        <circle cx="51" cy="84" r="4.6" fill="${GOLD}" stroke-width="2.6"/>
        ${K.gloss(37, 18, 6, 3, -40, 0.4)}`, { fit: 0.9 }),
    },

    // Blood-scent: the village butcher, hunched and sniffing. Wolf ears push up through a red kerchief whose knot
    // tails stream out behind; a broad dog's muzzle with a big black nose draws in curls of red scent. A stained apron.
    wolf_scent: {
      body: K.svg(`
        <path d="M16 62 C14 44 28 36 46 38 C64 40 80 48 82 62 L82 80 C82 89 70 92 50 92 C30 92 16 89 16 79 Z" fill="${SKIN}"/>
        <path d="M16 70 C32 77 66 77 82 70 L82 80 C82 89 70 92 50 92 C30 92 16 89 16 79 Z" fill="#8a2f2a"/>
        <path d="M34 66 C44 70 62 70 72 66 L74 91 C64 93 42 93 32 91 Z" fill="${BIB}"/>
        <g stroke="none" fill="${BLOOD}"><circle cx="44" cy="80" r="3.4"/><circle cx="49" cy="86" r="2"/><circle cx="63" cy="76" r="2.6"/><circle cx="60" cy="87" r="2.2"/></g>
        <g transform="translate(-1 -3) rotate(9 52 50)">
        <path d="M30 34 L24 6 L46 24 Z" fill="${HAIR}"/><path d="M60 22 L76 2 L78 32 Z" fill="${HAIR}"/>
        <path d="M31 25 L28 13 L39 22 Z M66 20 L74 10 L75 24 Z" fill="${PINK}" stroke-width="2"/>
        <path d="M27 52 C27 37 38 28 53 28 C68 28 78 37 78 51 C78 63 68 71 53 71 C38 71 27 65 27 52 Z" fill="${SKIN}"/>
        <path d="M24 46 C22 32 34 24 41 22 L46 28 C50 26 56 26 60 27 L66 23 C74 26 81 34 79 45 C71 38 61 36 52 36 C42 36 31 40 24 46 Z" fill="${KERCH}"/>
        <path d="M33 34 C42 30 58 29 70 33" fill="none" stroke="#6e1820" stroke-width="2.6"/>
        <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="36" cy="60" rx="4" ry="2.6"/></g>
        ${wolfEye(45, 49, 4.4, SKIN)}${wolfEye(59, 48, 4.4, SKIN)}
        <path d="M38 41 L50 45 M66 40 L55 44.5" fill="none" stroke-width="3.2"/>
        <path d="M52 66 C56 72 66 72 70 66" fill="#d9606a" stroke-width="2.4"/>
        <path d="M54 58 C54 52 62 50 69 51 C76 51 81 53 81 59 C81 65 74 68 67 68 C60 68 54 64 54 58 Z" fill="#e5ad86"/>
        <path d="M58 64.5 C64 66.5 70 66.5 75 64" fill="none" stroke-width="2.2"/>
        <circle cx="80" cy="55" r="6.2" fill="#1c1d22" stroke-width="2"/><circle cx="81.6" cy="52.6" r="1.7" fill="#ffffff" stroke="none"/>
        <path d="M71 54 L74 51.5 M71 58.5 L74.5 59" fill="none" stroke-width="2.2"/>
        </g>
        <path d="M27 42 L7 30 L13 42 L4 47 L23 50 Z" fill="${KERCH}" stroke-width="2.8"/>
        <path d="M27 47 L9 58 L17 59 L13 67 L31 51 Z" fill="${KERCH}" stroke-width="2.8"/>
        <circle cx="27" cy="46" r="4.6" fill="${KERCH}" stroke-width="2.6"/>
        ${['M79 47 C77 42 82 39 80 34 C78 29 83 26 82 22', 'M85 48 C89 44 92 47 93 42 C94 38 97 37 98 34', 'M88 53 C91 51 93 54 97 51'].map(d => K.line(d, '#e0505a', 3)).join('')}`, { fit: 0.92 }),
      // a butcher's cleaver
      weapon: K.svg(`
        <g transform="rotate(68 50 62)">
        ${K.line('M50 70 V44', '#6b4a2e', 5)}
        <path d="M48 47 L48 16 C58 12 68 13 75 17 L75 41 C68 45 58 47 48 47 Z" fill="${STEEL}"/>
        <circle cx="54" cy="22" r="2.6" fill="#8d93a3" stroke-width="2"/>
        <path d="M75 26 C69 28 72 34 68 36 C66 40 71 42 75 39 Z" fill="${BLOOD}" stroke="none"/>
        ${K.gloss(61, 26, 6, 3, -20, 0.5)}
        </g>`),
    },

    // Man-eater: the butcher has eaten well. Twice as wide, a napkin bib straining over the belly and spattered red,
    // Blood-scent's muzzle grown heavy, two tusk fangs and stubble, small hungry eyes. He swings a gnawed haunch.
    wolf_maneater: {
      body: K.svg(`
        <path d="M8 62 C8 38 26 28 51 28 C76 28 94 38 94 62 L94 80 C94 90 78 94 51 94 C24 94 8 90 8 80 Z" fill="${SKIN}"/>
        <path d="M8 72 C28 81 74 81 94 72 L94 80 C94 90 78 94 51 94 C24 94 8 90 8 80 Z" fill="#6e2420"/>
        ${K.line('M9 73 C28 82 74 82 93 73', '#3a2418', 3.5)}
        <path d="M24 34 C26 24 38 18 52 18 C68 18 78 24 80 34 C70 30 36 30 24 34 Z" fill="${KERCH}"/>
        <path d="M26 30 L10 24 L15 34 L8 40 L24 37 Z" fill="${KERCH}" stroke-width="3"/>
        <path d="M18 44 C14 38 18 33 25 34 C24 38 23 41 18 44 Z M84 43 C88 37 85 32 78 34 C79 38 80 41 84 43 Z" fill="${HAIR}" stroke-width="2.6"/>
        <path d="M28 70 C40 76 66 76 78 70 L80 92 L69 85 L60 93 L51 85 L42 93 L33 85 L25 91 Z" fill="${BIB}"/>
        <circle cx="28" cy="70" r="3.4" fill="${BIB}" stroke-width="2.4"/><circle cx="78" cy="70" r="3.4" fill="${BIB}" stroke-width="2.4"/>
        <g stroke="none" fill="${BLOOD}"><circle cx="42" cy="80" r="3.6"/><circle cx="47" cy="85" r="2"/><circle cx="64" cy="78" r="3"/><circle cx="58" cy="86" r="2.2"/><circle cx="70" cy="84" r="1.8"/></g>
        <g stroke="none" fill="#f08f8a" opacity=".55"><ellipse cx="30" cy="56" rx="5" ry="3"/><ellipse cx="82" cy="54" rx="4.5" ry="3"/></g>
        ${wolfEye(46, 44, 3.8, SKIN)}${wolfEye(62, 43, 3.8, SKIN)}
        <path d="M38 36 L52 40.5 M71 35 L57 40" fill="none" stroke-width="3.6"/>
        <path d="M38 62 C46 71 70 71 82 61" fill="none" stroke-width="3.4"/>
        <path d="M44 65.4 L46 57 L50.5 67.4 Z M72 65.4 L76.5 56.5 L78.5 63" fill="#ffffff" stroke-width="1.8"/>
        <path d="M48 56 C48 49 58 47 68 47.5 C78 48 88 50 88 56 C88 62 80 64 68 64 C56 64 48 62 48 56 Z" fill="#e5ad86"/>
        <path d="M58 60.5 C66 62 74 62 80 60" fill="none" stroke-width="2.2"/>
        <circle cx="86" cy="53" r="7" fill="#1c1d22" stroke-width="2"/><circle cx="87.8" cy="50.4" r="1.9" fill="#ffffff" stroke="none"/>
        <path d="M76 52 L79 49.5 M76 57 L79.5 57.5" fill="none" stroke-width="2.2"/>
        <g stroke="none" fill="#8a7862"><circle cx="40" cy="70" r="1.1"/><circle cx="50" cy="72" r="1.1"/><circle cx="64" cy="72" r="1.1"/><circle cx="74" cy="69" r="1.1"/><circle cx="57" cy="73.5" r="1.1"/></g>
        <path d="M31 80 C34 84 34 88 31 91 M75 79 C72 83 72 87 75 90" fill="none" stroke="#b9ad98" stroke-width="2.2"/>`, { fit: 0.9 }),
      // a gnawed haunch on the bone
      weapon: K.svg(`
        ${K.line('M50 92 V40', '#f4f1e6', 6)}
        <circle cx="45" cy="93" r="4.5" fill="#f4f1e6" stroke-width="3"/><circle cx="55" cy="93" r="4.5" fill="#f4f1e6" stroke-width="3"/>
        <path d="M47 46 C42 32 48 15 61 9 C67 7 72 8 74 11 C70 15 74 21 80 19 C84 31 77 44 63 47 C56 49 50 49 47 46 Z" fill="#a8553a"/>
        <path d="M53 32 C54 24 58 19 63 17" fill="none" stroke="#d98a64" stroke-width="3"/>
        ${K.gloss(56, 20, 5, 2.6, -40, 0.4)}`),
    },

    // ----- the changed forms -----

    // Howler, changed: blue-grey night fur, head thrown back, jaws open to the sky in a howl with sound rolling off
    // them. Ears laid back, and the torn night-blue cloak with its moon clasp still round its neck.
    wolf_howler_beast: {
      body: K.svg(`
        <path d="M36 30 L20 10 L42 22 Z" fill="#3a4262"/>
        <path d="M28 36 L4 24 L22 50 Z" fill="#4e5778"/>
        <path d="M24 38 L11 31 L21 45 Z" fill="${PINK}" stroke-width="2"/>
        <path d="M12 66 C12 50 22 40 38 40 H62 C78 42 88 54 88 66 L88 78 C88 88 76 91 50 91 C24 91 12 88 12 78 Z" fill="#5d6688"/>
        <path d="${K.fluff(50, 80, 28, 8, 12)}" fill="#a6aecb" stroke-width="2.5"/>
        <path d="M17 54 L3 58 L14 63 Z M15 63 L4 74 L17 70 Z" fill="${NIGHT}" stroke-width="2.6"/>
        <path d="M14 54 C28 62 50 63 70 52 L78 62 L71 74 L64 66 L58 82 L51 68 L43 84 L36 69 L28 80 L23 64 L14 70 Z" fill="${NIGHT}"/>
        ${fatMoon(41, 64, 7, MOON)}
        <g transform="translate(0 6)">
        <path d="M54 38 L89 8 L86 40 Z" fill="${MAW}"/>
        <path d="M62 40 C70 35 78 33 84 34 L83 37.5 Z" fill="#d9606a" stroke-width="2"/>
        <path d="M18 46 C14 30 26 15 42 14 C54 13 62 22 63 32 C63 44 54 52 42 53 C30 54 21 52 18 46 Z" fill="#5d6688"/>
        <path d="M42 20 C44 11 52 7 59 10 C62 11 64 12 67 10 L84 0 C91 -3 98 4 93 10 L62 33 C55 30 47 26 42 20 Z" fill="#8e96b4"/>
        <path d="M48 44 C60 40 72 36 83 34 C90 33 93 40 87 44 C78 49 68 54 58 57 C53 54 49 49 48 44 Z" fill="#8e96b4"/>
        <path d="M51 47 L54 52 L56 47.5 L58 52.5" fill="none" stroke-width="2.2"/>
        <path d="M66 28.4 L68.6 32.6 L71 25 Z M77 20.6 L79.4 24.6 L82 17.3 Z M66 41.6 L68.6 36.4 L71 40 Z M76 39 L78.4 34 L81 37.6 Z" fill="#ffffff" stroke-width="1.6"/>
        <circle cx="92" cy="5" r="5" fill="#1c1d22"/><circle cx="93" cy="3.2" r="1.3" fill="#ffffff" stroke="none"/>
        ${K.line('M93 19 Q98 25 94 32', MOON, 3)}${K.line('M97 12 Q102 25 97 38', MOON, 3)}
        ${wolfEye(42, 32, 5.6, '#5d6688')}
        <path d="M33 23 L50 28" fill="none" stroke-width="3.4"/>
        </g>`, { fit: 0.9 }),
      weapon: null,
    },

    // Alpha, changed: the pack leader standing tall. Broad shoulders under a great shaggy silver mane, the body
    // narrowing to the hips; a silver-grey head with a dark saddle and two tall ears, a long pale snout snarling over
    // two fangs. The gold moon circlet on its brow and the scar on its cheek.
    wolf_alpha_beast: {
      body: K.svg(`
        <path d="M4 66 C4 56 14 52 28 52 H74 C88 52 96 56 96 66 C94 76 82 82 76 88 C72 92 64 93 51 93 C38 93 30 92 26 88 C20 82 6 76 4 66 Z" fill="#3f4660"/>
        <path d="M36 78 C42 86 46 90 50 92 C55 90 60 86 66 78 Z" fill="#8e96b4"/>
        <path d="M6 70 L14 78 L22 71 L30 80 L38 72 L46 81 L54 72 L62 81 L70 72 L78 80 L86 71 L94 77 L97 66 L91 62 L98 56 L89 52 L93 45 L80 44 L74 26 L77 17 L64 18 L62 8 L54 14 L46 6 L40 14 L30 8 L28 18 L16 15 L18 26 L6 26 L12 36 L2 42 L10 48 L2 56 L8 60 L2 66 Z" fill="#c3c9d9"/>
        <path d="M14 46 L24 52 M10 58 L22 62 M84 54 L74 58" fill="none" stroke="#9aa1b4" stroke-width="2.6"/>
        <path d="M27 24 L20 -2 L42 15 Z" fill="#2f3550"/>
        <path d="M44 16 L56 -3 L63 21 Z" fill="#2f3550"/>
        <path d="M28 17 L25 6 L35 14 Z M50 14 L55 4 L58 17 Z" fill="${PINK}" stroke-width="2"/>
        <path d="M24 38 C22 24 32 14 46 14 C58 14 66 22 68 30 L88 34 C95 36 95 48 88 50 L66 55 C56 59 40 59 32 55 C26 51 24 45 24 38 Z" fill="#7a829c"/>
        <path d="M25 33 C26 21 36 14 47 14 C57 14 64 19 67 27 C60 24 52 25 46 29 C38 34 30 36 25 33 Z" fill="#2f3550"/>
        <path d="M63 36 L88 35 C94 37 94 48 88 50 L65 55 C61 49 61 42 63 36 Z" fill="#d7dbe6"/>
        <ellipse cx="91" cy="39" rx="4.2" ry="3.8" fill="#1c1d22"/>
        <path d="M70 39 L74 35 M77 39 L81 35" fill="none" stroke-width="2.4"/>
        <path d="M62 48 C70 50 80 47 91 46" fill="none" stroke-width="3"/>
        <path d="M70 48.8 L72.4 55.5 L75 48.2 Z M80 47.6 L82.2 53.5 L84.5 47.1 Z" fill="#ffffff" stroke-width="1.6"/>
        <path d="M43 44 L48 51" fill="none" stroke="#c9706a" stroke-width="2.8"/>
        <path d="M24 30 C33 22 48 18 64 20 L64 26 C48 24 35 29 26 37 Z" fill="${GOLD}" stroke-width="2.6"/>
        <circle cx="39" cy="25.5" r="5" fill="${NIGHT}" stroke-width="2.4"/>${fatMoon(38.7, 25.5, 3.2, MOON)}
        ${wolfEye(53, 35, 5.6, '#7a829c')}
        <path d="M44 26 L62 30" fill="none" stroke-width="3.8"/>`, { fit: 0.9 }),
      weapon: null,
    },

    // Blood-scent, changed: rust-red, lean and hunched, head low and thrust forward on a long snout with a big nose
    // drawing in red wisps of scent. Red gums and dripping jaws; a dark spiky ruff over the shoulders; the butcher's
    // blood-red kerchief still knotted round its neck.
    wolf_scent_beast: {
      body: K.svg(`
        <path d="M10 66 C10 48 22 38 38 38 C50 38 58 44 62 52 L66 62 C70 72 72 82 70 87 C62 91 50 92 38 92 C20 92 10 88 10 78 Z" fill="#8a4636"/>
        <path d="${K.fluff(40, 80, 22, 9, 10)}" fill="#c99a78" stroke-width="2.5"/>
        <g stroke="none" fill="${BLOOD}"><circle cx="32" cy="80" r="2.6"/><circle cx="46" cy="84" r="2.1"/><circle cx="52" cy="77" r="1.8"/></g>
        <path d="M12 64 Q18 66 21 74 Q14 70 12 64 Z M14 76 Q20 77 23 84 Q16 81 14 76 Z" fill="#5e2a20" stroke="none"/>
        <path d="M6 66 L2 56 L11 58 L8 47 L18 50 L18 39 L27 44 L30 33 L37 40 L43 31 L47 41 L55 36 L56 47 L64 46 L60 56 L66 62 L56 64 L44 66 L30 70 L18 74 L10 76 Z" fill="#6e3428"/>
        <g transform="translate(0 -4)">
        <path d="M56 26 L58 6 L68 26 Z" fill="#6e3428"/>
        <path d="M44 32 L38 6 L58 22 Z" fill="#8a4636"/>
        <path d="M45 26 L42 13 L52 21 Z" fill="${PINK}" stroke-width="2"/>
        <path d="M62 56 L90 54 C93 58 89 63 84 63 L64 66 Z" fill="#c99a78"/>
        <path d="M64 63 L86 61 C84 63.5 80 64.5 76 65 L64 66 Z" fill="#d9606a" stroke="none"/>
        <path d="M66 56.5 L68 61 L71 56 L74 60.5 L77 55.6 L80 60 L83 55" fill="#ffffff" stroke-width="1.6"/>
        <path d="M34 46 C34 32 44 24 56 24 C66 24 72 28 75 34 L92 40 C98 42 98 52 92 54 L72 60 C62 64 48 64 42 60 C37 56 34 52 34 46 Z" fill="#8a4636"/>
        <path d="M66 36 L92 41 C96 43 96 50 92 52 L68 56 Z" fill="#c99a78"/>
        <path d="M88 51 C88 54 86 55 86 57 C86 59 90 59 90 57 C90 55 88 54 88 51 Z M80 53 C80 55 79 56 79 57.5 C79 59 82 59 82 57.5 C82 56 80 55 80 53 Z" fill="${BLOOD}" stroke="none"/>
        </g>
        <path d="M36 62 L14 58 L21 66 L12 74 L34 69 Z" fill="${KERCH}" stroke-width="3"/>
        <path d="M37 55 C45 63 58 65 67 59 L69 66 C58 73 44 72 35 64 Z" fill="${KERCH}"/>
        <circle cx="36" cy="63" r="4" fill="${KERCH}" stroke-width="2.6"/>
        <g transform="translate(0 -4)">
        <ellipse cx="93" cy="45" rx="5" ry="4.2" fill="#1c1d22"/><circle cx="94.4" cy="43.4" r="1.2" fill="#ffffff" stroke="none"/>
        <path d="M97 41 C93 35 89 41 84 35 C81 31 78 34 75 30 M99 46 C99 39 94 37 92 32" fill="none" stroke="#e0505a" stroke-width="2.6"/>
        <g stroke="none" fill="${BLOOD}"><path d="M74 66 C74 70 72 73 74 76 C76 73 76 70 74 66 Z"/><path d="M82 64 C82 67 80.5 69 82 71 C83.5 69 83.5 67 82 64 Z"/></g>
        ${wolfEye(56, 38, 5, '#8a4636', '#ffbe3d')}
        <path d="M47 31 L63 34" fill="none" stroke-width="3.4"/>
        <path d="M58 30 L54 26" fill="none" stroke="#5e2a20" stroke-width="2.4"/>
        </g>`, { fit: 0.9 }),
      weapon: null,
    },

    // Man-eater, changed: a huge, wide, dark-crimson brute that fills its space, all maw: two rows of teeth round a red
    // tongue with a bone still in them, one heavy muzzle over the top row ending in the nose, little eyes, big torn ears
    // (a scrap of the red kerchief knotted on one), and the bloodied napkin under its jaw.
    wolf_maneater_beast: {
      body: K.svg(`
        <path d="M14 34 L6 0 L21 10 C19 15 24 19 28 14 L44 20 Z" fill="#5e2c28"/><path d="M88 34 L95 0 L62 18 Z" fill="#5e2c28"/>
        <path d="M16 26 L11 9 L18 14 Z M87 26 L91 9 L73 18 Z" fill="${PINK}" stroke-width="2"/>
        <path d="M2 62 C2 34 22 16 50 16 C78 16 98 34 98 62 L98 80 C98 92 80 96 50 96 C20 96 2 92 2 80 Z" fill="#5e2c28"/>
        <g transform="translate(4 0)">
        <path d="M16 46 C30 40 72 38 90 44 C90 64 74 76 54 76 C34 76 18 64 16 46 Z" fill="${MAW}"/>
        ${K.line('M6 44 L34 54', '#f4f1e6', 5)}
        <circle cx="5" cy="40" r="3.6" fill="#f4f1e6" stroke-width="2.6"/><circle cx="3" cy="47" r="3.6" fill="#f4f1e6" stroke-width="2.6"/>
        <path d="M18 47 L22 63 L26 44.5 L30 55 L34 43 L38 53 L42 42 L46 52 L50 41.5 L54 52 L58 41.5 L62 52 L66 42 L70 53 L74 43 L78 55 L82 44.5 L86 61 L89 45.5 C72 38 30 40 18 47 Z" fill="#ffffff" stroke-width="2.2"/>
        <path d="M26 66 L30 52 L34 71.5 L38 61 L42 74.5 L46 65 L50 76 L54 66 L58 76 L62 65 L66 74.5 L70 61 L74 71 L78 53 L82 65 C76 73 66 77 54 77 C42 77 32 73 26 66 Z" fill="#ffffff" stroke-width="2.2"/>
        </g>
        <path d="M40 40 C44 33 54 31 66 31 C80 31 92 32 97 38 C100 42 99 47 95 48 C80 44 50 42 22 47 C26 43 33 41 40 40 Z" fill="#7a3a32"/>
        <path d="M48 36 C58 34 72 34 84 35" fill="none" stroke="#5e2c28" stroke-width="2.4"/>
        <ellipse cx="95" cy="39" rx="5.8" ry="5" fill="#1c1d22"/><circle cx="96.6" cy="37" r="1.5" fill="#ffffff" stroke="none"/>
        <path d="M22 76 C36 82 66 82 80 76 L76 95 L66 89 L58 96 L50 89 L42 96 L34 89 L26 94 Z" fill="${BIB}"/>
        <g stroke="none" fill="${BLOOD}"><circle cx="40" cy="84" r="3.6"/><circle cx="45" cy="89" r="2"/><circle cx="64" cy="83" r="3"/><circle cx="57" cy="90" r="2.2"/></g>
        ${wolfEye(36, 28, 4.2, '#5e2c28')}${wolfEye(56, 26, 4.2, '#5e2c28')}
        <path d="M26 20 L44 25 M66 18 L49 23" fill="none" stroke-width="3.8"/>
        <path d="M66 19 L87 11 L89 19 L70 26 Z" fill="${KERCH}" stroke-width="2.8"/>
        <path d="M87 14 L96 8 L95 15 Z M88 17 L96 22 L91 25 Z" fill="${KERCH}" stroke-width="2.4"/>
        <circle cx="88" cy="15.5" r="3.6" fill="${KERCH}" stroke-width="2.4"/>`, { fit: 0.88 }),
      weapon: null,
    },
    // ---- third steps (FO.flags.evo3) ----
    // Moon-mad: the alpha has stopped pretending. A full moon behind him, his grey mane standing on end, one eye
    // already a wolf's and a wolf's ear through his hair, the same gold band and the same blue cloak.
    wolf_moonmad: {
      body: K.svg(`
        <circle cx="50" cy="32" r="31" fill="${MOON}" stroke-width="3" no-shade="1"/>
        <g stroke="none" fill="#e2cf86"><circle cx="30" cy="14" r="4"/><circle cx="72" cy="12" r="3"/><circle cx="76" cy="30" r="2.4"/></g>
        <path d="M4 90 C1 66 10 52 28 50 H74 C92 52 101 66 98 90 C88 94 70 95 51 95 C30 95 12 94 4 90 Z" fill="${NIGHT}"/>
        <path d="${K.BODY}" fill="${SKIN}"/>
        <path d="${K.CLOTH}" fill="${TUNIC}"/>
        ${zigzag(72)}
        <path d="M26 28 L17 3 L40 18 Z" fill="#7a829c"/>
        <path d="M26 20 L22 9 L33 17 Z" fill="${PINK}" stroke-width="2"/>
        <path d="M22 52 L9 46 L18 39 L7 29 L21 29 L16 14 L29 21 L32 6 L41 17 L49 2 L55 16 L65 4 L67 19 L80 10 L77 25 L92 23 L83 35 L94 43 L80 48 C76 36 66 30 52 30 C38 30 26 38 22 52 Z" fill="#b9bcc8"/>
        <path d="M24 42 C38 36 64 36 80 42 L80 48 C64 42 38 42 24 48 Z" fill="${GOLD}" stroke-width="2.6"/>
        <circle cx="52" cy="40" r="4.6" fill="${NIGHT}" stroke-width="2.2"/>${fatMoon(51.7, 40, 3, MOON)}
        <path d="M36 50 L50 55 M76 49 L60 54" fill="none" stroke-width="3.6"/>
        ${K.eye(44, 59, 4)}
        ${wolfEye(66, 58, 6, SKIN)}
        <path d="M40 67 Q55 80 72 65 Z" fill="${MAW}" stroke-width="2.8"/>
        <path d="M45 68.5 L47.5 75 L50 69.5 Z M61 69.5 L63.5 75 L66 68 Z" fill="#ffffff" stroke-width="1.6"/>
        <path d="M30 60 L34 66 M33 58 L37 64" fill="none" stroke="#c9706a" stroke-width="2"/>`, { fit: 0.9 }),
    },
    // Lycanthrope: the man-eater's curse is catching. The butcher half turned and staying that way: fur down his
    // cheeks, wolf's ears through the bandana, both eyes gold, and a bite on his shoulder that glows.
    wolf_lycan: {
      body: K.svg(`
        <path d="M22 36 L12 8 L36 24 Z M82 36 L92 8 L68 24 Z" fill="#7a3a32"/>
        <path d="M21 26 L17 14 L27 21 Z M83 26 L87 14 L77 21 Z" fill="${PINK}" stroke-width="2"/>
        <path d="${K.BODY}" fill="${SKIN}"/>
        <path d="${K.CLOTH}" fill="${TUNIC}"/>
        <path d="M22 50 C18 60 20 72 26 78 L30 70 L34 76 L36 64 C30 62 26 56 22 50 Z M80 50 C84 60 82 72 76 78 L72 70 L68 76 L66 64 C72 62 76 56 80 50 Z" fill="#7a3a32" stroke-width="3"/>
        ${K.dome(24)}
        <path d="M24 44 C24 28 36 18 52 18 C68 18 80 28 80 44 C62 38 40 38 24 44 Z" fill="${KERCH}"/>
        <path d="M80 38 L92 34 L90 42 L96 48 L84 46 Z" fill="${KERCH}" stroke-width="2.6"/>
        <path d="M36 46 L50 51 M76 46 L62 51" fill="none" stroke-width="4"/>
        ${wolfEye(45, 56, 5.4, SKIN)}${wolfEye(67, 56, 5.4, SKIN)}
        <path d="M50 62 C52 59 60 59 62 62 C60 66 52 66 50 62 Z" fill="#1c1d22" stroke-width="2"/>
        <path d="M40 70 C48 75 64 75 72 70" fill="none" stroke-width="3.2"/>
        <path d="M44 72 L46.5 65 L49 73 Z M63 73 L65.5 65 L68 72 Z" fill="#ffffff" stroke-width="1.8"/>
        <path d="M24 78 C38 84 64 84 80 78 L76 95 L66 89 L58 96 L50 89 L42 96 L34 89 L26 94 Z" fill="${BIB}"/>
        <g stroke="none" fill="${BLOOD}"><circle cx="42" cy="86" r="3"/><circle cx="62" cy="85" r="2.6"/></g>
        <g stroke="none" fill="#b78aff"><circle cx="8" cy="66" r="2.2"/><circle cx="13" cy="62" r="2.2"/><circle cx="18" cy="60" r="2.2"/><circle cx="9" cy="73" r="2.2"/><circle cx="14" cy="76" r="2.2"/></g>
        <path d="M4 60 C10 52 20 52 24 58 C22 70 14 80 6 80 C2 74 2 66 4 60 Z" fill="none" stroke="#b78aff" stroke-width="2" opacity=".7"/>`, { fit: 0.9 }),
    },
    // Moon-mad, changed: the alpha's wolf gone white under the moon. The same ruff and long muzzle, bleached, a
    // crescent burned into its brow where the gold band was, and its jaws slavering.
    wolf_moonmad_beast: {
      body: K.svg(`
        <circle cx="30" cy="20" r="18" fill="${MOON}" stroke-width="3" no-shade="1"/>
        <path d="M4 66 C4 56 14 52 28 52 H74 C88 52 96 56 96 66 C94 76 82 82 76 88 C72 92 64 93 51 93 C38 93 30 92 26 88 C20 82 6 76 4 66 Z" fill="#8e96b4"/>
        <path d="M6 70 L14 78 L22 71 L30 80 L38 72 L46 81 L54 72 L62 81 L70 72 L78 80 L86 71 L94 77 L97 66 L91 62 L98 56 L89 52 L93 45 L80 44 L74 26 L77 17 L64 18 L62 8 L54 14 L46 6 L40 14 L30 8 L28 18 L16 15 L18 26 L6 26 L12 36 L2 42 L10 48 L2 56 L8 60 L2 66 Z" fill="#f4f6fb"/>
        <path d="M14 46 L24 52 M10 58 L22 62 M84 54 L74 58" fill="none" stroke="#b9c0d4" stroke-width="2.6"/>
        <path d="M27 24 L20 -2 L42 15 Z" fill="#b9c0d4"/>
        <path d="M44 16 L56 -3 L63 21 Z" fill="#b9c0d4"/>
        <path d="M28 17 L25 6 L35 14 Z M50 14 L55 4 L58 17 Z" fill="${PINK}" stroke-width="2"/>
        <path d="M24 38 C22 24 32 14 46 14 C58 14 66 22 68 30 L88 34 C95 36 95 48 88 50 L66 55 C56 59 40 59 32 55 C26 51 24 45 24 38 Z" fill="#e6e9f2"/>
        <path d="M63 36 L88 35 C94 37 94 48 88 50 L65 55 C61 49 61 42 63 36 Z" fill="#ffffff"/>
        <ellipse cx="91" cy="39" rx="4.2" ry="3.8" fill="#1c1d22"/>
        <path d="M62 47 C70 52 80 50 91 46 L88 56 C80 60 70 60 64 55 Z" fill="${MAW}" stroke-width="3"/>
        <path d="M68 49.5 L70.4 56 L73 49.6 Z M79 49 L81.2 55 L83.5 48 Z" fill="#ffffff" stroke-width="1.6"/>
        <path d="M74 58 C74 62 75 65 76.5 65 C78 65 79 62 78.5 58 Z" fill="#bfe3f2" stroke-width="2"/>
        ${fatMoon(41, 23, 5, GOLD)}
        ${wolfEye(53, 35, 6, '#e6e9f2', '#ff8a5a')}
        <path d="M44 26 L62 30" fill="none" stroke-width="3.8"/>`, { fit: 0.9 }),
      weapon: null,
    },
    // Lycanthrope, changed: the man-eater's beast, gone black with the curse. The same great jaw and bib, violet eyes,
    // and over its shoulders the lit eyes of the ones it has already made.
    wolf_lycan_beast: {
      body: K.svg(`
        <g fill="#2a2238" stroke-width="2.6"><circle cx="8" cy="12" r="7"/><circle cx="50" cy="6" r="6"/></g>
        <g stroke="none" fill="${GOLDEYE}"><circle cx="5.5" cy="11" r="1.6"/><circle cx="10.5" cy="11" r="1.6"/><circle cx="48" cy="5" r="1.4"/><circle cx="52.4" cy="5" r="1.4"/></g>
        <path d="M14 34 L6 0 L21 10 C19 15 24 19 28 14 L44 20 Z" fill="#2f2a3c"/><path d="M88 34 L95 0 L62 18 Z" fill="#2f2a3c"/>
        <path d="M16 26 L11 9 L18 14 Z M87 26 L91 9 L73 18 Z" fill="#b78aff" stroke-width="2"/>
        <path d="M2 62 C2 34 22 16 50 16 C78 16 98 34 98 62 L98 80 C98 92 80 96 50 96 C20 96 2 92 2 80 Z" fill="#2f2a3c"/>
        <g transform="translate(4 0)">
        <path d="M16 46 C30 40 72 38 90 44 C90 64 74 76 54 76 C34 76 18 64 16 46 Z" fill="${MAW}"/>
        <path d="M18 47 L22 63 L26 44.5 L30 55 L34 43 L38 53 L42 42 L46 52 L50 41.5 L54 52 L58 41.5 L62 52 L66 42 L70 53 L74 43 L78 55 L82 44.5 L86 61 L89 45.5 C72 38 30 40 18 47 Z" fill="#ffffff" stroke-width="2.2"/>
        <path d="M26 66 L30 52 L34 71.5 L38 61 L42 74.5 L46 65 L50 76 L54 66 L58 76 L62 65 L66 74.5 L70 61 L74 71 L78 53 L82 65 C76 73 66 77 54 77 C42 77 32 73 26 66 Z" fill="#ffffff" stroke-width="2.2"/>
        </g>
        <path d="M40 40 C44 33 54 31 66 31 C80 31 92 32 97 38 C100 42 99 47 95 48 C80 44 50 42 22 47 C26 43 33 41 40 40 Z" fill="#4a4260"/>
        <ellipse cx="95" cy="39" rx="5.8" ry="5" fill="#1c1d22"/><circle cx="96.6" cy="37" r="1.5" fill="#ffffff" stroke="none"/>
        <path d="M22 76 C36 82 66 82 80 76 L76 95 L66 89 L58 96 L50 89 L42 96 L34 89 L26 94 Z" fill="${BIB}"/>
        <g stroke="none" fill="${BLOOD}"><circle cx="40" cy="84" r="3.6"/><circle cx="64" cy="83" r="3"/><circle cx="57" cy="90" r="2.2"/></g>
        ${wolfEye(36, 28, 4.6, '#2f2a3c', '#b78aff')}${wolfEye(56, 26, 4.6, '#2f2a3c', '#b78aff')}
        <path d="M26 20 L44 25 M66 18 L49 23" fill="none" stroke-width="3.8"/>
        <path d="M66 19 L87 11 L89 19 L70 26 Z" fill="${KERCH}" stroke-width="2.8"/>
        <circle cx="88" cy="15.5" r="3.6" fill="${KERCH}" stroke-width="2.4"/>
        <path d="M10 56 C8 62 10 68 14 70 M90 58 C92 64 90 70 86 72" fill="none" stroke="#b78aff" stroke-width="2.4"/>`, { fit: 0.88 }),
      weapon: null,
    },
    // ---- /third steps ----
  };
});
})();
