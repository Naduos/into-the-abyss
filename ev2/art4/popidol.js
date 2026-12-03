/* === Pop Idol (03.12., v2 nach Nutzer-Vorlage, eingehängt über ev2/art4.py): langes schwarz-violettes Wellenhaar mit Pony, grüne Augen, Pastell-Holo-Top, kurzer plissierter Holo-Rock,
   Plateau-Stiefel, Mikro nah am Gesicht (Bildseite links), andere Hand in der Hüfte.
   Ruhe-Moment: kleiner Hüpfer, Mikro-Pose, Hüftschwung, Zwinkern, Glitzer, ein paar Konfettistücke.
   Tod: Spotlight flackert und geht aus, sie zerfällt von unten nach oben in Konfetti und Glitzer, das Mikro fällt (leise Rückkopplung).
   Kompatibel: .sgp-body .sgp-head .sgp-hairback .sgp-hairfront .sgp-hiparm .sgp-micarm .sgp-mic .sgp-eyeR .sgp-mouth-sing .sgp-mouth-smile bleiben erhalten. === */
const B4_PI = (() => {
const {sv, lg, shadow} = A3, f1 = v => (+v).toFixed(1);
const OL = '#1a0c1c', SK = '#ffdcc4', SKD = '#d9a48a', SO = '#4a2030';
const RB = ['#ffb0dc', '#9ad8ff', '#d0b8ff', '#a8f0d8', '#fff0a8', '#ffffff'];
const PK = '#ffb0dc', CY = '#9ad8ff', LI = '#d0b8ff';
const holo = (id, x1, y1, x2, y2) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="#bfe6ff"/><stop offset=".35" stop-color="#ffd2ee"/><stop offset=".65" stop-color="#dcd0ff"/><stop offset="1" stop-color="#c8f6ec"/></linearGradient>`;
const defs = lg('piHair', '#4a3466', '#140c20') + lg('piHairB', '#3a2852', '#0e0818') + lg('piSk', '#ffe4d0', '#f4c4a6') + lg('piBoot', '#ffffff', '#e4dcf8')
  + lg('piMic', '#f4f6ff', '#b8c4e0') + lg('piMetal', '#ffffff', '#a8b4c8') + lg('piPl1', '#d6f0ff', '#9ccaf4') + lg('piPl2', '#ffe2f2', '#f4b0d8') + lg('piPl3', '#ffffff', '#dcd4f4')
  + holo('piHolo', 0, 0, 1, 1) + holo('piHolo2', 1, 0, 0, 1)
  + `<radialGradient id="piIris" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#b8ffd0"/><stop offset=".55" stop-color="#2ab878"/><stop offset="1" stop-color="#0e5a3a"/></radialGradient>`;
const limb = (d, w) => `<path d="${d}" stroke="${SO}" stroke-width="${w + 2.4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="url(#piSk)" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
/* langes Wellenhaar hinten (bis zur Hüfte) */
const hairBack = `<g class="sgp-hairback"><path d="M46 34 Q36 48 39 64 Q35 74 38 84 Q33 94 37 104 Q36 110 33 114 Q41 115 45 108 Q46 100 47 92 L77 92 Q78 100 79 108 Q83 115 91 114 Q88 110 87 104 Q91 94 86 84 Q89 74 85 64 Q88 48 78 34Z" fill="url(#piHairB)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M41.4 60 Q38 72 41 84 Q37 94 40.4 104 M82.6 60 Q86 72 83 84 Q87 94 83.6 104" stroke="#8a6ac8" stroke-width="1.1" fill="none" opacity=".5" stroke-linecap="round"/></g>`;
const legs = `<path d="M56.4 108 L56 134 M67.6 108 L68 134" stroke="${SO}" stroke-width="8.8" stroke-linecap="round"/><path d="M56.4 108 L56 134 M67.6 108 L68 134" stroke="url(#piSk)" stroke-width="6.4" stroke-linecap="round"/>`;
/* Plateau-Stiefel: weiß-pastell, dicke Sohle mit rosa/blauen Streifen */
const boot = (x, s) => { const P = (dx, y) => `${f1(x + s * dx)} ${y}`;
  return `<path d="M${P(-5, 127)} Q${P(0, 125.4)} ${P(5, 127)} L${P(5, 145)} Q${P(8.6, 146)} ${P(8.6, 149)} L${P(-5.4, 149)} L${P(-5, 140)}Z" fill="url(#piBoot)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M${P(-6, 149)} H${P(9.4, 149).split(' ')[0]} L${P(9.6, 157)} H${P(-6.2, 157).split(' ')[0]}Z" fill="#f4f0ff" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M${P(-5.6, 151.8)} H${P(9.2, 0).split(' ')[0]}" stroke="${PK}" stroke-width="1.8"/><path d="M${P(-5.6, 154.4)} H${P(9.2, 0).split(' ')[0]}" stroke="${CY}" stroke-width="1.6"/>
  <path d="M${P(-5, 129.4)} Q${P(0, 127.8)} ${P(5, 129.4)}" stroke="${LI}" stroke-width="2.2" fill="none"/>
  ${[133, 137, 141].map(y => `<path d="M${P(-1.6, y)} L${P(1.6, y + 1.6)} M${P(1.6, y)} L${P(-1.6, y + 1.6)}" stroke="#b0a0d8" stroke-width=".9"/>`).join('')}`; };
const feet = `<g class="pi-boots">${boot(56, -1)}${boot(68, 1)}</g>`;
/* kurzer plissierter Holo-Rock */
const pleats = (() => { const n = 10, y0 = 92, y1 = 113, xl0 = 49.6, xr0 = 74.4, xl1 = 41, xr1 = 83; let o = '';
  for(let i = 0; i < n; i++){ const a0 = xl0 + (xr0 - xl0) * i / n, a1 = xl0 + (xr0 - xl0) * (i + 1) / n, b0 = xl1 + (xr1 - xl1) * i / n, b1 = xl1 + (xr1 - xl1) * (i + 1) / n, yb = y1 + (i % 2 ? 1.2 : 0);
    o += `<path d="M${f1(a0)} ${y0} L${f1(a1)} ${y0} L${f1(b1)} ${y1 + (i % 2 ? 0 : 1.2)} L${f1(b0)} ${yb}Z" fill="url(#piPl${[1, 3, 2, 3][i % 4]})"/>`; }
  return o; })();
const skirt = `<g class="pi-skirt"><path d="M49.6 92 L74.4 92 L83 113.6 Q62 116.4 41 113.6Z" fill="#fff" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>${pleats}
  <path d="${[...Array(9)].map((_, i) => { const t = (i + 1) / 10; return `M${f1(49.6 + 24.8 * t)} 93 L${f1(41 + 42 * t)} 113.4`; }).join(' ')}" stroke="#8a7ab8" stroke-width=".7" opacity=".55"/>
  <path d="M41 113.6 Q62 116.4 83 113.6" stroke="${OL}" stroke-width="1.8" fill="none"/><path d="M44 111 Q62 113.6 80 111" stroke="#fff" stroke-width=".9" fill="none" opacity=".5"/>
  <path d="M49 89 Q62 91 75 89 L75.4 93.6 Q62 95.4 48.6 93.6Z" fill="url(#piHolo2)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><rect x="60" y="89.8" width="4.4" height="4" rx="1" fill="${LI}" stroke="${OL}" stroke-width=".8"/></g>`;
/* Oberkörper: Haut (Schultern, schmaler Streifen über dem Rock) + Holo-Top mit Trägern */
const top = `<path d="M47.4 67 Q62 61.6 76.6 67 L75 80 Q74 85 75 90 H49 Q50 85 49 80Z" fill="url(#piSk)" stroke="${SO}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M54.4 61.6 L55 69 M69.6 61.6 L69 69" stroke="${OL}" stroke-width="2.6"/><path d="M54.4 61.6 L55 69 M69.6 61.6 L69 69" stroke="#e8f4ff" stroke-width="1.3"/>
  <path d="M49.4 70.4 Q55 67.4 62 69.4 Q69 67.4 74.6 70.4 L74 79 Q73.4 84 74.2 87.4 Q62 89.4 49.8 87.4 Q50.6 84 50 79Z" fill="url(#piHolo)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M51 86.2 Q62 88 73 86.2" stroke="${LI}" stroke-width="1.4" fill="none"/><path d="M52.6 72.6 Q56 71 59 72.4" stroke="#fff" stroke-width="1" fill="none" opacity=".5" stroke-linecap="round"/>`;
const neck = `<path d="M57.4 54 H66.6 V64 Q62 66 57.4 64Z" fill="url(#piSk)"/><path d="M57.4 54 V63.4 M66.6 54 V63.4" stroke="${SO}" stroke-width="1.4"/>
  <path d="M57.2 59.4 Q62 61 66.8 59.4" stroke="${OL}" stroke-width="2.6" fill="none"/><path d="M57.2 59.4 Q62 61 66.8 59.4" stroke="${LI}" stroke-width="1.4" fill="none"/><circle cx="62" cy="61.6" r="1.2" fill="${PK}" stroke="${OL}" stroke-width=".6"/>`;
/* Hüft-Arm (Bildseite rechts): Ellbogen nach außen, Hand in der Hüfte */
const armHip = `<g class="sgp-hiparm">${limb('M75.4 69.6 Q84 74 86.4 80.6 Q83.6 86.6 76.4 89.6', 5.4)}
  <path d="M85.2 81.6 L80.6 83.4 M86 84 L81.6 85.6" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><path d="M85.2 81.6 L80.6 83.4" stroke="${PK}" stroke-width="1.2" stroke-linecap="round"/><path d="M86 84 L81.6 85.6" stroke="${CY}" stroke-width="1.2" stroke-linecap="round"/>
  <ellipse cx="75.6" cy="89.8" rx="3.6" ry="3.2" fill="${SK}" stroke="${SO}" stroke-width="1.2"/><path d="M73 88.6 Q75 87.6 77.6 88.8" stroke="${SKD}" stroke-width=".8" fill="none"/></g>`;
/* Mikro (weiß-pastell) */
const mic = `<g class="sgp-mic"><path d="M53.4 56.6 L49 70" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><path d="M53.4 56.6 L49 70" stroke="url(#piMic)" stroke-width="3.8" stroke-linecap="round"/>
  <path d="M52.8 58.8 L52 61.2" stroke="${PK}" stroke-width="4.4"/>
  <circle cx="54.2" cy="54.2" r="4.1" fill="url(#piMetal)" stroke="${OL}" stroke-width="1.3"/><path d="M50.4 53.6 Q54.2 51.6 57.8 54.8 M51 56.4 Q54.2 54.4 57.4 57.2 M54.4 50.2 Q55.6 54 53.6 58" stroke="#7a86a0" stroke-width=".6" fill="none"/>
  <circle cx="52.8" cy="52.6" r=".9" fill="#fff" opacity=".7"/></g>`;
const armMic = `<g class="sgp-micarm"><g class="pi-armM">${limb('M48.8 69.6 Q40.6 76 40.6 81.4 Q42 78 49.4 67.4', 5.4)}
  <path d="M41.6 76.4 L45.8 77.6 M42.6 73.6 L46.6 75" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><path d="M41.6 76.4 L45.8 77.6" stroke="${LI}" stroke-width="1.2" stroke-linecap="round"/><path d="M42.6 73.6 L46.6 75" stroke="${PK}" stroke-width="1.2" stroke-linecap="round"/></g>${mic}
  <g class="pi-handM"><circle cx="50.2" cy="65.4" r="3.8" fill="${SK}" stroke="${SO}" stroke-width="1.2"/><path d="M47.6 63.8 Q50 62.6 52.8 63.8 M47.6 66.2 Q50 65 52.6 66.2" stroke="${SKD}" stroke-width=".8" fill="none"/></g></g>`;
/* Gesicht: grüne Augen, freundliches Lächeln */
const eye = (x, cls) => `<g class="${cls}"><ellipse cx="${x}" cy="45" rx="3.1" ry="3.7" fill="#fff" stroke="${OL}" stroke-width=".7"/><ellipse cx="${x + .2}" cy="45.5" rx="2.4" ry="3.1" fill="url(#piIris)"/><ellipse cx="${x + .2}" cy="45.9" rx="1" ry="1.4" fill="#0a2a1a"/>
  <circle cx="${x + 1}" cy="44" r=".95" fill="#fff"/><circle cx="${x - .7}" cy="47" r=".45" fill="#fff" opacity=".8"/><path d="M${x - 3.6} 42.2 Q${x} 39.8 ${x + 3.6} 42" stroke="${OL}" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>`;
const face = `<ellipse cx="62" cy="44.4" rx="13.2" ry="15" fill="url(#piSk)" stroke="${SO}" stroke-width="1.8"/>
  ${eye(56.4, 'sgp-eyeL')}${eye(67.6, 'sgp-eyeR')}<path class="pi-wink" d="M64.2 45.6 Q67.6 42.6 71 45.6" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="0"/>
  <path d="M53 39 Q56 37.8 59 39 M65 39 Q68 37.8 71 39" stroke="#3a2450" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <ellipse cx="53.4" cy="50.4" rx="2.6" ry="1.4" fill="#ff8aa8" opacity=".45"/><ellipse cx="70.6" cy="50.4" rx="2.6" ry="1.4" fill="#ff8aa8" opacity=".45"/>
  <g class="sgp-mouth-sing"><path d="M58.8 52.2 Q62 51.8 65.2 52.2 Q64.6 55.8 62 56 Q59.4 55.8 58.8 52.2Z" fill="#a02a4a" stroke="${OL}" stroke-width=".8" stroke-linejoin="round"/><path d="M59.4 52.4 Q62 52 64.6 52.4 L64.4 53.2 Q62 52.9 59.6 53.2Z" fill="#fff"/></g>
  <g class="sgp-mouth-smile" opacity="0"><path d="M58.8 52.4 Q62 55.4 65.2 52.4" stroke="#a02a4a" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>
  <g class="pi-mouthO" opacity="0"><ellipse cx="62" cy="54" rx="1.6" ry="2" fill="#a02a4a" stroke="${OL}" stroke-width=".7"/></g>`;
/* Haare vorne: gerader Pony, lange Seitensträhnen, kleine Sternspange */
const hairFront = `<g class="sgp-hairfront"><path d="M47.4 46 Q45 28 61 26.4 Q77 26 77.2 42 Q76.6 45 76.4 47 Q75 41 72.6 37.4 Q71.6 40.4 69.6 40.8 Q69.4 38.4 68 37.4 Q66 40.6 63.6 40.8 Q63 38.6 62 37.6 Q59.6 40.6 57 40.8 Q57 38.6 56 37.6 Q54 40.4 51.6 40.6 Q51.6 38.6 51 37.4 Q48.6 41 47.4 46Z" fill="url(#piHair)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M48 40 Q44 52 46 62 Q44 70 46.4 76 Q49.6 72 49.6 64 Q48.6 52 51 44Z M76 40 Q80 52 78 62 Q80.6 72 78 80 Q74.4 74 74.4 64 Q75.4 52 73 44Z" fill="url(#piHair)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M53 30.6 Q59 27.8 65 28.8" stroke="#9a82d8" stroke-width="1" fill="none" opacity=".45" stroke-linecap="round"/><path d="M77.2 56 Q78.4 64 77.4 72" stroke="#8a6ac8" stroke-width=".9" fill="none" opacity=".5"/>
  <path transform="translate(73.6 32.4) scale(.85)" d="M0 -3.6 L1 -1 L3.6 -1 L1.6 .8 L2.3 3.4 L0 1.9 L-2.3 3.4 L-1.6 .8 L-3.6 -1 L-1 -1Z" fill="${CY}" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/></g>`;
/* Holo-Glitzer (dezent, versetzt) */
const glints = `<g class="pi-glint" fill="#fff">${[[70, 76, 0], [47, 103, .9], [53.6, 82, 1.7], [77, 108, 2.5]].map(([x, y, b]) => `<path transform="translate(${x} ${y})" d="M0 -2 L.5 -.5 L2 0 L.5 .5 L0 2 L-.5 .5 L-2 0 L-.5 -.5Z" opacity="0"><animate attributeName="opacity" values="0;.85;0;0" keyTimes="0;.08;.18;1" dur="3.4s" begin="${b}s" repeatCount="indefinite"/></path>`).join('')}</g>`;
const body = `${shadow(36)}<g class="pi-bob"><g class="sgp-body">${hairBack}<g class="pi-legs">${legs}${feet}</g><g class="pi-skirtW">${skirt}</g><g class="pi-tor">${top}</g>${armHip}
  <g class="pi-headW"><g class="sgp-head">${neck}${face}${hairFront}</g></g>${armMic}${glints}</g></g>`;
return {svg:sv(body, defs, 1.08), RB}; })();
SPEC_ART.popidol = B4_PI.svg; try { SPEC_ART_BASE.popidol = B4_PI.svg; } catch(e){}

