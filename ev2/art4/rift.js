/* === Rift Architect (intern rift) – eingehängt über ev2/art4.py (03.12.) ===
       Bogenschütze nach Nutzervorlage: dunkles, im Riss-Wind wehendes Haar, violett leuchtende Augen, dunkelviolette Rüstung mit leuchtenden
       Kristallsegmenten (Schulterdornen, Brust-Hexagon, Gürtel), Galaxie-Umhang, kristalliner zackiger Bogen mit Energiesehne;
       die linke Hand formt einen schwebenden Kristall mit Runenring, Kristallsplitter schweben um ihn, unter ihm ein Portal-/Galaxie-Ring.
       Ruhe-Moment (2 Fassungen): A Mini-Portal, Kristallpfeil heraus, drehen, zurück, Splitter ordnen sich zum Ring;
       B Kristall teilt sich zum drehenden Sechseck, Runen am Portalrand leuchten reihum.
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
  return {OL, K, GRIP, SX, P, limb, crys, bow, bowDefs, PC:[62, 147]};
})();
(() => {
const {sv, lg, taper} = A3, {OL, P, limb, crys, bow, bowDefs} = RF4, [GX, GY] = RF4.GRIP, [PX, PY] = RF4.PC;
const AR = 'url(#rf4Arm)', AD = 'url(#rf4ArmD)', CR = 'url(#rf4Cr)';
const defs = lg('rf4Arm', '#5e4a86', '#221838') + lg('rf4ArmD', '#3a2c56', '#140e22') + lg('rf4Sk', '#e8c0a4', '#b8866a') + lg('rf4Hair', '#3a2a4e', '#0e0a16') +
  lg('rf4Pant', '#3a2c4a', '#16101e') + lg('rf4Boot', '#3e3058', '#140e1e') + bowDefs('rf4') +
  `<linearGradient id="rf4Cape" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a2a8a"/><stop offset=".6" stop-color="#2a1448"/><stop offset="1" stop-color="#0e0620"/></linearGradient>
  <radialGradient id="rf4Gal" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd0f4"/><stop offset=".18" stop-color="#d86ad8"/><stop offset=".45" stop-color="#5a2ab0"/><stop offset=".8" stop-color="#1a0a3a"/><stop offset="1" stop-color="#08041a"/></radialGradient>
  <radialGradient id="rf4Glow"><stop offset="0" stop-color="#b47cff" stop-opacity=".5"/><stop offset="1" stop-color="#b47cff" stop-opacity="0"/></radialGradient>
  <clipPath id="rf4Clip"><rect x="0" y="${PY}" width="140" height="20"/></clipPath>
  <clipPath id="rf4BowClip"><rect x="-60" y="-80" width="260" height="${PY + 80}"/></clipPath>
  <radialGradient id="rf4Eye" cx=".6" cy=".5" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#e8c8ff"/><stop offset="1" stop-color="#a45aff"/></radialGradient>`;
/* Portal-/Galaxie-Ring am Boden (hinter den Füßen), Vorderkante vor den Stiefeln */
const stars = [[-30, -8], [22, 14], [-12, 26], [34, -18], [-38, 16], [8, -30], [-20, -28], [28, 30]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.8}" fill="#fff" opacity="${i % 2 ? .7 : .9}"/>`).join('');
const galaxy = `<g transform="translate(${PX} ${PY}) scale(1 .22)"><circle r="45" fill="url(#rf4Gal)"/>
    <g opacity=".85"><path d="M0 0 Q14 -26 40 -14 M0 0 Q-14 26 -40 14 M0 0 Q26 14 14 40 M0 0 Q-26 -14 -14 -40" stroke="#e8a8ff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>${stars}
      <animateTransform attributeName="transform" type="rotate" values="0;360" dur="14s" repeatCount="indefinite"/></g>
    <circle r="45" fill="none" stroke="${OL}" stroke-width="12"/><circle r="45" fill="none" stroke="#3a2a52" stroke-width="7"/>
    <circle r="45" fill="none" stroke="#c89aff" stroke-width="3.4" stroke-dasharray="4 9 2 9" opacity=".9"><animateTransform attributeName="transform" type="rotate" values="0;-360" dur="24s" repeatCount="indefinite"/></circle></g>`;
const portalBack = `<g class="rf4-portal"><ellipse cx="${PX}" cy="${PY}" rx="54" ry="15" fill="url(#rf4Glow)"/>${galaxy}
  <ellipse cx="${PX}" cy="${PY}" rx="51" ry="11.2" fill="none" stroke="#8a5ad8" stroke-width=".8" opacity=".5"/></g>`;
