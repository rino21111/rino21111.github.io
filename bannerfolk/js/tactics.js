/* =====================================================================
   BANNERFOLK · tactics
   How ordinary fighters think. Every unit gets a role from its stats
   (or def.role to override), and the role decides who it goes after
   and how it moves:
     line        ordinary melee: marches with its army, surrounds its target,
                 and goes after whatever is attacking its own back line
     tank        tough melee: leads the line
     skirmisher  fast melee: swings wide round the flank and hunts the back line
     brute       giants: charge straight in, looking for crowds
     bomber      kamikaze: dives at the thickest crowd
     ranged      keeps its distance, steps back while reloading when something
                 closes in, and holds high ground it was placed on
     support     healers (their AI is in sim.js)
   Hurt fighters that are badly outnumbered fall back to a medic
   or their own army, then rejoin.
   Formations: in a team fight, line, tank and ranged fighters placed
   close together form a group, which marches in the shape it was
   placed, at one pace, toward the enemies nearest it, until it meets
   them. Separate groups march separately: two placed apart close in
   from two sides. While any shooter in a group has something in range
   the group halts and it shoots, so whatever stands in front of it
   stays in front. Shooters on a hill hold it, and their group stays to
   defend them. Fast flankers, giants, bombers, fliers and healers are
   never held.
   Orders (world.orders): a route drawn from a group is walked by that
   group before it does anything else; a single point tells it to stay
   put. Either way it still fights whatever comes at it.
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world;
let W = FO.W, H = FO.H;            // the field can change size (world.resize)
FO.on('field', () => { W = FO.W; H = FO.H; });

FO.roleOf = function (def) {
  if (def._role) return def._role;
  const a = def.attack;
  let r;
  if (def.role) r = def.role;
  else if (def.ai === 'support') r = 'support';
  else if (a.type === 'kamikaze') r = 'bomber';
  else if (a.range >= 110 && a.type !== 'breath') r = 'ranged';
  else if (def.r >= 20) r = 'brute';
  else if (def.armor >= 3 || def.hp >= 180) r = 'tank';
  else if (def.speed >= 85) r = 'skirmisher';
  else r = 'line';
  return (def._role = r);
};
const backline = role => role === 'ranged' || role === 'support';

/* ---------- what each army looks like, refreshed five times a second ---------- */
const sides = new Map();
let tickT = 0;
FO.tactics = {
  sides,
  reset() { tickT = 0; sides.clear(); },
  tick(dt) {
    if (fm.size) FO.tactics.march(dt);
    tickT -= dt; if (tickT > 0) return; tickT = 0.2;
    sides.clear();
    const us = world.units;
    let tx = 0, ty = 0, tn = 0;
    for (const u of us) {
      if (!u.alive || u.under) continue;
      u.atk = 0; tx += u.x; ty += u.y; tn++;
      let s = sides.get(u.side);
      if (!s) sides.set(u.side, s = { n: 0, x: 0, y: 0, f: 0, fn: 0, ax: 0, ay: 0 });
      s.n++; s.x += u.x; s.y += u.y;
    }
    for (const s of sides.values()) {
      s.cx = s.x / s.n; s.cy = s.y / s.n;
      const en = tn - s.n;
      if (en > 0) {
        const ex = (tx - s.x) / en, ey = (ty - s.y) / en, d = Math.hypot(ex - s.cx, ey - s.cy) || 1;
        s.ax = (ex - s.cx) / d; s.ay = (ey - s.cy) / d;
      }
    }
    for (const u of us) {
      if (!u.alive || u.under) continue;
      const s = sides.get(u.side), role = FO.roleOf(u.def);
      u.adv = (u.x - s.cx) * s.ax + (u.y - s.cy) * s.ay;          // how far ahead of its army's centre it is
      if ((role === 'line' || role === 'tank') && !u.def.flying) { s.f += u.adv; s.fn++; }
      const t = u.target;
      if (t && t.alive && !backline(role) && Math.hypot(t.x - u.x, t.y - u.y) < t.def.r + u.def.r + 30) t.atk++;
    }
    for (const s of sides.values()) s.front = s.fn ? s.f / s.fn : 0;
    if (fm.size) {                                  // a group halts while any of its shooters has something to shoot
      for (const g of fm.values()) { g.halted = g.defend = false; g.n = 0; }
      for (const u of us) {
        const f = u.alive && u.ts.fm; if (!f) continue;
        f.g.n++;
        if (f.firing || f.hold) { f.g.halted = true; if (f.hold) f.g.defend = true; }   // shooters on a hill: the group stands and defends it
      }
      for (const [k, g] of fm) {
        if (!g.n) { fm.delete(k); continue; }
        if (!g.halted && !g.route && (g.aimT = (g.aimT || 0) - 1) <= 0) { g.aimT = 3; aim(g); }       // every so often, turn toward the nearest enemies again
      }
    }
  },
};
FO.on('start', () => { FO.tactics.reset(); formUp(); });

