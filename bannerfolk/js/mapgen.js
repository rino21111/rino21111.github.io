/* =====================================================================
   BANNERFOLK · map generator
   A seed in, a battlefield out. Every seed gives a different map, and the
   same seed always gives the same one.

   How it works, in passes (each pass draws its dice from its own stream,
   salted from the seed, the way Minecraft salts its structure placement,
   so changing one pass doesn't reshuffle the others):

     1  CLIMATE   The map is a window onto a larger world. Temperature,
                  moisture and "strangeness" vary across it as slow noise
                  (sometimes with a deliberate drift, so a map sits on the
                  edge between two biomes). Each tile's biome is the one
                  whose climate is nearest, as in Minecraft's multi-noise
                  biomes; a majority filter then tidies the borders.
     2  LAYOUT    One of a dozen layouts (a river crossing, a hill to take,
                  a ridge with passes, a valley, an old wall...) bends the
                  terrain the way a designer would, on top of the noise.
     3  ELEVATION Domain-warped fractal noise (Quilez), plus the layout,
                  ranked so the share of hills, cliffs and water is exactly
                  what the biome asks for (Red Blob Games' trick for
                  controlling the distribution).
     4  WATER     Rivers follow the valleys (a least-cost path through the
                  height map), lakes fill the lowest ground. What the water
                  is depends on the biome: ice in the cold, lava on a
                  volcano, poison bog in the blight, a dry gully in the
                  desert.
     5  SURFACE   Per-biome surface rules turn noise into woods, thickets,
                  tall grass, snow, mud and rock.
     6  BUILT     Buildings drawn on blueprints (walls round rooms, doors,
                  windows, round towers, palisades) and stamped on, turned
                  to face the field: a castle, a town, a farmstead, a
                  monastery, a temple, watchtowers, war camps and smaller
                  ones, placed by suitability and biome, some in mirrored
                  pairs so neither side gets the only fort. Ruins are
                  knocked about by a decay pass.
     7  ROADS     Least-cost paths join the buildings and the two ends of
                  the field, bridging water where it is narrow.
     8  REPAIR    Both deployment areas are kept clear enough to stand in,
                  and every walkable tile is joined to every other (a path
                  is cut where it isn't, as in Brogue).
     9  SEARCH    Several candidates are made and scored on how open the
                  middle is, how many routes cross it, how fair the two
                  sides are and how varied the ground is; the best one is
                  kept (search-based generation, after Togelius et al.).

   The way in:
     FO.mapgen.make(seed, opts)   -> map   (opts: cols, rows, keep, biome, layout, struct: one building to put in, for the lab)
         keep: [{ c0, r0, c1, r1, solid: 0.1, clear: true }]   areas fighters must be able to stand in, in tiles
               (solid: the most of it that may block; clear: nothing at all that blocks, burns, sinks or hurts)
     FO.mapgen.apply(map)         paints it onto the field (which must already be the map's size)
     FO.mapgen.code(seed) / parse(text)    'K7Q2-M9X' and back; any other text is hashed, so 'dragon' is a seed too
     FO.mapgen.randomSeed()
     FO.mapgen.BIOMES / LAYOUTS
   A map: { seed, code, name, desc, biome, layout, tiles (Uint8Array), ground, props: [[id, col, row]], stats }
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO;

/* ---------- seeds and dice ---------- */
function mix32(a, b) {
  let h = (a ^ Math.imul(b | 0, 0x9E3779B1)) | 0;
  h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B); h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35); h ^= h >>> 16;
  return h >>> 0;
}
function rng(seed) {
  let s = seed | 0;
  const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.range = (a, b) => a + (b - a) * r();
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.pick = a => a[Math.floor(r() * a.length)];
  r.chance = p => r() < p;
  r.weigh = (items, w) => { let tot = 0; for (const it of items) tot += Math.max(0, w(it)); let x = r() * tot; for (const it of items) { x -= Math.max(0, w(it)); if (x < 0) return it; } return items[items.length - 1]; };
  r.shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  return r;
}
// Seeds are shown as seven letters and digits (Crockford's base 32: no I, L, O or U to misread), e.g. K7Q2-M9X.
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function code(seed) { let s = seed >>> 0, out = ''; for (let i = 0; i < 7; i++) { out = ABC[s % 32] + out; s = Math.floor(s / 32); } return out.slice(0, 4) + '-' + out.slice(4); }
function parse(text) {
  const raw = String(text == null ? '' : text).trim();
  const s = raw.toUpperCase().replace(/[\s-]/g, '').replace(/[IL]/g, '1').replace(/O/g, '0');
  if (/^[0-9A-HJKMNP-TV-Z]{7}$/.test(s)) { let v = 0; for (const ch of s) v = v * 32 + ABC.indexOf(ch); if (v < 4294967296) return v >>> 0; }
  let h = 0x811C9DC5; const t = raw.toLowerCase();                 // anything else is a word, and words are seeds too
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
function randomSeed() {
  try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0]; } catch (e) { return (Math.random() * 4294967296) >>> 0; }
}