/* Vorderteil: untere Hälfte des Portals liegt über den Stiefeln – die Beine stecken im Portal */
const portalFront = `<g class="rf4-portal rf4-portalF"><g clip-path="url(#rf4Clip)">${galaxy}</g>
  <path d="M${PX - 45} ${PY} A45 9.9 0 0 0 ${PX + 45} ${PY}" stroke="#d8b0ff" stroke-width=".8" fill="none" opacity=".5"/>
  <path d="M${PX - 26} ${PY + 1.6} Q${PX} ${PY + 5} ${PX + 26} ${PY + 1.6}" stroke="#ffd0f4" stroke-width="1.2" fill="none" opacity=".35" style="filter:blur(.8px)"/></g>`;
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
const runes = `<g class="rf4-runes">${rune(22, 139, 3.2, 0)}${rune(100, 141, 3.8, -1.6)}${rune(36, 136, 4.2, -2.8)}</g>`;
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
/* Bogen endet an der Portalebene: die untere Spitze taucht ins Portal ein statt darunter herauszuragen */
const body = `${portalBack}${cape}${shards}
<g class="rf4-body"><g class="rf4-sink"><g class="rf4-up">
${legs}${coat}${torso}${pauldron(false)}${pauldron(true)}
${P('M56 63 h10 v8.6 h-10Z', 'url(#rf4Sk)', 1.4)}
${head}${armL}
</g>
<g clip-path="url(#rf4BowClip)"><g class="rf4-bow"><g transform="translate(${GX} ${GY})">${bow('rf4')}</g></g></g>
<g class="rf4-up">${armR}</g></g></g>
${portalFront}${runes}`;
SPEC_ART.rift = sv(body, defs, RF4.K); try { SPEC_ART_BASE.rift = SPEC_ART.rift; } catch(e){}
})();

