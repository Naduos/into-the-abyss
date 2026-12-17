/* ===== OMMATHRA_ART (10.12., Paket 9): Grafik, Animationen und Klang des Endbosses Ommathra, It That Remembers =====
   Quelle: freigegebener Entwurf v3 (/tmp/endboss/v3: omma.js, scene.js, video.js). Nur Bausteine: Ommathra steht in keinem Gegner-Pool,
   nichts hier ruft sich selbst im Kampf auf (ausser der Idle-Schleife, die nur vorhandene .om-svg bewegt). Reine Anzeige, schreibt nie in S.
   Boss-Bewegungen nur ueber transform/opacity (SVG-Attribute), Effekt-Ebene wie eliteatk.js (eine SVG-Flaeche, je Bild neu gezeichnet).

   API fuer die umsetzer (alle global, Promise = loest am Ende der Animation auf; bei gxOff()/PREVIEW sofort, onHit wird trotzdem gerufen):
   --- Boss-Bild ---
   OMMA.svg(phase, {mem, unr, w})          SVG-Text. phase 1..4; mem = Zahl gelernter Kerben (0..8) ODER Array Stufen je Kerbe [1|2|3] (1/2/3 Striche = 25/50/75 %);
                                           unr = Unraveling-Stapel 0..6 (nur Phase 4: lose Faeden + Pupille groesser).
   EBA_ART.ommathra(st) / EBA_STATES.ommathra   st = {phase, mem, unr, w} (Muster wie andere Bosse, Glossar/Vorschau).
   ommaApply(u)                            setzt das Bild an einer Einheit passend zu u.omArt = {phase, mem, unr} (sonst u.phase, status.omMemory/omUnr);
                                           wird automatisch in updateUnit fuer Gegner mit u.omma === true oder key 'ommathra'/'b_ommathra' gerufen.
   OMMA.pose(svgOrEl, st) / OMMA.idle(phase, t)  Pose setzen / Idle-Pose zur Zeit t (Atmen, Blinzeln, Zucken je Phase steigend).
   Idle laeuft automatisch fuer jedes sichtbare .om-svg (Pupille folgt in Phase 1 dem Helden mit Status omWatched).
   --- Angriffe (boss = Einheit oder Element; targets = Helden-Einheiten; opts.onHit(hero, i) zum Treffer-Zeitpunkt) ---
   ommaCharge(boss)                         Aufladen (Lid verengt sich, Lichtstaub stroemt ins Auge), 0,65 s.
   ommaStare(boss, target, opts)            Einzel: Aufladen + flackernder Goldstrahl mit dunklem Kern + Lichtring am Ziel. Treffer bei 0,9 s.
   ommaGrasp(boss, targets, opts)           Area: Dunkel-Lachen unter allen Helden, Krallenhaende greifen. Treffer bei 0,8 s.
   ommaShardStorm(boss, targets, opts)      Multi: Splitter kreisen ums Auge, zwei Wellen auf alle Helden (onHit(hero, welle)).
   ommaLance(boss, targets, opts)           Pierce: Glassplitter sammeln sich zur Lanze, durch die ganze Reihe. Treffer je Held nacheinander.
   ommaBlink(boss)                          Block/Recall/Slow Blink: Lider schliessen langsam, dunkler Schleier.
   ommaWatch(boss, hero, kind)              Goldfaden Auge -> Held + Symbol darueber; kind 'watched' | 'fixated'.
   --- Gedaechtnis ---
   ommaLearn(boss, list)                    list = [{hero, card:'cardKey'} | {hero, status:'burn'} , notch:0..7, level:1..3]; Helden nacheinander,
                                           je <= 0,9 s, gesamt <= 2,5 s; Kerbe brennt Gold, dann Tuerkis. Phase 4 (kein Ring): Ziel ist die Pupille.
   ommaForget(shard, hero, notches)         Kristall (Einheit/Element) zerspringt, alle Lichtpunkte fliegen zum Helden, Kerben (Array) erloeschen.
   ommaShardAbsorb(shards, boss)            Phase 3->4: uebrige Kristalle werden ins Auge gesaugt.
   --- Echoes / Kristalle ---
   OMMA.echoSvg(spec)                       Helden-Avatar als Spiegelbild (gespiegelt, dunkel getoent, Glasrisse, Augenleuchten an OMMA.EYES[spec]).
   OMMA.shardSvg(srcs, spec)                Memory Shard; srcs = [{card:'key'} | {status:'burn'}], max. 4 sichtbar, sonst +N.
   ommaEchoIn(el, {reform})                 Glasflaeche, Abbild tritt heraus (reform: setzt sich aus Scherben zusammen).
   ommaEchoOut(el)                          Echo zerspringt.
   --- Phasen / Tod ---
   ommaPhase(boss, to, {echoes, shards})    Phasenwechsel 1->2, 2->3, 3->4 (tauscht das Bild selbst; echoes/shards = Elemente, die mit zerspringen bzw. eingesaugt werden).
   ommaIntro(boss)                          Schwarz, Auge oeffnet sich, Masse formt sich, Titel.
   ommaDeath(boss)                          Tod (Zucken, Lider reissen, Iris zerbricht, Asche, letztes Blinzeln, Gluehwuermchen zu den Helden) + "The abyss falls silent."
   ommaBlackout(ms = 3000) / ommaBlackoutLift(ms = 1400)   langsames Abdunkeln ueber alles, Ton blendet mit aus / wieder einblenden.
   ommaFinale(boss, showRecap)              Tod -> Text -> Blackout -> showRecap() (Run-Zusammenfassung) -> aus dem Schwarz einblenden.
   --- Hintergrund / Symbole / Menue ---
   setBiomeBg('deep')                       Kampfhintergrund "The Deep" (BIOME_BG.deep + Boden fl-deep). ommaBgPhase(ph): Phase 4 dunkler, Truemmer driften ins Zentrum.
   OMMA.IC / SVG.om*Icon                    Statussymbole 19x18: omMemoryIcon, omRememberedIcon, omGazeIcon, omWatchedIcon, omReflectionIcon, omShardIcon,
                                           omFixatedIcon, omUnravelingIcon, omRes25Icon, omRes50Icon, omRes75Icon.
   ommaStatusReg()                          traegt Entwurfs-Status (STATUS/STATUS_LABEL, Unremovable) ein: omMemory, omRemembered, omGaze, omWatched,
                                           omReflection, omShard, omFixated, omUnraveling, omRes25/50/75. Nicht automatisch (Mechanik = Paket 5).
   ACH_ICONS.fin_normal / fin_hard / fin_abyssal / fin_never   Achievement-Symbole (Eye to Eye, Unblinking, The Abyss Remembers You, Never Twice).
   ommaMenuScar(on)                         Menue-Auge mit Narbe + langsamerem Blinzeln (Schalter, lokal; Aktivierung durch umsetzer nach erstem Sieg).
   OMMA.snd(kind)                           Klaenge: charge, beam, grasp, lance, storm, learn, forget, phase, echoIn, echoOut, blink, intro, death. */
