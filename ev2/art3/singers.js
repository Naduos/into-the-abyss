/* Singer im Spielstil: Melody (Fee) (Diss Rapper, Pop Idol: ev2/art4/) – nach Referenzbildern 2026-11-30 */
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
})();