/* ---------- noise ---------- */
// 2D simplex noise, about -1..1, from a shuffled table.
const GX = new Float32Array(16), GY = new Float32Array(16);
for (let k = 0; k < 16; k++) { GX[k] = Math.cos((k + 0.5) * Math.PI / 8); GY[k] = Math.sin((k + 0.5) * Math.PI / 8); }
const F2 = 0.5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6;
function simplex(seed) {
  const r = rng(seed), p = new Uint8Array(512), q = new Uint8Array(256);
  for (let i = 0; i < 256; i++) q[i] = i;
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = q[i]; q[i] = q[j]; q[j] = t; }
  for (let i = 0; i < 512; i++) p[i] = q[i & 255];
  return function (x, y) {
    const s = (x + y) * F2, i = Math.floor(x + s), j = Math.floor(y + s), t = (i + j) * G2;
    const x0 = x - (i - t), y0 = y - (j - t), i1 = x0 > y0 ? 1 : 0, j1 = 1 - i1;
    const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2, ii = i & 255, jj = j & 255;
    let n = 0, a;
    a = 0.5 - x0 * x0 - y0 * y0; if (a > 0) { const g = p[ii + p[jj]] & 15; a *= a; n += a * a * (GX[g] * x0 + GY[g] * y0); }
    a = 0.5 - x1 * x1 - y1 * y1; if (a > 0) { const g = p[ii + i1 + p[jj + j1]] & 15; a *= a; n += a * a * (GX[g] * x1 + GY[g] * y1); }
    a = 0.5 - x2 * x2 - y2 * y2; if (a > 0) { const g = p[ii + 1 + p[jj + 1]] & 15; a *= a; n += a * a * (GX[g] * x2 + GY[g] * y2); }
    return 70 * n;
  };
}
// fractal noise: octaves at double the frequency and half the strength, each turned a little so their grids don't line up
function fbm(n, x, y, oct) {
  let sum = 0, amp = 1, norm = 0, f = 1;
  for (let o = 0; o < oct; o++) {
    sum += amp * n(x * f + o * 17.31, y * f - o * 9.17); norm += amp;
    const nx = 0.8 * x - 0.6 * y; y = 0.6 * x + 0.8 * y; x = nx;
    amp *= 0.5; f *= 2;
  }
  return sum / norm;
}
// every value replaced by its rank, 0..1: then "the top 10%" is exactly 10% of the tiles
// (a counting sort into fine bins: ties within a bin go by position, which is close enough and much quicker than sorting)
function rank(a) {
  const n = a.length, B = 1 << 15, cnt = new Uint32Array(B + 1), out = new Float32Array(n);
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < n; i++) { const v = a[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
  const k = hi > lo ? (B - 1) / (hi - lo) : 0, bin = new Uint16Array(n);
  for (let i = 0; i < n; i++) { const b = ((a[i] - lo) * k) | 0; bin[i] = b; cnt[b + 1]++; }
  for (let b = 1; b <= B; b++) cnt[b] += cnt[b - 1];
  const d = n > 1 ? 1 / (n - 1) : 0;
  for (let i = 0; i < n; i++) out[i] = cnt[bin[i]]++ * d;
  return out;
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- terrain by name ---------- */
let TI = null;
function terr() {
  if (TI && TI.n === FO.terrain.length) return TI;
  TI = { n: FO.terrain.length };
  for (const t of FO.terrain) if (t) TI[t.id] = t.index;
  TI.solid = new Uint8Array(256); TI.slow = new Float32Array(256).fill(1);
  for (const t of FO.terrain) if (t) { if (t.solid || t.ledge) TI.solid[t.index] = 1; TI.slow[t.index] = t.speedMul || 1; }    // (the generator keeps every place reachable without climbing a cliff)
  TI.slow[0] = 1;
  return TI;
}

/* ---------- biomes ----------
   t, m, x: where the biome sits in climate space (temperature, moisture, strangeness), 0..1.
   w: how often a map is mostly this biome. settle: how built-up it tends to be.
   The rest are shares of the ground: hill, cliff (rock faces), tree, thorn, grass (tall), snow, mud, rock (bare stone),
   pond (still water, or whatever passes for it), oil. crag: how readily its high ground turns to cliffs.
   liquid: what its ponds, lakes and rivers are. shore: what fringes them. */
const BIOMES = [
  { id: 'meadow', name: 'Meadow', adj: 'green', t: 0.55, m: 0.45, x: 0, w: 12, settle: 0.65, hill: 0.10, cliff: 0, tree: 0.12, thorn: 0.025, grass: 0.10, snow: 0, mud: 0.02, rock: 0, pond: 0.025, crag: 0.2, liquid: 'water', shore: 'mud',
    words: ['Clover', 'Lark', 'Green', 'Bright', 'Daisy', 'Hay', 'Fair', 'Bell', 'Merry', 'Linden'] },
  { id: 'forest', name: 'Forest', adj: 'wooded', t: 0.55, m: 0.72, x: 0, w: 10, settle: 0.35, hill: 0.08, cliff: 0, tree: 0.33, thorn: 0.06, grass: 0.04, snow: 0, mud: 0.02, rock: 0, pond: 0.03, crag: 0.1, liquid: 'water', shore: 'mud', clear: true,
    words: ['Oak', 'Elder', 'Wolf', 'Shade', 'Fern', 'Ash', 'Holly', 'Bramble', 'Owl', 'Thorn'] },
  { id: 'autumn', name: 'Autumn wood', adj: 'autumn', t: 0.38, m: 0.6, x: 0, w: 8, settle: 0.5, hill: 0.10, cliff: 0, tree: 0.30, thorn: 0.04, grass: 0.09, snow: 0, mud: 0.03, rock: 0, pond: 0.02, crag: 0.3, liquid: 'water', shore: 'mud', clear: true,
    words: ['Russet', 'Amber', 'Copper', 'Hollow', 'Fallow', 'Rowan', 'Hazel', 'Maple', 'Harvest', 'Tawny'] },
  { id: 'marsh', name: 'Marsh', adj: 'marshy', t: 0.62, m: 0.97, x: 0, w: 8, settle: 0.25, hill: 0.03, cliff: 0, tree: 0.07, thorn: 0.02, grass: 0.20, snow: 0, mud: 0.10, rock: 0, pond: 0.15, crag: 0, liquid: 'water', shore: 'grass',
    words: ['Reed', 'Mire', 'Heron', 'Sedge', 'Fen', 'Moss', 'Eel', 'Willow', 'Rush', 'Frog'] },
  { id: 'moor', name: 'Moor', adj: 'windswept', t: 0.30, m: 0.36, x: 0, w: 8, settle: 0.3, hill: 0.15, cliff: 0.025, tree: 0.03, thorn: 0.09, grass: 0.24, snow: 0, mud: 0.03, rock: 0.025, pond: 0.03, crag: 0.8, liquid: 'water', shore: 'mud',
    words: ['Heather', 'Grey', 'Crow', 'Gorse', 'Bleak', 'High', 'Wind', 'Stone', 'Raven', 'Cairn'] },
  { id: 'tundra', name: 'Tundra', adj: 'frozen', t: 0.05, m: 0.4, x: 0, w: 8, settle: 0.2, hill: 0.10, cliff: 0.025, tree: 0.03, thorn: 0, grass: 0.04, snow: 0.3, mud: 0, rock: 0.03, pond: 0.05, crag: 0.7, liquid: 'ice', shore: 'snow',
    words: ['Frost', 'White', 'Rime', 'Winter', 'Snow', 'Ice', 'Pale', 'Hail', 'Glacier', 'Sleet'] },
  { id: 'taiga', name: 'Pine forest', adj: 'snowbound', t: 0.18, m: 0.72, x: 0, w: 7, settle: 0.3, hill: 0.10, cliff: 0.01, tree: 0.30, thorn: 0.02, grass: 0.02, snow: 0.2, mud: 0, rock: 0.01, pond: 0.03, crag: 0.5, liquid: 'ice', shore: 'snow',
    words: ['Pine', 'Fir', 'Elk', 'Bear', 'Spruce', 'Larch', 'Lynx', 'Black', 'Howl', 'Timber'] },
  { id: 'steppe', name: 'Steppe', adj: 'dry', t: 0.75, m: 0.24, x: 0, w: 8, settle: 0.5, hill: 0.07, cliff: 0.005, tree: 0.04, thorn: 0.03, grass: 0.28, snow: 0, mud: 0.03, rock: 0.01, pond: 0.012, crag: 0.4, liquid: 'water', shore: 'mud',
    words: ['Gold', 'Wind', 'Dust', 'Long', 'Hawk', 'Barley', 'Dry', 'Far', 'Horse', 'Amber'] },
  { id: 'desert', name: 'Desert', adj: 'sunbaked', t: 0.96, m: 0.05, x: 0, w: 8, settle: 0.3, hill: 0.10, cliff: 0.045, tree: 0.012, thorn: 0.022, grass: 0.015, snow: 0, mud: 0, rock: 0.04, pond: 0.02, crag: 0.95, liquid: 'pit', shore: null, oil: 0.008,
    words: ['Sun', 'Red', 'Bone', 'Salt', 'Dune', 'Scorch', 'Mirage', 'Ochre', 'Jackal', 'Thirst'] },
  { id: 'volcanic', name: 'Volcanic waste', adj: 'smouldering', t: 0.85, m: 0.32, x: 1, w: 6, settle: 0.25, hill: 0.07, cliff: 0.04, tree: 0.015, thorn: 0.01, grass: 0.01, snow: 0, mud: 0, rock: 0.07, pond: 0.035, crag: 1, liquid: 'lava', shore: 'rock',
    words: ['Ash', 'Cinder', 'Ember', 'Brimstone', 'Smoke', 'Char', 'Black', 'Slag', 'Sulphur', 'Furnace'] },
  { id: 'blight', name: 'Blighted fen', adj: 'blighted', t: 0.45, m: 0.82, x: 1, w: 6, settle: 0.3, hill: 0.05, cliff: 0.005, tree: 0.10, thorn: 0.09, grass: 0.05, snow: 0, mud: 0.03, rock: 0.01, pond: 0.06, crag: 0.3, liquid: 'bog', shore: 'mud', oil: 0.02,
    words: ['Rot', 'Gloom', 'Wither', 'Blight', 'Murk', 'Bane', 'Grim', 'Hag', 'Canker', 'Mourn'] },
];
const BIO = {}; BIOMES.forEach((b, i) => { b.index = i; BIO[b.id] = b; });

/* ---------- layouts ----------
   The shape of the fight, laid over the noise. likes: biomes it suits (weight), or '*' for any. */
const LAYOUTS = [
  { id: 'open', name: 'Open ground', w: 5, likes: '*', ends: ['field', ' Plain', ' Fields', 'lea', ' Flats'] },
  { id: 'hill', name: 'Hilltop', w: 8, likes: '*', ends: [' Hill', 'knoll', ' Tor', ' Rise', 'top'] },
  { id: 'twin', name: 'Twin hills', w: 6, likes: '*', ends: [' Twins', ' Brothers', ' Pikes', ' Knolls'] },
  { id: 'ridge', name: 'Ridge', w: 7, likes: { moor: 2, tundra: 2, desert: 2, volcanic: 2, steppe: 1.2, taiga: 1, meadow: 0.8, autumn: 1, forest: 0.6, blight: 0.6, marsh: 0.2 }, ends: ['edge', ' Ridge', 'scar', ' Spine', 'crag'] },
  { id: 'valley', name: 'Valley', w: 7, likes: { moor: 2, tundra: 1.5, desert: 1.5, volcanic: 1.5, taiga: 1.2, steppe: 1, meadow: 1, autumn: 1, forest: 0.8, blight: 0.6, marsh: 0.3 }, ends: ['dale', ' Vale', ' Gap', 'dell', ' Pass'] },
  { id: 'river', name: 'River crossing', w: 11, likes: '*', ends: ['ford', 'water', ' Bridge', ' Crossing', 'brook', 'burn'] },
  { id: 'lake', name: 'Lakeside', w: 7, likes: { marsh: 1.5, tundra: 1.3, taiga: 1.3, meadow: 1, forest: 1, autumn: 1, moor: 1, steppe: 0.6, volcanic: 0.8, blight: 1, desert: 0.3 }, ends: ['mere', 'tarn', ' Lake', 'pool', 'water'] },
  { id: 'woods', name: 'Woodland', w: 7, likes: { forest: 2, autumn: 2, taiga: 2, blight: 1, meadow: 1, marsh: 0.6, moor: 0.3, steppe: 0.3, tundra: 0.1, desert: 0, volcanic: 0 }, ends: ['wood', 'holt', ' Forest', 'grove', 'shaw'] },
  { id: 'village', name: 'Village', w: 8, likes: { meadow: 2, steppe: 1.6, autumn: 1.6, moor: 1, forest: 0.8, taiga: 0.8, desert: 0.9, tundra: 0.5, marsh: 0.5, blight: 0.6, volcanic: 0.2 }, ends: ['ton', 'stead', 'by', 'wick', ' Cross', 'ham'] },
  { id: 'castle', name: 'Castle', w: 6, likes: { meadow: 2, moor: 2, autumn: 1.6, steppe: 1.4, tundra: 1.2, forest: 1, taiga: 1, desert: 1, blight: 1.2, volcanic: 0.8, marsh: 0.4 }, ends: [' Castle', 'hold', ' Keep', 'burgh', ' Towers', 'gard'] },
  { id: 'wall', name: 'Old wall', w: 6, likes: '*', ends: [' Wall', 'gate', ' Rampart', ' Bulwark', ' Dyke'] },
  { id: 'wetland', name: 'Wetland', w: 5, likes: { marsh: 3, blight: 2, meadow: 0.5, forest: 0.4, autumn: 0.4, tundra: 0, taiga: 0, moor: 0.3, steppe: 0, desert: 0, volcanic: 0.4 }, ends: [' Isles', 'marsh', ' Flats', 'holm', 'mire'] },
  { id: 'gorge', name: 'Gully', w: 5, likes: { desert: 2.5, volcanic: 2, steppe: 1.5, moor: 1.2, tundra: 1, taiga: 0.5, meadow: 0.4, autumn: 0.4, forest: 0.2, blight: 0.5, marsh: 0 }, ends: [' Gorge', ' Chasm', 'cleft', ' Rift', ' Gully'] },
];
const LAY = {}; LAYOUTS.forEach(l => { LAY[l.id] = l; });
const likes = (l, b) => l.likes === '*' ? 1 : (l.likes[b.id] || 0);

/* ---------- the field the passes work on ---------- */
function makeCtx(plan, cand) {
  const W = plan.W, H = plan.H, N = W * H, T = terr();
  const ctx = {
    plan, cand, W, H, N, T, b: plan.biome,
    R: salt => rng(mix32(mix32(plan.seed, cand + 1), salt)),
    noise: salt => simplex(mix32(mix32(plan.seed, cand + 101), salt)),
    tiles: new Uint8Array(N),
    lock: new Uint8Array(N),                  // 1: part of a building (later passes leave it alone)
    liquid: new Uint8Array(N),                // 1: river, lake or pond
    river: new Uint8Array(N),                 // 1: the river (a subset of liquid)
    biome: plan.biomeAt,                      // index into BIOMES, per tile
    props: [], built: [], labels: [], hub: null, reserved: [], anchors: [], notes: { crossings: 0, gates: 0, passes: 0 },
  };
  ctx.at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? -1 : ctx.tiles[y * W + x];
  ctx.inb = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  ctx.bio = i => BIOMES[ctx.biome[i]];
  ctx.put = (x, y, id, lock) => { if (!ctx.inb(x, y)) return; const i = y * W + x; ctx.tiles[i] = typeof id === 'string' ? (id === 'ground' ? 0 : T[id]) : id; if (lock) ctx.lock[i] = 1; };
  ctx.field = fn => { const a = new Float32Array(N); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) a[i] = fn(x, y, i); return a; };
  return ctx;
}

/* ---------- 1. climate: which biome each tile is ---------- */
function climate(plan) {
  const { W, H, seed } = plan, N = W * H, r = rng(mix32(seed, 11)), b0 = plan.biome;
  const nT = simplex(mix32(seed, 12)), nM = simplex(mix32(seed, 13)), nX = simplex(mix32(seed, 14)), nJ = simplex(mix32(seed, 15));
  const C = [b0.t + r.range(-0.04, 0.04), b0.m + r.range(-0.04, 0.04), b0.x];
  // sometimes the map is on the way to a neighbouring biome: the climate drifts toward it across the field
  let drift = null;
  if (r.chance(0.42)) {
    const near = BIOMES.filter(b => b !== b0 && (b.x === b0.x || b0.x === 1) && Math.hypot(b.t - b0.t, b.m - b0.m) < 0.45);
    if (near.length) {
      const nb = r.pick(near), a = r() * Math.PI * 2, k = r.range(0.95, 1.5);
      drift = { to: nb, dx: Math.cos(a), dy: Math.sin(a), d: [(nb.t - C[0]) * k, (nb.m - C[1]) * k, (nb.x - C[2]) * k] };
    }
  }
  plan.drift = drift && drift.to;
  const LC = 110, ox = r.range(-500, 500), oy = r.range(-500, 500), amp = 0.13;
  const t0 = fbm(nT, ox, oy, 3), m0 = fbm(nM, ox, oy, 3), x0 = fbm(nX, ox, oy, 3);
  const at = new Uint8Array(N);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const px = ox + x / LC, py = oy + y / LC, jx = fbm(nJ, x / 9, y / 9, 2) * 0.035;
    let T = C[0] + amp * (fbm(nT, px, py, 3) - t0) + jx, M = C[1] + amp * (fbm(nM, px, py, 3) - m0) - jx, X = C[2] + (C[2] ? 0.7 : 0.2) * (fbm(nX, px, py, 3) - x0);
    if (drift) { const s = clamp(((x - W / 2) * drift.dx + (y - H / 2) * drift.dy) / (Math.max(W, H) * 0.5), -1, 1), u = smooth(-0.15, 1, s); T += drift.d[0] * u; M += drift.d[1] * u; X += drift.d[2] * u; }
    let best = 0, bd = 1e9;
    for (let k = 0; k < BIOMES.length; k++) { const b = BIOMES[k], d = (b.t - T) ** 2 + (b.m - M) ** 2 + 2.2 * (b.x - X) ** 2; if (d < bd) { bd = d; best = k; } }
    at[i] = best;
  }
  // a majority filter rounds off the borders, then any biome holding less than a twentieth of the field joins its neighbours
  for (let pass = 0; pass < 3; pass++) {
    const next = at.slice(), cnt = new Uint16Array(BIOMES.length);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      cnt.fill(0);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = clamp(x + dx, 0, W - 1), yy = clamp(y + dy, 0, H - 1); cnt[at[yy * W + xx]]++; }
      let m = at[y * W + x]; for (let k = 0; k < cnt.length; k++) if (cnt[k] > cnt[m]) m = k;
      next[y * W + x] = m;
    }
    at.set(next);
  }
  const share = new Uint32Array(BIOMES.length); for (let i = 0; i < N; i++) share[at[i]]++;
  for (let k = 0; k < BIOMES.length; k++) if (share[k] && share[k] < N * 0.05) {
    for (let it = 0; it < 40; it++) {
      let left = 0;
      const next = at.slice();
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; if (at[i] !== k) continue;
        const nb = [x > 0 ? at[i - 1] : k, x < W - 1 ? at[i + 1] : k, y > 0 ? at[i - W] : k, y < H - 1 ? at[i + W] : k].filter(v => v !== k);
        if (nb.length) next[i] = nb[0]; else left++;
      }
      at.set(next); if (!left) break;
    }
  }
  plan.biomeAt = at;
  const tally = new Uint32Array(BIOMES.length); for (let i = 0; i < N; i++) tally[at[i]]++;
  plan.mix = BIOMES.map((b, k) => [b, tally[k] / N]).filter(e => e[1] > 0).sort((p, q) => q[1] - p[1]);
  plan.main = plan.mix[0][0];
}

/* ---------- 2–3. layout and elevation ---------- */
function layoutMask(ctx) {
  const { plan, W, H } = ctx, r = ctx.R(21), L = plan.layout.id, S = Math.max(W, H);
  const g = (x, y, cx, cy, s) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s * s));
  const m = { fn: () => 0, notes: {} };
  if (L === 'hill') {
    const cx = W * r.range(0.45, 0.55), cy = H * r.range(0.35, 0.65), s = S * r.range(0.11, 0.14);
    m.fn = (x, y) => 1.5 * g(x, y, cx, cy, s); m.peaks = [[cx, cy]];
  } else if (L === 'twin') {
    const cy = H * r.range(0.3, 0.7), cx = W * r.range(0.24, 0.32), s = S * r.range(0.08, 0.1);
    m.fn = (x, y) => 1.3 * (g(x, y, cx, cy, s) + g(x, y, W - 1 - cx, H - 1 - cy, s)); m.peaks = [[cx, cy], [W - 1 - cx, H - 1 - cy]];
  } else if (L === 'ridge') {
    const ph = r() * 6.28, amp = W * r.range(0.03, 0.07), wd = S * r.range(0.035, 0.05), n = r.int(2, 3), gaps = [];
    for (let k = 0; k < n; k++) gaps.push(H * ((k + 0.5) / n + r.range(-0.08, 0.08)));
    m.fn = (x, y) => { const cx = W / 2 + amp * Math.sin(ph + y / H * 5); let v = 1.6 * Math.exp(-((x - cx) ** 2) / (2 * wd * wd)); for (const gy of gaps) v *= 1 - 0.9 * Math.exp(-((y - gy) ** 2) / (2 * (H * 0.05) ** 2)); return v; };
    m.gaps = gaps; m.ridge = true;
  } else if (L === 'valley') {
    const w0 = r.range(0.2, 0.3), w1 = r.range(0.2, 0.3);
    m.fn = (x, y) => 1.4 * (smooth(w0, 0, y / H) + smooth(1 - w1, 1, y / H));
    m.valley = true;
  } else if (L === 'lake') {
    const side = r.pick([-1, 0, 1]), cx = W * r.range(0.42, 0.58), cy = side ? (side < 0 ? H * r.range(0.12, 0.22) : H * r.range(0.78, 0.88)) : H * r.range(0.4, 0.6), s = S * r.range(0.08, 0.11);
    m.fn = (x, y) => -1.8 * g(x, y, cx, cy, s * (side ? 1.25 : 1)); m.lake = [cx, cy, side];
  } else if (L === 'woods' || L === 'village' || L === 'castle' || L === 'open' || L === 'wall') {
    m.fn = () => 0;
  }
  return m;
}
function elevation(ctx) {
  const { W, H, b, plan } = ctx, nE = ctx.noise(31), nQ1 = ctx.noise(32), nQ2 = ctx.noise(33), nR = ctx.noise(34);
  // (long wavelengths and few octaves: a few broad hills rather than many small ones)
  const lam = 30 * (plan.layout.id === 'open' ? 1.3 : 1), mask = ctx.mask = layoutMask(ctx), rug = plan.main.crag;
  ctx.rawE = ctx.field((x, y) => {
    const px = x / lam, py = y / lam, qx = fbm(nQ1, px * 0.5, py * 0.5, 2), qy = fbm(nQ2, px * 0.5 + 5.2, py * 0.5 + 1.3, 2);
    let e = fbm(nE, px + 1.2 * qx, py + 1.2 * qy, 3);
    if (rug > 0.5) e = e * (1 - 0.3 * rug) + 0.3 * rug * (0.6 - Math.abs(fbm(nR, px * 0.7, py * 0.7, 2)) * 1.6);   // crags: ridged noise
    return e * 0.9 + mask.fn(x, y) * 0.45;
  });
}

