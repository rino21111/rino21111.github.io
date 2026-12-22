/* Fine · field sound
   Short instruments built in memory. The simulator keeps its own dice and
   clock. Audio listens to it, and budgets sounds by real time on the mixer. */
(function (FO) {
'use strict';
if (!FO.fine || !window.document?.addEventListener) return;
const world = FO.world, audio = FO.audio = { on: true, output: null, level: 1 };
try { audio.on = (localStorage.getItem('svgwars.sound') || localStorage.getItem('faceoff.sound')) !== 'off'; } catch (_) {}
try { const n = +localStorage.getItem('bannerfolk.volume'); if (n >= .05 && n <= 1) audio.level = n; } catch (_) {}
let ctx, mix, backing, clock, running = false;
const voices = new Set(), bank = new Map(), TAU = 2 * Math.PI, SR = 24000;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
function dice(seed) {
  return () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
}
const rnd = dice(0x7358bf29);

// Render a one-shot once. All layers have independent attack, decay, onset
// and pitch curves. "air" excites a damped resonator with white noise.
const scratch = new Float32Array(SR * 2);
function make(name) {
  const rand = dice(name.length * 471357 + name.charCodeAt(0) * 113 + name.charCodeAt(name.length - 1));
  let end = 0;
  scratch.fill(0);
  function layer(noise, hz, to, ms, gain, attack, delay, damping, decay, wobble) {
    const start = Math.round(delay * 24), n = Math.round(ms * 24), a = Math.max(2, Math.round(attack * 24));
    const step = Math.pow(to / hz, 1 / n), fall = Math.exp(-decay / n);
    end = Math.max(end, start + n);
    let v = 1, phase = 0, low = 0, band = 0, f = TAU * hz / SR;
    for (let i = 0; i < n; i++, f *= step) {
      let sample;
      if (noise) {
        const q = Math.min(1, f);
        low += q * band;
        band += q * (rand() * 2 - 1 - low - damping * band);
        sample = band;
      } else {
        phase += f * (1 + (wobble ? wobble * Math.sin(i * 5.4 * TAU / SR) : 0));
        sample = Math.sin(phase);
      }
      if (i >= a) v *= fall;
      scratch[start + i] += sample * gain * (i < a ? i / a : v) * Math.min(1, (n - i) / (0.2 * n));
    }
  }
  const tone = (f, to, ms, gain, attack = 1, delay = 0, decay = 6, wobble = 0) =>
    layer(false, f, to, ms, gain, attack, delay, 0, decay, wobble);
  const air = (f, to, ms, gain, attack = 1, delay = 0, damping = .73, decay = 5) =>
    layer(true, f, to, ms, gain, attack, delay, damping, decay, 0);
  const modes = (f, ms, g, delay, ratios) => ratios.forEach((r, i) =>
    tone(f * r, f * r * .993, ms / (1 + i * .19), g / (1 + i * .47), 1, delay + i * .5));
  function grit(n, ms, pitch, g, delay = 0) {
    for (let i = 0; i < n; i++) {
      const f = pitch * (.45 + rand());
      air(f, f * .65, 9 + rand() * 22, g * (.4 + rand()), .6, delay + rand() * ms);
    }
  }
  function body(ms, g = 1, delay = 0) {
    tone(168, 52, ms, .68 * g, 2, delay);
    air(372, 122, ms, 1.15 * g, 2, delay);
    air(1540, 330, ms * .43, .53 * g, 1, delay);
  }
  // The short high knock carries the weight on small speakers. The two
  // lower modes keep ringing after it, like a stretched skin settling.
  function weight(g, delay = 0) {
    tone(202, 74, 62, .64 * g, 1.8, delay, 3.1);
    tone(93, 54, 226, g, 11, delay + 4, 3.9);
    tone(157, 102, 165, .42 * g, 8, delay + 2, 4.1);
  }
  function bubble(f, d, g) {
    tone(f, f * 2.7, 67, g, 4, d, 4);
    air(f * 2, f * 4, 55, g * .75, 3, d);
  }
  switch (name) {
    // Standards share a short snap of fabric, followed by a distinct call.
    case 'flag-oak':
      weight(1.2); body(163,.83,42); grit(22,115,806,.6);
      modes(298,420,.34,52,[1,1.46,2.27,3.1]); modes(149,560,.53,96,[1,1.5]); break;
    case 'flag-horn':
      for (const [f,at,ms] of [[164.81,0,273],[246.94,182,807]]) {
        for(let j=1;j<=7;j++){
          const p=f*j;
          tone(p*.982,p*1.012,ms,1/(.62+j*.45),35,at,2.8,.004);
          tone(p*1.01,p,ms,.28/j,46,at+17,2.6,.003);
        }
        air(755,321,ms,.61,20,at);
      }
      weight(.77,180);break;
    case 'flag-phoenix':
      air(180,1160,733,1.95,122); air(760,165,865,1.52,128,233);
      grit(32,364,2400,.23,89);
      for(const [i,f] of [293.66,440,587,880].entries()) {
        tone(f*.75,f,572,.42,87,105*i,3,.009);
        modes(f,686,.23,122*i+107,[1,2,2.99]);
      }
      break;
    case 'flag-wolf':
      for(const [i,f] of [243,330,490].entries()){
        tone(f*.61,f,365,.6/(1+i*.46),89,36*i,1.95,.015);
        tone(f,f*.8,628,.28,48,225+i*27,4,.013);
      }
      air(559,776,523,.82,103,3,.15); grit(9,63,835,.29); break;
    case 'flag-raven':
      for(const d of [0,173,281]){
        air(1204,475,167,.99,32,d,.31); air(436,192,198,1.32,23,d+45);
        for(let h=1;h<=5;h++)tone(328*h,178*h,210,.3/h,32,d,3,.068);
      }
      tone(149,83,680,.47,9);break;
    case 'flag-lantern':
      for(const [i,f] of [659.25,830.6,987.77,1318.51].entries())
        modes(f,1190-i*98,.55-i*.06,i*93,[1,2.008,3.033,4.19]);
      air(448,868,750,.55,115);tone(329.62,330,920,.36,111);break;
    case 'flag-storm':
      for (const d of [0,21,72,85]) {
        air(3422,598,89,1.9,2,d,.47);
        tone(880,127,112,.69,3,d);
      }
      weight(1.1,51);air(203,63,910,3.2,44,103,.66,3.38);grit(35,311,1750,.44,57);break;
    case 'click':
      modes(925, 54, .53, 0, [1, 1.52, 2.4]); air(2900, 1580, 34, .55); break;
    case 'place':
      modes(412, 107, .74, 0, [1, 1.6, 3.1]); air(1340, 480, 74, .8);
      modes(814, 71, .24, 28, [1, 1.9]); break;
    case 'boot':
      body(129, .91); air(790, 1860, 109, .35, 22, 12); grit(11, 60, 1830, .18, 14); break;
    case 'march':
      // One planted step, a few heels apart. The next step comes from
      // the fighters' shared stride clock, including during slow motion.
      for (const d of [0, 14, 37, 51]) {
        const f = 166 + rand() * 75, g = 1 - d * .009;
        tone(f, f * .39, 121, .58 * g, 2, d);
        air(f * 2.6, 118, 153, 1.44 * g, 2, d);
        air(1591, 412, 86, .67 * g, 3, d + 2);
      }
      grit(13, 72, 2047, .21, 17); break;
    case 'shuffle':
      air(1920, 388, 154, .89, 11, 0, .72, 3.6);
      air(851, 312, 166, .68, 21, 48); body(76, .44, 78);
      grit(17, 119, 2367, .18, 2); break;
    case 'lock':
      // A short heel strike and the two edges settling against each other.
      body(139); modes(353, 167, .58, 13, [1, 1.53, 2.37, 4.28]);
      air(2610, 461, 83, .89, 2, 19);
      modes(577, 122, .42, 59, [1, 1.34, 2.26, 3.89]); air(286, 130, 115, .83, 3, 48); break;
    case 'rally':
      // A low answer in the opening horn's key. Let the boots carry
      // the attack and bring the brass up from underneath.
      body(148, .77); grit(9, 96, 1220, .24, 8);
      for (const n of [1, 2, 3, 4]) {
        tone(109 * n, 110 * n, 225, .58 / n, 49, 8, 2.8, .006);
        tone(145 * n, 146.83 * n, 361, .76 / n, 44, 116, 3.9, .008);
      }
      air(488, 189, 363, .53, 69, 43); break;
    case 'skid':
      // Soles plough through loose grit and plant again, heel first.
      air(1230, 290, 297, 1.3, 18, 0, .79, 3.1); air(411, 143, 282, 1.49, 23);
      grit(37, 203, 2170, .21, 6); body(121, .61, 169); break;
    case 'timber':
      // Two boards rock against each other. The hollow crossbeam answers.
      modes(308, 123, .67, 1, [1, 1.74, 2.57, 4.2]); air(1700, 340, 77, .96);
      modes(175, 197, .76, 7, [1, 1.92, 2.52]); air(362, 169, 173, 1.3, 4);
      modes(468, 74, .23, 43, [1, 2.1, 3.6]); grit(5, 61, 955, .13, 33); break;
    case 'stomp':
      weight(.94); air(437, 121, 254, 1.5); air(1252, 371, 123, .65, 4);
      grit(23, 111, 964, .35, 32); air(288, 93, 319, .87, 18, 34); break;
    case 'wade':
      air(196, 105, 224, 1.71, 11); air(833, 224, 227, .68, 25);
      grit(18, 101, 1168, .18, 32); bubble(277, 38, .12); bubble(510, 88, .071); break;
    case 'splash':
      // Low displacement first, then a fan of droplets falling back in.
      air(295, 83, 292, 2.43, 11); air(596, 1884, 232, .76, 34, 2, .64, 3.8);
      air(2213, 635, 402, .58, 51, 46, .7, 3.8); grit(44, 239, 2470, .22, 81);
      for (let i = 0; i < 19; i++) bubble(260 + rand() * 932, 39 + rand() * 222, .034 + rand() * .069);
      break;
    case 'surge':
      air(235, 1010, 166, 1.21, 11); air(911, 224, 418, 1.72, 19, 59);
      grit(22, 140, 1510, .17, 49);
      for (let i = 0; i < 9; i++) bubble(216 + 572 * rand(), 74 + 166 * rand(), .103);
      break;
    case 'venom':
      air(1210, 368, 242, .48, 8); body(93, .53);
      bubble(377, 14, .28); bubble(254, 37, .29); bubble(129, 91, .26);
      grit(14, 148, 2807, .16, 38); break;
    case 'break':
      body(136, .75); air(166, 80, 346, 1.1, 16, 9);
      grit(23, 193, 956, .66, 8); grit(16, 262, 2790, .21, 20);
      modes(416, 145, .21, 64, [1, 1.72, 2.19]); break;
    case 'rush':
      // The last uneven strides of a massed charge. Several feet share
      // this voice, converging into a low rush before the front foot lands.
      for (let i = 0; i < 11; i++) {
        const dt = 51 * i - .85 * i * i + 17 * rand();
        const f = 224 + 95 * rand(), v = .34 + i * .07;
        tone(f, f * .51, 84, v * .63, 2, dt);
        air(1478, 435, 68, v * .93, 1, dt); air(342, 146, 162, v * 1.7, 3, dt + 1);
      }
      air(118, 206, 595, 2.4, 418, 0, .66, 4);
      air(358, 1219, 491, .48, 384, 65, .63, 3);
      break;
    case 'wall':
      // The rim rings briefly. The seat of the shield recoils behind
      // it, leaving the low timbre to decay into the rear ranks.
      weight(1.7, 6); air(162, 57, 631, 4.2, 28, 8, .41, 3.3);
      air(638, 149, 172, 2.2, 2); air(2901, 644, 87, 1.64);
      modes(297, 362, .56, 2, [1, 1.32, 1.81, 2.37, 4.04, 6.16]);
      modes(1366, 549, .32, 8, [1, 1.094, 1.61, 2.69, 4.71]);
      modes(208, 225, .54, 35, [1, 1.79, 2.51]); grit(27, 207, 1895, .31, 30);
      break;
    case 'brace':
      modes(728, 172, .5, 1, [1, 1.26, 1.87, 3.77, 4.97]);
      modes(296, 183, .71, 15, [1, 1.43, 1.85]);
      air(2250, 409, 101, .86, 4); grit(13, 79, 3124, .24, 24);
      break;
    case 'thunk':
      // The impact stops short. A high, rapidly detuning buzz follows
      // it as the embedded shaft vibrates.
      air(2169, 387, 67, .99); air(690, 202, 113, 1.8);
      tone(388, 116, 72, .8, 1, 0, 4);
      modes(617, 81, .35, 7, [1, 1.84, 2.52]);
      tone(418, 267, 154, .35, 2, 14, 5, .053);
      tone(836, 533, 131, .15, 2, 14, 5, .047);
      break;
    case 'whistle':
      air(1165, 869, 292, .93, 101, 0, .29, 4);
      air(2550, 1010, 246, .43, 81, 14, .38, 4);
      tone(2192, 902, 203, .091, 75, 9, 2); break;
    case 'inhale':
      air(185, 333, 521, 2.5, 311, 0, .35, 7);
      air(637, 1077, 379, .72, 245, 67, .4, 5);
      tone(68, 117, 477, .43, 272, 12, 6, .07);
      tone(182, 236, 431, .21, 274, 35, 4, .11);
      break;
    case 'gather':
      // Rising, almost unison partials converge at the staff's release.
      tone(386, 877, 363, .52, 297, 0, 4);
      tone(796, 888, 326, .26, 263, 37, 4);
      air(513, 3219, 348, .62, 284, 13, .34, 3);
      grit(17, 209, 3260, .15, 131);
      break;
    case 'thunder':
      // The peal spreads into delayed overlapping low rolls, with the
      // nearest reflection much brighter than the far end of the valley.
      air(1348, 216, 322, 1.07, 8); air(439, 116, 538, 2.67, 12);
      air(146, 47, 1910, 4.4, 53, 0, .55, 2.68);
      for (let i = 0; i < 9; i++) {
        const d = i * 150 + rand() * 113, f = 85 + 141 * rand();
        air(f, 44 + rand() * 45, 507 + rand() * 124, 2.72 - i * .21, 23 + rand() * 54, d, .49, 3.3);
        air(781, 116, 157, .47 - i * .05, 12, d + 25);
      }
      break;
    case 'hoof':
      body(125); modes(397, 64, .46, 1, [1, 1.65, 2.37]);
      modes(321, 70, .42, 58, [1, 1.49, 1.92]); air(920, 380, 58, .97, 1, 59); grit(6, 39, 1710, .23, 62); break;
    case 'wing':
      air(201, 86, 321, 2.8, 53); air(910, 233, 393, .84, 45);
      air(1180, 380, 217, .39, 26, 201); break;
    case 'wet':
      bubble(155, 0, .75); bubble(268, 43, .34); air(433, 1211, 156, .91, 12);
      grit(9, 86, 1100, .24); break;
    case 'splat':
      body(139, .72); air(1220, 303, 165, 1.26, 5); grit(27, 134, 1420, .32);
      bubble(228, 17, .41); bubble(152, 70, .34); bubble(381, 99, .15); break;
    case 'hit':
      body(159); air(2358, 1086, 64, .62); modes(451, 64, .26, 4, [1, 1.47]); break;
    case 'thump':
      body(249); weight(.94); air(190, 78, 400, 1.2, 14);
      air(2307, 431, 98, .69); grit(11, 123, 1130, .21, 36); break;
    case 'crush':
      // Club impact, fracture, then a quieter shower of debris.
      weight(1.74); air(222, 91, 417, 2.3, 5); air(628, 197, 139, 1.84, 1);
      air(3107, 1088, 86, .81); modes(368, 122, .53, 0, [1, 1.47, 3.13]);
      modes(212, 147, .4, 51, [1, 1.92, 2.38]); grit(16, 163, 1690, .4, 25);
      air(131, 61, 622, 1.8, 19, 46, .56, 3.7); break;
    case 'plant':
      // Two low knocks. The second is broader, as both feet dig in.
      body(112, 1.13); modes(210, 141, .52, 0, [1, 1.55, 2.38]);
      weight(1.21, 49); air(226, 73, 377, 2.4, 9, 44, .57, 3.9);
      grit(19, 104, 1034, .29, 68); break;
    case 'catch':
      // A short dry stop, then the wood flexing back against a grip.
      body(93); air(2710, 348, 51, .94);
      modes(437, 79, .61, 2, [1, 1.88, 2.21, 3.94]);
      tone(252, 133, 89, .51, 3, 22, 4, .053); grit(4, 33, 1557, .26, 29); break;
    case 'bind':
      // Contact, a brief scrape, then the edges slide free in opposite
      // directions. Keep this shorter than a ringing shield in a crowd.
      modes(654, 179, .54, 0, [1, 1.44, 2.29, 3.52]); air(1570, 526, 71, 1.18);
      air(778, 2830, 127, .55, 49, 13, .39, 3.2);
      tone(1006, 1910, 116, .21, 44, 9, 3); tone(960, 432, 119, .32, 46, 9, 3);
      modes(1258, 111, .22, 76, [1, 1.63, 2.17]); break;
    case 'rebound':
      body(109); modes(352, 249, .71, 1, [1, 1.68, 2.56, 4.31]);
      air(2763, 790, 72, .9); modes(868, 317, .42, 41, [1, 1.33, 1.96]);
      air(1788, 337, 204, .6, 12, 43, .46); break;
    case 'spring':
      // Start at release. The two partials spring high together, fall
      // back through pitch and settle with the last drops of gel.
      air(1460, 385, 74, .82); bubble(154, 2, .33);
      for (const i of [1, 2]) {
        tone(112 * i, 546 * i, 81, .87 / i, 9, 0, 1.7);
        tone(519 * i, 172 * i, 177, .49 / i, 7, 68, 3.5, .091);
      }
      bubble(313, 135, .2); break;
    case 'backfire':
      // The tongue sticks, stretches and pulls the frog off its feet.
      air(2087, 420, 59, .94); modes(315, 96, .72, 1, [1, 1.58, 2.74]);
      tone(207, 881, 137, .61, 41, 12, 2.8, .083);
      tone(389, 1476, 124, .26, 48, 11, 3, .06);
      air(896, 165, 142, .88, 12, 76); bubble(192, 124, .29); break;
    case 'clip':
      body(98, .87); air(2484, 984, 78, .8);
      air(525, 126, 272, 1.61, 42, 6, .4, 3.5);
      air(1353, 281, 193, .67, 21, 24, .46); break;
    case 'quench':
      air(712, 2744, 154, .79, 11, 0, .61, 2.9);
      air(2886, 611, 433, .67, 35, 16, .86, 3.5);
      grit(17, 138, 3242, .21, 5); bubble(353, 14, .19); bubble(674, 73, .09); break;
    case 'glance':
      // A graze has almost no low end. The long, crossed upper partials
      // distinguish a deflection from an ordinary hit on armour.
      air(3310, 1340, 104, .87); air(991, 3492, 158, .61, 7, 4, .4);
      tone(1410, 1129, 211, .38, 1, 8);
      modes(1240, 533, .39, 5, [1, 1.23, 1.91, 2.64, 3.98]);
      modes(1842, 266, .21, 29, [1, 1.49, 2.85]); break;
    case 'clank':
      body(134); air(2360, 710, 128, 1.2);
      modes(615, 354, .38, 1, [1, 1.53, 2.62, 3.83, 4.49]);
      modes(1091, 371, .27, 15, [1, 1.21, 2.75, 3.95]); break;
    case 'shield':
      body(185); weight(.66); modes(361, 352, .69, 0, [1, 1.48, 2.11, 2.93, 4.08, 6.1]);
      air(3170, 760, 145, 1); modes(1317, 591, .29, 7, [1, 1.27, 1.9, 3.24]);
      modes(268, 240, .39, 23, [1, 1.71, 2.17]); break;
    case 'pop':
      body(133, .7); air(814, 168, 234, .98, 9); grit(13, 181, 990, .32, 27); break;
    case 'bigpop':
      body(285); weight(1.17); air(230, 103, 612, 1.84, 48);
      grit(21, 332, 861, .48, 91); body(178, .43, 154); weight(.42, 154); break;
    case 'wisp':
      air(330, 1227, 547, .77, 84, 0, .26, 4);
      tone(295, 599, 487, .33, 68, 4, 3.7, .017); tone(444, 882, 617, .2, 121, 6, 4, .022); break;
    case 'swish':
      air(1680, 480, 125, .98, 17); air(3430, 760, 111, .42, 5);
      tone(990, 244, 105, .09, 10); break;
    // The attack and its release share one sample and one mixer slot.
    // The target already supplies the impact, armour or deflection.
    case 'knife':
      air(3480, 1170, 82, .91, 6); air(1820, 476, 66, .8, 11);
      tone(1910, 1210, 91, .15, 7, 6); break;
    case 'chop':
      air(882, 171, 211, 1.21, 17); air(338, 95, 292, 2.05, 19);
      modes(281, 148, .44, 19, [1, 1.94, 3.15]); grit(8, 53, 1585, .26, 18); break;
    case 'bite':
      // A double snap with a very short, hollow space between the teeth.
      air(1340, 470, 82, 1.34, 3); modes(716, 43, .45, 0, [1, 1.65, 2.8]);
      air(2770, 1140, 51, .8, 1, 23); air(573, 167, 139, 1.73, 2, 25);
      grit(6, 42, 2416, .21, 32); break;
    case 'rake':
      for (let i = 0; i < 3; i++) {
        const dt = 18 * i + i * i * 3;
        air(3130 - i * 485, 516, 97, .77, 3, dt, .43);
        air(960, 233, 83, .83, 4, dt + 4);
      }
      break;
    case 'sting':
      air(3140, 1380, 75, .87, 2);
      for (let i = 1; i <= 4; i++) tone(448 * i, 165 * i, 119, .56 / i, 5, 1, 4, .09);
      break;
    case 'drain':
      air(196, 1092, 217, 1.37, 67, 0, .38, 4);
      air(912, 218, 93, .95, 4, 79);
      tone(392, 148, 239, .4, 13, 0, 3.9, .065); break;
    case 'haunt':
      air(1480, 315, 345, .96, 31, 0, .26);
      for (const f of [625, 641]) tone(f, f * .48, 347, .26, 36, 12, 4.5, .032);
      break;
    case 'tongue':
      // The snap lands on contact, then a wet pluck follows the pull.
      air(2276, 534, 62, 1.04); tone(734, 113, 98, .68, 2);
      bubble(213, 33, .47); air(423, 1350, 112, .62, 26, 43);
      tone(211, 491, 131, .29, 7, 46, 4); break;
    case 'twang':
      air(1980, 530, 83, .81); tone(384, 177, 154, .69);
      tone(743, 315, 97, .31); tone(1311, 423, 156, .17);
      air(2010, 715, 302, .27, 74, 47, .25); break;
    case 'whoosh':
      air(577, 116, 385, 1.69, 67); air(1090, 341, 370, .41, 47, 22, .35);
      air(1967, 705, 199, .29, 34, 17); break;
    case 'snow':
      grit(9, 48, 2140, .24); air(990, 442, 251, .86, 23, 2, .24);
      air(2296, 1112, 248, .35, 63); tone(1133, 514, 227, .07, 50); break;
    case 'ice':
      body(159, .75); air(2920, 608, 187, .84, 3); grit(26, 144, 2730, .31, 20);
      for (let i = 0; i < 7; i++) modes(1390 + rand() * 1111, 152, .19, rand() * 114, [1, 1.4, 1.98]); break;
    case 'bang':
      air(2570, 294, 176, 1.2); air(674, 170, 166, 1.95); tone(246, 60, 132, .56);
      air(873, 258, 233, .51, 3, 71); air(830, 112, 335, .39, 4, 107); break;
    case 'boom':
      tone(126, 33, 651, .96, 6); air(153, 85, 995, 4.6, 28, 5, .6, 3);
      air(559, 82, 661, 2.87, 3); air(2960, 371, 282, .92); grit(18, 255, 1550, .35, 30); break;
    case 'zap':
      air(2606, 571, 220, .75); tone(1480, 127, 149, .43, 1, 0, 3); weight(.69, 42);
      for (let i = 0; i < 6; i++) {
        const t = i * 19 + rand() * 12;
        air(3720, 660, 52, .74 - .066 * i, .3, t);
        tone(980 + rand() * 510, 168, 38, .23, .5, t);
      }
      air(401, 124, 228, 1.5, 6, 19); air(193, 76, 672, 2.48, 18, 57);
      modes(1318, 440, .11, 35, [1, 1.51, 2.001]);
      grit(16, 177, 3490, .24); break;
    case 'pew':
      tone(691, 203, 294, .41, 29); tone(1156, 312, 250, .28, 21);
      air(1770, 331, 253, .65, 35, 0, .3); break;
    case 'flare':
      tone(213, 78, 268, .64, 5); air(328, 158, 386, 2.12, 14);
      air(1281, 401, 252, 1, 11, 0, .45); air(1942, 3251, 266, .33, 32);
      grit(27, 239, 2330, .28, 28); break;
    case 'spark':
      air(3104, 1086, 158, .67); grit(13, 143, 2129, .32);
      modes(862, 385, .42, 4, [1, 1.507, 2.006, 3.1]);
      tone(1165, 447, 144, .31, 2, 5); break;
    case 'fire':
      air(216, 73, 726, 2.6, 63, 0, .66, 2.6); air(803, 248, 607, .83, 30, 15, .58, 2.5);
      air(1836, 664, 430, .32, 61); grit(37, 490, 2070, .22, 66); break;
    case 'grunt':
    case 'roar': {
      // A noisy glottal pulse excites two moving formants.
      const big = name === 'roar', ms = big ? 914 : 335, pitch = big ? 68 : 116;
      let p = 0, rough = 0;
      for (let i = 0; i < ms * 24; i++) {
        const t = i / (ms * 24);
        rough += (rand() - .5 - rough) * .036;
        p += TAU / SR * pitch * (1.16 - .6 * t + .38 * Math.sin(t * 5) + rough * 1.67);
        const wave = Math.sin(p) + .52 * Math.sin(2.02 * p) + .62 * Math.sin(3 * p) + .3 * Math.sin(5 * p);
        scratch[i] += wave * Math.min(1, t * 13) * (1 - t) * (.63 + .27 * Math.sin(p * .45));
      }
      air(480, 146, ms, 1.86, ms * .11, 0, .43, 2.8);
      air(1190, 562, ms * .82, .52, ms * .09, 4, .38, 3);
      break;
    }
    case 'heal':
      modes(878, 520, .61, 0, [1, 2, 3.02]); modes(1318, 674, .42, 107, [1, 2.002, 3]);
      air(2560, 1800, 384, .16, 81); break;
    case 'raise':
      tone(146, 219, 690, .66, 158, 0, 3); tone(440, 651, 574, .22, 114, 0, 4);
      air(287, 1213, 663, .84, 213, 0, .35); modes(879, 450, .18, 221, [1, 1.5, 2]); break;
    case 'drum':
      tone(101, 65, 620, .85, 4, 0, 5); tone(148, 112, 410, .49, 3);
      air(321, 91, 481, 1.37, 2); air(1364, 336, 117, .44);
      air(218, 126, 560, .99, 24, 33); break;
    case 'horn':
      [1, .89, .57, .35, .3, .14, .11, .09].forEach((g, i) => {
        const f = (i + 1) * 146.83;
        tone(f * .992, f * 1.01, 1140 - i * 62, g, 108 - i * 5, 0, 3.45, .004);
        tone(f * 1.008, f * 1.002, 967 - i * 49, g * .5, 94, 32, 3.6, .005);
      });
      air(487, 210, 793, .54, 88); break;
    case 'chime':
      modes(586.8, 1450, .63, 0, [1, 2.003, 3.001, 4.18]);
      modes(588.3, 1390, .44, 16, [1, 2.005]); air(2130, 740, 129, .48); break;
  }
  let peak = .01;
  for (let i = 0; i < end; i++) peak = Math.max(peak, Math.abs(scratch[i]));
  const buffer = ctx.createBuffer(1, end, SR), data = buffer.getChannelData(0);
  for (let i = 0; i < end; i++) data[i] = scratch[i] * .91 / peak;
  return buffer;
}

// Stereo wind with independent gusts. Crossfade the head and tail of the
// noise before looping so even a very quiet battlefield has no audible seam.
function wind() {
  const n = 5 * SR, overlap = SR, rng = dice(971301);
  const buffer = ctx.createBuffer(2, n, SR);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    let lo = 0, mid = 0, hi = 0, gust = 0;
    for (let i = 0; i < n + overlap; i++) {
      const noise = rng() * 2 - 1;
      lo += .023 * (noise - lo); mid += .14 * (noise - mid); hi += .45 * (noise - hi);
      gust += .00018 * (noise - gust);
      const v = ((mid - lo) + .18 * (hi - mid) + .6 * lo) * clamp(1 + 47 * gust, .42, 1.5);
      if (i < n) data[i] = v;
      else { const j = i - n; data[j] += (v - data[j]) * (1 - j / overlap); }
    }
  }
  return buffer;
}
// The water bed runs only at the ford. Short randomly pitched ripples
// and the occasional spit of a coal sit above the low current.
function river() {
  const len = SR * 5, data = ctx.createBuffer(2, len, SR), random = dice(2048);
  for (let side = 0; side < 2; side++) {
    const a = data.getChannelData(side);
    let bass = 0, high = 0;
    for (let i = 0; i < len; i++) {
      const r = random() - .5;
      bass += (r - bass) * .051;
      high += (r - high) * .39;
      a[i] = (high - bass) * (.46 + .12 * Math.sin(TAU*i/len*4 + side)) + bass * .7;
    }
    for (let j=0; j<410; j++) {
      const start = Math.floor(random()*len), freq = 360 + 1350*random()**2;
      const level = .028 + .12*random(), coal = j%11 === 0, decay = Math.exp(-1/(coal?22:128));
      for(let i=0,amp=level; i<(coal?124:710); i++,amp*=decay) {
        const v = Math.sin(i*freq*(1+i*.00024)*TAU/SR);
        a[(start+i)%len] += (coal ? random()-.5 : v) * amp;
      }
    }
  }
  return data;
}
// A broad rain bed below scattered individual drops. Circular writes
// let the tail of a drop finish across the seam. A frame of drizzle and
// a thunderclap share no noise generators with the simulation.
function rain() {
  const n = 7 * SR, b = ctx.createBuffer(2, n, SR), roll = dice(0x93779);
  for (let side = 0; side < 2; side++) {
    const a = b.getChannelData(side);
    let low = 0, mid = 0;
    for (let i = 0; i < n; i++) {
      const z = roll() - .5;
      low += .065 * (z - low); mid += .48 * (z - mid);
      const gust = .77 + .17 * Math.sin(i / n * TAU * 2 + side * .38) + .08 * Math.cos(i / n * TAU * 5);
      a[i] = (mid - low + z * .11) * gust;
    }
    for (let i = 0; i < 2050; i++) {
      const at = Math.floor(roll() * n), f = (920 + 2870 * roll()) * TAU / SR;
      const g = .038 + .34 * roll() ** 4, decay = .969 + .024 * roll();
      for (let j = 0, v = g; j < 580; j++, v *= decay) {
        a[(at + j)%n] += v * ((roll() - .5) * .83 + .4 * Math.sin(j * f * (1 + j * .00068)));
      }
    }
  }
  return b;
}
function instrument(name) {
  if (!bank.has(name)) bank.set(name, name === 'wind' ? wind() : name === 'river' ? river() : name === 'rain' ? rain() : make(name));
  return bank.get(name);
}
function init() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  mix = ctx.createGain();
  // Let the first few milliseconds of an impact stand clear of any
  // playing footsteps, atmosphere and secondary hits, across both ears.
  backing = ctx.createGain(); backing.connect(mix);
  // A short dark reflection under the dry signal. No feedback or persistent
  // oscillators. A soft knee on the sum leaves headroom for simultaneous hits.
  const delay = ctx.createDelay(.2), filter = ctx.createBiquadFilter(), send = ctx.createGain();
  delay.delayTime.value = .081; filter.frequency.value = 2100; send.gain.value = .126;
  const limit = ctx.createWaveShaper(), curve = new Float32Array(2049);
  for (let i = 0; i < curve.length; i++) curve[i] = .96 * Math.tanh(2 * (i / 1024 - 1));
  limit.curve = curve;
  mix.gain.value = .66;
  mix.connect(limit); mix.connect(delay); delay.connect(filter); filter.connect(send); send.connect(limit);
  const output = audio.output = ctx.createGain();
  output.gain.value = audio.level;
  limit.connect(output); output.connect(ctx.destination);
  // Warm the longer samples across idle slices instead of blocking a fight.
  const warm = ['wind', 'river', 'drum', 'horn', 'boot', 'chime', 'hit', 'timber', 'clank',
    'swish', 'thump', 'zap', 'roar', 'fire', 'stomp', 'crush', 'splash', 'bigpop', 'skid', 'surge', 'venom', 'break', 'spark', 'ice', 'heal'];
  if (world.ground?.storm) warm.unshift('rain', 'thunder');
  warm.push('rush', 'wall', 'brace', 'thunk', 'inhale', 'gather', 'whistle');
  warm.push('knife', 'chop', 'bite', 'rake', 'sting', 'drain', 'haunt', 'tongue');
  if (FO.flags.exchanges) warm.push('plant', 'catch', 'bind', 'rebound', 'spring', 'backfire', 'clip', 'quench');
  if (FO.flags.ranks) warm.push('march', 'shuffle', 'lock', 'rally');
  if (window.requestIdleCallback) window.requestIdleCallback(function next() {
    if (!audio.on || !ctx) return;
    instrument(warm.shift());
    if (warm.length) window.requestIdleCallback(next);
  });
}
function fade(gain, target, duration) {
  const now = ctx.currentTime, value = gain.value;
  gain.cancelScheduledValues(now); gain.setValueAtTime(value, now);
  gain.linearRampToValueAtTime(target, now + duration);
}
function duck(now, strength) {
  const p = backing.gain;
  if (now < accentUntil && strength < .3) return;
  const depth = clamp(1.12 - strength * 1.75, .39, .76), start = p.value;
  p.cancelScheduledValues(now); p.setValueAtTime(start, now);
  p.linearRampToValueAtTime(depth, now + .016);
  p.setValueAtTime(depth, now + .079);
  p.linearRampToValueAtTime(1, now + .31);
  accentUntil = now + .134;
}
function note(name, vol, pan = 0, rate = 1, delay = 0, travel = 0, lead = false) {
  if (vol < .006 || voices.size >= 32) return;
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = instrument(name); src.playbackRate.value = rate;
  const when = ctx.currentTime + delay, bus = lead ? mix : backing;
  src.connect(g); g.gain.value = vol;
  if (name === 'wind' || name === 'river' || name === 'rain') {
    src.loop = true; g.gain.value = 0; fade(g.gain, vol, .55);
  }
  if ((pan || travel) && ctx.createStereoPanner) {
    const side = ctx.createStereoPanner();
    side.pan.setValueAtTime(clamp(pan, -.87, .87), when);
    if (travel) side.pan.linearRampToValueAtTime(clamp(pan + travel, -.87, .87), when + src.buffer.duration / rate);
    g.connect(side); side.connect(bus);
  } else g.connect(bus);
  const voice = { src, g };
  src.onended = () => { voices.delete(voice); src.disconnect(); g.disconnect(); };
  src.start(when); voices.add(voice);
}
function hush(duration = .036) {
  pending.clear(); gaps.clear(); accentUntil = 0;
  landings.length = 0;
  if (backing) fade(backing.gain, 1, duration);
  for (const { src, g } of voices) {
    fade(g.gain, 0, duration);
    src.stop(ctx.currentTime + duration + .002);
  }
  voices.clear(); running = false;
}

