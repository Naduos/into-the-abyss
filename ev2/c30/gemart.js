/* 09.12.: Gem-Bildeffekte (Grafiker). Jeder Edelstein-Typ zeichnet ein eigenes kleines Motiv in den freien Rand des Kartenbilds.
   Feste Zonen je Reihenfolge der verschiedenen Gems auf der Karte (links + gespiegelt rechts, oberhalb der Sockelleiste):
   1. aussen oben  2. aussen unten  3. innen oben  4. innen unten  5. klein an den oberen Ecken des Motivs.
   Motive liegen HINTER dem Kartenbild (Motiv bleibt frei). Stufe hebt Groesse/Deckkraft leicht. Ersetzt die alten ART_FX-Bilder. */
const GEMART = (() => {
  const K = '#1a0e18', SW = `stroke="${K}" stroke-width=".8" stroke-linejoin="round" stroke-linecap="round"`;
  const p = (d, f) => `<path d="${d}" fill="${f}" ${SW}/>`;
  const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${SW}/>`;
  const e = (x, y, rx, ry, f, rot) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${SW}${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
  const hl = d => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".55" stroke-linecap="round"/>`;
  const ln = (d, col, w = 1.4) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 1.5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const drop = (x, y, s, f) => p(`M${x} ${y - 4 * s}C${x + s} ${y - 2 * s} ${x + 2.8 * s} ${y} ${x + 2.8 * s} ${y + 1.4 * s}A${2.8 * s} ${2.8 * s} 0 0 1 ${x - 2.8 * s} ${y + 1.4 * s}C${x - 2.8 * s} ${y} ${x - s} ${y - 2 * s} ${x} ${y - 4 * s}Z`, f);
  const flame = (x, y, s, f1, f2) => p(`M${x} ${y - 6 * s}Q${x + 4.2 * s} ${y - 2 * s} ${x + 3.4 * s} ${y + 1.6 * s}Q${x + 2.8 * s} ${y + 4 * s} ${x} ${y + 4 * s}Q${x - 3 * s} ${y + 4 * s} ${x - 3.4 * s} ${y + 1.4 * s}Q${x - 3.6 * s} ${y - 1 * s} ${x - 1.6 * s} ${y - 2.6 * s}Q${x - 1.2 * s} ${y - 0.6 * s} ${x - 0.2 * s} ${y - 0.4 * s}Q${x - 0.8 * s} ${y - 3.4 * s} ${x} ${y - 6 * s}Z`, f1)
    + `<path d="M${x} ${y - 1.4 * s}Q${x + 2 * s} ${y + 0.6 * s} ${x + 1.6 * s} ${y + 2.2 * s}Q${x + 1.2 * s} ${y + 3.3 * s} ${x} ${y + 3.3 * s}Q${x - 1.6 * s} ${y + 3.3 * s} ${x - 1.7 * s} ${y + 1.8 * s}Q${x - 1.6 * s} ${y + 0.4 * s} ${x} ${y - 1.4 * s}Z" fill="${f2}"/>`;
  const star4 = (x, y, r, f) => p(`M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z`, f);
  const star5 = (x, y, r, f) => { let d = ''; for(let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(2) + ' ' + (y + rr * Math.sin(a)).toFixed(2); } return p(d + 'Z', f); };
  const burst = (x, y, r1, r2, n, f) => { let d = ''; for(let i = 0; i < n * 2; i++){ const a = -Math.PI / 2 + i * Math.PI / n + (i % 4 === 1 ? .12 : 0), rr = i % 2 ? r2 : r1 * (i % 4 === 0 ? 1 : .82); d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(2) + ' ' + (y + rr * Math.sin(a)).toFixed(2); } return p(d + 'Z', f); };
  const bolt = (x, y, s, f) => p(`M${x + 1.2 * s} ${y - 5 * s}L${x - 2.6 * s} ${y + .6 * s}H${x}L${x - 1.2 * s} ${y + 5 * s}L${x + 2.8 * s} ${y - 1 * s}H${x + .3 * s}Z`, f);
  const leaf = (x, y, s, rot, f) => `<g transform="translate(${x} ${y}) rotate(${rot})">${p(`M0 0Q${3 * s} ${-2.2 * s} ${6 * s} 0Q${3 * s} ${2.2 * s} 0 0Z`, f)}<path d="M.6 0H${5 * s}" stroke="${K}" stroke-opacity=".45" stroke-width=".4"/></g>`;
  const crys = (x, y, w, h, rot, f) => `<g transform="rotate(${rot} ${x} ${y})">${p(`M${x} ${y - h}L${x + w} ${y - h * .62}L${x + w * .8} ${y}H${x - w * .8}L${x - w} ${y - h * .62}Z`, f)}${hl(`M${x - w * .3} ${y - h * .58}V${y - h * .15}`)}</g>`;
  const cloud = (x, y, s, f) => p(`M${x - 6 * s} ${y + 2 * s}Q${x - 8 * s} ${y + 2 * s} ${x - 7.4 * s} ${y - .2 * s}Q${x - 6.8 * s} ${y - 2.2 * s} ${x - 4.6 * s} ${y - 1.6 * s}Q${x - 3.6 * s} ${y - 4.6 * s} ${x} ${y - 4 * s}Q${x + 3 * s} ${y - 4 * s} ${x + 3.8 * s} ${y - 1.6 * s}Q${x + 6.8 * s} ${y - 2 * s} ${x + 7 * s} ${y + .4 * s}Q${x + 7 * s} ${y + 2 * s} ${x + 5 * s} ${y + 2 * s}Z`, f);
  const ring = (x, y, r, col, w = 1.4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${K}" stroke-width="${w + 1.5}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}"/>`;

  // Motive im Feld 16x19 (x=0 = Aussenkante der Karte), t = Stufe
  const M = {
    poison: t => c(5, 13.5, 3.4, '#7fd12a') + c(10.5, 8.5, 2.3, '#8fe03a') + c(6, 4.5, 1.5, '#a8f05a') + c(12.5, 15, 1.6, '#6ec01e') + hl('M3.6 12.2Q4.2 11 5.4 10.8') + hl('M9.6 7.6Q10 7 10.8 6.9'),
    damage: t => p('M2 17L12.5 2.5L8.5 12Z', '#ff4a36') + p('M2 17L15 9.5L8.8 14Z', '#e02a20') + p('M2 17L4.5 1.5L6.5 11Z', '#ff6a4a') + hl('M3.4 14L10.6 4.6'),
    protection: t => p('M3 3H13V9Q13 15 8 18Q3 15 3 9Z', '#4a90e2') + `<path d="M8 3.6V17.2M3.6 8.4H12.4" stroke="#2a5fa8" stroke-width="1.1"/>` + hl('M4.5 4.6V9.4'),
    knowledge: t => p('M1 8.5V17Q5 15.6 8 17Q11 15.6 15 17V8.5', '#b8861a') + p('M1.6 7.4Q5 5.8 8 7.4V15.6Q5 14.2 1.6 15.6Z', '#fff3c8') + p('M8 7.4Q11 5.8 14.4 7.4V15.6Q11 14.2 8 15.6Z', '#fff3c8')
      + `<path d="M3 9.6Q5 8.8 6.8 9.6M3 11.6Q5 10.8 6.8 11.6M9.2 9.6Q11 8.8 13 9.6M9.2 11.6Q11 10.8 13 11.6" fill="none" stroke="#c8a24a" stroke-width=".5"/>` + star4(12.5, 3, 2.6, '#ffe27a'),
    haste: t => p('M2 12Q5.5 3 15.5 2.5Q13.4 5 14 5.4Q11.4 6.8 12 7.6Q9.4 9.6 10 10.4Q6.5 12.4 2 12Z', '#ffe066') + `<path d="M5 10Q8 7 13.4 4" fill="none" stroke="#c8a830" stroke-width=".5"/>` + ln('M2 15.6H9', '#ffe066', 1) + ln('M4 18H12', '#ffe066', .9),
    radius: t => ln('M12.5 5Q9 9.5 12.5 14', '#ff8a3a', 1.7) + ln('M8.5 2.5Q3 9.5 8.5 16.5', '#ff9a4a', 1.4) + ln('M4.5 1.5Q-1 9.5 4.5 18', '#ffaa5a', 1.1),
    cuts: t => ln('M2 16L13 3', '#ff6ad8', 1.6) + ln('M6 18.4L15.4 8', '#ff8ae6', 1.1) + ln('M1 9.6L8 2', '#ff8ae6', .9),
    infinite: t => ln('M3 10C3 5.5 7.5 5.5 8 10C8.5 14.5 13 14.5 13 10C13 5.5 8.5 5.5 8 10C7.5 14.5 3 14.5 3 10Z', '#2ee6d6', 1.7),
    energy: t => `<ellipse cx="8" cy="10" rx="7" ry="2.6" fill="none" stroke="${K}" stroke-width="2.2" transform="rotate(-28 8 10)"/>` + c(8, 10, 4.2, '#5ac8ff') + dot(8, 10, 2, '#d8f4ff') + `<ellipse cx="8" cy="10" rx="7" ry="2.6" fill="none" stroke="#a8e4ff" stroke-width=".8" stroke-dasharray="7 3" transform="rotate(-28 8 10)"/>` + hl('M5.6 8Q6.2 7 7.2 6.8'),
    vampire: t => p('M8 6.4Q6.4 4 5 5.2Q3.2 3.8 .8 6Q3 6.8 2.4 9Q4.6 8 5.6 10Q6.6 8.6 8 9.6Q9.4 8.6 10.4 10Q11.4 8 13.6 9Q13 6.8 15.2 6Q12.8 3.8 11 5.2Q9.6 4 8 6.4Z', '#6a1428') + dot(7.2, 7.4, .45, '#ff4a4a') + dot(8.8, 7.4, .45, '#ff4a4a') + drop(5, 15.4, 1, '#d0162a') + drop(11.5, 17, .6, '#d0162a'),
    burn: t => flame(5.5, 13.5, 1.15, '#ff6a1a', '#ffd27a') + flame(12, 15.4, .75, '#ff8a2a', '#ffe08a') + dot(12, 5, .9, '#ffb03a') + dot(4, 3, .7, '#ffcf6a') + dot(14, 9.5, .6, '#ff8a2a'),
    ice: t => crys(4.5, 18.4, 2.6, 14, -14, '#a8ecff') + crys(10.5, 18.4, 2.2, 9.5, 22, '#c8f4ff') + crys(1.5, 18.4, 1.8, 7, -42, '#8fe0f8') + star4(13, 4, 2.4, '#eafcff'),
    lightning: t => bolt(8, 9, 1.55, '#fff06a') + ln('M1 17.6L3.6 14.6L5.6 16.4L8.6 13.4', '#fff6a0', .9) + dot(13.5, 3, .7, '#fff6a0'),
    retaingem: t => p('M4.5 0H11.5V16.5L8 13.2L4.5 16.5Z', '#6a9ad8') + `<path d="M4.5 3.2H11.5" stroke="#3a6aa8" stroke-width="1"/>` + hl('M6 4.4V13'),
    foilgem: t => star4(6, 7.5, 5, '#e0a8ff') + star4(12.4, 14.6, 3.2, '#a8e8ff') + star4(12.6, 4, 2, '#ffc8f0') + star4(3.6, 16, 1.6, '#fff0a8'),
    bloodpactgem: t => p('M3 2.5H12.6Q14.4 2.5 14.4 4.4V15.6H5Q3 15.6 3 13.6Z', '#f2e2c4') + `<path d="M5.2 5.6H12M5.2 7.8H12M5.2 10H9.6" stroke="#b89a6a" stroke-width=".6"/>` + ln('M5.4 13Q7 11.6 8.2 13', '#8c1438', .7) + c(11.6, 12.8, 2, '#b01a48') + drop(4.2, 18.2, .55, '#b01a48'),
    openergem: t => ln('M3 1.6V18.2', '#8a5a2a', 1.2) + p('M3.6 2.6H14.4L11.8 6.4L14.4 10.2H3.6Z', '#34c46a') + `<path d="M3.6 4.6H12.6" stroke="#1e8a46" stroke-width=".8"/>` + c(3, 1.4, 1, '#ffd24a') + hl('M5 3.8H10'),
    finalegem: t => p('M0 0H16V2.6Q10 7.6 2.6 4.4Q2 9 5.6 18.6H0Z', '#3550e0') + `<path d="M1.6 5Q2 12 3.6 18.4M4.6 4.2Q8.4 6 12.4 3.4" fill="none" stroke="#1e2e9a" stroke-width=".7"/>` + ln('M2.6 4.4Q4.8 7 6.4 7.4', '#ffcf4a', .7) + p('M6 7.2L7.4 7.4L7.6 10.8H5.8Z', '#ffcf4a') + c(6.8, 7.4, 1, '#ffcf4a'),
    gamblegem: t => `<g transform="rotate(-12 7 7.4)"><rect x="2.2" y="2.6" width="9.6" height="9.6" rx="2" fill="#f6eef4" ${SW}/>${dot(4.6, 5, .9, '#e0389c')}${dot(7, 7.4, .9, '#e0389c')}${dot(9.4, 9.8, .9, '#e0389c')}${dot(9.4, 5, .9, '#e0389c')}${dot(4.6, 9.8, .9, '#e0389c')}</g>`
      + `<g transform="rotate(18 12.4 14.8)"><rect x="9.6" y="12" width="5.6" height="5.6" rx="1.3" fill="#e0389c" ${SW}/>${dot(11.2, 13.6, .6, '#fff')}${dot(13.6, 16, .6, '#fff')}</g>`,
    holygem: t => p('M6.9 2H9.1V6H13V8.2H9.1V17.4H6.9V8.2H3V6H6.9Z', '#ffe8a0') + ln('M2.4 2.4L3.8 3.6M13.6 2.4L12.2 3.6M2.4 12.6L4 11.4M13.6 12.6L12 11.4', '#ffe8a0', .6) + hl('M7.6 3V5.4'),
    bloodgem: t => p('M8 15Q1 9.6 3 5.6Q5.4 2.6 8 6Q10.6 2.6 13 5.6Q15 9.6 8 15Z', '#9a0a1a') + hl('M4.4 6.2Q5.2 5 6.4 5.4') + drop(13.4, 15.6, .65, '#c41a2a'),
    glorygem: t => ln('M4 18.4Q1.6 10 8 1.6', '#a87a2a', .9) + leaf(3.2, 15, .9, -150, '#f3cf7a') + leaf(3.4, 15.4, .9, -30, '#f3cf7a') + leaf(3.2, 10.6, .9, -160, '#f3cf7a') + leaf(3.6, 10.8, .9, -45, '#e8bf5a') + leaf(5, 6.4, .85, -170, '#f3cf7a') + leaf(5.4, 6.6, .85, -60, '#e8bf5a') + leaf(7.6, 2.4, .7, -95, '#f3cf7a'),
    goldgem: t => [15, 12.2, 9.4].map(y => p(`M2.6 ${y}V${y + 1.8}A5 1.8 0 0 0 12.6 ${y + 1.8}V${y}`, '#c8941a') + e(7.6, y, 5, 1.8, '#ffd34a')).join('') + c(12.8, 4.6, 2.8, '#ffd34a') + ring(12.8, 4.6, 1.5, '#e0a82a', .5),
    shadowgem: t => p('M2 18.6Q.6 12 4.6 10Q9 8 6 3Q11.6 6 9.4 11Q7.6 14.6 10.6 18.6Z', '#5a5470') + p('M9 14Q12 10 11 6Q15 9 14.4 13Q14 16 12 18.6Z', '#7a7492') + dot(4.2, 5, .8, '#9a94b4') + dot(13.6, 3.4, .6, '#9a94b4'),
    toxingem: t => p('M6.4 1.6H9.6V6L13.4 15Q13.4 17.6 11 17.6H5Q2.6 17.6 2.6 15L6.4 6Z', '#d8ece8') + p('M4.4 11.4H11.6L13.4 15Q13.4 17.6 11 17.6H5Q2.6 17.6 2.6 15Z', '#7cff3a') + `<rect x="5.8" y=".6" width="4.4" height="1.6" rx=".5" fill="#8a6a4a" ${SW}/>` + dot(7, 14, .7, '#d8ffb0') + dot(9.6, 15.6, .5, '#d8ffb0') + hl('M7.2 3V6.8L5 12'),
    pyregem: t => flame(8, 9.4, 1.05, '#ff8a2a', '#ffd27a') + `<g>${ln('M1.6 17.6L14.4 13.4', '#7a4a22', 2)}${ln('M1.6 13.4L14.4 17.6', '#8a5a2a', 2)}</g>` + dot(13, 3, .6, '#ffb03a'),
    glaciergem: t => p('M0 0H16V1.4L14.6 7L13 1.4L11 12.4L9 1.4L7.4 6.4L6 1.4L4 14.6L2 1.4L0 5.6Z', '#bfefff') + hl('M3.4 2V9') + hl('M10.4 2V8') + dot(4, 17.4, .6, '#eafcff'),
    stormgem: t => cloud(8, 5.6, 1, '#6a7490') + hl('M5 3.2Q6.4 2 8 2.4') + bolt(8.4, 13.4, .95, '#ffe14a'),
    markgem: t => ring(8, 10, 5.4, '#ff4a4a', 1.3) + ln('M8 2.4V5.4M8 14.6V17.6M.6 10H3.6M12.4 10H15.4', '#ff4a4a', 1.1) + c(8, 10, 1.3, '#ff4a4a'),
    flowgem: t => ln('M2 15Q3.6 5 10 5.6Q14.4 6.4 12.6 10.8Q10.6 13.6 8.4 11.2', '#9fd0ff', 1.6) + drop(4.6, 18, .55, '#9fd0ff') + drop(14, 15.6, .5, '#cfe8ff'),
    riftgem: t => p('M8 .6L10.6 6L8.6 8.2L11.6 12.4L9 18.6L6.8 13.2L8.6 10.4L5.6 6Z', '#b47cff') + hl('M8.4 2.4L9.4 5.6') + dot(3, 4, .7, '#d8b8ff') + dot(13.4, 15, .6, '#d8b8ff'),
    furygem: t => ln('M3.4 7.2Q7 7.2 7 3.4', '#ff3a3a', 1.6) + ln('M12.6 7.2Q9 7.2 9 3.4', '#ff3a3a', 1.6) + ln('M3.4 11.8Q7 11.8 7 15.6', '#ff3a3a', 1.6) + ln('M12.6 11.8Q9 11.8 9 15.6', '#ff3a3a', 1.6),
    swiggem: t => p('M6.8 1.6H9.2V5Q12.4 6.8 12.4 10V16Q12.4 18.2 10.2 18.2H5.8Q3.6 18.2 3.6 16V10Q3.6 6.8 6.8 5Z', '#4a8a3a') + `<rect x="3.8" y="10.4" width="8.4" height="4" fill="#f0e0b0" stroke="${K}" stroke-width=".5"/>` + `<rect x="6.6" y=".4" width="2.8" height="2" rx=".5" fill="#a8743a" ${SW}/>` + hl('M5 8.6V9.8'),
    debtgem: t => ln('M3 3.6Q5 6 4 8.4Q3 10.6 5.2 12', '#8a8a96', 1) + c(3, 3, 1, '#8a8a96') + c(8.8, 13.6, 4.4, '#3a3440') + hl('M6.4 11.6Q7.2 10.4 8.6 10.2') + `<rect x="11" y="3" width="4" height="2.6" rx="1" fill="#c0392b" ${SW}/>`,
    linkgem: t => `<g transform="rotate(-34 6 7)"><rect x="3.6" y="2" width="4.8" height="9" rx="2.4" fill="none" stroke="${K}" stroke-width="3"/><rect x="3.6" y="2" width="4.8" height="9" rx="2.4" fill="none" stroke="#5ff0e0" stroke-width="1.5"/></g><g transform="rotate(-34 10 13)"><rect x="7.6" y="8" width="4.8" height="9" rx="2.4" fill="none" stroke="${K}" stroke-width="3"/><rect x="7.6" y="8" width="4.8" height="9" rx="2.4" fill="none" stroke="#5ff0e0" stroke-width="1.5"/></g>`,
    etchgem: t => p('M4 3L12 2L14.2 10L11 17.4L4 16.4L1.8 9Z', '#6e5e86') + `<path d="M6 6L9.6 12.6M9.6 6L6 12.6M7.8 4.8V14.2" fill="none" stroke="#e0c0ff" stroke-width="1" stroke-linecap="round"/>` + hl('M4.6 4.4L3 9'),
    giftgem: t => `<rect x="3" y="8.4" width="10" height="9" fill="#ffb03a" ${SW}/><rect x="2" y="5.8" width="12" height="3.2" fill="#ffc45a" ${SW}/><rect x="7" y="5.8" width="2" height="11.6" fill="#e03a3a" stroke="${K}" stroke-width=".5"/>` + p('M8 5.8Q4 1 3.4 4.2Q3.6 5.8 8 5.8Z', '#e03a3a') + p('M8 5.8Q12 1 12.6 4.2Q12.4 5.8 8 5.8Z', '#e03a3a'),
    corruptgem: t => p('M0 0H16V2.6Q13 2.6 12.2 5.6Q11.4 8.6 10.6 5.6Q9.8 2.8 7.4 3.8Q5.4 4.8 5.4 10Q5.4 13.4 4.2 10Q3.4 6 0 6.2Z', '#2a5a3a') + `<path d="M.4 5.4Q3.6 5.6 4.4 9M7 3.6Q9.4 2.6 10.4 4.8" fill="none" stroke="#5aff9a" stroke-width=".7"/>` + dot(4.8, 14.6, 1, '#5aff9a') + dot(11, 11, .7, '#5aff9a'),
    dreamgem: t => p('M10.6 2A7 7 0 1 0 14.6 13.4A5.6 5.6 0 1 1 10.6 2Z', '#9a7aff') + star4(13.4, 4.4, 1.8, '#e8dcff') + star4(14, 9, 1.1, '#e8dcff') + hl('M4 9Q4.6 6 7 4.6'),
    critgem: t => ln('M3 18.2L12 3.4', '#6a4a2a', 1.3) + p('M8.6 3Q15 1.6 15.4 9Q12.4 7.8 10.6 9.4L8 6.4Z', '#c0c4d0') + `<path d="M15.2 6.4Q14.6 3 11.4 2.6" fill="none" stroke="#8a1a2a" stroke-width="1"/>` + drop(13.8, 13.2, .55, '#8a1a2a'),
    lootgem: t => p('M5 6.4Q1.6 10 2.6 15Q3.6 18.4 8 18.4Q12.4 18.4 13.4 15Q14.4 10 11 6.4Z', '#b0844a') + p('M5 6.4Q8 7.6 11 6.4L12 4Q8 5 4 4Z', '#8a6230') + c(7, 3.4, 1.6, '#ffd34a') + c(10, 2.6, 1.3, '#ffe27a') + hl('M4.6 10Q4 13 5 15'),
    blightgem: t => ln('M2 18.4Q6 10 13.4 2.6', '#5a6a1a', 1.4) + p('M5 12.4L3 11L5.6 11.2Z', '#5a6a1a') + p('M8 8L9.2 5.6L9.4 7.8Z', '#5a6a1a') + p('M10.6 5.6L13 6.4L10.8 7Z', '#5a6a1a') + leaf(6.4, 10.4, .8, 40, '#8a7a2a') + leaf(11.6, 4.6, .6, -20, '#6a5a1a'),
    claritygem: t => drop(8, 11, 1.7, '#7ae0ff') + hl('M5.6 10Q6 7.6 7.4 6') + dot(9.6, 13, 1.1, '#e0f8ff') + star4(13.4, 3.6, 1.8, '#ffffff'),
    puritygem: t => p('M8 3Q11.4 7.6 8 14Q4.6 7.6 8 3Z', '#e8f4ff') + p('M8 14Q2 12 1.6 6.4Q5.6 7.4 8 14Z', '#cfe4f8') + p('M8 14Q14 12 14.4 6.4Q10.4 7.4 8 14Z', '#cfe4f8') + ln('M3 16H13', '#9ac8e8', .9) + dot(8, 9.6, .7, '#ffe8a0'),
    distortgem: t => ln('M8 10Q8 7.4 10.4 8Q13 9.6 10.4 12.6Q6.6 15 4.6 11.4Q3 6.6 8 4.2Q12.6 2.4 15 6.6', '#c83aff', 1.5) + dot(3.4, 16.6, .8, '#e88aff'),
    depthgem: t => ln('M3 3.6L8 7.6L13 3.6', '#1a5a9a', 1.8) + ln('M3.6 9L8 12.6L12.4 9', '#2a7ad0', 1.5) + ln('M4.8 14.2L8 16.8L11.2 14.2', '#4a9ae8', 1.2),
    summongem: t => p('M3 18.6Q1.6 10.4 6 7Q10 4 12.2 6Q13.8 8 11.8 9.2Q10.2 9.8 10 8.4Q9.4 6.6 7.6 8.6Q5.4 11 6.6 18.6Z', '#3ac8e0') + dot(5, 14, .6, '#c8f4ff') + dot(5.4, 11, .55, '#c8f4ff') + dot(7.8, 7.8, .45, '#c8f4ff'),
    bleedgem: t => p('M1.6 3.6L14.8 11.6L13.6 13.4L1 5.6Z', '#b0101e') + drop(5, 12.6, .8, '#d01a2a') + drop(10.4, 16.6, .65, '#d01a2a') + drop(13.6, 17.6, .45, '#d01a2a'),
    ragegem: t => burst(8, 9.6, 7.4, 3.6, 7, '#ff3a1a') + burst(8, 9.6, 3.8, 1.8, 7, '#ffc03a'),
    naturegem: t => ln('M1 18.6Q8.4 14.6 6.4 9.4Q4.4 4.4 10 2', '#3a8a3a', 1.1) + ln('M6.4 9.4Q10.4 9 11.2 12Q11.6 14.4 9.6 13.8', '#3a8a3a', .8) + leaf(3.6, 16.6, 1, -60, '#5ad89a') + leaf(5.6, 7, .9, 200, '#5ad89a') + leaf(10, 2, .8, -10, '#7ae8aa') + leaf(8.6, 10, .7, 20, '#7ae8aa'),
    spiritgem: t => p('M8 1.6Q13.4 7 12.4 12Q11.4 17.4 8 17.4Q4 17.4 4 13.2Q4 10 6 9Q5.4 12.2 7.6 12.4Q6 6.4 8 1.6Z', '#5ad8c8') + p('M8.6 8Q11 11 10.4 13.6Q10 15.6 8.4 15.6Q9.4 12.6 8.6 8Z', '#c8fff4') + dot(3, 4, .6, '#a8f4e8'),
    wildgem: t => e(8, 13.4, 3.8, 3.1, '#3ab87a') + e(3.6, 8.2, 1.4, 1.9, '#3ab87a', -20) + e(6.6, 5.4, 1.4, 2, '#3ab87a', -6) + e(9.8, 5.4, 1.4, 2, '#3ab87a', 6) + e(12.6, 8.2, 1.4, 1.9, '#3ab87a', 20),
    halogem: t => `<ellipse cx="8" cy="9" rx="6.4" ry="2.8" fill="none" stroke="${K}" stroke-width="3.4"/><ellipse cx="8" cy="9" rx="6.4" ry="2.8" fill="none" stroke="#ffe9a8" stroke-width="1.9"/>` + hl('M3.4 8Q5 6.6 8 6.4') + star4(13.4, 3.4, 1.6, '#fff4c8') + star4(3, 15, 1.3, '#fff4c8'),
    dawngem: t => ln('M8 6.6V3.4M3.4 8.6L1.8 6.8M12.6 8.6L14.2 6.8M1.6 12.4H.4', '#ffcf8a', .9) + p('M2.6 14.4A5.4 5.4 0 0 1 13.4 14.4Z', '#ffcf8a') + ln('M.8 14.6H15.2', '#e8945a', 1) + ln('M3 17.2H13', '#e8945a', .8),
    wrathgem: t => p('M10.4 10.6Q5 5 1 1.2Q3.6 6 7.4 12.6Z', '#ffb03a') + p('M10 11Q7 7 4.6 6.4Q6 9 8.4 13Z', '#ffe08a') + c(11.2, 13, 3.2, '#ff5a3a') + hl('M9.6 11.8Q10.2 11 11 10.8'),
    aegisgem: t => c(8, 10, 6, '#ffe9b0') + ring(8, 10, 4, '#d8a83a', .8) + star5(8, 10, 2.2, '#d8a83a') + hl('M3.6 8Q4.4 5.6 6.6 4.6'),
    zealgem: t => p('M6.8 10.6H9.2L8.6 18.6H7.4Z', '#8a5a2a') + p('M5.4 9.4H10.6L9.8 11.2H6.2Z', '#c8a050') + flame(8, 6.4, .95, '#ff9a3a', '#ffe08a'),
    countergem: t => ln('M3 15.4Q3 5.4 11 5.4', '#d8a050', 1.8) + p('M10 1.8L14.6 5.4L10 9Z', '#d8a050') + ln('M7 17.6L12.6 12', '#f0c070', .9),
    arenagem: t => ln('M2 18L13 3', '#8a5a2a', 1) + ln('M14 18L3 3', '#8a5a2a', 1) + p('M13 3L15.4 .6L14.8 4.4L12.6 5Z', '#e85a2a') + p('M3 3L.6 .6L1.2 4.4L3.4 5Z', '#e85a2a') + `<path d="M8 8.4L10 10.4L8 15L6 10.4Z" fill="#e85a2a" ${SW}/>`,
    snipergem: t => ln('M2 17.4L12.4 4.4', '#8a5a2a', 1) + p('M11.4 3.2L15.4 .8L13.8 5.6Z', '#c0c4d0') + p('M2 17.4L1.4 13.6L3.6 14.6Z', '#c83a3a') + p('M2 17.4L5.8 18L4.8 15.8Z', '#c83a3a'),
    galegem: t => ln('M1 6.4H9.4Q12.4 6.4 12.4 3.8Q12.4 1.6 10.2 2', '#bfe8ff', 1.2) + ln('M1 10.4H12Q15 10.4 15 13Q15 15.4 12.6 14.8', '#bfe8ff', 1.2) + ln('M2.6 14.4H7.4', '#bfe8ff', 1),
    surgegem: t => ln('M3 9L8 4L13 9', '#5ad8ff', 1.8) + ln('M3 14.4L8 9.4L13 14.4', '#5ad8ff', 1.5) + dot(2, 3, .6, '#c8f4ff') + dot(14, 2.4, .6, '#c8f4ff') + dot(8, 17.6, .7, '#c8f4ff'),
    runegem: t => c(8, 10, 6.2, '#4a2e86') + ring(8, 10, 4.6, '#9a6aff', .7) + `<path d="M8 6.4V13.6M8 8L10.4 6.6M8 10.4L5.6 9M8 12.4L10.4 11" fill="none" stroke="#d8c8ff" stroke-width=".9" stroke-linecap="round"/>`,
    foldgem: t => p('M.8 .8H13L.8 13Z', '#7a5aff') + p('M13 .8L.8 13Q9 12 13 .8Z', '#cfc0ff') + hl('M2.6 2.6H9'),
    bellgem: t => p('M8 2.4Q12 3.4 12 9.4Q12 13 14.2 14.6H1.8Q4 13 4 9.4Q4 3.4 8 2.4Z', '#ffd24a') + c(8, 16, 1.4, '#c89a1a') + c(8, 1.6, .9, '#c89a1a') + hl('M5.6 6Q5.4 9 5.6 11.4'),
    tipsygem: t => `<path d="M2 12Q8 4 14.6 9" fill="none" stroke="#c8e070" stroke-width=".7" stroke-dasharray="1.2 1.4"/>` + star5(3, 11.6, 2.2, '#c8e070') + star5(8.4, 6.4, 2.6, '#e0f090') + star5(14, 9.4, 1.8, '#c8e070') + dot(5, 16.6, .7, '#e0f090') + dot(10, 15.2, .6, '#e0f090'),
    collectgem: t => p('M4.8 1H7.4L9 7H6.4Z', '#3a6ad8') + p('M11.2 1H8.6L7 7H9.6Z', '#d83a3a') + c(8, 12, 4.4, '#e8c040') + star5(8, 12, 2.4, '#fff0b0') + hl('M4.6 11Q5 9 6.6 8.2'),
    paybackgem: t => p('M2.6 16.4Q3.6 3.6 14.2 3Q15.6 3.4 14.4 5Q7.6 6.4 6 16.4Q5 18.4 2.6 16.4Z', '#ff5a7a') + hl('M4 14Q4.8 7 10 4.8') + ln('M10 10.6H14.6M11.4 13.2H15', '#ffaac0', .7),
    tethergem: t => ln('M2 18.6Q2 10 8 10Q12.6 10 12 5.6', '#5ae0d0', 1.3) + `<path d="M2 18.6Q2 10 8 10Q12.6 10 12 5.6" fill="none" stroke="${K}" stroke-opacity=".5" stroke-width=".5" stroke-dasharray="1 1.2"/>` + ln('M12 5.6Q12 2 9.4 2Q7.4 2 7.6 4', '#c0c8d0', 1.1),
    anchorgem: t => ring(8, 3.4, 1.6, '#3aa8a0', 1) + ln('M8 5V16.6M4.6 7.6H11.4', '#3aa8a0', 1.4) + ln('M2.4 11.6Q3 17 8 17Q13 17 13.6 11.6', '#3aa8a0', 1.4) + p('M1 12.6L2.4 10.4L3.8 12.6Z', '#3aa8a0') + p('M12.2 12.6L13.6 10.4L15 12.6Z', '#3aa8a0'),
    wardgem: t => ln('M8 2.6L14 6.2V13.4L8 17L2 13.4V6.2Z', '#8ab8ff', 1.3) + dot(8, 9.8, 1.4, '#cfe0ff') + dot(8, 5.6, .6, '#cfe0ff') + dot(4.6, 12, .6, '#cfe0ff') + dot(11.4, 12, .6, '#cfe0ff'),
    permgem: t => ln('M4.6 9V6.4Q4.6 2.6 8 2.6Q11.4 2.6 11.4 6.4V9', '#a898c8', 1.5) + `<rect x="2.8" y="8.6" width="10.4" height="8.4" rx="1.6" fill="#e0c8ff" ${SW}/>` + dot(8, 12, 1.2, K) + `<path d="M8 12.4V14.6" stroke="${K}" stroke-width="1"/>` + hl('M4.2 10.2V15'),
    mastergem: t => p('M1.6 6.6H12.6Q15.4 6.6 15.4 8.8H12.2Q11 9.6 11 11.6L13 15.6H3L5 11.6Q5 9.6 3.8 8.8H1.6Z', '#ffcf6a') + hl('M3 7.8H11') + star4(10, 2.4, 2.2, '#fff4c8') + dot(5, 2.8, .6, '#ffe08a'),
    fencegem: t => ring(4.8, 5, 2.8, '#d0b040', 1.5) + ln('M6.8 7L14.4 14.6', '#d0b040', 1.5) + ln('M11 11.2L9.6 12.6M13 13.2L11.6 14.6', '#d0b040', 1.2),
    mfdgem: t => ring(8, 9.6, 6.8, '#c41a2a', 1) + p('M8 4Q12.4 4 12.4 8.4Q12.4 10.6 10.8 11.4V13.4H5.2V11.4Q3.6 10.6 3.6 8.4Q3.6 4 8 4Z', '#efe6d8') + dot(6.2, 8.6, 1.2, '#6a0a1a') + dot(9.8, 8.6, 1.2, '#6a0a1a'),
    spreadgem: t => [[3, 15, 1.8], [7, 11, 1.5], [11, 13.6, 1.3], [5.4, 6, 1.2], [10.4, 7.2, 1], [14, 3.4, .9], [2.4, 2.6, .8], [14.2, 17, .8]].map(([x, y, r]) => c(x, y, r, '#9aff5a')).join(''),
    lullgem: t => cloud(8, 11, .95, '#b8a0ff') + hl('M3.4 9.4Q4.6 7.8 6 8.2') + star4(3.6, 3.4, 1.6, '#e8dcff') + star4(13.2, 4.4, 1.2, '#e8dcff'),
    tidegem: t => p('M.8 17Q1.6 8 9 7Q14.2 7 14.4 11.2Q11.4 9.6 10.2 12Q9.6 14 12 15.2Q14 16.2 15.2 18.6H.8Z', '#3a8ad8') + `<path d="M3 11Q6 7.8 10 7.8" fill="none" stroke="#c8e8ff" stroke-width=".9" stroke-linecap="round"/>` + dot(13.4, 5, .7, '#c8e8ff'),
    harmonygem: t => p('M5 4.4L13 2.4V5L5 7Z', '#9ae87a') + ln('M5 6V14M13 4V12', '#9ae87a', 1) + e(3.6, 14.6, 2.2, 1.6, '#9ae87a', -20) + e(11.6, 12.6, 2.2, 1.6, '#9ae87a', -20),
    hypegem: t => ln('M8 9V16.4M5 18H11', '#6a6a76', 1.4) + c(8, 5.4, 3.6, '#ff7a3a') + `<path d="M5.6 4.4H10.4M5.4 6.4H10.6" stroke="${K}" stroke-opacity=".5" stroke-width=".6"/>` + ln('M13.4 2.4L15 1.2M14 5.4H15.6', '#ffaa6a', .7),
    encoregem: t => star5(8, 9.4, 6.6, '#ff9ae0') + hl('M6 6.6L7.4 4.6') + star4(14.2, 15.6, 1.6, '#ffd8f4') + star4(2.2, 2.6, 1.3, '#ffd8f4'),
    reveriegem: t => p('M1.6 9Q8 15.4 14.4 9Q8 12.4 1.6 9Z', '#4b2a8c') + ln('M3.6 11.4L2.4 13.6M6 12.6L5.4 15M8 13L8 15.6M10 12.6L10.6 15M12.4 11.4L13.6 13.6', '#8a6ae0', .7) + star4(8, 4, 2, '#b8a0ff'),
    luckgem: t => [0, 90, 180, 270].map(a => `<g transform="rotate(${a + 45} 8 9)">${p('M8 9Q4.4 6.4 5.4 4Q6.8 2.6 8 4.4Q9.2 2.6 10.6 4Q11.6 6.4 8 9Z', '#2fd062')}</g>`).join('') + ln('M8 9Q9 14 11.4 17.6', '#1e8a40', 1),
    twinblade: t => [['M2 17L11.6 4', 'M11 3L14.6 1.4L13 5Z', 'M1 14.4L4.6 18'], ['M14 17L4.4 4', 'M5 3L1.4 1.4L3 5Z', 'M15 14.4L11.4 18']].map(([s, h, g]) => ln(s, '#b8c4ff', 1.3) + p(h, '#7a8cff') + ln(g, '#4a4a6a', 1.2)).join(''),
    virulgem: t => [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4, x = 8 + 6.4 * Math.cos(a), y = 9.6 + 6.4 * Math.sin(a); return ln(`M${(8 + 4 * Math.cos(a)).toFixed(2)} ${(9.6 + 4 * Math.sin(a)).toFixed(2)}L${x.toFixed(2)} ${y.toFixed(2)}`, '#7fd62e', .8) + dot(x, y, 1, '#7fd62e'); }).join('') + c(8, 9.6, 4.4, '#7fd62e') + dot(6.6, 8.4, 1, '#c8ff8a') + dot(9.4, 11, .7, '#c8ff8a'),
    covergem: t => p('M1 10Q8 2.4 15 10Q8 17.6 1 10Z', '#eafff0') + c(8, 10, 3.2, '#5aff8a') + dot(8, 10, 1.4, K) + dot(7, 9, .6, '#fff'),
    nimbusgem: t => cloud(8.4, 8.4, 1.05, '#c0cce0') + hl('M3.4 7Q4.6 5.2 6.4 5.6') + cloud(4.6, 16, .5, '#a0acc4'),
    relaygem: t => p('M2.6 18.4V8Q2.6 2 8 2Q13.4 2 13.4 8V18.4Z', '#8fd6b4') + p('M5 18.4V9Q5 5 8 5Q11 5 11 9V18.4Z', '#1e4a3a') + dot(9.6, 12.6, .6, '#ffe08a') + hl('M3.8 9Q4 5 6 3.6'),
    gategem: t => e(8, 10, 5.6, 7.6, '#a070ff') + e(8, 10, 3.6, 5.6, '#2a1250') + ln('M8 10Q10 8 9 6.6M8 10Q6 12 7 13.4', '#d8b8ff', .6),
    // 09.12. Teil 2 (gem_icons_1209b.js): Overture Fanfare, Echo Geisterkarten, Bulwark Zinnen, Warding Runensteine, Second Wind Herz im Wind, Stoneskin Felsplatten
    overturegem: t => `<g transform="rotate(-38 8 10)">${p('M2.6 10.6H8V14.6L5.3 13.4L2.6 14.6Z', '#e8283c')}${p('M.6 8.6H9.6V10.6H.6Z', '#ffd24a')}${p('M9.2 8.6L15.2 5.2Q16.4 9.6 15.2 14L9.2 10.6Z', '#ffe27a')}${e(15.3, 9.6, .8, 4.2, '#c8901a')}</g>`
      + `<path d="M3.4 4.6V1.2L6.4.4V3.8" fill="none" stroke="${K}" stroke-width="1.6"/><path d="M3.4 4.6V1.2L6.4.4V3.8" fill="none" stroke="#ffe08a" stroke-width=".7"/>` + e(2.6, 4.8, 1.1, .8, '#ffe08a', -20) + e(5.6, 4, 1.1, .8, '#ffe08a', -20),
    echogem: t => `<rect x="1" y="7.6" width="7" height="10" rx="1.2" fill="#e8dcff" fill-opacity=".25" stroke="${K}" stroke-opacity=".5" stroke-width=".7" stroke-dasharray="1.6 1.2"/>`
      + `<rect x="4.4" y="4.6" width="7" height="10" rx="1.2" fill="#c8a8ff" fill-opacity=".55" stroke="${K}" stroke-opacity=".75" stroke-width=".8"/>`
      + `<rect x="8" y="1.6" width="7" height="10" rx="1.2" fill="#a45ae8" ${SW}/>` + star4(11.5, 6.6, 2, '#f0e4ff'),
    bulwarkgem: t => p('M1 18.6V6.4H3.8V3.4H6.6V6.4H9.4V3.4H12.2V6.4H15V18.6Z', '#c8ccd8') + `<path d="M1.4 10.6H14.6M1.4 14.6H14.6M5.4 6.4V10.6M11 6.4V10.6M3.4 10.6V14.6M8.2 10.6V14.6M13 10.6V14.6M5.6 14.6V18.2M10.8 14.6V18.2" fill="none" stroke="#7a8296" stroke-width=".55"/>` + hl('M1.8 7.4V9.6'),
    wardinggem: t => `<g transform="rotate(-14 4.6 12.6)"><rect x="1.4" y="8.4" width="6.4" height="8.6" rx="1.6" fill="#8a7aa0" ${SW}/>${ln('M4.6 10V15.6M4.6 12.4L2.8 10.4M4.6 12.4L6.4 10.4', '#ffe9a8', .8)}</g>`
      + `<g transform="rotate(16 11.6 5.4)"><rect x="8.8" y="1.6" width="5.6" height="7.6" rx="1.4" fill="#9a8ab0" ${SW}/>${ln('M10.4 3.4L12.8 5.4L10.4 7.4', '#e8d8ff', .7)}</g>`
      + dot(13.4, 13.4, .8, '#e8d8ff') + dot(1.6, 4, .6, '#ffe9a8') + star4(13, 17, 1.4, '#f2e8ff'),
    secondwindgem: t => ln('M1.6 13.4Q.8 3.6 8.6 3Q14.4 3 14.6 8.6', '#c8fff0', 1.2) + ln('M14.4 12.4Q13.6 17.6 7.6 17.8', '#c8fff0', .9) + ln('M.6 17H4', '#c8fff0', .7)
      + p('M8 15C3.6 11.8 3.6 8.4 5.6 7.8Q7 7.4 8 9Q9 7.4 10.4 7.8C12.4 8.4 12.4 11.8 8 15Z', '#ff3a5a') + hl('M5.6 9.4Q6 8.6 6.8 8.6'),
    stoneskingem: t => p('M1 2.4L7 .8L8.4 5.8L2.6 7.6Z', '#c8b490') + p('M9.4 1.6L15 3L13.8 8.4L9.6 6.6Z', '#b49c74') + p('M1.6 9.2L7.6 7.6L8.6 13.2L3.2 14.8Z', '#b49c74')
      + p('M9.8 8.2L14.6 10L13.2 15.4L9.6 13.8Z', '#c8b490') + p('M3.6 16.4L9 14.8L11.6 18.6H4Z', '#a08660') + `<path d="M3 3.4L4.4 4.8M11.8 3.6L11.2 5.2M4.4 10.2L5.4 11.6" fill="none" stroke="#6a5438" stroke-width=".5"/>` + hl('M1.8 3L4.4 2.4'),
  };
  const fallback = col => t => crys(8, 17, 3, 13, -10, col) + star4(13, 4, 2, '#ffffff');
  // Zonen je Anzahl: wenige Gems = groesser, mehr Gems = feste kleinere Felder (nichts ueberlappt)
  const Z4 = ['translate(1 1)', 'translate(1 20)', 'translate(16.6 1)', 'translate(16.6 20)', 'translate(31 .2) scale(.6)'];
  const ZN = {1: ['translate(2.6 3) scale(1.6)'], 2: ['translate(2 .6) scale(1.1)', 'translate(11.4 19.6) scale(1.05)'], 3: ['translate(1 1)', 'translate(1 20)', 'translate(16.6 1)']};
  const svgFor = list => list.map(([k, t], i) => { const Z = ZN[list.length] || Z4;
    const g = GEM_TYPES[k] || {}, f = M[k] || fallback(typeof g.color === 'string' ? g.color : '#c8c8d8');
    const s = (.9 + .032 * Math.min(6, t || 2)).toFixed(3), o = Math.min(1, .8 + .04 * (t || 2)).toFixed(2);
    return `<g transform="${Z[i]}"><g opacity="${o}" transform="translate(8 9.5) scale(${s}) translate(-8 -9.5)">${f(t || 2)}</g></g>`;
  }).join('');
  const html = gems => {
    const pk = GEMNAMES.pick(gems);   // dieselben 2 Gems wie im Kartennamen
    if(!pk.length) return '';
    const inner = svgFor(pk);
    return `<svg class="gax l" viewBox="0 0 46 40" width="46" height="40">${inner}</svg><svg class="gax r" viewBox="0 0 46 40" width="46" height="40">${inner}</svg>`;
  };
  return {M, html};
})();
for(const k in ART_FX) ART_FX[k] = '';
{ const _mcGA = makeCard; makeCard = function(c){ const el = _mcGA.apply(this, arguments);
  try { const a = el.querySelector('.cart'); if(a && c && c.gems && c.gems.length){ a.querySelectorAll(':scope > .fx').forEach(x => x.remove()); a.insertAdjacentHTML('afterbegin', GEMART.html(c.gems)); } } catch(e){}
  return el; }; }
{ const st = document.createElement('style'); st.textContent = `.cart > .gax{position:absolute;top:0;pointer-events:none;z-index:0;overflow:visible}.cart > .gax.l{left:0}.cart > .gax.r{right:0;transform:scaleX(-1)}`; document.head.appendChild(st); }
