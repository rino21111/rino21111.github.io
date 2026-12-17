/* =====================================================================
   BANNERFOLK · spectacle (FO.flags.spectacle, ?spectacle=off)
   Everything an ability shows, made louder, and louder still the further
   a fighter has grown. Nothing here touches the simulation: it only adds
   to world.fx and to the screen effects (js/glfx.js), with the visual
   dice (FO.vrand). The lab does not load this file.

   How it works
   - While a trait's hook runs, FO.spec.src is the fighter and FO.spec.trait
     the trait. FO.spec.loud(u) is how loud that fighter is: 1 for a base
     fighter, up to about 2 for a third step or a giant.
   - The plain effects (fx.ring, fx.bolt, fx.beam, fx.text) are wrapped: each
     also makes its louder cousin, coloured by the element its colour
     suggests and scaled by the caster's loudness.
   - SIG gives some traits a signature: a recipe fired where the trait
     draws its ring, bolt, beam or word.
   - A status shows on its bearer (flames, a block of ice, stars...), and
     pops when it first lands.
   - Second and third steps stand on a glow in their element's colour, and
     aura traits show the ground they cover.
     FO.spec.burst(el, x, y, R, loud)    an element's explosion
     FO.spec.strike(el, x, y, R, loud)   the same, down a column from the sky
     FO.spec.shout(u, 'WORD', el)        an ability's name, shouted
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world, fx = FO.fx;
const on = () => FO.flags.spectacle !== false;
const rnd = () => FO.vrand();
const EL = {
  fire:   { c: ['#fff3a6', '#ffb52e', '#ff5a1f'], glow: 'rgba(255,130,36,1)', light: [1, 0.55, 0.15] },
  frost:  { c: ['#ffffff', '#bfe9ff', '#5ab8ff'], glow: 'rgba(60,150,255,1)', light: [0.4, 0.7, 1] },
  shock:  { c: ['#ffffff', '#fff27a', '#8fd0ff'], glow: 'rgba(255,214,70,1)', light: [1, 0.95, 0.6] },
  toxic:  { c: ['#eaffb0', '#9be03a', '#3f9a2a'], glow: 'rgba(140,230,60,1)', light: [0.5, 1, 0.25] },
  holy:   { c: ['#ffffff', '#fff0b0', '#ffd34d'], glow: 'rgba(255,190,60,1)', light: [1, 0.85, 0.5] },
  dread:  { c: ['#e3c8ff', '#9b5cf0', '#3b1a66'], glow: 'rgba(150,80,240,1)', light: [0.6, 0.3, 1] },
  earth:  { c: ['#f0d9a8', '#b98a4e', '#6b4a2a'], glow: 'rgba(205,150,80,1)', light: [0.8, 0.6, 0.35] },
  wind:   { c: ['#ffffff', '#e6f4ff', '#b9d6ee'], glow: 'rgba(150,195,240,1)', light: [0.7, 0.85, 1] },
  gold:   { c: ['#fffbd6', '#ffd84a', '#e09a00'], glow: 'rgba(255,212,64,1)', light: [1, 0.85, 0.3] },
  blood:  { c: ['#ffb3a8', '#e0392b', '#7d120b'], glow: 'rgba(232,52,40,1)', light: [1, 0.25, 0.18] },
  water:  { c: ['#ffffff', '#a9dcff', '#3d8fe0'], glow: 'rgba(90,170,255,1)', light: [0.4, 0.7, 1] },
  arcane: { c: ['#ffffff', '#d6c8ff', '#7c5cff'], glow: 'rgba(140,110,255,1)', light: [0.6, 0.5, 1] },
};
const S = FO.spec = { on, EL, src: null, trait: null };
const glx = () => (FO.glfx && !FO.glfx.off ? FO.glfx : null);
const busy = () => world.fx.length > 1000;
const light = (el, x, y, R, s, life) => { const g = glx(); if (g) g.light(x, y, R, (EL[el] || EL.arcane).light, s, life); };
const shock = (x, y, R, s) => { const g = glx(); if (g) g.shock(x, y, R, s); };
const kick = a => { const g = glx(); if (g) g.kick(a); };
const flash = (el, a, life) => { const g = glx(); if (g) g.flash((EL[el] || EL.arcane).light, a, life); };

// how loud a fighter is: its step in its tree, and its size
const LOUD = [1, 1.15, 1.45, 1.9];
S.loud = u => { const d = u && u.def; if (!d) return 1; let l = LOUD[Math.min(3, (d.tree && d.tree.tier) || 0)]; if (d.r >= 30) l = Math.max(l, 1.6); else if (d.r >= 22) l = Math.max(l, 1.3); return l; };
const L = () => (S.src ? S.loud(S.src) : 1);

// which element a colour suggests (null: ink, greys: nothing to light up)
const colEl = new Map();
function elOf(color) {
  if (!color) return null;
  let e = colEl.get(color); if (e !== undefined) return e;
  let r = 0, g = 0, b = 0; const h = /^#([0-9a-f]{3,8})$/i.exec(color), m = /rgba?\(([^)]+)\)/.exec(color);
  if (h) { let s = h[1]; if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2]; r = parseInt(s.slice(0, 2), 16); g = parseInt(s.slice(2, 4), 16); b = parseInt(s.slice(4, 6), 16); }
  else if (m) { const p = m[1].split(','); r = +p[0]; g = +p[1]; b = +p[2]; }
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), lum = (mx + mn) / 510, sat = mx ? (mx - mn) / mx : 0;
  if (sat < 0.2) e = lum > 0.78 ? 'wind' : null;
  else {
    let hue = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; hue = (hue * 60 + 360) % 360;
    e = hue < 14 || hue >= 335 ? 'blood' : hue < 48 ? (lum < 0.46 ? 'earth' : 'fire') : hue < 68 ? (lum < 0.4 ? 'earth' : 'gold') : hue < 165 ? 'toxic' : hue < 205 ? 'frost' : hue < 250 ? 'water' : 'dread';
  }
  if (colEl.size > 400) colEl.clear();
  colEl.set(color, e); return e;
}

/* ---------------- the recipes ---------------- */
S.burst = function (el, x, y, R, l) {
  if (!on() || busy()) return; const E = EL[el] || EL.arcane; l = l || 1; const n = k => Math.max(1, Math.round(k * l));
  fx.glow(x, y, R * 1.1, E.glow, Math.min(0.5, 0.28 * l), 0.4);
  fx.wave(x, y, R, E.c[1], 5 * l); if (l >= 1.4) fx.wave(x, y, R * 0.62, E.c[0], 3 * l, 0.7);
  // Particle output is terminal. Feeding it back into the trait dispatcher
  // would summon another copy of the same effect for every burst.
  const dots = FO.flags.coherence ? _dots : fx.dots;
  switch (el) {
    case 'fire': fx.flames(x, y, E.glow, n(7), R * 0.45, 8 + R * 0.12, 70); fx.sparks(x, y, E.c[0], n(6), 200 + R); fx.smoke(x, y - 4, n(3), R * 0.5); break;
    case 'frost': fx.shards(x, y, E.c[1], n(7), 150 + R * 1.5, 4 + R * 0.04); dots(x, y, '#ffffff', n(6), 90 + R, 2); break;
    case 'shock': for (let i = 0, k = n(4); i < k; i++) { const a = rnd() * 6.283, d = R * (0.5 + rnd() * 0.5); fx.fbolt(x, y, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, E.c[1], 0, 1.6 * l); } fx.sparks(x, y, E.c[0], n(8), 260, 0.04, 0); break;
    case 'toxic': fx.smoke(x, y, n(5), R * 0.6, 'rgba(110,190,50,1)'); dots(x, y, E.c[1], n(8), 60 + R * 0.6, 2.6); break;
    case 'holy': fx.sparks(x, y, E.c[1], n(10), 120, 0.08, -220); fx.pillar(x, y, 6 + R * 0.08, 140 + R, E.glow, 0.45); break;
    case 'dread': fx.sigil(x, y, R * 0.8, E.c[1], 0.9, 5); fx.smoke(x, y, n(4), R * 0.5, 'rgba(60,30,100,1)'); fx.sparks(x, y, E.c[0], n(5), 110, 0.07, -160); break;
    case 'earth': fx.crack(x, y, R * 0.9, 5 + n(1)); fx.shards(x, y, E.c[1], n(7), 170 + R, 4 + R * 0.05); fx.smoke(x, y, n(3), R * 0.5, 'rgba(120,95,60,1)'); break;
    case 'wind': fx.sparks(x, y, E.c[0], n(12), 240 + R, 0.07, 0); break;
    case 'gold': fx.sparks(x, y, E.c[1], n(10), 190, 0.05, 380); dots(x, y, E.c[0], n(5), 60, 2); break;
    case 'blood': dots(x, y, E.c[1], n(10), 150 + R, 2.6); fx.sparks(x, y, E.c[1], n(5), 200, 0.05); break;
    case 'water': fx.sparks(x, y, E.c[1], n(10), 200, 0.05, 420); fx.wave(x, y, R * 1.2, E.c[2], 3, 0.7); break;
    default: fx.sigil(x, y, R * 0.7, E.c[1]); fx.sparks(x, y, E.c[0], n(8), 180, 0.05, 0);
  }
  light(el, x, y, R * 2, 0.3 * l);
  if (l >= 1.4 && R >= 30) { shock(x, y, R * 1.7, 0.4 * l); FO.shake(Math.min(9, 2 + R / 20 * l)); }
  if (l >= 1.85 && R >= 50) kick(0.002 * l);
};
S.strike = function (el, x, y, R, l) {
  if (!on() || busy()) return; const E = EL[el] || EL.arcane; l = l || 1;
  fx.pillar(x, y, 12 + R * 0.25 * l, 460, E.glow, 0.5);
  if (el === 'shock') { fx.fbolt(x + (rnd() - 0.5) * 80, y - 460, x, y, E.c[1], 4, 3.2 * l); fx.fbolt(x + (rnd() - 0.5) * 120, y - 460, x, y, E.c[2], 2, 2 * l); }
  S.burst(el, x, y, R, Math.max(l, 1.45));
  if (l >= 1.6) { flash(el, 0.09 * l, 0.22); kick(0.0025 * l); }
};
S.shout = function (u, str, el) { if (on()) fx.call(u.x, u.y - u.def.r - 12, str, (EL[el] || EL.arcane).c[2], 15 * (1 + (S.loud(u) - 1) * 0.6)); };
// a thing that falls from the sky and lands: a trail on the way down is the caller's business; this is the landing
S.impact = function (el, x, y, R, l) { S.burst(el, x, y, R, l); if (on() && !busy()) { fx.crack(x, y, R * 0.8, 6); fx.smoke(x, y, 4, R * 0.6); } };

