/* Bannerfolk: the landscape.
   The battlefield is a grid of square tiles and is drawn as one: every patch of terrain is exactly the tiles it is made
   of, with square corners. What makes it read as a place is height, drawn the same way everywhere:

     low      water, ice, pits and lava are cut into the ground. The hole has an earth lip round it and its far walls (top
              and left) stand in shadow. Different kinds side by side share one hole: there is no bank between them.
     flat     mud and roads lie on the ground: a thin rim, and a slight shade along the top and left.
     decks    a road across something low is a bridge (planks, or stone slabs over lava), a little above the ground.
     raised   hills, rocks, hedges, barricades, statues and walls stand up: a lit top, the face toward you below it, and
              a soft shadow falling down and to the right. Trees stand above everything, and above the fighters.

   Nothing is blended into its neighbour and nothing see-through is laid over the ground next to it, so any two kinds
   of terrain meet the same way wherever they meet.

   The field is cut into chunks of CH x CH tiles. A chunk's shapes are worked out once and kept until a tile in or near
   it changes, so painting is only filling paths, at whatever scale is asked for. Everything that looks random (grass
   tufts, pebbles, where a tree stands) comes from the tile's own coordinates, so a chunk repainted on its own always
   matches its neighbours, and the same map always looks the same. */
(function () {
'use strict';
const FO = window.FO, world = FO.world, T = FO.TILE;
const CH = 8;                           // tiles to a chunk
const PADT = 3;                         // tiles looked at beyond a chunk's edge when working out its shapes
const NT = CH + 2 * PADT;               // tiles across a chunk's working area
const LX = 0.62, LY = 0.78;             // which way shadows fall

/* ---------- numbers that look random but are not ---------- */
function rng(a, b, c) {
  let s = (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c + 1, 83492791)) | 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function hash2(i, j, s) {
  let n = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(s, 1274126177);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/* ---------- terrain by name ---------- */
let IDX = null;
function names() {
  if (!IDX || IDX.n !== FO.terrain.length) {
    IDX = { n: FO.terrain.length }; FO.terrain.forEach((t, i) => { if (t) IDX[t.id] = i; });
    const set = (...ids) => { const s = new Uint8Array(256); for (const id of ids) if (IDX[id] > 0) s[IDX[id]] = 1; return s; };
    IDX.low = set('water', 'ice', 'pit', 'lava', 'bog');                             // cut into the ground
    IDX.built = set('rock', 'hedge', 'barricade', 'statue', 'wall', 'window', 'cliff');          // stands on whatever is under it
  }
  return IDX;
}
const idx = id => names()[id] || -1;
const tileAt = (tx, ty) => tx < 0 || ty < 0 || tx >= world.TC || ty >= world.TR ? -1 : world.tiles[ty * world.TC + tx];

/* ---------- a chunk's tiles ---------- */
function tilesOf(cx, cy) {
  const TC = world.TC, TR = world.TR, tiles = world.tiles, tx0 = cx * CH - PADT, ty0 = cy * CH - PADT;
  const ids = new Uint8Array(NT * NT), has = new Uint8Array(256);
  for (let j = 0; j < NT; j++) {
    const y = Math.min(TR - 1, Math.max(0, ty0 + j));
    for (let i = 0; i < NT; i++) { const x = Math.min(TC - 1, Math.max(0, tx0 + i)), t = tiles[y * TC + x]; ids[j * NT + i] = t; has[t] = 1; }
  }
  return { tx0, ty0, ox: tx0 * T, oy: ty0 * T, ids, has };
}

/* ---------- outlines: a set of tiles exactly as they are, square corners and all ---------- */
// drop the points along straight runs (for things with straight sides)
function straighten(loops) {
  return loops.map(l => {
    const n = l.length / 2, out = [];
    for (let i = 0; i < n; i++) {
      const p = (i + n - 1) % n, q = (i + 1) % n, ax = l[i * 2] - l[p * 2], ay = l[i * 2 + 1] - l[p * 2 + 1], bx = l[q * 2] - l[i * 2], by = l[q * 2 + 1] - l[i * 2 + 1];
      if (Math.abs(ax * by - ay * bx) > 0.01) out.push(l[i * 2], l[i * 2 + 1]);
    }
    return out.length >= 6 ? out : l;
  });
}
function blockLoops(F, test) {
  const V = NT + 1, out = new Map(), add = (a, b) => { const l = out.get(a); if (l) l.push(b); else out.set(a, [b]); };
  const inside = (i, j) => i >= 0 && j >= 0 && i < NT && j < NT && test(j * NT + i);
  for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) {
    if (!inside(i, j)) continue;
    const a = j * V + i, b = a + 1, c = a + V, d = c + 1;      // this tile's corners; each open side is an edge with the tile on its left
    if (!inside(i, j - 1)) add(b, a);
    if (!inside(i, j + 1)) add(c, d);
    if (!inside(i - 1, j)) add(a, c);
    if (!inside(i + 1, j)) add(d, b);
  }
  const loops = [];
  for (const [start, list] of out) while (list.length) {
    const pts = []; let v = start;
    do { pts.push(F.ox + (v % V) * T, F.oy + ((v / V) | 0) * T); v = out.get(v).pop(); } while (v !== start);
    loops.push(pts);
  }
  return straighten(loops);
}
function trace(p, l, dx, dy) { p.moveTo(l[0] + dx, l[1] + dy); for (let i = 2; i < l.length; i += 2) p.lineTo(l[i] + dx, l[i + 1] + dy); p.closePath(); }
const shape = loops => { const p = new Path2D(); for (const l of loops) trace(p, l, 0, 0); return p; };
// a shape dragged `len` units along the light: the ground its shadow covers
function addSweep(p, loops, len) { for (let i = 0; i <= len; i += 2) for (const l of loops) trace(p, l, LX * i, LY * i); }
// Everything except the shape moved (dx, dy). Filled (even-odd) while clipped to the shape itself, that is the strip
// along its top and left edges: the shade there.
function shadeOf(F, loops, dx, dy) { const p = new Path2D(); p.rect(F.ox - 80, F.oy - 80, NT * T + 160, NT * T + 160); for (const l of loops) trace(p, l, dx, dy); return p; }

/* ---------- trees ---------- */
function latticeTree(li, lj) {                   // woods: big trees on a loose lattice, so crowns stand apart
  const LAT = 31, r = rng(li, lj, 5), x = (li + 0.5) * LAT + (r() - 0.5) * 12, y = (lj + 0.5) * LAT + (r() - 0.5) * 12;
  const tx = Math.floor(x / T), ty = Math.floor(y / T), tr = idx('trees');
  if (tileAt(tx, ty) !== tr) return null;
  let nb = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (tileAt(tx + a, ty + b) === tr) nb++;
  return { x, y, r: nb >= 5 ? 18 + r() * 5 : 13 + r() * 3 };
}
function treesNear(x0, y0, x1, y1) {
  const LAT = 31, tr = idx('trees'), out = [];
  for (let lj = Math.floor(y0 / LAT) - 1; lj <= Math.floor(y1 / LAT) + 1; lj++) for (let li = Math.floor(x0 / LAT) - 1; li <= Math.floor(x1 / LAT) + 1; li++) { const t = latticeTree(li, lj); if (t) out.push(t); }
  // a tree tile that no lattice tree stands near gets a small tree of its own
  for (let ty = Math.floor(y0 / T) - 1; ty <= Math.floor(y1 / T) + 1; ty++) for (let tx = Math.floor(x0 / T) - 1; tx <= Math.floor(x1 / T) + 1; tx++) {
    if (tileAt(tx, ty) !== tr) continue;
    const cx = (tx + 0.5) * T, cy = (ty + 0.5) * T, li = Math.floor(cx / LAT), lj = Math.floor(cy / LAT);
    let near = false;
    for (let b = -1; b <= 1 && !near; b++) for (let a = -1; a <= 1; a++) { const t = latticeTree(li + a, lj + b); if (t && (t.x - cx) * (t.x - cx) + (t.y - cy) * (t.y - cy) < 28 * 28) { near = true; break; } }
    if (!near) { const r = rng(tx, ty, 6); out.push({ x: cx + (r() - 0.5) * 8, y: cy + (r() - 0.5) * 8, r: 12 + r() * 3.5 }); }
  }
  return out.sort((a, b) => a.y - b.y);
}
// A tree with water on at least three sides stands in the water (a mangrove), not on an island of its own.
function mangrove(tx, ty) {
  const w = idx('water'); if (tileAt(tx, ty) !== idx('trees')) return false;
  return (tileAt(tx - 1, ty) === w) + (tileAt(tx + 1, ty) === w) + (tileAt(tx, ty - 1) === w) + (tileAt(tx, ty + 1) === w) >= 3;
}

/* ---------- bridges ---------- */
// Is this road tile a bridge? A road with water (or a pit, ice, lava) at both ends of its row or column is laid over it.
// Returns the terrain it spans (its index), or 0.
function bridgeAt(tx, ty, road, wet) {
  if (tileAt(tx, ty) !== road) return 0;
  const wetAt = (x, y) => { const t = tileAt(x, y); return t > 0 && wet[t] ? t : 0; };
  const limit = FO.fine && world.ground?.storm ? 10 : 6;
  let l = tx, r = tx, u = ty, d = ty;
  while (tx - l < limit && tileAt(l - 1, ty) === road) l--;
  while (r - tx < limit && tileAt(r + 1, ty) === road) r++;
  while (ty - u < limit && tileAt(tx, u - 1) === road) u--;
  while (d - ty < limit && tileAt(tx, d + 1) === road) d++;
  if (r - l < limit && wetAt(l - 1, ty) && wetAt(r + 1, ty)) return wetAt(l - 1, ty);
  if (d - u < limit && wetAt(tx, u - 1) && wetAt(tx, d + 1)) return wetAt(tx, u - 1);
  return 0;
}
// A deck: a bridge tile, or a short stretch of road on land between two bridges (a boardwalk hopping from island to
// island is one boardwalk). Returns what it spans (a terrain index), plus 128 if this tile is on land; 0 for no deck.
const decks = new Map(), GAP = 3;
function deckAt(tx, ty) {
  const N = names(), road = N.road; if (tileAt(tx, ty) !== road) return 0;
  const key = ty * world.TC + tx; let v = decks.get(key); if (v !== undefined) return v;
  v = bridgeAt(tx, ty, road, N.low);
  if (!v) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    let a = 0, b = 0, i = 1, j = 1;
    for (; i <= GAP; i++) { if (tileAt(tx - dx * i, ty - dy * i) !== road) break; if ((a = bridgeAt(tx - dx * i, ty - dy * i, road, N.low))) break; }
    if (a) for (; i + j - 1 <= GAP; j++) { if (tileAt(tx + dx * j, ty + dy * j) !== road) break; if ((b = bridgeAt(tx + dx * j, ty + dy * j, road, N.low))) break; }
    if (a && b) { v = 128 + a; break; }
  }
  decks.set(key, v); return v;
}
// Which way a deck runs: true if people cross it left to right. Worked out for the whole deck at once (it is wider than
// it is tall), so every plank on it lies the same way.
const spans = new Map();
function runsAcross(tx, ty) {
  const TC = world.TC, k0 = ty * TC + tx;
  if (spans.has(k0)) return spans.get(k0);
  const seen = new Set([k0]), todo = [k0]; let x0 = tx, x1 = tx, y0 = ty, y1 = ty;
  while (todo.length && seen.size < 800) {
    const k = todo.pop(), x = k % TC, y = (k / TC) | 0;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (y + b) * TC + x + a; if (!seen.has(n) && deckAt(x + a, y + b)) { seen.add(n); todo.push(n); } }
  }
  const across = x1 - x0 >= y1 - y0;
  for (const k of seen) spans.set(k, across);
  return across;
}
const Z = { hill: 7, rock: 8, hedge: 9, bridge: 3, barricade: 7, statue: 9, wall: 13, cliff: 12 };   // how tall things stand

