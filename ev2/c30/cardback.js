/* 09.12.: Kartenruecken (Registry CARD_BACKS, gewaehlter Ruecken cardBackId, cardBackEl(size)).
   Stapel (Draw/Discard/Vanish) zeigen den Ruecken, Ziehen fliegt verdeckt und dreht sich um, Neumischen mit fliegenden Ruecken,
   Elite-/Boss-Kartenbelohnung verdeckt (lokal, Klick dreht um, Leuchten in Seltenheitsfarbe).
   Schalter CARDBACK_ON (vom Nutzer am 09.12. freigegeben, an). Neue Ruecken = nur ein Eintrag in CARD_BACKS.
   Ruecken: viewBox 100x153 (Kartenformat 140x214). Animationen nur transform/opacity (CSS-Keyframes), keine Filter. */
var CARDBACK_ON = true;
const CB_VB = [100, 153];
let cbUid = 0;
/* Gemeinsame Bausteine: Grundflaeche mit dunkler Kontur, Rahmen, dezente Glanzlinie, Glanzband (Schimmer) */
const cbBase = (u, c0, c1, radial) => (radial
    ? `<radialGradient id="${u}bg" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></radialGradient>`
    : `<linearGradient id="${u}bg" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`)
  + `<clipPath id="${u}cl"><rect x="1.5" y="1.5" width="97" height="150" rx="7"/></clipPath><clipPath id="${u}in"><rect x="8" y="8" width="84" height="137" rx="4"/></clipPath>`;
const cbBg = u => `<rect x="1.5" y="1.5" width="97" height="150" rx="7" fill="url(#${u}bg)"/>`;
const cbOutline = (col = '#0b0612') => `<rect x="1.5" y="1.5" width="97" height="150" rx="7" fill="none" stroke="${col}" stroke-width="3"/>`;
const cbFrame = (u, g0, g1, dark = '#0b0612') => `<linearGradient id="${u}fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g0}"/><stop offset=".5" stop-color="${g1}"/><stop offset="1" stop-color="${g0}"/></linearGradient>`
  + `</defs>${cbBg(u)}<rect x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="${dark}" stroke-width="4"/><rect x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="url(#${u}fr)" stroke-width="2.2"/>`
  + `<rect x="11" y="11" width="78" height="131" rx="3" fill="none" stroke="${g1}" stroke-width=".7" opacity=".55"/>`;
const cbCorners = (fill, dark = '#0b0612') => [[11, 11], [89, 11], [11, 142], [89, 142]].map(([x, y]) => `<path d="M${x} ${y - 4.5}L${x + 4.5} ${y}L${x} ${y + 4.5}L${x - 4.5} ${y}Z" fill="${fill}" stroke="${dark}" stroke-width="1.2"/>`).join('');
const cbGloss = () => `<path d="M13 32 Q13 13 32 13" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".14"/>`;
const cbShimmer = (u, cls = 'cb-shim') => `<g clip-path="url(#${u}cl)"><path class="${cls}" d="M-40 0 L-22 0 L-62 153 L-80 153 Z" fill="#fff" opacity=".13"/></g>`;
const cbStar = (cx, cy, r, ri, n = 5, rot = -90) => { const p = []; for(let i = 0; i < n * 2; i++){ const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? ri : r; p.push(`${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)}`); } return 'M' + p.join('L') + 'Z'; };
const cbPenta = (cx, cy, r) => { const p = []; for(let i = 0; i < 5; i++){ const a = (-90 + i * 144) * Math.PI / 180; p.push(`${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`); } return 'M' + p.join('L') + 'Z'; };
const cbGear = (cx, cy, r, teeth, depth) => { const p = []; const n = teeth * 4; for(let i = 0; i < n; i++){ const a = (i / n) * Math.PI * 2, rr = (i % 4 < 2) ? r : r - depth; p.push(`${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)}`); } return 'M' + p.join('L') + 'Z'; };

const cbFacets = (cx, cy, O, k, dark, light, lx = -.6, ly = -.8) => {
  const T = O.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
  const mix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  let out = '';
  for(let i = 0; i < O.length; i++){ const j = (i + 1) % O.length, mx = (O[i][0] + O[j][0]) / 2 - cx, my = (O[i][1] + O[j][1]) / 2 - cy, l = Math.hypot(mx, my) || 1;
    const t = Math.max(0, Math.min(1, .5 + .5 * ((mx / l) * lx + (my / l) * ly) / Math.hypot(lx, ly)));
    out += `<path d="M${O[i].map(v => v.toFixed(2))}L${O[j].map(v => v.toFixed(2))}L${T[j].map(v => v.toFixed(2))}L${T[i].map(v => v.toFixed(2))}Z" fill="${mix(dark, light, t)}" stroke="#08060c" stroke-width=".55" stroke-linejoin="round"/>`; }
  return {out, T};
};

