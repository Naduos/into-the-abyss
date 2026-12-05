/* === ENTWURF H (05.12.) Pop Idol nach Ribis Vorlage, möglichst originalgetreu, nicht eingebaut. Braucht popidol_base.js + popidol_ribi.js.
   Lange dunkle Wellenhaare mit hellblauem Haarband und Strähne, Holo-Crop-Top, grauer Gürtel, gestufter Holo-Faltenrock,
   Hand in der Hüfte, hellblaues Handmikro am Mund, weiße Plateau-Schnürstiefel, Armbänder. Drehpunkte: micarm 52/78, hiparm 72/78, Kopf 62/70. === */
const B4_PI_H = (() => {
const R = RIBI('ph'), B = R.B;
const body = `${B.shadow(34)}<g class="pi-bob"><g class="sgp-body">${R.hairBack()}${R.legs}${R.skirt()}${R.torso}${B.neck(null)}${R.armHip}
  ${B.head('', R.hairFront(true))}${R.armMic}${B.glints([[69, 84, 0], [50, 110, 1.2], [76, 108, 2.4]])}</g></g>`;
return {svg:B.sv(body, R.defs, 1.14)}; })();
