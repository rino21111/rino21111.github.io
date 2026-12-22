/* =====================================================================
   BANNERFOLK · simulation
   Spawning, damage, statuses, projectiles, AI and the per-frame step.
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world;
let W = FO.W, H = FO.H;            // the field can change size (world.resize)
FO.on('field', () => { W = FO.W; H = FO.H; });

/* =====================================================================
   SPAWN / DAMAGE / HEAL / KILL
   ===================================================================== */
/* ---------- fight modes ----------
   teams: same colour fights together · units: same unit type fights together · ffa: everyone alone */
FO.fightModes = ['teams', 'units', 'ffa'];
FO.setMode = function (m) { world.fightMode = FO.fightModes.indexOf(m) >= 0 ? m : 'teams'; world.ffa = world.fightMode === 'ffa'; };
// What a fighter counts as in the battle report: in a units battle, the side it fights for (so helpers count for whoever
// brought them); otherwise the kind it started as (so Matt's Grungus is still Matt).
FO.kindOf = u => typeof u.side === 'string' && u.side[0] === 'k' && u.side[1] === ':' ? u.side.slice(2) : (u.def.formOf || u.def.id);
FO.sideFor = u => world.fightMode === 'ffa' ? 'u' + u.id : world.fightMode === 'units' ? 'k:' + u.def.id : u.team;

FO.spawn = function (def, x, y, team, o) {
  if (typeof def === 'string') def = FO.units[def];
  if (!def || world.units.length >= FO.MAX_UNITS) return null;
  FO.prepUnit(def);
  const id = world.nextId++;
  const u = {
    id, def, x, y, vx: 0, vy: 0, kx: 0, ky: 0, wantX: 0, wantY: 0,
    hp: def.hp, maxHp: def.hp, team, side: team,
    cd: Math.random() * def.attack.cd, target: null, retT: 0, losT: 0, losTg: null,
    shotOK: true, pathOK: true, wp: null, path: null,
    alive: true, flash: 0, face: team % 2 === 0 ? 1 : -1, phase: Math.random() * 6.28, moving: false, swing: 0,
    st: [], speedMul: 1, rateMul: 1, stunned: false, inHazard: false, wet: false, oiled: false, hidden: false,
    kills: 0, dmg: 0, hitMul: 1, ts: {}, born: world.time, pop: world.mode === 'edit' ? 0 : 0.25,
  };
  if (world.mode !== 'edit') u.side = o && o.side != null ? o.side : FO.sideFor(u);
  world.units.push(u);
  world.gridAdd(u);
  if (def.bannerId) FO.banners?.attach(u,def.bannerId);
  if (world.mode === 'running' && FO.stats) FO.stats.born(u);
  for (const t of def._onSpawn) t.impl.onSpawn(u, t.p);
  if (def._onAnyDeath.length) world.watchers.push(u);
  return u;
};
world.watchers = [];

// Commit once at the attack boundary. A delegated attack and a delayed
// volley inherit that commitment. A projectile keeps it even after its
// owner changes form or starts the next attack.
let serial = 0, active = null;
const actions = new WeakMap(), streams = new WeakMap();
FO.on('start', () => { serial = 0; });
FO.actionOf = u => actions.get(u);
FO.activeAction = u => active?.source === u ? active : undefined;
FO.streamOf = u => streams.get(u);
function release(u, target, kind, charged) {
  const x = u.x, y = u.y, dx = target ? target.x - x : 0, dy = target ? target.y - y : 0;
  const distance = Math.hypot(dx, dy);
  return { id: ++serial, source: u, target, kind, charged, def: u.def, at: world.time, t: world.time,
    x, y, z: u.z || 0, face: u.face, aim: dy, dx: distance ? dx / distance : u.face, dy: distance ? dy / distance : 0 };
}
FO.commitAction = function (u, target, kind, charged) {
  const a = release(u, target, kind, charged);
  const prev = actions.get(u), body = target?.def && FO.bodyOf(target.def);
  a.alt = prev ? !prev.alt : !!(u.id & 1);
  a.stopped = !!(body?.brace || (body?.guard && !(target.noCatch > world.time)));
  actions.set(u, a);
  u.firedT = world.time;
  FO.fine?.beginAttack?.(u, target, charged, a);
  return a;
};
FO.performAttack = function (kind, fire, receiver, args) {
  const u = args[0], parent = args[6] || FO.activeAction(u), outer = active;
  active = parent || FO.commitAction(u, args[1], kind, kind === 'melee' && FO.isCharging(u));
  try { return fire.apply(receiver, args); }
  finally { active = outer; }
};

// AIs with their own reach and cooldown still use a normal strike clock.
// Their steering, damage and special visuals stay with the AI.
FO.contactAttack = function (u, target, amount, opts) {
  if (!FO.flags.coherence) return FO.damage(target, amount, u, opts);
  const action = FO.commitAction(u, target, 'melee', false);
  opts.nx ??= action.dx; opts.ny ??= action.dy;
  opts.action = action; opts.charge = 1; opts.isCharge = false;
  const damage = FO.damage(target, amount, u, opts);
  FO.emit('swing', u, false, { target, action, landed: damage > 0, damage });
  return damage;
};

/* opts: nx, ny (hit direction), knock, direct (a real attack, triggers on-hit traits),
         pure (ignores armour), quiet (no flash / sound; used by damage over time), inflict: [statusId, seconds] */
// Height: hills are 1, pits are -1, everything else (and anything flying) is 0.
FO.level = u => u.high ? u.high : u.low ? -1 : 0;                              // 2 on a cliff top, 1 on a hill, -1 in a hollow
FO.sightMul = (u, a) => a.range ? (u.high >= 2 ? 1.5 : u.high ? 1.3 : u.low ? 0.8 : 1) : 1;      // high ground sees further (a cliff further still), low ground less far
FO.damage = function (t, amount, src, o) {
  if (!t.alive || amount <= 0 || t.untargetable) return 0;
  o = o || {};
  // March training belongs to this deployed member only. Reflections
  // and self-costs should not inherit the attacker's bonus a second time.
  if (src?.def?.marchPower && src !== t && !o.quiet) amount *= src.def.marchPower;
  if (FO.flags.coherence && src && !o.action && o.direct) o.action = FO.activeAction(src);
  const td = t.def._onDamaged;
  for (let i = 0; i < td.length; i++) { amount = td[i].impl.onDamaged(t, amount, src, o, td[i].p); if (!(amount > 0)) return 0; }
  if (o.el) { amount *= FO.elMult(o.el, t); if (!(amount > 0)) return 0; }
  if (FO.tune.canopy && o.shot && !o.pure) { const td = world.terrainAt(t.x, t.y); if (td && td.blockShot === 'cover') amount *= FO.tune.canopy; }      // a wood overhead
  if (FO.tune.rear && src && src !== t && !o.pure && t.dir != null && src.side !== t.side && !t.def.noRear) {      // (off by default) blows from behind and from the side
    const c = FO.aspect(t, src);
    if (c < -0.5) { amount *= FO.tune.rear; t.rearN = (t.rearN || 0) + 1; t.rearT = world.time; o.rear = true; } else if (c < 0.17) amount *= 1 + (FO.tune.rear - 1) * 0.4;
  }
  if (src && o.direct && (src.def.evo || src.evoBomb)) amount = FO.evoBlow(src, t, amount);
  if (src && src.def._onDeal && src.def._onDeal.length) { const dd = src.def._onDeal; for (let i = 0; i < dd.length; i++) amount = dd[i].impl.onDeal(src, t, amount, o, dd[i].p); if (!(amount > 0)) return 0; }      // (a trait that changes what its owner's blows are worth: js/trees.js)
  if (src && src.st && src.st.length) for (let i = 0; i < src.st.length; i++) { const sd = src.st[i].impl.onDeal; if (sd) { amount = sd(src, t, amount, o, src.st[i]); if (!(amount > 0)) return 0; } }      // (a status that changes what its bearer's blows are worth: a surge, an oath)
  for (let i = 0; i < t.st.length; i++) { const sd = t.st[i].impl.onDamaged; if (sd) { amount = sd(t, amount, src, o, t.st[i]); if (!(amount > 0)) return 0; } }      // (a status that changes what its bearer takes: a shield, a pin)      // (js/evolve.js: a copycat's, glutton's or snowball's blow; a hot potato changing hands)
  if (t.cursed > world.time) amount *= 2;                              // (a mummy's curse)
  if (src && src.rallied2 > world.time && o.direct) amount += 3;      // (rework: under the standard every blow lands 3 harder)
  const exposed = t.exposed > world.time;                             // (rework: walking to the Siren, guard down)
  if (exposed) { amount *= 1.5; if (o.direct && !o.shot) t.songWoke = true; }      // only a blow at arm's length wakes him
  if (src && !o.pure && FO.level(t) > FO.level(src)) amount *= FO.level(t) >= 2 ? 0.6 : 0.75;     // attacking uphill is hard work, up a cliff harder
  if (!o.pure) amount = Math.max(1, amount - (o.ap || exposed ? 0 : t.def.armor));                            // (ap: a crossbow bolt goes through armour)
  const cover = (t.marchBrace || t.marchGuards) && FO.marchOrders.defend(t,amount,src,o);
  if (cover) {
    amount -= cover.amount;
    if (cover.guard) {
      // Already mitigated. Credit the original attacker, but don't
      // invoke another chain of on-deal, on-damaged or on-hit hooks.
      takeHit(cover.guard,cover.amount,src,{quiet:true,warded:true});
      if (!t.alive) return 0;
    }
  }
  return takeHit(t,amount,src,o,cover);
};
function takeHit(t, amount, src, o, cover) {
  if (src) t.lastSrc = src;
  t.hurtT = world.time;
  if (FO.stats) FO.stats.hit(t, amount, src);
  t.hp -= amount;
  world.lastDamageT = world.time;
  if (src) {
    src.dmg += amount;
    if (!world.best || src.dmg > world.best.dmg) world.best = src;
  }
  if (!o.quiet) {
    if (amount > Math.max(1, t.maxHp * 0.003)) t.flash = 0.1;      // scratches on something huge don't flash it
    const exchanged = FO.flags.exchanges && FO.exchanges.hit(src, t, o, amount);
    if (!exchanged && o.knock && !(FO.flags.buckle && (FO.flags.coherence ? o.isCharge : o.charge > 1.5) && driveBack(t, src, o))) {
      const m = Math.min(650, o.knock / t.def.mass); t.kx += (o.nx || 0) * m; t.ky += (o.ny || 0) * m;
    }
    if (cover?.steady) FO.marchOrders.cushion(t,cover);
    FO.emit('hit', t, amount, src, o);
  }
  if (o.inflict) FO.applyStatus(t, o.inflict[0], o.inflict[1], src);
  if (o.direct && src && src.alive) { const h = src.def._onHit; for (let i = 0; i < h.length; i++) h[i].impl.onHit(src, t, amount, o, h[i].p); }
  if (src?.openers && o.direct && !o.quiet) FO.marchAssists.respond(t,src,o);
  if (t.hp <= 0) FO.kill(t, src);
  return amount;
}