/* 22.12.: Kleeblatt-Knoten (Trefoil) fuer "Wayfarer's Knot": Hauptlinie + an jeder zweiten Kreuzung kurze Oben-Stuecke (abwechselnd ueber/unter), einmal berechnet */
let CB_KNOT = null;
function cbKnotPaths(){
  if(CB_KNOT) return CB_KNOT;
  const N = 540, P = [];
  for(let i = 0; i < N; i++){ const t = i / N * Math.PI * 2; P.push([50 + 8.3 * (Math.sin(t) + 2 * Math.sin(2 * t)), 80.6 - 8.3 * (Math.cos(t) - 2 * Math.cos(2 * t))]); }
  const q = i => P[(i + N) % N], X = [];
  for(let i = 0; i < N; i++) for(let j = i + 3; j < N; j++){ if(i === 0 && j === N - 1) continue;
    const [a, b] = [q(i), q(i + 1)], [c, d] = [q(j), q(j + 1)], den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if(!den) continue;
    const s = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den, r = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den;
    if(s >= 0 && s < 1 && r >= 0 && r < 1) X.push(i, j); }
  X.sort((a, b) => a - b);
  const f = p => p[0].toFixed(2) + ' ' + p[1].toFixed(2), seg = (k, h) => { let d = 'M' + f(q(k - h)); for(let m = -h + 1; m <= h; m++) d += 'L' + f(q(k + m)); return d; };
  return CB_KNOT = {main:'M' + P.map(f).join('L') + 'Z', over:X.filter((_, i) => i % 2 === 0).map(k => seg(k, 16))};
}
const CARD_BACKS = {
  abyss:{name:'Abyssal Sigil', glow:'#b88cff', edge:'#2a1046',
    svg:u => `<defs>${cbBase(u, '#3a1462', '#12061f')}
      <radialGradient id="${u}ci" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#4a1c7e"/><stop offset="1" stop-color="#1a0832"/></radialGradient>
      <radialGradient id="${u}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c58aff" stop-opacity=".75"/><stop offset="1" stop-color="#c58aff" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset="1" stop-color="#d8a640"/></linearGradient>
      ${cbFrame(u, '#b8862a', '#ffe08a')}
      <circle cx="50" cy="76.5" r="31" fill="url(#${u}ci)" stroke="#0b0612" stroke-width="3.6"/><circle cx="50" cy="76.5" r="31" fill="none" stroke="#e8c060" stroke-width="1.6"/>
      <circle cx="50" cy="76.5" r="26.5" fill="none" stroke="#b8862a" stroke-width=".7" opacity=".6"/>
      <circle class="cb-pulse" cx="50" cy="76.5" r="24" fill="url(#${u}gl)"/>
      <path d="${cbPenta(50, 76.5, 26.5)}" fill="none" stroke="#0b0612" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="${cbPenta(50, 76.5, 26.5)}" fill="none" stroke="url(#${u}st)" stroke-width="1.8" stroke-linejoin="round"/>
      <path class="cb-glim" d="${cbPenta(50, 76.5, 26.5)}" fill="none" stroke="#fff6d0" stroke-width="1" stroke-linejoin="round"/>
      ${[0, 72, 144, 216, 288].map((a, i) => { const r = (a - 90) * Math.PI / 180; return `<circle class="cb-rune" style="animation-delay:-${i * .9}s" cx="${(50 + Math.cos(r) * 26.5).toFixed(2)}" cy="${(76.5 + Math.sin(r) * 26.5).toFixed(2)}" r="2" fill="#ffe08a" stroke="#0b0612" stroke-width="1"/>`; }).join('')}
      <path d="M50 24 L54 31 L50 38 L46 31Z" fill="#e8c060" stroke="#0b0612" stroke-width="1.2"/><path d="M50 115 L54 122 L50 129 L46 122Z" fill="#e8c060" stroke="#0b0612" stroke-width="1.2"/>
      <path d="M30 31 H42 M58 31 H70 M30 122 H42 M58 122 H70" stroke="#b8862a" stroke-width="1" opacity=".7"/>
      ${cbCorners('#e8c060')}${cbGloss()}
      <rect class="cb-frshim" x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="#fff4c8" stroke-width="1.6" stroke-dasharray="26 425" stroke-linecap="round" opacity=".75"/>`},

  hard:{name:'Hard Mode', glow:'#ff5a2a', edge:'#4a0408',
    svg:u => `<defs>${cbBase(u, '#c01a20', '#3a0306', true)}
      <radialGradient id="${u}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb040" stop-opacity=".85"/><stop offset=".6" stop-color="#ff4a10" stop-opacity=".35"/><stop offset="1" stop-color="#ff4a10" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#ffa030"/></linearGradient>
      ${cbFrame(u, '#7a2a0a', '#ffae4a', '#1a0204')}
      <circle class="cb-pulse2" cx="50" cy="76.5" r="42" fill="url(#${u}gl)"/>
      <g class="cb-spin"><circle cx="50" cy="76.5" r="34" fill="none" stroke="#1a0204" stroke-width="4.5"/><circle cx="50" cy="76.5" r="34" fill="none" stroke="url(#${u}pg)" stroke-width="2.2"/>
        <circle cx="50" cy="76.5" r="29.5" fill="none" stroke="#ffcf6a" stroke-width=".8" opacity=".7"/>
        <path d="${cbPenta(50, 76.5, 29.5)}" fill="none" stroke="#1a0204" stroke-width="4.4" stroke-linejoin="round"/><path d="${cbPenta(50, 76.5, 29.5)}" fill="none" stroke="url(#${u}pg)" stroke-width="2.2" stroke-linejoin="round"/>
        <path class="cb-flick" d="${cbPenta(50, 76.5, 29.5)}" fill="none" stroke="#fff8d0" stroke-width="1.1" stroke-linejoin="round"/>
        ${[0, 72, 144, 216, 288].map(a => { const r = (a - 90) * Math.PI / 180; return `<circle cx="${(50 + Math.cos(r) * 34).toFixed(2)}" cy="${(76.5 + Math.sin(r) * 34).toFixed(2)}" r="2.6" fill="#ffe08a" stroke="#1a0204" stroke-width="1.2"/>`; }).join('')}</g>
      ${['M-2.5 -4 L2.5 -4 M0 -4 L0 4 M-2.5 1 L2.5 4', 'M-2.5 4 L0 -4 L2.5 4 M-1.5 1 L1.5 1', 'M-2.5 -4 L2.5 4 M2.5 -4 L-2.5 4 M0 -4 L0 4', 'M-2.5 -4 L-2.5 4 L2.5 0 Z', 'M0 -4 L2.5 0 L0 4 L-2.5 0Z M0 -4 L0 4'].flatMap((d, i) => [[16, 44 + i * 16.5, d, i], [84, 44 + i * 16.5, d, 4 - i]]).map(([x, y, d, i]) => `<g transform="translate(${x} ${y})"><path class="cb-rune" style="animation-delay:-${(i * .55 + (x > 50 ? .3 : 0)).toFixed(2)}s" d="${d}" fill="none" stroke="#ffb24a" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}
      <g clip-path="url(#${u}cl)">${[[22, 0], [34, 1.3], [50, .6], [63, 2.1], [76, .9], [42, 2.8], [58, 3.4], [28, 1.9], [70, 3.0]].map(([x, d], i) => `<circle class="cb-ember" style="animation-delay:-${d}s;animation-duration:${3.4 + (i % 3) * .5}s" cx="${x}" cy="140" r="${1.1 + (i % 3) * .35}" fill="${i % 2 ? '#ffd27a' : '#ff8a2a'}"/>`).join('')}
        ${[[30, .4], [70, 1.8], [50, 2.9]].map(([x, d]) => `<path class="cb-spark" style="animation-delay:-${d}s" d="${cbStar(x, 120, 2.2, .6, 4, 0)}" fill="#fff0b0"/>`).join('')}</g>
      <path d="M8 8 L22 8 L8 22Z M92 8 L78 8 L92 22Z M8 145 L22 145 L8 131Z M92 145 L78 145 L92 131Z" fill="#1a0204" stroke="#ffae4a" stroke-width="1"/>
      ${cbGloss()}`},

  grove:{name:'Wildwood', glow:'#9ae05a', edge:'#0e3418',
  svg:u => `<defs>${cbBase(u, '#21603a', '#08200f')}
    <radialGradient id="${u}ci" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#2e7a44"/><stop offset="1" stop-color="#0c3018"/></radialGradient>
    <linearGradient id="${u}cn" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#b8ec6a"/><stop offset=".6" stop-color="#5aae3a"/><stop offset="1" stop-color="#2e7a2a"/></linearGradient>
    <linearGradient id="${u}tr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a2e"/><stop offset="1" stop-color="#5a361a"/></linearGradient>
    <radialGradient id="${u}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e8ff9a" stop-opacity=".9"/><stop offset="1" stop-color="#e8ff9a" stop-opacity="0"/></radialGradient>
    <clipPath id="${u}cc"><circle cx="50" cy="76.5" r="30"/></clipPath>
    ${cbFrame(u, '#9a7a2a', '#f0d88a', '#0a1406')}
    <circle cx="50" cy="76.5" r="31" fill="url(#${u}ci)" stroke="#0a1406" stroke-width="3.6"/>
    <g clip-path="url(#${u}cc)">
      <circle class="cb-pulse" cx="50" cy="68" r="26" fill="url(#${u}gl)" opacity=".5"/>
      <path d="M14 100 Q50 88 86 100 L86 112 L14 112Z" fill="#164a22" stroke="#0a1406" stroke-width="1.4"/>
      <path d="M50 99 Q41 99 35 104 M50 99 Q59 99 65 104 M50 99 L50 106" stroke="#5a361a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </g>
    <path d="M46.5 99 C47.5 92 46 86 47.5 76 L52.5 76 C54 86 52.5 92 53.5 99Z" fill="url(#${u}tr)" stroke="#0a1406" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M48.5 82 Q44 78 41 74 M51.5 84 Q56 79 59 75" stroke="#5a361a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <g class="cb-sway2">${[[50, 60, 13], [38.5, 68, 9.5], [61.5, 68, 9.5], [43, 58, 9], [57, 58, 9], [50, 71, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#0a1406" stroke-width="3.2"/>`).join('')}
      ${[[50, 60, 13], [38.5, 68, 9.5], [61.5, 68, 9.5], [43, 58, 9], [57, 58, 9], [50, 71, 9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}cn)"/>`).join('')}
      <path d="M36 66 Q38 60 43 58" stroke="#d8ff9a" stroke-width="1" fill="none" stroke-linecap="round" opacity=".55"/>
      
      ${[[40, 66, 0], [57, 53, 1.3], [62, 70, 2.4], [47, 54, .7]].map(([x, y, d]) => `<circle class="cb-twk" style="animation-delay:-${d}s" cx="${x}" cy="${y}" r="1.4" fill="#ffe27a" stroke="#6a4a0a" stroke-width=".5"/>`).join('')}</g>
    <circle cx="50" cy="76.5" r="31" fill="none" stroke="#e0c070" stroke-width="1.6"/>
    ${[[50, 31, 0], [50, 122, 180]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 -6 Q5 -1 0 6 Q-5 -1 0 -6Z" fill="#8ad04a" stroke="#0a1406" stroke-width="1.2"/><path transform="translate(${x} ${y}) rotate(${r})" d="M0 -4 L0 4" stroke="#2e7a2a" stroke-width=".8"/>`).join('')}
    <path d="M30 31 H42 M58 31 H70 M30 122 H42 M58 122 H70" stroke="#c8a050" stroke-width="1" opacity=".7"/>
    ${[[24, 44, 0], [77, 52, 1.6], [26, 110, 2.8], [74, 104, .9]].map(([x, y, d]) => `<circle class="cb-fly" style="animation-delay:-${d}s" cx="${x}" cy="${y}" r="2.6" fill="url(#${u}gl)"/>`).join('')}
    ${cbCorners('#e0c070', '#0a1406')}${cbGloss()}`},

  moon:{name:'Moonveil', glow:'#a8c4ff', edge:'#101634',
    svg:u => `<defs>${cbBase(u, '#24306a', '#080b20')}
      <radialGradient id="${u}mg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c8d8ff" stop-opacity=".32"/><stop offset=".45" stop-color="#c8d8ff" stop-opacity=".12"/><stop offset="1" stop-color="#c8d8ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}mn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b8c8ec"/></linearGradient>
      ${cbFrame(u, '#7a88b0', '#eef2ff', '#05071a')}
      <circle class="cb-pulse" cx="52" cy="72" r="34" fill="url(#${u}mg)"/>
      <path d="M58 48 A25 25 0 1 0 58 96 A20 20 0 1 1 58 48Z" fill="url(#${u}mn)" stroke="#05071a" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="44" cy="62" r="2.4" fill="#a8b8dc" opacity=".7"/><circle cx="40" cy="80" r="3.2" fill="#a8b8dc" opacity=".6"/><circle cx="47" cy="90" r="1.8" fill="#a8b8dc" opacity=".7"/>
      <g clip-path="url(#${u}in)"><path class="cb-drift" d="M-10 110 Q8 101 24 107 Q40 99 56 107 Q72 101 90 107 Q104 103 116 110 Q100 115 84 112 Q64 117 46 112 Q26 117 8 112 Q-2 114 -10 110Z" fill="#3a4a8a" opacity=".45"/>
        <path d="M0 128 Q20 118 40 124 Q62 114 80 124 Q92 120 100 124 L100 153 L0 153Z" fill="#0a0e26" stroke="#05071a" stroke-width="1.2"/></g>
      ${[[24, 30, 3.4, 0], [76, 36, 2.6, 1.1], [70, 62, 2, 2.2], [22, 98, 2.4, .5], [80, 90, 3, 1.7], [34, 22, 1.6, 2.7], [64, 24, 1.8, .9]].map(([x, y, r, d]) => `<path class="cb-twk" style="animation-delay:-${d}s" d="${cbStar(x, y, r, r * .32, 4, 0)}" fill="#f4f6ff"/>`).join('')}
      ${cbCorners('#dfe6ff', '#05071a')}${cbGloss()}`},

  citadel:{name:'Clockwork', glow:'#f0b25a', edge:'#0c2a2a',
    svg:u => `<defs>${cbBase(u, '#16504c', '#061c1c')}
      <linearGradient id="${u}br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd28a"/><stop offset=".55" stop-color="#c8873a"/><stop offset="1" stop-color="#7a4a1a"/></linearGradient>
      <linearGradient id="${u}cp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ae0d0"/><stop offset="1" stop-color="#2a8a80"/></linearGradient>
      ${cbFrame(u, '#7a4a1a', '#ffc870', '#061010')}
      <g class="cb-spin-s"><path d="${cbGear(50, 76.5, 29, 12, 4.5)}" fill="url(#${u}br)" stroke="#120a04" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="50" cy="76.5" r="19" fill="#0c3634" stroke="#120a04" stroke-width="1.8"/>
        ${[0, 60, 120, 180, 240, 300].map(a => { const r = a * Math.PI / 180; return `<circle cx="${(50 + Math.cos(r) * 22).toFixed(2)}" cy="${(76.5 + Math.sin(r) * 22).toFixed(2)}" r="1.5" fill="#120a04"/>`; }).join('')}</g>
      ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => { const r = a * Math.PI / 180, k = a % 90 ? 15 : 13; return `<path d="M${(50 + Math.cos(r) * k).toFixed(2)} ${(76.5 + Math.sin(r) * k).toFixed(2)} L${(50 + Math.cos(r) * 17).toFixed(2)} ${(76.5 + Math.sin(r) * 17).toFixed(2)}" stroke="#7ae0d0" stroke-width="${a % 90 ? .8 : 1.5}"/>`; }).join('')}
      <g class="cb-tick"><path d="M50 76.5 L50 63" stroke="#120a04" stroke-width="3" stroke-linecap="round"/><path d="M50 76.5 L50 63" stroke="#ffd28a" stroke-width="1.6" stroke-linecap="round"/></g>
      <path d="M50 76.5 L59 80" stroke="#120a04" stroke-width="3" stroke-linecap="round"/><path d="M50 76.5 L59 80" stroke="#ffd28a" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="50" cy="76.5" r="2.8" fill="url(#${u}cp)" stroke="#120a04" stroke-width="1.2"/>
      <g class="cb-spin-r" style="transform-origin:22px 30px"><path d="${cbGear(22, 30, 9, 8, 2.6)}" fill="url(#${u}cp)" stroke="#061010" stroke-width="1.4" stroke-linejoin="round"/><circle cx="22" cy="30" r="3" fill="#0c3634" stroke="#061010" stroke-width="1"/></g>
      <g class="cb-spin-r" style="transform-origin:78px 123px"><path d="${cbGear(78, 123, 9, 8, 2.6)}" fill="url(#${u}cp)" stroke="#061010" stroke-width="1.4" stroke-linejoin="round"/><circle cx="78" cy="123" r="3" fill="#0c3634" stroke="#061010" stroke-width="1"/></g>
      <path d="M70 26 H84 M70 30 H80 M16 123 H30 M20 127 H30" stroke="#c8873a" stroke-width="1.2" opacity=".75"/>
      ${cbGloss()}${cbShimmer(u, 'cb-shim cb-shim-slow')}`},

  desert:{name:'Sunscorch', glow:'#ffc04a', edge:'#6a2a0a',
    svg:u => `<defs>${cbBase(u, '#ffb03a', '#c44a14')}
      <radialGradient id="${u}sn" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#fff8c8"/><stop offset=".6" stop-color="#ffd45a"/><stop offset="1" stop-color="#ff9a2a"/></radialGradient>
      <radialGradient id="${u}sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0a0" stop-opacity=".8"/><stop offset="1" stop-color="#fff0a0" stop-opacity="0"/></radialGradient>
      ${cbFrame(u, '#8a4a14', '#ffe8a8', '#2a0e04')}
      <circle class="cb-pulse" cx="50" cy="66" r="32" fill="url(#${u}sg)"/>
      <g class="cb-spin-slow">${Array.from({length:12}, (_, i) => { const a = i * 30 * Math.PI / 180, b = a + .13, c = a - .13; return `<path d="M${(50 + Math.cos(c) * 19).toFixed(2)} ${(66 + Math.sin(c) * 19).toFixed(2)} L${(50 + Math.cos(a) * (i % 2 ? 27 : 31)).toFixed(2)} ${(66 + Math.sin(a) * (i % 2 ? 27 : 31)).toFixed(2)} L${(50 + Math.cos(b) * 19).toFixed(2)} ${(66 + Math.sin(b) * 19).toFixed(2)}Z" fill="#ffe27a" stroke="#2a0e04" stroke-width="1.3" stroke-linejoin="round"/>`; }).join('')}</g>
      <circle cx="50" cy="66" r="17" fill="url(#${u}sn)" stroke="#2a0e04" stroke-width="2.2"/>
      <path d="M43 64 Q46 61 49 64 M51 64 Q54 61 57 64" stroke="#8a3a0a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <g clip-path="url(#${u}in)"><path d="M-2 108 Q24 92 52 104 Q76 112 102 98 L102 153 L-2 153Z" fill="#d8642a" stroke="#2a0e04" stroke-width="1.8"/>
        <path d="M-2 124 Q30 110 60 122 Q82 130 102 118 L102 153 L-2 153Z" fill="#9a3a14" stroke="#2a0e04" stroke-width="1.8"/>
        <path d="M60 104 L70 90 L80 104Z" fill="#b8501c" stroke="#2a0e04" stroke-width="1.4" stroke-linejoin="round"/><path d="M70 90 L80 104 L72 104Z" fill="#8a3412"/>
        <path d="M10 112 Q30 104 50 110" stroke="#ffcf8a" stroke-width=".9" fill="none" opacity=".6"/></g>
      ${cbCorners('#ffe8a8', '#2a0e04')}${cbGloss()}`},

  peaks:{name:'Frostpeak', glow:'#a8dcff', edge:'#142438',
    svg:u => `<defs>${cbBase(u, '#2e5278', '#0a1424')}
      <linearGradient id="${u}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6ecfa"/><stop offset=".55" stop-color="#8ab8dc"/><stop offset="1" stop-color="#4a76a4"/></linearGradient>
      <linearGradient id="${u}rk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a90ac"/><stop offset="1" stop-color="#3a4a64"/></linearGradient>
      <linearGradient id="${u}au" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#f0c050"/><stop offset="1" stop-color="#a8781a"/></linearGradient>
      <clipPath id="${u}cc"><circle cx="50" cy="76.5" r="30"/></clipPath>
      ${cbFrame(u, '#9a7a2a', '#f0d88a', '#06101c')}
      <circle cx="50" cy="76.5" r="31" fill="url(#${u}sky)" stroke="#06101c" stroke-width="3.6"/>
      <g clip-path="url(#${u}cc)">
        <path d="M14 98 L28 76 L36 83 L47 66 L56 76 L64 69 L76 82 L88 98Z" fill="#9cb8d4" stroke="#4a6a8e" stroke-width=".8" stroke-linejoin="round" opacity=".9"/>
        <path class="cb-drift" d="M10 86 Q18 81 26 84 Q32 79 40 83 Q46 80 52 84 L52 88 L10 88Z" fill="#f4faff" opacity=".7"/>
        <path d="M16 108 L38 70 L46 79 L57 57 L84 108Z" fill="url(#${u}rk)" stroke="#06101c" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M57 57 L84 108 L64 108 L59 84Z" fill="#0a1424" opacity=".28"/>
        <path d="M38 70 L46 79 L42 108 L30 108Z" fill="#0a1424" opacity=".12"/>
        <path d="M57 57 L64.5 71 L60.5 68.5 L57.5 73.5 L54 68.5 L50.5 71.5Z" fill="#fbfdff" stroke="#06101c" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M38 70 L42.5 77.5 L40 76.5 L37.5 80 L35.5 76Z" fill="#fbfdff" stroke="#06101c" stroke-width="1" stroke-linejoin="round"/>
        <path d="M54 64 L57 57 L59.5 61" stroke="#fff" stroke-width=".8" fill="none" opacity=".5"/>
        <path class="cb-drift2" d="M56 92 Q64 88 72 91 Q78 87 86 90 Q92 89 96 92 L96 96 L56 96Z" fill="#eef6ff" opacity=".6"/>
        <path d="M14 102 Q34 96 50 100 Q68 104 86 99 L86 110 L14 110Z" fill="#22344e" stroke="#06101c" stroke-width="1.4"/>
        ${[[30, 0, 4.2], [44, 1.4, 5], [58, .6, 4.6], [70, 2.3, 5.4], [36, 3.1, 4.8], [64, 3.8, 4.4], [50, 2.7, 5.2], [24, 1.9, 4.9]].map(([x, d, t], i) => `<circle class="cb-snow" style="animation-delay:-${d}s;animation-duration:${t}s" cx="${x}" cy="${44 + (i % 3) * 3}" r="${.6 + (i % 3) * .25}" fill="#fff"/>`).join('')}
      </g>
      <circle cx="50" cy="76.5" r="31" fill="none" stroke="#e8c868" stroke-width="1.6"/>
      ${[[20, 44, 0], [80, 50, 1.2], [22, 106, 2.1], [79, 102, .6], [30, 136, 1.7], [70, 18, 2.6]].map(([x, y, d]) => `<path class="cb-twk" style="animation-delay:-${d}s" d="${cbStar(x, y, 2.2, .5, 6, 0)}" fill="#dff0ff" opacity=".8"/>`).join('')}
      ${[[50, 30], [50, 123]].map(([x, y]) => `<path d="M${x} ${y - 6} L${x + 5.2} ${y - 3} L${x + 5.2} ${y + 3} L${x} ${y + 6} L${x - 5.2} ${y + 3} L${x - 5.2} ${y - 3}Z" fill="url(#${u}au)" stroke="#06101c" stroke-width="1.2" stroke-linejoin="round"/><path class="cb-rune" d="M${x} ${y - 3.4} L${x} ${y + 3.4} M${x} ${y - 1} L${x + 2.4} ${y - 3} M${x} ${y + 1} L${x - 2.4} ${y - 1}" stroke="#2a4a74" stroke-width="1.1" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M28 30 H41 M59 30 H72 M28 123 H41 M59 123 H72" stroke="#c8a050" stroke-width="1" opacity=".7"/>
      ${cbCorners('#e8c868', '#06101c')}${cbGloss()}`},

  crest:{name:'Royal Crest', glow:'#ffd25a', edge:'#3a0814',
  svg:u => `<defs>${cbBase(u, '#7a1430', '#2a0610')}
    <linearGradient id="${u}sh" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3460c0"/><stop offset="1" stop-color="#142a6a"/></linearGradient>
    <linearGradient id="${u}au" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#f0c050"/><stop offset="1" stop-color="#b07a1a"/></linearGradient>
    <clipPath id="${u}fc"><path d="M50 56 C56 62 58 71 51 83 L49 83 C42 71 44 62 50 56Z M52 83 C55 73 63 68 69 71 C74 74 71 81 66 79 C64 84 57 86 53 84Z M48 83 C45 73 37 68 31 71 C26 74 29 81 34 79 C36 84 43 86 47 84Z M40 84 H60 V89 H40Z M46 89 L50 99 L54 89Z"/></clipPath>
    ${cbFrame(u, '#a8782a', '#ffe08a', '#14040a')}
    <path d="M29 50 H71 V82 Q71 104 50 115 Q29 104 29 82Z" fill="#14040a"/>
    <path d="M31 52 H69 V82 Q69 102.5 50 112.5 Q31 102.5 31 82Z" fill="url(#${u}sh)" stroke="url(#${u}au)" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M35 56 H65 V82 Q65 99 50 107.5 Q35 99 35 82Z" fill="none" stroke="#ffe08a" stroke-width=".6" opacity=".5"/>
    <g><path d="M50 56 C56 62 58 71 51 83 L49 83 C42 71 44 62 50 56Z M52 83 C55 73 63 68 69 71 C74 74 71 81 66 79 C64 84 57 86 53 84Z M48 83 C45 73 37 68 31 71 C26 74 29 81 34 79 C36 84 43 86 47 84Z" transform="translate(50 80) scale(.92) translate(-50 -79)" fill="url(#${u}au)" stroke="#14040a" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="41.5" y="82.2" width="17" height="4.4" rx="1" fill="url(#${u}au)" stroke="#14040a" stroke-width="1.3" transform="translate(50 80) scale(.92) translate(-50 -79)"/>
      <path d="M46 88 L50 98 L54 88Z" fill="url(#${u}au)" stroke="#14040a" stroke-width="1.3" stroke-linejoin="round" transform="translate(50 80) scale(.92) translate(-50 -79)"/>
      <g clip-path="url(#${u}fc)" transform="translate(50 80) scale(.92) translate(-50 -79)"><path class="cb-shim" d="M-40 50 L-30 50 L-56 104 L-66 104Z" fill="#fff" opacity=".55"/></g></g>
    <path d="M36 50 L33.5 37 L42 43.5 L50 33 L58 43.5 L66.5 37 L64 50Z" fill="url(#${u}au)" stroke="#14040a" stroke-width="1.7" stroke-linejoin="round"/>
    <path d="M36.5 47 H63.5" stroke="#8a5a14" stroke-width=".9"/>
    ${[[33.5, 37], [50, 33], [66.5, 37]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="url(#${u}au)" stroke="#14040a" stroke-width="1"/>`).join('')}
    <circle cx="50" cy="44" r="2" fill="#d8283a" stroke="#14040a" stroke-width=".9"/>
    <path class="cb-twk" d="${cbStar(49.4, 43.3, 2.4, .5, 4, 0)}" fill="#fff"/>
    <path d="M50 120 L54 125 L50 130 L46 125Z" fill="url(#${u}au)" stroke="#14040a" stroke-width="1.1"/>
    <path d="M30 125 H43 M57 125 H70" stroke="#c8902a" stroke-width="1" opacity=".75"/>
    <path d="M22 60 Q16 82 26 104 M78 60 Q84 82 74 104" stroke="#c8902a" stroke-width="1" fill="none" opacity=".5"/>
    ${cbCorners('url(#' + u + 'au)', '#14040a')}${cbGloss()}`},

  astral:{name:'Starchart', glow:'#6ad8ff', edge:'#0a1626',
    svg:u => `<defs>${cbBase(u, '#18304a', '#04080f', true)}
      <linearGradient id="${u}cy" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bff0ff"/><stop offset="1" stop-color="#4ab0e0"/></linearGradient>
      <radialGradient id="${u}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6ad8ff" stop-opacity=".45"/><stop offset="1" stop-color="#6ad8ff" stop-opacity="0"/></radialGradient>
      ${cbFrame(u, '#5a8aa8', '#cfefff', '#02050a')}
      <path d="M20 30 L33 40 L28 56 M72 26 L80 42 L68 50 M24 104 L36 118 L30 132 M70 112 L82 124 L74 134" stroke="#8ad0f0" stroke-width=".7" fill="none" opacity=".55"/>
      ${[[20, 30, 1.6, 0], [33, 40, 1.2, .8], [28, 56, 1.4, 1.6], [72, 26, 1.5, 2.3], [80, 42, 1.2, .4], [68, 50, 1.1, 1.2], [24, 104, 1.3, 2.0], [36, 118, 1.6, .2], [30, 132, 1.1, 2.6], [70, 112, 1.4, 1.4], [82, 124, 1.2, .6], [74, 134, 1.5, 2.9]].map(([x, y, r, d]) => `<path class="cb-twk" style="animation-delay:-${d}s" d="${cbStar(x, y, r * 1.8, r * .5, 4, 0)}" fill="#e8f8ff"/>`).join('')}
      <circle class="cb-pulse" cx="50" cy="76.5" r="30" fill="url(#${u}gl)"/>
      <circle cx="50" cy="76.5" r="33" fill="none" stroke="#02050a" stroke-width="3.4"/><circle cx="50" cy="76.5" r="33" fill="none" stroke="url(#${u}cy)" stroke-width="1.5"/>
      <g class="cb-spin-vs"><circle cx="50" cy="76.5" r="27" fill="none" stroke="#8ad0f0" stroke-width="1.1" stroke-dasharray="3 2.2"/>
        ${Array.from({length:8}, (_, i) => { const a = i * Math.PI / 4; return `<circle cx="${(50 + Math.cos(a) * 33).toFixed(2)}" cy="${(76.5 + Math.sin(a) * 33).toFixed(2)}" r="${i % 2 ? 1.2 : 2}" fill="#cfefff" stroke="#02050a" stroke-width=".8"/>`; }).join('')}</g>
      <g class="cb-spin-vsr"><circle cx="50" cy="76.5" r="19" fill="none" stroke="#4ab0e0" stroke-width="1"/>
        ${Array.from({length:24}, (_, i) => { const a = i * Math.PI / 12, k = i % 6 ? 17 : 15; return `<path d="M${(50 + Math.cos(a) * k).toFixed(2)} ${(76.5 + Math.sin(a) * k).toFixed(2)} L${(50 + Math.cos(a) * 19).toFixed(2)} ${(76.5 + Math.sin(a) * 19).toFixed(2)}" stroke="#8ad0f0" stroke-width=".7"/>`; }).join('')}</g>
      <path d="${cbStar(50, 76.5, 13, 3, 4, 45)}" fill="#1a4a6a" stroke="#02050a" stroke-width="1.2" opacity=".9"/>
      <path d="${cbStar(50, 76.5, 15, 3.4, 4, 0)}" fill="url(#${u}cy)" stroke="#02050a" stroke-width="1.4" stroke-linejoin="round"/>
      <circle cx="50" cy="76.5" r="2" fill="#02050a"/>
      ${cbCorners('#cfefff', '#02050a')}${cbGloss()}`},

  crystal:{name:'Prism Heart', glow:'#ff7ad0', edge:'#1a1030',
  svg:u => { const O = [[50, 66], [42.5, 58.5], [33, 57.5], [25.5, 63], [23, 72.5], [27.5, 82], [50, 104], [72.5, 82], [77, 72.5], [74.5, 63], [67, 57.5], [57.5, 58.5]];
    const O2 = O.map(([x, y]) => [50 + (x - 50) * .86, 78 + (y - 78) * .86]); O.splice(0, O.length, ...O2);
    const f = cbFacets(50, 78, O, .52, '#8a2a6a', '#ffd6f0', -.5, -.85);
    const T = 'M' + f.T.map(p => p.map(v => v.toFixed(2)).join(' ')).join('L') + 'Z', Od = 'M' + O.map(p => p.join(' ')).join('L') + 'Z';
    return `<defs>${cbBase(u, '#2c2050', '#0a0818')}
    <linearGradient id="${u}tb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe0f4"/><stop offset=".5" stop-color="#ff8ad0"/><stop offset="1" stop-color="#c03a9a"/></linearGradient>
    <radialGradient id="${u}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8ad8" stop-opacity=".6"/><stop offset="1" stop-color="#ff8ad8" stop-opacity="0"/></radialGradient>
    <clipPath id="${u}hc"><path d="${Od}"/></clipPath>
    ${cbFrame(u, '#a8608a', '#ffd6ec', '#08060c')}
    <circle cx="50" cy="76.5" r="31" fill="#120c24" stroke="#08060c" stroke-width="3.6"/><circle cx="50" cy="76.5" r="31" fill="none" stroke="#f0b8d8" stroke-width="1.5"/>
    <circle cx="50" cy="76.5" r="26.5" fill="none" stroke="#a8608a" stroke-width=".6" opacity=".7"/>
    <circle class="cb-pulse" cx="50" cy="78" r="28" fill="url(#${u}gl)"/>
    ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return `<path d="M${(50 + Math.cos(r) * 27).toFixed(2)} ${(76.5 + Math.sin(r) * 27).toFixed(2)} L${(50 + Math.cos(r) * 30).toFixed(2)} ${(76.5 + Math.sin(r) * 30).toFixed(2)}" stroke="#f0b8d8" stroke-width="1"/>`; }).join('')}
    <path d="${Od}" fill="none" stroke="#08060c" stroke-width="3.6" stroke-linejoin="round"/>
    ${f.out}<path d="${T}" fill="url(#${u}tb)" stroke="#08060c" stroke-width=".7" stroke-linejoin="round"/>
    <path d="M${f.T[1].join(' ')} L${f.T[3].join(' ')} L${f.T[4].join(' ')}Z" fill="#fff" opacity=".22"/>
    <g clip-path="url(#${u}hc)"><path class="cb-shim" d="M-40 50 L-30 50 L-58 110 L-68 110Z" fill="#fff" opacity=".5"/></g>
    ${[[33, 62, 0], [66, 76, 1.7], [50, 96, 2.9]].map(([x, y, d]) => `<path class="cb-twk" style="animation-delay:-${d}s" d="${cbStar(x, y, 3.4, .7, 4, 0)}" fill="#fff"/>`).join('')}
    ${[[50, 31], [50, 122]].map(([x, y]) => `<path d="M${x} ${y - 5} L${x + 3.6} ${y} L${x} ${y + 5} L${x - 3.6} ${y}Z" fill="url(#${u}tb)" stroke="#08060c" stroke-width="1.1"/>`).join('')}
    <path d="M30 31 H42 M58 31 H70 M30 122 H42 M58 122 H70" stroke="#c87aa8" stroke-width="1" opacity=".7"/>
    ${cbCorners('#ffd6ec', '#08060c')}${cbGloss()}`; }},

  maelstrom:{name:'Prismatic Maelstrom', glow:'#ff8ae0', edge:'#1a0a30',
    svg:u => { const C = [50, 76.5], P = (r, a) => [(C[0] + Math.cos(a) * r).toFixed(2), (C[1] + Math.sin(a) * r).toFixed(2)].join(' ');
      const arm = (a0, R, turn, w) => { const e1 = [], e2 = []; for(let i = 0; i <= 16; i++){ const t = i / 16, r = 3 + R * t, a = a0 + turn * t; e1.push(P(r, a)); e2.push(P(r, a + w * (1 - t) + .04)); } return 'M' + e1.join('L') + 'L' + e2.reverse().join('L') + 'Z'; };
      const COL = ['#ff3a8a', '#ff9a2a', '#ffe23a', '#3ae08a', '#2ab0ff', '#9a4aff'];
      const rg = (id, c, o = 1) => `<radialGradient id="${u}${id}" cx="50" cy="76.5" r="38" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity="${o}"/><stop offset=".22" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
      return `<defs>${cbBase(u, '#2a0c4a', '#05020c', true)}
      ${COL.map((c, i) => rg('a' + i, c)).join('')}
      <radialGradient id="${u}h0" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff4ab8" stop-opacity=".75"/><stop offset="1" stop-color="#ff4ab8" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}h1" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3ad8ff" stop-opacity=".75"/><stop offset="1" stop-color="#3ad8ff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}h2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd23a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd23a" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffe8fa"/><stop offset="1" stop-color="#ff8ae0" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}pf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5aa8"/><stop offset=".2" stop-color="#ffb03a"/><stop offset=".4" stop-color="#ffe85a"/><stop offset=".6" stop-color="#5ae8a0"/><stop offset=".8" stop-color="#4ab8ff"/><stop offset="1" stop-color="#b06aff"/></linearGradient>
      <linearGradient id="${u}pf2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5aa8"/><stop offset=".2" stop-color="#ffb03a"/><stop offset=".4" stop-color="#ffe85a"/><stop offset=".6" stop-color="#5ae8a0"/><stop offset=".8" stop-color="#4ab8ff"/><stop offset="1" stop-color="#b06aff"/></linearGradient>
      <linearGradient id="${u}au" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff0b0"/><stop offset=".5" stop-color="#f0c050"/><stop offset="1" stop-color="#a8781a"/></linearGradient>
      <clipPath id="${u}vc"><rect x="8" y="8" width="84" height="137" rx="4"/></clipPath>
      </defs>${cbBg(u)}
      <g clip-path="url(#${u}vc)">
        ${[[18, 22, 0], [30, 34, 1.1], [80, 26, 2.2], [70, 38, .4], [16, 120, 1.7], [28, 132, 2.8], [84, 118, .9], [72, 134, 2.4], [86, 70, 1.4], [14, 84, 3.0]].map(([x, y, d]) => `<path class="cb-twk" style="animation-delay:-${d}s" d="${cbStar(x, y, 1.8, .4, 4, 0)}" fill="#f4e8ff"/>`).join('')}
        ${[0, 1, 2].map(i => `<circle class="cb-hue" style="animation-delay:-${i * 2}s" cx="50" cy="76.5" r="46" fill="url(#${u}h${i})"/>`).join('')}
        <g class="cb-vspin1">${COL.map((c, i) => `<path d="${arm(i * Math.PI / 3, 36, 2.7, .62)}" fill="url(#${u}a${i})"/>`).join('')}</g>
        <g class="cb-vspin2" opacity=".55">${COL.map((c, i) => `<path d="${arm(i * Math.PI / 3 + .5, 30, -2.2, .3)}" fill="url(#${u}a${(i + 3) % 6})"/>`).join('')}</g>
        <g class="cb-vspin3"><circle cx="50" cy="76.5" r="35" fill="none" stroke="url(#${u}pf)" stroke-width="1.3" stroke-dasharray="7 3.5" opacity=".85"/></g>
        <g class="cb-vspin4"><circle cx="50" cy="76.5" r="24" fill="none" stroke="url(#${u}pf2)" stroke-width="1" stroke-dasharray="2 2.6" opacity=".8"/></g>
        ${Array.from({length:14}, (_, i) => `<g transform="rotate(${(i * 360 / 14 + (i % 3) * 9).toFixed(1)} 50 76.5)"><path class="cb-suck" style="animation-delay:-${(i * .37 % 3.2).toFixed(2)}s;animation-duration:${(2.6 + (i % 4) * .35).toFixed(2)}s" d="${cbStar(50, 76.5, i % 3 ? 1.6 : 2.4, .45, 4, 0)}" fill="${['#fff', '#ffe27a', '#9ae8ff', '#ffb0e8'][i % 4]}"/></g>`).join('')}
        <circle cx="50" cy="76.5" r="38" fill="none" stroke="#05020c" stroke-width="3"/><circle cx="50" cy="76.5" r="38" fill="none" stroke="url(#${u}au)" stroke-width="1.4"/>
        ${COL.concat(COL.slice(0, 2)).slice(0, 8).map((c, i) => { const q = P(38, i * Math.PI / 4 - Math.PI / 2).split(' '); return `<circle cx="${q[0]}" cy="${q[1]}" r="${i % 2 ? 1.5 : 2.3}" fill="${c}" stroke="#05020c" stroke-width="1"/>`; }).join('')}
        <circle class="cb-core" cx="50" cy="76.5" r="12" fill="url(#${u}core)"/>
        <path class="cb-corestar" d="${cbStar(50, 76.5, 6, 1.2, 4, 0)}" fill="#fff"/>
      </g>
      <rect x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="#05020c" stroke-width="4"/>
      <rect x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="url(#${u}pf)" stroke-width="2.4"/>
      <rect class="cb-hue2" x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="url(#${u}pf2)" stroke-width="2.4"/>
      <rect class="cb-frshim" x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="26 425" stroke-linecap="round" opacity=".8"/>
      <rect x="11" y="11" width="78" height="131" rx="3" fill="none" stroke="url(#${u}au)" stroke-width=".7" opacity=".6"/>
      ${[[11, 11], [89, 11], [11, 142], [89, 142]].map(([x, y], i) => `<path d="M${x} ${y - 5} L${x + 5} ${y} L${x} ${y + 5} L${x - 5} ${y}Z" fill="url(#${u}pf${i % 2 ? '2' : ''})" stroke="#05020c" stroke-width="1.2"/><path class="cb-twk" style="animation-delay:-${i * .8}s" d="${cbStar(x - 1, y - 1.2, 2.2, .45, 4, 0)}" fill="#fff"/>`).join('')}
      ${cbGloss()}`; }},
  /* 10.12.: It That Remembers (Ommathras Auge, Phase 4): unruhig, schaut oft ruckartig in andere Richtungen (Blickspruenge + Zucken wie TW Phase 4).
     Freischaltung: Achievement fin_abyssal (cardback_ui.js). Klein (<= 44 px, Container-Abfrage): ruhigere, kleinere Blickspruenge, kein Zucken, kein Staub. */
  omma:{name:'It That Remembers', glow:'#e6c860', edge:'#1e0c18',
    svg:u => { const C = [50, 74], h = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, f = v => v.toFixed(2);
      const ring = (n, r0, r1, sx, sy, j) => { let d = ''; for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, a2 = (i + .5) / n * Math.PI * 2, q1 = r0 + h(i + j) * 2.4, q2 = r1 + h(i + j + 9) * 5;
        d += (i ? 'L' : 'M') + f(C[0] + Math.cos(a) * q1 * sx) + ' ' + f(C[1] + Math.sin(a) * q1 * sy) + 'L' + f(C[0] + Math.cos(a2) * q2 * sx) + ' ' + f(C[1] + Math.sin(a2) * q2 * sy); } return d + 'Z'; };
      const blob = (n, r, nz, nt) => { let d = ''; for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, rr = r + (h(i * 1.7 + nt) - .5) * nz - (i % 9 === 4 ? nz * .9 : 0); d += (i ? 'L' : 'M') + f(C[0] + Math.cos(a) * rr) + ' ' + f(C[1] + Math.sin(a) * rr); } return d + 'Z'; };
      const hole = (() => { let d = ''; for(let i = 0; i < 30; i++){ const a = i / 30 * Math.PI * 2, rr = 1 + (h(i + 40) - .5) * .07; d += (i ? 'L' : 'M') + f(C[0] + Math.cos(a) * 22.5 * rr) + ' ' + f(C[1] + Math.sin(a) * 20 * rr); } return d + 'Z'; })();
      const teeth = Array.from({length:14}, (_, i) => { const a = i / 14 * Math.PI * 2 + .1, x = C[0] + Math.cos(a) * 22.6, y = C[1] + Math.sin(a) * 20.1, nx = -Math.cos(a), ny = -Math.sin(a), L = 3 + h(i + 30) * 2.6, w = 1.5;
        return `<path d="M${f(x - ny * w)} ${f(y + nx * w)}L${f(x + nx * L)} ${f(y + ny * L)}L${f(x + ny * w)} ${f(y - nx * w)}Z" fill="#b8ac94" stroke="#07040a" stroke-width=".55" stroke-linejoin="round"/>`; }).join('');
      const fib = Array.from({length:18}, (_, i) => { const a = i / 18 * Math.PI * 2, r0 = 7.4, r1 = 14 - (i % 3) * 1.4;
        return `M${f(C[0] + Math.cos(a) * r0)} ${f(C[1] + Math.sin(a) * r0)}Q${f(C[0] + Math.cos(a + .35) * (r0 + r1) / 2)} ${f(C[1] + Math.sin(a + .35) * (r0 + r1) / 2)} ${f(C[0] + Math.cos(a + .5) * r1)} ${f(C[1] + Math.sin(a + .5) * r1)}`; }).join('');
      const cr = [[.3, 6], [1.6, 5], [2.7, 7], [3.9, 4.5], [5.1, 6]].map(([a, L]) => { let p = `M${f(C[0] + Math.cos(a) * 7)} ${f(C[1] + Math.sin(a) * 7)}`, r = 7; for(let k = 0; k < 3; k++){ r += L / 3; const b = a + (k % 2 ? .14 : -.12); p += `L${f(C[0] + Math.cos(b) * r)} ${f(C[1] + Math.sin(b) * r)}`; } return p; }).join('');
      const veins = ['M24 58 C18 50 20 40 12 34', 'M76 58 C84 48 80 40 89 30', 'M26 94 C18 102 22 112 13 120', 'M74 94 C82 104 78 114 88 122', 'M50 42 C47 34 53 30 50 22'];
      const R = {cx:50, cy:124, r:7.2};
      const notches = Array.from({length:8}, (_, i) => { const a = (-90 + i * 45) * Math.PI / 180, x = R.cx + Math.cos(a) * R.r, y = R.cy + Math.sin(a) * R.r, lit = [0, 2, 3, 5, 6].includes(i), tq = i === 3 || i === 6;
        const tr = `transform="rotate(${i * 45} ${f(x)} ${f(y)})"`, col = tq ? '#6ae8e0' : '#f0d070';
        return `<g ${tr}><rect x="${f(x - 1.4)}" y="${f(y - 1.9)}" width="2.8" height="3.8" rx=".5" fill="${lit ? col : '#2a2030'}" stroke="#07040a" stroke-width=".6"/>${lit ? `<rect class="cb-rune" style="animation-delay:-${(i * .53).toFixed(2)}s" x="${f(x - 2.4)}" y="${f(y - 2.9)}" width="4.8" height="5.8" rx="1.4" fill="${col}" fill-opacity=".38"/>` : ''}</g>`; }).join('');
      return `<defs>${cbBase(u, '#4a1a44', '#07030a', true)}
      <radialGradient id="${u}rim" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#7a2e4e"/><stop offset=".6" stop-color="#3a1428"/><stop offset="1" stop-color="#0a060c"/></radialGradient>
      <radialGradient id="${u}ir" cx=".46" cy=".44" r=".55"><stop offset="0" stop-color="#fff4c0"/><stop offset=".36" stop-color="#f2d468"/><stop offset=".74" stop-color="#b8902e"/><stop offset="1" stop-color="#3a2a0c"/></radialGradient>
      <radialGradient id="${u}pu" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000"/><stop offset=".75" stop-color="#050308"/><stop offset="1" stop-color="#2a1834"/></radialGradient>
      <radialGradient id="${u}gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd860" stop-opacity=".7"/><stop offset="1" stop-color="#ffd860" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}au" cx=".5" cy=".5" r=".5"><stop offset=".5" stop-color="#7a2a52" stop-opacity=".55"/><stop offset="1" stop-color="#7a2a52" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}tn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a3456"/><stop offset="1" stop-color="#26142a"/></linearGradient>
      <clipPath id="${u}h"><path d="${hole}"/></clipPath>
      ${cbFrame(u, '#5a4a3c', '#d8ccb0', '#050307')}
      <g clip-path="url(#${u}in)">
        <circle class="cb-pulse" cx="50" cy="74" r="44" fill="url(#${u}au)"/>
        ${veins.map((d, i) => `<path d="${d}" fill="none" stroke="#07040a" stroke-width="2.4" stroke-linecap="round"/><path class="cb-rune" style="animation-delay:-${(i * .7).toFixed(1)}s;animation-duration:3.4s" d="${d}" fill="none" stroke="#9a3450" stroke-width="1" stroke-linecap="round"/>`).join('')}
        ${[[9, 150, 1], [91, 150, -1]].map(([x, y, s], i) => `<g class="cb-sway${i ? '2' : ''}"><path d="M${x} ${y} C${x - s * 2} ${y - 22} ${x + s * 10} ${y - 30} ${x + s * 4} ${y - 44} C${x + s * 1} ${y - 50} ${x + s * 7} ${y - 54} ${x + s * 9} ${y - 50} C${x + s * 6} ${y - 46} ${x + s * 13} ${y - 34} ${x + s * 7} ${y} Z" fill="url(#${u}tn)" stroke="#07040a" stroke-width="1.3" stroke-linejoin="round"/><path d="M${x + s * 2.5} ${y - 6} C${x + s * 2} ${y - 22} ${x + s * 9} ${y - 30} ${x + s * 5} ${y - 42}" fill="none" stroke="#a07aa8" stroke-width=".7" opacity=".5"/></g>`).join('')}
        ${Array.from({length:10}, (_, i) => `<g transform="rotate(${(i * 36 + (i % 3) * 11).toFixed(1)} 50 74)"><circle class="cb-suck cbo-dust" style="animation-delay:-${(i * .41 % 3.6).toFixed(2)}s;animation-duration:${(3.2 + (i % 4) * .4).toFixed(2)}s" cx="50" cy="74" r="${i % 3 ? .9 : 1.3}" fill="${i % 3 ? '#ffe08a' : '#fff4c8'}"/></g>`).join('')}
      </g>
      <g class="cbo-rim"><path d="${ring(22, 25.5, 30, 1.12, .98, 0)}" fill="url(#${u}rim)" stroke="#07040a" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="${ring(22, 25.5, 30, 1.12, .98, 0)}" fill="none" stroke="#7a3a52" stroke-width=".6" opacity=".6" transform="translate(5 7.4) scale(.9)"/></g>
      <path d="${hole}" fill="#050307" stroke="#3a1e2a" stroke-width="3.2"/>
      <g clip-path="url(#${u}h)">
        <circle class="cb-pulse cbo-glow" cx="50" cy="74" r="21" fill="url(#${u}gw)"/>
        <g class="cbo-look"><g class="cbo-tw">
          <path d="${blob(36, 15, 1.6, 0)}" fill="url(#${u}ir)" stroke="#07040a" stroke-width="1"/>
          <path d="${fib}" fill="none" stroke="#7a5a1c" stroke-width=".5" opacity=".6"/>
          <path d="${cr}" fill="none" stroke="#020103" stroke-width=".55" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>
          <g class="cbo-pu"><path d="${blob(22, 6.6, 1.6, 3)}" fill="none" stroke="#5a3a6a" stroke-width="2.4" opacity=".5"/><path d="${blob(22, 6.4, 1.6, 3)}" fill="url(#${u}pu)" stroke="#07040a" stroke-width=".8" stroke-linejoin="round"/></g>
        </g></g>
        <circle cx="44.6" cy="68.6" r="1.6" fill="#fff8e8" opacity=".7"/><circle cx="54.5" cy="79" r=".6" fill="#fff8e8" opacity=".35"/>
      </g>
      ${teeth}
      ${[[43, 92, 14, 0], [58, 91, 18, 1.3]].map(([x, y, L, d]) => `<path d="M${x - 1.1} ${y} Q${x - 1.5} ${y + L * .5} ${x - .8} ${y + L} Q${x} ${y + L + 2} ${x + .8} ${y + L} Q${x + .5} ${y + L * .5} ${x + 1.1} ${y}Z" fill="#030205" stroke="#2a1e30" stroke-width=".5"/><circle class="cbo-drop" style="animation-delay:-${d}s" cx="${x}" cy="${y + L + 1.6}" r="1.1" fill="#030205" stroke="#2a1e30" stroke-width=".4"/>`).join('')}
      <circle cx="${R.cx}" cy="${R.cy}" r="${R.r}" fill="none" stroke="#07040a" stroke-width="4.6"/><circle cx="${R.cx}" cy="${R.cy}" r="${R.r}" fill="none" stroke="#2a2030" stroke-width="2.6"/>${notches}
      <path d="M50 22.5 L53.4 28.5 L50 34.5 L46.6 28.5Z" fill="#d8ccb0" stroke="#07040a" stroke-width="1.1"/><circle cx="50" cy="28.5" r="1.3" fill="#e6c860" stroke="#07040a" stroke-width=".5"/>
      <path d="M30 28.5 H42 M58 28.5 H70 M30 124 H39 M61 124 H70" stroke="#8a7a62" stroke-width="1" opacity=".7"/>
      <rect x="11" y="11" width="78" height="131" rx="3" fill="none" stroke="#5aa8a4" stroke-width=".5" opacity=".35"/>
      ${cbCorners('#d8ccb0', '#050307')}${cbGloss()}
      <rect class="cb-frshim cbo-shim" x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="#fff4d8" stroke-width="1.2" stroke-dasharray="20 431" stroke-linecap="round"/>`; }},
  /* 22.12.: fruehe Level-Belohnungen (Spielerlevel 15/25): ruhiger als die spaeten Ruecken (nur sanftes Glimmen, Atmen, Gluehwuermchen) */
  knot:{name:"Wayfarer's Knot", lvl:15, glow:'#e8c890', edge:'#0e2a20',
    svg:u => { const K = cbKnotPaths(), cord = (d, w, x = '') => `<path d="${d}" fill="none" stroke="#0b0612" stroke-width="${w + 3}" stroke-linejoin="round"${x}/>`
        + `<path d="${d}" fill="none" stroke="url(#${u}cd)" stroke-width="${w}" stroke-linejoin="round"${x}/><path d="${d}" fill="none" stroke="#7a5a2a" stroke-width="${w * .8}" stroke-dasharray=".9 2.1" opacity=".55"${x}/>`;
      const over = K.over.map(d => cord(d, 4.8, ' stroke-linecap="butt"')).join('');
      return `<defs>${cbBase(u, '#1e5a44', '#06140e')}
      <radialGradient id="${u}gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe0a0" stop-opacity=".5"/><stop offset="1" stop-color="#ffe0a0" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}cd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0c8"/><stop offset=".5" stop-color="#e0c088"/><stop offset="1" stop-color="#a8844a"/></linearGradient>
      <pattern id="${u}wv" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#8ae0b0" stroke-width=".5" opacity=".14"/></pattern>
      ${cbFrame(u, '#6a5a3a', '#e8d4a0')}
      <g clip-path="url(#${u}in)">
        <rect x="8" y="8" width="84" height="137" fill="url(#${u}wv)"/>
        <rect x="14" y="14" width="72" height="125" rx="3" fill="none" stroke="#e8d4a0" stroke-width=".6" stroke-dasharray="2 2" opacity=".35"/>
        <circle class="cb-pulse" style="animation-duration:6.4s" cx="50" cy="78" r="38" fill="url(#${u}gw)"/>
        <circle cx="50" cy="78" r="31" fill="#0a2018" stroke="#0b0612" stroke-width="2.6"/><circle cx="50" cy="78" r="31" fill="none" stroke="#c8a868" stroke-width="1.2"/>
        <circle cx="50" cy="78" r="27.6" fill="none" stroke="#c8a868" stroke-width=".5" opacity=".5"/>
        ${cord(K.main, 4.8)}${over}
        <path class="cb-glim" style="animation-duration:5.6s" d="${K.main}" fill="none" stroke="#fff8e0" stroke-width="1" opacity=".5" stroke-linejoin="round"/>
        ${[[50, 30], [50, 126]].map(([x, y]) => `<path d="M${x} ${y - 5}L${x + 4} ${y}L${x} ${y + 5}L${x - 4} ${y}Z" fill="#e8d4a0" stroke="#0b0612" stroke-width="1.1"/>`).join('')}
        <path d="M24 30H42M58 30H76M24 126H42M58 126H76" stroke="#c8a868" stroke-width=".8" opacity=".6"/>
        ${[[20, 52, 0], [80, 60, 1.7], [24, 108, 3.1], [78, 112, 2.3]].map(([x, y, d]) => `<circle class="cb-fly" style="animation-delay:-${d}s;animation-duration:${(5.4 + d * .4).toFixed(1)}s" cx="${x}" cy="${y}" r="1.1" fill="#ffe8a8"/>`).join('')}
      </g>${cbCorners('#e8d4a0')}${cbGloss()}`; }},
  fox:{name:'Sleeping Fox', lvl:25, glow:'#ffa860', edge:'#140c26',
    svg:u => { const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(19); let st = '';
      for(let i = 0; i < 18; i++) st += `<circle class="${i % 3 ? '' : 'cb-twk'}" style="animation-delay:-${(i * .7).toFixed(1)}s" cx="${(12 + R() * 76).toFixed(1)}" cy="${(12 + R() * 48).toFixed(1)}" r="${(.35 + R() * .7).toFixed(2)}" fill="#f0e8ff" opacity="${(.5 + R() * .5).toFixed(2)}"/>`;
      const pine = (x, y, h) => `<path d="M${x} ${y - h}L${x + h * .32} ${y - h * .45}L${x + h * .18} ${y - h * .45}L${x + h * .42} ${y}H${x - h * .42}L${x - h * .18} ${y - h * .45}L${x - h * .32} ${y - h * .45}Z" fill="#120c2a"/>`;
      return `<defs>${cbBase(u, '#2e2468', '#08061a')}
      <linearGradient id="${u}fx" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#ffb86a"/><stop offset=".55" stop-color="#e8702a"/><stop offset="1" stop-color="#a8401a"/></linearGradient>
      <linearGradient id="${u}tl" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8581e"/><stop offset=".6" stop-color="#f08a3a"/><stop offset="1" stop-color="#ffb070"/></linearGradient>
      <linearGradient id="${u}cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8ec"/><stop offset="1" stop-color="#e8d4bc"/></linearGradient>
      <linearGradient id="${u}gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4a3a"/><stop offset="1" stop-color="#0e1e18"/></linearGradient>
      <radialGradient id="${u}ff" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0a0" stop-opacity=".8"/><stop offset="1" stop-color="#ffd860" stop-opacity="0"/></radialGradient>
      ${cbFrame(u, '#8a4a1a', '#ffc890')}
      <g clip-path="url(#${u}in)">
        ${st}
        <g transform="translate(0 -17)">
        ${pine(18, 92, 30)}${pine(28, 94, 22)}${pine(80, 90, 34)}${pine(70, 95, 20)}${pine(90, 96, 24)}
        <path d="M8 104Q30 92 52 98Q74 92 92 102V180H8Z" fill="url(#${u}gr)" stroke="#0b0612" stroke-width="1.6"/>
        <path d="M16 102Q18 98 20 102M78 100Q80 96 82 100M60 99Q61 96 63 99" stroke="#4a7a5a" stroke-width="1" fill="none" opacity=".8"/>
        <ellipse cx="50" cy="126" rx="34" ry="5" fill="#000" opacity=".4"/>
        <g class="cbf-breathe">
          <path d="M74 112C86 110 92 100 88 90C86 86 82 86 82 90C84 98 80 104 72 104Z" fill="url(#${u}tl)" stroke="#0b0612" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M22 108C22 94 36 86 52 86C68 86 80 94 80 106C80 118 68 124 50 124C34 124 22 120 22 108Z" fill="url(#${u}fx)" stroke="#0b0612" stroke-width="2" stroke-linejoin="round"/>
          <path d="M52 86C68 86 80 94 80 106C80 112 77 116 72 119C76 108 70 94 52 90Z" fill="#a8401a" opacity=".45"/>
          <path d="M34 98Q44 92 56 93M60 95Q70 96 74 102" stroke="#ffd0a0" stroke-width="1" fill="none" opacity=".3"/>
          <path d="M84 104C90 112 86 126 70 130C52 134 30 132 20 124C14 119 16 112 22 112C30 118 44 122 58 120C70 118 78 112 84 104Z" fill="url(#${u}tl)" stroke="#0b0612" stroke-width="2" stroke-linejoin="round"/>
          <path d="M22 112C16 112 14 119 20 124C24 127 30 129 36 130C30 126 28 120 31 116C27 115 24 114 22 112Z" fill="url(#${u}cr)" stroke="#0b0612" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M40 124Q56 126 72 122" stroke="#ffd0a0" stroke-width="1" fill="none" opacity=".35"/><path d="M76 120Q82 116 84 110" stroke="#7a2a0a" stroke-width="1" fill="none" opacity=".6"/>
          <g class="cbf-ear"><path d="M30 92L25 78L36 87Z" fill="#c8581e" stroke="#0b0612" stroke-width="1.6" stroke-linejoin="round"/><path d="M29.4 89L27 82L32.4 86.6Z" fill="#3a1a10"/></g>
          <path d="M40 89L42 76L48 88Z" fill="#e8702a" stroke="#0b0612" stroke-width="1.6" stroke-linejoin="round"/><path d="M41.6 87L42.6 80L45.6 86.6Z" fill="#3a1a10"/>
          <path d="M26 100C26 92 32 87 39 87C46 87 50 92 50 98C50 102 54 106 58 110C60 112 59 114 56 114C48 115 40 114 34 112C29 110 26 106 26 100Z" fill="url(#${u}fx)" stroke="#0b0612" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M36 106C42 108 50 110 58 110C60 112 59 114 56 114C48 115 40 114 34 112C31 111 30 108 36 106Z" fill="url(#${u}cr)"/>
          <path d="M26 100C26 92 32 87 39 87C46 87 50 92 50 98C50 102 54 106 58 110C60 112 59 114 56 114C48 115 40 114 34 112C29 110 26 106 26 100Z" fill="none" stroke="#0b0612" stroke-width="1.8" stroke-linejoin="round"/>
          <circle cx="57.6" cy="111.6" r="1.6" fill="#1a0e0a"/>
          <path d="M33 98Q35.6 100 38.4 98.4M42 99.4Q44.6 101.4 47 99.6" stroke="#2a1008" stroke-width="1.1" fill="none" stroke-linecap="round"/>
          <path d="M30 94Q32 89 37 88.4" stroke="#fff" stroke-width=".8" fill="none" opacity=".22"/>
        </g>
        </g>
        ${[[18, 132], [34, 140], [62, 136], [82, 128], [48, 128]].map(([x, y], i) => `<path d="M${x - 3} ${y}Q${x - 2} ${y - 4} ${x - 3.6} ${y - 7}M${x} ${y}Q${x} ${y - 5} ${x + .6} ${y - 9}M${x + 3} ${y}Q${x + 2.4} ${y - 4} ${x + 4} ${y - 6.4}" stroke="${i % 2 ? '#3a6a4a' : '#4a7a5a'}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".85"/>`).join('')}
        <path d="M70 140C72 137 76 137 77 139C75 141 72 141 70 140Z" fill="#c8682a" stroke="#0b0612" stroke-width=".8"/><path d="M26 122C28 119 31 119 32 121C30 123 28 123 26 122Z" fill="#a8501e" stroke="#0b0612" stroke-width=".8"/>
        ${[[58, 52, 0], [24, 60, 1.9], [78, 48, 3.2], [70, 66, 4.4]].map(([x, y, d]) => `<g class="cb-fly" style="animation-delay:-${d}s;animation-duration:${(5.6 + d * .3).toFixed(1)}s"><circle cx="${x}" cy="${y}" r="4.6" fill="url(#${u}ff)"/><circle cx="${x}" cy="${y}" r="1" fill="#fff4c0"/></g>`).join('')}
      </g>${cbCorners('#ffc890')}${cbGloss()}`; }},
  /* 21.12.: Level-Belohnungen (Spielerlevel 28/38/45/47/60). Gesperrt ueber Feld lvl (cardback_ui.js: cbOwned prueft das Spielerlevel). */
  sunken:{name:'Sunken Lantern', lvl:28, glow:'#ffc860', edge:'#062a30',
    svg:u => { const bub = [[26, 128, 2.2, 0], [31, 136, 1.4, 1.6], [70, 132, 1.8, .8], [74, 140, 1.2, 2.6], [62, 120, 1.1, 3.4], [36, 112, 1, 2.1]];
      return `<defs>${cbBase(u, '#13707a', '#021418')}
      <radialGradient id="${u}gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd070" stop-opacity=".85"/><stop offset=".5" stop-color="#ff9a3a" stop-opacity=".25"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bff4ff" stop-opacity=".32"/><stop offset="1" stop-color="#bff4ff" stop-opacity="0"/></linearGradient>
      <linearGradient id="${u}gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#fff6d0"/><stop offset="1" stop-color="#ffb84a"/></linearGradient>
      <linearGradient id="${u}mt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8acaa0"/><stop offset=".45" stop-color="#4a8a6a"/><stop offset="1" stop-color="#1e4a3a"/></linearGradient>
      <linearGradient id="${u}wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a9a5a"/><stop offset="1" stop-color="#0e4a2a"/></linearGradient>
      ${cbFrame(u, '#2a5a48', '#a8e0b8')}
      <g clip-path="url(#${u}in)">
        <path class="cb-pulse" style="animation-duration:6s" d="M30 8L44 8L26 145L4 145Z M58 8L66 8L80 145L66 145Z" fill="url(#${u}ray)"/>
        <path class="cb-drift" d="M4 36Q22 31 40 36T76 36T112 36" fill="none" stroke="#5ad0d8" stroke-width="1" opacity=".3"/><path class="cb-drift2" d="M-8 48Q12 43 30 48T66 48T102 48" fill="none" stroke="#5ad0d8" stroke-width=".8" opacity=".22"/>
        <circle class="cb-pulse" cx="50" cy="82" r="36" fill="url(#${u}gw)"/>
        <g class="cb-drift" style="animation-duration:18s"><path d="M66 40Q70 37 75 39L78 36.6L77.4 41.4L78 45L75 43Q70 44 66 40Z" fill="#0a3a40" stroke="#04181c" stroke-width=".8"/><circle cx="68.6" cy="39.4" r=".6" fill="#9ae8f0"/></g>
        ${bub.map(([x, y, r, d]) => `<circle class="cbz-bub" style="animation-delay:-${d}s" cx="${x}" cy="${y}" r="${r}" fill="#bff4ff" fill-opacity=".12" stroke="#bff4ff" stroke-width=".7" stroke-opacity=".75"/>`).join('')}
        <g class="cb-sway2"><path d="M9 146C15 128 10 118 18 102C20 116 23 126 22 146Z" fill="url(#${u}wd)" stroke="#04181c" stroke-width="1.3" stroke-linejoin="round"/><path d="M15 140Q15 124 18 108" stroke="#5ac888" stroke-width=".7" fill="none" opacity=".6"/></g>
        <g class="cb-sway"><path d="M91 146C85 126 90 116 83 98C80 114 77 126 79 146Z" fill="url(#${u}wd)" stroke="#04181c" stroke-width="1.3" stroke-linejoin="round"/></g>
        <g class="cb-sway2" style="animation-delay:-2s"><path d="M25 146C28 134 26 128 31 118C32 128 33 138 32 146Z" fill="#2a9a5a" stroke="#04181c" stroke-width="1.1" stroke-linejoin="round"/></g>
        <path d="M6 146Q20 138 34 142Q50 136 66 142Q80 138 94 146Z" fill="#06262a" stroke="#021012" stroke-width="1"/>
        <g class="cbz-swing">
          <path d="M50 8V54" stroke="#0b0612" stroke-width="3.2"/><path d="M50 8V54" stroke="#8aa49a" stroke-width="1.6" stroke-dasharray="2.6 1.4"/>
          <circle cx="50" cy="52" r="2.6" fill="none" stroke="#0b0612" stroke-width="2.4"/><circle cx="50" cy="52" r="2.6" fill="none" stroke="#a8c8b8" stroke-width="1"/>
          <path d="M39 61Q50 50 61 61Z" fill="url(#${u}mt)" stroke="#0b0612" stroke-width="1.6" stroke-linejoin="round"/>
          <rect x="37" y="60.5" width="26" height="4.4" rx="1.2" fill="url(#${u}mt)" stroke="#0b0612" stroke-width="1.5"/>
          <path d="M39.5 65H60.5L58.4 99H41.6Z" fill="url(#${u}gl)" stroke="#0b0612" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M44.6 68H55.4L54.4 96H45.6Z" fill="#fff8dc" opacity=".55"/>
          <path class="cb-flick" d="M50 72C53.6 77 55 80 55 83A5 5 0 0 1 45 83C45 80 46.4 77 50 72Z" fill="#ff8a2a" stroke="#7a2a06" stroke-width=".8"/>
          <path d="M50 77.6C51.4 79.6 52 80.8 52 82.2A2 2 0 0 1 48 82.2C48 80.8 48.6 79.6 50 77.6Z" fill="#fff2b0"/>
          <path d="M39.5 65L41.6 99M60.5 65L58.4 99M45 65L46 99M55 65L54 99" stroke="#1e4a3a" stroke-width="1.3"/>
          <rect x="37" y="98.4" width="26" height="4.6" rx="1.2" fill="url(#${u}mt)" stroke="#0b0612" stroke-width="1.5"/>
          <path d="M43 103H57L54 108.4H46Z" fill="#2a5a48" stroke="#0b0612" stroke-width="1.4" stroke-linejoin="round"/>
          <path d="M41.4 68Q41.8 80 42.8 94" stroke="#fff" stroke-width=".9" opacity=".22" fill="none"/>
          <circle cx="44" cy="67" r=".9" fill="#2a5a48"/><circle cx="58" cy="100.6" r="1.2" fill="#5a8a5a" opacity=".8"/><circle cx="41" cy="62.6" r="1" fill="#5a8a5a" opacity=".8"/>
        </g>
      </g>${cbCorners('#a8e0b8')}${cbGloss()}`; }},
  moth:{name:'Ashen Moth', lvl:38, glow:'#ff9a4a', edge:'#1a0e0c',
    svg:u => { const wingT = 'M48 72C40 54 26 40 14 40C8 42 6 50 9 60C12 70 22 78 34 80C40 81 45 79 48 76Z', wingB = 'M48 82C40 84 26 92 22 104C21 112 27 116 33 114C40 110 46 100 48 88Z';
      const ash = [[18, 20, 0], [34, 14, 1.8], [64, 18, .9], [82, 30, 2.6], [12, 50, 3.4], [88, 60, 1.2], [26, 34, 4], [74, 40, 2.2]];
      const W = (side) => { const m = side > 0 ? '' : ` transform="translate(100 0) scale(-1 1)"`; return `<g${m}><g class="cbz-wing">
          <path d="${wingT}" fill="url(#${u}wg)" stroke="#0b0612" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M14 40C8 42 6 50 9 60C12 70 22 78 34 80" fill="none" stroke="#2a1c1a" stroke-width="4" opacity=".45"/>
          <path d="M11 47Q13 45 15 46M8.6 55Q11 53.6 13 55M11 65Q13 62.6 15.6 64M18 72Q19 69.6 22 70.6" stroke="#d8c8b8" stroke-width="1.1" fill="none" opacity=".75"/>
          <path d="M47 74Q34 62 18 46M46 76Q30 70 12 62M45 74Q38 58 30 44" stroke="#2a1c1a" stroke-width=".8" fill="none" opacity=".7"/>
          <circle cx="28" cy="60" r="8" fill="#2a1410" stroke="#0b0612" stroke-width="1.5"/><circle class="cb-rune" style="animation-duration:3.6s" cx="28" cy="60" r="6" fill="#ff8a2a"/><circle cx="28" cy="60" r="3.2" fill="#ffd27a"/><circle cx="28" cy="60" r="1.6" fill="#2a1008"/>
          <path d="M${wingB.slice(1)}" fill="url(#${u}wb)" stroke="#0b0612" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M46 86Q36 92 28 106M44 84Q32 88 24 98" stroke="#2a1c1a" stroke-width=".8" fill="none" opacity=".7"/>
          <circle cx="32" cy="100" r="3.6" fill="#ffc060" stroke="#0b0612" stroke-width="1.1"/><circle cx="32" cy="100" r="1.4" fill="#2a1008"/>
          <path d="M14 44Q22 41 30 46" stroke="#fff" stroke-width=".9" opacity=".2" fill="none"/></g></g>`; };
      return `<defs>${cbBase(u, '#4e3a36', '#0c0606', true)}
      <radialGradient id="${u}gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8a3a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}wg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8908a"/><stop offset=".55" stop-color="#7a625c"/><stop offset="1" stop-color="#4a3632"/></linearGradient>
      <linearGradient id="${u}wb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a706a"/><stop offset="1" stop-color="#4a3632"/></linearGradient>
      <linearGradient id="${u}bd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6a5450"/><stop offset=".5" stop-color="#4a3a36"/><stop offset="1" stop-color="#2a1e1c"/></linearGradient>
      ${cbFrame(u, '#5a4a48', '#e0c0a8')}
      <g clip-path="url(#${u}in)">
        <circle class="cb-pulse" cx="50" cy="78" r="44" fill="url(#${u}gw)"/>
        <path d="M8 138Q30 128 50 134Q70 128 92 138V146H8Z" fill="#1a0e0c" opacity=".9"/>
        ${[[30, 140, 0], [44, 142, 1.2], [58, 140, 2.4], [70, 142, .6], [38, 138, 3]].map(([x, y, d]) => `<circle class="cb-ember" style="animation-delay:-${d}s" cx="${x}" cy="${y}" r="${d % 2 ? 1 : 1.4}" fill="#ffb060"/>`).join('')}
        ${ash.map(([x, y, d], i) => `<path class="cb-snow" style="animation-delay:-${d}s;animation-duration:${(5.2 + i % 3).toFixed(1)}s" d="M${x} ${y}l1.6 -.8l.8 1.4l-1.4 1z" fill="${i % 2 ? '#c8bcb8' : '#9a8c88'}"/>`).join('')}
        <g class="cbz-float">${W(1)}${W(-1)}
          <path d="M50 60C54 60 55.4 68 55.4 80C55.4 92 53 100 50 106C47 100 44.6 92 44.6 80C44.6 68 46 60 50 60Z" fill="url(#${u}bd)" stroke="#0b0612" stroke-width="1.8"/>
          <path d="M45.6 72H54.4M45.2 80H54.8M45.8 88H54.2M47 96H53" stroke="#1a100e" stroke-width="1" opacity=".8"/><path d="M47.4 64Q46.6 74 47 92" stroke="#fff" stroke-width=".8" opacity=".18" fill="none"/>
          <circle cx="50" cy="60.4" r="4.4" fill="#5a4642" stroke="#0b0612" stroke-width="1.5"/><circle cx="48.2" cy="59.6" r="1.1" fill="#ffb060"/><circle cx="51.8" cy="59.6" r="1.1" fill="#ffb060"/>
          <path d="M48.4 57Q44 46 36 43M51.6 57Q56 46 64 43" stroke="#0b0612" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M48.4 57Q44 46 36 43M51.6 57Q56 46 64 43" stroke="#c8a890" stroke-width=".9" fill="none" stroke-linecap="round"/>
          <path d="M45.6 51L43.6 51.8M43.4 48L41.2 48.4M41 45.6L39 45.6M54.4 51L56.4 51.8M56.6 48L58.8 48.4M59 45.6L61 45.6" stroke="#c8a890" stroke-width=".7"/>
        </g>
      </g>${cbCorners('#e0c0a8')}${cbGloss()}`; }},
  tome:{name:'Thornbound Tome', lvl:45, glow:'#c070ff', edge:'#140a20',
    svg:u => { const thorn = (x, y, r) => `<path d="M${x} ${y}l${(Math.cos(r) * 3.4).toFixed(2)} ${(Math.sin(r) * 3.4).toFixed(2)}l${(Math.cos(r + 2.1) * 2).toFixed(2)} ${(Math.sin(r + 2.1) * 2).toFixed(2)}z" fill="#5ab86a" stroke="#0b0612" stroke-width=".7" stroke-linejoin="round"/>`;
      const vine = (d, th) => `<path d="${d}" fill="none" stroke="#0b0612" stroke-width="3.6" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2e7a3e" stroke-width="2" stroke-linecap="round"/>${th.map(t => thorn(...t)).join('')}`;
      return `<defs>${cbBase(u, '#3e2052', '#0a0612')}
      <radialGradient id="${u}gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b06aff" stop-opacity=".6"/><stop offset="1" stop-color="#b06aff" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}cv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a3448"/><stop offset=".6" stop-color="#5a2236"/><stop offset="1" stop-color="#3a1424"/></linearGradient>
      <linearGradient id="${u}pg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4ead0"/><stop offset="1" stop-color="#bcae8c"/></linearGradient>
      <linearGradient id="${u}br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe6a0"/><stop offset=".5" stop-color="#c8963a"/><stop offset="1" stop-color="#6a4410"/></linearGradient>
      <linearGradient id="${u}ch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8d0dc"/><stop offset="1" stop-color="#6a7488"/></linearGradient>
      ${cbFrame(u, '#4a3a2a', '#d8b878')}
      <g clip-path="url(#${u}in)">
        <circle class="cb-pulse" cx="50" cy="78" r="40" fill="url(#${u}gw)"/>
        ${[[30, 120, 0], [70, 118, 1.3], [50, 124, 2.1], [40, 122, .7], [62, 126, 1.8]].map(([x, y, d]) => `<circle class="cb-spark" style="animation-delay:-${d}s;animation-duration:3.4s" cx="${x}" cy="${y}" r="1.2" fill="#e0b8ff"/>`).join('')}
        <path d="M27 44H73Q77 44 77 48V114Q77 118 73 118H27Z" fill="url(#${u}pg)" stroke="#0b0612" stroke-width="1.8"/>
        <path d="M74 47V115M75.6 48V114" stroke="#9a8c6c" stroke-width=".6"/>
        <path d="M23 41H69Q73 41 73 45V111Q73 115 69 115H23Z" fill="url(#${u}cv)" stroke="#0b0612" stroke-width="2.2"/>
        <path class="cbt-leak" d="M74.6 46.6V115.4M76.4 48V114" stroke="#d8a8ff" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M23 41H30V115H23Z" fill="#2e0e1c" stroke="#0b0612" stroke-width="1.6"/><path d="M23 52H30M23 104H30" stroke="#c8963a" stroke-width="1.6"/>
        <rect x="35" y="50" width="32" height="56" rx="1.4" fill="none" stroke="#0b0612" stroke-width="2.4"/><rect x="35" y="50" width="32" height="56" rx="1.4" fill="none" stroke="#c8963a" stroke-width="1"/>
        ${[[35, 50], [67, 50], [35, 106], [67, 106]].map(([x, y]) => `<path d="M${x} ${y - 3.4}L${x + 3.4} ${y}L${x} ${y + 3.4}L${x - 3.4} ${y}Z" fill="url(#${u}br)" stroke="#0b0612" stroke-width="1"/>`).join('')}
        ${['M43 58L47 62M59 58L55 62M43 98L47 94M59 98L55 94'].map(d => `<path class="cb-rune" d="${d}" stroke="#d8a8ff" stroke-width="1.1" stroke-linecap="round"/>`).join('')}
        <path d="M12 54L88 100" stroke="#0b0612" stroke-width="5.4" stroke-linecap="round"/><path d="M12 54L88 100" stroke="url(#${u}ch)" stroke-width="3" stroke-dasharray="4.2 1.4"/>
        <path d="M88 54L12 100" stroke="#0b0612" stroke-width="5.4" stroke-linecap="round"/><path d="M88 54L12 100" stroke="url(#${u}ch)" stroke-width="3" stroke-dasharray="4.2 1.4"/>
        <path d="M43 72H59V88Q59 90 57 90H45Q43 90 43 88Z" fill="url(#${u}br)" stroke="#0b0612" stroke-width="1.8"/>
        <path d="M45.4 72V67.4A5.6 5.6 0 0 1 56.6 67.4V72" fill="none" stroke="#0b0612" stroke-width="3.4"/><path d="M45.4 72V67.4A5.6 5.6 0 0 1 56.6 67.4V72" fill="none" stroke="#c8d0dc" stroke-width="1.6"/>
        <circle class="cb-pulse" style="animation-duration:3s" cx="51" cy="80" r="9" fill="url(#${u}gw)"/>
        <path d="M51 75.6L54.2 80L51 84.4L47.8 80Z" fill="#9a4aff" stroke="#0b0612" stroke-width="1"/><path class="cb-glim" d="M51 75.6L54.2 80L51 84.4L47.8 80Z" fill="#f0d8ff"/>
        <path d="M45 74Q45 82 45.6 88" stroke="#fff" stroke-width=".8" opacity=".3" fill="none"/>
        ${['M38 40l2 -3l2 3M39 38.6h2', 'M56 38l0 -4l3 2l-3 2', 'M48 36a2 2 0 1 1 3 1.6l-1 1.4', 'M64 40l1.6 -3.4M63 38h3.4'].map((d, i) => `<path class="cbt-glyph" style="animation-delay:-${(i * 1.15).toFixed(2)}s" d="${d}" fill="none" stroke="#e8c8ff" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
        <g class="cbt-vine">${vine('M10 22C22 30 18 42 30 38C38 35 36 26 44 24', [[17, 27, -1.2], [24, 39, 1.6], [36, 33, -1], [41, 25, -2]])}<circle cx="44" cy="24" r="3" fill="#b81a36" stroke="#0b0612" stroke-width="1"/><circle class="cb-glim" style="animation-duration:5s" cx="44" cy="24" r="2.4" fill="#ff5a6a"/><path d="M42.6 23.4Q44 22 45.4 23.6" stroke="#ff8a9a" stroke-width=".7" fill="none"/></g>
        <g class="cbt-vine2">${vine('M90 132C78 124 82 112 70 116C62 119 64 128 56 130', [[83, 127, 1.9], [76, 115, -1.5], [64, 121, 2.1], [59, 129, 1.1]])}<circle cx="56" cy="130" r="3" fill="#b81a36" stroke="#0b0612" stroke-width="1"/><circle class="cb-glim" style="animation-duration:5s" cx="56" cy="130" r="2.4" fill="#ff5a6a"/><path d="M54.6 129.4Q56 128 57.4 129.6" stroke="#ff8a9a" stroke-width=".7" fill="none"/></g>
        ${vine('M10 130C18 122 26 126 32 118', [[16, 125, -1.6], [26, 123, 1.6]])}
        ${vine('M90 24C82 30 76 26 68 32', [[84, 27, 1.6], [74, 28, -1.6]])}
        <path d="M26 46Q25 74 26 104" stroke="#fff" stroke-width=".9" opacity=".14" fill="none"/>
      </g>${cbCorners('#d8b878')}${cbGloss()}`; }},
  wisp:{name:"Will-o'-Wisp", lvl:47, glow:'#7affd8', edge:'#06201c',
    svg:u => { const reed = (x, h, l) => `<path d="M${x} 146Q${x + l * .3} ${146 - h * .6} ${x + l} ${146 - h}" fill="none" stroke="#0b0612" stroke-width="2.8" stroke-linecap="round"/><path d="M${x} 146Q${x + l * .3} ${146 - h * .6} ${x + l} ${146 - h}" fill="none" stroke="#1e3a34" stroke-width="1.4" stroke-linecap="round"/>`;
      const fl = 'M50 46C58 56 63 64 63 73C63 82 57 88 50 88C43 88 37 82 37 73C37 66 41 60 45 56C45 61 47 64 49.6 64.6C48.4 58 48.8 52 50 46Z';
      return `<defs>${cbBase(u, '#0e3a40', '#02080c')}
      <radialGradient id="${u}gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7affd8" stop-opacity=".7"/><stop offset=".5" stop-color="#3ad0c0" stop-opacity=".2"/><stop offset="1" stop-color="#3ad0c0" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0fff4"/><stop offset=".5" stop-color="#7affd8"/><stop offset="1" stop-color="#2ab8b0"/></linearGradient>
      <linearGradient id="${u}wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c3438"/><stop offset="1" stop-color="#04141a"/></linearGradient>
      <linearGradient id="${u}ms" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a8fff0" stop-opacity="0"/><stop offset=".5" stop-color="#a8fff0" stop-opacity=".22"/><stop offset="1" stop-color="#a8fff0" stop-opacity="0"/></linearGradient>
      ${cbFrame(u, '#2a5a52', '#a8f0d8')}
      <g clip-path="url(#${u}in)">
        ${[[16, 20], [28, 14], [72, 18], [86, 30], [60, 26], [20, 40], [82, 46]].map(([x, y], i) => `<circle class="cb-twk" style="animation-delay:-${i * .5}s" cx="${x}" cy="${y}" r="${i % 3 ? .8 : 1.2}" fill="#d8fff4"/>`).join('')}
        <path d="M8 104L16 92L22 98L30 84L38 96L44 90L50 100L58 88L66 98L74 86L82 96L92 90V114H8Z" fill="#06201e"/>
        <path d="M8 112Q30 106 50 110Q70 106 92 112V146H8Z" fill="url(#${u}wt)"/>
        <ellipse class="cb-pulse" cx="50" cy="118" rx="18" ry="3.6" fill="#7affd8" opacity=".35"/>
        <path class="cb-glim" style="animation-duration:4.4s" d="M40 121H60M44 125H56M46 129H54" stroke="#a8fff0" stroke-width="1" stroke-linecap="round"/>
        <rect class="cb-drift" x="-10" y="100" width="70" height="8" rx="4" fill="url(#${u}ms)"/><rect class="cb-drift2" x="40" y="108" width="70" height="7" rx="3.5" fill="url(#${u}ms)"/>
        ${reed(12, 40, 3)}${reed(16, 30, -2)}${reed(20, 22, 4)}${reed(86, 44, -3)}${reed(82, 32, 2)}${reed(78, 20, -3)}
        <path d="M12 106C10 102 13 98 15 100C17 102 15 106 12 106Z" fill="#3a6a4a" stroke="#0b0612" stroke-width=".9"/><path d="M86 102C84 98 87 94 89 96C91 98 89 102 86 102Z" fill="#3a6a4a" stroke="#0b0612" stroke-width=".9"/>
        <g class="cb-fly" style="animation-duration:6s;animation-delay:-2s"><circle cx="22" cy="60" r="6" fill="url(#${u}gw)"/><circle cx="22" cy="60" r="2" fill="#c8fff0" stroke="#0b0612" stroke-width=".8"/></g>
        <g class="cb-fly" style="animation-duration:5s;animation-delay:-3.6s"><circle cx="79" cy="70" r="5" fill="url(#${u}gw)"/><circle cx="79" cy="70" r="1.6" fill="#c8fff0" stroke="#0b0612" stroke-width=".7"/></g>
        <g class="cbz-float" style="animation-duration:4.6s">
          <circle class="cb-pulse2" cx="50" cy="72" r="28" fill="url(#${u}gw)"/>
          <g transform="translate(50 72) scale(1.28) translate(-50 -72)">
          <path d="${fl}" fill="url(#${u}fl)" stroke="#0b0612" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M56 56C61 64 63 70 61 78C59 84 55 87 50 88C56 82 58 72 56 56Z" fill="#2ab8b0" opacity=".5"/>
          <path d="M50 66C53.6 70.6 55.4 73.6 55.4 76.8A5.4 5.4 0 0 1 44.6 76.8C44.6 73.6 46.4 70.6 50 66Z" fill="#ffffff" opacity=".75"/>
          <ellipse class="cb-blink" cx="46.4" cy="74.4" rx="1.3" ry="1.8" fill="#0a2a2a"/><ellipse class="cb-blink" cx="53.6" cy="74.4" rx="1.3" ry="1.8" fill="#0a2a2a"/>
          <path d="M41 66Q41.6 60 45 57" stroke="#fff" stroke-width=".9" opacity=".3" fill="none"/>
          </g>
          ${[[44, 92, 0], [56, 94, 1.2], [50, 96, 2.2]].map(([x, y, d]) => `<circle class="cb-spark" style="animation-delay:-${d}s;animation-duration:3.2s" cx="${x}" cy="${y}" r="1" fill="#a8fff0"/>`).join('')}
        </g>
      </g>${cbCorners('#a8f0d8')}${cbGloss()}`; }},
  gate:{name:'Voidborn Gate', lvl:60, glow:'#c89aff', edge:'#0a0820',
    svg:u => { const st = (cx, cy, r, ri) => { const p = []; for(let i = 0; i < 8; i++){ const a = (-90 + i * 45) * Math.PI / 180, rr = i % 2 ? ri : r; p.push(`${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)}`); } return 'M' + p.join('L') + 'Z'; };
      const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7); let sky = '';
      for(let i = 0; i < 26; i++){ const a = R() * Math.PI * 2, r = 3 + R() * 22; sky += `<circle cx="${(50 + Math.cos(a) * r).toFixed(1)}" cy="${(88 + Math.sin(a) * r).toFixed(1)}" r="${(.3 + R() * .8).toFixed(2)}" fill="#e8dcff" opacity="${(.4 + R() * .6).toFixed(2)}"/>`; }
      /* Nebelarme: drei Spiralarme um die Portalmitte (50|88), drehen langsam */
      const arms = ['#b06aff', '#ff8ad8', '#6ac8ff'].map((c, k) => { let d = ''; for(let j = 0; j <= 14; j++){ const t = j / 14, a = k * 2.094 + t * 3.4, r = 3 + t * 26; d += (j ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (88 + Math.sin(a) * r).toFixed(1); }
        return `<path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity=".16"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1.4" stroke-linecap="round" opacity=".38"/>`; }).join('');
      return `<defs>${cbBase(u, '#1e1856', '#04020c')}
      <linearGradient id="${u}pr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ae4"/><stop offset=".33" stop-color="#ffd88a"/><stop offset=".66" stop-color="#9affc8"/><stop offset="1" stop-color="#8ad0ff"/></linearGradient>
      <linearGradient id="${u}pr2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9ae4"/><stop offset=".33" stop-color="#8ad0ff"/><stop offset=".66" stop-color="#c89aff"/><stop offset="1" stop-color="#9affc8"/></linearGradient>
      <radialGradient id="${u}vd" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#4a28a0"/><stop offset=".6" stop-color="#140a3a"/><stop offset="1" stop-color="#03010a"/></radialGradient>
      <linearGradient id="${u}stn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a4070"/><stop offset=".5" stop-color="#2e2650"/><stop offset="1" stop-color="#1a1434"/></linearGradient>
      <linearGradient id="${u}au" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="1" stop-color="#a87a20"/></linearGradient>
      <radialGradient id="${u}cg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f4e8ff" stop-opacity=".9"/><stop offset=".25" stop-color="#c89aff" stop-opacity=".55"/><stop offset=".6" stop-color="#7a4ad8" stop-opacity=".18"/><stop offset="1" stop-color="#4a28a0" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}dp" cx=".5" cy=".5" r=".5"><stop offset=".35" stop-color="#03010a" stop-opacity="0"/><stop offset="1" stop-color="#03010a" stop-opacity=".75"/></radialGradient>
      <clipPath id="${u}pc"><path d="M30 128V66A20 20 0 0 1 70 66V128Z"/></clipPath>
      ${cbFrame(u, '#8a6a20', '#ffe08a')}
      <g clip-path="url(#${u}in)">
        ${[[18, 20], [30, 14], [74, 18], [84, 34], [14, 62], [88, 92], [16, 132], [82, 134], [60, 140], [40, 18]].map(([x, y], i) => `<circle class="cb-twk" style="animation-delay:-${(i * .7).toFixed(1)}s" cx="${x}" cy="${y}" r="${i % 3 ? .9 : 1.4}" fill="#e8dcff"/>`).join('')}
        <path d="M24 130V64A26 26 0 0 1 76 64V130Z" fill="url(#${u}stn)" stroke="#0b0612" stroke-width="2.6"/>
        ${[[24, 76], [24, 92], [24, 108], [76, 76], [76, 92], [76, 108]].map(([x, y]) => `<path d="M${x} ${y}H${x < 50 ? x + 6 : x - 6}" stroke="#0b0612" stroke-width="1"/>`).join('')}
        <path d="M30 128V66A20 20 0 0 1 70 66V128Z" fill="url(#${u}vd)"/>
        <g clip-path="url(#${u}pc)"><g class="cb-spin-slow" style="transform-box:view-box;transform-origin:50px 88px">${sky}</g>
          <g class="cbg-neb">${arms}</g>
          <circle cx="50" cy="88" r="34" fill="url(#${u}dp)"/>
          ${[0, 1, 2, 3].map(i => `<circle class="cbg-tun" style="animation-delay:-${(i * 1.6).toFixed(1)}s" cx="50" cy="88" r="26" fill="none" stroke="${i % 2 ? '#8ad0ff' : '#d8b8ff'}" stroke-width="1.1"/>`).join('')}
          <circle class="cb-pulse" style="animation-duration:3.2s" cx="50" cy="88" r="17" fill="url(#${u}cg)"/>
          ${Array.from({length:8}, (_, i) => `<g transform="rotate(${i * 45 + (i % 2) * 17} 50 88)"><circle class="cbg-in" style="animation-delay:-${(i * .55).toFixed(2)}s;animation-duration:${(3.6 + (i % 3) * .5).toFixed(1)}s" cx="50" cy="88" r="${i % 3 ? .7 : 1}" fill="${['#fff', '#e8d0ff', '#c8f0ff'][i % 3]}"/></g>`).join('')}
          <g class="cb-spin-s" style="transform-box:view-box;transform-origin:50px 88px"><ellipse cx="50" cy="88" rx="17" ry="5" fill="none" stroke="#c8a8ff" stroke-width=".7" opacity=".5" transform="rotate(-20 50 88)"/></g></g>
        <path d="M30 128V66A20 20 0 0 1 70 66V128" fill="none" stroke="#0b0612" stroke-width="2.2"/>
        <path d="M27 128V64.6A23 23 0 0 1 73 64.6V128" fill="none" stroke="url(#${u}pr)" stroke-width="2"/>
        <path class="cb-hue2" d="M27 128V64.6A23 23 0 0 1 73 64.6V128" fill="none" stroke="url(#${u}pr2)" stroke-width="2"/>
        <g class="cbg-rays"><path d="${st(50, 88, 15, 1.2)}" fill="#e8d8ff" opacity=".3"/></g>
        <g class="cbg-core"><path d="${st(50, 88, 11, 3.2)}" fill="#f4ecff" stroke="#0b0612" stroke-width="1.3" stroke-linejoin="round"/><circle cx="50" cy="88" r="2.2" fill="#c89aff"/></g>
        <path d="M20 128H80V136H20Z" fill="url(#${u}au)" stroke="#0b0612" stroke-width="1.8"/><path d="M14 136H86V145H14Z" fill="#8a6a20" stroke="#0b0612" stroke-width="1.8"/>
        <path d="M22 130H78" stroke="#fff4c8" stroke-width=".8" opacity=".5"/>
        <path d="M44 34L50 23L56 34L50 40Z" fill="url(#${u}au)" stroke="#0b0612" stroke-width="1.6" stroke-linejoin="round"/><circle class="cb-rune" cx="50" cy="32" r="2" fill="#c89aff" stroke="#0b0612" stroke-width=".8"/>
        <path d="M18 70H24V128H18ZM76 70H82V128H76Z" fill="#3a3060" stroke="#0b0612" stroke-width="1.4"/>
        ${[[21, 84, 0], [21, 100, .9], [21, 116, 1.8], [79, 84, 1.35], [79, 100, 2.25], [79, 116, .45]].map(([x, y, d]) => `<path d="M${x} ${y - 2.6}L${x + 1.6} ${y}L${x} ${y + 2.6}L${x - 1.6} ${y}Z" fill="#1a1434"/><path class="cb-rune" style="animation-delay:-${d}s;animation-duration:2.7s" d="M${x} ${y - 2.6}L${x + 1.6} ${y}L${x} ${y + 2.6}L${x - 1.6} ${y}Z" fill="#c89aff"/>`).join('')}
        <path d="M17 66H25V71H17ZM75 66H83V71H75Z" fill="url(#${u}au)" stroke="#0b0612" stroke-width="1.2"/>
        <path d="M33 70A17 17 0 0 1 44 52" stroke="#fff" stroke-width="1" opacity=".18" fill="none"/>
      </g>${cbCorners('#ffe08a')}${cbGloss()}
      ${[[10, 10, 0], [90, 10, 1.1], [90, 143, 2.2], [10, 143, 3.3]].map(([x, y, d]) => `<path class="cbg-glint" style="animation-delay:-${d}s" d="M${x} ${y - 6}L${x + .9} ${y - .9}L${x + 6} ${y}L${x + .9} ${y + .9}L${x} ${y + 6}L${x - .9} ${y + .9}L${x - 6} ${y}L${x - .9} ${y - .9}Z" fill="#fff8e0"/>`).join('')}`; }},
};