/* ---------- formations ----------
   Fighters placed close together (within LINK of one another, chained) make one group. Each group keeps the shape it was
   placed in and walks it, at its slowest member's pace, toward the enemies nearest to it, so two groups placed apart
   close in from two sides and one held back arrives later. */
const MARCH = { line: 1, tank: 1, ranged: 1 }, LINK = 85;
const fm = new Map();            // group id -> { side, x, y (where the group is), ax, ay (where it is heading), pace, halted, defend }
FO.tactics.formations = fm;
// (with FO.tune.wait on, a group told to Ambush or Hold marches too, if it has a route: it walks the route, then does as it was told)
const waits = u => FO.tune.wait && (u.nature === 'ambusher' || u.nature === 'territorial');
const marches = u => !u.marchTactic && (!u.nature || waits(u)) && !u.def.flying && u.def.ai === 'fighter' && !!MARCH[FO.roleOf(u.def)];
// Chain fighters standing within LINK of one another into clusters.
function clusters(us) {
  const root = us.map((_, k) => k), find = k => { while (root[k] !== k) k = root[k] = root[root[k]]; return k; };
  for (let a = 0; a < us.length; a++) for (let b = a + 1; b < us.length; b++)
    if ((us[a].x - us[b].x) ** 2 + (us[a].y - us[b].y) ** 2 < FO.tune.link ** 2) root[find(a)] = find(b);
  const groups = new Map();
  us.forEach((u, k) => { const r = find(k); let l = groups.get(r); if (!l) groups.set(r, l = []); l.push(u); });
  return [...groups.values()];
}
// The drawn order that starts on this cluster, if there is one (the nearest, when several do).
function orderFor(l) {
  let best = null, bd = Infinity;
  for (const o of world.orders || []) {
    const [x, y] = o.pts[0];
    for (const u of l) { const d = Math.hypot(u.x - x, u.y - y) - u.def.r; if (d < 34 && d < bd) { bd = d; best = o; } }
  }
  return best;
}
function groupOf(side, l) {
  const x = l.reduce((q, u) => q + u.x, 0) / l.length, y = l.reduce((q, u) => q + u.y, 0) / l.length;
  const sp = l.map(u => u.def.speed).sort((a, b) => a - b);
  const g = { side, x, y, ax: 1, ay: 0, pace: Math.max(sp[0], sp[l.length >> 1] * 0.7), halted: false, defend: false };   // the slowest sets the pace, unless it would hold everyone to a crawl
  const o = orderFor(l);
  if (o) {
    if (o.pts.length < 2) g.stay = true;                                // told to hold
    else { g.route = o.pts.slice(1).map(q => [q[0] + x - o.pts[0][0], q[1] + y - o.pts[0][1]]); g.wp = 0; steer(g); }     // the route, as walked by the middle of the group
  }
  return g;
}
// Head for the next point of a group's route; when the route is done, forget it.
function steer(g) {
  while (g.route) {
    const [wx, wy] = g.route[g.wp], dx = wx - g.x, dy = wy - g.y, d = Math.hypot(dx, dy);
    if (d > 14) { g.ax = dx / d; g.ay = dy / d; return true; }
    if (++g.wp >= g.route.length) g.route = null;
  }
  return false;
}
function formUp() {
  fm.clear();
  if (world.fightMode === 'ffa' || FO.tactics.loose) return;          // loose: a switch for the balance tools, to compare with no formations
  const by = new Map(), all = [];
  for (const u of world.units) {
    if (!u.alive || u.under) continue;
    all.push(u); u.ts.fm = null;
    if (marches(u)) { const k = u.nature ? u.side + '|' + u.nature : u.side; let e = by.get(k); if (!e) by.set(k, e = { side: u.side, us: [], then: !!u.nature }); e.us.push(u); }
  }
  let id = 0;
  for (const { side, us, then } of by.values()) {
    if (!all.some(o => o.side !== side)) continue;
    for (const l of clusters(us)) {
      const g = groupOf(side, l);
      if (then) { if (!g.route) continue; g.then = true; }              // under orders with nowhere to march: left to its orders, as ever
      if (!g.route && !aim(g)) continue;
      fm.set(++id, g);
      for (const u of l) {
        const t = world.terrainAt(u.x, u.y);
        u.ts.fm = { g, ox: u.x - g.x, oy: u.y - g.y, hp: u.hp, t: 0,
          hold: FO.roleOf(u.def) === 'ranged' && !!(t && t.highGround) };            // shooters put on high ground stay there
      }
    }
  }
}
// Gone quiet with armies standing to defend hills (both sides dug in, nobody coming): the shooters give up their hills and
// their groups march again. sim.js calls this when a fight stalls, after the natures have had their turn. True if anyone moved.
FO.tactics.breakHolds = function () {
  const sides = new Set(), holding = new Set();
  for (const u of world.units) { if (!u.alive) continue; sides.add(u.side); const f = u.ts && u.ts.fm; if (f && f.hold) holding.add(u.side); }
  if (!holding.size || holding.size < sides.size) return false;                 // only when every side is dug in
  for (const u of world.units) { const f = u.alive && u.ts && u.ts.fm; if (f) f.hold = false; }
  return true;
};
// The group standing at (x, y), for giving it orders: its members, or the lone fighter found there if it takes none.
FO.tactics.groupAt = function (x, y, team) {
  let best = null, bd = 30;
  for (const u of world.units) {
    if (!u.alive || (team != null && u.team !== team)) continue;
    const d = Math.hypot(u.x - x, u.y - y) - u.def.r; if (d < bd) { bd = d; best = u; }
  }
  if (!best) return null;
  if (!marches(best)) return { loner: best };
  const us = world.units.filter(u => u.alive && u.team === best.team && marches(u));
  return { members: clusters(us).find(l => l.indexOf(best) >= 0), order: null };
};
FO.tactics.orderFor = orderFor;
// What everyone is about to do, for drawing while the battle is being set up: one entry per cluster,
// { team, x, y, ax, ay, n, route (if ordered), stay (holding a post), loose (fighters that charge on their own) }.
let planT = -1, planV = [];
FO.tactics.plan = function (now) {
  if (now - planT < 0.25 && now >= planT) return planV;
  planT = now; planV = [];
  if (world.fightMode === 'ffa') return planV;
  const by = new Map();
  for (const u of world.units) {
    if (!u.alive || u.under || u.def.ai !== 'fighter') continue;
    if (u.nature && u.nature !== 'territorial' && u.nature !== 'ambusher') continue;
    const k = u.team + (u.nature ? '|h' : marches(u) ? '|m' : '|l'); let l = by.get(k); if (!l) by.set(k, l = []); l.push(u);
  }
  for (const [k, us] of by) {
    const loose = k.endsWith('l'), held = k.endsWith('h'), team = us[0].team;
    for (const l of clusters(us)) {
      const g = loose || held ? { side: team, x: l.reduce((q, u) => q + u.x, 0) / l.length, y: l.reduce((q, u) => q + u.y, 0) / l.length } : groupOf(team, l);
      const saved = l.map(u => u.side); l.forEach(u => u.side = u.team);
      const ok = g.route || aimAt(g, o => o.team !== team);
      l.forEach((u, q) => u.side = saved[q]);
      if (held) { g.stay = true; g.route = null; if (!ok) { g.ax = team === 0 ? 1 : -1; g.ay = 0; } }           // told to hold or to lie in wait: a bar, not an arrow
      if (!ok && !g.stay) continue;
      let r = 0; for (const u of l) r = Math.max(r, Math.hypot(u.x - g.x, u.y - g.y) + u.def.r);
      planV.push({ team, x: g.x, y: g.y, ax: g.ax, ay: g.ay, r, n: l.length, route: g.route, stay: g.stay, loose });
    }
  }
  return planV;
};
// Point a group at the middle of the few enemies nearest to it.
function aim(g) { return aimAt(g, o => o.side !== g.side); }
function aimAt(g, foe) {
  const near = [];
  for (const o of world.units) {
    if (!o.alive || !foe(o) || o.untargetable || o.under) continue;
    near.push([(o.x - g.x) ** 2 + (o.y - g.y) ** 2, o]);
  }
  if (!near.length) return false;
  near.sort((a, b) => a[0] - b[0]);
  let x = 0, y = 0; const k = Math.min(6, near.length);
  for (let i = 0; i < k; i++) { x += near[i][1].x; y += near[i][1].y; }
  const dx = x / k - g.x, dy = y / k - g.y, d = Math.hypot(dx, dy) || 1;
  g.ax = dx / d; g.ay = dy / d;
  return true;
}
FO.tactics.march = function (dt) {               // every group that isn't stopped walks on, along its route if it was given one
  for (const g of fm.values()) {
    if (g.halted || g.stay) continue;
    if (g.route && !steer(g)) aim(g);
    g.x += g.ax * g.pace * dt; g.y += g.ay * g.pace * dt;
  }
};
// Is this fighter still marching in formation? If so, move it and say yes.
// Shooters stay in the formation while they shoot: they stand and fire (the ordinary AI, for that moment) and walk on with it after.
function march(u, role, dt) {
  const f = u.ts.fm; if (!f) return false;
  const g = f.g;
  if (world.time > (FO.W > 1600 ? 120 : 60) || u.fleeT > 0) { u.ts.fm = null; return false; }
  f.t -= dt;
  if (f.t <= 0) {
    f.t = 0.15;
    const e = FO.findEnemy(u);
    let go = !e;
    if (e) {
      const d = Math.hypot(e.x - u.x, e.y - u.y), a = u.def.attack, fighter = !backline(FO.roleOf(e.def));
      if (g.stay && d < 230) g.stay = false;                                   // told to hold: until something comes close, or it is hit
      if (role === 'ranged') {
        f.firing = d <= u.def._atk.reach(u, e, a) * FO.sightMul(u, a) * 0.92;
        if (FO.fine) FO.emit('sighting', u, e);
        if (fighter && d < u.def.r + e.def.r + 70) go = true;                   // something is on top of it: fight it out
      } else if (d < (fighter ? FO.tune.breakRanks : 40 + u.def.r) + (a.reach || 4) + e.def.r) go = true;    // go out to meet fighters coming at you; shooters, leave be until they are on top of you
      if (!f.hold && !g.route && !g.stay && (e.x - u.x) * g.ax + (e.y - u.y) * g.ay < 40 && d < 260) go = true;     // it is beside or behind: go and get it (unless under orders)
    }
    if (u.hp < f.hp - 0.5) {
      g.stay = false;                                                    // hit: shooters and tanks keep their place; anyone else breaks ranks
      if (role === 'tank' || role === 'ranged') f.hp = u.hp; else go = true;
    }
    const r = u.def.r, nx = u.x + g.ax * (r + 12), ny = u.y + g.ay * (r + 12), t = world.terrainAt(nx, ny);
    if (!f.hold && !f.firing && (!world.fits(nx, ny, r * 0.9) || (t && t.hazard))) go = true;     // a wall or fire ahead: find its own way
    if (go) { u.ts.fm = null; return false; }
  }
  if (f.firing) return false;
  if (f.hold) { u.wantX = 0; u.wantY = 0; return true; }
  const sp = u.def.speed;
  let vx, vy;
  if (role === 'ranged' && g.halted && !g.defend && !g.stay) { vx = g.ax * g.pace; vy = g.ay * g.pace; }      // the group has stopped to shoot: shooters still out of range close in
  else {
    const mv = g.halted || g.stay ? 0 : g.pace;
    vx = g.ax * mv + (g.x + f.ox - u.x) * 1.6; vy = g.ay * mv + (g.y + f.oy - u.y) * 1.6;           // walk with the group, easing back into its place in it
  }
  const m = Math.hypot(vx, vy) / sp;
  if (m < 0.04) { u.wantX = 0; u.wantY = 0; }
  else { const k = Math.min(1, m) / m; u.wantX = vx / sp * k; u.wantY = vy / sp * k; }
  if (Math.abs(g.ax) > 0.2) u.face = g.ax > 0 ? 1 : -1;
  return true;
}

