/* === ENTWURF D (05.12.) Pop Idol "Futuristischer Holo-Star", nicht eingebaut. Braucht popidol_base.js.
   Asymmetrischer türkiser Bob (links lang, rechts kurz), silberner Bodysuit mit Holo-Panels und Türkis-Leuchtstreifen,
   schwebende Mikro-Drohne mit Lichtring (Bildseite links), auf der rechten Hand ein schwebender Holo-Stern.
   Drohne = .sgp-mic. Drehpunkte: micarm 49/79, hiparm 75/79, Kopf 62/70. === */
const B4_PI_D = (() => {
const B = PIDB('pd'), {P, limb, star, gl, hand, cuff, u, f1, OL, TQ, PK, GD} = B;
const defs = B.baseDefs + B.lg('pdHr', '#6af0f0', '#1a74b8') + B.lg('pdHrB', '#40c4dc', '#12508e') + B.lg('pdSuit', '#ffffff', '#a6b2cc') + B.lg('pdSuitD', '#dfe6f4', '#8894b0')
  + B.lg('pdBoot', '#ffffff', '#c8d2e6')
  + `<radialGradient id="pdOrb" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#d4dcf0"/><stop offset="1" stop-color="#8a96b8"/></radialGradient>`;
const hairBack = `<g class="sgp-hairback">${P('M45 50 Q42 28 62 27 Q82 28 79 50 L79 58 L46 72Z', u('HrB'), 1.8)}</g>`;
const hairFront = `<g class="sgp-hairfront">${P('M43.6 75 Q39.6 50 46 36 Q54 26 66 27.4 Q79 29.6 80 44 L79.6 57 Q76.4 55 76 47 Q72.4 40.4 65 39.6 Q57.6 42 52.6 47 Q50 57 51.6 72 Q48.4 76 43.6 75Z', u('Hr'), 1.9)}
  <path d="M47 46 Q45 58 47 70 M66 31 Q58 34 53 42" stroke="#c4ffff" stroke-width="1" fill="none" opacity=".35" stroke-linecap="round"/>
  <path d="M44.8 70 Q47.6 72.6 51 71" stroke="${PK}" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`;
const earpiece = `${P('M74.6 56.6 L77.4 55.6 L77.6 60 L74.8 60.6Z', TQ, 1.1)}`;
const boot = (cx, s) => { const X = dx => f1(cx + s * dx);
  return P(`M${X(-3.8)} 134 L${X(3.8)} 134 L${X(3.8)} 150 Q${X(7.4)} 150.6 ${X(7.6)} 154 L${X(7.6)} 156.6 L${X(-4.2)} 156.6 L${X(-4)} 150Z`, u('Boot'), 1.6)
    + `<path d="M${X(-3.8)} 137 L${X(3.8)} 137" stroke="${TQ}" stroke-width="1.6"/><path d="M${X(-4.2)} 154.4 L${X(7.6)} 154.4" stroke="${TQ}" stroke-width="1.8"/>`; };
const legs = `<g class="pi-legs">${limb('M57.8 104 L57 142', 6.4, u('Suit'))}${limb('M66.2 104 L67 142', 6.4, u('Suit'))}
  <path d="M55 108 L54.4 136 M69 108 L69.6 136" stroke="${TQ}" stroke-width="1.2" opacity=".9"/>${boot(57, -1)}${boot(67, 1)}</g>`;
const torso = `<g class="pi-tor">${P('M51 78 Q62 73.6 73 78 L71.6 97 Q71.4 103 72.6 108 L51.4 108 Q52.6 103 52.4 97Z', u('Suit'), 1.8)}
  ${P('M54.6 78 Q62 75.6 69.4 78 L62 91Z', u('Holo'), 1.4)}${star(62, 82.6, .55, '#fff', .8)}
  ${P('M52.8 96.6 Q62 98.6 71.2 96.6 L71.4 100 Q62 102 52.6 100Z', TQ, 1.3)}
  ${P('M53.4 102 L58 104 L56.4 108 L52.4 108Z', u('Holo'), 1.1)}${P('M70.6 102 L66 104 L67.6 108 L71.6 108Z', u('Holo'), 1.1)}
  <path d="M55.6 88 L55.6 95 M68.4 88 L68.4 95" stroke="#8894b0" stroke-width=".8"/>${gl('M53.6 84 L53.8 94', .3, 1)}
  ${P('M45.6 81 L49.4 76 L56 76.4 L54.6 80.4Z', u('Holo'), 1.3)}${P('M78.4 81 L74.6 76 L68 76.4 L69.4 80.4Z', u('Holo'), 1.3)}</g>`;
const collar = `<path d="M58.4 72.6 Q62 74.4 65.6 72.6" stroke="${OL}" stroke-width="3.6" fill="none"/><path d="M58.4 72.6 Q62 74.4 65.6 72.6" stroke="#e8eefc" stroke-width="2" fill="none"/>`;
/* schwebende Mikro-Drohne mit Lichtring */
const drone = `<g class="sgp-mic"><g><circle cx="33" cy="64" r="9.6" fill="none" stroke="${TQ}" stroke-width="1" opacity=".35"/>
  <ellipse cx="33" cy="64" rx="7.6" ry="2.4" fill="none" stroke="${OL}" stroke-width="2.6"/><path d="M25.4 64 A7.6 2.4 0 0 0 40.6 64" fill="none" stroke="${TQ}" stroke-width="1.3"/>
  <circle cx="33" cy="64" r="4" fill="url(#pdOrb)" stroke="${OL}" stroke-width="1.3"/><path d="M29.6 63.4 Q33 61.8 36.4 63.6 M29.4 65.4 Q33 63.8 36.6 65.6 M33 60.2 Q34.2 64 32.6 67.8" stroke="#6a7698" stroke-width=".6" fill="none"/><circle cx="33" cy="68.6" r=".9" fill="${PK}"/>
  <path d="M25.4 64 A7.6 2.4 0 0 1 40.6 64" fill="none" stroke="${TQ}" stroke-width="1.3" opacity=".6"/>
  <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.6;0 0" dur="2.4s" repeatCount="indefinite"/></g></g>`;
const armL = `<g class="sgp-micarm">${limb('M49.4 80 Q43.6 87 41.6 92 Q40 95 38.4 96', 5, u('SuitD'))}${cuff(41.4, 93.6, 39, 91.8)}${hand(37.6, 96.6, 3)}${drone}</g>`;
const armR = `<g class="sgp-hiparm">${limb('M74.6 80 Q82.6 86 84.4 89.4 Q87 85 88.6 81', 5, u('SuitD'))}${cuff(86, 85.4, 89.4, 86.8)}${hand(89, 80.4, 3)}
  <g class="pi-holostar"><ellipse cx="89.6" cy="77" rx="5" ry="1.2" fill="${TQ}" opacity=".3"/>${star(89.8, 70, 1.2, u('Holo'), 1)}
  <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.2;0 0" dur="2s" repeatCount="indefinite"/></g></g>`;
const body = `${B.shadow(34)}<g class="pi-bob"><g class="sgp-body">${B.behind(hairBack)}${legs}${torso}${B.neck(null)}${collar}
  ${B.head('', hairFront, earpiece)}${armL}${armR}${B.glints([[69, 86, 0], [55, 120, 1.2], [93, 64, 2.4]])}</g></g>`;
return {svg:B.sv(body, defs, 1.14)}; })();
