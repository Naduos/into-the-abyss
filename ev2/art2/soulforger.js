/* Soulforger: Schmiedin mit Lederschürze, bloßen Armen, Hammer über der Schulter, der Amboss schwebt als Geist */
(() => {
const {LN, lg, rg, P, HL, SH, face, skin, svg, shadow, spark} = A2;
const GC = '#7ae8ff', OR = '#ff9a3a';
const defs = skin('sfSk', '#f2c8a8', '#d89a78', '#b0705a') + lg('sfApron', [[0, '#9a6234'], [.5, '#7a4824'], [1, '#4a2a14']], 1, 1) +
  lg('sfTop', [[0, '#5a4a46'], [1, '#2a2220']], 0, 1) + lg('sfTrou', [[0, '#4a3a32'], [1, '#241a16']], 0, 1) + lg('sfHair', [[0, '#e86a2a'], [.5, '#c84a1a'], [1, '#7a2a0e']], 0, 1) +
  lg('sfIron', [[0, '#9aa4ae'], [.5, '#5e6670'], [1, '#2e343a']], 0, 1) + lg('sfWood', [[0, '#8a5a34'], [1, '#4a2e18']], 1, 0) +
  lg('sfGhost', [[0, '#e8ffff', .85], [.5, GC, .55], [1, '#2a8aa8', .2]], 0, 1) + rg('sfGhostGlow', [[0, GC, .45], [1, GC, 0]]) + rg('sfEmber', [[0, '#fff4c0'], [.4, '#ffb03a'], [1, '#c84a0a', 0]]);
const body = `${shadow(70, 44)}
<g class="sf-body">
<!-- Geister-Amboss -->
<g class="sf-anvil"><animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="3.8s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>
  <ellipse cx="120" cy="114" rx="26" ry="22" fill="url(#sfGhostGlow)"/>
  <g opacity=".9">
  <path d="M100 104 H134 Q144 104 146 98 L136 112 H128 V118 H124 L130 126 H108 L114 118 H110 V112 Q100 112 100 104Z" fill="url(#sfGhost)" stroke="#1a5a6a" stroke-width="1.5" stroke-linejoin="round"/>
  ${HL('M102 105 H132 Q140 104 143 100', .8, 1.2)}
  <path d="M108 126 Q104 134 110 140 Q112 132 116 130 Q114 138 120 144 Q122 134 126 130 Q128 138 132 140 Q134 132 130 126Z" fill="url(#sfGhost)" opacity=".7"><animate attributeName="opacity" values=".7;.35;.7" dur="2.2s" repeatCount="indefinite"/></path>
  <path d="M116 110 Q119 106 122 110 Q120 113 118 112" stroke="#fff" stroke-width="1" fill="none" opacity=".8"/>
  <g fill="${GC}">${[[108, 98, 0], [126, 96, .9], [138, 94, 1.7]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.3"><animate attributeName="cy" values="${y};${y - 14}" dur="2.6s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="2.6s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g></g>
</g>
<!-- Beine -->
${P('M58 112 L54 148 L66 148 L70 112Z', 'url(#sfTrou)', 1.4)}${P('M74 112 L80 148 L92 146 L84 112Z', 'url(#sfTrou)', 1.4)}
${P('M50 144 H67 Q69 144 69 148 V158 H48 V150 Q48 144 50 144Z', '#2e2018', 1.4)}${P('M78 143 H93 Q97 143 97 148 V157 H77 V147 Q77 143 78 143Z', '#2e2018', 1.4)}
<path d="M48 154 H69 M77 153 H97" stroke="#7a5a3a" stroke-width="2"/>${HL('M51 147 H66', .3, 1)}
<!-- hinterer Arm, Faust in der Hüfte -->
<g class="sf-armL">${P('M54 58 Q42 64 40 78 Q40 88 50 94 L54 89 Q47 84 48 78 Q50 68 58 64Z', 'url(#sfSk)')}
  ${HL('M50 62 Q44 68 44 76', .35, 1.2)}${SH('M42 80 Q44 88 50 92 L52 89 Q46 84 46 80Z', .2)}
  <ellipse cx="54" cy="92" rx="5.2" ry="4.6" fill="url(#sfSk)" stroke="${LN}" stroke-width="1.3"/>
  <path d="M41 74 L49 76" stroke="#3a2a20" stroke-width="2.6" stroke-linecap="round"/></g>
<!-- Oberkörper (ärmelloses Hemd) -->
${P('M54 56 Q68 50 84 56 Q88 76 84 96 L56 96 Q50 76 54 56Z', 'url(#sfTop)')}
<path d="M64 54 Q68 60 74 54" fill="url(#sfSk)" stroke="${LN}" stroke-width="1.1"/>
<!-- Lederschürze -->
<g class="sf-apron">${P('M58 62 Q70 60 82 62 L84 96 Q90 120 88 142 Q72 146 54 142 Q52 120 56 96Z', 'url(#sfApron)', 1.6)}
  ${SH('M58 64 L56 96 Q52 120 54 142 L60 142 Q58 118 62 96 L62 64Z', .22)}${HL('M80 66 L82 96 Q86 118 85 138', .3, 1.4)}
  <path d="M58 62 L52 54 M82 62 L86 54" stroke="#4a2a14" stroke-width="2.4"/>
  ${P('M62 104 H80 V118 Q71 121 62 118Z', '#6a3c1c', 1.2)}<path d="M62 108 H80" stroke="#c89a5a" stroke-width=".8" stroke-dasharray="2 1.5"/>
  <path d="M66 100 V120 M74 100 V114" stroke="#3a2010" stroke-width="1"/>
  <g transform="translate(77 98) rotate(14)"><rect x="-1.2" y="-2" width="2.4" height="14" rx="1" fill="#6a4a2a" stroke="${LN}" stroke-width=".8"/><rect x="-3.4" y="-5" width="6.8" height="4" rx="1" fill="url(#sfIron)" stroke="${LN}" stroke-width=".8"/></g>
  <circle cx="60" cy="66" r="1.4" fill="#c8a060"/><circle cx="80" cy="66" r="1.4" fill="#c8a060"/>
  <g opacity=".5" fill="#2a1408"><circle cx="70" cy="128" r="1.6"/><circle cx="64" cy="134" r="1"/><circle cx="78" cy="130" r="1.2"/></g></g>
<!-- Hammer über der Schulter -->
<g class="sf-hammer">
  <path d="M102 70 L42 28" stroke="${LN}" stroke-width="6" stroke-linecap="round"/><path d="M102 70 L42 28" stroke="url(#sfWood)" stroke-width="4" stroke-linecap="round"/>
  ${HL('M97 66 L46 31', .3, 1)}<path d="M92 63 L95 60 M89 60 L92 57" stroke="#3a2010" stroke-width="1.4"/>
  <g transform="translate(40 26) rotate(-55)">${P('M-14 -8 H12 Q15 -8 15 -5 V5 Q15 8 12 8 H-14 Q-17 8 -17 5 V-5 Q-17 -8 -14 -8Z', 'url(#sfIron)', 1.6)}
    ${P('M15 -6 H19 V6 H15Z', '#7a828c', 1.1)}${P('M-17 -6 H-21 V6 H-17Z', '#7a828c', 1.1)}${HL('M-13 -5.5 H11', .55, 1.2)}
    <path d="M-6 -8 V8 M4 -8 V8" stroke="#3a4048" stroke-width="1"/><path class="sf-glowline" d="M-12 2 H10" stroke="${OR}" stroke-width="1.4" opacity=".8" style="filter:drop-shadow(0 0 2px ${OR})"/></g>
</g>
<!-- Hals + Kopf -->
${P('M62 44 L62 55 L72 55 L72 44Z', 'url(#sfSk)', 1.2)}
${face(68, 34, {r:10.5, sid:'sfSk', eye:'#2a4a6a', brow:'#7a2a0e', browTilt:1.5, mouth:'<path d="M71 40.8 Q74 42.6 77 40.6" stroke="#7a2a2a" stroke-width="1.2" fill="none" stroke-linecap="round"/>'})}
<g fill="#b8704a" opacity=".55"><circle cx="72" cy="37" r=".55"/><circle cx="74" cy="38" r=".55"/><circle cx="76" cy="36.8" r=".55"/><circle cx="66" cy="37.6" r=".5"/></g>
<path d="M58 40 Q60 44 62 44" stroke="#3a2a2a" stroke-width="1.6" fill="none" opacity=".5"/>
<!-- Haar: hochgebunden, Strähnen -->
${P('M57 34 Q54 20 68 18 Q82 18 80 30 Q76 24 70 25 Q62 26 60 36Z', 'url(#sfHair)', 1.4)}
${P('M58 24 Q48 18 46 26 Q50 24 54 30Z', 'url(#sfHair)', 1.2)}${P('M60 20 Q56 8 64 6 Q62 12 66 18Z', 'url(#sfHair)', 1.2)}
<path d="M60 22 Q66 20 70 21" stroke="#3a2a20" stroke-width="2.2"/>${HL('M64 20 Q70 18.5 76 21', .45, 1.1)}
<!-- vorderer Arm hält den Hammer -->
<g class="sf-armR">${P('M82 56 Q94 60 96 72 Q96 78 90 76 Q90 70 86 66 L82 64Z', 'url(#sfSk)')}
  ${P('M90 76 Q96 74 96 68 Q94 60 88 56 L84 60 Q90 64 90 70Z', 'url(#sfSk)', 1.4)}
  ${HL('M86 58 Q93 62 94 70', .4, 1.2)}<path d="M85 58 Q89 56 92 60" stroke="#5a3a2a" stroke-width="1" fill="none" opacity=".5"/>
  <ellipse cx="88" cy="58" rx="5" ry="4.4" fill="url(#sfSk)" stroke="${LN}" stroke-width="1.3"/><path d="M85 56 Q88 54 91 56.5" stroke="${LN}" stroke-width=".9" fill="none"/>
  <path d="M92 70 L98 68" stroke="#3a2a20" stroke-width="2.6" stroke-linecap="round"/></g>
<!-- Glut an der Schürze -->
<g fill="url(#sfEmber)">${[[86, 124, 0], [56, 118, 1.4]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="2.2"><animate attributeName="cy" values="${y};${y - 22}" dur="2.8s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="2.8s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>
</g>`;
const art = svg(defs, body);
SPEC_ART.soulforger = art; try { SPEC_ART_BASE.soulforger = art; } catch(e){}
if(typeof IDLE === 'undefined') return;
/* Ruhe-Moment: holt mit dem Hammer aus und schlägt auf den Geister-Amboss, Funken in Orange und Türkis */
IDLE.soulforger = function(h){
  const hm = a2Part(h, '.sf-hammer', 88, 58), arm = a2Part(h, '.sf-armR', 82, 58), an = a2Part(h, '.sf-anvil', 120, 110), D = 1700;
  const kf = [{transform:'rotate(0deg)'}, {transform:'rotate(-26deg)', offset:.35, easing:'ease-out'}, {transform:'rotate(-30deg)', offset:.5, easing:'cubic-bezier(.75,0,1,.7)'}, {transform:'rotate(98deg) translate(4px,-6px)', offset:.66}, {transform:'rotate(94deg) translate(4px,-6px)', offset:.78}, {transform:'rotate(0deg)'}];
  if(hm) hm.animate(kf, {duration:D, easing:'ease-in-out'});
  if(arm) arm.animate([{transform:'rotate(0)'}, {transform:'rotate(-14deg)', offset:.5}, {transform:'rotate(34deg)', offset:.66}, {transform:'rotate(30deg)', offset:.78}, {transform:'rotate(0)'}], {duration:D});
  setTimeout(() => { if(!h.el || h.dead) return; const {dx, dy} = a2Pos(h, 122, 104);
    AX.burst(h, '#ffb03a', 46, {dx, dy, core:'#fff4c0'}); AX.ring(h, '#7ae8ff', 50, {dx, dy, dur:420});
    AX.sparks(h, ['#ffb03a', '#ffd08a', '#7ae8ff', '#fff'], 12, {dx, dy, dir:-Math.PI / 2, spread:2.6, dist:40, sz:3, grav:36, dur:620});
    if(an) an.animate([{transform:'translateY(0)'}, {transform:'translateY(4px) scaleY(.94)', offset:.3}, {transform:'translateY(0)'}], {duration:300}); }, Math.round(D * .66));
  return 'anvil'; };
DEATH_STYLE.soulforger = 'sffall';
DEATH_PROPS.sffall = {b:`<ellipse cx="70" cy="166" rx="48" ry="6" fill="#000" opacity=".35"/>`, f:`<g opacity="0"><circle cx="112" cy="156" r="2" fill="#ffb03a"><animate attributeName="opacity" values=".9;.2;.9" dur="1.8s" repeatCount="indefinite"/></circle><animate attributeName="opacity" values="0;1" dur=".1s" begin="1.1s" fill="freeze"/></g>`};
})();
