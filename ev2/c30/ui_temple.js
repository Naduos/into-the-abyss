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

/* ---------- 1. Pausenmenue / Optionen / Players / Bestaetigung (#menu) ---------- */
const TPL_PAUSE = {glossBtn:['book', 'Cards, gems and status effects'], mOptions:['gear', 'Speed, effects, display, audio'], mPlayersBtn:['players', 'Let friends join this run'],
  mRestart:['restart', 'Same heroes, new start'], mQuit:['door', '']};
function tplBtnHTML(b, ico, label, sub, key){
  b.innerHTML = `<span class="tpl-ico">${TPL_ICON[ico] || ''}</span><span class="tpl-l">${tplEsc(label)}${sub != null ? `<small>${tplEsc(sub)}</small>` : ''}</span>${key ? `<span class="tpl-k">${key}</span>` : ''}`;
}
function tplMenuInit(){
  const mp = document.querySelector('#menu .mpanel'); if(!mp || mp._tpl) return; mp._tpl = 1;
  tplDecorate(mp, {head:false});
  ['#mTitle', '#mPlayers > h1', '#mOpts > h1', '#mcTitle'].forEach(s => { const h = document.querySelector(s); if(h) tplHead(h); });
  const mm = document.getElementById('mMain'); if(!mm) return;
  const info = document.createElement('div'); info.className = 'tpl-info'; info.id = 'tplPauseInfo';
  const top = mm.querySelector('.tpl-top'); top.after(info);
  const list = document.createElement('div'); list.className = 'tpl-list'; info.after(list);
  const res = document.createElement('button'); res.id = 'mResume'; res.className = 'mbtn b-no tpl-btn gold'; tplBtnHTML(res, 'play', 'Resume', 'Back to the fight', 'Esc');
  res.addEventListener('click', ev => { ev.stopPropagation(); closeMenu(); });
  list.appendChild(res);
  ['glossBtn', 'mOptions', 'mPlayersBtn'].forEach(id => { const b = document.getElementById(id); if(b) list.appendChild(b); });
  const sep = document.createElement('div'); sep.className = 'tpl-sep'; sep.id = 'tplRunSep'; sep.innerHTML = '<i></i><b>Run</b><i></i>'; list.appendChild(sep);
  ['mRestart', 'mQuit'].forEach(id => { const b = document.getElementById(id); if(b) list.appendChild(b); });
  Object.keys(TPL_PAUSE).forEach(id => { const b = document.getElementById(id); if(!b) return; b.classList.add('tpl-btn'); if(id === 'mQuit') b.classList.add('red'); if(id === 'mRestart') b.classList.add('mute');
    tplBtnHTML(b, TPL_PAUSE[id][0], id === 'mQuit' ? 'Quit Run' : b.textContent.trim(), TPL_PAUSE[id][1]); });
  /* Optionen: Gruppen, Symbole, Diagnose als kleiner Link */
  const op = document.getElementById('mOpts');
  if(op){
    const row = id => { const x = document.getElementById(id); return x && x.closest('.orow'); };
    const ico = {optSpeed:'speed', optKeys:'key', optAutoHero:'key', optEndAsk:'key', optReopen:'key', optShake:'shake', optFlash:'bolt', optDisplay:'screen', optVol:'vol', optMusic:'music', optSfx:'sfx', optCrash:'log'};
    Object.keys(ico).forEach(id => { const r = row(id); if(r){ const s = r.querySelector(':scope > span'); if(s && !s.querySelector('.tpl-oi')) s.insertAdjacentHTML('afterbegin', `<i class="tpl-oi">${TPL_ICON[ico[id]]}</i>`); } });
    const back = document.getElementById('mBack'), groups = [['Gameplay', ['optSpeed', 'optKeys', 'optAutoHero', 'optEndAsk', 'optReopen']], ['Effects', ['optShake', 'optFlash', 'optDisplay']], ['Audio', ['optVol', 'optMusic', 'optSfx']], ['Diagnostics', ['optCrash']]];
    const runes = document.createElement('div'); runes.innerHTML = tplRunes(); op.querySelector('.tpl-top').after(runes.firstChild);
    groups.forEach(([t, ids]) => { const s = document.createElement('div'); s.innerHTML = tplSep(t); op.insertBefore(s.firstChild, back); ids.forEach(id => { const r = row(id); if(r) op.insertBefore(r, back); }); });
    const lg = row('optLog'); if(lg){ lg.classList.add('tpl-diag'); op.insertBefore(lg, back); const b = document.getElementById('optLog'); if(b && !b.querySelector('.tpl-oi')){ b.innerHTML = `<i class="tpl-oi">${TPL_ICON.log}</i>Save diagnostics log`; } }
  }
}
function tplPauseInfo(){
  try {
    const box = document.getElementById('tplPauseInfo'); if(!box) return;
    const run = !!S.runActive, res = document.getElementById('mResume'), sep = document.getElementById('tplRunSep');
    if(res){ res.style.display = run ? '' : 'none'; const sm = res.querySelector('small'); if(sm) sm.textContent = S.phase === 'hero' || S.phase === 'enemy' ? 'Back to the fight' : 'Back to the game'; }
    const vis = id => { const b = document.getElementById(id); return b && b.style.display !== 'none'; };
    if(sep) sep.style.display = vis('mRestart') || vis('mQuit') ? '' : 'none';
    const q = document.getElementById('mQuit'), qs = q && q.querySelector('small');
    if(qs) qs.textContent = !run ? 'Back to the title screen' : S.mode === 'guest' ? 'Leave the co-op game' : 'Your run is saved';
    const pl = document.getElementById('mPlayersBtn'), ps = pl && pl.querySelector('small');
    if(ps) ps.textContent = S.mode === 'host' ? 'Code and hero control' : 'Let friends join this run';
    if(!run){ box.innerHTML = tplRunes(); return; }
    const b = (typeof BIOMES !== 'undefined' && BIOMES[S.biome]) || null, total = typeof ROOMS_PER_RUN !== 'undefined' ? ROOMS_PER_RUN : 40;
    const chips = [];
    try { const I = diffRunInfo(); chips.push(tplChip('skull', `${tplEsc(I.name)} ×${I.fac}`)); } catch(e){}
    try { if(S.rs && typeof rsFmtTime === 'function') chips.push(tplChip('clock', rsFmtTime(S.rs.ms || 0))); } catch(e){}
    try { const h = (typeof viewHero === 'function' && viewHero()) || heroList()[0]; if(h) chips.push(tplChip('gold', `${h.gold || 0} Gold`)); } catch(e){}
    box.innerHTML = `<div class="tpl-sub">${b ? `<b style="color:${b.color || '#f3cd78'}">${tplEsc(b.name)}</b>, ` : ''}Room ${S.room || 1} of ${total}</div>
      ${chips.length ? `<div class="tpl-chips">${chips.join('')}</div>` : ''}${tplRunes()}`;
  } catch(e){ console.warn('tpl pause', e); }
}
function tplMenuAnim(){ const mp = document.querySelector('#menu .mpanel'); if(!mp) return; mp.classList.remove('tpl-in'); void mp.offsetWidth; mp.classList.add('tpl-in'); }
{ const _om = openMenu; openMenu = function(){ const was = typeof menuOpen === 'function' && menuOpen(); const r = _om.apply(this, arguments);
    try { tplMenuInit(); tplPauseInfo(); if(!was && menuOpen()) tplMenuAnim(); } catch(e){ console.warn('tpl menu', e); } return r; }; }
{ const _mp = menuPage; menuPage = function(id){ const r = _mp.apply(this, arguments);
    try { tplMenuInit(); const mp = document.querySelector('#menu .mpanel'); if(mp) mp.classList.toggle('tpl-opts', id === '#mOpts'); if(id === '#mMain') tplPauseInfo(); } catch(e){} return r; }; }
{ const _rp = renderPlayersPage; renderPlayersPage = function(){ const r = _rp.apply(this, arguments); try { tplCodeRunes(document.getElementById('mPlayersBody')); } catch(e){} return r; }; }
/* 02.01. Nutzer: Optionen aus dem Hauptmenue -> Back und Esc schliessen sie, statt das Pausenmenue zu zeigen. Im Run geht es wie gehabt eine Ebene zurueck */
const tplOptsSolo = () => !S.runActive && menuOpen() && document.getElementById('mOpts').style.display !== 'none';
{ const _mb = menuBack; menuBack = function(){ return tplOptsSolo() ? closeMenu() : _mb.apply(this, arguments); }; }
document.getElementById('mBack').addEventListener('click', ev => { if(tplOptsSolo()){ ev.stopImmediatePropagation(); ev.preventDefault(); closeMenu(); } }, true);
try { tplMenuInit(); } catch(e){ console.warn('tpl menu init', e); }

