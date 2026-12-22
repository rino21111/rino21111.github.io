// The game's own simulation, loaded without a browser. Nothing here is a model: these are the files index.html loads,
// minus the ones that only draw, play sound or handle the mouse. lab.js runs on top, exactly as it does in a page.
//   const LAB = require('./sim.js').load();  LAB.run(spec)  ->  the same record the browser lab gives
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const FILES = ['core', 'world', 'sim', 'exchanges', 'footwork', 'tactics', 'ranks', 'nature', 'fx', 'mechanics', 'life', 'theory', 'synergy', 'quirks', 'roster', 'stats', 'armies', 'props', 'reactions', 'keywords', 'mapkit',
  'content/terrain', 'content/props', 'content/units', 'content/powers', 'content/scenarios', 'trees', 'mapgen', 'levels', 'run', 'accidents', 'relics'];
exports.load = function () {
  const store = {}, noop = () => {};
  const window = { localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    addEventListener: noop, removeEventListener: noop, requestAnimationFrame: noop, devicePixelRatio: 1, innerWidth: 1400, innerHeight: 900 };
  const document = { addEventListener: noop, createElement: () => ({ getContext: () => null, style: {} }), getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], fonts: null };
  const ctx = { window, document, localStorage: window.localStorage, performance, console, Math, crypto: globalThis.crypto, setTimeout, clearTimeout, navigator: { userAgent: 'node' } };
  window.window = window; window.document = document; window.performance = performance;
  vm.createContext(ctx);
  for (const f of FILES) { vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'), ctx, { filename: f + '.js' }); if (f === 'core' && process.env.SVG_FLAGS) for (const x of process.env.SVG_FLAGS.split(',')) { const [n, v] = x.split(':'); window.FO.flags[n] = v !== 'off'; }      // (SVG_FLAGS=name:off,... : flags that must be set before the trees are built)
    for (const k in window) if (!(k in ctx)) ctx[k] = window[k]; }      // (in a page, window's properties are globals)
  if (process.env.SVG_GEN) vm.runInContext(fs.readFileSync(path.join(ROOT, 'lab', 'gen', process.env.SVG_GEN === '1' ? 'grafts.js' : 'grafts' + process.env.SVG_GEN + '.js'), 'utf8'), ctx, { filename: 'grafts.js' });      // (generated units, lab only)
  const FO = window.FO, world = FO.world;
  if (process.env.SVG_REWORK === '0' && FO.setRework) FO.setRework(false);      // (fight with the rework flag off)
  FO.FIELD = FO.FIELD || [FO.W, FO.H];
  FO.test = { run(seconds) { let steps = 0; while (world.mode === 'running' && world.time < seconds) { FO.step(FO.DT); steps++; } return { steps }; } };
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'lab', 'lab.js'), 'utf8'), ctx, { filename: 'lab.js' });
  const LAB = window.LAB || vm.runInContext('typeof LAB === "undefined" ? null : LAB', ctx);
  return { run: spec => LAB.run(spec), FO };
};
