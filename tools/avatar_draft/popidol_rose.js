/* === ENTWURF (05.12.): gemeinsame Teile der Varianten I2, L-O (Farbwelt nach Nutzer-Vorlage 2: lange pinke Haare mit kleinen hohen Zöpfen,
   schwarzes Crop-Shirt mit türkiser Grafik, senfgelber Minirock mit Silberkette, schwarze fingerlose Handschuhe, Choker, Türkis-/Holo-Akzente).
   Nur Farben/Vibe übernommen, keine Kopie der Figur. Spielstil-Motive (Pop Idol): Star Power = leuchtender Stern, Spotlight = Strahler/Lichtring/Kegel,
   Cheer = Noten/Applaus-Herzen, Mikro als Werkzeug = Schallwellen. Braucht popidol_base.js + popidol_ribi.js. === */
const ROSE_OPT = {skin:['#ffe4d2', '#f4c0a4'], skinFlat:'#fad2bc', skinDark:'#d89a80', iris:['#ffe0b0', '#b8743a', '#4a2410'],
  hr:['#ff7aa8', '#d0306a'], hrB:['#f05a90', '#9a1e4c'], sheen:'#ffc4dc', streak:'#3ee0d0', top:['#34324a', '#1e1c2a', '#14121c'],
  pl:[['#ffe066', '#e8b020'], ['#34324a', '#16141e'], ['#ffd84a', '#d89c18'], ['#5ef0e0', '#1aa4a8']], boot:['#3e3c56', '#16141e'], sole:'#0e0c14', strap:'#3ee0d0', belt:'#c4ccdc', mic:'#3ee0d0'};