/* ---------- a chunk's shapes ---------- */
const FLAT = ['oil', 'snow', 'metal', 'floor', 'paving', 'grass'];      // lie on the ground like mud does
const chunks = new Map();
const keyOf = (cx, cy) => cy * 4096 + cx;
function build(cx, cy) {
  if (fine) return fine.build(cx, cy);
  const F = tilesOf(cx, cy), g = { cx, cy, x0: cx * CH * T, y0: cy * CH * T }, N = names(), TC = world.TC, TR = world.TR;
  const has = id => N[id] > 0 && F.has[N[id]], L = test => blockLoops(F, test);
  // what lies low at each tile (0 = nothing): water, ice, a pit or lava, whatever a bridge spans, the water round a mangrove
  const low = new Uint8Array(NT * NT), deck = new Uint8Array(NT * NT), lowHas = new Uint8Array(256);
  let anyLow = false, anyDeck = false, anyRoad = false, stone = true;
  for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) {
    const k = j * NT + i, t = F.ids[k], tx = Math.min(TC - 1, Math.max(0, F.tx0 + i)), ty = Math.min(TR - 1, Math.max(0, F.ty0 + j));
    if (N.low[t]) low[k] = t;
    else if (t === N.road) { const d = deckAt(tx, ty); if (d) { deck[k] = d; anyDeck = true; if ((d & 127) !== N.lava) stone = false; if (d < 128) low[k] = d; } else anyRoad = true; }
    else if (t === N.trees && mangrove(tx, ty)) low[k] = N.water;
    if (low[k]) { anyLow = true; lowHas[low[k]] = 1; }
  }
  if (anyLow) {
    const loops = L(k => low[k]);
    g.low = { path: shape(loops), wall: shadeOf(F, loops, 3, 5) };
    for (const id of ['water', 'ice', 'pit', 'lava', 'bog']) if (lowHas[N[id]]) g[id] = shape(L(k => low[k] === N[id]));
  }
  if (has('mud')) { const loops = L(k => F.ids[k] === N.mud); g.mud = { path: shape(loops), shade: shadeOf(F, loops, 1.5, 2.2) }; }
  if (anyRoad) { const loops = L(k => F.ids[k] === N.road && !deck[k]); g.road = { path: shape(loops), shade: shadeOf(F, loops, 1.2, 1.7) }; }
  for (const id of FLAT) if (has(id)) { const loops = L(k => F.ids[k] === N[id]); g[id] = { path: shape(loops), shade: shadeOf(F, loops, 1.5, 2.2) }; }
  if (g.grass) g.over = true;
  // raised things: an outline for the top, and the ground their shadows cover
  const shA = new Path2D(), shB = new Path2D(); let anyA = false, anyB = false;
  const raise = (name, test, z, into) => { const loops = L(test); if (!loops.length) return; g[name] = { loops, top: shape(loops) }; addSweep(into || shB, loops, z * 1.25); if (into) anyA = true; else anyB = true; };
  const just = id => k => F.ids[k] === N[id];
  if (has('hill')) {
    // something built on the edge of a hill stands on it: the hill is one shape, carried on under it
    const on = k => F.ids[k] === N.hill;
    raise('hill', k => { if (on(k)) return 1; if (!N.built[F.ids[k]]) return 0; const i = k % NT, j = (k / NT) | 0; return (i > 0 && on(k - 1)) || (i < NT - 1 && on(k + 1)) || (j > 0 && on(k - NT)) || (j < NT - 1 && on(k + NT)); }, Z.hill, shA);
  }
  if (has('rock')) raise('rock', just('rock'), Z.rock);
  if (has('cliff')) raise('cliff', just('cliff'), Z.cliff);
  if (has('hedge')) raise('hedge', just('hedge'), Z.hedge);
  if (anyDeck) { const loops = L(k => deck[k]); g.bridge = { loops, top: shape(loops), stone }; addSweep(shB, loops, Z.bridge * 1.6); anyB = true; }
  if (has('barricade')) raise('barricade', just('barricade'), Z.barricade);
  if (has('statue')) raise('statue', just('statue'), Z.statue);
  if (has('wall') || has('window')) raise('wall', k => F.ids[k] === N.wall || F.ids[k] === N.window, Z.wall);       // a window is part of its wall
  if (has('trees')) {
    g.trees = treesNear(g.x0 - 40, g.y0 - 40, g.x0 + CH * T + 40, g.y0 + CH * T + 40);
    for (const t of g.trees) { shB.moveTo(t.x + 10 + t.r, t.y + 14); shB.ellipse(t.x + 10, t.y + 14, t.r, t.r * 0.75, 0, 0, 6.2832, true); anyB = true; }
    if (g.trees.length) g.over = true;
  }
  if (has('thorns')) {
    g.bram = bramblesNear(g);
    for (const t of g.bram) { shB.moveTo(t.x + 3.5 + t.rad, t.y + 5); shB.ellipse(t.x + 3.5, t.y + 5, t.rad, t.rad * 0.8, 0, 0, 6.2832, true); anyB = true; }
    if (!g.bram.length) g.bram = null;
  }
  if (anyA) g.shA = shA; if (anyB) g.shB = shB;
  return g;
}
function chunk(cx, cy) { const k = keyOf(cx, cy); let g = chunks.get(k); if (!g) chunks.set(k, g = build(cx, cy)); return g; }

/* ---------- painting ---------- */
// every tile of one kind in a chunk (and `pad` tiles round it)
function eachTile(g, pad, id, fn) {
  const TC = world.TC, TR = world.TR, tiles = world.tiles, tx0 = Math.max(0, g.cx * CH - pad), ty0 = Math.max(0, g.cy * CH - pad), tx1 = Math.min(TC - 1, (g.cx + 1) * CH - 1 + pad), ty1 = Math.min(TR - 1, (g.cy + 1) * CH - 1 + pad);
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) if (tiles[ty * TC + tx] === id) fn(tx, ty);
}
const fill = (c, p, col, rule) => { c.fillStyle = col; if (rule) c.fill(p, rule); else c.fill(p); };
const edge = (c, p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'miter'; c.stroke(p); };
// a soft shadow: only the blurred shadow of the shape lands in the picture, the shape itself is drawn far off to one side
function softShadow(c, p, k, alpha) {
  const OFF = 30000;
  c.save(); c.shadowColor = `rgba(22,32,46,${alpha})`; c.shadowBlur = 6 * k; c.shadowOffsetX = OFF; c.shadowOffsetY = 0;
  c.translate(-OFF / k, 0); c.fillStyle = '#000'; c.fill(p); c.restore();
}
// the faces of a raised thing that look toward you, darker toward the ground
function sides(c, top, z, hi, lo) {
  const steps = Math.max(2, Math.round(z / 1.6));
  for (let i = steps; i >= 1; i--) { const t = i / steps; c.save(); c.translate(0, z * t); c.fillStyle = mix(hi, lo, t); c.fill(top); c.restore(); }
}
const hexes = new Map();
function rgb(h) { let v = hexes.get(h); if (!v) hexes.set(h, v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]); return v; }
function mix(a, b, t) { const p = rgb(a), q = rgb(b); return `rgb(${Math.round(p[0] + (q[0] - p[0]) * t)},${Math.round(p[1] + (q[1] - p[1]) * t)},${Math.round(p[2] + (q[2] - p[2]) * t)})`; }
// the top of a raised thing: lit along the edges that face the light
function lidOn(c, top, light, col) { fill(c, top, light); c.save(); c.clip(top); c.translate(1.5, 1.5); fill(c, top, col); c.translate(-1.5, -1.5); }

/* ---------- the look of each biome ----------
   A generated map says which biome each tile is in (world.ground: { biomes: [ids], at: Uint8Array per tile, main }). The
   ground, its tufts and flowers, and each tree's crown follow the tile they are on; tall grass, hills, rock and rock
   faces follow the map's main biome. With no world.ground everything is drawn as a meadow, exactly as before.
   leaves: one or more [light, mid, dark] crowns (a tree picks one); under: the dark of the crown's shadow side.
   hill / rock / cliff: [top light, top, face light, face dark]. grass: tall grass. flowers: null for none. */
