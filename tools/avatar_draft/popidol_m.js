/* === ENTWURF M (05.12.) Pop Idol mit Lederjacke und Kopfhörern (Farbwelt Vorlage 2), nicht eingebaut. Braucht popidol_base.js + popidol_ribi.js + popidol_rose.js.
   Offene schwarze Lederjacke mit Holo-Nieten über dem Crop-Shirt, türkise Kopfhörer um den Hals, gelber Rock mit Kette, Handmikro, Hand in der Hüfte.
   Spielstil: kleiner Bühnenstrahler am Gürtel mit Lichtkegel (Spotlight), Schallwellen am Mikro, Noten (Cheer). Drehpunkte: micarm 52/78, hiparm 72/78. === */
const B4_PI_M = (() => {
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
