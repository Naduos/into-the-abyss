/* === ENTWURF N (05.12.) Pop Idol mit Mikroständer über der Schulter (zitiert die Schwert-Pose der Vorlage 2), nicht eingebaut. Braucht popidol_base.js + popidol_ribi.js + popidol_rose.js.
   Crop-Shirt, gelber Rock mit Kette, Handschuhe; linke Hand hält den Ständer, der über die Schulter ragt (Mikro oben = .sgp-mic), rechte Hand in der Hüfte.
   Spielstil: leuchtender Stern + Sternfunken am Mikro (Star Power), Schallwellen, türkiser Lichtring am Boden (Spotlight). Drehpunkte: micarm 52/78, hiparm 72/78. === */
const B4_PI_N = (() => {
const R = ROSE('pn'), B = R.B, {P, limb, star, gl, u, f1, OL, TQ, PK, GD} = B;
/* Ständer: unten vor dem Körper (rechts unten), über die linke Schulter nach oben links */
const pole = `<g class="pi-stand"><path d="M60 110 L36.4 46" stroke="${OL}" stroke-width="3.4" stroke-linecap="round"/><path d="M60 110 L36.4 46" stroke="#c4ccdc" stroke-width="1.8" stroke-linecap="round"/>
  ${P('M57.6 106 L62.6 104.4 L64 108.6 L59 110.2Z', R.BK, 1.1)}${P('M42.6 62.4 L46 61.2 L47 64.2 L43.6 65.4Z', R.BK, 1)}
  <path d="M36.6 46.4 L30.6 40.6" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M36.6 46.4 L30.6 40.6" stroke="#c4ccdc" stroke-width="1.4" stroke-linecap="round"/></g>`;
const mic = `<g class="sgp-mic">${B.handMic(32.4, 42.4, 29, 38.6, TQ)}</g>`;
const armMic = `<g class="sgp-micarm">${limb('M51.6 78.4 Q45 85 46.4 90.4 Q49 86 50 82', 4.8, u('Sk'))}${R.sleeve(false)}${R.glove(50, 81.4, 3.2, 70)}</g>`;
const body = `${R.lightRing}${B.shadow(34)}<g class="pi-bob"><g class="sgp-body">${R.hairBack(128)}${R.legs}${R.skirt}${R.tee}${B.neck(null)}${R.choker}${R.armHip}
  ${B.head('', R.hairFront(false, R.tufts))}${pole}${mic}${armMic}${R.glowStar(27, 33, .8)}${R.sparks([[21, 40, .7], [33, 28, .55], [22, 30, .45]])}${R.waves(29, 37, -130)}
  ${R.heart(90, 60, .8)}${B.glints([[69, 84, 0], [50, 108, 1.2], [80, 108, 2.4]])}</g></g>`;
return {svg:B.sv(body, R.defs, 1.14)}; })();
