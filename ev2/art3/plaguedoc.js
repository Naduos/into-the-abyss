/* === Plaguedoctor (intern deathbringer): Figur, Laterne + Giftnebel (Idle), Ruhe-Moment, Tod (Mantel verpufft, Maske in Giftpfütze), Angriffs-Laterne === */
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
  lg('pdGold', '#ffe58a', '#a8741a') + lg('pdWood', '#3a2a1e', '#1a120c') +
  `<radialGradient id="pdGlow"><stop offset="0" stop-color="${GR}" stop-opacity=".55"/><stop offset=".5" stop-color="${GR}" stop-opacity=".18"/><stop offset="1" stop-color="${GR}" stop-opacity="0"/></radialGradient>
  <radialGradient id="pdFlame" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#f4ffd0"/><stop offset=".4" stop-color="#a8ff5a"/><stop offset="1" stop-color="#3aa81a"/></radialGradient>
  <radialGradient id="pdMist"><stop offset="0" stop-color="#8cff4a" stop-opacity=".42"/><stop offset=".6" stop-color="#5ad82a" stop-opacity=".16"/><stop offset="1" stop-color="#3a9a1a" stop-opacity="0"/></radialGradient>`;
/* Nebelschwaden: langsam um die Füße, vorne nach rechts, hinten nach links – wirkt wie ein Kreisen (nur im unteren Bereich, nie über Nachbarn/HUD) */
const wisp = (cx, cy, rx, ry, dx, dur, beg, op) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#pdMist)" opacity="0">
  <animate attributeName="opacity" values="0;${op};${op};0" keyTimes="0;.3;.7;1" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/>
  <animateTransform attributeName="transform" type="translate" values="${-dx} 0;${dx} -3" dur="${dur}s" begin="${beg}s" repeatCount="indefinite"/></ellipse>`;
const mistBack = `<g class="pd-mist pd-mistB">${wisp(62, 140, 34, 10, -22, 9, 0, .9)}${wisp(56, 150, 28, 8, -18, 7.5, -3.6, .6)}${wisp(70, 118, 24, 9, -16, 10, -6, .45)}</g>`;
const mistFront = `<g class="pd-mist pd-mistF">${wisp(60, 154, 30, 7, 22, 8.5, -2, .85)}${wisp(66, 146, 22, 7, 18, 11, -7.5, .5)}</g>`;
/* Laterne (Aufhängung oben bei 0,0), schwingt sanft */
const lantern = `<g class="pd-lantern"><animateTransform attributeName="transform" type="rotate" values="-7 101 93;7 101 93;-7 101 93" dur="3.4s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>
  <circle class="pd-lglow" cx="101" cy="112" r="20" fill="url(#pdGlow)"><animate attributeName="r" values="18;21;18" dur="2.3s" repeatCount="indefinite"/></circle>
  <path d="M101 93 V98" stroke="#1a1a1e" stroke-width="1.6"/><path d="M96 99 Q101 92 106 99" stroke="${OL}" stroke-width="1.6" fill="none"/>
  <path d="M94 101 H108 L106 98 H96Z" fill="#2a2a32" stroke="${OL}" stroke-width="1.3"/>
  <rect x="94.5" y="101" width="13" height="18" rx="2" fill="#18361a" stroke="${OL}" stroke-width="1.5"/>
  <rect x="96.5" y="103" width="9" height="14" rx="1.5" fill="#4ad82a" opacity=".55"/>
  <path class="pd-flame" d="M101 105 Q105 109 103.5 113 Q102.5 115.5 101 115.5 Q99.5 115.5 98.5 113 Q97 109 101 105Z" fill="url(#pdFlame)"><animate attributeName="d" values="M101 105 Q105 109 103.5 113 Q102.5 115.5 101 115.5 Q99.5 115.5 98.5 113 Q97 109 101 105Z;M101.6 104 Q105 109 103.5 113 Q102.5 115.5 101 115.5 Q99.5 115.5 98.5 113 Q97.5 108 101.6 104Z;M101 105 Q105 109 103.5 113 Q102.5 115.5 101 115.5 Q99.5 115.5 98.5 113 Q97 109 101 105Z" dur=".9s" repeatCount="indefinite"/></path>
  <path d="M101 101 V119 M94.5 110 H107.5" stroke="${OL}" stroke-width="1.1" opacity=".8"/>
  <path d="M96.5 104 V113" stroke="#e8ffd0" stroke-width="1.1" opacity=".7"/>
  <path d="M93.5 119 H108.5 L106.5 123 H95.5Z" fill="#2a2a32" stroke="${OL}" stroke-width="1.3"/>
