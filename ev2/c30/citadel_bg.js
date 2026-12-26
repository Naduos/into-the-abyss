/* ===== CITADEL (06.12.) Kampf-Hintergrund + Boden: aus tools/biome_draft/citadel/citadel_bg.js (Stand 78790ed) ===== */
/* ===================== ENTWURF: Biom „The Clockwork Citadel“ – Kampfhintergrund =====================
   Nicht eingebaut. Für den Einbau: Inhalt als Modul in ev2/c30/ übernehmen (BIOME_BG/BIOME_FLOOR erweitern, CSS in den Stilblock).
   Aufbau wie night/forest/mountain/desert: Himmel → Wolken → ferne Skyline → Dunst → Mittelebene → Vordergrund → Partikel.
   Landschaft steht still (plx), bewegt sind nur Zahnräder, Zeiger, Dampf, Funken und Wolken. Alle Animationen SMIL wie im Rest. */
const CIT = {
  O:'#1c1014',                                                     // dunkle Kontur
  br:['#ffe08a', '#e0a845', '#a8702c', '#5e3a18'],                 // Messing hell → dunkel
  cu:['#f4a070', '#d0703e', '#8a4224', '#4a2014'],                 // Kupfer
};
/* Zahnrad als Pfad um (0,0): n Zähne, Radius r, Zahnhöhe th */
const citGearD = (r, n, th) => {
  let d = '';
  for(let i = 0; i < n; i++){
    const a = i / n * Math.PI * 2, w = Math.PI / n, p = (rr, aa) => `${(Math.cos(aa) * rr).toFixed(1)} ${(Math.sin(aa) * rr).toFixed(1)}`;
    d += `${i ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r + th, a - w * .38)}L${p(r + th, a + w * .38)}L${p(r, a + w * .55)}`;
  }
  return d + 'Z';
};
/* Zahnrad mit Speichenlöchern, Nabe, Glanz. spin: Sekunden pro Umdrehung (0 = steht), dir ±1 */
function citGear(x, y, r, n, cols, spin, dir = 1, o = {}){
  const [hi, mid, dk] = cols, th = o.th || Math.max(4, r * .16), holes = o.holes ?? (r > 26 ? 5 : 0), sw = o.sw || Math.max(1.5, Math.min(3, r / 16));
  const hole = Array.from({length:holes}, (_, i) => { const a = i / holes * Math.PI * 2; return `<circle cx="${(Math.cos(a) * r * .55).toFixed(1)}" cy="${(Math.sin(a) * r * .55).toFixed(1)}" r="${(r * .2).toFixed(1)}" fill="${o.hole || dk}" stroke="${CIT.O}" stroke-width="${sw * .7}"/>`; }).join('');
  const rot = spin ? `<animateTransform attributeName="transform" type="rotate" from="0" to="${dir * 360}" dur="${spin}s" repeatCount="indefinite"/>` : '';
  return `<g transform="translate(${x} ${y})"><g>${rot}
    <path d="${citGearD(r, n, th)}" fill="${mid}" stroke="${CIT.O}" stroke-width="${sw}" stroke-linejoin="round"/>
    <circle r="${(r * .86).toFixed(1)}" fill="none" stroke="${dk}" stroke-width="${(sw * .9).toFixed(1)}" opacity=".7"/>${hole}
    <circle r="${(r * .22).toFixed(1)}" fill="${hi}" stroke="${CIT.O}" stroke-width="${sw}"/><circle r="${(r * .08).toFixed(1)}" fill="${CIT.O}"/>
    ${o.noShine ? '' : `<path d="M${(-r * .7).toFixed(1)} ${(-r * .38).toFixed(1)}A${r * .8} ${r * .8} 0 0 1 ${(-r * .2).toFixed(1)} ${(-r * .78).toFixed(1)}" fill="none" stroke="#fff3c8" stroke-opacity=".22" stroke-width="${(sw * .9).toFixed(1)}" stroke-linecap="round"/>`}
  </g></g>`;
}
/* Dampfwölkchen: steigen aus (x,y), wachsen, verblassen */
const citSteam = (x, y, n = 3, s = 1, dur = 4.2, col = '#e8dcd0', b0 = 0) => Array.from({length:n}, (_, i) => {
  const d = dur + (i % 2) * .6, b = b0 + i * d / n;
  return `<circle cx="${x}" cy="${y}" r="${4 * s}" fill="${col}" opacity="0">
    <animate attributeName="cy" values="${y};${y - 70 * s}" dur="${d}s" begin="-${b.toFixed(2)}s" repeatCount="indefinite"/>
    <animate attributeName="cx" values="${x};${x + 8 * s};${x + 22 * s}" dur="${d}s" begin="-${b.toFixed(2)}s" repeatCount="indefinite"/>
    <animate attributeName="r" values="${4 * s};${11 * s};${17 * s}" dur="${d}s" begin="-${b.toFixed(2)}s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;.5;.28;0" dur="${d}s" begin="-${b.toFixed(2)}s" repeatCount="indefinite"/></circle>`;
}).join('');
/* Uhrturm-Silhouette (Fuß bei y), mit kleinem Zifferblatt */
const citTower = (x, y, w, h, col, face, roof = 'spire', win = '') => {
  const t = y - h, fr = w * .32;
  const top = roof === 'spire' ? `<path d="M${x - w * .62} ${t}L${x} ${t - w * 1.3}L${x + w * .62} ${t}Z" fill="${col}"/><path d="M${x} ${t - w * 1.3}V${t - w * 1.7}" stroke="${col}" stroke-width="3"/>`
    : roof === 'dome' ? `<path d="M${x - w * .58} ${t}A${w * .58} ${w * .58} 0 0 1 ${x + w * .58} ${t}Z" fill="${col}"/><rect x="${x - 2}" y="${t - w * .58 - 14}" width="4" height="16" fill="${col}"/>`
    : `<path d="M${x - w * .6} ${t}H${x + w * .6}L${x + w * .44} ${t - 10}H${x - w * .44}Z" fill="${col}"/>`;
  return `<rect x="${x - w / 2}" y="${t}" width="${w}" height="${h}" fill="${col}"/><rect x="${x - w * .58}" y="${t - 4}" width="${w * 1.16}" height="7" fill="${col}"/>${top}
    ${face ? `<circle cx="${x}" cy="${t + fr + 8}" r="${fr}" data-lt="face" fill="${face}" opacity=".75"/><path d="M${x} ${t + fr + 8}v${-fr * .7}M${x} ${t + fr + 8}l${fr * .5} ${fr * .2}" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/>` : ''}${win}`;
};
/* warme Fensterchen mit leisem Flackern */
const citWins = (x, y, cols, rows, gap = 11, c = '#ffc35a', seed = 1) => {
  let s = '';
  for(let r = 0; r < rows; r++) for(let k = 0; k < cols; k++){ const v = (r * 7 + k * 13 + seed * 5) % 9; if(v > 4) continue;
    s += `<rect x="${x + k * gap}" y="${y + r * 14}" width="4" height="6" rx="1" data-lt="win" fill="${c}" opacity="${v < 2 ? .9 : .55}">${v === 0 ? `<animate attributeName="opacity" values=".9;.45;.9" dur="${3 + seed % 3}s" repeatCount="indefinite"/>` : ''}</rect>`; }
  return s;
};
/* Messingbrücke zwischen zwei Turmwänden (x0 = rechte Wand des linken Turms, x1 = linke Wand des rechten Turms), Fahrbahn auf Höhe y.
   Fachwerk-Fahrbahn, darunter ein tragender Bogen, der tief an beiden Türmen ansetzt (Kämpfer auf Konsolen) und Ständer zur Fahrbahn. */
