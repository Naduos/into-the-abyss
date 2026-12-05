/* === Pop Idol (05.12., Modell M nach Nutzer-Vorlage 2, eingehängt über ev2/art4.py): Lederjacke + Kopfhörer, Gürtel-Strahler (Spotlight), Schallwellen am Mikro, Noten (Cheer).
   Enthält Figur (SPEC_ART/SPEC_ART_BASE), Idle (popidol.css), Ruhe-Moment, Angriffe (ATK_DEFS), Cheer-/Spotlight-/Star-Power-Geste, Treffer-Reaktion, Tod a4idolM.
   Alles nur Optik: Hooks lesen den Zustand, ändern ihn nie; PREVIEW/FASTFWD ohne Effekte. Klänge in popidol_snd.py. === */
/* Grundbau (Kopf in Kopf-Koordinaten, um 62/70 verkleinert, Gesicht, Handmikro, Hilfsfunktionen) */
const PIDB = (pre, o = {}) => {
  const {sv, lg, shadow} = A3, f1 = v => (+v).toFixed(1), id = n => pre + n, u = n => `url(#${pre}${n})`;
  const OL = '#160c22', SK = o.skinFlat || '#ffdcc4', SKD = o.skinDark || '#d9a088', TQ = '#3ee0d0', TQD = '#1a9aa0', PK = '#ff5aa8', GD = '#ffd84a', BL = '#4c80f4';
  const HS = .8, HO = [62, 70];
  const holo = (n, dir = 0) => `<linearGradient id="${id(n)}" x1="0" y1="0" x2="${dir ? 0 : 1}" y2="${dir ? 1 : 0}"><stop offset="0" stop-color="#8ff2ff"/><stop offset=".33" stop-color="#ffa6dc"/><stop offset=".66" stop-color="#cdb0ff"/><stop offset="1" stop-color="#b0ffe0"/></linearGradient>`;
  const baseDefs = lg(id('Sk'), ...(o.skin || ['#ffe2cc', '#f2bea0'])) + lg(id('Mic'), '#f4f6ff', '#9aa8c8') + holo('Holo') + holo('HoloV', 1)
    + `<radialGradient id="${id('Iris')}" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="${(o.iris || [])[0] || '#b8fff4'}"/><stop offset=".6" stop-color="${(o.iris || [])[1] || '#1ab8b0'}"/><stop offset="1" stop-color="${(o.iris || [])[2] || '#0a5060'}"/></radialGradient>`;
  const P = (d, fill, sw = 1.7, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 2.8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const star = (x, y, s, fill, sw = .9) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -4 L1.2 -1.2 L4 -1.2 L1.8 .7 L2.6 3.6 L0 2 L-2.6 3.6 L-1.8 .7 L-4 -1.2 L-1.2 -1.2Z" fill="${fill}" stroke="${OL}" stroke-width="${f1(sw / s)}" stroke-linejoin="round"/>`;
  const gl = (d, o = .35, w = .9) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${o}" stroke-linecap="round"/>`;
  const hand = (x, y, r = 3.1) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 1.06)}" fill="${SK}" stroke="${OL}" stroke-width="1.2"/>`;
  const cuff = (x0, y0, x1, y1, col = TQ) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${OL}" stroke-width="3.8" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${col}" stroke-width="2.1" stroke-linecap="round"/>`;
  /* Gesicht in Kopf-Koordinaten (vor dem Verkleinern): Mandelaugen türkis, Brauen, kleiner Mund */
  const eye = (x, m, cls) => { const X = dx => f1(x + m * dx);
    return `<g class="${cls}"><path d="M${X(-3)} 51.4 Q${X(0)} 48.2 ${X(3.2)} 50.8 Q${X(.4)} 54 ${X(-3)} 51.4Z" fill="#fff"/><circle cx="${X(.2)}" cy="51.2" r="2" fill="${u('Iris')}"/><circle cx="${X(.2)}" cy="51.4" r=".8" fill="#0a2430"/><circle cx="${X(.9)}" cy="50.5" r=".6" fill="#fff"/>
    <path d="M${X(-3.2)} 51.2 Q${X(0)} 47.8 ${X(3.4)} 50.6 L${X(4.4)} 49.6" stroke="${OL}" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; };
  const face = (brow = '#3a1c5a') => `${P('M47 48 Q46.4 33 62 31 Q77.6 33 77 48 Q76.6 59 69 65.6 Q62 70 55 65.6 Q47.4 59 47 48Z', u('Sk'), 2)}
    ${eye(55.2, -1, 'sgp-eyeL')}${eye(68.8, 1, 'sgp-eyeR')}<path class="pi-wink" d="M65.6 51.6 Q68.8 49 72 51.6" stroke="${OL}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0"/>
    <path d="M51.2 46.2 Q54.6 44.4 58 46 M66 46 Q69.4 44.4 72.8 46.2" stroke="${brow}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M62 52.6 Q61 56.6 62.4 57.6 Q63.4 58 63.8 57.2" stroke="#b8704e" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <ellipse cx="52.6" cy="57" rx="2.4" ry="1.2" fill="#ff7a9a" opacity=".35"/><ellipse cx="71.4" cy="57" rx="2.4" ry="1.2" fill="#ff7a9a" opacity=".35"/>
    <g class="sgp-mouth-sing"><path d="M59 60.6 Q62 59.8 65 60.6 Q64.4 64.2 62 64.4 Q59.6 64.2 59 60.6Z" fill="#a8284e" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/><path d="M59.6 60.8 Q62 60.2 64.4 60.8 L64.2 61.6 Q62 61.2 59.8 61.6Z" fill="#fff"/></g>
    <g class="sgp-mouth-smile" opacity="0"><path d="M58.6 60.8 Q62 63.6 65.4 60.8" stroke="#a8284e" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
    <g class="pi-mouthO" opacity="0"><ellipse cx="62" cy="62" rx="1.6" ry="2" fill="#a8284e" stroke="${OL}" stroke-width=".7"/></g>`;
  /* Kopfgruppe: back/front in Kopf-Koordinaten, wird verkleinert */
  const head = (back, front, extra = '') => `<g class="pi-headW"><g class="sgp-head"><g transform="translate(${HO[0]} ${HO[1]}) scale(${HS}) translate(${-HO[0]} ${-HO[1]})">${back}${face()}${front}</g>${extra}</g></g>`;
  /* Haare hinten getrennt hinter den Körper legen (gleiche Verkleinerung) */
  const behind = back => `<g transform="translate(${HO[0]} ${HO[1]}) scale(${HS}) translate(${-HO[0]} ${-HO[1]})">${back}</g>`;
  /* Punkt aus Kopf-Koordinaten in Körper-Koordinaten */
  const hp = (x, y) => [HO[0] + (x - HO[0]) * HS, HO[1] + (y - HO[1]) * HS];
  const neck = (choker = PK) => `${P('M58.8 64 H65.2 V76 Q62 77.6 58.8 76Z', u('Sk'), 1.5)}${choker ? `<path d="M58.6 71.6 Q62 73 65.4 71.6" stroke="${OL}" stroke-width="2.6" fill="none"/><path d="M58.6 71.6 Q62 73 65.4 71.6" stroke="${choker}" stroke-width="1.3" fill="none"/>` : ''}`;
  /* Handmikro: Griff von (x0,y0) zur Kugel (x1,y1) */
  const handMic = (x0, y0, x1, y1, col = '#ff8ac8') => { const a = Math.atan2(y1 - y0, x1 - x0), cx = x1 + Math.cos(a) * 3.4, cy = y1 + Math.sin(a) * 3.4;
    return `<g class="sgp-mic"><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${OL}" stroke-width="5.4" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="${f1(cx)}" cy="${f1(cy)}" r="3.6" fill="${u('Mic')}" stroke="${OL}" stroke-width="1.3"/><path d="M${f1(cx - 3)} ${f1(cy)} Q${f1(cx)} ${f1(cy - 1.6)} ${f1(cx + 3)} ${f1(cy + .4)} M${f1(cx)} ${f1(cy - 3)} Q${f1(cx + 1)} ${f1(cy)} ${f1(cx - .4)} ${f1(cy + 3)}" stroke="#6a7698" stroke-width=".6" fill="none"/>
    <circle cx="${f1(cx - 1.2)}" cy="${f1(cy - 1.3)}" r=".7" fill="#fff" opacity=".7"/></g>`; };
  const glints = pts => `<g class="pi-glint" fill="#fff">${pts.map(([x, y, b]) => `<path transform="translate(${x} ${y})" d="M0 -2 L.5 -.5 L2 0 L.5 .5 L0 2 L-.5 .5 L-2 0 L-.5 -.5Z" opacity="0"><animate attributeName="opacity" values="0;.8;0;0" keyTimes="0;.08;.18;1" dur="3.4s" begin="${b}s" repeatCount="indefinite"/></path>`).join('')}</g>`;
  return {sv, lg, shadow, f1, id, u, OL, SK, SKD, TQ, TQD, PK, GD, BL, holo, baseDefs, P, limb, star, gl, hand, cuff, face, head, behind, hp, neck, handMic, glints};
};

