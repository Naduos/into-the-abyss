// Entwurf 18.12.: 7 neue Nightmare-Affix-Symbole (viewBox 40, 18x18, Stil wie NM_AFFIX_SVG)
(function(){
const O = 'stroke="#140a1c" stroke-linejoin="round" stroke-linecap="round"';
const W = (bg, ring, body) => `<svg width="18" height="18" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><circle cx="20" cy="20" r="17" fill="${bg}" stroke="${ring}" stroke-width="2.5"/>${body}</svg>`;
const GL = (d, w = 1, o = .5) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
const HEART = 'M20 31C13 26.2 8.6 21.8 8.6 16.6C8.6 12.9 11.3 10.2 14.6 10.2C17 10.2 18.8 11.6 20 13.4C21.2 11.6 23 10.2 25.4 10.2C28.7 10.2 31.4 12.9 31.4 16.6C31.4 21.8 27 26.2 20 31Z';
const N = {
/* Frenzied: Herz halb leer, untere Haelfte gluehend rot, Wut-Zeichen */
frenzied: W('#300808', '#ff3a2a',
  `<g transform="translate(20 21) scale(1.1) translate(-20 -21)"><path d="${HEART}" fill="#521418"/>
   <path d="M9 19.4L12.2 20.9L15.2 19.1L18.2 21L21.2 19.1L24.2 21L27.2 19.1L31 19.4C29.8 23.6 25.8 27.2 20 31C14.2 27.2 10.2 23.6 9 19.4Z" fill="#ff4a34"/>
   <path d="M20 31C25.8 27.2 29.8 23.6 31 19.4L27.2 19.1L24.2 21L22.4 19.9C22.6 24 21.8 28 20 31Z" fill="#c4221c"/>
   <path d="M9 19.4L12.2 20.9L15.2 19.1L18.2 21L21.2 19.1L24.2 21L27.2 19.1L31 19.4" fill="none" stroke="#140a1c" stroke-width="1.1" stroke-linejoin="round"/>
   <path d="${HEART}" fill="none" stroke="#140a1c" stroke-width="1.3" stroke-linejoin="round"/>
   <path d="M11.6 15.2Q12.2 12.6 14.6 12.2" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".28"/>
   ${GL('M12.6 22.6Q14.6 25.4 17.4 27.2', .9, .45)}</g>
   <g transform="translate(29.6 9.2)"><path d="M-4 -1.4Q-1.6 -1.4 -1.4 -4M1.4 -4Q1.6 -1.4 4 -1.4M4 1.4Q1.6 1.4 1.4 4M-1.4 4Q-1.6 1.4 -4 1.4" fill="none" stroke="#140a1c" stroke-width="3.2" stroke-linecap="round"/>
   <path d="M-4 -1.4Q-1.6 -1.4 -1.4 -4M1.4 -4Q1.6 -1.4 4 -1.4M4 1.4Q1.6 1.4 1.4 4M-1.4 4Q-1.6 1.4 -4 1.4" fill="none" stroke="#ffb02e" stroke-width="1.5" stroke-linecap="round"/></g>`),
/* Disruptive: gesprungene Energiekugel, Glitch-Splitter, rotes Plus */
disruptive: W('#2a0826', '#ff4ad0',
  `<path d="M7.2 15.2H11.6M6.4 24.4H10.2" stroke="#140a1c" stroke-width="3" stroke-linecap="round"/>
   <path d="M7.2 15.2H11.6" stroke="#ff4ad0" stroke-width="1.4" stroke-linecap="round"/><path d="M6.4 24.4H10.2" stroke="#3ad6ff" stroke-width="1.4" stroke-linecap="round"/>
   <circle cx="20" cy="20" r="9.6" fill="#3a8eff" stroke="#140a1c" stroke-width="1.3"/>
   <path d="M20 29.6A9.6 9.6 0 0 0 29.6 20A9.6 9.6 0 0 0 26.4 12.9C27.4 18.6 25.2 25.6 20 29.6Z" fill="#2460cc"/>
   <circle cx="20" cy="20" r="9.6" fill="none" stroke="#140a1c" stroke-width="1.3"/>
   <path d="M25.4 11.4L22.2 16.6L25 18.6L20.6 24.2" fill="none" stroke="#140a1c" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/>
   <path d="M27.6 8.2L30.4 7.4L29.8 10.2Z M31 12.4L33 12.8L31.8 14.2Z" fill="#7ab8ff" ${O} stroke-width=".9"/>
   ${GL('M13.6 17.4Q14.6 14 17.8 12.8', 1, .5)}
   <circle cx="28.6" cy="28.6" r="5" fill="#e8302a" stroke="#140a1c" stroke-width="1.2"/>
   <path d="M28.6 26.1V31.1M26.1 28.6H31.1" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`),
/* Plated: drei ueberlappende Stahlplatten mit Nieten, kleiner Abprall-Funke */
plated: W('#221a0e', '#d8a24a',
  `<path d="M9 22.6H31V25.4Q20 33 9 25.4Z" fill="#b8c6d4" ${O} stroke-width="1.2"/>
   <path d="M20 25.6H31V25.4Q26.6 28.6 20 29.4Z" fill="#76879a"/>
   <path d="M9 22.6H31V25.4Q20 33 9 25.4Z" fill="none" ${O} stroke-width="1.2"/>
   <path d="M9.6 16.2H30.4V19Q20 26.4 9.6 19Z" fill="#c8d4e0" ${O} stroke-width="1.2"/>
   <path d="M20 19.2H30.4V19Q26.2 22 20 22.8Z" fill="#7a8a9c"/>
   <path d="M9.6 16.2H30.4V19Q20 26.4 9.6 19Z" fill="none" ${O} stroke-width="1.2"/>
   <path d="M10.6 9.6H29.4V12.6Q20 19.8 10.6 12.6Z" fill="#dce6f0" ${O} stroke-width="1.2"/>
   <path d="M20 12.8H29.4V12.6Q25.4 15.6 20 16.2Z" fill="#8a9aac"/>
   <path d="M10.6 9.6H29.4V12.6Q20 19.8 10.6 12.6Z" fill="none" ${O} stroke-width="1.2"/>
   <circle cx="13.4" cy="11.8" r="1" fill="#140a1c"/><circle cx="26.6" cy="11.8" r="1" fill="#140a1c"/>
   <circle cx="12.4" cy="18.2" r="1" fill="#140a1c"/><circle cx="27.6" cy="18.2" r="1" fill="#140a1c"/>
   <circle cx="11.8" cy="24.6" r="1" fill="#140a1c"/><circle cx="28.2" cy="24.6" r="1" fill="#140a1c"/>
   ${GL('M15.4 11.2H22.4', .9, .55)}${GL('M14.6 17.8H20', .8, .35)}
   <path d="M31.2 4.8L32 7.4L34.6 7.8L32.2 8.8L32.2 11.4L31 9L28.4 9.4L30.4 7.8Z" fill="#ffd25a" ${O} stroke-width=".8"/>`),
/* Splitting: Schleimklumpen, der sich in zwei Haelften teilt (Augen, Trennlinie, Tropfen) */
splitting: W('#142a08', '#8ae04a',
  `<path d="M20 17.6C18 14.6 15.6 13.4 13 14C8.6 15 6.6 19 7 23C7.4 27.4 11 30 14.6 29.6C17 29.3 18.6 27.9 20 26.1C21.4 27.9 23 29.3 25.4 29.6C29 30 32.6 27.4 33 23C33.4 19 31.4 15 27 14C24.4 13.4 22 14.6 20 17.6Z" fill="#7ed84a" ${O} stroke-width="1.3"/>
   <path d="M33 23C32.6 27.4 29 30 25.4 29.6C23 29.3 21.4 27.9 20 26.1C24 27.4 29.6 26.6 32.9 21.6Z M7.4 25.6C9 28.6 12 30 14.6 29.6C17 29.3 18.6 27.9 20 26.1C16.6 27.8 10.8 28.2 7.4 25.6Z" fill="#3e9a24"/>
   <path d="M20 17.6C18 14.6 15.6 13.4 13 14C8.6 15 6.6 19 7 23C7.4 27.4 11 30 14.6 29.6C17 29.3 18.6 27.9 20 26.1C21.4 27.9 23 29.3 25.4 29.6C29 30 32.6 27.4 33 23C33.4 19 31.4 15 27 14C24.4 13.4 22 14.6 20 17.6Z" fill="none" ${O} stroke-width="1.3"/>
   <path d="M20 18.6V20.2M20 22V23.6M20 25.2V25.8" stroke="#140a1c" stroke-width="1.2" stroke-linecap="round"/>
   <circle cx="11.8" cy="21.4" r="1.25" fill="#140a1c"/><circle cx="15.6" cy="21.4" r="1.25" fill="#140a1c"/>
   <circle cx="24.4" cy="21.4" r="1.25" fill="#140a1c"/><circle cx="28.2" cy="21.4" r="1.25" fill="#140a1c"/>
   ${GL('M9.6 18.2Q10.8 15.8 13.6 15.4', .9, .5)}${GL('M23 17.2Q24.6 15.6 27.2 15.6', .9, .45)}
   <path d="M13.8 9.6L11.2 11.4M26.2 9.6L28.8 11.4" stroke="#140a1c" stroke-width="2.6" stroke-linecap="round"/>
   <path d="M13.8 9.6L11.2 11.4M26.2 9.6L28.8 11.4" stroke="#c8f08a" stroke-width="1.1" stroke-linecap="round"/>`),
/* Hunting: Fadenkreuz mit Blutstropfen in der Mitte */
hunting: W('#2a1e06', '#ffcf3a',
  `<circle cx="20" cy="20" r="9.4" fill="none" stroke="#140a1c" stroke-width="4.2"/>
   <path d="M20 6.4V13.2M20 26.8V33.6M6.4 20H13.2M26.8 20H33.6" stroke="#140a1c" stroke-width="4" stroke-linecap="round"/>
   <circle cx="20" cy="20" r="9.4" fill="none" stroke="#ff3a30" stroke-width="2"/>
   <path d="M20 6.4V13.2M20 26.8V33.6M6.4 20H13.2M26.8 20H33.6" stroke="#ff3a30" stroke-width="1.8" stroke-linecap="round"/>
   <path d="M20 15.6Q23.4 19.8 23.4 21.6A3.4 3.4 0 0 1 16.6 21.6Q16.6 19.8 20 15.6Z" fill="#ff3a30" ${O} stroke-width="1.1"/>
   <path d="M20 17.2Q22.6 20.4 22.6 21.6A2.6 2.6 0 0 1 20 24.2Z" fill="#b8181c"/>
   <path d="M20 15.6Q23.4 19.8 23.4 21.6A3.4 3.4 0 0 1 16.6 21.6Q16.6 19.8 20 15.6Z" fill="none" ${O} stroke-width="1.1"/>
   ${GL('M13.4 14.8Q15.4 12.2 18.4 11.4', .9, .4)}`),
/* Withering: Heil-Kreuz zerfaellt zu Asche (rechter und unterer Arm abgebrochen) */
withering: W('#1e170e', '#b09a6a',
  `<path d="M16.6 9H23.4V16.6H31V23.4L28.8 22.2L26.4 23.8L23.4 23.2V26.4L21.8 25.2L19.4 27.2L16.6 26.2V23.4H9V16.6H16.6Z" fill="#9ab84a" ${O} stroke-width="1.3"/>
   <path d="M23.4 16.6H31V23.4L28.8 22.2L26.4 23.8L23.4 23.2V26.4L21.8 25.2L19.4 27.2L16.6 26.2V23.4H23.4Z" fill="#6e7e34"/>
   <path d="M16.6 9H23.4V16.6H31V23.4L28.8 22.2L26.4 23.8L23.4 23.2V26.4L21.8 25.2L19.4 27.2L16.6 26.2V23.4H9V16.6H16.6Z" fill="none" ${O} stroke-width="1.3"/>
   <path d="M25.6 18.4L23.6 20.2L24.8 21.6M18.8 21.2L20.4 23.2" fill="none" stroke="#3e3216" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>
   <path d="M27.4 26L29.6 25.4L29.8 27.6L27.6 28Z M23.6 29.4L25.4 29.2L25.2 31L23.6 31Z M30.8 29.6L32.2 29.8L31.6 31.2Z M18.6 30.6L20.2 30.8L19.6 32.4Z" fill="#8a7450" ${O} stroke-width=".8"/>
   ${GL('M18.2 10.8V15.2', .9, .5)}${GL('M10.6 18.2H14.6', .9, .4)}`),
/* Siphoning: Sog-Spirale zieht einen goldenen Buff-Pfeil hinein */
siphoning: W('#06262a', '#3ad6e6',
  `<path d="M19.4 20.6A1.8 1.8 0 1 1 21.2 18.8A4 4 0 0 1 17.2 22.8A6.4 6.4 0 0 1 10.8 16.4A8.4 8.4 0 0 1 19.2 8A11 11 0 0 1 30.2 19" fill="none" stroke="#140a1c" stroke-width="4.4" stroke-linecap="round"/>
   <path d="M19.4 20.6A1.8 1.8 0 1 1 21.2 18.8A4 4 0 0 1 17.2 22.8A6.4 6.4 0 0 1 10.8 16.4A8.4 8.4 0 0 1 19.2 8A11 11 0 0 1 30.2 19" fill="none" stroke="#3ad6e6" stroke-width="2.2" stroke-linecap="round"/>
   <path d="M17.2 22.8A6.4 6.4 0 0 1 10.8 16.4" fill="none" stroke="#1a8a9a" stroke-width="2.2" stroke-linecap="round"/>
   <g transform="translate(27.6 27.6) rotate(-45)"><path d="M0 -5.6L5 0H2.2V4.6H-2.2V0H-5Z" fill="#ffd23a" ${O} stroke-width="1.2"/><path d="M0 -5.6L5 0H2.2V4.6H0Z" fill="#d89a1a"/><path d="M0 -5.6L5 0H2.2V4.6H-2.2V0H-5Z" fill="none" ${O} stroke-width="1.2"/></g>
   <circle cx="23.2" cy="24.6" r="1.1" fill="#ffd23a" stroke="#140a1c" stroke-width=".7"/><circle cx="21.4" cy="22.6" r=".7" fill="#ffd23a"/>
   ${GL('M13.2 12.4Q15.6 9.8 18.8 9.6', .9, .45)}`),
};
Object.assign(window.NM_AFFIX_SVG = window.NM_AFFIX_SVG || {}, N);
window.NM_AFFIX_NEW = Object.keys(N);
})();
