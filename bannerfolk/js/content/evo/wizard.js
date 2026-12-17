/* Bannerfolk · evolution drawings: the Wizard tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // the wizard's face, as in K.wizArt: skin, eyes over a big beard (the beard is drawn by each step)
  const FACE = `<path d="M32 52 C32 44 42 40 53 40 C66 40 76 44 76 54 C76 60 70 62 54 62 C40 62 32 60 32 52 Z" fill="${K.SKIN}"/>`;
  const BEARD = 'M34 58 C38 60 44 60 48 58 C52 62 60 62 64 58 C68 60 72 60 76 56 C78 74 68 88 56 88 C44 88 32 76 34 58 Z';
  const ROBE = 'M22 62 C22 48 34 40 51 40 C68 40 80 48 80 62 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z';
  const shaft = (c, top) => `<path d="M50 94 V${top}" fill="none" stroke="${K.INK}" stroke-width="9"/><path d="M50 94 V${top}" fill="none" stroke="${c}" stroke-width="4.5"/>`;
  // an n-point burst round (cx, cy)
  const burst = (cx, cy, ro, ri, n, rot) => {
    let d = '';
    for (let i = 0; i < 2 * n; i++) { const a = (i / (2 * n) + (rot || 0)) * 6.2832, r = i % 2 ? ri : ro; d += (i ? 'L' : 'M') + (cx + Math.sin(a) * r).toFixed(1) + ' ' + (cy - Math.cos(a) * r).toFixed(1) + ' '; }
    return d + 'Z';
  };
  return {
    // ---- A: water > Thunderhead. The hat's brim is a raining thundercloud with a wave-curl tail, the star is a bolt,
    // the Water Wizard's blue deepens to storm blue, and the orb becomes a raindrop with lightning in it.
    waterwizard_thunder: {
      body: K.svg(`
        ${K.line('M9 51 L5 59 M17 52 L13 61 M89 52 L85 60', '#7fc4f2', 3)}
        <path d="${ROBE}" fill="#2a5a9a"/>
        <path d="M22 80 C30 76 34 84 42 80 L44 90 C34 90 22 88 22 80 Z M80 80 C74 76 70 82 64 80 L62 89 C72 89 80 87 80 80 Z" fill="#7fc4f2" stroke-width="2.6"/>
        <path d="M33 60 L25 73 L30 73 L26 85 L36 70 L31 70 L35 60 Z" fill="#ffd84a" stroke-width="2.4"/>
        ${FACE}
        <path d="${BEARD}" fill="#eef3f8"/>
        <path d="M44 72 V80 M54 76 V85 M64 72 V80" fill="none" stroke="#b9c6d6" stroke-width="2.2"/>
        ${K.eyes(51, 51, 15, 3.6)}
        <path d="M28 34 C36 22 36 14 27 6 C50 5 64 14 72 34 Z" fill="#244f88"/>
        <path d="M51 9 L41 22 L47 22 L42 32 L58 17 L52 17 L57 9 Z" fill="#ffd84a" stroke-width="2.2"/>
        <path d="M14 46 C6 46 2 40 4 34 C6 28 14 25 20 30 C24 25 34 24 37 30 C44 25 56 25 60 30 C66 25 78 26 80 31 C88 27 98 35 92 42 C94 49 82 51 75 47 C64 50 40 50 27 47 C22 49 17 49 14 46 Z" fill="#93a6c6"/>
        ${K.line('M14 40 C8 40 8 32 13 32 C16 32 17 35 15 37', '#e6f2ff', 2.6)}
        <path d="M42 35 C46 32 52 32 56 35 M64 34 C68 31 74 31 78 35" fill="none" stroke="#c9d6ea" stroke-width="2.4"/>
        <path d="M30 42 C40 45 60 45 72 42" fill="none" stroke="#bfe6ff" stroke-width="3"/>`, { fit: 0.95 }),
      weapon: K.svg(`
        ${shaft('#5e4a3a', 34)}
        <path d="M50 3 C56 11 64 18 64 26 C64 34 58 39 50 39 C42 39 36 34 36 26 C36 18 44 11 50 3 Z" fill="#3aa7f0"/>
        <path d="M53 13 L44 25 L49 25 L45 35 L57 21 L52 21 L56 13 Z" fill="#ffd84a" stroke-width="2"/>
        <path d="M42 18 C43 15 45 12 47 10" fill="none" stroke="#ffffff" stroke-width="2.6"/>
        ${K.line('M70 12 L75 8 L74 14 L80 11', '#ffd84a', 2.2)}
        ${K.line('M30 30 L24 32 L27 36 L20 38', '#ffd84a', 2.2)}`),
    },
    // ---- B: frost > Glacier. The hat is a spire of ice, the beard hangs in icicles, shards jut from the shoulders.
    frostwizard_glacier: {
      body: K.svg(`
        <path d="M24 70 L5 52 L9 70 L22 82 Z" fill="#a8e4f6"/>
        <path d="M78 70 L95 56 L92 72 L80 82 Z" fill="#a8e4f6"/>
        <path d="M9 56 L18 70 M92 61 L84 74" fill="none" stroke="#e8f8ff" stroke-width="2"/>
        <path d="M11 62 L15 65 L13 70 M17 72 L20 75 M88 64 L85 68 L88 72" fill="none" stroke="#2a6795" stroke-width="2"/>
        <path d="M3 84 L9 79 L13 86 L6 90 Z" fill="#a8e4f6" stroke-width="2.6"/>
        <path d="${ROBE}" fill="#2a6795"/>
        <path d="M22 80 L28 76 L32 82 L22 86 Z M80 80 L74 77 L71 83 L80 86 Z" fill="#e8f8ff" stroke-width="2.4"/>
        ${FACE}
        <path d="M34 58 C38 60 44 60 48 58 C52 62 60 62 64 58 C68 60 72 60 76 56 L75 70 L71 66 L67 83 L62 72 L56 91 L50 74 L45 85 L41 70 L37 75 Z" fill="#eaf8ff"/>
        <path d="M56 66 L56 84 M46 68 L45 79" fill="none" stroke="#b6dcec" stroke-width="2"/>
        ${K.eyes(51, 51, 15, 3.6)}
        <path d="M27 36 L24 20 L31 13 L38 23 L40 36 Z" fill="#8fd2ea"/>
        <path d="M16 36 L12 26 L18 22 L24 30 L24 36 Z" fill="#8fd2ea"/>
        <path d="M37 36 L43 10 L52 1 L59 12 L65 36 Z" fill="#c4efff"/>
        <path d="M52 1 L50 36 M43 10 L50 20 M31 13 L33 34" fill="none" stroke="#ffffff" stroke-width="2"/>
        <path d="M8 44 L18 36 L34 34 L70 34 L86 36 L94 44 L84 48 L74 45 L64 48 L52 45 L40 48 L30 45 L18 48 Z" fill="#e8f8ff"/>`, { fit: 0.95 }),
      weapon: K.svg(`
        ${shaft('#6e8fa8', 34)}
        <path d="M50 2 L62 18 L50 38 L38 18 Z" fill="#c4efff"/>
        <path d="M50 4 L46 15 L54 21 L47 32" fill="none" stroke="#2a6795" stroke-width="2.4"/>
        <path d="M42 15 L48 8" fill="none" stroke="#ffffff" stroke-width="2.4"/>`),
    },
    // ---- C: fire > Wildfire. The hat burns away into flame, flames lick up from both shoulders, the staff bursts.
    firewizard_wildfire: {
      body: K.svg(`
        <path d="M26 88 C12 84 4 72 9 58 C10 64 14 67 17 65 C12 57 14 48 21 44 C21 52 25 56 29 56 Z" fill="#ff8a2a"/>
        <path d="M76 88 C90 84 97 72 92 58 C91 64 87 67 84 65 C89 57 87 48 80 44 C80 52 76 56 72 56 Z" fill="#ff8a2a"/>
        <path d="M24 84 C16 80 13 74 15 68 C18 72 20 70 22 66 Z M78 84 C86 80 89 74 87 68 C84 72 82 70 80 66 Z" fill="#ffd34d" stroke-width="2.4"/>
        <path d="${ROBE}" fill="#b83a26"/>
        <path d="M22 80 C25 76 26 72 25 68 C30 72 32 78 31 82 C33 79 34 76 34 74 L36 90 C30 90 22 88 22 80 Z" fill="#ff8a2a" stroke-width="2.6"/>
        ${FACE}
        <path d="${BEARD}" fill="#f4f1e6"/>
        <path d="M44 72 V78 M62 72 V80" fill="none" stroke="#cfcabb" stroke-width="2.2"/>
        ${K.eyes(51, 51, 15, 3.6)}
        <path d="M28 35 C23 24 28 15 34 9 C35 16 39 19 42 15 C42 7 47 2 55 0 C52 8 57 13 62 7 C68 15 66 23 62 26 C67 26 71 30 73 35 Z" fill="#d9472c"/>
        <path d="M37 35 C35 28 38 23 41 20 C43 25 47 25 49 17 C54 23 58 28 56 35 Z" fill="#ff8a2a" stroke-width="2.6"/>
        <path d="M44 35 C44 31 46 28 48 25 C50 29 52 31 52 35 Z" fill="#ffd34d" stroke-width="2"/>
        <path d="M10 42 C28 48 76 48 92 42 C86 36 78 34 72 34 L30 34 C22 34 14 36 10 42 Z" fill="#8f2a1e"/>
        <path d="M30 37 C44 41 60 41 72 37" fill="none" stroke="#ffd34d" stroke-width="4"/>
        <path d="${burst(11, 28, 8, 3.6, 5, 0)}" fill="#ffd34d" stroke-width="2.4"/>`, { fit: 0.95 }),
      weapon: K.svg(`
        ${shaft('#5a3424', 32)}
        <path d="${burst(50, 18, 18, 9, 8, 0)}" fill="#ff8a2a"/>
        <circle cx="50" cy="18" r="7" fill="#ffd34d" stroke-width="3"/>
        <circle cx="47.5" cy="15.5" r="2.2" fill="#ffffff" stroke="none"/>`),
    },
    // ---- D: air > Cyclone. Below the shoulders he is a leaning tornado of three bands, the hat and beard stream back,
    // and a big gust curls out in front to fling whoever it hits.
    airwizard_cyclone: {
      body: K.svg(`
        ${K.line('M2 40 C8 34 16 36 15 42', '#ffffff', 2.6)}
        <path d="M34 82 C44 86 56 86 64 82 C60 87 54 91 46 94 C42 92 38 90 34 89 C30 89 26 88 22 86 C28 86 32 85 34 82 Z" fill="#5b8fc0"/>
        <path d="M24 72 C38 76 62 76 76 70 C76 78 70 83 62 85 C50 88 36 87 28 85 C22 85 16 84 11 80 C18 80 22 78 24 72 Z" fill="#6f8399"/>
        <path d="M18 54 C18 44 34 38 51 38 C68 38 84 44 84 54 C84 64 80 70 72 74 C58 78 36 78 22 74 C16 74 10 72 5 67 C12 68 16 66 18 62 Z" fill="#5b8fc0"/>
        ${K.line('M82 58 C81 67 75 72 62 74', '#e8f6ff', 3.5)}
        ${K.line('M74 74 C72 80 66 83 54 84.5', '#e8f6ff', 3.5)}
        ${K.line('M9 68 C14 70 20 71 26 72 M15 81 C20 83 26 84 32 84', '#e8f6ff', 3)}
        ${FACE}
        <path d="M34 58 C40 60 46 60 50 58 C56 62 64 62 68 58 C72 60 76 58 78 56 C80 65 73 72 62 72 C52 72 42 69 34 67 C30 66 25 67 21 65 C26 63 29 61 34 58 Z" fill="#f4f1e6"/>
        <path d="M40 63 L34 65 M50 65 L43 68 M62 66 L55 70" fill="none" stroke="#cfcabb" stroke-width="2.2"/>
        ${K.eyes(51, 51, 15, 3.6)}
        <path d="M30 35 C30 24 24 14 14 12 C6 12 4 20 10 22 C14 22 15 18 13 15 C26 14 40 18 52 23 C62 27 69 31 72 35 Z" fill="#5b8fc0"/>
        <path d="M24 26 C34 24 44 26 52 30" fill="none" stroke="#e8f6ff" stroke-width="2.4"/>
        <path d="M46 17 L48 21.5 L53 22 L49 25 L50.5 30 L46 27.5 L41.5 30 L42.5 25 L39 22 L44 21.5 Z" fill="#ffffff" stroke-width="2"/>
        <path d="M8 43 C26 48 76 48 93 41 C88 36 78 34 70 34 L30 34 C22 34 12 37 8 43 Z" fill="#5b8fc0"/>
        <path d="M30 37 C44 41 60 41 72 37" fill="none" stroke="#ffffff" stroke-width="4"/>
        ${K.line('M74 78 C84 80 94 74 93 65 C92 57 82 56 81 63 C80 68 86 70 88 66', '#ffffff', 4)}`, { fit: 0.95 }),
      weapon: K.svg(`
        ${shaft('#8a5a36', 30)}
        <circle cx="50" cy="17" r="14" fill="#f4fbff"/>
        <path d="M50 17 C53 15 56 18 54 21 C51 26 42 24 41 17 C40 9 52 5 59 10" fill="none" stroke="#5b8fc0" stroke-width="3"/>
        <path d="M66 8 C70 12 70 18 68 22 M32 24 C30 20 30 14 33 10" fill="none" stroke="#ffffff" stroke-width="3"/>`),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Maelstrom: the thunderhead has come down to the sea. He stands in a whirlpool in a deep-water robe, his hat a
    // twisting waterspout on a brim of spray, with lightning forking off both shoulders.
    waterwizard_maelstrom: {
      body: K.svg(`
        <ellipse cx="50" cy="86" rx="47" ry="9" fill="#3aa7f0"/>
        <path d="M12 56 L5 67 L10 67 L6 78 L17 63 L12 63 L16 56 Z M88 56 L95 67 L90 67 L94 78 L83 63 L88 63 L84 56 Z" fill="#ffd84a" stroke-width="2.4"/>
        <path d="${ROBE}" fill="#1f4f6e"/>
        <path d="M22 78 C28 72 34 80 40 76 C46 72 52 80 58 76 C64 72 70 80 80 76 L80 80 C80 88 70 91 51 91 C32 91 22 88 22 80 Z" fill="#3aa7f0" stroke-width="2.6"/>
        ${K.line('M6 86 C18 80 34 82 46 86 C58 90 74 90 86 84', '#e6f2ff', 2.6)}
        ${K.line('M20 92 C32 95 50 95 62 93', '#e6f2ff', 2.2)}
        ${FACE}
        <path d="${BEARD}" fill="#eef3f8"/>
        <path d="M44 72 V80 M54 76 V85 M64 72 V80" fill="none" stroke="#b9c6d6" stroke-width="2.2"/>
        ${K.eyes(51, 51, 15, 3.6)}
        <path d="M30 36 C38 26 28 16 40 4 C46 12 56 8 58 0 C68 10 60 24 72 36 Z" fill="#17405c"/>
        <path d="M34 28 C44 31 58 27 66 22 M37 16 C45 19 54 15 60 10" fill="none" stroke="#7fc4f2" stroke-width="2.8"/>
        <path d="M8 44 C2 38 10 30 20 33 C30 28 44 30 50 32 C58 28 74 28 82 33 C92 30 98 38 92 44 C80 50 20 50 8 44 Z" fill="#7fc4f2"/>
        ${K.line('M16 40 C30 36 44 40 56 38 C68 36 78 38 86 40', '#ffffff', 2.4)}
        <g fill="#3aa7f0" stroke-width="2"><path d="M4 50 C4 53 8 53 8 50 L6 46 Z"/><path d="M94 50 C94 53 98 53 98 50 L96 46 Z"/><path d="M24 12 C24 15 28 15 28 12 L26 8 Z"/></g>`, { fit: 0.95 }),
      weapon: K.svg(`
        ${shaft('#3a4a5a', 34)}
        <circle cx="50" cy="20" r="16" fill="#3aa7f0"/>
        <path d="M50 20 C46 16 52 12 56 16 C61 22 53 30 46 27 C37 23 39 10 50 8 C60 7 66 16 64 24" fill="none" stroke="#e6f2ff" stroke-width="3"/>
        ${K.line('M72 8 L78 4 L77 10 L84 7', '#ffd84a', 2.2)}${K.line('M28 34 L22 36 L25 40 L18 42', '#ffd84a', 2.2)}`),
    },
    // Ice age: the glacier has swallowed him. A robe that is a block of old ice with something frozen in it, a fur
    // ruff round his face and a fur band under a crown of ice, snow drifted at his feet.
    frostwizard_iceage: {
      body: K.svg(`
        <path d="M20 62 L26 44 L50 38 L76 44 L82 62 L84 80 L74 91 H28 L18 80 Z" fill="#bfe6f5"/>
        <path d="M26 44 L36 66 L28 91 M76 44 L66 66 L74 91 M36 66 H66" fill="none" stroke="#8fc7e6" stroke-width="2.4"/>
        <path d="M43 76 H57 M57 76 L62 72 M57 76 L62 80 M47 73 V79 M51 73 V79" fill="none" stroke="#5a9fc4" stroke-width="1.8"/>
        <path d="M4 90 C14 82 26 87 38 85 C54 82 68 87 82 84 C92 83 98 86 98 91 C98 94 4 94 4 90 Z" fill="#f4fbff" no-shade="1"/>
        <path d="${K.fluff(54, 51, 28, 17, 12)}" fill="#8a6040"/>
        ${FACE}
        <path d="${BEARD}" fill="#dff3ff"/>
        <path d="M40 80 L43 93 L46 83 Z M52 85 L55 98 L58 86 Z M63 82 L66 93 L69 80 Z" fill="#dff3ff" stroke-width="2.4"/>
        ${K.eyes(51, 51, 15, 3.6)}
        ${K.line('M43 45 L50 47 M68 45 L61 47', '#f4fbff', 2)}
        <path d="M30 34 L24 14 L36 24 L40 2 L48 22 L54 0 L60 22 L68 6 L70 26 L80 14 L74 34 Z" fill="#dff3ff"/>
        <path d="M40 2 L42 30 M54 0 L54 30 M68 6 L66 30" fill="none" stroke="#8fc7e6" stroke-width="2"/>
        <path d="${K.fluff(52, 36, 27, 6, 11)}" fill="#8a6040"/>
        <path d="M8 60 l4 -6 l4 6 l-4 6 Z M88 70 l3 -5 l3 5 l-3 5 Z" fill="#dff3ff" stroke-width="2.2"/>
        ${K.gloss(28, 56, 3, 9, -15, 0.5)}${K.gloss(37, 14, 2, 6, -10, 0.5)}`, { fit: 0.95 }),
      weapon: K.svg(`
        ${shaft('#7fa6c4', 34)}
        <path d="${burst(50, 19, 19, 6, 6, 0)}" fill="#dff3ff"/>
        <path d="M50 4 V34 M37 11.5 L63 26.5 M63 11.5 L37 26.5" fill="none" stroke="#5a9fc4" stroke-width="2.2"/>
        <circle cx="50" cy="19" r="4" fill="#ffffff" stroke-width="2.4"/>`),
    },
    // Phoenix: the wildfire has learned to come back. Wings of flame spread behind a gold-feathered robe, a crest of
    // fire feathers over a beaked gold brim, and the ash of the last time heaped round his feet.
    firewizard_phoenix: {
      body: K.svg(`
        <path d="M26 62 C10 60 0 46 0 24 C6 32 10 34 14 32 C10 24 12 14 18 8 C20 18 24 24 30 26 C28 18 32 10 38 8 C36 22 38 36 40 48 Z" fill="#ff8a2a"/>
        <path d="M74 62 C90 60 100 46 100 24 C94 32 90 34 86 32 C90 24 88 14 82 8 C80 18 76 24 70 26 C72 18 68 10 62 8 C64 22 62 36 60 48 Z" fill="#ff8a2a"/>
        <path d="M28 56 C18 52 10 44 8 34 C14 40 20 42 26 42 Z M72 56 C82 52 90 44 92 34 C86 40 80 42 74 42 Z" fill="#ffd34d" stroke-width="2.4"/>
        <path d="${ROBE}" fill="#e0782a"/>
        <path d="M27 66 C30 70 34 70 37 66 M65 66 C68 70 72 70 75 66 M25 76 C28 80 32 80 35 76 M67 76 C70 80 74 80 77 76" fill="none" stroke="#b83a26" stroke-width="2.4"/>
        ${FACE}
        <path d="${BEARD}" fill="#fff4d6"/>
        <path d="M44 72 V78 M62 72 V80" fill="none" stroke="#e6c98a" stroke-width="2.2"/>
        ${K.eyes(51, 51, 15, 3.6)}
        <path d="M6 93 C12 82 26 85 36 87 C48 83 62 85 72 87 C84 84 94 88 94 93 Z" fill="#6b6460"/>
        <g stroke="none" fill="#ff8a2a"><circle cx="20" cy="89" r="1.8"/><circle cx="44" cy="90" r="1.5"/><circle cx="70" cy="90" r="1.8"/><circle cx="84" cy="91" r="1.4"/></g>
        <path d="M30 35 C22 22 30 10 40 2 C40 12 44 17 48 14 C48 6 54 1 62 -1 C60 8 64 14 70 10 C76 20 74 28 71 35 Z" fill="#d9472c"/>
        <path d="M38 35 C34 26 38 18 42 12 C43 20 48 22 51 16 C56 22 60 28 58 35 Z" fill="#ffd34d" stroke-width="2.6"/>
        <path d="M10 42 C28 48 76 48 92 42 C86 36 78 34 72 34 L30 34 C22 34 14 36 10 42 Z" fill="#f2c14e"/>
        <path d="M45 41 L52 51 L59 41 Z" fill="#f2c14e" stroke-width="2.6"/>
        <circle cx="52" cy="38" r="2.8" fill="#d9472c" stroke-width="2"/>`, { fit: 0.95 }),
      weapon: K.svg(`
        ${shaft('#5a3424', 34)}
        <path d="${burst(50, 20, 19, 10, 7, 0)}" fill="#ff8a2a"/>
        <ellipse cx="50" cy="20" rx="8" ry="10.5" fill="#f2c14e" stroke-width="3"/>
        <path d="M44 18 L48 21 L51 17 L55 21" fill="none" stroke-width="2"/>
        <ellipse cx="47" cy="14" rx="1.8" ry="2.6" fill="#ffffff" stroke="none"/>`),
    },
    // Tornado: the cyclone has taken him off his feet. From the chest down he is a spinning funnel with a plank and
    // a stone caught in it, his beard is blown flat sideways and his hat is leaving.
    airwizard_tornado: {
      body: K.svg(`
        <path d="M18 58 C30 52 72 52 84 58 C82 68 74 74 68 80 C62 86 56 92 52 99 C48 92 42 86 36 80 C28 74 20 68 18 58 Z" fill="#8fa3b8"/>
        <path d="M23 66 C38 62 64 62 78 66 M32 76 C44 73 58 73 68 77 M44 87 C48 85 54 85 58 88" fill="none" stroke="#5f7388" stroke-width="2.6"/>
        <path d="M24 60 C24 48 34 40 51 40 C68 40 78 48 78 60 C62 55 40 55 24 60 Z" fill="#3f6d9a"/>
        <path d="M32 52 C32 36 42 28 54 28 C66 28 76 36 76 52 Z" fill="${K.SKIN}"/>
        ${FACE}
        <path d="M34 58 C38 60 44 60 48 58 C52 62 60 62 64 58 C68 60 72 60 76 56 C74 70 60 79 42 81 C28 83 14 80 4 72 C18 74 30 70 34 58 Z" fill="#eef3f8"/>
        <path d="M20 75 C30 76 40 73 48 68 M34 79 C44 78 54 74 62 68" fill="none" stroke="#b9c6d6" stroke-width="2.2"/>
        <path d="M40 30 C30 26 20 28 12 34 M46 28 C38 20 28 20 20 22" fill="none" stroke="#eef3f8" stroke-width="3"/>
        ${K.eyes(51, 51, 15, 3.6)}
        <path d="M43 45 L50 47 M68 45 L61 47" fill="none" stroke-width="3"/>
        <g transform="rotate(20 62 14)">
          <path d="M46 20 C52 12 52 4 46 -4 C62 -3 74 6 80 20 Z" fill="#4a7fb5"/>
          <ellipse cx="62" cy="21" rx="24" ry="5" fill="#3f6d9a"/>
          <path d="M60 4 l1.8 4 l4.2 .5 l-3.2 2.8 l1 4.2 l-3.8 -2.2 l-3.8 2.2 l1 -4.2 l-3.2 -2.8 l4.2 -.5 Z" fill="#ffffff" stroke-width="1.8"/>
        </g>
        ${K.line('M2 50 C10 46 18 46 26 48', '#ffffff', 3)}${K.line('M80 70 C88 68 94 62 96 54', '#ffffff', 3)}${K.line('M6 90 C16 94 28 94 38 90', '#ffffff', 3)}
        <path d="M82 78 l10 -3 l1 4 l-10 3 Z" fill="#b9793d" stroke-width="2.2"/>
        <path d="M12 62 l5 -2 l3 4 l-4 3 Z" fill="#9aa0ab" stroke-width="2.2"/>
        <path d="M70 92 C72 88 78 88 78 92 C76 95 72 95 70 92 Z" fill="#6aa84f" stroke-width="2"/>`, { fit: 0.95 }),
      weapon: K.svg(`
        ${shaft('#5e6a7a', 36)}
        <path d="M34 6 H66 C64 14 60 20 56 26 C54 30 52 34 50 38 C48 34 46 30 44 26 C40 20 36 14 34 6 Z" fill="#8fa3b8"/>
        <path d="M37 12 C44 10 56 10 63 12 M42 21 C46 20 54 20 58 21" fill="none" stroke="#5f7388" stroke-width="2.4"/>
        ${K.line('M30 4 C40 0 60 0 70 4', '#ffffff', 3)}`),
    },
    // ---- /third steps ----
  };
});
})();
