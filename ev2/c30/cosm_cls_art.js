/* ===== 22.12.: 24 animierte Profil-Icons, je Subklasse eines (Belohnung "Beat Nightmare with ...", Logik in cosm_cls.js) =====
   Gemeinsamer Stil: Scheibe in Klassenfarbe, langsam drehender Runenring, weicher Schein, Emblem mittig (Radius <= 23), eigene ruhige Bewegung.
   Nur transform/opacity. Jede Bewegung sitzt in ncG(cx, cy, Klasse, Inhalt): Inhalt in lokalen Koordinaten um (0,0), Ursprung 0 0 (gilt so auch verschachtelt im Rahmen).
   Ohne Animation (Bestenliste) ergibt das Grundbild ein vollstaendiges Icon. */
const ncG = (cx, cy, cls, inner, st = '') => `<g transform="translate(${cx} ${cy})"><g class="${cls}"${st ? ` style="${st}"` : ''}>${inner}</g></g>`;
const ncGem = (cx, cy, r, c, c2) => `<path d="M${cx} ${cy - r}L${cx + r * .8} ${cy}L${cx} ${cy + r}L${cx - r * .8} ${cy}Z" fill="${c}" stroke="${CZ_O}" stroke-width="1.2" stroke-linejoin="round"/><path d="M${cx} ${cy - r}L${cx + r * .8} ${cy}L${cx} ${cy}Z" fill="${c2}" opacity=".7"/>`;
const ncStk = (d, col, w, o = 2.6) => `<path d="${d}" fill="none" stroke="${CZ_O}" stroke-width="${w + o}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* Aufsteigende Teilchen: [x, y, Radius, Verzoegerung] */
const ncRise = (L, col, dur = 3.2, up = 14) => L.map(([x, y, r, d]) => ncG(x, y, 'nc-rise', `<circle r="${r}" fill="${col}"/>`, `animation-duration:${dur}s;animation-delay:-${d}s;--up:-${up}px`)).join('');
const ncTwk = (L, col = '#fff') => L.map(([x, y, r, d]) => ncG(x, y, 'nc-twk', `<path d="${czStar(0, 0, r, r * .2, 4)}" fill="${col}"/>`, `animation-delay:-${d}s`)).join('');
/* Hintergrund aller Klassen-Icons: Schein, Runenring, Bodennebel */
function ncBg(u, col, glow){
  let t = ''; for(let i = 0; i < 12; i++){ const a = i * 30; t += i % 3 ? `<path d="M0 -26.6V-24.6" stroke="${col}" stroke-width="1" stroke-linecap="round" transform="rotate(${a})"/>` : `<path d="M0 -27.4L1.5 -25.6L0 -23.8L-1.5 -25.6Z" fill="${col}" transform="rotate(${a})"/>`; }
  return `<defs>${czRG(u + 'ng', glow, glow, .5, .5, .5, .75, 0)}</defs>`
    + ncG(32, 32, 'nc-halo', `<circle r="25" fill="url(#${u}ng)"/>`)
    + ncG(32, 32, 'nc-ring', `<circle r="25.6" fill="none" stroke="${col}" stroke-width=".6" opacity=".55"/>${t}`)
    + `<path d="M0 54Q12 48 24 52Q38 57 50 51Q58 48 64 51V64H0Z" fill="#07030c" opacity=".5"/>`;
}
const ncFlame = s => `M0 ${-9 * s}C${3.4 * s} ${-4.4 * s} ${6.2 * s} ${-1.4 * s} ${6.2 * s} ${3 * s}C${6.2 * s} ${6.8 * s} ${3.4 * s} ${9 * s} 0 ${9 * s}C${-3.4 * s} ${9 * s} ${-6.2 * s} ${6.8 * s} ${-6.2 * s} ${3 * s}C${-6.2 * s} ${.2 * s} ${-4.4 * s} ${-1.4 * s} ${-3.2 * s} ${-3.4 * s}C${-2.6 * s} ${-1.6 * s} ${-1.8 * s} ${-.8 * s} ${-.8 * s} ${-.6 * s}C${-1.8 * s} ${-3.8 * s} ${-1.4 * s} ${-6.4 * s} 0 ${-9 * s}Z`;
const ncBolt = 'M3 -13L-6.4 1.6H-.6L-3.4 13L7 -2.6H1L5.4 -13Z';
const NC_STEEL = ['#eef3fa', '#8a98b4'], NC_GOLD = ['#ffe28a', '#b8741e'];

const COSM_CLS = {
  templar:{name:'Thorned Aegis', c:['#2f6a4a', '#08140f'], r:'#9af0b0', g:'#5ad08a', art:u => {
    const sh = 'M32 15Q38.6 18.4 45.6 18.4V31.4Q45.6 43.6 32 50.6Q18.4 43.6 18.4 31.4V18.4Q25.4 18.4 32 15Z', inn = 'M32 19.6Q37 22 41.8 22.4V31.4Q41.8 41 32 46.4Q22.2 41 22.2 31.4V22.4Q27 22 32 19.6Z';
    const P = (off, w) => { const L = []; for(let i = 0; i < 48; i++){ const a = i * 7.5; L.push(czPol(0, 0, 20.4 + Math.sin(a * Math.PI / 30 + off) * w, a)); } return czCR(L); };
    let th = ''; for(let i = 0; i < 12; i++) th += `<path d="M-3 -20.4Q-.6 -22.4 .2 -27.4Q2.6 -23.8 3 -20.4Z" fill="${i % 3 ? '#a4e88a' : '#d8f8b0'}" stroke="${CZ_O}" stroke-width=".9" stroke-linejoin="round" transform="rotate(${i * 30 + 15})"/>`;
    const lf = a => `<path d="M0 0C3.6 -2.4 7 -1.6 9 1.4C5.6 3.6 2 3.2 0 0Z" fill="#5ab85a" stroke="${CZ_O}" stroke-width="1.1" stroke-linejoin="round" transform="rotate(${a}) translate(-3 -20.4)"/>`;
    return `<defs>${czLG(u + 'a', ...NC_GOLD)}${czLG(u + 'b', '#d8e6f8', '#5f74a4')}${czLG(u + 'cx', '#fff6c8', '#ffb43a')}</defs>` + ncG(32, 32.6, 'nc-vine', '<g transform="scale(.92)">' + th + ncStk(P(0, 1.1), '#2f8444', 2.6, 2.4) + ncStk(P(3.14, 1.1), '#58b85c', 1.7, 1.6) + [44, 136, 224, 316].map(lf).join('') + '</g>')
      + czSh(u, 1, sh, `url(#${u}a)`, 'M32 0H64V64H32Z', '#7a4a12', 1.8, .4) + czSh(u, 2, inn, `url(#${u}b)`, 'M32 0H64V64H32Z', '#2c3a5e', 1.2, .5)
      + ncG(32, 32, 'nc-core', `<path d="${czStar(0, 0, 8.4, 3, 8)}" fill="url(#${u}cx)" stroke="${CZ_O}" stroke-width="1.2" stroke-linejoin="round"/><circle r="2.4" fill="#fffbe6"/>`) + czGl('M21 21.6Q26 21.4 30 19', .5)
      + ncTwk([[43.6, 20.6, 2.8, 0], [21, 40, 2.4, 1.6]], '#fffbe0');
  }},
  barbarian:{name:'Blood Axe', c:['#8a2020', '#1a0406'], r:'#ff9a7a', g:'#ff4a3a', art:u => {
    const bl = 'M-3 -13C-9 -14.6 -14.6 -17 -19 -21C-22.6 -11 -22.6 0 -19 9C-14.6 5 -9 2.8 -3 1.6Z';
    const side = k => `<g transform="scale(${k} 1)">${czSh(u, 'b' + (k > 0 ? 1 : 2), bl, `url(#${u}s)`, 'M-24 -8C-14 -6 -8 -6 0 -6V12H-24Z', '#4a5470', 1.7, .55)}<path d="M-19 -21C-22.6 -11 -22.6 0 -19 9C-17.6 7.8 -17 7.4 -16.4 7C-19 -1 -19 -10 -16.2 -18.8Z" fill="#d8263a"/><path d="M-13 -13.8C-14.6 -8 -14.6 -3 -13 1.8" fill="none" stroke="#fff" stroke-width=".8" opacity=".35"/></g>`;
    return `<defs>${czLG(u + 's', ...NC_STEEL)}${czLG(u + 'w', '#b0703c', '#5a3014', 1, 0)}</defs>`
      + ncRise([[18, 50, 1.2, 0], [24, 52, .9, 1.4], [41, 51, 1.2, .7], [47, 49, .9, 2.2], [32, 54, 1, 2.8]], '#ff8a4a', 3.4, 22)
      + ncG(32, 34, 'nc-sway', `<path d="M-2.4 -20Q0 -23 2.4 -20V20Q0 22.6 -2.4 20Z" fill="url(#${u}w)" stroke="${CZ_O}" stroke-width="1.6"/>${czL('M-2 10L2 12M-2 13.4L2 15.4M-2 16.8L2 18.8', '#e8c890', 1.1)}${side(1)}${side(-1)}<path d="M-4.4 -15.4H4.4V3.4H-4.4Z" fill="#3a3448" stroke="${CZ_O}" stroke-width="1.5" stroke-linejoin="round"/><g class="nc-glow">${ncGem(0, -6, 4.6, '#ff3a3a', '#ffc0a0')}</g>`, '--a:4deg')
      + ncG(12.2, 44.6, 'nc-drip', `<path d="M0 -2.4C1.4 -.4 1.8 .4 1.8 1.4A1.8 1.8 0 0 1 -1.8 1.4C-1.8 .4 -1.4 -.4 0 -2.4Z" fill="#e8283c" stroke="${CZ_O}" stroke-width=".8"/>`);
  }},
  gladiator:{name:'Arena Champion', c:['#9a6a22', '#1c0e04'], r:'#ffdc8a', g:'#ffb03a', art:u => {
    let pl = ''; for(let i = -4; i <= 4; i++) pl += `<path d="M${i * 1.1} 6L${i * 3.4} -9.4" stroke="#7a1016" stroke-width=".9" opacity=".75"/>`;
    const eye = x => `<circle cx="${x}" cy="43.6" r="4.5" fill="#160a10" stroke="${CZ_O}" stroke-width="1.2"/>${ncG(x, 43.6, 'nc-blink', '<ellipse rx="3.3" ry="2.5" fill="#ff8a2a"/><ellipse rx="1.9" ry="1.4" fill="#fff0b0"/>')}`;
    return `<defs>${czLG(u + 'a', ...NC_GOLD)}${czLG(u + 'r', '#ff5a4a', '#a0141e')}</defs>`
      + ncG(32, 19, 'nc-plume', `<path d="M-5.6 6C-13 2.6 -15 -4 -13 -8.4C-7.4 -11.6 7.4 -11.6 13 -8.4C15 -4 13 2.6 5.6 6Z" fill="url(#${u}r)" stroke="${CZ_O}" stroke-width="1.7" stroke-linejoin="round"/>${pl}`)
      + czSh(u, 1, 'M17.4 36C17 25.4 23 20.6 32 20.6C41 20.6 47 25.4 46.6 36Z', `url(#${u}a)`, 'M35 16C41 22 42 30 41 38H50V16Z', '#7a4410', 1.7, .5)
      + czSh(u, 2, 'M19 37H45V48.6Q41 54.6 32 56Q23 54.6 19 48.6Z', `url(#${u}a)`, 'M32 34H50V58H32Z', '#7a4410', 1.7, .5) + `<path d="M30.6 38H33.4V54H30.6Z" fill="#5a3210" opacity=".6"/>` + eye(25) + eye(39)
      + czSh(u, 3, 'M10.6 37.4Q32 28.4 53.4 37.4L51 41.4Q32 34.4 13 41.4Z', `url(#${u}a)`, 'M8 40Q32 32 56 40V44H8Z', '#7a4410', 1.7, .55)
      + `<path d="M30.4 21V33.4H33.6V21Z" fill="#ffe9a8" stroke="${CZ_O}" stroke-width="1"/>` + czGl('M21.4 30Q22.4 25.4 26 23.6', .35) + ncTwk([[15, 38, 2.6, 0], [47, 30, 2.6, 1.7]]);
  }},
  elemental:{name:'Trinity Core', c:['#3a4aa0', '#0a0820'], r:'#a8c8ff', g:'#7a9aff', art:u => {
    const orb = (a, col, col2, inner) => `<g transform="rotate(${a}) translate(0 -16.6) rotate(${-a})"><g class="nc-orbr"><circle r="8" fill="${col}" opacity=".22"/><circle r="6.4" fill="url(#${u}${col2})" stroke="${CZ_O}" stroke-width="1.5"/>${inner}<path d="M-4 -2.6Q-2.6 -4.6 -.4 -4.8" fill="none" stroke="#fff" stroke-width=".9" opacity=".5" stroke-linecap="round"/></g></g>`;
    return `<defs>${czRG(u + 'f', '#ffa84a', '#b02a10', .5, .55, .6)}${czRG(u + 'i', '#8ae6ff', '#1e5ec0', .5, .55, .6)}${czRG(u + 't', '#ffe86a', '#c8860e', .5, .55, .6)}${czLG(u + 'cx', '#ffffff', '#a07af0')}</defs>`
      + `<circle cx="32" cy="32" r="16.6" fill="none" stroke="#c8d8ff" stroke-width=".7" stroke-dasharray="2 2.6" opacity=".5"/>`
      + ncG(32, 32, 'nc-core', `<path d="M0 -10L6.6 -3V4L0 10.6L-6.6 4V-3Z" fill="url(#${u}cx)" stroke="${CZ_O}" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -10L2.2 -2.4V5L0 10.6L-6.6 4V-3Z" fill="#fff" opacity=".28"/><path d="M-6.6 -3L2.2 -2.4L6.6 -3M2.2 -2.4V5" fill="none" stroke="#4a2a9a" stroke-width=".7" opacity=".6"/>`)
      + ncG(32, 32, 'nc-orb', orb(0, '#ff7a2a', 'f', `<path d="${ncFlame(.5)}" fill="#ffe08a"/>`) + orb(120, '#4ac0ff', 'i', czL('M0 -4V4M-3.5 -2L3.5 2M-3.5 2L3.5 -2', '#f0fbff', 1.3)) + orb(240, '#ffd83a', 't', `<path d="${ncBolt}" transform="scale(.33)" fill="#fffbe0" stroke="#7a4a08" stroke-width="2"/>`));
  }},
  druid:{name:'Spirit Stag', c:['#3a7a34', '#071206'], r:'#c0f08a', g:'#8ae05a', art:u => {
    const ant = k => `<g transform="translate(32 0) scale(${k} 1)">${ncStk('M4 28C8 24 14 23 16.4 16.6C17.6 13.6 17 11 16 9M9 24.4C9.6 20 8.6 16 7 12.6M14.2 21C18 20.6 20.6 18 21.6 14.4', '#e8d8b0', 2.3)}${czL('M5 27.4C9 24 14.4 22.6 16.6 17', '#fff6da', .7, .7)}</g>`;
    const hd = 'M32 26C35 26 38 27.4 39 30L45.4 28.6C45 32.6 42.4 35 39.4 35.6C39.2 41 37 47 35.4 51.6C34.4 54.4 29.6 54.4 28.6 51.6C27 47 24.8 41 24.6 35.6C21.6 35 19 32.6 18.6 28.6L25 30C26 27.4 29 26 32 26Z';
    const leaf = (x, y, d) => ncG(x, y, 'nc-leaf', '<path d="M0 -3.2C2.4 -1.4 2.4 1.4 0 3.2C-2.4 1.4 -2.4 -1.4 0 -3.2Z" fill="#a0e05a" stroke="#1a3a10" stroke-width=".8"/><path d="M0 -2.4V2.6" stroke="#4a8a24" stroke-width=".6"/>', `animation-delay:-${d}s`);
    return `<defs>${czLG(u + 'h', '#c08a54', '#6a4020')}</defs><g transform="translate(32 32) scale(.93) translate(-32 -32)">` + ant(1) + ant(-1) + czSh(u, 1, hd, `url(#${u}h)`, 'M32 20H50V60H32Z', '#3a1e0e', 1.8, .5)
      + `<path d="M32 28.6L34.2 36L32 45L29.8 36Z" fill="#f0dcb0" opacity=".55"/><path d="M29 49.8Q32 47.8 35 49.8Q34 53 32 53Q30 53 29 49.8Z" fill="#241018" stroke="${CZ_O}" stroke-width=".8"/>`
      + [27.8, 36.2].map(x => ncG(x, 36.6, 'nc-blink', '<ellipse rx="1.9" ry="1.6" fill="#c8ff7a"/><circle r=".7" fill="#fff"/>')).join('') + '</g>'
      + leaf(12, 32, 0) + leaf(51.4, 34, 1.6) + leaf(17, 47, 3) + ncRise([[14, 44, .9, .5], [50, 46, .9, 1.9]], '#d8ff9a', 3.6, 16);
  }},
  celestial:{name:'Eclipse', c:['#3a3a8e', '#0a0620'], r:'#ffe8a0', g:'#ffd060', art:u => {
    let ry = ''; for(let i = 0; i < 12; i++) ry += `<path d="M-2.4 -14.6L0 ${i % 2 ? -19 : -22.6}L2.4 -14.6Z" transform="rotate(${i * 30})"/>`;
    const moon = 'M2.43 -13.79A14 14 0 1 0 12.12 7A11.6 11.6 0 0 1 2.43 -13.79Z';   // Aussenbogen = Umriss der Sonne (r 14 um die Mitte), dreht sich nur leicht um dieselbe Mitte
    return `<defs>${czLG(u + 'y', '#fff2b0', '#f09a28')}${czLG(u + 'm', '#f4f6ff', '#8f9bd0')}</defs>` + ncG(32, 32, 'nc-spin', `<g fill="url(#${u}y)" stroke="${CZ_O}" stroke-width="1.3" stroke-linejoin="round">${ry}</g>`)
      + czC(32, 32, 14, `url(#${u}y)`, 1.8) + `<circle cx="32" cy="32" r="11" fill="none" stroke="#fff8d8" stroke-width=".8" opacity=".6"/>`
      + ncG(32, 32, 'nc-moon', czSh(u, 1, moon, `url(#${u}m)`, 'M-22 2C-12 16 4 18 16 6V28H-24Z', '#5560a0', 1.8, .55) + `<circle cx="-8.4" cy="-3.4" r="1.7" fill="#7f8ac0" opacity=".55"/><circle cx="-6" cy="5.4" r="2.2" fill="#7f8ac0" opacity=".5"/><circle cx="1" cy="9.6" r="1.2" fill="#7f8ac0" opacity=".5"/>`)
      + ncTwk([[39.6, 29, 3.6, 0], [12.6, 16.6, 2.4, 1.1], [52, 15, 2.2, 2.2], [51.6, 50, 2.4, .6]], '#fffbe0');
  }},
  thief:{name:'Lucky Haul', c:['#7a5426', '#160c04'], r:'#ffd884', g:'#ffc04a', art:u => {
    const coin = (x, y, d, s = 1) => ncG(x, y, 'nc-toss', `<g class="nc-flip" style="animation-delay:-${d}s"><circle r="${4.4 * s}" fill="url(#${u}g)" stroke="${CZ_O}" stroke-width="1.3"/><circle r="${2.7 * s}" fill="none" stroke="#a8640e" stroke-width=".8"/></g>`, `animation-delay:-${d}s`);
    return `<defs>${czLG(u + 'g', '#ffe88a', '#e09a1e')}${czLG(u + 'p', '#b87a44', '#5a3216')}</defs>` + coin(32, 13.4, 0, 1.08)
      + `<g>${czC(25.4, 26.4, 4.2, `url(#${u}g)`, 1.3)}${czC(38.4, 26.2, 4.2, `url(#${u}g)`, 1.3)}${czC(32, 24.6, 4.6, `url(#${u}g)`, 1.3)}</g>`
      + czSh(u, 1, 'M24 31C14.6 36 11.6 45 14.4 50.4C17.4 55 46.6 55 49.6 50.4C52.4 45 49.4 36 40 31Z', `url(#${u}p)`, 'M36 28C44 36 46 46 41 56H56V28Z', '#2e160a', 1.8, .5)
      + czSh(u, 2, 'M20 26.4Q26 29.6 32 27.6Q38 29.6 44 26.4L40.6 32H23.4Z', '#c88a52', 'M18 30H46V34H18Z', '#6a3c1c', 1.6, .6) + ncStk('M23.4 32.4Q32 35 40.6 32.4', '#d8283c', 2.2, 2.2) + `<path d="M39.6 33L44.6 38M39.6 33L41 39.4" stroke="${CZ_O}" stroke-width="3.6" stroke-linecap="round"/><path d="M39.6 33L44.6 38M39.6 33L41 39.4" stroke="#d8283c" stroke-width="1.8" stroke-linecap="round"/>`
      + `<circle cx="32" cy="44" r="5.6" fill="#e8a83a" stroke="${CZ_O}" stroke-width="1.3"/><circle cx="32" cy="44" r="3.9" fill="none" stroke="#8a5210" stroke-width=".8"/><path d="${czStar(32, 44, 3, 1.3, 4)}" fill="#8a5210"/>${czL('M17.6 47.6Q17 42.6 20.6 39M46.6 47.6Q47 43.4 44.6 40.4', '#e8b88a', .9, .45)}`
      + czGl('M18 45Q18 39.4 22.6 36', .28) + ncTwk([[17, 27, 2.6, .4], [47.6, 27.6, 2.6, 1.9]], '#fff2b8');
  }},
  assassin:{name:'Moonlit Blades', c:['#4a2a86', '#0c0618'], r:'#c8a8ff', g:'#9a6aff', art:u => {
    const dg = k => `<g transform="translate(32 32.6) scale(${k} 1) rotate(42)">${czSh(u, 'd' + (k > 0 ? 1 : 2), 'M0 -24.4C4 -19 5 -10 3.4 5H-3.4C-3.8 -8 -3.4 -18 0 -24.4Z', `url(#${u}s)`, 'M0 -26L.8 6H8V-26Z', '#55558e', 1.6, .7)}${czL('M-1.4 -15V2', '#fff', .7, .6)}<path d="M-8 3.4Q0 6.8 8 3.4L6.8 7.4Q0 9.8 -6.8 7.4Z" fill="#8a5af0" stroke="${CZ_O}" stroke-width="1.4" stroke-linejoin="round"/><path d="M-2.1 8.6H2.1V17.4H-2.1Z" fill="#2c2040" stroke="${CZ_O}" stroke-width="1.4"/>${czL('M-1.8 11L1.8 12.4M-1.8 13.8L1.8 15.2', '#a890e8', 1)}<circle cy="19.4" r="2.6" fill="#c09aff" stroke="${CZ_O}" stroke-width="1.3"/></g>`;
    return `<defs>${czLG(u + 's', '#ffffff', '#b4b0e0')}${czRG(u + 'm', '#efe4ff', '#a884ec', .4, .36, .75)}</defs>` + ncG(32, 27.6, 'nc-glow', `<circle r="16.4" fill="url(#${u}m)" stroke="${CZ_O}" stroke-width="1.5"/><g fill="#8a66d0" opacity=".4"><circle cx="-1" cy="-10.6" r="2.4"/><circle cx="5" cy="-7.4" r="1.3"/><circle cx="-11" cy="1" r="2"/><circle cx="11.4" cy="2" r="1.8"/></g>`)
      + dg(-1) + dg(1) + ncG(32, 31, 'nc-slash', `<path d="M-21 11Q0 1.6 21 -11Q3 5.4 -21 11Z" fill="#fff"/>`) + ncTwk([[16.4, 14.8, 2.8, 0], [47.6, 14.8, 2.8, 1.6]]);
  }},
  deathbringer:{name:'Plague Mask', c:['#3c6a2a', '#080f06'], r:'#b8f06a', g:'#8ae03a', art:u => {
    return `<defs>${czLG(u + 'l', '#d8c49a', '#8a6a44')}${czLG(u + 'h', '#4a4058', '#1a1424')}${czRG(u + 'e', '#e8ff8a', '#3a9a1a', .45, .4, .6)}</defs>`
      + ncRise([[15, 46, 1.8, 0], [20, 51, 1.3, 1.3], [48, 49, 1.6, .7], [44, 53, 1.2, 2.1], [51, 42, 1.1, 2.8]], '#a0f04a', 3.6, 20)
      + `<path d="M19 36C16.4 44 12 50 8 66H56C52 52 47 47 43 42Z" fill="#241c30" stroke="${CZ_O}" stroke-width="1.6"/>${czL('M20.6 47Q19 54 18.6 62M43.6 49Q46 55 46.6 62', '#5a4a70', 1.1, .7)}`
      + czSh(u, 1, 'M20 26C19 36 22 43 29 45C34 46 38 48 42.6 53.4C45 51 45.6 44 43.4 38C42.4 33 43 29 43.4 26Z', `url(#${u}l)`, 'M18 38C28 40 36 42 42 54L20 56Z', '#5a3e24', 1.8, .5)
      + czL('M33.6 43.4Q39 45.6 42.4 50.4', '#5a3e24', 1) + `<circle cx="37.4" cy="42.6" r=".8" fill="#3a2414"/><circle cx="40" cy="44.6" r=".8" fill="#3a2414"/>` + czL('M21 40L25.4 37.6M22.8 42.8L26.6 39.8', '#5a3e24', .9)
      + czC(31.4, 32.4, 6.6, '#b8862e', 1.6) + `<g class="nc-glow2">${czC(31.4, 32.4, 4.6, `url(#${u}e)`, 1.1)}</g><circle cx="29.8" cy="30.8" r="1.2" fill="#fff" opacity=".7"/>`
      + czSh(u, 2, 'M19 24C19.6 15 23 9.6 32 9.6C41 9.6 44.4 15 45 24Z', `url(#${u}h)`, 'M35 8C40 14 41 20 40 26H48V8Z', '#0c0814', 1.7, .7) + `<path d="M19 19.6Q32 23.4 44.8 19.6L45 24H19Z" fill="#7a9a2a" stroke="${CZ_O}" stroke-width="1.1"/>`
      + czSh(u, 3, 'M9.4 26.6Q12 22.6 19 23Q32 26.6 45 23Q52 22.6 54.6 26.6Q43 30.4 32 30Q21 30.4 9.4 26.6Z', `url(#${u}h)`, 'M8 27Q32 31 56 27V32H8Z', '#0c0814', 1.7, .6) + czGl('M23.4 17Q24.8 13.2 28.4 12', .22);
  }},
  deadeye:{name:'Deadeye Mark', c:['#8a4a1c', '#180a04'], r:'#ffc890', g:'#ff9a3a', art:u => {
    const eye = 'M14.6 32Q23 21.4 32 21.4Q41 21.4 49.4 32Q41 42.6 32 42.6Q23 42.6 14.6 32Z';
    return `<defs>${czRG(u + 'i', '#ffe07a', '#c0560e', .45, .4, .62)}${czLG(u + 'w', '#fff4e4', '#d0b094')}</defs>` + czSh(u, 1, eye, `url(#${u}w)`, 'M12 30Q22 25 32 25Q42 25 52 30V16H12Z', '#8a6448', 1.8, .65)
      + ncG(32, 32, 'nc-look', `<circle r="8.6" fill="url(#${u}i)" stroke="${CZ_O}" stroke-width="1.6"/><circle r="3.8" fill="#1a0a06"/><circle cx="-2.6" cy="-3" r="1.6" fill="#fff" opacity=".85"/>`)
      + ncG(32, 32, 'nc-aim', `<circle r="19.4" fill="none" stroke="${CZ_O}" stroke-width="4"/><circle r="19.4" fill="none" stroke="#e8382e" stroke-width="2"/>${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})"><path d="M0 -23.6V-17" stroke="${CZ_O}" stroke-width="4.4" stroke-linecap="round"/><path d="M0 -23.6V-17" stroke="#ff5a44" stroke-width="2.2" stroke-linecap="round"/></g>`).join('')}${[45, 135, 225, 315].map(a => `<path d="M0 -21.2V-17.6" stroke="#ffd0b0" stroke-width="1.1" transform="rotate(${a})"/>`).join('')}`);
  }},
  stormweaver:{name:'Tempest Arrow', c:['#3c3a94', '#090718'], r:'#b0c4ff', g:'#7a8aff', art:u => {
    const cl = 'M14.6 30C10 29.4 9.6 22.6 15 21.4C15.4 15.4 22.4 13.4 26 16.6C29.4 9.8 40.4 11 41.6 18C47.6 16.8 51.4 20.4 50 24.4C54 26 52.8 30.6 48.6 30.6Z';
    return `<defs>${czLG(u + 'cx', '#b4b8e8', '#4a4a90')}${czLG(u + 'y', '#fff8c0', '#ffb82a')}</defs>` + [[18, 34, 'M0 0L-3.4 6H-.4L-2.6 12', 0], [46, 34, 'M0 0L3.2 5.4H.4L2.4 11', 1.3]].map(([x, y, d, t]) => ncG(x, y, 'nc-flick', `<path d="${d}" fill="none" stroke="#e8f0ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`, `animation-delay:-${t}s`)).join('')
      + ncG(32, 38, 'nc-bolt', `<path d="M3.6 -13.6L-6.6 2.4H-1L-2.4 7.4H-6.8L-1.4 17.4L6.6 9H2.6L8 -3.4H2L6.8 -13.6Z" fill="url(#${u}y)" stroke="${CZ_O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M3.8 -11.6L-3.6 .8" stroke="#fff" stroke-width=".9" opacity=".7" stroke-linecap="round"/>`)
      + ncG(0, 0, 'nc-float', `<path d="M28 18C29 11.6 36 8.6 41 11.6C46 10 51.6 13.6 51 18.4C54.4 20 53.6 25 49.6 25H30Z" fill="#5a5ca8" stroke="${CZ_O}" stroke-width="1.6" stroke-linejoin="round"/>`, 'animation-delay:-2s')
      + ncG(0, 0, 'nc-float', czSh(u, 1, cl, `url(#${u}cx)`, 'M8 27Q18 23 28 26Q40 29 54 23V34H8Z', '#2a2a64', 1.8, .7) + czGl('M18.4 20.6Q20 17.6 23.4 18M29.4 15.6Q32.4 12.8 36.4 14', .38))
      + ncRise([[23, 50, .8, .4], [42, 51, .8, 1.8]], '#c8d4ff', 3, 9);
  }},
  rift:{name:'Rift Gate', c:['#1e6a7a', '#051018'], r:'#8af0ff', g:'#4ad8f0', art:u => {
    let sp = ''; for(let k = 0; k < 4; k++){ const p = []; for(let i = 0; i <= 9; i++){ const a = k * 90 + i * 19, r = 14.4 - i * 1.4; p.push(czPol(0, 0, r, a)); } sp += `<path d="${czCR(p, false)}" fill="none" stroke="${k % 2 ? '#e8b0ff' : '#b8fbff'}" stroke-width="${k % 2 ? 1.6 : 2.2}" stroke-linecap="round" opacity=".85"/>`; }
    const st = [[-17.6, -11, 20, 0], [17.4, -12.4, -15, 1.2], [-19, 9, -12, 2.3], [18.6, 10.4, 24, .7]].map(([x, y, a, d]) => ncG(32 + x, 32 + y, 'nc-float', `<g transform="rotate(${a})"><path d="M-3.6 -4L2.4 -5L4.4 1L.8 5L-3.8 3Z" fill="url(#${u}s)" stroke="${CZ_O}" stroke-width="1.4" stroke-linejoin="round"/><path d="M-.8 -2.2L1 0L-.8 2" fill="none" stroke="#8af0ff" stroke-width="1" stroke-linecap="round"/></g>`, `animation-delay:-${d}s`)).join('');
    return `<defs>${czRG(u + 'vx', '#f4e0ff', '#3a1a8a', .5, .5, .5)}${czLG(u + 's', '#9ab0c4', '#3e4e66')}<linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8af4ff"/><stop offset="1" stop-color="#b46aff"/></linearGradient></defs>`
      + `<g transform="translate(32 32) scale(.8 1.12)"><circle r="16.6" fill="${CZ_O}"/><circle r="15" fill="url(#${u}vx)"/><g class="nc-swirl">${sp}</g><circle r="15.8" fill="none" stroke="url(#${u}r)" stroke-width="2.6"/></g>` + ncG(32, 32, 'nc-core', '<circle r="3.4" fill="#fff" opacity=".9"/>') + st;
  }},
  knockout:{name:'Golden Glove', c:['#a02c2c', '#1c0506'], r:'#ffd890', g:'#ff8a4a', art:u => {
    return `<defs>${czLG(u + 'r', '#ff5a4a', '#a80f1e')}${czLG(u + 'y', '#fff2a8', '#f09a24')}${czLG(u + 'w', '#ffffff', '#b8c0d4')}</defs>` + ncG(32, 29.6, 'nc-burst', `<path d="${czStar(0, 0, 21.6, 14.4, 12, -80)}" fill="url(#${u}y)" stroke="${CZ_O}" stroke-width="1.6" stroke-linejoin="round"/>`)
      + ncG(32, 32, 'nc-punch', `<g transform="translate(-32 -32) rotate(-10 32 32)">${czSh(u, 2, 'M23.6 42.6H42.4L43.4 53.6Q33 56.6 22.6 53.6Z', `url(#${u}w)`, 'M34 40H46V58H34Z', '#7a84a0', 1.7, .5)}${czL('M23.4 47.4Q33 49.4 42.8 47.4', '#d8283c', 1.6)}`
        + czSh(u, 1, 'M20.6 38C16.6 30 17 19.6 24.4 15.4C32 11.4 43.6 13 46.6 20.4C49.4 27.6 47.6 36 43.4 43.4H23C22 41.8 21.4 40 20.6 38Z', `url(#${u}r)`, 'M40 10C44 22 40 36 30 46H52V10Z', '#5e0612', 1.8, .5)
        + czSh(u, 3, 'M20.4 37.4C15.6 35.4 13.6 29.4 15.8 25.6C18 22.4 22.4 23.4 24.4 27C26 30 28.4 31.4 31 31.6C31.6 36 26.6 39.6 20.4 37.4Z', `url(#${u}r)`, 'M12 33C20 36 26 35 32 31V42H12Z', '#5e0612', 1.7, .5) + `${czL('M27 38.4H40', '#5e0612', 1, .8)}${czGl('M25 20.6Q28.4 17 33.4 16.8', .4, 1.3)}</g>`)
      + ncTwk([[49.6, 13.6, 3, 0], [13.6, 17, 2.6, 1.5]], '#fffbe0');
  }},
  drunkmaster:{name:'Drunken Gourd', c:['#8a5a20', '#170b04'], r:'#ffd890', g:'#ffb04a', art:u => {
    const g = 'M-2.6 -14C-2.6 -12.4 -4 -11.6 -5.6 -10.4C-10 -7 -8.6 -1 -5.4 1.4C-12.6 3.6 -15.4 9.4 -13.4 15C-11 21.4 11 21.4 13.4 15C15.4 9.4 12.6 3.6 5.4 1.4C8.6 -1 10 -7 5.6 -10.4C4 -11.6 2.6 -12.4 2.6 -14Z';
    return `<defs>${czLG(u + 'g', '#f0b860', '#9a5a1c')}${czLG(u + 'n', '#ffc85a', '#d8641e')}</defs>` + ncG(32, 33, 'nc-wine', `<path d="M1 -20.6C13 -23.4 23 -13.6 22 -1C21 11.6 9.6 20.6 -3.4 19.6C-13 18.8 -19.6 12 -21.4 2.6C-17 9.6 -11 13.6 -3 14C7.4 14.4 15.6 8 16.6 -1.6C17.4 -10.6 11.4 -17.6 1 -20.6Z" fill="url(#${u}n)" stroke="${CZ_O}" stroke-width="1.6" stroke-linejoin="round"/>${czL('M10.6 -17.4C17.4 -13.6 20.4 -7 19.4 0M8 14.6C2 17.4 -5 17.4 -10.6 14.4', '#fff0c0', 1.1, .75)}<circle cx="-21" cy="-3" r="1.7" fill="#ffb84a" stroke="${CZ_O}" stroke-width="1.1"/><circle cx="-18.4" cy="-8" r="1.1" fill="#ffb84a" stroke="${CZ_O}" stroke-width=".9"/>`) + ncRise([[14.6, 46, 1.7, 0], [18.4, 38, 1.1, 1.5], [49, 47, 1.7, .8], [46, 38, 1.1, 2.3]], '#ffe6b0', 3.4, 18)
      + ncG(32, 11, 'nc-sway', `<g transform="translate(0 20.6) scale(1.09)">${czSh(u, 1, g, `url(#${u}g)`, 'M4 -18C10 -8 6 0 6 3C12 10 8 18 0 22H22V-18Z', '#5a2c0c', 1.8, .5)}<path d="M-3 -18.6H3V-13.4H-3Z" fill="#6a3a1c" stroke="${CZ_O}" stroke-width="1.4" stroke-linejoin="round"/>`
        + `${ncStk('M-6.4 .8Q0 3.6 6.4 .8', '#e0303a', 2.4, 2.2)}<path d="M5.6 1.6C9.6 3.6 9.6 7.6 8.4 11.4" fill="none" stroke="${CZ_O}" stroke-width="3.4" stroke-linecap="round"/><path d="M5.6 1.6C9.6 3.6 9.6 7.6 8.4 11.4" fill="none" stroke="#e0303a" stroke-width="1.7" stroke-linecap="round"/><path d="M6.6 11L10.2 11.4L9.4 16.6L6 16Z" fill="#ffcf5a" stroke="${CZ_O}" stroke-width="1" stroke-linejoin="round"/>`
        + `<circle cx="-2.6" cy="10.4" r="5.6" fill="#fff0cc" stroke="${CZ_O}" stroke-width="1.2"/><path d="M-2.6 6.8A3.6 3.6 0 1 1 -6 11.4A2.4 2.4 0 1 1 -2.6 12.6" fill="none" stroke="#c0282e" stroke-width="1.4" stroke-linecap="round"/>${czGl('M-6.4 -7.4Q-6.2 -9 -4.4 -10', .45)}</g>`, '--a:7deg')
      + ncTwk([[16, 19, 2.6, .2], [48, 21, 2.6, 1.8]], '#fff2c8');
  }},
  nightfighter:{name:'Midnight Fist', c:['#2c3a7a', '#070816'], r:'#8ae0ff', g:'#5a8aff', art:u => {
    const X = [16.6, 24.1, 31.6, 39.1], f = X.map((x, i) => czSh(u, 'f' + i, `M${x} 27Q${x} ${i === 0 || i === 3 ? 20.8 : 19.4} ${x + 3.75} ${i === 0 || i === 3 ? 20.8 : 19.4}Q${x + 7.5} ${i === 0 || i === 3 ? 20.8 : 19.4} ${x + 7.5} 27V38H${x}Z`, `url(#${u}k)`, `M${x + 5} 16H${x + 9}V40H${x + 5}Z`, '#9a5636', 1.6, .4)).join('');
    const win = [[8.6, 37.6, 0], [11.8, 42, 1.1], [52.6, 36, .6], [56, 41, 2], [52.6, 46, 1.5], [8.8, 46.6, 2.6]].map(([x, y, d]) => ncG(x, y, 'nc-flick2', '<rect x="-1" y="-1.3" width="2" height="2.6" rx=".3" fill="#ffe08a"/>', `animation-delay:-${d}s`)).join('');
    return `<defs>${czLG(u + 'k', '#f8c8a4', '#c47e58')}${czLG(u + 'a', '#fff0a0', '#d08a1e')}${czRG(u + 'm', '#fff', '#b4ccff', .4, .4, .7)}</defs><circle cx="32" cy="17.6" r="10.4" fill="url(#${u}m)" opacity=".92"/><g fill="#7a94d8" opacity=".35"><circle cx="28" cy="12.4" r="1.7"/><circle cx="36" cy="13" r="1.1"/></g><path d="M2 64V35H6.6V31.6H14V38H19V64ZM45 64V40H50V31H58V36H62V64Z" fill="#090b1e"/>` + win
      + ncG(32, 36, 'nc-punch2', `<g transform="translate(-32 -36)">${czSh(u, 'cu', 'M20.4 50H43.4L45.6 62H18.2Z', '#33407a', 'M34 48H48V64H34Z', '#121836', 1.7, .6)}<path d="M19.6 47.4H44V52H19.6Z" fill="#f4f6fc" stroke="${CZ_O}" stroke-width="1.5" stroke-linejoin="round"/>${ncGem(32, 49.8, 1.6, '#ffcf5a', '#fff')}`
        + czSh(u, 'p', 'M16.6 34H46.6V41Q46.4 47.6 40 48H23.6Q16.6 47.6 16.6 41Z', `url(#${u}k)`, 'M37 32H52V52H20Q38 48 37 32Z', '#9a5636', 1.7, .4) + f
        + `<path d="M14.8 27.4Q14.8 25 17 25H46.2Q48.4 25 48.4 27.4V30.6Q48.4 33 46.2 33H17Q14.8 33 14.8 30.6Z" fill="url(#${u}a)" stroke="${CZ_O}" stroke-width="1.7"/><path d="M15.6 30.4H47.6V30.6Q47.6 32.2 46.2 32.2H17Q15.6 32.2 15.6 30.6Z" fill="#8a5210" opacity=".5"/>${X.map(x => `<circle cx="${x + 3.75}" cy="28.6" r="1.7" fill="#fff6c8" stroke="#8a5210" stroke-width=".8"/>`).join('')}${czGl('M17.4 26.6H45', .6)}`
        + czSh(u, 't', 'M17 38.4C23 34.8 33 35.2 38.6 38C41.4 39.6 40.4 43.8 37 43.6C31 43.2 25.6 43.2 19.4 45.2C16.4 44.4 15.4 40 17 38.4Z', `url(#${u}k)`, 'M14 42Q28 39.6 42 42V48H14Z', '#9a5636', 1.6, .45) + `<path d="M35 37.8Q38.6 38.4 38.8 40.6Q37 41.6 34.6 41Z" fill="#ffe4d0" opacity=".7"/></g>`)
      + ncTwk([[46, 25.6, 3.2, .3], [17.6, 25.6, 2.6, 1.9]]);
  }},
  chainweaver:{name:'Bound Soul', c:['#20607a', '#040f16'], r:'#8ae8ff', g:'#4ac8f0', art:u => {
    let ch = ''; for(let i = 0; i < 10; i++){ const a = i * 36; ch += `<g transform="rotate(${a}) translate(0 -18.4)">${i % 2 ? `<path d="M-5.4 0H5.4" stroke="${CZ_O}" stroke-width="5" stroke-linecap="round"/><path d="M-5.4 0H5.4" stroke="#8c9cb8" stroke-width="2.6" stroke-linecap="round"/><path d="M-4.6 -.7H4.6" stroke="#fff" stroke-width=".7" opacity=".5" stroke-linecap="round"/>` : `<rect x="-6" y="-3.6" width="12" height="7.2" rx="3.6" fill="none" stroke="${CZ_O}" stroke-width="4.4"/><rect x="-6" y="-3.6" width="12" height="7.2" rx="3.6" fill="none" stroke="url(#${u}s)" stroke-width="2.2"/>`}</g>`; }
    return `<defs>${czLG(u + 's', '#eaf2fc', '#7a8aa8')}${czLG(u + 'f', '#e8ffff', '#2aa0e0')}</defs>` + ncG(32, 32, 'nc-spin2', ch)
      + ncG(32, 32.6, 'nc-soul', `<path d="${ncFlame(1.24)}" fill="url(#${u}f)" stroke="${CZ_O}" stroke-width="1.7" stroke-linejoin="round"/><path d="${ncFlame(.7)}" transform="translate(0 3.8)" fill="#fff" opacity=".45"/><ellipse cx="-2.6" cy="3.4" rx="1.3" ry="1.9" fill="#0c3048"/><ellipse cx="2.6" cy="3.4" rx="1.3" ry="1.9" fill="#0c3048"/>`)
      + ncRise([[26, 24, .8, 0], [38, 25, .8, 1.5]], '#c8f8ff', 3, 8);
  }},
  runebinder:{name:'Living Rune', c:['#6a2a8a', '#12041c'], r:'#e8a8ff', g:'#d06aff', art:u => {
    const st = 'M22.6 17.4L31 11.6L41 16L43.6 31L41.4 47.6L33 53L22.4 48.4L20.4 32Z';
    const rn = [[13.4, 24, 'M-1.8 -3V3M-1.8 -3L2 -.4L-1.8 1.4', 0], [50.8, 24, 'M0 -3V3M-2.2 -1.2L0 -3L2.2 -1.2', 1.2], [13.8, 42, 'M-2 -3L2 3M2 -3L-2 3', 2.4], [50.4, 42, 'M-1.8 3V-3L1.8 0V3', 3.6]].map(([x, y, d, t]) => ncG(x, y, 'nc-rune', `<path d="${d}" fill="none" stroke="#f4c8ff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`, `animation-delay:-${t}s`)).join('');
    const main = 'M27.4 42.6V22.4L37 29.4L27.4 35.4M32 32.6L37.4 42.6';
    return `<defs>${czLG(u + 's', '#8a86a8', '#3a3454')}</defs>` + rn + ncG(0, 0, 'nc-float', czSh(u, 1, st, `url(#${u}s)`, 'M33 8L36 22L33 36L36 58H50V8Z', '#1c1630', 1.9, .6) + czL('M22.8 18L31 12.4L40 16.4', '#c8c4e0', .9, .6) + czL('M23 40L25.6 43.4M40.6 21L38.6 24', '#1c1630', 1, .7)
      + `<path d="${main}" fill="none" stroke="#1a0a26" stroke-width="5.4" stroke-linecap="round" stroke-linejoin="round"/><g class="nc-glow"><path d="${main}" fill="none" stroke="#c04aff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${main}" fill="none" stroke="#fbe4ff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g>`)
      + ncRise([[20, 52, .9, .3], [44, 52, .9, 1.8]], '#f0b8ff', 3.4, 12);
  }},
  soulforger:{name:'Soul Anvil', c:['#8a4420', '#160804'], r:'#ffc08a', g:'#ff8a3a', art:u => {
    const an = 'M10.4 36.4C16 36.6 19 37 21 38V35.4H50V40C46 41 42.6 42.6 40.6 45.4V48.4L45.4 52V55H22V52L26.4 48.4V45.4C22 44 14 43 10.4 36.4Z';
    const sp = [[-13, -7, 0], [-9.6, -12, .04], [11.6, -10.4, .02], [14.6, -4.4, .06], [2, -14, .05]].map(([x, y, d]) => ncG(32, 34, 'nc-spark', `<circle r="1.3" fill="#a8f4ff"/>`, `--x:${x}px;--y:${y}px`)).join('');
    return `<defs>${czLG(u + 'a', '#a8b0c8', '#3c4460')}${czLG(u + 'h', '#d8dce8', '#6a7290')}${czLG(u + 'w', '#c07a40', '#6a3818', 1, 0)}</defs>`
      + ncG(33, 33.4, 'nc-hit', `<ellipse rx="12" ry="4.6" fill="#8af0ff"/>`)
      + czSh(u, 1, an, `url(#${u}a)`, 'M8 40.6H54V58H8Z', '#1c2238', 1.8, .55) + czL('M22 36.8H48.6', '#e8eefc', 1, .55) + `<path d="M26 34.2H40V36.6H26Z" fill="#7af0ff" stroke="${CZ_O}" stroke-width="1.1" stroke-linejoin="round"/>` + sp
      + ncG(51, 26.4, 'nc-hammer', `<g transform="translate(-51 -26.4)"><path d="M34 21.4L52.4 24.4Q54 26.2 52 28L33.6 25.2Z" fill="url(#${u}w)" stroke="${CZ_O}" stroke-width="1.5" stroke-linejoin="round"/>${czSh(u, 2, 'M27.4 13.4L36.8 14.8L34.8 31L25.4 29.8Z', `url(#${u}h)`, 'M32 12L38 13V33H30Z', '#3a4260', 1.7, .6)}<path d="M27 17.4L36.4 18.8L36 21.4L26.6 20Z" fill="#6ae8ff" opacity=".85"/></g>`);
  }},
  acolyte:{name:'Elder Gaze', c:['#1e6a50', '#04100c'], r:'#8af0c0', g:'#3ad89a', art:u => {
    const hd = 'M32 10.6C43.6 10.6 49.6 19 48.8 28.4C48.4 34 45.6 38 41.6 40.4H22.4C18.4 38 15.6 34 15.2 28.4C14.4 19 20.4 10.6 32 10.6Z';
    const tn = [['M-9.4 0C-13 5 -15.6 8 -14 13.4C-13 16 -10 15.4 -10.4 12.8', 0, 6], ['M-4.8 0C-6.6 6 -8 10 -5.6 15.4C-4.4 17.6 -2 16.6 -2.8 14.4', .5, 4], ['M0 0C1.4 6 -1 11 1 16.6', 1, 3], ['M4.8 0C6.6 6 8 10 5.6 15.4C4.4 17.6 2 16.6 2.8 14.4', 1.5, 4], ['M9.4 0C13 5 15.6 8 14 13.4C13 16 10 15.4 10.4 12.8', 2, 6]].map(([d, t, a]) => ncG(32, 37.4, 'nc-sway', ncStk(d, '#3aa884', 3.6, 2.8) + czL(d, '#9af0cc', .8, .4), `--a:${a}deg;animation-delay:-${t}s`)).join('');
    const eye = (x, k) => `<g transform="translate(${x} 29.4) scale(${k} 1)"><path d="M-6 -3.4Q1.6 -3 5.4 2.6Q-2.6 5 -6 -3.4Z" fill="#0a1a14" stroke="${CZ_O}" stroke-width="1.3" stroke-linejoin="round"/><g class="nc-blink"><path d="M-4.6 -2.2Q1 -1.8 3.6 1.9Q-2 3.2 -4.6 -2.2Z" fill="#ffe04a"/><path d="M-.6 -1.4V2" stroke="#3a1a04" stroke-width="1.1" stroke-linecap="round"/></g></g>`;
    return `<defs>${czLG(u + 'h', '#6ad8a8', '#1e6a54')}</defs>` + tn + czSh(u, 1, hd, `url(#${u}h)`, 'M34 8C44 18 43 32 34 42H54V8Z', '#0c3a30', 1.8, .5) + czL('M26.6 17Q29 14.6 32 17.4Q35 14.6 37.4 17M28.4 21.4Q32 19.4 35.6 21.4', '#0c3a30', 1.1, .7) + `<circle cx="20.6" cy="22.6" r="1.4" fill="#a8f4d0" opacity=".5"/><circle cx="43" cy="21" r="1.1" fill="#a8f4d0" opacity=".45"/><circle cx="41" cy="16.6" r=".9" fill="#a8f4d0" opacity=".4"/>` + eye(24.4, 1) + eye(39.6, -1) + czGl('M20.4 19.4Q22.4 14.8 27 13.4', .3);
  }},
  dreamweaver:{name:'Dreamcatcher', c:['#5a3aa0', '#0e0624'], r:'#f0b8ff', g:'#c88aff', art:u => {
    let web = ''; const n = 8; for(const [r, q] of [[12.4, 9], [9, 6.6]]) for(let i = 0; i < n; i++){ const a = czPol(0, 0, r, i * 45 + (r < 10 ? 22.5 : 0)), b = czPol(0, 0, r, i * 45 + 45 + (r < 10 ? 22.5 : 0)), m = czPol(0, 0, q, i * 45 + 22.5 + (r < 10 ? 22.5 : 0)); web += `M${czF(a[0])} ${czF(a[1])}Q${czF(m[0])} ${czF(m[1])} ${czF(b[0])} ${czF(b[1])}`; }
    const fe = (x, y, s, d, c) => ncG(x, y, 'nc-sway', `<path d="M0 -1V5" stroke="${CZ_O}" stroke-width="2.2"/><path d="M0 -1V5" stroke="#e8d0a0" stroke-width="1"/><circle cy="3" r="1.7" fill="#7af0ff" stroke="${CZ_O}" stroke-width=".9"/><g transform="translate(0 5) scale(${s})"><path d="M0 0C4 3 4 10 0 15C-4 10 -4 3 0 0Z" fill="${c}" stroke="${CZ_O}" stroke-width="1.4" stroke-linejoin="round"/><path d="M0 1.4V13M0 6L2 4.6M0 9L2.2 7.4M0 6L-2 4.6M0 9L-2.2 7.4" stroke="#fff" stroke-width=".6" opacity=".6"/></g>`, `--a:9deg;animation-delay:-${d}s`);
    return `<defs>${czLG(u + 'r', '#e8b884', '#8a5030')}${czRG(u + 'i', '#ffd8ff', '#8a2ae0', .45, .4, .6)}</defs>` + fe(21, 37.6, .82, 0, '#b48aff') + fe(43, 37.6, .82, 1.4, '#ff9ae0') + fe(32, 40, .92, .7, '#8ad8ff')
      + `<g transform="translate(32 26.4)"><circle r="14.6" fill="#1a0c34" opacity=".75"/><path d="${web}" fill="none" stroke="#f0dcff" stroke-width=".9" opacity=".8"/><circle r="14.6" fill="none" stroke="${CZ_O}" stroke-width="5.4"/><circle r="14.6" fill="none" stroke="url(#${u}r)" stroke-width="3"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M-1.6 -16L1.6 -13.2" stroke="#fff0d0" stroke-width="1" transform="rotate(${a})" opacity=".7"/>`).join('')}`
      + `<g class="nc-blink2"><path d="M-7.6 0Q0 -7 7.6 0Q0 7 -7.6 0Z" fill="#fbf4ff" stroke="${CZ_O}" stroke-width="1.4" stroke-linejoin="round"/><circle r="3.6" fill="url(#${u}i)" stroke="${CZ_O}" stroke-width="1"/><circle r="1.4" fill="#1a0628"/><circle cx="-1.2" cy="-1.3" r=".8" fill="#fff"/></g></g>` + ncTwk([[12, 15, 2.6, 0], [52.4, 14, 2.6, 1.4], [54, 36, 2, 2.3]], '#ffe8ff');
  }},
  tidecaller:{name:"Tide's Command", c:['#1c5a9a', '#030c1c'], r:'#8ad8ff', g:'#3aa8ff', art:u => {
    const tr = 'M-1.8 26V-4.6C-9 -5.4 -13 -10 -12.6 -18.4L-15.6 -17.4L-11 -25L-6.6 -17.4L-9.2 -18C-9 -12.6 -6.6 -9.4 -1.8 -8.6V-20L-4.4 -19.2L0 -28L4.4 -19.2L1.8 -20V-8.6C6.6 -9.4 9 -12.6 9.2 -18L6.6 -17.4L11 -25L15.6 -17.4L12.6 -18.4C13 -10 9 -5.4 1.8 -4.6V26Z';
    const wave = (y, col, hl, cls, o) => `<g transform="translate(0 ${y})"><g class="${cls}"><path d="M-32 0Q-28 -5 -24 0T-16 0T-8 0T0 0T8 0T16 0T24 0T32 0T40 0T48 0T56 0T64 0T72 0T80 0T88 0T96 0V30H-32Z" fill="${col}" stroke="${CZ_O}" stroke-width="1.5"/><path d="M-32 2.4Q-28 -2.6 -24 2.4T-16 2.4T-8 2.4T0 2.4T8 2.4T16 2.4T24 2.4T32 2.4T40 2.4T48 2.4T56 2.4T64 2.4T72 2.4T80 2.4T88 2.4T96 2.4" fill="none" stroke="${hl}" stroke-width="1" opacity="${o}"/></g></g>`;
    return `<defs>${czLG(u + 'g', '#ffeaa0', '#c8801e')}${czLG(u + 'w1', '#2a7ac8', '#0c2c60')}${czLG(u + 'w2', '#4ac0f0', '#145a9a')}</defs>` + wave(43, `url(#${u}w1)`, '#8ad0ff', 'nc-wave r', .6)
      + ncG(32, 38, 'nc-float', `<path d="${tr}" fill="url(#${u}g)" stroke="${CZ_O}" stroke-width="1.7" stroke-linejoin="round"/>${czL('M-.8 -18V20', '#fff6d0', .8, .6)}<g class="nc-glow">${ncGem(0, -6.6, 4.2, '#3ae0ff', '#e0fcff')}</g>`)
      + wave(49, `url(#${u}w2)`, '#e0faff', 'nc-wave', .85) + ncRise([[16, 44, 1.3, 0], [48, 43, 1.3, 1.4], [22, 40, .9, 2.3], [43, 38, .9, .6]], '#c8f2ff', 3.4, 14);
  }},
  melody:{name:'Sylvan Lyre', c:['#3a7a4a', '#06140a'], r:'#c8f8a0', g:'#a0f07a', art:u => {
    const arm = k => `<g transform="translate(32 0) scale(${k} 1)">${ncStk('M8.6 46C15.6 40 13.6 32 11.4 27C9.6 22.4 11 16.4 16 14.4C18.6 13.6 20 16.2 18 17.6', `url(#${u}g)`, 3.4, 2.8)}${czL('M9.4 44C14.6 39 12.8 32 10.8 27', '#fff4c0', .8, .55)}</g>`;
    const str = [-6, -3, 0, 3, 6].map((x, i) => ncG(32 + x, 34, 'nc-str', `<path d="M0 -11V12" stroke="#fffbe0" stroke-width=".9" stroke-linecap="round"/>`, `animation-delay:-${i * .35}s`)).join('');
    const note = (x, y, d, c) => ncG(x, y, 'nc-note', `<ellipse cx="-1.4" cy="2.6" rx="2.2" ry="1.7" fill="${c}" stroke="${CZ_O}" stroke-width=".9" transform="rotate(-18 -1.4 2.6)"/><path d="M.6 2.2V-4.4Q3.6 -3.4 3.4 -.6" fill="none" stroke="${CZ_O}" stroke-width="2.4" stroke-linecap="round"/><path d="M.6 2.2V-4.4Q3.6 -3.4 3.4 -.6" fill="none" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/>`, `animation-delay:-${d}s`);
    return `<defs><linearGradient id="${u}g" gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="0" y2="50"><stop offset="0" stop-color="#ffeb9a"/><stop offset="1" stop-color="#c07a1e"/></linearGradient></defs>` + str + arm(1) + arm(-1) + ncStk('M19.4 23Q32 19.4 44.6 23', `url(#${u}g)`, 3, 2.8)
      + czSh(u, 1, 'M20.6 45Q32 40.6 43.4 45Q43 53.6 32 54.6Q21 53.6 20.6 45Z', `url(#${u}g)`, 'M20 50Q32 47 44 50V58H20Z', '#7a4210', 1.7, .5) + `<path d="M32 45.4C34.4 47 34.4 49.6 32 51.6C29.6 49.6 29.6 47 32 45.4Z" fill="#8ae06a" stroke="${CZ_O}" stroke-width="1"/>` + note(12.4, 38, 0, '#d8ff9a') + note(51.6, 40, 1.5, '#ffd8f0') + ncTwk([[50, 13, 2.4, .8], [14, 13.4, 2.4, 2.2]], '#f4ffd8');
  }},
  dissrapper:{name:'Gold Mic', c:['#9a3a6a', '#1a0412'], r:'#ffb0d0', g:'#ff5a9a', art:u => {
    let gr = ''; for(let i = -2; i <= 2; i++) gr += `<path d="M${i * 3.6} -11V11M-11 ${i * 3.6}H11"/>`;
    const wv = k => `<g transform="translate(32 21.6) scale(${k} 1)">${[0, 1, 2].map(i => `<g class="nc-wav" style="animation-delay:${(i * .28).toFixed(2)}s"><path d="M${13.4 + i * 3.7} ${-4.4 - i * 2.2}Q${15.8 + i * 4.1} 0 ${13.4 + i * 3.7} ${4.4 + i * 2.2}" fill="none" stroke="${['#ffffff', '#ffd6e8', '#ff9ac4'][i]}" stroke-width="2" stroke-linecap="round"/></g>`).join('')}</g>`;
    return `<defs>${czLG(u + 'g', ...NC_GOLD)}${czLG(u + 'b', '#6a6284', '#241e34', 1, 0)}<clipPath id="${u}hc"><circle r="9.8"/></clipPath></defs>` + wv(1) + wv(-1)
      + ncG(32, 40, 'nc-sway', `<g transform="translate(0 -18.4)">${czSh(u, 1, 'M-5 8.6H5L3.6 33Q0 35 -3.6 33Z', `url(#${u}b)`, 'M1 6H9V38H1Z', '#0c0814', 1.8, .55)}<path d="M-2 17H2V21.4H-2Z" fill="#ff4a86" stroke="${CZ_O}" stroke-width="1"/>${czGl('M-3 13L-2.2 29', .3)}<path d="M-6.8 7H6.8L5.8 11.8H-5.8Z" fill="#fff0b0" stroke="${CZ_O}" stroke-width="1.6" stroke-linejoin="round"/>`
        + `<circle r="10.4" fill="url(#${u}g)" stroke="${CZ_O}" stroke-width="1.9"/><g clip-path="url(#${u}hc)"><g stroke="#8a5210" stroke-width=".9" opacity=".7" transform="rotate(45)">${gr}</g><path d="M3 -13C9 -4 7 7 -2 13H15V-13Z" fill="#7a4210" opacity=".35"/><path d="M-11 -.9H11V2H-11Z" fill="#ffe9a0" stroke="#8a5210" stroke-width=".8"/></g><path d="M-6.4 -4.4Q-4.6 -7.8 -1 -8.2" fill="none" stroke="#fff" stroke-width="1.4" opacity=".6" stroke-linecap="round"/></g>`, '--a:5deg')
      + ncTwk([[18, 43, 2.8, .2], [46.6, 41, 2.8, 1.6]], '#ffe8b0');
  }},
  popidol:{name:'Superstar', c:['#c04a9a', '#2a0626'], r:'#ffd0f0', g:'#ff8ad8', art:u => {
    const beam = (x, a, d) => ncG(x, 60, 'nc-beam', `<path d="M-1.4 0L-7 -56H7L1.4 0Z" fill="url(#${u}bm)" transform="rotate(${a})"/>`, `animation-delay:-${d}s`);
    const P = []; for(let i = 0; i < 10; i++) P.push(czPol(0, 1, i % 2 ? 9.6 : 20, -90 + i * 36));
    const sd = 'M' + P.map((p, i) => { const q = P[(i + 1) % 10], s = P[(i + 9) % 10], k = i % 2 ? 0 : 3.2, v = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * k / l, a[1] + (b[1] - a[1]) * k / l]; }; if(!k) return `${czF(p[0])} ${czF(p[1])}`; const a = v(p, s), b = v(p, q); return `${czF(a[0])} ${czF(a[1])}Q${czF(p[0])} ${czF(p[1])} ${czF(b[0])} ${czF(b[1])}`; }).join('L') + 'Z';
    return `<defs>${czLG(u + 's', '#fff2a0', '#ff9a3a')}${czLG(u + 'h', '#ff8ac8', '#e0287a')}<linearGradient id="${u}bm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe6fa" stop-opacity="0"/><stop offset=".3" stop-color="#ffe6fa" stop-opacity=".34"/><stop offset=".9" stop-color="#ffe6fa" stop-opacity="0"/></linearGradient></defs>` + beam(14, 16, 0) + beam(50, -16, 1.8)
      + ncG(32, 32, 'nc-star', `<path d="${sd}" fill="url(#${u}s)" stroke="${CZ_O}" stroke-width="1.9" stroke-linejoin="round"/><clipPath id="${u}sc"><path d="${sd}"/></clipPath><path d="M0 1L0 -22L8 -9L24 -6L10 6L14 22L0 12Z" fill="#e0701e" opacity=".28" clip-path="url(#${u}sc)"/>${czGl('M-1.2 -13.4L-3.8 -6.4', .5, 1.2)}`)
      + ncG(32, 34, 'nc-beat', `<path d="M0 7.4C-5 3.8 -8 .8 -7.6 -2.8C-7.2 -6.4 -2.6 -7.2 0 -3.6C2.6 -7.2 7.2 -6.4 7.6 -2.8C8 .8 5 3.8 0 7.4Z" fill="url(#${u}h)" stroke="${CZ_O}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-4.8 -2.4Q-4.6 -4 -3 -4.2" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7" stroke-linecap="round"/>`)
      + ncTwk([[13, 19, 3, 0], [51.4, 20, 3, 1.1], [14.6, 47, 2.4, 2.1], [50, 48, 2.4, .5]], '#fff6ff');
  }}
};

/* ---------- Bewegungen (nur transform/opacity) ---------- */
{ const st = document.createElement('style'); st.id = 'ncCss'; st.textContent = `
[class^="nc-"]{transform-origin:0 0}
.nc-ring{animation:ncTurn 60s linear infinite}.nc-spin{animation:ncTurn 36s linear infinite}.nc-spin2{animation:ncTurn 30s linear infinite reverse}.nc-swirl{animation:ncTurn 9s linear infinite reverse}
.nc-orb{animation:ncTurn 16s linear infinite}.nc-orbr{animation:ncTurn 16s linear infinite reverse;transform-origin:0 0}
.nc-wine{animation:ncSway 3.6s ease-in-out infinite alternate-reverse;--a:5deg}
.nc-vine{animation:ncSway 5s ease-in-out infinite alternate;--a:6deg}
.nc-halo{animation:ncHalo 4.6s ease-in-out infinite}.nc-glow{animation:ncGlow 3.2s ease-in-out infinite}.nc-glow2{animation:ncGlow 2.6s ease-in-out infinite}
.nc-core{animation:ncCore 3.4s ease-in-out infinite}.nc-float{animation:ncFloat 4.4s ease-in-out infinite}.nc-soul{animation:ncSoul 3.6s ease-in-out infinite}
.nc-sway{animation:ncSway 2.8s ease-in-out infinite alternate}.nc-plume{animation:ncPlume 2.4s ease-in-out infinite alternate}.nc-moon{animation:ncMoon 6s ease-in-out infinite alternate}
.nc-rise{animation:ncRise 3.2s linear infinite}.nc-twk{animation:ncTwk 3s ease-in-out infinite}.nc-drip{animation:ncDrip 3.4s ease-in infinite}.nc-leaf{animation:ncLeaf 5s ease-in-out infinite}
.nc-blink{animation:ncBlink 5s linear infinite}.nc-blink2{animation:ncBlink 6.4s linear infinite}.nc-look{animation:ncLook 6s ease-in-out infinite}.nc-aim{animation:ncAim 6s ease-in-out infinite}
.nc-toss{animation:ncToss 2.25s cubic-bezier(.3,.1,.7,.9) infinite}.nc-flip{animation:ncFlip 1.1s linear infinite}.nc-slash{opacity:0;animation:ncSlash 4.4s ease-out infinite}
.nc-flick{animation:ncFlick 2.8s linear infinite}.nc-flick2{animation:ncFlick2 5s linear infinite}.nc-bolt{animation:ncBolt 2.8s ease-in-out infinite}
.nc-burst{animation:ncBurst 2.6s ease-in-out infinite}.nc-punch{animation:ncPunch 2.6s ease-in-out infinite}.nc-punch2{animation:ncPunch 3.2s ease-in-out infinite}
.nc-rune{animation:ncRune 4.8s ease-in-out infinite}.nc-hammer{animation:ncHammer 2.4s infinite}.nc-spark{opacity:0;animation:ncSpark 2.4s infinite}.nc-hit{opacity:0;animation:ncHit 2.4s infinite}
.nc-wave{animation:ncWave 4.4s linear infinite}.nc-wave.r{animation:ncWave 6.4s linear infinite reverse}.nc-str{animation:ncStr 1.75s ease-in-out infinite}.nc-note{animation:ncNote 4s ease-in-out infinite}
.nc-wav{animation:ncWav 1.9s ease-out infinite}.nc-beam{animation:ncBeam 3.6s ease-in-out infinite alternate}.nc-star{animation:ncStar 3.6s ease-in-out infinite alternate}.nc-beat{animation:ncBeat 1.8s ease-in-out infinite}
@keyframes ncTurn{to{transform:rotate(360deg)}}
@keyframes ncHalo{0%,100%{opacity:.5;transform:scale(.94)}50%{opacity:.95;transform:scale(1.04)}}
@keyframes ncGlow{0%,100%{opacity:.72}50%{opacity:1}}
@keyframes ncCore{0%,100%{transform:scale(.95)}50%{transform:scale(1.07)}}
@keyframes ncFloat{0%,100%{transform:translateY(.7px)}50%{transform:translateY(-1.1px)}}
@keyframes ncSoul{0%,100%{transform:translateY(.8px) scale(1,.97)}50%{transform:translateY(-1px) scale(.97,1.05)}}
@keyframes ncSway{from{transform:rotate(calc(var(--a,4deg)*-1))}to{transform:rotate(var(--a,4deg))}}
@keyframes ncPlume{from{transform:skewX(-4deg)}to{transform:skewX(4deg)}}
@keyframes ncMoon{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes ncRise{0%{transform:translateY(2px);opacity:0}18%{opacity:.9}70%{opacity:.55}100%{transform:translateY(var(--up,-14px));opacity:0}}
@keyframes ncTwk{0%,100%{transform:scale(.2);opacity:0}50%{transform:scale(1);opacity:.9}}
@keyframes ncDrip{0%,12%{transform:scale(.2);opacity:0}30%{transform:scale(1);opacity:1}52%{transform:translateY(0);opacity:1}88%{transform:translateY(12px);opacity:.9}94%,100%{transform:translateY(13px);opacity:0}}
@keyframes ncLeaf{0%,100%{transform:translate(0,0) rotate(-24deg)}50%{transform:translate(1.4px,-2.6px) rotate(30deg)}}
@keyframes ncBlink{0%,90%,100%{transform:scaleY(1)}93.5%{transform:scaleY(.06)}97%{transform:scaleY(1)}}
@keyframes ncLook{0%,14%,100%{transform:translateX(0)}24%,40%{transform:translateX(-4px)}52%,70%{transform:translateX(4px)}82%{transform:translateX(0)}}
@keyframes ncAim{0%,14%{transform:rotate(0) scale(1)}24%,40%{transform:rotate(-24deg) scale(1.03)}52%,70%{transform:rotate(24deg) scale(1.03)}84%{transform:rotate(0) scale(.94)}100%{transform:rotate(0) scale(1)}}
@keyframes ncToss{0%,100%{transform:translateY(1.6px)}50%{transform:translateY(-2.2px)}}
@keyframes ncFlip{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.18)}}
@keyframes ncSlash{0%,58%{opacity:0;transform:translate(-6px,4px) scale(.3)}64%{opacity:.85;transform:none}74%,100%{opacity:0;transform:translate(4px,-3px) scale(1.05)}}
@keyframes ncFlick{0%,52%,62%,76%,100%{opacity:0}56%,66%{opacity:1}}
@keyframes ncFlick2{0%,40%,48%,100%{opacity:.9}44%{opacity:.25}}
@keyframes ncBolt{0%,50%,100%{transform:scale(1)}56%{transform:scale(1.07)}62%{transform:scale(.99)}67%{transform:scale(1.05)}76%{transform:scale(1)}}
@keyframes ncBurst{0%,30%{transform:scale(.88) rotate(-4deg)}48%{transform:scale(1.05) rotate(2deg)}100%{transform:scale(.88) rotate(-4deg)}}
@keyframes ncPunch{0%{transform:translate(0,0) scale(1)}30%{transform:translate(-1px,2.4px) scale(.95)}46%{transform:translate(.8px,-1.6px) scale(1.06)}64%,100%{transform:translate(0,0) scale(1)}}
@keyframes ncRune{0%,60%,100%{opacity:.25}25%{opacity:1}}
@keyframes ncHammer{0%{transform:rotate(0);animation-timing-function:ease-in-out}42%{transform:rotate(20deg);animation-timing-function:cubic-bezier(.6,0,1,.7)}54%{transform:rotate(-10deg);animation-timing-function:ease-out}64%{transform:rotate(-4deg)}100%{transform:rotate(0)}}
@keyframes ncSpark{0%,53%{opacity:0;transform:translate(0,0)}56%{opacity:1}78%{opacity:0;transform:translate(var(--x),var(--y))}100%{opacity:0;transform:translate(var(--x),var(--y))}}
@keyframes ncHit{0%,53%{opacity:0;transform:scale(.4)}57%{opacity:.75;transform:scale(1)}76%,100%{opacity:0;transform:scale(1.2)}}
@keyframes ncWave{to{transform:translateX(-16px)}}
@keyframes ncStr{0%,40%,100%{transform:translateX(0)}8%{transform:translateX(.7px)}16%{transform:translateX(-.6px)}24%{transform:translateX(.4px)}32%{transform:translateX(-.2px)}}
@keyframes ncNote{0%{transform:translateY(4px) rotate(-8deg);opacity:0}20%{opacity:1}75%{opacity:1}100%{transform:translateY(-13px) rotate(10deg);opacity:0}}
@keyframes ncWav{0%{opacity:0;transform:scale(.86)}25%{opacity:.95}70%,100%{opacity:0;transform:scale(1.06)}}
@keyframes ncBeam{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
@keyframes ncStar{from{transform:rotate(-5deg) scale(.98)}to{transform:rotate(5deg) scale(1.02)}}
@keyframes ncBeat{0%,40%,100%{transform:scale(1)}14%{transform:scale(1.13)}26%{transform:scale(1.02)}}
@media (prefers-reduced-motion:reduce){[class^="nc-"]{animation:none!important}}
`; document.head.appendChild(st); }
for(const k in COSM_CLS){ const I = COSM_CLS[k]; COSM_ICONS['cls_' + k] = {name:I.name, lvl:0, cls:k, c:I.c, bg:u => ncBg(u, I.r, I.g), art:I.art}; }
