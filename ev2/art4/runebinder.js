/* === ART4-Entwurf Runebinder: Design wie bisher (Gelehrter mit violettem Hut, runder Brille, Bart, violetter Mantel mit Goldsaum,
       Schreibfeder, schwebendes rotes Runenbuch, Runen-Tattoos), Stil an Plaguedoctor/Nightblade angeglichen.
       Ruhe-Moment: schreibt mit der Feder eine Rune in die Luft, sie fliegt ins Buch, das Buch blättert und leuchtet auf.
       Tod: Runen lösen sich vom Körper, der Körper zerfällt in violette Glyphen, die ins Buch gesogen werden; das Buch klappt zu
       und fällt, Brille und Feder bleiben daneben liegen. (NUR ENTWURF, nicht eingehängt) === */
const RB4 = (() => {
  const OL = '#0c0814', V = '#c08aff', VL = '#e8d0ff', GOLD = '#e8c25a';
  const P = (d, fill, sw = 2, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const rune = (x, y, s = 1, c = V, w = 1.4) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -4 V4 M0 -1 L3 -4 M0 1 L-3 4" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  const glyph = (c = VL) => `<path d="M0 -4.5 V4.5 M0 -1 L3.2 -4.2 M0 1.2 L-3.2 4.4 M-2.6 -4.5 H2.6" stroke="${c}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  /* Geschlossenes Buch, Mitte (0,0) */
  const bookClosed = (id) => `<path d="M-13 -13 H12 Q15 -13 15 -10 V13 Q15 16 12 16 H-13Z" fill="url(#${id}Bk)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M-13 -13 V16" stroke="${OL}" stroke-width="3"/>
    <path d="M-9 -9.5 H11 V12.5 H-9Z" fill="none" stroke="${GOLD}" stroke-width="1.1"/><g transform="translate(1 1.5)">${'<path d="M0 -4.5 V4.5 M0 -1 L3.2 -4.2 M0 1.2 L-3.2 4.4" stroke="#e8c25a" stroke-width="1.4" fill="none" stroke-linecap="round"/>'}</g>
    <path d="M15 -10 V13" stroke="#f4ecd4" stroke-width="1.6"/><path d="M-6 16 v6 l2.5 -2 l2.5 2 v-6" fill="#c83a3a" stroke="${OL}" stroke-width="1"/>`;
  const glasses = `<g fill="rgba(220,240,255,.28)" stroke="#2a1e14" stroke-width="1.4"><circle cx="-6.2" cy="0" r="4.4"/><circle cx="6.2" cy="0" r="4.4"/></g><path d="M-1.8 0 H1.8" stroke="#2a1e14" stroke-width="1.3"/><path d="M-8.4 -1.8 L-7.2 -2.8 M4 -1.8 L5.2 -2.8" stroke="#fff" stroke-width=".7" opacity=".55"/>`;
  const quill = `<path d="M0 0 L-10 -26" stroke="#3a2a1a" stroke-width="1.3"/><path d="M-9 -24 Q-17 -15 -13.5 -4 Q-8.5 -12 -5.5 -16Z" fill="#f4f0ff" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M-9.4 -21 L-12 -9" stroke="#b8a8d8" stroke-width=".7"/>`;
  return {OL, V, VL, GOLD, P, limb, rune, glyph, bookClosed, glasses, quill};
})();
(() => {
const {sv, lg, shadow} = A3, {OL, V, VL, GOLD, P, limb, rune, glyph, glasses, quill} = RB4;
const SK = 'url(#rbSk)', SKD = '#a87050';
const defs = lg('rbSk', '#ecc09a', '#cc966e') + lg('rbCoat', '#6a44b0', '#2a1854') + lg('rbCoatD', '#4a2e86', '#1e1040') + lg('rbHat', '#5e3aa4', '#2a1858') + lg('rbBk', '#a2442e', '#4a1a10') +
  lg('rbRobe', '#f4ead2', '#c8b894') + lg('rbVest', '#6a2e6a', '#3a1640') + lg('rbBeard', '#6a4a32', '#3a2618') + lg('rbGold', '#ffe28a', '#a8781a') + lg('rbPage', '#fbf4e2', '#e0d2b0') +
  `<radialGradient id="rbGlow"><stop offset="0" stop-color="${V}" stop-opacity=".4"/><stop offset=".6" stop-color="${V}" stop-opacity=".12"/><stop offset="1" stop-color="${V}" stop-opacity="0"/></radialGradient>`;
const tat = c => `<g class="rb-tatt" style="filter:drop-shadow(0 0 1.2px ${V})">${c}<animate attributeName="opacity" values=".7;1;.7" dur="3s" repeatCount="indefinite"/></g>`;
const hem = 'l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5';
const book = `<g class="rb-book"><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="3.4s" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" repeatCount="indefinite"/>
  <ellipse class="rb-bglow" cx="102" cy="94" rx="28" ry="20" fill="url(#rbGlow)"/>
  ${P('M79 85 Q90.5 78.5 102 85 Q113.5 78.5 125 85 L125 111 Q113.5 105 102 111 Q90.5 105 79 111Z', 'url(#rbBk)', 2)}
  <path d="M81.5 84 Q91.5 78 101 83 L101 107 Q91.5 102 81.5 107Z M103 83 Q112.5 78 122.5 84 L122.5 107 Q112.5 102 103 107Z" fill="url(#rbPage)" stroke="#6a5a3a" stroke-width="1"/>
  <path class="rb-flip" d="M103 83 Q112.5 78 122.5 84 L122.5 107 Q112.5 102 103 107Z" fill="url(#rbPage)" stroke="#6a5a3a" stroke-width="1" opacity="0"/>
  <path d="M85 89 h12 M85 93 h11 M85 97 h12 M106 89 h12 M106 101 h11" stroke="#b0a07e" stroke-width=".9"/>
  <g class="rb-brunes" style="filter:drop-shadow(0 0 1.5px ${V})">${rune(92, 101, 1.05, '#9a5ae8', 1.5)}${rune(113, 94, 1.15, '#9a5ae8', 1.5)}</g>
  <path d="M102 83 V111" stroke="${OL}" stroke-width="1.6"/><path d="M90 110 v8 l3 -2.6 l3 2.6 v-8" fill="#c83a3a" stroke="${OL}" stroke-width="1"/>
  <g fill="${V}">${[[92, 75, 0], [104, 71, 1], [116, 77, 2]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.3"><animate attributeName="cy" values="${y + 6};${y - 10}" dur="3s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="3s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g></g>`;
const body = `${shadow(42)}
<g class="rb-body">
${P('M45 69 Q35 110 32 154 H92 Q89 110 79 69Z', 'url(#rbCoat)', 2)}
${P('M54.5 72 L57.5 154 H66.5 L69.5 72Z', 'url(#rbRobe)', 1.6)}
${P('M55.5 94 H68.5 L67.6 125 H56.4Z', 'url(#rbVest)', 1.3)}${[101, 109, 117].map(y => `<circle cx="62" cy="${y}" r="1.4" fill="url(#rbGold)" stroke="#3a2808" stroke-width=".5"/>`).join('')}
<path d="M45 70 Q38 110 34.5 151 M79 70 Q86 110 89.5 151" stroke="${OL}" stroke-width="3.6" fill="none"/><path d="M45 70 Q38 110 34.5 151 M79 70 Q86 110 89.5 151" stroke="url(#rbGold)" stroke-width="1.8" fill="none"/>
<path d="M33 154 ${hem} M67 154 ${hem}" stroke="${OL}" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M33 154 ${hem} M67 154 ${hem}" stroke="#9a7ae8" stroke-width="1.5" fill="none" stroke-linejoin="round"/>
<path d="M50 152 V156 M74 152 V156" stroke="${OL}" stroke-width="0"/>
<g>${rune(40, 138, 1, '#a878f0')}${rune(84, 140, 1, '#a878f0')}${rune(86.5, 121, .8, '#a878f0')}</g>
<path d="M39 82 Q37 110 36 130" stroke="#8a6ad0" stroke-width="1" fill="none" opacity=".55"/>
<path d="M47 126 H77" stroke="${OL}" stroke-width="6.4"/><path d="M47 126 H77" stroke="#3a2418" stroke-width="4.4"/><rect x="58" y="122.4" width="8" height="7.4" rx="1.2" fill="url(#rbGold)" stroke="${OL}" stroke-width="1"/>
<g class="rb-armL">${limb('M46 76 Q34 92 36 108', 10, 'url(#rbCoatD)')}<path d="M32.5 104 Q36 101 40.5 104" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path d="M32.5 104 Q36 101 40.5 104" stroke="url(#rbGold)" stroke-width="2.6" stroke-linecap="round"/>
  <g class="rb-quill" transform="translate(37.5 112)">${quill}</g>
  <circle cx="37" cy="111" r="5" fill="${SK}" stroke="${OL}" stroke-width="1.6"/>${tat(rune(36.6, 111, .62))}</g>
<path d="M57 72 h10 v7 h-10Z" fill="${SK}" stroke="${OL}" stroke-width="1.3"/>
<g class="rb-head">
  <path d="M48 48 Q47 33 62 31.5 Q77 33 76 48 Q76 60 69 66 Q62 70 55 66 Q48 60 48 48Z" fill="${SK}" stroke="${OL}" stroke-width="2"/>
  <path d="M74.6 50 Q77 48.6 78 51 Q77.6 55 75 55.6" fill="${SK}" stroke="${OL}" stroke-width="1.2"/>
  <path d="M51.6 46.8 Q55 44.6 58.6 46.4 M65.4 46.4 Q69 44.6 72.4 46.8" stroke="#3a2a1a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <circle cx="55.8" cy="51" r="1.5" fill="#3a2a6a"/><circle cx="68.2" cy="51" r="1.5" fill="#3a2a6a"/><circle cx="56.3" cy="50.5" r=".45" fill="#fff"/><circle cx="68.7" cy="50.5" r=".45" fill="#fff"/>
  <path d="M62.4 52 Q61.4 56.6 63.2 57.4" stroke="${SKD}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  ${P('M49 56 Q49 72 62 74.5 Q75 72 75 56 Q71 63.5 62 63 Q53 63.5 49 56Z', 'url(#rbBeard)', 1.5)}
  <path d="M55 60.4 Q58.4 58.6 62 60 Q65.6 58.6 69 60.4 Q65.6 62 62 61.2 Q58.4 62 55 60.4Z" fill="url(#rbBeard)" stroke="${OL}" stroke-width="1"/><path d="M58.4 64.6 Q62 66.2 65.6 64.6" stroke="#8a3a32" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <path d="M56 68 Q58 70 57 72 M62 69.6 V72.4 M68 68 Q66 70 67 72" stroke="#2a1a0e" stroke-width=".8" fill="none" opacity=".6"/>
  <g class="rb-glasses" transform="translate(62 51)">${glasses}</g><path d="M49.6 50 L51.6 50.4 M74.4 50 L72.4 50.4" stroke="#2a1e14" stroke-width="1.1"/>
  ${P('M47.6 52 Q45.6 38 55 35 L69 35 Q78.4 38 76.4 52 Q74.6 42 68 40.6 Q62 42.6 56 40.6 Q49.4 42 47.6 52Z', 'url(#rbBeard)', 1.5)}
  ${tat(`${rune(71.6, 58, .5)}`)}
  <g class="rb-hat">${P('M46.5 41 Q39.5 29 50 22 Q62 17.5 74 22 Q84.5 29 77.5 41 Q62 35.5 46.5 41Z', 'url(#rbHat)', 2)}
    <path d="M47.5 37.5 Q62 32.5 76.5 37.5 L77.4 41 Q62 35.6 46.6 41Z" fill="url(#rbGold)" stroke="${OL}" stroke-width="1"/>
    <path d="M52 24.5 Q56 21.5 60 20.8" stroke="#8a6ad0" stroke-width="1" fill="none" opacity=".7" stroke-linecap="round"/>${rune(62, 29, .8, '#d8b8ff', 1.3)}</g>
</g>
${book}
<g class="rb-armR">${limb('M77 76 Q88 88 92 100', 10, 'url(#rbCoatD)')}<path d="M88 98 Q92.4 95.6 96 99" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path d="M88 98 Q92.4 95.6 96 99" stroke="url(#rbGold)" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="94" cy="104.4" r="5" fill="${SK}" stroke="${OL}" stroke-width="1.6"/>${tat(rune(93.8, 104.4, .62))}</g>
</g>`;
const art = sv(body, defs, 1.14);
SPEC_ART.runebinder = art; try { SPEC_ART_BASE.runebinder = art; } catch(e){}
})();

/* ---------- Ruhe-Moment: Feder zeichnet eine Rune in die Luft, die Rune fliegt ins Buch, Buch blättert und leuchtet auf ---------- */
IDLE.runebinder = function(h){
  const arm = a3Q(h, '.rb-armL'), flip = a3Q(h, '.rb-flip'), glow = a3Q(h, '.rb-bglow'), br = a3Q(h, '.rb-brunes'); if(!arm) return null;
  const D = 2600, RX = 24, RY = 74;      // Rune entsteht links über der Hand
  a3An(arm, 46, 76, [{transform:'none'}, {transform:'rotate(28deg) translate(0,-2px)', offset:.18}, {transform:'rotate(24deg)', offset:.28}, {transform:'rotate(30deg)', offset:.36}, {transform:'rotate(26deg)', offset:.44}, {transform:'rotate(26deg)', offset:.6}, {transform:'none', offset:.82}, {transform:'none'}], D);
  const g = a3Add(h, `<g transform="translate(${RX} ${RY}) scale(1.7)"><g class="rb-air" style="filter:drop-shadow(0 0 2px #c08aff)"><path d="M0 -4.5 V4.5 M0 -1 L3.2 -4.2 M0 1.2 L-3.2 4.4 M-2.6 -4.5 H2.6" stroke="#e8d0ff" stroke-width="1.3" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></g></g>`, 'rb-airg');
  if(!g) return null;
  const pth = g.querySelector('path'), fly = g.querySelector('.rb-air');
  pth.animate([{strokeDashoffset:100}, {strokeDashoffset:0}], {duration:D * .26, delay:D * .17, fill:'forwards', easing:'ease-in-out'});
  fly.style.transformBox = 'fill-box'; fly.style.transformOrigin = 'center';
  const dx = (102 - RX) / 1.7, dy = (95 - RY) / 1.7;
  fly.animate([{transform:'none', opacity:1}, {transform:'scale(1.25)', opacity:1, offset:.25}, {transform:`translate(${dx * .5}px,${dy * .5 - 14}px) scale(1.1) rotate(160deg)`, opacity:1, offset:.6}, {transform:`translate(${dx}px,${dy}px) scale(.5) rotate(360deg)`, opacity:.9}], {duration:D * .32, delay:D * .5, fill:'forwards', easing:'ease-in-out'});
  a3Kill(g, D * .84);
  a3Later(h, D * .82, () => {
    if(flip) for(let i = 0; i < 2; i++) a3Later(h, i * 260, () => a3An(flip, 102, 95, [{transform:'scaleX(1)', opacity:1}, {transform:'scaleX(.05)', opacity:1, offset:.5}, {transform:'scaleX(-1)', opacity:1, offset:.95}, {transform:'scaleX(-1)', opacity:0}], {duration:340, easing:'ease-in'}));
    if(glow) glow.animate([{opacity:1}, {opacity:1, transform:'scale(1)'}, {opacity:.6}], {duration:300});
    if(br) br.animate([{filter:'drop-shadow(0 0 1.5px #c08aff)'}, {filter:'brightness(2) drop-shadow(0 0 4px #c08aff)', offset:.3}, {filter:'drop-shadow(0 0 1.5px #c08aff)'}], {duration:700});
    const p = a3Pos(h, 62 + (102 - 62) * 1.14, 157 + (92 - 157) * 1.14); AX.sparks(h, ['#e8d0ff', '#c08aff', '#fff'], 6, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:1.8, dist:18, sz:2.6, shape:'glint', dur:520});
  });
  a3Later(h, D * .3, () => { const p = a3Pos(h, 62 + (RX - 62) * 1.14, 157 + (RY - 157) * 1.14); AX.sparks(h, ['#e8d0ff', '#fff'], 3, {dx:p.dx, dy:p.dy, dist:8, sz:2, shape:'glint', dur:360}); });
  return 'rune'; };

