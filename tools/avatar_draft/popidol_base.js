/* === ENTWURF (05.12.): gemeinsame Teile der drei Pop-Idol-Varianten (popidol_a/b/c.js), nicht eingebaut.
   Proportionen wie art4-Helden, aber erwachsen schlank: Kopf in Kopf-Koordinaten gezeichnet und um (62 70) auf .8 verkleinert,
   Schultern y~77 (x 49-75), Taille y~97, Beine bis y157. Kontur 1.4-1.9, flache Verläufe, Glanz sehr schwach.
   pre = Id-Präfix je Variante (mehrere Varianten auf einer Seite). === */
const PIDB = (pre, o = {}) => {
  const {sv, lg, shadow} = A3, f1 = v => (+v).toFixed(1), id = n => pre + n, u = n => `url(#${pre}${n})`;
  const OL = '#160c22', SK = o.skinFlat || '#ffdcc4', SKD = o.skinDark || '#d9a088', TQ = '#3ee0d0', TQD = '#1a9aa0', PK = '#ff5aa8', GD = '#ffd84a', BL = '#4c80f4';
  const HS = .8, HO = [62, 70];
  const holo = (n, dir = 0) => `<linearGradient id="${id(n)}" x1="0" y1="0" x2="${dir ? 0 : 1}" y2="${dir ? 1 : 0}"><stop offset="0" stop-color="#8ff2ff"/><stop offset=".33" stop-color="#ffa6dc"/><stop offset=".66" stop-color="#cdb0ff"/><stop offset="1" stop-color="#b0ffe0"/></linearGradient>`;
  const baseDefs = lg(id('Sk'), ...(o.skin || ['#ffe2cc', '#f2bea0'])) + lg(id('Mic'), '#f4f6ff', '#9aa8c8') + holo('Holo') + holo('HoloV', 1)
    + `<radialGradient id="${id('Iris')}" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="${(o.iris || [])[0] || '#b8fff4'}"/><stop offset=".6" stop-color="${(o.iris || [])[1] || '#1ab8b0'}"/><stop offset="1" stop-color="${(o.iris || [])[2] || '#0a5060'}"/></radialGradient>`;
  const P = (d, fill, sw = 1.7, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 2.8}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const star = (x, y, s, fill, sw = .9) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -4 L1.2 -1.2 L4 -1.2 L1.8 .7 L2.6 3.6 L0 2 L-2.6 3.6 L-1.8 .7 L-4 -1.2 L-1.2 -1.2Z" fill="${fill}" stroke="${OL}" stroke-width="${f1(sw / s)}" stroke-linejoin="round"/>`;
  const gl = (d, o = .35, w = .9) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${o}" stroke-linecap="round"/>`;
  const hand = (x, y, r = 3.1) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${f1(r * 1.06)}" fill="${SK}" stroke="${OL}" stroke-width="1.2"/>`;
  const cuff = (x0, y0, x1, y1, col = TQ) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${OL}" stroke-width="3.8" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${col}" stroke-width="2.1" stroke-linecap="round"/>`;
  /* Gesicht in Kopf-Koordinaten (vor dem Verkleinern): Mandelaugen türkis, Brauen, kleiner Mund */
  const eye = (x, m, cls) => { const X = dx => f1(x + m * dx);
    return `<g class="${cls}"><path d="M${X(-3)} 51.4 Q${X(0)} 48.2 ${X(3.2)} 50.8 Q${X(.4)} 54 ${X(-3)} 51.4Z" fill="#fff"/><circle cx="${X(.2)}" cy="51.2" r="2" fill="${u('Iris')}"/><circle cx="${X(.2)}" cy="51.4" r=".8" fill="#0a2430"/><circle cx="${X(.9)}" cy="50.5" r=".6" fill="#fff"/>
    <path d="M${X(-3.2)} 51.2 Q${X(0)} 47.8 ${X(3.4)} 50.6 L${X(4.4)} 49.6" stroke="${OL}" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`; };
  const face = (brow = '#3a1c5a') => `${P('M47 48 Q46.4 33 62 31 Q77.6 33 77 48 Q76.6 59 69 65.6 Q62 70 55 65.6 Q47.4 59 47 48Z', u('Sk'), 2)}
    ${eye(55.2, -1, 'sgp-eyeL')}${eye(68.8, 1, 'sgp-eyeR')}<path class="pi-wink" d="M65.6 51.6 Q68.8 49 72 51.6" stroke="${OL}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity="0"/>
    <path d="M51.2 46.2 Q54.6 44.4 58 46 M66 46 Q69.4 44.4 72.8 46.2" stroke="${brow}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M62 52.6 Q61 56.6 62.4 57.6 Q63.4 58 63.8 57.2" stroke="#b8704e" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <ellipse cx="52.6" cy="57" rx="2.4" ry="1.2" fill="#ff7a9a" opacity=".35"/><ellipse cx="71.4" cy="57" rx="2.4" ry="1.2" fill="#ff7a9a" opacity=".35"/>
    <g class="sgp-mouth-sing"><path d="M59 60.6 Q62 59.8 65 60.6 Q64.4 64.2 62 64.4 Q59.6 64.2 59 60.6Z" fill="#a8284e" stroke="${OL}" stroke-width=".9" stroke-linejoin="round"/><path d="M59.6 60.8 Q62 60.2 64.4 60.8 L64.2 61.6 Q62 61.2 59.8 61.6Z" fill="#fff"/></g>
    <g class="sgp-mouth-smile" opacity="0"><path d="M58.6 60.8 Q62 63.6 65.4 60.8" stroke="#a8284e" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
    <g class="pi-mouthO" opacity="0"><ellipse cx="62" cy="62" rx="1.6" ry="2" fill="#a8284e" stroke="${OL}" stroke-width=".7"/></g>`;
  /* Kopfgruppe: back/front in Kopf-Koordinaten, wird verkleinert */
  const head = (back, front, extra = '') => `<g class="pi-headW"><g class="sgp-head"><g transform="translate(${HO[0]} ${HO[1]}) scale(${HS}) translate(${-HO[0]} ${-HO[1]})">${back}${face()}${front}</g>${extra}</g></g>`;
  /* Haare hinten getrennt hinter den Körper legen (gleiche Verkleinerung) */
  const behind = back => `<g transform="translate(${HO[0]} ${HO[1]}) scale(${HS}) translate(${-HO[0]} ${-HO[1]})">${back}</g>`;
  /* Punkt aus Kopf-Koordinaten in Körper-Koordinaten */
  const hp = (x, y) => [HO[0] + (x - HO[0]) * HS, HO[1] + (y - HO[1]) * HS];
  const neck = (choker = PK) => `${P('M58.8 64 H65.2 V76 Q62 77.6 58.8 76Z', u('Sk'), 1.5)}${choker ? `<path d="M58.6 71.6 Q62 73 65.4 71.6" stroke="${OL}" stroke-width="2.6" fill="none"/><path d="M58.6 71.6 Q62 73 65.4 71.6" stroke="${choker}" stroke-width="1.3" fill="none"/>` : ''}`;
  /* Handmikro: Griff von (x0,y0) zur Kugel (x1,y1) */
  const handMic = (x0, y0, x1, y1, col = '#ff8ac8') => { const a = Math.atan2(y1 - y0, x1 - x0), cx = x1 + Math.cos(a) * 3.4, cy = y1 + Math.sin(a) * 3.4;
    return `<g class="sgp-mic"><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${OL}" stroke-width="5.4" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="${col}" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="${f1(cx)}" cy="${f1(cy)}" r="3.6" fill="${u('Mic')}" stroke="${OL}" stroke-width="1.3"/><path d="M${f1(cx - 3)} ${f1(cy)} Q${f1(cx)} ${f1(cy - 1.6)} ${f1(cx + 3)} ${f1(cy + .4)} M${f1(cx)} ${f1(cy - 3)} Q${f1(cx + 1)} ${f1(cy)} ${f1(cx - .4)} ${f1(cy + 3)}" stroke="#6a7698" stroke-width=".6" fill="none"/>
    <circle cx="${f1(cx - 1.2)}" cy="${f1(cy - 1.3)}" r=".7" fill="#fff" opacity=".7"/></g>`; };
  const glints = pts => `<g class="pi-glint" fill="#fff">${pts.map(([x, y, b]) => `<path transform="translate(${x} ${y})" d="M0 -2 L.5 -.5 L2 0 L.5 .5 L0 2 L-.5 .5 L-2 0 L-.5 -.5Z" opacity="0"><animate attributeName="opacity" values="0;.8;0;0" keyTimes="0;.08;.18;1" dur="3.4s" begin="${b}s" repeatCount="indefinite"/></path>`).join('')}</g>`;
  return {sv, lg, shadow, f1, id, u, OL, SK, SKD, TQ, TQD, PK, GD, BL, holo, baseDefs, P, limb, star, gl, hand, cuff, face, head, behind, hp, neck, handMic, glints};
};
