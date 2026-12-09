/* ===== 09.12.: Menues im Tempel-Stil (Menue-Audit, Nutzer-Freigabe). Gemeinsames Tempel-Panel (Klassen in ui_temple.css) fuer
   #menu .mpanel, #panel und .c3conf-box, dazu: Pausenmenue, Optionen, Players, Join, How to play, Speicherplaetze, Inventar,
   Kartenbelohnung, Gem-Fusion (leer), Upgrade am Lagerfeuer. Nur Optik: alle Knoepfe/IDs/Handler bleiben, nichts an Spielablauf
   oder Koop-Abstimmungen geaendert. Alle Eingriffe in try/catch, damit ein Fehler hier nie eine Funktion blockiert. ===== */
const TPL_O = 'stroke="#0a0614" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const TPL_HL = c => `stroke="${c}" stroke-opacity=".35" stroke-width="1" fill="none" stroke-linecap="round"`;   // Glanz sehr dezent (Regel 1b)
const TPL_ICON = {
 play:`<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="#5a3a10" ${TPL_O}/></svg>`,
 book:`<svg viewBox="0 0 24 24"><path d="M4 5.5c3-1.2 5.6-1 8 .8 2.4-1.8 5-2 8-.8V19c-3-1.1-5.6-.9-8 .8-2.4-1.7-5-1.9-8-.8z" fill="#7a4ad0" ${TPL_O}/><path d="M12 6.3V19.8" ${TPL_O} fill="none"/><path d="M6 8.2c1.8-.5 3.4-.4 4.6.4" ${TPL_HL('#e8d4ff')}/></svg>`,
 gear:`<svg viewBox="0 0 24 24"><path d="M10.3 2.8h3.4l.5 2.4 1.9.8 2-1.4 2.4 2.4-1.4 2 .8 1.9 2.4.5v3.4l-2.4.5-.8 1.9 1.4 2-2.4 2.4-2-1.4-1.9.8-.5 2.4h-3.4l-.5-2.4-1.9-.8-2 1.4-2.4-2.4 1.4-2-.8-1.9-2.4-.5v-3.4l2.4-.5.8-1.9-1.4-2 2.4-2.4 2 1.4 1.9-.8z" fill="#9aa4b8" ${TPL_O}/><circle cx="12" cy="12" r="3.2" fill="#2a2236" ${TPL_O}/><path d="M8.6 5.6c.8-.4 1.6-.6 2.4-.7" ${TPL_HL('#fff')}/></svg>`,
 players:`<svg viewBox="0 0 24 24"><circle cx="8.5" cy="8" r="3.3" fill="#4ab0e0" ${TPL_O}/><path d="M2.5 19.5c.4-4 2.8-6 6-6s5.6 2 6 6z" fill="#2a80c0" ${TPL_O}/><circle cx="16" cy="9" r="2.8" fill="#5ad080" ${TPL_O}/><path d="M13.6 14.2c.8-.6 1.6-.8 2.4-.8 2.8 0 4.9 1.8 5.4 5.6h-5" fill="#30a060" ${TPL_O}/></svg>`,
 restart:`<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.2-5.1" fill="none" stroke="#0a0614" stroke-width="4.4" stroke-linecap="round"/><path d="M19 12a7 7 0 1 1-2.2-5.1" fill="none" stroke="#c8b8e0" stroke-width="2.2" stroke-linecap="round"/><path d="M14.6 3.4l4.4 2.8-3.6 3.6z" fill="#c8b8e0" ${TPL_O}/></svg>`,
 door:`<svg viewBox="0 0 24 24"><path d="M5 21V5.5C5 3.6 7 2.6 12 2.6s7 1 7 2.9V21z" fill="#8a3a2a" ${TPL_O}/><path d="M8 21V7c0-1 1.4-1.6 4-1.6s4 .6 4 1.6v14" fill="#4a1a14" ${TPL_O}/><circle cx="14" cy="13.5" r="1" fill="#ffd36b"/><path d="M3 21h18" ${TPL_O} fill="none"/></svg>`,
 gold:`<svg viewBox="0 0 24 24"><ellipse cx="12" cy="16" rx="8" ry="3.4" fill="#b87a1a" ${TPL_O}/><path d="M4 12v4c0 1.9 3.6 3.4 8 3.4s8-1.5 8-3.4v-4" fill="#d89a28" ${TPL_O}/><ellipse cx="12" cy="12" rx="8" ry="3.4" fill="#ffd76a" ${TPL_O}/><path d="M8 11.2c1.4-.6 3-.8 4.6-.7" ${TPL_HL('#fff')}/></svg>`,
 gem:`<svg viewBox="0 0 24 24"><path d="M7 4h10l4 5-9 11L3 9z" fill="#40c0a0" ${TPL_O}/><path d="M3 9h18M9 4l3 16 3-16" fill="none" stroke="#0a0614" stroke-width="1"/><path d="M8 5.4l-2 3" ${TPL_HL('#fff')}/></svg>`,
 gemr:`<svg viewBox="0 0 24 24"><path d="M7 4h10l4 5-9 11L3 9z" fill="#e05a8a" ${TPL_O}/><path d="M3 9h18M9 4l3 16 3-16" fill="none" stroke="#0a0614" stroke-width="1"/><path d="M8 5.4l-2 3" ${TPL_HL('#fff')}/></svg>`,
 gemb:`<svg viewBox="0 0 24 24"><path d="M7 4h10l4 5-9 11L3 9z" fill="#4a8aff" ${TPL_O}/><path d="M3 9h18M9 4l3 16 3-16" fill="none" stroke="#0a0614" stroke-width="1"/><path d="M8 5.4l-2 3" ${TPL_HL('#fff')}/></svg>`,
 token:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="#7a4ad0" ${TPL_O}/><path d="M16 9.5a4.4 4.4 0 1 0 .4 4" fill="none" stroke="#e8d4ff" stroke-width="1.8" stroke-linecap="round"/><path d="M14.4 7.6l2.4 1.8-2 2.2z" fill="#e8d4ff"/></svg>`,
 swords:`<svg viewBox="0 0 40 40"><g ${TPL_O}><path d="M7 5l3 0 17 17-3 3L7 8z" fill="#d8dce8"/><path d="M33 5l-3 0L13 22l3 3L33 8z" fill="#d8dce8"/><path d="M22 23l5-5 2 2-5 5z M18 23l-5-5-2 2 5 5z" fill="#c09030"/><path d="M27 26l5 5-2 2-5-5z M13 26l-5 5 2 2 5-5z" fill="#6a3a1a"/></g><path d="M10 7l13 13" ${TPL_HL('#fff')}/></svg>`,
 candle:`<svg viewBox="0 0 30 46"><path d="M10 18h10v22H10z" fill="#d8ccb0" ${TPL_O}/><path d="M10 22c3 1 7 1 10 0" fill="none" stroke="#0a0614" stroke-width=".8" opacity=".5"/><path d="M15 18v-4" stroke="#0a0614" stroke-width="1.4"/><path d="M5 40h20v4H5z" fill="#4a3e58" ${TPL_O}/><path d="M12 20v14" ${TPL_HL('#fff')}/></svg>`,
 cflame:`<svg viewBox="0 0 10 16"><path d="M5 .5C6 4 9 6 9 10a4 4 0 0 1-8 0C1 6.6 4 5 5 .5z" fill="#ffb83a" stroke="#3a1204" stroke-width=".8"/><path d="M5 7c.6 1.6 1.6 2.4 1.6 4a1.6 1.6 0 0 1-3.2 0C3.4 9.4 4.4 8.6 5 7z" fill="#fff6cc"/></svg>`,
 speed:`<svg viewBox="0 0 24 24"><path d="M3.5 16a8.5 8.5 0 0 1 17 0z" fill="#3a6aa0" ${TPL_O}/><path d="M12 16l4.4-5.2" stroke="#0a0614" stroke-width="3.2" stroke-linecap="round"/><path d="M12 16l4.4-5.2" stroke="#ffd36b" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="16" r="1.8" fill="#ffd36b" ${TPL_O}/></svg>`,
 shake:`<svg viewBox="0 0 24 24"><rect x="7" y="5" width="10" height="14" rx="2" fill="#a06ad0" ${TPL_O}/><path d="M3.5 8v8M20.5 8v8M1.5 10v4M22.5 10v4" stroke="#e8d4ff" stroke-width="1.6" stroke-linecap="round"/></svg>`,
 bolt:`<svg viewBox="0 0 24 24"><path d="M13.5 2.5L5 13.5h6l-1.5 8L19 10h-6z" fill="#ffd36b" ${TPL_O}/></svg>`,
 key:`<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="3" fill="#4a3e5c" ${TPL_O}/><rect x="5.5" y="8" width="13" height="8.5" rx="2" fill="#6a5a7e"/><text x="12" y="15" text-anchor="middle" font-family="Georgia" font-weight="700" font-size="7.5" fill="#f3cd78">1</text></svg>`,
 screen:`<svg viewBox="0 0 24 24"><rect x="2.5" y="4" width="19" height="13" rx="2" fill="#2a80c0" ${TPL_O}/><path d="M9 21h6M12 17v4" stroke="#0a0614" stroke-width="1.8"/><path d="M5 6.6h6" ${TPL_HL('#fff')}/></svg>`,
 vol:`<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3z" fill="#e0a42a" ${TPL_O}/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.4 6a8.6 8.6 0 0 1 0 12" fill="none" stroke="#e8d4ff" stroke-width="1.6" stroke-linecap="round"/></svg>`,
 music:`<svg viewBox="0 0 24 24"><path d="M9 17V5l10-2v12" fill="none" stroke="#0a0614" stroke-width="3.4"/><path d="M9 17V5l10-2v12" fill="none" stroke="#c080ff" stroke-width="1.6"/><ellipse cx="6.5" cy="17.5" rx="3" ry="2.4" fill="#c080ff" ${TPL_O}/><ellipse cx="16.5" cy="15.5" rx="3" ry="2.4" fill="#c080ff" ${TPL_O}/></svg>`,
 sfx:`<svg viewBox="0 0 24 24"><path d="M12 2.5l2.4 6.3 6.6.4-5.1 4.2 1.7 6.5L12 16.3l-5.6 3.6 1.7-6.5L3 9.2l6.6-.4z" fill="#ff8a3a" ${TPL_O}/></svg>`,
 log:`<svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z" fill="#d8ccb0" ${TPL_O}/><path d="M9 10h7M9 13.5h7M9 17h5" stroke="#6a5a4a" stroke-width="1.3"/></svg>`,
 portal:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#2a1240" ${TPL_O}/><circle cx="20" cy="20" r="11" fill="none" stroke="#b06aff" stroke-width="2" stroke-dasharray="3 3"/><circle cx="20" cy="20" r="6" fill="#e0b0ff" ${TPL_O}/><path d="M11 12a12 12 0 0 1 6-3.5" ${TPL_HL('#fff')}/></svg>`,
 goal:`<svg viewBox="0 0 40 40"><path d="M6 34l8-20 6 10 4-6 10 16z" fill="#4a5a7a" ${TPL_O}/><path d="M24 18V5" stroke="#0a0614" stroke-width="2"/><path d="M24 5h9l-2 3.5 2 3.5h-9z" fill="#e05050" ${TPL_O}/><path d="M12 22l2-5" ${TPL_HL('#fff')}/></svg>`,
 turns:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="#2a80c0" ${TPL_O}/><path d="M20 11v9l6 4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M10 14a12 12 0 0 1 5-5" ${TPL_HL('#fff')}/></svg>`,
 energy:`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#3a90f0" ${TPL_O}/><text x="20" y="27" text-anchor="middle" font-family="Georgia" font-weight="700" font-size="19" fill="#fff" stroke="#0a0614" stroke-width=".8">5</text></svg>`,
 card:`<svg viewBox="0 0 40 40"><rect x="9" y="5" width="20" height="28" rx="3" fill="#8a2a2a" ${TPL_O} transform="rotate(-10 19 19)"/><rect x="13" y="7" width="20" height="28" rx="3" fill="#c04040" ${TPL_O}/><rect x="16" y="11" width="14" height="10" rx="1.5" fill="#3a1414"/><path d="M15 9h8" ${TPL_HL('#fff')}/></svg>`,
 eye:`<svg viewBox="0 0 40 40"><path d="M4 20c5-8 10-11 16-11s11 3 16 11c-5 8-10 11-16 11S9 28 4 20z" fill="#e0d4b8" ${TPL_O}/><circle cx="20" cy="20" r="6.5" fill="#c03030" ${TPL_O}/><circle cx="20" cy="20" r="2.6" fill="#0a0614"/></svg>`,
 hover:`<svg viewBox="0 0 40 40"><path d="M12 6l16 13-7 1.6 4 8.4-3.6 1.8-4-8.4-5.4 4.6z" fill="#f0f0f8" ${TPL_O}/></svg>`,
 end:`<svg viewBox="0 0 40 40"><rect x="5" y="12" width="30" height="16" rx="5" fill="#e0a42a" ${TPL_O}/><text x="20" y="24" text-anchor="middle" font-family="Georgia" font-weight="700" font-size="9" fill="#2a1606">END</text><path d="M9 15h10" ${TPL_HL('#fff')}/></svg>`,
 crypt:`<svg viewBox="0 0 30 30"><path d="M4 27V12C4 7 9 3 15 3s11 4 11 9v15z" fill="#4a3e58" ${TPL_O}/><path d="M10 27v-9c0-3 2.2-5 5-5s5 2 5 5v9" fill="#120c1a" ${TPL_O}/></svg>`,
 skull:`<svg viewBox="0 0 24 24"><path d="M12 3c-4.6 0-8 3-8 7.4 0 2.6 1.2 4.4 3 5.4V19h10v-3.2c1.8-1 3-2.8 3-5.4C20 6 16.6 3 12 3z" fill="#e0d8c8" ${TPL_O}/><circle cx="9" cy="11" r="2" fill="#0a0614"/><circle cx="15" cy="11" r="2" fill="#0a0614"/></svg>`,
 clock:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="#d8ccb0" ${TPL_O}/><path d="M12 7v5l3 2" fill="none" stroke="#0a0614" stroke-width="1.8" stroke-linecap="round"/></svg>`,
 /* neu fuer How to play / Lagerfeuer */
 esc:`<svg viewBox="0 0 40 40"><rect x="5" y="10" width="30" height="20" rx="5" fill="#4a3e5c" ${TPL_O}/><rect x="8" y="12.5" width="24" height="13" rx="3" fill="#6a5a7e"/><text x="20" y="22.5" text-anchor="middle" font-family="Georgia" font-weight="700" font-size="9" fill="#f3cd78">Esc</text></svg>`,
 fallen:`<svg viewBox="0 0 40 40"><path d="M10 34V16c0-6 4.5-10 10-10s10 4 10 10v18z" fill="#8a8098" ${TPL_O}/><path d="M20 12v14M14 18h12" stroke="#0a0614" stroke-width="3" stroke-linecap="round"/><path d="M20 12v14M14 18h12" stroke="#e0d8c8" stroke-width="1.4" stroke-linecap="round"/><path d="M6 34h28" ${TPL_O}/><path d="M13 12a8 8 0 0 1 4-4" ${TPL_HL('#fff')}/></svg>`,
 chart:`<svg viewBox="0 0 40 40"><rect x="6" y="22" width="7" height="12" rx="1.5" fill="#e05050" ${TPL_O}/><rect x="16.5" y="13" width="7" height="21" rx="1.5" fill="#4ab0e0" ${TPL_O}/><rect x="27" y="7" width="7" height="27" rx="1.5" fill="#5ad080" ${TPL_O}/><path d="M18.5 15v6" ${TPL_HL('#fff')}/></svg>`,
 crown:`<svg viewBox="0 0 40 40"><path d="M6 30l-1-17 9 7 6-11 6 11 9-7-1 17z" fill="#ffc83a" ${TPL_O}/><rect x="6" y="29" width="28" height="5" rx="1.5" fill="#d89a28" ${TPL_O}/><circle cx="20" cy="22" r="2.4" fill="#e05a8a" ${TPL_O}/><path d="M9 26l-.4-6" ${TPL_HL('#fff')}/></svg>`,
 path:`<svg viewBox="0 0 40 40"><path d="M18 36V6" stroke="#0a0614" stroke-width="4" stroke-linecap="round"/><path d="M18 36V6" stroke="#8a5a30" stroke-width="2"/><path d="M19 8h13l4 4-4 4H19z" fill="#d8b070" ${TPL_O}/><path d="M17 18H6l-4 4 4 4h11z" fill="#b08850" ${TPL_O}/><path d="M22 10.5h7" ${TPL_HL('#fff')}/></svg>`,
 star:`<svg viewBox="0 0 40 40"><path d="M20 4l3.6 11.4L35 16l-9.2 7 3.4 11.4L20 27.6l-9.2 6.8L14.2 23 5 16l11.4-.6z" fill="#ffb0f0" ${TPL_O}/><path d="M20 4l3.6 11.4L35 16" fill="none" stroke="#8ae0ff" stroke-width="1.4" opacity=".7"/><path d="M15 17l3-.2" ${TPL_HL('#fff')}/></svg>`,
 fire:`<svg viewBox="0 0 40 40"><path d="M8 33l24-6M8 27l24 6" stroke="#0a0614" stroke-width="4.4" stroke-linecap="round"/><path d="M8 33l24-6M8 27l24 6" stroke="#8a5a30" stroke-width="2.4" stroke-linecap="round"/><path d="M20 4c2 6 9 9 9 17a9 9 0 0 1-18 0c0-5 4-7 5-11 1.6 2.6 3 3 4-6z" fill="#ff7a1e" ${TPL_O}/><path d="M20 14c1.2 3.6 4.4 5 4.4 9a4.4 4.4 0 0 1-8.8 0c0-3 3-4.4 4.4-9z" fill="#ffd36b"/></svg>`,
 socket:`<svg viewBox="0 0 40 40"><rect x="9" y="4" width="22" height="32" rx="3.5" fill="#3a6ad0" ${TPL_O}/><circle cx="20" cy="27" r="5.5" fill="#1a1424" ${TPL_O}/><path d="M17 26l3-3 3 3-3 3z" fill="#40c0a0" ${TPL_O}/><rect x="13" y="8" width="14" height="10" rx="1.5" fill="#1a2a50"/><path d="M12 7h7" ${TPL_HL('#fff')}/></svg>`,
 specgem:`<svg viewBox="0 0 40 40"><path d="M11 6h18l6 8-15 20L5 14z" fill="#c080ff" ${TPL_O}/><path d="M5 14h30M15 6l5 28 5-28" fill="none" stroke="#0a0614" stroke-width="1"/><circle cx="31" cy="31" r="6" fill="#2a2236" ${TPL_O}/><circle cx="31" cy="29.4" r="1.9" fill="#ffd36b"/><path d="M27.6 34.2c.6-1.8 2-2.6 3.4-2.6s2.8.8 3.4 2.6" fill="#ffd36b"/><path d="M12 8l-3 4" ${TPL_HL('#fff')}/></svg>`,
 fuse:`<svg viewBox="0 0 40 40"><path d="M4 9l3-3h4l3 3-5 6z" fill="#40c0a0" ${TPL_O}/><path d="M4 21l3-3h4l3 3-5 6z" fill="#40c0a0" ${TPL_O}/><path d="M4 33l3-3h4l3 3-5 6z" fill="#40c0a0" ${TPL_O} transform="translate(0 -4)"/><path d="M17 20h6" stroke="#b48ae0" stroke-width="2.4" stroke-linecap="round"/><path d="M22 15l5 5-5 5z" fill="#b48ae0"/><path d="M28 14l3-3h4l3 3-5 7z" fill="#4a8aff" ${TPL_O} transform="translate(-1 3) scale(1)"/></svg>`,
 anvil:`<svg viewBox="0 0 40 40"><path d="M4 12h22c0 4 3 6 10 6v2c-6 0-9 2-11 4v4h4v6H11v-6h4v-4c-2-2-5-4-11-6z" fill="#8a94a8" ${TPL_O}/><path d="M7 14h16" ${TPL_HL('#fff')}/><path d="M27 4l-4 6M31 6l-5 5M33 10l-6 3" stroke="#ffb83a" stroke-width="1.8" stroke-linecap="round"/></svg>`,
 code:`<svg viewBox="0 0 40 40"><rect x="5" y="12" width="9" height="16" rx="2.5" fill="#4a3e5c" ${TPL_O}/><rect x="15.5" y="12" width="9" height="16" rx="2.5" fill="#4a3e5c" ${TPL_O}/><rect x="26" y="12" width="9" height="16" rx="2.5" fill="#4a3e5c" ${TPL_O}/><path d="M7.5 23l2-6 2 6M18 17h4l-4 6h4M28.5 17h4M30.5 17v6" fill="none" stroke="#f3cd78" stroke-width="1.4" stroke-linecap="round"/></svg>`,
 vote:`<svg viewBox="0 0 40 40"><rect x="6" y="18" width="28" height="16" rx="2.5" fill="#8a5a30" ${TPL_O}/><path d="M13 18V6h14v12" fill="#f0e8d8" ${TPL_O}/><path d="M16 12l3 3 6-6" fill="none" stroke="#30a060" stroke-width="2.2" stroke-linecap="round"/><path d="M12 24h16" stroke="#0a0614" stroke-width="2"/></svg>`,
};
window.TPL_ICON = TPL_ICON;
const tplFlame = () => (typeof ACH_FLAME !== 'undefined' ? ACH_FLAME : '');
const tplEsc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
const tplRunes = () => '<div class="tpl-runes"><i></i><b></b><i></i></div>';
const tplSep = t => `<div class="tpl-sep"><i></i><b>${t}</b><i></i></div>`;
const tplChip = (ico, html) => `<span class="tpl-chip">${TPL_ICON[ico] || ''}${html}</span>`;
window.tplRunes = tplRunes; window.tplSep = tplSep; window.tplChip = tplChip;
/* Rahmen anbringen: Klasse, Saeulen, Kopf mit Fackeln um die erste Ueberschrift. Mehrfach aufrufbar (Inhalt wird oft neu gesetzt). */
function tplHead(h, ico){
  if(!h || (h.parentNode && h.parentNode.classList && h.parentNode.classList.contains('tpl-top'))) return h && h.parentNode;
  const top = document.createElement('div'); top.className = 'tpl-top';
  h.parentNode.insertBefore(top, h);
  top.innerHTML = `<i class="tpl-torch">${tplFlame()}</i>`; top.appendChild(h); top.insertAdjacentHTML('beforeend', `<i class="tpl-torch r">${tplFlame()}</i>`);
  if(ico && !h.querySelector('.tpl-hico')) h.insertAdjacentHTML('afterbegin', `<span class="tpl-hico">${TPL_ICON[ico] || ico}</span>`);
  return top;
}
function tplDecorate(box, o = {}){
  if(!box) return box;
  box.classList.add('tpl');
  if(!box.querySelector(':scope > .tpl-pil')) box.insertAdjacentHTML('afterbegin', '<i class="tpl-pil l"></i><i class="tpl-pil r"></i>');
  if(o.head !== false){ const hs = o.heads || [box.querySelector('h1, h2')]; hs.forEach(h => { if(h) tplHead(h, o.ico); }); }
  return box;
}
window.tplDecorate = tplDecorate; window.tplHead = tplHead;
/* Taste/Steinklick: sehr leise, tief (kein heller Ton) */
function tplSnd(k){
  try { if(typeof achOff === 'function' && achOff()) return; const A = AUDIO.state; if(!A || !A.ctx || !A.g || !A.g.sfx) return;
    const c = A.ctx, t = c.currentTime + .005, out = A.g.sfx;
    if(k === 'stone'){
      const n = Math.floor(c.sampleRate * .05), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for(let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
      const s = c.createBufferSource(), lp = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; lp.type = 'lowpass'; lp.frequency.value = 900;
      g.gain.value = .05; s.connect(lp); lp.connect(g); g.connect(out); s.start(t);
      const o = c.createOscillator(), g2 = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(120, t + .08);
      g2.gain.setValueAtTime(.0001, t); g2.gain.linearRampToValueAtTime(.022, t + .006); g2.gain.exponentialRampToValueAtTime(.0001, t + .1); o.connect(g2); g2.connect(out); o.start(t); o.stop(t + .12);
    }
  } catch(e){}
}
/* Code-Anzeige als Runensteine (Text bleibt gleich, nur in einzelne Steine aufgeteilt) */
function tplCodeRunes(root){
  try { (root || document).querySelectorAll('.code:not(.tpl-code)').forEach(el => {
    const t = (el.textContent || '').trim(); if(!t || t.length > 8 || el.children.length) return;
    el.classList.add('tpl-code'); el.innerHTML = [...t].map(ch => `<b class="tpl-rune">${tplEsc(ch)}</b>`).join(''); }); } catch(e){}
}

