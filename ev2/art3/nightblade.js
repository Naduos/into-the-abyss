/* === Nightblade (intern assassin): Figur (Schattenkriegerin, Kapuzenmantel, Mondsichel, Säbel + Dolch), Idle (Schal weht, Klinge glimmt, Schatten-Flackern),
       Ruhe-Moment (dreht den Säbel, versinkt halb im Schatten), Angriff (Mondsichel-Hieb, Back Attack mit Schattenschritt), Tod (Klinge fällt und steckt im Boden, Knie, Schattenfetzen) === */
const NBM = (() => {
  const OL = '#07060c', MOON = '#dfe8ff', GLOW = '#8fb0ff', VIO = '#7a6ad8';
  /* Mondsichel (Öffnung rechts), gedreht um rot Grad */
  const cres = (cx, cy, r, rot = 0, sw = 1.1, fill = 'url(#nbSil)') => `<path d="M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx} ${cy + r} A${(r * 1.3).toFixed(2)} ${(r * 1.3).toFixed(2)} 0 0 1 ${cx} ${cy - r}Z"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''} fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  /* Säbel: Mittellinie (Griff bei der Hand 96,104), Spitze oben rechts – geschwungen wie eine Mondsichel */
  const P0 = [101, 97], P1 = [117, 82], P2 = [126, 50];
  const blade = () => { const {taper} = A3, body = taper(P0, P1, P2, 8, .4), glow = taper(P0, P1, P2, 13, 2.4);
    return `<g class="nb-bladeart">
    <path d="${glow}" fill="${GLOW}" opacity=".3" style="filter:blur(1.4px)"><animate attributeName="opacity" values=".18;.42;.18" dur="2.6s" repeatCount="indefinite"/></path>
    <path d="M93.4 111.2 L99.6 99.4" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path d="M93.4 111.2 L99.6 99.4" stroke="#2a2448" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M94.6 108.4 L96.4 105 M96.4 106.2 L98.2 102.6" stroke="#6a64a8" stroke-width=".8"/>
    ${cres(92.6, 112.6, 3, 150, .9)}
    <path d="${body}" fill="url(#nbBlade)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M103 95.4 Q117.4 81 124.6 54" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".9"/>
    <path class="nb-shine" d="M101 97 Q117 82 126 50" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-dasharray="7 70" stroke-dashoffset="77" opacity=".95" style="filter:drop-shadow(0 0 2px ${GLOW})">
      <animate attributeName="stroke-dashoffset" values="77;77;0;0" keyTimes="0;.55;.8;1" dur="4.2s" repeatCount="indefinite"/></path>
    <path d="M95 101.4 Q100 92 107 98 Q102 98.6 101 103.4 Q98 101 95 101.4Z" fill="url(#nbSil)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M97 100 Q100 96 103.6 97.4" stroke="#fff" stroke-width=".7" fill="none"/>
  </g>`; };
  return {OL, MOON, GLOW, VIO, blade, cres};
})();
(() => {
const {sv, lg, shadow} = A3, {OL, MOON, GLOW, cres} = NBM;
const HL = '#5c58a8', SKIN = '#ecd2c2', GLOVE = '#1c1830';
const defs = lg('nbCloak', '#302c62', '#121028') + lg('nbHood', '#36316e', '#14122c') + lg('nbTunic', '#3e3276', '#1c1640') + lg('nbLeg', '#25213f', '#121022') +
  lg('nbScarf', '#8676e6', '#3a2c8c') + lg('nbSil', '#ffffff', '#93a2cc') + lg('nbHair', '#f6f8ff', '#a8b0d4') + lg('nbBoot', '#2c2748', '#100e1e') +
  `<linearGradient id="nbBlade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#cfdcff"/><stop offset="1" stop-color="#7d8ed0"/></linearGradient>
  <radialGradient id="nbEye" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#bfe8ff"/><stop offset="1" stop-color="#5aa0ff"/></radialGradient>
  <radialGradient id="nbMist"><stop offset="0" stop-color="#5a48b0" stop-opacity=".5"/><stop offset=".6" stop-color="#2a2060" stop-opacity=".22"/><stop offset="1" stop-color="#140f30" stop-opacity="0"/></radialGradient>`;
/* Schattenschwaden um die Füße (nur unten, nie über Nachbarn/HUD) */
const wisp = (cx, cy, rx, ry, dx, dur, beg, op) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#nbMist)" opacity="0">
  <animate attributeName="opacity" values="0;${op};${op};0" keyTimes="0;.3;.7;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>
  <animateTransform attributeName="transform" type="translate" values="${-dx} 0;${dx} -3" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></ellipse>`;
const mistBack = `<g class="nb-mist">${wisp(60, 146, 32, 9, -18, 8, 0, .9)}${wisp(66, 152, 26, 7, -14, 9.5, -4, .7)}</g>`;
const mistFront = `<g class="nb-mist">${wisp(62, 156, 28, 6, 16, 7.5, -2.5, .8)}</g>`;
/* Schal: zwei Enden wehen nach hinten (links), Form per SMIL */
const sT = (a, b, dur, beg) => `<path d="${a}" fill="url(#nbScarf)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"><animate attributeName="d" values="${a};${b};${a}" dur="${dur}s" begin="${beg}s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/></path>`;
const scarfTail = `<g class="nb-scarfT">
  ${sT('M54 84 Q44 90 36 97 Q28 104 17 103 L16 109 Q29 111 38 104 Q46 97 56 90Z', 'M54 84 Q44 88 36 92 Q27 96 16 98 L16 104 Q28 103 38 99 Q47 95 56 90Z', 3.4, -1.2)}
  ${sT('M52 77 Q40 73 30 79 Q20 85 7 81 L5 88 Q18 94 30 89 Q42 85 54 85Z', 'M52 77 Q40 77 30 75 Q19 73 7 77 L7 84 Q19 81 30 83 Q42 87 54 85Z', 2.9, 0)}
  <path d="M8 83.5 Q19 88 30 85" stroke="#b8acff" stroke-width="1" fill="none" opacity=".7"><animate attributeName="d" values="M8 83.5 Q19 88 30 85;M8 79.5 Q19 77 30 79;M8 83.5 Q19 88 30 85" dur="2.9s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/></path>
</g>`;
const cloakBack = `<g class="nb-cloakB"><path d="M46 80 Q37 104 30 146 L37 141 L42 150 L49 143 L56 151 L62 144 L68 151 L75 143 L82 150 L87 141 L94 146 Q87 104 78 80Z" fill="url(#nbCloak)" stroke="${OL}" stroke-width="2" stroke-linejoin="round">
  <animateTransform attributeName="transform" type="skewX" values="0;-2.4;0" dur="3.4s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite" additive="sum"/></path>
  <path d="M40 112 Q36 128 34 142 M86 112 Q89 128 91 142" stroke="${HL}" stroke-width="1" fill="none" opacity=".6"/></g>`;
const leg = (cls, x0, x1, bx, toe) => `<g class="${cls}"><g class="${cls}-up"><path d="M${x0} 114 L${x0 + 9.5} 114 L${x1 + 8} 146 L${x1} 146Z" fill="url(#nbLeg)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M${x0 + 2} 118 L${x1 + 1.6} 140" stroke="${HL}" stroke-width=".9" opacity=".7"/>
    <path d="M${(x0 + x1) / 2 - .5} 127 Q${(x0 + x1) / 2 + 4.5} 123 ${(x0 + x1) / 2 + 9.5} 127 Q${(x0 + x1) / 2 + 4.5} 125.4 ${(x0 + x1) / 2 - .5} 127Z" fill="url(#nbSil)" stroke="${OL}" stroke-width="1.1"/></g>
  <g class="${cls}-boot"><path d="M${bx} 138 H${bx + 10} V151 Q${toe - 6} 152 ${toe} 157 H${bx - 2} Q${bx - 3} 148 ${bx} 146Z" fill="url(#nbBoot)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M${bx - .6} 137.4 H${bx + 10.6} L${bx + 10.2} 141.4 H${bx - .2}Z" fill="url(#nbSil)" stroke="${OL}" stroke-width="1"/><path d="M${bx + 1.6} 144 V153" stroke="${HL}" stroke-width=".9" opacity=".8"/></g></g>`;
const legs = leg('nb-legL', 51.5, 50.5, 50, 66) + leg('nb-legR', 63, 66, 66, 84);
const torso = `<g class="nb-torso">
  <path d="M48 82 Q62 77 76 82 L74 100 Q72 107 73.5 116 L76 133 Q62 137 48 133 L50.5 116 Q52 107 50 100Z" fill="url(#nbTunic)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M52 86 Q56 83 62 82.4" stroke="#7a70c8" stroke-width="1.2" fill="none" opacity=".9" stroke-linecap="round"/><path d="M53 120 Q52 127 51 132" stroke="${HL}" stroke-width="1" fill="none"/>
  <path d="M52 84 L73 111" stroke="${OL}" stroke-width="4.2" stroke-linecap="round"/><path d="M52 84 L73 111" stroke="#3a2a44" stroke-width="2.4" stroke-linecap="round"/>
  ${[[58, 92], [64.5, 100.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="url(#nbSil)" stroke="${OL}" stroke-width=".6"/>`).join('')}
  <path d="M56.5 115 L67.5 115 L66.6 135 L62 139.6 L57.4 135Z" fill="#2a2058" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M58.4 117 L59 134 L62 137" stroke="${MOON}" stroke-width=".9" fill="none" opacity=".7"/>
  <path d="M49.4 110.4 H74.6 L74.8 117.2 H49.2Z" fill="#14101e" stroke="${OL}" stroke-width="1.3"/><path d="M50.4 111.8 H73.6" stroke="${HL}" stroke-width=".8" opacity=".8"/>
  ${cres(63.4, 113.8, 5, -20)}
  <path d="M46 79 Q40 100 34.5 142 L40 137.6 L44 144 L49 135.6 Q50.4 110 53.4 90 Q52.4 82 46 79Z" fill="url(#nbCloak)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M51.6 92 Q49.6 112 48.6 134" stroke="#6a58c0" stroke-width="1.3" fill="none" opacity=".85"/><path d="M44 86 Q41 100 38.4 118" stroke="${HL}" stroke-width="1" fill="none" opacity=".8"/>
  <path d="M78 79 Q84 100 89.6 140 L84.4 136 L80.6 142 L76.4 134 Q74.4 110 71.4 90 Q72 82 78 79Z" fill="url(#nbCloak)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M73.4 92 Q75.4 112 76.8 132" stroke="#6a58c0" stroke-width="1.3" fill="none" opacity=".85"/>
