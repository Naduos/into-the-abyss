/* === ENTWURF I (05.12.) Pop Idol nach Ribis Vorlage mit mehr Bühnen-Glam, nicht eingebaut. Braucht popidol_base.js + popidol_ribi.js.
   Wie H, dazu kurzes Holo-Bolero-Jäckchen mit Puffärmeln, goldene Sternspange statt Haarband, Stern-Ohrringe, Glitzer auf dem Rock,
   kleiner Stern-Anhänger am Gürtel. Drehpunkte: micarm 52/78, hiparm 72/78, Kopf 62/70. === */
const B4_PI_I = (() => {
const R = RIBI('pi'), B = R.B, {P, star, gl, u, f1, OL, TQ, PK, GD} = B;
const defs = R.defs + `<linearGradient id="piJk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fd8ff"/><stop offset=".5" stop-color="#b49cff"/><stop offset="1" stop-color="#ff8ccc"/></linearGradient>`;
const bolero = m => { const X = x => f1(m ? 124 - x : x);
  return P(`M${X(51)} 77.6 Q${X(55)} 74.4 ${X(58.6)} 74.8 L${X(56.4)} 79.6 Q${X(54.6)} 84 ${X(53.8)} 87.6 L${X(50.8)} 86.6 Q${X(50)} 82 ${X(51)} 77.6Z`, 'url(#piJk)', 1.6)
    + P(`M${X(43.8)} 82 Q${X(42.6)} 75 ${X(49.6)} 74.6 Q${X(55.4)} 74.8 ${X(55.4)} 79.6 Q${X(50.4)} 84.4 ${X(43.8)} 82Z`, 'url(#piJk)', 1.6)
    + `<path d="M${X(44.8)} 81.4 Q${X(49.6)} 83.6 ${X(54.4)} 80" stroke="#fff" stroke-width="1.2" fill="none"/>` + star(+X(49.6), 78.4, .42, GD, .7); };
const glitter = (() => { let o = ''; for(let i = 0; i < 12; i++){ const x = 47 + (i * 37 % 30), y = 101 + (i * 23 % 13); o += `<circle cx="${x}" cy="${y}" r=".6" fill="#fff" opacity="${i % 2 ? .45 : .7}"/>`; } return o; })();
const clip = `${star(73.4, 37, 1.05, GD, 1)}${star(68.6, 33.6, .55, '#fff', .8)}`;
const earrings = `${star(50, 60.8, .4, GD, .7)}${star(74, 60.8, .4, GD, .7)}`;
const charm = `<path d="M66.6 100 L67 103" stroke="#c4ccdc" stroke-width="1"/>${star(67, 104.6, .45, GD, .7)}`;
const body = `${B.shadow(34)}<g class="pi-bob"><g class="sgp-body">${R.hairBack()}${R.legs}${R.skirt(glitter)}${R.torso}${charm}${B.neck(R.LB)}${bolero(false)}${bolero(true)}${R.armHip}
  ${B.head('', R.hairFront(false, clip), earrings)}${R.armMic}${B.glints([[69, 84, 0], [50, 110, 1.2], [76, 108, 2.4], [40, 96, 3]])}</g></g>`;
return {svg:B.sv(body, defs, 1.14)}; })();
