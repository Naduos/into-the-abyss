/* === Plaguedoctor (intern deathbringer): Figur, Giftphiole + Giftnebel (Idle), Ruhe-Moment, Tod (Mantel verpufft, Phiole zerbricht, Maske in Giftpfütze), Angriffs-Phiole === */
const PDM = (() => {
  const OL = '#060608', GR = '#7cff3a', GRD = '#2a6a10';
  /* Schnabelmaske, Mittelpunkt (0,0) = Kopfmitte; Schnabel zeigt nach rechts (zu den Gegnern) */
  const mask = (id = 'pd') => `<g class="pd-maskart">
    <path d="M-13 -6 Q-14 -16 -4 -17 Q6 -18 10 -10 Q16 -6 24 -2 Q34 4 40 15 Q41 18 38 17 Q28 12 18 11 Q12 13 6 14 Q-6 16 -11 9 Q-14 3 -13 -6Z" fill="url(#${id}Msk)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M9 -9 Q22 -3 30 4 Q36 9 39 15" stroke="#fff" stroke-width="1.6" fill="none" opacity=".85" stroke-linecap="round"/>
    <path d="M10 2 Q22 5 36 14" stroke="#8a7e6a" stroke-width="1.2" fill="none"/>
    <path d="M14 3.5 l1 -2 M19 5 l1 -2 M24 7 l1 -2 M29 9.5 l1 -2" stroke="#6a5e4a" stroke-width=".9"/>
    <circle cx="16" cy="-1" r=".9" fill="#3a3226"/>
    <path d="M-9 -12 Q-6 -15 -1 -15" stroke="#fff" stroke-width="1.4" fill="none" opacity=".9" stroke-linecap="round"/>
    <g class="pd-eyes">${[[-6, -4, 4.6], [5, -5, 4.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 1.6}" fill="#8a6a1e" stroke="${OL}" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}Eye)"/><circle cx="${x - r * .35}" cy="${y - r * .4}" r="${r * .32}" fill="#efffd8"/>`).join('')}</g>
  </g>`;
  const maskDefs = (id = 'pd') => A3.lg(id + 'Msk', '#fffaf0', '#cfc4ae') + `<radialGradient id="${id}Eye" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#e6ffb0"/><stop offset=".45" stop-color="${GR}"/><stop offset="1" stop-color="${GRD}"/></radialGradient>`;
  return {OL, GR, GRD, mask, maskDefs};
})();
(() => {
const {sv, lg, shadow} = A3, {OL, GR} = PDM;
const COAT = 'url(#pdCoat)', GLOVE = '#1c1c22', HL = '#5e6076';
const defs = lg('pdCoat', '#2c2d38', '#121218') + lg('pdCape', '#33343f', '#16161c') + lg('pdHat', '#30313c', '#0e0e12') + PDM.maskDefs('pd') +
  lg('pdGold', '#ffe58a', '#a8741a') + lg('pdWood', '#3a2a1e', '#1a120c') + lg('pdCork', '#c89058', '#6a4020') +
  `<linearGradient id="pdLiq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8ff6a"/><stop offset=".35" stop-color="#6cf02a"/><stop offset="1" stop-color="#1e8a12"/></linearGradient><clipPath id="pdVclip"><path d="M97.6 92 H104.4 V99.5 Q110.5 101.5 110.5 108.5 Q110.5 118 101 118 Q91.5 118 91.5 108.5 Q91.5 101.5 97.6 99.5Z"/></clipPath>` +
  `<radialGradient id="pdGlow"><stop offset="0" stop-color="${GR}" stop-opacity=".55"/><stop offset=".5" stop-color="${GR}" stop-opacity=".18"/><stop offset="1" stop-color="${GR}" stop-opacity="0"/></radialGradient>
  <radialGradient id="pdFlame" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#f4ffd0"/><stop offset=".4" stop-color="#a8ff5a"/><stop offset="1" stop-color="#3aa81a"/></radialGradient>
  <radialGradient id="pdMist"><stop offset="0" stop-color="#8cff4a" stop-opacity=".42"/><stop offset=".6" stop-color="#5ad82a" stop-opacity=".16"/><stop offset="1" stop-color="#3a9a1a" stop-opacity="0"/></radialGradient>`;
/* Nebelschwaden: langsam um die Füße, vorne nach rechts, hinten nach links – wirkt wie ein Kreisen (nur im unteren Bereich, nie über Nachbarn/HUD) */
const wisp = (cx, cy, rx, ry, dx, dur, beg, op) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#pdMist)" opacity="0">
  <animate attributeName="opacity" values="0;${op};${op};0" keyTimes="0;.3;.7;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>
  <animateTransform attributeName="transform" type="translate" values="${-dx} 0;${dx} -3" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></ellipse>`;
const mistBack = `<g class="pd-mist pd-mistB">${wisp(62, 140, 34, 10, -22, 9, 0, .9)}${wisp(56, 150, 28, 8, -18, 7.5, -3.6, .6)}${wisp(70, 118, 24, 9, -16, 10, -6, .45)}</g>`;
const mistFront = `<g class="pd-mist pd-mistF">${wisp(60, 154, 30, 7, 22, 8.5, -2, .85)}${wisp(66, 146, 22, 7, 18, 11, -7.5, .5)}</g>`;
/* Giftphiole (Hand bei 101,91 hält den Hals, Kolben hängt darunter), schwenkt sanft; Flüssigkeit wogt und blubbert */
const vbub = (x, d, b, r) => `<circle cx="${x}" cy="116" r="${r}" fill="#efffd0" opacity="0"><animate attributeName="cy" values="116;103" dur="${d}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;.9;0" keyTimes="0;.15;.8;1" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></circle>`;
const vial = `<g class="pd-vialc"><g class="pd-vial"><animateTransform attributeName="transform" type="rotate" values="-6 101 91;6 101 91;-6 101 91" dur="3.6s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>
  <circle class="pd-lglow" cx="101" cy="108" r="19" fill="url(#pdGlow)"><animate attributeName="r" values="17;20;17" dur="2.3s" repeatCount="indefinite"/></circle>
  <path d="M97.6 92 H104.4 V99.5 Q110.5 101.5 110.5 108.5 Q110.5 118 101 118 Q91.5 118 91.5 108.5 Q91.5 101.5 97.6 99.5Z" fill="#12301a" stroke="${OL}" stroke-width="3.2" stroke-linejoin="round"/>
  <g clip-path="url(#pdVclip)"><g class="pd-liq"><path d="M75 104 Q81.5 106.5 88 104 Q94.5 101.5 101 104 Q107.5 106.5 114 104 Q120.5 101.5 127 104 V122 H75Z" fill="url(#pdLiq)"><animateTransform attributeName="transform" type="translate" values="0 0;-6.5 .6;0 0" dur="1.9s" repeatCount="indefinite"/></path>
    <path d="M93 106 Q97 104.6 101 106" stroke="#efffd0" stroke-width="1" fill="none" opacity=".7"><animateTransform attributeName="transform" type="translate" values="0 0;5 .5;0 0" dur="1.9s" repeatCount="indefinite"/></path>
    ${vbub(98, 1.6, 0, 1.1)}${vbub(103.5, 2.1, -.9, .8)}${vbub(100.5, 1.8, -1.4, .7)}</g></g>
  <path d="M97.6 92 H104.4 V99.5 Q110.5 101.5 110.5 108.5 Q110.5 118 101 118 Q91.5 118 91.5 108.5 Q91.5 101.5 97.6 99.5Z" fill="none" stroke="#9ae8c0" stroke-width=".8" opacity=".55"/>
  <path d="M94.4 105 Q95.2 102.6 97.6 101.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".95"/><circle cx="94.6" cy="108.4" r=".9" fill="#fff" opacity=".85"/>
  <path d="M106.6 112.5 Q108 110.5 108.2 108.5" stroke="#d8ffe8" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".6"/>
  <path d="M96.8 96.4 H105.2" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/><path d="M97.4 96.4 H104.6" stroke="#5a9a7a" stroke-width="1.2" stroke-linecap="round"/>
  <g class="pd-cork"><path d="M98.4 92.6 L97.6 83 Q101 80.8 104.4 83 L103.6 92.6Z" fill="url(#pdCork)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="M99.2 83.6 Q101 82.6 102.6 83.3" stroke="#f0d0a0" stroke-width=".9" fill="none"/></g>
</g></g>`;
const buttons = (x) => [100, 110, 120, 130, 140].map(y => `<circle cx="${x}" cy="${y}" r="1.5" fill="url(#pdGold)" stroke="#3a2808" stroke-width=".6"/>`).join('');
const capeHem = 'M34 98 Q38 104 44 100 Q49 106 54 101 Q58 107 62 102 Q66 107 70 101 Q75 106 80 100 Q86 104 90 98';
const body = `${mistBack}${shadow(44)}
<g class="pd-body">
<g class="pd-cane"><path d="M31 84 L26 156" stroke="${OL}" stroke-width="5.6" stroke-linecap="round"/><path d="M31 84 L26 156" stroke="url(#pdWood)" stroke-width="3.2" stroke-linecap="round"/><path d="M30.3 92 L26.4 150" stroke="#6a5240" stroke-width=".9" opacity=".8"/>
  <path d="M28 148 L25 156 H28Z" fill="url(#pdGold)"/><circle cx="31.5" cy="81" r="5" fill="url(#pdGold)" stroke="#3a2808" stroke-width="1.3"/><circle cx="29.8" cy="79.2" r="1.6" fill="#fff8d8"/><path d="M28 86 H35" stroke="#a8741a" stroke-width="1.6"/></g>
<path d="M48 146 L46 156 H59 L58 146Z M66 146 L65 156 H80 Q80 150 76 146Z" fill="#141418" stroke="${OL}" stroke-width="1.5"/><path d="M48 152 H57 M67 152 H77" stroke="${HL}" stroke-width=".9"/>
<path class="pd-coat" d="M46 78 Q40 110 30 150 Q46 154 62 151 Q78 154 96 149 Q86 110 80 78 Q62 72 46 78Z" fill="${COAT}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
<path d="M62 100 V151" stroke="${OL}" stroke-width="1.6"/><path d="M42 116 Q37 134 33 148 M86 116 Q90 134 93 147" stroke="${HL}" stroke-width="1.1" fill="none" opacity=".7"/>
${buttons(56)}${buttons(68)}
<path d="M43 103 H83 L84 110 H42Z" fill="#0c0c10" stroke="${OL}" stroke-width="1.2"/><rect x="58" y="102" width="9" height="9" rx="1.2" fill="none" stroke="url(#pdGold)" stroke-width="2"/><path d="M44 104.5 H82" stroke="${HL}" stroke-width=".8" opacity=".8"/>
<g class="pd-armL"><path d="M46 84 Q36 90 33 95" stroke="${OL}" stroke-width="11.5" fill="none" stroke-linecap="round"/><path d="M46 84 Q36 90 33 95" stroke="url(#pdCape)" stroke-width="8.5" fill="none" stroke-linecap="round"/>
  <circle cx="32" cy="93" r="5.2" fill="${GLOVE}" stroke="${OL}" stroke-width="1.3"/><path d="M29 90.5 Q31 89 33.5 89.6" stroke="${HL}" stroke-width="1.1" fill="none"/></g>
<g class="pd-armR"><path d="M80 82 Q92 84 100 90" stroke="${OL}" stroke-width="11.5" fill="none" stroke-linecap="round"/><path d="M80 82 Q92 84 100 90" stroke="url(#pdCape)" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M84 81 Q92 82.5 98 86.5" stroke="${HL}" stroke-width="1" fill="none" opacity=".8"/>
  ${vial}
  <circle cx="101" cy="91" r="5.2" fill="${GLOVE}" stroke="${OL}" stroke-width="1.3"/><path d="M98 88.5 Q100 87 102.5 87.6" stroke="${HL}" stroke-width="1.1" fill="none"/></g>
<path class="pd-cape" d="M62 72 Q44 72 38 82 Q34 90 34 98 ${capeHem.slice(9)} Q90 90 86 82 Q80 72 62 72Z" fill="url(#pdCape)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
<path d="M40 84 Q44 77 54 75" stroke="${HL}" stroke-width="1.4" fill="none" opacity=".9" stroke-linecap="round"/><path d="M36 96 Q38 90 41 86" stroke="${HL}" stroke-width="1" fill="none" opacity=".6"/>
<g class="pd-clasp"><path d="M55 80 L69 80" stroke="url(#pdGold)" stroke-width="1.6"/><circle cx="55" cy="80" r="2" fill="url(#pdGold)" stroke="#3a2808" stroke-width=".7"/><circle cx="69" cy="80" r="2" fill="url(#pdGold)" stroke="#3a2808" stroke-width=".7"/><path d="M62 77 L65.5 81 L62 86 L58.5 81Z" fill="#5ae82a" stroke="#123a08" stroke-width="1"/><path d="M61 79 L62 78.4 L63 79.6" stroke="#e8ffd0" stroke-width=".8" fill="none"/></g>
<g class="pd-head">
  <path d="M46 78 Q44 70 47 58 Q50 46 62 45 Q74 46 77 58 Q80 70 78 78 Q70 82 62 81 Q54 82 46 78Z" fill="#1a1a20" stroke="${OL}" stroke-width="2"/>
  <path d="M49 74 Q48 66 50 58" stroke="${HL}" stroke-width="1" fill="none" opacity=".7"/>
  <path d="M50 76 Q62 72 76 76 L77 80 Q62 77 49 80Z" fill="#26262e" stroke="${OL}" stroke-width="1.2"/>
  <g class="pd-mask" transform="translate(62 60)">${PDM.mask('pd')}</g>
  <g class="pd-hat" transform="translate(0 6)"><path d="M47 42 Q46 26 50 20 Q62 16 75 20 Q79 28 77 42Z" fill="url(#pdHat)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M47.5 35 Q62 32 76.5 35 L77 41 Q62 38 47 41Z" fill="#1e3a14" stroke="${OL}" stroke-width="1"/><path d="M48 36.5 Q62 33.5 76 36.5" stroke="${GR}" stroke-width=".8" opacity=".55" fill="none"/>
    <path d="M51 22 Q54 20 60 19.5" stroke="${HL}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M28 45 Q34 39 50 40 Q62 39 74 40 Q90 39 96 44 Q92 48 74 46 Q62 47 50 46 Q32 48 28 45Z" fill="url(#pdHat)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M33 43 Q42 41 52 41.5" stroke="${HL}" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>
</g>
</g>${mistFront}`;
SPEC_ART.deathbringer = sv(body, defs); try { SPEC_ART_BASE.deathbringer = SPEC_ART.deathbringer; } catch(e){}
})();

/* ---------- Ruhe-Moment: hebt die Phiole vor den Schnabel und betrachtet sie (Glasaugen leuchten auf), die Flüssigkeit blubbert stärker, der Korken lupft und ein Wölkchen entweicht ---------- */
IDLE.deathbringer = function(h){
  const arm = a3Q(h, '.pd-armR'), vc = a3Q(h, '.pd-vialc'), head = a3Q(h, '.pd-head'), glow = a3Q(h, '.pd-lglow'), cork = a3Q(h, '.pd-cork'), liq = a3Q(h, '.pd-liq'); if(!arm) return null;
  const D = 3400, R = -34;
  a3An(arm, 80, 82, [{transform:'none'}, {transform:`translate(5px,0) rotate(${R}deg)`, offset:.2}, {transform:`translate(5px,-1px) rotate(${R + 3}deg)`, offset:.5}, {transform:`translate(5px,0) rotate(${R}deg)`, offset:.76}, {transform:'none'}], D);
  if(vc) a3An(vc, 101, 91, [{transform:'none'}, {transform:`rotate(${-R}deg) scale(1.12)`, offset:.2}, {transform:`rotate(${-R - 5}deg) scale(1.12)`, offset:.4}, {transform:`rotate(${-R + 4}deg) scale(1.12)`, offset:.6}, {transform:`rotate(${-R}deg) scale(1.12)`, offset:.76}, {transform:'none'}], D);
  a3An(head, 62, 80, [{transform:'none'}, {transform:'rotate(3deg)', offset:.22}, {transform:'rotate(4deg) translate(.5px,0)', offset:.5}, {transform:'rotate(3deg)', offset:.74}, {transform:'none'}], D);
  if(glow) glow.animate([{opacity:1}, {opacity:1, offset:.2}, {opacity:1.7, offset:.32}, {opacity:1.2, offset:.5}, {opacity:1.7, offset:.6}, {opacity:1, offset:.82}, {opacity:1}], D);
  if(liq) liq.animate([{filter:'none'}, {filter:'brightness(1.35)', offset:.3}, {filter:'brightness(1.15)', offset:.5}, {filter:'brightness(1.35)', offset:.6}, {filter:'none', offset:.85}, {filter:'none'}], D);
  if(cork) a3An(cork, 101, 92, [{transform:'none'}, {transform:'none', offset:.36}, {transform:'translate(0,-3px) rotate(-8deg)', offset:.42}, {transform:'translate(0,-2.4px) rotate(-6deg)', offset:.5}, {transform:'none', offset:.56}, {transform:'none'}], D);
  const eg = a3Add(h, [[56, 56], [67, 55]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#b8ff6a" opacity="0" style="filter:drop-shadow(0 0 3px #7cff3a)"/>`).join(''), 'pd-eglow', '.pd-head');
  if(eg){ [...eg.children].forEach((c, i) => c.animate([{opacity:0}, {opacity:0, offset:.24}, {opacity:.75, offset:.3 + i * .02}, {opacity:.25, offset:.42}, {opacity:.6, offset:.56}, {opacity:0, offset:.72}, {opacity:0}], D)); a3Kill(eg, D + 50); }
  /* Kork-Spitze nach dem Anheben: Hand (101,91) um Schulter (80,82) gedreht, Phiole bleibt aufrecht */
  const rr = R * Math.PI / 180, hx = 85 + 21 * Math.cos(rr) - 9 * Math.sin(rr), hy = 82 + 21 * Math.sin(rr) + 9 * Math.cos(rr), cx = hx, cy = hy - 12;
  a3Later(h, D * .2, () => { const p = a3Pos(h, hx, hy + 17); AX.sparks(h, ['#d8ffa0', '#8cff4a'], 3, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:.6, dist:8, sz:3, shape:'bubble', dur:600}); });
  a3Later(h, D * .4, () => {
    const pf = a3Add(h, [0, 1, 2].map(i => `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="3.4" ry="2.4" fill="#8cff4a" opacity="0"/>`).join(''), 'pd-puff'); if(!pf) return;
    [...pf.children].forEach((c, i) => { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
      c.animate([{transform:'translate(0,0) scale(.4)', opacity:0}, {transform:`translate(${1 + i * 2}px,-5px) scale(1.1)`, opacity:.42, offset:.25}, {transform:`translate(${4 + i * 4}px,-${14 + i * 5}px) scale(2)`, opacity:0}], {duration:1500, delay:i * 180, easing:'ease-out', fill:'both'}); });
    a3Kill(pf, 2300);
  });
  return 'vial'; };