</g>`;
const armL = `<g class="nb-armLw"><g class="nb-armL">
  <path d="M30.6 138 Q32 126 38.2 116.6 L43.2 117.6 Q36 126 30.6 138Z" fill="url(#nbBlade)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="M33.4 131 Q36 124 39.6 119" stroke="#fff" stroke-width=".8" fill="none"/>
  <path d="M36.6 116.4 L45 118" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M37 116.5 L44.6 117.9" stroke="#c8d4f0" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M49 86 Q41 96 40.6 110" stroke="${OL}" stroke-width="10.5" fill="none" stroke-linecap="round"/><path d="M49 86 Q41 96 40.6 110" stroke="url(#nbCloak)" stroke-width="7.4" fill="none" stroke-linecap="round"/>
  <path d="M46.6 88 Q42 94 41 101" stroke="${HL}" stroke-width="1" fill="none" opacity=".8"/>
  <path d="M36.4 103.4 L45 104.6 L44.6 108.4 L36.4 107.4Z" fill="url(#nbSil)" stroke="${OL}" stroke-width="1"/>
  <circle cx="41" cy="112" r="4.8" fill="${GLOVE}" stroke="${OL}" stroke-width="1.3"/><path d="M38.4 110 Q40 108.6 42.4 109" stroke="${HL}" stroke-width="1" fill="none"/>
  ${cres(43.4, 107, 2.4, 30, .8)}