/* ---------------- signatures: what a trait's ring, bolt, beam or word sets off ---------------- */
const SIG = S.SIG = {};
const sig = (ids, o) => { for (const id of ids.split(' ')) SIG['kw-' + id] = o; };
const ringIs = (el, how) => ({ ring: (x, y, r, l) => (how === 'strike' ? S.strike : S.burst)(el, x, y, r, l) });
const wordIs = (el, R, how) => ({ text: (x, y, l) => (how === 'strike' ? S.strike : S.burst)(el, x, y + 14, R * (0.8 + l * 0.3), l) });
sig('quake topple tomb', ringIs('earth')); sig('erupt wildfire phoenix pyre firestorm', ringIs('fire'));
sig('iceage', ringIs('frost')); sig('cyclone gale dragnet', ringIs('wind'));
sig('scream killhowl knell', ringIs('dread')); sig('rouse rage', ringIs('blood')); sig('drum', ringIs('wind'));
sig('magnet', ringIs('arcane')); sig('stickyend', ringIs('toxic'));
sig('skybolt', ringIs('shock', 'strike')); sig('servants omen', ringIs('dread'));
sig('dive', wordIs('fire', 70)); sig('gild', wordIs('gold', 46)); sig('firebreath', wordIs('fire', 26)); sig('belch deathcloud', wordIs('toxic', 44));
sig('launch trample', wordIs('earth', 40)); sig('champion', wordIs('gold', 34)); sig('icebound', wordIs('frost', 36));
sig('tornado', wordIs('wind', 60)); sig('firerain', wordIs('fire', 50, 'strike')); sig('thrice', wordIs('dread', 50));
// abilities that only ever drew dots: the dots mark the moment
const dotsIs = (el, R) => ({ dots: (x, y, l) => S.burst(el, x, y, R * (0.8 + l * 0.25), l) });
sig('plague miasma', dotsIs('toxic', 30)); sig('tunnel', dotsIs('earth', 34)); sig('razor', dotsIs('blood', 18)); sig('grudge', dotsIs('blood', 30)); sig('scarabs', dotsIs('gold', 20));
S.puff = function (x, y, R, l) { if (!on() || busy()) return; fx.smoke(x, y, Math.round(6 * (l || 1)), R, 'rgba(70,66,78,1)'); fx.wave(x, y, R * 1.2, 'rgba(200,200,210,1)', 3, 0.5); };
sig('vanish smokedodge smoke', { dots: (x, y, l) => S.puff(x, y, 26, l), text: (x, y, l) => S.puff(x, y + 14, 26, l) });
sig('thunder storm', { bolt: (x, y, x2, y2, l) => { if (l >= 1.4) S.strike('shock', x2, y2, 28, l); } });
sig('miracle', { beam: (a, b, l) => S.strike('holy', b.x, b.y, 40, l) });
sig('souls reap', { beam: (a, b, l) => S.burst('dread', b.x, b.y, 26, l) });
sig('sunspear', { beam: (a, b, l) => { fx.lance(a.x, a.y, b.x, b.y, EL.holy.glow, 22 * l, 0.5); light('holy', (a.x + b.x) / 2, (a.y + b.y) / 2, 200, 0.6); flash('holy', 0.1, 0.2); } });
sig('gorgon', { beam: (a, b, l) => S.burst('earth', b.x, b.y, 24, l) });
sig('bonewall bonegrow', { beam: (a, b, l) => S.burst('wind', b.x, b.y, 20, l) });
// the other myths' trees (mythtrees2): the stare, the blood feast, a possession, mist and blinking, the tide, walls and statues going up
sig('stare', { beam: (a, b, l) => S.burst('earth', b.x, b.y, 24, l), ring: (x, y, r, l) => S.strike('earth', x, y, r * 0.8, l) });
sig('feast', ringIs('blood')); sig('tide', ringIs('water')); sig('possess bury', { beam: (a, b, l) => S.burst('dread', b.x, b.y, 22, l) });
sig('mist blink', { dots: (x, y, l) => S.puff(x, y, 24, l) }); sig('walls stonekill', dotsIs('earth', 26)); sig('contagion', dotsIs('toxic', 22));

