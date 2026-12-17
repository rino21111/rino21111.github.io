/* Bannerfolk · evolution drawings: the Gargoyle's tree (FO.addArt, js/content/art.js; FO.flags.mythtrees2).
   One drawing a step: the statue and the thing it wakes as look the same (js/trees.js gives the woken form its statue's). */
(function () {
'use strict';
FO.addArt(K => {
  // the family: a crouched stone body, two wings behind, two horns, eyes in dark sockets, and the plinth it sits on
  const wings = (c, v) => `<path d="M30 52 C16 46 6 30 6 12 C16 20 26 22 34 24 L40 44 Z" fill="${c}"/><path d="M72 52 C86 46 94 30 94 12 C84 20 76 22 68 24 L62 44 Z" fill="${c}"/>
      <path d="M12 18 C16 28 24 36 32 40 M88 18 C84 28 76 36 68 40" fill="none" stroke="${v}" stroke-width="2.5"/>`;
  const stone = c => `<path d="M24 64 C24 44 36 30 51 30 C66 30 78 44 78 64 L78 78 C78 88 68 91 51 91 C34 91 24 88 24 78 Z" fill="${c}"/>`;
  const horns = c => `<path d="M34 34 L28 16 L44 28 Z M68 34 L74 16 L58 28 Z" fill="${c}" stroke-width="3"/>`;
  const sockets = (glow, skin) => `<path d="M36 50 H50 V58 H36 Z M54 50 H68 V58 H54 Z" fill="#2a2c36" stroke-width="2.5"/><g stroke="none" fill="${glow}"><circle cx="45" cy="54" r="2.4"/><circle cx="63" cy="54" r="2.4"/></g>${K.lid(43, 54, 7, 4.5, skin)}${K.lid(61, 54, 7, 4.5, skin)}`;
  const fangs = `<path d="M38 70 C46 76 58 76 66 70" fill="none" stroke-width="3"/><path d="M44 72.5 L46 78 L49 73.5 Z M56 73.5 L59 78 L61 72.5 Z" fill="#f4f1e6" stroke-width="1.6"/>`;
  const plinth = c => `<path d="M18 88 H84 V94 H18 Z" fill="${c}" stroke-width="3"/>`;
  return {
    // Grotesque: uglier and much heavier. A wide jaw with tusks pushing up out of it, a slab of brow, stubby wings,
    // and moss in the cracks.
    garg_grotesque: {
      body: K.svg(`
        <path d="M28 54 C18 50 12 40 12 26 C20 32 28 34 34 36 Z M74 54 C84 50 90 40 90 26 C82 32 74 34 68 36 Z" fill="#6e6e7a"/>
        <path d="M18 66 C18 44 32 30 51 30 C70 30 84 44 84 66 L84 78 C84 88 72 91 51 91 C30 91 18 88 18 78 Z" fill="#7e7e8c"/>
        ${horns('#6e6e7a')}
        <path d="M30 46 H72 V52 H30 Z" fill="#6e6e7a" stroke-width="3"/>
        ${sockets('#ff8a3c', '#7e7e8c')}
        <path d="M26 66 H76 V80 C76 86 26 86 26 80 Z" fill="#8f8f9c" stroke-width="3"/>
        <path d="M34 66 L37 56 L40 66 Z M62 66 L65 56 L68 66 Z" fill="#f4f1e6" stroke-width="2"/>
        <path d="M32 74 H70" fill="none" stroke-width="3"/>
        <g stroke="none" fill="#5a8a4a"><ellipse cx="26" cy="60" rx="5" ry="3"/><ellipse cx="78" cy="82" rx="5" ry="3"/><circle cx="52" cy="34" r="3"/></g>
        ${plinth('#5e5e6a')}`, { fit: 0.93 }),
    },
    // Stone-maker: it carries its work. White eyes, a mason's chisel for a claw, and somebody's stone head tucked
    // under one arm.
    garg_maker: {
      body: K.svg(`
        ${wings('#8a8a96', '#6e6e7a')}${stone('#9a9aa6')}${horns('#8a8a96')}
        ${sockets('#ffffff', '#9a9aa6')}${fangs}
        <path d="M76 68 L96 52" fill="none" stroke-width="8"/><path d="M76 68 L96 52" fill="none" stroke="#cfd6de" stroke-width="4"/>
        <path d="M92 48 L100 46 L98 56 Z" fill="#cfd6de" stroke-width="2.4"/>
        <path d="M6 78 C6 66 26 66 26 78 C26 88 6 88 6 78 Z" fill="#c4c4cf" stroke-width="3"/>
        <path d="M11 76 L14 79 M14 76 L11 79 M19 76 L22 79 M22 76 L19 79 M12 84 H21" fill="none" stroke="#6e6e7a" stroke-width="1.8"/>
        <path d="M6 70 C10 64 22 64 26 70" fill="none" stroke="#9a8a5a" stroke-width="3"/>
        ${plinth('#6e6e7a')}`, { fit: 0.93 }),
    },
    // Cathedral beast: it came off a much bigger building. Great hooked wings, a mane of carved spikes, a rose
    // window of coloured glass set in its chest.
    garg_cathedral: {
      body: K.svg(`
        <path d="M30 56 C10 50 0 28 2 2 C12 14 24 16 34 20 L42 44 Z M72 56 C92 50 102 28 100 2 C90 14 78 16 68 20 L60 44 Z" fill="#7a7a88"/>
        <path d="M8 12 C14 26 24 36 34 42 M94 12 C88 26 78 36 68 42 M4 26 C12 34 20 40 30 46 M98 26 C90 34 82 40 72 46" fill="none" stroke="#5e5e6a" stroke-width="2.5"/>
        <path d="M30 34 L26 14 L38 26 L42 8 L51 24 L60 8 L64 26 L76 14 L72 34 Z" fill="#7a7a88" stroke-width="3"/>
        <path d="M20 66 C20 44 34 30 51 30 C68 30 82 44 82 66 L82 78 C82 88 70 91 51 91 C32 91 20 88 20 78 Z" fill="#8f8f9c"/>
        ${sockets('#ffd34d', '#8f8f9c')}
        <path d="M38 64 C46 68 56 68 64 64" fill="none" stroke-width="3"/>
        <circle cx="51" cy="78" r="10" fill="#2a2c36" stroke-width="3"/>
        <g stroke="#2a2c36" stroke-width="1.4"><path d="M51 78 L51 69 A9 9 0 0 1 59 74 Z" fill="#e2574c"/><path d="M51 78 L59 74 A9 9 0 0 1 59 82 Z" fill="#f2d24a"/><path d="M51 78 L59 82 A9 9 0 0 1 51 87 Z" fill="#5b8fd6"/><path d="M51 78 L51 87 A9 9 0 0 1 43 82 Z" fill="#6cbf78"/><path d="M51 78 L43 82 A9 9 0 0 1 43 74 Z" fill="#8a6ad8"/><path d="M51 78 L43 74 A9 9 0 0 1 51 69 Z" fill="#f29a3c"/></g>
        ${plinth('#5e5e6a')}`, { fit: 0.88 }),
    },
    // Vigil: the one that keeps watch. Sitting upright and still with its hands folded on a lantern, a ring of
    // light round it, the face calm.
    garg_vigil: {
      body: K.svg(`
        <circle cx="51" cy="60" r="44" fill="#ffe9a8" stroke="none" opacity=".35"/>
        ${wings('#a8a8b4', '#8a8a96')}${stone('#b8b8c4')}${horns('#a8a8b4')}
        <path d="M36 52 Q43 47 50 52 M54 52 Q61 47 68 52" fill="none" stroke-width="3"/>
        <g stroke="none" fill="#ffd34d"><circle cx="43" cy="55" r="2.2"/><circle cx="61" cy="55" r="2.2"/></g>
        ${K.lid(43, 54, 6, 4, '#b8b8c4')}${K.lid(61, 54, 6, 4, '#b8b8c4')}
        <path d="M44 66 Q52 70 60 66" fill="none" stroke-width="3"/>
        <path d="M43 72 H61 V86 H43 Z" fill="#ffd34d" stroke-width="2.8"/>
        <path d="M52 68 V72 M43 79 H61 M52 72 V86" fill="none" stroke-width="2.2"/>
        <path d="M30 78 C36 74 42 76 44 80 M74 78 C68 74 62 76 60 80" fill="none" stroke-width="6"/><path d="M30 78 C36 74 42 76 44 80 M74 78 C68 74 62 76 60 80" fill="none" stroke="#b8b8c4" stroke-width="2.8"/>
        ${plinth('#8a8a96')}`, { fit: 0.93 }),
    },
    // Waterspout: what gargoyles are for. The mouth is a round pipe with water pouring out of it in an arc, green
    // streaks down the stone where it has always run.
    garg_spout: {
      body: K.svg(`
        ${wings('#7e8e8e', '#627272')}${stone('#90a0a0')}${horns('#7e8e8e')}
        ${sockets('#8fd8ff', '#90a0a0')}
        <path d="M40 62 V84 M46 64 V88 M60 64 V86" fill="none" stroke="#5a9a7a" stroke-width="3.4" opacity=".8"/>
        <circle cx="62" cy="70" r="9" fill="#2a2c36" stroke-width="3.4"/>
        <path d="M62 70 C80 62 96 70 100 92" fill="none" stroke-width="12"/>
        <path d="M62 70 C80 62 96 70 100 92" fill="none" stroke="#8fd0f0" stroke-width="7"/>
        <path d="M66 68 C80 64 92 72 96 88" fill="none" stroke="#eaf7ff" stroke-width="2.2"/>
        <g stroke="none" fill="#8fd0f0"><circle cx="92" cy="60" r="2.4"/><circle cx="102" cy="78" r="2"/><circle cx="84" cy="56" r="1.8"/></g>
        ${plinth('#627272')}`, { fit: 0.9 }),
    },
    // Storm-drain: the same spout in a thunderstorm. Dark wet slate, the water running white, lightning forking up
    // from the horns and the eyes lit yellow.
    garg_storm: {
      body: K.svg(`
        <path d="M30 18 L24 6 L32 8 L28 -4 M72 18 L78 6 L70 8 L76 -4" fill="none" stroke-width="6"/>
        <path d="M30 18 L24 6 L32 8 L28 -4 M72 18 L78 6 L70 8 L76 -4" fill="none" stroke="#ffe066" stroke-width="2.8"/>
        ${wings('#3e4656', '#2a3040')}${stone('#4e5868')}${horns('#3e4656')}
        ${sockets('#ffe066', '#4e5868')}
        <path d="M34 42 L44 46 M68 42 L58 46" fill="none" stroke-width="3"/>
        <path d="M30 62 L36 68 L32 74 L38 80 M72 60 L68 66 L74 72" fill="none" stroke="#ffe066" stroke-width="2.4"/>
        <circle cx="60" cy="70" r="9" fill="#12202e" stroke-width="3.4"/>
        <path d="M60 70 C80 60 98 70 102 92" fill="none" stroke-width="13"/>
        <path d="M60 70 C80 60 98 70 102 92" fill="none" stroke="#dff4ff" stroke-width="8"/>
        <path d="M70 66 L78 70 L74 74 L84 78" fill="none" stroke="#ffe066" stroke-width="2.6"/>
        <g stroke="none" fill="#8fd0f0"><circle cx="10" cy="60" r="2"/><circle cx="16" cy="74" r="2"/><circle cx="90" cy="52" r="2"/><circle cx="6" cy="44" r="1.8"/></g>
        ${plinth('#2a3040')}`, { fit: 0.88 }),
    },
  };
});
})();
