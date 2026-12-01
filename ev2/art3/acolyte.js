/* Acolyte im Spielstil: 5 Stufen, wird mit jeder Stufe mehr zu Cthulhu */
(() => {
const {sv, lg, shadow, face, arm, taper} = A3;
const DK = '#0a140e', GR = '#5aff9a', GO = '#c8a24a';
function acolyte(st){
  const sk = ['#e8c8a8', '#d4ccac', '#a8c8a0', '#7aa88a', '#5a9a7a'][st], sk2 = ['#b8906e', '#a8a080', '#6a9a78', '#4a7a62', '#2e6a52'][st], id = 'a3ac' + st;
  const defs = lg(id + 'R', '#24503a', '#0c1e14') + lg(id + 'T', '#6aaa8a', '#1e4a3a', false) + `<radialGradient id="${id}A"><stop offset="0" stop-color="${GR}" stop-opacity=".3"/><stop offset="1" stop-color="${GR}" stop-opacity="0"/></radialGradient>`;
  const ten = (x, y, len, side, w, dur, b) => { const p0 = [x, y], p1 = [x + side * len * .45, y - len * .35], p2 = [x - side * len * .15, y - len * .75], p3 = [x + side * len * .18, y - len];
    const cx = (t, i) => { const u = 1 - t; return u*u*u*p0[i] + 3*u*u*t*p1[i] + 3*u*t*t*p2[i] + t*t*t*p3[i]; };
    return `<g class="ac-ten"><path d="${taper(p0, p1, p2, w * 2.6, .8, p3)}" fill="url(#${id}T)" stroke="${DK}" stroke-width="1.6" stroke-linejoin="round"/>${[.25, .45, .62, .78].map(t => `<circle cx="${(cx(t, 0) + side * w * (1 - t) * .45).toFixed(1)}" cy="${cx(t, 1).toFixed(1)}" r="${(w * .32 * (1 - t * .6)).toFixed(2)}" fill="#c8f0d8"/>`).join('')}
      <animateTransform attributeName="transform" type="rotate" values="0 ${x} ${y};${side * 7} ${x} ${y};0 ${x} ${y};${-side * 4} ${x} ${y};0 ${x} ${y}" dur="${dur}s" begin="${b}s" repeatCount="indefinite"/></g>`; };
  const T = [[], [[24, 156, 22, -1, 3.4, 3.4, 0], [100, 156, 20, 1, 3.4, 3.8, .6]],
    [[18, 156, 32, -1, 4, 3.4, 0], [106, 156, 30, 1, 4, 3.8, .6], [30, 158, 18, 1, 3, 3, .3], [94, 158, 18, -1, 3, 3.2, .9]],
    [[12, 156, 46, -1, 4.8, 3.4, 0], [112, 156, 44, 1, 4.8, 3.8, .6], [26, 158, 30, 1, 3.6, 3, .3], [98, 158, 30, -1, 3.6, 3.2, .9], [4, 158, 22, 1, 3, 2.8, 1.2], [120, 158, 22, -1, 3, 2.6, 1.6]],
    [[8, 156, 62, -1, 5.6, 3.4, 0], [116, 156, 60, 1, 5.6, 3.8, .6], [22, 158, 42, 1, 4.4, 3, .3], [102, 158, 42, -1, 4.4, 3.2, .9], [-2, 158, 30, 1, 3.6, 2.8, 1.2], [126, 158, 30, -1, 3.6, 2.6, 1.6]]][st];
  const back = T.map(t => ten(...t)).join('');
  const wing = (s, k) => `<g transform="translate(62 84) scale(${s * k} ${k}) translate(-62 -84)">${`<path d="M62 84 Q34 46 0 40 Q12 56 8 68 Q20 66 22 78 Q32 74 38 88 Q50 82 62 96Z" fill="#14281e" stroke="${DK}" stroke-width="1.8"/><path d="M62 86 Q36 56 4 42 M56 90 Q34 70 12 66 M52 94 Q40 84 24 80" stroke="#3a6a52" stroke-width="1.4" fill="none"/>`}<animateTransform attributeName="transform" type="rotate" values="0 62 84;${-s * 4} 62 84;0 62 84" dur="4s" repeatCount="indefinite" additive="sum"/></g>`;
  const wings = st >= 3 ? wing(1, st === 3 ? .7 : .95) + wing(-1, st === 3 ? .7 : .95) : '';
  let head;
  if(st < 4){
    head = face({skin:sk, glow:st >= 1 ? GR : null, eye:'#3a4a2a', brow:'#3a3a2a', mouth:st >= 2 ? '' : undefined, noBlush:st >= 2});
    if(st >= 2){ const n = st === 2 ? 4 : 6, L = st === 2 ? 12 : 22;
      head += `<g transform="translate(62 68)"><g class="ac-beard"><animateTransform attributeName="transform" type="skewX" values="0;4;0;-4;0" dur="3s" repeatCount="indefinite"/><g transform="translate(-62 -68)">` + [...Array(n)].map((_, i) => { const x = 54 + i * (16 / (n - 1)), c = x + (i % 2 ? 4 : -4); return `<path d="M${x} 68 Q${c} ${68 + L * .5} ${x + (i % 2 ? -1 : 1)} ${68 + L}" stroke="${DK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x} 68 Q${c} ${68 + L * .5} ${x + (i % 2 ? -1 : 1)} ${68 + L}" stroke="${sk}" stroke-width="3" fill="none" stroke-linecap="round"/>`; }).join('') + '</g></g></g>'; }
  } else {
    head = `<path d="M46 62 Q44 36 62 34 Q82 36 78 62 Q78 70 72 74 L52 74 Q46 70 46 62Z" fill="${sk}" stroke="${DK}" stroke-width="1.8"/><path d="M50 44 Q62 40 74 44 M48 52 Q62 48 76 52" stroke="${sk2}" stroke-width="1.4" fill="none"/>
      ${[[55, 60], [69, 60], [62, 50]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${i === 2 ? 2.4 : 3.2}" ry="${i === 2 ? 1.8 : 2.4}" fill="${GR}" style="filter:drop-shadow(0 0 3px ${GR})"><animate attributeName="ry" values="${i === 2 ? 1.8 : 2.4};.3;${i === 2 ? 1.8 : 2.4}" keyTimes="0;.04;.08" dur="${5 + i}s" repeatCount="indefinite"/></ellipse>`).join('')}
      <g class="ac-beard"><animateTransform attributeName="transform" type="skewX" values="0;5;0;-5;0" dur="3s" repeatCount="indefinite"/>${[...Array(8)].map((_, i) => { const x = 49 + i * 3.7, L = 24 + (i % 3) * 6, c = x + (i % 2 ? 5 : -5); return `<path d="M${x} 70 Q${c} ${70 + L * .5} ${x + (i % 2 ? -2 : 2)} ${70 + L} q${i % 2 ? -3 : 3} 2 ${i % 2 ? -1 : 1} 4" stroke="${DK}" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M${x} 70 Q${c} ${70 + L * .5} ${x + (i % 2 ? -2 : 2)} ${70 + L} q${i % 2 ? -3 : 3} 2 ${i % 2 ? -1 : 1} 4" stroke="${sk}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`; }).join('')}</g>`;
  }
  const hood = st < 4 ? `<path d="M44 66 Q40 38 62 36 Q84 38 80 66 Q80 52 72 46 Q62 42 52 46 Q44 52 44 66Z" fill="url(#${id}R)" stroke="${DK}" stroke-width="2"/>` : `<path d="M40 82 Q36 54 48 44 Q44 64 52 76Z M84 82 Q88 54 76 44 Q80 64 72 76Z" fill="url(#${id}R)" stroke="${DK}" stroke-width="1.6"/>`;
  const claw = (x, y) => st >= 2 ? `<path d="M${x - 3} ${y + 3} l-2 4 M${x} ${y + 4} l0 5 M${x + 3} ${y + 3} l2 4" stroke="${DK}" stroke-width="1.6" stroke-linecap="round"/>` : '';
  const body = `${shadow(st >= 3 ? 58 : 42)}
${st >= 3 ? `<ellipse cx="62" cy="96" rx="66" ry="66" fill="url(#${id}A)"/>` : ''}${wings}${back}
<g class="ac-body">
<path d="M44 66 Q34 110 32 154 L92 154 Q90 110 80 66Z" fill="url(#${id}R)" stroke="${DK}" stroke-width="2"/>
<path d="M36 122 Q62 128 88 122 L92 154 L32 154Z" fill="#0e2418" opacity=".7"/>
<path d="M62 70 V154" stroke="${DK}" stroke-width="1.5"/><path d="M44 68 Q38 110 34 152 M80 68 Q86 110 90 152" stroke="${GO}" stroke-width="1.5" fill="none"/>
<path d="M32 154 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6" stroke="${st >= 2 ? '#3a7a5a' : GO}" stroke-width="1.8" fill="none"/>
<path d="M44 100 Q62 106 80 100" stroke="#6a5a3a" stroke-width="3" fill="none"/><path d="M50 102 Q48 112 50 120 M54 103 Q54 112 52 118" stroke="#6a5a3a" stroke-width="2" fill="none"/>
<g transform="translate(62 84)"><path d="M0 -7 Q7 0 0 7 Q-7 0 0 -7Z" fill="#0a1a12" stroke="${GO}" stroke-width="1.5"/><circle r="2.8" fill="${st >= 1 ? GR : '#3a7a5a'}"${st >= 1 ? ` style="filter:drop-shadow(0 0 2px ${GR})"` : ''}/></g>
<g transform="translate(76 116) rotate(8)"><path d="M-6 -7 H6 V7 H-6Z" fill="#3a2a1a" stroke="${DK}" stroke-width="1.2"/><path d="M-4 -5 H4 V5 H-4Z" fill="#d8c8a0"/><path d="M0 -5 V5" stroke="#3a2a1a" stroke-width="1"/></g>
${st >= 2 ? `<g fill="none" stroke="${GR}" stroke-width="1.3" opacity=".8" style="filter:drop-shadow(0 0 2px ${GR})"><path d="M42 132 l3 -5 l3 5 M80 130 a3 3 0 1 0 .1 0"/><animate attributeName="opacity" values=".4;1;.4" dur="2.6s" repeatCount="indefinite"/></g>` : ''}
${arm('M46 74 Q34 92 36 110', `url(#${id}R)`, 11)}<path d="M30 106 Q34 116 42 112" fill="#0c1e14" stroke="${DK}" stroke-width="1.2"/><circle cx="37" cy="112" r="5" fill="${sk}"/>${claw(37, 112)}
${arm('M78 74 Q90 92 88 110', `url(#${id}R)`, 11)}<path d="M94 106 Q90 116 82 112" fill="#0c1e14" stroke="${DK}" stroke-width="1.2"/><circle cx="87" cy="112" r="5" fill="${sk}"/>${claw(87, 112)}
${st >= 1 ? `<circle cx="90" cy="122" r="${2 + st}" fill="${GR}" opacity=".45"><animate attributeName="r" values="${2 + st};${3 + st * 1.2};${2 + st}" dur="2s" repeatCount="indefinite"/></circle>` : ''}
<path d="M57 74 h10 v6 h-10Z" fill="${sk}"/>
${head}${hood}
${st >= 1 ? `<g fill="${GR}">${[[40, 96, 0], [86, 88, 1], [50, 130, 1.8]].slice(0, st + 1).map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.4"><animate attributeName="cy" values="${y};${y - 16}" dur="2.6s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;0" dur="2.6s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>` : ''}
</g>`;
  return sv(body, defs, 1.12);
}
for(let st = 0; st <= 4; st++){ SPEC_ART['acolyte_' + st] = acolyte(st); try { SPEC_ART_BASE['acolyte_' + st] = SPEC_ART['acolyte_' + st]; } catch(e){} }
SPEC_ART.acolyte = SPEC_ART.acolyte_0; try { SPEC_ART_BASE.acolyte = SPEC_ART.acolyte_0; SVG.eldritch = SPEC_ART.acolyte_2; } catch(e){}
})();