</g></g>`;
const bladeG = `<g class="nb-bladeW"><g class="nb-blade">${NBM.blade()}</g></g>`;
const armR = `<g class="nb-armRw"><g class="nb-armR">
  <path d="M76 86 Q88 91 95 102" stroke="${OL}" stroke-width="10.5" fill="none" stroke-linecap="round"/><path d="M76 86 Q88 91 95 102" stroke="url(#nbCloak)" stroke-width="7.4" fill="none" stroke-linecap="round"/>
  <path d="M80 86 Q87 88.6 91.6 94" stroke="${HL}" stroke-width="1" fill="none" opacity=".8"/>
  <path d="M88.4 94 L95 90.4 L97.4 94 L91 97.8Z" fill="url(#nbSil)" stroke="${OL}" stroke-width="1"/>
  <circle cx="96" cy="104" r="5" fill="${GLOVE}" stroke="${OL}" stroke-width="1.3"/><path d="M93.4 101.8 Q95.4 100.4 97.8 101" stroke="${HL}" stroke-width="1" fill="none"/>
  <path d="M68.6 82.4 Q76 68.4 92.4 79 Q88 83.4 84 84.6 Q86 78.6 80.4 77.4 Q74.4 77.4 68.6 82.4Z" fill="url(#nbSil)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M73 77.4 Q79 72.4 87 75.6" stroke="#fff" stroke-width="1" fill="none" stroke-linecap="round"/>
