/* === ENTWURF (05.12.), nicht eingebaut: neues Pop-Idol-Modell im Stil der art4-Helden (Stormweaver/Celestial/Druid).
   Gleiche Basis: A3.sv-viewBox, Kopf ~y30-68, Schultern ~y74, Boden y157, Kontur 1.6-2, flache kräftige Verläufe, dezente Glanzlinien.
   Erwachsene Sängerin: langes violettes Haar mit pinker Strähne und Stern-Spange, kurze königsblaue Bühnenjacke mit Puffschultern
   und Türkis-Kanten, weißes Top mit pinkem Stern, Holo-Gürtel, knielanger pinker A-Linien-Rock mit Rüschensaum, dunkle Leggings,
   weiß-türkise Kniestiefel. Handmikro am Mund (Bildseite links), andere Hand in der Hüfte.
   Klassen wie im alten Modell (.sgp-body .sgp-head .sgp-hairback .sgp-hairfront .sgp-hiparm .sgp-micarm .sgp-mic .sgp-eyeR
   .sgp-mouth-sing .sgp-mouth-smile .pi-bob .pi-wink .pi-glint ...), Drehpunkte: micarm 44/78, hiparm 79/76, Kopf 62/66.
   Zum Einbauen: Inhalt nach ev2/art4/popidol.js (Block B4_PI) übernehmen und Drehpunkte in sgIdolGesture/Ruhe anpassen. === */
