/* 21.12.: Kosmetik-Grafiken (Level-Belohnungen 26-60). Nur Daten + SVG-Funktionen, keine Logik/Freischaltung (die macht cosm.js).
   COSM_ICONS  = {id:{name, lvl, svg(size)}}        Profilsymbole, rund, viewBox 64x64 (Scheibe r=30). 'abyss_eye' = Start-Symbol (lvl 0).
   CAMP_DECO   = {id:{name, lvl, desc, layer, svg()}} Lagerfeuer-Deko: SVG-Gruppe in Koordinaten der Lagerfeuer-Szene (1280x720, wie CAMPBG);
                 layer 'back' = vor dem Boden, hinter Feuer-Schein (.cpx-gl), Tieren, vorderen Tannen und Helden. Einhaengen: cosmCampDeco(svgEl, id).
   cosmFrame(tier, stars, size, opts)               Rahmen 'bronze'|'silver'|'gold'|'prism' (+ 0-5 Sterne). Nur rund ums Profilsymbol (Innen-r = 34 von 100);
                 opts.inner = SVG-Inhalt fuer das runde Innere (viewBox 100). Gold/Prismatic/Sterne leicht animiert, Bronze/Silber ruhig.
   cosmIconInFrame(id, tier, stars, size)           Profilsymbol im runden Rahmen.
   22.12.: fruehe Belohnungen Level 2-25 (je Level eine): Symbole leaf/flask/shield/compass/glowcap/helm/coin/owl/scarab, Rahmen iron 10/copper 20 (early:1, schmal, ruhig),
                 Deko woodpile 8/cairns 18, Ruecken knot 15/fox 25 (cardback.js), Titel als Daten COSM_EARLY_TITLES.
   Animationen nur transform/opacity (CSS unten). Kartenruecken der Level-Belohnungen stehen in cardback.js (CARD_BACKS, Feld lvl). */