let cardBackId = (() => { try { const v = localStorage.getItem('abyssCardBack'); return v && CARD_BACKS[v] ? v : 'abyss'; } catch(e){ return 'abyss'; } })();
function setCardBack(id){ if(!CARD_BACKS[id]) return false; cardBackId = id; try { localStorage.setItem('abyssCardBack', id); } catch(e){} cbRefreshPiles(true); try { cbRepaintPips(); } catch(e){} return true; }
/* Element des Kartenrueckens; size = Breite in px (Hoehe im Kartenformat). opt.still = ohne Animation, opt.id = bestimmter Ruecken */
function cardBackEl(size, opt = {}){
  const id = CARD_BACKS[opt.id] ? opt.id : (CARD_BACKS[cardBackId] ? cardBackId : 'abyss'), B = CARD_BACKS[id];
  const d = document.createElement('div'); d.className = 'cback cb-' + id + (opt.still ? ' cb-still' : ''); d.dataset.back = id;
  if(size){ d.style.width = size + 'px'; d.style.height = Math.round(size * CB_VB[1] / CB_VB[0]) + 'px'; }
  d.style.setProperty('--cbglow', B.glow); d.style.setProperty('--cbedge', B.edge);
  d.innerHTML = `<svg viewBox="0 0 ${CB_VB[0]} ${CB_VB[1]}" preserveAspectRatio="none">${B.svg('cb' + (cbUid++) + '_')}${'<rect x="1.5" y="1.5" width="97" height="150" rx="7" fill="none" stroke="#0b0612" stroke-width="3"/>'}</svg>`;
  return d;
}
(() => { const st = document.createElement('style'); st.id = 'cardbackCss'; st.textContent = `
.cback{position:relative;border-radius:8%/5.2%;flex:none;pointer-events:none;contain:layout paint}
.cback svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.cback :where(svg [class]){transform-box:fill-box;transform-origin:center}
.cback .cb-pulse{animation:cbPulse 4.2s ease-in-out infinite}
.cback .cb-pulse2{animation:cbPulse2 2.8s ease-in-out infinite}
.cback .cb-blink{animation:cbBlink 7s ease-in-out infinite}
.cback .cb-shim{animation:cbShim 6.5s ease-in-out infinite}
.cback .cb-shim-slow{animation-duration:9s}
.cback .cb-spin{animation:cbSpin 26s linear infinite}
.cback .cb-spin-s{animation:cbSpin 48s linear infinite}
.cback .cb-spin-slow{animation:cbSpin 110s linear infinite}
.cback .cb-spin-r{transform-box:view-box;animation:cbSpinR 26s linear infinite}
.cback .cb-tick{transform-origin:50% 100%;animation:cbSpin 36s steps(60) infinite}
.cback .cb-glim{animation:cbGlim 3.8s ease-in-out infinite}
.cback .cb-rune{animation:cbRune 2.7s ease-in-out infinite}
.cback .cb-flick{animation:cbFlick 2.3s linear infinite}
.cback .cb-spark{animation:cbSpark 2.6s ease-out infinite;opacity:0}
.cback .cb-frshim{animation:cbFrShim 7s linear infinite}
.cback .cb-spin-vs{animation:cbSpin 70s linear infinite}
.cback .cb-spin-vsr{animation:cbSpinR 95s linear infinite}
.cback .cb-snow{animation:cbSnow 4.6s linear infinite;opacity:0}
.cback .cb-drift2{animation:cbDrift 11s ease-in-out infinite alternate-reverse}
.cback .cb-hue{animation:cbHue 6s ease-in-out infinite;opacity:0}
.cback .cb-hue2{animation:cbHue2 7s ease-in-out infinite}
.cback .cb-vspin1{animation:cbSpin 16s linear infinite}
.cback .cb-vspin2{animation:cbSpinR 23s linear infinite}
.cback .cb-vspin3{animation:cbSpinR 30s linear infinite}
.cback .cb-vspin4{animation:cbSpin 19s linear infinite}
.cback .cb-suck{animation:cbSuck 3s cubic-bezier(.5,0,.9,.6) infinite;opacity:0}
.cback .cb-core{animation:cbCore 2.4s ease-in-out infinite}
.cback .cb-corestar{animation:cbCoreStar 9s linear infinite}
.cback .cb-ember{animation:cbEmber 3.6s linear infinite;opacity:0}
.cback .cb-fly{animation:cbFly 4.6s ease-in-out infinite}
.cback .cb-twk{animation:cbTwk 3.2s ease-in-out infinite}
.cback .cb-drift{animation:cbDrift 14s ease-in-out infinite alternate}
.cback .cb-sway2{transform-origin:50% 100%;animation:cbSway 6s ease-in-out infinite alternate}
.cback .cb-sway{transform-origin:50% 100%;animation:cbSway 5s ease-in-out infinite alternate}
.cback .cbz-bub{animation:cbzBub 5.2s linear infinite;opacity:0}
.cback .cbz-swing{transform-box:view-box;transform-origin:50px 8px;animation:cbzSwing 5.4s ease-in-out infinite alternate}
.cback .cbz-wing{transform-origin:100% 50%;animation:cbzWing 2.6s ease-in-out infinite}
.cback .cbz-float{animation:cbzFloat 5.6s ease-in-out infinite}
/* 22.12.: Voidborn Gate (Lv 60) mit Tiefe, Thornbound Tome lebendiger; nur transform/opacity, nahtlose Schleifen */
.cback.cb-gate{container-type:inline-size}
.cback .cbg-neb{transform-box:view-box;transform-origin:50px 88px;animation:cbSpin 38s linear infinite}
.cback .cbg-tun{opacity:0;animation:cbgTun 6.4s linear infinite}
.cback .cbg-in{opacity:0;animation:cbgIn 4s cubic-bezier(.45,0,.85,.55) infinite}
.cback .cbg-rays{transform-box:view-box;transform-origin:50px 88px;animation:cbSpinR 24s linear infinite}
.cback .cbg-core{transform-box:view-box;transform-origin:50px 88px;animation:cbgCore 3.2s ease-in-out infinite}
.cback .cbg-glint{opacity:0;animation:cbgGlint 4.4s ease-in-out infinite}
.cback .cbt-leak{animation:cbPulse 3s ease-in-out infinite}
.cback .cbt-glyph{opacity:0;animation:cbtGlyph 4.6s ease-out infinite}
.cback .cbt-vine{transform-origin:0 0;animation:cbtVine 6.5s ease-in-out infinite alternate}
.cback .cbt-vine2{transform-origin:100% 100%;animation:cbtVine 7.5s ease-in-out infinite alternate-reverse}
.cback .cbf-breathe{transform-origin:50% 100%;animation:cbfBreathe 4.8s ease-in-out infinite}
.cback .cbf-ear{transform-origin:80% 90%;animation:cbfEar 9s ease-in-out infinite}
@keyframes cbfBreathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,1.035)}}
@keyframes cbfEar{0%,80%,100%{transform:rotate(0)}83%{transform:rotate(-9deg)}86%{transform:rotate(2deg)}89%{transform:rotate(0)}}
@container (max-width:44px){.cback .cbg-in,.cback .cbt-glyph{display:none}.cback .cbg-neb{animation:none}}
@keyframes cbgTun{0%{transform:scale(1);opacity:0}15%{opacity:.55}75%{opacity:.4}100%{transform:scale(.12);opacity:0}}
@keyframes cbgIn{0%{transform:translateY(-27px) scale(1);opacity:0}18%{opacity:1}80%{opacity:.85}100%{transform:translateY(0) scale(.25);opacity:0}}
@keyframes cbgCore{0%,100%{transform:scale(.94)}50%{transform:scale(1.07)}}
@keyframes cbgGlint{0%,60%,100%{opacity:0;transform:scale(0)}72%{opacity:.95;transform:scale(1)}84%{opacity:0;transform:scale(.25)}}
@keyframes cbtGlyph{0%{transform:translateY(0);opacity:0}20%{opacity:.85}100%{transform:translateY(-15px);opacity:0}}
@keyframes cbtVine{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}
@keyframes cbzBub{0%{transform:translate(0,0);opacity:0}10%{opacity:.9}85%{opacity:.7}100%{transform:translate(3px,-70px);opacity:0}}
@keyframes cbzSwing{from{transform:rotate(-3.2deg)}to{transform:rotate(3.2deg)}}
@keyframes cbzWing{0%,100%{transform:scaleX(1)}45%{transform:scaleX(.8)}60%{transform:scaleX(.86)}}
@keyframes cbzFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.cback.cb-omma{container-type:inline-size}
.cback .cbo-look{animation:cbOmLook 5.6s cubic-bezier(.15,.85,.3,1) infinite}
.cback .cbo-tw{animation:cbOmTw 2.3s linear infinite}
.cback .cbo-pu{animation:cbOmPu 3.7s ease-in-out infinite}
.cback .cbo-rim{animation:cbOmRim 4.4s ease-in-out infinite}
.cback .cbo-glow{animation-duration:2.1s}
.cback .cbo-drop{animation:cbOmDrop 3.3s ease-in infinite;opacity:0}
.cback .cbo-shim{animation-duration:11s}
@container (max-width:44px){.cback .cbo-look{animation:cbOmLookS 8.4s cubic-bezier(.2,.8,.3,1) infinite}.cback .cbo-tw,.cback .cbo-rim{animation:none}.cback .cbo-dust{display:none}.cback .cbo-pu{animation-duration:6s}}
@keyframes cbOmLook{0%,9%{transform:translate(0,0)}11%,22%{transform:translate(-6px,1.5px)}24%,31%{transform:translate(5.5px,-2px)}33%,40%{transform:translate(2px,3px)}42%,52%{transform:translate(-4.5px,-3px)}54%,60%{transform:translate(6px,1.5px)}62%,70%{transform:translate(-6px,-.5px)}72%,80%{transform:translate(0,-3.4px)}82%,90%{transform:translate(3.5px,1px)}92%,100%{transform:translate(0,0)}}
@keyframes cbOmLookS{0%,20%{transform:translate(0,0)}23%,45%{transform:translate(-3.5px,1px)}48%,70%{transform:translate(3.5px,-1px)}73%,100%{transform:translate(0,0)}}
@keyframes cbOmTw{0%,38%{transform:translate(0,0)}40%{transform:translate(1.2px,-.5px)}42%{transform:translate(-.9px,.6px)}44%,72%{transform:translate(0,0)}74%{transform:translate(-1.3px,-.6px)}76%{transform:translate(1px,.7px)}78%{transform:translate(-.6px,-.3px)}80%,100%{transform:translate(0,0)}}
@keyframes cbOmPu{0%,100%{transform:scale(1)}28%{transform:scale(1.2)}33%{transform:scale(.78)}58%{transform:scale(.95)}80%{transform:scale(1.12)}}
@keyframes cbOmRim{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
@keyframes cbOmDrop{0%{transform:translateY(0);opacity:0}15%{opacity:1}70%{opacity:.9}100%{transform:translateY(16px);opacity:0}}
.cback.cb-still *,.pile.cbon.cbquiet .cback *{animation-play-state:paused!important}
@keyframes cbPulse{0%,100%{opacity:.35}50%{opacity:.95}}
@keyframes cbPulse2{0%,100%{opacity:.55;transform:scale(.94)}50%{opacity:1;transform:scale(1.04)}}
@keyframes cbBlink{0%,93%,100%{transform:scaleY(1)}95.5%{transform:scaleY(.08)}}
@keyframes cbShim{0%,55%{transform:translateX(0)}85%,100%{transform:translateX(190px)}}
@keyframes cbGlim{0%,100%{opacity:0}50%{opacity:.75}}
@keyframes cbRune{0%,100%{opacity:.3}50%{opacity:1}}
@keyframes cbFlick{0%,100%{opacity:.25}8%{opacity:.7}12%{opacity:.35}30%{opacity:.6}48%{opacity:.3}55%{opacity:.8}60%{opacity:.4}80%{opacity:.55}}
@keyframes cbSpark{0%{opacity:0;transform:translateY(0) scale(.4)}20%{opacity:1;transform:translateY(-12px) scale(1)}100%{opacity:0;transform:translateY(-46px) scale(.5) rotate(90deg)}}
@keyframes cbFrShim{0%{stroke-dashoffset:0;opacity:0}8%{opacity:.75}92%{opacity:.75}100%{stroke-dashoffset:-451;opacity:0}}
@keyframes cbSnow{0%{transform:translate(0,0);opacity:0}12%{opacity:.95}80%{opacity:.85}100%{transform:translate(4px,58px);opacity:0}}
@keyframes cbHue{0%,100%{opacity:0}33%{opacity:.95}66%{opacity:0}}
@keyframes cbHue2{0%,100%{opacity:0}50%{opacity:1}}
@keyframes cbSuck{0%{transform:rotate(0deg) translateY(-40px) scale(1);opacity:0}15%{opacity:1}85%{opacity:.9}100%{transform:rotate(150deg) translateY(0) scale(.2);opacity:0}}
@keyframes cbCore{0%,100%{transform:scale(.85);opacity:.8}50%{transform:scale(1.15);opacity:1}}
@keyframes cbCoreStar{from{transform:rotate(0deg) scale(1)}50%{transform:rotate(180deg) scale(.8)}to{transform:rotate(360deg) scale(1)}}
@keyframes cbSpin{to{transform:rotate(360deg)}}
@keyframes cbSpinR{to{transform:rotate(-360deg)}}
@keyframes cbEmber{0%{transform:translate(0,0);opacity:0}12%{opacity:1}70%{opacity:.8}100%{transform:translate(4px,-92px);opacity:0}}
@keyframes cbFly{0%,100%{transform:translate(0,0);opacity:.35}50%{transform:translate(3px,-5px);opacity:1}}
@keyframes cbTwk{0%,100%{opacity:.35;transform:scale(.7)}50%{opacity:1;transform:scale(1.1)}}
@keyframes cbDrift{from{transform:translateX(-8px)}to{transform:translateX(8px)}}
@keyframes cbSway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
.pile .cbpile{position:absolute;pointer-events:none;z-index:0}
.pile .cbpile .cblay{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:8%/5.2%;background:var(--cbedge,#2a1046);border:1.5px solid #0b0612;box-sizing:border-box}
.pile .cbpile .cback{position:absolute;left:0;top:0;width:100%;height:100%;box-shadow:0 3px 6px rgba(0,0,0,.55)}
.pile .cbpile .cbdim{position:absolute;inset:0;border-radius:8%/5.2%;background:rgba(10,6,18,.42)}
.pile.cbon .stack{background:none!important;border-color:transparent!important;box-shadow:none!important;position:relative;z-index:1;place-items:end center;line-height:1;padding-bottom:0;margin-top:-3px;font-size:15px!important}
.pile.cbon .stack::before{content:'';position:absolute;left:50%;bottom:-3px;width:30px;height:20px;transform:translateX(-50%);border-radius:10px;background:#160c22;border:1.5px solid var(--cbglow,#e8c060);box-shadow:0 2px 4px rgba(0,0,0,.6);z-index:-1}
.pile.cbon .stack{transform:translateY(0)}
.pile.cbon:hover .stack{filter:none}.pile.cbon:hover .cbpile{filter:brightness(1.18)}
.cb-hcover{position:absolute;left:-3px;top:-3px;right:-3px;bottom:-3px;width:auto!important;height:auto!important;z-index:60;border-radius:12px}
.cb-fly-back{position:absolute;left:0;top:0;box-shadow:0 4px 10px rgba(0,0,0,.55)}
.reward .cb-covered{cursor:pointer}
.reward .cb-covered .rlabel{visibility:hidden}
.reward .cb-covered .card,.reward .cb-covered .card:hover{border-color:#0b0612!important;background:#0b0612!important;box-shadow:0 10px 20px rgba(0,0,0,.65)!important;filter:none!important}
.reward .cb-covered .card::before,.reward .cb-covered .card::after{display:none!important}
.reward .cb-covered:hover .card{transform:translateY(-4px)}
.reward .cb-covered .card{transition:box-shadow .25s ease,transform .15s ease}
.reward .cb-covered:hover .card{box-shadow:0 0 0 2px var(--cbrc2,#0000),0 0 14px 2px var(--cbrc1,#0000),0 0 30px 6px var(--cbrc3,#0000),0 10px 20px rgba(0,0,0,.65)!important}
.reward .cb-covered.cb-foil:hover .card{animation:cbFoilGlow 1.6s linear infinite}
@keyframes cbFoilGlow{0%,100%{box-shadow:0 0 0 2px #ff7ad988,0 0 16px 2px #ff7ad966,0 0 32px 6px #ff7ad933,0 10px 20px rgba(0,0,0,.65)}33%{box-shadow:0 0 0 2px #ffe27a88,0 0 16px 2px #ffe27a66,0 0 32px 6px #ffe27a33,0 10px 20px rgba(0,0,0,.65)}66%{box-shadow:0 0 0 2px #6adfff88,0 0 16px 2px #6adfff66,0 0 32px 6px #6adfff33,0 10px 20px rgba(0,0,0,.65)}}
html body .reward>div>i.cb-burst,html body .reward>div>i.cb-rays{position:absolute!important}
.cb-burst{position:absolute;left:50%;top:50%;width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:50%;pointer-events:none;z-index:0}
.cb-rays{position:absolute;left:50%;top:50%;width:320px;height:320px;margin:-160px 0 0 -160px;border-radius:50%;pointer-events:none;z-index:0}
#cbRevealAll{min-width:150px}
.card.cbhid>:not(.cback){visibility:hidden}
.card.cbhid{border-color:#0b0612!important}
`; document.head.appendChild(st); })();