const OMMA = (() => {
const K = '#07040a', KO = '#0e0414';
const P = {lidT:'#1e1624', lidB:'#18121c', tq:'#5aa8a4', rune:'#d8c078', vio:'#6a4a7a', bone:'#b0a48e', bone2:'#6a5e50', flesh:'#7a2e40', ash:'#6a6470'};
let uidN = 0;
const r2 = v => Math.round(v * 100) / 100;
const pv = (cx, cy, s) => `translate(${cx} ${cy}) ${s} translate(${-cx} ${-cy})`;
const hsh = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const flick = t => { const a = Math.sin(t * 11.3) * .5 + .5, b = hsh(Math.floor(t * 6.5)), c = hsh(Math.floor(t * 2.1) + 50); return Math.max(0, Math.min(1, .55 + .3 * a * (b > .25 ? 1 : .3) - (c > .86 ? .35 : 0))); };
const CX = 150, CY = 128, SC = .9;
const cl = v => Math.max(0, Math.min(1, v)), seg = (T, a, b) => cl((T - a) / (b - a));
const eo = x => 1 - Math.pow(1 - x, 3), ei = x => x * x * x, eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const bell = (T, a, b) => Math.sin(seg(T, a, b) * Math.PI);
const quad = (a, c, b, k) => { const u = 1 - k; return [u * u * a[0] + 2 * u * k * c[0] + k * k * b[0], u * u * a[1] + 2 * u * k * c[1] + k * k * b[1]]; };

/* ======================= 1. Boss-SVG (v3) ======================= */
const IRIS = {1:['#fff0b8', '#f0d070', '#d8a840', '#7a5018'], 2:['#f2e6b4', '#e0c474', '#bc963e', '#5e4216'], 3:['#e8dca0', '#ccb866', '#a08a38', '#4e3e14'], 4:['#e6da98', '#ccbc64', '#9a8a36', '#3a2e10']};
const MASS = 'M182 6 C168 28 198 36 232 62 C256 82 266 100 262 122 C276 136 284 160 272 184 C258 208 230 220 200 226 Q150 236 100 226 C62 218 30 200 22 166 C14 130 30 96 62 72 C96 48 152 40 182 6 Z';
const EYE_OUT = 'M54 130 Q150 52 246 130 Q150 206 54 130 Z', EYE_IN = 'M68 130 Q150 70 232 130 Q150 190 68 130 Z';
const PORTAL_IN = (() => { let d = ''; for(let i = 0; i < 28; i++){ const a = i / 28 * Math.PI * 2, r = 52 + (i % 2 ? 3 : -2) + hsh(i) * 3; d += (i ? 'L' : 'M') + r2(CX + Math.cos(a) * r * 1.18) + ' ' + r2(CY + Math.sin(a) * r * .92); } return d + 'Z'; })();
function defs(u, ph){
  const ir = IRIS[ph], m = ph === 4 ? ['#40283a', '#1e121c', '#060408'] : ph === 3 ? ['#382c40', '#1c1522', '#060408'] : ['#3a2e46', '#1e1628', '#07050a'];
  return `<defs><radialGradient id="${u}m" cx=".42" cy=".44" r=".66"><stop offset="0" stop-color="${m[0]}"/><stop offset=".55" stop-color="${m[1]}"/><stop offset="1" stop-color="${m[2]}"/></radialGradient>
  <radialGradient id="${u}v" cx=".46" cy=".42" r=".62"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
  <linearGradient id="${u}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#261c2c"/><stop offset=".55" stop-color="#110b15"/><stop offset="1" stop-color="#3a3440"/></linearGradient>
  <linearGradient id="${u}ts" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#261c2c"/><stop offset=".6" stop-color="#100a14"/><stop offset="1" stop-color="#3a3440"/></linearGradient>
  <linearGradient id="${u}lt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2232"/><stop offset="1" stop-color="${P.lidT}"/></linearGradient>
  <linearGradient id="${u}lb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.lidB}"/><stop offset="1" stop-color="#2a2030"/></linearGradient>
  <linearGradient id="${u}rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ph === 4 ? '#3a2430' : '#2e2436'}"/><stop offset=".5" stop-color="${ph === 4 ? '#1e1218' : '#1a141e'}"/><stop offset="1" stop-color="#0a070c"/></linearGradient>
  <linearGradient id="${u}bn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P.bone}"/><stop offset="1" stop-color="${P.bone2}"/></linearGradient>
  <radialGradient id="${u}i" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${ir[0]}"/><stop offset=".38" stop-color="${ir[1]}"/><stop offset=".74" stop-color="${ir[2]}"/><stop offset="1" stop-color="${ir[3]}"/></radialGradient>
  <radialGradient id="${u}h" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000"/><stop offset=".75" stop-color="#050308"/><stop offset="1" stop-color="#1e1424"/></radialGradient>
  <radialGradient id="${u}gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${ir[1]}" stop-opacity=".55"/><stop offset="1" stop-color="${ir[1]}" stop-opacity="0"/></radialGradient>
  <linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a5262"/><stop offset=".45" stop-color="#14141e"/><stop offset=".7" stop-color="#222430"/><stop offset="1" stop-color="#08080c"/></linearGradient>
  <linearGradient id="${u}gl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a8c0cc" stop-opacity="0"/><stop offset=".5" stop-color="#c8d8e0" stop-opacity=".45"/><stop offset="1" stop-color="#a8c0cc" stop-opacity="0"/></linearGradient>
  <radialGradient id="${u}bk" cx=".5" cy=".5" r=".5"><stop offset=".45" stop-color="${ph === 4 ? '#3a2036' : '#30244a'}" stop-opacity=".5"/><stop offset="1" stop-color="#30244a" stop-opacity="0"/></radialGradient>
  <clipPath id="${u}c"><path d="${ph === 4 ? PORTAL_IN : EYE_IN}"/></clipPath></defs>`;
}
function taper(pts, w0, w1 = .6){
  const L = [], R = [], n = pts.length;
  for(let i = 0; i < n; i++){ const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, f = i / (n - 1), w = (w0 * (1 - f) + w1 * f) / 2;
    L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); }
  const pt = q => r2(q[0]) + ' ' + r2(q[1]);
  let d = 'M' + pt(L[0]); for(let i = 1; i < n; i++) d += ' L' + pt(L[i]);
  d += ' Q' + pt([pts[n - 1][0] + (pts[n - 1][0] - pts[n - 2][0]) * .8, pts[n - 1][1] + (pts[n - 1][1] - pts[n - 2][1]) * .8]) + ' ' + pt(R[n - 1]);
  for(let i = n - 2; i >= 0; i--) d += ' L' + pt(R[i]);
  return d + ' Z';
}
function curve(x0, y0, len, ang, curl, n = 14){ const Q = []; let x = x0, y = y0, a = ang; const st = len / (n - 1);
  for(let i = 0; i < n; i++){ Q.push([x, y]); const f = i / (n - 1); a += curl * f * f * .09; x += Math.cos(a) * st; y += Math.sin(a) * st; } return Q; }
const ptl = pts => 'M' + pts.map(p => r2(p[0]) + ' ' + r2(p[1])).join(' L');
const hook = (x, y, a, L, u, s = 1) => `<path d="${taper(curve(x, y, L, a, 7 * s, 9), 4.6, .6)}" fill="url(#${u}bn)" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>`;
function tentacles(u, ph){
  let o = '';
  [[-1, 40, 150, 150, .82], [1, 262, 164, 116, .2]].forEach(([s, x, y, len, ang], i) => {
    const pts = curve(x + s * 4, y + 6, len, Math.PI * ang, s * (ph === 4 ? 7 : 5.5), 20);
    o += `<g class="om-arm" data-i="${i}" data-px="${x}" data-py="${y}"><path d="${taper(pts, 18, .9)}" fill="url(#${u}ts)" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="${ptl(pts.slice(1, 12).map(p => [p[0], p[1] - 2]))}" fill="none" stroke="#3a2c40" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>${hook(pts[9][0], pts[9][1] + 3, Math.PI / 2 + s * .5, 5.75, u, -s)}</g>`;
  });
  o += `<g class="om-veil"><path d="M58 194 C52 222 62 240 74 256 L80 240 L90 262 L98 244 L108 266 C114 246 124 242 130 270 L138 248 L148 272 L156 250 C166 270 174 254 182 266 L190 246 L198 262 L206 244 L214 258 C232 248 246 226 244 192 Z" fill="#100a14" stroke="${K}" stroke-width="2" stroke-linejoin="round"/></g>`;
  const xs = [70, 98, 126, 158, 188, 222], Ls = [70, 92, 60, 98, 74, 56];
  xs.forEach((x, i) => {
    const dir = i < 3 ? -1 : 1, y0 = 200 - Math.abs(i - 2.5) * 3, L = Ls[i] + (ph === 4 ? 8 : 0);
    const pts = curve(x, y0, L, Math.PI / 2 + dir * .08 + (hsh(i) - .5) * .2, dir * (1.2 + hsh(i + 4) * 1.6) * (i % 2 ? 1 : -1), 16);
    o += `<g class="om-tent" data-i="${i}" data-px="${x}" data-py="${y0}"><path d="${taper(pts, 12 + hsh(i) * 4, .5)}" fill="url(#${u}t)" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="${ptl(pts.slice(1, 9).map(p => [p[0] - dir * 1.4, p[1]]))}" fill="none" stroke="#33283a" stroke-width="1" stroke-linecap="round" opacity=".8"/>${i === 1 || i === 4 ? hook(pts[9][0], pts[9][1], Math.PI / 2 - dir * 1.1, 7, u, dir) : ''}</g>`;
  });
  return o;
}
const spurs = u => [[70, 76, -2.25, 40, 6], [236, 66, -.8, 36, -5], [36, 132, -2.9, 26, 4]].map(([x, y, a, L, c]) => { const pts = curve(x, y, L, a, c, 9);
  return `<path d="${taper(pts, L * .36, .7)}" fill="url(#${u}bn)" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/><path d="${ptl(pts.slice(2, 6).map(p => [p[0] + 1, p[1] - 1]))}" fill="none" stroke="#d8ccb4" stroke-width=".9" stroke-linecap="round" opacity=".3"/>`; }).join('');
const splinters = () => [200, 238, 302, 340].map((deg, i) => { const a = deg * Math.PI / 180, x = r2(CX + Math.cos(a) * 158), y = r2(CY + 10 + Math.sin(a) * 120), s = 6 + (i % 3) * 2;
  return `<g class="om-spl" data-i="${i}"><path d="M${x - s} ${y + s * .2} L${x - s * .2} ${y - s * .5} L${x + s} ${y - s * .2} L${x + s * .4} ${y + s * .45} Z" fill="#8a7e6c" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="${x - s}" cy="${y}" r="${r2(s * .34)}" fill="#8a7e6c" stroke="${K}" stroke-width="1.2"/><path d="M${x - s * .3} ${y - s * .25} L${x + s * .6} ${y - s * .1}" stroke="#c8bca4" stroke-width=".9" opacity=".45"/></g>`; }).join('');
function chains(){ const x = 60, y = 196, n = 5, a = -.25; let o = `<g class="om-chain" data-i="0" data-px="${x}" data-py="${y}"><circle cx="${x}" cy="${y}" r="3.2" fill="#0a060c" stroke="${K}" stroke-width="1"/>`;
  for(let i = 0; i < n; i++){ const px = r2(x + Math.sin(a) * (i * 7.4 + 5)), py = r2(y + Math.cos(a) * (i * 7.4 + 5)), v = i % 2, tr = `rotate(${r2(-a * 57)} ${px} ${py})`;
    o += `<ellipse cx="${px}" cy="${py}" rx="${v ? 1.6 : 3.4}" ry="4.6" fill="none" stroke="${K}" stroke-width="3.6" transform="${tr}"/><ellipse cx="${px}" cy="${py}" rx="${v ? 1.6 : 3.4}" ry="4.6" fill="none" stroke="#4e4856" stroke-width="1.6" transform="${tr}"/>`; }
  return o + '</g>'; }
function veinsScars(ph){
  const V = ['M70 104 C84 112 86 124 98 128 M84 116 L78 132', 'M224 96 C214 108 220 118 208 126 M218 110 L230 118', 'M46 168 C60 164 70 172 80 168 M60 166 L58 180', 'M256 158 C244 164 240 176 228 178 M246 168 L250 182'];
  const n = ph === 1 ? 1 : ph === 4 ? 3 : 2;
  return V.slice(0, n).map((d, i) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/><path class="om-vn" data-i="${i}" d="${d}" fill="none" stroke="${P.flesh}" stroke-width="1.2" stroke-linecap="round"/>`).join('')
    + `<path d="M78 84 Q96 70 116 66" fill="none" stroke="#050308" stroke-width="3" stroke-linecap="round"/><path d="M78 84 Q96 70 116 66" fill="none" stroke="#4a3a44" stroke-width="1" stroke-linecap="round"/>`
    + [[88, 74], [102, 69]].map(([x, y]) => `<path d="M${x - 2} ${y - 4} L${x + 2} ${y + 4}" stroke="#7a6a6a" stroke-width="1.1" stroke-linecap="round"/>`).join('');
}
/* Runenring: 8 Kerben; lv[i] = 0 (leer) | 1..3 Striche (25/50/75 %) */
const RING = {cx:CX, cy:50, R:19};
function runeRing(lv, broken){
  const {cx, cy, R} = RING; let o = `<g class="om-ring">`;
  if(broken){
    o += [`M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx - 4} ${cy - R + .4}`, `M${cx + 6} ${cy - R + 1} A${R} ${R} 0 0 1 ${cx + R - 2} ${cy + 7}`, `M${cx - 12} ${cy + 15} A${R} ${R} 0 0 0 ${cx + 9} ${cy + 17}`].map(d => `<path d="${d}" fill="none" stroke="${K}" stroke-width="8.5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#221a28" stroke-width="5"/>`).join('')
      + `<path d="M${cx - 4} ${cy - R - 3} l3 5 l-2 3 M${cx + R - 1} ${cy + 8} l4 3 l-1 4 M${cx - R - 2} ${cy + 3} l-3 4" stroke="${P.tq}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".75"/>`;
  } else {
    o += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${K}" stroke-width="9"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#221a28" stroke-width="5.4"/>`;
    for(let i = 0; i < 8; i++){
      const a = (-90 + i * 45) * Math.PI / 180, x = r2(cx + Math.cos(a) * R), y = r2(cy + Math.sin(a) * R), n = lv[i] || 0;
      let bars = '';
      if(n){ const w = 1.5, gap = .8, tot = n * w + (n - 1) * gap; for(let k = 0; k < n; k++){ const bx = r2(x - tot / 2 + k * (w + gap)); bars += `<rect class="om-bar" x="${bx}" y="${r2(y - 3.6)}" width="${w}" height="7.2" rx=".5" fill="${P.rune}"/>`; } }
      o += `<g class="om-notch${n ? ' lit' : ''}" data-i="${i}" data-n="${n}" transform="rotate(${i * 45} ${x} ${y})">${n ? `<rect class="om-nglow" x="${r2(x - 4.2)}" y="${r2(y - 5)}" width="8.4" height="10" rx="2" fill="${P.rune}" opacity=".2"/>` : ''}
        <rect x="${r2(x - 3.2)}" y="${r2(y - 4)}" width="6.4" height="8" rx="1" fill="#0a070c" stroke="${n ? '#7a6028' : '#3a3040'}" stroke-width=".8"/>${bars}</g>`;
    }
  }
  return o + `<path d="M${cx - 7} ${cy} Q${cx} ${cy + 5} ${cx + 7} ${cy}" fill="none" stroke="${broken ? P.tq : '#3a3040'}" stroke-width="1.6" stroke-linecap="round"/></g>`;
}
function sclera(){
  let o = `<ellipse cx="${CX}" cy="${CY + 2}" rx="80" ry="36" fill="#1c1418"/>`;
  [[70, 128, 0], [230, 128, Math.PI], [96, 150, -.6], [206, 108, Math.PI - .6]].forEach(([x, y, a], i) => { o += `<path d="${ptl(curve(x, y, 26 + hsh(i) * 10, a, (hsh(i + 3) - .5) * 12, 6))}" fill="none" stroke="#5a1e2a" stroke-width="${r2(1.6 - hsh(i) * .5)}" stroke-linecap="round" opacity=".85"/>`; });
  return o;
}
function iris(u, ph){
  let o = `<circle class="om-iglow" cx="${CX}" cy="${CY}" r="${ph === 4 ? 66 : 50}" fill="url(#${u}gw)" opacity=".5"/><g class="om-iris">`;
  if(ph !== 4){
    o += `<circle cx="${CX}" cy="${CY}" r="35" fill="url(#${u}i)" stroke="${K}" stroke-width="2"/><circle cx="${CX}" cy="${CY}" r="32.6" fill="none" stroke="#3a2a10" stroke-width="2.4" opacity=".55"/>`;
    for(let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2 + .08, r0 = 11 + (i % 2) * 2, r1 = 30 - (i % 3) * 3;
      o += `<path d="M${r2(CX + Math.cos(a) * r0)} ${r2(CY + Math.sin(a) * r0)} L${r2(CX + Math.cos(a + .06) * r1)} ${r2(CY + Math.sin(a + .06) * r1)}" stroke="#6a4416" stroke-width=".9" opacity=".55"/>`; }
    o += `<circle cx="${CX}" cy="${CY}" r="20" fill="none" stroke="#8a6020" stroke-width="1.1" opacity=".6"/>`;
    if(ph === 2) o += `<circle cx="${CX}" cy="${CY}" r="38.2" fill="none" stroke="${K}" stroke-width="4.4"/><circle cx="${CX}" cy="${CY}" r="38.2" fill="none" stroke="#8a96a4" stroke-width="1.8"/><path d="M${CX - 30} ${CY - 24} A38 38 0 0 1 ${CX - 6} ${CY - 37.6}" fill="none" stroke="#d8e0e8" stroke-width="1" opacity=".5"/>`;
    o += `<g class="om-pupil"><ellipse cx="${CX}" cy="${CY}" rx="7" ry="27" fill="#030205" stroke="#1e1424" stroke-width="1"/></g>`;
    if(ph === 3){ const d = `M${CX - 33} ${CY - 12} L${CX - 18} ${CY - 6} L${CX - 10} ${CY - 14} L${CX + 2} ${CY - 2} L${CX + 12} ${CY - 8} L${CX + 22} ${CY + 4} L${CX + 34} ${CY + 2} M${CX - 10} ${CY - 14} L${CX - 8} ${CY - 24} M${CX + 12} ${CY - 8} L${CX + 16} ${CY + 14}`;
      o += `<path d="${d}" fill="none" stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path class="om-crack" d="${d}" fill="none" stroke="${P.tq}" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/>`; }
  } else {
    let d = ''; for(let i = 0; i < 40; i++){ const a = i / 40 * Math.PI * 2, r = 49 + (hsh(i * 1.7) - .5) * 8 - (i % 9 === 4 ? 9 : 0); d += (i ? 'L' : 'M') + r2(CX + Math.cos(a) * r) + ' ' + r2(CY + Math.sin(a) * r); }
    o += `<path d="${d}Z" fill="url(#${u}i)" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>`;
    for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2 + hsh(i) * .3; o += `<path d="${ptl(curve(CX + Math.cos(a) * 47, CY + Math.sin(a) * 47, 16 + hsh(i + 1) * 10, a + Math.PI, (hsh(i + 5) - .5) * 14, 6))}" fill="none" stroke="#5a2418" stroke-width="${r2(1.8 - hsh(i) * .6)}" stroke-linecap="round" opacity=".85"/>`; }
    for(let i = 0; i < 18; i++){ const a = i / 18 * Math.PI * 2, r0 = 24, r1 = 44 - (i % 3) * 4;
      o += `<path d="M${r2(CX + Math.cos(a) * r0)} ${r2(CY + Math.sin(a) * r0)} Q${r2(CX + Math.cos(a + .35) * (r0 + r1) / 2)} ${r2(CY + Math.sin(a + .35) * (r0 + r1) / 2)} ${r2(CX + Math.cos(a + .5) * r1)} ${r2(CY + Math.sin(a + .5) * r1)}" fill="none" stroke="#6a5a1c" stroke-width=".9" opacity=".5"/>`; }
    const cr = [[.3, 30], [1.6, 26], [2.7, 34], [3.9, 24], [5.1, 30]].map(([a, L]) => { let p = `M${r2(CX + Math.cos(a) * 22)} ${r2(CY + Math.sin(a) * 22)}`, r = 22; for(let k = 0; k < 4; k++){ r += L / 4; const b = a + (k % 2 ? .12 : -.1); p += ` L${r2(CX + Math.cos(b) * r)} ${r2(CY + Math.sin(b) * r)}`; } return p; }).join(' ');
    o += `<path d="${cr}" fill="none" stroke="#020103" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>`;
    o += `<g class="om-ipts">${Array.from({length:7}, (_, i) => `<circle class="om-ipt" data-i="${i}" cx="${CX}" cy="${CY}" r="${r2(1 + hsh(i) * 1.2)}" fill="${i % 3 ? '#2a2018' : '#d8cc90'}"/>`).join('')}</g>`;
    let hd = ''; for(let i = 0; i < 22; i++){ const a = i / 22 * Math.PI * 2, r = 22 + (hsh(i * 3.3) - .5) * 5; hd += (i ? 'L' : 'M') + r2(CX + Math.cos(a) * r) + ' ' + r2(CY + Math.sin(a) * r); }
    o += `<g class="om-pupil"><path class="om-evh" d="${hd}Z" fill="none" stroke="#3a2840" stroke-width="7" opacity=".45" transform="${pv(CX, CY, 'scale(1.12)')}"/><path d="${hd}Z" fill="url(#${u}h)" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><path class="om-ev" d="${hd}Z" fill="none" stroke="#5a4068" stroke-width="1.4" transform="${pv(CX, CY, 'scale(1.06)')}"/></g>`;
  }
  return o + `</g>`;
}
function teeth(top){ let o = '';
  for(let i = 0; i < 7; i++){ const t = .1 + i * .133, x = 50 + 200 * t, y = top ? 84 + 52 * t * (1 - t) : 176 - 44 * t * (1 - t), L = 5 + hsh(i + (top ? 0 : 20)) * 4, w = 2.8;
    o += top ? `<path d="M${r2(x - w)} ${r2(y - 1)} L${r2(x + (hsh(i) - .5) * 2)} ${r2(y + L)} L${r2(x + w)} ${r2(y - 1)} Z" fill="#a89c86" stroke="${K}" stroke-width=".8" stroke-linejoin="round"/>`
      : `<path d="M${r2(x - w)} ${r2(y + 1)} L${r2(x + (hsh(i) - .5) * 2)} ${r2(y - L)} L${r2(x + w)} ${r2(y + 1)} Z" fill="#9a8e78" stroke="${K}" stroke-width=".8" stroke-linejoin="round"/>`; }
  return o; }
const lids = u => ({top:`<path d="M50 20 H250 V84 Q150 110 50 84 Z" fill="url(#${u}lt)"/>${teeth(1)}<path d="M56 85 Q150 110 244 85" fill="none" stroke="#3a2c40" stroke-width="1.2" transform="translate(0 -9)" opacity=".8"/><path d="M50 84 Q150 110 250 84" fill="none" stroke="${K}" stroke-width="3"/>`,
  bot:`<path d="M50 240 H250 V176 Q150 154 50 176 Z" fill="url(#${u}lb)"/>${teeth(0)}<path d="M50 176 Q150 154 250 176" fill="none" stroke="${K}" stroke-width="2.6"/><path d="M70 184 Q150 166 230 184" fill="none" stroke="#2e2434" stroke-width="1.2" opacity=".8"/>`});
const lashes = u => [86, 116, 150, 184, 214].map((x, i) => { const t = (x - 50) / 200, ey = 84 + 52 * t * (1 - t) - 1, s = x < 150 ? -1 : 1, a = -Math.PI / 2 + s * (.35 + Math.abs(x - 150) * .004);
  return `<path d="${taper(curve(x, ey, 14 - Math.abs(x - 150) * .03 + hsh(i) * 3, a, s * 13, 9), 4.6, .5)}" fill="url(#${u}bn)" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>`; }).join('');
const lowHooks = u => [[100, 160, .35], [200, 160, -.35]].map(([x, y, a], i) => hook(x, y, Math.PI / 2 + a, 9 + i % 2 * 2, u, a > 0 ? -1 : 1)).join('');
const TEARS = {1:[[104, 158, 36]], 2:[[104, 158, 40]], 3:[[104, 158, 42], [198, 160, 30]], 4:[[112, 196, 40], [180, 200, 46], [80, 176, 30], [214, 178, 36]]};
const tears = ph => TEARS[ph].map(([x, y, L], i) => { const bx = x - 2 + (i % 2 ? 2 : -1), by = y + L;
  return `<g class="om-tear" data-i="${i}"><path d="M${x - 2.2} ${y} Q${x - 3} ${r2(y + L * .5)} ${bx - 1.6} ${by} Q${bx} ${by + 4} ${bx + 1.6} ${by} Q${x + 1} ${r2(y + L * .5)} ${x + 2.2} ${y} Z" fill="#030205" stroke="${K}" stroke-width=".8"/><path d="M${x - .6} ${y + 4} L${bx - .2} ${by - 6}" stroke="#3a3444" stroke-width=".7" opacity=".7"/>
    <g class="om-drop" data-x="${bx}" data-y="${by}"><path d="M${bx} ${by + 1} Q${bx - 3} ${by + 6} ${bx} ${by + 8} Q${bx + 3} ${by + 6} ${bx} ${by + 1} Z" fill="#030205" stroke="${K}" stroke-width=".6"/></g></g>`; }).join('');
const WINGS = [{d:'M66 92 L4 52 L22 96 L-6 118 L54 124 Z', rx:66, ry:108}, {d:'M60 150 L-2 160 L18 178 L4 204 L62 178 Z', rx:60, ry:164}, {d:'M234 92 L296 52 L278 96 L306 118 L246 124 Z', rx:234, ry:108}, {d:'M240 150 L302 160 L282 178 L296 204 L238 178 Z', rx:240, ry:164}, {d:'M128 36 L118 -4 L144 14 L158 -10 L170 32 Z', rx:150, ry:34}];
const wings = u => WINGS.map((w, i) => `<g class="om-wing" data-i="${i}" data-px="${w.rx}" data-py="${w.ry}"><path d="${w.d}" fill="url(#${u}g)" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="${w.d}" fill="none" stroke="#7a8494" stroke-width="1" stroke-linejoin="round" opacity=".55" transform="${pv(w.rx, w.ry, 'scale(.86)')}"/><path d="M${w.rx} ${w.ry} l${i % 2 ? 9 : -7} -6 l4 8" fill="none" stroke="#06060a" stroke-width="1.2"/>
  <path class="om-glint" d="${w.d}" fill="url(#${u}gl)" opacity=".2" transform="${pv(w.rx, w.ry, 'scale(.6 .25) rotate(-20)')}"/></g>`).join('');
function portalRim(u){ let d = ''; const n = 22;
  for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, a2 = (i + .5) / n * Math.PI * 2, q1 = 64 + hsh(i + 9) * 6, q2 = 80 + hsh(i + 3) * 18;
    d += (i ? 'L' : 'M') + r2(CX + Math.cos(a) * q1 * 1.18) + ' ' + r2(CY + Math.sin(a) * q1 * .92) + ' L' + r2(CX + Math.cos(a2) * q2 * 1.18) + ' ' + r2(CY + Math.sin(a2) * q2 * .92); }
  return `<g class="om-rim"><path d="${d}Z" fill="url(#${u}rim)" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/><path d="${d}Z" fill="none" stroke="#5a2232" stroke-width="1" opacity=".6" transform="${pv(CX, CY, 'scale(.93)')}"/>
    <path d="${PORTAL_IN}" fill="none" stroke="#3a1e2a" stroke-width="5" transform="${pv(CX, CY, 'scale(1.09)')}" opacity=".9"/><path d="${PORTAL_IN}" fill="#050307" stroke="${K}" stroke-width="2.6"/></g>`; }
function rimTeeth(){ let tt = ''; for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2 + .1, r = 54, L = 8 + hsh(i + 30) * 5, x = CX + Math.cos(a) * r * 1.18, y = CY + Math.sin(a) * r * .92, nx = -Math.cos(a), ny = -Math.sin(a), tx = -ny, ty = nx;
  tt += `<path d="M${r2(x + tx * 3)} ${r2(y + ty * 3)} L${r2(x + nx * L)} ${r2(y + ny * L)} L${r2(x - tx * 3)} ${r2(y - ty * 3)} Z" fill="#a09480" stroke="${K}" stroke-width=".8" stroke-linejoin="round"/>`; } return `<g class="om-rimt">${tt}</g>`; }
const FRAYS = [[38, 120, -1], [262, 120, 1], [52, 186, -1], [250, 186, 1], [96, 52, -1], [212, 66, 1]];
const frays = n => FRAYS.slice(0, n).map(([x, y, s], i) => { const d = `M${x} ${y} q${s * 12} ${-6 + i} ${s * 18} 6 t${s * 14} 10 t${s * 10} 12`;
  return `<g class="om-fray" data-i="${i}" data-px="${x}" data-py="${y}"><path d="${d}" fill="none" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#3e3046" stroke-width="1.4" stroke-linecap="round"/></g>`; }).join('');
function particles(){ let o = '<g class="om-parts">';
  for(let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2 + hsh(i), r = 150 + hsh(i + 2) * 30, x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r * .7, s = 2 + hsh(i + 4) * 2.4, bone = i % 3 === 0;
    o += `<g class="om-pt" data-i="${i}" data-x="${r2(x)}" data-y="${r2(y)}"><path d="M${r2(x - s)} ${r2(y)} L${r2(x - s * .2)} ${r2(y - s * 1.1)} L${r2(x + s)} ${r2(y - s * .2)} L${r2(x + s * .3)} ${r2(y + s * .8)} Z" fill="${bone ? '#8a7e6c' : '#3a3440'}" stroke="${K}" stroke-width=".8"/></g>`; }
  return o + '</g>'; }
const ash = () => '<g class="om-ashs">' + Array.from({length:6}, (_, i) => `<circle class="om-ash" data-i="${i}" data-x="${r2(40 + hsh(i * 4.1) * 220)}" data-y="${r2(120 + hsh(i * 2.7) * 120)}" cx="0" cy="0" r="${r2(.8 + hsh(i + 8) * 1.3)}" fill="${i % 4 ? P.ash : '#9a8a6a'}"/>`).join('') + '</g>';
const memLv = m => Array.isArray(m) ? m.slice(0, 8).map(v => Math.max(0, Math.min(3, v | 0))) : Array.from({length:8}, (_, i) => i < (m | 0) ? 2 : 0);
function svg(ph, o = {}){
  ph = Math.max(1, Math.min(4, ph | 0 || 1));
  const u = 'oma' + (++uidN), L = lids(u), w = o.w || (ph === 2 || ph === 3 ? 240 : 268), unr = Math.max(0, Math.min(6, o.unr == null ? 2 : o.unr | 0));
  const veins3 = ph === 3 ? `<path d="M88 76 l10 12 l-4 10 l12 8 M214 80 l-8 14 l6 8 l-10 10" fill="none" stroke="${K}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path class="om-vein" d="M88 76 l10 12 l-4 10 l12 8 M214 80 l-8 14 l6 8 l-10 10" fill="none" stroke="${P.tq}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>` : '';
  const HL = `<g class="om-hl"><circle cx="${CX - 13}" cy="${CY - 15}" r="3.4" fill="#f4ecd8" opacity=".45"/><circle cx="${CX + 9}" cy="${CY + 13}" r="1.3" fill="#f4ecd8" opacity=".25"/></g>`;
  const eye = ph === 4 ? `${portalRim(u)}<g clip-path="url(#${u}c)"><rect x="40" y="40" width="220" height="180" fill="#050307"/>${iris(u, 4)}</g>${rimTeeth()}`
    : `<path d="${EYE_OUT}" fill="url(#${u}rim)" stroke="${K}" stroke-width="2.6"/><path d="M62 128 Q150 62 238 128" fill="none" stroke="#3a2c44" stroke-width="1.4" opacity=".9"/>
       <g class="om-lowh">${lowHooks(u)}</g><path d="${EYE_IN}" fill="#140e16" stroke="${K}" stroke-width="2.4"/>
       <g clip-path="url(#${u}c)">${sclera()}${iris(u, ph)}${HL}<g class="om-lidB">${L.bot}</g><g class="om-lidT">${L.top}</g></g><g class="om-lash">${lashes(u)}</g>`;
  return `<svg class="om-svg om-p${ph}" width="${w}" height="${r2(w * 286 / 300)}" viewBox="0 0 300 286" overflow="visible" data-ph="${ph}" data-unr="${unr}" data-seed="${r2(hsh(uidN) * 20)}">${defs(u, ph)}
  <ellipse cx="150" cy="124" rx="168" ry="138" fill="url(#${u}bk)"/><ellipse class="om-shadow" cx="150" cy="278" rx="${ph === 4 ? 124 : 108}" ry="9" fill="#000" opacity=".6"/>
  ${ph === 4 ? particles() : ''}<g transform="${pv(CX, CY, `scale(${SC})`)}">
  ${ph <= 2 ? `<g class="om-spls">${splinters()}</g>` : ph === 3 ? `<g class="om-spls" opacity=".9">${splinters()}</g>` : ''}
  ${ph === 2 ? `<g class="om-wings">${wings(u)}</g>` : ''}
  <g class="om-body"><g class="om-tents">${tentacles(u, ph)}</g><g class="om-spurs">${spurs(u)}</g>
    ${ph === 4 ? `<path class="om-aura" d="${MASS}" fill="none" stroke="#4a3050" stroke-width="10" opacity=".3" stroke-linejoin="round"/>` : ''}
    <g class="om-mass"><path d="${MASS}" fill="url(#${u}m)" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="${MASS}" fill="url(#${u}v)"/>
      <path class="om-rl" d="M27 160 C21 124 37 92 67 71 C99 49 149 41 177 16" fill="none" stroke="#a898cc" stroke-width="2.6" stroke-linecap="round" opacity=".45"/>
      <path class="om-rl" d="M186 14 C186 30 206 38 230 56 C252 74 262 92 259 118" fill="none" stroke="#8e82b4" stroke-width="2" stroke-linecap="round" opacity=".38"/>
      <path class="om-rl" d="M264 126 C277 140 282 160 271 181" fill="none" stroke="#8e82b4" stroke-width="1.8" stroke-linecap="round" opacity=".38"/>
      <path d="M272 184 C258 208 230 220 200 226 Q150 236 100 226 C62 218 30 200 22 166 C60 198 110 208 150 208 C196 208 240 200 272 184 Z" fill="#030205" opacity=".6"/>
      <path d="M56 178 Q150 208 244 178" fill="none" stroke="#0a070c" stroke-width="2" stroke-linecap="round" opacity=".8"/><path d="M96 78 Q150 58 204 78" fill="none" stroke="#0a070c" stroke-width="2" stroke-linecap="round" opacity=".7"/>
      ${veinsScars(ph)}${veins3}${ph === 4 ? frays(unr) : ''}${ph === 4 ? '' : runeRing(memLv(o.mem), ph === 3)}
      ${eye}${ph === 4 ? `<circle cx="${CX - 22}" cy="${CY - 24}" r="2.8" fill="#f4ecd8" opacity=".4"/>` : ''}
      <g class="om-tears">${tears(ph)}</g></g><g class="om-chains">${ph === 1 ? chains() : ''}</g></g>${ash()}</g></svg>`;
}

/* ---------- Pose (nur transform + opacity) ---------- */
const LID_OPEN = {1:.66, 2:0, 3:.14, 4:0};
function pose(root, st){
  const S = root && (root.matches && root.matches('svg.om-svg') ? root : root.querySelector && root.querySelector('svg.om-svg')); if(!S) return; const ph = +S.dataset.ph, t = st.t || 0;
  const QC = S._omQ || (S._omQ = {}), q = sel => QC[sel] || (QC[sel] = S.querySelectorAll(sel)), set = (el, v) => el && el.setAttribute('transform', v);
  const q1 = sel => ('1' + sel in QC) ? QC['1' + sel] : (QC['1' + sel] = S.querySelector(sel));
  const br = st.breath != null ? st.breath : Math.sin(t / 5.4 * Math.PI * 2);
  const sy = 1 + .012 + br * .014 + (st.squash || 0), sx = 1 - br * .006 + (st.stretch || 0);
  set(q1('.om-body'), `translate(${r2(st.dx || 0)} ${r2((st.dy || 0) + br * 1.2)}) ${pv(150, 222, `scale(${r2(sx * (st.scale || 1))} ${r2(sy * (st.scale || 1))})`)} ${st.shake ? `translate(${r2(Math.sin(t * 90) * st.shake)} ${r2(Math.cos(t * 77) * st.shake * .5)})` : ''}`);
  q('.om-arm').forEach(g => { const i = +g.dataset.i, a = Math.sin(t * (ph === 4 ? 1.2 : .55) + i * 2.3) * (ph === 4 ? 5 : 3) + (st.armA || 0) * (i ? 1 : -1); set(g, `rotate(${r2(a)} ${g.dataset.px} ${g.dataset.py})`); });
  q('.om-tent').forEach(g => { const i = +g.dataset.i, a = Math.sin(t * (ph === 4 ? 1.3 : .7) + i * 1.1) * (ph === 4 ? 6 : 3) + (st.tentA || 0) * (i < 3 ? -1 : 1); set(g, `rotate(${r2(a)} ${g.dataset.px} ${g.dataset.py})`); });
  q('.om-chain').forEach(g => set(g, `rotate(${r2(Math.sin(t * .8) * 4 + (st.armA || 0) * .3)} ${g.dataset.px} ${g.dataset.py})`));
  q('.om-spl').forEach(g => { const i = +g.dataset.i; set(g, `translate(${r2(Math.sin(t * .5 + i) * 2)} ${r2(Math.sin(t * .7 + i * 2) * 3 + (st.splDrop || 0) * (20 + i * 4))}) rotate(${r2(Math.sin(t * .4 + i) * 6)} ${CX} ${CY})`); g.setAttribute('opacity', r2(st.splOp != null ? st.splOp : 1)); });
  q('.om-wing').forEach(g => { const i = +g.dataset.i; set(g, `rotate(${r2(Math.sin(t * .6 + i * 1.7) * 4 + (st.wingA || 0) * (i < 2 ? -1 : 1))} ${g.dataset.px} ${g.dataset.py}) ${pv(+g.dataset.px, +g.dataset.py, `scale(${r2(st.wingS != null ? st.wingS : 1)})`)}`); g.setAttribute('opacity', r2(st.wingOp != null ? st.wingOp : 1)); });
  q('.om-glint').forEach((g, i) => g.setAttribute('opacity', r2(.1 + .2 * Math.max(0, Math.sin(t * 1.1 + i * 2.1)) ** 6)));
  q('.om-fray').forEach(g => { const i = +g.dataset.i; set(g, `rotate(${r2(Math.sin(t * 1.6 + i) * 7)} ${g.dataset.px} ${g.dataset.py})`); });
  q('.om-pt').forEach(g => { const i = +g.dataset.i, x = +g.dataset.x, y = +g.dataset.y, k = ((t * (st.sog != null ? st.sog : 1) / 3.6 + hsh(i * 9)) % 1), e = k * k;
    set(g, `translate(${r2((CX - x) * e)} ${r2((CY - y) * e)}) ${pv(x, y, `rotate(${r2(k * 200)}) scale(${r2(1 - e * .8)})`)}`); g.setAttribute('opacity', r2(Math.min(1, k * 5) * (1 - e) * (st.ptOp != null ? st.ptOp : 1))); });
  q('.om-ipt').forEach(g => { const i = +g.dataset.i, a = hsh(i * 5.3) * 6.28 + t * .3, k = ((t * (st.sog != null ? st.sog : 1) / 1.7 + hsh(i * 2.9)) % 1), r = 46 - 26 * k * k;
    set(g, `translate(${r2(Math.cos(a + k * 1.2) * r)} ${r2(Math.sin(a + k * 1.2) * r)})`); g.setAttribute('opacity', r2(Math.min(1, k * 4) * (1 - k * k) * (st.ptOp != null ? st.ptOp : 1))); });
  q('.om-ash').forEach(g => { const i = +g.dataset.i, x = +g.dataset.x, y = +g.dataset.y, k = ((t / (5 + hsh(i) * 3) + hsh(i * 3.3)) % 1);
    set(g, `translate(${r2(x + Math.sin(t * .7 + i) * 8)} ${r2(y - k * 150)})`); g.setAttribute('opacity', r2(Math.sin(k * Math.PI) * .7 * (st.ashOp != null ? st.ashOp : 1))); });
  q('.om-drop').forEach((g, i) => { const k = ((t / 2.6 + i * .37) % 1); set(g, `translate(0 ${r2(k < .4 ? 0 : (k - .4) * (k - .4) * 90)}) ${pv(+g.dataset.x, +g.dataset.y, `scale(${r2(k < .4 ? .4 + k * 1.5 : 1)})`)}`); g.setAttribute('opacity', r2(k < .85 ? 1 : (1 - k) / .15)); });
  const lid = cl(st.lid != null ? st.lid : LID_OPEN[ph]);
  set(q1('.om-lidT'), `translate(0 ${r2(-6 + lid * 52)})`); set(q1('.om-lash'), `translate(0 ${r2(-6 + lid * 52)})`); set(q1('.om-lidB'), `translate(0 ${r2(6 - lid * 19)})`);
  const lk = st.look || [0, 0]; set(q1('.om-iris'), `translate(${r2(lk[0])} ${r2(lk[1])})`);
  const pu = (st.pupil != null ? st.pupil : 1) * (ph === 4 ? 1 + (+S.dataset.unr || 0) * .035 : 1);
  set(q1('.om-pupil'), ph === 4 ? pv(CX, CY, `scale(${r2(pu)}) rotate(${r2(Math.sin(t * .9) * 12)})`) : pv(CX, CY, `scale(${r2(pu)} ${r2(.7 + .3 * Math.min(1.2, pu))})`));
  const irOp = st.irisOp != null ? st.irisOp : 1, irg = q1('.om-iris'); if(irg) irg.setAttribute('opacity', r2(irOp));
  const f = st.flick != null ? st.flick : flick(t);
  q('.om-rl').forEach((g, i) => g.setAttribute('opacity', r2((i ? .32 : .42) + .18 * f)));
  const ig = q1('.om-iglow'); if(ig) ig.setAttribute('opacity', r2((.25 + .45 * f) * irOp * (st.glow != null ? st.glow : 1)));
  const ev = q1('.om-evh'); if(ev) ev.setAttribute('opacity', r2(.3 + .25 * f));
  const au = q1('.om-aura'); if(au) au.setAttribute('opacity', r2(.15 + .25 * f));
  const rs = pv(CX, CY, `scale(${r2(1 + Math.sin(t * 4) * .008 + (st.rimS || 0))}) rotate(${r2(Math.sin(t * .9) * 1.5)})`); set(q1('.om-rim'), rs); set(q1('.om-rimt'), rs);
  const ring = q1('.om-ring'); if(ring) ring.setAttribute('opacity', r2(st.ringOp != null ? st.ringOp : 1));
  q('.om-nglow').forEach(g => g.setAttribute('opacity', r2(.12 + .14 * f)));
  q('.om-vein,.om-crack').forEach((g, i) => g.setAttribute('opacity', r2(.45 + .4 * f * (.6 + .4 * Math.sin(t * 1.5 + i)))));
  q('.om-vn').forEach((g, i) => g.setAttribute('opacity', r2(.6 + .4 * Math.max(0, Math.sin(t * 1.1 + i * .9)))));
  S.setAttribute('opacity', r2(st.op != null ? st.op : 1));
}
/* Idle je Phase: Blinzeln, Umherschauen, Zucken steigend (TW = Freigabe v3) */
const TW = {1:{thr:.94, amp:2.4, pu:.95, trem:0}, 2:{thr:.87, amp:4.2, pu:.91, trem:0}, 3:{thr:.79, amp:6.2, pu:.87, trem:.3}, 4:{thr:.62, amp:7.5, pu:1.14, trem:.7}};
function idle(ph, t, extra = {}){
  const st = {t}, per = ph === 1 ? 7.8 : ph === 4 ? 99 : 9.2, k = (t + 2.1) % per, base = LID_OPEN[ph];
  let c = 0; if(k < .2) c = k / .2; else if(k < .32) c = 1; else if(k < .62) c = 1 - (k - .32) / .3;
  st.lid = base + (1 - base) * c * c * (3 - 2 * c); if(ph === 1) st.lid += Math.sin(t * 1.1) * .03;
  const G = [[0, 0], [-10, 2], [-10, 2], [8, -1], [12, 3], [0, 0], [-6, -2]], gi = Math.floor(t / 2.6), f = Math.min(1, (t / 2.6 - gi) * 2.5), a = G[gi % G.length], b = G[(gi + 1) % G.length];
  const sm = f * f * (3 - 2 * f); st.look = [a[0] + (b[0] - a[0]) * sm, a[1] + (b[1] - a[1]) * sm];
  const w = TW[ph], SL = .36, ti = Math.floor(t / SL), kk = t / SL - ti, on = hsh(ti + ph * 31) > w.thr;
  const env = !on ? 0 : kk < .1 ? (kk / .1) * (kk / .1) * (3 - 2 * kk / .1) : Math.pow(1 - (kk - .1) / .9, 2.2);
  st.twOff = [r2((hsh(ti * 1.7) - .5) * 2 * w.amp * env + Math.sin(t * 37) * w.trem), r2((hsh(ti * 2.3) - .5) * w.amp * .7 * env + Math.cos(t * 29) * w.trem * .6)];
  if(ph === 4) st.look = [st.look[0] * .15, st.look[1] * .15];
  st.look = [st.look[0] + st.twOff[0], st.look[1] + st.twOff[1]];
  st.pupil = (ph === 4 ? 1 + Math.sin(t * .8) * .05 : 1 + Math.sin(t * .5) * .06) * (1 + (w.pu - 1) * env);
  if(ph === 4) st.shake = .35;
  return Object.assign(st, extra);
}

/* ======================= 2. Statussymbole (19x18, viewBox 40x38) ======================= */
const EYE = (cx = 20, cy = 19, sc = 1) => `<g transform="translate(${cx} ${cy}) scale(${sc})"><path d="M-18 0 Q0 -21 18 0 Q0 21 -18 0Z" fill="#8a5ad8" stroke="${KO}" stroke-width="2.6" stroke-linejoin="round"/><circle r="7.6" fill="#ffcf5a" stroke="${KO}" stroke-width="2"/><path d="M0 -6 Q2.4 0 0 6 Q-2.4 0 0 -6Z" fill="${KO}"/><circle cx="-3.2" cy="-3.2" r="1.5" fill="#fff" opacity=".8"/></g>`;
const SV = b => `<svg width="19" height="18" viewBox="0 0 40 38">${b}</svg>`;
const IC = {
  memory: SV(Array.from({length:8}, (_, i) => { const a = (-90 + i * 45) * Math.PI / 180, d = `M${r2(20 + Math.cos(a) * 13.6)} ${r2(19 + Math.sin(a) * 13.6)} L${r2(20 + Math.cos(a) * 17.2)} ${r2(19 + Math.sin(a) * 17.2)}`;
      return `<path d="${d}" stroke="${KO}" stroke-width="5" stroke-linecap="round"/><path d="${d}" stroke="${i % 3 ? '#ffe9a8' : '#6ae8e0'}" stroke-width="2.2" stroke-linecap="round"/>`; }).join('') + EYE(20, 19, .66)),
  remembered: SV(`<g transform="translate(0 -4.4)"><path d="M3 13 Q20 29 37 13" fill="none" stroke="${KO}" stroke-width="6.4" stroke-linecap="round"/><path d="M3 13 Q20 29 37 13" fill="none" stroke="#a87ae8" stroke-width="2.8" stroke-linecap="round"/>`
      + [8, 14, 20, 26, 32].map((x, i) => `<path d="M${x} ${[17, 19.8, 20.8, 19.8, 17][i]} l${r2((x - 20) * .2)} 5" stroke="${KO}" stroke-width="2.6" stroke-linecap="round"/>`).join('')
      + `<path d="M20 27.5 Q26 31 31 29 Q36 27 34 35" fill="none" stroke="${KO}" stroke-width="4.8" stroke-linecap="round"/><path d="M20 27.5 Q26 31 31 29 Q36 27 34 35" fill="none" stroke="#ffcf5a" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="27" r="2.8" fill="#ffe9a8" stroke="${KO}" stroke-width="1.4"/></g>`),
  gaze: SV(`<path d="M20 2 V6 M20 32 V36 M3 19 H5 M35 19 H37" stroke="${KO}" stroke-width="5" stroke-linecap="round"/><path d="M20 2.5 V6 M20 32 V35.5 M3.5 19 H5 M35 19 H36.5" stroke="#ffcf5a" stroke-width="2.2" stroke-linecap="round"/>${EYE(20, 19, .86)}`),
  watched: SV(`<path d="M20 2 L37 19 L20 36 L3 19Z" fill="#3a1a5a" stroke="${KO}" stroke-width="2.6" stroke-linejoin="round"/><path d="M20 8 L31 19 L20 30 L9 19Z" fill="none" stroke="#ffcf5a" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="20" cy="19" r="5.4" fill="#ffcf5a" stroke="${KO}" stroke-width="1.8"/><circle cx="20" cy="19" r="2" fill="${KO}"/><path d="M14 9 L18 5" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".4"/>`),
  reflection: SV(`<path d="M13 2 L33 8 L29 36 L7 31 L5 13Z" fill="#26283e" stroke="${KO}" stroke-width="2.6" stroke-linejoin="round"/><path d="M13 6 L29 11 L26 32 L10 28 L9 14Z" fill="none" stroke="#c8d4f0" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M11 21 L24 8 M13 26 L22 17" stroke="#e8f6ff" stroke-width="1.8" stroke-linecap="round" opacity=".7"/><circle cx="25" cy="26" r="4.6" fill="#ffcf5a" stroke="${KO}" stroke-width="1.8"/><circle cx="25" cy="26" r="1.6" fill="${KO}"/>`),
  shard: SV(`<path d="M20 2 L32 9.5 L32 28.5 L20 36 L8 28.5 L8 9.5Z" fill="#4a7276"/><path d="M20 2 L32 9.5 L32 28.5 L20 36Z" fill="#3a2c4a"/><path d="M20 2 L32 9.5 L32 28.5 L20 36 L8 28.5 L8 9.5Z" fill="none" stroke="${KO}" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="20" cy="19" r="5" fill="#14061e" stroke="${KO}" stroke-width="1.6"/><circle cx="20" cy="19" r="2.4" fill="#6ae8e0"/><path d="M12 11 L12 21" stroke="#e8fffc" stroke-width="1.6" stroke-linecap="round" opacity=".55"/>`),
  fixated: SV(`<g transform="translate(0 -1.9)">${EYE(16, 14, .82)}<g transform="rotate(12 29 27)"><rect x="22.5" y="18" width="12.5" height="17" rx="2.2" fill="#c83a3a" stroke="${KO}" stroke-width="2.2"/><rect x="25.3" y="21.2" width="7" height="6.4" rx="1" fill="#ffe9a8" stroke="${KO}" stroke-width="1.2"/></g></g>`),
  unraveling: SV(`<circle cx="20" cy="14" r="11" fill="#8a5ad8" stroke="${KO}" stroke-width="2.6"/><path d="M11 10 Q20 5 29 11 M10 16 Q20 10 30 17 M14 23 Q22 17 29 20" fill="none" stroke="#3a1a5a" stroke-width="2" stroke-linecap="round"/><path d="M14 7 Q16 5 19 4.5" stroke="#d8b8ff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M17 24 Q13 30 15 36 M24 24 Q27 30 25 36" fill="none" stroke="${KO}" stroke-width="4.6" stroke-linecap="round"/><path d="M17 24 Q13 30 15 36 M24 24 Q27 30 25 36" fill="none" stroke="#b47cff" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 2.4"/>`),
};
IC.res = n => { const arc = (a0, a1, r) => { const p = a => [r2(20 + Math.cos(a * Math.PI / 180) * r), r2(19 + Math.sin(a * Math.PI / 180) * r)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`; };
  return SV([0, 1, 2].map(i => `<path d="${arc(-80 + i * 120, 20 + i * 120, 15.4)}" fill="none" stroke="${KO}" stroke-width="6" stroke-linecap="round"/><path d="${arc(-80 + i * 120, 20 + i * 120, 15.4)}" fill="none" stroke="${i < n ? '#ffcf5a' : '#4a2a6a'}" stroke-width="2.8" stroke-linecap="round"/>`).join('') + EYE(20, 19, .56)); };
IC.res25 = IC.res(1); IC.res50 = IC.res(2); IC.res75 = IC.res(3);
const ICON_KEYS = {memory:'omMemoryIcon', remembered:'omRememberedIcon', gaze:'omGazeIcon', watched:'omWatchedIcon', reflection:'omReflectionIcon', shard:'omShardIcon', fixated:'omFixatedIcon', unraveling:'omUnravelingIcon', res25:'omRes25Icon', res50:'omRes50Icon', res75:'omRes75Icon'};
try { for(const k in ICON_KEYS) SVG[ICON_KEYS[k]] = IC[k]; } catch(x){}
function statusReg(){
  const lock = k => { try { if(typeof LOCKED_BUFFS !== 'undefined'){ if(LOCKED_BUFFS.add) LOCKED_BUFFS.add(k); else if(LOCKED_BUFFS.push && LOCKED_BUFFS.indexOf(k) < 0) LOCKED_BUFFS.push(k); } } catch(x){} };
  const add = (k, icon, label, tip, flag, locked) => { STATUS[k] = Object.assign({}, STATUS[k] || {}, {icon, tip, flag}); if(locked) STATUS[k].locked = true; try { STATUS_LABEL[k] = label; } catch(x){} if(locked) lock(k); };
  add('omMemory', 'omMemoryIcon', 'Memory', n => `Memory: Ommathra remembers ${n} source${n === 1 ? '' : 's'} and takes less damage from them. Unremovable.`, 0, 1);
  add('omGaze', 'omGazeIcon', 'Gaze', () => 'Gaze: attacks target the Watched hero. Unremovable.', 1, 1);
  add('omWatched', 'omWatchedIcon', 'Watched', () => 'Watched: dealt the most damage to Ommathra last turn. Its attacks target this hero.', 1, 1);
  add('omRemembered', 'omRememberedIcon', 'Remembered', () => 'Remembered: Ommathra takes less damage from one of your sources.', 1, 1);
  add('omReflection', 'omReflectionIcon', 'Reflection', () => "Reflection: while it stands, its hero deals 75% less damage to Ommathra. Unremovable.", 1, 1);
  add('omShard', 'omShardIcon', 'Memory Shard', () => 'Memory Shard: holds everything Ommathra remembers about its hero. Destroy it to make Ommathra forget all of it. Unremovable.', 1, 1);
  add('omFixated', 'omFixatedIcon', 'Fixated', () => 'Fixated: if this source is again your top damage source this round, Ommathra remembers it.', 1, 1);
  add('omUnraveling', 'omUnravelingIcon', 'Unraveling', n => `Unraveling ${n}: Ommathra takes more damage.`, 0, 1);
  [25, 50, 75].forEach(p => add('omRes' + p, 'omRes' + p + 'Icon', 'Remembered', () => `Remembered: Ommathra takes ${p}% less damage from this source. Unremovable.`, 1, 1));
}

/* ======================= 3. Echo (Spiegelbild) + Memory Shard ======================= */
/* Augen exakt aus den Avatar-SVGs: [x, y, Groesse] im Avatar-viewBox; Spiegelung uebernimmt die Gruppe. Fehlende Subklasse: Echo ohne Augenleuchten. */
const EYES = {"templar":[[64,35.3],[76,35.3]],"barbarian":[[53.6,38.7],[69.9,38.5]],"gladiator":[[53.5,55],[70.5,55]],"elemental":[[56.2,58.5],[67.8,58.5]],"druid":[[55.8,41],[68.4,41]],"celestial":[[56.2,58.5],[67.8,58.5]],"thief":[[57.4,60],[66.8,60]],"assassin":[[56.4,64],[67.6,64]],"deathbringer":[[56,56.2,1.3],[66.9,55.3,1.3]],"deadeye":[[54.7,43.2],[67.8,43]],"stormweaver":[[53.9,42.6],[67.4,42.6]],"rift":[[53,42.6],[67.6,42.6]],"knockout":[[57,44.1],[67,44.1]],"drunkmaster":[[42,44],[57.6,44.3]],"nightfighter":[[54.6,41.9],[69,41.8]],"acolyte":[[54.2,55.5],[69.3,55.3]],"dreamweaver":[[55.7,47.9],[68.3,47.9]],"tidecaller":[[55.5,44.4],[69,44.4]],"melody":[[54.5,70.7,1.3],[66.8,70.7,1.3]],"dissrapper":[[57.2,41.8],[70.9,41.9]],"popidol":[[55.6,40.7],[68.4,40.7]]};
const CLS_COL = {knight:'#d8b03a', mage:'#4ab0ff', assassin:'#c05ae8', ranger:'#5ac85a', brawler:'#e8803a', soulbinder:'#4ac8b0', eldritch:'#8a5ad8', singer:'#ff7ab8'};
const specCol = spec => { try { for(const c in SPECS) if(SPECS[c].some(s => s.id === spec)) return CLS_COL[c] || '#8a8a8a'; } catch(x){} return '#8a8a8a'; };
const uidS = s => (typeof svgUid === 'function' ? svgUid(s) : s);
const inner = s => s.replace(/^\s*<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
function avatar(spec){ let a = typeof SPEC_ART !== 'undefined' && SPEC_ART[spec]; if(typeof a === 'function') a = a(); return a ? uidS(a) : ''; }
function echoSvg(spec){
  const a = avatar(spec); if(!a) return '';
  const m = a.match(/viewBox="([-\d. ]+)"/), vb = m ? m[1].trim().split(/\s+/).map(Number) : [0, 0, 150, 176];
  const inn = inner(a), id = 'omE' + (++uidN), cx = vb[0] + vb[2] / 2, E = EYES[spec] || [];
  const X = f => r2(vb[0] + vb[2] * f), Y = f => r2(vb[1] + vb[3] * f);
  const crk = `M${X(.3)} ${Y(.34)} l9 7 l-3 9 l8 5 M${X(.66)} ${Y(.55)} l-8 5 l3 8 l-7 6 M${X(.42)} ${Y(.8)} l7 -6 l6 4`;
  const smoke = [.22, .4, .58, .76].map((f, i) => `<path class="om-smoke" d="M${X(f) - 12} ${Y(.97)} q6 -${14 + i * 3} 12 -${6 + i * 2} q6 ${8 - i} 12 ${6 + i * 2}" fill="#0a080e" stroke="#050308" stroke-width="1.2" opacity=".85"/>`).join('');
  return `<svg class="om-echo-svg" width="${vb[2]}" height="${vb[3]}" viewBox="${vb.join(' ')}" overflow="visible"><defs>
    <filter id="${id}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values=".1 .16 .05 0 .02  .1 .15 .06 0 .02  .15 .22 .1 0 .045  0 0 0 1 0" result="tint"/>
      <feMorphology in="SourceAlpha" operator="dilate" radius="1.3" result="dil"/><feFlood flood-color="#8aa4b0" flood-opacity=".6"/><feComposite in2="dil" operator="in" result="edge"/>
      <feComponentTransfer in="tint" result="tintA"><feFuncA type="linear" slope=".92"/></feComponentTransfer><feMerge><feMergeNode in="edge"/><feMergeNode in="tintA"/></feMerge></filter>
    <radialGradient id="${id}eg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffcf5a" stop-opacity=".9"/><stop offset=".45" stop-color="#d89a2a" stop-opacity=".45"/><stop offset="1" stop-color="#d89a2a" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>
    <mask id="${id}m" maskUnits="userSpaceOnUse" x="${vb[0] - 20}" y="${vb[1] - 20}" width="${vb[2] + 40}" height="${vb[3] + 40}"><rect x="${vb[0] - 20}" y="${vb[1] - 20}" width="${vb[2] + 40}" height="${vb[3] + 40}" fill="url(#${id}f)"/></mask></defs>
    <g class="om-echo" transform="translate(${r2(cx * 2)} 0) scale(-1 1)"><g mask="url(#${id}m)"><g filter="url(#${id})">${inn}</g>
      <path d="${crk}" fill="none" stroke="#050308" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${crk}" fill="none" stroke="#9ab0b8" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/></g>${smoke}
      ${E.map(([x, y, k = 1]) => `<g class="om-eye" data-ex="${x}" data-ey="${y}"><path d="M${x - .8} ${y + 2.5 * k} Q${x - 1.1} ${y + 7 * k} ${x - .2} ${y + 11 * k} Q${x + .5} ${y + 11.6 * k} ${x + .7} ${y + 10 * k} Q${x + .8} ${y + 6 * k} ${x + .8} ${y + 2.5 * k}Z" fill="#020103" opacity=".8"/>
        <circle class="om-eglow" cx="${x}" cy="${y}" r="${r2(5.2 * k)}" fill="url(#${id}eg)" opacity=".6"/><circle cx="${x}" cy="${y}" r="${r2(1.6 * k)}" fill="#ffe9a8" opacity=".85"/><circle cx="${x}" cy="${y}" r="${r2(.7 * k)}" fill="#fff8e0"/></g>`).join('')}</g></svg>`;
}
function srcIcon(src, sz = 22){
  const h = r2(sz / 2);
  if(src.card){ let c = typeof CARD_ART !== 'undefined' && CARD_ART[src.card]; if(typeof c === 'function') c = c(); return c ? `<svg x="-${h}" y="-${h}" width="${sz}" height="${sz}" viewBox="0 0 54 54">${inner(uidS(c))}</svg>` : ''; }
  const st = typeof STATUS !== 'undefined' && STATUS[src.status], s = (st && SVG[st.icon]) || ''; return s.replace(/^<svg[^>]*?(viewBox="[^"]*")[^>]*>/, `<svg x="-${h}" y="-${h}" width="${sz}" height="${sz}" $1>`);
}
function shardSvg(srcs, spec){
  if(!Array.isArray(srcs)) srcs = srcs ? [srcs] : [];
  const id = 'omS' + (++uidN), col = specCol(spec), a = spec ? avatar(spec) : '';
  const m = a.match(/viewBox="([-\d. ]+)"/), vb = m ? m[1] : '0 0 150 176', inn = a ? inner(a) : '';
  const HEX = 'M42 4 L70 24 L70 82 L42 106 L14 82 L14 24Z', cx = 42, cy = 54, R = 21;
  const vis = srcs.length > 4 ? srcs.slice(0, 3) : srcs, more = srcs.length - vis.length, n = vis.length + (more ? 1 : 0);
  const slot = i => { const an = (-90 + i * 360 / Math.max(1, n)) * Math.PI / 180; return [r2(cx + Math.cos(an) * R), r2(cy + Math.sin(an) * R)]; };
  const ring = vis.map((s, i) => { const [x, y] = slot(i); return `<g class="om-src" data-i="${i}" transform="translate(${x} ${y})"><circle r="10.4" fill="#0c0910" stroke="${K}" stroke-width="1.8"/><circle r="9" fill="none" stroke="#6a5c40" stroke-width=".8"/>${srcIcon(s, 15)}</g>`; }).join('')
    + (more ? (() => { const [x, y] = slot(vis.length); return `<g transform="translate(${x} ${y})"><circle r="10.4" fill="#0c0910" stroke="${K}" stroke-width="1.8"/><text y="4" text-anchor="middle" font-family="'Abyss Serif',Georgia,serif" font-weight="700" font-size="11" fill="#d8c48a">+${more}</text></g>`; })() : '');
  return `<svg class="om-shard-svg" width="84" height="124" viewBox="0 0 84 124" overflow="visible"><defs>
    <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8aa8aa"/><stop offset=".5" stop-color="#506a70"/><stop offset="1" stop-color="#28343a"/></linearGradient>
    <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3c5a"/><stop offset="1" stop-color="#1a1424"/></linearGradient>
    <linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a8488"/><stop offset="1" stop-color="#3a3248"/></linearGradient>
    <linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8aa0a8" stop-opacity=".28"/><stop offset=".5" stop-color="#3a4450" stop-opacity=".18"/><stop offset="1" stop-color="#0a080e" stop-opacity=".55"/></linearGradient>
    <filter id="${id}s" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .02  0 0 0 0 .01  0 0 0 0 .03  0 0 0 .8 0"/></filter><clipPath id="${id}k"><path d="${HEX}"/></clipPath></defs>
    <ellipse cx="42" cy="118" rx="24" ry="5" fill="#000" opacity=".55"/><g class="om-shard">
    <path d="${HEX}" fill="url(#${id}c)"/><path d="M42 4 L14 24 L14 82 L26 74 L26 30Z" fill="url(#${id}a)"/><path d="M42 4 L70 24 L70 82 L58 74 L58 30Z" fill="url(#${id}b)"/><path d="M14 82 L42 106 L70 82 L58 74 L26 74Z" fill="#16121e"/>
    <g clip-path="url(#${id}k)">${inn ? `<svg x="12" y="16" width="60" height="88" viewBox="${vb}" preserveAspectRatio="xMidYMid meet"><g filter="url(#${id}s)">${inn}</g></svg>` : ''}<path d="${HEX}" fill="url(#${id}d)"/>
      <path d="M20 40 l10 6 l-2 8 l9 4 M62 60 l-9 4 l3 7 l-8 5 M30 92 l8 -6 l7 3" fill="none" stroke="#050308" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 40 l10 6 l-2 8 l9 4 M62 60 l-9 4 l3 7 l-8 5" fill="none" stroke="#9ab4b8" stroke-width=".6" stroke-linecap="round" opacity=".55"/></g>
    <path d="M42 4 L26 30 M42 4 L58 30 M26 74 L14 82 M58 74 L70 82 M26 30 V74 M58 30 V74" stroke="${K}" stroke-width="1.1" opacity=".55"/><path d="${HEX}" fill="none" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${K}" stroke-width="4.6" opacity=".8"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#8a7a52" stroke-width="1" stroke-dasharray="2.4 3" opacity=".7"/>${ring}
    <path d="M19 30 L19 46" stroke="#c8dcdc" stroke-width="1.4" stroke-linecap="round" opacity=".3"/><path d="M30 108 L36 104 L48 104 L54 108 L50 114 L34 114Z" fill="#1a161e" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M35.5 100 h13 v6 q0 6 -6.5 9 q-6.5 -3 -6.5 -9Z" fill="${col}" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/><path d="M39 104 h3" stroke="#fff" stroke-width=".9" opacity=".3"/></g></svg>`;
}

/* ======================= 4. Hintergrund "The Deep" ======================= */
function ruins(){
  const g = (x, y, s, r, body) => `<g class="om-ruin" data-x="${x}" data-y="${y}" data-s="${s}" data-r="${r}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
  const branch = `<path d="M-40 6 Q-6 -4 30 -10 L44 -22 M8 -4 L18 -26 M-14 2 L-24 -16" fill="none" stroke="${KO}" stroke-width="9" stroke-linecap="round"/><path d="M-40 6 Q-6 -4 30 -10 L44 -22 M8 -4 L18 -26 M-14 2 L-24 -16" fill="none" stroke="#5a4a3e" stroke-width="5" stroke-linecap="round"/><path d="M18 -26 q8 -8 14 -2 q-6 8 -14 2Z M44 -22 q10 -6 14 2 q-8 6 -14 -2Z" fill="#3a6a3a" stroke="${KO}" stroke-width="1.6"/>`;
  const grave = `<path d="M-16 24 V-10 Q-16 -26 0 -26 Q16 -26 16 -10 V24Z" fill="#4a4660" stroke="${KO}" stroke-width="2.4"/><path d="M-6 -12 H6 M0 -18 V2" stroke="#24202e" stroke-width="3" stroke-linecap="round"/><path d="M-16 24 L-10 30 L6 28 L16 24" fill="#2a2636" stroke="${KO}" stroke-width="2"/><path d="M-12 -12 Q-10 -20 -4 -22" stroke="#7a7690" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  const rock = `<path d="M-22 14 L-12 -18 L6 -26 L20 -6 L14 18 Z" fill="#3e4656"/><path d="M-12 -18 L6 -26 L4 -4 L-14 0Z" fill="#5a6474"/><path d="M-22 14 L-12 -18 L6 -26 L20 -6 L14 18 Z" fill="none" stroke="${KO}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const sand = `<path d="M-24 -12 L18 -16 L24 12 L-20 16Z" fill="#8a6a42"/><path d="M-24 -12 L18 -16 L19 -9 L-22 -5Z" fill="#aa8a5a"/><path d="M-12 2 l6 -6 l6 6 l-6 6Z" fill="none" stroke="#4a3220" stroke-width="1.6"/><path d="M-24 -12 L18 -16 L24 12 L-20 16Z" fill="none" stroke="${KO}" stroke-width="2.4" stroke-linejoin="round"/>`;
  const gear = (() => { let d = ''; for(let i = 0; i < 20; i++){ const a = i / 20 * Math.PI * 2, r = i % 2 ? 22 : 27; d += (i ? 'L' : 'M') + r2(Math.cos(a) * r) + ' ' + r2(Math.sin(a) * r); } return `<path d="${d}Z" fill="#7a6238" stroke="${KO}" stroke-width="2.4" stroke-linejoin="round"/><circle r="9" fill="#1a1020" stroke="${KO}" stroke-width="2"/><circle r="15" fill="none" stroke="#4a3a24" stroke-width="2"/>`; })();
  return `<g opacity=".38">${g(120, 110, 1.1, -12, branch)}${g(470, 150, .8, 8, grave)}${g(540, 70, .9, 20, rock)}${g(1190, 100, 1, -8, sand)}${g(1220, 300, .7, 14, gear)}${g(700, 200, .6, -30, rock)}${g(36, 170, .7, 30, sand)}${g(860, 60, .55, 40, gear)}</g>`;
}
function bgInner(){
  let st = ''; for(let i = 0; i < 90; i++){ const x = hsh(i * 2.3) * 1280, y = hsh(i * 5.1 + 1) * 420; st += `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(.5 + hsh(i) * 1.3)}" fill="${i % 4 ? '#5a5462' : '#8a7c60'}" opacity="${r2(.15 + hsh(i + 3) * .35)}"/>`; }
  const rings = [0, 1, 2, 3, 4].map(i => `<circle class="om-bgring" data-i="${i}" r="${300 - i * 52}" fill="none" stroke="#120c18" stroke-width="${18 - i * 2.5}" stroke-dasharray="${46 - i * 5} ${16 + i * 3}" opacity="${r2(.85 - i * .1)}"/>`).join('');
  return `<defs><linearGradient id="omBgV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030204"/><stop offset=".6" stop-color="#0a070e"/><stop offset="1" stop-color="#151019"/></linearGradient>
    <radialGradient id="omBgG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3a2c44" stop-opacity=".5"/><stop offset=".5" stop-color="#241a2c" stop-opacity=".25"/><stop offset="1" stop-color="#241a2c" stop-opacity="0"/></radialGradient></defs>
    <rect width="1280" height="470" fill="url(#omBgV)"/><ellipse class="om-bgglow" cx="900" cy="300" rx="520" ry="300" fill="url(#omBgG)"/>
    <g transform="translate(900 300) scale(1 .62)"><g class="om-bgrings">${rings}</g></g>${st}<g class="om-ruins">${ruins()}</g>
    <path d="M0 448 Q320 434 640 442 Q960 450 1280 436 V470 H0Z" fill="#0c0910"/><rect class="om-p4dark" width="1280" height="470" fill="#05010a" opacity="0"/>`;
}
function floorSvg(){
  let cr = ''; for(let i = 0; i < 14; i++){ const x = 60 + hsh(i * 7) * 1160, y = 30 + hsh(i * 3 + 2) * 240, w = 30 + hsh(i) * 60;
    cr += `<path d="M${r2(x)} ${r2(y)} l${r2(w * .4)} ${r2(4 + hsh(i + 1) * 6)} l${r2(w * .3)} -6 l${r2(w * .3)} 5" fill="none" stroke="#0a0410" stroke-width="2" stroke-linecap="round" opacity=".8"/>`; }
  let tiles = ''; for(let r = 0; r < 5; r++){ const y = 8 + r * r * 13 + r * 22; tiles += `<path d="M0 ${y} H1280" stroke="#1c1622" stroke-width="${r2(1 + r * .4)}" opacity=".7"/>`; }
  for(let i = -8; i <= 8; i++) tiles += `<path d="M${640 + i * 60} 0 L${640 + i * 190} 295" stroke="#1c1622" stroke-width="1.2" opacity=".55"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="295" viewBox="0 0 1280 295" preserveAspectRatio="none"><defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141018"/><stop offset="1" stop-color="#060408"/></linearGradient>
    <radialGradient id="g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c8a858" stop-opacity=".1"/><stop offset=".4" stop-color="#3a2c44" stop-opacity=".14"/><stop offset="1" stop-color="#241a2c" stop-opacity="0"/></radialGradient></defs>
    <rect width="1280" height="295" fill="url(#v)"/>${tiles}${cr}<ellipse cx="905" cy="60" rx="330" ry="70" fill="url(#g)"/><ellipse cx="260" cy="80" rx="250" ry="40" fill="#000" opacity=".25"/></svg>`;
}
try { if(typeof BIOME_BG !== 'undefined') BIOME_BG.deep = bgInner; if(typeof BIOME_FLOOR !== 'undefined') BIOME_FLOOR.deep = 'fl-deep'; } catch(x){}
let bgPh = 1, bgDrift = 0;
function bgPhase(ph){ bgPh = ph; const d = document.querySelectorAll('#wall .om-p4dark'); d.forEach(r => r.style.opacity = ph === 4 ? .32 : 0); }
function bgStep(t){
  const W = document.querySelector('#wall .om-bgrings'); if(!W) return false;
  W.querySelectorAll('.om-bgring').forEach(g => { const i = +g.dataset.i; g.setAttribute('transform', `rotate(${r2(t * (i % 2 ? -1 : 1) * (6 - i) * (bgPh === 4 ? 2.5 : 1))})`); });
  const fl = flick(t * .7), gl = document.querySelector('#wall .om-bgglow'); if(gl) gl.setAttribute('opacity', r2(.55 + .45 * fl));
  bgDrift += ((bgPh === 4 ? 1 : 0) - bgDrift) * .01;
  if(bgDrift > .002) document.querySelectorAll('#wall .om-ruin').forEach((g, i) => { const x = +g.dataset.x, y = +g.dataset.y, k = bgDrift, tx = x + (900 - x) * k * .35, ty = y + (300 - y) * k * .35;
    g.setAttribute('transform', `translate(${r2(tx)} ${r2(ty)}) rotate(${r2(+g.dataset.r + t * 8 * (i % 2 ? -1 : 1) * k)}) scale(${r2(+g.dataset.s * (1 - k * .25))})`); });
  return true;
}

/* ======================= 5. Klang (dezent, Tiefpass, Pegel wie mgscroll/cover_fx) ======================= */
function snd(kind){
  try { if(typeof FASTFWD !== 'undefined' && FASTFWD) return; if(typeof PREVIEW !== 'undefined' && PREVIEW) return;
    const A = AUDIO.state, c = A && A.ctx, gr = A && A.g; if(!c || !gr || !gr.sfx || c.state === 'closed') return;
    const t = c.currentTime + .01, out = c.createGain(); out.gain.value = .85; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3000; lp.Q.value = .5; out.connect(lp); lp.connect(gr.sfx);
    if(!snd.b || snd.c !== c){ const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; snd.b = b; snd.c = c; }
    const noise = (t0, len) => { const s = c.createBufferSource(); s.buffer = snd.b; s.loop = true; s.start(t0, Math.random()); s.stop(t0 + len + .05); return s; };
    const filt = (type, f, q) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q || .7; return x; };
    const env = (t0, a, peak, hold, dec) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(peak, t0 + a); g.gain.setValueAtTime(peak, t0 + a + hold); g.gain.exponentialRampToValueAtTime(.0001, t0 + a + hold + dec); return g; };
    const tone = (t0, f0, f1, a, peak, hold, dec, type = 'sine') => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t0); if(f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + a + hold + dec); const g = env(t0, a, peak, hold, dec); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + a + hold + dec + .05); };
    const nz = (t0, len, type, f, q, a, peak, hold, dec, f2) => { const n = noise(t0, len), x = filt(type, f, q), g = env(t0, a, peak, hold, dec); if(f2) x.frequency.exponentialRampToValueAtTime(f2, t0 + len); n.connect(x); x.connect(g); g.connect(out); };
    const glass = (t0, n, peak, spread = .25) => { for(let i = 0; i < n; i++){ const tt = t0 + Math.random() * spread; nz(tt, .08, 'bandpass', 1500 + Math.random() * 900, 2.2, .002, peak * (.5 + Math.random() * .5), 0, .05 + Math.random() * .05); } };
    const chime = (t0, f, peak, dec = 1.4) => { [1, 2.01, 2.76].forEach((m, i) => tone(t0, f * m, f * m, .006, peak / (1 + i * 1.6), 0, dec / (1 + i * .5))); };
    switch(kind){
      case 'charge': tone(t, 70, 150, .5, .09, .1, .2); nz(t, .7, 'bandpass', 240, 1.2, .5, .06, .05, .15, 700); break;
      case 'beam': nz(t, .5, 'lowpass', 900, .8, .02, .12, .08, .35, 300); tone(t + .22, 120, 48, .01, .14, .05, .4); break;
      case 'grasp': tone(t, 52, 40, .25, .12, .4, .6); nz(t, 1.2, 'lowpass', 300, .9, .3, .09, .3, .6, 600); nz(t + .55, .3, 'bandpass', 520, 1.4, .02, .07, .05, .2); break;
      case 'lance': nz(t, .6, 'bandpass', 1100, 1.6, .35, .035, .05, .15, 1600); glass(t + .1, 6, .025, .45); nz(t + .62, .35, 'lowpass', 1200, .8, .01, .1, .03, .3, 400); glass(t + .66, 8, .04, .2); break;
      case 'storm': glass(t, 10, .022, .7); [0, .5].forEach(o => { nz(t + .85 + o, .25, 'lowpass', 1400, .7, .01, .07, .02, .18, 500); glass(t + .86 + o, 7, .035, .14); }); break;
      case 'learn': chime(t, 220, .12, 1.8); tone(t, 110, 110, .01, .06, .1, 1.2); for(let i = 0; i < 7; i++) nz(t + .2 + i * .07 + Math.random() * .03, .05, 'bandpass', 1800 + Math.random() * 500, 3, .004, .018, .01, .03); break;
      case 'forget': glass(t, 14, .05, .18); nz(t, .25, 'lowpass', 2400, .7, .002, .06, .01, .2, 800); tone(t + .15, 196, 196, .25, .07, .4, 1.0); tone(t + .15, 294, 294, .3, .045, .35, 1.0); break;
      case 'phase': tone(t, 62, 34, .02, .16, .2, 1.1); nz(t, 1.4, 'lowpass', 500, .8, .05, .1, .3, .9, 160); chime(t + .25, 175, .06, 2.2); break;
      case 'echoIn': nz(t, .7, 'bandpass', 900, 1.4, .3, .03, .1, .3, 1500); chime(t + .25, 262, .045, 1.2); break;
      case 'echoOut': glass(t, 12, .045, .2); nz(t, .3, 'lowpass', 1600, .7, .003, .05, .02, .25, 400); break;
      case 'blink': nz(t, 1.0, 'lowpass', 260, .8, .35, .07, .2, .45); break;
      case 'intro': nz(t, 2.4, 'lowpass', 380, .9, 1.1, .1, .3, 1.0, 700); tone(t + .2, 55, 46, .8, .1, .6, 1.2); chime(t + 2.2, 220, .07, 2.4); break;
      case 'death': { nz(t, 1.6, 'lowpass', 300, .8, 1.5, .1, 0, .06, 1500); tone(t + 1.55, 90, 40, .005, .1, .02, .8); chime(t + 2.4, 330, .06, 3); chime(t + 2.75, 494, .035, 3); break; }
      case 'shatter': glass(t, 16, .05, .2); nz(t, .4, 'lowpass', 1800, .7, .002, .07, .02, .3, 300); break;
    }
  } catch(x){}
}

