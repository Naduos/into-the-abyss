/* Runebinder, Soulforger, Tidecaller im Spielstil (Vorbild Druide) */
(() => {
const {sv, lg, shadow, face, arm, chain} = A3;
const DK = '#120e08';
/* ---------- Runebinder: Gelehrter, großes schwebendes Buch, Runen als leuchtende Tätowierungen ---------- */
{
const V = '#c08aff', SK = '#e2b48e';
const rune = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -4 V4 M0 -1 L3 -4 M0 1 L-3 4" stroke="${V}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
const tat = c => `<g class="rb-tatt" style="filter:drop-shadow(0 0 1.5px ${V})">${c}<animate attributeName="opacity" values=".7;1;.7" dur="3s" repeatCount="indefinite"/></g>`;
const defs = lg('rbBk', '#8a3a2a', '#4a1a10') + lg('rbCoat', '#5a3a9a', '#2a1a52');
const body = `${shadow(42)}
<path d="M44 68 Q34 110 32 154 L92 154 Q90 110 80 68Z" fill="url(#rbCoat)" stroke="${DK}" stroke-width="2"/>
<path d="M54 70 L58 154 L66 154 L70 70Z" fill="#e8dcc0" stroke="${DK}" stroke-width="1.5"/>
<path d="M55 96 L69 96 L68 126 L56 126Z" fill="#5a2a5a" stroke="${DK}" stroke-width="1.2"/><circle cx="62" cy="102" r="1.4" fill="#e8c25a"/><circle cx="62" cy="110" r="1.4" fill="#e8c25a"/><circle cx="62" cy="118" r="1.4" fill="#e8c25a"/>
<path d="M44 68 Q38 110 34 152 M80 68 Q86 110 90 152" stroke="#e8c25a" stroke-width="1.8" fill="none"/>
<path d="M32 154 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 M66 154 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6" stroke="#8a6ad8" stroke-width="1.6" fill="none"/>
<g>${rune(40, 138)}${rune(84, 140)}${rune(86, 120, .8)}</g>
<path d="M48 126 H76 V132 H48Z" fill="#3a2418" stroke="${DK}" stroke-width="1"/><rect x="58" y="125" width="8" height="8" rx="1" fill="#e8c25a"/>
<g class="rb-armL">${arm('M46 76 Q34 92 36 110', '#4a2e86', 10)}${arm('M36 104 Q36 108 37 110', SK, 7)}<circle cx="37" cy="113" r="5" fill="${SK}"/>${tat(rune(36.5, 106, .7))}
  <g class="rb-quill"><path d="M38 116 L28 92" stroke="#4a3a2a" stroke-width="1.2"/><path d="M29 94 Q22 102 25 112 Q30 104 33 100Z" fill="#f4f0ff" stroke="#5a4a6a" stroke-width="1"/></g></g>
<path d="M57 74 h10 v6 h-10Z" fill="${SK}"/>
${face({skin:SK, eye:'#3a2a6a', brow:'#3a2a1a', mouth:''})}
<path d="M50 64 Q50 78 62 80 Q74 78 74 64 Q70 70 62 70 Q54 70 50 64Z" fill="#4a3a2a" stroke="${DK}" stroke-width="1.2"/><path d="M57 72 Q62 74 67 72" stroke="#b04a4a" stroke-width="1.6" fill="none"/>
<g fill="rgba(220,240,255,.25)" stroke="#3a2a1a" stroke-width="1.3"><circle cx="56" cy="60" r="4.4"/><circle cx="68" cy="60" r="4.4"/></g><path d="M60.4 60 H63.6" stroke="#3a2a1a" stroke-width="1.3"/>
<path d="M47 60 Q44 40 62 40 Q80 40 77 60 Q75 50 66 48 Q58 52 50 50 Q48 54 47 60Z" fill="#5a4a3a" stroke="${DK}" stroke-width="1.2"/>
${tat(`${rune(70, 50, .6)}<path d="M74 66 L76 70" stroke="${V}" stroke-width="1"/>`)}
<path d="M46 46 Q40 32 52 26 L72 26 Q84 32 78 46 Q62 40 46 46Z" fill="#4a2e86" stroke="${DK}" stroke-width="1.6"/><path d="M50 34 Q62 30 74 34" stroke="#e8c25a" stroke-width="1.5" fill="none"/>
<g class="rb-book"><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="3.4s" repeatCount="indefinite"/>
  <ellipse cx="102" cy="92" rx="26" ry="18" fill="${V}" opacity=".18"/>
  <path d="M80 84 Q91 78 102 84 Q113 78 124 84 L124 110 Q113 104 102 110 Q91 104 80 110Z" fill="url(#rbBk)" stroke="${DK}" stroke-width="2"/>
  <path d="M82 83 Q92 77 101 82 L101 106 Q92 101 82 106Z M103 82 Q112 77 122 83 L122 106 Q112 101 103 106Z" fill="#f8f0dc" stroke="#6a5a3a" stroke-width="1"/>
  <path class="rb-flip" d="M103 82 Q112 77 122 83 L122 106 Q112 101 103 106Z" fill="#f8f0dc" stroke="#6a5a3a" stroke-width="1" opacity="0"/>
  <path d="M85 88 h12 M85 92 h12 M85 96 h10 M106 88 h12 M106 100 h12" stroke="#a89a7a" stroke-width="1"/>
  <g style="filter:drop-shadow(0 0 2px ${V})">${rune(92, 100, 1.1)}${rune(113, 93, 1.2)}</g><path d="M102 82 V110" stroke="${DK}" stroke-width="1.4"/>
  <path d="M90 110 v8 l3 -3 l3 3 v-8" fill="#c83a3a" stroke="${DK}" stroke-width="1"/>
  <g fill="${V}">${[[92, 74, 0], [104, 70, 1], [116, 76, 2]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.4"><animate attributeName="cy" values="${y + 6};${y - 10}" dur="3s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="3s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g></g>
<g class="rb-armR">${arm('M78 76 Q88 88 92 100', '#4a2e86', 10)}${arm('M90 98 Q92 102 94 104', SK, 7)}<circle cx="95" cy="106" r="5" fill="${SK}"/>${tat(rune(91, 100, .7))}</g>`;
SPEC_ART.runebinder = sv(body, defs, 1.14); try { SPEC_ART_BASE.runebinder = SPEC_ART.runebinder; } catch(e){}
}
/* ---------- Soulforger: Schmiedin, Lederschürze, bloße Arme, Hammer über der Schulter, Geister-Amboss ---------- */
{
const SK = '#e2a882', GC = '#7ae8ff', OR = '#ff9a3a';
const defs = lg('sfAp', '#9a6234', '#5a3418') + lg('sfIr', '#a8b0ba', '#4e565e') + lg('sfGh', 'rgba(232,255,255,.9)', 'rgba(58,170,200,.35)');
const body = `${shadow(42)}
<g class="sf-anvil"><animateTransform attributeName="transform" type="translate" values="0 0;0 -4;0 0" dur="3.8s" repeatCount="indefinite"/>
  <ellipse cx="106" cy="124" rx="24" ry="18" fill="${GC}" opacity=".18"/>
  <path d="M88 116 H118 Q128 116 130 110 L122 124 H114 V130 H110 L116 138 H96 L102 130 H98 V124 Q88 124 88 116Z" fill="url(#sfGh)" stroke="#1a6a8a" stroke-width="1.6"/>
  <path d="M96 138 Q94 146 100 150 Q102 144 106 142 Q106 150 112 152 Q114 144 116 138Z" fill="${GC}" opacity=".35"><animate attributeName="opacity" values=".35;.1;.35" dur="2.2s" repeatCount="indefinite"/></path>
  <path d="M90 117 H118" stroke="#fff" stroke-width="1.2" opacity=".7"/></g>
<path d="M54 120 L51 140 M70 120 L73 140" stroke="#4a3a32" stroke-width="10" stroke-linecap="round"/>
<path d="M44 134 h12 l-1 22 h-14Z M68 134 h12 l2 22 h-14Z" fill="#2e2018"/><path d="M44 152 h12 M68 152 h13" stroke="#7a5a3a" stroke-width="2.4"/>
<path d="M45 106 L79 106 L82 124 Q62 128 42 124Z" fill="#4a3a32" stroke="${DK}" stroke-width="1.5"/>
<path d="M47 72 Q62 67 77 72 L77 108 L47 108Z" fill="#3a302c" stroke="${DK}" stroke-width="2"/>
<path d="M50 78 Q62 74 74 78 L76 108 Q80 124 78 140 Q62 144 46 140 Q44 124 48 108Z" fill="url(#sfAp)" stroke="${DK}" stroke-width="2"/>
<path d="M50 78 L46 70 M74 78 L78 70" stroke="#4a2a14" stroke-width="2.6"/>
<path d="M54 112 H70 V124 Q62 127 54 124Z" fill="#6a3c1c" stroke="${DK}" stroke-width="1.2"/><path d="M54 116 H70" stroke="#c89a5a" stroke-width=".9" stroke-dasharray="2 1.5"/>
<g transform="translate(67 110) rotate(16)"><rect x="-1.2" y="-2" width="2.4" height="13" rx="1" fill="#6a4a2a"/><rect x="-3.4" y="-5" width="6.8" height="4" rx="1" fill="url(#sfIr)" stroke="${DK}" stroke-width=".8"/></g>
<g fill="#2a1408" opacity=".45"><circle cx="58" cy="132" r="1.6"/><circle cx="68" cy="130" r="1.2"/></g>
<path d="M44 104 H80 V110 H44Z" fill="#3a2010"/>
<g class="sf-armL">${arm('M46 76 Q34 90 38 104 Q42 108 48 106', SK, 9)}<path d="M37 86 L45 88" stroke="#3a2a20" stroke-width="2.4"/><circle cx="49" cy="106" r="5" fill="${SK}"/></g>
<g class="sf-hammer"><path d="M88 96 L36 36" stroke="${DK}" stroke-width="6" stroke-linecap="round"/><path d="M88 96 L36 36" stroke="#7a4a24" stroke-width="4" stroke-linecap="round"/>
  <g transform="translate(34 32) rotate(-49)"><path d="M-14 -9 H12 Q15 -9 15 -6 V6 Q15 9 12 9 H-14 Q-17 9 -17 6 V-6 Q-17 -9 -14 -9Z" fill="url(#sfIr)" stroke="${DK}" stroke-width="1.8"/><path d="M-12 -6 H10" stroke="#e0e6ec" stroke-width="1.3" opacity=".6"/><path d="M-6 -9 V9 M4 -9 V9" stroke="#3a4048" stroke-width="1.2"/><path d="M-12 3 H10" stroke="${OR}" stroke-width="1.5" opacity=".8" style="filter:drop-shadow(0 0 2px ${OR})"/></g></g>
<path d="M57 74 h10 v6 h-10Z" fill="${SK}"/>
${face({skin:SK, eye:'#2a4a6a', brow:'#7a2a0e', bt:1.5})}
<g fill="#b8704a" opacity=".6"><circle cx="52" cy="64" r=".7"/><circle cx="54" cy="66" r=".7"/><circle cx="70" cy="64" r=".7"/><circle cx="72" cy="66" r=".7"/></g>
<path d="M47 62 Q43 40 62 40 Q81 40 77 62 Q75 50 66 47 Q58 52 50 50 Q48 56 47 62Z" fill="#d85a22" stroke="${DK}" stroke-width="1.2"/>
<path d="M52 42 Q50 28 60 26 Q58 32 62 38Z M62 40 Q66 26 74 30 Q68 34 68 40Z" fill="#d85a22" stroke="${DK}" stroke-width="1.2"/>
<path d="M50 46 Q62 42 74 46" stroke="#3a2a20" stroke-width="2.6" fill="none"/>
<g class="sf-armR">${arm('M78 76 Q90 84 92 96 Q90 102 84 98', SK, 9)}<path d="M86 84 L94 86" stroke="#3a2a20" stroke-width="2.4"/><circle cx="84" cy="96" r="5" fill="${SK}"/></g>
<g fill="${OR}">${[[80, 136, 0], [44, 128, 1.4]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.6"><animate attributeName="cy" values="${y};${y - 22}" dur="2.8s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="2.8s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>`;
SPEC_ART.soulforger = sv(body, defs, 1.12); try { SPEC_ART_BASE.soulforger = SPEC_ART.soulforger; } catch(e){}
}
/* ---------- Tidecaller: tropfendes Gewand, Saum löst sich in Wellen auf ---------- */
{
const SK = '#6ac0b0', W = '#8ae8ff';
const drop = (x, y, d, b) => `<path d="M${x} ${y} q1.8 2.8 0 4.4 q-1.8 -1.6 0 -4.4Z" fill="${W}"><animateTransform attributeName="transform" type="translate" values="0 0;0 ${d}" dur="1.6s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="1.6s" begin="${b}s" repeatCount="indefinite"/></path>`;
const wave = (y, ph, op, dur, c) => `<path d="M10 ${y} q6 -6 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 V${y + 14} H10Z" fill="${c}" opacity="${op}"><animateTransform attributeName="transform" type="translate" values="${ph} 0;${ph - 24} 0" dur="${dur}s" repeatCount="indefinite"/></path>`;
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