/* ---------- Tod: Tattoos lösen sich, der Körper zerfällt in violette Glyphen, die ins Buch strömen; Buch klappt zu und fällt, Brille und Feder bleiben liegen ---------- */
DEATH_STYLE.runebinder = 'a4rune';
{ const K = 1.14, {OL, V, VL} = RB4, T0 = .5;
  const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const [bx, by] = a3P(102, 95, K);
  /* Glyphen aus dem Körper → Buch */
  let gl = '';
  for(let i = 0; i < 18; i++){ const [x, y] = a3P(42 + rnd(i, 1) * 40, 36 + rnd(i, 2) * 116, K), b = T0 + .15 + rnd(i, 3) * .8, d = .7 + rnd(i, 4) * .3, mx = (x + bx) / 2 + (rnd(i, 5) - .5) * 30, my = Math.min(y, by) - 14 - rnd(i, 6) * 24;
    gl += `<g opacity="0" style="filter:drop-shadow(0 0 2px ${V})">${a3Smil('opacity', '0;1;1;0', d, b, ' keyTimes="0;.15;.85;1"')}<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${a3SmilT('translate', `${x.toFixed(1)} ${y.toFixed(1)};${mx.toFixed(1)} ${my.toFixed(1)};${bx.toFixed(1)} ${by.toFixed(1)}`, d, b, ' keyTimes="0;.5;1" calcMode="spline" keySplines=".3 0 .6 1;.4 0 .8 .6"')}
      <g>${a3SmilT('rotate', `0;${((rnd(i, 7) - .5) * 360).toFixed(0)}`, d, b)}${a3SmilT('scale', '.6;1;.5', d, b, ' additive="sum"')}${RB4.glyph(i % 3 ? VL : V)}</g></g></g>`; }
  const TC = T0 + 1.75;                                                  // Buch klappt zu
  const pulse = [.9, 1.3, 1.7].map(b => `<circle cx="${bx}" cy="${by}" r="6" fill="${V}" opacity="0">${a3Smil('opacity', '0;.45;0', .45, T0 + b)}${a3Smil('r', '6;22', .45, T0 + b)}</circle>`).join('');
  /* Buch: offen (wie in der Figur) → schließt sich → fällt zu Boden */
  const open = `<g transform="translate(${-102} ${-95})"><path d="M79 85 Q90.5 78.5 102 85 Q113.5 78.5 125 85 L125 111 Q113.5 105 102 111 Q90.5 105 79 111Z" fill="url(#rbDBk)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M81.5 84 Q91.5 78 101 83 L101 107 Q91.5 102 81.5 107Z" fill="#f8f0dc" stroke="#6a5a3a" stroke-width="1"/>
    <g transform="translate(102 0)"><g>${a3SmilT('scale', '1 1;-1 1', .3, TC - .3)}<g transform="translate(-102 0)"><path d="M103 83 Q112.5 78 122.5 84 L122.5 107 Q112.5 102 103 107Z" fill="#f8f0dc" stroke="#6a5a3a" stroke-width="1"/></g></g></g>
    <path d="M102 83 V111" stroke="${OL}" stroke-width="1.6"/></g>`;
  const ly = 166 - 16 * K;
  const bookG = `<g transform="translate(${bx} ${by})">${a3SmilT('translate', `${bx} ${by};${bx} ${by - 4};${bx - 6} ${ly};${bx - 6} ${ly - 2.5};${bx - 6} ${ly}`, .6, TC + .05, ' keyTimes="0;.2;.75;.88;1" calcMode="spline" keySplines=".3 0 .6 1;.6 0 .9 .5;.3 0 .7 1;.4 0 .8 1"')}
    <g transform="scale(${K})"><g>${open}${a3Smil('opacity', '1;0', .01, TC)}</g>
      <g opacity="0">${a3Smil('opacity', '0;1', .01, TC)}<g transform="translate(-11 0)">${RB4.bookClosed('rbD')}</g></g></g></g>`;
  /* Brille: fällt vom Gesicht, Feder segelt aus der Hand */
  const [gx, gy] = a3P(62, 51, K), gex = 54, gey = 165;
  const glasses = `<g opacity="0">${a3Smil('opacity', '0;1', .01, T0 + .35)}<g transform="translate(${gx} ${gy})">${a3SmilT('translate', `${gx} ${gy};${gx - 2} ${gy - 3};${gex} ${gey};${gex} ${gey - 2};${gex} ${gey}`, .75, T0 + .35, ' keyTimes="0;.15;.8;.9;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5;.3 0 .7 1;.4 0 .8 1"')}
    <g>${a3SmilT('rotate', '0;-10;-170;-176;-180', .75, T0 + .35, ' keyTimes="0;.15;.8;.9;1"')}<g transform="scale(${K * .95} ${K * .6})">${RB4.glasses}</g></g></g></g>`;
  const [qx, qy] = a3P(37.5, 112, K), qex = 34, qey = 166;
  const quill = `<g opacity="0">${a3Smil('opacity', '0;1', .01, T0 + .3)}<g transform="translate(${qx} ${qy})">${a3SmilT('translate', `${qx} ${qy};${qx - 8} ${qy + 14};${qx + 4} ${qy + 30};${qx - 6} ${qy + 42};${qex} ${qey}`, 1.6, T0 + .3, ' keyTimes="0;.25;.5;.75;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1"')}
    <g>${a3SmilT('rotate', '0;-30;20;-25;62', 1.6, T0 + .3, ' keyTimes="0;.25;.5;.75;1"')}<g transform="scale(${K})">${RB4.quill}</g></g></g></g>`;
  const dust = `<ellipse cx="${bx - 6}" cy="167" rx="3" ry="2" fill="#a89ac0" opacity="0">${a3Smil('opacity', '0;.5;0', .6, TC + .5)}${a3Smil('rx', '3;22', .6, TC + .5)}</ellipse>`;
  const closedGlow = `<ellipse cx="${bx - 6}" cy="166" rx="16" ry="3.5" fill="${V}" opacity="0">${a3Smil('opacity', '0;.35', .4, TC + .6)}<animate attributeName="opacity" values=".35;.12;.35" dur="3s" begin="${(TC + 1).toFixed(2)}s" repeatCount="indefinite"/></ellipse>`;
  const pdefs = `<defs>${A3.lg('rbDBk', '#a2442e', '#4a1a10')}</defs>`;
  DEATH_PROPS.a4rune = {b:`<ellipse cx="75" cy="168" rx="46" ry="6" fill="#000" opacity=".35"><animate attributeName="opacity" values=".35;.15" dur=".6s" begin="1.2s" fill="freeze"/></ellipse>${closedGlow}`,
    f:`${pdefs}${gl}${pulse}${bookG}${dust}${glasses}${quill}`};
}