/* ======================= 6. Effekt-Ebene + Zeitgeber ======================= */
const NS = 'http://www.w3.org/2000/svg';
const spd = () => (typeof OPT !== 'undefined' && OPT.speed) || 1;
const off = () => { try { return typeof gxOff === 'function' ? gxOff() : !!PREVIEW; } catch(x){ return true; } };
const stage = () => document.getElementById('stage');
function stg(){ const s = stage(); const r = s ? s.getBoundingClientRect() : {left:0, top:0, width:innerWidth, height:innerHeight}; return {r, k:1280 / (r.width || 1280)}; }
function layer(){
  let s = document.getElementById('omFxL'); if(!s){ s = document.createElementNS(NS, 'svg'); s.id = 'omFxL'; s.setAttribute('class', 'om-fxl'); document.body.appendChild(s); }
  const {r, k} = stg(); s.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;pointer-events:none;overflow:visible;z-index:9996`;
  s.setAttribute('viewBox', `0 0 1280 ${r2(r.height * k)}`); return s;
}
const elOf = u => u && (u.el || u);
const svgOf = u => { const e = elOf(u); return e && (e.matches && e.matches('svg.om-svg') ? e : e.querySelector && e.querySelector('svg.om-svg')); };
function ctr(el, fy = .5, fx = .5){ if(!el) return [640, 300]; const r = el.getBoundingClientRect(), {r: s, k} = stg(); return [(r.left - s.left + r.width * fx) * k, (r.top - s.top + r.height * fy) * k]; }
const spr = h => { const e = elOf(h); return e && (e.querySelector('.sprite > svg') || e.querySelector('.sprite') || e); };
const hc = (h, fy = .5) => ctr(spr(h), fy);
function vb(b, x, y){ const s = svgOf(b); if(!s) return [900, 230]; const r = s.getBoundingClientRect(), {r: st, k} = stg();
  return [(r.left - st.left + r.width * (150 + (x - 150) * SC) / 300) * k, (r.top - st.top + r.height * (128 + (y - 128) * SC) / 286) * k]; }
const eyeP = b => vb(b, 150, 128);
const ringPos = (b, i) => { const a = (-90 + i * 45) * Math.PI / 180; return vb(b, RING.cx + Math.cos(a) * RING.R, RING.cy + Math.sin(a) * RING.R); };
const phOf = b => { const s = svgOf(b); return s ? +s.dataset.ph : 1; };
/* run(sekunden, frame): frame(T, ctx) liefert SVG-Text; ctx.at(t, fn) einmalig; ctx.pose(b, over) Boss-Pose aus Idle + Abweichungen */
function run(dur, frame, o = {}){
  return new Promise(res => {
    const hits = [];
    const ctx = {at:(t, fn) => { if(!hits.some(h => h.t === t && h.fn === fn)) hits.push({t, fn, done:false}); }, busy:new Set(),
      pose:(b, over) => { const s = svgOf(b); if(!s) return; s._omBusy = 1; ctx.busy.add(s); const ph = +s.dataset.ph, t0 = performance.now() / 1000 + (+s.dataset.seed || 0); pose(s, Object.assign(idle(ph, t0), over || {})); }};
    const fire = T => hits.forEach(h => { if(!h.done && T >= h.t){ h.done = true; try { h.fn(); } catch(x){ console.warn(x); } } });
    if(off()){ try { frame(dur, ctx); } catch(x){} fire(1e9); ctx.busy.forEach(s => s._omBusy = 0); if(o.end) try { o.end(); } catch(x){} res(); return; }
    const L = layer(), g = document.createElementNS(NS, 'g'); L.appendChild(g);
    const D = dur * 1000 / spd(), t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / D), T = k * dur; let out = '';
      try { out = frame(T, ctx) || ''; } catch(x){ console.warn('omma fx', x); }
      g.innerHTML = out; fire(T);
      if(k < 1) requestAnimationFrame(step);
      else { g.remove(); fire(1e9); ctx.busy.forEach(s => s._omBusy = 0); if(o.end) try { o.end(); } catch(x){} res(); } };
    requestAnimationFrame(step);
  });
}
const ring = (x, y, r, col, op, w = 3) => op <= 0 ? '' : `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(Math.max(0, r))}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${r2(op)}"/>`;
function shatter(x, y, k, n, col, spread = 70, seed = 1){ let o = ''; if(k <= 0 || k >= 1) return o;
  for(let i = 0; i < n; i++){ const a = hsh(i * 3.1 + seed) * Math.PI * 2, d = spread * eo(k) * (.5 + hsh(i + seed) * .7), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + 40 * k * k, s = 5 + hsh(i * 7 + seed) * 6;
    o += `<path d="M${r2(px - s)} ${r2(py)} L${r2(px)} ${r2(py - s * 1.3)} L${r2(px + s * .8)} ${r2(py + s * .5)} Z" fill="${col}" stroke="${KO}" stroke-width="1.2" opacity="${r2(1 - k)}" transform="rotate(${r2(k * 300 * (i % 2 ? 1 : -1))} ${r2(px)} ${r2(py)})"/>`; }
  return o; }
