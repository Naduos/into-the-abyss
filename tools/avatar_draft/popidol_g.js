/* === ENTWURF G (05.12.) Pop Idol "Rockstar", nicht eingebaut. Braucht popidol_base.js.
   Undercut (rechte Seite kurz), lange schwarze Seitenpartie mit pinker und türkiser Strähne, Ohrringe, dunkle Lederjacke mit Holo-Nieten,
   weißes Shirt mit pinkem Stern, dunkelblauer Rock mit Kettchen, zerrissene schwarze Strumpfhose, Plateau-Stiefel.
   Standmikro (Bildseite links, Mikro = .sgp-mic), rechte Faust gereckt. Drehpunkte: micarm 49/80, hiparm 75/80, Kopf 62/70. === */
const B4_PI_G = (() => {
const B = PIDB('pg'), {P, limb, star, gl, hand, cuff, u, f1, OL, TQ, PK, GD} = B;
const defs = B.baseDefs + B.lg('pgHr', '#3c3460', '#120e20') + B.lg('pgJk', '#3a3c5c', '#15162a') + B.lg('pgSkirt', '#34408a', '#1a1e4c') + B.lg('pgTee', '#ffffff', '#dfe6f4')
  + B.lg('pgBoot', '#34344c', '#121220') + B.lg('pgMetal', '#ffffff', '#9aa6bc');
const hairBack = `<g class="sgp-hairback">${P('M46 50 Q43 28 62 27 Q78 28 78 44 L46 66Z', u('Hr'), 1.8)}</g>`;
/* rasierte Seite (rechts) + lange Partie nach links */
const hairFront = `<g class="sgp-hairfront">${P('M70 31 Q78 34 78.4 44 Q78.6 50 77.4 54 Q76 48 73.4 44Z', '#4a4466', 1.4)}
  <path d="M72.6 36 L74 38 M74.6 39 L76 41 M75.6 43 L77 45 M73 41 L74.4 43" stroke="#2a2440" stroke-width=".7"/>
  ${P('M73 31.6 Q66 25.4 56 28 Q43 32 43.6 48 Q42.4 62 46.6 74 Q50 68 50.4 58 Q50.6 48 55.4 43 Q64 37.4 74.4 40.6 Q76 35 73 31.6Z', u('Hr'), 1.9)}
  <path d="M68 31 Q57 32.4 50.6 42 Q47.6 52 48.4 66" stroke="${PK}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M71 35.4 Q62 36 56 41" stroke="${TQ}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  ${gl('M52 34 Q56 30.6 62 30', .3, 1)}</g>`;
const earrings = `<circle cx="74.6" cy="59.6" r="1.4" fill="none" stroke="${OL}" stroke-width="1.6"/><circle cx="74.6" cy="59.6" r="1.4" fill="none" stroke="#dfe6f4" stroke-width=".7"/>${star(74.6, 56.4, .3, TQ, .6)}`;
const boot = (cx, s) => { const X = dx => f1(cx + s * dx);
  return P(`M${X(-4.2)} 130 L${X(4.2)} 130 L${X(4.4)} 147 Q${X(8.4)} 147.6 ${X(8.6)} 150 L${X(8.8)} 151 L${X(-5)} 151 L${X(-4.6)} 147Z`, u('Boot'), 1.6)
    + P(`M${X(-5.6)} 150.4 L${X(9.4)} 150.4 L${X(9.4)} 156.6 L${X(-5.6)} 156.6Z`, '#1c1c2e', 1.6) + `<path d="M${X(-5.4)} 152.6 L${X(9.2)} 152.6" stroke="${PK}" stroke-width="1.4"/><path d="M${X(-5.4)} 154.6 L${X(9.2)} 154.6" stroke="${TQ}" stroke-width="1.2"/>`
    + `<path d="M${X(-4.4)} 136 L${X(4.4)} 135 M${X(-4.4)} 141 L${X(4.4)} 140" stroke="${OL}" stroke-width="2.4"/><path d="M${X(-4.4)} 136 L${X(4.4)} 135 M${X(-4.4)} 141 L${X(4.4)} 140" stroke="#c4ccdc" stroke-width="1.1"/>`; };
const legs = `<g class="pi-legs">${limb('M57.8 110 L57 136', 6, '#1a1626')}${limb('M66.2 110 L67 136', 6, '#1a1626')}
  <ellipse cx="57.4" cy="122" rx="1.7" ry="1.2" fill="#f2bea0" stroke="${OL}" stroke-width=".6"/><ellipse cx="66.8" cy="126" rx="1.4" ry="1" fill="#f2bea0" stroke="${OL}" stroke-width=".6"/><path d="M56 128.6 L58.4 129.6 M65.6 117 L68 118" stroke="#f2bea0" stroke-width=".8"/>
  ${boot(57, -1)}${boot(67, 1)}</g>`;
const skirt = `<g class="pi-skirtW"><g class="pi-skirt">${P('M54 96 L70 96 L75.6 114.6 Q62 117.4 48.4 114.6Z', u('Skirt'), 1.8)}
  <path d="M58 97.6 L55.4 115.6 M66 97.6 L68.6 115.6" stroke="#0e1230" stroke-width="1" opacity=".7"/>
  <path d="M55 99.6 Q61 106 69.6 100.4" stroke="${OL}" stroke-width="2" fill="none"/><path d="M55 99.6 Q61 106 69.6 100.4" stroke="#dfe6f4" stroke-width="1" fill="none" stroke-dasharray="1.4 .8"/></g></g>`;
const stud = (x, y) => `<circle cx="${x}" cy="${y}" r="1.1" fill="${u('Holo')}" stroke="${OL}" stroke-width=".6"/>`;
const torso = `<g class="pi-tor">${P('M53.4 76.4 Q62 73.4 70.6 76.4 L69.8 97.6 H54.2Z', u('Tee'), 1.7)}${star(62, 86, .85, PK, .9)}
  ${P('M48.6 79 Q52.6 74.6 58.4 75 L60 80 L58.6 98.6 L50.4 98.6 Q48.8 88 48.6 79Z', u('Jk'), 1.8)}${P('M75.4 79 Q71.4 74.6 65.6 75 L64.6 80 L66.6 98.6 L73.6 98.6 Q75.2 88 75.4 79Z', u('Jk'), 1.8)}
  ${P('M58.4 75 L61 80.4 L56 86 L55.4 77Z', '#2a2c48', 1.3)}${P('M65.6 75 L63 80.4 L68 86 L68.6 77Z', '#2a2c48', 1.3)}
  <path d="M52.6 88 L57.4 92 M70.6 86 L70.6 96" stroke="#9aa6bc" stroke-width="1" stroke-dasharray="1 .7"/>${gl('M50.8 82 Q50.6 88 51.4 94', .25, 1)}
  ${stud(46.6, 78.4)}${stud(49.6, 76.4)}${stud(52.8, 75.4)}${stud(77.4, 78.4)}${stud(74.4, 76.4)}${stud(71.2, 75.4)}</g>`;
const shoulder = m => { const X = x => f1(m ? 124 - x : x); return P(`M${X(44.6)} 82 Q${X(44)} 75.6 ${X(50)} 75 Q${X(55)} 75.4 ${X(55.4)} 79.4 Q${X(50.6)} 83.2 ${X(44.6)} 82Z`, u('Jk'), 1.6); };
/* Standmikro mit Dreibein */
const stand = `<g class="pi-stand"><path d="M38.6 140 L30.4 156.6 M38.6 140 L38.8 156.6 M38.6 140 L46.4 156.6" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M38.6 140 L30.4 156.6 M38.6 140 L38.8 156.6 M38.6 140 L46.4 156.6" stroke="#9aa6bc" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M38.6 141 L38.6 78 L50 67.6" stroke="${OL}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M38.6 141 L38.6 78 L50 67.6" stroke="url(#pgMetal)" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  ${P('M36.6 104 H40.6 V108 H36.6Z', '#2a2c48', 1.1)}${P('M36.8 76 H40.4 V80.4 H36.8Z', '#2a2c48', 1.1)}${star(38.6, 106, .32, PK, .6)}</g>`;
const armL = `<g class="sgp-micarm">${limb('M48.8 80.4 L46 91.6 L40.4 88', 5.4, u('Jk'))}${cuff(43.6, 92, 43.2, 87.6, '#9aa6bc')}${hand(39.6, 87.6, 3)}
  ${B.handMic(47.4, 70.2, 51.2, 66.2)}</g>`;
const armR = `<g class="sgp-hiparm">${limb('M75.6 80.4 Q84.6 81 86.2 76.4 Q86.4 70.6 85 66.4', 5.4, u('Jk'))}${cuff(82.6, 68.8, 87.4, 68.4, '#9aa6bc')}
  ${hand(85.2, 63.4, 3.6)}<path d="M82.6 62 H87.4 M82.8 64 H87.2" stroke="${B.SKD}" stroke-width=".8"/></g>`;
const body = `${B.shadow(36)}<g class="pi-bob"><g class="sgp-body">${B.behind(hairBack)}${legs}${skirt}${torso}${B.neck('#1a1626')}${shoulder(false)}${shoulder(true)}${stud(47.6, 77.6)}${stud(51.2, 75.8)}${stud(76.4, 77.6)}${stud(72.8, 75.8)}
  ${B.head('', hairFront, earrings)}${stand}${armL}${armR}${B.glints([[71, 88, 0], [53, 106, 1.3], [38, 120, 2.4]])}</g></g>`;
return {svg:B.sv(body, defs, 1.14)}; })();
