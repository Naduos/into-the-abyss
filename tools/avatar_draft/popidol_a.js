/* === ENTWURF A (05.12.) Pop Idol "Klassischer Pop-Star", nicht eingebaut. Braucht popidol_base.js.
   Headset-Mikro, hoher blauer Pferdeschwanz, kurze blaue Jacke mit Holo-Revers und Puffschultern, weißes Top mit Stern,
   pinker Faltenrock, dunkle Strumpfhose, weiß-türkise Kniestiefel. Pose: Zeigefinger hoch (Bildseite links), Hand in der Hüfte.
   Bühnen-Sterne schweben dezent um die Figur. Drehpunkte: micarm 49/78, hiparm 75/78, Kopf 62/70. === */
const B4_PI_A = (() => {
const B = PIDB('pa'), {P, limb, star, gl, hand, cuff, u, f1, OL, TQ, PK, GD} = B;
const defs = B.baseDefs + B.lg('paHr', '#5a96ff', '#1c2c94') + B.lg('paHrB', '#3a6ad8', '#141e6a') + B.lg('paJk', '#4c80f4', '#2240a8') + B.lg('paSkirt', '#ff6ab4', '#c4287c')
  + B.lg('paTop', '#ffffff', '#d8e2f4') + B.lg('paLeg', '#2e2858', '#15112c') + B.lg('paBoot', '#ffffff', '#c4e6f2');
/* Kopf-Koordinaten */
const pony = `${P('M70 31 Q92 24 92 48 Q96 70 86 98 Q85 82 81 66 Q78 48 70 38Z', u('HrB'), 1.9)}
  <path d="M86 44 Q89 64 85 84" stroke="#8ab4ff" stroke-width="1.1" fill="none" opacity=".45" stroke-linecap="round"/><path d="M84.6 86 Q86 92 86 97" stroke="${TQ}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
const hairBack = `<g class="sgp-hairback">${pony}${P('M46 52 Q42 30 62 27.6 Q82 30 78 52 L74 46 L50 46Z', u('HrB'), 1.8)}</g>`;
const hairFront = `<g class="sgp-hairfront">${P('M46.4 54 Q43 34 56 29.4 Q66 26.4 74 31 Q80.6 36 77.6 54 Q76.4 44 72 40 Q66 44.4 58.6 42.8 Q53 43 50 41.6 Q47.4 46 46.4 54Z', u('Hr'), 1.9)}
  <path d="M74 33.6 Q70.6 38.6 66 41.4 M58.6 42.8 Q62.6 39 64.6 34" stroke="${OL}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  ${P('M70.4 30.4 Q74 27 77 29.6 Q75 33.4 71.6 33.6Z', PK, 1.3)}${gl('M51 36 Q55.6 31 62.6 30', .35, 1.1)}</g>`;
/* Headset: Bügel über den Kopf, Ohrmuschel links, Mikro-Arm zum Mund */
const headset = `<path d="M46 52 Q43.4 27.6 62 25.8 Q80.6 27.6 78 52" stroke="${OL}" stroke-width="2.8" fill="none"/><path d="M46 52 Q43.4 27.6 62 25.8 Q80.6 27.6 78 52" stroke="#c8d4ec" stroke-width="1.2" fill="none"/>
  ${P('M44.2 48.4 Q47.6 46.6 49.4 49.4 L49 55.4 Q46 57 44.2 54.4Z', TQ, 1.4)}
  <g class="sgp-mic"><path d="M46.8 56 Q48.6 63.4 56.4 63.8" stroke="${OL}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M46.8 56 Q48.6 63.4 56.4 63.8" stroke="#c8d4ec" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <ellipse cx="57.4" cy="63.6" rx="1.9" ry="1.6" fill="${PK}" stroke="${OL}" stroke-width="1"/></g>`;
const boot = (cx, s) => { const X = dx => f1(cx + s * dx);
  return P(`M${X(-3.9)} 126 L${X(3.9)} 126 L${X(3.8)} 149.6 Q${X(7.6)} 150.4 ${X(7.8)} 154 L${X(7.8)} 156.6 L${X(-4.4)} 156.6 L${X(-4.2)} 149.6Z`, u('Boot'), 1.6)
    + `<path d="M${X(-4.4)} 154.2 L${X(7.8)} 154.2" stroke="${PK}" stroke-width="2.2"/><path d="M${X(-4.4)} 156.6 L${X(7.8)} 156.6" stroke="${OL}" stroke-width="1.6"/>`
    + P(`M${X(-4.4)} 124.6 L${X(4.4)} 124.6 L${X(4.2)} 129.4 L${X(-4.2)} 129.4Z`, TQ, 1.4) + star(+X(0), 137, .5, PK, .8) + gl(`M${X(-2.2)} 132 L${X(-2.2)} 147`, .3, .8); };
const legs = `<g class="pi-legs">${limb('M57.8 110 L57 146', 6, u('Leg'))}${limb('M66.2 110 L67 146', 6, u('Leg'))}${boot(57, -1)}${boot(67, 1)}</g>`;
const skirt = `<g class="pi-skirtW"><g class="pi-skirt">${P('M54 96 L70 96 L77.8 115.6 Q62 119.4 46.2 115.6Z', u('Skirt'), 1.8)}
  <path d="M57.4 97.6 L53 117 M62 97.6 L62 118.6 M66.6 97.6 L71 117" stroke="#8a1a58" stroke-width="1" fill="none" opacity=".6"/>
  <path d="M47.6 113.4 Q62 116.8 76.4 113.4" stroke="#fff" stroke-width="1.6" fill="none"/>${gl('M55 100 L50.6 112', .3, 1)}</g></g>`;
const puff = m => { const X = x => f1(m ? 124 - x : x); return P(`M${X(44.6)} 82 Q${X(43.6)} 75.4 ${X(50)} 74.6 Q${X(55.6)} 74.6 ${X(56)} 79.4 Q${X(51.6)} 83.6 ${X(44.6)} 82Z`, u('Jk'), 1.6) + star(+X(50.2), 78.6, .42, GD, .7); };
const torso = `<g class="pi-tor">${P('M53.6 76 Q62 73 70.4 76 L69.6 97.6 H54.4Z', u('Top'), 1.7)}${star(62, 85, .85, PK, .9)}
  ${P('M49.6 78.4 Q53.6 74.6 58 75 L58.4 90 L51 90.6 Q50.6 84 49.6 78.4Z', u('Jk'), 1.7)}${P('M74.4 78.4 Q70.4 74.6 66 75 L65.6 90 L73 90.6 Q73.4 84 74.4 78.4Z', u('Jk'), 1.7)}
  <path d="M57.2 76 L57.6 89.4 M66.8 76 L66.4 89.4" stroke="${u('HoloV')}" stroke-width="2.4" fill="none"/>
  ${P('M53.8 94.6 Q62 96.4 70.2 94.6 L70.4 98.8 Q62 100.4 53.6 98.8Z', u('Holo'), 1.4)}${star(62, 97.2, .5, GD, .7)}</g>`;
const armHip = `<g class="sgp-hiparm">${limb('M74.8 79.4 Q81.6 85.4 80.8 89.6 Q77.4 95.4 72.4 98.6', 5, u('Jk'))}${cuff(76.6, 93.8, 75.2, 97.8)}${hand(71.6, 99)}</g>`;
const armUp = `<g class="sgp-micarm">${limb('M49.2 79.4 Q41.6 75.6 40.8 69.6 Q41.4 63 43 58.6', 5, u('Jk'))}${cuff(40.8, 62.6, 44.6, 63.6)}
  ${limb('M43.2 54.6 L43.6 49.4', 1.8, '#ffdcc4')}${hand(43.2, 56.6, 3.2)}</g>`;
const stars = `<g class="pi-stars" opacity=".9">${star(32.6, 50, .7, GD, .9)}${star(93, 40, .55, PK, .9)}${star(95, 64, .42, TQ, .9)}</g>`;
const body = `${B.shadow(34)}<g class="pi-bob"><g class="sgp-body">${B.behind(hairBack)}${legs}${skirt}${torso}${B.neck()}${puff(false)}${puff(true)}${armHip}
  ${B.head('', hairFront + headset)}${armUp}${stars}${B.glints([[70, 86, 0], [48, 104, 1.1], [77, 112, 2.3]])}</g></g>`;
return {svg:B.sv(body, defs, 1.14)}; })();
