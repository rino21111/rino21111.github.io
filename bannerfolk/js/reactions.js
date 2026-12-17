/* =====================================================================
   BANNERFOLK · reactions
   Terrain that reacts to what happens on it. The rules, all of them:
     fire     heat sets flammable tiles (trees, barricades) alight; fire spreads to flammable
              neighbours, burns whoever stands in it, and leaves bare ground
     melting  heat turns ice to water
     freezing cold turns water to ice and lava to rock, and puts fires out
     shock    lightning that lands in water hits everyone standing in that stretch of water
     cooling  lava touching water hardens into rock
     flow     water pours into pits next to it (and on under a road bridge), and spills through a broken or burnt barricade
     clouds   steam rises where fire meets water, smoke rolls off anything burning, and bogs give off gas. Nobody can
              shoot through steam or smoke. Clouds drift downwind and thin out. Steam carries lightning; gas poisons whoever
              breathes it and goes up in a rolling blast the moment fire touches it
   Heat comes from explosions, dragon breath, meteors, lava, lightning and anyone on fire.
   Cold comes from Deep Freeze and snowballs.
   Terrain opts in with fields: flammable, burnTime, burnsTo, meltsTo, freezesTo, conducts, floodable, gassy, smoky.
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world, fx = FO.fx, T = FO.TILE;
let TC = world.TC, TR = world.TR, N = TC * TR;            // the field can change size (world.resize)
FO.on('field', () => { TC = world.TC; TR = world.TR; N = TC * TR; });
const STEP = 0.2;
let fire = world.fire = new Float32Array(N);      // seconds each tile has left to burn (0 = not burning)
const burning = world.burning = new Set();
let floods = [], acc = 0, shocked = null;
const spilt = new Set();                          // tiles that are water only because a flood put it there
const R = FO.react = {};
const STEAM = 1, SMOKE = 2, GAS = 3, LIFE = [0, 3.5, 4.5, 7], DRIFT = [0, 0.07, 0.12, 0.09], MAXCLOUD = 700;
let cloud = world.cloud = new Uint8Array(N), cloudT = world.cloudT = new Float32Array(N), fuse = [], wind = 0, booms = 0;
const clouds = world.clouds = new Set();
FO.on('field', () => { fire = world.fire = new Float32Array(N); burning.clear(); spilt.clear(); floods = []; shocked = null; cloud = world.cloud = new Uint8Array(N); cloudT = world.cloudT = new Float32Array(N); clouds.clear(); fuse = []; });

const defAt = i => FO.terrain[world.tiles[i]] || null;
const idOf = name => FO.terrainById[name] ? FO.terrainById[name].index : 0;
const cx = i => (i % TC + 0.5) * T, cy = i => (((i / TC) | 0) + 0.5) * T;
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = N4.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
function near(i, dirs, fn) {
  const x = i % TC, y = (i / TC) | 0;
  for (let k = 0; k < dirs.length; k++) { const nx = x + dirs[k][0], ny = y + dirs[k][1]; if (nx >= 0 && ny >= 0 && nx < TC && ny < TR) fn(ny * TC + nx, k >= 4); }
}
function tilesIn(x, y, rad, fn) {
  const own = world.tileIndex(x, y);
  if (rad <= 0) { if (own >= 0) fn(own); return; }
  const x0 = Math.max(0, ((x - rad) / T) | 0), x1 = Math.min(TC - 1, ((x + rad) / T) | 0), y0 = Math.max(0, ((y - rad) / T) | 0), y1 = Math.min(TR - 1, ((y + rad) / T) | 0);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const i = ty * TC + tx;
    if (i === own || ((tx + 0.5) * T - x) ** 2 + ((ty + 0.5) * T - y) ** 2 <= rad * rad) fn(i);
  }
}
const steam = i => { fx.dots(cx(i), cy(i) - 4, '#ffffff', 3, 45, 2.6); puff(i, STEAM); FO.fine?.fire?.front(i); };

/* ---------- clouds ---------- */
function puff(i, kind, t) {
  if (i < 0 || i >= N || clouds.size >= MAXCLOUD) return;
  const d = defAt(i); if (d && d.solid) return;
  if (cloud[i] === GAS && kind !== GAS) return;                    // gas stays gas until it burns
  t = t || LIFE[kind] * (0.8 + Math.random() * 0.4);
  cloudT[i] = cloud[i] === kind ? Math.max(cloudT[i], t) : t; cloud[i] = kind; clouds.add(i);
}
const KINDS = { steam: STEAM, smoke: SMOKE, gas: GAS };
// A cloud of `kind` ('steam' | 'smoke' | 'gas') over everything within `rad` of (x, y), lasting about `t` seconds.
R.puff = function (x, y, kind, rad, t) { if (world.mode !== 'running') return; tilesIn(x, y, rad || 0, i => puff(i, KINDS[kind], t)); };
R.cloudAt = (x, y) => { const i = world.tileIndex(x, y); return i < 0 ? 0 : cloud[i]; };
R.cloudBetween = function (x0, y0, x1, y1) {
  if (!clouds.size) return false;
  const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 9));
  for (let k = 1; k <= n; k++) { const i = world.tileIndex(x0 + dx * k / n, y0 + dy * k / n); if (i >= 0 && (cloud[i] === STEAM || cloud[i] === SMOKE)) return true; }      // (gas is thin enough to see through)
  return false;
};
// Gas meeting fire: it goes up, scorches whoever is in it, lights what is under it, and sets off the gas next to it.
function burst(i) {
  if (cloud[i] !== GAS) return;
  cloud[i] = 0; cloudT[i] = 0; clouds.delete(i);
  const x = cx(i), y = cy(i), now = world.time;
  world.forNear(x, y, 26 + FO.maxR, u => {
    if (!u.alive || u.under || (u.blastT || 0) > now) return;
    const dx = u.x - x, dy = u.y - y, d = Math.hypot(dx, dy) || 1; if (d > 24 + u.def.r) return;
    u.blastT = now + 0.6;                                          // one fighter is caught by a rolling blast once, not by every tile of it
    FO.damage(u, 45, null, { el: 'fire', pure: true, nx: dx / d, ny: dy / d, knock: 110, inflict: ['burn', 2] });
  });
  const d = defAt(i); if (d && d.flammable) ignite(i);
  near(i, N8, n => { if (cloud[n] === GAS) fuse.push(n); });
  fx.dots(x, y, '#d8f27a', 3, 90, 2.6); fx.dots(x, y, '#ff9a3c', 3, 70, 2.2);
  if (booms++ % 5 === 0) FO.emit('boom', x, y, 30, 'fire');
}
function stepClouds() {
  if (fuse.length) { const f = fuse; fuse = []; for (const i of f) burst(i); }
  if (!clouds.size) return;
  for (const i of [...clouds]) {
    const k = cloud[i]; if (!k) { clouds.delete(i); continue; }
    if ((cloudT[i] -= STEP) <= 0) { cloud[i] = 0; clouds.delete(i); continue; }
    if (k === GAS && fire[i] > 0) { fuse.push(i); continue; }
    if (cloudT[i] > 1.2 && FO.chance(DRIFT[k])) {                    // drift, mostly downwind, thinning as it goes
      const dir = FO.chance(0.6) ? N4[wind] : N4[(Math.random() * 4) | 0], x = i % TC + dir[0], y = ((i / TC) | 0) + dir[1];
      if (x >= 0 && y >= 0 && x < TC && y < TR) {
        const n = y * TC + x, nd = defAt(n);
        if (!cloud[n] && !(nd && nd.solid) && clouds.size < MAXCLOUD) { cloud[n] = k; cloudT[n] = cloudT[i] * 0.85; clouds.add(n); if (FO.chance(0.5)) cloudT[i] *= 0.55; }
      }
    }
  }
  for (const u of world.units) {
    if (!u.alive || u.under) continue;
    const i = world.tileIndex(u.x, u.y); if (i < 0 || cloud[i] !== GAS) continue;
    if (u.def.element === 'fire' || FO.hasStatus(u, 'burn')) fuse.push(i);
    else { FO.applyStatus(u, 'poison', 2.5, null); FO.damage(u, 9 * STEP, null, { pure: true, quiet: true, kind: 'poison', el: 'poison' }); }      // breathing it is worse than a bite
  }
}