const MEADOW = {
  base: '#86ad58', blobs: [[179, 207, 116], [179, 207, 116], [92, 140, 64], [92, 140, 64], [201, 204, 124]],
  tuft: ['#4f7f3a', '#c3dc8a'], tufts: 1, flowers: ['#fffadc', '#ffe278', '#f6bed2'], bloom: 0.45,
  leaves: [['#b0db78', '#5b9c46', '#2a5628']], under: '#1b3a1d', shine: 'rgba(211,239,156,.7)', snowy: false,
  hill: ['#dcea9e', '#a2c268', '#8c7a48', '#5a4c2c'], htuft: ['#6b9645', '#e2efae'],
  rock: ['#c2bdb4', '#8b8680', '#5d5852', '#33302c'], cliff: ['#c9c3b8', '#a19a8e', '#736c61', '#47413a'],
  grass: { fill: '#8dab40', edge: '#5f7a2a', shade: 'rgba(50,80,20,.35)', under: ['#6b9232', '#a6c24f', '#cfdc7c'], over: ['#5d8430', '#9fbd4c', '#c9d873'], heads: '#e6dc9a' },
};
if (FO.fine) Object.assign(MEADOW, {
  leaves: [['#829557','#456848','#284648'],['#97a562','#567446','#334d42'],['#789763','#476d57','#203f45']],
  under: '#1c2a39',
  hill: ['#cfce91','#9ca36f','#807356','#51433c'], htuft: ['#647444','#e5d89e'],
});
const pal = o => Object.assign({}, MEADOW, o, { grass: Object.assign({}, MEADOW.grass, o.grass || {}) });
const SNOWCAP = ['#d4dadf', '#9ea7ae', '#69717a', '#3f454d'];          // grey rock: snow-white tops would read as snow
const PALS = {
  meadow: MEADOW,
  forest: pal({ base: '#6f9a4a', blobs: [[150, 186, 96], [150, 186, 96], [70, 112, 52], [70, 112, 52], [120, 150, 70]], tuft: ['#3f6a2e', '#a9c97a'], flowers: ['#fffadc', '#fffadc', '#f6bed2'], bloom: 0.2,
    leaves: [['#9cd070', '#4a8a3c', '#1f4a22'], ['#a8d478', '#58963f', '#265426']], under: '#152f17', hill: ['#c6dc8c', '#8fb45a', '#7a6a40', '#4e4226'], htuft: ['#5a8a40', '#d4e8a0'] }),
  autumn: pal({ base: '#9a9852', blobs: [[204, 182, 98], [190, 150, 70], [120, 128, 60], [150, 140, 64], [214, 190, 110]], tuft: ['#6c6a34', '#d8c47e'], flowers: ['#f2a03a', '#e86a2a', '#ffd25a'], bloom: 0.75,
    leaves: [['#f6c470', '#dc7c2c', '#8a3a14'], ['#f6e27a', '#d6aa2a', '#7a560e'], ['#f29070', '#c04a2a', '#6a1e12'], ['#d8d878', '#94a03a', '#4a5a1e']], under: '#3a2412', shine: 'rgba(255,236,170,.7)',
    hill: ['#e4d88c', '#bcae5c', '#8c7444', '#5a4626'], htuft: ['#8a7a3a', '#f0e0a0'],
    grass: { fill: '#b89c4c', edge: '#7a6428', shade: 'rgba(90,60,20,.3)', under: ['#8a7434', '#c8aa5a', '#e8d088'], over: ['#806c30', '#c0a254', '#e2c882'], heads: '#f2dca0' } }),
  marsh: pal({ base: '#7a9656', blobs: [[150, 172, 100], [110, 140, 80], [84, 110, 62], [84, 110, 62], [150, 150, 90]], tuft: ['#4c6a38', '#b5c98a'], flowers: ['#ffe278', '#fffadc'], bloom: 0.3,
    leaves: [['#a8cc78', '#5a8a44', '#2a4a24']], under: '#18301a', hill: ['#c8d890', '#98b062', '#7a6a42', '#4e4228'],
    grass: { fill: '#7e9a44', edge: '#4e6a26', under: ['#55752c', '#8fab46', '#bcd070'], over: ['#4e6c28', '#88a442', '#b4c86a'], heads: '#6e4a2a' } }),
  moor: pal({ base: '#8a9460', blobs: [[160, 156, 108], [168, 146, 150], [110, 118, 74], [110, 118, 74], [150, 142, 96]], tuft: ['#5e6a3a', '#c2bf8f'], flowers: ['#b48ac6', '#d6b0e0', '#fffadc'], bloom: 0.6,
    leaves: [['#a0c078', '#567e46', '#284628']], hill: ['#cfd09a', '#a2a46c', '#8a7a54', '#5a4c34'], htuft: ['#6a6a40', '#dcdab0'],
    grass: { fill: '#8a7090', edge: '#5a4466', shade: 'rgba(60,30,70,.3)', under: ['#6a5478', '#a088b0', '#c8b0d8'], over: ['#634e70', '#9a80aa', '#c4a8d4'], heads: '#e2c8ee' } }),
  tundra: pal({ base: '#b3beb6', blobs: [[214, 222, 222], [206, 214, 214], [150, 164, 152], [160, 168, 150], [188, 192, 176]], tuft: ['#6a7a70', '#eef4f2'], tufts: 0.8, flowers: null,
    leaves: [['#8ab098', '#3e6a54', '#1a382c']], under: '#24342f', shine: 'rgba(255,255,255,.85)', snowy: true,
    hill: ['#dfe6e6', '#bec9c6', '#86928e', '#58625e'], htuft: ['#7e8c88', '#f4f8f8'], rock: ['#e8eef2', '#b8c2ca', '#7a848c', '#4a525a'], cliff: SNOWCAP,
    grass: { fill: '#a8b4a0', edge: '#7a8a78', shade: 'rgba(60,80,90,.25)', under: ['#7e8e80', '#b8c6b8', '#e8f0ec'], over: ['#768678', '#b0beb0', '#e0eae6'], heads: '#f4f8f8' } }),
  taiga: pal({ base: '#98a892', blobs: [[204, 214, 212], [196, 206, 204], [118, 138, 110], [140, 150, 130], [174, 184, 170]], tuft: ['#4f6a4a', '#e8f0f0'], flowers: null,
    leaves: [['#6a9c78', '#2a5e44', '#12301f'], ['#78a682', '#33684c', '#163824']], under: '#0c2016', shine: 'rgba(255,255,255,.85)', snowy: true,
    hill: ['#eef4f2', '#c4d0c8', '#8a968c', '#5a665c'], htuft: ['#6a8070', '#f4f8f6'], rock: ['#e0e6e8', '#aeb8bc', '#747e84', '#464e54'], cliff: SNOWCAP,
    grass: { fill: '#8aa088', edge: '#5a7058', under: ['#5e7a60', '#94ae92', '#c8dac6'], over: ['#58725a', '#8ca88a', '#c0d4be'], heads: '#eef4f0' } }),
  steppe: pal({ base: '#b6ac68', blobs: [[214, 200, 130], [214, 200, 130], [160, 156, 84], [150, 150, 80], [200, 172, 110]], tuft: ['#807a3c', '#e8dca0'], flowers: ['#ffe278', '#f6bed2', '#fffadc'], bloom: 0.4,
    leaves: [['#c8d080', '#8a9a4a', '#4a5a2a']], under: '#2e3a1a', hill: ['#ece2a4', '#c8bc76', '#958a50', '#5f5530'], htuft: ['#8a8040', '#f4ecc0'],
    grass: { fill: '#c2b056', edge: '#8a7a30', shade: 'rgba(100,80,20,.3)', under: ['#9a8a3a', '#d4c060', '#ecdc90'], over: ['#94843a', '#ccb85a', '#e6d68a'], heads: '#f4e8b0' } }),
  desert: pal({ base: '#dfc28a', blobs: [[244, 222, 170], [244, 222, 170], [206, 166, 108], [214, 176, 118], [236, 196, 140]], tuft: ['#a8864a', '#f4e2b0'], tufts: 0.3, flowers: null,
    leaves: [['#b8c878', '#7a9a44', '#3a5a26']], under: '#4a3a1e', hill: ['#fae9c2', '#ebcf98', '#a8783e', '#6a4622'], htuft: ['#b8945a', '#fff0c8'],
    rock: ['#e6cca4', '#bc9e78', '#8e7052', '#5c4630'], cliff: ['#eab07c', '#c97f4f', '#9a5a34', '#62381e'],
    grass: { fill: '#ccb466', edge: '#987c3a', shade: 'rgba(110,80,30,.3)', under: ['#a08a44', '#d8c070', '#f0e0a0'], over: ['#9a8442', '#d2ba6a', '#ead89a'], heads: '#f6ecc4' } }),
  volcanic: pal({ base: '#5a524c', blobs: [[90, 82, 76], [90, 82, 76], [46, 40, 38], [46, 40, 38], [116, 82, 60]], tuft: ['#3a3430', '#8a7a6a'], tufts: 0.4, flowers: ['#ff9a3a', '#ffcf5a', '#ff6a2a'], bloom: 0.25,
    leaves: [['#8a7a6a', '#5a4a40', '#2a201a']], under: '#141010', shine: 'rgba(200,180,160,.5)', hill: ['#8a8078', '#6a625a', '#4a423c', '#2a2420'], htuft: ['#4a423c', '#9a8a7a'],
    rock: ['#6e6862', '#4e4844', '#3a3430', '#221e1c'], cliff: ['#7a726c', '#57504a', '#3a3430', '#1e1a18'],
    grass: { fill: '#7a6a50', edge: '#4a3e2c', shade: 'rgba(30,20,10,.35)', under: ['#5a4c3a', '#8a7a5e', '#b0a080'], over: ['#54463a', '#847458', '#a89878'], heads: '#d0c0a0' } }),
  blight: pal({ base: '#76785a', blobs: [[112, 114, 82], [112, 114, 82], [70, 72, 56], [70, 72, 56], [132, 112, 132]], tuft: ['#4a4a34', '#a8a480'], flowers: ['#9a7ab0', '#c4a8d8'], bloom: 0.3,
    leaves: [['#a898a8', '#6a5a70', '#2e2434'], ['#9a9a80', '#626248', '#2a2a1c']], under: '#1a1420', shine: 'rgba(220,200,230,.5)', hill: ['#b0ae88', '#8a8a64', '#6a6448', '#443e2c'], htuft: ['#5a5a40', '#c8c4a0'],
    cliff: ['#a4a494', '#7c7c6c', '#58584c', '#363630'],
    grass: { fill: '#8a8a5a', edge: '#5a5a34', shade: 'rgba(40,40,20,.35)', under: ['#5e5e3c', '#9a9868', '#c4c090'], over: ['#58583a', '#929062', '#bcb888'], heads: '#c8b8d0' } }),
};
const groundOf = () => world.ground && world.ground.at && world.ground.at.length === world.TC * world.TR ? world.ground : null;
function palAt(tx, ty) {
  if (world.ground?.biome) return PALS[world.ground.biome] || MEADOW;
  const gr = groundOf(); if (!gr) return MEADOW;
  const x = tx < 0 ? 0 : tx >= world.TC ? world.TC - 1 : tx, y = ty < 0 ? 0 : ty >= world.TR ? world.TR - 1 : ty;
  return PALS[gr.biomes[gr.at[y * world.TC + x]]] || MEADOW;
}
function theme() { const gr = groundOf(); return gr && PALS[gr.main] || MEADOW; }