/* Haar-, Körper- und Armbausteine (Farben über ROSE_OPT) */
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

/* Farbwelt: pinke Haare mit hohen Zöpfen, schwarzes Crop-Shirt, senfgelber Rock, Choker-Stern, Gürtel-Strahler, Schallwellen, Noten */
const ROSE_OPT = {skin:['#ffe4d2', '#f4c0a4'], skinFlat:'#fad2bc', skinDark:'#d89a80', iris:['#ffe0b0', '#b8743a', '#4a2410'],
  hr:['#ff7aa8', '#d0306a'], hrB:['#f05a90', '#9a1e4c'], sheen:'#ffc4dc', streak:'#3ee0d0', top:['#34324a', '#1e1c2a', '#14121c'],
  pl:[['#ffe066', '#e8b020'], ['#34324a', '#16141e'], ['#ffd84a', '#d89c18'], ['#5ef0e0', '#1aa4a8']], boot:['#3e3c56', '#16141e'], sole:'#0e0c14', strap:'#3ee0d0', belt:'#c4ccdc', mic:'#3ee0d0'};
const ROSE = (pre) => {
  const R = RIBI(pre, ROSE_OPT), B = R.B, {P, limb, star, gl, u, f1, OL, TQ, PK, GD} = B, BK = '#1e1c2a', BK2 = '#34324a', SKN = '#fad2bc';
  const defs = R.defs + B.lg(pre + 'Ye', '#ffe066', '#e0a420') + B.lg(pre + 'Bk', '#3a3852', '#14121c')
    + `<radialGradient id="${pre}Glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></radialGradient>`
    + `<linearGradient id="${pre}Beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity="0"/><stop offset=".3" stop-color="#fff6d8" stop-opacity=".16"/><stop offset="1" stop-color="#fff6d8" stop-opacity=".03"/></linearGradient>`
    + `<linearGradient id="${pre}Beam2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6b0" stop-opacity=".5"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></linearGradient>`;
  /* kleine hohe Zöpfe oben (Kopf-Koordinaten) */
  const tufts = [false, true].map(m => { const X = x => f1(m ? 124 - x : x);
    return P(`M${X(53)} 31 Q${X(45)} 19 ${X(36)} 22 Q${X(30)} 26 ${X(31)} 36 Q${X(34)} 31 ${X(38.4)} 30.4 Q${X(36)} 34 ${X(37)} 39 Q${X(42)} 32 ${X(49.4)} 35Z`, u('Hr'), 1.6)
      + `<path d="M${X(51)} 27.6 L${X(54.4)} 31.6" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/><path d="M${X(51)} 27.6 L${X(54.4)} 31.6" stroke="${TQ}" stroke-width="1.8" stroke-linecap="round"/>`; }).join('');
  /* Handschuh (fingerlos): schwarze Hand, Hautfarbene Fingerspitzen */
  const glove = (x, y, r = 3.2, a = 0) => `<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 1.06)}" fill="${BK}" stroke="${OL}" stroke-width="1.2"/><path d="M${f1(x - r * .7)} ${f1(y - r * .55)} Q${x} ${f1(y - r * 1.25)} ${f1(x + r * .7)} ${f1(y - r * .55)}" stroke="${SKN}" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="${f1(x + r * .3)}" cy="${f1(y + r * .2)}" r=".6" fill="#9aa6bc"/></g>`;
  /* Choker mit leuchtendem Stern-Anhänger (Star Power) */
  const choker = `<path d="M58.4 71.4 Q62 73 65.6 71.4" stroke="${OL}" stroke-width="3.2" fill="none"/><path d="M58.4 71.4 Q62 73 65.6 71.4" stroke="${BK2}" stroke-width="1.8" fill="none"/>
    <circle cx="62" cy="75" r="4" fill="url(#${pre}Glow)"/>${star(62, 75, .5, GD, .7)}`;
  /* schwarzes Crop-Shirt mit türkiser Stern-Grafik */
  const tee = `<g class="pi-tor">${P('M51.6 76 Q62 72.6 72.4 76 L71.4 88 Q70.4 93 71.4 98 H52.6 Q53.6 93 52.6 88Z', u('Sk'), 1.7)}<path d="M61.4 93.4 Q62 94.2 62.6 93.4" stroke="${B.SKD}" stroke-width=".8" fill="none"/>
    ${P('M51.2 77 Q62 73.2 72.8 77 L72.2 89.2 Q62 91.4 51.8 89.2Z', BK, 1.7)}<path d="M57.6 75 Q62 78.2 66.4 75" stroke="${TQ}" stroke-width="1" fill="none"/>
    <path d="M54.6 86.4 Q58 84.4 62 86.4 Q66 88.4 69.4 86.4" stroke="${TQ}" stroke-width="1.2" fill="none"/>${star(62, 82.2, .85, `url(#${pre}Holo)`, .9)}${gl('M53.6 79.6 Q55 78.6 57 78.4', .25, .9)}</g>`;
  const sleeve = m => { const X = x => f1(m ? 124 - x : x); return P(`M${X(45.4)} 82.4 Q${X(44.4)} 75.8 ${X(50.4)} 75 Q${X(55)} 75.2 ${X(55.2)} 79.4 Q${X(50.6)} 83.6 ${X(45.4)} 82.4Z`, BK, 1.5) + `<path d="M${X(46)} 81.6 Q${X(50.4)} 83.2 ${X(54.4)} 80.2" stroke="${TQ}" stroke-width="1" fill="none"/>`; };
  /* senfgelber Minirock mit Silberkette */
  const chainLinks = (() => { let o = ''; for(let i = 0; i <= 10; i++){ const t = i / 10, x = (1 - t) * (1 - t) * 50.4 + 2 * (1 - t) * t * 60 + t * t * 73.4, y = (1 - t) * (1 - t) * 101.4 + 2 * (1 - t) * t * 113 + t * t * 102;
      o += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.2" ry=".8" transform="rotate(${i % 2 ? 30 : -30} ${f1(x)} ${f1(y)})" fill="none" stroke="${OL}" stroke-width="1.3"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.2" ry=".8" transform="rotate(${i % 2 ? 30 : -30} ${f1(x)} ${f1(y)})" fill="none" stroke="#dfe6f4" stroke-width=".6"/>`; } return o; })();
  const skirt = `<g class="pi-skirtW"><g class="pi-skirt">${P('M52.2 97.4 L71.8 97.4 L76 114.6 Q62 117.4 48 114.6Z', u('Ye'), 1.8)}
    ${P('M52.2 97 Q62 98.8 71.8 97 L72.2 100.6 Q62 102.4 51.8 100.6Z', '#f0c030', 1.4)}<path d="M57.4 101.6 L55.4 115.4 M66.6 101.6 L68.6 115.4 M56 104 Q58.6 105.6 60.4 103.6" stroke="#a87410" stroke-width=".9" fill="none" opacity=".7"/>
    ${gl('M54.6 103 L51.6 112', .3, 1)}${chainLinks}</g></g>`;
  /* Spielstil-Motive */
  const note = (x, y, s = 1, col = TQ) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-7 L4.6 -8.4 V-1.4" stroke="${OL}" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M0 0 V-7 L4.6 -8.4 V-1.4" stroke="${col}" stroke-width="1" fill="none" stroke-linejoin="round"/>
    <ellipse cx="-1.4" cy=".4" rx="1.8" ry="1.3" fill="${col}" stroke="${OL}" stroke-width=".9"/><ellipse cx="3.2" cy="-1" rx="1.8" ry="1.3" fill="${col}" stroke="${OL}" stroke-width=".9"/></g>`;
  const heart = (x, y, s = 1, col = PK) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 2.6 Q-3.6 0 -3.2 -1.6 Q-2.6 -3.4 0 -1.8 Q2.6 -3.4 3.2 -1.6 Q3.6 0 0 2.6Z" fill="${col}" stroke="${OL}" stroke-width="${f1(1 / s)}" stroke-linejoin="round"/>`;
  const waves = (x, y, a = 0, col = TQ) => `<g class="pi-waves" transform="rotate(${a} ${x} ${y})" fill="none" stroke-linecap="round"><path d="M${x + 3} ${y - 3} Q${x + 5} ${y} ${x + 3} ${y + 3}" stroke="${col}" stroke-width="1.2" opacity=".75"/><path d="M${x + 5.6} ${y - 4.6} Q${x + 8.4} ${y} ${x + 5.6} ${y + 4.6}" stroke="${col}" stroke-width="1.1" opacity=".5"/></g>`;
  const glowStar = (x, y, s = 1) => `<circle cx="${x}" cy="${y}" r="${f1(6 * s)}" fill="url(#${pre}Glow)"/>${star(x, y, s, GD, 1)}`;
  const sparks = pts => pts.map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -2.4 L.6 -.6 L2.4 0 L.6 .6 L0 2.4 L-.6 .6 L-2.4 0 L-.6 -.6Z" fill="${GD}" opacity=".85"/>`).join('');
  const lightRing = `<ellipse class="pi-ring" cx="62" cy="157" rx="30" ry="6.4" fill="none" stroke="${TQ}" stroke-width="1.6" opacity=".55"/><ellipse cx="62" cy="157" rx="26" ry="5" fill="none" stroke="#fff" stroke-width=".7" opacity=".35"/>`;
  const beltLight = (x, y, d = 1) => `<g class="pi-beltlight"><path d="M${x - 2.4} ${y - 3.4} L${x + d * 8 - 8} ${y - 30} L${x + d * 8 + 8} ${y - 30} L${x + 2.4} ${y - 3.4}Z" fill="url(#${pre}Beam2)"/>
    ${P(`M${x - 3.2} ${y - 3.4} L${x + 3.2} ${y - 3.4} L${x + 2.4} ${y + 3.4} L${x - 2.4} ${y + 3.4}Z`, '#4a4866', 1.3)}<path d="M${x - 2.4} ${y + .4} H${x + 2.4}" stroke="${TQ}" stroke-width="1"/><ellipse cx="${x}" cy="${y - 3.4}" rx="3.2" ry="1.3" fill="#fff6b0" stroke="${OL}" stroke-width=".9"/></g>`;
  /* Arme */
  const armMic = (col = TQ) => `<g class="sgp-micarm">${limb('M51.6 78.4 Q44 86 44.6 91.6 Q47.4 82 49.4 75.6', 4.8, u('Sk'))}${sleeve(false)}${R.bangle(46.4, 84.6, -70)}
    ${B.handMic(49.6, 74.4, 52.6, 67.2, col)}${glove(49.4, 75.4, 3.1, -20)}</g>`;
  const armPeace = `<g class="sgp-hiparm">${limb('M72.4 78.4 Q82.4 82 84 77 Q84 70.6 81.4 66.4', 4.8, u('Sk'))}${sleeve(true)}
    ${limb('M79.6 62 L78.4 56.6', 1.8, SKN)}${limb('M82 62 L83.6 56.8', 1.8, SKN)}${glove(80.8, 64, 3.1)}</g>`;
  const armHip = `<g class="sgp-hiparm">${limb('M72.4 78.4 Q80.6 84.4 81.4 89.4 Q78.6 95.6 73 98.4', 4.8, u('Sk'))}${sleeve(true)}${R.bangle(77.6, 94.2, 40)}${glove(72.6, 98.4, 3)}</g>`;
  return Object.assign({}, R, {R, defs, BK, BK2, SKN, tufts, glove, choker, tee, sleeve, skirt, note, heart, waves, glowStar, sparks, lightRing, beltLight, armMic, armPeace, armHip});
};

/* Figur: offene Lederjacke mit Holo-Nieten, türkise Kopfhörer um den Hals, Handmikro, Hand in der Hüfte. Drehpunkte micarm 51.6/78.4, hiparm 72.4/78.4 */
const B4_PI = (() => {
const R = ROSE('pm'), B = R.B, {P, limb, star, gl, u, f1, OL, TQ, PK, GD} = B;
const stud = (x, y) => `<circle cx="${x}" cy="${y}" r="1" fill="${u('Holo')}" stroke="${OL}" stroke-width=".6"/>`;
const jacket = `<g class="pm-jacket">${P('M48.6 79 Q52.6 74.6 58.4 75 L59.4 80 L57.4 97.4 L50.4 97.4 Q48.8 88 48.6 79Z', u('Bk'), 1.8)}${P('M75.4 79 Q71.4 74.6 65.6 75 L64.6 80 L66.6 97.4 L73.6 97.4 Q75.2 88 75.4 79Z', u('Bk'), 1.8)}
  ${P('M58.4 75 L60.4 80 L56 85.4 L55.4 77Z', R.BK2, 1.2)}${P('M65.6 75 L63.6 80 L68 85.4 L68.6 77Z', R.BK2, 1.2)}${gl('M50.8 82 Q50.6 88 51.2 94', .25, 1)}
  <path d="M70.6 86 L70.6 95" stroke="#9aa6bc" stroke-width="1" stroke-dasharray="1 .7"/></g>`;
const shoulders = '<g class="pm-shoulders">' + [false, true].map(m => { const X = x => f1(m ? 124 - x : x); return P(`M${X(44.6)} 82 Q${X(44)} 75.6 ${X(50)} 75 Q${X(55)} 75.4 ${X(55.4)} 79.4 Q${X(50.6)} 83.2 ${X(44.6)} 82Z`, u('Bk'), 1.6) + stud(+X(47.6), 77.6) + stud(+X(51.2), 75.8); }).join('') + '</g>';
const phones = `<g class="pi-phones"><g class="pm-band"><path d="M55 73 Q62 80.6 69 73" stroke="${OL}" stroke-width="3" fill="none"/><path d="M55 73 Q62 80.6 69 73" stroke="#e4ecff" stroke-width="1.4" fill="none"/></g>
  ${P('M51.4 71.4 Q55 69.6 57.4 72.4 L56.8 77 Q53.2 78.6 51.2 76Z', TQ, 1.4)}${P('M72.6 71.4 Q69 69.6 66.6 72.4 L67.2 77 Q70.8 78.6 72.8 76Z', TQ, 1.4)}
  <circle cx="54.4" cy="74.2" r="1.2" fill="${PK}"/><circle cx="69.6" cy="74.2" r="1.2" fill="${PK}"/></g>`;
/* Kopfhörer auf den Ohren (Kopf-Koordinaten, nur im Ruhe-Moment sichtbar) und geschlossene Augen (Ruhe/Treffer) */
const phonesUp = `<g class="pm-phonesUp" opacity="0"><path d="M44.4 52 Q42 25 62 23.6 Q82 25 79.6 52" stroke="${OL}" stroke-width="3.4" fill="none"/><path d="M44.4 52 Q42 25 62 23.6 Q82 25 79.6 52" stroke="#e4ecff" stroke-width="1.6" fill="none"/>
  <ellipse cx="45.4" cy="54.6" rx="3.4" ry="4.8" fill="${TQ}" stroke="${OL}" stroke-width="1.5"/><ellipse cx="78.6" cy="54.6" rx="3.4" ry="4.8" fill="${TQ}" stroke="${OL}" stroke-width="1.5"/><circle cx="45.4" cy="54.6" r="1.4" fill="${PK}"/><circle cx="78.6" cy="54.6" r="1.4" fill="${PK}"/></g>`;
const eyesC = `<g class="pm-eyesC" opacity="0"><ellipse cx="55.2" cy="51" rx="4" ry="3.2" fill="#fad2bc"/><ellipse cx="68.8" cy="51" rx="4" ry="3.2" fill="#fad2bc"/><path d="M51.8 51.4 Q55.2 48.6 58.6 51.4 M65.4 51.4 Q68.8 48.6 72.2 51.4" stroke="${OL}" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>`;
const armMic = `<g class="sgp-micarm">${limb('M51.6 78.4 Q44 86 44.6 91.6 Q47.4 82 49.4 75.6', 5.4, u('Bk'))}${B.handMic(49.6, 74.4, 52.6, 67.2, TQ)}${R.glove(49.4, 75.4, 3.1, -20)}</g>`;
const armHip = `<g class="sgp-hiparm">${limb('M72.4 78.4 Q80.6 84.4 81.4 89.4 Q78.6 95.6 73 98.4', 5.4, u('Bk'))}${R.glove(72.6, 98.4, 3)}</g>`;
const body = `${B.shadow(34)}<g class="pi-bob"><g class="sgp-body">${R.hairBack(128)}${R.legs}${R.skirt}${R.tee}${jacket}${R.beltLight(52.6, 105, -1)}${B.neck(null)}<g class="pm-choker">${R.choker}</g>${phones}${shoulders}${armHip}
  ${B.head('', R.hairFront(false, R.tufts + phonesUp + eyesC))}${armMic}${R.waves(55, 64, -60)}<g class="pm-notes">${R.note(86, 50, .8)}${R.note(92, 66, .6, PK)}</g>${B.glints([[69, 88, 0], [50, 110, 1.2], [44, 80, 2.4]])}</g></g>`;
return {svg:B.sv(body, R.defs, 1.14)}; })();

SPEC_ART.popidol = B4_PI.svg; try { SPEC_ART_BASE.popidol = B4_PI.svg; } catch(e){}

const PM4 = {TQ:'#3ee0d0', PK:'#ff5aa8', YE:'#ffd84a', LT:'#fff6b0', K:1.14, SH:[51.6, 78.4], HP:[72.4, 78.4], HEAD:[62, 70], HAND:[49.4, 75.4], MIC:[53.6, 64], LIGHT:[52.6, 108]};
const pm4On = h => !!(h && h.spec === 'popidol' && h.el && a3Svg(h) && a3Q(h, '.pm-jacket'));
const pm4Off = () => (typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD);
const pm4StarSvg = (c, sz, glow = true) => `<svg viewBox="-26 -26 52 52" width="${sz}" height="${sz}" style="overflow:visible${glow ? `;filter:drop-shadow(0 0 5px ${c})` : ''}"><polygon points="${AX.star(5, 22, 9, 0)}" fill="${c}" stroke="#2a1608" stroke-width="2.4" stroke-linejoin="round"/><polygon points="${AX.star(5, 11, 4.6, 0)}" fill="#fff" opacity=".55"/></svg>`;
const pm4WaveSvg = (c, sz) => `<svg viewBox="-30 -30 60 60" width="${sz}" height="${sz}" style="overflow:visible;filter:drop-shadow(0 0 4px ${c})"><g fill="none" stroke-linecap="round"><path d="M-12 -14 Q-2 0 -12 14" stroke="#fff" stroke-width="3.4"/><path d="M-2 -21 Q12 0 -2 21" stroke="${c}" stroke-width="3.4" opacity=".85"/><path d="M8 -27 Q26 0 8 27" stroke="${c}" stroke-width="3" opacity=".5"/></g></svg>`;
const pm4Heart = (c, sz) => `<svg viewBox="-10 -10 20 20" width="${sz}" height="${sz}"><path d="M0 6.4 Q-8.6 0 -7.6 -3.8 Q-6 -8 0 -4.2 Q6 -8 7.6 -3.8 Q8.6 0 0 6.4Z" fill="${c}" stroke="#2a0a18" stroke-width="1.6" stroke-linejoin="round"/><path d="M-4.6 -4.4 Q-3 -5.6 -1.8 -4.4" stroke="#fff" stroke-width="1.2" fill="none" opacity=".6" stroke-linecap="round"/></svg>`;
const pm4Mouth = (h, D, from = .1, to = .85) => { const sing = a3Q(h, '.sgp-mouth-sing'), smile = a3Q(h, '.sgp-mouth-smile'); if(!sing || !smile) return;
  sing.animate([{opacity:1}, {opacity:0, offset:from}, {opacity:0, offset:to}, {opacity:1}], D); smile.animate([{opacity:0}, {opacity:1, offset:from}, {opacity:1, offset:to}, {opacity:0}], D); };
const pm4Glow = (el, c, D, at = .4, k = 1.6) => el && el.animate([{filter:'none'}, {filter:`brightness(${k}) drop-shadow(0 0 3px ${c})`, offset:at}, {filter:'none'}], D);

/* ---------- Angriffs-Haltung (Einzel/Multi: kurzer Mikro-Stoß, Area: Bühnen-Drop, Pierce: gestreckter Mikro-Arm) ---------- */
function pm4Cast(h, o){ if(pm4Off() || !pm4On(h)) return;
  const q = s => a3Q(h, s), g = o.last ? 1.15 : 1, r = v => (v * g).toFixed(1);
  const mode = h._pmPierce ? 'pierce' : o.area ? 'area' : 'hit';
  if(mode === 'area'){
    const D = 640;
    a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:'rotate(30deg) translate(0,-3px)', offset:.28, easing:'ease-out'}, {transform:'rotate(24deg) translate(0,-2px)', offset:.62}, {transform:'none'}], D);
    a3An(q('.sgp-hiparm'), ...PM4.HP, [{transform:'none'}, {transform:'rotate(-18deg)', offset:.3}, {transform:'rotate(-12deg)', offset:.62}, {transform:'none'}], D);
    a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:'translateY(-2.5px)', offset:.26, easing:'ease-in'}, {transform:'scale(1.05,.93)', offset:.42, easing:'ease-out'}, {transform:'scale(.99,1.02)', offset:.6}, {transform:'none'}], D);
    a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:'rotate(-5deg)', offset:.26}, {transform:'rotate(4deg) translateY(1px)', offset:.44}, {transform:'none'}], D);
    pm4Glow(q('.pi-beltlight'), PM4.LT, D, .42, 2.2); pm4Glow(q('.pm-choker'), PM4.YE, D, .42, 1.8);
  } else if(mode === 'pierce'){
    const D = 620;
    a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:'rotate(36deg) translate(2px,-1px)', offset:.22, easing:'ease-out'}, {transform:'rotate(36deg) translate(3px,-1px)', offset:.7}, {transform:'none'}], D);
    a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:'skewX(2.5deg) translateX(-1.5px)', offset:.24}, {transform:'skewX(2deg) translateX(-1px)', offset:.7}, {transform:'none'}], D);
    a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:'rotate(-3deg)', offset:.24}, {transform:'rotate(-3deg)', offset:.7}, {transform:'none'}], D);
    pm4Glow(q('.sgp-mic'), PM4.TQ, D, .3, 1.8);
  } else {
    const D = 330, a = (o.n || 0) % 2 ? 15 : 21;
    a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:`rotate(${r(a)}deg) translate(1px,-1px)`, offset:.35, easing:'ease-out'}, {transform:'none'}], D);
    a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:`translateX(${r(-1.6)}px) rotate(-1deg)`, offset:.35}, {transform:'none'}], D);
    a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:`rotate(${(o.n || 0) % 2 ? 3 : -2}deg)`, offset:.35}, {transform:'none'}], D);
  }
  const w = q('.pi-waves'); if(w) w.animate([{opacity:1, filter:'none'}, {opacity:1, filter:`brightness(1.8) drop-shadow(0 0 2px ${PM4.TQ})`, offset:.3}, {opacity:1, filter:'none'}], 420);
}

