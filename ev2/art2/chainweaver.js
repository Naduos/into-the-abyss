/* Chainweaver: keine Robe – eng gewickelte Ketten um Arme und Oberkörper, Kugeln an echten Kettengliedern */
(() => {
const {LN, lg, rg, P, HL, SH, chain, band, wrap, face, skin, svg, shadow, spark} = A2;
const C1 = '#c8d6da', C2 = '#5f7276', T = '#5ff0e0', PK = '#ff6ad0';
const defs = skin('cwSk', '#f2d2bc', '#ddae94', '#b98670') +
  lg('cwSuit', [[0, '#3a4a50'], [.5, '#243238'], [1, '#141c20']], 1, 1) + lg('cwSuit2', [[0, '#2e3c42'], [1, '#121a1e']], 0, 1) +
  lg('cwLeath', [[0, '#6a4a36'], [1, '#3a261a']], 0, 1) + lg('cwHair', [[0, '#2a5a5a'], [.5, '#163638'], [1, '#0c1e20']], 0, 1) +
  rg('cwOrbT', [[0, '#ffffff'], [.35, '#a8fff4'], [.8, '#2ac8b8'], [1, '#0a5a54']], .4, .35, .6) + rg('cwOrbP', [[0, '#ffffff'], [.35, '#ffc0ee'], [.8, '#d83aa8'], [1, '#5a0a48']], .4, .35, .6) +
  rg('cwGlow', [[0, T, .5], [1, T, 0]]) + rg('cwGlowP', [[0, PK, .5], [1, PK, 0]]);
const orb = (x, y, f, g, cls) => `<g class="${cls}"><circle cx="${x}" cy="${y}" r="11" fill="url(#${g})"/><circle cx="${x}" cy="${y}" r="6.2" fill="url(#${f})" stroke="${LN}" stroke-width="1.4"/><path d="M${x - 3} ${y - 3.2} Q${x} ${y - 5} ${x + 2.6} ${y - 3}" stroke="#fff" stroke-width="1.2" fill="none" opacity=".85"/><circle cx="${x + 2}" cy="${y + 2.4}" r="1" fill="#fff" opacity=".5"/>
  <path d="M${x - 4} ${y - 6.5} L${x} ${y - 8.5} L${x + 4} ${y - 6.5}" fill="#8a9aa0" stroke="${LN}" stroke-width="1"/></g>`;
const body = `${shadow(72, 40)}
<g class="cw-body">
<!-- Pferdeschwanz hinten -->
<path class="cw-tail" d="M66 30 Q50 34 46 50 Q44 62 50 72 Q52 60 56 52 Q60 42 70 38Z" fill="url(#cwHair)" stroke="${LN}" stroke-width="1.5"><animateTransform attributeName="transform" type="rotate" values="0 66 32;-4 66 32;0 66 32;3 66 32;0 66 32" dur="4s" repeatCount="indefinite"/></path>
<!-- hinteres Bein -->
${P('M62 102 L56 132 L54 150 L64 150 L68 132 L72 106Z', 'url(#cwSuit2)')}
${P('M52 136 L66 136 L67 152 Q67 158 61 158 L48 158 Q46 154 50 152Z', 'url(#cwLeath)')}${HL('M54 140 L64 140 M54 145 L64 145', .35, 1)}
<!-- vorderes Bein -->
${P('M78 104 L86 132 L90 150 L100 148 L94 128 L88 102Z', 'url(#cwSuit)')}
${P('M86 134 L98 132 L101 150 Q102 157 96 157 L84 157 Q82 153 86 150Z', 'url(#cwLeath)')}${HL('M88 138 L98 136 M89 143 L99 141', .35, 1)}
${HL('M84 110 L91 132', .25, 1.2)}
<!-- Kette um das vordere Bein -->
${chain([[80, 116], [92, 120]], 2.2, C1, C2)}
<!-- hinterer Arm -->
<g class="cw-armL">
${P('M60 60 Q50 66 48 80 Q46 92 44 100 L50 102 Q54 92 56 82 Q58 72 64 66Z', 'url(#cwSk)')}
${wrap(58, 64, 50, 80, 11, 3, 1.9, C1, C2, 3)}${wrap(49, 84, 46, 98, 9, 3, 1.8, C1, C2, 3)}
<ellipse cx="46" cy="103" rx="5" ry="4.4" fill="url(#cwSk)" stroke="${LN}" stroke-width="1.3"/>
<g class="cw-danglL">${chain([[45, 106], [43, 112], [41, 118], [40, 123]], 2.3, C1, C2, T)}
${orb(40, 129, 'cwOrbT', 'cwGlow', 'cw-orbT')}<animateTransform attributeName="transform" type="rotate" values="0 45 104;-4 45 104;0 45 104;5 45 104;0 45 104" dur="3.6s" repeatCount="indefinite"/></g>
</g>
<!-- Oberkörper -->
${P('M58 58 Q72 52 88 58 Q92 76 86 92 Q84 100 88 106 L58 106 Q62 98 60 90 Q54 74 58 58Z', 'url(#cwSuit)')}
${SH('M60 60 Q56 76 62 92 Q62 100 58 106 L66 106 Q66 96 64 88 Q60 74 64 60Z', .25)}
${HL('M82 62 Q88 76 84 92', .3, 1.4)}
<path d="M70 58 L74 66 L78 58" fill="url(#cwSk)" stroke="${LN}" stroke-width="1.2"/>
<!-- Ketten eng um den Oberkörper -->
<g class="cw-torsochain">${band([[59, 66], [72, 70], [87, 66]], 2.2, C1, C2)}${band([[61, 84], [73, 87], [86, 83]], 2.2, C1, C2)}${band([[60, 60], [70, 72], [80, 84], [87, 94]], 2.3, C1, C2)}${band([[87, 60], [77, 72], [68, 84], [60, 94]], 2.3, C1, C2)}</g>
<!-- Gürtel -->
${P('M57 96 Q73 100 89 96 L89 104 Q73 108 57 104Z', 'url(#cwLeath)', 1.4)}
<rect x="69" y="96.5" width="9" height="8" rx="1.6" fill="#b8c4c8" stroke="${LN}" stroke-width="1.2"/><rect x="71.6" y="99" width="3.8" height="3" rx=".6" fill="${T}"/>
${chain([[58, 104], [64, 112], [70, 114]], 2, C1, C2)}
<!-- Hals + Kopf -->
${P('M68 46 L69 56 L77 56 L78 46Z', 'url(#cwSk)', 1.3)}
${face(74, 38, {r:10.5, sid:'cwSk', eye:'#0e5a54', brow:'#163638', browTilt:1})}
<!-- Haar -->
${P('M63 36 Q62 24 74 23 Q86 23 86 34 Q82 28 76 29 Q70 30 66 37Z', 'url(#cwHair)', 1.4)}
${P('M64 34 Q60 40 63 46 Q64 40 67 36Z', 'url(#cwHair)', 1.1)}
${HL('M68 25.5 Q75 24 81 26.5', .45, 1.2)}
<!-- Stirnband aus Kettengliedern -->
${chain([[63, 31], [70, 28.5], [78, 28], [85, 30]], 1.5, C1, C2, T)}
<circle cx="86.5" cy="30.8" r="1.6" fill="${T}" style="filter:drop-shadow(0 0 1.5px ${T})"/>
<!-- Nackenkette -->
${chain([[64, 54], [72, 57.5], [82, 54]], 1.7, C1, C2)}
<!-- vorderer Arm -->
<g class="cw-armR">
${P('M84 58 Q96 62 100 74 Q104 84 108 94 L103 97 Q98 88 94 80 Q88 70 82 66Z', 'url(#cwSk)')}
${HL('M90 62 Q98 68 101 76', .4, 1.1)}
${wrap(88, 62, 99, 77, 11, 3, 1.9, C1, C2, -3)}${wrap(100, 80, 106, 94, 9, 3, 1.8, C1, C2, -3)}
<ellipse cx="107" cy="98" rx="5" ry="4.4" fill="url(#cwSk)" stroke="${LN}" stroke-width="1.3"/>
<path d="M104 96 Q107 93 110 96" stroke="${LN}" stroke-width="1" fill="none"/>
<g class="cw-danglR">${chain([[108, 101], [111, 107], [113, 113], [114, 118]], 2.3, C1, C2, PK)}
${orb(114, 124, 'cwOrbP', 'cwGlowP', 'cw-orbP')}<animateTransform attributeName="transform" type="rotate" values="0 108 100;5 108 100;0 108 100;-4 108 100;0 108 100" dur="3.2s" repeatCount="indefinite"/></g>
</g>
<!-- Glanz auf den Ketten -->
<g class="cw-glint" opacity="0">${spark(80, 70, 3, '#fff')}${spark(54, 72, 2.4, '#fff')}${spark(102, 82, 2.4, '#fff')}<animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.8;.86;.92;1" dur="6s" repeatCount="indefinite"/></g>
</g>`;
const art = svg(defs, body);
SPEC_ART.chainweaver = art; try { SPEC_ART_BASE.chainweaver = art; } catch(e){}
if(typeof IDLE === 'undefined') return;
/* Ruhe-Moment: hebt den Arm und wirbelt die pinke Kugel an der Kette wie ein Lasso über dem Kopf */
IDLE.chainweaver = function(h){
  const arm = a2Part(h, '.cw-armR', 88, 60), dg = a2Part(h, '.cw-danglR', 108, 100), D = 2200;
  if(arm) arm.animate([{transform:'rotate(0)'}, {transform:'rotate(-128deg)', offset:.18, easing:'ease-out'}, {transform:'rotate(-128deg)', offset:.82}, {transform:'rotate(0)'}], {duration:D, easing:'ease-in-out'});
  if(dg) dg.animate([{opacity:1}, {opacity:0, offset:.12}, {opacity:0, offset:.86}, {opacity:1}], {duration:D});
  const {dx, dy} = a2Pos(h, 72, 22), links = A2.chain([[0, 0], [26, 0]], 2.4, '#c8d6da', '#5f7276', '#ff6ad0');
  const lasso = `<svg viewBox="-34 -34 68 68" width="74" height="74" style="overflow:visible"><g>${[0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a})">${A2.chain([[0, -24], [12, -21], [21, -12]], 2.2, '#c8d6da', '#5f7276', '#ff6ad0')}</g>`).join('')}<circle cx="24" cy="0" r="6" fill="#ff6ad0" stroke="#15111b" stroke-width="1.4" style="filter:drop-shadow(0 0 4px #ff6ad0)"/><circle cx="22" cy="-2" r="1.6" fill="#fff"/></g></svg>`;
  AX.icon(h, lasso, [{transform:'scaleY(.32) rotate(0deg) scale(.2)', opacity:0}, {transform:'scaleY(.32) rotate(300deg) scale(1)', opacity:1, offset:.22}, {transform:'scaleY(.32) rotate(1500deg) scale(1)', opacity:1, offset:.78}, {transform:'scaleY(.32) rotate(1800deg) scale(.2)', opacity:0}], D - 300, {dx, dy, delay:250, z:27, ease:'linear'});
  setTimeout(() => { if(h.el) AX.sparks(h, ['#ff6ad0', '#fff', '#5ff0e0'], 7, {dx, dy, dist:40, sz:3, shape:'glint', dur:600}); }, D * .7);
  return 'chain'; };
DEATH_STYLE.chainweaver = 'cwfall';
DEATH_PROPS.cwfall = {b:`<ellipse cx="72" cy="166" rx="46" ry="6" fill="#000" opacity=".35"/>`, f:`<g opacity="0">${A2.chain([[40, 160], [52, 162], [64, 160], [76, 163], [88, 160]], 2, '#c8d6da', '#5f7276')}<animate attributeName="opacity" values="0;0;1" keyTimes="0;.6;1" dur="1.4s" fill="freeze"/></g>`};
})();
