/* =====================================================================
   BANNERFOLK · unit art
   Hand-drawn SVGs that replace a unit's emoji. Keyed by unit id.
     body    the character, drawn facing RIGHT in a 100 × 100 box.
             The unit's hit circle is the middle ~86 of that box; leave
             the feet off (the game draws and animates them) and end the
             body around y = 90.
     weapon  optional, drawn pointing UP in a 100 × 100 box with the
             hand at (50, 62). The game swings it on every attack.
   Team colour is NOT part of the art: it shows in the ground shadow.
   Units without an entry here keep their emoji.
   ===================================================================== */
(function () {
'use strict';
// ---------------------------------------------------------------------------------------------------------------
// Polish. Every sprite is lit from the top-left: each sizeable filled shape gets a darker band along its lower-right
// edge (the shape, nudged up-left and clipped to itself, leaves a crescent of shade behind), drawn under its outline.
// Mark a shape no-shade="1" to keep it flat; very dark and see-through fills are left alone. fit (optional) shrinks
// a drawing that runs to the edge of its 100 x 100 box, which would otherwise be clipped.
// ---------------------------------------------------------------------------------------------------------------
const hexRgb = h => { h = h.slice(1); if (h.length === 3) h = h.replace(/./g, c => c + c); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const rgbHex = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mixHex = (a, b, t) => { const x = hexRgb(a), y = hexRgb(b); return rgbHex(x.map((v, i) => v + (y[i] - v) * t)); };
const lumOf = h => { const [r, g, b] = hexRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
// shade colour: darker, and a little cooler, so it reads as shadow rather than dirt
const shadeOf = h => { const l = lumOf(h); return mixHex(mixHex(h, '#2a2440', l > 0.75 ? 0.17 : 0.24), h, 0.08); };
const attr = (a, k) => { const m = new RegExp('\\s' + k + '="([^"]*)"').exec(a); return m ? m[1] : null; };
// rough size (the smaller side of the bounding box) of a path, circle, ellipse or rect
function sizeOf(tag, a) {
  if (tag === 'circle') return 2 * +attr(a, 'r');
  if (tag === 'ellipse') return 2 * Math.min(+attr(a, 'rx'), +attr(a, 'ry'));
  if (tag === 'rect') return Math.min(+attr(a, 'width'), +attr(a, 'height'));
  const d = attr(a, 'd'); if (!d) return 0;
  const tok = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) || [];
  const N = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 };
  let x = 0, y = 0, cmd = 'M', x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, i = 0;
  const see = () => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) { cmd = tok[i++]; if (/z/i.test(cmd)) continue; }
    const U = cmd.toUpperCase(), n = N[U], rel = cmd !== U, v = tok.slice(i, i + n).map(Number); i += n;
    if (v.length < n || n === 0) break;
    if (U === 'H') x = (rel ? x : 0) + v[0];
    else if (U === 'V') y = (rel ? y : 0) + v[0];
    else {
      for (let k = 0; k + 1 < n; k += 2) { if (U === 'A' && k < 5) continue; const px = (rel ? x : 0) + v[k], py = (rel ? y : 0) + v[k + 1]; const ox = x, oy = y; x = px; y = py; see(); if (k + 2 < n) { x = ox; y = oy; } }
    }
    see();
  }
  return x1 > x0 ? Math.min(x1 - x0, y1 - y0) : 0;
}
let CLIP = 0;
function polish(inner) {
  return inner.replace(/<(path|circle|ellipse|rect)\b([^>]*?)\/>/g, (m, tag, a) => {
    const fill = attr(a, 'fill');
    if (!fill || fill[0] !== '#' || attr(a, 'stroke') === 'none' || /opacity|no-shade/.test(a)) return m;
    const sz = sizeOf(tag, a);
    if (sz < 12 || lumOf(fill) < 0.13) return m;
    const k = Math.max(1.6, Math.min(5.5, sz * 0.085)), id = 'sh' + (CLIP++);
    const bare = a.replace(/\s(fill|stroke|stroke-width|no-shade)="[^"]*"/g, '');
    return `<clipPath id="${id}"><${tag}${bare}/></clipPath><${tag}${bare} fill="${shadeOf(fill)}" stroke="none"/>` +
      `<g clip-path="url(#${id})"><g transform="translate(${(-k).toFixed(1)} ${(-k * 1.15).toFixed(1)})"><${tag}${bare} fill="${fill}" stroke="none"/></g></g>` +
      `<${tag}${a.replace(/\sfill="[^"]*"/, ' fill="none"')}/>`;
  });
}
const svg = (inner, o) => {
  const f = o && o.fit, body = polish(inner), g = f ? `<g transform="translate(50 50) scale(${f}) translate(-50 -50)">${body}</g>` : body;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200"><g stroke="#1c1d22" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${g}</g></svg>`;
};
// a pair of eyes, each with a small catchlight up and to the left. While SHUT is set they come out closed instead:
// every sprite is built twice, and the second build is its blink frame.
let SHUT = false;
const eye = (x, y, r) => SHUT
  ? `<path d="M${(x - r).toFixed(1)} ${y} Q${x} ${(y + r * 0.9).toFixed(1)} ${(x + r).toFixed(1)} ${y}" fill="none" stroke="#1c1d22" stroke-width="${Math.max(2, r * 0.6).toFixed(1)}"/>`
  : `<circle cx="${x}" cy="${y}" r="${r}" fill="#1c1d22" stroke="none"/><circle cx="${(x - r * 0.32).toFixed(1)}" cy="${(y - r * 0.36).toFixed(1)}" r="${(r * 0.34).toFixed(1)}" fill="#ffffff" stroke="none"/>`;
// an eyelid for eyes drawn by hand (slit pupils, big whites): nothing normally, a closed lid in the blink frame
const lid = (x, y, rx, ry, color) => !SHUT ? '' : `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" stroke-width="2.5" no-shade="1"/><path d="M${x - rx * 0.75} ${y + ry * 0.15} Q${x} ${y + ry * 0.75} ${x + rx * 0.75} ${y + ry * 0.15}" fill="none" stroke-width="2"/>`;
const eyes = (x, y, gap, r) => eye(x, y, r || 4) + eye(x + gap, y, r || 4);
// a soft highlight where the light (top-left) catches something shiny
const gloss = (x, y, rx, ry, rot, a) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot || -35} ${x} ${y})" fill="#ffffff" stroke="none" opacity="${a || 0.45}"/>`;

const INK = '#1c1d22', SKIN = '#f2c9a0';
const BODY = 'M22 60 C22 44 34 36 52 36 C70 36 80 44 80 60 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z';
const CLOTH = 'M22 70 C36 76 66 76 80 70 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z';
const TALL = 'M20 60 C20 36 34 22 51 22 C68 22 82 36 82 60 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z';
const HOOD = 'M20 62 C20 30 34 8 54 6 C50 14 80 30 80 62 L80 78 C80 88 70 91 50 91 C30 91 20 88 20 78 Z';
const person = (skin, cloth) => `<path d="${BODY}" fill="${skin}"/><path d="${CLOTH}" fill="${cloth}"/>`;
const line = (d, color, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 5}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
const smile = (x, y, w) => `<path d="M${x} ${y} Q${x + w / 2} ${y + 5} ${x + w} ${y}" fill="none" stroke-width="3"/>`;
// A wizard, in any colours: the robe and hat, the hat's trim and stars, and the orb on the staff. One drawing for the whole drawer of them.
const wizArt = (robe, trim, orb) => ({
    body: svg(`
      <path d="M22 62 C22 48 34 40 51 40 C68 40 80 48 80 62 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="${robe}"/>
      <path d="M32 52 C32 44 42 40 53 40 C66 40 76 44 76 54 C76 60 70 62 54 62 C40 62 32 60 32 52 Z" fill="#f2c9a0"/>
      <path d="M34 58 C38 60 44 60 48 58 C52 62 60 62 64 58 C68 60 72 60 76 56 C78 74 68 88 56 88 C44 88 32 76 34 58 Z" fill="#f4f1e6"/>
      ${eyes(51, 51, 15, 3.6)}
      <path d="M10 42 C28 48 76 48 92 42 C86 36 78 34 72 34 C66 18 60 4 40 2 C46 8 40 22 30 34 C22 34 14 36 10 42 Z" fill="${robe}"/>
      <path d="M30 34 C44 38 60 38 72 34" fill="none" stroke="${trim}" stroke-width="5"/>
      <path d="M52 14 L54.5 19 L60 19.5 L56 23 L57.5 28.5 L52 25.5 L46.5 28.5 L48 23 L44 19.5 L49.5 19 Z" fill="${trim}" stroke-width="2"/>
      <g stroke="none" fill="${trim}"><circle cx="40" cy="27" r="1.6"/><circle cx="62" cy="29" r="1.4"/><circle cx="48" cy="9" r="1.3"/></g>
      <path d="M44 72 V80 M54 76 V85 M64 72 V80" fill="none" stroke="#cfcabb" stroke-width="2.2"/>`, { fit: 0.966 }),
    weapon: svg(`
      <path d="M50 94 V26" fill="none" stroke="#1c1d22" stroke-width="9"/>
      <path d="M50 94 V26" fill="none" stroke="#8a5a36" stroke-width="4.5"/>
      <circle cx="50" cy="16" r="12" fill="${orb}"/>
      <circle cx="46" cy="12" r="3.5" fill="#ffffff" stroke="none"/>`),
});

// A forehead. The basic body stops low, so anyone with a high hairline needs this under the hair or the ground shows through.
const dome = y => `<path d="M27 52 C27 ${y + 9} 38 ${y} 52 ${y} C66 ${y} 76 ${y + 9} 76 52 Z" fill="${SKIN}" stroke="none"/>`;
// Sierra looks the same in both her lives from the neck up: hair parted in the middle and pulled back, a long braid
// over one shoulder, clear glasses.
const SIERRA_BRAID = `<path d="M21 57 C16 67 18 81 25 90 C31 83 32 67 29 57 Z" fill="#6b4a35"/>
      <path d="M19.5 66 L25 71 L30.5 66 M20 75 L25 80 L30 75" fill="none" stroke="#4a3122" stroke-width="2.2"/>
      <path d="M21.5 85.5 H28.5" fill="none" stroke="#d9606a" stroke-width="3"/>`;
const SIERRA_HEAD = () => `${dome(21)}
      <path d="M19 58 C14 28 33 12 51 12 C69 12 88 28 83 58 L77 56 C77 46 74 38 67 33 C62 30 56 28 51 27 C46 28 40 30 35 33 C28 38 26 46 26 56 Z" fill="#6b4a35"/>
      <path d="M51 13 V27 M40 17 C35 22 31 28 29 35 M62 17 C67 22 71 28 73 35" fill="none" stroke="#4a3122" stroke-width="2.2"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><circle cx="35" cy="63" r="4.5"/><circle cx="73" cy="63" r="4.5"/></g>
      <g fill="rgba(255,255,255,.3)" stroke="#9aa6c4" stroke-width="2"><rect x="36.5" y="46.5" width="16.5" height="15" rx="6.5"/><rect x="56" y="46.5" width="16.5" height="15" rx="6.5"/></g>
      <path d="M53 52.5 H56" fill="none" stroke="#9aa6c4" stroke-width="2"/>
      ${eyes(45, 54, 19, 3.4)}
      <path d="M43 64.5 Q54.5 78 66 64.5 Z" fill="#ffffff" stroke-width="2.6"/>`;

// A curly outline: n little bumps round an oval.
const fluff = (cx, cy, rx, ry, n) => {
  const r = ((rx + ry) / 2 * 3.5 / n).toFixed(1);
  let d = '';
  for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, x = (cx + Math.cos(a) * rx).toFixed(1), y = (cy + Math.sin(a) * ry).toFixed(1); d += i ? `A${r} ${r} 0 0 1 ${x} ${y} ` : `M${x} ${y} `; }
  return d + 'Z';
};

