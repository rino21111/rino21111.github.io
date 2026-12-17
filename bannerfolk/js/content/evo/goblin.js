/* Bannerfolk · evolution drawings: the Goblin tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // the goblin's lineage: grass-green skin, long pointed ears, big cream eyes under angry brows, a fanged grin
  const GREEN = '#8fc255', EAR = '#7fae4a', CREAM = '#fff6c9', BROWN = '#7a5236';
  const GLUE = '#e9c46a', STRAND = '#fff1b8', POT = '#c86f3c', POT_DK = '#8f4a26';
  const RED = '#d8453a', BONE = '#ece2c6', RAG = '#c89a5a';
  // a thin taut strand of glue (or any thin coloured line) with a slim ink edge
  const strand = (d, c, w) => `<path d="${d}" fill="none" stroke-width="${(w || 1.8) + 2.6}"/><path d="${d}" fill="none" stroke="${c || STRAND}" stroke-width="${w || 1.8}"/>`;
  const gobEyes = (y, lidCol, lx, rx) => {
    lx = lx || 40; rx = rx || 64;
    return `
      <ellipse cx="${lx}" cy="${y}" rx="8" ry="9" fill="${CREAM}" stroke-width="2.5"/><ellipse cx="${rx}" cy="${y}" rx="8" ry="9" fill="${CREAM}" stroke-width="2.5"/>
      ${K.eye(lx + 2, y + 2, 3.6)}${K.eye(rx + 2, y + 2, 3.6)}
      ${K.lid(lx, y, 8, 9, lidCol)}${K.lid(rx, y, 8, 9, lidCol)}`;
  };
  return {
    // Glue-pot: a goblin soaked in its own glue. A tipped pot on its head pours down over its brow, the ears droop
    // under the weight, the body sags into a dripping hem, and a gummy puddle trails out behind it.
    gob_glue: {
      body: K.svg(`
      <path d="M1 88 C1 83 6 81 12 82 C18 82 22 84 30 84 L30 92 C22 94 12 94 6 93 C2 92 1 90 1 88 Z" fill="${GLUE}"/>
      ${K.gloss(9, 85, 4, 1.4, -6, 0.6)}
      <path d="M30 38 C18 33 5 39 2 52 C10 49 19 51 26 58 Z" fill="${EAR}"/>
      <path d="M72 38 C84 33 96 39 98 52 C91 49 82 51 76 58 Z" fill="${EAR}"/>
      ${strand('M3 52 C2 55 3 58 3 61')}<circle cx="3" cy="62.5" r="2.4" fill="${GLUE}" stroke-width="2"/>
      ${strand('M97 52 C98 55 97 58 97 61')}<circle cx="97" cy="62.5" r="2.4" fill="${GLUE}" stroke-width="2"/>
      <path d="M22 60 C22 38 36 28 51 28 C66 28 80 38 80 60 C84 68 86 76 85 82 L17 82 C16 76 18 68 22 60 Z" fill="${GREEN}"/>
      <path d="M17 76 C28 70 40 76 51 72 C62 76 74 70 85 76 L86 84 C86 87 84 88 82 88 C82 92 80 94 78 94 C75 94 75 90 73 88 L61 89 C61 93 59 95 56 95 C53 95 53 91 52 89 L40 89 C40 92 38 94 35 94 C32 94 32 90 31 89 L22 88 C18 88 16 86 16 84 Z" fill="${GLUE}"/>
      ${K.gloss(66, 79, 5, 1.6, -4, 0.6)}
      ${strand('M18 82 C12 82 8 84 6 86')}${strand('M20 86 C16 88 14 90 12 91')}
      ${strand('M33 26 C27 30 22 36 20 40')}${strand('M69 30 C76 32 82 36 86 40')}
      <g transform="rotate(14 51 18)">
        <path d="M34 30 C28 24 30 13 38 10 H64 C72 13 74 24 68 30 C60 34 42 34 34 30 Z" fill="${POT}"/>
        <path d="M33 24 C44 27 58 27 69 24" fill="none" stroke="${POT_DK}" stroke-width="2.5"/>
        <path d="M33 12 C31 4 41 1 51 1 C61 1 71 4 69 12 C69 16 66 18 64 18 L62 16 C58 18 55 18 53 16 L51 21 C50 24 47 24 46 21 L45 16 C42 17 39 17 37 16 C37 20 35 22 34 20 C33 17 33 15 33 12 Z" fill="${GLUE}"/>
        ${K.gloss(42, 6, 6, 2.2, -8, 0.6)}
      </g>
      ${gobEyes(57, GREEN)}
      <path d="M32 45 L46 49 M72 45 L58 49" fill="none" stroke-width="3.2"/>
      <path d="M62 29 C62 35 62 39 62 42 C62 47 71 47 71 42 C71 38 71 33 72 28 Z" fill="${GLUE}"/>
      ${K.gloss(65, 37, 1.3, 3, 0, 0.6)}
      <path d="M38 69 C46 76 58 76 68 69 C58 72 48 72 38 69 Z" fill="#3a1f1f" stroke-width="2.6"/>
      <path d="M44 71 L46 75 L49 71.6 Z M58 71.6 L61 75 L63 71 Z" fill="#ffffff" stroke-width="1.6"/>`, { fit: 0.93 }),
      weapon: K.svg(`
      <path d="M47 94 V40 H53 V94 Z" fill="#8a5a36"/>
      <path d="M40 30 H60 V42 H40 Z" fill="#b8bcc6"/>
      <path d="M40 31 C37 20 42 10 50 4 C58 10 63 20 60 31 Z" fill="${GLUE}"/>
      <path d="M41 32 C39 40 40 47 43 47 C46 47 46 41 45 34 Z" fill="${GLUE}" stroke-width="2.5"/>
      <path d="M57 34 C56 40 57 43 59 43 C61 43 61 39 60 34 Z" fill="${GLUE}" stroke-width="2.5"/>
      ${K.gloss(46, 16, 3, 7, 15, 0.55)}`),
    },

    // Flytrap: the goblin has grown into its own glue pot. Its head is a snapping trap ringed with teeth, strung with
    // glue; the ears have become spiny leaves.
    gob_flytrap: {
      body: K.svg(`
      <path d="M24 46 C12 46 3 38 0 24 L6 28 L8 21 L13 28 L17 22 L20 31 L25 27 L31 38 Z" fill="#5f9e3a"/>
      <path d="M78 46 C90 46 99 38 100 24 L94 28 L92 21 L87 28 L83 22 L80 31 L75 27 L69 38 Z" fill="#5f9e3a"/>
      <path d="M16 44 C24 34 78 34 86 44 L86 70 C70 64 32 64 16 70 Z" fill="#c8324a"/>
      ${strand('M36 46 C35 51 37 55 36 60', GLUE, 2.4)}${strand('M62 46 C63 51 61 55 62 60', GLUE, 2.4)}
      <path d="M14 46 C12 24 30 6 51 6 C72 6 90 24 88 46 C72 38 30 38 14 46 Z" fill="#78b84a"/>
      <path d="M21 43 L25 52 L31 41 L36 51 L43 39.5 L47 49 L55 39.5 L59 49 L66 40.5 L71 51 L77 42 L80 49" fill="${CREAM}" stroke-width="2.5"/>
      <path d="M14 70 C30 62 72 62 88 70 C88 76 78 78 51 78 C24 78 14 76 14 70 Z" fill="#78b84a"/>
      <path d="M21 68 L26 58 L31 65.5 L38 56 L43 64 L51 55 L57 64 L64 56 L69 65 L75 58 L80 68" fill="${CREAM}" stroke-width="2.5"/>
      <path d="M12 76 C12 72 16 70 20 70 H82 C86 70 90 72 90 76 C90 80 86 82 82 82 H20 C16 82 12 80 12 76 Z" fill="${POT}"/>
      <path d="M18 82 H84 L80 88 C78 92 70 92 51 92 C32 92 24 92 22 88 Z" fill="${POT}"/>
      <path d="M26 71 C26 76 28 82 31 82 C34 82 34 76 34 71 Z M66 71 C66 74 67 78 69 78 C71 78 72 74 72 71 Z" fill="${GLUE}" stroke-width="2.5"/>
      <path d="M40 86 H62" fill="none" stroke="${POT_DK}" stroke-width="2.5"/>
      <ellipse cx="38" cy="25" rx="8" ry="9" fill="${CREAM}" stroke-width="2.5"/><ellipse cx="64" cy="25" rx="8" ry="9" fill="${CREAM}" stroke-width="2.5"/>
      ${K.eye(40, 27, 3.6)}${K.eye(66, 27, 3.6)}
      ${K.lid(38, 25, 8, 9, '#78b84a')}${K.lid(64, 25, 8, 9, '#78b84a')}
      <path d="M30 15 L45 20 M72 15 L57 20" fill="none" stroke-width="3.4"/>`, { fit: 0.93 }),
      // a natural flytrap on a leaning stem: two green lobes, pale pink inside, fringed with cream bristles
      weapon: K.svg(`
      ${K.line('M50 94 C46 80 54 64 58 50 C60 44 62 40 64 36', '#5f9e3a', 5)}
      <path d="M52 74 C42 68 34 70 30 78 C40 82 48 80 52 74 Z" fill="#78b84a"/>
      <g transform="rotate(24 64 36)">
        <path d="M64 36 C60 32 57 26 57 17 L71 17 C71 26 68 32 64 36 Z" fill="#ec8f8f"/>
        <g fill="none">
          <path d="M45 13 L41 6 M50 12 L49 4 M55 13 L56 6 M73 13 L72 6 M78 12 L79 4 M83 13 L87 6" stroke-width="4.4"/>
          <path d="M45 13 L41 6 M50 12 L49 4 M55 13 L56 6 M73 13 L72 6 M78 12 L79 4 M83 13 L87 6" stroke="${CREAM}" stroke-width="1.8"/>
        </g>
        <path d="M64 36 C52 36 43 28 43 13 C49 11 55 12 59 15 C58 24 60 31 64 36 Z" fill="#78b84a"/>
        <path d="M64 36 C76 36 85 28 85 13 C79 11 73 12 69 15 C70 24 68 31 64 36 Z" fill="#78b84a"/>
      </g>`),
    },

    // Underdog: a small, hunched scrapper leaning in like a boxer. Rag tied round its head, a torn ear, a black eye,
    // a chipped fang and a taped-up fist: it picks fights with things far bigger than itself.
    gob_underdog: {
      body: K.svg(`
      <path d="M34 52 C26 50 20 51 15 54 L18 59 L11 59 C8 62 5 66 2 72 C14 72 24 69 34 65 Z" fill="${EAR}"/>
      <path d="M70 48 C80 44 89 36 93 26 C84 28 76 34 66 42 Z" fill="${EAR}"/>
      <path d="M28 68 C28 48 44 34 61 34 C72 34 78 44 74 62 L74 80 C74 88 68 91 51 91 C34 91 28 88 28 80 Z" fill="${GREEN}"/>
      <path d="M28 79 C40 83 62 83 74 79 L74 82 C74 89 68 91 51 91 C34 91 28 89 28 82 Z" fill="${BROWN}"/>
      <path d="M30 54 C42 44 62 41 75 45 L75 52 C62 48 42 51 29 61 Z" fill="${RAG}"/>
      <path d="M30 56 C24 54 19 56 17 60 C21 62 26 62 30 60 Z" fill="${RAG}" stroke-width="2.6"/>
      <circle cx="31" cy="58" r="3.2" fill="${RAG}" stroke-width="2.6"/>
      <ellipse cx="65" cy="61" rx="10.5" ry="11" fill="#9d82b0" stroke="#7a5a8a" stroke-width="3" no-shade="1"/>
      <ellipse cx="46" cy="61" rx="7" ry="7.5" fill="${CREAM}" stroke-width="2.5"/><ellipse cx="65" cy="61" rx="7" ry="7.5" fill="${CREAM}" stroke-width="2.5"/>
      ${K.eye(48, 63, 3.2)}${K.eye(67, 63, 3.2)}
      ${K.lid(46, 61, 7, 7.5, GREEN)}${K.lid(65, 61, 7, 7.5, GREEN)}
      <path d="M37 53 L51 57 M76 52 L60 57" fill="none" stroke-width="3.8"/>
      <path d="M41 73 C47 77 55 77 61 71 C55 73 47 74 41 73 Z" fill="#3a1f1f" stroke-width="2.6"/>
      <path d="M45 74 L47 78 L49 74.6 Z M54 74.2 L55 76.4 L57.6 75.4 L57.4 73.2 Z" fill="#ffffff" stroke-width="1.6"/>
      <path d="M64 80 C64 75 68 73 74 73 C80 73 85 76 85 81 C85 87 81 90 74 90 C68 90 64 88 64 84 Z" fill="${CREAM}"/>
      <path d="M64 80 C63 75 66 72 70 73 C71 69 75 69 77 71.5 C78 69 82 69 83 72.5 C86 73 87 77 85.5 80 C80 78 70 78 64 80 Z" fill="${GREEN}" stroke-width="3"/>
      <path d="M65 83 C71 81 79 81 85 83 M66 87.5 C71 86 78 86 83 87.5" fill="none" stroke-width="2.2"/>`, { fit: 0.93 }),
      weapon: K.svg(`
      <path d="M46 90 V60 H54 V90 Z" fill="#8a5a36"/>
      ${K.line('M50 62 C50 48 38 46 36 24 M50 62 C50 48 62 46 64 24', '#a0703e', 5)}
      <path d="M36 26 C40 40 60 40 64 26" fill="none" stroke="#5a3a26" stroke-width="3"/>
      <circle cx="50" cy="36" r="6" fill="#9a9aa2"/>`),
    },

    // Giant-killer: the underdog grown into a broad veteran. It wears the skull of a giant it felled, bone pauldrons,
    // bold war-paint and a scar where the black eye was; its tusk-spear flies a torn red war banner that rouses every
    // goblin, the old head-rag knotted round the shaft.
    gob_giantkiller: {
      body: K.svg(`
      <path d="M22 60 C8 66 2 80 1 92 C10 89 16 92 24 88 Z" fill="${RED}"/>
      <path d="M24 56 C10 54 1 46 0 36 C12 36 24 40 32 48 Z" fill="${EAR}"/>
      <path d="M76 56 C88 54 98 46 100 36 L95 37 L96 42 L90 40 C84 40 78 42 70 48 Z" fill="${EAR}"/>
      <path d="M18 62 C18 42 33 32 51 32 C69 32 84 42 84 62 L86 78 C86 88 74 91 51 91 C28 91 16 88 16 78 Z" fill="${GREEN}"/>
      <path d="M16 79 C34 85 68 85 86 79 L86 80 C86 88 74 91 51 91 C28 91 16 88 16 80 Z" fill="${BROWN}"/>
      <path d="M28 76 C40 82 62 82 74 76" fill="none" stroke-width="2"/>
      <path d="M36 79 L39 88 L42 80 Z M48 81 L51 90 L54 81 Z M60 80 L63 88 L66 79 Z" fill="${BONE}" stroke-width="2"/>
      <path d="M8 72 C8 64 16 60 24 63 C27 69 25 76 18 78 C12 79 8 77 8 72 Z" fill="${BONE}"/>
      <path d="M94 72 C94 64 86 60 78 63 C75 69 77 76 84 78 C90 79 94 77 94 72 Z" fill="${BONE}"/>
      <path d="M28 64 L38 66 M28 70 L37 71 M76 64 L68 66 M76 70 L69 71 M45 64 H57" fill="none" stroke="${RED}" stroke-width="3.4"/>
      <path d="M14 30 C14 12 30 2 51 2 C72 2 88 12 88 30 C88 38 82 44 76 44 H26 C20 44 14 38 14 30 Z" fill="${BONE}"/>
      <path d="M22 43 L24 49 L28 44 L31 49 L33 44 M69 44 L71 49 L74 44 L78 49 L80 43" fill="${BONE}" stroke-width="2.4"/>
      <path d="M26 24 C26 18 34 16 40 20 C42 24 40 30 34 30 C28 30 26 28 26 24 Z M76 24 C76 18 68 16 62 20 C60 24 62 30 68 30 C74 30 76 28 76 24 Z" fill="#3a2f2a" stroke-width="2.6"/>
      <path d="M48 32 L51 26 L54 32 Z" fill="#3a2f2a" stroke-width="2.4"/>
      <path d="M18 40 C10 34 8 22 12 12 C16 20 20 28 24 36 Z M84 40 C92 34 94 22 90 12 C86 20 82 28 78 36 Z" fill="#fffaf0"/>
      ${K.gloss(36, 8, 8, 2.5, -10, 0.6)}
      <ellipse cx="40" cy="59" rx="7.5" ry="8" fill="${CREAM}" stroke-width="2.5"/><ellipse cx="62" cy="59" rx="7.5" ry="8" fill="${CREAM}" stroke-width="2.5"/>
      ${K.eye(42, 61, 3.4)}${K.eye(64, 61, 3.4)}
      ${K.lid(40, 59, 7.5, 8, GREEN)}${K.lid(62, 59, 7.5, 8, GREEN)}
      <path d="M32 47 L47 52 M70 47 L55 52" fill="none" stroke-width="4"/>
      ${strand('M58 50 L67 68', '#e07a7a', 1.6)}
      <path d="M38 71 C44 78 58 78 66 70 C58 73 46 74 38 71 Z" fill="#3a1f1f" stroke-width="2.6"/>
      <path d="M42 71.6 L44 76 L47 72.6 Z M57 72.6 L60 76 L62 71.6 Z" fill="#ffffff" stroke-width="1.6"/>`, { fit: 0.93 }),
      weapon: K.svg(`
      <path d="M53 28 L96 32 L84 40 L94 44 L86 48 L96 56 L53 58 Z" fill="${RED}"/>
      <path d="M47 94 V30 H53 V94 Z" fill="#8a5a36"/>
      <path d="M44 34 C42 22 46 10 58 2 C55 12 56 24 56 34 Z" fill="${BONE}"/>
      <path d="M43 30 H57 V38 H43 Z" fill="${RED}" stroke-width="2.6"/>
      <path d="M45 70 H55 V76 H45 Z" fill="${RAG}" stroke-width="2.6"/>
      <path d="M45 73 C40 74 37 78 36 82 C40 81 43 79 45 76 Z" fill="${RAG}" stroke-width="2.4"/>`),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Sticky end: the glue has won. The goblin is sealed inside a swollen amber bubble of it, pot jammed on its head,
    // cheeks puffed, hands pressed to the inside, ready to burst over whoever pops it.
    gob_sticky: {
      body: K.svg(`
      <ellipse cx="50" cy="92" rx="42" ry="4.5" fill="${GLUE}" no-shade="1"/>
      <path d="M24 50 C10 48 1 40 0 30 C12 30 24 34 32 42 Z" fill="${EAR}"/>
      <path d="M76 50 C90 48 99 40 100 30 C88 30 76 34 68 42 Z" fill="${EAR}"/>
      <path d="M10 70 C10 46 28 34 50 34 C72 34 90 46 90 70 C90 86 74 92 50 92 C26 92 10 86 10 70 Z" fill="${GLUE}"/>
      <path d="M26 58 C26 44 36 38 50 38 C64 38 74 44 74 58 C74 68 64 73 50 73 C36 73 26 68 26 58 Z" fill="${GREEN}"/>
      ${gobEyes(54, GREEN, 41, 61)}
      <path d="M33 44 L46 48 M69 44 L56 48" fill="none" stroke-width="3.4"/>
      <path d="M43 65 C47 68 55 68 59 65" fill="none" stroke-width="2.6"/>
      <g stroke="none" fill="#6fa040" opacity=".6"><circle cx="33" cy="63" r="4"/><circle cx="68" cy="63" r="4"/></g>
      <path d="M28 30 C28 15 39 6 50 6 C61 6 72 15 72 30 L76 35 H24 Z" fill="${POT}"/>
      <path d="M20 33 H80 V40 H20 Z" fill="${POT_DK}" stroke-width="3"/>
      <path d="M40 16 H60" fill="none" stroke="${POT_DK}" stroke-width="2.5"/>
      <path d="M29 40 C29 46 31 51 34 51 C37 51 37 46 37 40 Z M62 40 C62 44 63 48 65 48 C67 48 68 44 68 40 Z M46 40 C46 43 47 45 48.5 45 C50 45 51 43 51 40 Z" fill="${GLUE}" stroke-width="2.5"/>
      <g fill="${GREEN}" stroke-width="2.6"><path d="M22 78 C22 73 30 72 32 77 C33 82 29 85 26 84 C23 83 22 81 22 78 Z"/><path d="M78 78 C78 73 70 72 68 77 C67 82 71 85 74 84 C77 83 78 81 78 78 Z"/></g>
      <g fill="none" stroke="${STRAND}" stroke-width="2"><circle cx="19" cy="66" r="3"/><circle cx="82" cy="70" r="2.4"/><circle cx="50" cy="84" r="3.2"/><circle cx="38" cy="79" r="1.8"/></g>
      ${strand('M14 80 C12 86 15 89 13 93', GLUE, 2.4)}${strand('M87 78 C89 84 86 88 88 93', GLUE, 2.4)}
      ${K.gloss(21, 54, 4, 10, -28, 0.55)}${K.gloss(36, 12, 6, 2.5, -15, 0.45)}`, { fit: 0.93 }),
      weapon: null,
    },
    // Toppler: the giant-killer has taken up felling. Still under a giant's skull, now crowned, with a rope and
    // grapnel across its chest and a necklace of giant's teeth, standing on the toe of the last one that fell.
    gob_toppler: {
      body: K.svg(`
      <path d="M2 99 C2 86 22 81 50 81 C78 81 98 86 98 99 Z" fill="#e2b08a"/>
      <path d="M70 85 C78 83 90 85 94 92 C86 94 76 93 70 90 Z" fill="#f6e6d2" stroke-width="2.6"/>
      <path d="M24 56 C10 54 1 46 0 36 C12 36 24 40 32 48 Z" fill="${EAR}"/>
      <path d="M76 56 C90 54 99 46 100 36 C88 36 76 40 68 48 Z" fill="${EAR}"/>
      <path d="M18 62 C18 42 33 32 51 32 C69 32 84 42 84 62 L86 78 C86 88 74 91 51 91 C28 91 16 88 16 78 Z" fill="${GREEN}"/>
      <path d="M16 79 C34 85 68 85 86 79 L86 80 C86 88 74 91 51 91 C28 91 16 88 16 80 Z" fill="${BROWN}"/>
      ${K.line('M20 58 C36 72 60 82 85 76', '#c9a66b', 5)}
      <path d="M26 62 l5 -3 M36 69 l5 -3 M47 74 l4 -4 M59 77 l3 -4 M71 78 l2 -4" fill="none" stroke="#8a6a3e" stroke-width="2"/>
      <path d="M20 58 L12 50 M12 50 C6 50 4 56 8 60 M12 50 C12 44 18 42 22 46" fill="none" stroke-width="5.5"/>
      <path d="M20 58 L12 50 M12 50 C6 50 4 56 8 60 M12 50 C12 44 18 42 22 46" fill="none" stroke="#c9d0d6" stroke-width="2.4"/>
      <path d="M30 70 C40 78 62 78 72 70" fill="none" stroke-width="2"/>
      <path d="M34 72 L37 81 L40 74 Z M46 75 L50 85 L53 75 Z M60 74 L63 82 L66 72 Z" fill="${BONE}" stroke-width="2"/>
      <path d="M14 30 C14 12 30 2 51 2 C72 2 88 12 88 30 C88 38 82 44 76 44 H26 C20 44 14 38 14 30 Z" fill="${BONE}"/>
      <path d="M36 9 L35 0 L43 5 L51 -2 L59 5 L67 0 L66 9 Z" fill="#f2c14e" stroke-width="3"/>
      <path d="M22 43 L24 49 L28 44 L31 49 L33 44 M69 44 L71 49 L74 44 L78 49 L80 43" fill="${BONE}" stroke-width="2.4"/>
      <path d="M26 24 C26 18 34 16 40 20 C42 24 40 30 34 30 C28 30 26 28 26 24 Z M76 24 C76 18 68 16 62 20 C60 24 62 30 68 30 C74 30 76 28 76 24 Z" fill="#3a2f2a" stroke-width="2.6"/>
      <path d="M48 32 L51 26 L54 32 Z" fill="#3a2f2a" stroke-width="2.4"/>
      <path d="M62 12 L66 18 L62 22 L67 28" fill="none" stroke="#8a7f66" stroke-width="2.2"/>
      <ellipse cx="40" cy="57" rx="7.5" ry="8" fill="${CREAM}" stroke-width="2.5"/><ellipse cx="62" cy="57" rx="7.5" ry="8" fill="${CREAM}" stroke-width="2.5"/>
      ${K.eye(42, 59, 3.4)}${K.eye(64, 59, 3.4)}
      ${K.lid(40, 57, 7.5, 8, GREEN)}${K.lid(62, 57, 7.5, 8, GREEN)}
      <path d="M32 45 L47 50 M70 45 L55 50" fill="none" stroke-width="4"/>
      <path d="M40 67 C45 71 57 71 62 67" fill="none" stroke-width="2.6"/>`, { fit: 0.93 }),
      weapon: K.svg(`
      <path d="M47 96 V16 H53 V96 Z" fill="#8a5a36"/>
      <path d="M53 20 C68 12 84 22 88 44 C76 36 64 38 53 46 Z" fill="#c9d0d6"/>
      <path d="M60 24 C70 22 78 28 82 36" fill="none" stroke="#8d96a0" stroke-width="2.4"/>
      <path d="M47 22 L38 26 L38 40 L47 44 Z" fill="#9aa3ad"/>
      <path d="M45 66 H55 V72 H45 Z" fill="${RAG}" stroke-width="2.6"/>`),
    },
    // ---- /third steps ----
  };
});
})();