</g></g>`;
const eyes = `<g class="nb-eyes" style="filter:drop-shadow(0 0 2.4px #6aa8ff) drop-shadow(0 0 1px #c8e8ff)">
  <path d="M51.6 61 Q56.2 55.8 61 59.4 Q56.4 63.4 51.6 61Z" fill="url(#nbEye)" stroke="#16244a" stroke-width=".7"/><path d="M72.4 61 Q67.8 55.8 63 59.4 Q67.6 63.4 72.4 61Z" fill="url(#nbEye)" stroke="#16244a" stroke-width=".7"/>
  <circle cx="57.4" cy="59.6" r="1" fill="#fff"/><circle cx="66.6" cy="59.6" r="1" fill="#fff"/>
  <animate attributeName="opacity" values="1;1;.15;1;1" keyTimes="0;.93;.95;.97;1" dur="5.3s" repeatCount="indefinite"/></g>`;
const head = `<g class="nb-headw"><g class="nb-head">
  <g class="nb-hood">
  <path d="M39.6 64 Q37.6 38 55 29 Q63 25 70 27.6 Q86.6 33 86.4 56 Q88 70 82 80 Q62 86 42 80 Q38 72 39.6 64Z" fill="url(#nbHood)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M44 56 Q44 38 58 32.4" stroke="#6c64b8" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".9"/><path d="M80.6 46 Q84 54 83.4 64" stroke="${HL}" stroke-width="1" fill="none" opacity=".7"/>
  <path d="M45.6 63 Q45.4 42 62 40.4 Q78.6 42 78.4 63 Q78 75 62 77 Q46 75 45.6 63Z" fill="#0d0b1a" stroke="#4a4290" stroke-width="1.3"/>
  </g>
  <g class="nb-face"><ellipse cx="62" cy="61" rx="12.4" ry="14" fill="${SKIN}"/><ellipse cx="62" cy="52" rx="12" ry="5" fill="#c8a898" opacity=".45"/>
  <path d="M51.4 55.4 L60 57.4 M72.6 55.4 L64 57.4" stroke="#5a5a86" stroke-width="1.4" stroke-linecap="round"/></g>
  ${eyes}
  <path d="M47.6 55 Q50.6 42.6 63.4 41.4 Q76.6 42 77.4 53.6 Q73.6 48 67 48.6 Q60.4 52.4 51.4 54.8 Q49 57 47.6 55Z" fill="url(#nbHair)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <path d="M48.2 52.4 Q46.2 64 49.6 75 Q51.6 66 51.6 56Z" fill="url(#nbHair)" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>
  <path d="M53 47.6 Q58 43.6 65 43.4" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <g class="nb-mask"><path d="M47 64.6 Q62 70.6 77 64.6 L78.8 72.4 Q77.6 80 62 82 Q46.4 80 45.2 72.4Z" fill="url(#nbScarf)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M49.4 69 Q62 73.4 74.6 69 M50.4 75 Q62 78.4 73.6 75" stroke="#2c2270" stroke-width="1" fill="none"/><path d="M49 67.4 Q55 69.6 60 70.2" stroke="#c8bcff" stroke-width="1" fill="none" opacity=".85" stroke-linecap="round"/>
  <path d="M44.6 78 Q62 86 79.4 78 L80.4 85 Q62 92.6 43.6 85Z" fill="url(#nbScarf)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><path d="M47 81.6 Q62 87.4 77 81.6" stroke="#2c2270" stroke-width="1" fill="none"/></g>
  <g class="nb-moon" style="filter:drop-shadow(0 0 2.2px ${GLOW})">${cres(63.6, 34.6, 6.6, -25, 1.3)}
    <animate attributeName="opacity" values=".85;1;.85" dur="3.1s" repeatCount="indefinite"/></g>
</g></g>`;
/* gelegentliches Schatten-Flackern: dunkle Fetzen zucken kurz an den Mantelrändern auf (alle 7 s, ~0,3 s) */
const shred = (d, dx, dy) => `<path d="${d}" fill="#1a1436" stroke="#5a48b0" stroke-width=".8" opacity="0"><animate attributeName="opacity" values="0;0;.85;.4;0;0" keyTimes="0;.9;.92;.95;.97;1" dur="7s" begin="-2s" repeatCount="indefinite"/>
  <animateTransform attributeName="transform" type="translate" values="0 0;0 0;${dx * .4} ${dy * .4};${dx} ${dy};${dx} ${dy}" keyTimes="0;.9;.92;.97;1" dur="7s" begin="-2s" repeatCount="indefinite"/></path>`;
const flick = `<g class="nb-flick">${shred('M34 118 Q28 112 24 114 Q28 118 30 124Z', -5, -6)}${shred('M88 104 Q96 98 100 100 Q95 104 92 110Z', 5, -6)}${shred('M40 140 Q32 138 29 142 Q34 144 38 147Z', -6, -2)}${shred('M44 66 Q36 60 33 62 Q37 66 40 72Z', -4, -5)}</g>`;
const body = `${mistBack}${shadow(38)}
<g class="nb-body"><g class="nb-fl"><animate attributeName="opacity" values="1;1;.72;1;.86;1;1" keyTimes="0;.9;.915;.93;.95;.965;1" dur="7s" begin="-2s" repeatCount="indefinite"/>
${scarfTail}${cloakBack}${legs}${torso}${armL}${bladeG}${armR}${head}
</g>${flick}</g>${mistFront}`;
SPEC_ART.assassin = sv(body, defs); try { SPEC_ART_BASE.assassin = SPEC_ART.assassin; } catch(e){}
try { ART_ANIM.assassin = ''; } catch(e){}
})();

/* ---------- Ruhe-Moment: hebt den Säbel, dreht ihn einmal in der Hand (Mondlicht-Glanz), versinkt dann kurz halb im Schatten ---------- */
IDLE.assassin = function(h){
  const arm = a3Q(h, '.nb-armR'), bw = a3Q(h, '.nb-bladeW'), bl = a3Q(h, '.nb-blade'), fl = a3Q(h, '.nb-fl'); if(!arm || !bw) return null;
  const D = 3400, lift = [{transform:'none'}, {transform:'rotate(-22deg)', offset:.14}, {transform:'rotate(-22deg)', offset:.42}, {transform:'rotate(-6deg)', offset:.52}, {transform:'none', offset:.6}, {transform:'none'}];
  a3An(arm, 76, 86, lift, D); a3An(bw, 76, 86, lift, D);
  if(bl) a3An(bl, 96, 104, [{transform:'none'}, {transform:'none', offset:.14}, {transform:'rotate(-180deg) scale(.84)', offset:.27}, {transform:'rotate(-360deg)', offset:.4, easing:'cubic-bezier(.2,.6,.3,1)'}, {transform:'rotate(-360deg)'}], {duration:D, easing:'cubic-bezier(.5,0,.6,1)'});
  /* Glanz an der Spitze nach der Drehung (Hand um die Schulter gedreht) */
  const rr = -22 * Math.PI / 180, tx = 76 + (126 - 76) * Math.cos(rr) - (50 - 86) * Math.sin(rr), ty = 86 + (126 - 76) * Math.sin(rr) + (50 - 86) * Math.cos(rr);
  a3Later(h, D * .4, () => { const p = a3Pos(h, tx, ty); AX.sparks(h, ['#ffffff', '#bcd0ff'], 4, {dx:p.dx, dy:p.dy, dist:10, sz:3.4, shape:'glint', dur:520}); });
  /* halb im Schatten: Figur dunkelt ab und wird durchscheinend, Schattenwölkchen steigen auf */
  if(fl) fl.animate([{opacity:1, filter:'none'}, {opacity:1, filter:'none', offset:.58}, {opacity:.42, filter:'brightness(.45) saturate(.7)', offset:.68}, {opacity:.42, filter:'brightness(.45) saturate(.7)', offset:.8}, {opacity:1, filter:'none', offset:.92}, {opacity:1, filter:'none'}], D);
  a3Later(h, D * .57, () => {
    const pf = a3Add(h, [[40, 128], [84, 120], [52, 92], [76, 100], [62, 146]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="5" fill="#2a2060" opacity="0" style="filter:blur(1.6px)"/>`).join(''), 'nb-puff'); if(!pf) return;
    [...pf.children].forEach((c, i) => { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
      c.animate([{transform:'translate(0,0) scale(.4)', opacity:0}, {transform:`translate(${(i % 2 ? 3 : -3)}px,-6px) scale(1.2)`, opacity:.6, offset:.3}, {transform:`translate(${(i % 2 ? 8 : -8)}px,-${16 + i * 3}px) scale(1.9)`, opacity:0}], {duration:1100, delay:i * 70, easing:'ease-out', fill:'both'}); });
    a3Kill(pf, 1600);
  });
  return 'rustle'; };