/* ---------- 4. water ---------- */
// a least-cost path over the grid: starts -> the first tile goal() accepts. step(i, j, diagonal) is the cost of moving
// from i into j (Infinity: can't). heur(j) must not overestimate.
function search(ctx, starts, goal, step, heur, diag) {
  const { W, H, N } = ctx, g = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), done = new Uint8Array(N);
  const hp = [], hk = [];
  const push = (i, k) => {
    let c = hp.length; hp.push(i); hk.push(k);
    while (c > 0) { const p = (c - 1) >> 1; if (hk[p] <= k) break; hp[c] = hp[p]; hk[c] = hk[p]; c = p; }
    hp[c] = i; hk[c] = k;
  };
  const pop = () => {
    const top = hp[0], li = hp.pop(), lk = hk.pop(), n = hp.length;
    if (n) {
      let c = 0;
      for (;;) { const l = 2 * c + 1, rr = l + 1; let m = -1, mk = lk; if (l < n && hk[l] < mk) { m = l; mk = hk[l]; } if (rr < n && hk[rr] < mk) { m = rr; mk = hk[rr]; } if (m < 0) break; hp[c] = hp[m]; hk[c] = hk[m]; c = m; }
      hp[c] = li; hk[c] = lk;
    }
    return top;
  };
  for (const s of starts) { if (g[s] === 0) continue; g[s] = 0; push(s, heur ? heur(s) : 0); }
  const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1], nd = diag ? 8 : 4;
  while (hp.length) {
    const i = pop(); if (done[i]) continue; done[i] = 1;
    if (goal(i)) { const path = []; for (let k = i; k >= 0; k = from[k]) path.push(k); return path.reverse(); }
    const x = i % W, y = (i / W) | 0;
    for (let d = 0; d < nd; d++) {
      const nx = x + DX[d], ny = y + DY[d]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx; if (done[j]) continue;
      let c = step(i, j, d >= 4); if (!(c < Infinity)) continue;
      if (d >= 4) c *= 1.4142;
      const ng = g[i] + c; if (ng < g[j]) { g[j] = ng; from[j] = i; push(j, ng + (heur ? heur(j) : 0)); }
    }
  }
  return null;
}
// a smooth line through a path of tile indices: points about a quarter of a tile apart
function smoothPath(ctx, path, every) {
  const W = ctx.W, pts = [];
  for (let k = 0; k < path.length; k += every) pts.push([path[k] % W + 0.5, ((path[k] / W) | 0) + 0.5]);
  const last = path[path.length - 1]; pts.push([last % W + 0.5, ((last / W) | 0) + 0.5]);
  const out = [], P = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), n = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 4));
    for (let j = 0; j < n; j++) {
      const u = j / n, u2 = u * u, u3 = u2 * u;
      out.push([0.5 * (2 * p1[0] + (p2[0] - p0[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (3 * p1[0] - p0[0] - 3 * p2[0] + p3[0]) * u3),
                0.5 * (2 * p1[1] + (p2[1] - p0[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (3 * p1[1] - p0[1] - 3 * p2[1] + p3[1]) * u3)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
function disc(ctx, cx, cy, rad, fn) {
  for (let y = Math.floor(cy - rad); y <= Math.ceil(cy + rad); y++) for (let x = Math.floor(cx - rad); x <= Math.ceil(cx + rad); x++)
    if (ctx.inb(x, y) && (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= rad * rad) fn(x, y, y * ctx.W + x);
}
function water(ctx) {
  const { W, H, N, plan, rawE } = ctx, L = plan.layout.id, r = ctx.R(41), nW = ctx.noise(42);
  // a river (or a gully) runs from one long edge to the other, down the valleys, roughly across the middle of the field
  if (L === 'river' || L === 'gorge' || (L === 'valley' && r.chance(0.45)) || (L === 'wetland' && r.chance(0.5))) {
    let lo = Infinity, hi = -Infinity; for (let i = 0; i < N; i++) { if (rawE[i] < lo) lo = rawE[i]; if (rawE[i] > hi) hi = rawE[i]; }
    const span = hi - lo || 1, x0 = Math.round(W * r.range(0.4, 0.6)), mid = L === 'valley' ? null : W / 2;
    const along = L === 'valley';                                   // a valley's stream runs along it, end to end
    const starts = along ? [Math.round(H * r.range(0.4, 0.6)) * W] : [x0];
    // A river meanders: the path is drawn toward a winding line (two sine waves of different length) while still
    // preferring low ground, so it bends like a river rather than running straight down the field like a canal.
    const len = along ? W : H, wid = along ? H : W, A1 = wid * r.range(0.07, 0.12), A2 = wid * r.range(0.02, 0.05), P1 = len * r.range(0.7, 1.2), P2 = len * r.range(0.25, 0.4), f1 = r() * 6.28, f2 = r() * 6.28;
    const bend = s => A1 * Math.sin(6.2832 * s / P1 + f1) + A2 * Math.sin(6.2832 * s / P2 + f2), c0 = along ? H / 2 : x0, band = wid * 0.035;
    const path = search(ctx, starts, along ? (i => i % W === W - 1) : (i => i >= (H - 1) * W),
      (i, j) => {
        const x = j % W, y = (j / W) | 0, off = along ? y - (c0 + bend(x)) : x - (c0 + bend(y));
        let c = 1 + 4 * (rawE[j] - lo) / span + 1.5 * (fbm(nW, x / 11, y / 11, 2) + 1) + Math.min(12, (off / band) ** 2);
        if (mid != null) c += 6 * ((x - mid) / (W * 0.26)) ** 4;
        return c;
      },
      null, true);
    if (path) {
      const wide = plan.main.id === 'marsh' ? 1.6 : 1.15, base = (L === 'gorge' ? r.range(1.3, 1.9) : r.range(1.0, 1.7)) * wide, ph = r() * 6.28, nWd = ctx.noise(43);
      smoothPath(ctx, path, 4).forEach((p, k) => {
        const rad = base * (1 + 0.22 * Math.sin(k * 0.045 + ph) + 0.35 * fbm(nWd, p[0] / 9, p[1] / 9, 2));              // wider in pools, narrower in runs
        disc(ctx, p[0], p[1], rad, (x, y, i) => { ctx.liquid[i] = 1; ctx.river[i] = 1; });
      });
      ctx.riverKind = L === 'gorge' ? 'pit' : null;
    }
  }
  // lakes and ponds: the lowest ground, as much of it as the biome (and the layout) holds
  const E = ctx.E = rank(rawE);
  let still = plan.main.pond;
  if (L === 'lake') still += 0.07; if (L === 'wetland') still += 0.17; if (L === 'gorge' || L === 'river') still *= 0.5;
  if (plan.main.liquid === 'lava') still = Math.min(still, 0.03);
  for (let i = 0; i < N; i++) if (E[i] < still) ctx.liquid[i] = 1;
  // ponds of one or two tiles look like mistakes: drop them
  label(ctx, i => ctx.liquid[i] && !ctx.river[i], (ids, n) => { if (n < 8) for (const i of ids) ctx.liquid[i] = 0; });
}
// group tiles that pass test() into 4-connected pieces; fn(tiles, size) for each
function label(ctx, test, fn) {
  const { W, H, N } = ctx, seen = new Uint8Array(N), stack = [];
  for (let s = 0; s < N; s++) {
    if (seen[s] || !test(s)) continue;
    const ids = []; seen[s] = 1; stack.push(s);
    while (stack.length) {
      const i = stack.pop(); ids.push(i); const x = i % W, y = (i / W) | 0;
      if (x > 0 && !seen[i - 1] && test(i - 1)) { seen[i - 1] = 1; stack.push(i - 1); }
      if (x < W - 1 && !seen[i + 1] && test(i + 1)) { seen[i + 1] = 1; stack.push(i + 1); }
      if (y > 0 && !seen[i - W] && test(i - W)) { seen[i - W] = 1; stack.push(i - W); }
      if (y < H - 1 && !seen[i + W] && test(i + W)) { seen[i + W] = 1; stack.push(i + W); }
    }
    fn(ids, ids.length);
  }
}
// distance in steps from every tile to the nearest tile passing test()
function distanceTo(ctx, test) {
  const { W, H, N } = ctx, d = new Int16Array(N).fill(32000), q = new Int32Array(N); let qh = 0, qt = 0;
  for (let i = 0; i < N; i++) if (test(i)) { d[i] = 0; q[qt++] = i; }
  while (qh < qt) {
    const i = q[qh++], x = i % W, y = (i / W) | 0, nd = d[i] + 1;
    if (x > 0 && d[i - 1] > nd) { d[i - 1] = nd; q[qt++] = i - 1; }
    if (x < W - 1 && d[i + 1] > nd) { d[i + 1] = nd; q[qt++] = i + 1; }
    if (y > 0 && d[i - W] > nd) { d[i - W] = nd; q[qt++] = i - W; }
    if (y < H - 1 && d[i + W] > nd) { d[i + W] = nd; q[qt++] = i + W; }
  }
  return d;
}

/* ---------- 5. the surface ---------- */
function liquidFor(ctx, i) {
  const b = ctx.bio(i), T = ctx.T;
  if (ctx.river[i] && ctx.riverKind) return T[ctx.riverKind];
  if (ctx.river[i] && ctx.plan.riverLiquid && b.id === 'desert') return T[ctx.plan.riverLiquid];
  if (b.liquid === 'ice') return ctx.river[i] && ctx.plan.thaw && ctx.shoreD[i] > 1 ? T.water : T.ice;
  return T[b.liquid] || T.water;
}
function surface(ctx) {
  const { W, H, N, plan, T, E } = ctx, L = plan.layout.id;
  const nV = ctx.noise(51), nG = ctx.noise(52), nS = ctx.noise(53), nD = ctx.noise(54), nQ = ctx.noise(55);
  // vegetation, brush, snow and fine detail: four independent fields, ranked so their shares come out right
  // (long wavelengths and few octaves, so each kind of ground comes in a few broad patches)
  const V = rank(ctx.field((x, y) => { const qx = fbm(nQ, x / 40, y / 40, 2); return fbm(nV, x / 20 + qx, y / 20 - qx, 3); }));
  const G = rank(ctx.field((x, y) => fbm(nG, x / 15, y / 15, 2)));
  const S = rank(ctx.field((x, y) => fbm(nS, x / 17, y / 17, 2) + 0.25 * E[y * W + x]));
  const D = rank(ctx.field((x, y) => fbm(nD, x / 9, y / 9, 2)));               // patches: thickets, outcrops, clearings
  ctx.V = V; ctx.D = D;
  ctx.shoreD = distanceTo(ctx, i => ctx.liquid[i]);
  const mask = ctx.mask, woods = L === 'woods' ? 0.13 : 0, open = L === 'open';
  for (let i = 0; i < N; i++) {
    if (ctx.liquid[i]) { ctx.tiles[i] = liquidFor(ctx, i); continue; }
    const b = ctx.bio(i), x = i % W, y = (i / W) | 0, ac = plan.accent;
    let cliff = b.cliff, hill = b.hill, tree = Math.min(0.48, b.tree + woods * (b.tree > 0.05 ? 1 : 0.4));
    const thorn = ac.thorn ? b.thorn : 0, rock = ac.rock ? b.rock : 0, mud = ac.mud ? b.mud : 0, oil = ac.oil ? b.oil : 0;
    if (mask.ridge || mask.valley) { cliff += 0.04 * b.crag; hill += 0.05; }
    if (mask.peaks) { cliff = 0; hill += 0.04; }
    if (open) { tree *= 0.5; hill *= 0.6; cliff *= 0.5; }
    if (L === 'gorge') cliff += 0.015 * b.crag;
    const e = E[i];
    let t = 0;
    if (cliff > 0 && e > 1 - cliff && ctx.shoreD[i] > 1) t = T.cliff;
    else if (e > 1 - cliff - hill) t = T.hill;
    else if (V[i] > 1 - tree) t = b.clear && D[i] < 0.16 && V[i] < 1 - tree * 0.25 ? (G[i] > 0.6 ? T.grass : 0) : T.trees;
    else if (V[i] > 1 - tree - 2 * thorn && D[i] > 0.5) t = T.thorns;
    else if (rock && D[i] > 1 - rock * (e > 0.5 ? 1.6 : 0.6)) t = T.rock;
    else if (G[i] > 1 - b.grass) t = T.grass;
    else if (b.snow && S[i] > 1 - b.snow) t = T.snow;
    else if (mud && G[i] < mud * (ctx.shoreD[i] < 4 ? 2 : 0.7)) t = T.mud;
    else if (oil && D[i] > 1 - oil && V[i] < 0.4) t = T.oil;
    ctx.tiles[i] = t;
  }
  // the edges of water: mud banks, reeds, snow, or a crust of cooled rock round lava
  const fr = ctx.noise(56);
  for (let i = 0; i < N; i++) {
    if (ctx.liquid[i] || ctx.shoreD[i] !== 1) continue;
    const b = ctx.bio(i), x = i % W, y = (i / W) | 0, t = ctx.tiles[i];
    if (T.solid[t] || t === T.hill) continue;
    const lavaNear = b.liquid === 'lava' || ctx.tiles[nearLiquid(ctx, i)] === T.lava;
    if (lavaNear) { ctx.tiles[i] = T.rock; continue; }
    if (!b.shore) continue;
    if ((b.shore === 'mud' && !plan.accent.mud) || (b.shore === 'grass' && b.grass < 0.05)) continue;            // (a bank only of what this map has)
    if (fbm(fr, x / 10, y / 10, 2) > (b.shore === 'grass' ? -0.2 : 0)) ctx.tiles[i] = T[b.shore];
  }
  regionize(ctx);
}
// Make the ground read as a few broad features rather than a scatter. First a smoothing pass (each tile takes the kind
// most of its eight neighbours share, if five or more do: this rounds off ragged edges and fills notches); then any patch
// smaller than its kind's minimum melts into whatever surrounds it most (holes in a wood fill in, a speck of mud goes).
// Water, lava and the like are left as they are.
const MIN = { trees: 8, hill: 16, cliff: 6, grass: 12, snow: 14, mud: 10, rock: 10, thorns: 8, oil: 6, ground: 6 };
function regionize(ctx) {
  const { W, H, N, T } = ctx, fixed = i => ctx.liquid[i] || ctx.lock[i], cnt = new Uint8Array(256), seen = [];
  for (let p = 0; p < 2; p++) {
    const next = ctx.tiles.slice();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (fixed(i)) continue;
      seen.length = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const j = ny * W + nx; if (ctx.liquid[j]) continue; const k = ctx.tiles[j]; if (!cnt[k]) seen.push(k); cnt[k]++;
      }
      let best = ctx.tiles[i], bc = 0; for (const k of seen) { if (cnt[k] > bc) { bc = cnt[k]; best = k; } cnt[k] = 0; }
      if (bc >= 5 && best !== ctx.tiles[i]) next[i] = best;
    }
    ctx.tiles.set(next);
  }
  const minOf = k => { const id = k === 0 ? 'ground' : FO.terrain[k] && FO.terrain[k].id; return MIN[id] || 0; };
  for (let p = 0; p < 3; p++) {
    let changed = false;
    const lab = new Int32Array(N).fill(-1); let id = 0;
    for (let s = 0; s < N; s++) {
      if (lab[s] >= 0 || fixed(s)) continue;
      const k = ctx.tiles[s], ids = [s]; lab[s] = id;
      for (let q = 0; q < ids.length; q++) { const i = ids[q], x = i % W; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && lab[j] < 0 && !fixed(j) && ctx.tiles[j] === k) { lab[j] = id; ids.push(j); } }
      id++;
      if (ids.length >= minOf(k)) continue;
      // what surrounds it most (not counting water, lava, buildings)
      seen.length = 0;
      for (const i of ids) { const x = i % W; for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !fixed(j) && ctx.tiles[j] !== k) { const t = ctx.tiles[j]; if (!cnt[t]) seen.push(t); cnt[t]++; } }
      let best = -1, bc = 0; for (const t of seen) { if (cnt[t] > bc) { bc = cnt[t]; best = t; } cnt[t] = 0; }
      if (best < 0) continue;
      for (const i of ids) ctx.tiles[i] = best;
      changed = true;
    }
    if (!changed) break;
  }
}
function nearLiquid(ctx, i) {
  const { W, H } = ctx, x = i % W, y = (i / W) | 0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (ctx.inb(nx, ny) && ctx.liquid[ny * W + nx]) return ny * W + nx; }
  return i;
}
// a tile of one of the listed kinds standing alone becomes what surrounds it; a one-tile hole in them is filled
function tidy(ctx, ids, passes) {
  const { W, H, N, T } = ctx, set = new Uint8Array(256);
  for (const id of ids) set[id === null ? 0 : T[id]] = 1; set[0] = 1;
  for (let p = 0; p < passes; p++) {
    const next = ctx.tiles.slice(); let changed = false;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, t = ctx.tiles[i]; if (ctx.lock[i] || ctx.liquid[i] || !set[t]) continue;
      const nb = [ctx.at(x - 1, y), ctx.at(x + 1, y), ctx.at(x, y - 1), ctx.at(x, y + 1)];
      if (nb.filter(v => v === t).length >= 2) continue;
      for (const m of nb) if (m >= 0 && m !== t && set[m] && nb.filter(v => v === m).length >= 3) { next[i] = m; changed = true; break; }
    }
    ctx.tiles.set(next); if (!changed) break;
  }
}

/* ---------- 6. buildings ----------
   Every building is drawn first on a blueprint: a little grid of its own whose front is its bottom edge. It is then
   stamped onto the map, turned to face the right way: toward the middle of the field, along the street, or (a castle)
   with its gates toward both armies. Blueprints are put together from a few parts:
     building()  walls round any shape made of rectangles, a floor, rooms split off inside (binary space partition, as
                 roguelike dungeons are made), doorways two tiles wide (most fighters are too broad for one), windows
     tower()     a round tower on a raised floor: a ring of wall, arrow slits, a door
     ring()      a palisade round an ellipse, with gates
     ruin()      walls fall in stretches and leave rubble, floors break up, and whatever grows here grows back in
   Doors and gates leave anchors for the roads to reach. */
const tid = id => id === 'ground' ? 0 : terr()[id];
const KEEP = -1, YARD = -3, GROW = -4;        // blueprint cells: leave the map alone / clear what is in the way / overgrown
function blueprint(w, h) {
  const B = { w, h, t: new Int16Array(w * h).fill(KEEP), props: [], anchors: [], ruined: 0 };
  B.in = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  B.get = (x, y) => B.in(x, y) ? B.t[y * w + x] : KEEP;
  B.set = (x, y, id) => { if (B.in(x, y)) B.t[y * w + x] = typeof id === 'string' ? tid(id) : id; };
  B.fill = (x0, y0, x1, y1, id) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) B.set(x, y, id); };
  B.disc = (cx, cy, rad, id) => { for (let y = Math.floor(cy - rad); y <= cy + rad; y++) for (let x = Math.floor(cx - rad); x <= cx + rad; x++) if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= rad * rad) B.set(x, y, id); };
  B.anchor = (x, y, local) => B.anchors.push([x, y, local]);
  B.prop = (id, x, y) => B.props.push([id, x, y]);
  return B;
}
const SIDES = { S: [0, 1], N: [0, -1], E: [1, 0], W: [-1, 0] };
// Walls round the union of `rects` ([x, y, w, h]), a floor inside, rooms, doors and windows.
// o: { floor, wall, rooms (smallest room across, 0 for one room), windows (share of straight outside wall), doors: [[side,
// width, near x, near y]] }. A door is put on that side, as near the given point as it can be. Returns the doors' outside tiles.
function building(B, rects, o, r) {
  const W = B.w, ins = new Uint8Array(B.w * B.h);
  let bx0 = B.w, by0 = B.h, bx1 = -1, by1 = -1;
  for (const [x0, y0, w, h] of rects) for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (B.in(x, y)) {
    ins[y * W + x] = 1; bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y);
  }
  const inside = (x, y) => B.in(x, y) && ins[y * W + x] === 1, wallId = tid(o.wall || 'wall'), floorId = tid(o.floor || 'floor'), winId = tid('window');
  const outer = new Uint8Array(B.w * B.h);
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
    if (!inside(x, y)) continue;
    let edge = false; for (let dy = -1; dy <= 1 && !edge; dy++) for (let dx = -1; dx <= 1; dx++) if (!inside(x + dx, y + dy)) { edge = true; break; }
    outer[y * W + x] = edge ? 1 : 0; B.set(x, y, edge ? wallId : floorId);
  }
  const floorAt = (x, y) => inside(x, y) && B.get(x, y) === floorId, doorway = new Set();
  const blocks = (x, y) => doorway.has((y - 1) * W + x) || doorway.has((y + 1) * W + x) || doorway.has(y * W + x - 1) || doorway.has(y * W + x + 1);
  // rooms: split the inside in two with a wall and a doorway, and split the halves again, while they are big enough
  const split = (x0, y0, x1, y1, depth) => {
    const w = x1 - x0 + 1, h = y1 - y0 + 1, m = o.rooms;
    if (!m || depth > 3 || (depth && r() < 0.15 * depth)) return;
    const canV = w >= 2 * m + 1, canH = h >= 2 * m + 1;
    if (!canV && !canH) return;
    const vert = canV && (!canH || w > h || (w === h && r() < 0.5));
    let at = -1;
    for (let t = 0; t < 6 && at < 0; t++) {
      const a = vert ? x0 + m + Math.floor(r() * (w - 2 * m)) : y0 + m + Math.floor(r() * (h - 2 * m));
      let clear = true; for (let k = vert ? y0 : x0; k <= (vert ? y1 : x1) && clear; k++) if (vert ? blocks(a, k) : blocks(k, a)) clear = false;
      if (clear) at = a;
    }
    if (at < 0) return;
    // the line may cross the building more than once (an L or a ring of ranges): wall each stretch, each with a doorway
    const runs = []; let run = null;
    for (let k = vert ? y0 : x0; k <= (vert ? y1 : x1); k++) {
      const x = vert ? at : k, y = vert ? k : at;
      if (floorAt(x, y)) { if (!run) runs.push(run = []); run.push([x, y]); } else run = null;
    }
    const open = ([x, y]) => vert ? floorAt(x - 1, y) && floorAt(x + 1, y) : floorAt(x, y - 1) && floorAt(x, y + 1);
    let walled = 0;
    for (const line of runs) {
      if (line.length < 3) continue;
      const ok = line.filter(open), pairs = ok.filter(([x, y]) => ok.some(([a, b]) => vert ? a === x && b === y + 1 : b === y && a === x + 1));
      if (!pairs.length) continue;
      for (const [x, y] of line) B.set(x, y, wallId);
      const [dx, dy] = pairs[Math.floor(r() * pairs.length)];
      B.set(dx, dy, floorId); B.set(vert ? dx : dx + 1, vert ? dy + 1 : dy, floorId);
      doorway.add(dy * W + dx); doorway.add((vert ? dy + 1 : dy) * W + (vert ? dx : dx + 1));
      walled++;
    }
    if (!walled) return;
    if (vert) { split(x0, y0, at - 1, y1, depth + 1); split(at + 1, y0, x1, y1, depth + 1); }
    else { split(x0, y0, x1, at - 1, depth + 1); split(x0, at + 1, x1, y1, depth + 1); }
  };
  split(bx0 + 1, by0 + 1, bx1 - 1, by1 - 1, 0);
  // doors
  const outs = [];
  for (const [side, wd, nx, ny] of o.doors || [['S', 2]]) {
    const [sx, sy] = SIDES[side], cand = new Map();
    for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
      if (!outer[y * W + x] || B.get(x, y) !== wallId) continue;
      if (inside(x + sx, y + sy) || !floorAt(x - sx, y - sy)) continue;
      cand.set(y * W + x, [x, y]);
    }
    const run = [...cand.values()].filter(([x, y]) => { for (let k = 1; k < wd; k++) if (!cand.has(sx ? (y + k) * W + x : y * W + x + k)) return false; return true; });
    if (!run.length) continue;
    const tx = nx == null ? (bx0 + bx1) / 2 : nx, ty = ny == null ? (by0 + by1) / 2 : ny;
    run.sort((p, q) => Math.hypot(p[0] + (sx ? 0 : wd / 2 - 0.5) - tx, p[1] + (sy ? 0 : wd / 2 - 0.5) - ty) - Math.hypot(q[0] + (sx ? 0 : wd / 2 - 0.5) - tx, q[1] + (sy ? 0 : wd / 2 - 0.5) - ty));
    const [x, y] = run[0];
    for (let k = 0; k < wd; k++) B.set(sx ? x : x + k, sx ? y + k : y, floorId);
    const ox = x + sx + (sx ? 0 : Math.floor((wd - 1) / 2)), oy = y + sy + (sy ? 0 : Math.floor((wd - 1) / 2));
    outs.push([ox, oy]);
  }
  // windows: here and there along straight stretches of outside wall, never two side by side
  if (o.windows) for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) {
    if (!outer[y * W + x] || B.get(x, y) !== wallId) continue;
    for (const [sx, sy] of Object.values(SIDES)) {
      if (inside(x + sx, y + sy) || !floorAt(x - sx, y - sy)) continue;
      const ax = sy ? 1 : 0, ay = sx ? 1 : 0;           // along the wall
      if (B.get(x + ax, y + ay) !== wallId || B.get(x - ax, y - ay) !== wallId) continue;
      if (B.get(x + 2 * ax, y + 2 * ay) === winId || B.get(x - 2 * ax, y - 2 * ay) === winId) continue;
      if ((x + y) % 2 === 0 && r() < o.windows) B.set(x, y, winId);
    }
  }
  return outs;
}
// A round tower: a ring of wall round a raised floor (it is high ground), arrow slits, and a door toward (fx, fy).
function tower(B, cx, cy, rad, fx, fy, r, floor) {
  const fa = Math.atan2(fy - cy, fx - cx), cells = [];
  for (let y = Math.floor(cy - rad); y <= cy + rad; y++) for (let x = Math.floor(cx - rad); x <= cx + rad; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d > rad) continue;
    if (d > rad - 1.1) cells.push([x, y, Math.atan2(y + 0.5 - cy, x + 0.5 - cx)]); else B.set(x, y, floor || 'hill');
  }
  const da = a => Math.abs(Math.atan2(Math.sin(a - fa), Math.cos(a - fa)));
  cells.sort((p, q) => da(p[2]) - da(q[2]));
  const diag = Math.abs(Math.cos(fa)) > 0.38 && Math.abs(Math.sin(fa)) > 0.38;      // (a door facing a diagonal needs a third tile to be two wide)
  const door = new Set(cells.slice(0, diag ? 3 : 2).map(c => c[0] + ',' + c[1]));
  const slits = [1.3, 2.4, 3.6, 4.8].map(k => fa + k);
  for (const [x, y, a] of cells) {
    if (door.has(x + ',' + y)) { B.set(x, y, floor || 'hill'); continue; }
    B.set(x, y, slits.some(s => Math.abs(Math.atan2(Math.sin(a - s), Math.cos(a - s))) < 0.18) ? 'window' : 'wall');
  }
  const [x, y] = cells[0]; return [x + Math.round(Math.cos(fa)), y + Math.round(Math.sin(fa))];
}
// A palisade (or any ring of `id`) round an ellipse, with gates `gw` wide facing the angles given.
function ring(B, cx, cy, rx, ry, id, gates, gw) {
  const inE = (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
  for (let y = Math.floor(cy - ry) - 1; y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx) - 1; x <= cx + rx + 1; x++) {
    if (!inE(x, y)) continue;
    const rim = !inE(x - 1, y) || !inE(x + 1, y) || !inE(x, y - 1) || !inE(x, y + 1);
    if (!rim) { if (B.get(x, y) === KEEP || B.get(x, y) === YARD) B.set(x, y, 'ground'); continue; }
    const a = Math.atan2((y + 0.5 - cy) / ry, (x + 0.5 - cx) / rx);
    const gate = gates.some(g => { const d = Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))); return d * Math.min(rx, ry) < gw / 2 + 0.2; });
    B.set(x, y, gate ? 'ground' : id);
  }
}
// The decay pass for a ruin: walls fall in coherent stretches (some leave rubble), windows go, floors break up, and the
// cells that broke up grow over with whatever grows here (chosen when the blueprint is stamped).
function ruin(B, amount, r) {
  const n = simplex(Math.floor(r() * 1e9)), n2 = simplex(Math.floor(r() * 1e9)), T0 = terr(), solid = [T0.wall, T0.window, T0.barricade, T0.hedge];
  const floors = [T0.floor, T0.paving, T0.metal, 0];
  for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
    const v = B.get(x, y); if (v < 0 && v !== YARD) continue;
    if (solid.includes(v)) { if ((fbm(n, x / 3.5, y / 3.5, 2) + 1) / 2 < amount) B.set(x, y, (fbm(n2, x / 2, y / 2, 1) + 1) / 2 < 0.3 ? 'rock' : GROW); }
    else if (floors.includes(v) && v !== 0 && (fbm(n2, x / 4.5, y / 4.5, 2) + 1) / 2 < amount * 0.75) B.set(x, y, GROW);
  }
  B.ruined = amount;
}
// Stamp a blueprint onto the map at (x0, y0), turned: 0 as drawn (front down), 1 front to the left, 2 front up,
// 3 front to the right.
function stamp(ctx, B, x0, y0, rot) {
  const { W, T } = ctx, r = ctx.R(700 + ctx.built.length), wet = new Set([T.water, T.lava, T.bog, T.ice, T.pit]);
  const at = (bx, by) => rot === 0 ? [bx, by] : rot === 1 ? [B.h - 1 - by, bx] : rot === 2 ? [B.w - 1 - bx, B.h - 1 - by] : [by, B.w - 1 - bx];
  for (let by = 0; by < B.h; by++) for (let bx = 0; bx < B.w; bx++) {
    const v = B.t[by * B.w + bx]; if (v === KEEP) continue;
    const [fx, fy] = at(bx, by), x = x0 + fx, y = y0 + fy; if (!ctx.inb(x, y)) continue;
    const i = y * W + x, t = ctx.tiles[i];
    if (v === YARD) { if (T.solid[t] || ctx.liquid[i] || t === T.trees || t === T.thorns || t === T.oil || t === T.mud || t === T.cliff) { ctx.tiles[i] = t === T.cliff ? T.hill : 0; ctx.liquid[i] = 0; ctx.river[i] = 0; } ctx.lock[i] = 2; continue; }
    if (v === GROW) { const b = ctx.bio(i), k = r(); ctx.tiles[i] = k < 0.12 && b.tree > 0.05 ? T.trees : k < 0.3 && b.thorn > 0 ? T.thorns : k < 0.5 && b.grass > 0.03 ? T.grass : k < 0.6 && b.snow ? T.snow : 0; }
    else ctx.tiles[i] = v;
    ctx.lock[i] = 1; ctx.liquid[i] = wet.has(ctx.tiles[i]) ? 1 : 0; ctx.river[i] = 0;
  }
  for (const [id, bx, by] of B.props) { const [fx, fy] = at(bx, by); ctx.props.push([id, x0 + fx, y0 + fy]); }
  const anchors = [];
  for (const [bx, by, local] of B.anchors) { const [fx, fy] = at(bx, by); anchors.push({ x: x0 + fx, y: y0 + fy, local: !!local }); }
  return anchors;
}

