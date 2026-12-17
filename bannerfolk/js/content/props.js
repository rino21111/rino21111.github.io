/* =====================================================================
   BANNERFOLK · props content
   Banana peel, bear trap, explosive barrel. See js/props.js
   for every field. Art is drawn in a 100 × 100 box, seen from above.
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world, fx = FO.fx;
const svg = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200"><g stroke="#1c1d22" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;

const teeth = (() => {
  let d = '';
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, b = a + 0.22;
    const p = (r, t) => `${(50 + r * Math.cos(t)).toFixed(1)} ${(50 + r * Math.sin(t)).toFixed(1)}`;
    d += `M${p(31, a - 0.22)} L${p(20, a)} L${p(31, b)} Z `;
  }
  return d;
})();

FO.defineProp({
  id: 'banana', name: 'Banana Peel', r: 11, artScale: 2.8, cost: 5,
  desc: 'The first fighter to step on it slips: a long slide in whatever direction it was going, and a moment flat on its back. Lethal next to lava.',
  art: svg(`
    <path d="M50 62 C38 52 20 54 8 68 C24 64 36 68 46 72 Z" fill="#ffd84d"/>
    <path d="M50 62 C62 52 80 54 92 68 C76 64 64 68 54 72 Z" fill="#ffd84d"/>
    <path d="M48 64 C40 48 42 30 52 20 C56 34 58 50 56 66 Z" fill="#ffe680"/>
    <ellipse cx="50" cy="66" rx="13" ry="9" fill="#fff1b3"/>
    <path d="M52 20 L56 11" stroke-width="5"/>
    <g stroke="none" fill="#7a5236"><circle cx="10" cy="67" r="3"/><circle cx="90" cy="67" r="3"/></g>`),
  onTouch(p, u) {
    const sp = Math.hypot(u.vx, u.vy);
    if (sp < 15) return;
    const k = 470 / Math.sqrt(u.def.mass);
    u.kx += u.vx / sp * k; u.ky += u.vy / sp * k;
    FO.applyStatus(u, 'stun', 0.9, null);
    u.slipT = 0.9; if (world.slipping.indexOf(u) < 0) world.slipping.push(u);
    p.dead = true;
    fx.text(u.x, u.y - u.def.r - 6, FO.pick(['whoa!', 'woah', 'yikes']), '#1c1d22', 13);
    fx.dots(p.x, p.y, '#ffd84d', 5, 80, 2);
    if (FO.audio) FO.audio.play('whoosh');
  },
});

FO.defineProp({
  id: 'beartrap', name: 'Bear Trap', r: 14, artScale: 2.5, cost: 12,
  desc: 'Snaps shut on whoever steps in it: a nasty bite, and they can’t move for a few seconds, though they can still swing. Works on giants too.',
  art: svg(`
    <path d="M86 50 H97" stroke-width="5"/>
    <circle cx="50" cy="50" r="36" fill="none" stroke-width="13"/>
    <circle cx="50" cy="50" r="36" fill="none" stroke="#a3abb5" stroke-width="7"/>
    <path d="${teeth}" fill="#d7dce2" stroke-width="2.2"/>
    <circle cx="50" cy="50" r="11" fill="#c9a26b"/>`),
  artSpent: svg(`
    <path d="M86 50 H97" stroke-width="5"/>
    <path d="M12 50 Q50 26 88 50 Q50 74 12 50 Z" fill="#a3abb5"/>
    <path d="M18 50 L24 44 L30 50 L36 44 L42 50 L48 44 L54 50 L60 44 L66 50 L72 44 L78 50 L84 50" fill="none" stroke-width="2.5"/>
    <path d="M18 50 L24 56 L30 50 L36 56 L42 50 L48 56 L54 50 L60 56 L66 50 L72 56 L78 50" fill="none" stroke-width="2.5"/>`),
  onTouch(p, u, nx, ny) {
    if (Math.hypot(u.x - p.x, u.y - p.y) > p.def.r * 0.8 + u.def.r * 0.4) return;
    p.spent = true;
    u.x = p.x; u.y = p.y;
    FO.damage(u, 35, null, { pure: true });
    if (u.alive) FO.applyStatus(u, 'rooted', 3.5, null);
    fx.text(u.x, u.y - u.def.r - 8, 'SNAP!', '#c8102e', 15); FO.shake(3);
    if (FO.audio) FO.audio.play('thump');
  },
});

FO.defineProp({
  id: 'barrel', name: 'Explosive Barrel', r: 14, solid: true, hp: 30, shotStop: true, flammable: true, artScale: 2.6, cost: 15,
  desc: 'Blocks the way and catches stray shots. Shoot it, burn it or blow it up and it explodes, hitting everyone nearby on both sides and setting off any barrels close by.',
  art: svg(`
    <ellipse cx="50" cy="50" rx="36" ry="36" fill="#d6453a"/>
    <ellipse cx="50" cy="50" rx="26" ry="26" fill="none" stroke-width="4"/>
    <ellipse cx="50" cy="50" rx="36" ry="36" fill="none" stroke="#a8322a" stroke-width="3" opacity=".6"/>
    <path d="M50 32 L66 60 H34 Z" fill="#ffd43b" stroke-width="3"/>
    <path d="M50 41 V51" stroke-width="3.5"/><circle cx="50" cy="56" r="2" fill="#1c1d22" stroke="none"/>
    <circle cx="66" cy="28" r="5" fill="#a8322a" stroke-width="2.5"/>`),
  onDestroy(p) { if (p.fuse == null) p.fuse = 0.12 + Math.random() * 0.12; },
  update(p, dt) {
    if (p.fuse == null) return;
    p.fuse -= dt;
    if (p.fuse > 0) return;
    p.dead = true;
    FO.explode(p.x, p.y, 80, 110, null, null, { knock: 400, look: 'fire', inflict: ['burn', 2] });
  },
});

// The blast a charge or a mine makes: smaller than a barrel's, but it breaks barricades, lights whatever burns and melts ice.
const blast = p => { p.dead = true; FO.explode(p.x, p.y, 62, 70, null, null, { knock: 300, look: 'fire', inflict: ['burn', 1.5] }); if (FO.react) FO.react.heat(p.x, p.y, 62); };
const fuseDots = (p, k) => { if (FO.chance(0.5)) fx.dots(p.x + 8, p.y - 12, FO.chance(0.6) ? '#ffd43b' : '#ff7a1a', 1, 60, 1.4 + k); };

FO.defineProp({
  id: 'charge', name: 'Powder Charge', r: 12, artScale: 2.5, cost: 30, fuse: 3,
  desc: 'Goes off three seconds into the fight: blows barricades apart, sets anything that burns alight, melts ice, and hurts everyone close by, on both sides.',
  art: svg(`
    <g transform="rotate(-12 50 50)">
      <rect x="22" y="34" width="56" height="13" rx="6" fill="#d6453a"/>
      <rect x="22" y="47" width="56" height="13" rx="6" fill="#c23a30"/>
      <rect x="22" y="60" width="56" height="13" rx="6" fill="#d6453a"/>
      <path d="M40 30 V77 M60 30 V77" stroke="#2a2a2a" stroke-width="5"/>
    </g>
    <path d="M70 34 C78 24 84 22 88 14" fill="none" stroke-width="3.5"/>
    <circle cx="88" cy="13" r="5" fill="#ffd43b" stroke-width="2.5"/>`),
  update(p, dt) {
    if (p.t >= p.def.fuse) { blast(p); return; }
    fuseDots(p, 0);
  },
});

FO.defineProp({
  id: 'mine', name: 'Buried Mine', r: 12, artScale: 2.3, cost: 25,
  desc: 'Lies hidden until an enemy steps close, then goes off: the same blast as a powder charge, right under their feet. Your own side walks over it safely.',
  art: svg(`
    <circle cx="50" cy="50" r="30" fill="#7b6850"/>
    <circle cx="50" cy="50" r="30" fill="none" stroke="#4d3f30" stroke-width="3"/>
    <circle cx="50" cy="50" r="12" fill="#5f6370"/>
    <path d="M44 44 L56 56 M56 44 L44 56" stroke="#d6453a" stroke-width="4"/>`),
  update(p, dt) {
    if (p.t < 0.5) return;
    let hit = false;
    world.forNear(p.x, p.y, 40 + FO.maxR, u => {
      if (hit || !u.alive || u.def.flying || u.under || (p.team != null && u.team === p.team)) return;
      if (Math.hypot(u.x - p.x, u.y - p.y) < 22 + u.def.r) hit = true;
    });
    if (hit && p.fuse == null) { fx.text(p.x, p.y - 16, 'click', '#1c1d22', 12); p.fuse = 0.25; }
    if (p.fuse != null && (p.fuse -= dt) <= 0) blast(p);
  },
});

FO.defineProp({
  id: 'frost', name: 'Frost Charge', r: 12, artScale: 2.4, cost: 30, fuse: 0.6,
  desc: 'Goes off as the fight starts: freezes water into ice you can walk on, hardens lava into rock, puts out fires, and chills everyone nearby.',
  art: svg(`
    <circle cx="50" cy="50" r="30" fill="#bfe6fb"/>
    <path d="M50 26 V74 M29 38 L71 62 M29 62 L71 38" stroke="#3d8fd6" stroke-width="5"/>
    <circle cx="50" cy="50" r="30" fill="none" stroke-width="4"/>
    <circle cx="50" cy="50" r="7" fill="#ffffff"/>`),
  update(p) {
    if (p.t < p.def.fuse) return;
    p.dead = true;
    if (FO.react) FO.react.chill(p.x, p.y, 96);
    FO.explode(p.x, p.y, 96, 8, null, null, { knock: 60, look: 'ice', inflict: ['chill', 3], gentle: true });
  },
});

})();
