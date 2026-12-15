/* Nightmare-Icon-Entwuerfe (viewBox 0 0 24 24, Stil wie DIFF_ICON: kraeftige Farben, Kontur #0a0614, dezenter Glanz) */
window.NM_ICONS = (() => {
const O = `stroke="#0a0614" stroke-linejoin="round"`;
const SV = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="100%" height="100%"><defs>${defs}</defs>${body}</svg>`;
const LG = (id, a, b, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
const GL = (id, a, b) => `<radialGradient id="${id}"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient>`;
const SH = d => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".8" stroke-linecap="round"/>`;
const SKULL = 'M12 5.4C7.8 5.4 5.3 8.3 5.3 12C5.3 14.1 6.2 15.4 7.5 16.2L7.7 18.3C7.7 19.1 8.3 19.7 9.1 19.7L14.9 19.7C15.7 19.7 16.3 19.1 16.3 18.3L16.5 16.2C17.8 15.4 18.7 14.1 18.7 12C18.7 8.3 16.2 5.4 12 5.4Z';
const HORN = 'M7.2 8.6C4.3 9 1.7 7.4 1.3 4.4C1.1 2.6 2.2 1.2 3.9 1.3C3.1 2.6 3.4 4.4 4.9 5.2C6.1 5.8 7.4 5.6 8.6 5.1Z';
return {
/* 1: gehoernter Albtraum-Schaedel: violetter Knochen, Widderhoerner, Stirnriss mit Glut, magenta Augen */
1: SV(LG('n1H', '#6e5a82', '#1e1030') + LG('n1S', '#c8a8f0', '#6a3a9a', '#2a0e44') + GL('n1E', '#ffd0f4', '#ff2a9a'),
  `<path d="${HORN}" fill="url(#n1H)" ${O} stroke-width="1.1"/><path d="${HORN}" transform="matrix(-1 0 0 1 24 0)" fill="url(#n1H)" ${O} stroke-width="1.1"/>
   <path d="M2.4 3.6L3.6 4.1M2.6 5.6L4 5.8M3.8 7.2L5.1 6.8" stroke="#0a0614" stroke-width=".55" stroke-linecap="round"/>
   <path d="M21.6 3.6L20.4 4.1M21.4 5.6L20 5.8M20.2 7.2L18.9 6.8" stroke="#0a0614" stroke-width=".55" stroke-linecap="round"/>
   <path d="${SKULL}" fill="url(#n1S)" ${O} stroke-width="1.2"/>
   <path d="M12 5.5L11.2 7.4L12.6 8.6L11.6 10.2" fill="none" stroke="#0a0614" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="M12 5.8L11.4 7.4L12.6 8.6" fill="none" stroke="#ff5ad8" stroke-width=".45" stroke-linecap="round"/>
   <path d="M6.8 11L11 12.4L10.6 14.4C8.9 14.9 7.2 13.8 6.8 11Z" fill="#0a0614"/><path d="M17.2 11L13 12.4L13.4 14.4C15.1 14.9 16.8 13.8 17.2 11Z" fill="#0a0614"/>
   <circle cx="9.4" cy="13" r="1.5" fill="url(#n1E)"/><circle cx="14.6" cy="13" r="1.5" fill="url(#n1E)"/>
   <path d="M12 14.8L11 16.4H13Z" fill="#0a0614"/>
   <path d="M9.6 17.4V19.6M11.2 17.4V19.6M12.8 17.4V19.6M14.4 17.4V19.6" stroke="#0a0614" stroke-width=".9" stroke-linecap="round"/>
   ${SH('M7.8 9.2C8.5 8 9.5 7.2 10.6 6.9')}`),
/* 2: aufgerissenes Auge: Dornen-Wimpern, Adern, roter Ring, Schlitzpupille, Blutstraene */
2: SV(LG('n2W', '#fff4fa', '#e8b8d0', '#b86a90') + `<radialGradient id="n2I"><stop offset="0" stop-color="#ffcf5a"/><stop offset=".45" stop-color="#ff3a2a"/><stop offset="1" stop-color="#5a0618"/></radialGradient>` + LG('n2T', '#ff5a5a', '#8a0a1a'),
  `<path d="M3 4.5L5.4 7.6M7 2.6L8.3 6.2M12 1.8V5.4M17 2.6L15.7 6.2M21 4.5L18.6 7.6" stroke="#0a0614" stroke-width="1.6" stroke-linecap="round"/>
   <path d="M3 4.5L5.4 7.6M7 2.6L8.3 6.2M12 1.8V5.4M17 2.6L15.7 6.2M21 4.5L18.6 7.6" stroke="#7a3a9a" stroke-width=".6" stroke-linecap="round"/>
   <path d="M1.6 12C5 5.8 19 5.8 22.4 12C19 18.2 5 18.2 1.6 12Z" fill="url(#n2W)" ${O} stroke-width="1.3"/>
   <path d="M3.6 11.2Q5.2 10.6 6 11.6M4 13Q5.6 13.4 6.4 12.6M20.4 11.2Q18.8 10.6 18 11.6M20 13Q18.4 13.4 17.6 12.6" fill="none" stroke="#d8283a" stroke-width=".5" stroke-linecap="round"/>
   <circle cx="12" cy="12" r="4.6" fill="url(#n2I)" stroke="#0a0614" stroke-width="1"/>
   <circle cx="12" cy="12" r="3.4" fill="none" stroke="#ffa040" stroke-opacity=".5" stroke-width=".4"/>
   <path d="M12 8.3Q13.3 12 12 15.7Q10.7 12 12 8.3Z" fill="#0a0614"/>
   <circle cx="10.4" cy="10.4" r=".7" fill="#fff" opacity=".7"/>
   <path d="M15.4 16.6Q15.9 18.4 15.6 19.6A1.2 1.2 0 1 0 17.6 19.4Q16.8 18 15.4 16.6Z" fill="url(#n2T)" ${O} stroke-width=".7"/>`),
/* 3: zerbrochene Krone: dunkles Gold, zwei Haelften, Riss mit violetter Glut, Tropfen */
3: SV(LG('n3C', '#ffe07a', '#c08a1e', '#5a3208') + GL('n3G', '#ffd8ff', '#b03aff'),
  `<path d="M12.6 7.4L11.2 11.4L12.8 13.8L11.4 18.6" fill="none" stroke="#c060ff" stroke-opacity=".5" stroke-width="3.2" stroke-linecap="round"/>
   <path d="M3.4 17.4L2 7.4L6.6 11.2L9.8 4.6L12.2 7.6L10.8 11.6L12.4 13.8L11 18.4Z" fill="url(#n3C)" ${O} stroke-width="1.1" transform="rotate(-6 7 12) translate(-.4 .4)"/>
   <path d="M13.4 7.4L14.4 4.6L17.4 11.2L22 7.4L20.6 17.4H12.2L13.6 13.6L12 11.6Z" fill="url(#n3C)" ${O} stroke-width="1.1" transform="rotate(7 17 12) translate(.6 .2)"/>
   <path d="M3 15.4L11.4 15.6M12.6 15.4L20.8 15.2" stroke="#0a0614" stroke-width=".8"/>
   <circle cx="2" cy="7.2" r="1.3" fill="#c84aff" ${O} stroke-width=".8"/><circle cx="21.9" cy="7.6" r="1.3" fill="#c84aff" ${O} stroke-width=".8"/>
   <circle cx="9.3" cy="4.8" r="1.1" fill="#ff3a5a" ${O} stroke-width=".8"/><circle cx="14.9" cy="4.8" r="1.1" fill="#ff3a5a" ${O} stroke-width=".8"/>
   <circle cx="6" cy="16.2" r=".9" fill="#c84aff" stroke="#0a0614" stroke-width=".6"/><circle cx="18" cy="16.2" r=".9" fill="#c84aff" stroke="#0a0614" stroke-width=".6"/>
   <circle cx="12" cy="11" r="2.4" fill="url(#n3G)" opacity=".8"/>
   <path d="M11.6 18.8Q12.2 20.4 11.9 21.3A.9 .9 0 1 0 13.4 21.1Q12.8 20 11.6 18.8Z" fill="#b03aff" stroke="#0a0614" stroke-width=".6"/>
   ${SH('M3.6 13.8L3 9.4')}`),
/* 4: dunkler Mond mit Riss: violett-schwarze Scheibe, Krater, gluehender Riss mit rotem Auge */
4: SV(`<radialGradient id="n4M" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7a5aa8"/><stop offset=".55" stop-color="#2e1450"/><stop offset="1" stop-color="#0e0420"/></radialGradient>` + GL('n4R', '#ffe0f0', '#ff2a6a') + GL('n4H', '#ff3a8a', '#6a0a5a'),
  `<circle cx="12" cy="12" r="10.4" fill="url(#n4H)" opacity=".55"/>
   <circle cx="12" cy="12" r="8.4" fill="url(#n4M)" ${O} stroke-width="1.3"/>
   <circle cx="8.2" cy="8.8" r="1.6" fill="#1a0a30" opacity=".7"/><circle cx="15.6" cy="16" r="1.2" fill="#1a0a30" opacity=".7"/><circle cx="7.6" cy="15" r=".8" fill="#1a0a30" opacity=".7"/>
   <path d="M15.4 3.9L13.4 8.2L15 10.2L11.8 12L13.2 14L10.4 16.6L11.6 20.3" fill="none" stroke="#0a0614" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="M15.4 3.9L13.4 8.2L15 10.2L11.8 12L13.2 14L10.4 16.6L11.6 20.3" fill="none" stroke="#ff4a9a" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="M10 12Q12.6 10 15.4 12Q12.6 14 10 12Z" fill="url(#n4R)" stroke="#0a0614" stroke-width=".7"/>
   <ellipse cx="12.6" cy="12" rx=".5" ry="1.2" fill="#0a0614"/>
   ${SH('M6.2 8.2Q7.4 5.6 10 4.6')}`),
/* 5: Dornenkranz: zwei verdrehte Dornenranken, Blutstropfen in der Mitte */
5: SV(LG('n5V', '#9a7a5a', '#4a2a1a', '#1e0c08') + LG('n5D', '#ff6a7a', '#c8102a', '#5a0612') + GL('n5G', '#ff6a8a', '#8a0a3a'),
  `<circle cx="12" cy="12" r="5.2" fill="url(#n5G)" opacity=".45"/>
   ${[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a, i) => `<path d="M10.9 4.4L12 ${i % 2 ? 1.2 : .5}L13.1 4.4Z" transform="rotate(${a + 18} 12 12)" fill="#e0c8a8" ${O} stroke-width=".7"/>`).join('')}
   <circle cx="12" cy="12" r="8.2" fill="none" stroke="#0a0614" stroke-width="3.6"/>
   <path d="M3.8 12C3.8 7 8 4 12 3.8C16.6 4 20.4 7.4 20.2 12C20 16.8 16.4 20.2 12 20.2C7.4 20 3.8 16.6 3.8 12" fill="none" stroke="url(#n5V)" stroke-width="2"/>
   <path d="M5 8.6Q8 11 6.4 15M9 4.6Q10.6 7.6 14 5.2M18.4 7.6Q15.6 9.6 17.4 14.4M15.6 19Q12.6 16.6 9.4 19.2" fill="none" stroke="#0a0614" stroke-width="2.2" stroke-linecap="round"/>
   <path d="M5 8.6Q8 11 6.4 15M9 4.6Q10.6 7.6 14 5.2M18.4 7.6Q15.6 9.6 17.4 14.4M15.6 19Q12.6 16.6 9.4 19.2" fill="none" stroke="#7a5236" stroke-width="1" stroke-linecap="round"/>
   <path d="M12 8.2Q14.8 11.8 14.8 13.6A2.8 2.8 0 0 1 9.2 13.6Q9.2 11.8 12 8.2Z" fill="url(#n5D)" ${O} stroke-width="1"/>
   ${SH('M10.6 12.4Q10.8 11.4 11.6 10.2')}`),
};
})();
window.nmIcon = (k) => { const s = NM_ICONS[k], n = (window._diffIconN = (window._diffIconN || 0) + 1);
  return s.replace(/id="([^"]+)"/g, 'id="$1_n' + n + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1_n' + n + ')'); };