/* ---------- Angriff: die Phiole leuchtet hell auf und wird mitgeschwenkt (nur beim ersten Ziel, nicht beim Durchschlag) ---------- */
{ const def = ATK_DEFS.deathbringer, core = def.core;
  def.core = function(h, t, o){
    if(!o.pierce && !(o.area && o.i)) try {
      const arm = a3Q(h, '.pd-armR'), glow = a3Q(h, '.pd-lglow'), liq = a3Q(h, '.pd-liq'), vc = a3Q(h, '.pd-vialc'), d = o.delay || 0;
      if(arm) a3An(arm, 80, 82, [{transform:'rotate(0deg)'}, {transform:'rotate(-14deg)', offset:.35}, {transform:'rotate(4deg)', offset:.7}, {transform:'rotate(0deg)'}], {duration:420, delay:d});
      if(glow) glow.animate([{opacity:1}, {opacity:2.2, offset:.3}, {opacity:1}], {duration:420, delay:d});
      if(liq) liq.animate([{filter:'none'}, {filter:'brightness(1.6)', offset:.3}, {filter:'none'}], {duration:420, delay:d});
      if(vc) a3An(vc, 101, 91, [{transform:'rotate(0deg)'}, {transform:'rotate(10deg)', offset:.35}, {transform:'rotate(-8deg)', offset:.7}, {transform:'rotate(0deg)'}], {duration:420, delay:d});
    } catch(e){}
    return core.call(this, h, t, o); }; }