/* Cheer-Geste (Spotlight/Cheer-Gewinn): Mikro hoch, Lächeln – Drehpunkt = neue Schulter */
function sgIdolGesture(h){
  if(h.spec !== 'popidol') return; const svg = a3Svg(h); if(!svg) return;
  const arm = svg.querySelector('.sgp-micarm'), sing = svg.querySelector('.sgp-mouth-sing'), smile = svg.querySelector('.sgp-mouth-smile');
  if(h._sgGest && performance.now() - h._sgGest < 900) return; h._sgGest = performance.now();
  a3An(arm, 49, 68, [{transform:'none'}, {transform:'rotate(14deg) translate(-1px,-3px)', offset:.22, easing:'ease-out'}, {transform:'rotate(14deg) translate(-1px,-3px)', offset:.75}, {transform:'none'}], 1100);
  if(sing && smile){ sing.animate([{opacity:1}, {opacity:0, offset:.12}, {opacity:0, offset:.85}, {opacity:1}], {duration:1100}); smile.animate([{opacity:0}, {opacity:1, offset:.12}, {opacity:1, offset:.85}, {opacity:0}], {duration:1100}); }
  a3Later(h, 240, () => AX.sparks(h, ['#ff9ad2', '#6ad0ff', '#fff'], 6, {at:'top', dx:-14, dy:4, dist:26, sz:3, shape:'glint', dur:600}));
}

