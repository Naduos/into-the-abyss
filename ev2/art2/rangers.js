/* Ranger: Deadeye kniet und zielt, Stormweaver steht breit mit wehendem Mantel, Rift schwebt halb in einem Portal */
(() => {
const {LN, lg, rg, P, HL, SH, face, skin, svg, shadow, spark} = A2;
const quiver = (x, y, r, fl) => `<g transform="translate(${x} ${y}) rotate(${r})">${P('M-5 -16 H5 L6 18 H-6Z', 'url(#rgLeath)', 1.4)}<path d="M-5 -8 H5 M-5 8 H6" stroke="#2a1a0e" stroke-width="1"/>${[-3, 0, 3].map((dx, i) => `<path d="M${dx} -16 L${dx + (i - 1) * 2} -26" stroke="#d8d0c0" stroke-width="1.2"/><path d="M${dx + (i - 1) * 2 - 2} -27 L${dx + (i - 1) * 2} -23 L${dx + (i - 1) * 2 + 2} -27 L${dx + (i - 1) * 2} -30Z" fill="${fl}" stroke="${LN}" stroke-width=".7"/>`).join('')}</g>`;
const bowV = (x, y0, y1, c, bulge = 14, cls = '') => `<g class="${cls}"><path d="M${x} ${y0} Q${x + bulge} ${(y0 + y1) / 2} ${x} ${y1}" fill="none" stroke="${LN}" stroke-width="5.4" stroke-linecap="round"/><path d="M${x} ${y0} Q${x + bulge} ${(y0 + y1) / 2} ${x} ${y1}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/>${HL(`M${x + 2} ${y0 + 8} Q${x + bulge - 3} ${(y0 + y1) / 2} ${x + 3} ${y1 - 10}`, .35, 1)}<rect x="${x + bulge / 2 - 2.6}" y="${(y0 + y1) / 2 - 6}" width="5.2" height="12" rx="1.6" fill="#5a3a24" stroke="${LN}" stroke-width="1"/></g>`;
const defsCommon = lg('rgLeath', [[0, '#6a4a30'], [1, '#3a2414']], 0, 1);
/* ---------- Deadeye ---------- */
{
const S = 'deSk', defs = defsCommon + skin(S, '#f2d0b6', '#dcaa8c', '#b8826a') + lg('deTunic', [[0, '#3a3a44'], [.5, '#24242a'], [1, '#121216']], 1, 1) + lg('deCape', [[0, '#26262e'], [1, '#0a0a0e']], 0, 1) +
  lg('dePant', [[0, '#2a2a30'], [1, '#121216']], 0, 1) + lg('deHair', [[0, '#7a5230'], [.5, '#5a3a1e'], [1, '#2e1c0c']], 0, 1) + rg('deEye', [[0, '#fff'], [.3, '#ff5a5a'], [1, '#a00a0a']]);
const body = `${shadow(64, 44)}
<g class="de-body">
<!-- Umhang -->
${P('M50 66 Q36 96 26 132 Q30 146 44 150 Q46 120 58 92Z', 'url(#deCape)', 1.5)}${HL('M44 80 Q36 104 30 130', .2, 1.2)}
${quiver(44, 80, -24, '#c0392b')}
<!-- hinteres Bein: kniet -->
${P('M52 102 Q44 120 44 140 L56 144 Q58 124 64 108Z', 'url(#dePant)', 1.5)}
${P('M44 138 Q34 146 18 148 L16 156 Q34 158 52 152 L56 144Z', 'url(#dePant)', 1.4)}
${P('M14 148 Q10 150 10 156 L26 158 L26 150Z', '#2a1a10', 1.3)}<ellipse cx="50" cy="146" rx="6" ry="5" fill="#2a2a30" stroke="${LN}" stroke-width="1.2"/>
<!-- vorderes Bein: aufgestellt -->
${P('M62 104 Q74 98 86 106 L88 116 Q76 112 64 116Z', 'url(#dePant)', 1.5)}
${P('M80 108 L90 112 L92 146 L82 146Z', 'url(#dePant)', 1.4)}${P('M80 142 H94 Q100 142 100 150 V156 H78 V148Z', '#2a1a10', 1.4)}
${HL('M82 114 L84 140', .25, 1.1)}<path d="M80 148 H99" stroke="#c9a24a" stroke-width="1.3"/>
<!-- Oberkörper -->
${P('M50 66 Q60 60 72 64 Q76 84 72 104 L52 104 Q46 84 50 66Z', 'url(#deTunic)')}
${SH('M52 68 Q48 86 54 104 L58 104 Q54 86 56 70Z', .25)}<path d="M50 96 Q62 100 74 96 L74 102 Q62 106 50 102Z" fill="#4a3424" stroke="${LN}" stroke-width="1.2"/>
<rect x="59" y="96" width="6" height="7" rx="1.2" fill="#c9a24a" stroke="${LN}" stroke-width="1"/>
<path d="M54 68 L70 92" stroke="#4a3424" stroke-width="3"/>${HL('M66 68 Q72 82 70 96', .25, 1.2)}
<!-- Kopf -->
${P('M57 52 L57 62 L65 62 L65 52Z', `url(#${S})`, 1.2)}
${face(62, 46, {r:9.5, sid:S, eye:'#3a2410', brow:'#3a2410', browTilt:2, mouth:'<path d="M65 52.4 Q68 53 70 52" stroke="#6a2a2a" stroke-width="1.1" fill="none"/>'})}
<g class="de-eye"><circle cx="67.5" cy="45.8" r="3.6" fill="#1a1a1e" stroke="#c9a24a" stroke-width="1.2"/><circle cx="67.5" cy="45.8" r="2.2" fill="url(#deEye)" style="filter:drop-shadow(0 0 2px #ff2020)"><animate attributeName="r" values="2.2;1.6;2.2" dur="2.4s" repeatCount="indefinite"/></circle><path d="M64 44 L54 41" stroke="#1a1a1e" stroke-width="1.1"/></g>
${P('M52 44 Q50 32 62 31 Q72 31 72 40 Q68 36 62 37 Q56 38 55 47Z', 'url(#deHair)', 1.4)}
${P('M53 40 Q46 44 44 56 Q42 66 46 72 Q48 60 52 54 Q54 48 56 44Z', 'url(#deHair)', 1.3)}${HL('M57 33 Q63 31 68 33', .4, 1.1)}
<!-- Zugarm: zieht die Sehne bis zur Wange -->
<g class="de-draw">${P('M54 68 Q42 64 46 58 Q52 54 66 54 L66 60 Q54 60 52 62 Q56 66 58 68Z', 'url(#deTunic)', 1.4)}
  <ellipse cx="67" cy="57" rx="3.6" ry="3.4" fill="url(#${S})" stroke="${LN}" stroke-width="1.2"/></g>
<!-- Bogen, Sehne, Pfeil -->
<g class="de-bow">
${bowV(104, 26, 102, '#1a1a1e', 16)}
<path class="de-string" d="M104 27 L67 57 L104 101" fill="none" stroke="#e8e0d0" stroke-width=".9"/>
<g class="de-arrow"><path d="M64 57.5 L126 59" stroke="#d8c8a8" stroke-width="1.6"/><path d="M126 56 L134 59.2 L126 62Z" fill="#c8ccd6" stroke="${LN}" stroke-width=".9"/><path d="M64 55 L70 57.6 L64 60.4 M68 55.6 L73 57.8 L68 60" fill="#c0392b" stroke="${LN}" stroke-width=".6"/></g>
</g>
<!-- vorderer Arm hält den Bogen -->
<g class="de-armR">${P('M68 66 Q86 62 104 62 L104 68 Q88 70 70 72Z', 'url(#deTunic)', 1.4)}${HL('M74 65 Q88 63 100 63', .3, 1)}
  <path d="M96 61 L96 69" stroke="#c9a24a" stroke-width="2"/>
  <ellipse cx="106" cy="65" rx="4" ry="4.4" fill="url(#${S})" stroke="${LN}" stroke-width="1.2"/></g>
</g>`;
SPEC_ART.deadeye = svg(defs, body); try { SPEC_ART_BASE.deadeye = SPEC_ART.deadeye; } catch(e){}
}
/* ---------- Stormweaver ---------- */
{
const S = 'swSk', defs = defsCommon + skin(S, '#f4dccc', '#e0b49c', '#bc8a74') + lg('swCape', [[0, '#3a5aa8'], [.5, '#1e2c5a'], [1, '#0c1430']], 1, 1) + lg('swTunic', [[0, '#4a72c8'], [.5, '#2f4f9a'], [1, '#1a2a5a']], 1, 1) +
  lg('swPant', [[0, '#2a3060'], [1, '#121838']], 0, 1) + lg('swHair', [[0, '#ffffff'], [.5, '#c8d8ff'], [1, '#7a8ac8']], 0, 1) + lg('swBolt', [[0, '#fff8c0'], [1, '#ffd24a']], 0, 1);
const bolt = (x, y, s, cls = '') => `<path class="${cls}" transform="translate(${x} ${y}) scale(${s})" d="M0 0 L5 -8 L2 -8 L6 -16 L-1 -6 L2 -6Z" fill="url(#swBolt)" stroke="#8a6a00" stroke-width=".8"/>`;
const body = `${shadow(70, 52)}
<g class="sw-body">
<!-- wehender Mantel -->
<g class="sw-cape">${P('M56 58 Q38 74 22 104 Q10 126 6 148 Q18 140 26 146 Q32 132 42 136 Q44 120 56 110 Q62 90 66 62Z', 'url(#swCape)', 1.6)}
  ${HL('M50 68 Q34 92 20 124', .3, 1.3)}<path d="M40 82 Q30 104 22 130" stroke="#9fd0ff" stroke-width="1" fill="none" opacity=".5"/>
  ${bolt(24, 128, .7)}${bolt(36, 100, .55)}
  <animateTransform attributeName="transform" type="skewY" values="0;-3;1;-2;0" dur="3s" repeatCount="indefinite"/></g>
${quiver(56, 76, -18, '#ffe14a')}
<!-- Beine: breiter Stand -->
${P('M62 104 L46 146 L58 150 L70 110Z', 'url(#swPant)', 1.5)}${P('M76 104 L98 144 L110 140 L86 104Z', 'url(#swPant)', 1.5)}
${P('M40 144 H58 Q60 144 60 148 V158 H38 V150Z', '#1a1a2a', 1.4)}${P('M96 138 L112 136 Q116 138 116 144 L114 154 L94 156 L94 146Z', '#1a1a2a', 1.4)}
<path d="M39 150 H59 M95 147 L114 145" stroke="#9fd0ff" stroke-width="1.4"/>${HL('M60 112 L50 140 M82 110 L100 138', .25, 1.1)}
<!-- Oberkörper -->
${P('M58 58 Q70 52 84 58 Q88 80 84 104 L60 104 Q54 80 58 58Z', 'url(#swTunic)')}
${SH('M60 60 Q56 80 62 104 L66 104 Q62 80 64 62Z', .25)}${HL('M80 62 Q84 80 82 98', .3, 1.3)}
<path d="M58 96 Q72 100 86 96 L86 103 Q72 107 58 103Z" fill="#1a2a5a" stroke="${LN}" stroke-width="1.2"/>${bolt(70, 104, .7)}
<path d="M62 62 L80 90" stroke="#9fd0ff" stroke-width="2"/><circle cx="66" cy="68" r="1.4" fill="#ffe14a" stroke="${LN}" stroke-width=".6"/><circle cx="72" cy="77" r="1.4" fill="#ffe14a" stroke="${LN}" stroke-width=".6"/><path d="M46 84 L53 86 M92 78 L99 80" stroke="#9fd0ff" stroke-width="2.2"/>${HL('M54 106 L46 138', .2, 1)}${HL('M98 112 L104 132', .2, 1)}<path d="M58 58 Q70 64 84 58 L82 62 Q70 68 60 62Z" fill="#1a2a5a" stroke="${LN}" stroke-width="1"/>
<!-- hinterer Arm -->
${P('M58 60 Q48 70 46 86 L52 88 Q54 74 62 66Z', 'url(#swTunic)', 1.4)}<ellipse cx="49" cy="90" rx="4" ry="4.2" fill="url(#${S})" stroke="${LN}" stroke-width="1.2"/>
<!-- Kopf -->
${P('M66 44 L66 54 L74 54 L74 44Z', `url(#${S})`, 1.2)}
${face(70, 36, {r:9.8, sid:S, eye:'#2a5aa8', brow:'#8a9ac8'})}
${P('M59 36 Q56 22 70 21 Q84 21 82 32 Q78 27 72 28 Q64 29 62 38Z', 'url(#swHair)', 1.4)}
<g class="sw-hair">${P('M60 32 Q48 36 36 30 Q30 28 26 32 Q34 36 30 42 Q42 44 52 42 Q58 40 61 37Z', 'url(#swHair)', 1.3)}<animateTransform attributeName="transform" type="skewY" values="0;-4;0" dur="2.2s" repeatCount="indefinite"/></g>
${HL('M64 23 Q71 21 78 24', .5, 1.1)}<path d="M60 34 L58 44" stroke="#9fd0ff" stroke-width="1" opacity=".6"/>
<!-- vorderer Arm mit Blitzbogen (gesenkt) -->
<g class="sw-arm">${P('M82 60 Q94 66 100 80 L94 84 Q90 72 80 68Z', 'url(#swTunic)', 1.4)}<ellipse cx="98" cy="84" rx="4" ry="4.2" fill="url(#${S})" stroke="${LN}" stroke-width="1.2"/>
${bowV(100, 44, 126, '#3a5aa8', 14, 'sw-bow')}
<path d="M100 45 L100 125" stroke="#e0e8ff" stroke-width=".8"/>
<g class="sw-zap" style="filter:drop-shadow(0 0 2px #ffe14a)"><path d="M110 56 L106 64 L112 66 L106 76" stroke="#ffe14a" stroke-width="1.4" fill="none"><animate attributeName="opacity" values="1;0;1;0;0;1" dur="1.6s" repeatCount="indefinite"/></path><path d="M112 96 L107 104 L113 106 L108 116" stroke="#fff4a0" stroke-width="1.2" fill="none"><animate attributeName="opacity" values="0;1;0;1;0" dur="1.3s" repeatCount="indefinite"/></path></g></g>
<g fill="#ffe14a">${[[118, 80, 0], [30, 60, 1]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.2"><animate attributeName="opacity" values="0;1;0" dur="2s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>
</g>`;
SPEC_ART.stormweaver = svg(defs, body); try { SPEC_ART_BASE.stormweaver = SPEC_ART.stormweaver; } catch(e){}
}
/* ---------- Rift Architect ---------- */
{
const S = 'rfSk', defs = defsCommon + skin(S, '#f0d4e0', '#d8b0c4', '#b088a0') + lg('rfTunic', [[0, '#6a3aa8'], [.5, '#4a2a7a'], [1, '#22103a']], 1, 1) + lg('rfHair', [[0, '#ffffff'], [.4, '#e0c8ff'], [1, '#9a7ad8']], 0, 1) +
  rg('rfPortal', [[0, '#0a0418'], [.6, '#2a0a5a'], [.85, '#7a3ad8'], [1, '#e0c8ff', 0]]) + lg('rfRim', [[0, '#e0c8ff'], [.5, '#b47cff'], [1, '#6a2ac8']], 1, 0) + rg('rfGlow', [[0, '#b47cff', .5], [1, '#b47cff', 0]]);
const body = `<ellipse class="a2-sh" cx="70" cy="164" rx="40" ry="5" fill="#2a0a5a" opacity=".45"/>
<g class="rf-body"><animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="3.6s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/>
<ellipse cx="70" cy="124" rx="56" ry="30" fill="url(#rfGlow)"/>
<!-- Portal hinten -->
<g class="rf-portal"><ellipse cx="70" cy="124" rx="44" ry="13" fill="url(#rfPortal)" stroke="${LN}" stroke-width="1.6"/>
  <ellipse cx="70" cy="124" rx="34" ry="9" fill="none" stroke="#b47cff" stroke-width="1" stroke-dasharray="4 5" opacity=".7"><animateTransform attributeName="transform" type="rotate" values="0 70 124;360 70 124" dur="9s" repeatCount="indefinite"/></ellipse></g>
${quiver(54, 80, -20, '#b47cff')}
<!-- Oberkörper taucht aus dem Portal -->
${P('M56 60 Q70 54 84 60 Q90 84 88 124 L52 124 Q50 84 56 60Z', 'url(#rfTunic)')}
${SH('M58 62 Q54 90 56 124 L62 124 Q58 90 62 64Z', .25)}${HL('M80 64 Q86 88 84 118', .3, 1.3)}
<path d="M56 98 Q70 102 86 98 L86 105 Q70 109 56 105Z" fill="#22103a" stroke="${LN}" stroke-width="1.2"/>
<g transform="translate(71 102)"><path d="M0 -4 L4 0 L0 4 L-4 0Z" fill="#e0c8ff" stroke="${LN}" stroke-width=".8"/></g>
<path d="M60 64 L80 92" stroke="#e0c8ff" stroke-width="1.6" opacity=".8"/><path d="M56 60 Q70 66 84 60 L82 64 Q70 70 58 64Z" fill="#22103a" stroke="${LN}" stroke-width="1"/>${[[64, 112], [78, 114], [70, 84]].map(([x, y]) => `<path d="M${x} ${y - 3} L${x + 3} ${y} L${x} ${y + 3} L${x - 3} ${y}Z" fill="none" stroke="#b47cff" stroke-width=".9" opacity=".7"/>`).join('')}<path d="M40 84 L47 86 M98 70 L102 76" stroke="#e0c8ff" stroke-width="2.2"/>${HL('M58 70 Q56 96 58 118', .2, 1)}
<!-- Portal-Rand vorne (verdeckt den Unterkörper) -->
<path d="M26 124 Q30 136 70 137 Q110 136 114 124 Q110 132 70 133 Q30 132 26 124Z" fill="url(#rfRim)" stroke="${LN}" stroke-width="1.4"/>
<path d="M28 125 Q70 138 112 125" stroke="#fff" stroke-width=".9" fill="none" opacity=".6"/>
<g fill="#e0c8ff">${[[34, 118, 0], [104, 116, .7], [70, 112, 1.4], [50, 130, 2]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.3"><animate attributeName="cy" values="${y};${y - 18}" dur="2.4s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="2.4s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>
<!-- hinterer Arm -->
${P('M56 62 Q44 70 40 84 L46 88 Q50 76 60 68Z', 'url(#rfTunic)', 1.4)}<ellipse cx="42" cy="88" rx="4" ry="4.2" fill="url(#${S})" stroke="${LN}" stroke-width="1.2"/>
<g transform="translate(36 96)"><path d="M0 -6 L5 0 L0 6 L-5 0Z" fill="#b47cff" stroke="${LN}" stroke-width="1" style="filter:drop-shadow(0 0 2px #b47cff)"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="4s" repeatCount="indefinite"/></path></g>
<!-- Kopf -->
${P('M66 46 L66 56 L74 56 L74 46Z', `url(#${S})`, 1.2)}
${face(70, 38, {r:9.8, sid:S, eye:'#6a2ac8', brow:'#9a7ad8'})}
${P('M59 38 Q56 24 70 23 Q84 23 82 34 Q78 29 72 30 Q64 31 62 40Z', 'url(#rfHair)', 1.4)}
${P('M60 34 Q52 46 54 62 Q56 72 52 80 Q60 74 60 62 Q60 48 63 40Z', 'url(#rfHair)', 1.3)}${HL('M64 25 Q71 23 78 26', .5, 1.1)}
<path d="M77 30 L80 26 L83 30 L80 34Z" fill="#b47cff" stroke="${LN}" stroke-width=".8"/>
<!-- vorderer Arm mit Portalbogen -->
<g class="rf-arm">${P('M82 62 Q96 64 104 72 L100 78 Q92 72 80 70Z', 'url(#rfTunic)', 1.4)}<ellipse cx="104" cy="76" rx="4" ry="4.2" fill="url(#${S})" stroke="${LN}" stroke-width="1.2"/>
${bowV(106, 38, 114, '#b47cff', 14)}<path d="M106 39 L106 113" stroke="#f0e8ff" stroke-width=".8"/>
<circle cx="113" cy="76" r="5" fill="#0a0418" stroke="#b47cff" stroke-width="1.6" style="filter:drop-shadow(0 0 3px #b47cff)"><animate attributeName="r" values="4.4;5.6;4.4" dur="2s" repeatCount="indefinite"/></circle></g>
</g>`;
SPEC_ART.rift = svg(defs, body); try { SPEC_ART_BASE.rift = SPEC_ART.rift; } catch(e){}
}
try { SVG.ranger = SPEC_ART.deadeye; } catch(e){}
if(typeof IDLE === 'undefined') return;
/* Deadeye: Zielsystem fährt über seinem roten Auge hoch (wie vorher), dazu zieht sie die Sehne nach */
const _deIdle = IDLE.deadeye;
IDLE.deadeye = function(h){
  const sp = AX.sp(h), svgE = sp && sp.querySelector('svg'); const {dx, dy} = a2Pos(h, 67.5, 45.8);
  const dr = a2Part(h, '.de-draw', 54, 66); if(dr) dr.animate([{transform:'none'}, {transform:'translateX(-4px)', offset:.3}, {transform:'translateX(-4px)', offset:.75}, {transform:'none'}], {duration:1800});
  const ret = `<svg viewBox="-24 -24 48 48" width="46" height="46" style="filter:drop-shadow(0 0 2px #ff2020) drop-shadow(0 1px 1px #000)"><circle r="15" fill="rgba(255,40,40,.12)" stroke="#ff5050" stroke-width="2"/><circle r="9" fill="none" stroke="#ff8080" stroke-width="1.2" stroke-dasharray="3 3"/><path d="M0 -22 V-11 M0 11 V22 M-22 0 H-11 M11 0 H22" stroke="#ff5050" stroke-width="2.2" stroke-linecap="round"/><circle r="2" fill="#ff3030"/></svg>`;
  AX.icon(h, ret, [{transform:'scale(2.2) rotate(120deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.28}, {transform:'scale(.9) rotate(0deg)', opacity:1, offset:.38}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.48}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.82}, {transform:'scale(.6) rotate(-30deg)', opacity:0}], 2000, {dx, dy, z:30});
  AX.icon(h, '<i style="display:block;width:12px;height:12px;border-radius:50%;background:radial-gradient(#fff,#ff3a3a 60%,transparent)"></i>', [{transform:'scale(.4)', opacity:0}, {transform:'scale(1.6)', opacity:1, offset:.5}, {transform:'scale(.6)', opacity:0}], 600, {dx, dy, delay:560, z:31});
  return null; };
/* Stormweaver: hebt den Bogen, ein Blitz schlägt in die Sehne, Wind fegt durch den Mantel */
IDLE.stormweaver = function(h){
  const arm = a2Part(h, '.sw-arm', 84, 62), cape = a2Part(h, '.sw-cape', 60, 60);
  if(arm) arm.animate([{transform:'rotate(0)'}, {transform:'rotate(-38deg)', offset:.25, easing:'ease-out'}, {transform:'rotate(-38deg)', offset:.75}, {transform:'rotate(0)'}], {duration:1900});
  if(cape) cape.animate([{transform:'none'}, {transform:'skewY(-8deg) scaleX(1.08)', offset:.4}, {transform:'skewY(-2deg)', offset:.7}, {transform:'none'}], {duration:1900});
  setTimeout(() => { if(!h.el || h.dead) return; const {dx, dy} = a2Pos(h, 112, 30); AX.bolt({el:h.el, hero:true}, h, '#ffe14a'); AX.burst(h, '#ffe14a', 40, {dx, dy, core:'#fff'}); AX.sparks(h, ['#ffe14a', '#fff', '#9fd0ff'], 8, {dx, dy, dist:30, sz:3, dur:500}); }, 520);
  AX.sparks(h, ['#6ac86a', '#9ad87a', '#c8e0a0'], 6, {at:'feet', dy:-10, dir:-Math.PI / 2, spread:2.2, dist:60, sz:5, shape:'leaf', spin:10, delay:200, dur:1400});
  return 'rustle'; };
/* Rift: das Portal unter ihr weitet sich, sie sinkt kurz hinein und taucht mit einem Splitter wieder auf */
IDLE.rift = function(h){
  const body = a2Part(h, '.rf-body', 70, 124), por = a2Part(h, '.rf-portal', 70, 124);
  if(por) por.animate([{transform:'scale(1)'}, {transform:'scale(1.25,1.4)', offset:.4}, {transform:'scale(1)'}], {duration:1800});
  const arm = a2Part(h, '.rf-arm', 82, 64); if(arm) arm.animate([{transform:'rotate(0)'}, {transform:'rotate(-14deg)', offset:.5}, {transform:'rotate(0)'}], {duration:1800});
  const {dx, dy} = a2Pos(h, 113, 76);
  AX.icon(h, AXS.portal, [{transform:'scale(.2)', opacity:0}, {transform:'scale(.8)', opacity:1, offset:.3}, {transform:'scale(.8)', opacity:1, offset:.7}, {transform:'scale(.1)', opacity:0}], 1600, {dx:dx + 20, dy, z:26});
  AX.sparks(h, ['#e0c8ff', '#b47cff', '#fff'], 8, {dx, dy, dist:30, sz:3, shape:'glint', delay:400, dur:700});
  return null; };
/* Tode */
Object.assign(DEATH_STYLE, {deadeye:'deslump', stormweaver:'swfall', rift:'rfsink'});
DEATH_PROPS.deslump = {b:`<ellipse cx="62" cy="166" rx="48" ry="6" fill="#000" opacity=".35"/>`, f:`<g opacity="0"><path d="M100 156 Q112 146 124 156" stroke="#1a1a1e" stroke-width="3" fill="none"/><path d="M110 150 L114 156" stroke="#1a1a1e" stroke-width="3"/><animate attributeName="opacity" values="0;1" dur=".1s" begin="1s" fill="freeze"/></g>`};
DEATH_PROPS.swfall = {b:`<ellipse cx="70" cy="166" rx="52" ry="6" fill="#000" opacity=".35"/>`, f:''};
DEATH_PROPS.rfsink = {b:`<g transform="translate(70 158)"><ellipse rx="34" ry="8" fill="#12082a" stroke="#b47cff" stroke-width="2"><animate attributeName="rx" values="34;0" dur="1.6s" begin=".8s" fill="freeze"/><animate attributeName="ry" values="8;0" dur="1.6s" begin=".8s" fill="freeze"/></ellipse></g>`, f:''};
})();