FO.heal = function (t, amount) {
  if (!t.alive || t.hp >= t.maxHp) return 0;
  const before = t.hp;
  t.hp = Math.min(t.maxHp, t.hp + amount);
  if (FO.stats) FO.stats.healed(t.hp - before);
  return t.hp - before;
};

FO.kill = function (t, src, o) {
  if (!t.alive) return;
  t.alive = false; t.hp = 0;
  const ts = world.teamStats[t.team]; if (ts) ts.lost++;
  if (src && src !== t) {
    src.kills++;
    const ks = world.teamStats[src.team]; if (ks) { if (src.team === t.team) ks.own = (ks.own || 0) + 1; else ks.kills++; }      // (dropping your own side is not a knockout)
    const ky = world.typeStats[FO.kindOf(src)]; if (ky) ky.kills++;
    if (src.alive) { const k = src.def._onKill; for (let i = 0; i < k.length; i++) k[i].impl.onKill(src, t, k[i].p); }
  }
  const dt = t.def._onDeath;
  for (let i = 0; i < dt.length; i++) dt[i].impl.onDeath(t, src, dt[i].p);
  for (let i = 0; i < world.watchers.length; i++) {
    const w = world.watchers[i]; if (!w.alive || w === t) continue;
    const l = w.def._onAnyDeath; for (let k = 0; k < l.length; k++) l[k].impl.onAnyDeath(w, t, src, l[k].p);
  }
  world.fallen.push(t);
  FO.emit('death', t, src, o);
};

FO.applyStatus = function (u, id, dur, src) {
  const impl = FO.statuses[id];
  if (!impl || !u.alive || u.untargetable || u.def.immune.indexOf(id) >= 0) return;
  // how the states meet: wet things don't catch fire, oiled things burn twice as long, a chill freezes whatever is wet
  if (id === 'burn') { if (u.wet || u.def.element === 'water') return; if (u.oiled) dur *= 2; }
  else if (id === 'chill' && u.wet && u.def.immune.indexOf('frozen') < 0 && world.time >= (u.thawT || 0)) { FO.clearStatus(u, 'wet'); u.wet = false; u.thawT = world.time + 4; FO.applyStatus(u, 'frozen', 1.3, src); return; }
  else if (id === 'wet') { if (FO.hasStatus(u, 'burn')) FO.clearStatus(u, 'burn'); if (u.oiled) { FO.clearStatus(u, 'oiled'); u.oiled = false; } }
  for (const s of u.st) if (s.id === id) {
    if (dur > s.t) s.t = dur;
    s.src = src || s.src;
    if (src?.openers) FO.marchOpenings.offer(src,u,s);
    return;
  }
  const s = { id, impl, t: dur, src: src || null };
  u.st.push(s);
  FO.emit('status-applied', u, id, src);
  if (impl.onApply) impl.onApply(u, s);
  if (src?.openers) FO.marchOpenings.offer(src,u,s);
};
FO.hasStatus = (u, id) => { for (const s of u.st) if (s.id === id) return true; return false; };
FO.clearStatus = (u, id) => { u.st = u.st.filter(s => s.id !== id); };

/* Area damage. side = the attacker's side (those units are spared); pass null to hit everyone. */
FO.explode = function (x, y, R, dmg, src, side, o) {
  o = o || {};
  const el = o.el !== undefined ? o.el : (o.look || 'fire') === 'fire' ? 'fire' : o.look === 'ice' ? 'cold' : null;
  if (!o.gentle) world.breakTiles(x, y, R);
  if (FO.propsBlast) FO.propsBlast(x, y, R, dmg, o);
  world.forNear(x, y, R + FO.maxR, t => {
    if (!t.alive || (side != null && t.side === side) || t === o.skip) return;
    const dx = t.x - x, dy = t.y - y, d = Math.hypot(dx, dy) || 1;
    if (d > R + t.def.r) return;
    const k = 1 - 0.5 * Math.min(1, d / R);
    FO.damage(t, dmg * k, src, { nx: dx / d, ny: dy / d, knock: o.knock || 0, inflict: o.inflict, el, blast: true, projectile: o.projectile, action: o.action });
  });
  if (FO.react) { const look = o.look || 'fire'; if (look === 'fire') FO.react.heat(x, y, R * 0.7); else if (look === 'ice') FO.react.chill(x, y, R * 0.7); }
  if (!o.silent) FO.emit('boom', x, y, R, o.look || 'fire');
};

/* =====================================================================
   PROJECTILES
   FO.shoot({ look, x, y, vx, vy, life, dmg, side, src, rad, splash, inflict, knock, pierce, air, glyph, color,
              lob: { x1, y1, dur, h } })
   ===================================================================== */
