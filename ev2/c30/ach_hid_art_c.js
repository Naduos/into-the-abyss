/* Versteckte Klassen-Erfolge, Motive Teil c (Aufbau: ach_hid_art.js) */
{
  const K = '#1a1420', O = w => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, f, w = 1.5) => `<path d="${d}" fill="${f}" ${O(w)}/>`, F = (d, f, o) => `<path d="${d}" fill="${f}"${o ? ` opacity="${o}"` : ''}/>`;
  const L = (d, c, w, o) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o ? ` opacity="${o}"` : ''}/>`;
  const C = (x, y, r, f, w) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ' ' + O(w) : ''}/>`, G = (t, s) => `<g transform="${t}">${s}</g>`;
  const LG = (id, st, v = '0 0 0 1') => { const [a, b, c, d] = v.split(' '); return `<linearGradient id="${id}" x1="${a}" y1="${b}" x2="${c}" y2="${d}">${st.map(([o, k, a]) => `<stop offset="${o}" stop-color="${k}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`; };
  const RG = (id, st, p = 'cx=".5" cy=".5" r=".5"') => `<radialGradient id="${id}" ${p}>${st.map(([o, k, a]) => `<stop offset="${o}" stop-color="${k}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</radialGradient>`;
  const star = (x, y, R, r, n, rot = 0) => 'M' + Array.from({length:n * 2}, (_, i) => { const a = (rot - 90 + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; return (x + q * Math.cos(a)).toFixed(1) + ' ' + (y + q * Math.sin(a)).toFixed(1); }).join('L') + 'Z';
  const FG = (f, c, e) => `<g fill="none" stroke="${c}" stroke-linecap="round">${f.map(([d, w]) => `<path d="${d}" stroke-width="${+(w + e).toFixed(1)}"/>`).join('')}</g>`;
  const B = ['#f3e2bc', '#b08c5e', '#6a4836'];   // Ommathras Horn

  /* ---- Runebinder: aus dem Runenbuch steigen lauter Karten auf, jede traegt ein leuchtendes Siegel ---- */
  {
    const RU = ['M0-2.5V2.5M0-2.5L1.9-.9L0 .6', 'M-1.5-2.4V2.4M1.5-2.4V2.4M-1.5-1L1.5 1', 'M0-2.5V2.5M-1.8-2.1L0-.3L1.8-2.1', 'M-1.5 2.4V-2.4L1.5-1V2.4', 'M0-2.5V2.5M-1.7-.9L1.7 .9'];
    const karte = (a, r, s, [c, d], ru, h) => G(`rotate(${a} 32 48) translate(32 ${48 - r}) scale(${s})`,
      `<rect x="-6.3" y="-8.6" width="12.6" height="17.2" rx="2" fill="${c}" ${O(1.7 / s)}/>` + F('M4.9-8V6.9H-5.6Q-5.6 7.9-4.4 7.9H4.4Q5.6 7.9 5.6 6.8V-6.8Q5.6-7.6 4.9-8Z', d) + `<rect x="-4.7" y="-7" width="9.2" height="13.4" rx="1" fill="#1e1038"/>` +
      C(0, -1.6, 5, 'url(#ah_runebinder_g)') + `<circle cy="-1.6" r="3.9" fill="${h ? '#7a3ae0' : '#5a26b4'}" stroke="#e6ccff"/>` + G('translate(0 -1.6)', L(RU[ru], '#fff', 1.15)) + L('M-2.8 4.5H2.8', '#8a6ac0', 1));
    const R = ['#ff6a58', '#b8322e'], V = ['#bb7cff', '#7436c0'], U = ['#5cb0ff', '#2660b8'], Y = ['#ffd257', '#d08a1c'];
    CLS_HID_ART.runebinder = {bg:['#5a34a8', '#170a34'], s:`<defs>${RG('ah_runebinder_g', [[0, '#f0d8ff'], [.6, '#c48aff', .7], [1, '#a060ff', 0]])}${LG('ah_runebinder_b', [[0, '#d8a8ff', 0], [1, '#f4deff', .85]])}${LG('ah_runebinder_p', [[0, '#fff6dc'], [1, '#d9bd8c']])}</defs>`
      + F('M24 46L8 6H56L40 46Z', 'url(#ah_runebinder_b)', .55)
      + karte(-37, 30, .78, U, 3) + karte(37, 30, .78, R, 1) + karte(-12.5, 31.5, .8, V, 4) + karte(12.5, 31.5, .8, Y, 0)
      + karte(-58, 18.5, .9, V, 2) + karte(58, 18.5, .9, U, 4) + karte(-30, 19.5, 1, R, 1) + karte(30, 19.5, 1, V, 3) + karte(0, 21, 1.16, Y, 0, 1)
      + P('M32 47.2Q23 40.4 11.5 43.4L14.6 53Q24 50.4 32 55.5Q40 50.4 49.4 53L52.5 43.4Q41 40.4 32 47.2Z', '#6a2cc0', 1.8) + F('M49.4 53L50 51Q40.6 48.6 32 53.6Q23.4 48.6 14 51L14.6 53Q24 50.4 32 55.5Q40 50.4 49.4 53Z', '#3c1480')
      + P('M32 46Q24 39.4 14 41.6L16.6 50Q24.6 47.8 32 52.6Z', 'url(#ah_runebinder_p)', 1.4) + P('M32 46Q40 39.4 50 41.6L47.4 50Q39.4 47.8 32 52.6Z', '#f0dcb0', 1.4)
      + F('M32 46Q33.6 44.6 35.6 43.6V50.4Q33.6 51.4 32 52.6Z', '#b8935e', .7) + L('M20.4 43.6L21.8 48.2M20.4 43.6L24 45.4L21.2 46.4', '#7a2ad8', 1.3) + L('M40 44.6L38.9 48.9M45 43.4L43.8 47.8M39.6 46.4L44.5 45.6', '#7a2ad8', 1.3)
      + [[26.6, 39.6], [38, 40]].map(([x, y]) => F(star(x, y, 1.7, .55, 4), '#fff')).join('')};
  }

  /* ---- Soulforger: unversehrtes, fast volles Herz im frischen Stahl, die Klaue ist daran zerbrochen ---- */
  {
    const H = 'M0 12.5C-6 7.5-14-.5-14-6.6C-14-11.4-10.4-14.4-6.8-14.4C-3.6-14.4-1-12.4 0-9.8C1-12.4 3.6-14.4 6.8-14.4C10.4-14.4 14-11.4 14-6.6C14-.5 6 7.5 0 12.5Z';
    CLS_HID_ART.soulforger = {bg:['#b0561c', '#260f10'], s:`<defs>${RG('ah_soulforger_g', [[0, '#ffe08a'], [.5, '#ff9a2e', .6], [1, '#ff7a1e', 0]])}${LG('ah_soulforger_s', [[0, '#f6fbff'], [.45, '#a9b8cc'], [1, '#566680']], '0 0 1 1')}${LG('ah_soulforger_h', [[0, '#ff6a7c'], [.5, '#ee2444'], [1, '#960c30']], '0 0 .7 1')}${LG('ah_soulforger_a', [[0, '#5fd8c4'], [1, '#1c6c70']])}<clipPath id="ah_soulforger_k"><path d="${H}" transform="scale(.79)"/></clipPath></defs>`
      + C(29, 30, 25, 'url(#ah_soulforger_g)') + F('M7 51Q32 48 57 51V58H7Z', '#1c0c10', .6)
      + P('M10.6 41.4H46.6V45.2Q40.4 45.8 38.4 48.4L41.6 54.4H16.4L19.6 48.4Q17.6 45.8 10.6 41.4Z', 'url(#ah_soulforger_a)', 1.8) + F('M46 45Q40 45.4 37.8 48.4L40.8 54H30L32 45.4Z', '#124a54', .75) + L('M13.6 42.8H45', '#c4fff0', 1, .8)
      + G('translate(25.8 27.4) scale(.88)', `<path d="${H}" fill="${K}" ${O(7.6)}/><path d="${H}" fill="url(#ah_soulforger_s)" stroke="url(#ah_soulforger_s)" stroke-width="4.2" stroke-linejoin="round"/>` + L('M-13.9-7.4C-13.6-12.6-10-15.2-6.4-15.2', '#fff', 1.2, .8) + `<path d="${H}" transform="scale(.79)" fill="#3a1224" ${O(2)}/>`
        + `<g clip-path="url(#ah_soulforger_k)"><path d="M-15-8.2Q-10-9.6-5-8.2T5-8.2T16-8.2V14H-15Z" fill="url(#ah_soulforger_h)"/><path d="M12-10Q10 3.6-2 10.6H13Z" fill="#7a0828" opacity=".55"/><path d="M-15-8.2Q-10-9.6-5-8.2T5-8.2T16-8.2" fill="none" stroke="#ffb0b4" stroke-width="1.1"/></g>` + L('M-7.8-4.4Q-7.2-.6-4.2 2.4', '#ffc4c8', 1.7, .8)
        + [[-14, -6.6], [-7.8, 5.6], [0, -9.9], [7.8, 5.6]].map(([x, y]) => C(x, y, 1.2, '#eaf2fa', .9)).join(''))
      + P(star(39.8, 27.4, 6.4, 2.9, 8, 12), '#ffd84a', 1.3)
      + P('M44.6 13.6C47 8.6 52 5.4 60 5L61 23C58.6 20.2 56 19.6 52.8 20.6Z', '#8450e4', 1.7) + F('M60 22C57.4 19 55 18.6 52.8 19.6L50.4 17.6C53 14.8 57 13.8 60.6 14.6Z', '#3c1c80') + L('M47.6 12.6Q50.4 9 55 8', '#b894ff', 1.1, .8)
      + P('M45 12.4L54 20.2C52.2 25 48.2 28 42.4 28.8L43.6 26.2L40.6 26L42 23.4L39.8 22.2C43 20 44.8 16.8 45 12.4Z', B[0], 1.7) + F('M49.8 17.4L53.1 20.4C51.4 24.2 48.4 26.8 44 27.9L44.8 25.5L42.6 25.1C46.4 23.8 49 21.2 49.8 17.4Z', B[1])
      + P('M45.4 30.8L50.4 32.2C50 36.2 47 38.8 42.4 39.4C44.8 37 46 34.4 45.4 30.8Z', B[0], 1.5) + F('M48.4 32.4L49.6 32.8C49.2 35.8 47 38 44.4 38.6C46.6 37 48 35 48.4 32.4Z', B[1])
      + P('M37.2 12L40 13.4L37.4 15.4Z', B[0], 1.2) + P('M39.4 35.4L41.8 34L41.8 37Z', B[1], 1.1)};
  }

  /* ---- Acolyte: der Geist randvoll mit Verderbnis, der Blick bleibt klar ---- */
  {
    const H = 'M32 9.4C19 9.4 11.8 17.8 11.8 27.4C11.8 32.8 13.6 36 16.8 38.4C18.6 39.8 18.2 42 18.8 44.4C19.4 46.8 21.6 47.2 23.6 47.4L24.4 53Q32 56 39.6 53L40.4 47.4C42.4 47.2 44.6 46.8 45.2 44.4C45.8 42 45.4 39.8 47.2 38.4C50.4 36 52.2 32.8 52.2 27.4C52.2 17.8 45 9.4 32 9.4Z';
    const ten = (d, w) => L(d, '#123a2a', w + 2.2) + L(d, '#35c878', w) + L(d, '#9dffc0', w * .22, .75);
    const auge = (x, m) => G(`translate(${x} 32.6) scale(${m} 1)`, P('M-6.6-.6C-6-5.4-1.6-7 2.6-5.8C6-4.8 6.8-1 5.8 2.4C4.8 5.8 .6 6.8-2.8 5.4C-5.6 4.2-7 2.2-6.6-.6Z', '#120a26', 1.5)) + C(x, 32.4, 6.6, 'url(#ah_acolyte_e)') + C(x, 32.4, 4.7, '#f4feff', .9) + C(x, 32.4, 3.5, '#1c86d8') + C(x, 32.8, 2.9, '#5ad4ff') + C(x, 32.4, 1.7, '#0a2440') + C(x - 1.3, 31, 1.1, '#fff');
    CLS_HID_ART.acolyte = {bg:['#1f7a62', '#071a1e'], s:`<defs>${LG('ah_acolyte_f', [[0, '#c06cff'], [.45, '#8a30d8'], [1, '#3e0f86']])}${RG('ah_acolyte_e', [[0, '#c8faff'], [.6, '#58d8ff', .75], [1, '#38b8ff', 0]])}<clipPath id="ah_acolyte_k"><path d="${H}"/></clipPath></defs>`
      + L('M8 47Q13 52 10 60M56 47Q51 52 54 60M5 24Q10 20 8 12M59 24Q54 20 56 12', '#0c4438', 5)
      + '<g transform="translate(32 32.6) scale(.95) translate(-32 -32)">' + `<path d="${H}" fill="#e4dcff" ${O(3.6)}/><g clip-path="url(#ah_acolyte_k)"><path d="M10 15.2Q16 13 21.5 15.2T32.5 15.2T43.5 15.2T54 15.2V58H10Z" fill="url(#ah_acolyte_f)"/><path d="M10 15.2Q16 13 21.5 15.2T32.5 15.2T43.5 15.2T54 15.2" fill="none" stroke="#efc8ff" stroke-width="1.2"/>`
      + ten('M10 30C17 27 15 19 21 18.6C26 18.4 26.4 24 22.8 24.2', 3.4) + ten('M54 30C47 27 49 19 43 18.6C38 18.4 37.6 24 41.2 24.2', 3.4) + ten('M32 42C32 36 27.4 30 30 25C31.6 21.6 36 22 35.6 25.2C35.3 27.4 32.6 27 33 25.4', 3.2) + ten('M14 46C18 45 21 42 25 42.6M50 46C46 45 43 42 39 42.6', 2.6)
      + [[17.4, 24.4], [46.6, 24.4], [28.9, 29.4], [30.6, 33.6]].map(([x, y]) => C(x, y, .75, '#e8fff0')).join('') + [[27, 18.6, 1], [37.4, 19.4, .8], [14.8, 36, .8], [48, 34, 1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#eec0ff" stroke-width=".7"/>`).join('')
      + F('M51 17C54 31 50 37 46 40C46 46 44 48 41 48L40 56H35C39 48 50 40 48.6 28C49.4 24 50.6 20.6 51 17Z', '#240a5c', .5) + '</g>'
      + auge(23.4, 1) + auge(40.6, -1) + P('M32 37.6L34.4 42.2Q33 43 32 41.8Q31 43 29.6 42.2Z', '#120a26', 1)
      + P('M24 46.6Q32 48.6 40 46.6L39.4 51.6Q32 54 24.6 51.6Z', '#efe8ff', 1.3) + L('M27.6 47.4L27.9 52.2M30.6 47.8V52.8M33.4 47.8V52.8M36.4 47.4L36.1 52.2', K, 1)
      + `<path d="${H}" fill="none" stroke="#f2ecff" stroke-width="1.5"/>` + L('M15.4 25.4C15.8 19.6 19.4 15 24.6 13.2', '#fff', 1.6, .75) + `<path d="${H}" fill="none" ${O(1.7)} transform="translate(32 32) scale(1.045) translate(-32 -32)"/></g>`};
  }

  /* ---- Dreamweaver: aus dem schlafenden Mond quellen Albtraeume ---- */
  {
    const geist = (x, y, s, r, [a, b, e], m) => G(`translate(${x} ${y}) rotate(${r}) scale(${s})`, P('M-21 13.6C-15 14.4-11.6 11-9.6 5.6C-8.8 3-9-1-8.6-4.4C-8.6-7-8.8-9.2-9.8-11.6C-7.2-11-5.6-10-4.4-9Q0-10.8 4.4-9C5.6-10 7.2-11 9.8-11.6C8.8-9.2 8.6-7 8.6-4.4C9 1 9.2 4 10.6 8.4L6.6 7.4L5.6 11.6L1.6 9.6L-1.4 13.8L-4.4 11.8C-8.6 17-16 18-21 13.6Z', a, 1.5 / s)
      + F('M8.6-10.6C7.6-8.4 7.8-4 8 0C8.2 3.4 8.6 5.4 9.6 7.4L6 6.5L5 10.6L1.4 8.5L-1.6 12.6L-4.6 10.6C-8.4 15.4-14 16.4-18 14.2C-10 14.6-7 9.6-5 7.6C1 7.6 5 3 5.4-4C5.8-7.4 7-9.6 8.6-10.6Z', b) + F('M-6.6-5L-.8-2.2C-1 1.2-6.4 1.4-6.6-5ZM6.6-5L.8-2.2C1 1.2 6.4 1.4 6.6-5Z', e) + (m ? F('M-5.6 2.6Q0 5 5.6 2.6Q4.4 8 0 8T-5.6 2.6Z', e) + L('M-2.6 4V6.4M0 4.4V7.2M2.6 4V6.4', b, .9) : ''));
    const V = ['#b25cff', '#5a22ac', '#fff38a'], M = ['#f0509c', '#8a1c62', '#fff6b8'], D = ['#5c6cf4', '#2a2a96', '#ffe04a'], aug = (x, y, s) => G(`translate(${x} ${y}) scale(${s})`, F('M-6.6-5L-.8-2.2C-1 1.2-6.4 1.4-6.6-5ZM6.6-5L.8-2.2C1 1.2 6.4 1.4 6.6-5Z', '#ffb84a'));
    const MO = 'M31 11.4A20.8 20.8 0 1 0 42.6 48A24 24 0 0 1 31 11.4Z';
    CLS_HID_ART.dreamweaver = {bg:['#2c2c7c', '#0a0826'], s:`<defs>${LG('ah_dreamweaver_m', [[0, '#fff2a8'], [.5, '#ffcb3c'], [1, '#d87c18']], '0 0 1 1')}${RG('ah_dreamweaver_g', [[0, '#e48cff', .75], [1, '#7a30ff', 0]])}<clipPath id="ah_dreamweaver_k"><path d="${MO}"/></clipPath></defs>`
      + C(39, 33, 20, 'url(#ah_dreamweaver_g)') + [[14, 13.4, 1.4], [20.6, 10, .9]].map(([x, y, r]) => F(star(x, y, r * 1.6, r * .5, 4), '#fff')).join('')
      + P(MO, 'url(#ah_dreamweaver_m)', 1.9) + `<g clip-path="url(#ah_dreamweaver_k)"><path d="M8 36C13 45 25 46 29 35L46 46V56H8Z" fill="#b85a10" opacity=".55"/></g>` + `<path d="${MO}" fill="none" ${O(1.9)}/>`
      + L('M14.4 27.4Q18.2 31.6 22.6 28.4', K, 1.8) + L('M15.2 29.8L13.8 31.2M18.6 30.8L18.5 32.8M21.6 30L22.8 31.6', K, 1.2) + L('M19.4 37.6Q21.6 39.6 24.4 37.6', K, 1.6) + C(15.2, 35.4, 2, '#ff9a5a')
      + aug(54, 25, .2) + aug(44.4, 53, .24) + aug(53.4, 36.6, .2)
      + geist(36, 15.6, .46, -10, D) + geist(47.2, 18.4, .5, 6, M) + geist(50, 44, .5, 8, D) + geist(39, 49, .48, 2, M) + geist(39.6, 32, 1.04, 0, V, 1)};
  }

  /* ---- Tidecaller: der Anker faellt tief hinab, ganz unten wartet Ommathras Auge ---- */
  {
    const AK = 'M30.4 22H33.6V35.4C37.6 34.8 40 32.4 41 29.2L38.6 29.8L42.6 24.6L45.4 30.6L43.2 29.8C42 36 38 39.4 32 40.6C26 39.4 22 36 20.8 29.8L18.6 30.6L21.4 24.6L25.4 29.8L23 29.2C24 32.4 26.4 34.8 30.4 35.4Z';
    const horn = m => G(`translate(32 47) scale(${m} 1)`, P('M13-3C18-4 20.6-9 19-15.4C24.6-10 24-1.6 17.4 3Z', 'url(#ah_tidecaller_h)', 1.5));
    CLS_HID_ART.tidecaller = {bg:['#1c78a8', '#03101e'], s:`<defs>${LG('ah_tidecaller_w', [[0, '#a8f8f4'], [.16, '#3cc4dc'], [.4, '#1670a8'], [.68, '#0c2c62'], [1, '#070c26']])}${LG('ah_tidecaller_r', [[0, '#eaffff', .75], [1, '#8af0ff', 0]])}${RG('ah_tidecaller_i', [[0, '#fff0a0'], [.45, '#ffb42a'], [.8, '#e0600e'], [1, '#6a1208']])}${RG('ah_tidecaller_g', [[0, '#ff9a2a', .8], [1, '#ff6a10', 0]])}${LG('ah_tidecaller_h', [[0, B[0]], [1, B[2]]])}${LG('ah_tidecaller_s', [[0, '#ffffff'], [.5, '#c2d6e4'], [1, '#6c8aa4']], '0 0 1 1')}</defs>`
      + '<rect x="6" y="6" width="52" height="52" fill="url(#ah_tidecaller_w)"/>' + F('M26 6H31L22 40H10ZM34 6H38L48 42H38ZM16 6H21L10 30H5ZM43 6H49L60 30H53Z', 'url(#ah_tidecaller_r)', .7)
      + F('M6 30L12 34L11 40L17 44L15 58H6ZM58 30L52 34L53 40L47 44L49 58H58Z', '#081838')
      + C(32, 47, 22, 'url(#ah_tidecaller_g)')
      + G('rotate(6 32 6) translate(32 36.6) scale(.74) translate(-32 -40.4)', [-5.2, -1, 3.2, 7.4, 11.4, 15.4].map((y, i) => i % 2 == 0 ? L(`M32 ${y - 1.4}V${y + 1.4}`, K, 3.6) + L(`M32 ${y - 1.4}V${y + 1.4}`, '#dfeaf2', 1.5) : `<ellipse cx="32" cy="${y}" rx="1.8" ry="2.5" fill="none" stroke="${K}" stroke-width="3.2"/><ellipse cx="32" cy="${y}" rx="1.8" ry="2.5" fill="none" stroke="#b6cad8" stroke-width="1.4"/>`).join('')
        + `<circle cx="32" cy="19.8" r="2.7" fill="none" stroke="${K}" stroke-width="4.4"/><path d="${AK}" fill="${K}" ${O(3)}/><rect x="25" y="23.6" width="14" height="3" rx="1.5" fill="${K}" ${O(3)}/><circle cx="32" cy="19.8" r="2.7" fill="none" stroke="#dce9f2" stroke-width="1.9"/><path d="${AK}" fill="url(#ah_tidecaller_s)"/>` + F('M32.4 27V40.4C38 39 41.8 36 43 30L45 30.2L42.6 25.4C41.8 33 37.6 36.4 32.4 37Z', '#4c6a86', .7) + `<rect x="25" y="23.6" width="14" height="3" rx="1.5" fill="#e4b23c"/><rect x="25.6" y="25.3" width="12.8" height="1.2" rx=".6" fill="#9a6414"/>`)
      + [[24.6, 17, 1.2], [26.4, 12.4, .8], [39.4, 16.6, .9], [45.4, 21, 1.3], [17.6, 24, .9]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d8ffff" fill-opacity=".35" stroke="#d8ffff" stroke-width=".6"/>`).join('')
      + G('translate(0 -1.6)', horn(1) + horn(-1) + P('M12 47.4Q20 39.4 32 39.4T52 47.4L48 58H16Z', '#4a2a98', 1.7) + F('M14 50Q32 62 50 50L48 60H16Z', '#1c0c4c')
      + P('M15.4 48L23 43.8L32 42.6L41 43.8L48.6 48L41.4 52.4L32 54L22.6 52.4Z', '#5a1638', 1.5) + L('M18.6 48.2L23 47.4L24.6 48.8M45.4 48.2L41 47.4L39.4 48.8', '#ff4a5a', .9)
      + C(32, 48.2, 5.6, 'url(#ah_tidecaller_i)', 1.2) + P('M32 43.6Q34.2 48.2 32 52.8Q29.8 48.2 32 43.6Z', '#1a0410', .4)
      + P('M13 46.8L14.8 42.4L18.2 43.6L20.2 39.4L23.6 41.6L26.6 37.8L29 41L32 39.4L35 41L37.4 37.8L40.4 41.6L43.8 39.4L45.8 43.6L49.2 42.4L51 46.8Q42 43.4 32 44.4Q22 43.4 13 46.8Z', 'url(#ah_tidecaller_h)', 1.4))};
  }

  /* ---- Melody: aus dem Lied fliesst Energie zu den Haenden der anderen ---- */
  {
    const hand = (x, y, r, [h, hd], [a, ad]) => { const f = [['M-2.7-4.6L-4.5-9.3', 2.3], ['M-1-5.6L-1.7-11', 2.4], ['M1-5.6L1.5-11', 2.4], ['M2.8-4.6L4.6-9.2', 2.2], ['M-2.6-1.6L-6.6-4.4', 2.5], ['M0-3.2V-2.6', 7], ['M0 2V-1', 4.4]];
      return G(`translate(${x} ${y}) rotate(${r})`, FG(f, K, 2.7) + FG(f, h, 0) + L('M2.6-1.2Q.4 .6-2-.8', hd, 1) + P('M-4.2 1.4H4.2L6 16H-6Z', a, 1.5) + F('M1.6 2H3.7L5.4 15.4H1.8Z', ad) + P('M-4.7 .8H4.7V4H-4.7Z', '#ffe7a8', 1.3)); };
    const orb = (x, y, r, b) => C(x, y, r * 1.7, 'url(#ah_melody_g)') + C(x, y, r, 'url(#ah_melody_o)', 1.5) + (b ? G(`translate(${x} ${y}) scale(${r / 5})`, F('M.9-3.7L-2.5 .6H-.3L-1 3.7L2.5-.7H.3Z', '#fff')) : C(x - r * .3, y - r * .35, r * .26, '#fff'));
    CLS_HID_ART.melody = {bg:['#2f8a52', '#0a241e'], s:`<defs>${RG('ah_melody_o', [[0, '#d9f3ff'], [.38, '#47a8ff'], [1, '#1442a8']], 'cx=".35" cy=".3" r=".8"')}${RG('ah_melody_g', [[0, '#9ae0ff', .9], [1, '#47a8ff', 0]])}${LG('ah_melody_n', [[0, '#fbff9a'], [1, '#b4e01e']])}${LG('ah_melody_w', [[0, '#f0c8ff'], [1, '#8a8cf0']])}</defs>`
      + C(32, 21, 17, 'url(#ah_melody_g)')
      + G('translate(32 20) scale(.84) translate(-32 -19.6)', P('M30 20C24 9 12 8 11.6 15.6C11.4 21 17 23 21 22.6C17 25 19 30.6 24 29C28 27.8 30 24 30 20ZM34 20C40 9 52 8 52.4 15.6C52.6 21 47 23 43 22.6C47 25 45 30.6 40 29C36 27.8 34 24 34 20Z', 'url(#ah_melody_w)', 1.6) + L('M27 19Q20 13 15 14.6M26 22.6L22 26.4M37 19Q44 13 49 14.6M38 22.6L42 26.4', '#fff', .9, .7))
      + ['M27 25C20 22 15 24 15.6 30', 'M37 24C44 22 49 24 48.4 30', 'M32 14V34'].map(d => L(d, '#0c2c66', 4.6) + L(d, '#58c0ff', 2.4) + L(d, '#e0f8ff', .9)).join('')
      + G('translate(32 19) scale(.9) translate(-32 -18.4)', P('M25 11.6L40 8.2V23.4A4.2 3.4 -18 1 1 37 20.6V14.4L28 16.4V26.6A4.2 3.4 -18 1 1 25 23.8Z', 'url(#ah_melody_n)', 1.9) + F('M28 14.8L37 12.8V14.4L28 16.4Z', '#7ca80c') + F('M39 9.4V23.4A4.2 3.4 -18 0 1 33.6 26.6C37 26.6 37.8 24.6 37.8 22.4V9.6Z', '#86b410', .8))
      + hand(17.6, 47.4, -10, ['#f2b98c', '#b87048'], ['#e2503c', '#96262a']) + hand(46.4, 47.4, 10, ['#9a5e3a', '#5e3420'], ['#a264ec', '#5c2aa4']) + hand(32, 54.4, 0, ['#ffd3ae', '#cc8660'], ['#f0a52c', '#a8621a'])
      + orb(15.6, 31.4, 4.4, 1) + orb(48.4, 31.4, 4.4, 1) + orb(32, 37, 4.7, 1)};
  }

  /* ---- Diss Rapper: Jubel links, Buhrufe rechts, dazwischen knallt es ---- */
  {
    const kopf = (x, y, r, c, d) => P(`M${x - r * 1.9} 62Q${x - r * 1.9} ${y + r * 1.2} ${x} ${y + r * .9}Q${x + r * 1.9} ${y + r * 1.2} ${x + r * 1.9} 62Z`, d, 1.5) + C(x, y, r, c, 1.5);
    const jub = (x, y, r, s, c, d) => { const f = [['M-2.7-4.6L-4.5-9.3', 2.4], ['M-1-5.6L-1.7-11', 2.5], ['M1-5.6L1.5-11', 2.5], ['M2.8-4.6L4.6-9.2', 2.3], ['M2.6-1.6L6.4-4.6', 2.5], ['M0-3.2V-2.6', 7], ['M0 18V-1', 4.6]]; return G(`translate(${x} ${y}) rotate(${r}) scale(${s})`, FG(f, K, 2.8) + FG(f, c, 0) + L('M1.6 17V2', d, 1.4)); };
    CLS_HID_ART.dissrapper = {bg:['#8a4a1c', '#1c0e14'], s:`<defs>${LG('ah_dissrapper_l', [[0, '#ffd34a'], [1, '#b8560e']])}${LG('ah_dissrapper_r', [[0, '#7c38d8'], [1, '#240c54']])}${RG('ah_dissrapper_m', [[0, '#f4f7fb'], [.5, '#a4aebe'], [1, '#525c70']], 'cx=".34" cy=".3" r=".8"')}${LG('ah_dissrapper_h', [[0, '#5a5668'], [.35, '#3a3646'], [1, '#17131f']], '0 0 1 0')}</defs>`
      + F('M5 5H32V59H5Z', 'url(#ah_dissrapper_l)') + F('M32 5H59V59H32Z', 'url(#ah_dissrapper_r)') + F('M32 30L4 12V22ZM32 30L12 2H22ZM32 30L2 34V44Z', '#fff0a0', .5) + F('M32 30L60 12V22ZM32 30L52 2H42ZM32 30L62 34V44Z', '#a868ff', .45)
      + P(star(32, 27, 20, 11.6, 11, 4), '#e8301e', 1.8) + F(star(32, 27, 16, 9.6, 11, 4), '#ff8a1e') + F(star(32, 27, 12.4, 7.6, 11, 4), '#ffe65a')
      + jub(14, 34.6, -10, .98, '#ffc43c', '#c87a14') + jub(23, 42, 8, .78, '#ffd96a', '#d08a1c')
      + G('translate(0 -1.8)', P('M59 24H50V35.4H59Z', '#4a1c9a', 1.6) + P('M50.6 24.4H43.4Q40.4 24.6 40.2 27.4V32.6Q40.4 35 43 35.2L43.2 41.4Q43.6 44 46 43.8Q48.2 43.4 48 40.8L48.4 35.4H50.6Z', '#b46cff', 1.7) + F('M49.9 31V34.6H47.7L47.3 41Q47 43 45.9 43Q45.6 37 45.6 34.6Q48.6 34 49.9 31Z', '#6a2cc0') + L('M41.2 27.4H45.6M41 30H45.6M41.2 32.6H45.6', K, 1.1))
      + G('translate(0 2.4) rotate(5 32 32) translate(32 0) scale(.95) translate(-32 0)', P('M28.3 28H35.7L34.5 54Q32 55.6 29.5 54Z', 'url(#ah_dissrapper_h)', 1.8) + L('M30.2 32L30.8 50', '#8c88a0', .9, .7) + P('M26.8 25.6H37.2L36.2 30H27.8Z', '#f6b62e', 1.5) + F('M33.4 26.3H36.3L35.6 29.3H33Z', '#b46e10') + C(32, 18.4, 8.4, 'url(#ah_dissrapper_m)', 1.9)
        + L('M25.4 15.2Q32 18.6 38.6 15.2M24.5 19.8Q32 23.4 39.5 19.8M28.6 11.4Q27 18.4 29 25.4M35.4 11.4Q37 18.4 35 25.4', '#414a5e', 1) + P('M24.4 21.4Q32 25.8 39.6 21.4L39 24.2Q32 28.4 25 24.2Z', '#ff7a2e', 1.3))
      + kopf(21, 48.4, 4.3, '#ffd35c', '#d87a12') + kopf(43.4, 48.6, 4.3, '#a866f4', '#4c1ca0')
      + F('M18.6 49H23.4C23 52.2 19 52.2 18.6 49Z', K) + L('M18.9 47.2Q19.5 46.2 20.1 47.2M21.9 47.2Q22.5 46.2 23.1 47.2', K, .9)
      + F('M41.2 51.4C41.4 48.8 45 48.8 45.2 51.4Z', K) + L('M40.8 46.2L42.5 47.3M45.6 46.2L43.9 47.3', K, 1)};
  }

  /* ---- Pop Idol: das Laecheln bleibt makellos, alles andere zerspringt davor ---- */
  {
    const zopf = m => G(`translate(32 0) scale(${m} 1)`, P('M10 20C15 12.6 23 15 23.6 24C24.2 33 21.4 38 22.6 45C17.6 44.4 13 40 12.4 33C12 28.6 12.6 25.4 10 20Z', 'url(#ah_popidol_z)', 1.7) + F('M21.6 18C24 26 19.4 34 21.6 43.8C19 43.2 17.4 42 16.4 40.6C18 34 20.6 26 18.6 17Z', '#a81466', .6) + L('M13.6 20C17.4 24 15.4 31 16.6 36', '#ffb4dc', 1.1, .8) + P('M7.6 19.2L10.4 15.4L14 17.4L13 22L9 22.8Z', '#3ce0dc', 1.4));
    CLS_HID_ART.popidol = {bg:['#8c2a8e', '#1e0830'], s:`<defs>${LG('ah_popidol_z', [[0, '#ff82c2'], [1, '#ee2c8a']])}${LG('ah_popidol_s', [[0, '#fff6a0'], [.5, '#ffd438'], [1, '#f09418']], '0 0 .8 1')}${LG('ah_popidol_b', [[0, '#fff', .9], [1, '#ffd0f4', .25]])}</defs>`
      + F('M28 4H36L54 52H10Z', 'url(#ah_popidol_b)', .75) + F('M6 4L12 4L30 50H20ZM58 4L52 4L34 50H44Z', '#7af0ff', .22) + `<ellipse cx="32" cy="51" rx="22" ry="5" fill="#ffc0ec" opacity=".8"/><ellipse cx="32" cy="50" rx="13" ry="2.6" fill="#8a2a7a" opacity=".6"/>`
      + zopf(1) + zopf(-1)
      + G('translate(32 26) scale(.82) translate(-32 -27.6)', P('M32 10.6Q33.4 10.6 34.2 12.4L38 20.6L47 21.8Q50.6 22.6 48.2 25.4L41.8 31.8L43.4 40.8Q43.6 44.2 40.2 42.8L32 38.6L23.8 42.8Q20.4 44.2 20.6 40.8L22.2 31.8L15.8 25.4Q13.4 22.6 17 21.8L26 20.6L29.8 12.4Q30.6 10.6 32 10.6Z', 'url(#ah_popidol_s)', 2)
      + F('M33.6 12.2L37.4 20.2C40 27 38 34 32 38.2L40.2 42.2Q42.8 43.2 42.6 40.8L41 31.4L47.6 25Q49.4 22.8 47 22.5L37.5 21.2Z', '#d8720e', .45)
      + C(26.4, 26.4, 2.9, K) + C(37.6, 26.4, 2.9, K) + C(25.5, 25.3, 1, '#fff') + C(36.7, 25.3, 1, '#fff') + C(23, 30.2, 1.7, '#ff7aa0') + C(41, 30.2, 1.7, '#ff7aa0')
      + P('M26.8 29.8Q32 31.2 37.2 29.8Q36.6 36.2 32 36.2Q27.4 36.2 26.8 29.8Z', '#b81850', 1.3) + F('M27.9 30.6Q32 31.7 36.1 30.6L35.7 32.6Q32 33.5 28.3 32.6Z', '#fff'))
      + P(star(21.6, 37.6, 5.4, 2.4, 8, 10), '#ffe65a', 1.3) + F(star(21.6, 37.6, 3.1, 1.5, 8, 10), '#fff')
      + P('M9 60C9.4 53 11.4 49.6 14 47.4L26.4 52.4C24.6 54.4 24 57 24 62Z', '#8450e4', 1.7) + F('M23 60C23 56 23.8 54 25.2 52.4L20.4 50.6C18.4 53 17.8 56 18 60Z', '#3c1c80')
      + P('M12.4 50C10.6 46 11.2 41.6 14.2 37.6L15.6 40.6L18.4 40.2C16.4 43.4 16.6 46.8 18.6 50.4Z', B[0], 1.6) + F('M15.6 49.6C14.2 46.4 14.4 43.4 15.9 41.3L17 41.1C15.7 44 15.9 46.8 17.3 49.7Z', B[1])
      + P('M20 52.4C19.6 48 21.4 44.2 25.2 41.4L25.6 44.6L28.8 45C26.4 47.4 25.8 50 26.6 53.6Z', B[0], 1.6) + F('M23.4 52C23 49 24 46.8 25.8 45.3L27.1 45.5C25.2 47.6 24.6 49.8 25.1 52.5Z', B[1])
      + P('M12.4 33L15.4 31.6L15 35.2Z', B[0], 1.1)
      + P(star(42.4, 37.6, 5.4, 2.4, 8, 0), '#7af0ff', 1.3) + F(star(42.4, 37.6, 3.1, 1.5, 8, 0), '#fff')
      + P('M55 50.4L48.4 42.6L47.6 44.6L45.6 42.8L45.4 45.4L43 46L50.6 55Z', '#d0904e', 1.5) + F('M54.4 51L48.8 44.2L47 46.8L52 53Z', '#8a5428')
      + G('translate(49.6 34.6) rotate(50)', P('M0-6.2L4.4 2.4L1.3 1.6V5.4L0 4.2L-1.3 5.8V1.6L-4.4 2.4Z', '#dbe4f2', 1.5) + F('M0-4.8L3.3 1.4L0 .6Z', '#7c88a4'))
      + [[21.6, 14.6, 2.4], [43, 15.4, 1.9], [32, 48, 1.5]].map(([x, y, r]) => F(star(x, y, r, r * .28, 4), '#fff')).join('')};
  }
}