/* ---------- 2. Overlay-Panel (#panel): jeder Inhalt bekommt den Tempel-Rahmen ---------- */
{ const _so = showOverlay; showOverlay = function(html){
    const ov = document.getElementById('overlay'), was = !!(ov && ov.classList.contains('show'));
    const r = _so.apply(this, arguments);
    try {
      const p = document.getElementById('panel');
      if(p && ov && ov.classList.contains('show')){
        p.classList.remove('tpl-join', 'tpl-tut', 'tpl-rew');
        tplDecorate(p); tplCodeRunes(p);
        if(!was){ p.classList.remove('tpl-in'); void p.offsetWidth; p.classList.add('tpl-in'); }
      }
    } catch(e){ console.warn('tpl overlay', e); }
    return r; }; }

/* ---------- 3. Join Co-op: 4 Runensteine als Eingabe (das echte Eingabefeld liegt unsichtbar darueber) ---------- */
{ const _rj = renderJoin; renderJoin = function(){
    const r = _rj.apply(this, arguments);
    try {
      const p = document.getElementById('panel'), inp = document.getElementById('codeIn'); if(!p || !inp) return r;
      p.classList.add('tpl-join');
      const h = p.querySelector('.tpl-top h1'); if(h && !h.querySelector('.tpl-hico')) h.insertAdjacentHTML('afterbegin', `<span class="tpl-hico">${TPL_ICON.portal}</span>`);
      const sub = [...p.querySelectorAll(':scope > p')].find(x => /Enter the code/.test(x.textContent)); if(sub){ sub.textContent = 'Enter the code your host sees.'; sub.insertAdjacentHTML('afterend', tplRunes()); }
      if(inp.classList.contains('ipin')) return r;   // exe: Adresse statt Code, Feld bleibt sichtbar
      const wrap = document.createElement('div'); wrap.className = 'tpl-runes4';
      wrap.innerHTML = [0, 1, 2, 3].map(() => '<span class="tpl-rune"><i class="tpl-gl"></i><b class="tpl-ch"></b></span>').join('');
      inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp);
      wrap.insertAdjacentHTML('afterend', `<div class="tpl-hint">Letters only, the code is not case sensitive.</div>
        <div class="tpl-chips">${tplChip('players', 'Up to 4 heroes')}${tplChip('gem', 'Your own gems and gold')}</div>`);
      const R = [...wrap.querySelectorAll('.tpl-rune')]; let last = '';
      const draw = () => { const v = (inp.value || '').toUpperCase().slice(0, 4);
        R.forEach((el, i) => { const ch = v[i] || ''; const b = el.querySelector('.tpl-ch'); if(b.textContent !== ch){ b.textContent = ch; if(ch && i >= last.length){ el.classList.remove('eng'); void el.offsetWidth; el.classList.add('eng'); } }
          el.classList.toggle('cur', i === Math.min(v.length, 3) && v.length < 4); });
        if(v.length > last.length) tplSnd('stone'); last = v; };
      inp.addEventListener('input', draw); inp.addEventListener('focus', () => wrap.classList.add('foc')); inp.addEventListener('blur', () => wrap.classList.remove('foc'));
      wrap.addEventListener('mousedown', ev => { ev.preventDefault(); inp.focus(); });
      inp.focus(); if(document.activeElement === inp) wrap.classList.add('foc');
      draw();
    } catch(e){ console.warn('tpl join', e); }
    return r; }; }

