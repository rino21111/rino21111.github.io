/* Bannerfolk · evolution drawings: the Archer tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const FACE = 'M32 58 C32 44 42 36 55 36 C68 36 76 44 76 58 C76 68 68 74 55 74 C42 74 32 68 32 58 Z';
  const CHEEKS = `<g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="42" cy="62" rx="4" ry="2.6"/><ellipse cx="71" cy="62" rx="3.5" ry="2.6"/></g>`;
  const LOW = 'L80 78 C80 88 70 91 50 91 C30 91 20 88 20 78 Z';
  // a little four-point spark
  const spark = (x, y, s, c) => `<path d="M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3} Z" fill="${c}" stroke-width="2"/>`;
  // a pointed leaf from (x, y), pointing at angle a (degrees), length l, half-width w, with a midrib
  const leaf = (x, y, a, l, w, c) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 0 C${l * 0.3} ${-w} ${l * 0.7} ${-w} ${l} 0 C${l * 0.7} ${w} ${l * 0.3} ${w} 0 0 Z" fill="${c}" stroke-width="2.6"/><path d="M1 0 L${l * 0.75} 0" fill="none" stroke="#3e4a1e" stroke-width="1.6"/></g>`;
  // a blood drop with its point up, centred on (x, y)
  const drop = (x, y, r) => `<path d="M${x} ${y - r * 1.9} C${x + r * 0.5} ${y - r} ${x + r} ${y - r * 0.4} ${x + r} ${y + r * 0.2} A${r} ${r} 0 0 1 ${x - r} ${y + r * 0.2} C${x - r} ${y - r * 0.4} ${x - r * 0.5} ${y - r} ${x} ${y - r * 1.9} Z" fill="#c8102e" stroke-width="2" no-shade="1"/>`;
  return {

  // ---- A: Fire Archer > Flare. The hood itself burns now, and a flare star on the chest: whatever it hits is lit up.
  firearcher_flare: {
    body: K.svg(`
      <path d="M12 46 L25 38 L25 68 L12 62 Z" fill="#4a3a2c"/>
      <path d="M20 62 C19 40 26 26 34 20 C32 14 33 9 37 4 C38 10 42 13 45 12 C44 7 48 3 56 1 C52 6 54 10 58 12 C61 10 63 7 63 3 C69 9 71 16 67 22 C75 30 80 44 80 62 ${LOW}" fill="#b8321f"/>
      <path d="M36 24 C35 18 37 13 39 10 C41 14 45 17 48 16 C48 10 50 5 53 2 C52 9 55 14 60 17 C62 15 63 12 64 9 C66 13 66 19 64 24 C56 21 44 21 36 24 Z" fill="#ff8a2a" stroke="none"/>
      <path d="M44 22 C44 18 46 15 48 13 C49 17 52 19 55 19 C55 16 56 13 58 11 C58 15 60 18 62 20 C56 20 50 20 44 22 Z" fill="#ffd34d" stroke="none"/>
      <path d="${FACE}" fill="${K.SKIN}"/>
      ${K.eyes(52, 55, 15)}
      <path d="M45 46 L57 50 M74 46 L64 50" fill="none" stroke-width="3"/>
      <path d="M51 64 Q60 74 69 62 Z" fill="#ffffff" stroke-width="2.6"/>
      ${CHEEKS}
      <path d="M14 70 C17 74 19 77 20 78 L80 78 C81 77 83 74 86 70 C86 76 84 82 80 84 C80 89 70 92 50 92 C30 92 20 89 20 84 C16 82 14 76 14 70 Z" fill="#ff8a2a"/>
      <path d="M13 82 C12 76 14 70 18 66 C19 71 24 72 25 78 C25 81 23 83 20 84 Z" fill="#ffd34d" stroke-width="2.6"/>
      <path d="M24 82 C23 76 26 71 30 68 C31 73 36 74 36 79 C36 82 33 84 30 84 Z" fill="#ff8a2a" stroke-width="2.6"/>
      <path d="M36 85 C34 80 38 75 42 72 C43 77 48 78 48 82 C48 85 45 87 42 87 Z" fill="#ffd34d" stroke-width="2.6"/>
      <path d="M62 85 C61 80 64 76 67 72 C69 77 74 78 73 82 C73 85 70 87 67 87 Z" fill="#ffd34d" stroke-width="2.6"/>
      <path d="M72 83 C71 78 74 72 78 68 C79 73 83 75 82 79 C82 82 79 84 76 84 Z" fill="#ff8a2a" stroke-width="2.6"/>
      <path d="M81 83 C80 78 83 72 87 66 C88 72 91 74 90 78 C89 81 86 83 83 83 Z" fill="#ffd34d" stroke-width="2.6"/>
      <circle cx="56" cy="83" r="10" fill="#fff3b0" stroke="none" no-shade="1" opacity=".7"/>
      ${spark(56, 83, 7.5, '#ffe36b')}
      <circle cx="56" cy="83" r="2.2" fill="#ff8a2a" stroke="none"/>
      ${spark(27, 12, 6.5, '#ffe36b')}${spark(75, 9, 6, '#ffd34d')}
      <g stroke="none" fill="#ffd34d"><circle cx="86" cy="22" r="2"/><circle cx="20" cy="22" r="1.6"/><circle cx="90" cy="34" r="1.4"/></g>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M40 10 C74 26 74 78 40 94" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M40 10 C74 26 74 78 40 94" fill="none" stroke="#6a2e1a" stroke-width="5"/>
      <path d="M40 10 V94" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      ${K.line('M48 92 V22', '#e6d2a8', 2.5)}
      <path d="M44 92 L48 84 L52 92" fill="none" stroke="#e2574c" stroke-width="2.5"/>
      <path d="M48 26 C40 18 43 8 49 1 C50 8 57 10 56 18 C55 25 51 28 48 26 Z" fill="#ff8a2a" stroke-width="2.5"/>
      ${spark(49, 17, 7, '#ffe36b')}
      <path d="M40 94 C34 88 37 82 40 78 C42 83 46 84 45 89 Z" fill="#ff8a2a" stroke-width="2.2"/>`),
  },

  // ---- B: Hook-shot. Deep teal; the hood tip curls up and back into a hook, a dark jagged shoulder cape, a coil of
  // rope on the back running down to a big grapnel at the hip. The arrow is a grapnel on a rope.
  archer_hook: {
    body: K.svg(`
      <path fill-rule="evenodd" d="M2 48 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0 Z M12 48 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 Z" fill="#c9a066"/>
      <circle cx="16" cy="48" r="9.5" fill="none" stroke="#8f6a3a" stroke-width="2.2"/>
      <circle cx="16" cy="48" r="6.6" fill="none" stroke="#8f6a3a" stroke-width="1.8"/>
      <path d="M42 16 C40 8 44 2 34 1 C26 0 20 5 20 13 L16 10 L20 22 L28 13 L24 14 C24 9 27 7 31 7 C35 7 34 12 34 18 Z" fill="#2a7d86" stroke-width="3.5"/>
      <path d="M20 62 C20 36 28 18 44 12 C60 7 76 18 80 36 C80 44 80 54 80 62 ${LOW}" fill="#2a7d86"/>
      <path d="M28 64 C26 48 32 34 44 24" fill="none" stroke="#1d5c64" stroke-width="2.5"/>
      <path d="M21 50 C16 58 13 66 12 76 L23 71 L25 82 L35 74 L42 84 L52 76 L62 84 L70 74 L80 82 L82 70 C81 62 80 56 80 50 C70 58 40 60 21 50 Z" fill="#1d5c64"/>
      <path d="${FACE}" fill="${K.SKIN}"/>
      ${K.eyes(52, 55, 15)}
      <path d="M46 47 L57 49 M64 49 L74 46" fill="none" stroke-width="2.8"/>
      <path d="M53 65 Q60 70 67 63" fill="none" stroke-width="3"/>
      ${CHEEKS}
      ${K.line('M18 61 C14 66 14 70 18 72', '#c9a066', 3)}
      <g transform="translate(19 70)">
        ${K.line('M0 4 V16 M0 15 C-10 17 -14 11 -13 5 M0 15 C10 17 14 11 13 5', '#c3c8d3', 3.6)}
        <path d="M-16.5 6 L-13 -2 L-10 6.5 Z M16.5 6 L13 -2 L10 6.5 Z" fill="#c3c8d3" stroke-width="2.2"/>
        <path d="M-3.8 15 L0 23 L3.8 15 Z" fill="#c3c8d3" stroke-width="2.2"/>
        <circle cx="0" cy="2" r="3.4" fill="#c3c8d3" stroke-width="2.4"/>
      </g>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M40 10 C74 26 74 78 40 94" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M40 10 C74 26 74 78 40 94" fill="none" stroke="#b9793d" stroke-width="5"/>
      <path d="M40 10 V94" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      ${K.line('M48 94 V24', '#8a5a36', 3)}
      ${K.line('M48 34 V8 M48 10 C38 8 31 12 32 20 L35 25 M48 10 C58 8 65 12 64 20 L61 25', '#c3c8d3', 3.5)}
      <path d="M44.5 10 L48 1 L51.5 10 Z" fill="#c3c8d3" stroke-width="2.2"/>
      <path d="M32 21 L37 29 L38 21 Z M64 21 L59 29 L58 21 Z" fill="#c3c8d3" stroke-width="2"/>
      ${K.line('M48 31 C66 38 66 56 52 62 C40 68 42 82 50 90', '#c9a066', 3)}
      <path d="M43 29 L53 33" fill="none" stroke-width="2.6"/>`),
  },

  // ---- B: Hook-shot > Skeet. A light sky-blue hood with a cream lining and a bigger hook on top, goggles up, eyes on
  // the sky, clay discs on the strap (one cracked) and a downed bird hanging at the hip. A red sight on the bow.
  archer_skeet: {
    body: K.svg(`
      <g transform="translate(38 21) scale(1.2) translate(-38 -17)"><path d="M42 16 C40 8 44 2 34 1 C26 0 20 5 20 13 L16 10 L20 22 L28 13 L24 14 C24 9 27 7 31 7 C35 7 34 12 34 18 Z" fill="#5fb2e6" stroke-width="3"/></g>
      <path d="M20 62 C20 34 30 16 46 12 C62 8 76 18 80 36 C80 44 80 54 80 62 ${LOW}" fill="#5fb2e6"/>
      <path d="M28 66 C26 50 32 36 42 27" fill="none" stroke="#3a86b8" stroke-width="2.5"/>
      <ellipse cx="54.5" cy="55" rx="27" ry="23.5" fill="#fff4dc" stroke-width="3"/>
      <path d="${FACE}" fill="${K.SKIN}"/>
      <ellipse cx="52" cy="56" rx="5" ry="5.6" fill="#ffffff" stroke-width="2.4"/>
      <ellipse cx="68" cy="56" rx="5" ry="5.6" fill="#ffffff" stroke-width="2.4"/>
      ${K.eyes(54, 53, 16, 3)}
      ${K.lid(52, 56, 5.4, 6, K.SKIN)}${K.lid(68, 56, 5.4, 6, K.SKIN)}
      ${K.line('M28 36 C40 32 60 30 78 34', '#4a3a2c', 3)}
      <circle cx="50" cy="35" r="6" fill="#bfe6ff" stroke-width="3"/>
      <circle cx="65" cy="34" r="6" fill="#bfe6ff" stroke-width="3"/>
      ${K.gloss(48, 33, 2.5, 1.5)}${K.gloss(63, 32, 2.5, 1.5)}
      <path d="M57 66 Q61 68 65 66" fill="none" stroke-width="3"/>
      ${CHEEKS}
      ${K.line('M21 76 C36 80 58 87 79 85', '#6b4a35', 4)}
      <g stroke-width="2.4"><ellipse cx="34" cy="80" rx="5.5" ry="3.4" fill="#e8823a"/><ellipse cx="50" cy="84.5" rx="5.5" ry="3.4" fill="#e8823a"/>
        <path d="M65 82.6 C61 82.6 59.5 84.6 59.5 86 C59.5 87.4 61 89.4 65 89.4 L63.6 87.4 L65.6 85.4 Z" fill="#e8823a"/>
        <path d="M68.5 82.2 L69.1 85 L67.1 87 L68.5 89 C72.5 89 74 87 74 85.6 C74 84.2 72.5 82.2 68.5 82.2 Z" fill="#e8823a"/></g>
      ${K.line('M23 76 C20 70 17 64 14 60', '#6b4a35', 2)}
      <path d="M10 57 L13 63 L16 57" fill="none" stroke="#e8823a" stroke-width="2.6"/>
      <path d="M8 66 C2 70 0 78 1 88 L5 84 L6 89 L10 82 Z" fill="#a9763f" stroke-width="2.4"/>
      <path d="M19 66 C25 70 28 78 27 88 L23 84 L22 89 L18 82 Z" fill="#a9763f" stroke-width="2.4"/>
      <ellipse cx="13.5" cy="71" rx="7" ry="9" fill="#f4ead2" stroke-width="2.6"/>
      <circle cx="13.5" cy="83" r="5.5" fill="#f4ead2" stroke-width="2.6"/>
      <path d="M11 88 L13.5 94 L16 88 Z" fill="#f2c14e" stroke-width="2"/>
      <path d="M9.5 81 L12 83.5 M12 81 L9.5 83.5 M15 81 L17.5 83.5 M17.5 81 L15 83.5" fill="none" stroke-width="1.6"/>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M44 6 C38 4 36 8 40 12 C74 28 74 76 40 92 C36 96 38 100 44 98" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M44 6 C38 4 36 8 40 12 C74 28 74 76 40 92 C36 96 38 100 44 98" fill="none" stroke="#5fb2e6" stroke-width="5"/>
      <path d="M40 12 V92" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      ${K.line('M50 94 V20', '#8a5a36', 3)}
      ${K.line('M44 14 L50 22 L56 14', '#c3c8d3', 3)}
      ${K.line('M63 45 L71 41', '#c3c8d3', 3)}
      <circle cx="77" cy="38" r="6.5" fill="none" stroke="#1c1d22" stroke-width="5.5"/>
      <circle cx="77" cy="38" r="6.5" fill="none" stroke="#e2574c" stroke-width="2.5"/>
      <path d="M77 28.5 V33 M77 43 V47.5 M67.5 38 H72 M82 38 H86.5" fill="none" stroke="#e2574c" stroke-width="2.2"/>`),
  },

  // ---- C: Crossbowman > Arbalest. Heavier steel: a crested helm with a red plume, mail at the cheeks, breastplate
  // and a blood-red tabard, barbed bolts. The weapon is a steel arbalest with a windlass.
  crossbow_arbalest: {
    body: K.svg(`
      ${K.person(K.SKIN, '#5f7186')}
      <path d="M22 66 C36 72 66 72 80 66 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#b4bcc9"/>
      <path d="M42 71 L62 71 L59 91 L45 91 Z" fill="#a8262e"/>
      <path d="M10 50 L24 44 L24 70 L10 64 Z" fill="#4a3426"/>
      ${K.line('M12 50 V22 M19 47 V16', '#7c8596', 3.5)}
      <circle cx="12" cy="17.5" r="4" fill="none" stroke="#1c1d22" stroke-width="6"/><circle cx="12" cy="17.5" r="4" fill="none" stroke="#c9ced8" stroke-width="2.6"/>
      <circle cx="19" cy="11.5" r="4" fill="none" stroke="#1c1d22" stroke-width="6"/><circle cx="19" cy="11.5" r="4" fill="none" stroke="#c9ced8" stroke-width="2.6"/>
      <path d="M24 40 C22 56 26 66 34 70 L36 44 Z" fill="#8a92a0"/>
      <g stroke="none" fill="#5d6472"><circle cx="28" cy="50" r="1.3"/><circle cx="31" cy="56" r="1.3"/><circle cx="28" cy="61" r="1.3"/><circle cx="32" cy="64" r="1.3"/></g>

      <path d="M6 39 C26 46 78 46 96 39 C92 32 82 29 76 29 C76 12 64 5 52 5 C40 5 28 12 28 29 C22 29 10 32 6 39 Z" fill="#8e97a8"/>
      <path d="M48 6 L52 0 L56 6 Z" fill="#8e97a8" stroke-width="3"/>
      <path d="M28 29 C42 34 62 34 76 29" fill="none" stroke-width="2.5"/>
      <path d="M50 6 C44 0 34 1 28 7 C26 10 27 13 28 15 C32 9 40 7 48 10 Z" fill="#c8102e" stroke-width="2.8"/>
      <path d="M52 6 V30" fill="none" stroke="#6a7384" stroke-width="3"/>
      <path d="M40 11 C36 16 34 21 33 26" fill="none" stroke="#ffffff" stroke-width="3" opacity=".6"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="42" cy="62" rx="4" ry="2.8"/><ellipse cx="74" cy="61" rx="4" ry="2.8"/></g>
      ${K.eyes(51, 56, 16)}
      <path d="M44 50 L57 53 M74 50 L62 53" fill="none" stroke-width="3.2"/>
      <path d="M54 66 H66 M60 66 V68" fill="none" stroke-width="3"/>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M44 96 V30 H56 V96 Z" fill="#5e3c24"/>
      ${K.line('M28 30 C32 14 42 14 50 20 C58 14 68 14 72 30', '#7c8596', 6)}
      <path d="M28 30 L50 40 L72 30" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      <path d="M50 52 V12" fill="none" stroke="#1c1d22" stroke-width="7"/>
      <path d="M50 52 V12" fill="none" stroke="#c9ced8" stroke-width="3"/>
      <path d="M42 20 L50 2 L58 20 L53 16 L50 22 L47 16 Z" fill="#c8102e" stroke-width="2.5"/>
      ${drop(44, 29, 3.2)}${drop(56, 33, 3.2)}${drop(47, 44, 2.4)}
      <circle cx="50" cy="84" r="7" fill="#8e97a8" stroke-width="3"/>
      ${K.line('M50 84 L64 90', '#8e97a8', 3)}
      <circle cx="65" cy="90" r="3" fill="#5e3c24" stroke-width="2.5"/>`),
  },

  // ---- D: Longbowman > Marksman. A long, sharp hood swept back like a dart, one huge broadhead arrow carried on the
  // back and standing above the hood, one eye shut and the other behind a big lens, a cape of pointed leaves, a
  // big-game fang on the shoulder. The bow is a heavy war bow with a brass sight.
  archer_marksman: {
    body: K.svg(`
      <path d="M10 46 L24 40 L24 70 L10 62 Z" fill="#6a4a2a"/>
      <path d="M13 42 L9 30 M18 40 L16 28" fill="none" stroke="#f4f1e6" stroke-width="3"/>
      ${K.line('M19 56 L25 12', '#8a5a36', 3.5)}
      <path d="M16 17 L25 1 L32 18 L25 13 Z" fill="#c9ced8" stroke-width="2.6"/>
      <path d="M20 62 C20 50 14 42 4 35 C16 30 27 15 42 8 C52 5 60 5 64 9 C74 18 80 34 80 62 ${LOW}" fill="#6a6a32"/>
      <path d="M28 70 C26 52 30 40 42 30" fill="none" stroke="#4a4a22" stroke-width="2.5"/>
      <path d="M10 35 C20 31 28 22 38 14" fill="none" stroke="#4a4a22" stroke-width="2.2"/>
      <path d="${FACE}" fill="${K.SKIN}"/>
      <path d="M45 56 Q50.5 53 56 56" fill="none" stroke-width="3"/>
      <path d="M44 49 L56 51" fill="none" stroke-width="3"/>
      ${K.eye(67, 55, 4)}
      <circle cx="67" cy="55" r="9.5" fill="#7fe0ff" stroke="none" opacity=".45"/>
      <circle cx="67" cy="55" r="9.5" fill="none" stroke="#1c1d22" stroke-width="6.5"/>
      <circle cx="67" cy="55" r="9.5" fill="none" stroke="#d9a441" stroke-width="3"/>
      ${K.gloss(63, 51, 3, 1.6)}
      <path d="M50 66 H60" fill="none" stroke-width="3"/>
      ${leaf(20, 74, 135, 16, 5.5, '#5f7a32')}
      ${leaf(80, 74, 45, 16, 5.5, '#5f7a32')}
      ${leaf(32, 77, 115, 15, 5.5, '#7f9a42')}
      ${leaf(68, 77, 65, 15, 5.5, '#7f9a42')}
      ${leaf(44, 79, 100, 13, 5, '#5f7a32')}
      ${leaf(56, 79, 80, 13, 5, '#7f9a42')}
      ${K.line('M36 72 C44 78 54 79 62 74', '#5e3c24', 2)}
      <path d="M47 77 C45 82 46 88 52 91 C50 86 51 82 53 78 Z" fill="#f4f1e6" stroke-width="2.6"/>
      <circle cx="50" cy="77.5" r="2.4" fill="#c9a066" stroke-width="2"/>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M42 6 C82 26 82 74 42 94" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M42 6 C82 26 82 74 42 94" fill="none" stroke="#5e3c24" stroke-width="5"/>
      <path d="M42 6 V94" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      <path d="M66 42 H76 V58 H66 Z" fill="#d9a441" stroke-width="3"/>
      ${K.line('M50 92 V20', '#8a5a36', 3)}
      <path d="M42 24 L50 4 L58 24 L50 19 Z" fill="#c9ced8" stroke-width="2.5"/>
      <path d="M46 92 L50 84 L54 92" fill="none" stroke="#f4f1e6" stroke-width="2.5"/>
      <circle cx="71" cy="36" r="5" fill="#7fe0ff" stroke-width="3"/>`),
  },
    // ---- third steps (FO.flags.evo3) ----
  // Fire-rain: the flare has burnt down to embers and kept shooting. A charred hood with glowing cracks and a lit
  // rim, a quiver crammed with burning shafts, and more of them already falling behind him.
  firearcher_firerain: {
    body: K.svg(`
      ${[[10, 6], [92, 4], [97, 32], [78, 0]].map(([x, y]) => K.line(`M${x} ${y} l-6 15`, '#e6d2a8', 2) + `<path d="M${x} ${y} c-4 -3 -3 -8 0 -11 c1 4 5 5 4 8 c-1 3 -2 4 -4 3 Z" fill="#ff8a2a" stroke-width="2"/>`).join('')}
      <path d="M7 46 L25 36 L25 70 L7 62 Z" fill="#3a2c22"/>
      ${K.line('M11 42 L7 22 M16 40 L14 18 M21 38 L22 20', '#e6d2a8', 2)}
      <g fill="#ff8a2a" stroke-width="2"><path d="M7 22 c-4 -3 -3 -8 0 -11 c1 4 5 5 4 8 c-1 3 -2 4 -4 3 Z"/><path d="M14 18 c-4 -3 -3 -8 0 -11 c1 4 5 5 4 8 c-1 3 -2 4 -4 3 Z"/><path d="M22 20 c-4 -3 -3 -8 0 -11 c1 4 5 5 4 8 c-1 3 -2 4 -4 3 Z"/></g>
      <path d="M20 62 C19 40 26 24 36 16 C40 8 48 2 58 0 C56 8 62 14 68 20 C76 30 80 44 80 62 ${LOW}" fill="#3a2f33"/>
      ${K.line('M27 44 L33 34 L30 26 M70 26 L66 34 L72 40', '#ff8a2a', 2)}
      <path d="M52 6 C50 10 52 14 56 16" fill="none" stroke="#ff8a2a" stroke-width="2.4"/>
      <path d="${FACE}" fill="${K.SKIN}"/>
      <path d="M30 58 C30 42 41 33 55 33 C69 33 78 42 78 58" fill="none" stroke="#ff8a2a" stroke-width="3"/>
      ${K.eyes(52, 55, 15)}
      <path d="M45 46 L57 50 M74 46 L64 50" fill="none" stroke-width="3.4"/>
      <path d="M51 64 Q60 73 69 63 Z" fill="#ffffff" stroke-width="2.6"/>
      ${CHEEKS}
      <path d="M14 70 C17 74 19 77 20 78 L80 78 C81 77 83 74 86 70 C86 76 84 82 80 84 C80 89 70 92 50 92 C30 92 20 89 20 84 C16 82 14 76 14 70 Z" fill="#d9472c"/>
      <path d="M22 85 L28 80 L34 87 L40 81 L46 88 L52 81 L58 88 L64 81 L70 87 L76 81" fill="none" stroke="#ffd34d" stroke-width="2.6"/>
      ${spark(50, 76, 5.5, '#ffe36b')}
      <g stroke="none" fill="#ffd34d"><circle cx="88" cy="50" r="1.8"/><circle cx="30" cy="8" r="1.6"/><circle cx="84" cy="16" r="1.4"/></g>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M38 10 C74 26 74 78 38 94" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M38 10 C74 26 74 78 38 94" fill="none" stroke="#3a2f33" stroke-width="5"/>
      <path d="M38 10 V94" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      ${K.line('M44 92 V24 M50 92 V22 M56 92 V24', '#e6d2a8', 2.2)}
      <g fill="#ff8a2a" stroke-width="2.2"><path d="M44 26 C38 20 40 12 45 6 C46 12 51 14 50 20 C49 25 46 27 44 26 Z"/><path d="M50 24 C44 18 46 9 51 3 C52 9 57 11 56 18 C55 23 52 25 50 24 Z"/><path d="M56 26 C50 20 52 12 57 6 C58 12 63 14 62 20 C61 25 58 27 56 26 Z"/></g>
      ${spark(50, 15, 5, '#ffe36b')}`),
  },
  // Harpooner: the skeet shooter has gone to sea. A yellow oilskin hood with the same curled tip, a striped scarf
  // and navy coat, an anchor at his collar, and a coil of line with a barbed iron on his back.
  archer_harpoon: {
    body: K.svg(`
      ${K.line('M24 62 L11 14', '#8a5a36', 3.5)}
      <path d="M5 20 L8 0 L20 15 L13 13 L15 22 Z" fill="#c9ced8" stroke-width="2.6"/>
      <g fill="none" stroke-width="6"><ellipse cx="15" cy="56" rx="11" ry="13"/></g>
      <g fill="none" stroke="#c9a66b" stroke-width="3"><ellipse cx="15" cy="56" rx="11" ry="13"/><ellipse cx="15" cy="56" rx="6" ry="8"/></g>
      <path d="M20 62 C20 40 26 24 38 14 C42 8 40 4 33 3 C45 -3 57 3 57 12 C70 18 80 38 80 62 ${LOW}" fill="#e8b830"/>
      <path d="M28 66 C26 48 30 34 40 24 M57 12 C52 14 46 14 40 14" fill="none" stroke="#b98a1e" stroke-width="2.5"/>
      <path d="${FACE}" fill="${K.SKIN}"/>
      ${K.line('M27 44 C40 33 66 33 79 46', '#b98a1e', 3.5)}
      ${K.eyes(52, 56, 15)}
      <path d="M45 49 L57 51 M74 49 L64 51" fill="none" stroke-width="3.2"/>
      <path d="M52 66 Q60 70 68 64" fill="none" stroke-width="3"/>
      ${CHEEKS}
      <path d="M20 72 C36 78 66 78 80 72 L80 78 C80 88 70 91 50 91 C30 91 20 88 20 78 Z" fill="#2a4a6a"/>
      <path d="M20 68 C36 74 66 74 80 68 L80 75 C66 81 36 81 20 75 Z" fill="#f4f1e6" stroke-width="3"/>
      <path d="M30 72 V79 M40 74 V81 M50 75 V82 M60 74 V81 M70 72 V79" fill="none" stroke="#2a4a6a" stroke-width="3"/>
      <path d="M50 82 V90 M46 84 H54 M44 87 C45 91 55 91 56 87" fill="none" stroke="#f2c14e" stroke-width="2.2"/>
      ${K.gloss(34, 28, 3, 7, 25, 0.4)}`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M40 10 C76 26 76 78 40 94" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M40 10 C76 26 76 78 40 94" fill="none" stroke="#5a7a96" stroke-width="5"/>
      <path d="M40 10 V94" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      ${K.line('M50 90 V22', '#8a5a36', 4)}
      <path d="M40 26 L50 0 L60 26 L54 22 L56 34 L50 28 L44 34 L46 22 Z" fill="#c9ced8" stroke-width="2.6"/>
      ${K.line('M50 90 C40 96 30 92 32 84 C34 78 42 80 40 86', '#c9a66b', 2.4)}`),
  },
  // Ballista: the arbalest was already more machine than man. Now the bow is on wheels: a siege crossbow with a
  // bolt as long as he is, and the crossbowman behind it under the same kettle helm and red plume.
  crossbow_ballista: {
    body: K.svg(`
      <path d="M22 16 C16 8 20 0 30 0 C26 5 28 10 32 14 Z" fill="#c8453a" stroke-width="3"/>
      <path d="M10 56 C10 50 46 50 46 56 L48 74 H8 Z" fill="#c8453a"/>
      <path d="M12 36 H44 V50 C44 54 36 57 28 57 C20 57 12 54 12 50 Z" fill="${K.SKIN}"/>
      ${K.eyes(23, 44, 12, 3)}
      <path d="M17 38 L26 41 M39 38 L32 41" fill="none" stroke-width="3"/>
      <path d="M24 51 H34" fill="none" stroke-width="2.6"/>
      <path d="M8 34 C8 20 18 13 28 13 C38 13 48 20 48 34 Z" fill="#9aa3ad"/>
      <path d="M0 34 C12 30 44 30 56 34 C44 39 12 39 0 34 Z" fill="#b9c0cc" stroke-width="3.2"/>
      ${K.gloss(20, 20, 4, 2.4, -30, 0.5)}
      <path d="M14 70 H86 V79 H14 Z" fill="#6b4a2e"/>
      <path d="M58 6 C82 22 86 52 72 72" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M58 6 C82 22 86 52 72 72" fill="none" stroke="#9aa3ad" stroke-width="5"/>
      <path d="M58 6 L34 58 L72 72" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      ${K.line('M20 64 L92 32', '#8a5a36', 8)}
      <path d="M60 32 H76 V54 H60 Z" fill="#4a3626" stroke-width="3"/>
      <path d="M64 33 V53 M68 33 V53 M72 33 V53" fill="none" stroke="#e6d2a8" stroke-width="2"/>
      ${K.line('M30 53 L96 23', '#e6d2a8', 3)}
      <path d="M92 16 L105 19 L97 29 Z" fill="#c9ced8" stroke-width="2.6"/>
      <path d="M30 53 L26 47 L34 49 M30 53 L28 60 L36 56" fill="#c8453a" stroke-width="2.2"/>
      <circle cx="20" cy="64" r="6.5" fill="#9aa3ad" stroke-width="3"/>
      ${K.line('M20 64 L12 72', '#5d6372', 3)}
      <g fill="#6b4a2e"><circle cx="30" cy="85" r="10"/><circle cx="72" cy="85" r="10"/></g>
      <path d="M30 77 V93 M22 85 H38 M72 77 V93 M64 85 H80" fill="none" stroke-width="2"/>
      <g fill="#c9ced8" stroke-width="2.5"><circle cx="30" cy="85" r="3.2"/><circle cx="72" cy="85" r="3.2"/></g>`, { fit: 0.93 }),
    weapon: null,
  },
  // Deadeye: the marksman after too many of them. A darker hood with a tally scratched on it, a patch over one
  // eye and a red sight over the other, and a collar of crow feathers where the leaves were.
  archer_deadeye: {
    body: K.svg(`
      <path d="M10 46 L24 40 L24 70 L10 62 Z" fill="#2a2c36"/>
      <path d="M13 42 L9 30 M18 40 L16 28" fill="none" stroke="#c8453a" stroke-width="3"/>
      <path d="M20 62 C20 50 14 42 4 35 C16 30 27 15 42 8 C52 5 60 5 64 9 C74 18 80 34 80 62 ${LOW}" fill="#3f4436"/>
      <path d="M28 70 C26 52 30 40 42 30" fill="none" stroke="#2a2e24" stroke-width="2.5"/>
      <path d="M46 14 V23 M50 13 V22 M54 13 V22 M58 14 V23 M43 22 L61 14" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      <path d="${FACE}" fill="${K.SKIN}"/>
      <path d="M33 46 L76 49" fill="none" stroke-width="2.6"/>
      <path d="M42 50 C42 46 56 46 56 51 C56 58 52 62 49 62 C45 62 42 57 42 50 Z" fill="#1c1d22" stroke-width="2.4"/>
      ${K.eye(67, 55, 4)}
      <circle cx="67" cy="55" r="9.5" fill="#ff5a4a" stroke="none" opacity=".3"/>
      <circle cx="67" cy="55" r="9.5" fill="none" stroke="#1c1d22" stroke-width="6.5"/>
      <circle cx="67" cy="55" r="9.5" fill="none" stroke="#d93a3a" stroke-width="3"/>
      <path d="M67 43 V48 M67 62 V67 M55 55 H60 M74 55 H79" fill="none" stroke="#d93a3a" stroke-width="2.4"/>
      <path d="M50 67 Q56 70 62 66" fill="none" stroke-width="3"/>
      <path d="M38 62 L43 68" fill="none" stroke="#b5605a" stroke-width="2"/>
      ${leaf(20, 74, 135, 16, 5.5, '#2a2c36')}
      ${leaf(80, 74, 45, 16, 5.5, '#2a2c36')}
      ${leaf(32, 77, 115, 15, 5.5, '#3d414c')}
      ${leaf(68, 77, 65, 15, 5.5, '#3d414c')}
      ${leaf(44, 79, 100, 13, 5, '#2a2c36')}
      ${leaf(56, 79, 80, 13, 5, '#3d414c')}
      <circle cx="50" cy="78" r="3.4" fill="#d93a3a" stroke-width="2.2"/>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M42 6 C82 26 82 74 42 94" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M42 6 C82 26 82 74 42 94" fill="none" stroke="#3d414c" stroke-width="5"/>
      <path d="M42 6 V94" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      <path d="M66 42 H76 V58 H66 Z" fill="#2a2c36" stroke-width="3"/>
      <path d="M68 66 l5 -2 M66 71 l5 -2 M64 76 l5 -2" fill="none" stroke="#f4f1e6" stroke-width="1.8"/>
      ${K.line('M50 92 V20', '#2a2c36', 3)}
      <path d="M42 24 L50 4 L58 24 L50 19 Z" fill="#c9ced8" stroke-width="2.5"/>
      <path d="M46 92 L50 84 L54 92" fill="none" stroke="#d93a3a" stroke-width="2.5"/>
      <circle cx="71" cy="36" r="5" fill="#ff5a4a" stroke-width="3"/>`),
  },
    // ---- /third steps ----
  };
});
})();
