// Every tree step has a drawing of its own (js/content/evo/*.js), and every drawing is well-formed SVG.   node tests/evoart.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const { FO } = require('../lab/node/sim.js').load();
const ctx = { window: { FO: {} }, console }; ctx.FO = ctx.window.FO; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/content/art.js'), 'utf8'), ctx);
const EVO = path.join(ROOT, 'js/content/evo'), files = fs.readdirSync(EVO).filter(f => f.endsWith('.js')).sort();
let ok = 0, bad = 0; const check = (name, cond, info) => { if (cond) ok++; else bad++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : '   ' + JSON.stringify(info).slice(0, 400))); };
const loadErr = [];
for (const f of files) { try { vm.runInContext(fs.readFileSync(path.join(EVO, f), 'utf8'), ctx, { filename: f }); } catch (e) { loadErr.push(f + ': ' + e.message); } }
check('every evolution art file loads', !loadErr.length, loadErr);
const ART = ctx.window.FO.art;
// tags open and close in order, every attribute is quoted, no stray < or &
function wellFormed(svg) {
  const stack = [], re = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/g; let m, last = 0;
  while ((m = re.exec(svg))) {
    const between = svg.slice(last, m.index); if (/[<>]/.test(between)) return 'stray < or > near ' + between.slice(0, 40);
    last = re.lastIndex;
    if (m[4]) continue;
    if (m[1]) { if (stack.pop() !== m[2]) return 'unbalanced </' + m[2] + '>'; } else stack.push(m[2]);
  }
  if (/[<>]/.test(svg.slice(last))) return 'stray < or > at the end';
  return stack.length ? 'unclosed <' + stack.join(', <') : '';
}
const forms = [];
for (const b in FO.trees) for (const k of FO.trees[b].branches) for (const id of FO.trees[b][k]) { forms.push(id); if (b === 'werewolf') forms.push(id + '_beast'); }
const missing = forms.filter(id => !(ART[id] && ART[id].body));
const bareBase = Object.keys(FO.trees).filter(b => !(ART[b] && ART[b].body));
check('every tree base has a drawing', !bareBase.length, bareBase);
check(`every tree step has its own drawing (${forms.length} forms)`, !missing.length, missing);
const broken = [];
for (const id of forms) { const a = ART[id]; if (!a) continue; for (const part of ['body', 'blink', 'weapon']) if (a[part]) { const e = wellFormed(a[part]); if (e) broken.push(`${id}.${part}: ${e}`); } }
check('every drawing is well-formed SVG', !broken.length, broken);
const noBlink = forms.filter(id => ART[id] && !ART[id].blink && !/skel|golem|catapult|shield_|_beast|^crypt_|^grub_|^worm$/.test(id));
check('steps with eyes blink (drawn with K.eyes / K.lid)', noBlink.length <= 12, noBlink);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), at = s => html.indexOf(s);
check('index.html loads every evolution file after art.js and before trees.js',
  files.every(f => at(`js/content/evo/${f}"`) > at('js/content/art.js"') && at(`js/content/evo/${f}"`) < at('js/trees.js"')), files.filter(f => at(`js/content/evo/${f}"`) < 0));
console.log(`${ok} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