/* ---------- small helpers ---------- */
function go(u, x, y, mag) {
  const dx = x - u.x, dy = y - u.y, d = Math.hypot(dx, dy) || 1;
  u.wantX = dx / d * mag; u.wantY = dy / d * mag;
}
// Walk toward the target, using the pathfinder's waypoint when the straight line is blocked.
function approach(u, tg, mag) {
  if (u.wp || !u.pathOK) { FO.ai.steer(u, tg); u.wantX *= mag; u.wantY *= mag; }
  else go(u, tg.x, tg.y, mag);
}
const hazardAt = (x, y) => { const t = world.terrainAt(x, y); return !!(t && (t.hazard || t.lowGround)); };

// Before the fighting starts, units that have got ahead of their army ease off so it arrives together.
function cohesion(u, role, d) {
  if (fm.size || world.fightMode === 'ffa' || world.time > 20 || d < 230 || u.def.flying) return 1;
  if (role === 'skirmisher' || role === 'brute' || role === 'bomber') return 1;
  const s = sides.get(u.side);
  if (!s || s.n < 4 || !s.fn || u.adv == null) return 1;
  const lead = role === 'tank' ? s.front + 50 : backline(role) ? s.front - 70 : s.front + 12;
  return FO.clamp(1 - (u.adv - lead) / 35, 0.15, 1);
}

