/* =====================================================================
   BANNERFOLK · rendering
   Sprites for unit tokens, cached terrain layers, and the frame draw.
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, fine = FO.fine, world = FO.world, T = FO.TILE;
let W = FO.W, H = FO.H;            // the field can change size (world.resize)
FO.on('field', () => { W = FO.W; H = FO.H; });
const INK = '#1c1d22';
const EMOJI = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji","Twemoji Mozilla",sans-serif';
const UI_FONT = '"Fredoka", ui-rounded, system-ui, sans-serif';
const SPR = 3;

/* ---------- unit art (SVG) ---------- */
const artImgs = new Map();
// Turn an SVG string into an image. Returns null until it has loaded; sprites are rebuilt when it does.
FO.artImg = svg => artImg(svg);
function artImg(svg) {
  if (!svg) return null;
  let e = artImgs.get(svg);
  if (!e) {
    e = { img: new Image(), ok: false }; artImgs.set(svg, e);
    e.img.onload = () => { e.ok = true; for (const d of FO.unitList) d._sprites = {}; glyphs.clear(); FO.emit('units-changed', null); };
    e.img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  return e.ok ? e.img : null;
}
const artOf = def => def.art || (FO.art && FO.art[def.id]) || null;
function bodyArt(def) { const a = def.art || (FO.art && FO.art[def.id]); return a ? artImg(a.body) : null; }
function weaponArt(def) { const a = artOf(def); return a ? artImg(a.weapon) : null; }

/* ---------- sprites ---------- */
// A unit's body: SVG art, or its emoji. No team colour here; that lives in the ground shadow.
// `s` is the resolution (pixels per world unit); the frame draw picks the smallest one that still looks sharp.
const BOX = 1.15;   // the sprite box is this many radii from centre to edge
FO.sprite = function (def, team, s) {
  if (fine?.has(def)) return fine.portrait(def, team, s || SPR);
  s = s || SPR;
  const key = '@' + s;
  let c = def._sprites[key];
  if (c) return c;
  const R = def.r * s, S = Math.ceil(R * BOX * 2) + 4;
  c = document.createElement('canvas'); c.width = c.height = S; c.s = s;
  const g = c.getContext('2d'), cx = S / 2, art = bodyArt(def);
  if (art) {
    g.drawImage(art, cx - R * BOX, cx - R * BOX, R * BOX * 2, R * BOX * 2);
  } else if (typeof def.icon === 'function') {
    def.icon(g, cx, cx, R);
  } else {
    g.font = `${Math.round(R * 1.8)}px ${EMOJI}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(def.icon, cx, cx + R * 0.1);
  }
  def._sprites[key] = c;
  return c;
};
// The same body with its eyes shut, for blinking. null until its picture has loaded (or if the unit has none).
function blinkSprite(def, s) {
  const key = 'b@' + s;
  let c = def._sprites[key];
  if (c !== undefined) return c;
  const a = artOf(def);
  if (!a || !a.blink) return (def._sprites[key] = null);
  const img = artImg(a.blink); if (!img) return null;
  const R = def.r * s, S = Math.ceil(R * BOX * 2) + 4;
  c = document.createElement('canvas'); c.width = c.height = S; c.s = s;
  c.getContext('2d').drawImage(img, S / 2 - R * BOX, S / 2 - R * BOX, R * BOX * 2, R * BOX * 2);
  return (def._sprites[key] = c);
}
// The same sprite filled with one colour, for hit flashes and status tints.
function tinted(spr, color) {
  const t = spr._t || (spr._t = {});
  let c = t[color];
  if (!c) {
    c = t[color] = document.createElement('canvas'); c.width = spr.width; c.height = spr.height;
    const g = c.getContext('2d'); g.drawImage(spr, 0, 0);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = color; g.fillRect(0, 0, c.width, c.height);
  }
  return c;
}
// Palette / scoreboard picture: the unit standing on its team-coloured shadow.
FO.portrait = function (def, team) {
  if (fine?.has(def)) return fine.portrait(def, team);
  const key = 'p' + team;
  let c = def._sprites[key];
  if (c) return c;
  const s = Math.max(3, Math.ceil(30 / def.r)), spr = FO.sprite(def, team, s), R = def.r * s, S = spr.width;
  c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = FO.teams[team].color; g.beginPath(); g.ellipse(S / 2, S / 2 + R * 0.86, R * 0.95, R * 0.3, 0, 0, 6.29); g.fill();
  g.drawImage(spr, 0, -R * 0.06);
  def._sprites[key] = c;
  return c;
};

const glyphs = new Map();
let lod = SPR;   // sprite resolution for the current zoom, set each frame
FO.glyphSprite = function (str, px, s) {
  const art = fine?.action?.glyph(str, px); if (art) return art;
  px = Math.max(8, Math.round(px / 2) * 2); s = s || lod;
  const key = str + '|' + px + '|' + s;
  let c = glyphs.get(key);
  if (c) return c;
  const S = Math.ceil(px * s * 1.35);
  c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.font = `${px * s}px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(str, S / 2, S / 2 + px * s * 0.06);
  c.px = px * 1.35;
  glyphs.set(key, c);
  return c;
};

/* ---------- terrain layers ---------- */
let TS = fine ? 0.5 : 1.5;     // terrain canvas resolution (lower on a big field, to keep the canvases a sane size)
const ground = document.createElement('canvas'), canopy = document.createElement('canvas');
ground.width = canopy.width = W * TS; ground.height = canopy.height = H * TS;
const gg = ground.getContext('2d'), cg = canopy.getContext('2d');
let drawnVersion = -1, hasCanopy = false;
FO.on('field', () => {
  TS = fine ? 0.5 : W > 1600 ? 1 : 1.5;
  ground.width = canopy.width = W * TS; ground.height = canopy.height = H * TS;
  decal.width = W; decal.height = H; decalVer++;
  drawnVersion = -1; backdrop.key = '';
});

// Tiles changed: note which, for each of the two cached pictures. Each is only repainted when it is next shown.
// What needs repainting is 'all', or a map from chunk to the rectangle of tiles to repaint inside it. A changed tile can
// alter the picture a few tiles away (smoothed outlines, shadows), so each change dirties that much round itself.
function join(a, d) {
  if (d === 'all' || a === 'all' || !d) return 'all';
  const out = a || new Map(), m = FO.landscape.REACH, CH = FO.landscape.CH, TC = world.TC, TR = world.TR;
  for (const r of (d.parts || [d])) {
    const x0 = Math.max(0, r.x0 - m), y0 = Math.max(0, r.y0 - m), x1 = Math.min(TC - 1, r.x1 + m), y1 = Math.min(TR - 1, r.y1 + m);
    for (let cy = Math.floor(y0 / CH); cy <= Math.floor(y1 / CH); cy++) for (let cx = Math.floor(x0 / CH); cx <= Math.floor(x1 / CH); cx++) {
      const k = cy * 4096 + cx, p = { x0: Math.max(x0, cx * CH), y0: Math.max(y0, cy * CH), x1: Math.min(x1, cx * CH + CH - 1), y1: Math.min(y1, cy * CH + CH - 1) }, o = out.get(k);
      out.set(k, o ? { x0: Math.min(o.x0, p.x0), y0: Math.min(o.y0, p.y0), x1: Math.max(o.x1, p.x1), y1: Math.max(o.y1, p.y1) } : p);
    }
  }
  return out;
}
// Repaint dirty pieces for a few milliseconds, and leave the rest for the next frame: a flood or a fire changes tiles
// faster than it is worth stalling a frame for. Returns what is still to do (null when nothing is).
let paintVer = 0;                                 // goes up whenever a terrain picture changes, so whatever copies it knows to copy again
function repaintSome(dirty, gg, cg, k, ox, oy) {
  const t0 = performance.now(); paintVer++;
  for (const [key, r] of dirty) { repaintPart(gg, cg, k, ox, oy, r); dirty.delete(key); if (performance.now() - t0 > 7) break; }
  return dirty.size ? dirty : null;
}
let baseDirty = 'all';
function redrawTerrain() {
  drawnVersion = world.tileVersion;
  const d = world.dirtyTiles; world.dirtyTiles = null;
  if (!d || d === 'all') FO.landscape.invalidate('all');
  else for (const r of d.parts || [d]) {
    FO.landscape.invalidate(r);
    for (let ty = r.y0; ty <= r.y1; ty++) for (let tx = r.x0; tx <= r.x1; tx++) if (noMarks(world.tiles[ty * world.TC + tx])) { dctx.clearRect(tx * T - 1, ty * T - 1, T + 2, T + 2); decalVer++; }
  }
  baseDirty = join(baseDirty, d); sharp.dirty = join(sharp.dirty, d);
  hasCanopy = false;
  for (let i = 0; i < world.tiles.length; i++) { const t = FO.terrain[world.tiles[i]]; if (t && t.canopy) { hasCanopy = true; break; } }
}
function freshBase() {
  if (!baseDirty) return;
  if (baseDirty === 'all') { paintTerrain(gg, cg, TS, 0, 0, null); baseDirty = null; } else baseDirty = repaintSome(baseDirty, gg, cg, TS, 0, 0);
}
// Repaint only the tiles in rectangle `d` on a pair of layers drawn at `k` pixels per unit with world point (ox, oy) at
// the origin.
function repaintPart(gg, cg, k, ox, oy, d) {
  // The cleared patch has to be exactly the patch that is painted back, or a line of bare pixels is left along its edge.
  // The painter snaps an edge that lies on a chunk border to the nearest pixel (so neighbouring chunks meet) and any
  // other edge outward; so does this.
  const CH = FO.landscape.CH, lo = (t, o) => t % CH === 0 ? Math.round((t * T - o) * k) : Math.floor((t * T - o) * k), hi = (t, o) => t % CH === 0 ? Math.round((t * T - o) * k) : Math.ceil((t * T - o) * k);
  const px0 = lo(d.x0, ox), py0 = lo(d.y0, oy), px1 = hi(d.x1 + 1, ox), py1 = hi(d.y1 + 1, oy);
  if (px1 <= 0 || py1 <= 0 || px0 >= gg.canvas.width || py0 >= gg.canvas.height) return;      // not in this picture at all
  for (const g of [gg, cg]) {
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(px0, py0, px1 - px0, py1 - py0); g.clip(); g.clearRect(px0, py0, px1 - px0, py1 - py0);
    g.setTransform(k, 0, 0, k, -ox * k, -oy * k);
  }
  paintTerrain(gg, cg, k, ox, oy, d, true);
  for (const g of [gg, cg]) g.restore();
}
// Draw the terrain into a ground and a canopy context at `k` pixels per world unit, with world point (ox, oy) at the
// canvas origin. `win` limits it to a window of tiles {x0, y0, x1, y1}; null draws the whole field. Returns whether
// any canopy was drawn. The drawing itself is in landscape.js.
function paintTerrain(gg, cg, k, ox, oy, win, direct) {
  if (!direct) for (const g of [gg, cg]) { if (!g) continue; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(k, 0, 0, k, -ox * k, -oy * k); }
  return FO.landscape.paint(gg, cg, k, ox, oy, win);
}

/* ---------- sharp terrain ----------
   The full-field layers above are only 1.5 pixels per unit, which blurs when zoomed in. When the screen shows the
   field at more detail than that, the visible part is redrawn at screen resolution, once the camera has held still
   for a moment (or straight away if the view is small enough to be cheap). While zooming or panning, the full-field
   layers stand in. */
const sharp = { ground: document.createElement('canvas'), canopy: document.createElement('canvas'), key: '', ver: -1, want: '', since: 0, x: 0, y: 0, w: 0, h: 0, canopyOn: false, dirty: 'all' };
const sg = sharp.ground.getContext('2d'), sc = sharp.canopy.getContext('2d');
// the tiles on screen, padded by one (trees and shadows spill over their tile), or null if the field is off screen
function tileWindow(view) {
  const { cam, vw, vh } = view, z = cam.z;
  const x0 = Math.max(0, Math.floor(cam.x / T) - 1), y0 = Math.max(0, Math.floor(cam.y / T) - 1);
  const x1 = Math.min(world.TC - 1, Math.ceil((cam.x + vw / z) / T) + 1), y1 = Math.min(world.TR - 1, Math.ceil((cam.y + vh / z) / T) + 1);
  return x1 < x0 || y1 < y0 ? null : { x0, y0, x1, y1 };
}
function sharpTerrain(view, k, now) {
  const tw = tileWindow(view); if (!tw) return false;
  const { x0, y0, x1, y1 } = tw;
  const key = `${x0},${y0},${x1},${y1},${k.toFixed(3)}`;
  if (sharp.key === key && sharp.ver === world.tileVersion) return true;
  if (sharp.key === key && sharp.dirty && sharp.dirty !== 'all') {     // same view, a few tiles changed: patch them in place
    sharp.dirty = repaintSome(sharp.dirty, sg, sc, k, sharp.x, sharp.y); sharp.canopyOn = hasCanopy;
    if (!sharp.dirty) sharp.ver = world.tileVersion; else sharp.ver = -2;      // more to do next frame
    return true;
  }
  if (sharp.want !== key || sharp.wantVer !== world.tileVersion) { sharp.want = key; sharp.wantVer = world.tileVersion; sharp.since = now; }
  const tilesInView = (x1 - x0 + 1) * (y1 - y0 + 1);
  if (tilesInView > 900 && now - sharp.since < 0.12) return false;     // still moving: wait, and show the blurry layer meanwhile
  const ox = x0 * T, oy = y0 * T, w = (x1 - x0 + 1) * T, h = (y1 - y0 + 1) * T;
  const pw = Math.ceil(w * k), ph = Math.ceil(h * k);
  if (pw * ph > 16e6) return false;                                    // absurdly large: not worth it
  for (const c of [sharp.ground, sharp.canopy]) if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
  sharp.canopyOn = paintTerrain(sg, sc, k, ox, oy, { x0, y0, x1, y1 });
  sharp.key = key; sharp.ver = world.tileVersion; sharp.x = ox; sharp.y = oy; sharp.w = w; sharp.h = h; sharp.dirty = null;
  return true;
}

/* ---------- decals: marks left on the ground ---------- */
const decal = document.createElement('canvas'); decal.width = W; decal.height = H;
const dctx = decal.getContext('2d');
let decalVer = 0;
// Marks are drawn over the painted ground, so they are kept off anything that is not ground: water, lava, and the tops
// of walls, fences, hedges and statues.
let noMarkSet = null;
function noMarks(t) {
  if (!noMarkSet || noMarkSet.length !== FO.terrain.length) noMarkSet = FO.terrain.map(d => !!d && (d.solid || d.id === 'water' || d.id === 'lava'));
  return noMarkSet[t];
}
FO.decal = function (x, y, r, color, kind) {
  decalVer++;
  const R = r * 1.6, tx0 = Math.max(0, Math.floor((x - R) / T)), ty0 = Math.max(0, Math.floor((y - R) / T)), tx1 = Math.min(world.TC - 1, Math.floor((x + R) / T)), ty1 = Math.min(world.TR - 1, Math.floor((y + R) / T));
  let blocked = false;
  for (let ty = ty0; ty <= ty1 && !blocked; ty++) for (let tx = tx0; tx <= tx1; tx++) if (noMarks(world.tiles[ty * world.TC + tx])) { blocked = true; break; }
  dctx.save();
  if (blocked) { dctx.beginPath(); for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) if (!noMarks(world.tiles[ty * world.TC + tx])) dctx.rect(tx * T, ty * T, T, T); dctx.clip(); }
  dctx.fillStyle = fine && kind !== 'scorch' ? '#231828' : color;
  dctx.globalAlpha = kind === 'scorch' || fine ? 0.1 : 0.16;
  dctx.beginPath(); dctx.arc(x, y, r * 1.05, 0, 6.29); dctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = FO.vrand() * 6.28, d = r * (0.6 + FO.vrand() * 0.9);
    dctx.globalAlpha = (kind === 'scorch' ? 0.05 : 0.1) + FO.vrand() * 0.12;
    dctx.beginPath(); dctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.12 + FO.vrand() * 0.3), 0, 6.29); dctx.fill();
  }
  dctx.restore();
};
FO.clearDecals = () => { decalVer++; dctx.clearRect(0, 0, W, H); };
FO.on('reset', FO.clearDecals);