/* ---------- Angriffe ---------- */
ATK_DEFS.popidol = {cols:() => [PM4.TQ, PM4.PK], snd:'sgmic', travel:true,
  band:(h, n) => ({c1:PM4.TQ, c2:PM4.PK, h:46, cls:'pm-drop-band'}),
  core(h, t, o){ const s = o.big ? 1.3 : 1, d = o.delay || 0, c = (o.n || 0) % 2 ? PM4.TQ : PM4.PK, multi = (h._gxHitsTotal || 0) > 1;
    if(!o.from && !o.i) try { pm4Cast(h, o); } catch(e){}
    if(o.area){                                                       // Bühnen-Drop: Bass-Druckwelle am Boden + Lichtblitz
      AX.ring(t, PM4.TQ, 96 * s, {at:'feet', flat:true, delay:d, dur:560, s:2.2}); AX.ring(t, PM4.PK, 62 * s, {delay:d + 70, dur:420});
      AX.burst(t, '#fff', 58 * s, {delay:d, core:PM4.LT, n:10}); AX.flash(t, PM4.LT, {delay:d, b:2.1});
      AX.sparks(t, [PM4.YE, PM4.TQ, '#fff'], 6, {dir:-Math.PI / 2, spread:2.2, dist:40 * s, sz:3.5, shape:'glint', delay:d, dur:560}); AX.knock(t, 6 * s, {delay:d, y:3});
      if(!o.i){ const st = document.getElementById('stage');
        if(st){ st.animate([{transform:'translate(0,0)'}, {transform:'translate(0,3px)'}, {transform:'translate(0,-2px)'}, {transform:'translate(0,1px)'}, {transform:'translate(0,0)'}], {duration:320, delay:40, composite:'add'});
          st.animate([{filter:'none'}, {filter:'brightness(1.28) saturate(1.1)', offset:.18}, {filter:'none'}], {duration:420, delay:40}); } }
      return; }
    if(o.from){                                                       // Pierce, zweites Ziel: Laser endet hier
      AX.icon(t, pm4WaveSvg(PM4.PK, 60 * s), [{transform:'translateX(-20px) scale(.5)', opacity:0}, {transform:'translateX(-4px) scale(1)', opacity:1, offset:.4}, {transform:'translateX(10px) scale(1.2)', opacity:0}], 380, {delay:d, z:28});
      AX.ring(t, PM4.TQ, 70 * s, {delay:d, dur:380}); AX.burst(t, PM4.TQ, 52 * s, {delay:d, core:'#fff', n:8}); AX.flash(t, PM4.TQ, {delay:d, b:1.7}); AX.knock(t, 6 * s, {delay:d}); return; }
    if(h._pmPierce){                                                  // Pierce: fokussierter Schall-Laser durch beide Ziele
      AX.streak(h, h._pmPierce, `<i class="pm-laser"></i>`, {h:10, dur:460, c:PM4.TQ, ease:'cubic-bezier(.2,0,.3,1)'});
      AX.streak(h, h._pmPierce, `<i class="pm-wave thin" style="--c:${PM4.PK}"></i>`, {h:24, delay:40, dur:460, c:PM4.PK});
      AX.ring(t, PM4.TQ, 56 * s, {delay:d + 120, dur:340}); AX.burst(t, PM4.TQ, 46 * s, {delay:d + 120, core:'#fff', n:8}); AX.flash(t, PM4.TQ, {delay:d + 120, b:1.6}); AX.knock(t, 5 * s, {delay:d + 120}); return; }
    /* Einzel: breite Schallwelle; Multi (Beat-Salve): schmalere Wellen + Beat-Note, Farbe wechselt, letzter Treffer mit Stern */
    AX.streak(h, t, `<i class="pm-wave" style="--c:${c}"></i>`, {h:(multi ? 20 : 30) * s, delay:d, dur:300, c});
    if(multi) AX.proj(h, t, sgNoteHtml(c, (o.n || 0) % 2), {dur:280, arc:(o.n || 0) % 2 ? -22 : 22, c, delay:d});
    const hit = d + (multi ? 240 : 200);
    AX.icon(t, pm4WaveSvg(c, (multi ? 48 : 62) * s), [{transform:'translateX(-22px) scale(.5)', opacity:0}, {transform:'translateX(-6px) scale(1)', opacity:1, offset:.4}, {transform:'translateX(8px) scale(1.22)', opacity:0}], 380, {delay:hit - 60, z:28});
    AX.ring(t, c, 62 * s, {delay:hit, dur:360}); AX.burst(t, c, 50 * s, {delay:hit, core:'#fff', n:8});
    AX.sparks(t, [c, '#fff', PM4.YE], 6, {dist:40 * s, sz:3.5, shape:'glint', delay:hit, dur:520}); AX.flash(t, c, {delay:hit, b:1.6}); AX.knock(t, 6 * s, {delay:hit});
    if(multi && o.last) AX.icon(t, pm4StarSvg(PM4.YE, 34), [{transform:'scale(.3) rotate(-30deg)', opacity:0}, {transform:'scale(1.1) rotate(10deg)', opacity:1, offset:.35}, {transform:'translate(0,-18px) scale(.9) rotate(30deg)', opacity:0}], 560, {delay:hit, at:'top', dy:14, z:30});
  } };