/* ---------- 4. How to play: Reiter mit Kacheln (alle Inhalte der alten Textseite bleiben erhalten) ---------- */
const TPL_K = t => `<span class="tpl-key">${t}</span>`;
const TPL_TUT = [
  {t:'Basics', tiles:[
    ['goal', 'The goal', 'Cross <b>4 biomes</b> of 10 rooms each with 1 to 4 heroes. A <b>boss</b> waits at the end of every biome, and every biome has its own Affix.'],
    ['turns', 'Turns', `All heroes act <b>at the same time</b>, then the enemies move. Switch heroes with the buttons or ${TPL_K('Tab')}.`],
    ['energy', 'Energy', 'Each hero gets <b>5 Energy</b> and draws <b>5 cards</b>. Unspent Energy is saved, up to 10.'],
    ['card', 'Play a card', `Click it or drag it onto the target. Keys ${TPL_K('1')} to ${TPL_K('9')}, ${TPL_K('0')} for the 10th card. Cards marked <i>Any hero</i> can target an ally.`],
    ['eye', 'Read the enemy', 'The icon above an enemy shows its <b>next move</b>. Kill healers and buffers first.'],
    ['hover', 'Hover for details', 'Hover a card in your hand to see its mechanics. Hover any icon (statuses, intents, Energy) to see what it does.']],
   flow:true},
  {t:'Combat', tiles:[
    ['end', 'End your turn', `Button bottom right or ${TPL_K('Space')}. Unused cards are discarded.`],
    ['esc', 'Cancel and menu', `${TPL_K('Right-click')} or ${TPL_K('Esc')} cancels a selection. ${TPL_K('Esc')} opens the menu.`],
    ['fallen', 'Fallen heroes', 'If one hero falls, the others fight on. Fallen heroes return after the fight.'],
    ['chart', 'Stats', 'The <b>Stats</b> in the top bar show damage, healing, Block and buffs per hero, for this fight or the whole run.'],
    ['crown', 'Specializations', 'Every class has 3, each with its own passive, starting deck and Legendary cards.'],
    ['goal', 'After a boss', 'After each boss you may <b>end the run</b> with your victory or go deeper.']]},
  {t:'After a fight', tiles:[
    ['card', 'Pick a card', 'Choose one of the offered cards, or <b>skip</b> it for a Reroll Token.'],
    ['gem', 'Get a gem', 'Every victory also gives a <b>gem</b> to socket into your cards.'],
    ['path', 'Choose your path', 'After every room choose where to go: fights, elites, campfires, shops or events.'],
    ['fire', 'Campfires', 'Rest at a campfire to <b>heal</b>, <b>upgrade</b> a card or unsocket gems.'],
    ['star', 'Foil cards', `Foil cards (3%) glitter and have <b>+50% base values</b>. ${TPL_K('Right-click')} any card, anywhere, to see its upgrade and Foil version.`]]},
  {t:'Gems', tiles:[
    ['socket', 'Sockets', 'Socket gems into cards. Common cards have <b>1 slot</b>, each higher rarity 1 more.'],
    ['specgem', 'Specialization gems', 'Specialization gems only fit your own spec.'],
    ['fuse', 'Fuse gems', 'Pick <b>3 gems of the same rarity</b> to make <b>1 gem of the next rarity</b>. The new gem always fits a card in your deck. 3 identical gems keep their type.'],
    ['fire', 'Unsocket', 'At a campfire you can take gems out of your cards again.']]},
  {t:'Co-op', tiles:[
    ['portal', 'Host a game', 'Host a game and share the code. Everyone plays their own hero at the same time.'],
    ['code', 'Join', 'Click <b>Join Co-op</b> and enter the code your host sees.'],
    ['players', 'Join a running run', 'The host opens the run under <b>Players</b>. Friends catch up automatically.'],
    ['crown', 'Hero control', 'The host decides which heroes each player controls.']]},
];
const TUT = {i:0};
function tplTutPage(){
  const p = document.getElementById('panel'); if(!p) return;
  const pg = p.querySelector('.tpl-tpage'), T = TPL_TUT[TUT.i]; if(!pg || !T) return;
  const tile = ([ico, h, txt]) => `<div class="tpl-tt"><span class="tpl-ti">${TPL_ICON[ico]}</span><div><h3>${h}</h3><p>${txt}</p></div></div>`;
  const flow = T.flow ? `${tplSep('One round')}<div class="tpl-flow tpl-stag">
      <div class="tpl-fs"><span class="tpl-ti">${TPL_ICON.card}</span><b>Draw 5</b><small>every hero</small></div><i class="tpl-ar"></i>
      <div class="tpl-fs"><span class="tpl-ti">${TPL_ICON.energy}</span><b>Play cards</b><small>spend Energy</small></div><i class="tpl-ar"></i>
      <div class="tpl-fs"><span class="tpl-ti">${TPL_ICON.end}</span><b>End turn</b><small>${TPL_K('Space')}</small></div><i class="tpl-ar"></i>
      <div class="tpl-fs"><span class="tpl-ti">${TPL_ICON.eye}</span><b>Enemies act</b><small>as their intents showed</small></div></div>` : '';
  pg.innerHTML = `<div class="tpl-tgrid tpl-stag">${T.tiles.map(tile).join('')}</div>${flow}`;
  pg.querySelectorAll('.tpl-stag').forEach(g => [...g.children].forEach((c, i) => { c.style.animationDelay = (i * 40) + 'ms'; }));
  const tabs = [...p.querySelectorAll('.tpl-tabs button')]; tabs.forEach((b, i) => b.classList.toggle('on', i === TUT.i));
  const bar = p.querySelector('.tpl-tbar'), on = tabs[TUT.i];
  if(bar && on){ bar.style.width = '100px'; bar.style.transform = `translateX(${on.offsetLeft}px) scaleX(${on.offsetWidth / 100})`; }
  p.querySelectorAll('.tpl-dots i').forEach((d, i) => d.classList.toggle('on', i === TUT.i));
  const nx = document.getElementById('tutNext'); if(nx) nx.textContent = TUT.i < TPL_TUT.length - 1 ? 'Next' : 'Done';
}
showTutorial = function(){
  TUT.i = 0;
  showOverlay(`<h1>How to Play</h1>${tplRunes()}
    <div class="tpl-tabs"><i class="tpl-tbar"></i>${TPL_TUT.map((T, i) => `<button class="b-no" data-i="${i}">${T.t}</button>`).join('')}</div>
    <div class="tpl-tpage"></div>
    <div class="tpl-dots">${TPL_TUT.map((T, i) => `<i data-i="${i}" title="${T.t}"></i>`).join('')}</div>
    <div class="mrow"><button class="mbtn b-sec" id="ovBtn">Back</button><button class="mbtn b-pri" id="tutNext">Next</button></div>`, () => hideOverlay(), true);
  try {
    const p = document.getElementById('panel'); p.classList.add('tpl-tut');
    const h = p.querySelector('.tpl-top h1'); if(h && !h.querySelector('.tpl-hico')) h.insertAdjacentHTML('afterbegin', `<span class="tpl-hico">${TPL_ICON.book}</span>`);
    const go = i => { TUT.i = Math.max(0, Math.min(TPL_TUT.length - 1, i)); tplTutPage(); };
    p.querySelectorAll('.tpl-tabs button, .tpl-dots i').forEach(b => b.addEventListener('click', ev => { ev.stopPropagation(); go(+b.dataset.i); }));
    const nx = document.getElementById('tutNext'); if(nx) nx.onclick = ev => { ev.stopPropagation(); if(TUT.i < TPL_TUT.length - 1) go(TUT.i + 1); else hideOverlay(); };
    tplTutPage(); requestAnimationFrame(tplTutPage);
  } catch(e){ console.warn('tpl tutorial', e); }
};
/* Pfeiltasten blaettern die Seiten (nur solange How to play offen ist) */
document.addEventListener('keydown', ev => { try {
  const p = document.getElementById('panel'), ov = document.getElementById('overlay');
  if(!p || !p.classList.contains('tpl-tut') || !ov || !ov.classList.contains('show')) return;
  if(ev.key === 'ArrowRight' || ev.key === 'ArrowLeft'){ ev.preventDefault(); ev.stopPropagation(); TUT.i = Math.max(0, Math.min(TPL_TUT.length - 1, TUT.i + (ev.key === 'ArrowRight' ? 1 : -1))); tplTutPage(); }
} catch(e){} }, true);