const build = () => ({
  peasant: {
    body: svg(`
      <path d="M22 60 C22 44 34 36 52 36 C70 36 80 44 80 60 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#f2c9a0"/>
      <path d="M22 70 C36 76 66 76 80 70 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#5b8fd6"/>
      <path d="M40 73 V90 M62 73 V90" fill="none" stroke-width="3"/>
      <path d="M8 40 C24 46 78 46 94 40 C90 34 80 32 74 32 C72 16 62 10 51 10 C40 10 30 16 28 32 C22 32 12 34 8 40 Z" fill="#f0cf6b"/>
      ${line('M29 31 C41 35.5 61 35.5 73 31', '#c8453a', 3)}
      <path d="M38 16 L40 22 M58 13 L57 19 M66 20 L64 25" fill="none" stroke="#c9a84a" stroke-width="2"/>
      <g stroke-width="2" fill="#f2c14e"><circle cx="40" cy="77" r="2.6"/><circle cx="62" cy="77" r="2.6"/></g>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="62" rx="4.5" ry="2.8"/><ellipse cx="74" cy="61" rx="4" ry="2.8"/></g>
      ${eyes(50, 54, 16)}
      <path d="M52 63 Q59 68 66 63" fill="none" stroke-width="3"/>
      <path d="M74 52 L92 46" fill="none" stroke="#c98a3c" stroke-width="3"/>`),
    weapon: svg(`
      <path d="M50 92 V30" fill="none" stroke="#9a6a3a" stroke-width="6"/>
      <path d="M50 92 V30" fill="none" stroke-width="0"/>
      <path d="M32 6 V26 Q32 34 50 34 Q68 34 68 26 V6 M50 6 V34" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M32 6 V26 Q32 34 50 34 Q68 34 68 26 V6 M50 6 V34" fill="none" stroke="#c9ced8" stroke-width="3.5"/>`),
  },

  knight: {
    body: svg(`
      <path d="M48 16 C36 -2 66 -4 76 10 C68 10 60 14 56 20 Z" fill="#e2574c"/>
      <path d="M18 56 C18 30 32 14 50 14 C68 14 82 30 82 56 L82 78 C82 88 72 91 50 91 C28 91 18 88 18 78 Z" fill="#c9ced8"/>
      <path d="M26 54 C26 36 36 24 48 21" fill="none" stroke="#ffffff" stroke-width="4" opacity=".7"/>
      <path d="M34 42 H82 V58 H34 Q30 50 34 42 Z" fill="#2a2c36"/>
      <g stroke="none" fill="#ffffff"><circle cx="54" cy="50" r="4.5"/><circle cx="70" cy="50" r="4.5"/></g>
      <g stroke="none" fill="#9fd6f2"><circle cx="55" cy="51" r="2"/><circle cx="71" cy="51" r="2"/></g>
      <path d="M56 61 V66 M63 61.5 V66.5 M70 61 V66" fill="none" stroke-width="2.2"/>
      ${line('M18 68 C36 74 64 74 82 68', '#f2c14e', 2.5)}
      <path d="M52 15 V40" fill="none" stroke="#8d93a3" stroke-width="2.5"/>
      <g stroke="none" fill="#1c1d22"><circle cx="30" cy="80" r="2.4"/><circle cx="50" cy="83" r="2.4"/><circle cx="70" cy="80" r="2.4"/></g>
      ${lid(54, 50, 4.6, 4.6, '#2a2c36')}${lid(70, 50, 4.6, 4.6, '#2a2c36')}`, { fit: 0.943 }),
    weapon: svg(`
      <path d="M44 58 V14 L50 4 L56 14 V58 Z" fill="#e6e9f0"/>
      <path d="M50 12 V56" fill="none" stroke-width="2" opacity=".35"/>
      <path d="M32 58 H68 V66 H32 Z" fill="#f2c14e"/>
      <path d="M46 66 H54 V84 H46 Z" fill="#8a5a36"/>
      <circle cx="50" cy="89" r="6" fill="#f2c14e"/>`),
  },

  archer: {
    body: svg(`
      <path d="M20 62 C20 30 34 8 54 6 C50 14 80 30 80 62 L80 78 C80 88 70 91 50 91 C30 91 20 88 20 78 Z" fill="#4f9a5b"/>
      <path d="M32 58 C32 44 42 36 55 36 C68 36 76 44 76 58 C76 68 68 74 55 74 C42 74 32 68 32 58 Z" fill="#f2c9a0"/>
      ${eyes(52, 55, 15)}
      <path d="M53 65 Q59 69 65 65" fill="none" stroke-width="3"/>
      <path d="M20 74 C36 80 64 80 80 74" fill="none" stroke-width="3"/>
      <circle cx="54" cy="80" r="3.6" fill="#f2c14e" stroke-width="2.2"/>
      <path d="M28 70 C26 50 34 34 46 26" fill="none" stroke="#3b7a45" stroke-width="2.5"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="42" cy="62" rx="4" ry="2.6"/><ellipse cx="71" cy="62" rx="3.5" ry="2.6"/></g>
      <path d="M54 6 C60 2 66 4 68 10" fill="none" stroke-width="3"/>
      <path d="M12 48 L24 40 L24 66 L12 60 Z" fill="#9a6a3a"/>
      <path d="M14 44 L10 34 M19 41 L17 31" fill="none" stroke="#e2574c" stroke-width="3"/>`),
    weapon: svg(`
      <path d="M40 8 C74 24 74 80 40 96" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M40 8 C74 24 74 80 40 96" fill="none" stroke="#b9793d" stroke-width="5"/>
      <path d="M40 8 V96" fill="none" stroke="#f4f1e6" stroke-width="2"/>`),
  },

  wizard: wizArt('#6d4bc4', '#f2c14e', '#7fe0ff'),
  firewizard: wizArt('#c8452e', '#ffd34d', '#ff8a2a'),
  waterwizard: wizArt('#2f7fc4', '#bfe6ff', '#3aa7f0'),
  airwizard: wizArt('#9cc7e6', '#ffffff', '#f4fbff'),


  gorilla: {
    body: svg(`      <path d="M27 38 C12 40 5 56 7 76 C8 86 14 91 22 90 C30 89 32 82 30 74 C28 62 32 52 37 46 Z" fill="#3d3f4b"/>
      <path d="M73 38 C88 40 95 56 93 76 C92 86 86 91 78 90 C70 89 68 82 70 74 C72 62 68 52 63 46 Z" fill="#3d3f4b"/>
      <path d="M13 83 V88 M18 84 V90 M23 84 V89 M77 84 V89 M82 84 V90 M87 83 V88" fill="none" stroke="#6b6e7b" stroke-width="2.2"/>
      <path d="M24 62 C24 44 36 36 50 36 C64 36 76 44 76 62 L76 78 C76 88 66 91 50 91 C34 91 24 88 24 78 Z" fill="#4a4d59"/>
      <path d="M35 60 C35 52 44 50 50 54 C56 50 65 52 65 60 C65 70 58 76 50 76 C42 76 35 70 35 60 Z" fill="#8d909c" stroke-width="3"/>
      <path d="M50 54 V75 M41 68 Q45 70 49 68 M51 68 Q55 70 59 68" fill="none" stroke-width="2.2" opacity=".55"/>
      <circle cx="31" cy="30" r="5.5" fill="#3d3f4b" stroke-width="3"/><circle cx="73" cy="30" r="5.5" fill="#3d3f4b" stroke-width="3"/>
      <path d="M31 34 C29 18 39 7 52 5 C65 7 75 18 73 34 C73 44 64 50 52 50 C40 50 31 44 31 34 Z" fill="#4a4d59"/>
      <path d="M37 35 C36 25 45 23 53 25 C61 23 70 25 69 35 C71 42 63 47 53 47 C43 47 35 42 37 35 Z" fill="#8d909c" stroke-width="3"/>
      <path d="M37 29 C43 23 50 25 53 28 C56 25 63 23 69 29" fill="none" stroke-width="5.5"/>
      ${eyes(46, 33.5, 14, 3)}
      <g stroke="none" fill="#1c1d22"><ellipse cx="50.5" cy="39" rx="1.8" ry="2.4"/><ellipse cx="56" cy="39" rx="1.8" ry="2.4"/></g>
      <path d="M46 43.5 Q53 46 60 43.5" fill="none" stroke-width="2.6"/>
      <path d="M22 44 C24 40 28 38 32 38" fill="none" stroke="#b9bcc8" stroke-width="3" opacity=".6"/>
      ${gloss(42, 13, 6, 3, -30, 0.25)}`),

  },

  mouse: {
    body: svg(`      <path d="M18 78 C5 80 3 63 12 59 C18 57 21 63 16 65" fill="none" stroke-width="8"/>
      <path d="M18 78 C5 80 3 63 12 59 C18 57 21 63 16 65" fill="none" stroke="#f08a9b" stroke-width="3.5"/>
      <circle cx="42" cy="31" r="15" fill="#979ba8"/><circle cx="42" cy="31" r="8" fill="#e9a3b0" stroke="none"/>
      <path d="M14 68 C14 51 30 43 48 43 C64 43 78 49 89 60 C95 65 94 71 88 73 C84 85 68 90 48 90 C28 90 14 84 14 68 Z" fill="#a9adb9"/>
      <circle cx="64" cy="29" r="16" fill="#a9adb9"/><circle cx="64" cy="29" r="9" fill="#f4b6c0" stroke="none"/>
      <path d="M50 44 C54 40 74 40 80 50 C70 48 58 50 50 54 Z" fill="#a9adb9" stroke="none"/>
      <path d="M34 80 C42 88 64 88 74 80 C70 90 40 91 34 80 Z" fill="#e9eaf0" stroke="none"/>
      ${eye(72, 58, 4.2)}
      <ellipse cx="62" cy="68" rx="5" ry="3" fill="#f4a3b6" stroke="none" opacity=".6"/>
      <circle cx="91" cy="66" r="4" fill="#f08a9b" stroke-width="2.5"/>
      <path d="M78 73 Q82 77 87 74" fill="none" stroke-width="2.4"/>
      <path d="M82 68 L96 76 M81 71 L92 83 M82 65 L97 66" fill="none" stroke-width="1.6"/>
      ${gloss(30, 54, 7, 3.5, -30, 0.35)}`),
  },

  sniper: {
    body: svg(`${person(SKIN, '#5f6f45')}
      <path d="M24 42 C24 22 36 14 52 14 C68 14 78 22 80 38 L96 40 C96 47 90 49 80 47 C60 51 40 49 24 45 Z" fill="#4c5a36"/>
      <g stroke="none" fill="#3a4628"><path d="M34 22 C40 18 46 22 44 28 C38 30 32 28 34 22 Z"/><path d="M58 18 C66 16 72 22 68 28 C62 28 56 24 58 18 Z"/><path d="M30 78 C36 76 40 80 38 85 C32 86 28 82 30 78 Z"/><path d="M58 80 C66 78 72 82 68 87 C62 88 56 84 58 80 Z"/></g>
      <path d="M24 44 C40 49 60 51 80 47" fill="none" stroke-width="3"/>
      ${eye(66, 57, 4)}
      <path d="M44 57 H54 M54 67 H66" fill="none" stroke-width="3"/>
      <path d="M60 62 L72 63" fill="none" stroke="#3a4628" stroke-width="3" opacity=".8"/>
      <g stroke="none" fill="#8a6a50" opacity=".6"><circle cx="46" cy="66" r="1.1"/><circle cx="50" cy="69" r="1.1"/><circle cx="72" cy="68" r="1.1"/><circle cx="44" cy="70" r="1.1"/></g>`),
    weapon: svg(`
      <path d="M46 96 L44 66 H56 L54 96 Z" fill="#8a5a36"/>
      <path d="M46 66 V8 H54 V66 Z" fill="#3a3c47"/>
      <path d="M56 28 H66 V52 H56 Z" fill="#2a2c36"/>
      <circle cx="61" cy="28" r="5" fill="#7fe0ff"/>`),
  },

  ninja: {
    body: svg(`
      <path d="M22 50 L4 42 L10 54 L2 62 L22 60 Z" fill="#e2574c"/>
      <path d="${TALL}" fill="#2a2c36"/>
      <path d="M34 46 H82 V62 H34 Q30 54 34 46 Z" fill="${SKIN}"/>
      ${eyes(52, 55, 16, 3.6)}
      <path d="M44 48 L58 51 M78 48 L64 51" fill="none" stroke-width="3.5"/>
      ${line('M20 44 C40 40 62 40 82 44', '#e2574c', 4)}
      ${line('M21 76 C38 82 66 82 81 76', '#e2574c', 3.5)}
      <path d="M40 79 L36 90 M45 80 L44 90" fill="none" stroke="#e2574c" stroke-width="3"/>
      <path d="M36 66 C46 70 62 70 76 66" fill="none" stroke="#4a4c58" stroke-width="2.5"/>
      ${gloss(36, 26, 7, 3.5, -40, 0.25)}`, { fit: 0.966 }),
    weapon: svg(`
      <path d="M46 60 C44 36 48 16 58 4 C58 24 56 44 54 60 Z" fill="#e6e9f0"/>
      <path d="M40 60 H60 V66 H40 Z" fill="#f2c14e"/>
      <path d="M46 66 H54 V88 H46 Z" fill="#2a2c36"/>`),
  },

  viking: {
    body: svg(`${person(SKIN, '#8a5a36')}
      <path d="M26 30 C12 28 8 14 14 6 C18 16 24 20 32 22 Z" fill="#f4f1e6"/>
      <path d="M76 30 C90 28 94 14 88 6 C84 16 78 20 70 22 Z" fill="#f4f1e6"/>
      <path d="M24 44 C24 22 36 12 51 12 C66 12 80 22 80 44 Z" fill="#c9ced8"/>
      <path d="M24 44 H80 M52 12 V44" fill="none" stroke-width="3"/>
      <path d="M55 44 H61 V54 C60 57 56 57 55 54 Z" fill="#c9ced8" stroke-width="3"/>
      <g stroke="none" fill="#6f7584"><circle cx="32" cy="38" r="1.8"/><circle cx="42" cy="38" r="1.8"/><circle cx="64" cy="38" r="1.8"/><circle cx="73" cy="38" r="1.8"/></g>
      ${gloss(36, 24, 7, 3.5, -40, 0.5)}
      ${eyes(50, 52, 16, 3.6)}
      <path d="M32 58 C38 62 48 61 54 58 C60 61 70 62 80 58 C82 76 70 89 56 89 C42 89 30 76 32 58 Z" fill="#e08a3c"/>
      <path d="M48 72 V84 M62 72 V84" fill="none" stroke-width="2.5"/>
      <path d="M45 82 H51 M59 82 H65" fill="none" stroke="#f2c14e" stroke-width="3"/>`),
    weapon: svg(`
      ${line('M50 94 V16', '#8a5a36', 5)}
      <path d="M50 12 C70 4 84 18 82 38 C72 30 60 30 50 36 Z" fill="#c9ced8"/>
      <path d="M50 12 C34 8 26 18 28 30 C36 26 44 28 50 32 Z" fill="#c9ced8"/>`),
  },

  // Shield Bearer: a kettle hat and a pair of eyes over the top of a very large shield.
  shielder: {
    body: svg(`${person(SKIN, '#7b5a45')}
      <path d="M26 36 C26 18 38 9 52 9 C66 9 78 18 78 36 Z" fill="#c9ced8"/>
      <path d="M11 40 C11 35 19 33 26 33 H78 C85 33 93 35 93 40 C93 45 80 46 52 46 C24 46 11 45 11 40 Z" fill="#aeb4c2"/>
      <path d="M52 9 V33" fill="none" stroke="#8d93a3" stroke-width="2.5"/>
      ${gloss(38, 20, 7, 3.5, -40, 0.55)}
      <g stroke="none" fill="#6f7584"><circle cx="24" cy="39.5" r="1.7"/><circle cx="40" cy="40.5" r="1.7"/><circle cx="64" cy="40.5" r="1.7"/><circle cx="80" cy="39.5" r="1.7"/></g>
      <path d="M40 46.5 L51 48.5 M70 46.5 L59 48.5" fill="none" stroke-width="2.8"/>
      ${eyes(47, 52.5, 16, 3.6)}
      <path d="M39 58 H97 V75 C97 86 88 91 68 91 C48 91 39 86 39 75 Z" fill="#c9ced8"/>
      <path d="M45 63.5 H91 V75 C91 82 84 85.5 68 85.5 C52 85.5 45 82 45 75 Z" fill="#b9793d" stroke-width="2.4"/>
      <path d="M56.5 64 V84 M68 64 V85 M79.5 64 V84" fill="none" stroke="#8a5a36" stroke-width="2"/>
      <g stroke="none" fill="#6f7584"><circle cx="42.2" cy="61" r="1.4"/><circle cx="93.8" cy="61" r="1.4"/><circle cx="42.6" cy="78" r="1.4"/><circle cx="93.4" cy="78" r="1.4"/><circle cx="68" cy="88.3" r="1.4"/></g>
      <circle cx="68" cy="74" r="7" fill="#dfe3ec"/>
      ${gloss(66, 72, 2.8, 1.7, -35, 0.7)}`),
  },

  // Pikeman: quilted jacket, a morion with its brim swept up fore and aft, and a spear twice his height.
  pikeman: {
    body: svg(`${person(SKIN, '#d9a441')}
      <path d="M33 74 L41 90 M47 76 L55 91 M61 76 L69 90" fill="none" stroke="#b07f2a" stroke-width="2.2"/>
      <path d="M34 22 C40 0 64 0 70 22 C62 13 42 13 34 22 Z" fill="#e2574c"/>
      <path d="M10 44 C20 41 26 39 27 36 C27 20 38 12 52 12 C66 12 77 20 77 36 C78 39 84 41 94 44 C82 49 66 48 52 48 C38 48 22 49 10 44 Z" fill="#c9ced8"/>
      <path d="M27 36 C40 40.5 64 40.5 77 36" fill="none" stroke-width="3"/>
      ${gloss(38, 24, 7, 3.5, -40, 0.55)}
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="38" cy="63" rx="4.5" ry="2.8"/><ellipse cx="73" cy="62" rx="4" ry="2.8"/></g>
      ${eyes(49, 56, 16, 3.6)}
      <path d="M52 66 H63" fill="none" stroke-width="3"/>`),
    weapon: svg(`
      ${line('M50 97 V20', '#9a6a3a', 4)}
      <path d="M50 3 C57.5 10 57.5 17 54 23 H46 C42.5 17 42.5 10 50 3 Z" fill="#dfe3ec"/>
      <path d="M50 8 V21" fill="none" stroke-width="1.6" opacity=".35"/>
      <path d="M45.5 23 H54.5 V28 H45.5 Z" fill="#8d93a3" stroke-width="2.5"/>
      <path d="M53 30 L72 34.5 L53 40 Z" fill="#f4f1e6" stroke-width="2.5"/>`),
  },

  medic: {                         // the Healer (the id is kept so old battlefields still load)
    body: svg(`${person(SKIN, '#3f8f5a')}
      <path d="M24 48 C22 26 36 14 52 14 C68 14 82 26 80 48 C72 38 62 34 52 36 C42 36 32 40 24 48 Z" fill="#6b4a2e"/>
      <path d="M30 30 C34 10 70 10 74 30 C62 22 42 22 30 30 Z" fill="#f4f1e6"/>
      ${eyes(50, 54, 16)}
      ${smile(52, 63, 14)}
      <path d="M51 90 C44 84 44 76 51 72 C58 76 58 84 51 90 Z" fill="#bfe89a"/>
      <path d="M51 74 V88" fill="none" stroke-width="2"/>`),
    weapon: svg(`
      <path d="M50 94 V30" fill="none" stroke="#1c1d22" stroke-width="9"/>
      <path d="M50 94 V30" fill="none" stroke="#8a5a36" stroke-width="4.5"/>
      <path d="M50 30 C36 26 34 12 44 4 C46 12 54 12 56 4 C66 12 64 26 50 30 Z" fill="#6fd08c"/>
      <path d="M50 28 V10" fill="none" stroke-width="2.2"/>`),
  },


  bomber: {
    body: svg(`${person(SKIN, '#5a4636')}
      <path d="M24 46 C24 24 38 12 52 12 C66 12 80 24 80 46 C66 40 38 40 24 46 Z" fill="#3a3c47"/>
      <path d="M24 46 C38 40 66 40 80 46" fill="none" stroke="#8a8d99" stroke-width="3"/>
      ${eyes(48, 54, 16)}
      <path d="M44 64 Q54 72 66 64" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#3a3c47" opacity=".45"><ellipse cx="38" cy="62" rx="5" ry="3"/><ellipse cx="72" cy="60" rx="4" ry="2.6"/></g>
      <path d="M40 78 H64" fill="none" stroke="#2a2c36" stroke-width="4"/>`),
    weapon: svg(`
      <path d="M58 28 C60 16 70 14 76 8" fill="none" stroke-width="4"/>
      <path d="M76 8 L80 0 L82 8 L90 8 L84 13 L86 21 L79 16 L72 20 L74 12 Z" fill="#ffd34d" stroke-width="2.5"/>
      <path d="M44 22 H62 V32 H44 Z" fill="#3a3c47"/>
      <circle cx="52" cy="56" r="27" fill="#2a2c36"/>
      <path d="M36 50 C38 40 46 36 52 36" fill="none" stroke="#ffffff" stroke-width="4" opacity=".6"/>`),
  },

  bee: {
    body: svg(`
      <ellipse cx="38" cy="28" rx="17" ry="12" transform="rotate(-20 38 28)" fill="#d6ecff"/>
      <ellipse cx="60" cy="24" rx="17" ry="12" transform="rotate(15 60 24)" fill="#d6ecff"/>
      <path d="M22 54 L6 58 L22 66 Z" fill="${INK}"/>
      <ellipse cx="54" cy="58" rx="34" ry="25" fill="#ffc928"/>
      <path d="M40 36 C35 48 35 68 40 80 M56 34 C51 48 51 68 56 82" fill="none" stroke-width="8"/>
      ${eye(74, 54, 4.5)}
      ${smile(70, 64, 12)}
      <path d="M76 36 C80 26 86 24 90 26" fill="none" stroke-width="3"/><circle cx="90" cy="26" r="3" fill="#1c1d22" stroke="none"/>
      <path d="M30 26 L44 30 M54 22 L66 26" fill="none" stroke="#9cc6ea" stroke-width="2"/>
      ${gloss(66, 44, 7, 3.5, -30, 0.5)}`),
  },

  chadbee: {
    body: svg(`
      <ellipse cx="26" cy="18" rx="17" ry="10" transform="rotate(-30 26 18)" fill="#d6ecff"/>
      <ellipse cx="74" cy="18" rx="17" ry="10" transform="rotate(30 74 18)" fill="#d6ecff"/>
      <path d="M40 20 C38 8 30 4 26 6 M60 20 C62 8 70 4 74 6" fill="none" stroke-width="3"/>
      <path d="M18 30 Q50 10 82 30 L86 70 Q84 90 50 92 Q16 90 14 70 Z" fill="#ffc928"/>
      <path d="M15 74 H85 M24 86 H76" fill="none" stroke-width="7"/>
      <path d="M12 40 H88 L84 54 Q70 61 57 50 H45 Q32 61 18 54 Z" fill="${INK}"/>
      <path d="M24 44 L30 49 M62 44 L68 49" fill="none" stroke="#ffffff" stroke-width="3"/>
      <path d="M48 65 Q60 70 72 61" fill="none" stroke-width="3.5"/>`, { fit: 0.943 }),
    weapon: svg(`
      <path d="M44 94 C34 74 38 54 50 46 C44 38 48 24 60 24 C70 24 74 34 68 42 C80 50 80 72 64 78 C62 86 58 92 54 94 Z" fill="#ffc928"/>
      <path d="M52 58 C58 54 66 56 68 62" fill="none" stroke-width="3"/>
      <path d="M52 30 H66 M52 36 H68" fill="none" stroke-width="2.5"/>`),
  },

  snake: {
    body: svg(`
      <path d="M10 76 C10 64 90 64 90 76 C90 90 10 90 10 76 Z" fill="#5fae3e"/>
      <path d="M22 80 C36 86 64 86 78 80" fill="none" stroke="#3f8a2a" stroke-width="2.5"/>
      <path d="M20 64 C20 54 78 54 78 64 C78 74 20 74 20 64 Z" fill="#6fbf4a"/>
      <g stroke="none" fill="#4d9a34"><path d="M30 60 l4 -3 l4 3 l-4 3 Z"/><path d="M44 58 l4 -3 l4 3 l-4 3 Z"/><path d="M62 60 l4 -3 l4 3 l-4 3 Z"/><path d="M24 76 l4 -3 l4 3 l-4 3 Z"/><path d="M42 78 l4 -3 l4 3 l-4 3 Z"/><path d="M66 77 l4 -3 l4 3 l-4 3 Z"/></g>
      <path d="M44 62 C38 42 46 22 64 18 C80 14 92 22 90 34 C88 44 76 46 68 42 C62 48 62 56 64 62 Z" fill="#6fbf4a"/>
      <path d="M50 58 C46 46 50 34 58 28" fill="none" stroke="#d9f2a0" stroke-width="4"/>
      <path d="M88 36 L95 34 M88 36 L95 41" fill="none" stroke="#e2574c" stroke-width="2.5"/>
      <path d="M70 40 Q78 42 86 38" fill="none" stroke-width="2.5"/>
      <ellipse cx="74" cy="27" rx="5" ry="5.5" fill="#ffe36b" stroke-width="2.5"/>
      <ellipse cx="75" cy="27" rx="1.6" ry="4" fill="#1c1d22" stroke="none"/><circle cx="73" cy="25" r="1.2" fill="#ffffff" stroke="none"/>
      <circle cx="86" cy="26" r="1.3" fill="#1c1d22" stroke="none"/>
      ${gloss(58, 24, 5, 2.5)}
      ${lid(74, 27, 5, 5.5, '#6fbf4a')}`),

  },

  conway: {
    body: svg(`
      <path d="M40 90 L40 96 M56 90 L56 96" stroke="#e8912d" stroke-width="5"/>
      <path d="M18 52 C4 52 2 38 8 34 C10 42 18 44 26 46 Z" fill="#e6e1d6"/>
      <path d="M16 46 C4 40 6 28 14 26 C12 36 20 40 26 44 Z" fill="#f4f1ea"/>
      <path d="M14 60 C14 40 30 36 46 40 C52 22 62 14 74 16 C86 18 90 30 86 42 C90 62 80 90 50 90 C28 90 14 80 14 60 Z" fill="#f4f1ea"/>
      <path d="M30 60 C36 52 52 52 58 62 C54 74 36 74 30 60 Z" fill="#dcd6ca"/>
      <path d="M36 62 Q40 66 44 62 Q48 66 52 63" fill="none" stroke="#a8a294" stroke-width="2.2"/>
      <path d="M24 78 Q30 82 36 80 M60 80 Q66 80 70 76" fill="none" stroke="#cfc9bc" stroke-width="2.2"/>
      <path d="M62 16 C60 6 68 4 70 12 C72 4 80 4 80 12 C86 8 90 14 84 20 Z" fill="#e23b3b"/>
      <path d="M88 30 L99 34 L88 40 Z" fill="#ffb52e"/>
      <path d="M84 42 C88 48 86 54 80 52 Z" fill="#e23b3b"/>
      ${eye(76, 29, 4)}
      <ellipse cx="70" cy="38" rx="4" ry="2.5" fill="#f4a3b6" stroke="none" opacity=".6"/>`, { fit: 0.947 }),
  },

  fibrabbit: {
    body: svg(`
      <path d="M52 40 C44 22 46 6 54 6 C62 6 62 24 60 40 Z" fill="#d9c2a3"/>
      <path d="M66 40 C64 22 70 8 78 10 C84 12 80 28 74 42 Z" fill="#d9c2a3"/>
      <circle cx="16" cy="70" r="9" fill="#ffffff"/>
      <path d="M16 68 C16 50 34 42 54 42 C60 36 74 36 82 42 C92 50 94 62 86 70 C84 82 70 90 50 90 C28 90 16 82 16 68 Z" fill="#d9c2a3"/>
      <path d="M28 78 C28 68 38 62 48 64" fill="none" stroke-width="3"/>
      ${eye(78, 54, 4)}
      <circle cx="92" cy="60" r="3.5" fill="#e98a9a" stroke="none"/>
      <path d="M54 36 C50 24 51 14 54 12 C57 14 58 26 57 36 Z M68 36 C68 24 72 16 76 16 C78 20 74 30 71 38 Z" fill="#f4b6c0" stroke="none"/>
      <ellipse cx="76" cy="66" rx="5" ry="3" fill="#f4a3b6" stroke="none" opacity=".55"/>
      <path d="M86 64 L96 62 M86 67 L95 69" fill="none" stroke-width="1.6"/>
      ${gloss(40, 52, 9, 4, -25, 0.3)}`),
  },

  boid: {
    body: svg(`
      <path d="M18 56 L6 46 L9 58 L4 68 L18 64 Z" fill="#2d4566"/>
      <path d="M16 60 C16 40 32 28 52 28 C70 28 84 40 84 58 C84 76 70 86 50 86 C32 86 16 78 16 60 Z" fill="#3d5a80"/>
      <path d="M44 30 C42 22 48 18 52 24 C54 18 60 20 58 28" fill="#3d5a80" stroke-width="3"/>
      <path d="M36 70 C42 60 66 58 78 66 C76 80 64 86 52 86 C42 86 36 80 36 70 Z" fill="#cfe3f2" stroke-width="3"/>
      <path d="M58 52 C48 46 30 48 20 58 C26 58 28 60 30 62 C34 60 38 62 40 66 C44 62 48 64 50 68 C56 64 60 58 58 52 Z" fill="#2d4566"/>
      <path d="M54 54 C46 52 36 54 28 59 M54 58 C48 58 42 60 38 64" fill="none" stroke="#6a8bb8" stroke-width="2.2"/>
      <path d="M82 48 L94 54 L82 60 Z" fill="#ffc928" stroke-width="3"/>
      ${eye(70, 46, 4.2)}
      <path d="M44 86 V92 M56 86 V92" fill="none" stroke="#e8912d" stroke-width="3"/>
      ${gloss(34, 40, 7, 3.5, -35, 0.4)}`),
  },

  zeno: {
    body: svg(`
      <path d="M10 70 L3 75 L12 78 Z" fill="#9bc77a" stroke-width="3"/>
      <path d="M72 64 C74 50 86 46 93 52 C98 58 95 68 86 71 L72 74 Z" fill="#9bc77a"/>
      ${eye(85, 57, 3.4)}
      <path d="M84 65 Q89 68 93 64" fill="none" stroke-width="2.5"/>
      <path d="M8 74 C8 44 26 28 46 28 C66 28 82 44 82 74 Z" fill="#4f8a52"/>
      <path d="M46 29 V74 M46 52 H80 M63 52 V74 M63 63 H81 M72 63 V74" fill="none" stroke="#cfe6b8" stroke-width="3"/>
      <path d="M8 74 C8 44 26 28 46 28 C66 28 82 44 82 74 Z" fill="none"/>
      <path d="M6 74 C20 82 72 82 84 74 C84 82 72 86 45 86 C18 86 6 82 6 74 Z" fill="#c9a66b"/>
      <path d="M18 79 V84 M32 81 V86 M46 81 V86 M60 81 V86 M74 79 V84" fill="none" stroke="#9a7a46" stroke-width="2"/>
      ${gloss(26, 42, 8, 4, -40, 0.35)}`),
  },

  catbox: {
    body: svg(`
      <path d="M14 40 L50 28 L86 40 L86 82 L50 94 L14 82 Z" fill="#c9a26b"/>
      <path d="M50 52 L50 94 M14 40 L50 52 L86 40" fill="none"/>
      <path d="M14 40 L50 52 L50 94 L14 82 Z" fill="#b48a52"/>
      <path d="M14 40 L4 28 L40 16 L50 28 Z M86 40 L96 28 L60 16 L50 28 Z" fill="#dcb987"/>
      <path d="M30 24 L70 36" stroke="#e8dcc0" stroke-width="7" stroke-linecap="butt"/>
      <path d="M22 50 L22 58 M19 53 L22 49.5 L25 53 M30 53 L30 61 M27 56 L30 52.5 L33 56" fill="none" stroke="#7a5a32" stroke-width="2"/>
      <path d="M62 62 C62 56 72 54 72 60 C72 64 67 64 67 69 M67 76 L67 77" fill="none" stroke-width="3.5"/>
      <g stroke="none" fill="${INK}"><circle cx="24" cy="66" r="2"/><circle cx="34" cy="70" r="2"/><circle cx="29" cy="76" r="2"/></g>`),
  },

  cat: {
    body: svg(`
      ${line('M72 84 C90 86 94 70 86 60', '#6b6f78', 7)}
      <path d="M24 72 C24 56 36 48 52 48 C68 48 80 58 80 72 C80 86 68 91 51 91 C34 91 24 86 24 72 Z" fill="#6b6f78"/>
      <ellipse cx="51" cy="78" rx="13" ry="9" fill="#c9ccd4" stroke="none"/>
      <path d="M28 34 L26 10 L44 22 Z M76 34 L78 10 L60 22 Z" fill="#6b6f78"/>
      <path d="M31 28 L30 17 L38 23 Z M73 28 L74 17 L66 23 Z" fill="#f4b6c0" stroke="none"/>
      <path d="M22 44 C22 30 36 20 52 20 C68 20 82 30 82 44 C82 58 68 64 52 64 C36 64 22 58 22 44 Z" fill="#6b6f78"/>
      <path d="M46 22 L48 29 M52 21 V28 M58 22 L56 29" fill="none" stroke="#4b4f58" stroke-width="2.5"/>
      <ellipse cx="41" cy="42" rx="6.5" ry="5.5" fill="#9be36c" stroke-width="2.5"/><ellipse cx="63" cy="42" rx="6.5" ry="5.5" fill="#9be36c" stroke-width="2.5"/>
      <g stroke="none" fill="#1c1d22"><ellipse cx="41.5" cy="42" rx="1.7" ry="4.2"/><ellipse cx="63.5" cy="42" rx="1.7" ry="4.2"/></g>
      <g stroke="none" fill="#ffffff"><circle cx="39" cy="40" r="1.3"/><circle cx="61" cy="40" r="1.3"/></g>
      <path d="M50 50 L54 50 L52 53 Z" fill="#f08a9b" stroke-width="1.8"/>
      <path d="M52 53 Q49 57 46 55 M52 53 Q55 57 58 55" fill="none" stroke-width="2.2"/>
      <path d="M38 52 L24 50 M38 55 L25 58 M66 52 L80 50 M66 55 L79 58" fill="none" stroke-width="1.6"/>
      ${gloss(32, 30, 6, 3, -40, 0.3)}
      ${lid(41, 42, 6.5, 5.5, '#6b6f78')}${lid(63, 42, 6.5, 5.5, '#6b6f78')}`),
  },

  matt: {
    body: svg(`
      <path d="M22 34 C10 44 8 70 16 86 C20 78 24 72 28 60 Z M78 34 C92 44 92 72 86 86 C80 78 78 70 74 60 Z" fill="${'#6a4a33'}"/>
      ${person(SKIN, '#22242c')}
      <path d="M44 72 L51 80 L58 72 L55 91 L47 91 Z" fill="#ffffff"/>
      <path d="M49 74 L53 74 L54 90 L51 93 L48 90 Z" fill="#1c1d22" stroke-width="2"/>
      <path d="M22 70 C30 73 40 74 44 72 L47 91 C34 91 22 88 22 78 Z M80 70 C72 73 62 74 58 72 L55 91 C70 91 80 88 80 78 Z" fill="#22242c"/>
      <path d="M22 56 C16 30 34 18 52 18 C70 18 86 30 80 56 C78 44 70 36 60 38 C50 30 34 34 28 46 C26 50 24 54 22 56 Z" fill="#6a4a33"/>
      <path d="M40 47 L50 46 M58 44 L68 46" fill="none" stroke-width="3"/>
      ${eyes(45, 52, 18, 3.5)}
      <path d="M46 63 Q54 68 62 61" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#6a4a33" opacity=".45"><circle cx="42" cy="66" r="1.4"/><circle cx="50" cy="69" r="1.4"/><circle cx="58" cy="68" r="1.4"/><circle cx="64" cy="64" r="1.4"/></g>`),
    weapon: svg(`
      <path d="M40 22 L60 22 L57 44 C56 50 44 50 43 44 Z" fill="#eaf4fb" fill-opacity=".85" stroke-width="3"/>
      <path d="M50 49 L50 64 M42 66 L58 66" fill="none" stroke-width="3.5"/>
      <path d="M43 36 L57 36" stroke="#bfe0f2" stroke-width="3"/>`),
  },

  justin: {
    body: svg(`
      <path d="M26 66 C22 60 24 52 30 50 L72 50 C78 52 80 60 76 66 Z" fill="#17181d"/>
      ${person(SKIN, '#22242c')}
      <path d="M36 72 C42 78 60 78 66 72" fill="none" stroke-width="3"/>
      <path d="M46 75 V87 M56 75 V85" fill="none" stroke="#c9ced8" stroke-width="2.5"/>
      <path d="M21 58 C10 28 30 10 50 12 C72 8 92 28 81 58 C80 50 77 44 72 42 C70 34 62 30 56 32 C54 40 48 44 42 40 C40 46 34 48 30 46 C26 50 23 54 21 58 Z" fill="#23242b"/>
      <path d="M56 32 C52 24 54 18 58 14 M30 46 C26 40 28 32 34 26 M72 42 C76 36 76 30 72 24" fill="none" stroke="#4a4c58" stroke-width="2.5"/>
      <path d="M40 50 H49 M59 50 H68" fill="none" stroke-width="3"/>
      ${eyes(45, 55, 18, 3)}
      <path d="M46 64 Q53 62 60 64" fill="none" stroke-width="2.5"/>
      <path d="M49 69 H58" fill="none" stroke-width="2.5"/>
      <path d="M58 69 L74 71" fill="none" stroke-width="7"/><path d="M58 69 L72 70.7" fill="none" stroke="#f4f1e8" stroke-width="3.5"/><path d="M72 70.7 L75 71.1" fill="none" stroke="#ff8a2a" stroke-width="3.5"/>`),
  },

  // Justin after the upgrade: still Justin, but half his face is a steel plate with a red optic, an antenna, wiring.
  justinx: {
    body: svg(`
      <path d="M26 66 C22 60 24 52 30 50 L72 50 C78 52 80 60 76 66 Z" fill="#17181d"/>
      ${person(SKIN, '#22242c')}
      <path d="M50 39 L50 75 C40 76 31 72 27 64 L27 52 C29 45 37 40 50 39 Z" fill="#9aa3b0"/>
      <path d="M50 46 H38 M50 66 H34" fill="none" stroke="#6b7380" stroke-width="2"/>
      <g fill="#6b7380" stroke="none"><circle cx="31" cy="56" r="1.6"/><circle cx="34" cy="69" r="1.6"/><circle cx="46" cy="70" r="1.6"/></g>
      <path d="M30 66 C24 70 26 78 32 80" fill="none" stroke="#4aa3df" stroke-width="2"/><path d="M36 72 C34 78 38 82 42 82" fill="none" stroke="#ffd43b" stroke-width="2"/>
      <path d="M36 72 C42 78 60 78 66 72" fill="none" stroke-width="3"/>
      <path d="M46 75 V87 M56 75 V85" fill="none" stroke="#c9ced8" stroke-width="2.5"/>
      <path d="M21 58 C10 28 30 10 50 12 C72 8 92 28 81 58 C80 50 77 44 72 42 C70 34 62 30 56 32 C54 40 48 44 42 40 C40 46 34 48 30 46 C26 50 23 54 21 58 Z" fill="#23242b"/>
      <path d="M56 32 C52 24 54 18 58 14 M30 46 C26 40 28 32 34 26 M72 42 C76 36 76 30 72 24" fill="none" stroke="#4a4c58" stroke-width="2.5"/>
      <path d="M61 14 L66 6" fill="none" stroke-width="3"/><circle cx="66.5" cy="5" r="3" fill="#ff3b3b" stroke-width="2"/>
      <path d="M59 50 H68" fill="none" stroke-width="3"/>
      <rect x="38" y="50" width="13" height="10" rx="3" fill="#1c1d22" stroke="none"/>
      <circle cx="45" cy="55" r="3.6" fill="#ff3b3b" stroke="none"/><circle cx="45" cy="55" r="1.4" fill="#ffd0d0" stroke="none"/>
      <circle cx="63" cy="55" r="3" fill="#1c1d22" stroke="none"/>
      <path d="M46 64 Q53 62 60 64" fill="none" stroke-width="2.5"/>
      <path d="M49 69 H58" fill="none" stroke-width="2.5"/>
      <path d="M58 69 L74 71" fill="none" stroke-width="7"/><path d="M58 69 L72 70.7" fill="none" stroke="#f4f1e8" stroke-width="3.5"/><path d="M72 70.7 L75 71.1" fill="none" stroke="#ff8a2a" stroke-width="3.5"/>`),
  },

  // Christian: broad shoulders, brown hair swept up and back with short sides, a huge grin. Carries a clay teapot.
  christian: {
    body: svg(`
      <path d="M15 80 C11 70 15 63 25 62 L77 62 C87 63 91 70 87 80 Z" fill="#20232e"/>
      ${person(SKIN, '#20232e')}
      ${dome(18)}
      <path d="M23 54 C21 46 23 39 28 35 L32 41 C29 44 27 49 26 54 Z M79 54 C81 46 79 39 75 35 L71 41 C74 44 76 49 77 54 Z" fill="#7a5232" stroke="none"/>
      <path d="M28 39 C25 22 38 9 54 9 C67 7 81 11 85 21 C87 28 83 34 77 34 C71 28 63 27 57 30 C48 26 37 30 28 39 Z" fill="#8a5a36"/>
      <path d="M40 22 C50 14 66 13 79 19 M35 31 C45 22 60 20 73 25" fill="none" stroke="#6e4a2c" stroke-width="2.5"/>
      <path d="M38 46 Q43 43 48 46 M58 46 Q63 43 68 46" fill="none" stroke-width="2.6"/>
      <path d="M39 54 Q43.5 50 48 54 M58 54 Q62.5 50 67 54" fill="none" stroke-width="3"/>
      <path d="M41 63 C45 74 61 74 65 63 Z" fill="#ffffff" stroke-width="3"/>
      <path d="M42 63 H64" fill="none" stroke-width="2"/>`),
    weapon: svg(`
      <path d="M30 46 C30 34 40 30 50 30 C60 30 70 34 70 46 C70 58 62 64 50 64 C38 64 30 58 30 46 Z" fill="#9c4a2e"/>
      <path d="M70 42 C80 40 84 34 86 28" fill="none" stroke-width="5"/>
      <path d="M30 40 C20 38 18 50 30 54" fill="none" stroke-width="4"/>
      <path d="M40 30 C42 24 58 24 60 30 Z" fill="#7d3a23"/><circle cx="50" cy="23" r="3.5" fill="#7d3a23"/>
      <path d="M38 44 C40 38 44 36 48 36" fill="none" stroke="#c8734e" stroke-width="3"/>`),
  },

  zach: {
    body: svg(`
      ${person(SKIN, '#22242c')}
      <path d="M41 73 C46 77 56 77 61 73 L59 91 L43 91 Z" fill="#f4f1e8"/>
      <path d="M22 70 C30 73 37 74 41 72 L45 91 C33 91 22 88 22 78 Z M80 70 C72 73 65 74 61 72 L57 91 C70 91 80 88 80 78 Z" fill="#22242c"/>
      ${dome(20)}
      <path d="M22 62 C14 30 32 14 51 14 C70 14 88 30 80 62 C80 50 76 40 68 34 C62 30 56 28 52 22 C48 28 42 30 36 34 C28 40 24 50 22 62 Z" fill="#7a5a3c"/>
      <path d="M52 22 C50 18 50 16 51 14 M30 44 C28 36 32 26 40 20 M72 44 C74 36 70 26 62 20" fill="none" stroke="#5c4229" stroke-width="2.5"/>
      <g fill="rgba(255,255,255,.45)" stroke-width="3"><circle cx="43" cy="54" r="8.5"/><circle cx="64" cy="54" r="8.5"/></g>
      <path d="M51.5 53 H55.5 M34.5 53 L24 50" fill="none" stroke-width="3"/>
      ${eyes(44, 54, 20, 2.8)}
      <path d="M47 67 H60" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#7a5a3c" opacity=".45"><circle cx="42" cy="68" r="1.3"/><circle cx="48" cy="71" r="1.3"/><circle cx="56" cy="71" r="1.3"/><circle cx="63" cy="68" r="1.3"/></g>`),
    weapon: svg(`
      <path d="M46 46 L50 14 L54 46 Z" fill="#c9ced8"/>
      <ellipse cx="50" cy="58" rx="11" ry="14" fill="#5fb7a6"/>
      <path d="M43 54 C44 48 48 46 52 46" fill="none" stroke="#ffffff" stroke-width="3" opacity=".6"/>
      <path d="M44 8 L50 12 M56 8 L50 12 M50 4 V11" fill="none" stroke="#9fd6f2" stroke-width="2.5"/>`),
  },

  ryan: {
    body: svg(`
      ${person(SKIN, '#2f6f9f')}
      ${dome(20)}
      <path d="M42 74 C46 81 56 81 60 74 Z" fill="${SKIN}" stroke-width="3"/>
      <path d="M31 73 C36 76 40 78 44 79 L51 90 L58 79 C62 78 67 76 72 73 L72 88 C62 91 40 91 31 88 Z" fill="#3a4256" stroke-width="3"/>
      <path d="M51 84 V91" fill="none" stroke="#c9ced8" stroke-width="2"/>
      <path d="M21 54 C16 28 33 12 52 12 C71 12 86 28 81 52 C80 44 76 37 69 34 C62 31 54 31 47 35 C41 39 35 42 28 42 C24 45 22 50 21 54 Z" fill="#2b2622"/>
      <path d="M52 19 C44 23 38 29 34 37 M64 19 C58 22 52 26 49 31" fill="none" stroke="#4a433d" stroke-width="2.5"/>
      <path d="M41 47.5 Q45 45.5 49 47.5 M59 47.5 Q63 45.5 67 47.5" fill="none" stroke-width="2.4"/>
      ${eyes(45, 54, 18, 3.4)}
      <path d="M42 61 Q54 75 66 61 Z" fill="#ffffff" stroke-width="2.6"/>
      <g stroke="none" fill="#2b2622" opacity=".4"><circle cx="36" cy="64" r="1.3"/><circle cx="40" cy="69" r="1.3"/><circle cx="47" cy="72" r="1.3"/><circle cx="61" cy="72" r="1.3"/><circle cx="68" cy="68" r="1.3"/><circle cx="71" cy="63" r="1.3"/></g>`),
    weapon: svg(`
      <path d="M20 18 H80 V60 H20 Z" fill="#c9ced8"/>
      <path d="M26 24 H74 V54 H26 Z" fill="#1c2430" stroke="none"/>
      <path d="M30 48 L40 40 L47 44 L57 32 L62 36 L70 27" fill="none" stroke="#3ddc84" stroke-width="4"/>
      <path d="M20 60 H80 L88 72 H12 Z" fill="#aeb6c4"/>
      <path d="M26 65 H74" fill="none" stroke="#6d7688" stroke-width="2.5"/>`),
  },

  tradebot: {
    body: svg(`
      <circle cx="32" cy="82" r="9" fill="#2a2c36"/><circle cx="68" cy="82" r="9" fill="#2a2c36"/>
      <path d="M50 34 V20" fill="none"/><circle cx="50" cy="16" r="6" fill="#3ddc84"/>
      <path d="M22 36 C22 32 25 30 29 30 H71 C75 30 78 32 78 36 V74 C78 78 75 80 71 80 H29 C25 80 22 78 22 74 Z" fill="#c9ced8"/>
      <path d="M29 38 H71 V70 H29 Z" fill="#1c2430" stroke-width="3"/>
      <path d="M34 65 L44 58 L52 61 L66 52" fill="none" stroke="#3ddc84" stroke-width="5"/>
      <g stroke="none" fill="#ffffff"><circle cx="42" cy="46" r="3.4"/><circle cx="58" cy="46" r="3.4"/></g>`),
  },

  tradebot_bad: {
    body: svg(`
      <circle cx="32" cy="82" r="9" fill="#2a2c36"/><circle cx="68" cy="82" r="9" fill="#2a2c36"/>
      <path d="M50 34 V20" fill="none"/><circle cx="50" cy="16" r="6" fill="#ff3b3b"/>
      <path d="M22 36 C22 32 25 30 29 30 H71 C75 30 78 32 78 36 V74 C78 78 75 80 71 80 H29 C25 80 22 78 22 74 Z" fill="#c9ced8"/>
      <path d="M29 38 H71 V70 H29 Z" fill="#1c2430" stroke-width="3"/>
      <path d="M34 55 L46 58 L54 56 L66 66" fill="none" stroke="#ff3b3b" stroke-width="5"/>
      <g stroke="none" fill="#ffffff"><circle cx="42" cy="46" r="3.4"/><circle cx="58" cy="46" r="3.4"/></g><path d="M36 39 L45 43 M64 39 L55 43" fill="none" stroke="#ff3b3b" stroke-width="3"/>`),
  },

  sierra: {
    body: svg(`
      ${person(SKIN, '#fbf6ee')}
      <path d="M38 73 C44 83 60 83 66 73 Z" fill="${SKIN}" stroke-width="3"/>
      <g stroke="none"><circle cx="36" cy="84" r="2.4" fill="#d9606a"/><circle cx="41" cy="88" r="1.6" fill="#6fa377"/><circle cx="68" cy="84" r="2.4" fill="#d9606a"/><circle cx="63" cy="88" r="1.6" fill="#6fa377"/><circle cx="75" cy="77" r="2.2" fill="#d9606a"/><circle cx="52" cy="87" r="2.2" fill="#d9606a"/><circle cx="73" cy="85" r="1.6" fill="#6fa377"/></g>
      ${SIERRA_BRAID}
      ${SIERRA_HEAD()}`),
    weapon: svg(`
      <path d="M35 44 C33 26 67 26 65 44 C66 50 34 50 35 44 Z" fill="#9a6338"/>
      <path d="M38 48 L62 48 L58 68 L42 68 Z" fill="#e7c489"/>
      <path d="M45 49 L46 67 M50 49 V67 M55 49 L54 67" fill="none" stroke-width="2"/>
      <g stroke="none" fill="#3d4a8a"><circle cx="43" cy="38" r="2.6"/><circle cx="52" cy="33" r="2.6"/><circle cx="58" cy="40" r="2.6"/></g>`),
  },

  sierradoc: {
    body: svg(`
      ${person(SKIN, '#f4f6f8')}
      <path d="M42 71 L51 86 L60 71 C56 75 46 75 42 71 Z" fill="#3aa7a0"/>
      <path d="M51 86 V91" fill="none" stroke-width="2.5"/>
      <path d="M64 72 C69 80 67 84 63 85" fill="none" stroke="#2a2c36" stroke-width="3"/>
      <circle cx="62" cy="86" r="3.6" fill="#c9ced8" stroke-width="2"/>
      ${SIERRA_BRAID}
      ${SIERRA_HEAD()}`),
  },

  brandon: {
    body: svg(`
      <path d="M24 68 C20 60 24 52 32 50 L70 50 C78 52 82 60 78 68 Z" fill="#17181d"/>
      <path d="M22 68 C22 58 28 55 29 46 C30 30 40 22 52 22 C64 22 73 30 74 46 C75 55 80 58 80 68 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="${SKIN}"/>
      <path d="${CLOTH}" fill="#22242c"/>
      <path d="M51 77 V91" fill="none" stroke="#3b3e4a" stroke-width="2.5"/>
      <path d="M28 50 C24 34 31 22 40 18 C42 13 47 13 50 16 C53 11 59 12 61 16 C67 14 71 18 71 22 C78 27 79 38 75 50 C74 43 71 39 66 37 C60 34 52 35 47 37 C42 35 36 39 33 43 C30 45 29 48 28 50 Z" fill="#9a7350"/>
      <path d="M42 22 C40 26 39 30 39 34 M53 18 C51 23 51 28 52 32 M63 21 C63 26 64 30 66 33" fill="none" stroke="#7a5a3c" stroke-width="2.4"/>
      <path d="M41 47.5 Q45 45.5 49 47.5 M59 47.5 Q63 45.5 67 47.5" fill="none" stroke-width="2.4"/>
      ${eyes(45, 53, 18, 3.2)}
      <path d="M43 60 Q54 72 65 60 Z" fill="#ffffff" stroke-width="2.6"/>
      <g stroke="none" fill="#7a5a3c" opacity=".5"><circle cx="35" cy="61" r="1.3"/><circle cx="37" cy="66" r="1.3"/><circle cx="42" cy="69.5" r="1.3"/><circle cx="48" cy="71.5" r="1.3"/><circle cx="60" cy="71.5" r="1.3"/><circle cx="66" cy="69.5" r="1.3"/><circle cx="70" cy="66" r="1.3"/><circle cx="72" cy="61" r="1.3"/><circle cx="47" cy="58" r="1.2"/><circle cx="61" cy="58" r="1.2"/></g>`),
  },

  tessa: {
    body: svg(`
      ${person(SKIN, '#2b3f63')}
      <path d="M41 73.5 C46 81 56 81 61 73.5 Z" fill="${SKIN}" stroke-width="3"/>
      <path d="M33 80 C40 84 46 85 51 85 M69 80 C62 84 56 85 51 85" fill="none" stroke="#3d5480" stroke-width="2"/>
      ${dome(21)}
      <path d="M14 91 C6 60 18 12 51 12 C84 12 96 60 88 91 L71 91 C76 78 77 66 75 56 C75 46 73 38 67 33 C62 30 56 28 51 27 C46 28 40 30 35 33 C29 38 27 46 27 56 C25 66 26 78 31 91 Z" fill="#f0d489"/>
      <path d="M51 13 V27 M21 60 C18 70 19 82 22 89 M81 60 C84 70 83 82 80 89 M38 18 C31 24 26 32 24 44 M64 18 C71 24 76 32 78 44" fill="none" stroke="#d4b25f" stroke-width="2.2"/>
      <g stroke="none" fill="#f08f8a" opacity=".45"><circle cx="35" cy="63" r="4.5"/><circle cx="73" cy="63" r="4.5"/></g>
      <g fill="rgba(255,255,255,.3)" stroke="#dba29a" stroke-width="2"><rect x="36" y="46.5" width="17" height="14" rx="5.5"/><rect x="56" y="46.5" width="17" height="14" rx="5.5"/></g>
      <path d="M53 52 H56" fill="none" stroke="#dba29a" stroke-width="2"/>
      ${eyes(45, 54, 19, 3.2)}
      <path d="M44 64.5 Q54.5 76 65 64.5 Z" fill="#ffffff" stroke-width="2.6"/>`),
    weapon: svg(`
      <circle cx="50" cy="58" r="11" fill="none" stroke-width="9"/>
      <circle cx="50" cy="58" r="11" fill="none" stroke="#f2c14e" stroke-width="4.5"/>
      <path d="M41 40 L45 32 H55 L59 40 L50 50 Z" fill="#c9f1f7" stroke-width="3"/>
      <path d="M41 40 H59 M47 32 L50 40 L53 32" fill="none" stroke-width="1.6"/>`),
  },

  nemo: {
    body: svg(`
      <path d="${fluff(11, 60, 9, 9, 7)}" fill="#a85a30"/>
      <path d="${fluff(52, 61, 36, 29, 17)}" fill="#b96a3c"/>
      <path d="M32 84 C44 90 62 90 76 84" fill="none" stroke-width="7"/><path d="M32 84 C44 90 62 90 76 84" fill="none" stroke="#2a3a33" stroke-width="3.5"/>
      <path d="M50 87 L41 82 L41 92 Z M50 87 L59 82 L59 92 Z" fill="#2f4a3a" stroke-width="2.5"/><circle cx="50" cy="87" r="2.2" fill="#e08a3c" stroke-width="1.5"/>
      <path d="${fluff(21, 52, 11, 19, 10)}" fill="#96502b"/>
      <path d="${fluff(86, 50, 10, 18, 10)}" fill="#96502b"/>
      <path d="${fluff(55, 31, 17, 9, 9)}" fill="#c47744"/>
      <ellipse cx="65" cy="66" rx="16" ry="11.5" fill="#cf8a57" stroke="none"/>
      <path d="M33 64 q3 -4 6 0 M38 76 q3 -4 6 0 M29 74 q3 -4 6 0 M42 42 q3 -4 6 0 M76 74 q3 -4 6 0" fill="none" stroke="#96502b" stroke-width="2"/>
      ${eyes(53, 53, 20, 3.6)}
      <ellipse cx="67" cy="61.5" rx="5.5" ry="4.2" fill="${INK}" stroke="none"/>
      <path d="M67 65 V69 M59 70 Q63 74 67 69 Q71 74 75 70" fill="none" stroke-width="2.5"/>
      <path d="M64 72.5 Q67 82 70 72.5 Z" fill="#f08a9b" stroke-width="2.5"/>`, { fit: 0.922 }),
  },

  nemorex: {
    body: svg(`
      <path d="${fluff(19, 70, 15, 9, 9)}" fill="#a85a30" transform="rotate(-18 19 70)"/>
      <path d="${fluff(46, 66, 24, 23, 14)}" fill="#b96a3c"/>
      <path d="M32 84 C42 89 56 89 66 84" fill="none" stroke-width="7"/><path d="M32 84 C42 89 56 89 66 84" fill="none" stroke="#2a3a33" stroke-width="3.5"/>
      <path d="M49 86 L41 81 L41 91 Z M49 86 L57 81 L57 91 Z" fill="#2f4a3a" stroke-width="2.5"/><circle cx="49" cy="86" r="2.2" fill="#e08a3c" stroke-width="1.5"/>
      <path d="M63 66 q6 2 8 7 M60 72 q5 2 6 6" fill="none" stroke-width="3.5"/><path d="M63 66 q6 2 8 7 M60 72 q5 2 6 6" fill="none" stroke="#c47744" stroke-width="2"/>
      <path d="${fluff(66, 34, 24, 17, 13)}" fill="#c47744"/>
      <path d="${fluff(48, 21, 9, 6, 6)}" fill="#a85a30"/>
      <path d="M58 41 C66 48 82 48 92 40 L92 43 C82 54 64 54 56 46 Z" fill="#f4f1e8" stroke-width="2.5"/>
      <path d="M62 43 l2.5 5 2.5 -5 M69 45 l2.5 5 2.5 -5 M76 45 l2.5 5 2.5 -5 M83 43 l2.5 4.5 2.5 -4.5" fill="#ffffff" stroke-width="1.6"/>
      <ellipse cx="88" cy="31" rx="4.5" ry="3.4" fill="${INK}" stroke="none"/>
      ${eyes(64, 27, 12, 3.4)}
      <path d="M58 21 L64 24 M76 24 L80 20" fill="none" stroke-width="2.6"/>
      <path d="M36 60 q3 -4 6 0 M30 72 q3 -4 6 0 M44 74 q3 -4 6 0 M52 58 q3 -4 6 0 M70 30 q3 -4 6 0" fill="none" stroke="#96502b" stroke-width="2"/>`, { fit: 0.934 }),
  },

  grungus: {
    body: svg(`
      <path d="M16 30 C0 44 0 76 10 92 C16 84 22 74 26 58 Z M84 30 C100 44 100 76 90 92 C84 84 78 74 74 58 Z" fill="#4a3424"/>
      <path d="M16 60 C16 34 32 22 51 22 C70 22 86 34 86 60 L86 78 C86 89 74 92 51 92 C28 92 16 89 16 78 Z" fill="#8fa37a"/>
      <path d="M16 70 C24 73 38 76 42 72 L40 80 L46 84 L44 92 C28 92 16 89 16 78 Z M86 70 C78 73 64 76 60 72 L63 82 L57 85 L59 92 C74 92 86 89 86 78 Z" fill="#22242c"/>
      <path d="M48 76 L52 76 L55 86 L50 90 L46 84 Z" fill="#1c1d22" stroke-width="2"/>
      <path d="M14 58 C6 24 30 8 52 10 C76 8 96 26 86 58 C84 46 80 40 74 42 C70 30 62 40 56 36 C50 28 44 42 38 38 C32 36 26 46 22 48 C18 52 16 56 14 58 Z" fill="#4a3424"/>
      <path d="M34 44 L48 50 M70 44 L56 50" fill="none" stroke-width="4"/>
      <g stroke="none"><circle cx="42" cy="54" r="5.5" fill="#f6e36a"/><circle cx="62" cy="54" r="5.5" fill="#f6e36a"/><circle cx="43" cy="54" r="2.2" fill="#1c1d22"/><circle cx="61" cy="54" r="2.2" fill="#1c1d22"/></g>
      <path d="M36 68 C44 62 60 62 68 68 C60 72 44 72 36 68 Z" fill="#3a2a2a"/>
      <path d="M42 66 L45 71 L48 66 M56 66 L59 71 L62 66" fill="#ffffff" stroke-width="2"/>`),
  },

  darkgrungus: {
    body: svg(`
      <g stroke="none" fill="#7b2ff7" opacity=".28"><circle cx="50" cy="52" r="48"/></g>
      <path d="M14 28 C-4 44 -2 80 8 96 C14 86 22 74 26 58 Z M86 28 C104 44 102 80 92 96 C86 86 78 74 74 58 Z" fill="#15121f"/>
      <path d="M30 14 L22 0 L38 8 Z M70 14 L78 0 L62 8 Z" fill="#2a2140"/>
      <path d="M14 60 C14 32 32 20 51 20 C70 20 88 32 88 60 L88 78 C88 90 74 93 51 93 C28 93 14 90 14 78 Z" fill="#2a2140"/>
      <path d="M14 70 C24 74 38 77 42 73 L39 82 L46 85 L43 93 C28 93 14 90 14 78 Z M88 70 C78 74 64 77 60 73 L64 83 L57 86 L60 93 C74 93 88 90 88 78 Z" fill="#0d0b14"/>
      <path d="M12 58 C4 22 30 6 52 8 C76 6 98 24 88 58 C86 46 80 38 74 42 C70 28 62 40 56 34 C50 26 44 42 38 36 C32 34 26 46 22 48 C18 52 14 56 12 58 Z" fill="#15121f"/>
      <g stroke="none"><path d="M32 50 L48 56 L34 60 Z M72 50 L56 56 L70 60 Z" fill="#ff3b6b"/><circle cx="40" cy="55" r="1.8" fill="#fff"/><circle cx="64" cy="55" r="1.8" fill="#fff"/></g>
      <path d="M34 68 C44 76 60 76 70 68 C60 72 44 72 34 68 Z" fill="#ff3b6b" stroke-width="3"/>
      <path d="M40 70 L43 76 L46 71 M52 72 L55 77 L58 71 M62 70 L64 75" fill="#ffffff" stroke-width="2"/>`, { fit: 0.929 }),
  },

  darkestgrungus: {
    body: svg(`
      <path d="M14 28 C-4 44 -2 80 8 96 C14 86 22 74 26 58 Z M86 28 C104 44 102 80 92 96 C86 86 78 74 74 58 Z" fill="#000000"/>
      <path d="M28 16 L18 -2 L38 8 Z M72 16 L82 -2 L62 8 Z M50 10 L46 -4 L54 -4 Z" fill="#050505"/>
      <path d="M14 60 C14 32 32 20 51 20 C70 20 88 32 88 60 L88 78 C88 90 74 93 51 93 C28 93 14 90 14 78 Z" fill="#050505"/>
      <path d="M12 58 C4 22 30 6 52 8 C76 6 98 24 88 58 C86 46 80 38 74 42 C70 28 62 40 56 34 C50 26 44 42 38 36 C32 34 26 46 22 48 C18 52 14 56 12 58 Z" fill="#000000"/>
      <g stroke="none"><circle cx="40" cy="54" r="5.5" fill="#f4f2ee"/><circle cx="64" cy="54" r="5.5" fill="#f4f2ee"/><circle cx="40" cy="54" r="2.6" fill="#000000"/><circle cx="64" cy="54" r="2.6" fill="#000000"/></g>
      <rect x="37" y="66" width="30" height="13" rx="6.5" fill="#e48aa4" stroke="#000000" stroke-width="2.5"/>
      <path d="M41 72.5 H63" fill="none" stroke="#2a0a14" stroke-width="2.2"/>`, { fit: 0.862 }),
  },

  lagger: {
    body: svg(`${person(SKIN, '#3b3f52')}
      <path d="M24 44 C22 22 36 12 50 12 C66 12 78 22 76 42 C68 30 60 28 50 30 C40 28 30 32 24 44 Z" fill="#5b3b2a"/>
      <path d="M20 50 C18 22 34 8 50 8 C66 8 82 22 80 50" fill="none" stroke-width="5" stroke="#2a2c36"/>
      <rect x="13" y="44" width="12" height="20" rx="5" fill="#e23b3b"/><rect x="75" y="44" width="12" height="20" rx="5" fill="#e23b3b"/>
      <path d="M22 62 C22 72 30 74 38 72" fill="none" stroke-width="3"/><circle cx="40" cy="72" r="3.5" fill="#2a2c36"/>
      ${eyes(41, 50, 18, 3.5)}
      <path d="M44 62 H58" fill="none" stroke-width="3"/>
      <g fill="none" stroke="#9be36c" stroke-width="2.5" stroke-linecap="round"><path d="M44 80 a8 8 0 0 1 12 0"/><path d="M40 76 a14 14 0 0 1 20 0" opacity=".45"/></g><circle cx="50" cy="84" r="2" fill="#9be36c" stroke="none"/>`),
  },

  medusa: {
    body: svg(`      <path d="M30 42 C16 40 8 30 14 19" fill="none" stroke-width="10"/><path d="M30 42 C16 40 8 30 14 19" fill="none" stroke="#3f9a5a" stroke-width="5.5"/>
      <path d="M36 38 C27 25 29 12 40 8" fill="none" stroke-width="10"/><path d="M36 38 C27 25 29 12 40 8" fill="none" stroke="#57b574" stroke-width="5.5"/>
      <path d="M50 36 C47 22 55 11 67 12" fill="none" stroke-width="10"/><path d="M50 36 C47 22 55 11 67 12" fill="none" stroke="#3f9a5a" stroke-width="5.5"/>
      <path d="M62 38 C69 26 81 21 88 28" fill="none" stroke-width="10"/><path d="M62 38 C69 26 81 21 88 28" fill="none" stroke="#57b574" stroke-width="5.5"/>
      <path d="M72 44 C84 41 93 48 90 59" fill="none" stroke-width="10"/><path d="M72 44 C84 41 93 48 90 59" fill="none" stroke="#3f9a5a" stroke-width="5.5"/>
      <path d="M27 50 C13 52 8 62 13 71" fill="none" stroke-width="10"/><path d="M27 50 C13 52 8 62 13 71" fill="none" stroke="#57b574" stroke-width="5.5"/>
      <path d="M17.1 13.3 L20.8 10.7 M17.1 13.3 L17.3 8.8" fill="none" stroke="#e2574c" stroke-width="1.8"/><circle cx="14.7" cy="17.7" r="5.6" fill="#3f9a5a" stroke-width="3" no-shade="1"/><circle cx="16.6" cy="17.6" r="1.5" fill="#ffe14a" stroke="none"/><circle cx="13.8" cy="16.0" r="1.5" fill="#ffe14a" stroke="none"/>
      <path d="M46.1 5.8 L50.6 6.3 M46.1 5.8 L49.2 2.5" fill="none" stroke="#e2574c" stroke-width="1.8"/><circle cx="41.4" cy="7.5" r="5.6" fill="#57b574" stroke-width="3" no-shade="1"/><circle cx="42.9" cy="8.6" r="1.5" fill="#ffe14a" stroke="none"/><circle cx="41.8" cy="5.6" r="1.5" fill="#ffe14a" stroke="none"/>
      <path d="M73.5 12.5 L77.3 14.9 M73.5 12.5 L77.6 10.9" fill="none" stroke="#e2574c" stroke-width="1.8"/><circle cx="68.5" cy="12.1" r="5.6" fill="#3f9a5a" stroke-width="3" no-shade="1"/><circle cx="69.4" cy="13.8" r="1.5" fill="#ffe14a" stroke="none"/><circle cx="69.6" cy="10.6" r="1.5" fill="#ffe14a" stroke="none"/>
      <path d="M92.6 32.6 L94.0 36.8 M92.6 32.6 L96.8 34.0" fill="none" stroke="#e2574c" stroke-width="1.8"/><circle cx="89.1" cy="29.1" r="5.6" fill="#57b574" stroke-width="3" no-shade="1"/><circle cx="88.6" cy="30.9" r="1.5" fill="#ffe14a" stroke="none"/><circle cx="90.9" cy="28.6" r="1.5" fill="#ffe14a" stroke="none"/>
      <path d="M88.3 65.3 L85.3 68.6 M88.3 65.3 L89.2 69.7" fill="none" stroke="#e2574c" stroke-width="1.8"/><circle cx="89.6" cy="60.4" r="5.6" fill="#3f9a5a" stroke-width="3" no-shade="1"/><circle cx="87.8" cy="61.0" r="1.5" fill="#ffe14a" stroke="none"/><circle cx="90.9" cy="61.8" r="1.5" fill="#ffe14a" stroke="none"/>
      <path d="M16.2 76.7 L16.4 81.1 M16.2 76.7 L19.8 79.2" fill="none" stroke="#e2574c" stroke-width="1.8"/><circle cx="13.7" cy="72.3" r="5.6" fill="#57b574" stroke-width="3" no-shade="1"/><circle cx="12.8" cy="74.0" r="1.5" fill="#ffe14a" stroke="none"/><circle cx="15.6" cy="72.4" r="1.5" fill="#ffe14a" stroke="none"/>
      ${person('#a9d6a0', '#6b4a8c')}
      <path d="M30 71 C40 77 62 77 72 71" fill="none" stroke="#f2c14e" stroke-width="3"/>
      <circle cx="51" cy="78" r="3.4" fill="#3ddc84" stroke-width="2.2"/>
      <path d="M33 45 L47 50 M71 45 L57 50" fill="none" stroke-width="3.5"/>
      <ellipse cx="42" cy="55" rx="6" ry="5" fill="#ffe14a" stroke-width="2.5"/><ellipse cx="62" cy="55" rx="6" ry="5" fill="#ffe14a" stroke-width="2.5"/>
      <g stroke="none" fill="#1c1d22"><ellipse cx="42.5" cy="55" rx="1.5" ry="4"/><ellipse cx="62.5" cy="55" rx="1.5" ry="4"/></g>
      <g stroke="none" fill="#ffffff"><circle cx="40" cy="53" r="1.2"/><circle cx="60" cy="53" r="1.2"/></g>
      <path d="M44 65 Q53 69 62 63" fill="none" stroke-width="3"/>
      <path d="M57 65.5 L58.5 70 L60.5 64.5 Z" fill="#ffffff" stroke-width="1.5"/>
      <path d="M27 58 q3 -2 6 0 M29 63 q3 -2 6 0 M70 60 q3 -2 6 0" fill="none" stroke="#7fb877" stroke-width="2"/>
      ${gloss(34, 44, 5, 2.5, -35, 0.35)}
      ${lid(42, 55, 6, 5, '#a9d6a0')}${lid(62, 55, 6, 5, '#a9d6a0')}`, { fit: 0.95 }),
  },

  vacuum: {
    body: svg(`
      <ellipse cx="50" cy="68" rx="44" ry="22" fill="#2a2c36"/>
      <ellipse cx="50" cy="60" rx="44" ry="22" fill="#e9ebf1"/>
      <ellipse cx="50" cy="58" rx="30" ry="13" fill="#c9ced8"/>
      <path d="M8 62 C10 76 30 84 50 84 C70 84 90 76 92 62" fill="none" stroke-width="3"/>
      <ellipse cx="50" cy="57" rx="9" ry="4.5" fill="#3ddc84"/>
      <g stroke="none" fill="#1c1d22"><circle cx="72" cy="52" r="2.2"/><circle cx="80" cy="57" r="2.2"/></g>
      <path d="M88 48 L97 42 M90 54 L99 52" fill="none" stroke-width="2.5"/>`, { fit: 0.96 }),
  },

  hedgehog: {
    body: svg(`
      <path d="M31.8 87.7 L30.2 79.1 L20.3 81.6 L22.4 73.1 L12.1 72.5 L17.6 65.1 L8.2 61.5 L16.4 56.3 L9.2 50.2 L19.0 47.7 L14.8 39.8 L25.0 40.4 L24.4 31.7 L33.7 35.3 L36.7 27.0 L44.0 33.1 L50.2 26.2 L54.5 34.1 L63.2 29.5 L63.9 38.1 L74.0 36.4 L71.1 44.7 L81.2 46.0 L70 70 L40 86 Z" fill="#6b4630"/>
      <path d="M22 60 C24 46 34 38 46 36 M30 70 C32 58 40 50 52 46 M36 44 L40 52 M28 52 L34 58" fill="none" stroke="#8f6444" stroke-width="2.5"/>
      <path d="M50 88 C44 66 56 48 72 48 C84 48 94 57 95 64 C95 70 90 72 86 72 C86 83 76 89 62 89 Z" fill="#f0d9b5"/>
      <circle cx="93" cy="63" r="4" fill="#3a2a22" stroke-width="2.5"/><circle cx="92" cy="61.8" r="1.2" fill="#ffffff" stroke="none"/>
      ${eye(75, 58, 4)}
      <path d="M74 72 Q80 76 86 71" fill="none" stroke-width="2.5"/>
      <ellipse cx="66" cy="69" rx="5" ry="3" fill="#f4a3b6" stroke="none" opacity=".7"/>
      ${gloss(64, 54, 5, 2.5, -40, 0.4)}`, { fit: 0.96 }),
  },

  rhino: {
    body: svg(`      ${line('M14 52 C7 54 6 62 8 68', '#8795a3', 4)}
      <path d="M5 67 L7 77 L12 68 Z" fill="#4a5560" stroke-width="2.5"/>
      <path d="M10 62 C10 46 24 37 42 37 C56 37 66 41 71 49 L71 80 C69 88 58 91 42 91 C22 91 10 86 10 62 Z" fill="#9aa7b4"/>
      <path d="M29 39 C25 52 25 70 29 89 M17 60 C22 62 26 62 29 60" fill="none" stroke="#6f7c89" stroke-width="2.5"/>
      <path d="M60 41 C56 31 62 26 67 35 Z" fill="#8795a3" stroke-width="3"/>
      <path d="M70 37 C70 26 79 26 77 37 Z" fill="#8795a3" stroke-width="3"/>
      <path d="M54 58 C54 44 64 36 76 36 C88 36 96 46 96 60 C96 72 89 79 78 79 C64 79 54 72 54 58 Z" fill="#a7b3bf"/>
      <path d="M57 52 C54 60 55 68 59 73" fill="none" stroke="#6f7c89" stroke-width="2.5"/>
      <path d="M74 41 C74 33 77 28 80 25 C83 31 83 38 81 42 Z" fill="#f4f1e6" stroke-width="3"/>
      <path d="M83 45 C84 31 89 18 96 9 C98 23 98 38 95 49 Z" fill="#f4f1e6"/>
      <path d="M90 26 C91 32 91 38 90 44" fill="none" stroke="#c9c2ad" stroke-width="2"/>
      ${eye(70, 54, 3.6)}
      <path d="M64 47 L75 50" fill="none" stroke-width="3.5"/>
      <ellipse cx="91" cy="62" rx="1.8" ry="2.6" fill="#1c1d22" stroke="none"/>
      <path d="M77 72 Q86 75 93 69" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#f4a3b6" opacity=".45"><ellipse cx="68" cy="64" rx="5" ry="3"/></g>
      ${gloss(24, 46, 8, 4, -30, 0.3)}`),
  },

  skeleton: {
    body: svg(`
      <path d="M32 74 H70 L74 90 H28 Z" fill="#f4f1e6"/>
      <path d="M34 80 H68 M32 86 H70 M51 74 V90" fill="none" stroke-width="2.5"/>
      <path d="M20 48 C20 26 34 12 51 12 C68 12 82 26 82 48 C82 60 78 66 72 68 L72 77 H30 L30 68 C24 66 20 60 20 48 Z" fill="#f4f1e6"/>
      <path d="M60 14 L56 22 L61 26 L57 32" fill="none" stroke-width="2.5"/>
      <g stroke="none" fill="#1c1d22"><ellipse cx="42" cy="46" rx="8.5" ry="9.5"/><ellipse cx="66" cy="46" rx="8.5" ry="9.5"/><path d="M54 56 L50 64 H58 Z"/></g>
      <g stroke="none" fill="#ff6b5a" opacity=".85"><circle cx="43" cy="47" r="2.4"/><circle cx="67" cy="47" r="2.4"/></g>
      <path d="M26 58 C30 62 32 64 34 66 M76 58 C72 62 70 64 68 66" fill="none" stroke-width="2.5" opacity=".5"/>
      <path d="M30 68 H72 M38 68 V77 M46 68 V77 M54 68 V77 M62 68 V77" fill="none" stroke-width="2.5"/>
      ${gloss(32, 26, 8, 4, -40, 0.7)}`),

    weapon: svg(`
      <path d="M44 22 C36 22 34 12 40 8 C44 4 50 8 50 12 C50 8 56 4 60 8 C66 12 64 22 56 22 V78 C64 78 66 88 60 92 C56 96 50 92 50 88 C50 92 44 96 40 92 C34 88 36 78 44 78 Z" fill="#f4f1e6"/>`),
  },

  zombie: {
    body: svg(`      <path d="M60 54 H88 C96 54 96 66 88 66 H60 Z" fill="#7dad69"/>
      <path d="M90 56 L95 53 M92 60 H97 M90 64 L95 67" fill="none" stroke-width="2.5"/>
      ${person('#8fbf7a', '#6b5a4a')}
      <path d="M22 70 L28 76 L33 71 L39 78 L45 72 L51 79 L57 72 L63 78 L69 72 L75 77 L80 70" fill="none" stroke-width="3"/>
      <path d="M32 82 L38 86 M34 86 L37 81 M60 83 H68" fill="none" stroke="#4a3d31" stroke-width="2.2"/>
      <path d="M54 70 H84 C93 70 93 83 84 83 H54 C48 83 48 70 54 70 Z" fill="#8fbf7a"/>
      <path d="M54 70 H64 V83 H54 C48 83 48 70 54 70 Z" fill="#6b5a4a" stroke-width="3"/>
      <path d="M87 72 L93 69 M90 76.5 H96 M87 81 L93 84" fill="none" stroke-width="2.5"/>
      <path d="M24 48 C22 24 40 14 54 16 C70 16 82 28 80 46 C76 40 72 32 62 32 C56 38 46 30 40 38 C34 36 28 42 24 48 Z" fill="#3f4a35"/>
      <path d="M36 20 L33 12 M48 16 L49 8" fill="none" stroke-width="3"/>
      <circle cx="46" cy="53" r="8" fill="#f4f1e6" stroke-width="3"/><circle cx="48" cy="54" r="2.6" fill="#1c1d22" stroke="none"/>
      <path d="M40 50 L43 52 M41 57 L43.5 55.5" fill="none" stroke="#e2574c" stroke-width="1.3"/>
      <path d="M61 48 L71 58 M71 48 L61 58" fill="none" stroke-width="3.5"/>
      <path d="M44 67 L50 63.5 L56 68 L62 63.5 L68 67" fill="none" stroke-width="3"/>
      <path d="M52 66.5 L53.5 70.5 L55.5 67.5 Z" fill="#f4f1e6" stroke-width="1.5"/>
      <g stroke="none" fill="#6f9f5c"><circle cx="31" cy="58" r="2.6"/><circle cx="74" cy="64" r="2"/><circle cx="35" cy="64" r="1.6"/></g>
      <path d="M28 50 L34 46 M30 45 L33 51" fill="none" stroke="#4d7a3e" stroke-width="2"/>
      ${lid(46, 53, 8, 8, '#8fbf7a')}`),
  },

  necromancer: {
    body: svg(`
      <path d="${HOOD}" fill="#3a2f52"/>
      <path d="M32 58 C32 44 42 36 55 36 C68 36 76 44 76 58 C76 68 68 74 55 74 C42 74 32 68 32 58 Z" fill="#15131f"/>
      <g stroke="none" fill="#7dffb0"><ellipse cx="50" cy="54" rx="4.5" ry="5.5"/><ellipse cx="66" cy="54" rx="4.5" ry="5.5"/></g>
      <path d="M20 76 C36 82 64 82 80 76" fill="none" stroke="#b78aff" stroke-width="3.5"/>
      <path d="M54 6 C60 2 66 4 68 10" fill="none" stroke-width="3"/>
      ${lid(50, 54, 4.6, 5.6, '#15131f')}${lid(66, 54, 4.6, 5.6, '#15131f')}`),
    weapon: svg(`
      ${line('M50 94 V30', '#4a3a5e', 5)}
      <path d="M34 14 C34 2 66 2 66 14 C66 22 62 26 58 27 V34 H42 V27 C38 26 34 22 34 14 Z" fill="#f4f1e6"/>
      <g stroke="none" fill="#8a5cf6"><circle cx="44" cy="15" r="4.5"/><circle cx="56" cy="15" r="4.5"/></g>`),
  },

  vampire: {
    body: svg(`      <path d="M26 74 C12 64 6 40 9 16 C22 25 33 38 40 50 Z M76 74 C90 64 96 40 93 16 C80 25 69 38 62 50 Z" fill="#2a2c36"/>
      <path d="M25 64 C17 56 13 42 14 28 C22 35 29 43 34 52 Z M77 64 C85 56 89 42 88 28 C80 35 73 43 68 52 Z" fill="#c8102e" stroke-width="2.5"/>
      <path d="M24 56 L14 47 L25 48 Z M79 54 L89 45 L78 46 Z" fill="#e6e3f0" stroke-width="3"/>
      ${person('#e6e3f0', '#2a2c36')}
      <path d="M41 72 L51 83 L61 72 Z" fill="#f4f1e6" stroke-width="2.5"/>
      <path d="M44 77 L51 81 L44 85 Z M58 77 L51 81 L58 85 Z" fill="#c8102e" stroke-width="2.2"/>
      <circle cx="51" cy="81" r="2.2" fill="#f2c14e" stroke-width="1.6"/>
      <path d="M24 50 C22 26 38 14 52 14 C68 14 82 26 80 50 C74 42 66 38 58 38 L52 48 L46 38 C38 38 30 42 24 50 Z" fill="#1c1d22"/>
      <path d="M34 24 C40 19 50 17 58 19" fill="none" stroke="#4a4c58" stroke-width="2.5"/>
      <path d="M37 49 L49 53 M73 49 L61 53" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#c8102e"><circle cx="45" cy="57" r="4.2"/><circle cx="65" cy="57" r="4.2"/></g>
      <g stroke="none" fill="#ffffff"><circle cx="43.6" cy="55.6" r="1.4"/><circle cx="63.6" cy="55.6" r="1.4"/></g>
      <path d="M46 65 Q56 71 68 64" fill="none" stroke-width="3"/>
      <path d="M50 67 L52.5 73.5 L55 68.5 Z M60 68.5 L62.5 73.5 L64.5 67 Z" fill="#ffffff" stroke-width="1.5"/>
      <g stroke="none" fill="#b9b3d6" opacity=".6"><ellipse cx="34" cy="63" rx="4" ry="2.5"/><ellipse cx="75" cy="62" rx="3.5" ry="2.5"/></g>
      ${lid(45, 57, 4.4, 4.4, '#e6e3f0')}${lid(65, 57, 4.4, 4.4, '#e6e3f0')}`),
  },

  ghost: {
    body: svg(`
      <path d="M18 56 C18 30 34 12 52 12 C70 12 86 30 86 56 L86 90 C82 92 78 86 75 83 C71 88 68 92 64 90 C60 88 56 84 52 83 C48 86 44 92 40 90 C36 88 33 84 29 83 C26 86 22 92 18 90 Z" fill="#f7f7fb"/>
      <path d="M18 64 C10 62 8 70 12 74 C14 70 16 68 19 68 Z M86 62 C94 60 96 68 92 72 C90 68 88 66 85 66 Z" fill="#f7f7fb" stroke-width="3"/>
      ${eye(46, 46, 5.5)}${eye(66, 46, 5.5)}
      <ellipse cx="56" cy="62" rx="4.5" ry="6" fill="#1c1d22" stroke="none"/>
      <g stroke="none" fill="#f4a3b6" opacity=".55"><ellipse cx="36" cy="56" rx="5" ry="3"/><ellipse cx="76" cy="56" rx="5" ry="3"/></g>
      ${gloss(32, 30, 9, 4.5, -45, 0.8)}`),

  },

  slime: {
    body: svg(`
      <path d="M8 78 C6 30 28 14 52 14 C76 14 96 30 92 78 C88 84 84 86 78 86 C76 92 70 92 68 87 C50 92 22 92 8 78 Z" fill="#5fd35a"/>
      <g stroke="none" fill="#bff5b5" opacity=".55"><circle cx="70" cy="34" r="4"/><circle cx="78" cy="44" r="2.5"/><circle cx="24" cy="66" r="3"/></g>
      ${gloss(30, 34, 10, 5.5, -35, 0.6)}
      ${eyes(42, 56, 22, 4.8)}
      <path d="M46 67 Q53 75 60 67" fill="none" stroke-width="3.5"/>
      <g stroke="none" fill="#2f9a3a" opacity=".35"><ellipse cx="34" cy="64" rx="5" ry="2.8"/><ellipse cx="72" cy="64" rx="5" ry="2.8"/></g>`),

  },

  snowman: {
    body: svg(`
      <path d="M26 62 L10 52 M14 55 L8 58 M74 62 L90 50 M86 53 L92 56" fill="none" stroke="#7a5236" stroke-width="3.5"/>
      <circle cx="50" cy="66" r="26" fill="#ffffff"/>
      <circle cx="52" cy="34" r="19" fill="#ffffff"/>
      <path d="M32 46 C42 54 62 54 72 46 L72 53 C62 61 42 61 32 53 Z" fill="#e2574c"/>
      <path d="M36 54 L30 72 L40 70 L42 56 Z" fill="#e2574c"/>
      <path d="M40 4 H66 V18 H40 Z" fill="#2a2c36"/><path d="M32 18 H74 V24 H32 Z" fill="#2a2c36"/>
      <path d="M40 14 H66" fill="none" stroke="#c8102e" stroke-width="3"/>
      <path d="M62 33 L84 38 L62 42 Z" fill="#f08a3c" stroke-width="2.5"/>
      ${eye(50, 31, 3)}${eye(60, 29, 3)}
      <g stroke="none" fill="#1c1d22"><circle cx="48" cy="42" r="1.5"/><circle cx="53" cy="44" r="1.5"/><circle cx="58" cy="43.5" r="1.5"/><circle cx="54" cy="66" r="2.8"/><circle cx="54" cy="77" r="2.8"/></g>`),

  },

  ogre: {
    body: svg(`
      <path d="M18 52 C8 50 4 38 6 28 C14 30 20 36 24 44 Z" fill="#7a9644"/><path d="M82 52 C92 50 96 38 94 28 C86 30 80 36 76 44 Z" fill="#7a9644"/>
      <path d="M12 38 C14 42 18 44 20 46 M88 38 C86 42 82 44 80 46" fill="none" stroke="#5c7432" stroke-width="2.5"/>
      <path d="M14 62 C12 36 28 16 50 16 C72 16 88 36 86 62 C86 80 74 91 50 91 C26 91 14 80 14 62 Z" fill="#8aa84f"/>
      <path d="M16 74 C32 82 68 82 84 74 C82 86 70 91 50 91 C30 91 18 86 16 74 Z" fill="#8a5a36"/>
      <path d="M22 80 L26 86 M34 83 L36 89 M66 83 L64 89 M78 80 L74 86" fill="none" stroke="#5e3a20" stroke-width="2.5"/>
      <path d="M44 18 C44 10 52 6 58 10 C54 10 52 14 52 18 Z" fill="#3a3122"/>
      <path d="M28 40 C36 36 46 40 52 44 M84 40 C76 36 68 40 62 44" fill="none" stroke-width="6"/>
      <circle cx="44" cy="50" r="5.5" fill="#ffe36b" stroke-width="2.5"/><circle cx="70" cy="50" r="5.5" fill="#ffe36b" stroke-width="2.5"/>
      ${eye(45, 50, 2.4)}${eye(71, 50, 2.4)}
      <ellipse cx="58" cy="59" rx="8" ry="5.5" fill="#7a9644" stroke-width="3"/><g stroke="none" fill="#1c1d22"><circle cx="55" cy="60" r="1.6"/><circle cx="61" cy="60" r="1.6"/></g>
      <path d="M34 70 C46 66 70 66 82 70" fill="none" stroke-width="3.5"/>
      <path d="M40 69 L43 58 L47 68 Z M71 68 L75 58 L78 69 Z" fill="#f4f1e6" stroke-width="2.5"/>
      <g stroke="none" fill="#6f8a3a"><circle cx="30" cy="58" r="2.5"/><circle cx="76" cy="30" r="2"/><circle cx="26" cy="46" r="1.8"/></g>
      ${gloss(30, 30, 7, 3.5, -40, 0.3)}
      ${lid(44, 50, 5.5, 5.5, '#8aa84f')}${lid(70, 50, 5.5, 5.5, '#8aa84f')}`),

    weapon: svg(`
      <path d="M45 94 L38 34 C34 6 66 6 62 34 L55 94 Z" fill="#8a5a36"/>
      <path d="M44 40 H56 M42 26 H58" fill="none" stroke-width="2.5" opacity=".5"/>
      <g fill="#c9ced8" stroke-width="2.5"><path d="M38 22 L28 18 L38 30 Z"/><path d="M62 22 L72 18 L62 30 Z"/><path d="M46 10 L50 0 L54 10 Z"/></g>`),
  },

  dragon: {
    body: svg(`
      <path d="M40 54 C34 40 22 24 6 10 C5 22 4 32 6 44 C10 41 15 41 18 45 C21 41 26 41 29 46 C32 43 36 44 40 49 Z" fill="#2f8a48"/>
      <path d="M39 51 L8 13 M39 51 L6 42 M39 51 L18 44 M39 51 L29 45" fill="none" stroke="#1f6a35" stroke-width="2.2"/>
      <path d="M70 48 C74 34 82 20 94 10 C95 20 95 30 94 40 C90 37 86 38 84 42 C81 39 77 40 75 44 Z" fill="#2a7a40"/>
      <path d="M72 46 L93 13 M73 46 L93 38 M73 46 L84 41" fill="none" stroke="#1f6a35" stroke-width="2.2"/>
      ${line('M66 84 C80 90 92 82 90 70', '#3fae5a', 7)}
      <path d="M90 70 L84 62 L96 64 Z" fill="#2f8a48" stroke-width="3"/>
      <g fill="#2f8a48" stroke-width="3"><path d="M30 60 L22 56 L31 52 Z"/><path d="M32 50 L25 44 L35 44 Z"/></g>
      <ellipse cx="40" cy="91" rx="8" ry="4.5" fill="#3fae5a" stroke-width="3"/><ellipse cx="62" cy="91" rx="8" ry="4.5" fill="#3fae5a" stroke-width="3"/>
      <path d="M30 68 C30 52 40 42 52 42 C64 42 72 52 72 68 C72 82 64 91 51 91 C38 91 30 82 30 68 Z" fill="#3fae5a"/>
      <path d="M41 66 C43 58 59 58 61 66 L61 80 C59 88 43 88 41 80 Z" fill="#f2e08a" stroke-width="3"/>
      <path d="M42 70 H60 M42 76 H60 M43 82 H59" fill="none" stroke="#c9b35a" stroke-width="2"/>
      <path d="M40 64 C33 66 31 72 35 75 C36 72 39 70 42 70 M62 64 C69 66 71 72 67 75 C66 72 63 70 60 70" fill="#3fae5a" stroke-width="3"/>
      <path d="M46 38 L34 34 L43 45 Z" fill="#2f8a48" stroke-width="3"/>
      <path d="M49 22 C43 16 39 10 41 4 C47 8 53 12 57 17 Z" fill="#f4e6c0" stroke-width="3"/>
      <path d="M61 16 C60 10 62 5 68 4 C66 9 67 13 69 16 Z" fill="#f4e6c0" stroke-width="3"/>
      <path d="M42 36 C42 22 52 14 64 15 C75 16 81 23 82 31 C88 31 95 35 95 43 C95 51 87 55 77 53 C70 58 58 59 51 55 C45 51 42 44 42 36 Z" fill="#3fae5a"/>
      <path d="M62 49 C70 53 82 53 92 47" fill="none" stroke-width="3"/>
      <path d="M66 51 L68 55 L71 51.5 M76 52 L78 56 L80 52 M85 50.5 L87 54 L89 49.5" fill="#ffffff" stroke-width="1.8"/>
      <g stroke="none" fill="#1c1d22"><ellipse cx="89" cy="38" rx="1.6" ry="2.2"/><ellipse cx="84" cy="37" rx="1.4" ry="2"/></g>
      <g stroke="none" fill="#d4d8e0" opacity=".8"><circle cx="92" cy="29" r="3"/><circle cx="96" cy="23" r="2"/></g>
      <ellipse cx="62" cy="31" rx="7" ry="8" fill="#ffe36b" stroke-width="3"/>
      <ellipse cx="63.5" cy="31.5" rx="2.2" ry="5.5" fill="#1c1d22" stroke="none"/><circle cx="60.5" cy="28" r="1.8" fill="#ffffff" stroke="none"/>
      <path d="M52 22 C56 19 64 18 70 21" fill="none" stroke-width="3.5"/>
      ${gloss(50, 28, 5, 2.5, -45, 0.4)}${gloss(38, 56, 4, 2, -45, 0.35)}
      ${lid(62, 31, 7, 8, '#3fae5a')}`, { fit: 0.966 }),


  },

  baldy: {
    body: svg(`
      <path d="${TALL}" fill="${SKIN}"/>
      <path d="M20 70 C36 76 66 76 82 70 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#7a8696"/>
      <path d="M20 58 C17 50 19 43 23 40 C24 48 25 54 27 61 Z" fill="#6b4a2e"/>
      <path d="M82 58 C85 50 83 43 79 40 C78 48 77 54 75 61 Z" fill="#6b4a2e"/>
      <path d="M32 36 C38 28 48 25 58 27" fill="none" stroke="#ffffff" stroke-width="5" opacity=".85"/>
      <path d="M72 14 L74 21 L81 23 L74 25 L72 32 L70 25 L63 23 L70 21 Z" fill="#ffffff" stroke-width="2"/>
      <path d="M42 48 L52 45 M76 48 L66 45" fill="none" stroke-width="3"/>
      ${eyes(51, 55, 16)}
      <path d="M52 67 Q59 63 66 67" fill="none" stroke-width="3"/>`),
  },

  baldy2: {
    body: svg(`
      <path d="${TALL}" fill="${SKIN}"/>
      <path d="M20 70 C36 76 66 76 82 70 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#2a2c36"/>
      <path d="M38 73 Q51 86 64 73" fill="none" stroke="#f2c14e" stroke-width="3"/>
      <path d="M30 40 C36 29 48 24 62 27" fill="none" stroke="#ffffff" stroke-width="6" opacity=".9"/>
      <path d="M72 10 L75 19 L84 22 L75 25 L72 34 L69 25 L60 22 L69 19 Z" fill="#ffffff" stroke-width="2"/>
      <path d="M26 16 L27.5 20.5 L32 22 L27.5 23.5 L26 28 L24.5 23.5 L20 22 L24.5 20.5 Z" fill="#ffffff" stroke-width="1.5"/>
      <path d="M36 48 H82 L80 58 Q72 63 64 56 H56 Q48 63 40 58 Z" fill="${INK}"/>
      <path d="M44 51 L48 55 M68 51 L72 55" fill="none" stroke="#ffffff" stroke-width="2.5"/>
      <path d="M40 66 C46 76 70 76 76 66 C72 70 46 70 40 66 Z" fill="#8a6a50" stroke="none" opacity=".55"/>
      <path d="M50 67 Q60 72 70 64" fill="none" stroke-width="3.5"/>`),
  },

  karen: {
    body: svg(`
      <path d="M28 18 L22 4 L36 12 L40 0 L48 10 L58 2 L60 12 Z" fill="#f2d16b"/>
      ${person(SKIN, '#e86a9a')}
      <path d="M16 66 C10 32 28 10 54 10 C76 10 90 28 84 52 L80 47 C74 38 62 34 50 36 C40 38 34 46 34 60 L30 74 Z" fill="#f2d16b"/>
      <path d="M40 48 H56 Q58 60 48 60 Q40 60 40 48 Z M60 48 H76 Q78 60 68 60 Q60 60 60 48 Z" fill="${INK}"/>
      <path d="M56 50 H60" fill="none" stroke-width="3"/>
      <path d="M40 44 L54 42 M78 44 L64 42" fill="none" stroke-width="3"/>
      <path d="M52 68 Q60 60 68 68 Q60 76 52 68 Z" fill="#8a1c2b" stroke-width="2.5"/>
      <circle cx="51" cy="80" r="3" fill="#f2c14e" stroke-width="2"/>`, { fit: 0.929 }),
    weapon: svg(`
      <path d="M36 46 C36 70 64 70 64 46" fill="none" stroke-width="5"/>
      <path d="M26 12 H74 L80 46 H20 Z" fill="#b3243a"/>
      <path d="M22 26 H78" fill="none" stroke-width="3"/>
      <circle cx="50" cy="27" r="5" fill="#f2c14e"/>`),
  },

  influencer: {
    body: svg(`
      <circle cx="52" cy="11" r="10" fill="#5a3a2a"/>
      <path d="M18 80 C10 42 28 16 52 16 C76 16 92 42 84 80 L76 72 C80 52 70 40 52 40 C36 40 26 52 30 72 Z" fill="#5a3a2a"/>
      ${person(SKIN, '#b78aff')}
      <path d="M24 46 C24 30 38 24 52 24 C66 24 80 30 80 46 C72 38 62 36 52 36 C42 36 32 38 24 46 Z" fill="#5a3a2a"/>
      ${eyes(50, 54, 16, 3.8)}
      <path d="M44 50 L40 46 M72 50 L76 46" fill="none" stroke-width="2.5"/>
      <g stroke="none" fill="#f7a8b8" opacity=".9"><circle cx="42" cy="62" r="4"/><circle cx="74" cy="62" r="4"/></g>
      <path d="M58 62 C55 59 51 63 58 68 C65 63 61 59 58 62 Z" fill="#e2574c" stroke-width="2"/>`, { fit: 0.947 }),
    weapon: svg(`
      ${line('M50 92 V44', '#c9ced8', 3)}
      <path d="M34 4 H66 Q70 4 70 8 V42 Q70 46 66 46 H34 Q30 46 30 42 V8 Q30 4 34 4 Z" fill="#2a2c36"/>
      <path d="M36 10 H64 V38 H36 Z" fill="#7fe0ff" stroke="none"/>
      <path d="M50 21 C46 16 40 22 50 30 C60 22 54 16 50 21 Z" fill="#ff7ab8" stroke-width="2"/>`),
  },

  bryan: {
    body: svg(`${person(SKIN, '#9ad14b')}
      <path d="M22 46 C20 26 36 14 52 14 C68 14 80 24 80 40 L78 44 C60 38 40 40 22 46 Z" fill="#e2574c"/>
      <path d="M22 44 C12 44 4 48 2 54 C10 56 20 54 28 50 Z" fill="#e2574c"/>
      <circle cx="52" cy="14" r="4" fill="#f2c14e" stroke-width="2.5"/>
      <circle cx="44" cy="56" r="9" fill="#ffffff" stroke-width="3"/><circle cx="68" cy="53" r="7" fill="#ffffff" stroke-width="3"/>
      ${eye(40, 59, 3.6)}${eye(71, 50, 3.2)}
      <path d="M46 68 Q58 80 72 67 Q58 72 46 68 Z" fill="#8a1c2b" stroke-width="2.5"/>
      <path d="M56 73 Q60 84 65 72 Z" fill="#f08a9b" stroke-width="2.5"/>
      <path d="M30 82 H38 M60 84 H70" fill="none" stroke-width="2.5" opacity=".4"/>
      ${lid(44, 56, 9, 9, '#f2c9a0')}${lid(68, 53, 7, 7, '#f2c9a0')}`, { fit: 0.966 }),
    weapon: svg(`
      ${line('M50 92 C46 70 58 56 50 38 C44 24 54 14 52 6', '#ff8ac0', 9)}
      <path d="M50 92 C46 70 58 56 50 38" fill="none" stroke="#ffffff" stroke-width="2" opacity=".5"/>`),
  },

  founder: {
    body: svg(`
      <path d="M16 64 C12 38 30 22 52 22 C74 22 90 38 86 64 Z" fill="#5a616e"/>
      ${person(SKIN, '#6f7785')}
      <path d="M44 74 V86 M58 74 V86" fill="none" stroke="#f4f1e6" stroke-width="2.5"/>
      <path d="M24 48 C20 30 30 16 44 18 C48 10 60 10 64 18 C76 16 86 30 80 46 C74 38 66 40 60 34 C52 40 44 34 38 40 C32 38 28 42 24 48 Z" fill="#6b4a2e"/>
      <circle cx="46" cy="55" r="6.5" fill="#ffffff" stroke-width="3"/><circle cx="66" cy="55" r="6.5" fill="#ffffff" stroke-width="3"/>
      ${eye(47.5, 55, 3.2)}${eye(67.5, 55, 3.2)}
      <path d="M46 66 Q57 76 70 66 Q57 70 46 66 Z" fill="#ffffff" stroke-width="2.5"/>
      ${lid(46, 55, 6.5, 6.5, '#f2c9a0')}${lid(66, 55, 6.5, 6.5, '#f2c9a0')}`),
    weapon: svg(`
      <path d="M22 10 H78 V50 H22 Z" fill="#c9ced8"/>
      <path d="M28 16 H72 V44 H28 Z" fill="#1f3a6e" stroke="none"/>
      <path d="M34 38 L44 30 L52 34 L66 20" fill="none" stroke="#6fd08c" stroke-width="3.5"/>
      <path d="M60 20 H66 V26" fill="none" stroke="#6fd08c" stroke-width="3.5"/>
      <path d="M14 50 H86 L80 62 H20 Z" fill="#e6e9f0"/>`),
  },

  investor: {
    body: svg(`${person(SKIN, '#b9d4f2')}
      <path d="M22 70 C28 73 36 74 42 75 L46 91 C32 90 22 88 22 78 Z" fill="#26375e"/>
      <path d="M80 70 C74 73 66 74 60 75 L56 91 C70 90 80 88 80 78 Z" fill="#26375e"/>
      <path d="M48 75 H54 L55.5 86 L51 90.5 L46.5 86 Z" fill="#b3243a" stroke-width="2.2"/>
      <path d="M64 80 L70 78 L71 83 Z" fill="#f4f1e6" stroke-width="1.8"/>
      <path d="M24 46 C22 26 38 14 54 16 C70 16 82 28 80 44 C70 40 54 38 44 30 C38 36 30 40 24 46 Z" fill="#c9ced8"/>
      <path d="M34 28 C40 22 50 20 60 22" fill="none" stroke="#ffffff" stroke-width="3" opacity=".7"/>
      ${eyes(50, 54, 16, 3.6)}
      <path d="M44 47 L55 49 M76 47 L66 49" fill="none" stroke-width="3"/>
      <path d="M52 66 Q59 68 68 63" fill="none" stroke-width="3"/>`),
    weapon: svg(`
      <path d="M40 22 V12 H60 V22" fill="none" stroke-width="5"/>
      <path d="M22 22 H78 V62 H22 Z" fill="#8a5a36"/>
      <path d="M22 38 H78" fill="none" stroke-width="3"/>
      <path d="M44 34 H56 V44 H44 Z" fill="#f2c14e" stroke-width="2.5"/>`),
  },

  lion: {
    body: svg(`      ${line('M26 80 C11 80 7 67 12 58', '#d9a24e', 5)}
      <path d="${fluff(11, 54, 5.5, 6.5, 6)}" fill="#8a4a16" stroke-width="3"/>
      <path d="M26 76 C26 62 36 56 48 56 C60 56 70 62 70 76 L70 80 C70 88 62 91 48 91 C34 91 26 88 26 80 Z" fill="#d9a24e"/>
      <path d="M40 74 C42 68 56 68 58 74 C58 82 54 87 49 87 C44 87 40 82 40 74 Z" fill="#f2d79a" stroke="none"/>
      <path d="${fluff(54, 40, 30, 28, 13)}" fill="#a8561a"/>
      <path d="${fluff(54, 40, 23, 22, 11)}" fill="#c9762a" stroke-width="3"/>
      <circle cx="41" cy="25" r="6" fill="#e6b35a" stroke-width="3"/><circle cx="68" cy="24" r="6" fill="#e6b35a" stroke-width="3"/>
      <circle cx="41" cy="25" r="2.6" fill="#b8641c" stroke="none"/><circle cx="68" cy="24" r="2.6" fill="#b8641c" stroke="none"/>
      <circle cx="55" cy="42" r="18.5" fill="#e6b35a"/>
      <ellipse cx="59" cy="52" rx="11.5" ry="8.5" fill="#f6dfaa" stroke-width="3"/>
      <path d="M54.5 46 L63.5 46 L59 51.5 Z" fill="#1c1d22" stroke-width="2"/>
      <path d="M59 51.5 V55 M52.5 57 Q59 61 65.5 57" fill="none" stroke-width="2.5"/>
      <g stroke="none" fill="#c9762a"><circle cx="52" cy="53" r="1"/><circle cx="66" cy="53" r="1"/><circle cx="54" cy="55.5" r="1"/><circle cx="64" cy="55.5" r="1"/></g>
      ${eyes(48, 38, 16, 3.5)}
      <path d="M42 32 L52 34.5 M70 32 L60 34.5" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#f08f8a" opacity=".4"><ellipse cx="43" cy="46" rx="3.5" ry="2.2"/></g>`),

  },

  floridaman: {
    body: svg(`
      <path d="M22 50 C14 60 14 76 22 82 L30 78 C26 70 26 60 30 52 Z" fill="#8a5a2e"/>
      ${person('#f2a58a', '#f4f1e6')}
      <path d="M30 70 V84 M72 70 V84" fill="none" stroke="#f2a58a" stroke-width="7"/>
      <path d="M22 70 C36 76 66 76 80 70" fill="none" stroke-width="3"/>
      <path d="M26 46 C24 30 36 22 52 22 C68 22 80 30 78 44 C70 38 62 36 54 36 C44 36 34 40 26 46 Z" fill="#8a5a2e"/>
      <path d="M38 48 H82 L80 56 Q72 60 64 54 H58 Q50 60 42 56 Z" fill="#ff7a1a"/>
      <path d="M44 50 L48 54 M66 50 L70 54" fill="none" stroke="#ffffff" stroke-width="2.5"/>
      <path d="M50 64 C54 60 60 62 62 64 C64 62 70 60 74 64 C70 68 66 68 62 66 C58 68 54 68 50 64 Z" fill="#8a5a2e" stroke-width="2.5"/>
      <g stroke="none" fill="#e2574c" opacity=".35"><circle cx="42" cy="62" r="5"/><circle cx="78" cy="60" r="4"/></g>`),
    weapon: svg(`
      ${line('M50 94 V40', '#7a5236', 3)}
      <path d="M50 40 C40 40 34 30 40 22 C44 16 52 18 54 24 C56 30 50 34 50 40 Z" fill="#ff8ac0"/>
      <path d="M50 22 C52 10 62 6 68 10 C64 12 60 16 58 22" fill="#ff8ac0"/>
      <path d="M68 10 L74 12 L68 14 Z" fill="${INK}" stroke-width="2"/>
      <circle cx="64" cy="11" r="1.5" fill="${INK}" stroke="none"/>`),
  },

  manager: {
    body: svg(`${person(SKIN, '#1f3a6e')}
      <path d="M40 72 L51 82 L62 72 L58 70 H44 Z" fill="#ffffff" stroke-width="2.5"/>
      <path d="M48 74 H54 L56 88 L51 91 L46 88 Z" fill="#e2574c" stroke-width="2.5"/>
      <path d="M24 46 C22 26 36 14 54 16 C70 16 82 28 80 44 C72 36 60 36 50 30 C42 36 32 38 24 46 Z" fill="#3a2a1e"/>
      ${eyes(50, 54, 16, 3.6)}
      <path d="M43 54 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M59 54 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M57 54 H59" fill="none" stroke-width="2.5"/>
      <path d="M52 66 H66" fill="none" stroke-width="3"/>
      <path d="M66 76 H78 V82 H66 Z" fill="#f2c14e" stroke-width="2"/>`),
    weapon: svg(`
      <path d="M28 8 H72 V62 H28 Z" fill="#b9793d"/>
      <path d="M34 16 H66 V56 H34 Z" fill="#ffffff" stroke-width="2.5"/>
      <path d="M40 26 H60 M40 34 H60 M40 42 H54" fill="none" stroke-width="2.5" opacity=".5"/>
      <path d="M42 4 H58 V12 H42 Z" fill="#c9ced8" stroke-width="2.5"/>`),
  },

  gator: {
    body: svg(`      <path d="M26 72 C12 72 5 60 6 47 C6 42 11 41 13 46 C15 56 21 60 30 60 Z" fill="#4f7f35"/>
      <path d="M8 52 L3 47 M11 60 L5 59" fill="none" stroke-width="2.2"/>
      <path d="M24 54 L28 43 L34 52 Z M37 50 L41 39 L47 49 Z M50 49 L54 40 L59 50 Z" fill="#3f6b2a" stroke-width="3"/>
      <path d="M17 68 C17 55 31 49 47 49 C59 49 68 53 72 60 L72 74 C70 84 58 89 44 89 C28 89 17 82 17 68 Z" fill="#5d8f3f"/>
      <path d="M23 78 C31 87 56 89 68 78 C64 91 30 91 23 78 Z" fill="#d9d58a" stroke-width="3"/>
      <path d="M62 60 L93 57 L91 65 L63 66 Z" fill="#7a2a2a" stroke="none"/>
      <path d="M62 66 L90 64 C96 64 96 71 90 71 L68 74 C64 74 61 71 62 66 Z" fill="#6fa04c" stroke-width="3"/>
      <path d="M57 54 C59 45 70 43 78 46 L93 49 C99 50 99 58 93 59 L62 62 Z" fill="#5d8f3f"/>
      <path d="M66 60.5 l2.5 5 l2.5 -5 Z M74 59.8 l2.5 5 l2.5 -5 Z M82 59 l2.5 5 l2.5 -5 Z" fill="#ffffff" stroke-width="1.8"/>
      <path d="M70 65.5 l2 -4 l2 4 Z M79 65 l2 -4 l2 4 Z" fill="#ffffff" stroke-width="1.6"/>
      <circle cx="68" cy="43" r="8.5" fill="#5d8f3f"/>
      <ellipse cx="69" cy="43" rx="4.8" ry="5.2" fill="#ffe36b" stroke-width="2.5"/><ellipse cx="70" cy="43" rx="1.5" ry="4" fill="#1c1d22" stroke="none"/><circle cx="67.5" cy="41" r="1.2" fill="#ffffff" stroke="none"/>
      <path d="M62 37 C66 34 72 34 76 37" fill="none" stroke-width="3"/>
      <ellipse cx="92" cy="52" rx="1.5" ry="1.8" fill="#1c1d22" stroke="none"/>
      <g stroke="none" fill="#3f6b2a" opacity=".7"><circle cx="30" cy="62" r="2.2"/><circle cx="40" cy="58" r="2"/><circle cx="50" cy="62" r="2.2"/><circle cx="36" cy="70" r="1.8"/></g>
      ${gloss(30, 55, 6, 3, -20, 0.3)}
      ${lid(69, 43, 4.8, 5.2, '#5d8f3f')}`),
  },

  frog: {
    body: svg(`
      <path d="M14 82 C2 80 0 64 10 58 C18 56 22 66 20 78 Z M86 82 C98 80 100 64 90 58 C82 56 78 66 80 78 Z" fill="#438a30"/>
      <circle cx="32" cy="34" r="15" fill="#4f9a3a"/><circle cx="70" cy="34" r="15" fill="#4f9a3a"/>
      <path d="M8 66 C8 46 28 40 50 40 C72 40 92 46 92 66 C92 82 76 90 50 90 C24 90 8 82 8 66 Z" fill="#4f9a3a"/>
      <path d="M26 76 C34 87 66 87 74 76 C70 91 30 91 26 76 Z" fill="#f2d98a" stroke-width="3"/>
      <g stroke="none" fill="#3d7c2c"><circle cx="20" cy="60" r="4"/><circle cx="84" cy="58" r="3.5"/><circle cx="50" cy="48" r="3"/><circle cx="14" cy="72" r="2.5"/></g>
      <circle cx="34" cy="33" r="8" fill="#ffffff" stroke-width="3"/><circle cx="72" cy="33" r="8" fill="#ffffff" stroke-width="3"/>
      ${eye(36, 33, 3.8)}${eye(74, 33, 3.8)}
      <g stroke="none" fill="#1c1d22"><circle cx="56" cy="56" r="1.6"/><circle cx="64" cy="56" r="1.6"/></g>
      <path d="M24 62 Q52 78 82 62" fill="none" stroke-width="3.5"/>
      <g stroke="none" fill="#f08a9b" opacity=".5"><ellipse cx="24" cy="68" rx="5" ry="3"/><ellipse cx="82" cy="66" rx="5" ry="3"/></g>
      ${gloss(26, 50, 7, 3.5, -30, 0.3)}
      ${lid(34, 33, 8, 8, '#4f9a3a')}${lid(72, 33, 8, 8, '#4f9a3a')}`),

  },

  firearcher: {
    body: svg(`
      <path d="${HOOD}" fill="#c8452e"/>
      <path d="M32 58 C32 44 42 36 55 36 C68 36 76 44 76 58 C76 68 68 74 55 74 C42 74 32 68 32 58 Z" fill="#f2c9a0"/>
      ${eyes(52, 55, 15)}
      <path d="M52 66 Q59 71 67 64" fill="none" stroke-width="3"/>
      <path d="M46 47 L57 50 M73 47 L64 50" fill="none" stroke-width="2.6"/>
      <path d="M20 74 C36 80 64 80 80 74" fill="none" stroke-width="3"/>
      <circle cx="54" cy="80" r="3.6" fill="#f2c14e" stroke-width="2.2"/>
      <path d="M28 70 C26 50 34 34 46 26" fill="none" stroke="#8f2d1c" stroke-width="2.5"/>
      <path d="M54 6 C60 2 66 4 68 10" fill="none" stroke-width="3"/>
      <path d="M12 48 L24 40 L24 66 L12 60 Z" fill="#5a4636"/>
      <path d="M11 38 C7 32 10 26 13 22 C14 27 18 28 18 33 C18 37 15 40 11 38 Z" fill="#ff8a2a" stroke-width="2.2"/>
      <path d="M19 36 C16 31 18 26 21 23 C22 27 25 29 25 33 C25 36 22 38 19 36 Z" fill="#ffd34d" stroke-width="2.2"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="42" cy="62" rx="4" ry="2.6"/><ellipse cx="71" cy="62" rx="3.5" ry="2.6"/></g>`),
    weapon: svg(`
      <path d="M40 8 C74 24 74 80 40 96" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M40 8 C74 24 74 80 40 96" fill="none" stroke="#7a3b22" stroke-width="5"/>
      <path d="M40 8 V96" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      <path d="M40 22 C33 14 37 6 42 0 C43 7 50 9 49 17 C48 23 43 25 40 22 Z" fill="#ff8a2a" stroke-width="2.5"/>
      <path d="M42 19 C39 15 41 11 43 8 C44 12 47 13 46 17 C46 19 44 20 42 19 Z" fill="#ffd34d" stroke="none"/>`),
  },

  skunk: {
    body: svg(`
      <path d="M34 80 C8 78 0 46 14 26 C24 10 48 8 58 22 C64 32 58 44 48 44 C42 44 38 38 42 32 C32 30 26 44 32 56 C36 64 44 68 50 68 Z" fill="#26262e"/>
      <path d="M30 70 C14 62 12 40 22 28 C30 18 46 16 52 26" fill="none" stroke="#f4f1e6" stroke-width="7"/>
      <path d="M36 88 C30 70 40 54 58 52 C74 50 90 58 94 68 C95 74 90 77 86 77 C86 86 76 90 62 90 Z" fill="#2e2e38"/>
      <path d="M44 62 C54 54 68 52 80 56" fill="none" stroke="#f4f1e6" stroke-width="6"/>
      <path d="M70 52 L72 44 L78 51 Z" fill="#2e2e38" stroke-width="3"/>
      <circle cx="93" cy="68" r="3.6" fill="#f08fa6" stroke-width="2.5"/>
      ${eye(79, 63, 3.8)}
      <path d="M76 74 Q81 78 87 74" fill="none" stroke-width="2.5"/>
      <path d="M77 55 L84 60" fill="none" stroke-width="2.6"/>`, { fit: 0.96 }),
  },

  imp: {
    body: svg(`
      <path d="M26 44 C18 34 14 22 18 10 C24 20 32 26 38 30 Z" fill="#8f1d1d"/>
      <path d="M76 44 C84 34 88 22 84 10 C78 20 70 26 64 30 Z" fill="#8f1d1d"/>
      <path d="M20 62 C20 44 32 30 40 26 C40 18 46 10 52 4 C54 14 62 18 62 26 C72 30 82 44 82 62 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#f2581f"/>
      <path d="M44 28 C44 20 48 16 52 12 C53 18 58 20 58 28 C56 34 46 34 44 28 Z" fill="#ffd34d" stroke="none"/>
      <path d="M30 84 C40 76 62 76 72 84 C64 90 38 90 30 84 Z" fill="#ffb347" stroke="none" opacity=".7"/>
      <path d="M12 58 L22 52 L22 66 Z M90 58 L80 52 L80 66 Z" fill="#f2581f" stroke-width="3"/>
      <ellipse cx="41" cy="55" rx="7" ry="8" fill="#fff6c9" stroke-width="2.5"/><ellipse cx="63" cy="55" rx="7" ry="8" fill="#fff6c9" stroke-width="2.5"/>
      ${eye(43, 56, 3.4)}${eye(65, 56, 3.4)}
      ${lid(41, 55, 7, 8, '#f2581f')}${lid(63, 55, 7, 8, '#f2581f')}
      <path d="M33 45 L47 49 M71 45 L57 49" fill="none" stroke-width="3"/>
      <path d="M36 68 C44 80 60 80 68 68 C58 72 46 72 36 68 Z" fill="#5a0f0f" stroke-width="2.6"/>
      <path d="M42 70.5 L45 75 L48 71.5 M56 71.5 L59 75 L62 70.5" fill="#ffffff" stroke-width="1.6"/>`),
  },

  worm: {
    body: svg(`
      <path d="M20 92 C10 62 18 32 44 16 C62 6 88 14 92 36 C95 54 86 66 74 70 C78 80 76 88 72 92 Z" fill="#d9b27a"/>
      <path d="M14 74 C30 81 58 81 75 75 M15 56 C28 62 44 65 56 64 M22 38 C28 45 36 50 44 54" fill="none" stroke="#a8844e" stroke-width="3"/>
      <path d="M26 84 L28 89 M48 86 L48 91" fill="none" stroke="#a8844e" stroke-width="2.5"/>
      <circle cx="66" cy="38" r="22" fill="#7a3a3a"/>
      <circle cx="66" cy="38" r="15" fill="#3a1414" stroke-width="3"/>
      <path d="M84.5 33.9 L75.0 38.0 L84.5 42.1 Z M83.4 45.5 L73.3 43.3 L78.6 52.3 Z M75.7 54.4 L68.8 46.6 L67.8 56.9 Z M64.2 56.9 L63.2 46.6 L56.3 54.4 Z M53.4 52.3 L58.7 43.3 L48.6 45.5 Z M47.5 42.1 L57.0 38.0 L47.5 33.9 Z M48.6 30.5 L58.7 32.7 L53.4 23.7 Z M56.3 21.6 L63.2 29.4 L64.2 19.1 Z M67.8 19.1 L68.8 29.4 L75.7 21.6 Z M78.6 23.7 L73.3 32.7 L83.4 30.5 Z" fill="#f4f1e6" stroke-width="2"/>
      <circle cx="66" cy="38" r="5.5" fill="#170b0b" stroke="none"/>
      <path d="M80 58 C80 64 78 68 80 72" fill="none" stroke="#bfe0f2" stroke-width="3"/>
      ${gloss(28, 50, 8, 4, -55, 0.35)}`),
  },

  /* ---------------- the first wave of new units ---------------- */
  lancer: {
    body: svg(`
      <path d="M14 62 C4 64 2 76 8 86" fill="none" stroke="#3a2412" stroke-width="6"/>
      <path d="M14 66 C14 52 26 46 46 46 L70 46 C82 46 88 54 88 66 L88 78 C88 88 78 91 51 91 C24 91 14 88 14 78 Z" fill="#9a6a3a"/>
      <path d="M14 70 C34 77 68 77 88 70 L88 78 C88 88 78 91 51 91 C24 91 14 88 14 78 Z" fill="#c8453a"/>
      <path d="M30 74 V90 M51 76 V91 M72 74 V90" fill="none" stroke="#f2c14e" stroke-width="3"/>
      <path d="M66 52 C68 38 74 26 84 22 L96 32 C99 38 98 44 92 46 L84 44 C82 52 80 58 76 62 Z" fill="#9a6a3a"/>
      <path d="M84 22 L82 11 L91 19 Z" fill="#9a6a3a" stroke-width="3"/>
      <path d="M72 26 C65 33 63 43 65 52" fill="none" stroke="#3a2412" stroke-width="6"/>
      ${eye(88, 31, 2.8)}
      <path d="M93 40 L97 39" fill="none" stroke-width="2.5"/>
      <path d="M34 52 C34 34 40 26 50 26 C60 26 66 34 66 52 Z" fill="#c9ced8"/>
      <path d="M36 28 C36 13 42 7 51 7 C60 7 66 13 66 28 Z" fill="#c9ced8"/>
      <path d="M48 17 H66 V25 H48 Z" fill="#2a2c36" stroke-width="2.5"/>
      <g stroke="none" fill="#9fd6f2"><circle cx="54" cy="21" r="1.8"/><circle cx="61" cy="21" r="1.8"/></g>
      <path d="M50 8 C42 -3 62 -4 67 2 C61 2 57 4 55 9 Z" fill="#e2574c" stroke-width="3"/>
      ${line('M34 44 C44 48 56 48 66 44', '#f2c14e', 2.2)}`, { fit: 0.95 }),
    weapon: svg(`
      <path d="M50 98 V10" fill="none" stroke="#1c1d22" stroke-width="9"/>
      <path d="M50 98 V10" fill="none" stroke="#b9793d" stroke-width="4.5"/>
      <path d="M44 16 L50 0 L56 16 Z" fill="#e6e9f0" stroke-width="3"/>
      <path d="M52 20 L68 27 L52 34 Z" fill="#e2574c" stroke-width="3"/>
      <path d="M39 58 H61 L56 72 H44 Z" fill="#c9ced8" stroke-width="3"/>`),
  },

  crossbow: {
    body: svg(`
      ${person(SKIN, '#5f7186')}
      <path d="M40 73 V90 M62 73 V90" fill="none" stroke-width="3"/>
      <path d="M10 41 C28 47 76 47 94 41 C90 35 81 33 75 33 C73 18 63 11 52 11 C41 11 31 18 29 33 C23 33 14 35 10 41 Z" fill="#aab2c0"/>
      <path d="M29 33 C42 37.5 62 37.5 75 33" fill="none" stroke-width="2.5"/>
      <path d="M40 16 C36 20 34 25 33 30" fill="none" stroke="#ffffff" stroke-width="3" opacity=".7"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="62" rx="4.5" ry="2.8"/><ellipse cx="74" cy="61" rx="4" ry="2.8"/></g>
      ${eyes(50, 54, 16)}
      <path d="M53 65 H65" fill="none" stroke-width="3"/>
      <path d="M12 52 L24 46 L24 70 L12 64 Z" fill="#7a5236"/>
      <path d="M15 49 V40 M20 47 V38" fill="none" stroke="#e6e9f0" stroke-width="3"/>`),
    weapon: svg(`
      <path d="M45 94 V28 H55 V94 Z" fill="#8a5a36"/>
      ${line('M20 36 C30 16 70 16 80 36', '#c9ced8', 4.5)}
      <path d="M20 36 L50 50 L80 36" fill="none" stroke="#f4f1e6" stroke-width="2"/>
      <path d="M50 48 V10" fill="none" stroke="#1c1d22" stroke-width="6"/>
      <path d="M50 48 V10" fill="none" stroke="#e6e9f0" stroke-width="2.5"/>
      <path d="M46 12 L50 2 L54 12 Z" fill="#e6e9f0" stroke-width="2.5"/>`),
  },

  javelin: {
    body: svg(`
      ${person(SKIN, '#c8693a')}
      <path d="M40 73 V90 M62 73 V90" fill="none" stroke-width="3"/>
      ${dome(24)}
      <path d="M24 46 C22 26 37 15 52 15 C67 15 80 24 79 44 C71 35 61 32 51 33 C40 34 31 38 24 46 Z" fill="#3a2a20"/>
      ${line('M25 42 C38 34 62 31 79 39', '#f4f1e6', 2.6)}
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="62" rx="4.5" ry="2.8"/><ellipse cx="74" cy="61" rx="4" ry="2.8"/></g>
      ${eyes(50, 54, 16)}
      ${smile(53, 63, 13)}
      <circle cx="18" cy="64" r="13" fill="#b9793d"/>
      <circle cx="18" cy="64" r="4.5" fill="#c9ced8" stroke-width="2.5"/>`),
    weapon: svg(`
      <path d="M50 98 V16" fill="none" stroke="#1c1d22" stroke-width="7.5"/>
      <path d="M50 98 V16" fill="none" stroke="#c9a26b" stroke-width="3.5"/>
      <path d="M44 22 C44 12 48 6 50 0 C52 6 56 12 56 22 L50 28 Z" fill="#e6e9f0" stroke-width="3"/>
      <path d="M46 56 H54 M46 62 H54" fill="none" stroke="#7a5236" stroke-width="3"/>`),
  },

  axeman: {
    body: svg(`
      <path d="${TALL}" fill="${SKIN}"/>
      <path d="M20 66 C36 73 66 73 82 66 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#6b4a2e"/>
      <path d="${fluff(51, 68, 33, 7, 14)}" fill="#d9cdb8" stroke-width="2.5"/>
      <path d="M22 44 C22 26 36 16 52 16 C68 16 80 26 80 42 C68 36 36 36 22 44 Z" fill="#7a5236"/>
      <path d="M22 44 C36 36 68 36 80 42" fill="none" stroke="#c9ced8" stroke-width="4"/>
      <circle cx="52" cy="30" r="3" fill="#c9ced8" stroke-width="2"/>
      ${eyes(48, 50, 17)}
      <path d="M36 56 C40 78 68 78 78 56 C70 62 62 60 57 57 C52 60 44 62 36 56 Z" fill="#c2622d"/>
      <path d="M46 66 V73 M57 67 V75 M68 66 V73" fill="none" stroke="#8f4420" stroke-width="2.2"/>
      <path d="M40 44 L52 47 M74 44 L62 47" fill="none" stroke-width="3"/>`, { fit: 0.95 }),
    weapon: svg(`
      <path d="M50 96 V14" fill="none" stroke="#1c1d22" stroke-width="9"/>
      <path d="M50 96 V14" fill="none" stroke="#8a5a36" stroke-width="4.5"/>
      <path d="M50 12 C34 6 22 12 18 26 C22 40 34 46 50 40 Z" fill="#dfe3ec"/>
      <path d="M50 12 C66 6 78 12 82 26 C78 40 66 46 50 40 Z" fill="#dfe3ec"/>
      <path d="M24 26 C28 34 38 38 46 36 M76 26 C72 34 62 38 54 36" fill="none" stroke="#8d93a3" stroke-width="2"/>
      <path d="M46 8 H54 V44 H46 Z" fill="#8a5a36" stroke-width="3"/>`),
  },

  bearer: {
    body: svg(`
      ${person(SKIN, '#f4f1e6')}
      <path d="M40 72 L51 90 L62 72" fill="#f2c14e" stroke-width="3"/>
      <path d="M12 38 C30 46 74 44 90 34 C84 30 78 30 72 30 C68 16 58 12 48 13 C36 14 28 22 28 33 C22 33 16 35 12 38 Z" fill="#8a3ab0"/>
      <path d="M28 33 C42 37 60 36 72 30" fill="none" stroke="#f2c14e" stroke-width="3"/>
      <path d="M34 24 C22 12 10 14 6 24 C16 20 24 24 30 30 Z" fill="#f4f1e6" stroke-width="3"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="62" rx="4.5" ry="2.8"/><ellipse cx="74" cy="61" rx="4" ry="2.8"/></g>
      ${eyes(50, 54, 16)}
      <path d="M51 62 Q59 71 67 62 Z" fill="#ffffff" stroke-width="2.6"/>`),
    weapon: svg(`
      <path d="M50 98 V6" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M50 98 V6" fill="none" stroke="#b9793d" stroke-width="4"/>
      <path d="M52 8 H92 L84 22 L92 36 H52 Z" fill="#f2c14e"/>
      <path d="M62 14 L66 20 L73 21 L68 26 L69 33 L62 29.5" fill="#f4f1e6" stroke-width="2"/>
      <circle cx="50" cy="5" r="5" fill="#f2c14e" stroke-width="3"/>`),
  },

  builder: {
    body: svg(`
      ${person(SKIN, '#8a6a4a')}
      <path d="M34 70 C40 74 62 74 68 70 L66 91 L36 91 Z" fill="#c9a26b" stroke-width="3"/>
      <path d="M44 78 H58 V86 H44 Z" fill="none" stroke-width="2.2"/>
      <path d="M24 40 C24 24 36 14 52 14 C68 14 80 24 80 38 L92 40 C92 44 86 46 80 44 C62 40 40 40 24 40 Z" fill="#f2c14e"/>
      <path d="M52 14 V38" fill="none" stroke="#c9952a" stroke-width="2.5"/>
      <path d="M26 36 C40 33 64 33 80 37" fill="none" stroke="#c9952a" stroke-width="2.5"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="62" rx="4.5" ry="2.8"/><ellipse cx="74" cy="61" rx="4" ry="2.8"/></g>
      ${eyes(50, 54, 16)}
      ${smile(53, 63, 13)}
      <path d="M30 48 L22 62" fill="none" stroke="#e2574c" stroke-width="3"/>`),
    weapon: svg(`
      <path d="M50 96 V30" fill="none" stroke="#1c1d22" stroke-width="9"/>
      <path d="M50 96 V30" fill="none" stroke="#9a6a3a" stroke-width="4.5"/>
      <path d="M28 10 H66 L74 18 V28 H28 Z" fill="#8d93a3"/>
      <path d="M34 14 V24" fill="none" stroke="#ffffff" stroke-width="2.5" opacity=".6"/>`),
  },

  frostwizard: wizArt('#3f8fb8', '#e8f8ff', '#bfe9ff'),

  catapult: {
    body: svg(`
      <path d="M12 76 H88 V86 H12 Z" fill="#8a5a36"/>
      <path d="M30 76 L46 34 L56 34 L70 76 Z" fill="#9a6a3a"/>
      <path d="M40 60 H62" fill="none" stroke-width="3"/>
      ${line('M22 26 L72 58', '#b9793d', 5)}
      <path d="M8 22 C8 12 30 12 30 22 C30 32 8 32 8 22 Z" fill="#6b4a2e"/>
      <circle cx="19" cy="17" r="9" fill="#9a9aa6"/>
      <path d="M15 14 L18 18 M22 13 L21 17" fill="none" stroke="#6e6e7a" stroke-width="2"/>
      <path d="M66 52 H82 V66 H66 Z" fill="#6e6e7a"/>
      <circle cx="51" cy="35" r="5" fill="#c9ced8" stroke-width="3"/>
      <circle cx="24" cy="84" r="11" fill="#6b4a2e"/><circle cx="24" cy="84" r="3.5" fill="#c9ced8" stroke-width="2.5"/>
      <circle cx="76" cy="84" r="11" fill="#6b4a2e"/><circle cx="76" cy="84" r="3.5" fill="#c9ced8" stroke-width="2.5"/>
      <path d="M24 73 V95 M13 84 H35 M76 73 V95 M65 84 H87" fill="none" stroke-width="2"/>`, { fit: 0.93 }),
  },

  banshee: {
    body: svg(`
      <path d="M30 30 C8 30 0 52 6 78 C12 64 18 58 26 56 Z" fill="#7fb8ae"/>
      <path d="M26 24 C10 16 2 28 2 40 C10 32 18 32 26 36 Z" fill="#7fb8ae"/>
      <path d="M20 60 C20 30 34 10 53 10 C72 10 84 30 84 60 L84 88 L74 80 L64 91 L54 82 L44 91 L34 80 L22 89 Z" fill="#d9efe9"/>
      <path d="M34 34 C30 22 40 12 53 11 C44 16 40 24 40 34 Z" fill="#7fb8ae" stroke-width="2.5"/>
      <ellipse cx="46" cy="44" rx="6.5" ry="8.5" fill="#22303a" stroke-width="2.5"/>
      <ellipse cx="68" cy="44" rx="6.5" ry="8.5" fill="#22303a" stroke-width="2.5"/>
      <g stroke="none" fill="#9ff3e2"><circle cx="47" cy="46" r="2.2"/><circle cx="69" cy="46" r="2.2"/></g>
      ${lid(46, 44, 6.5, 8.5, '#d9efe9')}${lid(68, 44, 6.5, 8.5, '#d9efe9')}
      <ellipse cx="58" cy="66" rx="7.5" ry="11" fill="#22303a" stroke-width="2.5"/>
      <path d="M38 34 L52 38 M76 34 L62 38" fill="none" stroke-width="2.6"/>
      <path d="M88 52 C93 56 93 64 88 68 M94 46 C101 54 101 66 94 74" fill="none" stroke="#7b5fc4" stroke-width="3"/>
      ${gloss(32, 30, 5, 10, -20, 0.5)}`, { fit: 0.93 }),
  },

  golem: {
    body: svg(`
      <path d="M6 50 C6 40 12 36 22 38 L26 60 C22 66 8 64 6 50 Z" fill="#a8744c"/>
      <path d="M94 50 C94 40 88 36 78 38 L74 60 C78 66 92 64 94 50 Z" fill="#a8744c"/>
      <path d="M20 34 C20 20 30 12 50 12 C70 12 80 20 80 34 L82 78 C82 88 72 91 50 91 C28 91 18 88 18 78 Z" fill="#c08a5e"/>
      <path d="M30 16 L34 26 L28 34 M70 60 L64 68 L70 78 M22 62 L30 66" fill="none" stroke="#7a4f30" stroke-width="2.5"/>
      <circle cx="50" cy="26" r="4.5" fill="none" stroke="#ffd34d" stroke-width="2.6"/>
      <path d="M40 26 H43 M57 26 H60 M50 17 V19" fill="none" stroke="#ffd34d" stroke-width="2.6"/>
      <path d="M32 40 H50 V52 H32 Z" fill="#3a2418" stroke-width="3"/>
      <path d="M58 40 H76 V52 H58 Z" fill="#3a2418" stroke-width="3"/>
      <g stroke="none" fill="#ffd34d"><circle cx="43" cy="46" r="3.4"/><circle cx="69" cy="46" r="3.4"/></g>
      ${lid(41, 46, 9, 6, '#c08a5e')}${lid(67, 46, 9, 6, '#c08a5e')}
      <path d="M38 66 H72" fill="none" stroke-width="4"/>
      <path d="M44 62 V70 M52 62 V70 M60 62 V70 M68 62 V70" fill="none" stroke-width="2.4"/>
      ${gloss(30, 24, 5, 9, -30, 0.3)}`, { fit: 0.94 }),
  },

  troll: {
    body: svg(`
      <path d="M22 40 C10 30 4 34 6 46 C12 44 18 46 24 50 Z" fill="#6f9a5e"/>
      <path d="M82 38 C92 28 98 32 96 44 C90 42 86 44 82 48 Z" fill="#6f9a5e"/>
      <path d="M16 58 C16 30 30 12 52 12 C74 12 86 30 86 58 L86 78 C86 88 76 91 51 91 C26 91 16 88 16 78 Z" fill="#7fae6b"/>
      <path d="M26 20 C34 12 44 10 52 12 C46 16 44 22 46 28 C38 24 32 22 26 20 Z" fill="#4f7a45" stroke-width="2.5"/>
      <path d="M20 74 C36 80 66 80 84 74" fill="none" stroke="#5c8a50" stroke-width="3"/>
      <g stroke="none" fill="#5c8a50"><circle cx="30" cy="66" r="2.6"/><circle cx="76" cy="68" r="2.2"/><circle cx="26" cy="52" r="2"/></g>
      <circle cx="44" cy="44" r="6.5" fill="#fff6c9" stroke-width="2.5"/><circle cx="68" cy="44" r="6.5" fill="#fff6c9" stroke-width="2.5"/>
      ${eye(46, 45, 3)}${eye(70, 45, 3)}
      ${lid(44, 44, 6.5, 6.5, '#7fae6b')}${lid(68, 44, 6.5, 6.5, '#7fae6b')}
      <path d="M36 35 L50 39 M76 35 L62 39" fill="none" stroke-width="3.5"/>
      <path d="M50 46 C48 58 52 66 60 66 C68 66 70 58 66 48 Z" fill="#6f9a5e" stroke-width="3"/>
      <path d="M38 72 C48 78 68 78 78 72" fill="none" stroke-width="3.5"/>
      <path d="M42 74 L44 66 L48 75 Z M70 75 L73 66 L76 73 Z" fill="#fff6c9" stroke-width="2.2"/>`, { fit: 0.93 }),
  },

  harpy: {
    body: svg(`
      <path d="M36 52 C20 44 8 26 4 8 C16 14 24 16 30 16 C28 10 30 6 32 2 C40 12 46 26 46 44 Z" fill="#8a5fa8"/>
      <path d="M12 16 C18 26 26 34 36 40 M22 14 C28 22 34 28 42 32" fill="none" stroke="#5f3f7a" stroke-width="2.5"/>
      <path d="M68 52 C80 44 90 30 96 14 C88 18 82 18 76 18 C78 12 76 8 74 4 C66 14 60 26 60 44 Z" fill="#8a5fa8"/>
      <path d="M26 64 C26 44 38 34 53 34 C68 34 80 44 80 64 L80 76 C80 86 70 91 53 91 C36 91 26 86 26 76 Z" fill="#a877c4"/>
      <path d="M34 70 C40 76 46 76 50 70 C54 76 60 76 64 70 C68 76 74 76 78 70 L78 78 C76 88 68 91 53 91 C38 91 30 88 28 78 Z" fill="#e9d9f2" stroke-width="2.5"/>
      <path d="M36 50 C36 40 44 34 54 34 C66 34 74 40 74 50 C74 58 66 62 55 62 C44 62 36 58 36 50 Z" fill="${SKIN}"/>
      <path d="M32 44 C28 30 40 22 54 24 C66 24 78 32 76 44 C70 36 62 34 54 36 C46 34 38 36 32 44 Z" fill="#3a2a40"/>
      <path d="M34 30 L28 22 M44 26 L42 16 M58 25 L62 15 M70 30 L78 24" fill="none" stroke="#3a2a40" stroke-width="3"/>
      ${eyes(49, 48, 13, 3.4)}
      <path d="M43 42 L52 45 M68 42 L60 45" fill="none" stroke-width="2.6"/>
      <path d="M53 52 L62 55 L53 59 Z" fill="#f2c14e" stroke-width="2.4"/>`, { fit: 0.95 }),
  },

  minotaur: {
    body: svg(`
      <path d="M30 24 C16 22 6 12 8 0 C14 8 22 12 34 14 Z" fill="#f4ead2"/>
      <path d="M72 24 C86 22 96 12 94 0 C88 8 80 12 68 14 Z" fill="#f4ead2"/>
      <path d="M16 62 C16 46 24 40 34 38 L68 38 C78 40 86 46 86 62 L86 78 C86 88 76 91 51 91 C26 91 16 88 16 78 Z" fill="#8a5a3c"/>
      <path d="M24 34 C24 18 36 10 51 10 C66 10 78 18 78 34 C78 50 70 62 51 62 C32 62 24 50 24 34 Z" fill="#9a6a48"/>
      <path d="M24 30 C14 28 10 34 14 42 C18 38 22 38 26 40 Z" fill="#9a6a48" stroke-width="3"/>
      <path d="M78 30 C88 28 92 34 88 42 C84 38 80 38 76 40 Z" fill="#9a6a48" stroke-width="3"/>
      <path d="M38 12 C44 18 58 18 64 12 C58 8 44 8 38 12 Z" fill="#5a3a26" stroke-width="2.5"/>
      <path d="M36 52 C36 44 42 40 52 40 C62 40 70 44 70 52 C70 60 62 66 53 66 C44 66 36 60 36 52 Z" fill="#e3c3a2"/>
      <g stroke="none" fill="#5a3a26"><ellipse cx="46" cy="52" rx="2.6" ry="3.4"/><ellipse cx="60" cy="52" rx="2.6" ry="3.4"/></g>
      <path d="M45 58 C45 68 61 68 61 58" fill="none" stroke="#f2c14e" stroke-width="3.5"/>
      <circle cx="40" cy="32" r="5" fill="#fff6c9" stroke-width="2.5"/><circle cx="64" cy="32" r="5" fill="#fff6c9" stroke-width="2.5"/>
      ${eye(41.5, 33, 2.6)}${eye(65.5, 33, 2.6)}
      ${lid(40, 32, 5, 5, '#9a6a48')}${lid(64, 32, 5, 5, '#9a6a48')}
      <path d="M32 24 L46 29 M72 24 L58 29" fill="none" stroke-width="3.5"/>
      <path d="M20 72 C36 78 66 78 84 72" fill="none" stroke="#6b4228" stroke-width="3"/>`, { fit: 0.92 }),
  },

  crypt: {
    body: svg(`
      <path d="M14 40 H86 V91 H14 Z" fill="#b9b4a8"/>
      <path d="M6 42 L50 8 L94 42 Z" fill="#cfc8bb"/>
      <path d="M14 56 H86 M14 74 H34 M66 74 H86 M26 40 V56 M74 40 V56 M20 56 V74 M80 56 V74" fill="none" stroke="#8d877b" stroke-width="2"/>
      <path d="M36 91 V60 C36 48 64 48 64 60 V91 Z" fill="#1f1c24"/>
      <path d="M50 16 V34 M43 23 H57" fill="none" stroke="#6e6a62" stroke-width="4"/>
      <path d="M40 80 C40 74 44 72 46 76 C46 70 50 70 51 75 C52 70 56 71 56 76 C58 73 61 75 60 80 L60 91 H40 Z" fill="#f4f1e6" stroke-width="2.5"/>
      <g stroke="none" fill="#9ff3e2"><circle cx="45" cy="66" r="2.4"/><circle cx="55" cy="66" r="2.4"/></g>
      <path d="M16 46 C24 44 28 48 30 54 M84 62 C78 62 76 66 76 70" fill="none" stroke="#6f9a5e" stroke-width="3"/>`, { fit: 0.94 }),
  },

  hydra: {
    body: svg(`
      <path d="M10 76 C10 62 26 54 50 54 C74 54 90 62 90 76 C90 88 76 91 50 91 C24 91 10 88 10 76 Z" fill="#4f9a5b"/>
      <path d="M26 62 C22 48 14 40 12 30 C10 20 18 14 26 16 L30 28 C28 36 34 46 40 58 Z" fill="#4f9a5b"/>
      <path d="M44 58 C44 42 40 30 42 20 C44 8 56 6 62 12 L60 26 C56 34 58 44 60 58 Z" fill="#5fae6a"/>
      <path d="M62 60 C68 48 70 40 72 32 C74 22 84 18 92 24 L88 36 C82 40 80 50 76 62 Z" fill="#4f9a5b"/>
      <path d="M12 30 C6 24 8 12 18 10 C28 8 36 14 34 22 C32 28 24 32 12 30 Z" fill="#5fae6a"/>
      <path d="M42 20 C38 12 42 2 52 2 C62 2 70 8 68 16 C66 22 56 26 42 20 Z" fill="#6cbf78"/>
      <path d="M72 32 C68 24 72 14 82 14 C92 14 98 20 96 28 C94 34 84 38 72 32 Z" fill="#5fae6a"/>
      ${eye(24, 17, 2.6)}${eye(58, 9, 2.6)}${eye(88, 21, 2.6)}
      <path d="M20 26 L30 24 M24 25 L25 29 M50 18 L64 16 M56 17 L57 21 M80 30 L93 28 M86 29 L87 33" fill="none" stroke-width="2.2"/>
      <path d="M34 20 L40 18 L36 24 M68 12 L75 10 L71 16 M96 24 L100 20" fill="none" stroke="#e2574c" stroke-width="2.4"/>
      <path d="M20 78 C34 84 66 84 80 78 M24 68 C36 72 64 72 76 68" fill="none" stroke="#3b7a45" stroke-width="2.5"/>
      <g stroke="none" fill="#3b7a45"><circle cx="18" cy="42" r="2"/><circle cx="50" cy="40" r="2"/><circle cx="74" cy="48" r="2"/></g>`, { fit: 0.9 }),
  },

  doppelganger: {
    body: svg(`
      ${person('#c4c2d0', '#5f5c72')}
      <path d="M40 73 V90 M62 73 V90" fill="none" stroke-width="3"/>
      ${dome(22).replace(SKIN, '#c4c2d0')}
      <path d="M26 52 C26 30 38 20 52 20 C66 20 78 30 78 52 Z" fill="#c4c2d0" stroke="none" no-shade="1"/>
      <path d="M27 54 C25 30 38 19 52 19 C66 19 79 30 77 54" fill="none" stroke-width="4"/>
      <path d="M52 20 C66 20 78 30 78 50 C78 62 70 70 54 70 Z" fill="#f4f1e6" stroke-width="3"/>
      <path d="M58 44 C62 40 68 40 72 44 C68 48 62 48 58 44 Z" fill="#1c1d22" stroke-width="2"/>
      <path d="M58 58 C62 62 68 62 72 56" fill="none" stroke-width="2.6"/>
      ${eye(42, 48, 3.6)}
      <path d="M36 62 H46" fill="none" stroke-width="2.6"/>
      <path d="M8 30 C8 24 14 22 17 26 C19 29 15 31 14 34 M14 39 V40" fill="none" stroke="#7b2ff7" stroke-width="3"/>`),
  },

  /* ---------------- the second wave ---------------- */
  longbow: {
    body: svg(`
      <path d="${HOOD}" fill="#7a6a3a"/>
      <path d="M32 58 C32 44 42 36 55 36 C68 36 76 44 76 58 C76 68 68 74 55 74 C42 74 32 68 32 58 Z" fill="${SKIN}"/>
      ${eyes(52, 55, 15)}
      <path d="M53 66 H64" fill="none" stroke-width="3"/>
      <path d="M20 74 C36 80 64 80 80 74" fill="none" stroke-width="3"/>
      <path d="M28 70 C26 50 34 34 46 26" fill="none" stroke="#5a4d28" stroke-width="2.5"/>
      <path d="M54 6 C60 2 66 4 68 10" fill="none" stroke-width="3"/>
      <path d="M10 44 L24 38 L24 70 L10 62 Z" fill="#9a6a3a"/>
      <path d="M13 40 L9 28 M18 38 L16 26 M22 37 L22 25" fill="none" stroke="#f4f1e6" stroke-width="3"/>`),
    weapon: svg(`
      <path d="M42 0 C82 22 82 82 42 100" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M42 0 C82 22 82 82 42 100" fill="none" stroke="#8a5a36" stroke-width="5"/>
      <path d="M42 0 V100" fill="none" stroke="#f4f1e6" stroke-width="2"/>`),
  },

  hoplite: {
    body: svg(`
      <path d="M44 16 C40 0 60 -4 72 6 C64 8 58 12 56 20 Z" fill="#c8453a"/>
      <path d="M20 58 C20 30 32 14 50 14 C68 14 82 30 82 58 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#c9a24e"/>
      <path d="M40 36 H82 V58 H62 V46 H54 V58 H40 Q34 46 40 36 Z" fill="#2a2c36"/>
      <g stroke="none" fill="#ffffff"><circle cx="48" cy="46" r="4"/><circle cx="70" cy="46" r="4"/></g>
      <g stroke="none" fill="#1c1d22"><circle cx="49" cy="47" r="2"/><circle cx="71" cy="47" r="2"/></g>
      ${lid(48, 46, 4.2, 4.2, '#2a2c36')}${lid(70, 46, 4.2, 4.2, '#2a2c36')}
      <circle cx="28" cy="66" r="19" fill="#b9793d"/>
      <circle cx="28" cy="66" r="12" fill="#c8453a" stroke-width="3"/>
      <path d="M22 60 L28 74 L34 60" fill="none" stroke="#f4f1e6" stroke-width="3"/>`, { fit: 0.95 }),
    weapon: svg(`
      <path d="M50 98 V14" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M50 98 V14" fill="none" stroke="#9a6a3a" stroke-width="4"/>
      <path d="M43 20 C43 10 48 5 50 0 C52 5 57 10 57 20 L50 28 Z" fill="#e6e9f0" stroke-width="3"/>`),
  },

  netter: {
    body: svg(`
      ${person(SKIN, '#7a5236')}
      ${dome(24)}
      <path d="M26 44 C26 28 38 20 52 20 C66 20 78 28 78 42 C70 38 60 36 52 36 C42 36 34 38 26 44 Z" fill="#aab2c0"/>
      <path d="M52 20 V36" fill="none" stroke="#6e7686" stroke-width="2.5"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="62" rx="4.5" ry="2.8"/><ellipse cx="74" cy="61" rx="4" ry="2.8"/></g>
      ${eyes(50, 54, 16)}
      ${smile(53, 63, 13)}
      <path d="M4 56 C4 48 26 48 26 56 L24 84 C18 88 10 88 6 84 Z" fill="#d9cdb8" stroke-width="3"/>
      <path d="M6 62 H24 M6 70 H24 M6 78 H24 M11 54 V86 M19 54 V86" fill="none" stroke="#8d877b" stroke-width="1.8"/>
      <path d="M22 70 C36 76 66 76 80 70" fill="none" stroke="#c9a24e" stroke-width="4"/>`),
    weapon: svg(`
      <path d="M50 98 V30" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M50 98 V30" fill="none" stroke="#9a6a3a" stroke-width="4"/>
      <path d="M32 4 V24 Q32 32 50 32 Q68 32 68 24 V4 M50 2 V32" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M32 4 V24 Q32 32 50 32 Q68 32 68 24 V4 M50 2 V32" fill="none" stroke="#c9ced8" stroke-width="3.5"/>`),
  },

  assassin: {
    body: svg(`
      <path d="${HOOD}" fill="#3a2f4a"/>
      <path d="M34 50 C36 42 46 40 56 40 C68 40 76 44 76 52 C70 60 44 60 34 50 Z" fill="${SKIN}"/>
      ${eyes(50, 50, 15, 3.4)}
      <path d="M40 43 L54 46 M74 43 L62 46" fill="none" stroke-width="2.8"/>
      <path d="M32 58 C44 66 66 66 78 56 L80 72 C64 80 40 80 22 72 Z" fill="#8a1c3a" stroke-width="3"/>
      <path d="M20 76 C36 82 64 82 80 76" fill="none" stroke-width="3"/>
      <path d="M28 70 C26 50 34 34 46 26" fill="none" stroke="#241c30" stroke-width="2.5"/>
      <path d="M54 6 C60 2 66 4 68 10" fill="none" stroke-width="3"/>`),
    weapon: svg(`
      <path d="M45 62 V26 L50 8 L55 26 V62 Z" fill="#e6e9f0"/>
      <path d="M38 62 H62 V68 H38 Z" fill="#3a2f4a"/>
      <path d="M47 68 H53 V84 H47 Z" fill="#8a1c3a"/>`),
  },

  priest: {
    body: svg(`
      <path d="${TALL}" fill="#f4f1e6"/>
      <path d="M40 40 H64 V91 H40 Z" fill="#8a3ab0" stroke-width="3"/>
      <path d="M52 50 V72 M45 57 H59" fill="none" stroke="#f2c14e" stroke-width="3.5"/>
      <path d="M32 40 C32 30 42 24 53 24 C66 24 76 30 76 42 C76 50 68 54 55 54 C42 54 32 50 32 40 Z" fill="${SKIN}"/>
      ${eyes(50, 40, 15, 3.4)}
      ${smile(52, 47, 11)}
      <path d="M36 28 L52 2 L68 28 Z" fill="#f4f1e6"/>
      <path d="M52 10 V22 M47 15 H57" fill="none" stroke="#f2c14e" stroke-width="3"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="46" rx="4" ry="2.5"/><ellipse cx="72" cy="46" rx="3.5" ry="2.5"/></g>`, { fit: 0.95 }),
    weapon: svg(`
      <path d="M50 98 V10" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M50 98 V10" fill="none" stroke="#f2c14e" stroke-width="4"/>
      <path d="M32 26 H68" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M32 26 H68" fill="none" stroke="#f2c14e" stroke-width="4"/>`),
  },

  grenadier: {
    body: svg(`
      ${person(SKIN, '#a8322e')}
      <path d="M40 73 V90 M62 73 V90" fill="none" stroke-width="3"/>
      <path d="M28 40 C24 16 40 2 54 2 C68 2 80 16 76 40 C62 34 42 34 28 40 Z" fill="#2a2c36"/>
      <path d="M28 40 C42 34 62 34 76 40" fill="none" stroke="#f2c14e" stroke-width="4"/>
      <circle cx="52" cy="22" r="5" fill="#f2c14e" stroke-width="2.5"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="62" rx="4.5" ry="2.8"/><ellipse cx="74" cy="61" rx="4" ry="2.8"/></g>
      ${eyes(50, 54, 16)}
      <path d="M46 62 C52 58 62 58 70 62" fill="none" stroke="#5a3a26" stroke-width="4"/>
      <path d="M22 70 L80 80 M80 70 L22 80" fill="none" stroke="#f4f1e6" stroke-width="3"/>`, { fit: 0.96 }),
    weapon: svg(`
      <circle cx="50" cy="44" r="20" fill="#2a2c36"/>
      <path d="M44 22 H56 V28 H44 Z" fill="#6e7686" stroke-width="3"/>
      <path d="M50 22 C50 12 58 12 60 6" fill="none" stroke="#c9a26b" stroke-width="3.5"/>
      <circle cx="61" cy="5" r="4" fill="#ffd34d" stroke-width="2"/>
      ${gloss(42, 36, 5, 8, -30, 0.35)}`),
  },

  sapper: {
    body: svg(`
      ${person(SKIN, '#5a5046')}
      <path d="M40 73 V90 M62 73 V90" fill="none" stroke-width="3"/>
      <path d="M22 40 C22 22 36 12 52 12 C68 12 82 22 82 40 Z" fill="#6e6a62"/>
      <path d="M18 40 H86" fill="none" stroke-width="5"/>
      <path d="M46 14 H58 V26 H46 Z" fill="#ffd34d" stroke-width="2.5"/>
      <g stroke="none" fill="#3a3028" opacity=".45"><ellipse cx="38" cy="60" rx="5" ry="3"/><ellipse cx="72" cy="64" rx="4" ry="2.5"/></g>
      ${eyes(50, 54, 16)}
      <path d="M51 62 Q59 70 67 62 Z" fill="#ffffff" stroke-width="2.6"/>
      <path d="M8 58 H26 V84 H8 Z" fill="#c8453a"/>
      <path d="M8 66 H26 M8 76 H26" fill="none" stroke-width="2.2"/>
      <path d="M17 58 C17 50 24 50 24 44" fill="none" stroke="#c9a26b" stroke-width="3"/>`),
    weapon: svg(`
      <path d="M40 30 H60 V84 H40 Z" fill="#c8453a"/>
      <path d="M40 44 H60 M40 68 H60" fill="none" stroke-width="2.5"/>
      <path d="M50 30 C50 18 60 18 60 8" fill="none" stroke="#c9a26b" stroke-width="3.5"/>
      <circle cx="60" cy="6" r="4.5" fill="#ffd34d" stroke-width="2"/>`),
  },

  alchemist: {
    body: svg(`
      ${person(SKIN, '#3f6a5a')}
      <path d="M36 70 C42 74 62 74 68 70 L66 91 L38 91 Z" fill="#c9a26b" stroke-width="3"/>
      ${dome(22)}
      <path d="M24 44 C22 30 30 22 36 24 C34 16 44 12 50 16 C56 10 68 12 68 20 C76 18 82 28 78 42 C72 32 60 30 51 32 C40 32 30 36 24 44 Z" fill="#d9d5cc"/>
      <g fill="rgba(170,230,255,.45)" stroke-width="2.6"><circle cx="46" cy="53" r="8"/><circle cx="67" cy="53" r="8"/></g>
      <path d="M54 53 H59" fill="none" stroke-width="2.6"/>
      ${eyes(46, 54, 21, 3)}
      <path d="M50 66 Q58 70 66 66" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#8fe36b"><circle cx="45" cy="80" r="2.2"/><circle cx="58" cy="84" r="1.8"/></g>`),
    weapon: svg(`
      <path d="M44 14 H56 V34 L68 58 C72 68 66 76 50 76 C34 76 28 68 32 58 L44 34 Z" fill="#bfe6ff"/>
      <path d="M35 56 H65 L68 60 C72 68 66 76 50 76 C34 76 28 68 32 60 Z" fill="#3a3246" stroke-width="3"/>
      <path d="M40 12 H60" fill="none" stroke-width="5"/>
      <g stroke="none" fill="#8a7fa0"><circle cx="45" cy="66" r="2.4"/><circle cx="56" cy="62" r="1.8"/></g>`),
  },

  goblin: {
    body: svg(`
      <path d="M24 46 C10 40 2 30 2 20 C12 24 22 30 30 38 Z" fill="#7fae4a"/>
      <path d="M78 46 C90 40 98 30 98 20 C88 24 80 30 72 38 Z" fill="#7fae4a"/>
      <path d="M20 58 C20 34 34 22 51 22 C68 22 82 34 82 58 L82 76 C82 88 72 91 51 91 C30 91 20 88 20 76 Z" fill="#8fc255"/>
      <path d="M20 72 C36 79 66 79 82 72 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#7a5236"/>
      <ellipse cx="40" cy="48" rx="8" ry="9" fill="#fff6c9" stroke-width="2.5"/><ellipse cx="64" cy="48" rx="8" ry="9" fill="#fff6c9" stroke-width="2.5"/>
      ${eye(42, 50, 3.6)}${eye(66, 50, 3.6)}
      ${lid(40, 48, 8, 9, '#8fc255')}${lid(64, 48, 8, 9, '#8fc255')}
      <path d="M32 38 L46 42 M72 38 L58 42" fill="none" stroke-width="3"/>
      <path d="M38 64 C46 72 58 72 68 64 C58 68 48 68 38 64 Z" fill="#3a1f1f" stroke-width="2.6"/>
      <path d="M44 66.5 L46 71 L49 67 Z M58 67 L61 71 L63 66.5 Z" fill="#ffffff" stroke-width="1.6"/>`),
    weapon: svg(`
      <path d="M46 60 V30 L44 20 L50 6 L56 22 L54 30 V60 Z" fill="#b8bcc6"/>
      <path d="M40 60 H60 V66 H40 Z" fill="#5a3a26"/>
      <path d="M47 66 H53 V82 H47 Z" fill="#7a5236"/>`),
  },

  mummy: {
    body: svg(`
      <path d="${TALL}" fill="#e3d9bf"/>
      <path d="M21 34 C40 40 62 40 81 34 M20 48 C40 42 62 42 82 48 M20 60 C40 66 62 66 82 60 M21 72 C40 78 62 78 82 72 M26 26 C40 30 62 30 76 26 M22 84 C40 88 62 88 80 84" fill="none" stroke="#a89878" stroke-width="2.5"/>
      <path d="M34 44 C34 38 44 36 56 36 C68 36 78 38 78 46 C78 52 68 54 56 54 C44 54 34 52 34 44 Z" fill="#2a2418" stroke-width="3"/>
      <g stroke="none" fill="#b8f04a"><circle cx="48" cy="45" r="3.4"/><circle cx="66" cy="45" r="3.4"/></g>
      ${lid(48, 45, 5, 4.5, '#e3d9bf')}${lid(66, 45, 5, 4.5, '#e3d9bf')}
      <path d="M80 62 C90 66 92 76 88 84 M22 78 C12 80 10 88 14 92" fill="none" stroke="#e3d9bf" stroke-width="4"/>
      <path d="M80 62 C90 66 92 76 88 84 M22 78 C12 80 10 88 14 92" fill="none" stroke="#a89878" stroke-width="1.5"/>`, { fit: 0.95 }),
  },

  siren: {
    body: svg(`
      <path d="M6 82 C6 70 26 64 50 64 C74 64 94 70 94 82 C94 90 80 92 50 92 C20 92 6 90 6 82 Z" fill="#8d877b"/>
      <path d="M30 70 C22 60 8 62 4 50 C14 52 20 48 24 44 C30 50 38 58 42 68 Z" fill="#3aa7a0"/>
      <path d="M30 66 C30 56 40 52 52 52 C66 52 74 58 74 68 C74 78 64 82 52 82 C40 82 30 78 30 66 Z" fill="#3aa7a0"/>
      <path d="M38 62 C44 66 60 66 68 62 M36 70 C44 75 60 75 70 70" fill="none" stroke="#2a7f7a" stroke-width="2.4"/>
      <path d="M36 44 C36 30 44 22 55 22 C66 22 74 30 74 44 C74 54 66 60 55 60 C44 60 36 54 36 44 Z" fill="${SKIN}"/>
      <path d="M30 60 C22 40 30 14 54 12 C76 12 86 30 80 58 C78 44 74 32 62 28 C50 26 40 30 36 40 C34 48 34 54 30 60 Z" fill="#c8453a"/>
      ${eyes(50, 42, 14, 3.4)}
      <ellipse cx="58" cy="52" rx="4" ry="5" fill="#5a0f0f" stroke-width="2.4"/>
      <path d="M84 30 V44 M84 30 L92 28 V40" fill="none" stroke="#2f8fb2" stroke-width="3"/>
      <g stroke="none" fill="#2f8fb2"><ellipse cx="81" cy="45" rx="4" ry="3"/><ellipse cx="89" cy="41" rx="4" ry="3"/></g>`, { fit: 0.94 }),
  },

  cerberus: {
    body: svg(`
      <path d="M12 70 C12 54 28 48 50 48 C72 48 88 54 88 70 C88 86 76 91 50 91 C24 91 12 86 12 70 Z" fill="#3a3340"/>
      <path d="M4 40 C4 26 14 18 24 18 C34 18 40 26 40 38 C40 50 32 56 22 56 C12 56 4 50 4 40 Z" fill="#4a4252"/>
      <path d="M60 40 C60 26 68 18 78 18 C88 18 96 26 96 40 C96 50 88 56 78 56 C68 56 60 50 60 40 Z" fill="#4a4252"/>
      <path d="M30 32 C30 16 40 8 50 8 C60 8 70 16 70 32 C70 46 62 54 50 54 C38 54 30 46 30 32 Z" fill="#544b5e"/>
      <path d="M8 22 L6 8 L18 18 Z M36 22 L40 8 L28 16 Z M34 12 L32 -2 L44 8 Z M66 12 L68 -2 L56 8 Z M64 22 L60 8 L72 16 Z M92 22 L94 8 L82 18 Z" fill="#3a3340" stroke-width="3"/>
      <g stroke="none" fill="#ff5a3a"><circle cx="16" cy="36" r="3.2"/><circle cx="30" cy="36" r="3.2"/><circle cx="43" cy="28" r="3.4"/><circle cx="57" cy="28" r="3.4"/><circle cx="70" cy="36" r="3.2"/><circle cx="84" cy="36" r="3.2"/></g>
      ${lid(16, 36, 4, 4, '#4a4252')}${lid(30, 36, 4, 4, '#4a4252')}${lid(43, 28, 4.2, 4.2, '#544b5e')}${lid(57, 28, 4.2, 4.2, '#544b5e')}${lid(70, 36, 4, 4, '#4a4252')}${lid(84, 36, 4, 4, '#4a4252')}
      <path d="M14 46 L18 51 L22 46 L26 51 L30 46 M40 42 L45 48 L50 42 L55 48 L60 42 M70 46 L74 51 L78 46 L82 51 L86 46" fill="none" stroke="#f4f1e6" stroke-width="2.6"/>
      <path d="M20 64 C36 70 64 70 80 64" fill="none" stroke="#c8453a" stroke-width="4"/>
      <g stroke="none" fill="#c9ced8"><circle cx="36" cy="67" r="2.4"/><circle cx="50" cy="69" r="2.4"/><circle cx="64" cy="67" r="2.4"/></g>`, { fit: 0.92 }),
  },

  werewolf: {
    body: svg(`
      ${person(SKIN, '#6b5a48')}
      <path d="M22 70 L30 78 L38 72 L46 80 L54 72 L62 80 L70 72 L80 78" fill="none" stroke-width="3"/>
      ${dome(24)}
      <path d="M24 46 C20 28 34 14 50 16 C56 10 62 12 62 18 C72 18 82 28 78 44 C72 36 62 32 52 34 C42 32 32 36 24 46 Z" fill="#5a4a3a"/>
      <path d="M30 30 L26 20 M44 22 L44 12 M70 28 L76 20" fill="none" stroke="#5a4a3a" stroke-width="3"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="62" rx="4.5" ry="2.8"/><ellipse cx="74" cy="61" rx="4" ry="2.8"/></g>
      <circle cx="50" cy="54" r="4.6" fill="#ffd34d" stroke-width="2"/><circle cx="66" cy="54" r="4.6" fill="#ffd34d" stroke-width="2"/>
      ${eye(51, 54.5, 2.2)}${eye(67, 54.5, 2.2)}
      ${lid(50, 54, 4.6, 4.6, SKIN)}${lid(66, 54, 4.6, 4.6, SKIN)}
      <path d="M50 65 Q58 62 66 66" fill="none" stroke-width="3"/>
      <path d="M53 65 L55 69 L57 65.2" fill="#ffffff" stroke-width="1.6"/>`),
  },
  werewolf_beast: {
    body: svg(`
      <path d="M26 30 L20 4 L42 18 Z" fill="#5a4a3a"/><path d="M74 30 L82 4 L60 18 Z" fill="#5a4a3a"/>
      <path d="M27 20 L25 11 L33 17 Z M74 20 L77 11 L69 17 Z" fill="#c98a8a" stroke-width="2"/>
      <path d="M16 58 C16 32 30 14 51 14 C72 14 86 32 86 58 L86 76 C86 88 76 91 51 91 C26 91 16 88 16 76 Z" fill="#6b5a48"/>
      <path d="${fluff(51, 76, 30, 10, 12)}" fill="#8a7862" stroke-width="2.5"/>
      <path d="M40 54 C40 46 46 42 54 42 C64 42 72 46 76 54 C80 62 72 70 58 70 C46 70 40 62 40 54 Z" fill="#8a7862"/>
      <path d="M62 44 L70 44 L66 50 Z" fill="#1c1d22" stroke-width="2"/>
      <path d="M46 60 C54 66 66 66 74 58" fill="none" stroke-width="3"/>
      <path d="M50 62 L52 68 L55 63.5 Z M66 63.5 L69 68 L71 61.5 Z" fill="#ffffff" stroke-width="1.6"/>
      <circle cx="40" cy="38" r="5.5" fill="#ffd34d" stroke-width="2.4"/><circle cx="64" cy="36" r="5.5" fill="#ffd34d" stroke-width="2.4"/>
      ${eye(41.5, 38.5, 2.6)}${eye(65.5, 36.5, 2.6)}
      ${lid(40, 38, 5.5, 5.5, '#6b5a48')}${lid(64, 36, 5.5, 5.5, '#6b5a48')}
      <path d="M32 30 L46 33 M72 28 L58 32" fill="none" stroke-width="3.2"/>`, { fit: 0.93 }),
  },

  dryad: {
    body: svg(`
      <path d="${fluff(50, 24, 34, 20, 13)}" fill="#4f9a5b"/>
      <path d="${fluff(36, 20, 14, 10, 8)}" fill="#6cbf78" stroke-width="2.5"/>
      <path d="M24 62 C24 46 36 38 52 38 C68 38 80 46 80 62 L80 78 C80 88 70 91 52 91 C34 91 24 88 24 78 Z" fill="#9a6a3a"/>
      <path d="M30 60 C28 70 30 80 34 88 M74 58 C76 70 74 80 70 88 M46 82 C48 86 50 88 52 90" fill="none" stroke="#6b4524" stroke-width="2.5"/>
      <path d="M34 54 C34 46 44 42 54 42 C66 42 74 46 74 56 C74 64 66 68 54 68 C42 68 34 64 34 54 Z" fill="#d9b98a"/>
      ${eyes(49, 54, 15, 3.4)}
      ${smile(52, 60, 11)}
      <g stroke="none" fill="#e2574c"><circle cx="30" cy="30" r="3"/><circle cx="64" cy="14" r="3"/><circle cx="74" cy="32" r="2.6"/></g>
      <path d="M22 72 C14 70 8 74 6 82 C14 82 20 80 24 76 Z M80 70 C88 66 94 70 96 78 C88 80 82 78 78 74 Z" fill="#6cbf78" stroke-width="2.5"/>`, { fit: 0.92 }),
  },

  witch: {
    body: svg(`
      <path d="M22 62 C22 48 34 40 51 40 C68 40 80 48 80 62 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#3a2f4a"/>
      <path d="M32 54 C32 46 42 42 53 42 C66 42 76 46 76 56 C76 64 68 68 54 68 C40 68 32 62 32 54 Z" fill="#b8d98a"/>
      <path d="M24 60 C20 50 24 44 32 44 C30 52 30 60 28 68 Z M78 58 C84 50 82 44 76 44 C76 52 78 58 78 66 Z" fill="#8a8a96" stroke-width="2.5"/>
      ${eyes(49, 53, 15, 3.4)}
      <path d="M62 56 C68 58 70 62 66 64" fill="none" stroke-width="2.6"/>
      <path d="M48 62 Q56 66 62 62" fill="none" stroke-width="2.6"/>
      <circle cx="68" cy="61" r="1.6" fill="#5a7a3a" stroke="none"/>
      <path d="M4 44 C24 50 78 50 98 44 C90 37 80 35 72 35 C66 20 62 8 46 0 C50 10 42 24 30 35 C20 35 10 38 4 44 Z" fill="#2a2236"/>
      <path d="M30 35 C44 39 60 39 72 35" fill="none" stroke="#8fe36b" stroke-width="5"/>
      <path d="M46 31 H56 V40 H46 Z" fill="#f2c14e" stroke-width="2.4"/>`, { fit: 0.92 }),
    weapon: svg(`
      <path d="M50 96 V34" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M50 96 V34" fill="none" stroke="#8a5a36" stroke-width="4"/>
      <path d="M38 36 C36 22 40 8 44 2 L50 12 L56 2 C60 8 64 22 62 36 Z" fill="#c9a26b"/>
      <path d="M38 30 H62" fill="none" stroke="#7a5236" stroke-width="4"/>
      <path d="M45 28 V10 M55 28 V10" fill="none" stroke="#9a7a45" stroke-width="2"/>`),
  },

  valkyrie: {
    body: svg(`
      <path d="M30 50 C14 46 4 30 2 12 C12 18 20 20 26 20 C24 14 26 8 28 4 C38 14 44 30 42 46 Z" fill="#f4f1e6"/>
      <path d="M8 20 C14 30 24 38 34 42 M18 18 C24 26 32 32 40 36" fill="none" stroke="#c9c1b2" stroke-width="2.5"/>
      <path d="M72 50 C86 46 94 32 96 16 C88 20 82 20 78 20 C80 14 78 10 76 6 C68 16 62 30 62 46 Z" fill="#f4f1e6"/>
      <path d="M22 62 C22 46 34 38 51 38 C68 38 80 46 80 62 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#c9ced8"/>
      <path d="M22 70 C36 76 66 76 80 70 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#3f6fb8"/>
      <path d="M34 52 C34 44 44 40 54 40 C66 40 74 44 74 54 C74 62 66 66 54 66 C42 66 34 60 34 52 Z" fill="${SKIN}"/>
      <path d="M28 46 C26 30 38 20 52 20 C66 20 78 28 78 44 C70 38 60 36 52 36 C42 36 34 40 28 46 Z" fill="#c9ced8"/>
      <path d="M52 20 V36" fill="none" stroke="#8d93a3" stroke-width="2.5"/>
      <path d="M30 34 C20 30 16 20 18 12 C24 18 30 22 36 26 Z M74 32 C84 28 88 18 86 10 C80 16 74 20 68 24 Z" fill="#f4f1e6" stroke-width="2.5"/>
      <path d="M30 56 C24 64 24 74 28 82 M76 54 C82 62 82 72 78 80" fill="none" stroke="#f2c14e" stroke-width="5"/>
      ${eyes(49, 52, 15, 3.4)}
      ${smile(52, 58, 11)}`, { fit: 0.93 }),
    weapon: svg(`
      <path d="M50 98 V14" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M50 98 V14" fill="none" stroke="#f2c14e" stroke-width="4"/>
      <path d="M42 22 C42 10 48 5 50 0 C52 5 58 10 58 22 L50 32 Z" fill="#e6e9f0" stroke-width="3"/>`),
  },

  gargoyle: {
    body: svg(`
      <path d="M30 52 C16 46 6 30 6 12 C16 20 26 22 34 24 L40 44 Z" fill="#8a8a96"/>
      <path d="M72 52 C86 46 94 30 94 12 C84 20 76 22 68 24 L62 44 Z" fill="#8a8a96"/>
      <path d="M12 18 C16 28 24 36 32 40 M88 18 C84 28 76 36 68 40" fill="none" stroke="#6e6e7a" stroke-width="2.5"/>
      <path d="M24 64 C24 44 36 30 51 30 C66 30 78 44 78 64 L78 78 C78 88 68 91 51 91 C34 91 24 88 24 78 Z" fill="#9a9aa6"/>
      <path d="M34 34 L28 16 L44 28 Z M68 34 L74 16 L58 28 Z" fill="#8a8a96" stroke-width="3"/>
      <path d="M36 50 H50 V58 H36 Z M54 50 H68 V58 H54 Z" fill="#2a2c36" stroke-width="2.5"/>
      <g stroke="none" fill="#ffd34d"><circle cx="45" cy="54" r="2.4"/><circle cx="63" cy="54" r="2.4"/></g>
      ${lid(43, 54, 7, 4.5, '#9a9aa6')}${lid(61, 54, 7, 4.5, '#9a9aa6')}
      <path d="M38 70 C46 76 58 76 66 70" fill="none" stroke-width="3"/>
      <path d="M44 72.5 L46 78 L49 73.5 Z M56 73.5 L59 78 L61 72.5 Z" fill="#f4f1e6" stroke-width="1.6"/>
      <path d="M30 78 L36 84 M70 76 L64 84 M50 38 L52 44" fill="none" stroke="#6e6e7a" stroke-width="2.2"/>
      <path d="M18 88 H84 V94 H18 Z" fill="#6e6e7a" stroke-width="3"/>`, { fit: 0.93 }),
  },
});
const art = window.FO.art = build();
// the blink frames: the same drawings with their eyes shut (kept only where that changes anything)
SHUT = true; const shut = build(); SHUT = false;
const bare = t => t.replace(/sh\d+/g, '');
for (const k in art) if (bare(shut[k].body) !== bare(art[k].body)) art[k].blink = shut[k].body;
// the smaller slimes share the big one's art
art.slime_m = art.slime_s = art.slime;
// out of javelins, he looks the same (and draws the knife in his hand from its emoji)
art.javelin_knife = { body: art.javelin.body, blink: art.javelin.blink };
art.gargoyle_awake = art.gargoyle;
// The kit, for the evolution drawings in js/content/evo/*.js: FO.addArt(K => ({ id: { body: K.svg(`...`), weapon: K.svg(`...`) } }))
// draws them twice like the rest (the second time with eyes shut, for the blink frame). Use K.eyes / K.eye / K.lid for eyes.
const kit = window.FO.artKit = { svg, eye, eyes, lid, gloss, line, smile, person, dome, fluff, wizArt, mixHex, shadeOf, lumOf, INK, SKIN, BODY, CLOTH, TALL, HOOD, base: art };
window.FO.addArt = function (make) {
  const a = make(kit); SHUT = true; let s; try { s = make(kit); } finally { SHUT = false; }
  for (const k in a) { art[k] = a[k]; if (s[k] && s[k].body && a[k].body && bare(s[k].body) !== bare(a[k].body)) art[k].blink = s[k].body; }
};
})();