const icon = (x, y, svgStr, sz, s, op) => op <= 0 ? '' : `<g transform="translate(${r2(x)} ${r2(y)}) scale(${r2(s)})" opacity="${r2(op)}">${svgStr.replace(/^<svg[^>]*?(viewBox="[^"]*")[^>]*>/, `<svg x="${-sz / 2}" y="${-sz / 2}" width="${sz}" height="${sz}" $1>`)}</g>`;
function cardTile(key){ let c = typeof CARD_ART !== 'undefined' && CARD_ART[key]; if(typeof c === 'function') c = c(); if(!c) return '';
  return `<svg viewBox="0 0 48 48"><rect x="1.5" y="1.5" width="45" height="45" rx="8" fill="#2a1830" stroke="${KO}" stroke-width="2.5"/><svg x="4" y="4" width="40" height="40" viewBox="0 0 54 54">${inner(uidS(c))}</svg><rect x="1.5" y="1.5" width="45" height="45" rx="8" fill="none" stroke="#c8a850" stroke-width="1" opacity=".55"/></svg>`; }
function statusTile(k){ const st = typeof STATUS !== 'undefined' && STATUS[k], s = (st && SVG[st.icon]) || ''; if(!s) return '';
  return `<svg viewBox="0 0 48 48"><rect x="1.5" y="1.5" width="45" height="45" rx="8" fill="#2a1830" stroke="${KO}" stroke-width="2.5"/>${s.replace(/^<svg[^>]*?(viewBox="[^"]*")[^>]*>/, '<svg x="8" y="8" width="32" height="32" $1>')}<rect x="1.5" y="1.5" width="45" height="45" rx="8" fill="none" stroke="#c8a850" stroke-width="1" opacity=".55"/></svg>`; }