function ignite(i) {
  const d = defAt(i);
  if (!d || !d.flammable || fire[i] > 0) return false;
  fire[i] = (d.burnTime || 5) * (0.8 + Math.random() * 0.5); burning.add(i);
  return true;
}
function putOut(i) { if (fire[i] > 0) { fire[i] = 0; burning.delete(i); steam(i); } }
function become(i, name) { putOut(i); return world.setTile(i, name ? idOf(name) : 0); }

/* ---------- things that happen to terrain ---------- */
// Something hot at (x, y): everything flammable within `rad` catches, ice melts. rad 0 = just that tile.
R.heat = function (x, y, rad) {
  if (world.mode !== 'running') return;
  tilesIn(x, y, rad, i => {
    if (cloud[i] === GAS) fuse.push(i);
    const d = defAt(i); if (!d) return;
    if (d.flammable) ignite(i); else if (d.meltsTo) { const wet = d.meltsTo === 'water'; become(i, d.meltsTo); if (wet) steam(i); } else if (d.id === 'water' && FO.chance(rad > 0 ? 0.35 : 0.8)) puff(i, STEAM);
  });
  world.commitTiles();
};
// Something cold: fires go out, water freezes over, lava hardens.
R.chill = function (x, y, rad) {
  if (world.mode !== 'running') return;
  tilesIn(x, y, rad, i => { const d = defAt(i); if (!d) return; putOut(i); if (d.freezesTo) become(i, d.freezesTo); });
  world.commitTiles();
};
// Water played over (x, y): fire there goes out in steam, lava crusts over, oil is washed away.
R.douse = function (x, y) {
  if (world.mode !== 'running') return;
  const i = world.tileIndex(x, y); if (i < 0) return;
  const d = defAt(i);
  if (fire[i] > 0) putOut(i);
  else if (d && d.id === 'lava') { if (become(i, 'rock')) steam(i); }
  else if (d && d.id === 'oil' && FO.chance(0.5)) become(i, null);
  if (cloud[i] === SMOKE || cloud[i] === GAS) { cloud[i] = 0; cloudT[i] = 0; clouds.delete(i); }      // and it knocks smoke and gas out of the air
  world.commitTiles();
};
// Something spilt at (x, y): open ground (and anything that floods) within `rad` becomes `name`. Solid things and water stay.
R.spill = function (x, y, name, rad) {
  if (world.mode !== 'running') return;
  const id = idOf(name), def = FO.terrain[id];
  fx.dots(x, y, def.color || '#333', 6, 70, 2.4);
  tilesIn(x, y, rad, i => {
    const t = world.tiles[i], d = FO.terrain[t];
    if (t === id || (d && (d.solid || !d.floodable || d.lowGround))) return;
    let lit = fire[i] > 0; if (!lit && def.flammable) near(i, N4, n => { if (fire[n] > 0) lit = true; });
    if (fire[i] > 0) { fire[i] = 0; burning.delete(i); }
    world.setTile(i, id);
    if (lit && def.flammable) ignite(i);                              // spilt onto a fire, or beside one: it catches
  });
  world.commitTiles();
};
// Lightning at (x, y). If that is water, everyone standing in the same stretch of water (either side) is hit.
R.shock = function (x, y, dmg, src, skip) {
  if (world.mode !== 'running') return 0;
  const start = world.tileIndex(x, y), d0 = start >= 0 && defAt(start);
  if (start < 0 || !((d0 && d0.conducts) || cloud[start] === STEAM)) return 0;
  const seen = new Set([start]), q = [start];
  for (let h = 0; h < q.length && q.length < 220; h++) near(q[h], N4, n => { if (seen.has(n)) return; const d = defAt(n); if ((d && d.conducts) || cloud[n] === STEAM) { seen.add(n); q.push(n); } });
  let hits = 0;
  for (const u of world.units) {
    if (!u.alive || u.under || u.untargetable || (skip && skip.indexOf(u) >= 0)) continue;
    const ui = world.tileIndex(u.x, u.y);
    if (!seen.has(ui) || (u.def.flying && cloud[ui] !== STEAM)) continue;      // (steam reaches flyers too)
    FO.damage(u, u.wet ? dmg * 0.5 : dmg, src && src.alive ? src : null, { pure: true, el: 'shock' });      // (being wet doubles it again)
    if (u.alive) FO.applyStatus(u, 'stun', 0.6, null);
    hits++;
  }
  shocked = { tiles: q, t: 0.45 };
  for (let k = 0; k < Math.min(14, q.length); k++) { const i = q[(Math.random() * q.length) | 0]; fx.dots(cx(i), cy(i), '#fff7a8', 2, 70, 1.6); }
  return hits;
};

