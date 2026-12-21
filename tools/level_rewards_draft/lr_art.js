/* ENTWURF Level-Belohnungen ab 25 (nicht eingebaut). Kunst: Avatar-Rahmen, Profilsymbole, Kartenruecken, Lagerfeuer-Deko, Wegwahl-Marker.
   Stil wie Kartenbilder: flach, kraeftige Farben, dunkle Kontur, sehr dezenter Glanz. Wird von shoot.py in eine private Kopie der gebauten HTML geladen. */
(() => {
const O = '#1a0f22';
const s = (d, f, w = 2.2, x = '') => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const gl = (d, o = .2, w = 1.3) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const ci = (cx, cy, r, f, w = 2) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="${O}" stroke-width="${w}"/>`;
let U = 0; const uid = () => 'lr' + (++U) + '_';
const star = (cx, cy, r, ri, n = 5, rot = -90) => { const p = []; for(let i = 0; i < n * 2; i++){ const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? ri : r; p.push((cx + Math.cos(a) * rr).toFixed(2) + ' ' + (cy + Math.sin(a) * rr).toFixed(2)); } return 'M' + p.join('L') + 'Z'; };
const polar = (cx, cy, r, deg) => [cx + Math.cos(deg * Math.PI / 180) * r, cy + Math.sin(deg * Math.PI / 180) * r];

/* ---------------- Profilsymbole (64x64, Scheibe r=30) ---------------- */
const disk = (u, c0, c1) => `<defs><radialGradient id="${u}d" cx=".5" cy=".38" r=".7"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></radialGradient><clipPath id="${u}c"><circle cx="32" cy="32" r="30"/></clipPath></defs><circle cx="32" cy="32" r="30" fill="url(#${u}d)"/>`;
const SYMBOLS = [
  {id:'ember', name:'Ember Sigil', lvl:27, c:['#8a3410', '#2a0a04'], art:() =>
    `<circle cx="32" cy="34" r="20" fill="none" stroke="${O}" stroke-width="4.4"/><circle cx="32" cy="34" r="20" fill="none" stroke="#e8a040" stroke-width="2"/>`
    + [0, 90, 180, 270].map(a => { const [x, y] = polar(32, 34, 20, a + 45); return `<rect x="${(x - 2.4).toFixed(1)}" y="${(y - 2.4).toFixed(1)}" width="4.8" height="4.8" fill="#ffd070" stroke="${O}" stroke-width="1.3" transform="rotate(45 ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join('')
    + s('M32 11C40 20 44.5 26.5 44.5 34.5A12.5 12.5 0 0 1 19.5 34.5C19.5 29 22.5 25 25.5 22.5C26.3 27.4 28.4 29.6 31 30.4C29.4 24 30.2 17.6 32 11Z', '#ff7a2a') + s('M32 29.5C35.2 33.4 37.2 36 37.2 39A5.2 5.2 0 0 1 26.8 39C26.8 36 28.8 33.4 32 29.5Z', '#ffe08a', 1.6) + gl('M23.6 33Q24 28.4 26.6 26')},
  {id:'moonfang', name:'Moonfang', lvl:31, c:['#2a4070', '#0a1020'], art:() =>
    s('M37 9A23 23 0 1 0 56 42A18 18 0 1 1 37 9Z', '#e6ecfa') + s('M20 44.5Q24 50 23 56', 'none', 1.2) + `<circle cx="22" cy="26" r="2.2" fill="#b8c4e0"/><circle cx="17" cy="35" r="1.6" fill="#b8c4e0"/><circle cx="27" cy="41" r="1.4" fill="#b8c4e0"/>`
    + s('M37 27Q45.5 31 54 27Q53.6 39 48.6 50.6Q47.4 52.6 46.6 50.4Q44 42 37 27Z', '#f6eedc') + s('M40.4 30.2Q46 32.4 51.6 30.2', 'none', 1.1) + gl('M13.6 30Q14.6 19 23 13.4')},
  {id:'key', name:'Rusted Key', lvl:33, c:['#14585a', '#051a1c'], art:() => `<g transform="rotate(42 32 32)">`
    + s('M29 23H35V52H29Z', '#c87a3e') + s('M35 41H42V45H35ZM35 47.5H40V51.5H35Z', '#c87a3e', 1.8)
    + `<circle cx="32" cy="15" r="10.5" fill="#d8864a" stroke="${O}" stroke-width="2.2"/><circle cx="32" cy="15" r="4.4" fill="#0c2426" stroke="${O}" stroke-width="1.8"/>`
    + `<circle cx="27" cy="11" r="1.6" fill="#8a3a1a"/><circle cx="31" cy="34" r="1.3" fill="#8a3a1a"/><circle cx="33" cy="46" r="1.2" fill="#8a3a1a"/>` + gl('M24.4 12.6Q25.4 8.2 29 6.6') + `</g>`},
  {id:'raven', name:'Raven Skull', lvl:36, c:['#3a3450', '#0c0a14'], art:() =>
    s('M10 28C10 17 20 12.5 29 15.5C33 17 36 19.5 39 22L57 31.5L38 33.5C35 39 28 43 20 42C14 41 10 36 10 28Z', '#ece2cc')
    + s('M39 22L57 31.5L38 33.5', 'none', 1.6) + s('M38 27.6L54 31', 'none', 1.1) + ci(23, 27, 6.2, '#12101a', 2) + `<circle cx="24.6" cy="25.4" r="1.6" fill="#b06aff"/>`
    + s('M16 41.5L14.5 49L19 45L21 51L23.5 43', '#2a2638', 1.6) + s('M30 41L31 48L34.5 42', '#2a2638', 1.6) + gl('M14 23Q16 17.6 22 16.4')},
  {id:'candle', name:'Black Candle', lvl:39, c:['#4a1a6a', '#0c0414'], art:() =>
    s('M14 52Q32 60 50 52L48 47.5Q32 53 16 47.5Z', '#d8a640') + s('M23 26H41V50.5Q32 53.5 23 50.5Z', '#3a3246') + s('M23 26H41V29.5Q39 31 38.5 35Q37 36 36.5 31Q33 32.5 31 31Q29.5 37 28 37.5Q27 32 25 30.5Q23.8 31 23 30Z', '#544a64', 1.6)
    + s('M32 26V21', 'none', 1.6) + s('M32 6C36.6 12 38.6 15.6 38.6 18.6A6.6 6.6 0 0 1 25.4 18.6C25.4 15.6 27.4 12 32 6Z', '#a85cff') + s('M32 13C33.8 15.4 34.8 17 34.8 18.6A2.8 2.8 0 0 1 29.2 18.6C29.2 17 30.2 15.4 32 13Z', '#f0dcff', 1.3) + gl('M25.6 34V45', .14)},
  {id:'blade', name:'Broken Blade', lvl:43, c:['#5a1418', '#140406'], art:() =>
    s('M28 28.5L32 27L36 29V43H28Z', '#d8e0ea') + s('M32 27.4V43', 'none', 1) + s('M19 43H45V48H19Z', '#c8a040') + s('M29.5 48H34.5V57H29.5Z', '#7a2a2a') + ci(32, 59.5, 2.8, '#c8a040', 1.6)
    + `<g transform="rotate(24 40 16)">` + s('M36 8L40 2L44 8V20L41 21.5L38 19.6L36 20.6Z', '#c8d2de') + s('M40 4V20', 'none', 1) + `</g>` + gl('M30 31V40', .25)
    + `<path d="M24 25L21 22M42 24L45 21.5M33 22L33.5 18" stroke="#ffd8a0" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>`},
  {id:'rose', name:'Thorned Rose', lvl:46, c:['#1c4a24', '#061408'], art:() =>
    s('M32 30Q30 44 33 58', 'none', 4.6) + `<path d="M32 30Q30 44 33 58" fill="none" stroke="#3a9a4a" stroke-width="2.4" stroke-linecap="round"/>`
    + s('M31 40L26.5 38.5L30.6 43ZM32.6 49L37 47.6L33 52.4Z', '#3a9a4a', 1.4) + s('M31.4 44Q22 46 18 40Q26 37 31.4 44Z', '#4ab85a', 1.8) + s('M33 51Q42 54 46 48Q38 45 33 51Z', '#4ab85a', 1.8)
    + s('M32 31C21 31 17 22 20 15C23 9 29 9 32 12C35 9 41 9 44 15C47 22 43 31 32 31Z', '#d8304a') + s('M32 13.4C28 13.4 25.6 16.4 26.4 20.6C27.4 25 32 26.6 35.6 24C38.6 21.4 36.6 17 33.2 17.4C30.6 17.8 30 20.6 32 21.6', 'none', 1.7)
    + s('M21 23.5C22.8 28 27 30 32 30.4', 'none', 1.2) + gl('M21.6 16Q23 12.4 26.6 11.6')},
  {id:'crownskull', name:'Crowned Skull', lvl:49, c:['#4a3070', '#100a1c'], art:() =>
    s('M17 34C17 24.5 23.6 19 32 19C40.4 19 47 24.5 47 34C47 39.5 44.4 42.6 42 44V50H22V44C19.6 42.6 17 39.5 17 34Z', '#efe6d2') + s('M27 50V45.6M32 50V45.6M37 50V45.6', 'none', 1.5)
    + s('M21 35A4.8 4.4 0 1 0 30.6 35A4.8 4.4 0 1 0 21 35Z', '#16101e', 1.8) + s('M33.4 35A4.8 4.4 0 1 0 43 35A4.8 4.4 0 1 0 33.4 35Z', '#16101e', 1.8) + s('M32 38.6L29.8 42.6H34.2Z', '#16101e', 1.4)
    + s('M18.5 21.5L17 8.6L24.6 14.4L32 6L39.4 14.4L47 8.6L45.5 21.5Q32 17.4 18.5 21.5Z', '#f0c040') + ci(32, 14.6, 2.3, '#d84a6a', 1.3) + ci(21.4, 16, 1.5, '#4ac8e0', 1.1) + ci(42.6, 16, 1.5, '#4ac8e0', 1.1) + gl('M20.6 30Q21.4 25 25.6 22.4')},
  {id:'eye', name:"Watcher's Eye", lvl:52, c:['#0e4a50', '#031416'], art:() =>
    [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = -90 + i * 45, [x1, y1] = polar(32, 35, 21, a), [x2, y2] = polar(32, 35, 27, a); return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="#f0d070" stroke-width="2" stroke-linecap="round" opacity=".55"/>`; }).join('')
    + s('M32 10L54 49H10Z', '#1a5a5e') + `<path d="M32 15.6L49.4 46.4H14.6Z" fill="none" stroke="#f0d070" stroke-width="1.8" stroke-linejoin="round"/>`
    + s('M19 37Q32 24 45 37Q32 48 19 37Z', '#f2ecdc', 1.8) + ci(32, 37, 5.4, '#3ac8b8', 1.6) + `<circle cx="32" cy="37" r="2.3" fill="${O}"/><circle cx="33.6" cy="35.4" r=".9" fill="#fff" opacity=".7"/>`},
  {id:'kraken', name:'Kraken Coil', lvl:54, c:['#24306a', '#060a1c'], art:() => { const d = 'M12 54C10 42 16 34 26 32C36 30 44 36 42 44C40.6 50 33 51 31 46C29.6 42.4 33 40 35.4 41.6';
    return s(d, 'none', 10) + `<path d="${d}" fill="none" stroke="#a04ad0" stroke-width="5.6" stroke-linecap="round"/>`
      + s('M44 8C52 12 56 20 52 28C49.6 32.6 44.4 31.6 44 28', 'none', 7.6) + `<path d="M44 8C52 12 56 20 52 28C49.6 32.6 44.4 31.6 44 28" fill="none" stroke="#8a3ac0" stroke-width="3.6" stroke-linecap="round"/>`
      + [[14.6, 47], [17.4, 40.4], [22.6, 36.2], [29, 34.6], [35.6, 35.8], [39.6, 40.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#f2c4ec" stroke="${O}" stroke-width=".7"/>`).join('')
      + [[51, 16], [53, 22.4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#f2c4ec"/>`).join('') + `<circle cx="20" cy="18" r="2" fill="none" stroke="#8ad0ff" stroke-width="1" opacity=".6"/><circle cx="26" cy="12" r="1.3" fill="none" stroke="#8ad0ff" stroke-width="1" opacity=".5"/>`; }},
  {id:'hourglass', name:'Shattered Hourglass', lvl:56, c:['#4a3a14', '#0c0804'], art:() =>
    s('M16 8H48V13H16ZM16 51H48V56H16Z', '#d8a640') + s('M19.5 13V16M44.5 13V16M19.5 48V51M44.5 48V51', 'none', 1.4)
    + s('M21 13H43C43 22 36 28 33.6 32C36 36 43 42 43 51H21C21 42 28 36 30.4 32C28 28 21 22 21 13Z', '#bfe8f4', 2) + s('M25 19H39C37.6 23.6 34 27 32 30C30 27 26.4 23.6 25 19Z', '#f0c060', 1.3)
    + s('M24 51C25 45.4 28.6 43.4 32 42.6C35.4 43.4 39 45.4 40 51Z', '#f0c060', 1.3) + `<path d="M32 30V42" stroke="#f0c060" stroke-width="1.2" stroke-dasharray="1.6 1.8"/>`
    + `<path d="M39.6 39L36 42.6L38.6 44.6L35 48.6" fill="none" stroke="${O}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>` + s('M46 36L50 33.6L49 38Z', '#bfe8f4', 1.2) + s('M48.6 43L52.6 42.4L50 45.6Z', '#bfe8f4', 1.1) + gl('M24.4 15.6Q25.6 20.4 28.4 23.6', .4)},
  {id:'voidstar', name:'Void Star', lvl:58, c:['#2a1048', '#020006'], art:() =>
    `<circle cx="32" cy="32" r="20" fill="#b06aff" opacity=".18"/>` + s(star(32, 32, 25, 9.5, 8, -90), '#3a1a5e') + `<path d="${star(32, 32, 25, 9.5, 8, -90)}" fill="none" stroke="#c58aff" stroke-width="1.2" stroke-linejoin="round" transform="translate(32 32) scale(.86) translate(-32 -32)"/>`
    + s(star(32, 32, 13, 6, 4, -90), '#140828', 1.6) + `<circle cx="32" cy="32" r="3.4" fill="#f4e8ff" stroke="${O}" stroke-width="1.2"/>`
    + [[12, 14], [52, 12], [50, 52], [14, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#e8d8ff" opacity=".8"/>`).join('')},
];
const symbolSvg = (sym, size = 64, bare) => { const u = uid(); return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" style="overflow:visible">${disk(u, sym.c[0], sym.c[1])}<g clip-path="url(#${u}c)">${sym.art()}</g>${bare ? `<circle cx="32" cy="32" r="30" fill="none" stroke="${O}" stroke-width="2.6"/>` : ''}</svg>`; };

/* ---------------- Avatar-Rahmen (viewBox -10 -10 120 120, Bild r=33 um 50/50) ---------------- */
const FRAMES = {
  none:{name:'No frame', lvl:0},
  bronze:{name:'Ember-Sworn', tier:'Bronze', lvl:30, g:['#f6c086', '#c0743a', '#6a3412'], acc:'#ff8a2a'},
  silver:{name:'Moon-Sworn', tier:'Silver', lvl:40, g:['#ffffff', '#b4bfd0', '#58627a'], acc:'#9ad0ff'},
  gold:{name:'Abyss-Sworn', tier:'Gold', lvl:50, g:['#fff0a8', '#e8b030', '#8a5a10'], acc:'#b06aff'},
  prism:{name:'Voidborn', tier:'Prismatic', lvl:60, g:['#ffb8f0', '#8ad8ff', '#a8ffcc'], acc:'#fff'},
};
function frameSvg(kind, inner = '', stars = 0, size = 120){
  const u = uid(), F = FRAMES[kind] || FRAMES.none;
  const clip = `<clipPath id="${u}cp"><circle cx="50" cy="50" r="33.5"/></clipPath>`;
  const img = `<g clip-path="url(#${u}cp)">${inner}</g>`;
  if(kind === 'none') return `<svg viewBox="-10 -10 120 120" width="${size}" height="${size}" style="overflow:visible"><defs>${clip}</defs>${img}<circle cx="50" cy="50" r="34" fill="none" stroke="${O}" stroke-width="3"/><circle cx="50" cy="50" r="35.6" fill="none" stroke="#4a3a5e" stroke-width="2"/></svg>`;
  const [a, b, c] = F.g; let defs = clip, orn = '', ringFill;
  if(kind === 'prism'){
    defs += `<linearGradient id="${u}rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ae4"/><stop offset=".25" stop-color="#ffd88a"/><stop offset=".5" stop-color="#9affc8"/><stop offset=".75" stop-color="#8ad0ff"/><stop offset="1" stop-color="#c89aff"/></linearGradient>`;
    ringFill = `url(#${u}rg)`;
  } else { defs += `<linearGradient id="${u}rg" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`; ringFill = `url(#${u}rg)`; }
  const ring = `<circle cx="50" cy="50" r="39.5" fill="none" stroke="${O}" stroke-width="13"/>`
    + (kind === 'prism' ? `<g class="lr-prism-spin"><circle cx="50" cy="50" r="39.5" fill="none" stroke="${ringFill}" stroke-width="8.6"/></g>` : `<circle cx="50" cy="50" r="39.5" fill="none" stroke="${ringFill}" stroke-width="8.6"/>`)
    + `<circle cx="50" cy="50" r="35.6" fill="none" stroke="${O}" stroke-width="1.6"/><circle cx="50" cy="50" r="43.4" fill="none" stroke="${O}" stroke-width="1.6"/>`
    + `<path d="M23 27A35 35 0 0 1 38 16.4" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".28"/>`;
  if(kind === 'bronze'){
    orn += [45, 135, 225, 315].map(d => { const [x, y] = polar(50, 50, 45, d), [x2, y2] = polar(50, 50, 53, d), [l1, m1] = polar(50, 50, 44, d - 6), [l2, m2] = polar(50, 50, 44, d + 6);
      return s(`M${l1.toFixed(1)} ${m1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${l2.toFixed(1)} ${m2.toFixed(1)}Z`, b, 1.6); }).join('')
      + [0, 90, 180, 270].map(d => { const [x, y] = polar(50, 50, 39.5, d); return ci(x.toFixed(1), y.toFixed(1), 2.2, a, 1.2); }).join('')
      + s('M50 -3C55 3 57.4 6.6 57.4 10A7.4 7.4 0 0 1 42.6 10C42.6 6.6 45 3 50 -3Z', '#ff7a2a', 1.8) + s('M50 5C51.8 7.2 52.8 8.6 52.8 10.2A2.8 2.8 0 0 1 47.2 10.2C47.2 8.6 48.2 7.2 50 5Z', '#ffe08a', 1.1);
  } else if(kind === 'silver'){
    orn += [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map(d => { const [x, y] = polar(50, 50, 39.5, d); return ci(x.toFixed(1), y.toFixed(1), 1.7, '#eef2f8', 1); }).join('')
      + [0, 180].map(d => { const [x, y] = polar(50, 50, 44, d); return s(`M${x} ${y - 6}L${x + (d ? -5 : 5)} ${y}L${x} ${y + 6}L${x + (d ? 2 : -2)} ${y}Z`, '#d8e0ec', 1.4); }).join('')
      + s('M46 -4A9.6 9.6 0 1 0 56.6 9.6A7.6 7.6 0 1 1 46 -4Z', '#eef4ff', 1.8) + ci(56.6, -1, 1.6, '#9ad0ff', 1);
  } else if(kind === 'gold'){
    orn += s('M33 8.4L30 -5L39.6 2.4L50 -9L60.4 2.4L70 -5L67 8.4Q50 3 33 8.4Z', '#f4c440', 2) + ci(50, -1.6, 2.6, '#b06aff', 1.3) + ci(36.6, 2.6, 1.6, '#d84a6a', 1) + ci(63.4, 2.6, 1.6, '#d84a6a', 1)
      + [180, 0].map(d => { const sg = d ? 1 : -1; return s(`M${50 + sg * 42} 46Q${50 + sg * 55} 40 ${50 + sg * 57} 28Q${50 + sg * 52} 42 ${50 + sg * 44} 56Z`, '#e8b030', 1.6); }).join('')
      + (stars ? '' : s('M50 84L56.6 92L50 100L43.4 92Z', '#b06aff', 1.8) + gl('M48 89L50 86.6', .35));
  } else if(kind === 'prism'){
    orn += `<g class="lr-prism-glow"><circle cx="50" cy="50" r="47" fill="none" stroke="#c89aff" stroke-width="3" opacity=".25"/></g>`
      + [180, 0].map(d => { const sg = d ? 1 : -1; return s(`M${50 + sg * 41} 40Q${50 + sg * 58} 30 ${50 + sg * 60} 12Q${50 + sg * 54} 28 ${50 + sg * 52} 34Q${50 + sg * 59} 32 ${50 + sg * 62} 26Q${50 + sg * 56} 44 ${50 + sg * 43} 54Z`, d ? '#8ad0ff' : '#ff9ae4', 1.6); }).join('')
      + s(star(50, 1, 11, 4, 4, -90), '#fff4c8', 1.8) + ci(50, 1, 2, '#c89aff', 1)
      + (stars ? '' : s('M50 84L56.6 92L50 100L43.4 92Z', '#8ad8ff', 1.8));
  }
  if(stars){ const n = Math.min(5, stars), angs = [[90], [80, 100], [72, 90, 108], [65, 82, 98, 115], [58, 74, 90, 106, 122]][n - 1];
    orn += angs.map(d => { const [x, y] = polar(50, 50, 49, d); return s(star(x, y, 6.2, 2.7), '#ffd84a', 1.5); }).join(''); }
  return `<svg viewBox="-10 -10 120 120" width="${size}" height="${size}" style="overflow:visible"><defs>${defs}</defs>${img}${ring}${orn}</svg>`;
}
/* Rahmen um ein Profilsymbol (Symbol skaliert auf die Rahmenoeffnung) */
const symInFrame = (sym, kind, stars, size) => { const u = uid(); return frameSvg(kind, `<defs><radialGradient id="${u}d" cx=".5" cy=".38" r=".7"><stop offset="0" stop-color="${sym.c[0]}"/><stop offset="1" stop-color="${sym.c[1]}"/></radialGradient></defs><circle cx="50" cy="50" r="34" fill="url(#${u}d)"/><g transform="translate(50 50) scale(1.13) translate(-32 -32)">${sym.art()}</g>`, stars, size); };

/* ---------------- Kartenruecken (100x153, nutzt cbBase/cbFrame/cbCorners/cbGloss aus dem Spiel) ---------------- */
const BACKS = {
  lr_lantern:{name:'Sunken Lantern', lvl:28, glow:'#ffc860', edge:'#062a30', svg:u => `<defs>${cbBase(u, '#126070', '#03161c')}
      <radialGradient id="${u}gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd070" stop-opacity=".8"/><stop offset=".55" stop-color="#ff9a3a" stop-opacity=".25"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>
      ${cbFrame(u, '#3a6a52', '#a8d8a0')}
      <g clip-path="url(#${u}in)">
        <path d="M8 40Q30 34 50 40T92 40" fill="none" stroke="#2aa0a8" stroke-width="1" opacity=".35"/><path d="M8 52Q30 46 50 52T92 52" fill="none" stroke="#2aa0a8" stroke-width=".8" opacity=".25"/>
        <circle class="cb-pulse" cx="50" cy="80" r="34" fill="url(#${u}gw)"/>
        ${[[24, 118, 3], [30, 100, 2], [70, 108, 2.6], [76, 90, 1.8], [64, 60, 1.6], [33, 70, 1.4]].map(([x, y, r], i) => `<circle class="cb-rune" style="animation-delay:-${i * .8}s" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#9ae8f0" stroke-width=".9"/>`).join('')}
        ${s('M8 145C14 128 10 118 17 104C19 116 22 124 20 145Z', '#1a7a4a', 1.4)}${s('M92 145C86 126 91 116 84 100C81 114 78 126 80 145Z', '#1a7a4a', 1.4)}${s('M24 145C27 134 25 128 30 120C31 130 32 138 31 145Z', '#2a9a5a', 1.2)}
        ${s('M50 8V52', 'none', 3)}<path d="M50 8V52" stroke="#8a9a88" stroke-width="1.4" stroke-dasharray="3 2"/>
        ${s('M40 56H60L56 50H44Z', '#3a6a52', 1.6)}${s('M38 58H62V62H38Z', '#a8d8a0', 1.4)}
        ${s('M40 62H60L58 98H42Z', '#ffcc60', 2)}${s('M45 66H55L54 94H46Z', '#fff2b8', 1.2)}${s('M50 70C53 75 54.4 78 54.4 81A4.4 4.4 0 0 1 45.6 81C45.6 78 47 75 50 70Z', '#ff8a2a', 1.2)}
        <path d="M40 62L42 98M60 62L58 98M50 62V98" stroke="#2a4a3a" stroke-width="1.4"/>
        ${s('M38 98H62V103H38Z', '#a8d8a0', 1.4)}${s('M44 103H56L53 108H47Z', '#3a6a52', 1.4)}
        <path d="M42.6 66Q43 80 44 94" stroke="#fff" stroke-width="1" opacity=".22" fill="none"/>
      </g>${cbCorners('#a8d8a0')}${cbGloss()}`},
  lr_moth:{name:'Ashen Moth', lvl:38, glow:'#ff9a4a', edge:'#1a0e0c', svg:u => `<defs>${cbBase(u, '#4a3634', '#0e0808', true)}
      <radialGradient id="${u}gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8a3a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a3a" stop-opacity="0"/></radialGradient>
      ${cbFrame(u, '#5a4a48', '#d8b8a0')}
      <g clip-path="url(#${u}in)">
        <circle class="cb-pulse" cx="50" cy="76" r="40" fill="url(#${u}gw)"/>
        ${[[18, 30], [80, 26], [26, 128], [76, 124], [14, 84], [86, 70], [60, 22], [38, 136]].map(([x, y], i) => `<circle class="cb-rune" style="animation-delay:-${i * .6}s" cx="${x}" cy="${y}" r="${i % 3 ? 1 : 1.5}" fill="${i % 2 ? '#ffb070' : '#b8aca8'}"/>`).join('')}
        ${s('M48 70C36 50 20 42 12 48C8 62 18 80 46 80Z', '#7a6058')}${s('M52 70C64 50 80 42 88 48C92 62 82 80 54 80Z', '#7a6058')}
        ${s('M47 82C34 84 20 94 22 108C30 114 42 104 48 90Z', '#5e4a46')}${s('M53 82C66 84 80 94 78 108C70 114 58 104 52 90Z', '#5e4a46')}
        ${ci(28, 60, 7, '#ff8a2a', 1.6)}${ci(28, 60, 3.2, '#2a1008', 1.2)}${ci(72, 60, 7, '#ff8a2a', 1.6)}${ci(72, 60, 3.2, '#2a1008', 1.2)}
        ${ci(32, 100, 3.4, '#ffc060', 1.2)}${ci(68, 100, 3.4, '#ffc060', 1.2)}
        <path d="M16 54Q30 56 44 72M84 54Q70 56 56 72" fill="none" stroke="#3a2a28" stroke-width="1"/>
        ${s('M50 62C54 62 55 70 55 80C55 92 53 100 50 104C47 100 45 92 45 80C45 70 46 62 50 62Z', '#3a2c2a', 1.8)}
        <path d="M46 74H54M46 82H54M46.6 90H53.4" stroke="#6a5450" stroke-width="1"/>
        ${s('M48 62Q42 50 36 48M52 62Q58 50 64 48', 'none', 1.6)}${ci(36, 48, 1.6, '#d8b8a0', 1)}${ci(64, 48, 1.6, '#d8b8a0', 1)}
        <path d="M20 52Q24 48 30 47" stroke="#fff" stroke-width="1" opacity=".18" fill="none"/>
      </g>${cbCorners('#d8b8a0')}${cbGloss()}`},
  lr_tome:{name:'Thornbound Tome', lvl:45, glow:'#c070ff', edge:'#140a20', svg:u => `<defs>${cbBase(u, '#3a1e4e', '#0a0612')}
      <radialGradient id="${u}gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b06aff" stop-opacity=".6"/><stop offset="1" stop-color="#b06aff" stop-opacity="0"/></radialGradient>
      ${cbFrame(u, '#4a3a2a', '#c8a870')}
      <g clip-path="url(#${u}in)">
        <circle class="cb-pulse" cx="50" cy="77" r="38" fill="url(#${u}gw)"/>
        ${s('M26 42H72Q76 42 76 46V112Q76 116 72 116H26Z', '#e8dcc0', 2)}${s('M24 40H70Q74 40 74 44V110Q74 114 70 114H24Z', '#5a2a3a', 2.2)}${s('M24 40H30V114H24Z', '#3a1a26', 1.6)}
        ${s('M36 52H66V102H36Z', 'none', 1.2)}<path d="M38 54H64V100H38Z" fill="none" stroke="#c8a870" stroke-width=".9"/>
        ${s('M14 52L86 104', 'none', 5)}<path d="M14 52L86 104" stroke="#9aa4b4" stroke-width="2.6" stroke-dasharray="4 1.6"/>${s('M86 52L14 104', 'none', 5)}<path d="M86 52L14 104" stroke="#9aa4b4" stroke-width="2.6" stroke-dasharray="4 1.6"/>
        ${s('M44 70H56V86H44Z', '#c8a870', 1.8)}${s('M46.4 70V66A3.6 3.6 0 0 1 53.6 66V70', 'none', 1.8)}<path class="cb-glim" d="M50 74L52.6 78L50 82L47.4 78Z" fill="#d89aff" stroke="${O}" stroke-width=".9"/>
        <path d="M12 30C24 36 18 46 30 40M88 124C76 118 82 108 70 114M14 128C22 120 30 126 36 118M86 28C78 34 72 28 64 36" fill="none" stroke="#2a6a3a" stroke-width="2.6" stroke-linecap="round"/>
        ${[[20, 36], [26, 41], [80, 118], [74, 113], [22, 124], [30, 121], [80, 32], [70, 32]].map(([x, y]) => s(`M${x} ${y}l2 -3l1 3.4z`, '#4aa05a', .8)).join('')}
        <path d="M28 44Q27 70 28 100" stroke="#fff" stroke-width="1" opacity=".16" fill="none"/>
      </g>${cbCorners('#c8a870')}${cbGloss()}`},
  lr_gate:{name:'Voidborn Gate', lvl:60, glow:'#c89aff', edge:'#0a0820', svg:u => `<defs>${cbBase(u, '#1c1650', '#04020c')}
      <linearGradient id="${u}pr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9ae4"/><stop offset=".35" stop-color="#ffd88a"/><stop offset=".65" stop-color="#9affc8"/><stop offset="1" stop-color="#8ad0ff"/></linearGradient>
      <radialGradient id="${u}vd" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#3a2080"/><stop offset=".7" stop-color="#0c0628"/><stop offset="1" stop-color="#020008"/></radialGradient>
      ${cbFrame(u, '#8a6a20', '#ffe08a')}
      <g clip-path="url(#${u}in)">
        ${[[18, 20], [30, 14], [74, 18], [84, 34], [14, 62], [88, 92], [16, 132], [82, 136], [60, 140]].map(([x, y], i) => `<circle class="cb-rune" style="animation-delay:-${i * .7}s" cx="${x}" cy="${y}" r="${i % 3 ? .9 : 1.4}" fill="#e8dcff"/>`).join('')}
        ${s('M24 128V64A26 26 0 0 1 76 64V128Z', '#2a2240', 3)}${s('M30 128V66A20 20 0 0 1 70 66V128Z', 'url(#' + u + 'vd)', 2)}
        <path d="M27 128V64.6A23 23 0 0 1 73 64.6V128" fill="none" stroke="url(#${u}pr)" stroke-width="1.6"/>
        <circle class="cb-pulse" cx="50" cy="88" r="14" fill="#c89aff" opacity=".22"/>
        ${s(star(50, 88, 11, 3.2, 4, -90), '#f4ecff', 1.4)}${[[40, 70], [61, 76], [44, 108], [58, 112], [50, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#c8b8ff"/>`).join('')}
        ${s('M20 128H80V136H20Z', '#c8a040', 1.8)}${s('M14 136H86V145H14Z', '#8a6a20', 1.8)}
        ${s('M44 32L50 22L56 32L50 38Z', '#ffe08a', 1.6)}${ci(50, 30, 2, '#c89aff', 1)}
        ${s('M20 70H24V128H20ZM76 70H80V128H76Z', '#3a3058', 1.4)}
        <path d="M33 70A17 17 0 0 1 44 52" stroke="#fff" stroke-width="1" opacity=".18" fill="none"/>
      </g>${cbCorners('#ffe08a')}${cbGloss()}`},
};

/* ---------------- Lagerfeuer-Deko (Szenen-Skizzen 320x190) ---------------- */
const fire = () => s('M130 170L190 156M130 156L190 170', 'none', 7) + `<path d="M130 170L190 156M130 156L190 170" stroke="#8a5a30" stroke-width="4" stroke-linecap="round"/>`
  + s('M160 106C172 120 180 130 180 144A20 20 0 0 1 140 144C140 134 146 126 152 120C153 128 156 132 160 133C157 124 158 114 160 106Z', '#ff8a2a') + s('M160 132C166 138 169 142 169 147A9 9 0 0 1 151 147C151 142 154 138 160 132Z', '#ffe08a', 1.6);
const ground = u => `<defs><radialGradient id="${u}fg" cx=".5" cy=".82" r=".6"><stop offset="0" stop-color="#ff9a3a" stop-opacity=".35"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient><linearGradient id="${u}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1430"/><stop offset="1" stop-color="#2a1e3a"/></linearGradient></defs>
  <rect width="320" height="190" fill="url(#${u}sk)"/><path d="M0 120L30 96L52 112L80 84L108 110L140 92L176 108L210 86L240 104L272 90L300 108L320 98V190H0Z" fill="#161026"/>
  <path d="M0 156Q160 138 320 156V190H0Z" fill="#2a2036" stroke="${O}" stroke-width="2"/><rect width="320" height="190" fill="url(#${u}fg)"/>`;
const CAMP = [
  {id:'lanterns', name:'Hanging Lanterns', lvl:34, desc:'Two poles with a rope of small lanterns over the camp. They sway slowly.', art:() =>
    s('M40 160L46 40', 'none', 6) + `<path d="M40 160L46 40" stroke="#6a4a2a" stroke-width="3.4" stroke-linecap="round"/>` + s('M280 160L274 40', 'none', 6) + `<path d="M280 160L274 40" stroke="#6a4a2a" stroke-width="3.4" stroke-linecap="round"/>`
    + `<path d="M46 44Q160 86 274 44" fill="none" stroke="#c8b48a" stroke-width="1.6"/>`
    + [[86, 58], [124, 66.6], [160, 69.6], [196, 66.6], [234, 58]].map(([x, y], i) => `<g class="lr-sway" style="animation-delay:-${i * .5}s;transform-origin:${x}px ${y}px"><path d="M${x} ${y}V${y + 6}" stroke="#c8b48a" stroke-width="1.2"/>${s(`M${x - 6} ${y + 6}H${x + 6}L${x + 5} ${y + 20}H${x - 5}Z`, i % 2 ? '#ffb850' : '#ffd070', 1.6)}<circle cx="${x}" cy="${y + 13}" r="9" fill="#ffc860" opacity=".18"/>${s(`M${x - 7} ${y + 20}H${x + 7}V${y + 23}H${x - 7}Z`, '#5a3a20', 1.3)}</g>`).join('')},
  {id:'totems', name:'Bone Totems', lvl:42, desc:'Two totems with a skull, feathers and a small ember in the eyes.', art:() =>
    [[56, 1], [264, -1]].map(([x, f]) => s(`M${x} 162V74`, 'none', 7) + `<path d="M${x} 162V74" stroke="#6a4a2a" stroke-width="4" stroke-linecap="round"/>`
      + s(`M${x - 13} 64C${x - 13} 52 ${x + 13} 52 ${x + 13} 64C${x + 13} 70 ${x + 10} 73 ${x + 8} 74V80H${x - 8}V74C${x - 10} 73 ${x - 13} 70 ${x - 13} 64Z`, '#ece2cc', 2)
      + `<circle class="lr-ember" cx="${x - 5}" cy="65" r="2.6" fill="#ff8a2a"/><circle class="lr-ember" cx="${x + 5}" cy="65" r="2.6" fill="#ff8a2a"/>`
      + s(`M${x - 3} 98L${x - 22 * f} 118L${x - 18 * f} 100Z`, '#c8302a', 1.4) + s(`M${x + 3} 100L${x + 16 * f} 124L${x + 18 * f} 104Z`, '#2a6ac8', 1.4) + s(`M${x - 8} 92H${x + 8}V98H${x - 8}Z`, '#a8682e', 1.4)).join('')},
  {id:'ravens', name:'Raven Perch', lvl:51, desc:'A dead tree behind the fire. Two ravens watch, one blinks now and then.', art:() =>
    s('M246 164C244 130 250 100 242 70M244 110C228 100 216 98 204 88M246 92C258 82 270 80 280 70M242 76C236 64 238 52 232 44', 'none', 8) + `<path d="M246 164C244 130 250 100 242 70M244 110C228 100 216 98 204 88M246 92C258 82 270 80 280 70M242 76C236 64 238 52 232 44" fill="none" stroke="#4a3a3a" stroke-width="5" stroke-linecap="round"/>`
    + [[214, 86, 1], [270, 72, -1]].map(([x, y, f]) => `<g transform="translate(${x} ${y}) scale(1.5) translate(${-x} ${-y})">` + s(`M${x - 10 * f} ${y}C${x - 12 * f} ${y - 12} ${x + 2 * f} ${y - 18} ${x + 6 * f} ${y - 12}L${x + 14 * f} ${y - 12}L${x + 7 * f} ${y - 8}C${x + 8 * f} ${y - 2} ${x + 2 * f} ${y} ${x - 10 * f} ${y}Z`, '#1e1a2a', 1.8)
      + s(`M${x - 8 * f} ${y}L${x - 18 * f} ${y + 6}L${x - 6 * f} ${y + 2}Z`, '#1e1a2a', 1.4) + `<circle class="lr-blink" cx="${x + 3 * f}" cy="${y - 11}" r="1.4" fill="#ffd060"/></g>`).join('')},
  {id:'wisps', name:'Spirit Wisps', lvl:57, desc:'Three pale wisps circle the camp slowly and glow brighter when a hero rests.', art:() =>
    [[70, 70, '#8af0d0'], [244, 60, '#a8c8ff'], [130, 44, '#c8a8ff']].map(([x, y, c], i) => `<g class="lr-float" style="animation-delay:-${i * 1.3}s"><g transform="translate(${x} ${y}) scale(1.7) translate(${-x} ${-y})"><circle cx="${x}" cy="${y}" r="16" fill="${c}" opacity=".16"/>`
      + s(`M${x} ${y - 13}C${x + 8} ${y - 4} ${x + 9} ${y + 2} ${x + 6} ${y + 7}C${x + 3} ${y + 11} ${x - 3} ${y + 11} ${x - 6} ${y + 7}C${x - 8} ${y + 3} ${x - 6} ${y - 3} ${x - 2} ${y - 6}C${x - 2} ${y - 2} ${x} ${y} ${x + 1} ${y - 1}C${x} ${y - 6} ${x - 1} ${y - 9} ${x} ${y - 13}Z`, c, 1.6)
      + `<circle cx="${x - 2}" cy="${y + 3}" r="1.2" fill="${O}"/><circle cx="${x + 2.4}" cy="${y + 3}" r="1.2" fill="${O}"/></g></g>`).join('')},
];
const CAMP_ICO = {
  lanterns:() => s('M10 4V9', 'none', 1.6) + s('M5 9H15L14 26H6Z', '#ffd070', 2) + s('M7.6 12H12.4L12 23H8Z', '#fff2b8', 1.1) + s('M4 26H16V29H4Z', '#5a3a20', 1.4) + s('M6 7H14L12.6 4.4H7.4Z', '#5a3a20', 1.3),
  totems:() => s('M10 14V31', 'none', 4.4) + '<path d="M10 14V31" stroke="#6a4a2a" stroke-width="2.4" stroke-linecap="round"/>' + s('M2.6 9C2.6 2.4 17.4 2.4 17.4 9C17.4 12 15.6 13.6 14.4 14.2V17H5.6V14.2C4.4 13.6 2.6 12 2.6 9Z', '#ece2cc', 1.8) + '<circle cx="7.2" cy="9.4" r="1.8" fill="#ff8a2a"/><circle cx="12.8" cy="9.4" r="1.8" fill="#ff8a2a"/>' + s('M10 20L3 27L4.6 20Z', '#c8302a', 1.2),
  ravens:() => s('M1 26C8 24 14 26 19 22', 'none', 3.6) + '<path d="M1 26C8 24 14 26 19 22" stroke="#4a3a3a" stroke-width="2" fill="none" stroke-linecap="round"/>' + s('M4 23C2 14 9 8 13 11L19 11L13.6 14.4C14.6 19 11 23 4 23Z', '#4a4466', 1.6) + s('M5 22L0 27L6.4 24Z', '#4a4466', 1.2) + '<circle cx="11.4" cy="12.6" r="1.2" fill="#ffd060"/>',
  wisps:() => '<circle cx="10" cy="16" r="9" fill="#c8a8ff" opacity=".2"/>' + s('M10 4C15 10 16 14 14 18C12 21 8 21 6 18C4.6 15.6 5.6 12 8 10C8 13 9 14 10 13.4C9.4 10 9.4 7 10 4Z', '#c8a8ff', 1.6) + '<circle cx="8.6" cy="16" r="1" fill="#1a0f22"/><circle cx="11.6" cy="16" r="1" fill="#1a0f22"/>',
};
const campIcon = (id, z = 32) => `<svg viewBox="-2 0 24 32" width="${Math.round(z * .8)}" height="${z}" style="overflow:visible">${CAMP_ICO[id]()}</svg>`;
const campSvg = (c, w = 320) => { const u = uid(); return `<svg viewBox="0 0 320 190" width="${w}" height="${Math.round(w * 190 / 320)}">${ground(u)}${c.art()}${fire()}</svg>`; };

/* ---------------- Wegwahl-Marker (Token 60x60 auf Wegpunkt) ---------------- */
const MARKERS = [
  {id:'banner', name:'Company Banner', lvl:37, desc:'A pennant in your player color marks the node your party stands on.', art:c =>
    s('M22 54V8', 'none', 5) + `<path d="M22 54V8" stroke="#8a5a30" stroke-width="2.6" stroke-linecap="round"/>` + ci(22, 7, 2.6, '#f0c040', 1.4)
    + `<g class="lr-flap" style="transform-origin:23px 18px">${s('M23 10H48L42 18.5L48 27H23Z', c, 2)}${s('M29 15H37L33 22Z', '#fff4d8', 1.1)}</g>`},
  {id:'wisp', name:"Will-o'-Wisp", lvl:47, desc:'A small flame floats above the current node and drifts ahead along the chosen path.', art:() =>
    `<circle cx="30" cy="26" r="16" fill="#7af0e0" opacity=".16"/><g class="lr-float">` + s('M30 6C38 15 41 21 41 27A11 11 0 0 1 19 27C19 22 22 18 25 15C26 19 28 21 30 21.6C28.6 16 29 11 30 6Z', '#5ad8d0', 2)
    + s('M30 21C33 24.6 34.6 27 34.6 29.4A4.6 4.6 0 0 1 25.4 29.4C25.4 27 27 24.6 30 21Z', '#e8fff8', 1.3) + `</g>`},
  {id:'wolf', name:'Shadow Wolf', lvl:55, desc:'A wolf head token. In co-op each player can show a different token.', art:() =>
    s('M12 12L22 20H38L48 12L46 30C46 40 39 48 30 52C21 48 14 40 14 30Z', '#6a6494', 2.2) + s('M14 13.6L19.6 19L15 24ZM46 13.6L40.4 19L45 24Z', '#8a84b4', 1.3) + s('M22 34L30 38L38 34L36 44L30 48L24 44Z', '#4a4470', 1.3)
    + s('M24 40L30 46L36 40L33 38H27Z', '#1a1426', 1.4) + s('M20 29L27 31L22 33Z', '#ffd060', 1.3) + s('M40 29L33 31L38 33Z', '#ffd060', 1.3) + gl('M17 26Q18 20 22 19', .22)},
];
const markerSvg = (m, col = '#d84a6a', size = 60) => `<svg viewBox="0 0 60 60" width="${size}" height="${size}" style="overflow:visible">${m.art(col)}</svg>`;

/* ---------------- Titel ---------------- */
const TITLES = [
  [26, 'Deepwalker', 'Has gone further down than most.'], [29, 'Lanternbearer', 'Carries light where others stop.'], [30, 'Ember-Sworn', 'Comes with the Bronze frame.'],
  [32, 'Gravewarden', 'Keeps the dead where they belong.'], [35, 'Tidebreaker', 'Has stood against the drowned tide.'], [40, 'Moon-Sworn', 'Comes with the Silver frame.'],
  [41, 'Oathless', 'Bound to no crown and no god.'], [44, 'Hollow-Eyed', 'Has looked into the abyss too long.'], [48, 'Ashborn', 'Rose again from the embers.'],
  [50, 'Abyss-Sworn', 'Comes with the Gold frame.'], [53, 'Bane of Crowns', 'Kings and queens of the deep fear this name.'], [59, 'Starless', 'Walks where no star shines.'],
  [60, 'Voidborn', 'Comes with the Prismatic frame.'],
  [65, 'the Unending', 'Endless title.'], [75, 'Deathless', 'Endless title.'], [85, 'Keeper of the Deep', 'Endless title.'], [95, 'Pale Sovereign', 'Endless title.'],
  [105, 'Eater of Stars', 'Endless title.'], [115, 'the Eternal', 'From here on every 10 levels: the Eternal II, III …'],
];

/* ---------------- Belohnungstabelle ---------------- */
const SYM = id => SYMBOLS.find(x => x.id === id);
const R = (lvl, kind, ref, name, big) => ({lvl, kind, ref, name, big:!!big});
const TABLE = [
  [R(26, 'title', 'Deepwalker', 'Deepwalker')], [R(27, 'symbol', 'ember', 'Ember Sigil')], [R(28, 'back', 'lr_lantern', 'Sunken Lantern')], [R(29, 'title', 'Lanternbearer', 'Lanternbearer')],
  [R(30, 'frame', 'bronze', 'Bronze frame', 1), R(30, 'title', 'Ember-Sworn', 'Ember-Sworn')], [R(31, 'symbol', 'moonfang', 'Moonfang')], [R(32, 'title', 'Gravewarden', 'Gravewarden')],
  [R(33, 'symbol', 'key', 'Rusted Key')], [R(34, 'camp', 'lanterns', 'Hanging Lanterns')], [R(35, 'title', 'Tidebreaker', 'Tidebreaker')], [R(36, 'symbol', 'raven', 'Raven Skull')],
  [R(37, 'marker', 'banner', 'Company Banner')], [R(38, 'back', 'lr_moth', 'Ashen Moth')], [R(39, 'symbol', 'candle', 'Black Candle')],
  [R(40, 'frame', 'silver', 'Silver frame', 1), R(40, 'title', 'Moon-Sworn', 'Moon-Sworn')], [R(41, 'title', 'Oathless', 'Oathless')], [R(42, 'camp', 'totems', 'Bone Totems')],
  [R(43, 'symbol', 'blade', 'Broken Blade')], [R(44, 'title', 'Hollow-Eyed', 'Hollow-Eyed')], [R(45, 'back', 'lr_tome', 'Thornbound Tome')], [R(46, 'symbol', 'rose', 'Thorned Rose')],
  [R(47, 'marker', 'wisp', "Will-o'-Wisp")], [R(48, 'title', 'Ashborn', 'Ashborn')], [R(49, 'symbol', 'crownskull', 'Crowned Skull')],
  [R(50, 'frame', 'gold', 'Gold frame', 1), R(50, 'title', 'Abyss-Sworn', 'Abyss-Sworn')], [R(51, 'camp', 'ravens', 'Raven Perch')], [R(52, 'symbol', 'eye', "Watcher's Eye")],
  [R(53, 'title', 'Bane of Crowns', 'Bane of Crowns')], [R(54, 'symbol', 'kraken', 'Kraken Coil')], [R(55, 'marker', 'wolf', 'Shadow Wolf')], [R(56, 'symbol', 'hourglass', 'Shattered Hourglass')],
  [R(57, 'camp', 'wisps', 'Spirit Wisps')], [R(58, 'symbol', 'voidstar', 'Void Star')], [R(59, 'title', 'Starless', 'Starless')],
  [R(60, 'frame', 'prism', 'Prismatic frame', 1), R(60, 'title', 'Voidborn', 'Voidborn'), R(60, 'back', 'lr_gate', 'Voidborn Gate')],
];
const KIND_NAME = {title:'Title', symbol:'Profile symbol', back:'Card back', frame:'Avatar frame', camp:'Campfire decor', marker:'Map marker', star:'Frame star'};

window.LR = {O, s, gl, ci, uid, star, SYMBOLS, SYM, symbolSvg, FRAMES, frameSvg, symInFrame, BACKS, CAMP, campSvg, campIcon, MARKERS, markerSvg, TITLES, TABLE, KIND_NAME};
})();