/* ---------- 5. Kartenbelohnung nach dem Sieg ---------- */
/* Extra-Beute steht nur als Name in p.bonus (geht so auch an Gaeste): daraus wieder der Edelstein fuer Symbol und Hover-Text (02.01. Nutzer) */
function tplGemOf(t){ for(const fleeting of [false, true]) for(const type in GEM_TYPES) for(let tier = 1; tier <= 6; tier++){ const g = {id:'bonus', type, tier}; if(fleeting) g.fleeting = true; if(gemTitle(g) === t) return g; }
  for(const type in RUNE_TYPES) if(RUNE_TYPES[type].name === t) return {id:'bonus', type, rune:true}; return null; }
{ const _sr = showReward; showReward = function(h, p){
    const r = _sr.apply(this, arguments);
    try {
      const pan = document.getElementById('panel'), box = document.getElementById('reward'); if(!pan || !box || !p || p.fell) return r;
      pan.classList.add('tpl-rew');
      const hd = pan.querySelector('.tpl-top h1'); if(hd && !hd.querySelector('.tpl-hico')) hd.insertAdjacentHTML('afterbegin', `<span class="tpl-hico" style="width:38px;height:38px">${TPL_ICON.swords}</span>`);
      if(!pan.querySelector('.tpl-rays')) pan.insertAdjacentHTML('afterbegin', '<div class="tpl-rays"></div>');
      /* Beute als Chips (gleiche Werte wie zuvor im Satz) */
      const loot = [...pan.querySelectorAll(':scope > p')].find(x => x.querySelector('.goldtxt'));
      if(loot){ const chips = [tplChip('gold', `+${p.gold} Gold`)];
        const gB = (p.bonus || []).map(tplGemOf); (p.bonus || []).forEach((b, i) => chips.push(gB[i] ? `<span class="tpl-chip tpl-cg" data-tip="${tplEsc(b)}" data-b="${i}" style="--gc:${gemColor(gB[i])}">${gemSVG(gB[i], 18)}${tplEsc(b)}</span>` : tplChip('star', tplEsc(b))));
        if(p.gem && !p.gemsDone) chips.push(tplChip('gem', 'Gem next'));
        const d = document.createElement('div'); d.className = 'tpl-loot'; d.innerHTML = chips.join(''); d.querySelectorAll('.tpl-cg').forEach(e => { e._tipHtml = `<div class="shx-tipgem">${gemTileHTML(gB[+e.dataset.b])}</div>`; }); loot.replaceWith(d); }
      const ch = [...pan.querySelectorAll(':scope > p')].find(x => /Choose a card/.test(x.textContent));
      if(ch){ const d = document.createElement('div'); d.innerHTML = tplSep('Choose a card'); ch.replaceWith(d.firstChild); }
      /* Karten auf Sockeln, Seltenheit als Schein und Schriftzug */
      /* verdeckte Belohnung (Kartenruecken): Seltenheit erst nach dem Aufdecken zeigen */
      const rar = (w, i) => { const key = p.cards[i], rr = key && CARDS[key] ? CARDS[key].rarity : 'common', R = RARITY[rr] || RARITY.common, hid = w.classList.contains('cb-covered');
        w.style.setProperty('--rc', hid ? '#6a5a7a' : R.color); const rn = w.querySelector('.tpl-rar .tpl-rn'); if(rn) rn.textContent = hid ? '?' : R.name;
        const g = w.querySelector('.tpl-pg'); if(g && !hid && g._hid){ g._hid = 0; g.style.animationDelay = '0ms'; g.style.animation = 'none'; void g.offsetWidth; g.style.animation = ''; } if(g && hid) g._hid = 1; };
      [...box.children].forEach((w, i) => {
        w.classList.add('tpl-ped'); w.style.animationDelay = (120 + i * 110) + 'ms';
        if(!w.querySelector('.tpl-ps')){ w.insertAdjacentHTML('beforeend', '<i class="tpl-pg"></i>');
          const lab = w.querySelector('.rlabel'); const ps = document.createElement('i'); ps.className = 'tpl-ps';
          const rn = document.createElement('div'); rn.className = 'tpl-rar'; rn.innerHTML = '<span class="tpl-rn"></span>';
          /* Foil hinter die Seltenheit in dieselbe Zeile, damit die Karte nicht hoeher steht */
          const ft = lab && lab.querySelector('.foiltxt'); if(ft){ rn.appendChild(document.createTextNode(' ')); rn.appendChild(ft); lab.remove(); }
          if(lab && lab.isConnected) w.insertBefore(ps, lab); else w.appendChild(ps); ps.after(rn); }
        const g = w.querySelector('.tpl-pg'); if(g) g.style.animationDelay = (420 + i * 110) + 'ms';
        rar(w, i); if(w.classList.contains('cb-covered')) new MutationObserver((ms, ob) => { rar(w, i); if(!w.classList.contains('cb-covered')) ob.disconnect(); }).observe(w, {attributes:true, attributeFilter:['class']}); });
      const sk = document.getElementById('ovBtn'); if(sk && sk.classList.contains('skip') && !sk.querySelector('.tpl-ico')){
        const sm = sk.querySelector('small'), lab = (sk.firstChild && sk.firstChild.nodeType === 3 ? sk.firstChild.textContent : 'Skip').trim();
        sk.classList.add('tpl-btn', 'c'); sk.innerHTML = `<span class="tpl-ico">${TPL_ICON.token}</span><span class="tpl-l">${tplEsc(lab)}${sm ? sm.outerHTML : ''}</span>`; }
      const rb = document.getElementById('rerollBtn'); if(rb && !rb.querySelector('.tpl-ico')){
        const sm = rb.querySelector('small'), lab = (rb.firstChild && rb.firstChild.nodeType === 3 ? rb.firstChild.textContent : 'Reroll').trim();
        rb.classList.add('tpl-btn', 'c'); rb.innerHTML = `<span class="tpl-ico">${TPL_ICON.restart}</span><span class="tpl-l">${tplEsc(lab)}${sm ? sm.outerHTML : ''}</span>`; }
    } catch(e){ console.warn('tpl reward', e); }
    return r; }; }

