// The fighter AI still owns the target, reach and clock. Once free of
// orders, a fighter can choose how to cover the last few body lengths.
(function (FO) {
'use strict';
const w = FO.world, styles = new WeakMap(), steps = new WeakMap();
const clamp = x => Math.min(1, Math.max(0, x));

// One distance clock for AI speed modulation, rendered feet, contacts and
// sound. Forms inherit the family's gait and initial pose unless they
// change how they get around. Attack timing stays in fine/rhythm.js.
const rates = {
  march: 1.84, guard: 1.84, stalk: 1.46, scuttle: 2.22, stamp: 1.56, lope: 1.54,
  shuffle: 1.65, skip: 1.91, slither: 1.24, hop: 1.45, ooze: 1.38, glide: 1.29,
  wheel: 1.42, hover: 1.58, run: 1.97
};
const kinds = {};
function group(gait, style, names) {
  for (const key of names.split(' ')) kinds[key] = { gait, style };
}
group('march','slash','peasant knight manager investor baldy baldy2 matt zach founder influencer christian');
group('guard','guard','shielder');
group('guard','jab','pikeman javelin');
group('guard','chop','viking');
group('run','knife','ninja javelin_knife lagger justin justinx');
group('run','rush','bomber bryan floridaman');
group('march','draw','archer sniper');
group('march','mend','medic sierradoc');
group('march','cast','wizard witch alchemist karen sierra tessa');
group('march','raise','necromancer');
group('march','guard','bearer');
group('wheel','siege','catapult');
group('scuttle','dart','mouse scarab goblin imp');
group('scuttle','rake','skunk hedgehog');
group('skip','rake','monkey');
group('hop','bite','tadpole fibrabbit');
group('slither','coil','snake medusa grub hydraling');
group('stalk','bite','lizard');
group('lope','pounce','cub cat werewolf_beast cerberus nemo nemorex');
group('lope','rush','boar minotaur');
group('hover','sting','bee boid');
group('hover','dive','harpy valkyrie gargoyle');
group('hover','haunt','ghost banshee');
group('hover','bite','babydragon');
group('shuffle','grab','zombie mummy');
group('skip','slash','skeleton');
group('stalk','drain','vampire');
group('stalk','grab','werewolf doppelganger');
group('ooze','engulf','slime slime_s slime_m');
group('glide','pitch','snowman');
group('stamp','crush','ogre troll golem');
group('stamp','grow','dryad');
group('wheel','rush','vacuum brandon tradebot tradebot_bad');

const cycles = new WeakMap();
function walkCycle(d) {
  let cycle = cycles.get(d);
  if (cycle) return cycle;
  const id = d.id, base = d.tree?.base || id;
  let { gait, style } = kinds[base] || kinds[id] || { gait: 'march', style: 'slash' };
  // Hidden transformations have their own definitions, and some branches
  // abandon their original means of locomotion or change their reach.
  if (/^wolf_.*_beast$/.test(id)) { gait = 'lope'; style = 'rake'; }
  if (d.flying) gait = 'hover';
  else if (gait === 'hover') gait = 'stamp';
  if (FO.flags.coherence ? d.hooves && !d.flying : id === 'lancer' || id.startsWith('lancer_')) gait = 'lope';
  if (id.startsWith('gorilla') || id === 'dryad_treant' || id === 'skel_giant' || id === 'mouse_capybara') gait = 'stamp';
  if (id === 'zombie_ghoul' || id === 'zombie_zero' || id === 'viking_berserker') gait = 'run';
  // A charge or hop owns its entire approach. Lungers still use footwork
  // to line up the leap, but both stay free of formation steering.
  const selfPaced = d.traits?.some(t => t.id === 'charge' || t.id === 'lance' || t.id === 'hop');
  const lunge = d.traits?.find(t => t.id === 'lunge');
  cycle = { gait, style, pace: rates[gait], selfPaced, lunge };
  cycles.set(d, cycle);
  return cycle;
}
FO.walkCycle = walkCycle;

function style(d) {
  if (styles.has(d)) return styles.get(d);
  const base = d.tree?.base || d.id, role = FO.roleOf(d);
  const cycle = walkCycle(d), leap = cycle.lunge?.p, body = FO.flags.coherence && FO.bodyOf(d);
  let kind;
  if (cycle.selfPaced) kind = null;
  else if (role === 'ranged') kind = 'retreat';
  else if (d.flying) kind = base === 'ghost' ? 'drift' : 'bank';
  else if (d.attack.type !== 'melee' || d.shotCatch || d.thrust || base === 'pikeman') kind = null;
  else if (body ? body.drag : base === 'zombie' || base === 'mummy') kind = 'drag';
  else if (body ? body.elastic : base === 'slime' || base === 'slime_m' || base === 'slime_s') kind = 'squeeze';
  else if (base === 'cub' || base === 'lizard' || base === 'vampire' || base === 'cat' ||
    base === 'nemo' || d.id.endsWith('_beast')) kind = 'stalk';
  else if (role === 'brute' || d.id === 'skel_giant') kind = 'plant';
  else if (base === 'ninja' || d.slips) kind = 'cut';
  else if (role === 'skirmisher' || base === 'imp' || base === 'mouse') kind = 'dart';
  else if (base === 'knight' || base === 'viking' || base === 'skeleton' || base === 'peasant') kind = 'press';
  const result = kind ? { kind, leap } : null;
  styles.set(d, result);
  return result;
}

// Use the same distance phases as the painted feet in fine/rhythm.js.
// Catch the weight on each heavy step, drag one leg per shuffle, or
// compress before a hop. No extra speed on the intervening strides.
function plant(u, kind) {
  const pace = FO.flags.coherence ? walkCycle(u.def).pace :
    kind === 'plant' ? rates.stamp : kind === 'drag' ? rates.shuffle : rates.ooze;
  const a = u.phase * pace;
  const stop = kind === 'plant' ? Math.cos(2 * a) :
    kind === 'drag' ? -Math.sin(a) : Math.cos(a);
  if (stop <= 0) return;
  const speed = 1 - (kind === 'plant' ? .46 : .64) * stop ** 4;
  u.wantX *= speed; u.wantY *= speed;
}

function clear(u, x, y) {
  const d = u.def, r = d.r;
  if (x < r || y < r || x > FO.W - r || y > FO.H - r) return false;
  if (d.flying) return true;
  const tile = w.terrainAt(x, y);
  if (tile && (tile.lowGround || tile.slick || tile.hazard || tile.speedMul < .65)) return false;
  return !w.navNeeded || (w.walkClear(u.x, u.y, x, y, r) && !w.hazardBetween(u.x, u.y, x, y));
}

// Probe the two possible foot placements against real bodies on this
// layer. Keep the chosen side through a turn, even as the target pivots.
function choose(u, t, x, y, side, lead, width) {
  const px = u.x + x * lead, py = u.y + y * lead;
  const ax = px - y * width, ay = py + x * width, bx = px + y * width, by = py - x * width;
  let a = clear(u, ax, ay), b = clear(u, bx, by);
  if (a || b) w.forNear(px, py, width + u.def.r + w.liveMaxR, o => {
    if (o === u || o === t || !o.alive || o.under || o.carried || o.def.flying !== u.def.flying) return;
    const rr = (u.def.r + o.def.r) ** 2;
    if (a && (ax - o.x) ** 2 + (ay - o.y) ** 2 < rr) a = false;
    if (b && (bx - o.x) ** 2 + (by - o.y) ** 2 < rr) b = false;
    if (!a && !b) return false;
  });
  return a && b ? side : a ? 1 : b ? -1 : 0;
}

FO.footwork = function (u, dt) {
  const d = u.def, t = u.target;
  if (d.ai !== 'fighter' || !t || !t.alive || t.untargetable || t.side === u.side || !u.alive ||
    !u.pathOK || !u.shotOK || u.wp || u.fleeT > 0 || u.inHazard || u.high || u.swimming || u.slick ||
    u.slipT > 0 || u.ts.rollT > 0 || u.locked || u.ts.locked || u.ts.run || u.z > 0 || u.thrown ||
    u.kx ** 2 + u.ky ** 2 > 48 ** 2 || (u.st.length && FO.hasStatus(u, 'fear'))) return;
  const p = style(d);
  if (!p) return;
  const { kind, leap } = p;
  const dx = t.x - u.x, dy = t.y - u.y;
  if (kind === 'plant' || kind === 'drag' || kind === 'squeeze') {
    if ((u.wantX || u.wantY) && dx * dx + dy * dy < 240 ** 2) plant(u, kind);
    return;
  }
  const retreat = kind === 'retreat', wing = kind === 'bank' || kind === 'drift';
  if (retreat && (u.ts.th !== t || u.cd <= .1)) return;
  let speed = Math.hypot(u.wantX, u.wantY);
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return;
  const x = dx / dist, y = dy / dist;
  const gap = dist - d._atk.reach(u, t, d.attack) * FO.sightMul(u, d.attack);
  const away = (t.vx * x + t.vy * y) / d.speed;
  let s = steps.get(u);
  if (!s || s.target !== t) {
    const cross = (u.vy + t.vy) * x - (u.vx + t.vx) * y;
    s = { target: t, side: Math.abs(cross) > 8 ? Math.sign(cross) : (u.marchSlot || u.id) % 2 ? 1 : -1, check: 0 };
    steps.set(u, s);
  }
  s.check -= dt;
  let forward, across;
  if (retreat) {
    // Keep the AI's backpedal and its post-shot speed penalty. Sidestep
    // once per reload, then put distance between us and the pursuer.
    if (u.wantX * x + u.wantY * y > -.9) return;
    if (s.until == null || s.shot !== u.firedT) {
      if (s.until != null) s.side *= -1;
      s.shot = u.firedT;
      s.until = w.time + (d.flying ? .68 : .47);
      s.check = 0;
    }
    if (w.time >= s.until) return;
    across = d.flying ? .78 : d.attack.hitscan ? .4 : .67;
    forward = -Math.sqrt(1 - across * across);
  } else {
    if (u.firedT === w.time && d.attack.type === 'melee') {
      // A blade cuts back across its last path. Wings carry on through
      // the turn. Spend only the first part of the actual recovery.
      if (kind === 'cut' || kind === 'dart') s.side *= -1;
      s.until = w.time + Math.min(wing ? .35 : .28, .48 * u.cd / u.rateMul);
      s.check = 0;
    }
    if (s.until > w.time && gap < 6 && u.cd > .1 && away < .28) {
      forward = kind === 'press' ? .77 : kind === 'stalk' ? .55 : kind === 'cut' ? -.22 : .22;
      across = Math.sqrt(1 - forward * forward);
      speed = kind === 'press' ? .68 : .94;
    } else {
      if (!speed || kind === 'press' || away > .6) return;
      // A real lunge fires at its own range. Gather outside that radius
      // and leave the leap and subsequent slide to the trait.
      const poised = leap && w.time - (u.ts.lunged ?? -9) >= (leap.cd || 3);
      const left = poised ? dist - (leap.range || 120) : gap - (kind === 'stalk' ? 25 : 12);
      const span = wing ? 205 : kind === 'stalk' ? 132 : kind === 'dart' ? 84 : 112;
      if (left < 0 || left > span) return;
      const guard = t.def.shotCatch || t.def.r >= 20 || t.def.thrust;
      const bend = kind === 'cut' ? .65 : kind === 'dart' ? .69 : kind === 'drift' ? .43 : .59;
      across = bend * Math.min(1, left / 26, (span - left) / 32) *
        (guard ? 1.13 : t.def.attack.range ? .65 : 1) * clamp(1 - away);
      forward = Math.sqrt(1 - across * across);
      if (kind === 'stalk') speed *= 1 - .52 * clamp(1 - left / 30);
    }
  }
  // Both lanes occupied? Let the AI close normally. Re-evaluate when
  // another step would fit, without scanning the crowd every tick.
  const stride = Math.min(36, Math.max(15, d.speed * .28));
  if (s.check <= 0) {
    s.check = .22;
    s.lane = choose(u, t, x, y, s.side, stride * forward, stride * across);
    if (s.lane) s.side = s.lane;
  }
  if (!s.lane) return;
  const vx = x * forward - y * across * s.lane, vy = y * forward + x * across * s.lane;
  if (!clear(u, u.x + vx * stride, u.y + vy * stride)) return;
  u.wantX = vx * speed; u.wantY = vy * speed;
};
})(window.FO);
