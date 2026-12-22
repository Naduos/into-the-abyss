
/* ===== 22.12.: Level-Rahmen neu gezeichnet, klare Steigerung (Nutzer): Ironbound < Verdigris < Ember-Sworn < Moon-Sworn < Abyss-Sworn < (Hellforged) < Voidborn < (Eternal Throne) =====
   Gleiche Masse und Helfer wie cosm_fr_art.js (direkt danach eingehaengt). Je Stufe mehr Formen und mehr Bewegung. */
const cfAt = (a, r, cls, inner, st) => { const [x, y] = czPol(50, 50, r, a); return cfG(x, y, a + 90, cls, inner, st); };   // oertlich: -y zeigt nach aussen
const cfArc = (r, a, b) => { const [x, y] = czPol(50, 50, r, a), [X, Y] = czPol(50, 50, r, b); return `M${czF(x)} ${czF(y)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${czF(X)} ${czF(Y)}`; };
const cfDel = d => `animation-delay:-${czF(d)}s`;
/* Metallkante: Aussenrand oben links hell / unten rechts dunkel, Innenrand umgekehrt = gewoelbter Ring */
const cfBevD = (u, hi, lo) => `<linearGradient id="${u}bo" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".42" stop-color="${hi}" stop-opacity=".15"/><stop offset=".6" stop-color="${lo}" stop-opacity=".2"/><stop offset="1" stop-color="${lo}"/></linearGradient><linearGradient id="${u}bi" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="${lo}"/><stop offset=".45" stop-color="${lo}" stop-opacity=".15"/><stop offset="1" stop-color="${hi}" stop-opacity=".75"/></linearGradient>`;
const cfBev = (u, ro, ri, w = 1.5) => cfRing(ro, `url(#${u}bo)`, w) + cfRing(ri, `url(#${u}bi)`, w);
/* 1 Ironbound: schlichter Eisenring mit vier verschraubten Schellen, nur ein seltener matter Schimmer */
function cfIron(u, n){
  const clamp = a => cfAt(a, 39.5, '', czP('M-6 -6.4L-4.6 -7.6H4.6L6 -6.4L5 5.8H-5Z', '#737d8b', 1.6) + '<path d="M-5.2 -6L-4.3 -6.8H4.3L5.2 -6L5 -3.6H-5Z" fill="#d6dee8" opacity=".55"/><path d="M-4.6 3.4H4.6L4.4 5.1H-4.4Z" fill="#20252c" opacity=".55"/>' + czC(-2.4, .4, 1.15, '#c8d0da', .8) + czC(2.4, .4, 1.15, '#c8d0da', .8));
  let dent = ''; for(const a of [12, 74, 104, 160, 200, 254, 282, 340]) dent += czL(cfArc(39.5 + (a % 3) - 1, a, a + 7), '#2c313a', .8, .5);
  return {defs:cfBevD(u, '#f4f7fa', '#14171c'), back:'', ring:cfRing(39.5, CZ_O, 11.4) + cfRing(39.5, `url(#${u}rg)`, 7.8) + cfBev(u, 42.5, 36.5, 1.7) + cfRing(39.5, '#20252c', .8, 'opacity=".55"') + cfRing(40.2, '#dfe6ee', .5, 'opacity=".35"') + dent + `<path class="cf-gl" d="${cfArc(40.6, 196, 238)}" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>`,
    front:[45, 135, 225, 315].map(clamp).join('')};
}
/* 2 Verdigris: gedrehtes Kupferseil mit Gruenspan und Ranke, Blaetter wiegen sich */
function cfCopper(u, n){
  let tw = ''; for(let a = 0; a < 360; a += 10){ const [x, y] = czPol(50, 50, 36, a), [X, Y] = czPol(50, 50, 43, a + 8); tw += `M${czF(x)} ${czF(y)}Q${czPol(50, 50, 39.2, a + 7).map(czF).join(' ')} ${czF(X)} ${czF(Y)}`; }
  let pat = ''; [[30, 9, 42.2, 3.4], [40, 5, 37, 2.2], [104, 11, 37.2, 3], [113, 6, 42.4, 2.4], [150, 6, 42, 2.6], [196, 9, 42.2, 3.2], [207, 5, 37.2, 2.4], [318, 10, 37, 3], [328, 5, 42.4, 2.2], [350, 5, 40, 2]].forEach(([a, l, r, w], q) => { let d = ''; for(let k = 0; k <= 5; k++){ const [x, y] = czPol(50, 50, r + (r > 40 ? -1 : 1) * [.1, .5, .3, .7, .4, .1][(k + q) % 6] * w * .5, a - l + 2 * l * k / 5); d += (k ? 'L' : 'M') + czF(x) + ' ' + czF(y); }
    pat += `<path d="${d}" fill="none" stroke="#2f8a76" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/><path d="${d}" fill="none" stroke="#84dcc2" stroke-width="${czF(w * .36)}" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/>`; });
  const vine = (a, b, m) => { let d = ''; const N = 32; for(let k = 0; k <= N; k++){ const t = k / N, [x, y] = czPol(50, 50, 39.8 + Math.sin(t * Math.PI * m) * 5, a + (b - a) * t); d += (k ? 'L' : 'M') + czF(x) + ' ' + czF(y); } return `<path d="${d}" fill="none" stroke="${CZ_O}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#2f8a6e" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#8ae0c0" stroke-width=".5" stroke-linecap="round" opacity=".7"/>`; };
  const L = (a, rot, k, d) => { const [x, y] = czPol(50, 50, 43, a); return cfG(x, y, a + 90 + rot, 'cf-leaf', `<g transform="scale(${k})">` + czP('M0 1C-4.6 -2.6 -4.4 -8.4 0 -12.6C4.4 -8.4 4.6 -2.6 0 1Z', '#46b494', 1.5) + '<path d="M0 1C4.6 -2.6 4.4 -8.4 0 -12.6Z" fill="#1e6a5a" opacity=".45"/>' + czL('M0 0V-9.6', '#1a5648', .8, .8) + '</g>', cfDel(d)); };
  return {defs:cfBevD(u, '#ffe6d0', '#2c0e04'), back:L(-122, -30, .95, .4) + L(-58, 30, .95, 1.7) + L(-103, -16, 1.12, 2.3) + L(-77, 16, 1.12, 3) + L(-90, 0, 1.3, 1) + L(164, -34, .9, .2) + L(146, 14, 1, 2.1) + L(126, -20, .8, 3.3) + L(16, 34, .9, 1.3) + L(34, -14, 1, 2.8) + L(54, 20, .8, .9),
    ring:cfRing(39.5, CZ_O, 11.8) + cfRing(39.5, `url(#${u}rg)`, 8) + `<path d="${tw}" fill="none" stroke="#5a2410" stroke-width="1.1" opacity=".75"/>` + cfBev(u, 42.8, 36.2, 1.5) + pat + vine(114, 176, 2) + vine(66, 4, 2),
    front:cfG(50, 8.2, 0, '', [[-4.2, .4, 2.7], [4.2, .4, 2.7], [0, 2.2, 3.2]].map(([x, y, r]) => czC(x, y, r, '#e2643a', 1.4) + `<circle cx="${x - r * .3}" cy="${czF(y - r * .35)}" r="${czF(r * .28)}" fill="#ffe0c8" opacity=".8"/>`).join(''))};
}
/* 3 Ember-Sworn: Bronzering mit Glutrissen, Dornen, Feuerschale oben, einzelne Funken */
function cfEmber(u, n){
  const sp = a => cfAt(a, 43, '', czP('M-7 4Q-3.4 -2 -1.6 -14.4Q4.6 -4 7 4Z', '#cf8244', 1.7) + '<path d="M-1.6 -14.4Q4.6 -4 7 4H1Q1.4 -6 -1.6 -14.4Z" fill="#4a1e08" opacity=".55"/>');
  let ck = ''; [[8, 24], [40, 26], [116, 24], [148, 24], [186, 18], [336, 18]].forEach(([a, l], i) => { const p = []; for(let k = 0; k < 5; k++) p.push(czPol(50, 50, 39.5 + [-1.8, 1.6, -1, 2, -.8][(k + i) % 5], a + l * k / 4)); const d = 'M' + p.map(q => q.map(czF).join(' ')).join('L'); ck += `<g class="cf-lava" style="${cfDel(i * .6)}">${czL(d, '#d8480c', 2.4)}${czL(d, '#ffc060', .9)}</g>`; });
  const fl = (x, h, f, o, d) => cfG(x, 6, 0, 'cf-fl', `<path d="M-5.6 2C-7.4 ${czF(-h * .36)} -2 ${czF(-h * .5)} -.6 ${czF(-h)}C3.6 ${czF(-h * .66)} 7.2 ${czF(-h * .4)} 5.6 2Z" fill="${f}"${o ? ` stroke="${CZ_O}" stroke-width="1.7" stroke-linejoin="round"` : ''}/>`, cfDel(d));
  return {defs:cfHalo(u + 'mb', '#ff7a1a') + cfBevD(u, '#ffeccc', '#2a0e02'), back:`<g opacity=".55">${cfG(50, 50, 0, 'cf-halo', `<circle r="55" fill="url(#${u}mb)"/>`)}</g>` + [4, 40, 140, 176, 216, 324].map(sp).join(''),
    ring:cfRing(39.5, CZ_O, 13) + cfRing(39.5, `url(#${u}rg)`, 8.6) + cfRing(39.5, '#4a1c08', 4.6, 'opacity=".55"') + cfBev(u, 42.9, 36.1, 1.6) + ck,
    front:fl(45.4, 9.6, '#d8380c', 1, .5) + fl(54.6, 9, '#d8380c', 1, 1.2) + fl(50, 16, '#ff7a1a', 1, 0) + `<g transform="translate(50 6) scale(.55) translate(-50 -6)">${fl(50, 15, '#ffe08a', 0, .3)}</g>` + czP('M40.6 5.4H59.4Q58.4 13.6 50 14.2Q41.6 13.6 40.6 5.4Z', '#a85c28', 1.7) + czL('M43 7.8H57', '#ffd09a', 1, .7)
      + (n ? '' : czP('M50 85L55.4 91.6L50 98.2L44.6 91.6Z', '#ff8a2a', 1.7) + '<path d="M50 85L55.4 91.6H50Z" fill="#ffe0a0" opacity=".55"/>')
      + [[38, 4, 0], [63, 2, 1.4], [96, 62, 2.4], [5, 58, 3.2]].map(([x, y, d]) => cfG(x, y, 0, 'cf-em', '<circle r="1.1" fill="#ffb050"/>', cfDel(d))).join('')};
}
/* 4 Moon-Sworn: Silberring mit nachtblauem Einsatz und Mondphasen, grosse Sichel, Kristallspitzen, funkelnde Sterne */
function cfMoon(u, n){
  let ph = ''; for(let i = 0; i < 12; i++){ const a = -90 + i * 30, k = i > 6 ? 12 - i : i; if(i === 0 || i === 6) continue; const [x, y] = czPol(50, 50, 39.5, a), r = 2.5, s = i < 6 ? 1 : -1, rx = r * Math.abs(1 - k / 3), sw = k > 3 ? 1 : 0;
    ph += `<g transform="translate(${czF(x)} ${czF(y)}) scale(${s} 1)"><circle r="${r}" fill="#0a0e28" stroke="#7a90d8" stroke-width=".5"/><path d="M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${czF(Math.max(.05, rx))} ${r} 0 0 ${sw} 0 ${-r}Z" fill="#f4f8ff"/></g>`; }
  const cr = (a, h, w) => cfAt(a, 43, '', czP(`M${-w} 3L${-w * .8} ${-h * .5}L0 ${-h}L${w * .8} ${-h * .5}L${w} 3Z`, '#b8cdf0', 1.5) + `<path d="M0 ${-h}L${w * .8} ${-h * .5}L${w} 3H0Z" fill="#5a72b0" opacity=".6"/>`);
  const st = [[14, 14, 3.2, 0], [86, 12, 3, 1.2], [-2, 34, 2.4, 2.1], [102, 34, 2.6, .6], [12, 90, 2.4, 2.8], [90, 88, 2.8, 1.7]];
  return {defs:cfHalo(u + 'mh', '#8ac0ff') + cfBevD(u, '#ffffff', '#1a2140'), back:cfG(50, 50, 0, 'cf-halo', `<circle r="58" fill="url(#${u}mh)"/>`) + [[0, 15, 4.4], [-17, 10, 3.6], [17, 10, 3.6], [180, 15, 4.4], [163, 10, 3.6], [197, 10, 3.6], [58, 8, 3.4], [122, 8, 3.4]].map(q => cr(...q)).join(''),
    ring:cfRing(39.5, CZ_O, 13.6) + cfRing(39.5, `url(#${u}rg)`, 10) + cfBev(u, 43.6, 35.4, 1.3) + cfRing(39.5, CZ_O, 6.8) + cfRing(39.5, '#1c2a68', 5.6) + cfRing(41.4, '#0c1436', 1.4, 'opacity=".6"') + ph + `<g class="cz-sheen"><circle cx="50" cy="50" r="43.3" fill="none"/>${cfRing(43.3, '#fff', 1.5, 'stroke-dasharray="20 300" stroke-linecap="round" opacity=".7"')}</g>`,
    front:cfG(50, 5, 0, 'cf-rock', czP('M-5.4 -10.4A12 12 0 1 0 11.6 2.2A9.8 9.8 0 0 1 -5.4 -10.4Z', '#eef4ff', 1.9) + '<path d="M-9.4 6.4A12 12 0 0 0 11.6 2.2A11.6 11.6 0 0 1 -9.4 6.4Z" fill="#8aa0d0" opacity=".65"/>') + cfG(54.4, 0, 0, 'cf-tw2', `<path d="${czStar(0, 0, 4.4, 1.3, 4)}" fill="#bfe0ff" stroke="${CZ_O}" stroke-width="1.1" stroke-linejoin="round"/>`)
      + (n ? '' : czP('M50 84L55.8 91.6L50 99.2L44.2 91.6Z', '#9ad0ff', 1.7) + '<path d="M50 84L55.8 91.6H50Z" fill="#fff" opacity=".5"/>')
      + st.map(([x, y, r, d]) => cfG(x, y, 0, 'cf-tw', `<path d="${czStar(0, 0, r, r * .2, 4)}" fill="#e4f0ff"/>`, cfDel(d))).join('')};
}
/* 5 Abyss-Sworn: ruhiger Goldring mit schmalem Abgrund-Band, kleine Krone, ein Edelstein (Nutzer 22.12.: cleaner, weniger auffaellig) */
function cfAbyss(u, n){
  const pin = a => cfAt(a, 39.5, '', czP('M0 -3.4L2.3 0L0 3.4L-2.3 0Z', '#f4c440', 1.1) + '<path d="M0 -3.4L2.3 0L0 3.4Z" fill="#8a5410" opacity=".5"/>');
  return {defs:cfHalo(u + 'ah', '#9a4aff') + cfBevD(u, '#fffbe0', '#4a2a04') + `<linearGradient id="${u}ab" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a3ad0"/><stop offset=".5" stop-color="#34106a"/><stop offset="1" stop-color="#6a2ac0"/></linearGradient>`,
    back:`<g opacity=".7">${cfG(50, 50, 0, 'cf-halo', `<circle r="56" fill="url(#${u}ah)"/>`)}</g>`,
    ring:cfRing(39.5, CZ_O, 13.6) + cfRing(39.5, `url(#${u}rg)`, 10) + cfBev(u, 43.6, 35.4, 1.3) + cfRing(39.5, CZ_O, 5) + `<g class="cf-swirl" style="transform-origin:50px 50px">${cfRing(39.5, `url(#${u}ab)`, 3.8)}</g>`
      + `<g class="cz-sheen cz-sheen-g"><circle cx="50" cy="50" r="43.2" fill="none"/>${cfRing(43.2, '#fff6c8', 1.7, 'stroke-dasharray="24 300" stroke-linecap="round" opacity=".7"')}</g>` + [0, 45, 135, 180, 225, 315].map(pin).join(''),
    front:cfG(50, 9.4, 0, '', czP('M-13 1.8L-15.4 -9L-7.8 -3.8L0 -13.6L7.8 -3.8L15.4 -9L13 1.8Q0 -2.2 -13 1.8Z', '#f4c440', 1.8) + '<path d="M0 -13.6L7.8 -3.8L15.4 -9L13 1.8Q6 -.2 0 -.2Z" fill="#a8700c" opacity=".4"/>' + czC(0, -4.8, 2.4, '#a050ff', 1.2) + '<circle class="cz-gem" cx="0" cy="-4.8" r="1.2" fill="#f0e0ff"/>')
      + (n ? '' : czP('M50 83.6L56.4 91.6L50 99.6L43.6 91.6Z', '#f4c440', 1.7) + czP('M50 87.2L53.6 91.6L50 96L46.4 91.6Z', '#a050ff', 1) + '<path d="M50 87.2L53.6 91.6H50Z" fill="#f0e0ff" opacity=".6"/>')};
}
/* 7 Voidborn: schillernder Prisma-Ring mit Stern und Kristallschwingen (altes Konzept, Nutzer 22.12.), feiner Lichtring mit ziehenden Funken */
function cfVoid(u, n){
  const F = (a, h, w, d, s) => { const [x, y] = czPol(50, 50, 42.4, a), g = s > 0 ? 'wb' : 'wp';
    return cfG(x, y, a + 90 - s * 34, 'cf-wing', `<g transform="scale(${s} 1)">` + czP(`M${-w} 5C${czF(-w * 1.25)} ${czF(-h * .35)} ${czF(-w * .6)} ${czF(-h * .78)} ${czF(-w * .1)} ${-h}C${czF(w * 1.1)} ${czF(-h * .66)} ${czF(w * 1.35)} ${czF(-h * .3)} ${w} 5Z`, `url(#${u}${g})`, 1.7)
      + `<path d="M${czF(-w * .1)} ${-h}C${czF(w * 1.1)} ${czF(-h * .66)} ${czF(w * 1.35)} ${czF(-h * .3)} ${w} 5H${czF(w * .1)}Q${czF(w * .3)} ${czF(-h * .5)} ${czF(-w * .1)} ${-h}Z" fill="#2a1a6a" opacity=".32"/>` + '</g>', cfDel(d)); };
  const W = [[24, 11, 3.6, .9], [11, 15, 4.2, .6], [-3, 20, 4.8, .3], [-19, 26, 5.4, 0]];
  let com = ''; [[0, '#ffffff'], [120, '#ffc0ec'], [240, '#b8ecff']].forEach(([a, c]) => { for(let q = 0; q < 8; q++) com += `<path d="${cfArc(48.6, a + q * 5, a + q * 5 + 5.4)}" fill="none" stroke="${c}" stroke-width="${czF(.4 + q * .18)}" opacity="${czF(.06 + q * .11)}"/>`; const [x, y] = czPol(50, 50, 48.6, a + 41); com += `<circle cx="${czF(x)}" cy="${czF(y)}" r="1.5" fill="${c}"/>`; });
  const wg = (id, c1, c2, c3) => `<linearGradient id="${u}${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c1}"/><stop offset=".55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient>`;
  return {defs:cfHalo(u + 'vh', '#c08aff') + `<radialGradient id="${u}vs"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#d8a8ff" stop-opacity="0"/></radialGradient>` + cfBevD(u, '#ffffff', '#3a1a7a') + wg('wb', '#7a5ae8', '#6ac4ff', '#e4faff') + wg('wp', '#7a5ae8', '#ff8ae0', '#ffe8fa'),
    back:cfG(50, 50, 0, 'cf-halo', `<circle r="60" fill="url(#${u}vh)"/>`) + cfRing(48.6, '#d8b8ff', .7, 'opacity=".5"') + `<g class="cf-swirl2" style="transform-origin:50px 50px"><circle cx="50" cy="50" r="51" fill="none"/>${com}</g>` + W.map(([a, h, w, d]) => F(a, h, w, d, 1) + F(180 - a, h, w, d, -1)).join(''),
    ring:cfRing(39.5, CZ_O, 13.6) + `<g class="cz-spin">${cfRing(39.5, `url(#${u}rg)`, 9.8)}</g>` + cfBev(u, 43.4, 35.7, 1.5) + cfRing(39.5, '#fff', 1, 'opacity=".28"')
      + `<g class="cz-sheen"><circle cx="50" cy="50" r="39.5" fill="none"/>${cfRing(39.5, '#fff', 6, 'stroke-dasharray="22 300" stroke-linecap="round" opacity=".28"')}${cfRing(39.5, '#fff', 2, 'stroke-dasharray="13 300" stroke-dashoffset="-4.5" stroke-linecap="round" opacity=".75"')}</g>`,
    front:cfG(50, 4, 0, '', `<g transform="scale(.86)"><g class="cf-sglow"><circle r="13" fill="url(#${u}vs)"/></g>` + czP(czStar(0, 0, 15.4, 4.6, 4), '#fff2c8', 1.9) + '<path d="M0 -16L3.25 -3.25L0 0ZM16 0L3.25 3.25L0 0ZM0 16L-3.25 3.25L0 0ZM-16 0L-3.25 -3.25L0 0Z" fill="#c88ae8" opacity=".5"/>' + czC(0, 0, 3.3, '#a86aff', 1.2) + `<path class="cf-tw2" d="${czStar(0, 0, 3.4, .8, 4)}" fill="#fff"/></g>`)
      + (n ? '' : czP('M50 82.6L57.2 91.6L50 100.6L42.8 91.6Z', '#8ad8ff', 1.8) + '<path d="M50 82.6L57.2 91.6H50Z" fill="#f0fbff" opacity=".8"/><path d="M50 100.6L57.2 91.6H50Z" fill="#5a4ad8" opacity=".55"/>')
      + [[-6, 74, 0, '#ffc0ec'], [106, 74, 1.4, '#b8ecff'], [14, 94, 2.4, '#e8d8ff'], [86, 95, .8, '#e8d8ff']].map(([x, y, d, c]) => cfG(x, y, 0, 'cf-em', `<path d="${czStar(0, 0, 2.7, .6, 4)}" fill="${c}"/>`, cfDel(d))).join('')};
}
Object.assign(CF_DRAW, {iron:cfIron, copper:cfCopper, bronze:cfEmber, silver:cfMoon, gold:cfAbyss, prism:cfVoid});
{ const st = document.createElement('style'); st.textContent = `
.cf-gl{animation:cfGl 7s ease-in-out infinite}.cf-leaf{animation:cfLeaf 5s ease-in-out infinite}.cf-rock{animation:cfLeaf 7s ease-in-out infinite}
.cf-wing{animation:cfWing 4.2s ease-in-out infinite}.cf-sglow{animation:cfSglow 3.2s ease-in-out infinite}
.cf-swirl{animation:cfTurn 30s linear infinite}.cf-swirl2{animation:cfTurn 13s linear infinite}
@keyframes cfGl{0%,60%,100%{opacity:.12}80%{opacity:.5}}
@keyframes cfLeaf{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}}
@keyframes cfWing{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(3.5deg) scaleY(1.05)}}
@keyframes cfSglow{0%,100%{opacity:.35;transform:scale(.85)}50%{opacity:.8;transform:scale(1.2)}}
@media (prefers-reduced-motion:reduce){[class^="cf-"]{animation:none!important}}
`; document.head.appendChild(st); }