try { ATK_FX.popidol = axSpec(ATK_DEFS.popidol); const _p = ATK_FX.popidol.pierce;
  ATK_FX.popidol.pierce = function(h, ts){ h._pmPierce = ts[1]; try { return _p.apply(this, arguments); } finally { h._pmPierce = null; } }; } catch(e){}

/* ---------- Cheer-Geste (Cheer-Gewinn): Mikro hoch, Lächeln, Kopfhörer hüpfen, kleines Herz ---------- */
function sgIdolGesture(h){ if(pm4Off() || !pm4On(h)) return;
    if(h.el._pmGest && performance.now() - h.el._pmGest < 900) return; h.el._pmGest = performance.now();
    const q = s => a3Q(h, s), D = 1000;
    a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:'rotate(16deg) translate(0,-3px)', offset:.22, easing:'ease-out'}, {transform:'rotate(15deg) translate(0,-3px)', offset:.72}, {transform:'none'}], D);
    a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:'rotate(-4deg)', offset:.24}, {transform:'rotate(-3deg)', offset:.7}, {transform:'none'}], D);
    a3An(q('.pi-phones'), 62, 74, [{transform:'none'}, {transform:'translateY(-1.4px)', offset:.18}, {transform:'translateY(.4px)', offset:.32}, {transform:'none', offset:.44}, {transform:'none'}], D);
    pm4Mouth(h, D, .12, .85);
    a3Later(h, 220, () => { AX.sparks(h, [PM4.TQ, PM4.PK, '#fff'], 5, {at:'top', dx:-14, dy:6, dist:24, sz:3, shape:'glint', dur:560});
      AX.icon(h, pm4Heart(PM4.PK, 16), [{transform:'translate(-10px,0) scale(.4)', opacity:0}, {transform:'translate(-16px,-16px) scale(1)', opacity:1, offset:.35}, {transform:'translate(-20px,-34px) scale(.8)', opacity:0}], 800, {at:'top', dy:16, z:27}); });
}