function score(cue, delay = 0) {
  if (cue === 'start') {
    // Variations on the same open fifth. Keep the first bars spare so
    // the approaching army and, at Stormwatch, the storm get space.
    const scene = world.ground?.scene;
    if (world.ground?.storm) {
      note('horn', .16, -.34, .75); note('horn', .104, .38, .5, .235);
      note('drum', .21, .17, .82, .31); return;
    }
    if (scene === 0 || scene === 5) {
      note('drum', .31, -.12, .76); note('drum', .157, .33, 1.14, .15);
      note('drum', .23, .13, .93, .275);
      note('horn', .12, -.16, scene === 0 ? 1 : .75, .28); return;
    }
    if (scene === 1 || scene === 2) {
      const r = scene === 1 ? .75 : 1;
      note('chime', .125, -.28, r); note('chime', .087, .22, r * 1.5, .17);
      note('drum', .2, 0, .88, .26); note('horn', .118, .19, r, .32); return;
    }
    note('drum', .35); note('horn', .19, -.12, 1, .022);
    note('drum', .22, .12, 1.18, .24); note('horn', .16, .18, 1.5, .236);
    note('chime', .065, .29, .75, .27);
  } else if (cue === 'win') {
    note('drum', .31, 0, 1, delay); note('horn', .18, -.17, 1, delay);
    note('horn', .15, .16, 1.5, delay + .19); note('drum', .19, .1, .87, delay + .37);
    note('horn', .19, -.14, 2, delay + .412); note('horn', .15, .17, 1.25, delay + .416);
    note('chime', .125, .21, .75, delay + .47); note('chime', .088, -.23, 1, delay + .61);
  } else {
    note('drum', .25, .12, .83, delay); note('horn', .15, -.1, 1.2, delay); note('horn', .12, .1, 1, delay + .31);
    note('chime', .077, .27, .5, delay + .37);
  }
}

