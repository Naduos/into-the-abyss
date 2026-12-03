/* === Rift Architect (intern rift) – ENTWURF 03.12., noch NICHT eingehängt ===
       Bogenschütze nach Nutzervorlage: dunkles, im Riss-Wind wehendes Haar, violett leuchtende Augen, dunkelviolette Rüstung mit leuchtenden
       Kristallsegmenten (Schulterdornen, Brust-Hexagon, Gürtel), Galaxie-Umhang, kristalliner zackiger Bogen mit Energiesehne;
       die linke Hand formt einen schwebenden Kristall mit Runenring, Kristallsplitter schweben um ihn, unter ihm ein Portal-/Galaxie-Ring.
       Ruhe-Moment: Splitter kreisen um ihn, der Portalring pulsiert, über der Hand blitzt eine große Rune auf.
       Tod: wird ins eigene Portal gesogen (Splitter fliegen hinein), Kristalle zerspringen nach außen, das Portal implodiert; eine schwache Rune bleibt am Boden. === */
const RF4 = (() => {
  const OL = '#0a0612', K = 1.08, GRIP = [99, 98], SX = -8;
  const P = (d, fill, sw = 2, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* Kristall (Raute) bei (0,0), Höhe h */
  const crys = (id, h = 8, w = .42) => `<path d="M0 ${-h} L${h * w} ${-h * .2} L0 ${h} L${-h * w} ${-h * .2}Z" fill="url(#${id}Cr)" stroke="${OL}" stroke-width="1"/><path d="M0 ${-h} L0 ${h} M${-h * w} ${-h * .2} L${h * w} ${-h * .2}" stroke="#f4e8ff" stroke-width=".5" opacity=".45"/>`;
  /* Kristallbogen, Griff = (0,0); Sehne = Energiestrahl bei x = SX */
  const bow = (id) => {
    const f = (s, d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${x} ${(+y * s).toFixed(1)}`);
    const lim = s => `<path d="${f(s, 'M0 -9 L7 -20 L5 -31 L9 -40 L2 -48 L-8 -55')}" stroke="${OL}" stroke-width="5.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${f(s, 'M0 -9 L7 -20 L5 -31 L9 -40 L2 -48 L-8 -55')}" stroke="url(#${id}Fr)" stroke-width="3.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
      ${P(f(s, 'M7 -20 L16 -26 L5 -31Z'), `url(#${id}Cr)`, 1.1)}${P(f(s, 'M9 -40 L19 -45 L6 -45.6Z'), `url(#${id}Cr)`, 1.1)}${P(f(s, 'M-8 -55 L-7.4 -64 L-3 -53.4Z'), `url(#${id}Cr)`, 1.1)}${P(f(s, 'M2 -48 L6 -54 L-.6 -50Z'), `url(#${id}Cr)`, 1)}
      <path d="${f(s, 'M8.6 -22.6 L12.6 -25.4 M10.6 -41.4 L15.4 -43.8')}" stroke="#f4e8ff" stroke-width=".6" opacity=".5"/>`;
    return `<path class="rf4-strG" d="M${SX} -55 L${SX} 55" stroke="#b47cff" stroke-width="3" opacity=".4" style="filter:blur(1px)"><animate attributeName="opacity" values=".4;.22;.4" dur="1.8s" repeatCount="indefinite"/></path>
      <path class="rf4-str" d="M${SX} -55 L${SX} 55" stroke="#f0e0ff" stroke-width=".9"/>
      ${lim(1)}${lim(-1)}
      <rect x="-3.4" y="-10" width="6.8" height="20" rx="2" fill="url(#${id}Fr)" stroke="${OL}" stroke-width="1.4"/>
      <g transform="translate(0 0)">${crys(id, 5.4, .55)}</g>`; };
  const bowDefs = id => A3.lg(id + 'Fr', '#4a3a66', '#160e24', false) + A3.lg(id + 'Cr', '#ecd4ff', '#7a3ae0');
  return {OL, K, GRIP, SX, P, limb, crys, bow, bowDefs, PC:[62, 154]};
})();
(() => {
const {sv, lg, taper} = A3, {OL, P, limb, crys, bow, bowDefs} = RF4, [GX, GY] = RF4.GRIP, [PX, PY] = RF4.PC;
const AR = 'url(#rf4Arm)', AD = 'url(#rf4ArmD)', CR = 'url(#rf4Cr)';
const defs = lg('rf4Arm', '#5e4a86', '#221838') + lg('rf4ArmD', '#3a2c56', '#140e22') + lg('rf4Sk', '#e8c0a4', '#b8866a') + lg('rf4Hair', '#3a2a4e', '#0e0a16') +
  lg('rf4Pant', '#3a2c4a', '#16101e') + lg('rf4Boot', '#3e3058', '#140e1e') + bowDefs('rf4') +
  `<linearGradient id="rf4Cape" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a2a8a"/><stop offset=".6" stop-color="#2a1448"/><stop offset="1" stop-color="#0e0620"/></linearGradient>
  <radialGradient id="rf4Gal" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd0f4"/><stop offset=".18" stop-color="#d86ad8"/><stop offset=".45" stop-color="#5a2ab0"/><stop offset=".8" stop-color="#1a0a3a"/><stop offset="1" stop-color="#08041a"/></radialGradient>
  <radialGradient id="rf4Glow"><stop offset="0" stop-color="#b47cff" stop-opacity=".5"/><stop offset="1" stop-color="#b47cff" stop-opacity="0"/></radialGradient>
  <radialGradient id="rf4Eye" cx=".6" cy=".5" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e8c8ff"/><stop offset="1" stop-color="#a45aff"/></radialGradient>`;
/* Portal-/Galaxie-Ring am Boden (hinter den Füßen), Vorderkante vor den Stiefeln */
const stars = [[-30, -8], [22, 14], [-12, 26], [34, -18], [-38, 16], [8, -30], [-20, -28], [28, 30]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.8}" fill="#fff" opacity="${i % 2 ? .7 : .9}"/>`).join('');
const portalBack = `<g class="rf4-portal"><ellipse cx="${PX}" cy="${PY}" rx="54" ry="15" fill="url(#rf4Glow)"/>
  <g transform="translate(${PX} ${PY}) scale(1 .22)"><circle r="45" fill="url(#rf4Gal)"/>
    <g opacity=".85"><path d="M0 0 Q14 -26 40 -14 M0 0 Q-14 26 -40 14 M0 0 Q26 14 14 40 M0 0 Q-26 -14 -14 -40" stroke="#e8a8ff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>${stars}
      <animateTransform attributeName="transform" type="rotate" values="0;360" dur="14s" repeatCount="indefinite"/></g>
    <circle r="45" fill="none" stroke="${OL}" stroke-width="12"/><circle r="45" fill="none" stroke="#3a2a52" stroke-width="7"/>
    <circle r="45" fill="none" stroke="#c89aff" stroke-width="3.4" stroke-dasharray="4 9 2 9" opacity=".9"><animateTransform attributeName="transform" type="rotate" values="0;-360" dur="24s" repeatCount="indefinite"/></circle>
    <circle r="51" fill="none" stroke="#8a5ad8" stroke-width="1.6" opacity=".5"/></g></g>`;
const portalFront = `<g class="rf4-portal rf4-portalF"><path d="M${PX - 45} ${PY} A45 9.9 0 0 0 ${PX + 45} ${PY}" stroke="${OL}" stroke-width="3.4" fill="none"/><path d="M${PX - 45} ${PY} A45 9.9 0 0 0 ${PX + 45} ${PY}" stroke="#3a2a52" stroke-width="2" fill="none"/>
  <path d="M${PX - 45} ${PY} A45 9.9 0 0 0 ${PX + 45} ${PY}" stroke="#d8b0ff" stroke-width="1" fill="none" stroke-dasharray="3 7" opacity=".8"/></g>`;
/* Galaxie-Umhang hinten, weht nach links */
const capeStars = [[30, 116], [40, 132], [24, 138], [50, 120], [36, 100], [58, 140], [18, 128]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? .7 : 1.1}" fill="#f0e0ff" opacity=".8"/>`).join('');
const cape = `<g class="rf4-cape"><path d="M47 75 Q34 92 26 112 Q18 130 12 142 Q24 140 32 145 Q42 140 50 146 Q62 142 72 146 Q82 140 86 132 Q86 110 78 75Z" fill="url(#rf4Cape)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
  ${capeStars}<path d="M40 96 Q32 114 26 130" stroke="#b47cff" stroke-width=".8" fill="none" opacity=".35"/></g>`;
/* schwebende Kristallsplitter */
const shard = (i, x, y, h, dur, beg, r) => `<g class="rf4-shard rf4-s${i}" style="--dx:${(PX - x).toFixed(0)}px;--dy:${(PY - 4 - y).toFixed(0)}px"><g transform="translate(${x} ${y}) rotate(${r})"><g>${crys('rf4', h)}
  <animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="${dur}s" begin="${beg}s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/></g></g></g>`;
const shards = shard(1, 20, 54, 6, 3.4, 0, -14) + shard(2, 112, 30, 5, 4, -1.4, 18) + shard(3, 12, 112, 5, 3.7, -2.2, 10) + shard(4, 117, 126, 4.4, 3.2, -.8, -20);
/* Runen über dem Portalrand */
const rune = (x, y, d, b) => `<path d="M${x} ${y - 3} V${y + 3} M${x} ${y - 1} L${x + 2.4} ${y - 3} M${x} ${y + 1} L${x - 2.4} ${y - 1}" stroke="#e0c8ff" stroke-width=".9" fill="none" opacity="0" style="filter:drop-shadow(0 0 1.2px #b47cff)"><animate attributeName="opacity" values="0;.85;0" dur="${d}s" begin="${b}s" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -8" dur="${d}s" begin="${b}s" repeatCount="indefinite"/></path>`;
const runes = `<g class="rf4-runes">${rune(24, 146, 3.2, 0)}${rune(98, 148, 3.8, -1.6)}${rune(40, 142, 4.2, -2.8)}</g>`;
const legs = `${limb('M53 120 L50 144', 9.5, 'url(#rf4Pant)')}${limb('M70 120 L73 144', 9.5, 'url(#rf4Pant)')}
  ${P('M43 136 H56 L57 156 H39 Q38 146 43 136Z', 'url(#rf4Boot)', 1.8)}${P('M66 136 H79 Q82 146 84 156 H65Z', 'url(#rf4Boot)', 1.8)}
  ${P('M45 131 L50.4 126 L56 131 L55 140 L46 140Z', AR, 1.4)}${P('M67 131 L72.6 126 L78 131 L77.6 140 L67.6 140Z', AR, 1.4)}
  <g transform="translate(50.4 134)">${crys('rf4', 3.6, .6)}</g><g transform="translate(72.6 134)">${crys('rf4', 3.6, .6)}</g>`;
/* Mantelschöße vorn geteilt */
const coat = `${P('M45 106 Q42 124 38 140 L48 142 Q51 126 54 108Z', AR, 1.6)}${P('M78 106 Q81 124 85 140 L75 142 Q72 126 69 108Z', AR, 1.6)}
  <path d="M40 137 L47.6 139 M83 137 L75.4 139" stroke="#b47cff" stroke-width="1" opacity=".7"/>`;
const pauldron = (m) => { const f = d => m ? d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${(123 - +x).toFixed(1)} ${y}`) : d;
  return `${P(f('M44 70 L41 58 L47.6 67Z'), CR, 1.1)}${P(f('M49 68.6 L48 61 L52.4 67.6Z'), CR, 1)}
    ${P(f('M37.4 87 Q37.4 80 43.6 80.4 L49.6 83 L46.8 91 Q40.6 92 37.4 87Z'), AD, 1.5)}${P(f('M37.6 82.4 Q36.6 72.6 46 69.4 Q52.4 68.4 54.6 73 L50.6 82.6 Q44 85.6 37.6 82.4Z'), AR, 1.7)}
    ${P(f('M41 78 L45.4 73.4 L49.4 78 L45.4 81Z'), CR, 1)}<path d="${f('M39 82 Q44.4 84.8 50 82')}" stroke="#b47cff" stroke-width="1" fill="none" opacity=".7"/>`; };
const torso = `${P('M45 72 Q61 66 78 72 L80 86 Q77 96 78 108 L45 108 Q46 96 43 86Z', AR, 2)}
  ${P('M49 77 Q61.5 72.6 74 77 L73 94 Q61.5 99.6 50 94Z', AD, 1.4)}
  <path d="M51 80 L56 84 M72 80 L67 84 M52 91 L57 88.6 M71 91 L66 88.6" stroke="#b47cff" stroke-width=".9" opacity=".75"/>
  <g class="rf4-core">${P('M61.5 78.6 L67.4 82.4 L67.4 89.6 L61.5 93.4 L55.6 89.6 L55.6 82.4Z', CR, 1.3)}<path d="M61.5 78.6 V93.4 M55.6 82.4 L67.4 89.6 M67.4 82.4 L55.6 89.6" stroke="#f4e8ff" stroke-width=".5" opacity=".45"/></g>
  <path d="M44.6 106.4 H78.6" stroke="${OL}" stroke-width="5.8"/><path d="M44.6 106.4 H78.6" stroke="${AD}" stroke-width="3.6"/>
  <g transform="translate(61.6 106.4)">${crys('rf4', 4.4, .7)}</g>
  ${P('M51 71 Q61.5 64.4 72 71 L73 76.6 Q61.5 71.6 50 76.6Z', AD, 1.5)}`;
/* linke Hand formt einen schwebenden Kristall mit Runenring */
const armL = `<g class="rf4-armL">${limb('M45 78 Q39 90 40.6 100.6', 8.5, AR)}${limb('M40.6 100.6 Q36 96 33.6 90.6', 8.2, AR)}
  ${P('M33 98 Q35.4 92.6 40.4 92.6 L43 100 Q39.4 104 35.6 103Z', AD, 1.4)}<path d="M35 97.6 L41 96.6" stroke="#b47cff" stroke-width=".9" opacity=".7"/>
  <ellipse cx="32.6" cy="88.6" rx="5" ry="4.2" fill="url(#rf4Sk)" stroke="${OL}" stroke-width="1.5"/><path d="M28.6 87.4 Q31 85.4 34 86 M30.6 85 Q33 83.6 36 84.6" stroke="${OL}" stroke-width=".8" fill="none"/>
  <g class="rf4-orb"><ellipse cx="32" cy="76" rx="9" ry="9" fill="url(#rf4Glow)"/>
    <g transform="translate(32 76)"><g>${crys('rf4', 6.4, .5)}<animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="2.6s" repeatCount="indefinite"/></g></g>
    <g transform="translate(32 79) scale(1 .3)"><circle r="9" fill="none" stroke="#d8b0ff" stroke-width="1.6" stroke-dasharray="2 3 5 3" opacity=".85"><animateTransform attributeName="transform" type="rotate" values="0;360" dur="5s" repeatCount="indefinite"/></circle></g></g></g>`;
const armR = `<g class="rf4-armR">${limb('M78 77 L89 88.5', 8.5, AR)}${limb('M89 88.5 L97 96', 8.5, AR)}
  ${P('M87.6 87 Q92 84 96.4 88 L100 96 Q96 99.6 92 97Z', AD, 1.5)}<path d="M89 89.6 L96.4 89" stroke="#b47cff" stroke-width=".9" opacity=".7"/>
  <circle cx="${GX}" cy="${GY}" r="5" fill="${AD}" stroke="${OL}" stroke-width="1.5"/><path d="M${GX - 3.4} ${GY + .6} H${GX + 2.6} M${GX - 3.2} ${GY + 2.8} H${GX + 2.2}" stroke="${OL}" stroke-width=".8"/></g>`;
const lock = (p0, p1, p2, w, p3) => `<path d="${taper(p0, p1, p2, w, .6, p3)}" fill="url(#rf4Hair)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`;
const head = `<g class="rf4-head">
  <g class="rf4-hairB"><g>${lock([55, 40], [44, 36], [36, 46], 10, [26, 52])}${lock([50, 46], [40, 50], [36, 60], 8, [28, 64])}${lock([50, 54], [44, 62], [44, 70], 6, [38, 74])}
    <animateTransform attributeName="transform" type="rotate" values="0 50 46;-2.5 50 46;1 50 46;0 50 46" dur="3s" repeatCount="indefinite"/></g></g>
  <path d="M47 47 Q46 32 61 31 Q75 32 75 47 Q75.4 58 69.4 64.6 Q62 70 54.6 64.6 Q47 58 47 47Z" fill="url(#rf4Sk)" stroke="${OL}" stroke-width="2"/>
  <path d="M74 51 Q75.6 49 77 51 Q77 55.4 74.6 56.4" fill="url(#rf4Sk)" stroke="${OL}" stroke-width="1.3"/>
  <path d="M50.6 46.6 Q54.2 44.4 57.8 46.6 M64.2 46.6 Q67.8 44.4 71.4 46.6" stroke="#1a1020" stroke-width="1.9" fill="none" stroke-linecap="round"/>
  <g class="rf4-eyes" style="filter:drop-shadow(0 0 1.6px #b47cff)"><path d="M51.4 51.4 Q54.2 48.6 57.2 51 Q54.4 53.6 51.4 51.4Z M64.4 51 Q67.4 48.6 70.4 51.4 Q67.4 53.6 64.4 51Z" fill="url(#rf4Eye)"/></g>
  <path d="M51.2 50.8 Q54.2 48 57.4 50.4 M64.2 50.4 Q67.4 48 70.6 50.8" stroke="${OL}" stroke-width="1" fill="none" stroke-linecap="round"/>
  <path d="M61.4 52 Q60.4 57.4 62 58.6 Q63.2 59 63.6 58.2" stroke="#9a6450" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  <path d="M57.6 62 Q61.4 61.2 65 62" stroke="#6a3a3a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  <path d="M55 64.6 Q61.6 67.4 68.4 64.6" stroke="#9a6a58" stroke-width=".8" fill="none" opacity=".5"/>
  <path d="M46.6 50 Q43.4 35 52 30.6 Q61 26.6 70 30 Q78 33.6 76 46 Q73 39 67 37.6 Q66 41.6 62 43 Q62.6 39.6 60.6 38 Q56 41.6 51 41.4 Q48.4 44.6 46.6 50Z" fill="url(#rf4Hair)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M52 33.4 Q57 31 62 31.6 M67 37.6 Q71 36 74 38" stroke="#7a5a9a" stroke-width=".8" fill="none" opacity=".55"/>
</g>`;
const body = `${portalBack}${cape}${shards}
<g class="rf4-body"><g class="rf4-sink"><g class="rf4-up">
${legs}${coat}${torso}${pauldron(false)}${pauldron(true)}
${P('M56 63 h10 v8.6 h-10Z', 'url(#rf4Sk)', 1.4)}
${head}${armL}
</g>
<g class="rf4-bow"><g transform="translate(${GX} ${GY})">${bow('rf4')}</g></g>
<g class="rf4-up">${armR}</g></g></g>
${portalFront}${runes}`;
SPEC_ART.rift = sv(body, defs, RF4.K); try { SPEC_ART_BASE.rift = SPEC_ART.rift; } catch(e){}
})();

/* ---------- Ruhe-Moment: fünf Splitter kreisen um ihn (hinten blasser), der Portalring pulsiert, über der Hand blitzt eine große Rune auf ---------- */
IDLE.rift = function(h){
  const por = a3Q(h, '.rf4-portal'), orb = a3Q(h, '.rf4-orb'), eyes = a3Q(h, '.rf4-eyes'), core = a3Q(h, '.rf4-core'); if(!por) return null;
  const D = 3000, [PX, PY] = RF4.PC;
  a3An(por, PX, PY, [{transform:'none', filter:'none'}, {transform:'scale(1.06)', filter:'brightness(1.5)', offset:.25}, {transform:'scale(1)', filter:'brightness(1.1)', offset:.45}, {transform:'scale(1.06)', filter:'brightness(1.5)', offset:.62}, {transform:'none', filter:'none'}], D);
  if(eyes) eyes.animate([{filter:'drop-shadow(0 0 1.6px #b47cff)'}, {filter:'drop-shadow(0 0 3px #c89aff) brightness(1.2)', offset:.5}, {filter:'drop-shadow(0 0 1.6px #b47cff)'}], D);
  if(core) core.animate([{filter:'none'}, {filter:'brightness(1.5)', offset:.5}, {filter:'none'}], D);
  if(orb) a3An(orb, 32, 78, [{transform:'none'}, {transform:'translateY(-4px) scale(1.15)', offset:.45}, {transform:'translateY(-4px) scale(1.15)', offset:.6}, {transform:'none'}], D);
  /* kreisende Splitter */
  const g = a3Add(h, [0, 1, 2, 3, 4].map(i => `<g><g transform="scale(.8)">${RF4.crys('rf4', 5)}</g></g>`).join(''), 'rf4-orbit');
  if(g){ const it = [...g.children]; a3Frames(h, D, t => { const e = t < .15 ? a3Ease(t / .15) : t > .85 ? a3Ease((1 - t) / .15) : 1;
      it.forEach((c, i) => { const a = t * Math.PI * 4 + i * Math.PI * 2 / 5, x = 62 + Math.cos(a) * 50 * e, y = 100 + Math.sin(a) * 14 * e - (1 - e) * 10, back = Math.sin(a) < 0;
        c.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 57).toFixed(0)})`); c.setAttribute('opacity', (e * (back ? .45 : 1)).toFixed(2)); }); }, () => g.remove()); }
  /* große Rune über der Hand */
  a3Later(h, D * .42, () => { const r = a3Add(h, `<g transform="translate(32 62)"><circle r="9" fill="none" stroke="#d8b0ff" stroke-width="1.2" opacity=".8"/><path d="M0 -7 V7 M0 -3 L5 -7 M0 1 L-5 -3 M0 4 L4 7" stroke="#f4e8ff" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>`, 'rf4-rune');
    if(r){ r.style.filter = 'drop-shadow(0 0 2px #b47cff)'; a3An(r, 32, 62, [{transform:'scale(.3)', opacity:0}, {transform:'scale(1.1)', opacity:1, offset:.2}, {transform:'scale(1)', opacity:1, offset:.6}, {transform:'scale(1.4)', opacity:0}], {duration:1100, fill:'forwards'}); a3Kill(r, 1150); } });
  return 'warp'; };

/* ---------- Tod: das Portal flammt auf, Splitter fliegen hinein, er wird gestaucht und hineingesogen; Kristalle zerspringen nach außen,
             das Portal implodiert zu einem Punkt, eine schwache Rune bleibt am Boden ---------- */
DEATH_STYLE.rift = 'a4rift';
{ const K = RF4.K, OL = RF4.OL, rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const [cx, cy] = a3P(RF4.PC[0], RF4.PC[1], K);
  /* Sog-Spiralen */
  let swirl = '';
  for(let i = 0; i < 9; i++){ const a0 = i / 9 * Math.PI * 2, r0 = 34 + rnd(i, 1) * 22, b = .1 + rnd(i, 2) * .7, d = .8;
    const pts = [...Array(7)].map((_, j) => { const t = j / 6, r = r0 * (1 - t), a = a0 + t * 2.2; return `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r * .32 - (1 - t) * 30 * rnd(i, 3)).toFixed(1)}`; });
    swirl += `<path d="M${pts.join(' L')}" stroke="${i % 2 ? '#e0c8ff' : '#b47cff'}" stroke-width="1.4" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="26 100" stroke-dashoffset="26" opacity="0">${a3Smil('opacity', '0;.9;0', d, b)}${a3Smil('stroke-dashoffset', '26;-100', d, b)}</path>`; }
  /* Kristalle zerspringen nach außen (aus dem Portal) */
  const SH = 1.32;
  let burst = '';
  for(let i = 0; i < 16; i++){ const a = -Math.PI * (.08 + rnd(i, 4) * .84), sp = 22 + rnd(i, 5) * 34, ex = cx + Math.cos(a) * sp * 1.3, ey = cy + Math.sin(a) * sp, fy = cy + 4 + rnd(i, 6) * 6, d = .7 + rnd(i, 7) * .3, h = 2.4 + rnd(i, 8) * 2.4, keep = i % 5 === 0;
    burst += `<g opacity="0" transform="translate(${cx} ${cy})">${a3Smil('opacity', keep ? '0;1;1' : '0;1;1;0', d, SH, keep ? ' keyTimes="0;.05;1"' : ' keyTimes="0;.05;.7;1"')}${a3SmilT('translate', `${cx} ${cy - 2};${ex.toFixed(1)} ${ey.toFixed(1)};${(ex + Math.cos(a) * 6).toFixed(1)} ${fy.toFixed(1)}`, d, SH, ' keyTimes="0;.45;1" calcMode="spline" keySplines=".2 .6 .4 1;.6 0 .9 .5"')}<g>${RF4.crys('rf4D', h)}${a3SmilT('rotate', `0;${((rnd(i, 9) - .5) * 600).toFixed(0)}`, d, SH)}</g></g>`; }
  const flash = `<ellipse cx="${cx}" cy="${cy - 4}" rx="10" ry="6" fill="#f4e8ff" opacity="0" style="filter:blur(2px)">${a3Smil('opacity', '0;.85;0', .45, SH - .05)}${a3Smil('rx', '6;40', .45, SH - .05)}${a3Smil('ry', '4;16', .45, SH - .05)}</ellipse>
    <path d="M${cx} ${cy - 9} l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2Z" fill="#fff" opacity="0">${a3Smil('opacity', '0;1;0', .5, 1.95)}</path>`;
  /* verbleibende Rune am Boden (glimmt schwach) */
  const mark = `<g opacity="0">${a3Smil('opacity', '0;.85;.4', 1.4, 2)}<g transform="translate(${cx} ${cy + 1}) scale(1 .3)"><circle r="14" fill="none" stroke="#b47cff" stroke-width="2.4" stroke-dasharray="3 4"/><path d="M0 -9 V9 M0 -3 L6 -8 M0 3 L-6 -2" stroke="#d8b0ff" stroke-width="2.4" fill="none"/></g>
    <animate attributeName="opacity" values=".4;.6;.4" dur="2.8s" begin="3.4s" repeatCount="indefinite"/></g>`;
  DEATH_PROPS.a4rift = {b:`<defs>${RF4.bowDefs('rf4D')}</defs>${mark}`, f:`${swirl}${burst}${flash}`};
}
