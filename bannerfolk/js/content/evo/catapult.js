/* Bannerfolk · evolution drawings: the Catapult tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // the catapult's spoked cart wheel, in any paint
  const wheel = (x, y, r, rim, hub) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${rim}"/>
      <path d="M${x} ${y - r + 2} V${y + r - 2} M${x - r + 2} ${y} H${x + r - 2}" fill="none" stroke-width="2"/>
      <circle cx="${x}" cy="${y}" r="${(r * 0.32).toFixed(1)}" fill="${hub}" stroke-width="2.5"/>`;
  // a little helmeted friend's head (faces right)
  const head = (x, y, r, helm, sw) => `
      <circle cx="${x}" cy="${y}" r="${r}" fill="${K.SKIN}" stroke-width="${sw}"/>
      <path d="M${x - r - 1} ${y - 1} C${x - r - 1} ${y - r * 1.5} ${x + r + 1} ${y - r * 1.5} ${x + r + 1} ${y - 1} Z" fill="${helm}" stroke-width="${sw}"/>
      ${K.eyes(x - r * 0.05, y + r * 0.22, r * 0.6, Math.max(1.8, r * 0.19))}`;
  // a whole flung friend: head, shirt, both fists punched up high, boots down
  const friend = (x, y, r, helm, shirt) => {
    if (shirt === undefined) return head(x, y, r, helm, 4) + `
      <ellipse cx="${x + r * 0.25}" cy="${y + r * 0.64}" rx="${(r * 0.2).toFixed(1)}" ry="${(r * 0.15).toFixed(1)}" fill="#c0504a" stroke-width="1.5"/>`;
    const bx = x - r * 0.42, by = y + r * 2.05;
    return `
      <path d="M${x - r * 0.35} ${y + r * 1.4} L${bx} ${by} M${x + r * 0.35} ${y + r * 1.4} L${x + r * 0.42} ${by}" fill="none" stroke-width="3.5"/>
      <g fill="#3a3340" stroke-width="2.5"><path d="M${bx - 2.5} ${by - 1.5} H${bx + 2} C${bx + 5} ${by - 1.5} ${bx + 5} ${by + 2.5} ${bx + 2} ${by + 2.5} H${bx - 2.5} Z"/><path d="M${x + r * 0.42 - 2.5} ${by - 1.5} H${x + r * 0.42 + 2} C${x + r * 0.42 + 5} ${by - 1.5} ${x + r * 0.42 + 5} ${by + 2.5} ${x + r * 0.42 + 2} ${by + 2.5} H${x + r * 0.42 - 2.5} Z"/></g>
      ${K.line(`M${x + r * 0.6} ${y + r * 0.95} L${x + r * 1.45} ${y - r * 0.85}`, shirt, 4)}
      ${K.line(`M${x - r * 0.6} ${y + r * 0.95} L${x - r * 1.45} ${y - r * 0.85}`, shirt, 4)}
      <path d="M${x - r * 0.75} ${y + r * 1.5} C${x - r * 0.85} ${y + r * 0.55} ${x + r * 0.85} ${y + r * 0.55} ${x + r * 0.75} ${y + r * 1.5} Z" fill="${shirt}" stroke-width="3"/>
      <g fill="${K.SKIN}" stroke-width="2.5">${[1, -1].map(d => `<rect x="${x + d * r * 1.45 - 3.6}" y="${y - r * 0.85 - 4.6}" width="7.2" height="6.6" rx="2.4"/><path d="M${x + d * r * 1.45 - 1.6} ${y - r * 0.85 - 4.6} V${y - r * 0.85 - 2}" fill="none" stroke-width="1.5"/>`).join('')}</g>
      ${head(x, y, r, helm, 3)}
      <path d="M${x - r * 0.05} ${y + r * 0.5} H${x + r * 0.55} C${x + r * 0.55} ${y + r * 0.85} ${x - r * 0.05} ${y + r * 0.85} ${x - r * 0.05} ${y + r * 0.5} Z" fill="#c0504a" stroke-width="1.5"/>`;
  };
  return {
  // Trebuchet: the cart grows a tall A-frame tower, a long arm with a sling and a hanging iron counterweight.
  // Red-brown oak and grey iron: a siege engine that flattens shield walls.
  catapult_trebuchet: {
    body: K.svg(`
      <path d="M50 4 V20" fill="none" stroke-width="3"/>
      <path d="M51 4 L66 9 L51 14 Z" fill="#c8402e" stroke-width="3"/>
      <path d="M8 74 H92 V84 H8 Z" fill="#7a4428"/>
      <path d="M26 76 L45 20 L55 20 L74 76 L63 76 L50 36 L37 76 Z" fill="#a8663a"/>
      <path d="M36 58 H64 V64 H36 Z" fill="#8a4f2e" stroke-width="3"/>
      ${K.line('M12 8 L80 34', '#c07a40', 6)}
      <path d="M12 8 L7 26 M12 8 L26 24" fill="none" stroke-width="2.5"/>
      <circle cx="16" cy="30" r="12" fill="#8c8c99"/>
      <clipPath id="evo_cat_tball"><circle cx="16" cy="30" r="12"/></clipPath>
      <path d="M2 26 H30 V33 H2 Z" fill="#5d6070" stroke-width="2.5" clip-path="url(#evo_cat_tball)"/>
      <circle cx="16" cy="30" r="12" fill="none"/>
      <g stroke="none" fill="#c9ced8"><circle cx="16" cy="29.5" r="1.6"/><circle cx="9" cy="29.5" r="1.6"/><circle cx="23" cy="29.5" r="1.6"/></g>
      <path d="M80 34 V42" fill="none" stroke-width="3"/>
      <path d="M64 42 H94 V66 H64 Z" fill="#5d6070"/>
      <path d="M64 50 H94 M64 58 H94" fill="none" stroke-width="2.5"/>
      <g stroke="none" fill="#c9ced8"><circle cx="69" cy="46" r="1.8"/><circle cx="89" cy="46" r="1.8"/><circle cx="69" cy="62" r="1.8"/><circle cx="89" cy="62" r="1.8"/></g>
      <circle cx="50" cy="22" r="5" fill="#c9ced8" stroke-width="3"/>
      ${wheel(20, 84, 9, '#6b4a2e', '#c9ced8')}
      ${wheel(80, 84, 9, '#6b4a2e', '#c9ced8')}`, { fit: 0.93 }),
  },

  // Earth-shaker: a taller, wider trebuchet slinging a lumpy clod of earth with grass still on it, its hopper a big
  // earth-filled bin. The whole lower half is caked in dark mud and the ground under it cracks into a puddle.
  catapult_shaker: {
    body: K.svg(`
      <clipPath id="evo_cat_frame"><path d="M22 76 L45 16 L55 16 L78 76 L66 76 L50 32 L34 76 Z M37 42 H63 V48 H37 Z M12 72 H88 V82 H12 Z"/></clipPath>
      <path d="M12 72 H88 V82 H12 Z" fill="#7a4428"/>
      <path d="M22 76 L45 16 L55 16 L78 76 L66 76 L50 32 L34 76 Z" fill="#a8663a"/>
      <path d="M37 42 H63 V48 H37 Z" fill="#8a4f2e" stroke-width="3"/>
      <g clip-path="url(#evo_cat_frame)">
        <path d="M0 62 C8 56 14 64 22 59 C30 54 36 63 44 58 C52 53 58 62 66 57 C74 53 80 62 88 57 C94 54 98 58 100 60 V100 H0 Z" fill="#4a3220" stroke="none" no-shade="1"/>
        <path d="M0 62 C8 56 14 64 22 59 C30 54 36 63 44 58 C52 53 58 62 66 57 C74 53 80 62 88 57 C94 54 98 58 100 60" fill="none" stroke-width="2.5"/>
      </g>
      <path d="M22 76 L45 16 L55 16 L78 76 L66 76 L50 32 L34 76 Z M12 72 H88 V82 H12 Z" fill="none"/>
      ${wheel(24, 84, 10, '#6b4a2e', '#c9ced8')}
      ${wheel(76, 84, 10, '#6b4a2e', '#c9ced8')}
      <path d="M2 89 C10 85 20 88 30 86 C40 84 48 88 56 86 C66 84 76 88 84 86 C92 85 98 87 98 90 C98 93 95 94 90 94 H8 C3 94 1 92 2 89 Z" fill="#9a7048" no-shade="1"/>
      <path d="M30 88 L36 91.5 L42 87.5 L48 91.5 L54 87.5 L60 91.5 L66 88 L70 90" fill="none" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M85 25 L72 42 M85 25 L94 42" fill="none" stroke-width="3"/>
      <path d="M64 42 H97 L93 70 H68 Z" fill="#7a4428"/>
      <path d="M64.6 50 H96.4 V55 H64.6 Z M66.4 61 H94.6 V66 H66.4 Z" fill="#5d6070" stroke-width="2.5" no-shade="1"/>
      <path d="M65 43 C65 34 73 31 79 33 C85 30 96 33 96 43 Z" fill="#4a3220" no-shade="1"/>
      ${K.line('M6 11 L85 25', '#c07a40', 9)}
      <path d="M7 12 L4 34 M7 12 L28 30" fill="none" stroke-width="2.5"/>
      <path d="M14 47 C14 53 13 57 16 60 C19 57 18 53 19 47 Z" fill="#5e3f26" stroke-width="2.5" no-shade="1"/>
      <path d="M4 36 C2 28 7 23 12 24 C15 20 23 20 26 25 C31 26 32 33 29 37 C31 42 26 48 21 47 C17 50 10 49 8 45 C3 44 2 39 4 36 Z" fill="#5e3f26"/>
      <g stroke="none"><circle cx="11" cy="33" r="2.6" fill="#8d8a80"/><circle cx="23" cy="40" r="2.2" fill="#8d8a80"/><circle cx="21" cy="29" r="1.7" fill="#a88a58"/></g>
      <path d="M9 26 L5 17 L12 21 L16 13 L19 21 L27 17 L23 26 Z" fill="#6aa84f" stroke-width="2.5"/>
      <circle cx="50" cy="19" r="6" fill="#c9ced8" stroke-width="3"/>
${[[7, 63, 6, -35], [93, 79, 5.5, 40]].map(([x, y, r, a]) => `
      <g transform="rotate(${a} ${x} ${y})"><path d="M${x} ${y + r * 2.2} C${x - r * 0.6} ${y + r} ${x - r} ${y + r * 0.6} ${x - r} ${y} A${r} ${r} 0 1 1 ${x + r} ${y} C${x + r} ${y + r * 0.6} ${x + r * 0.6} ${y + r} ${x} ${y + r * 2.2} Z" fill="#4a3220" stroke-width="3" no-shade="1"/>
      <circle cx="${x - r * 0.35}" cy="${y - r * 0.3}" r="${(r * 0.3).toFixed(1)}" fill="#a88a58" stroke="none"/></g>`).join('')}
      `, { fit: 0.93 }),
  },

  // Man-flinger: the throwing arm becomes a great Y-fork slingshot on the cart, red bands drawn back to a leather
  // pouch where a helmeted friend sits in the boulder's place. Lighter, springier tan wood.
  catapult_flinger: {
    body: K.svg(`
      <path d="M12 74 H88 V84 H12 Z" fill="#b07a46"/>
      ${K.line('M76 16 L36 40', '#d9473a', 4)}
      <path d="M54 76 L56 50 L42 18 L51 13 L61 38 L71 13 L80 18 L66 50 L68 76 Z" fill="#c8925a"/>
      <g fill="#c9ced8" stroke-width="3"><circle cx="46.5" cy="15.5" r="4.5"/><circle cx="75.5" cy="15.5" r="4.5"/></g>
      <path d="M56 58 H66" fill="none" stroke-width="3"/>
      <path d="M10 46 C10 34 16 31 22 31 C28 31 34 34 34 46 Z" fill="#4a78b8"/>
      ${friend(22, 24, 10, '#7f93b0')}
      <path d="M5 38 C8 52 36 52 39 38 C30 44 14 44 5 38 Z" fill="#5c3a26"/>
      <g fill="${K.SKIN}" stroke-width="2.5"><circle cx="12" cy="41" r="3"/><circle cx="32" cy="41" r="3"/></g>
      ${K.line('M46 16 L38 39', '#d9473a', 4)}
      <circle cx="26" cy="67" r="6" fill="#8d93a3" stroke-width="3"/>
      <path d="M36 59 H48 V73 H36 Z" fill="#8a5a36" stroke-width="3"/>
      <path d="M36 63 H48 M36 66.5 H48 M36 70 H48" fill="none" stroke="#d9473a" stroke-width="2.5"/>
      <path d="M42 66 L52 60 L52 54" fill="none" stroke-width="3"/>
      <circle cx="52" cy="54" r="2.8" fill="#c9ced8" stroke-width="2"/>
      ${wheel(24, 84, 11, '#6b4a2e', '#c9ced8')}
      ${wheel(76, 84, 11, '#6b4a2e', '#c9ced8')}`, { fit: 0.93 }),
  },

  // Circus cannon: the Man-flinger's gold Y-fork now cradles a striped circus cannon, strapped in with the flinger's
  // red band, and two cheering helmeted friends sail out of the muzzle, fists up and boots down to land on.
  catapult_circus: {
    body: K.svg(`
      <path d="M12 74 H88 V84 H12 Z" fill="#d6453a"/>
      <path d="M14 78.5 H86" fill="none" stroke="#f2c14e" stroke-width="2.5"/>
      <g transform="translate(-10 2) rotate(-32 50 50)">
        <path d="M24 38 L60 37 L66 32 H74 V68 H66 L60 63 L24 62 C12 62 12 38 24 38 Z" fill="#d6453a"/>
        <path d="M33 38 V62 M41 37.8 V62.2 M49 37.6 V62.4" fill="none" stroke="#f4f1e6" stroke-width="4"/>
        <path d="M66 32 H74 V68 H66 Z" fill="#f2c14e" stroke-width="3.5"/>
        ${K.line('M27 36 C24 44 24 56 27 64', '#d9473a', 3)}
        <ellipse cx="74" cy="50" rx="3.5" ry="16" fill="#2a2228" stroke-width="2.5"/>
      </g>
      ${K.line('M51 76 L49 63 L37 53 M49 63 L58 46', '#f2c14e', 7)}
      <g fill="#f2c14e" stroke-width="3"><circle cx="37" cy="53" r="5"/><circle cx="58" cy="46" r="5"/><circle cx="49" cy="63" r="3.5"/></g>
      <g fill="#f4f1e6" stroke-width="2.5"><circle cx="50" cy="22" r="4"/><circle cx="55" cy="15" r="3"/><circle cx="70" cy="60" r="3.5"/></g>
      <path d="M64 28 L70 24 M66 36 L72 36" fill="none" stroke-width="2.5" stroke-linecap="round"/>
      ${friend(70, 15, 8.5, '#4fa3d9', '#4a78b8')}
      ${friend(83, 48, 8.5, '#f2c14e', '#7d58b0')}
      <g fill="#f2c14e" stroke-width="2"><path d="M38 12 L39.5 15 L43 16 L39.5 17 L38 20 L36.5 17 L33 16 L36.5 15 Z"/></g>
      ${wheel(24, 84, 11, '#c63b30', '#f2c14e')}
      ${wheel(76, 84, 11, '#c63b30', '#f2c14e')}`, { fit: 0.93 }),
  },
    // ---- third steps (FO.flags.evo3) ----
  // War wolf: the biggest trebuchet anyone built. Dark iron-banded timber, a carved wolf's head for a counterweight,
  // and a sling that carries three boulders at once.
  catapult_warwolf: {
    body: K.svg(`
      <path d="M10 74 H90 V84 H10 Z" fill="#4a3626"/>
      <path d="M22 78 L45 14 L55 14 L78 78 L66 78 L50 30 L34 78 Z" fill="#6b4a32"/>
      <path d="M37 44 H63 V50 H37 Z" fill="#4a3626" stroke-width="3"/>
      <path d="M27 62 L39 62 M61 62 L73 62 M36 38 L46 38 M54 38 L64 38" fill="none" stroke="#9aa3ad" stroke-width="3.4"/>
      ${wheel(24, 86, 10, '#4a3626', '#9aa3ad')}
      ${wheel(76, 86, 10, '#4a3626', '#9aa3ad')}
      <path d="M86 24 L74 42 M86 24 L96 42" fill="none" stroke-width="3"/>
      <path d="M66 44 L63 30 L75 41 Z M96 44 L99 30 L87 41 Z" fill="#7d8591"/>
      <path d="M64 41 H98 L95 66 L81 77 L67 66 Z" fill="#7d8591"/>
      <path d="M72 62 L81 58 L90 62 L81 76 Z" fill="#c9ced8" stroke-width="2.6"/>
      <g stroke="none"><circle cx="73" cy="52" r="3.4" fill="#ffd34d"/><circle cx="89" cy="52" r="3.4" fill="#ffd34d"/><circle cx="73.6" cy="52" r="1.5" fill="#1c1d22"/><circle cx="88.4" cy="52" r="1.5" fill="#1c1d22"/></g>
      <path d="M68 46 L77 49 M94 46 L85 49" fill="none" stroke-width="3"/>
      <path d="M77 62 H85 L81 67 Z" fill="#1c1d22" stroke-width="2"/>
      <path d="M74 67 l2 5 l2 -4 Z M84 68 l2 4 l2 -5 Z" fill="#f4f1e6" stroke-width="1.8"/>
      ${K.line('M5 13 L86 24', '#8a5a34', 9)}
      <path d="M40 15 L40 22 M62 18 L62 25" fill="none" stroke="#9aa3ad" stroke-width="3"/>
      <path d="M5 14 L7 36 M5 14 L20 30 M5 14 L14 50" fill="none" stroke-width="2.5"/>
      <g fill="#8d8a80"><circle cx="7" cy="42" r="7"/><circle cx="23" cy="35" r="6.5"/><circle cx="15" cy="57" r="7"/></g>
      <path d="M4 40 l4 3 l-2 4 M20 33 l4 2 M12 55 l5 2 l-1 4" fill="none" stroke="#5c5a54" stroke-width="2"/>
      <circle cx="50" cy="17" r="6" fill="#9aa3ad" stroke-width="3"/>
      ${K.gloss(5, 39, 2, 3, -30, 0.4)}${K.gloss(21, 32, 2, 3, -30, 0.4)}`, { fit: 0.93 }),
  },
  // Grand finale: the circus cannon has grown two more barrels. Three striped barrels fanned out from one gold
  // breech, a friend looking out of each, and fireworks already going off overhead.
  catapult_finale: {
    body: K.svg(`
      <g fill="#f2c14e" stroke-width="2"><path d="M14 14 L16 19 L21 20 L16 22 L14 27 L12 22 L7 20 L12 19 Z"/><path d="M36 4 L37.5 7.5 L41 8.5 L37.5 10 L36 13.5 L34.5 10 L31 8.5 L34.5 7.5 Z"/></g>
      <path d="M5 12 L2 8 M23 12 L26 8 M5 28 L2 32 M94 10 L97 6 M88 22 L84 26" fill="none" stroke="#f4f1e6" stroke-width="2.4"/>
      <path d="M90 14 L91.5 18 L96 19 L91.5 20.5 L90 25 L88.5 20.5 L84 19 L88.5 18 Z" fill="#4fa3d9" stroke-width="2"/>
      <path d="M10 76 H90 V86 H10 Z" fill="#d6453a"/>
      <path d="M12 80.5 H88" fill="none" stroke="#f2c14e" stroke-width="2.5"/>
${[-58, -34, -10].map(a => `
      <g transform="translate(-8 6) rotate(${a} 44 66)">
        <path d="M40 58 L70 57 L75 53 H82 V79 H75 L70 75 L40 74 C32 74 32 58 40 58 Z" fill="#d6453a"/>
        <path d="M48 58 V74 M56 57.6 V74.4 M64 57.3 V74.7" fill="none" stroke="#f4f1e6" stroke-width="3.6"/>
        <path d="M75 53 H82 V79 H75 Z" fill="#f2c14e" stroke-width="3.2"/>
        <ellipse cx="82" cy="66" rx="3" ry="11" fill="#2a2228" stroke-width="2.5"/>
      </g>`).join('')}
      ${head(62, 29, 7, '#4fa3d9', 3)}
      ${head(78, 44, 7, '#f2c14e', 3)}
      ${head(87, 63, 7, '#6aa84f', 3)}
      <circle cx="36" cy="72" r="10" fill="#f2c14e" stroke-width="3.5"/>
      <path d="M36 65 L38 70 L43 71 L39 74 L40 79 L36 76 L32 79 L33 74 L29 71 L34 70 Z" fill="#d6453a" stroke-width="2"/>
      ${wheel(24, 86, 11, '#c63b30', '#f2c14e')}
      ${wheel(76, 86, 11, '#c63b30', '#f2c14e')}`, { fit: 0.93 }),
  },
    // ---- /third steps ----
  };
});
})();