/* ---------- choosing a target ---------- */
function pickTarget(u, role) {
  const def = u.def, range = def.attack.range || 0;
  const cur = u.target && u.target.alive && !u.target.untargetable && u.target.side !== u.side ? u.target : null;
  const walled = world.navNeeded && !def.flying;
  const zone = u.nature ? FO.nature.zone(u) : 0, inflicts = def.attack.inflict && def.attack.inflict[0], avoid = def.attack.avoid;
  const zaps = def.attack.type === 'zap' && FO.react;
  const marks = def.attack.hitscan && range >= 400;                    // lightning goes for whoever is standing in water                 // territorial: only what is inside the territory
  let best = null, bs = Infinity;
  world.forNear(u.x, u.y, role === 'skirmisher' ? 460 : 360, o => {
    if (o.side === u.side || !o.alive || o.untargetable) return;
    if (zone && Math.hypot(o.x - u.hx, o.y - u.hy) > zone + o.def.r) return;
    const d = Math.hypot(o.x - u.x, o.y - u.y), orole = FO.roleOf(o.def);
    let sc = d;
    if (o === cur) sc -= 45;                                    // finish what you started
    sc -= (1 - o.hp / o.maxHp) * 50;                            // and pick off the wounded
    if (!backline(role)) {                                      // don't all pile onto one enemy
      const cap = Math.max(2, Math.round(o.def.r / FO.tune.crowd)), n = o.atk - (o === cur ? 1 : 0);
      sc += n >= cap ? 120 : n * 10;
    }
    if (role === 'ranged') {
      if (d <= range) sc -= 70;
      if (marks && d <= range) sc -= d * 0.8 + Math.min(250, o.def.cost * 1.6);      // a marksman picks off whoever is worth the most, near or far
      if (!backline(orole) && d < 130) sc -= 110;               // shoot whatever is about to reach you
    } else if (role === 'skirmisher') {
      sc *= 0.55;
      if (backline(orole)) sc -= 170;                           // hunt archers and medics
    } else if (role === 'brute' || role === 'bomber') {
      let n = 0;
      world.forNear(o.x, o.y, 55, q => { if (q.alive && q.side !== u.side && (q.x - o.x) ** 2 + (q.y - o.y) ** 2 < 3025) n++; });
      sc -= n * (role === 'bomber' ? 40 : 18);                  // go where it's crowded
    } else {
      const t = o.target;                                       // protect your own back line
      if (t && t.side === u.side && t !== u && backline(FO.roleOf(t.def))) sc -= 45;
    }
    if (zaps && d <= range) { const td = world.terrainAt(o.x, o.y); if (td && td.conducts && !o.def.flying) sc -= 150; }
    if (range > 78 && (o.hidden || world.clouds.size) && FO.unseen(u, o)) sc += 240;      // shooters go for what they can see
    if (FO.tune.shadow && def.attack.arc && !FO.canLob(u, o)) sc += 240;                           // (off by default) ...and what their arrows can reach
    if (inflicts && FO.hasStatus(o, inflicts)) sc += 90;
    if (avoid && o.st.length && avoid.some(id => FO.hasStatus(o, id))) sc += 90;         // already has what this attack gives: pick someone else
    sc -= FO.preyPull(u, o);                                    // natural prey comes first
    if (sc < bs && walled && !def.attack.arc && world.solidBetween(u.x, u.y, o.x, o.y)) sc += 220;      // only worth checking for a would-be best
    if (sc < bs) { bs = sc; best = o; }
  });
  return best || (zone ? FO.nature.threat(u) : FO.findEnemy(u));
}

