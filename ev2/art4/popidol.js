/* === Pop Idol (ENTWURF 03.12.): rosa-blaues Haar mit Spangen, Regenbogen-Pailletten-Jacke, Rüschenrock in 4 Lagen, Armbänder, Mikro in der Hand.
   Ruhe-Moment: kleiner Hüpfer mit Mikro-Pose, Zwinkern, Paillettenglitzer, ein paar Konfettistücke.
   Tod: Spotlight flackert und geht aus, sie zerfällt von unten nach oben in Konfetti und Glitzer, das Mikro fällt (leise Rückkopplung).
   Kompatibel: .sgp-body .sgp-head .sgp-hairback .sgp-hairfront .sgp-hiparm .sgp-micarm .sgp-mic .sgp-eyeR .sgp-mouth-sing .sgp-mouth-smile bleiben erhalten. === */
const B4_PI = (() => {
const {sv, lg, shadow} = A3, f1 = v => (+v).toFixed(1);
const OL = '#1a0c1c', SK = '#ffdcc4', SKD = '#d9a48a', SO = '#4a2030';
const RB = ['#ff4f7a', '#ff9a3c', '#ffd93c', '#4fd67a', '#3cb4ff', '#9a6aff'];
const PK = '#ff9ad2', CY = '#6ad0ff';
const hard = (id, cols, x1, x2, y1 = 0, y2 = 0) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${cols.map((c, i) => `<stop offset="${f1(i / cols.length)}" stop-color="${c}"/><stop offset="${f1((i + 1) / cols.length)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const tier = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${b}"/><stop offset=".5" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const defs = lg('piHair', '#ffc2e4', '#e8609e') + lg('piHairB', '#f08ac0', '#b0407a') + lg('piBlue', '#a8e4ff', '#3a8ae0') + lg('piSk', '#ffe4d0', '#f4c4a6')
  + lg('piBoot', '#ffffff', '#f0d4ec') + lg('piMic', '#4a4a58', '#141418') + lg('piMetal', '#ffffff', '#9aa4b4')
  + hard('piTop', RB, 52, 72) + hard('piJk', ['#ff6a90', '#ffb04a', '#ffe45a', '#6ae08a', '#5ac0ff', '#b088ff'], 40, 84, 64, 86)
  + tier('piT1', '#ff6a8e', '#e0305a') + tier('piT2', '#ffc04a', '#f08a1a') + tier('piT3', '#6ae08a', '#22a856') + tier('piT4', '#6ac4ff', '#7a5ae8')
  + `<radialGradient id="piIris" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#ffb8f0"/><stop offset=".55" stop-color="#c060d8"/><stop offset="1" stop-color="#5a2a8a"/></radialGradient>`;

/* Rüschenlage: oben gerade (liegt unter der Lage darüber), unten Bögen */
const ruffle = (y0, y1, xl0, xr0, xl1, xr1, n, fill, cls) => { const w = (xr1 - xl1) / n; let d = `M${xl0} ${y0} L${xr0} ${y0} L${xr1} ${y1}`;
  for(let i = n - 1; i >= 0; i--){ const xa = xl1 + i * w; d += ` Q${f1(xa + w / 2)} ${f1(y1 + 4.2)} ${f1(xa)} ${y1}`; }
  let lines = ''; for(let i = 1; i < n; i++){ const x = xl1 + i * w, xt = xl0 + (xr0 - xl0) * i / n; lines += `M${f1(xt)} ${y0 + 2} Q${f1((xt + x) / 2 + (i - n / 2) * .3)} ${f1((y0 + y1) / 2)} ${f1(x)} ${y1 + 1.4} `; }
  let hem = ''; for(let i = 0; i < n; i++){ const xa = xl1 + i * w; hem += `M${f1(xa + 1)} ${f1(y1 + .8)} Q${f1(xa + w / 2)} ${f1(y1 + 3.6)} ${f1(xa + w - 1)} ${f1(y1 + .8)} `; }
  return `<g class="${cls}"><path d="${d}Z" fill="url(#${fill})" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><path d="${lines}" stroke="${OL}" stroke-width=".7" fill="none" opacity=".35"/><path d="${hem}" stroke="#fff" stroke-width=".9" fill="none" opacity=".45"/></g>`; };
const skirt = `<g class="pi-skirt">${ruffle(108, 124, 41, 83, 34, 90, 9, 'piT4', 'pi-t4')}${ruffle(100, 116, 43, 81, 37, 87, 8, 'piT3', 'pi-t3')}${ruffle(93, 108, 46, 78, 40, 84, 7, 'piT2', 'pi-t2')}${ruffle(87, 100, 50, 74, 44, 80, 6, 'piT1', 'pi-t1')}</g>`;
const belt = `<path d="M50 86 Q62 89 74 86 L74.4 90.4 Q62 93.4 49.6 90.4Z" fill="url(#piTop)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M51 92 Q62 95.6 73 92" stroke="${OL}" stroke-width="2.6" fill="none"/><path d="M51 92 Q62 95.6 73 92" stroke="#fff4c8" stroke-width="1.4" fill="none" stroke-dasharray="1.4 1.2"/>`;
const legs = `<path d="M56 120 L55.6 138 M68 120 L68.4 138" stroke="${SO}" stroke-width="8.6" stroke-linecap="round"/><path d="M56 120 L55.6 138 M68 120 L68.4 138" stroke="url(#piSk)" stroke-width="6.2" stroke-linecap="round"/>`;
const boot = (x, s) => { const P = (dx, y) => `${f1(x + s * dx)} ${y}`;
  return `<path d="M${P(-4.8, 132)} Q${P(0, 130.4)} ${P(4.8, 132)} L${P(4.4, 148.6)} Q${P(9.6, 149.6)} ${P(9.8, 154.4)} L${P(9.8, 157)} L${P(-4.8, 157)} L${P(-4.6, 148)}Z" fill="url(#piBoot)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M${P(-4.7, 134.4)} Q${P(0, 132.6)} ${P(4.7, 134.4)}" stroke="${PK}" stroke-width="2.4" fill="none"/><path d="M${P(-4.6, 136.8)} Q${P(0, 135)} ${P(4.6, 136.8)}" stroke="${CY}" stroke-width="1.6" fill="none"/>
  <path d="M${P(-4.6, 155)} H${f1(x + s * 9.6)}" stroke="${PK}" stroke-width="2"/><path d="M${P(-2, 139.6)} V146" stroke="#fff" stroke-width="1" opacity=".45" stroke-linecap="round"/>`; };
const feet = `<g class="pi-boots">${boot(56, -1)}${boot(68, 1)}</g>`;
/* Oberteil: senkrechte Regenbogenstreifen, schmale Taille */
const top = `<path d="M50 66 Q62 63 74 66 L73 79 Q72 84 73.4 88 H50.6 Q52 84 51 79Z" fill="url(#piTop)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M51.6 72 Q62 75 72.4 72" stroke="#fff" stroke-width="1" fill="none" opacity=".35"/>`;
/* Kette + Choker */
const neck = `<path d="M57.4 54 H66.6 V64 Q62 66 57.4 64Z" fill="url(#piSk)"/><path d="M57.4 54 V63.4 M66.6 54 V63.4" stroke="${SO}" stroke-width="1.4"/>
  <path d="M57 59.6 Q62 61.4 67 59.6" stroke="${OL}" stroke-width="3.2" fill="none"/><path d="M57 59.6 Q62 61.4 67 59.6" stroke="${PK}" stroke-width="2" fill="none"/>
  <path d="M62 61.6 l-2.2 -1.9 q-1.2 -1.6 .5 -2.4 q1.1 -.4 1.7 .7 q.6 -1.1 1.7 -.7 q1.7 .8 .5 2.4Z" transform="translate(0 2.8)" fill="#ff5a9a" stroke="${OL}" stroke-width=".7"/>`;
const chains = `<g class="pi-chains"><path d="M55.4 64 Q62 72.6 68.6 64" stroke="#ffe8a0" stroke-width="1" fill="none"/>
  ${[[57, 66.6, RB[4]], [59.4, 68.8, RB[2]], [62, 69.6, RB[0]], [64.6, 68.8, RB[3]], [67, 66.6, RB[5]]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="1.25" fill="${c}" stroke="${OL}" stroke-width=".5"/>`).join('')}
  <path d="M54.6 65 Q62 78 69.4 65" stroke="#ffe8a0" stroke-width=".8" fill="none" opacity=".9"/><circle cx="62" cy="72.4" r="1.7" fill="#bff0ff" stroke="${OL}" stroke-width=".6"/></g>`;
/* Pailletten-Jacke: offene Vorderteile + Puffärmel, Paillettenpunkte */
const sq = pts => pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? .75 : 1}" fill="#fff" opacity="${i % 2 ? .55 : .35}"/>`).join('');
const jacket = `<g class="pi-jacket"><path d="M50 65.6 Q45 66 43 69 L44 82 Q48 84.6 52.6 83 L53 74 Q52 69 55.6 64.6Z" fill="url(#piJk)" stroke="${OL}" stroke-width="1.7" stroke-linejoin="round"/>
  <path d="M74 65.6 Q79 66 81 69 L80 82 Q76 84.6 71.4 83 L71 74 Q72 69 68.4 64.6Z" fill="url(#piJk)" stroke="${OL}" stroke-width="1.7" stroke-linejoin="round"/>
  <path d="M55.6 64.6 L52 71 L54.6 72 L53 74 M68.4 64.6 L72 71 L69.4 72 L71 74" stroke="${OL}" stroke-width="1.1" fill="none" stroke-linejoin="round"/>
  ${sq([[46, 71], [48.6, 74], [45.6, 77.4], [49.6, 79.4], [51, 70.4], [46.8, 80.8], [78, 71], [75.4, 74], [78.4, 77.4], [74.4, 79.4], [73, 70.4], [77.2, 80.8]])}</g>`;
const sleeve = (x, s, cls) => `<g class="${cls}"><path d="M${x - 7.4} 66 Q${x} 60.4 ${x + 7.4} 66 Q${x + 8.4 * s * 0 + 8.4} 73 ${x + 4 * s} 76 Q${x} 77.4 ${x - 4 * s} 76 Q${x - 8.4} 73 ${x - 7.4} 66Z" fill="url(#piJk)" stroke="${OL}" stroke-width="1.7" stroke-linejoin="round"/>
  <path d="M${x - 5} 75 Q${x} 78.6 ${x + 5} 75" stroke="${OL}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M${x - 5} 75 Q${x} 78.6 ${x + 5} 75" stroke="#fff4f8" stroke-width="2" fill="none" stroke-linecap="round"/>
  ${sq([[x - 3.4, 66.4], [x + 1, 65], [x + 3.6, 69.6], [x - 1.4, 71.4], [x + 4.6, 66.6]])}<path d="M${x - 4} 64.4 Q${x} 62.4 ${x + 3.4} 63.6" stroke="#fff" stroke-width=".9" fill="none" opacity=".45"/></g>`;
const bangles = (pts, w) => pts.map(([x1, y1, x2, y2], i) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${OL}" stroke-width="${w + 1.4}" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${RB[(i * 2 + 1) % 6]}" stroke-width="${w}" stroke-linecap="round"/>`).join('');
const limb = (d, w) => `<path d="${d}" stroke="${SO}" stroke-width="${w + 2.4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="url(#piSk)" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
/* linker Arm (Bildseite links): offen zur Seite gestreckt, Armbänder */
const armL = `<g class="sgp-hiparm"><g class="pi-armL">${limb('M46 72 Q39.6 80 36.4 88 Q33.6 94 29.6 97', 5.8)}
  ${bangles([[33.6, 90.2, 37.6, 93], [32.4, 92, 36.2, 94.8], [31.2, 93.8, 34.8, 96.6]], 1.5)}
  <path d="M28 96.6 Q25 96.4 24.6 99" stroke="${SO}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M28 96.6 Q25 96.4 24.6 99" stroke="${SK}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <ellipse cx="30" cy="98.4" rx="3.4" ry="3.9" fill="${SK}" stroke="${SO}" stroke-width="1.2"/></g>${sleeve(45, -1, 'pi-slL')}</g>`;
/* Mikro: dunkler Griff, silberner Korb, rosa Ring */
const mic = `<g class="sgp-mic"><path d="M74.4 56.6 L81.8 70.4" stroke="${OL}" stroke-width="6.2" stroke-linecap="round"/><path d="M74.4 56.6 L81.8 70.4" stroke="url(#piMic)" stroke-width="4" stroke-linecap="round"/>
  <path d="M75.4 58.6 L76.8 61.2" stroke="${PK}" stroke-width="4.6"/><path d="M76.6 60 L80.6 67.6" stroke="#fff" stroke-width=".8" opacity=".3" stroke-linecap="round"/>
  <circle cx="73.4" cy="54.4" r="4.3" fill="url(#piMetal)" stroke="${OL}" stroke-width="1.3"/><path d="M69.6 53.6 Q73.4 51.6 77 55.4 M70.2 56.4 Q73.4 54.4 76.4 57.6 M71.6 51 Q73.6 54.4 72.4 58.4" stroke="#6a7484" stroke-width=".6" fill="none"/>
  <circle cx="72" cy="52.6" r="1" fill="#fff" opacity=".8"/></g>`;
const bR = [[84.4, 73], [86, 74.8]].map(([x, y]) => [f1(x - 2.2), f1(y + 2), f1(x + 2.2), f1(y - 2)]);
const armR = `<g class="sgp-micarm">${sleeve(79, 1, 'pi-slR')}<g class="pi-armR">${limb('M82 74 Q90 77 91 80 Q88 74 81 68', 5)}
  ${bangles(bR, 1.4)}</g>${mic}
  <g class="pi-handR"><circle cx="79.6" cy="66.6" r="3.9" fill="${SK}" stroke="${SO}" stroke-width="1.2"/><path d="M76.4 64.8 Q79 63.4 81.8 64.8 M76.2 67.2 Q78.6 66 81.4 67.4" stroke="${SKD}" stroke-width=".8" fill="none"/></g></g>`;
/* Haare hinten: rosa mit blauen Strähnen, Spitzen nach außen geschwungen */
const hairBack = `<g class="sgp-hairback"><path d="M46 36 Q40 50 42 62 Q40 72 34 78 Q42 80 47 74 Q46 82 41 88 Q50 87 53 76 L71 76 Q74 87 83 88 Q78 82 77 74 Q82 80 90 78 Q84 72 82 62 Q84 50 78 36Z" fill="url(#piHairB)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M44.6 58 Q44.6 70 38.4 77.4 M79.4 58 Q79.4 70 85.6 77.4" stroke="url(#piBlue)" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M48.4 66 Q48 78 43.6 86 M75.6 66 Q76 78 80.4 86" stroke="#ffd2ec" stroke-width="1" fill="none" opacity=".5"/></g>`;
/* Gesicht: große Augen, offenes Lächeln (Singen) bzw. geschlossenes Lächeln */
const eye = (x, cls) => `<g class="${cls}"><ellipse cx="${x}" cy="45" rx="3.2" ry="3.9" fill="#fff" stroke="${OL}" stroke-width=".7"/><ellipse cx="${x + .2}" cy="45.5" rx="2.5" ry="3.2" fill="url(#piIris)"/><ellipse cx="${x + .2}" cy="45.9" rx="1.1" ry="1.5" fill="#2a0e3a"/>
  <circle cx="${x + 1}" cy="44" r="1" fill="#fff"/><circle cx="${x - .7}" cy="47" r=".5" fill="#fff" opacity=".8"/><path d="M${x - 3.6} 42.2 Q${x} 39.8 ${x + 3.6} 42" stroke="${OL}" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>`;
const face = `<ellipse cx="62" cy="44.4" rx="13.4" ry="15" fill="url(#piSk)" stroke="${SO}" stroke-width="1.8"/>
  ${eye(56.4, 'sgp-eyeL')}${eye(67.6, 'sgp-eyeR')}<path class="pi-wink" d="M64.2 45.6 Q67.6 42.6 71 45.6" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0"/>
  <path d="M53 39.2 Q56 37.9 59 39.2 M65 39.2 Q68 37.9 71 39.2" stroke="#b04a80" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <ellipse cx="53.2" cy="50.6" rx="2.8" ry="1.5" fill="#ff7aa8" opacity=".5"/><ellipse cx="70.8" cy="50.6" rx="2.8" ry="1.5" fill="#ff7aa8" opacity=".5"/>
  <g class="sgp-mouth-sing"><path d="M58.4 51.6 Q62 51 65.6 51.6 Q65.2 56.8 62 57 Q58.8 56.8 58.4 51.6Z" fill="#8a1838" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/><path d="M59 51.8 Q62 51.4 65 51.8 L64.8 52.8 Q62 52.4 59.2 52.8Z" fill="#fff"/><path d="M59.6 55.4 Q62 54 64.4 55.4 Q62 57 59.6 55.4Z" fill="#ff7a9a"/></g>
  <g class="sgp-mouth-smile" opacity="0"><path d="M58.6 52 Q62 55.6 65.4 52" stroke="#8a1838" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>
  <g class="pi-mouthO" opacity="0"><ellipse cx="62" cy="54" rx="1.6" ry="2" fill="#8a1838" stroke="${OL}" stroke-width=".7"/></g>`;
/* Haare vorne: Pony mit Spitzen, Seitensträhnen, Spangen */
const hairFront = `<g class="sgp-hairfront"><path d="M47.6 46 Q45 28 60 26.4 Q76 26 77.6 40 Q78 44 76.6 47 Q75 37 70 34 Q70 37.4 66.6 38.6 Q67 36 65 33.6 Q62 37 57.6 38 Q59 36 58.6 33.8 Q53.6 37 52.4 40.4 Q51 38.6 50.8 37 Q48.6 40.6 47.6 46Z" fill="url(#piHair)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M48 41 Q44.6 50 46 58 Q47.4 60.6 49.4 58.4 Q48.4 50 50.6 44Z M76 41 Q79.4 50 78 58 Q76.6 60.6 74.6 58.4 Q75.6 50 73.4 44Z" fill="url(#piHair)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M71.4 30 Q74.4 34.6 74.6 40 M65.6 28.6 Q67.6 32 67.4 36" stroke="url(#piBlue)" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M76.6 45 Q77.8 51 76.4 56.6" stroke="url(#piBlue)" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M52.6 30.6 Q58.6 27.6 64 28.6" stroke="#fff" stroke-width="1" fill="none" opacity=".4" stroke-linecap="round"/>
  <g class="pi-clips"><rect x="47.6" y="33.6" width="8" height="2.4" rx="1.1" transform="rotate(-30 51.6 34.8)" fill="#ffe45a" stroke="${OL}" stroke-width=".9"/><rect x="48.6" y="37.4" width="7" height="2.2" rx="1.1" transform="rotate(-30 52 38.5)" fill="${CY}" stroke="${OL}" stroke-width=".9"/>
  <path transform="translate(73.4 31.4) scale(.9)" d="M0 -3.6 L1 -1 L3.6 -1 L1.6 .8 L2.3 3.4 L0 1.9 L-2.3 3.4 L-1.6 .8 L-3.6 -1 L-1 -1Z" fill="#ffe45a" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/></g></g>`;
/* Pailletten-Glitzer (dezent, versetzt) */
const glints = `<g class="pi-glint" fill="#fff">${[[47, 76, 0], [77, 68.6, .9], [44.6, 69.4, 1.7], [79.6, 79, 2.5]].map(([x, y, b]) => `<path transform="translate(${x} ${y})" d="M0 -2.2 L.5 -.5 L2.2 0 L.5 .5 L0 2.2 L-.5 .5 L-2.2 0 L-.5 -.5Z" opacity="0"><animate attributeName="opacity" values="0;.9;0;0" keyTimes="0;.08;.18;1" dur="3.4s" begin="${b}s" repeatCount="indefinite"/></path>`).join('')}</g>`;
const body = `${shadow(38)}<g class="pi-bob"><g class="sgp-body"><g class="pi-legs">${legs}${feet}</g>${hairBack}${skirt}<g class="pi-tor">${top}${belt}${chains}${jacket}</g>${armL}
  <g class="pi-headW"><g class="sgp-head">${neck}${face}${hairFront}</g></g>${armR}${glints}</g></g>`;
return {svg:sv(body, defs, 1.08), RB}; })();
SPEC_ART.popidol = B4_PI.svg; try { SPEC_ART_BASE.popidol = B4_PI.svg; } catch(e){}

/* Cheer-Geste (Spotlight/Cheer-Gewinn): Mikro hoch, Lächeln – Drehpunkt = neue Schulter */
sgIdolGesture = function(h){
  if(h.spec !== 'popidol') return; const svg = a3Svg(h); if(!svg) return;
  const arm = svg.querySelector('.sgp-micarm'), sing = svg.querySelector('.sgp-mouth-sing'), smile = svg.querySelector('.sgp-mouth-smile');
  if(h._sgGest && performance.now() - h._sgGest < 900) return; h._sgGest = performance.now();
  a3An(arm, 79, 68, [{transform:'none'}, {transform:'rotate(-16deg) translate(1px,-3px)', offset:.22, easing:'ease-out'}, {transform:'rotate(-16deg) translate(1px,-3px)', offset:.75}, {transform:'none'}], 1100);
  if(sing && smile){ sing.animate([{opacity:1}, {opacity:0, offset:.12}, {opacity:0, offset:.85}, {opacity:1}], {duration:1100}); smile.animate([{opacity:0}, {opacity:1, offset:.12}, {opacity:1, offset:.85}, {opacity:0}], {duration:1100}); }
  a3Later(h, 240, () => AX.sparks(h, ['#ff9ad2', '#6ad0ff', '#fff'], 6, {at:'top', dx:14, dy:4, dist:26, sz:3, shape:'glint', dur:600}));
};

/* Ruhe-Moment: kleiner Hüpfer, Mikro-Pose und freier Arm hoch, Zwinkern mit Lächeln, Paillettenglitzer, ein paar Konfettistücke */
IDLE.popidol = function(h){
  const svg = a3Svg(h); if(!svg || !svg.querySelector('.pi-bob')) return null;
  const D = 2400, q = s => a3Q(h, s);
  a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:'scale(1.02,.96)', offset:.12}, {transform:'translateY(-6px) scale(.99,1.02)', offset:.24, easing:'ease-in'}, {transform:'scale(1.02,.97)', offset:.36}, {transform:'none', offset:.46}, {transform:'none'}], D);
  a3An(q('.sgp-hiparm'), 46, 71, [{transform:'none'}, {transform:'none', offset:.12}, {transform:'rotate(52deg)', offset:.3}, {transform:'rotate(46deg)', offset:.7}, {transform:'none', offset:.9}, {transform:'none'}], D);
  a3An(q('.sgp-micarm'), 79, 68, [{transform:'none'}, {transform:'none', offset:.12}, {transform:'rotate(-10deg) translate(1px,-2px)', offset:.3}, {transform:'rotate(-8deg) translate(1px,-2px)', offset:.7}, {transform:'none', offset:.9}, {transform:'none'}], D);
  a3An(q('.sgp-head'), 62, 58, [{transform:'none'}, {transform:'none', offset:.3}, {transform:'rotate(7deg)', offset:.42}, {transform:'rotate(7deg)', offset:.7}, {transform:'none', offset:.84}, {transform:'none'}], D);
  a3An(q('.sgp-hairback'), 62, 40, [{transform:'none'}, {transform:'none', offset:.2}, {transform:'translateY(1.5px) scaleY(.98)', offset:.26}, {transform:'translateY(-1px)', offset:.36}, {transform:'none', offset:.48}, {transform:'none'}], D);
  const W = [{opacity:1}, {opacity:1, offset:.44}, {opacity:0, offset:.47}, {opacity:0, offset:.68}, {opacity:1, offset:.71}, {opacity:1}], Wi = W.map(k => ({...k, opacity:1 - k.opacity}));
  const eyeR = q('.sgp-eyeR'), wink = q('.pi-wink'), sing = q('.sgp-mouth-sing'), smile = q('.sgp-mouth-smile');
  if(eyeR) eyeR.animate(W, D); if(wink) wink.animate(Wi, D); if(sing) sing.animate(W, D); if(smile) smile.animate(Wi, D);
  a3Later(h, D * .46, () => AX.sparks(h, ['#fff', '#ff9ad2'], 2, {at:'top', dx:10, dy:24, dist:10, sz:3, shape:'glint', dur:420}));
  [.3, .55].forEach((o, i) => a3Later(h, D * o, () => { const p = a3Pos(h, i ? 46 : 78, 74); AX.sparks(h, ['#fff', '#ffe45a', '#6ad0ff'], 3, {dx:p.dx, dy:p.dy, dist:12, sz:2.6, shape:'glint', dur:480}); }));
  /* Konfetti: 6 Stücke fallen von oben flatternd herab */
  B4_PI.RB.forEach((c, i) => a3Later(h, 380 + i * 150, () => { const x = 34 + i * 11 + (i % 2) * 3, g = a3Add(h, `<rect x="${x - 1.6}" y="8" width="3.2" height="2" rx=".4" fill="${c}" stroke="#1a0c1c" stroke-width=".4"/>`); if(!g) return;
    g.style.transformBox = 'view-box'; g.style.transformOrigin = `${x}px 9px`; const dx = (i % 2 ? 1 : -1) * 4;
    g.animate([{transform:'translate(0,0) rotate(0deg)', opacity:0}, {transform:`translate(${dx}px,10px) rotate(160deg)`, opacity:1, offset:.15}, {transform:`translate(${-dx}px,28px) rotate(320deg)`, opacity:1, offset:.55}, {transform:`translate(${dx}px,46px) rotate(500deg)`, opacity:0}], {duration:1300, easing:'linear'}); a3Kill(g, 1320); }));
  return 'popwink'; };

