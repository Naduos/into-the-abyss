/* ===== 11.12. Grafik: Symbole der vier neuen Status-Gems (alle Klassen) =====
   bolstergem (Bolster, zwei Winkel nach oben = mehr Stapel), malicegem (Malice, boeses Auge mit Schlitzpupille),
   resonancegem (Resonance, zwei verschraenkte Ringe in den Farben von Bolster und Malice), flurrygem (Flurry, drei Schnitte mit Funken).
   Bauart wie gem_icons_1209.js: Grundform von gemSVG (Fuellung = GEM_TYPES[k].color, Rand = Stufenfarbe, Prismatic-Fassung aus prismatic.js) plus Motiv (ab 20 px).
   Statussymbole (22 px, viewBox 40): SVG.pdBolsterIcon, pdMaliceIcon, pdResonanceIcon, pdFlurryIcon (gesperrte Prismatic-Deckeffekte, Status 'pd' + Gem-Key).
   Nutzung: GEM_TYPES[k].color = GEM_COL_1211[k]; STATUS['pd' + k].icon = GEM_PDICON_1211[k]. Braucht gem_icons_1209.js (GI9_PRISM, GI9_SV). */
const GEM_COL_1211 = {bolstergem:'#c8e030', malicegem:'#7e1c9c', resonancegem:'#3adcb0', flurrygem:'#f2f4fb'};
const GEM_PDICON_1211 = {bolstergem:'pdBolsterIcon', malicegem:'pdMaliceIcon', resonancegem:'pdResonanceIcon', flurrygem:'pdFlurryIcon'};
const GI11_O = '#160a1c';
const GI11_G = (x, y, b) => `<g transform="translate(${x} ${y}) scale(.8)" stroke="${GI11_O}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">${b}</g>`;
const GEM_MOTIF_1211 = {
  bolstergem: GI11_G(20, 17.4, `<path d="M-9 7.8L0 .2L9 7.8V11L0 3.6L-9 11Z" fill="#f08a1a"/>`
    + `<path d="M-9 1.4L0-6.2L9 1.4V4.6L0-2.8L-9 4.6Z" fill="#fff6b0"/>`
    + `<path d="M0-12.2L1.5-9.4L4.4-9L2.2-7L2.8-4.2L0-5.6L-2.8-4.2L-2.2-7L-4.4-9L-1.5-9.4Z" fill="#fff" stroke-width=".8"/>`
    + `<path d="M-6.2 1L-1.4-3" stroke="#fff" stroke-width=".8" opacity=".6"/>`),
  malicegem: GI11_G(20, 17, `<path d="M-10.4 0Q0-10.6 10.4 0Q0 10.6-10.4 0Z" fill="#ffe8ff"/>`
    + `<ellipse cx="0" cy="0" rx="4.2" ry="5.6" fill="#c02ae8"/>`
    + `<path d="M0-5.6V5.6" stroke="${GI11_O}" stroke-width="2.4"/>`
    + `<path d="M-9.4-5.2L-6.2-3.4M9.4-5.2L6.2-3.4M-9.4 5.2L-6.2 3.4M9.4 5.2L6.2 3.4" stroke="#ff5aa8" stroke-width="1.2" fill="none"/>`
    + `<path d="M-4.6-3.6Q-2.4-5 0-5" stroke="#fff" stroke-width=".8" fill="none" opacity=".6"/>`),
  resonancegem: GI11_G(20, 17, `<circle cx="-4" cy="0" r="6.2" fill="none" stroke="${GI11_O}" stroke-width="3.6"/><circle cx="4" cy="0" r="6.2" fill="none" stroke="${GI11_O}" stroke-width="3.6"/>`
    + `<circle cx="-4" cy="0" r="6.2" fill="none" stroke="#e8f84a" stroke-width="2" stroke-dasharray="26 14"/>`
    + `<circle cx="4" cy="0" r="6.2" fill="none" stroke="#b83ae0" stroke-width="2"/>`
    + `<path d="M-4-6.2A6.2 6.2 0 0 1 0-4.7" stroke="#e8f84a" stroke-width="2" fill="none"/>`
    + `<path d="M-6.4-3.6Q-5-5.2-3-5.6" stroke="#fff" stroke-width=".8" fill="none" opacity=".6"/>`),
  flurrygem: GI11_G(20, 17, `<path d="M-7 9.6L6.6-8.6" stroke="${GI11_O}" stroke-width="4"/><path d="M-3.6 11.4L9.6-5.6" stroke="${GI11_O}" stroke-width="3.2"/><path d="M-9.8 5.6L3-9.6" stroke="${GI11_O}" stroke-width="3.2"/>`
    + `<path d="M-7 9.6L6.6-8.6" stroke="#ff4a5a" stroke-width="2" fill="none"/><path d="M-3.6 11.4L9.6-5.6" stroke="#ff8a3a" stroke-width="1.4" fill="none"/><path d="M-9.8 5.6L3-9.6" stroke="#ff8a3a" stroke-width="1.4" fill="none"/>`
    + `<path d="M8.4 4.4L9.4 6.6L11.6 7.4L9.4 8.2L8.4 10.4L7.4 8.2L5.2 7.4L7.4 6.6Z" fill="#fff" stroke-width=".7"/>`)
};
{ const _gs = gemSVG; gemSVG = function(g, size = 16){ const r = _gs.apply(this, arguments);
    return g && !g.rune && GEM_MOTIF_1211[g.type] && typeof r === 'string' && size >= 20 ? r.replace(/<\/svg>\s*$/, GEM_MOTIF_1211[g.type] + '</svg>') : r; }; }