/* ---------------- the plain effects, wrapped ---------------- */
// a trait's signature, if it has one for this kind of effect and its fighter has not just fired one (auras pulse often)
function sigFor(kind) {
  const sg = S.trait && SIG[S.trait], f = sg && sg[kind], u = S.src; if (!f || busy()) return null;
  if (u) { if ((u._sgT || -9) > world.time - 0.7 && u._sgK !== kind + world.time) return null; u._sgT = world.time; u._sgK = kind + world.time; }
  return f;
}
const _ring = fx.ring, _bolt = fx.bolt, _beam = fx.beam, _text = fx.text, _dots = fx.dots;
fx.dots = function (x, y, color, n, speed, size) {
  _dots(x, y, color, n, speed, size);
  if (S.trait && SIG[S.trait] && SIG[S.trait].dots && on()) { const sg = sigFor('dots'); if (sg) sg(x, y, L()); }
};
fx.ring = function (x, y, r, color, width) {
  _ring(x, y, r, color, width); if (!on() || busy()) return;
  const l = L(), sg = sigFor('ring');
  if (sg) return sg(x, y, r, l);
  const el = elOf(color);
  if (!el) { if (l > 1.2) fx.wave(x, y, r, 'rgba(255,255,255,.9)', 3 * l); return; }
  fx.wave(x, y, r, EL[el].c[1], 4 * l);
  if (l >= 1.4) fx.glow(x, y, r * 0.9, EL[el].glow, Math.min(0.4, 0.2 * l));
  if (l >= 1.8 && r >= 40) light(el, x, y, r * 1.8, 0.5);
};
fx.bolt = function (x, y, x2, y2, color) {
  if (!on() || busy()) return _bolt(x, y, x2, y2, color);
  const l = L(), el = elOf(color) || 'shock', E = EL[el];
  fx.fbolt(x, y, x2, y2, color || '#7c5cff', l >= 1.4 ? 3 : 1, 2.2 * l);
  fx.glow(x2, y2, 22 * l, E.glow, 0.9, 0.22); fx.sparks(x2, y2, E.c[1], Math.round(4 * l), 160);
  light(el, x2, y2, 90 * l, 0.5 * l, 0.2);
  const sg = sigFor('bolt'); if (sg) sg(x, y, x2, y2, l);
};
fx.beam = function (a, b, color, effect) {
  if (a && b && FO.fine) FO.fine.gesture?.(a, b, S.trait);
  _beam(a, b, color, effect); if (!on() || busy() || !a || !b) return;
  const l = L(), el = elOf(color), sg = sigFor('beam');
  if (sg) return sg(a, b, l);
  if (el) {
    if (!FO.flags.coherence) fx.lance(a.x, a.y, b.x, b.y, EL[el].glow, 5 * l, 0.3);
    fx.glow(b.x, b.y, 16 * l, EL[el].glow, 0.7, 0.3);
  }
};
fx.text = function (x, y, str, color, size) {
  if (!on()) return _text(x, y, str, color, size);
  const sg = sigFor('text');
  if (sg) sg(x, y, L(), str);
  if (S.src && typeof str === 'string' && /[A-Za-z]{2}/.test(str)) return fx.call(x, y, str, color, (size || 13) * (1.15 + (L() - 1) * 0.6));
  _text(x, y, str, color, size);
};