/* the kinds of building ----------
   size(r, big) -> [w, h] of the blueprint (big: a larger field); plan(r, w, h, ctx) -> the blueprint;
   fit(stats) -> how good a spot is (> 0 to be used); where: 'mid', 'side' (with pair: one each side, mirrored) or 'any';
   rots: the turns allowed (otherwise it faces the middle of the field); likes: biome weights; major: one of the big ones. */
const STRUCT = {
  castle: {
    name: 'a castle', major: true, where: 'mid', rots: [1, 3],
    likes: { meadow: 2, moor: 2, steppe: 1.4, autumn: 1.6, forest: 1, tundra: 1.2, taiga: 1, desert: 1, marsh: 0.5, blight: 1.2, volcanic: 0.8 },
    size: (r, big) => [r.int(24, 27) + (big ? 8 : 0), r.int(27, 30) + (big ? 8 : 0)],
    fit: s => 1 - s.wet * 2 - s.cliff * 3 - s.trees * 0.4,
    plan(r, w, h, ctx) {
      // drawn with its gates at the top and bottom; it is always turned so that they face the two armies
      const B = blueprint(w, h), moat = ctx.plan.main.liquid === 'water' && r.chance(0.5), m = moat ? 4 : 2;
      B.fill(0, 0, w - 1, h - 1, YARD);
      if (moat) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (x < 2 || y < 2 || x >= w - 2 || y >= h - 2) B.set(x, y, 'water');
      const X0 = m, Y0 = m, X1 = w - 1 - m, Y1 = h - 1 - m, gx = Math.floor(w / 2) - 1, gw = 3;
      B.fill(X0, Y0, X1, Y1, 'wall'); B.fill(X0 + 1, Y0 + 1, X1 - 1, Y1 - 1, 'ground');
      // a paved way from gate to gate; each gate between two square gatehouse towers with a window out
      B.fill(gx - 1, Y0, gx + gw, Y1, 'paving');
      for (const [y, out] of [[Y1, 1], [Y0, -1]]) {
        for (const tx of [gx - 3, gx + gw]) { B.fill(tx, y - 1, tx + 2, y + 1, 'wall'); B.set(tx + 1, y + out, 'window'); }
        B.fill(gx, y - 1, gx + gw - 1, y + 1, 'paving');
        if (moat) B.fill(gx, out > 0 ? y + 2 : 0, gx + gw - 1, out > 0 ? h - 1 : y - 2, 'road');   // the bridge
        B.anchor(gx + 1, out > 0 ? h : -1);
      }
      // round towers at the corners, their doors to the bailey
      for (const [cx, cy] of [[X0 + 0.5, Y0 + 0.5], [X1 + 0.5, Y0 + 0.5], [X0 + 0.5, Y1 + 0.5], [X1 + 0.5, Y1 + 0.5]]) tower(B, cx, cy, 2.7, w / 2, h / 2, r, 'paving');
      const iw = X1 - X0 - 1, ih = Y1 - Y0 - 1, mx = gx + 0.5;
      if (r.chance(0.55)) {
        // a keep in the middle of the bailey, a way round it on both sides and a yard inside each gate
        const kw = Math.min(15, iw - 2 * r.int(3, 4)), kh = Math.min(13, ih - 2 * r.int(5, 6));
        const kx = X0 + 1 + Math.floor((iw - kw) / 2), ky = Y0 + 1 + Math.floor((ih - kh) / 2);
        const doors = [['S', 2, mx], ['N', 2, mx]];
        if (r.chance(0.6)) doors.push(['E', 2, kx + kw, h / 2], ['W', 2, kx - 1, h / 2]);
        building(B, [[kx, ky, kw, kh]], { floor: 'floor', rooms: 3, windows: 0.45, doors }, r);
        B.kind = 'keep';
      } else {
        // ranges of buildings along both side walls round an open court, a chapel off to one side of it
        const hw = r.int(5, 6), hy0 = Y0 + 4, hl = ih - 6;
        for (const left of [true, false]) {
          const hx = left ? X0 + 1 : X1 - hw, face = left ? 'E' : 'W', fx = left ? hx + hw : hx - 1;
          building(B, [[hx, hy0, hw, hl]], { floor: 'floor', rooms: 3, windows: 0.3, doors: [[face, 2, fx, hy0 + hl * 0.2], [face, 2, fx, h / 2], [face, 2, fx, hy0 + hl * 0.8]] }, r);
        }
        const cl = r.chance(0.5), cw = 5, cx = cl ? X0 + hw + 3 : X1 - hw - 2 - cw, cy = Math.floor(h / 2 - 3);
        if (cl ? cx + cw < gx - 2 : cx > gx + gw + 2) building(B, [[cx, cy, cw, 7]], { floor: 'paving', rooms: 0, windows: 0.5, doors: [[cl ? 'E' : 'W', 2, cl ? cx + cw : cx - 1, h / 2]] }, r);
        B.kind = 'court';
      }
      // a well in one yard, stores by the other gate
      const wy = r.chance(0.5) ? Y0 + 3 : Y1 - 3, wx = r.chance(0.5) ? gx - 4 : gx + gw + 3;
      if (B.get(wx, wy) === 0) { B.fill(wx - 1, wy - 1, wx + 1, wy + 1, 'paving'); B.set(wx, wy, 'water'); }
      const sy = wy < h / 2 ? Y1 - 2 : Y0 + 2;
      for (const sx of [gx - 3, gx - 2, gx + gw + 2]) if (B.get(sx, sy) === 0 && r.chance(0.6)) B.prop('barrel', sx, sy);
      if (r.chance(0.4)) ruin(B, r.range(0.12, 0.32), r);
      B.label = (B.ruined ? 'a ruined castle' : 'a castle') + (moat ? ' with a moat' : '');
      return B;
    },
  },
  town: {
    name: 'a town', major: true, where: 'any', rots: [0, 2],
    likes: { meadow: 3, steppe: 2, autumn: 2, moor: 1, forest: 1, taiga: 1, desert: 1.2, tundra: 0.6, marsh: 0.6, blight: 0.6, volcanic: 0 },
    size: (r, big) => [r.int(36, 40) + (big ? 12 : 0), r.int(24, 26) + (big ? 6 : 0)],
    fit: s => 1 - s.wet * 2.5 - s.cliff * 3 - s.trees * 0.3 - s.hill * 0.5,
    plan(r, w, h, ctx) {
      const B = blueprint(w, h), sy = Math.floor(h / 2), px = Math.floor(w / 2) + r.int(-3, 3), adobe = ctx.plan.main.id === 'desert';
      B.fill(0, 0, w - 1, h - 1, YARD);
      B.fill(0, sy - 1, w - 1, sy, 'road');                                      // the high street, end to end
      const lx = px + (r.chance(0.5) ? -7 : 6);
      B.fill(lx, 0, lx + 1, h - 1, 'road');                                      // a lane across it
      B.fill(px - 4, sy - 4, px + 4, sy - 1, 'paving');                          // the square, with a fountain in it
      B.fill(px - 1, sy - 3, px, sy - 3, 'water');
      B.anchor(-1, sy); B.anchor(w, sy); B.anchor(lx, -1, true); B.anchor(lx, h, true);
      // the church on the square: a nave, and a bell tower at one corner
      const cw = r.int(9, 11), ch = r.int(6, 7), cx0 = px - Math.floor(cw / 2), cy0 = sy - 5 - ch, tl = r.chance(0.5);
      building(B, [[cx0, cy0, cw, ch], [tl ? cx0 - 2 : cx0 + cw - 2, cy0 - 1, 4, 4]], { floor: 'paving', rooms: 0, windows: 0.6, doors: [['S', 2, px]] }, r);
      // houses down both sides of the street, doors to the street, a garden behind some
      const taken = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (B.get(x, y) !== YARD) return true; return false; };
      for (const north of [true, false]) {
        let x = r.int(0, 2);
        while (x < w - 4) {
          const inn = r.chance(0.15), lw = inn ? r.int(10, 12) : r.int(5, 8), d = inn ? 6 : r.int(5, 6), y0 = north ? sy - 2 - d : sy + 2, y1 = y0 + d - 1;
          if (x + lw > w || y0 < 0 || y1 >= h || taken(x - 1, y0, x + lw, y1)) { x += 1; continue; }
          const rects = [[x, y0, lw, d]];
          if (lw >= 7 && r.chance(0.4)) {
            const ww = r.int(4, 5), wd = r.int(2, 3), wy = north ? y0 - wd : y1 + 1, wx = x + (r.chance(0.5) ? 0 : lw - ww);
            if (wy >= 0 && wy + wd < h && !taken(wx, wy, wx + ww - 1, wy + wd - 1)) rects.push([wx, north ? wy : wy - 1, ww, wd + 1]);
          }
          building(B, rects, { floor: adobe ? 'paving' : 'floor', rooms: 3, windows: 0.35, doors: [[north ? 'S' : 'N', 2, x + lw / 2 - 0.5]] }, r);
          // a garden behind it, hedged, with a gap
          const gy0 = north ? y0 - 4 : y1 + 1, gy1 = gy0 + 3;
          if (rects.length === 1 && r.chance(0.6) && gy0 >= 0 && gy1 < h && !taken(x, gy0, x + lw - 1, gy1)) {
            const crop = r.pick(['mud', 'grass', 'ground', 'trees']);
            for (let y = gy0; y <= gy1; y++) for (let xx = x; xx < x + lw; xx++) {
              const edge = y === gy0 || y === gy1 || xx === x || xx === x + lw - 1;
              B.set(xx, y, edge ? 'hedge' : crop === 'trees' ? ((xx - x) % 2 ? 'trees' : 'grass') : crop);
            }
            B.fill(x + 2, north ? gy1 : gy0, x + 3, north ? gy1 : gy0, 'ground');
          }
          x += lw + (r.chance(0.3) ? 2 : 1);
        }
      }
      B.hub = [px, sy];
      if (r.chance(0.12)) ruin(B, r.range(0.1, 0.25), r);
      B.label = B.ruined ? 'a ruined town' : adobe ? 'a mud-brick town' : 'a town';
      return B;
    },
  },
  farm: {
    name: 'a farmstead', major: true, where: 'any',
    likes: { meadow: 3, steppe: 2.5, autumn: 2.5, moor: 0.8, forest: 0.6, taiga: 0.4, marsh: 0.5, desert: 0.3, tundra: 0.1, blight: 0.4, volcanic: 0 },
    size: (r, big) => [r.int(22, 26) + (big ? 4 : 0), r.int(16, 18)],
    fit: s => 1 - s.wet * 3 - s.cliff * 4 - s.trees * 0.8 - s.hill * 0.6,
    plan(r, w, h, ctx) {
      const B = blueprint(w, h), front = h - 1;
      B.fill(0, 0, w - 1, h - 1, YARD);
      // the farmhouse and the barn along the front, a yard between
      const fw = r.int(7, 8), fd = r.int(5, 6), bw = r.int(9, 10), bd = r.int(6, 7), left = r.chance(0.5);
      const fx = left ? 1 : w - fw - 1, bx = left ? w - bw - 1 : 1;
      const rects = [[fx, front - fd, fw, fd]]; if (r.chance(0.5)) rects.push([left ? fx + fw - 4 : fx, front - fd - 3, 4, 4]);
      const door = building(B, rects, { floor: 'floor', rooms: 3, windows: 0.35, doors: [['S', 2, fx + fw / 2]] }, r);
      building(B, [[bx, front - bd, bw, bd]], { floor: 'floor', rooms: 0, windows: 0.15, doors: [['S', 3, bx + bw / 2]] }, r);
      for (let k = 0; k < 3; k++) { const hx = bx + 2 + k * 2, hy = front - bd + 2; if (r.chance(0.7)) B.fill(hx, hy, hx + 1, hy, 'grass'); }     // hay
      B.fill(Math.min(fx, bx) + (left ? fw + 1 : bw + 1), front - 4, Math.max(fx, bx) - 2, front, 'mud');                     // the yard
      for (const [x, y] of door) B.anchor(x, y);
      // fields behind, in hedges with gaps, each its own crop
      const fy1 = front - Math.max(fd, bd) - 2, n = r.int(2, 3), span = Math.floor((w - 1) / n);
      for (let k = 0; k < n; k++) {
        const x0 = k * span, x1 = x0 + span - (k < n - 1 ? 0 : 0), crop = r.pick(['grass', 'grass', 'mud', 'orchard']), gap = x0 + r.int(2, Math.max(2, span - 4));
        for (let y = 0; y <= fy1; y++) for (let x = x0; x <= Math.min(w - 1, x1); x++) {
          const edge = y === 0 || y === fy1 || x === x0 || x === x1;
          let t = edge ? 'hedge' : crop === 'orchard' ? ((x - x0) % 3 === 1 && (y % 3) === 1 ? 'trees' : 'ground') : crop;
          if (edge && y === fy1 && (x === gap || x === gap + 1)) t = 'ground';
          if (edge && x === x1 && k < n - 1 && (y === Math.floor(fy1 / 2) || y === Math.floor(fy1 / 2) + 1)) t = 'ground';
          B.set(x, y, t);
        }
      }
      if (ctx.plan.main.liquid === 'water' && r.chance(0.5)) B.disc(left ? w - 4 : 3.5, fy1 + 2.5, 1.6, 'water');
      B.label = 'a farmstead';
      return B;
    },
  },
  temple: {
    name: 'a ruined temple', major: true, where: 'any',
    likes: { desert: 3, blight: 2, meadow: 1, moor: 1.5, forest: 1.2, autumn: 1, steppe: 1.5, volcanic: 1.5, tundra: 0.6, taiga: 0.6, marsh: 0.8 },
    size: (r, big) => [r.int(15, 19) + (big ? 4 : 0), r.int(13, 15) + (big ? 2 : 0)],
    fit: s => 1 - s.wet * 3 - s.cliff * 3 - s.trees * 0.3 + s.high * 0.4,
    plan(r, w, h, ctx) {
      const B = blueprint(w, h);
      B.fill(0, 0, w - 1, h - 1, YARD); B.fill(1, 1, w - 2, h - 2, 'paving');
      // a colonnade round the edge, two rows deep across the front
      for (let x = 1; x < w - 1; x += 3) { B.set(x, 1, 'wall'); B.set(x, h - 2, 'wall'); B.set(x, h - 4, 'wall'); }
      for (let y = 1; y < h - 1; y += 3) { B.set(1, y, 'wall'); B.set(w - 2, y, 'wall'); }
      // the sanctuary, its door to the front, an altar at the back
      const cw = w - 8, ch = h - 9, cx = 4, cy = 3;
      building(B, [[cx, cy, cw, ch]], { floor: 'paving', rooms: 0, windows: 0, doors: [['S', 2, w / 2 - 0.5]] }, r);
      B.fill(Math.floor(w / 2) - 1, cy + 1, Math.floor(w / 2), cy + 1, 'rock');
      B.anchor(Math.floor(w / 2), h);
      ruin(B, r.range(0.2, 0.34), r);
      B.label = 'a ruined temple';
      return B;
    },
  },
  monastery: {
    name: 'a monastery', major: true, where: 'any',
    likes: { forest: 2, taiga: 2, moor: 2, meadow: 1.4, autumn: 1.6, tundra: 1.2, steppe: 0.6, marsh: 0.5, blight: 0.8, desert: 0.5, volcanic: 0 },
    size: (r, big) => { const s = r.int(20, 23) + (big ? 5 : 0); return [s, s]; },
    fit: s => 1 - s.wet * 3 - s.cliff * 3 - s.trees * 0.4 - s.hill * 0.4,
    plan(r, w, h, ctx) {
      const B = blueprint(w, h), d = 5, ix0 = d, iy0 = d, ix1 = w - 1 - d, iy1 = h - 1 - d, mx = w / 2 - 0.5;
      B.fill(0, 0, w - 1, h - 1, YARD);
      // a ring of buildings round a cloister: the gate at the front, doors from every range onto the cloister walk
      building(B, [[0, 0, w, d], [0, h - d, w, d], [0, d, d, h - 2 * d], [w - d, d, d, h - 2 * d]], { floor: 'floor', rooms: 3, windows: 0.3,
        doors: [['S', 3, mx, h - 1], ['N', 2, mx, iy1 + 1], ['S', 2, mx, iy0 - 1], ['E', 2, ix0 - 1, h / 2], ['W', 2, ix1 + 1, h / 2]] }, r);
      // the cloister: a paved walk with columns, a garden in the middle with a well and a tree
      B.fill(ix0, iy0, ix1, iy1, 'paving');
      B.fill(ix0 + 3, iy0 + 3, ix1 - 3, iy1 - 3, 'grass');
      // (the columns stand between the walk, two tiles wide, and the garden, a gap of two between each)
      for (let x = ix0 + 2; x <= ix1 - 2; x += 3) { B.set(x, iy0 + 2, 'wall'); B.set(x, iy1 - 2, 'wall'); }
      for (let y = iy0 + 2; y <= iy1 - 2; y += 3) { B.set(ix0 + 2, y, 'wall'); B.set(ix1 - 2, y, 'wall'); }
      B.set(Math.floor(w / 2), Math.floor(h / 2), 'water'); B.set(ix0 + 4, iy0 + 4, 'trees');
      B.anchor(Math.floor(w / 2), h);
      if (r.chance(0.3)) ruin(B, r.range(0.12, 0.3), r);
      B.label = B.ruined ? 'a ruined monastery' : 'a monastery';
      return B;
    },
  },
  towers: {
    name: 'two watchtowers', pair: true, where: 'side',
    likes: { moor: 2, meadow: 1.4, steppe: 1.2, tundra: 1.2, taiga: 1, autumn: 1, desert: 1, forest: 0.6, blight: 0.8, volcanic: 0.8, marsh: 0.4 },
    size: () => [14, 14], fit: s => 0.3 - s.wet * 4 - s.cliff * 2 + s.high * 1.5,
    plan(r, w, h) {
      const B = blueprint(w, h); B.fill(0, 0, w - 1, h - 1, YARD);
      ring(B, w / 2, h / 2, w / 2 - 0.1, h / 2 - 0.1, 'barricade', [Math.PI / 2, -Math.PI / 2], 3);
      const d = tower(B, w / 2, h / 2, 3.7, w / 2, h + 4, r);
      B.anchor(d[0], h); B.label = 'two watchtowers';
      return B;
    },
  },
  camps: {
    name: 'two war camps', pair: true, where: 'side',
    likes: { steppe: 2, meadow: 1.4, moor: 1.4, desert: 1.5, tundra: 1.2, taiga: 1.2, autumn: 1, forest: 1, blight: 1, volcanic: 1, marsh: 0.5 },
    size: () => [17, 14], fit: s => 1 - s.wet * 4 - s.cliff * 3 - s.trees * 0.6,
    plan(r, w, h) {
      const B = blueprint(w, h); B.fill(0, 0, w - 1, h - 1, YARD);
      ring(B, w / 2, h / 2, w / 2 - 0.2, h / 2 - 0.2, 'barricade', [Math.PI / 2, -Math.PI / 2], 3);
      // tents round a fire, barrels by the gate
      const tents = [[3, 3], [w - 7, 3], [3, h - 6], [w - 7, h - 6]].filter(() => r.chance(0.85));
      for (const [x, y] of tents) B.fill(x, y, x + 3, y + 2, 'floor');
      B.set(Math.floor(w / 2), Math.floor(h / 2), 'rock');
      for (let k = r.int(2, 3); k > 0; k--) B.prop('barrel', Math.floor(w / 2) + r.int(-3, 3), Math.floor(h / 2) + (r.chance(0.5) ? 2 : -2));
      B.anchor(Math.floor(w / 2), h); B.label = 'two war camps';
      return B;
    },
  },
  lodge: {
    name: "a hunter's lodge", where: 'any',
    likes: { forest: 3, taiga: 3, autumn: 2.5, blight: 1, marsh: 0.8, moor: 0.6, meadow: 0.4, tundra: 0.6, steppe: 0, desert: 0, volcanic: 0 },
    size: () => [12, 11], fit: s => 0.4 - s.wet * 4 - s.cliff * 3 + s.trees * 1.5,
    plan(r, w, h) {
      const B = blueprint(w, h); B.disc(w / 2, h / 2, 6.2, YARD);
      const d = building(B, [[2, 2, 8, 5]], { floor: 'floor', rooms: 3, windows: 0.35, doors: [['S', 2, w / 2]] }, r);
      B.fill(2, 8, 3, 8, 'barricade');                                                          // the woodpile
      for (const [x, y] of [[1, 1], [w - 2, 2], [w - 3, h - 2], [1, h - 3]]) if (r.chance(0.6)) B.prop('beartrap', x, y);
      for (const [x, y] of d) B.anchor(x, y + 1);
      B.label = "a hunter's lodge"; return B;
    },
  },
  forge: {
    name: 'a forge', where: 'any',
    likes: { volcanic: 3, desert: 0.5, moor: 0.4, tundra: 0.4, blight: 0.5, steppe: 0.3, meadow: 0.2, forest: 0, autumn: 0.2, marsh: 0, taiga: 0.3 },
    size: () => [13, 10], fit: s => 0.8 - s.wet * 4 - s.cliff * 3,
    plan(r, w, h) {
      const B = blueprint(w, h); B.fill(0, 0, w - 1, h - 1, YARD);
      const d = building(B, [[1, 1, 10, 7]], { floor: 'metal', rooms: 0, windows: 0.3, doors: [['S', 2, 4]] }, r);
      B.fill(5, 1, 7, 2, 'wall'); B.fill(6, 2, 6, 2, 'lava'); B.set(5, 2, 'lava');                // the furnace in the back wall
      B.set(7, 4, 'rock');                                                                          // the anvil
      B.fill(w - 2, 6, w - 1, 8, 'rock');                                                          // slag
      for (const [x, y] of d) B.anchor(x, y + 1);
      B.label = 'a forge'; return B;
    },
  },
  oasis: {
    name: 'an oasis', where: 'any',
    likes: { desert: 4, steppe: 1, volcanic: 0, meadow: 0, forest: 0, autumn: 0, marsh: 0, moor: 0, tundra: 0, taiga: 0, blight: 0 },
    size: () => [15, 12], fit: s => 1 - s.cliff * 3 - s.high,
    plan(r, w, h) {
      const B = blueprint(w, h); B.fill(0, 0, w - 1, h - 1, YARD);
      const cx = 5, cy = h / 2;
      for (let y = 0; y < h; y++) for (let x = 0; x < 11; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); B.set(x, y, d < 2.6 ? 'water' : d < 4 ? (r.chance(0.55) ? 'trees' : 'grass') : d < 5.5 && r.chance(0.5) ? 'grass' : YARD); }
      const d = building(B, [[w - 6, 2, 6, 6]], { floor: 'paving', rooms: 0, windows: 0.3, doors: [['W', 2, w - 7, 5]] }, r);
      for (const [x, y] of d) B.anchor(x, y);
      B.label = 'an oasis'; return B;
    },
  },
  quarry: {
    name: 'a quarry', where: 'any',
    likes: { moor: 2, desert: 2, tundra: 1.5, volcanic: 1.5, steppe: 1.2, taiga: 0.8, meadow: 0.6, autumn: 0.6, forest: 0.3, blight: 0.5, marsh: 0 },
    size: r => [r.int(11, 13), r.int(9, 10)], fit: s => 0.6 - s.wet * 4 - s.trees * 0.6 + s.high * 0.8,
    plan(r, w, h) {
      const B = blueprint(w, h), cx = w / 2, cy = h / 2, rx = w / 2 - 1.2, ry = h / 2 - 1.2;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const d = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);
        B.set(x, y, d < 0.85 ? 'pit' : d < 1.05 ? (y < cy && r.chance(0.75) ? 'cliff' : r.chance(0.4) ? 'rock' : YARD) : YARD);
      }
      for (let k = r.int(1, 2); k > 0; k--) B.prop('barrel', Math.round(cx + r.range(-rx, rx) * 0.5), Math.round(cy + ry + 0.6));
      B.anchor(Math.round(cx), h); B.label = 'a quarry'; return B;
    },
  },
  stones: {
    name: 'standing stones', where: 'any',
    likes: { moor: 3, tundra: 2, meadow: 1, steppe: 1, blight: 1.5, taiga: 0.8, autumn: 0.8, desert: 0.8, forest: 0.4, marsh: 0.4, volcanic: 0.6 },
    size: () => [12, 12], fit: s => 0.8 - s.wet * 4 - s.cliff * 3 - s.trees * 0.8 + s.high * 0.4,
    plan(r, w, h) {
      const B = blueprint(w, h), c = w / 2, n = r.int(9, 12), rad = r.range(4, 4.6), a0 = r() * 6.28;
      B.disc(c, c, 5.6, YARD); B.disc(c, c, 1.6, 'paving'); B.set(Math.floor(c), Math.floor(c), 'rock');
      for (let k = 0; k < n; k++) { if (r.chance(0.12)) continue; const a = a0 + k / n * 6.28; B.set(Math.floor(c + Math.cos(a) * rad), Math.floor(c + Math.sin(a) * rad), 'cliff'); }
      B.label = 'standing stones'; return B;
    },
  },
  wreck: {
    name: 'an old engine', where: 'any',
    likes: { volcanic: 2, blight: 2, desert: 1.2, tundra: 0.5, steppe: 0.4, moor: 0.3, meadow: 0, forest: 0, autumn: 0, marsh: 0.2, taiga: 0.2 },
    size: () => [11, 8], fit: s => 0.8 - s.wet * 4 - s.cliff * 3 - s.trees,
    plan(r, w, h) {
      const B = blueprint(w, h); B.fill(0, 0, w - 1, h - 1, YARD);
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 3; x++) B.set(x, y, (x === 1 || y === 1 || x === w - 4 || y === h - 2) && r.chance(0.45) ? 'wall' : 'metal');
      B.disc(w - 2, h - 2, 1.9, 'oil');
      B.label = 'an old engine'; return B;
    },
  },
};
const T = () => terr();
function rectFree(ctx, x0, y0, w, h, gap) {
  const { W, H } = ctx;
  if (x0 < 1 || y0 < 1 || x0 + w > W - 1 || y0 + h > H - 1) return false;
  for (const q of ctx.reserved) if (x0 - gap < q.x1 && x0 + w + gap > q.x0 && y0 - gap < q.y1 && y0 + h + gap > q.y0) return false;
  return true;
}
function rectStats(ctx, x0, y0, w, h) {
  const T = ctx.T; let wet = 0, cliff = 0, trees = 0, high = 0, hill = 0, n = 0;
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const i = y * ctx.W + x, t = ctx.tiles[i]; n++;
    if (ctx.liquid[i]) wet++; else if (t === T.cliff) cliff++; else if (t === T.trees) trees++; else if (t === T.hill) hill++;
    high += ctx.E[i];
  }
  return { wet: wet / n, cliff: cliff / n, trees: trees / n, high: high / n, hill: hill / n };
}
// how much of a rectangle lies in the areas the fighters deploy in
function zoneShare(ctx, x0, y0, w, h) {
  let n = 0;
  for (const z of ctx.keep) { const ox = Math.max(0, Math.min(x0 + w, z.c1) - Math.max(x0, z.c0)), oy = Math.max(0, Math.min(y0 + h, z.r1) - Math.max(y0, z.r0)); n += ox * oy; }
  return n / (w * h);
}
// which way something at (cx, cy) should turn to face the middle of the field
function facing(ctx, cx, cy) {
  const dx = (ctx.W / 2 - cx) / ctx.W, dy = (ctx.H / 2 - cy) / ctx.H;
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 1) : (dy > 0 ? 0 : 2);
}
// Try spots for a building and keep the best: its middle somewhere suitable, turned the right way, clear of other
// buildings and of the areas fighters must stand in, and (pairs) with room for its twin mirrored across the field.
function site(ctx, kind, r, prefer) {
  const s = STRUCT[kind], { W, H } = ctx, big = W * H > 5000;
  let best = null;
  for (let t = 0; t < 48; t++) {
    const [bw, bh] = s.size(r, big);
    let cx, cy;
    if (prefer) { cx = prefer[0] + r.range(-2, 2); cy = prefer[1] + r.range(-2, 2); }
    else if (s.where === 'mid') { cx = W * r.range(0.44, 0.56); cy = H * r.range(0.35, 0.65); }
    else if (s.where === 'side') { cx = W * r.range(0.14, 0.34); cy = H * r.range(0.15, 0.85); }
    else { cx = W * r.range(0.12, 0.88); cy = H * r.range(0.15, 0.85); }
    const rot = s.rots ? s.rots[t % s.rots.length] : facing(ctx, cx, cy);
    const fw = rot % 2 ? bh : bw, fh = rot % 2 ? bw : bh, x0 = Math.round(cx - fw / 2), y0 = Math.round(cy - fh / 2);
    if (!rectFree(ctx, x0, y0, fw, fh, 2)) continue;
    const mx = W - x0 - fw, my = H - y0 - fh;
    if (s.pair && (!rectFree(ctx, mx, my, fw, fh, 2) || Math.abs(mx - x0) < fw + 4)) continue;
    let sc = s.fit(rectStats(ctx, x0, y0, fw, fh)) - 1.5 * zoneShare(ctx, x0, y0, fw, fh);
    if (s.pair) sc = Math.min(sc, s.fit(rectStats(ctx, mx, my, fw, fh)) - 1.5 * zoneShare(ctx, mx, my, fw, fh));
    if (s.where === 'mid' && !prefer) sc -= Math.abs(cx - W / 2) / W;
    if (sc > 0 && (!best || sc > best.sc)) best = { sc, x0, y0, fw, fh, bw, bh, rot };
  }
  return best;
}
function raise(ctx, kind, s, r) {
  const st = STRUCT[kind], B = st.plan(r, s.bw, s.bh, ctx);
  const put = (x0, y0, rot) => {
    for (const a of stamp(ctx, B, x0, y0, rot)) if (ctx.inb(a.x, a.y)) ctx.anchors.push(Object.assign(a, { kind }));
    ctx.reserved.push({ x0, y0, x1: x0 + s.fw, y1: y0 + s.fh, kind });
    if (B.hub && !ctx.hub) { const at = [[B.hub[0], B.hub[1]], [B.h - 1 - B.hub[1], B.hub[0]], [B.w - 1 - B.hub[0], B.h - 1 - B.hub[1]], [B.hub[1], B.w - 1 - B.hub[0]]][rot]; ctx.hub = { x: x0 + at[0], y: y0 + at[1] }; }
  };
  put(s.x0, s.y0, s.rot);
  if (st.pair) put(ctx.W - s.x0 - s.fw, ctx.H - s.y0 - s.fh, (s.rot + 2) % 4);
  ctx.built.push(kind); ctx.labels.push({ kind, label: B.label || st.name });
}
function buildings(ctx) {
  const { W, H, plan } = ctx, L = plan.layout.id, r = ctx.R(61), area = W * H / 3080, b = plan.main.id;
  for (const z of ctx.keep) if (z.clear) ctx.reserved.push({ x0: z.c0, y0: z.r0, x1: z.c1, y1: z.r1, kind: 'keep' });
  // the layout's own building first, in the middle
  if (L === 'village') { const s = site(ctx, 'town', r, [W / 2, H / 2]); if (s) raise(ctx, 'town', s, r); }
  if (L === 'castle') { const s = site(ctx, 'castle', r, [W / 2, H / 2]); if (s) raise(ctx, 'castle', s, r); }
  if (L === 'wall') oldWall(ctx, r);
  if (plan.force && STRUCT[plan.force] && !ctx.built.includes(plan.force)) { const s = site(ctx, plan.force, r); if (s) raise(ctx, plan.force, s, r); }   // (asked for: the lab)
  const kinds = Object.keys(STRUCT), likes = id => STRUCT[id].likes[b] || 0;
  // one of the big ones, more often where the land is settled
  if (!ctx.built.length && r() < 0.35 + plan.main.settle * 0.7) {
    const kind = r.weigh(kinds.filter(k => STRUCT[k].major && !(k === 'castle' && L === 'wall')), k => likes(k) * (k === 'castle' ? 0.5 : 1));   // (castles have a layout of their own too)
    if (likes(kind) > 0) { const s = site(ctx, kind, r); if (s) raise(ctx, kind, s, r); }
  }
  // and a few small ones
  const n = Math.min(Math.round(3 * Math.sqrt(area)), Math.floor(plan.main.settle * 2 * Math.sqrt(area) + r() * 1.4));
  for (let k = 0; k < n; k++) {
    const kind = r.weigh(kinds.filter(id => !STRUCT[id].major && ctx.built.indexOf(id) < 0), likes);
    if (!kind || likes(kind) <= 0) continue;
    const s = site(ctx, kind, r); if (s) raise(ctx, kind, s, r);
  }
}
// knock about the tiles of an old wall laid straight onto the map (the old-wall layout)
function decay(ctx, x0, y0, w, h, amount, salt) {
  const n = ctx.noise(salt), T = ctx.T, r = ctx.R(salt + 1);
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    if (!ctx.inb(x, y)) continue;
    const i = y * ctx.W + x, t = ctx.tiles[i];
    if ((t === T.wall || t === T.barricade || t === T.hedge) && (fbm(n, x / 2.6, y / 2.6, 2) + 1) / 2 < amount) ctx.tiles[i] = t === T.wall && r() < 0.55 ? T.rock : 0;
  }
}
function oldWall(ctx, r) {
  const { W, H, T } = ctx, works = r.chance(ctx.plan.main.settle > 0.45 ? 0.45 : 0.2);
  if (works) {
    for (const side of [-1, 1]) {
      const x = Math.round(W / 2 + side * W * r.range(0.13, 0.17)), gaps = [];
      for (let k = 0, n = r.int(3, 4); k < n; k++) gaps.push(Math.round(H * (k + 0.5) / n + r.range(-2, 2)));
      for (let y = 1; y < H - 1; y++) {
        if (gaps.some(g => Math.abs(y - g) <= 1)) continue;
        const i = y * W + x, j = i - side; if (ctx.liquid[i]) continue;
        ctx.tiles[i] = T.barricade; ctx.lock[i] = 1;
        if (!ctx.liquid[j]) { ctx.tiles[j] = T.pit; ctx.lock[j] = 1; }           // a ditch in front
      }
      ctx.reserved.push({ x0: x - 1, y0: 0, x1: x + 2, y1: H, kind: 'works' });
    }
    ctx.notes.gates = 0; ctx.built.push('works');
    return;
  }
  const amp = W * r.range(0.02, 0.05), ph = r() * 6.28, xs = [];
  for (let y = 0; y < H; y++) xs.push(Math.round(W / 2 + amp * Math.sin(ph + y / H * 4)));
  const n = r.int(2, 4), gates = [];
  for (let k = 0; k < n; k++) gates.push(Math.round(H * (k + 0.5) / n + r.range(-2, 2)));
  for (let y = 0; y < H; y++) {
    const x = xs[y]; if (gates.some(g => Math.abs(y - g) <= 1)) { for (let dx = -1; dx <= 1; dx++) { const i = y * W + x + dx; if (ctx.inb(x + dx, y) && T.solid[ctx.tiles[i]]) ctx.tiles[i] = 0; ctx.lock[i] = 1; } continue; }
    for (let dx = 0; dx <= (y % 11 === 5 ? 2 : 0); dx++) { const xx = x - (y % 11 === 5 ? 1 : 0) + dx; if (!ctx.inb(xx, y)) continue; const i = y * W + xx; ctx.tiles[i] = T.wall; ctx.liquid[i] = 0; ctx.lock[i] = 1; }
    if (y % 11 === 5) for (const yy of [y - 1, y + 1]) for (let dx = -1; dx <= 1; dx++) if (ctx.inb(x + dx, yy) && !gates.some(g => Math.abs(yy - g) <= 1)) { const i = yy * W + x + dx; ctx.tiles[i] = T.wall; ctx.lock[i] = 1; ctx.liquid[i] = 0; }
  }
  decay(ctx, Math.min(...xs) - 1, 0, Math.max(...xs) - Math.min(...xs) + 3, H, r.range(0.05, 0.22), 640);
  for (const g of gates) { ctx.anchors.push({ x: xs[g] - 2, y: g, kind: 'wall' }); ctx.anchors.push({ x: xs[g] + 2, y: g, kind: 'wall' }); }
  ctx.reserved.push({ x0: Math.min(...xs) - 2, y0: 0, x1: Math.max(...xs) + 3, y1: H, kind: 'wall' });
  ctx.notes.gates = gates.length; ctx.built.push('wall');
}

