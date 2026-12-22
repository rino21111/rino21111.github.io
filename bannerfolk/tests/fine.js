#!/usr/bin/env node
// Run with node tests/fine.js. Use the same registration order, palette,
// crop, outline, and frame cache as the page. No browser or native dependencies.
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { createHash } = require('node:crypto');
const { FO } = require('../lab/node/sim.js').load();
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const check = (test, message) => { if (!test) throw new Error(message); };
const finite = (...args) => check(args.every(Number.isFinite), 'invalid coordinates ' + args);
const rgb = hex => {
  check(/^#[a-f\d]{6}$/i.test(hex), 'invalid color ' + hex);
  const n = parseInt(hex.slice(1), 16);
  return (0xff000000 | (n & 255) << 16 | n & 65280 | n >> 16) >>> 0;
};

// Native frames only need a dirty rectangle copy. The dragon, minotaur,
// and goblin also use integer rectangles and unscaled sprite tiles.
class ImageData {
  constructor(width, height) {
    this.width = width;
    this.data = new Uint8ClampedArray(width * height * 4);
  }
}
class Canvas {
  constructor() {
    this.canvas = this;
    this.width = this.height = this.x = this.y = 0;
    this.stack = [];
  }
  getContext() { return this; }
  save() { this.stack.push([this.x, this.y]); }
  restore() { [this.x, this.y] = this.stack.pop(); }
  translate(x, y) { this.x += x; this.y += y; }
  scale(x, y) { check(x === 1 && y === 1, 'unexpected scaling of native frame'); }
  clearRect() { this.pixels = new Uint32Array(this.width * this.height); }
  putImageData(im, dx, dy, x, y, w, h) {
    check(dx === -x && dy === -y && w <= this.width && h <= this.height, 'invalid raster crop');
    const src = new Uint32Array(im.data.buffer);
    this.pixels = new Uint32Array(w * h);
    for (let j = 0; j < h; j++) {
      const i = (j + y) * im.width + x;
      this.pixels.set(src.subarray(i, i + w), j * w);
    }
  }
  fillRect(x, y, w, h) {
    x += this.x; y += this.y;
    finite(x, y, w, h);
    check(x >= 0 && x + w <= this.width && y >= 0 && y + h <= this.height, 'clipped custom art');
    if (!this.pixels) this.clearRect();
    const color = rgb(this.fillStyle);
    for (let j = y; j < y + h; j++) this.pixels.fill(color, j * this.width + x, j * this.width + x + w);
  }
  drawImage(tile, x, y) {
    x += this.x; y += this.y;
    finite(x, y);
    for (let i = 0; i < tile.pixels.length; i++) if (tile.pixels[i]) {
      const u = x + i % tile.width, v = y + Math.floor(i / tile.width);
      check(u >= 0 && u < this.width && v >= 0 && v < this.height, 'clipped sprite tile');
      this.pixels[v * this.width + u] = tile.pixels[i];
    }
  }
}

FO.flags.fine = true;
const context = vm.createContext({ FO, window: { FO }, document: { createElement: () => new Canvas() }, ImageData });
vm.runInContext('Math.random = () => {throw Error("art drew from the random stream")}', context);
for (const [, file] of read('index.html').matchAll(/<script\s+src="(js\/fine\/[\w-]+\.js)/g)) {
  vm.runInContext(read(file), context, { filename: file });
}

const { registry, inks, frame, still } = FO.fine;
const ink = rgb(inks.k);
const color = key => check(Object.hasOwn(inks, key), 'unknown ink ' + JSON.stringify(key));
const seen = new Set();
// Catch missing dye keys before the production brush skips an unknown letter.
function validate(p) {
  return {
    stamp(x, y, s) {
      finite(x, y);
      if (!seen.has(s)) {
        for (const c of s) if (c !== '/' && c !== '.') color(c);
        seen.add(s);
      }
      p.stamp(x, y, s);
    },
    line(x, y, u, v, k, width = 1) {
      finite(x, y, u, v, width); color(k); p.line(x, y, u, v, k, width);
    },
    box(x, y, w, h, k) {
      finite(x, y, w, h); color(k); p.box(x, y, w, h, k);
    }
  };
}
const poses = [
  { walk: 1, gait: 0 }, { walk: 1, gait: 8 }, { walk: 1, gait: 16 }, { walk: 1, gait: 24 },
  { swing: .275 }, { swing: .45, aimY: -7 }, { swing: .65, aimY: 8 }, { swing: .875 },
  { hit: 1 }, { hit: .5, walk: 1, gait: 5, scared: true }, { breath: 1 },
  { walk: 1, gait: 27, swing: .45, breath: .5, hit: .5 }
];
// Hold idle time, head count and variant fixed. A blinking eye or the
// next wing beat cannot disguise a missing stroke or hit reaction.
const actions = [
  {}, { swing:.275 }, { swing:.45 }, { swing:.75 }, { hit:1 }, { recoil:5/6 },
  { backhit:true, recoil:.5, hit:.5 }, { swing:.45, alt:true }, { swing:.45, casting:true },
  { drive:1, brace:1, hit:2/3, gait:13, walk:1 }, { beastCue:1 }, { beastCue:-.5 }
];
function render(def, pose, i) {
  const ts = Object.freeze({ heads: i % 7 + 1, wind: i === 11 });
  const unit = Object.freeze({ id: 1, team: 0, def, ts, hp: def.hp, maxHp: def.hp });
  const state = Object.freeze({ unit, def, tick: i * 5, time: i * 5 / 24, variant: i % 4, face: 1, team: 0,
    walk: 0, stride: (pose.gait || 0) * Math.PI / 16, gait: 0, swing: 0, hit: 0,
    breath: 0, aimY: 0, scared: false, ...pose });
  return frame(def, state);
}

const failures = [], fingerprints = new Map();
const state = () => JSON.stringify([FO.world, FO.units]);
const before = state();
let frames = 0, count = 0;
const missing = FO.unitList.filter(def => !registry.has(def.id)).map(def => def.id);
if (missing.length) failures.push('missing ' + missing.length + ' fighters: ' + missing.join(', '));
for (const [id, art] of registry) {
  const def = FO.units[id];
  try {
    check(def, 'unrecognized fighter');
    check(art.master > 0 && Number.isFinite(art.master), 'invalid master height');
    if (!art.custom) {
      const draw = art.draw;
      art.draw = (p, id, s) => draw(validate(p), id, s);
    }
    const hash = createHash('sha256'), posesSeen = new Set();
    for (let i = -1; i < poses.length; i++) {
      const out = i < 0 ? still(def) : render(def, poses[i], i);
      const { pixels } = out.ctx;
      check(pixels.length === out.w * out.h, 'wrong frame size');
      check(pixels.some(Boolean), 'empty pose ' + i);
      if (!art.custom) {
        if (FO.flags.painted && FO.flags.craft && FO.flags.redraw) {
          for (let x = 0; x < out.w; x++)
            check(!pixels[x] && !pixels[pixels.length-out.w+x], 'paint outside vertical bounds');
          for (let y = 0; y < pixels.length; y += out.w)
            check(!pixels[y] && !pixels[y+out.w-1], 'paint outside horizontal bounds');
        } else check(pixels.includes(ink), 'missing ink outline');
      }
      if (out.point) finite(out.point.x, out.point.y);
      const signature = createHash('sha256').update([out.left, out.top, out.w, out.h].join(',')).update(pixels).digest('hex');
      hash.update(signature);
      posesSeen.add(signature);
      frames++;
    }
    check(posesSeen.size > 1, 'frozen across the whole movement cycle');
    const held = actions.map(pose => {
      const out = frame(def, { def, unit:null, tick:12, time:.5, variant:0, face:1, team:0,
        walk:0, gait:0, stride:(pose.gait||0)*Math.PI/16, swing:0, hit:0, breath:0, aimY:0, scared:false, ...pose });
      if(out.point) finite(out.point.x,out.point.y);
      if(out.shield) finite(out.shield.x,out.shield.y);
      frames++;
      return createHash('sha256').update([out.left,out.top,out.w,out.h].join(',')).update(out.ctx.pixels).digest('hex');
    });
    check(new Set(held.slice(1,4)).size>1, 'no attack articulation');
    check(held[4]!==held[0]||held[5]!==held[0], 'no impact or recovery articulation');
    // Recoil can arrive with the arm still overhead. The Juggler's toss
    // once escaped the raster even though each pose was safe on its own.
    if (art.finished) {
      for (const alt of [false,true]) {
        frame(def, {def, unit:null, tick:28, time:28/24, walk:1, gait:12, stride:12*Math.PI/16,
          variant:0, face:1, team:0, swing:1/3, hit:1, aimY:-10, breath:0, alt});
        frames++;
      }
    }
    const rhythm=FO.fine.rhythm(def);
    finite(rhythm.pace,rhythm.lead,rhythm.recover,rhythm.hold,rhythm.start);
    // Only the earlier artwork shared the large slime drawing between splits.
    const signature = hash.digest('hex'), other = fingerprints.get(signature);
    const slime = name => ['slime', 'slime_m', 'slime_s'].includes(name);
    check(!other || (!FO.fine.redraw && slime(id) && slime(other)), 'all rendered poses match ' + other);
    fingerprints.set(signature, id);
    count++;
  } catch (e) { failures.push(id + ': ' + e.message); }
}
// Check the actual outline, independent of its colours or the size of
// the canvas. Articulation alone won't catch a floating cart or fused feet.
if (FO.flags.craft) {
  function silhouette(id, pose) {
    const f = render(FO.units[id], pose, 0);
    let toeRuns = 0, right = -Infinity, wheelBottom = -Infinity;
    const px = f.ctx.pixels;
    for (let i = 0; i < px.length; i++) {
      if (!px[i]) continue;
      const x = f.left + i % f.w, y = f.top + Math.floor(i / f.w);
      if (y === -4 && (i % f.w === 0 || !px[i-1])) toeRuns++;
      if (x < -13) wheelBottom = Math.max(wheelBottom, y);
      right = Math.max(right, x);
    }
    return {toeRuns, right, wheelBottom};
  }
  for (const id of ['pikeman', 'bryan', 'lancer']) {
    try {
      const rest = silhouette(id, {}), contact = silhouette(id, {swing:.45});
      check(contact.right > rest.right + 5, 'no reach beyond the idle outline at contact');
      if (id !== 'lancer') {
        check(rest.toeRuns >= 2 && contact.toeRuns >= 2, 'no space between planted boots');
      }
    } catch (e) { failures.push(id + ': ' + e.message); }
  }
  try {
    for (const pose of [{}, {swing:.45}, {walk:1,gait:8}, {hit:1}])
      check(silhouette('medic_hospital', pose).wheelBottom === -1, 'cart left the ground');
  } catch (e) { failures.push('medic_hospital: ' + e.message); }
}
// Compare occupied pixels with translation and color removed. Moving a whole
// sprite or adding hit flashes cannot substitute for articulation.
if (FO.flags.frames) {
  // Drawing on the same cel must hold the pose, including in previews.
  // Never anticipate contact by rounding the last wind-up pose forward.
  const d=FO.units.knight;
  check(render(d,{walk:1,gait:3},3)===render(d,{walk:1,gait:5},3),'unsteady walk frame');
  check(render(d,{swing:.4},3)===render(d,{swing:.425},3),'unsteady wind-up');
  check(render(d,{swing:.425},3)!==render(d,{swing:.45},3),'premature contact');
}
if (FO.flags.redraw && FO.flags.craft) {
  const roster = [
    'shield_pavise', 'slime_mother', 'skel_giant', 'hoplite_testudo', 'hydra_hell',
    'grub_dune', 'shield_mirror', 'dop_legion', 'mouse_ratking', 'zombie_heap',
    'drg_spark', 'golem_quake', 'shield_aegis', 'catapult_trebuchet', 'lizard_komodo',
    'catapult_warwolf', 'mouse_vampbat', 'peasant_wicker', 'mouse_capybara', 'lion_nemean'
  ];
  for (const id of roster) if (!registry.get(id)?.native) failures.push(id + ': missing complete redraw');
  // Strip off the bearing, palette and empty margins. In frame mode
  // require visible articulation even for older and custom rigs.
  const allFrames=FO.flags.frames && FO.flags.finish && FO.flags.painted;
  for (const [id, art] of registry) if (art.native || allFrames) {
    try {
      const def = FO.units[id];
      function shape(pose) {
        const f = render(def, pose, 3);
        frames++;
        if (art.native) check(Math.abs(f.master - 2.3 * def.r) < 1e-6, 'native grid does not match field pixels');
        const rows = [];
        let x0=f.w, x1=0;
        for (let y=0; y<f.h; y++) {
          const row = f.ctx.pixels.subarray(y*f.w, (y+1)*f.w);
          const start = row.findIndex(Boolean);
          if (start < 0) continue;
          x0=Math.min(x0,start);
          x1=Math.max(x1,row.findLastIndex(Boolean)+1);
          rows.push(row);
        }
        check(rows.length>0,'empty drawing');
        return rows.map(row=>row.subarray(x0,x1).map(v=>v?1:0).join('')).join('/');
      }
      const keys=allFrames?[0,.125,.25,.3,.375,.4,.45,.525,.65,.75,.85,.925]:[0,.12,.275,.375,.45,.6,.75,.9];
      const strike=keys.map(swing=>shape({swing}));
      check(new Set(strike).size>=5,'only '+new Set(strike).size+' attack silhouettes');
      const contact=strike[keys.indexOf(.45)];
      if(art.native) check(strike[0]!==contact && strike[2]!==contact, 'missing attack pose');
      check(shape({hit:1})!==strike[0] || (!art.native&&shape({recoil:1})!==strike[0]), 'frozen silhouette on impact');
      if(def.speed>0) {
        // Wings keep beating in a hover, independently of forward travel.
        const gait=Array.from({length:8},(_,i)=>shape({walk:1,gait:i*4,
          ...(def.flying && allFrames ? {time:i/12,tick:2*i} : {})}));
        check(new Set(gait).size>=(allFrames?5:4),'only '+new Set(gait).size+' walking silhouettes');
      }
    } catch (e) { failures.push(id+': '+e.message); }
  }
}
if (FO.flags.painted && FO.flags.craft && FO.flags.redraw) {
  // A flat material sample, a dark detail and a hole narrower than a
  // normal keyline. The pose must preserve both the gap and the sole.
  const id = 'paint-sample';
  FO.fine.add(id, 10, p => { p.box(0,-8,8,8,'s'); p.box(9,-1,1,1,'k'); });
  const f = still({id});
  const at = (x,y) => f.ctx.pixels[(y-f.top)*f.w+x-f.left];
  check(!at(8,-1) && !at(4,0) && at(9,-1) === ink, 'lost negative space or intentional dark ink');
  check(at(4,-8)>at(4,-4) && at(4,-4)>at(4,-1), 'missing light or underside shadow');
  check(at(4,-4) === rgb(inks.s), 'flat midtone changed');
  check(f.soles.join(',') === '0,8', 'contact shadow crossed the gap');
  registry.delete(id);

  const contact = (id,swing) => render(FO.units[id],{swing},0);
  for(const id of ['shield_aegis','peasant_wicker','lion_nemean','lancer']){
    const rest=contact(id,0), strike=contact(id,.45);
    check(rest.soles.length>=4, id+' has no space between feet');
    check(strike.soles.length>=2, id+' has no planted foot at contact');
    for(const pose of [rest,strike]){
      if(!pose.shield)continue;
      const {x,y}=pose.shield;
      check(pose.ctx.pixels[(Math.round(y)-pose.top)*pose.w+Math.round(x)-pose.left],
        id+' shield anchor left the surface');
    }
    if(id==='shield_aegis') check(strike.shield.x>rest.shield.x,'shield stayed back');
    if(id==='lion_nemean') check(strike.point.x>rest.point.x,'jaw stayed back');
  }
}
// Check registration separately from pose variety. Falling back to a prior
// drawing could otherwise still pass every movement check above.
if (FO.flags.finish && FO.flags.painted && FO.flags.craft && FO.flags.redraw) {
  const examples = ['archer','knight','bryan','harpy','snake','frog','ghost','skeleton',
    'golem','goblin','ogre_juggler','gargoyle_awake','conway','catbox','slime','slime_s'];
  if (FO.flags.likeness) examples.push('grungus','nemorex');
  for (const id of examples) {
    const art = registry.get(id);
    if (FO.units[id] && !(art?.finished && art.native)) failures.push(id + ': missing native pose set');
  }
  // An inventory portrait fits any shape in its box. Measure the same pose
  // on the field, where a wider stance or shorter legs change the read.
  // Reference widths and heights are from the prior art at half a second.
  const references = {
    ogre_glutton:[105,84], ogre_bully:[104,89], ogre_stomper:[98,90],
    ogre_hurler:[92,87], ogre_juggler:[95,89], ogre_boulder:[84,79],
    grungus:[41,43], darkgrungus:[48,55], darkestgrungus:[71,78],
    nemorex:[65,53], frog_bull:[47,37], cub_sabre:[61,41], gator:[84,35],
    catbox:[30,30], zeno:[42,31], gargoyle_awake:[47,34],
  };
  for (const [id, [width,height]] of Object.entries(references)) {
    const def = FO.units[id];
    if (!def || (def.category === 'friends' && !FO.flags.likeness)) continue;
    try {
      const f = frame(def, {def, unit:null, tick:12, time:.5, variant:0, face:1, team:0,
        walk:0, stride:0, gait:0, swing:0, hit:0, aimY:0, breath:0});
      const z = def.r * 2.3 / f.master;
      const w = (f.w - 2) * z, h = (f.h - 2) * z;
      check(Math.abs(w / width - 1) < .14 && Math.abs(h / height - 1) < .14,
        'check field proportions ' + Math.round(w) + 'x' + Math.round(h));
      if (id.startsWith('ogre_')) check(f.soles.length >= 4, 'planted feet merged');
    } catch (e) { failures.push(id + ': ' + e.message); }
  }
  // Lab defaults omit riders. Give a mounted knight and an infantryman
  // the very same animation state, then unseat the rider mid-frame.
  const coherence = FO.flags.coherence;
  try {
    FO.flags.coherence = true;
    for (const id of ['knight','knight_paladin','knight_templar','knight_warden']) {
      const def = FO.units[id];
      if (!def) continue;
      const pose = { def, tick: 42, time: 1.75, walk: 0, gait: 0, stride: 0, variant: 0,
        swing: .45, hit: 0, aimY: 0, breath: 0, face: 1, team: 0 };
      const unit = {def, ts: {}, team: 0};
      const draw = () => frame(def, {...pose, unit});
      const foot = draw();
      unit.riding = {};
      const seated = draw();
      check(seated !== foot && seated.top > foot.top, id + ': missing seated pose');
      unit.thrown = true;
      check(draw() === foot, id + ': retained saddle after being thrown');
    }
  } catch (e) { failures.push(e.message); }
  finally { FO.flags.coherence = coherence; }
} else if ([...registry.values()].some(art => art.finished)) {
  failures.push('finished art escaped its feature flag');
}
if (before !== state()) failures.push('drawing changed simulator state');
for (const failure of failures) console.error('FAIL ' + failure);
console.log(count + '/' + FO.unitList.length + ' fighters passed, ' + frames + ' frames, ' + failures.length + ' failed');
process.exitCode = failures.length ? 1 : 0;