FO.shoot = function (s) {
  if (FO.flags.coherence && s.src) {
    s.released = world.time;
    s.action = s.action || FO.activeAction(s.src) || release(s.src, s.src.target, s.look, false);
    // Trait streams can start before, during or after an ordinary attack.
    // They must never restart its cooldown, pose or follow-up traits.
    if (s.look === 'puff') streams.set(s.src, { at: s.released, def: s.src.def, dir: Math.sign(s.vx) || s.src.face });
  }
  s.rad = s.rad || 2; s.ox = s.x; s.oy = s.y; s.max = s.life;
  if (s.ax == null) { s.ax = s.x + (s.vx || 0) * (s.life || 0); s.ay = s.y + (s.vy || 0) * (s.life || 0); }
  if (s.lob) { s.lob.x0 = s.x; s.lob.y0 = s.y; s.lob.t = 0; s.z = 0; }
  world.shots.push(s);
  return s;
};
function landShot(s, x, y, hitUnit) {
  if (s.pinpoint) {                       // an arrow coming down: hits whoever is standing where it lands
    let best = null, bd = Infinity;
    world.forNear(x, y, FO.maxR + 8, o => {
      if (!o.alive || o.untargetable || o.side === s.side) return;
      const d = Math.hypot(o.x - x, o.y - y);
      if (d < o.def.r + 7 && d < bd) { bd = d; best = o; }
    });
    if (best) FO.damage(best, s.dmg, s.src, { projectile: FO.flags.coherence ? s : undefined, action: s.action, nx: (s.lob.x1 - s.lob.x0) / (s.lob.dur * 400), ny: (s.lob.y1 - s.lob.y0) / (s.lob.dur * 400), direct: true, shot: true, inflict: s.inflict, el: s.el });
    else FO.fx.dots(x, y, '#8a7a5c', 2, 50, 1.4);
    if (s.look === 'arrow') FO.emit('arrow-stop', s, best);
    if (FO.react && s.inflict && s.inflict[0] === 'burn') FO.react.heat(x, y, 0);      // a burning arrow lights what it lands in
    return;
  }
  if (s.splash) { FO.explode(x, y, s.splash, s.dmg, s.src, s.all ? null : s.side, { projectile: FO.flags.coherence ? s : undefined, action: s.action, inflict: s.inflict, knock: s.knock, look: s.boom || 'fire', gentle: s.soft, silent: s.soft, el: s.el }); if (s.soft) FO.emit('soft-land', x, y, s); }
  else if (hitUnit) {
    const sp = Math.hypot(s.vx, s.vy) || 1;
    FO.damage(hitUnit, s.dmg, s.src, { projectile: FO.flags.coherence ? s : undefined, action: s.action, nx: s.vx / sp, ny: s.vy / sp, knock: s.knock, inflict: s.inflict, direct: true, shot: true, el: s.el, ap: s.ap });
    if (s.look === 'arrow' && !(s.pierce > 0)) FO.emit('arrow-stop', s, hitUnit);
  }
  if (s.smash && FO.smashAt) FO.smashAt(x, y, s.smash);                    // a boulder goes through stone as well
  if (FO.react && s.spill) FO.react.spill(x, y, s.spill[0], s.spill[1]);
  if (FO.react && s.cloud) FO.react.puff(x, y, s.cloud[0], s.cloud[1], s.cloud[2]);
  if (FO.react && s.inflict && !s.splash) {            // fiery shots light what they land in; icy ones freeze it
    if (s.inflict[0] === 'burn') FO.react.heat(x, y, 0);
    else if (s.inflict[0] === 'chill' || s.inflict[0] === 'frozen') FO.react.chill(x, y, 16);
  }
  if (s.src && s.src.def._shotLand && s.src.def._shotLand.length) FO.emit('shot-land', x, y, s);      // (js/trees.js: what a form's shot does to the ground)
}
// Is a shield in the way of a shot that needs no time to arrive? The first shield-carrier on the target's side
// standing on the line from (x0, y0) to the target takes it instead.
FO.shotGuard = function (x0, y0, tg) {
  if (!FO.maxCatch) return null;
  const dx = tg.x - x0, dy = tg.y - y0, L2 = dx * dx + dy * dy || 1;
  let best = null, bt = 1;
  for (const o of world.units) {
    if (!o.alive || !o.def.shotCatch || o === tg || o.side !== tg.side || o.untargetable || o.noCatch > world.time) continue;
    const t = ((o.x - x0) * dx + (o.y - y0) * dy) / L2;
    if (t <= 0 || t >= bt) continue;
    const px = x0 + dx * t - o.x, py = y0 + dy * t - o.y, rr = o.def.r + o.def.shotCatch;
    if (px * px + py * py < rr * rr) { bt = t; best = o; }
  }
  return best;
};
function updateShots(dt) {
  const shots = world.shots;
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i];
    let dead = false;
    if (s.lob) {
      const L = s.lob; L.t += dt;
      const k = Math.min(1, L.t / L.dur);
      s.x = L.x0 + (L.x1 - L.x0) * k; s.y = L.y0 + (L.y1 - L.y0) * k; s.z = L.h * 4 * k * (1 - k);
      if (s.pinpoint) { s.vx = (L.x1 - L.x0) / L.dur; s.vy = (L.y1 - L.y0) / L.dur - L.h * 4 * (1 - 2 * k) / L.dur; }   // for drawing the arrow's angle
      if (k >= 1) { landShot(s, s.x, s.y, null); dead = true; }
    } else {
      s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
      if (s.look === 'puff' && s.inflict && s.inflict[0] === 'burn' && FO.react && FO.chance(dt * 5)) FO.react.heat(s.x, s.y, 0);   // fire breath scorches what it passes over
      else if (s.wash && FO.react && FO.chance(dt * 9)) FO.react.douse(s.x, s.y);      // and a hose puts out what it plays over
      if (s.life <= 0 || s.x < 0 || s.y < 0 || s.x > W || s.y > H) { dead = true; if (s.splash && s.life <= 0) landShot(s, s.x, s.y, null); }
      if (dead && !s.splash && s.look === 'arrow' && s.life <= 0) FO.emit('arrow-stop', s);
      if (!dead && world.props.length && FO.propShot(s)) {
        dead = true;
        if (s.splash) landShot(s, s.x, s.y, null);
        else if (s.look === 'arrow') FO.emit('arrow-stop', s);
      }
      if (!dead && !s.air) {
        const b = world.shotTileAt(s.x, s.y);
        if (b === 1 || (b === 2 && Math.hypot(s.x - s.ox, s.y - s.oy) > 34 && Math.hypot(s.x - s.ax, s.y - s.ay) > 34)
            || (b === 3 && world.ledgeStops(s.lv == null ? (s.lv = world.levelAt(s.ox, s.oy)) : s.lv, s.x, s.y, s.ax, s.ay))) {
          dead = true; FO.emit('shot-blocked', s.x, s.y);
          if (!s.splash && s.look === 'arrow') FO.emit('arrow-stop', s);
          if (s.splash) landShot(s, s.x, s.y, null);
        }
      }
      if (!dead) {
        world.forNear(s.x, s.y, s.rad + FO.maxR + FO.maxCatch, o => {
          if (!o.alive || o.untargetable || o.side === s.side || (s.hitIds && s.hitIds.indexOf(o.id) >= 0)) return;
          const dx = o.x - s.x, dy = o.y - s.y, rr = o.def.r + s.rad + (o.noCatch > world.time ? 0 : o.def.shotCatch || 0);      // a shield reaches out for shots passing close by (not one weighed down by a javelin)
          if (dx * dx + dy * dy < rr * rr) {
            landShot(s, s.x, s.y, o);
            if (s.pierce > 0) { s.pierce--; (s.hitIds = s.hitIds || []).push(o.id); }
            else { dead = true; return false; }
          }
        });
      }
    }
    if (dead) { shots[i] = shots[shots.length - 1]; shots.pop(); }
  }
}

/* =====================================================================
   AI
   ===================================================================== */
FO.ai = {};

function findEnemy(u) {
  let best = null, bd = Infinity;
  const cur = u.target && u.target.alive && u.target.side !== u.side ? u.target : null;
  const walled = world.navNeeded && !u.def.flying;
  const cands = walled ? [] : null;
  world.forNear(u.x, u.y, 340, o => {
    if (o.side === u.side || !o.alive || o.untargetable) return;
    let d = (o.x - u.x) ** 2 + (o.y - u.y) ** 2;
    if (o === cur) d *= 0.7;                       // a little stickiness
    if (walled) cands.push([d, o]);
    else if (d < bd) { bd = d; best = o; }
  });
  if (walled && cands.length) {
    // prefer the nearest enemy we can actually see; otherwise take the nearest and path to it
    cands.sort((a, b) => a[0] - b[0]);
    best = cands[0][1];
    for (let i = 0; i < Math.min(5, cands.length); i++) {
      const o = cands[i][1];
      if (!world.solidBetween(u.x, u.y, o.x, o.y)) { best = o; break; }
    }
  }
  if (!best) {
    const us = world.units;
    for (let i = 0; i < us.length; i++) {
      const o = us[i];
      if (!o.alive || o.side === u.side || o.untargetable) continue;
      const d = (o.x - u.x) ** 2 + (o.y - u.y) ** 2;
      if (d < bd) { bd = d; best = o; }
    }
  }
  return best;
}
FO.findEnemy = findEnemy;

