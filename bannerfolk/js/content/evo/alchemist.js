/* Bannerfolk · evolution drawings: the Alchemist tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => ({
  // Firebrand: the alchemist turned welder. His white hair has gone up as one swept-back flame pompadour (a singed
  // cream band left at the temples), a stiff upturned collar, and a full-length leather welding bib over a brick coat.
  alch_firebrand: {
    body: K.svg(`
      <path d="M24 60 L12 52 L15 76 L24 78 Z" fill="#3a2a22"/>
      <path d="M78 60 L89 53 L87 76 L78 78 Z" fill="#3a2a22"/>
      <path d="M22 60 C22 44 34 36 52 36 C70 36 80 44 80 60 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="${K.SKIN}"/>
      <path d="M22 66 C34 74 68 74 80 66 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#a3402c"/>
      <path d="M33 70 H71 L73 91 H31 Z" fill="#6e4528" stroke-width="3.4"/>
      <g stroke="none" fill="#e0b070"><circle cx="37.5" cy="74" r="2"/><circle cx="66.5" cy="74" r="2"/></g>
      <path d="M52 89 C46 87 46 81 49 77 C49 80 52 81 53 78 C58 81 58 87 52 89 Z" fill="#ffa53a" stroke-width="2.2"/>
      ${K.dome(22)}
      <path d="M25 48 C20 42 14 36 5 31 C13 29 20 30 25 31 C22 24 19 18 14 11 C23 12 31 16 36 21 C36 14 37 9 40 3 C45 9 49 14 51 19 C53 11 57 5 63 1 C75 5 84 15 83 28 C83 35 81 39 78 43 C72 32 60 30 51 32 C40 32 30 38 25 48 Z" fill="#f08a2c"/>
      <path d="M42 33 C40 28 41 23 44 19 C46 23 48 25 51 24 C53 20 57 15 63 12 C69 17 72 24 71 31 C70 33 69 34 69 35 C63 31 56 31 51 32 C48 32 45 32 42 33 Z" fill="#ffd23f" stroke-width="2.6"/>
      <path d="M25 49 C23 42 27 36 33 34 C32 39 30 44 29 49 Z" fill="#f3e6c8" stroke-width="2.4"/>
      <path d="M77 46 C78 42 78 39 77 36 C74 38 74 42 75 46 Z" fill="#f3e6c8" stroke-width="2.2"/>
      <path d="M26 52 H38" fill="none" stroke="#3a2a22" stroke-width="5"/>
      <g fill="rgba(255,170,60,.55)" stroke-width="3.4"><circle cx="46" cy="53" r="8.5"/><circle cx="67" cy="53" r="8.5"/></g>
      <path d="M54.5 53 H58.5" fill="none" stroke-width="3"/>
      ${K.eyes(46, 54, 21, 3)}
      <path d="M36 63 L39 67 M40 63 L43 67" fill="none" stroke="#3a2a22" stroke-width="2" opacity=".75"/>
      <path d="M49 63 Q58 73 67 63 Z" fill="#ffffff" stroke-width="2.6"/>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M44 24 H56 V40 L68 62 C72 72 66 80 50 80 C34 80 28 72 32 62 L44 40 Z" fill="#ffe7c2"/>
      <path d="M36 58 H64 L68 64 C72 72 66 80 50 80 C34 80 28 72 32 64 Z" fill="#f07a24" stroke-width="3"/>
      <g stroke="none" fill="#ffd04a"><circle cx="44" cy="68" r="2.4"/><circle cx="55" cy="64" r="1.8"/></g>
      <path d="M50 27 C38 26 36 14 43 5 C44 11 47 12 48 9 C48 5 51 2 56 1 C54 7 58 9 60 12 C64 18 62 26 50 27 Z" fill="#ff8c2a"/>
      <path d="M50 25 C45 24 44 19 47 15 C48 17 50 17 51 14 C55 17 56 23 50 25 Z" fill="#ffe066" stroke-width="2"/>
      <path d="M45 30 L44 23 L56 23 L55 30" fill="#e8d6b0" stroke-width="3"/>
      <path d="M40 31 H60" fill="none" stroke-width="5"/>`),
  },

  // Napalm: a fire-suit of soot black, hair gone entirely to flame, a fuel tank on the back and sticky burning
  // drips down the front. The goggles and grin are still his.
  alch_napalm: {
    body: K.svg(`
      <rect x="4" y="36" width="22" height="50" rx="10" fill="#d4572e"/>
      <path d="M5 50 H25 M5 74 H25" fill="none" stroke-width="3"/>
      <rect x="10" y="29" width="10" height="9" rx="2" fill="#9aa0aa" stroke-width="3"/>
      <path d="M15 70 C10 68 10 61 14 57 C14 61 16 61 17 59 C21 62 21 68 15 70 Z" fill="#ffd23f" stroke-width="2"/>
      <path d="M26 46 C16 34 16 20 24 12 C25 20 29 23 33 21 C31 11 38 2 47 0 C45 8 49 13 53 11 C55 5 62 1 70 3 C66 9 68 15 72 17 C76 13 82 12 88 14 C84 22 86 32 80 44 C66 34 40 34 26 46 Z" fill="#f07a24"/>
      <path d="M32 40 C27 32 28 24 32 20 C33 25 36 27 39 25 C38 18 42 11 48 8 C48 14 51 17 54 15 C56 11 61 8 66 9 C64 14 66 18 69 19 C72 17 76 16 80 18 C78 26 78 32 76 40 C64 34 44 34 32 40 Z" fill="#ffd23f" stroke-width="3"/>
      <path d="M18 62 C18 42 32 32 52 32 C72 32 86 42 86 62 L86 78 C86 88 74 92 52 92 C30 92 18 88 18 78 Z" fill="#4a4650"/>
      <path d="M34 54 C34 44 44 39 58 39 C72 39 80 44 80 54 C80 66 70 72 58 72 C46 72 34 66 34 54 Z" fill="${K.SKIN}" stroke-width="3.4"/>
      <path d="M30 51 H38" fill="none" stroke="#2c2a30" stroke-width="5"/>
      <g fill="rgba(255,170,60,.55)" stroke-width="3.6"><circle cx="47" cy="51" r="8.8"/><circle cx="68" cy="51" r="8.8"/></g>
      <path d="M55.8 51 H59.2" fill="none" stroke-width="3"/>
      ${K.eyes(47, 52, 21, 3)}
      <path d="M50 61 Q59 71 68 61 Z" fill="#ffffff" stroke-width="2.6"/>
      ${K.line('M15 31 C27 26 31 42 30 56 C29 70 38 80 52 82', '#8a5a36', 4.5)}
      <path d="M30 46 l-3.4 2 M30.6 56 l-4 0 M32 66 l-3.6 -1.6 M38 75 l-2.6 -2.8" fill="none" stroke-width="2"/>
      <path d="M50 78 L60 77 L61 87 L51 86 Z" fill="#d8a33a" stroke-width="2.6"/>
      <path d="M74 75 C70 81 69 86 74 88 C79 88 79 82 74 75 Z" fill="#6fb6ff" stroke-width="2.4"/>
      <path d="M74 78 C71 74 72 70 74 67 C75 70 77 70 77 68 C79 71 78 76 74 78 Z" fill="#ff8a2a" stroke-width="2"/>
      <g stroke="none" fill="#ffb33a"><circle cx="92" cy="40" r="1.8"/><circle cx="91" cy="58" r="2"/></g>`, { fit: 0.93 }),
    weapon: K.svg(`<g transform="translate(50 62) scale(0.84) translate(-50 -62)">
      <path d="M43 26 H57 V42 H43 Z" fill="#b8682e"/>
      <path d="M64 46 C80 42 82 60 68 64" fill="none" stroke="#1c1d22" stroke-width="9"/>
      <path d="M64 46 C80 42 82 60 68 64" fill="none" stroke="#b8682e" stroke-width="4"/>
      <path d="M34 46 C29 52 28 62 30 70 C32 80 40 85 50 85 C60 85 68 80 70 70 C72 62 71 52 66 46 C62 41 56 39 50 39 C44 39 38 41 34 46 Z" fill="#c9783a"/>
      <path d="M31 58 C42 62 58 62 69 58" fill="none" stroke="#7a3f1e" stroke-width="3"/>
      <path d="M42 30 C38 38 38 50 40 56 C42 60 45 58 44 52 C44 46 46 40 48 34 C50 42 50 48 53 48 C56 48 55 40 56 32 Z" fill="#ff8a2a" stroke-width="2.4"/>
      <path d="M50 31 C36 30 33 16 41 6 C42 12 46 13 47 9 C47 4 51 1 57 0 C55 7 60 10 62 13 C67 20 64 30 50 31 Z" fill="#ff7a1f"/>
      <path d="M50 28 C44 27 43 21 46 16 C47 18 50 18 51 14 C56 18 57 26 50 28 Z" fill="#ffe066" stroke-width="2"/>
      <path d="M40 28 H60" fill="none" stroke-width="5"/></g>`),
  },

  // Acid-thrower: same teal blood, now in a lime rubber coat and a black rubber apron the acid has eaten through.
  // The hair is frazzled back into spikes with a green streak, the goggles green and rubber-rimmed.
  alch_acid: {
    body: K.svg(`
      ${K.person(K.SKIN, '#7fa82e')}
      <path d="M32 70 C42 75 62 75 72 70 L70 91 L34 91 Z" fill="#3b3f46" stroke-width="3"/>
      <g fill="#7fa82e" stroke-width="2.2"><path d="M42 80 C40 77 44 75 46 77 C49 76 50 80 47 82 C45 84 42 83 42 80 Z"/><path d="M58 85 C57 82 60 81 62 83 C64 83 64 86 62 87 C60 88 58 87 58 85 Z"/></g>
      <path d="M64 74 V82 C64 84 66 84 66 82 V74" fill="#c8f04a" stroke-width="2"/>
      <path d="M43 90 C43 93 44 95.5 45.5 95.5 C47 95.5 48 93 48 90 Z" fill="#c8f04a" stroke-width="2"/>
      ${K.dome(22)}
      <path d="M26 46 C18 42 10 42 3 42 C10 37 16 34 21 32 C14 26 10 20 8 12 C17 16 24 19 29 23 C29 14 33 7 39 2 C41 10 45 14 50 16 C56 9 64 7 73 9 C69 13 68 17 70 20 C77 19 84 26 80 36 L78 42 C72 32 60 30 51 32 C40 32 32 38 26 46 Z" fill="#ecefdc"/>
      <path d="M22 32 C16 27 12 21 10 15 M31 23 C31 16 34 10 38 6" fill="none" stroke="#9ed13a" stroke-width="3.4"/>
      <path d="M27 52 H38" fill="none" stroke="#2a2d33" stroke-width="5"/>
      <g fill="rgba(160,240,90,.5)" stroke-width="4.2"><circle cx="46" cy="53" r="8.3"/><circle cx="67" cy="53" r="8.3"/></g>
      <path d="M54.5 53 H58.5" fill="none" stroke-width="3"/>
      ${K.eyes(46, 54, 21, 3)}
      <path d="M48 64 Q58 73 68 64 Z" fill="#ffffff" stroke-width="2.6"/>
      <path d="M53 65.5 V69 M58 66 V70 M63 65.5 V69" fill="none" stroke-width="1.6"/>
      <g fill="none" stroke="#8fd14f" stroke-width="2.4"><path d="M86 34 C82 30 88 26 84 22"/><path d="M90 50 C87 47 91 44 88 41"/></g>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M44 16 H56 V30 C64 34 68 42 68 52 V72 C68 78 64 81 50 81 C36 81 32 78 32 72 V52 C32 42 36 34 44 30 Z" fill="#f4faea"/>
      <path d="M32 50 H68 V72 C68 78 64 81 50 81 C36 81 32 78 32 72 Z" fill="#a9e04f" stroke-width="3"/>
      <g stroke="none" fill="#d8ff8a"><circle cx="42" cy="66" r="2.6"/><circle cx="56" cy="58" r="2"/><circle cx="50" cy="72" r="1.6"/></g>
      <path d="M57 26 C60 30 61 36 60 40 C59 43 56 43 56 40 Z" fill="#8fd14f" stroke-width="2.2"/>
      <path d="M41 16 C36 10 42 3 48 6 C52 1 60 4 59 10 C62 12 61 17 57 17 L43 17 C41 17 40 16 41 16 Z" fill="#a9e04f" stroke-width="3"/>
      <g stroke="none" fill="#ffffff" opacity=".6"><circle cx="46" cy="10" r="1.8"/></g>
      <path d="M40 17 H60" fill="none" stroke-width="5"/>`),
  },

  // Gas-cloud: the hood is up and the face is a black rubber gas mask (the same round lenses), a lime filter for a
  // snout, white tufts escaping, and a lilac cloud billowing round him.
  alch_gas: {
    body: K.svg(`
      <path d="${K.fluff(50, 64, 46, 26, 12)}" fill="#bba3dc" stroke-width="3.4"/>
      <path d="${K.HOOD}" fill="#4f8a74"/>
      <path d="M22 70 C36 76 66 76 80 70 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#3f6a5a" stroke-width="3"/>
      <path d="M36 50 C36 39 46 35 58 35 C72 35 82 39 82 50 L82 58 C82 68 72 74 58 74 C46 74 36 68 36 58 Z" fill="#3b3f46"/>
      <path d="${K.fluff(59, 35, 20, 4.5, 8)}" fill="#f0eee6" stroke-width="2.8"/>
      <g fill="none" stroke-width="8.6"><circle cx="49" cy="51" r="8.4"/><circle cx="70" cy="51" r="8.4"/></g>
      <g fill="rgba(190,255,110,.6)" stroke="#a9cf3a" stroke-width="3.2"><circle cx="49" cy="51" r="8.4"/><circle cx="70" cy="51" r="8.4"/></g>
      ${K.eyes(49, 52, 21, 3)}
      <g transform="rotate(-20 62 76)">
        <rect x="52" y="68" width="20" height="15" rx="5" fill="#a9cf3a"/>
        <path d="M57 69 V82 M62 69 V82 M67 69 V82" fill="none" stroke-width="2"/>
      </g>
      <path d="${K.fluff(30, 86, 18, 6, 6)}" fill="#bba3dc" stroke-width="3"/>
      <path d="${K.fluff(82, 84, 12, 6, 5)}" fill="#bba3dc" stroke-width="3"/>
      <path d="${K.fluff(85, 39, 7, 5.5, 5)}" fill="#bba3dc" stroke-width="2.6"/>
      <g fill="#c9e06a" stroke-width="2.4"><circle cx="12" cy="38" r="4"/><circle cx="20" cy="24" r="2.6"/><circle cx="94" cy="50" r="2.6"/></g>`, { fit: 0.93 }),
    weapon: K.svg(`
      <path d="M45 26 H55 V44 H45 Z" fill="#e6f0f0"/>
      <circle cx="50" cy="62" r="19" fill="#e6f0f0"/>
      <path d="M31.4 58 H68.6 A19 19 0 1 1 31.4 58 Z" fill="#8a64c0" stroke-width="3"/>
      <g stroke="none" fill="#c9e06a"><circle cx="43" cy="68" r="2.6"/><circle cx="56" cy="64" r="2"/></g>
      <path d="M43 26 H57" fill="none" stroke-width="5"/>
      <path d="${K.fluff(50, 14, 14, 9, 7)}" fill="#bba3dc" stroke-width="3"/>
      <circle cx="62" cy="6" r="3.4" fill="#c9e06a" stroke-width="2.4"/>`),
  },
    // ---- third steps (FO.flags.evo3) ----
  // Firestorm: napalm was not enough. A silvered heat suit instead of the soot-black one, his hair a twisting
  // column of flame, and the fire now turning round him in a ring. Same goggles, same grin.
  alch_firestorm: {
    body: K.svg(`
      <path d="M12 90 C0 78 2 60 10 50 C10 58 14 62 18 60 C14 50 18 40 24 36 C24 46 28 52 30 58 Z" fill="#ff8a2a"/>
      <path d="M90 90 C102 78 100 60 92 50 C92 58 88 62 84 60 C88 50 84 40 78 36 C78 46 74 52 72 58 Z" fill="#ff8a2a"/>
      <path d="M14 82 C8 76 8 68 12 62 C14 68 18 70 20 66 Z M88 82 C94 76 94 68 90 62 C88 68 84 70 82 66 Z" fill="#ffd23f" stroke-width="2.4"/>
      <path d="M30 42 C20 30 28 18 38 13 C36 21 42 24 46 20 C42 10 50 2 60 0 C56 8 62 13 66 10 C73 16 71 25 66 29 C73 28 80 33 82 42 C66 33 44 33 30 42 Z" fill="#f0621a"/>
      <path d="M38 38 C34 30 38 24 43 21 C43 26 47 28 50 24 C50 17 54 12 59 10 C57 16 61 20 64 19 C67 24 66 30 62 33 C66 33 70 35 72 38 C62 33 48 33 38 38 Z" fill="#ffd23f" stroke-width="2.4"/>
      <path d="M18 62 C18 42 32 32 52 32 C72 32 86 42 86 62 L86 78 C86 88 74 92 52 92 C30 92 18 88 18 78 Z" fill="#c9ced8"/>
      <path d="M52 73 V91 M30 80 C40 84 64 84 74 80" fill="none" stroke="#8d93a3" stroke-width="2.4"/>
      <path d="M34 54 C34 44 44 39 58 39 C72 39 80 44 80 54 C80 66 70 72 58 72 C46 72 34 66 34 54 Z" fill="${K.SKIN}" stroke-width="3.4"/>
      <path d="M30 51 H38" fill="none" stroke="#2c2a30" stroke-width="5"/>
      <g fill="rgba(255,170,60,.55)" stroke-width="3.6"><circle cx="47" cy="51" r="8.8"/><circle cx="68" cy="51" r="8.8"/></g>
      <path d="M55.8 51 H59.2" fill="none" stroke-width="3"/>
      ${K.eyes(47, 52, 21, 3)}
      <path d="M50 61 Q59 71 68 61 Z" fill="#ffffff" stroke-width="2.6"/>
      ${K.line('M6 80 C24 70 40 88 56 80 C70 73 84 82 96 74', '#ff8a2a', 4)}
      <path d="M6 80 C24 70 40 88 56 80 C70 73 84 82 96 74" fill="none" stroke="#ffd23f" stroke-width="1.6"/>
      ${K.gloss(28, 46, 4, 9, -30, 0.5)}
      <g stroke="none" fill="#ffb33a"><circle cx="8" cy="30" r="2"/><circle cx="94" cy="26" r="1.8"/><circle cx="20" cy="12" r="1.6"/><circle cx="84" cy="10" r="2"/></g>`, { fit: 0.93 }),
  },
  // Plague doctor: the gas mask has grown a beak. A wide black hat with a lime band and a sprig of lavender, the
  // same round green lenses over a long bone-white beak, a dark coat, and his lilac cloud behind him.
  alch_doctor: {
    body: K.svg(`
      <path d="${K.fluff(50, 66, 46, 24, 12)}" fill="#bba3dc" stroke-width="3.4"/>
      <path d="M22 62 C22 46 34 38 51 38 C68 38 80 46 80 62 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="#2f3a36"/>
      <path d="M22 68 C36 76 66 76 80 68 L80 76 C66 84 36 84 22 76 Z" fill="#4f8a74" stroke-width="3"/>
      <circle cx="51" cy="84" r="3" fill="#a9cf3a" stroke-width="2"/>
      <path d="M30 52 C30 38 40 30 54 30 C68 30 78 38 78 52 C78 62 68 68 54 68 C40 68 30 62 30 52 Z" fill="#3b3f46"/>
      <path d="M52 50 C66 49 88 58 99 72 C84 72 66 70 52 65 Z" fill="#e8dcc0"/>
      <path d="M58 58 C70 60 82 64 92 70" fill="none" stroke="#b8a888" stroke-width="2"/>
      <ellipse cx="80" cy="63" rx="2.4" ry="1.4" fill="#1c1d22" stroke="none"/>
      <g fill="none" stroke-width="8"><circle cx="42" cy="47" r="7.6"/><circle cx="61" cy="45" r="7.6"/></g>
      <g fill="rgba(190,255,110,.6)" stroke="#a9cf3a" stroke-width="3"><circle cx="42" cy="47" r="7.6"/><circle cx="61" cy="45" r="7.6"/></g>
      ${K.eyes(42, 48, 19, 3)}
      <ellipse cx="52" cy="30" rx="35" ry="6.5" fill="#24262c"/>
      <path d="M35 30 C35 10 69 10 69 30 Z" fill="#24262c"/>
      <path d="M35.5 25 C44 29 60 29 68.5 25 L69 30 C60 34 44 34 35 30 Z" fill="#a9cf3a" stroke-width="2.4"/>
      ${K.line('M66 27 C72 20 74 14 74 8', '#5f8a3a', 2)}
      <g fill="#9a7fd0" stroke-width="1.6"><circle cx="74" cy="8" r="2.4"/><circle cx="71" cy="13" r="2.2"/><circle cx="76" cy="14" r="2.2"/><circle cx="70" cy="19" r="2"/></g>
      <path d="${K.fluff(22, 88, 14, 5, 6)}" fill="#bba3dc" stroke-width="3"/>
      <g fill="#c9e06a" stroke-width="2.4"><circle cx="10" cy="40" r="3.6"/><circle cx="92" cy="44" r="2.6"/></g>
      ${K.gloss(44, 16, 5, 2.4, -20, 0.3)}`, { fit: 0.93 }),
  },
    // ---- /third steps ----
}));
})();
