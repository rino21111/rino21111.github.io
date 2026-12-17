/* Bannerfolk · evolution drawings: the Knight tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const { svg, eye, lid, line, gloss } = K;
  // the knight's signature: a dark visor slit with two round white eyes and pale-blue irises
  const visorEyes = (x, y, gap, r, iris) => `
      <g stroke="none" fill="#ffffff"><circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x + gap}" cy="${y}" r="${r}"/></g>
      <g stroke="none" fill="${iris}"><circle cx="${x + 1}" cy="${y + 1}" r="${(r * 0.45).toFixed(1)}"/><circle cx="${x + gap + 1}" cy="${y + 1}" r="${(r * 0.45).toFixed(1)}"/></g>
      ${lid(x, y, r + 0.1, r + 0.1, '#2a2c36')}${lid(x + gap, y, r + 0.1, r + 0.1, '#2a2c36')}`;
  return {
    /* ---------------- A: Lancer > Picador. The lancer's horse goes into the bullring: quilted padding, a streaming
       red cape, a wide-brimmed hat over the visor, a front hoof raised to stamp on whoever is down. ---------------- */
    lancer_picador: {
      body: svg(`
      <clipPath id="knPq"><path d="M10 62 C10 50 24 45 44 45 L68 45 C80 45 86 54 86 64 L86 78 C86 88 76 91 48 91 C22 91 10 88 10 78 Z"/></clipPath>
      <path d="M12 62 C2 64 0 76 6 86" fill="none" stroke="#3a2412" stroke-width="6"/>
      <path d="M64 52 C66 38 72 26 82 22 L94 32 C97 38 96 44 90 46 L82 44 C80 52 78 58 74 62 Z" fill="#8a5a30"/>
      <path d="M82 22 L80 11 L89 19 Z" fill="#8a5a30" stroke-width="3"/>
      <path d="M70 26 C63 33 61 43 63 52" fill="none" stroke="#3a2412" stroke-width="6"/>
      <path d="M83 23 L93 31 L95 36 L88 34 L79 27 Z" fill="#c8453a" stroke-width="3"/>
      <circle cx="81" cy="18" r="4.2" fill="#f2c14e" stroke-width="3"/>
      ${eye(87, 37.5, 2.6)}
      <path d="M82 32.5 L92 36" fill="none" stroke-width="3.2"/>
      <ellipse cx="92.5" cy="42" rx="2.2" ry="1.6" fill="#1c1d22" stroke="none"/>
      <path d="M85 44 L92 45.5" fill="none" stroke-width="2.4"/>
      <path d="M10 62 C10 50 24 45 44 45 L68 45 C80 45 86 54 86 64 L86 78 C86 88 76 91 48 91 C22 91 10 88 10 78 Z" fill="#e2c47e"/>
      <g clip-path="url(#knPq)" fill="none" stroke="#b8954a" stroke-width="2.2">
        <path d="M4 50 L44 98 M22 44 L62 96 M40 44 L80 96 M58 44 L98 94 M76 44 L104 78"/>
        <path d="M2 84 L36 44 M18 96 L62 44 M40 98 L86 44 M62 98 L104 50 M84 98 L106 72"/>
      </g>
      <path d="M10 80 C10 90 22 91 48 91 C76 91 86 88 86 80 C70 84 26 84 10 80 Z" fill="#c8453a" stroke-width="3.5"/>
      <g stroke="none" fill="#f2c14e"><circle cx="22" cy="86" r="2"/><circle cx="35" cy="88" r="2"/><circle cx="48" cy="88.5" r="2"/><circle cx="61" cy="88" r="2"/><circle cx="74" cy="86" r="2"/></g>
      <path d="M61 69 L57.5 65.5 M66 65.5 L64.5 60.5" fill="none" stroke-width="2.4"/>
      ${line('M63 68 C71 60 81 55 86 59 L80.5 72', '#8a5a30', 9)}
      <path d="M69 77 L65 74.5 M88.5 75 L92 72" fill="none" stroke-width="2.4"/>
      <g transform="translate(81 83.5) rotate(34)">
        <path d="M-7.5 7 C-7.5 -6 -4 -10.5 0 -10.5 C4 -10.5 7.5 -6 7.5 7 Z" fill="#c9ced8" stroke-width="3" no-shade="1"/>
        <path d="M-7.8 -1.6 H7.8 V2.8 H-7.8 Z" fill="#2a2c36" stroke-width="2"/>
        <path d="M-4.6 -0.7 l2.4 2.6 m0 -2.6 l-2.4 2.6 M2 -0.7 l2.4 2.6 m0 -2.6 l-2.4 2.6" fill="none" stroke="#ffffff" stroke-width="1.4"/>
        <path d="M-7.4 5 H7.4" fill="none" stroke="#f2c14e" stroke-width="2"/>
      </g>
      <path d="M40 31 C28 30 12 36 2 44 C6 50 4 56 8 62 C14 58 18 62 24 60 C26 54 30 52 36 52 C36 44 38 38 42 36 Z" fill="#c0392b"/>
      <path d="M30 36 C22 40 16 46 12 54" fill="none" stroke="#8e2a20" stroke-width="2.4"/>
      <path d="M32 52 C32 34 39 27 50 27 C61 27 66 35 66 52 Z" fill="#e0b040"/>
      ${line('M37 33 L64 48', '#c8453a', 3.5)}
      <g stroke="none" fill="#c8453a"><circle cx="61" cy="33" r="1.6"/><circle cx="62.5" cy="40" r="1.6"/></g>
      <path d="M36 29 C36 16 42 11 51 11 C60 11 66 16 66 29 Z" fill="#c9ced8"/>
      <path d="M48 18 H66 V26 H48 Z" fill="#2a2c36" stroke-width="2.5"/>
      <g stroke="none" fill="#9fd6f2"><circle cx="54" cy="22" r="1.8"/><circle cx="61" cy="22" r="1.8"/></g>
      <g transform="rotate(-10 50 9)">
        <ellipse cx="50" cy="9.5" rx="18" ry="3.8" fill="#2a2c36" stroke-width="3.2"/>
        <path d="M41 9 C41 0 59 0 59 9 Z" fill="#2a2c36" stroke-width="3.2"/>
        <path d="M41.5 7 C46 8.4 54 8.4 58.5 7" fill="none" stroke="#c8453a" stroke-width="2.4"/>
        <circle cx="35" cy="7" r="3.2" fill="#e2574c" stroke-width="2.4"/>
      </g>
      ${line('M33 45 C44 49 56 49 66 45', '#c8453a', 2.2)}`, { fit: 0.92 }),
      weapon: svg(`
      <path d="M50 66 V20" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M50 66 V20" fill="none" stroke="#b9793d" stroke-width="5.5"/>
      <path d="M50 57 L50 65" fill="none" stroke="#c8453a" stroke-width="5.5"/>
      <circle cx="50" cy="67" r="3.6" fill="#f2c14e" stroke-width="3"/>
      <path d="M50 32 C58 34 64 42 72 42 C68 47 60 46 52 40 Z" fill="#c0392b" stroke-width="3"/>
      <path d="M50 34 C56 40 58 50 64 54 C58 56 52 50 50 42 Z" fill="#f2c14e" stroke-width="3"/>
      <ellipse cx="50" cy="27" rx="11" ry="4" fill="#f2c14e" stroke-width="3"/>
      <path d="M42 24 L50 1 L58 24 Z" fill="#e6e9f0" stroke-width="3.2"/>
      <path d="M50 5 V22" fill="none" stroke-width="1.8" opacity=".35"/>`),
    },

    /* ---------------- B: Paladin > Templar. The knight's helm grows a peak and a white wing, polishes up blue and
       silver behind a big kite shield (shots and blasts at friends do half). The Templar's helm goes flat-topped
       and gold-winged, ivory and crimson, with a tower shield held forward bearing a gold ward star (fire, poison
       and hexes can't touch him or friends beside him). ---------------- */
    knight_paladin: {
      body: svg(`
      <path d="M42 24 C36 8 20 0 2 2 C8 6 10 10 8 14 C15 14 17 18 15 22 C22 21 25 25 23 30 C30 28 35 30 36 34 Z" fill="#ffffff"/>
      <path d="M30 10 C24 8 16 8 10 9 M32 18 C27 17 22 18 18 20" fill="none" stroke="#9fb8ea" stroke-width="2.4"/>
      <path d="M20 58 C20 34 32 18 52 3 C72 18 82 34 82 58 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#dfe4ee"/>
      <path d="M28 54 C28 38 36 26 48 18" fill="none" stroke="#ffffff" stroke-width="4" opacity=".8"/>
      <path d="M52 6 V36" fill="none" stroke="#f2c14e" stroke-width="3"/>
      ${line('M30 40 C46 35 68 35 84 40', '#f2c14e', 2.6)}
      <path d="M34 43 H83 V57 H34 Q30 50 34 43 Z" fill="#2a2c36"/>
      ${visorEyes(55, 50, 16, 4.6, '#4f8fe8')}
      <path d="M20 68 C36 74 66 74 82 68 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#3f6fd1"/>
      ${line('M20 68 C36 74 66 74 82 68', '#f2c14e', 2.5)}
      <path d="M68 76 L70.5 81 L76 81.5 L72 85 L73 90 L68 87.5 L63 90 L64 85 L60 81.5 L65.5 81 Z" fill="#f2c14e" stroke-width="2.2"/>
      <path d="M2 48 H36 V62 Q36 80 19 91 Q2 80 2 62 Z" fill="#3f6fd1"/>
      <path d="M7 53 H31 V62 Q31 76 19 85 Q7 76 7 62 Z" fill="none" stroke="#f2c14e" stroke-width="2.6"/>
      <circle cx="19" cy="66" r="6" fill="#f2c14e" stroke-width="2.6"/>
      <path d="M19 54 V57 M19 75 V78 M8 66 H11 M27 66 H30" fill="none" stroke="#f2c14e" stroke-width="2.6"/>
      ${gloss(10, 56, 5, 3, -55, 0.4)}`, { fit: 0.92 }),
      weapon: svg(`
      <path d="M43 58 V14 L50 3 L57 14 V58 Z" fill="#f2f4f8"/>
      <path d="M50 12 V56" fill="none" stroke="#4f8fe8" stroke-width="2.4"/>
      <path d="M28 50 L34 57 H66 L72 50 L70 66 H30 Z" fill="#f2c14e" stroke-width="3"/>
      <path d="M46 66 H54 V84 H46 Z" fill="#3f6fd1"/>
      <circle cx="50" cy="89" r="6" fill="#9fd6f2"/>`),
    },

    knight_templar: {
      body: svg(`
      <path d="M26 44 C14 50 6 66 2 90 C10 88 14 92 20 88 C22 80 24 70 30 64 Z" fill="#b8323a"/>
      <path d="M38 18 C32 4 18 -2 0 0 C6 4 8 8 6 12 C13 12 15 16 13 20 C20 19 23 23 21 28 C28 26 34 26 38 26 Z" fill="#f2c14e"/>
      <path d="M64 16 C70 4 82 -2 98 -1 C93 3 92 6 93 10 C87 10 85 13 86 17 C80 16 76 19 76 23 C72 21 68 21 64 20 Z" fill="#f2c14e"/>
      <path d="M28 8 C22 6 14 6 8 6 M30 16 C25 15 20 15 16 17 M74 8 C80 6 86 5 92 5" fill="none" stroke="#4f8fe8" stroke-width="2.4"/>
      <path d="M20 60 L22 22 C22 13 32 10 51 10 C70 10 80 13 80 22 L82 60 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#e8ebf2"/>
      <path d="M28 56 L29 24 C30 18 36 16 44 15.5" fill="none" stroke="#ffffff" stroke-width="4" opacity=".8"/>
      <path d="M21.8 25 C34 22 68 22 80.2 25 L80.5 31.5 C68 28.5 34 28.5 21.5 31.5 Z" fill="#c9ced8" stroke-width="2.6" no-shade="1"/>
      <g stroke="none" fill="#8d93a3"><circle cx="30" cy="28" r="1.3"/><circle cx="51" cy="27" r="1.3"/><circle cx="72" cy="28" r="1.3"/></g>
      ${line('M22 22 C34 18 68 18 80 22', '#f2c14e', 3)}
      <path d="M34 34 H82 V45 H34 Q31 39.5 34 34 Z" fill="#2a2c36"/>
      ${visorEyes(56, 39.5, 15, 4.2, '#f2c14e')}
      <g stroke="none" fill="#1c1d22"><circle cx="62" cy="48.5" r="1.6"/><circle cx="68" cy="48.5" r="1.6"/><circle cx="74" cy="48.5" r="1.6"/></g>
      <path d="M20 62 C36 68 66 68 82 62 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#f4f1e6"/>
      ${line('M20 62 C36 68 66 68 82 62', '#b8323a', 3)}
      <circle cx="76" cy="70" r="21.5" fill="none" stroke="#1c1d22" stroke-width="8" no-shade="1"/>
      <circle cx="76" cy="70" r="21.5" fill="none" stroke="#f2c14e" stroke-width="4" no-shade="1"/>
      <path d="M52 62 L45 59 M52 72 L44 73 M55 50 L49 45" fill="none" stroke="#1c1d22" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M52 62 L45 59 M52 72 L44 73 M55 50 L49 45" fill="none" stroke="#f2c14e" stroke-width="3" stroke-linecap="round"/>
      <path d="M56 51 H96 V76 C96 84 86 89 76 92 C66 89 56 84 56 76 Z" fill="#f4f1e6"/>
      <path d="M61 56 H91 V75 C91 81 84 85.5 76 87.5 C68 85.5 61 81 61 75 Z" fill="none" stroke="#f2c14e" stroke-width="2.6"/>
      <path transform="translate(0 -4.5)" d="M76 61 L79 69 L87 66 L83 74 L91 77 L83 79 L86 87 L78 83 L76 91 L73 83 L66 87 L69 79 L61 77 L68 74 L65 66 L73 69 Z" fill="#f2c14e" stroke-width="2.2"/>
      <circle cx="76" cy="71.5" r="3.4" fill="#b8323a" stroke-width="2"/>
      ${gloss(62, 58, 4, 2.5, -55, 0.5)}`, { fit: 0.9 }),
      weapon: svg(`
      <path d="M42 58 V12 L50 0 L58 12 V58 Z" fill="#fbf7e8"/>
      <path d="M50 10 V54" fill="none" stroke="#f2c14e" stroke-width="3"/>
      <path d="M30 57 H70 V65 H30 Z" fill="#f2c14e" stroke-width="3"/>
      <circle cx="27" cy="61" r="5" fill="#f2c14e" stroke-width="3"/><circle cx="73" cy="61" r="5" fill="#f2c14e" stroke-width="3"/>
      <path d="M46 64 H54 V84 H46 Z" fill="#b8323a"/>
      <circle cx="50" cy="90" r="6.5" fill="#f2c14e"/>
      <circle cx="50" cy="90" r="2.4" fill="#b8323a" stroke="none"/>`),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Champion: the picador has won the tournament. A white horse in a steel face-plate and a blue-and-gold chequered
    // caparison, the rider in full plate under a great red plume and a gold laurel, a winner's rosette pinned on.
    lancer_champion: {
      body: svg(`
      <clipPath id="knCh"><path d="M10 62 C10 50 24 45 44 45 L68 45 C80 45 86 54 86 64 L86 78 C86 88 76 91 48 91 C22 91 10 88 10 78 Z"/></clipPath>
      <path d="M12 62 C2 64 0 76 6 86" fill="none" stroke="#f2c14e" stroke-width="6"/>
      <path d="M64 52 C66 38 72 26 82 22 L94 32 C97 38 96 44 90 46 L82 44 C80 52 78 58 74 62 Z" fill="#eef0f4"/>
      <path d="M82 22 L80 11 L89 19 Z" fill="#eef0f4" stroke-width="3"/>
      <path d="M72 26 C66 14 72 4 82 4 C78 9 79 15 80 20 Z" fill="#c0392b" stroke-width="3"/>
      <path d="M82 22 L94 31 L96 38 L88 36 L78 28 Z" fill="#c9ced8" stroke-width="3"/>
      <path d="M86 27 L92 34" fill="none" stroke="#f2c14e" stroke-width="2.2"/>
      ${eye(87, 39.5, 2.4)}
      <ellipse cx="92.5" cy="43" rx="2.2" ry="1.6" fill="#1c1d22" stroke="none"/>
      <path d="M10 62 C10 50 24 45 44 45 L68 45 C80 45 86 54 86 64 L86 78 C86 88 76 91 48 91 C22 91 10 88 10 78 Z" fill="#3f6fd1"/>
      <g clip-path="url(#knCh)" stroke="none" fill="#f2c14e">
        <path d="M10 45 H24 V58 H10 Z M38 45 H52 V58 H38 Z M66 45 H80 V58 H66 Z M24 58 H38 V71 H24 Z M52 58 H66 V71 H52 Z M80 58 H94 V71 H80 Z M10 71 H24 V84 H10 Z M38 71 H52 V84 H38 Z M66 71 H80 V84 H66 Z"/>
      </g>
      <path d="M10 62 C10 50 24 45 44 45 L68 45 C80 45 86 54 86 64 L86 78 C86 88 76 91 48 91 C22 91 10 88 10 78 Z" fill="none"/>
      <path d="M10 80 C10 90 22 91 48 91 C76 91 86 88 86 80 C70 84 26 84 10 80 Z" fill="#f2c14e" stroke-width="3.5"/>
      <g stroke="none" fill="#3f6fd1"><circle cx="22" cy="86" r="2"/><circle cx="35" cy="88" r="2"/><circle cx="48" cy="88.5" r="2"/><circle cx="61" cy="88" r="2"/><circle cx="74" cy="86" r="2"/></g>
      <path d="M22 70 L18 82 L24 79 L29 83 L28 70 Z" fill="#c0392b" stroke-width="2.6"/>
      <circle cx="25" cy="66" r="7" fill="#f2c14e" stroke-width="3"/>
      <circle cx="25" cy="66" r="2.8" fill="#c0392b" stroke-width="2"/>
      ${line('M63 68 C71 60 81 55 86 59 L80.5 72', '#c9ced8', 9)}
      <path d="M46 16 C40 2 24 -2 10 8 C20 8 26 12 30 20 C22 20 16 24 12 32 C24 26 34 26 42 28 Z" fill="#c0392b"/>
      <path d="M38 14 C30 8 22 8 16 10 M36 24 C28 22 22 24 18 28" fill="none" stroke="#8e2a20" stroke-width="2.2"/>
      <path d="M32 52 C32 34 39 27 50 27 C61 27 66 35 66 52 Z" fill="#c9ced8"/>
      ${line('M37 33 L64 48', '#3f6fd1', 3.5)}
      <path d="M36 29 C36 16 42 11 51 11 C60 11 66 16 66 29 Z" fill="#e6e9f0"/>
      <path d="M48 19 H66 V27 H48 Z" fill="#2a2c36" stroke-width="2.5"/>
      ${visorEyes(54, 23, 7, 2, '#9fd6f2')}
      <g fill="#f2c14e" stroke-width="2"><path d="M36 20 C34 14 38 10 42 12 C40 15 40 18 40 21 Z"/><path d="M41 14 C41 9 46 6 50 9 C47 11 46 13 45 16 Z"/><path d="M50 10 C52 6 58 6 60 10 C57 10 55 12 53 14 Z"/><path d="M59 12 C63 10 67 13 67 18 C64 16 62 16 60 16 Z"/></g>
      ${line('M33 45 C44 49 56 49 66 45', '#f2c14e', 2.2)}
      ${gloss(42, 34, 2.5, 6, -25, 0.45)}`, { fit: 0.92 }),
      weapon: svg(`
      <path d="M50 70 V8" fill="none" stroke="#1c1d22" stroke-width="10"/>
      <path d="M50 70 V8" fill="none" stroke="#f4f1e6" stroke-width="5.5"/>
      <path d="M47.5 62 L52.5 56 M47.5 50 L52.5 44 M47.5 38 L52.5 32 M47.5 26 L52.5 20 M47.5 14 L52.5 8" fill="none" stroke="#3f6fd1" stroke-width="3.4"/>
      <path d="M40 66 C40 56 60 56 60 66 L56 74 H44 Z" fill="#f2c14e" stroke-width="3"/>
      <path d="M50 14 C58 16 64 24 72 24 C68 29 60 28 52 22 Z" fill="#f2c14e" stroke-width="3"/>
      <path d="M44 8 L46 1 L50 5 L54 1 L56 8 Z" fill="#c9ced8" stroke-width="3"/>`),
    },
    // Warden: the templar has put the wings away and become a wall. A helm like a castle's battlements, and a tower
    // shield with his sun on it that covers him from chin to boots, held in both gauntlets.
    knight_warden: {
      body: svg(`
      <path d="M24 44 C12 50 5 68 2 92 C10 89 15 93 21 88 Z M76 44 C88 50 95 68 98 92 C90 89 85 93 79 88 Z" fill="#b8323a"/>
      <path d="M22 22 V4 H31 V10 H40 V4 H49 V10 H58 V4 H67 V10 H76 V4 H80 V22 Z" fill="#c9ced8"/>
      <path d="M20 60 L22 24 C22 17 32 14 51 14 C70 14 80 17 80 24 L82 60 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#dfe3ec"/>
      ${line('M22 22 C34 19 68 19 80 22', '#f2c14e', 3)}
      <path d="M30 27 H82 V39 H30 Q27 33 30 27 Z" fill="#2a2c36"/>
      ${visorEyes(53, 33, 15, 4.2, '#f2c14e')}
      <path d="M40 27 V39 M66 27 V39" fill="none" stroke="#c9ced8" stroke-width="2.6"/>
      <path d="M18 46 H86 V76 C86 87 70 94 52 98 C34 94 18 87 18 76 Z" fill="#f4f1e6"/>
      <path d="M23 51 H81 V75 C81 84 67 89.5 52 93 C37 89.5 23 84 23 75 Z" fill="none" stroke="#f2c14e" stroke-width="2.8"/>
      <path transform="translate(-24 -5)" d="M76 61 L79 69 L87 66 L83 74 L91 77 L83 79 L86 87 L78 83 L76 91 L73 83 L66 87 L69 79 L61 77 L68 74 L65 66 L73 69 Z" fill="#f2c14e" stroke-width="2.2"/>
      <circle cx="52" cy="71" r="4" fill="#b8323a" stroke-width="2.2"/>
      <g stroke="none" fill="#8d93a3"><circle cx="28" cy="56" r="1.6"/><circle cx="76" cy="56" r="1.6"/><circle cx="30" cy="80" r="1.6"/><circle cx="74" cy="80" r="1.6"/></g>
      <path d="M14 40 H30 C33 40 34 43 34 46 V52 H14 C11 52 10 49 10 46 C10 43 11 40 14 40 Z M70 40 H88 C91 40 92 43 92 46 C92 49 91 52 88 52 H70 V46 C70 43 67 40 70 40 Z" fill="#c9ced8"/>
      <path d="M18 40 V52 M24 40 V52 M76 40 V52 M82 40 V52" fill="none" stroke-width="2.2"/>
      ${gloss(27, 62, 3, 9, -15, 0.5)}${gloss(27, 9, 2, 3, -20, 0.4)}`, { fit: 0.9 }),
      weapon: svg(`
      <path d="M46 94 V34 H54 V94 Z" fill="#8a5a36"/>
      <path d="M45 78 H55 V84 H45 Z" fill="#b8323a" stroke-width="2.6"/>
      <path d="M50 4 L58 12 L68 12 L66 22 L72 30 L64 34 L58 40 H42 L36 34 L28 30 L34 22 L32 12 L42 12 Z" fill="#c9ced8"/>
      <circle cx="50" cy="24" r="6" fill="#f2c14e" stroke-width="3"/>`),
    },
    // ---- /third steps ----
  };
});
})();