const base = d => d.tree?.base || d.id;
const beast = d => d.category === 'beasts' || base(d) === 'minotaur' || base(d) === 'cerberus';
const guard = d => FO.flags.coherence ? FO.bodyOf(d).guard : d.shotCatch;
const guardPose = d => guard(d) || (FO.flags.coherence ? d.guardPose : base(d) === 'knight');
const speed = () => (FO.ui?.speed || 1) * (FO.timeScale?.() ?? 1);
function position(u) {
  if (!u || !Number.isFinite(u.x + u.y)) return { pan: 0, level: 1 };
  const v = FO.view, c = v?.cam;
  const x = 2 * (c ? (u.x - c.x) * c.z / v.vw : u.x / FO.W) - 1;
  const y = 2 * (c ? (u.y - c.y) * c.z / v.vh : u.y / FO.H) - 1;
  const edge = Math.max(0, Math.abs(x) - .75, Math.abs(y) - .75);
  // Let the director's close-ups bring forward centre-frame detail, while
  // a distant scrum on another lane no longer drowns the subject out.
  const close = c ? clamp((c.z - 1) * .62, 0, 1) : 0;
  const focus = u === v?.tracked ? 1.28 : 1 + close * (.17 - .34 * Math.min(1, x * x + y * y));
  return { pan: clamp(x * .8, -.84, .84), level: focus / (1 + edge * (1.78 + close * 1.65) + 5 * edge * edge) };
}
// One foreground event per family per frame. A camera-visible charge can
// displace a foot soldier's hit even if 100 units struck on the same tick.
const pending = new Map(), gaps = new Map();
// Leave short gaps in the background beat for principal cues. Events
// outside the camera fade before competing for a foreground slot.
const principal = new Set(['wall', 'burst', 'breath', 'charge', 'land', 'lightning', 'block', 'collapse', 'resurrect', 'mend', 'lock', 'rally']);
let accentUntil = 0;
const ready = () => audio.on && ctx && !document.hidden;
function cue(group, gap, name, u, volume, pitch = 1, travel = 0) {
  if (!ready() || world.mode !== 'running' || ctx.currentTime < gaps.get(group)) return;
  const { pan, level } = position(u), weight = volume * level * (.9 + .2 * rnd());
  if (weight < .009) return;
  const prev = pending.get(group);
  const lead = principal.has(group);
  const rank = lead ? weight * 1.22 + .046 * Math.min(1, level) : weight;
  if (!prev || prev.rank < rank) pending.set(group, { group, gap, name, pan, weight, pitch, travel, lead, rank });
}
function flush(now) {
  if (!pending.size) return;
  const sorted = Array.from(pending.values()).sort((a, b) => b.rank - a.rank);
  pending.clear();
  const rate = clamp(speed() ** .22, .8, 1.07);
  const load = FO.fine.vfx?.load || 0;
  if (sorted[0].lead && sorted[0].weight > .21) duck(now, sorted[0].weight);
  for (const e of sorted.slice(0, 4)) {
    if (!e.lead && voices.size >= 27) continue;
    const busy = clamp((voices.size - 9) / 14, 0, 1);
    const gain = e.lead ? 1 - .11 * busy : 1 - .19 * load - .25 * busy;
    const scatter = e.lead ? .045 : .093;
    note(e.name, e.weight * gain, e.pan, rate * e.pitch * (1 + scatter * (2 * rnd() - 1)), 0, e.travel, e.lead);
    gaps.set(e.group, now + e.gap * (.72 + .6 * rnd() + (e.lead ? 0 : .5 * busy)));
  }
}

