/* ===== 08.12. Options-Bilder der aelteren Events neu (Grafiker) =====
   Massstab: c30/ev_art_0812.js (Fairy Ring / Sleepless Bell / Glass Storm). Liste: tools/evoptart_2026-12-08.md.
   Stil: flach, kraeftige Farben, dunkle Kontur, Verlaeufe in 2-3 Stufen, Glanz nur als feine schwache Linie.
   Ersetzt EVI-Schluessel (64x64) der Events Heartwood Spring, Bloodroot Altar, Spirit Hunt, Snared Stag, Dark Bargain, Hollow Manor,
   Ferryman's Toll, Crimson Embrace, Collapsing Mine, Crystal Golem, Avalanche, Oasis, Djinn, Caravan, Quicksand.
   Neu: caravanRob (statt doppeltem 'rob'), qsNomad (statt doppeltem 'rope' bei "Call for help"), arenaEasy/Medium/Hard (statt Karten-Tuer-Symbolen). */
const EVOA = (() => {
const O = '#1a0e14';
const n = v => Math.round(v * 10) / 10;
const s64 = b => `<svg viewBox="0 0 64 64" width="64" height="64">${DF}${b}</svg>`;
const G = (id, a, b, c, vert = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
const RG = (id, a, b, op = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}" stop-opacity="${op}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>`;
const DF = `<defs>${G('eoRed', '#ff6a6a', '#d01a2a', '#7a0a14')}${G('eoGold', '#ffe27a', '#e8a838', '#a8681c')}${G('eoSilver', '#ffffff', '#c8d0dc', '#7a8494')}`
  + `${G('eoCopper', '#ffb478', '#d0703a', '#8a3a1a')}${G('eoSteel', '#f4f6fa', '#aab2be', '#5a6270')}${G('eoWood', '#c88a50', '#8a5228', '#5a3018')}`
  + `${G('eoStone', '#a8a6c0', '#6a6884', '#44425a')}${G('eoGreen', '#9affa8', '#3ac85a', '#1a6a2a')}${G('eoWater', '#c8f8ff', '#4ac0f0', '#1a6aa8')}`
  + `${G('eoViolet', '#dab0ff', '#9a5ae0', '#4a1e8a')}${G('eoPaper', '#fff6dc', '#ead2a2', '#b89a68')}${G('eoSand', '#ffe4a8', '#e8b060', '#b07830')}`
  + `${G('eoFur', '#d8d4e0', '#9a96a8', '#5a5668')}${G('eoBrown', '#d89a5a', '#9a5a2a', '#5a3014')}${G('eoTeal', '#a8fff0', '#3ac8b0', '#1a6a68')}`
  + `${G('eoWine', '#ff5a7a', '#b0102a', '#5a0414')}${G('eoWhite', '#ffffff', '#e2eaf4', '#a8b8cc')}${G('eoNight', '#3a2e6a', '#1a1438')}`
  + `${G('eoWolf', '#ff9a8a', '#e0503e', '#8a2418')}${G('eoBear', '#a8c8ff', '#5a86e0', '#2a3e8a')}${G('eoSnake', '#b8ff7a', '#4ac83a', '#1a6a1e')}`
  + `${G('eoBlue', '#c8e4ff', '#4a90f0', '#1a3e9a')}${G('eoOrange', '#ffd08a', '#ff8a2a', '#b0400a')}${G('eoIce', '#f0fcff', '#9ae4ff', '#3a9ad0')}`
  + `${G('eoSnow', '#ffffff', '#dceaf8', '#9ab4d0')}${G('eoGlass', '#e8fbff', '#9ad8f0', '#4a90b0')}${G('eoDark', '#5a4a6a', '#2a2036')}`
  + `${RG('eoGlG', '#d8ffb0', '#6aff9a', .9)}${RG('eoGlY', '#fff0a0', '#ffb030', .9)}${RG('eoGlR', '#ff9a9a', '#ff2a3a', .8)}${RG('eoGlV', '#e8c8ff', '#a86aff', .85)}`
  + `${RG('eoGlB', '#d0f0ff', '#5ab0ff', .85)}${RG('eoGlT', '#c8fff4', '#3ae8c8', .85)}</defs>`;
const P = (d, f, w = 2.4, x = '') => `<path d="${d}" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
const L = (d, c, w = 2, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const C = (x, y, r, f, w = 2, a = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${O}" stroke-width="${w}"` : ''}${a}/>`;
const E = (x, y, rx, ry, f, w = 2, a = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${w ? ` stroke="${O}" stroke-width="${w}"` : ''}${a}/>`;
const R = (x, y, w, h, r, f, sw = 2.2, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${O}" stroke-width="${sw}"${a}/>`;
const gl = d => `<path d="${d}" stroke="#fff" stroke-width="1.3" fill="none" opacity=".32" stroke-linecap="round"/>`;
const glow = (x, y, r, id, op = .6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id})" opacity="${op}"/>`;
const sp = (x, y, r, c = '#fff6c0') => `<path d="M${x} ${y - r} L${n(x + r * .25)} ${n(y - r * .25)} L${x + r} ${y} L${n(x + r * .25)} ${n(y + r * .25)} L${x} ${y + r} L${n(x - r * .25)} ${n(y + r * .25)} L${x - r} ${y} L${n(x - r * .25)} ${n(y - r * .25)}Z" fill="${c}"/>`;
const drop = (x, y, r, f = 'url(#eoRed)', w = 2) => `<path d="M${x} ${n(y - r * 1.7)} Q${n(x + r * 1.05)} ${n(y - r * .3)} ${n(x + r)} ${n(y + r * .3)} A${r} ${r} 0 0 1 ${n(x - r)} ${n(y + r * .3)} Q${n(x - r * 1.05)} ${n(y - r * .3)} ${x} ${n(y - r * 1.7)}Z" fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>`
  + `<path d="M${n(x - r * .45)} ${n(y - r * .1)} Q${n(x - r * .5)} ${n(y + r * .4)} ${n(x - r * .15)} ${n(y + r * .7)}" stroke="#fff" stroke-width="1.1" fill="none" opacity=".5" stroke-linecap="round"/>`;
const gem = (x, y, r, c, w = 2) => `<path d="M${x} ${y - r} L${x + r} ${n(y - r * .2)} L${x} ${y + r} L${x - r} ${n(y - r * .2)}Z" fill="${c}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>`
  + `<path d="M${x - r} ${n(y - r * .2)} H${x + r} M${x} ${y - r} L${n(x - r * .38)} ${n(y - r * .2)} L${x} ${y + r} L${n(x + r * .38)} ${n(y - r * .2)}Z" stroke="#fff" stroke-width="1" fill="none" opacity=".45"/>`;
const coinF = (x, y, r, f, rim) => C(x, y, r, f, 2.2) + `<circle cx="${x}" cy="${y}" r="${n(r * .74)}" fill="none" stroke="${rim}" stroke-width="1.6"/>` + gl(`M${n(x - r * .6)} ${n(y - r * .2)} Q${n(x - r * .5)} ${n(y - r * .62)} ${n(x - r * .1)} ${n(y - r * .72)}`);
const coinS = (x, y, r) => E(x, y, r, n(r * .42), '#b8862a', 1.6) + E(x, n(y - r * .22), r, n(r * .42), '#ffd23a', 1.6) + `<ellipse cx="${x}" cy="${n(y - r * .22)}" rx="${n(r * .55)}" ry="${n(r * .2)}" fill="none" stroke="#c8902a" stroke-width="1"/>`;
const card = (x, y, w, h, rot, f = 'url(#eoViolet)', inner = '') => `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">${R(x, y, w, h, 3, f, 2.4)}<rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${n(h * .46)}" rx="2" fill="#fff" opacity=".22"/>${inner}</g>`;
const smoke = (d, c = '#c89aff') => `<path d="${d}" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".5"/><path d="${d}" stroke="#f0e0ff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".55"/>`;
const dagger = (x, y, rot, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${P('M0 -22 L4 -6 L4 0 L-4 0 L-4 -6Z', 'url(#eoSteel)', 2)}${gl('M-1.4 -16 L-1.6 -3')}`
  + `${R(-8, 0, 16, 4, 2, 'url(#eoGold)', 2)}${R(-2.6, 4, 5.2, 10, 2, '#6a3a5a', 2)}${C(0, 16, 2.8, '#c01a3a', 1.8)}</g>`;
/* Tuer im Steinbogen (Hollow Manor) */
const door = (inner, light) => P('M10 60 V22 Q10 6 32 6 Q54 6 54 22 V60Z', 'url(#eoStone)', 2.4) + P('M15 60 V24 Q15 11 32 11 Q49 11 49 24 V60Z', 'url(#eoWood)', 2.2)
  + L('M24 13 V60 M32 11 V60 M40 13 V60', '#5a3018', 1.6) + L('M15 30 H49 M15 48 H49', '#3a1e0c', 2.2) + C(43, 40, 2.4, 'url(#eoGold)', 1.6)
  + (light ? `<path d="M15 58 H49 L52 62 H12Z" fill="${light}" opacity=".9"/>` : '') + inner + `<path d="M8 61 H56" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`;

const I = {};
/* ---------- Heartwood Spring ---------- */
I.well = s64(glow(32, 30, 26, 'eoGlG', .55)
  + P('M4 54 Q6 40 16 38 Q22 30 32 34 Q42 30 48 38 Q58 40 60 54 Q32 62 4 54Z', 'url(#eoWood)', 2.4)
  + L('M10 50 Q14 44 20 43 M54 50 Q50 44 44 43', '#5a3018', 1.6)
  + E(32, 47, 19, 6.5, 'url(#eoTeal)', 2.2) + `<ellipse cx="32" cy="46" rx="13" ry="3.6" fill="#d8fff4" opacity=".55"/>`
  + `<ellipse cx="32" cy="46" rx="8" ry="2.2" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/>`
  + drop(32, 22, 6.5, 'url(#eoGreen)', 2.2) + sp(16, 18, 3.4, '#eaffd0') + sp(49, 14, 2.8, '#eaffd0') + sp(44, 28, 2, '#fff'));
I.heartwood = s64(glow(32, 28, 24, 'eoGlR', .45)
  + P('M28 62 L29 44 L35 44 L36 62Z', 'url(#eoWood)', 2.2) + P('M29 56 Q20 58 14 62 M35 56 Q44 58 50 62', 'none', 2.2)
  + P('M32 46 Q8 34 10 18 Q14 6 26 10 Q30 12 32 17 Q34 12 38 10 Q50 6 54 18 Q56 34 32 46Z', 'url(#eoRed)', 2.6)
  + L('M32 40 Q26 30 22 24 M32 40 Q38 30 44 22 M32 40 V22', '#7a0a14', 1.6, ' opacity=".55"') + gl('M16 18 Q18 12 24 12')
  + P('M32 17 Q30 8 22 5 Q26 13 32 17Z', 'url(#eoGreen)', 1.8) + P('M33 16 Q40 6 48 7 Q42 14 33 16Z', 'url(#eoGreen)', 1.8)
  + `<text x="46" y="44" font-family="Georgia,serif" font-size="13" font-weight="bold" fill="#eaffd0" stroke="${O}" stroke-width="2.6" paint-order="stroke">+</text>`);
I.prune = s64(card(10, 12, 26, 38, -10) + `<g transform="rotate(-10 23 31)"><path d="M14 26 l18 0" stroke="${O}" stroke-width="1" opacity=".0"/></g>`
  + card(28, 18, 24, 36, 14, 'url(#eoViolet)') + `<path d="M24 8 L40 60" stroke="#fff4c0" stroke-width="2.4" stroke-dasharray="3 3" opacity=".9"/>`
  + `<g transform="rotate(-30 34 30)">${P('M30 8 L34 32 L30 34Z', 'url(#eoSteel)', 2)}${P('M38 8 L34 32 L38 34Z', 'url(#eoSteel)', 2)}${C(34, 32, 2, '#5a6270', 1.4)}`
  + `${P('M30 34 Q22 40 24 48 Q30 48 32 38Z', '#3ac85a', 2)}${P('M38 34 Q46 40 44 48 Q38 48 36 38Z', '#3ac85a', 2)}</g>` + sp(52, 10, 3));
/* ---------- Bloodroot Altar: Dolch, Blutstropfen, Edelstein in Seltenheitsfarbe ---------- */
const cut = (k, col) => s64(glow(44, 44, 20, 'eoGlR', .35)
  + P('M4 58 Q10 50 20 52 Q28 46 36 52 Q48 48 60 58Z', 'url(#eoDark)', 2.2) + L('M10 56 Q16 52 22 54 M40 54 Q48 51 54 56', '#7a1a2a', 1.6)
  + dagger(22, 28, -38, 1.05 + k * .03)
  + [[30, 34, 4.2], [18, 46, 3.6], [36, 22, 3.4], [10, 34, 3]].slice(0, k).map(([x, y, r]) => drop(x, y, r + k * .3)).join('')
  + gem(46, 44, 7 + k * 1.6, col, 2.2) + sp(56, 30, 2.4 + k * .4));
I.cut1 = cut(1, '#3ad86a'); I.cut2 = cut(2, '#4a90f0'); I.cut3 = cut(3, '#b06aff');
I.cut4 = s64(glow(32, 32, 28, 'eoGlR', .5)
  + P('M32 58 Q4 40 6 22 Q10 6 24 10 Q30 12 32 18 Q34 12 40 10 Q54 6 58 22 Q60 40 32 58Z', 'url(#eoWine)', 2.6) + gl('M12 22 Q14 14 22 13')
  + dagger(40, 18, 32, .95) + drop(26, 34, 5) + drop(18, 44, 3.4) + gem(46, 46, 10, '#ff9a1a', 2.4) + sp(56, 34, 3.4) + sp(8, 12, 2.6));
/* ---------- Spirit Hunt: Geister mit Leuchtsaum ---------- */
const spirit = (inner, gid) => s64(glow(32, 32, 30, gid, .55) + inner);
I.wolf = spirit(P('M32 58 L22 46 L14 44 L10 12 L24 22 Q32 19 40 22 L54 12 L50 44 L42 46Z', 'url(#eoWolf)', 2.6)
  + P('M14 16 L22 24 L16 30Z', '#8a2418', 1.6) + P('M50 16 L42 24 L48 30Z', '#8a2418', 1.6)
  + P('M24 40 Q32 36 40 40 L36 52 L32 56 L28 52Z', '#ffd0c0', 2) + P('M28 44 Q32 42 36 44 Q34 48 32 48 Q30 48 28 44Z', O, 1)
  + P('M18 32 L28 34 L24 37Z', '#ffe24a', 1.6) + P('M46 32 L36 34 L40 37Z', '#ffe24a', 1.6) + L('M20 26 L28 30 M44 26 L36 30', O, 2)
  + gl('M14 18 L16 36') + sp(54, 50, 2.6, '#ffd0c0'), 'eoGlR');
I.bear = spirit(C(16, 18, 7, 'url(#eoBear)', 2.4) + C(48, 18, 7, 'url(#eoBear)', 2.4) + C(16, 18, 3.2, '#2a3e8a', 0) + C(48, 18, 3.2, '#2a3e8a', 0)
  + P('M32 56 Q10 56 9 36 Q9 16 32 16 Q55 16 55 36 Q54 56 32 56Z', 'url(#eoBear)', 2.6)
  + E(32, 44, 11, 8.5, '#dceaff', 2) + P('M27 39 Q32 36 37 39 Q36 43 32 44 Q28 43 27 39Z', O, 1) + L('M32 44 V48 M28 50 Q32 52 36 50', O, 1.8)
  + C(23, 31, 2.6, '#ffe24a', 1.4) + C(41, 31, 2.6, '#ffe24a', 1.4) + L('M18 26 L26 28 M46 26 L38 28', O, 2) + gl('M14 34 Q14 24 22 20') + sp(56, 52, 2.6, '#dceaff'), 'eoGlB');
/* 08.12. (Nutzer): klare S-Form, Schwanz unten links, Kopf oben rechts */
I.serpent = spirit(P('M7.1 58.6C8.9 58.6 14.1 59.4 18.4 58.6C22.7 57.8 28.5 56.1 33 53.9C37.5 51.7 43.4 48.8 45.3 45.3C47.1 41.8 46.5 35.8 44.1 32.9C41.8 30 35 29.3 31.1 27.8C27.1 26.4 22.3 25.4 20.3 24.1C18.2 22.8 18.2 21.4 18.8 20C19.4 18.6 21.4 16.7 23.9 15.8C26.4 14.9 32.2 14.7 33.8 14.4L32.2 5.6C30.2 6 23.6 6.1 20.1 8.2C16.6 10.3 11.9 14.4 11.2 18C10.4 21.6 12.8 27.2 15.7 29.9C18.7 32.6 24.9 33 28.9 34.2C33 35.4 37.9 35.7 39.9 37.1C41.8 38.5 42.2 40.5 40.7 42.7C39.3 44.8 34.8 47.9 31 50.1C27.1 52.2 21.6 54.2 17.6 55.4C13.6 56.6 8.7 57.1 6.9 57.4Z', 'url(#eoSnake)', 2.4)
  + L('M32 52C33.8 50.7 41.3 46.8 43 44C44.7 41.2 44.2 37.2 42 35C39.8 32.8 34 32.3 30 31C26 29.7 20.5 29 18 27C15.5 25 14.3 21.5 15 19C15.7 16.5 20.8 13.2 22 12', '#eaffb0', 1.3, ' opacity=".5" stroke-dasharray="2.5 2.5"')
  + P('M30 4.5 Q42 1 51 6.5 Q56 10 51 14 Q42 18.5 30 15.5Z', 'url(#eoSnake)', 2.4) + L('M33 7 Q41 4 48 7', '#eaffb0', 1.2, ' opacity=".45"')
  + C(43, 8.8, 2.2, '#ffe24a', 1.2) + L('M43 7.6 V10', O, 1) + C(52, 9.5, .7, O, 0) + L('M50 13.5 Q44 15 38 14', O, 1.1)
  + L('M55.5 11 L60 11 M60 11 L62.5 8.5 M60 11 L62.5 13.5', '#ff3a3a', 1.6) + sp(54, 50, 2.6, '#eaffb0'), 'eoGlG');
I.falcon = spirit(P('M32 30 Q20 14 4 20 Q10 26 12 30 Q6 32 6 36 Q16 34 22 38 Q18 42 20 44 Q28 40 32 42Z', 'url(#eoGold)', 2.4)
  + P('M32 30 Q44 14 60 20 Q54 26 52 30 Q58 32 58 36 Q48 34 42 38 Q46 42 44 44 Q36 40 32 42Z', 'url(#eoGold)', 2.4)
  + L('M10 24 Q18 24 24 30 M54 24 Q46 24 40 30', '#8a5a14', 1.6) + P('M26 40 Q32 60 38 40 L36 54 L32 60 L28 54Z', 'url(#eoBrown)', 2.2)
  + P('M25 30 Q25 16 32 16 Q39 16 39 30 Q39 42 32 44 Q25 42 25 30Z', 'url(#eoBrown)', 2.4) + E(32, 34, 4.5, 7, '#fff0d0', 0)
  + P('M29 24 L35 24 L32 30Z', '#ffd23a', 1.6) + C(28.5, 21.5, 1.8, '#ffe24a', 1.2) + C(35.5, 21.5, 1.8, '#ffe24a', 1.2) + gl('M8 22 Q16 18 24 22') + sp(52, 50, 2.6), 'eoGlY');
/* ---------- Snared Stag ---------- */
I.free = s64(glow(32, 28, 26, 'eoGlB', .45)
  + L('M22 26 Q14 18 16 6 M16 14 Q10 12 8 6 M18 20 Q10 20 6 16', O, 5) + L('M22 26 Q14 18 16 6 M16 14 Q10 12 8 6 M18 20 Q10 20 6 16', '#f4ead8', 2.6)
  + L('M42 26 Q50 18 48 6 M48 14 Q54 12 56 6 M46 20 Q54 20 58 16', O, 5) + L('M42 26 Q50 18 48 6 M48 14 Q54 12 56 6 M46 20 Q54 20 58 16', '#f4ead8', 2.6)
  + P('M16 30 L24 26 M48 30 L40 26', 'none', 0) + P('M14 28 Q18 24 24 27 L22 33Z', 'url(#eoWhite)', 2) + P('M50 28 Q46 24 40 27 L42 33Z', 'url(#eoWhite)', 2)
  + P('M32 52 Q24 50 22 40 Q20 30 24 26 Q32 22 40 26 Q44 30 42 40 Q40 50 32 52Z', 'url(#eoWhite)', 2.6) + C(32, 50, 2.6, O, 0)
  + C(27, 34, 1.8, O, 0) + C(37, 34, 1.8, O, 0) + gl('M25 30 Q24 38 27 44')
  + L('M14 56 Q22 60 28 54', '#8a6a3a', 3) + L('M50 56 Q42 60 36 54', '#8a6a3a', 3) + L('M28 54 l2 -3 M28 54 l3 1 M36 54 l-2 -3 M36 54 l-3 1', '#c8a878', 1.4)
  + sp(10, 44, 2.6, '#dceaff') + sp(56, 42, 2.2, '#dceaff'));
I.trophy = s64(glow(32, 30, 26, 'eoGlY', .4)
  + P('M20 22 Q12 14 14 4 M15 12 Q9 10 7 5 M42 22 Q50 14 48 4 M47 12 Q53 10 55 5', 'none', 4.6) + L('M20 22 Q12 14 14 4 M15 12 Q9 10 7 5 M42 22 Q50 14 48 4 M47 12 Q53 10 55 5', '#f4ead8', 2.4)
  + P('M18 20 H44 L40 44 Q31 50 22 44Z', 'url(#eoWood)', 2.6) + L('M22 26 H40', '#5a3018', 1.6) + gl('M22 24 L25 40')
  + coinF(31, 34, 7, 'url(#eoGold)', '#a8681c') + gem(14, 50, 6, '#3ad86a') + coinS(46, 54, 7) + coinS(38, 58, 6));
I.rob = s64(P('M22 30 Q18 24 22 20 L42 20 Q46 24 42 30 Q50 36 50 46 Q50 58 32 58 Q14 58 14 46 Q14 36 22 30Z', 'url(#eoBrown)', 2.6)
  + L('M22 26 Q32 30 42 26', '#3a1e0c', 2.2) + L('M20 44 Q26 48 32 46', '#5a3014', 1.4, ' opacity=".7"')
  + coinS(38, 20, 6) + coinS(28, 16, 5.4) + coinS(34, 12, 5)
  + `<g transform="rotate(-40 32 32)">${P('M30 -2 L34 -2 L35 34 L32 38 L29 34Z', 'url(#eoSteel)', 2)}${R(25, 34, 14, 4, 2, 'url(#eoGold)', 2)}${R(29.5, 38, 5, 11, 2, '#3a2a1a', 2)}</g>`
  + gl('M18 40 Q18 34 24 32') + sp(50, 12, 2.6));
/* ---------- Dark Bargain: Vertrag mit Blutsiegel, Krone waechst, Hex-Siegel ---------- */
const hex = (x, y, r = 4) => C(x, y, r, 'url(#eoViolet)', 1.6) + `<path d="M${n(x - r * .55)} ${y} Q${x} ${n(y - r * .6)} ${n(x + r * .55)} ${y} Q${x} ${n(y + r * .6)} ${n(x - r * .55)} ${y}Z" fill="#1a0e14"/>` + C(x, y, n(r * .22), '#ffe24a', 0);
const crown = (x, y, w, f, j) => P(`M${x - w} ${y + 10} L${x - w - 1} ${y - 4} L${n(x - w / 2)} ${y + 3} L${x} ${y - 8} L${n(x + w / 2)} ${y + 3} L${x + w + 1} ${y - 4} L${x + w} ${y + 10}Z`, f, 2.2)
  + C(x, y + 4, 2.4, j, 1.4) + C(x - w - 1, y - 5, 1.8, '#fff6c0', 1.2) + C(x, y - 9, 1.8, '#fff6c0', 1.2) + C(x + w + 1, y - 5, 1.8, '#fff6c0', 1.2);
const scroll = (x, y, w, h) => P(`M${x} ${y} H${x + w} V${y + h} H${x}Z`, 'url(#eoPaper)', 2.4) + P(`M${x - 3} ${y - 2} Q${x - 3} ${y - 6} ${x + 2} ${y - 6} H${x + w + 3} Q${x + w + 7} ${y - 6} ${x + w + 7} ${y - 2} Q${x + w + 7} ${y + 2} ${x + w + 3} ${y + 2} H${x - 1}Z`, 'url(#eoPaper)', 2.2)
  + L(`M${x + 5} ${y + 8} H${x + w - 5} M${x + 5} ${y + 14} H${x + w - 8} M${x + 5} ${y + 20} H${x + w - 6}`, '#8a6a4a', 1.6);
I.pact1 = s64(scroll(12, 14, 32, 40) + C(38, 48, 6, 'url(#eoRed)', 2) + `<path d="M35 52 l-2 8 l4 -3 l3 4 l0 -7" fill="#b0102a" stroke="${O}" stroke-width="1.4"/>` + C(38, 48, 2.4, '#ff9a9a', 0)
  + crown(22, 38, 7, 'url(#eoGold)', '#b06aff') + hex(52, 16) + sp(52, 34, 2.6));
I.pact2 = s64(glow(32, 34, 26, 'eoGlV', .35) + scroll(8, 10, 40, 46) + crown(26, 38, 10, 'url(#eoGold)', '#c86aff')
  + C(44, 50, 7, 'url(#eoRed)', 2.2) + C(44, 50, 2.6, '#ff9a9a', 0) + hex(56, 12) + hex(56, 24) + hex(56, 36) + sp(8, 56, 2.6));
I.pact3 = s64(glow(32, 32, 30, 'eoGlV', .7) + smoke('M10 56 Q18 44 14 34 Q10 24 20 18') + smoke('M54 56 Q46 44 50 34 Q54 24 44 18')
  + crown(32, 30, 16, 'url(#eoGold)', '#ff3a6a') + P('M14 42 Q32 50 50 42', 'none', 0) + E(32, 48, 18, 4, '#9a5ae0', 2, ' opacity=".9"')
  + [12, 22, 32, 42, 52].map((x, i) => hex(x, i % 2 ? 58 : 56, 3.6)).join('') + sp(10, 12, 3.4) + sp(54, 10, 2.8) + sp(32, 8, 2.2, '#fff'));
/* ---------- Hollow Manor: Tueren mit Hinweis ---------- */
I.candle = s64(glow(32, 34, 22, 'eoGlY', .5) + door(R(28, 36, 8, 14, 1.5, 'url(#eoPaper)', 1.8) + L('M32 36 V32', O, 1.4)
  + P('M32 22 Q36 28 32 33 Q28 28 32 22Z', 'url(#eoOrange)', 1.6) + `<path d="M32 26 Q33.5 29 32 31 Q30.5 29 32 26Z" fill="#fff6c0"/>` + glow(32, 28, 10, 'eoGlY', .8), '#ffd27a'));
I.glint = s64(door('', '#ffd23a') + glow(32, 60, 22, 'eoGlY', .8) + coinS(22, 60, 4.5) + coinS(42, 61, 4) + sp(30, 54, 3) + sp(48, 52, 2.2) + sp(16, 52, 2.2));
I.scratch = s64(door(L('M22 26 L30 44 M27 24 L35 42 M32 22 L40 40', '#e8e0f0', 2.4) + L('M22 26 L30 44 M27 24 L35 42 M32 22 L40 40', O, .9, ' opacity=".5"'))
  + smoke('M50 18 Q58 14 58 24 Q58 32 52 30', '#9ad8c8') + smoke('M12 34 Q4 30 6 22', '#9ad8c8')
  + C(56, 36, 1.4, '#ffe24a', 0) + C(59, 36, 1.4, '#ffe24a', 0));
I.musicbox = s64(door(R(23, 40, 18, 12, 2, 'url(#eoRed)', 2) + R(23, 36, 18, 5, 1.5, 'url(#eoGold)', 1.8) + C(32, 46, 2, 'url(#eoGold)', 1.2)
  + L('M27 32 V20 L37 17 V29', O, 3.4) + L('M27 32 V20 L37 17 V29', '#fff6c0', 1.6) + E(25, 32, 3, 2.3, '#fff6c0', 1.4) + E(35, 29, 3, 2.3, '#fff6c0', 1.4), '#c8a8ff') + glow(32, 30, 14, 'eoGlV', .5)
  + `<path d="M50 14 v8" stroke="${O}" stroke-width="1.6"/>` + C(48.5, 22, 2, '#fff6c0', 1.4) + sp(12, 12, 2.4, '#e8d8ff'));
I.attic = s64(glow(32, 24, 22, 'eoGlR', .4) + P('M4 30 L32 6 L60 30 L54 30 L32 12 L10 30Z', 'url(#eoDark)', 2.4)
  + P('M12 30 L32 13 L52 30 V40 H12Z', 'url(#eoWood)', 2.2) + P('M26 28 Q26 20 32 20 Q38 20 38 28 V36 H26Z', '#1a0e14', 2)
  + C(30, 28, 1.4, '#ff3a3a', 0) + C(34, 28, 1.4, '#ff3a3a', 0) + C(28.6, 32.4, .9, '#ffe24a', 0) + C(35.4, 32.4, .9, '#ffe24a', 0)
  + [0, 1, 2, 3].map(i => R(16 + i * 4, 58 - i * 6, 36 - i * 8, 5, 1, 'url(#eoStone)', 2)).join('') + P('M50 8 Q54 4 58 6 L56 9 Q54 7 52 10Z', O, 1));
/* ---------- Ferryman's Toll: Obolus mit Faehrboot-Praegung ---------- */
const obol = (f, rim, deep, r, extra = '') => s64(glow(32, 32, 28, 'eoGlT', .35) + E(32, 54, 20, 4, '#000', 0, ' opacity=".35"')
  + C(32, 30, r, f, 2.8) + `<circle cx="32" cy="30" r="${n(r * .78)}" fill="none" stroke="${rim}" stroke-width="2"/>`
  + P('M19 32 Q32 40 45 32 L42 36 Q32 41 22 36Z', deep, 1.4) + L('M32 33 V18 M32 20 L40 24', deep, 1.8) + `<path d="M33 19 L40 24 L33 26Z" fill="${deep}"/>`
  + L('M22 40 Q27 42 32 40 Q37 38 42 40', deep, 1.4) + gl(`M${32 - r * .7} 24 Q${32 - r * .5} ${30 - r * .7} 30 ${30 - r * .82}`) + extra);
I.copper = obol('url(#eoCopper)', '#8a3a1a', '#6a2a10', 17);
I.silver = obol('url(#eoSilver)', '#5a6270', '#4a5260', 19, sp(52, 14, 2.6, '#fff'));
I.gold = obol('url(#eoGold)', '#a8681c', '#7a4a10', 21, sp(54, 12, 3.4) + sp(10, 48, 2.6) + sp(52, 50, 2));
/* ---------- Crimson Embrace ---------- */
I.taste = s64(glow(32, 26, 22, 'eoGlR', .35)
  + P('M18 8 H46 Q46 30 32 32 Q18 30 18 8Z', 'url(#eoGlass)', 2.4) + P('M20 18 H44 Q42 30 32 31 Q22 30 20 18Z', 'url(#eoWine)', 1.4)
  + L('M32 32 V50', O, 5) + L('M32 32 V50', '#c8d8e4', 2.4) + P('M20 54 Q32 48 44 54 Z', 'url(#eoGlass)', 2.2)
  + gl('M22 11 Q22 20 25 26') + drop(48, 42, 3.6) + drop(40, 58, 2.4) + `<path d="M28 18 l2 4 l2 -4 M34 18 l2 4 l2 -4" fill="#fff" stroke="${O}" stroke-width=".8"/>`);
I.embrace = s64(glow(32, 26, 30, 'eoGlR', .6)
  + P('M22 22 Q12 14 4 18 Q8 22 6 26 Q12 24 14 28 Q16 24 20 28Z', 'url(#eoDark)', 2) + P('M42 22 Q52 14 60 18 Q56 22 58 26 Q52 24 50 28 Q48 24 44 28Z', 'url(#eoDark)', 2)
  + P('M16 10 H48 Q48 34 32 38 Q16 34 16 10Z', 'url(#eoGold)', 2.6) + P('M18 12 H46 Q44 20 32 22 Q20 20 18 12Z', 'url(#eoWine)', 1.6)
  + `<path d="M24 22 l2.6 7 l2.6 -7 M34.8 22 l2.6 7 l2.6 -7" fill="#fff" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`
  + P('M28 38 H36 L35 50 H29Z', 'url(#eoGold)', 2) + P('M20 56 Q32 48 44 56 Z', 'url(#eoGold)', 2.2) + C(32, 44, 2.2, '#c01a3a', 1.2)
  + `<path d="M46 14 Q50 20 48 28" stroke="#b0102a" stroke-width="3" fill="none" stroke-linecap="round"/>` + drop(48, 34, 2.8) + gl('M19 15 Q20 26 26 32'));
I.leave = s64(P('M10 10 H32 Q32 26 21 28 Q10 26 10 10Z', 'url(#eoGlass)', 2.2) + P('M12 16 H30 Q29 24 21 25 Q13 24 12 16Z', 'url(#eoWine)', 1.2)
  + L('M21 28 V40', O, 4.4) + L('M21 28 V40', '#c8d8e4', 2) + P('M13 44 Q21 39 29 44Z', 'url(#eoGlass)', 2)
  + P('M40 58 L40 40 Q36 34 38 26 L39 18 Q41 16 43 18 L43 30 L44 14 Q46 12 48 14 L48 30 L49 16 Q51 14 53 16 L53 31 L54 21 Q56 19 58 21 L58 40 Q58 52 52 58Z', '#f0c8a8', 2.4)
  + L('M44 30 V36 M49 30 V36 M53 31 V36', '#c08a6a', 1.2) + gl('M42 42 Q42 50 46 54'));
/* ---------- Collapsing Mine, Crystal Golem ---------- */
I.dig = s64(P('M6 60 Q4 44 16 38 Q28 32 40 40 Q54 36 60 48 L60 60Z', 'url(#eoStone)', 2.4) + gem(22, 50, 5, '#4ac0f0', 1.8) + gem(46, 52, 4, '#ff6ac8', 1.6)
  + L('M14 44 l6 4 M34 42 l4 6', '#44425a', 1.6)
  + `<g transform="rotate(-36 34 28)">${R(31, 10, 6, 40, 2.4, 'url(#eoWood)', 2.2)}${P('M12 14 Q34 2 56 14 Q46 10 34 12 Q22 10 12 14Z', 'url(#eoSteel)', 2.4)}${R(29, 8, 10, 9, 2, '#5a6270', 2)}</g>`
  + L('M38 40 l-4 -8 M42 40 l2 -9 M45 42 l7 -5', '#ffe27a', 2) + sp(40, 30, 3.4));
I.feed = s64(glow(30, 26, 24, 'eoGlB', .55) + P('M6 44 L10 14 L22 6 L42 6 L54 14 L58 44 L44 54 H20Z', 'url(#eoIce)', 2.6)
  + P('M20 18 H44 L40 40 H24Z', '#14304a', 2.2) + gem(32, 28, 8, '#9af4ff', 2) + glow(32, 28, 12, 'eoGlB', .7)
  + L('M10 14 L20 18 M54 14 L44 18 M20 54 L24 40 M44 54 L40 40', '#3a9ad0', 1.4) + gl('M12 18 L10 40')
  + P('M34 62 Q36 52 44 48 L54 46 Q58 46 58 50 L50 52 L58 54 Q60 58 56 60 Z', '#f0c8a8', 2.2) + gem(48, 42, 4.4, '#3ad86a', 1.6));
I.smash = s64(P('M8 60 L14 34 L26 30 L34 40 L30 60Z', 'url(#eoIce)', 2.4) + P('M34 60 L38 44 L48 46 L54 60Z', 'url(#eoIce)', 2.2) + L('M18 36 L22 56 M40 48 L44 58', '#3a9ad0', 1.4)
  + `<g transform="rotate(32 36 22)">${R(34, 16, 5, 34, 2, 'url(#eoWood)', 2.2)}${R(24, 6, 26, 13, 3, 'url(#eoStone)', 2.6)}${L('M28 9 V16 M46 9 V16', '#44425a', 1.6)}</g>`
  + P('M50 22 L56 18 L54 26Z', 'url(#eoIce)', 1.6) + P('M8 22 L14 18 L14 26Z', 'url(#eoIce)', 1.6) + P('M18 12 L22 8 L24 14Z', 'url(#eoIce)', 1.4)
  + L('M26 30 l-6 -6 M30 28 l0 -8 M22 34 l-10 -2', '#fff6c0', 2) + sp(34, 32, 3.6));
/* ---------- Avalanche ---------- */
I.shovel = s64(P('M2 62 Q6 42 20 40 Q30 32 42 40 Q56 38 62 50 V62Z', 'url(#eoSnow)', 2.4) + P('M14 50 l5 -4 l4 4Z M46 52 l4 -5 l4 5Z', 'url(#eoStone)', 1.6)
  + `<g transform="rotate(30 34 30)">${R(32, 2, 5, 34, 2, 'url(#eoWood)', 2.2)}${R(28, 0, 13, 5, 2.2, 'url(#eoWood)', 2)}${P('M26 34 H43 L42 50 Q34.5 56 27 50Z', 'url(#eoSteel)', 2.4)}${gl('M29 37 L30 48')}</g>`
  + `<g fill="#fff">${C(10, 30, 2, '#fff', 0)}${C(16, 24, 1.4, '#fff', 0)}${C(52, 28, 1.6, '#fff', 0)}${C(56, 20, 1.2, '#fff', 0)}</g>`);
I.wait = s64(glow(32, 32, 26, 'eoGlB', .3) + P('M16 4 H48 V10 H16Z', 'url(#eoWood)', 2.2) + P('M16 54 H48 V60 H16Z', 'url(#eoWood)', 2.2)
  + P('M20 10 H44 Q44 24 34 32 Q44 40 44 54 H20 Q20 40 30 32 Q20 24 20 10Z', 'url(#eoGlass)', 2.4)
  + P('M24 16 H40 Q38 24 32 28 Q26 24 24 16Z', 'url(#eoSnow)', 1.4) + P('M23 52 Q32 42 41 52Z', 'url(#eoSnow)', 1.4) + L('M32 30 V46', '#fff', 1.4, ' stroke-dasharray="1.5 2.5"')
  + gl('M23 13 Q23 22 28 27') + `<path d="M52 18 v8 M48 22 h8 M49 19 l6 6 M55 19 l-6 6" stroke="#e8f4ff" stroke-width="1.6" stroke-linecap="round"/>`
  + `<path d="M10 38 v6 M7 41 h6" stroke="#e8f4ff" stroke-width="1.4" stroke-linecap="round"/>`);
I.road = s64(P('M2 40 L18 12 L28 26 L38 8 L62 40Z', 'url(#eoStone)', 2.4) + P('M18 12 L22 19 L18 22 L14 19Z M38 8 L43 16 L38 19 L33 16Z', '#fff', 1.4)
  + P('M2 40 Q32 34 62 40 Q62 56 54 60 Q32 64 10 60 Q2 56 2 40Z', 'url(#eoGreen)', 2.4)
  + P('M30 62 Q20 56 34 50 Q46 46 38 42 L42 42 Q52 46 40 52 Q28 58 38 62Z', 'url(#eoSand)', 2) + L('M36 60 Q28 56 38 51', '#fff', 1, ' opacity=".5"')
  + R(10, 32, 3.6, 28, 1, 'url(#eoWood)', 1.8) + P('M8 34 H26 L30 38 L26 42 H8Z', 'url(#eoWood)', 2) + L('M12 38 H24', '#3a1e0c', 1.4));
/* ---------- Oasis at Dusk ---------- */
const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${P('M0 0 Q-2 -14 2 -26', 'none', 4.6)}${L('M0 0 Q-2 -14 2 -26', '#8a5228', 2.6)}`
  + `${P('M2 -26 Q-10 -32 -18 -24 Q-8 -28 2 -26Z', 'url(#eoGreen)', 1.6)}${P('M2 -26 Q14 -34 22 -24 Q10 -28 2 -26Z', 'url(#eoGreen)', 1.6)}${P('M2 -26 Q-4 -38 -12 -36 Q-2 -34 2 -26Z', 'url(#eoGreen)', 1.6)}${P('M2 -26 Q10 -40 18 -36 Q8 -34 2 -26Z', 'url(#eoGreen)', 1.6)}</g>`;
I.rest = s64(glow(46, 16, 14, 'eoGlY', .5) + C(48, 14, 6, '#fff0c0', 2) + C(51, 12, 5, '#3a2e6a', 0) + palm(14, 50, .9)
  + P('M6 50 Q32 40 58 50 L58 56 Q32 50 6 56Z', 'url(#eoRed)', 2.4) + L('M10 52 Q32 45 54 52', '#ffd0a0', 1.4, ' opacity=".6"')
  + P('M38 44 Q44 38 52 42 Q50 48 40 48Z', 'url(#eoPaper)', 2) + `<text x="26" y="34" font-family="Georgia,serif" font-size="9" font-weight="bold" fill="#e8f4ff" stroke="${O}" stroke-width="2" paint-order="stroke">z</text><text x="32" y="26" font-family="Georgia,serif" font-size="7" font-weight="bold" fill="#e8f4ff" stroke="${O}" stroke-width="2" paint-order="stroke">z</text>`
  + P('M2 60 Q32 54 62 60 V64 H2Z', 'url(#eoSand)', 2));
I.water = s64(glow(32, 34, 24, 'eoGlB', .4) + P('M24 6 H40 V14 H24Z', 'url(#eoWood)', 2.2) + L('M22 10 Q8 20 12 38 M42 10 Q56 20 52 38', '#5a3018', 2.4)
  + P('M26 14 H38 L40 20 Q54 26 52 44 Q50 58 32 58 Q14 58 12 44 Q10 26 24 20Z', 'url(#eoBrown)', 2.6) + L('M16 34 Q32 40 48 34', '#5a3014', 1.6)
  + gl('M16 30 Q15 42 20 50') + drop(32, 44, 6, 'url(#eoWater)', 2) + drop(52, 54, 2.6, 'url(#eoWater)', 1.4));
I.forage = s64(P('M8 32 H56 L50 58 H14Z', 'url(#eoSand)', 2.6) + L('M10 40 H54 M12 48 H52', '#a8681c', 1.6) + L('M18 33 L20 58 M32 33 V58 M46 33 L44 58', '#a8681c', 1.2)
  + C(20, 28, 6, 'url(#eoRed)', 2) + C(32, 24, 6.4, 'url(#eoOrange)', 2) + E(44, 27, 6, 4.4, '#7a3a8a', 2) + P('M40 26 Q44 20 48 26', '#9a5ab0', 0)
  + P('M33 18 Q38 10 46 12 Q40 18 33 18Z', 'url(#eoGreen)', 1.6) + P('M18 22 l-2 -4', 'none', 1.6) + gl('M17 25 Q18 23 20 23') + gl('M29 21 Q30 19 32 19')
  + E(26, 34, 4, 2.6, '#8a5228', 1.4) + E(38, 34, 4, 2.6, '#8a5228', 1.4));
I.scout = s64(P('M0 58 Q18 44 36 52 Q50 44 64 50 V64 H0Z', 'url(#eoSand)', 2.2) + L('M8 56 Q18 50 28 54', '#b07830', 1.4)
  + `<g transform="rotate(-28 32 30)">${R(8, 25, 16, 10, 2, 'url(#eoGold)', 2.2)}${R(22, 23, 16, 14, 2, 'url(#eoBrown)', 2.2)}${R(36, 21, 14, 18, 2.6, 'url(#eoGold)', 2.4)}`
  + `${E(50, 30, 3, 9, 'url(#eoWater)', 2.2)}${L('M12 27 H22 M39 24 H48', '#fff', 1.2, ' opacity=".5"')}</g>` + sp(58, 10, 3.2) + glow(54, 16, 8, 'eoGlB', .7));
I.pray = s64(glow(32, 18, 22, 'eoGlY', .7) + C(32, 18, 8, 'url(#eoGold)', 2.2) + [0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return L(`M${n(32 + Math.cos(r) * 11)} ${n(18 + Math.sin(r) * 11)} L${n(32 + Math.cos(r) * 15)} ${n(18 + Math.sin(r) * 15)}`, '#ffd23a', 2.2); }).join('')
  + P('M18 60 L22 34 H42 L46 60Z', 'url(#eoSand)', 2.4) + P('M14 34 H50 L46 28 H18Z', 'url(#eoStone)', 2.2) + P('M28 60 V46 Q32 40 36 46 V60Z', '#5a3014', 2)
  + C(32, 50, 1.6, '#ffd23a', 0) + gl('M22 38 L20 56') + `<text x="44" y="56" font-family="Georgia,serif" font-size="11" font-weight="bold" fill="#eaffd0" stroke="${O}" stroke-width="2.4" paint-order="stroke">+</text>`);
I.linger = s64(`<rect x="0" y="0" width="64" height="40" fill="url(#eoNight)" opacity=".0"/>` + C(14, 14, 8, '#fff0c0', 2.2) + C(18, 11, 7, '#3a2e6a', 0) + sp(36, 8, 2, '#fff') + sp(50, 16, 1.6, '#fff')
  + palm(54, 48, .8) + P('M0 46 Q32 38 64 46 V64 H0Z', 'url(#eoSand)', 2.2) + E(26, 46, 14, 3, 'url(#eoWater)', 1.8)
  + P('M18 58 Q20 50 28 50 Q36 50 38 58Z', 'url(#eoDark)', 2.2) + L('M28 50 V58', O, 1.4) + C(28, 49, 3, 'url(#eoDark)', 1.8)
  + L('M20 54 l-5 -2 M20 57 l-5 2 M36 54 l5 -2 M36 57 l5 2 M26 47 l-3 -4 M30 47 l3 -4', O, 1.6) + C(26.5, 48.5, .8, '#ff3a3a', 0) + C(29.5, 48.5, .8, '#ff3a3a', 0) + gl('M21 55 Q22 52 25 51'));
/* ---------- Djinn's Three Wishes: jede Gabe mit violettem Rauch ---------- */
const dj = (inner, gid = 'eoGlV') => s64(glow(32, 34, 28, gid, .45) + smoke('M8 62 Q4 52 12 48 Q18 44 12 38') + inner);
I.riches = dj(coinS(20, 52, 9) + coinS(44, 52, 9) + coinS(32, 48, 9) + coinS(26, 40, 8) + coinS(40, 40, 8) + coinS(33, 32, 8) + coinS(33, 24, 7)
  + gem(20, 32, 4.4, '#ff3a6a', 1.6) + sp(50, 22, 3.4) + sp(14, 22, 2.4), 'eoGlY');
I.power = dj(card(14, 14, 26, 38, -8, 'url(#eoRed)') + P('M30 22 L22 36 H29 L25 48 L36 31 H29 L34 22Z', 'url(#eoGold)', 1.8)
  + P('M46 30 L56 18 L64 30 H59 V40 H51 V30Z', 'url(#eoGreen)', 2.2) + P('M44 48 L52 38 L60 48 H56 V56 H48 V48Z', 'url(#eoGreen)', 2), 'eoGlY');
I.brilliance = dj(`<defs><linearGradient id="eoFoil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb0e8"/><stop offset=".3" stop-color="#b0d8ff"/><stop offset=".6" stop-color="#c0ffd0"/><stop offset="1" stop-color="#ffe8a0"/></linearGradient></defs>`
  + card(18, 10, 30, 44, 8, 'url(#eoFoil)') + `<g transform="rotate(8 33 32)">${L('M22 46 L44 16', '#fff', 3, ' opacity=".6"')}${L('M28 50 L46 26', '#fff', 1.6, ' opacity=".5"')}</g>`
  + sp(50, 12, 5) + sp(14, 22, 3.4, '#fff') + sp(52, 50, 3, '#ffe8a0'));
I.life = dj(glow(32, 30, 20, 'eoGlR', .6) + P('M32 56 Q8 40 10 22 Q14 8 26 12 Q30 14 32 19 Q34 14 38 12 Q50 8 54 22 Q56 40 32 56Z', 'url(#eoRed)', 2.6)
  + P('M28 22 H36 V30 H44 V38 H36 V46 H28 V38 H20 V30 H28Z', '#fff4f0', 2) + gl('M14 22 Q16 14 24 14'), 'eoGlR');
I.knowledge = dj(glow(32, 22, 18, 'eoGlV', .8) + P('M4 22 Q18 16 32 22 V54 Q18 48 4 54Z', 'url(#eoViolet)', 2.4) + P('M60 22 Q46 16 32 22 V54 Q46 48 60 54Z', 'url(#eoViolet)', 2.4)
  + P('M8 24 Q19 20 30 25 V50 Q19 46 8 50Z', 'url(#eoPaper)', 1.6) + P('M56 24 Q45 20 34 25 V50 Q45 46 56 50Z', 'url(#eoPaper)', 1.6)
  + L('M12 30 Q19 28 26 31 M12 36 Q19 34 26 37 M38 31 Q45 28 52 30 M38 37 Q45 34 52 36', '#8a6a4a', 1.4)
  + card(26, 2, 12, 17, 0, 'url(#eoViolet)') + sp(32, 10, 2.6, '#fff') + sp(48, 12, 2.4) + sp(14, 12, 2));
I.fortune = dj(gem(30, 32, 16, 'url(#eoBlue)', 2.6) + glow(30, 30, 12, 'eoGlB', .6)
  + P('M48 58 Q40 52 44 44 Q46 48 48 46 Q46 40 52 36 Q52 42 56 46 Q60 52 54 58Z', 'url(#eoOrange)', 2) + `<path d="M51 56 Q48 52 51 49 Q53 52 54 54Z" fill="#fff0a0"/>`
  + sp(50, 14, 3.4) + sp(12, 18, 2.4, '#fff'), 'eoGlB');
I.swiftness = dj(L('M4 26 H18 M2 34 H14 M6 42 H16', '#c8f0ff', 2.6) + P('M22 12 H36 L38 36 L54 42 Q58 44 56 50 L56 54 H20 L22 38Z', 'url(#eoBrown)', 2.6)
  + R(20, 50, 36, 6, 2, '#3a1e0c', 2) + L('M24 20 H34 M24 26 H35', '#5a3014', 1.4)
  + P('M36 18 Q48 6 60 8 Q54 12 58 14 Q50 16 54 20 Q46 22 38 26Z', 'url(#eoWhite)', 2) + L('M42 16 Q50 12 56 12 M42 20 Q48 18 52 18', '#a8b8cc', 1.2) + gl('M25 16 L24 36'), 'eoGlB');
I.protection = dj(P('M32 6 L54 14 V30 Q54 50 32 60 Q10 50 10 30 V14Z', 'url(#eoBlue)', 2.8) + P('M32 12 L48 18 V30 Q48 46 32 54Z', '#fff', 0, ' opacity=".14"')
  + P('M29 18 H35 V28 H45 V34 H35 V48 H29 V34 H19 V28 H29Z', 'url(#eoGold)', 1.8) + gl('M15 18 Q14 34 20 44') + sp(52, 8, 2.8, '#fff'), 'eoGlB');
const shackle = (x, y, rot) => `<g transform="rotate(${rot} ${x} ${y})">${P(`M${x - 9} ${y} Q${x - 9} ${y - 13} ${x} ${y - 13} Q${x + 9} ${y - 13} ${x + 9} ${y}`, 'none', 6.4)}${L(`M${x - 9} ${y} Q${x - 9} ${y - 13} ${x} ${y - 13} Q${x + 9} ${y - 13} ${x + 9} ${y}`, 'url(#eoSteel)', 3.4)}${R(x - 12, y - 1, 24, 10, 2.4, 'url(#eoStone)', 2.2)}${C(x, y + 4, 1.8, O, 0)}</g>`;
I.freedom = dj(shackle(18, 34, -20) + shackle(46, 34, 20) + L('M27 30 L30 28 M37 28 L40 30', '#5a6270', 3) + L('M30 28 L32 22 M34 28 L32 22', '#ffe27a', 0)
  + L('M30 20 L33 26 M36 18 L34 26 M28 26 L33 28', '#ffe27a', 2) + sp(32, 14, 4.4) + sp(10, 12, 2.4, '#fff') + sp(54, 12, 2.4, '#fff'), 'eoGlY');
I.morewishes = s64(glow(32, 26, 28, 'eoGlV', .6) + smoke('M40 34 Q44 22 36 16 Q28 10 34 4') + smoke('M44 36 Q54 26 50 14', '#e0b0ff')
  + P('M8 46 Q8 36 22 36 H40 Q44 32 52 32 Q58 32 56 36 Q50 36 46 40 Q46 50 32 52 H20 Q8 52 8 46Z', 'url(#eoGold)', 2.6)
  + P('M18 36 Q20 30 26 30 Q32 30 34 36Z', 'url(#eoGold)', 2) + C(26, 29, 2, 'url(#eoGold)', 1.4) + P('M20 52 H36 L38 58 H18Z', 'url(#eoGold)', 2) + gl('M12 44 Q14 40 20 39')
  + `<text x="38" y="26" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#fff0ff" stroke="${O}" stroke-width="3" paint-order="stroke">+2</text>`);
/* ---------- Stranded Caravan ---------- */
I.escort = s64(P('M6 40 Q6 18 26 16 Q44 16 46 40Z', 'url(#eoPaper)', 2.6) + L('M16 38 Q14 24 20 19 M28 40 V17 M38 40 Q40 26 36 19', '#b89a68', 1.6)
  + R(4, 38, 46, 9, 2, 'url(#eoWood)', 2.4) + C(14, 50, 7, 'url(#eoWood)', 2.4) + C(40, 50, 7, 'url(#eoWood)', 2.4) + C(14, 50, 2, O, 0) + C(40, 50, 2, O, 0)
  + L('M14 44 V56 M8 50 H20 M40 44 V56 M34 50 H46', '#3a1e0c', 1.2) + gl('M10 34 Q10 24 18 20')
  + P('M48 22 L62 27 V38 Q62 52 48 58 Q34 52 34 38 V27Z', 'url(#eoBlue)', 2.6) + P('M46 32 H50 V36 H54 V40 H50 V48 H46 V40 H42 V36 H46Z', 'url(#eoGold)', 1.4));
I.caravanRob = s64(P('M4 34 L10 26 H52 L58 34Z', 'url(#eoWood)', 2.4) + coinS(18, 30, 6) + coinS(30, 28, 6.4) + coinS(42, 30, 6) + coinS(24, 24, 5) + coinS(36, 22, 5) + gem(48, 22, 4, '#ff3a6a', 1.6)
  + R(4, 34, 54, 26, 2, 'url(#eoWood)', 2.6) + L('M4 42 H58 M4 51 H58', '#5a3018', 1.6) + R(26, 40, 10, 8, 1.5, 'url(#eoGold)', 1.8) + C(31, 44, 1.4, O, 0)
  + dagger(50, 30, 150, .9)
  + sp(10, 18, 2.6) + gl('M8 38 V56'));
/* ---------- Quicksand ---------- */
const sand = P('M0 46 Q16 38 32 42 Q48 38 64 46 V64 H0Z', 'url(#eoSand)', 2.2) + L('M10 52 Q22 48 30 52 Q40 56 52 50', '#b07830', 1.6) + L('M16 58 Q28 55 40 58', '#b07830', 1.2);
I.rope = s64(sand + `<ellipse cx="34" cy="26" rx="18" ry="16" fill="none" stroke="${O}" stroke-width="7"/><ellipse cx="34" cy="26" rx="18" ry="16" fill="none" stroke="#d8a860" stroke-width="4.4"/>`
  + `<ellipse cx="34" cy="26" rx="12" ry="10" fill="none" stroke="${O}" stroke-width="6.4"/><ellipse cx="34" cy="26" rx="12" ry="10" fill="none" stroke="#c8944a" stroke-width="3.8"/>`
  + L('M22 38 Q14 46 18 54 Q22 60 14 62', O, 6.2) + L('M22 38 Q14 46 18 54 Q22 60 14 62', '#d8a860', 3.6) + L('M22 34 l3 3 M27 37 l2 3 M44 36 l-2 3 M46 22 l3 0', '#8a5a2a', 1.2)
  + coinF(52, 50, 7, 'url(#eoGold)', '#a8681c'));
I.pull = s64(sand + P('M18 48 L20 30 Q20 26 24 26 L28 26 L30 48Z', '#f0c8a8', 2.4) + P('M16 50 Q24 44 34 50 Q24 54 16 50Z', '#b07830', 1.6)
  + P('M20 30 Q22 22 30 22 L44 22 Q48 22 48 18 L48 12 Q50 8 54 10 L56 16 Q58 26 50 30 L30 32Z', '#e8b890', 2.4)
  + P('M18 30 Q14 26 16 22 Q20 18 26 20 Q30 24 28 30Z', '#f0c8a8', 2.2) + L('M16 24 Q20 22 24 24 M17 27 Q21 25 25 27', '#c08a6a', 1.2)
  + L('M8 18 l6 2 M10 10 l6 6 M18 6 l2 7', '#fff6c0', 2) + gl('M34 25 H44'));
I.sacrifice = s64(sand + card(20, 8, 24, 36, 12, 'url(#eoViolet)') + P('M0 46 Q16 38 32 42 Q48 38 64 46 V64 H0Z', 'url(#eoSand)', 2.2)
  + L('M10 52 Q22 48 30 52 Q40 56 52 50', '#b07830', 1.6) + L('M18 44 Q24 40 30 43 Q38 46 46 42', '#8a5a2a', 1.6)
  + gem(14, 34, 4, '#3ad86a', 1.6) + gem(52, 32, 4, '#4a90f0', 1.6) + L('M14 40 V44 M52 38 V42', '#fff6c0', 1.4, ' stroke-dasharray="1.4 2"'));
I.qsNomad = s64(sand + P('M10 46 Q12 40 18 40 L26 46Z', '#f0c8a8', 2) + P('M14 38 L18 26 L22 28 L20 40Z', '#f0c8a8', 2.2)
  + P('M38 18 Q38 6 48 6 Q58 6 58 18 Q58 22 54 22 H42 Q38 22 38 18Z', 'url(#eoPaper)', 2.4) + L('M40 14 Q48 10 56 14', '#b89a68', 1.6)
  + P('M40 22 H56 Q58 30 54 36 H42 Q38 30 40 22Z', '#c08a5a', 2.2) + R(41, 24, 14, 4, 1.4, '#2a1e14', 1.4) + C(45, 26, 1, '#ffe24a', 0) + C(51, 26, 1, '#ffe24a', 0)
  + P('M36 36 Q48 32 60 36 L62 46 H34Z', 'url(#eoOrange)', 2.2)
  + L('M20 28 Q28 14 40 30', O, 5) + L('M20 28 Q28 14 40 30', '#d8a860', 2.8) + coinS(54, 54, 6) + coinS(46, 58, 5));
/* ---------- Arena (statt Karten-Tuer-Symbolen) ---------- */
I.arenaEasy = s64(glow(32, 32, 24, 'eoGlY', .3) + C(24, 38, 16, 'url(#eoWood)', 2.6) + C(24, 38, 11, 'none', 0) + `<circle cx="24" cy="38" r="11" fill="none" stroke="#5a3018" stroke-width="1.6"/>`
  + C(24, 38, 5, 'url(#eoSteel)', 2) + gl('M12 34 Q14 26 22 24')
  + `<g transform="rotate(40 40 26)">${P('M37 2 H43 V34 L40 38 L37 34Z', 'url(#eoSteel)', 2.2)}${R(32, 34, 16, 4, 2, 'url(#eoGold)', 2)}${R(37.5, 38, 5, 11, 2, '#6a3a1a', 2)}${C(40, 50, 2.6, 'url(#eoGold)', 1.6)}${gl('M39 6 V30')}</g>`);
const helm = (x, y, s, f = 'url(#eoSteel)', horn = '#f4ead8') => `<g transform="translate(${x} ${y}) scale(${s})">`
  + P('M-10 -6 Q-20 -10 -22 -24 Q-14 -16 -8 -14Z', horn, 2.2) + P('M10 -6 Q20 -10 22 -24 Q14 -16 8 -14Z', horn, 2.2)
  + P('M-13 14 V0 Q-13 -16 0 -16 Q13 -16 13 0 V14 L6 14 L6 4 H-6 V14Z', f, 2.6) + P('M-11 0 H11 V4 H-11Z', '#1a0e14', 0) + R(-2, -2, 4, 14, 1, '#5a6270', 1.4)
  + C(-6, 2, 1.4, '#ff3a3a', 0) + C(6, 2, 1.4, '#ff3a3a', 0) + gl('M-9 -4 Q-9 -10 -3 -13') + '</g>';
I.arenaMedium = s64(glow(32, 32, 28, 'eoGlR', .45) + helm(32, 36, 1.25) + P('M20 56 H44 L40 62 H24Z', 'url(#eoRed)', 2));
I.arenaHard = s64(glow(32, 34, 30, 'eoGlR', .65)
  + `<g transform="rotate(-40 32 34)">${R(30, 8, 4, 50, 1.5, 'url(#eoWood)', 1.8)}${P('M34 10 Q46 12 46 22 Q40 20 34 22Z', 'url(#eoSteel)', 2)}</g>`
  + `<g transform="rotate(40 32 34)">${R(30, 8, 4, 50, 1.5, 'url(#eoWood)', 1.8)}${P('M30 10 Q18 12 18 22 Q24 20 30 22Z', 'url(#eoSteel)', 2)}</g>`
  + helm(18, 42, .9, 'url(#eoStone)') + helm(46, 42, .9, 'url(#eoStone)') + P('M28 20 Q30 12 26 6 Q34 10 34 18 Q36 14 36 10 Q42 18 36 26 H28Z', 'url(#eoOrange)', 1.8));
return I;
})();
Object.assign(EVI, EVOA);
/* doppelte Bilder getrennt: Caravan "Rob them" (vorher wie Stag "Rob the poachers"), Quicksand "Call for help" (vorher wie "Rope") */
try { const _cv = EV2_VOTES.caravan; EV2_VOTES.caravan = ev => _cv(ev).map(o => o.id === 'rob' ? {...o, icon:'caravanRob'} : o); } catch(e){}
try { const _qs = EV2.quicksand.opts; EV2.quicksand.opts = ev => _qs(ev).map(o => o.id === 'stranger' ? {...o, icon:'qsNomad'} : o); } catch(e){}
/* Arena: eigene Options-Bilder statt der Karten-Tuer-Symbole (Schwert/Totenkopf/Boss) */
try { const _se = showEvent; showEvent = function(...a){ const r = _se.apply(this, a);
  try { if(S.event && S.event.type === 'arena') for(const [k, ic] of [['easy', 'arenaEasy'], ['medium', 'arenaMedium'], ['hard', 'arenaHard']]){ const el = roomScreen.querySelector(`.evx-fight[data-op="${k}"] .door-ic`); if(el && !el.dataset.eo){ el.innerHTML = EVI[ic]; el.dataset.eo = 1; } } } catch(e){}
  return r; }; } catch(e){}
