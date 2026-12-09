/* 09.12.: Kartenruecken (Registry CARD_BACKS, gewaehlter Ruecken cardBackId, cardBackEl(size)).
   Stapel (Draw/Discard/Vanish) zeigen den Ruecken, Ziehen fliegt verdeckt und dreht sich um, Neumischen mit fliegenden Ruecken,
   Elite-/Boss-Kartenbelohnung verdeckt (lokal, Klick dreht um, Leuchten in Seltenheitsfarbe).
   Schalter CARDBACK_ON (Standard aus, bis der Nutzer die Videos bestaetigt). Neue Ruecken = nur ein Eintrag in CARD_BACKS.
   Ruecken: viewBox 100x153 (Kartenformat 140x214). Animationen nur transform/opacity (CSS-Keyframes), keine Filter. */
var CARDBACK_ON = false;
const CB_VB = [100, 153];
let cbUid = 0;
/* Gemeinsame Bausteine: Grundflaeche mit dunkler Kontur, Rahmen, dezente Glanzlinie, Glanzband (Schimmer) */
const cbBase = (u, c0, c1, radial) => (radial
    ? `<radialGradient id="${u}bg" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></radialGradient>`
    : `<linearGradient id="${u}bg" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></linearGradient>`)
  + `<clipPath id="${u}cl"><rect x="1.5" y="1.5" width="97" height="150" rx="7"/></clipPath><clipPath id="${u}in"><rect x="8" y="8" width="84" height="137" rx="4"/></clipPath>`;
const cbBg = u => `<rect x="1.5" y="1.5" width="97" height="150" rx="7" fill="url(#${u}bg)"/>`;
const cbOutline = (col = '#0b0612') => `<rect x="1.5" y="1.5" width="97" height="150" rx="7" fill="none" stroke="${col}" stroke-width="3"/>`;
const cbFrame = (u, g0, g1, dark = '#0b0612') => `<linearGradient id="${u}fr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g0}"/><stop offset=".5" stop-color="${g1}"/><stop offset="1" stop-color="${g0}"/></linearGradient>`
  + `</defs>${cbBg(u)}<rect x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="${dark}" stroke-width="4"/><rect x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="url(#${u}fr)" stroke-width="2.2"/>`
  + `<rect x="11" y="11" width="78" height="131" rx="3" fill="none" stroke="${g1}" stroke-width=".7" opacity=".55"/>`;
const cbCorners = (fill, dark = '#0b0612') => [[11, 11], [89, 11], [11, 142], [89, 142]].map(([x, y]) => `<path d="M${x} ${y - 4.5}L${x + 4.5} ${y}L${x} ${y + 4.5}L${x - 4.5} ${y}Z" fill="${fill}" stroke="${dark}" stroke-width="1.2"/>`).join('');
const cbGloss = () => `<path d="M13 32 Q13 13 32 13" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".14"/>`;
const cbShimmer = (u, cls = 'cb-shim') => `<g clip-path="url(#${u}cl)"><path class="${cls}" d="M-40 0 L-22 0 L-62 153 L-80 153 Z" fill="#fff" opacity=".13"/></g>`;
const cbStar = (cx, cy, r, ri, n = 5, rot = -90) => { const p = []; for(let i = 0; i < n * 2; i++){ const a = (rot + i * 180 / n) * Math.PI / 180, rr = i % 2 ? ri : r; p.push(`${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)}`); } return 'M' + p.join('L') + 'Z'; };
const cbPenta = (cx, cy, r) => { const p = []; for(let i = 0; i < 5; i++){ const a = (-90 + i * 144) * Math.PI / 180; p.push(`${(cx + Math.cos(a) * r).toFixed(2)} ${(cy + Math.sin(a) * r).toFixed(2)}`); } return 'M' + p.join('L') + 'Z'; };
const cbGear = (cx, cy, r, teeth, depth) => { const p = []; const n = teeth * 4; for(let i = 0; i < n; i++){ const a = (i / n) * Math.PI * 2, rr = (i % 4 < 2) ? r : r - depth; p.push(`${(cx + Math.cos(a) * rr).toFixed(2)} ${(cy + Math.sin(a) * rr).toFixed(2)}`); } return 'M' + p.join('L') + 'Z'; };