// Can `u` see `tg` from where it stands? Not if tg is hidden in tall grass, or there is a cloud between them,
// unless they are close enough to make each other out anyway.
const SEE = 78;
FO.unseen = function (u, tg) {
  const d2 = (tg.x - u.x) ** 2 + (tg.y - u.y) ** 2, near = SEE + u.def.r + tg.def.r;
  if (d2 < near * near) return false;
  if (tg.hidden) return true;
  return !!(FO.react && FO.react.cloudBetween(u.x, u.y, tg.x, tg.y));
};
// Refresh what the unit knows about the line to `tg` a few times a second.
function sense(u, tg, los, dt) {
  u.losT -= dt;
  if (u.losT > 0 && u.losTg === tg) return;
  u.losT = u.marchSlot ? .14 : 0.1 + Math.random() * 0.08; u.losTg = tg;
  const def = u.def;
  u.shotOK = los === 'none' ? !(FO.tune.shadow && def.attack.arc && !def.flying && tg.side !== u.side) || FO.canLob(u, tg) : los === 'shot' ? !world.shotBlocked(u.x, u.y, tg.x, tg.y) : !world.solidBetween(u.x, u.y, tg.x, tg.y);
  if (u.shotOK && los !== 'walk' && def.attack.range > SEE && tg.side !== u.side && FO.unseen(u, tg)) u.shotOK = false;      // can't shoot what you can't see
  if (def.flying || !world.navNeeded) { u.pathOK = true; u.wp = null; return; }
  u.pathOK = world.walkClear(u.x, u.y, tg.x, tg.y, def.r * 0.9) && !world.hazardBetween(u.x, u.y, tg.x, tg.y);      // standing in lava: take the way out, not the short way across
  u.wp = u.pathOK ? null : world.waypoint(u, tg);
}
function steer(u, tg) {
  const p = u.wp || tg, dx = p.x - u.x, dy = p.y - u.y, d = Math.hypot(dx, dy) || 1;
  u.wantX = dx / d; u.wantY = dy / d;
}

// Nothing but a barricade between a unit and its target: go and break it down.
function siege(u, tg, a, dt) {
  let s = u.siege;
  if (!s || world.time - s.t > 1 || world.tiles[s.i] === 0) {
    const b = world.firstBreakable(u.x, u.y, tg.x, tg.y) || world.breakableNear(u.x, u.y, tg.x, tg.y, 150);
    s = u.siege = b ? { i: b.i, x: b.x, y: b.y, t: world.time } : null;
  }
  if (!s) return false;
  const dx = s.x - u.x, dy = s.y - u.y, d = Math.hypot(dx, dy) || 1;
  if (Math.abs(dx) > 2) u.face = dx > 0 ? 1 : -1;
  if (d > u.def.r + 16) { u.wantX = dx / d; u.wantY = dy / d; return true; }
  if (u.cd <= 0) {
    u.cd = a.cd; u.swing = 0.22;
    if (a.type === 'kamikaze') FO.kill(u, null, { quiet: true });        // the bomb does the rest
    else if (world.hitTile(s.i, Math.max(4, a.dmg))) u.siege = null;
  }
  return true;
}
FO.ai.sense = sense; FO.ai.steer = steer; FO.ai.siege = siege;   // for custom AIs in mechanics.js

// FO.ai.fighter, the standard AI, lives in tactics.js.

// Healers and other helpers: go to the most-hurt friend in reach and use the attack on them.
FO.ai.support = function (u, dt) {
  const def = u.def, a = def.attack, impl = def._atk;
  if (u.retT <= 0 || !u.target || !u.target.alive || u.target.side !== u.side || u.target.hp >= u.target.maxHp) {
    u.retT = u.marchSlot ? .4 : 0.3 + Math.random() * 0.2;
    let best = null, bs = 0, friend = null, fd = Infinity;
    world.forNear(u.x, u.y, 360, o => {
      if (o === u || !o.alive || o.side !== u.side) return;
      const dd = Math.hypot(o.x - u.x, o.y - u.y);
      if (o.def.ai !== 'support' && dd < fd) { fd = dd; friend = o; }
      const miss = 1 - o.hp / o.maxHp;
      if (miss < 0.04) return;
      const s = miss * 400 - dd;
      if (!best || s > bs) { bs = s; best = o; }
    });
    u.target = best;
    if (!best && !friend) {
      for (const o of world.units) {
        if (o === u || !o.alive || o.side !== u.side || o.def.ai === 'support') continue;
        const dd = Math.hypot(o.x - u.x, o.y - u.y);
        if (dd < fd) { fd = dd; friend = o; }
      }
    }
    u.friend = friend;
  }
  const tg = u.target;
  if (tg) {
    const dx = tg.x - u.x, dy = tg.y - u.y, d = Math.hypot(dx, dy) || 1;
    const reach = impl.reach(u, tg, a) * FO.sightMul(u, a);
    sense(u, tg, impl.los, dt);
    if (Math.abs(dx) > 2) u.face = dx > 0 ? 1 : -1;
    if (d > reach * 0.8 || !u.shotOK) steer(u, tg);
    if (d <= reach && u.shotOK && u.cd <= 0) { impl.fire(u, tg, a, dx / d, dy / d, d); u.cd = u.marchSlot ? a.cd : a.cd * (0.85 + Math.random() * 0.3); u.firedT = world.time; u.swing = 0.22; }
  } else if (u.friend && u.friend.alive) {
    const f = u.friend, d = Math.hypot(f.x - u.x, f.y - u.y);
    sense(u, f, 'walk', dt);
    if (d > 46 + f.def.r) steer(u, f);
  } else {
    // nobody left to help: fight with whatever is to hand (unless it never fights)
    if (def.peaceful) return;
    if (!u.foe || !u.foe.alive || u.retT <= 0.05) u.foe = findEnemy(u);
    const e = u.foe; if (!e) return;
    const dx = e.x - u.x, dy = e.y - u.y, d = Math.hypot(dx, dy) || 1, reach = def.r + e.def.r + 4;
    sense(u, e, 'walk', dt);
    if (d > reach) steer(u, e);
    else if (u.cd <= 0) {
      FO.contactAttack(u, e, a.bonk || 4, { nx: dx / d, ny: dy / d, direct: true });
      u.cd = 1; u.swing = 0.22;
    }
  }
};

// A planted shield has high resistance to incidental bumps. Once its feet
// break loose in a charge, its sliding inertia is closer to body weight.
function slideMass(d) {
  if (FO.flags.coherence) {
    const body = FO.bodyOf(d);
    return body.guard ? Math.min(body.resistance, body.mass * 1.7) : body.mass;
  }
  return d.shotCatch ? Math.min(d.mass, 1.7 * (d.r / 10) ** 2) : d.mass;
}
function canSlide(u) {
  return u.alive && u.def.speed > 0 && !u.def.flying && !u.under && !u.carried &&
    !(u.z > 0) && !u.ts.locked && !u.untargetable && !u.def.grid;
}
function impulse(u, x, y) {
  if (u.oakUntil > world.time) {
    if (!u.oakSlip) return;
    x *= u.oakSlip; y *= u.oakSlip;
  }
  const fresh = !u.buckle;
  const b = u.buckle || (u.buckle = { x: 0, y: 0, at: world.time });
  b.x += x; b.y += y;
  // Several simultaneous hits can add, but a step must stay within a body.
  const v = Math.hypot(b.x, b.y), limit = Math.min(510, u.def.r * 54);
  if (v > limit) { b.x *= limit / v; b.y *= limit / v; }
  if (fresh) FO.emit('skid', u, Math.min(v, limit));
}
// Only grounded bodies transfer momentum through the ranks.
FO.pushBody = function (u, x, y) {
  if (canSlide(u)) impulse(u, x, y);
};
function driveBack(t, src, o) {
  // Other damage multipliers (e.g. phalanx) also use o.charge.
  if (!src || !src.ts.run || !o.direct || o.braced || !canSlide(t) || src.def.flying || t.hp <= 0) return false;
  const approach = src.vx * o.nx + src.vy * o.ny;
  if (!(approach > 0)) return false;
  const m = slideMass(src.def), resistance = slideMass(t.def);
  const speed = Math.sqrt(o.knock * m / (m + resistance)) * (26 + Math.min(14, approach * .13)) *
    Math.min(1, 2 * m / resistance);
  const v = Math.hypot(src.vx, src.vy);
  const x = .58 * o.nx + .42 * src.vx / v, y = .58 * o.ny + .42 * src.vy / v;
  const k = speed / Math.hypot(x, y);
  impulse(t, x * k, y * k);
  return true;
}
// Share only closing speed along the contact normal. A glancing contact
// slides off sideways. No search radius, phantom hits or extra damage.
function compress(u, o, nx, ny) {
  const a = u.buckle, b = o.buckle;
  const va = a ? a.x * nx + a.y * ny : 0, vb = b ? b.x * nx + b.y * ny : 0;
  const closing = va - vb;
  if (closing < 15) return;
  const ma = slideMass(u.def), mb = slideMass(o.def);
  const j = closing / (ma + mb);
  if (a || j * mb > 28 && canSlide(u)) impulse(u, -nx * j * mb, -ny * j * mb);
  if (b || j * ma > 28 && canSlide(o)) impulse(o, nx * j * ma, ny * j * ma);
  if (FO.flags.exchanges && closing > 126) {
    if (!b && o.buckle) FO.exchanges.ram(u, o, nx, ny, closing);
    if (!a && u.buckle) FO.exchanges.ram(o, u, -nx, -ny, closing);
  }
}
function slide(u, dt) {
  const b = u.buckle;
  if (!canSlide(u) || b.x * b.x + b.y * b.y < 28 * 28) { u.buckle = null; return; }
  u.x += b.x * dt; u.y += b.y * dt;
  // The rear foot catches after the first lurch. Ice delays that catch.
  const catchStep = Math.max(0, world.time - b.at - .2);
  const drag = Math.exp(-dt * (u.slick ? 1.8 + 9 * catchStep :
    (u.inHazard || u.swimming ? 6 : 2.6) + 62 * catchStep));
  b.x *= drag; b.y *= drag;
}

