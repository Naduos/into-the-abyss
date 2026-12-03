/* Tidecaller im Spielstil (Vorbild Druide) */
(() => {
const {sv, lg, shadow, face, arm, chain} = A3;
const DK = '#120e08';
/* ---------- Tidecaller: tropfendes Gewand, Saum löst sich in Wellen auf ---------- */
{
const SK = '#6ac0b0', W = '#8ae8ff';
const drop = (x, y, d, b) => `<path d="M${x} ${y} q1.8 2.8 0 4.4 q-1.8 -1.6 0 -4.4Z" fill="${W}"><animateTransform attributeName="transform" type="translate" values="0 0;0 ${d}" dur="1.6s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="1.6s" begin="${b}s" repeatCount="indefinite"/></path>`;
const wave = (y, ph, op, dur, c) => `<path d="M-38 ${y} q6 -6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 V${y + 14} H-38Z" fill="${c}" opacity="${op}"><animateTransform attributeName="transform" type="translate" values="${ph} 0;${ph - 24} 0" dur="${dur}s" calcMode="linear" repeatCount="indefinite"/></path>`;
const defs = lg('tdRb', '#2a8a9a', '#0e3a48') + `<clipPath id="tdHem"><path d="M31 126 Q62 132 93 126 Q100 144 92 156 Q62 164 32 156 Q24 144 31 126Z"/></clipPath>`;
const body = `${shadow(44)}
<path d="M44 66 Q34 104 32 132 L92 132 Q90 104 80 66Z" fill="url(#tdRb)" stroke="${DK}" stroke-width="2"/>
<path d="M36 120 Q62 126 88 120 L90 134 Q62 140 34 134Z" fill="#14505e"/>
<path d="M44 66 Q38 100 34 130 M80 66 Q86 100 90 130" stroke="${W}" stroke-width="1" fill="none" opacity=".35"/>
<g fill="none" stroke="${W}" stroke-width="1.4" opacity=".7"><path d="M42 112 q5 -4 10 0 t10 0 t10 0 t10 0 t10 0"/><path d="M46 100 q4 -3 8 0 t8 0 t8 0 t8 0" opacity=".6"/></g>
<path d="M46 94 Q62 100 78 94 L79 100 Q62 106 45 100Z" fill="#d8b860" stroke="${DK}" stroke-width="1.2"/>
<path d="M58 100 Q57 92 62 90 Q67 92 66 100Z" fill="#f4d8c8" stroke="${DK}" stroke-width="1"/>
<g clip-path="url(#tdHem)" class="td-hem">${wave(130, 0, .95, 2.4, '#3ab8d8')}${wave(138, -12, .8, 3.2, '#8ae8ff')}${wave(146, -6, .6, 4, '#1a8aa8')}</g>
<ellipse cx="62" cy="156" rx="40" ry="4.5" fill="${W}" opacity=".22"/>
<g class="td-armL">${arm('M46 74 Q34 90 36 106', '#1a6a7a', 10)}<path d="M30 102 Q34 112 42 108" fill="#0e3a48" stroke="${DK}" stroke-width="1.2"/><circle cx="37" cy="108" r="5" fill="${SK}"/>${drop(34, 112, 40, 0)}${drop(40, 114, 38, .8)}</g>
<path d="M57 74 h10 v6 h-10Z" fill="${SK}"/>
${face({skin:SK, glow:'#d8fff0', noBrow:true, noBlush:true, mouth:''})}
<g transform="translate(62 68)"><g class="td-beard"><animateTransform attributeName="transform" type="skewX" values="0;3;0;-3;0" dur="3.2s" repeatCount="indefinite"/><g transform="translate(-62 -68)">
  ${[54, 59, 65, 70].map((x, i) => `<path d="M${x} 68 Q${x + (i % 2 ? 4 : -4)} 78 ${x + (i % 2 ? -1 : 1)} 88" stroke="#2a6a62" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x} 68 Q${x + (i % 2 ? 4 : -4)} 78 ${x + (i % 2 ? -1 : 1)} 88" stroke="${SK}" stroke-width="3" fill="none" stroke-linecap="round"/>`).join('')}</g></g></g>
<path d="M46 62 Q42 40 62 38 Q82 40 78 62 Q76 50 62 48 Q48 50 46 62Z" fill="#1a6a7a" stroke="${DK}" stroke-width="1.6"/>
<path class="td-crown" d="M48 44 L50 28 L55 40 L59 24 L63 38 L68 25 L70 40 L75 30 L76 44 Q62 36 48 44Z" fill="#e8442a" stroke="${DK}" stroke-width="1.4"/>
${drop(76, 54, 26, .4)}
<g class="td-armR">${arm('M78 74 Q88 88 92 100', '#1a6a7a', 10)}<path d="M86 96 Q92 106 98 102" fill="#0e3a48" stroke="${DK}" stroke-width="1.2"/>
  <g class="td-trident"><path d="M98 30 L98 156" stroke="#7a5a1a" stroke-width="4" stroke-linecap="round"/><path d="M98 30 L98 156" stroke="#d8b860" stroke-width="2"/>
    <path d="M90 34 Q90 22 92 16 L94 28 Q96 30 98 30 Q100 30 102 28 L104 16 Q106 22 106 34 Q102 38 98 38 Q94 38 90 34Z" fill="#d8b860" stroke="${DK}" stroke-width="1.3"/><path d="M96 28 L98 10 L100 28Z" fill="#d8b860" stroke="${DK}" stroke-width="1.1"/>
    <circle cx="98" cy="42" r="4.4" fill="${W}" stroke="${DK}" stroke-width="1.2"/><circle cx="98" cy="42" r="9" fill="${W}" opacity=".25"><animate attributeName="r" values="7;10;7" dur="2.4s" repeatCount="indefinite"/></circle></g>
  <circle cx="96" cy="102" r="5" fill="${SK}"/>${drop(94, 108, 46, 1.1)}</g>
${drop(50, 80, 50, .2)}${drop(76, 86, 44, 1.3)}`;
SPEC_ART.tidecaller = sv(body, defs, 1.1); try { SPEC_ART_BASE.tidecaller = SPEC_ART.tidecaller; } catch(e){}
}
})();