</g>`;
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
<path class="pd-cape" d="M62 72 Q44 72 38 82 Q34 90 34 98 ${capeHem.slice(9)} Q90 90 86 82 Q80 72 62 72Z" fill="url(#pdCape)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
<path d="M40 84 Q44 77 54 75" stroke="${HL}" stroke-width="1.4" fill="none" opacity=".9" stroke-linecap="round"/><path d="M36 96 Q38 90 41 86" stroke="${HL}" stroke-width="1" fill="none" opacity=".6"/>
<g class="pd-clasp"><path d="M55 80 L69 80" stroke="url(#pdGold)" stroke-width="1.6"/><circle cx="55" cy="80" r="2" fill="url(#pdGold)" stroke="#3a2808" stroke-width=".7"/><circle cx="69" cy="80" r="2" fill="url(#pdGold)" stroke="#3a2808" stroke-width=".7"/><path d="M62 77 L65.5 81 L62 86 L58.5 81Z" fill="#5ae82a" stroke="#123a08" stroke-width="1"/><path d="M61 79 L62 78.4 L63 79.6" stroke="#e8ffd0" stroke-width=".8" fill="none"/></g>
<g class="pd-armR"><path d="M80 82 Q92 84 100 90" stroke="${OL}" stroke-width="11.5" fill="none" stroke-linecap="round"/><path d="M80 82 Q92 84 100 90" stroke="url(#pdCape)" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M84 81 Q92 82.5 98 86.5" stroke="${HL}" stroke-width="1" fill="none" opacity=".8"/>
  ${lantern}
  <circle cx="101" cy="91" r="5.2" fill="${GLOVE}" stroke="${OL}" stroke-width="1.3"/><path d="M98 88.5 Q100 87 102.5 87.6" stroke="${HL}" stroke-width="1.1" fill="none"/></g>
<g class="pd-head">
  <path d="M46 78 Q44 70 47 58 Q50 46 62 45 Q74 46 77 58 Q80 70 78 78 Q70 82 62 81 Q54 82 46 78Z" fill="#1a1a20" stroke="${OL}" stroke-width="2"/>
  <path d="M49 74 Q48 66 50 58" stroke="${HL}" stroke-width="1" fill="none" opacity=".7"/>
  <path d="M50 76 Q62 72 76 76 L77 80 Q62 77 49 80Z" fill="#26262e" stroke="${OL}" stroke-width="1.2"/>
  <g class="pd-mask" transform="translate(62 60)">${PDM.mask('pd')}</g>
  <g class="pd-hat"><path d="M47 42 Q46 26 50 20 Q62 16 75 20 Q79 28 77 42Z" fill="url(#pdHat)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M47.5 35 Q62 32 76.5 35 L77 41 Q62 38 47 41Z" fill="#1e3a14" stroke="${OL}" stroke-width="1"/><path d="M48 36.5 Q62 33.5 76 36.5" stroke="${GR}" stroke-width=".8" opacity=".55" fill="none"/>
    <path d="M51 22 Q54 20 60 19.5" stroke="${HL}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <path d="M28 45 Q34 39 50 40 Q62 39 74 40 Q90 39 96 44 Q92 48 74 46 Q62 47 50 46 Q32 48 28 45Z" fill="url(#pdHat)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M33 43 Q42 41 52 41.5" stroke="${HL}" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>
</g>
</g>${mistFront}`;
SPEC_ART.deathbringer = sv(body, defs); try { SPEC_ART_BASE.deathbringer = SPEC_ART.deathbringer; } catch(e){}
})();