/* ---------- falling back ---------- */
function maybeFlee(u, role) {
  const s = u.ts;
  if (u.hp > u.maxHp * 0.3 || s.fled || world.fightMode === 'ffa') return false;
  if (role === 'brute' || role === 'tank' || role === 'bomber' || u.def.cost > 120) return false;
  let mine = 0, theirs = 0;
  world.forNear(u.x, u.y, 150, o => {
    if (!o.alive || o === u || Math.hypot(o.x - u.x, o.y - u.y) > 150) return;
    const v = o.def.cost * o.hp / o.maxHp;
    if (o.side === u.side) mine += v; else theirs += v;
  });
  if (theirs < mine * 1.8 + 10) return false;
  s.fled = 1;
  u.fleeT = 2.6; u.refuge = refuge(u);
  FO.fx.text(u.x, u.y - u.def.r - 6, '!', '#c8102e', 16);
  if (FO.chance(0.25)) FO.fx.say(u, FO.pick(['Fall back!', 'Retreat!', 'Nope!', 'Help!']));
  return true;
}
function refuge(u) {
  let best = null, bd = 420;
  for (const o of world.units) {
    if (!o.alive || o.side !== u.side || FO.roleOf(o.def) !== 'support') continue;
    const d = Math.hypot(o.x - u.x, o.y - u.y);
    if (d < bd) { bd = d; best = o; }
  }
  if (best) return { u: best };
  const s = sides.get(u.side);
  if (s && s.n > 3) return { x: s.cx - s.ax * 80, y: s.cy - s.ay * 80 };
  return null;
}
function fleeMove(u, dt) {
  const r = u.refuge;
  u.fleeT -= dt;
  let px, py;
  if (r && r.u) { if (!r.u.alive) { u.fleeT = 0; return; } px = r.u.x; py = r.u.y; }
  else if (r) { px = r.x; py = r.y; }
  else { const e = FO.findEnemy(u); if (!e) { u.fleeT = 0; return; } px = u.x * 2 - e.x; py = u.y * 2 - e.y; }
  if (Math.hypot(px - u.x, py - u.y) < 26) { u.fleeT = 0; return; }
  go(u, FO.clamp(px, 20, W - 20), FO.clamp(py, 20, H - 20), 1);
  if (Math.abs(u.wantX) > 0.1) u.face = u.wantX > 0 ? 1 : -1;
}

