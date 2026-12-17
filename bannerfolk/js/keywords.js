/* =====================================================================
   BANNERFOLK · keywords
   One vocabulary for what is true on the field, so that anything can key on what anything else does.
   A keyword is a family, not a thing: stunned, frozen and knocked flat are all `down`; a net, a dance and glue are all
   `held`. A new status, tile or body joins a family with one line in KW below, and everything that reads the family
   works on it unchanged. (The design: lab/reports/keywords.md. The forms that use it: js/trees.js.)

     FO.kw.is(u, k)        is k true of this fighter now?          e.g. FO.kw.is(t, 'down')
     FO.kw.on(x, y, k)     is k true of the ground here?            e.g. FO.kw.on(u.x, u.y, 'mud')
     FO.kw.by(o, k)        did this blow arrive this way?           e.g. FO.kw.by(o, 'shot') (o: FO.damage's options)
     FO.kw.near(x, y, R, fn)   every living fighter within R
     FO.kw.trail(x, y, kind, src, life)   something left on the ground: 'fire', 'glue', 'mine'
   Shared statuses: exposed (lit up: seen and shot first), pinned (held where it stands, bleeding), glued (slowed),
   shielded (half from shots and blasts), warded (burning, poison and hexes can't touch it).
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world, fx = FO.fx;

// What each status, tile and terrain is, in the vocabulary.
const KW = FO.KW = {
  status: {
    stun: ['down'], frozen: ['down', 'cold'], spiral: ['down', 'hexed'], crash: [],
    rooted: ['held'], song: ['held'], muffin: ['held'], evostuck: ['held'], pinned: ['held', 'bleed'], glued: [],
    fear: ['afraid'], burn: ['fire'], wet: ['wet', 'water'], chill: ['cold'], poison: ['poison'], oiled: ['oil'], bleed: ['bleed'],
    rallied: ['rallied'], rallied2: ['rallied'], hyped: ['rallied'], pumped: ['rallied'], caffeinated: ['rallied'], vibing: ['rallied'],
    hexed: ['hexed'], cursed: ['hexed'], blurry: ['hexed'], jitters: ['hexed'],
    exposed: ['exposed'], shielded: ['shield'], warded: ['shield'],
  },
  tile: {
    mud: ['mud', 'earth', 'wet'], bog: ['mud', 'earth', 'wet', 'poison'], water: ['water', 'wet'], ice: ['cold', 'water'], snow: ['cold', 'earth'],
    lava: ['fire', 'earth'], oil: ['oil'], rock: ['earth', 'stone'], hill: ['earth'], cliff: ['earth'], pit: ['earth'], thorns: ['held'],
    statue: ['stone'], metal: ['metal'], road: [], floor: [], paving: ['stone'], grass: [],
  },
};
const statusHas = {};      // status id -> Set of keywords
for (const id in KW.status) statusHas[id] = new Set(KW.status[id]);
const tileHas = {};
for (const id in KW.tile) tileHas[id] = new Set(KW.tile[id]);

const BACK = new Set(['ranged', 'support']);
const RUSH = /^(charge|lance|rush|trample|kw-charger)$/;
const sizeR = u => u.def.r * (u.size || 1);
function crowdOf(u, R) { let n = 0; world.forNear(u.x, u.y, R + FO.maxR, o => { if (o !== u && o.alive && o.side === u.side && Math.hypot(o.x - u.x, o.y - u.y) < R + o.def.r) n++; }); return n; }
function odds(u, R) { let f = 0, e = 0; world.forNear(u.x, u.y, R + FO.maxR, o => { if (!o.alive || o === u || Math.hypot(o.x - u.x, o.y - u.y) > R) return; if (o.side === u.side) f++; else e++; }); return e - f; }

FO.kw = {
  // Physical weight for size checks and airborne impacts excludes bracing.
  mass(u) { return FO.flags.coherence ? FO.bodyOf(u.def).mass : u.def.mass; },
  tag(kind, id, list) { (kind === 'tile' ? KW.tile : KW.status)[id] = list; (kind === 'tile' ? tileHas : statusHas)[id] = new Set(list); },
  is(u, k) {
    if (!u || !u.alive && k !== 'kill') return false;
    for (const s of u.st) { const h = statusHas[s.id]; if (h && h.has(k)) return true; }
    const d = u.def;
    switch (k) {
      case 'down': return !!u.stunned && !u.carried && !u.st.some(s => s.id === 'busy' || s.id === 'evobusy');
      case 'airborne': return !!(u.thrown || u.carried || u.evoFly || (u.z || 0) > 4 || d.flying);
      case 'flying': return !!d.flying;
      case 'hidden': return !!(u.under || u.unseen || (FO.react && FO.react.cloudAt(u.x, u.y)));
      case 'wet': return !!u.wet;
      case 'oil': return !!u.oiled;
      case 'metal': return !!d.metal;
      case 'undead': return !!d.undead;
      case 'stone': return !!d.stone || d.traits.some(t => t.id === 'clay' || t.id === 'kw-stone');
      case 'big': return sizeR(u) >= 20;
      case 'small': return sizeR(u) <= 10;
      case 'heavy': return FO.kw.mass(u) * (u.size || 1) >= 4;
      case 'light': return FO.kw.mass(u) * (u.size || 1) <= 1.8;
      case 'backline': return BACK.has(FO.roleOf(d)) || d.ai === 'engine';
      case 'charging': return FO.flags.coherence ? FO.isCharging(u) :
        !!u.moving && d.traits.some(t => RUSH.test(t.id)) && Math.hypot(u.vx || 0, u.vy || 0) > d.speed * 0.6;
      case 'crowded': return crowdOf(u, 34) >= 2;
      case 'alone': return crowdOf(u, 90) === 0;
      case 'outnumbered': return odds(u, 90) > 0;
      case 'last-stand': return u.hp < u.maxHp * 0.35;
      case 'fire': case 'cold': case 'poison': case 'held': case 'afraid': case 'rallied': case 'hexed': case 'exposed': case 'bleed': case 'shield':
        return false;      // (only statuses carry these; checked above)
      default: return FO.kw.on(u.x, u.y, k);      // standing in it counts: in mud, in water, on ice
    }
  },
  cmp(a, b, k) { return k === 'bigger-than' ? sizeR(b) > sizeR(a) * 1.25 : k === 'smaller-than' ? sizeR(b) * 1.25 < sizeR(a) : false; },
  on(x, y, k) {
    const td = world.terrainAt(x, y), h = td && tileHas[td.id];
    if (h && h.has(k)) return true;
    if (k === 'fire' && world.fire) { const i = world.tileIndex(x, y); return i >= 0 && world.fire[i] > 0; }
    return false;
  },
  by(o, k) {
    switch (k) {
      case 'shot': return !!o.shot;
      case 'blow': return !!o.direct && !o.shot;
      case 'blast': return !!o.blast;
      case 'fall': return !!o.fall;
      case 'tick': return !!o.quiet;
      default: return o.el === k;
    }
  },
  near(x, y, R, fn) { world.forNear(x, y, R + FO.maxR, o => { if (o.alive && Math.hypot(o.x - x, o.y - y) <= R + o.def.r) fn(o); }); },
  trail(x, y, kind, src, life) { trails.push({ x, y, kind, src, side: src ? src.side : null, t: world.time, life: life || 4 }); },
  tileTo(x, y, id) {      // turn the ground here into another terrain, if it is open ground
    const i = world.tileIndex(x, y); if (i < 0) return false;
    const td = FO.terrain[world.tiles[i]], to = FO.terrainById[id]; if (!to || (td && (td.solid || td.id === id || td.id === 'water' && id !== 'ice' || td.id === 'lava'))) return false;
    world.setTile(i, to.index); world.commitTiles(); return true;
  },
};

/* ---------- shared statuses ---------- */
FO.defineStatus('exposed', { name: 'Lit up', color: 'rgba(255,200,80,.28)', tick(u, s, dt) { if (FO.chance(dt * 3)) fx.dots(u.x, u.y - u.def.r, '#ffd34d', 1, 30, 1.8); } });
FO.defineStatus('pinned', { name: 'Pinned', color: 'rgba(160,60,60,.3)', speedMul: 0,
  tick(u, s, dt) { u.kx = 0; u.ky = 0; FO.damage(u, 3 * dt, s.src, { pure: true, quiet: true, kind: 'bleed' }); } });
