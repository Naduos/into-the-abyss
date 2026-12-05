/* === ENTWURF J (05.12.) Pop Idol nach Ribis Vorlage, sportliche Idol-Dance-Pose, nicht eingebaut. Braucht popidol_base.js + popidol_ribi.js.
   Gleiches Outfit, Headset statt Handmikro (= .sgp-mic), hoher Pferdeschwanz mit hellblauem Haargummi, ein Arm schräg hoch (Zeigefinger),
   der andere angewinkelt zur Seite, Tanzschritt (rechtes Bein seitlich ausgestellt). Drehpunkte: micarm 52/78, hiparm 72/78, Kopf 62/70. === */
const B4_PI_J = (() => {
const R = RIBI('pj'), B = R.B, {P, limb, star, gl, hand, u, f1, OL, TQ, PK} = B;
/* Pferdeschwanz statt offener Haare (Kopf-Koordinaten) */
const pony = `<g class="sgp-hairback">${P('M64 28 Q84 18 92 34 Q100 56 94 84 Q96 100 88 116 Q88 98 86 84 Q88 60 80 44 Q74 36 66 36Z', u('HrB'), 1.9)}
  <path d="M90 42 Q95 62 91 84 M92 92 Q93 100 90 108" stroke="#7a8ad8" stroke-width="1" fill="none" opacity=".45" stroke-linecap="round"/>${P('M64 28 Q42 30 46 52 L78 52 Q82 32 64 28Z', u('HrB'), 1.8)}</g>`;
const tie = `<path d="M66.4 26.6 Q69.6 30 68 34" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M66.4 26.6 Q69.6 30 68 34" stroke="${R.LB}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
const headset = `<path d="M46 52 Q43.4 27.6 62 25.8 Q80.6 27.6 78 52" stroke="${OL}" stroke-width="2.8" fill="none"/><path d="M46 52 Q43.4 27.6 62 25.8 Q80.6 27.6 78 52" stroke="#e4ecff" stroke-width="1.2" fill="none"/>
  ${P('M44.2 48.4 Q47.6 46.6 49.4 49.4 L49 55.4 Q46 57 44.2 54.4Z', R.LB, 1.4)}
  <g class="sgp-mic"><path d="M46.8 56 Q48.6 63.4 56.4 63.8" stroke="${OL}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M46.8 56 Q48.6 63.4 56.4 63.8" stroke="#e4ecff" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <ellipse cx="57.4" cy="63.6" rx="1.9" ry="1.6" fill="${PK}" stroke="${OL}" stroke-width="1"/></g>`;
/* Tanzschritt: linkes Bein gerade, rechtes seitlich ausgestellt */
const legs = `<g class="pi-legs">${limb('M57.8 110 L56.4 140', 6.2, u('Sk'))}${limb('M66.4 109 L76.4 138', 6.2, u('Sk'))}${R.boot(56.2, -1)}
  <g transform="rotate(-8 76.4 150)">${R.boot(76.6, 1)}</g></g>`;
const armUp = `<g class="sgp-micarm">${limb('M51.6 78.4 Q44.6 72 42.2 64 Q40.6 58 40.6 53', 4.8, u('Sk'))}${R.bangle(41.4, 59, -80)}${limb('M40.2 50 L39.6 45.4', 1.8, '#f2c8a4')}${hand(40.6, 52, 3)}</g>`;
const armSide = `<g class="sgp-hiparm">${limb('M72.4 78.4 Q81.6 82 85.6 86.6 Q87.4 81 89.6 77.4', 4.8, u('Sk'))}${R.bangle(88, 81.4, 30)}${hand(90, 76.6, 3.2)}<path d="M88.2 75.6 H91.8 M88.4 77.6 H91.6" stroke="${B.SKD}" stroke-width=".8"/></g>`;
const motion = `<g class="pi-motion" stroke="#fff" stroke-width="1" opacity=".35" stroke-linecap="round" fill="none"><path d="M34 52 Q32 58 34 64 M95 74 Q97 80 95 86 M84 146 Q87 150 86 154"/></g>`;
const body = `${B.shadow(36)}<g class="pi-bob"><g class="sgp-body">${B.behind(pony)}${legs}${R.skirt()}${R.torso}${B.neck(null)}${armSide}
  ${B.head('', R.hairFront(false, tie + headset))}${armUp}${motion}${B.glints([[69, 84, 0], [50, 110, 1.2], [30, 70, 2.4]])}</g></g>`;
return {svg:B.sv(body, R.defs, 1.14)}; })();
