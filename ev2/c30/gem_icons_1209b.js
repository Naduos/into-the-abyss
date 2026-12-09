/* ===== 09.12. Grafik Teil 2: Symbole der fuenf neuen Gems (alle Klassen) =====
   overturegem (Overture, Fanfare mit Banner), echogem (Echo, Skill-Karte mit verblassender Kopie + Rueckkehr-Pfeil),
   bulwarkgem (Bulwark, Mauer mit Zinnen + Block-Schild), wardinggem (Warding, Schutzblase mit Algiz-Rune),
   secondwindgem (Second Wind, Herz im Windwirbel), stoneskingem (Stoneskin, Felsplatten-Ruestung).
   Bauart wie gem_icons_1209.js: Grundform von gemSVG (Fuellung = GEM_TYPES[k].color, Rand = Stufenfarbe, Prismatic-Fassung aus prismatic.js)
   plus Motiv auf dem Stein (ab 20 px). Bildeffekte im Kartenbild: GEMART.M in gemart.js.
   Statussymbole (22 px, viewBox 40): SVG.wardIcon (Ward-Buff), SVG.bulwarkIcon (vorgemerkter Block-Prozentwert), SVG.stoneskinIcon (Prozent weniger Schaden),
     SVG.pdOvertureIcon, pdEchoIcon, pdBulwarkIcon, pdWardingIcon, pdSecondWindIcon, pdStoneskinIcon (gesperrte Prismatic-Deckeffekte).
   Nutzung: GEM_TYPES[k].color = GEM_COL_1209B[k]; STATUS['pd' + k].icon = GEM_PDICON_1209B[k]; Ward icon:'wardIcon', Bulwark icon:'bulwarkIcon'. */
const GEM_COL_1209B = {overturegem:'#f0a028', echogem:'#38bcc8', bulwarkgem:'#7c8ca8', wardinggem:'#b46ae8', secondwindgem:'#ff7a8c', stoneskingem:'#a8885e'};
const GEM_PDICON_1209B = {overturegem:'pdOvertureIcon', echogem:'pdEchoIcon', bulwarkgem:'pdBulwarkIcon', wardinggem:'pdWardingIcon', secondwindgem:'pdSecondWindIcon', stoneskingem:'pdStoneskinIcon',
  encoregem:'pdEncoreIcon', critgem:'pdExecutionIcon', spiritgem:'pdSpiritIcon', halogem:'pdHaloIcon', lootgem:'pdPlunderIcon'};   // auch aeltere Gems, die bisher das allgemeine pdIcon hatten
