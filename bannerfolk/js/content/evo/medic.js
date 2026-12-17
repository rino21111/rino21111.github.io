/* Bannerfolk · evolution drawings: the Healer tree (FO.addArt, js/content/art.js) */
(function () {
'use strict';
FO.addArt(K => {
  const { svg, eyes, smile, gloss, SKIN } = K;
  // the Priest's face: a round skin oval, rosy cheeks, small smile; the Prophet and Messiah keep it
  const FACE = (y) => `
      <path d="M33 ${y} C33 ${y - 10} 42 ${y - 16} 53 ${y - 16} C65 ${y - 16} 74 ${y - 10} 74 ${y} C74 ${y + 9} 66 ${y + 14} 54 ${y + 14} C42 ${y + 14} 33 ${y + 9} 33 ${y} Z" fill="${SKIN}"/>
      <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="41" cy="${y + 5}" rx="4" ry="2.5"/><ellipse cx="71" cy="${y + 5}" rx="3.5" ry="2.5"/></g>`;
  // a sun: disc and n rays (the Prophet and Messiah wear it where the Priest wore his cross)
  const rays = (cx, cy, r1, r2, n, rot) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832 + (rot || 0), b = a + 3.1416 / n, c = a - 3.1416 / n;
      const p = (ang, r) => `${(cx + Math.cos(ang) * r).toFixed(1)} ${(cy + Math.sin(ang) * r).toFixed(1)}`;
      d += `M${p(c, r1)} L${p(a, r2)} L${p(b, r1)} Z `;
    }
    return d;
  };
  // a hem of rising flame-light: n gold tongues from x0 to x1 on baseline y, h tall, with white hearts
  const flames = (x0, x1, n, y, h) => {
    const w = (x1 - x0) / n;
    let o = `M${x0} ${y}`, q = '';
    for (let i = 0; i < n; i++) {
      const a = x0 + i * w, t = a + w * 0.55, hh = h * (i % 2 ? 0.85 : 1);
      o += ` C${(a + w * 0.15).toFixed(1)} ${y - hh * 0.5} ${(t - w * 0.25).toFixed(1)} ${y - hh * 0.6} ${t.toFixed(1)} ${y - hh} C${(t + w * 0.05).toFixed(1)} ${y - hh * 0.5} ${(a + w * 0.9).toFixed(1)} ${y - hh * 0.4} ${(a + w).toFixed(1)} ${y - hh * 0.15}`;
      q += `M${(a + w * 0.3).toFixed(1)} ${y} C${(a + w * 0.3).toFixed(1)} ${y - hh * 0.3} ${(t - w * 0.1).toFixed(1)} ${y - hh * 0.4} ${(t + w * 0.02).toFixed(1)} ${y - hh * 0.62} C${(t + w * 0.12).toFixed(1)} ${y - hh * 0.3} ${(a + w * 0.75).toFixed(1)} ${y - hh * 0.2} ${(a + w * 0.75).toFixed(1)} ${y} Z `;
    }
    o += ` L${x1} ${y} Z`;
    return `<path d="${o}" fill="#ffd84d" stroke-width="2.6"/><path d="${q}" fill="#ffffff" stroke="none" no-shade="1"/>`;
  };
  // the Healer's leaf: base and tip, pointing along (dx, dy)
  const leaf = (x, y, dx, dy, w, fill) => {
    const mx = x + dx / 2, my = y + dy / 2, nx = -dy / Math.hypot(dx, dy) * w, ny = dx / Math.hypot(dx, dy) * w;
    return `<path d="M${x} ${y} Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${x + dx} ${y + dy} Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${x} ${y} Z" fill="${fill}" stroke-width="3"/>`;
  };
  // a pep mote: a little 4-point spark (the Herbalist's tonic rousing someone)
  const spark = (x, y, r, fill) => `<path d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3} Z" fill="${fill || '#ffb53d'}" stroke-width="1.3" no-shade="1"/>`;
  // a corked round-bottom flask of orange tonic, bulb centred at (x, y) with radius r
  const flask = (x, y, r) => `
      <path d="M${x - r * 0.4} ${y - r * 0.8} V${y - r * 1.5} H${x + r * 0.4} V${y - r * 0.8}" fill="#e8f6ff" stroke-width="2.4"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="#e8f6ff" no-shade="1" stroke="none"/>
      <path d="M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y} Z" fill="#f29a3a" stroke="none"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke-width="2.6"/>
      <path d="M${x - r * 0.55} ${y - r * 1.5} H${x + r * 0.55} V${y - r * 2.1} H${x - r * 0.55} Z" fill="#8a5a36" stroke-width="2.2"/>
      <g stroke="none" fill="#ffffff"><circle cx="${x - r * 0.35}" cy="${y + r * 0.35}" r="${r * 0.16}"/><circle cx="${x + r * 0.3}" cy="${y + r * 0.15}" r="${r * 0.12}"/><circle cx="${x + r * 0.05}" cy="${y + r * 0.6}" r="${r * 0.1}"/></g>`;
  // a marigold: two rings of orange-yellow petals around a deep centre
  const marigold = (x, y, s) => {
    let o = '<g stroke-width="2.2">';
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; o += `<circle cx="${(x + Math.cos(a) * 6 * s).toFixed(1)}" cy="${(y + Math.sin(a) * 6 * s).toFixed(1)}" r="${(3.8 * s).toFixed(1)}" fill="#ffb53d"/>`; }
    o += `</g><circle cx="${x}" cy="${y}" r="${(5.5 * s).toFixed(1)}" fill="#f29a3a" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="${(2.4 * s).toFixed(1)}" fill="#c8641e" stroke="none"/>`;
    return o;
  };
  // the Prophet's crook (the Messiah's is the same hook, gilded)
  const CROOK = 'M50 98 V22 Q50 4 64 6 Q78 8 76 22';
  return {
    /* ---------------- A: Priest > Prophet > Messiah. The Priest's purple stole grows into a hooded purple mantle and
       his cross gives way to a sun: the Prophet is a bearded wanderer in a ring of soft gold light (he heals everyone
       near him), with a shepherd's crook and a lantern. The Messiah is the light itself: the purple mantle thrown back
       and opening like wings behind a white-and-gold robe that frays into flame-light at the hem, a soft glow
       behind, a wide halo, one arm raised: "Rise". His crook is gilded and the lantern on it blazes. ---------------- */
    medic_prophet: {
      body: svg(`
      <circle cx="51" cy="54" r="46" fill="#ffd84d" opacity=".4" stroke="none" no-shade="1"/>
      <circle cx="51" cy="54" r="46" fill="none" stroke="#f2c14e" stroke-width="4" stroke-dasharray="6 7" opacity=".95"/>
      <path d="M16 66 C16 34 30 10 54 8 C76 10 86 34 86 66 L86 80 C86 89 74 92 51 92 C28 92 16 89 16 80 Z" fill="#7a3aa0"/>
      <path d="M21 84 V66 C21 37 33 15 54 13 C73 15 81 37 81 66 V84" fill="none" stroke="#f2c14e" stroke-width="2.4"/>
      <path d="M30 44 C30 26 42 18 54 18 C68 18 78 26 78 44 C78 58 68 64 54 64 C40 64 30 58 30 44 Z" fill="#3e1a55" no-shade="1"/>
      ${FACE(42)}
      <path d="M36 46 C36 60 44 72 55 72 C66 72 74 60 72 46 C66 52 60 52 55 51 C50 52 42 52 36 46 Z" fill="#eceef2"/>
      ${eyes(49, 38, 15, 3.4)}
      <path d="M47 48 Q55 53 62 48" fill="none" stroke-width="3"/>
      <path d="M31 46 C30 28 42 17 54 17 C68 17 79 28 78 46" fill="none" stroke="#f2c14e" stroke-width="3"/>
      <path d="M42 74 C46 72 64 72 68 74 L72 92 H38 Z" fill="#f4f1e6" stroke-width="3.5"/>
      <circle cx="55" cy="82" r="5" fill="#f2c14e" stroke-width="2.6"/>
      <path d="${rays(55, 82, 6.5, 11, 8)}" fill="#f2c14e" stroke-width="1.8"/>`, { fit: 0.92 }),
      weapon: svg(`
      <path d="${CROOK}" fill="none" stroke="#1c1d22" stroke-width="9"/>
      <path d="${CROOK}" fill="none" stroke="#b07a3e" stroke-width="4.5"/>
      <path d="M76 22 V28" fill="none" stroke-width="2.5"/>
      <circle cx="76" cy="38" r="14" fill="#ffd84d" opacity=".35" stroke="none"/>
      <path d="M70 30 H82 L84 44 C84 47 68 47 68 44 Z" fill="#ffe680" stroke-width="3"/>
      <path d="M70 30 H82" fill="none" stroke="#7a3aa0" stroke-width="4"/>
      <ellipse cx="76" cy="38" rx="3" ry="4.5" fill="#ff9b2e" stroke="none"/>`),
    },
    medic_messiah: {
      body: svg(`
      <circle cx="53" cy="40" r="34" fill="#fff3b0" opacity=".5" stroke="none" no-shade="1"/>
      <path d="M32 48 C16 56 5 72 3 91 C12 86 18 92 26 88 L78 88 C86 92 92 86 99 91 C96 72 88 56 72 48 Z" fill="#7a3aa0"/>
      <path d="M7 87 C10 72 19 60 31 53 M95 87 C92 72 83 60 72 53" fill="none" stroke="#f2c14e" stroke-width="2.6"/>
      <path d="M36 52 C28 62 21 74 19 91 H86 C84 74 77 60 68 52 Z" fill="#fbf8ee"/>
      <path d="M45 52 H62 L64 90 H43 Z" fill="#8a3ab0" stroke-width="3"/>
      <path d="M45 52 L43 90 M62 52 L64 90" fill="none" stroke="#f2c14e" stroke-width="2.6"/>
      <circle cx="53.5" cy="66" r="5" fill="#f2c14e" stroke-width="2.4"/>
      <path d="${rays(53.5, 66, 6.2, 10, 8, 0.2)}" fill="#f2c14e" stroke-width="1.6"/>
      ${flames(19, 87, 5, 92, 14)}
      <path d="M22 60 C14 34 30 11 53 11 C76 11 92 34 84 60 C78 54 74 52 72 50 C66 56 60 58 53 58 C46 58 40 56 34 50 C32 52 28 54 22 60 Z" fill="#8a46b2"/>
      <path d="M26 55 C19 33 33 15 53 15 C73 15 87 33 80 55" fill="none" stroke="#f2c14e" stroke-width="2.2"/>
      <path d="M30 44 C30 27 42 18.5 53 18.5 C66 18.5 77 27 77 44 C77 52 70 56.5 53 56.5 C37 56.5 30 52 30 44 Z" fill="#3e1a55" no-shade="1"/>
      ${FACE(42)}
      <path d="M34 39 C33 28 42 23 53 23 C65 23 75 28 74 39 Q71 31 64 35 Q59 28 52 34 Q45 28 40 35 Q36 32 34 39 Z" fill="#ffe7a0" stroke-width="2.6"/>
      <path d="M34 36 C32 41 32 46 34 51 L37 45 Z M74 36 C76 41 76 46 73 51 L71 45 Z" fill="#ffe7a0" stroke-width="2.4"/>
      ${eyes(49, 43, 15, 3.4)}
      ${smile(48, 50, 12)}
      <ellipse cx="53" cy="7" rx="19" ry="5" fill="none" stroke="#1c1d22" stroke-width="6"/>
      <ellipse cx="53" cy="7" rx="19" ry="5" fill="none" stroke="#ffd84d" stroke-width="3.2"/>
      <ellipse cx="28" cy="24.5" rx="3.2" ry="2.3" transform="rotate(-30 28 24.5)" fill="${SKIN}" stroke-width="2.6"/>
      <path d="M14.5 31 C12.5 24 13.5 15.5 20 15 C26.5 15.5 27.5 24 25.5 31 Z" fill="${SKIN}" stroke-width="3"/>
      <path d="M17.5 21 V27 M20.5 20 V27 M23 21 V27" fill="none" stroke="#d99a7a" stroke-width="1.4"/>
      <path d="M26 64 C22 55 17 45 11 38 C15 34 23 31 29 29.5 C31 39 34 49 40 57 Z" fill="#fbf8ee"/>
      <path d="M13.5 41.5 C18 38 24 35.5 30.5 34" fill="none" stroke="#f2c14e" stroke-width="3"/>
      <path d="M20 -4 C23.5 0.5 27 4 27 7.5 C27 11 24 13 20 13 C16 13 13 11 13 7.5 C13 4 16.5 0.5 20 -4 Z" fill="#ffffff" stroke-width="2.6" no-shade="1"/>
      <path d="M20 10 C16.5 7.5 17.5 4 20 5.6 C22.5 4 23.5 7.5 20 10 Z" fill="#f2c14e" stroke-width="1.3" no-shade="1"/>
      ${spark(7, 12, 4.5, '#fff3b0')}${spark(33, 2, 3.8, '#ffd84d')}
      <g stroke="none" fill="#ffffff"><path d="M93 48 L94.2 51 L97.5 52.2 L94.2 53.4 L93 56.5 L91.8 53.4 L88.5 52.2 L91.8 51 Z"/></g>`, { fit: 0.9 }),
      weapon: svg(`
      <path d="${CROOK}" fill="none" stroke="#1c1d22" stroke-width="9"/>
      <path d="${CROOK}" fill="none" stroke="#f2c14e" stroke-width="4.5"/>
      <path d="M76 22 V27" fill="none" stroke-width="2.5"/>
      <path d="${rays(76, 39, 11, 17, 8, -1.5708)}" fill="#ffd84d" stroke-width="2.2"/>
      <circle cx="76" cy="39" r="12" fill="#fff3b0" opacity=".6" stroke="none" no-shade="1"/>
      <path d="M70 31 H82 L84 45 C84 48 68 48 68 45 Z" fill="#fff3b0" stroke-width="3"/>
      <path d="M70 31 H82" fill="none" stroke="#f2c14e" stroke-width="4"/>
      <ellipse cx="76" cy="39" rx="3.2" ry="4.6" fill="#ffd84d" stroke="none"/>
      <ellipse cx="76" cy="40" rx="1.6" ry="2.4" fill="#ffffff" stroke="none"/>`),
    },

    /* ---------------- B: Herbalist > Surgeon. The Healer goes to the hedgerows: a hood of big leaves with a bright
       marigold in it, a leafy collar, a satchel of herbs and corked flasks of orange tonic that fizz with pep: whoever
       drinks one is roused (faster, fearless), and her staff blooms in the same hot orange. The Surgeon takes the
       hedgerow into the clinic: surgical-green cap and scrubs, a white coat, a leaf badge under the head mirror, the
       satchel turned into a leather doctor's bag, a bandage roll, a sprig in the pocket and a big green-dosed syringe
       (an antidote: burning, bleeding and poison stop). ---------------- */
    medic_herbal: {
      body: svg(`
      <path d="M8 74 C8 70 12 68 16 68 H32 C34 68 36 70 36 74 V86 C36 90 32 91 22 91 C12 91 8 90 8 86 Z" fill="#9a6a3a"/>
      ${leaf(14, 70, -6, -14, 4, '#7cc35a')}${leaf(22, 69, 2, -16, 4, '#4f9a3e')}
      <path d="${K.BODY}" fill="${SKIN}"/>
      <path d="M20 66 C34 74 68 74 82 66 L82 79 C82 88 70 91 51 91 C32 91 20 88 20 79 Z" fill="#4f9a3e"/>
      ${leaf(30, 67, -3, 18, 6.5, '#7cc35a')}${leaf(72, 67, 3, 18, 6.5, '#7cc35a')}
      <path d="M48 92 C38 85 38 72 48 66 C58 72 58 85 48 92 Z" fill="#bfe89a"/>
      <path d="M48 69 V89" fill="none" stroke-width="2"/>
      ${flask(66, 83, 7.4)}${flask(80, 86, 4.6)}
      ${spark(86, 70, 6)}${spark(75, 63, 4.2)}
      <path d="M20 58 C14 30 32 12 52 12 C72 12 90 30 84 58 C78 46 70 40 52 40 C36 40 26 46 20 58 Z" fill="#4f9a3e"/>
      ${leaf(52, 16, 0, -20, 9, '#7cc35a')}${leaf(36, 20, -11, -10, 6, '#8fd16a')}${leaf(68, 20, 11, -10, 6, '#8fd16a')}${leaf(26, 34, -13, -2, 6, '#7cc35a')}
      <path d="M52 14 V36 M38 20 C34 28 30 36 28 44" fill="none" stroke="#2f6a2a" stroke-width="2.2"/>
      <path d="M28 52 C30 44 40 40 52 40 C64 40 74 44 76 52 C68 47 60 45 52 47 C44 45 36 47 28 52 Z" fill="#6b4a2e"/>
      ${marigold(25, 41, 0.9)}
      ${eyes(50, 56, 16)}
      ${smile(52, 64, 14)}`, { fit: 0.92 }),
      weapon: svg(`
      <path d="M50 98 C46 80 54 64 49 46 C46 36 52 30 50 22" fill="none" stroke="#1c1d22" stroke-width="9"/>
      <path d="M50 98 C46 80 54 64 49 46 C46 36 52 30 50 22" fill="none" stroke="#7a4a26" stroke-width="4.5"/>
      ${leaf(50, 28, -20, -10, 7, '#6fd08c')}${leaf(50, 28, 20, -10, 7, '#6fd08c')}${leaf(50, 24, 0, -20, 8, '#8fd16a')}
      ${marigold(50, 19, 0.95)}
      ${spark(30, 8, 6)}${spark(71, 6, 5.5)}${spark(66, 36, 4)}
      ${leaf(48, 52, -14, 4, 4.5, '#8fd16a')}`),
    },
    medic_surgeon: {
      body: svg(`
      <path d="${K.BODY}" fill="${SKIN}"/>
      <path d="M18 66 C30 72 72 72 84 66 L84 80 C84 89 72 92 51 92 C30 92 18 89 18 80 Z" fill="#f2f5f6"/>
      <path d="M40 69 L51 84 L62 69 Z" fill="#3f9a5e" stroke-width="3"/>
      <path d="M40 69 L46 90 M62 69 L56 90" fill="none" stroke-width="2.6"/>
      <path d="M70 78 H82 V88 H70 Z" fill="#e2e8ea" stroke-width="2.6"/>
      <path d="M76 80 C70 76 70 68 76 63 C82 68 82 76 76 80 Z" fill="#6fd08c" stroke-width="2.4"/>
      <path d="M76 79 V66" fill="none" stroke-width="1.8"/>
      <path d="M41 74 L27 60 M63 74 L77 60" fill="none" stroke="#8a969c" stroke-width="2"/>
      <path d="M40 71 C47 69 57 69 64 71 V78 C57 81 47 81 40 78 Z" fill="#bfe3ee" stroke-width="2.8"/>
      <path d="M42 74 C48 72.5 56 72.5 62 74 M42 76.5 C48 75 56 75 62 76.5" fill="none" stroke="#7fb6c8" stroke-width="1.5"/>
      <path d="M8 76 C8 72 11 70 15 70 H31 C35 70 37 72 37 76 V87 C37 90 33 91 22 91 C11 91 8 90 8 87 Z" fill="#9a6a3a"/>
      <path d="M14 70 C14 62 31 62 31 70" fill="none" stroke-width="3.2"/>
      ${flask(30, 67, 4.2)}
      <path d="M8 76 C8 72 11 70 15 70 H31 C35 70 37 72 37 76 V80 H8 Z" fill="#6b4a2e" stroke-width="3"/>
      <rect x="19.5" y="78" width="6" height="5" rx="1" fill="#f2c14e" stroke-width="2"/>
      <path d="M11 78 Q14 69 25 71 Q21 80 11 78 Z" fill="#bfe89a" stroke-width="2"/><path d="M12.5 77 L22 72.5" fill="none" stroke-width="1.4"/>
      <path d="M24 48 C22 30 36 18 52 18 C68 18 82 30 80 48 C70 42 62 40 52 40 C42 40 32 42 24 48 Z" fill="#3f9a5e"/>
      <path d="M25 42 L12 36 L14 44 Z M25 44 L12 52 L18 54 Z" fill="#3f9a5e" stroke-width="2.6"/>
      <path d="M28 48 C28 44 32 42 36 42 C34 46 32 50 30 54 Z" fill="#6b4a2e" stroke-width="2.6"/>
      <path d="M26 40 C40 34 64 34 80 40" fill="none" stroke="#2a2c36" stroke-width="3"/>
      <circle cx="56" cy="26" r="9" fill="#c9ced8" stroke-width="3.5"/>
      <circle cx="56" cy="26" r="2.4" fill="#2a2c36" stroke="none"/>
      ${gloss(52.5, 22.5, 3.6, 1.8, -35, 0.8)}
      <path d="M38 35 C34 30 37 23 44 22 C46 28 44 34 38 35 Z" fill="#bfe89a" stroke-width="2.4"/>
      <path d="M38.5 33.5 L43 24.5" fill="none" stroke-width="1.6"/>
      ${eyes(50, 50, 16)}
      ${smile(52, 57, 14)}`, { fit: 0.93 }),
      weapon: svg(`
      <path d="M50 90 V64" fill="none" stroke="#1c1d22" stroke-width="7"/>
      <path d="M50 90 V64" fill="none" stroke="#c9ced8" stroke-width="3"/>
      <path d="M41 92 H59" fill="none" stroke="#1c1d22" stroke-width="7"/>
      <path d="M41 92 H59" fill="none" stroke="#c9ced8" stroke-width="3"/>
      <path d="M36 64 H64" fill="none" stroke="#1c1d22" stroke-width="7"/>
      <path d="M36 64 H64" fill="none" stroke="#c9ced8" stroke-width="3"/>
      <rect x="41" y="22" width="18" height="42" rx="4" fill="#e8f6ff" no-shade="1"/>
      <rect x="43" y="32" width="14" height="30" rx="2" fill="#6fd08c" stroke="none"/>
      <path d="M41 32 H59" fill="none" stroke-width="2.5"/>
      <path d="M43 42 H48 M43 50 H48" fill="none" stroke-width="2"/>
      ${gloss(46, 30, 1.8, 4.5, 0, 0.8)}
      <path d="M45 22 L50 13 L55 22 Z" fill="#c9ced8" stroke-width="3"/>
      <path d="M50 13 V2" fill="none" stroke-width="4"/>
      <path d="M50 13 V2" fill="none" stroke="#e6e9f0" stroke-width="1.6"/>`),
    },
    // ---- third steps (FO.flags.evo3) ----
    // Field hospital: the surgeon has set up shop. The same green cap, head mirror and mask in the door of a white
    // tent with a green cross flying over it and rolls of bandage stacked ready.
    medic_hospital: {
      body: svg(`
        <path d="M1 93 L50 7 L99 93 Z" fill="#f4f1e6"/>
        <path d="M30 93 L50 42 L70 93 Z" fill="#cfc8b4" stroke-width="3"/>
        <path d="M50 7 L26 93 M50 7 L74 93" fill="none" stroke="#b8b09a" stroke-width="2"/>
        <path d="M50 8 V0 H66 V10 H50" fill="#ffffff" stroke-width="2.6"/>
        <path d="M58 2 V8 M55 5 H61" fill="none" stroke="#3f9a5a" stroke-width="2.6"/>
        <path d="${K.BODY}" fill="${SKIN}"/><path d="${K.CLOTH}" fill="#ffffff"/>
        <path d="M51 78 V88 M46 83 H56" fill="none" stroke="#3f9a5a" stroke-width="3.4"/>
        <path d="M24 46 C24 28 36 18 52 18 C68 18 80 28 80 44 C62 38 40 40 24 46 Z" fill="#3f9a5a"/>
        <path d="M26 38 C40 33 64 33 80 37" fill="none" stroke="#2c6e40" stroke-width="2.6"/>
        <circle cx="52" cy="29" r="7.5" fill="#c9ced8" stroke-width="3"/>
        <circle cx="52" cy="29" r="3" fill="#8d93a3" stroke="none"/>
        <g stroke="none" fill="#f08f8a" opacity=".5"><ellipse cx="40" cy="62" rx="4.5" ry="2.8"/><ellipse cx="74" cy="61" rx="4" ry="2.8"/></g>
        ${eyes(49, 54, 16)}
        ${smile(52, 61, 13)}
        <path d="M34 67 C44 73 62 73 72 67 L70 75 C62 79 44 79 36 75 Z" fill="#bfe3f2" stroke-width="2.6"/>
        <g fill="#ffffff" stroke-width="2.6"><ellipse cx="10" cy="86" rx="7" ry="6"/><ellipse cx="20" cy="90" rx="7" ry="5.5"/><ellipse cx="13" cy="77" rx="6.5" ry="5.5"/></g>
        <g fill="none" stroke="#b8b09a" stroke-width="1.6"><ellipse cx="10" cy="86" rx="3" ry="2.6"/><ellipse cx="20" cy="90" rx="3" ry="2.4"/><ellipse cx="13" cy="77" rx="2.8" ry="2.4"/></g>
        ${gloss(49, 26, 2, 1.4, -30, 0.7)}`, { fit: 0.93 }),
    },
    // ---- /third steps ----
  };
});
})();