/* Tod: Spotlight flackert und geht aus, Figur zerfällt von unten nach oben in Konfetti + Glitzer, Mikro fällt (Rückkopplung) und bleibt liegen */
DEATH_STYLE.popidol = 'a4idol';
{ const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1, f1 = v => (+v).toFixed(1), RB = B4_PI.RB;
  const [sx] = a3P(62, 0), [, gy] = a3P(62, 157);
  /* Spotlight: Lichtkegel von oben, an, flackert, aus */
  const spot = `<g opacity="0"><path d="M${sx - 9} 0 L${sx + 9} 0 L${sx + 36} ${gy} L${sx - 36} ${gy}Z" fill="#fff2c4" opacity=".34"/><ellipse cx="${sx}" cy="${gy}" rx="38" ry="6" fill="#fff2c4" opacity=".5"/>
    ${a3Smil('opacity', '0;1;1;.2;.9;0;.6;.05;0', 1.15, 0, ' keyTimes="0;.08;.42;.5;.58;.66;.74;.84;1"')}</g>`;
  /* Konfetti: entsteht am Körper (unten zuerst), stiebt kurz auf und flattert zu Boden, bleibt liegen */
  let conf = '';
  for(let i = 0; i < 40; i++){ const fy = 150 - rnd(i, 2) * 112, fx = 40 + rnd(i, 1) * 44, [x, y] = a3P(fx, fy), b = .9 + (150 - fy) / 112 * .6 + rnd(i, 3) * .12;
    const ex = (rnd(i, 7) - .5) * 40, up = 6 + rnd(i, 8) * 10, land = gy - 1 - rnd(i, 9) * 3 - y, d = 1.1 + rnd(i, 4) * .6, rot = (rnd(i, 5) > .5 ? 1 : -1) * (260 + rnd(i, 6) * 300);
    const w = i % 4 ? 3.2 : 2.4, hgt = i % 4 ? 1.8 : 2.4, c = RB[i % 6];
    conf += `<g opacity="0" transform="translate(${f1(x)} ${f1(y)})">${a3Smil('opacity', '0;1;1;.75', d, b, ' keyTimes="0;.06;.9;1"')}${a3SmilT('translate', `${f1(x)} ${f1(y)};${f1(x + ex * .4)} ${f1(y - up)};${f1(x + ex)} ${f1(y + land)}`, d, b, ' keyTimes="0;.22;1" calcMode="spline" keySplines=".2 .7 .4 1;.4 0 .7 1"')}
      <rect x="${-w / 2}" y="${-hgt / 2}" width="${w}" height="${hgt}" rx=".4" fill="${c}" stroke="#1a0c1c" stroke-width=".35">${a3SmilT('rotate', `0;${f1(rot)}`, d, b, ' calcMode="spline" keySplines=".1 .6 .4 1"')}</rect></g>`; }
  /* Glitzer: kleine Sterne steigen auf und verlöschen */
  let gl = '';
  for(let i = 0; i < 16; i++){ const fy = 146 - rnd(i, 12) * 104, [x, y] = a3P(42 + rnd(i, 11) * 40, fy), b = .95 + (146 - fy) / 104 * .6 + rnd(i, 13) * .2, s = .7 + rnd(i, 14) * .7;
    gl += `<g opacity="0" transform="translate(${f1(x)} ${f1(y)})">${a3Smil('opacity', '0;1;0', .7, b)}${a3SmilT('translate', `${f1(x)} ${f1(y)};${f1(x)} ${f1(y - 14)}`, .7, b)}<path transform="scale(${f1(s)})" d="M0 -3 L.7 -.7 L3 0 L.7 .7 L0 3 L-.7 .7 L-3 0 L-.7 -.7Z" fill="${i % 3 ? '#fff' : '#ffe8a0'}"/></g>`; }
  /* Rückkopplung: zarte Schallbögen am liegenden Mikro */
  const [mx, my] = a3P(92, 151);
  let fb = ''; for(let i = 0; i < 3; i++) fb += `<path d="M${mx + 6} ${my - 5} q4 5 0 10" stroke="#ffd2ec" stroke-width="1" fill="none" opacity="0" stroke-linecap="round">${a3Smil('opacity', '0;.7;0', .6, 2.25 + i * .22)}${a3SmilT('translate', '0 0;7 0', .6, 2.25 + i * .22)}</path>`;
  DEATH_PROPS.a4idol = {b:spot, f:conf + gl + fb};
}