// what some traits show after one of their hooks has run (u is always the trait's owner)
const drain = (from, to, el, w) => { fx.lance(from.x, from.y, to.x, to.y, EL[el].glow, w, 0.3); fx.glow(to.x, to.y, to.def.r * 1.6, EL[el].glow, 0.4, 0.3); };
const prick = (u, src, col) => { if (!src || !src.alive || src.side === u.side || (u._prT || -9) > world.time - 0.35) return; const dx = src.x - u.x, dy = src.y - u.y; if (dx * dx + dy * dy > (u.def.r + src.def.r + 30) ** 2) return; u._prT = world.time; fx.sparks(src.x, src.y, col, 4, 150, 0.06, 0); fx.glow(src.x, src.y, src.def.r * 1.4, 'rgba(255,255,255,1)', 0.35, 0.15); };
const AFTER = {
  lifesteal: { onHit(u, t) { if (t && (u._lsT || -9) < world.time - 0.6) { u._lsT = world.time; drain(t, u, 'blood', 3 * S.loud(u)); } } },
  'kw-reave': { onKill(u, v) { if (v) { drain(v, u, 'blood', 7); S.shout(u, 'AGAIN', 'blood'); } } },
  'kw-hoard': { onKill(u, v) { if (v && v.side !== u.side) { fx.lance(v.x, v.y, u.x, u.y, EL.gold.glow, 4, 0.4); fx.sparks(v.x, v.y, EL.gold.c[1], 6, 150, 0.05, 380); fx.glow(u.x, u.y, u.def.r * 2, EL.gold.glow, 0.5, 0.35); } } },
  thorns: { onDamaged(u, amount, src) { prick(u, src, '#e8e2d4'); } },
  'kw-spikes': { onDamaged(u, amount, src) { prick(u, src, '#e8e2d4'); } },
  'kw-touch': { onDamaged(u, amount, src) { prick(u, src, '#9be03a'); } },
  'kw-burst': { onDamaged(u) { if ((u.ts.bu || 0) > world.time && (u._buT || 0) !== u.ts.bu) { u._buT = u.ts.bu; fx.wave(u.x, u.y, 70, '#e8e2d4', 4, 0.35); fx.sparks(u.x, u.y, '#f4efe2', 16, 320, 0.06, 0); } } },
  // Avalanche: a far snowball lands as a burst of snow, bigger the further it flew
  'kw-avalanche': { onHit(u, t, dealt, o) { if (!o || !o.shot || !t) return; const d = Math.hypot(t.x - u.x, t.y - u.y); if (d < 110) return; const k = Math.min(1.2, d / 200); fx.wave(t.x, t.y, 18 + 26 * k, '#ffffff', 3, 0.35); fx.shards(t.x, t.y, '#eef8ff', Math.round(4 + 6 * k), 150 + 80 * k, 3 + 2 * k); fx.glow(t.x, t.y, 22 + 20 * k, EL.frost.glow, 0.35, 0.3); } },
  // Berserk: the first time it is down to half, it roars; the heat it gives off while hurt is drawn in S.under
  berserk: { onUpdate(u) { if (u._fury || !(u.hp < u.maxHp * 0.5) || world.mode !== 'running') return; u._fury = 1; S.shout(u, 'RAAGH', 'blood'); fx.wave(u.x, u.y, u.def.r * 2.6, EL.blood.c[1], 4, 0.4); fx.glow(u.x, u.y, u.def.r * 2.4, EL.blood.glow, 0.5, 0.4); fx.sparks(u.x, u.y - u.def.r * 0.4, EL.blood.c[2], 8, 200, 0.06, 120); } },
  'kw-rock': { onUpdate(u) { if (u.swing > 0.28 && (u._rkT || -9) < world.time - 1) { u._rkT = world.time; fx.crack(u.x, u.y + u.def.r * 0.6, 22 + u.def.r * 0.5, 5); fx.shards(u.x, u.y + u.def.r * 0.5, EL.earth.c[1], 6, 170, 4); fx.smoke(u.x, u.y + u.def.r * 0.5, 3, 16, 'rgba(120,95,60,1)'); } } },
};
// while a trait's hook runs, FO.spec knows whose it is
const _define = FO.defineTrait;
FO.defineTrait = function (id, impl) {
  if (impl) for (const k in impl) {
    const f = impl[k]; if (typeof f !== 'function' || k.slice(0, 2) !== 'on') continue;
    const af = AFTER[id] && AFTER[id][k];
    impl[k] = af ? function (u) { const ps = S.src, pt = S.trait; S.src = u; S.trait = id; const r = f.apply(this, arguments); if (on() && !busy()) af.apply(this, arguments); S.src = ps; S.trait = pt; return r; }
      : function (u) { const ps = S.src, pt = S.trait; S.src = u; S.trait = id; const r = f.apply(this, arguments); S.src = ps; S.trait = pt; return r; };
  }
  return _define.apply(this, arguments);
};

