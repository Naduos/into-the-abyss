/* === ENTWURF I2 (05.12.) wie I (Bühnen-Glam nach Ribis Vorlage), Farbwelt nach Vorlage 2, nicht eingebaut. Braucht popidol_base.js + popidol_ribi.js + popidol_rose.js.
   Pinke Haare mit kleinen hohen Zöpfen, schwarzes Crop-Top mit Türkis-Trägern, Rock gestuft Gelb/Schwarz/Türkis, schwarzes Bolero mit Holo-Kanten,
   schwarze Plateaustiefel. Spielstil: leuchtende Sternspange (Star Power), Noten am Kopf (Cheer), Schallwellen am Mikro.
   Drehpunkte: micarm 52/78, hiparm 72/78, Kopf 62/70. === */
const B4_PI_I2 = (() => {
const R = ROSE('pi2'), B = R.B, {P, star, gl, u, f1, OL, TQ, PK, GD} = B;
const bolero = m => { const X = x => f1(m ? 124 - x : x);
  return P(`M${X(51)} 77.6 Q${X(55)} 74.4 ${X(58.6)} 74.8 L${X(56.4)} 79.6 Q${X(54.6)} 84 ${X(53.8)} 87.6 L${X(50.8)} 86.6 Q${X(50)} 82 ${X(51)} 77.6Z`, u('Bk'), 1.6)
    + P(`M${X(43.8)} 82 Q${X(42.6)} 75 ${X(49.6)} 74.6 Q${X(55.4)} 74.8 ${X(55.4)} 79.6 Q${X(50.4)} 84.4 ${X(43.8)} 82Z`, u('Bk'), 1.6)
    + `<path d="M${X(44.8)} 81.4 Q${X(49.6)} 83.6 ${X(54.4)} 80 M${X(58)} 75.6 L${X(56)} 80 Q${X(54.4)} 84 ${X(53.6)} 87" stroke="${u('Holo')}" stroke-width="1.4" fill="none"/>` + star(+X(49.6), 78.4, .42, GD, .7); };
const glitter = (() => { let o = ''; for(let i = 0; i < 12; i++){ const x = 47 + (i * 37 % 30), y = 101 + (i * 23 % 13); o += `<circle cx="${x}" cy="${y}" r=".6" fill="#fff" opacity="${i % 2 ? .45 : .7}"/>`; } return o; })();
const clip = `<circle cx="73.4" cy="37" r="6" fill="url(#pi2Glow)"/>${star(73.4, 37, 1.05, GD, 1)}`;
const earrings = `${star(50, 60.8, .4, TQ, .7)}${star(74, 60.8, .4, TQ, .7)}`;
const body = `${B.shadow(34)}<g class="pi-bob"><g class="sgp-body">${R.hairBack(124)}${R.legs}${R.R.skirt(glitter)}${R.R.torso}${B.neck(null)}${R.choker}${bolero(false)}${bolero(true)}${R.R.armHip}
  ${B.head('', R.hairFront(false, R.tufts + clip), earrings)}${R.R.armMic}${R.waves(55, 64, -60)}${R.note(36, 52, .8)}${R.note(88, 44, .65, PK)}${B.glints([[69, 84, 0], [50, 110, 1.2], [40, 96, 3]])}</g></g>`;
return {svg:B.sv(body, R.defs, 1.14)}; })();