/* ---------- ranged: keep your distance, hold high ground it was put on ---------- */
function threat(u) {
  let best = null, bd = Infinity;
  world.forNear(u.x, u.y, 140, o => {
    if (!o.alive || o.side === u.side || o.untargetable || backline(FO.roleOf(o.def))) return;
    const d = Math.hypot(o.x - u.x, o.y - u.y);
    if (d < o.def.r + u.def.r + 50 + (o.def.attack.reach || 4) && d < bd) { bd = d; best = o; }
  });
  return best;
}
function rangedMove(u, tg, d, reach, inRange, dt) {
  const s = u.ts;
  s.thT = (s.thT || 0) - dt;
  if (s.thT <= 0) { s.thT = 0.15; s.th = threat(u); }
  const th = s.th;
  if (th && th.alive && u.cd > 0.1) {                            // step back while reloading
    const ax = u.x - th.x, ay = u.y - th.y, ad = Math.hypot(ax, ay) || 1, r = u.def.r;
    const bx = u.x + ax / ad * 30, by = u.y + ay / ad * 30;
    if (bx > r && by > r && bx < W - r && by < H - r && (u.def.flying || (world.fits(bx, by, r * 0.9) && !hazardAt(bx, by)))) {
      u.wantX = ax / ad; u.wantY = ay / ad; return;
    }
  }
  if (u.high && !inRange && d < reach * 1.9 && world.time < 30) return;   // let them come to you
  if (!inRange) approach(u, tg, cohesion(u, 'ranged', d));
}