// ...and while an attack fires. A grown fighter's blows land with its element's light; a giant's crack the ground.
const _atk = FO.defineAttack;
FO.defineAttack = function (id, impl) {
  const f = impl && impl.fire;
  if (f) impl.fire = function (u, tg) {
    const charged = id === 'melee' && FO.isCharging(u);
    // A trait can move, turn or even transform either participant during fire.
    // Remember the committed pose before any of those hooks run.
    if (!FO.flags.coherence) FO.fine?.beginAttack?.(u, tg, charged);
    const ps = S.src, pt = S.trait; S.src = u; S.trait = 'atk-' + id; const r = f.apply(this, arguments); S.src = ps; S.trait = pt;
    if (FO.flags.coherence && id === 'melee' && !r?.damage) return r;
    if (charged && tg && on() && !busy()) {      // a run-up that lands: the air goes out of them
      const R = 26 + u.def.r + tg.def.r, a = Math.atan2(tg.y - u.y, tg.x - u.x);
      fx.wave(tg.x, tg.y, R, '#ffffff', 5, 0.35); fx.glow(tg.x, tg.y, R * 0.9, 'rgba(255,255,255,1)', 0.45, 0.18); fx.call(tg.x, tg.y - tg.def.r - 10, 'CRASH', '#1c1d22', 13 + u.def.r * 0.25);
      for (let i = 0; i < 7; i++) { const b = a + (rnd() - 0.5) * 1.3, sp = 220 + rnd() * 160; world.fx.length < 1300 && world.fx.push({ kind: 'spark', x: tg.x, y: tg.y, vx: Math.cos(b) * sp, vy: Math.sin(b) * sp, g: 0, len: 0.08, color: '#ffffff', life: 0.3, max: 0.3 }); }
      shock(tg.x, tg.y, R * 1.6, 0.45); FO.shake(Math.min(7, 2 + u.def.r / 6));
    }
    if (id === 'melee' && tg && on() && !busy()) {
      const l = S.loud(u); if (l >= 1.4) {
        const E = EL[specOf(u.def).el], a = arguments[2] || {};
        fx.glow(tg.x, tg.y, tg.def.r * 1.5 * l, E.glow, 0.5, 0.2); fx.sparks(tg.x, tg.y, E.c[0], Math.round(3 * l), 170, 0.05);
        if (a.splash) fx.wave(tg.x, tg.y, a.splash * 1.1, E.c[1], 4 * l, 0.35);
        if (u.def.r >= 30 && (u._ckT || -9) < world.time - 0.6) { u._ckT = world.time; fx.crack(tg.x, tg.y, 26 + u.def.r * 0.5, 5); shock(tg.x, tg.y, 60 + u.def.r, 0.35); }
      }
    }
    return r;
  };
  return _atk.apply(this, arguments);
};
// someone raised or summoned in the middle of a fight comes up through a circle of its maker's element
const _spawn = FO.spawn;
FO.spawn = function (id, x, y) {
  const u = _spawn.apply(this, arguments);
  if (u && S.src && FO.fine) FO.fine.gesture?.(S.src, u, S.trait);
  if (u && S.src && on() && !busy() && world.mode === 'running' && (S.src._smT || -9) < world.time - 0.25) { S.src._smT = world.time; const E = EL[specOf(S.src.def).el], r = (u.def && u.def.r) || 10; fx.sigil(x, y + r * 0.6, r * 1.8, E.c[1], 0.8, 5); fx.pillar(x, y + r * 0.6, 5 + r * 0.4, 110 + r * 3, E.glow, 0.45); fx.sparks(x, y, E.c[0], 5, 90, 0.08, -200); }
  return u;
};
// a real mend shows: light rising off whoever was healed
const _heal = FO.heal;
if (_heal) FO.heal = function (t, amount) {
  const r = _heal.apply(this, arguments);
  if (t && t.alive && amount >= 12 && on() && !busy() && (t._hlT || -9) < world.time - 1.2) { t._hlT = world.time; fx.sparks(t.x, t.y, '#9af0be', 4, 60, 0.1, -240); fx.glow(t.x, t.y, t.def.r * 1.8, 'rgba(60,220,130,1)', 0.25, 0.35); }
  return r;
};

/* ---------------- explosions, by what they are made of ---------------- */
FO.on('boom', (x, y, R, look) => {
  if (!on() || busy() || look === 'pie') return;
  const el = look === 'ice' ? 'frost' : look === 'dirt' ? 'earth' : look === 'heal' ? 'holy' : look === 'goo' ? 'toxic' : 'fire';
  S.burst(el, x, y, R, Math.max(L(), Math.min(1.9, 0.85 + R / 90)));
});
FO.on('death', (t, src, o) => {
  if (!on() || busy() || (o && o.quiet)) return;
  const d = t.def, l = S.loud(t);
  if (l >= 1.4) { S.burst(specOf(d).el, t.x, t.y, d.r * 2.2, l); return; }
  if (src && src.alive && src !== t && S.loud(src) >= 1.45) { const E = EL[specOf(src.def).el]; fx.glow(t.x, t.y, d.r * 2.4, E.glow, 0.5, 0.25); fx.sparks(t.x, t.y, E.c[0], 3, 150, 0.05); }      // (felled by something grown)
});