/* ---------- Ruhe-Moment: hebt die Laterne, späht hindurch (Glasaugen leuchten auf), aus der Laterne quillt eine kleine Giftwolke ---------- */
IDLE.deathbringer = function(h){
  const arm = a3Q(h, '.pd-armR'), head = a3Q(h, '.pd-head'), glow = a3Q(h, '.pd-lglow'); if(!arm) return null;
  const D = 3200;
  a3An(arm, 80, 82, [{transform:'rotate(0deg)'}, {transform:'rotate(-20deg)', offset:.18}, {transform:'rotate(-17deg)', offset:.5}, {transform:'rotate(-20deg)', offset:.75}, {transform:'rotate(0deg)'}], D);
  a3An(head, 62, 80, [{transform:'none'}, {transform:'rotate(5deg) translate(1px,0)', offset:.2}, {transform:'rotate(5deg) translate(1px,0)', offset:.78}, {transform:'none'}], D);
  if(glow) glow.animate([{opacity:1}, {opacity:1, offset:.18}, {opacity:1.6, offset:.3}, {opacity:1, offset:.8}, {opacity:1}], D);
  const eg = a3Add(h, [[56, 56], [67, 55]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#b8ff6a" opacity="0" style="filter:drop-shadow(0 0 3px #7cff3a)"/>`).join(''), 'pd-eglow');
  if(eg){ [...eg.children].forEach((c, i) => c.animate([{opacity:0}, {opacity:0, offset:.25}, {opacity:.75, offset:.3 + i * .02}, {opacity:.2, offset:.42}, {opacity:.6, offset:.55}, {opacity:0, offset:.7}, {opacity:0}], D)); a3Kill(eg, D + 50); }
  a3Later(h, D * .3, () => {
    const pf = a3Add(h, [0, 1, 2, 3].map(i => `<ellipse cx="${108 + i * 2}" cy="${104 - i}" rx="6" ry="4" fill="#8cff4a" opacity="0"/>`).join(''), 'pd-puff'); if(!pf) return;
    [...pf.children].forEach((c, i) => { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center';
      c.animate([{transform:'translate(0,0) scale(.4)', opacity:0}, {transform:`translate(${2 + i * 3}px,-8px) scale(1.2)`, opacity:.38, offset:.25}, {transform:`translate(${6 + i * 5}px,-${22 + i * 6}px) scale(2.1)`, opacity:0}], {duration:1700, delay:i * 160, easing:'ease-out', fill:'both'}); });
    a3Kill(pf, 2400);
    const p = a3Pos(h, 109, 104); AX.sparks(h, ['#b8ff5a', '#7cd42a'], 4, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:1.2, dist:18, sz:4, shape:'bubble', dur:700});
  });
  return 'lantern'; };
/* ---------- Angriff: die Laterne flackert hell auf und schwingt mit (nur beim ersten Ziel, nicht beim Durchschlag) ---------- */
{ const def = ATK_DEFS.deathbringer, core = def.core;
  def.core = function(h, t, o){
    if(!o.pierce && !(o.area && o.i)) try {
      const arm = a3Q(h, '.pd-armR'), glow = a3Q(h, '.pd-lglow'), d = o.delay || 0;
      if(arm) a3An(arm, 80, 82, [{transform:'rotate(0deg)'}, {transform:'rotate(-14deg)', offset:.35}, {transform:'rotate(4deg)', offset:.7}, {transform:'rotate(0deg)'}], {duration:420, delay:d});
      if(glow) glow.animate([{opacity:1}, {opacity:2.2, transform:'scale(1)', offset:.3}, {opacity:1}], {duration:420, delay:d});
    } catch(e){}
    return core.call(this, h, t, o); }; }
/* ---------- Tod: Mantel verpufft in Rauch, die Maske fällt zu Boden und bleibt in einer giftgrünen Pfütze liegen ---------- */
DEATH_STYLE.deathbringer = 'a3plague';
{ const T0 = .35, LAND = 1.0;
  const [mx, my] = a3P(62, 60), gx = 79, gy = 153;
  const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  let smoke = '';
  for(let i = 0; i < 20; i++){ const x = 48 + rnd(i, 1) * 62, y = 52 + rnd(i, 2) * 104, b = T0 - .05 + rnd(i, 3) * .45, d = .9 + rnd(i, 4) * .6, r1 = 9 + rnd(i, 5) * 9, dx = (rnd(i, 6) - .5) * 30, dy = -14 - rnd(i, 7) * 26,
      c = i % 3 === 0 ? '#5aa82a' : i % 3 === 1 ? '#22222c' : '#3a3a48';
    smoke += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="${c}" opacity="0">${a3Smil('r', `3;${r1.toFixed(1)}`, d, b)}${a3Smil('opacity', `0;${i % 3 === 0 ? .55 : .8};0`, d, b, ' keyTimes="0;.2;1"')}${a3SmilT('translate', `0 0;${dx.toFixed(0)} ${dy.toFixed(0)}`, d, b, ' calcMode="spline" keySplines=".2 .6 .4 1"')}</circle>`; }
  const motes = [...Array(8)].map((_, i) => { const x = 54 + rnd(i, 8) * 46, y = 70 + rnd(i, 9) * 80, b = T0 + .2 + rnd(i, 10) * .4;
    return `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="1.6" fill="#c8ff8a" opacity="0">${a3Smil('opacity', '0;1;0', 1, b)}${a3SmilT('translate', `0 0;${((rnd(i, 11) - .5) * 20).toFixed(0)} -36`, 1, b)}</circle>`; }).join('');
  const pdefs = `<defs>${PDM.maskDefs('pdD')}<radialGradient id="pdDPool" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#b8ff6a"/><stop offset=".55" stop-color="#5ad82a"/><stop offset="1" stop-color="#2a7a12"/></radialGradient></defs>`;
  const bubble = (x, y, b, dur) => `<circle cx="${x}" cy="${y}" r="0" fill="none" stroke="#d8ffb0" stroke-width=".9" opacity=".9"><animate attributeName="r" values="0;2.6;2.6;0" keyTimes="0;.35;.4;.41" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".9;.9;0;0" keyTimes="0;.38;.42;1" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/></circle>`;
  const pool = `<g transform="translate(${gx} 165)"><g transform="scale(0)">${a3SmilT('scale', '0 0;1.1 1.1;1 1', .7, LAND, ' keyTimes="0;.7;1" calcMode="spline" keySplines=".2 .7 .4 1;.4 0 .6 1"')}
      <path d="M-30 0 Q-31 -5 -20 -6 Q-14 -9 -2 -7 Q8 -10 18 -7 Q31 -6 31 -1 Q33 4 22 6 Q12 8 0 6.5 Q-12 8 -22 6 Q-32 5 -30 0Z" fill="url(#pdDPool)" stroke="#123a08" stroke-width="1.6"/>
      <path d="M-22 -3 Q-12 -6 -2 -5" stroke="#efffd8" stroke-width="1.2" fill="none" opacity=".8" stroke-linecap="round"/><path d="M14 -4.5 Q20 -5 24 -3" stroke="#efffd8" stroke-width="1" fill="none" opacity=".6" stroke-linecap="round"/>
      <ellipse cx="0" cy="0" rx="26" ry="5" fill="#9aff4a" opacity=".25"><animate attributeName="opacity" values=".12;.32;.12" dur="2.8s" repeatCount="indefinite"/></ellipse>
      ${bubble(-17, 1, LAND + 1.2, 2.9)}${bubble(19, 0, LAND + 2.1, 3.7)}${bubble(-6, 3, LAND + 2.9, 4.3)}</g></g>`;
  const drops = [[-1, 1], [1, .8], [-.5, 1.4], [.6, 1.3]].map(([s, k], i) => `<circle cx="${gx}" cy="160" r="1.8" fill="#8cff4a" stroke="#123a08" stroke-width=".5" opacity="0">${a3Smil('opacity', '0;1;1;0', .45, LAND, ' keyTimes="0;.05;.8;1"')}${a3SmilT('translate', `0 0;${(s * 9 * k).toFixed(0)} ${(-10 * k).toFixed(0)};${(s * 16 * k).toFixed(0)} 4`, .45, LAND, ' keyTimes="0;.45;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5"')}</circle>`).join('');
  const maskFall = `<g opacity="0">${a3Smil('opacity', '0;1', .01, T0)}<g transform="translate(${mx} ${my})">${a3SmilT('translate', `${mx} ${my};${mx - 3} ${my - 8};${gx} ${gy};${gx + 2} ${gy - 4};${gx} ${gy}`, LAND - T0 + .3, T0, ` keyTimes="0;.18;${((LAND - T0) / (LAND - T0 + .3)).toFixed(2)};.88;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .4;.2 .6 .4 1;.5 0 .7 1"`)}
      <g>${a3SmilT('rotate', '0;-14;46;-38;-26;-30', LAND - T0 + .45, T0, ' keyTimes="0;.15;.6;.8;.92;1"')}${PDM.mask('pdD')}
        <g class="pdD-eglow">${[[-6, -4], [5, -5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#b8ff6a" opacity="0" style="filter:drop-shadow(0 0 3px #7cff3a)"><animate attributeName="opacity" values="0;.55;0" dur="3.4s" begin="${LAND + 1}s" repeatCount="indefinite"/></circle>`).join('')}</g></g></g></g>`;
  DEATH_PROPS.a3plague = {b:`<ellipse cx="75" cy="168" rx="44" ry="6" fill="#000" opacity=".35"><animate attributeName="opacity" values=".35;0" dur=".5s" begin=".5s" fill="freeze"/></ellipse>`,
    f:`${pdefs}${smoke}${motes}${pool}${drops}${maskFall}`};
}