/* =====================================================================
   PER-UNIT UPDATE
   ===================================================================== */
const LAVA_TURNS = [0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2.1, -2.1];
const hazardAt = (x, y) => { const t = world.terrainAt(x, y); return !!(t && t.hazard); };

// Project the resolved displacement onto the fighter's own velocity.
// A shove can stop a step, but never supplies distance toward the next
// one. Stop at the intended speed if another body pushes from behind.
function walkedSpeed(u, dt) {
  if (u.strideX == null || u.carried || u.thrown || u.stunned || u.buckle || u.slipT > 0) return 0;
  const speed = Math.hypot(u.vx, u.vy);
  if (!speed) return 0;
  const forward = (u.x - u.strideX) * u.vx + (u.y - u.strideY) * u.vy;
  return FO.clamp((forward / dt - u.strideAid) / speed, 0, speed);
}
// A March order is transient. Recheck both sides here in case a fighter
// died, went underground or changed allegiance between input and this step.
function leaderOrder(u) {
  if (!FO.flags.leader || u.def.ai !== 'fighter' || u.poss || u.under || u.carried || u.nature) return null;
  const order = u.marchOrder, t = order.target;
  if (t && (!t.alive || t.side === u.side || t.untargetable || t.under))
    return order.x || order.y ? { x: order.x, y: order.y } : null;
  return t || order.x || order.y || order.posted ? order : null;
}
function updateUnit(u, dt) {
  const def = u.def;
  if (u.flash > 0) u.flash -= dt;
  if (u.swing > 0) u.swing -= dt;
  if (u.pop > 0) u.pop -= dt;
  u.retT -= dt;

  // statuses
  let sm = 1, rm = 1, stun = false, blind = false, lure = false, wet = false, oiled = false;
  if (u.st.length) {
    for (let i = u.st.length - 1; i >= 0; i--) {
      const s = u.st[i]; if (!s) continue;            // a tick can clear other statuses (water puts out fire), shortening the list under us
      s.t -= dt;
      if (s.impl.tick) s.impl.tick(u, s, dt);
      if (!u.alive) return;
      if (s.t <= 0) { const k = u.st.indexOf(s); if (k >= 0) u.st.splice(k, 1); if (s.impl.onEnd) s.impl.onEnd(u, s); continue; }
      sm *= s.sm != null ? s.sm : s.impl.speedMul; rm *= s.rm != null ? s.rm : s.impl.rateMul;      // a status can set its own s.sm / s.rm as it goes
      if (s.impl.stun) stun = true; if (s.impl.blind) blind = true; if (s.impl.lure) lure = true;
      if (s.id === 'wet') wet = true; else if (s.id === 'oiled') oiled = true;
    }
  }
  u.wet = wet; u.oiled = oiled;
  // terrain underfoot
  u.inHazard = false; u.swimming = false; u.high = false; u.low = false; u.slick = false; u.hidden = false;
  if (!def.flying && !u.under) {
    const td = world.terrainAt(u.x, u.y);
    if (td) {
      if (def.swims && td.id === 'water') { sm *= def.swims; u.swimming = true; }   // swimmers are at home in water
      else if (def.waterWalk && td.id === 'water') { /* walks on the surface at full speed */ }
      else if (td.cold && def.element === 'cold') { /* snow and ice are home to anything made of cold */ }
      else sm *= td.speedMul;
      if (FO.tune.mire && td.id === 'mud') sm *= FO.tune.mire;                                      // deeper mud
      if (td.hazard) u.inHazard = true;
      if (td.highGround) u.high = td.ledge && world.anyLedge() ? 2 : 1;
      if (td.lowGround) u.low = true;
      if (td.slick && def.element !== 'cold') u.slick = true;
      if (td.hides && def.r < 22 && !FO.hasStatus(u, 'burn')) u.hidden = true;      // tall grass hides anyone small enough who isn't on fire
      if (td.onStand) { td.onStand(u, dt); if (!u.alive) return; }
    }
  }
  if (FO.tune.lock && !def.flying && !u.under && !def.slips && def.r < 22) {                      // (off by default) locked in a melee
    if ((u.lockT = (u.lockT || 0) - dt) <= 0) { u.lockT = 0.2; u.locked = FO.lockedBy(u); }
    if (u.locked) sm *= FO.tune.lock;
  } else u.locked = false;
  u.speedMul = sm; u.rateMul = rm; u.stunned = stun; u.blind = blind;
  const ou = def._onUpdate;
  for (let i = 0; i < ou.length; i++) { ou[i].impl.onUpdate(u, dt, ou[i].p); if (!u.alive) return; }

  u.wantX = 0; u.wantY = 0;
  if (!stun) {
    if (FO.flags.marchTeamwork && (u.marchGuards || u.marchTactic?.ally))
      u.rateMul*=FO.marchOrders.pace(u);
    u.cd -= dt * u.rateMul;
    let order = (u.marchOrder && leaderOrder(u)) || (u.bannerHunt && FO.banners.hunt(u));
    if (u.marchRaid && !order) order=FO.encounters.direct(u);
    if (u.reply) order = FO.marchOpenings.direct(u,order);
    if (order && u.marchBrace) u.marchBrace=0;
    const posted = u.marchTactic && !blind && !lure && !order && FO.marchOrders.direct(u,dt);
    if (u.marchGoal && !order && !posted && !blind && !lure && !u.nature) order=FO.objectives.direct(u);
    if (blind) FO.ai.blind(u, dt);                                  // can't see: no nature, no plan
    else if (lure) FO.ai.lured(u, dt);                              // there is a muffin
    else if (order) FO.ai.fighter(u, dt, order);
    else if (!posted && (!u.nature || !FO.nature.act(u, dt))) (FO.ai[def.ai] || FO.ai.fighter)(u, dt);      // a nature can hold a fighter back; otherwise its own AI decides
    if (u.nature) FO.nature.after(u);
    if (!posted && !order && !blind && !lure && !u.nature && !u.buckle && !u.carried && !u.under) {
      const movingInRank = FO.flags.ranks && FO.ranks?.steer(u);
      if (!movingInRank && FO.flags.exchanges && !u.ts.fm) FO.footwork(u, dt);
    }
  }
  if (FO.tune.turn) {                                                                              // (off by default) turn to face the opponent, or the way it is walking
    if (u.dir == null) u.dir = u.face > 0 ? 0 : Math.PI;
    const tg = u.target && u.target.alive && u.target.side !== u.side ? u.target : null;
    const want = tg ? Math.atan2(tg.y - u.y, tg.x - u.x) : Math.abs(u.wantX) + Math.abs(u.wantY) > 0.1 ? Math.atan2(u.wantY, u.wantX) : null;
    if (want != null && !stun) { let da = want - u.dir; da = Math.atan2(Math.sin(da), Math.cos(da)); const w = FO.turnRate(def) * dt; u.dir += Math.abs(da) <= w ? da : Math.sign(da) * w; }
  }
  // Nobody walks into lava of their own accord (a shove, a slide or a banana can still put them there), and anyone in it
  // makes for the nearest firm ground before anything else.
  if (world.navNeeded && !def.flying && !u.under) {
    if (u.inHazard) {
      let best = null, bd = 1e9;
      for (let k = 0; k < 16; k++) {
        const t = k * 0.3927, c = Math.cos(t), sn = Math.sin(t);
        for (let d = 10; d <= 90 && d < bd; d += 10) if (!hazardAt(u.x + c * d, u.y + sn * d)) { bd = d; best = k; break; }
      }
      if (best != null) { u.wantX = Math.cos(best * 0.3927); u.wantY = Math.sin(best * 0.3927); }
    } else if (u.wantX || u.wantY) {
      const L = def.r + 8, wx = u.wantX, wy = u.wantY, m = Math.hypot(wx, wy) || 1;
      const bad = (dx, dy) => hazardAt(u.x + dx * 4, u.y + dy * 4) || hazardAt(u.x + dx * L * 0.5, u.y + dy * L * 0.5) || hazardAt(u.x + dx * L, u.y + dy * L);
      if (bad(wx / m, wy / m)) {                                      // edge along it: the nearest heading that stays on firm ground
        let ok = false;
        for (const t of LAVA_TURNS) {
          const c = Math.cos(t), sn = Math.sin(t), dx = (wx * c - wy * sn) / m, dy = (wx * sn + wy * c) / m;
          if (!bad(dx, dy)) { u.wantX = dx * m; u.wantY = dy * m; ok = true; break; }
        }
        if (!ok) { u.wantX = 0; u.wantY = 0; }
      }
    }
  }
  let sp = def.speed * u.speedMul;
  // Shooters can't shoot and run: for a moment after each shot they back away at well under full speed, so retreating from a
  // charge between shots no longer keeps them out of reach for ever. Walking forward, or sideways, is not slowed.
  const T_ = FO.tune;
  if (T_.slow < 1 && u.firedT != null && world.time - u.firedT < T_.slowFor && FO.roleOf(def) === 'ranged' && u.target && u.target.alive) {
    const tx = u.target.x - u.x, ty = u.target.y - u.y, away = -(u.wantX * tx + u.wantY * ty) / (Math.hypot(tx, ty) || 1);
    if (away > 0.2) sp *= T_.slow;
  }
  const a = Math.min(1, dt * (u.slick ? 1.3 : 8));      // on ice you can't change direction quickly
  if (u.buckle) {
    // Regain traction as the skid slows. Leave attack cooldowns alone.
    const grip = FO.clamp(1 - Math.hypot(u.buckle.x, u.buckle.y) / 115, 0, 1);
    u.vx *= grip; u.vy *= grip; sp *= grip;
  }
  u.vx += (u.wantX * sp - u.vx) * a; u.vy += (u.wantY * sp - u.vy) * a;
  // A brace checks the free knockback component, never voluntary movement.
  const slip = u.oakUntil > world.time ? u.oakSlip : 1;
  if (FO.flags.coherence) {
    // Record the start after teleports and before knockback decays.
    u.strideX = u.x; u.strideY = u.y;
    u.strideAid = slip * Math.max(0, u.kx * u.vx + u.ky * u.vy);
  }
  u.x += (u.vx + slip * u.kx) * dt; u.y += (u.vy + slip * u.ky) * dt;
  const kd = Math.exp(-dt * (u.slick ? 1.5 : 6)); u.kx *= kd; u.ky *= kd;      // ...and a shove sends you sliding
  if (!FO.flags.coherence) {
    const v = Math.hypot(u.vx, u.vy);
    u.moving = v > 8;
    if (u.moving) u.phase += dt * v / (def.r * 0.8 + 4);
  }
}

