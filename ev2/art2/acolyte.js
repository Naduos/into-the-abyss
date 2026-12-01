/* Acolyte: 5 Stufen, wird mit jeder Stufe mehr zu Cthulhu */
(() => {
const {LN, lg, rg, P, HL, SH, face, skin, svg, shadow, spark} = A2;
const GR = '#5aff9a', GO = '#c8a24a';
function acolyte(st){
  const id = 'ac' + st, sk = ['#ecd4bc', '#d8d0b0', '#a8c8a0', '#7aa88a', '#5a9a7a'][st], sk2 = ['#c8a48a', '#b0a888', '#6a9a78', '#4a7a62', '#2e6a52'][st];
  const defs = lg(id + 'Sk', [[0, sk], [1, sk2]], 1, 1) + lg(id + 'Robe', [[0, '#2e5a44'], [.5, '#1a3a2a'], [1, '#0a1a12']], 1, 1) + lg(id + 'RobeIn', [[0, '#0e2018'], [1, '#05100a']], 0, 1) +
    lg(id + 'Ten', [[0, '#5a9a7a'], [.5, '#2e6a52'], [1, '#1a3a2e']], 1, 0) + lg(id + 'Wing', [[0, '#1e3a2e'], [.6, '#0e2018'], [1, '#050c08']], 0, 1) +
    rg(id + 'Aura', [[0, GR, .35], [1, GR, 0]]) + rg(id + 'Gem', [[0, '#fff'], [.4, GR], [1, '#0a5a2a']], .4, .35, .6);
  const S = `url(#${id}Sk)`, R = `url(#${id}Robe)`, T = `url(#${id}Ten)`;
  const ten = (x, y, len, side, w, dur, b) => { const p0 = [x, y], p1 = [x + side * len * .45, y - len * .35], p2 = [x - side * len * .15, y - len * .75], p3 = [x + side * len * .18, y - len];
    const d = A2.taper(p0, p1, p2, w * 2.6, .8, p3), cx = (t, i) => { const u = 1 - t; return u*u*u*p0[i] + 3*u*u*t*p1[i] + 3*u*t*t*p2[i] + t*t*t*p3[i]; };
    const dots = [.2, .35, .5, .64, .76].map(t => `<circle cx="${(cx(t, 0) + side * w * (1 - t) * .5).toFixed(1)}" cy="${cx(t, 1).toFixed(1)}" r="${(w * .32 * (1 - t * .6)).toFixed(2)}" fill="#a8e8c0" opacity=".75"/>`).join('');
    return `<g class="ac-ten"><path d="${d}" fill="${T}" stroke="${LN}" stroke-width="1.4" stroke-linejoin="round"/>${dots}
      <animateTransform attributeName="transform" type="rotate" values="0 ${x} ${y};${side * 7} ${x} ${y};0 ${x} ${y};${-side * 4} ${x} ${y};0 ${x} ${y}" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/></g>`; };
  const tens = [[], [[30, 158, 22, -1, 3, 3.4, 0], [112, 158, 20, 1, 3, 3.8, .6]],
    [[24, 158, 30, -1, 3.6, 3.4, 0], [116, 158, 28, 1, 3.6, 3.8, .6], [36, 160, 18, 1, 2.6, 3, .3], [104, 160, 18, -1, 2.6, 3.2, .9]],
    [[18, 158, 44, -1, 4.4, 3.4, 0], [122, 158, 42, 1, 4.4, 3.8, .6], [32, 160, 30, 1, 3.4, 3, .3], [108, 160, 30, -1, 3.4, 3.2, .9], [12, 160, 22, 1, 2.8, 2.8, 1.2], [128, 160, 22, -1, 2.8, 2.6, 1.6]],
    [[14, 158, 60, -1, 5.4, 3.4, 0], [126, 158, 58, 1, 5.4, 3.8, .6], [28, 160, 42, 1, 4.2, 3, .3], [112, 160, 42, -1, 4.2, 3.2, .9], [6, 160, 30, 1, 3.4, 2.8, 1.2], [134, 160, 30, -1, 3.4, 2.6, 1.6], [44, 162, 24, -1, 3, 3.6, .4], [96, 162, 24, 1, 3, 3.4, 1]]][st];
  const back = tens.filter((t, i) => i % 2 === 0 || st < 3).map(t => ten(...t)).join(''), front = tens.filter((t, i) => i % 2 === 1 && st >= 3).map(t => ten(...t)).join('');
  const wing = (s, k) => `<g class="ac-wing" transform="translate(70 66) scale(${s * k} ${k}) translate(-70 -66)">${P('M70 66 Q40 30 6 26 Q18 40 14 52 Q26 50 28 62 Q38 58 44 72 Q56 66 70 80Z', `url(#${id}Wing)`, 1.6)}<path d="M70 68 Q42 40 10 28 M64 72 Q40 52 18 50 M60 76 Q46 66 30 62" stroke="#3a6a52" stroke-width="1.2" fill="none"/>${HL('M64 62 Q42 38 16 30', .2, 1.2)}<animateTransform attributeName="transform" type="rotate" values="0 70 66;${-s * 4} 70 66;0 70 66" dur="4s" repeatCount="indefinite" additive="sum"/></g>`;
  const wings = st >= 3 ? wing(1, st === 3 ? .7 : 1.05) + wing(-1, st === 3 ? .7 : 1.05) : '';
  // Gesicht je Stufe
  let head;
  if(st < 4){
    head = face(70, 36, {r:10, sid:id + 'Sk', eye:'#3a4a2a', brow:'#2a2a20', glow:st >= 1 ? GR : null, mouth:st >= 2 ? '' : undefined});
    if(st === 0) head += `<path d="M66 40 Q68 41 69.5 40" stroke="#8a6a5a" stroke-width=".8" fill="none" opacity=".6"/>`;
    if(st >= 2){ const n = st === 2 ? 4 : 6, L = st === 2 ? 10 : 18;
      head += `<g class="ac-beard"><animateTransform attributeName="transform" type="skewX" values="0;4;0;-4;0" dur="3s" repeatCount="indefinite"/>` + [...Array(n)].map((_, i) => { const x = 64 + i * (14 / (n - 1)), cx = x + (i % 2 ? 3 : -3); return `<path d="M${x} 41 Q${cx} ${41 + L * .5} ${x + (i % 2 ? -1 : 1)} ${41 + L}" stroke="${LN}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M${x} 41 Q${cx} ${41 + L * .5} ${x + (i % 2 ? -1 : 1)} ${41 + L}" stroke="${S}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; }).join('') + `</g>`; }
    if(st >= 3) head += `<path d="M62 30 Q66 34 64 38 M78 30 Q75 34 77 38" stroke="${GR}" stroke-width=".9" fill="none" opacity=".7"/>`;
  } else {
    head = `${P('M56 36 Q54 14 70 12 Q88 12 86 34 Q86 44 80 48 L60 48 Q54 44 56 36Z', S, 1.6)}${SH('M58 34 Q56 20 66 16 Q60 26 62 46 L60 48 Q55 44 58 34Z', .2)}${HL('M62 18 Q70 14 80 18', .35, 1.2)}
      <path d="M60 22 Q70 26 82 22 M58 28 Q70 32 84 28" stroke="${sk2}" stroke-width="1.1" fill="none"/>
      ${[[64, 33], [76, 33], [70, 25]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${i === 2 ? 2.4 : 3}" ry="${i === 2 ? 1.8 : 2.2}" fill="${GR}" style="filter:drop-shadow(0 0 3px ${GR})"><animate attributeName="ry" values="${i === 2 ? 1.8 : 2.2};.3;${i === 2 ? 1.8 : 2.2}" keyTimes="0;.04;.08" dur="${5 + i}s" repeatCount="indefinite"/></ellipse>`).join('')}
      <g class="ac-beard"><animateTransform attributeName="transform" type="skewX" values="0;5;0;-5;0" dur="3s" repeatCount="indefinite"/>${[...Array(8)].map((_, i) => { const x = 58 + i * 3.4, L = 22 + (i % 3) * 5, cx = x + (i % 2 ? 4 : -4); return `<path d="M${x} 44 Q${cx} ${44 + L * .5} ${x + (i % 2 ? -2 : 2)} ${44 + L} q${i % 2 ? -3 : 3} 2 ${i % 2 ? -1 : 1} 4" stroke="${LN}" stroke-width="4.2" fill="none" stroke-linecap="round"/><path d="M${x} 44 Q${cx} ${44 + L * .5} ${x + (i % 2 ? -2 : 2)} ${44 + L} q${i % 2 ? -3 : 3} 2 ${i % 2 ? -1 : 1} 4" stroke="${S}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`; }).join('')}</g>`;
  }
  const hood = st < 4 ? `${P('M56 40 Q52 18 70 16 Q88 18 84 40 Q86 30 78 24 Q70 20 62 24 Q56 30 56 40Z', R, 1.5)}${HL('M62 20 Q70 17 78 20', .25, 1.1)}` : `${P('M50 54 Q46 30 56 22 Q52 40 60 50Z', R, 1.3)}${P('M90 54 Q94 30 84 22 Q88 40 80 50Z', R, 1.3)}`;
  const claw = (x, y) => st >= 2 ? `<path d="M${x - 3} ${y + 3} l-2 4 M${x} ${y + 4} l0 5 M${x + 3} ${y + 3} l2 4" stroke="#1a2a1e" stroke-width="1.4" stroke-linecap="round"/>` : '';
  const tears = st >= 2 ? `<path d="M34 146 L38 140 L42 147 L48 141 L52 148" fill="none" stroke="${LN}" stroke-width="1"/>` : '';
  const runes = st >= 2 ? `<g style="filter:drop-shadow(0 0 2px ${GR})" fill="none" stroke="${GR}" stroke-width="1.1" opacity=".8"><path d="M50 120 l3 -5 l3 5 M86 118 a3 3 0 1 0 0.1 0 M94 132 l-3 4 h6"/><animate attributeName="opacity" values=".4;1;.4" dur="2.6s" repeatCount="indefinite"/></g>` : '';
  const body = `${shadow(70, st >= 3 ? 60 : 44)}
${st >= 3 ? `<ellipse cx="70" cy="96" rx="70" ry="70" fill="url(#${id}Aura)"/>` : ''}
${wings}${back}
<g class="ac-body">
${P('M54 52 Q38 100 30 150 L110 150 Q102 100 86 52Z', `url(#${id}RobeIn)`, 1.5)}
<g class="ac-robe">${P('M54 50 Q70 44 86 50 Q100 96 110 150 Q90 154 70 153 Q50 154 30 150 Q40 96 54 50Z', R)}
  ${SH('M56 54 Q46 100 36 148 L46 150 Q54 100 62 56Z', .25)}${HL('M82 56 Q94 98 102 144', .3, 1.4)}
  <path d="M70 54 Q68 100 70 152" stroke="#08140e" stroke-width="1.4" fill="none"/>
  <path d="M30 150 Q50 154 70 153 Q90 154 110 150" stroke="${GO}" stroke-width="1.6" fill="none"/>${tears}${runes}
  <path d="M52 94 Q70 100 88 94" stroke="#6a5a3a" stroke-width="3" fill="none"/><path d="M58 96 Q56 106 58 114 M62 97 Q62 106 60 112" stroke="#6a5a3a" stroke-width="1.6" fill="none"/>
  <g transform="translate(70 70)"><path d="M0 -6 Q6 0 0 6 Q-6 0 0 -6Z" fill="#0a1a12" stroke="${GO}" stroke-width="1.2"/><circle r="2.4" fill="url(#${id}Gem)"${st >= 1 ? ` style="filter:drop-shadow(0 0 2px ${GR})"` : ''}/></g>
  <path d="M60 52 Q70 62 80 52" stroke="${GO}" stroke-width="1" fill="none"/>
  <path d="M54 50 Q46 96 36 146 M86 50 Q94 96 104 146" stroke="${GO}" stroke-width="1" fill="none" opacity=".55" stroke-dasharray="3 2"/>
  <path d="M58 108 Q60 126 56 146 M82 108 Q80 126 84 146 M66 110 Q64 130 64 150 M76 110 Q78 130 78 150" stroke="#0a1a12" stroke-width="1" fill="none" opacity=".7"/>
  ${HL('M60 112 Q62 128 59 144', .18, 1)}${HL('M88 108 Q92 124 94 140', .18, 1)}
  <g transform="translate(84 104)">${P('M-5 -4 H5 V6 H-5Z', '#4a2a18', 1.1)}<path d="M-5 -1 H5" stroke="${GO}" stroke-width=".8"/><circle cx="0" cy="2.5" r="1.2" fill="${GO}"/></g>
  <g transform="translate(54 112) rotate(-8)">${P('M-6 -7 H6 V7 H-6Z', '#3a2a1a', 1.1)}${P('M-5 -6 H5 V6 H-5Z', '#d8c8a0', .8)}<path d="M0 -6 V6" stroke="#3a2a1a" stroke-width=".8"/><path d="M-3 -2 H-1 M1 -2 H3 M-3 1 H-1 M1 1 H3" stroke="#8a7a5a" stroke-width=".6"/></g>
  ${HL('M58 56 Q64 52 70 52', .25, 1)}${SH('M70 54 Q84 54 88 64 Q80 58 70 58Z', .2)}${HL('M57 38 Q56 28 62 23', .2, 1)}${SH('M84 56 Q96 70 98 90 L94 92 Q92 72 82 60Z', .22)}<path d="M56 60 Q62 66 64 74" stroke="#08140e" stroke-width=".9" fill="none" opacity=".6"/>
  <circle cx="58" cy="96.5" r="1.8" fill="#8a7a4a" stroke="${LN}" stroke-width=".7"/><circle cx="60" cy="113" r="1.4" fill="#8a7a4a" stroke="${LN}" stroke-width=".6"/></g>
<!-- Arme -->
${P('M56 54 Q44 66 40 86 Q38 96 44 100 L50 96 Q46 88 48 80 Q52 66 60 60Z', R, 1.5)}${P('M38 94 Q36 104 44 106 L50 98 Q44 96 42 92Z', `url(#${id}RobeIn)`, 1.1)}<path d="M38 93 Q44 98 50 96" stroke="${GO}" stroke-width="1.2" fill="none"/>${HL('M50 60 Q44 72 42 86', .22, 1.1)}
<ellipse cx="45" cy="104" rx="4.2" ry="3.8" fill="${S}" stroke="${LN}" stroke-width="1.2"/>${claw(45, 104)}
${P('M84 54 Q96 66 100 86 Q102 96 96 100 L90 96 Q94 88 92 80 Q88 66 80 60Z', R, 1.5)}${P('M102 94 Q104 104 96 106 L90 98 Q96 96 98 92Z', `url(#${id}RobeIn)`, 1.1)}<path d="M102 93 Q96 98 90 96" stroke="${GO}" stroke-width="1.2" fill="none"/>${HL('M90 60 Q97 72 99 86', .3, 1.1)}
<ellipse cx="95" cy="104" rx="4.2" ry="3.8" fill="${S}" stroke="${LN}" stroke-width="1.2"/>${claw(95, 104)}
${st >= 1 ? `<g transform="translate(98 112)"><circle r="${2 + st * .6}" fill="${GR}" opacity=".5" style="filter:blur(1px)"><animate attributeName="r" values="${2 + st * .6};${3 + st * .8};${2 + st * .6}" dur="2s" repeatCount="indefinite"/></circle></g>` : ''}
<!-- Kopf -->
${P('M64 44 L64 52 L76 52 L76 44Z', S, 1.2)}
<path d="M54 46 Q50 30 58 22 Q54 40 62 50Z" fill="#0a1a12"/>
${head}${hood}
${st >= 1 ? `<g fill="${GR}">${[[50, 80, 0], [94, 70, 1], [60, 120, 1.8]].slice(0, st + 1).map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.2"><animate attributeName="cy" values="${y};${y - 16}" dur="2.6s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="2.6s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>` : ''}
</g>${front}`;
  return svg(defs, body);
}
for(let st = 0; st <= 4; st++){ SPEC_ART['acolyte_' + st] = acolyte(st); try { SPEC_ART_BASE['acolyte_' + st] = SPEC_ART['acolyte_' + st]; } catch(e){} }
SPEC_ART.acolyte = SPEC_ART.acolyte_0; try { SPEC_ART_BASE.acolyte = SPEC_ART.acolyte_0; SVG.eldritch = SPEC_ART.acolyte_2; } catch(e){}
if(typeof IDLE === 'undefined') return;
/* Ruhe-Moment: Tentakel neben ihm (wie vorher) + Augen/Edelstein glühen auf, die eigenen Tentakel winden sich */
const _acIdle = IDLE.acolyte;
IDLE.acolyte = function(h){
  const sp = AX.sp(h), s = sp && sp.querySelector('svg');
  if(s){ s.querySelectorAll('.ac-ten').forEach((t, i) => { t.style.transformBox = 'fill-box'; t.style.transformOrigin = '50% 100%'; t.animate([{transform:'scaleY(1)'}, {transform:'scaleY(1.18) rotate(6deg)', offset:.4}, {transform:'scaleY(1)'}], {duration:1400, delay:i * 90}); });
    s.querySelectorAll('.ac-robe circle').forEach(g => g.animate([{filter:'none'}, {filter:'brightness(2.4) drop-shadow(0 0 4px #5aff9a)', offset:.4}, {filter:'none'}], {duration:1600})); }
  return _acIdle ? _acIdle(h) : null; };
DEATH_STYLE.acolyte = 'acdrag';
DEATH_PROPS.acdrag = {b:`<path d="M24 166 Q30 154 50 158 Q70 150 92 158 Q114 154 118 166Z" fill="#1a3a2a" opacity=".9"/><ellipse cx="70" cy="162" rx="30" ry="5" fill="#050c08"/>`,
  f:`<g opacity="0">${[40, 70, 100].map((x, i) => `<path d="M${x} 162 Q${x - 6} 140 ${x + 4} 128 Q${x + 10} 120 ${x + 2} 114" stroke="#2e6a52" stroke-width="5" fill="none" stroke-linecap="round"><animate attributeName="d" values="M${x} 162 Q${x - 6} 140 ${x + 4} 128 Q${x + 10} 120 ${x + 2} 114;M${x} 162 Q${x - 2} 150 ${x} 160 Q${x + 2} 162 ${x} 162" dur="1.4s" begin="${1 + i * .1}s" fill="freeze"/></path>`).join('')}<animate attributeName="opacity" values="0;1" dur=".1s" begin=".4s" fill="freeze"/></g>`};
})();