/* Ruhe-Moment: kleiner Hüpfer, Mikro-Pose und freier Arm hoch, Zwinkern mit Lächeln, Paillettenglitzer, ein paar Konfettistücke */
IDLE.popidol = function(h){
  const svg = a3Svg(h); if(!svg || !svg.querySelector('.pi-bob')) return null;
  const D = 2400, q = s => a3Q(h, s);
  a3An(q('.sgp-body'), 62, 157, [{transform:'none'}, {transform:'scale(1.02,.96)', offset:.12}, {transform:'translateY(-6px) scale(.99,1.02)', offset:.24, easing:'ease-in'}, {transform:'scale(1.02,.97)', offset:.36}, {transform:'none', offset:.46}, {transform:'none'}], D);
  a3An(q('.sgp-hiparm'), 75, 69, [{transform:'none'}, {transform:'none', offset:.36}, {transform:'rotate(-7deg)', offset:.46}, {transform:'rotate(-5deg)', offset:.7}, {transform:'none', offset:.86}, {transform:'none'}], D);
  a3An(q('.pi-bob'), 62, 157, [{transform:'none'}, {transform:'none', offset:.44}, {transform:'rotate(2.4deg) translateX(1px)', offset:.54}, {transform:'rotate(2deg) translateX(1px)', offset:.72}, {transform:'none', offset:.86}, {transform:'none'}], D);
  a3An(q('.sgp-micarm'), 49, 68, [{transform:'none'}, {transform:'none', offset:.12}, {transform:'rotate(12deg) translate(-1px,-2px)', offset:.3}, {transform:'rotate(10deg) translate(-1px,-2px)', offset:.7}, {transform:'none', offset:.9}, {transform:'none'}], D);
  a3An(q('.sgp-head'), 62, 58, [{transform:'none'}, {transform:'none', offset:.3}, {transform:'rotate(-6deg)', offset:.42}, {transform:'rotate(-6deg)', offset:.7}, {transform:'none', offset:.84}, {transform:'none'}], D);
  a3An(q('.sgp-hairback'), 62, 40, [{transform:'none'}, {transform:'none', offset:.2}, {transform:'translateY(1.5px) scaleY(.98)', offset:.26}, {transform:'translateY(-1px)', offset:.36}, {transform:'none', offset:.48}, {transform:'none'}], D);
  const W = [{opacity:1}, {opacity:1, offset:.44}, {opacity:0, offset:.47}, {opacity:0, offset:.68}, {opacity:1, offset:.71}, {opacity:1}], Wi = W.map(k => ({...k, opacity:1 - k.opacity}));
  const eyeR = q('.sgp-eyeR'), wink = q('.pi-wink'), sing = q('.sgp-mouth-sing'), smile = q('.sgp-mouth-smile');
  if(eyeR) eyeR.animate(W, D); if(wink) wink.animate(Wi, D); if(sing) sing.animate(W, D); if(smile) smile.animate(Wi, D);
  a3Later(h, D * .46, () => AX.sparks(h, ['#fff', '#ff9ad2'], 2, {at:'top', dx:10, dy:24, dist:10, sz:3, shape:'glint', dur:420}));
  [.3, .55].forEach((o, i) => a3Later(h, D * o, () => { const p = a3Pos(h, i ? 50 : 70, i ? 104 : 77); AX.sparks(h, ['#fff', '#ffe45a', '#6ad0ff'], 3, {dx:p.dx, dy:p.dy, dist:12, sz:2.6, shape:'glint', dur:480}); }));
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
  const [mx, my] = a3P(44, 152);
  let fb = ''; for(let i = 0; i < 3; i++) fb += `<path d="M${mx + 6} ${my - 5} q4 5 0 10" stroke="#ffd2ec" stroke-width="1" fill="none" opacity="0" stroke-linecap="round">${a3Smil('opacity', '0;.7;0', .6, 2.25 + i * .22)}${a3SmilT('translate', '0 0;7 0', .6, 2.25 + i * .22)}</path>`;
  DEATH_PROPS.a4idol = {b:spot, f:conf + gl + fb};
}