/* =====================================================================
   STEP
   ===================================================================== */
// Rule switches. Everything an experiment might want to turn is here, so the lab can flip one without editing code.
FO.tune = {
  slow: 0.6, slowFor: 0.8,     // shooters backing away after a shot: speed multiplier, and for how long
  holdFast: true,              // in a level, a quiet field releases only the player's held fighters (false: both sides, the old rule; 'always': also outside levels, team 0 attacking)
  breakRanks: 150,             // a melee fighter leaves its formation when an enemy fighter is this close (plus reach and radii)
  crowd: 4,                    // how many attackers one target takes before others look elsewhere: its radius divided by this (at least 2)
  link: 85,                    // fighters placed within this of each other form one group
  // ---- manoeuvre rules: all OFF by default. With them off the game plays exactly as it did (tests/det.py, lab baseline check). ----
  lock: 0,                     // 0 = off. Otherwise a fighter within reach of an enemy melee fighter moves at this fraction of its speed (0.35): it can't
                               //   stroll past a line or walk out of a melee. Giants, flyers and anything with `slips` (ninjas) ignore it.
  turn: 0,                     // 0 = off. Otherwise fighters have a facing and turn at this rate (1 = normal; heavy and slow fighters turn slower).
                               //   They can only strike what they face, stay on the opponent they are trading blows with until hit from behind twice,
                               //   and shields only stop shots from the front.
  rear: 0,                     // 0 = off; needs turn. A blow from behind does this many times the damage (2), one from the side part of that.
  wait: false,                 // a group on Ambush or Hold that has a March route walks the route first, then waits or holds there ("go there and wait")
  // ---- honest ground: cover in woods and deeper mud are ON (lab/reports/stage5-ground.md); the wall shadow did not work and is off ----
  shadow: 0,                   // 0 = off. Otherwise a lobbed shot (arrows) can't land on anyone within this many tiles behind a wall, as seen from the
                               //   shooter (2). From high ground the shadow is half as deep.
  canopy: 0.5,                 // shots do this fraction of their damage to anyone standing in a wood (0 = off, the old rule)
  mire: 0.6,                   // an extra speed multiplier in mud, on top of its own: 0.6 makes mud 0.3 in all (0 = off, the old rule)
  climb: true,                 // cliffs are high ground: climbed onto from a hill, jumped down from anywhere (world.js). false: a cliff is a wall.
                               //   (Maps without cliffs play exactly the same either way.)
};
// Can this lobbing shooter drop a shot on that target? Not if the target is tucked in behind a wall. (Always true while FO.tune.shadow is off.)
FO.canLob = (u, tg) => !FO.tune.shadow || !world.inShadow(u.x, u.y, tg.x, tg.y, FO.tune.shadow * FO.TILE * (u.high ? 0.5 : 1));
// How a blow from `src` arrives on `t`: 1 = from dead ahead, -1 = from dead behind (always 1 while facing is off).
FO.aspect = (t, src) => { if (t.dir == null) return 1; const ax = src.x - t.x, ay = src.y - t.y, d = Math.hypot(ax, ay) || 1; return (Math.cos(t.dir) * ax + Math.sin(t.dir) * ay) / d; };
FO.turnRate = def => def.turn || FO.tune.turn * 0.1 * FO.clamp(def.speed / def.mass, 12, 90);        // radians a second: a knight about 2, a ninja about 7
FO.lockedBy = u => {
  let hit = false;
  world.forNear(u.x, u.y, u.def.r + FO.maxR + 30, o => {
    if (!o.alive || o.side === u.side || o.under || o.stunned || o.def.flying || o.def.attack.type !== 'melee') return;
    if (Math.hypot(o.x - u.x, o.y - u.y) <= o.def.r + u.def.r + (o.def.attack.reach || 4) + 8) { hit = true; return false; }
  });
  return hit;
};
// Something to happen a little later in battle time (not real time, so a fight plays out the same at any speed, and in tests).
world.later = [];
FO.later = (delay, fn) => { world.later.push([world.time + delay, fn]); };
FO.step = function (dt) {
  world.time += dt;
  if (world.later.length) {
    const due = world.later.filter(e => e[0] <= world.time);
    if (due.length) { world.later = world.later.filter(e => e[0] > world.time); for (const e of due) e[1](); }
  }
  world.ensureDerived();
  world.astarBudget = 14;
  world.rebuildGrid();
  if (FO.tactics) FO.tactics.tick(dt);
  FO.nature.tick();
  if (FO.flags.ranks) FO.ranks?.tick();
  FO.banners?.tick(dt);
  FO.encounters?.tick();
  const units = world.units;
  for (let i = 0; i < units.length; i++) {
    const u = units[i];
    if (!u.alive) continue;
    if (u.carried) FO.carryTick(u, dt);
    else if (u.marchRoll) {
      turnRoll=u.marchRoll;
      try { updateUnit(u,dt); } finally { turnRoll=null; }
    } else updateUnit(u, dt);
  }
  // Integrate after all attacks, including a hit on a unit that moved first.
  if (FO.flags.buckle || FO.flags.exchanges) for (const u of units) if (u.buckle) slide(u, dt);

  // keep units from overlapping (ground and air are separate layers). The hottest loop in the game, so it walks the
  // grid itself rather than going through forNear; the order it visits pairs in is the same.
  world.rebuildGrid();
  separate(units);
  // terrain + field edges
  for (let i = 0; i < units.length; i++) {
    const u = units[i]; if (!u.alive) continue;
    const x = u.x, y = u.y;
    if (!u.def.flying && !u.under && !u.carried) {
      world.resolveTiles(u);
    }
    const r = u.def.r;
    if (u.x < r) { u.x = r; u.kx = Math.abs(u.kx); } else if (u.x > W - r) { u.x = W - r; u.kx = -Math.abs(u.kx); }
    if (u.y < r) { u.y = r; u.ky = Math.abs(u.ky); } else if (u.y > H - r) { u.y = H - r; u.ky = -Math.abs(u.ky); }
    // Remove just the component stopped by a wall or the field edge.
    if (u.buckle && (u.x !== x || u.y !== y)) {
      const dx = u.x - x, dy = u.y - y, b = u.buckle;
      const into = b.x * dx + b.y * dy;
      if (into < 0) {
        if (FO.flags.exchanges) FO.exchanges.wall(u, dx, dy, into);
        const scale = into / (dx * dx + dy * dy);
        b.x -= scale * dx; b.y -= scale * dy;
      }
    }
    // lava is a wall to walking and to being jostled by a crowd: only a real shove (a blow, a blast, a banana) puts anyone in
    if (u.px != null && world.navNeeded && !u.def.flying && !u.under && !u.carried && Math.abs(u.kx) + Math.abs(u.ky) < 60 && !u.buckle && !(u.slipT > 0) && hazardAt(u.x, u.y) && !hazardAt(u.px, u.py)) {
      if (!hazardAt(u.px, u.y)) u.x = u.px; else if (!hazardAt(u.x, u.py)) u.y = u.py; else { u.x = u.px; u.y = u.py; }      // keep whatever part of the move stays on firm ground
    }
    if (FO.flags.coherence) {
      u.travelSpeed = walkedSpeed(u, dt);
      u.strideX = null; // units carried through the next step skip updateUnit
      u.moving = u.travelSpeed > 8;
      if (u.moving) u.phase += dt * u.travelSpeed / (r * 0.8 + 4);
    }
    // how it actually moved this step (blocked by a wall = not moving), for anything that leads a shot
    u.rvx = u.px == null ? 0 : (u.x - u.px) / dt; u.rvy = u.py == null ? 0 : (u.y - u.py) / dt; u.px = u.x; u.py = u.y;
  }

  if (FO.react) FO.react.tick(dt);
  if (FO.stats) FO.stats.tick();
  if (FO.accTick) FO.accTick(); if (FO.relicTick) FO.relicTick();      // battlefield accidents (js/accidents.js): the deeds that are states
  if (FO.lifeTick) FO.lifeTick();
  if (FO.fibTick) FO.fibTick();
  if (FO.evoTick) FO.evoTick(dt); if (FO.kwTick) FO.kwTick(dt); if (FO.treeTick) FO.treeTick(dt);                // (js/evolve.js: bombs, echoes, glue)
  if (FO.updateProps) FO.updateProps(dt);
  updateShots(dt);

  // drop the dead
  let anyDead = false;
  for (let i = 0; i < units.length; i++) if (!units[i].alive) { anyDead = true; break; }
  if (anyDead) {
    world.units = units.filter(u => u.alive);
    world.watchers = world.watchers.filter(u => u.alive);
  }
  checkEnd(dt);
};