/* ---------- melee: march together, flank, surround ---------- */
const committed = u => FO.flags.buckle && u.ts.run && FO.isCharging(u);
function meleeMove(u, tg, d, role) {
  if (u.wp || !u.pathOK) { approach(u, tg, cohesion(u, role, d)); return; }
  let px = tg.x, py = tg.y;
  if (role === 'skirmisher' && d > 170) {                        // swing wide round the side
    const nx = (tg.x - u.x) / d, ny = (tg.y - u.y) / d, side = (u.marchSlot || u.id) % 2 ? 1 : -1, off = Math.min(160, d * 0.55);
    px = FO.clamp(tg.x - ny * side * off, 20, W - 20); py = FO.clamp(tg.y + nx * side * off, 20, H - 20);
    if (!u.def.flying && !world.walkClear(u.x, u.y, px, py, u.def.r * 0.9)) { px = tg.x; py = tg.y; }
  } else if (d < 110 && role !== 'brute' && !committed(u)) { // a charge commits to its line instead of circling
    const ang = Math.atan2(u.y - tg.y, u.x - tg.x) + (((u.marchSlot || u.id) % 5) - 2) * 0.32, rr = tg.def.r + u.def.r + 2;
    px = tg.x + Math.cos(ang) * rr; py = tg.y + Math.sin(ang) * rr;
  }
  go(u, px, py, cohesion(u, role, d));
}

// At full tilt the fighter in the way takes the hit, even when the
// intended target is one rank further back. Normal reach and sight apply.
function chargeContact(u) {
  const r = u.def.r, speed = Math.hypot(u.vx, u.vy);
  if (!speed || u.def.flying || u.z > 0) return null;
  let best = null, score = Infinity;
  world.forNear(u.x, u.y, r + world.liveMaxR + 4, o => {
    if (o.side === u.side || !o.alive || o.untargetable || o.under || o.carried || o.def.flying || o.z > 0) return;
    const dx = o.x - u.x, dy = o.y - u.y, d = Math.hypot(dx, dy);
    const gap = d - r - o.def.r;
    if (gap > 4 || !d) return;
    const ahead = (dx * u.vx + dy * u.vy) / (d * speed);
    if (ahead < .5 || gap - 12 * ahead >= score || world.solidBetween(u.x, u.y, o.x, o.y)) return;
    best = o; score = gap - 12 * ahead;
  });
  return best;
}

