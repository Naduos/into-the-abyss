/* === ENTWURF L (05.12.) Pop Idol nah am Vibe der Vorlage 2, nicht eingebaut. Braucht popidol_base.js + popidol_ribi.js + popidol_rose.js.
   Lange pinke Haare mit kleinen hohen Zöpfen, schwarzes Crop-Shirt mit türkiser Stern-Grafik, senfgelber Minirock mit Silberkette,
   fingerlose Handschuhe, Choker, Handmikro statt Schwert, Peace-Zeichen am Gesicht.
   Spielstil: leuchtender Stern am Choker (Star Power), Schallwellen am Mikro, Note + Applaus-Herz (Cheer). Drehpunkte: micarm 52/78, hiparm 72/78. === */
const B4_PI_L = (() => {
const R = ROSE('pl'), B = R.B, {PK, TQ} = B;
const body = `${B.shadow(34)}<g class="pi-bob"><g class="sgp-body">${R.hairBack(128)}${R.legs}${R.skirt}${R.tee}${B.neck(null)}${R.choker}${R.armPeace}
  ${B.head('', R.hairFront(false, R.tufts))}${R.armMic()}${R.waves(55, 64, -60)}${R.heart(90, 54, .9)}${R.note(36, 54, .75)}${B.glints([[69, 84, 0], [50, 108, 1.2], [92, 66, 2.4]])}</g></g>`;
return {svg:B.sv(body, R.defs, 1.14)}; })();