const GIB_O = '#160a1c';
const GIB_G = (x, y, b) => `<g transform="translate(${x} ${y}) scale(.8)" stroke="${GIB_O}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">${b}</g>`;
const GEM_MOTIF_1209B = {
  overturegem: GIB_G(20, 17, `<path d="M-7 1.4H1.4V6.6L-2.8 5L-7 6.6Z" fill="#e8283c"/>`
    + `<path d="M-10.2-1.9H-8.6V1.9H-10.2Z" fill="#c8901a"/><path d="M-8.6-1.2H2.4V1.2H-8.6Z" fill="#ffd24a"/>`
    + `<path d="M2-1.2L8.6-6.4Q10.2 0 8.6 6.4L2 1.2Z" fill="#ffe27a"/><ellipse cx="8.8" cy="0" rx="1.2" ry="5.6" fill="#c8901a"/>`
    + `<path d="M-5.6-4.2H-4.2V-1.2H-5.6ZM-2.6-4.2H-1.2V-1.2H-2.6Z" fill="#ffd24a" stroke-width=".8"/>`
    + `<path d="M3.6-1.9L6.2-3.8" stroke="#fff" stroke-width=".7" opacity=".45"/>`),
  echogem: GIB_G(20, 17.4, `<rect x="-8.6" y="-8.4" width="8.6" height="11.6" rx="1.4" fill="#e8dcff" fill-opacity=".7" stroke-dasharray="2 1.4"/>`
    + `<rect x="-2.6" y="-3.6" width="8.6" height="11.6" rx="1.4" fill="#a45ae8"/>`
    + `<path d="M1.4 -.2L2.4 1.6L4.2 2.2L2.4 2.8L1.4 4.6L.4 2.8L-1.4 2.2L.4 1.6Z" fill="#f0e4ff" stroke="none"/>`
    + `<path d="M7.6-1.4Q9.6-9.4 1.8-9.6" fill="none" stroke="${GIB_O}" stroke-width="3.2"/><path d="M7.6-1.4Q9.6-9.4 1.8-9.6" fill="none" stroke="#7af0ff" stroke-width="1.6"/>`
    + `<path d="M3.4-12.2L-.2-9.6L3.4-7Z" fill="#7af0ff" stroke-width=".9"/>`),
  bulwarkgem: GIB_G(20, 17, `<path d="M-9.4 8.4V-6.4H-5.8V-3H-1.8V-6.4H1.8V-3H5.8V-6.4H9.4V8.4Z" fill="#d6dae6"/>`
    + `<path d="M-9.4 1.2H9.4M-9.4 5H9.4M-5 -3V1.2M4 -3V1.2M-7 1.2V5M7 1.2V5M-2 5V8.4M2 5V8.4" fill="none" stroke="#7a8296" stroke-width=".7"/>`
    + `<path d="M0-.6L4 .8V3.6Q4 7 0 8.8Q-4 7 -4 3.6V.8Z" fill="#4a90e2"/><path d="M-2.4 1.6V3.8" stroke="#fff" stroke-width=".7" opacity=".45"/>`),
  wardinggem: GIB_G(20, 17.4, `<circle r="8.2" fill="#f2e8ff" fill-opacity=".35" stroke="${GIB_O}" stroke-width="3"/><circle r="8.2" fill="none" stroke="#e8d8ff" stroke-width="1.4"/>`
    + `<path d="M0-5.4V6M0-.6L-4-5M0-.6L4-5" fill="none" stroke="${GIB_O}" stroke-width="3.4"/><path d="M0-5.4V6M0-.6L-4-5M0-.6L4-5" fill="none" stroke="#fff4c8" stroke-width="1.6"/>`
    + `<g stroke="none" fill="#fff4c8"><circle cx="0" cy="-8.2" r=".9"/><circle cx="8.2" cy="0" r=".9"/><circle cx="0" cy="8.2" r=".9"/><circle cx="-8.2" cy="0" r=".9"/></g>`),
  secondwindgem: GIB_G(20, 17.4, `<path d="M-8.2 3.6Q-9.4-7.4 .6-8Q8.6-8 8.8-1.2" fill="none" stroke="${GIB_O}" stroke-width="3.2"/><path d="M-8.2 3.6Q-9.4-7.4 .6-8Q8.6-8 8.8-1.2" fill="none" stroke="#c8fff0" stroke-width="1.6"/>`
    + `<path d="M8.4 3.2Q7.6 8.8 0 9" fill="none" stroke="${GIB_O}" stroke-width="2.8"/><path d="M8.4 3.2Q7.6 8.8 0 9" fill="none" stroke="#c8fff0" stroke-width="1.2"/>`
    + `<path d="M0 5.4C-5.4 1.6-5.6-2.4-3.2-3.4Q-1.4-4 0-2Q1.4-4 3.2-3.4C5.6-2.4 5.4 1.6 0 5.4Z" fill="#ff3a5a"/>`
    + `<path d="M-3-1.6Q-2.6-2.6-1.8-2.6" stroke="#fff" stroke-width=".7" fill="none" opacity=".45"/>`),
  stoneskingem: GIB_G(20, 17.2, `<path d="M-8.6-6.6L-2.4-8.6L-.6-3.4L-6.4-1.4Z" fill="#c8b490"/><path d="M8.6-6.6L2.4-8.6L.6-3.4L6.4-1.4Z" fill="#b49c74"/>`
    + `<path d="M-7.4-.4L-1.2-2.2L-.2 3.4L-5.4 5.4Z" fill="#b49c74"/><path d="M7.4-.4L1.2-2.2L.2 3.4L5.4 5.4Z" fill="#c8b490"/>`
    + `<path d="M-4.4 6.4L0 4.4L4.4 6.4L0 9.6Z" fill="#a08660"/>`
    + `<path d="M-5.6-5.4L-4.2-4M4.8-6.6L3.8-4.8L4.6-3.6M-4.4 1.6L-3.4 2.8" fill="none" stroke="#6a5438" stroke-width=".7"/>`
    + `<path d="M-6.6-6.2L-3.6-7.2" stroke="#fff" stroke-width=".7" opacity=".4"/>`)
};
{ const _gs = gemSVG; gemSVG = function(g, size = 16){ const r = _gs.apply(this, arguments);
    return g && !g.rune && GEM_MOTIF_1209B[g.type] && typeof r === 'string' && size >= 20 ? r.replace(/<\/svg>\s*$/, GEM_MOTIF_1209B[g.type] + '</svg>') : r; }; }