/* ---------- 6. Speicherplaetze und Bestaetigungen (.c3conf-box) ---------- */
const TPL_ROM = ['I', 'II', 'III', 'IV', 'V', 'VI'];
function tplSlots(box){
  try {
    const L = c3SlotList(), total = typeof ROOMS_PER_RUN !== 'undefined' ? ROOMS_PER_RUN : 40, per = typeof BOSS_EVERY !== 'undefined' ? BOSS_EVERY : 10;
    const h2 = box.querySelector('.tpl-top h2'); if(h2 && !h2.querySelector('.tpl-hico')) h2.insertAdjacentHTML('afterbegin', `<span class="tpl-hico" style="width:28px;height:28px">${TPL_ICON.crypt}</span>`);
    const sub = box.querySelector(':scope > p'); if(sub && !sub.classList.contains('tpl-sub')){ sub.classList.add('tpl-sub'); sub.insertAdjacentHTML('afterend', tplRunes()); }
    box.querySelectorAll('.c3slot').forEach(t => {
      if(t._tpl) return; t._tpl = 1;
      const n = +t.dataset.n, sv = (L[n - 1] || {}).sv, num = `<span class="tpl-num">${TPL_ROM[n - 1] || n}</span>`;
      const lbl = t.querySelector('.c3s-n'); if(lbl) lbl.remove();
      if(!sv){ const e = t.querySelector('.c3s-empty'), txt = e ? e.textContent : 'Empty';
        t.innerHTML = `${num}<span class="tpl-candle">${TPL_ICON.candle}<i class="tpl-cg"></i><i class="tpl-cf">${TPL_ICON.cflame}</i></span><div class="tpl-et">${tplEsc(/start here/.test(txt) ? 'Empty' : txt)}</div><div class="tpl-es">${/start here/.test(txt) ? 'Start your new run here' : 'No run in this crypt'}</div>`;
        return; }
      t.classList.add('on'); t.insertAdjacentHTML('afterbegin', num);
      const bi = sv.biome && BIOMES[sv.biome], room = sv.room || 1;
      const rm = t.querySelector('.c3s-room');
      if(rm){ const prog = [0, 1, 2, 3].map(k => { const f = Math.max(0, Math.min(per, room - k * per)); return `<i><b style="width:${f / per * 100}%"></b></i>`; }).join('');
        rm.outerHTML = `<i class="tpl-plinth"></i>${bi ? `<div class="tpl-bi" style="color:${bi.color || '#f3cd78'};text-shadow:0 0 10px ${bi.glow || 'transparent'}">${tplEsc(bi.name)}</div>` : ''}
          <div class="tpl-room">Room ${room} of ${total}, ${sv.coop ? 'Co-op' : 'Solo'}</div><div class="tpl-prog">${prog}</div>
          <div class="tpl-chips">${tplChip('players', `${(sv.heroes || []).length} hero${(sv.heroes || []).length === 1 ? '' : 'es'}`)}${tplChip('goal', `Biome ${Math.min(4, Math.max(1, Math.ceil(room / per)))} of 4`)}</div>`; }
      const mt = t.querySelector('.c3s-meta'); if(mt){ const d = new Date(sv.at || 0), pd = x => String(x).padStart(2, '0'); mt.textContent = `Saved ${pd(d.getDate())}.${pd(d.getMonth() + 1)}. at ${pd(d.getHours())}:${pd(d.getMinutes())}`; }
    });
  } catch(e){ console.warn('tpl slots', e); }
}
function tplConf(o){
  try {
    const box = o.querySelector('.c3conf-box'); if(!box) return;
    if(!box._tplIn){ box._tplIn = 1; box.classList.add('tpl-in'); }
    tplDecorate(box);
    if(box.classList.contains('c3slots-box')) tplSlots(box);
  } catch(e){ console.warn('tpl conf', e); }
}
try {
  new MutationObserver(ms => { for(const m of ms) for(const n of m.addedNodes) if(n.nodeType === 1 && n.classList && n.classList.contains('c3conf')){
    tplConf(n); new MutationObserver(() => tplConf(n)).observe(n, {childList:true}); } }).observe(document.body, {childList:true});
} catch(e){}

