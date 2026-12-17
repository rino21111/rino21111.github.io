/* Bannerfolk · evolution drawings: the Witch tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  // the witch's lineage: pale green face, hooked nose with a wart, grey hair, buckled pointed hat.
  // skin, hair and mouth vary per step.
  const face = (skin, mouth, spots) => `
      <path d="M32 54 C32 46 42 42 53 42 C66 42 76 46 76 56 C76 64 68 68 54 68 C40 68 32 62 32 54 Z" fill="${skin}"/>
      ${spots || ''}
      ${K.eyes(49, 53, 15, 3.4)}
      <path d="M62 56 C68 58 70 62 66 64" fill="none" stroke-width="2.6"/>
      ${mouth}`;
  const hair = c => `<path d="M24 60 C20 50 24 44 32 44 C30 52 30 60 28 68 Z M78 58 C84 50 82 44 76 44 C76 52 78 58 78 66 Z" fill="${c}" stroke-width="2.5"/>`;
  const ROBE = 'M22 62 C22 48 34 40 51 40 C68 40 80 48 80 62 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z';
  // a little frog: centre (x, y), size s
  const frog = (x, y, s, c, belly) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-13 4 C-13 -6 -6 -9 0 -9 C6 -9 13 -6 13 4 C13 9 6 10 0 10 C-6 10 -13 9 -13 4 Z" fill="${c}" stroke-width="${3 / s}"/>
      <path d="M-8 6 C-4 10 4 10 8 6 C6 10 -6 10 -8 6 Z" fill="${belly}" stroke-width="${2 / s}"/>
      <circle cx="-6" cy="-9" r="5" fill="${c}" stroke-width="${3 / s}"/><circle cx="6" cy="-9" r="5" fill="${c}" stroke-width="${3 / s}"/>
      <circle cx="-6" cy="-9" r="2.4" fill="#ffffff" stroke="none"/><circle cx="6" cy="-9" r="2.4" fill="#ffffff" stroke="none"/>
      ${K.eye(-5.5, -9, 1.5)}${K.eye(6.5, -9, 1.5)}
      <path d="M-6 1 Q0 5 6 1" fill="none" stroke-width="${2 / s}"/></g>`;
  const note = (x, y, c, k) => `<g transform="translate(${x} ${y}) scale(${k || 1})"><path d="M3 0 V-12 L10 -9" fill="none" stroke="${K.INK}" stroke-width="5"/><path d="M3 0 V-12 L10 -9" fill="none" stroke="${c}" stroke-width="2"/><ellipse cx="0" cy="0" rx="4.4" ry="3.4" transform="rotate(-20)" fill="${c}" stroke-width="2.5"/></g>`;
  // two beamed notes: the tune doubled
  const pair = (x, y, c, k) => `<g transform="translate(${x} ${y}) scale(${k || 1})">
      <path d="M3.5 0 V-13 M14.5 -3 V-16" fill="none" stroke="${K.INK}" stroke-width="5.4"/>
      <path d="M3.5 0 V-13 M14.5 -3 V-16" fill="none" stroke="${c}" stroke-width="2.2"/>
      <path d="M2 -15 L16 -18.5 L16 -13.5 L2 -10 Z" fill="${c}" stroke-width="2.4"/>
      <ellipse cx="0" cy="0" rx="4.4" ry="3.4" transform="rotate(-20)" fill="${c}" stroke-width="2.5"/>
      <ellipse cx="11" cy="-3" rx="4.4" ry="3.4" transform="rotate(-20 11 -3)" fill="${c}" stroke-width="2.5"/></g>`;
  return {

  // Frog-witch: gone native in the pond. Swamp-teal robe, a lily-pad brim with a squat crumpled cone, one frog
  // riding on top of the hat and another cradled in her arms: twice the frogs. Pondweed hair, warty grin.
  witch_frog: {
    body: K.svg(`
      <path d="${ROBE}" fill="#2e5a4c"/>
      <path d="M30 56 C26 66 26 78 30 88 M72 56 C76 66 76 78 72 88" fill="none" stroke="#24463b" stroke-width="2.5"/>
      ${hair('#7f9a6a')}
      ${face('#b8d98a', '<path d="M42 61 Q54 70 66 61" fill="none" stroke-width="2.8"/>',
        '<g stroke="none" fill="#8fb86a"><circle cx="40" cy="60" r="2"/><circle cx="70" cy="50" r="1.6"/><circle cx="44" cy="47" r="1.5"/></g><circle cx="68" cy="61" r="1.8" fill="#5a7a3a" stroke="none"/>')}
      ${frog(15, 37, 0.62, '#6cc24a', '#f2d98a')}
      <path d="M4 44 C24 50 78 50 98 44 C94 36 78 31 52 31 C28 31 10 36 4 44 Z" fill="#5aa344"/>
      <path d="M10 42 L22 38 M90 42 L80 37" fill="none" stroke="#3f7a2e" stroke-width="2.4"/>
      <path d="M28 37 C30 28 36 20 44 18 C52 16 60 18 64 22 C70 28 72 32 74 37 C58 40 44 40 28 37 Z" fill="#2a2236"/>
      <path d="M29 35 C44 39 60 39 73 35" fill="none" stroke="#8fe36b" stroke-width="5"/>
      <path d="M46 31 H56 V40 H46 Z" fill="#f2c14e" stroke-width="2.4"/>
      ${frog(50, 18, 0.95, '#4f9a3a', '#f2d98a')}
      <path d="M34 84 C34 78 40 77 43 81 C44 86 38 89 34 84 Z M66 84 C66 79 72 78 75 82 C76 87 70 90 66 84 Z" fill="#9ccf6a" stroke-width="2.6"/>
      ${frog(54, 78, 0.95, '#8fe36b', '#f2d98a')}`, { fit: 0.92 }),
    // a bulrush wand
    weapon: K.svg(`
      <path d="M50 96 V30" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M50 96 V30" fill="none" stroke="#7a9a4a" stroke-width="4"/>
      <path d="M50 70 C40 60 36 48 34 38 C42 46 48 56 52 66 Z" fill="#6cbf58" stroke-width="2.5"/>
      <path d="M43 36 C43 20 46 10 50 8 C54 10 57 20 57 36 C57 42 43 42 43 36 Z" fill="#7a4a2a"/>
      <path d="M50 8 V1" fill="none" stroke-width="3"/>`),
  },

  // Plague-witch: the Frog-witch's pond gone rotten. A swamp-teal robe patched with plum, a rotted lily-pad brim with
  // bites out of it, a crooked hat, a bone beak mask with glowing lenses. Her toad sits on the brim with a pustuled
  // back, and the hex leaps off it in a green arc to a frog-shaped puff: the curse jumping on.
  witch_plague: {
    body: K.svg(`
      <path d="M20 64 C20 48 32 40 50 40 C68 40 82 48 82 64 L84 90 L76 85 L69 91 L61 86 L53 91 L45 86 L37 91 L29 86 L20 90 Z" fill="#3a4e40"/>
      <path d="M24 68 H37 V80 H24 Z" fill="#4e2c4c" stroke-width="2.5"/>
      <path d="M62 72 H75 V84 H62 Z" fill="#4e2c4c" stroke-width="2.5"/>
      <path d="M27 68 V80 M34 68 V80 M65 72 V84 M72 72 V84" fill="none" stroke="#8a5a86" stroke-width="1.6"/>
      <path d="M24 86 C24 80 30 80 30 86 L30 89 C30 92 24 92 24 89 Z M40 87 C40 82 45 82 45 87 C45 91 40 91 40 87 Z" fill="#8fe36b" stroke-width="2.4"/>
      ${hair('#7c7a6a')}
      <path d="M32 54 C32 46 42 42 53 42 C66 42 76 46 76 56 C76 64 68 68 54 68 C40 68 32 62 32 54 Z" fill="#c6cf78"/>
      <g stroke="none" fill="#8a9a4a"><circle cx="38" cy="60" r="2.2"/><circle cx="42" cy="64" r="1.4"/></g>
      <path d="M40 66 Q46 69 52 66" fill="none" stroke-width="2.6"/>
      <path d="M58 54 C68 49 80 54 92 69 C80 70 70 67 59 64 Z" fill="#e8dcc0" stroke-width="3.4"/>
      <path d="M70 56 C74 60 75 64 73 67" fill="none" stroke="#b8a888" stroke-width="2"/>
      <circle cx="49" cy="53" r="6" fill="#d8f27a" stroke-width="3"/><circle cx="64" cy="53" r="6" fill="#d8f27a" stroke-width="3"/>
      ${K.eye(49, 53, 2.6)}${K.eye(64, 53, 2.6)}
      <path d="M4 44 C14 46.5 24 48 33 48.6 A4.8 4.8 0 0 1 42.5 49.2 C52 49.6 62 49.4 72 48.8 A4.6 4.6 0 0 1 81 48 C88 47 94 45.6 98 44 C94 36 78 31 52 31 C28 31 10 36 4 44 Z" fill="#9a9a3a"/>
      <path d="M30 43 L8 44 M72 43 L94 43.5 M76 40 L84 39" fill="none" stroke="#5e5e22" stroke-width="2.4"/>
      <path d="M32 36 C34 26 38 18 44 12 L36 10 L30 15 L28 9 L18 12 C26 2 40 -1 52 2 C62 5 67 16 68 26 C69 31 70 34 70 36 Z" fill="#2a2236"/>
      <path d="M30 35 C44 39 60 39 72 35" fill="none" stroke="#8fe36b" stroke-width="5"/>
      <path d="M46 31 H56 V40 H46 Z" fill="#9a8a4a" stroke-width="2.4"/>
      <ellipse cx="57" cy="19" rx="3.6" ry="4.6" fill="#8fe36b" stroke-width="2.4"/>
      <path d="M58 6 L62 12 L58 16" fill="none" stroke="#5a5546" stroke-width="2"/>
      <path d="M29 25 C32 12 26 4 19 4" fill="none" stroke="#8fe36b" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="4 3.5"/>
      <g transform="translate(9 11) rotate(-25) scale(1.25)">
        <path d="M-6 2 C-7 -3 -5 -5 -3 -4.6 C-2 -8 2 -8 3 -4.6 C5 -5 7 -3 6 2 C5 6 -5 6 -6 2 Z" fill="#8fe36b" stroke-width="2.2" no-shade="1"/>
        <g fill="${K.INK}" stroke="none"><circle cx="-2.6" cy="-4" r="1.1"/><circle cx="2.6" cy="-4" r="1.1"/></g>
        <path d="M-3 1.5 Q0 3.5 3 1.5" fill="none" stroke-width="1.4"/></g>
      ${frog(20, 36, 1.05, '#6a8a30', '#c6cf78')}
      <g fill="#e8c84a" stroke-width="1.8"><circle cx="9.5" cy="38" r="2.3"/><circle cx="30.5" cy="38" r="2.3"/><circle cx="20" cy="30.5" r="1.8"/></g>`, { fit: 0.92 }),
    // a crooked staff with a bubbling flask of hex
    weapon: K.svg(`
      <path d="M50 96 C48 80 52 60 49 40" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M50 96 C48 80 52 60 49 40" fill="none" stroke="#6b4a35" stroke-width="4"/>
      <path d="M45 24 V16 H54 V24 C61 26 62 33 61 37 C59 42 55 44 50 44 C45 44 41 42 39 37 C38 33 39 26 45 24 Z" fill="#8fe36b"/>
      <path d="M44 16 H55" fill="none" stroke-width="4"/>
      <circle cx="46" cy="34" r="2.4" fill="#d8f27a" stroke="none"/>
      <g fill="#a6d65a" stroke-width="2"><circle cx="55" cy="9" r="2.6"/><circle cx="47" cy="5" r="1.8"/></g>`),
  },

  // Piper: the pied piper's half-and-half coat (red and gold), a dagged purple collar, a lean pointed hat swept back
  // with a long feather, pursed lips mid-tune and a note in the air.
  witch_piper: {
    body: K.svg(`
      <path d="${ROBE}" fill="#c8453a"/>
      <path d="M51 40 C68 40 80 48 80 62 L80 78 C80 88 70 91 51 91 Z" fill="#f2c14e"/>
      <path d="M51 66 V91" fill="none" stroke-width="3"/>
      ${hair('#8a8a96')}
      ${face('#b8d98a', '<circle cx="58" cy="64" r="2.6" fill="#7a2a3a" stroke-width="2.2"/>',
        '<g stroke="none" fill="#f08a9b" opacity=".55"><circle cx="40" cy="61" r="3.6"/><circle cx="72" cy="61" r="3"/></g>')}
      <path d="M28 66 L34 75 L40 67 L46 76 L52 68 L58 76 L64 67 L70 75 L76 66 C70 70 34 70 28 66 Z" fill="#3a2f4a" stroke-width="2.6"/>
      <path d="M36 34 C26 26 14 14 8 2 C20 6 32 16 40 30 Z" fill="#f2c14e" stroke-width="3"/>
      <path d="M38 31 C30 22 20 12 9 3" fill="none" stroke="#c8453a" stroke-width="2"/>
      <path d="M12 44 C28 49 76 49 92 44 C86 38 78 36 70 36 C68 26 64 16 56 10 C50 6 44 6 38 10 C32 14 28 16 22 16 C28 20 32 24 34 36 C24 36 16 39 12 44 Z" fill="#2a2236"/>
      <path d="M33 35 C46 39 58 39 70 35" fill="none" stroke="#c8453a" stroke-width="5"/>
      ${note(90, 16, '#f2c14e', 1.25)}
      ${note(8, 62, '#f2c14e', 1.1)}
      <path d="M15 76 C11 80 11 86 15 90 M9 79 C6 82 6 86 9 89" fill="none" stroke="#3a2f4a" stroke-width="2.6"/>`, { fit: 0.92 }),
    // a long wooden pipe with a red ribbon
    weapon: K.svg(`
      <path d="M45 94 V22 C45 16 42 12 40 8 H60 C58 12 55 16 55 22 V94 Z" fill="#c9a26b"/>
      <g fill="#1c1d22" stroke="none"><circle cx="50" cy="32" r="2.2"/><circle cx="50" cy="42" r="2.2"/><circle cx="50" cy="52" r="2.2"/><circle cx="50" cy="76" r="2.2"/></g>
      <path d="M50 66 L38 60 L38 72 Z M50 66 L62 60 L62 72 Z" fill="#c8453a" stroke-width="2.6"/>
      <path d="M48 68 L42 84 M52 68 L58 82" fill="none" stroke="#1c1d22" stroke-width="6"/>
      <path d="M48 68 L42 84 M52 68 L58 82" fill="none" stroke="#c8453a" stroke-width="2.6"/>`),
  },

  // Choir: the Piper made grand. The same half-and-half motley (crimson and gold) as a choir gown with a great white
  // ruff, a three-feather plume where the Piper had one, a hat tip curled into a clef scroll, mouth wide open in full
  // song, and the notes doubled into beamed pairs. Golden pan-pipes: many voices in one.
  witch_choir: {
    body: K.svg(`
      <path d="M20 64 C20 48 32 40 51 40 C70 40 82 48 82 64 L82 80 C82 88 70 91 51 91 C32 91 20 88 20 80 Z" fill="#9e2a3a"/>
      <path d="M51 40 C70 40 82 48 82 64 L82 80 C82 88 70 91 51 91 Z" fill="#d9a43a"/>
      <path d="M51 70 V91" fill="none" stroke-width="3"/>
      <path d="M40 72 V90 M62 72 V90" fill="none" stroke="#1c1d22" stroke-width="7"/>
      <path d="M40 72 V90" fill="none" stroke="#f2c14e" stroke-width="3.5"/>
      <path d="M62 72 V90" fill="none" stroke="#9e2a3a" stroke-width="3.5"/>
      ${hair('#8a8a96')}
      <path d="${K.fluff(51, 70, 31, 8, 12)}" fill="#f4f1e6" stroke-width="3"/>
      ${face('#b8d98a', '<ellipse cx="55" cy="63" rx="4.2" ry="4" fill="#7a2a3a" stroke-width="2.4"/>',
        '<g stroke="none" fill="#f08a9b" opacity=".55"><circle cx="40" cy="61" r="3.6"/></g>')}
      <g transform="rotate(-36 36 34) translate(36 34) scale(0.72) translate(-36 -34)"><path d="M36 34 C26 26 14 14 8 2 C20 6 32 16 40 30 Z" fill="#f4f1e6" stroke-width="4.2"/><path d="M38 31 C30 22 20 12 9 3" fill="none" stroke="#1c1d22" stroke-width="2.2" opacity=".35"/></g>
      <g transform="rotate(-16 36 34) translate(36 34) scale(0.85) translate(-36 -34)"><path d="M36 34 C26 26 14 14 8 2 C20 6 32 16 40 30 Z" fill="#c8453a" stroke-width="3.5"/><path d="M38 31 C30 22 20 12 9 3" fill="none" stroke="#1c1d22" stroke-width="1.9" opacity=".35"/></g>
      <g transform="rotate(4 36 34) translate(36 34) scale(0.95) translate(-36 -34)"><path d="M36 34 C26 26 14 14 8 2 C20 6 32 16 40 30 Z" fill="#f2c14e" stroke-width="3.2"/><path d="M38 31 C30 22 20 12 9 3" fill="none" stroke="#1c1d22" stroke-width="1.7" opacity=".35"/></g>
      <path d="M8 44 C26 49 76 49 94 44 C88 38 80 35 72 35 C68 24 62 14 54 8 C48 14 40 24 32 35 C22 35 14 38 8 44 Z" fill="#2a2236"/>
      <path d="M54 9 C53 1 62 -1 66 3 C70 8 64 13 60 9" fill="none" stroke="#1c1d22" stroke-width="7.5"/>
      <path d="M54 9 C53 1 62 -1 66 3 C70 8 64 13 60 9" fill="none" stroke="#f2c14e" stroke-width="3"/>
      <path d="M31 34 C44 38 60 38 72 34" fill="none" stroke="#f2c14e" stroke-width="5"/>
      <circle cx="51" cy="35" r="5" fill="#f2c14e" stroke-width="2.4"/>
      ${pair(68, 18, '#f2c14e', 0.8)}
      ${pair(4, 76, '#f2c14e', 0.9)}
      ${pair(87, 84, '#f2c14e', 0.8)}`, { fit: 0.92 }),
    // golden pan-pipes, the tallest pipe away from the face
    weapon: K.svg(`
      <path d="M64 66 V18 H70 V66 Z" fill="#f2c14e" stroke-width="3"/>
      <path d="M58 66 V24 H64 V66 Z" fill="#e2b03e" stroke-width="3"/>
      <path d="M52 66 V30 H58 V66 Z" fill="#f2c14e" stroke-width="3"/>
      <path d="M46 66 V36 H52 V66 Z" fill="#e2b03e" stroke-width="3"/>
      <path d="M40 66 V42 H46 V66 Z" fill="#f2c14e" stroke-width="3"/>
      <path d="M38 54 H72 V61 H38 Z" fill="#9e2a3a" stroke-width="3"/>`),
  },
    // ---- third steps (FO.flags.evo3) ----
  // Crone: the plague-witch grown old over her pot. A crooked patched hat, a dark shawl, one tooth, and a black
  // cauldron of green brew in front of her with two frogs already looking out of it.
  witch_crone: {
    body: K.svg(`
      <path d="M20 64 C20 48 32 40 50 40 C68 40 82 48 82 64 L84 90 H20 Z" fill="#3a2f46"/>
      ${hair('#b9b6a6')}
      ${face('#c6cf78', `<path d="M44 61 Q54 68 63 60 Z" fill="#3a1f1f" stroke-width="2.4"/><path d="M50 62 V65.5 H53.5 V62" fill="#fff6c9" stroke-width="1.4"/>`, `<g stroke="none" fill="#8a9a4a"><circle cx="38" cy="60" r="2.2"/><circle cx="71" cy="50" r="1.6"/></g>`)}
      <path d="M41 47 L53 50 M72 47 L61 50" fill="none" stroke-width="3"/>
      <path d="M8 44 C24 35 78 33 95 41 C80 49 24 51 8 44 Z" fill="#2a2238"/>
      <path d="M30 40 C34 22 44 8 62 1 C58 10 64 16 75 13 C70 22 70 32 72 40 C58 36 44 36 30 40 Z" fill="#2a2238"/>
      <path d="M31 35 C44 31 60 31 72 35 L72 41 C60 37 44 37 30 41 Z" fill="#6fae3a" stroke-width="2.6"/>
      <rect x="46" y="31" width="9" height="8" fill="#b7a34a" stroke-width="2.4"/>
      <path d="M52 14 L60 12 L61 20 L53 21 Z" fill="#4e2c4c" stroke-width="2"/>
      <path d="M12 72 H88 C90 88 76 96 50 96 C24 96 10 88 12 72 Z" fill="#24262c"/>
      <ellipse cx="50" cy="72" rx="36" ry="6" fill="#8fe36b"/>
      <path d="M10 68 C10 64 90 64 90 68 L90 72 C90 76 10 76 10 72 Z" fill="none" stroke-width="4"/>
      ${frog(34, 66, 0.55, '#5fae4a', '#cfe8a0')}${frog(64, 66, 0.55, '#5fae4a', '#cfe8a0')}
      <g fill="#8fe36b" stroke-width="2.2"><circle cx="50" cy="62" r="3"/><circle cx="82" cy="60" r="2.4"/><circle cx="18" cy="58" r="2.6"/><circle cx="88" cy="50" r="1.8"/></g>
      ${K.gloss(22, 82, 3, 6, -20, 0.3)}`, { fit: 0.93 }),
  },
  // Maestro: the choir has a conductor. A tailcoat, white shirt front and red bow tie under the witch's hat, wild
  // white hair, one hand out and a baton up in the other with the notes following it.
  witch_maestro: {
    body: K.svg(`
      ${K.line('M78 62 C88 54 92 46 93 36', '#24222c', 6)}
      ${K.line('M93 34 L84 5', '#f4f1e6', 2)}
      <circle cx="93" cy="35" r="4.5" fill="#c6cf78" stroke-width="2.6"/>
      ${K.line('M68 9 C74 2 86 1 93 8', '#f2c14e', 2.4)}
      <path d="${ROBE}" fill="#24222c"/>
      <path d="M41 64 L51 91 L61 64 C55 68 47 68 41 64 Z" fill="#ffffff" stroke-width="3"/>
      <path d="M51 68 L43 63 V73 Z M51 68 L59 63 V73 Z" fill="#c8453a" stroke-width="2.4"/>
      <g stroke="none" fill="#24222c"><circle cx="51" cy="78" r="1.4"/><circle cx="51" cy="84" r="1.4"/></g>
      <path d="M26 62 C16 54 16 44 24 40 C24 48 28 54 32 58 Z M78 60 C88 52 88 44 80 40 C80 48 78 54 74 58 Z" fill="#f4f1e6" stroke-width="2.6"/>
      ${face('#c6cf78', `<ellipse cx="55" cy="62" rx="4" ry="4.6" fill="#3a1f1f" stroke-width="2.4"/>`, `<g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="60" rx="4" ry="2.6"/><ellipse cx="72" cy="59" rx="3.4" ry="2.4"/></g>`)}
      <path d="M41 47 Q47 44 53 47 M61 47 Q67 44 73 47" fill="none" stroke-width="2.8"/>
      <path d="M10 43 C26 35 78 35 94 43 C78 49 26 49 10 43 Z" fill="#2a2238"/>
      <path d="M32 39 C36 22 46 8 58 3 C66 14 70 26 72 39 C58 35 46 35 32 39 Z" fill="#2a2238"/>
      <path d="M32 34 C44 30 60 30 72 34 L72 40 C60 36 44 36 31 40 Z" fill="#f2c14e" stroke-width="2.6"/>
      <circle cx="52" cy="35" r="3.6" fill="#c8453a" stroke-width="2"/>
      <circle cx="8" cy="64" r="4.5" fill="#c6cf78" stroke-width="2.6"/>
      ${K.line('M22 66 L12 65', '#24222c', 6)}
      ${[[12, 26, 0.9], [22, 12, 0.7], [90, 62, 0.8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 V-13 L8 -15 V-4" fill="none" stroke="#1c1d22" stroke-width="5"/><path d="M0 0 V-13 L8 -15 V-4" fill="none" stroke="#f2c14e" stroke-width="2.2"/><ellipse cx="-2.5" cy="0" rx="3.6" ry="2.8" fill="#f2c14e" stroke-width="1.8"/><ellipse cx="5.5" cy="-4" rx="3.6" ry="2.8" fill="#f2c14e" stroke-width="1.8"/></g>`).join('')}`, { fit: 0.93 }),
  },
    // ---- /third steps ----
  };
});
})();
