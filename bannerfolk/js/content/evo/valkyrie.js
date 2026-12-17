/* Bannerfolk · evolution drawings: the Valkyrie's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees) */
(function () {
'use strict';
FO.addArt(K => {
  // the parts the family keeps: a round armoured body with a skirt, a face under a winged helm, two braids
  const torso = (armour, skirt) => `
      <path d="M22 62 C22 46 34 38 51 38 C68 38 80 46 80 62 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="${armour}"/>
      <path d="M22 70 C36 76 66 76 80 70 L80 78 C80 88 70 91 51 91 C32 91 22 88 22 78 Z" fill="${skirt}"/>`;
  const face = `<path d="M34 52 C34 44 44 40 54 40 C66 40 74 44 74 54 C74 62 66 66 54 66 C42 66 34 60 34 52 Z" fill="${K.SKIN}"/>`;
  const helm = c => `<path d="M28 46 C26 30 38 20 52 20 C66 20 78 28 78 44 C70 38 60 36 52 36 C42 36 34 40 28 46 Z" fill="${c}"/>`;
  const braids = c => `<path d="M30 56 C24 64 24 74 28 82 M76 54 C82 62 82 72 78 80" fill="none" stroke="${c}" stroke-width="5"/>`;
  const wingL = (c, rib) => `<path d="M30 50 C14 46 4 30 2 12 C12 18 20 20 26 20 C24 14 26 8 28 4 C38 14 44 30 42 46 Z" fill="${c}"/>
      <path d="M8 20 C14 30 24 38 34 42 M18 18 C24 26 32 32 40 36" fill="none" stroke="${rib}" stroke-width="2.5"/>`;
  const wingR = c => `<path d="M72 50 C86 46 94 32 96 16 C88 20 82 20 78 20 C80 14 78 10 76 6 C68 16 62 30 62 46 Z" fill="${c}"/>`;
  const spear = (shaft, head) => K.svg(`
      <path d="M50 98 V14" fill="none" stroke="#1c1d22" stroke-width="8"/>
      <path d="M50 98 V14" fill="none" stroke="${shaft}" stroke-width="4"/>
      <path d="M42 22 C42 10 48 5 50 0 C52 5 58 10 58 22 L50 32 Z" fill="${head}" stroke-width="3"/>`);
  return {
    // Shield-maiden: the same silver and blue, but most of her is behind a round shield now: blue boards, a gold rim
    // and boss. Wings folded smaller, and a steady look over the top.
    valk_maiden: {
      body: K.svg(`
        <path d="M30 48 C18 44 10 32 8 18 C16 22 22 24 28 24 C30 32 34 40 38 46 Z" fill="#f4f1e6"/>
        <path d="M72 48 C82 44 90 34 92 20 C86 24 80 24 76 24 C74 32 70 40 66 46 Z" fill="#f4f1e6"/>
        ${torso('#c9ced8', '#3f6fb8')}
        ${face}
        ${helm('#c9ced8')}
        <path d="M52 20 V36" fill="none" stroke="#8d93a3" stroke-width="2.5"/>
        <path d="M32 32 C24 28 20 20 22 12 C28 18 32 22 38 26 Z M72 30 C80 26 84 18 82 10 C76 16 72 20 66 24 Z" fill="#f4f1e6" stroke-width="2.5"/>
        ${K.eyes(49, 51, 15, 3.4)}
        <path d="M40 45 L48 47 M68 45 L60 47" fill="none" stroke-width="2.4"/>
        <circle cx="62" cy="72" r="21" fill="#3f6fb8" stroke-width="3.4"/>
        <circle cx="62" cy="72" r="21" fill="none" stroke="#f2c14e" stroke-width="2.4"/>
        <path d="M62 52 V92 M42 72 H82" fill="none" stroke="#2a4f8a" stroke-width="2.4"/>
        <circle cx="62" cy="72" r="6" fill="#f2c14e" stroke-width="2.8"/>
        ${K.gloss(52, 62, 6, 3, -40, 0.4)}`, { fit: 0.93 }),
    },
    // Chooser: she has put the shield down to have a hand free. Wings spread wide with gold at the tips, a white cloak,
    // and held up in the open hand the small gold light she takes from the fallen and gives back.
    valk_chooser: {
      body: K.svg(`
        ${wingL('#f4f1e6', '#c9c1b2')}
        ${wingR('#f4f1e6')}
        <path d="M2 12 C8 16 12 18 16 18 L10 28 Z M28 4 C30 10 30 14 28 20 L36 16 Z M96 16 C90 20 86 20 82 20 L88 30 Z" fill="#f2c14e" stroke-width="2.4"/>
        <path d="M18 66 C18 50 26 42 36 40 L34 88 C24 88 18 80 18 66 Z" fill="#f4f6fb" stroke-width="3"/>
        ${torso('#c9ced8', '#3f6fb8')}
        ${face}
        ${helm('#c9ced8')}
        <path d="M52 20 V36" fill="none" stroke="#f2c14e" stroke-width="3"/>
        <path d="M30 34 C20 30 16 20 18 12 C24 18 30 22 36 26 Z M74 32 C84 28 88 18 86 10 C80 16 74 20 68 24 Z" fill="#f4f1e6" stroke-width="2.5"/>
        ${braids('#f2c14e')}
        ${K.eyes(49, 52, 15, 3.4)}
        ${K.smile(52, 58, 11)}
        <path d="M74 70 C82 66 88 60 90 54" fill="none" stroke-width="8" stroke-linecap="round"/>
        <path d="M74 70 C82 66 88 60 90 54" fill="none" stroke="${K.SKIN}" stroke-width="4.4" stroke-linecap="round"/>
        <circle cx="91" cy="44" r="7" fill="#ffe680" stroke="#f2c14e" stroke-width="2.4" no-shade="1"/>
        <circle cx="89.5" cy="42.5" r="2.4" fill="#ffffff" stroke="none"/>
        <path d="M91 32 V28 M101 44 H98 M84 36 L81 33 M98 37 L100 35" fill="none" stroke="#f2c14e" stroke-width="2.2" stroke-linecap="round"/>`, { fit: 0.92 }),
    },
    // Hall-queen: gold where there was silver. Gold wings, gold mail, a red cloak, tall wings on a helm that is half
    // a crown, and the look of someone counting her own.
    valk_queen: {
      body: K.svg(`
        ${wingL('#f6d66a', '#c9951a')}
        ${wingR('#f6d66a')}
        <path d="M16 68 C16 50 26 42 36 40 L32 90 C22 90 16 82 16 68 Z M86 68 C86 50 76 42 66 40 L70 90 C80 90 86 82 86 68 Z" fill="#c8102e" stroke-width="3"/>
        ${torso('#f2c230', '#8a1c2c')}
        <path d="M30 66 q5 4 10 0 M44 68 q5 4 10 0 M58 68 q5 4 10 0" fill="none" stroke="#c9951a" stroke-width="1.8"/>
        ${face}
        ${helm('#f2c230')}
        <path d="M40 24 L42 10 L48 20 L52 6 L56 20 L62 10 L64 24 Z" fill="#fff0a8" stroke-width="2.6"/>
        <circle cx="52" cy="26" r="3" fill="#e0344a" stroke-width="1.8"/>
        <path d="M30 34 C18 30 12 16 16 4 C24 14 30 20 38 26 Z M74 32 C86 28 92 14 88 2 C80 12 74 18 66 24 Z" fill="#fff8dc" stroke-width="2.5"/>
        ${braids('#fff0a8')}
        ${K.eyes(49, 52, 15, 3.4)}
        <path d="M40 46 L48 47.5 M68 46 L60 47.5" fill="none" stroke-width="2.4"/>
        ${K.smile(52, 59, 9)}
        ${K.gloss(36, 46, 6, 3, -40, 0.5)}`, { fit: 0.92 }),
    },
    // Spear-diver: built to come down fast. Both wings swept straight back, dark blue plate, a helm with the visor
    // down to a slit, and the braid out behind her like a streamer.
    valk_diver: {
      body: K.svg(`
        <path d="M34 52 C20 56 8 52 0 40 C10 42 18 40 24 36 C16 34 10 30 6 24 C20 26 32 34 42 44 Z" fill="#f4f1e6"/>
        <path d="M6 40 C16 46 26 48 36 48 M12 28 C20 34 30 40 40 44" fill="none" stroke="#c9c1b2" stroke-width="2.4"/>
        <path d="M30 60 C18 66 8 66 0 58 C10 58 18 54 26 50 Z" fill="#dcd8cc"/>
        <path d="M26 56 C16 62 6 74 2 86" fill="none" stroke-width="8" stroke-linecap="round"/>
        <path d="M26 56 C16 62 6 74 2 86" fill="none" stroke="#f2c14e" stroke-width="4.4" stroke-linecap="round"/>
        ${torso('#4a5f8a', '#2a3a5e')}
        <path d="M28 46 C26 30 38 20 52 20 C66 20 78 28 78 46 C78 58 68 66 54 66 C40 66 30 58 28 46 Z" fill="#4a5f8a"/>
        <path d="M40 46 C48 42 64 42 76 46 L76 52 C64 48 48 48 40 52 Z" fill="#1c1d22" stroke-width="2.4"/>
        <g stroke="none" fill="#9fd8ff"><circle cx="54" cy="47.6" r="1.8"/><circle cx="66" cy="47.6" r="1.8"/></g>
        ${K.lid(54, 47.6, 3, 2.6, '#1c1d22')}${K.lid(66, 47.6, 3, 2.6, '#1c1d22')}
        <path d="M52 20 C60 22 72 30 78 40" fill="none" stroke="#f2c14e" stroke-width="3"/>
        <path d="M34 30 C22 28 12 20 10 10 C20 14 30 18 40 24 Z" fill="#f4f1e6" stroke-width="2.5"/>
        <path d="M60 56 V62 M66 56 V62 M72 54 V60" fill="none" stroke="#1c1d22" stroke-width="2"/>
        ${K.gloss(40, 30, 7, 3, -35, 0.4)}`, { fit: 0.95 }),
    },
    // Reaver: she has been at this a while. Dark steel and a red skirt, spikes at the shoulders, the wings ragged and
    // black at the tips, a red stripe painted across the eyes and a scowl under it.
    valk_reaver: {
      body: K.svg(`
        <path d="M30 50 C14 46 4 30 2 12 L10 20 L12 12 L20 22 L22 12 L28 22 C36 28 42 38 42 46 Z" fill="#dcd8cc"/>
        <path d="M2 12 L10 20 L8 26 Z M12 12 L20 22 L16 28 Z M22 12 L28 22 L24 28 Z" fill="#2b2a30" stroke-width="2.2"/>
        <path d="M72 50 C86 46 94 32 96 16 L88 22 L86 14 L80 24 C70 30 64 38 62 46 Z" fill="#dcd8cc"/>
        <path d="M96 16 L88 22 L90 28 Z M86 14 L80 24 L84 30 Z" fill="#2b2a30" stroke-width="2.2"/>
        ${torso('#6e7484', '#a82020')}
        <path d="M22 54 L12 44 L26 46 Z M80 54 L90 44 L76 46 Z" fill="#3a3d48" stroke-width="2.6"/>
        ${face}
        <path d="M34 48 C44 44 64 44 74 48 L74 54 C64 50 44 50 34 54 Z" fill="#c8102e" stroke-width="2"/>
        ${helm('#6e7484')}
        <path d="M52 20 V36" fill="none" stroke="#3a3d48" stroke-width="3"/>
        <path d="M30 34 C20 30 16 20 18 12 C24 18 30 22 36 26 Z M74 32 C84 28 88 18 86 10 C80 16 74 20 68 24 Z" fill="#2b2a30" stroke-width="2.5"/>
        ${braids('#c9923a')}
        ${K.eyes(49, 51, 15, 3.2)}
        <path d="M40 44 L50 48 M68 44 L58 48" fill="none" stroke-width="3"/>
        <path d="M46 61 C50 58 56 58 60 61" fill="none" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M64 56 L70 62" fill="none" stroke="#8a1c1c" stroke-width="2"/>`, { fit: 0.93 }),
    },
    // Sun-spear: she burns. A disc of light and its rays behind her, white and gold armour, wings gone the colour of
    // flame at the edges, eyes lit, and the spear made of the same light.
    valk_sun: {
      body: K.svg(`
        <path d="M52 2 L56 14 L66 4 L66 17 L80 10 L76 22 L92 22 L82 32 L96 40 L84 44" fill="#ffd84a" stroke-width="2.6"/>
        <path d="M52 2 L48 14 L38 4 L38 17 L24 10 L28 22 L12 22 L22 32 L8 40 L20 44" fill="#ffd84a" stroke-width="2.6"/>
        <circle cx="52" cy="36" r="27" fill="#fff0a8" stroke="#f2c230" stroke-width="2.6" no-shade="1"/>
        <path d="M30 54 C14 54 4 44 0 28 C8 34 14 36 20 36 C18 44 24 50 32 52 Z" fill="#ffb02e"/>
        <path d="M74 54 C88 54 96 44 100 28 C92 34 86 36 82 36 C84 44 78 50 72 52 Z" fill="#ffb02e"/>
        <path d="M6 34 C12 42 20 48 28 52 M94 34 C88 42 82 48 76 52" fill="none" stroke="#e8452c" stroke-width="2.4"/>
        ${torso('#f8f4e6', '#f2c230')}
        ${face}
        ${helm('#f8f4e6')}
        <path d="M52 20 V36" fill="none" stroke="#f2c230" stroke-width="3"/>
        <path d="M30 34 C20 30 16 20 18 12 C24 18 30 22 36 26 Z M74 32 C84 28 88 18 86 10 C80 16 74 20 68 24 Z" fill="#ffd84a" stroke-width="2.5"/>
        ${braids('#ffd84a')}
        <ellipse cx="45" cy="52" rx="3.8" ry="4.2" fill="#fff6c2" stroke="#f2c230" stroke-width="2"/><ellipse cx="60" cy="52" rx="3.8" ry="4.2" fill="#fff6c2" stroke="#f2c230" stroke-width="2"/>
        ${K.lid(45, 52, 3.8, 4.2, K.SKIN)}${K.lid(60, 52, 3.8, 4.2, K.SKIN)}
        ${K.smile(52, 59, 10)}
        <path d="M40 66 L52 72 L64 66" fill="none" stroke="#f2c230" stroke-width="2.6"/>`, { fit: 0.93 }),
      weapon: K.svg(`
        <path d="M50 98 V16" fill="none" stroke="#f2c230" stroke-width="9" stroke-linecap="round"/>
        <path d="M50 98 V16" fill="none" stroke="#fffbe0" stroke-width="4" stroke-linecap="round"/>
        <path d="M40 24 C40 10 47 5 50 0 C53 5 60 10 60 24 L50 36 Z" fill="#fffbe0" stroke="#f2c230" stroke-width="3"/>
        <path d="M36 30 L28 26 M64 30 L72 26 M50 44 V50" fill="none" stroke="#ffd84a" stroke-width="3" stroke-linecap="round"/>`),
    },
  };
});
})();