const feet = new WeakMap(), landings = [];
function surface(u) {
  const tile = world.terrainAt(u.x, u.y)?.id;
  if (tile !== 'road') return tile;
  const deck = FO.fine.terrain?.deck?.(Math.floor(u.x / FO.TILE), Math.floor(u.y / FO.TILE));
  return deck && !deck.stone ? 'timber' : tile;
}
// Only feet that actually planted contribute. Combine them on each side
// of the camera, with the closest boots pulling the sound towards them.
function march(groups, u, step, wood) {
  const { pan, level } = position(u);
  if (level < .13) return;
  const side = pan > 0 ? 1 : 0;
  const g = groups[side] ||= { x:0, y:0, mass:0, timber:0, step };
  g.x += level * u.x; g.y += level * u.y; g.mass += level;
  if (wood) g.timber += level;
}
function cadence(groups) {
  for (let i = 0; i < 2; i++) {
    const g = groups[i]; if (!g) continue;
    const wood = g.timber > g.mass * .5, left = g.step % 2;
    const vol = (.073 + .011 * Math.min(g.mass, 9)) * (left ? .78 : 1);
    const pitch = (left ? 1.04 : .93) * (i ? 1.04 : .96);
    g.x /= g.mass; g.y /= g.mass;
    cue(i ? 'marchR' : 'marchL', .129, wood ? 'timber' : 'march', g, vol, pitch);
  }
}
// Use the same plant as the terrain marks in contact.js. The shared
// stride replaces the loose marching loop for as long as the line holds.
function footfall(u, d, ranks, foot) {
  const step = FO.fine.foot(u), tile = world.tileIndex(u.x, u.y);
  let last = feet.get(u);
  const floor = last?.tile === tile && last.version === world.tileVersion ? last.floor : surface(u);
  if (!last) {
    last = { step, floor };
    feet.set(u, last);
  }
  const planted = step !== last.step, entered = floor === 'water' && last.floor !== 'water';
  last.step = step; last.floor = floor; last.tile = tile; last.version = world.tileVersion;
  const big = d.r >= 20, charge = FO.isCharging(u), wood = floor === 'timber';
  const rate = clamp(1.15 - (d.r - 10) * .013, .81, 1.16);
  if (entered) cue('water', .49, 'splash', u, big ? .186 : .109, rate);
  const previousBeat = last.beat;
  last.beat = null;
  if (!u.moving || u.stunned) return;
  if (floor === 'water' || u.swimming) {
    if (planted && !entered) cue('water', .37, 'wade', u, big ? .093 : .057, rate * 1.14);
    return true;
  }
  if (foot ? foot === 'wet' : base(d) === 'slime' || d.grid || d.roll) return;
  const line = FO.flags.ranks && !u.buckle && FO.ranks?.state(u);
  if (line?.mode === 'advance' && FO.fine.rankWalk(u)) {
    last.beat = line.beat;
    // In very large battles the sampled set rotates. Avoid replaying
    // a late footfall from a marcher who missed the previous scan.
    const age = world.time - line.beat - step * FO.fine.rankStep;
    if (planted && previousBeat === line.beat && age < .098 * Math.max(1, speed())) march(ranks, u, step, wood);
    return true;
  }
  if (line && (line.mode === 'cover' || line.mode === 'fill' || line.mode === 'return') &&
      u.vx * u.vx + u.vy * u.vy > 64) {
    if (planted || last.shift !== line.since) {
      last.shift = line.since;
      cue('shuffle', .307, wood ? 'timber' : 'shuffle', u, line.mode === 'return' ? .088 : .127, rate,
        clamp(u.vx / 350, -.23, .23));
    }
    return true;
  }
  const featured = big || charge || u === FO.view?.tracked;
  if (!wood && !featured) return;
  if (planted) {
    const vol = (step % 2 ? .92 : 1) * (big ? .213 : charge ? .148 : .108);
    if (wood) cue('deck', firstContact ? .153 : .225, 'timber', u, vol, rate);
    if (featured) cue('step', .198, foot || (big ? 'stomp' : beast(d) ? 'hoof' : 'boot'),
      u, vol * (wood ? .8 : 1), rate);
  }
  return true;
}

