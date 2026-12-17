/* Bannerfolk · evolution drawings: the Ogre tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const mixHex = K.mixHex;
  // the ogre's signature: yellow eyes with a dark pupil, a pig snout, tusks from the lower jaw, horn-like ears, a tuft
  const yeye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe36b" stroke-width="2.5"/>${K.eye(x + 1, y, r * 0.44)}`;
  const yid = (x, y, r, skin) => K.lid(x, y, r, r, skin);
  const snout = (x, y, rx, ry, c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke-width="3"/><g stroke="none" fill="#1c1d22"><circle cx="${x - rx * 0.38}" cy="${y + 1}" r="1.7"/><circle cx="${x + rx * 0.38}" cy="${y + 1}" r="1.7"/></g>`;
  const tusk = (x, y, h, w) => `<path d="M${x - w} ${y} L${x} ${y - h} L${x + w} ${y} Z" fill="#f4f1e6" stroke-width="2.5"/>`;

  // ---- A1 Glutton: a pear of an ogre, all belly, a stained bib, chewing on a ham. Warmer, yellower green.
  const GS = '#a3b24a', GD = '#84922f';
  const glutton = K.svg(`
      <path d="M30 44 C18 44 10 36 9 24 C18 25 26 30 31 37 Z" fill="${GD}"/><path d="M74 44 C86 44 94 36 95 24 C86 25 78 30 73 37 Z" fill="${GD}"/>
      <path d="M26 60 C22 36 36 18 52 18 C68 18 82 34 79 52 C92 58 97 72 93 82 C89 91 72 95 52 95 C32 95 13 92 9 82 C5 70 12 62 26 60 Z" fill="${GS}"/>
      <path d="M8 80 C24 90 78 90 94 80 C90 90 72 95 52 95 C32 95 14 92 8 80 Z" fill="#8a5a36"/>
      <path d="M47 20 C46 11 54 7 61 11 C57 11 55 15 55 19 Z" fill="#3a3122"/>
      <path d="M35 34 C40 30 47 31 51 34 M62 34 C66 31 73 31 77 35" fill="none" stroke-width="4.5"/>
      ${yeye(44, 41, 5)}${yeye(68, 41, 5)}
      ${snout(57, 50, 7.5, 5.2, GD)}
      <g stroke="none" fill="#e98f7a" opacity=".55"><circle cx="34" cy="52" r="5"/><circle cx="79" cy="51" r="4.5"/></g>
      <path d="M38 58 C46 66 68 66 76 58 C70 70 46 70 38 58 Z" fill="#7a2f2a" stroke-width="3"/>
      <path d="M48 64 C52 61 60 61 64 64 C60 67 52 67 48 64 Z" fill="#e2574c" stroke="none"/>
      ${tusk(44, 63, 8, 3)}${tusk(70, 63, 8, 3)}
      <path d="M30 68 C42 75 70 75 82 68 L79 84 A5 5 0 0 1 70 87 A5 5 0 0 1 61 89 A5 5 0 0 1 51 89 A5 5 0 0 1 42 87 A5 5 0 0 1 34 84 Z" fill="#ffffff"/>
      <g stroke="none"><circle cx="46" cy="80" r="3.4" fill="#d9483c"/><circle cx="51" cy="83" r="1.8" fill="#d9483c"/><ellipse cx="66" cy="77" rx="3.2" ry="2.4" fill="#b07a3a"/><circle cx="71" cy="82" r="1.6" fill="#b07a3a"/></g>
      <path d="M14 70 C16 74 18 76 22 77 M90 68 C89 72 88 74 85 76" fill="none" stroke="${GD}" stroke-width="2.5"/>
      <g stroke="none" fill="${GD}"><circle cx="30" cy="30" r="2"/><circle cx="72" cy="26" r="1.8"/></g>
      <path d="M24 58 L33 66 M24 63 L28 59 M28 66 L32 62" fill="none" stroke="#5c6a22" stroke-width="2.2"/>
      <path d="M78 60 L86 64 M80 64 L82 59 M84 66 L86 61" fill="none" stroke="#5c6a22" stroke-width="2.2"/>
      <path d="M10 60 C6 68 10 76 18 78 L26 70 C20 68 17 64 17 58 Z" fill="${GS}"/>
      <circle cx="22" cy="73" r="7.5" fill="${GS}"/><path d="M26 68 L28 71 M27 74 L29 77" fill="none" stroke-width="2.2"/>
      <path d="M93 58 C97 66 94 74 88 77 L80 69 C85 67 87 63 87 57 Z" fill="${GS}"/>
      <circle cx="85" cy="71" r="7.5" fill="${GS}"/><path d="M80 67 L78 70 M79 73 L77 76" fill="none" stroke-width="2.2"/>
      ${K.gloss(36, 28, 7, 3.5, -40, 0.3)}
      ${yid(44, 41, 5, GS)}${yid(68, 41, 5, GS)}`, { fit: 0.93 });
  // a slim ham held high on its bone, so the face stays clear
  const ham = K.svg(`
      <rect x="45" y="32" width="10" height="56" rx="4" fill="#f4ecd8"/>
      <circle cx="45" cy="90" r="5.5" fill="#f4ecd8"/><circle cx="55" cy="90" r="5.5" fill="#f4ecd8"/>
      <path d="M50 2 C63 2 66 20 62 32 C59 40 41 40 38 32 C34 20 37 2 50 2 Z" fill="#b8642c"/>
      <path d="M43 16 C46 19 49 19 52 16 M48 27 C51 30 55 30 58 27" fill="none" stroke="#8a4520" stroke-width="2.5"/>
      ${K.gloss(44, 12, 3.5, 2.5, -40, 0.45)}`);

  // ---- A2 Bully: the glutton grown mean. Same pear gut and yellow-green, now hunched forward with the head looming,
  // an iron cap, a spiked pauldron, an iron chest plate with a boss, a lopsided sneer with one upthrust tusk, and a big
  // knuckled fist out front, low under the maul. A bigger spiked maul.
  const BS = '#879a3a', BD = '#6b7a2a', IRON = '#8d95a3';
  const bully = K.svg(`
      <path d="M40 40 C30 40 22 32 20 20 C30 22 38 28 43 34 Z" fill="${BD}"/>
      <path d="M22 50 C20 38 30 30 44 30 C60 30 76 32 84 44 C92 56 98 70 94 82 C90 92 72 96 50 96 C28 96 10 92 6 80 C2 66 10 56 22 50 Z" fill="${BS}"/>
      <path d="M6 80 C22 90 78 90 94 80 C90 92 72 96 50 96 C28 96 10 92 6 80 Z" fill="#6e4426"/>
      <path d="M22 76 C32 72 64 72 74 76 C78 82 76 87 72 89 C64 92 34 92 26 89 C20 86 18 81 22 76 Z" fill="${mixHex(BS, '#ffffff', 0.12)}" stroke-width="3"/>
      <path d="M26 56 C38 61 62 61 74 56 L72 79 L28 79 Z" fill="${IRON}"/>
      <g stroke="none" fill="#4e5562"><circle cx="35" cy="74.5" r="2"/><circle cx="50" cy="75" r="2"/><circle cx="65" cy="74.5" r="2"/></g>
      <circle cx="50" cy="67" r="4.5" fill="#b4bac6" stroke-width="2.5" no-shade="1"/>
      ${K.gloss(48.5, 65.5, 1.6, 1, -40, 0.7)}
      <path d="M8 48 C8 38 16 34 24 36 C30 40 30 48 26 54 C20 58 10 56 8 48 Z" fill="${IRON}"/>
      <g fill="#d6dae2" stroke-width="2.5"><path d="M11 39 L7 29 L16 36 Z"/><path d="M20 35 L22 25 L26 37 Z"/></g>
      <g transform="translate(-7 0)">
      <path d="M38 38 C36 22 46 12 60 12 C76 12 86 24 84 40 C83 52 76 62 60 62 C46 62 38 52 38 38 Z" fill="${BS}"/>
      <path d="M80 34 C88 32 94 26 96 18 C88 18 82 22 78 28 Z" fill="${BD}"/>
      <path d="M38 34 C38 18 48 10 60 10 C73 10 83 18 84 32 C72 28 50 28 38 34 Z" fill="${IRON}"/>
      <path d="M60 10 L59 1 L66 9 Z" fill="#d6dae2" stroke-width="2.5"/>
      <path d="M38 34 C50 28 72 28 84 32" fill="none" stroke-width="3"/>
      <path d="M44 35 L57 40 M84 35 L71 40" fill="none" stroke-width="6"/>
      ${yeye(52, 42, 4.5)}${yeye(75, 42, 4.5)}
      <path d="M47 35 L53 49" fill="none" stroke="#a33a2e" stroke-width="2.5"/>
      <g stroke="none" fill="#e98f7a" opacity=".45"><circle cx="44" cy="50" r="3.5"/></g>
      ${snout(66, 47.5, 6.5, 4.4, BD)}
      <path d="M46 55 C52 61 62 61 70 55 C68 61 62 64 56 64 C51 64 47 61 46 55 Z" fill="#b8674e" stroke-width="2.5"/>
      <path d="M44 54 C52 54 62 53 72 50 C71 55 64 58 56 58 C50 58 46 57 44 54 Z" fill="#3a1f1a" stroke-width="3"/>
      ${tusk(64, 58, 10, 3.2)}
      </g>
      <path d="M86 46 C96 50 98 62 94 72 L82 72 C84 64 84 58 80 52 Z" fill="${BS}"/>
      <path d="M68 81 C67 75 69 72 72 72 A3.6 3.6 0 0 1 79 71 A3.6 3.6 0 0 1 86 72 A3.6 3.6 0 0 1 91 77 C92 85 89 92 81 93 C73 94 68 88 68 81 Z" fill="${BS}"/>
      ${K.gloss(12, 42, 4, 2, -40, 0.45)}${K.gloss(41, 18, 5, 2.5, -40, 0.4)}
      ${yid(45, 42, 4.5, BS)}${yid(68, 42, 4.5, BS)}`, { fit: 0.93 });
  const maul = K.svg(`
      <path d="M45 96 L38 34 C33 -2 67 -2 62 34 L55 96 Z" fill="#6e4426"/>
      <path d="M39 38 C46 41 54 41 61 38 M37 20 C45 23 55 23 63 20" fill="none" stroke="${IRON}" stroke-width="5"/>
      <g fill="#d6dae2" stroke-width="2.5"><path d="M38 12 L27 4 L37 20 Z"/><path d="M62 12 L73 4 L63 20 Z"/><path d="M62 28 L72 24 L62 34 Z"/><path d="M45 6 L50 0.5 L55 6 Z"/></g>
      ${K.gloss(44, 13, 3.5, 2, -40, 0.35)}`);

  // ---- B1 Hurler: a leaner, darker-green ogre with a tall torso twisted into a wind-up: a huge throwing shoulder at the
  // back, a narrow waist, a smaller head pushed forward, one eye squinted to aim. The raised fist is clenched round the
  // ankle of a limp grey enemy, ready to fling it; the free arm points at the target. No club: its hands are full.
  const HS = '#5f9a4c', HD = '#477a36';
  // a generic grey enemy hanging upside down by one ankle from the fist: a boot sticking up out of the top of the fist,
  // the leg out of the bottom, then one solid body-and-head blob with X eyes, arms dangling
  const G = '#b9bec8', GL = '#8e94a0', limb = d => `<path d="${d}" fill="none" stroke-width="7"/><path d="${d}" fill="none" stroke="${G}" stroke-width="3.2"/>`;
  const victim = `${limb('M15 22 L14 33 M11 34 L5 27')}${limb('M8 49 L3 64 M19 49 L24 64')}
      <path d="M14 31 C19 31 21 37 21 43 C21 47 20 49 20 52 C21 56 21 62 14 64 C7 64 6 58 7 52 C7 49 6 46 6 42 C6 36 9 31 14 31 Z" fill="${G}" stroke-width="3.2"/>
      <path d="M8 46 C10 47 12 47 14 46" fill="none" stroke="${GL}" stroke-width="2"/>
      <path d="M9 55 l2.4 2.4 m0 -2.4 l-2.4 2.4 M15 55 l2.4 2.4 m0 -2.4 l-2.4 2.4" fill="none" stroke-width="1.6"/>
      <path d="M11 9 L11 3 C11 1 13 0 15 1 L22 3 C25 4 25 8 22 9 Z" fill="#6b707c" stroke-width="3"/>`;
  const hurler = K.svg(`
      <path d="M29 4 C36 4 41 8 44 14 M30 11 C34 12 37 14 39 18" fill="none" stroke="#ffffff" stroke-width="2.5" opacity=".9"/>
      <path d="M50 46 C42 47 35 42 32 34 C40 34 46 38 52 42 Z" fill="${HD}"/>
      <path d="M22 50 C24 40 36 34 48 36 C62 38 76 46 80 58 C82 68 76 76 70 82 L40 82 C38 72 30 62 22 50 Z" fill="${HS}"/>
      <path d="M19 47 C13 40 11 33 11 25 L24 25 C25 31 31 35 41 40 Z" fill="${HS}"/>
      <circle cx="28" cy="46" r="13" fill="${HS}"/>
      <path d="M24 40 C26 36 30 34 34 35" fill="none" stroke="${HD}" stroke-width="2.5"/>
      ${victim}
      <path d="M8 14 C7 9 10 7 14 7 L21 8 A3.4 3.4 0 0 1 23 14.6 A3.4 3.4 0 0 1 23 21.2 A3.4 3.4 0 0 1 21 27.6 L13 28 C8 28 6 24 7 20 Z" fill="${HS}"/>
      <path d="M23 14.6 L18.5 14.6 M23 21.2 L18.5 21.2" fill="none" stroke-width="2.2"/>
      <path d="M12 11 C15 9 21 9 23.5 11.5 C24 14.5 21 16 17.5 16 C14 16 11.5 14 12 11 Z" fill="${mixHex(HS, '#ffffff', 0.1)}" stroke-width="2.5"/>
      <path d="M38 80 C48 83 62 83 72 79 L74 92 C62 95 48 95 38 92 Z" fill="#8a5a36"/>
      <path d="M44 84 L45 90 M56 85 L56 91 M66 84 L65 90" fill="none" stroke="#5e3a20" stroke-width="2.5"/>
      <path d="M72 62 C80 58 88 56 92 56 L93 66 C88 66 82 68 76 72 Z" fill="${HS}"/>
      <path d="M91 55 C95 53 99 55 98 59 C98 62 96 64 93 66 Z" fill="${HS}" stroke-width="3"/>
      <path d="M45 50 C44 38 52 30 62 30 C74 30 80 40 79 52 C78 62 72 68 62 68 C52 68 46 62 45 50 Z" fill="${HS}"/>
      <path d="M58 32 C58 25 65 22 70 26 C67 26 65 29 65 32 Z" fill="#3a3122"/>
      <path d="M45 41 C54 36 72 36 80 42 L80 47 C72 42 54 42 45 47 Z" fill="#c74a3a" stroke-width="3"/>
      <path d="M46 44 C41 42 37 43 34 46 M46 45 C43 48 41 51 41 55" fill="none" stroke="#c74a3a" stroke-width="3"/>
      <path d="M77 46 C87 47 95 40 97 29 C88 30 81 35 76 40 Z" fill="${HS}"/>
      <path d="M81 42 C86 40 90 37 92 33" fill="none" stroke="${HD}" stroke-width="2.2"/>
      <path d="M51 51 C54 50 57 51 60 52" fill="none" stroke-width="3.5"/>
      <path d="M52 55 C54 54 57 54 60 55.5" fill="none" stroke-width="2.5"/>
      <path d="M66 50 C69 47 73 47 77 49" fill="none" stroke-width="4"/>
      ${yeye(71, 54, 4.5)}
      ${snout(66, 60, 6, 4.2, HD)}
      <path d="M52 64 C60 68 70 68 76 64" fill="none" stroke-width="3"/>
      ${tusk(56, 66, 6, 2.6)}${tusk(72, 66, 6, 2.6)}
      <g stroke="none" fill="${HD}"><circle cx="38" cy="62" r="2"/><circle cx="62" cy="76" r="1.8"/></g>
      ${K.gloss(24, 40, 5, 2.5, -40, 0.35)}${K.gloss(52, 36, 4, 2, -40, 0.3)}
      ${yid(71, 54, 4.5, HS)}`, { fit: 0.93 });

  // ---- B2 Juggler: the hurler's lean wedge in circus colours. Both arms up, a red ball, a yellow ball and a little
  // blue friend mid-flip (feet up, grinning, sparked), a two-point jester cap with bells over the ogre's pointed ears,
  // a frilled ruff under the grin and a yellow vest with red diamonds. Throws a striped pin.
  const friend = `<g transform="rotate(195 60 10)">
      <path d="M57.8 13 L56 18 M62.2 13 L64 18 M56.5 9 L52 5.5 M63.5 9 L68 5.5" fill="none" stroke-width="5"/>
      <path d="M57.8 13 L56 18 M62.2 13 L64 18 M56.5 9 L52 5.5 M63.5 9 L68 5.5" fill="none" stroke="#4a8fd6" stroke-width="2"/>
      <ellipse cx="55.5" cy="19" rx="2.8" ry="1.9" fill="#6e4426" stroke-width="2"/><ellipse cx="64.5" cy="19" rx="2.8" ry="1.9" fill="#6e4426" stroke-width="2"/>
      <ellipse cx="60" cy="11" rx="4.6" ry="4.4" fill="#4a8fd6" stroke-width="2.6" no-shade="1"/>
      <circle cx="60" cy="3.5" r="4.4" fill="${K.SKIN}" stroke-width="2.6" no-shade="1"/>
      <g stroke="none" fill="#1c1d22"><circle cx="58.4" cy="3" r=".9"/><circle cx="61.8" cy="3" r=".9"/></g>
      <path d="M58.2 4.8 Q60 6.6 61.8 4.8" fill="none" stroke-width="1.1"/></g>
      <path d="M48 6 L49.3 9.2 L52.5 10.5 L49.3 11.8 L48 15 L46.7 11.8 L43.5 10.5 L46.7 9.2 Z" fill="#ffe36b" stroke-width="1.8"/>`;
  const juggler = K.svg(`
      <circle cx="10" cy="12" r="6.5" fill="#e2574c"/><circle cx="93" cy="12" r="6.5" fill="#f2c14e"/>
      <path d="M15 7 C28 1 40 1 50 4 M70 13 C78 9 83 8 87 8" fill="none" stroke="#1c1d22" stroke-width="2" stroke-dasharray="3 4" opacity=".55"/>
      ${friend}
      <path d="M22 54 C14 48 11 38 13 30 L23 30 C23 38 26 44 32 48 Z" fill="${HS}"/>
      <path d="M80 56 C90 50 93 40 91 30 L81 30 C81 38 79 44 72 48 Z" fill="${HS}"/>
      <circle cx="17" cy="26" r="6.5" fill="${HS}"/><circle cx="87" cy="26" r="6.5" fill="${HS}"/>
      <path d="M28 44 C22 40 30 36 40 38 C56 36 74 40 80 52 C84 64 78 72 70 80 L36 82 C34 74 32 68 28 62 C20 56 20 48 28 44 Z" fill="#f2c14e"/>
      <path d="M38 52 L44 60 L38 68 L32 60 Z M56 56 L62 64 L56 72 L50 64 Z M72 56 L77 63 L71 71 L66 63 Z M44 70 L49 76 L44 82 L39 76 Z" fill="#c74a3a" stroke-width="2.5"/>
      <path d="M34 80 C46 83 62 83 72 79 L74 92 C62 95 46 95 34 92 Z" fill="#8a5a36"/>
      <path d="M40 84 L41 90 M54 85 L54 91 M66 84 L65 90" fill="none" stroke="#5e3a20" stroke-width="2.5"/>
      <path d="M47 48 C40 49 33 45 29 38 C36 37 42 39 48 42 Z" fill="${HD}" stroke-width="3"/>
      <path d="M77 48 C84 49 90 45 93 38 C87 37 81 39 76 42 Z" fill="${HD}" stroke-width="3"/>
      <path d="M45 46 C44 34 52 26 62 26 C74 26 80 36 79 48 C78 58 72 64 62 64 C52 64 46 58 45 46 Z" fill="${HS}"/>
      <path d="M48 34 C42 26 40 18 44 12 C46 16 50 18 54 18 C54 24 52 30 50 36 Z" fill="#e2574c" stroke-width="3"/>
      <path d="M44 12 C40 12 36 15 35 19" fill="none" stroke-width="3"/>
      <path d="M76 34 C80 26 80 18 76 12 C74 16 70 18 66 18 C67 24 70 30 72 36 Z" fill="#f2c14e" stroke-width="3"/>
      <path d="M76 12 C80 12 84 15 85 19" fill="none" stroke-width="3"/>
      <circle cx="35" cy="21" r="3.3" fill="#f2c14e" stroke-width="2.5"/><circle cx="85" cy="21" r="3.3" fill="#f2c14e" stroke-width="2.5"/>
      <path d="M45 38 C46 26 54 20 62 20 C70 20 78 26 79 38 C68 33 56 33 45 38 Z" fill="#e2574c"/>
      <path d="M62 20 C70 20 78 26 79 38 C74 36 68 35 62 35 Z" fill="#f2c14e" stroke-width="2.5"/>
      <path d="M44 38 C56 32 70 32 80 38" fill="none" stroke-width="3"/>
      <path d="M50 40 C53 38 57 38 60 40 M66 40 C69 38 73 38 76 40" fill="none" stroke-width="3.5"/>
      <circle cx="55" cy="45" r="4.5" fill="#ffe36b" stroke-width="2.5"/>${K.eye(56, 44, 2)}
      <circle cx="71" cy="45" r="4.5" fill="#ffe36b" stroke-width="2.5"/>${K.eye(72, 44, 2)}
      ${snout(65, 51, 6, 4, HD)}
      <path d="M53 55 C59 60 69 60 75 55" fill="none" stroke-width="3"/>
      ${tusk(56, 57, 4.5, 2.2)}${tusk(72, 57, 4.5, 2.2)}
      <g stroke="none" fill="#e98f7a" opacity=".5"><circle cx="49" cy="52" r="3.5"/><circle cx="78" cy="51" r="3"/></g>
      <path d="M44 64 C50 62 72 62 80 64 A4 4 0 0 1 74 70 A4 4 0 0 1 66 71.5 A4 4 0 0 1 58 72 A4 4 0 0 1 50 71 A4 4 0 0 1 44 64 Z" fill="#ffffff" stroke-width="3"/>
      ${K.gloss(11, 9, 2.5, 1.5, -40, 0.6)}${K.gloss(85, 9, 2.5, 1.5, -40, 0.6)}
      ${K.lid(55, 45, 4.5, 4.5, HS)}${K.lid(71, 45, 4.5, 4.5, HS)}`, { fit: 0.93 });
  // a slim juggling pin: the bulge kept narrow, the red stripes down on the neck by the hand
  const pin = K.svg(`
      <path d="M50 96 C45 96 45 90 47 84 C48 78 47 72 45 64 C41 52 41 32 45 20 C46 14 48 10 50 10 C52 10 54 14 55 20 C59 32 59 52 55 64 C53 72 52 78 53 84 C55 90 55 96 50 96 Z" fill="#ffffff"/>
      <path d="M44.5 58 H55.5 M45.8 65 H54.2" fill="none" stroke="#e2574c" stroke-width="3.5"/>
      <path d="M46 24 H54" fill="none" stroke="#4a8fd6" stroke-width="3.5"/>
      <circle cx="50" cy="96" r="4" fill="#e2574c" stroke-width="2.5"/>
      ${K.gloss(46, 38, 2, 6, -10, 0.5)}`);

  return {
    ogre_glutton: { body: glutton, weapon: ham },
    ogre_bully: { body: bully, weapon: maul },
    ogre_hurler: { body: hurler, weapon: null },
    ogre_juggler: { body: juggler, weapon: pin },
    // ---- third steps (FO.flags.evo3) ----
    // Stomper: the bully up on one leg. The same iron cap, now horned, the chest plate and the sneer, but shod in
    // iron: one studded boot sole coming straight at us and the ground already cracked under the other.
    ogre_stomper: {
      body: K.svg(`
        ${K.line('M2 94 L10 90 L16 95 L24 89 M70 96 L80 92 L88 97 L97 91', '#8a6a3e', 3)}
        <path d="M40 40 C30 40 22 32 20 20 C30 22 38 28 43 34 Z" fill="${BD}"/>
        <path d="M22 50 C20 38 30 30 44 30 C60 30 76 32 84 44 C92 56 98 70 94 82 C90 92 72 96 50 96 C28 96 10 92 6 80 C2 66 10 56 22 50 Z" fill="${BS}"/>
        <path d="M26 56 C38 61 62 61 74 56 L72 79 L28 79 Z" fill="${IRON}"/>
        <circle cx="50" cy="67" r="4.5" fill="#b4bac6" stroke-width="2.5" no-shade="1"/>
        <path d="M6 82 H34 V96 H6 Z" fill="${IRON}"/>
        <path d="M6 88 H34" fill="none" stroke="#4e5562" stroke-width="2.4"/>
        <g transform="translate(-7 0)">
        <path d="M38 38 C36 22 46 12 60 12 C76 12 86 24 84 40 C83 52 76 62 60 62 C46 62 38 52 38 38 Z" fill="${BS}"/>
        <path d="M80 34 C88 32 94 26 96 18 C88 18 82 22 78 28 Z" fill="${BD}"/>
        <path d="M42 22 L30 6 L50 14 Z M80 20 L92 4 L72 13 Z" fill="#d6dae2"/>
        <path d="M38 34 C38 18 48 10 60 10 C73 10 83 18 84 32 C72 28 50 28 38 34 Z" fill="${IRON}"/>
        <path d="M38 34 C50 28 72 28 84 32" fill="none" stroke-width="3"/>
        <path d="M44 35 L57 40 M84 35 L71 40" fill="none" stroke-width="6"/>
        ${yeye(52, 42, 4.5)}${yeye(75, 42, 4.5)}
        ${snout(66, 47.5, 6.5, 4.4, BD)}
        <path d="M44 54 C52 56 62 56 74 52 C72 60 64 63 57 63 C50 63 45 60 44 54 Z" fill="#3a1f1a" stroke-width="3"/>
        ${tusk(49, 58, 9, 3)}${tusk(68, 57, 9, 3)}
        </g>
        <path d="M62 62 C72 58 84 60 90 68 L84 80 L62 78 Z" fill="${BS}"/>
        <ellipse cx="76" cy="80" rx="21" ry="15" fill="${IRON}"/>
        <ellipse cx="76" cy="81" rx="15" ry="10" fill="#6b7280" stroke-width="2.6"/>
        <g stroke="none" fill="#d6dae2"><circle cx="68" cy="78" r="2.2"/><circle cx="76" cy="75" r="2.2"/><circle cx="84" cy="78" r="2.2"/><circle cx="71" cy="86" r="2.2"/><circle cx="81" cy="86" r="2.2"/></g>
        <g fill="#d8cfc0" stroke-width="2.2" no-shade="1"><path d="M40 96 C36 96 36 90 41 90 C41 86 48 86 49 90 C53 89 55 93 52 96 Z" no-shade="1"/></g>
        ${K.gloss(41, 18, 5, 2.5, -40, 0.4)}
        ${yid(45, 42, 4.5, BS)}${yid(68, 42, 4.5, BS)}`, { fit: 0.93 }),
    },
    // Boulderer: the juggler has put the toys away. The lean green ogre in the hurler's red headband and a
    // quarryman's apron, a boulder the size of a cart held over his head in both hands.
    ogre_boulder: {
      body: K.svg(`
        <path d="M20 32 L27 8 L48 -1 L72 3 L85 19 L82 33 L60 40 L36 38 Z" fill="#9aa0ab"/>
        <path d="M27 8 L44 16 L48 -1 M44 16 L40 38 M72 3 L64 20 L82 33 M64 20 L44 16" fill="none" stroke="#6f7480" stroke-width="2.4"/>
        <path d="M30 14 C36 10 40 12 42 16 C38 20 32 20 30 14 Z" fill="#7fae6b" stroke-width="2.2"/>
        <path d="M22 58 C12 50 11 38 15 28 L26 30 C25 38 28 46 34 50 Z" fill="${HS}"/>
        <path d="M80 58 C90 50 91 38 87 28 L76 30 C77 38 76 46 70 50 Z" fill="${HS}"/>
        <circle cx="20" cy="29" r="7" fill="${HS}"/><circle cx="82" cy="29" r="7" fill="${HS}"/>
        <path d="M28 46 C24 42 32 38 42 40 C58 38 74 42 80 54 C84 66 78 74 70 82 L36 84 C34 76 32 70 28 64 C20 58 20 50 28 46 Z" fill="${HS}"/>
        <path d="M38 62 C46 66 62 66 70 62 L72 84 H36 Z" fill="#8a5a36"/>
        <path d="M34 82 C46 85 62 85 72 81 L74 93 C62 96 46 96 34 93 Z" fill="#6e4426"/>
        <path d="M47 50 C40 51 33 47 29 40 C36 39 42 41 48 44 Z" fill="${HD}" stroke-width="3"/>
        <path d="M77 50 C84 51 90 47 93 40 C87 39 81 41 76 44 Z" fill="${HD}" stroke-width="3"/>
        <path d="M45 50 C44 40 52 33 62 33 C74 33 80 42 79 52 C78 62 72 68 62 68 C52 68 46 62 45 50 Z" fill="${HS}"/>
        <path d="M45 43 C54 38 72 38 80 44 L80 49 C72 44 54 44 45 49 Z" fill="#c74a3a" stroke-width="3"/>
        <path d="M50 48 L59 51 M76 48 L67 51" fill="none" stroke-width="3.5"/>
        ${yeye(55, 53, 4.2)}${yeye(71, 53, 4.2)}
        ${snout(64, 59, 6, 4, HD)}
        <path d="M52 63 C58 66 70 66 76 63" fill="none" stroke-width="3"/>
        ${tusk(56, 65, 5, 2.4)}${tusk(72, 65, 5, 2.4)}
        <g fill="#9aa0ab" stroke-width="2.2"><path d="M8 52 l5 -2 l3 4 l-4 3 Z"/><path d="M92 60 l4 -2 l2 4 l-4 2 Z"/><path d="M6 72 l4 -1 l1 4 l-4 1 Z"/></g>
        ${K.gloss(36, 6, 6, 3, -30, 0.4)}
        ${K.lid(55, 53, 4.2, 4.2, HS)}${K.lid(71, 53, 4.2, 4.2, HS)}`, { fit: 0.93 }),
      weapon: null,
    },
    // ---- /third steps ----
  };
});
})();