/* ---------- Ruhe-Momente (zwei Fassungen, Zufall): A = Kristallpfeil aus dem Mini-Portal, B = Kristall-Konstrukt über der Hand ---------- */
const RF4_IDLE = {
  /* A: Handbewegung öffnet links ein Mini-Portal, ein Kristallpfeil gleitet heraus, schwebt über der Hand und dreht sich, fliegt zurück;
        dabei ordnen sich die vier Splitter zu einem Ring um ihn (Runenring blitzt), danach zurück */
  A(h){
    const arm = a3Q(h, '.rf4-armL'), sh = a3Svg(h) && [...a3Svg(h).querySelectorAll('.rf4-shard')], eyes = a3Q(h, '.rf4-eyes'); if(!arm) return null;
    const D = 3800, PX0 = 14, PY0 = 64, HX = 36, HY = 66;
    a3An(arm, 45, 78, [{transform:'none'}, {transform:'rotate(18deg)', offset:.1}, {transform:'rotate(-12deg)', offset:.2}, {transform:'rotate(-6deg)', offset:.3}, {transform:'rotate(-6deg)', offset:.62}, {transform:'rotate(14deg)', offset:.7}, {transform:'none', offset:.82}, {transform:'none'}], D);
    const g = a3Add(h, `<g class="rf4-mp"><ellipse cx="${PX0}" cy="${PY0}" rx="5" ry="12" fill="#08041a" stroke="${RF4.OL}" stroke-width="2.6"/><ellipse cx="${PX0}" cy="${PY0}" rx="5" ry="12" fill="none" stroke="#c89aff" stroke-width="1.4"/>
        <ellipse cx="${PX0}" cy="${PY0}" rx="2.6" ry="8" fill="none" stroke="#e8a8ff" stroke-width=".8" stroke-dasharray="2 3" opacity=".8"/></g>
      <g class="rf4-ca"><path d="M-14 0 H10" stroke="${RF4.OL}" stroke-width="3"/><path d="M-14 0 H10" stroke="#d8b0ff" stroke-width="1.4"/><g transform="translate(13 0) rotate(90)">${RF4.crys('rf4', 4.6, .55)}</g>
        <path d="M-14 0 L-18 -3.4 L-12 -1Z M-14 0 L-18 3.4 L-12 1Z" fill="url(#rf4Cr)" stroke="${RF4.OL}" stroke-width=".7"/></g>`, 'rf4-iA');
    if(g){ const [mp, ca] = g.children;
      a3An(mp, PX0, PY0, [{transform:'scale(0)'}, {transform:'scale(0)', offset:.14}, {transform:'scale(1.15)', offset:.22}, {transform:'scale(1)', offset:.26}, {transform:'scale(1)', offset:.7}, {transform:'scale(1.1)', offset:.74}, {transform:'scale(0)', offset:.82}, {transform:'scale(0)'}], {duration:D, fill:'forwards'});
      ca.style.transformBox = 'view-box'; ca.style.transformOrigin = '0px 0px';
      ca.animate([{transform:`translate(${PX0}px,${PY0}px) scale(.2)`, opacity:0}, {transform:`translate(${PX0}px,${PY0}px) scale(.2)`, opacity:0, offset:.24}, {transform:`translate(${PX0 + 6}px,${PY0}px) scale(.6)`, opacity:1, offset:.28},
        {transform:`translate(${HX}px,${HY}px) scale(1)`, offset:.38}, {transform:`translate(${HX}px,${HY - 2}px) rotate(180deg)`, offset:.48}, {transform:`translate(${HX}px,${HY}px) rotate(360deg)`, offset:.58},
        {transform:`translate(${HX}px,${HY}px) rotate(360deg)`, opacity:1, offset:.62}, {transform:`translate(${PX0 + 4}px,${PY0}px) rotate(360deg) scale(.5)`, opacity:1, offset:.7}, {transform:`translate(${PX0}px,${PY0}px) rotate(360deg) scale(.2)`, opacity:0, offset:.73}, {transform:`translate(${PX0}px,${PY0}px) scale(.2)`, opacity:0}], {duration:D, fill:'forwards', easing:'ease-in-out'});
      ca.style.filter = 'drop-shadow(0 0 1.6px #b47cff)'; a3Kill(g, D + 50);
      a3Later(h, D * .22, () => { const p = a3Pos(h, 62 + (PX0 - 62) * RF4.K, 157 + (PY0 - 157) * RF4.K); AX.sparks(h, ['#e0c8ff', '#b47cff'], 5, {dx:p.dx, dy:p.dy, dist:12, sz:2.6, shape:'glint', dur:380}); }); }
    /* Splitter ordnen sich zum Ring um den Kopf */
    const ring = [[22, 46], [102, 46], [28, 70], [96, 70]], orig = [[20, 54], [112, 30], [12, 112], [117, 126]];
    (sh || []).forEach((s, i) => { const [x, y] = ring[i], [ox, oy] = orig[i]; s.style.transformBox = 'view-box'; s.style.transformOrigin = `${ox}px ${oy}px`;
      s.animate([{transform:'none'}, {transform:'none', offset:.2 + i * .03}, {transform:`translate(${x - ox}px,${y - oy}px) rotate(${i % 2 ? 90 : -90}deg)`, offset:.36 + i * .03, easing:'ease-in-out'}, {transform:`translate(${x - ox}px,${y - oy}px) rotate(${i % 2 ? 90 : -90}deg)`, offset:.76}, {transform:'none', offset:.92}, {transform:'none'}], {duration:D, easing:'ease-in-out'}); });
    const rg = a3Add(h, `<ellipse cx="62" cy="58" rx="40" ry="13" fill="none" stroke="#d8b0ff" stroke-width="1" stroke-dasharray="2 4" style="filter:drop-shadow(0 0 1.4px #b47cff)"/>`, 'rf4-iring');
    if(rg){ rg.animate([{opacity:0}, {opacity:0, offset:.44}, {opacity:.9, offset:.5}, {opacity:.5, offset:.66}, {opacity:0, offset:.76}, {opacity:0}], {duration:D, fill:'forwards'}); a3Kill(rg, D + 50); }
    if(eyes) eyes.animate([{filter:'drop-shadow(0 0 1.6px #b47cff)'}, {filter:'drop-shadow(0 0 3px #c89aff) brightness(1.2)', offset:.45}, {filter:'drop-shadow(0 0 1.6px #b47cff)'}], D);
    return 'warp'; },
  /* B: hebt die Hand, der Kristall teilt sich in sechs Splitter, die sich zum Sechseck ordnen und drehen; Runen leuchten reihum am Portalrand auf, dann fällt alles in den Kristall zurück (Lichtblitz) */
  B(h){
    const arm = a3Q(h, '.rf4-armL'), por = a3Q(h, '.rf4-portal'), orb = a3Q(h, '.rf4-orb'), eyes = a3Q(h, '.rf4-eyes'); if(!arm) return null;
    const D = 3200, [PX, PY] = RF4.PC, OX = 32, OY = 70;
    a3An(arm, 45, 78, [{transform:'none'}, {transform:'translateY(-6px) rotate(-6deg)', offset:.15}, {transform:'translateY(-6px) rotate(-6deg)', offset:.75}, {transform:'none', offset:.9}, {transform:'none'}], D);
    const pts = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3) * 15, Math.sin(i * Math.PI / 3) * 15]);
    const g = a3Add(h, `<g><path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L')}Z" fill="#b47cff" fill-opacity=".12" stroke="#e0c8ff" stroke-width="1.1" opacity=".85"/>
      ${pts.map(([x, y], i) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${i * 60 + 90})">${RF4.crys('rf4', 6)}</g>`).join('')}</g>`, 'rf4-iB');
    if(g){ g.style.filter = 'drop-shadow(0 0 1.8px #b47cff)'; const w = g.firstChild; w.setAttribute('transform', `translate(${OX} ${OY - 10})`);
      const inner = document.createElementNS(A3NS, 'g'); while(w.firstChild) inner.appendChild(w.firstChild); w.appendChild(inner);
      inner.style.transformBox = 'fill-box'; inner.style.transformOrigin = '50% 50%';
      inner.animate([{transform:'translateY(10px) scale(0) rotate(0deg)', opacity:0}, {transform:'translateY(10px) scale(0) rotate(0deg)', opacity:0, offset:.12}, {transform:'scale(1.1) rotate(80deg)', opacity:1, offset:.3},
        {transform:'scale(1) rotate(200deg)', opacity:1, offset:.76}, {transform:'translateY(10px) scale(0) rotate(300deg)', opacity:1, offset:.86}, {transform:'translateY(10px) scale(0) rotate(300deg)', opacity:0}], {duration:D, fill:'forwards', easing:'ease-in-out'});
      a3Kill(g, D + 50); }
    if(orb) orb.animate([{opacity:1}, {opacity:1, offset:.12}, {opacity:.15, offset:.2}, {opacity:.15, offset:.8}, {opacity:1, offset:.86}, {opacity:1}], D);
    a3Later(h, D * .86, () => { const p = a3Pos(h, 62 + (OX - 62) * RF4.K, 157 + (OY - 157) * RF4.K); AX.ring(h, '#e0c8ff', 16, {dx:p.dx, dy:p.dy, dur:300}); AX.sparks(h, ['#f4e8ff', '#b47cff'], 6, {dx:p.dx, dy:p.dy, dist:14, sz:2.6, shape:'glint', dur:380}); });
    /* Runen reihum am Portalrand */
    const rn = a3Add(h, [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI * (.05 + i * .18), x = PX - Math.cos(a) * 42, y = PY + Math.sin(a) * 8.6;
      return `<path d="M${x.toFixed(1)} ${(y - 3).toFixed(1)} V${(y + 3).toFixed(1)} M${x.toFixed(1)} ${(y - 1).toFixed(1)} l2.4 -2 M${x.toFixed(1)} ${(y + 1).toFixed(1)} l-2.4 -2" stroke="#f4e8ff" stroke-width="1" fill="none" opacity="0" style="filter:drop-shadow(0 0 1.6px #b47cff)"/>`; }).join(''), 'rf4-iruns');
    if(rn){ [...rn.children].forEach((c, i) => c.animate([{opacity:0}, {opacity:0, offset:.2 + i * .07}, {opacity:1, offset:.24 + i * .07}, {opacity:.3, offset:.4 + i * .07}, {opacity:0, offset:Math.min(.98, .55 + i * .07)}, {opacity:0}], {duration:D, fill:'forwards'})); a3Kill(rn, D + 50); }
    if(por) a3An(por, PX, PY, [{transform:'none', filter:'none'}, {transform:'none', filter:'none', offset:.2}, {transform:'scale(1.04)', filter:'brightness(1.4)', offset:.5}, {transform:'scale(1.1)', filter:'brightness(1.8)', offset:.86}, {transform:'none', filter:'none'}], D);
    if(eyes) eyes.animate([{filter:'drop-shadow(0 0 1.6px #b47cff)'}, {filter:'drop-shadow(0 0 3px #c89aff) brightness(1.2)', offset:.5}, {filter:'drop-shadow(0 0 1.6px #b47cff)'}], D);
    return 'warp'; }
};
IDLE.rift = h => RF4_IDLE[Math.random() < .5 ? 'A' : 'B'](h);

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
