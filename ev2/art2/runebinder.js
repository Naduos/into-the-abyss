/* Runebinder: Gelehrter mit großem schwebendem Buch, Runen als leuchtende Tätowierungen */
(() => {
const {LN, lg, rg, P, HL, SH, face, skin, svg, shadow, spark} = A2;
const V = '#c08aff', G = '#e8c25a';
const rune = (x, y, s, r = 0, w = 1.2) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="none" stroke="${V}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="M0 -4 V4 M0 -1 L3 -4 M0 1 L-3 4"/></g>`;
const rune2 = (x, y, s, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="none" stroke="${V}" stroke-width="1.2" stroke-linecap="round"><path d="M-3 -4 L0 0 L-3 4 M0 0 H3 M3 -3 V3"/></g>`;
const defs = skin('rbSk', '#f0cfb4', '#d8a888', '#b07c62') +
  lg('rbCoat', [[0, '#6a4aa8'], [.55, '#4a2e86'], [1, '#2a1a52']], 1, 1) + lg('rbCoatIn', [[0, '#2a1a40'], [1, '#160e26']], 0, 1) +
  lg('rbShirt', [[0, '#f4ecd8'], [1, '#c8bca0']], 0, 1) + lg('rbTrou', [[0, '#3a3446'], [1, '#1c1824']], 0, 1) +
  lg('rbBook', [[0, '#7a3a2a'], [.5, '#5a2418'], [1, '#3a140c']], 1, 1) + lg('rbPage', [[0, '#fffaf0'], [1, '#e8dcc0']], 0, 1) +
  lg('rbHair', [[0, '#5a4a3a'], [1, '#2a2018']], 0, 1) + rg('rbGlow', [[0, V, .55], [1, V, 0]]) + rg('rbBookGlow', [[0, '#e8d0ff', .8], [.5, V, .35], [1, V, 0]]);
const tatt = c => `<g class="rb-tatt" style="filter:drop-shadow(0 0 1.6px ${V})">${c}<animate attributeName="opacity" values=".75;1;.75" dur="3s" repeatCount="indefinite"/></g>`;
const body = `${shadow(70, 42)}
<g class="rb-body">
<!-- Mantel hinten -->
${P('M52 56 Q40 100 36 150 Q52 156 70 154 L70 70Z', 'url(#rbCoatIn)', 1.5)}
<!-- Beine + Stiefel -->
${P('M60 120 L58 150 L68 150 L70 120Z', 'url(#rbTrou)', 1.4)}${P('M74 120 L78 150 L88 150 L84 120Z', 'url(#rbTrou)', 1.4)}
${P('M54 148 H69 Q71 148 71 151 V158 H52 V152 Q52 148 54 148Z', '#3a2418', 1.4)}${P('M76 148 H91 Q94 148 94 152 V158 H75 V151 Q75 148 76 148Z', '#3a2418', 1.4)}
${HL('M55 151 H68 M78 151 H91', .3, 1)}
<!-- Hemd/Weste -->
${P('M60 56 Q70 52 80 56 L82 112 Q70 116 58 112Z', 'url(#rbShirt)', 1.4)}
${P('M62 74 L78 74 L80 110 Q70 113 60 110Z', '#5a2a5a', 1.3)}${HL('M64 78 L64 106', .25, 1)}
<circle cx="71" cy="82" r="1.3" fill="${G}"/><circle cx="71" cy="90" r="1.3" fill="${G}"/><circle cx="71" cy="98" r="1.3" fill="${G}"/>
<path d="M70 82 Q74 86 78 84" stroke="${G}" stroke-width=".9" fill="none"/>
<!-- Mantel vorne (offen) -->
${P('M54 54 Q60 52 64 56 L62 112 Q58 132 54 152 Q44 154 38 150 Q42 104 54 54Z', 'url(#rbCoat)')}
${P('M80 54 Q86 52 90 56 Q100 100 104 148 Q96 154 86 152 Q82 132 80 112Z', 'url(#rbCoat)')}
<path d="M62 58 L60 112 Q56 132 52 151 M82 58 L84 112 Q88 132 90 150" stroke="${G}" stroke-width="1.6" fill="none"/>
${HL('M86 62 Q94 96 98 140', .3, 1.4)}${SH('M56 60 Q48 100 44 148 L52 150 Q54 110 60 62Z', .2)}
${rune(48, 136, .9, 0)}${rune2(96, 138, .9)}${rune(92, 118, .7, 20)}
<!-- Gürtel mit Tasche -->
${P('M60 108 H82 V114 H60Z', '#3a2418', 1.2)}${P('M64 112 H74 V122 Q69 124 64 122Z', '#5a3a24', 1.2)}<circle cx="69" cy="116" r="1.2" fill="${G}"/>
<!-- hinterer Arm mit Feder -->
<g class="rb-armL">
${P('M56 58 Q46 66 46 80 L52 82 Q52 70 60 64Z', 'url(#rbCoat)', 1.5)}
${P('M46 79 L52 81 L56 94 L50 96Z', 'url(#rbSk)', 1.3)}
${tatt(`${rune(49, 87, .55, -15, 1.6)}<path d="M47 82 L53 84" stroke="${V}" stroke-width="1.1"/>`)}
<path d="M44 78 L54 82" stroke="#d8d0c0" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="53" cy="97" rx="4.4" ry="4" fill="url(#rbSk)" stroke="${LN}" stroke-width="1.2"/>
<g class="rb-quill"><path d="M54 98 L44 72" stroke="#4a3a2a" stroke-width="1.1"/><path d="M45 74 Q38 82 42 92 Q46 84 49 80Z" fill="#f4f0ff" stroke="${LN}" stroke-width="1"/>${HL('M44 78 Q42 84 43 88', .5, .8, '#c8b8ff')}</g>
</g>
<!-- Hals + Kopf -->
${P('M65 44 L65 54 L75 54 L75 44Z', 'url(#rbSk)', 1.2)}
<path d="M58 54 Q70 60 82 54 L80 58 Q70 64 60 58Z" fill="#f4ecd8" stroke="${LN}" stroke-width="1.2"/>
${face(70, 34, {r:10.5, sid:'rbSk', eye:'#3a2a6a', brow:'#3a2a1a'})}
<!-- Bart -->
${P('M62 38 Q62 48 70 50 Q78 50 80 40 Q76 44 72 43 Q68 44 66 42Z', 'url(#rbHair)', 1.2)}
<path d="M71 41.6 Q74 41 77 41.8" stroke="#6a2a2a" stroke-width="1" fill="none"/>
<!-- Brille -->
<g fill="rgba(220,240,255,.25)" stroke="#3a2a1a" stroke-width="1"><circle cx="71.4" cy="33.6" r="3"/><circle cx="77.6" cy="33.6" r="3"/></g><path d="M74.4 33.4 H74.6 M68.4 33 L62 31" stroke="#3a2a1a" stroke-width="1"/>
<!-- Haar + Runen im Gesicht -->
${P('M60 32 Q58 20 70 20 Q82 20 81 30 Q76 25 70 26 Q64 26 62 34Z', 'url(#rbHair)', 1.3)}${P('M60 30 Q57 36 60 40 L62 34Z', 'url(#rbHair)', 1)}
${HL('M64 22 Q70 20 76 22', .35, 1.1)}
${tatt(`${rune2(66, 27, .4)}<path d="M63.6 37 L65 41" stroke="${V}" stroke-width=".9"/>`)}
<!-- schwebendes Buch -->
<g class="rb-book"><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="3.4s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>
  <g transform="translate(114 66) scale(1.32) translate(-114 -66)">
  <ellipse cx="114" cy="66" rx="26" ry="20" fill="url(#rbBookGlow)"/>
  ${P('M94 58 Q104 54 114 58 Q124 54 134 58 L134 84 Q124 80 114 84 Q104 80 94 84Z', 'url(#rbBook)', 1.6)}
  ${P('M96 57 Q105 52 113.5 56.5 L113.5 81 Q105 77 96 81Z', 'url(#rbPage)', 1.1)}${P('M114.5 56.5 Q123 52 132 57 L132 81 Q123 77 114.5 81Z', 'url(#rbPage)', 1.1)}
  <g class="rb-pages" stroke="#8a7a6a" stroke-width=".7" opacity=".7"><path d="M99 62 Q105 60 111 62 M99 66 Q105 64 111 66 M99 70 Q105 68 111 70 M117 62 Q123 60 129 62 M117 74 Q123 72 129 74"/></g>
  <g style="filter:drop-shadow(0 0 2px ${V})">${rune(105, 74, .8, 0, 1.4)}${rune2(123, 67, .9)}</g>
  <path class="rb-flip" d="M114.5 56.5 Q123 52 132 57 L132 81 Q123 77 114.5 81Z" fill="url(#rbPage)" stroke="${LN}" stroke-width=".9" opacity="0"/>
  <path d="M113.6 56 V82" stroke="${LN}" stroke-width="1.2"/>
  <path d="M100 84 L100 92 L103 89 L106 92 L106 84" fill="#a83a3a" stroke="${LN}" stroke-width=".9"/>
  ${HL('M96 59 Q104 55 112 58', .6, 1)}
  <g class="rb-motes" fill="${V}">${[[104, 50, 0], [118, 46, 1], [128, 52, 2]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.2"><animate attributeName="cy" values="${y + 6};${y - 10}" dur="3s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="3s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>
</g></g>
<!-- vorderer Arm, Hand unter dem Buch -->
<g class="rb-armR">
${P('M80 56 Q92 60 96 72 L90 76 Q86 66 78 64Z', 'url(#rbCoat)', 1.5)}${HL('M84 59 Q92 63 94 70', .3, 1.1)}
<path d="M88 74 L96 70" stroke="#d8d0c0" stroke-width="3.2" stroke-linecap="round"/>
${P('M90 75 L96 71 L106 82 L101 86Z', 'url(#rbSk)', 1.3)}
${tatt(`${rune(98, 78, .55, 50, 1.6)}<path d="M94 74 L104 84" stroke="${V}" stroke-width=".8" opacity=".7"/>`)}
<path d="M101 86 Q108 88 112 85 Q110 82 105 82Z" fill="url(#rbSk)" stroke="${LN}" stroke-width="1.2"/>
</g>
</g>`;
const art = svg(defs, body);
SPEC_ART.runebinder = art; try { SPEC_ART_BASE.runebinder = art; } catch(e){}
if(typeof IDLE === 'undefined') return;
/* Ruhe-Moment: Buch blättert, eine Rune steigt heraus und schreibt sich in die Luft, die Tätowierungen glühen */
IDLE.runebinder = function(h){
  const sp = AX.sp(h), svgE = sp && sp.querySelector('svg'); if(!svgE) return null;
  const flip = svgE.querySelector('.rb-flip'); if(flip){ flip.style.transformBox = 'view-box'; flip.style.transformOrigin = '114px 70px';
    flip.animate([{opacity:1, transform:'scaleX(1)'}, {opacity:1, transform:'scaleX(-1)', offset:.3}, {opacity:1, transform:'scaleX(1)', offset:.5}, {opacity:1, transform:'scaleX(-1)', offset:.8}, {opacity:0, transform:'scaleX(-1)'}], {duration:1100}); }
  svgE.querySelectorAll('.rb-tatt').forEach(g => g.animate([{filter:'none'}, {filter:'brightness(2) drop-shadow(0 0 4px #c08aff)', offset:.4}, {filter:'none'}], {duration:2200, delay:800}));
  const {dx, dy} = a2Pos(h, 114, 52);
  const el = AX.put(h, AXS.rune('#c08aff'), {cls:'ax-g', c:'#b47cff', dx, dy, z:27});
  el.querySelectorAll('path,circle').forEach(p => { p.setAttribute('pathLength', '100'); p.style.strokeDasharray = '100'; p.animate([{strokeDashoffset:100}, {strokeDashoffset:100, offset:.3}, {strokeDashoffset:0, offset:.75}, {strokeDashoffset:0}], {duration:2200, fill:'both'}); });
  AX.go(el, [{transform:'translate(0,10px) scale(.3)', opacity:0}, {transform:'translate(0,-8px) scale(.5)', opacity:1, offset:.3}, {transform:'translate(0,-22px) scale(.62)', opacity:1, offset:.8}, {transform:'translate(0,-30px) scale(.8)', opacity:0}], 2400);
  AX.sparks(h, ['#d8b8ff', '#fff'], 6, {dx, dy:dy - 18, dist:30, sz:3, shape:'glint', delay:1700, dur:600});
  return 'rune'; };
DEATH_STYLE.runebinder = 'rbclose';
DEATH_PROPS.rbclose = {b:`<ellipse cx="70" cy="166" rx="46" ry="6" fill="#000" opacity=".35"/><g transform="translate(72 162)" opacity="0"><ellipse rx="50" ry="9" fill="none" stroke="${V}" stroke-width="1.6"/><animate attributeName="opacity" values="0;.8;0" dur="2.4s" begin=".6s" fill="freeze"/></g>`,
  f:`<g opacity="0">${[[50, 150, 0], [90, 140, .8], [70, 128, 1.6]].map(([x, y, b]) => `<g transform="translate(${x} ${y})"><path d="M0 -4 V4 M0 -1 L3 -4" stroke="${V}" stroke-width="1.2" fill="none"><animateTransform attributeName="transform" type="translate" values="0 0;0 -26" dur="3s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.9;0" dur="3s" begin="${b}s" repeatCount="indefinite"/></path></g>`).join('')}<animate attributeName="opacity" values="0;1" dur=".1s" begin="1.2s" fill="freeze"/></g>`};
})();
