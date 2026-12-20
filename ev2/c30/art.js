/* === Kartenänderungen 30.11. – Teil 4: Kartenbilder, Symbole, Fallen-Grafiken, Effekte === */
{
const DK = '#1a1208';
const bg = (c, o = .22) => `<circle cx="27" cy="27" r="24" fill="${c}" opacity="${o}"/>`;
const star = (x, y, r, c = '#fff', o = 1) => `<path transform="translate(${x} ${y})" d="M0 ${-r} Q${r * .15} ${-r * .15} ${r} 0 Q${r * .15} ${r * .15} 0 ${r} Q${-r * .15} ${r * .15} ${-r} 0 Q${-r * .15} ${-r * .15} 0 ${-r}Z" fill="${c}" opacity="${o}"/>`;
const drop = (x, y, s = 1, c = '#d8182a') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -8 Q6 0 5 4 A5 5 0 0 1 -5 4 Q-6 0 0 -8Z" fill="${c}" stroke="#4a0408" stroke-width="1.2"/>`;
const blade = (x, y, r = 0, s = 1, c = '#dfe6ee') => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-2 10 L-2 -14 L0 -20 L2 -14 L2 10Z" fill="${c}" stroke="#2a3038" stroke-width="1.3"/><rect x="-6" y="10" width="12" height="3" rx="1" fill="#8a6a2a" stroke="${DK}" stroke-width="1"/><rect x="-1.6" y="13" width="3.2" height="8" fill="#5a3a1a" stroke="${DK}" stroke-width=".9"/></g>`;
const shield = (x, y, s = 1, c = '#8ab8ff', st = '#1a3a6a') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -14 L12 -9 V0 Q12 10 0 15 Q-12 10 -12 0 V-9Z" fill="${c}" stroke="${st}" stroke-width="1.8"/>`;
const cross = (x, y, s = 1, c = '#7ae86a') => `<path transform="translate(${x} ${y}) scale(${s})" d="M-3 -9 H3 V-3 H9 V3 H3 V9 H-3 V3 H-9 V-3 H-3Z" fill="${c}" stroke="#1a5a1a" stroke-width="1.4"/>`;
const coin = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd24a" stroke="#7a5208" stroke-width="1.3"/><path d="M${x} ${y - r * .5} V${y + r * .5}" stroke="#b8860b" stroke-width="1.2"/>`;
const bolt = (x, y, s = 1, c = '#ffe14a') => `<path transform="translate(${x} ${y}) scale(${s})" d="M3 -14 L-6 1 H0 L-3 14 L7 -3 H1Z" fill="${c}" stroke="#5a4004" stroke-width="1.3" stroke-linejoin="round"/>`;
const arrow = (x1, y1, x2, y2, c = '#e8d8b8', hc = '#d7dde4') => { const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${c}" stroke-width="2.4"/><path transform="translate(${x2} ${y2}) rotate(${a})" d="M0 0 L-8 -4 L-6 0 L-8 4Z" fill="${hc}" stroke="#2a2a2a" stroke-width=".8"/><path transform="translate(${x1} ${y1}) rotate(${a})" d="M0 0 L5 -4 M0 0 L5 4 M3 0 L8 -4 M3 0 L8 4" stroke="#c0392b" stroke-width="1.8"/>`; };
const reticle = (x, y, r = 10, c = '#ff4a4a') => `<g transform="translate(${x} ${y})" fill="none" stroke="${c}" stroke-width="2"><circle r="${r}"/><path d="M0 ${-r - 4} V${-r + 4} M0 ${r - 4} V${r + 4} M${-r - 4} 0 H${-r + 4} M${r - 4} 0 H${r + 4}"/><circle r="1.6" fill="${c}"/></g>`;
const portal = (x, y, rx = 12, ry = 6) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#100620" stroke="#b47cff" stroke-width="2.2"/><ellipse cx="${x}" cy="${y}" rx="${rx * .65}" ry="${ry * .55}" fill="none" stroke="#e0c8ff" stroke-width=".9" stroke-dasharray="2 2"/>`;
const rune = (x, y, s = 1, c = '#b47cff') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -10 L8 -2 L0 10 L-8 -2Z" fill="#2a1a4a" stroke="${c}" stroke-width="1.8"/><path d="M0 -5 V5 M-3 -1 L3 3" stroke="#e0c8ff" stroke-width="1.4"/></g>`;
const chainL = (x, y, r = 0, n = 3, c = '#9aa6b4') => `<g transform="translate(${x} ${y}) rotate(${r})" fill="none" stroke="${c}" stroke-width="2.4">${[...Array(n)].map((_, i) => `<ellipse cx="${i * 8}" cy="0" rx="5" ry="${i % 2 ? 2 : 3.4}"/>`).join('')}</g>`;
const spark = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -9 L2.5 -2.5 L9 0 L2.5 2.5 L0 9 L-2.5 2.5 L-9 0 L-2.5 -2.5Z" fill="#5ff0e0" stroke="#1a6a64" stroke-width="1.2"/>`;
const moon = (x, y, s = 1, c = '#d8c8ff') => `<path transform="translate(${x} ${y}) scale(${s})" d="M4 -12 A12 12 0 1 0 12 6 A9 9 0 1 1 4 -12Z" fill="${c}" stroke="#4a3a8a" stroke-width="1.3"/>`;
const eye = (x, y, s = 1, c = '#9a7aff') => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-12 0 Q0 -10 12 0 Q0 10 -12 0Z" fill="#f0e8ff" stroke="#2a1a4a" stroke-width="1.4"/><circle r="4.4" fill="${c}"/><circle r="1.8" fill="#120820"/></g>`;
const tent = (x, y, s = 1, c = '#3ac8a0') => `<path transform="translate(${x} ${y}) scale(${s})" d="M-4 16 Q-8 2 -2 -6 Q4 -14 0 -18 Q8 -12 4 -4 Q0 4 4 16Z" fill="${c}" stroke="#0a3a2a" stroke-width="1.3"/>`;
const feather = (x, y, r = 0, s = 1, c = '#2a2a3a') => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 14 Q-7 0 0 -14 Q7 0 0 14Z M0 14 V-12" fill="${c}" stroke="#8a8aa8" stroke-width="1"/>`;
const crow = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-12 0 Q-6 -6 0 -2 Q6 -8 12 -4 Q6 0 4 4 Q0 2 -2 4 Q-4 0 -12 0Z" fill="#14141e" stroke="#4a4a6a" stroke-width="1"/><circle cx="${x + 3 * s}" cy="${y - 3 * s}" r="${.9 * s}" fill="#ff4a4a"/>`;
const hearth = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 9 Q-12 1 -11 -5 Q-10 -11 -4 -10 Q-1 -9 0 -5 Q1 -9 4 -10 Q10 -11 11 -5 Q12 1 0 9Z" fill="#ff7a8a" stroke="#6a1a2a" stroke-width="1.6"/>`;
const anvil = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-14 -6 H10 Q18 -6 19 -11 L13 0 H6 V5 H3 L8 11 H-8 L-3 5 H-6 V0 Q-14 0 -14 -6Z" fill="#5a626a" stroke="#14161a" stroke-width="1.6"/>`;
const flame = (x, y, s = 1, c = '#ff7a2a') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -14 Q9 -4 7 4 Q5 10 0 10 Q-5 10 -7 4 Q-8 -4 -2 -8 Q-2 -2 1 -1 Q2 -8 0 -14Z" fill="${c}" stroke="#6a1a04" stroke-width="1.2"/>`;
const sigil = (x, y, r = 12, c = '#ff7a3a') => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#2a0e04" stroke="${c}" stroke-width="2"/><circle r="${r * .7}" fill="none" stroke="${c}" stroke-width="1" stroke-dasharray="3 2"/><path d="M0 ${-r * .55} L${r * .48} ${r * .3} L${-r * .48} ${r * .3}Z" fill="none" stroke="#ffd0a0" stroke-width="1.5"/></g>`;
const sv = (x, y, s = 1, c = '#3ac8e0') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="2" rx="10" ry="8" fill="${c}" stroke="#0a2a3a" stroke-width="1.5"/><circle cx="-4" cy="0" r="1.6" fill="#fff"/><circle cx="4" cy="0" r="1.6" fill="#fff"/><path d="M-8 8 Q-10 14 -6 16 M0 9 V16 M8 8 Q10 14 6 16" stroke="${c}" stroke-width="2.2" fill="none"/></g>`;
const A = {
  /* Knight */
  c3_scentblood:`${bg('#c0182a')}<path d="M12 32 Q20 22 27 30 Q34 38 42 26" stroke="#ff9a8a" stroke-width="2" fill="none" stroke-dasharray="3 3"/>${drop(20, 18, 1.1)}${drop(34, 14, .8)}<path d="M24 40 Q27 34 30 40" stroke="#f0d0c0" stroke-width="2.4" fill="none"/><circle cx="23" cy="42" r="1.8" fill="#2a0404"/><circle cx="31" cy="42" r="1.8" fill="#2a0404"/>`,
  c3_tearopen:`${bg('#c0182a')}<path d="M14 14 L40 40" stroke="#2a0404" stroke-width="7" stroke-linecap="round"/><path d="M14 14 L40 40" stroke="#d8182a" stroke-width="3.4" stroke-linecap="round"/>${drop(36, 22, .7)}${drop(18, 34, .6)}<path d="M8 22 L20 10 M34 46 L46 34" stroke="#dfe6ee" stroke-width="2.6" stroke-linecap="round"/>`,
  c3_mendbulwark:`${bg('#ffe27a')}${shield(24, 28, 1.3, '#c8d8ee', '#3a4a6a')}${cross(34, 18, .7)}`,
  c3_sanctshield:`${bg('#ffe27a', .3)}<circle cx="27" cy="27" r="18" fill="none" stroke="#fff4c0" stroke-width="2" stroke-dasharray="2 3"/>${shield(27, 28, 1.25, '#ffe9a8', '#7a5a10')}${cross(27, 28, .55, '#fff')}`,
  c3_shieldmercy:`${bg('#ffe27a')}${shield(27, 20, 1, '#8ab8ff')}${[[12, 40], [27, 44], [42, 40]].map(([x, y]) => hearth(x, y, .55)).join('')}<path d="M27 32 V36 M20 32 L15 34 M34 32 L39 34" stroke="#fff4c0" stroke-width="1.6"/>`,
  c3_crowdpleaser:`${bg('#e2bd52')}${blade(20, 28, -30, .9)}${coin(36, 18, 5)}${coin(42, 28, 4)}${coin(32, 34, 4)}<path d="M8 46 Q14 40 20 46 Q26 40 32 46 Q38 40 46 46" stroke="#c99536" stroke-width="2" fill="none"/>`,
  c3_prizefighter:`${bg('#e2bd52')}<path d="M18 12 H36 V20 Q36 30 27 32 Q18 30 18 20Z" fill="#ffd24a" stroke="#7a5208" stroke-width="1.6"/><path d="M18 15 Q10 15 12 22 Q14 26 19 25 M36 15 Q44 15 42 22 Q40 26 35 25" fill="none" stroke="#7a5208" stroke-width="1.6"/><rect x="22" y="32" width="10" height="6" fill="#b8860b"/><rect x="18" y="38" width="18" height="5" rx="1" fill="#7a5208"/>${coin(42, 42, 4)}`,
  c3_sponsor:`${bg('#e2bd52')}<path d="M10 40 Q18 32 26 34 L36 30 Q40 30 38 34 L30 38 Q36 40 42 36" fill="#f0d0a0" stroke="#6a3a14" stroke-width="1.6"/>${coin(28, 20, 6)}${coin(38, 14, 4)}${shield(14, 20, .6, '#e8c870', '#6a4a10')}`,
  /* Mage */
  c3_overflow:`${bg('#ffe9a8', .3)}<path d="M18 14 H36 L33 34 Q27 40 21 34Z" fill="#fff8d8" stroke="#8a7a3a" stroke-width="1.6"/><path d="M19 22 H35 L33 34 Q27 40 21 34Z" fill="#ffe27a"/><path d="M20 14 Q16 24 14 40 M34 14 Q40 26 40 42" stroke="#ffe27a" stroke-width="3" fill="none" stroke-linecap="round"/>${star(27, 8, 4, '#fff')}${star(44, 44, 3, '#ffe27a')}`,
  c3_patientlight:`${bg('#ffe9a8', .3)}<circle cx="27" cy="28" r="11" fill="#fff4c0" stroke="#8a7a3a" stroke-width="1.6"/><path d="M27 22 V28 L31 31" stroke="#8a7a3a" stroke-width="2" fill="none" stroke-linecap="round"/>${[0, 60, 120, 180, 240, 300].map(a => `<path transform="rotate(${a} 27 28)" d="M27 12 V8" stroke="#ffe27a" stroke-width="2.4" stroke-linecap="round"/>`).join('')}`,
  c3_slowsunrise:`${bg('#ffb43a', .25)}<path d="M8 38 H46" stroke="#8a5a2a" stroke-width="2"/><path d="M13 38 A14 14 0 0 1 41 38Z" fill="#ffd24a" stroke="#8a5a10" stroke-width="1.6"/>${[-60, -30, 0, 30, 60].map((a, i) => `<path transform="rotate(${a} 27 38)" d="M27 20 V${14 - i % 2 * 2}" stroke="#ffe27a" stroke-width="2.2" stroke-linecap="round"/>`).join('')}<path d="M10 44 H44" stroke="#8a5a2a" stroke-width="1.2" stroke-dasharray="3 3"/>`,
  c3_grove:`${bg('#5ad89a')}${[[12, 30], [27, 22], [42, 30]].map(([x, y]) => `<path d="M${x} ${y + 18} V${y + 8}" stroke="#6a3a14" stroke-width="3"/><circle cx="${x}" cy="${y + 4}" r="8" fill="#3aa86a" stroke="#0a3a1a" stroke-width="1.4"/>`).join('')}${star(27, 10, 3.4, '#fff4c0')}<path d="M8 48 H46" stroke="#2a6a3a" stroke-width="2"/>`,
  c3_omen:`${bg('#8a8aa8', .3)}${feather(22, 26, -20, 1.2)}${feather(34, 30, 25, .9, '#3a3a5a')}${star(40, 12, 3, '#fff')}`,
  c3_crows:`${bg('#3a3a5a', .35)}${crow(16, 16, 1)}${crow(34, 22, 1.2)}${crow(18, 36, .9)}${crow(38, 40, .8)}`,
  /* Assassin – Thief */
  c3_tripwire:`${bg('#f2c14a')}<path d="M10 40 L12 22 M44 40 L42 22" stroke="#6a3a14" stroke-width="3" stroke-linecap="round"/><path d="M12 28 L42 28" stroke="#dfe6ee" stroke-width="1.6"/><path d="M6 42 H48" stroke="#4a3a2a" stroke-width="2"/><circle cx="27" cy="28" r="2" fill="#ffd24a"/>`,
  c3_snarepurse:`${bg('#f2c14a')}<path d="M18 26 Q14 42 27 44 Q40 42 36 26Z" fill="#8a5a2a" stroke="#3a2008" stroke-width="1.6"/><path d="M20 26 H34" stroke="#3a2008" stroke-width="2"/><path d="M27 26 Q22 14 30 10 Q38 8 36 18" fill="none" stroke="#c8a870" stroke-width="2"/>${coin(27, 36, 4)}`,
  c3_springblade:`${bg('#f2c14a')}<rect x="10" y="38" width="34" height="6" rx="1" fill="#5a626a" stroke="#14161a" stroke-width="1.4"/><path d="M16 38 L30 14" stroke="#dfe6ee" stroke-width="4" stroke-linecap="round"/><path d="M16 38 L30 14" stroke="#8a96a4" stroke-width="1"/><path d="M34 38 Q38 32 34 28 Q30 24 34 20" stroke="#c8a870" stroke-width="2" fill="none"/>`,
  c3_decoychest:`${bg('#f2c14a')}<rect x="12" y="24" width="30" height="18" rx="2" fill="#8a5a2a" stroke="#3a2008" stroke-width="1.6"/><path d="M12 24 Q27 12 42 24" fill="#a8763a" stroke="#3a2008" stroke-width="1.6"/><rect x="24" y="28" width="6" height="6" rx="1" fill="#ffd24a" stroke="#7a5208"/><path d="M14 20 Q20 18 18 12 M40 20 Q34 18 36 12" stroke="#ff5a5a" stroke-width="1.8" fill="none"/>`,
  c3_houseoftraps:`${bg('#f2c14a', .3)}<path d="M10 26 L27 10 L44 26 V44 H10Z" fill="#6a4a2a" stroke="#2a1a08" stroke-width="1.8"/><rect x="22" y="32" width="10" height="12" fill="#2a1a08"/><path d="M14 44 L18 38 L22 44 M32 44 L36 38 L40 44" stroke="#dfe6ee" stroke-width="1.6" fill="none"/>${coin(27, 22, 3.4)}`,
  c3_stickyfingers:`${bg('#f2c14a')}<path d="M14 40 Q12 24 18 22 L20 32 M20 30 Q20 16 25 16 L25 30 M25 28 Q26 14 31 16 L30 30 Q34 22 38 26 Q34 34 32 40Z" fill="#ffd8a8" stroke="#6a3a14" stroke-width="1.5" stroke-linejoin="round"/>${drop(22, 12, .5, '#9aff6a')}${star(40, 14, 4, '#ffe27a')}`,
  c3_grandtheft:`${bg('#f2c14a', .3)}<path d="M14 18 H40 L36 42 H18Z" fill="#3a2a4a" stroke="#120a1a" stroke-width="1.6"/><path d="M18 18 Q27 8 36 18" fill="none" stroke="#120a1a" stroke-width="2"/>${coin(22, 28, 4)}${coin(32, 30, 4)}${star(27, 36, 4, '#ffe27a')}`,
  /* Assassin – Nightblade / Deathbringer */
  c3_twistknife:`${bg('#ff4a3a')}${blade(27, 26, 20, 1.1)}<path d="M14 18 A14 14 0 0 1 40 18" fill="none" stroke="#ffd0c0" stroke-width="2"/><path d="M40 18 L36 14 M40 18 L42 13" stroke="#ffd0c0" stroke-width="2"/>`,
  c3_exposedthroat:`${bg('#ff4a3a')}<path d="M18 46 Q16 30 22 24 Q27 20 32 24 Q38 30 36 46Z" fill="#5a3a3a" stroke="#1a0a0a" stroke-width="1.5"/><path d="M20 32 Q27 36 34 32" stroke="#ff4a3a" stroke-width="2.4" fill="none"/>${reticle(27, 32, 9, '#ffd24a')}`,
  c3_openseason:`${bg('#ff4a3a', .25)}${reticle(20, 24, 8)}${reticle(36, 30, 7)}${shield(40, 14, .55, '#c8d8ee', '#3a4a6a')}${blade(14, 40, -45, .6)}`,
  c3_bleedout:`${bg('#c0182a')}${blade(27, 20, 180, .9)}${drop(18, 34, 1)}${drop(27, 40, 1.2)}${drop(36, 34, 1)}`,
  c3_sealedveins:`${bg('#7cd42a')}<path d="M10 20 Q20 14 27 22 Q34 30 44 24" stroke="#4a8a1a" stroke-width="4" fill="none"/><path d="M10 34 Q20 28 27 36 Q34 44 44 38" stroke="#4a8a1a" stroke-width="4" fill="none"/><rect x="21" y="18" width="12" height="10" rx="2" fill="#d8a83a" stroke="#4a3008" stroke-width="1.4"/><path d="M23 18 V15 A4 4 0 0 1 31 15 V18" fill="none" stroke="#e8e0d0" stroke-width="2"/>`,
  /* Soulbinder – Chainweaver */
  /* Runebinder */
  /* Soulforger */
  /* Eldritch */
  c3_sweetdreams:`${bg('#9a7aff', .25)}${moon(22, 24, 1)}<path d="M30 14 h6 l-6 6 h6 M38 6 h4 l-4 4 h4" stroke="#e0d8ff" stroke-width="1.6" fill="none"/>${shield(38, 38, .55, '#c8b8ff', '#3a2a6a')}`,
  c3_daydream:`${bg('#9a7aff', .25)}<path d="M10 34 Q10 22 20 22 Q22 14 30 16 Q40 14 42 24 Q48 28 44 34Z" fill="#e8e0ff" stroke="#4a3a8a" stroke-width="1.5"/>${star(20, 30, 3, '#9a7aff')}${star(32, 26, 2.4, '#9a7aff')}<path d="M24 42 L30 42" stroke="#e0d8ff" stroke-width="2" stroke-dasharray="2 2"/>`,
  c3_dreamcatcher:`${bg('#9a7aff', .25)}<circle cx="27" cy="22" r="12" fill="none" stroke="#c8a870" stroke-width="2.4"/><path d="M27 10 L35 26 L19 26Z M15 22 L39 22" stroke="#e0d8ff" stroke-width="1" fill="none"/>${feather(20, 42, 10, .55, '#8a7aff')}${feather(34, 42, -10, .55, '#8a7aff')}`,
  c3_sharedvision:`${bg('#9a7aff', .25)}${eye(16, 24, .7)}${eye(38, 24, .7)}${eye(27, 38, .8)}`,
  c3_guardsleep:`${bg('#9a7aff', .3)}${shield(27, 28, 1.3, '#4a3a8a', '#c8b8ff')}${moon(27, 28, .55, '#fff4c0')}`,
  c3_thickhide:`${bg('#3ac8e0', .25)}${sv(27, 26, 1.3)}<path d="M14 18 L18 14 L22 18 M32 18 L36 14 L40 18" stroke="#8ab8ff" stroke-width="2.4" fill="none"/>`,
  c3_apex:`${bg('#3ac8e0', .3)}${sv(27, 28, 1.5, '#2a8aa8')}<path d="M16 18 L20 10 L24 18 L27 8 L30 18 L34 10 L38 18" stroke="#ffd24a" stroke-width="2" fill="none"/>`,
  c3_consumebrood:`${bg('#3ac8e0', .25)}${sv(27, 30, 1.4, '#1a6a8a')}${sv(10, 14, .45)}${sv(44, 14, .45)}<path d="M14 18 Q20 24 22 28 M40 18 Q34 24 32 28" stroke="#3ac8e0" stroke-width="1.6" fill="none" stroke-dasharray="2 2"/>`,
};
for(const k in A){ CARD_ART[k] = A[k]; SVG['card_' + k] = `<svg width="54" height="54" viewBox="0 0 54 54">${A[k]}</svg>`; if(CARDS[k]) CARDS[k].art = () => SVG['card_' + k]; }
/* ---------- Fallen-Grafiken (unter dem Gegner) ---------- */
const T = {
  tripwire:`<path d="M4 20 L6 8 M28 20 L26 8" stroke="#6a3a14" stroke-width="2.6" stroke-linecap="round"/><path d="M6 12 L26 12" stroke="#e8eef4" stroke-width="1.4"/><circle cx="16" cy="12" r="1.6" fill="#ffd24a"/>`,
  snare:`<path d="M10 14 Q7 24 16 25 Q25 24 22 14Z" fill="#8a5a2a" stroke="#2a1404" stroke-width="1.3"/><path d="M11 14 H21" stroke="#2a1404" stroke-width="1.6"/><path d="M16 14 Q11 4 18 3 Q25 3 22 10" fill="none" stroke="#c8a870" stroke-width="1.6"/><circle cx="16" cy="20" r="2.4" fill="#ffd24a" stroke="#7a5208" stroke-width=".8"/>`,
  spring:`<rect x="3" y="19" width="26" height="5" rx="1" fill="#5a626a" stroke="#14161a" stroke-width="1.2"/><path d="M7 19 L24 12" stroke="#e8eef4" stroke-width="2.6" stroke-linecap="round"/><path d="M7 19 L24 12" stroke="#7a8694" stroke-width=".8"/>`,
  decoy:`<rect x="5" y="12" width="22" height="12" rx="1.5" fill="#8a5a2a" stroke="#2a1404" stroke-width="1.3"/><path d="M5 12 Q16 4 27 12" fill="#a8763a" stroke="#2a1404" stroke-width="1.3"/><rect x="14" y="15" width="4" height="4" rx=".6" fill="#ffd24a" stroke="#7a5208" stroke-width=".7"/>`,
  house:`<path d="M5 14 L16 5 L27 14 V24 H5Z" fill="#6a4a2a" stroke="#1a0e04" stroke-width="1.3"/><rect x="13" y="16" width="6" height="8" fill="#1a0e04"/><path d="M7 24 L9 20 L11 24 M21 24 L23 20 L25 24" stroke="#e8eef4" stroke-width="1.1" fill="none"/>`,
  overwatch:`<ellipse cx="16" cy="18" rx="13" ry="5" fill="rgba(60,10,10,.7)" stroke="#ff4a4a" stroke-width="1.3"/><g fill="none" stroke="#ff4a4a" stroke-width="1.4"><ellipse cx="16" cy="18" rx="6" ry="2.4"/><path d="M16 12 V15 M16 21 V24 M5 18 H9 M23 18 H27"/></g><circle cx="16" cy="18" r="1.2" fill="#ff4a4a"/>`,
  corridor:`<path d="M3 24 L9 10 M29 24 L23 10" stroke="#ff8a4a" stroke-width="1.8"/><path d="M8 20 H24 M10 15 H22" stroke="#ff8a4a" stroke-width="1.3" stroke-dasharray="2 2"/><circle cx="16" cy="18" r="3" fill="none" stroke="#ffd24a" stroke-width="1.3"/>`,
  /* 07.12.: Deadeye-Fallen (archer.js), passend zu den Kartenbildern */
  bellwire:`<path d="M3 26 L4 5 H7 L7.5 26Z M24.5 26 L25 5 H28 L29 26Z" fill="#8a5424" stroke="#1a0e04" stroke-width="1.2" stroke-linejoin="round"/><path d="M5 7.5 H27" stroke="#14161a" stroke-width="2.6"/><path d="M5 7.5 H27" stroke="#e8eef4" stroke-width="1.2"/><path d="M16 7.5 V10.5" stroke="#14161a" stroke-width="1.4"/><path d="M10.5 20 Q10.5 10.5 16 10 Q21.5 10.5 21.5 20 L23 21.8 H9Z" fill="#ffc83a" stroke="#4a3008" stroke-width="1.3" stroke-linejoin="round"/><path d="M13.2 18.5 Q13.2 13.4 15.4 12.4" stroke="#fff4c0" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="16" cy="23.4" r="1.7" fill="#d89a1a" stroke="#4a3008" stroke-width=".8"/><path d="M8.6 12.5 Q7.2 15.5 8.6 18.5 M23.4 12.5 Q24.8 15.5 23.4 18.5" stroke="#f0d890" stroke-width="1" fill="none" stroke-linecap="round"/>`,
  springsnare:`<path d="M27.5 26 Q29.5 14 20 4" stroke="#1a0e04" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M27.5 26 Q29.5 14 20 4" stroke="#b8742e" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M20 4 Q14 7 13 17" stroke="#1a0e04" stroke-width="2.2" fill="none"/><path d="M20 4 Q14 7 13 17" stroke="#f0d890" stroke-width="1" fill="none"/><ellipse cx="13" cy="20" rx="7.5" ry="3.3" fill="none" stroke="#1a0e04" stroke-width="3"/><ellipse cx="13" cy="20" rx="7.5" ry="3.3" fill="none" stroke="#f0d890" stroke-width="1.5"/><path d="M2 25 Q6.5 20.5 11 24 Q6.5 27.5 2 25Z M10 26 Q14.5 22 19 25 Q14.5 28 10 26Z" fill="#5ac83a" stroke="#0a3a10" stroke-width="1"/><path d="M8 2 L9 5 M5 6 L7 7.5" stroke="#f0d890" stroke-width="1" stroke-linecap="round"/>`,
  snarefield:`<ellipse cx="16" cy="19.5" rx="15" ry="7" fill="#3a8a3a" stroke="#0a2a10" stroke-width="1.3"/><path d="M5 17 Q16 13.5 27 17" stroke="#6ac85a" stroke-width="1" fill="none" opacity=".7"/><path d="M10.6 18.5 V13.5" stroke="#1a0e04" stroke-width="2.2" stroke-linecap="round"/><path d="M10.6 18.5 V13.5" stroke="#a8682a" stroke-width="1"/><ellipse cx="8" cy="18.5" rx="3.2" ry="1.5" fill="none" stroke="#1a0e04" stroke-width="2.4"/><ellipse cx="8" cy="18.5" rx="3.2" ry="1.5" fill="none" stroke="#f0d890" stroke-width="1.1"/><path d="M24.1 17.5 V12.5" stroke="#1a0e04" stroke-width="2.2" stroke-linecap="round"/><path d="M24.1 17.5 V12.5" stroke="#a8682a" stroke-width="1"/><ellipse cx="21.5" cy="17.5" rx="3.2" ry="1.5" fill="none" stroke="#1a0e04" stroke-width="2.4"/><ellipse cx="21.5" cy="17.5" rx="3.2" ry="1.5" fill="none" stroke="#f0d890" stroke-width="1.1"/><path d="M17.1 23.5 V18.5" stroke="#1a0e04" stroke-width="2.2" stroke-linecap="round"/><path d="M17.1 23.5 V18.5" stroke="#a8682a" stroke-width="1"/><ellipse cx="14.5" cy="23.5" rx="3.2" ry="1.5" fill="none" stroke="#1a0e04" stroke-width="2.4"/><ellipse cx="14.5" cy="23.5" rx="3.2" ry="1.5" fill="none" stroke="#f0d890" stroke-width="1.1"/><path d="M11.5 14.5 L11 12 M13 14.5 L13.6 12 M24 22.5 L23.5 20 M25.5 22.5 L26.2 20.2 M4.5 22.5 L4 20.5" stroke="#9aff7a" stroke-width=".9" stroke-linecap="round"/>`,
  beartrap:`<ellipse cx="15" cy="17.5" rx="14" ry="7.6" fill="#5a3a1c" stroke="#1a0e04" stroke-width="1.3"/><ellipse cx="15" cy="17" rx="11.5" ry="5.8" fill="#4a525c" stroke="#14161a" stroke-width="1.2"/><ellipse cx="15" cy="17" rx="10" ry="4.6" fill="#140c08"/><path d="M6.2 14.3 L7.5 17.6 L8.8 14.3Z M9.2 13.2 L10.5 17.6 L11.8 13.2Z M12.2 12.8 L13.5 17.6 L14.8 12.8Z M15.2 12.8 L16.5 17.6 L17.8 12.8Z M18.2 13.2 L19.5 17.6 L20.8 13.2Z M21.2 14.3 L22.5 17.6 L23.8 14.3Z M7.8 20.4 L9 16.6 L10.2 20.4Z M10.8 21.1 L12 16.6 L13.2 21.1Z M13.8 21.3 L15 16.6 L16.2 21.3Z M16.8 21.1 L18 16.6 L19.2 21.1Z M19.8 20.4 L21 16.6 L22.2 20.4Z" fill="#eef2f6" stroke="#14161a" stroke-width=".6" stroke-linejoin="round"/><ellipse cx="15" cy="17" rx="2.6" ry="1.2" fill="#c8862a" stroke="#4a3008" stroke-width=".6"/><path d="M6 13.4 Q10 11.6 14 11.4" stroke="#d8e0ea" stroke-width=".8" fill="none" stroke-linecap="round"/><g fill="none" stroke="#14161a" stroke-width="2.4"><ellipse cx="26" cy="23.5" rx="1.8" ry="1.2"/><ellipse cx="29" cy="25.6" rx="1.8" ry="1.2"/></g><g fill="none" stroke="#b8c4d0" stroke-width="1"><ellipse cx="26" cy="23.5" rx="1.8" ry="1.2"/><ellipse cx="29" cy="25.6" rx="1.8" ry="1.2"/></g>`,
  groundtrap:`<ellipse cx="16" cy="19" rx="15" ry="7.6" fill="#3a0a0a" stroke="#1a0404" stroke-width="1.3"/><ellipse cx="16" cy="19" rx="13.4" ry="6.2" fill="none" stroke="#ff4a3a" stroke-width="1" stroke-dasharray="2.4 1.6"/><ellipse cx="16" cy="19" rx="6.5" ry="3" fill="#e0301a" opacity=".55"/><rect x="12.4" y="14.9" width="7.2" height="1.8" rx=".6" fill="#2a3038" stroke="#0a0c10" stroke-width=".7"/><path d="M13 15.1 Q13 11.5 16 11.5 Q19 11.5 19 15.1Z" fill="#b8c4d0" stroke="#14161a" stroke-width="1"/><path d="M14.4 14.1 Q14.6 12.5 16 12.4" stroke="#fff" stroke-width=".7" fill="none" opacity=".8"/><circle cx="16" cy="11.2" r=".8" fill="#ff4a3a"/><rect x="4.4" y="18.9" width="7.2" height="1.8" rx=".6" fill="#2a3038" stroke="#0a0c10" stroke-width=".7"/><path d="M5 19.1 Q5 15.5 8 15.5 Q11 15.5 11 19.1Z" fill="#b8c4d0" stroke="#14161a" stroke-width="1"/><path d="M6.4 18.1 Q6.6 16.5 8 16.4" stroke="#fff" stroke-width=".7" fill="none" opacity=".8"/><circle cx="8" cy="15.2" r=".8" fill="#ff4a3a"/><rect x="20.4" y="18.9" width="7.2" height="1.8" rx=".6" fill="#2a3038" stroke="#0a0c10" stroke-width=".7"/><path d="M21 19.1 Q21 15.5 24 15.5 Q27 15.5 27 19.1Z" fill="#b8c4d0" stroke="#14161a" stroke-width="1"/><path d="M22.4 18.1 Q22.6 16.5 24 16.4" stroke="#fff" stroke-width=".7" fill="none" opacity=".8"/><circle cx="24" cy="15.2" r=".8" fill="#ff4a3a"/><rect x="12.4" y="23.4" width="7.2" height="1.8" rx=".6" fill="#2a3038" stroke="#0a0c10" stroke-width=".7"/><path d="M13 23.6 Q13 20 16 20 Q19 20 19 23.6Z" fill="#b8c4d0" stroke="#14161a" stroke-width="1"/><path d="M14.4 22.6 Q14.6 21 16 20.9" stroke="#fff" stroke-width=".7" fill="none" opacity=".8"/><circle cx="16" cy="19.7" r=".8" fill="#ff4a3a"/>`,
};
const trapSvg = k => `<svg viewBox="0 0 32 28" width="100%" height="100%">${T[k] || ''}</svg>`;
Object.keys(T).forEach(k => { if(C3_TRAPS[k]) C3_TRAPS[k].art = trapSvg(k); });
window.C3_TRAP_SVG = trapSvg;
/* ---------- Status-Symbole ---------- */
Object.assign(SVG, {
  c3sigilIcon: KRI('<circle cx="20" cy="20" r="15" fill="#2a0e04" stroke="#ff7a3a" stroke-width="2.6"/><circle cx="20" cy="20" r="10" fill="none" stroke="#ff7a3a" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M20 12 L27 25 H13Z" fill="none" stroke="#ffd0a0" stroke-width="2.2"/>'),
  c3sealedIcon: KRI('<path d="M4 14 Q14 8 20 16 Q26 24 36 18" stroke="#5aa81a" stroke-width="4" fill="none"/><rect x="12" y="18" width="16" height="14" rx="2.5" fill="#d8a83a" stroke="#4a3008" stroke-width="2"/><path d="M15 18 V14 A5 5 0 0 1 25 14 V18" fill="none" stroke="#e8e0d0" stroke-width="2.6"/>'),
  c3chainIcon: KRI('<g fill="none" stroke="#9aa6b4" stroke-width="3.4"><ellipse cx="11" cy="20" rx="7" ry="5"/><ellipse cx="20" cy="20" rx="7" ry="3"/><ellipse cx="29" cy="20" rx="7" ry="5"/></g><path d="M8 32 L12 27 L16 32" stroke="#ff4a4a" stroke-width="2.2" fill="none"/>'),
  c3lifeIcon: KRI('<path d="M20 34 Q4 24 5 14 Q6 6 13 6 Q17 6 20 11 Q23 6 27 6 Q34 6 35 14 Q36 24 20 34Z" fill="#ff7a9a" stroke="#6a1a2a" stroke-width="2.2"/><path d="M8 20 H14 L17 14 L21 26 L24 20 H32" stroke="#fff" stroke-width="2.2" fill="none" stroke-linejoin="round"/>'),
  c3radIcon: KRI('<circle cx="20" cy="20" r="9" fill="#fff4c0" stroke="#a8861a" stroke-width="2"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path transform="rotate(${a} 20 20)" d="M20 8 V3" stroke="#ffd24a" stroke-width="3" stroke-linecap="round"/>`).join('')),
  c3ovlIcon: KRI('<path d="M10 6 H30 L27 28 Q20 35 13 28Z" fill="#fff8d8" stroke="#8a7a3a" stroke-width="2"/><path d="M11 15 H29 L27 28 Q20 35 13 28Z" fill="#ffe27a"/><path d="M12 6 Q7 20 6 36 M28 6 Q34 20 34 36" stroke="#ffe27a" stroke-width="3" fill="none"/>'),
  c3wepIcon: KRI('<path d="M27 4 L35 6 L33 13 L14 32 L8 26Z" fill="#bff4ff" stroke="#1a5a6a" stroke-width="2"/><path d="M6 24 L16 34 M4 36 L10 30" stroke="#8a6a2a" stroke-width="3.4" stroke-linecap="round"/>'),
  c3scentIcon: KRI('<path d="M20 4 Q31 18 30 25 A10 10 0 0 1 10 25 Q9 18 20 4Z" fill="#d8182a" stroke="#4a0408" stroke-width="2.2"/><path d="M14 22 Q20 16 26 22" stroke="#ffd0c0" stroke-width="2" fill="none"/><circle cx="16" cy="28" r="2" fill="#2a0404"/><circle cx="24" cy="28" r="2" fill="#2a0404"/>'),
  c3prizeIcon: KRI('<path d="M11 6 H29 V14 Q29 24 20 26 Q11 24 11 14Z" fill="#ffd24a" stroke="#7a5208" stroke-width="2"/><rect x="15" y="26" width="10" height="5" fill="#b8860b"/><rect x="11" y="31" width="18" height="5" rx="1" fill="#7a5208"/>'),
  c3openIcon: KRI('<g fill="none" stroke="#ff4a4a" stroke-width="2.4"><circle cx="20" cy="20" r="12"/><path d="M20 3 V10 M20 30 V37 M3 20 H10 M30 20 H37"/></g><path d="M20 15 L25 18 V22 Q25 26 20 28 Q15 26 15 22 V18Z" fill="#c8d8ee" stroke="#3a4a6a" stroke-width="1.4"/>'),
  c3scrapIcon: KRI('<path d="M20 4 L34 10 V20 Q34 32 20 37 Q6 32 6 20 V10Z" fill="#8a96a4" stroke="#2a3038" stroke-width="2.2"/><path d="M12 16 L18 20 M22 26 L28 30 M24 12 L28 16" stroke="#3a424a" stroke-width="2.4"/>'),
  c3dcatchIcon: KRI('<circle cx="20" cy="15" r="11" fill="none" stroke="#c8a870" stroke-width="2.6"/><path d="M20 4 L28 20 L12 20Z M9 15 H31" stroke="#e0d8ff" stroke-width="1.4" fill="none"/><path d="M14 26 V36 M26 26 V36" stroke="#8a7aff" stroke-width="3"/>'),
  c3apexIcon: KRI('<ellipse cx="20" cy="24" rx="13" ry="10" fill="#2a8aa8" stroke="#0a2a3a" stroke-width="2"/><circle cx="15" cy="22" r="2" fill="#fff"/><circle cx="25" cy="22" r="2" fill="#fff"/><path d="M7 12 L12 4 L16 12 L20 2 L24 12 L28 4 L33 12" stroke="#ffd24a" stroke-width="2.4" fill="none"/>'),
  c3groveIcon: KRI('<path d="M20 36 V24" stroke="#6a3a14" stroke-width="4"/><circle cx="20" cy="16" r="12" fill="#3aa86a" stroke="#0a3a1a" stroke-width="2"/><path d="M13 16 H27 M20 9 V23" stroke="#e8fff0" stroke-width="2.4"/>'),
  c3guardIcon: KRI('<path d="M20 4 L34 10 V20 Q34 32 20 37 Q6 32 6 20 V10Z" fill="#4a3a8a" stroke="#c8b8ff" stroke-width="2.2"/><path d="M23 12 A9 9 0 1 0 29 25 A7 7 0 1 1 23 12Z" fill="#fff4c0"/>'),
  c3trapKwIcon: KRI('<path d="M4 30 H36" stroke="#4a3a2a" stroke-width="3"/><path d="M6 30 L10 18 L14 30 M18 30 L22 18 L26 30 M28 30 L32 18 L36 30" fill="#c8d0da" stroke="#2a3038" stroke-width="1.6"/><circle cx="20" cy="10" r="4" fill="#ffd24a" stroke="#7a5208" stroke-width="1.4"/>'),
  c3pushIcon: KRI('<ellipse cx="11" cy="20" rx="5" ry="10" fill="#100620" stroke="#b47cff" stroke-width="2"/><path d="M16 20 H33 M27 13 L34 20 L27 27" stroke="#e0c8ff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
});
Object.assign(STATUS, {
  c3sigil:{icon:'c3sigilIcon', tip:n => `Sigil ${n}: detonates at the start of the Runebinder's next turn for ${n} damage (ignores Block).`},
  c3sealed:{icon:'c3sealedIcon', tip:n => `Sealed Veins: Poison can't be removed or reduced by enemy effects (${n} round${n > 1 ? 's' : ''} left).`},
  c3oath:{icon:'oathIcon', tip:(n, u) => { const w = u && u.kxOath && S.heroes[u.kxOath]; return `Guardian's Oath: ${n}% of the damage you take goes to ${w ? w.name : 'the Thornwarden'}. Enemies that hit you take ${w ? w.name + "'s" : 'their'} Thorns.`; }},
  c3life:{icon:'c3lifeIcon', flag:true, tip:() => 'Lifeline: whenever one of the two linked heroes is healed, the other heals 50% of it.'},
  c3rad:{icon:'c3radIcon', tip:n => `Radiance ${n}: your next Attack deals +${n} damage on its first hit.`},
  c3ovl:{icon:'c3ovlIcon', flag:true, tip:n => `Overflowing Light: ${n}% of your overheal becomes Radiance.`},
  c3wep:{icon:'c3wepIcon', tip:n => `Soul Weapon (${n} charge${n > 1 ? 's' : ''}): each Attack card deals extra damage on its first hit and uses a charge.`},
  c3scent:{icon:'c3scentIcon', tip:n => `Scent of Blood (buff): your Attacks deal +${n} damage per hit against Bleeding enemies.`},
  c3prize:{icon:'c3prizeIcon', tip:n => `Prize Fighter (buff): whenever an Attack with your Counterstrike bonus kills an enemy, gain ${n} Gold.`},
  c3open:{icon:'c3openIcon', tip:n => `Open Season (buff): whenever a Back Attack card hits a Vulnerable enemy, gain ${n} Block (once per card).`},
  c3scrap:{icon:'c3scrapIcon', tip:n => `Scrap Armor (buff): whenever a created card vanishes, gain ${n} Block.`},
  c3dcatch:{icon:'c3dcatchIcon', tip:n => `Dreamcatcher (buff): whenever an enemy has a Nightmare, heal ALL heroes ${n} HP.`},
  c3apex:{icon:'c3apexIcon', flag:true, tip:(n, u) => 'Apex Predator (buff): while you have exactly 1 Servant, it attacks ' + (c3fx(u, 'c3apex') ? 'two more times' : 'one more time') + ' each turn.'},
  c3grove:{icon:'c3groveIcon', tip:n => `Sacred Grove: until the Druid's next turn, heroes below 50% HP take ${n}% less damage.`},
  c3guard:{icon:'c3guardIcon', tip:n => `Guardian of Sleep: enemies with Dream deal ${n}% less damage to this hero and gain Dream when they attack it.`},
});
Object.assign(STATUS_LABEL, {c3oath:"Guardian's Oath", c3sigil:'Sigil', c3sealed:'Sealed Veins', c3life:'Lifeline', c3rad:'Radiance', c3ovl:'Overflowing Light', c3wep:'Soul Weapon',
  c3scent:'Scent of Blood', c3prize:'Prize Fighter', c3open:'Open Season', c3scrap:'Scrap Armor', c3dcatch:'Dreamcatcher', c3apex:'Apex Predator', c3grove:'Sacred Grove', c3guard:'Guardian of Sleep'});
['c3sigil', 'c3sealed'].forEach(k => DEBUFF_SET.add(k));
GLOSS_STATUS.push(
  ['c3trapKwIcon', 'Trap', 'Is set on an enemy and stays there until that enemy attacks: it triggers right before the attack (any attack type). Different Traps on one enemy all trigger; the same Trap replaces itself. Trap damage counts as the owner\'s hit (Mark, Vulnerable, Greed, Might).'],
  ['c3pushIcon', 'Push', 'Swaps the target with the enemy directly behind it. Enemies with Taunt and bosses stay where they are.'],
  ['c3radIcon', 'Radiance', 'Stored from overhealing (Overflowing Light). The hero\'s next Attack deals that much more damage on its first hit, then Radiance is used up.'],
  ['c3sealedIcon', 'Sealed Veins', 'For a few rounds, Poison on enemies can\'t be removed or reduced by enemy effects. It still ticks down normally.'],
  ['c3chainIcon', 'Pain Chain', 'Chains enemies together: whenever one of them takes Attack damage, the others lose 30% of it as HP (ignores Block). Lasts until a chained enemy dies. Each enemy can be in only one chain.'],
  ['c3lifeIcon', 'Lifeline', 'Links two heroes until the end of the fight: whenever one is healed, the other heals 50% of it. Only one Lifeline at a time.'],
  ['c3sigilIcon', 'Sigil', 'A Sigil with a value lies on an enemy. At the start of the Runebinder\'s next turn it detonates for its value as damage (ignores Block). A second Sigil on the same enemy adds its value.'],
  ['c3wepIcon', 'Soul Weapon', 'A hero carries a weapon with charges: each Attack card deals extra damage on its first hit and uses a charge. A hero carries at most one weapon.'],
);
Object.assign(KW_TERMS, {'Trap':['Trap', 'Traps'], 'Push':['Push'], 'Radiance':['Radiance'], 'Sealed Veins':['Sealed Veins'], 'Pain Chain':['Pain Chain', 'Pain Chains', 'Chain'], 'Lifeline':['Lifeline'], 'Sigil':['Sigil', 'Sigils'], 'Soul Weapon':['Soul Weapon']});
}
/* ---------- Fallen: Darstellung unter dem Gegner (nebeneinander, ohne Überlappung) ---------- */
function c3TrapRender(e, placed, fade){
  if(PREVIEW || !e || !e.el) return;
  let box = e.el.querySelector('.c3traps');
  const sp = e.el.querySelector('.sprite'); if(!sp) return;
  if(!box){ box = document.createElement('div'); box.className = 'c3traps'; e.el.appendChild(box); }
  const L = e.dead ? [] : (e.c3traps || []);
  const cur = [...box.children].filter(x => !x.classList.contains('gone'));
  for(const el of cur){ if(!L.some(t => t.k === el.dataset.k)){ el.classList.add('gone', fade ? 'fade' : 'fire'); setTimeout(() => el.remove(), 650); } }
  for(const t of L){
    if(cur.some(x => x.dataset.k === t.k)){ const el = cur.find(x => x.dataset.k === t.k); el.dataset.tip = `${C3_TRAPS[t.k].name} (Trap): ${C3_TRAPS[t.k].tip(t)}`; continue; }
    const el = document.createElement('div'); el.className = 'c3trap' + (placed === t.k ? ' new' : ''); el.dataset.k = t.k;
    el.innerHTML = C3_TRAP_SVG(t.k); el.dataset.tip = `${C3_TRAPS[t.k].name} (Trap): ${C3_TRAPS[t.k].tip(t)}`;
    box.appendChild(el);
  }
  const top = sp.offsetTop + sp.offsetHeight - (box.offsetHeight || 44) + 4; box.style.top = top + 'px';   // 07.12.: unten buendig an den Fuessen, nicht ueber dem Namen
  box.classList.toggle('many', L.length > 2);
}
function c3TrapFireFx(e, k){
  if(PREVIEW || !e.el) return;
  const el = [...e.el.querySelectorAll('.c3trap')].find(x => x.dataset.k === k && !x.classList.contains('gone'));
  if(el){ el.classList.add('trig'); }
  try { AX.sparks(e, ['#ffd24a', '#fff', '#ff8a4a'], 10, {at:'feet', dy:-6, dir:-Math.PI / 2, spread:2.2, dist:34, sz:3, shape:'glint', dur:520}); AX.flash(e, '#ffd24a', {b:1.2}); AUDIO.sfx('hit', {hero:false, blocked:false}); } catch(x){}
}
/* ---------- Siegel, Kette, Krähen, Portal ---------- */
function c3SigilFx(e){ if(PREVIEW) return; AX.icon(e, `<svg viewBox="-20 -20 40 40" width="44" height="44"><circle r="16" fill="none" stroke="#ff7a3a" stroke-width="2.4"/><circle r="11" fill="none" stroke="#ffd0a0" stroke-width="1.2" stroke-dasharray="3 2"/><path d="M0 -8 L7 5 H-7Z" fill="none" stroke="#ffd0a0" stroke-width="2"/></svg>`,
  [{transform:'scale(2) rotate(-90deg)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.4}, {transform:'scale(1)', opacity:1, offset:.8}, {transform:'scale(.6)', opacity:0}], 900, {z:30}); }
function c3SigilBoomFx(e){ if(PREVIEW) return; AX.ring(e, '#ff7a3a', 90, {dur:420}); AX.sparks(e, ['#ff7a3a', '#ffd0a0', '#fff'], 14, {dist:50, sz:4, dur:560}); AX.flash(e, '#ff7a3a', {b:1.5}); }
function c3CrowFx(h, e){ if(PREVIEW) return; AX.icon(e, `<svg viewBox="-14 -10 28 20" width="34" height="24"><path d="M-12 0 Q-6 -6 0 -2 Q6 -8 12 -4 Q6 0 4 4 Q0 2 -2 4 Q-4 0 -12 0Z" fill="#14141e" stroke="#4a4a6a"/></svg>`,
  [{transform:'translate(-80px,-60px) scale(.7)', opacity:0}, {transform:'translate(-10px,-6px) scale(1)', opacity:1, offset:.7}, {transform:'translate(20px,-30px) scale(.8)', opacity:0}], 460, {z:30}); }
function c3PortalMark(e){ if(PREVIEW) return; AX.ring(e, '#b47cff', 60, {at:'feet', flat:true, dur:500}); }
function c3PortalBoom(e){ if(PREVIEW) return; AX.ring(e, '#b47cff', 80, {dur:420}); AX.sparks(e, ['#b47cff', '#e0c8ff', '#fff'], 12, {dist:42, sz:3, shape:'glint', dur:520}); }
function c3ChainFx(a, b){ if(PREVIEW || !b.el) return; AX.flash(b, '#9aa6b4', {b:1.2}); AX.sparks(b, ['#c8d0da', '#ff6a6a'], 5, {dist:20, sz:3, dur:380}); }
let c3ChainRaf = 0;
function c3ChainDraw(){
  if(PREVIEW || c3ChainRaf) return;
  c3ChainRaf = requestAnimationFrame(() => { c3ChainRaf = 0;
    let svg = document.getElementById('c3chains');
    const G = S.c3pcg && inCombat() ? Object.values(S.c3pcg) : [];
    if(!G.length){ if(svg) svg.innerHTML = ''; return; }
    if(!svg){ svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'c3chains'; document.body.appendChild(svg); }
    svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight);
    const pos = id => { const e = S.enemies.find(x => x.id === id); if(!e || e.dead || !e.el) return null; const sp = e.el.querySelector('.sprite'); if(!sp) return null; const r = sp.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .8]; };
    const tight = S.c3tight && S.c3tight.r === S.round;
    let out = '';
    for(const g of G){ const P = g.ids.map(pos).filter(Boolean).sort((a, b) => a[0] - b[0]);
      for(let i = 0; i + 1 < P.length; i++){ const [x1, y1] = P[i], [x2, y2] = P[i + 1];
        out += `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.max(y1, y2) + 22} ${x2} ${y2}" class="c3chainln${tight ? ' tight' : ''}"/>`; } }
    svg.innerHTML = out; });
}
addEventListener('resize', () => { try { c3ChainDraw(); } catch(e){} });
{ const _uu = updateUnit; updateUnit = function(u){
    const r = _uu.apply(this, arguments);
    try { if(!PREVIEW && u && !u.hero && u.el){ if((u.c3traps && u.c3traps.length) || u.el.querySelector('.c3traps')) c3TrapRender(u); if(S.c3pcg && Object.keys(S.c3pcg).length) c3ChainDraw(); } } catch(e){}
    return r; }; }
/* Siegel: Vorschau auf der HP-Leiste (wie DoT) */
{ const _dp = dotPreview; dotPreview = function(u, el){
    const r = _dp.apply(this, arguments);
    try { if(PREVIEW || u.hero) return r; const bar = el.querySelector('.hp'); if(!bar) return r;
      let S_ = bar.querySelector('.hpdot.c3sig'); const n = u.status && u.status.c3sigil || 0;
      if(!S_){ S_ = document.createElement('div'); S_.className = 'hpdot c3sig'; bar.appendChild(S_); }
      if(!n){ S_.classList.remove('on'); return r; }
      const used = [...bar.querySelectorAll('.hpdot.on:not(.c3sig)')].reduce((a, x) => a + (parseFloat(x.style.width) || 0), 0);
      const M = u.maxHp || 1, hp = Math.max(0, u.hp), w = Math.min(n, Math.max(0, hp - used / 100 * M));
      S_.classList.add('on'); S_.style.width = (w / M * 100) + '%'; S_.style.left = ((hp - used / 100 * M - w) / M * 100) + '%';
      S_.classList.toggle('lethal', n >= hp - used / 100 * M);
      { const add = `Sigil: ${n} damage at the start of the Runebinder's next turn`; bar.dataset.tip = (bar.dataset.tip ? bar.dataset.tip + '; ' : '') + add; const hx = tpSeg('c3sig', add); bar._tipHtml = bar._tipHtml ? bar._tipHtml + '<br>' + hx : hx; }
    } catch(e){}
    return r; }; }
/* ---------- Status-Anzeigen für alle neuen Effekte (aus dem Zustand abgeleitet, vor jedem Zeichnen) ---------- */
Object.assign(SVG, {
  c3portalIcon: KRI('<ellipse cx="20" cy="22" rx="15" ry="9" fill="#100620" stroke="#b47cff" stroke-width="2.6"/><ellipse cx="20" cy="22" rx="9" ry="5" fill="none" stroke="#e0c8ff" stroke-width="1.4" stroke-dasharray="3 2"/><path d="M20 4 V12 M12 8 L15 13 M28 8 L25 13" stroke="#ff9aff" stroke-width="2.4" stroke-linecap="round"/>'),
  c3dayIcon: KRI('<path d="M5 28 Q5 17 14 17 Q16 9 23 11 Q32 9 34 18 Q39 21 36 28Z" fill="#e8e0ff" stroke="#4a3a8a" stroke-width="2"/><path d="M15 34 H25 M18 30 L14 34 L18 38" stroke="#9a7aff" stroke-width="2.4" fill="none" stroke-linecap="round"/>'),
  c3sanctIcon: KRI('<path d="M20 4 L34 10 V20 Q34 32 20 37 Q6 32 6 20 V10Z" fill="#ffe9a8" stroke="#7a5a10" stroke-width="2.2"/><path d="M17 12 H23 V18 H29 V24 H23 V30 H17 V24 H11 V18 H17Z" fill="#7ae86a" stroke="#1a5a1a" stroke-width="1.4"/>'),
  c3anchorIcon: KRI('<path d="M20 8 V34 M10 27 Q12 36 20 36 Q28 36 30 27 M14 13 H26" stroke="#c8d0da" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="20" cy="7" r="3.4" fill="none" stroke="#c8d0da" stroke-width="2.4"/><path d="M20 17 L25 22 L20 27 L15 22Z" fill="#b47cff"/>'),
  c3paradoxIcon: KRI('<path d="M8 12 Q20 0 32 12 Q20 24 8 12Z" fill="none" stroke="#e0c8ff" stroke-width="2.4"/><path d="M8 28 Q20 40 32 28 Q20 16 8 28Z" fill="none" stroke="#b47cff" stroke-width="2.4"/><circle cx="20" cy="20" r="3" fill="#fff"/>'),
  c3summonIcon: KRI('<circle cx="20" cy="22" r="14" fill="none" stroke="#b47cff" stroke-width="2.4" stroke-dasharray="4 3"/><path d="M20 8 L23 17 L32 17 L25 23 L28 32 L20 26 L12 32 L15 23 L8 17 L17 17Z" fill="#e0c8ff" stroke="#3a1a5a" stroke-width="1.6" stroke-linejoin="round"/>'),
  c3heatIcon: KRI('<path d="M20 4 Q30 14 26 22 Q32 20 31 13 Q38 22 33 31 Q28 38 20 38 Q11 38 7 30 Q4 22 11 15 Q12 22 16 23 Q12 12 20 4Z" fill="#ff8a3a" stroke="#5a1a04" stroke-width="2"/><rect x="14" y="24" width="12" height="9" rx="1.6" fill="#ffd8a8" stroke="#5a1a04" stroke-width="1.4"/>'),
  c3tightIcon: KRI('<g fill="none" stroke-width="3"><ellipse cx="13" cy="20" rx="8" ry="5" stroke="#163432"/><ellipse cx="27" cy="20" rx="8" ry="5" stroke="#163432"/><ellipse cx="13" cy="20" rx="8" ry="5" stroke="#a8e4de" stroke-width="1.4"/><ellipse cx="27" cy="20" rx="8" ry="5" stroke="#a8e4de" stroke-width="1.4"/></g><path d="M4 8 L10 14 M36 8 L30 14 M4 32 L10 26 M36 32 L30 26" stroke="#ff5a5a" stroke-width="2.6" stroke-linecap="round"/>'),
  c3decoyIcon: KRI('<path d="M8 12 L20 6 L32 12 L28 34 H12Z" fill="#c8a060" stroke="#3a2408" stroke-width="2"/><path d="M14 20 L26 30 M26 20 L14 30" stroke="#ff4a4a" stroke-width="3" stroke-linecap="round"/>'),
  sgDTIcon: KRI('<circle cx="15" cy="21" r="11" fill="#2a2440" stroke="#ffd24a" stroke-width="2.2"/><circle cx="25" cy="19" r="11" fill="none" stroke="#ff7a3a" stroke-width="2.2"/><path d="M15 14 V21 L19 24 M25 12 V19 L29 22" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  sgViralIcon: KRI('<rect x="11" y="4" width="18" height="32" rx="4" fill="#2a2a30" stroke="#0a0a0e" stroke-width="1.6"/><rect x="13.6" y="8" width="12.8" height="22" rx="1.6" fill="#ffc4ec"/><path d="M20 24 Q14 19 16 15 Q18 13 20 16 Q22 13 24 15 Q26 19 20 24Z" fill="#ff2a6a"/><text x="31" y="36" font-size="11" font-weight="900" fill="#7aff8a" stroke="#0a2a0a" stroke-width=".8">0</text>'),
  sgDuettIcon: KRI('<g stroke="#2a1a08" stroke-width="1.6"><path d="M13 28 V8 L27 5 V25" fill="none" stroke="#ffd24a" stroke-width="3"/><ellipse cx="10" cy="29" rx="5" ry="4" fill="#ffd24a"/><ellipse cx="24" cy="26" rx="5" ry="4" fill="#ffd24a"/></g><text x="23" y="38" font-size="11" font-weight="900" fill="#fff" stroke="#2a1a08" stroke-width=".8">×2</text>'),
  sgRisingIcon: KRI('<path d="M8 32 L16 22 L22 27 L32 12" fill="none" stroke="#9af07a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 11 H33 V18" fill="none" stroke="#9af07a" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="11" cy="14" rx="4" ry="3" fill="#ffd24a" stroke="#2a1a08" stroke-width="1.2"/><path d="M14.6 14 V5" stroke="#2a1a08" stroke-width="1.6"/>'),
  sgRequiemIcon: KRI('<circle cx="20" cy="20" r="15" fill="none" stroke="#fff4c0" stroke-width="2.6"/><path d="M20 9 V31 M13 16 H27" stroke="#fff4c0" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="20" r="15" fill="#fff4c0" opacity=".12"/>'),
  sgBlindIcon: KRI('<path d="M20 4 L23 15 L34 12 L26 20 L34 28 L23 25 L20 36 L17 25 L6 28 L14 20 L6 12 L17 15Z" fill="#fff8c8" stroke="#8a6a10" stroke-width="1.6" stroke-linejoin="round"/><circle cx="20" cy="20" r="4" fill="#fff"/>'),
  c3sweetIcon: KRI('<path d="M24 5 A14 14 0 1 0 34 25 A10 10 0 1 1 24 5Z" fill="#d8c8ff" stroke="#4a3a8a" stroke-width="2"/><path d="M27 28 h8 M31 24 v8" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'),
});
const c3Nm = u => u ? (u.hero ? heroLabel(u.id) : u.name) : '?';
Object.assign(STATUS, {
  c3chain:{icon:'c3chainIcon', tip:(n, u) => { const g = c3ChainOf(u); if(!g) return `Pain Chain ${n}%: whenever a chained enemy takes Attack damage, the others lose ${n}% of it as HP (ignores Block). Ends when a chained enemy dies.`; const o = g.ids.filter(id => id !== u.id).map(id => S.enemies.find(x => x.id === id)).filter(x => x && !x.dead).map(c3Nm);
    return `Pain Chain: chained to ${o.join(', ')}. Whenever this enemy takes Attack damage, ${o.length > 1 ? 'each of the others loses' : 'its partner loses'} ${n}% of it as HP (ignores Block). Ends when a chained enemy dies.`; }},
  c3trapped:{icon:'c3trapKwIcon', tip:(n, u) => `Trapped: ${(u.c3traps || []).map(t => `${C3_TRAPS[t.k].name} – ${C3_TRAPS[t.k].tip(t).replace(/^When this enemy attacks: /, '')}`).join('; ')} Triggers right before its next attack.`},
  c3portal:{icon:'c3portalIcon', tip:n => `Unstable Portal: takes ${n} damage at the start of the Rift Architect's next turn.`},
  c3day:{icon:'c3dayIcon', tip:(n, u) => `Daydream: your next card this turn costs 1 less. If it is an Attack, it applies ${n} Dream.`},
  c3sanct:{icon:'c3sanctIcon', tip:n => `Sanctified Shield: at the start of the next turn, heal 1 HP for every 2 Block you still have (max ${n}).`},
  c3anchor:{icon:'c3anchorIcon', flag:true, tip:() => 'Runic Anchor: at the start of your next turn, gain 1 Energy and 1 Momentum.'},
  c3paradox:{icon:'c3paradoxIcon', tip:n => `Paradox: at the start of your next turn, ${n} Attack${n > 1 ? 's' : ''} from this turn ${n > 1 ? 'are' : 'is'} played again for free (random targets).`},
  c3sweet:{icon:'c3sweetIcon', tip:n => `Sweet Dreams: draw ${n} extra card${n > 1 ? 's' : ''} at the start of the next round.`},
  c3summon:{icon:'c3summonIcon', flag:true, tip:(n, u) => { const s = c3SummonerOf(u); return `Summoned by ${s ? s.name : 'its master'}: flees when ${s ? s.name : 'it'} dies.`; }},
  c3heat:{icon:'c3heatIcon', tip:n => `Overheat: created cards deal and block +${n}% this turn.`},
  c3tight:{icon:'c3tightIcon', tip:n => `Tighten the Chain: Pain Chains pass on ${n}% this round.`},
  c3decoy:{icon:'c3decoyIcon', tip:n => `Tripped: its next attack deals ${n}% less damage.`},
  sgDT:{icon:'sgDTIcon', tip:n => `Double Time: your next ${n > 1 ? n + ' Choose cards' : 'Choose card'} this turn ${n > 1 ? 'do' : 'does'} both sides.`},
  sgViralOn:{icon:'sgViralIcon', tip:n => `Viral Hit: your next ${n > 1 ? n + ' Encores' : 'Encore'} this turn ${n > 1 ? 'are' : 'is'} free.`},
  sgDuettOn:{icon:'sgDuettIcon', flag:true, tip:() => 'Duett: until Melody\'s next turn, only this hero\'s cards give her Cheer – 2 each.'},
  sgRisingOn:{icon:'sgRisingIcon', flag:true, tip:() => 'Rising Orchestra: until Melody\'s next turn, this hero\'s cards give her +1 extra Cheer.'},
  sgRequiemOn:{icon:'sgRequiemIcon', tip:n => `Requiem: the next hero who would die this round survives with 1 HP and heals ${n}.`},
  sgBlindOn:{icon:'sgBlindIcon', tip:n => `Blinding Lights: enemies that hit this Spotlight hero this round take ${n} damage.`},
});
STATUS.c3life.tip = (n, u) => { const p = c3LifeOf(u); return `Lifeline: linked with ${p ? c3Nm(p) : 'an ally'}. Whenever one of you is healed, the other heals 50% of it.`; };
Object.assign(STATUS_LABEL, {c3chain:'Pain Chain', c3trapped:'Trapped', c3portal:'Unstable Portal', c3day:'Daydream', c3sanct:'Sanctified Shield', c3anchor:'Runic Anchor', c3paradox:'Paradox', c3sweet:'Sweet Dreams', c3summon:'Summoned', c3heat:'Overheat', c3tight:'Tighten the Chain', c3decoy:'Tripped', sgDT:'Double Time', sgViralOn:'Viral Hit', sgDuettOn:'Duett', sgRisingOn:'Rising Orchestra', sgRequiemOn:'Requiem', sgBlindOn:'Blinding Lights'});
['c3chain', 'c3trapped', 'c3portal'].forEach(k => DEBUFF_SET.add(k));
const C3_DERIVED = ['c3chain', 'c3trapped', 'c3portal', 'c3day', 'c3sanct', 'c3anchor', 'c3paradox', 'c3sweet', 'c3summon', 'c3heat', 'c3tight', 'c3decoy', 'sgDT', 'sgViralOn', 'sgDuettOn', 'sgRisingOn', 'sgRequiemOn', 'sgBlindOn'];
try { LOCKED_BUFFS.add('c3summon'); } catch(x){}   // 20.12. (Nutzer): 'Summoned by its master' ist eine feste Mechanik – nicht stehlbar, nicht entfernbar
try { ['c3decoy'].forEach(k => DEBUFF_SET.add(k)); } catch(e){}
function c3StatusSync(u){
  if(!u || !u.status) return;
  const st = u.status, set = (k, v) => { if(v) st[k] = v; else delete st[k]; };
  const P = S.pendingFx || [];
  if(!u.hero){
    const g = c3ChainOf(u); set('c3chain', g && !u.dead ? c3ChainPct(g) : 0);
    set('c3trapped', u.dead ? 0 : (u.c3traps || []).length);
    set('c3portal', u.dead ? 0 : P.filter(f => f.kind === 'c3uportal' && f.t === u.id).reduce((a, f) => a + f.n, 0));
    set('c3summon', !u.dead && u.minion && c3SummonerOf(u) ? 1 : 0);
    set('c3decoy', 0);                                                    // Tripwire wirkt sofort auf genau diesen Angriff – kein Dauer-Symbol
  } else {
    set('c3day', u.c3day && u.c3day.r === S.round ? u.c3day.n : 0);
    set('c3sanct', u.c3sanct ? u.c3sanct.max : 0);
    set('c3anchor', P.some(f => f.kind === 'c3anchor' && f.h === u.id) ? 1 : 0);
    set('c3paradox', P.filter(f => f.kind === 'c3paradox' && f.h === u.id).reduce((a, f) => a + f.list.length, 0));
    set('c3sweet', 0);
    set('c3heat', S.c3heat && S.c3heat.r === S.round && S.c3heat.h === u.id ? S.c3heat.pct : 0);
    set('c3tight', S.c3tight && S.c3tight.r === S.round && S.c3tight.h === u.id ? S.c3tight.pct : 0);
    set('sgDT', u.sgDT > 0 ? u.sgDT : 0); set('sgViralOn', u.sgViral > 0 ? u.sgViral : 0);
    const mel = (S.party ? living() : []).filter(m => m.spec === 'melody' && !m.dead);
    set('sgDuettOn', mel.some(m => m.sgDuett === u.id) ? 1 : 0); set('sgRisingOn', mel.some(m => m.sgRising === u.id) ? 1 : 0);
    set('sgRequiemOn', !u.dead && S.sgRequiem && S.sgRequiem.round === S.round ? S.sgRequiem.n : 0);
    set('sgBlindOn', !u.dead && S.sgBlind && S.sgBlind.round === S.round && sgInSpot(u) ? S.sgBlind.n : 0);
  }
}
{ const _uu2 = updateUnit; updateUnit = function(u){ try { if(!PREVIEW) c3StatusSync(u); } catch(e){} return _uu2.apply(this, arguments); }; }
/* Kette/Fallen ändern sich an mehreren Gegnern gleichzeitig: alle neu zeichnen */
{ const _cd = c3ChainDraw; c3ChainDraw = function(){ const r = _cd.apply(this, arguments); try { if(!PREVIEW && !S._c3sy){ S._c3sy = true; (S.enemies || []).forEach(e => { if(e.el && !e.dead) updateUnit(e); }); S._c3sy = false; } } catch(e){ S._c3sy = false; } return r; }; }

function c3SummonerOf(u){ if(!u || !u.minion) return null; const own = (S.enemies || []).find(o => o.id === u.summoner && !o.dead); if(own) return own; return (S.enemies || []).find(o => !o.dead && o !== u && o.passive && o.passive.summoner) || null; }
/* Next Attack beim Gladiator: Dreizack statt Axt */
SVG.krnextGlIcon = KRI('<path d="M20 36 V12" stroke="#7a5428" stroke-width="3.2" stroke-linecap="round"/><path d="M11 6 V14 Q11 18 20 18 Q29 18 29 14 V6 M20 3 V18" stroke="#d8dee8" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M8.5 8 L11 3.5 L13.5 8 M17.5 5 L20 0.5 L22.5 5 M26.5 8 L29 3.5 L31.5 8" fill="#d8dee8"/><path d="M4 29 h11 M9.5 23.5 v11" stroke="#ffd04a" stroke-width="3.8" stroke-linecap="round"/>');
try { STATUS.krnext.iconFor = u => u && u.spec === 'gladiator' ? 'krnextGlIcon' : 'krnextIcon'; } catch(e){}
// Counterstrike (Gladiator): goldener Schild bleibt, davor schräg der Dreizack (Nutzerwunsch 01.12.)
SVG.gcounterIcon = KRI('<path d="M20 4 L33 9 V20 Q33 31 20 37 Q7 31 7 20 V9Z" fill="#c99536" stroke="#5a3e12" stroke-width="2"/>'
  + '<g transform="rotate(38 20 20) translate(0 0) scale(.95) translate(1 1)"><g stroke="#140c04" stroke-width="6" stroke-linecap="round" fill="none"><path d="M20 40 V13"/><path d="M12 6 V13 Q12 17 20 17 Q28 17 28 13 V6 M20 2 V17"/></g><path d="M9.6 8 L12 3 L14.4 8 M17.6 4.5 L20 -0.5 L22.4 4.5 M25.6 8 L28 3 L30.4 8" fill="#140c04" stroke="#140c04" stroke-width="2.4" stroke-linejoin="round"/><path d="M20 40 V13" stroke-width="3.4" stroke="#7a5428" stroke-linecap="round"/><path d="M12 6 V13 Q12 17 20 17 Q28 17 28 13 V6 M20 2 V17" stroke="#e4e9f0" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M9.6 8 L12 3 L14.4 8 M17.6 4.5 L20 -0.5 L22.4 4.5 M25.6 8 L28 3 L30.4 8" fill="#e4e9f0"/></g>');
// Gold on Kill: Dreizack im Hintergrund statt der Axt, Goldmünze vorne (Nutzerwunsch 01.12.)
SVG.krkillgoldIcon = KRI('<g stroke="#1c1408" stroke-width="5.4" stroke-linecap="round" fill="none" opacity=".55"><path d="M24 37 V12"/><path d="M15 6 V14 Q15 18 24 18 Q33 18 33 14 V6 M24 3 V18"/></g>'
  + '<path d="M24 37 V12" stroke="#7a5428" stroke-width="3.2" stroke-linecap="round"/><path d="M15 6 V14 Q15 18 24 18 Q33 18 33 14 V6 M24 3 V18" stroke="#d8dee8" stroke-width="2.8" fill="none" stroke-linecap="round"/>'
  + '<path d="M12.5 8 L15 3.5 L17.5 8 M21.5 5 L24 0.5 L26.5 5 M30.5 8 L33 3.5 L35.5 8" fill="#d8dee8"/>'
  + '<circle cx="11" cy="28.5" r="8.6" fill="#f0c040" stroke="#6a4a08" stroke-width="2.2"/><circle cx="11" cy="28.5" r="4.8" fill="none" stroke="#b08018" stroke-width="1.6"/><path d="M7.5 25 Q9 23.4 11 23.3" stroke="#fff3b8" stroke-width="1.3" fill="none" stroke-linecap="round"/>');

/* 02.12.: Grundmodelle der Klassen sind weg – jeder Held hat eine Subklasse. Wo ein Bild nur nach Klasse gesucht wird
   (Altspielstand, Test ohne Spec), gilt das Modell der ersten Subklasse. */
try { for(const cls in SPECS){ const sp = (SPECS[cls] || [])[0], a = sp && (SPEC_ART[sp.id === 'acolyte' ? 'acolyte_0' : sp.id]); if(a) SVG[cls] = a; } } catch(e){}