/* ---------- Stapel ---------- */
const CB_PILES = [['#drawPile', 'draw'], ['#discardPile', 'discard'], ['#vanishPile', 'vanish']];
/* 20.12.: Leistung – ohne force im naechsten Bild gesammelt (renderHand + Zaehler-Beobachter riefen es mehrfach je Karte auf,
   jedes Mal mit erzwungenem Layout); erst alle Lesungen, dann alle Schreibvorgaenge, Stil nur bei Aenderung. */
let cbPileRaf = 0;
function cbRefreshPiles(force){
  if(force){ if(cbPileRaf){ cancelAnimationFrame(cbPileRaf); cbPileRaf = 0; } return cbRefreshPilesNow(true); }
  if(!cbPileRaf) cbPileRaf = requestAnimationFrame(() => { cbPileRaf = 0; try { cbRefreshPilesNow(false); } catch(e){ console.warn('cardback piles', e); } });
}
function cbRefreshPilesNow(force){
  const todo = [];
  for(const [sel, kind] of CB_PILES){
    const pile = $(sel); if(!pile) continue;
    const stack = pile.querySelector('.stack'); let box = pile.querySelector(':scope > .cbpile');
    const n = CARDBACK_ON && stack ? (parseInt(stack.textContent, 10) || 0) : 0;
    if(!n){ if(box) box.remove(); pile.classList.remove('cbon'); continue; }
    const layers = Math.min(4, Math.floor((n - 1) / 4));
    if(!box || force || box.dataset.back !== cardBackId){
      if(box) box.remove(); box = document.createElement('div'); box.className = 'cbpile'; box.dataset.back = cardBackId; box.dataset.layers = -1;
      pile.insertBefore(box, pile.firstChild);
    }
    if(+box.dataset.layers !== layers){
      box.innerHTML = ''; box.dataset.layers = layers;
      for(let i = layers; i >= 1; i--){ const l = document.createElement('i'); l.className = 'cblay'; l.style.transform = `translate(${i * 1.6}px,${i * 1.6}px)`; box.appendChild(l); }
      box.appendChild(cardBackEl(0, {still:kind !== 'draw'}));
      if(kind !== 'draw'){ const dm = document.createElement('i'); dm.className = 'cbdim'; dm.style.opacity = kind === 'discard' ? 1 : .6; box.appendChild(dm); }
    }
    if(!pile.classList.contains('cbon')) pile.classList.add('cbon');
    todo.push([stack, box, layers]);
  }
  const geo = todo.map(([stack]) => [stack.offsetHeight, stack.offsetLeft, stack.offsetWidth, stack.offsetTop]);
  todo.forEach(([stack, box, layers], i) => {
    const [oh, ol, ow, ot] = geo[i];
    const w = Math.round(oh * .70), hgt = Math.round(w * CB_VB[1] / CB_VB[0]), off = Math.min(4, layers) * 1.6;
    const set = (k, v) => { if(box.style[k] !== v) box.style[k] = v; };
    set('width', w + 'px'); set('height', hgt + 'px');
    set('left', Math.round(ol + (ow - w) / 2 - off / 2) + 'px');
    set('top', Math.round(ot + oh - hgt - off / 2) + 'px');
  });
}
let cbObs = null;
function cbInitPiles(){
  if(cbObs) return; const els = ['#drawCount', '#discardCount', '#vanishCount'].map(s => $(s)).filter(Boolean); if(!els.length) return;
  cbObs = new MutationObserver(() => { if(CARDBACK_ON) cbRefreshPiles(); });
  els.forEach(e => cbObs.observe(e, {childList:true, characterData:true, subtree:true}));
}