const citBridge = (x0, x1, y, col, lt, dk) => {
  const w = x1 - x0, n = Math.round(w / 34), seg = w / n, ys = y + 44, cy = y + 6 - (ys - y - 6);   // Bogenscheitel berührt die Fahrbahn
  let truss = '';
  for(let i = 0; i < n; i++){ const a = x0 + i * seg; truss += `M${a.toFixed(1)} ${y}L${(a + seg / 2).toFixed(1)} ${y - 16}L${(a + seg).toFixed(1)} ${y}`; }
  const archY = a => { const t = (a - x0) / w; return (1 - t) * (1 - t) * ys + 2 * t * (1 - t) * cy + t * t * ys; };
  const posts = Array.from({length:7}, (_, i) => { const a = x0 + (i + 1) * w / 8; return `<path d="M${a.toFixed(1)} ${y}V${archY(a).toFixed(1)}" stroke="${col}" stroke-width="2.4"/>`; }).join('');
  // Konsolen/Auflager an beiden Turmwänden: Fahrbahnlager oben, Bogenkämpfer unten
  const pads = [[x0, 1], [x1, -1]].map(([x, s]) => `<path d="M${x} ${y - 20}h${s * 9}v26h${-s * 9}Z" fill="${dk}" stroke="${CIT.O}" stroke-width="1.4"/>
    <path d="M${x} ${ys - 8}h${s * 12}l${-s * 6} 16h${-s * 6}Z" fill="${dk}" stroke="${CIT.O}" stroke-width="1.4"/>`).join('');
  return `<path d="M${x0} ${ys}Q${x0 + w / 2} ${cy} ${x1} ${ys}" fill="none" stroke="${col}" stroke-width="7"/>${posts}
    <path d="M${x0} ${y - 16}H${x1}M${x0} ${y}H${x1}" stroke="${col}" stroke-width="5"/><path d="${truss}" fill="none" stroke="${col}" stroke-width="3"/>
    <path d="M${x0} ${y - 17.5}H${x1}" stroke="${lt}" stroke-width="1.4" opacity=".45"/>${pads}`;
};
/* Rohrleitung (Pfad), mit Flanschen */
const citPipe = (d, w, col, lt, flanges = []) => `<path d="${d}" fill="none" stroke="${CIT.O}" stroke-width="${w + 4}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/>
  <path d="${d}" fill="none" stroke="${lt}" stroke-width="${Math.max(1.2, w * .22)}" stroke-opacity=".28" transform="translate(0 ${-w * .25})" stroke-linejoin="round"/>
  ${flanges.map(([x, y, v]) => v ? `<rect x="${x - w * .5 - 3}" y="${y - 3}" width="${w + 6}" height="6" rx="1.5" fill="${col}" stroke="${CIT.O}" stroke-width="1.6"/>` : `<rect x="${x - 3}" y="${y - w * .5 - 3}" width="6" height="${w + 6}" rx="1.5" fill="${col}" stroke="${CIT.O}" stroke-width="1.6"/>`).join('')}`;