/* ---------- 7. Inventar (Viewer): Tempel, Helden-Reiter, Geldbeutel, Gem-Beutel, Passiv, Deck mit Typ-Zaehlern ---------- */
const TPL_TYPE = {attack:['Attack', '#ff6a5a'], skill:['Skill', '#c080ff'], block:['Block', '#5aa8ff'], buff:[TYPE_NAME.buff, '#ffd36b']};   // nicht als Text: die Umbenennung Power -> Might in c30.py traefe ihn
function tplViewerDeco(){
  const vp = document.querySelector('#viewer .vpanel'); if(!vp || vp._tpl) return; vp._tpl = 1;
  vp.insertAdjacentHTML('afterbegin', '<i class="tpl-pil l tpl-deco"></i><i class="tpl-pil r tpl-deco"></i>');
  const t = document.getElementById('vTitle'); if(!t) return;
  t.insertAdjacentHTML('beforebegin', `<i class="tpl-torch tpl-deco">${tplFlame()}</i>`); t.insertAdjacentHTML('afterend', `<i class="tpl-torch r tpl-deco">${tplFlame()}</i>`);
}
/* 13.12.: showInventory läuft bei jedem refreshUI/updateCounters (jede eigene oder fremde Aktion, Koop-Sync, Gold, HP) und baute das ganze
   Inventar neu – Deck und linke Spalte sprangen dabei nach oben. Jetzt wird bei offenem Inventar in ein verstecktes Ersatz-Raster gebaut:
   gleicher Held und unveränderter Inhalt -> das sichtbare Raster bleibt unangetastet (Scroll, Hover, keine Einblendung); sonst wird der neue
   Inhalt übernommen und die Scrollposition je Bereich wiederhergestellt. Reine Darstellung, kein Zustand. */