/* ---------- flooding ---------- */
function startFlood(i) {
  let source = -1; near(i, N4, n => { const d = defAt(n); if (d && d.id === 'water') source = n; });
  if (source < 0) return;
  if (floods.length) { floods[0].front.push(i); return; }             // one spill at a time: more gaps just widen it
  // a lake can spill about half its own size (70 tiles at most) over the whole battle, however many gaps open
  const seen = new Set([source]), q = [source]; let lake = 0, out = 0;
  for (let h = 0; h < q.length && q.length < 500; h++) { if (spilt.has(q[h])) out++; else lake++; near(q[h], N4, n => { const d = defAt(n); if (d && d.id === 'water' && !seen.has(n)) { seen.add(n); q.push(n); } }); }
  const left = Math.max(6, Math.min(70, Math.round(lake * 0.5))) - out;
  if (left > 0) floods.push({ front: [i], left });
}
const floodable = i => { const d = defAt(i); return !d || d.floodable; };
// Water arriving where fighters stand knocks them off their feet and carries them along: a flood is a weapon.
function sweep(i, from) {
  const x = cx(i), y = cy(i), fx_ = cx(from), fy_ = cy(from);
  let dx = x - fx_, dy = y - fy_; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
  FO.fine?.fire?.front(i, dx, dy);
  for (const u of world.units) {
    if (!u.alive || u.def.flying || u.under || u.carried || world.tileIndex(u.x, u.y) !== i) continue;
    const k = 260 / Math.sqrt(u.def.mass || 1);
    u.kx += dx * k; u.ky += dy * k;
    FO.damage(u, 45, null, { pure: true, quiet: true });
    if (u.alive) FO.applyStatus(u, 'stun', 1.4, null);
    if (FO.chance(0.3)) fx.text(u.x, u.y - u.def.r - 6, FO.pick(['glub', 'blub', 'whoa!', 'splash']), '#3d8fd6', 12);
  }
}
FO.on('tile-broken', (x, y, i) => { if (world.mode === 'running' && i != null) startFlood(i); });

