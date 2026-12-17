/* Bannerfolk · evolution drawings: the Imp's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2) */
(function () {
'use strict';
FO.addArt(K => {
  // the family's body: a flame-shaped head running straight into a round belly, two horns, pointed ears
  const horns = (c, h) => `<path d="M26 44 C18 34 14 22 18 ${10 - h} C24 20 32 26 38 30 Z" fill="${c}"/><path d="M76 44 C84 34 88 22 84 ${10 - h} C78 20 70 26 64 30 Z" fill="${c}"/>`;
  const flame = (c, tip) => `<path d="M20 62 C20 44 32 30 40 26 C40 18 46 10 52 ${tip} C54 14 62 18 62 26 C72 30 82 44 82 62 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="${c}"/>`;
  const ears = c => `<path d="M12 58 L22 52 L22 66 Z M90 58 L80 52 L80 66 Z" fill="${c}" stroke-width="3"/>`;
  const peepers = (skin, white) => `<ellipse cx="41" cy="55" rx="7" ry="8" fill="${white}" stroke-width="2.5"/><ellipse cx="63" cy="55" rx="7" ry="8" fill="${white}" stroke-width="2.5"/>${K.eye(43, 56, 3.4)}${K.eye(65, 56, 3.4)}${K.lid(41, 55, 7, 8, skin)}${K.lid(63, 55, 7, 8, skin)}`;
  const grin = c => `<path d="M36 68 C44 80 60 80 68 68 C58 72 46 72 36 68 Z" fill="${c}" stroke-width="2.6"/><path d="M42 70.5 L45 75 L48 71.5 M56 71.5 L59 75 L62 70.5" fill="#ffffff" stroke-width="1.6"/>`;
  return {
    // Cinder: burnt down to a coal. Black and cracked with the fire showing through the cracks, a tail of sparks
    // streaming off behind.
    imp_cinder: {
      body: K.svg(`
        <path d="M22 70 C10 72 2 64 0 54 C8 60 12 56 20 60 Z" fill="#ff8a2a" stroke-width="3"/>
        <g stroke="none" fill="#ffd34d"><circle cx="6" cy="44" r="2.6"/><circle cx="12" cy="36" r="2"/><circle cx="2" cy="70" r="2"/></g>
        ${horns('#2a2224', 0)}${flame('#3a2e30', 4)}${ears('#3a2e30')}
        <path d="M30 40 L38 48 L34 58 M70 38 L64 46 L70 54 M40 82 L48 76 L56 84 L64 78 M50 14 L52 24" fill="none" stroke="#ff7a1a" stroke-width="3"/>
        <path d="M30 40 L38 48 L34 58 M70 38 L64 46 L70 54 M40 82 L48 76 L56 84 L64 78" fill="none" stroke="#ffd34d" stroke-width="1.2"/>
        ${peepers('#3a2e30', '#ffb347')}
        <path d="M33 45 L47 49 M71 45 L57 49" fill="none" stroke-width="3"/>
        ${grin('#ff7a1a')}`),
    },
    // Hellion: it has swallowed something it should not have. The belly glows white-hot and swollen with a lit fuse
    // curling out of the top of its head.
    imp_hellion: {
      body: K.svg(`
        ${horns('#8f1d1d', 0)}
        <path d="M14 64 C14 44 30 30 40 26 C40 18 46 12 52 8 C54 14 62 18 62 26 C74 30 88 44 88 64 L88 76 C88 88 74 91 51 91 C28 91 14 88 14 76 Z" fill="#f2581f"/>
        <path d="M52 8 C56 0 64 0 66 6" fill="none" stroke-width="3.4"/>
        <path d="M66 6 L70 0 L72 8 L78 6 L72 12 Z" fill="#ffd34d" stroke-width="2"/>
        <circle cx="51" cy="74" r="14" fill="#ffe89a" stroke="none"/><circle cx="51" cy="74" r="8" fill="#ffffff" stroke="none"/>
        <path d="M36 70 C40 62 62 62 66 70" fill="none" stroke="#c8452e" stroke-width="2.4"/>
        ${ears('#f2581f')}
        ${peepers('#f2581f', '#fff6c9')}
        <path d="M33 47 L47 45 M71 47 L57 45" fill="none" stroke-width="3"/>
        <ellipse cx="52" cy="66" rx="5" ry="3" fill="#5a0f0f" stroke-width="2.2"/>`),
    },
    // Pit-fiend: grown up, and worse. Broad shoulders, long swept horns, a mane of flame down the back, small wings
    // and smoke coming off it.
    imp_fiend: {
      body: K.svg(`
        <path d="M16 56 C2 50 0 30 6 18 C12 28 22 34 28 42 Z M86 56 C100 50 102 30 96 18 C90 28 80 34 74 42 Z" fill="#5a1414" stroke-width="3"/>
        <path d="M24 40 C10 30 8 12 16 0 C20 14 30 22 38 28 Z M78 40 C92 30 94 12 86 0 C82 14 72 22 64 28 Z" fill="#2a1a1c"/>
        <path d="M14 62 C14 42 30 28 40 26 C40 18 46 10 52 4 C54 14 62 18 62 26 C72 28 88 42 88 62 L88 76 C88 88 74 91 51 91 C28 91 14 88 14 76 Z" fill="#b8281a"/>
        <path d="M44 28 C44 18 48 14 52 8 C54 16 60 20 58 30 C56 36 46 36 44 28 Z" fill="#ffd34d" stroke="none"/>
        <path d="M28 84 C40 74 62 74 74 84 C64 90 38 90 28 84 Z" fill="#ff8a2a" stroke="none" opacity=".8"/>
        <ellipse cx="40" cy="54" rx="7" ry="6" fill="#ffd34d" stroke-width="2.5"/><ellipse cx="64" cy="54" rx="7" ry="6" fill="#ffd34d" stroke-width="2.5"/>
        <ellipse cx="41" cy="54" rx="1.8" ry="5" fill="#1c1d22" stroke="none"/><ellipse cx="65" cy="54" rx="1.8" ry="5" fill="#1c1d22" stroke="none"/>
        <path d="M30 44 L48 50 M74 44 L56 50" fill="none" stroke-width="3.6"/>
        <path d="M34 66 C42 80 62 80 70 66 C60 70 44 70 34 66 Z" fill="#3a0a0a" stroke-width="2.6"/>
        <path d="M40 68.5 L43 75 L46 70 M58 70 L61 75 L64 68.5" fill="#ffffff" stroke-width="1.6"/>
        <g stroke="none" fill="#6a5a5a" opacity=".5"><circle cx="20" cy="14" r="5"/><circle cx="84" cy="8" r="4"/></g>
        ${K.lid(40, 54, 7.3, 6.3, '#b8281a')}${K.lid(64, 54, 7.3, 6.3, '#b8281a')}`, { fit: 0.92 }),
    },
    // Gremlin: the fire has gone out of it and something sly has come in. Green-grey, huge ears, a spanner in one
    // fist and a loose cog falling.
    imp_gremlin: {
      body: K.svg(`
        <path d="M24 50 L0 34 L10 62 Z M78 50 L102 34 L92 62 Z" fill="#6f9a5a" stroke-width="3"/>
        <path d="M22 48 L8 40 L14 56 Z M80 48 L94 40 L88 56 Z" fill="#c98a8a" stroke="none"/>
        <path d="M20 62 C20 42 34 30 51 30 C68 30 82 42 82 62 L82 78 C82 88 72 91 51 91 C30 91 20 88 20 78 Z" fill="#8ab36a"/>
        <path d="M40 30 L44 20 L48 30 M54 30 L58 22 L62 30" fill="#8ab36a" stroke-width="3"/>
        <ellipse cx="41" cy="53" rx="8" ry="8.5" fill="#fff6c9" stroke-width="2.5"/><ellipse cx="63" cy="53" rx="8" ry="8.5" fill="#fff6c9" stroke-width="2.5"/>
        ${K.eye(44, 55, 3.6)}${K.eye(60, 55, 3.6)}
        <path d="M32 44 L48 46 M72 44 L56 46" fill="none" stroke-width="3"/>
        <path d="M38 68 Q52 78 66 66" fill="none" stroke-width="3.2"/>
        <path d="M46 71 L48 76 L51 72 Z" fill="#ffffff" stroke-width="1.5"/>
        <path d="M82 70 L96 56" fill="none" stroke-width="7"/><path d="M82 70 L96 56" fill="none" stroke="#9aa0ab" stroke-width="3.4"/>
        <path d="M92 52 L96 48 L100 52 L98 58 L94 58 Z" fill="#9aa0ab" stroke-width="2.4"/>
        <circle cx="12" cy="80" r="6" fill="#c9a84a" stroke-width="2.6"/><circle cx="12" cy="80" r="2" fill="#1c1d22" stroke="none"/>
        ${K.lid(41, 53, 8.3, 8.8, '#8ab36a')}${K.lid(63, 53, 8.3, 8.8, '#8ab36a')}`),
    },
    // Trickster: half in a puff of smoke already. A jester's two-pointed cap with bells, one eye winking, the
    // lower half of it dissolving into a swirl.
    imp_trick: {
      body: K.svg(`
        <path d="M30 34 C20 24 12 10 4 14 C10 18 12 26 18 36 Z M72 34 C82 24 90 10 98 14 C92 18 90 26 84 36 Z" fill="#7a3a9a" stroke-width="3"/>
        <circle cx="4" cy="14" r="4" fill="#ffd34d" stroke-width="2.2"/><circle cx="98" cy="14" r="4" fill="#ffd34d" stroke-width="2.2"/>
        <path d="M20 60 C20 42 34 30 51 30 C68 30 82 42 82 60 C82 70 76 74 70 74 C74 82 66 88 58 84 C54 92 44 92 42 84 C34 88 26 82 30 74 C22 74 20 68 20 60 Z" fill="#9a8a96"/>
        <path d="M20 60 C20 42 34 30 51 30 C68 30 82 42 82 60 C72 68 30 68 20 60 Z" fill="#8ab36a" stroke="none"/>
        <path d="M22 38 C36 30 66 30 80 38 C70 26 60 22 51 22 C42 22 32 26 22 38 Z" fill="#7a3a9a" stroke-width="3"/>
        <path d="M34 80 C38 76 44 78 44 82 M58 80 C62 76 68 78 68 82" fill="none" stroke="#6a5a66" stroke-width="2.6"/>
        <ellipse cx="41" cy="52" rx="7" ry="7.5" fill="#fff6c9" stroke-width="2.5"/>${K.eye(43, 53, 3.4)}
        <path d="M56 53 Q63 47 70 53" fill="none" stroke-width="3.2"/>
        <path d="M38 62 C46 72 60 70 66 60" fill="none" stroke-width="3.2"/>
        <g stroke="none" fill="#9a8a96" opacity=".7"><circle cx="14" cy="78" r="6"/><circle cx="88" cy="80" r="7"/><circle cx="50" cy="96" r="4"/></g>
        ${K.lid(41, 52, 7.3, 7.8, '#8ab36a')}`),
    },
    // Little devil: a proper one now. Red again, a neat pointed beard, a forked tail, a small pitchfork, and a
    // contract rolled under one arm.
    imp_devil: {
      body: K.svg(`
        <path d="M22 76 C8 80 2 70 6 58 C8 66 14 66 20 66 Z" fill="none" stroke-width="7"/>
        <path d="M22 76 C8 80 2 70 6 58" fill="none" stroke="#c8281e" stroke-width="3.4"/>
        <path d="M6 58 L0 50 L8 52 L10 44 L14 56 Z" fill="#c8281e" stroke-width="2.4"/>
        ${horns('#2a1a1c', 2)}${flame('#d8322a', 14)}${ears('#d8322a')}
        ${peepers('#d8322a', '#fff6c9')}
        <path d="M33 45 L47 49 M71 45 L57 49" fill="none" stroke-width="3"/>
        <path d="M38 66 Q52 74 66 66" fill="none" stroke-width="3.2"/>
        <path d="M44 74 L52 90 L60 74 Z" fill="#2a1a1c" stroke-width="2.6"/>
        <path d="M88 90 V44 M80 40 V52 C80 56 96 56 96 52 V40 M88 40 V52" fill="none" stroke-width="6"/>
        <path d="M88 90 V44 M80 40 V52 C80 56 96 56 96 52 V40 M88 40 V52" fill="none" stroke="#3a3238" stroke-width="2.6"/>
        <path d="M14 74 L30 82 L28 88 L12 80 Z" fill="#f4ecd0" stroke-width="2.4"/><circle cx="21" cy="81" r="2.4" fill="#c8281e" stroke="none"/>`),
    },
  };
});
})();