/* ---------- Ziehen: verdeckt vom Draw Pile, dann Flip ---------- */
let cbShufAt = 0;
/* 10.12.: Ausserhalb der Heldenphase (Gegnerzug, Zugwechsel) setzte renderHand alle Stapelzahlen auf 0 (h = null),
   die Kartenruecken verschwanden. Jetzt zeigen Draw/Discard/Vanish im Kampf immer die Stapel des eigenen Helden (viewHero). */
const CB_FIGHT_PH = new Set(['enemy', 'fight']);
function cbPileCounts(){
  if(PREVIEW || !S || !CB_FIGHT_PH.has(S.phase) || typeof viewHero !== 'function') return;
  const h = viewHero(); if(!h || !h.draw) return;
  const set = (sel, n) => { const e = $(sel); if(e && e.textContent !== String(n)) e.textContent = n; };
  set('#drawCount', h.draw.length); set('#discardCount', (h.discard || []).length); set('#vanishCount', (h.vanished || []).length);
  const nv = !(h.vanished || []).length; const vp = $('#vanishPile'), st = $('#stage');
  if(vp) vp.classList.toggle('none', nv); if(st) st.classList.toggle('novanish', nv);
}
{ const _rh = renderHand; renderHand = function(newIds = []){
  const r = _rh.apply(this, arguments);
  try { cbPileCounts(); } catch(e){ console.warn('cardback piles', e); }
  if(!CARDBACK_ON) return r;
  try { cbInitPiles(); cbRefreshPiles(); cbDrawFx(newIds); } catch(e){ console.warn('cardback', e); }
  return r; }; }