/* ---------------- statuses: a pop when one lands, and a picture while it lasts ---------------- */
const R_ = u => u.def.r;
const POP = {
  burn: u => fx.flames(u.x, u.y - R_(u) * 0.3, EL.fire.glow, 4, R_(u) * 0.6, 6 + R_(u) * 0.2, 60),
  frozen: u => { fx.shards(u.x, u.y, '#bfe9ff', 5, 120, 3 + R_(u) * 0.1); fx.glow(u.x, u.y, R_(u) * 2.2, EL.frost.glow, 0.7, 0.3); fx.wave(u.x, u.y, R_(u) * 1.8, '#bfe9ff', 3); },
  stun: u => fx.sparks(u.x, u.y - R_(u), '#ffe066', 6, 130, 0.05, 200),
  fear: u => { fx.wave(u.x, u.y, R_(u) * 1.6, '#9b5cf0', 3); fx.sparks(u.x, u.y - R_(u) * 0.5, '#c9a8ff', 3, 80, 0.08, -200); },
  cursed: u => fx.sigil(u.x, u.y + R_(u) * 0.6, R_(u) * 1.7, '#9b5cf0', 0.8, 5),
  gilded: u => { fx.glow(u.x, u.y, R_(u) * 2.4, EL.gold.glow, 0.9, 0.4); fx.sparks(u.x, u.y, '#ffd84a', 8, 150, 0.05, 300); },
  petrified: u => { fx.smoke(u.x, u.y, 3, R_(u), 'rgba(130,130,130,1)'); fx.shards(u.x, u.y, '#b9b9b9', 4, 100, 3); },
  shielded: u => fx.wave(u.x, u.y, R_(u) * 1.5, '#cfe0ff', 3, 0.4),
  rage: u => { fx.glow(u.x, u.y, R_(u) * 2, EL.blood.glow, 0.7, 0.35); fx.sparks(u.x, u.y, '#ff7a5c', 5, 90, 0.08, -260); },
  chosen: u => { fx.pillar(u.x, u.y, 8 + R_(u) * 0.3, 200, EL.holy.glow, 0.5); fx.sparks(u.x, u.y, '#fff0b0', 6, 100, 0.08, -220); },
  entombed: u => { fx.wave(u.x, u.y, R_(u) * 1.6, '#d6aa3c', 4); fx.smoke(u.x, u.y, 3, R_(u), 'rgba(150,120,60,1)'); },
  poison: u => fx.smoke(u.x, u.y - R_(u) * 0.4, 2, R_(u) * 0.8, 'rgba(110,190,50,1)'),
  hexed: u => { fx.smoke(u.x, u.y, 4, R_(u) * 1.2, 'rgba(120,220,90,1)'); fx.sparks(u.x, u.y, '#d9ffc9', 6, 120, 0.06, 0); },
};
POP.pinned = u => { fx.wave(u.x, u.y, R_(u) * 1.5, '#d8d2c4', 3, 0.3); fx.sparks(u.x, u.y, '#f4efe2', 5, 120, 0.06, 0); };
POP.exposed = u => { fx.glow(u.x, u.y, R_(u) * 2.2, EL.gold.glow, 0.6, 0.3); fx.pillar(u.x, u.y, 5 + R_(u) * 0.2, 120, EL.gold.glow, 0.35); };
POP.wet = u => fx.sparks(u.x, u.y - R_(u) * 0.3, '#a9dcff', 4, 110, 0.05, 420);
POP.rooted = POP.glued = POP.evostuck = POP.pinned; POP.dressing = POP.shielded;
POP.infected = POP.poison; POP.possessed = POP.cursed; POP.mist = u => S.puff(u.x, u.y, R_(u) * 1.6, 1);
POP.terror = POP.fear; POP.doom = POP.named = POP.cursed; POP.warded = POP.guarded = POP.shielded; POP.roused = POP.surge = POP.rage; POP.oath = POP.chosen; POP.choking = POP.poison;
const _apply = FO.applyStatus;
FO.applyStatus = function (u, id, dur, src) {
  const f = on() && POP[id]; if (!f || !u.alive) return _apply(u, id, dur, src);
  const had = FO.hasStatus(u, id); _apply(u, id, dur, src);
  if (!had && !busy() && FO.hasStatus(u, id)) f(u);
};

