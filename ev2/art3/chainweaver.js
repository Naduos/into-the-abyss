/* Chainweaver im Spielstil: keine Robe, Ketten eng um Arme und Oberkörper, Kugeln an echten Kettengliedern */
(() => {
const {sv, lg, shadow, face, arm, chain} = A3;
const SK = '#e8bc96', C = '#a8e4de', DK = '#163432', T = '#5ff0e0', PK = '#ff6ad0', SUIT = '#1e3a3a', SUITD = '#0e2222';
const wrapArm = (pts) => pts.map(([x0, y0, x1, y1]) => chain([[x0, y0], [x1, y1]], 2.3, C, DK)).join('');
const orb = (x, y, c, cls) => `<g class="${cls}"><circle cx="${x}" cy="${y}" r="9" fill="${c}" opacity=".25"/><circle cx="${x}" cy="${y}" r="5.5" fill="${c}" stroke="#0a1a1a" stroke-width="1.5"/><circle cx="${x - 1.8}" cy="${y - 1.8}" r="1.6" fill="#fff" opacity=".85"/><path d="M${x - 3} ${y - 5} L${x} ${y - 7} L${x + 3} ${y - 5}" fill="#5a6a6a" stroke="#0a1a1a" stroke-width="1"/></g>`;
const body = `${shadow(40)}
<g class="cw-body">
<path d="M48 50 Q36 74 42 100 Q48 84 52 70Z" fill="#d8e8ea" stroke="#5a7a7a" stroke-width="1.5" class="cw-tail"><animateTransform attributeName="transform" type="rotate" values="0 48 54;-5 48 54;0 48 54;4 48 54;0 48 54" dur="4s" repeatCount="indefinite"/></path>
<path d="M54 120 L51 140 M70 120 L73 140" stroke="${SUIT}" stroke-width="10" stroke-linecap="round"/>
<path d="M44 134 h12 l-1 22 h-14Z M68 134 h12 l2 22 h-14Z" fill="#2a1e14"/><path d="M44 134 h12 M68 134 h12" stroke="${T}" stroke-width="2.5"/>
${chain([[48, 126], [58, 128]], 2, C, DK)}${chain([[66, 128], [76, 126]], 2, C, DK)}
<path d="M45 106 L79 106 L83 124 Q62 129 41 124Z" fill="${SUIT}" stroke="${SUITD}" stroke-width="1.5"/>
<path d="M47 72 Q62 67 77 72 L78 108 L46 108Z" fill="${SUIT}" stroke="${SUITD}" stroke-width="2"/>
<path d="M56 72 L62 80 L68 72" fill="${SK}"/>
<g class="cw-torso">${chain([[48, 74], [62, 89], [77, 103]], 3.3, C, DK)}${chain([[76, 74], [62, 89], [47, 103]], 3.3, C, DK)}${chain([[47, 96], [62, 100], [78, 96]], 3, C, DK)}</g>
<path d="M44 104 H80 V111 H44Z" fill="#4a2e16"/><rect x="57" y="102" width="10" height="10" rx="2" fill="#c8d6da" stroke="#2a3a3a" stroke-width="1.2"/><rect x="60" y="105" width="4" height="4" rx="1" fill="${T}"/>
<g class="cw-armL">${arm('M46 76 Q36 88 38 104', SK, 8)}${wrapArm([[38, 80, 46, 82], [36, 88, 44, 91], [35, 96, 43, 98]])}<circle cx="39" cy="106" r="5" fill="${SK}"/>
  <g class="cw-danglL">${chain([[39, 110], [37, 118], [36, 126]], 2.6, C, DK)}${orb(35, 133, T, 'cw-orbT')}<animateTransform attributeName="transform" type="rotate" values="0 39 108;-5 39 108;0 39 108;5 39 108;0 39 108" dur="3.6s" repeatCount="indefinite"/></g></g>
<g class="cw-armR">${arm('M78 76 Q90 86 88 102', SK, 8)}${wrapArm([[80, 82, 88, 80], [82, 90, 90, 88], [82, 97, 90, 96]])}<circle cx="87" cy="104" r="5" fill="${SK}"/>
  <g class="cw-danglR">${chain([[88, 108], [90, 116], [91, 124]], 2.6, C, DK)}${orb(91, 131, PK, 'cw-orbP')}<animateTransform attributeName="transform" type="rotate" values="0 87 106;5 87 106;0 87 106;-4 87 106;0 87 106" dur="3.2s" repeatCount="indefinite"/></g></g>
<path d="M57 74 h10 v6 h-10Z" fill="${SK}"/>
<path d="M47 56 Q42 76 46 92 Q50 80 50 66Z M77 56 Q82 76 78 92 Q74 80 74 66Z" fill="#e4f0f2" stroke="#8aa8aa" stroke-width="1"/>
${face({eye:'#0e5a54', brow:'#8aa8aa'})}
<path d="M54 58.4 Q56 57 58 58.4 M66 58.4 Q68 57 70 58.4" stroke="#1a3a3a" stroke-width="1" fill="none"/>
<path d="M47 62 Q43 40 62 40 Q81 40 77 62 Q76 52 70 48 Q66 54 56 52 Q60 50 60 47 Q54 50 49 54 Q48 58 47 62Z" fill="#e4f0f2" stroke="#8aa8aa" stroke-width="1.2"/>
<path d="M52 44 Q60 40 70 42" stroke="#ffffff" stroke-width="1.6" fill="none"/>
${chain([[48, 47], [55, 43], [62, 42], [69, 43], [76, 47]], 1.5, C, DK)}<circle cx="62" cy="42" r="2" fill="${T}" style="filter:drop-shadow(0 0 2px ${T})"/>
</g>`;
const art = sv(body, '', 1.2);
SPEC_ART.chainweaver = art; try { SPEC_ART_BASE.chainweaver = art; SVG.soulbinder = art; } catch(e){}
})();
