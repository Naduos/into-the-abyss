/* === ENTWURF F (05.12.) Pop Idol "Magical-Girl-Idol", nicht eingebaut. Braucht popidol_base.js.
   Hellblaue Haare mit langem Seitenzopf über der Schulter und Flügel-Haarspangen, weißes Oberteil mit großer pinker Schleife,
   hellblaue Puffärmel, gestufter Rock (pink/weiß/türkis), Rückenschleife mit wehenden Bändern, weiße Strumpfhose, pinke Stiefel.
   Sternstab-Mikro hoch erhoben (Bildseite links, Stern mit Mikrogitter = .sgp-mic), rechte Hand offen mit Funkeln.
   Drehpunkte: micarm 49/80, hiparm 75/80, Kopf 62/70. === */
const B4_PI_F = (() => {
const B = PIDB('pf'), {P, limb, star, gl, hand, cuff, u, f1, OL, TQ, PK, GD} = B;
const defs = B.baseDefs + B.lg('pfHr', '#bfe8ff', '#4a8ae4') + B.lg('pfHrB', '#9ad0f8', '#3a6ccc') + B.lg('pfPk', '#ff7cbc', '#d03480') + B.lg('pfTq', '#5ef0e0', '#1aa4a8')
  + B.lg('pfSl', '#c4e6ff', '#7ab0f0') + B.lg('pfBoot', '#ff8ac4', '#c83480') + B.lg('pfGold', '#fff0a0', '#e0a830');
const hairBack = `<g class="sgp-hairback">${P('M45 50 Q42 28 62 27 Q82 28 79 50 L78 64 L46 64Z', u('HrB'), 1.8)}</g>`;
const wing = m => { const X = x => f1(m ? 124 - x : x);
  return P(`M${X(46)} 41 Q${X(36)} 34 ${X(35)} 40 Q${X(37)} 41 ${X(37.6)} 42.6 Q${X(35.4)} 44 ${X(37)} 46.4 Q${X(41)} 46 ${X(46)} 43.6Z`, '#fff', 1.3)
    + `<path d="M${X(44)} 42 L${X(38.4)} 39.6 M${X(44)} 43 L${X(38.6)} 44.6" stroke="#9ab8e8" stroke-width=".7"/>` + star(+X(46.4), 42.4, .55, u('Gold'), .8); };
const hairFront = `<g class="sgp-hairfront">${P('M45.6 54 Q42 30 62 27.8 Q82 30 78.4 54 Q76.6 46 73 42.6 Q68 45.4 62 43 Q56 45.4 51 42.6 Q47.4 46 45.6 54Z', u('Hr'), 1.9)}
  <path d="M51 42.6 Q53 38 56 36 M73 42.6 Q71 38 68 36 M62 43 L62 37" stroke="${OL}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  ${P('M45.8 50 Q43.6 60 46 68 Q49 64 49 56Z', u('Hr'), 1.4)}${gl('M52 34 Q56 30.6 62 30.4', .35, 1.1)}${wing(false)}${wing(true)}</g>`;
/* Seitenzopf über der rechten Schulter (Körper-Koordinaten) */
const braid = `<g class="pi-braid">${[[73.4, 66, 3.3], [74.6, 71.4, 3.3], [75.4, 76.8, 3.2], [75.8, 82, 3], [75.8, 87, 2.8], [75.4, 91.6, 2.5]].map(([x, y, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 1.25)}" transform="rotate(${i % 2 ? 22 : -22} ${x} ${y})" fill="url(#pfHr)" stroke="${OL}" stroke-width="1.2"/>`).join('')}
  ${P('M72.6 94 L75.4 95.4 L78.4 94 L77.4 98.6 L75.4 101.4 L73.4 98.6Z', u('Hr'), 1.1)}${P('M72 95.2 Q75.4 92.6 79 95.2 Q75.4 97.4 72 95.2Z', PK, 1)}</g>`;
const legs = `<g class="pi-legs">${limb('M58 114 L57.4 144', 5.8, '#f6f4ff')}${limb('M66 114 L66.6 144', 5.8, '#f6f4ff')}
  ${[[57, -1], [67, 1]].map(([cx, s]) => { const X = dx => f1(cx + s * dx); return P(`M${X(-3.8)} 139 L${X(3.8)} 139 L${X(3.8)} 150 Q${X(7.4)} 150.6 ${X(7.6)} 154 L${X(7.6)} 156.6 L${X(-4.2)} 156.6 L${X(-4)} 150Z`, u('Boot'), 1.6)
    + P(`M${X(-3.4)} 139.4 Q${X(0)} 137 ${X(3.4)} 139.4 Q${X(0)} 141.6 ${X(-3.4)} 139.4Z`, '#fff', 1) + `<path d="M${X(-4.2)} 156.6 L${X(7.6)} 156.6" stroke="${OL}" stroke-width="1.6"/>`; }).join('')}</g>`;
const ribbons = `<g class="pi-ribbons">${P('M57 99 Q48 106 40.6 118 L45 118.4 L46 122.4 Q51 110 59 102Z', u('Pk'), 1.5)}${P('M67 99 Q76 106 83.4 118 L79 118.4 L78 122.4 Q73 110 65 102Z', u('Pk'), 1.5)}</g>`;
const skirt = `<g class="pi-skirtW"><g class="pi-skirt">${P('M48.4 108 L75.6 108 L80.6 121 Q62 124.4 43.4 121Z', u('Tq'), 1.7)}${P('M50.4 102 L73.6 102 L77.6 114.4 Q62 117.4 46.4 114.4Z', '#fff', 1.7)}
  ${P('M54 96 L70 96 L74.4 107.4 Q62 110.4 49.6 107.4Z', u('Pk'), 1.7)}<path d="M58 97.6 L55.6 108 M62 97.6 L62 109 M66 97.6 L68.4 108" stroke="#a01c5c" stroke-width=".9" opacity=".55"/>
  ${star(48.6, 117.4, .45, GD, .8)}${star(62, 120, .45, GD, .8)}${star(75.4, 117.4, .45, GD, .8)}</g></g>`;
const torso = `<g class="pi-tor">${P('M53.4 77 Q62 74 70.6 77 L69.8 97.4 H54.2Z', '#fff', 1.7)}<path d="M54 92 Q62 94 70 92" stroke="${TQ}" stroke-width="1.4" fill="none"/>
  ${P('M62 82 L53.6 77.6 L54 87.4Z', u('Pk'), 1.4)}${P('M62 82 L70.4 77.6 L70 87.4Z', u('Pk'), 1.4)}${P('M62 82 L58 92 L60.6 92.6Z', u('Pk'), 1.2)}${P('M62 82 L66 92 L63.4 92.6Z', u('Pk'), 1.2)}
  <circle cx="62" cy="82" r="2.4" fill="${u('Gold')}" stroke="${OL}" stroke-width="1.1"/>${gl('M55.4 79.6 L56.6 82', .4, .9)}</g>`;
const puff = m => { const X = x => f1(m ? 124 - x : x); return P(`M${X(43.6)} 82 Q${X(42)} 74.6 ${X(49.6)} 74.4 Q${X(56)} 74.6 ${X(55.6)} 80 Q${X(50)} 85 ${X(43.6)} 82Z`, u('Sl'), 1.6) + `<path d="M${X(44.6)} 81.4 Q${X(49.6)} 84 ${X(54.6)} 80.6" stroke="${TQ}" stroke-width="1.3" fill="none"/>`; };
/* Sternstab-Mikro */
const wand = `<g class="sgp-mic"><path d="M41.6 88 L33.4 54" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><path d="M41.6 88 L33.4 54" stroke="#e8f2ff" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M40.4 83 L39.2 78 M38.6 75.6 L37.4 70.6 M36.8 68 L35.6 63" stroke="${PK}" stroke-width="2.2"/>
  ${star(32.4, 49.4, 2, u('Gold'), 1.4)}<circle cx="32.4" cy="49.8" r="2.8" fill="${u('Mic')}" stroke="${OL}" stroke-width="1"/><path d="M30 49.6 H34.8 M32.4 47.2 V52.2" stroke="#6a7698" stroke-width=".5"/>
  <circle cx="31.6" cy="48.8" r=".6" fill="#fff" opacity=".8"/></g>`;
const armL = `<g class="sgp-micarm">${wand}${limb('M48.6 81 Q42.6 88.6 41.4 89.6 Q40.6 86 40.4 81', 4.2, '#ffdcc4')}${limb('M41.6 88.6 Q40.8 86 40.6 82', 4.4, '#fff')}${hand(40.2, 80.6, 3)}</g>`;
const armR = `<g class="sgp-hiparm">${limb('M75.4 81 Q81 86 83.4 90.4', 4.2, '#ffdcc4')}${limb('M83.2 90.2 Q86.4 90.6 89.2 88.6', 4.4, '#fff')}
  ${P('M88.4 86.2 Q92.6 84.6 94.4 86.8 L94 88.4 L90.4 90.6 Q87.8 90 88.4 86.2Z', '#ffdcc4', 1.2)}${star(93, 80.4, .5, GD, .8)}${star(97, 84, .38, TQ, .8)}</g>`;
const body = `${B.shadow(36)}<g class="pi-bob"><g class="sgp-body">${B.behind(hairBack)}${ribbons}${legs}${skirt}${torso}${B.neck(PK)}${puff(false)}${puff(true)}${armR}
  ${B.head('', hairFront)}${braid}${armL}${B.glints([[68, 88, 0], [50, 112, 1.1], [30, 58, 2.2], [76, 118, 2.9]])}</g></g>`;
return {svg:B.sv(body, defs, 1.14)}; })();