/* ---------- the tick ---------- */
function step() {
  const water = idOf('water');
  // fire: burn down, spread, melt
  for (const i of [...burning]) {
    const d = defAt(i);
    if (!d || !d.flammable) { fire[i] = 0; burning.delete(i); continue; }
    fire[i] -= STEP;
    near(i, N8, (n, diag) => {
      const nd = defAt(n); if (!nd) return;
      if (nd.flammable) { if (fire[n] <= 0 && FO.chance((diag ? 0.03 : 0.075) * (nd.spread || 1))) ignite(n); }
      else if (nd.meltsTo && FO.chance(0.12)) { const wet = nd.meltsTo === 'water'; become(n, nd.meltsTo); if (wet) steam(n); }
    });
    if (!cloud[i] && FO.chance(d.smoky || 0.03)) puff(i, SMOKE);
    if (fire[i] <= 0) {
      fire[i] = 0; burning.delete(i);
      const wasSolid = d.solid;
      world.setTile(i, d.burnsTo ? idOf(d.burnsTo) : 0);
      FO.fine?.fire?.char(i);
      fx.dots(cx(i), cy(i), '#3a3a3a', 4, 50, 2.2);
      if (wasSolid) startFlood(i);
    } else if (FO.chance(0.25)) fx.dots(cx(i) + FO.rand(-6, 6), cy(i) - 8, FO.chance(0.5) ? '#ffb347' : '#6b6b6b', 1, 55, 1.8);
  }
  // props on or beside a fire: anything that burns catches (a barrel goes off)
  if (burning.size) for (const p of world.props) {
    if (p.dead || !p.def.flammable) continue;
    const i = world.tileIndex(p.x, p.y); let hot = fire[i] > 0;
    if (!hot) near(i, N4, n => { if (fire[n] > 0) hot = true; });
    if (hot && FO.chance(0.4)) FO.damageProp(p, 999);
  }
  // fighters standing in a fire burn; fighters on fire set light to what they stand in
  for (const u of world.units) {
    if (!u.alive || u.def.flying || u.under || u.carried) continue;
    const i = world.tileIndex(u.x, u.y); if (i < 0) continue;
    let hot = fire[i] > 0;
    if (!hot && burning.size) near(i, N4, n => {                       // pressed up against a burning hedge or barricade: that burns too
      if (hot || fire[n] <= 0) return;
      const rx = (n % TC) * T, ry = ((n / TC) | 0) * T, dx = u.x - FO.clamp(u.x, rx, rx + T), dy = u.y - FO.clamp(u.y, ry, ry + T);
      if (dx * dx + dy * dy < (u.def.r + 4) ** 2) hot = true;
    });
    if (hot) { FO.applyStatus(u, 'burn', 2.2, null); FO.damage(u, 14 * STEP, null, { pure: true, quiet: true, kind: 'burn', el: 'fire' }); }
    else if (u.alive && FO.hasStatus(u, 'burn') && FO.chance(0.07)) ignite(i);
  }
  // lava, pits and anything else that reacts to its neighbours. Changes are applied after the scan.
  const todo = [];
  for (let i = 0; i < N; i++) {
    const id = world.tiles[i]; if (!id) continue;
    const d = FO.terrain[id];
    if (d.id === 'lava') {
      let cooled = false;
      near(i, N4, n => {
        const nd = defAt(n); if (!nd || cooled) return;
        if (nd.id === 'water') cooled = true;
        else if (nd.flammable) { if (fire[n] <= 0 && FO.chance(0.03)) ignite(n); }
        else if (nd.meltsTo && FO.chance(0.05)) todo.push([n, nd.meltsTo, true]);
      });
      if (cooled) todo.push([i, 'rock', true]);
    } else if (d.gassy) {
      if (FO.chance(d.gassy)) { const t = LIFE[GAS] * (0.8 + Math.random() * 0.4); puff(i, GAS, t); near(i, N4, n => puff(n, GAS, t * 0.9)); }      // it comes up in a clump
    } else if (d.lowGround) {
      // wet if water is next to it, or just the other side of a bridge (up to three tiles of road in a straight line)
      let wet = false, from = i;
      const x = i % TC, y = (i / TC) | 0;
      for (let k = 0; k < 4 && !wet; k++) for (let j = 1; j <= 4; j++) {
        const nx = x + N4[k][0] * j, ny = y + N4[k][1] * j; if (nx < 0 || ny < 0 || nx >= TC || ny >= TR) break;
        const t = world.tiles[ny * TC + nx];
        if (t === water) { wet = true; from = ny * TC + nx; break; }
        if (!t || !FO.terrain[t].spans) break;
      }
      if (wet && FO.chance(0.4)) todo.push([i, 'water', false, from]);
    }
  }
  for (const [i, name, hiss, from] of todo) { if (become(i, name)) { if (hiss) steam(i); if (from != null) sweep(i, from); } }
  // a spill creeps outward a few tiles at a time until it runs out of water
  for (const f of floods) {
    for (let k = 0; k < 3 && f.front.length && f.left > 0; k++) {
      // take one of the oldest few at random, so the edge of the spill is ragged instead of a neat diamond
      const i = f.front.splice(Math.min(f.front.length - 1, Math.floor(FO.rand(0, 6))), 1)[0];
      if (world.tiles[i] === water || !floodable(i)) { k--; if (!f.front.length) break; continue; }
      let from = i; near(i, N4, n => { if (world.tiles[n] === water) from = n; });
      become(i, 'water'); spilt.add(i); f.left--; sweep(i, from);
      near(i, N4, n => { if (world.tiles[n] !== water && floodable(n) && f.front.indexOf(n) < 0) f.front.push(n); });
    }
  }
  floods = floods.filter(f => f.left > 0 && f.front.length);
  stepClouds();
  world.commitTiles();
}
R.busy = () => burning.size > 0 || floods.length > 0;           // something is still burning or spilling: the battle isn't quiet
R.tick = function (dt) {
  if (shocked && (shocked.t -= dt) <= 0) shocked = null;
  acc += dt;
  while (acc >= STEP) { acc -= STEP; step(); }
};
R.reset = function () {
  fire.fill(0); burning.clear(); floods = []; spilt.clear(); acc = 0; shocked = null;
  cloud.fill(0); cloudT.fill(0); clouds.clear(); fuse = []; booms = 0;
  let h = world.units.length; for (let i = 0; i < N; i += 7) h = (h * 31 + world.tiles[i]) | 0;      // the wind: the same for the same battlefield, without rolling dice for it
  wind = world.wind != null ? world.wind : (h >>> 0) % 4;
};
FO.on('reset', R.reset);
FO.on('start', R.reset);