function star(ctx, x, y, r) { ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.3, y - r * 0.3); ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.3, y + r * 0.3); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.3, y + r * 0.3); ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.3, y - r * 0.3); ctx.closePath(); }
const INK = '#1c1d22';
// what a status looks like on whoever has it (render.js calls this after drawing the fighter). At most three at once.
S.over = function (ctx, u, now, r, bob) {
  if (FO.fine?.vfx) return FO.fine.vfx.over(ctx, u, now, r, bob);
  const x = u.x, y = u.y + (bob || 0), st = u.st; let shown = 0;
  for (let i = 0; i < st.length && shown < 3; i++) {
    shown++;
    switch (st[i].id) {
      case 'burn': {
        if (FO.fine?.fire) { FO.fine.fire.burn(ctx, u, x, y, r, now); break; }
        const spr = FO.glowSprite(EL.fire.glow); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8;
        for (let j = 0; j < 3; j++) { const ph = now * 9 + j * 2.1 + u.id, h = r * (0.95 + 0.35 * Math.sin(ph)), w = r * 0.55, fxx = x + (j - 1) * r * 0.5 + Math.sin(ph * 0.7) * r * 0.1; ctx.drawImage(spr, fxx - w, y + r * 0.1 - h * 1.7, w * 2, h * 1.9); }
        ctx.globalCompositeOperation = 'source-over'; break;
      }
      case 'frozen': {      // a block of ice round it
        const R = r * 1.28; ctx.beginPath();
        for (let j = 0; j < 6; j++) { const a = j / 6 * 6.283 + 0.3, k = 1 + 0.12 * Math.sin(u.id * 3.7 + j * 2.3); ctx[j ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R * k, y + Math.sin(a) * R * k); }
        ctx.closePath(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#cdeeff'; ctx.fill(); ctx.globalAlpha = 0.95; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, r * 0.12); ctx.stroke();
        ctx.strokeStyle = '#5ab8ff'; ctx.lineWidth = Math.max(0.6, r * 0.05); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, r * 0.1); ctx.beginPath(); ctx.moveTo(x - R * 0.45, y - R * 0.55); ctx.lineTo(x - R * 0.1, y - R * 0.75); ctx.moveTo(x - R * 0.6, y - R * 0.2); ctx.lineTo(x - R * 0.5, y - R * 0.38); ctx.stroke(); break;
      }
      case 'stun': {        // stars going round its head
        ctx.fillStyle = '#ffd43b'; ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.beginPath();
        for (let j = 0; j < 3; j++) { const a = now * 5 + j * 2.094; star(ctx, x + Math.cos(a) * r * 0.85, y - r * 1.15 + Math.sin(a) * r * 0.26, Math.max(2.5, r * 0.26)); }
        ctx.fill(); ctx.stroke(); break;
      }
      case 'fear': case 'terror': {      // sweat flying off it
        ctx.fillStyle = '#8fd0ff'; ctx.strokeStyle = INK; ctx.lineWidth = 0.6;
        for (let j = 0; j < 2; j++) { const t = (now * 2.2 + u.id * 0.37 + j * 0.5) % 1, sx = x + (j ? 1 : -1) * r * (0.6 + t * 0.7), sy = y - r * (0.7 + t * 0.9 - t * t * 0.8); ctx.globalAlpha = 1 - t; ctx.beginPath(); ctx.arc(sx, sy, Math.max(1.4, r * 0.13), 0, 6.29); ctx.fill(); ctx.stroke(); }
        break;
      }
      case 'cursed': case 'doom': case 'named': {      // dark wisps circling
        const a = now * 3 + u.id; ctx.strokeStyle = 'rgba(150,80,240,.9)'; ctx.lineWidth = Math.max(1.2, r * 0.14); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(x, y, r * 1.18, a, a + 1.1); ctx.moveTo(x + Math.cos(a + 3.14) * r * 1.18, y + Math.sin(a + 3.14) * r * 1.18); ctx.arc(x, y, r * 1.18, a + 3.14, a + 4.24); ctx.stroke(); break;
      }
      case 'gilded': case 'chosen': {      // it twinkles
        ctx.fillStyle = '#ffffff'; ctx.beginPath();
        for (let j = 0; j < 3; j++) { const k = Math.max(0, Math.sin(now * 6 + j * 2.4 + u.id)); if (k > 0.1) star(ctx, x + Math.cos(j * 2.3 + u.id) * r * 0.8, y + Math.sin(j * 3.1 + u.id) * r * 0.8, r * 0.3 * k + 1); }
        ctx.fill(); break;
      }
      case 'shielded': case 'warded': case 'guarded':
        ctx.strokeStyle = 'rgba(190,215,255,.85)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, r * 1.3, 0, 6.29); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r * 1.3, 3.6, 4.5); ctx.stroke(); break;
      case 'rage': case 'roused': case 'surge': {      // heat coming off it
        ctx.strokeStyle = 'rgba(255,90,50,.9)'; ctx.lineWidth = Math.max(1.2, r * 0.12); ctx.lineCap = 'round'; ctx.beginPath();
        for (let j = 0; j < 3; j++) { const t = (now * 1.8 + j * 0.33 + u.id * 0.21) % 1, sx = x + (j - 1) * r * 0.7, sy = y - r * (0.5 + t * 1.1); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - r * 0.35 * (1 - t)); }
        ctx.stroke(); break;
      }
      case 'poison': case 'choking': {      // bubbles
        ctx.strokeStyle = 'rgba(120,200,50,.95)'; ctx.fillStyle = 'rgba(200,255,150,.5)'; ctx.lineWidth = 1;
        for (let j = 0; j < 3; j++) { const t = (now * 1.3 + j * 0.37 + u.id * 0.13) % 1; ctx.globalAlpha = 1 - t; ctx.beginPath(); ctx.arc(x + Math.sin(j * 2.6 + u.id) * r * 0.7, y - r * (0.3 + t * 1.2), Math.max(1.5, r * (0.12 + 0.1 * t)), 0, 6.29); ctx.fill(); ctx.stroke(); }
        break;
      }
      case 'chill': {       // snow going round it
        ctx.fillStyle = '#ffffff'; ctx.beginPath();
        for (let j = 0; j < 3; j++) { const a = now * 2.4 + j * 2.094 + u.id; ctx.moveTo(x + Math.cos(a) * r * 1.1 + 1.6, y + Math.sin(a) * r * 0.5); ctx.arc(x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 0.5 - r * 0.2, Math.max(1.3, r * 0.1), 0, 6.29); }
        ctx.fill(); break;
      }
      default: shown--;
    }
    ctx.globalAlpha = 1;
  }
};

/* ---------------- a grown fighter stands on its element's light; an aura shows the ground it covers ---------------- */
const KW_EL = [['fire', 'fire'], ['burn', 'fire'], ['cold', 'frost'], ['ice', 'frost'], ['shock', 'shock'], ['poison', 'toxic'], ['gold', 'gold'], ['hexed', 'dread'], ['afraid', 'dread'], ['undead', 'dread'],
  ['heal', 'holy'], ['rallied', 'holy'], ['warded', 'holy'], ['shield', 'holy'], ['bleed', 'blood'], ['wet', 'water'], ['water', 'water'], ['stone', 'earth'], ['earth', 'earth'], ['mud', 'earth'], ['down', 'earth'], ['airborne', 'wind'], ['flying', 'wind']];
const AURA = { 'kw-snowstorm': ['frost', 130], 'kw-blizzard': ['frost', 70], 'kw-permafrost': ['frost', 90], 'kw-downpour': ['water', 120], 'kw-rain': ['water', 52], 'kw-flood': ['water', 60], 'kw-glitter': ['gold', 150],
  'kw-halo': ['holy', 0], 'kw-eagle': ['holy', 160], 'kw-drum': ['holy', 0], 'kw-oath': ['holy', 0], 'kw-blackflag': ['dread', 0], 'kw-skulls': ['dread', 0], 'kw-dread': ['dread', 80], 'kw-miasma': ['toxic', 220],
  'standard': ['holy', 110], 'aura': ['holy', 110], 'hallow': ['holy', 120], 'sings': ['water', 200] };
