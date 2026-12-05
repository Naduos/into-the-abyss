/* === ENTWURF (05.12.): gemeinsame Teile der Varianten H-K nach der Vorlage von Ribi (Pixel-Sängerin), nicht eingebaut. Braucht popidol_base.js.
   Vorlage: lange dunkle Wellenhaare mit hellblauer Strähne/Haarband, grüne Augen, warmer Hautton, Holo-Crop-Top (Blau/Lila/Pink),
   Bauch frei, grauer Gürtel, kurzer gestufter Holo-Faltenrock, Hand in der Hüfte, hellblaues Handmikro am Mund,
   weiße klobige Plateau-Schnürstiefel mit Holo-Schimmer, Armbänder. === */
const RIBI = (pre, o = {}) => {
  /* o: Farb-Overrides (skin, skinFlat, skinDark, iris, hr, hrB, sheen, streak, top, pl, boot, sole, strap, belt, mic) – ohne o wie Vorlage */
  const B = PIDB(pre, {skin:o.skin || ['#f6d0b0', '#e0a882'], skinFlat:o.skinFlat || '#f2c8a4', skinDark:o.skinDark || '#c88a66', iris:o.iris || ['#d8ffd0', '#4ac080', '#145a38']});
  const {P, limb, star, gl, hand, cuff, u, f1, OL, TQ, PK, GD, SK} = B, LB = o.streak || '#8ad4ff', SH = o.sheen || '#7a8ad8', TOP = o.top || ['#a8e0ff', '#d4b8ff', '#ffb4e0'], PL = o.pl || [['#c4ecff', '#8cc8f4'], ['#ffd4ee', '#f4a0d0'], ['#c8fff0', '#88e4d4'], ['#e0d4ff', '#b8a4f4']];
  const defs = B.baseDefs + B.lg(pre + 'Hr', ...(o.hr || ['#4a3e66', '#14101e'])) + B.lg(pre + 'HrB', ...(o.hrB || ['#3a3052', '#0e0a16'])) + B.lg(pre + 'Boot', ...(o.boot || ['#ffffff', '#d8e4f6']))
    + `<linearGradient id="${pre}Top" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${TOP[0]}"/><stop offset=".5" stop-color="${TOP[1]}"/><stop offset="1" stop-color="${TOP[2]}"/></linearGradient>`
    + PL.map((c, i) => B.lg(pre + 'Pl' + (i + 1), ...c)).join('');
  /* lange Wellenhaare hinten (Körper-Koordinaten) */
  const hairBack = (y = 120) => `<g class="sgp-hairback">${P(`M48 44 Q38 56 41 70 Q36 80 40 90 Q35 100 39 ${y - 10} Q37 ${y - 4} 35 ${y} Q44 ${y + 1} 47 ${y - 6} L50 100 L74 100 L77 ${y - 6} Q80 ${y + 1} 89 ${y} Q87 ${y - 4} 85 ${y - 10} Q89 100 84 90 Q88 80 83 70 Q86 56 76 44Z`, u('HrB'), 1.9)}
    <path d="M42.4 66 Q39.6 78 42.4 88 Q38.6 98 41.6 108 M81.6 66 Q84.4 78 81.6 88 Q85.4 98 82.4 108" stroke="${SH}" stroke-width="1" fill="none" opacity=".45" stroke-linecap="round"/></g>`;
  /* Pony + Seitensträhnen (Kopf-Koordinaten), optional Haarband */
  const hairFront = (band = true, extra = '') => `<g class="sgp-hairfront">${P('M45.6 56 Q41.6 30 62 27.6 Q82.4 30 78.4 56 Q77 46 73.6 41 Q70 45 66 44.6 Q64 40 62 36.4 Q60 40 58 44.6 Q54 45 50.4 41 Q47 46 45.6 56Z', u('Hr'), 1.9)}
    ${P('M46 48 Q41 62 44 76 Q41.6 86 45 94 Q49.6 86 49 76 Q48 62 50.6 50Z', u('Hr'), 1.5)}${P('M78 48 Q83 62 80 76 Q82.4 86 79 94 Q74.4 86 75 76 Q76 62 73.4 50Z', u('Hr'), 1.5)}
    <path d="M77.6 52 Q81 64 78.4 76 Q80.4 84 78.6 90" stroke="${LB}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    ${band ? `<path d="M45 42 Q62 28.6 79 42" stroke="${OL}" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M45 42 Q62 28.6 79 42" stroke="${LB}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` : ''}
    ${gl('M51 36 Q55 31.6 60 30.6', .35, 1.1)}${extra}</g>`;
  /* Oberkörper: Haut, Holo-Crop-Top mit Trägern, Gürtel */
  const torso = `<g class="pi-tor">${P('M51.6 76 Q62 72.6 72.4 76 L71.4 88 Q70.4 93 71.4 98 H52.6 Q53.6 93 52.6 88Z', u('Sk'), 1.7)}
    <path d="M55.4 79 L57.6 72.6 M68.6 79 L66.4 72.6" stroke="${OL}" stroke-width="2.4"/><path d="M55.4 79 L57.6 72.6 M68.6 79 L66.4 72.6" stroke="${o.strap || '#c4dcff'}" stroke-width="1.1"/>
    ${P('M52.4 79.4 Q57 77.4 62 79 Q67 77.4 71.6 79.4 L71.2 87.6 Q62 89.8 52.8 87.6Z', u('Top'), 1.7)}${gl('M54.6 81 Q57 80 59.4 80.8', .45, .9)}
    <path d="M61.4 93.4 Q62 94.2 62.6 93.4" stroke="${B.SKD}" stroke-width=".8" fill="none"/>
    ${P('M52.2 96 Q62 98 71.8 96 L72 99.6 Q62 101.6 52 99.6Z', o.belt || '#6e6c86', 1.4)}${P('M60.2 96.6 H63.8 V100.2 H60.2Z', '#c4ccdc', .9)}</g>`;
  /* gestufter Holo-Faltenrock */
  const pleats = (y0, y1, xl0, xr0, xl1, xr1, n, k) => { let o = ''; for(let i = 0; i < n; i++){ const a0 = xl0 + (xr0 - xl0) * i / n, a1 = xl0 + (xr0 - xl0) * (i + 1) / n, b0 = xl1 + (xr1 - xl1) * i / n, b1 = xl1 + (xr1 - xl1) * (i + 1) / n;
      o += `<path d="M${f1(a0)} ${y0} L${f1(a1)} ${y0} L${f1(b1)} ${y1 + (i % 2 ? 0 : 1)} L${f1(b0)} ${y1 + (i % 2 ? 1 : 0)}Z" fill="${u('Pl' + ((i + k) % 4 + 1))}"/>`; } return o; };
  const tier = (y0, y1, xl0, xr0, xl1, xr1, n, k) => `${P(`M${xl0} ${y0} L${xr0} ${y0} L${xr1} ${y1} Q62 ${y1 + 2.6} ${xl1} ${y1}Z`, '#fff', 1.7)}${pleats(y0, y1, xl0, xr0, xl1, xr1, n, k)}
    <path d="M${xl1} ${y1} Q62 ${y1 + 2.6} ${xr1} ${y1}" stroke="${OL}" stroke-width="1.7" fill="none"/><path d="M${xl0} ${y0} L${xl1} ${y1} M${xr0} ${y0} L${xr1} ${y1}" stroke="${OL}" stroke-width="1.7"/>`;
  const skirt = (glitter = '') => `<g class="pi-skirtW"><g class="pi-skirt">${tier(104, 114.4, 48.6, 75.4, 43.4, 80.6, 12, 1)}${tier(99.4, 107.4, 52.4, 71.6, 49, 75, 9, 0)}${glitter}</g></g>`;
  /* klobige weiße Plateau-Schnürstiefel mit Holo-Schimmer */
  const boot = (cx, s, top = 133) => { const X = dx => f1(cx + s * dx);
    return P(`M${X(-4.8)} ${top} L${X(4.8)} ${top} L${X(5)} 146.6 Q${X(9.6)} 147.4 ${X(9.8)} 150.6 L${X(-5.4)} 150.6Z`, u('Boot'), 1.6)
      + P(`M${X(-6)} 150.2 L${X(10.4)} 150.2 L${X(10.4)} 156.6 L${X(-6)} 156.6Z`, o.sole || '#2a2438', 1.6) + `<path d="M${X(-5.8)} 153.4 L${X(10.2)} 153.4" stroke="#4a4462" stroke-width="1"/>`
      + `<path d="M${X(-4.6)} ${top + 3} Q${X(0)} ${top + 1.4} ${X(4.6)} ${top + 3}" stroke="${u('Holo')}" stroke-width="2.4" fill="none"/>`
      + [0, 4, 8].map(d => `<path d="M${X(-2)} ${top + 6 + d} L${X(2)} ${top + 8 + d} M${X(2)} ${top + 6 + d} L${X(-2)} ${top + 8 + d}" stroke="#8a8aa8" stroke-width=".8"/>`).join('')
      + `<path d="M${X(5.6)} 148.2 Q${X(8)} 148.6 ${X(9)} 149.8" stroke="${PK}" stroke-width="1.2" fill="none" opacity=".8"/>${gl(`M${X(-3.4)} ${top + 4} L${X(-3.4)} ${top + 12}`, .3, .8)}`; };
  const legs = `<g class="pi-legs">${limb('M57.8 110 L57 140', 6.2, u('Sk'))}${limb('M66.2 110 L67 140', 6.2, u('Sk'))}${boot(57, -1)}${boot(67, 1)}</g>`;
  const bangle = (x, y, a = 0) => `<g transform="rotate(${a} ${x} ${y})"><path d="M${x - 2.8} ${y} L${x + 2.8} ${y}" stroke="${OL}" stroke-width="3.2" stroke-linecap="round"/><path d="M${x - 2.6} ${y} L${x + 2.6} ${y}" stroke="${PK}" stroke-width="1.2" stroke-linecap="round"/><path d="M${x - 2.6} ${y + 1.6} L${x + 2.6} ${y + 1.6}" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/><path d="M${x - 2.4} ${y + 1.6} L${x + 2.4} ${y + 1.6}" stroke="${LB}" stroke-width="1" stroke-linecap="round"/></g>`;
  /* Hüft-Arm (Bildseite rechts) und Mikro-Arm (Bildseite links) wie in der Vorlage */
  const armHip = `<g class="sgp-hiparm">${limb('M72.4 78.4 Q80.6 84.4 81.4 89.4 Q78.6 95.6 73 98.4', 4.8, u('Sk'))}${bangle(77.6, 94.2, 40)}${hand(72.6, 98.4, 3)}</g>`;
  const armMic = `<g class="sgp-micarm">${limb('M51.6 78.4 Q44 86 44.6 91.6 Q47.4 82 49.4 75.6', 4.8, u('Sk'))}${bangle(46.4, 84.6, -70)}
    ${B.handMic(49.6, 74.4, 52.6, 67.2, o.mic || LB)}${hand(49.4, 75.4, 3)}</g>`;
  return {B, defs, LB, o, hairBack, hairFront, torso, skirt, tier, legs, boot, bangle, armHip, armMic};
};
