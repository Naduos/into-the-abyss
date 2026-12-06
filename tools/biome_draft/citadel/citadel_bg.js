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
    ${face ? `<circle cx="${x}" cy="${t + fr + 8}" r="${fr}" fill="${face}" opacity=".75"/><path d="M${x} ${t + fr + 8}v${-fr * .7}M${x} ${t + fr + 8}l${fr * .5} ${fr * .2}" stroke="${col}" stroke-width="1.6" stroke-linecap="round"/>` : ''}${win}`;
};
/* warme Fensterchen mit leisem Flackern */
const citWins = (x, y, cols, rows, gap = 11, c = '#ffc35a', seed = 1) => {
  let s = '';
  for(let r = 0; r < rows; r++) for(let k = 0; k < cols; k++){ const v = (r * 7 + k * 13 + seed * 5) % 9; if(v > 4) continue;
    s += `<rect x="${x + k * gap}" y="${y + r * 14}" width="4" height="6" rx="1" fill="${c}" opacity="${v < 2 ? .9 : .55}">${v === 0 ? `<animate attributeName="opacity" values=".9;.45;.9" dur="${3 + seed % 3}s" repeatCount="indefinite"/>` : ''}</rect>`; }
  return s;
};
/* Messingbrücke (Fachwerkbogen) von x0 bis x1 auf Höhe y */
const citBridge = (x0, x1, y, col, lt) => {
  const w = x1 - x0, n = Math.round(w / 34), seg = w / n;
  let truss = '';
  for(let i = 0; i < n; i++){ const a = x0 + i * seg; truss += `M${a.toFixed(1)} ${y}L${(a + seg / 2).toFixed(1)} ${y - 16}L${(a + seg).toFixed(1)} ${y}`; }
  return `<path d="M${x0} ${y + 6}Q${x0 + w / 2} ${y + 44} ${x1} ${y + 6}" fill="none" stroke="${col}" stroke-width="7"/>
    <path d="M${x0} ${y - 16}H${x1}M${x0} ${y}H${x1}" stroke="${col}" stroke-width="5"/><path d="${truss}" fill="none" stroke="${col}" stroke-width="3"/>
    <path d="M${x0} ${y - 17.5}H${x1}" stroke="${lt}" stroke-width="1.4" opacity=".55"/>
    ${Array.from({length:6}, (_, i) => { const a = x0 + (i + .5) * w / 6, yy = y + 6 + 38 * (1 - Math.pow((a - x0 - w / 2) / (w / 2), 2)) * .95; return `<path d="M${a.toFixed(1)} ${y}V${yy.toFixed(1)}" stroke="${col}" stroke-width="2.4"/>`; }).join('')}`;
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
    <circle cx="${C.x}" cy="${C.y}" r="${C.r}" fill="url(#ccFace)" stroke="${O}" stroke-width="2.5"/>
    <circle cx="${C.x}" cy="${C.y}" r="${C.r * .45}" fill="none" stroke="#8a6440" stroke-width="1" opacity=".5"/>${ticks}
    <g><animateTransform attributeName="transform" type="rotate" from="40 ${C.x} ${C.y}" to="400 ${C.x} ${C.y}" dur="1440s" repeatCount="indefinite"/>
      <path d="M${C.x - 4} ${C.y + 8}L${C.x} ${C.y - C.r * .5}L${C.x + 4} ${C.y + 8}Z" fill="#3a2418" stroke="${O}" stroke-width="1.2"/></g>
    <g><animateTransform attributeName="transform" type="rotate" from="200 ${C.x} ${C.y}" to="560 ${C.x} ${C.y}" dur="120s" repeatCount="indefinite"/>
      <path d="M${C.x - 2.6} ${C.y + 10}L${C.x} ${C.y - C.r * .76}L${C.x + 2.6} ${C.y + 10}Z" fill="#3a2418" stroke="${O}" stroke-width="1"/></g>
    <g><animateTransform attributeName="transform" type="rotate" values="${secVals}" calcMode="discrete" dur="60s" repeatCount="indefinite"/>
      <path d="M${C.x} ${C.y + 12}V${C.y - C.r * .84}" stroke="#a8342a" stroke-width="1.4" stroke-linecap="round"/></g>
    <circle cx="${C.x}" cy="${C.y}" r="5" fill="${CIT.br[1]}" stroke="${O}" stroke-width="1.6"/>
    <path d="M${C.x - C.r * .72} ${C.y - C.r * .3}A${C.r * .78} ${C.r * .78} 0 0 1 ${C.x - C.r * .2} ${C.y - C.r * .75}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2.5" stroke-linecap="round"/>`;
  // ferne Skyline: Uhrtürme, dahinter große Zahnräder (sehr langsam)
  const farGears = citGear(170, 210, 92, 22, [far2, far2, far], 160, 1, {noShine:true, hole:'#3a2438', sw:0})
    + citGear(560, 175, 64, 16, [far2, far2, far], 110, -1, {noShine:true, hole:'#3a2438', sw:0})
    + citGear(1210, 230, 80, 20, [far2, far2, far], 140, -1, {noShine:true, hole:'#3a2438', sw:0});
  const farTowers = [[60, 34, 150, 'spire'], [130, 46, 112, 'flat'], [250, 40, 175, 'spire'], [330, 56, 120, 'dome'], [420, 30, 140, 'spire'], [500, 60, 108, 'flat'],
    [640, 44, 190, 'spire'], [730, 54, 126, 'dome'], [820, 36, 150, 'spire'], [900, 62, 104, 'flat'], [1100, 42, 160, 'spire'], [1180, 58, 118, 'dome'], [1260, 36, 140, 'spire']]
    .map(([x, w, h, r], i) => citTower(x, 330, w, h, far, i % 3 === 0 ? '#c89058' : '', r, citWins(x - w * .3, 330 - h + 40, Math.max(2, Math.round(w / 14)), Math.round(h / 40), 11, '#ffb850', i))).join('');
  // Mittelebene: großes Messing-Zahnrad, Brücke, Rohre mit Dampf
  const midCity = [[40, 70, 120], [170, 56, 92], [700, 60, 100], [1030, 72, 110], [1170, 60, 132]]
    .map(([x, w, h], i) => citTower(x, 372, w, h, mid, '', i % 2 ? 'flat' : 'dome', citWins(x - w * .32, 372 - h + 22, Math.round(w / 13), Math.round(h / 30), 12, '#ffa84a', i + 7))).join('');
  const dbr = ['#d8a85a', '#9a6a34', '#5a3818'], dcu = ['#d88a5a', '#8e4e2c', '#4e2414'];   // gedämpft: hinter Lebensbalken/Absichten
  const midGears = citGear(612, 262, 60, 16, dbr, 48, 1) + citGear(688, 318, 32, 10, dcu, 48 * 32 / 60, -1)
    + citGear(1236, 330, 46, 12, dcu, 40, -1) + citGear(30, 352, 28, 9, dbr, 30, 1);
  const bridge = citBridge(700, 1100, 250, '#7a4e2a', '#ffd27a');
  const pipes = citPipe('M0 340H120V300H250', 11, '#6a3e26', '#d88a5a', [[60, 340, 0], [120, 318, 1], [200, 300, 0]])
    + citPipe('M470 372V300H520V250', 11, '#6a5032', '#d8b070', [[470, 340, 1], [495, 300, 0], [520, 275, 1]])
    + citPipe('M1280 304H1120V270', 12, '#6a3e26', '#d88a5a', [[1200, 304, 0], [1120, 285, 1]]);
  const stacks = [[520, 246], [1120, 266], [250, 296]].map(([x, y]) => `<rect x="${x - 9}" y="${y - 10}" width="18" height="12" rx="2" fill="#5a3a24" stroke="${O}" stroke-width="2"/>`).join('');
  const steam = citSteam(520, 236, 3, 1.1, 4.6) + citSteam(1120, 256, 3, 1, 5) + citSteam(250, 286, 3, .9, 4.2) + citSteam(900, 232, 2, .7, 5.4, '#d8c8c8');
  // Vordergrund: dunkle Maschinenkante mit Kupfer-Lichtkanten
  const nearD = `M0 470V372L40 372V352H96V380H150V360L190 340L230 360V384H330V372H372V392H900V376H960V350H1010L1040 330L1070 350V378H1150V356H1200V340H1250V366H1280V470Z`;
  const nearDeco = citGear(1215, 336, 34, 10, ['#6a4a34', '#4a3022', '#2a1810'], 30, 1, {hole:near}) + citGear(48, 352, 26, 9, ['#6a4a34', '#4a3022', '#2a1810'], 26, -1, {hole:near})
    + `<path d="M40 372V352H96V380M150 360L190 340L230 360M960 350H1010L1040 330L1070 350M1150 356H1200V340H1250" fill="none" stroke="#d0703e" stroke-opacity=".5" stroke-width="2"/>`
    + citSteam(1040, 326, 2, .8, 5.2, '#cbb8b0', 1);
  // Partikel: fallende Funken (von zwei Schleifstellen), aufsteigende Glut, gelegentlicher Funkenregen
  const sparks = (x, y, n, seed, dur = 1.6, per = 7) => Array.from({length:n}, (_, i) => {
    const dx = ((i * 37 + seed * 11) % 60) - 30, b = (i * .13 + seed * .7) % per, len = 2.5 + (i % 3);
    return `<path d="M0 0l${(dx / 12).toFixed(1)} ${len}" stroke="${i % 3 ? '#ffd070' : '#fff4c0'}" stroke-width="1.6" stroke-linecap="round" opacity="0">
      <animateMotion path="M${x} ${y} q${dx} -${14 + i % 10} ${dx * 2} ${60 + (i * 13) % 50}" dur="${dur}s" begin="${b.toFixed(2)}s;sp${seed}x${i}.end+${(per - dur).toFixed(1)}s" id="sp${seed}x${i}" fill="freeze"/>
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.05;.7;1" dur="${dur}s" begin="${b.toFixed(2)}s;sp${seed}x${i}.end+${(per - dur).toFixed(1)}s"/></path>`;
  }).join('');
  const embers = `<g fill="#ffb050">${Array.from({length:14}, (_, i) => `<circle cx="${60 + (i * 97) % 1180}" cy="470" r="${1.1 + (i % 3) * .5}" opacity="0"><animate attributeName="cy" values="470;${260 - (i % 4) * 30}" dur="${7 + (i % 5)}s" begin="${(i * .8).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="cx" values="${60 + (i * 97) % 1180};${60 + (i * 97) % 1180 + (i % 2 ? 30 : -30)}" dur="${7 + (i % 5)}s" begin="${(i * .8).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.85;0" dur="${7 + (i % 5)}s" begin="${(i * .8).toFixed(1)}s" repeatCount="indefinite"/></circle>`).join('')}</g>`;
  return `
    <defs><linearGradient id="ccSky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#1c1530"/><stop offset=".38" stop-color="#3c2440"/><stop offset=".7" stop-color="#6e3a3c"/><stop offset="1" stop-color="#b06a3e"/></linearGradient>
      <radialGradient id="ccSun" cx="45%" cy="88%" r="60%"><stop offset="0" stop-color="#ffb060" stop-opacity=".55"/><stop offset=".45" stop-color="#e07a40" stop-opacity=".18"/><stop offset="1" stop-color="#e07a40" stop-opacity="0"/></radialGradient>
      <radialGradient id="ccFace" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#fff2cc"/><stop offset=".7" stop-color="#ecd09a"/><stop offset="1" stop-color="#c8a068"/></radialGradient>
      <radialGradient id="ccGlow"><stop offset="0" stop-color="#ffd890" stop-opacity=".28"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient>
      <linearGradient id="ccHaze" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b8805a" stop-opacity="0"/><stop offset="1" stop-color="#9a6a54" stop-opacity=".32"/></linearGradient>
      <linearGradient id="ccSmog" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2a1a24" stop-opacity="0"/><stop offset="1" stop-color="#1a0e14" stop-opacity=".55"/></linearGradient></defs>
    <rect width="1280" height="470" fill="url(#ccSky)"/><rect width="1280" height="470" fill="url(#ccSun)"/>
    <g fill="#ffe8c8">${Array.from({length:22}, (_, i) => `<circle cx="${(i * 233) % 1280}" cy="${(i * 53) % 150}" r="${i % 5 ? .8 : 1.3}" opacity=".45"><animate attributeName="opacity" values=".1;.6;.1" dur="${3 + (i % 4)}s" begin="${(i % 5) * .6}s" repeatCount="indefinite"/></circle>`).join('')}</g>
    ${cloudLayer(40, '#3e2638', .8, 210, .8, 3)}
    ${cloudLayer(110, '#2c1a2a', .55, 150, .9, 6)}
    ${clock}
    ${plx(() => `<g>${farGears}</g><g>${farTowers}</g><rect y="300" width="1280" height="40" fill="${far}"/>`, 300)}
    <rect y="180" width="1280" height="200" fill="url(#ccHaze)"/>
    ${cloudLayer(250, '#5a3a40', .22, 90, 1.2, 4)}
    ${plx(() => `<g>${midCity}</g>${midGears}<g>${bridge}</g>${pipes}${stacks}<rect y="366" width="1280" height="110" fill="${mid}"/>`, 160)}
    <g>${steam}</g>
    <rect y="300" width="1280" height="170" fill="url(#ccSmog)"/>
    ${plx(() => `<path d="${nearD}" fill="${near}"/>${nearDeco}`, 80)}
    <g>${sparks(688, 300, 9, 1, 1.5, 6)}${sparks(1236, 300, 8, 2, 1.4, 8.5)}</g>
    ${embers}
    <g fill="#d8c8c0">${Array.from({length:8}, (_, i) => `<circle cx="-30" cy="${300 + (i * 23) % 120}" r="${10 + (i % 3) * 6}" opacity=".06"><animate attributeName="cx" values="-30;1310" dur="${30 + i * 4}s" begin="-${i * 5}s" repeatCount="indefinite"/></circle>`).join('')}</g>
    <rect width="1280" height="470" fill="#ffcf80" opacity="0" style="mix-blend-mode:screen"><animate attributeName="opacity" values="0;0;.1;.02;.07;0;0" keyTimes="0;0.6;0.6015;0.604;0.607;0.615;1" dur="70s" repeatCount="indefinite"/></rect>`;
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
