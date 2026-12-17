/* Bannerfolk · evolution drawings: the Monkey tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // The family look, from the gorilla: a round dark head, round side ears, a pale heart-shaped face plate with a heavy
  // brow line across it, two nostrils, a pale chest. The monkey is the light, small, long-tailed start of it.
  const FUR = '#6a6474', FACE = '#cdbfb8', BELLY = '#bcb0ae';
  const CHIMP = '#50515d', CFACE = '#b6aaa8';
  const BAB = '#a08c5c', BAB2 = '#8a7748', MANE = '#d2bf88', BPALE = '#c4b4a8', BFACE = '#7f7584';
  const MAN = '#5b5a40', MMANE = '#7d7a50', BEARD = '#e6b84a', RED = '#d8343a', BLUE = '#3f86dc';
  const blush = (x1, x2, y) => `<g stroke="none" fill="#f08f8a" opacity=".45"><ellipse cx="${x1}" cy="${y}" rx="3.6" ry="2.3"/><ellipse cx="${x2}" cy="${y}" rx="3.6" ry="2.3"/></g>`;
  const nostrils = (x, y, g) => `<g stroke="none" fill="#1c1d22"><ellipse cx="${x}" cy="${y}" rx="1.5" ry="2"/><ellipse cx="${x + (g || 4.6)}" cy="${y}" rx="1.5" ry="2"/></g>`;
  // the mandrill's amber eye, with a lid in its fur so the blink works
  const mEye = (x, y) => `<circle cx="${x}" cy="${y}" r="4.4" fill="#f2a830" stroke-width="2.4"/>${K.eye(x + 0.6, y + 0.4, 2.2)}${K.lid(x, y, 4.4, 4.4, MAN)}`;
  // a stroked limb: ink round a fur core
  const limb = (d, c, w) => K.line(d, c, w);
  // a knuckled fist resting on the ground
  const knuckles = (x, y, c) => `<path d="M${x - 7} ${y} C${x - 8} ${y - 8} ${x + 8} ${y - 8} ${x + 7} ${y} Z" fill="${c}" stroke-width="3"/>` +
    `<path d="M${x - 2.5} ${y - 4} V${y} M${x + 2.5} ${y - 4} V${y}" fill="none" stroke-width="1.8"/>`;
  // the baboon's long dog snout, seen from the side: it grows out of the face plate in the face's own colour, with
  // (x, y) the top of its root on the plate's right edge. Inked only along the top, round the tip and along the jaw,
  // so nothing crosses the join; it tapers to a blunt tip capped with a mauve nose pad
  const NOSE = '#8a5a72';
  const muzzle = (x, y, s, col, mouth) => {
    const P = (dx, dy) => `${x + dx * s} ${y + dy * s}`, w = s > 0.7 ? 3 : 2.4;
    const out = `M${P(0, 0)} C${P(6, 0.5)} ${P(12, 2)} ${P(17, 3.5)} C${P(22.5, 5)} ${P(23.5, 13)} ${P(18.5, 14)} C${P(12, 15.2)} ${P(4, 15.4)} ${P(-4, 14)}`;
    return `<path d="${out} C${P(-8, 10)} ${P(-5, 2)} ${P(0, 0)} Z" fill="${col}" stroke="none"/><path d="${out}" fill="none" stroke-width="${w}" stroke-linecap="round"/>` +
      `<path d="M${P(15.6, 3.2)} C${P(22.4, 4.4)} ${P(24.4, 13.2)} ${P(18.5, 14)} C${P(16.4, 14.3)} ${P(15, 11.6)} ${P(14.8, 8.8)} C${P(14.7, 6.6)} ${P(14.9, 4.4)} ${P(15.6, 3.2)} Z" fill="${NOSE}" stroke-width="${w * 0.75}"/>` +
      (mouth ? `<ellipse cx="${x + 20 * s}" cy="${y + 7.6 * s}" rx="1.4" ry="1.8" fill="#1c1d22" stroke="none"/>` +
        `<path d="M${P(1, 11)} C${P(5, 11.8)} ${P(9, 11.9)} ${P(12.5, 11.4)}" fill="none" stroke-width="2.2" stroke-linecap="round"/>` : '');
  };
  // a troop-mate standing behind, kept small, flat and a shade darker so the front baboon's head stays clear: a low
  // rounded body (d stretches it), a squat tan head with an ear, a pale face plate, a brow, two eyes and the snout
  const MATE = '#7c6a40', MFACE = '#b3a59e';
  const mate = (x, y, d) => `<path d="M${x - 11} ${y + 15} C${x - 11} ${y + 8} ${x - 6} ${y + 4} ${x + 1} ${y + 4} C${x + 8} ${y + 4} ${x + 12} ${y + 8} ${x + 12} ${y + 15} L${x + 12} ${y + 15 + d} C${x + 12} ${y + 21 + d} ${x + 7} ${y + 23 + d} ${x + 1} ${y + 23 + d} C${x - 6} ${y + 23 + d} ${x - 11} ${y + 21 + d} ${x - 11} ${y + 15 + d} Z" fill="${MATE}" stroke-width="2.8"/>` +
    `<circle cx="${x - 8.5}" cy="${y - 2}" r="3.4" fill="${MATE}" stroke-width="2.4"/><circle cx="${x - 8.5}" cy="${y - 2}" r="1.6" fill="${MFACE}" stroke="none"/>` +
    `<ellipse cx="${x}" cy="${y}" rx="9.2" ry="7.6" fill="${BAB2}" stroke-width="2.8"/>` +
    `<path d="M${x - 4} ${y + 0.5} C${x - 4} ${y - 3} ${x - 1} ${y - 4} ${x + 2} ${y - 3} C${x + 5} ${y - 4} ${x + 8} ${y - 3} ${x + 8} ${y + 0.5} C${x + 8} ${y + 4} ${x + 5} ${y + 6} ${x + 2} ${y + 6} C${x - 1} ${y + 6} ${x - 4} ${y + 4} ${x - 4} ${y + 0.5} Z" fill="${MFACE}" stroke-width="2.2"/>` +
    muzzle(x + 7.8, y - 1, 0.44, MFACE) +
    `<path d="M${x - 4} ${y - 3.2} C${x - 1.5} ${y - 5.4} ${x + 2} ${y - 5.4} ${x + 7.5} ${y - 3.4}" fill="none" stroke-width="2.6"/>` +
    K.eyes(x - 0.6, y - 1, 5, 1.5);
  return {

  // Monkey: small and bouncy. A big head on a little body, tipped forward on the move, one arm bent up reaching for
  // a branch with an open hand, a long tail curled out behind. The face plate and brow are the gorilla's, in a
  // lighter, softer fur.
  monkey: {
    body: K.svg(`
      ${limb('M34 84 C10 90 -1 72 2 54 C4 40 20 37 21 48 C22 56 13 57 12 50', FUR, 5)}
      <g transform="translate(-3 0) rotate(9 50 60)">
      ${limb('M68 62 C80 62 90 56 90 46 C90 36 87 28 84 22', FUR, 8)}
      <path d="M78 22 C77 15 79 11 81 12 C81 7 85 6 86 11 C87 7 91 8 90 13 C92 12 93 16 92 20 C91 26 80 27 78 22 Z" fill="${FACE}" stroke-width="3"/>
      <path d="M30 68 C30 56 40 50 52 50 C64 50 74 56 74 68 L74 80 C74 88 66 91 52 91 C38 91 30 88 30 80 Z" fill="${FUR}"/>
      <path d="M42 70 C42 64 47 62 53 62 C59 62 64 64 64 70 C64 80 59 86 53 86 C47 86 42 80 42 70 Z" fill="${BELLY}" stroke-width="3"/>
      ${limb('M34 64 C27 70 27 80 33 86', FUR, 7)}
      <circle cx="24" cy="32" r="8.5" fill="${FUR}" stroke-width="3.5"/><circle cx="24" cy="32" r="4.2" fill="${FACE}" stroke="none"/>
      <circle cx="82" cy="32" r="8.5" fill="${FUR}" stroke-width="3.5"/><circle cx="82" cy="32" r="4.2" fill="${FACE}" stroke="none"/>
      <path d="M27 33 C27 18 38 10 53 10 C68 10 79 18 79 33 C79 47 68 55 53 55 C38 55 27 47 27 33 Z" fill="${FUR}"/>
      <path d="M50 11 C48 4 54 1 58 4 C55 5 54 8 55 11" fill="${FUR}" stroke-width="3"/>
      <path d="M33 35 C32 24 42 21 54 25 C66 21 76 24 75 35 C76 45 66 52 54 52 C42 52 32 45 33 35 Z" fill="${FACE}" stroke-width="3"/>
      <path d="M36 29 C42 24 50 25 54 28 C58 25 66 24 72 29" fill="none" stroke-width="3"/>
      ${K.eyes(46, 34, 16, 4)}
      ${nostrils(52, 41)}
      ${blush(39, 69, 42)}
      <path d="M47 45.5 Q54.5 50 62 45.5" fill="none" stroke-width="2.6"/>
      ${K.gloss(42, 17, 6, 3, -30, 0.3)}
      </g>`, { fit: 0.93 }),
  },

  // Chimp: darker and longer in the arm, halfway to the gorilla. Caught mid-pounce: the body flung along a diagonal,
  // legs tucked up with the soles showing, one long arm cocked back behind the head and the other punched forward,
  // the knuckled fist landing in a yellow burst (the knock-down blow). Mouth an "OOH", big ears, speed lines behind.
  monkey_chimp: {
    body: K.svg(`
      <path d="M0 46 L12 38 M2 57 L16 48 M4 68 L13 62" fill="none" stroke="#8e8a96" stroke-width="3"/>
      ${limb('M48 50 C38 44 30 36 24 26', CHIMP, 10)}
      <circle cx="21" cy="22" r="7.5" fill="${CFACE}" stroke-width="3.5"/><path d="M16 20 C19 22 23 22 26 19" fill="none" stroke-width="2"/>
      <path d="M22 72 C10 70 3 78 5 86 C7 92 18 92 28 86 Z" fill="${CHIMP}"/>
      <ellipse cx="7.5" cy="82" rx="3.6" ry="6" fill="${CFACE}" stroke-width="2.6" transform="rotate(20 7.5 82)"/>
      <g fill="${CFACE}" stroke-width="2"><circle cx="5.8" cy="75.4" r="2"/><circle cx="9.2" cy="74" r="2"/><circle cx="12.6" cy="74.6" r="1.9"/></g>
      <path d="M16 78 C14 64 26 50 42 45 C54 41 66 44 68 54 C69 64 58 74 44 80 C32 86 18 88 16 78 Z" fill="${CHIMP}"/>
      <path d="M36 73 C40 66 46 61 53 58 C59 57 61 61 57 66 C53 71 47 75 41 77 C37 78 35 76 36 73 Z" fill="${CFACE}" stroke-width="3"/>
      <path d="M36 80 C26 82 20 90 26 93 C32 95 44 92 48 84 Z" fill="${CHIMP}"/>
      <ellipse cx="22.5" cy="90" rx="3.4" ry="5.4" fill="${CFACE}" stroke-width="2.6" transform="rotate(60 22.5 90)"/>
      <g fill="${CFACE}" stroke-width="2"><circle cx="16.6" cy="88.6" r="2"/><circle cx="16" cy="92.4" r="2"/><circle cx="18.2" cy="95.4" r="1.9"/></g>
      ${limb('M58 58 C66 60 72 59 78 56', CHIMP, 11)}
      <path d="M90 41 L92 47 L98 44 L95 50 L101 53 L95 55 L98 61 L92 58 L90 64 L88 58 Z" fill="#ffd34d" stroke-width="2.2"/>
      <path d="M76 50 C76 45 82 44 85 46 C89 47 91 51 90 55 C89 60 84 62 80 61 C76 60 75 55 76 50 Z" fill="${CFACE}" stroke-width="3.2"/>
      <path d="M84 47 V53 M88 49 V55 M80 47 V52" fill="none" stroke-width="1.8"/>
      <circle cx="43" cy="32" r="8" fill="${CHIMP}" stroke-width="3.5"/><circle cx="43" cy="32" r="4" fill="${CFACE}" stroke="none"/>
      <circle cx="81" cy="32" r="8" fill="${CHIMP}" stroke-width="3.5"/><circle cx="81" cy="32" r="4" fill="${CFACE}" stroke="none"/>
      <path d="M45 33 C45 20 53 13 63 13 C73 13 80 20 80 33 C80 45 73 52 63 52 C53 52 45 45 45 33 Z" fill="${CHIMP}"/>
      <path d="M49 35 C48 27 56 24 64 28 C71 24 78 27 77 35 C78 44 71 50 63.5 50 C56 50 48 44 49 35 Z" fill="${CFACE}" stroke-width="3"/>
      <path d="M50 30 C54 25 60 25 64 29 C68 25 73 25 77 30" fill="none" stroke-width="4.5"/>
      ${K.eyes(57.5, 34, 12, 3)}
      ${nostrils(61.5, 39.5, 4)}
      <ellipse cx="64" cy="45.5" rx="3.6" ry="3.4" fill="#5a2a2e" stroke-width="2.6"/>
      ${K.gloss(55, 19, 5, 2.5, -30, 0.25)}`, { fit: 0.93 }),
  },

  // Baboon: the tan branch. A hunched ape with the family's round head, brow and eyes and the monkey's pale face
  // and blush, but a long dog snout in the face colour jutting forward from under the brow, tipped with a mauve nose
  // pad, pale cheek ruffs, a pale shaggy cape on the shoulders and a thin tail kinked up and over. Two small, darker
  // troop-mates sit behind it: the more of them, the harder it hits.
  monkey_baboon: {
    body: K.svg(`
      ${mate(17, 20, 3)}
      ${mate(74, 13, 2)}
      ${K.line('M28 84 C17 84 12 74 12 60 C12 55 9 56 6 64', BAB, 4)}
      <path d="M22 72 C22 60 32 54 48 54 C64 54 78 60 78 70 L78 80 C78 88 68 91 50 91 C34 91 22 88 22 80 Z" fill="${BAB}"/>
      <path d="M38 78 C38 72 44 70 50 70 C56 70 62 72 62 78 C62 85 56 88 50 88 C44 88 38 85 38 78 Z" fill="${BPALE}" stroke-width="3"/>
      <path d="M18 62 C20 52 32 47 48 47 C64 47 76 51 82 60 L77 70 L67 63 L55 72 L43 64 L30 71 Z" fill="${MANE}"/>
      ${limb('M28 66 C24 74 23 80 25 86', BAB, 8)}
      ${knuckles(25, 90, BAB2)}
      ${limb('M72 64 C75 72 75 80 73 86', BAB, 8)}
      ${knuckles(73, 90, BAB2)}
      <path d="M40 48 C34 50 31 54 31 58 L36 57 L34 62 L41 59 Z" fill="${MANE}" stroke-width="2.8"/>
      <circle cx="35" cy="31" r="6" fill="${BAB}" stroke-width="3"/><circle cx="35" cy="31" r="2.8" fill="${FACE}" stroke="none"/>
      <path d="M35 36 C35 24 42 18 51 18 C61 18 67 24 67 35 C67 47 60 55 51 55 C42 55 35 48 35 36 Z" fill="${BAB}"/>
      <path d="M40 36 C40 29 46 27 52 29 C58 27 64 29 64 36 C64 45 62 52 52 52 C45 52 40 45 40 36 Z" fill="${FACE}" stroke-width="3"/>
      <path d="M44 53 L48 61 L52 55 L57 62 L60 52 Z" fill="${MANE}" stroke-width="2.6"/>
      <ellipse cx="48" cy="45" rx="3.4" ry="2.2" fill="#f08f8a" stroke="none" opacity=".5"/>
      ${muzzle(64, 35, 1, FACE, true)}
      <path d="M41 30 C45 26 49 26 52 29 C55 26 60 26 64 30" fill="none" stroke-width="5"/>
      ${K.eyes(46.5, 34, 10.5, 2.7)}
      ${K.gloss(45, 23, 5, 2.6, -30, 0.3)}`, { fit: 0.93 }),
  },

  // Mandrill: the baboon grown into a war mask. A dark-olive ruff standing up in six spikes, hunched shoulders and
  // long arms down to the knuckles, a golden beard, and the baboon's snout now painted and long: a red ridge down
  // the nose to a red tip, between blue ridged cheeks. Jaws wide on big fangs, shock lines flying off.
  monkey_mandrill: {
    body: K.svg(`
      <path d="M10 34 L2 28 M8 50 L0 50 M92 34 L100 28 M94 50 L100 50" fill="none" stroke="${BEARD}" stroke-width="3"/>
      <path d="M23 64 L6.0 57.2 Q3 56 5.7 54.3 L19 46 L7.6 37.9 Q5 36 8.0 35.0 L23 30 L16.6 18.8 Q15 16 18.1 16.6 L35 20 L69 20 L85.9 16.6 Q89 16 87.4 18.8 L81 30 L96.0 35.0 Q99 36 96.4 37.9 L85 46 L98.3 54.3 Q101 56 98.0 57.2 L81 64 Z" fill="${MMANE}" stroke-linejoin="round"/>
      <path d="M14 52 L21 50 M15 34 L23 35 M24 22 L30 25 M86 52 L79 50 M85 34 L77 35 M76 22 L70 25" fill="none" stroke="#4a4934" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M8 82 C6 64 16 52 32 48 L76 48 C92 52 100 64 96 82 C92 90 78 92 52 92 C26 92 12 90 8 82 Z" fill="${MAN}"/>
      <path d="M30 72 C30 64 40 60 52 60 C64 60 74 64 74 72 L74 82 C74 88 66 90 52 90 C38 90 30 88 30 82 Z" fill="${MMANE}" stroke-width="3"/>
      ${limb('M24 58 C16 66 14 76 15 84', MAN, 10)}
      ${knuckles(15, 89, '#4a4936')}
      ${limb('M84 58 C92 66 92 76 89 84', MAN, 10)}
      ${knuckles(89, 89, '#4a4936')}
      <path d="M28 36 C28 20 40 12 54 12 C68 12 80 20 80 36 C80 54 68 64 54 64 C40 64 28 54 28 36 Z" fill="${MAN}"/>
      <path d="M33 54 C34 72 44 82 55 82 C66 82 76 72 77 54 Z" fill="${BEARD}"/>
      <path d="M40 70 L43 76 M70 70 L67 76" fill="none" stroke="#b88a2a" stroke-width="2"/>
      <path d="M43 38 C35 40 33 52 36 58 C39 64 47 64 50 60 L50 40 Z" fill="${BLUE}" stroke-width="3"/>
      <path d="M67 38 C75 40 77 52 74 58 C71 64 63 64 60 60 L60 40 Z" fill="${BLUE}" stroke-width="3"/>
      <path d="M39 46 L47 48 M38 52 L47 53 M71 46 L63 48 M72 52 L63 53" fill="none" stroke="#2a5aa0" stroke-width="2"/>
      <path d="M51 32 C52 30 58 30 59 32 L60 54 C63 55 63 61 60 62 C57 63 53 63 50 62 C47 61 47 55 50 54 Z" fill="${RED}" stroke-width="3"/>
      <g stroke="none" fill="#1c1d22"><ellipse cx="52.5" cy="59" rx="1.6" ry="2"/><ellipse cx="57.5" cy="59" rx="1.6" ry="2"/></g>
      <path d="M36 27 L50 32 M74 27 L60 32" fill="none" stroke-width="5"/>
      ${mEye(44, 33)}${mEye(66, 33)}
      <path d="M45 66 C50 64 60 64 65 66 C65 74 60 78 55 78 C50 78 45 74 45 66 Z" fill="#5a1a22" stroke-width="3"/>
      <path d="M47.5 66 L49.5 74 L52 66 Z M58 66 L60.5 74 L62.5 66 Z" fill="#ffffff" stroke-width="1.8"/>
      ${K.gloss(40, 21, 5, 2.6, -30, 0.25)}`, { fit: 0.93 }),
  },
    // ---- third steps (FO.flags.evo3) ----
  // Silverback: the gorilla, old, huge and up on its feet. A silver saddle across the back and shoulders, a tall
  // crest, a scar over one eye, both fists on its chest and its mouth wide open.
  gorilla_silverback: {
    body: K.svg(`
      <path d="M8 70 C6 40 24 20 50 20 C76 20 94 40 92 70 C92 84 80 90 50 90 C20 90 8 84 8 70 Z" fill="#c9ccd6"/>
      <path d="M14 56 C16 44 22 36 30 32 M86 56 C84 44 78 36 70 32" fill="none" stroke="#9a9eab" stroke-width="2.4"/>
      <path d="M22 62 C22 46 34 40 50 40 C66 40 78 46 78 62 L78 78 C78 88 66 91 50 91 C34 91 22 88 22 78 Z" fill="#3d3f4b"/>
      <path d="M32 66 C32 57 43 55 50 59 C57 55 68 57 68 66 C68 76 60 83 50 83 C40 83 32 76 32 66 Z" fill="#8d909c" stroke-width="3"/>
      <path d="M50 59 V82 M40 75 Q45 77 49 75 M51 75 Q55 77 60 75" fill="none" stroke-width="2.2" opacity=".55"/>
      ${limb('M17 44 C5 54 7 70 18 72 C26 73 31 69 35 65', '#3d3f4b', 12)}
      ${limb('M83 44 C95 54 93 70 82 72 C74 73 69 69 65 65', '#3d3f4b', 12)}
      <path d="M10 56 C10 52 13 50 16 50 M90 56 C90 52 87 50 84 50" fill="none" stroke="#c9ccd6" stroke-width="2.6"/>
      <g fill="#4a4d59" stroke-width="3"><circle cx="37" cy="64" r="8"/><circle cx="63" cy="64" r="8"/></g>
      <path d="M33 61 V67 M37 60 V67 M41 61 V67 M59 61 V67 M63 60 V67 M67 61 V67" fill="none" stroke-width="1.8"/>
      <path d="M26 54 L21 50 M24 60 L18 60 M74 54 L79 50 M76 60 L82 60" fill="none" stroke="#f2c14e" stroke-width="2.6"/>
      <circle cx="30" cy="30" r="5.5" fill="#3d3f4b" stroke-width="3"/><circle cx="74" cy="30" r="5.5" fill="#3d3f4b" stroke-width="3"/>
      <path d="M31 34 C29 16 40 2 52 0 C64 2 75 16 73 34 C73 46 64 56 52 56 C40 56 31 46 31 34 Z" fill="#3d3f4b"/>
      <path d="M37 35 C36 25 45 23 53 25 C61 23 70 25 69 35 C72 46 64 54 53 54 C42 54 34 46 37 35 Z" fill="#8d909c" stroke-width="3"/>
      <path d="M36 29 C43 22 50 25 53 28 C56 25 63 22 70 29" fill="none" stroke-width="6"/>
      ${K.eyes(46, 33.5, 14, 3)}
      <path d="M62 22 L67 38" fill="none" stroke="#e6e8ee" stroke-width="2.2"/>
      ${nostrils(50.5, 39, 5.5)}
      <path d="M44 43 C48 41 58 41 62 43 C62 49 58 52 53 52 C48 52 44 49 44 43 Z" fill="#5a1a22" stroke-width="2.6"/>
      <path d="M46 43 L47.5 47.5 L49.5 43 Z M56.5 43 L58.5 47.5 L60 43 Z" fill="#ffffff" stroke-width="1.6"/>
      ${K.gloss(42, 10, 5, 3, -30, 0.25)}${K.gloss(20, 34, 3, 7, -40, 0.45)}`),
  },
  // Drill sergeant: a drill, the mandrill's dark-faced cousin, in a campaign hat. A black ridged face in a white
  // ruff, a red lower lip, stripes on one arm, a whistle round its neck, barking and pointing.
  monkey_drill: {
    body: K.svg(`
      <path d="M23 64 L6.0 57.2 Q3 56 5.7 54.3 L19 46 L7.6 37.9 Q5 36 8.0 35.0 L23 30 L35 24 L69 24 L81 30 L96.0 35.0 Q99 36 96.4 37.9 L85 46 L98.3 54.3 Q101 56 98.0 57.2 L81 64 Z" fill="#e9e4d2" stroke-linejoin="round"/>
      <path d="M14 52 L21 50 M15 37 L23 38 M86 52 L79 50 M85 37 L77 38" fill="none" stroke="#b9b29a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M8 82 C6 64 16 52 32 48 L76 48 C92 52 100 64 96 82 C92 90 78 92 52 92 C26 92 12 90 8 82 Z" fill="#5a5f3a"/>
      <path d="M30 72 C30 64 40 60 52 60 C64 60 74 64 74 72 L74 82 C74 88 66 90 52 90 C38 90 30 88 30 82 Z" fill="#8a8f5a" stroke-width="3"/>
      ${limb('M24 58 C16 66 14 76 15 84', '#5a5f3a', 10)}
      ${knuckles(15, 89, '#3f4328')}
      <path d="M10 63 L15 67 L20 62 M10 68 L15 72 L20 67 M10 73 L15 77 L20 72" fill="none" stroke="#f2c14e" stroke-width="2.4"/>
      ${limb('M84 58 C93 54 96 46 96 38', '#5a5f3a', 10)}
      <path d="M90 38 C90 32 93 30 95 30 V20 C95 17 99 17 99 20 V32 C101 34 101 40 98 42 C95 44 90 42 90 38 Z" fill="#3f4328" stroke-width="2.6"/>
      <path d="M28 36 C28 22 40 16 54 16 C68 16 80 22 80 36 C80 54 68 64 54 64 C40 64 28 54 28 36 Z" fill="#3a3a34"/>
      <path d="M33 54 C34 72 44 82 55 82 C66 82 76 72 77 54 Z" fill="#e9e4d2"/>
      <path d="M40 70 L43 76 M70 70 L67 76" fill="none" stroke="#b9b29a" stroke-width="2"/>
      <path d="M43 38 C35 40 33 52 36 58 C39 64 47 64 50 60 L50 40 Z" fill="#22232a" stroke-width="3"/>
      <path d="M67 38 C75 40 77 52 74 58 C71 64 63 64 60 60 L60 40 Z" fill="#22232a" stroke-width="3"/>
      <path d="M39 46 L47 48 M38 52 L47 53 M71 46 L63 48 M72 52 L63 53" fill="none" stroke="#4a4c58" stroke-width="2"/>
      <path d="M51 34 C52 32 58 32 59 34 L60 54 C63 55 63 61 60 62 C57 63 53 63 50 62 C47 61 47 55 50 54 Z" fill="#2c2d36" stroke-width="3"/>
      ${nostrils(52.5, 59, 5)}
      <path d="M36 29 L50 34 M74 29 L60 34" fill="none" stroke-width="5"/>
      ${mEye(44, 35)}${mEye(66, 35)}
      <path d="M44 66 C50 64 60 64 66 66 C66 76 60 80 55 80 C50 80 44 76 44 66 Z" fill="#5a1a22" stroke-width="3"/>
      <path d="M47.5 66 L49.5 73 L52 66 Z M58 66 L60.5 73 L62.5 66 Z" fill="#ffffff" stroke-width="1.8"/>
      <path d="M46 76 C50 79 60 79 64 76" fill="none" stroke="${RED}" stroke-width="3"/>
      <ellipse cx="54" cy="19" rx="36" ry="6.5" fill="#8a7a4a"/>
      <path d="M34 18 C34 3 45 -2 54 3 C63 -2 74 3 74 18 C68 21 40 21 34 18 Z" fill="#a08c5c"/>
      <path d="M54 4 V12 M44 6 C46 9 47 12 47 15 M64 6 C62 9 61 12 61 15" fill="none" stroke="#7c6a40" stroke-width="2.2"/>
      <path d="M34.5 15 C40 19 68 19 73.5 15 L74 19 C68 22.5 40 22.5 34 19 Z" fill="#3a2f22" stroke-width="2.4"/>
      <circle cx="54" cy="18.5" r="3.2" fill="#f2c14e" stroke-width="2"/>
      <path d="M34 80 C30 84 30 88 32 90" fill="none" stroke="#f2c14e" stroke-width="2.2"/>
      <path d="M28 88 H38 C41 88 41 94 38 94 H32 C28 94 26 91 28 88 Z" fill="#c9ced8" stroke-width="2.4"/>
      ${K.gloss(42, 6, 5, 2.4, -20, 0.3)}`, { fit: 0.93 }),
  },
    // ---- /third steps ----
  };
});
})();