/* ---------- 7. roads ---------- */
function roadCost(ctx) {
  const T = ctx.T, c = new Float32Array(256).fill(2);
  c[0] = 1; c[T.grass] = 1.4; c[T.snow] = 1.6; c[T.mud] = 2.6; c[T.hill] = 2.6; c[T.trees] = 4.5; c[T.thorns] = 7; c[T.rock] = 1.8;
  c[T.water] = 8; c[T.ice] = 4; c[T.pit] = 6; c[T.bog] = 10; c[T.lava] = 13; c[T.oil] = 6; c[T.road] = 0.3; c[T.metal] = 1.2; c[T.paving] = 0.4;
  for (let k = 0; k < 256; k++) if (T.solid[k]) c[k] = Infinity;
  return c;
}
function roads(ctx) {
  const { W, H, N, T, plan } = ctx, r = ctx.R(71), nR = ctx.noise(72), cost = roadCost(ctx), L = plan.layout.id;
  const wob = ctx.field((x, y) => 0.6 * (fbm(nR, x / 13, y / 13, 2) + 1));          // (broad, gentle: roads bend, they do not jog)
  const lowAt = i => ctx.tiles[i] === T.water || ctx.tiles[i] === T.lava || ctx.tiles[i] === T.bog || ctx.tiles[i] === T.pit || ctx.tiles[i] === T.ice;
  const step = (i, j, diag) => {
    let c = cost[ctx.tiles[j]]; if (!(c < Infinity)) return Infinity;
    if (ctx.lock[j] === 1 && ctx.tiles[j] !== T.road && ctx.tiles[j] !== 0 && ctx.tiles[j] !== T.paving) return Infinity;   // through a building only by its open ground or paving
    if (diag && (lowAt(i) || lowAt(j))) return Infinity;                                  // bridges run straight across
    if (diag) { const xi = i % W, yi = (i / W) | 0, xj = j % W, yj = (j / W) | 0; if (T.solid[ctx.tiles[yi * W + xj]] || T.solid[ctx.tiles[yj * W + xi]]) return Infinity; }
    return c + (ctx.tiles[j] === T.road ? 0 : wob[j]);
  };
  const paint = (path, wide) => {
    let prev = -1;
    for (const i of path) {
      if (prev >= 0) {                                          // a diagonal step gets a corner tile, so the road is joined edge to edge
        const px = prev % W, py = (prev / W) | 0, x = i % W, y = (i / W) | 0;
        if (px !== x && py !== y) { const a = py * W + x, b = y * W + px, k = cost[ctx.tiles[a]] <= cost[ctx.tiles[b]] ? a : b; lay(k); }
      }
      lay(i); prev = i;
      if (wide) { const x = i % W, y = (i / W) | 0; if (y + 1 < H && !lowAt(i)) { const j = i + W; if (!lowAt(j) && !T.solid[ctx.tiles[j]] && !ctx.lock[j]) lay(j); } }
    }
  };
  const lay = i => { if (ctx.tiles[i] === T.paving) { ctx.isRoad[i] = 1; return; } if (T.solid[ctx.tiles[i]] || (ctx.lock[i] === 1 && ctx.tiles[i] !== 0 && ctx.tiles[i] !== T.road)) return; if (ctx.tiles[i] === T.ice) return; ctx.tiles[i] = T.road; ctx.isRoad[i] = 1; };
  ctx.isRoad = new Uint8Array(N);
  const settled = ctx.anchors.length > 0 || L === 'village' || L === 'castle', main = settled || plan.main.settle > 0.45 || L === 'river' || r.chance(0.35);
  if (!main) return;
  // the main road: one end of the field to the other, through the village (or the building nearest the middle)
  const hub = ctx.hub || ctx.anchors.filter(a => !a.local).sort((p, q) => Math.abs(p.x - W / 2) - Math.abs(q.x - W / 2))[0];
  const toEdge = (starts, x) => search(ctx, starts, i => i % W === x, step, j => Math.abs(j % W - x) * 0.3, true);
  const wide = plan.main.settle > 0.45 && W * H < 12000;
  if (hub) { for (const x of [0, W - 1]) { const p = toEdge([hub.y * W + hub.x], x); if (p) paint(p, wide); } }
  else {
    // no buildings: an old track from one end to the other
    let y0 = Math.round(H * r.range(0.25, 0.75));
    for (let k = 0; k < H && T.solid[ctx.tiles[y0 * W]]; k++) y0 = (y0 + 1) % H;
    const p = toEdge([y0 * W], W - 1); if (p) paint(p, false);
  }
  // every other building joins the nearest road
  for (const a of ctx.anchors) {
    if (!ctx.inb(a.x, a.y)) continue;
    const s = a.y * W + a.x; if (ctx.isRoad[s]) continue;
    const p = search(ctx, [s], i => ctx.isRoad[i] === 1, step, null, true);
    if (p && p.length < (a.local ? 14 : 40)) paint(p, false);
  }
}

