/* Bannerfolk · evolution drawings: Cerberus's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2) */
(function () {
'use strict';
FO.addArt(K => {
  // the family: one barrel of a body and three heads, the middle one highest. cs = the three head colours, es = eyes
  const trunk = c => `<path d="M12 70 C12 54 28 48 50 48 C72 48 88 54 88 70 C88 86 76 91 50 91 C24 91 12 86 12 70 Z" fill="${c}"/>`;
  const heads = (cs, ear) => `<path d="M4 40 C4 26 14 18 24 18 C34 18 40 26 40 38 C40 50 32 56 22 56 C12 56 4 50 4 40 Z" fill="${cs[0]}"/>
      <path d="M60 40 C60 26 68 18 78 18 C88 18 96 26 96 40 C96 50 88 56 78 56 C68 56 60 50 60 40 Z" fill="${cs[2]}"/>
      <path d="M30 32 C30 16 40 8 50 8 C60 8 70 16 70 32 C70 46 62 54 50 54 C38 54 30 46 30 32 Z" fill="${cs[1]}"/>
      <path d="M8 22 L6 8 L18 18 Z M36 22 L40 8 L28 16 Z M34 12 L32 -2 L44 8 Z M66 12 L68 -2 L56 8 Z M64 22 L60 8 L72 16 Z M92 22 L94 8 L82 18 Z" fill="${ear}" stroke-width="3"/>`;
  const eyes = (es, cs) => `<g stroke="none"><g fill="${es[0]}"><circle cx="16" cy="36" r="3.2"/><circle cx="30" cy="36" r="3.2"/></g><g fill="${es[1]}"><circle cx="43" cy="28" r="3.4"/><circle cx="57" cy="28" r="3.4"/></g><g fill="${es[2]}"><circle cx="70" cy="36" r="3.2"/><circle cx="84" cy="36" r="3.2"/></g></g>
      ${K.lid(16, 36, 4, 4, cs[0])}${K.lid(30, 36, 4, 4, cs[0])}${K.lid(43, 28, 4.2, 4.2, cs[1])}${K.lid(57, 28, 4.2, 4.2, cs[1])}${K.lid(70, 36, 4, 4, cs[2])}${K.lid(84, 36, 4, 4, cs[2])}`;
  const teeth = c => `<path d="M14 46 L18 51 L22 46 L26 51 L30 46 M40 42 L45 48 L50 42 L55 48 L60 42 M70 46 L74 51 L78 46 L82 51 L86 46" fill="none" stroke="${c || '#f4f1e6'}" stroke-width="2.6"/>`;
  const D = ['#4a4252', '#544b5e', '#4a4252'], R = ['#ff5a3a', '#ff5a3a', '#ff5a3a'];
  return {
    // Hell-hound: off the chain. Leaner, the collar snapped with a length of broken chain still swinging from it,
    // and three tongues out.
    cerb_hound: {
      body: K.svg(`
        ${trunk('#3a3340')}${heads(D, '#3a3340')}${eyes(R, D)}${teeth()}
        <path d="M18 50 C18 58 26 58 26 50 Z M46 47 C46 56 54 56 54 47 Z M74 50 C74 58 82 58 82 50 Z" fill="#e2574c" stroke-width="2.2"/>
        <path d="M20 64 C36 70 64 70 80 64" fill="none" stroke="#c8453a" stroke-width="4"/>
        <g fill="none" stroke-width="2.6" stroke="#9aa0ab"><ellipse cx="84" cy="70" rx="4" ry="5"/><ellipse cx="90" cy="78" rx="4" ry="5"/><ellipse cx="94" cy="87" rx="4" ry="5"/></g>
        <path d="M8 72 L2 76 M6 80 L0 86 M12 84 L8 92" fill="none" stroke="#6a6272" stroke-width="2.6"/>`, { fit: 0.9 }),
    },
    // Fire-hound: the middle head has a furnace in it. Its mouth is open on a flame, the fur round it scorched
    // orange, and smoke rises between its ears.
    cerb_fire: {
      body: K.svg(`
        ${trunk('#3a3340')}${heads(['#4a4252', '#8a3a24', '#4a4252'], '#3a3340')}${eyes(['#ff5a3a', '#ffd34d', '#ff5a3a'], ['#4a4252', '#8a3a24', '#4a4252'])}
        <path d="M14 46 L18 51 L22 46 L26 51 L30 46 M70 46 L74 51 L78 46 L82 51 L86 46" fill="none" stroke="#f4f1e6" stroke-width="2.6"/>
        <path d="M38 40 C42 62 58 62 62 40 C56 44 44 44 38 40 Z" fill="#ff7a1a" stroke-width="2.6"/>
        <path d="M44 44 C46 56 54 56 56 44 C52 46 48 46 44 44 Z" fill="#ffd34d" stroke="none"/>
        <path d="M46 66 C44 60 50 58 50 52 C54 58 56 62 54 66 Z" fill="#ff7a1a" stroke-width="2"/>
        <path d="M20 64 C36 70 64 70 80 64" fill="none" stroke="#c8453a" stroke-width="4"/>
        <g stroke="none" fill="#6a6272" opacity=".6"><circle cx="50" cy="0" r="5"/><circle cx="44" cy="-8" r="3.6"/></g>`, { fit: 0.9 }),
    },
    // Hellmouth: three heads, three things to be afraid of. Green and dripping, red and burning, blue and rimed.
    cerb_three: {
      body: K.svg(`
        ${trunk('#2e2a36')}${heads(['#4f8a3a', '#a8321e', '#3a7ab0'], '#2e2a36')}${eyes(['#d6ff5a', '#ffd34d', '#dff4ff'], ['#4f8a3a', '#a8321e', '#3a7ab0'])}
        <path d="M14 46 L18 51 L22 46 L26 51 L30 46" fill="none" stroke="#d6ff5a" stroke-width="2.6"/>
        <path d="M18 52 V60 M26 52 V57" fill="none" stroke="#9be03a" stroke-width="2.6"/>
        <path d="M38 40 C42 60 58 60 62 40 C56 44 44 44 38 40 Z" fill="#ff7a1a" stroke-width="2.6"/>
        <path d="M44 44 C46 54 54 54 56 44 Z" fill="#ffd34d" stroke="none"/>
        <path d="M70 46 L73 56 L76 47 L79 58 L82 47 L85 55 L87 46" fill="#e8f6ff" stroke-width="1.8"/>
        <path d="M62 14 L66 4 M70 10 L76 2 M90 14 L96 6" fill="none" stroke="#e8f6ff" stroke-width="2.4"/>
        <path d="M20 64 C36 70 64 70 80 64" fill="none" stroke="#f2c14e" stroke-width="4"/>
        <g stroke="none" fill="#9be03a"><circle cx="8" cy="62" r="2.4"/><circle cx="14" cy="70" r="1.8"/></g>`, { fit: 0.9 }),
    },
    // Gatekeeper: plated. An iron collar on each neck with spikes, a breastplate with a barred gate on it, and a
    // big key hanging underneath.
    cerb_gate: {
      body: K.svg(`
        ${trunk('#3a3340')}${heads(D, '#3a3340')}${eyes(R, D)}${teeth()}
        <path d="M6 50 C14 58 30 58 38 50 M34 48 C42 58 58 58 66 48 M62 50 C70 58 86 58 94 50" fill="none" stroke-width="8"/>
        <path d="M6 50 C14 58 30 58 38 50 M34 48 C42 58 58 58 66 48 M62 50 C70 58 86 58 94 50" fill="none" stroke="#8f96a3" stroke-width="4"/>
        <path d="M12 56 L10 62 M22 58 V64 M32 56 L34 62 M42 56 L40 62 M50 58 V64 M58 56 L60 62 M68 56 L66 62 M78 58 V64 M88 56 L90 62" fill="none" stroke-width="2.6"/>
        <path d="M30 64 H70 V84 C70 90 30 90 30 84 Z" fill="#6e7480" stroke-width="3"/>
        <path d="M38 64 V88 M46 64 V89 M54 64 V89 M62 64 V88 M30 74 H70" fill="none" stroke="#2a2c36" stroke-width="2.4"/>
        <circle cx="84" cy="76" r="4.5" fill="none" stroke="#f2c14e" stroke-width="2.8"/>
        <path d="M84 80 V92 M84 88 H89 M84 92 H88" fill="none" stroke="#f2c14e" stroke-width="2.8"/>`, { fit: 0.9 }),
    },
    // Bay-hound: all three heads thrown back and howling, mouths open at the sky, the sound going up in rings.
    cerb_bay: {
      body: K.svg(`
        <g fill="none" stroke="#b9a2ff" stroke-width="2.6" opacity=".85"><path d="M10 6 C16 0 28 0 34 6"/><path d="M36 -4 C44 -12 58 -12 64 -4"/><path d="M66 6 C72 0 84 0 90 6"/><path d="M40 -12 C46 -18 54 -18 60 -12"/></g>
        ${trunk('#3a3340')}
        <path d="M4 44 C4 30 12 20 22 18 L26 8 L30 20 C36 24 40 32 40 42 C40 52 32 58 22 58 C12 58 4 52 4 44 Z" fill="#4a4252"/>
        <path d="M60 44 C60 32 64 24 70 20 L74 8 L78 18 C88 20 96 30 96 44 C96 52 88 58 78 58 C68 58 60 52 60 44 Z" fill="#4a4252"/>
        <path d="M30 36 C30 22 36 14 44 10 L50 -2 L56 10 C64 14 70 22 70 36 C70 48 62 56 50 56 C38 56 30 48 30 36 Z" fill="#544b5e"/>
        <g stroke-width="2.4" fill="#2a1418"><ellipse cx="22" cy="30" rx="5" ry="6.5"/><ellipse cx="50" cy="22" rx="5.5" ry="7"/><ellipse cx="78" cy="30" rx="5" ry="6.5"/></g>
        <path d="M19 26 L20.5 30 L22 26 M24 26 L25 30 M47 17 L48.5 21 L50 17 M52 17 L53.5 21 M75 26 L76.5 30 L78 26 M80 26 L81 30" fill="none" stroke="#f4f1e6" stroke-width="1.6"/>
        <path d="M11 42 Q15 46 19 42 M26 42 Q30 46 34 42 M39 36 Q43 40 47 36 M53 36 Q57 40 61 36 M67 42 Q71 46 75 42 M82 42 Q86 46 90 42" fill="none" stroke-width="2.6"/>
        <path d="M20 66 C36 72 64 72 80 66" fill="none" stroke="#7b5fc4" stroke-width="4"/>`, { fit: 0.88 }),
    },
    // Warden of the dead: bone-white, each head wearing the skull of the hound it used to be, cold blue fire in the
    // sockets and a lantern hung from the collar.
    cerb_warden: {
      body: K.svg(`
        ${trunk('#2a2c36')}${heads(['#e8e2d4', '#f4f1e6', '#e8e2d4'], '#cfc8b8')}
        <g stroke-width="2.2" fill="#12202e"><ellipse cx="16" cy="36" rx="4.5" ry="5.5"/><ellipse cx="30" cy="36" rx="4.5" ry="5.5"/><ellipse cx="43" cy="28" rx="5" ry="6"/><ellipse cx="57" cy="28" rx="5" ry="6"/><ellipse cx="70" cy="36" rx="4.5" ry="5.5"/><ellipse cx="84" cy="36" rx="4.5" ry="5.5"/></g>
        <g stroke="none" fill="#7fe0ff"><circle cx="16" cy="37" r="2"/><circle cx="30" cy="37" r="2"/><circle cx="43" cy="29" r="2.2"/><circle cx="57" cy="29" r="2.2"/><circle cx="70" cy="37" r="2"/><circle cx="84" cy="37" r="2"/></g>
        ${K.lid(16, 36, 4.8, 5.8, '#e8e2d4')}${K.lid(30, 36, 4.8, 5.8, '#e8e2d4')}${K.lid(43, 28, 5.3, 6.3, '#f4f1e6')}${K.lid(57, 28, 5.3, 6.3, '#f4f1e6')}${K.lid(70, 36, 4.8, 5.8, '#e8e2d4')}${K.lid(84, 36, 4.8, 5.8, '#e8e2d4')}
        <path d="M20 44 L22 48 L24 44 M48 38 L50 43 L52 38 M76 44 L78 48 L80 44" fill="#2a2c36" stroke-width="1.6"/>
        ${teeth('#2a2c36')}
        <path d="M20 64 C36 70 64 70 80 64" fill="none" stroke="#3a7ab0" stroke-width="4"/>
        <path d="M44 70 H56 V84 H44 Z" fill="#7fe0ff" stroke-width="2.6"/><path d="M50 66 V70 M44 77 H56" fill="none" stroke-width="2.2"/>
        <g stroke="none" fill="#7fe0ff" opacity=".7"><circle cx="6" cy="64" r="3"/><circle cx="94" cy="60" r="2.6"/><circle cx="50" cy="0" r="2.4"/></g>`, { fit: 0.9 }),
    },
  };
});
})();