/* ---------- Spotlight setzen: Gürtel-Strahler schwenkt zum Verbündeten, Lichtstrahl springt hinüber, dann der bekannte Kegel ---------- */
function pm4Spot(h, u){ if(pm4Off() || !pm4On(h) || !u || !u.el) return;
  const q = s => a3Q(h, s), D = 900, dir = AX.mid(u).x < AX.mid(h).x ? -1 : 1;
  a3An(q('.pi-beltlight'), ...PM4.LIGHT, [{transform:'none'}, {transform:`rotate(${dir < 0 ? -28 : 46}deg)`, offset:.25, easing:'ease-out'}, {transform:`rotate(${dir < 0 ? -28 : 46}deg)`, offset:.7}, {transform:'none'}], D);
  pm4Glow(q('.pi-beltlight'), PM4.LT, D, .3, 2.4);
  a3An(q('.sgp-hiparm'), ...PM4.HP, [{transform:'none'}, {transform:'rotate(-34deg)', offset:.3, easing:'ease-out'}, {transform:'rotate(-30deg)', offset:.7}, {transform:'none'}], D);
  a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:`rotate(${dir * 4}deg)`, offset:.3}, {transform:`rotate(${dir * 4}deg)`, offset:.7}, {transform:'none'}], D);
  pm4Mouth(h, D, .2, .8);
  a3Later(h, 200, () => { const p = a3Pos(h, 52.6, 102); AX.sparks(h, [PM4.LT, '#fff'], 5, {dx:p.dx, dy:p.dy, dist:14, sz:3, shape:'glint', dur:420});
    AX.streak(h, u, `<i class="pm-spotbeam"></i>`, {h:26, dur:520, c:PM4.LT, ease:'cubic-bezier(.2,0,.3,1)'}); });
}
{ const _s = typeof sgSpotFx === 'function' ? sgSpotFx : null;
  if(_s) sgSpotFx = function(u){ const h = (typeof living === 'function' ? living() : []).find(x => x.spec === 'popidol');
    if(h && h !== u && pm4On(h) && !pm4Off()){ pm4Spot(h, u); setTimeout(() => { if(u.el) _s(u); }, 420); return; }
    return _s.apply(this, arguments); }; }