// Slow drifts of lighter, lusher and drier grass across the whole field. They are soft and never change, so they are
// drawn once, small, and stretched under each chunk. On a generated map each biome's ground colour is laid down tile by
// tile and blurred, so one biome fades into the next over a few tiles.
let meadowPic = null;
function meadow() {
  const gr = groundOf();
  if (meadowPic && meadowPic.W === FO.W && meadowPic.H === FO.H && meadowPic.gr === gr) return meadowPic;
  const W = FO.W, H = FO.H, q = 0.5, BL = 170, cv = document.createElement('canvas'); cv.width = Math.ceil(W * q); cv.height = Math.ceil(H * q); cv.W = W; cv.H = H; cv.gr = gr;
  const c = cv.getContext('2d'), grads = new Map();
  const grad = b => { const k = b.join(); let gd = grads.get(k); if (!gd) { gd = c.createRadialGradient(0, 0, 0, 0, 0, 1); gd.addColorStop(0, `rgba(${b},.75)`); gd.addColorStop(0.6, `rgba(${b},.35)`); gd.addColorStop(1, `rgba(${b},0)`); grads.set(k, gd); } return gd; };
  c.scale(q, q);
  if (gr) {
    // the biome colours, two pixels to a tile, blurred three times over (a box blur thrice is close to a gaussian)
    const TC = world.TC, TR = world.TR, S = 2, w = TC * S, h = TR * S, R = new Float32Array(w * h), G = new Float32Array(w * h), B = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = rgb(palAt((x / S) | 0, (y / S) | 0).base), i = y * w + x; R[i] = p[0]; G[i] = p[1]; B[i] = p[2]; }
    const blur = (a, rad) => { const t = new Float32Array(a.length);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s2 = 0, n = 0; for (let d = -rad; d <= rad; d++) { const xx = x + d; if (xx >= 0 && xx < w) { s2 += a[y * w + xx]; n++; } } t[y * w + x] = s2 / n; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s2 = 0, n = 0; for (let d = -rad; d <= rad; d++) { const yy = y + d; if (yy >= 0 && yy < h) { s2 += t[yy * w + x]; n++; } } a[y * w + x] = s2 / n; } };
    for (const a of [R, G, B]) for (let k = 0; k < 3; k++) blur(a, 2);
    const sm = document.createElement('canvas'); sm.width = w; sm.height = h; const sx = sm.getContext('2d'), im = sx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) { im.data[i * 4] = R[i]; im.data[i * 4 + 1] = G[i]; im.data[i * 4 + 2] = B[i]; im.data[i * 4 + 3] = 255; }
    sx.putImageData(im, 0, 0);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(sm, 0, 0, W, H);
  } else { c.fillStyle = MEADOW.base; c.fillRect(0, 0, W, H); }
  for (let lj = -1; lj <= Math.floor(H / BL) + 1; lj++) for (let li = -1; li <= Math.floor(W / BL) + 1; li++) {
    const r = rng(li, lj, 7);
    for (let n = 0; n < 2; n++) {
      const x = (li + r()) * BL, y = (lj + r()) * BL, rx = 60 + r() * 90, ry = 40 + r() * 55, rot = (r() - 0.5) * 1.4, kind = Math.floor(r() * 5), p = palAt(Math.floor(x / T), Math.floor(y / T));
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); c.fillStyle = grad(p.blobs[kind]); c.beginPath(); c.arc(0, 0, 1, 0, 6.2832); c.fill(); c.restore();
    }
  }
  return meadowPic = cv;
}
function tufts(c, g, id, dark, light) {
  const sets = new Map(), set = p => { let v = sets.get(p); if (!v) sets.set(p, v = { a: new Path2D(), b: new Path2D(), p }); return v; };
  eachTile(g, 1, id, (tx, ty) => {
    const r = rng(tx, ty, 11), p = id ? null : palAt(tx, ty), n = r() < 0.42 * (p ? p.tufts : 1) ? (r() < 0.25 ? 2 : 1) : 0;
    if (!n) return;
    const st = set(p);
    for (let i = 0; i < n; i++) { const x = (tx + r()) * T, y = (ty + r()) * T, q = r() < 0.62 ? st.a : st.b; q.moveTo(x, y); q.lineTo(x - 1.6, y - 3.6); q.moveTo(x, y); q.lineTo(x + 0.2, y - 4.6); q.moveTo(x, y); q.lineTo(x + 1.8, y - 3.4); }
  });
  c.save(); c.lineWidth = 0.9; c.lineCap = 'round'; c.globalAlpha = 0.7;
  for (const { a, b, p } of sets.values()) { c.strokeStyle = p ? p.tuft[0] : dark; c.stroke(a); c.strokeStyle = p ? p.tuft[1] : light; c.stroke(b); }
  c.restore();
}
function scatter(c, g) {                         // pebbles and patches of flowers on open grass
  eachTile(g, 1, 0, (tx, ty) => {
    const r = rng(tx, ty, 12); if (r() > 0.022) return;
    const x = (tx + r()) * T, y = (ty + r()) * T, s = 1.6 + r() * 1.8;
    c.fillStyle = 'rgba(20,32,10,.3)'; c.beginPath(); c.ellipse(x + 1.4, y + 1.8, s, s * 0.6, 0, 0, 6.2832); c.fill();
    c.fillStyle = '#a8a296'; c.beginPath(); c.ellipse(x, y, s, s * 0.7, 0, 0, 6.2832); c.fill();
    c.fillStyle = '#d6d1c6'; c.beginPath(); c.ellipse(x - s * 0.25, y - s * 0.25, s * 0.5, s * 0.3, 0, 0, 6.2832); c.fill();
  });
  const FL = 110, S = CH * T;
  for (let lj = Math.floor((g.y0 - 40) / FL); lj <= Math.floor((g.y0 + S + 40) / FL); lj++) for (let li = Math.floor((g.x0 - 40) / FL); li <= Math.floor((g.x0 + S + 40) / FL); li++) {
    const r = rng(li, lj, 13), p0 = palAt(Math.floor((li + 0.5) * FL / T), Math.floor((lj + 0.5) * FL / T)); if (r() > p0.bloom || !p0.flowers) continue;
    const x = (li + r()) * FL, y = (lj + r()) * FL, n = 4 + Math.floor(r() * 6); c.fillStyle = p0.flowers[Math.floor(r() * 3) % p0.flowers.length]; c.beginPath();
    for (let i = 0; i < n; i++) { const fx = x + (r() + r() + r() - 1.5) * 18, fy = y + (r() + r() + r() - 1.5) * 13; if (tileAt(Math.floor(fx / T), Math.floor(fy / T)) === 0) { c.moveTo(fx + 1.3, fy); c.arc(fx, fy, 1.3, 0, 6.2832); } }
    c.fill();
  }
}