/* ---------- Angriff: Mondsichel-Hieb in Silber/Blauviolett; Back Attack mit Schattenschritt (löst sich in Rauch auf und schlägt von hinten zu) ---------- */
{ const def = ATK_DEFS.assassin, MO = NBM.MOON, GL = NBM.GLOW;
  const isBack = h => { const c = h._atkCard || h._gxCard; return h._gxAtkType === 'back' || !!(c && c.atk === 'back'); };
  def.cols = () => ['#a8bcff', '#3a2c8c'];
  def.band = () => ({c1:'#2e2470', c2:'#c8d6ff', h:30});
  def.core = function(h, t, o){
    const d = o.delay || 0, side = o.n % 2 ? -1 : 1, back = isBack(h), first = !o.pierce && !(o.area && o.i);
    if(first) try {                                                    // Held: Arm + Säbel schwingen
      const arm = a3Q(h, '.nb-armR'), bw = a3Q(h, '.nb-bladeW'), kf = [{transform:'rotate(0deg)'}, {transform:'rotate(-30deg)', offset:.3}, {transform:'rotate(16deg)', offset:.62}, {transform:'rotate(0deg)'}];
      if(arm) a3An(arm, 76, 86, kf, {duration:420, delay:d}); if(bw) a3An(bw, 76, 86, kf, {duration:420, delay:d});
      const sh = a3Q(h, '.nb-shine'); if(sh) sh.animate([{opacity:.95}, {opacity:1, filter:`drop-shadow(0 0 5px ${GL})`, offset:.3}, {opacity:.95}], {duration:420, delay:d});
      if(back && (o.n || 1) === 1){                                    // Schattenschritt: kurz in Rauch aufgelöst
        const sp = AX.sp(h); if(sp) sp.animate([{opacity:1, filter:'none'}, {opacity:.12, filter:'brightness(.3)', offset:.3}, {opacity:.12, filter:'brightness(.3)', offset:.62}, {opacity:1, filter:'none'}], {duration:560, delay:d});
        for(let i = 0; i < 4; i++) AX.icon(h, AXS.smoke, [{transform:`translate(${-14 + i * 10}px,${10 - i * 9}px) scale(.4)`, opacity:0}, {transform:`translate(${-16 + i * 10}px,${4 - i * 9}px) scale(1.1)`, opacity:.9, offset:.3}, {transform:`translate(${-20 + i * 12}px,${-14 - i * 9}px) scale(1.6)`, opacity:0}], 560, {delay:d + i * 30, z:23});
      }
    } catch(e){}
    const hd = d + (back ? 170 : 110);
    if(back) for(let i = 0; i < 3; i++) AX.icon(t, AXS.smoke, [{transform:`translate(${46 + i * 4}px,${-14 + i * 12}px) scale(.3)`, opacity:0}, {transform:`translate(${40 + i * 4}px,${-14 + i * 12}px) scale(1)`, opacity:.9, offset:.3}, {transform:`translate(${50 + i * 6}px,${-26 + i * 10}px) scale(1.5)`, opacity:0}], 520, {delay:d + 40 + i * 25, z:23});
    const ang = back ? (side > 0 ? -140 : 140) : (side > 0 ? 40 : -40);
    AX.slash(t, '#6a7ee8', {ang, flip:side < 0, len:132, th:9, delay:hd - 60, dur:250, core:'#f2f6ff'});
    AX.icon(t, AXS.crescent(MO), [{transform:`translate(${back ? 18 : -18}px,0) scale(.3) rotate(${back ? 180 : 0}deg)`, opacity:0}, {transform:`translate(0,0) scale(1) rotate(${back ? 160 : -20}deg)`, opacity:1, offset:.4}, {transform:`translate(${back ? -10 : 10}px,0) scale(1.2) rotate(${back ? 140 : -40}deg)`, opacity:0}], 380, {delay:hd - 30, z:26, cls:'ax-g', c:GL});
    AX.sparks(t, ['#ffffff', '#bcd0ff', '#7a6ad8'], 6, {dist:34, sz:3.4, shape:'glint', delay:hd, dur:420});
    AX.flash(t, GL, {delay:hd, b:1.4}); AX.knock(t, (back ? -6 : 6), {delay:hd}); };
}