const srcTile = s => s.card ? cardTile(s.card) : s.status ? statusTile(s.status) : '';
const goldDust = (ex, ey, ck) => { let o = ''; for(let i = 0; i < 10; i++){ const a = hsh(i * 2.7) * 6.28, k = (ck * 1.6 + hsh(i * 5.1)) % 1, r = 130 * (1 - eo(k));
  o += `<circle cx="${r2(ex + Math.cos(a) * r)}" cy="${r2(ey + Math.sin(a) * r * .7)}" r="${r2(1.4 + 1.6 * k)}" fill="${i % 3 ? '#c8a850' : '#05030a'}" stroke="#05030a" stroke-width=".8" opacity="${r2(Math.sin(k * Math.PI) * Math.min(1, ck * 4))}"/>`; }
  return o + ring(ex, ey, 70 - 46 * eo(ck), '#05030a', .55 * ck, 6) + ring(ex, ey, 70 - 46 * eo(ck), '#c8a850', .5 * ck, 1.4); };
const list = t => (Array.isArray(t) ? t : t ? [t] : []).filter(h => elOf(h));

/* ======================= 7. Angriffe ======================= */
function charge(b){ snd('charge');
  return run(.7, (T, c) => { const ck = seg(T, 0, .65), [ex, ey] = eyeP(b); c.pose(b, {lid:.68 + .22 * eo(ck), pupil:1 - .4 * eo(ck), shake:.9 * ck, glow:1 + 1.4 * ck}); return goldDust(ex, ey, ck); }); }