/* ---------- Star-Power-Moment (neue Star-Power-Stufe): Stern über dem Kopf fährt in den Choker-Stern, Applaus-Herzen, Funken zum Spotlight ---------- */
function pm4StarFx(h){ if(pm4Off() || !pm4On(h)) return;
  const q = s => a3Q(h, s), D = 1300;
  a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:'rotate(26deg) translate(0,-4px)', offset:.2, easing:'ease-out'}, {transform:'rotate(24deg) translate(0,-4px)', offset:.7}, {transform:'none'}], D);
  a3An(q('.sgp-hiparm'), ...PM4.HP, [{transform:'none'}, {transform:'rotate(-40deg)', offset:.22, easing:'ease-out'}, {transform:'rotate(-36deg)', offset:.7}, {transform:'none'}], D);
  a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:'scale(1.02,.96)', offset:.08}, {transform:'translateY(-4px)', offset:.2, easing:'ease-out'}, {transform:'scale(1.02,.97)', offset:.32}, {transform:'none', offset:.44}, {transform:'none'}], D);
  a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:'rotate(-5deg)', offset:.22}, {transform:'rotate(-4deg)', offset:.7}, {transform:'none'}], D);
  pm4Mouth(h, D, .1, .88);
  AX.icon(h, pm4StarSvg(PM4.YE, 46), [{transform:'translate(0,0) scale(.2) rotate(-40deg)', opacity:0}, {transform:'translate(0,-6px) scale(1.15) rotate(12deg)', opacity:1, offset:.22, easing:'ease-out'}, {transform:'translate(0,-8px) scale(1) rotate(36deg)', opacity:1, offset:.5}, {transform:'translate(0,40px) scale(.25) rotate(144deg)', opacity:.9, offset:.86, easing:'ease-in'}, {transform:'translate(0,42px) scale(.1) rotate(160deg)', opacity:0}], D, {at:'top', dy:-4, z:30});
  a3Later(h, D * .86, () => { pm4Glow(q('.pm-choker'), PM4.YE, 700, .2, 2.2); AX.ring(h, PM4.YE, 80, {at:'feet', flat:true, dur:640, s:2});
    AX.sparks(h, [PM4.YE, '#fff', PM4.PK], 8, {dist:40, sz:3.5, shape:'glint', dur:620}); });
  for(let i = 0; i < 5; i++) a3Later(h, 260 + i * 110, () => { const x = [-30, 26, -18, 34, -38][i], c = i % 2 ? PM4.TQ : PM4.PK;
    AX.icon(h, pm4Heart(c, 14 + (i % 3) * 3), [{transform:`translate(${x}px,20px) scale(.3)`, opacity:0}, {transform:`translate(${x * 1.1}px,-6px) scale(1)`, opacity:1, offset:.35}, {transform:`translate(${x * 1.25}px,-34px) scale(.85)`, opacity:0}], 900, {z:27}); });
  (S.sgSpot || []).map(id => S.heroes[id]).filter(u => u && !u.dead && u !== h && u.el).forEach(u => a3Later(h, D * .5, () => {
    AX.proj(h, u, pm4StarSvg(PM4.YE, 20), {dur:420, arc:40, c:PM4.YE}); setTimeout(() => { if(u.el){ AX.sparks(u, [PM4.YE, '#fff'], 6, {dist:30, sz:3, shape:'glint', dur:520}); AX.flash(u, PM4.YE, {b:1.4, r:12, dur:500}); } }, 420); }));
}