const CITADEL_BG = () => {
  const O = CIT.O;
  const far = '#4a2f45', far2 = '#5a3a50', mid = '#33202c', near = '#1f1219';
  // Zifferblatt am Himmel (statt Mond): Stundenzeiger 24 min, Minutenzeiger 2 min, Sekundenzeiger tickt
  const C = {x:1010, y:118, r:74};
  const ticks = Array.from({length:60}, (_, i) => { const a = i / 60 * Math.PI * 2, big = i % 5 === 0, r0 = C.r * (big ? .78 : .86), r1 = C.r * .92;
    return `<path d="M${(C.x + Math.cos(a) * r0).toFixed(1)} ${(C.y + Math.sin(a) * r0).toFixed(1)}L${(C.x + Math.cos(a) * r1).toFixed(1)} ${(C.y + Math.sin(a) * r1).toFixed(1)}" stroke="#6a4630" stroke-width="${big ? 3.4 : 1.2}" stroke-linecap="round" opacity="${big ? .8 : .55}"/>`; }).join('');
  const secVals = Array.from({length:61}, (_, i) => `${i * 6} ${C.x} ${C.y}`).join(';');
  const clock = `<circle cx="${C.x}" cy="${C.y}" r="${C.r * 2.1}" fill="url(#ccGlow)"/>
    <circle cx="${C.x}" cy="${C.y}" r="${C.r + 9}" fill="${CIT.br[2]}" stroke="${O}" stroke-width="3" opacity=".9"/>
    <circle cx="${C.x}" cy="${C.y}" r="${C.r + 9}" fill="none" stroke="${CIT.br[1]}" stroke-width="3" stroke-dasharray="4 6" opacity=".7"/>
    <circle cx="${C.x}" cy="${C.y}" r="${C.r}" data-lt="clock" fill="url(#ccFace)" stroke="${O}" stroke-width="2.5"/>
    <circle cx="${C.x}" cy="${C.y}" r="${C.r * .45}" fill="none" stroke="#8a6440" stroke-width="1" opacity=".5"/>${ticks}
    <g><animateTransform attributeName="transform" type="rotate" from="40 ${C.x} ${C.y}" to="400 ${C.x} ${C.y}" dur="1440s" repeatCount="indefinite"/>
      <path d="M${C.x - 4} ${C.y + 8}L${C.x} ${C.y - C.r * .5}L${C.x + 4} ${C.y + 8}Z" fill="#3a2418" stroke="${O}" stroke-width="1.2"/></g>
    <g><animateTransform attributeName="transform" type="rotate" from="200 ${C.x} ${C.y}" to="560 ${C.x} ${C.y}" dur="120s" repeatCount="indefinite"/>
      <path d="M${C.x - 2.6} ${C.y + 10}L${C.x} ${C.y - C.r * .76}L${C.x + 2.6} ${C.y + 10}Z" fill="#3a2418" stroke="${O}" stroke-width="1"/></g>
    <g><animateTransform attributeName="transform" type="rotate" values="${secVals}" calcMode="discrete" dur="60s" repeatCount="indefinite"/>
      <path d="M${C.x} ${C.y + 12}V${C.y - C.r * .84}" stroke="#a8342a" stroke-width="1.4" stroke-linecap="round"/></g>
    <circle cx="${C.x}" cy="${C.y}" r="5" fill="${CIT.br[1]}" stroke="${O}" stroke-width="1.6"/>
    <path d="M${C.x - C.r * .72} ${C.y - C.r * .3}A${C.r * .78} ${C.r * .78} 0 0 1 ${C.x - C.r * .2} ${C.y - C.r * .75}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2.5" stroke-linecap="round"/>`;
  // Großer Uhrturm (ganz hinten): trägt das Zifferblatt, Dach läuft über den oberen Bildrand
  const GT = {x0:C.x - 96, x1:C.x + 96};
  const greatTower = `<g fill="url(#ccGT)"><path d="M${GT.x0 - 12} 22L${C.x} -70L${GT.x1 + 12} 22Z"/><rect x="${GT.x0 - 10}" y="14" width="${GT.x1 - GT.x0 + 20}" height="12"/>
      <rect x="${GT.x0}" y="20" width="${GT.x1 - GT.x0}" height="312"/><rect x="${GT.x0 - 10}" y="${C.y + C.r + 14}" width="${GT.x1 - GT.x0 + 20}" height="9"/></g>
    <path d="M${GT.x0 + 14} 26V${C.y - C.r - 4}M${GT.x1 - 14} 26V${C.y - C.r - 4}M${GT.x0 + 14} ${C.y + C.r + 24}V330M${GT.x1 - 14} ${C.y + C.r + 24}V330" stroke="#24152c" stroke-width="5" opacity=".6"/>
    <path d="M${GT.x0} 26V330M${GT.x1} 26V330M${GT.x0 - 12} 22L${C.x} -70L${GT.x1 + 12} 22" fill="none" stroke="#c88a58" stroke-opacity=".16" stroke-width="1.5"/>
    ${citWins(C.x - 40, C.y + C.r + 40, 4, 3, 26, '#e0a050', 4)}`;
  // ferne Skyline: Uhrtürme, dahinter große Zahnräder (sehr langsam) – jedes sitzt auf einer Achse mit Stützpfeiler bis zum Boden
  const fGear = (x, y, r, n, spin, dir) => citGear(x, y, r, n, [far2, far2, far], spin, dir, {noShine:true, hole:'#3a2438', sw:0})
    + `<path d="M${x - 8} ${y}H${x + 8}L${x + 16} 330H${x - 16}Z" fill="${far}"/><circle cx="${x}" cy="${y}" r="${r * .2}" fill="${far}" stroke="#3a2438" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * .07}" fill="#3a2438"/>`;
  const farGears = fGear(170, 210, 92, 22, 160, 1) + fGear(560, 175, 64, 16, 110, -1) + fGear(1210, 230, 80, 20, 140, -1);
  const farTowers = [[60, 34, 150, 'spire'], [130, 46, 112, 'flat'], [250, 40, 175, 'spire'], [330, 56, 120, 'dome'], [420, 30, 140, 'spire'], [500, 60, 108, 'flat'],
    [640, 44, 190, 'spire'], [730, 54, 126, 'dome'], [820, 36, 150, 'spire'], [900, 62, 104, 'flat'], [1100, 42, 160, 'spire'], [1180, 58, 118, 'dome'], [1260, 36, 140, 'spire']]
    .map(([x, w, h, r], i) => citTower(x, 330, w, h, far, i % 3 === 0 ? '#c89058' : '', r, citWins(x - w * .3, 330 - h + 40, Math.max(2, Math.round(w / 14)), Math.round(h / 40), 11, '#ffb850', i))).join('');
  // Mittelebene: großes Messing-Zahnrad, Brücke, Rohre mit Dampf
  // Türme 700 und 1030 sind die Brückentürme (höher, Brücke setzt an ihren Wänden an)
  const midCity = [[40, 70, 120], [170, 56, 92], [700, 60, 140], [1030, 72, 150], [1170, 60, 132]]
    .map(([x, w, h], i) => citTower(x, 372, w, h, mid, '', i % 2 ? 'flat' : 'dome', citWins(x - w * .32, 372 - h + 22, Math.round(w / 13), Math.round(h / 30), 12, '#ffa84a', i + 7))).join('');
  const dbr = ['#d8a85a', '#9a6a34', '#5a3818'], dcu = ['#d88a5a', '#8e4e2c', '#4e2414'];   // gedämpft: hinter Lebensbalken/Absichten
  // Zahnradpaar auf gemeinsamem Lagerbock (A-Gestell bis zum Boden, Lasche verbindet beide Achsen); Zähne passend (16:9), Drehzahl nach Zähnezahl
  const gStand = `<path d="M600 262H624L646 368H578Z" fill="#4a3020" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M676 318H700L710 368H666Z" fill="#4a3020" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M612 262L688 318" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="M612 262L688 318" stroke="#5a3a22" stroke-width="10" stroke-linecap="round"/>`;
  const midGears = gStand + citGear(612, 262, 60, 16, dbr, 48, 1) + citGear(688, 318, 34, 9, dcu, 48 * 9 / 16, -1);
  const bridge = citBridge(730, 994, 250, '#7a4e2a', '#ffd27a', '#4a3020');
  // Kessel links: Zuleitung kommt über den linken Bildrand, ist auf einem Pfosten abgestützt und endet im Kessel; Ventil mit Dampf oben, Feuerloch unten
  const BX = 255;
  const boiler = `<path d="M${BX - 34} 366V300A34 20 0 0 1 ${BX + 34} 300V366Z" fill="url(#ccBoil)" stroke="${O}" stroke-width="2.4"/>
    <path d="M${BX - 34} 318H${BX + 34}M${BX - 34} 346H${BX + 34}" stroke="#3a2014" stroke-width="2" opacity=".8"/>
    ${[318, 346].map(y => [-26, -10, 6, 22].map(dx => `<circle cx="${BX + dx}" cy="${y}" r="1.5" fill="#c08050" opacity=".6"/>`).join('')).join('')}
    <rect x="${BX - 13}" y="338" width="26" height="22" rx="3" fill="#2a140c" stroke="${O}" stroke-width="2"/>
    <rect x="${BX - 9}" y="342" width="18" height="15" rx="2" data-lt="lava" fill="#ff8a30"><animate attributeName="fill" values="#ff8a30;#ffb050;#e8702a;#ff8a30" dur="2.6s" repeatCount="indefinite"/></rect>
    <path d="M${BX - 3} 342v15M${BX + 3} 342v15" stroke="#2a140c" stroke-width="2"/>
    <circle cx="${BX + 18}" cy="306" r="6" fill="#ecd09a" stroke="${O}" stroke-width="1.6"/><path d="M${BX + 18} 306l-3 -3.5" stroke="#3a2418" stroke-width="1.4" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="0 ${BX + 18} 306;25 ${BX + 18} 306;8 ${BX + 18} 306;0 ${BX + 18} 306" dur="4s" repeatCount="indefinite"/></path>
    <rect x="${BX - 5}" y="270" width="10" height="14" fill="#6a3e26" stroke="${O}" stroke-width="1.8"/><rect x="${BX - 9}" y="264" width="18" height="7" rx="2" fill="#5a3a24" stroke="${O}" stroke-width="1.8"/>`;
  const pipes = citPipe(`M0 306H${BX - 34}`, 11, '#6a3e26', '#d88a5a', [[70, 306, 0], [BX - 40, 306, 0]])
    + `<path d="M150 312V368" stroke="${O}" stroke-width="7"/><path d="M150 312V368" stroke="#4a3020" stroke-width="4"/><rect x="142" y="300" width="16" height="13" rx="2" fill="#4a3020" stroke="${O}" stroke-width="1.6"/>`
    + citPipe('M470 372V300H520V250', 11, '#6a5032', '#d8b070', [[470, 340, 1], [495, 300, 0], [520, 275, 1]])
    + citPipe('M1280 284H1120V262', 12, '#6a3e26', '#d88a5a', [[1240, 284, 0], [1120, 272, 1]])
    + [1150, 1190].map(x => `<rect x="${x - 5}" y="272" width="10" height="24" rx="2" fill="#3a2418" stroke="${O}" stroke-width="1.6"/><circle cx="${x}" cy="276" r="1.4" fill="#c08050"/><circle cx="${x}" cy="292" r="1.4" fill="#c08050"/>`).join('');
  const stacks = [[520, 246], [1120, 258]].map(([x, y]) => `<rect x="${x - 9}" y="${y - 10}" width="18" height="12" rx="2" fill="#5a3a24" stroke="${O}" stroke-width="2"/>`).join('');
  const steam = citSteam(520, 236, 3, 1.1, 4.6) + citSteam(1120, 248, 3, 1, 5) + citSteam(BX, 262, 3, .9, 4.2);
  // Vordergrund: dunkle Maschinenkante mit Kupfer-Lichtkanten (Kanten hinter den Zahnrädern)
  const nearD = `M0 470V372L40 372V352H96V380H150V360L190 340L230 360V384H330V372H372V392H900V376H960V350H1010L1040 330L1070 350V378H1150V356H1200V340H1250V366H1280V470Z`;
  const ng = ['#6a4a34', '#4a3022', '#2a1810'];
  const nearDeco = `<path d="M40 372V352H96V380M150 360L190 340L230 360M960 350H1010L1040 330L1070 350M1150 356H1200V340H1250" fill="none" stroke="#d0703e" stroke-opacity=".5" stroke-width="2"/>`
    // Lüftungsgitter mit Glut im Maschinenblock (Quelle der aufsteigenden Glut)
    + [[560, 384], [800, 384]].map(([x, y]) => `<rect x="${x}" y="${y}" width="46" height="8" rx="2" data-lt="ember" fill="#ff8a3a" opacity=".5"><animate attributeName="opacity" values=".5;.25;.45;.5" dur="${3 + x % 3}s" repeatCount="indefinite"/></rect><path d="M${x + 8} ${y}v8M${x + 17} ${y}v8M${x + 26} ${y}v8M${x + 35} ${y}v8" stroke="${near}" stroke-width="3"/>`).join('')
    // Achslager-Böcke unter den Vordergrund-Zahnrädern
    + `<path d="M36 372L42 352H54L60 372Z" fill="#2a1810"/><path d="M1203 366L1209 336H1221L1227 366Z" fill="#2a1810"/>`
    + citGear(1215, 336, 34, 10, ng, 30, 1, {hole:near}) + citGear(48, 352, 26, 9, ng, 26, -1, {hole:near})
    // Sperrklinke (schleift am rechten Rad, Funkenquelle), drehbar auf dem Block gelagert
    + `<path d="M1268 362L1246 312" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M1268 362L1246 312" stroke="#5a3a26" stroke-width="4" stroke-linecap="round"/><circle cx="1268" cy="362" r="4.5" fill="#6a4a34" stroke="${O}" stroke-width="1.6"/>`
    // Abluftstutzen auf der Spitze (Quelle des Dampfs)
    + `<rect x="1034" y="316" width="12" height="16" fill="#2e1a14" stroke="${O}" stroke-width="1.6"/><rect x="1030" y="312" width="20" height="6" rx="1.5" fill="#3a2418" stroke="${O}" stroke-width="1.6"/>`
    + citSteam(1040, 306, 2, .8, 5.2, '#cbb8b0', 1);
  // Partikel: fallende Funken (von zwei Schleifstellen), aufsteigende Glut, gelegentlicher Funkenregen
  const sparks = (x, y, n, seed, dur = 1.6, per = 7) => Array.from({length:n}, (_, i) => {
    const dx = ((i * 37 + seed * 11) % 60) - 30, b = (i * .13 + seed * .7) % per, len = 2.5 + (i % 3);
    /* Bahn als Punkte mit gleichem Abstand, Schleife ueber die ganze Pause: so laeuft der Funke auf der Grafikkarte (takt.js, flink) */
    const cy = -(14 + i % 10), ey = 60 + (i * 13) % 50, P = Array.from({length:61}, (_, k) => { const u = k / 60, w = 2 * u * (1 - u); return [x + w * dx + u * u * dx * 2, y + w * cy + u * u * ey]; }), L = [0];
    for(let k = 1; k < 61; k++) L[k] = L[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]);
    const q = dur / per, N = 12, V = Array.from({length:N + 1}, (_, k) => P[k ? L.findIndex(l => l >= L[60] * k / N - 1e-6) : 0].map(z => z.toFixed(1)).join(' ')), t = z => (z * q).toFixed(4), zeit = `dur="${per}s" begin="${(b - per).toFixed(2)}s" repeatCount="indefinite"`;
    return `<path d="M0 0l${(dx / 12).toFixed(1)} ${len}" stroke="${i % 3 ? '#ffd070' : '#fff4c0'}" stroke-width="1.6" stroke-linecap="round" opacity="0">
      <animateTransform attributeName="transform" type="translate" values="${V.join(';')};${V[N]}" keyTimes="${V.map((_, k) => t(k / N)).join(';')};1" ${zeit}/>
      <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;${t(.05)};${t(.7)};${t(1)};1" ${zeit}/></path>`;
  }).join('');
  // Glut steigt nur aus Quellen auf: Feuerloch/Ventil des Kessels und die zwei Glutgitter im Vordergrund
  const embSrc = [[255, 262], [583, 384], [823, 384]];
  const embers = `<g fill="#ffb050">${Array.from({length:12}, (_, i) => { const [x, y] = embSrc[i % 3], d = 6 + (i % 5), dx = (i % 2 ? 1 : -1) * (14 + (i * 7) % 24);
    return `<circle cx="${x}" cy="${y}" r="${1.1 + (i % 3) * .5}" opacity="0"><animate attributeName="cy" values="${y};${y - 150 - (i % 4) * 25}" dur="${d}s" begin="${(i * .9).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="cx" values="${x};${x + dx}" dur="${d}s" begin="${(i * .9).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;0" dur="${d}s" begin="${(i * .9).toFixed(1)}s" repeatCount="indefinite"/></circle>`; }).join('')}</g>`;
  return `
    <defs><linearGradient id="ccSky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1c1530"/><stop offset=".38" stop-color="#3c2440"/><stop offset=".7" stop-color="#6e3a3c"/><stop offset="1" stop-color="#b06a3e"/></linearGradient>
      <radialGradient id="ccSun" cx="45%" cy="88%" r="60%"><stop offset="0" stop-color="#ffb060" stop-opacity=".55"/><stop offset=".45" stop-color="#e07a40" stop-opacity=".18"/><stop offset="1" stop-color="#e07a40" stop-opacity="0"/></radialGradient>
      <radialGradient id="ccFace" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#fff2cc"/><stop offset=".7" stop-color="#ecd09a"/><stop offset="1" stop-color="#c8a068"/></radialGradient>
      <radialGradient id="ccGlow"><stop offset="0" stop-color="#ffd890" stop-opacity=".28"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient>
      <linearGradient id="ccHaze" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b8805a" stop-opacity="0"/><stop offset="1" stop-color="#9a6a54" stop-opacity=".32"/></linearGradient>
      <linearGradient id="ccGT" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2e1d3a"/><stop offset=".6" stop-color="#3a2540"/><stop offset="1" stop-color="#4a2c42"/></linearGradient>
      <linearGradient id="ccBoil" x1="0" x2="1"><stop offset="0" stop-color="#4a2a18"/><stop offset=".35" stop-color="#7a4628"/><stop offset="1" stop-color="#3a2014"/></linearGradient>
      <radialGradient id="ccFire"><stop offset="0" stop-color="#ffc070" stop-opacity=".55"/><stop offset=".5" stop-color="#ff9040" stop-opacity=".15"/><stop offset="1" stop-color="#ff9040" stop-opacity="0"/></radialGradient>
      <linearGradient id="ccSmog" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a1a24" stop-opacity="0"/><stop offset="1" stop-color="#1a0e14" stop-opacity=".55"/></linearGradient></defs>
    <rect width="1280" height="470" fill="url(#ccSky)"/><rect width="1280" height="470" fill="url(#ccSun)"/>
    <g fill="#ffe8c8">${Array.from({length:22}, (_, i) => `<circle cx="${(i * 233) % 1280}" cy="${(i * 53) % 150}" r="${i % 5 ? .8 : 1.3}" opacity=".45"><animate attributeName="opacity" values=".1;.6;.1" dur="${3 + (i % 4)}s" begin="${(i % 5) * .6}s" repeatCount="indefinite"/></circle>`).join('')}</g>
    ${cloudLayer(40, '#3e2638', .8, 210, .8, 3)}
    ${cloudLayer(110, '#2c1a2a', .55, 150, .9, 6)}
    ${greatTower}
    ${clock}
    ${plx(() => `<g>${farGears}</g><g>${farTowers}</g><rect y="300" width="1280" height="40" fill="${far}"/>`, 300)}
    <rect y="180" width="1280" height="200" fill="url(#ccHaze)"/>
    ${cloudLayer(250, '#5a3a40', .22, 90, 1.2, 4)}
    ${plx(() => `<g>${midCity}</g><g>${bridge}</g>${midGears}${pipes}${boiler}${stacks}<rect y="366" width="1280" height="110" fill="${mid}"/>`, 160)}
    <g>${steam}</g>
    <rect y="300" width="1280" height="170" fill="url(#ccSmog)"/>
    ${plx(() => `<path d="${nearD}" fill="${near}"/>${nearDeco}`, 80)}
    <g>${sparks(662, 299, 9, 1, 1.5, 6)}${sparks(1246, 310, 8, 2, 1.4, 8.5)}</g>
    ${embers}
    <g fill="#d8c8c0">${Array.from({length:8}, (_, i) => `<circle cx="-30" cy="${300 + (i * 23) % 120}" r="${10 + (i % 3) * 6}" opacity=".06"><animate attributeName="cx" values="-30;1310" dur="${30 + i * 4}s" begin="-${i * 5}s" repeatCount="indefinite"/></circle>`).join('')}</g>
    <circle cx="255" cy="350" r="46" fill="url(#ccFire)" opacity=".7"><animate attributeName="opacity" values=".7;.45;.65;.7" dur="2.6s" repeatCount="indefinite"/></circle>
    <circle cx="255" cy="350" r="170" fill="url(#ccFire)" opacity="0"><animate attributeName="opacity" values="0;0;.9;.25;.7;0;0" keyTimes="0;0.6;0.6015;0.604;0.607;0.615;1" dur="70s" repeatCount="indefinite"/></circle>`;
};
/* Boden: große, ruhige Metallplatten (320×124), feine Nähte, wenige gedeckte Nieten nur an den Plattenecken, kein Rost/Gitter.
   Leichte Tonwechsel von Platte zu Platte statt Muster; oben eine gedämpfte Messing-Kante. Lesbar unter Figuren und Schatten. */