function cbDrawFx(newIds){
  if(!newIds || !newIds.length) return;
  const hand = $('#hand'), pile = $('#drawPile'); if(!hand || !pile) return;
  const els = [...hand.querySelectorAll(':scope > .card.drawn')]; if(!els.length) return;
  const pr = (pile.querySelector('.cbpile') || pile.querySelector('.stack') || pile).getBoundingClientRect();
  if(gxOff() || !pile.offsetWidth || !pr.width) return;                        // ohne sichtbaren Stapel: alte Einflug-Animation
  const hr = hand.getBoundingClientRect(), k = hand.offsetWidth / (hr.width || 1);
  const extra = performance.now() - cbShufAt < 120 ? 260 : 0;                  // gerade neu gemischt: Ruecken erst landen lassen
  const sp = (typeof OPT !== 'undefined' && OPT.speed > 1) ? 1 / Math.min(2, OPT.speed) : 1;
  els.forEach(el => {
    const i = newIds.indexOf(el._card && el._card.id); if(i < 0) return;
    el.classList.remove('drawn'); el.style.animationDelay = '';
    const r = el.getBoundingClientRect(), dx = (pr.left + pr.width / 2 - (r.left + r.width / 2)) * k, dy = (pr.top + pr.height / 2 - (r.top + r.height / 2)) * k;
    const s0 = Math.max(.18, (pr.width * k) / 140), y = el.style.getPropertyValue('--y') || '0px', rr = el.style.getPropertyValue('--r') || '0deg';
    const T = (a, b, c, d, e) => `translate(${a}px,${b}px) translateY(${y}) rotate(${rr}) rotate(${c}deg) perspective(700px) rotateY(${d}deg) scale(${e})`;
    const cov = cardBackEl(140); cov.classList.add('cb-hcover', 'cb-still'); el.appendChild(cov); el.classList.add('cbhid');
    const dur = 380 * sp, delay = (i * 90 + extra) * sp;
    const a = el.animate([
      {transform:T(dx, dy, -8, 0, s0), offset:0},
      {transform:T(dx * .12, dy * .12 - 14, 2, 0, .92), offset:.5, easing:'ease-in'},
      {transform:T(0, -6, 0, 90, 1.02), offset:.74, easing:'ease-out'},
      {transform:T(0, 0, 0, 0, 1), offset:1}], {duration:dur, delay, easing:'cubic-bezier(.3,.6,.4,1)', fill:'backwards'});
    cov.animate([{opacity:1}, {opacity:1, offset:.74}, {opacity:0, offset:.741}, {opacity:0}], {duration:dur, delay, fill:'both'});
    const done = () => { cov.remove(); el.classList.remove('cbhid'); }; a.finished.then(done, done); setTimeout(() => el.classList.remove('cbhid'), delay + dur * .74); setTimeout(done, dur + delay + 600);
  });
}

