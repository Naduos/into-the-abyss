/* ===== 09.12. Grafik: Symbole der vier neuen Gems (alle Klassen) =====
   gamblegem (Gamble, Wuerfel), bloodpactgem (Blood Pact, Blutstropfen mit Siegel), finalegem (Finale, Buehnenvorhang),
   openergem (Opener, aufgehende Tuer mit Licht).
   Gem-Symbol = Grundform von gemSVG (Fuellung = GEM_TYPES[k].color, Rand = Stufenfarbe, Prismatic = Regenbogen-Fassung aus prismatic.js)
   plus eigenes Motiv auf dem Stein (wie Lucky/Twin Blade/Reverie, nur ab 20 px Groesse; in kleinen Sockeln bleibt der Stein schlicht).
   Statussymbole (22 px, viewBox 40, passen ohne ST_FIT in die Kachel 19x18):
     SVG.pdGambleIcon, SVG.pdBloodPactIcon, SVG.pdFinaleIcon, SVG.pdOpenerIcon  – gesperrte Prismatic-Deckeffekte (Status 'pd' + Gem-Key)
     SVG.finaleBonusIcon                                                        – vorgemerkter Finale-Bonus fuer den naechsten Zug
   Nutzung durch die Umsetzer: GEM_TYPES[k].color = GEM_COL_1209[k]; STATUS['pd' + k].icon = GEM_PDICON_1209[k]; Finale-Status icon:'finaleBonusIcon'.
   Fallback: nach dem Laden (DOMContentLoaded) werden fehlende Farben und noch generische pdIcon-Symbole automatisch gesetzt. */
const GEM_COL_1209 = {gamblegem:'#e0389c', bloodpactgem:'#8c1438', finalegem:'#3550e0', openergem:'#34c46a'};
const GEM_PDICON_1209 = {gamblegem:'pdGambleIcon', bloodpactgem:'pdBloodPactIcon', finalegem:'pdFinaleIcon', openergem:'pdOpenerIcon'};
const GI9_O = '#160a1c';
/* Motive auf dem Stein (Mitte bei 20/17 wie die vorhandenen Motive) */
const GEM_MOTIF_1209 = {
  gamblegem: `<g transform="translate(20 17.5) scale(.8)" stroke="${GI9_O}" stroke-width="1" stroke-linejoin="round">`
    + `<path d="M0-8.5L7.4-4.6L0-.7L-7.4-4.6Z" fill="#fff"/><path d="M-7.4-4.6L0-.7V8.4L-7.4 4.4Z" fill="#f3dcea"/><path d="M7.4-4.6L0-.7V8.4L7.4 4.4Z" fill="#d6b4c8"/>`
    + `<g stroke="none" fill="#5a0a3a"><ellipse cx="0" cy="-4.6" rx="1.5" ry=".9"/><circle cx="-5.2" cy="-1.2" r=".95"/><circle cx="-2.2" cy="4.6" r=".95"/>`
    + `<circle cx="2.2" cy="5.6" r=".9"/><circle cx="3.7" cy="1.9" r=".9"/><circle cx="5.2" cy="-1.8" r=".9"/></g>`
    + `<path d="M-1.2-7L1.6-6.9" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".5"/></g>`,
  bloodpactgem: `<g transform="translate(20 16.8) scale(.8)" stroke="${GI9_O}" stroke-width="1" stroke-linejoin="round">`
    + `<path d="M-1-9.5C1.6-5.6 5.6-1.6 5.6 2.6A6.6 6.6 0 0 1-7.6 2.6C-7.6-1.6-3.6-5.6-1-9.5Z" fill="#ff2a3e"/>`
    + `<path d="M-4.6 1.4C-4.6-.6-3.4-2.6-2-4.2" stroke="#ffb0b8" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".55"/>`
    + `<circle cx="4.6" cy="5.4" r="3.6" fill="#ffd06a"/><circle cx="4.6" cy="5.4" r="2.2" fill="none" stroke="#9a5a10" stroke-width=".7"/>`
    + `<path d="M4.6 3.9L5.1 5L6.2 5.4L5.1 5.8L4.6 6.9L4.1 5.8L3 5.4L4.1 5Z" fill="#9a5a10" stroke="none"/></g>`,
  finalegem: `<g transform="translate(20 17) scale(.8)" stroke="${GI9_O}" stroke-width="1" stroke-linejoin="round">`
    + `<path d="M-2.6-6.4L-.9-4.4L0-1.6L.9-4.4L2.6-6.4L1.2 1.2L0 6.2L-1.2 1.2Z" fill="#ffe27a"/>`
    + `<path d="M-8.6-7V7.6C-7 8.6-5.6 8.6-4.6 7.6C-4.6 2.6-3.6-2-1.6-6.2Z" fill="#e8283c"/>`
    + `<path d="M8.6-7V7.6C7 8.6 5.6 8.6 4.6 7.6C4.6 2.6 3.6-2 1.6-6.2Z" fill="#e8283c"/>`
    + `<path d="M-6.8-5.6C-6.6-.6-6.6 3.4-6.6 7.6M6.8-5.6C6.6-.6 6.6 3.4 6.6 7.6" stroke="#8a0a1c" stroke-width=".8" fill="none"/>`
    + `<path d="M-9.4-9.2H9.4V-6.4C7.4-5 5.4-5 3.2-6.4C1.2-5 -1.2-5 -3.2-6.4C-5.4-5 -7.4-5 -9.4-6.4Z" fill="#ffc63a"/></g>`,
  openergem: `<g transform="translate(20 17) scale(.8)" stroke="${GI9_O}" stroke-width="1" stroke-linejoin="round">`
    + `<path d="M-5-8.4H5V8.4H-5Z" fill="#fff4b8"/>`
    + `<path d="M-5-8.4L-9.6-6.4V10L-5 8.4Z" fill="#b8743a"/><circle cx="-8.2" cy="1.4" r=".8" fill="#ffd06a" stroke-width=".5"/>`
    + `<path d="M-1.8-3.2L3 .2L-1.8 3.6Z" fill="#34c46a" stroke-width=".9"/>`
    + `<path d="M6.4-3.6L9.2-4.8M6.6 0H9.6M6.4 3.6L9.2 4.8" stroke="#fff4b8" stroke-width="1.3" stroke-linecap="round"/></g>`
};
{ const _gs = gemSVG; gemSVG = function(g, size = 16){ const r = _gs.apply(this, arguments);
    return g && !g.rune && GEM_MOTIF_1209[g.type] && typeof r === 'string' && size >= 20 ? r.replace(/<\/svg>\s*$/, GEM_MOTIF_1209[g.type] + '</svg>') : r; }; }

