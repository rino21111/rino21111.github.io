/* =====================================================================
   BANNERFOLK · screen effects
   The battlefield is still drawn on the 2D canvas. When there is something
   to show, this takes that finished picture and redraws it through a WebGL
   shader that bends and lights it:
     shockwaves   a ring that pushes the picture outwards (explosions, slams)
     heat         haze and a warm glow over burning tiles and lava
     the Void     the world swirls and drains of colour round its edge
   Nothing here touches the simulation. Without WebGL, on a software
   renderer, or with "reduce motion" set, the plain canvas shows instead.
     FO.glfx.shock(x, y, radius, strength)   start a shockwave
     FO.emit('shock', x, y, radius, strength) the same, from anywhere
   ===================================================================== */
(function () {
'use strict';
const FO = window.FO, world = FO.world, T = FO.TILE;
let W = FO.W, H = FO.H, TC = world.TC, TR = world.TR;            // the field can change size (world.resize)
FO.on('field', () => { W = FO.W; H = FO.H; TC = world.TC; TR = world.TR; });
const MAXW = 8, MAXV = 3, MAXL = 6;

const VS = 'attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';
const FS = `
precision highp float;
uniform sampler2D u_scene, u_mask;   // the drawn frame; per tile: g heat
uniform vec2 u_res, u_cam, u_field;
uniform float u_k, u_time;           // device pixels per world unit; seconds
uniform vec4 u_wave[${MAXW}];        // x, y, radius, strength
uniform vec4 u_void[${MAXV}];        // x, y, radius, on
uniform vec4 u_light[${MAXL}];       // x, y, radius, strength: a burst of coloured light (FO.glfx.light)
uniform vec3 u_lcol[${MAXL}];
uniform vec4 u_flash;                // rgb, how much: the whole picture flashes
uniform float u_ab;                  // the colours pull apart for a moment after a great blow
float heatAt(vec2 w) { return texture2D(u_mask, w / u_field).g; }
void main() {
  vec2 frag = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec2 w = frag / u_k + u_cam;                       // where this pixel is in the world
  vec2 off = vec2(0.0);                              // how far away (world units) to take its colour from
  float light = 0.0, dark = 0.0;

  for (int i = 0; i < ${MAXW}; i++) {
    vec4 s = u_wave[i];
    if (s.w > 0.0) {
      vec2 d = w - s.xy; float L = length(d) + 0.001;
      float b = (L - s.z) / (5.0 + s.z * 0.06);
      float a = exp(-b * b) * s.w;
      off -= d / L * a * 6.0;
      light += a * 0.1;
    }
  }

  vec2 muv = w / u_field;
  float inside = step(0.0, muv.x) * step(muv.x, 1.0) * step(0.0, muv.y) * step(muv.y, 1.0);
  vec4 m = texture2D(u_mask, muv) * inside;
  float haze = max(m.g, heatAt(w + vec2(0.0, 18.0)) * 0.85 * inside);          // heat rises: haze sits above the fire
  off += haze * vec2(sin(w.y * 0.42 + u_time * 8.0) + sin(w.y * 0.17 - u_time * 5.0), 0.35 * cos(w.x * 0.3 + u_time * 6.0)) * 1.1;

  for (int i = 0; i < ${MAXV}; i++) {
    vec4 v = u_void[i];
    if (v.w > 0.0) {
      vec2 d = w - v.xy; float L = length(d) + 0.001;
      float t = clamp(1.0 - L / (v.z * 1.6), 0.0, 1.0);
      float q = smoothstep(0.0, 0.4, t) * (1.0 - smoothstep(0.55, 0.85, t));   // strongest round the rim, nothing at its heart
      float ang = q * (0.34 + 0.12 * sin(u_time * 0.7));
      float cs = cos(ang), sn = sin(ang);
      vec2 r = vec2(d.x * cs - d.y * sn, d.x * sn + d.y * cs) * (1.0 + 0.15 * q);
      r += d / L * sin(L * 0.09 + u_time * 2.2) * q * 2.5;
      off += r - d;
      dark = max(dark, q * 0.7);
    }
  }

  vec2 uv = (frag + off * u_k) / u_res;
  vec4 c = texture2D(u_scene, uv);
  if (u_ab > 0.0) { vec2 dir = (uv - 0.5) * u_ab; c.r = texture2D(u_scene, uv + dir).r; c.b = texture2D(u_scene, uv - dir).b; }
  vec3 rgb = c.rgb;
  vec3 lit = vec3(0.0);
  for (int i = 0; i < ${MAXL}; i++) {
    vec4 l = u_light[i];
    if (l.w > 0.0) { float d = length(w - l.xy) / l.z; lit += u_lcol[i] * l.w * (1.0 - smoothstep(0.0, 1.5, d)) / (1.0 + d * d * 5.0); }
  }
  rgb += lit * (0.1 + rgb * 0.55) * c.a;
  float glow = (m.g + (heatAt(w + vec2(20.0, 0.0)) + heatAt(w - vec2(20.0, 0.0)) + heatAt(w + vec2(0.0, 20.0)) + heatAt(w - vec2(0.0, 20.0))) * inside) / 5.0;
  rgb += vec3(1.0, 0.5, 0.12) * glow * (0.2 + 0.05 * sin(u_time * 12.0 + w.x * 0.07)) * c.a;
  rgb += light * c.a;
  rgb = mix(rgb, vec3(dot(rgb, vec3(0.3, 0.59, 0.11))) * 0.6, dark);
  rgb = mix(rgb, u_flash.rgb, u_flash.a * c.a);
  gl_FragColor = vec4(rgb, c.a);
}`;

const G = FO.glfx = { force: !!window.__forceGL, off: false, active: false, waves: [], lights: [], fl: null, ab: 0 };
let gl = null, canvas = null, loc = null, sceneTex = null, maskTex = null, dead = false, shown = false, last = 0;
let mask = new Uint8Array(TC * TR * 4), base = new Uint8Array(TC * TR * 4);
const waveBuf = new Float32Array(MAXW * 4), voidBuf = new Float32Array(MAXV * 4), lightBuf = new Float32Array(MAXL * 4), lcolBuf = new Float32Array(MAXL * 3);
let baseVer = -1, ambient = false;
FO.on('field', () => { mask = new Uint8Array(TC * TR * 4); base = new Uint8Array(TC * TR * 4); baseVer = -1; if (gl && loc) gl.uniform2f(loc.u_field, W, H); });
const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');

function init(stage) {
  canvas = document.createElement('canvas');
  canvas.id = 'fxstage'; canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:none;pointer-events:none';
  stage.insertAdjacentElement('afterend', canvas);
  const o = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' };
  gl = canvas.getContext('webgl', o) || canvas.getContext('experimental-webgl', o);
  if (!gl) return false;
  if (!G.force) {                                   // a software renderer would run this shader on the processor: not worth it
    const ext = gl.getExtension('WEBGL_debug_renderer_info'), name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return false;
  }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let p;
  try {
    p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  } catch (e) { if (window.console) console.warn('Screen effects are off:', e.message); return false; }
  gl.useProgram(p);
  loc = {}; for (const n of ['u_scene', 'u_mask', 'u_res', 'u_cam', 'u_field', 'u_k', 'u_time', 'u_wave', 'u_void', 'u_light', 'u_lcol', 'u_flash', 'u_ab']) loc[n] = gl.getUniformLocation(p, n);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const tex = unit => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    // Distort whole pixels. Only the field's heat mask needs interpolation.
    const filter = FO.fine && unit === 0 ? gl.NEAREST : gl.LINEAR;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  sceneTex = tex(0); maskTex = tex(1);
  gl.uniform1i(loc.u_scene, 0); gl.uniform1i(loc.u_mask, 1); gl.uniform2f(loc.u_field, W, H);
  gl.disable(gl.BLEND);
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; show(false, stage); });
  return true;
}