const ST_EL = { chill: 'frost', frozen: 'frost', burn: 'fire', wet: 'water', poison: 'toxic', choking: 'toxic', fear: 'dread', terror: 'dread', cursed: 'dread', doom: 'dread', stun: 'shock', bleed: 'blood', rage: 'blood', roused: 'blood' };
function specOf(d) {
  if (d._spec) return d._spec;
  const tier = (d.tree && d.tree.tier) || 0, kws = d.kw ? (d.kw.writes || []).concat(d.kw.reads || []) : [];
  let el = d.element === 'fire' ? 'fire' : d.element === 'water' ? 'water' : null;
  if (!el) for (const [k, e] of KW_EL) if (kws.indexOf(k) >= 0) { el = e; break; }
  let aura = null;
  for (const t of d.traits || []) {
    const id = t.id || t[0], p = t.p || t[1] || {}; let a = AURA[id];
    if (id === 'kw-aura') a = [ST_EL[p.status] || (p.who === 'enemies' ? 'dread' : 'holy'), 0];      // (the plain aura trait: by what it puts on whoever is near)
    if (!a) continue;
    const R = p.R || p.radius || p.reach || a[1]; if (R >= 40) { aura = { el: a[0], R }; break; }
  }
  return (d._spec = { tier, el: el || 'wind', halo: tier >= 2 || d.r >= 30, aura, fury: (d.traits || []).some(t => (t.id || t[0]) === 'berserk') });
}
S.specOf = specOf;
S.under = function (ctx, u, now, r, PX) {
  if (FO.fine?.vfx) return FO.fine.vfx.under(ctx, u, now, r);
  const th = u.thrown;
  if (th && world.mode === 'running' && !busy()) {      // anything flying through the air leaves a streak: fire behind a dragon's dive, wind behind the rest
    const h = Math.sin(Math.min(1, th.t / (th.dur || 1)) * Math.PI) * (th.h || 0);
    if (th.dive) { fx.flames(u.x, u.y - h, EL.fire.glow, 2, r * 0.5, 7 + r * 0.25, 10); if (rnd() < 0.4) fx.smoke(u.x, u.y - h, 1, r); }
    else if (rnd() < 0.7) fx.sparks(u.x + (rnd() - 0.5) * r, u.y - h + (rnd() - 0.5) * r, '#ffffff', 1, 20, 0.14, 0);
  }
  const sp = specOf(u.def);
  if (sp.fury && u.hp < u.maxHp * 0.75 && r * PX >= 3 && !u.carried) {      // a berserker burns hotter the more hurt it is: a red pool under it, heat coming off it
    const f = Math.min(1, (1 - u.hp / u.maxHp) / 0.75), R = r * (1.5 + f * 0.9);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.12 + 0.3 * f) * (0.85 + 0.15 * Math.sin(now * (6 + f * 8) + u.id)); ctx.drawImage(FO.glowSprite(EL.blood.glow), u.x - R, u.y - R * 0.8, R * 2, R * 1.6); ctx.globalCompositeOperation = 'source-over';
    if (f > 0.35) { ctx.globalAlpha = 0.5 + 0.4 * f; ctx.strokeStyle = 'rgba(255,70,40,1)'; ctx.lineWidth = Math.max(1.2, r * 0.12); ctx.lineCap = 'round'; ctx.beginPath();
      for (let j = 0; j < 4; j++) { const t = (now * (1.6 + f * 1.6) + j * 0.25 + u.id * 0.21) % 1, sx = u.x + (j - 1.5) * r * 0.55, sy = u.y - r * (0.9 + t * 1.3); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.sin(now * 9 + j) * r * 0.1, sy - r * 0.4 * (1 - t)); }
      ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  if (!sp.halo && !sp.aura) return;
  if (r * PX < 3 || u.carried) return;
  const live = world.mode === 'running';
  if (sp.aura) {            // the ground it covers: a faint pool of light, a rim that turns, and its weather
    const A = sp.aura, E = EL[A.el], R = A.R;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.06 + 0.02 * Math.sin(now * 1.7 + u.id); ctx.drawImage(FO.glowSprite(E.glow), u.x - R * 1.15, u.y - R * 1.15, R * 2.3, R * 2.3); ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.55; ctx.strokeStyle = E.c[1]; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let j = 0; j < 14; j++) { const a = now * 0.35 + j / 14 * 6.283; ctx.moveTo(u.x + Math.cos(a) * R, u.y + Math.sin(a) * R); ctx.arc(u.x, u.y, R, a, a + 0.24); }
    ctx.stroke(); ctx.globalAlpha = 1;
    if (live && !busy() && rnd() < 0.5) {
      const a = rnd() * 6.283, k = Math.sqrt(rnd()) * R, px = u.x + Math.cos(a) * k, py = u.y + Math.sin(a) * k * 0.9;
      if (A.el === 'water') fx.sparks(px, py - 40, E.c[1], 1, 0, 0.05, 900); else if (A.el === 'frost') fx.sparks(px, py - 20, '#ffffff', 1, 40, 0.03, 60);
      else if (A.el === 'gold') { if (rnd() < 0.3) fx.sparks(px, py, E.c[0], 1, 30, 0.1, -80); } else if (A.el === 'dread') { if (rnd() < 0.12) fx.smoke(px, py, 1, 12, 'rgba(60,30,100,1)'); }
      else if (A.el === 'toxic') { if (rnd() < 0.12) fx.smoke(px, py, 1, 14, 'rgba(110,190,50,1)'); } else if (rnd() < 0.25) fx.sparks(px, py, E.c[0], 1, 20, 0.1, -160);
    }
  }
  if (sp.halo) {            // the light it stands on, and for a third step a ring of marks turning round its feet
    const E = EL[sp.el], big = sp.tier >= 3 || u.def.r >= 30, pulse = 0.5 + 0.5 * Math.sin(now * 2.4 + u.id), R = r * (big ? 2.2 : 1.7) * (1 + pulse * 0.08), fy = u.y + r * 0.85;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (big ? 0.34 : 0.22) + pulse * 0.08; ctx.drawImage(FO.glowSprite(E.glow), u.x - R, fy - R * 0.42, R * 2, R * 0.84); ctx.globalCompositeOperation = 'source-over';
    if (big) {
      ctx.globalAlpha = 0.8; ctx.strokeStyle = E.c[1]; ctx.lineWidth = Math.max(1.2, r * 0.07); ctx.beginPath();
      for (let j = 0; j < 6; j++) { const a = now * 0.9 + j / 6 * 6.283; ctx.moveTo(u.x + Math.cos(a) * r * 1.5, fy + Math.sin(a) * r * 0.56); ctx.ellipse(u.x, fy, r * 1.5, r * 0.56, 0, a, a + 0.42); }
      ctx.stroke();
      if (live && !busy() && rnd() < 0.06) fx.sparks(u.x + (rnd() - 0.5) * r * 1.8, fy, E.c[0], 1, 20, 0.12, -150);
    }
    ctx.globalAlpha = 1;
  }
};
})();