/* ---------- crossings ---------- */
// A river should be crossable at speed somewhere: count the bridges, and add stepping stones (or a causeway of rock
// over lava) until there are at least two.
function crossings(ctx) {
  const { W, H, T } = ctx;
  if (!ctx.river.some(v => v)) return;
  let n = 0; const rows = [];
  label(ctx, i => ctx.river[i] && ctx.tiles[i] === T.road, () => { n++; });
  const r = ctx.R(81), frozen = i => ctx.tiles[i] === T.ice;
  const along = (() => { let minx = W, maxx = 0, miny = H, maxy = 0; for (let i = 0; i < ctx.N; i++) if (ctx.river[i]) { const x = i % W, y = (i / W) | 0; minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); } return maxx - minx > maxy - miny; })();
  const want = 2 + (H > 60 ? 1 : 0), tries = [0.22, 0.78, 0.5, 0.35, 0.65].map(f => Math.round((along ? W : H) * (f + r.range(-0.05, 0.05))));
  for (const k of tries) {
    if (n >= want) break;
    const idxs = [];
    for (let s = 0; s < (along ? H : W); s++) { const i = along ? s * W + k : k * W + s; if (ctx.river[i]) idxs.push(i); }
    if (!idxs.length || idxs.some(frozen)) { if (idxs.length) n++; continue; }
    const kind = ctx.tiles[idxs[0]] === T.pit ? T.road : T.rock;
    for (const i of idxs) for (const o of [0, along ? 1 : W]) { const j = i + o; if (j < ctx.N && ctx.river[j] && !ctx.lock[j]) { ctx.tiles[j] = kind; ctx.liquid[j] = 0; } }
    n++; rows.push(k);
  }
  ctx.notes.crossings = n;
}