let grain = null;
function grainPattern(c, k) {                    // a little noise over everything, so flat colour reads as a painted surface
  if (!grain) {
    const n = 96, cv = document.createElement('canvas'); cv.width = cv.height = n;
    const x = cv.getContext('2d'), im = x.createImageData(n, n);
    for (let i = 0; i < n * n; i++) { const v = Math.floor(hash2(i % n, (i / n) | 0, 3) * 255); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    x.putImageData(im, 0, 0); grain = c.createPattern(cv, 'repeat');
  }
  if (grain.setTransform) grain.setTransform(new DOMMatrix().scale(1 / k));
  return grain;
}

/* ---------- what lies on each kind of ground ---------- */
function puddles(c, g) {
  eachTile(g, 1, idx('mud'), (tx, ty) => {
    const r = rng(tx, ty, 14); if (r() > 0.32) return;
    const s = 3 + r() * 4, x = tx * T + s + r() * (T - 2 * s), y = ty * T + s * 0.5 + r() * (T - s);      // (kept inside its tile)
    c.fillStyle = 'rgba(74,54,38,.75)'; c.beginPath(); c.ellipse(x, y, s, s * 0.5, 0, 0, 6.2832); c.fill();
    c.strokeStyle = 'rgba(201,214,218,.6)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x - s * 0.6, y - s * 0.15); c.quadraticCurveTo(x - s * 0.1, y - s * 0.45, x + s * 0.4, y - s * 0.15); c.stroke();
  });
}
function pebbles(c, g) {
  c.fillStyle = '#a38252'; c.beginPath();
  eachTile(g, 1, idx('road'), (tx, ty) => { if (deckAt(tx, ty)) return; const r = rng(tx, ty, 16); for (let i = 0; i < 2; i++) { const x = (tx + r()) * T, y = (ty + r()) * T, s = 0.8 + r() * 1.1; c.moveTo(x + s, y); c.ellipse(x, y, s, s * 0.7, 0, 0, 6.2832); } });
  c.fill();
}
function stones(c, g) {
  eachTile(g, 1, idx('pit'), (tx, ty) => {
    const r = rng(tx, ty, 15); if (r() > 0.3) return;
    const x = (tx + r()) * T, y = (ty + r()) * T, s = 1.5 + r() * 2.5;
    c.fillStyle = '#4a3a2b'; c.beginPath(); c.ellipse(x, y, s, s * 0.65, 0, 0, 6.2832); c.fill(); c.fillStyle = '#8a745a'; c.beginPath(); c.ellipse(x - s * 0.2, y - s * 0.25, s * 0.5, s * 0.3, 0, 0, 6.2832); c.fill();
  });
}
function cracks(c, g) {
  const cr = new Path2D(), gl = new Path2D();
  eachTile(g, 1, idx('ice'), (tx, ty) => {
    const r = rng(tx, ty, 17), x = (tx + r()) * T, y = (ty + r()) * T;
    if (r() < 0.3) { cr.moveTo(x, y); let px = x, py = y; for (let i = 0; i < 3; i++) { px += (r() - 0.5) * 16; py += (r() - 0.3) * 10; cr.lineTo(px, py); } }
    if (r() < 0.22) { const gx = (tx + r()) * T, gy = (ty + r()) * T; gl.moveTo(gx, gy); gl.lineTo(gx + 5, gy - 5); gl.moveTo(gx + 3, gy + 1); gl.lineTo(gx + 6, gy - 2); }
  });
  c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 0.7; c.strokeStyle = 'rgba(134,182,209,.85)'; c.stroke(cr); c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(gl);
}
function ripples(c, g) {
  const rp = new Path2D();
  eachTile(g, 1, idx('water'), (tx, ty) => { const r = rng(tx, ty, 18); if (r() > 0.14) return; const x = (tx + r()) * T, y = (ty + r()) * T, l = 5 + r() * 6; rp.moveTo(x, y); rp.quadraticCurveTo(x + l / 2, y - l / 3, x + l, y); });
  c.lineCap = 'round'; c.lineWidth = 1; c.strokeStyle = 'rgba(201,236,245,.6)'; c.stroke(rp);
}
function molten(c, g) {
  const x0 = g.x0, y0 = g.y0, S = CH * T;
  // slow drifts: brighter where it wells up, darker where it is cooling
  const BL = 90, hot = c.createRadialGradient(0, 0, 0, 0, 0, 1), cool = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  hot.addColorStop(0, 'rgba(255,214,92,.85)'); hot.addColorStop(0.5, 'rgba(255,170,50,.4)'); hot.addColorStop(1, 'rgba(255,150,40,0)');
  cool.addColorStop(0, 'rgba(150,40,10,.6)'); cool.addColorStop(0.6, 'rgba(170,50,12,.3)'); cool.addColorStop(1, 'rgba(170,50,12,0)');
  for (let lj = Math.floor((y0 - 70) / BL); lj <= Math.floor((y0 + S + 70) / BL); lj++) for (let li = Math.floor((x0 - 70) / BL); li <= Math.floor((x0 + S + 70) / BL); li++) {
    const r = rng(li, lj, 25);
    for (let n = 0; n < 2; n++) { const x = (li + r()) * BL, y = (lj + r()) * BL, rx = 30 + r() * 40, ry = 18 + r() * 26, rot = (r() - 0.5) * 2; c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); c.fillStyle = n ? cool : hot; c.beginPath(); c.arc(0, 0, 1, 0, 6.2832); c.fill(); c.restore(); }
  }
  const veins = new Path2D();
  eachTile(g, 1, idx('lava'), (tx, ty) => {
    const r = rng(tx, ty, 19), x = (tx + r()) * T, y = (ty + r()) * T;
    if (r() < 0.1) {                               // a plate of cooled crust, glowing round its edge
      const s = 5 + r() * 6, a0 = r() * 6.28, pl = new Path2D();
      for (let i = 0; i < 6; i++) { const a = a0 + i * 1.047, d = s * (0.7 + r() * 0.5); if (i) pl.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7); else pl.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7); }
      pl.closePath(); c.lineJoin = 'round'; c.lineWidth = 2.2; c.strokeStyle = 'rgba(255,206,96,.8)'; c.stroke(pl); fill(c, pl, '#4a2018'); c.fillStyle = 'rgba(110,56,40,.8)'; c.beginPath(); c.ellipse(x - s * 0.15, y - s * 0.12, s * 0.4, s * 0.22, 0, 0, 6.2832); c.fill();
    }
    if (r() < 0.22) { const vx = (tx + r()) * T, vy = (ty + r()) * T, l = 7 + r() * 10, a = r() * 6.28; veins.moveTo(vx, vy); veins.quadraticCurveTo(vx + Math.cos(a + 0.6) * l * 0.6, vy + Math.sin(a + 0.6) * l * 0.6, vx + Math.cos(a) * l, vy + Math.sin(a) * l); }
  });
  c.lineCap = 'round'; c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,228,130,.7)'; c.stroke(veins);
}