let CZ_UID = 0;
const CZ_O = '#140b1c';
const czU = () => 'cz' + (++CZ_UID) + '_';
const czF = n => +n.toFixed(2);
/* Catmull-Rom -> kubische Bezier (weiche Formen aus Punkten) */
function czCR(P, closed = true, t = .5){
  const n = P.length, g = i => P[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${czF(P[0][0])} ${czF(P[0][1])}`;
  for(let i = 0; i < (closed ? n : n - 1); i++){
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += `C${czF(p1[0] + (p2[0] - p0[0]) * t / 3)} ${czF(p1[1] + (p2[1] - p0[1]) * t / 3)} ${czF(p2[0] - (p3[0] - p1[0]) * t / 3)} ${czF(p2[1] - (p3[1] - p1[1]) * t / 3)} ${czF(p2[0])} ${czF(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
/* Spiegeln an x=cx: linke Haelfte (oben Mitte -> unten Mitte) zu geschlossenem Umriss */
const czMir = (L, cx = 32) => L.concat(L.slice(1, -1).reverse().map(([x, y]) => [2 * cx - x, y]));
const czPoly = P => 'M' + P.map(p => czF(p[0]) + ' ' + czF(p[1])).join('L') + 'Z';
const czP = (d, f, w = 1.6, x = '') => `<path d="${d}" fill="${f}" stroke="${CZ_O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x ? ' ' + x : ''}/>`;
const czL = (d, c, w = 1, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}/>`;
const czC = (cx, cy, r, f, w = 1.4) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="${CZ_O}" stroke-width="${w}"/>`;
const czLG = (id, a, b, x2 = 0, y2 = 1, x1 = 0, y1 = 0) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const czLG3 = (id, a, b, c, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const czRG = (id, a, b, cx = .5, cy = .5, r = .5, oa = 1, ob = 1) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${a}" stop-opacity="${oa}"/><stop offset="1" stop-color="${b}" stop-opacity="${ob}"/></radialGradient>`;
/* Form mit Schattenflaeche: Grundform (Verlauf), Schatten (Pfad, auf Form beschnitten), Kontur */
function czSh(u, k, d, fill, shadeD, shade, w = 1.6, so = 1){
  return `<clipPath id="${u}k${k}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/>`
    + (shadeD ? `<path d="${shadeD}" fill="${shade}" clip-path="url(#${u}k${k})"${so < 1 ? ` opacity="${so}"` : ''}/>` : '')
    + `<path d="${d}" fill="none" stroke="${CZ_O}" stroke-width="${w}" stroke-linejoin="round"/>`;
}
const czGl = (d, o = .3, w = 1) => czL(d, '#fff', w, o);   // sehr dezente Glanzlinie
const czStar = (cx, cy, r, ri, n = 5, rot = -90) => { const p = []; for(let i = 0; i < n * 2; i++){ const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? ri : r; p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return czPoly(p); };
const czPol = (cx, cy, r, deg) => [cx + Math.cos(deg * Math.PI / 180) * r, cy + Math.sin(deg * Math.PI / 180) * r];
/* Kurzes Funkeln (4-Strahl-Glanz), skaliert aus dem Nichts auf und wieder weg; d = Versatz in s */
const czGlint = (cx, cy, r, d = 0, cls = 'czi-glint') => `<path class="${cls}" style="animation-delay:-${d}s" d="${czStar(cx, cy, r, r * .16, 4, -90)}" fill="#fff"/>`;
const czRnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

/* ---------- Profilsymbole ---------- */
/* Scheibe: Hintergrund (Verlauf + eigene Szene), Motiv, Innenschatten, Kontur. bg(u) liefert die Szene hinter dem Motiv. */
function czDisk(u, c0, c1, bg, art){
  return `<defs>${czRG(u + 'd', c0, c1, .5, .36, .72)}<radialGradient id="${u}v" cx=".5" cy=".45" r=".55"><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient><clipPath id="${u}c"><circle cx="32" cy="32" r="30"/></clipPath></defs>`
    + `<circle cx="32" cy="32" r="30" fill="url(#${u}d)"/><g clip-path="url(#${u}c)">${bg || ''}<circle cx="32" cy="32" r="30" fill="url(#${u}v)"/>${art}</g>`
    + `<circle cx="32" cy="32" r="28.7" fill="none" stroke="#fff" stroke-width=".7" opacity=".1"/><circle cx="32" cy="32" r="30" fill="none" stroke="${CZ_O}" stroke-width="2.6"/>`;
}
/* Hintergrund-Bausteine */
const czRays = (cx, cy, n, col, o = .12, r = 40, w = 7) => { let s = ''; for(let i = 0; i < n; i++){ const a = i * 360 / n, [x1, y1] = czPol(cx, cy, r, a - w / 2), [x2, y2] = czPol(cx, cy, r, a + w / 2); s += `M${czF(cx)} ${czF(cy)}L${czF(x1)} ${czF(y1)}L${czF(x2)} ${czF(y2)}Z`; } return `<path d="${s}" fill="${col}" opacity="${o}"/>`; };
const czDots = (seed, n, col, rmin = .4, rmax = 1.1, o = .6, box = [6, 6, 58, 58]) => { const R = czRnd(seed); let s = ''; for(let i = 0; i < n; i++) s += `<circle cx="${czF(box[0] + R() * (box[2] - box[0]))}" cy="${czF(box[1] + R() * (box[3] - box[1]))}" r="${czF(rmin + R() * (rmax - rmin))}" fill="${col}" opacity="${czF(o * (.4 + R() * .6))}"/>`; return s; };
const czRing = (r, col, w = .8, o = .3, dash = '') => `<circle cx="32" cy="32" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${o}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const czShadow = (cx, cy, rx, ry, o = .35) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity="${o}"/>`;

const COSM_ICONS = {
  abyss_eye:{name:'Abyss Eye', lvl:0, c:['#5a2a8e', '#12061f'],
    bg:u => czRing(25, '#c08aff', 1, .22, '2 3') + czRing(19.5, '#c08aff', .7, .18) + `<path d="M4 46Q18 38 32 44Q46 50 60 40V64H4Z" fill="#0c0416" opacity=".55"/>` + czDots(3, 14, '#d8b8ff', .3, .8, .7),
    art:u => {
      const lid = 'M6.5 32.5Q19 14.5 32 14.5Q45 14.5 57.5 32.5Q45 49.5 32 49.5Q19 49.5 6.5 32.5Z';
      return `<defs>${czRG(u + 'ir', '#ffd2ff', '#7a2ad0', .45, .4, .6)}${czLG(u + 'sc', '#f6eeff', '#b8a2d6')}</defs>`
        + `<path d="M3 32.5Q18 9 32 9Q46 9 61 32.5Q46 56 32 56Q18 56 3 32.5Z" fill="#2a0e46" stroke="${CZ_O}" stroke-width="1.6"/>`
        + czSh(u, 1, lid, `url(#${u}sc)`, 'M0 30Q20 18 32 18Q46 18 64 30V0H0Z', '#8a74ac', 1.8, .75)
        + `<clipPath id="${u}lc"><path d="${lid}"/></clipPath><g clip-path="url(#${u}lc)">`
        + czC(32, 32, 12.6, `url(#${u}ir)`, 1.8)
        + `<path d="M32 21C30 21 29.4 22 29.4 24V40C29.4 42 30 43 32 43C34 43 34.6 42 34.6 40V24C34.6 22 34 21 32 21Z" fill="#12061f"/>`
        + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const [x1, y1] = czPol(32, 32, 6, i * 30 + 15), [x2, y2] = czPol(32, 32, 11.4, i * 30 + 15); return czL(`M${czF(x1)} ${czF(y1)}L${czF(x2)} ${czF(y2)}`, '#4a1488', .7, .45); }).join('')
        + `<circle cx="27.5" cy="27.2" r="2.4" fill="#fff" opacity=".8"/><circle cx="36.4" cy="37" r="1" fill="#fff" opacity=".45"/>`
        + `<path d="M0 22Q20 14 32 15Q46 15 64 22V0H0Z" fill="#000" opacity=".25"/></g>`
        + czL('M6.5 32.5Q19 14.5 32 14.5Q45 14.5 57.5 32.5', CZ_O, 2.6)
        + czL('M9 26L4.5 22.5M14.5 20.6L11.4 15.6M21.6 16.6L20 11M42.4 16.6L44 11M49.5 20.6L52.6 15.6M55 26L59.5 22.5', CZ_O, 1.8)
        + czGl('M16 22Q22 17.4 28 16.6', .25);
    }},
  ember:{name:'Ember Sigil', lvl:27, c:['#a8401a', '#2a0804'],
    bg:u => czRG(u + 'eg', '#ffb060', '#ff6a1a', .5, .6, .5, .55, 0).replace(/^/, `<defs>`) + `</defs><circle cx="32" cy="36" r="24" fill="url(#${u}eg)"/>` + czRays(32, 36, 16, '#ffcf8a', .08) + czDots(11, 12, '#ffd28a', .4, 1, .9, [8, 8, 56, 40]),
    art:u => {
      const ring = r => `<circle cx="32" cy="35" r="${r}" fill="none"`;
      let runes = ''; for(let i = 0; i < 8; i++){ const a = i * 45 + 22.5, [x, y] = czPol(32, 35, 20.4, a); runes += `<g transform="translate(${czF(x)} ${czF(y)}) rotate(${a + 90})"><path d="M-1.4 -1.8V1.8M-1.4 0L1.4 -1.8M-1.4 0L1.4 1.8" stroke="#ffe0a0" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".8"/></g>`; }
      let studs = ''; for(let i = 0; i < 4; i++){ const [x, y] = czPol(32, 35, 20.4, i * 90 - 90); studs += `<path d="M${czF(x)} ${czF(y - 3.6)}L${czF(x + 3.6)} ${czF(y)}L${czF(x)} ${czF(y + 3.6)}L${czF(x - 3.6)} ${czF(y)}Z" fill="url(#${u}gs)" stroke="${CZ_O}" stroke-width="1.3"/><path d="M${czF(x)} ${czF(y - 3.6)}L${czF(x + 3.6)} ${czF(y)}L${czF(x)} ${czF(y)}Z" fill="#fff" opacity=".22"/>`; }
      const f1 = 'M32 7.5C38 15 46.5 22 46.5 33.5C46.5 43 40 49.5 32 49.5C24 49.5 17.5 43 17.5 33.5C17.5 27.5 20.5 23 24 20C24 25 26 28.5 29 29.5C27.6 22.6 28.6 14 32 7.5Z';
      const f2 = 'M32.6 20C37 26 41.6 30.5 41.6 37.5C41.6 43.5 37.4 47.5 32 47.5C26.6 47.5 22.4 43.5 22.4 38C22.4 34.6 24 32 26 30.6C26.4 33.6 28 35.4 30 35.6C29.4 30.4 30.4 24.6 32.6 20Z';
      const f3 = 'M32 31.5C35 35.4 37.2 38 37.2 41C37.2 44 35 46 32 46C29 46 26.8 44 26.8 41C26.8 38 29 35.4 32 31.5Z';
      return `<defs>${czLG3(u + 'br', '#ffd890', '#c0702a', '#6a3010', 1, 1)}${czLG(u + 'gs', '#fff2b0', '#e09a30')}${czLG(u + 'f1', '#ff9a3a', '#c8260a')}${czLG(u + 'f2', '#ffd060', '#ff7a1a')}${czLG(u + 'f3', '#fffbe0', '#ffd860')}</defs>`
        + `${ring(20.4)} stroke="${CZ_O}" stroke-width="6.4"/>${ring(20.4)} stroke="url(#${u}br)" stroke-width="4"/>${ring(18.2)} stroke="#4a1c08" stroke-width=".8" opacity=".7"/>${ring(22.6)} stroke="#ffe0a0" stroke-width=".6" opacity=".35"/>`
        + runes + studs
        + czSh(u, 1, f1, `url(#${u}f1)`, 'M34 0C44 18 52 26 50 40C48 50 40 54 32 54H64V0Z', '#9a1a06', 1.8, .7)
        + czSh(u, 2, f2, `url(#${u}f2)`, 'M35 18C42 28 46 34 44 42C42 48 38 50 32 50H64V0Z', '#e8641a', 1.3, .6)
        + czSh(u, 3, f3, `url(#${u}f3)`, '', '', 1)
        + czGl('M21.4 30Q22.2 25.4 25 22.6', .3) + czGl('M30.4 14Q30.6 11.6 31.6 9.6', .25);
    }},
  moonfang:{name:'Moonfang', lvl:31, c:['#2c4682', '#080e22'],
    bg:u => `<path d="M-2 47Q14 40 26 46Q40 52 66 42V66H-2Z" fill="#0a1434" opacity=".8"/><path d="M-2 53Q20 48 34 54Q48 58 66 52V66H-2Z" fill="#060c22"/>` + czDots(31, 18, '#dfe8ff', .3, 1, .9, [6, 4, 58, 40])
      + `<path d="M6 22Q14 19 22 22Q16 24 6 22Z" fill="#7a8ac8" opacity=".25"/><path d="M42 50Q52 46 60 49Q52 52 42 50Z" fill="#7a8ac8" opacity=".2"/>`,
    art:u => {
      const moon = 'M34 6.5A25.5 25.5 0 1 0 57.6 42A20.5 20.5 0 1 1 34 6.5Z';
      const fang = 'M35.6 20.4C39.4 18.4 47.6 18.6 51.6 21.6C52.4 30 49.8 41.6 41.4 55.4C40.6 56.6 39.6 56.2 39.8 54.8C41.4 43 39.8 30 35.6 20.4Z';
      return `<defs>${czRG(u + 'mg', '#ffffff', '#b8c6ec', .3, .3, .8)}${czLG(u + 'fg', '#fffaf0', '#d8c8a8', 1, 1)}${czRG(u + 'mh', '#c8d8ff', '#c8d8ff', .5, .5, .5, .45, 0)}</defs>`
        + `<circle cx="30" cy="32" r="30" fill="url(#${u}mh)"/>`
        + czSh(u, 1, moon, `url(#${u}mg)`, 'M0 30Q16 40 34 58H0Z', '#8a9ac8', 1.8, .7)
        + `<circle cx="19" cy="22" r="3" fill="#a8b6dc" stroke="#8a98c4" stroke-width=".6"/><circle cx="14" cy="34" r="2" fill="#a8b6dc"/><circle cx="22" cy="44" r="2.4" fill="#9aa8d0" stroke="#8a98c4" stroke-width=".5"/><circle cx="25" cy="32" r="1.2" fill="#b8c4e4"/>`
        + czL('M30 3Q38 14 44 22.4Q50 14 60 6', CZ_O, 3.4) + czL('M30 3Q38 14 44 22.4Q50 14 60 6', '#8a5a34', 1.6)
        + czSh(u, 2, fang, `url(#${u}fg)`, 'M47 18C52 32 48 44 41 58H64V0Z', '#b8a47e', 1.8, .65)
        + czP('M35.6 20.4C39.4 18.4 47.6 18.6 51.6 21.6L51.4 25.4C47 23 40.6 23 36.8 24.6Z', '#c8a878', 1.3)
        + czC(43.8, 22.2, 1.5, '#2a1a10', .8) + czL('M41.6 22.6Q43.8 19 46 22.2', '#8a5a34', 1.4)
        + czL('M39.4 30Q42 40 41.6 50', '#fff', .8, .35) + czL('M46.2 28Q46 38 42 50', '#9a8462', .8, .7)
        + czGl('M12 24Q14 14.4 24 9.6', .3);
    }},
  key:{name:'Rusted Key', lvl:33, c:['#1a6a68', '#04181a'],
    bg:u => `<path d="M32 10A9 9 0 0 1 37 26.5L41 50H23L27 26.5A9 9 0 0 1 32 10Z" fill="#031012" opacity=".45"/>` + czRing(25, '#8ae0d0', .7, .15, '1 2.4') + czDots(5, 8, '#a8fff0', .3, .8, .5),
    art:u => {
      const shaft = 'M29.2 25.5H34.8V53.5H29.2Z', bit = 'M34.8 40.5H43V45H38.6V47H43V51.5H34.8Z';
      const bow = 'M32 4.5C34.2 4.5 35.4 6.6 37 7.2C38.6 7.8 41 7 42.4 8.6C43.8 10.2 42.8 12.4 43.2 14.2C43.6 16 45.6 17.4 45 19.6C44.4 21.8 42 22.2 40.8 23.4C39.6 24.6 39.4 27 37 27.6C34.6 28.2 33.6 26.4 32 26.4C30.4 26.4 29.4 28.2 27 27.6C24.6 27 24.4 24.6 23.2 23.4C22 22.2 19.6 21.8 19 19.6C18.4 17.4 20.4 16 20.8 14.2C21.2 12.4 20.2 10.2 21.6 8.6C23 7 25.4 7.8 27 7.2C28.6 6.6 29.8 4.5 32 4.5Z';
      const hole = 'M32 10.5C33.6 12.4 36.6 12.6 37.4 15.6C38 18 35.4 20 32 22C28.6 20 26 18 26.6 15.6C27.4 12.6 30.4 12.4 32 10.5Z';
      return `<defs>${czLG(u + 'ir', '#e8a466', '#8a4a20', 1, 0)}${czLG(u + 'iv', '#f0b070', '#9a5228', 1, 1)}</defs><g transform="rotate(38 32 32)">`
        + czShadow(36, 34, 3, 22, .25)
        + czSh(u, 1, shaft, `url(#${u}ir)`, 'M32.6 20H40V60H32.6Z', '#6a3214', 1.7, .7)
        + `<path d="M29.2 30H34.8M29.2 33H34.8" stroke="${CZ_O}" stroke-width=".9"/><rect x="28.4" y="29.2" width="7.2" height="4.6" rx="1" fill="#c8844a" stroke="${CZ_O}" stroke-width="1.2"/>`
        + czSh(u, 2, bit, `url(#${u}ir)`, 'M38 40H46V54H38Z', '#6a3214', 1.6, .6)
        + czSh(u, 3, bow, `url(#${u}iv)`, 'M32 0H50V30H32Z', '#7a3a18', 1.8, .55)
        + czP(hole, '#062224', 1.4) + `<path d="M32 13.5C33 14.6 34.6 15 35 16.4" stroke="#1a5a58" stroke-width=".8" fill="none"/>`
        + `<path d="M24.6 11.4Q26 9.6 28 10.2" stroke="#ffd0a0" stroke-width=".9" fill="none" opacity=".45"/>`
        + `<path d="M22.4 18.6C23.4 17.6 25 18.4 24.6 19.8C24.2 21 22.4 20.6 22.4 18.6ZM30.4 39C31.8 38.4 33 39.4 32.4 40.6C31.8 41.8 30 41.4 30.4 39ZM36.4 44.2C37.6 43.6 38.6 44.6 38 45.4C37.2 46.2 35.8 45.6 36.4 44.2ZM39.8 23.4C41 22.4 42.4 23.4 41.8 24.6C41.2 25.6 39.6 25 39.8 23.4ZM31 48.6C32 48 33.2 48.8 32.8 50C32.2 51 30.8 50.4 31 48.6Z" fill="#4a7a5a" stroke="#2a4a34" stroke-width=".5" opacity=".9"/>`
        + `<path d="M30.6 27.4L31.4 28.2M33.4 36L32.6 37M31.4 45.4L32.4 46.4" stroke="#5a2410" stroke-width=".9"/>`
        + czGl('M30.4 31V50', .2) + `</g>`;
    }},
  raven:{name:'Raven Skull', lvl:36, c:['#4a4266', '#0c0a16'],
    bg:u => `<path d="M-2 50Q16 44 30 50Q46 56 66 48V66H-2Z" fill="#06050c" opacity=".7"/>` + `<ellipse cx="20" cy="18" rx="18" ry="5" fill="#8a7ab0" opacity=".12"/><ellipse cx="46" cy="52" rx="16" ry="4" fill="#8a7ab0" opacity=".12"/>`,
    art:u => {
      const fe = (x, y, r, c) => `<g transform="translate(${x} ${y}) rotate(${r})">${czP('M0 0C5 -5 7.4 -14 4.6 -26C-.6 -22 -6 -12 0 0Z', c, 1.3)}${czL('M.6 -2Q2.4 -12 4 -23M1.4 -8L4.6 -10.4M.4 -13L-2.6 -14.6M2.6 -15.6L5.4 -17.4', '#6a6490', .6, .8)}</g>`;
      const skull = 'M8 29C8 18.5 16 12.5 25 13C31 13.4 35 16.4 38.5 20.2L59 30.2C59.6 30.6 59.4 31.4 58.6 31.6L38.6 34C36 39.4 30 43.4 22.4 43C13.6 42.6 8 37.4 8 29Z';
      const beakTop = 'M38.5 20.2L59 30.2C59.6 30.6 59.4 31.4 58.6 31.6L38.6 34C37.6 30 37.6 24 38.5 20.2Z';
      return `<defs>${czLG(u + 'bn', '#fffaee', '#cbbfa4', .4, 1)}${czLG(u + 'bk', '#efe4cc', '#9c8e70', 1, 0)}${czRG(u + 'eg', '#d89aff', '#7a2ad0', .5, .5, .5, .9, 0)}</defs>`
        + fe(18, 38, 205, '#2a2640') + fe(23, 40, 180, '#34304e') + fe(28, 40, 158, '#2a2640')
        + czShadow(30, 46, 20, 3.5, .35)
        + czSh(u, 1, skull, `url(#${u}bn)`, 'M0 36Q20 46 38 34V64H0Z', '#a89a7e', 1.8, .65)
        + czSh(u, 2, beakTop, `url(#${u}bk)`, 'M37 31L60 31V40H37Z', '#8a7c5e', 1.4, .8)
        + czL('M39.6 27.4L56.4 30.6', '#8a7c5e', .9) + czL('M40.6 23.2Q42.6 25 42.4 28', '#8a7c5e', .7, .7)
        + `<ellipse cx="44.6" cy="25.4" rx="1.3" ry=".8" fill="#2a2238"/>`
        + czP('M15 27.5C15 22.6 19 19.6 23.4 19.8C28 20 31 23.4 30.6 28C30.2 32.4 26.4 35 22.2 34.8C18 34.6 15 32 15 27.5Z', '#130f1c', 1.6)
        + `<circle cx="23" cy="27.4" r="6.4" fill="url(#${u}eg)"/><circle cx="23.4" cy="27.2" r="2.1" fill="#f0d8ff"/>`
        + czL('M25 36.4Q27.6 38.6 31 38.4M12 24.4Q13.6 18.6 18.6 16', '#8a7c5e', .9, .8) + czL('M32.6 18.4Q34.6 22 34.2 26', '#a89a7e', .8, .8)
        + czGl('M12.4 23Q14.6 16.6 21 15', .35);
    }},
  candle:{name:'Black Candle', lvl:39, c:['#5a2080', '#0c0416'],
    bg:u => `<defs>${czRG(u + 'cg', '#c88aff', '#8a3aff', .5, .5, .5, .5, 0)}</defs><circle cx="32" cy="17" r="20" fill="url(#${u}cg)"/>` + czDots(9, 10, '#e0c4ff', .3, .9, .7, [8, 4, 56, 36])
      + `<path d="M36 6Q40 2 38 -2M27 8Q23 4 26 -1" stroke="#c8a8e8" stroke-width=".8" fill="none" opacity=".3"/>`,
    art:u => {
      const body = 'M22 27.5H42V51C42 52.4 37.6 53.6 32 53.6C26.4 53.6 22 52.4 22 51Z';
      const drip = 'M21.4 27.2C21.4 24.8 26 23.6 32 23.6C38 23.6 42.6 24.8 42.6 27.2V30.6C42.6 32 41.2 32.2 40.6 31.2C40.2 35.6 39.8 38.4 38.6 38.4C37.4 38.4 37.4 34 36.8 32.4C36 33.4 34.6 33.4 34.2 32.2C33.4 36.8 32.8 42 31.4 42C30 42 30.2 35 29.6 32.6C28.8 33.6 27.4 33.4 27 32.2C26.4 34.6 26 36.4 24.8 36.4C23.6 36.4 23.4 33.2 23.4 31.4C22.4 32 21.4 31.6 21.4 30.4Z';
      const dish = 'M12 52C12 49.4 20 48 32 48C44 48 52 49.4 52 52C52 55.4 44 57.6 32 57.6C20 57.6 12 55.4 12 52Z';
      const fl = 'M32 4C36.6 9.6 39.4 13.6 39.4 17.4C39.4 21.4 36.2 24 32 24C27.8 24 24.6 21.4 24.6 17.4C24.6 13.6 27.4 9.6 32 4Z';
      return `<defs>${czLG(u + 'wx', '#4a4258', '#1e1828', 1, 0)}${czLG(u + 'dr', '#6a6080', '#3a3248')}${czLG3(u + 'br', '#fff0b0', '#d8a040', '#7a4a14', 0, 1)}${czLG(u + 'fl', '#f4e4ff', '#9a4aff')}</defs>`
        + czSh(u, 1, dish, `url(#${u}br)`, 'M0 53Q32 60 64 53V64H0Z', '#6a3c10', 1.8, .6)
        + `<ellipse cx="32" cy="51.4" rx="15" ry="2.4" fill="#4a2a0c" opacity=".7"/>`
        + czSh(u, 2, body, `url(#${u}wx)`, 'M35 20H50V60H35Z', '#0e0a16', 1.8, .55)
        + czSh(u, 3, drip, `url(#${u}dr)`, 'M34 20H50V44H34Z', '#2e2640', 1.5, .6)
        + `<ellipse cx="32" cy="26.6" rx="7.6" ry="1.6" fill="#1a1424" opacity=".8"/>` + czL('M32 26.2V21.4', '#140b1c', 1.4)
        + czSh(u, 4, fl, `url(#${u}fl)`, 'M33 2C38 10 42 14 40 20C38 24 34 26 32 26H64V0Z', '#7a2ae0', 1.6, .45)
        + `<path d="M32 12.4C34 15 35.2 16.6 35.2 18.4C35.2 20.2 33.8 21.4 32 21.4C30.2 21.4 28.8 20.2 28.8 18.4C28.8 16.6 30 15 32 12.4Z" fill="#fff" opacity=".85"/>`
        + czGl('M24.4 36V48', .14, 1.4) + czGl('M15.6 51.2Q20 49.6 25 49.2', .3);
    }},
  blade:{name:'Broken Blade', lvl:43, c:['#7a1a1e', '#160406'],
    bg:u => czRays(32, 26, 12, '#ff8a6a', .07, 44, 9) + `<path d="M32 26L20 6M32 26L49 9M32 26L58 30M32 26L8 32" stroke="#2a0608" stroke-width="1.2" fill="none" opacity=".6"/>` + `<path d="M-2 52Q32 44 66 52V66H-2Z" fill="#0e0204" opacity=".7"/>`,
    art:u => {
      const low = 'M27.6 25.6L30 23.4L31.4 25L33.2 22.6L34.6 24.4L36.4 23.8V43H27.6Z';
      const up = 'M27.6 19.4L30.4 21.6L31.8 19.8L33.6 22L35.2 20.6L36.4 21V5.6L32 0L27.6 5.6Z';
      return `<defs>${czLG(u + 'st', '#f4f8ff', '#8a96ac', 1, 0)}${czLG3(u + 'gd', '#fff0a8', '#d8a030', '#7a4a10', 0, 1)}${czLG(u + 'lt', '#8a3a2a', '#3a1210', 1, 0)}</defs>`
        + czShadow(32, 60, 12, 2.6, .5)
        + czSh(u, 1, low, `url(#${u}st)`, 'M32 20V50H40V20Z', '#7a8498', 1.6, .6) + czL('M32 25V43', '#5a6478', .7, .8)
        + czSh(u, 2, 'M16.5 43.2C16.5 41.8 18 41.4 20 42L44 42C46 41.4 47.5 41.8 47.5 43.2V46.4C47.5 47.8 46 48.2 44 47.6H20C18 48.2 16.5 47.8 16.5 46.4Z', `url(#${u}gd)`, 'M0 45.4H64V64H0Z', '#8a5414', 1.7, .7)
        + czC(32, 44.8, 2.4, '#c02a3a', 1.2) + `<circle cx="31.3" cy="44.1" r=".8" fill="#fff" opacity=".6"/>`
        + czSh(u, 3, 'M29.4 47.6H34.6V56.6H29.4Z', `url(#${u}lt)`, '', '', 1.5) + czL('M29.4 50.2L34.6 49.2M29.4 53L34.6 52', CZ_O, .8)
        + czSh(u, 4, 'M28.6 58.6C28.6 56.6 30 55.8 32 55.8C34 55.8 35.4 56.6 35.4 58.6C35.4 60.6 34 61.4 32 61.4C30 61.4 28.6 60.6 28.6 58.6Z', `url(#${u}gd)`, '', '', 1.4)
        + `<g transform="translate(13 -1) rotate(22 32 13)">` + czSh(u, 5, up, `url(#${u}st)`, 'M32 0V30H40V0Z', '#7a8498', 1.6, .6) + czL('M32 4V20', '#5a6478', .7, .8) + `</g>`
        + `<path d="M26 22.6L22.4 20.6M38.4 22.2L41.6 19.6M24.6 26.4L20.6 26.6M39.6 26.8L43.4 27.6" stroke="#ffcf9a" stroke-width="1.2" stroke-linecap="round" opacity=".75"/>`
        + czDots(17, 6, '#ffd8b0', .4, .9, .9, [20, 14, 46, 30])
        + czGl('M29.6 28V40', .35, .9);
    }},
  rose:{name:'Thorned Rose', lvl:46, c:['#1e5428', '#04120a'],
    bg:u => `<path d="M-2 10Q10 18 6 30Q2 42 14 50M66 14Q54 22 58 34Q62 46 50 56" stroke="#0a2a12" stroke-width="2.4" fill="none" opacity=".8"/><path d="M6 30L2 28M10 44L6 46M58 34L62 32M54 50L58 52" stroke="#0a2a12" stroke-width="1.4" opacity=".8"/>` + czDots(21, 8, '#9affb0', .3, .7, .35),
    art:u => {
      const stem = 'M31 30Q29 44 32.4 59';
      const lf = (d, k) => czSh(u, k, d, `url(#${u}lf)`, 'M0 47H64V64H0Z', '#1e6a2c', 1.5, .6);
      const head = 'M32 32.4C22.4 32.4 16.6 26.4 17.4 19C18 13 22 9 26.4 8.6C28.4 8.4 30.4 9.2 32 10.4C33.6 9.2 35.6 8.4 37.6 8.6C42 9 46 13 46.6 19C47.4 26.4 41.6 32.4 32 32.4Z';
      return `<defs>${czLG(u + 'rs', '#ff6a7a', '#a8102a', .4, 1)}${czLG(u + 'lf', '#6ad87a', '#2a8a3a', 1, 1)}</defs>`
        + czL(stem, CZ_O, 4.4) + czL(stem, '#3aa04a', 2.4) + czL('M31.6 34Q30.6 44 32.6 56', '#1e6a2c', .8, .8)
        + czP('M30.6 39.4L26 37.6L30.4 42.4Z', '#5ac86a', 1.1) + czP('M32.4 47.6L37 46.2L32.8 51Z', '#5ac86a', 1.1) + czP('M31.2 53.4L27 52.8L31.6 56.6Z', '#5ac86a', 1)
        + lf('M31 43.6C26 46.4 20 46 16 41C21.6 38 27 38.6 31 43.6Z', 1) + czL('M30 43.4Q24 42 18.4 41.4', '#1e6a2c', .7)
        + lf('M33 50.6C38 53.6 44 53 48 47.6C42.4 45 37 45.6 33 50.6Z', 2) + czL('M34 50.4Q40 49.4 45.6 48.2', '#1e6a2c', .7)
        + czSh(u, 3, head, `url(#${u}rs)`, 'M34 0H64V40H24C36 34 42 26 38 14Z', '#8a0a22', 1.8, .55)
        + czP('M32 30.4C25 30.4 20.6 26.6 20.4 21.4C24 25 28 26.2 32 25.6C36 26.2 40 25 43.6 21.4C43.4 26.6 39 30.4 32 30.4Z', '#c81a36', 1.2)
        + czP('M32 11.8C27 11.8 24.6 15.4 25.2 19.4C25.8 23.4 29 25.2 32.6 24.8C36 24.4 38.4 21.8 38 18.4C37.6 15.4 35 14 32.6 14.6C30.4 15.2 29.8 17.6 31 19.2C32 20.4 34 20 34.2 18.6', '#e83048', 1.3)
        + czL('M25.6 14.8Q22 17 21.2 21.8M38.4 14.4Q42 16.8 42.8 21.6', '#7a0a1e', .9, .8)
        + czGl('M19.8 17.4Q20.8 12.8 25 11', .35);
    }},
  crowned:{name:'Crowned Skull', lvl:49, c:['#5a3a8a', '#120a20'],
    bg:u => czRays(32, 30, 18, '#ffd88a', .07, 44, 7) + `<path d="M-2 54Q32 48 66 54V66H-2Z" fill="#0a0612" opacity=".7"/>` + czDots(41, 10, '#ffe8a0', .3, .8, .6),
    art:u => {
      const sk = czCR([[32, 19], [40.6, 20.6], [46, 27], [46.6, 34.4], [44, 40.4], [41.6, 43], [41.4, 48.6], [32, 50.6], [22.6, 48.6], [22.4, 43], [20, 40.4], [17.4, 34.4], [18, 27], [23.4, 20.6]]);
      const crown = 'M17 22.4L16 8.6L22.6 14.6L27 5.6L32 12.6L37 5.6L41.4 14.6L48 8.6L47 22.4C42 20.2 37 19.4 32 19.4C27 19.4 22 20.2 17 22.4Z';
      return `<defs>${czLG(u + 'bn', '#fffaf0', '#c8bca0', .5, 1, .5, 0)}${czLG3(u + 'gd', '#fff2a8', '#e8b030', '#8a5410', 0, 1)}</defs>`
        + czShadow(32, 53, 15, 2.6, .45)
        + czSh(u, 1, sk, `url(#${u}bn)`, 'M35 15C44 22 46 36 40 52H64V0Z', '#a89a80', 1.8, .6)
        + czP('M21.6 33.8C21.6 30 24.6 28 27.6 28.4C30.2 28.8 30.6 31.6 30 34.4C29.4 37.4 27 39 24.6 38.6C22.4 38.2 21.6 36.4 21.6 33.8Z', '#160e22', 1.3)
        + czP('M42.4 33.8C42.4 30 39.4 28 36.4 28.4C33.8 28.8 33.4 31.6 34 34.4C34.6 37.4 37 39 39.4 38.6C41.6 38.2 42.4 36.4 42.4 33.8Z', '#160e22', 1.3)
        + `<g class="czi-glow"><circle cx="26" cy="33.6" r="3.4" fill="#b06aff" opacity=".4"/><circle cx="38" cy="33.6" r="3.4" fill="#b06aff" opacity=".4"/></g>`
        + `<circle cx="26" cy="33.6" r="1.4" fill="#c88aff"/><circle cx="38" cy="33.6" r="1.4" fill="#c88aff"/><circle class="czi-pulse" cx="26" cy="33.6" r=".7" fill="#f4e4ff"/><circle class="czi-pulse" cx="38" cy="33.6" r=".7" fill="#f4e4ff"/>`
        + czP('M32 38.6L30.2 42.6H33.8Z', '#160e22', 1)
        + czP('M25.6 44.6H38.4V49.4H25.6Z', '#e8dcc4', 1.2) + czL('M28.8 44.6V49.4M32 44.6V49.4M35.2 44.6V49.4', CZ_O, .9)
        + czL('M19.4 30Q20 24 24.6 21.4', '#fff', .9, .3) + czL('M38 22.4Q41 24.6 42 28', '#8a7c62', .8, .7) + czL('M34.4 23L36.2 26.4L35 28.4', '#8a7c62', .7, .8)
        + czSh(u, 2, crown, `url(#${u}gd)`, 'M32 0H64V30H32Z', '#9a6414', 1.8, .4)
        + czL('M17.6 18.4C22.6 16.4 27.4 15.6 32 15.6C36.6 15.6 41.4 16.4 46.4 18.4', CZ_O, 1)
        + czC(32, 17.6, 1.8, '#b84aff', 1) + czC(24.4, 18.6, 1.4, '#3ad0a0', 1) + czC(39.6, 18.6, 1.4, '#ff4a5a', 1)
        + czC(16, 8.6, 1.4, '#fff0a8', 1) + czC(27, 5.6, 1.4, '#fff0a8', 1) + czC(37, 5.6, 1.4, '#fff0a8', 1) + czC(48, 8.6, 1.4, '#fff0a8', 1)
        + czGl('M20.4 20.6L19.6 13.4', .35, .8) + czGlint(32, 17.6, 4.2, 0);
    }},
  watcher:{name:"Watcher's Eye", lvl:52, c:['#16605e', '#031614'],
    bg:u => czRays(32, 34, 24, '#a8fff0', .09, 44, 4) + czRing(26, '#a8fff0', .6, .18) + `<path d="M-2 56Q32 50 66 56V66H-2Z" fill="#020e0c" opacity=".6"/>`,
    art:u => {
      const tri = 'M32 6.5L58 52H6Z', inn = 'M32 15.4L50.4 47.6H13.6Z';
      return `<defs>${czLG3(u + 'gd', '#fff2b0', '#e8b030', '#8a5410', 1, 1)}${czLG(u + 'in', '#0e3a36', '#062220')}${czRG(u + 'ir', '#d8fff4', '#1ab8a0', .45, .4, .6)}</defs>`
        + czShadow(32, 55, 24, 2.4, .4)
        + czP(tri, `url(#${u}gd)`, 2)
        + `<path d="M32 6.5L58 52H45.6L32 15.4Z" fill="#8a5410" opacity=".45"/><path d="M6 52H58L50.4 47.6H13.6Z" fill="#6a3e0a" opacity=".55"/>`
        + czP(inn, `url(#${u}in)`, 1.4)
        + `<clipPath id="${u}ey"><path d="M17.6 36.4Q32 24.4 46.4 36.4Q32 48.4 17.6 36.4Z"/></clipPath><g class="czi-blink">`
        + czP('M17.6 36.4Q32 24.4 46.4 36.4Q32 48.4 17.6 36.4Z', '#eafff8', 1.5)
        + `<g clip-path="url(#${u}ey)"><g class="czi-look">` + czC(32, 36.4, 6, `url(#${u}ir)`, 1.3) + czC(32, 36.4, 2.4, '#06201e', .8) + `<circle cx="30" cy="34.4" r="1.4" fill="#fff" opacity=".85"/></g></g>`
        + `<path d="M17.6 36.4Q32 24.4 46.4 36.4Q32 48.4 17.6 36.4Z" fill="none" stroke="${CZ_O}" stroke-width="1.5"/>`
        + czL('M17.6 36.4Q32 24.4 46.4 36.4', CZ_O, 2) + '</g>'
        + [-50, -25, 0, 25, 50].map(a => { const [x1, y1] = czPol(32, 30, 5, a - 90), [x2, y2] = czPol(32, 30, 9, a - 90); return czL(`M${czF(x1)} ${czF(y1)}L${czF(x2)} ${czF(y2)}`, '#7aeedc', .9, .7); }).join('').replace(/./, '<g transform="translate(0 -6)">$&') + '</g>'
        + czGl('M30.4 11L12.6 41.6', .3, .9);
    }},
  kraken:{name:'Kraken Coil', lvl:54, c:['#1e3a8a', '#040a24'],
    bg:u => `<path d="M-2 10Q20 6 40 10Q54 13 66 8V-2H-2Z" fill="#6aa8ff" opacity=".1"/><path d="M14 -2L4 40M26 -2L22 34M40 -2L44 30" stroke="#8ac0ff" stroke-width="3" opacity=".05"/>`
      + [[12, 22, 2, 0], [18, 14, 1.2, 1.6], [50, 20, 1.6, .8], [46, 12, 1, 2.6], [56, 30, 1.2, 3.4]].map(([x, y, r, d]) => `<circle class="czi-bub" style="animation-delay:-${d}s" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#a8d0ff" stroke-width=".7" opacity=".55"/>`).join('')
      + `<path d="M-2 56Q20 50 36 56Q50 60 66 54V66H-2Z" fill="#020616" opacity=".8"/>`,
    art:u => {
      /* Tentakel: Mittellinie als Spirale, Breite nimmt zur Spitze ab -> Umriss */
      const C = []; for(let i = 0; i <= 48; i++){ const t = i / 48, a = 1.75 + t * 7.9, r = 31 * Math.pow(1 - t * .86, 1.15); C.push([34 + Math.cos(a) * r, 33 + Math.sin(a) * r * .92]); }
      const W = t => 13 * Math.pow(1 - t, 1.2) + 1, L = [], R = [];
      C.forEach((p, i) => { const q = C[Math.min(i + 1, C.length - 1)], o = C[Math.max(i - 1, 0)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = W(i / 48) / 2; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
      const out = czCR(L.concat(R.reverse()), true, .35);
      let suck = ''; for(let i = 4; i < 44; i += 3){ const t = i / 48, p = C[i], q = C[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, w = W(t) * .3, x = p[0] - dy / l * w, y = p[1] + dx / l * w, r = Math.max(.6, W(t) * .16);
        suck += `<ellipse cx="${czF(x)}" cy="${czF(y)}" rx="${czF(r)}" ry="${czF(r * .8)}" fill="#f8c8f0" stroke="#6a1a7a" stroke-width=".55"/><circle cx="${czF(x)}" cy="${czF(y)}" r="${czF(r * .38)}" fill="#8a2a9a"/>`; }
      const mid = czCR(R.slice(0).reverse().map((p, i) => [(p[0] + C[i][0]) / 2, (p[1] + C[i][1]) / 2]), false);
      return `<defs>${czLG(u + 'tn', '#d07aff', '#6a1aa8', 1, 1)}</defs>`
        + czShadow(30, 57, 20, 3, .4)
        + '<g class="czi-coil">' + czSh(u, 1, out, `url(#${u}tn)`, '', '', 1.8)
        + `<clipPath id="${u}tc"><path d="${out}"/></clipPath><path d="${czCR(R.reverse(), false)}" fill="none" stroke="#4a0a7a" stroke-width="3.4" opacity=".5" clip-path="url(#${u}tc)"/>`
        + suck + czGl(mid, .18, .8) + '</g>';
    }},
  hourglass:{name:'Shattered Hourglass', lvl:56, c:['#7a5418', '#1a0e02'],
    bg:u => czRays(32, 32, 14, '#ffe0a0', .06, 44, 10) + czRing(24, '#ffd88a', .6, .2, '3 2') + czDots(61, 10, '#ffe8b0', .3, .8, .6),
    art:u => {
      const glass = 'M21.6 13.4H42.4C42.4 22 37 27.4 34.4 32C37 36.6 42.4 42 42.4 50.6H21.6C21.6 42 27 36.6 29.6 32C27 27.4 21.6 22 21.6 13.4Z';
      return `<defs>${czLG3(u + 'br', '#fff0b0', '#c88a30', '#6a4010', 0, 1)}${czLG(u + 'wd', '#8a5a2a', '#4a2a10', 1, 0)}${czLG(u + 'gl', '#e8f8ff', '#a8d0e8', 1, 1)}${czLG(u + 'sd', '#ffe08a', '#d89a3a')}</defs>`
        + czShadow(32, 58, 17, 2.4, .45)
        + `<path d="${glass}" fill="url(#${u}gl)" opacity=".55"/>`
        + `<clipPath id="${u}gc"><path d="${glass}"/></clipPath><g clip-path="url(#${u}gc)"><path d="M22 18H42C40 24 36 28 32 30C28 28 24 24 22 18Z" fill="url(#${u}sd)" stroke="#8a5a1a" stroke-width=".6"/>`
        + `<path d="M24 50.6C26 44 29 41.4 32 40.6C35 41.4 38 44 40 50.6Z" fill="url(#${u}sd)" stroke="#8a5a1a" stroke-width=".6"/><path d="M31.4 30V41M32.6 30V41" stroke="#ffd06a" stroke-width=".8" opacity=".55"/>${[0, .45, .9].map(d => `<circle class="czi-sand" style="animation-delay:-${d}s" cx="32" cy="30.6" r=".75" fill="#fff0b0"/>`).join('')}</g>`
        + `<path d="${glass}" fill="none" stroke="${CZ_O}" stroke-width="1.6"/>`
        + czL('M24.2 16Q24.8 22 29.2 27', '#fff', 1, .55) + czL('M38 37.6L35.4 41.4L37.6 43.6L35.6 46.6', '#fff', .8, .9) + czL('M38 37.6L35.4 41.4L37.6 43.6L35.6 46.6', '#3a5a6a', .5, .9)
        + czSh(u, 1, 'M17.6 8.6H46.4V13.6H17.6Z', `url(#${u}br)`, 'M0 11.6H64V20H0Z', '#6a4010', 1.6, .6)
        + czSh(u, 2, 'M17.6 50.4H46.4V55.4H17.6Z', `url(#${u}br)`, 'M0 53.4H64V60H0Z', '#6a4010', 1.6, .6)
        + czSh(u, 3, 'M19.4 13.6H22.2V50.4H19.4Z', `url(#${u}wd)`, '', '', 1.3) + czSh(u, 4, 'M41.8 13.6H44.6V50.4H41.8Z', `url(#${u}wd)`, '', '', 1.3)
        + `<circle cx="20.8" cy="11.1" r="1" fill="#fff6d0" opacity=".7"/><circle cx="43.2" cy="11.1" r="1" fill="#fff6d0" opacity=".7"/>`
        + `<g class="czi-bob"><g transform="translate(51 37) rotate(20)">${czP('M0 -3.4L2.4 .8L-.8 3.4L-2.4 -.4Z', '#d8f0ff', .9)}</g><g transform="translate(49.6 45.4) rotate(-30)">${czP('M0 -2L1.6 .6L-1.2 1.8Z', '#c8e4f4', .8)}</g><g transform="translate(54.2 29.6) rotate(50)">${czP('M0 -1.6L1.3 .6L-1 1.2Z', '#c8e4f4', .7)}</g></g>`
        + czGl('M18.6 9.8H30', .35, .8);
    }},
  voidstar:{name:'Void Star', lvl:58, c:['#3a1a6a', '#04020a'],
    bg:u => `<defs>${czRG(u + 'nb', '#c050ff', '#4a10a0', .5, .5, .5, .45, 0)}${czRG(u + 'nc', '#40a0ff', '#2040a0', .5, .5, .5, .3, 0)}</defs><ellipse cx="22" cy="40" rx="22" ry="14" fill="url(#${u}nb)" transform="rotate(-30 22 40)"/><ellipse cx="46" cy="20" rx="18" ry="10" fill="url(#${u}nc)" transform="rotate(-20 46 20)"/>`
      + czDots(71, 26, '#ffffff', .25, .9, .9),
    art:u => {
      const st8 = czStar(32, 32, 26, 8.4, 8, -90), st4 = czStar(32, 32, 16, 5, 4, -45);
      return `<defs>${czLG(u + 'st', '#3a2a5a', '#0a0612', 1, 1)}${czRG(u + 'cr', '#ffffff', '#c890ff', .5, .5, .5)}${czRG(u + 'gw', '#d8a8ff', '#a060ff', .5, .5, .5, .8, 0)}</defs>`
        + `<circle cx="32" cy="32" r="16" fill="url(#${u}gw)"/>`
        + czSh(u, 1, st8, `url(#${u}st)`, 'M32 32L64 0V64H0Z', '#05030a', 1.6, .5)
        + `<path d="${st8}" fill="none" stroke="#b87aff" stroke-width=".8" opacity=".8" transform="translate(32 32) scale(.9) translate(-32 -32)"/>`
        + `<g class="czi-spin">` + czP(st4, '#1e1236', 1.3) + `<path d="${st4}" fill="none" stroke="#e0b8ff" stroke-width=".6" opacity=".7" transform="translate(32 32) scale(.82) translate(-32 -32)"/></g>`
        + `<circle class="czi-glow" cx="32" cy="32" r="8" fill="url(#${u}gw)"/>`
        + `<g class="czi-core">` + czC(32, 32, 4.6, `url(#${u}cr)`, 1.2) + `<circle cx="30.8" cy="30.8" r="1.3" fill="#fff"/></g>`
        + `<path class="czi-twk" d="${czStar(51, 12, 3, .8, 4, 0)}" fill="#fff" opacity=".85"/><path class="czi-twk" style="animation-delay:-1.7s" d="${czStar(12, 50, 2.2, .6, 4, 0)}" fill="#e0c8ff" opacity=".8"/>`;
    }},
  wolf:{name:'Shadow Wolf', lvl:55, c:['#2a3a7a', '#060818'],
    bg:u => `<defs>${czRG(u + 'mh', '#b8c8ff', '#b8c8ff', .5, .5, .5, .35, 0)}</defs><circle class="czi-glow" cx="32" cy="22" r="26" fill="url(#${u}mh)"/><circle cx="32" cy="20" r="15" fill="#c8d4f4" opacity=".16"/>`
      + `<path d="M-2 50L6 40L10 46L16 34L22 44L26 38L32 48L38 38L42 44L48 34L54 46L58 40L66 50V66H-2Z" fill="#05070f" opacity=".85"/>` + czDots(81, 10, '#e0e8ff', .3, .8, .7, [4, 4, 60, 30]),
    art:u => {
      const head = czPoly(czMir([[32, 22.4], [26.6, 19.4], [21.4, 6.4], [17, 22], [13, 24.8], [11.4, 31], [7, 33.4], [12, 37.2], [9.4, 42], [15.6, 42.6], [17.4, 48.2], [22.6, 47], [26.4, 53.8], [32, 55.4]]));
      const ear = czPoly([[20.6, 10.6], [24.6, 19.6], [18.4, 21.6]]);
      const muz = czCR([[32, 34], [36.4, 37], [38, 43.6], [35.4, 50.4], [32, 52], [28.6, 50.4], [26, 43.6], [27.6, 37]]);
      return `<defs>${czLG(u + 'fr', '#5a6a9a', '#1e2440', 1, 1)}${czLG(u + 'mz', '#8a98c4', '#3a4470', 0, 1)}${czRG(u + 'ey', '#ffffff', '#40e0ff', .4, .4, .6)}</defs>`
        + czShadow(32, 57, 15, 2.4, .5)
        + czSh(u, 1, head, `url(#${u}fr)`, 'M32 0H64V64H32Z', '#141a30', 1.8, .55)
        + czP(ear, '#3a2a4a', 1.1) + `<g transform="translate(64 0) scale(-1 1)">${czP(ear, '#2a1e38', 1.1)}</g>`
        + czL('M16 28L12.4 31.4M17 34.6L12.8 37.4M19.6 40.4L16 42.6M48 28L51.6 31.4M47 34.6L51.2 37.4M44.4 40.4L48 42.6', '#141a30', .9, .9)
        + czL('M14.4 30.6L10.6 33.2M16.6 38.4L12.2 41', '#8a9ad0', .7, .6)
        + czSh(u, 2, muz, `url(#${u}mz)`, 'M32 30H50V60H32Z', '#2e3660', 1.4, .5)
        + czP('M20.4 30.4L28.4 31.6L27 34.4C24.4 34.6 21.6 33.2 20.4 30.4Z', '#0a0c18', 1) + czP('M43.6 30.4L35.6 31.6L37 34.4C39.6 34.6 42.4 33.2 43.6 30.4Z', '#0a0c18', 1)
        + `<path d="M21.8 31L27.4 31.9L26.5 33.6C24.6 33.7 22.8 32.8 21.8 31Z" fill="url(#${u}ey)"/><path d="M42.2 31L36.6 31.9L37.5 33.6C39.4 33.7 41.2 32.8 42.2 31Z" fill="url(#${u}ey)"/>`
        + `<g class="czi-glow" style="animation-duration:2.8s"><ellipse cx="24.6" cy="32.4" rx="4.4" ry="2.2" fill="#40e0ff" opacity=".35"/><ellipse cx="39.4" cy="32.4" rx="4.4" ry="2.2" fill="#40e0ff" opacity=".35"/></g>`
        + `<circle cx="24.8" cy="32.3" r=".8" fill="#04101a"/><circle cx="39.2" cy="32.3" r=".8" fill="#04101a"/>`
        + czL('M19.6 28.4L28.6 30.2M44.4 28.4L35.4 30.2', '#0a0c18', 1.4)
        + czP('M28.6 41.4C28.6 40 30.2 39.4 32 39.4C33.8 39.4 35.4 40 35.4 41.4C35.4 43 33.4 44.4 32 44.4C30.6 44.4 28.6 43 28.6 41.4Z', '#0a0c18', 1) + `<ellipse cx="30.8" cy="40.6" rx="1" ry=".5" fill="#fff" opacity=".45"/>`
        + czL('M32 44.4V47.2M28.4 48.6Q32 47 35.6 48.6', '#0a0c18', 1)
        + czP('M29 48.8L29.6 51.2L30.4 48.4Z', '#f0f0ff', .5) + czP('M35 48.8L34.4 51.2L33.6 48.4Z', '#f0f0ff', .5)
        + czGl('M21.6 8.6L18.4 21', .3, .8) + czGl('M12.6 32L15.6 24.8', .25, .8);
    }}
};
/* 22.12.: Fruehe Profilsymbole (Level 2-25): gleiche Machart (eigene Szene, Schattenflaechen, klare Silhouette), aber ruhiger, kaum Animation */
Object.assign(COSM_ICONS, {
  leaf:{name:'Oak Leaf', lvl:2, c:['#3e7a2c', '#0a1c08'],
    bg:u => czRays(14, 2, 9, '#eaffb8', .07, 70, 6) + `<path d="M-2 50Q18 44 34 50Q48 55 66 47V66H-2Z" fill="#071405" opacity=".75"/>`
      + [[11, 20, 30], [52, 14, -40], [50, 44, 70], [9, 44, -20]].map(([x, y, r]) => `<path d="M${x - 4} ${y}Q${x} ${y - 3} ${x + 4} ${y}Q${x} ${y + 3} ${x - 4} ${y}Z" fill="#a8d870" opacity=".22" transform="rotate(${r} ${x} ${y})"/>`).join('') + czDots(13, 8, '#eaffb8', .3, .8, .5, [6, 4, 58, 40]),
    art:u => {
      const L = czCR(czMir([[32, 5], [29, 8.6], [24.4, 10.6], [27.2, 15.4], [19.2, 17], [24.8, 22.4], [15.6, 26], [23.4, 31], [16.4, 36.2], [25, 39.4], [21.6, 45], [29, 46.4], [32, 48.4]]), true, .85);
      const veins = 'M32 9.4Q32.6 28 32 48M32 15.6L26.4 13M32 21.4L21.6 18.6M32 28L18.6 27.2M32 34.6L19.6 36.4M32 40.6L24.4 44.2M32 15.6L37.6 13M32 21.4L42.4 18.6M32 28L45.4 27.2M32 34.6L44.4 36.4M32 40.6L39.6 44.2';
      return `<defs>${czLG(u + 'lf', '#b4ec6a', '#3c8c2a', .3, 1)}${czRG(u + 'au', '#ffb43a', '#ff8a1a', .5, .1, .5, .55, 0)}</defs><g transform="translate(0 4) rotate(-24 32 30)">`
        + czShadow(36, 52, 12, 2.2, .35)
        + czL('M32 47Q32.6 53 30 58', CZ_O, 4) + czL('M32 47Q32.6 53 30 58', '#7a5228', 2)
        + czSh(u, 1, L, `url(#${u}lf)`, 'M32.4 0H64V64H32.4Z', '#2a7020', 1.8, .5)
        + `<clipPath id="${u}lc"><path d="${L}"/></clipPath><circle cx="32" cy="7" r="14" fill="url(#${u}au)" clip-path="url(#${u}lc)"/>`
        + czL(veins, '#235a16', 1, .85) + czL('M32 9.4Q32.6 28 32 48', '#e8ffc0', .6, .35)
        + czC(24.6, 31.6, 1.6, '#c8f4ff', .8) + `<circle cx="24.1" cy="31.1" r=".55" fill="#fff"/>`
        + czGl('M21 19.4Q23.4 13.6 27.4 11.2', .3) + `</g>`;
    }},
  flask:{name:'Red Tonic', lvl:4, c:['#7a1a2a', '#18040a'],
    bg:u => `<defs>${czRG(u + 'wg', '#ff9a7a', '#ff6a4a', .5, .5, .5, .4, 0)}</defs><circle cx="32" cy="38" r="24" fill="url(#${u}wg)"/>`
      + `<path d="M-2 12H66M-2 24H66M14 0V12M40 0V12M26 12V24M52 12V24" stroke="#2a0810" stroke-width="1" opacity=".45"/>`
      + `<path d="M-2 52H66V66H-2Z" fill="#2a140c"/><path d="M-2 52H66" stroke="${CZ_O}" stroke-width="1.6"/><path d="M-2 53.4H66" stroke="#7a4424" stroke-width="1" opacity=".8"/>`,
    art:u => {
      const body = 'M28.2 13H35.8V25.6C42.4 27.6 47.4 33.6 47.4 40.6C47.4 49 40.4 55 32 55C23.6 55 16.6 49 16.6 40.6C16.6 33.6 21.6 27.6 28.2 25.6Z';
      return `<defs>${czLG(u + 'lq', '#ff6a6a', '#a8102a', .3, 1)}${czLG(u + 'ck', '#c89060', '#6a3e1c', 1, 0)}${czLG(u + 'tg', '#f6ead0', '#c8b48a', 0, 1)}<clipPath id="${u}fc"><path d="${body}"/></clipPath></defs>`
        + czShadow(32, 55.4, 15, 2.2, .45)
        + `<path d="${body}" fill="#3a1420"/><g clip-path="url(#${u}fc)">`
        + `<path d="M8 36.6Q20 34.2 32 36.6T56 36.6V60H8Z" fill="url(#${u}lq)"/><path d="M33 30H60V60H33Z" fill="#6a0818" opacity=".35"/>`
        + `<ellipse cx="32" cy="36.6" rx="15" ry="1.8" fill="#ffa0a8" opacity=".55"/>`
        + [[26, 47, 1.4], [30, 43, .9], [36, 49, 1.1], [38.4, 42, .7], [24.4, 41, .6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd0d4" opacity=".55"/>`).join('')
        + `<path d="M23.4 36Q21.6 44 25 50" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".18"/></g>`
        + `<path d="${body}" fill="none" stroke="${CZ_O}" stroke-width="1.8" stroke-linejoin="round"/>`
        + czL('M30 15V25.4', '#fff', 1, .25)
        + czP('M26.4 10.6H37.6V14H26.4Z', '#c8d4e0', 1.4)
        + czSh(u, 2, 'M28.6 4.2H35.4L34.8 11H29.2Z', `url(#${u}ck)`, 'M32.6 0H40V14H32.6Z', '#4a2a10', 1.5, .5) + czL('M29.4 6.6H34.6M29.6 8.8H34.4', '#4a2a10', .6, .7)
        + czL('M35.8 21Q40 21 43 24.2', CZ_O, 2.2) + czL('M35.8 21Q40 21 43 24.2', '#d8c09a', 1)
        + `<g transform="rotate(16 45 28)">` + czSh(u, 3, 'M41 24H50V32H41Z', `url(#${u}tg)`, 'M41 29.6H50V32H41Z', '#a8946a', 1.3, .6) + czL('M43.2 27H47.8M43.2 29.2H46.6', '#7a3a2a', .7, .8) + `</g>`
        + czGl('M20.4 34.4Q22 30.4 25.4 28.6', .35);
    }},
  shield:{name:'Oakwood Shield', lvl:6, c:['#2e4a6a', '#070d18'],
    bg:u => czRing(26, '#9ab8e0', .7, .14, '1.4 2.6') + `<path d="M6 58L58 6M6 6L58 58" stroke="#0a1424" stroke-width="5" opacity=".55"/><path d="M-2 54Q32 48 66 54V66H-2Z" fill="#050a12" opacity=".7"/>` + czDots(23, 8, '#c8dcff', .3, .7, .4),
    art:u => {
      const studs = Array.from({length:10}, (_, i) => { const [x, y] = czPol(32, 32.6, 20.2, i * 36 - 72); return `<circle cx="${czF(x)}" cy="${czF(y)}" r="1.3" fill="#c8d0dc" stroke="${CZ_O}" stroke-width=".7"/>`; }).join('');
      return `<defs>${czLG3(u + 'rm', '#e4ecf4', '#8a96a8', '#3a4252', 1, 1)}${czLG(u + 'wd', '#c8884a', '#7a4620', 1, 1)}${czRG(u + 'bs', '#ffffff', '#7a8698', .35, .3, .75)}<clipPath id="${u}wc"><circle cx="32" cy="32.6" r="18.2"/></clipPath></defs>`
        + czShadow(32, 57.4, 18, 2.4, .45)
        + czSh(u, 1, 'M32 10.4A22.2 22.2 0 1 1 31.99 10.4Z', `url(#${u}rm)`, 'M0 40Q30 50 60 22V64H0Z', '#3a4456', 1.9, .45)
        + `<circle cx="32" cy="32.6" r="18.2" fill="url(#${u}wd)" stroke="${CZ_O}" stroke-width="1.5"/><g clip-path="url(#${u}wc)">`
        + czL('M23.2 12V54M32 12V54M40.8 12V54', '#4a2610', 1.1, .85) + czL('M18 22Q20 26 19.4 31M27 16Q29 22 27.4 28M36 38Q38 44 36.4 50M45 20Q46.6 26 45 30', '#9a5a2a', .7, .7)
        + `<path d="M14 40Q32 54 52 22V56H14Z" fill="#4a2410" opacity=".45"/></g>`
        + czL('M43.6 16.6L46.4 19.4M45 15.6L47.6 18.2', '#c8d0dc', .8, .6)
        + studs
        + czC(32, 32.6, 6.4, `url(#${u}bs)`, 1.6) + `<path d="M36.4 34.6A5 5 0 0 1 28 36.4" stroke="#5a6478" stroke-width="1.4" fill="none" opacity=".7"/><circle cx="29.8" cy="30.4" r="1.4" fill="#fff" opacity=".75"/>`
        + czL('M20 24Q22.4 20.4 26 18.6', '#5a2c10', .9, .6) + czGl('M14 26Q17 16.4 26 12.6', .3, 1.1);
    }},
  compass:{name:'Brass Compass', lvl:9, c:['#1c5a68', '#031418'],
    bg:u => czRing(27, '#8ae0e0', .6, .14) + czRing(22, '#8ae0e0', .5, .1)
      + `<path d="M4 54Q16 44 26 50T48 38T64 22" stroke="#bff4f0" stroke-width="1.1" fill="none" stroke-dasharray="1.6 2.4" opacity=".35"/><path d="M48 10l3 3M51 10l-3 3" stroke="#ff9a8a" stroke-width="1.2" opacity=".45"/>` + czDots(29, 10, '#d8fff8', .3, .7, .45),
    art:u => {
      const ticks = Array.from({length:16}, (_, i) => { const [x1, y1] = czPol(32, 35, 13.6, i * 22.5), [x2, y2] = czPol(32, 35, i % 4 ? 15 : 15.8, i * 22.5); return `M${czF(x1)} ${czF(y1)}L${czF(x2)} ${czF(y2)}`; }).join('');
      const rose = (r, ri, rot, a, b) => { const P = Array.from({length:4}, (_, i) => czPol(32, 35, r, rot + i * 90)), Q = Array.from({length:4}, (_, i) => czPol(32, 35, ri, rot + 45 + i * 90));
        return P.map((p, i) => { const q0 = Q[(i + 3) % 4], q1 = Q[i]; return `<path d="M32 35L${czF(q0[0])} ${czF(q0[1])}L${czF(p[0])} ${czF(p[1])}Z" fill="${a}"/><path d="M32 35L${czF(p[0])} ${czF(p[1])}L${czF(q1[0])} ${czF(q1[1])}Z" fill="${b}"/>`; }).join('')
          + `<path d="${czPoly(P.flatMap((p, i) => [p, Q[i]]))}" fill="none" stroke="${CZ_O}" stroke-width=".9" stroke-linejoin="round"/>`; };
      return `<defs>${czLG3(u + 'br', '#ffe8a0', '#c8902e', '#6a4010', 1, 1)}${czRG(u + 'fc', '#fff8e4', '#d8c8a0', .4, .35, .7)}</defs>`
        + czShadow(33, 58, 16, 2.2, .45)
        + `<circle cx="32" cy="9.6" r="3.6" fill="none" stroke="${CZ_O}" stroke-width="3.6"/><circle cx="32" cy="9.6" r="3.6" fill="none" stroke="url(#${u}br)" stroke-width="1.8"/>`
        + czSh(u, 1, 'M28.6 12.4H35.4L36.4 15.4H27.6Z', `url(#${u}br)`, '', '', 1.3)
        + czSh(u, 2, 'M32 14A21 21 0 1 1 31.99 14Z', `url(#${u}br)`, 'M0 44Q32 60 60 24V64H0Z', '#6a4010', 1.9, .45)
        + `<circle cx="32" cy="35" r="17.4" fill="#2a1a0c" stroke="${CZ_O}" stroke-width="1.2"/><circle cx="32" cy="35" r="16.2" fill="url(#${u}fc)"/>`
        + czL(ticks, '#6a4a2a', .8) + `<path d="M32 18.2L33.6 20.8H30.4Z" fill="#c0303a"/>`
        + rose(12.4, 3.4, -90, '#f4ead4', '#8a7a5e') + rose(8, 2.2, -45, '#c8b896', '#6a5a40')
        + `<g transform="rotate(24 32 35)">${czP('M32 22.6L34.6 35H29.4Z', '#d83a3a', 1.1)}${czP('M32 47.4L34.6 35H29.4Z', '#4a5468', 1.1)}<path d="M32 22.6L32 35H29.4Z" fill="#ff8a8a" opacity=".55"/></g>`
        + czC(32, 35, 1.8, `url(#${u}br)`, .9)
        + `<path d="M20.4 28Q24 21.4 31 20" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".28"/>` + czGl('M13.6 28Q16 18.6 24.6 15.4', .3);
    }},
  glowcap:{name:'Glowcap', lvl:12, c:['#14545a', '#021012'],
    bg:u => `<defs>${czRG(u + 'gg', '#7affe8', '#2ad0c8', .5, .5, .5, .5, 0)}</defs><circle class="czi-glow" style="animation-duration:5.4s" cx="30" cy="28" r="24" fill="url(#${u}gg)"/>`
      + `<path d="M-2 -2H24Q16 6 8 6Q2 10 -2 18Z" fill="#031416" opacity=".85"/><path d="M66 -2H42Q50 4 56 4Q62 10 66 16Z" fill="#031416" opacity=".85"/>`
      + czDots(43, 12, '#c8fff4', .35, .9, .8, [6, 6, 58, 40]),
    art:u => {
      const cap = 'M13 32.6C13 20.4 21.4 11.4 32 11.4C42.6 11.4 51 20.4 51 32.6C51 35 49 35.8 46 35C40 33.6 24 33.6 18 35C15 35.8 13 35 13 32.6Z';
      const stem = 'M27.4 34.6C28.4 41 27.6 47 26.4 53.4H38.4C36.8 47 36 41 37 34.6Z';
      const small = 'M5.6 44.6C5.6 39.8 9 36.4 13 36.4C17 36.4 20.4 39.8 20.4 44.6C20.4 45.6 19.6 46 18.4 45.6C15.4 44.8 10.6 44.8 7.6 45.6C6.4 46 5.6 45.6 5.6 44.6Z';
      return `<defs>${czLG(u + 'cp', '#c8fff0', '#18a0a0', .3, 1)}${czLG(u + 'st', '#f4f0e0', '#a8a490', 1, 0)}${czLG(u + 'rk', '#3a4a52', '#141c22', 0, 1)}</defs>`
        + czSh(u, 1, 'M2 66V56Q10 50 22 52Q34 48 46 53Q56 50 64 56V66Z', `url(#${u}rk)`, '', '', 1.8) + czL('M8 55.6Q14 53 20 54.4M44 54.4Q50 52.6 56 55', '#5ab86a', 1.6, .7)
        + czSh(u, 2, stem, `url(#${u}st)`, 'M33.6 30H44V60H33.6Z', '#8a8674', 1.7, .5) + czL('M29.4 38Q29.8 44 29 50', '#fff', .7, .3)
        + czP('M18.6 34.8C24 33.4 40 33.4 45.4 34.8L44.4 37.4C38 36 26 36 19.6 37.4Z', '#0e5a5a', 1.2) + czL('M23 35.4L23.6 36.6M28 34.8V36.2M32 34.6V36M36 34.8V36.2M41 35.4L40.4 36.6', '#063030', .7)
        + czSh(u, 3, cap, `url(#${u}cp)`, 'M36 8C46 16 50 24 48 36H64V0Z', '#0e7a7a', 1.9, .5)
        + [[22, 22, 3, 2.2], [31, 16.6, 2.4, 1.6], [40.6, 21, 2.6, 1.8], [27, 28, 1.8, 1.2], [44.6, 29, 1.6, 1.1]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#f0fff8" stroke="#0e5a5a" stroke-width=".7" opacity=".92"/>`).join('')
        + czSh(u, 4, 'M11 45.4C11.6 48.4 11 51 10.4 54H15.6C15 51 14.4 48.4 15 45.4Z', `url(#${u}st)`, '', '', 1.3)
        + czSh(u, 5, small, `url(#${u}cp)`, 'M14 34H24V48H14Z', '#0e7a7a', 1.5, .5) + `<ellipse cx="10.4" cy="40.6" rx="1.6" ry="1.1" fill="#f0fff8" opacity=".9"/>`
        + czGl('M16.6 24Q19 16.6 25.4 13.4', .35);
    }},
  helm:{name:'Iron Helm', lvl:14, c:['#6a2a24', '#160606'],
    bg:u => czRays(32, 30, 10, '#ffb8a0', .06, 44, 10) + `<path d="M-2 56Q32 50 66 56V66H-2Z" fill="#0e0404" opacity=".75"/>` + czDots(53, 6, '#ffd8c8', .3, .7, .4, [6, 6, 58, 30]),
    art:u => {
      const sil = 'M12.6 38C12.6 20.4 21 8.6 32 8.6C43 8.6 51.4 20.4 51.4 38V52C51.4 54 49.8 55.2 47.8 54.4L41.2 51.2V39H22.8V51.2L16.2 54.4C14.2 55.2 12.6 54 12.6 52Z';
      const rv = (x, y) => `<circle cx="${x}" cy="${y}" r="1.1" fill="#e8eef6" stroke="${CZ_O}" stroke-width=".6"/>`;
      return `<defs>${czLG3(u + 'st', '#f0f4fa', '#98a4b8', '#3e4658', 1, 1)}${czLG(u + 'bd', '#a8b0c0', '#4a5266', 1, 1)}</defs>`
        + czShadow(32, 57, 18, 2.4, .5)
        + `<path d="M22 37H42V55Q32 58.6 22 55Z" fill="#0c0608" stroke="${CZ_O}" stroke-width="1.4"/>`
        + czSh(u, 1, sil, `url(#${u}st)`, 'M34 0H64V64H41V38H34Z', '#3a4254', 1.9, .5)
        + czSh(u, 2, 'M30.2 9Q32 8.4 33.8 9L34.6 33H29.4Z', `url(#${u}bd)`, 'M32 0H40V40H32Z', '#3a4254', 1.4, .5)
        + czSh(u, 3, 'M12.8 33.2Q32 28.4 51.2 33.2V39Q32 34.4 12.8 39Z', `url(#${u}bd)`, 'M34 20H64V50H34Z', '#3a4254', 1.6, .5)
        + czSh(u, 4, 'M29.6 34.6H34.4V50.6L32 53.4L29.6 50.6Z', `url(#${u}st)`, 'M32 30H40V56H32Z', '#4a5266', 1.4, .55)
        + rv(16.6, 35.8) + rv(23, 33.6) + rv(41, 33.6) + rv(47.4, 35.8) + rv(32, 13.4) + rv(32, 20.4) + rv(32, 27.4)
        + czL('M16 44Q16.4 48 17.4 51M47.4 41L44.4 44', '#5a6478', .8, .7)
        + `<path d="M24.6 40.4Q26.6 44 27.4 50" stroke="#fff" stroke-width=".8" fill="none" opacity=".12"/>`
        + czGl('M16.4 27Q19 16 26.6 11.4', .35, 1.1);
    }},
  coin:{name:'Lucky Coin', lvl:17, c:['#4a2a6a', '#0e0618'],
    bg:u => `<defs>${czRG(u + 'cg', '#ffe08a', '#ffb43a', .5, .5, .5, .35, 0)}</defs><circle cx="30" cy="30" r="24" fill="url(#${u}cg)"/>` + czDots(61, 14, '#ffe8b0', .3, .8, .6) + `<path d="M-2 56Q32 51 66 56V66H-2Z" fill="#0a0412" opacity=".7"/>`,
    art:u => {
      const heart = 'M0 0C-1.4 -3.4 -6.8 -4.4 -7.4 -8.2C-7.8 -11 -4.4 -12.6 -2.4 -10.6C-1.4 -9.6 0 -8.4 0 -8.4C0 -8.4 1.4 -9.6 2.4 -10.6C4.4 -12.6 7.8 -11 7.4 -8.2C6.8 -4.4 1.4 -3.4 0 0Z';
      const clover = [0, 90, 180, 270].map(a => `<path d="${heart}" transform="translate(29 29.6) rotate(${a + 45}) scale(1.02)" fill="url(#${u}em)" stroke="#5a3406" stroke-width="1.3" stroke-linejoin="round"/>`).join('');
      const rim = Array.from({length:28}, (_, i) => { const [x, y] = czPol(29, 29.6, 14.8, i * 360 / 28); return `<circle cx="${czF(x)}" cy="${czF(y)}" r=".55" fill="#7a4a10" opacity=".8"/>`; }).join('');
      return `<defs>${czLG3(u + 'gd', '#fff4b8', '#eab238', '#8a5410', 1, 1)}${czLG(u + 'ed', '#b07a1a', '#5a3408', 0, 1)}${czLG(u + 'em', '#8ae890', '#2a8a3a', 1, 1)}</defs>`
        + czShadow(38, 56, 16, 2.6, .5)
        + [[44, 52.6], [44, 49.4], [44, 46.2]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y + 1.6}" rx="12" ry="4" fill="url(#${u}ed)" stroke="${CZ_O}" stroke-width="1.4"/><ellipse cx="${x}" cy="${y}" rx="12" ry="4" fill="url(#${u}gd)" stroke="${CZ_O}" stroke-width="1.4"/>`).join('')
        + `<circle cx="30.6" cy="31.4" r="18.6" fill="url(#${u}ed)" stroke="${CZ_O}" stroke-width="1.8"/>`
        + czSh(u, 1, 'M29 11A18.6 18.6 0 1 1 28.99 11Z', `url(#${u}gd)`, 'M0 40Q28 52 56 18V64H0Z', '#a86a14', 1.8, .4)
        + `<circle cx="29" cy="29.6" r="15.6" fill="none" stroke="#8a5410" stroke-width="1" opacity=".8"/>` + rim
        + czL('M29 31Q30.4 37 34 40.6', '#7a4a10', 2.6) + czL('M29 31Q30.4 37 34 40.6', '#4ab85a', 1.2)
        + clover + `<circle cx="29" cy="29.6" r="1.4" fill="#fff0b0" stroke="#7a4a10" stroke-width=".7"/>`
        + czGl('M14.4 24Q17 15.6 25 12.4', .38, 1.1) + czGlint(41.6, 16.4, 4, 1.2);
    }},
  owl:{name:'Night Owl', lvl:21, c:['#28346a', '#050818'],
    bg:u => czDots(67, 22, '#e8ecff', .25, .9, .9, [4, 4, 60, 34]) + `<path d="M40 8Q48 6 54 10Q48 12 40 8Z" fill="#8a9ad8" opacity=".2"/>`
      + `<path d="M-2 47Q10 44 18 48L14 42M66 46Q56 43 48 47L52 41" stroke="#0a0c1a" stroke-width="2" fill="none" opacity=".8"/>`,
    art:u => {
      const body = czCR([[32, 13], [42, 15], [47.6, 26], [47.4, 39], [43, 49], [32, 53.4], [21, 49], [16.6, 39], [16.4, 26], [22, 15]]);
      const tuft = 'M22.6 17.4L16 6.4L28 13.6Z';
      const eye = x => `<circle cx="${x}" cy="29" r="6.2" fill="url(#${u}ey)" stroke="${CZ_O}" stroke-width="1.5"/><circle cx="${x}" cy="29.4" r="3.1" fill="#1a0e04"/><circle cx="${x - 1.6}" cy="27.4" r="1.2" fill="#fff" opacity=".9"/>`;
      const chev = [[27, 40], [32, 42], [37, 40], [29.4, 45.4], [34.6, 45.4]].map(([x, y]) => `M${x - 1.8} ${y - 1}L${x} ${y + .8}L${x + 1.8} ${y - 1}`).join('');
      return `<defs>${czLG(u + 'fe', '#a8845a', '#5a3e26', .3, 1)}${czLG(u + 'ch', '#f0dcb4', '#bca07a', 0, 1)}${czLG(u + 'wg', '#7a5a3a', '#3a2614', 1, 1)}${czRG(u + 'ey', '#fff0a0', '#ffa020', .4, .4, .7)}${czLG(u + 'br', '#6a4a30', '#2a1a10', 0, 1)}</defs>`
        + czP(tuft, '#7a5a3a', 1.5) + `<g transform="translate(64 0) scale(-1 1)">${czP(tuft, '#5a3e26', 1.5)}</g>`
        + czSh(u, 1, body, `url(#${u}fe)`, 'M34 0H64V64H34Z', '#3e2a18', 1.9, .45)
        + czSh(u, 2, 'M32 34C38 34 41.6 38.6 41.4 44C41 49 37 52 32 52C27 52 23 49 22.6 44C22.4 38.6 26 34 32 34Z', `url(#${u}ch)`, 'M33 30H50V56H33Z', '#a08460', 1.3, .5)
        + czL(chev, '#7a5a3a', 1, .9)
        + czP('M17 30C14.4 36 15 44 20 50C22 44 22.6 38 21.6 31Z', `url(#${u}wg)`, 1.4) + czP('M47 30C49.6 36 49 44 44 50C42 44 41.4 38 42.4 31Z', `url(#${u}wg)`, 1.4)
        + czP('M32 20.6C29 18.6 24 18.6 21 21.4C18.4 24.2 18.4 33 22 35.6C25 37.6 29.4 36.4 32 33.8C34.6 36.4 39 37.6 42 35.6C45.6 33 45.6 24.2 43 21.4C40 18.6 35 18.6 32 20.6Z', '#d8bc90', 1.4)
        + `<g class="czi-blink" style="animation-duration:7.4s">${eye(25.6)}${eye(38.4)}</g>`
        + czP('M30.4 32.4H33.6L32 37Z', '#e8a83a', 1.1)
        + czL('M-2 55.4Q20 51 40 54.6T66 52.6', CZ_O, 6.4) + czL('M-2 55.4Q20 51 40 54.6T66 52.6', `url(#${u}br)`, 3.6)
        + czL('M26 52.6V56.6M29 53V57M35 53V57M38 52.6V56.6', CZ_O, 2) + czL('M26 52.6V56.6M29 53V57M35 53V57M38 52.6V56.6', '#e8a83a', .9)
        + czGl('M19.6 22Q21.4 17 26 15.4', .3);
    }},
  scarab:{name:'Jade Scarab', lvl:23, c:['#7a4a16', '#180c02'],
    bg:u => `<defs>${czRG(u + 'sn', '#ffd88a', '#ffb43a', .5, .5, .5, .45, 0)}</defs><circle cx="32" cy="30" r="25" fill="url(#${u}sn)"/>` + czRays(32, 30, 12, '#ffe8b0', .07, 40, 8)
      + `<path d="M-2 52Q14 46 30 51Q46 56 66 49V66H-2Z" fill="#2a1604" opacity=".75"/>`,
    art:u => {
      const leg = d => czL(d, CZ_O, 3.6) + czL(d, '#2a3a32', 1.6);
      const legs = ['M22 22L13 15.4L10 17.6', 'M20 34L9.4 32L6.6 37.6', 'M22 45L13.4 51L11.6 57'].map(d => leg(d) + `<g transform="translate(64 0) scale(-1 1)">${leg(d)}</g>`).join('');
      const ely = 'M32 27.4V54.4C24 54.4 18.4 46.6 18.4 37.6C18.4 31.4 22.6 27.4 32 27.4Z';
      return `<defs>${czLG(u + 'jd', '#9affc8', '#0e6a58', .3, 1)}${czLG(u + 'jd2', '#6ae8b4', '#0a5a4a', .7, 1)}${czLG(u + 'ir', '#c89aff', '#5ad0ff', 0, 1)}</defs>`
        + czShadow(32, 57.6, 14, 2.2, .45) + legs
        + czL('M29 11.6Q26 6 22 5.4M35 11.6Q38 6 42 5.4', CZ_O, 2.6) + czL('M29 11.6Q26 6 22 5.4M35 11.6Q38 6 42 5.4', '#2a3a32', 1)
        + czSh(u, 1, 'M25.6 16.4L26.6 11.6L29 13.2L32 9.8L35 13.2L37.4 11.6L38.4 16.4Z', `url(#${u}jd2)`, '', '', 1.4)
        + czSh(u, 2, 'M19.6 24C19.6 17.6 25 15.6 32 15.6C39 15.6 44.4 17.6 44.4 24C44.4 26.6 41.6 27.6 32 27.6C22.4 27.6 19.6 26.6 19.6 24Z', `url(#${u}jd)`, 'M34 10H50V30H34Z', '#0a4a3e', 1.6, .5)
        + czSh(u, 3, ely, `url(#${u}jd)`, 'M0 44Q20 50 32 40V64H0Z', '#0a4a3e', 1.7, .45)
        + `<g transform="translate(64 0) scale(-1 1)">` + czSh(u, 4, ely, `url(#${u}jd2)`, 'M0 30H64V64H0Z', '#0a4a3e', 1.7, .5) + `</g>`
        + `<path d="M21 38Q22 46 28 51.4M43 38Q42 46 36 51.4" stroke="url(#${u}ir)" stroke-width="1.4" fill="none" opacity=".55"/>`
        + czL('M32 27.6V54.4', CZ_O, 1.4) + czL('M25 32V44M39 32V44', '#0a4a3e', .8, .7)
        + czC(27.6, 21.4, 1.2, '#e8fff4', .6) + czC(36.4, 21.4, 1.2, '#e8fff4', .6)
        + czGl('M22.6 33Q23.4 29.4 27 28.4', .35) + czGl('M23 21Q24.6 17.6 28.6 17', .3);
    }}
});
const cosmIconSvg = (id, size = 64) => { const I = COSM_ICONS[id] || COSM_ICONS.abyss_eye, u = czU();
  return `<svg class="cz-ico" viewBox="0 0 64 64" width="${size}" height="${size}" style="overflow:visible">${czDisk(u, I.c[0], I.c[1], I.bg ? I.bg(u) : '', I.art(u))}</svg>`; };

/* 22.12.: Fruehe Titel (Level 2-25, schlichter als die spaeten in cosm.js COSM_TITLES). Nur Daten, einhaengen macht cosm.js (id 't' + lvl). */
const COSM_EARLY_TITLES = [
  {lvl:3, name:'Wanderer', desc:'Took the first steps into the dark.'},
  {lvl:5, name:'Firekeeper', desc:'Keeps the campfire burning through the night.'},
  {lvl:7, name:'Pathfinder', desc:'Finds a way where there is none.'},
  {lvl:11, name:'Delver', desc:'Goes a little deeper with every run.'},
  {lvl:13, name:'Shieldmate', desc:'Never leaves a friend behind.'},
  {lvl:16, name:'Relic Hunter', desc:'Picks up what the deep leaves behind.'},
  {lvl:19, name:'Nightwatch', desc:'Stands guard while the others sleep.'},
  {lvl:22, name:'Battle-Scarred', desc:'Every scar is a lesson.'},
  {lvl:24, name:'Beastslayer', desc:'Has felled what lurks below.'}
];

/* ---------- Rahmen (Bronze 30, Silber 40, Gold 50, Prismatic 60, + Sterne ab 70) ---------- */
const COSM_FRAMES = {
  none:{name:'No frame', lvl:0},
  /* 22.12.: fruehe Rahmen (schmaler Ring, ruhig, ohne Lichtlauf) */
  iron:{name:'Ironbound', tier:'Iron', lvl:10, early:1, g:['#dfe4ea', '#7e8794', '#2c313a'], hi:'#eef2f6', lo:'#1c2026', acc:'#aab4c0'},
  copper:{name:'Verdigris', tier:'Copper', lvl:20, early:1, g:['#ffcaa0', '#c2683a', '#5a2410'], hi:'#ffdcc4', lo:'#3a1406', acc:'#5ac8a8'},
  bronze:{name:'Ember-Sworn', tier:'Bronze', lvl:30, g:['#ffd09a', '#c0743a', '#5a2a0e'], hi:'#ffe0b8', lo:'#3a1606', acc:'#ff8a2a'},
  silver:{name:'Moon-Sworn', tier:'Silver', lvl:40, g:['#ffffff', '#aeb8cc', '#4a5470'], hi:'#ffffff', lo:'#2a3046', acc:'#9ad0ff'},
  gold:{name:'Abyss-Sworn', tier:'Gold', lvl:50, g:['#fff4b0', '#e8b030', '#7a4a0c'], hi:'#fffadc', lo:'#4a2a04', acc:'#b06aff'},
  prism:{name:'Voidborn', tier:'Prismatic', lvl:60, g:['#ffb8f0', '#8ad8ff', '#a8ffcc'], hi:'#ffffff', lo:'#2a1a4a', acc:'#fff'}
};
const czPrismStops = '<stop offset="0" stop-color="#ff9ae4"/><stop offset=".2" stop-color="#ffd88a"/><stop offset=".4" stop-color="#9affc8"/><stop offset=".6" stop-color="#8ad0ff"/><stop offset=".8" stop-color="#c89aff"/><stop offset="1" stop-color="#ff9ae4"/>';
function czFrameGrad(u, tier){
  const F = COSM_FRAMES[tier];
  if(tier === 'prism') return `<linearGradient id="${u}rg" x1="0" y1="0" x2="1" y2="1">${czPrismStops}</linearGradient><linearGradient id="${u}rg2" x1="1" y1="0" x2="0" y2="1">${czPrismStops}</linearGradient>`;
  return `<linearGradient id="${u}rg" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${F.g[0]}"/><stop offset=".45" stop-color="${F.g[1]}"/><stop offset="1" stop-color="${F.g[2]}"/></linearGradient>`;
}
/* Verzierungen oben (Mitte x=cx, Unterkante y), je Stufe */
function czTopOrn(tier, cx, y){
  const P = (d, f, w = 1.6) => czP(d, f, w), dx = (x, yy) => `${czF(cx - 50 + x)} ${czF(y - 9 + yy)}`;
  if(tier === 'iron') return P(`M${dx(43.6, -1)}L${dx(56.4, -1)}L${dx(55.4, 6)}L${dx(44.6, 6)}Z`, '#8a93a0', 1.5) + czL(`M${dx(45, 1.2)}L${dx(55, 1.2)}`, '#eef2f6', .7, .4)
    + czC(czF(cx - 3.4), czF(y - 7.2), 1, '#dfe4ea', .6) + czC(czF(cx + 3.4), czF(y - 7.2), 1, '#dfe4ea', .6);
  if(tier === 'copper'){ const lf = 'M0 0C-2.4 -3 -2.4 -7.4 0 -10.4C2.4 -7.4 2.4 -3 0 0Z';
    return [-1, 1].map(sg => `<g transform="translate(${czF(cx + sg * 1.4)} ${czF(y - 3.6)}) rotate(${sg * 38})">${P(lf, sg < 0 ? '#5ac8a8' : '#3aa088', 1.3)}${czL('M0 -1V-8.4', '#1e6a5a', .6, .8)}</g>`).join('') + czC(czF(cx), czF(y - 3.4), 2.2, '#d27a4a', 1.2); }
  if(tier === 'bronze') return P(`M${dx(50, -12)}C${dx(55.6, -5.6)} ${dx(58, -1.6)} ${dx(58, 2)}A8 8 0 0 1 ${dx(42, 2)}C${dx(42, -1.6)} ${dx(44.4, -5.6)} ${dx(50, -12)}Z`, '#ff7a2a', 1.8)
    + P(`M${dx(50, -3)}C${dx(52, -.6)} ${dx(53, 1)} ${dx(53, 2.6)}A3 3 0 0 1 ${dx(47, 2.6)}C${dx(47, 1)} ${dx(48, -.6)} ${dx(50, -3)}Z`, '#ffe08a', 1.1);
  if(tier === 'silver') return P(`M${dx(46, -13)}A10.6 10.6 0 1 0 ${dx(57.6, 2)}A8.4 8.4 0 1 1 ${dx(46, -13)}Z`, '#eef4ff', 1.8) + czC(czF(cx + 7), czF(y - 19), 1.6, '#9ad0ff', 1)
    + czL(`M${dx(44, -4)}Q${dx(45, -9)} ${dx(48.6, -11)}`, '#fff', .8, .5);
  if(tier === 'gold') return P(`M${dx(33, 8.4)}L${dx(30, -5)}L${dx(39.6, 2.4)}L${dx(50, -9)}L${dx(60.4, 2.4)}L${dx(70, -5)}L${dx(67, 8.4)}Q${dx(50, 3)} ${dx(33, 8.4)}Z`, '#f4c440', 2)
    + `<path d="M${dx(50, -9)}L${dx(60.4, 2.4)}L${dx(70, -5)}L${dx(67, 8.4)}Q${dx(58, 5.4)} ${dx(50, 5.4)}Z" fill="#a8700c" opacity=".45"/>`
    + czC(czF(cx), czF(y - 10.6), 2.6, '#b06aff', 1.3) + `<circle class="cz-gem" cx="${czF(cx)}" cy="${czF(y - 10.6)}" r="1.5" fill="#f0e0ff"/>` + czC(czF(cx - 13.4), czF(y - 6.4), 1.6, '#d84a6a', 1) + czC(czF(cx + 13.4), czF(y - 6.4), 1.6, '#d84a6a', 1);
  if(tier === 'prism') return `<circle class="cz-halo" cx="${czF(cx)}" cy="${czF(y - 8)}" r="9" fill="#e8d0ff"/>` + P(czStar(cx, y - 8, 11, 4, 4, -90), '#fff4c8', 1.8)
    + czC(czF(cx), czF(y - 8), 2, '#c89aff', 1) + czGlint(cx, y - 8, 9, 0, 'cz-tip');
  return '';
}
function czStars(n, pts){ return pts.slice(0, n).map(([x, y], i) => czP(czStar(x, y, 6.2, 2.7), '#ffd84a', 1.5) + `<circle cx="${czF(x - 1.2)}" cy="${czF(y - 1.6)}" r=".9" fill="#fff" opacity=".6"/>`
  + czGlint(czF(x + 1.4), czF(y - 2.2), 4.6, czF(i * .9 + .3), 'czf-star')).join(''); }
const CZ_STAR_ANG = [[90], [80, 100], [72, 90, 108], [65, 82, 98, 115], [58, 74, 90, 106, 122]];
/* opts: {inner:'<svg-Inhalt fuer viewBox 0..100>'} (nur rund: Rahmen gibt es nur ums Profilsymbol, Nutzer 22.12.) */
function cosmFrame(tier, stars = 0, size = 120, opts = {}){
  const u = czU(), F = COSM_FRAMES[tier] || COSM_FRAMES.none, n = Math.max(0, Math.min(5, stars | 0));
  const clip = `<clipPath id="${u}cp"><circle cx="50" cy="50" r="34"/></clipPath>`, img = opts.inner ? `<g clip-path="url(#${u}cp)">${opts.inner}</g>` : '';
  const vb = 'viewBox="-12 -14 124 124"', sz = `width="${size}" height="${size}"`;
  if(!F.g) return `<svg class="cz-frame" ${vb} ${sz} style="overflow:visible"><defs>${clip}</defs>${img}<circle cx="50" cy="50" r="34.6" fill="none" stroke="${CZ_O}" stroke-width="3"/><circle cx="50" cy="50" r="36.4" fill="none" stroke="#4a3a5e" stroke-width="2"/></svg>`;
  const E = !!F.early;
  let ring = `<circle cx="50" cy="50" r="39.5" fill="none" stroke="${CZ_O}" stroke-width="${E ? 10.2 : 13}"/>`;
  /* Lichtlauf: kurzer heller Bogen auf dem Ring, dreht per transform um die Mitte (unsichtbarer Vollkreis haelt den Drehpunkt in der Mitte) */
  const sheen = (cls, col, len, o, d = 0) => `<g class="${cls}" style="animation-delay:-${d}s"><circle cx="50" cy="50" r="39.5" fill="none"/>`
    + `<circle cx="50" cy="50" r="39.5" fill="none" stroke="${col}" stroke-width="6.4" stroke-linecap="round" stroke-dasharray="${len} 260" opacity="${o * .45}"/>`
    + `<circle cx="50" cy="50" r="39.5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="${czF(len * .55)} 260" stroke-dashoffset="${czF(-len * .22)}" opacity="${o}"/></g>`;
  if(tier === 'prism') ring += `<g class="cz-spin"><circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${u}rg)" stroke-width="8.6"/></g>`
    + `<g class="cz-spin2"><circle class="cz-flow" cx="50" cy="50" r="39.5" fill="none" stroke="url(#${u}rg2)" stroke-width="8.6"/></g>`
    + sheen('cz-sheen', '#ffffff', 26, .7) + sheen('cz-sheen', '#ffe8ff', 18, .5, 3.1);
  else ring += `<circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#${u}rg)" stroke-width="${E ? 6.2 : 8.6}"/>` + (tier === 'gold' ? sheen('cz-sheen cz-sheen-g', '#fff6c8', 24, .62) : '');
  if(E) ring += `<circle cx="50" cy="50" r="41.9" fill="none" stroke="${F.hi}" stroke-width=".7" opacity=".4"/><circle cx="50" cy="50" r="37.3" fill="none" stroke="${F.lo}" stroke-width="1.1" opacity=".5"/>`
    + `<circle cx="50" cy="50" r="35.6" fill="none" stroke="${CZ_O}" stroke-width="1.4"/><circle cx="50" cy="50" r="43.4" fill="none" stroke="${CZ_O}" stroke-width="1.4"/>` + czGl('M23.6 28A34 34 0 0 1 37.6 18', .22, 1.1);
  else ring += `<circle cx="50" cy="50" r="43" fill="none" stroke="${F.hi}" stroke-width=".9" opacity=".45"/><circle cx="50" cy="50" r="36.4" fill="none" stroke="${F.lo}" stroke-width="1.4" opacity=".55"/>`
    + `<circle cx="50" cy="50" r="35.6" fill="none" stroke="${CZ_O}" stroke-width="1.6"/><circle cx="50" cy="50" r="44.2" fill="none" stroke="${CZ_O}" stroke-width="1.6"/>`
    + czGl('M22.6 27.4A35 35 0 0 1 37.6 16.6', .28, 1.3);
  let orn = '';
  if(tier === 'iron'){
    orn += [0, 90, 180, 270].map(d => { const [x, y] = czPol(50, 50, 39.5, d); return `<g transform="translate(${czF(x)} ${czF(y)}) rotate(${d + 45})">${czP('M-2.4 -2.4H2.4V2.4H-2.4Z', '#b8c0cc', 1.1)}<path d="M-2.4 -2.4H2.4L-2.4 2.4Z" fill="#fff" opacity=".25"/></g>`; }).join('')
      + [45, 135, 225, 315].map(d => { const [x, y] = czPol(50, 50, 39.5, d); return czC(czF(x), czF(y), 1.1, '#4a525e', .6); }).join('')
      + czL('M71 22.6L74.4 19.8M27.4 77.6L24.6 80.4', '#1c2026', .8, .55);
  } else if(tier === 'copper'){
    orn += [[30, 44], [118, 26], [205, 38], [292, 30]].map(([d, l]) => `<circle cx="50" cy="50" r="39.5" fill="none" stroke="#5ac8a8" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="${czF(l * .2)} 260" transform="rotate(${d} 50 50)" opacity=".55"/>`).join('')
      + [60, 120, 240, 300].map(d => { const [x, y] = czPol(50, 50, 39.5, d); return czC(czF(x), czF(y), 1.8, '#ffb486', 1) + `<circle cx="${czF(x - .5)}" cy="${czF(y - .5)}" r=".5" fill="#fff" opacity=".7"/>`; }).join('')
      + czP('M50 85.6L53.4 89.4L50 93.2L46.6 89.4Z', '#d27a4a', 1.4);
  } else if(tier === 'bronze'){
    orn += [45, 135, 225, 315].map(d => { const [x2, y2] = czPol(50, 50, 54, d), [l1, m1] = czPol(50, 50, 44, d - 7), [l2, m2] = czPol(50, 50, 44, d + 7);
      return czP(`M${czF(l1)} ${czF(m1)}L${czF(x2)} ${czF(y2)}L${czF(l2)} ${czF(m2)}Z`, '#c0743a', 1.6) + czL(`M${czF((l1 + l2) / 2)} ${czF((m1 + m2) / 2)}L${czF(x2)} ${czF(y2)}`, '#5a2a0e', .8, .7); }).join('')
      + [0, 90, 180, 270].concat([22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]).map((d, i) => { const [x, y] = czPol(50, 50, 39.5, d); return czC(czF(x), czF(y), i < 4 ? 2.2 : 1, i < 4 ? '#ffd09a' : '#7a3a14', i < 4 ? 1.2 : .6); }).join('');
  } else if(tier === 'silver'){
    orn += [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map(d => { const [x, y] = czPol(50, 50, 39.5, d); return czC(czF(x), czF(y), 1.7, '#eef2f8', 1) + `<circle cx="${czF(x - .5)}" cy="${czF(y - .5)}" r=".5" fill="#fff"/>`; }).join('')
      + [0, 180].map(d => { const [x, y] = czPol(50, 50, 44.6, d), s = d ? -1 : 1; return czP(`M${czF(x)} ${czF(y - 7)}L${czF(x + s * 6)} ${czF(y)}L${czF(x)} ${czF(y + 7)}L${czF(x - s * 1.6)} ${czF(y)}Z`, '#d8e0ec', 1.4) + czL(`M${czF(x)} ${czF(y - 7)}L${czF(x + s * 6)} ${czF(y)}`, '#fff', .7, .6); }).join('');
  } else if(tier === 'gold'){
    orn += [180, 0].map(d => { const sg = d ? 1 : -1; return czP(`M${50 + sg * 42} 46Q${50 + sg * 55} 40 ${50 + sg * 57} 28Q${50 + sg * 52} 42 ${50 + sg * 44} 56Z`, '#e8b030', 1.6)
        + czP(`M${50 + sg * 43} 52Q${50 + sg * 54} 50 ${50 + sg * 58} 40Q${50 + sg * 53} 54 ${50 + sg * 45} 60Z`, '#c8901c', 1.4); }).join('')
      + Array.from({length:24}, (_, i) => { const [x1, y1] = czPol(50, 50, 37.6, i * 15), [x2, y2] = czPol(50, 50, 39.2, i * 15); return `M${czF(x1)} ${czF(y1)}L${czF(x2)} ${czF(y2)}`; }).join('').replace(/^(.*)$/, d => czL(d, '#8a5410', .7, .6))
      + (n ? '' : czP('M50 84L56.6 92L50 100L43.4 92Z', '#b06aff', 1.8) + czGl('M48 89L50 86.6', .35) + `<circle class="cz-gem" cx="50" cy="92" r="2" fill="#f0e0ff"/>`);
  } else if(tier === 'prism'){
    orn += `<circle class="cz-glow" cx="50" cy="50" r="47.4" fill="none" stroke="#c89aff" stroke-width="3" opacity=".3"/>`
      + [180, 0].map(d => { const sg = d ? 1 : -1; return czP(`M${50 + sg * 41} 40Q${50 + sg * 58} 30 ${50 + sg * 60} 12Q${50 + sg * 54} 28 ${50 + sg * 52} 34Q${50 + sg * 59} 32 ${50 + sg * 62} 26Q${50 + sg * 56} 44 ${50 + sg * 43} 54Z`, d ? '#8ad0ff' : '#ff9ae4', 1.6)
        + czL(`M${50 + sg * 45} 44Q${50 + sg * 54} 36 ${50 + sg * 58} 20`, '#fff', .8, .45); }).join('')
      + (n ? '' : czP('M50 84L56.6 92L50 100L43.4 92Z', '#8ad8ff', 1.8) + czGlint(50, 92, 5, 1.6))
      + `<g class="cz-orbit"><circle cx="50" cy="50" r="47.4" fill="none"/>${[[0, '#fff'], [120, '#ffd8f4'], [240, '#d8f4ff']].map(([a, c], i) => { const [x, y] = czPol(50, 50, 47.4, a); return `<circle class="cz-mote" style="animation-delay:-${i * .9}s" cx="${czF(x)}" cy="${czF(y)}" r="1.1" fill="${c}"/>`; }).join('')}</g>`;
  }
  orn += czTopOrn(tier, 50, 10);
  if(n) orn += czStars(n, CZ_STAR_ANG[n - 1].map(d => czPol(50, 50, 49, d)));
  return `<svg class="cz-frame" ${vb} ${sz} style="overflow:visible"><defs>${clip}${czFrameGrad(u, tier)}</defs>${img}${ring}${orn}</svg>`;
}
/* Profilsymbol im runden Rahmen */
function cosmIconInFrame(id, tier, stars = 0, size = 120){
  const I = COSM_ICONS[id] || COSM_ICONS.abyss_eye, u = czU();
  const inner = `<g transform="translate(50 50) scale(1.15) translate(-32 -32)">${czDisk(u, I.c[0], I.c[1], I.bg ? I.bg(u) : '', I.art(u)).replace(/<circle cx="32" cy="32" r="30" fill="none" stroke="[^"]+" stroke-width="2.6"\/>$/, '')}</g>`;
  return cosmFrame(tier, stars, size, {inner});
}

/* ---------- Lagerfeuer-Deko (Koordinaten der Lagerfeuer-Szene 1280x720, Boden ~y 556, Feuer x 640) ---------- */
/* Steht hinten (vor dem Boden, hinter Feuerschein, Tieren, vorderen Tannen, Helden und allen Knoepfen). Vom Feuer abgewandte Seite dunkler, zum Feuer hin warmer Randschein. */
const CZD_O = '#0a0710';
const czdP = (d, f, w = 2.4, x = '') => `<path d="${d}" fill="${f}" stroke="${CZD_O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"${x ? ' ' + x : ''}/>`;
const czdStick = (d, col, w, ow = 2.4) => `<path d="${d}" fill="none" stroke="${CZD_O}" stroke-width="${w + ow * 2}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const czdRim = (d, w = 2, o = .45) => `<path d="${d}" fill="none" stroke="#ffb060" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;   // Feuerschein-Kante
const czdGlow = (u, id, c, o = .6) => czRG(u + id, c, c, .5, .5, .5, o, 0);
/* Pfahl mit Holzmaserung; x = Fuss, top = Spitze (y), lean = Versatz oben */
function czdPole(u, x, top, lean, w = 10){
  const xt = x + lean, side = x < 640 ? 1 : -1;
  return `<path d="M${x - w / 2} 560L${xt - w / 2 + 1} ${top}H${xt + w / 2 - 1}L${x + w / 2} 560Z" fill="url(#${u}wood)" stroke="${CZD_O}" stroke-width="2.4" stroke-linejoin="round"/>`
    + `<path d="M${x - w * .1} 552L${xt - w * .05} ${top + 14}M${x + w * .22} 540L${xt + w * .2} ${top + 40}" stroke="#2a160a" stroke-width="1.2" opacity=".7"/>`
    + czdRim(`M${x + side * (w / 2 - 1.4)} 548L${xt + side * (w / 2 - 2)} ${top + 8}`, 1.6, .4);
}
/* Standard-Lage des Feuers (2 Helden); cosmCampDeco misst die echte Lage (Feuer wandert mit der Heldenzahl, 1/3 Helden: Mitte ~715) */
const CZD_L0 = {fl:555, fr:725, fx:640};
function czdLayout(svg){
  try { const fs = (svg.ownerDocument || document).querySelectorAll('#roomScreen .cpx-scene .cpx-fire'), f = fs[fs.length - 1]; if(!f) return CZD_L0;
    const M = svg.getScreenCTM().inverse(), pt = svg.createSVGPoint(), r = f.getBoundingClientRect(); if(!r.width) return CZD_L0;
    pt.x = r.left; pt.y = r.top; const a = pt.matrixTransform(M); pt.x = r.right; const b = pt.matrixTransform(M);
    return {fl:Math.round(a.x), fr:Math.round(b.x), fx:Math.round((a.x + b.x) / 2)}; } catch(e){ return CZD_L0; }
}
const CAMP_DECO = {
  lanterns:{name:'Hanging Lanterns', lvl:34, desc:'Two poles with a rope of paper lanterns over the camp. They sway in the night wind.', layer:'back',
    svg:(u, L = CZD_L0) => { const A = L.fl - 30, Z = L.fr + 30, F = L.fx;
      const P0 = [A + 4, 410], P1 = [F, 472], P2 = [Z - 4, 410], B = t => [(1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * P1[0] + t * t * P2[0], (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * P1[1] + t * t * P2[1]];
      const cols = [['#ff6a4a', '#b82a1a'], ['#ffb84a', '#c8661a'], ['#ff6a4a', '#b82a1a'], ['#ffb84a', '#c8661a'], ['#ff6a4a', '#b82a1a']];
      const lan = [.17, .34, .5, .66, .83].map((t, i) => { const [x, y] = B(t), c = cols[i], L = 12 + (i % 2) * 4, s = i % 2 ? .9 : 1;
        return `<g class="czd-swing" style="transform-origin:${czF(x)}px ${czF(y)}px;animation-delay:-${(i * 1.3).toFixed(1)}s;animation-duration:${(4.6 + i * .37).toFixed(2)}s">`
          + `<path d="M${czF(x)} ${czF(y)}V${czF(y + L)}" stroke="#2a1a10" stroke-width="1.6"/>`
          + `<circle class="czd-flick" style="animation-delay:-${(i * .7).toFixed(1)}s" cx="${czF(x)}" cy="${czF(y + L + 17 * s)}" r="${czF(34 * s)}" fill="url(#${u}lg)"/>`
          + `<g transform="translate(${czF(x)} ${czF(y + L)}) scale(${s})">`
          + czdP('M-6 0H6L7.4 3.4H-7.4Z', '#3a2414', 1.6)
          + `<path d="M-7.4 3.4C-14 8 -14.6 26 -7.4 31.6H7.4C14.6 26 14 8 7.4 3.4Z" fill="url(#${u}pp${i % 2})" stroke="${CZD_O}" stroke-width="2"/>`
          + `<path d="M-3 3.6C-6.4 10 -6.4 25 -3 31.4M3 3.6C6.4 10 6.4 25 3 31.4M-12 11H12M-12.4 18H12.4M-11.6 25H11.6" stroke="${c[1]}" stroke-width="1" fill="none" opacity=".8"/>`
          + `<ellipse class="czd-flick" style="animation-delay:-${(i * .7).toFixed(1)}s" cx="0" cy="18" rx="6.4" ry="9" fill="#fff4c0" opacity=".6"/>`
          + `<path d="M7.6 6C12 11 12.6 23 8 29.6" stroke="#5a1a0a" stroke-width="3" fill="none" opacity=".35"/>`
          + czdP('M-6.4 31.6H6.4L5 35.4H-5Z', '#3a2414', 1.6) + `<path d="M0 35.4V42" stroke="${c[1]}" stroke-width="2" stroke-linecap="round"/>`
          + czGl('M-8.6 9Q-10.4 16 -8.8 24', .22, 1.2) + `</g></g>`; }).join('');
      return `<defs>${czLG(u + 'wood', '#6a4426', '#3a2212', 1, 0)}${czdGlow(u, 'lg', '#ffb050', .45)}`
        + `<linearGradient id="${u}pp0" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a5a"/><stop offset=".45" stop-color="#e8402a"/><stop offset="1" stop-color="#8a1a10"/></linearGradient>`
        + `<linearGradient id="${u}pp1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd27a"/><stop offset=".45" stop-color="#f09a2a"/><stop offset="1" stop-color="#9a4a10"/></linearGradient></defs>`
        + `<ellipse cx="${A}" cy="560" rx="16" ry="4" fill="#000" opacity=".45"/><ellipse cx="${Z}" cy="560" rx="16" ry="4" fill="#000" opacity=".45"/>`
        + czdPole(u, A, 400, 0) + czdPole(u, Z, 400, 0)
        + czdP(`M${A - 10} 402H${A + 10}V408H${A - 10}Z`, '#4a2e18', 1.8) + czdP(`M${Z - 10} 402H${Z + 10}V408H${Z - 10}Z`, '#4a2e18', 1.8)
        + `<path d="M${A + 4} 407Q${F} 476 ${Z - 4} 407" fill="none" stroke="${CZD_O}" stroke-width="4"/><path d="M${A + 4} 407Q${F} 476 ${Z - 4} 407" fill="none" stroke="#8a6a4a" stroke-width="1.8"/>`
        + lan;
    }},
  totems:{name:'Bone Totems', lvl:42, desc:'Two carved totems crowned with horned skulls. Embers glow in the empty eyes.', layer:'back',
    svg:(u, L = CZD_L0) => { const A = L.fl - 30, Z = L.fr + 30, F = L.fx;
      const totem = (x, flip, k) => { const s = flip ? -1 : 1, rim = flip ? 1 : -1;   // rim: Seite zum Feuer
        const skull = 'M-22 -6C-22 -24 -12 -32 0 -32C12 -32 22 -24 22 -6C22 2 17 7 13 9V18C13 21 9 23 0 23C-9 23 -13 21 -13 18V9C-17 7 -22 2 -22 -6Z';
        const horn = 'M-18 -24C-30 -30 -40 -24 -42 -10C-43 -2 -38 4 -33 2C-36 -8 -32 -16 -22 -16Z';
        return `<g transform="translate(${x} 0)">`
          + `<ellipse cx="0" cy="560" rx="22" ry="5" fill="#000" opacity=".45"/>`
          + `<path d="M-8 560L-6.6 430H6.6L8 560Z" fill="url(#${u}wood)" stroke="${CZD_O}" stroke-width="2.4" stroke-linejoin="round"/>`
          + `<path d="M-2 556L-1.4 430M3 540L3 470" stroke="#2a160a" stroke-width="1.2" opacity=".7"/>` + czdRim(`M${rim * 5.6} 552L${rim * 5} 424`, 1.6, .4)
          /* geschnitztes Gesicht im Pfahl */
          + czdP('M-11 466Q0 461 11 466L13 486Q12 504 0 510Q-12 504 -13 486Z', 'url(#' + u + 'carv)', 2.2)
          + czdP('M-11 478Q-6 474 -2 479Q-6 483 -11 478ZM11 478Q6 474 2 479Q6 483 11 478Z', '#1a0c06', 1.2)
          + `<path d="M-12 474Q-6 470 -1 475M12 474Q6 470 1 475" stroke="${CZD_O}" stroke-width="1.8" fill="none"/>`
          + czdP('M-2 482L0 492L2 482Z', '#5a3418', 1.1)
          + czdP('M-7 496Q0 500 7 496L6 502Q0 505 -6 502Z', '#1a0c06', 1.4) + `<path d="M-4 497V502M0 498V503M4 497V502" stroke="#e8dcc0" stroke-width="1.2"/>`
          + `<path d="M-9 468Q0 464 9 468" stroke="#c8a078" stroke-width="1" fill="none" opacity=".5"/>`
          /* Lederbaender + Federn + Knochen-Anhaenger */
          + czdP('M-10 446H10V452H-10Z', '#6a2a1a', 1.8) + czdP('M-9 524H9V529H-9Z', '#6a2a1a', 1.6)
          + `<g class="czd-sway" style="transform-origin:${-10 * s}px 449px;animation-delay:-${k * 1.7}s">`
          + czdP(`M${-10 * s} 449Q${-14 * s} 462 ${-16 * s} 478`, 'none', 1.4) + czdP(`M${-16 * s} 476C${-22 * s} 482 ${-24 * s} 494 ${-20 * s} 504C${-14 * s} 496 ${-12 * s} 486 ${-16 * s} 476Z`, '#c8302a', 1.6)
          + `<path d="M${-16.6 * s} 480L${-20 * s} 500" stroke="#7a1a14" stroke-width="1"/>`
          + czdP(`M${-10 * s} 449Q${-6 * s} 466 ${-8 * s} 476`, 'none', 1.4) + czdP(`M${-8 * s} 474C${-12 * s} 482 ${-12 * s} 492 ${-8 * s} 500C${-4 * s} 492 ${-4 * s} 482 ${-8 * s} 474Z`, '#2a6ac8', 1.4) + `</g>`
          + `<g class="czd-sway" style="transform-origin:${10 * s}px 449px;animation-delay:-${k * 1.1 + .6}s">`
          + czdP(`M${10 * s} 449L${14 * s} 470`, 'none', 1.2) + czdP(`M${11 * s} 470H${17 * s}V${474}H${11 * s}Z`, '#e8dcc0', 1.2) + czdP(`M${12.6 * s} 474V${484}`, 'none', 2.6) + `<path d="M${12.6 * s} 474V484" stroke="#e8dcc0" stroke-width="1.4"/>` + `</g>`
          /* gehoernter Schaedel */
          + `<g transform="translate(0 424)">`
          + czdP(horn, 'url(#' + u + 'horn)', 2.2) + `<g transform="scale(-1 1)">${czdP(horn, 'url(#' + u + 'horn)', 2.2)}</g>`
          + `<path d="M-26 -22Q-34 -22 -36 -12M26 -22Q34 -22 36 -12" stroke="#5a4a36" stroke-width="1.2" fill="none" opacity=".8"/>`
          + `<path d="${skull}" fill="url(#${u}bone)" stroke="${CZD_O}" stroke-width="2.4"/>`
          + `<path d="M${rim > 0 ? '-22 -6C-22 -20 -14 -30 -4 -31.6C-12 -24 -14 -10 -12 9C-17 7 -22 2 -22 -6Z' : '22 -6C22 -20 14 -30 4 -31.6C12 -24 14 -10 12 9C17 7 22 2 22 -6Z'}" fill="#7a6a52" opacity=".55"/>`
          + `<path d="M-14 -10C-14 -16 -6 -17 -4 -11C-3 -6 -7 -3 -10 -3C-13 -3 -14 -6 -14 -10ZM14 -10C14 -16 6 -17 4 -11C3 -6 7 -3 10 -3C13 -3 14 -6 14 -10Z" fill="#140a08" stroke="${CZD_O}" stroke-width="1.4"/>`
          + `<circle class="czd-flick" style="animation-delay:-${k * .9}s" cx="-9" cy="-9" r="5" fill="url(#${u}eg)"/><circle class="czd-flick" style="animation-delay:-${k * .9 + .4}s" cx="9" cy="-9" r="5" fill="url(#${u}eg)"/>`
          + `<circle cx="-9" cy="-9" r="1.8" fill="#ffb040"/><circle cx="9" cy="-9" r="1.8" fill="#ffb040"/>`
          + `<path d="M-3 4L0 0L3 4L0 8Z" fill="#140a08"/><path d="M-8 14V20M-3 15V21M3 15V21M8 14V20" stroke="${CZD_O}" stroke-width="1.3"/>`
          + `<path d="M-6 -24L-2 -16L-5 -10" stroke="#8a7a60" stroke-width="1" fill="none"/>` + czGl(`M${rim > 0 ? 14 : -14} -24Q${rim > 0 ? 8 : -8} -30 0 -30`, .25, 1.2)
          + czdRim(rim > 0 ? 'M20 -14Q22 -2 16 6' : 'M-20 -14Q-22 -2 -16 6', 1.6, .55) + `</g></g>`; };
      return `<defs>${czLG(u + 'wood', '#6a4426', '#3a2212', 1, 0)}${czLG(u + 'carv', '#8a5a34', '#4a2a14', 1, 1)}${czLG(u + 'bone', '#f4ead4', '#a89a7a', .3, 1)}${czLG(u + 'horn', '#c8b08a', '#5a4630', 0, 1)}${czdGlow(u, 'eg', '#ff9a2a', .9)}</defs>`
        + totem(A, false, 0) + totem(Z, true, 1);
    }},
  ravens:{name:'Raven Perch', lvl:51, desc:'A dead tree behind the fire. Two ravens keep watch, one tilts its head now and then.', layer:'back',
    svg:(u, L = CZD_L0) => { const A = L.fl - 30, Z = L.fr + 30, F = L.fx;
      const tr = (d, w) => czdStick(d, 'url(#' + u + 'bark)', w, 2.2);
      const raven = (x, y, flip, cls) => { const s = flip ? -1 : 1;
        return `<g transform="translate(${x} ${y}) scale(${s * 1.3} 1.3)">`
          + czdP('M-4 0L-10 10L-6 9L-4 14L-1 8Z', '#141220', 1.6)
          + czdP('M-16 -4C-18 -14 -10 -22 0 -22C8 -22 14 -16 13 -8C12 0 4 2 -4 2C-10 2 -15 0 -16 -4Z', 'url(#' + u + 'rv)', 2)
          + `<path d="M-12 -6C-6 -14 4 -16 10 -12" stroke="#3a3a60" stroke-width="1.2" fill="none" opacity=".8"/><path d="M-14 -2Q-4 -8 6 -6" stroke="#0a0812" stroke-width="1" fill="none"/>`
          + czdP('M-16 -4L-30 2L-28 -2L-32 -2L-18 -9Z', '#1a1828', 1.6)
          + `<g class="${cls}" style="transform-origin:6px -18px">`
          + czdP('M2 -20C2 -30 10 -34 16 -31C20 -29 21 -25 20 -22L30 -19L20 -16C18 -13 12 -12 8 -13C4 -14 2 -16 2 -20Z', 'url(#' + u + 'rv)', 2)
          + czdP('M20 -22L30 -19L20 -16Z', '#2a2638', 1.4)
          + `<circle cx="13.6" cy="-24" r="2" fill="#ffd060"/><circle cx="14" cy="-24.2" r=".9" fill="#140a08"/><circle class="czd-blink" style="transform-origin:${13.6}px -24px" cx="13.6" cy="-24" r="2.4" fill="#1a1828"/>`
          + czGl('M6 -27Q9 -31 13 -31', .25, 1) + `</g>`
          + czdRim('M-14 -8Q-12 -18 -2 -21', 1.4, .35) + `</g>`; };
      return `<defs><linearGradient id="${u}bark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a3a36"/><stop offset="1" stop-color="#241a1a"/></linearGradient>${czLG(u + 'rv', '#565684', '#1a1830', .3, 1)}</defs>`
        + `<g transform="translate(${F - 820} 24)"><g transform="translate(-60 0)"><ellipse cx="900" cy="562" rx="40" ry="6" fill="#000" opacity=".45"/>`
        + tr('M880 562C884 530 892 500 888 470C885 448 876 430 878 408', 14)
        + tr('M886 488C900 474 920 470 940 452C952 442 960 428 972 424', 8) + tr('M940 452C946 440 944 430 950 418', 4)
        + tr('M882 446C868 432 850 428 836 414C828 406 826 396 818 390', 7) + tr('M836 414C832 404 836 394 832 384', 3.4)
        + tr('M878 410C882 396 876 384 882 370', 5) + tr('M884 470C870 470 860 476 848 474', 4)
        + tr('M900 562C902 556 910 554 916 560M872 562C868 556 860 556 854 562', 4)
        + `<path d="M889 540L886 500M882 520C880 500 884 480 882 460" stroke="#140c0c" stroke-width="1.4" fill="none" opacity=".7"/>` + czdRim('M874 556C876 530 880 500 879 470', 1.6, .35)
        + `</g>` + raven(878, 450, false, 'czd-tilt') + raven(782, 418, true, 'czd-tilt2') + `</g>`;
    }},
  wisps:{name:'Spirit Wisps', lvl:57, desc:'Three pale wisps drift around the camp and glow softly in the dark.', layer:'back',
    svg:(u, L = CZD_L0) => { const A = L.fl - 30, Z = L.fr + 30, F = L.fx;
      const W = (x, y, c0, c1, k, sc) => `<g class="czd-wisp" style="animation-delay:-${k * 2.3}s;animation-duration:${(7 + k * 1.4).toFixed(1)}s"><g transform="translate(${x} ${y}) scale(${sc})">`
        + `<circle class="czd-flick" style="animation-delay:-${k}s" cx="0" cy="4" r="34" fill="url(#${u}g${k})"/>`
        + `<path d="M0 -22C8 -12 13 -4 13 5C13 14 7 20 0 20C-7 20 -13 14 -13 5C-13 -2 -9 -8 -5 -12C-5 -7 -3 -4 -.4 -3.4C-1.6 -10 -1.2 -16 0 -22Z" fill="url(#${u}f${k})" stroke="${CZD_O}" stroke-width="2" stroke-linejoin="round"/>`
        + `<path d="M6 -12C11 -4 13 2 11 10C9 16 5 19 0 20C6 14 8 4 6 -12Z" fill="${c1}" opacity=".5"/>`
        + `<path d="M0 -2C3.6 2.6 5.4 5.6 5.4 8.8A5.4 5.4 0 0 1 -5.4 8.8C-5.4 5.6 -3.6 2.6 0 -2Z" fill="#fff" opacity=".7"/>`
        + `<ellipse cx="-3.6" cy="6.6" rx="1.3" ry="1.8" fill="#0a1a2a"/><ellipse cx="3.6" cy="6.6" rx="1.3" ry="1.8" fill="#0a1a2a"/>`
        + `<path d="M-6 22Q-2 30 -6 36M4 22Q8 28 6 34" stroke="${c0}" stroke-width="1.6" fill="none" opacity=".45" stroke-linecap="round"/>`
        + czGl('M-9 -2Q-8.4 -8 -5 -11', .3, 1) + `</g></g>`;
      const pal = [['#a8fff0', '#2ab8b0', '#7affd8'], ['#e0c8ff', '#7a4ad8', '#c8a8ff'], ['#c8e4ff', '#3a7ad8', '#9ac8ff']];
      return `<defs>${pal.map((p, k) => czdGlow(u, 'g' + k, p[2], .5) + czLG(u + 'f' + k, '#ffffff', p[2], 0, 1)).join('')}</defs>`
        + W(A, 432, pal[0][0], pal[0][1], 0, 1.15) + W(Z, 426, pal[1][0], pal[1][1], 1, 1.1) + W(F, 418, pal[2][0], pal[2][1], 2, 1);
    }},
  /* 22.12.: fruehe Deko (Level 8/18): niedrig, ruhig, gleiche Platzierung in den Luecken Feuer-Held */
  woodpile:{name:'Woodpile', lvl:8, desc:'A neat stack of split logs and a chopping block with an old axe. The fire will not run out tonight.', layer:'back',
    svg:(u, L = CZD_L0) => { const A = L.fl - 30, Z = L.fr + 30;
      const log = (x, y, r, k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${u}bk)" stroke="${CZD_O}" stroke-width="2.2"/>`
        + `<circle cx="${x + .6}" cy="${y + .4}" r="${czF(r * .72)}" fill="url(#${u}rg)"/><circle cx="${x + .6}" cy="${y + .4}" r="${czF(r * .44)}" fill="none" stroke="#a8743c" stroke-width=".9" opacity=".8"/>`
        + `<circle cx="${x + .6}" cy="${y + .4}" r="${czF(r * .18)}" fill="#8a5a2a"/>` + (k % 2 ? `<path d="M${x + .6} ${y + .4}L${czF(x + r * .7)} ${czF(y - r * .2)}" stroke="#6a3e1a" stroke-width=".9"/>` : '');
      const pile = [[-14, 549, 7.4], [0, 549.6, 7.6], [14, 549, 7.2], [-7, 536.4, 7.2], [7.4, 536.6, 7.4], [0, 524.2, 7]].map(([dx, y, r], k) => log(A + dx, y, r, k)).join('');
      return `<defs>${czLG(u + 'bk', '#6a4426', '#2e1a0c', 1, 0)}${czRG(u + 'rg', '#f0c890', '#c08a50', .4, .4, .7)}${czLG(u + 'st', '#8a5e36', '#3a2210', 1, 0)}${czLG3(u + 'ax', '#e8eef4', '#8a94a4', '#3a4252', 1, 1)}${czLG(u + 'hd', '#a87444', '#5a361a', 1, 0)}</defs>`
        + `<g transform="translate(${A} 558) scale(1.3) translate(${-A} -558)"><ellipse cx="${A}" cy="558" rx="26" ry="4.6" fill="#000" opacity=".45"/>` + pile
        + czdRim(`M${A + 21} 552Q${A + 22} 540 ${A + 14} 529`, 1.6, .45) + `</g>`
        + `<g transform="translate(${Z} 558) scale(1.3) translate(0 -558)"><ellipse cx="0" cy="559" rx="22" ry="4.4" fill="#000" opacity=".45"/>`
        + czdP('M-16 558V532Q0 526 16 532V558Q0 563 -16 558Z', `url(#${u}st)`, 2.4)
        + `<ellipse cx="0" cy="532" rx="16" ry="5" fill="url(#${u}rg)" stroke="${CZD_O}" stroke-width="2.2"/><ellipse cx="0" cy="532" rx="9.6" ry="2.8" fill="none" stroke="#a8743c" stroke-width=".9" opacity=".8"/>`
        + `<path d="M-9 538V556M6 537V557" stroke="#2a160a" stroke-width="1.2" opacity=".7"/>` + czdRim('M-14.6 534V555', 1.6, .4)
        + czdStick('M3 531L14 492', `url(#${u}hd)`, 3.6, 2) + czdP('M-4.6 530L1.6 520Q8 523 11 530L7 534Q2 531 -4.6 530Z', `url(#${u}ax)`, 2)
        + czGl('M-2.6 527.6L1.4 522.4', .3, 1) + czdRim('M12 498L4 528', 1.2, .35) + `</g>`;
    }},
  cairns:{name:'Rune Cairns', lvl:18, desc:'Two stacked stone cairns. A faint rune glows on each top stone and fades again.', layer:'back',
    svg:(u, L = CZD_L0) => { const A = L.fl - 30, Z = L.fr + 30;
      const S = [[0, 548, 19, 8.6], [1.6, 532.6, 15.6, 7.4], [-1.4, 519, 13, 6.6], [.8, 507, 10.4, 5.8], [0, 496.6, 7.4, 5]];
      const cairn = (x, k, rim) => `<g transform="translate(${x} 558) scale(1.18) translate(0 -558)"><ellipse cx="0" cy="558" rx="24" ry="4.6" fill="#000" opacity=".45"/>`
        + S.map(([dx, y, rx, ry], i) => `<ellipse cx="${dx}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${u}sn${i % 2})" stroke="${CZD_O}" stroke-width="2.2"/>`
          + `<path d="M${czF(dx - rx * .8)} ${czF(y + ry * .45)}Q${dx} ${czF(y + ry * 1.05)} ${czF(dx + rx * .8)} ${czF(y + ry * .45)}" stroke="#14161e" stroke-width="2" fill="none" opacity=".55"/>`
          + czdRim(`M${czF(dx + rim * rx * .55)} ${czF(y - ry * .62)}Q${czF(dx + rim * rx * .98)} ${czF(y - ry * .1)} ${czF(dx + rim * rx * .7)} ${czF(y + ry * .5)}`, 1.4, .4)).join('')
        + `<path d="M-14 549Q-10 544 -5 546M9 534Q13 530 15 533M-10 520Q-7 517 -4 519" stroke="#5a8a4a" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".85"/>`
        + `<circle class="czd-rune" style="animation-delay:-${k * 2.2}s" cx="0" cy="496" r="16" fill="url(#${u}rg)"/>`
        + `<path d="M-2.4 492.6V499.4M-2.4 494.4L2.6 492.4M-2.4 496.6L2.6 498.8" stroke="#1a1e2a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
        + `<path class="czd-rune" style="animation-delay:-${k * 2.2}s" d="M-2.4 492.6V499.4M-2.4 494.4L2.6 492.4M-2.4 496.6L2.6 498.8" stroke="#b8e4ff" stroke-width="1.1" fill="none" stroke-linecap="round"/>`
        + czGl(`M${-5.4 * rim} 493Q${-3 * rim} 491.6 0 491.6`, .22, 1) + `</g>`;
      return `<defs>${czLG(u + 'sn0', '#9aa0b2', '#3e4252', .3, 1)}${czLG(u + 'sn1', '#8a8e9e', '#34384a', .7, 1)}${czdGlow(u, 'rg', '#8ac8ff', .55)}</defs>`
        + cairn(A, 0, 1) + cairn(Z, 1, -1);
    }},
  standard:{name:'Company Standard', lvl:37, desc:'A tall war banner planted beside the fire. The cloth stirs in the night wind.', layer:'back',
    svg:(u, L = CZD_L0) => { const A = L.fl - 30, Z = L.fr + 30, F = L.fx;
      const cloth = 'M0 0H64V92L52 82L42 100L32 86L22 100L12 82L0 92Z';
      return `<defs>${czLG(u + 'wood', '#6a4426', '#3a2212', 1, 0)}<linearGradient id="${u}cl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a0e1a"/><stop offset=".55" stop-color="#9a1e2a"/><stop offset="1" stop-color="#c83a3a"/></linearGradient>${czLG3(u + 'au', '#fff0a8', '#d8a030', '#7a4a10', 0, 1)}</defs>`
        + `<g transform="translate(${A - 530} 0)">`
        + `<ellipse cx="530" cy="560" rx="20" ry="4.5" fill="#000" opacity=".45"/>`
        + czdPole(u, 530, 420, 0, 9)
        + czdP('M524 556L530 540L536 556Z', '#4a2e18', 1.6) + `<g transform="translate(0 72)">`
        + czdP('M530 318L538 340L534 344H526L522 340Z', 'url(#' + u + 'au)', 2) + czdP('M524 344H536V350H524Z', '#8a5a1a', 1.6)
        + czdStick('M496 358H600', '#5a3a20', 5, 2) + czdP('M490 354H498V362H490ZM598 354H606V362H598Z', 'url(#' + u + 'au)', 1.4)
        + `<g class="czd-flag" style="transform-origin:548px 360px"><g transform="translate(516 360)">`
        + `<path d="${cloth}" fill="url(#${u}cl)" stroke="${CZD_O}" stroke-width="2.4" stroke-linejoin="round"/>`
        + `<path d="M3 4H61V88L52 79L42 95L32 82L22 95L12 79L3 88Z" fill="none" stroke="#e8b040" stroke-width="1.6" opacity=".85"/>`
        + `<path d="M16 0V92M40 0V96" stroke="#3a0810" stroke-width="2" opacity=".35"/><path d="M28 0V90M52 0V84" stroke="#ff8a7a" stroke-width="1.4" opacity=".18"/>`
        + `<g transform="translate(32 42)">${czdP(czStar(0, 0, 17, 6.4, 5, -90), 'url(#' + u + 'au)', 1.8)}<circle cx="0" cy="0" r="6" fill="#3a0a40" stroke="${CZD_O}" stroke-width="1.6"/><circle cx="0" cy="0" r="2.6" fill="#c88aff"/><circle cx="-1" cy="-1.2" r=".9" fill="#fff" opacity=".7"/></g>`
        + czdRim('M62 6V86', 2, .5) + `</g></g>`
        + `<path d="M500 362Q498 380 502 396M596 362Q598 376 594 392" stroke="#e8b040" stroke-width="1.6" fill="none"/><circle cx="502" cy="398" r="3" fill="#e8b040" stroke="${CZD_O}" stroke-width="1.2"/><circle cx="594" cy="394" r="3" fill="#e8b040" stroke="${CZD_O}" stroke-width="1.2"/></g></g>`;
    }}
};
/* Erst aufrufen, wenn .cpx-scene (Feuer, Helden) steht: Deko richtet sich nach dem Feuer (Pfaehle/Totems/Irrlichter in den Luecken Feuer-Held, Baum hinter dem Feuer).
   In die Lagerfeuer-SVG einhaengen (vor .cpx-gl = hinter Feuerschein, Tieren, vorderen Tannen; Helden/Knoepfe liegen ohnehin darueber). id leer = entfernen. */
function cosmCampDeco(svg, id){
  if(!svg) return null; svg.querySelectorAll('g.czd-layer').forEach(g => g.remove());
  const D = CAMP_DECO[id]; if(!D) return null;
  const anchor = svg.querySelector('.cpx-gl'); const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const L = czdLayout(svg); g.setAttribute('class', 'czd-layer czd-' + id); g.dataset.fx = L.fx; g.innerHTML = D.svg(czU(), L);
  if(anchor) anchor.before(g); else svg.appendChild(g);
  czdRelayout(svg, g, id, 0);
  return g;
}
/* Szene wird oft vor Feuer/Helden aufgebaut: kurz nachmessen und die Deko neu setzen, sobald das Feuer steht bzw. sich verschoben hat */
function czdRelayout(svg, g, id, n){
  setTimeout(() => { try { if(!g.isConnected) return; const L = czdLayout(svg);
    if(String(L.fx) !== g.dataset.fx){ g.dataset.fx = L.fx; g.innerHTML = CAMP_DECO[id].svg(czU(), L); }
    if(n < 12) czdRelayout(svg, g, id, n + 1); } catch(e){} }, n < 4 ? 60 : 400);
}
/* Vorschau-Bild einer Deko (Ausschnitt der Szene, z. B. fuer das Kosmetik-Fenster) */
function cosmCampDecoPreview(id, w = 320){
  const D = CAMP_DECO[id]; if(!D) return '';
  return `<svg class="czd-prev" viewBox="380 300 520 300" width="${w}" height="${Math.round(w * 300 / 520)}"><defs>${czLG('czdpvS', '#120f26', '#2a1e36')}${czRG('czdpvG', '#ffb35a', '#ff7a2a', .5, .9, .6, .5, 0)}</defs>`
    + `<rect x="380" y="300" width="520" height="300" fill="url(#czdpvS)"/><path d="M380 470L460 420L560 452L660 404L760 446L900 420V600H380Z" fill="#1c1a32"/>`
    + `<path d="M380 560Q640 546 900 560V600H380Z" fill="#1a1620"/><g class="czd-layer czd-${id}">${D.svg(czU())}</g><ellipse cx="640" cy="590" rx="260" ry="90" fill="url(#czdpvG)"/>`
    + `<path d="M612 590L668 578M616 578L664 592" stroke="#6b4426" stroke-width="7" stroke-linecap="round"/><path d="M640 540C652 556 660 566 656 580C654 588 646 590 640 590C632 590 626 588 624 580C620 566 630 556 640 540Z" fill="#ff8a2a"/></svg>`;
}
(() => { if(typeof document === 'undefined' || document.getElementById('cosmArtCss')) return; const st = document.createElement('style'); st.id = 'cosmArtCss'; st.textContent = `
.cz-frame .cz-spin{transform-box:fill-box;transform-origin:center;animation:czSpin 14s linear infinite}
.cz-frame .cz-glow{animation:czGlow 3.4s ease-in-out infinite}
/* 22.12.: Rang-Animationen (nur transform/opacity). Gold 50: Lichtlauf + Juwel; Prismatic 60: Farbfluss, zwei Lichtlaeufe, funkelnde Spitze, Funken; Sterne ab 70 funkeln kurz */
.cz-frame :is(.cz-spin,.cz-spin2,.cz-sheen,.cz-orbit,.cz-tip,.czi-glint,.czf-star,.cz-halo,.cz-gem,.cz-mote){transform-box:fill-box;transform-origin:center}
.cz-frame .cz-spin{animation-duration:22s}
.cz-frame .cz-spin2{animation:czSpinR 31s linear infinite}
.cz-frame .cz-flow{animation:czFlow 9s ease-in-out infinite}
.cz-frame .cz-sheen{opacity:0;animation:czSheen 6.2s cubic-bezier(.45,.05,.55,.95) infinite}
.cz-frame .cz-sheen-g{animation-duration:8.4s}
.cz-frame .cz-orbit{animation:czSpin 40s linear infinite}
.cz-frame .cz-mote{animation:czTwk 2.7s ease-in-out infinite}
.cz-frame .cz-gem{animation:czGem 3.6s ease-in-out infinite}
.cz-frame .cz-halo{animation:czHalo 3.4s ease-in-out infinite}
.cz-frame .cz-tip{animation:czGlint 3.4s ease-in-out infinite}
.cz-frame .czf-star{animation:czGlint 4.6s ease-in-out infinite}
:is(.cz-frame,.cz-ico) .czi-glint{transform-box:fill-box;transform-origin:center;animation:czGlint 5.2s ease-in-out infinite}
:is(.cz-frame,.cz-ico) :is(.czi-glow,.czi-pulse,.czi-blink,.czi-look,.czi-coil,.czi-bub,.czi-sand,.czi-bob,.czi-spin,.czi-core,.czi-twk){transform-box:fill-box;transform-origin:center}
:is(.cz-frame,.cz-ico) .czi-glow{animation:cziGlow 3.6s ease-in-out infinite}
:is(.cz-frame,.cz-ico) .czi-pulse{animation:cziGlow 3.6s ease-in-out infinite}
:is(.cz-frame,.cz-ico) .czi-blink{animation:cziBlink 6.4s ease-in-out infinite}
:is(.cz-frame,.cz-ico) .czi-look{animation:cziLook 6.4s ease-in-out infinite}
:is(.cz-frame,.cz-ico) .czi-coil{transform-origin:50% 92%;animation:cziCoil 5.6s ease-in-out infinite alternate}
:is(.cz-frame,.cz-ico) .czi-bub{animation:cziBub 4.4s linear infinite}
:is(.cz-frame,.cz-ico) .czi-sand{animation:cziSand 1.35s linear infinite}
:is(.cz-frame,.cz-ico) .czi-bob{animation:cziBob 4.8s ease-in-out infinite}
:is(.cz-frame,.cz-ico) .czi-spin{animation:czSpin 30s linear infinite}
:is(.cz-frame,.cz-ico) .czi-core{animation:cziCore 3.2s ease-in-out infinite}
:is(.cz-frame,.cz-ico) .czi-twk{animation:czTwk 3.4s ease-in-out infinite}
@keyframes czSpinR{to{transform:rotate(-360deg)}}
@keyframes czFlow{0%,100%{opacity:0}50%{opacity:.7}}
@keyframes czSheen{0%{transform:rotate(-70deg);opacity:0}10%{opacity:1}52%{opacity:1}62%{transform:rotate(250deg);opacity:0}100%{transform:rotate(250deg);opacity:0}}
@keyframes czTwk{0%,100%{opacity:.25;transform:scale(.6)}50%{opacity:1;transform:scale(1.15)}}
@keyframes czGem{0%,100%{opacity:.15}50%{opacity:.75}}
@keyframes czHalo{0%,100%{opacity:.08;transform:scale(.8)}50%{opacity:.32;transform:scale(1.15)}}
@keyframes czGlint{0%,62%,100%{opacity:0;transform:scale(0) rotate(0deg)}74%{opacity:.95;transform:scale(1) rotate(25deg)}86%{opacity:0;transform:scale(.2) rotate(45deg)}}
@keyframes cziGlow{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes cziBlink{0%,88%,100%{transform:scaleY(1)}91.5%{transform:scaleY(.08)}95%{transform:scaleY(1)}}
@keyframes cziLook{0%,12%{transform:translateX(0)}20%,38%{transform:translateX(-2.6px)}46%,64%{transform:translateX(2.4px)}72%,100%{transform:translateX(0)}}
@keyframes cziCoil{from{transform:rotate(-2.4deg)}to{transform:rotate(2.4deg)}}
@keyframes cziBub{0%{transform:translateY(5px);opacity:0}20%{opacity:.9}80%{opacity:.7}100%{transform:translateY(-9px);opacity:0}}
@keyframes cziSand{0%{transform:translateY(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(9.6px);opacity:0}}
@keyframes cziBob{0%,100%{transform:translate(0,0)}50%{transform:translate(.6px,-1.6px)}}
@keyframes cziCore{0%,100%{transform:scale(.92)}50%{transform:scale(1.1)}}
.czd-layer .czd-swing{transform-box:view-box;animation:czdSwing 5s ease-in-out infinite alternate}
.czd-layer .czd-sway{transform-box:view-box;animation:czdSwing 3.6s ease-in-out infinite alternate}
.czd-layer .czd-flick{animation:czdFlick 2.6s linear infinite}
.czd-layer .czd-rune{animation:czdRune 6.4s ease-in-out infinite}
.czd-layer .czd-wisp{animation:czdWisp 7s ease-in-out infinite}
.czd-layer .czd-flag{transform-box:view-box;animation:czdFlag 4.2s ease-in-out infinite alternate}
.czd-layer .czd-tilt{transform-box:view-box;animation:czdTilt 9s ease-in-out infinite}
.czd-layer .czd-tilt2{transform-box:view-box;animation:czdTilt 13s ease-in-out infinite;animation-delay:-5s}
.czd-layer .czd-blink{transform-box:view-box;transform:scaleY(0);animation:czdBlink 6s linear infinite}
@keyframes czSpin{to{transform:rotate(360deg)}}
@keyframes czGlow{0%,100%{opacity:.18}50%{opacity:.45}}
@keyframes czdSwing{from{transform:rotate(-3.5deg)}to{transform:rotate(3.5deg)}}
@keyframes czdRune{0%,100%{opacity:.15}45%,60%{opacity:.95}}
@keyframes czdFlick{0%,100%{opacity:.75}12%{opacity:.95}20%{opacity:.6}38%{opacity:.9}55%{opacity:.7}70%{opacity:1}85%{opacity:.65}}
@keyframes czdWisp{0%,100%{transform:translate(0,0)}25%{transform:translate(5px,-6px)}50%{transform:translate(0,-9px)}75%{transform:translate(-5px,-4px)}}
@keyframes czdFlag{from{transform:skewY(-1.4deg) scaleX(.985)}to{transform:skewY(1.4deg) scaleX(1)}}
@keyframes czdTilt{0%,40%,100%{transform:rotate(0)}46%,62%{transform:rotate(-14deg)}68%{transform:rotate(0)}}
@keyframes czdBlink{0%,92%,100%{transform:scaleY(0)}95%{transform:scaleY(1)}}
@media (prefers-reduced-motion:reduce){.czd-layer *,.cz-frame *,.cz-ico *{animation:none!important}}
`; document.head.appendChild(st); })();