/* ---------- frame ---------- */
function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// The frame's world-to-screen transform (scale B, offset E, F in device pixels), and the part of the world on screen
// with a margin. Anything drawn with its own transform builds on the first; anything outside the second is skipped.
let B = 1, E = 0, F = 0, PX = 1;       // PX: device pixels per world unit this frame
const vis = { x0: 0, y0: 0, x1: 0, y1: 0 };
const onScreen = (x, y, r) => x + r > vis.x0 && x - r < vis.x1 && y + r > vis.y0 && y - r < vis.y1;
// Set the canvas to: the frame transform, then translate (tx, ty), scale (sx, sy), rotate by rot. No save/restore needed;
// call resetT() afterwards.
function place(ctx, tx, ty, sx, sy, rot) {
  const c = rot ? Math.cos(rot) : 1, s = rot ? Math.sin(rot) : 0;
  ctx.setTransform(B * sx * c, B * sy * s, -B * sx * s, B * sy * c, B * tx + E, B * ty + F);
}
const resetT = ctx => ctx.setTransform(B, 0, 0, B, E, F);
FO.onScreen = onScreen;

// The battlefield under everything that moves (its shadow, grass, scorch marks, terrain, border) changes only when the
// view, the tiles or the marks do, so it is drawn once into a screen-sized picture and copied every frame after that.
const backdrop = { c: document.createElement('canvas'), key: '' };
backdrop.g = backdrop.c.getContext('2d');