// Match the closing motion in the pose. Build anticipation only where
// the attacking gesture is already possible. A cancelled gesture can
// make a breath or rustle, never an impact or an outgoing projectile.
const preparing = new WeakMap();
function windup(u, d, a) {
  if (u.stunned || !u.shotOK || u.cd > .7 || u.untargetable || u.z) return;
  let t = u.target;
  const charge = a.type === 'melee' && FO.isCharging(u) && u.ts.run;
  const magic = a.type === 'zap';
  const breath = a.type === 'breath' && d.r >= 20;
  const brute = a.type === 'melee' && d.r >= 22 && a.dmg >= 30;
  if (!(charge || magic || breath || brute)) return;
  // One inhalation at the start of a continuous stream of puffs.
  if (breath && world.time - u.firedT < .75) return;
  const prior = preparing.get(u);
  if (prior && (prior.shot === u.firedT || world.time - prior.t < .69)) return;
  // Formations pick their first target on the firing tick itself.
  // Listen for the two opposing fronts reaching casting distance, with
  // a bounded lookup for the entire group even in an army of wizards.
  const marching = magic && !t && u.ts.fm && !u.ts.fm.firing;
  if (marching && searches > 0 && !(ctx.currentTime < gaps.get('windup'))) {
    searches--;
    const r = a.range * FO.sightMul(u, a) * .92 + 54;
    let nearest = r * r;
    world.forNear(u.x, u.y, r, o => {
      if (!o.alive || o.side === u.side || o.under || o.untargetable) return;
      const d2 = (o.x - u.x) ** 2 + (o.y - u.y) ** 2;
      if (d2 < nearest) { nearest = d2; t = o; }
    });
  }
  if (!t?.alive) return;
  const dx = t.x - u.x, dy = t.y - u.y, distance = Math.hypot(dx, dy);
  const reach = (a.range || (d.r + t.def.r + (a.reach || 4))) * FO.sightMul(u, a) * (marching ? .92 : 1);
  const closing = Math.max(1, (dx * (u.vx - t.vx) + dy * (u.vy - t.vy)) / Math.max(1, distance));
  const when = Math.max(u.cd / Math.max(.01, u.rateMul), (distance - reach) / closing);
  const ahead = charge ? .61 : magic ? .34 : .44;
  if (when > ahead || when < .08 || (a.min || 0) > distance) return;
  preparing.set(u, { t: world.time, shot: u.firedT });
  const rate = clamp(ahead / when, 1, 1.17);
  if (charge) {
    cue('rush', 1.36, 'rush', u, .237, rate, u.face * .34);
    const braced = FO.flags.coherence ? guard(t.def) || FO.bodyOf(t.def).brace : t.def.shotCatch;
    if (braced && when >= .33) cue('brace', 1.03, 'brace', t, .136, .85);
  } else if (magic) cue('windup', .87, 'gather', u, .127, rate, u.face * .09);
  else cue('inhale', .95, 'inhale', u, breath ? .183 : .14, rate * (brute ? .83 : 1));
}
// A volley gets a single passing whistle moving through the camera's
// centre. Follow actual projectiles, including late, high arcing shots.
function flight(now) {
  if (now < gaps.get('whistle') || now < accentUntil || voices.size >= 21) return;
  const shots = world.shots;
  for (let i = 0; i < shots.length; i++) {
    const p = shots[i];
    if (p.look !== 'arrow') continue;
    const age = p.lob ? p.lob.t : p.max - p.life;
    if (age < .105 || age > .21) continue;
    const size = shots.length < 4 ? .058 : .084;
    cue('whistle', .4, 'whistle', p, size, p.lob ? .79 : 1, clamp(p.vx / 920, -.58, .58));
  }
}
let scan = 0, beat = 0, accent = 0, count = 0, offset = 0, searches = 0;
function field(now) {
  // Sample the formation on the music clock, never one source per marcher.
  const units = world.units, n = units.length, k = Math.min(n, 160);
  const groups = [null, null], ranks = [null, null];
  searches = 2;
  for (let i = 0; i < k; i++) {
    const u = units[(Math.floor(i * n / k) + offset) % n];
    if (!u.alive || u.carried || u.under) continue;
    const d = u.def, a = d.attack;
    windup(u, d, a);
    if (a.type === 'breath' && world.time - u.firedT < .18) {
      cue('breath', .34, a.wash ? 'surge' : a.el === 'cold' ? 'snow' : 'fire', u, .27, .95, u.face * .18);
    }
    const foot = FO.flags.coherence && FO.bodyOf(d).foot;
    if (foot === 'none' || (!d.flying && !u.z && footfall(u, d, ranks, foot))) continue;
    if (now < beat || !u.moving || u.stunned || u.z || world.time - u.firedT < .32) continue;
    const { pan, level } = position(u), side = pan > 0 ? 1 : 0;
    const weight = level * (.53 + .47 * rnd());
    if (weight < .085) continue;
    const group = groups[side];
    if (group && group.weight >= weight) { group.size++; continue; }
    const type = foot || (d.flying ? 'wing' : base(d) === 'slime' ? 'wet' : beast(d) ? 'hoof' : 'boot');
    groups[side] = { type, pan, level, weight, size: group ? group.size + 1 : 1, radius: d.r };
  }
  offset = (offset + 1) % Math.max(1, n);
  if (ranks[0] || ranks[1]) cadence(ranks);
  if (now < beat) return;
  for (let side = 0; side < 2; side++) {
    const g = groups[side]; if (!g || now < accentUntil || voices.size >= 24) continue;
    const { type, level, pan, size, radius } = g;
    if (type === 'wing' && count % 2) continue;
    const vol = (.069 + Math.min(size, 14) * .005) * level * (count % 2 ? .71 : 1) * (firstContact ? 1 : .71);
    const rate = clamp(1.12 - (radius - 10) * .018, .75, 1.18) * (.91 + rnd() * .15);
    note(type, vol, pan, rate, side * .055);
    if (size >= 5 && type !== 'wing' && rnd() < .7) note(type, vol * .57, pan * .76, rate * 1.16, .04 + rnd() * .096);
  }
  const tempo = clamp(Math.sqrt(speed()), .68, 1.34);
  beat = now + .242 / tempo; count++;
  if (now >= accent && now >= accentUntil && voices.size < 22) {
    const phrase = (count >> 2) % 3;
    if (phrase === 0) {
      note('horn', .085, -.3, .75); note('horn', .062, .25, 1, .37);
    } else {
      note('drum', .14, -.18, .86); note('drum', .098, .14, 1.13, .24 / tempo);
      if (phrase === 2) note('chime', .055, .19, .5, .5 / tempo);
    }
    accent = now + 6 + rnd() * 4;
  }
}
function tick() {
  clock = null;
  if (!ready()) return;
  if (world.mode !== 'running') { if (running) hush(); return; }
  const now = ctx.currentTime;
  if (!running) {
    running = true; beat = scan = now; count = 0; accent = now + 5.2;
    if (world.ground?.scene === 4) note('river', world.ground.storm ? .06 : .092);
    if (world.ground?.storm) note('rain', .128);
    note('wind', .052, 0, [.94, .76, 1.23, .85][world.ground?.scene] || 1);
  }
  if (now >= scan) { scan = now + .032; field(now); flight(now); }
  for (let i = landings.length - 1; i >= 0; i--) {
    const f = landings[i];
    if (f.at > world.time) continue;
    landings.splice(i, 1);
    cue(f.group || (f.big ? 'collapse' : 'fall'), f.big ? .34 : .182, f.name, f, f.volume, f.pitch);
    if (f.deck && f.big) cue('deck', .2, 'timber', f, .19, .78);
  }
  flush(now);
  schedule();
}
function schedule() {
  if (ready() && clock == null) clock = window.requestAnimationFrame(tick);
}