/* ---------- 8. repair ---------- */
function repair(ctx, keep) {
  const { W, H, N, T } = ctx, r = ctx.R(91);
  const blocks = i => T.solid[ctx.tiles[i]] || ctx.tiles[i] === T.lava;
  // the areas fighters stand in: not too much that blocks, nothing that burns
  for (const z of keep) {
    const cells = [];
    for (let y = Math.max(0, z.r0); y < Math.min(H, z.r1); y++) for (let x = Math.max(0, z.c0); x < Math.min(W, z.c1); x++) cells.push(y * W + x);
    if (z.clear) { for (const i of cells) { const t = ctx.tiles[i]; if (T.solid[t] || t === T.lava || t === T.bog || t === T.water || t === T.thorns || t === T.oil || t === T.pit || t === T.trees) { ctx.tiles[i] = t === T.lava ? T.rock : ctx.isRoad && ctx.isRoad[i] ? T.road : 0; ctx.liquid[i] = 0; } } continue; }
    for (const i of cells) if (ctx.tiles[i] === T.lava) ctx.tiles[i] = T.rock;
    const solid = cells.filter(i => T.solid[ctx.tiles[i]]), max = Math.floor((z.solid == null ? 0.12 : z.solid) * cells.length);
    if (solid.length > max) {
      const loose = r.shuffle(solid.filter(i => !ctx.lock[i])).sort((p, q) => (ctx.tiles[p] === T.cliff) - (ctx.tiles[q] === T.cliff));
      for (let k = 0; k < solid.length - max && k < loose.length; k++) { const i = loose[k]; ctx.tiles[i] = ctx.tiles[i] === T.cliff ? T.hill : 0; }
    }
  }
  // everything walkable joined up: label the pieces, and cut a way from each piece to the biggest
  for (let pass = 0; pass < 8; pass++) {
    const comp = new Int32Array(N).fill(-1), sizes = [];
    label(ctx, i => !blocks(i), (ids, n) => { const k = sizes.length; sizes.push(n); for (const i of ids) comp[i] = k; });
    if (sizes.length <= 1) break;
    let big = 0; for (let k = 1; k < sizes.length; k++) if (sizes[k] > sizes[big]) big = k;
    let did = false;
    for (let k = 0; k < sizes.length; k++) {
      if (k === big) continue;
      const starts = []; for (let i = 0; i < N; i++) if (comp[i] === k) starts.push(i);
      if (sizes[k] <= 2) {                                 // a speck: fill it in
        for (const i of starts) { const nb = neighbours(ctx, i).map(j => ctx.tiles[j]).find(t => T.solid[t]); ctx.tiles[i] = nb || T.cliff; }
        did = true; continue;
      }
      const path = search(ctx, starts, i => comp[i] === big, (i, j) => { const t = ctx.tiles[j]; if (!blocks(j)) return 1; if (t === T.lava) return 9; return ctx.lock[j] ? 30 : t === T.cliff ? 6 : 4; }, null, false);
      if (!path) continue;
      for (const i of path) {
        const t = ctx.tiles[i];
        if (t === T.lava) ctx.tiles[i] = T.rock;
        else if (t === T.cliff) ctx.tiles[i] = T.hill;
        else if (t === T.wall) ctx.tiles[i] = T.rock;
        else if (T.solid[t]) ctx.tiles[i] = 0;
      }
      ctx.notes.cuts = (ctx.notes.cuts || 0) + 1; did = true;
    }
    if (!did) break;
  }
}
function neighbours(ctx, i) {
  const { W, H } = ctx, x = i % W, y = (i / W) | 0, out = [];
  if (x > 0) out.push(i - 1); if (x < W - 1) out.push(i + 1); if (y > 0) out.push(i - W); if (y < H - 1) out.push(i + W);
  return out;
}

