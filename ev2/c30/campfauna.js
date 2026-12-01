/* ===================== Lagerfeuer-Tiere (1.12.) =====================
   Während man am Feuer auf die anderen wartet (c3CampWait / .cpx-wait), ziehen ab und zu Tiere im Hintergrund vorbei.
   Rein kosmetisch und lokal: Math.random ist hier erlaubt, S wird nur gelesen (phase, biome), rng() wird nie benutzt.
   Ebene liegt IN der Lagerfeuer-SVG zwischen hinterer Baumreihe und vorderen Tannen (Tiefe), kein Klang. */
const CFA_O = '#120d14';
const CFA_PAL = {
  deer:    {t:'#b07444', b:'#6a3c22', far:'#4a2c1a', lt:'#ead9bf'},
  wolf:    {t:'#8d93a3', b:'#4a4e5c', far:'#30333c', lt:'#c0c4cc'},
  fox:     {t:'#d87c3a', b:'#9c4a1e', far:'#5e2c14', lt:'#f2e7d6', sock:'#2a1a16'},
  fennec:  {t:'#e2bc7e', b:'#a8803e', far:'#6e5230', lt:'#f6eedc', sock:'#7a5a34'},
  goat:    {t:'#c2b9a8', b:'#77705f', far:'#5a554b', lt:'#f0ebe0', horn:'#7a6a50'},
  squirrel:{t:'#c06a32', b:'#7a3818', far:'#5a2a12', lt:'#efdcbc'},
  lizard:  {t:'#92b052', b:'#4e6a2a', far:'#3a4e20', lt:'#dcd49a'},
  crow:    {t:'#3c4460', b:'#151924', far:'#0e1119', lt:'#8ea4e4'},
  owl:     {t:'#94744c', b:'#4e3620', far:'#34230f', lt:'#d4c09a'},
  bat:     {t:'#5e4a5e', b:'#261c28', far:'#1a131c', lt:'#8a7090'},
  eagle:   {t:'#7e5636', b:'#3e2816', far:'#2a1a0e', lt:'#f4eee2', bk:'#e8b030'},
  vulture: {t:'#4e403a', b:'#221a18', far:'#161110', lt:'#d8ccbc', bk:'#c88c78'}
};
const cfaP = (d, f, x = '') => `<path d="${d}" fill="${f}" stroke="${CFA_O}" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const cfaGl = d => `<path class="cfa-hl" d="${d}" fill="none" stroke="#fff3dc" stroke-opacity=".4" stroke-width="1.1" stroke-linecap="round"/>`;
const cfaEye = (x, y, r = 1.1, c = '#0a0608') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle class="cfa-hl" cx="${x + r * .35}" cy="${y - r * .35}" r="${(r * .4).toFixed(2)}" fill="#fff" opacity=".8"/>`;
const cfaG = k => `url(#cfaG-${k})`;
/* Beine: Gruppe dreht um die Hüfte (hx,hy) – front = gerades Vorderbein, hock = Hinterbein mit Sprunggelenk */
function cfaLeg(i, hx, hy, len, w, kind, fill, hoof){
  const d = kind === 'hock'
    ? `M${-1.6 * w} 0C${-2.2 * w} ${len * .2} ${-1.8 * w} ${len * .45} ${-1.6 * w} ${len * .55}L${-.7 * w} ${len}L${.9 * w} ${len}L${.3 * w} ${len * .58}C${w} ${len * .45} ${1.8 * w} ${len * .2} ${1.4 * w} 0Z`
    : `M${-w} 0C${-w} ${len * .3} ${-.6 * w} ${len * .55} ${-.5 * w} ${len * .85}L${-.7 * w} ${len}L${.8 * w} ${len}L${.55 * w} ${len * .85}C${.8 * w} ${len * .55} ${1.1 * w} ${len * .3} ${1.1 * w} 0Z`;
  return `<g data-leg="${i}"><g transform="translate(${hx} ${hy})">${cfaP(d, fill)}${hoof ? `<path d="M${-.8 * w} ${len - 2.2}L${.95 * w} ${len - 2.2}L${.95 * w} ${len}L${-.8 * w} ${len}Z" fill="${hoof}"/>` : ''}</g></g>`;
}
/* Flügel: Gruppe wird um die Schulter (sx,sy) senkrecht gestaucht/gespiegelt (Flügelschlag in Seitenansicht) */
const cfaWing = (i, d, fill, extra = '') => `<g data-wing="${i}">${cfaP(d, fill)}${extra}</g>`;