audio.unlock = function () {
  if (!audio.on || document.hidden) return;
  try {
    if (!ctx) init();
    if (!ctx) return;
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
    schedule();
  } catch (_) { ctx = null; audio.output = null; }
};
audio.toggle = function () {
  audio.on = !audio.on;
  try { localStorage.setItem('svgwars.sound', audio.on ? 'on' : 'off'); } catch (_) {}
  if (audio.on) audio.unlock();
  if (ctx) { if (!audio.on) hush(); fade(audio.output.gain, audio.on ? audio.level : 0, .019); }
  return audio.on;
};
audio.setLevel = function (n) {
  audio.level = Math.max(.05, Math.min(1, n));
  try { localStorage.setItem('bannerfolk.volume', String(audio.level)); } catch (_) {}
  if (ctx && audio.on) fade(audio.output.gain, audio.level, .019);
};
const volume = { hit:.17, thump:.24, twang:.16, pew:.13, bang:.22, whoosh:.17, roar:.23, boom:.29,
  pop:.16, bigpop:.26, zap:.23, heal:.11, raise:.15, place:.118, click:.09, march:.12, timber:.18 };
audio.play = function (name) {
  if (!ready() || ctx.currentTime < gaps.get(name)) return;
  if (name === 'start' || name === 'win' || name === 'draw') { score(name); return; }
  if (!volume[name]) return;
  note(name, volume[name], 0, name === 'click' ? 1 : .93 + rnd() * .14);
  gaps.set(name, ctx.currentTime + (name === 'click' ? .032 : name === 'place' ? .058 : .12));
};
for (const event of ['pointerdown', 'keydown', 'touchend']) {
  window.addEventListener(event, audio.unlock, { capture: true, passive: true });
}
document.addEventListener('visibilitychange', () => {
  if (!ctx || !audio.on) return;
  if (document.hidden) hush(); else audio.unlock();
});
let firstContact = true;
FO.on('start', () => { firstContact = true; hush(); audio.play('start'); schedule(); });
FO.on('reset', () => hush());
FO.on('end', result => {
  // The last casualty still tumbles after the simulation clock stops.
  const final = landings.reduce((a, b) => !b.group && (!a || b.volume > a.volume) ? b : a, null);
  hush(.13);
  if (!ready()) return;
  let delay = .12;
  if (final) {
    const { pan, level } = position(final), contact = Math.max(0, final.at - world.time);
    note(final.name, final.volume * level, pan, final.pitch, contact);
    delay = contact + .19;
  }
  const victory = result.kind === 'win' && (FO.march?.active ? result.winnerTeam === 1 :
    !(FO.playing && FO.lv && result.winnerTeam !== FO.lv.ME));
  score(victory ? 'win' : 'draw', delay);
});

