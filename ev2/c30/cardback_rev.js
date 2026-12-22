/* 22.12.: Kartenruecken ueberarbeitet: Wildwood, Moonveil, Clockwork, Sunscorch, Frostpeak (gleiche Idee, bessere Verarbeitung) und Royal Crest (neu komponiert).
   Ueberschreibt nur svg der Eintraege in CARD_BACKS (Name, Leuchten, Kante, Freischaltung bleiben). Muss nach cardback.js geladen werden.
   Bewegung: leicht, nahtlose Schleifen, nur transform/opacity. Klassen: cbr-*. */
(() => {
  const TAU = Math.PI * 2, f = v => (+v).toFixed(2), rad = a => a * Math.PI / 180;
  const pol = (cx, cy, r, a) => [cx + Math.cos(rad(a)) * r, cy + Math.sin(rad(a)) * r];
  const P = p => f(p[0]) + ' ' + f(p[1]);
  const poly = pts => 'M' + pts.map(P).join('L') + 'Z';
  const mir = s => s + `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;                                   // Links -> links und rechts
  const four = s => [[1, 1, 0, 0], [-1, 1, 100, 0], [1, -1, 0, 153], [-1, -1, 100, 153]].map(([a, b, x, y]) => `<g transform="translate(${x} ${y}) scale(${a} ${b})">${s}</g>`).join('');
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const lin = (id, cols, x1 = 0, y1 = 0, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${cols.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
  const radg = (id, cols, cx = .5, cy = .5, r = .5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${cols.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('')}</radialGradient>`;
  const delay = s => `style="animation-delay:-${f(s)}s"`;
  /* Rahmen mit Kantenrelief: Kontur, Metallverlauf, Lichtkante aussen, Schattenkante innen, feine Innenlinie. Liegt UEBER der Szene. */
  const frDef = (u, l, m, d) => lin(u + 'fr', [[0, l], [.22, m], [.5, d], [.78, m], [1, l]]);
  const frame = (u, l, d, ink, inner = l) => `<rect x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="${ink}" stroke-width="5.2"/><rect x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="url(#${u}fr)" stroke-width="3.2"/>`
    + `<rect x="5.8" y="5.8" width="88.4" height="141.4" rx="5.6" fill="none" stroke="${l}" stroke-width=".5" opacity=".6"/><rect x="8.25" y="8.25" width="83.5" height="136.5" rx="3.4" fill="none" stroke="${d}" stroke-width=".6"/>`
    + `<rect x="11.6" y="11.6" width="76.8" height="129.8" rx="2.4" fill="none" stroke="${inner}" stroke-width=".6" opacity=".5"/>`;
  /* Runder Metallring mit Relief */
  const ring = (u, cx, cy, r, w, g, l, d, ink) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ink}" stroke-width="${w + 2.4}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="url(#${g})" stroke-width="${w}"/>`
    + `<circle cx="${cx}" cy="${cy}" r="${f(r - w / 2 + .3)}" fill="none" stroke="${d}" stroke-width=".6"/><path d="M${P(pol(cx, cy, r + w / 2 - .5, 178))}A${f(r + w / 2 - .5)} ${f(r + w / 2 - .5)} 0 0 1 ${P(pol(cx, cy, r + w / 2 - .5, 292))}" fill="none" stroke="${l}" stroke-width=".55" stroke-linecap="round" opacity=".75"/>`;
  const vig = u => `<rect x="1.5" y="1.5" width="97" height="150" rx="7" fill="url(#${u}vg)"/>`;
  const vgDef = (u, c, a = .6) => radg(u + 'vg', [[.45, c, 0], [1, c, a]], .5, .5, .78);
  /* Schnittpunkte zweier Kreise (Mondsichel) */
  const isect = (x0, y0, r0, x1, y1, r1) => { const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), a = (r0 * r0 - r1 * r1 + d * d) / (2 * d), h = Math.sqrt(r0 * r0 - a * a), mx = x0 + dx * a / d, my = y0 + dy * a / d; return [[mx + h * dy / d, my - h * dx / d], [mx - h * dy / d, my + h * dx / d]]; };

  /* ---------- Wildwood ---------- */
  const leaf = (x, y, rot, L, w, c, ink = '#0a1406') => `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><path d="M0 0C${w} ${f(-L * .3)} ${f(w * .85)} ${f(-L * .72)} 0 ${-L}C${f(-w * .85)} ${f(-L * .72)} ${-w} ${f(-L * .3)} 0 0Z" fill="${c[0]}" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/>`
    + `<path d="M0 0C${w} ${f(-L * .3)} ${f(w * .85)} ${f(-L * .72)} 0 ${-L}Z" fill="${c[1]}"/><path d="M0 -.6V${f(-L * .84)}M0 ${f(-L * .3)}L${f(-w * .5)} ${f(-L * .48)}M0 ${f(-L * .3)}L${f(w * .5)} ${f(-L * .48)}M0 ${f(-L * .54)}L${f(-w * .4)} ${f(-L * .69)}M0 ${f(-L * .54)}L${f(w * .4)} ${f(-L * .69)}" stroke="${c[2]}" stroke-width=".55" fill="none" stroke-linecap="round"/></g>`;
  const puff = (cx, cy, r, n, rot = 0) => { const q = i => pol(cx, cy, r, rot + i * 360 / n), a = f(Math.sin(Math.PI / n) * r * 1.12); let d = 'M' + P(q(0)); for(let i = 1; i <= n; i++) d += `A${a} ${a} 0 0 1 ${P(q(i))}`; return d + 'Z'; };
  const LG = ['#8fd84c', '#4c9c34', '#245c22'], LD = ['#5fb040', '#357c30', '#184a1c'], LAU = ['#ffe9a4', '#c8963a', '#7a5316'];
  CARD_BACKS.grove.svg = u => {
    const INK = '#0a1406', C = [[33.5, 69, 6.6, 0], [66.5, 69, 6.6, 0], [42, 73.4, 6.2, 0], [58, 73.4, 6.2, 0], [37.5, 60.5, 7.6, 1], [62.5, 60.5, 7.6, 1], [50, 68, 8, 1], [43, 55.5, 6.8, 2], [57, 55.5, 6.8, 2], [50, 57.5, 9, 2]];
    let bg = ''; for(let r = 0; r < 11; r++) for(let c = 0; c < 7; c++){ const x = 8 + c * 14 + (r % 2 ? 7 : 0), y = 14 + r * 13; bg += `<path transform="translate(${x} ${y}) rotate(${(r + c) % 2 ? 38 : -38})" d="M0 4.4C2.7 1.6 2.4 -2 0 -4.6C-2.4 -2 -2.7 1.6 0 4.4ZM0 6V-3"/>`; }
    const sprig = leaf(50, 46.5, 84, 13, 2.9, LD) + leaf(50, 46.5, -84, 13, 2.9, LD) + leaf(50, 46.5, 48, 14.5, 3.5, LG) + leaf(50, 46.5, -48, 14.5, 3.5, LG) + leaf(50, 47.5, 0, 19, 4.4, LG) + `<circle cx="50" cy="45.6" r="2.7" fill="url(#${u}au)" stroke="${INK}" stroke-width="1.2"/>`;
    return `<defs>${cbBase(u, '#236a3e', '#08200f')}${vgDef(u, '#031006')}${frDef(u, '#ffe9a4', '#d0a444', '#8a641c')}
      ${lin(u + 'au', [[0, '#fff0b4'], [.5, '#dcae48'], [1, '#8a641c']])}
      ${lin(u + 'wd', [[0, '#b9824a'], [.45, '#8a5a2e'], [1, '#4e2e16']])}
      ${radg(u + 'ci', [[0, '#e6f59a'], [.35, '#8cc85a'], [.72, '#2f7a42'], [1, '#0f3a20']], .5, .42, .6)}
      ${radg(u + 'gl', [[0, '#f4ffb0', .95], [.35, '#e0ff8a', .45], [1, '#e0ff8a', 0]])}
      ${lin(u + 'tr', [[0, '#a8713c'], [.42, '#7c4d26'], [1, '#432610']], 0, 0, 1, 0)}
      ${lin(u + 'c0', [[0, '#3f8a34'], [1, '#1d5a26']], .2, 0, .7, 1)}${lin(u + 'c1', [[0, '#74c044'], [1, '#2f7e30']], .2, 0, .7, 1)}${lin(u + 'c2', [[0, '#c2f070'], [.5, '#82cc48'], [1, '#429638']], .2, 0, .7, 1)}
      <clipPath id="${u}cc"><circle cx="50" cy="76.5" r="28.6"/></clipPath></defs>${cbBg(u)}
      <g fill="#7fd07a" stroke="#7fd07a" stroke-width=".5" opacity=".1" clip-path="url(#${u}in)">${bg}</g>${vig(u)}
      <g clip-path="url(#${u}cc)"><circle cx="50" cy="76.5" r="29" fill="url(#${u}ci)"/>
        <g fill="#2c7440" opacity=".55">${mir('<path d="M27.5 104L29 46H31.6L33 104ZM38 104L39 44H41L42 104ZM20 104V50H23.5L24 104Z"/>')}</g>
        <circle class="cb-pulse" cx="50" cy="66" r="27" fill="url(#${u}gl)"/>
        <path d="M18 99Q50 88.5 82 99V110H18Z" fill="#2b6e34" stroke="${INK}" stroke-width="1.4"/><path d="M22 99.4Q50 90.2 78 99.4" stroke="#8ed05a" stroke-width=".9" fill="none" opacity=".7"/>
        <path d="M46 76C46.6 85 45.6 91 41 95C38.4 97 35 97.6 31 100C36.4 100.8 41 99.6 44.6 98.4C45 100.2 44 102.4 42 104.6C46 103.8 48.6 101.6 50 99.4C51.4 101.6 54 103.8 58 104.6C56 102.4 55 100.2 55.4 98.4C59 99.6 63.6 100.8 69 100C65 97.6 61.6 97 59 95C54.4 91 53.4 85 54 76Z" fill="url(#${u}tr)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M48.2 79C48.6 87 47.6 92.6 43.6 96.4M50.4 80C50.2 87 50.6 92 50 97M52.4 80C52 88 53.4 93 57 96.6" stroke="#3a200e" stroke-width=".7" fill="none" stroke-linecap="round"/><path d="M47 79C47.5 87 46.4 92 42.4 95.4" stroke="#d39a5e" stroke-width=".6" fill="none" opacity=".6" stroke-linecap="round"/>
        ${mir(`<path d="M47.4 84C46 79 42 76 37.6 73.6" stroke="${INK}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M48 84.6C46.2 79 42 76 37.6 73.6" stroke="#7c4d26" stroke-width="1.8" fill="none" stroke-linecap="round"/>`)}
        <g transform="translate(3 5.6) scale(.94)"><g class="cbr-tree">${C.map(([x, y, r]) => `<path d="${puff(x, y, r, 8, 12)}" fill="${INK}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`).join('')}
          ${C.map(([x, y, r, l]) => `<path d="${puff(x, y, r, 8, 12)}" fill="url(#${u}c${l})" stroke="#164a1e" stroke-width=".55" stroke-linejoin="round"/>`).join('')}
          ${[[45, 53, -40], [50, 51.4, -6], [55.4, 53.6, 28], [47, 59, -24], [53.6, 59.4, 20], [36, 58.4, -40], [64, 58.6, 36], [39.4, 64, -14], [60.6, 64, 14], [47, 67.6, -26], [53.4, 68, 24], [50, 72, 0]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M-1.5 .5Q0 -1.3 1.5 .5" stroke="#dcff98" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".75"/>`).join('')}
          ${[[36, 66.5, 0], [64, 66.5, 1.1], [44, 61.5, 2], [56, 61.5, .5], [50, 74.5, 1.6]].map(([x, y, d]) => `<circle cx="${x}" cy="${y}" r="1.75" fill="url(#${u}au)" stroke="#5a3a0a" stroke-width=".6"/><circle class="cb-rune" ${delay(d)} cx="${x}" cy="${y}" r="1.1" fill="#fff6c0"/>`).join('')}</g></g>
        ${[[38, 0], [60, 4.5]].map(([x, d]) => `<g class="cbr-fall" ${delay(d)}><path transform="translate(${x} 72) rotate(30)" d="M0 2C1.6 .8 1.4 -1 0 -2.2C-1.4 -1 -1.6 .8 0 2Z" fill="#b8ec62" stroke="${INK}" stroke-width=".5"/></g>`).join('')}
      </g>
      <circle cx="50" cy="76.5" r="31.6" fill="none" stroke="${INK}" stroke-width="8.6"/><circle cx="50" cy="76.5" r="31.6" fill="none" stroke="url(#${u}wd)" stroke-width="6.2"/>
      <g fill="none" stroke="#3e2410" stroke-width=".55" opacity=".8" stroke-linecap="round"><circle cx="50" cy="76.5" r="33.2" stroke-dasharray="17 4 26 3 9 5"/><circle cx="50" cy="76.5" r="31.7" stroke-dasharray="24 5 12 4 30 6" stroke-dashoffset="9"/><circle cx="50" cy="76.5" r="30.3" stroke-dasharray="13 4 28 6" stroke-dashoffset="20"/></g>
      <path d="M${P(pol(50, 76.5, 34, 180))}A34 34 0 0 1 ${P(pol(50, 76.5, 34, 262))}" fill="none" stroke="#e8b47a" stroke-width=".6" opacity=".7"/>
      ${mir(`<ellipse cx="${f(pol(50, 76.5, 31.6, 180)[0])}" cy="76.5" rx="1.5" ry="2.6" fill="#5e3818" stroke="#321a0a" stroke-width=".6"/><ellipse cx="18.4" cy="76.5" rx=".5" ry="1.2" fill="#321a0a"/>`)}
      <circle cx="50" cy="76.5" r="28.2" fill="none" stroke="#e8c262" stroke-width=".9"/>
      ${sprig}<g transform="translate(0 153) scale(1 -1)">${sprig}</g>
      ${mir([[17.5, 47, 0], [21, 112, 1.9]].map(([x, y, d]) => `<circle class="cb-fly" ${delay(d)} cx="${x}" cy="${y}" r="3.4" fill="url(#${u}gl)"/>`).join(''))}
      ${frame(u, '#ffe9a4', '#6e4c12', INK)}
      ${four(leaf(8, 8, 135, 15, 3.6, LAU, INK) + leaf(7.6, 9, 172, 11.5, 2.7, LAU, INK) + leaf(9, 7.6, 98, 11.5, 2.7, LAU, INK) + `<circle cx="8.6" cy="8.6" r="2.5" fill="url(#${u}au)" stroke="${INK}" stroke-width="1.1"/>`)}`; };

  /* ---------- Moonveil ---------- */
  const pine = (x, y, h, w) => { let d = `M${x} ${f(y - h)}`, L = []; const n = 4; for(let i = 1; i <= n; i++){ const yy = y - h + h * i / n * .94, ww = w * i / n; L.push([ww, yy], [ww * .5, yy - h * .03]); } L.pop(); d += L.map(([a, b]) => `L${f(x + a)} ${f(b)}`).join(''); d += `L${f(x + w * .14)} ${f(y - h * .05)}V${y}H${f(x - w * .14)}V${f(y - h * .05)}`; return d + L.reverse().map(([a, b]) => `L${f(x - a)} ${f(b)}`).join('') + 'Z'; };
  CARD_BACKS.moon.svg = u => {
    const INK = '#05071a', X = 50, Y = 65, R = 23.5, X1 = 59, Y1 = 60.5, R1 = 19.4, [A, B] = isect(X, Y, R, X1, Y1, R1), S = A[1] < B[1] ? [A, B] : [B, A];
    const cres = `M${P(S[0])}A${R} ${R} 0 1 0 ${P(S[1])}A${R1} ${R1} 0 1 1 ${P(S[0])}Z`, rr = rng(23); let st = '';
    for(let i = 0; i < 46; i++){ const x = 13 + rr() * 74, y = 13 + rr() * 86, r = .22 + rr() * .5; if(Math.hypot(x - X, y - Y) < 26) continue; st += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" opacity="${f(.35 + rr() * .55)}"/>`; }
    const ph = [[-152, .5], [-121, .2], [-90, 0], [-59, -.2], [-28, -.5]].map(([a], i) => { const [x, y] = pol(X, Y, 35.5, a), r = i === 2 ? 4.2 : i % 2 ? 3.3 : 2.7, s = i < 2 ? 1 : 0;   // Phasen: Sichel, Halb, Voll, Halb, Sichel
      const lit = i === 2 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#${u}mn)"/><circle cx="${f(x - 1.1)}" cy="${f(y - .4)}" r=".8" fill="#a4b4de"/><circle cx="${f(x + 1.2)}" cy="${f(y + 1.3)}" r=".6" fill="#a4b4de"/>`
        : i % 2 ? `<path d="M${f(x)} ${f(y - r)}A${r} ${r} 0 0 ${s} ${f(x)} ${f(y + r)}Z" fill="url(#${u}mn)"/>` : `<path d="M${f(x)} ${f(y - r)}A${r} ${r} 0 0 ${s} ${f(x)} ${f(y + r)}A${f(r * 1.5)} ${f(r * 1.5)} 0 0 ${1 - s} ${f(x)} ${f(y - r)}Z" fill="url(#${u}mn)"/>`;
      return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r + .2)}" fill="#1c2658" stroke="${INK}" stroke-width="2.6"/><circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#1c2658"/>${lit}<circle cx="${f(x)}" cy="${f(y)}" r="${f(r + .2)}" fill="none" stroke="#cfd8f4" stroke-width=".8"/>`; }).join('');
    return `<defs>${cbBase(u, '#2a3678', '#080b20')}${frDef(u, '#ffffff', '#aab6d8', '#5f6c96')}
      ${lin(u + 'sk', [[0, '#0c1136'], [.45, '#26347c'], [.72, '#5268b4'], [1, '#8ea4dc']], 0, 0, 0, 1)}
      ${lin(u + 'mn', [[0, '#ffffff'], [.5, '#dfe7fb'], [1, '#93a5d8']], .1, .1, .8, 1)}
      ${radg(u + 'mg', [[0, '#cfdcff', .6], [.55, '#a8bcff', .3], [1, '#a8bcff', 0]])}
      ${radg(u + 'es', [[0, '#5a6cb8'], [1, '#2c3a80']], .4, .6, .6)}
      ${lin(u + 'ms', [[0, '#dfe8ff', .75], [1, '#b8c8f4', 0]], 0, 0, 0, 1)}
      ${lin(u + 'h1', [[0, '#5468b2'], [1, '#33448c']], 0, 0, 0, 1)}${lin(u + 'h2', [[0, '#2c3a7c'], [1, '#18204e']], 0, 0, 0, 1)}${lin(u + 'h3', [[0, '#151c46'], [1, '#070a1e']], 0, 0, 0, 1)}
      ${lin(u + 'sv', [[0, '#ffffff'], [.5, '#b4c0e0'], [1, '#66749e']])}
      <clipPath id="${u}mc"><path d="${cres}"/></clipPath></defs>${cbBg(u)}
      <g clip-path="url(#${u}in)"><rect x="7" y="7" width="86" height="139" fill="url(#${u}sk)"/><g fill="#f0f4ff">${st}</g>
        ${mir([[20, 26, 2.6, 0], [18.5, 74, 2, 1.4], [30, 19, 1.6, 2.2]].map(([x, y, r, d]) => `<path class="cb-twk" ${delay(d)} d="${cbStar(x, y, r, r * .28, 4, 0)}" fill="#fff"/>`).join(''))}
        <circle class="cb-pulse" cx="50" cy="65" r="40" fill="url(#${u}mg)"/>
        <path d="M${P(pol(X, Y, 35.5, -166))}A35.5 35.5 0 0 1 ${P(pol(X, Y, 35.5, -14))}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="M${P(pol(X, Y, 35.5, -166))}A35.5 35.5 0 0 1 ${P(pol(X, Y, 35.5, -14))}" fill="none" stroke="url(#${u}sv)" stroke-width="1" stroke-linecap="round"/>${ph}
        <circle cx="50" cy="65" r="${R}" fill="url(#${u}es)" stroke="${INK}" stroke-width="2.4"/><g fill="#26347a" opacity=".5"><circle cx="58" cy="58" r="4.4"/><circle cx="62" cy="68" r="2.6"/><circle cx="53" cy="67" r="2"/></g>
        <path d="${cres}" fill="url(#${u}mn)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
        <g clip-path="url(#${u}mc)"><circle cx="${X1}" cy="${Y1}" r="${R1}" fill="none" stroke="#8c9ed2" stroke-width="3" opacity=".55"/>
          ${[[33.6, 58, 2.6], [31.4, 68, 1.7], [36.4, 74.4, 3], [45.6, 83, 2.2], [40, 82, 1.1], [35, 50.6, 1.4], [56, 84.6, 1.3], [37.4, 66, 1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a9b8e0"/><path d="M${f(x - r * .95)} ${f(y + r * .3)}A${r} ${r} 0 0 0 ${f(x + r * .95)} ${f(y + r * .3)}" stroke="#fff" stroke-width=".55" fill="none" stroke-linecap="round"/><path d="M${f(x - r * .9)} ${f(y - r * .3)}A${r} ${r} 0 0 1 ${f(x + r * .9)} ${f(y - r * .3)}" stroke="#7387bc" stroke-width=".55" fill="none" stroke-linecap="round"/>`).join('')}
          <circle cx="50" cy="65" r="22.2" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/></g>
        <path d="M5 112L16 101L24 107L36 97L44 104L50 99L56 104L64 97L76 107L84 101L95 112V150H5Z" fill="url(#${u}h1)" stroke="#23306c" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M36 97L33.4 101.2L36.4 100L38.4 102ZM64 97L61.6 101.6L64 100.2L66.8 101.6ZM16 101L13.4 104.4L16 103.6L18 105ZM84 101L81.6 104.8L84.2 103.6L86.4 104.8Z" fill="#cfdcff" opacity=".85"/>
        <g class="cb-drift"><path d="M-14 112Q0 105 14 109Q28 104 42 108Q50 105 58 108Q72 104 86 109Q100 105 114 112V121H-14Z" fill="url(#${u}ms)"/></g>
        <path d="M5 119C20 112 34 117 50 117C66 117 80 112 95 119V150H5Z" fill="url(#${u}h2)" stroke="${INK}" stroke-width="1.2"/>
        <g fill="#1c2558" stroke="${INK}" stroke-width=".7" stroke-linejoin="round">${mir([[35, 117.5, 11, 3.2], [41, 118, 8, 2.5], [29, 118, 9, 2.8]].map(a => `<path d="${pine(...a)}"/>`).join(''))}</g>
        <g class="cb-drift2"><path d="M-14 124Q4 117 20 121Q36 116 50 121Q64 116 80 121Q96 117 114 124V136H-14Z" fill="url(#${u}ms)" opacity=".62"/></g>
        <path d="M5 126C22 124 36 129.4 50 129.4C64 129.4 78 124 95 126V150H5Z" fill="url(#${u}h3)" stroke="${INK}" stroke-width="1.4"/>
        <g fill="#0b102c" stroke="${INK}" stroke-width=".9" stroke-linejoin="round">${mir([[24.5, 128.5, 19, 5], [16, 129, 27, 6.4], [31.6, 131, 12, 3.6]].map(a => `<path d="${pine(...a)}"/>`).join(''))}</g>
        <path d="M5 131C22 129 36 133.6 50 133.6C64 133.6 78 129 95 131V150H5Z" fill="#0b102c"/><path d="M36 129.6Q50 131.4 64 129.6" stroke="#6a7cc0" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".7"/>
      </g>${frame(u, '#ffffff', '#4a567e', INK, '#dfe6ff')}
      ${four(`<path d="M8 4.6H17.4A12.8 12.8 0 0 1 4.6 17.4V8Q4.6 4.6 8 4.6Z" fill="url(#${u}sv)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 6.4H14.6A8.6 8.6 0 0 1 6.4 14.6V8Q6.4 6.4 8 6.4Z" fill="#1c2658" stroke="#7e8cb6" stroke-width=".5"/><path d="${cbStar(9.3, 9.3, 2.9, .85, 4, 0)}" fill="#fff"/>`)}`; };

  /* ---------- Clockwork: drei echte ineinandergreifende Zahnraeder (24 und 12 Zaehne, Uebersetzung 1:2) ---------- */
  const gear = (cx, cy, ro, ri, n, ph = 0) => { const p = TAU / n, L = []; for(let i = 0; i < n; i++) for(const [k, r] of [[-.29, ri], [-.15, ro], [.15, ro], [.29, ri]]){ const a = rad(ph) + (i + k) * p; L.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return poly(L); };
  CARD_BACKS.citadel.svg = u => {
    const INK = '#061010', CY = 76.5, D = 39, screw = (x, y, r, a) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}br)" stroke="${INK}" stroke-width="1"/><path transform="rotate(${a} ${x} ${y})" d="M${x - r * .62} ${y}H${x + r * .62}" stroke="#4a2a0c" stroke-width=".8" stroke-linecap="round"/>`;
    const small = (cy, ph) => { const holes = Array.from({length:5}, (_, i) => { const a0 = i * 72 + ph + 11, a1 = i * 72 + ph + 61; return `M${P(pol(50, cy, 8.4, a0))}A8.4 8.4 0 0 1 ${P(pol(50, cy, 8.4, a1))}L${P(pol(50, cy, 4.6, a1 - 8))}A4.6 4.6 0 0 0 ${P(pol(50, cy, 4.6, a0 + 8))}Z`; }).join('');
      return `<g class="cbr-g2" style="transform-origin:50px ${cy}px"><path d="${gear(50, cy, 14.8, 11.3, 12, ph)}${holes}" fill-rule="evenodd" fill="#4fb8a8" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="${holes}" fill="none" stroke="#a8f0e2" stroke-width=".35" opacity=".5"/></g>
        <circle cx="50" cy="${cy}" r="9.9" fill="none" stroke="url(#${u}sh)" stroke-width="2.4"/><circle cx="50" cy="${cy}" r="3.7" fill="url(#${u}br)" stroke="${INK}" stroke-width="1.3"/><circle cx="50" cy="${cy}" r="1.3" fill="#4a2a0c"/><path d="M47.8 ${cy - 1.2}A2.5 2.5 0 0 1 50 ${cy - 2.5}" stroke="#fff2cc" stroke-width=".6" fill="none" stroke-linecap="round"/>`; };
    const wells = (r1, r2, a) => [[CY - D, r2], [CY + D, r2], [CY, r1]].map(([y, r]) => `<circle cx="50" cy="${y}" r="${r}" ${a}/>`).join('');
    return `<defs>${cbBase(u, '#1c6460', '#082626')}${vgDef(u, '#020c0c', .55)}${frDef(u, '#ffdc9a', '#c8873a', '#7a4a1a')}
      ${lin(u + 'br', [[0, '#ffe6b0'], [.4, '#dca04c'], [1, '#7a4a1a']])}${lin(u + 'cu', [[0, '#f2a878'], [.5, '#b8663a'], [1, '#5e2c14']])}
      ${lin(u + 'sh', [[0, '#ffffff', .34], [.45, '#ffffff', 0], [.6, '#02100f', 0], [1, '#02100f', .5]])}
      ${radg(u + 'wl', [[0, '#0e3a38'], [.7, '#062020'], [1, '#021010']])}${radg(u + 'fc', [[0, '#1e6a66'], [.7, '#0e403e'], [1, '#072826']], .42, .38, .65)}
      ${lin(u + 'pl', [[0, '#2a7e78'], [1, '#0f3e3c']])}</defs>${cbBg(u)}
      <g clip-path="url(#${u}in)" fill="none" stroke="#041a1a" stroke-width=".5" opacity=".55">${Array.from({length:23}, (_, i) => `<path d="M8 ${10 + i * 6}H92"/>`).join('')}</g><g clip-path="url(#${u}in)" fill="none" stroke="#6ac8bc" stroke-width=".35" opacity=".22">${Array.from({length:23}, (_, i) => `<path d="M8 ${10.6 + i * 6}H92"/>`).join('')}</g>${vig(u)}
      ${four(`<path d="M15.5 21V46Q15.5 49.4 18.8 48L26.6 43.8Q28.4 42.6 28.4 40.4V24.6Q28.4 21 31.6 18.8L33 17.4Q34.2 15.5 31.4 15.5H21Q15.5 15.5 15.5 21Z" fill="url(#${u}pl)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M17.2 45.6V21.4Q17.2 17.2 21.4 17.2H31" fill="none" stroke="#7ad8ca" stroke-width=".55" opacity=".7" stroke-linecap="round"/><path d="M22 27V39" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M22 27V39" stroke="#e8a24a" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>`)}
      ${[[22, 21.6, 30], [78, 21.6, -30], [22, 131.4, -30], [78, 131.4, 30]].map(([x, y, a]) => screw(x, y, 2.3, a)).join('')}
      ${wells(33, 17.4, `fill="none" stroke="${INK}" stroke-width="6"`)}${wells(33, 17.4, `fill="none" stroke="url(#${u}cu)" stroke-width="3.6"`)}${wells(34.2, 18.6, 'fill="none" stroke="#ffc898" stroke-width=".5" opacity=".6"')}
      ${wells(31.9, 16.3, `fill="${INK}"`)}${wells(31.2, 15.8, `fill="url(#${u}wl)"`)}
      ${small(CY - D, 15)}${small(CY + D, 15)}
      <g class="cbr-g1" style="transform-origin:50px 76.5px"><path d="${gear(50, CY, 27.9, 24.3, 24)}" fill="#cf9040" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
        ${Array.from({length:12}, (_, i) => { const [x, y] = pol(50, CY, 21.9, i * 30 + 15); return `<circle cx="${f(x)}" cy="${f(y)}" r="1.15" fill="#5a3410"/><path d="M${f(x - .9)} ${f(y + .7)}A1.15 1.15 0 0 0 ${f(x + .9)} ${f(y + .7)}" stroke="#ffe0a4" stroke-width=".4" fill="none"/>`; }).join('')}</g>
      <circle cx="50" cy="${CY}" r="22" fill="none" stroke="url(#${u}sh)" stroke-width="4.8"/><circle cx="50" cy="${CY}" r="24" fill="none" stroke="#7a4a1a" stroke-width=".5"/>
      <circle cx="50" cy="${CY}" r="18.6" fill="${INK}"/><circle cx="50" cy="${CY}" r="18" fill="url(#${u}fc)" stroke="url(#${u}br)" stroke-width="1.7"/><circle cx="50" cy="${CY}" r="13" fill="none" stroke="#7ae0d0" stroke-width=".35" opacity=".5"/>
      ${Array.from({length:60}, (_, i) => i % 5 ? `<path d="M${P(pol(50, CY, 15.7, i * 6))}L${P(pol(50, CY, 16.5, i * 6))}" stroke="#7ae0d0" stroke-width=".35" opacity=".8"/>` : `<path d="M${P(pol(50, CY, i % 15 ? 14 : 13, i * 6))}L${P(pol(50, CY, 16.4, i * 6))}" stroke="#a4f4e6" stroke-width="${i % 15 ? 1 : 1.9}"/>`).join('')}
      <g transform="rotate(116 50 ${CY})"><path d="M49 ${CY + 2}L49.2 ${CY - 6}L47.8 ${CY - 7.6}L50 ${CY - 10.8}L52.2 ${CY - 7.6}L50.8 ${CY - 6}L51 ${CY + 2}Z" fill="url(#${u}br)" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/></g>
      <g transform="rotate(-48 50 ${CY})"><path d="M49.1 ${CY + 3}L49.4 ${CY - 9}L48.4 ${CY - 10.4}L50 ${CY - 15}L51.6 ${CY - 10.4}L50.6 ${CY - 9}L50.9 ${CY + 3}Z" fill="url(#${u}br)" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/></g>
      <g class="cbr-sec" style="transform-origin:50px 76.5px"><path d="M50 ${CY + 4.4}V${CY - 15}" stroke="#ff8a4a" stroke-width=".8" stroke-linecap="round"/><circle cx="50" cy="${CY + 4.4}" r="1.1" fill="#ff8a4a"/></g>
      <circle cx="50" cy="${CY}" r="2.5" fill="url(#${u}br)" stroke="${INK}" stroke-width="1"/><path d="M38.6 ${CY - 7}A13.6 13.6 0 0 1 46 ${CY - 13}" stroke="#fff" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".16"/>
      ${frame(u, '#ffdc9a', '#5a3410', INK)}
      ${four(`<path d="M9 4.6H20L17 8.2H11.4Q8.2 8.2 8.2 11.4V17L4.6 20V9Q4.6 4.6 9 4.6Z" fill="url(#${u}br)" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`)}${[[8.6, 8.6, 45], [91.4, 8.6, -45], [8.6, 144.4, -45], [91.4, 144.4, 45]].map(([x, y, a]) => screw(x, y, 2.6, a)).join('')}`; };

  /* ---------- Sunscorch ---------- */
  CARD_BACKS.desert.svg = u => {
    const INK = '#2a0e04', CY = 54, ray = (a, r0, r1, w) => { const b = pol(50, CY, r0, a - w), c = pol(50, CY, r0, a + w), t = pol(50, CY, r1, a), m = pol(50, CY, r0, a); return `<path d="M${P(b)}L${P(t)}L${P(c)}Z" fill="#ffe88e" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><path d="M${P(m)}L${P(t)}L${P(c)}Z" fill="#e08a22"/>`; };
    const pyr = (x, y, w, h, n) => { let c = ''; for(let i = 1; i < n; i++){ const k = i / n; c += `M${f(x - w * k)} ${f(y - h + h * k)}L${f(x + w * .16 * k)} ${f(y - h + h * k * 1.05)}`; }
      let dk = ''; for(let i = 1; i < n; i++){ const k = i / n; dk += `M${f(x + w * .16 * k)} ${f(y - h + h * k * 1.05)}L${f(x + w * k)} ${f(y - h + h * k)}`; }
      return `<path d="M${x} ${y - h}L${x + w} ${y}L${f(x + w * .16)} ${f(y + h * .05)}L${x - w} ${y}Z" fill="${INK}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x} ${y - h}L${f(x + w * .16)} ${f(y + h * .05)}L${x - w} ${y}Z" fill="url(#${u}pl)"/><path d="M${x} ${y - h}L${x + w} ${y}L${f(x + w * .16)} ${f(y + h * .05)}Z" fill="url(#${u}pd)"/><path d="${c}" stroke="#b8641e" stroke-width=".55" fill="none"/><path d="${dk}" stroke="#4e1a08" stroke-width=".55" fill="none"/><path d="M${x} ${y - h}L${f(x + w * .16)} ${f(y + h * .05)}" stroke="#ffe6a8" stroke-width=".5" opacity=".7"/>`; };
    const rays = Array.from({length:12}, (_, i) => ray(i * 30 + 15, 17, 24, 9)).join('') + Array.from({length:12}, (_, i) => ray(i * 30, 17, i % 3 ? 28 : 31, 8)).join('');
    return `<defs>${cbBase(u, '#ffb03a', '#c44a14')}${frDef(u, '#ffeab4', '#dca45a', '#9a5c22')}
      ${lin(u + 'sk', [[0, '#b8330e'], [.3, '#e8651c'], [.6, '#ffa83a'], [.78, '#ffd98a']], 0, 0, 0, 1)}
      ${radg(u + 'sg', [[0, '#fff2a8', .95], [.5, '#ffd86a', .5], [1, '#ffd86a', 0]])}
      ${radg(u + 'sn', [[0, '#fffbd8'], [.5, '#ffdc68'], [1, '#f09a26']], .4, .34, .72)}
      ${lin(u + 'go', [[0, '#fff0b0'], [.5, '#eeb03c'], [1, '#a45c12']])}
      ${lin(u + 'pl', [[0, '#ffe2a0'], [1, '#e8a04a']], .6, 0, .3, 1)}${lin(u + 'pd', [[0, '#a8481a'], [1, '#6e260c']], 0, 0, 1, 1)}
      ${lin(u + 'd1', [[0, '#f8b45a'], [1, '#d0702a']], 0, 0, 0, 1)}${lin(u + 'd2', [[0, '#e88a3c'], [1, '#a8461a']], 0, 0, 0, 1)}${lin(u + 'd3', [[0, '#c85a22'], [1, '#6e220a']], 0, 0, 0, 1)}</defs>${cbBg(u)}
      <g clip-path="url(#${u}in)"><rect x="7" y="7" width="86" height="139" fill="url(#${u}sk)"/>
        <g fill="#ffe08a" opacity=".13">${Array.from({length:12}, (_, i) => `<path d="M50 ${CY}L${P(pol(50, CY, 120, i * 30 + 9))}L${P(pol(50, CY, 120, i * 30 + 21))}Z"/>`).join('')}</g>
        <circle class="cb-pulse" cx="50" cy="${CY}" r="42" fill="url(#${u}sg)"/>
        <g class="cbr-sun" style="transform-origin:50px ${CY}px">${rays}</g>
        <circle cx="50" cy="${CY}" r="18.4" fill="${INK}"/><circle cx="50" cy="${CY}" r="17.2" fill="url(#${u}go)"/>${Array.from({length:24}, (_, i) => `<circle cx="${f(pol(50, CY, 15.9, i * 15)[0])}" cy="${f(pol(50, CY, 15.9, i * 15)[1])}" r=".62" fill="#8a4210"/>`).join('')}
        <circle cx="50" cy="${CY}" r="14.4" fill="url(#${u}sn)" stroke="${INK}" stroke-width="1.2"/>
        ${mir(`<path d="M40.6 ${CY - 1.6}Q43.6 ${CY + 1.6} 46.8 ${CY - 1.2}" stroke="#7a300a" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M41.2 ${CY + .6}L40.4 ${CY + 1.8}M43.6 ${CY + 1}V${CY + 2.4}M45.9 ${CY + .4}L46.6 ${CY + 1.6}" stroke="#7a300a" stroke-width=".6" stroke-linecap="round"/><path d="M39.6 ${CY - 5.2}Q43.4 ${CY - 8} 47.6 ${CY - 5}Q48.6 ${CY - 3.6} 48.5 ${CY + 2.6}" stroke="#c46a18" stroke-width="1" fill="none" stroke-linecap="round"/><circle cx="41" cy="${CY + 5}" r="2.3" fill="#f48a32" opacity=".45"/>`)}
        <path d="M48.4 ${CY + 3.2}Q50 ${CY + 4.6} 51.6 ${CY + 3.2}" stroke="#a8500e" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M45.4 ${CY + 6.8}Q50 ${CY + 10.4} 54.6 ${CY + 6.8}" stroke="#7a300a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        <path d="M50 ${CY - 11.6}L51.8 ${CY - 9}L50 ${CY - 6.4}L48.2 ${CY - 9}Z" fill="#f07a2a" stroke="#7a300a" stroke-width=".6"/>
        <path d="M5 111Q26 104 50 108Q74 104 95 111V150H5Z" fill="url(#${u}d1)" stroke="${INK}" stroke-width="1.3"/>
        ${pyr(23.5, 112, 11.5, 14, 5)}${pyr(76.5, 112, 11.5, 14, 5)}${pyr(50, 115, 23, 28, 8)}
        <path d="M5 113C20 108 36 113.6 50 113.6C64 113.6 80 108 95 113V150H5Z" fill="url(#${u}d2)" stroke="${INK}" stroke-width="1.5"/>
        <path d="M7 114C21 109.6 36 115 50 115C64 115 79 109.6 93 114" stroke="#ffd894" stroke-width=".9" fill="none" opacity=".8"/>
        <g fill="none" stroke="#a24418" stroke-width=".7" opacity=".7" stroke-linecap="round">${mir('<path d="M14 121Q24 115.4 36 118.6M15 126Q26 120.6 40 124"/>')}</g>
        <g class="cb-drift"><path d="M20 114.6Q29 111.6 38 113.6M62 118.4Q71 115.6 80 118" stroke="#fff0c0" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".65"/></g>
        <path d="M5 140Q24 136 38 128Q46 124 50 123.6Q54 124 62 128Q76 136 95 140V150H5Z" fill="url(#${u}d3)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M50 124.4C44 129 57 134 48 141C46 143 46 146 46 150H95V141Q76 137 62 129Q55 125 50 124.4Z" fill="#56180a" opacity=".55"/><path d="M8 140Q25 136.4 38.6 129Q46 125 50 124.6" stroke="#ffb868" stroke-width=".9" fill="none" opacity=".75"/>
        <g fill="none" stroke="#f0903e" stroke-width=".6" opacity=".45" stroke-linecap="round"><path d="M20 141Q32 137.6 43 130.6M30 142.4Q38 139.4 46.4 134"/></g>
        ${[[24, 104, 0, 7], [60, 100, 2.4, 8], [40, 124, 4.6, 7.4], [70, 122, 5.8, 8.4]].map(([x, y, d, t]) => `<circle class="cbr-sand" style="animation-delay:-${d}s;animation-duration:${t}s" cx="${x}" cy="${y}" r=".75" fill="#fff0b8"/>`).join('')}
      </g>${frame(u, '#fff0c8', '#7a431a', INK, '#fff0c0')}
      <g stroke="${INK}" stroke-width=".8" opacity=".8">${[28, 50.5, 76.5, 102.5, 125].map(y => `<path d="M5.4 ${y}H8.6M91.4 ${y}H94.6"/>`).join('')}${[32, 50, 68].map(x => `<path d="M${x} 5.4V8.6M${x} 144.4V147.6"/>`).join('')}</g>
      ${four(`<path d="M8 4.6H20.4V9.4H15.6V15.6H9.4V20.4H4.6V8Q4.6 4.6 8 4.6Z" fill="url(#${u}go)" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><path d="M6.2 18.6V8Q6.2 6.2 8 6.2H18.6" fill="none" stroke="#fff6cc" stroke-width=".5" opacity=".7"/><circle cx="10" cy="10" r="2.5" fill="#d2491a" stroke="${INK}" stroke-width=".9"/><path d="M8.7 9.4A1.5 1.5 0 0 1 10 8.5" stroke="#ffc890" stroke-width=".5" fill="none" stroke-linecap="round"/>`)}`; };

  /* ---------- Frostpeak ---------- */
  const shard = (x, y, rot, L, w, ink = '#06101c') => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M${-w} 2V${f(-L * .72)}L${f(-w * .2)} ${-L}L${w} ${f(-L * .66)}V2Z" fill="#6cb0e4" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/><path d="M${-w} 2V${f(-L * .72)}L${f(-w * .2)} ${-L}L${f(-w * .3)} ${f(-L * .6)}V2Z" fill="#e2f6ff"/><path d="M${f(w * .35)} 2V${f(-L * .58)}L${f(-w * .2)} ${-L}L${w} ${f(-L * .66)}V2Z" fill="#3a78b4"/><path d="M${f(-w * .3)} ${f(-L * .6)}L${f(w * .35)} ${f(-L * .58)}" stroke="#fff" stroke-width=".4" opacity=".7"/></g>`;
  const fern = () => { let s = ''; const br = (x, y, a, L, k) => { const [x2, y2] = pol(x, y, L, a); s += `M${f(x)} ${f(y)}L${f(x2)} ${f(y2)}`; if(k) for(let i = 1; i <= 5; i++){ const [px, py] = pol(x, y, L * i / 6, a), l = L * (.42 - i * .055); br(px, py, a - 52, l, k - 1); br(px, py, a + 52, l, k - 1); } }; br(11, 11, 57, 40, 2); return s; };
  let FERN = null;
  CARD_BACKS.peaks.svg = u => {
    const INK = '#06101c', FE = FERN || (FERN = fern());
    const ice = shard(50, 43.6, 64, 12, 2.1) + shard(50, 43.6, -64, 12, 2.1) + shard(50, 43.6, 34, 15, 2.6) + shard(50, 43.6, -34, 15, 2.6) + shard(50, 43, 0, 18, 3.3), mount = `<path d="M39.8 47.6A31.3 31.3 0 0 1 60.2 47.6L58.6 43.8Q56 45.4 54.4 42.2Q52.2 44.6 50 41.4Q47.8 44.6 45.6 42.2Q44 45.4 41.4 43.8Z" fill="url(#${u}au)" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="50" cy="45" r=".9" fill="#6e4c12"/>`;
    const tree = (x, y, h, w) => `<path d="${pine(x, y, h, w)}" fill="#1c3a5c" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/><path d="M${x} ${y - h}L${f(x - w * .3)} ${f(y - h * .73)}L${x} ${f(y - h * .78)}L${f(x + w * .2)} ${f(y - h * .75)}ZM${f(x - w * .62)} ${f(y - h * .44)}L${f(x - w * .22)} ${f(y - h * .6)}L${f(x + w * .1)} ${f(y - h * .5)}ZM${f(x - w * .86)} ${f(y - h * .2)}L${f(x - w * .3)} ${f(y - h * .38)}L${f(x + w * .1)} ${f(y - h * .28)}Z" fill="#eaf5ff"/>`;
    return `<defs>${cbBase(u, '#3a6896', '#0a1628')}${vgDef(u, '#030914', .6)}${frDef(u, '#fff0b8', '#dcae48', '#8a641c')}
      ${lin(u + 'au', [[0, '#fff4c4'], [.5, '#e2b44c'], [1, '#8a641c']])}
      ${lin(u + 'sky', [[0, '#16305e'], [.45, '#4a86bc'], [.8, '#c4e6f8']], 0, 0, 0, 1)}
      ${lin(u + 'a1', [[0, '#8affd8', 0], [.6, '#8affd8', .55], [1, '#c8fff0', .75]], 0, 0, 0, 1)}${lin(u + 'a2', [[0, '#a8b8ff', 0], [1, '#a8e8ff', .6]], 0, 0, 0, 1)}
      ${lin(u + 'fl', [[0, '#a8c6e4'], [1, '#5e84ae']], .8, 0, .2, 1)}${lin(u + 'fd', [[0, '#48689a'], [1, '#1e3558']], 0, 0, .6, 1)}
      ${lin(u + 'sn', [[0, '#ffffff'], [1, '#a8cbe8']], 0, 0, 0, 1)}
      <clipPath id="${u}cc"><circle cx="50" cy="76.5" r="29.6"/></clipPath></defs>${cbBg(u)}
      <g clip-path="url(#${u}in)">${four(`<path d="${FE}" fill="none" stroke="#c4e8ff" stroke-width=".55" stroke-linecap="round" opacity=".26"/>`)}</g>${vig(u)}
      <g clip-path="url(#${u}cc)"><rect x="19" y="46" width="62" height="62" fill="url(#${u}sky)"/>
        ${[[30, 58], [38, 52], [62, 51], [70, 59], [26, 66], [74, 67], [56, 49.6]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? .5 : .75}" fill="#fff" opacity=".85"/>`).join('')}
        <g class="cb-drift"><path class="cbr-aur" d="M8 66Q20 54 32 62Q42 68 52 58Q64 48 74 58Q84 66 94 56V70Q84 78 74 70Q64 62 52 71Q42 80 32 75Q20 68 8 79Z" transform="translate(0 -4)" fill="url(#${u}a1)"/></g>
        <g class="cb-drift2"><path class="cbr-aur" style="animation-delay:-3.5s" d="M8 58Q22 50 36 55Q50 61 64 52Q80 46 94 55V65Q80 57 64 62Q50 70 36 65Q22 60 8 68Z" fill="url(#${u}a2)"/></g>
        <path d="M14 100L25 80L31 85L40 73L50 82L60 73L69 85L75 80L86 100Z" fill="#8fb6d8" stroke="#567fa8" stroke-width=".8" stroke-linejoin="round"/><path d="M40 73L36.6 77.6L39 79L40.6 77.4L43.4 79.6L44.4 77ZM60 73L56.6 77L59 78.8L60.6 77.4L63.4 79.8L63.4 77.6Z" fill="#eef8ff"/>
        ${mir(`<path d="M31.5 71L48 104H14Z" fill="${INK}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`)}
        <path d="M31.5 71L33.6 82L31 91L34 104H14Z" fill="url(#${u}fl)"/><path d="M31.5 71L48 104H34L31 91L33.6 82Z" fill="url(#${u}fd)"/><path d="M31.5 71L26 81.4L28.6 80.4L29.4 84L32 81.2L33.6 82L32.8 77Z" fill="#fff"/><path d="M31.5 71L32.8 77L33.6 82L35.2 80.4L37.4 83.4Z" fill="#a9c6e6"/>
        <path d="M68.5 71L70.6 82L68 91L71 104H52Z" fill="url(#${u}fl)"/><path d="M68.5 71L86 104H71L68 91L70.6 82Z" fill="url(#${u}fd)"/><path d="M68.5 71L63 81.4L65.6 80.4L66.4 84L69 81.2L70.6 82L69.8 77Z" fill="#fff"/><path d="M68.5 71L69.8 77L70.6 82L72.2 80.4L74.4 83.4Z" fill="#a9c6e6"/>
        <path d="M50 53.5L75 104H25Z" fill="${INK}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M50 53.5L52.6 66L48.6 76L52.8 88L50 104H25Z" fill="url(#${u}fl)"/><path d="M50 53.5L75 104H50L52.8 88L48.6 76L52.6 66Z" fill="url(#${u}fd)"/>
        <path d="M39 76L42.6 84L38 94L33 98L31.4 91ZM48.6 76L45 88L47 104H42L42.6 84Z" fill="#456c98" opacity=".55"/><path d="M57 78L61 88L58 100L64 104H75L66 86L62 84Z" fill="#12243e" opacity=".5"/><path d="M52.8 88L57 78L55 70L52.6 66L48.6 76Z" fill="#6488b6" opacity=".45"/>
        <path d="M50 53.5L39.4 75L42.8 72.6L43.8 78L47.2 73L48.6 76L52.6 66Z" fill="#fff"/><path d="M50 53.5L52.6 66L48.6 76L51.4 73.4L53.6 77.4L56 72.4L58.8 76L60.4 74.6Z" fill="#a9c6e6"/><path d="M50 53.5L52.6 66L48.6 76" fill="none" stroke="#dceeff" stroke-width=".5"/>
        <g class="cb-drift2"><path d="M4 95Q14 89.6 24 92.6Q34 88.6 44 92.4Q56 88 66 92.4Q78 89 96 95V100H4Z" fill="#f4faff" opacity=".62"/></g>
        <path d="M16 101Q50 91.6 84 101V110H16Z" fill="url(#${u}sn)" stroke="${INK}" stroke-width="1.4"/>
        ${mir(tree(30.4, 100, 13, 3.9) + tree(37, 102.4, 9.6, 3.1) + tree(25.2, 98, 9, 2.8))}
        ${[[27, 0, 6.2], [36, 2.4, 7], [44, 4.6, 6.4], [53, 1.2, 7.4], [61, 3.6, 6.6], [70, 5.4, 7.2], [40, 5.8, 6.8], [66, .7, 6]].map(([x, d, t], i) => `<circle class="cb-snow" style="animation-delay:-${d}s;animation-duration:${t}s" cx="${x}" cy="${47 + (i % 3) * 2}" r="${f(.6 + (i % 3) * .22)}" fill="#fff"/>`).join('')}
      </g>
      ${ice}<g transform="translate(0 153) scale(1 -1)">${ice}</g>
      ${ring(u, 50, 76.5, 31.3, 3.6, u + 'au', '#fff8dc', '#6e4c12', INK)}
      ${Array.from({length:12}, (_, i) => i * 30).filter(a => a % 90 || a === 0 || a === 180).map(a => { const [x, y] = pol(50, 76.5, 31.3, a); return `<path d="${cbStar(x, y, 1.25, .62, 4, a)}" fill="#6e4c12"/>`; }).join('')}
      ${mount}<g transform="translate(0 153) scale(1 -1)">${mount}</g>
      ${[[50, 33, 0], [40.6, 38.6, 1.3], [59.4, 38.6, 2.4], [50, 121, 1.8]].map(([x, y, d]) => `<path class="cb-twk" ${delay(d)} d="${cbStar(x - 1.4, y, 2.1, .5, 4, 0)}" fill="#fff"/>`).join('')}
      ${frame(u, '#fff4c4', '#6e4c12', INK)}
      ${four(`<path d="M9.4 2.9L15 6.1V12.7L9.4 15.9L3.8 12.7V6.1Z" fill="url(#${u}au)" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><path d="M9.4 4.9L13.3 7.1V11.7L9.4 13.9L5.5 11.7V7.1Z" fill="#2b5c90" stroke="#6e4c12" stroke-width=".5"/><path d="M9.4 6.2V12.6M6.6 7.8L12.2 11M12.2 7.8L6.6 11" stroke="#e6f6ff" stroke-width=".85" stroke-linecap="round"/>`)}`; };

  /* ---------- Royal Crest: Wappen unter der Koenigskrone, davor ein aufgeschlagener Hermelinmantel mit Kordeln und Orden ---------- */
  CARD_BACKS.crest.svg = u => {
    const INK = '#14040a', SH = 'M30.5 61Q40 64.5 50 59.5Q60 64.5 69.5 61V84Q69.5 102 50 112Q30.5 102 30.5 84Z';
    const au = `fill="url(#${u}au)" stroke="${INK}" stroke-linejoin="round"`;
    /* Lilie als Relief: linke Haelfte hell, rechte dunkel */
    const half = 'M0 -19C-3.6 -14 -5.8 -9.6 -5.6 -5C-5.5 -1.4 -3.6 1.6 -2.6 5H0ZM-3.6 5C-3.8 -1.6 -6.6 -7 -11 -7.4C-15 -7.7 -17 -4 -15.4 -.8C-14.2 1.5 -11.4 1.6 -10.6 -.6C-9.4 1.4 -8 3 -7.6 5ZM0 8.6H-2.7C-3 12 -2 15.4 0 18.4ZM-3.7 8.6H-7.4C-8 10.8 -9.4 12.2 -11.6 12.6C-8.4 14.8 -4.4 13.2 -3.7 8.6Z';
    const lily = `<g transform="translate(50 84.6) scale(.92)"><g fill="${INK}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"><path d="${half}"/><path transform="scale(-1 1)" d="${half}"/><rect x="-9" y="5" width="18" height="3.6" rx="1"/></g><path d="${half}" fill="url(#${u}l1)"/><path transform="scale(-1 1)" d="${half}" fill="url(#${u}l2)"/><path d="M0 -19V5M0 8.6V18.4" stroke="#fff4c4" stroke-width=".5" opacity=".7"/><rect x="-9" y="5" width="18" height="3.6" rx="1" fill="url(#${u}au)"/><path d="M-8 5.9H8" stroke="#fffbe0" stroke-width=".5" opacity=".8"/><path d="M-3.9 -9C-4.4 -5.6 -3.6 -3 -2.8 -1M-14.2 -3.6C-13.8 -5.4 -12.4 -6 -10.8 -5.8" stroke="#fffbe0" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".75"/></g>`;
    const erm = [[33, 57.6], [40.6, 54.6], [30, 67], [28.6, 77], [27, 88], [25.6, 99], [33.4, 104.8], [26.6, 110], [35.6, 113.4], [43.4, 113.8]].map(([x, y]) => `<path d="M${x} ${y}C${x + 1} ${y + 1.8} ${x + 1.1} ${y + 3.2} ${x} ${y + 4.6}C${x - 1.1} ${y + 3.2} ${x - 1} ${y + 1.8} ${x} ${y}ZM${x - 1.1} ${y - .3}h.1M${x + 1} ${y - .3}h.1M${x} ${y - 1.5}h.1"/>`).join('');
    const mantle = `<path d="M50 44C39 44 28 47 19.6 55C16.4 67 19.6 78 17.6 90C16 101 13.4 111 15 124.5C20.5 121 24.6 126 30.6 123.4C37 121 42.4 127 50 123.6Z" fill="url(#${u}ve)" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/>
      <path d="M21 62C21.6 76 21.4 92 17.8 116M23.6 60C25 78 23.6 96 21.4 118" stroke="#5a0820" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".8"/><path d="M19.6 72C20.6 84 18.4 98 16.4 112" stroke="#ff7a8a" stroke-width=".6" fill="none" stroke-linecap="round" opacity=".5"/>
      <path d="M15 124.5C20.5 121 24.6 126 30.6 123.4C37 121 42.4 127 50 123.6V120.6C42.4 124 37 118 30.6 120.4C24.6 123 20.5 118 14.9 121.5Z" fill="url(#${u}au)" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M50 48.4C41 49 33.6 52.4 28 59.4C26 70 27 80 25 91C22.6 101 21.4 108 21.8 117.6C26 116 29 119 33 117.4C38.6 115.4 43.6 119.4 50 117.4Z" fill="url(#${u}er)" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M30.4 57C28.6 70 31 82 29.4 94C28.6 102 29.4 110 29.6 117" stroke="#9c92ac" stroke-width="1" fill="none" opacity=".55" stroke-linecap="round"/><g fill="#241628" stroke="#241628" stroke-width=".9" stroke-linecap="round">${erm}</g>`;
    const tassel = `<g transform="translate(-.9 0)"><g class="cbr-tas" style="transform-origin:21.5px 57px"><path d="M21.5 58V70" stroke="${INK}" stroke-width="2.6"/><path d="M21.5 58V70" stroke="#eebc4a" stroke-width="1.5" stroke-dasharray="1.5 .4"/><circle cx="21.5" cy="70.6" r="2" ${au} stroke-width="1"/><path d="M19.6 72.4H23.4L25 82.4Q21.5 84.4 18 82.4Z" ${au} stroke-width="1.1"/><path d="M20.4 74L19.8 82M21.5 74V82.8M22.6 74L23.2 82" stroke="#8a5a14" stroke-width=".55"/></g>
      <path d="M21.5 52.4C18.4 49.8 15.6 52 16.6 54.6C17.4 56.6 20 57 21.5 56.6C23 57 25.6 56.6 26.4 54.6C27.4 52 24.6 49.8 21.5 52.4Z" fill="none" stroke="${INK}" stroke-width="2.8"/><path d="M21.5 52.4C18.4 49.8 15.6 52 16.6 54.6C17.4 56.6 20 57 21.5 56.6C23 57 25.6 56.6 26.4 54.6C27.4 52 24.6 49.8 21.5 52.4Z" fill="none" stroke="#f0c050" stroke-width="1.4"/><circle cx="21.5" cy="56" r="2.6" ${au} stroke-width="1.1"/></g>`;
    let dam = ''; for(let r = 0; r < 9; r++) for(let c = 0; c < 6; c++){ const x = 5 + c * 18 + (r % 2 ? 9 : 0), y = 12 + r * 16; dam += `<path d="M${x} ${y - 16}L${x + 9} ${y}L${x} ${y + 16}L${x - 9} ${y}Z" fill="none"/><use href="#${u}dl" x="${x}" y="${y}"/>`; }
    const pearl = (x, y, r = 1.15) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8ea" stroke="${INK}" stroke-width=".7"/>`;
    const crown = `<path d="M35 42.6L35 39C31.4 33 33 27 38.6 25.6C43 24.6 47.4 25.6 50 28.4C52.6 25.6 57 24.6 61.4 25.6C67 27 68.6 33 65 39V42.6Z" fill="url(#${u}cp)" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><path d="M41 28C39.4 31 39.6 35 40.6 38M59 28C60.6 31 60.4 35 59.4 38" stroke="#5a0820" stroke-width="1" fill="none" opacity=".7"/>
      ${mir(`<path d="M35.4 40C30.8 33 32.6 25.4 39 24.4C44 23.6 48.4 25.4 50 28.6" fill="none" stroke="${INK}" stroke-width="4.4"/><path d="M35.4 40C30.8 33 32.6 25.4 39 24.4C44 23.6 48.4 25.4 50 28.6" fill="none" stroke="url(#${u}au)" stroke-width="2.6"/>${pearl(33.4, 33.4)}${pearl(33.7, 29.3)}${pearl(36.6, 25.7)}${pearl(41, 24.5)}${pearl(45.4, 25.3)}`)}
      <path d="M48.4 39V28.4H51.6V39Z" ${au} stroke-width="1.1"/>${pearl(50, 31.4)}
      ${mir(`<path d="M41.4 40C41.4 36.6 38.8 36.8 38.9 34.9C39 33.7 40.4 33.4 41 34.3C40.6 32.6 41.2 31.6 42 30.6C42.8 31.6 43.4 32.6 43 34.3C43.6 33.4 45 33.7 45.1 34.9C45.2 36.8 42.6 36.6 42.6 40Z" ${au} stroke-width="1"/>`)}
      <path d="M33.4 39.4Q50 44.4 66.6 39.4L65.4 47Q50 51.6 34.6 47Z" ${au} stroke-width="1.8"/><path d="M35 41.4Q50 45.8 65 41.4M35.6 45.4Q50 49.6 64.4 45.4" stroke="#8a5a14" stroke-width=".6" fill="none"/>
      <path d="M50 43L53 45.8L50 48.6L47 45.8Z" fill="url(#${u}ru)" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>${mir(`<ellipse cx="42.8" cy="45" rx="1.9" ry="1.5" fill="#3f7cf0" stroke="${INK}" stroke-width=".8"/>${pearl(38, 43.8, 1)}<path d="M41.8 44.6A1.2 1 0 0 1 42.8 44" stroke="#cfe0ff" stroke-width=".45" fill="none" stroke-linecap="round"/>`)}
      <circle cx="50" cy="24.4" r="3.5" ${au} stroke-width="1.3"/><path d="M46.6 24.4H53.4" stroke="#8a5a14" stroke-width=".7"/><path d="M49 21.4V18.8H46.8V16.8H49V14.6H51V16.8H53.2V18.8H51V21.4Z" ${au} stroke-width="1.1"/>`;
    const star = `<path d="M47 110H53V119H47Z" fill="#2c56b4" stroke="${INK}" stroke-width="1.1"/><path d="M50 110V119" stroke="#ffe08a" stroke-width="1"/><path d="${cbStar(50, 126.4, 9, 4.4, 8, -90)}" ${au} stroke-width="1.4"/><circle cx="50" cy="126.4" r="3.6" fill="url(#${u}ru)" stroke="${INK}" stroke-width="1"/><path d="M48 125.4A2.2 2.2 0 0 1 49.8 124.2" stroke="#ffc0c8" stroke-width=".6" fill="none" stroke-linecap="round"/>`;
    return `<defs>${cbBase(u, '#6a1230', '#22040e')}${vgDef(u, '#0c0206', .7)}${frDef(u, '#fff0b4', '#d8a640', '#8a5e18')}
      ${lin(u + 'au', [[0, '#fff2bc'], [.45, '#eebc4a'], [1, '#9a6614']])}${lin(u + 'l1', [[0, '#fff6cc'], [1, '#f0bc48']], 0, 0, 0, 1)}${lin(u + 'l2', [[0, '#dca03a'], [1, '#94600f']], 0, 0, 0, 1)}
      ${lin(u + 've', [[0, '#d42a48'], [.5, '#a01232'], [1, '#6a0820']], .3, 0, .5, 1)}${lin(u + 'er', [[0, '#ffffff'], [.6, '#ece6f2'], [1, '#c2b8d0']], .4, 0, .2, 1)}
      ${lin(u + 'sb', [[0, '#4a86ec'], [.55, '#2450b0'], [1, '#122a6e']], .1, 0, .8, 1)}${lin(u + 'cp', [[0, '#e03a56'], [1, '#7a0c28']], 0, 0, 0, 1)}
      ${radg(u + 'ru', [[0, '#ff8a94'], [.5, '#dc2440'], [1, '#7a0a1e']], .4, .35, .7)}${radg(u + 'gl', [[0, '#ffd88a', .55], [1, '#ffd88a', 0]])}
      ${lin(u + 'gs', [[0, '#fff', 0], [.5, '#fff', .34], [1, '#fff', 0]], 0, 0, 1, 0)}
      <g id="${u}dl"><path transform="scale(.27)" d="${half}"/><path transform="scale(-.27 .27)" d="${half}"/></g><clipPath id="${u}sc"><path d="M34 65.4Q42.5 67.4 50 63.8Q57.5 67.4 66 65.4V84Q66 99.6 50 108Q34 99.6 34 84Z"/></clipPath></defs>${cbBg(u)}
      <g clip-path="url(#${u}in)" fill="#e0a040" stroke="#e0a040" stroke-width=".4" opacity=".17">${dam}</g>${vig(u)}
      <circle class="cb-pulse" cx="50" cy="42" r="34" fill="url(#${u}gl)"/>
      ${mir(mantle)}<path d="M48.6 49.2H51.4V62H48.6Z" fill="#fff"/>${mir(tassel)}
      <path d="${SH}" fill="${INK}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="${SH}" fill="url(#${u}au)"/><path d="M31.4 62.2Q40.6 65.4 50 60.6Q59.4 65.4 68.6 62.2" fill="none" stroke="#fffbe0" stroke-width=".6" opacity=".8"/>
      <path d="M34 65.4Q42.5 67.4 50 63.8Q57.5 67.4 66 65.4V84Q66 99.6 50 108Q34 99.6 34 84Z" fill="url(#${u}sb)" stroke="#6e440c" stroke-width="1"/>
      <g clip-path="url(#${u}sc)"><path d="M50 60H70V110H50Z" fill="#081848" opacity=".3"/><g fill="none" stroke="#8ab4ff" stroke-width=".4" opacity=".28">${Array.from({length:12}, (_, i) => `<path d="M${-6 + i * 8} 60L${44 + i * 8} 110M${106 - i * 8} 60L${56 - i * 8} 110"/>`).join('')}</g></g>
      ${mir([[32.2, 70], [32.2, 80], [33.2, 90.4], [38.4, 99.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#8a5a14"/>`).join(''))}
      ${lily}<g clip-path="url(#${u}sc)"><path class="cbr-shine" d="M8 58H20L8 114H-4Z" fill="url(#${u}gs)"/></g>
      ${star}${crown}
      ${[[50, 45.2, 0, 3], [50, 15.6, 2.6, 2.8], [50, 125.6, 4.2, 2.8]].map(([x, y, d, r]) => `<path class="cbr-gl" ${delay(d)} d="${cbStar(x, y, r, r * .2, 4, 0)}" fill="#fff"/>`).join('')}
      ${frame(u, '#fff2bc', '#6e440c', INK)}
      ${four(`<path d="M9 4.6H22C18.4 5.6 16.4 7.4 16 10C15.8 11.4 16.6 12.4 18.4 12.6C16.4 14.4 14.4 16.4 12.6 18.4C12.4 16.6 11.4 15.8 10 16C7.4 16.4 5.6 18.4 4.6 22V9Q4.6 4.6 9 4.6Z" fill="url(#${u}au)" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="9.2" cy="9.2" r="2.4" fill="url(#${u}ru)" stroke="${INK}" stroke-width=".9"/><path d="M8 8.7A1.5 1.5 0 0 1 9.2 7.7" stroke="#ffc0c8" stroke-width=".5" fill="none" stroke-linecap="round"/>`)}`; };

  const st = document.createElement('style'); st.id = 'cardbackRevCss'; st.textContent = `