/* ---------- Tod: Klinge rutscht aus der Hand und bleibt im Boden stecken, sie sinkt auf ein Knie, wird zur Schattengestalt (nur die Augen glimmen noch) und zerfällt in Schattenfetzen ---------- */
DEATH_STYLE.assassin = 'a3nblade';
{ const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1, T0 = 1.25;
  let shreds = '';
  for(let i = 0; i < 22; i++){ const [x, y] = a3P(40 + rnd(i, 1) * 46, 52 + rnd(i, 2) * 104), b = T0 + rnd(i, 3) * .75 + (1 - (y - 50) / 120) * .25, dur = 1.1 + rnd(i, 4) * .7, w = 5 + rnd(i, 5) * 7, hgt = 2 + rnd(i, 6) * 2.4,
      dx = -14 - rnd(i, 7) * 26, dy = -18 - rnd(i, 8) * 34, r0 = (rnd(i, 9) - .5) * 80, r1 = r0 + (rnd(i, 10) - .5) * 160, c = i % 3 ? '#1a1436' : '#2e2470';
    shreds += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M${-w} 0 Q${-w / 3} ${-hgt * 1.6} ${w} ${-hgt * .4} Q${w / 4} ${hgt * .4} ${-w} 0Z" fill="${c}" stroke="#6a58c8" stroke-width=".7" opacity="0">
      ${a3Smil('opacity', '0;.95;.8;0', dur, b, ' keyTimes="0;.12;.6;1"')}${a3SmilT('translate', `0 0;${(dx * .5).toFixed(0)} ${(dy * .4).toFixed(0)};${dx.toFixed(0)} ${dy.toFixed(0)}`, dur, b, ' calcMode="spline" keySplines=".2 .6 .4 1;.4 .4 .6 1"')}
      ${a3SmilT('rotate', `${r0.toFixed(0)};${r1.toFixed(0)}`, dur, b, ' additive="sum"')}</path></g>`; }
  const motes = [...Array(8)].map((_, i) => { const [x, y] = a3P(46 + rnd(i, 11) * 36, 70 + rnd(i, 12) * 70), b = T0 + .3 + rnd(i, 13) * .6;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.4" fill="#dfe8ff" opacity="0" style="filter:drop-shadow(0 0 2px #8fb0ff)">${a3Smil('opacity', '0;1;0', 1.2, b)}${a3SmilT('translate', `0 0;${((rnd(i, 14) - .5) * 16).toFixed(0)} -34`, 1.2, b)}</circle>`; }).join('');
  /* wo die Klinge einschlägt: Staubwölkchen + Erdkrümel; danach glimmt im Boden ein Mondlicht-Schimmer */
  const [ix, iy] = a3P(113, 157), IMP = .62;
  const dust = [[-1, 1], [1, .9], [-.5, 1.4], [.6, 1.2], [1.3, .7]].map(([s, k]) => `<circle cx="${ix}" cy="${iy}" r="2.4" fill="#3a3450" opacity="0">${a3Smil('opacity', '0;.8;0', .5, IMP, ' keyTimes="0;.1;1"')}${a3Smil('r', '1.4;4.6', .5, IMP)}${a3SmilT('translate', `0 0;${(s * 9 * k).toFixed(0)} ${(-6 * k).toFixed(0)}`, .5, IMP, ' calcMode="spline" keySplines=".2 .6 .4 1"')}</circle>`).join('') +
    [[-1, 1], [1, 1.2], [.4, .8]].map(([s, k]) => `<circle cx="${ix}" cy="${iy}" r="1.1" fill="#5a5070" opacity="0">${a3Smil('opacity', '0;1;1;0', .42, IMP, ' keyTimes="0;.05;.8;1"')}${a3SmilT('translate', `0 0;${(s * 6 * k).toFixed(0)} ${(-9 * k).toFixed(0)};${(s * 10 * k).toFixed(0)} 2`, .42, IMP, ' keyTimes="0;.45;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5"')}</circle>`).join('');
  const crack = `<g opacity="0">${a3Smil('opacity', '0;1', .15, IMP)}<path d="M${ix - 7} ${iy + 1.4} L${ix - 2} ${iy} L${ix + 2} ${iy + 1.6} L${ix + 7} ${iy + .4}" stroke="#0a0814" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="${ix}" cy="${iy + .6}" rx="9" ry="2.4" fill="#8fb0ff" opacity=".22"><animate attributeName="opacity" values=".1;.3;.1" dur="3.2s" begin="${IMP + .5}s" repeatCount="indefinite"/></ellipse></g>`;
  /* Schattenlache, wo sie kniete: bleibt, ein Schwaden steigt ab und zu auf */
  const [px, py] = a3P(60, 157);
  const pool = `<g opacity="0">${a3Smil('opacity', '0;1', .8, T0 + .2)}<ellipse cx="${px}" cy="${py}" rx="30" ry="5.4" fill="#120e28" opacity=".85"/><ellipse cx="${px - 4}" cy="${py - .6}" rx="18" ry="2.6" fill="#3a2c8c" opacity=".35"><animate attributeName="opacity" values=".18;.42;.18" dur="3.6s" repeatCount="indefinite"/></ellipse>
    ${[0, 1].map(i => `<ellipse cx="${px - 10 + i * 18}" cy="${py - 2}" rx="5" ry="3" fill="#2a2060" opacity="0"><animate attributeName="opacity" values="0;.6;0" dur="3.8s" begin="${T0 + 1.6 + i * 1.9}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;${i ? 3 : -3} -22" dur="3.8s" begin="${T0 + 1.6 + i * 1.9}s" repeatCount="indefinite"/></ellipse>`).join('')}</g>`;
  DEATH_PROPS.a3nblade = {b:`<ellipse cx="75" cy="166" rx="40" ry="6" fill="#000" opacity=".35"><animate attributeName="opacity" values=".35;0" dur=".6s" begin="${T0 + .4}s" fill="freeze"/></ellipse>${pool}`, f:`${crack}${dust}${shreds}${motes}`};
}
