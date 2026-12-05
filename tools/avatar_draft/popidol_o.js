/* === ENTWURF O (05.12.) Pop Idol Bühnenversion (Farbwelt Vorlage 2), nicht eingebaut. Braucht popidol_base.js + popidol_ribi.js + popidol_rose.js.
   Kurze pink-holo Paillettenjacke mit langen Ärmeln über dem Crop-Shirt, gelber Rock mit Kette, Mikro hoch erhoben, andere Hand offen zum Verbündeten.
   Spielstil: Spotlight-Kegel von oben + Lichtring am Boden (Spotlight), Lichtkranz an der offenen Hand (Spotlight auf Verbündeten),
   Applaus-Herzen (Cheer), Sternfunken (Star Power), Schallwellen am Mikro. Drehpunkte: micarm 52/78, hiparm 72/78. === */
const B4_PI_O = (() => {
const R = ROSE('po'), B = R.B, {P, limb, star, gl, u, f1, OL, TQ, PK, GD} = B;
const defs = R.defs + `<linearGradient id="poSeq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7ab8"/><stop offset=".5" stop-color="#c47cf4"/><stop offset="1" stop-color="#5ee4e0"/></linearGradient>`;
const spot = `<path class="pi-spot" d="M54 -6 L70 -6 L94 157 L30 157Z" fill="url(#poBeam)"/>`;
const seq = (x0, y0, w, h, n) => { let o = ''; for(let i = 0; i < n; i++){ o += `<circle cx="${f1(x0 + (i * 37 % 100) / 100 * w)}" cy="${f1(y0 + (i * 61 % 100) / 100 * h)}" r=".6" fill="#fff" opacity="${i % 2 ? .4 : .7}"/>`; } return o; };
const jacket = `${P('M48.6 79 Q52.6 74.6 58.4 75 L58.6 90.4 L50.6 90.6 Q48.8 85 48.6 79Z', 'url(#poSeq)', 1.8)}${P('M75.4 79 Q71.4 74.6 65.6 75 L65.4 90.4 L73.4 90.6 Q75.2 85 75.4 79Z', 'url(#poSeq)', 1.8)}
  ${seq(50, 77, 8, 12, 7)}${seq(66, 77, 8, 12, 7)}<path d="M50.6 90 L58.6 90 M65.4 90 L73.4 90" stroke="${TQ}" stroke-width="1.6"/>`;
const shoulders = [false, true].map(m => { const X = x => f1(m ? 124 - x : x); return P(`M${X(44)} 82.4 Q${X(43)} 75.2 ${X(50)} 74.4 Q${X(55.6)} 74.8 ${X(55.6)} 79.6 Q${X(50.4)} 84 ${X(44)} 82.4Z`, 'url(#poSeq)', 1.6) + seq(+X(46), 76, 6, 5, 3); }).join('');
const armUp = `<g class="sgp-micarm">${limb('M51.6 78.4 Q44 74 42.4 67 Q42 61 43.4 56.6', 5.4, 'url(#poSeq)')}${B.cuff(41.4, 60, 45.4, 60.8)}
  ${B.handMic(43.4, 54.4, 42.6, 46.6, TQ)}${R.glove(43.4, 55, 3.2, 0)}</g>`;
const armOut = `<g class="sgp-hiparm">${limb('M72.4 78.4 Q80 84 84.6 85.6 Q88.6 84.4 91 82', 5.4, 'url(#poSeq)')}${B.cuff(87, 82.6, 88.4, 86.6)}${R.glove(92, 81.6, 3.2, 70)}
  <circle cx="95.4" cy="78.4" r="5.4" fill="none" stroke="#fff6b0" stroke-width="1.2" opacity=".6"/><circle cx="95.4" cy="78.4" r="3" fill="url(#poGlow)"/></g>`;
const body = `${spot}${R.lightRing}${B.shadow(34)}<g class="pi-bob"><g class="sgp-body">${R.hairBack(128)}${R.legs}${R.skirt}${R.tee}${jacket}${B.neck(null)}${R.choker}${shoulders}${armOut}
  ${B.head('', R.hairFront(false, R.tufts))}${armUp}${R.waves(41, 41, -100)}${R.heart(30, 70, .85)}${R.heart(36, 82, .6, TQ)}${R.heart(92, 98, .7)}${R.sparks([[86, 40, .6], [34, 34, .5], [96, 62, .45]])}
  ${B.glints([[69, 88, 0], [50, 108, 1.2], [56, 80, 2.4]])}</g></g>`;
return {svg:B.sv(body, defs, 1.14)}; })();
