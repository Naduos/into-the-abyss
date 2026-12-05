/* === ENTWURF K (05.12.) Pop Idol nach Ribis Vorlage mit Holo-Cape und Bühnenlicht, nicht eingebaut. Braucht popidol_base.js + popidol_ribi.js.
   Gleiches Outfit wie H, dazu ein weites Holo-Cape mit hohem Kragen und Sternsaum (gibt Breite), schwacher Spotlight-Kegel von oben,
   Sternspange im Haar. Drehpunkte: micarm 52/78, hiparm 72/78, Kopf 62/70. === */
const B4_PI_K = (() => {
const R = RIBI('pk'), B = R.B, {P, star, gl, u, f1, OL, TQ, PK, GD} = B;
const defs = R.defs + `<linearGradient id="pkCape" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#78c8ff"/><stop offset=".4" stop-color="#9a8cf4"/><stop offset=".75" stop-color="#f08ad0"/><stop offset="1" stop-color="#6ae4d8"/></linearGradient>`
  + `<linearGradient id="pkCapeIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2a6a"/><stop offset="1" stop-color="#1a1a48"/></linearGradient>`
  + `<linearGradient id="pkSpot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity="0"/><stop offset=".3" stop-color="#fff6d8" stop-opacity=".16"/><stop offset="1" stop-color="#fff6d8" stop-opacity=".03"/></linearGradient>`;
const spot = `<path class="pi-spot" d="M52 -6 L72 -6 L98 157 L26 157Z" fill="url(#pkSpot)"/>`;
const cape = `<g class="pi-cape">${P('M50.4 77 Q36 98 29 150 Q45 156.4 62 154.6 Q79 156.4 95 150 Q88 98 73.6 77Z', 'url(#pkCape)', 1.9)}
  ${P('M53 80 Q42 102 37.4 148 Q50 152 62 151 Q74 152 86.6 148 Q82 102 71 80Z', 'url(#pkCapeIn)', 1.3)}
  <path d="M33 128 Q31 138 30.4 146 M91 128 Q93 138 93.6 146" stroke="#fff" stroke-width="1" fill="none" opacity=".35" stroke-linecap="round"/>
  ${[[33, 146], [45, 151], [79, 151], [91, 146]].map(([x, y]) => star(x, y, .55, GD, .8)).join('')}</g>`;
const collar = `${P('M51 78.6 Q47.4 70.4 49.6 64.4 Q54.4 70.4 57.4 74.4Z', 'url(#pkCape)', 1.5)}${P('M73 78.6 Q76.6 70.4 74.4 64.4 Q69.6 70.4 66.6 74.4Z', 'url(#pkCape)', 1.5)}
  <circle cx="54.6" cy="77.6" r="1.6" fill="${GD}" stroke="${OL}" stroke-width=".8"/><circle cx="69.4" cy="77.6" r="1.6" fill="${GD}" stroke="${OL}" stroke-width=".8"/>`;
const clip = `${star(73.6, 36.6, 1, GD, 1)}`;
const body = `${spot}${B.shadow(40)}<g class="pi-bob"><g class="sgp-body">${cape}${R.hairBack(116)}${R.legs}${R.skirt()}${R.torso}${B.neck(null)}${collar}${R.armHip}
  ${B.head('', R.hairFront(true, clip))}${R.armMic}${B.glints([[69, 84, 0], [36, 120, 1.2], [88, 112, 2.4], [62, 20, 3]])}</g></g>`;
return {svg:B.sv(body, defs, 1.14)}; })();