// tall grass: a thick crop of blades. The ones drawn again over the fighters (`over`) are what they stand half hidden in.
function blades(c, g, over) {
  const P = [new Path2D(), new Path2D(), new Path2D()], heads = new Path2D();
  eachTile(g, 1, idx('grass'), (tx, ty) => {
    const r = rng(tx, ty, over ? 31 : 30), n = over ? (r() < 0.55 ? 2 : 0) : 9;
    for (let i = 0; i < n; i++) {
      const x = (tx + r()) * T, y = (ty + 0.15 + r() * 0.85) * T, h = (over ? 10 : 6) + r() * 5, lean = (r() - 0.5) * 6, q = P[Math.floor(r() * 3)];
      const fan = over ? 3 : 1;
      for (let f = 0; f < fan; f++) { const l = lean + (f - (fan - 1) / 2) * 3.4; q.moveTo(x, y); q.quadraticCurveTo(x + l * 0.2, y - h * 0.6, x + l, y - h + Math.abs(f - (fan - 1) / 2) * 1.5); }
      if (r() < (over ? 0.5 : 0.12)) { heads.moveTo(x + lean + 1.1, y - h); heads.ellipse(x + lean, y - h, 1.1, 1.9, lean * 0.08, 0, 6.2832); }
    }
  });
  c.save(); c.lineCap = 'round'; c.lineWidth = over ? 1.5 : 1.2;
  const gs = theme().grass, cols = over ? gs.over : gs.under;
  for (let i = 0; i < 3; i++) { c.strokeStyle = cols[i]; c.stroke(P[i]); }
  c.fillStyle = gs.heads; c.fill(heads);
  c.restore();
}
// thorns: a thicket of low bramble bushes, drawn the way the trees are (a dark underside, a lit crown, no outline round
// the patch), with pale spikes standing out of every one. One bush to a tile, off-centre and of its
// own size so the edge of a thicket is ragged, and a smaller one wherever four tiles meet.
function bramblesNear(g) {
  const id = idx('thorns'), out = [], is = (tx, ty) => tileAt(tx, ty) === id;
  eachTile(g, 2, id, (tx, ty) => {
    const r = rng(tx, ty, 32);
    if (is(tx + 1, ty) && is(tx, ty + 1) && is(tx + 1, ty + 1)) out.push({ x: (tx + 1) * T + (r() - 0.5) * 3, y: (ty + 1) * T + (r() - 0.5) * 3, rad: 6 + r() * 2.5, main: 0 });
    const rad = 8 + r() * 3.2, x = (tx + 0.5) * T + (r() - 0.5) * 5, y = (ty + 0.5) * T + (r() - 0.5) * 5, a0 = r() * 6.28, spikes = [], leaves = [];
    for (let i = 0; i < 4; i++) spikes.push(a0 + i * 1.5708 + (r() - 0.5) * 0.7);
    for (let i = 0; i < 2; i++) leaves.push([x + (r() - 0.5) * rad, y + (r() - 0.2) * rad * 0.8, 1 + r() * 0.8]);
    out.push({ x, y, rad, main: 1, spikes, leaves });
  });
  return out.sort((p, q) => p.main - q.main || p.y - q.y);          // the small ones behind, then back to front
}
function brambles(c, g) {
  const under = new Path2D(), spikes = new Path2D(), leaves = new Path2D();
  for (const { x, y, rad } of g.bram) { under.moveTo(x + 1 + rad * 1.07, y + 1.8); under.arc(x + 1, y + 1.8, rad * 1.07, 0, 6.2832); }
  fill(c, under, '#1d351a');
  const leaf = c.createRadialGradient(-0.32, -0.44, 0, -0.32, -0.44, 1.56);
  leaf.addColorStop(0, '#b4d273'); leaf.addColorStop(0.5, '#628f3c'); leaf.addColorStop(1, '#2f4f24');
  c.fillStyle = leaf;
  for (const b of g.bram) {
    const { x, y, rad } = b;
    c.save(); c.translate(x, y); c.scale(rad, rad); c.beginPath(); c.arc(0, 0, 1, 0, 6.2832); c.fill(); c.restore();
    if (!b.main) continue;
    for (const a of b.spikes) {                                     // spikes, out through the leaves
      const ca = Math.cos(a), sa = Math.sin(a), r0 = rad * 0.66, r1 = rad + 2.2;
      spikes.moveTo(x + ca * r0 - sa * 1.05, y + sa * r0 + ca * 1.05); spikes.lineTo(x + ca * r1, y + sa * r1); spikes.lineTo(x + ca * r0 + sa * 1.05, y + sa * r0 - ca * 1.05); spikes.closePath();
    }
    for (const [lx, ly, q] of b.leaves) { leaves.moveTo(lx + q, ly); leaves.arc(lx, ly, q, 0, 6.2832); }
  }
  c.save();
  fill(c, leaves, 'rgba(42,74,34,.55)');
  c.lineJoin = 'round'; c.lineWidth = 0.7; c.strokeStyle = '#3a3320'; c.stroke(spikes); fill(c, spikes, '#f1e8c4');
  c.restore();
}
// oil: the colours that swim on it, and a hard glint or two
function sheen(c, g) {
  const A = new Path2D(), B = new Path2D(), C = new Path2D(), glint = new Path2D();
  eachTile(g, 1, idx('oil'), (tx, ty) => {
    const r = rng(tx, ty, 33); if (r() > 0.5) return;
    const x = (tx + r()) * T, y = (ty + r()) * T, l = 7 + r() * 9, b = (r() - 0.5) * 7, q = [A, B, C][Math.floor(r() * 3)];
    q.moveTo(x, y); q.quadraticCurveTo(x + l / 2, y + b, x + l, y + (r() - 0.5) * 3);
    if (r() < 0.3) { const gx = (tx + r()) * T, gy = (ty + r()) * T; glint.moveTo(gx, gy); glint.lineTo(gx + 3.5, gy - 1.2); }
  });
  c.save(); c.lineCap = 'round'; c.lineWidth = 2.2;
  c.strokeStyle = 'rgba(150,120,235,.55)'; c.stroke(A); c.strokeStyle = 'rgba(70,200,190,.45)'; c.stroke(B); c.strokeStyle = 'rgba(240,190,110,.4)'; c.stroke(C);
  c.lineWidth = 1.1; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(glint);
  c.restore();
}
// snow: the shadowed side of soft drifts
function drifts(c, g) {
  const arcs = new Path2D(), dots = new Path2D();
  eachTile(g, 1, idx('snow'), (tx, ty) => {
    const r = rng(tx, ty, 34);
    if (r() < 0.3) { const x = (tx + r()) * T, y = (ty + r()) * T, l = 8 + r() * 10; arcs.moveTo(x, y); arcs.quadraticCurveTo(x + l / 2, y + 3 + r() * 3, x + l, y); }
    if (r() < 0.25) { const x = (tx + r()) * T, y = (ty + r()) * T; dots.moveTo(x + 0.9, y); dots.arc(x, y, 0.9, 0, 6.2832); }
  });
  c.save(); c.lineCap = 'round'; c.lineWidth = 1.6; c.strokeStyle = 'rgba(150,182,214,.55)'; c.stroke(arcs); c.fillStyle = 'rgba(160,190,220,.7)'; c.fill(dots); c.restore();
}
// metal: plates two tiles across, a groove between them, a rivet in each corner, and light sliding across some
function plates(c, g) {
  const groove = new Path2D(), lip = new Path2D(), rivet = new Path2D(), spark = new Path2D(), P = 2 * T;
  eachTile(g, 1, idx('metal'), (tx, ty) => {
    const x = tx * T, y = ty * T;
    if (tx % 2 === 0) { groove.moveTo(x, y); groove.lineTo(x, y + T); lip.moveTo(x + 1.1, y); lip.lineTo(x + 1.1, y + T); }
    if (ty % 2 === 0) { groove.moveTo(x, y); groove.lineTo(x + T, y); lip.moveTo(x, y + 1.1); lip.lineTo(x + T, y + 1.1); }
    const cx = x + (tx % 2 === 0 ? 4 : T - 4), cy = y + (ty % 2 === 0 ? 4 : T - 4);
    rivet.moveTo(cx + 1.3, cy); rivet.arc(cx, cy, 1.3, 0, 6.2832); spark.moveTo(cx - 0.1, cy - 0.5); spark.arc(cx - 0.5, cy - 0.5, 0.5, 0, 6.2832);
    if (tx % 2 === 0 && ty % 2 === 0 && hash2(tx, ty, 35) < 0.4) { c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(x + P * 0.45, y + 3); c.lineTo(x + P * 0.7, y + 3); c.lineTo(x + P * 0.4, y + P - 3); c.lineTo(x + P * 0.15, y + P - 3); c.closePath(); c.fill(); }
  });
  c.save(); c.lineWidth = 1.2; c.strokeStyle = '#5d6874'; c.stroke(groove); c.lineWidth = 0.8; c.strokeStyle = 'rgba(226,233,240,.75)'; c.stroke(lip);
  c.fillStyle = '#4a5460'; c.fill(rivet); c.fillStyle = 'rgba(236,241,246,.9)'; c.fill(spark); c.restore();
}
// floorboards: planks along the room's longer way, joints staggered, each board its own shade of brown
function boards(c, g) {
  const lines = new Path2D(), ends = new Path2D(), nails = new Path2D(), fl = idx('floor');
  eachTile(g, 1, fl, (tx, ty) => {
    const x = tx * T, y = ty * T, across = runsLong(tx, ty, fl);
    for (let i = 0; i < 4; i++) {
      const h = hash2(across ? ty * 4 + i : tx * 4 + i, across ? (tx + i * 3) >> 2 : (ty + i * 3) >> 2, 40);
      c.fillStyle = mix('#c49560', '#a87a45', h);
      if (across) { c.fillRect(x, y + i * 5, T, 5.2); lines.moveTo(x, y + i * 5 + 0.3); lines.lineTo(x + T, y + i * 5 + 0.3); }
      else { c.fillRect(x + i * 5, y, 5.2, T); lines.moveTo(x + i * 5 + 0.3, y); lines.lineTo(x + i * 5 + 0.3, y + T); }
      if ((across ? tx : ty) % 4 === i) {               // the end of a board, staggered from its neighbours'
        if (across) { ends.moveTo(x + 0.4, y + i * 5); ends.lineTo(x + 0.4, y + i * 5 + 5); nails.moveTo(x + 2.4, y + i * 5 + 2.6); nails.arc(x + 2, y + i * 5 + 2.6, 0.5, 0, 6.2832); }
        else { ends.moveTo(x + i * 5, y + 0.4); ends.lineTo(x + i * 5 + 5, y + 0.4); nails.moveTo(x + i * 5 + 3.1, y + 2); nails.arc(x + i * 5 + 2.6, y + 2, 0.5, 0, 6.2832); }
      }
    }
  });
  c.save(); c.lineWidth = 0.75; c.strokeStyle = 'rgba(78,50,24,.7)'; c.stroke(lines); c.stroke(ends); c.fillStyle = 'rgba(60,40,22,.8)'; c.fill(nails); c.restore();
}
// which way a floor runs at a tile: along the longer side of the stretch of floor through it
function runsLong(tx, ty, id) {
  let a = 0, b = 0;
  for (let d = 1; d < 6 && tileAt(tx - d, ty) === id; d++) a++; for (let d = 1; d < 6 && tileAt(tx + d, ty) === id; d++) a++;
  for (let d = 1; d < 6 && tileAt(tx, ty - d) === id; d++) b++; for (let d = 1; d < 6 && tileAt(tx, ty + d) === id; d++) b++;
  return a >= b;
}
// flagstones: big uneven slabs, a few to a tile, each a slightly different stone
function flags(c, g) {
  const joints = new Path2D(), moss = new Path2D(), pv = idx('paving');
  const cut = (tx, ty) => { const r = rng(tx, ty, 41); return [8 + r() * 4, 8 + r() * 4]; };      // where a tile's slabs meet
  eachTile(g, 1, pv, (tx, ty) => {
    const x = tx * T, y = ty * T, [mx, my] = cut(tx, ty), r = rng(tx, ty, 42), split = r() < 0.5;
    const slabs = split ? [[x, y, mx, T], [x + mx, y, T - mx, my], [x + mx, y + my, T - mx, T - my]] : [[x, y, T, my], [x, y + my, mx, T - my], [x + mx, y + my, T - mx, T - my]];
    for (const [sx, sy, sw, sh] of slabs) { c.fillStyle = mix('#d8d2c6', '#bdb5a7', r()); c.fillRect(sx, sy, sw, sh); joints.rect(sx + 0.4, sy + 0.4, sw, sh); }
    if (r() < 0.12) { const mx2 = x + r() * T, my2 = y + r() * T; moss.moveTo(mx2 + 2.5, my2); moss.ellipse(mx2, my2, 2.5, 1.6, r() * 3, 0, 6.2832); }
  });
  c.save(); c.lineWidth = 0.9; c.strokeStyle = 'rgba(110,104,96,.75)'; c.stroke(joints); c.fillStyle = 'rgba(120,150,90,.35)'; c.fill(moss); c.restore();
}
// bog: dark pools in it, scum, and bubbles of gas coming up
function scum(c, g) {
  const pools = new Path2D(), film = new Path2D(), bub = new Path2D(), shine = new Path2D();
  eachTile(g, 1, idx('bog'), (tx, ty) => {
    const r = rng(tx, ty, 36);
    if (r() < 0.3) { const x = (tx + r()) * T, y = (ty + r()) * T, s = 4 + r() * 5; pools.moveTo(x + s, y); pools.ellipse(x, y, s, s * 0.6, r() * 3, 0, 6.2832); }
    if (r() < 0.3) { const x = (tx + r()) * T, y = (ty + r()) * T, l = 5 + r() * 7; film.moveTo(x, y); film.quadraticCurveTo(x + l / 2, y - 2, x + l, y + (r() - 0.5) * 2); }
    if (r() < 0.28) { const x = (tx + r()) * T, y = (ty + r()) * T, s = 1.4 + r() * 1.8; bub.moveTo(x + s, y); bub.arc(x, y, s, 0, 6.2832); shine.moveTo(x - s * 0.2, y - s * 0.4); shine.arc(x - s * 0.4, y - s * 0.4, s * 0.3, 0, 6.2832); }
  });
  c.save(); c.fillStyle = 'rgba(48,66,22,.5)'; c.fill(pools);
  c.lineCap = 'round'; c.lineWidth = 1.3; c.strokeStyle = 'rgba(196,216,120,.6)'; c.stroke(film);
  c.fillStyle = 'rgba(170,200,90,.55)'; c.fill(bub); c.lineWidth = 0.8; c.strokeStyle = '#3f5420'; c.stroke(bub); c.fillStyle = 'rgba(240,250,200,.9)'; c.fill(shine);
  c.restore();
}