const CARD_BACKS = {
  abyss:{name:'Abyssal Eye', glow:'#b88cff', edge:'#2a1046',
    svg:u => `<defs>${cbBase(u, '#3a1462', '#12061f')}
      <radialGradient id="${u}ci" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#4a1c7e"/><stop offset="1" stop-color="#1a0832"/></radialGradient>
      <radialGradient id="${u}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c58aff" stop-opacity=".9"/><stop offset="1" stop-color="#c58aff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}ir" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#e2b4ff"/><stop offset=".55" stop-color="#9a44e8"/><stop offset="1" stop-color="#4a1490"/></radialGradient>
      <linearGradient id="${u}ey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4d6"/><stop offset="1" stop-color="#e2c690"/></linearGradient>
      ${cbFrame(u, '#b8862a', '#ffe08a')}
      <circle cx="50" cy="76.5" r="31" fill="url(#${u}ci)" stroke="#0b0612" stroke-width="3.6"/><circle cx="50" cy="76.5" r="31" fill="none" stroke="#e8c060" stroke-width="1.6"/>
      <path d="${cbPenta(50, 76.5, 27)}" fill="none" stroke="#d8b25a" stroke-width="1" opacity=".38"/>
      <circle class="cb-pulse" cx="50" cy="76.5" r="20" fill="url(#${u}gl)"/>
      <g class="cb-blink"><path d="M27 76.5 Q50 57 73 76.5 Q50 96 27 76.5Z" fill="url(#${u}ey)" stroke="#0b0612" stroke-width="2.2"/>
        <circle cx="50" cy="76.5" r="9.2" fill="url(#${u}ir)" stroke="#0b0612" stroke-width="1.4"/><ellipse cx="50" cy="76.5" rx="2.2" ry="6.4" fill="#120620"/>
        <circle cx="46.6" cy="72.6" r="1.8" fill="#fff" opacity=".85"/></g>
      <path d="M50 24 L54 31 L50 38 L46 31Z" fill="#e8c060" stroke="#0b0612" stroke-width="1.2"/><path d="M50 115 L54 122 L50 129 L46 122Z" fill="#e8c060" stroke="#0b0612" stroke-width="1.2"/>
      <path d="M30 31 H42 M58 31 H70 M30 122 H42 M58 122 H70" stroke="#b8862a" stroke-width="1" opacity=".7"/>
      ${cbCorners('#e8c060')}${cbGloss()}${cbShimmer(u)}`},

  hard:{name:'Hard Mode', glow:'#ff5a2a', edge:'#4a0408',
    svg:u => `<defs>${cbBase(u, '#c01a20', '#3a0306', true)}
      <radialGradient id="${u}gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb040" stop-opacity=".85"/><stop offset=".6" stop-color="#ff4a10" stop-opacity=".35"/><stop offset="1" stop-color="#ff4a10" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#ffa030"/></linearGradient>
      ${cbFrame(u, '#7a2a0a', '#ffae4a', '#1a0204')}
      <circle class="cb-pulse2" cx="50" cy="76.5" r="42" fill="url(#${u}gl)"/>
      <g class="cb-spin"><circle cx="50" cy="76.5" r="34" fill="none" stroke="#1a0204" stroke-width="4.5"/><circle cx="50" cy="76.5" r="34" fill="none" stroke="url(#${u}pg)" stroke-width="2.2"/>
        <circle cx="50" cy="76.5" r="29.5" fill="none" stroke="#ffcf6a" stroke-width=".8" opacity=".7"/>
        <path d="${cbPenta(50, 76.5, 29.5)}" fill="none" stroke="#1a0204" stroke-width="4.4" stroke-linejoin="round"/><path d="${cbPenta(50, 76.5, 29.5)}" fill="none" stroke="url(#${u}pg)" stroke-width="2.2" stroke-linejoin="round"/>
        ${[0, 72, 144, 216, 288].map(a => { const r = (a - 90) * Math.PI / 180; return `<circle cx="${(50 + Math.cos(r) * 34).toFixed(2)}" cy="${(76.5 + Math.sin(r) * 34).toFixed(2)}" r="2.6" fill="#ffe08a" stroke="#1a0204" stroke-width="1.2"/>`; }).join('')}</g>
      <path d="M50 66 L56 78 L50 90 L44 78Z" fill="#2a0204" stroke="#ffae4a" stroke-width="1.2"/>
      <g clip-path="url(#${u}cl)">${[[22, 0], [34, 1.3], [50, .6], [63, 2.1], [76, .9], [42, 2.8], [58, 3.4]].map(([x, d], i) => `<circle class="cb-ember" style="animation-delay:-${d}s;animation-duration:${3.4 + (i % 3) * .5}s" cx="${x}" cy="140" r="${1.1 + (i % 3) * .35}" fill="${i % 2 ? '#ffd27a' : '#ff8a2a'}"/>`).join('')}</g>
      <path d="M8 8 L22 8 L8 22Z M92 8 L78 8 L92 22Z M8 145 L22 145 L8 131Z M92 145 L78 145 L92 131Z" fill="#1a0204" stroke="#ffae4a" stroke-width="1"/>
      ${cbGloss()}`},

  grove:{name:'Wildwood', glow:'#8ae05a', edge:'#123a1a',
    svg:u => `<defs>${cbBase(u, '#2a7a34', '#0b2a12')}
      <radialGradient id="${u}ci" cx=".5" cy=".4" r=".65"><stop offset="0" stop-color="#3e9a44"/><stop offset="1" stop-color="#14401c"/></radialGradient>
      <radialGradient id="${u}ff" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f4ff9a"/><stop offset=".4" stop-color="#c8f05a" stop-opacity=".6"/><stop offset="1" stop-color="#c8f05a" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b4f06a"/><stop offset="1" stop-color="#3a9a3a"/></linearGradient>
      ${cbFrame(u, '#5a3618', '#b07a3a', '#140a04')}
      <circle cx="50" cy="76.5" r="30" fill="url(#${u}ci)" stroke="#0b1a08" stroke-width="3.4"/><circle cx="50" cy="76.5" r="30" fill="none" stroke="#b07a3a" stroke-width="1.4"/>
      <path d="M50 101 L50 70" stroke="#5a3618" stroke-width="4" stroke-linecap="round"/><path d="M50 101 L50 70" stroke="#8a5a2a" stroke-width="2" stroke-linecap="round"/>
      <path d="M50 92 Q40 92 34 99 M50 92 Q60 92 66 99" stroke="#5a3618" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <g class="cb-sway"><path d="M50 72 Q30 66 33 50 Q47 50 50 72Z" fill="url(#${u}lf)" stroke="#0b1a08" stroke-width="1.6"/><path d="M50 72 Q70 66 67 50 Q53 50 50 72Z" fill="url(#${u}lf)" stroke="#0b1a08" stroke-width="1.6"/>
        <path d="M50 74 Q42 56 50 44 Q58 56 50 74Z" fill="#d6ff8a" stroke="#0b1a08" stroke-width="1.6"/><path d="M50 70 L50 50" stroke="#3a7a2a" stroke-width=".9"/></g>
      ${[[15, 28, -40], [85, 28, 220], [15, 125, 40], [85, 125, 140]].map(([x, y, r]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0 Q7 -6 14 0 Q7 6 0 0Z" fill="url(#${u}lf)" stroke="#0b1a08" stroke-width="1.2"/>`).join('')}
      <path d="M18 18 Q30 14 36 22 M82 18 Q70 14 64 22 M18 135 Q30 139 36 131 M82 135 Q70 139 64 131" stroke="#3a9a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      ${[[26, 46, 0], [74, 40, 1.2], [30, 112, 2.1], [72, 108, .6], [50, 126, 2.8], [20, 82, 1.7]].map(([x, y, d]) => `<circle class="cb-fly" style="animation-delay:-${d}s" cx="${x}" cy="${y}" r="3.4" fill="url(#${u}ff)"/>`).join('')}
      ${cbGloss()}`},

  moon:{name:'Moonveil', glow:'#a8c4ff', edge:'#101634',
    svg:u => `<defs>${cbBase(u, '#24306a', '#080b20')}
      <radialGradient id="${u}mg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c8d8ff" stop-opacity=".32"/><stop offset=".45" stop-color="#c8d8ff" stop-opacity=".12"/><stop offset="1" stop-color="#c8d8ff" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}mn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b8c8ec"/></linearGradient>
      ${cbFrame(u, '#7a88b0', '#eef2ff', '#05071a')}
      <circle class="cb-pulse" cx="52" cy="72" r="34" fill="url(#${u}mg)"/>
      <path d="M58 48 A25 25 0 1 0 58 96 A20 20 0 1 1 58 48Z" fill="url(#${u}mn)" stroke="#05071a" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="44" cy="62" r="2.4" fill="#a8b8dc" opacity=".7"/><circle cx="40" cy="80" r="3.2" fill="#a8b8dc" opacity=".6"/><circle cx="47" cy="90" r="1.8" fill="#a8b8dc" opacity=".7"/>
      <g clip-path="url(#${u}in)"><path class="cb-drift" d="M-10 110 Q8 101 24 107 Q40 99 56 107 Q72 101 90 107 Q104 103 116 110 Q100 115 84 112 Q64 117 46 112 Q26 117 8 112 Q-2 114 -10 110Z" fill="#3a4a8a" opacity=".45"/>
        <path d="M0 128 Q20 118 40 124 Q62 114 80 124 Q92 120 100 124 L100 153 L0 153Z" fill="#0a0e26" stroke="#05071a" stroke-width="1.2"/></g>
      ${[[24, 30, 3.4, 0], [76, 36, 2.6, 1.1], [70, 62, 2, 2.2], [22, 98, 2.4, .5], [80, 90, 3, 1.7], [34, 22, 1.6, 2.7], [64, 24, 1.8, .9]].map(([x, y, r, d]) => `<path class="cb-twk" style="animation-delay:-${d}s" d="${cbStar(x, y, r, r * .32, 4, 0)}" fill="#f4f6ff"/>`).join('')}
      ${cbCorners('#dfe6ff', '#05071a')}${cbGloss()}`},

  citadel:{name:'Clockwork', glow:'#f0b25a', edge:'#0c2a2a',
    svg:u => `<defs>${cbBase(u, '#16504c', '#061c1c')}
      <linearGradient id="${u}br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd28a"/><stop offset=".55" stop-color="#c8873a"/><stop offset="1" stop-color="#7a4a1a"/></linearGradient>
      <linearGradient id="${u}cp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ae0d0"/><stop offset="1" stop-color="#2a8a80"/></linearGradient>
      ${cbFrame(u, '#7a4a1a', '#ffc870', '#061010')}
      <g class="cb-spin-s"><path d="${cbGear(50, 76.5, 29, 12, 4.5)}" fill="url(#${u}br)" stroke="#120a04" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="50" cy="76.5" r="19" fill="#0c3634" stroke="#120a04" stroke-width="1.8"/>
        ${[0, 60, 120, 180, 240, 300].map(a => { const r = a * Math.PI / 180; return `<circle cx="${(50 + Math.cos(r) * 22).toFixed(2)}" cy="${(76.5 + Math.sin(r) * 22).toFixed(2)}" r="1.5" fill="#120a04"/>`; }).join('')}</g>
      ${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => { const r = a * Math.PI / 180, k = a % 90 ? 15 : 13; return `<path d="M${(50 + Math.cos(r) * k).toFixed(2)} ${(76.5 + Math.sin(r) * k).toFixed(2)} L${(50 + Math.cos(r) * 17).toFixed(2)} ${(76.5 + Math.sin(r) * 17).toFixed(2)}" stroke="#7ae0d0" stroke-width="${a % 90 ? .8 : 1.5}"/>`; }).join('')}
      <g class="cb-tick"><path d="M50 76.5 L50 63" stroke="#120a04" stroke-width="3" stroke-linecap="round"/><path d="M50 76.5 L50 63" stroke="#ffd28a" stroke-width="1.6" stroke-linecap="round"/></g>
      <path d="M50 76.5 L59 80" stroke="#120a04" stroke-width="3" stroke-linecap="round"/><path d="M50 76.5 L59 80" stroke="#ffd28a" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="50" cy="76.5" r="2.8" fill="url(#${u}cp)" stroke="#120a04" stroke-width="1.2"/>
      <g class="cb-spin-r" style="transform-origin:22px 30px"><path d="${cbGear(22, 30, 9, 8, 2.6)}" fill="url(#${u}cp)" stroke="#061010" stroke-width="1.4" stroke-linejoin="round"/><circle cx="22" cy="30" r="3" fill="#0c3634" stroke="#061010" stroke-width="1"/></g>
      <g class="cb-spin-r" style="transform-origin:78px 123px"><path d="${cbGear(78, 123, 9, 8, 2.6)}" fill="url(#${u}cp)" stroke="#061010" stroke-width="1.4" stroke-linejoin="round"/><circle cx="78" cy="123" r="3" fill="#0c3634" stroke="#061010" stroke-width="1"/></g>
      <path d="M70 26 H84 M70 30 H80 M16 123 H30 M20 127 H30" stroke="#c8873a" stroke-width="1.2" opacity=".75"/>
      ${cbGloss()}${cbShimmer(u, 'cb-shim cb-shim-slow')}`},

  desert:{name:'Sunscorch', glow:'#ffc04a', edge:'#6a2a0a',
    svg:u => `<defs>${cbBase(u, '#ffb03a', '#c44a14')}
      <radialGradient id="${u}sn" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#fff8c8"/><stop offset=".6" stop-color="#ffd45a"/><stop offset="1" stop-color="#ff9a2a"/></radialGradient>
      <radialGradient id="${u}sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0a0" stop-opacity=".8"/><stop offset="1" stop-color="#fff0a0" stop-opacity="0"/></radialGradient>
      ${cbFrame(u, '#8a4a14', '#ffe8a8', '#2a0e04')}
      <circle class="cb-pulse" cx="50" cy="66" r="32" fill="url(#${u}sg)"/>
      <g class="cb-spin-slow">${Array.from({length:12}, (_, i) => { const a = i * 30 * Math.PI / 180, b = a + .13, c = a - .13; return `<path d="M${(50 + Math.cos(c) * 19).toFixed(2)} ${(66 + Math.sin(c) * 19).toFixed(2)} L${(50 + Math.cos(a) * (i % 2 ? 27 : 31)).toFixed(2)} ${(66 + Math.sin(a) * (i % 2 ? 27 : 31)).toFixed(2)} L${(50 + Math.cos(b) * 19).toFixed(2)} ${(66 + Math.sin(b) * 19).toFixed(2)}Z" fill="#ffe27a" stroke="#2a0e04" stroke-width="1.3" stroke-linejoin="round"/>`; }).join('')}</g>
      <circle cx="50" cy="66" r="17" fill="url(#${u}sn)" stroke="#2a0e04" stroke-width="2.2"/>
      <path d="M43 64 Q46 61 49 64 M51 64 Q54 61 57 64" stroke="#8a3a0a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
      <g clip-path="url(#${u}in)"><path d="M-2 108 Q24 92 52 104 Q76 112 102 98 L102 153 L-2 153Z" fill="#d8642a" stroke="#2a0e04" stroke-width="1.8"/>
        <path d="M-2 124 Q30 110 60 122 Q82 130 102 118 L102 153 L-2 153Z" fill="#9a3a14" stroke="#2a0e04" stroke-width="1.8"/>
        <path d="M60 104 L70 90 L80 104Z" fill="#b8501c" stroke="#2a0e04" stroke-width="1.4" stroke-linejoin="round"/><path d="M70 90 L80 104 L72 104Z" fill="#8a3412"/>
        <path d="M10 112 Q30 104 50 110" stroke="#ffcf8a" stroke-width=".9" fill="none" opacity=".6"/></g>
      ${cbCorners('#ffe8a8', '#2a0e04')}${cbGloss()}`},
};

let cardBackId = (() => { try { const v = localStorage.getItem('abyssCardBack'); return v && CARD_BACKS[v] ? v : 'abyss'; } catch(e){ return 'abyss'; } })();
function setCardBack(id){ if(!CARD_BACKS[id]) return false; cardBackId = id; try { localStorage.setItem('abyssCardBack', id); } catch(e){} cbRefreshPiles(true); return true; }
/* Element des Kartenrueckens; size = Breite in px (Hoehe im Kartenformat). opt.still = ohne Animation, opt.id = bestimmter Ruecken */
function cardBackEl(size, opt = {}){
  const id = CARD_BACKS[opt.id] ? opt.id : (CARD_BACKS[cardBackId] ? cardBackId : 'abyss'), B = CARD_BACKS[id];
  const d = document.createElement('div'); d.className = 'cback cb-' + id + (opt.still ? ' cb-still' : ''); d.dataset.back = id;
  if(size){ d.style.width = size + 'px'; d.style.height = Math.round(size * CB_VB[1] / CB_VB[0]) + 'px'; }
  d.style.setProperty('--cbglow', B.glow); d.style.setProperty('--cbedge', B.edge);
  d.innerHTML = `<svg viewBox="0 0 ${CB_VB[0]} ${CB_VB[1]}" preserveAspectRatio="none">${B.svg('cb' + (cbUid++) + '_')}${'<rect x="1.5" y="1.5" width="97" height="150" rx="7" fill="none" stroke="#0b0612" stroke-width="3"/>'}</svg>`;
  return d;
}
(() => { const st = document.createElement('style'); st.id = 'cardbackCss'; st.textContent = `
.cback{position:relative;border-radius:8%/5.2%;flex:none;pointer-events:none;contain:layout paint}
.cback svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.cback svg *{transform-box:fill-box;transform-origin:center}
.cback .cb-pulse{animation:cbPulse 4.2s ease-in-out infinite}
.cback .cb-pulse2{animation:cbPulse2 2.8s ease-in-out infinite}
.cback .cb-blink{animation:cbBlink 7s ease-in-out infinite}
.cback .cb-shim{animation:cbShim 6.5s ease-in-out infinite}
.cback .cb-shim-slow{animation-duration:9s}
.cback .cb-spin{animation:cbSpin 26s linear infinite}
.cback .cb-spin-s{animation:cbSpin 18s linear infinite}
.cback .cb-spin-slow{animation:cbSpin 40s linear infinite}
.cback .cb-spin-r{transform-box:view-box;animation:cbSpinR 9s linear infinite}
.cback .cb-tick{transform-origin:50% 100%;animation:cbSpin 12s steps(60) infinite}
.cback .cb-ember{animation:cbEmber 3.6s linear infinite;opacity:0}
.cback .cb-fly{animation:cbFly 4.6s ease-in-out infinite}
.cback .cb-twk{animation:cbTwk 3.2s ease-in-out infinite}
.cback .cb-drift{animation:cbDrift 14s ease-in-out infinite alternate}
.cback .cb-sway{transform-origin:50% 100%;animation:cbSway 5s ease-in-out infinite alternate}
.cback.cb-still *,.pile.cbon.cbquiet .cback *{animation-play-state:paused!important}
@keyframes cbPulse{0%,100%{opacity:.35}50%{opacity:.95}}
@keyframes cbPulse2{0%,100%{opacity:.55;transform:scale(.94)}50%{opacity:1;transform:scale(1.04)}}
@keyframes cbBlink{0%,93%,100%{transform:scaleY(1)}95.5%{transform:scaleY(.08)}}
@keyframes cbShim{0%,55%{transform:translateX(0)}85%,100%{transform:translateX(190px)}}
@keyframes cbSpin{to{transform:rotate(360deg)}}
@keyframes cbSpinR{to{transform:rotate(-360deg)}}
@keyframes cbEmber{0%{transform:translate(0,0);opacity:0}12%{opacity:1}70%{opacity:.8}100%{transform:translate(4px,-92px);opacity:0}}
@keyframes cbFly{0%,100%{transform:translate(0,0);opacity:.35}50%{transform:translate(3px,-5px);opacity:1}}
@keyframes cbTwk{0%,100%{opacity:.35;transform:scale(.7)}50%{opacity:1;transform:scale(1.1)}}
@keyframes cbDrift{from{transform:translateX(-8px)}to{transform:translateX(8px)}}
@keyframes cbSway{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
.pile .cbpile{position:absolute;pointer-events:none;z-index:0}
.pile .cbpile .cblay{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:8%/5.2%;background:var(--cbedge,#2a1046);border:1.5px solid #0b0612;box-sizing:border-box}
.pile .cbpile .cback{position:absolute;left:0;top:0;width:100%;height:100%;box-shadow:0 3px 6px rgba(0,0,0,.55)}
.pile .cbpile .cbdim{position:absolute;inset:0;border-radius:8%/5.2%;background:rgba(10,6,18,.42)}
.pile.cbon .stack{background:none!important;border-color:transparent!important;box-shadow:none!important;position:relative;z-index:1;place-items:end center;line-height:1;padding-bottom:0;margin-top:-3px;font-size:15px!important}
.pile.cbon .stack::before{content:'';position:absolute;left:50%;bottom:-3px;width:30px;height:20px;transform:translateX(-50%);border-radius:10px;background:#160c22;border:1.5px solid var(--cbglow,#e8c060);box-shadow:0 2px 4px rgba(0,0,0,.6);z-index:-1}
.pile.cbon .stack{transform:translateY(0)}
.pile.cbon:hover .stack{filter:none}.pile.cbon:hover .cbpile{filter:brightness(1.18)}
.cb-hcover{position:absolute;left:-3px;top:-3px;right:-3px;bottom:-3px;width:auto!important;height:auto!important;z-index:60;border-radius:12px}
.cb-fly-back{position:absolute;left:0;top:0;box-shadow:0 4px 10px rgba(0,0,0,.55)}
.reward .cb-covered{cursor:pointer}
.reward .cb-covered .rlabel{visibility:hidden}
.reward .cb-covered .card,.reward .cb-covered .card:hover{border-color:#0b0612!important;background:#0b0612!important;box-shadow:0 10px 20px rgba(0,0,0,.65)!important;filter:none!important}
.reward .cb-covered .card::before,.reward .cb-covered .card::after{display:none!important}
.reward .cb-covered:hover .card{transform:translateY(-4px)}
.cb-burst{position:absolute;left:50%;top:50%;width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:50%;pointer-events:none;z-index:0}
.cb-rays{position:absolute;left:50%;top:50%;width:320px;height:320px;margin:-160px 0 0 -160px;border-radius:50%;pointer-events:none;z-index:0}
#cbRevealAll{min-width:150px}
.card.cbhid>:not(.cback){visibility:hidden}
.card.cbhid{border-color:#0b0612!important}
`; document.head.appendChild(st); })();

/* ---------- Stapel ---------- */
const CB_PILES = [['#drawPile', 'draw'], ['#discardPile', 'discard'], ['#vanishPile', 'vanish']];
function cbRefreshPiles(force){
  for(const [sel, kind] of CB_PILES){
    const pile = $(sel); if(!pile) continue;
    const stack = pile.querySelector('.stack'); let box = pile.querySelector(':scope > .cbpile');
    const n = CARDBACK_ON && stack ? (parseInt(stack.textContent, 10) || 0) : 0;
    if(!n){ if(box) box.remove(); pile.classList.remove('cbon'); continue; }
    const layers = Math.min(4, Math.floor((n - 1) / 4));
    if(!box || force || box.dataset.back !== cardBackId){
      if(box) box.remove(); box = document.createElement('div'); box.className = 'cbpile'; box.dataset.back = cardBackId; box.dataset.layers = -1;
      pile.insertBefore(box, pile.firstChild);
    }
    if(+box.dataset.layers !== layers){
      box.innerHTML = ''; box.dataset.layers = layers;
      for(let i = layers; i >= 1; i--){ const l = document.createElement('i'); l.className = 'cblay'; l.style.transform = `translate(${i * 1.6}px,${i * 1.6}px)`; box.appendChild(l); }
      box.appendChild(cardBackEl(0, {still:kind !== 'draw'}));
      if(kind !== 'draw'){ const dm = document.createElement('i'); dm.className = 'cbdim'; dm.style.opacity = kind === 'discard' ? 1 : .6; box.appendChild(dm); }
    }
    pile.classList.add('cbon');
    const w = Math.round(stack.offsetHeight * .70), hgt = Math.round(w * CB_VB[1] / CB_VB[0]), off = Math.min(4, layers) * 1.6;
    box.style.width = w + 'px'; box.style.height = hgt + 'px';
    box.style.left = Math.round(stack.offsetLeft + (stack.offsetWidth - w) / 2 - off / 2) + 'px';
    box.style.top = Math.round(stack.offsetTop + stack.offsetHeight - hgt - off / 2) + 'px';
  }
}
let cbObs = null;
function cbInitPiles(){
  if(cbObs) return; const els = ['#drawCount', '#discardCount', '#vanishCount'].map(s => $(s)).filter(Boolean); if(!els.length) return;
  cbObs = new MutationObserver(() => { if(CARDBACK_ON) cbRefreshPiles(); });
  els.forEach(e => cbObs.observe(e, {childList:true, characterData:true, subtree:true}));
}

/* ---------- Ziehen: verdeckt vom Draw Pile, dann Flip ---------- */
let cbShufAt = 0;
{ const _rh = renderHand; renderHand = function(newIds = []){
  const r = _rh.apply(this, arguments);
  if(!CARDBACK_ON) return r;
  try { cbInitPiles(); cbRefreshPiles(); cbDrawFx(newIds); } catch(e){ console.warn('cardback', e); }
  return r; }; }
function cbDrawFx(newIds){
  if(!newIds || !newIds.length) return;
  const hand = $('#hand'), pile = $('#drawPile'); if(!hand || !pile) return;
  const els = [...hand.querySelectorAll(':scope > .card.drawn')]; if(!els.length) return;
  const pr = (pile.querySelector('.cbpile') || pile.querySelector('.stack') || pile).getBoundingClientRect();
  if(gxOff() || !pile.offsetWidth || !pr.width) return;                        // ohne sichtbaren Stapel: alte Einflug-Animation
  const hr = hand.getBoundingClientRect(), k = hand.offsetWidth / (hr.width || 1);
  const extra = performance.now() - cbShufAt < 120 ? 260 : 0;                  // gerade neu gemischt: Ruecken erst landen lassen
  const sp = (typeof OPT !== 'undefined' && OPT.speed > 1) ? 1 / Math.min(2, OPT.speed) : 1;
  els.forEach(el => {
    const i = newIds.indexOf(el._card && el._card.id); if(i < 0) return;
    el.classList.remove('drawn'); el.style.animationDelay = '';
    const r = el.getBoundingClientRect(), dx = (pr.left + pr.width / 2 - (r.left + r.width / 2)) * k, dy = (pr.top + pr.height / 2 - (r.top + r.height / 2)) * k;
    const s0 = Math.max(.18, (pr.width * k) / 140), y = el.style.getPropertyValue('--y') || '0px', rr = el.style.getPropertyValue('--r') || '0deg';
    const T = (a, b, c, d, e) => `translate(${a}px,${b}px) translateY(${y}) rotate(${rr}) rotate(${c}deg) perspective(700px) rotateY(${d}deg) scale(${e})`;
    const cov = cardBackEl(140); cov.classList.add('cb-hcover', 'cb-still'); el.appendChild(cov); el.classList.add('cbhid');
    const dur = 380 * sp, delay = (i * 90 + extra) * sp;
    const a = el.animate([
      {transform:T(dx, dy, -8, 0, s0), offset:0},
      {transform:T(dx * .12, dy * .12 - 14, 2, 0, .92), offset:.5, easing:'ease-in'},
      {transform:T(0, -6, 0, 90, 1.02), offset:.74, easing:'ease-out'},
      {transform:T(0, 0, 0, 0, 1), offset:1}], {duration:dur, delay, easing:'cubic-bezier(.3,.6,.4,1)', fill:'backwards'});
    cov.animate([{opacity:1}, {opacity:1, offset:.74}, {opacity:0, offset:.741}, {opacity:0}], {duration:dur, delay, fill:'both'});
    const done = () => { cov.remove(); el.classList.remove('cbhid'); }; a.finished.then(done, done); setTimeout(() => el.classList.remove('cbhid'), delay + dur * .74); setTimeout(done, dur + delay + 600);
  });
}

/* ---------- Neumischen: Ruecken fliegen von Discard zu Draw (max ~0,6 s, blockiert nichts) ---------- */
{ const _sf = gxShuffleFx; gxShuffleFx = function(h, n){
  if(!CARDBACK_ON) return _sf.apply(this, arguments);
  cbShufAt = performance.now();
  try {
    if(gxOff() || !inCombat() || h !== viewHero()) return;
    const a = $('#discardPile'), b = $('#drawPile'); if(!a || !b || !a.offsetWidth || !b.offsetWidth) return;
    const sa = a.querySelector('.stack') || a, sb = b.querySelector('.stack') || b;
    const ra = sa.getBoundingClientRect(), rb = sb.getBoundingClientRect(), L = gxLayer('gxtop', 900);
    try { AUDIO.sfx('shuffle'); } catch(e){}
    const m = Math.min(6, Math.max(3, n)), w = Math.max(20, ra.height * .7);
    const x0 = ra.left + ra.width / 2, y0 = ra.top + ra.height / 2, x1 = rb.left + rb.width / 2, y1 = rb.top + rb.height / 2;
    for(let i = 0; i < m; i++){
      const c = cardBackEl(w, {still:true}); c.classList.add('cb-fly-back'); L.appendChild(c);
      const sgn = i % 2 ? 1 : -1;
      c.animate(gxArc(x0, y0, x1, y1, 34 + i * 7, 10).map(([x, y, q]) => ({transform:`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${sgn * Math.sin(q * Math.PI) * (14 + i * 3)}deg) scale(${1 + Math.sin(q * Math.PI) * .12})`, opacity:q < .08 ? q / .08 : 1})),
        {duration:360, delay:i * 42, easing:'cubic-bezier(.4,0,.3,1)', fill:'both'}).finished.then(() => c.remove(), () => {});
    }
    setTimeout(() => { const bx = b.querySelector('.cbpile') || sb; bx.animate([{transform:'none'}, {transform:'translateX(-2px) rotate(-3deg)'}, {transform:'translateX(2px) rotate(3deg)'}, {transform:'none'}], {duration:200}); }, 360 + (m - 1) * 42);
  } catch(e){ console.warn('cardback shuffle', e); }
}; }

/* ---------- Verdeckte Belohnung nach Elite-/Bosskampf (nur lokal, keine Sync-Wirkung) ---------- */
const CB_REVEAL = new Map(); let cbRewardSt = null;
const cbCoverKind = p => p && !p.fell && !p.picked && ['eliteCard', 'bossCard'].includes(p.cardKind) && (p.cards || []).length;
{ const _gs = gxShine; gxShine = function(card, idx, key){ if(cbRewardSt && !cbRewardSt.has(idx)) return; return _gs.apply(this, arguments); }; }
{ const _sr = showReward; showReward = function(h, p){
  const on = CARDBACK_ON && cbCoverKind(p);
  if(on){ const k = S.fight + ':' + h.id + ':' + p.cards.join(','); if(!CB_REVEAL.has(k)){ if(CB_REVEAL.size > 20) CB_REVEAL.clear(); CB_REVEAL.set(k, new Set()); } cbRewardSt = CB_REVEAL.get(k); }
  let r; try { r = _sr.apply(this, arguments); } finally { if(!on) cbRewardSt = null; }
  if(!on) return r;
  const st = cbRewardSt; cbRewardSt = null;
  try { cbCoverReward(h, p, st); } catch(e){ console.warn('cardback reward', e); }
  return r; }; }
function cbCoverReward(h, p, st){
  const box = $('#reward'); if(!box) return;
  const wraps = [...box.children];
  const btnRow = document.querySelector('.rewardbtns');
  const updBtn = () => { const left = wraps.some(w => w.classList.contains('cb-covered')); let b = $('#cbRevealAll');
    if(left && !b && btnRow){ b = document.createElement('button'); b.className = 'mbtn'; b.id = 'cbRevealAll'; b.textContent = 'Reveal all'; btnRow.insertBefore(b, btnRow.firstChild);
      b.onclick = ev => { ev.stopPropagation(); wraps.filter(w => w.classList.contains('cb-covered')).forEach((w, j) => setTimeout(() => flip(w), j * 110)); b.remove(); }; }
    if(!left && b) b.remove(); };
  const flip = w => {
    if(!w.classList.contains('cb-covered')) return;
    const idx = wraps.indexOf(w), card = w.querySelector('.card'), cov = card && card.querySelector('.cb-rcover'); if(!card) return;
    st.add(idx); w.classList.remove('cb-covered'); updBtn();
    const key = p.cards[idx], rar = (CARDS[key] || {}).rarity || 'common', col = (RARITY[rar] || RARITY.common).color, leg = rar === 'legendary', epic = rar === 'epic';
    const fast = gxOff();
    if(fast){ if(cov) cov.remove(); card.classList.remove('cbhid'); return; }
    try { AUDIO.sfx('reveal', {v:.8}); } catch(e){}
    card.style.zIndex = 2; w.style.position = 'relative';
    const a1 = card.animate([{transform:'perspective(800px) rotateY(0deg) scale(1)'}, {transform:'perspective(800px) rotateY(90deg) scale(1.04)'}], {duration:160, easing:'ease-in'});
    a1.finished.then(() => {
      if(cov) cov.remove(); card.classList.remove('cbhid');
      const pk = leg ? 1.12 : epic ? 1.07 : 1.04;
      card.animate([{transform:'perspective(800px) rotateY(-90deg) scale(1.04)'}, {transform:`perspective(800px) rotateY(0deg) scale(${pk})`, offset:.6}, {transform:'perspective(800px) rotateY(0deg) scale(1)'}], {duration:leg ? 420 : 300, easing:'ease-out'});
      card.animate([{boxShadow:`0 0 0 3px ${col}, 0 0 ${leg ? 60 : 36}px ${col}`}, {boxShadow:`0 0 0 2px ${col}, 0 0 ${leg ? 34 : 18}px ${col}`, offset:.5}, {boxShadow:'0 10px 20px rgba(0,0,0,.65)'}], {duration:leg ? 1500 : 1000, easing:'ease-out'});
      const bu = document.createElement('i'); bu.className = 'cb-burst'; bu.style.background = `radial-gradient(circle, ${col} 0%, ${col}99 28%, transparent 68%)`; w.insertBefore(bu, w.firstChild);
      bu.animate([{transform:'scale(.5)', opacity:.95}, {transform:`scale(${leg ? 2.3 : epic ? 1.7 : 1.45})`, opacity:0}], {duration:leg ? 900 : 620, easing:'cubic-bezier(.2,.7,.3,1)', fill:'forwards'}).finished.then(() => bu.remove(), () => bu.remove());
      if(leg || epic){
        const ry = document.createElement('i'); ry.className = 'cb-rays'; ry.style.background = `repeating-conic-gradient(from 0deg, ${col}cc 0deg 5deg, transparent 5deg 22deg)`; ry.style.webkitMaskImage = ry.style.maskImage = 'radial-gradient(circle, #000 18%, transparent 70%)';
        w.insertBefore(ry, w.firstChild);
        ry.animate([{transform:'rotate(0deg) scale(.6)', opacity:0}, {opacity:leg ? .95 : .6, offset:.2}, {transform:`rotate(${leg ? 50 : 30}deg) scale(${leg ? 1.15 : .9})`, opacity:0}], {duration:leg ? 1500 : 1000, easing:'ease-out', fill:'forwards'}).finished.then(() => ry.remove(), () => ry.remove());
        if(leg) try { AUDIO.sfx('shine', {v:.8}); } catch(e){}
      }
    }, () => { if(cov) cov.remove(); card.classList.remove('cbhid'); });
  };
  wraps.forEach((w, idx) => {
    const card = w.querySelector('.card'); if(!card || st.has(idx)) return;
    card.querySelectorAll('.gx-wipe').forEach(x => x.remove()); card.getAnimations().forEach(a => a.cancel());
    const cov = cardBackEl(140); cov.classList.add('cb-hcover', 'cb-rcover'); card.appendChild(cov); card.classList.add('cbhid');
    w.classList.add('cb-covered');
    w.addEventListener('click', ev => { if(!w.classList.contains('cb-covered')) return; ev.stopPropagation(); ev.preventDefault(); flip(w); }, true);
    ['mouseover', 'mouseenter', 'pointerover'].forEach(t => w.addEventListener(t, ev => { if(w.classList.contains('cb-covered') && ev.target !== w) ev.stopPropagation(); }, true));
  });
  updBtn();
}