/* ---- Statussymbole ---- */
const GI9_PRISM = (id, x, y, s) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6b7a"/><stop offset=".25" stop-color="#ffe96a"/><stop offset=".5" stop-color="#7dffa0"/><stop offset=".75" stop-color="#5ad8ff"/><stop offset="1" stop-color="#e57bff"/></linearGradient></defs>`
  + `<path d="M${x} ${y - s} L${x + s * 1.05} ${y + s * .8} H${x - s * 1.05}Z" fill="url(#${id})" stroke="#2a1a44" stroke-width="1.6" stroke-linejoin="round"/>`;
const GI9_SV = b => `<svg width="22" height="22" viewBox="0 0 40 40">${b}</svg>`;
try {
  SVG.pdGambleIcon = GI9_SV(`<g stroke="${GI9_O}" stroke-width="2" stroke-linejoin="round">`
    + `<path d="M15 3L28 9.8L15 16.6L2 9.8Z" fill="#fff"/><path d="M2 9.8L15 16.6V31.4L2 24.6Z" fill="#f3c8e2"/><path d="M28 9.8L15 16.6V31.4L28 24.6Z" fill="#d0609e"/></g>`
    + `<g fill="#5a0a3a"><ellipse cx="15" cy="9.8" rx="2.6" ry="1.5"/><circle cx="5.6" cy="15.4" r="1.6"/><circle cx="11.4" cy="25.6" r="1.6"/>`
    + `<circle cx="18.6" cy="27.2" r="1.5" fill="#fff"/><circle cx="21.5" cy="21.4" r="1.5" fill="#fff"/><circle cx="24.4" cy="15.6" r="1.5" fill="#fff"/></g>`
    + GI9_PRISM('gi9p1', 30.4, 7.6, 5.4));
  SVG.pdBloodPactIcon = GI9_SV(`<path d="M13 2.5C17.6 9 24 15 24 21.6A11 11 0 0 1 2 21.6C2 15 8.4 9 13 2.5Z" fill="#e8182e" stroke="${GI9_O}" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="M7.4 20C7.4 16.6 9.2 13.6 11.2 11" stroke="#ffb0b8" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".5"/>`
    + `<circle cx="17.6" cy="25" r="5.4" fill="#ffd06a" stroke="${GI9_O}" stroke-width="1.6"/><path d="M17.6 21.6L18.6 24L21 25L18.6 26L17.6 28.4L16.6 26L14.2 25L16.6 24Z" fill="#9a5a10"/>`
    + GI9_PRISM('gi9p2', 30.4, 7.6, 5.4));
  SVG.pdFinaleIcon = GI9_SV(`<g stroke="${GI9_O}" stroke-width="1.8" stroke-linejoin="round">`
    + `<path d="M3 6H27V31H3Z" fill="#3550e0"/>`
    + `<path d="M3 6V30.4C5.6 32 8.2 32 10 30.4C10 22 11.6 14 14.6 7Z" fill="#e8283c"/><path d="M27 6V30.4C24.4 32 21.8 32 20 30.4C20 22 18.4 14 15.4 7Z" fill="#e8283c"/>`
    + `<path d="M2 2.4H28V7.2C25 9.4 21.6 9.4 18.6 7.2C16.2 9.4 13.8 9.4 11.4 7.2C8.4 9.4 5 9.4 2 7.2Z" fill="#ffc63a"/></g>`
    + `<path d="M6.4 9.6C6.8 17 6.8 24 6.8 30.6" stroke="#8a0a1c" stroke-width="1.2" fill="none"/>`
    + GI9_PRISM('gi9p3', 30.4, 7.6, 5.4));
  SVG.pdOpenerIcon = GI9_SV(`<g stroke="${GI9_O}" stroke-width="1.8" stroke-linejoin="round">`
    + `<path d="M10 3H26V31H10Z" fill="#fff4b8"/><path d="M10 3L3 6.4V32.6L10 31Z" fill="#b8743a"/>`
    + `<path d="M14 11.4L22 17L14 22.6Z" fill="#34c46a" stroke-width="1.5"/></g>`
    + `<circle cx="5.4" cy="19" r="1.2" fill="#ffd06a"/>`
    + GI9_PRISM('gi9p4', 30.4, 7.6, 5.4));
  /* Finale: vorgemerkter Bonus fuer den naechsten Zug (geschlossener Vorhang, goldener Stern „Zugabe“) */
  SVG.finaleBonusIcon = GI9_SV(`<g stroke="${GI9_O}" stroke-width="1.8" stroke-linejoin="round">`
    + `<path d="M3 6V30.6C6.4 32 10.4 32 13.6 30.6C14.6 22 15.2 14 17 7Z" fill="#e8283c"/><path d="M31 6V30.6C27.6 32 23.6 32 20.4 30.6C19.4 22 18.8 14 17 7Z" fill="#c81a30"/>`
    + `<path d="M2 2.4H32V7.2C28.4 9.4 24.6 9.4 21.6 7.2C18.6 9.4 15.4 9.4 12.4 7.2C9.4 9.4 5.6 9.4 2 7.2Z" fill="#ffc63a"/>`
    + `<path d="M17 12.6L19.4 18.2L25.2 18.8L20.8 22.6L22.2 28.4L17 25.4L11.8 28.4L13.2 22.6L8.8 18.8L14.6 18.2Z" fill="#ffe27a" stroke-width="1.6"/></g>`
    + `<path d="M15.4 16.6L16.4 15" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>`);
} catch(e){}

/* Fallback: Farben + Statussymbole setzen, falls die Umsetzer sie (noch) nicht gesetzt haben */
function gemIcons1209Apply(){
  try { for(const k of Object.keys(GEM_COL_1209)){
    const T = typeof GEM_TYPES !== 'undefined' && GEM_TYPES[k]; if(T && !T.color) T.color = GEM_COL_1209[k];
    if(typeof ST_FIT !== 'undefined' && !ST_FIT[GEM_PDICON_1209[k]]) ST_FIT[GEM_PDICON_1209[k]] = [0.94, -0.6, 0];   // Regel 11b, gemessen mit tests/stfit_measure.py
    const S2 = typeof STATUS !== 'undefined' && STATUS['pd' + k]; if(S2 && (!S2.icon || S2.icon === 'pdIcon')) S2.icon = GEM_PDICON_1209[k]; } } catch(e){}
}
gemIcons1209Apply();
try { document.addEventListener('DOMContentLoaded', gemIcons1209Apply); } catch(e){}