function paintGround(c, g, k) {
  const x0 = g.x0, y0 = g.y0, S = CH * T;
  const th = theme();
  c.drawImage(meadow(), 0, 0, FO.W, FO.H);
  tufts(c, g, 0, '#4f7f3a', '#c3dc8a'); scatter(c, g);

  // flat: a rim, the surface, a slight shade along the top and left
  if (g.mud) { const p = g.mud.path; edge(c, p, '#6b5132', 3); c.save(); c.clip(p); fill(c, p, '#7d5c3b'); fill(c, g.mud.shade, 'rgba(40,26,14,.42)', 'evenodd'); puddles(c, g); c.restore(); }
  if (g.road) { const p = g.road.path; edge(c, p, '#80603a', 3); c.save(); c.clip(p); fill(c, p, '#dfc28c'); edge(c, p, '#d4b47d', 10); fill(c, g.road.shade, 'rgba(96,64,30,.34)', 'evenodd'); pebbles(c, g); c.restore(); }

  if (g.snow) { const p = g.snow.path; edge(c, p, '#a9bccd', 2.6); c.save(); c.clip(p); fill(c, p, '#f6fafc'); edge(c, p, '#e2ecf4', 9); fill(c, g.snow.shade, 'rgba(120,160,200,.3)', 'evenodd'); drifts(c, g); c.restore(); }
  if (g.metal) { const p = g.metal.path; edge(c, p, '#3d4651', 3.2); c.save(); c.clip(p); fill(c, p, '#9aa5b1'); plates(c, g); fill(c, g.metal.shade, 'rgba(30,38,48,.4)', 'evenodd'); c.restore(); }
  if (g.floor) { const p = g.floor.path; edge(c, p, '#5a3a1e', 3); c.save(); c.clip(p); fill(c, p, '#b98a55'); boards(c, g); fill(c, g.floor.shade, 'rgba(60,36,14,.45)', 'evenodd'); c.restore(); }
  if (g.paving) { const p = g.paving.path; edge(c, p, '#6e6a62', 3); c.save(); c.clip(p); fill(c, p, '#cfc8bb'); flags(c, g); fill(c, g.paving.shade, 'rgba(60,56,50,.38)', 'evenodd'); c.restore(); }
  if (g.oil) { const p = g.oil.path; edge(c, p, '#15121a', 3); c.save(); c.clip(p); fill(c, p, '#231e2b'); edge(c, p, '#2f2a38', 9); sheen(c, g); c.restore(); }
  if (g.grass) { const p = g.grass.path, gs = th.grass; edge(c, p, gs.edge, 3); c.save(); c.clip(p); fill(c, p, gs.fill); fill(c, g.grass.shade, gs.shade, 'evenodd'); blades(c, g, false); c.restore(); }

  // low: one hole for everything cut into the ground. An earth lip round it, each kind's floor, then the far walls in shadow.
  if (g.low) {
    const hole = g.low.path;
    edge(c, hole, '#5f4429', 3.4);
    // (the bands follow the edge of the hole, not the line between two kinds of floor)
    if (g.pit) { c.save(); c.clip(g.pit); fill(c, g.pit, '#614d39'); edge(c, hole, '#6a5540', 14); stones(c, g); c.restore(); }
    if (g.ice) { c.save(); c.clip(g.ice); fill(c, g.ice, '#e1f1f8'); edge(c, hole, '#d3e8f3', 12); cracks(c, g); c.restore(); }
    if (g.water) { c.save(); c.clip(g.water); fill(c, g.water, '#2f7ca4'); edge(c, hole, '#3a8fb2', 18); edge(c, hole, '#4fa3bf', 8); ripples(c, g); c.restore(); }
    if (g.bog) { c.save(); c.clip(g.bog); fill(c, g.bog, '#6a8a2c'); edge(c, hole, '#7c9a3a', 18); edge(c, hole, '#93ad48', 8); scum(c, g); c.restore(); }
    if (g.lava) { c.save(); c.clip(g.lava); fill(c, g.lava, '#f2700f'); edge(c, hole, '#e8590c', 18); edge(c, hole, '#c9400d', 8); molten(c, g); c.restore(); }
    c.save(); c.clip(hole); fill(c, g.low.wall, 'rgba(16,12,10,.5)', 'evenodd'); c.restore();
  }

  // raised
  if (g.shA) softShadow(c, g.shA, k, 0.34);
  if (g.hill) {
    const p = g.hill.top;
    sides(c, p, Z.hill, th.hill[2], th.hill[3]); lidOn(c, p, th.hill[0], th.hill[1]); c.restore();
    tufts(c, g, idx('hill'), th.htuft[0], th.htuft[1]);
  }
  if (g.shB) softShadow(c, g.shB, k, 0.4);
  if (g.bram) brambles(c, g);                    // (low bushes: their shadows are under them, and whatever is built stands over them)
  // every face that looks toward you first, then every top: a thing standing in front then covers the side of the one behind it
  if (g.bridge) sides(c, g.bridge.top, Z.bridge, g.bridge.stone ? '#4a4641' : '#6b4524', g.bridge.stone ? '#2d2a27' : '#3f2812');
  if (g.rock) sides(c, g.rock.top, Z.rock, th.rock[2], th.rock[3]);
  if (g.cliff) sides(c, g.cliff.top, Z.cliff, th.cliff[2], th.cliff[3]);
  if (g.hedge) sides(c, g.hedge.top, Z.hedge, '#2f5c2c', '#1a361a');
  if (g.barricade) sides(c, g.barricade.top, Z.barricade, '#6b4a28', '#3a2612');
  if (g.statue) sides(c, g.statue.top, Z.statue, '#727686', '#474a57');
  if (g.wall) sides(c, g.wall.top, Z.wall, '#877f72', '#544e45');
  if (g.rock) {
    const p = g.rock.top;
    lidOn(c, p, th.rock[0], th.rock[1]);
    eachTile(g, 1, idx('rock'), (tx, ty) => {
      const r = rng(tx, ty, 20), x = (tx + 0.2 + r() * 0.6) * T, y = (ty + 0.2 + r() * 0.6) * T, s = 4 + r() * 5, a = r() * 6.28;
      c.fillStyle = r() < 0.5 ? 'rgba(176,171,162,.7)' : 'rgba(98,93,87,.6)'; c.beginPath();
      c.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s); c.lineTo(x + Math.cos(a + 2.2) * s * 0.8, y + Math.sin(a + 2.2) * s * 0.8); c.lineTo(x + Math.cos(a + 4.1) * s * 0.9, y + Math.sin(a + 4.1) * s * 0.9); c.closePath(); c.fill();
    });
    c.restore();
  }
  if (g.cliff) {
    const p = g.cliff.top, cr = new Path2D(), lit = new Path2D();
    lidOn(c, p, th.cliff[0], th.cliff[1]);
    eachTile(g, 1, idx('cliff'), (tx, ty) => {
      const r = rng(tx, ty, 26), x = tx * T, y = ty * T;
      if (r() < 0.7) { const a = r() * 6.28, x1 = x + 4 + r() * 12, y1 = y + 4 + r() * 12, l = 5 + r() * 7; cr.moveTo(x1, y1); cr.lineTo(x1 + Math.cos(a) * l * 0.5, y1 + Math.sin(a) * l * 0.5 + 1.5); cr.lineTo(x1 + Math.cos(a) * l, y1 + Math.sin(a) * l); }
      if (r() < 0.5) { const sx = x + 3 + r() * 13, sy = y + 3 + r() * 13, ss = 2 + r() * 2.5; lit.moveTo(sx + ss, sy); lit.ellipse(sx, sy, ss, ss * 0.7, r(), 0, 6.2832); }
    });
    c.lineWidth = 1; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = th.cliff[3]; c.globalAlpha = 0.45; c.stroke(cr); c.globalAlpha = 1;
    fill(c, lit, th.cliff[0]);
    c.restore();
  }
  if (g.hedge) {
    const p = g.hedge.top;
    lidOn(c, p, '#93c56c', '#4f8c45');
    const a = new Path2D(), b = new Path2D();
    eachTile(g, 1, idx('hedge'), (tx, ty) => { const r = rng(tx, ty, 21); for (let i = 0; i < 6; i++) { const x = (tx + r()) * T, y = (ty + r()) * T, s = 1.6 + r() * 1.8, q = i % 2 ? a : b; q.moveTo(x + s, y); q.arc(x, y, s, 0, 6.2832); } });
    fill(c, a, 'rgba(116,176,92,.8)'); fill(c, b, 'rgba(52,104,50,.7)');
    c.restore();
  }
  if (g.bridge) {
    const p = g.bridge.top, lava = idx('lava'), stone = g.bridge.stone;
    c.save(); c.clip(p);
    const lines = new Path2D(), cuts = new Path2D();
    eachTile(g, 1, idx('road'), (tx, ty) => {
      const d = deckAt(tx, ty); if (!d) return;
      const x = tx * T, y = ty * T;
      if ((d & 127) === lava) {                    // stone slabs over lava
        c.fillStyle = mix('#8f8a84', '#7a756f', hash2(tx, ty, 22)); c.fillRect(x, y, T, T);
        cuts.moveTo(x, y + 0.4); cuts.lineTo(x + T, y + 0.4); cuts.moveTo(x, y + T / 2); cuts.lineTo(x + T, y + T / 2);
        cuts.moveTo(x + 6, y); cuts.lineTo(x + 6, y + T / 2); cuts.moveTo(x + 15, y + T / 2); cuts.lineTo(x + 15, y + T);
      } else if (runsAcross(tx, ty)) {             // boards lie across the way people walk, each one the full width of the deck
        for (let i = 0; i < 4; i++) { c.fillStyle = mix('#b98a55', '#9c7040', hash2(tx * 4 + i, 0, 22)); c.fillRect(x + i * 5, y, 5.2, T); lines.moveTo(x + i * 5 + 0.3, y); lines.lineTo(x + i * 5 + 0.3, y + T); }
      } else {
        for (let i = 0; i < 4; i++) { c.fillStyle = mix('#b98a55', '#9c7040', hash2(0, ty * 4 + i, 22)); c.fillRect(x, y + i * 5, T, 5.2); lines.moveTo(x, y + i * 5 + 0.3); lines.lineTo(x + T, y + i * 5 + 0.3); }
      }
    });
    c.lineWidth = 0.7; c.strokeStyle = 'rgba(74,48,24,.75)'; c.stroke(lines); c.strokeStyle = 'rgba(50,46,56,.7)'; c.stroke(cuts);
    c.translate(-1.2, -1.2); c.lineWidth = 2.4; c.lineJoin = 'miter'; c.strokeStyle = stone ? 'rgba(190,186,196,.55)' : 'rgba(226,186,130,.6)'; c.stroke(p);     // a worn edge
    c.restore();
  }
  if (g.barricade) {
    const p = g.barricade.top;
    fill(c, p, '#7d5830');
    const base = new Path2D(), hi = new Path2D(), ring = new Path2D();
    eachTile(g, 1, idx('barricade'), (tx, ty) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const x = tx * T + 5 + i * 10, y = ty * T + 5 + j * 10; base.moveTo(x + 4.6, y); base.arc(x, y, 4.6, 0, 6.2832); hi.moveTo(x + 1.4, y - 1.3); hi.arc(x - 1, y - 1.3, 2.4, 0, 6.2832); ring.moveTo(x + 2.2, y); ring.arc(x, y, 2.2, 0, 6.2832); } });
    fill(c, base, '#b08654'); c.lineWidth = 0.8; c.strokeStyle = '#46301a'; c.stroke(base); fill(c, hi, 'rgba(222,186,136,.8)'); c.lineWidth = 0.5; c.strokeStyle = 'rgba(122,86,48,.8)'; c.stroke(ring);
  }
  if (g.statue) {
    const p = g.statue.top;
    lidOn(c, p, '#eceef4', '#b3b7c5');
    eachTile(g, 1, idx('statue'), (tx, ty) => {
      const r = rng(tx, ty, 23), x = tx * T, y = ty * T, st = idx('statue');
      if (r() < 0.5) { c.fillStyle = 'rgba(118,150,96,.5)'; c.beginPath(); c.ellipse(x + r() * T, y + r() * T, 3 + r() * 3, 2 + r() * 2, r() * 3, 0, 6.2832); c.fill(); }
      if (tileAt(tx - 1, ty) === st || tileAt(tx + 1, ty) === st || tileAt(tx, ty - 1) === st || tileAt(tx, ty + 1) === st) return;     // a slab, not a figure
      const cx = x + T / 2, cy = y + T / 2;
      c.fillStyle = 'rgba(60,64,78,.35)'; c.beginPath(); c.ellipse(cx + 1.6, cy + 3.2, 6.4, 4, 0, 0, 6.2832); c.fill();
      c.fillStyle = '#9da1b0'; c.beginPath(); c.ellipse(cx, cy + 1.6, 6.2, 3.8, 0, 0, 6.2832); c.fill();                         // shoulders
      c.fillStyle = '#d5d8e2'; c.beginPath(); c.arc(cx, cy - 0.6, 3.6, 0, 6.2832); c.fill(); c.fillStyle = '#f4f5f9'; c.beginPath(); c.arc(cx - 1, cy - 1.6, 1.5, 0, 6.2832); c.fill();
    });
    c.restore();
  }
  if (g.wall) {
    const p = g.wall.top;
    lidOn(c, p, '#f3eee2', '#c9c1b2');
    const joints = new Path2D();
    eachTile(g, 1, idx('wall'), (tx, ty) => {
      const x = tx * T, y = ty * T, r = rng(tx, ty, 24);
      if (r() < 0.55) { c.fillStyle = 'rgba(182,174,160,.55)'; c.fillRect(x + 1, y + 1, 9, 9); } if (r() < 0.55) { c.fillStyle = 'rgba(224,217,204,.6)'; c.fillRect(x + 11, y + 11, 8, 8); }
      joints.moveTo(x, y + 0.4); joints.lineTo(x + T, y + 0.4); joints.moveTo(x, y + 10.4); joints.lineTo(x + T, y + 10.4);
      joints.moveTo(x + 0.4, y); joints.lineTo(x + 0.4, y + 10); joints.moveTo(x + 10.4, y + 10); joints.lineTo(x + 10.4, y + T);
    });
    c.lineWidth = 0.8; c.strokeStyle = 'rgba(141,134,122,.7)'; c.stroke(joints);
    // windows: a slot of dark glass along the wall, a sill of light under it
    const glass = new Path2D(), shine = new Path2D(), wi = idx('window'), wl = idx('wall');
    eachTile(g, 1, wi, (tx, ty) => {
      const x = tx * T, y = ty * T, solid = t => t === wl || t === wi;
      const along = solid(tileAt(tx - 1, ty)) || solid(tileAt(tx + 1, ty));
      if (along) { glass.rect(x + 3, y + 7, 14, 6); shine.moveTo(x + 5, y + 8.6); shine.lineTo(x + 9, y + 8.6); }
      else { glass.rect(x + 7, y + 3, 6, 14); shine.moveTo(x + 8.6, y + 5); shine.lineTo(x + 8.6, y + 9); }
    });
    c.fillStyle = '#3e5566'; c.fill(glass); c.lineWidth = 1.2; c.strokeStyle = '#7d766a'; c.stroke(glass);
    c.lineWidth = 1.1; c.lineCap = 'round'; c.strokeStyle = 'rgba(214,236,248,.85)'; c.stroke(shine);
    c.restore();
  }
  c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.07; c.fillStyle = grainPattern(c, k); c.fillRect(x0 - 2, y0 - 2, S + 4, S + 4); c.restore();
}