const CFA = {
  deer: {kind:'walk', sc:.62, speed:62, cyc:1.05, amp:19, legOff:[.5, .75, 0, .25], hip:[[-17, -27], [13, -27], [-15, -27], [15, -27]], head:[14, -36], tail:[-24, -37],
    len:[380, 480], pauses:[1, 2], acts:['look', 'graze', 'look'],
    svg(p){ const stag = Math.random() < .55;
      return cfaLeg(0, -17, -27, 27, 2.1, 'hock', p.far, '#20140c') + cfaLeg(1, 13, -27, 27, 2, 'front', p.far, '#20140c')
        + cfaLeg(2, -15, -27, 27, 2.2, 'hock', cfaG('deer'), '#2a1a10') + cfaLeg(3, 15, -27, 27, 2.1, 'front', cfaG('deer'), '#2a1a10')
        + `<g data-tail>${cfaP('M-24 -38C-30 -39 -31 -33 -26.5 -32Z', p.lt)}</g>`
        + `<g data-head>` + cfaP('M10 -40C12 -50 17 -60 21 -64L29 -60C25 -52 23 -42 22 -31C18 -30 13 -33 10 -40Z', cfaG('deer'))
        + cfaP('M22 -66C17 -71 13 -70 12 -68C15 -65 18 -64 22 -64Z', p.b)
        + cfaP('M20 -66C23 -70 29 -69 35 -63C38 -61 38 -58 35 -57.5L28 -57C23 -57 19 -61 20 -66Z', cfaG('deer'))
        + `<path d="M33 -58.2L36.5 -58.6" stroke="${p.lt}" stroke-width="1.2" opacity=".7"/>` + `<circle cx="36.6" cy="-60" r="1.4" fill="${CFA_O}"/>` + cfaEye(28, -63.4)
        + (stag ? `<path d="M23 -68C22 -76 18 -80 13 -83M21 -75L15 -76.5M26 -68C28 -76 32 -80 37 -83M29 -75L34 -77" fill="none" stroke="${CFA_O}" stroke-width="3.4" stroke-linecap="round"/><path class="cfa-ant" d="M23 -68C22 -76 18 -80 13 -83M21 -75L15 -76.5M26 -68C28 -76 32 -80 37 -83M29 -75L34 -77" fill="none" stroke="#dcc79c" stroke-width="1.6" stroke-linecap="round"/>` : '')
        + `</g>` + cfaP('M-26 -30C-27 -42 -14 -46 2 -45C14 -44 22 -41 23 -33C24 -24 15 -21 3 -21C-10 -21 -25 -19 -26 -30Z', cfaG('deer'))
        + `<ellipse cx="-22.5" cy="-33" rx="3" ry="4.2" fill="${p.lt}" opacity=".75"/>` + cfaGl('M-20 -41.5C-8 -44.6 6 -44.2 15 -41.2'); } },
  goat: {kind:'walk', sc:.6, speed:52, cyc:1.0, amp:17, legOff:[.5, .75, 0, .25], hip:[[-17, -24], [13, -24], [-15, -24], [15, -24]], head:[15, -38], tail:[-24, -38],
    len:[320, 420], pauses:[1, 2], acts:['graze', 'look'],
    svg(p){ return cfaLeg(0, -17, -24, 24, 2.4, 'hock', p.far, '#2a2420') + cfaLeg(1, 13, -24, 24, 2.3, 'front', p.far, '#2a2420')
        + cfaLeg(2, -15, -24, 24, 2.5, 'hock', cfaG('goat'), '#3a3028') + cfaLeg(3, 15, -24, 24, 2.4, 'front', cfaG('goat'), '#3a3028')
        + `<g data-tail>${cfaP('M-24 -38L-29 -43L-25 -35Z', p.b)}</g>`
        + `<g data-head>` + cfaP('M11 -40C14 -47 18 -53 21 -56L28 -52C25 -46 23 -40 22 -31C18 -30 13 -33 11 -40Z', cfaG('goat'))
        + `<path d="M22 -59C21 -67 15 -70 11 -65" fill="none" stroke="${CFA_O}" stroke-width="4.4" stroke-linecap="round"/><path d="M22 -59C21 -67 15 -70 11 -65" fill="none" stroke="${p.horn}" stroke-width="2.6" stroke-linecap="round"/>`
        + cfaP('M21 -57L14 -55.5L20 -54Z', p.b)
        + cfaP('M19 -58C22 -62 28 -60 33 -54C35 -52 34 -49 31 -49L26 -50C22 -50 18 -54 19 -58Z', cfaG('goat'))
        + cfaP('M26 -49.6L27.5 -43.5L29.5 -49.4Z', p.b) + cfaEye(26, -56.4, 1) + `<circle cx="33" cy="-51.5" r="1" fill="${CFA_O}"/>`
        + `</g>` + cfaP('M-25 -30C-26 -43 -12 -46 2 -45C15 -45 22 -41 23 -32C24 -22 14 -19 2 -19C-12 -19 -25 -18 -25 -30Z', cfaG('goat'))
        + cfaGl('M-19 -41.5C-7 -44.8 7 -44.6 16 -41.5'); } },
  wolf: {kind:'walk', sc:.68, speed:96, cyc:.56, amp:25, legOff:[.5, 0, 0, .5], hip:[[-19, -25], [12, -25], [-16, -25], [15, -25]], head:[17, -33], tail:[-23, -34],
    len:[520, 640], pauses:[0, 1], acts:['sniff', 'look'], bob:1.4,
    svg(p){ return this._canine(p, 'wolf', false); },
    _canine(p, g, fox){
      const legF = fox ? cfaG(g + 'L') : cfaG(g), legFar = fox ? p.sock : p.far;
      return cfaLeg(0, -19, -25, 25, 1.9, 'hock', legFar, null) + cfaLeg(1, 12, -25, 25, 1.8, 'front', legFar, null)
        + cfaLeg(2, -16, -25, 25, 2, 'hock', legF, null) + cfaLeg(3, 15, -25, 25, 1.9, 'front', legF, null)
        + `<g data-tail>` + (fox
          ? cfaP('M-23 -35C-33 -37 -43 -30 -45 -21C-46 -15 -41 -13 -38 -17C-35 -23 -29 -29 -23 -30Z', cfaG(g)) + cfaP('M-45 -21C-46 -15 -41 -13 -38 -17C-40.5 -18.5 -43 -19.5 -45 -21Z', p.lt)
          : cfaP('M-23 -36C-31 -36 -37 -30 -39 -20C-40 -16 -37 -14 -35 -17C-33 -23 -29 -28 -23 -30Z', cfaG(g))) + `</g>`
        + cfaP('M-25 -29C-25 -39 -11 -41 3 -40C15 -40 21 -37 22 -30C23 -22 14 -19 2 -20C-12 -20 -25 -19 -25 -29Z', cfaG(g))
        + cfaP('M13 -36C19 -34 22 -29 20 -22C17 -21 14 -23 13 -27Z', p.lt, 'stroke-width="0"') + cfaGl('M-19 -37.5C-8 -40.4 6 -40.4 14 -38.4')
        + `<g data-head>` + cfaP(fox ? 'M19 -41L18.5 -51L25 -43Z' : 'M20 -42L20.5 -49L24 -43Z', p.far)
        + cfaP('M15 -36C18 -44 26 -45 30 -41L38 -37.5C40 -36.5 40 -33.5 38 -33L31 -32C27 -29 20 -29 16 -32Z', cfaG(g))
        + cfaP('M27 -33C31 -32.5 35 -33 38 -33.2C36 -31 31 -30.2 28 -31Z', p.lt, 'stroke-width="0"')
        + cfaP(fox ? 'M23 -43L25.5 -53L29 -42Z' : 'M23 -43L25.5 -50L28 -42Z', cfaG(g)) + (fox ? `<path d="M24.6 -44.5L25.6 -50" stroke="${p.sock}" stroke-width="1.2"/>` : '')
        + cfaEye(29.4, -38.6, .95, fox ? '#1a0e08' : '#2a1c08') + `<circle cx="38.6" cy="-35.3" r="1.25" fill="${CFA_O}"/><path d="M31 -32.4L35.5 -33" stroke="${CFA_O}" stroke-width=".9"/>`
        + `</g>`; } },
  fox: {kind:'walk', sc:.52, speed:104, cyc:.46, amp:27, legOff:[.5, 0, 0, .5], hip:[[-19, -25], [12, -25], [-16, -25], [15, -25]], head:[17, -33], tail:[-23, -34],
    len:[480, 600], pauses:[1, 1], acts:['sniff', 'look'], bob:1.2,
    svg(p, g){ return CFA.wolf._canine(p, g, true); } },
  squirrel: {kind:'hop', sc:.74, hopT:.36, hopLen:26, hopH:11, head:[7, -19], tail:[-5, -7],
    len:[300, 420], pauses:[2, 3],
    svg(p){ return `<g data-tail>` + cfaP('M-5 -5C-16 -3 -24 -14 -21 -26C-19 -34 -11 -38 -6 -33C-4 -31 -6 -28 -9 -28C-13 -27 -14 -20 -11 -15C-9 -11 -5 -10 -3 -9Z', cfaG('squirrel'))
        + `<path class="cfa-hl" d="M-17 -12C-21 -18 -20 -28 -14 -33" fill="none" stroke="${p.lt}" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/></g>`
        + cfaP('M-6 -1L4 -1L5.5 .6L-6 .6Z', p.b) + `<ellipse cx="-1" cy="-4.4" rx="6.6" ry="4.6" fill="${p.b}" stroke="${CFA_O}" stroke-width="1.5"/>`
        + cfaP('M-7 -6C-9 -15 -3 -21 4 -20C10 -19 12 -13 10 -6C8 -1 2 1 -3 0C-6 -1 -7 -3 -7 -6Z', cfaG('squirrel'))
        + cfaP('M6 -16C10 -13 10 -7 7 -3C5 -6 5 -12 6 -16Z', p.lt, 'stroke-width="0"') + cfaGl('M-4 -17C-1 -19.5 3 -19.8 6 -19')
        + cfaP('M7.5 -11L10.5 -6.5L12.5 -7L10.5 -10.5Z', p.b)
        + `<g data-head>` + cfaP('M8 -26L8.4 -31.5L11.2 -26.4Z', p.b)
        + cfaP('M5 -22C6 -28 13 -29 16 -25L19 -22.5C20 -21 19 -19.5 17 -19.3C14 -18.5 9 -17.6 6 -18.4C5 -19.2 4.6 -20.6 5 -22Z', cfaG('squirrel'))
        + cfaEye(12.6, -24, 1.15) + `<circle cx="19" cy="-21.6" r=".9" fill="${CFA_O}"/>` + `</g>`; } },
  lizard: {kind:'scurry', sc:.78, speed:150, cyc:.2, amp:34, legOff:[.5, 0, 0, .5], hip:[[-8, -2.5], [6, -3], [-7, -2], [7, -2.5]], head:[9, -3], tail:[-11, -2],
    len:[420, 560], pauses:[2, 3],
    svg(p){ const leg = (i, x, y, c) => `<g data-leg="${i}"><path d="M${x} ${y}L${x - 3} ${y + 4}L${x - .5} ${y + 6}" fill="none" stroke="${CFA_O}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x} ${y}L${x - 3} ${y + 4}L${x - .5} ${y + 6}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
      return leg(0, -8, -2.5, p.far) + leg(1, 6, -3, p.far)
        + `<g data-tail>` + cfaP('M-10 -3.4C-20 -3.4 -30 -1.6 -38 .6C-30 .9 -20 .4 -10 -.2Z', cfaG('lizard')) + `</g>`
        + cfaP('M-12 -2C-10 -6.4 6 -7.2 10 -5C12 -4 12 -1 10 0C4 1.2 -8 1.2 -12 -2Z', cfaG('lizard'))
        + `<circle cx="-5" cy="-4" r="1" fill="${p.lt}" opacity=".7"/><circle cx="0" cy="-4.8" r="1" fill="${p.lt}" opacity=".7"/><circle cx="5" cy="-4.6" r=".9" fill="${p.lt}" opacity=".7"/>`
        + `<g data-head>` + cfaP('M8.5 -5C12 -7.4 18 -6.4 20.5 -3.4C19.5 -1.8 16 -.8 12 -1C10 -1 8.6 -3 8.5 -5Z', cfaG('lizard')) + cfaEye(15, -4.4, .9) + `</g>`
        + leg(2, -7, -2, cfaG('lizard')) + leg(3, 7, -2.5, cfaG('lizard')); } },
  crow: {kind:'fly', sc:.82, speed:150, flap:[.3, 1.4, .9], wing:[1, -2], y:[275, 330],
    svg(p){ const w = 'M-5 -2C-3 -12 1 -22 -2 -32C-6 -31 -8 -29 -10 -27L-12 -28L-13 -24L-16 -23L-17 -15C-18 -9 -12 -3 -5 -2Z', fl = `<path d="M-5 -11L-12 -19M-6 -7L-15 -12" fill="none" stroke="${CFA_O}" stroke-width=".9" opacity=".7"/>`;
      return cfaWing(0, w, p.far, fl)
        + cfaP('M-12 -1L-23 -4C-25 -1 -25 2 -23 4L-12 2Z', p.b)
        + cfaP('M-13 0C-9 -5 3 -6 10 -4C14 -3 16 -2 18 0C16 2 12 3 8 3C0 5 -8 4 -13 0Z', cfaG('crow'))
        + cfaGl('M-8 -3.2C-2 -5 5 -5 11 -3.6') + cfaP('M17 -1.5L24 .3L17 1.8Z', '#4a4a54') + cfaEye(13, -1.8, .9, '#06070a')
        + cfaWing(1, w, cfaG('crow'), fl + `<path class="cfa-hl" d="M-6 -4C-4 -12 -2 -20 -3 -28" fill="none" stroke="${p.lt}" stroke-opacity=".45" stroke-width="1"/>`); } },
  owl: {kind:'fly', sc:.8, speed:120, flap:[.46, 1.1, 1.6], wing:[0, -2], y:[280, 330],
    svg(p){ const w = 'M-8 -2C-8 -14 -2 -26 2 -30C-4 -33 -14 -29 -20 -19C-22 -11 -16 -3 -8 -2Z', bars = `<path class="cfa-hl" d="M-4 -12L-14 -10M-2 -18L-15 -17M-1 -24L-11 -24" fill="none" stroke="${p.lt}" stroke-opacity=".45" stroke-width="1.1"/>`;
      return cfaWing(0, w, p.far) + cfaP('M-11 -1L-18 -2.5L-18 3L-11 2Z', p.b)
        + cfaP('M-12 0C-10 -7 2 -9 9 -7C14 -5 15 0 12 3C6 6 -6 5 -12 0Z', cfaG('owl'))
        + `<circle cx="11" cy="-4.5" r="6.6" fill="${cfaG('owl')}" stroke="${CFA_O}" stroke-width="1.5"/><ellipse cx="13.4" cy="-4" rx="3.8" ry="4.6" fill="${p.lt}" opacity=".85"/>`
        + cfaEye(14.6, -5, 1.3, '#1a0e04') + cfaP('M16.8 -3L18.6 -1.6L16.6 -1Z', '#c89a40')
        + cfaWing(1, w, cfaG('owl'), bars); } },
  bat: {kind:'fly', sc:.62, speed:175, flap:[.15, 99, 0], wing:[0, -1], y:[270, 335], jitter:1,
    svg(p){ const w = 'M-3 -1L-2 -10L-8 -19L-10 -12.5L-14.5 -15L-14 -7.5L-19 -6.5C-13 -3 -8 -1 -3 -1Z', ribs = `<path d="M-2 -10L-6 -4M-10 -12.5L-8 -3M-14 -7.5L-10 -2.5" fill="none" stroke="${CFA_O}" stroke-width=".7" opacity=".7"/>`;
      return cfaWing(0, w, p.far, ribs) + `<ellipse cx="0" cy="0" rx="6.4" ry="3.6" fill="${cfaG('bat')}" stroke="${CFA_O}" stroke-width="1.5"/>`
        + cfaP('M4 -2.5L5 -7.5L6.8 -4L8.4 -7.5L9 -2.6C10 -.6 8 2 5 1.4Z', cfaG('bat')) + `<circle class="cfa-hl" cx="7.6" cy="-2" r=".6" fill="#ffd8c0" opacity=".7"/>`
        + cfaWing(1, w, cfaG('bat'), ribs); } },
  eagle: {kind:'fly', sc:.86, speed:105, flap:[.85, 1.5, 4.5], glide:.32, wing:[-2, -2], y:[285, 315],
    svg(p, g){ const w = 'M-10 -2C-8 -14 -4 -26 -9 -40L-12 -41L-13.5 -37L-17 -38L-18 -33L-21 -33C-24 -24 -22 -10 -10 -2Z', fl = `<path d="M-9 -12L-18 -18M-9 -20L-19 -26" fill="none" stroke="${CFA_O}" stroke-width=".9" opacity=".6"/>`;
      const vul = g === 'vulture';
      return cfaWing(0, w, p.far, fl) + cfaP('M-15 -1L-26 -3L-27 3L-15 2Z', vul ? p.b : p.lt)
        + cfaP('M-16 0C-10 -5 6 -6 12 -4C16 -3 18 -2 19 0C16 2 10 3 6 3C-4 4 -12 3 -16 0Z', cfaG(g)) + cfaGl('M-10 -3.4C-2 -5.4 6 -5.2 12 -3.8')
        + (vul ? cfaP('M9 -4.6C12 -6.4 14 -3 12 1C10 2 8 1 7.6 -1Z', p.lt) + cfaP('M12 -3.4C15 -5 19 -3.6 20.5 -1.4C19 .6 15 1.4 12.6 .8Z', p.bk)
               : cfaP('M11 -4.2C15 -5.6 19.5 -3.6 21 -1.2C19 1 15 2 11.5 1.6Z', p.lt))
        + cfaP('M20 -2.2L25 -.4L22.6 1.6L20.2 1Z', vul ? '#e8d8b0' : p.bk) + cfaEye(17, -2.4, .8, '#120a04')
        + cfaWing(1, w, cfaG(g), fl); } }
};
CFA.vulture = Object.assign({}, CFA.eagle, {speed:95, y:[285, 315], flap:[.95, 1.2, 6]});
/* Welche Tiere je Gebiet (Hintergrund bleibt der Nachtwald, die Bewohner wechseln) */
const CFA_SETS = {forest:['deer', 'squirrel', 'fox', 'owl', 'crow', 'wolf'], night:['bat', 'owl', 'wolf', 'crow', 'deer'],
  mountain:['goat', 'eagle', 'wolf', 'crow'], desert:['fox', 'lizard', 'vulture', 'crow']};
const CFA_DEF = ['deer', 'wolf', 'crow', 'squirrel', 'fox', 'owl'];
const cfaRnd = (a, b) => a + Math.random() * (b - a);
const cfaPalKey = k => (k === 'fox' && typeof S !== 'undefined' && S.biome === 'desert') ? 'fennec' : k;

const CFA_ST = {on:false, layer:null, cur:null, last:null, next:0, raf:0};
function cfaDefs(){
  let g = '';
  for(const k of Object.keys(CFA_PAL)){ const p = CFA_PAL[k];
    g += `<linearGradient id="cfaG-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.t}"/><stop offset="1" stop-color="${p.b}"/></linearGradient>`;
    if(p.sock) g += `<linearGradient id="cfaG-${k}L" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.b}"/><stop offset=".45" stop-color="${p.b}"/><stop offset=".62" stop-color="${p.sock}"/><stop offset="1" stop-color="${p.sock}"/></linearGradient>`; }
  return `<defs>${g}
    <filter id="cfaNight" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="saturate" values=".86"/><feComponentTransfer><feFuncR type="linear" slope=".92"/><feFuncG type="linear" slope=".88"/><feFuncB type="linear" slope=".9"/></feComponentTransfer><feGaussianBlur stdDeviation=".3"/></filter>
    <filter id="cfaRim" x="-20%" y="-30%" width="140%" height="160%"><feFlood flood-color="#9a94d0" flood-opacity=".55"/><feComposite in2="SourceAlpha" operator="in" result="c"/><feOffset dx=".6" dy="-1.1" result="o"/><feComposite in="o" in2="SourceAlpha" operator="out" result="rim"/><feGaussianBlur in="SourceGraphic" stdDeviation=".5" result="bl"/><feMerge><feMergeNode in="bl"/><feMergeNode in="rim"/></feMerge></filter>
  </defs>`;
}
/* Ebene in die Lagerfeuer-SVG einhängen: vor die vorderen Tannen, hinter Gras und Vignette */
function cfaLayer(){
  const svg = roomScreen.querySelector('.shx-bg[data-k="camp"] svg'); if(!svg) return null;
  let L = svg.querySelector('g.cfa-layer'); if(L) return L;
  const anchor = svg.querySelector('.cpx-gl'); if(!anchor) return null;
  L = document.createElementNS('http://www.w3.org/2000/svg', 'g'); L.setAttribute('class', 'cfa-layer'); L.innerHTML = cfaDefs();
  anchor.after(L); return L;
}
function cfaKill(){ if(CFA_ST.cur && CFA_ST.cur.el) CFA_ST.cur.el.remove(); CFA_ST.cur = null; if(CFA_ST.raf) cancelAnimationFrame(CFA_ST.raf); CFA_ST.raf = 0; }
function cfaStop(){ cfaKill(); CFA_ST.on = false; CFA_ST.layer = null; }

/* Bereiche (in SVG-Koordinaten), wo Helden/Feuer stehen – dort bleibt kein Tier stehen */
function cfaBlocked(L){
  try { const M = L.ownerSVGElement.getScreenCTM().inverse(), pt = L.ownerSVGElement.createSVGPoint(), out = [];
    roomScreen.querySelectorAll('.cpx-scene .cpx-fig, .cpx-scene .cpx-fire').forEach(el => { const r = el.getBoundingClientRect();
      pt.x = r.left; pt.y = r.top; const a = pt.matrixTransform(M); pt.x = r.right; const b = pt.matrixTransform(M); out.push([a.x - 30, b.x + 30]); });
    return out; } catch(e){ return []; }
}
function cfaSpawn(kind, shadow, o){
  o = o || {};
  const L = cfaLayer(); if(!L) return false;
  cfaKill();
  const A = CFA[kind], pk = kind === 'vulture' ? 'vulture' : cfaPalKey(kind), p = CFA_PAL[pk];
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'cfa-a' + (shadow ? ' cfa-sh' : ''));
  g.setAttribute('filter', shadow ? 'url(#cfaRim)' : 'url(#cfaNight)');
  const ground = A.kind !== 'fly';
  g.innerHTML = (ground && !shadow ? `<ellipse class="cfa-gs" cx="0" cy="0" rx="${kind === 'squirrel' ? 9 : kind === 'lizard' ? 16 : 26}" ry="2.6" fill="#000" opacity=".32"/>` : '')
    + `<g class="cfa-bd">${A.svg.call(A, p, pk)}</g>`;
  L.appendChild(g);
  const q = s => g.querySelector(s), dir = o.dir || (Math.random() < .5 ? 1 : -1);
  const a = {kind, A, el:g, bd:q('.cfa-bd'), gs:q('.cfa-gs'), head:q('[data-head]'), tail:q('[data-tail]'),
    legs:[...g.querySelectorAll('[data-leg]')], wings:[...g.querySelectorAll('[data-wing]')], shadow, dir, t:0, ph:0, v:0, headA:0, x:0, y:0, act:null, actT:0};
  a.sc = A.sc * (shadow && ground ? .8 : 1) * cfaRnd(.94, 1.06);
  if(ground){
    a.y = shadow ? cfaRnd(519, 523) : cfaRnd(528, 533);
    const len = cfaRnd(A.len[0], A.len[1]), x0 = o.x != null ? (dir > 0 ? o.x : o.x - len) : cfaRnd(200, 1080 - len);
    a.x = dir > 0 ? x0 : x0 + len;
    // Zeitplan: Gehen / Pausen abwechselnd, Dauer aus Strecke
    const np = Math.round(cfaRnd(A.pauses[0], A.pauses[1] + .99) - .49), segs = [];
    const spd = A.kind === 'hop' ? A.hopLen / A.hopT * .62 : A.speed, mv = len / spd;
    const blk = shadow ? [] : cfaBlocked(L), xAt = c => a.x + dir * len * c;
    const cuts = Array.from({length:np}, () => { let c = cfaRnd(.25, .8);
      for(let i = 0; i < 16 && blk.some(b => xAt(c) > b[0] && xAt(c) < b[1]); i++) c = cfaRnd(.2, .85); return c; }).sort();
    let prev = 0;
    for(const c of cuts){ segs.push({mv:true, d:(c - prev) * mv}); segs.push({mv:false, d:A.kind === 'hop' ? cfaRnd(.9, 1.6) : A.kind === 'scurry' ? cfaRnd(.5, 1.1) : cfaRnd(1.6, 2.6), act:A.acts ? A.acts[Math.floor(Math.random() * A.acts.length)] : 'sit'}); prev = c; }
    segs.push({mv:true, d:(1 - prev) * mv + 1.2});
    a.segs = segs; a.T = segs.reduce((s, x) => s + x.d, 0);
  } else {
    a.speed = A.speed * cfaRnd(.92, 1.08);
    if(shadow){ a.dir = -1; a.x = 1340; } else a.x = o.x != null ? o.x : dir > 0 ? -60 : 1340;
    a.y0 = o.y != null ? o.y : cfaRnd(A.y[0], A.y[1]); a.T = 1420 / a.speed; a.fp = Math.random();
    a.flapUntil = A.flap[1]; a.glideUntil = 0; a.wk = .3;
  }
  CFA_ST.cur = a; CFA_ST.last = kind;
  let t0 = performance.now();
  const step = now => { const dt = Math.min(.1, (now - t0) / 1000); t0 = now;
    if(CFA_ST.cur !== a || !a.el.isConnected){ return; }
    a.t += dt;
    try { (ground ? cfaGround : cfaFly)(a, dt); } catch(e){ console.error(e); cfaKill(); return; }
    if(a.t >= a.T){ cfaKill(); return; }
    CFA_ST.raf = requestAnimationFrame(step); };
  CFA_ST.raf = requestAnimationFrame(step);
  return true;
}
const cfaSm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
function cfaGround(a, dt){
  const A = a.A; let acc = 0, seg = a.segs[a.segs.length - 1], segT = 0;
  for(const s of a.segs){ if(a.t < acc + s.d){ seg = s; segT = a.t - acc; break; } acc += s.d; }
  if(seg.act !== a.act){ a.act = seg.act; a.actT = 0; } a.actT += dt;
  const enter = cfaSm(a.t / .9), exit = cfaSm((a.t - (a.T - 1.3)) / 1.3);
  let yo = 0, rot = 0, sx = 1, sy = 1;
  if(A.kind === 'hop'){
    // Eichhörnchen: Sprünge, landet erst fertig, bevor es sich aufsetzt
    const flying = a.ph % 1 < .7;
    if(seg.mv || (a.ph % 1) > .02) a.ph += dt / A.hopT;
    if(!seg.mv && (a.ph % 1) < .06 && (a.ph % 1) > 0){ a.ph = Math.floor(a.ph); }
    const u = a.ph % 1;
    if(u < .7 && (seg.mv || a.ph % 1 > .02)){ const w = u / .7; yo = -Math.sin(Math.PI * w) * A.hopH; rot = -14 * Math.cos(Math.PI * w); a.x += a.dir * A.hopLen / (A.hopT * .7) * dt; }
    else if(u >= .7){ const w = (u - .7) / .3; sy = 1 - .1 * Math.sin(Math.PI * w); sx = 1 + .05 * Math.sin(Math.PI * w); }
    if(!seg.mv){ rot = -10 * cfaSm(a.actT / .25); }
    const flick = !seg.mv ? Math.pow(Math.max(0, Math.sin(a.actT * 7)), 4) * -22 : 0;
    a.tail && a.tail.setAttribute('transform', `rotate(${(rot * -.8 + flick + 6 * Math.sin(a.t * 3)).toFixed(1)} ${A.tail[0]} ${A.tail[1]})`);
    const hd = !seg.mv ? -6 + 8 * Math.sin(a.actT * 2.4) * cfaSm(a.actT / .6) : 0; a.headA += (hd - a.headA) * Math.min(1, dt * 8);
    a.head && a.head.setAttribute('transform', `rotate(${a.headA.toFixed(1)} ${A.head[0]} ${A.head[1]})`);
    void flying;
  } else {
    const tv = seg.mv ? A.speed : 0;
    a.v += (tv - a.v) * Math.min(1, dt * (seg.mv ? 3.2 : 4.5));
    const mf = a.v / A.speed;
    a.x += a.dir * a.v * dt; a.ph += dt / A.cyc * mf;
    a.legs.forEach((l, i) => { const h = A.hip[i], off = A.legOff[i];
      l.setAttribute('transform', `rotate(${(A.amp * Math.sin(2 * Math.PI * (a.ph + off)) * Math.max(mf, .0)).toFixed(1)} ${h[0]} ${h[1]})`); });
    yo = -Math.abs(Math.sin(2 * Math.PI * a.ph)) * (A.bob || .9) * mf;
    if(A.kind === 'scurry') rot = 0, sx = 1 + .02 * Math.sin(2 * Math.PI * a.ph * 2) * mf;
    // Kopf: beim Gehen leichtes Nicken, in Pausen umsehen / grasen / schnüffeln
    let hd = 2 * Math.sin(4 * Math.PI * a.ph) * mf;
    if(!seg.mv){ const k = cfaSm(a.actT / .5), T = a.actT;
      if(a.act === 'graze') hd = (A.kind === 'walk' && a.kind === 'goat' ? 42 : 52) * cfaSm((T - .3) / .7) + 3 * Math.sin(T * 9) * cfaSm((T - 1) / .3) * (1 - cfaSm((seg.d - segT - .9) / -.01 || 0));
      else if(a.act === 'sniff') hd = 22 * k + 3 * Math.sin(T * 14) * k;
      else if(a.act === 'sit') hd = 0, yo = -1.2 * Math.sin(T * 9) * k;             // Eidechse: kleine Liegestütze
      else hd = -12 * k + 8 * Math.sin(T * 1.9) * k;
      if(segT > seg.d - .55) hd *= cfaSm((seg.d - segT) / .55); }
    a.headA += (hd - a.headA) * Math.min(1, dt * 6);
    a.head && a.head.setAttribute('transform', `rotate(${a.headA.toFixed(1)} ${A.head[0]} ${A.head[1]})`);
    const flick = (!seg.mv && a.kind === 'deer') ? Math.pow(Math.max(0, Math.sin(a.actT * 5.5)), 6) * -28 : 0;
    const tw = A.kind === 'scurry' ? 9 * Math.sin(2 * Math.PI * a.ph) * mf : a.kind === 'wolf' || a.kind === 'fox' ? 5 * Math.sin(2 * Math.PI * a.ph) * mf + 2 * Math.sin(a.t * 2) : 0;
    a.tail && a.tail.setAttribute('transform', `rotate(${(flick + tw).toFixed(1)} ${A.tail[0]} ${A.tail[1]})`);
  }
  const sc = a.sc * (1 - .1 * (1 - enter) - .2 * exit), y = a.y - 7 * (1 - enter) - 14 * exit;
  a.el.setAttribute('transform', `translate(${a.x.toFixed(1)} ${y.toFixed(1)}) scale(${(a.dir * sc).toFixed(3)} ${sc.toFixed(3)})`);
  a.el.setAttribute('opacity', ((a.shadow ? .92 : 1) * enter * (1 - exit)).toFixed(3));
  a.bd.setAttribute('transform', `translate(0 ${yo.toFixed(2)}) rotate(${rot.toFixed(1)} 0 -8) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`);
  if(a.gs) a.gs.setAttribute('opacity', (.32 * (1 + yo / 30)).toFixed(2));
}
function cfaFly(a, dt){
  const A = a.A;
  a.x += a.dir * a.speed * dt;
  let y;
  if(a.shadow){ const x = a.x; y = 335 - 165 * cfaSm((x - 450) / 850); }
  else y = a.y0 + 9 * Math.sin(a.t * 1.25 + a.fp * 6) + (A.jitter ? 10 * Math.sin(a.t * 3.3) + 5 * Math.sin(a.t * 8.1 + 1) : 0);
  // Schlagen und Gleiten abwechselnd
  const [cyc, fl, gl] = A.flap;
  if(a.t > a.flapUntil && gl){ a.glideUntil = a.t + gl * cfaRnd(.7, 1.3); a.flapUntil = a.glideUntil + fl * cfaRnd(.7, 1.3); }
  const gliding = a.t < a.glideUntil;
  if(!gliding) a.ph += dt / (cyc * (A.jitter ? cfaRnd(.85, 1.15) : 1));
  const glide = A.glide != null ? A.glide : .3;
  const target = gliding ? glide + .06 * Math.sin(a.t * 2) : .15 + .95 * Math.cos(2 * Math.PI * a.ph);
  a.wk += (target - a.wk) * Math.min(1, dt * (gliding ? 5 : 30));
  if(!gliding) a.wk = target;
  const [sx, sy] = A.wing;
  a.wings.forEach((w, i) => { const k = i ? a.wk : a.wk * .92 - .04;
    w.setAttribute('transform', `translate(${sx} ${sy}) scale(1 ${k.toFixed(3)}) translate(${-sx} ${-sy})`); });
  const bob = gliding ? 0 : 1.6 * Math.sin(2 * Math.PI * a.ph + 1.2);
  const vy = (y - (a.py == null ? y : a.py)) / Math.max(dt, .001); a.py = y;
  const pitch = Math.max(-12, Math.min(12, vy * .12));
  const fade = cfaSm(a.t / .4) * (1 - cfaSm((a.t - (a.T - .4)) / .4));
  a.el.setAttribute('transform', `translate(${a.x.toFixed(1)} ${(y + bob).toFixed(1)}) scale(${(a.dir * a.sc).toFixed(3)} ${a.sc.toFixed(3)}) rotate(${(pitch * a.dir).toFixed(1)})`);
  a.el.setAttribute('opacity', ((a.shadow ? .95 : 1) * fade).toFixed(3));
}
/* Steuerung: nur im Warte-Zustand am Feuer, sonst aufräumen */
function cfaActive(){
  return typeof roomScreen !== 'undefined' && !!roomScreen && roomScreen.classList.contains('cpx-wait') && roomScreen.classList.contains('show')
    && typeof S !== 'undefined' && S.phase === 'post';
}
function cfaPick(){
  let set = (typeof S !== 'undefined' && CFA_SETS[S.biome]) || CFA_DEF;
  const c = set.filter(k => k !== CFA_ST.last);
  return c[Math.floor(Math.random() * c.length)] || set[0];
}
setInterval(() => { try {
  if(!cfaActive()){ if(CFA_ST.on || CFA_ST.cur) cfaStop(); return; }
  const now = performance.now();
  if(!CFA_ST.on){ CFA_ST.on = true; CFA_ST.next = now + cfaRnd(6000, 12000); }
  const L = cfaLayer(); if(L !== CFA_ST.layer){ if(CFA_ST.cur) cfaKill(); CFA_ST.layer = L; }
  if(!L || CFA_ST.cur || now < CFA_ST.next || document.hidden) return;
  const k = cfaPick();
  if(cfaSpawn(k, Math.random() < .3)) CFA_ST.next = now + cfaRnd(15000, 25000);
} catch(e){} }, 400);
/* Nur für Aufnahmen/Tests: campFaunaTest('deer', true) */
window.campFaunaTest = (kind, shadow, o) => {
  if(!kind) return Object.keys(CFA);
  if(!CFA[kind] || !cfaActive()) return false;
  CFA_ST.on = true; CFA_ST.next = performance.now() + 60000; CFA_ST.layer = cfaLayer();
  return cfaSpawn(kind, !!shadow, o);
};