/* ---------- Tod: Mantel verpufft in Rauch, die Maske fällt zu Boden und bleibt in einer giftgrünen Pfütze liegen ---------- */
DEATH_STYLE.deathbringer = 'a3plague';
{ const OL = PDM.OL, T0 = .35, LAND = 1.0;
  const [mx, my] = a3P(62, 152 - 92 * .97), gx = 79, gy = 153;
  const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  let smoke = '';
  for(let i = 0; i < 20; i++){ const x = 48 + rnd(i, 1) * 62, y = 52 + rnd(i, 2) * 104, b = T0 - .05 + rnd(i, 3) * .45, d = .9 + rnd(i, 4) * .6, r1 = 9 + rnd(i, 5) * 9, dx = (rnd(i, 6) - .5) * 30, dy = -14 - rnd(i, 7) * 26,
      c = i % 3 === 0 ? '#5aa82a' : i % 3 === 1 ? '#22222c' : '#3a3a48';
    smoke += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${c}" opacity="0">${a3Smil('r', `3;${r1.toFixed(1)}`, d, b)}${a3Smil('opacity', `0;${i % 3 === 0 ? .55 : .8};0`, d, b, ' keyTimes="0;.2;1"')}${a3SmilT('translate', `0 0;${dx.toFixed(0)} ${dy.toFixed(0)}`, d, b, ' calcMode="spline" keySplines=".2 .6 .4 1"')}</circle>`; }
  const motes = [...Array(8)].map((_, i) => { const x = 54 + rnd(i, 8) * 46, y = 70 + rnd(i, 9) * 80, b = T0 + .2 + rnd(i, 10) * .4;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.6" fill="#c8ff8a" opacity="0">${a3Smil('opacity', '0;1;0', 1, b)}${a3SmilT('translate', `0 0;${((rnd(i, 11) - .5) * 20).toFixed(0)} -36`, 1, b)}</circle>`; }).join('');
  const pdefs = `<defs>${PDM.maskDefs('pdD')}<linearGradient id="pdDLiq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8ff6a"/><stop offset="1" stop-color="#2a9a12"/></linearGradient><radialGradient id="pdDPool" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#b8ff6a"/><stop offset=".55" stop-color="#5ad82a"/><stop offset="1" stop-color="#2a7a12"/></radialGradient></defs>`;
  const bubble = (x, y, b, dur) => `<circle cx="${x}" cy="${y}" r="0" fill="none" stroke="#d8ffb0" stroke-width=".9" opacity=".9"><animate attributeName="r" values="0;2.6;2.6;0" keyTimes="0;.35;.4;.41" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;.9;0;0" keyTimes="0;.38;.42;1" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/></circle>`;
  const pool = `<g transform="translate(${gx} 165)"><g transform="scale(0)">${a3SmilT('scale', '0 0;1.1 1.1;1 1', .7, LAND, ' keyTimes="0;.7;1" calcMode="spline" keySplines=".2 .7 .4 1;.4 0 .6 1"')}
      <path d="M-30 0 Q-31 -5 -20 -6 Q-14 -9 -2 -7 Q8 -10 18 -7 Q31 -6 31 -1 Q33 4 22 6 Q12 8 0 6.5 Q-12 8 -22 6 Q-32 5 -30 0Z" fill="url(#pdDPool)" stroke="#123a08" stroke-width="1.6"/>
      <path d="M-22 -3 Q-12 -6 -2 -5" stroke="#efffd8" stroke-width="1.2" fill="none" opacity=".8" stroke-linecap="round"/><path d="M14 -4.5 Q20 -5 24 -3" stroke="#efffd8" stroke-width="1" fill="none" opacity=".6" stroke-linecap="round"/>
      <ellipse cx="0" cy="0" rx="26" ry="5" fill="#9aff4a" opacity=".25"><animate attributeName="opacity" values=".12;.32;.12" dur="2.8s" repeatCount="indefinite"/></ellipse>
      ${bubble(-17, 1, LAND + 1.2, 2.9)}${bubble(19, 0, LAND + 2.1, 3.7)}${bubble(-6, 3, LAND + 2.9, 4.3)}</g></g>`;
  const drops = [[-1, 1], [1, .8], [-.5, 1.4], [.6, 1.3]].map(([s, k], i) => `<circle cx="${gx}" cy="160" r="1.8" fill="#8cff4a" stroke="#123a08" stroke-width=".5" opacity="0">${a3Smil('opacity', '0;1;1;0', .45, LAND, ' keyTimes="0;.05;.8;1"')}${a3SmilT('translate', `0 0;${(s * 9 * k).toFixed(0)} ${(-10 * k).toFixed(0)};${(s * 16 * k).toFixed(0)} 4`, .45, LAND, ' keyTimes="0;.45;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5"')}</circle>`).join('');
  /* Maske: startet exakt dort, wo sie im Moment des Wechsels am (gestauchten) Kopf sitzt – a3PdPoof bei T0 ≈ scale(1.05,.97) um (62,152) –
     und fällt nur nach unten (Schwerkraft-Kurve), kleines Nachfedern erst beim Aufprall */
  const fall = LAND - T0, fdur = fall + .3, fk = (fall / fdur).toFixed(2);
  /* In der Figur liegt der Hut VOR der Maske: dieselbe Hutform als Loch in einer SVG-Maske, das mit dem Mantel ausblendet – sonst ragt die Maske beim Wechsel plötzlich über die Krempe */
  const [hx, hy] = a3P(0, 0), hatHole = `<mask id="pdDHatM" maskUnits="userSpaceOnUse" x="-20" y="-20" width="200" height="220"><rect x="-20" y="-20" width="200" height="220" fill="#fff"/>
      <g fill="#000" stroke="#000" stroke-width="2" stroke-linejoin="round" transform="translate(${hx} ${hy}) translate(62 152) scale(1.05 .97) translate(-62 -146)">${a3Smil('opacity', '1;.3;0', .7, T0, ' keyTimes="0;.43;1"')}
        <path d="M47 42 Q46 26 50 20 Q62 16 75 20 Q79 28 77 42Z"/><path d="M28 45 Q34 39 50 40 Q62 39 74 40 Q90 39 96 44 Q92 48 74 46 Q62 47 50 46 Q32 48 28 45Z"/></g></mask>`;
  const maskFall = `<g opacity="0" mask="url(#pdDHatM)">${a3Smil('opacity', '0;1', .01, T0)}<g transform="translate(${mx} ${my})">${a3SmilT('translate', `${mx} ${my};${gx} ${gy};${gx + 1} ${gy - 2};${gx} ${gy}`, fdur, T0, ` keyTimes="0;${fk};.84;1" calcMode="spline" keySplines=".33 0 .67 .33;.2 .6 .4 1;.5 0 .7 1"`)}
      <g>${a3SmilT('rotate', '0;-36;-27;-30', fdur, T0, ` keyTimes="0;${fk};.84;1" calcMode="spline" keySplines=".33 0 .67 .33;.2 .6 .4 1;.5 0 .7 1"`)}${PDM.mask('pdD')}
        <g class="pdD-eglow">${[[-6, -4], [5, -5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#b8ff6a" opacity="0" style="filter:drop-shadow(0 0 3px #7cff3a)"><animate attributeName="opacity" values="0;.55;0" dur="3.4s" begin="${LAND + 1}s" repeatCount="indefinite"/></circle>`).join('')}</g></g></g></g>`;
  /* Phiole: rutscht aus der Hand, kippt im Fall und zerspringt neben der Maske (Splitter + Spritzer) */
  const VL = .35, VH = .84, [vx, vy] = a3P(101, 91), lx = 106, ly = 140;
  const vialArt = `<g transform="translate(-101 -91)"><path d="M97.6 92 H104.4 V99.5 Q110.5 101.5 110.5 108.5 Q110.5 118 101 118 Q91.5 118 91.5 108.5 Q91.5 101.5 97.6 99.5Z" fill="#12301a" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M92.6 105.5 Q101 102.5 109.4 105.5 Q110.5 117 101 117 Q91.5 117 92.6 105.5Z" fill="url(#pdDLiq)"/><path d="M94.4 105 Q95.2 102.6 97.6 101.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M98.4 92.6 L97.6 83 Q101 80.8 104.4 83 L103.6 92.6Z" fill="#a8743e" stroke="${OL}" stroke-width="1.4"/></g>`;
  const vialFall = `<g opacity="0">${a3Smil('opacity', '0;1;1;0', VH - VL + .02, VL, ` keyTimes="0;.02;.98;1"`)}<g transform="translate(${vx} ${vy})">${a3SmilT('translate', `${vx} ${vy};${vx + 2} ${vy - 4};${lx} ${ly}`, VH - VL, VL, ' keyTimes="0;.25;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .4"')}
      <g>${a3SmilT('rotate', '0;-8;52', VH - VL, VL, ' keyTimes="0;.25;1"')}${vialArt}</g></g></g>`;
  const ix = lx - 8, iy = 162;
  const shards = [[-1, .9, 20], [1, 1, -30], [-.4, 1.4, 60], [.5, 1.3, -70], [1.3, .7, 110], [-1.2, .6, -120]].map(([sx, k, r], i) => `<path d="M0 -2.4 L1.8 1.6 L-1.6 1.2Z" fill="#c8f0d8" stroke="${OL}" stroke-width=".6" opacity="0" transform="translate(${ix} ${iy})">${a3Smil('opacity', '0;1;1;0', .9, VH, ' keyTimes="0;.04;.75;1"')}${a3SmilT('translate', `${ix} ${iy};${(ix + sx * 9 * k).toFixed(0)} ${(iy - 9 * k).toFixed(0)};${(ix + sx * 15 * k).toFixed(0)} ${iy + 3}`, .45, VH, ' keyTimes="0;.45;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5"')}</path>`).join('');
  const splash = `<ellipse cx="${ix}" cy="${iy}" rx="0" ry="0" fill="#9aff4a" stroke="#1e6a10" stroke-width="1" opacity="0">${a3Smil('rx', '2;11;13', .35, VH)}${a3Smil('ry', '1;4;3', .35, VH)}${a3Smil('opacity', '0;.95;0', .5, VH, ' keyTimes="0;.1;1"')}</ellipse>` +
    [[-1, 1], [1, .9], [-.3, 1.5], [.4, 1.3], [1.4, .7]].map(([s2, k], i) => `<circle cx="${ix}" cy="${iy}" r="1.6" fill="#8cff4a" stroke="#123a08" stroke-width=".5" opacity="0">${a3Smil('opacity', '0;1;1;0', .42, VH, ' keyTimes="0;.05;.8;1"')}${a3SmilT('translate', `0 0;${(s2 * 7 * k).toFixed(0)} ${(-13 * k).toFixed(0)};${(s2 * 12 * k).toFixed(0)} 2`, .42, VH, ' keyTimes="0;.45;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5"')}</circle>`).join('');
  /* liegen bleibende Splitter in der Pfütze */
  const rest = `<g opacity="0">${a3Smil('opacity', '0;1', .3, VH + .4)}<path d="M${ix + 10} 163 l3 -2 l1.5 3Z M${ix - 13} 166 l2.4 -2.6 l1.2 2.8Z M${ix + 4} 168 l2 -1.6 l1 2Z" fill="#c8f0d8" stroke="${OL}" stroke-width=".6"/><path d="M${ix + 15} 161.5 Q${ix + 18} 159 ${ix + 20.5} 161.5 L${ix + 19.5} 164 H${ix + 16}Z" fill="#12301a" stroke="${OL}" stroke-width="1"/><path d="M${ix + 16} 160.8 L${ix + 16.6} 156.5 Q${ix + 18} 155.5 ${ix + 19.6} 156.5 L${ix + 19.8} 160.6Z" fill="#a8743e" stroke="${OL}" stroke-width="1"/></g>`;
  DEATH_PROPS.a3plague = {b:`<ellipse cx="75" cy="168" rx="44" ry="6" fill="#000" opacity=".35"><animate attributeName="opacity" values=".35;0" dur=".5s" begin=".5s" fill="freeze"/></ellipse>`,
    f:`${pdefs}<defs>${hatHole}</defs>${smoke}${motes}${vialFall}${pool}${rest}${drops}${maskFall}${shards}${splash}`};
}