function paintCanopy(c, g) {
  if (g.grass) blades(c, g, true);
  if (!g.trees || !g.trees.length) return;
  const LOBES = [[-0.3, 0.1, 0.72], [0.32, 0.13, 0.7], [0.01, -0.26, 0.82], [0, 0.26, 0.64]], leafs = new Map();
  const leafOf = cols => { let gd = leafs.get(cols); if (!gd) { gd = c.createRadialGradient(-0.32, -0.44, 0, -0.32, -0.44, 1.56); gd.addColorStop(0, cols[0]); gd.addColorStop(0.5, cols[1]); gd.addColorStop(1, cols[2]); leafs.set(cols, gd); } return gd; };
  for (const t of g.trees) {
    const p = palAt(Math.floor(t.x / T), Math.floor(t.y / T)), cols = p.leaves[p.leaves.length > 1 ? Math.floor(hash2(Math.round(t.x), Math.round(t.y), 27) * p.leaves.length) : 0];
    c.fillStyle = p.under; c.beginPath();
    for (const [ox, oy, s] of LOBES) { const x = t.x + ox * t.r + 1, y = t.y + oy * t.r + 2, r = t.r * s * 1.06; c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.2832); }
    c.fill();
    c.fillStyle = leafOf(cols);
    for (const [ox, oy, s] of LOBES) { c.save(); c.translate(t.x + ox * t.r, t.y + oy * t.r); c.scale(t.r * s, t.r * s); c.beginPath(); c.arc(0, 0, 1, 0, 6.2832); c.fill(); c.restore(); }
    const [ox, oy, s] = LOBES[2], x = t.x + ox * t.r, y = t.y + oy * t.r, r = t.r * s;
    if (p.snowy) {                                // snow lying on the top of each lobe
      c.fillStyle = 'rgba(250,252,255,.92)'; c.beginPath();
      for (const [lx, ly, ls] of LOBES) { const cx = t.x + lx * t.r - t.r * ls * 0.18, cy = t.y + ly * t.r - t.r * ls * 0.3, rr = t.r * ls * 0.55; c.moveTo(cx + rr, cy); c.ellipse(cx, cy, rr, rr * 0.55, -0.3, 0, 6.2832); }
      c.fill();
    } else { c.strokeStyle = p.shine; c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r * 0.45, y - r * 0.35); c.quadraticCurveTo(x - r * 0.15, y - r * 0.7, x + r * 0.25, y - r * 0.55); c.stroke(); }
  }
}

/* ---------- the way in ---------- */
// Both styles use the same tiles, bridge spans, biome data and chunk invalidation.
const fine = FO.fine?.terrain?.bindLandscape({
  CH, tileAt, names, deckAt, runsAcross, mangrove, treesNear, palAt, groundOf, meadow, hash2, rng,
  peek: (cx, cy) => chunks.get(keyOf(cx, cy)),
});
// The renderer invalidates every part of a tile edit before it asks for
// the repaint margin. Keep both caches on the same margin for that batch.
let reach = PADT, dirtyVersion = -1;
FO.landscape = {
  Z,
  // Paint the ground into `gg` and the tree crowns into `cg` (either may be null), at k pixels per world unit with world
  // point (ox, oy) at the canvas origin. `win` limits it to a window of tiles. Returns whether any trees were drawn.
  paint(gg, cg, k, ox, oy, win, tilesOnly = false) {
    const TC = world.TC, TR = world.TR, w = win || { x0: 0, y0: 0, x1: TC - 1, y1: TR - 1 };
    const X0 = w.x0 * T, Y0 = w.y0 * T, X1 = (w.x1 + 1) * T, Y1 = (w.y1 + 1) * T;
    let trees = false;
    for (let cy = Math.floor(w.y0 / CH); cy <= Math.floor(w.y1 / CH); cy++) for (let cx = Math.floor(w.x0 / CH); cx <= Math.floor(w.x1 / CH); cx++) {
      const g = chunk(cx, cy);
      // the part of this chunk inside the window, snapped to whole pixels so neighbouring chunks meet without a seam
      // (the window's own edges are snapped outward instead, to match the patch the caller cleared)
      const gx1 = g.x0 + CH * T, gy1 = g.y0 + CH * T;
      const px0 = X0 > g.x0 ? Math.floor((X0 - ox) * k) : Math.round((g.x0 - ox) * k), py0 = Y0 > g.y0 ? Math.floor((Y0 - oy) * k) : Math.round((g.y0 - oy) * k);
      const px1 = X1 < gx1 ? Math.ceil((X1 - ox) * k) : Math.round((gx1 - ox) * k), py1 = Y1 < gy1 ? Math.ceil((Y1 - oy) * k) : Math.round((gy1 - oy) * k);
      if (px1 <= px0 || py1 <= py0) continue;
      for (const c of [gg, cg]) {
        if (!c || (c === cg && !g.over)) continue;
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(px0, py0, px1 - px0, py1 - py0); c.clip(); c.setTransform(k, 0, 0, k, -ox * k, -oy * k);
        if (fine) fine.paint(c, g, c === cg, k, tilesOnly);
        else if (c === gg) paintGround(c, g, k);
        else { paintCanopy(c, g); trees = true; }
        c.restore();
      }
      if (g.over) trees = true;
    }
    return trees;
  },
  // Tiles in rectangle d changed (or 'all'): forget the shapes of every chunk that looked at them.
  invalidate(d) {
    decks.clear(); spans.clear();
    if (!d || d === 'all') { chunks.clear(); reach = PADT; return; }
    const m = fine ? Math.max(PADT, fine.bridgeReach(d)) : PADT;
    if (dirtyVersion !== world.tileVersion) { reach = PADT; dirtyVersion = world.tileVersion; }
    reach = Math.max(reach, m);
    for (let cy = Math.floor((d.y0 - m) / CH); cy <= Math.floor((d.y1 + m) / CH); cy++) for (let cx = Math.floor((d.x0 - m) / CH); cx <= Math.floor((d.x1 + m) / CH); cx++) chunks.delete(keyOf(cx, cy));
  },
  get REACH() { return reach; },                  // how many tiles away a changed tile can alter the picture
  base: () => theme().base,                      // the colour of the bare ground (the main biome's, on a generated map)
  CH,                                            // tiles to a chunk
};
FO.on('field', () => { chunks.clear(); decks.clear(); spans.clear(); });
})();
