/* Ranger im alten Stil, drei Körperhaltungen: Deadeye kniet und zielt, Stormweaver steht breit mit wehendem Mantel, Rift schwebt halb in einem Portal */
(() => {
const {sv, lg, shadow, face, arm, chain} = A3;
const SK = '#e8bc96';
const quiver = (x, y, r, fl) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-6 -16 Q-8 6 -4 22 L4 22 Q8 6 6 -16Z" fill="#6b4520" stroke="#3a2414" stroke-width="1.5"/><path d="M-4 -16 l-3 -12 M0 -16 l0 -13 M4 -16 l3 -12" stroke="#d7dde4" stroke-width="2"/><path d="M-9 -28 l-2 -4 l4 1Z M-1 -29 l0 -5 l2 4Z M6 -28 l2 -4 l1 5Z" fill="${fl}"/></g>`;
const hairBack = c => `<path d="M68 52 Q100 58 92 108 Q86 86 72 70Z" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="1"/>`;
const head = (o, cy = 60) => `<path d="M40 ${cy + 16} Q38 ${cy + 2} 48 ${cy - 6} L76 ${cy - 6} Q86 ${cy + 2} 84 ${cy + 16} Q62 ${cy + 24} 40 ${cy + 16}Z" fill="${o.hood}" stroke="${o.dark}" stroke-width="2"/>
<path d="M57 ${cy + 14} h10 v6 h-10Z" fill="${SK}"/>${face({cy, eye:o.eye || '#2a1a10', brow:'#5a3a1e', mouth:o.mouth})}
<path d="M47 ${cy + 4} Q43 ${cy - 20} 62 ${cy - 20} Q81 ${cy - 20} 77 ${cy + 4} Q75 ${cy - 10} 66 ${cy - 13} Q60 ${cy - 8} 50 ${cy - 8} Q48 ${cy - 2} 47 ${cy + 4}Z" fill="${o.hair}"/>
<path d="M48 ${cy - 2} Q44 ${cy + 12} 47 ${cy + 22} M76 ${cy - 2} Q80 ${cy + 12} 77 ${cy + 22}" stroke="${o.hair}" stroke-width="4" fill="none" stroke-linecap="round"/>${o.faceX || ''}`;
/* ---------- Deadeye: kniet und zielt ---------- */
{
const o = {cape:'#141418', tunic:'#24242a', dark:'#000', pants:'#1a1a1e', hood:'#1e1e24', trim:'#c9a24a', hair:'#5a3a1e'};
o.faceX = `<g class="de-eye"><circle cx="69" cy="72" r="6.5" fill="#1a1a1a" stroke="#c9a24a" stroke-width="2"/><circle cx="69" cy="72" r="4" fill="#ff3a3a"><animate attributeName="opacity" values="1;.5;1" dur="1.6s" repeatCount="indefinite"/></circle><path d="M75 72 L86 68" stroke="#c9a24a" stroke-width="2"/></g>`;
const body = `${shadow(46)}
<g class="de-body">
<path d="M42 82 Q24 108 22 140 L60 134 L74 140 Q80 110 70 82Z" fill="${o.cape}"/>
${quiver(30, 96, -20, '#c0392b')}
<path d="M48 124 L40 148" stroke="${SK}" stroke-width="9" stroke-linecap="round"/><path d="M40 148 L20 152" stroke="${o.pants}" stroke-width="10" stroke-linecap="round"/><path d="M14 146 h10 l1 10 h-14Z" fill="#3a2414"/>
<path d="M60 124 Q74 118 82 128 L84 156" stroke="${o.pants}" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M76 142 h12 l2 14 h-15Z" fill="#3a2414"/><path d="M76 142 h12" stroke="${o.trim}" stroke-width="2.5"/>
<path d="M45 118 L77 118 L80 132 Q62 136 42 132Z" fill="${o.pants}" stroke="${o.dark}" stroke-width="1.5"/>
<path d="M48 84 Q62 80 74 84 L76 120 L48 120Z" fill="${o.tunic}" stroke="${o.dark}" stroke-width="2"/>
<path d="M57 90 L65 94 M57 96 L65 100 M65 90 L57 94 M65 96 L57 100" stroke="${o.trim}" stroke-width="1.2"/>
<path d="M45 116 H79 V121 H45Z" fill="#4a2e16"/><rect x="58" y="114" width="8" height="9" rx="1" fill="${o.trim}"/><path d="M46 86 L78 104" stroke="#5a3a1e" stroke-width="4"/>
${hairBack(o.hair)}
<g class="de-bow"><path d="M108 40 Q132 92 108 144" stroke="#0c0c0e" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path class="de-string" d="M108 40 L70 82 L108 144" stroke="#efe6cf" stroke-width="1.2" fill="none"/>
  <g class="de-arrow"><path d="M68 82 L132 84" stroke="#d8c8a8" stroke-width="2"/><path d="M128 80 L138 84 L128 88Z" fill="#d7dde4"/><path d="M68 79 L74 82 L68 85" fill="#c0392b"/></g></g>
${arm('M76 86 Q94 86 110 90', o.tunic, 9, 112, 90, SK, 'de-armR')}
<g class="de-draw">${arm('M48 86 Q40 80 52 78 Q62 78 70 82', o.tunic, 9)}<circle cx="70" cy="82" r="5" fill="${SK}"/></g>
${head(o, 72)}
</g>`;
SPEC_ART.deadeye = sv(body); try { SPEC_ART_BASE.deadeye = SPEC_ART.deadeye; } catch(e){}
}
/* ---------- Stormweaver: breiter Stand, wehender Mantel ---------- */
{
const o = {cape:'#1e2c5a', tunic:'#2f4f9a', dark:'#121a3a', pants:'#1a1e3a', hood:'#2a3f7e', trim:'#9fd0ff', hair:'#c8d8ff', eye:'#2a4a9a'};
const bolt = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 L5 -8 L2 -8 L6 -16 L-1 -6 L2 -6Z" fill="#ffe14a" stroke="#8a6a00" stroke-width=".8"/>`;
const body = `${shadow(50)}
<g class="sw-body">
<g class="sw-cape"><path d="M44 70 Q20 88 6 120 Q-4 140 -6 156 Q8 146 18 152 Q24 138 36 142 Q38 120 52 110 L60 72Z" fill="${o.cape}" stroke="${o.dark}" stroke-width="1.6"/>
  <path d="M40 80 Q22 102 6 136" stroke="${o.trim}" stroke-width="1.2" fill="none" opacity=".5"/>${bolt(14, 132, .7)}${bolt(28, 108, .55)}
  <animateTransform attributeName="transform" type="skewY" values="0;-3;1;-2;0" dur="3s" repeatCount="indefinite"/></g>
${quiver(34, 88, -22, '#ffe14a')}
<path d="M54 120 L40 146 M70 120 L86 146" stroke="${SK}" stroke-width="9" stroke-linecap="round"/>
<path d="M32 140 h12 l1 16 h-15Z M80 140 h12 l3 16 h-15Z" fill="#1a1a2a"/><path d="M32 140 h12 M80 140 h12" stroke="${o.trim}" stroke-width="2.5"/>
<path d="M45 108 L79 108 L86 126 Q62 131 38 126Z" fill="${o.pants}" stroke="${o.dark}" stroke-width="1.5"/>
<path d="M47 72 Q62 67 77 72 L77 110 L47 110Z" fill="${o.tunic}" stroke="${o.dark}" stroke-width="2"/>
<path d="M58 76 L66 80 M58 82 L66 86 M66 76 L58 80 M66 82 L58 86" stroke="${o.trim}" stroke-width="1.2"/>
<path d="M44 106 H80 V111 H44Z" fill="#121a3a"/>${bolt(60, 112, .6)}<path d="M46 74 L78 92" stroke="#5a3a1e" stroke-width="4"/>
${hairBack(o.hair)}
${arm('M46 76 Q32 88 34 104', o.tunic, 8, 35, 106, SK)}
<g class="sw-arm">${arm('M78 76 Q92 86 96 98', o.tunic, 8, 98, 100, SK)}
  <path d="M100 40 Q124 100 100 160" stroke="#3a5aa8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M100 40 L100 160" stroke="#efe6cf" stroke-width="1.2"/>
  <g class="sw-zap"><path d="M106 50 l-4 8 l6 2 l-6 10" stroke="#ffe14a" stroke-width="1.8" fill="none"><animate attributeName="opacity" values="1;0;1;0;0;1" dur="1.6s" repeatCount="indefinite"/></path><path d="M112 130 l-5 8 l6 2 l-5 9" stroke="#fff4a0" stroke-width="1.6" fill="none"><animate attributeName="opacity" values="0;1;0;1;0" dur="1.3s" repeatCount="indefinite"/></path></g></g>
<g class="sw-head">${head(o)}<path class="sw-strand" d="M50 48 Q36 46 24 52 Q32 54 30 60 Q40 58 48 56Z" fill="${o.hair}" stroke="rgba(0,0,0,.25)"><animateTransform attributeName="transform" type="skewY" values="0;-5;0" dur="2.2s" repeatCount="indefinite"/></path></g>
</g>`;
SPEC_ART.stormweaver = sv(body); try { SPEC_ART_BASE.stormweaver = SPEC_ART.stormweaver; } catch(e){}
}
/* ---------- Rift Architect: schwebt halb in einem Portal ---------- */
{
const o = {cape:'#2a1a4a', tunic:'#4a2a7a', dark:'#180a30', pants:'#22143a', hood:'#3a2266', trim:'#e0c8ff', hair:'#e0c8ff', eye:'#5a2a9a'};
const defs = `<radialGradient id="rfP"><stop offset="0" stop-color="#05020e"/><stop offset=".7" stop-color="#2a0a5a"/><stop offset="1" stop-color="#9a5aff"/></radialGradient>`;
const body = `<ellipse class="a3-sh" cx="62" cy="158" rx="38" ry="5" fill="#2a0a5a" opacity=".5"/>
<g class="rf-body"><animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="3.6s" repeatCount="indefinite"/>
<ellipse cx="62" cy="128" rx="54" ry="22" fill="#b47cff" opacity=".15"/>
<g class="rf-portal"><ellipse cx="62" cy="128" rx="42" ry="12" fill="url(#rfP)" stroke="${o.dark}" stroke-width="2"/><ellipse cx="62" cy="128" rx="32" ry="8" fill="none" stroke="#b47cff" stroke-width="1.2" stroke-dasharray="4 5"><animateTransform attributeName="transform" type="rotate" values="0 62 128;360 62 128" dur="9s" repeatCount="indefinite"/></ellipse></g>
<path d="M42 70 Q26 100 30 126 L94 126 Q98 100 82 70Z" fill="${o.cape}"/>
${quiver(30, 92, -18, '#b47cff')}
<path d="M47 72 Q62 67 77 72 L80 128 L44 128Z" fill="${o.tunic}" stroke="${o.dark}" stroke-width="2"/>
<path d="M58 76 L66 80 M58 82 L66 86 M66 76 L58 80 M66 82 L58 86" stroke="${o.trim}" stroke-width="1.2"/>
<path d="M44 104 H80 V110 H44Z" fill="#180a30"/><path d="M62 103 l4 4 l-4 4 l-4 -4Z" fill="${o.trim}"/><path d="M46 74 L78 92" stroke="#5a3a1e" stroke-width="4"/>
<path d="M20 128 Q24 140 62 141 Q100 140 104 128 Q100 136 62 137 Q24 136 20 128Z" fill="#b47cff" stroke="${o.dark}" stroke-width="1.5"/>
<g fill="${o.trim}">${[[28, 122, 0], [96, 120, .7], [62, 116, 1.4]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.4"><animate attributeName="cy" values="${y};${y - 18}" dur="2.4s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="2.4s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>
${hairBack(o.hair)}
${arm('M46 76 Q34 88 36 102', o.tunic, 8, 37, 104, SK)}
<g class="rf-arm">${arm('M78 76 Q92 86 96 98', o.tunic, 8, 98, 100, SK)}
  <path d="M100 40 Q124 98 100 150" stroke="#b47cff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M100 40 L100 150" stroke="#efe6cf" stroke-width="1.2"/>
  <circle cx="108" cy="96" r="5" fill="#05020e" stroke="#b47cff" stroke-width="2"><animate attributeName="r" values="4;6;4" dur="2s" repeatCount="indefinite"/></circle></g>
${head(o)}
</g>`;
SPEC_ART.rift = sv(body, defs); try { SPEC_ART_BASE.rift = SPEC_ART.rift; } catch(e){}
}
try { SVG.ranger = SPEC_ART.deadeye; } catch(e){}
})();