/* ---------- 9. how good is it? ---------- */
function evaluate(ctx, keep) {
  const { W, H, N, T } = ctx;
  const third = [0, 0, 0].map(() => ({ n: 0, solid: 0, cover: 0, high: 0, slow: 0, walk: 0 })), kinds = new Uint32Array(256);
  for (let i = 0; i < N; i++) {
    const t = ctx.tiles[i], x = i % W, s = third[Math.min(2, Math.floor(x * 3 / W))];
    kinds[t]++; s.n++;
    if (T.solid[t]) s.solid++; else if (t !== T.lava) s.walk++;
    if (t === T.trees || t === T.grass) s.cover++;
    if (t === T.hill) s.high++;
    if (T.slow[t] < 0.8 || t === T.lava) s.slow++;
  }
  const f = (s, k) => s[k] / s.n, A = third[0], M = third[1], B = third[2];
  const unfair = Math.abs(f(A, 'cover') - f(B, 'cover')) + Math.abs(f(A, 'high') - f(B, 'high')) + Math.abs(f(A, 'solid') - f(B, 'solid')) + 0.5 * Math.abs(f(A, 'slow') - f(B, 'slow'));
  let varied = 0; for (let k = 0; k < 256; k++) if (kinds[k] > N * 0.012) varied++;
  const slow = (A.slow + M.slow + B.slow) / N;
  // routes across the middle: walkable runs of three or more tiles down the centre column
  let routes = 0, run = 0; const cx = Math.floor(W / 2);
  for (let y = 0; y <= H; y++) { const ok = y < H && !T.solid[ctx.tiles[y * W + cx]] && ctx.tiles[y * W + cx] !== T.lava; if (ok) run++; else { if (run >= 3) routes++; run = 0; } }
  // how far round you have to go: the quickest way from one end to the other, against the straight line
  const walkCost = i => { const t = ctx.tiles[i]; if (T.solid[t] || t === T.lava) return Infinity; return 1 / T.slow[t] + (t === T.bog || t === T.thorns ? 2 : 0); };
  const starts = []; for (let y = 1; y < H - 1; y++) starts.push(y * W + 1);
  const p = search(ctx, starts, i => i % W === W - 2, (i, j) => walkCost(j), j => (W - 2 - j % W) * 0.85, false);
  let cost = Infinity; if (p) { cost = 0; for (let k = 1; k < p.length; k++) cost += walkCost(p[k]); }
  const ratio = cost / (W - 3);
  const score = 2 * clamp((f(M, 'walk') - 0.5) / 0.3, 0, 1) + 1.5 * (1 - Math.min(1, Math.abs(slow - 0.28) / 0.25)) + 1.5 * Math.min(1, (varied - 2) / 4)
    + 2 * (1 - Math.min(1, unfair * 3)) + (routes >= 2 ? 1 : routes === 1 ? 0.4 : 0) + (ratio < 1.9 ? 1 : Math.max(0, 1 - (ratio - 1.9)));
  return { score: Math.round(score * 100) / 100, unfair: +unfair.toFixed(3), varied, slow: +slow.toFixed(3), midWalk: +f(M, 'walk').toFixed(3), routes, ratio: +ratio.toFixed(2) };
}

/* ---------- names and words ---------- */
const ADJ = {
  meadow: ['Green', 'Quiet', 'Sunny', 'Merry'], forest: ['Dark', 'Deep', 'Old', 'Tangled'], autumn: ['Golden', 'Fallen', 'Copper', 'Amber'],
  marsh: ['Drowned', 'Misty', 'Sodden', 'Reedy'], moor: ['Grey', 'Windswept', 'Lonely', 'Bleak'], tundra: ['Frozen', 'White', 'Silent', 'Bitter'],
  taiga: ['Black', 'Snowbound', 'Howling', 'Pale'], steppe: ['Golden', 'Endless', 'Dusty', 'Wide'], desert: ['Burning', 'Red', 'Thirsty', 'Bleached'],
  volcanic: ['Ashen', 'Burning', 'Molten', 'Smoking'], blight: ['Rotten', 'Withered', 'Cursed', 'Sickly'],
};
const NOUN = {
  open: ['Field', 'Plain', 'Flats'], hill: ['Hill', 'Knoll', 'Tor'], twin: ['Twins', 'Brothers', 'Pikes'], ridge: ['Ridge', 'Spine', 'Edge'],
  valley: ['Vale', 'Gap', 'Pass'], river: ['Ford', 'Crossing', 'Bridge'], lake: ['Mere', 'Tarn', 'Shore'], woods: ['Wood', 'Forest', 'Grove'],
  village: ['Village', 'Hamlet', 'Cross'], castle: ['Castle', 'Keep', 'Hold'], wall: ['Wall', 'Rampart', 'Gate'], wetland: ['Isles', 'Fen', 'Mire'], gorge: ['Gorge', 'Chasm', 'Rift'],
};
// Reedford, Frost Tor, Oakholt; now and then The Ashen Gap
function nameOf(plan, r) {
  const b = plan.main, L = plan.layout;
  if (r.chance(0.28)) return 'The ' + r.pick(ADJ[b.id]) + ' ' + r.pick(NOUN[L.id]);
  const pre = r.pick(b.words), end = r.pick(L.ends);
  return (end[0] === ' ' ? pre + end : pre + end.toLowerCase()).replace(/(\w)\1\1/g, '$1$1');
}
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
function describe(ctx) {
  const { plan, notes } = ctx, L = plan.layout.id, b = plan.mix;
  const where = plan.drift && b[1] && b[1][1] > 0.12 ? `${b[0][0].name} giving way to ${b[1][0].name.toLowerCase()}` : b[0][0].name;
  const liquid = ctx.riverKind === 'pit' ? 'gully' : { water: 'river', ice: 'frozen river', lava: 'river of lava', bog: 'bog-river', pit: 'dry riverbed' }[plan.riverLiquid && plan.main.id === 'desert' ? plan.riverLiquid : plan.main.liquid] || 'river';
  const lakeWord = { water: 'lake', ice: 'frozen lake', lava: 'lava lake', bog: 'bog', pit: 'salt pan' }[plan.main.liquid] || 'lake';
  const lake = ctx.mask && ctx.mask.lake;
  const lay = {
    open: 'open ground', hill: 'a hill in the middle to fight over', twin: 'a hill on each side', ridge: `a ridge across the middle with ${NUM[(ctx.mask.gaps || []).length] || 'a few'} ways over`,
    valley: 'a valley between high ground', river: `a ${liquid} across the middle, ${notes.crossings ? (notes.crossings === 1 ? 'one crossing' : NUM[Math.min(6, notes.crossings)] + ' crossings') : 'wade it'}`,
    lake: lake ? `a ${lakeWord} ${lake[2] ? (lake[2] < 0 ? 'on the north flank' : 'on the south flank') : 'in the middle'}` : `a ${lakeWord}`,
    woods: 'deep woods', village: `${(ctx.labels.find(l => l.kind === 'town') || { label: 'a village' }).label} in the middle`,
    castle: `${(ctx.labels.find(l => l.kind === 'castle') || { label: 'a castle' }).label} in the middle`, wall: ctx.built.indexOf('works') >= 0 ? 'two lines of earthworks' : `an old wall with ${NUM[notes.gates] || 'a few'} gaps`,
    wetland: 'channels and islands', gorge: `a ${liquid} across the middle`,
  }[L];
  const things = ctx.labels.filter(l => !(L === 'village' && l.kind === 'town') && !(L === 'castle' && l.kind === 'castle')).map(l => l.label);
  const list = things.length ? ', with ' + (things.length > 1 ? things.slice(0, -1).join(', ') + ' and ' + things[things.length - 1] : things[0]) : '';
  return `${where}: ${lay}${list}.`;
}

/* ---------- making a map ---------- */
function planFor(seed, opts) {
  const W = opts.cols, H = opts.rows, r = rng(mix32(seed, 1));
  const biome = (opts.biome && BIO[opts.biome]) || r.weigh(BIOMES, b => b.w);
  const layout = (opts.layout && LAY[opts.layout]) || r.weigh(LAYOUTS, l => l.w * likes(l, biome));
  const plan = { seed, W, H, biome, layout, force: opts.struct, thaw: r.chance(0.35), riverLiquid: biome.id === 'desert' ? (r.chance(0.45) ? 'water' : 'pit') : null };
  // each map has only some of its biome's minor kinds of ground (thickets, mud, bare rock, oil), so it has a few broad
  // features instead of a little of everything; at least one if the biome has any
  const minor = ['thorn', 'mud', 'rock', 'oil'].filter(k => biome[k] > 0);
  plan.accent = {}; for (const k of minor) plan.accent[k] = r.chance(0.45);
  if (minor.length && !minor.some(k => plan.accent[k])) plan.accent[r.pick(minor)] = true;
  climate(plan);
  return plan;
}
function candidate(plan, c, keep) {
  const ctx = makeCtx(plan, c); ctx.keep = keep;
  elevation(ctx); water(ctx); surface(ctx); buildings(ctx); roads(ctx); crossings(ctx);
  tidy(ctx, ['grass', 'snow', 'mud', 'thorns'], 1);
  repair(ctx, keep);
  ctx.stats = evaluate(ctx, keep);
  return ctx;
}
function make(seed, opts) {
  opts = Object.assign({}, opts);
  seed = seed == null ? randomSeed() : (typeof seed === 'string' ? parse(seed) : seed >>> 0);
  const W = opts.cols = opts.cols || FO.world.TC, H = opts.rows = opts.rows || FO.world.TR;
  const keep = opts.keep || [{ c0: 1, r0: 1, c1: Math.ceil(W * 0.2), r1: H - 1, solid: 0.12 }, { c0: Math.floor(W * 0.8), r0: 1, c1: W - 1, r1: H - 1, solid: 0.12 }];
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const plan = planFor(seed, opts);
  const K = opts.tries || (W * H > 12000 ? 2 : 3);
  let best = null;
  for (let c = 0; c < K; c++) { const ctx = candidate(plan, c, keep); if (!best || ctx.stats.score > best.stats.score) best = ctx; }
  const r = rng(mix32(seed, 2));
  const map = {
    seed, code: code(seed), name: nameOf(plan, r), desc: describe(best), biome: plan.main.id, layout: plan.layout.id,
    cols: W, rows: H, tiles: best.tiles, props: best.props, stats: Object.assign({ cand: best.cand, of: K }, best.stats),
    built: best.built.slice(),
    ground: { biomes: BIOMES.map(b => b.id), at: plan.biomeAt, main: plan.main.id },
    ms: typeof performance !== 'undefined' ? Math.round(performance.now() - t0) : 0,
  };
  map.ground.info = { name: map.name, code: map.code, seed, desc: map.desc, biome: map.biome, layout: map.layout };
  return map;
}
function apply(map) {
  const world = FO.world;
  if (world.TC !== map.cols || world.TR !== map.rows) throw new Error('the field is not the size of the map');
  world.tiles.set(map.tiles); world.resetTileDamage();
  world.ground = map.ground;
  world.touchTiles();
  const T0 = FO.TILE;
  for (const [id, c, r] of map.props) if (FO.props[id]) FO.placeProp(id, (c + 0.5) * T0, (r + 0.5) * T0);
  world.ensureDerived();
  FO.emit('map', map);
  return map;
}

FO.mapgen = { make, apply, code, parse, randomSeed, BIOMES, LAYOUTS, STRUCT, _: { simplex, fbm, rank, rng, mix32 } };
})();