// Labels (health bars, damage numbers, speech bubbles, the hover tag, the brush cursor) are drawn on a canvas of their
// own that sits above the battlefield and above the screen effects, so nothing that bends the picture bends them.
const labels = { c: null, g: null };
function labelCtx(stage) {
  if (!labels.c) {
    const c = labels.c = document.createElement('canvas');
    c.id = 'uistage'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    (document.getElementById('fxstage') || stage).insertAdjacentElement('afterend', c);
    labels.g = c.getContext('2d');
  }
  const c = labels.c, g = labels.g;
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (c.width !== stage.width || c.height !== stage.height) { c.width = stage.width; c.height = stage.height; } else g.clearRect(0, 0, c.width, c.height);
  resetT(g);
  return g;
}
// How far a fighter is off the ground this frame (negative is up): its walking bob, a flyer's hover, a jump, a victory hop.
function bobOf(u, now, win) {
  const r = u.def.r;
  let bob = 0;
  if (!fine && u.moving) bob = -Math.abs(Math.sin(u.phase)) * r * 0.2;
  if (u.def.flying) bob += -r * 0.45 - 4 + Math.sin(now * 3 + u.id) * 2.5;
  if (u.z) bob -= u.z;
  if (win) bob -= Math.abs(Math.sin(now * 7 + u.id * 1.7)) * (6 + r * 0.15);
  return bob;
}
// Things a fighter carries or is tied to, drawn over everyone (set by powers, js/evolve.js; nothing sets them otherwise):
//   u.links  [{ to, color, w, dash }]   a line from it to another fighter (a chain, a thread)
//   u.badges [{ g, s, dx, dy, a }]      an emoji above or beside it: dx, dy in radii from its middle, s its size, a how opaque
const TRAIL = { fire: ['🔥', 9], mine: ['💣', 9] };
function drawExtras(g, sorted, z, now, win) {
  const tr = !fine && FO.kwTrails ? FO.kwTrails() : null;      // (js/keywords.js: what forms leave on the ground)
  if (tr && tr.length) for (const t of tr) {
    const age = world.time - t.t, left = t.life - age; if (left <= 0 || t.gone) continue;
    if (t.kind === 'glue') { g.globalAlpha = Math.min(0.55, left * 0.3); g.fillStyle = '#b6dc8c'; g.beginPath(); g.ellipse(t.x, t.y, 9, 6, 0, 0, 6.29); g.fill(); g.globalAlpha = 1; continue; }
    const k = TRAIL[t.kind]; if (!k) continue;
    const spr = FO.glyphSprite(k[0], k[1]), px = spr.px * (t.kind === 'fire' ? 0.8 + 0.2 * Math.sin(now * 0.02 + t.x) : 1);
    if (t.kind === 'fire' && FO.spec && FO.spec.on()) {      // burning ground glows
      const R = 15 + 3 * Math.sin(now * 9 + t.x); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(0.5, left * 0.4);
      g.drawImage(glowSprite('rgba(255,130,36,1)'), t.x - R, t.y - R, R * 2, R * 2); g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = Math.min(1, left * 0.8); g.drawImage(spr, t.x - px / 2, t.y - px / 2, px, px); g.globalAlpha = 1;
  }
  for (let i = 0; i < sorted.length; i++) {
    const u = sorted[i]; if (!u.links && !u.badges) continue;
    if (u.under && world.mode !== 'over') continue;
    const r = u.def.r, y = u.y + bobOf(u, now, win);
    if (u.links) for (const l of u.links) {
      const o = l.to; if (!o || !o.alive) continue;
      if (fine) { fine.vfx.chain(g, u, y, l, o.y + bobOf(o, now, win)); continue; }
      g.save(); g.strokeStyle = l.color || '#1c1d22'; g.lineWidth = (l.w || 2) / Math.max(z, 0.6) * 1.5; g.lineCap = 'round';
      if (l.dash) g.setLineDash([l.dash / Math.max(z, 0.6), l.dash / Math.max(z, 0.6)]);
      g.beginPath(); g.moveTo(u.x, y); g.lineTo(o.x, o.y + bobOf(o, now, win)); g.stroke(); g.restore();
    }
    if (u.badges) for (const b of u.badges) {
      const spr = FO.glyphSprite(b.g, b.s || 14), px = spr.px;
      g.globalAlpha = b.a == null ? 1 : b.a;
      g.drawImage(spr, u.x + (b.dx || 0) * r - px / 2, y + (b.dy || 0) * r - px / 2, px, px);
      g.globalAlpha = 1;
    }
  }
}
function drawBars(g, sorted, z, now, win) {
  const live = world.mode !== 'over';
  for (let i = 0; i < sorted.length; i++) {
    const u = sorted[i]; if (u.hp >= u.maxHp || (u.under && live)) continue;
    const r = u.def.r, w = Math.max(10, r * 1.7), h = Math.max(2.2, 3 / Math.max(z, 0.6)), y = u.y + bobOf(u, now, win) - r * (fine ? 1.48 : 1.1) - h - 3;
    if (fine) { fine.bar(g, u, y, w, h); continue; }
    g.fillStyle = INK; g.fillRect(u.x - w / 2 - 0.8, y - 0.8, w + 1.6, h + 1.6);
    g.fillStyle = '#fff'; g.fillRect(u.x - w / 2, y, w, h);
    g.fillStyle = FO.teams[u.team].color; g.fillRect(u.x - w / 2, y, w * Math.max(0, u.hp / u.maxHp), h);
  }
}

// The plan, while setting up: an arrow for what each group is about to do. Solid along a drawn route, dashed where it will
// march on its own, dotted for fighters that charge on their own; a bar for a group told to hold.
function arrowHead(ctx, x, y, ax, ay, s) {
  ctx.beginPath(); ctx.moveTo(x + ax * s, y + ay * s); ctx.lineTo(x - ax * s * 0.5 - ay * s * 0.8, y - ay * s * 0.5 + ax * s * 0.8); ctx.lineTo(x - ax * s * 0.5 + ay * s * 0.8, y - ay * s * 0.5 - ax * s * 0.8); ctx.closePath(); ctx.fill();
}
function drawPlan(ctx, z, now) {
  const plan = FO.tactics.plan(now), w = Math.max(3, 3.5 / z);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const g of plan) {
    const col = FO.teams[g.team].color;
    ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w; ctx.globalAlpha = g.route || g.stay ? 0.95 : 0.6;
    if (g.stay) {
      ctx.setLineDash([]); ctx.lineWidth = w * 1.5;
      const px = -g.ay, py = g.ax, fx = g.x + g.ax * (g.r + 10), fy = g.y + g.ay * (g.r + 10), h = Math.min(g.r, 46) + 8;
      ctx.beginPath(); ctx.moveTo(fx + px * h, fy + py * h); ctx.lineTo(fx - px * h, fy - py * h); ctx.stroke();
      continue;
    }
    let ex, ey, ax = g.ax, ay = g.ay;
    ctx.beginPath();
    if (g.route) {
      ctx.setLineDash([]);
      ctx.moveTo(g.x, g.y);
      let lx = g.x, ly = g.y;
      for (const [x, y] of g.route) { ctx.lineTo(x, y); if (Math.hypot(x - lx, y - ly) > 6) { ax = (x - lx); ay = (y - ly); const d = Math.hypot(ax, ay); ax /= d; ay /= d; lx = x; ly = y; } }
      [ex, ey] = g.route[g.route.length - 1];
    } else {
      ctx.setLineDash(g.loose ? [1, w * 2.2] : [w * 2.6, w * 2.2]); ctx.lineDashOffset = -now * 22;
      const a = g.r + 8, b = a + (g.loose ? 80 : 60);
      ctx.moveTo(g.x + ax * a, g.y + ay * a); ex = g.x + ax * b; ey = g.y + ay * b; ctx.lineTo(ex, ey);
    }
    ctx.stroke(); ctx.setLineDash([]);
    arrowHead(ctx, ex, ey, ax, ay, w * 2.6);
  }
  // a route being drawn right now
  const d = FO.ui.drawing;
  if (d && d.length > 1) {
    ctx.globalAlpha = 0.95; ctx.strokeStyle = '#1c1d22'; ctx.lineWidth = w; ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(d[0][0], d[0][1]); for (const q of d) ctx.lineTo(q[0], q[1]); ctx.stroke();
  }
  ctx.restore();
}

// A level's deploy zone while you set up: a tint in your colour inside a marching dashed border.
function drawZone(ctx, z, now) {
  const tm = FO.teams[FO.lv.ME], zones = FO.playing.def.zones;
  ctx.save();
  ctx.fillStyle = tm.color; ctx.globalAlpha = 0.11;
  for (const q of zones) ctx.fillRect(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0);
  ctx.globalAlpha = 0.9; ctx.strokeStyle = tm.color; ctx.lineWidth = Math.max(2, 2.5 / z); ctx.setLineDash([11, 8]); ctx.lineDashOffset = -now * 14;
  for (const q of zones) ctx.strokeRect(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0);
  ctx.restore();
}