/* ---------- Neumischen: Ruecken fliegen von Discard zu Draw (max ~0,6 s, blockiert nichts) ---------- */
{ const _sf = gxShuffleFx; gxShuffleFx = function(h, n){
  if(!CARDBACK_ON) return _sf.apply(this, arguments);
  cbShufAt = performance.now();
  try {
    if(gxOff() || !inCombat() || h !== viewHero()) return;
    const a = $('#discardPile'), b = $('#drawPile'); if(!a || !b || !a.offsetWidth || !b.offsetWidth) return;
    const sa = a.querySelector('.stack') || a, sb = b.querySelector('.stack') || b;
    const ra = sa.getBoundingClientRect(), rb = sb.getBoundingClientRect(), L = gxLayer('gxtop', 900);
    try { AUDIO.sfx('shuffle'); } catch(e){}
    const m = Math.min(6, Math.max(3, n)), w = Math.max(20, ra.height * .7);
    const x0 = ra.left + ra.width / 2, y0 = ra.top + ra.height / 2, x1 = rb.left + rb.width / 2, y1 = rb.top + rb.height / 2;
    for(let i = 0; i < m; i++){
      const c = cardBackEl(w, {still:true}); c.classList.add('cb-fly-back'); L.appendChild(c);
      const sgn = i % 2 ? 1 : -1;
      c.animate(gxArc(x0, y0, x1, y1, 34 + i * 7, 10).map(([x, y, q]) => ({transform:`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${sgn * Math.sin(q * Math.PI) * (14 + i * 3)}deg) scale(${1 + Math.sin(q * Math.PI) * .12})`, opacity:q < .08 ? q / .08 : 1})),
        {duration:360, delay:i * 42, easing:'cubic-bezier(.4,0,.3,1)', fill:'both'}).finished.then(() => c.remove(), () => {});
    }
    setTimeout(() => { const bx = b.querySelector('.cbpile') || sb; bx.animate([{transform:'none'}, {transform:'translateX(-2px) rotate(-3deg)'}, {transform:'translateX(2px) rotate(3deg)'}, {transform:'none'}], {duration:200}); }, 360 + (m - 1) * 42);
  } catch(e){ console.warn('cardback shuffle', e); }
}; }