FO.on('banner',(u,id)=>{
  if (!ready() || world.mode!=='running' || ctx.currentTime<gaps.get('flag')) return;
  const {pan,level}=position(u);
  const vol=Math.min(1.1,level)*(u.tag ? .39 : .28);
  note('shuffle',vol*.38,pan,1.35,0,pan*.08,true);
  note('flag-'+id,vol,pan,1,.038,-pan*.38,true);
  gaps.set('flag',ctx.currentTime+.26);
});
// A call by hand lands on drums with the horns behind it. The invitation is
// two small bells, once for each time the banner is ready.
FO.on('banner-raise',u=>{
  if (!ready() || world.mode!=='running') return;
  const {pan}=position(u);
  note('drum',.42,pan,.72,0,0,true);note('drum',.24,pan,1.05,.13,0,true);
  note('horn',.17,pan-.2,1,.06,0,true);note('horn',.14,pan+.2,1.5,.1,0,true);
});
FO.on('banner-call',u=>{
  if (!ready() || world.mode!=='running') return;
  const {pan}=position(u);
  note('chime',.085,pan,1,0,0,true);note('chime',.075,pan,1.5,.09,0,true);
});
FO.on('thunder', (x, y) => {
  if (!ready() || world.mode !== 'running' || ctx.currentTime < gaps.get('thunder')) return;
  const { pan, level }=position({ x, y });
  note('thunder', .19 + .12 * Math.min(1, level), pan * .7, .78 + .19 * rnd(), .35, -pan * .89);
  gaps.set('thunder', ctx.currentTime + 1.3);
});
const blocked = new WeakMap(), bolts = new WeakMap(), driven = new WeakMap();
// No victory cue for being cut off or trying to get back. A successful
// return gets one low answer across the whole section.
FO.on('rank', e => {
  if (!FO.flags.ranks || !ready() || world.mode !== 'running') return;
  const u = e.u;
  if (e.kind === 'rally') {
    cue('rally', 1.27, 'rally', e, .173 + .003 * Math.min(10, e.count), .97);
  } else if (e.kind === 'filled' && u?.alive && !u.z && !u.carried && !u.buckle) {
    const floor = surface(u);
    const shield = guardPose(u.def) || e.other && guardPose(e.other.def);
    const name = shield ? 'lock' : floor === 'timber' ? 'timber' : floor === 'water' ? 'wade' : 'march';
    cue('lock', .341, name, u, shield ? .192 : .154, .92);
  }
});
// One voice per contact. Share the field's existing mixer slots so a
// simultaneous line of parries still leaves room for footsteps and spells.
FO.on('exchange', (u, v, e) => {
  if (!FO.flags.exchanges || !ready() || world.mode !== 'running') return;
  const { kind, nx, ny, power, turn = 0 } = e;
  const strength = .61 + power * .42, rate = clamp(1.19 - .014 * v.def.r, .77, 1.12);
  const forward = nx * .27, side = -ny * turn * .21;
  switch (kind) {
    case 'hammer':
      if (driven.get(v) !== world.time) cue('charge', .276, 'crush', e, .34 * strength, .91, forward);
      break;
    case 'plant': cue('charge', .276, 'plant', e, .337 * strength, rate); break;
    case 'catch': cue('block', .171, 'catch', e, .307 * strength, 1, forward); break;
    case 'bind': {
      const sound = beast(u.def) && beast(v.def) ? 'rake' : 'bind';
      cue('block', .17, sound, e, .214 * strength, rate, side);
      break;
    }
    case 'rebound': cue('block', .191, 'rebound', e, .265 * strength, rate, -forward - side); break;
    case 'vault':
      cue('block', .203, v.def.armor >= 3 || guard(v.def) ? 'rebound' : 'rake',
        e, .233 * strength, rate, -forward - side);
      break;
    case 'snare': cue('impact', .132, u.def.flying ? 'rake' : 'bite', e, .246 * strength, rate * .85, forward); break;
    case 'drag': cue('impact', .132, 'bite', e, .218 * strength, .81, side - forward); break;
    case 'reel': cue('flight', .147, 'tongue', e, .182 * strength, rate, -forward); break;
    case 'backfire': cue('flight', .147, 'backfire', u, .209 * strength, 1, forward); break;
    case 'scatter': cue('charge', .25, 'clip', e, .289 * strength, .73, forward + side); break;
    case 'clip': cue('arrow', .119, 'clip', e, .187 * strength, rate, side + forward * .43); break;
    case 'glance':
      if (blocked.get(v) !== world.time) cue('ricochet', .153, 'glance', e, .144 * strength, rate, -forward);
      break;
    case 'wall': cue('land', .186, 'break', e, .263 * strength, rate); break;
    case 'ram': cue('impact', .139, 'thump', e, .195 * strength, rate, forward * .54); break;
    case 'crack':
      cue('break', .196, FO.hasStatus(v, 'frozen') ? 'ice' : 'break', e, .223 * strength, rate);
      break;
    case 'quench': cue('element', .231, 'quench', e, .167 * strength, rate); break;
    case 'thaw': cue('element', .218, 'quench', e, .173 * strength, rate * 1.18, forward * .4); break;
    // A slip already has the dodge's swish. Compression is silent.
  }
});
// A cancelled spring never pops. Battle time controls this cue even
// when a slow-motion moment starts between contact and release.
FO.on('spring-release', (u, v) => {
  if (!FO.flags.exchanges) return;
  const pitch = clamp(1.21 - .016 * u.def.r, .73, 1.12);
  cue('block', .181, 'spring', v, .221, pitch, clamp((u.x - v.x) / 99, -.39, .39));
});
FO.on('skid', (u, velocity) => {
  if (!ready() || velocity < 62) return;
  const floor = surface(u), k = Math.min(1, velocity / 280);
  const name = floor === 'water' ? 'wade' : floor === 'timber' ? 'timber' : 'skid';
  cue('slide', .19, name, u, .084 + .121 * k, .77 + .23 * k, u.buckle.x / 950);
  if (!guard(u.def)) return;
  // Direct hits from the charging line can drive shields fast enough
  // to flex. Only rattle the second rank once it actually starts moving.
  if (velocity >= 245) {
    driven.set(u, world.time);
    cue('wall', .53, 'wall', u, firstContact ? .49 : .33, .84 + .23 * rnd(), u.buckle.x / 1350);
  } else cue('rattle', .113, 'brace', u, .069 + .116 * k, .78 + .39 * k, u.buckle.x / 960);
});
FO.on('hit', (u, amount, src, o = {}) => {
  if (!ready()) return;
  if (FO.fine.action.paired(src, u)) { if (amount > 0) firstContact = false; return; }
  const d = u.def, body = FO.flags.coherence && FO.bodyOf(d), big = amount >= 34;
  const a = body ? o.projectile || o.action?.def?.attack : src?.def?.attack;
  const shield = body ? body.guard : d.shotCatch;
  const metal = (body ? body.material === 'metal' : d.metal) || shield;
  const slime = body ? body.material === 'slime' : base(d) === 'slime';
  const el = body ? o.el || o.projectile?.el : u.lastEl || a?.el;
  const zap = body ? o.chain != null : a?.type === 'zap', shock = el === 'shock' || zap;
  if (firstContact && amount > 0) {
    firstContact = false;
    if (world.startTotal >= 24 && driven.get(u) !== world.time && !shock) {
      const { pan, level } = position(u);
      note('drum', .28 * level, pan * .31, .75);
      if (metal) note('shield', .16 * level, pan, .74, .04);
      note('wing', .14 * level, pan, .81, .13, -.55);
    }
  }
  if (blocked.get(u) === world.time || driven.get(u) === world.time) return;
  if (a?.look === 'arrow' && !el && !metal && !slime && (!body || body.material === 'flesh')) {
    cue('arrow', .12, 'thunk', u, .176, d.r >= 20 ? .84 : 1.04);
    return;
  }
  const glance = metal && (amount <= 5 || amount < (a?.dmg || 0) * .45);
  let name = big ? 'thump' : 'hit';
  if (zap) {
    // Links fire on one simulation tick but illuminate in sequence.
    // Follow the last link with one travelling crackle per chain.
    let b = bolts.get(src);
    if (!b || b.t !== world.time) {
      b = { t:world.time, first:u, links:0 };
      bolts.set(src, b);
    } else b.links++;
    if (body) b.links = o.chain;
    b.last = u;
    return;
  }
  if (shock) name = 'spark';
  else if (el === 'water') name = 'splash';
  else if (el === 'poison') name = 'venom';
  else if (el === 'fire') name = 'flare';
  else if (el === 'cold') name = 'ice';
  else if (slime) name = 'splat';
  else if (body?.material === 'spirit') name = 'wisp';
  else if (body?.material === 'stone') name = 'break';
  else if (body?.material === 'ice') name = 'ice';
  else if (glance) name = 'glance';
  else if (shield) name = rnd() < .49 ? 'shield' : 'clank';
  else if (metal || (src?.def?.metal && a?.type === 'melee' && rnd() < .45)) name = 'clank';
  const volume = name === 'glance' ? .109 : shock ? .127 : big ? .252 : .13 + Math.min(amount, 26) * .0026;
  const pitch = big ? .82 : .89 + .29 * rnd();
  const elemental = shock || name === 'ice' || name === 'flare' || name === 'venom' || name === 'splash';
  cue(elemental ? 'element' : 'impact', elemental ? .181 : .121, name, u, volume, pitch, glance ? -.24 * u.face : 0);
});
// Reuse the old foreground groups and cooldowns. A whole pack still
// gets a single shared voice when the front rank hits at once.
const strokes = {
  bite:'bite', coil:'bite', pounce:'rake', rake:'rake', knife:'knife',
  chop:'chop', sting:'sting', drain:'drain', haunt:'haunt'
};
FO.fine.action.onStrike((u, charged, d, target) => {
  if (!ready() || FO.fine.action.paired(u, FO.flags.coherence && target)) return;
  const a = d.attack;
  const big = charged || a.splash || d.r >= 20 && a.dmg >= 24 || a.dmg >= 38;
  if (big && driven.get(target) !== world.time) cue('charge', .303, 'crush', target || u, d.r > 26 ? .364 : .272, d.r > 26 ? .84 : 1);
  const style = FO.fine.rhythm(d).style;
  const name = style === 'dart' ? (base(d) === 'mouse' ? 'bite' : 'knife') :
    style === 'sting' && (d.id === 'bee_gym' || d.id.startsWith('chadbee')) ? 'hit' : strokes[style];
  const pitch = clamp(1.18 - d.r * .015, .76, 1.11);
  if ((beast(d) && d.r > 11) || (big && d.r >= 20)) {
    if (name) cue('growl', .72, name, u, .146, pitch);
    else cue('growl', .72, 'grunt', u, .163, d.r > 20 ? .7 : big ? .83 : 1);
  } else if (FO.flags.coherence ? !FO.bodyOf(d).elastic : base(d) !== 'slime') cue('blade', .171, name || 'swish', u, name ? .091 : .099,
    name ? pitch : big ? .73 : 1, u.face * .12);
}, (u, charged, d, target) => {
  if (!FO.fine.action.paired(u, target)) cue('blade', .171, 'swish', u, .088, charged ? .79 : 1, u.face * .2);
});
FO.on('shield', u => {
  blocked.set(u, world.time);
  cue('block', .158, 'shield', u, .244, .91);
  cue('ricochet', .39, 'glance', u, .102, 1.11, u.face * .41);
});
FO.on('dodge', u => cue('blade', .11, 'swish', u, .126, 1.19));
FO.on('shot-blocked', (x, y) => cue('block', .128, 'thunk', {x, y}, .19, 1.28));
FO.on('shoot', (u, kind) => {
  const a = u.def.attack;
  if (a.type === 'tongue' && FO.fine.action.paired(u)) return;
  if (kind === 'roar') { cue('growl', 1.08, 'roar', u, .264, u.def.r >= 28 ? .83 : 1); return; }
  const name = FO.fine.rhythm(u.def).style === 'tongue' ? 'tongue' :
    a.el === 'water' ? 'surge' : a.el === 'cold' ? 'snow' : a.el === 'fire' && kind === 'pew' ? 'flare' :
    base(u.def) === 'banshee' ? 'wisp' : kind || 'twang';
  cue('flight', .123, name, u, kind === 'bang' ? .211 : .157, 1, u.face * .29);
});
FO.on('land', (u, throwInfo, hits) => {
  const big = u.def.r >= 20 || hits >= 3 || throwInfo?.quake, ground = surface(u);
  cue('land', .246, ground === 'water' ? 'splash' : big ? 'crush' : 'thump', u, big ? .342 : .246, .9);
  if (ground === 'timber') cue('deck', .182, 'timber', u, .167, .89);
});
FO.on('soft-land', (x, y, shot) => cue('land', .146, shot.el === 'cold' ? 'ice' :
  shot.el === 'fire' ? 'flare' : world.terrainAt(x, y)?.id === 'water' ? 'splash' : 'splat', {x, y}, .161));