/* ---------- Treffer-Reaktion: Zurückzucken, Augen kurz zu, Kopfhörer wackeln, bei Cheer-Verlust fällt eine graue Note ---------- */
function pm4Hurt(h, o = {}){ if(pm4Off() || !pm4On(h)) return;
  const q = s => a3Q(h, s), D = o.big ? 520 : 400, k = o.big ? 1.5 : 1;
  a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:`translateX(${-3 * k}px) rotate(${-2.6 * k}deg)`, offset:.18, easing:'ease-out'}, {transform:`translateX(${.8 * k}px) rotate(${.8 * k}deg)`, offset:.5}, {transform:'none'}], D);
  a3An(q('.sgp-head'), ...PM4.HEAD, [{transform:'none'}, {transform:`rotate(${-7 * k}deg)`, offset:.2}, {transform:'rotate(2deg)', offset:.55}, {transform:'none'}], D);
  a3An(q('.sgp-micarm'), ...PM4.SH, [{transform:'none'}, {transform:'rotate(-10deg)', offset:.2}, {transform:'none'}], D);
  a3An(q('.pi-phones'), 62, 74, [{transform:'none'}, {transform:'translate(-1px,-1px) rotate(-4deg)', offset:.2}, {transform:'rotate(2deg)', offset:.45}, {transform:'none'}], D);
  a3An(q('.sgp-hairback'), 62, 46, [{transform:'none'}, {transform:'skewX(4deg)', offset:.25}, {transform:'skewX(-2deg)', offset:.55}, {transform:'none'}], D + 120);
  const ec = q('.pm-eyesC'), sing = q('.sgp-mouth-sing'), oh = q('.pi-mouthO');
  if(ec) ec.animate([{opacity:0}, {opacity:1, offset:.08}, {opacity:1, offset:.55}, {opacity:0, offset:.65}, {opacity:0}], D);
  if(sing && oh){ sing.animate([{opacity:1}, {opacity:0, offset:.08}, {opacity:0, offset:.7}, {opacity:1}], D); oh.animate([{opacity:0}, {opacity:1, offset:.08}, {opacity:1, offset:.7}, {opacity:0}], D); }
  const bl = q('.pi-beltlight'); if(bl) bl.animate([{opacity:1}, {opacity:.35, offset:.15}, {opacity:1, offset:.3}, {opacity:.5, offset:.4}, {opacity:1, offset:.55}], D);
  if(o.cheerLost) AX.icon(h, sgNoteHtml('#9a8aac', 0), [{transform:'translate(10px,0) rotate(0deg) scale(.9)', opacity:0}, {transform:'translate(14px,-8px) rotate(-10deg) scale(1)', opacity:1, offset:.2}, {transform:'translate(22px,40px) rotate(40deg) scale(.8)', opacity:0}], 800, {at:'top', dy:14, z:27});
}

/* Hooks (nur Optik): neue Star-Power-Stufe nach Cheer-Zuwachs, Treffer-Reaktion nach Schaden auf die Idol */
{ const _c = sgIdolCheer;
  sgIdolCheer = function(h, n){ const on = h && !h.dead && h.spec === 'popidol' && n > 0, st0 = on ? Math.floor(sgS(h).cheer / sgStarPer(h)) : 0;
    const r = _c.apply(this, arguments);
    if(on && !h.dead && Math.floor(sgS(h).cheer / sgStarPer(h)) > st0 && !pm4Off()) try { pm4StarFx(h); } catch(e){}
    return r; }; }
{ const _d = dealDamage;
  dealDamage = function(t, amount){ const on = t && t.hero && t.spec === 'popidol' && !t.dead, c0 = on ? sgS(t).cheer : 0;
    const r = _d.apply(this, arguments);
    if(on && !t.dead && r > 0 && !pm4Off()) try { pm4Hurt(t, {big:r >= 12, cheerLost:sgS(t).cheer < c0}); } catch(e){}
    return r; }; }