/* ---- Statussymbole (GI9_SV / GI9_PRISM aus gem_icons_1209.js) ---- */
try {
  const O = GIB_O, sv = typeof GI9_SV === 'function' ? GI9_SV : (b => `<svg width="22" height="22" viewBox="0 0 40 40">${b}</svg>`);
  const pr = (id) => typeof GI9_PRISM === 'function' ? GI9_PRISM(id, 30.4, 7.6, 5.4) : '';
  const trumpet = `<g stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">`
    + `<path d="M5 21H17V30L11 27.6L5 30Z" fill="#e8283c"/>`
    + `<path d="M1.6 14.6H4V21.4H1.6Z" fill="#c8901a"/><path d="M4 16H19V20H4Z" fill="#ffd24a"/>`
    + `<path d="M18 16L29 7.6Q31.6 18 29 28.4L18 20Z" fill="#ffe27a"/><ellipse cx="29.4" cy="18" rx="2" ry="9.4" fill="#c8901a"/>`
    + `<path d="M7.4 10.6H9.6V16H7.4ZM12 10.6H14.2V16H12Z" fill="#ffd24a" stroke-width="1.4"/></g>`
    + `<path d="M21 15.6L25 12.6" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".45"/>`;
  const echo = `<g stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">`
    + `<rect x="3" y="5" width="15" height="20" rx="2.4" fill="#cdb4f4" fill-opacity=".75" stroke-dasharray="3.4 2.4"/>`
    + `<rect x="12" y="13" width="15" height="20" rx="2.4" fill="#a45ae8"/>`
    + `<path d="M19.5 18.6L21.2 21.6L24.2 22.8L21.2 24L19.5 27L17.8 24L14.8 22.8L17.8 21.6Z" fill="#f0e4ff" stroke="none"/>`
    + `<path d="M29 15Q31 4.4 20 4.4" fill="none" stroke-width="5"/><path d="M29 15Q31 4.4 20 4.4" fill="none" stroke="#7af0ff" stroke-width="2.4"/>`
    + `<path d="M22 .6L16.6 4.4L22 8.2Z" fill="#7af0ff" stroke-width="1.4"/></g>`;
  const wall = (shield) => `<g stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">`
    + `<path d="M3 34V9H9V14.6H15.6V9H22.4V14.6H29V9H35V34Z" fill="#d6dae6"/></g>`
    + `<path d="M3.8 21.6H34.2M3.8 28H34.2M12 14.6V21.6M26 14.6V21.6M8 21.6V28M30 21.6V28M15 28V33.2M23 28V33.2" fill="none" stroke="#7a8296" stroke-width="1.1"/>`
    + (shield ? `<path d="M19 17L26 19.4V24.4Q26 30.4 19 33.4Q12 30.4 12 24.4V19.4Z" fill="#4a90e2" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 21V24.6" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".45"/>` : '');
  const rune = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#c8b0ff" fill-opacity=".38" stroke="${O}" stroke-width="3.6"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e8d8ff" stroke-width="1.8"/>`
    + `<path d="M${cx} ${cy - r * .66}V${cy + r * .72}M${cx} ${cy - r * .08}L${cx - r * .5} ${cy - r * .6}M${cx} ${cy - r * .08}L${cx + r * .5} ${cy - r * .6}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="M${cx} ${cy - r * .66}V${cy + r * .72}M${cx} ${cy - r * .08}L${cx - r * .5} ${cy - r * .6}M${cx} ${cy - r * .08}L${cx + r * .5} ${cy - r * .6}" fill="none" stroke="#fff4c8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const wind = `<g fill="none" stroke-linecap="round"><path d="M4 24Q2 5 19 4.4Q33 4.4 33.4 16" stroke="${O}" stroke-width="5"/><path d="M4 24Q2 5 19 4.4Q33 4.4 33.4 16" stroke="#c8fff0" stroke-width="2.4"/>`
    + `<path d="M33 23Q31.6 34.6 18 35" stroke="${O}" stroke-width="4.4"/><path d="M33 23Q31.6 34.6 18 35" stroke="#c8fff0" stroke-width="2"/></g>`
    + `<path d="M18.6 30C9.6 23.6 9.2 16.8 13.2 15.2Q16.2 14.2 18.6 17.6Q21 14.2 24 15.2C28 16.8 27.6 23.6 18.6 30Z" fill="#ff3a5a" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`
    + `<path d="M13.6 18.8Q14.2 17.4 15.4 17.2" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".45"/>`;
  const plates = `<g stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">`
    + `<path d="M3 6.4L14.6 2.6L17.6 12L6.6 15.8Z" fill="#c8b490"/><path d="M35 6.4L23.4 2.6L20.4 12L31.4 15.8Z" fill="#b49c74"/>`
    + `<path d="M5 17.6L16.6 14.2L18 24.4L8.4 28Z" fill="#b49c74"/><path d="M33 17.6L21.4 14.2L20 24.4L29.6 28Z" fill="#c8b490"/>`
    + `<path d="M10.6 30L19 26.4L27.4 30L19 36Z" fill="#a08660"/></g>`
    + `<path d="M8 9L10.6 11.6M29.4 6.6L27.6 9.6L29 11.8M10 21L11.8 23.4M27 21.4L25.4 23.6" fill="none" stroke="#6a5438" stroke-width="1.2" stroke-linecap="round"/>`
    + `<path d="M5.6 7.4L10.6 5.8" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".4"/>`;
  /* Stoneskin: Felsplatten-Ruestung (Zahl = Prozent weniger Schaden) */
  SVG.stoneskinIcon = sv(plates);
  SVG.pdStoneskinIcon = sv(plates + pr('gibp6'));
  /* Teil 3: aeltere Gems mit bisher allgemeinem pdIcon (Status pdencoregem, pdcritgem, pdspiritgem, pdhalogem, pdlootgem) */
  const st5 = (x, y, r, ri) => { let d = ''; for(let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? ri : r; d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); } return d + 'Z'; };
  const sp4 = (x, y, r) => `M${x} ${y - r}Q${x + r * .2} ${y - r * .2} ${x + r} ${y}Q${x + r * .2} ${y + r * .2} ${x} ${y + r}Q${x - r * .2} ${y + r * .2} ${x - r} ${y}Q${x - r * .2} ${y - r * .2} ${x} ${y - r}Z`;
  SVG.pdEncoreIcon = sv(`<path d="${st5(15, 19, 14, 6.2)}" fill="#ff8ad8" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`
    + `<path d="${st5(15, 19.6, 6.4, 2.8)}" fill="#ffd8f4"/>`
    + `<path d="${sp4(30, 27, 4.2)}" fill="#ffe27a" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/><path d="${sp4(4.6, 33, 2.8)}" fill="#ffd8f4" stroke="${O}" stroke-width="1.1" stroke-linejoin="round"/>`
    + `<path d="M11.4 12.4L13 10" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".45"/>` + pr('gibp7'));
  SVG.pdExecutionIcon = sv(`<g stroke="${O}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">`
    + `<path d="M5.4 34.6L22.4 10.4L25 12.2L8 36.4Z" fill="#9a6232"/>`
    + `<path d="M15.6 5.6Q27.4 1 32.4 13.4Q31 20.6 26.6 23.4Q25 16.4 19.6 14.4Z" fill="#c8ccd8"/>`
    + `<path d="M32.4 13.4Q31 20.6 26.6 23.4" fill="none" stroke="#c41a2a" stroke-width="2.6"/></g>`
    + `<path d="M30.6 25.6C31.4 27 32.6 28 32.6 29.2A2 2 0 0 1 28.6 29.2C28.6 28 29.8 27 30.6 25.6Z" fill="#c41a2a" stroke="${O}" stroke-width="1.2"/>`
    + `<path d="M20 8.6Q24.4 6.4 27.6 9" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".45"/>` + pr('gibp8'));
  SVG.pdSpiritIcon = sv(`<path d="M15 2.6Q27.6 14 26.4 23.6Q25.2 33.6 15 33.6Q4.4 33.6 4.4 24.6Q4.4 17.6 9.4 14.8Q9 20.6 12 21.6Q10 11.4 15 2.6Z" fill="#5ad8c8" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`
    + `<path d="M16.4 15Q22 21.4 20.8 26.6Q19.8 30.4 15.6 30.4Q11 30.4 11.2 25.8Q14.6 26 16.4 15Z" fill="#c8fff4"/>`
    + `<ellipse cx="13.2" cy="24.6" rx="1.3" ry="1.9" fill="${O}"/><ellipse cx="18" cy="24.6" rx="1.3" ry="1.9" fill="${O}"/>`
    + `<circle cx="30" cy="25" r="1.6" fill="#a8f4e8" stroke="${O}" stroke-width="1"/><circle cx="3.4" cy="8" r="1.2" fill="#a8f4e8" stroke="${O}" stroke-width=".9"/>` + pr('gibp9'));
  SVG.pdHaloIcon = sv(`<g stroke-linecap="round"><path d="M16 17V22M8 18.6L6.4 22M24 18.6L25.6 22M11.6 18L10.8 22.4M20.4 18L21.2 22.4" stroke="${O}" stroke-width="3.6"/>`
    + `<path d="M16 17V22M8 18.6L6.4 22M24 18.6L25.6 22M11.6 18L10.8 22.4M20.4 18L21.2 22.4" stroke="#fff4c8" stroke-width="1.8"/></g>`
    + `<ellipse cx="16" cy="12.6" rx="13.4" ry="5.6" fill="none" stroke="${O}" stroke-width="6.4"/><ellipse cx="16" cy="12.6" rx="13.4" ry="5.6" fill="none" stroke="#ffd86a" stroke-width="3.4"/>`
    + `<path d="M7 9.6Q11 8 16 7.8" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".5"/>`
    + `<path d="${sp4(16, 29, 5.2)}" fill="#fff4c8" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>` + pr('gibp10'));
  SVG.pdPlunderIcon = sv(`<g stroke="${O}" stroke-width="1.8" stroke-linejoin="round">`
    + `<path d="M9.4 13Q2 19.6 3.6 27.6Q5 33.6 15 33.6Q25 33.6 26.4 27.6Q28 19.6 20.6 13Z" fill="#b0844a"/>`
    + `<path d="M9.4 13Q15 15.4 20.6 13L22.4 8.6Q15 10.4 7.6 8.6Z" fill="#8a6230"/>`
    + `<circle cx="11.6" cy="6.4" r="3.6" fill="#ffd34a"/><circle cx="18.6" cy="5" r="3" fill="#ffe27a"/>`
    + `<circle cx="27.4" cy="31" r="3.4" fill="#ffd34a"/></g>`
    + `<path d="M8.6 19.4Q7 23 7.8 27" stroke="#d8b080" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".6"/>`
    + `<path d="M15 20.4V28.6M12.4 22.4Q15 20.6 17.6 22.4Q17.6 24.4 15 24.6Q12.4 24.8 12.4 26.8Q15 28.6 17.6 26.8" stroke="#ffd34a" stroke-width="1.6" fill="none" stroke-linecap="round"/>` + pr('gibp11'));
  /* Ward-Buff: Schutzblase mit Algiz-Rune, ein abprallender Gifttropfen (wehrt den naechsten Debuff ab) */
  SVG.wardIcon = sv(rune(18, 21, 14) + `<path d="M32.6 4.6C33.8 6.4 35.4 7.8 35.4 9.4A2.8 2.8 0 0 1 29.8 9.4C29.8 7.8 31.4 6.4 32.6 4.6Z" fill="#7fd12a" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`
    + `<path d="M28.4 13.4L30.4 11.6" stroke="#e8d8ff" stroke-width="1.4" stroke-linecap="round"/>`);
  /* Bulwark: Mauer mit Zinnen und blauem Block-Schild (Zahl = vorgemerkter Prozentwert) */
  SVG.bulwarkIcon = sv(wall(true));
  SVG.pdOvertureIcon = sv(trumpet + pr('gibp1'));
  SVG.pdEchoIcon = sv(echo + pr('gibp2'));
  SVG.pdBulwarkIcon = sv(wall(false) + `<path d="M19 18.4L24.6 20.4V24.4Q24.6 29.2 19 31.6Q13.4 29.2 13.4 24.4V20.4Z" fill="#4a90e2" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>` + pr('gibp3'));
  SVG.pdWardingIcon = sv(rune(16.4, 22, 13.4) + pr('gibp4'));
  SVG.pdSecondWindIcon = sv(wind + pr('gibp5'));
} catch(e){}