const CITADEL_FLOOR_CSS = `
#floor.bf-citadel{background:
  radial-gradient(circle at 12px 12px,#5c4232 0 1.6px,#2e1e15 2.2px,transparent 2.8px) 0 0/320px 124px,
  radial-gradient(circle at 308px 12px,#5c4232 0 1.6px,#2e1e15 2.2px,transparent 2.8px) 0 0/320px 124px,
  repeating-linear-gradient(90deg,transparent 0 318px,rgba(22,12,8,.55) 318px 320px),
  repeating-linear-gradient(180deg,transparent 0 122px,rgba(22,12,8,.45) 122px 124px),
  linear-gradient(90deg,rgba(0,0,0,0) 0 320px,rgba(0,0,0,.07) 320px 640px) 0 0/640px 100%,
  linear-gradient(#5a3e2c,#3e2a1e 55%,#24170f)!important}
#floor.bf-citadel::before{background:linear-gradient(90deg,transparent,#9a7040 25%,#c8a060 50%,#9a7040 75%,transparent)!important;box-shadow:0 0 8px rgba(200,144,58,.35)!important;opacity:.45!important}
#floor.bf-citadel::after{background:radial-gradient(ellipse 60% 40% at 50% 0%,rgba(255,170,80,.1),transparent 70%)!important}`;

/* Einbau */
BIOME_BG.citadel = CITADEL_BG; BIOME_FLOOR.citadel = 'bf-citadel';
{ const st = document.createElement('style'); st.id = 'citFloorCss'; st.textContent = CITADEL_FLOOR_CSS; document.head.appendChild(st); }