function show(on, stage) {
  if (on === shown) return;
  shown = on; G.active = on;
  if (canvas) canvas.style.display = on ? 'block' : 'none';
  stage.style.opacity = on ? '0' : '';              // still there for the pointer, just not seen
}

// Where the lava is. Rebuilt when the map changes; fire is added every frame.
function rebuildBase() {
  baseVer = world.tileVersion; ambient = false;
  const lava = FO.terrainById.lava ? FO.terrainById.lava.index : -1, tiles = world.tiles;
  for (let i = 0, j = 0; i < tiles.length; i++, j += 4) {
    const hot = tiles[i] === lava;
    base[j] = 0; base[j + 1] = hot ? 150 : 0; base[j + 2] = 0; base[j + 3] = 255;
    if (hot) ambient = true;
  }
}

G.shock = function (x, y, radius, strength) {
  if (G.waves.length >= MAXW) G.waves.shift();
  const life = 0.38 + Math.min(0.3, radius / 600);
  G.waves.push({ x, y, R: radius, s: strength == null ? 1 : strength, life, max: life });
};
FO.on('boom', (x, y, R, look) => { if (look !== 'heal') G.shock(x, y, R * 1.9, Math.min(1.3, 0.55 + R / 120)); });
FO.on('shock', (x, y, R, s) => G.shock(x, y, R, s));
// A burst of coloured light that falls on everything near it; a flash of the whole picture; a kick that splits the colours.
G.light = function (x, y, radius, rgb, strength, life) {
  if (G.lights.length >= MAXL) G.lights.shift();
  life = life || 0.35; G.lights.push({ x, y, R: radius, rgb, s: strength == null ? 1 : strength, life, max: life });
};
G.flash = function (rgb, amount, life) { life = life || 0.22; if (!G.fl || amount >= G.fl.a * (G.fl.life / G.fl.max)) G.fl = { rgb, a: Math.min(0.3, amount), life, max: life }; };
G.kick = function (amount) { G.ab = Math.min(0.006, Math.max(G.ab, amount)); };
let lastBattle = 0;
function clearEffects() {
  G.waves.length = 0; G.lights.length = 0; G.fl = null; G.ab = 0; lastBattle = 0;
}
FO.on('start', clearEffects);
FO.on('reset', clearEffects);

