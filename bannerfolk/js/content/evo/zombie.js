/* Bannerfolk · evolution drawings: the Zombie's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2) */
(function () {
'use strict';
FO.addArt(K => {
  // the family's mouth: a ragged zigzag with one tooth
  const maw = (x, y, w) => `<path d="M${x} ${y} L${x + w * 0.25} ${y - 4} L${x + w * 0.5} ${y + 1} L${x + w * 0.75} ${y - 4} L${x + w} ${y}" fill="none" stroke-width="3"/><path d="M${x + w * 0.4} ${y - 0.5} L${x + w * 0.46} ${y + 4} L${x + w * 0.55} ${y + 0.5} Z" fill="#f4f1e6" stroke-width="1.5"/>`;
  const stitch = (x1, y1, x2, y2) => { let d = `M${x1} ${y1} L${x2} ${y2}`; const n = 4, dx = (x2 - x1) / n, dy = (y2 - y1) / n, l = Math.hypot(dx, dy) || 1, px = -dy / l * 3, py = dx / l * 3; for (let i = 0.5; i < n; i++) d += ` M${(x1 + dx * i - px).toFixed(1)} ${(y1 + dy * i - py).toFixed(1)} L${(x1 + dx * i + px).toFixed(1)} ${(y1 + dy * i + py).toFixed(1)}`; return `<path d="${d}" fill="none" stroke="#3a2f2a" stroke-width="2"/>`; };
  return {
    // Ghoul: what is left when the meat is gone. Lean and grey, hunched forward, bald with pointed ears, two small
    // yellow eyes and long claws where the zombie had hands.
    zombie_ghoul: {
      body: K.svg(`
        <path d="M26 50 L14 34 L30 40 Z M76 46 L88 30 L72 38 Z" fill="#8fa39a" stroke-width="3"/>
        <path d="M22 62 C22 40 36 26 54 26 C70 26 82 38 82 58 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#9fb3a8"/>
        <path d="M24 74 C40 80 64 80 80 72 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#4a4038"/>
        <path d="M24 74 L30 80 L36 75 L42 82 L50 76 L58 82 L66 76 L72 80 L80 72" fill="none" stroke-width="3"/>
        <path d="M70 62 L92 54 M72 68 L95 66 M70 74 L92 78" fill="none" stroke-width="6"/>
        <path d="M70 62 L92 54 M72 68 L95 66 M70 74 L92 78" fill="none" stroke="#e8e2d4" stroke-width="2.4"/>
        <g stroke="none" fill="#ffd84a"><circle cx="50" cy="48" r="4"/><circle cx="68" cy="48" r="4"/></g>
        <g stroke="none" fill="#1c1d22"><circle cx="51" cy="48" r="1.6"/><circle cx="69" cy="48" r="1.6"/></g>
        <path d="M42 41 L55 45 M76 41 L64 45" fill="none" stroke-width="3"/>
        ${maw(46, 62, 28)}
        <path d="M36 32 C40 30 44 30 46 32 M58 30 C62 29 66 30 68 32" fill="none" stroke="#7a8e84" stroke-width="2"/>
        ${K.lid(50, 48, 4.4, 4.4, '#9fb3a8')}${K.lid(68, 48, 4.4, 4.4, '#9fb3a8')}`),
    },
    // Plague-bearer: the sickness shows. Yellow-green and blotched, a filthy hood, boils, and flies round it.
    zombie_plague: {
      body: K.svg(`
        <path d="${K.HOOD}" fill="#5a5238"/>
        <path d="M30 58 C30 44 40 36 54 36 C68 36 78 44 78 58 C78 70 68 76 54 76 C40 76 30 70 30 58 Z" fill="#b5c95a"/>
        <g stroke-width="2" fill="#e0d86a"><circle cx="38" cy="52" r="4"/><circle cx="71" cy="64" r="3.4"/><circle cx="60" cy="42" r="2.6"/></g>
        <circle cx="48" cy="55" r="6.5" fill="#f4f1e6" stroke-width="3"/><circle cx="50" cy="56" r="2.4" fill="#1c1d22" stroke="none"/>
        <path d="M61 51 L69 59 M69 51 L61 59" fill="none" stroke-width="3.2"/>
        ${maw(44, 68, 24)}
        <path d="M20 78 C36 84 64 84 80 78" fill="none" stroke="#8a9a3a" stroke-width="3.5"/>
        <g stroke="none" fill="#1c1d22"><circle cx="14" cy="30" r="2.2"/><circle cx="88" cy="22" r="2.2"/><circle cx="90" cy="48" r="1.8"/><circle cx="8" cy="56" r="1.8"/></g>
        <path d="M11 28 L8 25 M17 28 L20 25 M85 20 L82 17 M91 20 L94 17" fill="none" stroke-width="1.6"/>
        <g stroke="none" fill="#a8d84a" opacity=".55"><circle cx="84" cy="70" r="5"/><circle cx="92" cy="62" r="3.4"/><circle cx="12" cy="74" r="4"/></g>
        ${K.lid(48, 55, 6.8, 6.8, '#b5c95a')}`),
    },
    // Patient zero: where it started. Bone-pale and bald, green running through the veins and out of the eyes, the
    // mouth a wide wet grin; nothing left of the rags but a collar.
    zombie_zero: {
      body: K.svg(`
        <path d="${K.TALL}" fill="#dfe6c2"/>
        <path d="M20 72 C36 78 66 78 82 72 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#8a8f96"/>
        <path d="M30 30 C34 40 30 50 36 58 M70 28 C68 38 74 46 70 56 M50 22 C52 30 48 36 52 42 M26 64 C32 66 34 70 32 76 M76 62 C72 66 72 72 74 76" fill="none" stroke="#6fbf3a" stroke-width="2.4"/>
        <g stroke-width="2.5" fill="#9cff5a"><circle cx="42" cy="52" r="7"/><circle cx="64" cy="52" r="7"/></g>
        <g stroke="none" fill="#1c1d22"><circle cx="43" cy="53" r="2"/><circle cx="65" cy="53" r="2"/></g>
        <path d="M36 66 C44 78 62 78 70 66 C60 70 46 70 36 66 Z" fill="#3a5a1e" stroke-width="2.6"/>
        <path d="M42 68.5 L45 73 L48 69.5 M52 70 L54.5 74 L57 70 M60 69.5 L63 73 L65 68.5" fill="#f4f1e6" stroke-width="1.5"/>
        <path d="M46 76 C46 82 44 84 46 88" fill="none" stroke="#6fbf3a" stroke-width="2.6"/>
        <g stroke="none" fill="#9cff5a" opacity=".6"><circle cx="88" cy="40" r="3"/><circle cx="12" cy="46" r="2.6"/><circle cx="84" cy="24" r="2"/></g>
        ${K.lid(42, 52, 7.2, 7.2, '#dfe6c2')}${K.lid(64, 52, 7.2, 7.2, '#dfe6c2')}`),
    },
    // Bloater: swollen tight as a drum, the rags split round it, a small face sunk in the top and gas leaking out.
    zombie_bloat: {
      body: K.svg(`
        <path d="M10 62 C10 36 28 22 51 22 C74 22 92 36 92 62 C92 82 76 91 51 91 C26 91 10 82 10 62 Z" fill="#b7c96a"/>
        <path d="M14 74 C30 84 72 84 88 74 C84 86 70 91 51 91 C32 91 18 86 14 74 Z" fill="#6b5a4a"/>
        <path d="M14 74 L22 70 L28 78 L36 72 L44 80 L52 73 L60 80 L68 72 L76 78 L82 70 L88 74" fill="none" stroke-width="3"/>
        ${stitch(30, 40, 38, 66)}${stitch(74, 44, 66, 68)}
        <g stroke="none" fill="#9fb354"><ellipse cx="24" cy="56" rx="6" ry="9"/><ellipse cx="80" cy="58" rx="5" ry="8"/></g>
        <circle cx="46" cy="38" r="5.5" fill="#f4f1e6" stroke-width="2.6"/><circle cx="47.5" cy="39" r="2" fill="#1c1d22" stroke="none"/>
        <path d="M56 34 L63 41 M63 34 L56 41" fill="none" stroke-width="3"/>
        ${maw(44, 50, 20)}
        <g stroke-width="2" fill="#d6f08a" opacity=".85"><circle cx="86" cy="26" r="6"/><circle cx="94" cy="14" r="4"/><circle cx="12" cy="24" r="5"/></g>
        ${K.lid(46, 38, 5.8, 5.8, '#b7c96a')}`),
    },
    // Abomination: sewn from several. Two skins meeting at a line of stitches, one small eye and one huge one, a
    // second face on the shoulder and a third arm.
    zombie_abom: {
      body: K.svg(`
        <path d="M70 40 H92 C99 40 99 52 92 52 H70 Z M72 62 H94 C100 62 100 74 94 74 H72 Z M10 56 H26 V68 H10 C3 68 3 56 10 56 Z" fill="#7dad69"/>
        <path d="M16 62 C16 34 30 16 52 16 C72 16 86 32 86 60 L86 78 C86 88 74 91 51 91 C28 91 16 88 16 78 Z" fill="#8fbf7a"/>
        <path d="M52 16 C72 16 86 32 86 60 L86 78 C86 88 74 91 54 91 L48 60 Z" fill="#b89a8a"/>
        ${stitch(52, 17, 48, 60)}${stitch(48, 60, 54, 90)}
        <path d="M16 72 C30 80 72 80 86 72 L86 78 C86 88 74 91 51 91 C28 91 16 88 16 78 Z" fill="#5a4a3e"/>
        <circle cx="36" cy="44" r="10" fill="#f4f1e6" stroke-width="3"/><circle cx="39" cy="45" r="3.4" fill="#1c1d22" stroke="none"/>
        <circle cx="66" cy="42" r="4.5" fill="#ffd84a" stroke-width="2.5"/><circle cx="67" cy="42" r="1.6" fill="#1c1d22" stroke="none"/>
        ${maw(34, 62, 34)}
        <path d="M68 16 C70 6 84 6 86 18 C88 26 80 30 74 28 Z" fill="#b89a8a" stroke-width="3"/>
        <path d="M74 16 L78 20 M78 16 L74 20 M76 24 H82" fill="none" stroke-width="2.2"/>
        ${K.lid(36, 44, 10.4, 10.4, '#8fbf7a')}${K.lid(66, 42, 4.8, 4.8, '#b89a8a')}`, { fit: 0.94 }),
    },
    // Corpse-heap: not one of them any more. A mound of bodies moving together: five faces at different heights,
    // arms sticking out wherever there is room.
    zombie_heap: {
      body: K.svg(`
        <path d="M6 50 L-2 40 M8 54 L-4 54 M94 44 L104 36 M94 50 L106 50 M40 14 L36 2 M62 12 L68 0" fill="none" stroke-width="7"/>
        <path d="M6 50 L-2 40 M8 54 L-4 54 M94 44 L104 36 M94 50 L106 50 M40 14 L36 2 M62 12 L68 0" fill="none" stroke="#8fbf7a" stroke-width="3.4"/>
        <path d="M6 70 C4 44 20 34 30 34 C30 18 44 10 54 12 C68 10 76 22 76 32 C90 34 98 48 94 70 C94 86 78 91 51 91 C22 91 6 86 6 70 Z" fill="#7dad69"/>
        <path d="M30 34 C40 40 44 52 40 62 M76 32 C66 40 64 52 68 62 M10 74 C30 82 72 82 92 74" fill="none" stroke="#5a8a4a" stroke-width="2.6"/>
        <g stroke-width="2.4" fill="#f4f1e6"><circle cx="48" cy="26" r="5.5"/><circle cx="22" cy="54" r="5"/><circle cx="80" cy="52" r="5"/><circle cx="46" cy="66" r="5"/><circle cx="68" cy="72" r="4.4"/></g>
        <g stroke="none" fill="#1c1d22"><circle cx="49.5" cy="27" r="2"/><circle cx="23.5" cy="55" r="1.8"/><circle cx="81.5" cy="53" r="1.8"/><circle cx="47.5" cy="67" r="1.8"/><circle cx="69" cy="73" r="1.6"/></g>
        <path d="M58 22 L64 28 M64 22 L58 28 M30 50 L35 55 M35 50 L30 55 M56 62 L61 67 M61 62 L56 67" fill="none" stroke-width="2.6"/>
        <path d="M48 36 L52 33 L56 37 L60 33 M18 64 L22 61 L26 65 L30 61 M76 62 L80 59 L84 63 M46 76 L50 73 L54 77 L58 73" fill="none" stroke-width="2.4"/>
        ${K.lid(48, 26, 5.8, 5.8, '#7dad69')}${K.lid(22, 54, 5.3, 5.3, '#7dad69')}${K.lid(80, 52, 5.3, 5.3, '#7dad69')}${K.lid(46, 66, 5.3, 5.3, '#7dad69')}${K.lid(68, 72, 4.7, 4.7, '#7dad69')}`, { fit: 0.86 }),
    },
  };
});
})();