function separate(units) {
  const G = world.grid, cells = G.cells, CELL = G.CELL, GC = G.GC, GR = G.GR, maxR = world.liveMaxR;
  for (let i = 0; i < units.length; i++) {
    const u = units[i]; if (!u.alive || u.under || u.carried) continue;
    const ur = u.def.r, um = u.def.mass, uf = u.def.flying, rad = ur + maxR, uid = u.id;
    const x0 = Math.max(0, ((u.x - rad) / CELL) | 0), x1 = Math.min(GC - 1, ((u.x + rad) / CELL) | 0);
    const y0 = Math.max(0, ((u.y - rad) / CELL) | 0), y1 = Math.min(GR - 1, ((u.y + rad) / CELL) | 0);
    for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
      const c = cells[cy * GC + cx];
      for (let k = 0; k < c.length; k++) {
        const o = c[k];
        if (o.id <= uid || !o.alive || o.under || o.carried || o.def.flying !== uf) continue;
        let dx = o.x - u.x, dy = o.y - u.y; const rr = ur + o.def.r, d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr) continue;
        let d = Math.sqrt(d2);
        if (d < 0.01) { const a = Math.random() * 6.28; dx = Math.cos(a); dy = Math.sin(a); d = 1; }
        const om = o.def.mass, ov = (rr - d) * 0.6, nx = dx / d, ny = dy / d, tot = um + om;
        if ((u.buckle || o.buckle) && u.side === o.side) compress(u, o, nx, ny);
        const pu = ov * (om / tot), po = ov * (um / tot);
        u.x -= nx * pu; u.y -= ny * pu; o.x += nx * po; o.y += ny * po;
      }
    }
  }
}

/* ---------- battle flow ---------- */
function sidesAlive() { const s = new Set(); for (const u of world.units) if (u.alive) s.add(u.side); return s; }

let stallT = 0, stallWin = 0, stallPos = null, prog = null, trail = [];
function checkEnd(dt) {
  if (world.result) return;
  if (FO.objectives?.active) {
    const result=FO.objectives.check(dt);
    if (result!=null) finish('win',result);
    return;
  }
  const sides = sidesAlive();
  if (sides.size <= 1) return finish(sides.size ? 'win' : 'wipeout');
  // stalemate: nobody has been hurt and nobody is really moving
  stallWin += dt;
  if (stallWin >= 3) {
    let moved = 0, n = 0;
    const next = new Map();
    for (const u of world.units) {
      next.set(u.id, [u.x, u.y]);
      const p = stallPos && stallPos.get(u.id);
      if (p) { moved += Math.hypot(u.x - p[0], u.y - p[1]); n++; }
    }
    const quiet = world.time - world.lastDamageT > 3 && n > 0 && moved / n < 9 && !(FO.react && FO.react.busy()) && !(world.rolling && world.time - world.rolling < 1);      // (rolling: an engine on its way, FO.flags.polish)
    stallT = quiet ? stallT + stallWin : 0;
    stallPos = next; stallWin = 0;
    if (stallT >= 6 && FO.flags.polish !== false && !world.limber) world.limber = world.time;      // (engines with nothing in reach roll forward: FO.ai.engine)
    if (stallT >= 6 && (FO.nature.breakAll() || FO.tactics.breakHolds())) stallT = 0;          // gone quiet: fighters holding back (or holding hills) stop holding back
    if (stallT >= 12) return finish('stalemate');
    // FO.flags.strong: a fight that is going nowhere is called, however busy it looks (a siren luring guards who walk back
    // to their posts never went quiet, and one fight in a hundred never ended). Going nowhere: once blows have been struck,
    // nobody has fallen for 40 s and no side has lost a twentieth of its health. And at dusk (world.dusk, set by the run)
    // the battle is over whatever is happening. Both end as the standoff does.
    if (FO.flags.strong !== false) {
      const hp = new Map(), cn = new Map(); for (const u of world.units) if (u.alive) { hp.set(u.side, (hp.get(u.side) || 0) + u.hp); cn.set(u.side, (cn.get(u.side) || 0) + 1); }
      let moved = !prog || !world.lastDamageT; if (prog) for (const [s, n] of prog.cn) if ((cn.get(s) || 0) < n || (hp.get(s) || 0) < prog.hp.get(s) * 0.95) moved = true;
      if (moved) prog = { t: world.time, hp, cn }; else for (const [s, n] of cn) if (n > prog.cn.get(s)) { prog.cn.set(s, n); prog.hp.set(s, Math.max(prog.hp.get(s) || 0, hp.get(s))); }      // (the newly raised count from here on)
      if (prog && world.time - prog.t >= 20 && !world.limber && FO.flags.polish !== false) world.limber = world.time;
      if (prog && world.time - prog.t >= 40) return finish('stalemate');
      // dusk: who was still falling? world.trend[team] is the share of its health a team lost in the last 45 s, so a side
      // that is slowly winning (sirens drowning the last guards one by one) is not judged on how few of it are left.
      if (world.dusk) { const th = {}; for (const u of world.units) if (u.alive) th[u.team] = (th[u.team] || 0) + u.hp; trail.push({ t: world.time, th }); while (trail.length > 1 && trail[1].t <= world.time - 45) trail.shift(); }
      if (world.dusk && world.time >= world.dusk) { const a = trail[0], b = trail[trail.length - 1]; world.trend = {}; if (a && b && b.t - a.t >= 20) for (const k in a.th) world.trend[k] = Math.max(0, 1 - (b.th[k] || 0) / (a.th[k] || 1)); return finish('stalemate'); }
      if (world.dusk && !world.duskTold && world.time >= world.dusk - 20) { world.duskTold = true; FO.emit('dusk', Math.round(world.dusk - world.time)); }
    }
  }
}
function finish(kind,objectiveWinner) {
  const alive = world.units.filter(u => u.alive);
  const winner=objectiveWinner==null ? alive[0] : alive.find(u=>u.team===objectiveWinner);
  world.result = {
    kind, time: world.time, mode: world.fightMode, ffa: world.ffa, survivors: alive.length,
    winner: kind === 'win' ? winner || null : null,
    winnerTeam: objectiveWinner ?? (kind === 'win' && alive.length && world.fightMode === 'teams' ? alive[0].team : null),
    mvp: world.best || null,
  };
  world.mode = 'over';
  FO.emit('end', world.result);
}