FO.on('zap', u => {
  if (!ready()) return;
  const b = bolts.get(u), linked = b?.t === world.time;
  const target = linked ? b.first : u;
  cue('lightning', .225, 'zap', target, .333, 1, linked ? position(b.last).pan - position(target).pan : 0);
  if (linked && b.links && landings.length < 64) {
    landings.push({ x:b.last.x, y:b.last.y, name:'spark', group:'arc',
      at:world.time + FO.chainDelay(b.links), volume:.168, pitch:1.14 });
  }
});
FO.on('tile-broken', (x,y) => cue('break', .21, 'break', {x,y}, .209));
FO.on('heal', (u, target) => {
  if (FO.flags.coherence) u = target || u;
  else if (u?.def?.attack?.type === 'heal' && u.target?.side === u.side) u = u.target;
  cue('mend', .63, 'heal', u, .098);
});
FO.on('raise', u => cue('resurrect', .53, 'raise', u, .17));
FO.on('boom', (x, y, r, look) => cue('burst', .268, look === 'heal' ? 'heal' :
  look === 'cold' || look === 'ice' ? 'ice' : look === 'dirt' ? 'thump' : 'boom',
  {x, y}, look === 'heal' ? .1 : .29, clamp(1.27 - r / 206, .73, 1.24)));
FO.on('death', (u, src, o) => {
  if (!ready() || o?.life || o?.quiet || world.mode !== 'running') return;
  const d = u.def, big = d.r >= 20, kind = FO.flags.coherence ? FO.bodyOf(d).material : base(d);
  if (FO.hasStatus(u, 'frozen') || (FO.flags.coherence ? kind === 'ice' : d.element === 'cold')) return cue('fall', .19, 'ice', u, .178);
  if (kind === 'slime') return cue('fall', .19, 'wet', u, .185, .83);
  if (kind === 'spirit' || kind === 'ghost' || kind === 'banshee') return cue('fall', .31, 'wisp', u, .129, .79);
  // Match the half-second departure pose and its ground contact. Queue
  // in world seconds so the body and the sound agree through slow motion.
  if (landings.length >= 64) return;
  const floor = surface(u), name = floor === 'water' ? 'splash' : big ? 'bigpop' : 'pop';
  landings.push({ x:u.x, y:u.y, big, name, deck:floor === 'timber',
    at:world.time + .5 * (d.flying ? .58 : big ? .51 : .44),
    volume:big ? .335 : .138, pitch:d.r > 26 ? .79 : big ? .92 : 1 });
});
})(window.FO);