FO.defineStatus('glued', { name: 'Glued', color: 'rgba(200,236,160,.3)', speedMul: 0.45 });
FO.defineStatus('shielded', { name: 'Shielded', color: 'rgba(200,210,255,.12)',
  onDamaged(u, amount, src, o) { return (o.shot || o.blast) && !o.pure ? amount * 0.5 : amount; } });
FO.defineStatus('warded', { name: 'Warded', color: 'rgba(255,240,180,.12)',
  onDamaged(u, amount, src, o) { return o.el === 'fire' || o.el === 'poison' || o.kind === 'burn' ? amount * 0.5 : amount; } });
const WARD = new Set(['burn', 'poison', 'hexed', 'cursed', 'spiral', 'blurry', 'jitters']);
const apply0 = FO.applyStatus;
FO.applyStatus = function (u, id, dur, src) {
  if (u && WARD.has(id) && u.st && u.st.some(s => s.id === 'warded')) return;
  return apply0(u, id, dur, src);
};
// Lit-up enemies are the ones shooters go for first (tactics.pickTarget asks FO.preyPull how much closer a target feels).
const pull0 = FO.preyPull;
FO.preyPull = (u, o) => pull0(u, o) + (o.st.length && (u.def.attack.range || 0) >= 40 && FO.hasStatus(o, 'exposed') ? 200 : 0);

