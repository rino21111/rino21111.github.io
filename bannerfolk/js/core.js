/* =====================================================================
   BANNERFOLK · core
   The registry everything else plugs into. Content files call
   FO.defineUnit / defineAttack / defineTrait / defineStatus /
   defineTerrain / definePower / defineScenario.
   ===================================================================== */
(function () {
'use strict';

const FO = window.FO = {
  W: 1400, H: 880,         // battlefield size, world units (the usual one: world.resize changes it, FIELD is this default)
  FIELD: [1400, 880],      // the sandbox's field: the Field size button changes it
  BASE: [1400, 880],       // the size scenarios and ordinary levels are drawn for, whatever the sandbox is set to
  TILE: 20,                // terrain tile size
  DT: 1 / 60,              // fixed simulation step
  MAX_UNITS: 2500,         // a guard, not a design limit: it stops a slip of the brush, Double, or fighters that multiply from freezing the page. A bigger field raises it (ui.js).

  teams: [
    { name: 'Red',   color: '#ef4444', dark: '#b42323', light: '#ffeceb' },
    { name: 'Blue',  color: '#3b6cf6', dark: '#1f44b8', light: '#eaf0ff' },
    { name: 'Green', color: '#1faa66', dark: '#12754a', light: '#e6f8ee' },
    { name: 'Gold',  color: '#f2a900', dark: '#9a6a00', light: '#fff6da' },
  ],

  // Palette tabs. Units pick one with `category`.
  categories: [
    { id: 'people',  name: 'People', group: 'fighters' },      // tabs with the same group are drawn joined together
    { id: 'beasts',  name: 'Beasts', group: 'fighters' },
    { id: 'myths',   name: 'Myths',  group: 'fighters' },
    { id: 'maths',   name: 'Maths',  group: 'fighters' },      // fighters that are a rule, not a set of numbers (js/theory.js, js/life.js)
    { id: 'friends', name: 'Friends', group: 'fighters' },
    { id: 'nature',  name: 'Orders' },
    { id: 'terrain', name: 'Terrain' },
    { id: 'powers',  name: 'Powers' },
  ],

  units: {}, unitList: [],
  attacks: {}, traits: {}, statuses: {},
  terrain: [null], terrainById: {},     // index 0 = bare ground
  powers: [], scenarios: [],
  maxR: 10,
  maxCatch: 0,          // furthest any unit reaches out to catch a passing shot (shotCatch)
};

/* ---------- tiny event bus ---------- */
const listeners = {};
FO.on = (name, fn) => { (listeners[name] = listeners[name] || []).push(fn); };
FO.emit = (name, a, b, c, d) => { const l = listeners[name]; if (l) for (let i = 0; i < l.length; i++) l[i](a, b, c, d); };

/* ---------- helpers ---------- */
FO.vrand = Math.random;                 // the browser's own dice, for sound and effects: a battle's dice can be seeded (see FO.step)
FO.rand = (a, b) => a + Math.random() * (b - a);
FO.pick = arr => arr[(Math.random() * arr.length) | 0];
FO.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
FO.chance = p => Math.random() < p;

/* =====================================================================
   UNITS
   FO.defineUnit({
     id, name, category, desc, cost,
     icon:   emoji string, or function (g, cx, cy, R) that draws the face
     weapon: emoji shown in the unit's hand (optional)
     art:    { body, weapon } SVG strings; usually set in content/art.js instead
     r, hp, speed, armor, flying, flip (true when the icon faces left)
     plural: 'Mice'  (optional; otherwise an s is added in win messages)
     attack: { type, dmg, cd, ... }   type is one of the attacks in mechanics.js: melee, shoot, lob, zap, breath,
             kamikaze, heal, shout, tongue, junk, bling. shoot can take arc: true to lob over walls when the
             straight line is blocked; inflict: ['status', seconds] puts a status on whatever it hits
     traits: ['lifesteal', ['dodge', { chance: .3 }], ...]
     immune: ['poison', ...]      statuses this unit ignores
     element: 'fire'|'water'|'cold'|'shock'|'poison'   what it is made of (see FO.elements): halves that element, doubles what beats it
     metal: true   wears or is made of metal: lightning hits it half as hard again · undead: true  fire hits it half as hard again
     quips:  ['Things it shouts']
     ai:     'fighter' (default, tactics.js) | 'support' (sim.js) | 'burrower' | 'dimwit' | 'lurker' (mechanics.js)
             | 'conway' (life.js) | 'warren' | 'boid' | 'box' (theory.js) | 'vacuum' (quirks.js)
     role:   override the tactics role worked out from its stats: line, tank, skirmisher, brute, bomber, ranged
     formOf: (set in units.js) the unit this one is another form of; the battle report counts it as that one
     noFeet, roll (spins as it moves), ground: 'hole' (drawn under it)
     swims: 2.4   speed multiplier in water (instead of being slowed); it is drawn half-submerged
     waterWalk: true   crosses water at full speed, on the surface · peaceful: true  a support unit that never fights
     hidden: true keeps it out of the palette (summons, split-offs)
   })
   ===================================================================== */
FO.defineUnit = function (d) {
  const u = Object.assign({
    category: 'people', icon: '🙂', weapon: null, desc: '', cost: 10,
    r: 10, hp: 50, speed: 50, armor: 0, flying: false, flip: false,
    traits: [], immune: [], quips: null, ai: 'fighter', hidden: false, element: null, metal: false,
  }, d);
  u.mass = d.mass || Math.max(0.3, (u.r / 10) ** 2);
  if (u.shotCatch > FO.maxCatch) FO.maxCatch = u.shotCatch;
  u.traits = (u.traits || []).map(t =>
    typeof t === 'string' ? { id: t, p: {} } : Array.isArray(t) ? { id: t[0], p: t[1] || {} } : { id: t.id, p: t.p || {} });
  u.attack = Object.assign({ type: 'melee', dmg: 5, cd: 1 }, u.attack);
  u._sprites = {}; u._ready = false;
  const old = FO.units[u.id];
  FO.units[u.id] = u;
  if (old) FO.unitList[FO.unitList.indexOf(old)] = u; else FO.unitList.push(u);
  FO.emit('units-changed', u);
  return u;
};

// Shared by contact physics, poses, terrain, particles and sound. Classify
// finished definitions lazily, after tree edits, including split bodies.
const bodies = new WeakMap();
FO.bodyOf = function (d) {
  let body = bodies.get(d);
  if (body) return body;
  const has = id => d.traits?.some(t => t.id === id);
  const guard = !!has('shield'), clay = !!has('clay'), elastic = !!d.elastic;
  const material = d.material || (elastic ? 'slime' : d.spectral ? 'spirit' : clay || d.stone ? 'stone' :
    d.metal ? 'metal' : d.element === 'cold' ? 'ice' : 'flesh');
  const foot = d.flying ? 'wing' : elastic ? 'wet' : d.grid || d.roll || d.noFeet || !d.speed ? 'none' :
    d.hooves ? 'hoof' : d.r >= 20 ? 'stomp' : 'boot';
  const sizeMass = Math.max(.3, (d.r / 10) ** 2);
  body = { guard, brace: !!has('pike'), clay, elastic, drag: !!d.grapples, material, foot,
    mass: guard ? sizeMass : d.mass || sizeMass, resistance: d.mass || sizeMass };
  bodies.set(d, body);
  return body;
};
FO.chainDelay = i => Math.min(.092, .028 * i);
FO.isCharging = u => FO.flags.coherence ? (u.charging ?? (u.ts?.run > 0 && u.hitMul > 1.5)) : u.hitMul > 1.5;

// Resolve attack + trait implementations once, the first time a unit type is used.
FO.prepUnit = function (def) {
  if (def._ready) return def;
  def._atk = FO.attacks[def.attack.type] || FO.attacks.melee;
  def.traits.forEach(t => { t.impl = FO.traits[t.id] || {}; });
  const hook = name => def.traits.filter(t => t.impl[name]);
  def._onSpawn = hook('onSpawn'); def._onUpdate = hook('onUpdate'); def._onDamaged = hook('onDamaged');
  const vd = def.traits.find(t => t.id === 'void'); def._void = vd ? (vd.p.radius || 150) : 0;      // the renderer draws the Void
  def._onHit = hook('onHit'); def._onKill = hook('onKill'); def._onDeath = hook('onDeath'); def._onAnyDeath = hook('onAnyDeath');
  def._onDeal = hook('onDeal'); def._onLand = hook('onLand');
  if (def.r > FO.maxR) FO.maxR = def.r;
  def._ready = true;
  return def;
};


/* =====================================================================
   BUILDING BLOCKS
   ===================================================================== */
// Attack type: { los: 'walk'|'shot'|'none', reach(u, target, a) -> distance, fire(u, target, a, nx, ny, d) }
FO.defineAttack = (id, impl) => {
  const a = FO.attacks[id] = Object.assign({ los: 'walk' }, impl);
  if (impl.fire) a.fire = function () {
    return FO.flags.coherence ? FO.performAttack(id, impl.fire, this, arguments) : impl.fire.apply(this, arguments);
  };
};

// Trait: any of onSpawn(u,p) onUpdate(u,dt,p) onDamaged(u,amount,src,o,p)->amount
//        onHit(u,target,dealt,o,p) onKill(u,victim,p) onDeath(u,killer,p) onAnyDeath(u,victim,killer,p)
//        onDeal(u,target,amount,o,p)->amount (what its own blows are worth)  onLand(u,throw,p) (it came down from a throw)
//        plus label/desc for the info panel.
FO.defineTrait = (id, impl) => { FO.traits[id] = Object.assign({ id }, impl); };

// Elements. Damage can carry one (opts.el); a unit can be made of one (def.element). The whole chart:
//   an element does double damage to the elements it beats, and half to its own kind
//   fire also hurts the undead and anyone oiled more; shock hurts metal and anyone wet more; poison does nothing to the undead
FO.elements = {
  fire:   { name: 'Fire',   color: '#f2700f', beats: ['cold', 'poison'] },
  water:  { name: 'Water',  color: '#3a8fb2', beats: ['fire'] },
  cold:   { name: 'Cold',   color: '#5aa9d6', beats: ['water'] },
  shock:  { name: 'Shock',  color: '#e6b800', beats: ['water'] },
  poison: { name: 'Poison', color: '#6aa82e', beats: [] },
};
FO.elMult = function (el, t) {
  const E = FO.elements[el], def = t.def, te = def.element; if (!E) return 1;
  let m = 1;
  if (te === el) m = 0.5; else if (te && E.beats.indexOf(te) >= 0) m = 2;
  if (el === 'fire') { if (def.undead) m *= 1.5; if (t.oiled) m *= 1.5; }
  else if (el === 'shock') { if (def.metal) m *= 1.5; if (t.wet) m *= 2; }
  else if (el === 'poison' && def.undead) m = 0;
  return Math.min(3, m);
};
// Status: { name, color, speedMul, rateMul, stun, tick(u, s, dt), onApply(u, s), onDamaged(u, amount, src, o, s) -> amount }
// Feature flags. rework: the reworked Siren, Standard Bearer, Fibonacci Rabbit, Air Wizard, Witch, Dryad and Sapper
// (lab/reports/roster.md, "Proposed reworks"). Off with ?rework=off or localStorage svgwars.rework = 'off'; with it off
// every unit behaves as it did before. A trait whose params carry `rework: {...}` reads them through FO.rw(p).
FO.flags = { rework: true, evolve: true, run3: true, runmap: true, events2: true, bearertree: true, director: true, lineup: true, moments: true, blame: true, finale: true, accidents: false, tales: true, skip: true, tight: true, cashins: true, relics: true, acts: true, harder: true, relics2: true, horde: true, levels: true, evo3: true, dragontree: true, mythtrees: true, spectacle: true, steps2: true, weakness: true, mythtrees2: true, tuned: true, freeevo: false, relics3: true, curve: true, standoff: true, renown: true, flat: true, even: true, picks: true, polish: true, strong: true };      // dragontree: the baby dragon and its tree of twelve (?dragontree=off)      // evo3: ten trees have a third step on every branch (js/trees.js, THIRD STEPS); ?evo3=off      // cashins: six flat or repeated tree steps become payoffs for states the army makes (js/trees.js, PAYOFF STEPS); ?cashins=off      // tight: a run starts with FO.run.tune.places places (four: one spare), not five, so recruits soon cost a place, a swap or the skip; ?tight=off      // skip: in camp the recruits can be passed up for gold (FO.run.tune.skip), so taking one is a choice; ?skip=off      // accidents: in a run, a fighter caught in the right mess turns into something nobody can buy (js/accidents.js); ?accidents=off      // tales: feats are stamped on a run's results and kept, with the accidents found, in a record between runs (js/ui.js); ?tales=off      // moments: a fight's big moments are slowed and marked with a picture card (js/ui.js); ?moments=off      // blame: a run's results show what each platoon did and what dropped it; ?blame=off      // finale: the elite and the boss get an entrance, and a run ends on one card; ?finale=off      // director: on a small screen the camera fills the screen and follows the fight (js/ui.js); ?director=off      // lineup: a run's army arrives already lined up; ?lineup=off      // bearertree: the standard bearer's tree (js/trees.js); ?bearertree=off      // events2: six more road events (js/run.js); ?events2=off      // runmap: the run is a branching road (js/run.js); ?runmap=off      // evolve: platoons grow along their trees during a run (js/trees.js); ?evolve=off
// run3: the run's third rules (js/run.js): hearts, a few enemies per battle, prices by worth; ?run3=off for the old rules
try { if (/[?&]rework=off/.test(location.search) || localStorage.getItem('svgwars.rework') === 'off') FO.flags.rework = false; if (/[?&]evolve=off/.test(location.search)) FO.flags.evolve = false; if (/[?&]run3=off/.test(location.search)) FO.flags.run3 = false; if (/[?&]runmap=off/.test(location.search)) FO.flags.runmap = false; if (/[?&]events2=off/.test(location.search)) FO.flags.events2 = false; if (/[?&]bearertree=off/.test(location.search)) FO.flags.bearertree = false; if (/[?&]director=off/.test(location.search)) FO.flags.director = false; if (/[?&]lineup=off/.test(location.search)) FO.flags.lineup = false; for (const f of ['moments', 'blame', 'finale', 'accidents', 'tales', 'skip', 'tight', 'cashins', 'relics', 'acts', 'harder', 'relics2', 'horde', 'levels', 'evo3', 'dragontree', 'mythtrees', 'spectacle', 'steps2', 'weakness', 'mythtrees2', 'tuned', 'relics3', 'curve', 'standoff', 'renown', 'flat', 'even', 'picks', 'polish', 'strong']) if (new RegExp('[?&]' + f + '=off').test(location.search)) FO.flags[f] = false; if (/[?&]accidents=on/.test(location.search)) FO.flags.accidents = true; if (/[?&]freeevo=on/.test(location.search)) FO.flags.freeevo = true; } catch (e) { /* no page or no storage */ }
// The browser uses the Fine sandbox. The Node lab keeps loading the campaign
// modules independently for simulations, and ?fine=off restores the old page.
FO.flags.fine = typeof document !== 'undefined' && typeof location !== 'undefined' && !/[?&]fine=off(?:&|$)/.test(location.search);
FO.flags.likeness = typeof location === 'undefined' || !/[?&]likeness=off(?:&|$)/.test(location.search);
FO.flags.craft = typeof location === 'undefined' || !/[?&]craft=off(?:&|$)/.test(location.search);
FO.flags.redraw = typeof location === 'undefined' || !/[?&]redraw=off(?:&|$)/.test(location.search);
FO.flags.painted = FO.flags.craft && FO.flags.redraw && (typeof location === 'undefined' || !/[?&]painted=off(?:&|$)/.test(location.search));
FO.flags.finish = FO.flags.painted && (typeof location === 'undefined' || !/[?&]finish=off(?:&|$)/.test(location.search));
FO.flags.atlas = FO.flags.fine && !/[?&]atlas=off(?:&|$)/.test(location.search);
FO.flags.frames = typeof location === 'undefined' || !/[?&]frames=off(?:&|$)/.test(location.search);
FO.flags.horizon = FO.flags.atlas && !/[?&]horizon=off(?:&|$)/.test(location.search);
FO.flags.biomes = FO.flags.fine && !/[?&]biomes=off(?:&|$)/.test(location.search);
FO.flags.march = FO.flags.atlas && !/[?&]march=off(?:&|$)/.test(location.search);
FO.flags.marchPicks = FO.flags.march && !/[?&]marchPicks=off(?:&|$)/.test(location.search);
FO.flags.marchRoads = FO.flags.marchPicks && !/[?&]marchRoads=off(?:&|$)/.test(location.search);
FO.flags.marchStrategy = FO.flags.marchRoads && !/[?&]marchStrategy=off(?:&|$)/.test(location.search);
FO.flags.leader = FO.flags.march && !/[?&]leader=off(?:&|$)/.test(location.search);
FO.flags.banners = FO.flags.fine && !/[?&]banners=off(?:&|$)/.test(location.search);
FO.flags.marchBanners = FO.flags.banners && FO.flags.marchStrategy && FO.flags.leader;
FO.flags.marchOrders = FO.flags.marchBanners && !/[?&]marchOrders=off(?:&|$)/.test(location.search);
FO.flags.marchRegroup = FO.flags.marchBanners && !/[?&]marchRegroup=off(?:&|$)/.test(location.search);
FO.flags.marchTeamwork = FO.flags.marchBanners && !/[?&]marchTeamwork=off(?:&|$)/.test(location.search);
FO.flags.marchAssists = FO.flags.marchTeamwork && !/[?&]marchAssists=off(?:&|$)/.test(location.search);
FO.flags.marchOpenings = FO.flags.marchAssists && !/[?&]marchOpenings=off(?:&|$)/.test(location.search);
// Each experimental March has a separate save.
FO.flags.marchBonus = FO.flags.marchBanners && /[?&]marchObjectives=bonus(?:&|$)/.test(location.search);
FO.flags.marchObjectives = FO.flags.marchBonus || (FO.flags.marchBanners && /[?&]marchObjectives=on(?:&|$)/.test(location.search));
FO.flags.marchEncounters = !FO.flags.marchObjectives && FO.flags.marchBanners && /[?&]marchEncounters=on(?:&|$)/.test(location.search);
FO.flags.marchRally = FO.flags.marchObjectives || FO.flags.marchEncounters || (FO.flags.marchBanners && /[?&]marchRally=on(?:&|$)/.test(location.search));
FO.flags.marchCommander = FO.flags.marchRally || (FO.flags.marchBanners && /[?&]marchCommander=on(?:&|$)/.test(location.search));
FO.flags.marchScout = !FO.flags.marchCommander && FO.flags.marchOpenings && /[?&]marchScout=on(?:&|$)/.test(location.search);
FO.flags.marchFinishers = FO.flags.marchScout || (!FO.flags.marchCommander && FO.flags.marchOpenings && /[?&]marchFinishers=on(?:&|$)/.test(location.search));
// The earlier experiment URLs and their separate saves keep their own rules.
FO.flags.discovery = FO.flags.marchBanners && !FO.flags.marchCommander && !FO.flags.marchFinishers &&
  !/[?&]discovery=off(?:&|$)/.test(location.search);
// answers: a pick that counters the marked threat gets a one-fight manoeuvre (js/march-answers.js). Includes tradeoffs.
// This is the game (Ryan, 22 December). ?answers=off, or an earlier experiment's own switch, plays those rules and saves.
FO.flags.marchAnswers = FO.flags.discovery && FO.flags.marchOpenings && (/[?&]answers=on(?:&|$)/.test(location.search) ||
  !/[?&](?:answers=off|(?:tradeoffs|specialize|marchBuilds)=on)(?:&|$)/.test(location.search));
// secrets: feats that unlock the sandbox's own fighters (js/discovery-feats.js), and the cheat in Settings that opens them all.
FO.flags.secrets = FO.flags.marchAnswers && !/[?&]secrets=off(?:&|$)/.test(location.search);
// closer: bigger armies, three Regroups a chapter, and an enemy that comes back thinner (js/march-closer.js).
FO.flags.closer = FO.flags.marchAnswers && FO.flags.marchRegroup && !/[?&]closer=off(?:&|$)/.test(location.search);
// bannerMoment: raising the banner slows, lights and names the moment (js/fine/banner-moment.js). Looks only.
FO.flags.bannerMoment = FO.flags.marchBanners && !FO.flags.marchCommander && !/[?&]bannerMoment=off(?:&|$)/.test(location.search);
// oneRaise: the company's banner has one bigger call a fight, which also saves the badly hurt (js/standards.js).
FO.flags.oneRaise = FO.flags.marchAnswers && !/[?&]oneRaise=off(?:&|$)/.test(location.search);
// bannerDeal: three of your banners to choose from, and one redraw a game (js/march-standards.js).
FO.flags.bannerDeal = FO.flags.marchAnswers && !/[?&]bannerDeal=off(?:&|$)/.test(location.search);
// forecast: the company fights each field out of sight first, and the scout line says how it went (js/march-forecast.js).
FO.flags.forecast = FO.flags.closer && !/[?&]forecast=off(?:&|$)/.test(location.search);
// home: the main menu the page opens on (js/home.js). Off, the page opens in the sandbox.
FO.flags.home = FO.flags.march && !/[?&]home=off(?:&|$)/.test(location.search);
FO.flags.marchTradeoffs = FO.flags.marchAnswers || FO.flags.discovery && FO.flags.marchOpenings && /[?&]tradeoffs=on(?:&|$)/.test(location.search);
FO.flags.marchSpecialize = FO.flags.marchTradeoffs || FO.flags.discovery && FO.flags.marchOpenings && /[?&]specialize=on(?:&|$)/.test(location.search);
FO.flags.marchBuilds = FO.flags.marchSpecialize || FO.flags.discovery && FO.flags.marchOpenings && /[?&]marchBuilds=on(?:&|$)/.test(location.search);
// These switches only apply to the discovery routes.
FO.flags.marchPacing = !/[?&]marchPacing=off(?:&|$)/.test(window.location?.search);
FO.flags.marchBosses = !/[?&]marchBosses=off(?:&|$)/.test(window.location?.search);
FO.flags.marchBalance = FO.flags.marchBanners && !/[?&]marchBalance=off(?:&|$)/.test(location.search);
FO.flags.buckle = FO.flags.fine && !/[?&]buckle=off(?:&|$)/.test(location.search);
FO.flags.exchanges = FO.flags.buckle && !/[?&]exchanges=off(?:&|$)/.test(location.search);
FO.flags.ranks = FO.flags.fine && !/[?&]ranks=off(?:&|$)/.test(location.search);
FO.flags.coherence = FO.flags.fine && !/[?&]coherence=off(?:&|$)/.test(location.search);
FO.flags.meleeRead = FO.flags.coherence && !/[?&]meleeRead=off(?:&|$)/.test(location.search);
if (FO.flags.fine) {
  document.documentElement.classList.add('fine');
  ['#ff6556', '#63b5ff', '#50d490', '#f6c654'].forEach((c,i) => FO.teams[i].color = c);
}
FO.rw = p => (FO.flags.rework && p.rework ? Object.assign({}, p, p.rework) : p);
FO.setRework = function (on) {      // switch the flag; unit descriptions follow it
  FO.flags.rework = !!on;
  for (const d of FO.unitList) { if (d.descRework == null) continue; if (d.desc0 == null) d.desc0 = d.desc; d.desc = on ? d.descRework : d.desc0; }
};
FO.defineStatus = (id, impl) => { FO.statuses[id] = Object.assign({ id, speedMul: 1, rateMul: 1, stun: false }, impl); };

// Terrain: { id, name, desc, solid, blockShot:'hard'|'cover', speedMul, navCost, hazard, onStand(u, dt), draw:{...} }
FO.defineTerrain = function (d) {
  const t = Object.assign({ solid: false, blockShot: null, speedMul: 1, navCost: 1, hazard: false, onStand: null }, d);
  t.index = FO.terrain.length;
  FO.terrain.push(t); FO.terrainById[t.id] = t;
  return t;
};

// Power: { id, name, icon, desc, radius, cooldown, cast(x, y, team) }
FO.definePower = d => { FO.powers.push(Object.assign({ radius: 60, cooldown: 0.4 }, d)); };

// Scenario: { id, name, blurb, mode: 'teams'|'units'|'ffa', build(b) } where b is the builder from sim.js
FO.defineScenario = d => { FO.scenarios.push(d); };
})();
