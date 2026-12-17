/* Bannerfolk · evolution drawings: the Hedgehog tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // the hedgehog's lineage: a cream face with a round cheek, a black bead nose, a pink blush, a brown back
  const FACE = '#f0d9b5', NOSE = '#3a2a22', BLUSH = '#f4a3b6', BROWN = '#6b4630', DARK = '#4a3226';
  const QUILL = '#f4ecd8', TIP = '#2b211c', RED = '#c8323a', TOOTH = '#f2a03a';
  const SHELL = '#b8916a', SBAND = '#8a6646', STONE = '#8f8272', SROSE = '#aa9c86', SEDGE = '#625646', BONE = '#f4ecd8', MOSS = '#7fae4a';
  const f = n => n.toFixed(1);
  // one quill: a long thin spike from (cx, cy) outward at angle a (degrees, screen space), with a dark (or red) tip
  const quill = (cx, cy, a, r0, r1, w, tip) => {
    const t = a * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t), px = -uy, py = ux;
    const P = (r, s) => `${f(cx + ux * r + px * s)} ${f(cy + uy * r + py * s)}`;
    const rm = r0 + (r1 - r0) * (tip === RED ? 0.6 : 0.72), wm = w * 0.28, tx = cx + ux * r1, ty = cy + uy * r1;
    return `<path d="M${P(r0, -w)} L${P(r1, 0)} L${P(r0, w)} Z" fill="${QUILL}" stroke-width="2.2" no-shade="1"/>` +
      `<path d="M${P(rm, -wm)} L${P(r1, 0)} L${P(rm, wm)} Z" fill="${tip || TIP}" stroke="none"/>` +
      (tip === RED ? drop(+f(tx), +f(ty + 2), 1.3) : '');
  };
  // a Quillback quill: longer and stouter than the porcupine's, cream with a long dark tip
  const dart = (cx, cy, a, r0, r1, w) => {
    const t = a * Math.PI / 180, ux = Math.cos(t), uy = Math.sin(t), px = -uy, py = ux;
    const P = (r, s) => `${f(cx + ux * r + px * s)} ${f(cy + uy * r + py * s)}`;
    const L = r1 - r0, k = r => w * (1 - (r - r0) / L), tp = r0 + L * 0.7;
    return `<path d="M${P(r0, -w)} L${P(r1, 0)} L${P(r0, w)} Z" fill="${QUILL}" stroke-width="2.4" no-shade="1"/>` +
      `<path d="M${P(tp, -k(tp))} L${P(r1, 0)} L${P(tp, k(tp))} Z" fill="${TIP}" stroke="none"/>`;
  };
  const drop = (x, y, s) => `<path d="M${x} ${y} C${f(x + 2.6 * s)} ${f(y + 3.4 * s)} ${f(x + 2.6 * s)} ${f(y + 6 * s)} ${x} ${f(y + 6 * s)} C${f(x - 2.6 * s)} ${f(y + 6 * s)} ${f(x - 2.6 * s)} ${f(y + 3.4 * s)} ${x} ${y} Z" fill="${RED}" stroke-width="1.8"/>`;
  // an n-point star (an impact spark)
  const star = (cx, cy, R, r, n, fill) => `<path d="M${Array.from({ length: n * 2 }, (_, i) => {
    const a = (i * 180 / n - 90) * Math.PI / 180, q = i % 2 ? r : R;
    return `${f(cx + Math.cos(a) * q)} ${f(cy + Math.sin(a) * q)}`;
  }).join(' L')} Z" fill="${fill || '#ffd34d'}" stroke-width="2.2" no-shade="1"/>`;
  const range = (a0, a1, n) => Array.from({ length: n }, (_, i) => a0 + (a1 - a0) * i / (n - 1));
  // a glyptodon rosette: a raised round plate in a ring of small ones
  const rosette = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${SROSE}" stroke-width="2.4" no-shade="1"/>`;
  return {
    // Porcupine: the hedgehog's short brown spikes have become a great fan of long cream quills with dark tips,
    // three of them red and dripping. A darker, bulkier body; the same cream face, now with orange rodent buck teeth.
    hog_porcupine: {
      body: K.svg(`
        ${range(-58, -192, 15).map((a, i) => quill(44, 66, a, 14, Math.min(i % 2 ? 42 : 48, 38 / Math.max(0.01, -Math.cos(a * Math.PI / 180))), 5.4, [1, 3, 5].includes(i) ? RED : '')).join('')}
        <path d="M14 80 C8 62 18 40 38 36 C54 33 66 40 70 50 L66 82 C58 90 44 92 32 91 C22 90 16 86 14 80 Z" fill="${DARK}"/>
        <path d="M22 70 C24 56 32 48 44 45 M26 82 C30 70 38 62 50 58 M34 52 L38 59 M24 62 L30 66" fill="none" stroke="#6b4a38" stroke-width="2.5"/>
        ${range(-165, -55, 6).map(a => quill(40, 66, a, 8, 32, 4, '')).join('')}
        <path d="M46 89 C40 66 52 46 70 45 C84 45 94 55 96 63 C97 70 92 73 87 73 C86 84 76 90 62 90 Z" fill="${FACE}"/>
        <path d="M84 72 L84.4 79 L88.6 78.6 L88 72 Z" fill="${TOOTH}" stroke-width="2"/>
        <circle cx="94" cy="62" r="4.6" fill="${NOSE}" stroke-width="2.5"/><circle cx="92.8" cy="60.6" r="1.4" fill="#ffffff" stroke="none"/>
        ${K.eye(74, 57, 4.2)}
        <path d="M67 50 L78 51" fill="none" stroke-width="2.8"/>
        <path d="M72 70 Q78 74 84 71" fill="none" stroke-width="2.5"/>
        <ellipse cx="63" cy="68" rx="5" ry="3" fill="${BLUSH}" stroke="none" opacity=".7"/>
        ${K.gloss(62, 53, 5, 2.5, -40, 0.4)}`, { fit: 0.93 }),
    },

    // Quillback: the porcupine turned artillery. Its quills are longer and stouter, raked forward over its head like
    // a loaded battery, and a volley of two is already flying off to the right, the lead one dripping red.
    // Darker coat and a squinting aim.
    hog_quill: {
      body: K.svg(`
        ${[[12, 62, -108, 26], [18, 52, -94, 32], [27, 46, -81, 34], [39, 42, -68, 32], [50, 41, -56, 28], [61, 44, -43, 24]].map(([x, y, a, l]) => dart(x, y, a, -8, l, 4.6)).join('')}
        ${[[9, 68, -114, 26], [14, 56, -100, 34], [22, 48, -88, 40], [33, 43, -75, 41], [45, 41, -62, 35], [56, 42, -50, 28], [65, 46, -37, 24]].map(([x, y, a, l]) => dart(x, y, a, -8, l, 5.6)).join('')}
        <path d="M6 84 C2 66 16 45 40 41 C56 39 68 44 72 52 L68 86 C60 92 44 92 28 91 C16 90 7 89 6 84 Z" fill="#3a2620"/>
        <path d="M48 89 C42 66 54 47 71 46 C85 46 94 55 96 63 C97 70 92 73 87 73 C86 84 76 90 62 90 Z" fill="${FACE}"/>
        <path d="M84 72 L84.4 79 L88.6 78.6 L88 72 Z" fill="${TOOTH}" stroke-width="2"/>
        <circle cx="94" cy="62" r="4.6" fill="${NOSE}" stroke-width="2.5"/><circle cx="92.8" cy="60.6" r="1.4" fill="#ffffff" stroke="none"/>
        ${K.eye(75, 59, 4)}
        <path d="M66 51 L81 55" fill="none" stroke-width="3.6"/>
        <path d="M73 72 Q79 73 84 70" fill="none" stroke-width="2.5"/>
        <ellipse cx="64" cy="69" rx="5" ry="3" fill="${BLUSH}" stroke="none" opacity=".7"/>
        ${dart(62, 6, 0, 0, 34, 5.4)}${drop(96, 6, 1.1)}
        ${dart(76, 19, 0, 0, 22, 4.2)}
        <path d="M55 3 L61 3 M53 7.5 L60 7.5 M55 12 L61 12 M67 16 L72 16 M66 21 L72 21" fill="none" stroke-width="2.2"/>
        ${K.gloss(62, 54, 5, 2.5, -40, 0.4)}`, { fit: 0.93 }),
    },

    // Armadillo: the hedgehog's spiky back has closed into a smooth tan dome of hinged armour bands with a scalloped
    // skirt. Same cream face, now with a long snout and a tall ear, an armoured cap, and a ringed tail. An arrow that
    // hit the shell lies snapped beside a little 'clonk' spark.
    hog_armadillo: {
      body: K.svg(`
        <path d="M18 82 C10 84 4 80 3 74 C8 78 13 78 18 74 Z" fill="${SHELL}" stroke-width="3"/>
        <path d="M10 88 C6 60 22 32 48 30 C68 29 80 42 82 60 L82 88 C66 92 30 92 10 88 Z" fill="${SHELL}"/>
        <path d="M30 34 C24 50 22 70 24 89 M44 30 C40 48 39 70 40 90 M58 31 C56 50 56 70 57 90 M70 37 C70 54 70 72 71 89" fill="none" stroke="${SBAND}" stroke-width="3"/>
        <g fill="${SBAND}" stroke="none">${[[20, 56], [18, 72], [33, 44], [32, 62], [32, 78], [48, 42], [48, 60], [49, 76], [63, 46], [64, 62], [64, 78], [76, 56], [76, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`).join('')}</g>
        <path d="M10 88 L14 82 L20 88 L26 82 L32 88 L38 82 L44 88 L50 82 L56 88 L62 82 L68 88 L74 82 L82 88 C66 92 30 92 10 88 Z" fill="${SBAND}" stroke-width="3"/>
        <path d="M73 48 C70 38 74 31 80 30 C85 32 85 42 80 50 Z" fill="${FACE}" stroke-width="3"/>
        <path d="M77 46 C76 40 78 36 80 34" fill="none" stroke="${BLUSH}" stroke-width="2.4"/>
        <path d="M64 86 C60 66 68 50 80 48 C88 48 94 56 98 66 C99 71 96 74 92 73 C88 80 80 88 70 89 Z" fill="${FACE}"/>
        <path d="M68 54 C72 44 82 42 88 50 C82 50 74 52 68 54 Z" fill="${SHELL}" stroke-width="3"/>
        <circle cx="97" cy="67" r="3.4" fill="${NOSE}" stroke-width="2.2"/><circle cx="96.2" cy="66" r="1" fill="#ffffff" stroke="none"/>
        ${K.eye(82, 59, 3.6)}
        <path d="M82 76 Q87 78 91 75" fill="none" stroke-width="2.5"/>
        <ellipse cx="74" cy="70" rx="4.5" ry="2.8" fill="${BLUSH}" stroke="none" opacity=".7"/>
        <path d="M9 14 L19 26" fill="none" stroke-width="5"/><path d="M9 14 L19 26" fill="none" stroke="#b07a46" stroke-width="2.4"/>
        <path d="M4 9 L11 9 L9 17 Z" fill="#c9ced8" stroke-width="2"/>
        <path d="M14 8 Q18 4 24 6 M21 14 Q25 11 30 13" fill="none" stroke-width="2.2"/>
        ${star(25, 34, 9, 4, 6)}
        ${K.gloss(32, 42, 9, 4, -30, 0.45)}`, { fit: 0.93 }),
    },

    // Glyptodon: the armadillo's dome grown into a warm tan boulder of a shell, studded with rosette plates, with moss
    // on top, a crack and a heavy scalloped skirt. The armadillo's head (long snout, tall pink ear, armoured cap) at
    // the front; behind, a thick ringed tail curls up out of the shell to a spiked bone club, mid-swing, with a whoosh
    // and an impact star.
    hog_glypto: {
      body: K.svg(`
        <path d="M22 84 C10 82 2 74 3 62 C4 50 8 42 14 34" fill="none" stroke-width="14"/>
        <path d="M22 84 C10 82 2 74 3 62 C4 50 8 42 14 34" fill="none" stroke="${STONE}" stroke-width="8"/>
        <path d="M2.5 78 L10 72.5 M-0.5 59 L7.5 60 M4.5 46 L12 49" fill="none" stroke-width="3.4"/>
        <path d="M2 12 Q12 0 28 3" fill="none" stroke-width="2.6"/>
        ${[-150, -95, -40, 15, 70].map(d => {
          const t = d * Math.PI / 180, c = Math.cos(t), sn = Math.sin(t), x = 17, y = 27, r = 10, h = 8.5, w = 5;
          return `<path d="M${f(x + c * r - sn * w)} ${f(y + sn * r + c * w)} L${f(x + c * (r + h))} ${f(y + sn * (r + h))} L${f(x + c * r + sn * w)} ${f(y + sn * r - c * w)} Z" fill="${BONE}" stroke-width="2.4" no-shade="1"/>`;
        }).join('')}
        <circle cx="17" cy="27" r="11" fill="${BONE}" stroke-width="3.2"/>
        ${star(37, 11, 7, 3, 5)}
        <path d="M13 90 C9 60 28 20 55 18 C78 17 92 36 92 62 L92 88 C70 94 34 94 13 90 Z" fill="${STONE}"/>
        <g fill="${SROSE}" stroke="${SEDGE}" stroke-width="2.4">${[[36, 38, 7], [56, 30, 7], [24, 60, 7], [45, 54, 8], [66, 50, 7.5], [33, 76, 7], [55, 73, 7.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" no-shade="1"/>`).join('')}</g>
        <path d="M13 90 L13 84 L17 90 L20 83 L26 90 L32 83 L38 90 L44 83 L50 90 L56 83 L62 90 L68 83 L74 90 L80 83 L86 90 L92 84 L92 88 C70 94 34 94 13 90 Z" fill="${SEDGE}" stroke-width="3"/>
        <path d="M62 20 L59 27 L64 31 L60 38" fill="none" stroke-width="2.6"/>
        <path d="M32 26 C31 18 39 14 44 18 C48 13 55 15 55 20 C48 20 40 23 32 26 Z" fill="${MOSS}" stroke-width="2.6"/>
        <path d="M75 52 C72 42 76 35 82 34 C87 36 87 46 82 54 Z" fill="${FACE}" stroke-width="3"/>
        <path d="M79 50 C78 44 80 40 82 38" fill="none" stroke="${BLUSH}" stroke-width="2.4"/>
        <path d="M66 89 C62 69 70 54 82 52 C90 52 95 60 98 69 C99 74 96 77 92 76 C88 83 80 89 72 90 Z" fill="${FACE}"/>
        <path d="M69 58 C73 47 84 45 91 54 C84 54 76 56 69 58 Z" fill="${STONE}" stroke-width="3"/>
        <circle cx="80" cy="51.5" r="1.6" fill="${SEDGE}" stroke="none"/>
        <circle cx="97" cy="70" r="3.4" fill="${NOSE}" stroke-width="2.2"/><circle cx="96.2" cy="69" r="1" fill="#ffffff" stroke="none"/>
        ${K.eye(83, 63, 3.6)}
        <path d="M78 59 L88 60" fill="none" stroke-width="2.8"/>
        <path d="M83 80 Q88 82 92 79" fill="none" stroke-width="2.5"/>
        <ellipse cx="75" cy="74" rx="4.5" ry="2.8" fill="${BLUSH}" stroke="none" opacity=".7"/>
        ${K.gloss(30, 38, 9, 4, -35, 0.35)}`, { fit: 0.93 }),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Thornback: the quillback with nowhere left to put a quill. A ball of spines standing out in every
    // direction, red at the tips, the same cream face scowling out of the front of it and a few already loose.
    hog_thornback: {
      body: K.svg(`
        ${[118, 132, 146, 160, 174, 188, 202, 216, 230, 244, 258, 272, 286, 300, 314, 328].map((a, i) => quill(44, 56, a, 20, i % 2 ? 44 : 52, 6.5, i % 3 ? TIP : RED)).join('')}
        ${[125, 153, 181, 209, 237, 265, 293, 321].map(a => quill(44, 56, a, 18, 36, 6, TIP)).join('')}
        <path d="M14 62 C14 42 28 32 46 32 C64 32 76 44 76 60 L76 72 C76 82 66 88 46 88 C26 88 14 80 14 68 Z" fill="${BROWN}"/>
        <path d="M24 50 L30 60 M34 44 L39 55 M46 42 L49 54 M20 66 L28 72" fill="none" stroke="${DARK}" stroke-width="2.6"/>
        <path d="M58 64 C58 52 68 48 78 50 C88 52 94 60 92 66 C90 74 80 78 70 78 C62 78 58 72 58 64 Z" fill="${FACE}"/>
        <circle cx="92" cy="64" r="3.4" fill="${NOSE}" stroke-width="2"/>
        <path d="M68 53 L82 57" fill="none" stroke-width="3.4"/>
        ${K.eye(76, 61, 3.2)}
        <g stroke="none" fill="${BLUSH}" opacity=".6"><ellipse cx="68" cy="69" rx="4.5" ry="2.8"/></g>
        <path d="M78 72 Q84 74 89 71" fill="none" stroke-width="2.6"/>
        <path d="M82 73 V78 H86 V72.6" fill="${TOOTH}" stroke-width="1.8"/>
        <path d="M84 20 L96 14 L90 26 Z M90 36 L100 34 L93 43 Z M6 12 L16 14 L9 22 Z" fill="${QUILL}" stroke-width="2.2"/>
        <path d="M78 24 L82 22 M84 40 L88 39 M18 20 L21 23" fill="none" stroke="#f4f1e6" stroke-width="2"/>
        ${K.gloss(28, 44, 5, 2.6, -35, 0.3)}`, { fit: 0.93 }),
    },
    // Ankylosaur: the glyptodon, flattened and weaponised. A low stone back studded with knobs and edged with bone
    // spikes, a horned cap on the same cream face, and the tail club mid-swing.
    hog_ankylo: {
      body: K.svg(`
        ${K.line('M24 14 C32 9 40 11 45 18', '#f4f1e6', 2.4)}${K.line('M26 6 C36 1 46 4 52 12', '#f4f1e6', 2.4)}
        ${K.line('M18 66 C6 62 1 48 7 36', SHELL, 7)}
        <path d="M4 34 L-1 28 L5 26 Z M14 22 L18 14 L22 23 Z" fill="${BONE}" stroke-width="2.2"/>
        <ellipse cx="10" cy="28" rx="11" ry="9" fill="${BONE}"/>
        <path d="M5 26 C8 23 12 23 15 26" fill="none" stroke="${SEDGE}" stroke-width="2"/>
        <path d="M18 80 L13 91 L25 82 Z M32 84 L29 95 L40 85 Z M48 85 L48 96 L57 85 Z M63 84 L66 94 L72 82 Z" fill="${BONE}" stroke-width="2.4"/>
        <path d="M14 78 C12 57 26 45 48 45 C66 45 78 53 80 65 L80 80 C72 88 26 88 14 83 Z" fill="${STONE}"/>
        <g fill="${SROSE}" stroke="${SEDGE}" stroke-width="2.2"><ellipse cx="28" cy="60" rx="6" ry="5"/><ellipse cx="44" cy="55" rx="6.5" ry="5"/><ellipse cx="60" cy="58" rx="6" ry="5"/><ellipse cx="22" cy="73" rx="5" ry="4"/><ellipse cx="38" cy="70" rx="6" ry="4.6"/><ellipse cx="54" cy="71" rx="6" ry="4.6"/><ellipse cx="69" cy="72" rx="4.6" ry="4"/></g>
        <path d="M34 47 C38 42 46 42 50 46 C46 50 38 50 34 47 Z" fill="${MOSS}" stroke-width="2.2"/>
        <path d="M66 64 C66 52 76 48 86 50 C95 52 99 60 97 66 C95 74 86 78 78 78 C70 78 66 72 66 64 Z" fill="${FACE}"/>
        <path d="M68 52 L59 43 L73 47 Z M78 48 L76 37 L85 47 Z" fill="${BONE}" stroke-width="2.4"/>
        <path d="M65 60 C67 49 79 44 91 48 L89 56 C81 52 72 54 66 62 Z" fill="${STONE}"/>
        <path d="M74 56 L88 60" fill="none" stroke-width="3.2"/>
        ${K.eye(82, 63, 3)}
        <circle cx="97" cy="64" r="3.2" fill="${NOSE}" stroke-width="2"/>
        <g stroke="none" fill="${BLUSH}" opacity=".6"><ellipse cx="74" cy="70" rx="4" ry="2.6"/></g>
        <path d="M82 73 Q88 75 93 72" fill="none" stroke-width="2.6"/>
        ${K.gloss(24, 54, 5, 2.6, -35, 0.35)}`, { fit: 0.93 }),
    },
    // ---- /third steps ----
  };
});
})();
