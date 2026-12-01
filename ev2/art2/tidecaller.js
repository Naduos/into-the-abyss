/* Tidecaller: Wasser tropft vom Gewand, der Saum löst sich in Wellen auf */
(() => {
const {LN, lg, rg, P, HL, SH, face, skin, svg, shadow, spark} = A2;
const W = '#8ae8ff';
const defs = lg('tdSk', [[0, '#8ad8c8'], [.6, '#4aa898'], [1, '#2a6a62']], 1, 1) + lg('tdRobe', [[0, '#2a8a9a'], [.5, '#1a5a6a'], [1, '#0c2a36']], 1, 1) +
  lg('tdRobeIn', [[0, '#0e3a48'], [1, '#062028']], 0, 1) + lg('tdWave', [[0, '#8ae8ff', .95], [.5, '#3ab8d8', .8], [1, '#1a6a8a', .2]], 0, 1) +
  lg('tdCrest', [[0, '#ff6a4a'], [1, '#a81a1a']], 0, 1) + lg('tdGold', [[0, '#f0d080'], [1, '#a87a2a']], 0, 1) + rg('tdOrb', [[0, '#fff'], [.4, '#8ae8ff'], [1, '#1a6a8a']], .4, .35, .6) + rg('tdGlow', [[0, W, .45], [1, W, 0]]);
const drop = (x, y, d, b) => `<path d="M${x} ${y} q1.6 2.6 0 4 q-1.6 -1.4 0 -4Z" fill="${W}" stroke="#1a5a6a" stroke-width=".5"><animateTransform attributeName="transform" type="translate" values="0 0;0 ${d}" dur="1.6s" begin="${b}s" repeatCount="indefinite" calcMode="spline" keySplines=".6 0 1 1"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="1.6s" begin="${b}s" repeatCount="indefinite"/></path>`;
const wave = (y, amp, ph, op, dur) => `<path d="M14 ${y} q8 ${-amp} 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V${y + 10} H14Z" fill="url(#tdWave)" opacity="${op}"><animateTransform attributeName="transform" type="translate" values="${ph} 0;${ph - 32} 0" dur="${dur}s" repeatCount="indefinite"/></path>`;
const body = `${shadow(70, 48)}
<defs><clipPath id="tdHem"><ellipse cx="70" cy="140" rx="46" ry="20"/></clipPath></defs>
<g class="td-body">
<!-- Robe hinten -->
${P('M54 56 Q36 100 28 138 L112 138 Q104 100 88 56Z', 'url(#tdRobeIn)', 1.5)}
<!-- Robe vorne -->
<g class="td-robe">${P('M52 56 Q66 50 90 56 Q100 96 110 136 Q70 142 30 136 Q40 96 52 56Z', 'url(#tdRobe)')}
  ${SH('M54 60 Q44 98 36 134 L46 136 Q52 98 60 62Z', .25)}${HL('M86 62 Q96 98 104 130', .3, 1.4)}
  <path d="M70 60 Q68 96 70 136" stroke="#0a2a34" stroke-width="1.4" fill="none"/>
  <path d="M60 62 Q56 96 52 134 M80 62 Q86 96 90 134" stroke="${W}" stroke-width="1" fill="none" opacity=".35"/>
  <!-- Wellenmuster -->
  <g fill="none" stroke="${W}" stroke-width="1.3" opacity=".7"><path d="M44 112 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0"/><path d="M48 100 q5 -4 10 0 t10 0 t10 0 t10 0 t10 0" opacity=".6"/></g>
  <!-- Gürtel mit Muscheln -->
  ${P('M50 92 Q70 98 92 92 L93 99 Q70 105 49 99Z', 'url(#tdGold)', 1.3)}
  <g transform="translate(71 98)">${P('M-5 3 Q-6 -4 0 -6 Q6 -4 5 3Z', '#f4d8c8', 1)}<path d="M-3 2 L-2 -4 M0 2 V-5 M3 2 L2 -4" stroke="#c89a8a" stroke-width=".7"/></g>
  ${A2.chain([[52, 99], [56, 108], [58, 116]], 1.5, '#f0d080', '#a87a2a')}<circle cx="58.5" cy="119" r="2" fill="url(#tdOrb)" stroke="${LN}" stroke-width=".8"/>
</g>
<!-- Saum löst sich in Wellen auf -->
<g clip-path="url(#tdHem)" class="td-hem">${wave(132, 6, 0, .95, 2.6)}${wave(138, 5, -16, .75, 3.4)}${wave(146, 4, -8, .5, 4.2)}</g>
<path d="M30 156 q10 -4 20 0 t20 0 t20 0 t20 0" stroke="${W}" stroke-width="1.2" fill="none" opacity=".5"><animate attributeName="opacity" values=".5;.15;.5" dur="2.4s" repeatCount="indefinite"/></path>
<ellipse cx="70" cy="158" rx="46" ry="5" fill="${W}" opacity=".18"/>
<!-- hinterer Arm -->
<g class="td-armL">${P('M54 60 Q40 70 36 90 Q36 100 42 104 L48 100 Q44 90 48 80 Q52 70 60 66Z', 'url(#tdRobe)', 1.5)}
  ${P('M36 96 Q34 106 40 110 L48 104 Q42 100 42 96Z', 'url(#tdRobeIn)', 1.2)}
  <path d="M40 104 q-2 4 -4 6 M46 106 q0 4 -2 7" stroke="${W}" stroke-width="1.2" fill="none" opacity=".7"/>
  <ellipse cx="44" cy="106" rx="4" ry="3.6" fill="url(#tdSk)" stroke="${LN}" stroke-width="1.1"/>${drop(38, 110, 46, 0)}${drop(44, 112, 44, .8)}</g>
<!-- Kopf: Tentakelbart, roter Kamm -->
${P('M64 46 L64 56 L76 56 L76 46Z', 'url(#tdSk)', 1.2)}
${face(70, 36, {r:10.5, sid:'tdSk', glow:'#c8ffe8', brow:'#1a4a42', mouth:''})}
<g class="td-beard"><animateTransform attributeName="transform" type="skewX" values="0;3;0;-3;0" dur="3.2s" repeatCount="indefinite"/>
  ${[[66, 42, 62, 54], [70, 44, 69, 58], [74, 44, 77, 57], [78, 42, 82, 52]].map(([x1, y1, x2, y2], i) => `<path d="M${x1} ${y1} Q${(x1 + x2) / 2 + (i % 2 ? 3 : -3)} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="${LN}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M${x1} ${y1} Q${(x1 + x2) / 2 + (i % 2 ? 3 : -3)} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="url(#tdSk)" stroke-width="2.2" fill="none" stroke-linecap="round"/>`).join('')}</g>
<!-- Kapuze + Kamm -->
${P('M57 34 Q56 20 70 18 Q86 18 84 32 Q78 26 70 26 Q62 27 60 38Z', 'url(#tdRobe)', 1.4)}
${P('M60 22 L62 10 L66 20 L70 6 L73 19 L78 9 L79 21 L84 14 L82 26 Q72 18 60 22Z', 'url(#tdCrest)', 1.2)}${HL('M64 18 L66 12 M72 16 L72 10', .5, .9)}
${drop(84, 34, 30, .4)}
<!-- vorderer Arm mit Dreizack -->
<g class="td-armR">${P('M86 58 Q100 64 104 78 L98 82 Q94 72 84 66Z', 'url(#tdRobe)', 1.4)}
  ${P('M98 80 Q104 86 110 84 L106 78Z', 'url(#tdRobeIn)', 1.1)}${drop(104, 86, 64, 1.1)}
  <g class="td-trident"><path d="M112 22 L112 158" stroke="${LN}" stroke-width="4.6" stroke-linecap="round"/><path d="M112 22 L112 158" stroke="#c8a050" stroke-width="2.6" stroke-linecap="round"/>
    ${P('M104 28 Q104 16 106 10 L108 22 Q110 24 112 24 Q114 24 116 22 L118 10 Q120 16 120 28 Q116 32 112 32 Q108 32 104 28Z', 'url(#tdGold)', 1.2)}${P('M110 22 L112 4 L114 22Z', 'url(#tdGold)', 1)}
    <circle cx="112" cy="36" r="4.4" fill="url(#tdOrb)" stroke="${LN}" stroke-width="1.1"/><circle cx="112" cy="36" r="10" fill="url(#tdGlow)"><animate attributeName="r" values="8;11;8" dur="2.4s" repeatCount="indefinite"/></circle>
    ${HL('M113 44 L113 150', .35, .9)}</g>
  <ellipse cx="108" cy="82" rx="4.2" ry="4" fill="url(#tdSk)" stroke="${LN}" stroke-width="1.1"/><path d="M105 80 Q108 78 112 81" stroke="${LN}" stroke-width=".9" fill="none"/></g>
${drop(58, 60, 74, .2)}${drop(92, 70, 66, 1.3)}${drop(48, 92, 46, .6)}
</g>`;
const art = svg(defs, body);
SPEC_ART.tidecaller = art; try { SPEC_ART_BASE.tidecaller = art; } catch(e){}
if(typeof IDLE === 'undefined') return;
/* Ruhe-Moment: stößt den Dreizack auf, eine Welle läuft um seinen Saum, Tropfen spritzen */
IDLE.tidecaller = function(h){
  const arm = a2Part(h, '.td-armR', 86, 60), D = 1700;
  if(arm) arm.animate([{transform:'translateY(0)'}, {transform:'translateY(-10px)', offset:.4, easing:'ease-out'}, {transform:'translateY(-10px)', offset:.55, easing:'cubic-bezier(.75,0,1,.7)'}, {transform:'translateY(2px)', offset:.66}, {transform:'translateY(0)'}], {duration:D});
  setTimeout(() => { if(!h.el || h.dead) return; const p = a2Pos(h, 112, 158);
    AX.ring(h, '#8ae8ff', 120, {at:'feet', dx:p.dx - 30, flat:true, dur:900, s:2.2}); AX.ring(h, '#3ab8d8', 80, {at:'feet', dx:p.dx - 30, flat:true, delay:120, dur:800, s:2});
    AX.sparks(h, ['#8ae8ff', '#c8f4ff', '#3ab8d8'], 12, {at:'feet', dx:p.dx - 20, dy:-4, dir:-Math.PI / 2, spread:2.4, dist:50, sz:4, shape:'drop', grav:50, dur:800}); }, Math.round(D * .66));
  return null; };
DEATH_STYLE.tidecaller = 'tdwash';
DEATH_PROPS.tdwash = {b:`<ellipse cx="70" cy="162" rx="56" ry="9" fill="#1a6a8a" opacity=".7"><animate attributeName="rx" values="20;56" dur="1.6s" fill="freeze"/></ellipse><ellipse cx="70" cy="162" rx="20" ry="4" fill="none" stroke="#8ae8ff" stroke-width="1.4"><animate attributeName="rx" values="6;50" dur="2.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="2.6s" repeatCount="indefinite"/></ellipse>`,
  f:`<g opacity="0"><g transform="translate(96 160) rotate(-82)"><path d="M0 0 L-60 0" stroke="#a87a2a" stroke-width="2.6"/><path d="M-60 -6 L-68 0 L-60 6 M-60 0 L-70 0" stroke="#a87a2a" stroke-width="2" fill="none"/></g><animate attributeName="opacity" values="0;1" dur=".1s" begin="1.2s" fill="freeze"/></g>`};
})();