function stare(b, target, o = {}){
  const h = list(target)[0]; snd('charge'); setTimeout(() => snd('beam'), 600 / spd());
  return run(1.7, (T, c) => {
    const [ex, ey] = eyeP(b), [tx, ty] = h ? hc(h, .45) : [300, 300], ck = seg(T, 0, .65), rel = seg(T, 1.3, 1.7); let S = '';
    c.pose(b, {lid:.68 + .22 * eo(ck) * (1 - rel), pupil:1 - .4 * eo(ck) * (1 - rel), shake:T < .65 ? .9 * ck : 0, dx:-9 * bell(T, .65, 1.3), glow:1 + 1.4 * ck * (1 - rel), look:[r2((tx - ex) / 60), 0]});
    if(T < .75) S += goldDust(ex, ey, ck);
    const bk = seg(T, .65, .9);
    if(bk > 0 && T < 1.4){ const f = 1 - seg(T, 1.15, 1.4), fl = .75 + .25 * Math.sin(T * 70), hx = ex + (tx - ex) * eo(bk), hy = ey + (ty - ey) * eo(bk), L = `x1="${r2(ex)}" y1="${r2(ey)}" x2="${r2(hx)}" y2="${r2(hy)}"`;
      S += `<line ${L} stroke="#a88a40" stroke-width="${r2(34 * fl)}" opacity="${r2(.2 * f)}" stroke-linecap="round"/><line ${L} stroke="#05030a" stroke-width="${r2(20 * fl)}" opacity="${r2(.85 * f)}" stroke-linecap="round"/><line ${L} stroke="#e0c868" stroke-width="${r2(14 * fl)}" opacity="${r2(f)}" stroke-linecap="round"/><line ${L} stroke="#05030a" stroke-width="${r2(6 * fl)}" opacity="${r2(f)}" stroke-linecap="round"/>
        <circle cx="${r2(ex)}" cy="${r2(ey)}" r="${r2(18 * fl)}" fill="#e0c868" opacity="${r2(.5 * f)}"/><circle cx="${r2(ex)}" cy="${r2(ey)}" r="${r2(8 * fl)}" fill="#05030a" opacity="${r2(f)}"/>`; }
    const hk = seg(T, .9, 1.7);
    if(hk > 0 && hk < 1){ S += `<circle cx="${r2(tx)}" cy="${r2(ty)}" r="${r2(30 + 40 * eo(hk))}" fill="#f0e0a8" opacity="${r2(.5 * (1 - hk) * (1 - hk))}"/>` + ring(tx, ty, 20 + 70 * eo(hk), '#c8a850', 1 - hk, 4) + ring(tx, ty, 14 + 44 * eo(hk), '#05030a', (1 - hk) * .8, 3);
      for(let i = 0; i < 9; i++){ const a = i / 9 * 6.28 + .3, d0 = 18 + 50 * eo(hk), d1 = d0 + 22 * (1 - hk); S += `<path d="M${r2(tx + Math.cos(a - .1) * d0)} ${r2(ty + Math.sin(a - .1) * d0)} L${r2(tx + Math.cos(a) * d1)} ${r2(ty + Math.sin(a) * d1)} L${r2(tx + Math.cos(a + .1) * d0)} ${r2(ty + Math.sin(a + .1) * d0)}Z" fill="#05030a" stroke="#c8a850" stroke-width="1" opacity="${r2(1 - hk)}"/>`; } }
    if(h && o.onHit) c.at(.9, () => o.onHit(h, 0));
    return S; });
}
function handsAt(fx0, fy0, T, j){
  const pk = eo(seg(T, .1, .6)) * (1 - seg(T, 1.9, 2.4)), rise = eo(seg(T, .5, .85)), grip = eio(seg(T, .75, 1.05)), sink = seg(T, 1.6, 2.2); let S = '';
  let pool = ''; for(let i = 0; i < 18; i++){ const a = i / 18 * 6.28, r = (1 + (hsh(i + j * 9) - .5) * .35); pool += (i ? 'L' : 'M') + r2(fx0 + Math.cos(a) * 74 * r * pk) + ' ' + r2(fy0 + Math.sin(a) * 15 * r * pk); }
  S += `<path d="${pool}Z" fill="#05030a" stroke="#2a2030" stroke-width="1.5" opacity="${r2(.9 * pk)}"/>`;
  if(rise > 0 && sink < 1) [-1, 1].forEach(side => { const bx = fx0 + side * 40, H = 118 * rise * (1 - sink * .9), top = fy0 - H, wx = bx - side * 12 * rise;
    let g = `<path d="M${r2(bx - 10)} ${r2(fy0 + 2)} C${r2(bx - 12)} ${r2(fy0 - H * .4)} ${r2(wx - 8)} ${r2(top + 30)} ${r2(wx - 9)} ${r2(top + 8)} L${r2(wx + 9)} ${r2(top + 8)} C${r2(wx + 8)} ${r2(top + 30)} ${r2(bx + 12)} ${r2(fy0 - H * .4)} ${r2(bx + 10)} ${r2(fy0 + 2)}Z" fill="#0e0a12" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M${r2(bx + side * 9)} ${r2(fy0)} C${r2(bx + side * 11)} ${r2(fy0 - H * .4)} ${r2(wx + side * 7)} ${r2(top + 30)} ${r2(wx + side * 8)} ${r2(top + 10)}" fill="none" stroke="#7a6a92" stroke-width="1" opacity=".7"/>
      <ellipse cx="${r2(wx)}" cy="${r2(top + 2)}" rx="13" ry="11" fill="#0e0a12" stroke="${K}" stroke-width="2.6"/><ellipse cx="${r2(wx)}" cy="${r2(top + 2)}" rx="13" ry="11" fill="none" stroke="#7a6a92" stroke-width=".9" opacity=".75"/>`;
    [-1.1, -.4, .3, 1].forEach((fa, fi) => { const ang = -Math.PI / 2 + fa * .5 - side * grip * (1.1 + fi * .12), L = 30 - Math.abs(fa) * 6, px = wx + Math.cos(-Math.PI / 2 + fa * .55) * 9, py = top + 2 + Math.sin(-Math.PI / 2 + fa * .55) * 8;
      let x = px, y = py, a = ang; const pts = []; for(let k = 0; k < 7; k++){ pts.push([x, y]); a += -side * grip * .22 * k * .3 + (fa * .03); x += Math.cos(a) * L / 6; y += Math.sin(a) * L / 6; }
      const w = (k, f) => { const p0 = pts[k], p1 = pts[Math.min(6, k + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, ww = 4.2 * (1 - k / 7) + .6; return [p0[0] - dy / l * ww * f, p0[1] + dx / l * ww * f]; };
      const d = 'M' + pts.map((_, k) => w(k, 1).map(r2).join(' ')).join(' L') + ' L' + pts.map((_, k) => w(6 - k, -1).map(r2).join(' ')).join(' L') + 'Z', tip = `M${r2(pts[5][0])} ${r2(pts[5][1])} L${r2(pts[6][0] + (pts[6][0] - pts[5][0]) * 1.6)} ${r2(pts[6][1] + (pts[6][1] - pts[5][1]) * 1.6)}`;
      g += `<path d="${d}" fill="#0e0a12" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#7a6a92" stroke-width=".9" opacity=".75"/><path d="${tip}" stroke="${K}" stroke-width="4.4" stroke-linecap="round"/><path d="${tip}" stroke="#b0a48e" stroke-width="2.2" stroke-linecap="round"/>`; });
    S += `<g opacity="${r2(1 - sink)}">${g}</g>`; });
  if(T > .85 && T < 1.6){ const k = seg(T, .85, 1.6); S += ring(fx0, fy0 - 70, 30 + 50 * eo(k), '#05030a', (1 - k) * .7, 5) + ring(fx0, fy0 - 70, 30 + 50 * eo(k), '#6a5a7a', (1 - k) * .6, 1.4); }
  for(let i = 0; i < 6; i++){ const k = (seg(T, .3, 2.1) * 2 + hsh(i + j * 4)) % 1; S += `<circle cx="${r2(fx0 + (hsh(i * 3 + j) - .5) * 120)}" cy="${r2(fy0 - k * 90)}" r="1.6" fill="#4a4250" opacity="${r2(Math.sin(k * Math.PI) * .8 * pk)}"/>`; }
  return S;
}
function grasp(b, targets, o = {}){
  const H = list(targets); snd('grasp');
  return run(2.4, (T, c) => { c.pose(b, {armA:22 * bell(T, 0, 1.8), tentA:12 * bell(T, 0, 1.8), squash:T < .7 ? -.04 * bell(T, 0, .7) : .05 * bell(T, .6, 1.2)});
    H.forEach((h, j) => { if(o.onHit) c.at(.8 + j * .04, () => o.onHit(h, 0)); });
    return H.map((h, j) => { const [x, y] = hc(h, .97); return handsAt(x, y, T, j); }).join(''); });
}
function storm(b, targets, o = {}){
  const H = list(targets); snd('storm');
  return run(2.3, (T, c) => { const [ex, ey] = eyeP(b), oc = seg(T, 0, .8); let S = ''; c.pose(b, {lid:.2 * oc, pupil:1 - .2 * oc, shake:.5 * oc * (1 - seg(T, 1.6, 2))});
    for(let w = 0; w < 2; w++){ const t0 = .85 + w * .5;
      H.forEach((h, j) => { const [hx, hy] = hc(h, .5); for(let i = 0; i < 5; i++){ const id = w * 50 + j * 5 + i, a0 = hsh(id * 1.9) * 6.28 + T * 3.2, rr = 40 + 50 * (1 - eo(oc)) + hsh(id) * 16;
        const st = [ex + Math.cos(a0) * rr * 1.2, ey + Math.sin(a0) * rr * .75], fk = seg(T, t0 + i * .03, t0 + .38 + i * .03); if(fk >= 1) continue;
        const tg = [hx + (hsh(id + 3) - .5) * 40, hy + (hsh(id + 5) - .5) * 50], q = quad(st, [(st[0] + tg[0]) / 2, Math.min(st[1], tg[1]) - 60 - i * 8], tg, ei(fk)), ang = fk > 0 ? Math.atan2(tg[1] - st[1], tg[0] - st[0]) * 57.3 : a0 * 57.3 + 90;
        S += `<g transform="translate(${r2(q[0])} ${r2(q[1])}) rotate(${r2(ang)})" opacity="${r2(Math.min(1, oc * 2.5))}"><path d="M-9 0 L-1 -4 L10 0 L-1 4Z" fill="#4a6a70" stroke="${KO}" stroke-width="1.3" stroke-linejoin="round"/><path d="M-6 -1 L6 -.5" stroke="#a8c4c4" stroke-width=".7" opacity=".6"/></g>`; }
        const hk = seg(T, t0 + .4, t0 + .9); if(hk > 0 && hk < 1) S += ring(hx, hy, 16 + 40 * eo(hk), '#6a8a90', 1 - hk, 2.4) + shatter(hx, hy, hk, 6, '#4a6a70', 40, t0 * 10 + j);
        if(o.onHit) c.at(t0 + .4 + j * .05, () => o.onHit(h, w)); }); }
    if(oc < 1) S += ring(ex, ey, 100 - 50 * eo(oc), '#5a8a8a', .5 * oc, 1.6);
    return S; });
}
function lance(b, targets, o = {}){
  const H = list(targets); snd('lance');
  return run(1.6, (T, c) => { const [ex] = eyeP(b), P = H.map(h => hc(h, .5)), y = P.length ? P.reduce((s, p) => s + p[1], 0) / P.length + 10 : 300; let S = '';
    const mc = seg(T, 0, .65); c.pose(b, {lid:.15 * mc, dx:12 * bell(T, .6, 1.1), wingA:8 * mc});
    if(T < .7){ const lx = ex - 70; for(let i = 0; i < 9; i++){ const a = hsh(i * 4.3) * 6.28, d = 140 * (1 - eio(mc)), px = lx + 40 + (i - 4) * 12 * eio(mc) + Math.cos(a) * d, py = y + Math.sin(a) * d * .8;
        S += `<path d="M${r2(px - 7)} ${r2(py)} L${r2(px)} ${r2(py - 5)} L${r2(px + 8)} ${r2(py + 1)} L${r2(px + 1)} ${r2(py + 4)}Z" fill="#6a7684" stroke="${KO}" stroke-width="1.2" opacity="${r2(Math.min(1, mc * 3))}" transform="rotate(${r2((1 - mc) * 400 * (i % 2 ? 1 : -1))} ${r2(px)} ${r2(py)})"/>`; }
      S += ring(lx + 40, y, 60 * (1 - eo(mc)) + 8, '#8a9aa8', mc * .6, 1.4); }
    const x0 = ex - 40, x1 = Math.min(40, ...P.map(p => p[0] - 200)), lk = seg(T, .6, 1.4);
    if(lk > 0 && lk < 1){ const x = x0 + (x1 - x0) * eio(lk);
      S += `<path d="M${r2(x + 140)} ${r2(y)} L${r2(x + 340)} ${r2(y)}" stroke="#05030a" stroke-width="14" opacity=".5" stroke-linecap="round"/><path d="M${r2(x + 140)} ${r2(y)} L${r2(x + 300)} ${r2(y)}" stroke="#8a9aa8" stroke-width="5" opacity=".3" stroke-linecap="round"/>
        <g transform="translate(${r2(x)} ${r2(y)})"><path d="M0 0 L46 -9 L150 -4 L168 0 L150 4 L46 9 Z" fill="#6a7684" stroke="${KO}" stroke-width="2.6" stroke-linejoin="round"/><path d="M8 -1 L46 -6 L150 -2" fill="none" stroke="#c8d4dc" stroke-width="1.4" opacity=".55"/><path d="M70 -6 l10 6 l12 -5 M110 4 l8 -5" fill="none" stroke="#05030a" stroke-width="1.4"/><path d="M46 -9 L46 9" stroke="${KO}" stroke-width="1.6"/></g>`;
      P.forEach(([hx, hy], j) => { const th = (hx - x0) / ((x1 - x0) || -1), tk = th > 0 ? seg(lk, th * .9, th * .9 + .001) : 0; if(tk >= 1 && o.onHit) c.at(T, () => o.onHit(H[j], 0)); }); }
    P.forEach(([hx, hy], j) => { const tH = .6 + .8 * cl((hx - x0) / ((x1 - x0) || -1)) * .7, k = seg(T, tH, tH + .5);
      if(k > 0 && k < 1) S += ring(hx, hy, 20 + 50 * eo(k), '#8a9aa8', 1 - k, 3) + shatter(hx, hy, k, 9, '#6a7684', 65, 41 + j * 2);
      if(o.onHit) c.at(tH, () => o.onHit(H[j], 0)); });
    return S; });
}
function blink(b){ snd('blink');
  return run(1.6, (T, c) => { const k = bell(T, 0, 1.6), [ex, ey] = eyeP(b); c.pose(b, {lid:Math.max(LID_OPEN[phOf(b)], eio(Math.min(1, k * 1.4))), pupil:1 - .2 * k});
    return `<ellipse cx="${r2(ex)}" cy="${r2(ey + 20)}" rx="${r2(130 + 30 * k)}" ry="${r2(110 + 20 * k)}" fill="#05030a" opacity="${r2(.35 * k)}"/>`; }); }
function watch(b, hero, kind = 'watched'){
  const h = list(hero)[0]; if(!h) return Promise.resolve(); const ic = kind === 'fixated' ? IC.fixated : IC.watched;
  return run(2.2, (T, c) => { const [ex, ey] = eyeP(b), [tx, ty] = hc(h, .45), wk = seg(T, 0, .8), wf = 1 - seg(T, 1.7, 2.2); let S = '';
    c.pose(b, {look:[r2(Math.sign(tx - ex) * 11 * eo(wk)), 2]});
    const ax = ex + (tx - ex) * eo(wk), ay = ey + (ty - 60 - ey) * eo(wk);
    S += `<path d="M${r2(ex)} ${r2(ey)} Q${r2((ex + tx) / 2)} ${r2(Math.min(ey, ty) - 90)} ${r2(ax)} ${r2(ay)}" fill="none" stroke="#c8a850" stroke-width="2" opacity="${r2(.75 * wf)}" stroke-dasharray="6 4"/>`;
    if(wk >= 1) S += icon(tx, ty - 120, ic, 36, 1 + .12 * Math.sin(T * 8), wf * Math.min(1, (T - .8) * 6));
    return S; });
}

/* ======================= 8. Lernen / Vergessen / Kristalle ======================= */
function lightNotch(b, i, lv, col){ const s = svgOf(b); if(!s) return; const n = s.querySelector(`.om-notch[data-i="${i}"]`); if(!n) return;
  const g = document.createElement('div'); g.innerHTML = `<svg>${runeRing(Array.from({length:8}, (_, j) => j === i ? lv : 0), false)}</svg>`;
  const nu = g.querySelector(`.om-notch[data-i="${i}"]`); if(!nu) return; n.replaceWith(nu); if(col) nu.querySelectorAll('.om-bar,.om-nglow').forEach(r => r.setAttribute('fill', col)); }
function learn(b, entries){
  const E = (entries || []).filter(e => e && e.hero && elOf(e.hero)); if(!E.length) return Promise.resolve();
  const n = E.length, stp = n > 1 ? Math.min(.6, 1.55 / (n - 1)) : 0, dur = Math.min(2.5, stp * (n - 1) + .9) + .15, hasRing = phOf(b) !== 4;
  E.forEach((e, i) => setTimeout(() => snd('learn'), (.35 + i * stp) * 1000 / spd()));
  return run(dur, (T, c) => {
    const dim = Math.min(1, seg(T, 0, .25)) * (1 - seg(T, dur - .25, dur)); let S = `<rect x="-200" y="-200" width="1680" height="1200" fill="#020103" opacity="${r2(.38 * dim)}"/>`;
    c.pose(b, {pupil:.82 + .18 * Math.cos(T * 6)});
    E.forEach((e, i) => { const t0 = .05 + i * stp, k = seg(T, t0, t0 + .9); if(k <= 0) return;
      const [hx, hy] = hc(e.hero, .15), [rx, ry] = hasRing ? ringPos(b, e.notch || 0) : eyeP(b), rise = seg(T, t0, t0 + .22), pull = seg(T, t0 + .22, t0 + .62), tile = srcTile(e);
      if(pull < 1){ const st = [hx, hy - 36 * eo(rise)], cp = [(hx + rx) / 2, Math.min(hy, ry) - 120], pt = quad(st, cp, [rx, ry], eio(pull));
        S += `<path d="M${r2(st[0])} ${r2(st[1])} Q${r2(cp[0])} ${r2(cp[1])} ${r2(rx)} ${r2(ry)}" fill="none" stroke="#c8a850" stroke-width="1.8" stroke-dasharray="5 4" opacity="${r2(.8 * (1 - pull * .6))}"/>`;
        if(tile) S += icon(pt[0], pt[1], tile, 46, 1 - .6 * eio(pull), Math.min(1, rise * 3)); }
      const bk = seg(T, t0 + .62, t0 + .9);
      if(bk > 0 && bk < 1) S += `<circle cx="${r2(rx)}" cy="${r2(ry)}" r="${r2(5 + 20 * eo(bk))}" fill="${bk < .4 ? '#d8c078' : '#6a9a9c'}" opacity="${r2((1 - bk) * .8)}"/>` + ring(rx, ry, 7 + 32 * eo(bk), bk < .5 ? '#c8a850' : '#6ae8e0', 1 - bk, 2.4);
      if(hasRing) c.at(t0 + .62, () => lightNotch(b, e.notch || 0, Math.max(1, Math.min(3, e.level || 2)), '#ffe9a8'));
      if(hasRing) c.at(t0 + .8, () => lightNotch(b, e.notch || 0, Math.max(1, Math.min(3, e.level || 2)), null)); });
    return S; });
}
function forget(shard, hero, notches = [], boss){
  const sEl = elOf(shard), h = elOf(hero) ? hero : null, b = boss || (typeof S !== 'undefined' && S.enemies && S.enemies.find(e => e.boss && svgOf(e))); snd('forget');
  const sp = sEl && (sEl.querySelector('.sprite') || sEl);
  return run(2.6, (T, c) => { const [sx, sy] = sp ? ctr(sp.querySelector('svg') || sp, .4) : [900, 300]; let S = '';
    if(sp){ const dk = seg(T, 0, .3); sp.style.opacity = r2(1 - dk); sp.style.transform = `scale(${r2(1 + .12 * dk)})`; }
    const dk = seg(T, 0, 1); if(dk > 0 && dk < 1) S += shatter(sx, sy, dk, 16, '#5a7a80', 90, 21) + shatter(sx, sy, dk, 8, '#3a2c48', 70, 33) + ring(sx, sy, 20 + 60 * eo(dk), '#a8c4c4', 1 - dk, 3) + `<circle cx="${r2(sx)}" cy="${r2(sy - 30 * dk)}" r="${r2(10 + 30 * dk)}" fill="#05030a" opacity="${r2(.6 * (1 - dk))}"/>`;
    if(h){ const [hx, hy] = hc(h, .3), nP = Math.max(3, notches.length * 2);
      for(let i = 0; i < nP; i++){ const rk = seg(T, .4 + i * .06, 1.8 + i * .06); if(rk <= 0 || rk >= 1) continue; const cp = [(sx + hx) / 2 + (i - nP / 2) * 14, Math.min(sy, hy) - 150 - i * 6], q = quad([sx, sy], cp, [hx, hy], eio(rk));
        S += `<circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="10" fill="#c8a850" opacity=".28"/><circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="4" fill="#e8dcb0"/>`; }
      const wk = seg(T, 1.8, 2.6); if(wk > 0 && wk < 1){ const [x, y] = hc(h, .45); S += ring(x, y, 20 + 50 * eo(wk), '#c8a850', 1 - wk, 3) + ring(x, y, 10 + 30 * eo(wk), '#e8dcb0', 1 - wk, 2); } }
    if(b && notches.length){ const nk = seg(T, .6, 1.4); if(nk > 0 && nk < 1) notches.forEach(i => { const [rx, ry] = ringPos(b, i); S += `<circle cx="${r2(rx)}" cy="${r2(ry - 14 * nk)}" r="${r2(5 + 8 * nk)}" fill="#2a2430" opacity="${r2(.8 * (1 - nk))}"/>`; });
      c.at(.6, () => notches.forEach(i => lightNotch(b, i, 0))); }
    return S; }, {end:() => { if(sp){ sp.style.opacity = 0; } }});
}
function shardAbsorb(shards, b){
  const L = (Array.isArray(shards) ? shards : [shards]).map(elOf).filter(Boolean);
  return run(1.4, (T, c) => { const [ex, ey] = eyeP(b);
    L.forEach((el, i) => { const sp = el.querySelector('.sprite') || el, [sx, sy] = ctr(sp, .5), sk = seg(T, i * .12, 1.2 + i * .05), {k} = stg();
      sp.style.transform = `translate(${r2((ex - sx) / k * eio(sk))}px, ${r2((ey - sy) / k * eio(sk))}px) scale(${r2(1 - .9 * sk)}) rotate(${r2(sk * 200)}deg)`; sp.style.opacity = r2(1 - seg(sk, .8, 1)); });
    return ring(ex, ey, 30 + 30 * bell(T, .8, 1.4), '#6ae8e0', .6 * bell(T, .8, 1.4), 2); });
}

/* ======================= 9. Echoes ======================= */
function echoIn(el, o = {}){
  const e = elOf(el), sp = e && (e.querySelector('.sprite') || e); if(!sp) return Promise.resolve(); snd('echoIn'); sp.style.opacity = 0;
  return run(1.6, (T, c) => { const k = seg(T, .2, 1.4), pk = bell(T, 0, 1.6), [cx, cy] = ctr(sp, .5); let S = '';
    sp.style.opacity = r2(eo(k)); sp.style.transform = o.reform ? `scale(${r2(.9 + .1 * eo(k))})` : `translateX(${r2(-26 * (1 - eo(k)))}px) scale(${r2(.85 + .15 * eo(k))})`;
    if(o.reform){ const rk = seg(T, 0, .9); for(let i = 0; i < 12; i++){ const a = hsh(i * 3.7) * 6.28, d = 90 * (1 - eio(rk)), px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d * .9, s = 5 + hsh(i) * 5;
        S += `<path d="M${r2(px - s)} ${r2(py)} L${r2(px)} ${r2(py - s * 1.3)} L${r2(px + s * .8)} ${r2(py + s * .5)} Z" fill="#4a4a5a" stroke="${KO}" stroke-width="1.2" opacity="${r2((1 - k) * Math.min(1, rk * 4))}" transform="rotate(${r2((1 - rk) * 300)} ${r2(px)} ${r2(py)})"/>`; } }
    else if(pk > 0) S += `<g opacity="${r2(pk)}"><rect x="${r2(cx - 50)}" y="${r2(cy - 80)}" width="100" height="160" rx="12" fill="#5a6a78" opacity=".2" stroke="#8a9aa8" stroke-width="2.5"/><path d="M${r2(cx - 36)} ${r2(cy + 40)} L${r2(cx + 30)} ${r2(cy - 60)}" stroke="#c8d4dc" stroke-width="2.4" opacity=".25"/><path d="M${r2(cx - 10)} ${r2(cy - 20)} l14 10 l-6 14 l12 8" fill="none" stroke="#05030a" stroke-width="1.6"/></g>`;
    return S; }, {end:() => { sp.style.opacity = ''; sp.style.transform = ''; }});
}
function echoOut(el){
  const e = elOf(el), sp = e && (e.querySelector('.sprite') || e); if(!sp) return Promise.resolve(); snd('echoOut');
  return run(1.1, (T) => { const dk = seg(T, 0, 1), [cx, cy] = ctr(sp, .5); sp.style.opacity = r2(1 - seg(T, .05, .4)); sp.style.transform = `scale(${r2(1 + .15 * seg(T, 0, .4))})`;
    return shatter(cx, cy, dk, 14, '#4a4a5a', 90, 7) + shatter(cx, cy - 30, dk, 8, '#6a8a90', 70, 11); }, {end:() => { sp.style.opacity = 0; }});
}

/* ======================= 10. Phasenwechsel ======================= */
function swapArt(b, ph, o = {}){ const s = svgOf(b); if(!s) return; const st = Object.assign({}, s._omSt || {}, o, {phase:ph}); const t = document.createElement('div'); t.innerHTML = svg(ph, st); const nu = t.firstElementChild; nu._omSt = st; nu.dataset.omSig = s.dataset.omSig || ''; s.replaceWith(nu); }
function chainSparks(b, k, seed){ const e = elOf(b), hp = e && e.querySelector('.hp, .hpbar, .bschain'); if(!hp) return ''; const [x, y] = ctr(hp, .3); return shatter(x, y, k, 12, '#5a5462', 60, seed); }
function phase(b, to, o = {}){
  const from = phOf(b); snd('phase'); if(to === 4) bgPhase(4);
  const C = {2:['#c8a850', '#3a2c48'], 3:['#6a9a9c', '#3a2c48'], 4:['#b8a870', '#3a1e2a']}[to] || ['#c8a850', '#3a2c48'];
  const swapAt = to === 2 ? 1.0 : to === 3 ? 1.2 : 1.6; let swapped = false;
  if(to === 3 && o.echoes) list(o.echoes).forEach((e, i) => setTimeout(() => echoOut(e), (300 + i * 120) / spd()));
  if(to === 4 && o.shards) shardAbsorb(o.shards, b);
  return run(3.2, (T, c) => { const [ex, ey] = eyeP(b), z = bell(T, .1, 2.9); let S = '';
    if(!swapped && T >= swapAt){ swapped = true; swapArt(b, to); }
    const p = {scale:1 + .08 * z};
    if(!swapped){ if(from === 1) p.lid = .68 * (1 - eo(seg(T, .2, 1))); if(from === 2){ p.shake = 2 * bell(T, .2, 1.4); p.wingOp = 1 - seg(T, .4, 1); } if(from === 3){ p.shake = 2.5 * seg(T, 0, 1.6); p.lid = .12 + .88 * eo(seg(T, .6, 1.5)); } }
    else { if(to === 2){ const k = seg(T, swapAt, swapAt + 1.4); p.wingS = .2 + .8 * eo(k); p.wingOp = seg(T, swapAt, swapAt + .6); p.wingA = -30 * (1 - eo(k)); } if(to === 4) p.rimS = .1 * (1 - eo(seg(T, swapAt, swapAt + 1))); }
    c.pose(b, p);
    for(let i = 0; i < 3; i++){ const k = seg(T, .2 + i * .25, 1.5 + i * .25); if(k > 0 && k < 1) S += ring(ex, ey, 40 + 260 * eo(k), i % 2 ? C[1] : C[0], (1 - k) * .9, 5 - i); }
    const fk = bell(T, .75, 1.45); if(fk > 0) S += `<rect x="-200" y="-200" width="1680" height="1200" fill="#000" opacity="${r2(fk * .42)}"/><circle cx="${r2(ex)}" cy="${r2(ey)}" r="${r2(60 + 70 * fk)}" fill="${C[0]}" opacity="${r2(fk * .22)}"/><circle cx="${r2(ex)}" cy="${r2(ey)}" r="${r2(26 + 30 * fk)}" fill="#05030a" opacity="${r2(fk * .9)}"/>`;
    S += chainSparks(b, seg(T, 0, .8), to * 7);
    if(from === 2 && T > .3 && T < 1.6){ const k = seg(T, .4, 1.5); [[20, 100], [280, 100], [150, 10], [20, 175], [280, 175]].forEach(([x, y], i) => { const [px, py] = vb(b, x, y); S += shatter(px, py, k, 7, '#2a2c44', 60, i * 5 + 2); }); }
    return S; });
}

/* ======================= 11. Intro / Tod / Blackout ======================= */
function caption(txt, sub, o = {}){
  let c = document.getElementById('omCap'); if(!c){ c = document.createElement('div'); c.id = 'omCap'; document.body.appendChild(c); }
  const {r} = stg(); c.style.left = (r.left + r.width / 2) + 'px'; c.style.top = (r.top + r.height * (o.y || .78)) + 'px'; c.style.fontSize = r2(r.width / 1280 * (o.size || 30)) + 'px';
  c.innerHTML = txt ? `<div class="om-cap-t">${txt}</div>${sub ? `<div class="om-cap-s">${sub}</div>` : ''}` : ''; c.classList.toggle('show', !!txt); return c;
}
function intro(b){
  snd('intro'); const sp = elOf(b) && elOf(b).querySelector('.sprite');
  return run(6.2, (T, c) => { const [ex, ey] = eyeP(b); let S = `<rect x="-200" y="-200" width="1680" height="1200" fill="#030106" opacity="${r2(1 - seg(T, 4.6, 6.2))}"/>`;
    c.pose(b, {lid:1 - eo(seg(T, .9, 3.2)) * .32, scale:.55 + .45 * eo(seg(T, 1.8, 4.4)), op:seg(T, 1, 2.6), breath:Math.sin(T * 1.8), look:[0, 0]});
    if(sp){ sp.style.position = 'relative'; sp.style.zIndex = 9997; }
    const gs = seg(T, .3, 1.3) * (1 - seg(T, 2.6, 3.4));
    S += `<ellipse cx="${r2(ex)}" cy="${r2(ey + 4)}" rx="${r2(6 + 70 * eo(seg(T, .3, 1.6)))}" ry="${r2(1.2 + 2.6 * seg(T, .8, 1.6))}" fill="#d8b858" opacity="${r2(gs)}"/><ellipse cx="${r2(ex)}" cy="${r2(ey + 4)}" rx="${r2(110 * eo(seg(T, .3, 1.6)))}" ry="10" fill="#a88a40" opacity="${r2(gs * .25)}"/>`;
    const tk = seg(T, 3.2, 3.9) * (1 - seg(T, 5.4, 6.1));
    if(tk > 0) caption('Ommathra, It That Remembers', 'For forty rooms you stared into the abyss. It was watching every one of them.', {y:.8, size:32}).style.opacity = r2(tk); else caption('');
    return S; }, {end:() => { caption(''); if(sp){ sp.style.position = ''; sp.style.zIndex = ''; } }});
}
function death(b){
  snd('death'); const H = (() => { try { return heroList().filter(h => h.el && !h.dead); } catch(x){ return []; } })(), e = elOf(b);
  return run(7.4, (T, c) => { const [ex, ey] = eyeP(b), [bx, by] = vb(b, 150, 140); let S = '';
    const tw = seg(T, 0, 1.7), dk = seg(T, 2.2, 4.4), p = {sog:1 - seg(T, 0, .6), ptOp:1 - seg(T, 0, 1)};
    if(T < 1.7){ const j = Math.floor(T * 14); p.look = [(hsh(j) - .5) * 12, (hsh(j + 7) - .5) * 6]; p.pupil = 1 + (hsh(j + 3) - .5) * .7; p.shake = 1 + 1.8 * tw; } else p.shake = 1.4 * (1 - dk);
    p.rimS = .14 * bell(T, .9, 1.9); p.irisOp = 1 - seg(T, 1.65, 1.8); p.op = 1 - eio(dk); p.dy = 16 * dk; p.squash = -.09 * dk; p.ashOp = 1 + 2 * bell(T, 2, 4.6);
    c.pose(b, p);
    if(T > 1 && T < 2.6){ const k = seg(T, 1.3, 2.5); S += shatter(ex, ey, k, 14, '#2e1a24', 120, 71) + shatter(ex, ey, k, 6, '#a09480', 90, 73); }
    if(T > 1.6 && T < 3.2){ const k = seg(T, 1.65, 3.1); S += shatter(ex, ey, k, 18, '#ccbc64', 110, 81) + shatter(ex, ey, k, 8, '#3a2e10', 80, 83) + `<circle cx="${r2(ex)}" cy="${r2(ey)}" r="${r2(20 + 40 * k)}" fill="#05030a" opacity="${r2(.9 * (1 - k))}"/>`; }
    if(T > 2 && T < 5.8){ for(let i = 0; i < 70; i++){ const s0 = 2 + hsh(i * 1.3) * 2.2, k = seg(T, s0, s0 + 1.6 + hsh(i) * .8); if(k <= 0 || k >= 1) continue;
        const x0 = bx + (hsh(i * 2.1) - .5) * 230, y0 = by + (hsh(i * 3.7) - .5) * 190; S += `<circle cx="${r2(x0 + Math.sin(i + k * 3) * 14 + k * 30 * (hsh(i + 9) - .3))}" cy="${r2(y0 - 110 * eo(k))}" r="${r2(1 + hsh(i + 2) * 2.2)}" fill="${i % 5 ? '#5a5462' : '#8a7c60'}" opacity="${r2(Math.sin(k * Math.PI) * .9)}"/>`; }
      for(let i = 0; i < 9; i++){ const s0 = 2.2 + i * .2, k = seg(T, s0, s0 + 1.8); if(k <= 0 || k >= 1) continue; S += `<circle cx="${r2(bx + (hsh(i * 5.5) - .5) * 180)}" cy="${r2(by + (hsh(i * 6.6) - .5) * 120 - 50 * k)}" r="${r2(18 + 34 * eo(k))}" fill="#0a080e" opacity="${r2(.7 * Math.sin(k * Math.PI))}"/>`; } }
    if(T > 4.5 && T < 5.6){ const k = seg(T, 4.5, 5.5), op = Math.min(1, k * 4) * (1 - Math.max(0, k - .8) / .2), o = Math.max(0, Math.sin(Math.min(1, k * 1.4) * Math.PI)) * .9 + .02;
      S += `<g transform="translate(${r2(ex)} ${r2(ey)})" opacity="${r2(op * .85)}"><g transform="scale(1 ${r2(o)})"><path d="M-30 0 Q0 -18 30 0 Q0 18 -30 0Z" fill="#140e16" stroke="#05030a" stroke-width="2"/><circle r="10" fill="#9a8a36" stroke="#05030a" stroke-width="1.6"/><ellipse rx="2.4" ry="9" fill="#020103"/></g><path d="M-30 0 Q0 ${r2(-18 * o)} 30 0" fill="none" stroke="#05030a" stroke-width="2.6"/></g>`; }
    if(T > 5.2 && H.length){ for(let i = 0; i < Math.max(4, H.length * 2); i++){ const h = H[i % H.length], k2 = seg(T, 5.2 + i * .15, 6.4 + i * .15); if(k2 <= 0 || k2 >= 1) continue;
        const [hx, hy] = hc(h, .35), cp = [(ex + hx) / 2 + (i - 1.5) * 30, Math.min(ey, hy) - 120 - i * 10], q = quad([ex, ey], cp, [hx, hy], eio(k2));
        S += `<circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="7" fill="#a88a40" opacity="${r2(.2 * (1 - k2 * .5))}"/><circle cx="${r2(q[0])}" cy="${r2(q[1])}" r="2.4" fill="#d8c898" opacity="${r2(.8 * (1 - Math.max(0, k2 - .85) / .15))}"/>`; } }
    if(e && T > 5.6) e.style.opacity = r2(1 - seg(T, 5.6, 6.2));
    const ck = seg(T, 6.2, 6.9); if(ck > 0) caption('The abyss falls silent.', '', {y:.42, size:30}).style.opacity = r2(ck);
    return S; });
}
function blackout(ms = 3000){
  let d = document.getElementById('omBlack'); if(!d){ d = document.createElement('div'); d.id = 'omBlack'; document.body.appendChild(d); }
  d.style.transition = 'none'; d.style.opacity = 0; void d.offsetWidth; d.style.transition = `opacity ${ms}ms ease-in-out`; d.style.opacity = 1;
  try { const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(c && g && g.master){ const n = c.currentTime; g.master.gain.cancelScheduledValues(n); g.master.gain.setValueAtTime(g.master.gain.value, n); g.master.gain.linearRampToValueAtTime(.0001, n + ms / 1000); } } catch(x){}
  return new Promise(r => setTimeout(r, ms + 60));
}
function blackoutLift(ms = 1400){
  caption(''); const d = document.getElementById('omBlack');
  try { const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(c && g && g.master){ const o = typeof OPT !== 'undefined' ? OPT : {}, n = c.currentTime, tgt = Math.pow(Math.max(0, Math.min(100, o.vol ?? 80)) / 100, 1.6);
    g.master.gain.cancelScheduledValues(n); g.master.gain.setValueAtTime(.0001, n); g.master.gain.linearRampToValueAtTime(tgt, n + ms / 1000); } } catch(x){}
  if(!d) return Promise.resolve(); d.style.transition = `opacity ${ms}ms ease-in-out`; d.style.opacity = 0;
  return new Promise(r => setTimeout(() => { d.remove(); r(); }, ms + 60));
}
async function finale(b, showRecap){ await death(b); await new Promise(r => setTimeout(r, 900)); await blackout(3000); caption(''); try { if(showRecap) await showRecap(); } catch(x){ console.warn(x); } await blackoutLift(1400); }

/* ======================= 12. Idle-Schleife ======================= */
/* 13.12. Leistung: Boss-Pose ~25 fps, Hintergrund-Ringe ~12 fps (vorher beides 30 fps: jedes Bild malte Boss + Drop-Shadow und die ganze Wand neu).
   Echo-Augen: die Augen haengen ausserhalb des Filters (ungetoent) und laufen per Matrix mit dem Avatar-Teil unter dem Augenpunkt mit
   (Atmen, Idle, Angriff, Treffer: alles, was diesen Teil oder seine Eltern per CSS/Attribut bewegt). */
let idleRaf = 0, idleLast = 0, bgLast = 0, idleList = [], echoList = [], idleScan = 0;
const EYEQ = new WeakMap();
const dm = m => (m instanceof DOMMatrix ? m : DOMMatrix.fromMatrix(m));
function attrChain(el, stop){ let m = new DOMMatrix(); for(let x = el; x && x !== stop; x = x.parentNode){ const tl = x.transform && x.transform.baseVal; if(tl && tl.numberOfItems){ const c = tl.consolidate(); if(c) m = dm(c.matrix).multiply(m); } } return m; }
function eyeSetup(svg){
  const base = svg.querySelector('g.om-echo'), cont = base && base.querySelector('g[filter]'); if(!cont) return null;
  const geo = [...cont.querySelectorAll('path,circle,ellipse,rect,polygon,polyline')].reverse();
  const eyes = [...base.querySelectorAll(':scope > g.om-eye')].map(g => {
    const p = new DOMPoint(+g.dataset.ex, +g.dataset.ey);
    for(const el of geo){
      let hit = false; try { const cs = getComputedStyle(el); if(cs.display === 'none' || cs.visibility === 'hidden' || cs.fill === 'none' || +cs.opacity === 0 || !el.getClientRects().length) continue;
        hit = el.isPointInFill(attrChain(el, base).inverse().transformPoint(p)); } catch(x){}
      if(!hit) continue;
      let anim = false; for(let x = el; x && x !== base; x = x.parentNode) if(x.getAnimations && x.getAnimations().length){ anim = true; break; }
      return anim ? {g, a:el, rest:attrChain(el, base).inverse(), last:''} : null; }
    return null; }).filter(Boolean);
  return {base, eyes};
}
function eyeStep(svg, W){
  if(!svg.isConnected || svg.closest('.dead')) return;
  let q = EYEQ.get(svg);
  if(q === undefined){ if(!svg.getClientRects().length || !svg.getBoundingClientRect().width) return; q = eyeSetup(svg); EYEQ.set(svg, q); }
  if(!q || !q.eyes.length) return;
  const bc = q.base.getCTM(); if(!bc) return; const inv = dm(bc).inverse();
  for(const e of q.eyes){ const c = e.a.getCTM(); if(!c) continue; const m = inv.multiply(dm(c)).multiply(e.rest);
    const f4 = x => +x.toFixed(4), v = `matrix(${f4(m.a)} ${f4(m.b)} ${f4(m.c)} ${f4(m.d)} ${f4(m.e)} ${f4(m.f)})`;
    if(v !== e.last){ e.last = v; W.push([e.g, v]); } }
}
/* 13.12. (2) Leistung: Augen erst NACH dem gezeichneten Bild nachfuehren (eigene Aufgabe per MessageChannel). Vorher lief eyeStep im rAF:
   die CSS-Animationen hatten den Stil gerade verschmutzt, jedes getCTM erzwang Stil+Layout, und weil jedes Auge sofort geschrieben wurde,
   erzwang das naechste getCTM beides erneut (4 Echos x 2 Augen: ~2 Stil- und ~1,6 Layout-Laeufe extra je Bild). Jetzt: alle Werte lesen
   (Layout ist sauber, nichts wird erzwungen), dann alle schreiben; das naechste Bild uebernimmt sie mit dem normalen Stil-/Layout-Lauf. */
const EYE_MC = typeof MessageChannel === 'function' ? new MessageChannel() : null; let eyePend = false;
function eyeFlush(){ eyePend = false; if(document.hidden) return; const W = [];
  for(const s of echoList) try { eyeStep(s, W); } catch(x){}
  for(const [g, v] of W) g.setAttribute('transform', v); }
if(EYE_MC) EYE_MC.port1.onmessage = eyeFlush;
function idleLoop(now){
  idleRaf = 0; if(document.hidden) return;
  if(now - idleScan > 500){ idleScan = now; idleList = [...document.querySelectorAll('svg.om-svg')].filter(s => s.isConnected && !s.closest('#omIcw'));
    echoList = [...document.querySelectorAll('.unit:not(.dead) .sprite > svg.om-echo-svg')]; }
  const bgOn = !!document.querySelector('#wall .om-bgrings');
  if(!idleList.length && !bgOn && !echoList.length) return;
  idleRaf = requestAnimationFrame(idleLoop);
  if(echoList.length){ if(!EYE_MC) eyeFlush(); else if(!eyePend){ eyePend = true; EYE_MC.port2.postMessage(0); } }
  if(now - idleLast < 40) return; idleLast = now; const t = now / 1000;
  if(bgOn && now - bgLast > 80){ bgLast = now; bgStep(t); }
  for(const s of idleList){ if(s._omBusy || s.dataset.static) continue; const ph = +s.dataset.ph, st = idle(ph, t + (+s.dataset.seed || 0));
    if(ph === 1){ try { const w = typeof heroList === 'function' && heroList().find(h => h.status && h.status.omWatched && h.el); if(w){ const r = s.getBoundingClientRect(), hr = (w.el.querySelector('.sprite') || w.el).getBoundingClientRect(), a = Math.atan2(hr.top + hr.height * .45 - r.top - r.height * .45, hr.left + hr.width / 2 - r.left - r.width / 2);
      st.look = [Math.cos(a) * 11 + Math.sin(t * .9) * 1.5 + st.twOff[0], Math.sin(a) * 3 + st.twOff[1]]; } } catch(x){} }
    pose(s, st); }
}
function idleKick(){ idleScan = 0; if(!idleRaf) idleRaf = requestAnimationFrame(idleLoop); }
document.addEventListener('visibilitychange', () => { if(!document.hidden) idleKick(); });

/* Bild an einer Einheit (EBA-Muster): u.omArt = {phase, mem, unr} oder aus u.phase/status */
function artState(u){ const a = u.omArt || {}, s = u.status || {}; return {phase:a.phase || u.omPhase || u.phase || 1, mem:a.mem != null ? a.mem : (s.omMemory || 0), unr:a.unr != null ? a.unr : (s.omUnraveling || s.omUnr || 0)}; }
function apply(u){
  if(!u || !u.el || (typeof PREVIEW !== 'undefined' && PREVIEW)) return; const sp = u.el.querySelector('.sprite'); if(!sp) return;
  const st = artState(u), sig = JSON.stringify(st), cur = sp.querySelector(':scope > svg');
  if(cur && cur.dataset.omSig === sig) return; if(cur && cur._omBusy) return;
  const t = document.createElement('div'); t.innerHTML = svg(st.phase, st); const nu = t.firstElementChild; nu.dataset.omSig = sig; nu._omSt = st;
  if(cur) cur.replaceWith(nu); else sp.prepend(nu); u.el.classList.add('om-unit'); idleKick();
}
const isOmma = u => u && !u.hero && (u.omma === true || u.key === 'ommathra' || u.key === 'b_ommathra');
try { const _uu = updateUnit; updateUnit = function(u){ const r = _uu.apply(this, arguments); try { if(isOmma(u)) apply(u); } catch(x){} return r; }; } catch(x){}
try { if(typeof EBA_ART !== 'undefined'){ EBA_ART.ommathra = (st = {}) => svg(st.phase || 1, st);
  EBA_STATES.ommathra = [['Phase 1 The Watching Dark', {phase:1, mem:0}], ['Phase 1, 2 Kerben', {phase:1, mem:[2, 2]}], ['Phase 2 Reflections', {phase:2, mem:[2, 2, 2]}], ['Phase 3 Shattered Memories', {phase:3, mem:[2, 2, 3, 1]}],
    ['Phase 4 The Abyss Stares Back', {phase:4, unr:2}], ['Phase 4, Unraveling 6', {phase:4, unr:6}]]; } } catch(x){}

/* ======================= 13. Achievement-Symbole ======================= */
function medal(id, cat, motif){
  const F = {bosses:['#e78f5e', '#8b451e', '#eeb08d', '#733d27', '#2a1714'], difficulty:['#da7676', '#813232', '#e59f9f', '#6c2f36', '#271219'], abyssal:['#9773e1', '#4c2f86', '#b69dea', '#452d73', '#1b122c']}[cat];
  const u = 'omach' + id;
  return `<svg viewBox="0 0 64 64" width="54" height="54" class="ach-ic"><defs><linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${F[0]}"/><stop offset="1" stop-color="${F[1]}"/></linearGradient><radialGradient id="${u}b" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="${F[3]}"/><stop offset="1" stop-color="${F[4]}"/></radialGradient>
    <radialGradient id="${u}i" cx=".42" cy=".4" r=".6"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#ffcf5a"/><stop offset="1" stop-color="#b07a1a"/></radialGradient><radialGradient id="${u}v" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5a3a8a"/><stop offset="1" stop-color="#5a3a8a" stop-opacity="0"/></radialGradient></defs>
    <circle cx="32" cy="32" r="29.5" fill="url(#${u}r)" stroke="#1a1420" stroke-width="2.5"/><circle cx="32" cy="32" r="26.4" fill="none" stroke="${F[2]}" stroke-width="1.1" opacity=".7"/><circle cx="32" cy="32" r="23.2" fill="url(#${u}b)" stroke="#1a1420" stroke-width="2"/>
    <path d="M12 20 Q17 9 30 5.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0.4"/>${motif(u)}</svg>`;
}
const achEye = (u, o = {}) => { const y = o.y || 33, lid = o.lid || 0, ir = o.iris || `url(#${u}i)`, al = o.almond || '#3a1a5a';
  return `<path d="M13 ${y} Q32 ${y - 16} 51 ${y} Q32 ${y + 16} 13 ${y}Z" fill="${al}" stroke="#1a1420" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="${y}" r="8.4" fill="${ir}" stroke="#1a1420" stroke-width="1.6"/><path d="M32 ${y - 7} Q34.4 ${y} 32 ${y + 7} Q29.6 ${y} 32 ${y - 7}Z" fill="#0e0414"/><circle cx="29" cy="${y - 3}" r="1.5" fill="#fff" opacity=".75"/>
    ${lid ? `<path d="M13 ${y} Q32 ${y - 16} 51 ${y} Q32 ${y - 16 + lid} 13 ${y}Z" fill="#2a1238" stroke="#1a1420" stroke-width="1.6" stroke-linejoin="round"/>` : ''}<path d="M16 ${y - 1} Q32 ${y - 13} 48 ${y - 1}" fill="none" stroke="#fff" stroke-width=".9" opacity=".25"/>`; };
const ACH = {
  fin_normal: medal('n', 'bosses', u => `<circle cx="32" cy="33" r="19" fill="url(#${u}v)"/>${achEye(u, {lid:9})}<path d="M24 19 L27 25 L25 28 L30 33 L28 37 L32 44" fill="none" stroke="#1a1420" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 19 L27 25 L25 28 L30 33 L28 37 L32 44" fill="none" stroke="#7a2e40" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`),
  fin_hard: medal('h', 'difficulty', u => `${achEye(u, {y:36})}<path d="M32 10 Q38 16 36 21 Q35 24 32 25 Q28 24 27.6 20.6 Q27.4 17 30 15.4 Q30 18 32 18.6 Q32 14 32 10Z" fill="#ff9a3a" stroke="#1a1420" stroke-width="1.6" stroke-linejoin="round"/><path d="M32 17.6 Q34.6 20 33 23 Q31 23.6 30.4 21.6 Q30.6 19.6 32 17.6Z" fill="#ffe08a"/>`),
  fin_abyssal: medal('a', 'abyssal', u => { let rr = ''; for(let i = 0; i < 8; i++){ const a = (-90 + i * 45) * Math.PI / 180, d = `M${r2(32 + Math.cos(a) * 15.5)} ${r2(31 + Math.sin(a) * 15.5)} L${r2(32 + Math.cos(a) * 19.5)} ${r2(31 + Math.sin(a) * 19.5)}`; rr += `<path d="${d}" stroke="#1a1420" stroke-width="4.2" stroke-linecap="round"/><path d="${d}" stroke="#ffe9a8" stroke-width="1.8" stroke-linecap="round"/>`; }
    return `<circle cx="32" cy="31" r="17.5" fill="none" stroke="#1a1420" stroke-width="5"/><circle cx="32" cy="31" r="17.5" fill="none" stroke="#c8a850" stroke-width="2"/>${rr}${achEye(u, {y:31, iris:'#b47cff', almond:'#2a1040'})}
      <rect x="20" y="45" width="24" height="10" rx="3" fill="#2a1040" stroke="#1a1420" stroke-width="1.6"/><text x="32" y="53" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="8.6" fill="#ffe9a8">×2.5</text>`; }),
  fin_never: medal('v', 'bosses', u => `${achEye(u, {y:24})}<g transform="rotate(-18 26 42)"><rect x="19" y="32" width="13" height="18" rx="2" fill="#c83a3a" stroke="#1a1420" stroke-width="1.8"/><rect x="21.6" y="35" width="7.8" height="6.4" rx="1" fill="#ffe9a8" stroke="#1a1420" stroke-width="1"/></g>
      <g transform="rotate(18 38 42)"><rect x="32" y="32" width="13" height="18" rx="2" fill="#4a8ae8" stroke="#1a1420" stroke-width="1.8"/><rect x="34.6" y="35" width="7.8" height="6.4" rx="1" fill="#ffe9a8" stroke="#1a1420" stroke-width="1"/></g><path d="M22 45 L42 45" stroke="#fff" stroke-width=".9" opacity=".2"/>`),
};
try { window.ACH_ICONS = window.ACH_ICONS || {}; Object.assign(window.ACH_ICONS, ACH); } catch(x){}

/* ======================= 14. Menue-Auge mit Narbe (Schalter fuer mainmenu2.js) ======================= */
const MENU = {on:false};
function scarApply(){
  try { const E = typeof MM2L !== 'undefined' && MM2L.eye; if(!E || !E.iris || !E.iris.isConnected) return; const outer = E.iris.parentNode.parentNode;
    let s = outer.querySelector('.mm2-scar'), sl = E.lidT && E.lidT.querySelector('.mm2-scarL');
    if(MENU.on && !s){ s = document.createElementNS(NS, 'g'); s.setAttribute('class', 'mm2-scar'); const d1 = 'M-17 -31 L-13 -26 L-15 -22 L-9 -19 L-7 -14', d2 = 'M3 14 L5 19 L2 23 L7 29';
      s.innerHTML = `<path d="${d1} ${d2}" fill="none" stroke="#07040a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="${d1} ${d2}" fill="none" stroke="#5a2232" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"/>${[[-15, -26], [-11, -20], [5, 22]].map(([x, y]) => `<path d="M${x - 2.2} ${y - 1} L${x + 2.2} ${y + 1}" stroke="#7a6a6a" stroke-width=".8" stroke-linecap="round"/>`).join('')}`;
      outer.appendChild(s); }
    if(MENU.on && !sl && E.lidT){ sl = document.createElementNS(NS, 'g'); sl.setAttribute('class', 'mm2-scarL'); const d3 = 'M-8 -40 L-6 -33 L-9 -27 L-3 -22 L-4 -17 L1 -13';
      sl.innerHTML = `<path d="${d3}" fill="none" stroke="#07040a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="${d3}" fill="none" stroke="#5a2232" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-9.2 -29 L-4.8 -27 M-6 -21 L-1.8 -19" stroke="#7a6a6a" stroke-width=".7" stroke-linecap="round"/>`;
      E.lidT.appendChild(sl); }
    if(!MENU.on){ if(s) s.remove(); if(sl) sl.remove(); } } catch(x){}
}
function menuScar(on){ MENU.on = !!on; scarApply(); }
try { if(typeof mm2Eye === 'function'){ const _e = mm2Eye; mm2Eye = function(){ const r = _e.apply(this, arguments); scarApply(); return r; }; }
  if(typeof mm2EyeStep === 'function'){ const _s = mm2EyeStep; mm2EyeStep = function(now){ const r = _s.apply(this, arguments); if(!MENU.on) return r;
    const E = MM2L.eye; if(!E || !E.iris.isConnected) return r;   /* langsameres Blinzeln: 240 ms zu, 160 ms halten, 420 ms auf, seltener */
    if(E.sbAt == null){ E.sbAt = now + 2200; E.sb = -1; }
    if(E.sb < 0 && now >= E.sbAt) E.sb = now; let c = 0;
    if(E.sb >= 0){ const k = now - E.sb; if(k < 240) c = k / 240; else if(k < 400) c = 1; else if(k < 820) c = 1 - (k - 400) / 420; else { E.sb = -1; E.sbAt = now + 4200 + Math.random() * 6000; } }
    const e = c * c * (3 - 2 * c); E.lidT.setAttribute('transform', `translate(0 ${(e * 16.5).toFixed(2)})`); E.lidB.setAttribute('transform', `translate(0 ${(-e * 13.5).toFixed(2)})`); return r; }; } } catch(x){}

/* Fluss-CSS des Bodens (Hintergrund "The Deep") */
try { const st = document.createElement('style'); st.textContent = `#floor.fl-deep{background:#060408 url("data:image/svg+xml,${encodeURIComponent(floorSvg())}") center top/100% 100% no-repeat!important}`; document.head.appendChild(st); } catch(x){}

return {svg, pose, idle, flick, LID_OPEN, TW, EYES, IC, ICON_KEYS, statusReg, echoSvg, shardSvg, srcIcon, specCol, bgInner, bgPhase, floorSvg, snd, run, layer, ctr, eyeP, vb, ringPos,
  charge, stare, grasp, storm, lance, blink, watch, learn, forget, shardAbsorb, echoIn, echoOut, phase, intro, death, blackout, blackoutLift, finale, caption, apply, idleKick, menuScar, MENU, ACH, swapArt};
})();
const ommaApply = OMMA.apply, ommaCharge = OMMA.charge, ommaStare = OMMA.stare, ommaGrasp = OMMA.grasp, ommaShardStorm = OMMA.storm, ommaLance = OMMA.lance, ommaBlink = OMMA.blink, ommaWatch = OMMA.watch,
  ommaLearn = OMMA.learn, ommaForget = OMMA.forget, ommaShardAbsorb = OMMA.shardAbsorb, ommaEchoIn = OMMA.echoIn, ommaEchoOut = OMMA.echoOut, ommaPhase = OMMA.phase, ommaIntro = OMMA.intro,
  ommaDeath = OMMA.death, ommaBlackout = OMMA.blackout, ommaBlackoutLift = OMMA.blackoutLift, ommaFinale = OMMA.finale, ommaBgPhase = OMMA.bgPhase, ommaStatusReg = OMMA.statusReg, ommaMenuScar = OMMA.menuScar;