/* Fallback: Farben + Statussymbole setzen, falls die Umsetzer sie (noch) nicht gesetzt haben */
function gemIcons1209bApply(){
  try { for(const k of Object.keys(GEM_COL_1209B)){
    const T = typeof GEM_TYPES !== 'undefined' && GEM_TYPES[k]; if(T && !T.color) T.color = GEM_COL_1209B[k];
  } } catch(e){}
  try { for(const k of Object.keys(GEM_PDICON_1209B)){
    const S2 = typeof STATUS !== 'undefined' && STATUS['pd' + k]; if(S2 && (!S2.icon || S2.icon === 'pdIcon')) S2.icon = GEM_PDICON_1209B[k]; } } catch(e){}
  try { if(typeof ST_FIT !== 'undefined') for(const [ic, v] of Object.entries(GIB_FIT)) if(!ST_FIT[ic]) ST_FIT[ic] = v; } catch(e){}
}
/* Regel 11b, gemessen mit tests/stfit_measure.py */
const GIB_FIT = {wardIcon:[0.95, -0.92, -2.97], bulwarkIcon:[0.98, -1.35, -4.71], stoneskinIcon:[0.89, 0.36, -0.81], pdOvertureIcon:[0.91, 0.18, 1.67],
  pdEchoIcon:[0.92, -0.65, 0.77], pdBulwarkIcon:[0.93, -0.85, -0.52], pdWardingIcon:[0.87, 0.71, -0.43], pdSecondWindIcon:[0.87, 0.67, -0.43], pdStoneskinIcon:[0.88, 0.13, -0.49],
  pdEncoreIcon:[0.89, 0.51, -0.44], pdExecutionIcon:[0.87, -0.72, -0.47], pdSpiritIcon:[0.94, -0.88, -0.51], pdHaloIcon:[0.9, 0.68, 0.03], pdPlunderIcon:[0.91, -0.6, -0.2]};
gemIcons1209bApply();
try { document.addEventListener('DOMContentLoaded', gemIcons1209bApply); } catch(e){}
