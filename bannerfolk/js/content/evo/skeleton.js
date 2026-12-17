/* Bannerfolk · evolution drawings: the Skeleton tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const INK = K.INK, BONE = '#f4f1e6', DUST = '#ddd0b2', LEATHER = '#8a5a36', EMBER = '#ff6b5a';
  const VIOLET = '#8a5cf6', MURK = '#563a86', OOZE = '#9be04a', OOZE_D = '#5f9e2c', MARROW = '#e4ebb8', GUT = '#3e4a30';
  // a bone from (x1, y1) to (x2, y2): an inked shaft with a pair of knobs at each end
  const bone = (x1, y1, x2, y2, w, c) => {
    w = w || 6; c = c || BONE;
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy * w * 0.5, py = ux * w * 0.5, r = (w * 0.62).toFixed(1);
    const k = (x, y, s) => `<circle cx="${(x + px - ux * s).toFixed(1)}" cy="${(y + py - uy * s).toFixed(1)}" r="${r}" fill="${c}" stroke-width="3" no-shade="1"/><circle cx="${(x - px - ux * s).toFixed(1)}" cy="${(y - py - uy * s).toFixed(1)}" r="${r}" fill="${c}" stroke-width="3" no-shade="1"/>`;
    const d = `M${x1} ${y1} L${x2} ${y2}`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 5}"/>${k(x1, y1, w * 0.2)}${k(x2, y2, -w * 0.2)}<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  };
  // a bone snapped in two: knobs at (x1, y1), a jagged broken end at (x2, y2)
  const snapped = (x1, y1, x2, y2, w, c) => {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy * w * 0.5, py = ux * w * 0.5, r = (w * 0.62).toFixed(1);
    const P = (x, y, a, b) => `${(x + px * a + ux * b).toFixed(1)} ${(y + py * a + uy * b).toFixed(1)}`;
    const k = s => `<circle cx="${(x1 + px * s - ux * w * 0.2).toFixed(1)}" cy="${(y1 + py * s - uy * w * 0.2).toFixed(1)}" r="${r}" fill="${c}" stroke-width="3" no-shade="1"/>`;
    const sides = `M${P(x1, y1, 1, 0)} L${P(x2, y2, 1, 0)} L${P(x2, y2, 0.45, 4)} L${P(x2, y2, 0, -1)} L${P(x2, y2, -0.4, 5)} L${P(x2, y2, -1, 1)} L${P(x1, y1, -1, 0)}`;
    return `${k(1)}${k(-1)}<path d="${sides} Z" fill="${c}" stroke="none"/><path d="${sides}" fill="none" stroke-width="3.5"/>`;
  };
  // the skeleton's own skull, in the base drawing's coordinates (x 20-82, y 12-77); o.top swaps the cranium outline,
  // o.glow is the colour of the embers in the sockets, o.jaw = false leaves the teeth off (they lie elsewhere),
  // o.c recolours the bone
  const CRANIUM = 'M20 48 C20 26 34 12 51 12 C68 12 82 26 82 48 C82 60 78 66 72 68';
  const skull = o => {
    o = o || {};
    const glow = o.glow || EMBER, top = o.top || CRANIUM, r = o.r || 2.6;
    return `
      <path d="${top} L72 ${o.jaw === false ? 71 : 77} H30 L30 68 C24 66 20 60 20 48 Z" fill="${o.c || BONE}"/>
      ${o.crack === false ? '' : '<path d="M60 14 L56 22 L61 26 L57 32" fill="none" stroke-width="2.5"/>'}
      <g stroke="none" fill="${INK}"><ellipse cx="42" cy="46" rx="8.5" ry="9.5"/><ellipse cx="66" cy="46" rx="8.5" ry="9.5"/><path d="M54 56 L50 64 H58 Z"/></g>
      <g stroke="none" fill="${glow}" opacity=".9"><circle cx="43" cy="47" r="${r}"/><circle cx="67" cy="47" r="${r}"/></g>
      ${K.lid(43, 47, r + 1.6, r + 1.6, INK)}${K.lid(67, 47, r + 1.6, r + 1.6, INK)}
      <path d="M26 58 C30 62 32 64 34 66 M76 58 C72 62 70 64 68 66" fill="none" stroke-width="2.5" opacity=".5"/>
      ${o.jaw === false
        ? '<path d="M30 68 H72 M38 68 V71 M46 68 V71 M54 68 V71 M62 68 V71" fill="none" stroke-width="2.5"/>'
        : '<path d="M30 68 H72 M38 68 V77 M46 68 V77 M54 68 V77 M62 68 V77" fill="none" stroke-width="2.5"/>'}
      ${K.gloss(32, 26, 8, 4, -40, 0.7)}`;
  };
  const place = (x, y, s, rot, inner) => `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s}) translate(-51 -44)">${inner}</g>`;
  // a little violet skeletal hand clawing up out of the ground at x, wrist at y
  const graveHand = (x, y, flip) => {
    const f = flip ? -1 : 1;
    return `<ellipse cx="${x}" cy="${y + 13}" rx="8" ry="3.5" fill="${MURK}" stroke-width="3" no-shade="1"/>
      <path d="M${x} ${y + 13} V${y + 2}" fill="none" stroke="${INK}" stroke-width="8"/><path d="M${x} ${y + 13} V${y + 2}" fill="none" stroke="${VIOLET}" stroke-width="3.5"/>
      <path d="M${x - 4 * f} ${y} L${x - 6 * f} ${y - 8} M${x} ${y - 1} V${y - 10} M${x + 4 * f} ${y} L${x + 6 * f} ${y - 7} M${x + 3 * f} ${y + 3} L${x + 8 * f} ${y}" fill="none" stroke="${INK}" stroke-width="6.5"/>
      <path d="M${x - 4 * f} ${y} L${x - 6 * f} ${y - 8} M${x} ${y - 1} V${y - 10} M${x + 4 * f} ${y} L${x + 6 * f} ${y - 7} M${x + 3 * f} ${y + 3} L${x + 8 * f} ${y}" fill="none" stroke="${VIOLET}" stroke-width="2.5"/>
      <circle cx="${x}" cy="${y + 1}" r="4.5" fill="${VIOLET}" stroke-width="3" no-shade="1"/>`;
  };

  return {
    // ---- A: the heap that gets back up ----------------------------------------------------------------------------
    // Bone-pile: knocked apart and still grinning. The body is gone, a mound of loose bones in its place (ribs and a
    // hip bone spilling out of it), the skull sitting crooked on top and its jaw fallen off at the foot of the heap.
    // One bone already floats up off the pile: it is pulling itself back together.
    skel_pile: {
      body: K.svg(`
        <g fill="none" stroke-linecap="round"><path d="M22 74 C12 70 6 64 4 56 M24 82 C12 80 4 74 1 66" stroke="${INK}" stroke-width="9"/>
          <path d="M22 74 C12 70 6 64 4 56 M24 82 C12 80 4 74 1 66" stroke="${BONE}" stroke-width="4"/></g>
        <path d="M8 90 C8 76 16 66 30 66 C38 58 64 58 72 66 C84 66 92 76 92 90 Z" fill="${DUST}"/>
        <path d="M80 74 C80 66 88 64 93 68 C98 72 98 80 94 84 L90 88 C86 86 84 82 80 80 Z" fill="${BONE}" stroke-width="3.5"/>
        <circle cx="89" cy="76" r="3.5" fill="${INK}" stroke="none"/>
        ${bone(12, 82, 36, 72, 6)}
        ${bone(60, 72, 80, 82, 6)}
        ${place(44, 46, 0.76, -16, skull({ jaw: false }))}
        ${bone(40, 88, 62, 84, 6)}
        <path d="M10 82 H35 V86 C35 90 32 91 28 91 H17 C13 91 10 90 10 86 Z" fill="${BONE}" stroke-width="3.5"/>
        <path d="M10 85.5 H35 M16 82 V85.5 M22.5 82 V85.5 M29 82 V85.5" fill="none" stroke-width="2.5"/>
        ${bone(70, 30, 92, 20, 6)}
        <path d="M72 38 L79 35 M83 33 L90 30" fill="none" stroke-width="3" stroke-linecap="round"/>
        <path d="M5 40 L13 46 M3 50 L12 52" fill="none" stroke-width="3.5"/>`, { fit: 0.93 }),
      weapon: null,
    },
    // Bone-wall: the loose bones lashed into a palisade of great thigh bones, the violet glow of the grave between
    // them. The skull keeps watch over the top with a violet grave-flame rising from its crack, and a hand of the
    // fallen claws up out of a fresh grave beside it: they will be back on their feet at once.
    skel_wall: {
      body: K.svg(`
        <path d="M22 58 H88 V86 C88 89 86 90 84 90 H26 C24 90 22 89 22 86 Z" fill="${MURK}" stroke-width="4"/>
        <g stroke="none" fill="${VIOLET}" opacity=".85"><ellipse cx="55" cy="74" rx="29" ry="12"/></g>
        <path d="M61 19 C54 13 56 7 60 2 C60 7 65 7 65 11 C68 8 68 6 67 4 C72 9 71 17 65 19 Z" fill="${VIOLET}" stroke-width="3" no-shade="1"/>
        <path d="M62 16 C60 13 61 10 63 8 C64 11 66 12 65 16 Z" fill="#c4a9ff" stroke="none"/>
        ${place(54, 33, 0.6, 0, skull({ glow: VIOLET, r: 3.2 }))}
        ${bone(28, 52, 28, 90, 9)}${bone(41, 53, 41, 90, 9)}${bone(54, 61, 54, 90, 9)}${bone(67, 53, 67, 90, 9)}${bone(80, 52, 80, 90, 9)}
        <path d="M22 66 H88" fill="none" stroke="${INK}" stroke-width="7"/><path d="M22 66 H88" fill="none" stroke="${LEATHER}" stroke-width="3"/>
        <path d="M22 81 H88" fill="none" stroke="${INK}" stroke-width="7"/><path d="M22 81 H88" fill="none" stroke="${LEATHER}" stroke-width="3"/>
        <g transform="translate(11 80) scale(1.3) translate(-11 -80)">${graveHand(11, 66, true)}</g>
        <path d="M0 91 C0 82 6 78 12 78 C18 78 24 82 24 91 Z" fill="#7f8a6c" stroke-width="3.5"/>
        <path d="M6 85 L9 87 M15 84 L18 86" fill="none" stroke-width="2.5"/>
        <g stroke="none" fill="#c4a9ff"><circle cx="20" cy="50" r="2"/><circle cx="92" cy="54" r="2.4"/><circle cx="86" cy="40" r="1.6"/><circle cx="26" cy="38" r="1.6"/></g>`, { fit: 0.93 }),
      weapon: K.svg(`
        <path d="M50 90 V24" fill="none" stroke="${INK}" stroke-width="14"/>
        <g fill="${BONE}" stroke-width="3.5" no-shade="1"><circle cx="44" cy="19" r="7"/><circle cx="56" cy="19" r="7"/><circle cx="45" cy="90" r="5"/><circle cx="55" cy="90" r="5"/></g>
        <path d="M50 90 V22" fill="none" stroke="${BONE}" stroke-width="9"/>
        <path d="M45 58 L55 61 M45 64 L55 67" fill="none" stroke="${INK}" stroke-width="5.5"/>
        <path d="M45 58 L55 61 M45 64 L55 67" fill="none" stroke="${VIOLET}" stroke-width="2.5"/>
        <path d="M48 32 V44" fill="none" stroke="#ffffff" stroke-width="2.5" opacity=".6"/>`),
    },

    // ---- B: the thrower, then the poisoner -------------------------------------------------------------------------
    // Bone-thrower: up on his feet, lean and sporty. A small skull in a red headband on a real frame (spine, three
    // ribs, a pelvis), a sack of spare bones slung on the hip, the throwing arm wound up behind his head and the other
    // arm pointing at the target. The bone already in flight trails a red hex spiral: shooters it hits lose their aim.
    skel_thrower: {
      body: K.svg(`
        ${bone(16, 74, 5, 62, 4.5)}${bone(22, 72, 11, 57, 4.5)}
        <path d="M24 70 L50 60" fill="none" stroke="${INK}" stroke-width="7"/><path d="M24 70 L50 60" fill="none" stroke="${LEATHER}" stroke-width="3"/>
        <path d="M17 72 C15 76 9 78 9 84 C9 90 16 92 22 91 C29 90 33 86 32 80 C31 75 26 75 25 71 Z" fill="${LEATHER}"/>
        <path d="M15 70 L18 74 L21 71 L24 74 L27 69" fill="none" stroke-width="3"/>
        <path d="M16 74.5 C19 76.5 23 76.5 26 74.5" fill="none" stroke="#d9b36a" stroke-width="2.5"/>
        <path d="M40 56 V83" fill="none" stroke="${INK}" stroke-width="9.5"/><path d="M40 56 V83" fill="none" stroke="${BONE}" stroke-width="5"/>
        <g fill="none" stroke-linecap="round"><path d="M28 59 C31 65 49 65 52 59 M29 67 C32 73 48 73 51 67 M31 75 C34 80 46 80 49 75" stroke="${INK}" stroke-width="7.5"/>
          <path d="M28 59 C31 65 49 65 52 59 M29 67 C32 73 48 73 51 67 M31 75 C34 80 46 80 49 75" stroke="${BONE}" stroke-width="3.5"/></g>
        <path d="M30 82 C29 88 33 91 38 90 L40 87 L42 90 C47 91 51 88 50 82 C45 84 35 84 30 82 Z" fill="${BONE}" stroke-width="3.5"/>
        ${bone(50, 63, 66, 66, 5)}${bone(66, 66, 80, 57, 5)}
        <circle cx="81" cy="56" r="4.5" fill="${BONE}" stroke-width="3" no-shade="1"/>
        <path d="M84 55 L90 53" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M84 55 L90 53" fill="none" stroke="${BONE}" stroke-width="2.8" stroke-linecap="round"/>
        ${place(38, 38, 0.6, 0, skull() + `
          <path d="M25 27 C37 19 65 19 77 27 L79 35 C65 28 37 28 23 35 Z" fill="#d9483a"/>
          <path d="M25 30 C16 26 10 20 2 22 C6 30 14 34 24 34 Z" fill="#d9483a" stroke-width="3.5"/>
          <path d="M24 33 C16 36 12 44 2 44 C8 36 16 32 24 31 Z" fill="#b8392d" stroke-width="3.5"/>`)}
        ${bone(54, 60, 70, 31, 5)}${bone(70, 31, 58, 14, 5)}
        ${bone(64, 11, 40, 5, 6)}
        <circle cx="58" cy="13" r="5" fill="${BONE}" stroke-width="3" no-shade="1"/>
        <path d="M86 46 C82 46 80 42 82 39 C84 36 89 36 91 40 C93 45 89 50 84 50 C77 50 74 43 77 37" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
        <path d="M86 46 C82 46 80 42 82 39 C84 36 89 36 91 40 C93 45 89 50 84 50 C77 50 74 43 77 37" fill="none" stroke="#d9483a" stroke-width="3" stroke-linecap="round"/>
        ${bone(84, 26, 96, 34, 4.5)}
        <path d="M76 24 Q80 18 86 18 M92 22 Q97 24 98 28" fill="none" stroke-width="2.5"/>`, { fit: 0.93 }),
      weapon: null,
    },
    // Marrow: grown big, hunched and dripping. His bones have gone a sickly marrow yellow and green marrow sits on
    // his split skull and runs down his face, over the old red headband, now faded and slimed. He still throws: the
    // bone cocked in his hand is snapped open and spurts poison, all of it dripping into a green puddle. The pale
    // violet cross is the other half: every hit heals the undead around him.
    skel_marrow: {
      body: K.svg(`
        <ellipse cx="50" cy="89" rx="33" ry="5" fill="${OOZE}" stroke-width="3.5" no-shade="1"/>
        <path d="M14 88 C10 72 18 56 36 56 C52 56 64 62 70 70 L74 88 C60 92 32 92 14 88 Z" fill="${GUT}"/>
        <g fill="none" stroke="${INK}" stroke-width="8"><path d="M24 60 C32 60 40 64 44 70"/><path d="M17 70 C26 68 36 70 42 78"/><path d="M15 80 C24 78 32 80 36 88"/><path d="M60 74 C64 72 68 74 71 78"/><path d="M58 84 C63 82 68 83 73 86"/></g>
        <g fill="none" stroke="${MARROW}" stroke-width="4"><path d="M24 60 C32 60 40 64 44 70"/><path d="M17 70 C26 68 36 70 42 78"/><path d="M15 80 C24 78 32 80 36 88"/><path d="M60 74 C64 72 68 74 71 78"/><path d="M58 84 C63 82 68 83 73 86"/></g>
        <g fill="${MARROW}" stroke-width="3" no-shade="1"><circle cx="14" cy="78" r="3.6"/><circle cx="16" cy="69" r="3.6"/><circle cx="21" cy="61.5" r="3.6"/><circle cx="29" cy="57" r="3.6"/></g>
        ${place(56, 47, 0.72, 0,
          skull({ glow: OOZE, r: 3.4, crack: false, c: MARROW, top: 'M20 48 C20 30 28 18 40 14 L45 24 L51 13 L57 22 L62 12 C74 16 82 30 82 48 C82 60 78 66 72 68' })
          + `<path d="M23 26 C37 20 65 20 79 26 L80 35 C65 30 37 30 22 36 Z" fill="#c45a4c"/>
          <path d="M24 29 C14 30 6 36 0 46 C2 50 6 50 8 47 C12 40 18 36 24 35 Z" fill="#c45a4c" stroke-width="3.5"/>
          <path d="M23 34 C16 40 12 50 12 60 C15 62 18 61 18 58 C18 50 21 42 25 37 Z" fill="#a64a3e" stroke-width="3.5"/>
          <path d="M6 47 C4 52 4 55 6 55 C8 55 8 52 6 47 Z" fill="${OOZE}" stroke-width="2.5" no-shade="1"/>
          <g fill="none" stroke-linecap="round"><path d="M34 20 C30 30 27 40 27 56 M51 20 V36 M68 20 C74 28 77 34 78 44" stroke="${INK}" stroke-width="8"/>
            <path d="M34 20 C30 30 27 40 27 56 M51 20 V36 M68 20 C74 28 77 34 78 44" stroke="${OOZE}" stroke-width="3.5"/></g>
          <g fill="${OOZE}" stroke-width="3" no-shade="1"><path d="M27 54 C23 60 22 65 27 65 C32 65 31 60 27 54 Z"/><path d="M51 35 C48 39 48 43 51 43 C54 43 54 39 51 35 Z"/><path d="M78 42 C75 47 75 51 78 51 C81 51 81 47 78 42 Z"/><path d="M10 56 C6 62 6 67 10 67 C14 67 14 62 10 56 Z"/></g>
          <path d="M31 22 C26 13 32 5 40 7 C42 -1 54 -3 57 4 C64 0 75 8 71 22 C67 19 63 24 58 21 C54 25 48 21 44 24 C40 21 35 25 31 22 Z" fill="${OOZE}"/>
          ${K.gloss(41, 10, 6, 2.6, -15, 0.65)}`)}
        ${bone(66, 74, 80, 64, 5, MARROW)}
        ${snapped(74, 80, 87, 44, 10, MARROW)}
        <circle cx="80" cy="64" r="5" fill="${MARROW}" stroke-width="3" no-shade="1"/>
        <path d="M82 43 C80 37 85 34 88 37 C90 33 96 35 94 41 C95 45 91 47 88 45 C86 47 83 46 82 43 Z" fill="${OOZE}" stroke-width="3" no-shade="1"/>
        <path d="M92 47 C90 52 90 55 92 55 C94 55 94 52 92 47 Z" fill="${OOZE}" stroke-width="2.5" no-shade="1"/>
        <path d="M14 26 V46 M4 36 H24" fill="none" stroke="${INK}" stroke-width="11"/>
        <path d="M14 26 V46 M4 36 H24" fill="none" stroke="#c4a9ff" stroke-width="6"/>
        <g stroke="none" fill="#c4a9ff"><circle cx="28" cy="22" r="2.2"/><circle cx="4" cy="50" r="1.8"/></g>`, { fit: 0.93 }),
      weapon: null,
    },
    // ---- third steps (FO.flags.evo3) ----
    // Bone-giant: the wall has stood up. One big skull on a body built from the others: a ribcage of thick bones,
    // a skull for each shoulder, long bone arms down to its knuckles and the same violet fire in the sockets.
    skel_giant: {
      body: K.svg(`
        ${bone(15, 46, 8, 82, 8)}${bone(87, 46, 94, 82, 8)}
        <g fill="${BONE}" stroke-width="3"><circle cx="8" cy="86" r="7"/><circle cx="94" cy="86" r="7"/></g>
        <path d="M5 84 V89 M9 83 V89 M91 83 V89 M95 84 V89" fill="none" stroke-width="1.8"/>
        <path d="M24 54 C24 44 78 44 78 54 L75 88 C75 93 27 93 27 88 Z" fill="${MURK}"/>
        ${bone(51, 50, 51, 90, 5)}
${[58, 67, 76, 85].map((y, i) => `        <path d="M${29 + i} ${y} C40 ${y + 5} 62 ${y + 5} ${73 - i} ${y}" fill="none" stroke="${INK}" stroke-width="8"/><path d="M${29 + i} ${y} C40 ${y + 5} 62 ${y + 5} ${73 - i} ${y}" fill="none" stroke="${BONE}" stroke-width="3.6"/>`).join('\n')}
        ${place(17, 44, 0.34, -14, skull({ glow: VIOLET, crack: false }))}
        ${place(85, 44, 0.34, 14, skull({ glow: VIOLET, crack: false }))}
        <path d="M44 9 L41 -3 L48 4 L52 -6 L56 4 L62 -2 L59 9 Z" fill="${VIOLET}" stroke-width="2.6"/>
        ${place(51, 27, 0.64, 0, skull({ glow: VIOLET, r: 3.4 }))}`, { fit: 0.93 }),
    },
    // Bone-lancer: marrow with a longer reach. The same oozing skull and red bandana, a sheaf of bone javelins on
    // its back and a lance of bones fused end to end, the point a sharpened rib.
    skel_lancer: {
      body: K.svg(`
        ${bone(13, 74, 6, 20, 4)}${bone(22, 76, 19, 14, 4)}${bone(88, 72, 95, 22, 4)}
        <path d="M30 76 C30 72 72 72 72 76 L70 92 H32 Z" fill="${GUT}"/>
        <path d="M34 82 C44 86 58 86 68 82 M36 88 C44 91 58 91 66 88" fill="none" stroke="${BONE}" stroke-width="3"/>
        ${skull({ glow: OOZE, crack: false })}
        <path d="M22 36 C22 19 36 8 51 8 C66 8 80 19 80 36 C76 31 72 37 68 31 C64 39 58 31 54 37 C48 29 44 39 38 31 C34 37 28 31 22 36 Z" fill="${OOZE}"/>
        <path d="M30 22 C34 16 40 13 46 12" fill="none" stroke="#d8ff9a" stroke-width="2.6"/>
        <path d="M82 40 L96 35 L91 44 L98 51 L84 48 Z" fill="#c8453a" stroke-width="2.6"/>
        <path d="M19 38 C36 32 66 32 83 38 L83 46 C66 40 36 40 19 46 Z" fill="#c8453a" stroke-width="3"/>
        <path d="M34 77 C34 81 35 84 36.5 84 C38 84 39 81 39 77 Z M62 77 C62 80 63 82 64.5 82 C66 82 67 80 67 77 Z" fill="${OOZE}" stroke-width="2"/>`, { fit: 0.93 }),
      weapon: K.svg(`
        ${bone(50, 96, 50, 68, 6)}${bone(50, 66, 50, 38, 6)}
        <path d="M43 38 L50 0 L57 38 Z" fill="${BONE}"/>
        <path d="M50 8 V32" fill="none" stroke="${DUST}" stroke-width="2"/>
        <path d="M54 30 C54 36 56 40 58 40 C60 40 61 36 60 30 Z" fill="${OOZE}" stroke-width="2"/>
        <path d="M44 64 H56 V70 H44 Z" fill="#c8453a" stroke-width="2.6"/>`),
    },
    // ---- /third steps ----
  };
});
})();