/* ---------- Verdeckte Belohnung nach Elite-/Bosskampf (nur lokal, keine Sync-Wirkung) ---------- */
const CB_REVEAL = new Map(); let cbRewardSt = null;
const cbCoverKind = p => p && !p.fell && !p.picked && ['eliteCard', 'bossCard'].includes(p.cardKind) && (p.cards || []).length;
{ const _gs = gxShine; gxShine = function(card, idx, key){ if(cbRewardSt && !cbRewardSt.has(idx)) return; return _gs.apply(this, arguments); }; }
{ const _sr = showReward; showReward = function(h, p){
  const on = CARDBACK_ON && cbCoverKind(p);
  if(on){ const k = S.fight + ':' + h.id + ':' + p.cards.join(','); if(!CB_REVEAL.has(k)){ if(CB_REVEAL.size > 20) CB_REVEAL.clear(); CB_REVEAL.set(k, new Set()); } cbRewardSt = CB_REVEAL.get(k); }
  let r; try { r = _sr.apply(this, arguments); } finally { if(!on) cbRewardSt = null; }
  if(!on) return r;
  const st = cbRewardSt; cbRewardSt = null;
  try { cbCoverReward(h, p, st); } catch(e){ console.warn('cardback reward', e); }
  return r; }; }
function cbCoverReward(h, p, st){
  const box = $('#reward'); if(!box) return;
  const wraps = [...box.children];
  const btnRow = document.querySelector('.rewardbtns');
  const updBtn = () => { const left = wraps.some(w => w.classList.contains('cb-covered')); let b = $('#cbRevealAll');
    if(left && !b && btnRow){ b = document.createElement('button'); b.className = 'mbtn'; b.id = 'cbRevealAll'; b.textContent = 'Reveal all'; btnRow.insertBefore(b, btnRow.firstChild);
      b.onclick = ev => { ev.stopPropagation(); wraps.filter(w => w.classList.contains('cb-covered')).forEach((w, j) => setTimeout(() => flip(w), j * 110)); b.remove(); }; }
    if(!left && b) b.remove(); };
  const flip = w => {
    if(!w.classList.contains('cb-covered')) return;
    const idx = wraps.indexOf(w), card = w.querySelector('.card'), cov = card && card.querySelector('.cb-rcover'); if(!card) return;
    st.add(idx); w.classList.remove('cb-covered'); updBtn();
    const key = p.cards[idx], rar = (CARDS[key] || {}).rarity || 'common', col = (RARITY[rar] || RARITY.common).color, leg = rar === 'legendary', epic = rar === 'epic';
    const fast = gxOff();
    if(fast){ if(cov) cov.remove(); card.classList.remove('cbhid'); return; }
    try { AUDIO.sfx('reveal', {v:.8}); } catch(e){}
    card.style.zIndex = 2; w.style.position = 'relative';
    const a1 = card.animate([{transform:'perspective(800px) rotateY(0deg) scale(1)'}, {transform:'perspective(800px) rotateY(90deg) scale(1.04)'}], {duration:160, easing:'ease-in'});
    a1.finished.then(() => {
      if(cov) cov.remove(); card.classList.remove('cbhid');
      const pk = leg ? 1.12 : epic ? 1.07 : 1.04;
      card.animate([{transform:'perspective(800px) rotateY(-90deg) scale(1.04)'}, {transform:`perspective(800px) rotateY(0deg) scale(${pk})`, offset:.6}, {transform:'perspective(800px) rotateY(0deg) scale(1)'}], {duration:leg ? 420 : 300, easing:'ease-out'});
      card.animate([{boxShadow:`0 0 0 3px ${col}, 0 0 ${leg ? 60 : 36}px ${col}`}, {boxShadow:`0 0 0 2px ${col}, 0 0 ${leg ? 34 : 18}px ${col}`, offset:.5}, {boxShadow:'0 10px 20px rgba(0,0,0,.65)'}], {duration:leg ? 1500 : 1000, easing:'ease-out'});
      const bu = document.createElement('i'); bu.className = 'cb-burst'; bu.style.background = `radial-gradient(circle, ${col} 0%, ${col}99 28%, transparent 68%)`; w.insertBefore(bu, w.firstChild);
      bu.animate([{transform:'scale(.5)', opacity:.95}, {transform:`scale(${leg ? 2.3 : epic ? 1.7 : 1.45})`, opacity:0}], {duration:leg ? 900 : 620, easing:'cubic-bezier(.2,.7,.3,1)', fill:'forwards'}).finished.then(() => bu.remove(), () => bu.remove());
      if(leg || epic){
        const ry = document.createElement('i'); ry.className = 'cb-rays'; ry.style.background = `repeating-conic-gradient(from 0deg, ${col}cc 0deg 5deg, transparent 5deg 22deg)`; ry.style.webkitMaskImage = ry.style.maskImage = 'radial-gradient(circle, #000 18%, transparent 70%)';
        w.insertBefore(ry, w.firstChild);
        ry.animate([{transform:'rotate(0deg) scale(.6)', opacity:0}, {opacity:leg ? .95 : .6, offset:.2}, {transform:`rotate(${leg ? 50 : 30}deg) scale(${leg ? 1.15 : .9})`, opacity:0}], {duration:leg ? 1500 : 1000, easing:'ease-out', fill:'forwards'}).finished.then(() => ry.remove(), () => ry.remove());
        if(leg) try { AUDIO.sfx('shine', {v:.8}); } catch(e){}
      }
    }, () => { if(cov) cov.remove(); card.classList.remove('cbhid'); });
  };
  wraps.forEach((w, idx) => {
    const card = w.querySelector('.card'); if(!card || st.has(idx)) return;
    card.querySelectorAll('.gx-wipe').forEach(x => x.remove()); card.getAnimations().forEach(a => a.cancel());
    const cov = cardBackEl(140); cov.classList.add('cb-hcover', 'cb-rcover'); card.appendChild(cov); card.classList.add('cbhid');
    w.classList.add('cb-covered');
    { const rr = (CARDS[p.cards[idx]] || {}).rarity || 'common', c = (RARITY[rr] || RARITY.common).color;
      w.style.setProperty('--cbrc1', c + '99'); w.style.setProperty('--cbrc2', c + '88'); w.style.setProperty('--cbrc3', c + '44');
      if(p.foils && p.foils[idx]) w.classList.add('cb-foil'); }
    w.addEventListener('click', ev => { if(!w.classList.contains('cb-covered')) return; ev.stopPropagation(); ev.preventDefault(); flip(w); }, true);
    ['mouseover', 'mouseenter', 'pointerover'].forEach(t => w.addEventListener(t, ev => { if(w.classList.contains('cb-covered') && ev.target !== w) ev.stopPropagation(); }, true));
  });
  updBtn();
  if(btnRow){ btnRow.style.minHeight = btnRow.offsetHeight + 'px'; }                    // Hoehe fest, auch wenn 'Reveal all' nach dem letzten Umdrehen entfaellt
}

/* ---------- Abstimmungen: kleine Kartenruecken des Spielers mit Anfangsbuchstaben statt Kreis (alle .vpip) ----------
   Koop: jeder Spieler meldet seinen Ruecken einmal (Gast -> Host 'cbk', Host verteilt in den Lobby-Daten 'backs'). Nur Anzeige, nicht im Spielzustand. */
NET.backsIn = NET.backsIn || {};
const cbSlotBack = sl => { const me = typeof cbuMe === 'function' ? cbuMe() : (typeof myRole === 'function' ? myRole() : 'host'); const id = sl === me ? cardBackId : (NET.backs || {})[sl]; return CARD_BACKS[id] ? id : 'abyss'; };
{ const _ld = lobbyData; lobbyData = function(){ const r = _ld.apply(this, arguments); try { if(CARDBACK_ON) r.backs = Object.assign({}, NET.backsIn, {host:cardBackId}); } catch(e){} return r; }; }
let cbNetG = null, cbSentAt = 0;
{ const _li = listen; listen = function(topic, fn){ const r = _li.apply(this, arguments);
  try { if(NET.g && NET.g !== cbNetG){ cbNetG = NET.g;
    NET.g.on('cbk', msg => { if(msg.sameTab || !CARDBACK_ON || !msg.data || !CARD_BACKS[msg.data.back]) return;           // Host: Ruecken eines Gastes
      const g = Object.values(NET.guests || {}).find(x => x.me && x.me === msg.data.me); if(!g || !g.slot) return;
      if(NET.backsIn[g.slot] !== msg.data.back){ NET.backsIn[g.slot] = msg.data.back; NET.backs = Object.assign({}, NET.backs, {[g.slot]:msg.data.back}); try { sendLobby(); cbRepaintPips(); } catch(e){} } });
    NET.g.on('lobby', msg => { if(msg.sameTab || !CARDBACK_ON || !msg.data) return;                                           // Gast: alle Ruecken + eigenen melden
      if(msg.data.backs){ NET.backs = Object.assign({}, msg.data.backs); try { cbRepaintPips(); } catch(e){} }
      const sl = msg.data.tokens && msg.data.tokens[NET.me], now = performance.now();
      if(sl && (NET.backs || {})[sl] !== cardBackId && now - cbSentAt > 2000){ cbSentAt = now; NET.g.emit('cbk', {me:NET.me, back:cardBackId}).catch(() => {}); } });
  } } catch(e){ console.warn('cardback net', e); }
  return r; }; }
function cbVotePips(root){
  const slots = (() => { try { return playerSlots(); } catch(e){ return ['host']; } })();
  (root || document).querySelectorAll('.vpip:not([data-cb])').forEach(el => {
    const t = el.title || '', vc = (el.style.getPropertyValue('--vc') || '').trim().toLowerCase();
    const cand = slots.filter(sl => t === pName(sl) || t.startsWith(pName(sl) + ' '));
    const sl = cand.find(s => { try { return voteColor(s).toLowerCase() === vc; } catch(e){ return false; } }) || cand[0];
    if(!sl) return;
    const letter = (el.textContent || '?').trim().charAt(0) || '?';
    const par = el.parentNode, sib = par ? [...par.children].filter(x => x.classList.contains('vpip')) : [el], i = sib.indexOf(el), n = sib.length;
    el.dataset.cb = sl; el.textContent = '';
    const b = cardBackEl(0, {id:cbSlotBack(sl), still:true}); b.classList.add('cbv-back'); el.appendChild(b);
    const p = document.createElement('span'); p.className = 'cbv-l'; p.textContent = letter; el.appendChild(p);
    el.style.setProperty('--cbr', ((i - (n - 1) / 2) * 7).toFixed(1) + 'deg');
  });
}
/* Equip-Wechsel (eigener oder Mitspieler) bei offener Abstimmung: vorhandene Marker sofort auf den neuen Ruecken setzen */
function cbRepaintPips(){
  if(!CARDBACK_ON) return;
  document.querySelectorAll('.vpip[data-cb]').forEach(el => {
    const id = cbSlotBack(el.dataset.cb), old = el.querySelector('.cbv-back');
    if(old && old.dataset.back === id) return;
    const b = cardBackEl(0, {id, still:true}); b.classList.add('cbv-back');
    if(old) old.replaceWith(b); else el.insertBefore(b, el.firstChild);
  });
}
(() => { const st = document.createElement('style'); st.textContent = `
.vpip[data-cb]{width:25px!important;height:38px!important;border-radius:3px;background:none!important;box-shadow:none!important;-webkit-text-stroke:0;text-shadow:none;position:relative;display:block;transform:rotate(var(--cbr,0deg));transform-origin:50% 90%;margin:0 -1px;flex:none}
.vpip[data-cb] .cbv-back{position:absolute;inset:0;width:100%;height:100%;border-radius:3px;box-shadow:0 0 0 1.5px #0b0612,0 3px 6px rgba(0,0,0,.6),0 0 8px var(--vc)}
.vpip[data-cb]>.cbv-l{position:absolute!important;left:50%!important;top:auto!important;bottom:-6px!important;transform:translateX(-50%) rotate(calc(-1 * var(--cbr,0deg)))!important;min-width:18px;height:18px;padding:0 3px!important;margin:0!important;box-sizing:border-box;border-radius:9px;background:#140e1e!important;border:1.5px solid var(--vc);display:grid!important;place-items:center;font:800 11px/1 Inter,sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:#fff!important;-webkit-text-stroke:0!important;text-shadow:none!important;box-shadow:0 1px 3px rgba(0,0,0,.7)}
.door-votes:has(.vpip[data-cb]){top:-12px;gap:4px}
.ev2-top:has(.vpip[data-cb]){top:-30px;gap:4px}
.ev2-bpips:has(.vpip[data-cb]){gap:2px}.ev2-bpips .vpip[data-cb]{width:16px!important;height:25px!important}.ev2-bpips .vpip[data-cb]>.cbv-l{min-width:13px;height:13px;font-size:8px;bottom:-4px}
`; document.head.appendChild(st);
  const go = () => { if(!document.body) return setTimeout(go, 50);
    new MutationObserver(() => { if(!CARDBACK_ON) return; try { if(inCombat()) return; } catch(e){} if(document.querySelector('.vpip:not([data-cb])')) try { cbVotePips(); } catch(e){ console.warn('cardback vote', e); } })
      .observe(document.body, {childList:true, subtree:true}); };
  go(); })();
