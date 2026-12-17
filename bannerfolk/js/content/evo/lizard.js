/* Bannerfolk · evolution drawings: the Lizard tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // the family's eye: a yellow slit-pupil eye under a heavy green brow, as on the alligator
  const slit = (x, y, rx, ry, skin) => `
      <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#ffe36b" stroke-width="2.5"/>
      <ellipse cx="${x + 1}" cy="${y}" rx="${(rx * 0.3).toFixed(1)}" ry="${(ry * 0.78).toFixed(1)}" fill="#1c1d22" stroke="none"/>
      <circle cx="${x - rx * 0.3}" cy="${y - ry * 0.38}" r="1.2" fill="#ffffff" stroke="none"/>
      ${K.lid(x, y, rx, ry, skin)}`;
  return {

  // Lizard: a small, quick, bright green lizard up on two splayed legs, head lifted high on a raised neck, alert. A row
  // of little bumps along the back hints at the alligator's scutes. Its tail curls up at the end and is already cracked
  // a third of the way along: the tip past the break is a paler green, a separate piece it can leave behind to live.
  // Same yellow slit eye and cream belly as the alligator it can grow into.
  lizard: {
    body: K.svg(`
      <path d="M12.6 71.6 L14.8 74.2 L12.6 76.8 L14.8 79.4 L13 82.2 C8.5 82.4 4.8 80 3.8 75.6 C3 71 4.2 66 7.4 62.8 C9 61.6 10.6 63 9.8 64.8 C8.4 68 8.4 71.4 10 72.6 C10.8 72.8 11.6 72.3 12.6 71.6 Z" fill="#a6d96a"/>
      <path d="M32 62 C24 64 18.6 67.8 14.8 71.4 L17 74 L14.8 76.6 L17 79.2 L15.2 82.2 C21 83.2 27 83 32 81.4 Z" fill="#7cbf4f"/>
      <g stroke="none" fill="#7cbf4f" opacity=".9"><circle cx="8" cy="77" r="1.3"/><circle cx="6.6" cy="70" r="1"/></g>
      <path d="M8 50 L18 50 M4 55.5 L12 55.5" fill="none" stroke-width="2.4" opacity=".55"/>
      <path d="M29 74 C25 79 22 83 20.4 86.4 C17.4 86.8 14.6 87.8 15 89.3 C19 89.9 24.5 89.9 28.5 89.1 C29.7 88.5 29.3 87.1 28 86.7 L26.2 86.5 C27.6 83 30.4 80 35.4 77 Z" fill="#7cbf4f"/>
      <path d="M56 76 C60 79.6 62.8 83 64.4 86.4 L62.2 86.9 C61 87.5 61.2 89.2 62.6 89.4 C66.6 89.9 72 89.7 75.2 89 C76.4 88.4 75.8 87 74.6 86.8 L70.2 86.4 C68.6 82 66 78 63 74 Z" fill="#7cbf4f"/>
      <path d="M17.6 89.4 L18.4 87.6 M22.4 89.6 L22.8 87.8 M66.8 89.6 L66.4 87.6 M71.2 89.5 L70.8 87.6" fill="none" stroke-width="1.6"/>
      <path d="M53 63 C55 54.5 59.5 48.5 65.5 45 L74.5 51.5 C70.5 55 68.4 60 67.6 66 Z" fill="#7cbf4f"/>
      <g fill="#4f8f33" stroke-width="2.4"><circle cx="31.4" cy="55.6" r="3.2"/><circle cx="39.6" cy="53.2" r="3.4"/><circle cx="47.8" cy="53.2" r="3.4"/><circle cx="55.8" cy="55.4" r="3"/></g>
      <ellipse cx="44" cy="69" rx="24" ry="15" fill="#7cbf4f"/>
      <path d="M24.5 74 C33 80.5 56 81 66.5 74 C62 88.5 30.5 89 24.5 74 Z" fill="#e6e29a" stroke-width="3"/>
      <path d="M28 62.5 C36 57.8 50 57 60 60" fill="none" stroke="#c4ea8a" stroke-width="3"/>
      <g stroke="none" fill="#4f8f33" opacity=".75"><circle cx="34" cy="67" r="2.3"/><circle cx="45" cy="63.5" r="2.2"/><circle cx="55" cy="68" r="2"/><circle cx="40" cy="71" r="1.8"/><circle cx="27" cy="71" r="1.6"/><circle cx="66" cy="55" r="1.6"/></g>
      <path d="M60 51 C60 43.5 66 39.5 75 38.5 C83 37.5 90 38.5 94.5 41.5 C97.5 43.8 96.5 47.8 92.5 49 C85 51 76 53.5 67 56.5 C63 56 60 54 60 51 Z" fill="#7cbf4f"/>
      <path d="M78 49.2 Q86 50.6 93.6 47.2" fill="none" stroke-width="2.6"/>
      <circle cx="92.2" cy="42.2" r="1.2" fill="#1c1d22" stroke="none"/>
      <circle cx="75" cy="41.5" r="6.4" fill="#7cbf4f"/>
      ${slit(75.4, 41.5, 3.8, 4.1, '#7cbf4f')}
      <path d="M69.5 36.6 C72.5 34.4 78 34.4 81 36.8" fill="none" stroke-width="2.6"/>
      ${K.gloss(38, 61, 6, 2, -6, 0.35)}`, { fit: 0.95 }),
  },

  // Caiman: the lizard gone to the water, on its way to the alligator. Longer and lower, with a pointed snout half open
  // on little teeth, a ridge of small scutes, banded tail and a bony "spectacle" ridge over the eye. It sits in a ripple
  // of water, a splash flying off its back where a shot just missed.
  lizard_caiman: {
    body: K.svg(`
      <path d="M24 72 C12 72 5 62 6 50 C6 45 11 44 13 49 C14 57 20 61 30 61 Z" fill="#6aa046"/>
      <path d="M8 54 L13 53 M10 61 L16 59" fill="none" stroke="#3f6b2a" stroke-width="3"/>
      <path d="M28 57 L31 50 L35 56 Z M39 55 L42 48 L46 54 Z M50 55 L53 48 L57 55 Z" fill="#4a7a30" stroke-width="2.6"/>
      <path d="M18 72 C18 60 32 55 46 55 C58 55 66 58 70 64 L70 76 C68 85 58 89 44 89 C29 89 18 83 18 72 Z" fill="#6aa046"/>
      <path d="M30 60 L32 70 M42 58 L43 68" fill="none" stroke="#4a7a30" stroke-width="3"/>
      <path d="M62 64 L92 63 L90 69 L64 70 Z" fill="#7a2a2a" stroke="none"/>
      <path d="M62 70 L88 68 C93 68 93 74 88 74 L68 76 C64 76 61 74 62 70 Z" fill="#7cb055" stroke-width="3"/>
      <path d="M56 58 C58 49 68 47 76 50 L92 55 C97 57 97 63 92 63 L62 66 Z" fill="#6aa046"/>
      <path d="M67 65 l2 4 l2 -4 Z M74 64.5 l2 4 l2 -4 Z M81 64 l2 4 l2 -4 Z" fill="#ffffff" stroke-width="1.6"/>
      <path d="M71 69 l1.8 -3.4 l1.8 3.4 Z M79 68.5 l1.8 -3.4 l1.8 3.4 Z" fill="#ffffff" stroke-width="1.5"/>
      <circle cx="67" cy="47" r="7.5" fill="#6aa046"/>
      ${slit(68, 47, 4.3, 4.7, '#6aa046')}
      <path d="M61 41.5 C64 38 71 38 75 41 C78 43 80 47 82 51" fill="none" stroke-width="3"/>
      <circle cx="91" cy="56.5" r="1.4" fill="#1c1d22" stroke="none"/>
      <path d="M8 84 C16 79 24 85 32 81 C40 77 48 84 56 80 C64 76 72 83 80 79 C86 76 90 79 94 82 C88 92 16 93 8 84 Z" fill="#5aaee0" opacity=".9"/>
      <path d="M14 83 C20 81 24 84 30 82 M44 81 C50 79 54 82 58 80 M70 80 C74 78 78 80 82 79" fill="none" stroke="#e6f6ff" stroke-width="2.2"/>
      <g fill="#8fd0f2" stroke-width="2"><path d="M36 45 C34 41 36 37 38 35 C40 37 42 41 40 45 C39 46.5 37 46.5 36 45 Z"/><path d="M27 48 C25 46 25 43 26 41 C28 42 30 44 29.5 47 C29 48.5 28 48.5 27 48 Z"/><path d="M45 44 C45 41 47 39 49 38 C49.5 40 49.5 43 48 45 C47 46 45.5 46 45 44 Z"/></g>
      ${K.gloss(32, 64, 5, 2.4, -15, 0.3)}`, { fit: 0.95 }),
  },

  // Frill-neck: the lizard up on its hind legs with a huge frill flared round its head, orange and red with a yellow
  // rim and dark ribs, mouth gaping wide. Built to frighten: it reads as a big scary face, not a small lizard.
  lizard_frill: {
    body: K.svg(`
      <path d="M36 82 C22 86 10 84 4 76 C2 72 6 70 9 73 C14 78 24 78 34 74 Z" fill="#7cbf4f"/>
      <path d="M30 80 C26 68 34 58 46 56 C58 54 66 62 66 74 L66 80 C64 87 56 90 46 90 C36 90 30 86 30 80 Z" fill="#7cbf4f"/>
      <path d="M38 80 C40 70 48 64 58 64 C62 70 62 78 60 84 C54 88 44 88 38 84 Z" fill="#e6e29a" stroke-width="3"/>
      <g stroke="none" fill="#4f8f33" opacity=".75"><circle cx="38" cy="66" r="2.2"/><circle cx="34" cy="76" r="1.8"/><circle cx="16" cy="80" r="1.6"/></g>
      <path d="${K.fluff(60, 40, 31, 30, 13)}" fill="#f2c14e"/>
      <circle cx="60" cy="40" r="25" fill="#ef7f35"/>
      <circle cx="60" cy="40" r="14" fill="#d9483a" stroke="none"/>
      <path d="M60 40 L60 15 M60 40 L78 22 M60 40 L85 40 M60 40 L78 58 M60 40 L42 22 M60 40 L35 40 M60 40 L42 58 M60 40 L60 65" fill="none" stroke="#9a2c22" stroke-width="2.4"/>
      <path d="M52 60 C48 50 52 38 62 33 C72 30 84 32 90 38 C93 41 92 45 88 45 L72 50 L86 56 C91 58 89 64 83 64 C74 65 66 65 60 66 Z" fill="#7cbf4f"/>
      <path d="M72 50 L88 45 C91 49 89 54 86 56 Z" fill="#f2a0a8" stroke-width="2.4"/>
      <path d="M76 52 C80 51 84 51 87 52" fill="none" stroke="#d9606a" stroke-width="2"/>
      <circle cx="65" cy="40" r="7" fill="#7cbf4f"/>
      ${slit(65.5, 40, 4.2, 4.6, '#7cbf4f')}
      <path d="M59 35 C62 32 68 32 72 35" fill="none" stroke-width="2.8"/>
      <circle cx="87" cy="37.5" r="1.3" fill="#1c1d22" stroke="none"/>`, { fit: 0.93 }),
  },

  // Komodo: the frill-neck grown huge and heavy. The frill has shrunk to one wrinkled orange dewlap hanging under the
  // jaw, the back is a row of bony plates, the belly is round from what it has eaten, the tail long and thick on the
  // ground. A broad flat head, a mean little eye, a forked tongue, and a jaw open on green festering drool.
  lizard_komodo: {
    body: K.svg(`
      <path d="M30 61 C18 62 8 72 2 85.5 C8 88 18 88.5 30 87.5 Z" fill="#7d8a52"/>
      <g fill="#5e6a3e" stroke-width="3"><circle cx="25" cy="59" r="5"/><circle cx="34" cy="54" r="5.2"/><circle cx="44" cy="51.5" r="5.4"/><circle cx="54" cy="51.5" r="5.2"/><circle cx="63" cy="54" r="4.8"/></g>
      <path d="M16 76 C16 61 30 54 47 54 C61 54 70 58 74 64 L74 78 C72 87 60 91 44 91 C26 91 16 86 16 76 Z" fill="#7d8a52"/>
      <path d="M24 81 C32 90 60 91 68 81 C66 91 30 92 24 81 Z" fill="#d6cf98" stroke-width="3"/>
      <path d="M58 72 C56 58 62 46 72 43 C80 41 88 43 94 47 C98 50 99 55 97 58 L78 62 C72 64 68 68 66 76 Z" fill="#7d8a52"/>
      <path d="M60 63 C57.5 68 59 74 63 77.5 C65.5 79.5 68.5 79 70 77.5 C72.5 79.5 76.5 78.5 77.5 75.5 C79.5 73 79 69.5 76.5 67.5 C74 65.5 72 63.5 70 61.5 Z" fill="#d0682e"/>
      <path d="M63.5 67.5 C64.5 70.5 66 73 68.5 75 M70 66 C71 69 72.5 71 75 72.5" fill="none" stroke="#7e3416" stroke-width="2"/>
      <path d="M74 64 L97.5 57.8 L96.5 62.5 L74 69 Z" fill="#5a1f1f" stroke="none"/>
      <path d="M80 62.4 l1.6 3.2 l1.6 -3.6 Z M86 60.8 l1.6 3.2 l1.6 -3.6 Z M91.6 59.4 l1.4 2.8 l1.4 -3.2 Z" fill="#f4f1e6" stroke-width="1.5"/>
      <path d="M68 71 C72 66.5 80 64.5 96.5 62 C97.5 65.5 95 68 90 69 C82 70.5 76 73 70 77 Z" fill="#717e4a" stroke-width="3"/>
      <path d="M96.5 60 L98 60 M98 60 L99.4 58.2 M98 60 L99.4 62" fill="none" stroke="#e2574c" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M88.5 68.6 C88.5 72 87.8 75 87.8 78 C87.8 80.5 91.8 80.5 91.8 78 C91.8 75 91 72 91 68.2 Z" fill="#8fce3a" stroke-width="1.8"/>
      <path d="M79.5 70.6 C79.5 73 79.3 74.5 80.5 75.5 C81.7 74.5 81.5 73 81.5 70.2 Z" fill="#8fce3a" stroke-width="1.6"/>
      <circle cx="95" cy="51" r="1.4" fill="#1c1d22" stroke="none"/>
      <g stroke="none" fill="#5e6a3e" opacity=".7"><circle cx="26" cy="68" r="2.4"/><circle cx="36" cy="62" r="2.2"/><circle cx="46" cy="68" r="2.4"/><circle cx="36" cy="76" r="2"/><circle cx="56" cy="62" r="2"/><circle cx="86" cy="48" r="1.6"/><circle cx="82" cy="55" r="1.4"/><circle cx="12" cy="80" r="1.6"/><circle cx="20" cy="74" r="1.8"/></g>
      ${slit(76, 50, 3.8, 3.4, '#7d8a52')}
      <path d="M69.5 45.5 C73 43.5 79 44 83.5 47.5" fill="none" stroke-width="3.6"/>
      ${K.gloss(30, 62, 6, 2.6, -20, 0.3)}`, { fit: 0.93 }),
  },
    // ---- third steps (FO.flags.evo3) ----
    // Terror croc: the alligator's grandfather. Twice the length, olive and armoured down the back, jaws open on
    // two rows of teeth, and the tail coming round fast enough to draw lines in the air.
    gator_terror: {
      body: K.svg(`
        ${K.line('M4 26 C0 36 2 48 8 56', '#f4f1e6', 2.4)}${K.line('M14 22 C10 30 10 40 14 48', '#f4f1e6', 2.4)}
        <path d="M24 70 C8 66 4 46 14 32 C16 44 22 52 34 56 Z" fill="#5f7a3a"/>
        <path d="M12 40 L6 34 L14 34 Z M17 50 L10 48 L16 44 Z" fill="#4a5e2c" stroke-width="2.4"/>
        <path d="M12 72 C12 56 26 47 46 47 C62 47 72 53 76 61 L76 80 C70 87 30 89 16 83 C12 79 12 75 12 72 Z" fill="#5f7a3a"/>
        <path d="M22 50 L27 39 L32 49 Z M34 48 L40 36 L45 47 Z M47 47 L53 37 L57 48 Z" fill="#4a5e2c" stroke-width="2.6"/>
        <path d="M18 80 C32 85 58 85 74 79" fill="none" stroke="#c9d08a" stroke-width="3"/>
        <path d="M22 84 V92 H32 V85 Z M54 85 V92 H64 V83 Z" fill="#4a5e2c"/>
        <path d="M22 92 l2 3 M26 92 l1 3 M54 92 l2 3 M58 92 l1 3" fill="none" stroke-width="2"/>
        <path d="M60 60 H96 C100 60 100 66 96 67 L72 72 C64 72 60 66 60 60 Z" fill="#6f8a44"/>
        <path d="M60 50 H98 L95 60 H60 Z" fill="#7a1f24" stroke-width="3"/>
        <path d="M58 46 C58 35 66 30 76 32 L98 41 C102 43 101 50 97 50 H60 Z" fill="#5f7a3a"/>
        <path d="M62 50 L65 55 L68 50 L71 55 L74 50 L77 55 L80 50 L83 55 L86 50 L89 55 L92 50 L95 54 L97 50 Z" fill="#ffffff" stroke-width="1.8"/>
        <path d="M63 60 L66 55.5 L69 60 L72 55.5 L75 60 L78 55.5 L81 60 L84 55.5 L87 60 L90 56 L93 60 Z" fill="#ffffff" stroke-width="1.8"/>
        <circle cx="66" cy="33" r="8" fill="#5f7a3a"/>
        ${slit(66, 33, 4.6, 4.2, '#5f7a3a')}
        <path d="M58 27 L72 29" fill="none" stroke-width="3.2"/>
        <ellipse cx="95" cy="43" rx="1.6" ry="1.2" fill="#1c1d22" stroke="none"/>
        <path d="M30 60 L36 66 M44 58 L48 64" fill="none" stroke="#4a5e2c" stroke-width="2.4"/>
        ${K.gloss(28, 58, 6, 3, -30, 0.35)}`, { fit: 0.93 }),
    },
    // Fire-drake: the komodo that kept growing until it lit. The same low heavy lizard, gone red, with a ridge of
    // spikes, two small wings, a pair of horns, smoke at the nostrils and a mouthful of flame.
    lizard_drake: {
      body: K.svg(`
        <path d="M10 80 C2 72 5 61 16 60 L32 66 L32 82 Z" fill="#c8502a"/>
        <path d="M38 53 C33 36 44 27 59 30 C54 34 56 38 61 38 C56 42 58 46 63 48 C54 51 46 53 38 53 Z" fill="#8a2f1a"/>
        <path d="M42 50 C42 42 46 36 54 33 M48 51 C50 46 54 42 58 40" fill="none" stroke="#5e1c10" stroke-width="2"/>
        <path d="M18 80 C16 61 30 51 48 51 C62 51 72 57 74 67 L74 81 C66 87 30 89 18 83 Z" fill="#c8502a"/>
        <path d="M20 58 L24 49 L29 56 Z M31 54 L36 44 L40 53 Z" fill="#8a2f1a" stroke-width="2.6"/>
        <path d="M22 80 C36 85 60 85 73 79" fill="none" stroke="#f2c98a" stroke-width="3"/>
        <path d="M26 84 V92 H36 V85 Z M56 85 V92 H66 V83 Z" fill="#a8401f"/>
        <path d="M26 92 l2 3 M30 92 l1 3 M56 92 l2 3 M60 92 l1 3" fill="none" stroke-width="2"/>
        <path d="M67 42 L61 29 L74 39 Z M78 40 L79 27 L85 40 Z" fill="#f4f1e6" stroke-width="2.6"/>
        <path d="M62 54 C62 42 72 38 82 40 C92 42 96 48 94 54 C92 60 84 63 76 63 C68 63 62 60 62 54 Z" fill="#d9602a"/>
        ${slit(76, 48, 4.6, 4.2, '#d9602a')}
        <path d="M68 42 L82 45" fill="none" stroke-width="3.2"/>
        <path d="M70 57 C78 59 86 58 93 54" fill="none" stroke-width="2.8"/>
        <path d="M76 58 L77.5 62 L79 58.4 Z M83 57.6 L84.5 61 L86 57 Z" fill="#ffffff" stroke-width="1.4"/>
        <g fill="#b9bcc8" stroke-width="2" no-shade="1"><circle cx="92" cy="40" r="3" no-shade="1"/><circle cx="96" cy="33" r="2.4" no-shade="1"/><circle cx="93" cy="27" r="1.8" no-shade="1"/></g>
        <path d="M90 52 C97 44 104 47 103 53 C100 51 98 55 102 60 C95 63 91 59 90 55 Z" fill="#ff8a2a" stroke-width="2.6"/>
        <path d="M93 53 C96 50 100 51 100 54 C97 54 97 57 99 58 C95 59 93 57 93 53 Z" fill="#ffd34d" stroke="none"/>
        ${K.gloss(34, 60, 6, 3, -30, 0.35)}`, { fit: 0.93 }),
    },
    // ---- /third steps ----

  };
});
})();