/* ---------- what is left on the ground ---------- */
let trails = [], acc = 0;
FO.on('start', () => { trails = []; acc = 0; });
FO.on('reset', () => { trails = []; });
FO.kwTick = function (dt) {
  if (!trails.length || world.mode !== 'running') return;
  acc += dt; if (acc < 0.2) return; acc = 0;
  const now = world.time;
  trails = trails.filter(g => now - g.t < g.life);
  for (const g of trails) {
    if (g.kind === 'fire') {
      if (FO.chance(0.3)) fx.dots(g.x, g.y, FO.chance(0.5) ? '#ff9b2e' : '#ffd34d', 1, 40, 2);
      FO.kw.near(g.x, g.y, 9, o => { if (o.side !== g.side && !o.def.flying && !o.carried) FO.applyStatus(o, 'burn', 1.5, g.src && g.src.alive ? g.src : null); });
    } else if (g.kind === 'glue') {
      FO.kw.near(g.x, g.y, 10, o => { if (o.side !== g.side && !o.def.flying && !o.carried) FO.applyStatus(o, 'glued', 0.5, null); });
    } else if (g.kind === 'mine' && !g.gone) {
      let hit = false; FO.kw.near(g.x, g.y, 9, o => { if (o.side !== g.side && !o.def.flying && !o.carried) hit = true; });
      if (hit) { g.gone = true; g.life = 0; fx.glyph(g.x, g.y, '💥', 22, 0.4); FO.explode(g.x, g.y, 36, 60, g.src && g.src.alive ? g.src : null, g.side, { knock: 200, look: 'dirt', gentle: true }); FO.kw.near(g.x, g.y, 34, o => { if (o.side !== g.side) FO.applyStatus(o, 'stun', 0.8, null); }); }
    }
  }
};
FO.kwTrails = () => trails;      // (the renderer draws them)
})();
