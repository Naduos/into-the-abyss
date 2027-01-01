/* Versteckte Klassen-Erfolge, Motive Teil b (Aufbau: ach_hid_art.js) */
{
const K = '#1a1420', R = v => Math.round(v * 100) / 100, D = Math.PI / 180;
let sp = '', n = 0;
/* Form mit Schatten (schwarz, halb durchsichtig) unten rechts und zartem Licht oben links, beides innerhalb der Form; Umriss zuletzt */
const S = (d, f, o = {}) => { const id = `ah_${sp}_${++n}`, w = o.w || 1.6, m = o.m || 1.3;
  return `<defs><path id="${id}" d="${d}"/><path id="${id}i" d="M-90-90H99V99H-90Z${d}" fill-rule="evenodd"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${f}"/><g clip-path="url(#${id}c)">${o.in || ''}<use href="#${id}i" x="${-m}" y="${R(-m * 1.15)}" opacity="${o.sh || .3}"/>${o.li === 0 ? '' : `<use href="#${id}i" x="${R(w * .5 + .45)}" y="${R(w * .5 + .5)}" fill="#fff" opacity="${o.li || .22}"/>`}</g><use href="#${id}" fill="none" stroke="${K}" stroke-width="${w}"/>`; };
const L = (d, c, w, o) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${o ? ` opacity="${o}"` : ''}/>`;
const LL = (d, c, w, k = 1.3) => L(d, K, w + k * 2) + L(d, c, w);
const P = (d, f, o) => `<path d="${d}" fill="${f}"${o ? ` opacity="${o}"` : ''}/>`;
const T = (x, y, r, s, b) => `<g transform="translate(${R(x)} ${R(y)})${r ? ` rotate(${R(r)})` : ''}${s && s !== 1 ? ` scale(${s})` : ''}">${b}</g>`;
const C = (x, y, r, f, w = 1.2) => `<circle cx="${R(x)}" cy="${R(y)}" r="${r}" fill="${f}"${w ? ` stroke="${K}" stroke-width="${w}"` : ''}/>`;
const GR = (id, a) => `<radialGradient id="ah_${sp}_${id}">${a.map(([o, c, q]) => `<stop offset="${o}" stop-color="${c}"${q != null ? ` stop-opacity="${q}"` : ''}/>`).join('')}</radialGradient>`;
const LG = (id, a) => `<linearGradient id="ah_${sp}_${id}" x1="0" y1="0" x2=".6" y2="1">${a.map((c, i) => `<stop offset="${R(i / (a.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const U = id => `url(#ah_${sp}_${id})`;
const star = (x, y, r, c = '#fff') => P(`M${x} ${y - r}Q${x + r * .15} ${y - r * .15} ${x + r} ${y}Q${x + r * .15} ${y + r * .15} ${x} ${y + r}Q${x - r * .15} ${y + r * .15} ${x - r} ${y}Q${x - r * .15} ${y - r * .15} ${x} ${y - r}Z`, c);
const add = (k, bg, f) => { sp = k; n = 0; CLS_HID_ART[k] = {bg, s:`<g stroke-linecap="round" stroke-linejoin="round">${f()}</g>`}; };
/* Ommathras Auge (Breite ca. 26): violette Haut, gezackte Goldbraue, rote Adern, glutorange Iris mit Schlitz */
const omma = (k = 1) => GR('ir', [[0, '#ffe27a'], [.45, '#ff9a2a'], [1, '#b8300c']])
  + S('M-14 0Q-11-10 0-10.6Q11-10 14 0Q10 9 0 9.4Q-10 9-14 0Z', '#6a42b4', {sh:.34})
  + S('M-11.4-.4Q-5-7 0-7Q5-7 11.4-.4Q5 6 0 6Q-5 6-11.4-.4Z', '#5a1228', {li:0, w:1.3}) + L('M-10-.4L-7.6-1.6L-6-.8M-8 .8L-5.8 1.4M10-.4L7.6-1.6L6-.8M8 .8L5.8 1.4', '#ff4a5a', .7)
  + C(0, -.5, 5.3, U('ir'), 1.1) + L('M-4-.5H-2.6M4-.5H2.6M-2.9-3.3L-2-2.5M2.9-3.3L2-2.5M-2.9 2.3L-2 1.5M2.9 2.3L2 1.5', '#7a1c08', .6) + P('M0-5.1Q1.7-.5 0 4.1Q-1.7-.5 0-5.1Z', '#12040c') + P('M-3.4-3.2Q-2.6-4.4-1.6-4.2Q-2-3-3-2.4Z', '#fff', .7)
  + S('M-14.6-2.4L-15-7.4L-10.8-6.4L-9.4-10.4L-5.6-8.2L-2.6-12L0-9.4L2.6-12L5.6-8.2L9.4-10.4L10.8-6.4L15-7.4L14.6-2.4Q7.6-7.6 1.6-6.4L0-4.2L-1.6-6.4Q-7.6-7.6-14.6-2.4Z', '#c8a064', {w:1.3, m:.9, sh:.36});
/* Faust von vorn (Handruecken unten, Finger oben), mit Bandage */
const fist = () => { const fg = (x, y, h) => `M${x} ${y + 2.6}Q${x} ${y} ${x + 2.7} ${y}Q${x + 5.4} ${y} ${x + 5.4} ${y + 2.6}V${y + h}Q${x + 5.4} ${y + h + 2.2} ${x + 2.7} ${y + h + 2.2}Q${x} ${y + h + 2.2} ${x} ${y + h}Z`, sk = U('sk'), wr = U('wr');
  return LG('sk', ['#ffd9b4', '#eeac80', '#c27a5c']) + LG('wr', ['#fffaf0', '#eee4dc', '#b8a8b4'])
  + S('M-7.4 9L-8 27H9L8.4 9Z', wr, {in:L('M-9 15.4L10 11.6M-9 20.4L10 16.6M-9 25.4L10 21.6', '#8a7888', .9)})
  + S('M-11.2-3V4.6Q-10.6 11.4-5.6 13H6.4Q11.6 11.6 11.6 4.6V-3Z', wr, {in:L('M-12 7.4Q0 11.4 12 5.4M-10 11.6Q0 14.6 11 10.4', '#8a7888', .9)})
  + S(fg(-11.2, -9.4, 10), sk, {m:1}) + S(fg(-5.7, -11.4, 12), sk, {m:1}) + S(fg(-.2, -11.2, 12), sk, {m:1}) + S(fg(5.9, -9.2, 11.4), sk, {m:1})
  + S('M-12 4.2Q-12.8-.4-8.2-.8L3-.6Q7-.2 6.6 2.6Q6.2 5.2 2.6 5.2L-4.6 6Q-11 8.2-12 4.2Z', sk, {m:1.1, in:P('M-13-2H-5.4L-6.2 9H-14Z', '#eee4dc') + L('M-5.4-2L-6.2 9', '#8a7888', .9)}); };

/* === Plaguedoctor: eine Giftwolke, genau fuenf Totenkoepfe === */
add('deathbringer', ['#33256e', '#0f0a26'], () => {
  const skull = (x, y, s, r) => T(x, y, r, s, S('M-5.4-1Q-5.6-6.6 0-6.6Q5.6-6.6 5.4-1Q5.3 1.7 3.5 2.6L3.2 5.4H-3.2L-3.5 2.6Q-5.3 1.7-5.4-1Z', '#f6ffd8', {w:1.5, m:1.1, sh:.26}) + C(-2.3, -.8, 1.65, '#16280a', 0) + C(2.3, -.8, 1.65, '#16280a', 0) + P('M0 .7L1 2.4H-1Z', '#16280a') + L('M-1.1 3.9V5M1.1 3.9V5', '#16280a', .8));
  return GR('gl', [[0, '#9aff3a', .5], [1, '#9aff3a', 0]]) + LG('cl', ['#9be63c', '#4fae28', '#1f6a24']) + LG('bk', ['#3f8c2c', '#1c5424']) + LG('lq', ['#d8ff5a', '#6fd028', '#2c8a24'])
  + C(32, 27, 24, U('gl'), 0) + '<g transform="translate(2.2 .6) scale(.93)">'
  + S('M10 32Q5 27 10 22Q10 15 17 15Q20 8 27 10Q33 5 39 10Q46 9 48 16Q55 17 54 24Q58 30 52 34Z', U('bk'), {li:0})
  + S('M29 45Q30 40 26 38Q17 41 14 35Q8 33 11 27Q11 21 18 21.6Q21 14 28 16.6Q33 11 39 16Q46 15 47 21.6Q54 22 53 28Q55 34 49 35.6Q46 41 38 38Q34 40 35 45Z', U('cl'), {m:1.8, in:L('M15 33Q19 37 24 34.6M40 35.6Q45 37 48 32.6', '#1f6a24', 1.2)})
  + skull(22.6, 17.4, .74, -12) + skull(41.4, 17.4, .74, 12) + skull(16.2, 29.4, .84, -8) + skull(47.8, 29.4, .84, 8) + skull(32, 27.6, 1.22)
  + S('M28.6 40.6H35.4V45Q41 47.4 40.6 52.4Q39.6 58 32 58Q24.4 58 23.4 52.4Q23 47.4 28.6 45Z', '#bfe6f2', {in:P('M20 50Q26 47.6 32 50Q38 52 44 49.4V60H20Z', U('lq')) + C(29, 53.2, 1.1, '#efffb0', 0) + C(34.6, 54, .8, '#efffb0', 0), li:.4}) + S('M27.4 39.4H36.6V42.2H27.4Z', '#e8f6fa', {w:1.3, m:.7})
  + S('M44.6 44.2L48.6 42.4L50.4 46.6L46.2 48.2Z', '#c88a4c', {w:1.3, m:.8}) + C(17, 45, 2.1, '#8fe03a', 1.2) + C(20.6, 50, 1.2, '#8fe03a', 1) + '</g>';
});

/* === Deadeye: aus der Deckung (Schild mit steckenden Feindpfeilen) der gewaltige Rueckschuss ins Visier === */
add('deadeye', ['#9a5a26', '#26120e'], () => {
  const stuck = (x, y, r) => T(x, y, r, 1, LL('M0 0H8', '#d8b8c8', 1.3, 1.1) + S('M6.4 0L8.8-3H12.8L10.8 0L12.8 3H8.8Z', '#c058f4', {w:1.2, m:.6}));
  return GR('gl', [[0, '#fff2b0', .95], [.4, '#ffb83a', .6], [1, '#ffb83a', 0]]) + LG('sh', ['#7ac0ff', '#3a74d8', '#1c3684']) + LG('st', ['#fffbe6', '#ffd24a', '#d8801a'])
  + C(34, 29, 21, U('gl'), 0)
  + `<circle cx="41" cy="23" r="10.4" fill="#3a0a14" fill-opacity=".55" stroke="${K}" stroke-width="4.8"/><circle cx="41" cy="23" r="10.4" fill="none" stroke="#ff3434" stroke-width="2.3"/>` + LL('M41 11V16.4M41 33.6V36.4M27.6 23H30.4M47.6 23H53', '#ff3434', 2, 1.2)
  + T(20.5, 41, -41.3, 1, P('M6-9.6L24-4L6-5.6ZM6 9.6L24 4L6 5.6Z', '#fff6c8', .95) + LL('M4 0H25', '#b06428', 4.2, 1.7) + L('M4-1.2H25', '#f8c47a', 1.3) + S('M36 0L19.4-7.2L23 0L19.4 7.2Z', U('st'), {w:1.9, m:1, in:P('M14 0H37V9H14Z', '#8a3a10', .38)}))
  + T(21.6, 39.8, 0, .84, S('M0-15Q6-11.2 13-11.6Q14.2 5.4 0 15.4Q-14.2 5.4-13-11.6Q-6-11.2 0-15Z', '#e4ecf6', {w:2.3, m:1.5}) + S('M0-10.8Q5-8.2 9.6-8.2Q9.8 3.8 0 11Q-9.8 3.8-9.6-8.2Q-5-8.2 0-10.8Z', U('sh'), {w:1.4, m:1.1, in:P('M0-20V16H18V-20Z', '#0c1c50', .28)}))
  + stuck(25, 39, 12) + stuck(20.6, 45, 20);
});

/* === Stormweaver: ein Koecher, zwoelf blitzende Spark Arrows im Faecher === */
add('stormweaver', ['#3a6ae0', '#0a1046'], () => {
  const arrow = ([g, r]) => { const n = Math.min(14, r - 7), b = [[-.7, .36], [1.5, .36], [.9, .56], [2.3, .54], [-.5, .98], [-.1, .7], [-1.8, .72]].map(([x, v], i) => `${i ? 'L' : 'M'}${x} ${R(v * n - r)}`).join('') + 'Z', q = v => R(v * n - r), f = `M0 ${q(.8)}L3.1 ${q(.9)}V${q(1.12)}L0 ${q(1)}L-3.1 ${q(1.12)}V${q(.9)}Z`, o = (d, c) => `<path d="${d}" fill="${c}" stroke="${K}" stroke-width="1.3"/>`;
    return T(32, 54.4, g, 1, o(f, '#62e4ff') + L(b, K, 2.4) + P(b, '#ffd81e') + o(`M0 ${-r}L4 ${R(7.4 - r)}L0 ${R(5.6 - r)}L-4 ${R(7.4 - r)}Z`, '#ffe96a') + P(`M0 ${R(1.6 - r)}V${R(5.2 - r)}L-2.7 ${R(6.3 - r)}Z`, '#fffbe0')); };
  return GR('gl', [[0, '#f0ffff', 1], [.3, '#6ae0ff', .8], [1, '#3a7aff', 0]]) + LG('bw', ['#a8c8ff', '#4a74e8', '#1c2a80']) + T(32, 47, 0, 1, C(0, 0, 26, U('gl'), 0))
  + [[0, 43], [-20, 40.4], [20, 40.4], [-39, 33.6], [39, 33.6], [-58, 23.4], [58, 23.4], [-39, 20], [39, 20], [-20, 25.4], [20, 25.4], [0, 27.4]].map(arrow).join('')
  + S('M14 57Q15 50.4 21.4 49.6Q27 45 32 45Q37 45 42.6 49.6Q49 50.4 50 57Q46 54 41.8 53.8Q36.8 50.4 32 50.4Q27.2 50.4 22.2 53.8Q18 54 14 57Z', U('bw'), {w:1.8, m:1})
  + S('M27.4 45.6L32 42.4L36.6 45.6L35.8 51.4L32 53.6L28.2 51.4Z', '#f4bc3c', {w:1.6, m:.9}) + P('M33 44.6L29.7 48.6H31.5L30.9 51.4L34.3 47.3H32.5Z', '#fffbe0');
});

/* === Rift Architect: acht verschiedene Runen versiegeln Ommathras Auge === */
add('rift', ['#3c1c78', '#0c0620'], () => {
  const G = [['#ff5a4a', 'M0-2.9V2.9M0-2.9L2.3-.6M0-.2L2.3 2.1'], ['#ff9a2e', 'M-2-2.6L2 0L-2 2.6'], ['#ffdc3c', 'M-1.8-2.9V2.9M1.8-2.9V2.9M-1.8-1.4L1.8 1.4'], ['#62dc4a', 'M0 2.9V-2.9M-2.3-1L0-2.9L2.3-1'], ['#36dcc0', 'M0-2.9L2.1 0L0 2.9L-2.1 0Z'], ['#4a9cff', 'M0-2.9V2.9M-2.3-2.6L0 0L2.3-2.6'], ['#a86cff', 'M-2-2.8L2 2.8M2-2.8L-2 2.8'], ['#ff64c0', 'M-1.6 2.9V-2.7L1.9-1L-1.6 .8']];
  const ring = `<circle cx="32" cy="32" r="17" fill="none" stroke=`;
  return GR('gl', [[0, '#ffb04a', .6], [.5, '#9a4aff', .35], [1, '#9a4aff', 0]]) + C(32, 32, 24, U('gl'), 0)
  + L('M38.5 16.3L38.5 47.7L16.3 25.5H47.7L25.5 47.7V16.3L47.7 38.5H16.3Z', '#d8a0ff', .7, .4)
  + `${ring}"${K}" stroke-width="4"/>${ring}"#e0b0ff" stroke-width="1.5"/>`
  + T(32, 32.6, 0, .84, omma())
  + G.map(([c, g], i) => { const a = (-67.5 + i * 45) * D; return T(32 + Math.cos(a) * 17, 32 + Math.sin(a) * 17, i % 2 ? 6 : -4, 1, S('M-2.8-5.4L3.2-5L5.2-1.4L4.6 3.6L1.6 5.5L-3.6 4.8L-5.2 .6L-4.8-3.2Z', c, {w:1.5, m:1.2, sh:.34}) + L(g, '#3a0c2c', 2.5, .55) + L(g, '#fffdf0', 1.35)); }).join('');
});

/* === Knockout Champion: die blanke Faust zerschlaegt das rot-blaue Stil-Medaillon, Ommathra sieht zu === */
add('knockout', ['#4a4090', '#120c24'], () => { let b = ''; for(let i = 0; i < 14; i++){ const a = (i * 360 / 14 - 90) * D, e = .09; b += `M${R(32 + Math.cos(a - e) * 8)} ${R(31 + Math.sin(a - e) * 8)}L${R(32 + Math.cos(a) * 25)} ${R(31 + Math.sin(a) * 25)}L${R(32 + Math.cos(a + e) * 8)} ${R(31 + Math.sin(a + e) * 8)}Z`; }
  const half = (c, dk) => S('M3-12.4A12.4 12.4 0 0 0 3 12.4L5.4 5L1.4 1L5.4-3.6L1.6-7.4Z', c, {w:1.9, m:1.4, in:L('M3-12.4L1.6-7.4L5.4-3.6L1.4 1L5.4 5L3 12.4', '#ffe9a0', 3.4) + `<path d="M-3.4-10.2A11 11 0 0 0-3.4 10.2" fill="none" stroke="${dk}" stroke-width="1.3" transform="translate(3.4 0) scale(.78)"/>`});
  return GR('gl', [[0, '#fffbe0', 1], [.35, '#ffd24a', .95], [.7, '#ff9a2a', .5], [1, '#ff9a2a', 0]]) + C(32, 30, 20, U('gl'), 0) + P(b, '#ffe88a', .8) + T(32, 17.6, 0, .6, omma())
  + T(21.6, 31, -16, 1.04, half('#f2382e', '#a01620')) + `<g transform="translate(42.4 31) rotate(16) scale(-1.04 1.04)">${half('#3a8aff', '#173c9a')}</g>`
  + [['M16.4 46.4L20.6 45L20.8 50Z', '#f2382e'], ['M47.6 46.4L43.4 45L43.2 50Z', '#3a8aff']].map(([d, c]) => S(d, c, {w:1.2, m:.7})).join('')
  + T(32, 42, 0, .88, fist()); });

/* === Drunk Kung Fu Master: Wirbel aus Faust-Nachbildern um die rote Kuerbisflasche === */
add('drunkmaster', ['#c8561e', '#2a0a1a'], () => {
  const F = S('M-13-4.2L-5.4-5.2V5.4L-13 4.4Z', U('wr'), {w:1.9, m:1, in:L('M-9.6-7L-8.8 7', '#8a7888', 1.1)}) + S('M-6.4-5.8Q-3-9.4 3-8.6L7.4-7.8Q10-7 9.8-4.2V5.4Q9.4 8.4 6 8.4L-1.6 8Q-4.6 7.4-6.4 5.8Z', U('sk'), {w:2, m:1.4, in:L('M4.6-3.9L10-3.5M4.6.1H10M4.6 4L10 3.8', '#a05a48', 1.3)}) + S('M-4 3.4Q-4.2 .4-1 .1L4.2-.6Q6.8-.6 6.9 1.6Q6.9 3.7 4.4 4L-.6 5.9Q-3.7 6.3-4 3.4Z', U('sk'), {w:1.5, m:.8});
  let o = '', a = -200; const N = 11; for(let i = 0; i < N; i++){ const s = .32 + .37 * i / (N - 1), r = 22 - s * 9.6; if(i) a += (s * 16.4 + .6) / r / D; o += `<g opacity="${R(Math.min(1, .62 + i * .06))}">${T(32 + Math.cos(a * D) * r, 32 + Math.sin(a * D) * r, a + 30, R(s), `<use href="#ah_drunkmaster_f"/>`)}</g>`; }
  return LG('sk', ['#ffe0c0', '#f6b88e', '#c47e60']) + LG('wr', ['#fffaf0', '#eee4dc', '#b8a8b4']) + LG('go', ['#ff6a4a', '#e0262c', '#84101e']) + GR('gl', [[0, '#fff0b0', .95], [.55, '#ffb03a', .5], [1, '#ff9a2a', 0]])
  + `<defs><g id="ah_drunkmaster_f">${F}</g></defs>`
  + C(32, 32, 22, U('gl'), 0) + L('M32 44Q20 43 20.6 31Q22 19 34 20Q46 22 45 34Q43 47 30 48.6Q12 48 13 29Q16 10 36 11', '#ffe08a', 1.6, .55) + o
  + T(31.6, 31.6, 12, .78, S('M-2.4-16H2.4L2-11H-2Z', '#c88a4c', {w:1.8, m:.7}) + S('M0-12.4Q5.2-12.4 5.2-8Q5-5.2 3.2-3.8Q10.4-1.4 10.4 5Q10 12.6 0 12.6Q-10 12.6-10.4 5Q-10.4-1.4-3.2-3.8Q-5-5.2-5.2-8Q-5.2-12.4 0-12.4Z', U('go'), {w:2.3, m:1.6}) + S('M0-.8L4.8 4.4L0 9.6L-4.8 4.4Z', '#ffd24a', {w:1.4, m:.7}) + S('M-4.6-5.4H4.6V-2.4H-4.6Z', '#ffd24a', {w:1.4, m:.6}));
});

/* === Street Fighter at Night: Dolch mit Geldbuendel am Griff steckt im Monsterschaedel === */
add('nightfighter', ['#4a68d0', '#0c0e30'], () => {
  const coin = (x, y, r) => T(x, y, 0, 1, S(`M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`, '#ffcf3a', {w:1.4, m:.8}) + `<circle r="${R(r * .48)}" fill="none" stroke="#a86a10" stroke-width="1"/>`);
  const bill = c => S('M-9.4-5.2H9.4V5.2H-9.4Z', c, {w:1.6, m:.9, in:'<path d="M-7.4-3.4H7.4V3.4H-7.4Z" fill="none" stroke="#0f6434" stroke-width=".9"/>' + C(-4.9, 0, 1.5, '#0f6434', 0) + C(4.9, 0, 1.5, '#0f6434', 0)});
  return LG('hd', ['#c87af0', '#843cc4', '#43206e']) + LG('hn', ['#fff4d4', '#dcbc8c', '#8a6648']) + LG('bl', ['#ffffff', '#c8d6e8', '#7486a8']) + LG('bi', ['#a8f8a8', '#4ccc68', '#1f8a48'])
  + P('M34 42L12 6H24ZM34 42L40 2L52 8ZM34 42L60 18V30Z', '#a8c0ff', .2)
  + S('M19.4 48Q9 44.6 12.4 30Q15.4 38.6 24.6 41Z', U('hn'), {w:1.7}) + S('M44.6 48Q55 44.6 51.6 30Q48.6 38.6 39.4 41Z', U('hn'), {w:1.7})
  + S('M16 50Q16 39.4 32 39.4Q48 39.4 48 50Q48 56 44 60H20Q16 56 16 50Z', U('hd'), {w:2, m:1.7})
  + LL('M22 46L27.4 51.4M27.4 46L22 51.4M36.6 46L42 51.4M42 46L36.6 51.4', '#ffe86a', 1.8, 1.2)
  + T(32.4, 42.6, 12, 1, S('M-3.7-14H3.7V-1.6L1.5.2L0-1.2L-1.6.6L-3.7-1.2Z', U('bl'), {w:1.7, m:.9, in:P('M0-15V3H5V-15Z', '#4a5a80', .4)})
    + S('M-9.4-16.4Q0-14.6 9.4-16.4L8.4-12.4Q0-10.8-8.4-12.4Z', '#f0ac2e', {w:1.6, m:.9}) + S('M-2.4-31H2.4V-16H-2.4Z', '#7a401c', {w:1.5, m:.8}) + S('M-3.3-31.4A3.3 3.3 0 1 1 3.3-31.4A3.3 3.3 0 1 1-3.3-31.4Z', '#f0ac2e', {w:1.6, m:.8})
    + T(0, -23.6, -9, .9, bill('#2c9a50')) + T(0, -23.8, 4, .9, bill(U('bi'))) + T(0, -23.8, 4, .9, S('M-2.3-5.9H2.3V5.9H-2.3Z', '#fff0bc', {w:1.3, m:.8})))
  + L('M25.4 42.6L28 44.4M39 43.4L36.4 44.4', K, 1.4)
  + coin(17.4, 23.4, 3.5) + coin(47.6, 29.6, 2.7) + coin(23.4, 14.6, 2.3);
});

/* === Chainweaver: sechs ineinandergreifende Seelenketten-Ringe, in der Mitte das Seelenlicht === */
add('chainweaver', ['#1c5a70', '#081428'], () => {
  const RX = 12, RY = 5.8, RR = 14.6, col = ['#3ae8d0', '#ff6ac0'], dk = ['#0f8a88', '#a82a86'];
  const pt = (i, t) => { const a = (i * 60 - 90) * D, u = Math.cos(t) * RX, v = -Math.sin(t) * RY; return [32 + Math.cos(a) * (RR - v) - Math.sin(a) * u, 32 + Math.sin(a) * (RR - v) + Math.cos(a) * u]; };
  const arc = (i, a, b) => { let d = ''; for(let j = 0; j <= 10; j++){ const [x, y] = pt(i, a + (b - a) * j / 10); d += `${j ? 'L' : 'M'}${R(x)} ${R(y)}`; } return d; };
  const full = i => { let d = ''; for(let j = 0; j < 40; j++){ const [x, y] = pt(i, j / 40 * Math.PI * 2); d += `${j ? 'L' : 'M'}${R(x)} ${R(y)}`; } return d + 'Z'; };
  const ln = (d, i, e, g) => { const p = `ah_chainweaver_l${++n}`, u = (c, v, x = '') => `<use href="#${p}" stroke="${c}" stroke-width="${v}"${x}/>`, v = (q, c, b) => q ? `<path d="${q}" stroke="${c}" stroke-width="${b}"/>` : u(c, b); return `<defs><path id="${p}" d="${d}"/></defs><g fill="none" stroke-linecap="butt">${v(e, K, 4.8)}${v(g, dk[i % 2], 2.7)}${u(col[i % 2], 1.7, ' x="-.3" y="-.35"')}</g>`; };
  /* Kreuzungen liegen auf der Winkelhalbierenden zum Nachbarn */
  const cross = (i, side) => { const g = []; let p = null; for(let j = 0; j <= 720; j++){ const t = -Math.PI / 2 + j / 720 * Math.PI * 2, [x, y] = pt(i, t), b = (i * 60 - 90 + side * 30) * D, q = Math.sin(Math.atan2(y - 32, x - 32) - b); if(p !== null && p * q < 0 && Math.cos(Math.atan2(y - 32, x - 32) - b) > 0) g.push([t, Math.hypot(x - 32, y - 32)]); p = q; } return g.sort((m, o) => o[1] - m[1]).map(v => v[0]); };
  const seg = (i, t, p, q) => ln(arc(i, t - p, t + q), i, arc(i, t - p + .1, t + q - .1), arc(i, t - p + .05, t + q - .05)); let o = ''; for(let i = 0; i < 6; i++) o += ln(full(i), i);
  for(let i = 0; i < 5; i++){ const t = cross(i, 1)[0]; o += seg(i, t, .96, 1.1); } { const t = cross(0, -1)[1]; o += seg(0, t, .7, .55); }
  return GR('gl', [[0, '#e8fffa', .95], [.4, '#4af0e0', .55], [1, '#4af0e0', 0]]) + C(32, 32, 23, U('gl'), 0) + o
  + S('M32 23.6Q33 26.6 36 28.8Q38.8 31.6 38 35Q36.6 39 32 39Q27.4 39 26 35Q25.2 31.8 27.8 29.4Q28.6 31 29.8 31Q29.6 26.8 32 23.6Z', '#aafff0', {w:1.5, m:1.2}) + P('M32.2 29.6Q35 32.4 34.6 34.8Q34 37 32 37Q29.6 37 29.4 34.6Q29.6 33.6 30.4 33Q31.8 32.4 32.2 29.6Z', '#fff');
});
}