/* ---------- Ruhe-Moment: Kopfhörer auf, Augen zu, nickt im Takt, Noten steigen auf, Kopfhörer wieder runter ---------- */
IDLE.popidol = function(h){ if(!pm4On(h)) return null;
  const q = s => a3Q(h, s), D = 3800, B = [.2, .3, .4, .5, .6, .7];            // Beats
  const beat = (on, off) => { const k = [{transform:'none'}, {transform:'none', offset:.16}]; B.forEach((b, i) => { k.push({transform:on(i), offset:b}); k.push({transform:off(i), offset:b + .05}); }); k.push({transform:'none', offset:.84}, {transform:'none'}); return k; };
  a3An(q('.pi-phones'), 62, 74, [{transform:'none', opacity:1}, {transform:'translateY(-12px) scaleX(1.25)', opacity:0, offset:.1, easing:'ease-in'}, {transform:'translateY(-12px)', opacity:0, offset:.86}, {transform:'translateY(-4px)', opacity:.6, offset:.9}, {transform:'none', opacity:1}], D);
  a3An(q('.pm-phonesUp'), 62, 52, [{transform:'translateY(10px)', opacity:0}, {transform:'translateY(10px)', opacity:0, offset:.06}, {transform:'none', opacity:1, offset:.13, easing:'ease-out'}, {transform:'none', opacity:1, offset:.84}, {transform:'translateY(8px)', opacity:0, offset:.9}, {transform:'translateY(8px)', opacity:0}], D);
  a3An(q('.sgp-hiparm'), ...PM4.HP, [{transform:'none'}, {transform:'rotate(-26deg)', offset:.08}, {transform:'none', offset:.16}, ...B.map(b => ({transform:'rotate(-5deg)', offset:b + .02})), {transform:'none', offset:.84}, {transform:'rotate(-20deg)', offset:.9}, {transform:'none'}], D);
  a3An(q('.sgp-head'), ...PM4.HEAD, beat(i => `rotate(${i % 2 ? -4 : 5}deg) translateY(1px)`, () => 'rotate(0deg)'), D);
  a3An(q('.pi-bob'), 62, 157, beat(i => `translateY(1.2px) rotate(${i % 2 ? -1 : 1}deg)`, () => 'translateY(-.6px)'), D);
  a3An(q('.sgp-hairback'), 62, 46, beat(i => `skewX(${i % 2 ? 3 : -3}deg)`, () => 'none'), D);
  const ec = q('.pm-eyesC'); if(ec) ec.animate([{opacity:0}, {opacity:0, offset:.14}, {opacity:1, offset:.17}, {opacity:1, offset:.82}, {opacity:0, offset:.85}, {opacity:0}], D);
  pm4Mouth(h, D, .16, .84);
  const bl = q('.pi-beltlight'); if(bl) bl.animate([{filter:'none'}, ...B.map(b => ({filter:'brightness(1.7)', offset:b})), {filter:'none'}], D);
  [.22, .38, .54, .68].forEach((o, i) => a3Later(h, D * o, () => { const c = i % 2 ? PM4.PK : PM4.TQ, s = i % 2 ? 1 : -1;
    AX.icon(h, sgNoteHtml(c, i % 2), [{transform:`translate(${s * 22}px,10px) scale(.4)`, opacity:0}, {transform:`translate(${s * 30}px,-10px) scale(1) rotate(${s * 8}deg)`, opacity:1, offset:.35}, {transform:`translate(${s * 38}px,-36px) scale(.8) rotate(${-s * 6}deg)`, opacity:0}], 1100, {at:'top', dy:24, z:27}); }));
  if(h.hero && !pm4Off()) try { AUDIO.sfx('idle', {k:'pmnod'}); } catch(e){}          // leiser Beat aus den Kopfhörern (nur echte Helden, nicht im Titelbild)
  return 'pmnod'; };

/* ---------- Tod a4idolM: Schreck, Kopfhörer rutschen runter, Mikro fällt mit Rückkopplung, Strahler flackert aus, Körper sinkt und verblasst ---------- */
DEATH_STYLE.popidol = 'a4idolM';
{ const K = PM4.K, f1 = v => (+v).toFixed(1), rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const [sx] = a3P(62, 0, K), [, gy] = a3P(62, 157, K);
  /* Bühnenlicht von oben: an, flackert, aus */
  const spot = `<g opacity="0"><path d="M${sx - 8} 0 L${sx + 8} 0 L${sx + 34} ${gy} L${sx - 34} ${gy}Z" fill="#fff4d0" opacity=".3"/><ellipse cx="${sx}" cy="${gy}" rx="36" ry="6" fill="#fff4d0" opacity=".45"/>
    ${a3Smil('opacity', '0;1;1;.15;.85;.1;.5;0;0', 1.9, 0, ' keyTimes="0;.06;.5;.56;.62;.7;.76;.84;1"')}</g>`;
  /* Rückkopplung: gezackte Bögen am fallenden Mikro (folgen grob dem Fall) */
  let fb = ''; for(let i = 0; i < 4; i++){ const [x, y] = a3P(57 + i * 1.5, 66 + i * 18, K), d = `M${f1(x)} ${f1(y - 7)} l2.4 2.4 l-2 2.4 l2.4 2.4 l-2 2.4 l2.4 2.4`;
    fb += `<g opacity="0"><path d="${d}" stroke="#2a0a18" stroke-width="2.6" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${i % 2 ? PM4.PK : PM4.TQ}" stroke-width="1.2" fill="none" stroke-linejoin="round"/>
      ${a3Smil('opacity', '0;.9;.3;.8;0', .42, .95 + i * .12)}${a3SmilT('translate', '0 0;5 -2', .42, .95 + i * .12)}</g>`; }
  /* Noten sinken matt zu Boden, während der Körper verblasst */
  let nt = ''; for(let i = 0; i < 6; i++){ const [x, y] = a3P(48 + rnd(i, 1) * 28, 80 + rnd(i, 2) * 40, K), b = 1.75 + i * .1, c = i % 2 ? '#c88aa8' : '#7ab8b4', land = gy - 3 - y;
    nt += `<g opacity="0" transform="translate(${f1(x)} ${f1(y)})">${a3Smil('opacity', '0;.85;.85;0', 1.1, b, ' keyTimes="0;.15;.7;1"')}${a3SmilT('translate', `${f1(x)} ${f1(y)};${f1(x + (rnd(i, 3) - .5) * 10)} ${f1(y + land)}`, 1.1, b, ' calcMode="spline" keyTimes="0;1" keySplines=".4 0 .7 1"')}
      <path d="M0 0 V-6 L4 -7.2 V-1.2" stroke="#2a1a2a" stroke-width="2" fill="none"/><path d="M0 0 V-6 L4 -7.2 V-1.2" stroke="${c}" stroke-width=".9" fill="none"/><ellipse cx="-1.2" cy=".3" rx="1.6" ry="1.1" fill="${c}" stroke="#2a1a2a" stroke-width=".7"/><ellipse cx="2.8" cy="-.9" rx="1.6" ry="1.1" fill="${c}" stroke="#2a1a2a" stroke-width=".7"/></g>`; }
  DEATH_PROPS.a4idolM = {b:spot, f:fb + nt};
}