/* ---- Statussymbole ---- */
try {
  SVG.pdBolsterIcon = GI9_SV(`<g stroke="${GI11_O}" stroke-width="1.8" stroke-linejoin="round">`
    + `<path d="M2 28L15 17L28 28V33L15 22L2 33Z" fill="#f08a1a"/><path d="M2 16.4L15 5.4L28 16.4V21.4L15 10.4L2 21.4Z" fill="#fff6b0"/></g>`
    + GI9_PRISM('gi11p1', 30.4, 7.6, 5.4));
  SVG.pdMaliceIcon = GI9_SV(`<g stroke="${GI11_O}" stroke-width="1.8" stroke-linejoin="round">`
    + `<path d="M1.5 19Q15 5.4 28.5 19Q15 32.6 1.5 19Z" fill="#ffe8ff"/><ellipse cx="15" cy="19" rx="5.6" ry="7.4" fill="#c02ae8"/></g>`
    + `<path d="M15 11.6V26.4" stroke="${GI11_O}" stroke-width="3"/>`
    + GI9_PRISM('gi11p2', 30.4, 7.6, 5.4));
  SVG.pdResonanceIcon = GI9_SV(`<circle cx="9.4" cy="21" r="8" fill="none" stroke="${GI11_O}" stroke-width="5"/><circle cx="20.6" cy="21" r="8" fill="none" stroke="${GI11_O}" stroke-width="5"/>`
    + `<circle cx="9.4" cy="21" r="8" fill="none" stroke="#e8f84a" stroke-width="2.8"/><circle cx="20.6" cy="21" r="8" fill="none" stroke="#b83ae0" stroke-width="2.8"/>`
    + `<path d="M9.4 13A8 8 0 0 1 15 15.2" stroke="#e8f84a" stroke-width="2.8" fill="none"/>`
    + GI9_PRISM('gi11p3', 30.4, 7.6, 5.4));
  SVG.pdFlurryIcon = GI9_SV(`<path d="M3 32L22 7" stroke="${GI11_O}" stroke-width="6"/><path d="M9 36L27 14" stroke="${GI11_O}" stroke-width="5"/><path d="M1 24L16 5" stroke="${GI11_O}" stroke-width="5"/>`
    + `<path d="M3 32L22 7" stroke="#ff4a5a" stroke-width="3.2" fill="none"/><path d="M9 36L27 14" stroke="#ff8a3a" stroke-width="2.4" fill="none"/><path d="M1 24L16 5" stroke="#ff8a3a" stroke-width="2.4" fill="none"/>`
    + GI9_PRISM('gi11p4', 30.4, 7.6, 5.4));
} catch(e){}

function gemIcons1211Apply(){
  try { for(const k of Object.keys(GEM_COL_1211)){
    const T = typeof GEM_TYPES !== 'undefined' && GEM_TYPES[k]; if(T && !T.color) T.color = GEM_COL_1211[k];
    if(typeof ST_FIT !== 'undefined' && !ST_FIT[GEM_PDICON_1211[k]]) ST_FIT[GEM_PDICON_1211[k]] = [0.94, -0.6, 0];
    const S2 = typeof STATUS !== 'undefined' && STATUS['pd' + k]; if(S2 && (!S2.icon || S2.icon === 'pdIcon')) S2.icon = GEM_PDICON_1211[k]; } } catch(e){}
}
gemIcons1211Apply();
try { document.addEventListener('DOMContentLoaded', gemIcons1211Apply); } catch(e){}
