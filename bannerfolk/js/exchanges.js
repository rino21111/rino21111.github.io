// Contact outcomes for the Fine sandbox. A hit still resolves damage and
// traits exactly once. These responses consume movement, never extra HP.
// Events use the incoming world-space normal, even if a projectile's
// owner has moved on. Every timer below belongs to battle time.
(function (FO) {
'use strict';
const w = FO.world;
function body(d) {
  if (FO.flags.coherence) return FO.bodyOf(d);
  // Before shared profiles, contact inferred anatomy from family names.
  const base = d.tree?.base || d.id;
  return {
    mass:d.mass, resistance:d.mass, guard:d.shotCatch,
    elastic:base === 'slime' || d.id === 'slime_m' || d.id === 'slime_s',
    clay:base === 'golem', material:base === 'golem' ? 'stone' : undefined,
    drag:base === 'zombie' || base === 'mummy'
  };
}
const fixed = u => !u.alive || u.hp <= 0 || u.def.speed <= 0 || u.def.grid ||
  u.ts.locked || u.under || u.carried || u.untargetable || u.thrown || u.ts.rollT > 0;
const protectedBody = (u, traits) => ((u.def.armor >= 3 || traits.material === 'stone') && !(traits.clay && u.wet)) ||
  (traits.guard && !(u.noCatch > w.time));
// A quiver can run dry or a shooter can transform before its shot lands.
// Only consult the current attack for instantaneous or older shot records.
function glancingShot(o, attack) {
  if (FO.flags.coherence && o.projectile) return o.projectile.look === 'arrow' || o.projectile.hitscan;
  return (attack.type === 'shoot' || FO.flags.coherence && attack.type === 'longshot') &&
    (!attack.look || attack.look === 'arrow' || attack.hitscan);
}
const facing = (u, x, y) => u.dir == null ? -x * u.face :
  -x * Math.cos(u.dir) - y * Math.sin(u.dir);

// Momentum across the incoming line. Continue a real sidestep if one
// exists. Otherwise the faster fighter's approach picks the turning side.
function turn(a, b, x, y) {
  const side = (b.vy - a.vy) * x - (b.vx - a.vx) * y;
  return Math.abs(side) > 6 ? Math.sign(side) : (b.marchSlot || b.id) % 2 ? 1 : -1;
}
function report(kind, a, b, nx, ny, power, side = 0) {
  const r = b.def.r * (kind === 'wall' ? -1 : .78);
  FO.emit('exchange', a, b, {
    kind, at:w.time, nx, ny, power:FO.clamp(power, .25, 1), turn:side,
    x:b.x - nx * r, y:b.y - ny * r
  });
}
// Long skids transfer momentum through real contacts. Short steps, tugs
// and air deflections use the unit's existing free velocity instead.
function shove(u, nx, ny, forward, side = 0, slide = false) {
  if (fixed(u)) return;
  const x = nx * forward - ny * side, y = ny * forward + nx * side;
  if (slide && !u.def.flying && !(u.z > 0)) FO.pushBody(u, x, y);
  else {
    // Simultaneous impacts can redirect a free body, but cannot stack
    // into a teleport or truncate a faster existing launch.
    const limit = Math.max(495, Math.hypot(u.kx, u.ky));
    u.kx += x; u.ky += y;
    const v = Math.hypot(u.kx, u.ky);
    if (v > limit) { u.kx *= limit / v; u.ky *= limit / v; }
  }
}
function absorb(u, x, y) {
  // Stop the forward component of a lunge without erasing a sideways step.
  const k = Math.max(0, u.kx * x + u.ky * y);
  u.kx -= x * k; u.ky -= y * k;
}
function tongue(a, b, x, y, pull, source, target) {
  const gap = Math.max(0, Math.hypot(a.x - b.x, a.y - b.y) - a.def.r - b.def.r);
  const resistance = target.guard && b.noCatch > w.time ? target.mass : target.resistance;
  const anchor = fixed(b) || resistance > 2.2 * source.mass;
  const mover = anchor ? a : b, sign = anchor ? 1 : -1;
  // Integrate the same geometric decay as updateUnit. Multiple tongues
  // share the distance left to the catch, including on low-drag ice.
  const drag = mover.slick ? 1.5 : 6;
  const stop = gap * (1 - Math.exp(-FO.DT * drag)) / FO.DT;
  const speed = Math.min(stop, anchor ? 390 : 495, pull * (anchor ? 1.18 : 1.48 / Math.sqrt(target.mass)));
  const moving = sign * (mover.kx * x + mover.ky * y);
  const delta = speed - Math.max(0, moving);
  if (delta < 24) return;
  shove(mover, x, y, sign * delta);
  report(anchor ? 'backfire' : 'reel', a, b, x, y, delta / (anchor ? 390 : 435));
}

function dodge(a, b, o) {
  if (!a || !o.direct || fixed(b) || b.stunned || b.buckle || b.ts.evadeUntil > w.time ||
      (!o.shot && o.charge == null && !o.tongue)) return;
  const len = Math.hypot(o.nx, o.ny);
  if (!(len > .01)) return;
  const x = o.nx / len, y = o.ny / len;
  let side = turn(a, b, x, y);
  const open = s => {
    const X = b.x - y * s * 24, Y = b.y + x * s * 24, r = b.def.r;
    return X > r && X < FO.W - r && Y > r && Y < FO.H - r &&
      (b.def.flying || !w.navNeeded || w.walkClear(b.x,b.y,X,Y,r) && !w.hazardBetween(b.x,b.y,X,Y));
  };
  if (!open(side)) { side = -side; if (!open(side)) return; }
  b.ts.evadeUntil = w.time + .45;
  const speed = b.def.flying ? 115 : 157;
  shove(b, x, y, 21, speed * side);
  if (o.charge != null && !a.buckle && !a.stunned && !a.ts.fm && body(a.def).mass < 4)
    shove(a, x, y, 65);
  report('slip', a, b, x, y, speed / 205, side);
}

// Return true only when replacing a stock knock. Preserve special
// projectiles, large blasts and full run-ups on their original paths.
function hit(a, b, o, amount) {
  if (!a || a === b || !a.def || a.side === b.side || b.under || b.carried ||
      (!o.direct && !o.shot && o.el !== 'fire' && o.el !== 'shock')) return false;
  const len = Math.hypot(o.nx, o.ny);
  if (!(len > .01)) return false;
  const x = o.nx / len, y = o.ny / len;
  const d = a.def, t = b.def;
  const source = body(d), target = body(t), ma = source.mass, mb = target.mass;
  const heavy = ma >= 3 && (o.knock >= 95 || amount >= 32);
  if (b.hp <= 0) {
    // A finishing blow has no living body to push. Carry the same
    // direction into the fall, without moving the death/spawn point.
    if (heavy && o.direct && o.charge != null && !o.braced && mb < 3 && !target.elastic)
      report(t.flying ? 'scatter' : 'hammer', a, b, x, y, 1, turn(a,b,x,y));
    return false;
  }
  if (o.tongue) {
    if (!fixed(a)) tongue(a, b, x, y, o.tongue, source, target);
    return false;
  }
  const incoming = a.vx * x + a.vy * y;
  if (o.braced && a.alive) {
    // A successful brace already stops the charge. The front foot yields
    // just a little while the oncoming body folds back onto its haunches.
    absorb(a, x, y);
    shove(a, x, y, -Math.min(185, 80 + Math.max(0, incoming) * .68), 0, true);
    shove(b, x, y, 54, 0, true);
    report('catch', b, a, -x, -y, .62 + incoming / 270);
    return true;
  }
  if (o.el === 'shock' && (b.wet || t.metal || target.elastic || t.element === 'water')) {
    // A chain sends each link along its own incoming vector. A soft
    // body ripples out then recoils, armour shudders in place.
    if (!(b.ts.shockUntil > w.time)) {
      b.ts.shockUntil = w.time + .32;
      const side = turn(a, b, x, y), speed = target.elastic ? 112 : t.metal ? 38 : 69;
      shove(b, x, y, speed, side * speed * .46);
      report('conduct', a, b, x, y, .35 + amount / 65, side);
      FO.later(.09, () => {
        if (FO.flags.exchanges && b.def === t && !b.buckle)
          shove(b, x, y, -speed * .62, -side * speed * .46);
      });
    }
    return false;
  }
  if ((o.el === 'fire' || o.inflict?.[0] === 'burn') &&
      (b.wet || t.element === 'water' || t.element === 'cold')) {
    if (!(b.ts.quenchUntil > w.time)) {
      b.ts.quenchUntil = w.time + .48;
      const melts = !b.wet && t.element === 'cold';
      if (melts) shove(b, x, y, Math.min(97, 122 / mb));
      report(melts ? 'thaw' : 'quench', a, b, x, y, .38 + amount / 42);
    }
    return false;
  }
  if (o.shot) {
    if (o.ap || o.blast || b.ts.shotUntil > w.time || !glancingShot(o, d.attack)) return false;
    if (protectedBody(b, target)) {
      b.ts.shotUntil = w.time + .19;
      report('glance', a, b, x, y, .31 + amount / 32);
    } else if (t.flying && mb < 4) {
      b.ts.shotUntil = w.time + .36;
      const side = turn(a, b, x, y);
      shove(b, x, y, 55, side * Math.min(147, 148 / Math.sqrt(mb)));
      report('clip', a, b, x, y, .37 + amount / 40, side);
    } else if (mb < 3 && !t.flying && !fixed(b) && !b.buckle && !b.ts.run &&
               b.vx * x + b.vy * y < -27 && !o.knock && !target.elastic) {
      b.ts.shotUntil = w.time + .52;
      const side = turn(a, b, x, y);
      shove(b, x, y, Math.min(85, 117 / mb), side * 29);
      report('check', a, b, x, y, .3 + amount / 48, side);
    }
    return false;
  }
  if (!o.direct || o.charge == null || !a.alive || a.under || a.carried || a.thrown) return false;
  if (FO.flags.coherence ? o.isCharge : o.charge > 1.5 && a.ts.run) return false;
  const front = facing(b, x, y) > .47 && !b.stunned && !(b.noCatch > w.time);
  // The shield's large frontal resistance isn't the weight of the
  // bearer. A pounce from behind can catch an unguarded shoulder.
  const hard = protectedBody(b, target), anchor = fixed(b) || (!target.guard && mb >= ma * 1.9);
  const leap = w.time - a.ts.lunged < .48 || d.flying && !t.flying && incoming > 24 && d.r >= 10;
  const side = turn(a, b, x, y);
  const force = FO.clamp(.16 + amount / 100 + Math.max(0, incoming) / 290 + (o.knock || 0) / 940, .25, 1);
  const last = a.ts.traded;
  b.ts.traded = { id:a.id, at:w.time };

  // A soft body stores a single blow. A split, throw, disengage or
  // battle reset before the release cancels the return impulse.
  if (target.elastic && !b.stunned &&
      !b.buckle && !(b.ts.springUntil > w.time)) {
    b.ts.springUntil = w.time + .61;
    const speed = FO.clamp(260 * Math.sqrt(mb / ma), 80, 345);
    absorb(a, x, y);
    shove(b, x, y, Math.min(130, 33 + 46 * ma / mb));
    report('spring', a, b, x, y, .42 + force * .58);
    FO.later(.105, () => {
      if (!FO.flags.exchanges || a.def !== d || b.def !== t || fixed(a) || fixed(b) || b.stunned ||
          Math.hypot(a.x - b.x, a.y - b.y) > d.r + t.r + 34) return;
      shove(a, x, y, -speed, side * speed * .12, true);
      shove(b, x, y, -Math.min(95, speed * .30));
      FO.emit('spring-release', a, b);
    });
    return true;
  }
  if (FO.hasStatus(b, 'frozen') || (target.material === 'stone' && !(target.clay && b.wet) && !heavy && !leap)) {
    if (!(b.ts.crackUntil > w.time)) {
      b.ts.crackUntil = w.time + .26;
      shove(a, x, y, -Math.min(104, 98 * mb / ma));
      report('crack', a, b, x, y, force + .19);
    }
    return false;
  }
  if (leap && !a.buckle && !a.stunned && !(a.ts.rollT > 0)) {
    absorb(a, x, y);
    if (anchor || hard && front) {
      shove(a, x, y, -138, -side * 196, true);
      report('vault', a, b, x, y, force + .17, side);
    } else {
      const drive = FO.clamp(102 + 46 * ma / mb, 112, 242);
      shove(a, x, y, drive * .69, 0, true);
      shove(b, x, y, drive, side * 24, true);
      report('snare', a, b, x, y, force + .15, side);
    }
    return true;
  }
  if (heavy) {
    if (t.flying) {
      const speed = FO.clamp(215 * Math.sqrt(ma / mb), 105, 365);
      shove(b, x, y, speed, side * speed * .54);
      report('scatter', a, b, x, y, force, side);
    } else if (fixed(b) || (mb >= Math.min(4, ma * .72) && !target.guard)) {
      // Two planted giants trade weight. Their mass ratio determines
      // how far each yields, with no movement at all for a rooted body.
      const share = fixed(b) ? 0 : ma / (ma + mb);
      const speed = 123 + 81 * force;
      shove(a, x, y, -speed * (1 - share), 0, true);
      shove(b, x, y, speed * share, 0, true);
      report('plant', a, b, x, y, force);
    } else {
      const speed = FO.clamp(172 + 176 * force + 41 * (ma / mb - 1), 152, 465);
      const angle = FO.clamp(((b.vy - a.vy) * x - (b.vx - a.vx) * y) / 230, -.43, .43);
      shove(b, x, y, speed, speed * angle, true);
      report('hammer', a, b, x, y, force, side);
    }
    return true;
  }
  if (target.guard && front && !b.buckle && !a.buckle && !source.guard && !source.brace && !d.thrust &&
      ma < 3 && !(a.ts.reboundUntil > w.time)) {
    a.ts.reboundUntil = w.time + .85;
    const speed = FO.clamp(92 + incoming * .79 + 24 / ma, 86, 231);
    shove(a, x, y, -speed, -speed * .43 * side, true);
    report('rebound', a, b, x, y, .31 + speed / 420, side);
    return true;
  }
  if (a.buckle || b.buckle || a.stunned || b.stunned || fixed(a) || fixed(b) ||
      t.flying || d.flying || source.guard || target.guard || source.brace || target.brace || d.thrust || t.thrust ||
      a.ts.fm || b.ts.fm || mb > 3.5) return false;
  if (source.drag && !hard && !t.undead &&
      !(b.ts.dragUntil > w.time) && (t.speed > d.speed || b.vx * x + b.vy * y > 0)) {
    // Hook a retreating or quick target round the leading shoulder.
    // Tangential motion keeps the two bodies from just colliding again.
    b.ts.dragUntil = w.time + .76;
    absorb(b, x, y);
    shove(b, x, y, -102, side * 132);
    shove(a, x, y, -62, -side * 45);
    report('drag', a, b, x, y, .54, side);
    return true;
  }
  if (last && last.id === b.id && w.time - last.at < .23 &&
      !(a.ts.bindUntil > w.time || b.ts.bindUntil > w.time) && d.r >= 10 && t.r >= 10 &&
      (d.attack.reach || 4) <= 10 && (t.attack.reach || 4) <= 10) {
    a.ts.bindUntil = b.ts.bindUntil = w.time + .88;
    const speed = 74 + force * 78;
    shove(a, x, y, -27, -side * speed);
    shove(b, x, y, 27, side * speed);
    report('bind', a, b, x, y, .31 + force * .56, side);
    return true;
  }
  return false;
}

function ram(a, b, x, y, speed) {
  if (!(b.ts.ramUntil > w.time)) {
    b.ts.ramUntil = w.time + .37;
    report('ram', a, b, x, y, speed / 355);
  }
}
function wall(b, dx, dy, into) {
  const dist = Math.hypot(dx, dy), speed = -into / dist;
  if (speed < 93 || b.ts.wallUntil > w.time) return;
  b.ts.wallUntil = w.time + .38;
  report('wall', b, b, -dx / dist, -dy / dist, speed / 315);
}
FO.exchanges = { hit, dodge, ram, wall };
})(window.FO);
