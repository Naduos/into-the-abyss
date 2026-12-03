/* === Deadeye (intern deadeye) – ENTWURF 03.12., noch NICHT eingehängt ===
       Waldläuferin nach Nutzervorlage: brauner Zopf über der Schulter, mechanisches Zielmonokel mit rotem Laser über dem rechten Auge
       (Zahnrädchen, Lederband), braune Lederrüstung mit vielen Riemen und Stahlschnallen, Kapuzenkragen, fingerlose Handschuhe,
       Compound-Bogen aus Holz und Stahl (Rollen, Kabel, Visier mit grünem Punkt, Stabilisator), Pfeil eingelegt, Köcher auf dem Rücken.
       Ruhe-Moment (2 Fassungen): A dreht am Monokel-Rad, Laser wandert und rastet ein, zufriedener Ausatmer;
       B zwirbelt den Pfeil durch die Finger, prüft die Spitze, legt ihn zurück.
       Tod: Laser flackert und erlischt, der Körper wird zum Schatten und zerfällt zu Laub; Bogen und Monokel fallen, das Monokel glimmt aus. === */
const DE4 = (() => {
  const OL = '#0c0906', K = 1.08, GRIP = [95, 98], SX = -9.6;
  const P = (d, fill, sw = 2, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* Compound-Bogen, Griff = (0,0); o.str = false: ohne Sehne (Sehne zeichnet die Figur selbst, damit sie gespannt werden kann) */
  const bow = (id, o = {}) => {
    const lim = s => `<path d="${A3.taper([1, -23 * s], [5, -36 * s], [-3, -45 * s], 6, 3.6)}" fill="url(#${id}Wood)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M2.4 ${-27 * s} Q4 ${-36 * s} -1 ${-42 * s}" stroke="#c89a64" stroke-width=".7" fill="none" opacity=".5"/>
      <circle cx="-5" cy="${-47 * s}" r="4.6" fill="url(#${id}Steel)" stroke="${OL}" stroke-width="1.4"/><circle cx="-5" cy="${-47 * s}" r="2.6" fill="none" stroke="#3a4048" stroke-width=".8"/><circle cx="-5" cy="${-47 * s}" r="1" fill="#2a2e34"/>
      <path d="M-.6 ${-44 * s} L-1 ${-47.6 * s}" stroke="${OL}" stroke-width="1"/>`;
    return `${o.str === false ? '' : `<path d="M${SX} -47 L${SX} 47" stroke="#e8e2d4" stroke-width="1" fill="none"/>`}
      <path d="M-1.4 -44 L-3.6 44" stroke="#5a5e66" stroke-width=".8" fill="none"/><path d="M-3.6 -44 L-1.4 44" stroke="#5a5e66" stroke-width=".6" fill="none" opacity=".7"/>
      ${lim(1)}${lim(-1)}
      <path d="M-2 -26 Q5 -15 3.6 -7 L3.6 7 Q5 15 -2 26 L3 27.6 Q10.4 15 9.4 0 Q10.4 -15 3 -27.6Z" fill="url(#${id}Steel)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M4.6 -18 Q7.6 -12 7.4 -6 M4.6 18 Q7.6 12 7.4 6" stroke="#2a2e34" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <rect x="-2.6" y="-7.6" width="7.2" height="15.2" rx="2.4" fill="url(#${id}Wood)" stroke="${OL}" stroke-width="1.3"/><path d="M-1.6 -3.6 H4 M-1.6 0 H4 M-1.6 3.6 H4" stroke="#2a180a" stroke-width=".7"/>
      <g class="de4-sight"><path d="M8.6 -10.6 H15" stroke="${OL}" stroke-width="2.6"/><path d="M8.6 -10.6 H15" stroke="#8a929a" stroke-width="1.2"/>
        <circle cx="17.4" cy="-10.6" r="3.6" fill="#1a1e22" stroke="${OL}" stroke-width="1.3"/><circle cx="17.4" cy="-10.6" r="2.4" fill="none" stroke="#7a828a" stroke-width=".8"/>
        <circle class="de4-gdot" cx="17.4" cy="-10.6" r="1.2" fill="#7aff8a" style="filter:drop-shadow(0 0 1.4px #3aff5a)"><animate attributeName="opacity" values="1;.55;1" dur="2.2s" repeatCount="indefinite"/></circle></g>
      <path d="M8.4 9 H23" stroke="${OL}" stroke-width="2.8" stroke-linecap="round"/><path d="M8.4 9 H23" stroke="#3a3e44" stroke-width="1.4" stroke-linecap="round"/><rect x="21.6" y="6.4" width="4.4" height="5.2" rx="1" fill="url(#${id}Steel)" stroke="${OL}" stroke-width="1"/>
      <path d="M3.4 -2.4 L7 -2.4" stroke="#2a2e34" stroke-width="1.2"/>`; };
  const bowDefs = id => A3.lg(id + 'Wood', '#9a6a3c', '#4a2c14', false) + A3.lg(id + 'Steel', '#c4ccd4', '#4a525a');
  /* Zielmonokel, Mitte (0,0) = Linse */
  const mono = (id) => `<g class="de4-mono"><path d="M4 -3 L8 -5.4 L9 -1.4 L5 .4Z" fill="url(#${id}Brass)" stroke="${OL}" stroke-width=".9"/>
    <g class="de4-gear" transform="translate(6.4 -6.4)"><path d="M0 -3.4 L.9 -2.2 L2.4 -2.4 L2.2 -.9 L3.4 0 L2.2 .9 L2.4 2.4 L.9 2.2 L0 3.4 L-.9 2.2 L-2.4 2.4 L-2.2 .9 L-3.4 0 L-2.2 -.9 L-2.4 -2.4 L-.9 -2.2Z" fill="url(#${id}Brass)" stroke="${OL}" stroke-width=".7"/><circle r=".9" fill="#3a2a10"/><animateTransform attributeName="transform" type="rotate" values="0;90" dur="6s" additive="sum" repeatCount="indefinite"/></g>
    <circle r="5" fill="#22262c" stroke="${OL}" stroke-width="1.4"/><circle r="3.9" fill="none" stroke="url(#${id}Brass)" stroke-width="1.1"/>
    <g class="de4-ring"><path d="M0 -4.6 V-3.4 M4.6 0 H3.4 M0 4.6 V3.4 M-4.6 0 H-3.4" stroke="#c8ccd2" stroke-width=".7"/></g>
    <circle class="de4-lens" r="2.9" fill="url(#${id}Lens)"/><circle cx="-.9" cy="-.9" r=".7" fill="#ffd8d0" opacity=".7"/></g>`;
  const monoDefs = id => A3.lg(id + 'Brass', '#e2b45a', '#7a4e18') + `<radialGradient id="${id}Lens" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#ffb0a0"/><stop offset=".4" stop-color="#ff3a2a"/><stop offset="1" stop-color="#6a0a08"/></radialGradient>`;
  return {OL, K, GRIP, SX, P, limb, bow, bowDefs, mono, monoDefs, EYE:[67.4, 51.4]};
})();
(() => {
const {sv, lg, shadow, taper} = A3, {OL, P, limb, bow, bowDefs, mono, monoDefs, SX} = DE4, [GX, GY] = DE4.GRIP, [EX, EY] = DE4.EYE, NX = GX + SX;
const LE = 'url(#de4Leath)', LD = 'url(#de4LeathD)', ST = 'url(#de4Steel)', BR = 'url(#de4Brass)';
const defs = lg('de4Leath', '#86603c', '#3e2614') + lg('de4LeathD', '#523826', '#1e1208') + lg('de4Cowl', '#5a5236', '#22200f') + lg('de4Sk', '#f0c6a0', '#cc9068') +
  lg('de4Hair', '#8a5a32', '#3a200e') + lg('de4Pant', '#3a3024', '#16120c') + lg('de4Boot', '#4a3424', '#1a100a') + bowDefs('de4') + monoDefs('de4') +
  `<linearGradient id="de4Las" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff4a3a" stop-opacity=".85"/><stop offset=".7" stop-color="#ff3a2a" stop-opacity=".35"/><stop offset="1" stop-color="#ff3a2a" stop-opacity="0"/></linearGradient>`;
/* Schnalle (Stahl) */
const buckle = (x, y, r = 0) => `<rect x="${x - 2.4}" y="${y - 1.8}" width="4.8" height="3.6" rx=".7" transform="rotate(${r} ${x} ${y})" fill="none" stroke="${OL}" stroke-width="2"/><rect x="${x - 2.4}" y="${y - 1.8}" width="4.8" height="3.6" rx=".7" transform="rotate(${r} ${x} ${y})" fill="none" stroke="${ST}" stroke-width="1"/>`;
const strap = (d, w = 2.6) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 1.8}" fill="none"/><path d="${d}" stroke="${LD}" stroke-width="${w}" fill="none"/>`;
/* Köcher auf dem Rücken, dunkle Pfeile */
const arrowTop = (x, r) => `<g transform="translate(${x} -22) rotate(${r})"><path d="M0 4 V-12" stroke="${OL}" stroke-width="2.6"/><path d="M0 4 V-12" stroke="#a88a5e" stroke-width="1.2"/>
  <path d="M0 -6 L-3 -9.6 L-3 -15 L0 -12Z M0 -6 L3 -9.6 L3 -15 L0 -12Z" fill="#3a3430" stroke="${OL}" stroke-width=".7"/><path d="M-2.4 -11 L0 -8.6" stroke="#8a2a22" stroke-width=".8"/></g>`;
const quiver = `<g class="de4-quiv"><g transform="translate(40 76) rotate(-22)">${arrowTop(-3.6, -7)}${arrowTop(0, 1)}${arrowTop(3.6, 8)}${arrowTop(1.6, -2)}
  <path d="M-6.4 -22 H6.4 L5.4 22 Q0 25 -5.4 22Z" fill="${LE}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M-6.6 -17.6 H6.6 M-5.8 13 H5.8" stroke="${OL}" stroke-width="3"/><path d="M-6.6 -17.6 H6.6 M-5.8 13 H5.8" stroke="${LD}" stroke-width="1.8"/>${buckle(0, -17.6)}${buckle(0, 13)}
  <path d="M-2.4 -12 V8" stroke="#b08a5e" stroke-width=".7" stroke-dasharray="1.6 1.4" opacity=".7"/></g></g>`;
const legs = `${limb('M53 120 L50 144', 9.5, 'url(#de4Pant)')}${limb('M70 120 L73 144', 9.5, 'url(#de4Pant)')}
  ${P('M42.6 132 H56.4 L57 156 H39 Q38 146 42.6 132Z', 'url(#de4Boot)', 1.8)}${P('M66 132 H79.6 Q82 146 84 156 H65Z', 'url(#de4Boot)', 1.8)}
  ${strap('M42 137 H57 M41 145 H57', 2)}${strap('M65.6 137 H80.4 M65.6 145 H81.6', 2)}${buckle(53, 137)}${buckle(53, 145)}${buckle(70, 137)}${buckle(70, 145)}
  <path d="M43 133.6 H56 M66.6 133.6 H79.4" stroke="#8a6a4a" stroke-width="1"/>`;
const tasset = d => `${P(d, LE, 1.5)}`;
const torso = `${P('M45 72 Q61 66 78 72 L80 86 Q77 96 78 108 L45 108 Q46 96 43 86Z', LE, 2)}
  <path d="M61.5 74 V107" stroke="${OL}" stroke-width="1.2"/><path d="M50 82 Q55 84 58 82 M65 82 Q68 84 73 82" stroke="#2a180a" stroke-width=".9" fill="none"/>
  ${tasset('M45 106 L42 126 L52 128 L53.4 107Z')}${tasset('M70 107 L71.6 128 L81.6 126 L78 106Z')}${tasset('M53 107 L52.4 129 L61.6 129.6 L61.6 107.6Z')}${tasset('M61.6 107.6 L61.6 129.6 L71 129 L70.4 107Z')}
  <path d="M43.6 124 L51.6 126 M52.8 127 L61 127.6 M62.2 127.6 L70.4 127 M72 126 L80.8 124" stroke="#b08a5e" stroke-width=".7" stroke-dasharray="1.4 1.2"/>
  ${strap('M47.4 74.6 L77 104', 3)}${strap('M75.6 74.6 L46 104', 3)}${buckle(61.5, 89.4, 45)}${buckle(53, 80.6, 45)}${buckle(70, 80.6, -45)}
  <path d="M44.4 106.4 H79" stroke="${OL}" stroke-width="6.2"/><path d="M44.4 106.4 H79" stroke="${LD}" stroke-width="4"/>
  <rect x="58.4" y="103.4" width="7" height="6" rx="1" fill="none" stroke="${OL}" stroke-width="2.6"/><rect x="58.4" y="103.4" width="7" height="6" rx="1" fill="none" stroke="${ST}" stroke-width="1.3"/>
  ${P('M44 108 H51 L50.4 117 Q47.4 118.6 44.4 117Z', LD, 1.4)}<path d="M44.4 111 H50.8" stroke="#8a6a4a" stroke-width=".8"/>${buckle(47.6, 113)}
  ${P('M72.4 108 H79.2 L78.8 116 Q75.6 117.6 72.6 116Z', LD, 1.4)}`;
const pauldron = (m) => { const f = d => m ? d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${(123 - +x).toFixed(1)} ${y}`) : d;
  return `${P(f('M37.4 87 Q37.4 80 43.6 80.4 L49.6 83 L46.8 91 Q40.6 92 37.4 87Z'), LD, 1.5)}${P(f('M38 82.4 Q36.8 72.6 46 69.4 Q52.4 68.4 54.6 73 L50.6 82.6 Q44 85.6 38 82.4Z'), LE, 1.7)}
    ${strap(f('M40.6 76 L52 79'), 1.8)}${buckle(m ? 77 : 46, 77.6, m ? -15 : 15)}<path d="${f('M39 82 Q44.4 84.8 50 82')}" stroke="#b08a5e" stroke-width=".8" fill="none" stroke-dasharray="1.6 1.2"/>`; };
/* fingerloser Handschuh: dunkle Faust mit hellen Fingerspitzen */
const glove = (x, y, r = 0) => `<g transform="rotate(${r} ${x} ${y})"><circle cx="${x}" cy="${y}" r="5" fill="${LD}" stroke="${OL}" stroke-width="1.5"/>
  <path d="M${x + 1.6} ${y - 3.6} h2.4 v2.2 h-2.4Z M${x + 2.4} ${y - .8} h2.4 v2.2 h-2.4Z M${x + 1.6} ${y + 2} h2.2 v2 h-2.2Z" fill="url(#de4Sk)" stroke="${OL}" stroke-width=".8"/></g>`;
/* Bogenarm (rechts, zum Gegner) */
const armR = `<g class="de4-armR">${limb('M78 77 L87.6 87.6', 8.5, LE)}${limb('M87.6 87.6 L93 95', 8.5, LE)}
  ${P('M85.4 86.6 Q90 83.6 94.4 87.4 L97 95.6 Q93 98.6 89 96Z', LD, 1.5)}${strap('M86.6 89.6 L94.6 88.6 M88 93.6 L96 92.6', 1.3)}
  ${glove(GX, GY)}</g>`;
/* Zugarm (links) quer vor dem Körper, Hand an der Sehne */
const armL = `<g class="de4-armL">${limb('M45 78 Q46 94 52.6 102', 8.5, LE)}<g class="de4-draw">${limb('M52.6 102 Q68 101.6 ' + (NX - 2) + ' ' + (GY + .6), 8.5, LE)}
  ${P(`M${NX - 16} 97 Q${NX - 11} 95 ${NX - 6} 96.6 L${NX - 6} 105 Q${NX - 11} 106.4 ${NX - 16} 105Z`, LD, 1.4)}${strap(`M${NX - 14.6} 97 V105.6 M${NX - 9.4} 96.2 V105.8`, 1.2)}
  <circle cx="${NX - 1}" cy="${GY + .4}" r="5" fill="${LD}" stroke="${OL}" stroke-width="1.5"/><path d="M${NX - 1.6} ${GY - 4} h2.4 v2.4 h-2.4Z M${NX - 1.6} ${GY + 2} h2.4 v2.4 h-2.4Z" fill="url(#de4Sk)" stroke="${OL}" stroke-width=".8"/></g></g>`;
/* eingelegter Pfeil (Nocke an der Sehne) */
const arrow = `<g class="de4-arrow"><g class="de4-draw2"><path d="M${NX} ${GY} H${GX + 26}" stroke="${OL}" stroke-width="2.6"/><path d="M${NX} ${GY} H${GX + 26}" stroke="#b8946a" stroke-width="1.3"/>
  <path d="M${NX + 3} ${GY} L${NX + 6} ${GY - 3.4} H${NX + 13} L${NX + 10} ${GY}Z M${NX + 3} ${GY} L${NX + 6} ${GY + 3.4} H${NX + 13} L${NX + 10} ${GY}Z" fill="#3a3430" stroke="${OL}" stroke-width=".8"/><path d="M${NX + 7} ${GY - 2.2} L${NX + 9} ${GY}" stroke="#a8302a" stroke-width=".9"/>
  <path d="M${GX + 24} ${GY - 3.6} L${GX + 32} ${GY} L${GX + 24} ${GY + 3.6} L${GX + 25.6} ${GY}Z" fill="url(#de4Steel)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/></g></g>`;
const string = `<path class="de4-str" d="M${NX} ${GY - 47} L${NX} ${GY} L${NX} ${GY + 47}" stroke="#e8e2d4" stroke-width="1" fill="none"/>`;
const braid = pts => pts.map(([x, y, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * 1.25).toFixed(2)}" transform="rotate(${i % 2 ? 24 : -24} ${x} ${y})" fill="url(#de4Hair)" stroke="${OL}" stroke-width="1.2"/><path d="M${(x - r * .5).toFixed(1)} ${(y - r * .5).toFixed(1)} Q${x} ${(y - r * .9).toFixed(1)} ${(x + r * .3).toFixed(1)} ${(y - r * .4).toFixed(1)}" stroke="#b07a48" stroke-width=".7" fill="none" opacity=".6"/>`).join('');
const head = `<g class="de4-head">
  <path d="M47 46 Q44 58 46 66 Q49 62 50 56Z" fill="url(#de4Hair)" stroke="${OL}" stroke-width="1.4"/>
  <path d="M47 48 Q46 33 60.5 31 Q75 32 74.5 48 Q74 59 67 65.5 Q61 69.5 55 65.5 Q47.5 59 47 48Z" fill="url(#de4Sk)" stroke="${OL}" stroke-width="2"/>
  <path d="M73.5 52 Q75 50 76.5 52 Q76.5 56 74 57" fill="url(#de4Sk)" stroke="${OL}" stroke-width="1.3"/>
  <path d="M51.4 47 Q54.2 45.8 57.4 47.4 M64.6 47.6 Q67.4 46.4 70.6 47" stroke="#4a2a14" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M51.8 51.6 Q54.2 50 56.8 51.4 Q54.2 53 51.8 51.6Z" fill="#fff"/><path d="M51.4 51.4 Q54.2 49.4 57 51" stroke="${OL}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <circle cx="55.2" cy="51.6" r="1.35" fill="#3a5a3a"/><circle cx="55.6" cy="51.1" r=".4" fill="#fff"/>
  <path d="M61 52 Q60 57 61.5 58.4 Q62.6 58.8 63 58" stroke="#a8664a" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <path d="M58 61.6 Q61 61 64.2 61.4" stroke="#8a3a34" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <g fill="#b0705a" opacity=".45"><circle cx="52.6" cy="56" r=".5"/><circle cx="54.4" cy="57" r=".5"/><circle cx="51.6" cy="57.6" r=".45"/><circle cx="68" cy="57.4" r=".5"/></g>
  <path d="M74 44 Q75 48 74.8 52" stroke="${OL}" stroke-width="3"/><path d="M74 44 Q75 48 74.8 52" stroke="${LD}" stroke-width="1.6"/>
  <path d="M46.5 50 Q43.6 36 52 31.5 Q60 27.4 69 30.5 Q77.6 34.4 75.6 46 Q72 38.6 64 37.6 Q60 41 52.6 40.8 Q48.4 43.6 46.5 50Z" fill="url(#de4Hair)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M64 37.6 Q66 33 72 34 M56 34 Q60 32 64 32.6 M52.6 40.8 Q52 36 55 33.6" stroke="${OL}" stroke-width=".9" fill="none" opacity=".7"/>
  <path d="M72 42 L${EX + 3} ${EY - 3}" stroke="${OL}" stroke-width="2.6"/><path d="M72 42 L${EX + 3} ${EY - 3}" stroke="url(#de4Brass)" stroke-width="1.2"/>
  <path class="de4-laser" d="M${EX + 2} ${EY} L137 ${EY + .4}" stroke="url(#de4Las)" stroke-width=".9"><animate attributeName="opacity" values=".7;.5;.75;.6;.7" dur="1.6s" repeatCount="indefinite"/></path>
  <g transform="translate(${EX} ${EY})">${mono('de4')}</g>
  <g class="de4-braid">${braid([[48.4, 58, 3.3], [47.4, 64, 3.4], [47.6, 70, 3.4], [48.6, 76, 3.2], [49.8, 81.6, 3], [50.8, 87, 2.7]])}<path d="M49.2 89.4 L51 88.2 L52.8 89.6 L52.4 92.4 L49.8 92.4Z" fill="${LD}" stroke="${OL}" stroke-width=".9"/>
    <path d="M50.4 92.4 L49.4 97 M51.4 92.4 L51.8 97.4" stroke="#5a341a" stroke-width="1.4" stroke-linecap="round"/>
    <animateTransform attributeName="transform" type="rotate" values="0 48 54;1.5 48 54;0 48 54;-1 48 54;0 48 54" dur="4s" repeatCount="indefinite"/></g>
</g>`;
/* Kapuzenkragen (Kapuze zurückgeschlagen) */
const cowl = `${P('M44 76 Q48 66 56 66 L67 66 Q75 66 79 76 Q71 81 61.5 80 Q52 81 44 76Z', 'url(#de4Cowl)', 1.8)}<path d="M48 74 Q55 77.6 61.5 77.4 Q68 77.6 75 74" stroke="#1e1a0c" stroke-width="1" fill="none"/>
  <path d="M50 70 Q53 68 56 68.4" stroke="#8a8058" stroke-width=".8" fill="none" opacity=".45"/>`;
const hood = `<path d="M45 74 Q40 62 46 56 Q53 60 56 66 L67 66 Q70 60 77 56 Q83 62 78 74Z" fill="url(#de4Cowl)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
const body = `${quiver}${shadow(42)}
<g class="de4-body"><g class="de4-up">
${hood}
${legs}
${torso}
${pauldron(false)}${pauldron(true)}
${P('M56 63 h10 v8 h-10Z', 'url(#de4Sk)', 1.4)}
${cowl}
${head}
</g></g>
<g class="de4-bow"><g transform="translate(${GX} ${GY})">${bow('de4', {str:false})}</g></g>
${string}
<g class="de4-body de4-bodyR"><g class="de4-up">${armR}${arrow}${armL}</g></g>`;
SPEC_ART.deadeye = sv(body, defs, DE4.K); try { SPEC_ART_BASE.deadeye = SPEC_ART.deadeye; } catch(e){}
})();

/* ---------- Ruhe-Momente (zwei Fassungen, Zufall): A = Monokel einstellen, Laser rastet ein; B = Pfeil zwirbeln und prüfen ---------- */
const DE4_IDLE = {
  /* A: lässt die Sehne los, dreht am Rädchen des Monokels (Ring klickt in Stufen), der Laser wandert übers Feld und rastet auf einem Punkt ein; zufriedener Ausatmer */
  A(h){
    const arm = a3Q(h, '.de4-armL'), ring = a3Q(h, '.de4-ring'), lens = a3Q(h, '.de4-lens'), las = a3Q(h, '.de4-laser'), up = a3Q(h, '.de4-body .de4-up'), head = a3Q(h, '.de4-head'); if(!arm) return null;
    const D = 3800, [EX, EY] = DE4.EYE, R = -70;
    a3An(arm, 45, 78, [{transform:'none'}, {transform:'none', offset:.04}, {transform:`rotate(${R}deg) translate(-3px,0)`, offset:.16}, {transform:`rotate(${R + 3}deg) translate(-3px,0)`, offset:.24}, {transform:`rotate(${R}deg) translate(-3px,0)`, offset:.32},
      {transform:`rotate(${R + 3}deg) translate(-3px,0)`, offset:.4}, {transform:`rotate(${R}deg) translate(-3px,0)`, offset:.48}, {transform:`rotate(${R}deg) translate(-3px,0)`, offset:.62}, {transform:'none', offset:.76}, {transform:'none'}], D);
    if(ring) a3An(ring, EX, EY, [{transform:'none'}, {transform:'none', offset:.2}, {transform:'rotate(45deg)', offset:.24}, {transform:'rotate(45deg)', offset:.32}, {transform:'rotate(90deg)', offset:.36}, {transform:'rotate(90deg)', offset:.44}, {transform:'rotate(135deg)', offset:.48}, {transform:'rotate(135deg)', offset:.9}, {transform:'rotate(180deg)'}], {duration:D, easing:'ease-out'});
    if(lens) a3An(lens, EX, EY, [{transform:'none', filter:'none'}, {transform:'none', offset:.2}, {transform:'scale(.75)', filter:'brightness(1.3)', offset:.26}, {transform:'scale(1.05)', offset:.36}, {transform:'scale(.7)', filter:'brightness(1.5)', offset:.48}, {transform:'scale(1)', filter:'brightness(1.4)', offset:.56}, {transform:'scale(1)', filter:'brightness(1.4)', offset:.8}, {transform:'none', filter:'none'}], D);
    if(las) a3An(las, EX + 2, EY, [{transform:'none', strokeWidth:.9}, {transform:'none', offset:.22}, {transform:'rotate(-6deg)', strokeWidth:1.2, offset:.32}, {transform:'rotate(5deg)', offset:.42}, {transform:'rotate(-2.4deg)', offset:.5}, {transform:'rotate(.8deg)', offset:.55}, {transform:'none', strokeWidth:1.6, offset:.58}, {transform:'none', strokeWidth:1.6, offset:.84}, {transform:'none', strokeWidth:.9}], D);
    /* Einrasten: Punkt + kleiner Ring am Ziel */
    a3Later(h, D * .58, () => { const g = a3Add(h, `<circle cx="132" cy="${EY + .4}" r="2.6" fill="#ff3a2a" opacity=".35" style="filter:blur(1px)"/><circle cx="132" cy="${EY + .4}" r="1.2" fill="#ffd0c8"/><circle cx="132" cy="${EY + .4}" r="2" fill="none" stroke="#ff6a5a" stroke-width=".8"/>`, 'de4-dot');
      if(g){ const [, , rg] = g.children; rg.animate([{r:2, opacity:1}, {r:7, opacity:0}], {duration:400, fill:'forwards'}); g.animate([{opacity:1}, {opacity:1, offset:.75}, {opacity:0}], {duration:D * .3, fill:'forwards'}); a3Kill(g, D * .3 + 50); } });
    /* zufriedener Ausatmer */
    if(up) a3An(up, 62, 140, [{transform:'none'}, {transform:'none', offset:.78}, {transform:'translateY(-1px) scaleY(1.01)', offset:.82}, {transform:'translateY(1px)', offset:.9}, {transform:'none'}], D);
    if(head) a3An(head, 62, 68, [{transform:'none'}, {transform:'rotate(1.5deg)', offset:.2}, {transform:'rotate(1.5deg)', offset:.6}, {transform:'none', offset:.8}, {transform:'rotate(-2deg) translateY(.6px)', offset:.88}, {transform:'none'}], D);
    a3Later(h, D * .86, () => { const g = a3Add(h, [0, 1].map(i => `<ellipse cx="${66 + i * 2}" cy="${62 + i}" rx="2" ry="1.3" fill="#eef2f6" opacity="0"/>`).join(''), 'de4-puff');
      if(g){ [...g.children].forEach((c, i) => { c.style.transformBox = 'fill-box'; c.style.transformOrigin = 'center'; c.animate([{transform:'translate(0,0) scale(.5)', opacity:0}, {transform:'translate(3px,0) scale(1.1)', opacity:.45, offset:.25}, {transform:`translate(${10 + i * 3}px,-3px) scale(1.8)`, opacity:0}], {duration:800, delay:i * 90, fill:'both', easing:'ease-out'}); }); a3Kill(g, 1000); } });
    return 'click'; },
  /* B: hebt den Pfeil von der Sehne auf Augenhöhe, zwirbelt ihn um die Finger, peilt den Schaft entlang (Glanz an der Spitze), legt ihn zurück – Sehne schnalzt leise */
  B(h){
    const arm = a3Q(h, '.de4-armL'), arr = a3Q(h, '.de4-arrow'), str = a3Q(h, '.de4-str'), head = a3Q(h, '.de4-head'), mono = a3Q(h, '.de4-lens'); if(!arr || !arm) return null;
    const D = 3400, [GX, GY] = DE4.GRIP, NX = GX + DE4.SX, R = -40, dx = NX - 1 - 45, dy = GY + .4 - 78, HOLD = 25;
    const T = (r, a, sx) => `rotate(${r}deg) translate(${dx}px,${dy}px) rotate(${a}deg) translate(${-dx}px,${-dy}px) translateX(${sx}px)`;
    const k = [[0, 0, 0, 0], [.14, R, 0, -20], [.36, R, 360 + HOLD, -20], [.44, R, 360 + HOLD - 3, -20], [.56, R, 360 + HOLD + 2, -20], [.62, R, 360 + HOLD, -20], [.76, R, 720, -20], [.88, 0, 720, 0], [1, 0, 720, 0]];
    a3An(arm, 45, 78, k.map(([o, r]) => ({transform:`rotate(${r}deg)`, offset:o})), D);
    a3An(arr, 45, 78, k.map(([o, r, a, sx]) => ({transform:T(r, a, sx), offset:o})), D);
    if(head) a3An(head, 62, 68, [{transform:'none'}, {transform:'none', offset:.34}, {transform:'rotate(4deg) translate(1px,-.5px)', offset:.42}, {transform:'rotate(4deg) translate(1px,-.5px)', offset:.6}, {transform:'none', offset:.7}, {transform:'none'}], D);
    if(mono) mono.animate([{filter:'none'}, {filter:'none', offset:.4}, {filter:'brightness(1.5)', offset:.46}, {filter:'none', offset:.6}, {filter:'none'}], D);
    /* Glanz an der Spitze in der Haltephase */
    const rot = (x, y, cx, cy, d) => { const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
    const [t1x, t1y] = rot(GX + 32 - 20, GY, NX - 1, GY + .4, HOLD), [wx, wy] = rot(t1x, t1y, 45, 78, R);
    a3Later(h, D * .46, () => { const p = a3Pos(h, 62 + (wx - 62) * DE4.K, 157 + (wy - 157) * DE4.K); AX.sparks(h, ['#ffffff', '#d8e4f0'], 3, {dx:p.dx, dy:p.dy, dist:7, sz:2.6, shape:'glint', dur:380}); });
    if(str) str.animate([{d:`path("M${NX} ${GY - 47} L${NX} ${GY} L${NX} ${GY + 47}")`}, {d:`path("M${NX} ${GY - 47} L${NX} ${GY} L${NX} ${GY + 47}")`, offset:.88}, {d:`path("M${NX} ${GY - 47} L${NX - 2} ${GY} L${NX} ${GY + 47}")`, offset:.9}, {d:`path("M${NX} ${GY - 47} L${NX + 1.4} ${GY} L${NX} ${GY + 47}")`, offset:.93}, {d:`path("M${NX} ${GY - 47} L${NX - .6} ${GY} L${NX} ${GY + 47}")`, offset:.96}, {d:`path("M${NX} ${GY - 47} L${NX} ${GY} L${NX} ${GY + 47}")`}], D);
    return 'click'; }
};
IDLE.deadeye = h => DE4_IDLE[Math.random() < .5 ? 'A' : 'B'](h);

/* ---------- Tod: Laser flackert und erlischt, sie wird zum Schatten und zerfällt zu Laub (wirbelt herab, ein Häufchen bleibt);
             Bogen und Monokel fallen, das Monokel glimmt rot aus ---------- */
DEATH_STYLE.deadeye = 'a4leaf';
{ const K = DE4.K, OL = DE4.OL, rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const leaf = (c, s) => `<path d="M0 -3.4 Q2.6 -1 0 3.4 Q-2.6 -1 0 -3.4Z" fill="${c}" stroke="${OL}" stroke-width=".45" transform="scale(${s.toFixed(2)})"/><path d="M0 -2.6 V2.8" stroke="${OL}" stroke-width=".35" opacity=".6" transform="scale(${s.toFixed(2)})"/>`;
  const COLS = ['#8a6a2a', '#6a7a2a', '#a8622a', '#4a5a22', '#7a4a1e', '#3a2a18'];
  let leaves = '', shade = '';
  for(let i = 0; i < 46; i++){ const fx = 42 + rnd(i, 1) * 40, fy = 32 + rnd(i, 2) * 122, [x, y] = a3P(fx, fy, K), b = .7 + (fy - 32) / 122 * .45 + rnd(i, 3) * .3, d = 1.2 + rnd(i, 4) * .7,
      ex = x - 26 + rnd(i, 5) * 60, ey = 160 + rnd(i, 6) * 10, mx = (x + ex) / 2 + (rnd(i, 7) - .5) * 30, my = Math.min(y, ey) - 6 - rnd(i, 8) * 16, keep = i % 4 === 0;
    leaves += `<g opacity="0" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${a3Smil('opacity', keep ? '0;1;1' : '0;1;1;0', d, b, keep ? ' keyTimes="0;.08;1"' : ' keyTimes="0;.08;.75;1"')}${a3SmilT('translate', `${x.toFixed(1)} ${y.toFixed(1)};${mx.toFixed(1)} ${my.toFixed(1)};${ex.toFixed(1)} ${ey.toFixed(1)}`, d, b, ' keyTimes="0;.35;1" calcMode="spline" keySplines=".2 .5 .5 1;.4 0 .7 1"')}<g>${leaf(COLS[i % COLS.length], .9 + rnd(i, 9) * .6)}${a3SmilT('rotate', `0;${((rnd(i, 10) - .5) * 720).toFixed(0)}`, d, b)}</g></g>`; }
  for(let i = 0; i < 12; i++){ const [x, y] = a3P(44 + rnd(i, 11) * 36, 40 + rnd(i, 12) * 104, K), b = .6 + rnd(i, 13) * .5, r = 6 + rnd(i, 14) * 5;
    shade += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#120e0a" opacity="0" style="filter:blur(2px)">${a3Smil('opacity', '0;.5;0', 1.1, b)}${a3SmilT('translate', `0 0;${((rnd(i, 15) - .5) * 14).toFixed(0)} ${(-14 - rnd(i, 16) * 16).toFixed(0)}`, 1.1, b)}</circle>`; }
  /* Bogen fällt (kippt nach rechts, liegt flach), Monokel fällt vor die Füße, glimmt aus */
  const [GX, GY] = DE4.GRIP, [bx, by] = a3P(GX, GY, K), lx = 74, ly = 161, T = .62, F = .5;
  const bowFall = `<g opacity="0">${a3Smil('opacity', '0;1', .01, T)}<g transform="translate(${bx} ${by})">${a3SmilT('translate', `${bx} ${by};${bx + 2} ${by + 2};${lx} ${ly};${lx} ${ly - 2};${lx} ${ly}`, F + .25, T, ` keyTimes="0;.15;${(F / (F + .25)).toFixed(2)};.88;1" calcMode="spline" keySplines=".3 0 .7 .4;.6 0 .9 .5;.2 .6 .4 1;.5 0 .7 1"`)}
      <g>${a3SmilT('rotate', '0;4;86;83;88', F + .25, T, ` keyTimes="0;.15;${(F / (F + .25)).toFixed(2)};.88;1"`)}<g transform="scale(${K})">${DE4.bow('de4D')}</g></g></g></g>`;
  const [mx0, my0] = a3P(DE4.EYE[0], DE4.EYE[1], K), mlx = 92, mly = 164, MT = .5, MF = .6;
  const monoFall = `<g opacity="0">${a3Smil('opacity', '0;1', .01, MT)}<g transform="translate(${mx0} ${my0})">${a3SmilT('translate', `${mx0} ${my0};${mx0 + 3} ${my0 - 6};${mlx} ${mly};${mlx + 3} ${mly - 5};${mlx + 5} ${mly}`, MF + .3, MT, ` keyTimes="0;.12;${(MF / (MF + .3)).toFixed(2)};.86;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5;.2 .6 .4 1;.6 0 .9 .5"`)}
      <g>${a3SmilT('rotate', '0;-20;160;200;230', MF + .3, MT, ` keyTimes="0;.12;${(MF / (MF + .3)).toFixed(2)};.86;1"`)}<g transform="scale(${K})">${DE4.mono('de4D')}<circle r="2.9" fill="#1a0806" opacity="0">${a3Smil('opacity', '0;0;.4;0;.7;.85', 1.6, MT + .9, ' keyTimes="0;.1;.3;.45;.7;1"')}</circle></g></g></g></g>`;
  /* Laser: letzter Flacker-Strahl, dann aus */
  const [lsx, lsy] = a3P(DE4.EYE[0] + 2, DE4.EYE[1], K);
  const laser = `<path d="M${lsx} ${lsy} L150 ${lsy + .4}" stroke="#ff4a3a" stroke-width="1" opacity="0">${a3Smil('opacity', '.7;.1;.8;0;.5;0', .5, 0)}</path>`;
  const pile = `<g opacity="0">${a3Smil('opacity', '0;1', .6, 1.4)}<ellipse cx="74" cy="165" rx="18" ry="3.4" fill="#2a1e10" opacity=".55"/></g>`;
  DEATH_PROPS.a4leaf = {b:`<ellipse cx="75" cy="166" rx="40" ry="6" fill="#000" opacity=".35">${a3Smil('opacity', '.35;0', .6, .9)}</ellipse>${pile}<defs>${DE4.bowDefs('de4D')}${DE4.monoDefs('de4D')}</defs>${bowFall}`, f:`${laser}${shade}${leaves}${monoFall}`};
}