/* ---------- drawing: flames on burning tiles, a flash on shocked water ---------- */
function flame(ctx, x, y, w, h, sway) {
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.quadraticCurveTo(x - w * 1.1, y - h * 0.5, x + sway, y - h);
  ctx.quadraticCurveTo(x + w * 1.1, y - h * 0.5, x + w, y);
  ctx.quadraticCurveTo(x, y + w * 0.9, x - w, y);
  ctx.closePath();
}
// Clouds: soft puffs, one or two to a tile, swaying a little. Drawn over everything, flyers included.
const PUFF = [null, null, null, null], TINT = [null, ['255,255,255', 0.85], ['58,56,62', 0.62], ['150,205,70', 0.7]];
function puffPic(k) {
  if (PUFF[k]) return PUFF[k];
  const n = 64, cv = document.createElement('canvas'); cv.width = cv.height = n;
  const c = cv.getContext('2d'), g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2), [rgb, a] = TINT[k];
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.7})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(0, 0, n, n);
  return PUFF[k] = cv;
}
R.drawClouds = function (ctx, now) {
  if (!clouds.size) return;
  if (FO.fine?.fire) return FO.fine.fire.vapour(ctx, now, N4[wind], true);
  for (const i of clouds) {
    const k = cloud[i]; if (!k) continue;
    const x = cx(i), y = cy(i); if (FO.onScreen && !FO.onScreen(x, y, T * 3)) continue;
    const a = Math.min(1, cloudT[i] / 1.4), s = T * (2.3 + 0.35 * Math.sin(now * 0.9 + i * 2.1)), ox = Math.sin(now * 0.7 + i * 1.3) * 3, oy = Math.cos(now * 0.55 + i * 0.7) * 2.5 - 5;
    ctx.globalAlpha = a; ctx.drawImage(puffPic(k), x + ox - s / 2, y + oy - s / 2, s, s);
  }
  ctx.globalAlpha = 1;
};
R.drawWater = function (ctx, now) {
  const effects = FO.fine?.fire;
  if (!effects) return;
  effects.fuel(ctx, now);
  effects.vapour(ctx, now, N4[wind], false);
  effects.spray(ctx);
  if (shocked) effects.lightning(ctx, shocked, now);
};
R.draw = function (ctx, now) {
  if (FO.fine?.fire) {
    FO.fine.fire.terrain(ctx, now);
    return;
  }
  if (shocked) {
    ctx.fillStyle = `rgba(255,247,150,${0.55 * shocked.t / 0.45})`;
    ctx.beginPath(); for (const i of shocked.tiles) ctx.rect((i % TC) * T, ((i / TC) | 0) * T, T, T); ctx.fill();
  }
  if (!burning.size) return;
  ctx.lineJoin = 'round';
  for (const i of burning) {
    if (FO.onScreen && !FO.onScreen(cx(i), cy(i), T * 2)) continue;
    const x = cx(i), y = cy(i) + 6, k = Math.min(1, fire[i] / 1.2), f = Math.sin(now * 11 + i * 1.7), g = Math.sin(now * 7 + i * 0.9);
    const h = (15 + f * 3) * (0.5 + 0.5 * k);
    flame(ctx, x, y, 7, h, g * 3); ctx.fillStyle = '#ff7a1a'; ctx.fill(); ctx.strokeStyle = '#1c1d22'; ctx.lineWidth = 1.3; ctx.stroke();
    flame(ctx, x + g, y - 0.5, 3.6, h * 0.58, -g * 2); ctx.fillStyle = '#ffd43b'; ctx.fill();
  }
};
})();