.cback .cbr-tree{transform-origin:50% 100%;animation:cbrTree 7s ease-in-out infinite alternate}
.cback .cbr-fall{opacity:0;animation:cbrFall 9s linear infinite}
.cback .cbr-g1,.cback .cbr-g2,.cback .cbr-sec,.cback .cbr-sun,.cback .cbr-tas{transform-box:view-box}
.cback .cbr-g1{animation:cbSpin 60s linear infinite}
.cback .cbr-g2{animation:cbSpinR 30s linear infinite}
.cback .cbr-sec{animation:cbSpin 60s steps(60) infinite}
.cback .cbr-sun{animation:cbSpin 90s linear infinite}
.cback .cbr-sand{opacity:0;animation:cbrSand 7s linear infinite}
.cback .cbr-aur{animation:cbrAur 7s ease-in-out infinite}
.cback .cbr-tas{animation:cbrTas 4.6s ease-in-out infinite alternate}
.cback .cbr-shine{animation:cbrShine 8s ease-in-out infinite}
.cback .cbr-gl{opacity:0;animation:cbrGl 6s ease-in-out infinite}
@keyframes cbrTree{from{transform:rotate(-1.3deg)}to{transform:rotate(1.3deg)}}
@keyframes cbrFall{0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}30%{transform:translate(4px,8px) rotate(50deg)}55%{transform:translate(-2px,17px) rotate(-20deg);opacity:1}72%,100%{transform:translate(2px,25px) rotate(40deg);opacity:0}}
@keyframes cbrSand{0%{transform:translate(-14px,2px);opacity:0}25%{opacity:.8}70%{opacity:.6}100%{transform:translate(22px,-4px);opacity:0}}
@keyframes cbrAur{0%,100%{opacity:.5}50%{opacity:1}}
@keyframes cbrTas{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes cbrShine{0%,55%{transform:translateX(0)}85%,100%{transform:translateX(74px)}}
@keyframes cbrGl{0%,70%,100%{opacity:0;transform:scale(.2)}80%{opacity:.9;transform:scale(1)}90%{opacity:0;transform:scale(.4)}}
@media (prefers-reduced-motion:reduce){.cback [class*="cbr-"]{animation:none}}
`; document.head.appendChild(st);
})();