/* view = { ctx, dpr, vw, vh, cam:{x,y,z}, hover:{x,y}|null, cursor:{r,color,fill}|null, hoverUnit } */
FO.render = function (view) {
  const { dpr, vw, vh, cam } = view, z = cam.z;
  let ctx = view.ctx;
  if (drawnVersion !== world.tileVersion) redrawTerrain();
  const now = fine && (world.mode === 'paused' || world.mode === 'running') ? world.time : performance.now() / 1000;
  const px = PX = z * dpr;
  fine?.vfx?.begin(view, now, px);
  lod = px <= 1.1 ? 1 : px <= 2.2 ? 2 : px <= 4.4 ? 4 : 6;
  const impulse = fine?.director.recoil();
  const sh = fine ? 0 : world.shake;
  const sx = sh ? (FO.vrand() - .5) * sh : impulse?.[0] || 0;
  const sy = sh ? (FO.vrand() - .5) * sh : impulse?.[1] || 0;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, vw, vh);
  B = dpr * z; E = (-cam.x * z + sx) * dpr; F = (-cam.y * z + sy) * dpr;
  const m = 90 / Math.min(1, z);                 // margin: speech bubbles, health bars and flyers poke out of a unit's circle
  vis.x0 = cam.x - m; vis.y0 = cam.y - m; vis.x1 = cam.x + vw / z + m; vis.y1 = cam.y + vh / z + m;

  // Zoomed in: a cached copy of the visible part at screen resolution. Zoomed out: the full-field layer is sharp enough.
  const crisp = !fine && px > TS * 1.08 && sharpTerrain(view, px, now);
  if (!crisp) freshBase();
  const bw = Math.round(vw * dpr), bh = Math.round(vh * dpr);
  const key = `${cam.x},${cam.y},${z},${dpr},${bw},${bh},${world.tileVersion},${paintVer},${decalVer},${crisp ? 'c' + sharp.key + sharp.ver : 'b'}`;
  if (backdrop.key !== key) {
    backdrop.key = key;
    const c = backdrop.c, g = backdrop.g;
    if (c.width !== bw || c.height !== bh) { c.width = bw; c.height = bh; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bw, bh); }
    g.setTransform(dpr * z, 0, 0, dpr * z, -cam.x * z * dpr, -cam.y * z * dpr);
    g.imageSmoothingEnabled = !fine;
    if (fine && !fine.atlas?.edges(g, W, H, ground)) fine.night.edges(g, W, H, ground);
    if (fine?.horizon) {
      // The scenery already covers the board. A second clipped fill leaves a bright
      // antialiased line around it at non-integer camera positions.
      g.drawImage(ground, 0, 0, W, H);
      g.drawImage(decal, 0, 0, W, H);
      fine.horizon.finish(g, W, H);
    } else {
      if (!fine) { roundRect(g, 7 / z, 9 / z, W, H, 14); g.fillStyle = INK; g.fill(); }
      roundRect(g, 0, 0, W, H, fine ? 2 : 14); g.fillStyle = FO.landscape.base(); g.fill();
      g.save(); g.clip();
      if (crisp) g.drawImage(sharp.ground, sharp.x, sharp.y, sharp.w, sharp.h);
      else g.drawImage(ground, 0, 0, W, H);
      g.drawImage(decal, 0, 0, W, H);
      // the light: a warm wash, and the corners of the board a little darker
      g.fillStyle = fine ? 'transparent' : 'rgba(255,204,128,.06)'; g.fillRect(0, 0, W, H);
      const R = Math.max(W, H) * 0.75, vg = g.createRadialGradient(0, 0, R * 0.55, 0, 0, R);
      vg.addColorStop(0, 'rgba(42,26,8,0)'); vg.addColorStop(1, fine ? 'rgba(17,18,32,.2)' : 'rgba(42,26,8,.34)');
      g.translate(W * 0.45, H * 0.4); g.scale(W / Math.max(W, H), H / Math.max(W, H)); g.fillStyle = vg; g.fillRect(-2 * R, -2 * R, 4 * R, 4 * R);
      g.restore();
      if (!fine) { roundRect(g, 0, 0, W, H, 14); g.strokeStyle = INK; g.lineWidth = 2.5 / Math.min(1, z); g.stroke(); }
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);              // the backdrop is already in device pixels
  ctx.drawImage(backdrop.c, sx * dpr, sy * dpr);
  resetT(ctx);
  fine?.terrain?.animate(ctx, now, vis);
  fine?.storm?.back(ctx, now, onScreen);
  fine?.melee?.begin(world.units, view, onScreen, now);
  fine?.light?.ground(ctx, now, onScreen);
  if (fine && FO.react) FO.react.drawWater(ctx, now);
  fine?.debris?.ground(ctx, now, onScreen);
  fine?.contact?.under(ctx, now, onScreen);
  fine?.fire?.embers(ctx, now, onScreen);
  fine?.fire?.trails(ctx, now, onScreen);
  if (FO.playing && world.mode === 'edit') drawZone(ctx, z, now);
  if (fine && !fine.atlas?.weather(ctx, now)) fine.weather(ctx, now);
  drawProps(ctx, now);
  if (world.mode === 'edit' && (FO.playing || FO.ui.sel.kind === 'nature')) drawPlan(ctx, z, now);

  const units = world.units;
  const over = world.mode === 'over';
  // laggy fighters are drawn where their last update put them, not where they really are
  let lagged = null;
  if (world.mode === 'running' || world.mode === 'paused') for (let i = 0; i < units.length; i++) {
    const u = units[i], L = u.lag; if (!L || !u.alive || u.carried) continue;
    (lagged || (lagged = [])).push(u, u.x, u.y, u.face, u.moving);
    u.x = L.x; u.y = L.y; u.face = L.face; if (L.frozen) u.moving = false;
  }
  fine?.vfx?.ground(ctx, units, onScreen);
  // ground shadows carry the team colour
  if (fine) fine.shadows(ctx, units, onScreen);
  else for (let t = 0; t < FO.teams.length; t++) {
    let any = false;
    ctx.beginPath();
    for (let i = 0; i < units.length; i++) {
      const u = units[i]; if (u.team !== t || ((u.under || u.swimming) && !over) || !onScreen(u.x, u.y, u.def.r * 2)) continue;
      const r = u.def.r, fly = u.def.flying;
      const yy = u.y + r * (fly ? 1.3 : 0.88), rx = r * (fly ? 0.7 : 0.98);
      ctx.moveTo(u.x + rx, yy); ctx.ellipse(u.x, yy, rx, r * (fly ? 0.24 : 0.34), 0, 0, 6.29); any = true;
    }
    if (any) { ctx.fillStyle = FO.teams[t].color; ctx.globalAlpha = 0.92; ctx.fill(); }
  }
  ctx.globalAlpha = 1;

  // the Void: a pool of darkness round anything that has one, drawn on the ground under everybody. Its edge breathes.
  for (let i = 0; i < units.length; i++) {
    const u = units[i], v = u.alive && u.def._void; if (!v) continue;
    const R = v * (1 + Math.sin(now * 1.3) * 0.015), g = ctx.createRadialGradient(u.x, u.y, 0, u.x, u.y, R);
    g.addColorStop(0, 'rgba(0,0,0,.96)'); g.addColorStop(0.55, 'rgba(0,0,0,.88)'); g.addColorStop(0.85, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(u.x, u.y, R, 0, 6.29); ctx.fill();
    for (let k = 0; k < 10; k++) {                    // smoke drifting round the edge, so it is never a clean circle
      const a = k / 10 * 6.283 + now * 0.1 * (k % 2 ? 1 : -1), d = R * (0.8 + 0.1 * Math.sin(now * 0.8 + k * 1.9)), r = R * (0.28 + 0.06 * Math.sin(now * 1.1 + k));
      const x = u.x + Math.cos(a) * d, y = u.y + Math.sin(a) * d, sg = ctx.createRadialGradient(x, y, 0, x, y, r);
      sg.addColorStop(0, 'rgba(0,0,0,.45)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
    }
  }
  // while natures are being painted, show the ground each territorial fighter will hold
  if (world.mode === 'edit' && FO.ui && FO.ui.tab === 'nature') {
    ctx.beginPath();
    for (let i = 0; i < units.length; i++) { const u = units[i]; if (u.nature === 'territorial') { ctx.moveTo(u.x + FO.nature.TERRITORY, u.y); ctx.arc(u.x, u.y, FO.nature.TERRITORY, 0, 6.29); } }
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fill();
  }
  drawFxGround(ctx);
  FO.bannerFx?.ground(ctx, z);
  fine?.action?.under(ctx, now, px, onScreen);
  // In edit mode a tree never obscures a fighter being positioned.
  const behind = fine && world.mode === 'edit';
  if (hasCanopy && behind) {
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(canopy, 0, 0, W, H); ctx.restore();
  }
  if (fine && view.tracked?.alive) fine.vfx.track(ctx, view.tracked, z);
  // units: ground first (then the tree canopy), then flyers
  // A mount can move after its rider's AI tick. Keep the saddle behind
  // the passenger even when it moves south by more than a pixel.
  const depth = FO.flags.coherence ? u => u.riding ? u.riding.y + .5 : u.y : u => u.y;
  const sorted = units.filter(u => onScreen(u.x, u.y, u.def.r * 2.5)).sort((a, b) => (a.def.flying - b.def.flying) || (depth(a) - depth(b)));
  const win = world.mode === 'over' && world.result && world.result.kind === 'win';
  FO.bannerArt?.begin();
  let i = 0;
  for (; i < sorted.length && !sorted[i].def.flying; i++) {
    const u = sorted[i];
    fine?.light?.fixtures(ctx, u.y + u.def.r*.73);
    drawUnit(ctx, u, z, now, win);
  }
  fine?.light?.fixtures(ctx, Infinity);
  if (hasCanopy && !behind) {
    if (fine) ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = fine?.atlas ? .33 : fine ? .73 : .94;
    if (crisp) { if (sharp.canopyOn) ctx.drawImage(sharp.canopy, sharp.x, sharp.y, sharp.w, sharp.h); }
    else { freshBase(); ctx.drawImage(canopy, 0, 0, W, H); }
    ctx.globalAlpha = 1;
  }
  if (FO.react) FO.react.draw(ctx, now, z);
  const flyers = i < sorted.length;
  for (; i < sorted.length; i++) drawUnit(ctx, sorted[i], z, now, win);
  if (flyers) FO.bannerArt?.over(ctx);
  if (FO.react) FO.react.drawClouds(ctx, now);
  if (world.mode === 'edit') drawNatures(ctx, units);
  const top = labelCtx(ctx.canvas);
  drawExtras(top, sorted, z, now, win);
  if (!fine || fine.bars) drawBars(top, sorted, z, now, win);            // while laggy fighters are still where they are drawn

  if (lagged) for (let i = 0; i < lagged.length; i += 5) {
    const u = lagged[i], L = u.lag;
    if (L.gt > 0) { const spr = FO.sprite(u.def, u.team, lod), sz = spr.width / lod; ctx.globalAlpha = L.gt / 0.3 * 0.4; ctx.drawImage(spr, L.gx - sz / 2, L.gy - sz / 2, sz, sz); ctx.globalAlpha = 1; }
    u.x = lagged[i + 1]; u.y = lagged[i + 2]; u.face = lagged[i + 3]; u.moving = lagged[i + 4];
  }
  drawShots(ctx);
  drawFx(ctx, z, false);
  FO.bannerFx?.over(ctx, z);
  fine?.action?.over(ctx, now, px, onScreen);
  fine?.debris?.air(ctx);
  fine?.contact?.over(ctx, now, onScreen);
  fine?.light?.air(ctx, now, onScreen);
  fine?.storm?.air(ctx, now, onScreen);
  fine?.melee?.over(ctx);
  if (FO.tune.turn && world.mode !== 'edit') drawManoeuvre(ctx, sorted);      // (over the sword-swishes too, or a scrum hides it)
  if (fine) fine.labels(top, z, onScreen);
  else drawFx(top, z, true);
  ctx = top;                                       // the cursor and the hover tag are labels too

  // fighters about to be picked up, or being carried: a ring round each
  if (view.picked && view.picked.length) {
    for (const pass of [0, 1]) {
      ctx.strokeStyle = pass ? INK : '#fff'; ctx.lineWidth = (pass ? 1.4 : 3.6) / z; ctx.setLineDash([]);
      for (const u of view.picked) { if (!u.alive) continue; ctx.beginPath(); ctx.arc(u.x, u.y, u.def.r + 1 + 1 / z, 0, 6.29); ctx.stroke(); }
    }
  }
  // brush cursor
  if (view.hover && view.cursor && (!fine?.horizon ||
      Math.hypot(Math.max(0, -view.hover.x, view.hover.x - W), Math.max(0, -view.hover.y, view.hover.y - H)) <= view.cursor.r)) {
    const c = view.cursor;
    if (c.bannerRadius) {
      ctx.save();
      ctx.beginPath(); ctx.arc(view.hover.x, view.hover.y, c.bannerRadius, 0, 6.29);
      ctx.fillStyle = c.bannerColor; ctx.globalAlpha = .055; ctx.fill();
      ctx.strokeStyle = c.bannerColor; ctx.globalAlpha = .72;
      ctx.lineWidth = 1.4 / z; ctx.setLineDash([5 / z, 4 / z]); ctx.stroke();
      ctx.restore();
    }
    if (c.fill) { ctx.fillStyle = c.fill; ctx.beginPath(); ctx.arc(view.hover.x, view.hover.y, c.r, 0, 6.29); ctx.fill(); }
    ctx.strokeStyle = c.color; ctx.lineWidth = 1.8 / z; ctx.setLineDash(c.solid ? [] : c.keep ? [1.5 / z, 4 / z] : [6 / z, 5 / z]);   // keeping terrain: a dotted, hollow brush; carrying fighters: a solid one
    ctx.beginPath(); ctx.arc(view.hover.x, view.hover.y, c.r, 0, 6.29); ctx.stroke();
    ctx.setLineDash([]);
  }
  // hovered unit label
  const hu = view.hoverUnit;
  if (hu && hu.alive) {
    const label = `${hu.def.name} · ${Math.ceil(hu.hp)}/${hu.maxHp}` + (hu.kills ? ` · ${hu.kills} KO` : '');
    tag(ctx, hu.x, hu.y - hu.def.r - 12 / z, label, z, FO.teams[hu.team].dark);
  }
};

function tag(ctx, x, y, text, z, color) {
  const fs = 12 / Math.max(0.6, Math.min(z, 1.6));
  ctx.font = `600 ${fs}px ${UI_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + fs, h = fs * 1.7;
  roundRect(ctx, x - w / 2, y - h, w, h, fine ? fs*.3 : h / 2); ctx.fillStyle = fine ? '#1b1e2e' : '#fff'; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = fs * 0.12; ctx.stroke();
  ctx.fillStyle = fine ? '#ffefc5' : color || INK; ctx.fillText(text, x, y - h / 2 + fs * 0.05);
}

// The thing in a unit's hand: SVG art when there is some, otherwise its emoji.
function weaponSprite(def) {
  const img = weaponArt(def), r = def.r;
  if (!img) return def.weapon ? FO.glyphSprite(def.weapon, Math.min(34, Math.max(8, r * 1.05))) : null;
  const px = Math.round(r * 2 * (def.weaponScale || 1)), key = 'art|' + def.id + '|' + px + '|' + lod;
  let c = glyphs.get(key);
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = px * lod; c.px = px;
    c.getContext('2d').drawImage(img, 0, 0, px * lod, px * lod);
    glyphs.set(key, c);
  }
  return c;
}
// A burrowed unit shows only as a moving mound of loose earth.
function drawMound(ctx, u, now) {
  if (fine?.vfx) return fine.vfx.mound(ctx, u, now);
  const r = u.def.r, w = Math.sin(now * 9 + u.id) * 1.5;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(u.x, u.y, r * 0.78 + 1.6, r * 0.36 + 1.6, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#b9925c'; ctx.beginPath(); ctx.ellipse(u.x, u.y, r * 0.78, r * 0.36, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#d4b483'; ctx.beginPath(); ctx.ellipse(u.x - r * 0.1, u.y - r * 0.1 + w * 0.3, r * 0.5, r * 0.18, 0, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#7a5c36'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(u.x - r * 0.4, u.y + w * 0.4); ctx.lineTo(u.x - r * 0.1, u.y - r * 0.08); ctx.lineTo(u.x + r * 0.15, u.y + r * 0.06 + w * 0.3); ctx.lineTo(u.x + r * 0.45, u.y - r * 0.04);
  ctx.stroke();
}
// Fighters are never quite still. On top of the walk's bob, each one breathes, leans into its stride and squashes as
// its feet land, lunges (melee) or kicks back (ranged) as it attacks, flinches when hit, and blinks. All of it is a
// stretch, a tilt and a nudge of the one drawing, pinned at the feet. Skipped when a fighter is too small on screen
// to tell, frozen, or already being spun about by something else.
// With the manoeuvre rules on (FO.tune.turn), what they are doing is drawn over the fighters, after all of them, so a scrum can't hide it:
// an arrowhead for the way each one faces; a dotted ring round one that is locked in a melee AND trying to get away; and for half a
// second after a blow from behind, red streaks at its back and a "x2".
function drawManoeuvre(ctx, units) {
  ctx.lineJoin = 'round';
  for (const u of units) {
    if (!u.alive || u.dir == null || u.under || u.def.grid || u.def.r * PX < 3.5) continue;
    const r = u.def.r, cx = u.x, cy = u.y + r * 0.1, c = Math.cos(u.dir), s = Math.sin(u.dir);
    if (u.locked && Math.abs(u.wantX) + Math.abs(u.wantY) > 0.3) { ctx.setLineDash([4, 3.5]); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, 6.29); ctx.stroke(); ctx.setLineDash([]); }
    const a = Math.max(6, r * 0.5), bx = cx + c * (r + 1), by = cy + s * (r + 1), tx = bx + c * a * 1.25, ty = by + s * a * 1.25;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx - s * a * 0.8, by + c * a * 0.8); ctx.lineTo(bx + c * a * 0.35, by + s * a * 0.35); ctx.lineTo(bx + s * a * 0.8, by - c * a * 0.8); ctx.closePath();
    ctx.lineWidth = 2.6; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.fillStyle = FO.teams[u.team].color; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke();
  }
  for (const u of units) {
    const age = u.alive && u.dir != null && u.rearT != null ? world.time - u.rearT : -1;
    if (age < 0 || age >= 0.55) continue;
    const r = u.def.r, cx = u.x, cy = u.y + r * 0.1, k = age / 0.55;
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round'; ctx.beginPath();
    for (const off of [-0.6, 0, 0.6]) { const q = u.dir + Math.PI + off, r0 = r + 2, r1 = r + 7 + r * 0.7 * (0.4 + k); ctx.moveTo(cx + Math.cos(q) * r0, cy + Math.sin(q) * r0); ctx.lineTo(cx + Math.cos(q) * r1, cy + Math.sin(q) * r1); }
    ctx.lineWidth = 5.5; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.lineWidth = 3.2; ctx.strokeStyle = '#e0152f'; ctx.stroke();
    ctx.font = `700 ${Math.max(13, r)}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3.5; ctx.strokeStyle = '#fff';
    ctx.strokeText('×2', cx, cy - r - 8 - k * 12); ctx.fillStyle = '#e0152f'; ctx.fillText('×2', cx, cy - r - 8 - k * 12);
    ctx.globalAlpha = 1; ctx.lineCap = 'butt';
  }
}
function drawUnit(ctx, u, z, now, win) {            // (someone unseen is drawn faint: you can see your own assassin, the enemy cannot)
  if (!u.unseen) return drawUnit0(ctx, u, z, now, win);
  ctx.save(); ctx.globalAlpha = 0.4; drawUnit0(ctx, u, z, now, win); ctx.restore();
}
function drawUnit0(ctx, u, z, now, win) {
  if (u.under && world.mode !== 'over') return drawMound(ctx, u, now);
  const def = u.def, r = def.r;
  if (FO.spec && FO.spec.on()) FO.spec.under(ctx, u, now, r, PX);
  if (fine?.has(def)) return fine.unit(ctx, u, now, bobOf(u, now, win), PX);
  let spr = FO.sprite(def, u.team, lod);
  const sz = spr.width / lod;
  const lively = r * PX >= 4.5 && !u.stunned && !def.roll && !def.grid && !u.spin && !u.carried;
  let ax = 0, asx = 1, asy = 1, lean = 0;
  if (lively) {
    const br = Math.sin(now * 2.3 + u.id * 1.7) * 0.022;
    asy += br; asx -= br * 0.6;
    if (u.moving && !def.flying) { const land = 1 - Math.abs(Math.sin(u.phase)); asy -= land * 0.06; asx += land * 0.04; lean += 0.07; }
    else if (u.moving) lean += 0.1;
    if (u.swing > 0) {
      const p = Math.sin((1 - u.swing / 0.22) * Math.PI);
      if (def.attack.type === 'melee') { ax += p * r * 0.3; asx += p * 0.08; asy -= p * 0.05; lean += p * 0.1; }
      else { ax -= p * r * 0.14; lean -= p * 0.12; }
    }
    if (u.flash > 0) { const f = Math.min(1, u.flash * 9); asx += f * 0.1; asy -= f * 0.1; lean -= f * 0.08; }
    if (((now + u.id * 0.61) % (2.8 + (u.id * 37 % 23) / 10)) < 0.12) { const b = blinkSprite(def, lod); if (b) spr = b; }
  }
  const bob = bobOf(u, now, win);
  const scale = (u.pop > 0 ? 1 + Math.sin((u.pop / 0.25) * Math.PI) * 0.25 : 1) * (u.size || 1);
  const frozen = u.stunned;

  // feet
  if (def.ground === 'hole') {
    ctx.fillStyle = '#b9925c'; ctx.beginPath(); ctx.ellipse(u.x, u.y + r * 0.84, r * 1.02, r * 0.4, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#4a3520'; ctx.beginPath(); ctx.ellipse(u.x, u.y + r * 0.84, r * 0.8, r * 0.28, 0, 0, 6.29); ctx.fill();
  }
  const swim = u.swimming && world.mode !== 'over';
  if (swim) {            // a ripple in the team colour instead of a shadow
    ctx.strokeStyle = FO.teams[u.team].color; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(u.x, u.y + r * 0.2, r * (1.05 + Math.sin(now * 4 + u.id) * 0.06), r * 0.38, 0, 0, 6.29); ctx.stroke();
  }
  if (!def.flying && !def.noFeet && !u.noFeet && !swim && r >= 5) {
    const s = u.moving && !frozen ? Math.sin(u.phase) : 0, fr = Math.max(1.6, r * 0.24), fy = u.y + r * 0.9;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.ellipse(u.x - r * 0.42 + s * r * 0.22, fy - Math.max(0, s) * r * 0.16, fr, fr * 0.72, 0, 0, 6.29);
    ctx.ellipse(u.x + r * 0.42 - s * r * 0.22, fy - Math.max(0, -s) * r * 0.16, fr, fr * 0.72, 0, 0, 6.29);
    ctx.fill();
  }
  // body
  // art faces right; emoji that face left are marked with `flip`
  const flipX = bodyArt(def) ? (u.face < 0 ? -1 : 1) : def.flip ? (u.face > 0 ? -1 : 1) : 1;
  const rise = u.riseK != null && u.riseK < 1 ? Math.max(0.05, u.riseK) : 1, rot = def.roll ? u.phase * 0.5 : (u.spin || 0);
  if (swim) { ctx.save(); ctx.beginPath(); ctx.rect(u.x - sz, u.y + bob - sz, sz * 2, sz + r * 0.2); ctx.clip(); }   // only what is above the waterline
  const plain = flipX === 1 && scale === 1 && rise === 1 && !rot && !lively;
  if (!plain) place(ctx, u.x + ax * u.face, u.y + bob + r * (1 - rise) + r * 0.9 * (1 - asy), flipX * scale * asx, scale * rise * asy, rot + lean);
  const ox = plain ? u.x - sz / 2 : -sz / 2, oy = plain ? u.y + bob - sz / 2 : -sz / 2;
  if (u.blind) { ctx.globalAlpha = 0.5; ctx.drawImage(spr, ox - r * 0.2, oy, sz, sz); ctx.drawImage(spr, ox + r * 0.2, oy, sz, sz); ctx.globalAlpha = 1; }      // seeing double
  else ctx.drawImage(spr, ox, oy, sz, sz);
  for (let i = 0; i < u.st.length; i++) ctx.drawImage(tinted(spr, u.st[i].impl.color), ox, oy, sz, sz);
  if (u.flash > 0) { ctx.globalAlpha = Math.min(0.8, u.flash * 9); ctx.drawImage(tinted(spr, '#fff'), ox, oy, sz, sz); ctx.globalAlpha = 1; }
  if (!plain) resetT(ctx);
  if (u.st.length && FO.spec && FO.spec.on() && r * PX >= 3) FO.spec.over(ctx, u, now, r, bob);
  if (swim) {
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(u.x, u.y + r * 0.2, r * 0.8, r * 0.2, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  }
  if (u.specs && !u.blind) {          // been to see Zach: wears glasses for the rest of the battle
    const gx = u.x + u.face * r * 0.1, gy = u.y + bob + r * 0.04, gr = r * 0.2, gap = r * 0.23;
    ctx.lineWidth = Math.max(1.1, r * 0.1); ctx.strokeStyle = INK; ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.beginPath(); ctx.arc(gx - gap, gy, gr, 0, 6.29); ctx.moveTo(gx + gap + gr, gy); ctx.arc(gx + gap, gy, gr, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(gx - gap + gr, gy); ctx.lineTo(gx + gap - gr, gy); ctx.stroke();
  }
  // weapon in hand
  const g = weaponSprite(def);
  if (g) {
    const gs = g.px;
    const k = u.swing > 0 ? 1 - u.swing / 0.22 : 1;
    let ang = u.swing > 0 ? (-0.9 + Math.sin(k * Math.PI) * 1.7) : -0.25 + (u.moving ? Math.sin(u.phase) * 0.12 : 0), jx = 0, jy = 0;
    if (def.thrust) {                 // a spear: carried upright, levelled and jabbed forward to strike
      const jab = u.swing > 0 ? Math.sin(k * Math.PI) : 0;
      ang = 0.2 + jab * 1.15 + (u.moving && !jab ? Math.sin(u.phase) * 0.06 : 0);
      jx = Math.sin(ang) * jab * r * 0.9; jy = -Math.cos(ang) * jab * r * 0.9;
    }
    place(ctx, u.x + u.face * (r * 0.88 + ax + jx), u.y + bob + r * 0.22 + jy, u.face, 1, ang);
    ctx.drawImage(g, -gs / 2, -gs * 0.62, gs, gs);
    resetT(ctx);
  }
}

// A fighter's nature shows as a small badge while the field is being edited.
const badges = {};
function natureBadge(id) {
  if (badges[id]) return badges[id];
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 30, 0, 6.29); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(32, 32, 26, 0, 6.29); g.fill();
  g.translate(32 - 12 * 1.7, 32 - 12 * 1.7); g.scale(1.7, 1.7);
  g.strokeStyle = '#fff'; g.lineWidth = 2.3; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(new Path2D(FO.natures[id].icon));
  return (badges[id] = c);
}
function drawNatures(ctx, units) {
  for (let i = 0; i < units.length; i++) {
    const u = units[i]; if (!u.nature || !FO.natures[u.nature]) continue;
    const r = u.def.r, s = Math.max(10, Math.min(15, r * 0.95));
    ctx.drawImage(natureBadge(u.nature), u.x + r * 0.72 - s / 2, u.y - r * 0.8 - s / 2 - (u.def.flying ? r * 0.45 + 4 : 0), s, s);
  }
}

function drawProps(ctx, now) {
  for (const p of world.props) {
    const def = p.def, img = fine?.prop(def, p.spent) || artImg(p.spent && def.artSpent ? def.artSpent : def.art), r = def.r, s = r * def.artScale;
    if (def.solid) { ctx.fillStyle = 'rgba(28,29,34,.2)'; ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + r * 0.55, r * 1.05, r * 0.5, 0, 0, 6.29); ctx.fill(); }
    ctx.save(); if (fine) ctx.imageSmoothingEnabled = false; ctx.translate(p.x, p.y);
    if (p.rot) ctx.rotate(p.rot);
    if (p.fuse != null) { const k = 1.1 + Math.sin(now * 60) * 0.08; ctx.scale(k, k); }
    if (img) ctx.drawImage(img, -s / 2, -s / 2, s, s);
    else { ctx.fillStyle = '#9a9590'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.29); ctx.fill(); }
    if (p.flash > 0 || p.fuse != null) { ctx.globalAlpha = p.fuse != null ? 0.45 : 0.6; ctx.fillStyle = p.fuse != null ? '#ffd43b' : '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.29); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
  }
}

const SHOT_GLOW = { fire: 'rgba(255,130,36,1)', burn: 'rgba(255,130,36,1)', cold: 'rgba(60,150,255,1)', chill: 'rgba(60,150,255,1)', frozen: 'rgba(60,150,255,1)', shock: 'rgba(255,214,70,1)', stun: 'rgba(255,214,70,1)', poison: 'rgba(140,230,60,1)', cursed: 'rgba(150,80,240,1)', hexed: 'rgba(140,230,60,1)', fear: 'rgba(150,80,240,1)' };
function drawShots(ctx) {
  const shots = world.shots;
  for (let i = 0; i < shots.length; i++) {
    const p = shots[i];
    if (fine && p.look === 'orb' && (p.src?.def.id === 'snowman' || p.src?.def.tree?.base === 'snowman')) { fine.snowball(ctx, p); continue; }
    if (!onScreen(p.x, p.y, 40 + (p.z || 0))) continue;
    if (fine?.action?.shot(ctx, p, PX)) continue;
    if (p.look !== 'puff' && FO.spec && FO.spec.on()) {              // a shot that carries an element glows with it
      const e = p.el || (p.inflict && p.inflict[0]) || (p.flame ? 'fire' : null), c = e && SHOT_GLOW[e];
      if (c) { const R = 9 + (p.rad || 2) * 1.5; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.drawImage(glowSprite(c), p.x - R, p.y - (p.z || 0) - R, R * 2, R * 2); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
    }
    if (p.look === 'arrow') {
      if (fine) { fine.arrow(ctx, p); continue; }
      const sp = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / sp, uy = p.vy / sp, l = 13, zz = p.z || 0, ay = p.y - zz;
      if (p.lob) { ctx.fillStyle = 'rgba(28,29,34,.18)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 3.5, 1.6, 0, 0, 6.29); ctx.fill(); }
      ctx.strokeStyle = '#4a3b28'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x - ux * l, ay - uy * l); ctx.lineTo(p.x, ay); ctx.stroke();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(p.x + ux * 3, ay + uy * 3); ctx.lineTo(p.x - ux * 2 - uy * 2.4, ay - uy * 2 + ux * 2.4); ctx.lineTo(p.x - ux * 2 + uy * 2.4, ay - uy * 2 - ux * 2.4); ctx.fill();
      if (p.flame) {                                                 // a burning arrow: a flame at the head, trailing back along the shaft
        ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.ellipse(p.x - ux * 2, ay - uy * 2, 5.2, 3, Math.atan2(uy, ux), 0, 6.29); ctx.fill();
        ctx.fillStyle = '#ffd43b'; ctx.beginPath(); ctx.arc(p.x + ux, ay + uy, 2, 0, 6.29); ctx.fill();
      }
    } else if (p.look === 'puff') {
      if (fine?.breath(ctx, p)) continue;
      const k = 1 - p.life / p.max;
      ctx.globalAlpha = 0.85 * (1 - k * 0.7);
      ctx.fillStyle = p.tint === 'cold' ? (k < 0.35 ? '#ffffff' : k < 0.7 ? '#cfeeff' : '#8fcfff') : p.tint === 'gold' ? (k < 0.35 ? '#fff6c2' : k < 0.7 ? '#ffd84a' : '#e0a81c') : k < 0.35 ? '#ffd34d' : k < 0.7 ? '#ff8a2a' : '#e8452c';      // (tint: frost breath, gilding breath)
      const loud = FO.spec && FO.spec.on() ? (p.src ? FO.spec.loud(p.src) : 1) : 0, py = p.y - (p.lift || 0) * (1 - k);
      ctx.beginPath(); ctx.arc(p.x, py, (4 + k * 9) * (loud ? 0.9 + (loud - 1) * 0.5 : 1), 0, 6.29); ctx.fill();
      if (loud) {                                                  // breath glows, more the bigger the dragon
        const R = (9 + k * 14) * loud; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.42 * (1 - k);
        ctx.drawImage(glowSprite(p.tint === 'cold' ? 'rgba(120,200,255,1)' : p.tint === 'gold' ? 'rgba(255,212,64,1)' : 'rgba(255,130,36,1)'), p.x - R, py - R, R * 2, R * 2);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.globalAlpha = 1;
    } else if (p.look === 'jet') {                                 // a hose: white where it leaves the nozzle, blue spray further out
      const k = 1 - p.life / p.max;
      ctx.globalAlpha = 0.9 * (1 - k * 0.6);
      ctx.fillStyle = k < 0.3 ? '#eaf7ff' : k < 0.65 ? '#8fd0f0' : '#4fa3d8';
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.2 + k * 5, 0, 6.29); ctx.fill();
      ctx.globalAlpha = 1;
    } else if (p.look === 'flask') {                               // a thrown bottle, tumbling
      const zz = p.z || 0, a = p.lob ? p.lob.t * 9 : 0;
      ctx.fillStyle = 'rgba(28,29,34,.16)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 5, 2.2, 0, 0, 6.29); ctx.fill();
      ctx.save(); ctx.translate(p.x, p.y - zz); ctx.rotate(a);
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 1.5, 5.6, 0, 6.29); ctx.rect(-2.6, -8.5, 5.2, 6); ctx.fill();
      ctx.fillStyle = p.color || '#444'; ctx.beginPath(); ctx.arc(0, 1.5, 4.2, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#d9c9a3'; ctx.fillRect(-1.5, -7.4, 3, 3.6);
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(-1.4, 0, 1.3, 0, 6.29); ctx.fill();
      ctx.restore();
    } else if (p.look === 'spray') {                               // Ryan's coffee: a light crema going dark
      const k = 1 - p.life / p.max;
      ctx.globalAlpha = 0.85 * (1 - k * 0.6);
      ctx.fillStyle = k < 0.35 ? '#d9b48a' : k < 0.7 ? '#a0703f' : '#6b4226';
      ctx.beginPath(); ctx.arc(p.x, p.y, 3 + k * 6, 0, 6.29); ctx.fill();
      ctx.globalAlpha = 1;
    } else if (p.look === 'glyph') {
      const size = p.size || 16, g = FO.glyphSprite(p.glyph || '🪨', size), gs = g.px, zz = p.z || 0;
      if (p.lob) { ctx.fillStyle = 'rgba(28,29,34,.16)'; ctx.beginPath(); ctx.ellipse(p.x, p.y, 5 + size * 0.2, 2.5 + size * 0.08, 0, 0, 6.29); ctx.fill(); }
      ctx.save(); ctx.translate(p.x, p.y - zz); ctx.rotate(p.lob ? p.lob.t * 7 : 0); ctx.drawImage(g, -gs / 2, -gs / 2, gs, gs); ctx.restore();
    } else {
      let rad = p.rad || 3;
      const gr = p.src && p.src.def.growShot && FO.spec && FO.spec.on() ? p.src.def.growShot : 0;      // (Avalanche: the snowball grows as it flies, as its blow does, and sheds snow behind it)
      if (gr) { const far = Math.min(gr, Math.hypot(p.x - p.ox, p.y - p.oy) / 200), sp = Math.hypot(p.vx, p.vy) || 1; rad *= 1 + far * 1.1; ctx.fillStyle = 'rgba(255,255,255,.7)'; for (let j = 1; j <= 3; j++) { ctx.beginPath(); ctx.arc(p.x - p.vx / sp * rad * j * 1.3, p.y - p.vy / sp * rad * j * 1.3 + (j & 1 ? 2 : -2), rad * (0.5 - j * 0.1), 0, 6.29); ctx.fill(); } }
      ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p.x, p.y, rad + 1.4, 0, 6.29); ctx.fill();
      ctx.fillStyle = p.color || '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, 6.29); ctx.fill();
    }
  }
}

// Particles are by far the most numerous effect, so they are gathered by colour and fade step (eight steps) and each
// group is filled in one go, after everything else.
const dotGroups = new Map();
// Drawn in two passes: what happens in the world (sparks, rings, bolts, the fallen), then, with `words` set, what is
// written over it (numbers, glyphs, speech bubbles), which goes on the labels layer.
/* ---- the louder kit (js/fx.js): light that is added to the picture, and things painted on the ground ---- */
const ADD = { glow: 1, flame: 1, pillar: 1, lance: 1, fbolt: 1, spark: 1 }, adds = [];
const glowCache = new Map();
function glowSprite(color) {      // a soft round light in one colour, drawn once and stretched to fit
  let c = glowCache.get(color); if (c) return c;
  c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.75)'); gr.addColorStop(0.6, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, 64, 64);
  if (glowCache.size > 80) glowCache.clear();
  glowCache.set(color, c); return c;
}
FO.glowSprite = glowSprite;
function drawAdds(ctx) {
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < adds.length; i++) {
    const f = adds[i], k = f.life / f.max;
    switch (f.kind) {
      case 'glow': { if (!onScreen(f.x, f.y, f.r * 1.4)) break; const R = f.r * (1.25 - 0.25 * k); ctx.globalAlpha = Math.min(1, k * 1.6) * f.a * (fine ? (.31 - .17 * (fine.vfx?.load || 0)) : 1); ctx.drawImage(glowSprite(f.color), f.x - R, f.y - R, R * 2, R * 2); break; }
      case 'flame': { if (!onScreen(f.x, f.y, 30)) break; const R = f.r * (0.35 + 0.65 * k); ctx.globalAlpha = Math.min(1, k * 2) * (fine ? .4 : .85); ctx.drawImage(glowSprite(f.color), f.x - R, f.y - R * 1.35, R * 2, R * 2.7); break; }
      case 'spark':
        if (!onScreen(f.x, f.y, 30)) break;
        ctx.globalAlpha = Math.min(1, k * 2); ctx.strokeStyle = f.color; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - f.vx * f.len, f.y - f.vy * f.len); ctx.stroke(); break;
      case 'pillar': {      // a column of light from the sky down to a point
        const w = f.w * (0.3 + 0.7 * k), spr = glowSprite(f.color);
        ctx.globalAlpha = Math.min(1, k * 2.2) * 0.7; ctx.drawImage(spr, f.x - w * 1.6, f.y - f.h, w * 3.2, f.h * 1.08);
        ctx.fillStyle = '#fff'; ctx.globalAlpha = Math.min(1, k * 2.2) * 0.8; ctx.fillRect(f.x - w * 0.16, f.y - f.h, w * 0.32, f.h);
        ctx.globalAlpha = Math.min(1, k * 2) * 0.7; ctx.drawImage(spr, f.x - w * 2.2, f.y - w * 0.9, w * 4.4, w * 1.8); break;
      }
      case 'lance': {       // a wide beam: a glow along it and a white core
        const dx = f.x2 - f.x, dy = f.y2 - f.y, L = Math.hypot(dx, dy) || 1, w = f.w * (0.25 + 0.75 * k);
        ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(Math.atan2(dy, dx));
        ctx.globalAlpha = Math.min(1, k * 2) * 0.9; ctx.drawImage(glowSprite(f.color), -w, -w * 1.6, L + w * 2, w * 3.2);
        ctx.fillStyle = '#fff'; ctx.globalAlpha = Math.min(1, k * 2.4); ctx.fillRect(0, -w * 0.16, L, w * 0.32);
        ctx.restore(); break;
      }
      case 'fbolt':
        for (const [col, lw, al] of [[f.color, f.w * 4.5, 0.25], [f.color, f.w * 1.8, 0.8], ['#fff', f.w * 0.7, 1]]) {
          ctx.globalAlpha = Math.min(1, k * 1.8) * al; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
          ctx.moveTo(f.pts[0][0], f.pts[0][1]); for (let j = 1; j < f.pts.length; j++) ctx.lineTo(f.pts[j][0], f.pts[j][1]);
          for (const b of f.br) { ctx.moveTo(b[0][0], b[0][1]); for (let j = 1; j < b.length; j++) ctx.lineTo(b[j][0], b[j][1]); }
          ctx.stroke();
        }
        break;
    }
  }
  adds.length = 0; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function drawFxGround(ctx) {
  const list = world.fx; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < list.length; i++) {
    const f = list[i]; if (!f.ground || fine?.action?.owns(f) || !onScreen(f.x, f.y, f.r + 20)) continue;
    const k = f.life / f.max;
    switch (f.kind) {
      case 'wave': {        // a ring racing outwards over the ground
        const R = f.r * (0.2 + 0.8 * (1 - k * k));
        ctx.beginPath(); ctx.arc(f.x, f.y, R, 0, 6.29);
        ctx.globalAlpha = k * 0.4; ctx.strokeStyle = f.color; ctx.lineWidth = f.w * (0.6 + 1.8 * k); ctx.stroke();
        ctx.globalAlpha = k * 0.85; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(0.8, f.w * 0.3 * k + 0.5); ctx.stroke(); break;
      }
      case 'crack':
        ctx.globalAlpha = Math.min(1, k * 2.5) * 0.7; ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath();
        for (const pts of f.rays) { ctx.moveTo(f.x, f.y); for (let j = 1; j < pts.length; j++) ctx.lineTo(f.x + pts[j][0], f.y + pts[j][1]); }
        ctx.stroke(); break;
      case 'sigil': {       // a circle of marks on the ground, turning
        if (fine) { fine.vfx.sigil(ctx, f, k); break; }
        const e = 1 - k, R = f.r * Math.min(1, e * 5 + 0.3), a0 = f.spin + e * 1.6, n = f.n;
        ctx.save(); ctx.translate(f.x, f.y); ctx.scale(1, 0.62);
        ctx.globalAlpha = Math.min(1, k * 3) * 0.85; ctx.strokeStyle = f.color; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.29); ctx.moveTo(R * 0.72, 0); ctx.arc(0, 0, R * 0.72, 0, 6.29);
        for (let j = 0; j < n; j++) { const a = a0 + j / n * 6.283, b = a0 + ((j + 2) % n) / n * 6.283; ctx.moveTo(Math.cos(a) * R * 0.72, Math.sin(a) * R * 0.72); ctx.lineTo(Math.cos(b) * R * 0.72, Math.sin(b) * R * 0.72); }
        ctx.stroke();
        ctx.globalAlpha = Math.min(1, k * 3) * 0.16; ctx.fillStyle = f.color; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.29); ctx.fill();
        ctx.restore(); break;
      }
    }
  }
  ctx.globalAlpha = 1;
}
function drawFx(ctx, z, words) {
  const list = world.fx;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (!words) for (const gs of dotGroups.values()) for (let a = 1; a <= 8; a++) gs[a].length = 0;
  for (let i = 0; i < list.length; i++) {
    const f = list[i], k = f.life / f.max;
    if (f.ground || fine?.action?.owns(f)) continue;                          // (drawn under the units: drawFxGround)
    if ((f.kind === 'text' || f.kind === 'glyph' || f.kind === 'bubble' || f.kind === 'call') !== words) continue;
    if (ADD[f.kind]) { adds.push(f); continue; }     // (the glowing ones are drawn together, added to the picture)
    if (f.kind !== 'bubble' && f.kind !== 'bolt' && f.kind !== 'tracer' && f.kind !== 'beam' && !onScreen(f.x, f.y, (f.r || f.size || 20) + 10)) continue;
    switch (f.kind) {
      case 'smoke':
        ctx.globalAlpha = Math.min(1, k * 1.6) * 0.32; ctx.fillStyle = f.color; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.29); ctx.fill(); break;
      case 'shard': {
        const c = Math.cos(f.rot), sn = Math.sin(f.rot), r = f.r;
        ctx.globalAlpha = Math.min(1, k * 2.5); ctx.fillStyle = f.color; ctx.strokeStyle = INK; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(f.x + c * r * 1.5, f.y + sn * r * 1.5); ctx.lineTo(f.x - c * r - sn * r * 0.7, f.y - sn * r + c * r * 0.7); ctx.lineTo(f.x - c * r + sn * r * 0.7, f.y - sn * r - c * r * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke(); break;
      }
      case 'call': {
        const e = 1 - k, pop = e < 0.12 ? 0.5 + e / 0.12 * 0.85 : e < 0.22 ? 1.35 - (e - 0.12) / 0.1 * 0.35 : 1, sz = f.size * pop;
        ctx.globalAlpha = Math.min(1, k * 3);
        ctx.font = `700 ${sz}px ${UI_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
        ctx.lineWidth = sz * 0.36; ctx.strokeStyle = INK; ctx.strokeText(f.str, f.x, f.y);
        ctx.lineWidth = sz * 0.18; ctx.strokeStyle = '#fff'; ctx.strokeText(f.str, f.x, f.y);
        ctx.fillStyle = f.color; ctx.fillText(f.str, f.x, f.y); break;
      }
      case 'dot': {
        let gs = dotGroups.get(f.color);
        if (!gs) { gs = [null, [], [], [], [], [], [], [], []]; dotGroups.set(f.color, gs); }
        gs[Math.max(1, Math.ceil(Math.min(1, k * 1.6) * 8))].push(f); break;
      }
      case 'slash':
        ctx.globalAlpha = k * 0.75; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2.4, f.r * 0.22);
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, f.a - 0.8, f.a + 0.8); ctx.stroke();
        ctx.strokeStyle = f.color; ctx.lineWidth = Math.max(1, f.r * 0.09); ctx.stroke(); break;
      case 'ring':
        ctx.globalAlpha = k * 0.85; ctx.strokeStyle = f.color; ctx.lineWidth = f.w;
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1.15 - k * 0.55), 0, 6.29); ctx.stroke(); break;
      case 'tracer':
        if (fine) { fine.vfx.tracer(ctx, f, k); break; }
        ctx.globalAlpha = k; ctx.strokeStyle = f.color; ctx.lineWidth = f.w;
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke(); break;
      case 'bolt':
        ctx.globalAlpha = k;
        for (const [col, lw] of [[INK, 5], [f.color, 3], ['#fff', 1.2]]) {
          ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(f.pts[0][0], f.pts[0][1]);
          for (let j = 1; j < f.pts.length; j++) ctx.lineTo(f.pts[j][0], f.pts[j][1]);
          ctx.stroke();
        }
        break;
      case 'beam':
        ctx.globalAlpha = k * 0.8; ctx.strokeStyle = f.color; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(f.a.x, f.a.y); ctx.lineTo(f.b.x, f.b.y); ctx.stroke(); break;
      case 'ghost': {
        if (fine?.has(f.def)) { fine.fall(ctx, f, k); break; }
        // keels over backwards about its feet, then fades
        const spr = FO.sprite(f.def, f.team, lod), sz = spr.width / lod, r = f.def.r, e = 1 - k, fall = Math.min(1, e * 2.2);
        ctx.globalAlpha = Math.min(1, k * 2.4) * 0.9;
        place(ctx, f.x, f.y + r * 0.85, (f.face || 1) * (1 + fall * 0.06), 1 - fall * 0.12, -fall * fall * 1.45);
        ctx.drawImage(spr, -sz / 2, -sz / 2 - r * 0.85, sz, sz);
        resetT(ctx); break;
      }
      case 'text':
        ctx.globalAlpha = Math.min(1, k * 2);
        ctx.font = `700 ${f.size}px ${UI_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = f.size * 0.28; ctx.strokeStyle = '#fff'; ctx.strokeText(f.str, f.x, f.y);
        ctx.fillStyle = f.color; ctx.fillText(f.str, f.x, f.y); break;
      case 'glyph': {
        ctx.globalAlpha = Math.min(1, k * 2);
        const g = FO.glyphSprite(f.g, f.size); ctx.drawImage(g, f.x - g.px / 2, f.y - g.px / 2, g.px, g.px); break;
      }
      case 'bubble': {
        const u = f.u, a = Math.min(1, k * 6, (1 - k) * 12 + 0.2);
        ctx.globalAlpha = a;
        const fs = 12 / Math.max(0.7, Math.min(z, 1.5));
        ctx.font = `600 ${fs}px ${UI_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const w = ctx.measureText(f.text).width + fs * 1.3, h = fs * 1.9, bx = u.x, by = u.y - u.def.r - fs * 0.9 - (u.def.flying ? u.def.r * 0.5 : 0);
        ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(bx - fs * 0.45, by - 2); ctx.lineTo(bx, by + fs * 0.55); ctx.lineTo(bx + fs * 0.45, by - 2); ctx.fill();
        roundRect(ctx, bx - w / 2, by - h, w, h, h / 2); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = fs * 0.14; ctx.stroke();
        ctx.fillStyle = INK; ctx.fillText(f.text, bx, by - h / 2 + fs * 0.05); break;
      }
    }
    ctx.globalAlpha = 1;
  }
  if (words) return;
  if (adds.length) drawAdds(ctx);
  for (const [color, gs] of dotGroups) {
    for (let a = 1; a <= 8; a++) {
      const g = gs[a]; if (!g.length) continue;
      ctx.globalAlpha = a / 8; ctx.fillStyle = color; ctx.beginPath();
      for (let i = 0; i < g.length; i++) { const f = g[i];
        if (fine) ctx.rect(Math.round(f.x-f.r*.65), Math.round(f.y-f.r*.65), Math.ceil(f.r*1.3), Math.ceil(f.r*1.3));
        else { ctx.moveTo(f.x + f.r, f.y); ctx.arc(f.x, f.y, f.r, 0, 6.29); } }
      ctx.fill();
    }
  }
  if (dotGroups.size > 200) dotGroups.clear();      // colours come and go; don't keep empty groups forever
  ctx.globalAlpha = 1;
}
})();