/* Called once a frame, after FO.render has drawn the 2D canvas. */
G.frame = function (view) {
  const stage = view.ctx.canvas, now = performance.now() / 1000;
  const simClock = FO.fine && (world.mode === 'running' || world.mode === 'paused');
  // A paused single step advances light and distortion by the same tick.
  const dt = simClock ? Math.max(0, world.time - lastBattle) :
    Math.min(0.1, now - (last || now)) * (world.mode === 'paused' ? 0 : world.mode === 'running' ? FO.ui.speed : 1);
  last = now; lastBattle = world.time;
  for (let i = G.waves.length - 1; i >= 0; i--) { const w = G.waves[i]; w.life -= dt; if (w.life <= 0) G.waves.splice(i, 1); }
  for (let i = G.lights.length - 1; i >= 0; i--) { const w = G.lights[i]; w.life -= dt; if (w.life <= 0) G.lights.splice(i, 1); }
  if (G.fl && (G.fl.life -= dt) <= 0) G.fl = null;
  if (G.ab > 0) G.ab = Math.max(0, G.ab - dt * 0.03);
  if (dead || G.off || (calm && calm.matches && !G.force)) return show(false, stage);
  if (baseVer !== world.tileVersion) rebuildBase();
  let nv = 0;
  for (let i = 0; i < world.units.length && nv < MAXV; i++) {
    const u = world.units[i], v = u.alive && u.def._void;
    if (v) { voidBuf[nv * 4] = u.x; voidBuf[nv * 4 + 1] = u.y; voidBuf[nv * 4 + 2] = v; voidBuf[nv * 4 + 3] = 1; nv++; }
  }
  const burning = world.burning;
  if (!G.waves.length && !nv && !ambient && !(burning && burning.size) && !G.lights.length && !G.fl && !(G.ab > 0.0005)) return show(false, stage);
  if (!gl && !init(stage)) { dead = true; return show(false, stage); }

  if (canvas.width !== stage.width || canvas.height !== stage.height) { canvas.width = stage.width; canvas.height = stage.height; }
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.activeTexture(gl.TEXTURE0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, stage);
  mask.set(base);
  if (burning && burning.size) for (const i of burning) mask[i * 4 + 1] = Math.max(mask[i * 4 + 1], Math.round(255 * Math.min(1, world.fire[i] / 1.2)));
  gl.activeTexture(gl.TEXTURE1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TC, TR, 0, gl.RGBA, gl.UNSIGNED_BYTE, mask);

  // Reserve the strongest highlights for the actual contact art. Keep a
  // whole volley from smearing or whitening the entire front line.
  const gain = FO.fine ? .67 - .34 * FO.fine.vfx.load : 1;
  waveBuf.fill(0);
  for (let i = 0; i < G.waves.length; i++) {
    const w = G.waves[i], k = 1 - w.life / w.max, e = 1 - (1 - k) * (1 - k);
    waveBuf[i * 4] = w.x; waveBuf[i * 4 + 1] = w.y; waveBuf[i * 4 + 2] = w.R * (0.15 + 0.85 * e); waveBuf[i * 4 + 3] = gain * w.s * Math.pow(1 - k, 1.4);
  }
  for (let i = nv * 4; i < voidBuf.length; i++) voidBuf[i] = 0;
  const cam = view.cam, dpr = view.dpr;
  gl.uniform2f(loc.u_res, canvas.width, canvas.height);
  gl.uniform2f(loc.u_cam, cam.x, cam.y);
  gl.uniform1f(loc.u_k, cam.z * dpr);
  gl.uniform1f(loc.u_time, (simClock ? world.time : now) % 1000);
  lightBuf.fill(0);
  for (let i = 0; i < G.lights.length; i++) { const l = G.lights[i], k = l.life / l.max; lightBuf[i * 4] = l.x; lightBuf[i * 4 + 1] = l.y; lightBuf[i * 4 + 2] = l.R; lightBuf[i * 4 + 3] = gain * l.s * k * k; lcolBuf[i * 3] = l.rgb[0]; lcolBuf[i * 3 + 1] = l.rgb[1]; lcolBuf[i * 3 + 2] = l.rgb[2]; }
  gl.uniform4fv(loc.u_light, lightBuf); gl.uniform3fv(loc.u_lcol, lcolBuf);
  const fl = G.fl; if (fl) gl.uniform4f(loc.u_flash, fl.rgb[0], fl.rgb[1], fl.rgb[2], gain * gain * fl.a * Math.pow(fl.life / fl.max, 1.5)); else gl.uniform4f(loc.u_flash, 0, 0, 0, 0);
  gl.uniform1f(loc.u_ab, G.ab > 0.0005 ? G.ab * gain * gain : 0);
  gl.uniform4fv(loc.u_wave, waveBuf); gl.uniform4fv(loc.u_void, voidBuf);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  show(true, stage);
};
})();
