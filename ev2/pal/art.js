(() => {
const O = '#20252B', O2 = '#2c333b', R = '#B7B6AA', R2 = '#8e8c80', G = '#B99A53', G2 = '#e8cf8a', BR = '#6F302E', LN = '#0e1114';
const spike = (x, y, a, l, w, cls = '') => { const t = a * Math.PI / 180, dx = Math.sin(t), dy = -Math.cos(t), px = -dy, py = dx;
  const f = v => v.toFixed(1);
  return `<path class="${cls}" d="M${f(x - px * w)} ${f(y - py * w)} L${f(x + dx * l)} ${f(y + dy * l)} L${f(x + px * w)} ${f(y + py * w)}Z" fill="url(#plSp)" stroke="#5a4418" stroke-width=".8" stroke-linejoin="round"/><path d="M${f(x)} ${f(y)} L${f(x + dx * l * .85)} ${f(y + dy * l * .85)}" stroke="#fff4c8" stroke-width=".7" opacity=".8"/>`; };
const th = (n, list) => `<g class="plth plth${n}">${list.map(s => spike(...s)).join('')}</g>`;
const hammer = `<g class="pl-hammer">
  <g class="pl-chain"><path d="M30 86 q3 8 1 16 q-2 8 2 15" stroke="#5c5a52" stroke-width="2.2" fill="none" stroke-dasharray="2.6 1.4" stroke-linecap="round"/><circle cx="33" cy="118" r="2.6" fill="${G}" stroke="#4a3a14" stroke-width=".8"/>
    <animateTransform attributeName="transform" type="rotate" values="-4 30 86;5 30 86;-4 30 86" dur="3.4s" repeatCount="indefinite"/></g>
  <rect x="25.2" y="80" width="6.6" height="58" rx="2" fill="#3a2c22" stroke="${LN}" stroke-width="1.2"/>
  <path d="M25.8 92 h5.4 M25.8 96 h5.4 M25.8 100 h5.4" stroke="#6a5240" stroke-width="1.2"/>
  <circle cx="28.5" cy="80" r="3.4" fill="${R2}" stroke="${LN}" stroke-width="1"/>
  <g transform="translate(28.5 146) scale(1.18)">
    <path d="M-15 -10 H8 L12 -6 V6 L8 10 H-15 Q-17 10 -17 8 V-8 Q-17 -10 -15 -10Z" fill="${O2}" stroke="${LN}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M-17 -8 H-12 V8 H-17Z" fill="${R}" stroke="${LN}" stroke-width="1"/>
    <path d="M12 -6 L19 -7 L13 -2 L20 0 L13 2 L19 7 L12 6Z" fill="${R}" stroke="${LN}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M-10 -10 V10 M4 -10 V10" stroke="${R2}" stroke-width="1.6"/>
    <g class="pl-rune" fill="none" stroke="#5a5040" stroke-width="1.1" stroke-linecap="round"><path d="M-7 -5 v10 M-7 0 l3 -3 M-1 -5 l2 5 l-2 5 M5 -4 v8"/></g>
  </g></g>`;
const shield = `<g class="pl-shield">
  <path d="M84 50 L104 46 L108 49 L131 53 L132 78 L134 81 L131 84 L130 120 L127 126 L128 131 L110 160 L107 167 L104 160 L86 134 L85 104 L82 100 L85 96 Z" fill="url(#plSh)" stroke="${LN}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M89 56 L104 52 L127 57 L126 120 L124 128 L107 156 L90 131 L89.5 102 Z" fill="none" stroke="${R}" stroke-width="2.6" stroke-linejoin="round" opacity=".9"/>
  <g stroke="#454c55" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".9">
    <path d="M95 64 Q98 76 94 88 Q90 100 96 112 Q101 124 99 134"/><path d="M119 64 Q116 76 120 88 Q124 100 118 112 Q113 124 115 134"/>
    <path d="M96 70 l-3 -2 M95 82 l3 -2 M93 94 l-3 -2 M96 106 l3 -1 M99 120 l-3 -2 M118 70 l3 -2 M119 82 l-3 -2 M121 94 l3 -2 M118 106 l-3 -1 M115 120 l3 -2"/></g>
  <g class="pl-crest"><circle cx="107.5" cy="90" r="13" fill="${O}" stroke="${R}" stroke-width="2"/>
    <path d="M107.5 80 V100 M98 90 H117" stroke="${R2}" stroke-width="3.2"/>
    <path d="M100 79 L106 87 L103 91 L110 97 L108 103" stroke="${G}" stroke-width="2.4" fill="none" class="pl-gold" stroke-linejoin="round"/>
    <path d="M100 79 L106 87 L103 91 L110 97 L108 103" stroke="${G2}" stroke-width=".9" fill="none" class="pl-gold"/></g>
  <g class="pl-dents"><path class="pl-dent" d="M95 120 l3 2 l-2 3Z"/><path class="pl-dent" d="M118 68 l-3 3 l3 1Z"/><path class="pl-dent" d="M120 112 l-2 4 l3 0Z"/><path class="pl-dent" d="M100 140 l3 -1 l0 4Z"/></g>
  <path d="M131 66 L139 64 L132 71Z M131 104 L140 104 L131 110Z M86 116 L79 118 L86 122Z" fill="${R}" stroke="${LN}" stroke-width="1" stroke-linejoin="round"/>
  <path d="M86 60 L92 58" stroke="${G}" stroke-width="1.4" class="pl-gold"/>
</g>`;
const svg = `<svg width="150" height="176" viewBox="-6 -4 150 176"><defs>
<linearGradient id="plA" x1="0" x2="1"><stop offset="0" stop-color="#3a424c"/><stop offset=".55" stop-color="${O}"/><stop offset="1" stop-color="#14181c"/></linearGradient>
<linearGradient id="plR" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#cfcdc0"/><stop offset=".45" stop-color="${R}"/><stop offset="1" stop-color="#6a685e"/></linearGradient><linearGradient id="plR2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9a89c"/><stop offset="1" stop-color="#5e5c54"/></linearGradient>
<linearGradient id="plSh" x1="0" x2="1"><stop offset="0" stop-color="#3a424b"/><stop offset=".5" stop-color="#262c33"/><stop offset="1" stop-color="#171b20"/></linearGradient>
<linearGradient id="plSp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#8a6a2a"/><stop offset=".6" stop-color="${G}"/><stop offset="1" stop-color="#fff0b8"/></linearGradient>
<linearGradient id="plCape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1c1c"/><stop offset="1" stop-color="#1a1214"/></linearGradient></defs>
<ellipse cx="72" cy="164" rx="58" ry="7" fill="#000" opacity=".42"/>
<g class="pl-body">
<g class="pl-cape"><path d="M40 58 Q22 96 10 152 Q20 147 27 153 Q36 147 45 152 Q56 146 66 151 L80 64Z" fill="url(#plCape)" stroke="${LN}" stroke-width="1.4"/><path d="M40 58 Q23 96 11 151" stroke="${BR}" stroke-width="3" fill="none" opacity=".85"/>
  <animateTransform attributeName="transform" type="skewX" values="0;-1.6;0;1;0" dur="5s" repeatCount="indefinite"/></g>
<path d="M44 108 L42 152 L62 152 L64 108Z" fill="url(#plA)" stroke="${LN}" stroke-width="1.6"/><path d="M76 108 L76 152 L96 152 L94 108Z" fill="url(#plA)" stroke="${LN}" stroke-width="1.6"/>
<path d="M42 124 Q53 118 64 124 L63 134 Q53 130 43 134Z" fill="url(#plR2)" stroke="${LN}" stroke-width="1.2"/><path d="M76 124 Q86 118 95 124 L95 134 Q86 130 76 134Z" fill="url(#plR2)" stroke="${LN}" stroke-width="1.2"/>
<path d="M38 150 H64 Q66 150 66 153 V160 H36 V154 Q36 150 38 150Z M74 150 H98 Q101 150 101 154 V160 H72 V153 Q72 150 74 150Z" fill="${O2}" stroke="${LN}" stroke-width="1.4"/><path d="M38 154 H64 M75 154 H99" stroke="${R2}" stroke-width="1.4"/>
<path d="M56 106 L54 142 L60 138 L64 144 L70 136 L76 144 L80 138 L86 142 L84 106Z" fill="${BR}" stroke="#3a1414" stroke-width="1.2"/><path d="M62 110 L60 136 M78 110 L80 136" stroke="#4e1f1e" stroke-width="1"/>
<path d="M30 72 Q22 92 26 110" stroke="url(#plA)" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M30 72 Q22 92 26 110" stroke="${LN}" stroke-width="1.2" fill="none" opacity=".5"/>
<ellipse cx="25" cy="90" rx="7" ry="5.5" fill="url(#plR2)" stroke="${LN}" stroke-width="1.2"/><path d="M19 100 Q28 96 37 100 L36 112 Q28 116 20 112Z" fill="${O2}" stroke="${LN}" stroke-width="1.4"/><path d="M20 104 Q28 101 36 104" stroke="${R2}" stroke-width="1.3" fill="none"/>
${hammer}
<path d="M36 58 Q70 46 104 58 L100 110 Q70 116 40 110Z" fill="url(#plA)" stroke="${LN}" stroke-width="2.2" stroke-linejoin="round"/>
<path d="M48 61 Q70 54 92 61 L90 84 Q70 94 50 84Z" fill="url(#plR2)" stroke="${LN}" stroke-width="1.6"/>
<path d="M52 63 Q70 58 88 63 L87 70 Q70 66 53 70Z" fill="#d6d4c8" opacity=".35"/>
<path d="M70 57 V91" stroke="#4a4a44" stroke-width="1.3"/>
<path d="M46 92 Q70 100 94 92 M45 99 Q70 107 95 99" stroke="#0e1114" stroke-width="1.4" fill="none"/><path d="M46 93.5 Q70 101.5 94 93.5" stroke="#4e5660" stroke-width="1" fill="none"/>
<g class="pl-gold"><path d="M60 64 L64 72 L60 78 L66 86 L63 94" stroke="${O}" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M60 64 L64 72 L60 78 L66 86 L63 94" stroke="${G}" stroke-width="1.6" fill="none" stroke-linejoin="round"/>
  <path d="M80 66 L77 74 L82 79" stroke="${O}" stroke-width="2.6" fill="none"/><path d="M80 66 L77 74 L82 79" stroke="${G}" stroke-width="1.3" fill="none"/>
  <animate attributeName="opacity" values=".55;1;.55" dur="3.2s" repeatCount="indefinite"/></g>
<circle cx="76" cy="92" r="2.2" fill="#14181c"/><circle cx="57" cy="72" r="1.6" fill="#14181c"/>
<rect x="40" y="104" width="60" height="7" rx="2" fill="#2a2420" stroke="${LN}" stroke-width="1.2"/><rect x="64" y="102.5" width="12" height="10" rx="2" fill="${R2}" stroke="${LN}" stroke-width="1"/><path d="M70 104.5 V110.5" stroke="${G}" stroke-width="1.6"/>
<path d="M14 58 Q20 38 48 40 Q62 43 65 55 L62 66 Q40 70 18 72 Q12 66 14 58Z" fill="url(#plR2)" stroke="${LN}" stroke-width="2" stroke-linejoin="round"/>
<path d="M18 50 Q28 42 48 44 Q58 47 60 53" stroke="#dcdacd" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>
<path d="M16 66 Q38 66 62 60 L60 72 Q40 78 19 79 Q15 74 16 66Z" fill="url(#plA)" stroke="${LN}" stroke-width="1.6" stroke-linejoin="round"/><path d="M17 69 Q38 69 61 63" stroke="${R2}" stroke-width="1.2" fill="none"/>
<path d="M19 76 Q38 77 59 70 L57 80 Q40 85 22 84Z" fill="url(#plA)" stroke="${LN}" stroke-width="1.4" stroke-linejoin="round"/><path d="M20 79 Q38 80 58 73" stroke="${R2}" stroke-width="1" fill="none"/>
<circle cx="22" cy="58" r="1.4" fill="#3a3a34"/><circle cx="36" cy="49" r="1.4" fill="#3a3a34"/><circle cx="52" cy="48" r="1.4" fill="#3a3a34"/>
<path d="M28 56 q3 3 7 2" stroke="#55544c" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M44 60 l4 -3" stroke="#55544c" stroke-width="1.3" stroke-linecap="round"/>
<path d="M38 44 L42 50 L39 55 L43 59" stroke="${O}" stroke-width="2.6" fill="none"/><path d="M38 44 L42 50 L39 55 L43 59" stroke="${G}" stroke-width="1.3" fill="none" class="pl-gold"/>
<path d="M84 54 Q96 46 108 54 L106 68 Q96 72 86 68Z" fill="url(#plA)" stroke="${LN}" stroke-width="1.8"/><path d="M86 56 Q96 50 106 56 L105 61 Q96 58 87 62Z" fill="url(#plR2)" stroke="${LN}" stroke-width="1"/>
${th(1, [[24, 44, -40, 8, 2.2], [34, 40, -12, 9, 2.2], [46, 40, 10, 8, 2], [96, 48, 0, 7, 1.8]])}
${th(2, [[18, 52, -70, 10, 2.4], [56, 44, 30, 9, 2.2], [88, 50, -20, 8, 2], [104, 50, 25, 8, 2], [22, 98, -100, 9, 2.4]])}
${th(3, [[19, 50, -58, 20, 3.4], [30, 42, -32, 24, 3.6], [44, 40, -8, 22, 3.4], [15, 66, -88, 16, 3], [20, 86, -115, 14, 2.8]])}
<path d="M54 24 Q54 12 70 11 Q86 12 86 24 L87 50 Q78 58 70 58 Q62 58 53 50Z" fill="url(#plA)" stroke="${LN}" stroke-width="2.2" stroke-linejoin="round"/>
<path d="M58 26 Q70 20 84 26 L84 48 Q77 53 70 53 Q63 53 58 48Z" fill="url(#plR2)" stroke="${LN}" stroke-width="1.4"/>
<rect x="59" y="33" width="26" height="4.4" rx="1.4" fill="#0a0c0e"/><rect x="60" y="34.2" width="24" height="2" rx="1" fill="${G}" opacity=".55" class="pl-gold"><animate attributeName="opacity" values=".3;.75;.3" dur="3.2s" repeatCount="indefinite"/></rect>
<path d="M70 37 V50" stroke="#0a0c0e" stroke-width="2.4"/><path d="M64 42 h1.6 M64 46 h1.6 M75 42 h1.6 M75 46 h1.6" stroke="#0a0c0e" stroke-width="1.6"/>
<path d="M66 13 L68 20 L65 24" stroke="${G}" stroke-width="1.2" fill="none" class="pl-gold"/><path d="M80 15 l2 5" stroke="#4a4a42" stroke-width="1.2"/>
<path d="M60 52 Q70 60 80 52 L82 58 Q70 64 58 58Z" fill="${O2}" stroke="${LN}" stroke-width="1.2"/>
</g>
${shield}
<path d="M80 82 Q84 78 90 79 L92 82 L91 86 L92 90 L90 93 Q84 94 80 90Z" fill="${O2}" stroke="${LN}" stroke-width="1.3" stroke-linejoin="round"/><path d="M88 80 V92 M85 81 V92" stroke="#4e5660" stroke-width="1"/>
${th(1, [[106, 47, -5, 7, 1.8], [120, 51, 8, 7, 1.8]])}
${th(2, [[132, 62, 80, 9, 2.2], [132, 92, 90, 10, 2.4], [130, 118, 100, 9, 2.2], [85, 108, -90, 8, 2], [92, 50, -15, 8, 2]])}
${th(3, [[112, 47, 4, 14, 3], [133, 76, 78, 15, 3], [129, 128, 120, 13, 3], [85, 126, -110, 12, 2.6]])}
</svg>`;
SPEC_ART.templar = svg; try { SPEC_ART_BASE.templar = svg; } catch(e){}
})();