function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// A separate stream per deployed fighter keeps aim and attack traits
// independent of how often a neighbour has to reconsider its target.
FO.battleStream = mulberry;
let turnRoll=null;

// Run fn with the battle's own dice in place of the browser's, when the battle has them.
function seeded(fn) {
  if (!world.rng) return fn();
  const real = Math.random, outer=turnRoll;
  turnRoll=null;
  Math.random = world.rng.withTurns || world.rng;
  try { return fn(); } finally { Math.random = real; turnRoll=outer; }
}
FO.startBattle = function (battleSeed, prepareUnits) {
  let units = world.units;
  if (!units.length) return 'empty';
  world.snap = world.snapshot();
  world.snapMode = world.fightMode;
  const seed = Number.isInteger(battleSeed) ? battleSeed : FO.pickSeed ? FO.pickSeed() : null;
  world.rng = seed == null ? null : mulberry(seed);
  if (world.rng) { const keep = world.orders; world.nextId = 1; seeded(() => world.restore(world.snap)); world.orders = keep; units = world.units; }      // start from the saved set-up exactly, as a rematch will
  units.forEach(u => { u.side = FO.sideFor(u); u.target = null; u.retT = 0; u.losT = 0; u.path = null; u.born = 0; u.dir = null; u.rearN = 0; u.rearT = null; u.lockT = 0; u.locked = false; });
  if (sidesAlive().size < 2) { world.snap = null; return world.fightMode === 'ffa' ? 'ffa-one' : world.fightMode === 'units' ? 'units-one' : 'one-team'; }
  // Seeded restore rebuilt the units. Apply temporary company stats
  // before the ledger and formation listeners capture their definitions.
  if (prepareUnits) seeded(()=>prepareUnits(units));
  if (world.rng && units.some(u=>u.marchRoll)) {
    // Dispatch from the existing seeded step, without changing Math.random
    // for each individual. Spawns and delayed effects use the field dice.
    const roll=world.rng;
    roll.withTurns=()=> (turnRoll || roll)();
  }
  world.time = 0; world.lastDamageT = 0; world.limber = 0; world.rolling = 0; world.dusk = 0; world.duskTold = false; world.trend = null; world.result = null; world.best = null; world.fallen = []; world.later = [];
  world.teamStats = FO.teams.map((_, i) => ({ start: units.filter(u => u.team === i).length, kills: 0, lost: 0 }));
  world.startTotal = units.length;
  world.typeStats = {};
  for (const u of units) { const s = world.typeStats[u.def.id] || (world.typeStats[u.def.id] = { def: u.def, team: u.team, start: 0, kills: 0 }); s.start++; }
  stallT = 0; stallWin = 0; stallPos = null; prog = null; trail = [];
  world.clearFields();
  if (FO.stats) FO.stats.reset();
  world.mode = 'running';
  seeded(() => FO.emit('start'));
  return 'ok';
};
{ const step = FO.step; FO.step = dt => seeded(() => step(dt)); }
// Run fn with dice seeded by `seed` (map building, so a level is laid out the same every time).
FO.withSeed = function (seed, fn) { const keep = world.rng; world.rng = mulberry(seed); try { return seeded(fn); } finally { world.rng = keep; } };
FO.resetBattle = function () {
  if (!world.snap) return false;
  world.restore(world.snap);
  world.snap = null; world.result = null; world.mode = 'edit'; world.time = 0; world.best = null; world.fallen = []; world.later = [];
  world.watchers = world.watchers.filter(u => u.alive && world.units.indexOf(u) >= 0);
  FO.emit('reset');
  return true;
};
FO.clearField = function () {
  world.units = []; world.shots = []; world.fx = []; world.watchers = []; world.props = []; world.slipping = []; world.orders = [];
  world.tiles.fill(0); world.resetTileDamage(); world.ground = null; world.touchTiles();
  world.snap = null; world.result = null; world.mode = 'edit'; world.time = 0; world.best = null; world.fallen = [];
  FO.emit('reset');
};
world.teamStats = FO.teams.map(() => ({ start: 0, kills: 0, lost: 0 }));
world.typeStats = {};
world.fallen = []; world.best = null; world.lastDamageT = 0; world.snap = null;

/* =====================================================================
   PLACEMENT HELPERS (used by painting and scenarios)
   ===================================================================== */
FO.canPlace = function (def, x, y, slack) {
  const r = def.r;
  if (def.grid) { const p = FO.life.snap(x, y); x = p[0]; y = p[1]; if (FO.life.cellTaken(x, y)) return false; }
  if (x < r || y < r || x > W - r || y > H - r) return false;
  if (!def.flying && !world.fits(x, y, r * 0.95)) return false;
  if (!def.flying) { const t = world.terrainAt(x, y); if (t && t.hazard) return false; }      // nobody starts in the lava
  let hit = false;
  world.forNear(x, y, r + FO.maxR, o => {
    if (!o.alive) return;
    const rr = (r + o.def.r) * (slack || 0.92), dx = o.x - x, dy = o.y - y;
    if (dx * dx + dy * dy < rr * rr) { hit = true; return false; }
  });
  return !hit;
};

// Builder handed to scenarios.
FO.builder = function () {
  const T = FO.TILE, sx = W / 1600, sy = H / 1000;
  let nat = null;
  const born = u => { if (u && nat) FO.nature.set(u, nat); return u; };
  const b = {
    W: 1600, H: 1000,
    // every fighter placed after this gets the nature (null goes back to the default)
    nature(id) { nat = id || null; return b; },
    // scatter n units of a type inside a w×h box centred on (cx, cy)
    army(id, team, cx, cy, w, h, n) {
      const def = FO.units[id]; if (!def) return b;
      cx *= sx; cy *= sy; w *= sx; h *= sy;
      let k = 0, guard = 0;
      while (k < n && guard++ < n * 30) {
        const x = cx + (Math.random() - 0.5) * w, y = cy + (Math.random() - 0.5) * h;
        if (FO.canPlace(def, x, y)) { born(FO.spawn(def, x, y, team)); k++; }
      }
      return b;
    },
    unit(id, team, x, y) { born(FO.spawn(id, x * sx, y * sy, team)); return b; },
    prop(id, x, y) { FO.placeProp(id, x * sx, y * sy); return b; },
    // place units on exact tiles from a picture: rows of text, anything but '.' or ' ' is a unit. (col, row) is the top-left tile
    cells(id, team, col, row, rows) {
      rows.forEach((line, j) => { for (let i = 0; i < line.length; i++) if (line[i] !== '.' && line[i] !== ' ') FO.spawn(id, (col + i + 0.5) * T, (row + j + 0.5) * T, team); });
      return b;
    },
    // fill a rectangle / line / circle of terrain (world units)
    rect(terrainId, x0, y0, x1, y1) {
      const idx = terrainId ? FO.terrainById[terrainId].index : 0;
      x0 = Math.round(x0 * sx / T) * T; x1 = Math.max(x0 + T, Math.round(x1 * sx / T) * T); y0 = Math.round(y0 * sy / T) * T; y1 = Math.max(y0 + T, Math.round(y1 * sy / T) * T);
      for (let ty = Math.max(0, (y0 / T) | 0); ty < Math.min(world.TR, Math.ceil(y1 / T)); ty++)
        for (let tx = Math.max(0, (x0 / T) | 0); tx < Math.min(world.TC, Math.ceil(x1 / T)); tx++) world.tiles[ty * world.TC + tx] = idx;
      world.touchTiles(); return b;
    },
    line(terrainId, x0, y0, x1, y1, thick) {
      const idx = terrainId ? FO.terrainById[terrainId].index : 0;
      x0 *= sx; x1 *= sx; y0 *= sy; y1 *= sy;
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (T / 2));
      for (let i = 0; i <= n; i++) world.paintTiles(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, (thick || T) / 2, idx);
      return b;
    },
    blob(terrainId, cx, cy, r) { world.paintTiles(cx * sx, cy * sy, r * sx, terrainId ? FO.terrainById[terrainId].index : 0); return b; },
  };
  return b;
};
FO.loadScenario = function (sc, options) {
  FO.clearField();
  world.resize(...(sc.field || FO.BASE));               // most maps are the usual size; a few levels ask for a bigger field
  FO.setMode(sc.mode || 'teams');
  world.rebuildGrid();
  sc.build(FO.builder());
  if (FO.flags.atlas && options?.mapOnly) {
    // Keep the scenery and interactive props. Routes and watchers refer to
    // the original armies and should never carry over to a blank deployment.
    world.units = []; world.orders = []; world.watchers = [];
    world.rebuildGrid();
  }
  world.ensureDerived();
  // anything that ended up inside a wall gets nudged out
  for (const u of world.units) if (!u.def.flying) world.resolveTiles(u);
  FO.emit('scenario', sc);
};
})();