const B4_PI_DRAFT = (() => {
const {sv, lg, shadow} = A3, f1 = v => (+v).toFixed(1);
const OL = '#160c22', SK = '#ffdcc4', SKD = '#d9a088', TQ = '#3ee0d0', TQD = '#1a9aa0', PK = '#ff5aa8', GD = '#ffd84a';
const holo = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7ff0ff"/><stop offset=".33" stop-color="#ff9ad8"/><stop offset=".66" stop-color="#c8a8ff"/><stop offset="1" stop-color="#a8ffd8"/></linearGradient>`;
const defs = lg('pnHr', '#7a46e0', '#2a1666') + lg('pnHrB', '#5a32b0', '#1c0e48') + lg('pnSk', '#ffe2cc', '#f2bea0') + lg('pnJk', '#4c80f4', '#2240a8')
  + lg('pnSkirt', '#ff6ab4', '#c4287c') + lg('pnTop', '#ffffff', '#d8e2f4') + lg('pnLeg', '#2e2858', '#15112c') + lg('pnBoot', '#ffffff', '#c4e6f2')
  + lg('pnMic', '#f4f6ff', '#9aa8c8') + holo('pnHolo')
  + `<radialGradient id="pnIris" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#b8fff4"/><stop offset=".6" stop-color="#1ab8b0"/><stop offset="1" stop-color="#0a5060"/></radialGradient>`;
const P = (d, fill, sw = 1.8, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
const limb = (d, w, col, oc = OL) => `<path d="${d}" stroke="${oc}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const star = (x, y, s, fill, sw = .9) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -4 L1.2 -1.2 L4 -1.2 L1.8 .7 L2.6 3.6 L0 2 L-2.6 3.6 L-1.8 .7 L-4 -1.2 L-1.2 -1.2Z" fill="${fill}" stroke="${OL}" stroke-width="${f1(sw / s)}" stroke-linejoin="round"/>`;
const gl = (d, o = .45, w = 1) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${o}" stroke-linecap="round"/>`;

/* langes Haar hinten, fällt über den Rücken bis zur Hüfte */
const hairBack = `<g class="sgp-hairback">${P('M47 40 Q36 54 38 72 Q33 88 37 102 Q36 110 33 116 Q42 117 47 110 L50 100 L74 100 L77 110 Q82 117 91 116 Q88 110 87 102 Q91 88 86 72 Q88 54 77 40Z', 'url(#pnHrB)', 1.9)}
  <path d="M41 64 Q37 80 40 96 M83 64 Q87 80 84 96" stroke="#9a78f0" stroke-width="1" fill="none" opacity=".45" stroke-linecap="round"/></g>`;
/* Beine: dunkle Leggings, weiß-türkise Kniestiefel mit pinker Sohle */
const boot = (cx, s) => { const X = dx => f1(cx + s * dx);
  return P(`M${X(-5.4)} 131 L${X(5.4)} 131 L${X(5.2)} 149 Q${X(9.6)} 150 ${X(9.8)} 154 L${X(9.8)} 156.6 L${X(-6)} 156.6 L${X(-5.8)} 149Z`, 'url(#pnBoot)', 1.7)
    + `<path d="M${X(-6)} 154 L${X(9.8)} 154" stroke="${PK}" stroke-width="2.4"/><path d="M${X(-6)} 156.6 L${X(9.8)} 156.6" stroke="${OL}" stroke-width="1.7"/>`
    + P(`M${X(-6)} 129.6 L${X(6)} 129.6 L${X(5.8)} 135 L${X(-5.8)} 135Z`, TQ, 1.5) + star(+X(0), 142, .62, PK, .8) + gl(`M${X(-3.4)} 137 L${X(-3.4)} 148`, .5, .9); };
const legs = `<g class="pi-legs">${limb('M55.6 116 L55 140', 8.2, 'url(#pnLeg)')}${limb('M68.4 116 L69 140', 8.2, 'url(#pnLeg)')}${boot(55, -1)}${boot(69, 1)}</g>`;
/* knielanger A-Linien-Rock mit Falten, Holo-Streifen und weißem Rüschensaum */
const ruffle = (() => { let d = 'M39.6 124'; for(let i = 0; i < 9; i++){ const x0 = 39.6 + i * 5, x1 = x0 + 5; d += ` Q${f1(x0 + 2.5)} ${129.4 + (i % 2 ? .4 : 0)} ${f1(x1)} 124.6`; } return d; })();
const skirt = `<g class="pi-skirtW"><g class="pi-skirt">${P(ruffle + ' L84.6 120 L39.6 120Z', '#fff', 1.6)}
  ${P('M50.4 98 L73.6 98 L85 121.6 Q62 125.4 39 121.6Z', 'url(#pnSkirt)', 1.9)}
  <path d="M56 100 L51.4 122.6 M62 100 L62 124 M68 100 L72.6 122.6" stroke="#8a1a58" stroke-width="1.1" fill="none" opacity=".6"/>
  <path d="M41.6 117.4 Q62 120.6 82.4 117.4" stroke="url(#pnHolo)" stroke-width="2.2" fill="none"/>
  ${gl('M53 102 L47.6 116', .4, 1.1)}</g></g>`;
/* Oberkörper: weißes Top mit pinkem Stern, kurze blaue Jacke, Holo-Gürtel */
const shoulder = (m) => { const X = x => f1(m ? 124 - x : x);
  return P(`M${X(37.6)} 80 Q${X(37)} 71.6 ${X(45.4)} 70.4 Q${X(52.6)} 70.4 ${X(53)} 77 Q${X(48)} 82.6 ${X(37.6)} 80Z`, 'url(#pnJk)', 1.8)
    + `<path d="M${X(39)} 79.4 Q${X(46)} 81.4 ${X(52.2)} 76.8" stroke="${TQ}" stroke-width="1.4" fill="none"/>` + star(+X(45.2), 75.4, .5, GD, .8) + gl(`M${X(41)} 74 Q${X(43.4)} 71.8 ${X(46.6)} 71.6`, .45, .9); };
const torso = `<g class="pi-tor">${P('M51 73 Q62 69.4 73 73 L72.6 98.6 H51.4Z', 'url(#pnTop)', 1.8)}${star(62, 84, 1.05, PK, 1)}<path d="M59.4 81.6 L60.4 80.6" stroke="#fff" stroke-width=".8" opacity=".7"/>
  ${P('M44.6 75 Q50 71 56.4 71.4 L57.4 79 L56 96.6 L47.4 95 Q46.8 85 44.6 75Z', 'url(#pnJk)', 1.8)}${P('M79.4 75 Q74 71 67.6 71.4 L66.6 79 L68 96.6 L76.6 95 Q77.2 85 79.4 75Z', 'url(#pnJk)', 1.8)}
  <path d="M56.2 72.4 L57.2 79 L55.8 96 M67.8 72.4 L66.8 79 L68.2 96" stroke="${TQ}" stroke-width="1.6" fill="none"/>
  <path d="M47.8 94.6 L55.8 96.2 M76.2 94.6 L68.2 96.2" stroke="url(#pnHolo)" stroke-width="2" fill="none"/>
  ${gl('M48 79 Q49 86 49.4 92', .35, 1)}
  ${shoulder(false)}${shoulder(true)}
  ${P('M49.6 95.4 Q62 97.6 74.4 95.4 L74.6 100.4 Q62 102.4 49.4 100.4Z', 'url(#pnHolo)', 1.6)}${star(62, 98.2, .62, GD, .8)}</g>`;
/* Hüft-Arm (Bildseite rechts): Jackenärmel, Türkis-Manschette, Hand in der Hüfte */
const armHip = `<g class="sgp-hiparm">${limb('M80.4 78 Q88.4 85 87 90.4 Q83.6 95.4 77.6 97.4', 6.8, 'url(#pnJk)')}
  <path d="M81.4 93.6 L80 98.8" stroke="${OL}" stroke-width="4.2" stroke-linecap="round"/><path d="M81.4 93.6 L80 98.8" stroke="${TQ}" stroke-width="2.4" stroke-linecap="round"/>
  <ellipse cx="76.4" cy="97.6" rx="3.8" ry="3.3" fill="${SK}" stroke="${OL}" stroke-width="1.3"/><path d="M73.8 96.4 Q76 95.4 78.6 96.6" stroke="${SKD}" stroke-width=".8" fill="none"/></g>`;
/* Handmikro (silberner Korb, holo-pinker Griff) */
const mic = `<g class="sgp-mic"><path d="M44.6 75 L47.8 65" stroke="${OL}" stroke-width="6.2" stroke-linecap="round"/><path d="M44.6 75 L47.8 65" stroke="#ff8ac8" stroke-width="4" stroke-linecap="round"/>
  <path d="M47 67.6 L47.6 65.8" stroke="${TQ}" stroke-width="4"/>
  <circle cx="48.6" cy="61.4" r="4.2" fill="url(#pnMic)" stroke="${OL}" stroke-width="1.4"/><path d="M44.8 60.8 Q48.6 58.8 52.4 61.8 M45.4 63.6 Q48.6 61.6 52 64.4 M48.8 57.4 Q50 61.2 48 65.2" stroke="#6a7698" stroke-width=".6" fill="none"/>
  <circle cx="47.2" cy="59.8" r=".9" fill="#fff" opacity=".75"/></g>`;
const armMic = `<g class="sgp-micarm">${limb('M43.6 78 Q36 86 37.6 91.4 Q40.6 84 44.4 76', 6.8, 'url(#pnJk)')}
  <path d="M41.2 78.4 L45.6 80.2" stroke="${OL}" stroke-width="4.2" stroke-linecap="round"/><path d="M41.2 78.4 L45.6 80.2" stroke="${TQ}" stroke-width="2.4" stroke-linecap="round"/>
  ${mic}<g class="pi-handM"><ellipse cx="44.6" cy="73.8" rx="3.7" ry="3.9" fill="${SK}" stroke="${OL}" stroke-width="1.3"/><path d="M42.2 72.4 Q44.6 71.2 47.2 72.4 M42.2 74.8 Q44.6 73.6 47 74.8" stroke="${SKD}" stroke-width=".8" fill="none"/></g></g>`;
/* Kopf: Gesicht wie Stormweaver/Celestial (Mandelaugen, Brauen, kleiner Mund), türkise Augen */
const eye = (x, m, cls) => { const X = dx => f1(x + m * dx);
  return `<g class="${cls}"><path d="M${X(-3)} 51.4 Q${X(0)} 48.2 ${X(3.2)} 50.8 Q${X(.4)} 54 ${X(-3)} 51.4Z" fill="#fff"/><circle cx="${X(.2)}" cy="51.2" r="2" fill="url(#pnIris)"/><circle cx="${X(.2)}" cy="51.4" r=".8" fill="#0a2430"/><circle cx="${X(.9)}" cy="50.5" r=".6" fill="#fff"/>
  <path d="M${X(-3.2)} 51.2 Q${X(0)} 47.8 ${X(3.4)} 50.6 L${X(4.4)} 49.6" stroke="${OL}" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; };
const face = `${P('M47 48 Q46.4 33 62 31 Q77.6 33 77 48 Q76.6 59 69 65.6 Q62 70 55 65.6 Q47.4 59 47 48Z', 'url(#pnSk)', 2)}
  ${eye(55.2, -1, 'sgp-eyeL')}${eye(68.8, 1, 'sgp-eyeR')}<path class="pi-wink" d="M65.6 51.6 Q68.8 49 72 51.6" stroke="${OL}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0"/>
  <path d="M51.2 46.2 Q54.6 44.4 58 46 M66 46 Q69.4 44.4 72.8 46.2" stroke="#3a1c5a" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <path d="M62 52.6 Q61 56.6 62.4 57.6 Q63.4 58 63.8 57.2" stroke="#b8704e" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <ellipse cx="52.6" cy="57" rx="2.4" ry="1.2" fill="#ff7a9a" opacity=".38"/><ellipse cx="71.4" cy="57" rx="2.4" ry="1.2" fill="#ff7a9a" opacity=".38"/>
  <g class="sgp-mouth-sing"><path d="M59 60.6 Q62 59.8 65 60.6 Q64.4 64.2 62 64.4 Q59.6 64.2 59 60.6Z" fill="#a8284e" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/><path d="M59.6 60.8 Q62 60.2 64.4 60.8 L64.2 61.6 Q62 61.2 59.8 61.6Z" fill="#fff"/></g>
  <g class="sgp-mouth-smile" opacity="0"><path d="M58.6 60.8 Q62 63.6 65.4 60.8" stroke="#a8284e" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
  <g class="pi-mouthO" opacity="0"><ellipse cx="62" cy="62" rx="1.6" ry="2" fill="#a8284e" stroke="${OL}" stroke-width=".7"/></g>`;
const neck = `${P('M57.6 63 H66.4 V73 Q62 75 57.6 73Z', 'url(#pnSk)', 1.6)}<path d="M57.4 70 Q62 72 66.6 70" stroke="${OL}" stroke-width="2.8" fill="none"/><path d="M57.4 70 Q62 72 66.6 70" stroke="${PK}" stroke-width="1.4" fill="none"/>${star(62, 73.4, .42, GD, .7)}`;
/* Haare vorne: seitlicher Pony, lange Seitensträhnen vor den Schultern, pinke Strähne, goldene Stern-Spange */
const hairFront = `<g class="sgp-hairfront">${P('M46.4 52 Q43 34 56 29.4 Q66 26.4 74 31 Q80.6 36 77.6 52 Q76.4 44 72 40 Q66 44.4 58.6 42.8 Q53 43 50 41.6 Q47.4 46 46.4 52Z', 'url(#pnHr)', 1.9)}
  ${P('M47.6 44 Q42 58 45.6 72 Q43.6 80 46 88 Q50.4 82 50 72 Q49 60 51.4 48Z', 'url(#pnHr)', 1.6)}${P('M76.4 44 Q82 58 78.4 72 Q80.4 82 77.6 90 Q73.6 82 74 72 Q75 60 72.6 48Z', 'url(#pnHr)', 1.6)}
  <path d="M74 33.6 Q70.6 38.6 66 41.4 M58.6 42.8 Q62.6 39 64.6 34" stroke="${OL}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  <path d="M77.2 48 Q80.6 60 77 72 Q79 80 77.6 86" stroke="${PK}" stroke-width="2" fill="none" stroke-linecap="round"/>
  ${gl('M50.6 36 Q55.6 31 62.6 30', .4, 1.1)}${star(73.6, 34.4, .95, GD, 1)}<circle cx="72.8" cy="33.2" r=".6" fill="#fff" opacity=".8"/></g>`;
/* dezenter Holo-Glitzer */
const glints = `<g class="pi-glint" fill="#fff">${[[71, 82, 0], [44, 104, .9], [52, 88, 1.7], [80, 112, 2.5]].map(([x, y, b]) => `<path transform="translate(${x} ${y})" d="M0 -2 L.5 -.5 L2 0 L.5 .5 L0 2 L-.5 .5 L-2 0 L-.5 -.5Z" opacity="0"><animate attributeName="opacity" values="0;.85;0;0" keyTimes="0;.08;.18;1" dur="3.4s" begin="${b}s" repeatCount="indefinite"/></path>`).join('')}</g>`;
const body = `${shadow(36)}<g class="pi-bob"><g class="sgp-body">${hairBack}${legs}${skirt}${torso}${armHip}
  <g class="pi-headW"><g class="sgp-head">${neck}${face}${hairFront}</g></g>${armMic}${glints}</g></g>`;
return {svg:sv(body, defs, 1.14)}; })();