const ROSE = (pre) => {
  const R = RIBI(pre, ROSE_OPT), B = R.B, {P, limb, star, gl, u, f1, OL, TQ, PK, GD} = B, BK = '#1e1c2a', BK2 = '#34324a', SKN = '#fad2bc';
  const defs = R.defs + B.lg(pre + 'Ye', '#ffe066', '#e0a420') + B.lg(pre + 'Bk', '#3a3852', '#14121c')
    + `<radialGradient id="${pre}Glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6b0" stop-opacity=".9"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></radialGradient>`
    + `<linearGradient id="${pre}Beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity="0"/><stop offset=".3" stop-color="#fff6d8" stop-opacity=".16"/><stop offset="1" stop-color="#fff6d8" stop-opacity=".03"/></linearGradient>`
    + `<linearGradient id="${pre}Beam2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6b0" stop-opacity=".5"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></linearGradient>`;
  /* kleine hohe Zöpfe oben (Kopf-Koordinaten) */
  const tufts = [false, true].map(m => { const X = x => f1(m ? 124 - x : x);
    return P(`M${X(53)} 31 Q${X(45)} 19 ${X(36)} 22 Q${X(30)} 26 ${X(31)} 36 Q${X(34)} 31 ${X(38.4)} 30.4 Q${X(36)} 34 ${X(37)} 39 Q${X(42)} 32 ${X(49.4)} 35Z`, u('Hr'), 1.6)
      + `<path d="M${X(51)} 27.6 L${X(54.4)} 31.6" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/><path d="M${X(51)} 27.6 L${X(54.4)} 31.6" stroke="${TQ}" stroke-width="1.8" stroke-linecap="round"/>`; }).join('');
  /* Handschuh (fingerlos): schwarze Hand, Hautfarbene Fingerspitzen */
  const glove = (x, y, r = 3.2, a = 0) => `<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 1.06)}" fill="${BK}" stroke="${OL}" stroke-width="1.2"/><path d="M${f1(x - r * .7)} ${f1(y - r * .55)} Q${x} ${f1(y - r * 1.25)} ${f1(x + r * .7)} ${f1(y - r * .55)}" stroke="${SKN}" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="${f1(x + r * .3)}" cy="${f1(y + r * .2)}" r=".6" fill="#9aa6bc"/></g>`;
  /* Choker mit leuchtendem Stern-Anhänger (Star Power) */
  const choker = `<path d="M58.4 71.4 Q62 73 65.6 71.4" stroke="${OL}" stroke-width="3.2" fill="none"/><path d="M58.4 71.4 Q62 73 65.6 71.4" stroke="${BK2}" stroke-width="1.8" fill="none"/>
    <circle cx="62" cy="75" r="4" fill="url(#${pre}Glow)"/>${star(62, 75, .5, GD, .7)}`;
  /* schwarzes Crop-Shirt mit türkiser Stern-Grafik */
  const tee = `<g class="pi-tor">${P('M51.6 76 Q62 72.6 72.4 76 L71.4 88 Q70.4 93 71.4 98 H52.6 Q53.6 93 52.6 88Z', u('Sk'), 1.7)}<path d="M61.4 93.4 Q62 94.2 62.6 93.4" stroke="${B.SKD}" stroke-width=".8" fill="none"/>
    ${P('M51.2 77 Q62 73.2 72.8 77 L72.2 89.2 Q62 91.4 51.8 89.2Z', BK, 1.7)}<path d="M57.6 75 Q62 78.2 66.4 75" stroke="${TQ}" stroke-width="1" fill="none"/>
    <path d="M54.6 86.4 Q58 84.4 62 86.4 Q66 88.4 69.4 86.4" stroke="${TQ}" stroke-width="1.2" fill="none"/>${star(62, 82.2, .85, `url(#${pre}Holo)`, .9)}${gl('M53.6 79.6 Q55 78.6 57 78.4', .25, .9)}</g>`;
  const sleeve = m => { const X = x => f1(m ? 124 - x : x); return P(`M${X(45.4)} 82.4 Q${X(44.4)} 75.8 ${X(50.4)} 75 Q${X(55)} 75.2 ${X(55.2)} 79.4 Q${X(50.6)} 83.6 ${X(45.4)} 82.4Z`, BK, 1.5) + `<path d="M${X(46)} 81.6 Q${X(50.4)} 83.2 ${X(54.4)} 80.2" stroke="${TQ}" stroke-width="1" fill="none"/>`; };
  /* senfgelber Minirock mit Silberkette */
  const chainLinks = (() => { let o = ''; for(let i = 0; i <= 10; i++){ const t = i / 10, x = (1 - t) * (1 - t) * 50.4 + 2 * (1 - t) * t * 60 + t * t * 73.4, y = (1 - t) * (1 - t) * 101.4 + 2 * (1 - t) * t * 113 + t * t * 102;
      o += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.2" ry=".8" transform="rotate(${i % 2 ? 30 : -30} ${f1(x)} ${f1(y)})" fill="none" stroke="${OL}" stroke-width="1.3"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="1.2" ry=".8" transform="rotate(${i % 2 ? 30 : -30} ${f1(x)} ${f1(y)})" fill="none" stroke="#dfe6f4" stroke-width=".6"/>`; } return o; })();
  const skirt = `<g class="pi-skirtW"><g class="pi-skirt">${P('M52.2 97.4 L71.8 97.4 L76 114.6 Q62 117.4 48 114.6Z', u('Ye'), 1.8)}
    ${P('M52.2 97 Q62 98.8 71.8 97 L72.2 100.6 Q62 102.4 51.8 100.6Z', '#f0c030', 1.4)}<path d="M57.4 101.6 L55.4 115.4 M66.6 101.6 L68.6 115.4 M56 104 Q58.6 105.6 60.4 103.6" stroke="#a87410" stroke-width=".9" fill="none" opacity=".7"/>
    ${gl('M54.6 103 L51.6 112', .3, 1)}${chainLinks}</g></g>`;
  /* Spielstil-Motive */
  const note = (x, y, s = 1, col = TQ) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-7 L4.6 -8.4 V-1.4" stroke="${OL}" stroke-width="2.4" fill="none" stroke-linejoin="round"/><path d="M0 0 V-7 L4.6 -8.4 V-1.4" stroke="${col}" stroke-width="1" fill="none" stroke-linejoin="round"/>
    <ellipse cx="-1.4" cy=".4" rx="1.8" ry="1.3" fill="${col}" stroke="${OL}" stroke-width=".9"/><ellipse cx="3.2" cy="-1" rx="1.8" ry="1.3" fill="${col}" stroke="${OL}" stroke-width=".9"/></g>`;
  const heart = (x, y, s = 1, col = PK) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 2.6 Q-3.6 0 -3.2 -1.6 Q-2.6 -3.4 0 -1.8 Q2.6 -3.4 3.2 -1.6 Q3.6 0 0 2.6Z" fill="${col}" stroke="${OL}" stroke-width="${f1(1 / s)}" stroke-linejoin="round"/>`;
  const waves = (x, y, a = 0, col = TQ) => `<g class="pi-waves" transform="rotate(${a} ${x} ${y})" fill="none" stroke-linecap="round"><path d="M${x + 3} ${y - 3} Q${x + 5} ${y} ${x + 3} ${y + 3}" stroke="${col}" stroke-width="1.2" opacity=".75"/><path d="M${x + 5.6} ${y - 4.6} Q${x + 8.4} ${y} ${x + 5.6} ${y + 4.6}" stroke="${col}" stroke-width="1.1" opacity=".5"/></g>`;
  const glowStar = (x, y, s = 1) => `<circle cx="${x}" cy="${y}" r="${f1(6 * s)}" fill="url(#${pre}Glow)"/>${star(x, y, s, GD, 1)}`;
  const sparks = pts => pts.map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -2.4 L.6 -.6 L2.4 0 L.6 .6 L0 2.4 L-.6 .6 L-2.4 0 L-.6 -.6Z" fill="${GD}" opacity=".85"/>`).join('');
  const lightRing = `<ellipse class="pi-ring" cx="62" cy="157" rx="30" ry="6.4" fill="none" stroke="${TQ}" stroke-width="1.6" opacity=".55"/><ellipse cx="62" cy="157" rx="26" ry="5" fill="none" stroke="#fff" stroke-width=".7" opacity=".35"/>`;
  const beltLight = (x, y, d = 1) => `<g class="pi-beltlight"><path d="M${x - 2.4} ${y - 3.4} L${x + d * 8 - 8} ${y - 30} L${x + d * 8 + 8} ${y - 30} L${x + 2.4} ${y - 3.4}Z" fill="url(#${pre}Beam2)"/>
    ${P(`M${x - 3.2} ${y - 3.4} L${x + 3.2} ${y - 3.4} L${x + 2.4} ${y + 3.4} L${x - 2.4} ${y + 3.4}Z`, '#4a4866', 1.3)}<path d="M${x - 2.4} ${y + .4} H${x + 2.4}" stroke="${TQ}" stroke-width="1"/><ellipse cx="${x}" cy="${y - 3.4}" rx="3.2" ry="1.3" fill="#fff6b0" stroke="${OL}" stroke-width=".9"/></g>`;
  /* Arme */
  const armMic = (col = TQ) => `<g class="sgp-micarm">${limb('M51.6 78.4 Q44 86 44.6 91.6 Q47.4 82 49.4 75.6', 4.8, u('Sk'))}${sleeve(false)}${R.bangle(46.4, 84.6, -70)}
    ${B.handMic(49.6, 74.4, 52.6, 67.2, col)}${glove(49.4, 75.4, 3.1, -20)}</g>`;
  const armPeace = `<g class="sgp-hiparm">${limb('M72.4 78.4 Q82.4 82 84 77 Q84 70.6 81.4 66.4', 4.8, u('Sk'))}${sleeve(true)}
    ${limb('M79.6 62 L78.4 56.6', 1.8, SKN)}${limb('M82 62 L83.6 56.8', 1.8, SKN)}${glove(80.8, 64, 3.1)}</g>`;
  const armHip = `<g class="sgp-hiparm">${limb('M72.4 78.4 Q80.6 84.4 81.4 89.4 Q78.6 95.6 73 98.4', 4.8, u('Sk'))}${sleeve(true)}${R.bangle(77.6, 94.2, 40)}${glove(72.6, 98.4, 3)}</g>`;
  return Object.assign({}, R, {R, defs, BK, BK2, SKN, tufts, glove, choker, tee, sleeve, skirt, note, heart, waves, glowStar, sparks, lightRing, beltLight, armMic, armPeace, armHip});
};
