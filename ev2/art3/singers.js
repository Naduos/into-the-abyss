/* Singer im Spielstil: Melody (Fee), Diss Rapper, Pop Idol – nach Referenzbildern 2026-11-30 */
(() => {
const {sv, lg, shadow, face, arm} = A3;
const DK = '#14101a';
/* Glied mit dunkler Kontur (Stil der übrigen Figuren) */
const limb = (d, col, w, hx, hy, ol = DK) => `<path d="${d}" stroke="${ol}" stroke-width="${w + 2.2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${arm(d, col, w)}${hx != null ? `<circle cx="${hx}" cy="${hy}" r="4.8" fill="${col}" stroke="${ol}" stroke-width="1.1"/>` : ''}`;
const strand = (d, fill, w, ol = DK) => `<path d="${d}" stroke="${ol}" stroke-width="${w + 2.4}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${fill}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const eyes = (cy, iris, cls = '') => [56, 68].map((x, i) => `<g class="${cls}${cls ? (i ? 'R' : 'L') : ''}"><ellipse cx="${x}" cy="${cy}" rx="2.7" ry="3.3" fill="#fff" stroke="${DK}" stroke-width=".9"/><ellipse cx="${x + .3}" cy="${cy + .4}" rx="2" ry="2.6" fill="${iris}"/><circle cx="${x + .4}" cy="${cy + .6}" r="1" fill="${DK}"/><circle cx="${x + 1}" cy="${cy - .6}" r=".8" fill="#fff"/><path d="M${x - 3.4} ${cy - 2.4} Q${x} ${cy - 4.8} ${x + 3.4} ${cy - 2.4}" stroke="${DK}" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>`).join('');
/* ---------- Melody: zierliche Fee, mehr Haar als Körper (bodenlanges Blondhaar), Blätterkleid, Blattschuhe, schwebend ---------- */
{
const SK = '#f6d6be', HL = '#fff6c8', HS = '#b8862a';
const defs = lg('a3mH', '#fff0a8', '#e0a83a') + lg('a3mD', '#b0ec84', '#3a9a3a') + lg('a3mL', '#c8f49a', '#4aa83a') + `<radialGradient id="a3mW" cx=".3" cy=".6" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#9af0d0" stop-opacity=".1"/></radialGradient>`;
const leaf = (d, v) => `<path d="${d}" fill="url(#a3mL)" stroke="${DK}" stroke-width="1.2" stroke-linejoin="round"/><path d="${v}" stroke="#2a6a1a" stroke-width=".8" fill="none" opacity=".7"/>`;
const thin = (d, hx, hy) => `<path d="${d}" stroke="${DK}" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${SK}" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="2.6" fill="${SK}" stroke="${DK}" stroke-width="1"/>`;
const shoe = x => `<path d="M${x - 3} 138.4 h6 v2.6 q0 3.6 -3 4.4 q-3 -.8 -3 -4.4Z" fill="url(#a3mL)" stroke="${DK}" stroke-width="1.1" stroke-linejoin="round"/><circle cx="${x}" cy="139.4" r="1.2" fill="#ffe0f0" stroke="${DK}" stroke-width=".6"/>`;
const body = `<ellipse class="a3-sh sgm-shadow" cx="62" cy="158" rx="22" ry="4.2" fill="#000" opacity=".3"><animate attributeName="rx" values="22;18;22;18;22" dur="6s" repeatCount="indefinite"/></ellipse>
<g class="sgm-float"><animateTransform attributeName="transform" type="translate" values="0 0;-6 -5;0 -1;6 -5;0 0" dur="6s" repeatCount="indefinite"/>
<circle cx="62" cy="102" r="42" fill="#eaffb0" opacity=".1"/>
<g class="sgm-wings"><g class="sgm-wingL"><path d="M54 94 Q30 70 20 82 Q14 96 34 100 Q22 110 30 120 Q42 121 54 100Z" fill="url(#a3mW)" stroke="#5ab89a" stroke-width="1.2"/><animateTransform attributeName="transform" type="rotate" values="0 52 96;-9 52 96;0 52 96" dur=".55s" repeatCount="indefinite"/></g>
  <g class="sgm-wingR"><path d="M70 94 Q94 70 104 82 Q110 96 90 100 Q102 110 94 120 Q82 121 70 100Z" fill="url(#a3mW)" stroke="#5ab89a" stroke-width="1.2"/><animateTransform attributeName="transform" type="rotate" values="0 72 96;9 72 96;0 72 96" dur=".55s" repeatCount="indefinite"/></g></g>
<g class="sgm-hairback"><g>
  <path d="M47 64 Q36 80 37 108 Q37 134 32 152 L37 149 L41 155 L46 150 L51 156 L56 151 L62 157 L68 151 L73 156 L78 150 L83 155 L87 149 L92 152 Q87 134 87 108 Q88 80 77 64 Q72 56 62 56 Q52 56 47 64Z" fill="url(#a3mH)" stroke="${DK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M42 86 Q39 118 41 148 M48 96 Q45 124 48 150 M76 96 Q79 124 76 150 M82 86 Q85 118 83 148 M62 132 V154" stroke="${HS}" stroke-width="1.1" fill="none" opacity=".6"/>
  <path d="M45 76 Q41 104 43 134 M79 76 Q83 104 81 134" stroke="${HL}" stroke-width="1.5" fill="none" opacity=".7"/></g></g>
<g class="sgm-body">
<path d="M59.4 124 L59 139 M64.6 124 L65 139" stroke="${DK}" stroke-width="5.6" stroke-linecap="round"/><path d="M59.4 124 L59 139 M64.6 124 L65 139" stroke="${SK}" stroke-width="3.6" stroke-linecap="round"/>
${shoe(59)}${shoe(65)}
<path d="M55 89 Q62 87 69 89 L70 103 Q76 112 79 122 L75 120 L72 127 L67 121 L62 128 L57 121 L52 127 L49 120 L45 122 Q48 112 54 103Z" fill="url(#a3mD)" stroke="${DK}" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M62 106 V126 M57 109 L53 124 M67 109 L71 124" stroke="#2a6a1a" stroke-width=".9" fill="none" opacity=".6"/>
<path d="M54 103 Q62 106 70 103" stroke="#2a6a1a" stroke-width="1.3" fill="none"/><path d="M58.5 89 L62 94 L65.5 89" stroke="#2a6a1a" stroke-width="1.1" fill="none"/>
${thin('M55.6 92 Q50.4 104 50.6 116', 50.6, 117.4)}${thin('M68.4 92 Q73.6 104 73.4 116', 73.4, 117.4)}
${leaf('M56 88 Q48 87 45.6 94 Q51 96.6 55 93.6Z', 'M55 89.4 Q50 91 47 94')}${leaf('M68 88 Q76 87 78.4 94 Q73 96.6 69 93.6Z', 'M69 89.4 Q74 91 77 94')}
<path d="M59.4 82 h5.2 v7 h-5.2Z" fill="${SK}"/><path d="M59.4 84.6 h5.2 v2 h-5.2Z" fill="#d8a888" opacity=".5"/>
${face({cy:72, rx:12, ry:13.5, blush:true, skin:SK, stroke:'#cf9f80', eye:'#1a9a90', brow:'#c8922e', mouth:'<ellipse cx="62" cy="81" rx="1.8" ry="1.5" fill="#c0505a"><animate attributeName="ry" values="1.5;2.2;1.1;2;1.5" dur="1.6s" repeatCount="indefinite"/></ellipse>'})}${eyes(72.4, '#1aa89c')}
</g>
<g class="sgm-hairfront"><path d="M49.4 76 Q45 56 62 55 Q79 56 74.6 76 Q74 66 69 61 Q66 60 62 57 Q58 60 55 61 Q50 66 49.4 76Z" fill="url(#a3mH)" stroke="${DK}" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M55 58.6 Q62 56.6 69 58.6" stroke="${HL}" stroke-width="1.5" fill="none" opacity=".9"/></g>
<g class="sgm-notes" fill="#fff0a0" stroke="#a87a2a" stroke-width=".6"><g><path d="M92 74 v-9 l5 -1.5 v8" stroke="#e8c050" stroke-width="1.4" fill="none"/><ellipse cx="90.6" cy="74.4" rx="2.2" ry="1.6"/><ellipse cx="95.6" cy="72.4" rx="2.2" ry="1.6"/><animateTransform attributeName="transform" type="translate" values="0 6;6 -10;12 -22" dur="3.2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="3.2s" repeatCount="indefinite"/></g></g>
</g>`;
SPEC_ART.melody = sv(body, defs); try { SPEC_ART_BASE.melody = SPEC_ART.melody; } catch(e){}
}
/* ---------- Diss Rapper ---------- */
{
const SK = '#a8704a', H = '#2e3138', HD = '#14161a';
const body = `${shadow(46)}<g transform="translate(62 157) scale(1.18) translate(-62 -157)">
<g class="sgr-legs">
<path d="M44 112 Q40 132 38 150 L58 150 Q60 132 62 116Z M62 116 Q64 132 66 150 L86 150 Q84 132 80 112Z" fill="#3a5a8a" stroke="#14203a" stroke-width="1.8"/>
<path d="M42 134 Q50 138 58 134 M66 136 Q74 140 82 134" stroke="#24406a" stroke-width="1.4" fill="none"/><path d="M52 118 L50 146 M74 118 L76 146" stroke="#6a8ab8" stroke-width="1" opacity=".6"/>
<path d="M34 148 h24 q3 0 3 4 v4 h-29 v-4 q0 -4 2 -4Z M64 148 h24 q3 0 3 4 v4 h-29 v-4 q0 -4 2 -4Z" fill="#f4f4f0" stroke="#3a3a3a" stroke-width="1.5"/><path d="M42 151 l8 -2 M72 151 l8 -2" stroke="#ff7a3a" stroke-width="2"/></g>
<g class="sgr-up"><animateTransform attributeName="transform" type="translate" values="0 0;0 1.2;0 0" dur="1.24s" repeatCount="indefinite"/>
<path d="M40 74 Q62 66 84 74 Q90 96 84 118 Q62 124 40 118 Q34 96 40 74Z" fill="${H}" stroke="${HD}" stroke-width="2"/>
<path d="M48 98 H76 L74 112 H50Z" fill="#24262c" stroke="${HD}" stroke-width="1.2"/><path d="M44 114 Q62 120 80 114" stroke="${HD}" stroke-width="3" fill="none"/>
<path d="M58 82 L62 88 L66 82 L64 92 L60 92Z" fill="#ff7a3a"/><path d="M56 76 Q55 86 54 92 M68 76 Q69 86 70 90" stroke="#ff7a3a" stroke-width="1.4" fill="none"/>
<path d="M52 78 Q62 88 72 78" stroke="#e8c24a" stroke-width="2.4" fill="none"/><circle cx="62" cy="86" r="3" fill="#e8c24a" stroke="#8a6a10"/>
<g class="sgr-point">${arm('M82 80 Q96 80 108 80', H, 11)}<path d="M104 74 v12" stroke="${HD}" stroke-width="2"/><path d="M110 78 q5 -1.2 10 0 q2 1.5 0 3 h-10Z" fill="${SK}" stroke="#3a1a08"/><circle cx="109.6" cy="81.4" r="4.4" fill="${SK}"/>
  <animateTransform attributeName="transform" type="rotate" values="0 82 80;-3 82 80;0 82 80;2 82 80;0 82 80" dur="2.48s" repeatCount="indefinite"/></g>
<g class="sgr-head">
<path d="M42 66 Q40 36 62 34 Q84 36 82 66 Q80 78 74 80 L50 80 Q44 78 42 66Z" fill="${H}" stroke="${HD}" stroke-width="2"/>
<path d="M57 74 h10 v6 h-10Z" fill="${SK}"/>
${face({skin:SK, eye:'#1a0c04', brow:'#1a0c04', bt:2, noBlush:true, mouth:'<ellipse class="sgr-mouth" cx="62" cy="72" rx="3" ry="1.4" fill="#3a1208"><animate attributeName="ry" values="1.4;2.4;.8;2.2;1.4" dur="1.24s" repeatCount="indefinite"/></ellipse>'})}
<path d="M46 52 Q48 36 62 36 Q76 36 78 52 Z" fill="#ff7a3a" stroke="#6a1a08" stroke-width="1.6"/><path d="M74 50 Q88 48 94 52 Q90 56 76 55Z" fill="#c43a12" stroke="#5a1406" stroke-width="1.4"/>
<path d="M46 52 H78 V56 H46Z" fill="#000" opacity=".25"/><circle cx="62" cy="37" r="1.8" fill="#a8300e"/>
<path d="M44 58 Q42 72 50 80 M80 58 Q82 72 74 80" stroke="${HD}" stroke-width="1.6" fill="none"/></g>
<g class="sgr-micarm"><path d="M45 82 Q42 96 54 97 Q64 97 70 88" stroke="${HD}" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${arm('M45 82 Q42 96 54 97 Q64 97 70 88', H, 10.6)}<path d="M64 89 l5 4" stroke="${HD}" stroke-width="1.6"/>
  <g class="sgr-mic"><path d="M69.2 75.4 L73 86" stroke="#0a0a0e" stroke-width="6" stroke-linecap="round"/><path d="M69.2 75.4 L73 86" stroke="#2a2a30" stroke-width="4" stroke-linecap="round"/><path d="M68.4 77 l4.4 -1.4" stroke="#6a6e78" stroke-width="1.6"/>
    <circle cx="68" cy="72" r="4.6" fill="#b8bcc4" stroke="#3a3a44" stroke-width="1.4"/><path d="M64.6 70.8 h6.8 M64.6 73.4 h6.8" stroke="#6a6e78" stroke-width=".8"/></g>
  <circle cx="72" cy="84" r="4.8" fill="${SK}" stroke="#3a1a08" stroke-width=".8"/><path d="M69.4 82.6 h4.6 M69.6 85.2 h4.4" stroke="#3a1a08" stroke-width=".7" opacity=".7"/></g>
<g class="sgr-waves" fill="none" stroke="#ffb070" stroke-width="1.6" stroke-linecap="round"><path d="M80 62 Q84 67 80 72"><animate attributeName="opacity" values="0;1;0" dur="1.24s" repeatCount="indefinite"/></path><path d="M85 58 Q91 67 85 76"><animate attributeName="opacity" values="0;0;1;0" dur="1.24s" repeatCount="indefinite"/></path></g>
</g></g>`;
SPEC_ART.dissrapper = sv(body); try { SPEC_ART_BASE.dissrapper = SPEC_ART.dissrapper; } catch(e){}
}
/* ---------- Pop Idol: langes schwarzes Haar mit Blauschimmer, Pastell-Holo-Outfit, Plateaustiefel, Hand an der Hüfte ---------- */
{
const SK = '#f6d2bc', PK = '#ffa8dc', CY = '#7ad8ff', HS = '#8a8af0';
const star = (x, y, r, c = '#fff4b0') => `<path transform="translate(${x} ${y})" d="${[...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; return (i ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr).toFixed(1); }).join(' ')}Z" fill="${c}" stroke="${DK}" stroke-width="1.1" stroke-linejoin="round"/>`;
const defs = lg('a3pHair', '#3a3260', '#0e0a18') + lg('a3pBt', '#ffffff', '#e4d8ff') + lg('a3pMic', '#f4fbff', '#a8d8ff')
  + `<linearGradient id="a3pTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ac4ee"/><stop offset=".5" stop-color="#c88ad8"/><stop offset="1" stop-color="#7ad0c0"/></linearGradient><linearGradient id="a3pHolo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d4f4ff"/><stop offset=".35" stop-color="#ffd6f2"/><stop offset=".65" stop-color="#dcd2ff"/><stop offset="1" stop-color="#c4fff0"/></linearGradient>`;
const body = `${shadow(40)}<g transform="translate(62 157) scale(1.12) translate(-62 -157)">
<g class="sgp-body"><animateTransform attributeName="transform" type="translate" values="0 0;0 -1;0 0" dur="2.6s" repeatCount="indefinite"/>
<g class="sgp-hairback"><path d="M45 50 Q28 68 32 100 Q34 118 26 130 Q40 134 46 122 Q50 110 50 90 L74 90 Q74 110 78 122 Q84 134 98 130 Q90 118 92 100 Q96 68 79 50Z" fill="url(#a3pHair)" stroke="${DK}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M38 74 Q34 98 36 118 M86 74 Q90 98 88 118" stroke="${HS}" stroke-width="1.6" fill="none" opacity=".75"/><path d="M42 84 Q40 104 42 122 M82 84 Q84 104 82 122" stroke="#c09af0" stroke-width="1" fill="none" opacity=".55"/></g>
<path d="M56 120 L55.4 136 M68 120 L68.6 136" stroke="${DK}" stroke-width="8.4" stroke-linecap="round"/><path d="M56 120 L55.4 136 M68 120 L68.6 136" stroke="${SK}" stroke-width="6.4" stroke-linecap="round"/>
<path d="M49 132 Q55 130 61 132 L62 143 L47 143Z M63 132 Q69 130 75 132 L77 143 L62 143Z" fill="url(#a3pBt)" stroke="${DK}" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M45 145 Q45 141 50 141 L60 141 Q64 141 64 145 L64.6 156 L43.6 156Z M62 145 Q62 141 66 141 L76 141 Q81 141 81 145 L82.4 156 L61.4 156Z" fill="#f2ecff" stroke="${DK}" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M44.2 148.4 h20 M61.6 148.4 h20.6" stroke="${PK}" stroke-width="2"/><path d="M44 152.4 h20.4 M61.4 152.4 h21" stroke="${CY}" stroke-width="1.6"/>
<path d="M49 132.6 Q55 130.6 61 132.6 M63 132.6 Q69 130.6 75 132.6" stroke="${PK}" stroke-width="2.4" fill="none"/><path d="M52 135.4 h6 M52 138.2 h6 M66 135.4 h6 M66 138.2 h6" stroke="${CY}" stroke-width="1.2"/>
<path d="M48 101 Q62 98 76 101 L86 122 Q74 126 62 124 Q50 126 38 122Z" fill="url(#a3pHolo)" stroke="${DK}" stroke-width="2" stroke-linejoin="round"/>
<path d="M51 104 L45 123 M56 103 L54 125 M62 103 V124 M68 103 L70 125 M73 104 L79 123" stroke="#a898d8" stroke-width="1.1" opacity=".8"/>
<path d="M42 118 Q50 121 58 118 M66 118 Q74 121 82 118" stroke="#fff" stroke-width="1.3" fill="none" opacity=".8"/>
<path d="M52 87 Q62 90 72 87 L73 102 Q62 104 51 102Z" fill="${SK}"/><circle cx="62" cy="97" r=".9" fill="#b88a74"/>
<path d="M47 101.4 Q62 104.4 77 101.4" stroke="${DK}" stroke-width="3.2" fill="none"/><path d="M47 101.4 Q62 104.4 77 101.4" stroke="#d8dce8" stroke-width="2" fill="none" stroke-dasharray="2.2 1"/>
<path d="M70 103 v3" stroke="#d8dce8" stroke-width="1"/><circle cx="70" cy="107" r="1.6" fill="${PK}" stroke="${DK}" stroke-width=".7"/>
<path d="M53 74 L55 67 M71 74 L69 67" stroke="${DK}" stroke-width="3.6"/><path d="M53 74 L55 67 M71 74 L69 67" stroke="#eef4ff" stroke-width="2"/>
<path d="M47 75 Q62 71 77 75 L77 88 Q62 92 47 88Z" fill="url(#a3pTop)" stroke="${DK}" stroke-width="2" stroke-linejoin="round"/>
<path d="M51 80 Q56 77 61 81 M64 80 Q69 77 74 81" stroke="#fff" stroke-width="1.4" fill="none" opacity=".9"/><path d="M48 86 Q62 90 76 86" stroke="${PK}" stroke-width="1.4" fill="none" opacity=".8"/>
<g class="sgp-hiparm">${limb('M48 77 Q34 86 38 96 Q42 102 48 101', SK, 6.4, 48, 101)}<path d="M35.4 91 l6.4 2.6" stroke="${PK}" stroke-width="2.6" stroke-linecap="round"/></g>
<path d="M57 70 h10 v6 h-10Z" fill="${SK}"/>
<g class="sgp-head">${face({cy:60, rx:12.4, ry:15, blush:true, skin:SK, eye:'#1aa0a0', brow:'#2a2040', mouth:'<g class="sgp-mouth-sing"><ellipse cx="62" cy="72" rx="2.2" ry="1.8" fill="#c04a70"><animate attributeName="ry" values="1.8;2.4;1.4;2.2;1.8" dur="1.6s" repeatCount="indefinite"/></ellipse></g><g class="sgp-mouth-smile" opacity="0"><path d="M57 71 Q62 76 67 71 Q62 73 57 71Z" fill="#c04a70"/></g>'})}${eyes(60.4, '#22b4b0', 'sgp-eye')}</g>
<g class="sgp-hairfront"><path d="M46 64 Q41 39 62 39 Q83 39 78 64 Q77 52 71 47 Q66 52 60 50 Q57 48 55 49 Q49 52 48 58Z" fill="url(#a3pHair)" stroke="${DK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M52 43.6 Q62 40.6 72 43.6" stroke="${HS}" stroke-width="1.8" fill="none" opacity=".9"/>
  ${strand('M47 57 Q42 78 45 98', '#1e1830', 4.6)}${strand('M77 57 Q82 76 80 92', '#1e1830', 4.6)}<path d="M46 64 Q43 80 45 94" stroke="${HS}" stroke-width="1" fill="none" opacity=".7"/></g>
<g class="sgp-micarm">${limb('M77 76 Q89 86 85 94 Q79 92 74 86', SK, 6.4)}
  <g class="sgp-mic"><path d="M69.6 75.4 L73 86" stroke="${DK}" stroke-width="6.2" stroke-linecap="round"/><path d="M69.6 75.4 L73 86" stroke="#f6c8ec" stroke-width="4.2" stroke-linecap="round"/>
    <circle cx="68.6" cy="72.2" r="4.2" fill="url(#a3pMic)" stroke="${DK}" stroke-width="1.3"/><path d="M65.4 71.2 h6.4 M65.2 73.4 h6.8" stroke="#7aa8d8" stroke-width=".8"/><circle cx="67.2" cy="70.6" r="1" fill="#fff"/></g>
  <circle cx="72.8" cy="84" r="4.6" fill="${SK}" stroke="${DK}" stroke-width="1.1"/></g>
<g opacity=".9">${[[98, 54, 0, '#fff4b0'], [24, 70, .8, PK], [104, 100, 1.6, CY]].map(([x, y, b, c]) => `<g>${star(x, y, 3, c)}<animate attributeName="opacity" values="0;1;0" dur="2.4s" begin="${b}s" repeatCount="indefinite"/></g>`).join('')}</g>
</g></g>`;
SPEC_ART.popidol = sv(body, defs); try { SPEC_ART_BASE.popidol = SPEC_ART.popidol; } catch(e){}
}
})();