const TPL_INV_SC = ['.tpl-deck', '.tpl-left', '.tpl-gems', '.tpl-pas'];
const tplInvSig = g => svgSig(g.innerHTML).replace(/animation-delay:[^;"]*;?/g, '');
{ const _si = showInventory; showInventory = function(){
    const v = document.getElementById('viewer'), real = document.getElementById('vGrid'), was = !!(v && real && v.classList.contains('show') && v.classList.contains('tpl-inv'));
    let tmp = null;
    if(was){ tmp = document.createElement('div'); tmp.id = 'vGrid'; tmp.className = real.className; tmp.style.display = 'none'; real.id = 'vGrid_keep'; real.after(tmp); }
    let r, res = null;
    try { r = _si.apply(this, arguments); res = tplInvBuild(v, was, real); }
    finally {
      if(tmp){ tmp.remove(); real.id = 'vGrid';
        if((res && res.keep) || (!res && !tmp.firstChild)){}      // unverändert (oder nichts gebaut): sichtbares Raster bleibt stehen
        else { const sc = {}; TPL_INV_SC.forEach(s => { const e = real.querySelector(s); if(e) sc[s] = e.scrollTop; });
          const g0 = real.scrollTop; real.replaceChildren(...tmp.childNodes);
          if(res && res.same){ TPL_INV_SC.forEach(s => { const e = real.querySelector(s); if(e && sc[s]) e.scrollTop = sc[s]; }); real.scrollTop = g0; } } }
      if(real){ if(res){ real._tplHero = res.hero; real._tplSig = res.sig; } else real._tplHero = real._tplSig = null; }
    }
    return r; }; }
function tplInvBuild(v, was, real){
    try {
      const g = document.getElementById('vGrid'); if(!v || !g || !v.classList.contains('show') || !INV.open) return null;
      const h = S.heroes[INV.id]; if(!h) return null;
      tplViewerDeco(); v.classList.add('tpl-inv');
      const vp = v.querySelector('.vpanel'); vp.classList.add('tpl');
      const tt = document.getElementById('vTitle'); tt.textContent = 'Inventory'; tt.classList.add('tpl-vt');
      const note = document.getElementById('vNote'); if(note) note.textContent = mine(h.id) ? (heroList().length > 1 ? '' : h.name) : `${h.name} belongs to ${pName(S.roles[h.id])}, view only.`;
      const kids = [...g.children], tabs = kids.find(x => x.classList.contains('inv-tabs')), gold = kids.find(x => x.classList.contains('bag-gold'));
      const cards = kids.filter(x => !x.classList.contains('inv-tabs') && !x.classList.contains('bag-gold') && !x.classList.contains('ghead') && !x.classList.contains('vsec') && !x.classList.contains('vempty') && !x.classList.contains('gemtile') && !x.classList.contains('gunk'));
      const gems = kids.filter(x => x.classList.contains('gemtile') || x.classList.contains('gunk'));
      const cnt = {}; h.deck.forEach(c => { const t = (CARDS[c.key] || {}).type; if(t) cnt[t] = (cnt[t] || 0) + 1; });
      const counters = Object.keys(TPL_TYPE).filter(k => cnt[k]).map(k => { const [n, c] = TPL_TYPE[k]; return `<span style="color:${c};border-color:${c}55;background:${c}14">${cnt[k]} ${n}</span>`; }).join('');
      let sp = null; try { sp = (SPECS[clsOf(h.id)] || []).find(x => x.id === h.spec); } catch(e){}
      const cols = document.createElement('div'); cols.className = 'tpl-cols';
      cols.innerHTML = `<div class="tpl-left"><div class="tpl-pan tpl-purse"><h4>Purse</h4></div>
        <div class="tpl-pan"><h4>Gem Bag <span style="color:#9a8cb0;letter-spacing:1px">(${(() => { const rn = h.gems.filter(x => x && x.rune).length; return rn ? `${h.gems.length - rn} gem${h.gems.length - rn === 1 ? '' : 's'}, ${rn} rune${rn === 1 ? '' : 's'}` : h.gems.length; })()})</span></h4><div class="tpl-gems"></div></div>
        ${sp && sp.passive ? `<div class="tpl-pan tpl-pas"><h4>Passive</h4><p>${sp.passiveName ? `<b>${sp.passiveName}</b><br>` : ''}${sp.passive}</p></div>` : ''}</div>
        <div class="tpl-pan tpl-deckp"><div class="tpl-dh"><h4>Deck</h4><span class="tpl-n">${h.deck.length} card${h.deck.length === 1 ? '' : 's'}</span><div class="tpl-cnt">${counters}</div></div><div class="tpl-deck"></div></div>`;
      g.innerHTML = ''; if(tabs) g.appendChild(tabs); g.appendChild(cols);
      if(gold){ const gt = gold.querySelector('.goldtxt'); if(gt){ const tn = [...gt.childNodes].find(x => x.nodeType === 3 && /Gold/.test(x.textContent)); if(tn){ const m = /(\d+)/.exec(tn.textContent); tn.textContent = m ? m[1] : tn.textContent; gt.insertAdjacentHTML('beforeend', '<span class="tpl-gl">Gold</span>'); } }
        cols.querySelector('.tpl-purse').appendChild(gold); }
      { const pu = cols.querySelector('.tpl-purse'), mx = Math.max(1, h.maxHp | 0), hp = h.dead ? 0 : Math.max(0, Math.min(mx, Math.ceil(h.hp))), pc = Math.round(hp / mx * 100);
        pu.insertAdjacentHTML('beforeend', `<div class="tpl-hp${h.dead ? ' dead' : pc <= 30 ? ' low' : ''}"><span class="tpl-hpl">Health</span><div class="tpl-hpb"><i style="width:${pc}%"></i><b>${h.dead ? 'Fallen' : hp + ' / ' + mx}</b></div></div>`); }
      if(tabs) tabs.querySelectorAll('.inv-tab').forEach(b => { const x = S.heroes[b.dataset.id]; if(!x || b.querySelector('.tpl-tabhp')) return; b.insertAdjacentHTML('beforeend', `<small class="tpl-tabhp${x.dead ? ' dead' : ''}">${x.dead ? 'Fallen' : Math.max(0, Math.ceil(x.hp)) + '/' + x.maxHp}</small>`); });
      const gb = cols.querySelector('.tpl-gems');
      if(gems.length){ gems.filter(x => !x.classList.contains('rune')).forEach(x => gb.appendChild(x)); gems.filter(x => x.classList.contains('rune')).forEach(x => gb.appendChild(x)); }   // Runen (Rift Architect) nach den Gems, nicht dazwischen
      else gb.innerHTML = `<div class="tpl-tray">${'<i></i>'.repeat(8)}</div>`;
      const dk = cols.querySelector('.tpl-deck'); cards.forEach((c, i) => { c.style.animationDelay = Math.min(i, 14) * 22 + 'ms'; dk.appendChild(c); });
      const same = was && real._tplHero === h.id, sig = tplInvSig(g);
      if(!same){ dk.classList.add('tpl-fan'); setTimeout(() => dk.classList.remove('tpl-fan'), 900); }
      if(!was){ vp.classList.remove('tpl-in'); void vp.offsetWidth; vp.classList.add('tpl-in'); }
      return {hero:h.id, sig, same, keep: same && real._tplSig === sig && !!real.firstChild};
    } catch(e){ console.warn('tpl inventory', e); return null; }
}
/* andere Viewer-Ansichten (Stapel, Gold senden …) ohne Tempel-Inventar-Layout */
try { const g = document.getElementById('vGrid'), v = document.getElementById('viewer');
  if(g && v) new MutationObserver(() => { if(v.classList.contains('tpl-inv') && !g.querySelector(':scope > .tpl-cols')){ v.classList.remove('tpl-inv'); const vp = v.querySelector('.vpanel'); if(vp) vp.classList.remove('tpl', 'tpl-in'); } }).observe(g, {childList:true}); } catch(e){}

/* ---------- 8. Gem-Fusion: leerer Zustand mit Bild 3 -> 1 ---------- */
{ const _rg = renderGemScreen; renderGemScreen = function(){
    const r = _rg.apply(this, arguments);
    try {
      if(gsMode !== 'fuse') return r;
      const fv = document.getElementById('gsFuseView'); if(!fv || fv.querySelector('.tpl-fz')) return r;
      if(fv.querySelector('.gxf:not(.short)')) return r;   // es gibt etwas zu verschmelzen
      const d = document.createElement('div'); d.className = 'tpl-fz';
      d.innerHTML = `<div class="tpl-fzr"><div class="tpl-tray3"><i>${TPL_ICON.gem}</i><i>${TPL_ICON.gem}</i><i>${TPL_ICON.gem}</i></div><i class="tpl-ar"></i><div class="tpl-out">${TPL_ICON.gemb}</div></div>
        <b>Nothing to fuse yet</b><p>Collect <b style="color:#ffd36b">3 gems of the same rarity</b>. They become 1 gem of the next rarity.</p>`;
      const em = fv.querySelector('.vempty'); if(em) em.replaceWith(d); else fv.appendChild(d);
    } catch(e){ console.warn('tpl fuse', e); }
    return r; }; }

/* ---------- 9. Upgrade am Lagerfeuer: Amboss-Kopfzeile, Karten im Steinrahmen ---------- */
{ const _cu = showCampUpgrade; showCampUpgrade = function(){
    const r = _cu.apply(this, arguments);
    try {
      const rs = document.getElementById('roomScreen'), h1 = rs && rs.querySelector('.rs-head h1'), grid = document.getElementById('upGrid'); if(!h1 || !grid) return r;
      rs.classList.add('tpl-up'); rs.scrollTop = 0;
      if(!h1.querySelector('.tpl-anv')) h1.insertAdjacentHTML('afterbegin', `<span class="tpl-anv">${TPL_ICON.anvil}</span>`);
      grid.classList.add('tpl-stag'); [...grid.children].forEach((c, i) => { c.style.animationDelay = Math.min(i, 16) * 25 + 'ms'; });
    } catch(e){ console.warn('tpl upgrade', e); }
    return r; }; }
/* 26.12.: Kampfmeldungen, die beim Oeffnen des Menues noch stehen, schwebten quer ueber dem Menuetitel */
{ const _o = openMenu; openMenu = function(){ document.querySelectorAll('#toasts>.toast').forEach(t => t.remove()); return _o.apply(this, arguments); }; }