/* ---------- the fighter AI ---------- */
FO.ai.fighter = function (u, dt, order) {
  const def = u.def, a = def.attack, impl = def._atk, role = FO.roleOf(def);
  if (u.st.length) {                                             // panicking: run from whatever scared you
    const f = u.st.find(s => s.id === 'fear');
    if (f && f.src && f.src.alive) {
      const dx = u.x - f.src.x, dy = u.y - f.src.y, d = Math.hypot(dx, dy) || 1;
      u.wantX = dx / d; u.wantY = dy / d; if (Math.abs(dx) > 2) u.face = dx > 0 ? 1 : -1;
      return;
    }
  }
  // Break formation on input only. Fear still takes priority, and the
  // normal contact, sight and attack rules below apply even while steering.
  const steering = order && (order.x || order.y);
  if (order) {
    u.ts.fm = null; u.fleeT = 0;
    if (steering) {
      u.wantX = order.x; u.wantY = order.y;
      if (order.x) u.face = Math.sign(order.x);
    }
  }
  if (u.fleeT > 0) { fleeMove(u, dt); return; }
  if (u.ts.fm && march(u, role, dt)) return;
  const stale = !u.target || !u.target.alive || u.target.untargetable || u.target.side === u.side;
  if (order?.target) { u.target = order.target; u.retT = 0; }
  else if (stale || u.retT <= 0) {
    // (with facing on) stuck in: a fighter trading blows stays on its opponent, until it has been hit from behind twice
    if (!stale && FO.tune.turn && a.type === 'melee' && (u.rearN || 0) < 2 && world.time - (u.firedT == null ? -9 : u.firedT) < 1.5
      && Math.hypot(u.target.x - u.x, u.target.y - u.y) <= impl.reach(u, u.target, a) + 12) u.retT = 0.3;
    else {
      u.target = pickTarget(u, role); u.retT = u.marchSlot ? .5 : 0.35 + Math.random() * 0.3; u.rearN = 0;
      if (!order && maybeFlee(u, role)) { fleeMove(u, dt); return; }
    }
  }
  if (committed(u) && u.cd <= 0 && a.type === 'melee') {
    u.target = chargeContact(u) || u.target;
  }
  const tg = u.target;
  if (!tg) return;
  const dx = tg.x - u.x, dy = tg.y - u.y, d = Math.hypot(dx, dy) || 1;
  const reach = impl.reach(u, tg, a) * FO.sightMul(u, a);
  FO.ai.sense(u, tg, def.flying || a.arc ? 'none' : impl.los, dt);      // arcing shooters don't need a clear line
  if (Math.abs(dx) > 2 && (!steering || d <= reach)) u.face = dx > 0 ? 1 : -1;
  const inRange = d <= reach * (a.range ? 0.92 : 1) && u.shotOK;
  if (!steering && !order?.posted) {
    if (!inRange && !u.pathOK && !u.wp && !def.flying && a.type !== 'heal' && FO.ai.siege(u, tg, a, dt)) return;
    if (order && a.min > d) { u.wantX = -dx / d; u.wantY = -dy / d; }
    else if (order && !inRange) approach(u, tg, 1);
    else if (role === 'ranged') rangedMove(u, tg, d, reach, inRange, dt);
    else if (!inRange) meleeMove(u, tg, d, role);
  }
  // Redirect a committed March swing without changing the attack clock
  // on interrupted approaches. A landed weapon pays its normal cooldown.
  const ready = order?.opening ? world.time >= order.opening.wind : u.cd <= 0;
  if (d <= reach && u.shotOK && ready && !(a.min > d) && (!FO.tune.turn || FO.aspect(u, tg) > 0.5)) {         // (a.min: too close to shoot or throw at)         // (with facing on) it has to be facing what it strikes
    impl.fire(u, tg, a, dx / d, dy / d, d);
    u.cd = u.marchSlot ? a.cd : a.cd * (0.85 + Math.random() * 0.3); u.firedT = world.time;
    u.swing = 0.22;
  }
};
})();
