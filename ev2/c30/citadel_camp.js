/* ===== CITADEL (06.12.) Lagerfeuer: Szene + Kohlebecken + mechanische Tiere (aus tools/biome_draft/citadel/citadel_camp.js, citadel_fauna.js) ===== */
/* ===================== ENTWURF: Clockwork Citadel – Lagerfeuer-Szene =====================
   Gleicher Aufbau wie CAMPBG/CAMP_FIRE: SVG 1280×720 (xMidYMax slice), Himmel → Sterne → Zifferblatt (statt Mond) → ferne Skyline → hintere Ebene
   (Rohr mit Sitzplatz für die Dampf-Eule, Gaslaterne mit Ausleger für die Spinne) → Boden → .cpx-gl (Anker für die Tier-Ebene!) → vordere Silhouetten → Kleinkram → Vignette.
   Feuer = Kohlebecken (Schmiede-Glutschale) mit denselben Klassen (.cpx-fire/.cpx-halo/.cpx-emb/.cpx-fl f1–f3), damit die Flacker-CSS greift.
   Benötigt citGearD/citGear/citSteam/citWins/citTower aus citadel_bg.js. */
const CIT_CAMP_SPOTS = {owl:[188, 452], spider:[1104, 404]};          // Sitzplatz der Eule (Rohrkappe), Aufhängung der Spinne (Laternen-Ausleger)
/* Bodenlinie der Szene (zwei Bögen); Bodentiere stellen ihre Füße genau darauf (citCampGroundY) */
const CIT_CAMP_GROUND = 'M0 556Q320 540 640 550Q960 540 1280 556';
const citCampGroundY = x => { x = Math.max(0, Math.min(1280, x)); const L = x <= 640, t = (L ? x : x - 640) / 640, a = L ? 556 : 550, b = L ? 550 : 556;
  return a * (1 - t) * (1 - t) + 2 * 540 * t * (1 - t) + b * t * t; };
const CAMPBG_CITADEL = () => {
  const R = evRand(71), O = '#120d14';
  let stars = '';
  for(let i = 0; i < 46; i++){ const x = R() * 1280, y = R() * 300, r = .6 + R() * 1.2; stars += `<circle class="cpx-star" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#ffe8d0" opacity="${(.25 + R() * .45).toFixed(2)}" style="animation-delay:-${(R() * 6).toFixed(1)}s"/>`; }
  // Zifferblatt (statt Mond)
  const C = {x:1100, y:180, r:42};
  const ticks = Array.from({length:12}, (_, i) => { const a = i / 12 * Math.PI * 2; return `<path d="M${(C.x + Math.cos(a) * C.r * .74).toFixed(1)} ${(C.y + Math.sin(a) * C.r * .74).toFixed(1)}L${(C.x + Math.cos(a) * C.r * .9).toFixed(1)} ${(C.y + Math.sin(a) * C.r * .9).toFixed(1)}" stroke="#6a4630" stroke-width="${i % 3 ? 1.6 : 3}" stroke-linecap="round"/>`; }).join('');
  const clock = `<circle cx="${C.x}" cy="${C.y}" r="${C.r * 2.6}" fill="url(#ctMoon)"/><circle cx="${C.x}" cy="${C.y}" r="${C.r + 6}" fill="#8a5a2c" stroke="${O}" stroke-width="2.5"/>
    <circle cx="${C.x}" cy="${C.y}" r="${C.r}" fill="url(#ctFace)" stroke="${O}" stroke-width="2"/>${ticks}
    <g><animateTransform attributeName="transform" type="rotate" from="300 ${C.x} ${C.y}" to="660 ${C.x} ${C.y}" dur="1440s" repeatCount="indefinite"/><path d="M${C.x - 3} ${C.y + 5}L${C.x} ${C.y - C.r * .5}L${C.x + 3} ${C.y + 5}Z" fill="#3a2418"/></g>
    <g><animateTransform attributeName="transform" type="rotate" from="60 ${C.x} ${C.y}" to="420 ${C.x} ${C.y}" dur="120s" repeatCount="indefinite"/><path d="M${C.x - 2} ${C.y + 6}L${C.x} ${C.y - C.r * .78}L${C.x + 2} ${C.y + 6}Z" fill="#3a2418"/></g>
    <circle cx="${C.x}" cy="${C.y}" r="3.5" fill="#e0a845" stroke="${O}" stroke-width="1.4"/>
    <path d="M${C.x - C.r * .7} ${C.y - C.r * .3}A${C.r * .78} ${C.r * .78} 0 0 1 ${C.x - C.r * .2} ${C.y - C.r * .74}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2" stroke-linecap="round"/>`;
  // ferne Skyline
  const farCol = '#24162a', backCol = '#1a1020';
  let far = citGear(260, 430, 110, 24, ['#2e1e36', '#2e1e36', '#22162a'], 220, 1, {noShine:true, sw:0, hole:'#1c1222'}) + citGear(930, 450, 86, 20, ['#2e1e36', '#2e1e36', '#22162a'], 180, -1, {noShine:true, sw:0, hole:'#22162a'});
  [[40, 40, 170], [120, 54, 120], [330, 38, 200], [420, 60, 140], [520, 36, 180], [610, 52, 130], [700, 44, 210], [790, 58, 150], [880, 40, 175], [1000, 56, 130], [1180, 44, 190], [1250, 52, 140]]
    .forEach(([x, w, h], i) => { far += citTower(x, 540, w, h, farCol, i % 4 === 1 ? '#a87848' : '', ['spire', 'flat', 'dome'][i % 3], citWins(x - w * .3, 540 - h + 34, Math.max(2, Math.round(w / 14)), Math.round(h / 44), 11, '#ffae48', i + 3)); });
  // hintere Ebene: Rohrleitung mit Eulen-Sitz, Gaslaterne mit Ausleger, Dampf aus einem Schlot
  const [ox, oy] = CIT_CAMP_SPOTS.owl, [sx, sy] = CIT_CAMP_SPOTS.spider;
  const back = citPipe(`M-10 520H120V${oy + 6}H${ox}V520`, 14, '#5a3a26', '#c88a5a', [[60, 520, 0], [120, 490, 1], [ox, 500, 1]])
    + `<rect x="${ox - 13}" y="${oy - 2}" width="26" height="9" rx="2.5" fill="#7a4e2a" stroke="${O}" stroke-width="2"/><path d="M${ox - 10} ${oy}h12" stroke="#ffd8a0" stroke-opacity=".25" stroke-width="1.5"/>`
    + citPipe('M1290 516H1220V470', 12, '#5a3a26', '#c88a5a', [[1250, 516, 0]]) + citSteam(1220, 462, 3, .8, 5.2, '#cbb8b0')
    + `<g><path d="M${sx + 76} 548V${sy - 18}" stroke="${O}" stroke-width="9"/><path d="M${sx + 76} 548V${sy - 18}" stroke="#3a2a2c" stroke-width="5"/>
       <path d="M${sx + 76} ${sy - 4}H${sx - 8}" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M${sx + 76} ${sy - 4}H${sx - 8}" stroke="#4a3434" stroke-width="3" stroke-linecap="round"/>
       <path d="M${sx + 76} ${sy + 18}L${sx + 50} ${sy - 4}" stroke="#3a2a2c" stroke-width="3"/>
       <circle cx="${sx + 76}" cy="${sy - 36}" r="34" fill="url(#ctLamp)"/>
       <path d="M${sx + 66} ${sy - 22}L${sx + 68} ${sy - 46}H${sx + 84}L${sx + 86} ${sy - 22}Z" fill="#ffd27a" stroke="${O}" stroke-width="2"/><path d="M${sx + 64} ${sy - 46}L${sx + 76} ${sy - 56}L${sx + 88} ${sy - 46}Z" fill="#4a3434" stroke="${O}" stroke-width="2"/>
       <rect x="${sx + 62}" y="${sy - 24}" width="28" height="6" rx="2" fill="#4a3434" stroke="${O}" stroke-width="2"/><path d="M${sx + 76} ${sy - 46}V${sy - 22}" stroke="${O}" stroke-width="1.2" opacity=".5"/></g>`;
  // Boden: Platten mit Nähten und Nieten
  let seams = '';
  for(let i = 0; i < 9; i++){ const x = -40 + i * 170; seams += `<path d="M${x} 556L${x - 60 + i * 12} 720" stroke="#07050a" stroke-width="2" opacity=".55"/>`; }
  seams += `<path d="M0 610Q640 596 1280 610M0 668Q640 650 1280 668" stroke="#07050a" stroke-width="2" fill="none" opacity=".5"/>`;
  let bolts = '';
  for(let i = 0; i < 40; i++){ const x = R() * 1280, y = 575 + R() * 135; if(x > 600 && x < 840 && y < 690) continue;
    bolts += R() < .8 ? `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.4" fill="#4a3426" stroke="#0a0608" stroke-width="1"/>`
      : `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(1 .45)"><path d="${citGearD(6, 8, 2.4)}" fill="#3a2a22" stroke="#0a0608" stroke-width="1.4"/><circle r="2" fill="#0a0608"/></g>`; }
  // vordere Silhouetten (nur am Rand, die Mitte bleibt frei für Helden und Feuer)
  const fg = '#0b080e';
  const mid = `<path d="M-10 720V520H40V470H70V520H110V560H140V720Z" fill="${fg}"/><rect x="48" y="440" width="16" height="32" fill="${fg}"/>
    ${citGear(96, 572, 40, 12, [fg, fg, '#1a1218'], 60, 1, {noShine:true, sw:0, hole:'#1a1218'})}${citGear(30, 610, 28, 9, [fg, fg, '#1a1218'], 42, -1, {noShine:true, sw:0, hole:'#1a1218'})}
    <path d="M1290 720V540H1250V500H1226V540H1190V585H1160V720Z" fill="${fg}"/>${citGear(1178, 600, 34, 10, [fg, fg, '#1a1218'], 50, -1, {noShine:true, sw:0, hole:'#1a1218'})}
    <path d="M1226 500V470h24v30" fill="${fg}"/>${citSteam(1238, 466, 2, .7, 5.6, '#a89890', 2)}
    <path d="M40 470H70M1226 500H1250" stroke="#c8703a" stroke-opacity=".35" stroke-width="2"/>`;
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
<defs>
 <linearGradient id="ctSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e0a18"/><stop offset=".5" stop-color="#22162c"/><stop offset=".76" stop-color="#3e2430"/><stop offset="1" stop-color="#5a3030"/></linearGradient>
 <radialGradient id="cpGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb35a" stop-opacity=".55"/><stop offset=".4" stop-color="#ff7a2a" stop-opacity=".2"/><stop offset="1" stop-color="#ff7a2a" stop-opacity="0"/></radialGradient>
 <radialGradient id="ctMoon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd890" stop-opacity=".3"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient>
 <radialGradient id="ctFace" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fff2cc"/><stop offset=".7" stop-color="#e8c890"/><stop offset="1" stop-color="#c09060"/></radialGradient>
 <radialGradient id="ctLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
 <linearGradient id="ctGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1e1c"/><stop offset="1" stop-color="#0e0a0c"/></linearGradient>
 <linearGradient id="ctHaze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a3a34" stop-opacity="0"/><stop offset="1" stop-color="#6a3a34" stop-opacity=".45"/></linearGradient>
 <radialGradient id="cpVig" cx=".5" cy=".55" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>
</defs>
<rect width="1280" height="720" fill="url(#ctSky)"/>${stars}
${clock}
${cloudLayer(120, '#2a1828', .7, 240, .9, 4)}
<g>${far}</g><rect y="400" width="1280" height="150" fill="url(#ctHaze)"/>
<g>${back}</g>
<path d="${CIT_CAMP_GROUND}V720H0Z" fill="url(#ctGround)"/>${seams}
<path d="${CIT_CAMP_GROUND}" fill="none" stroke="#c8903a" stroke-opacity=".3" stroke-width="2"/>
<ellipse class="cpx-gl" cx="640" cy="650" rx="560" ry="170" fill="url(#cpGlow)"/>
${mid}${bolts}
<rect width="1280" height="720" fill="url(#cpVig)"/>
</svg>`;
};
/* Kohlebecken: gusseiserne Schale auf drei Beinen, Nietenband, glühende Kohlen, Flammen wie gehabt */
const CAMP_FIRE_CITADEL = () => {
  let em = '';
  for(let i = 0; i < 16; i++) em += `<i style="left:${(38 + Math.random() * 24).toFixed(0)}%;animation-delay:-${(Math.random() * 3).toFixed(2)}s;animation-duration:${(1.8 + Math.random() * 1.4).toFixed(2)}s;--dx:${(Math.random() * 70 - 35).toFixed(0)}px"></i>`;
  const O = '#120d14';
  const coals = [[66, 112, 9], [82, 106, 10], [100, 104, 11], [118, 106, 10], [134, 112, 9], [74, 116, 7], [92, 114, 8], [110, 114, 8], [126, 116, 7]]
    .map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 === 0 ? '#ff7a2a' : i % 3 === 1 ? '#d8401a' : '#ffb04a'}" stroke="#3a0e06" stroke-width="1.6"><animate attributeName="fill" values="${i % 2 ? '#d8401a;#ff8a3a;#d8401a' : '#ff9a3a;#e0501e;#ff9a3a'}" dur="${1.6 + (i % 4) * .4}s" repeatCount="indefinite"/></circle>`).join('');
  return `<div class="cpx-fire cit"><div class="cpx-halo"></div><div class="cpx-emb">${em}</div>
  <svg viewBox="0 0 200 170" width="200" height="170">
   <ellipse cx="100" cy="160" rx="80" ry="9" fill="#000" opacity=".45"/>
   <path d="M62 128L46 160M138 128L154 160M100 136V162" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M62 128L46 160M138 128L154 160M100 136V162" stroke="#3a3036" stroke-width="5" stroke-linecap="round"/>
   <path d="M40 160h12M148 160h12M94 162h12" stroke="${O}" stroke-width="5" stroke-linecap="round"/>
   <g class="cpx-fl f3"><path d="M100 22C120 52 146 76 136 110C130 128 116 130 100 130C82 130 68 128 64 110C56 78 84 64 100 22Z" fill="#e8461a"/></g>
   <g class="cpx-fl f2"><path d="M100 50C114 72 128 90 122 112C118 124 110 128 100 128C90 128 80 124 78 112C74 94 90 80 100 50Z" fill="#ff9a2a"/></g>
   <g class="cpx-fl f1"><path d="M100 80C108 94 114 104 111 116C109 124 105 126 100 126C95 126 90 124 89 116C87 106 94 98 100 80Z" fill="#ffe27a"/></g>
   ${coals}
   <path d="M40 112H160L150 134Q100 146 50 134Z" fill="#3a3036" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
   <path d="M36 108H164V118H36Z" fill="#7a4e2a" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M40 110.5H160" stroke="#ffd8a0" stroke-opacity=".25" stroke-width="1.4"/>
   ${[46, 66, 86, 114, 134, 154].map(x => `<circle cx="${x}" cy="113" r="1.8" fill="#e0a845" stroke="${O}" stroke-width=".8"/>`).join('')}
   <path d="M56 126Q100 138 144 126" fill="none" stroke="#ff7a2a" stroke-opacity=".35" stroke-width="2"/>
   <g transform="translate(100 128)">${'<g><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite"/>' + `<path d="${citGearD(7, 8, 2.6)}" fill="#a8702c" stroke="${O}" stroke-width="1.6"/><circle r="2.4" fill="${O}"/></g>`}</g>
  </svg></div>`;
};

/* ===================== ENTWURF: Clockwork Citadel – mechanische Lagerfeuer-Tiere =====================
   Läuft auf der vorhandenen Tier-Steuerung (CFA_ST, cfaLayer, cfaKill, Filter #cfaNight): immer nur ein Tier, rein kosmetisch, Math.random erlaubt.
   Einbau später: CFA_SETS.citadel = Object.keys(CFM); in cfaSpawn am Anfang: if(CFM[kind]) return cfmSpawn(kind, o);
   Jedes Tier: svg() in Pixeln (Blick nach rechts, Füße bei y=0), plan(a, o) legt Weg/Zeitplan fest, tick(a) setzt Transformationen pro Bild. */
const CFM_O = '#120d14';
const cfmP = (d, f, sw = 1.4, x = '') => `<path d="${d}" fill="${f}" stroke="${CFM_O}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const cfmC = (cx, cy, r, f, sw = 1.3, x = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="${CFM_O}" stroke-width="${sw}" ${x}/>`;
const cfmRiv = (pts, r = .9) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe08a" stroke="${CFM_O}" stroke-width=".5"/>`).join('');
const cfmG = k => `url(#cfmG-${k})`;
const cfmGearD = (r, n, th) => { let d = ''; for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, w = Math.PI / n, p = (rr, aa) => `${(Math.cos(aa) * rr).toFixed(2)} ${(Math.sin(aa) * rr).toFixed(2)}`;
  d += `${i ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r + th, a - w * .38)}L${p(r + th, a + w * .38)}L${p(r, a + w * .55)}`; } return d + 'Z'; };
const cfmGear = (x, y, r, n, f, attr = '') => `<g transform="translate(${x} ${y})"><g ${attr}>${cfmP(cfmGearD(r, n, Math.max(1.2, r * .32)), f, 1)}<circle r="${(r * .35).toFixed(2)}" fill="${CFM_O}"/></g></g>`;
/* Aufziehschlüssel (Seitenansicht), dreht sich um die senkrechte Achse bei x */
const cfmKey = (x, y, s = 1) => `<path d="M${x - .7 * s} ${y}V${y - 6 * s}H${x + .7 * s}V${y}Z" fill="#a8702c" stroke="${CFM_O}" stroke-width=".9"/><g data-key>`
  + cfmP(`M${x} ${y - 5 * s}C${x - 6 * s} ${y - 8 * s} ${x - 7 * s} ${y - 13 * s} ${x - 1.5 * s} ${y - 10.5 * s}L${x} ${y - 9 * s}L${x + 1.5 * s} ${y - 10.5 * s}C${x + 7 * s} ${y - 13 * s} ${x + 6 * s} ${y - 8 * s} ${x} ${y - 5 * s}Z`, cfmG('br'), 1.1) + '</g>';
const CFM_PAL = {br:['#ffd878', '#a8702c'], cu:['#f4a070', '#8a4224'], st:['#b8c0cc', '#525a6a'], dk:['#5e5058', '#22181e'], gl:['#fff0a0', '#ffb030']};
function cfmDefs(){
  return `<defs class="cfm-defs">${Object.entries(CFM_PAL).map(([k, [a, b]]) => `<linearGradient id="cfmG-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}</defs>`;
}
const cfmSm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const cfmT = (el, v) => el && el.setAttribute('transform', v), cfmA = (a, q, v) => a.qa(q).forEach(e => e.setAttribute('transform', v));   // Teile gibt es doppelt: Kontur und Flaeche (FAUNA.join)
const cfmW = q => FAUNA.attr(q), cfmJ = L => FAUNA.join(L, CFM_O, 1.4);
/* Zeitplan: Abschnitte {k, d, dx}; liefert aktuellen Abschnitt, Anteil u, Sekunden s, x-Start */
function cfmPlan(a, segs){ let t = 0, x = a.x; for(const s of segs){ s.t0 = t; s.x0 = x; t += s.d; x += a.dir * (s.dx || 0); } a.segs = segs; a.T = t; }
function cfmSeg(a){ for(const s of a.segs) if(a.t < s.t0 + s.d) return {s, u:(a.t - s.t0) / s.d, sec:a.t - s.t0}; const s = a.segs[a.segs.length - 1]; return {s, u:1, sec:s.d}; }
const cfmKeySpin = (a, speed) => { a.kp = (a.kp || 0) + a.dt * speed; a.q('[data-key]') && a.qa('[data-key]').forEach(k => cfmT(k, `translate(${k._x} 0) scale(${Math.cos(a.kp).toFixed(3)} 1) translate(${-k._x} 0)`)); };

const CFM = {
  /* 1) Aufzieh-Vogel: hüpft in kleinen Serien, pickt, Schlüssel am Rücken dreht sich (langsamer, wenn er steht) */
  windbird: {name:'Wind-up Bird', sc:1.25, shw:11,
    svg:() => { const leg = (x, c) => `<path d="M${x} -8L${x - .6} -1M${x - 3.4} -.4H${x + 3.6}" fill="none" stroke="${CFM_O}" stroke-width="3.6" stroke-linecap="round"/><path d="M${x} -8L${x - .6} -1M${x - 3.4} -.4H${x + 3.6}" fill="none" stroke="${c}" stroke-width="1.300" stroke-linecap="round"/>`, hd = cfmW('data-hd');
      return `<g data-bd>${leg(3.4, '#a8702c')}${leg(-1.6, '#e0a845')}${cfmKey(-4, -20.500, 1)}` + cfmJ([{d:'M-7 -18L-20 -25Q-22 -23 -21 -20.500Q-23 -19 -22 -16.500Q-23 -14 -20.500 -12.500L-7 -10Z', c:cfmG('cu'), in:FAUNA.L('M-21 -20.500L-9 -16M-22 -16L-9 -13.500', CFM_O, .9, .6)}, {w:hd, d:'M15 -26Q20 -26 24 -22.500Q20 -20.500 15 -20Z', c:'#e0703a', in:FAUNA.L('M14 -23L24 -22.500', CFM_O, .9)},
        {d:'M-12.500 -15Q-11 -22.500 0 -22.500Q11 -22.500 12 -14Q11.500 -5.500 0 -5.500Q-10.500 -6 -12.500 -15Z', c:cfmG('br'), in:FAUNA.F('M-14 -11Q0 -6 13 -12V-3H-14Z', '#7a4a1c', .4)}, {w:hd, d:'M2 -20Q1.500 -31 9.500 -31Q17 -30.500 17 -23Q16 -16 10.500 -11Q2 -12 2 -20Z', c:cfmG('br'), in:FAUNA.F('M8 -12Q15 -16 17 -23L18 -12Z', '#7a4a1c', .3), top:FAUNA.L('M7.500 -31.500Q5 -36 1.500 -35.500M9 -31.500Q8 -36.500 5.500 -38', CFM_O, 1.300) + FAUNA.C(11.4, -25, 2.600, '#7a4a1c') + FAUNA.eye(11.6, -25, 1.900, '#1a0e08')}])
        + cfmJ([{d:'M-10 -13Q-7 -19 0 -19Q6 -18 5 -13.500Q0 -8.500 -6 -9.500L-13 -9Z', c:cfmG('cu'), in:FAUNA.L('M-11 -10.500Q-4 -11 2 -14.500M-6 -16Q-2 -16.500 1 -16', CFM_O, .9, .6)}]) + cfmRiv([[-4, -7.400], [0, -7], [4, -7.600]], .7) + '</g>'; },
    plan(a){ const H = (n) => ({k:'hop', d:n * .46, dx:n * 20, n}), P = d => ({k:'peck', d});
      cfmPlan(a, [H(3), P(1.1), H(2), {k:'look', d:.8}, P(1), H(2)]); },
    tick(a){ const {s, u, sec} = cfmSeg(a); let yo = 0, rot = 0, hd = 0, x = s.x0;
      if(s.k === 'hop'){ const ph = u * s.n, i = Math.floor(ph), w = ph - i, f = Math.min(1, w / .72);
        x = s.x0 + a.dir * 20 * (i + cfmSm(f)); yo = -Math.sin(Math.PI * f) * 8; rot = -8 * Math.sin(2 * Math.PI * f); hd = -6 * Math.sin(Math.PI * f); }
      else if(s.k === 'peck'){ const p = Math.max(0, Math.sin(sec * 9)); hd = 12 + 20 * Math.pow(p, 3) * (sec < s.d - .2 ? 1 : 0); rot = 6 * cfmSm(sec / .2) * (1 - cfmSm((sec - s.d + .2) / .2)); }
      else { hd = -14 * Math.sin(sec * 3.5); }
      a.x = x; a.yo = yo; cfmA(a, '[data-bd]', `rotate(${rot.toFixed(1)} ${s.k === 'peck' ? 3 : 0} 0)`);
      cfmA(a, '[data-hd]', `rotate(${hd.toFixed(1)} 6 -19)`); cfmKeySpin(a, s.k === 'hop' ? 9 : 3); } },

  /* 2) Mechanische Katze: schleicht, setzt sich, Gliederschwanz schwingt, Augen glimmen, Kopf dreht zum Feuer */
  cat: {name:'Clockwork Cat', sc:1.15, shw:22,
    svg(){ const hd = cfmW('data-hd'), leg = (i, hx, far) => { const X = x => +(hx + x).toFixed(2), c = far ? '#3e4450' : cfmG('st');
        return {w:cfmW(`data-leg="${i}" data-hx="${hx}"`), c, top:cfmC(X(hx < 0 ? -1.200 : 0), -8, 1.300, '#e0a845', .7) + (far ? '' : FAUNA.L(hx < 0 ? `M${X(-3)} -25Q${X(6.500)} -28 ${X(6.500)} -18` : `M${X(-3.400)} -20Q${X(0)} -26 ${X(3.400)} -20`, CFM_O, 1, .7)), d:hx < 0 ? `M${X(-6.200)} -18Q${X(-6)} -26 ${X(0)} -26Q${X(6.500)} -25.500 ${X(6.500)} -18Q${X(5.500)} -13 ${X(1.200)} -8L${X(1.600)} -3Q${X(4)} -2 ${X(3.400)} 0H${X(-1.200)}Q${X(-2.600)} 0 ${X(-2.200)} -3L${X(-3.200)} -8Q${X(-6)} -13 ${X(-6.200)} -18Z` : `M${X(-3.400)} -21Q${X(-2.800)} -10 ${X(-1.900)} -3Q${X(-2.200)} 0 ${X(-1)} 0H${X(3.600)}Q${X(4.200)} -2 ${X(1.800)} -3Q${X(2)} -12 ${X(3.400)} -21Q${X(0)} -26 ${X(-3.400)} -21Z`}; };
      let tail = ''; for(let i = 5; i >= 0; i--){ const w = 2.300 - i * .17; tail = `<g data-ts="${i}">${cfmP(`M1 ${-w}L-6.500 ${-w + .2}Q-8 0 -6.500 ${w - .2}L1 ${w}Z`, i % 2 ? cfmG('br') : cfmG('st'), 1.200)}${tail}</g>`; }
      return `<g data-bd><g data-tail transform="translate(-19 -25)">${tail}</g>` + cfmJ([leg(0, 15.500, 1), leg(1, -8, 1)]) + cfmJ([{w:hd, d:'M23 -40Q24 -47 28 -49.500Q30.500 -44 29 -38Z', c:'#8a5c24'},
          {d:'M-21.500 -24Q-22 -32.500 -12 -32Q0 -30.500 9 -33Q19 -33 19.500 -24Q18 -14.500 10 -14Q0 -17 -10 -15.500Q-20 -15 -21.500 -24Z', c:cfmG('st'), in:FAUNA.F('M-24 -19Q0 -20 21 -21V-10H-24Z', '#3a4254', .55) + FAUNA.L('M-7.500 -34V-12M7 -34Q4.500 -24 7 -12', CFM_O, 1, .75)},
          {w:hd, d:'M4 -30Q10 -37 15 -40L28 -30Q25 -21 17 -18Q8 -19 4 -30Z', c:cfmG('st'), in:FAUNA.L('M4 -30Q8 -19 17 -18M8 -34Q15 -29 19 -20M11.500 -37Q19 -32 23 -23', CFM_O, .9, .55)}, leg(2, 11, 0), leg(3, -13.500, 0),
          {w:hd, d:'M13.500 -38Q12 -47 14.500 -51.500Q21 -48 23.500 -41Z', c:cfmG('br'), in:FAUNA.F('M15.500 -41Q14.500 -46 15.500 -48.500Q19.500 -46 21 -41.500Z', '#7a4a1c', .6)},
          {w:hd, d:'M12.500 -34Q12.500 -43.500 21.500 -44Q28.500 -44 31 -38L34.500 -35.500Q36 -32.500 33.500 -31L28 -28.500Q22 -26.500 16.500 -28.500Q12.500 -30.500 12.500 -34Z', c:cfmG('st'), in:FAUNA.F('M24 -26Q28 -33 39 -33.500V-26H22Z', '#e8dcc0', .75) + FAUNA.L('M13 -34Q13 -30 17 -28.200Q22 -26.500 28 -28.500', CFM_O, 1.600, .7) + FAUNA.L('M19 -45Q17 -36 19 -27', CFM_O, .9, .5),
            top:`<ellipse data-eye cx="27" cy="-37" rx="2.400" ry="2.300" fill="#ffd24a" stroke="${CFM_O}" stroke-width=".9"/><ellipse cx="27.400" cy="-37" rx=".700" ry="1.800" fill="${CFM_O}"/>` + FAUNA.F('M32.600 -37L35.600 -35.400L33.400 -33.900Z', '#e0703a') + FAUNA.L('M33.800 -34Q32.500 -32 29.500 -32.300', CFM_O, .9) + FAUNA.L('M30.500 -34L40 -36M30.500 -33.200L40 -32', '#e8dcd0', .6, .8)}])
        + cfmGear(-15 + 14.500, -23.500, 4, 8, cfmG('br'), 'data-g') + cfmRiv([[-17.500, -28.500], [-10.500, -29.500], [10.500, -29.500], [3.500, -18.500], [-4.500, -18.500]], .75) + `</g>`; },
    plan(a){ cfmPlan(a, [{k:'walk', d:1.7, dx:78}, {k:'sit', d:2.6}, {k:'walk', d:1.6, dx:72}]); },
    tick(a){ const {s, u, sec} = cfmSeg(a); let sit = 0, ph = 0;
      if(s.k === 'walk'){ a.x = s.x0 + a.dir * s.dx * u; a.wp = (a.wp || 0) + a.dt / .75; ph = a.wp; }
      else sit = cfmSm(sec / .6) * (1 - cfmSm((sec - s.d + .6) / .6));
      const mv = s.k === 'walk' ? 1 : 0;
      a.qa('[data-leg]').forEach(l => { const i = +l.dataset.leg, hx = +l.dataset.hx, back = hx < 0, off = [0, .5, .5, 0][i];
        let r = mv * 20 * Math.sin(2 * Math.PI * (ph + off)); if(back) r += sit * -38; else r += sit * 30;
        cfmT(l, `rotate(${r.toFixed(1)} ${hx} -16)` + (!back ? ` translate(${hx} -16) scale(1 ${(1 + .25 * sit).toFixed(3)}) translate(${-hx} 16)` : '')); });
      // Beinschwung hebt die Pfoten an -> Körper um genau diesen Betrag absenken, damit alle Pfoten am Boden bleiben
      a.yo = mv * 16 * (1 - Math.cos(20 * Math.abs(Math.sin(2 * Math.PI * ph)) * Math.PI / 180));
      cfmA(a, '[data-bd]', `translate(0 ${(9 * sit).toFixed(2)}) rotate(${(-30 * sit).toFixed(1)} -12 -16)`);
      // Schwanz: beim Gehen erhoben, im Sitzen liegt er auf dem Boden und nur die Spitze ringelt sich hoch (nie unter die Bodenlinie)
      const SIT_T = [-15, 30, 15, 12, 13, 15], w = mv ? 1.8 : 1.1;
      a.qa('[data-ts]').forEach((g, i) => { const wg = (6 + i * 1.5) * Math.sin(a.t * w * 2 - i * .7) * (1 - sit + sit * (i >= 3 ? (i - 2) / 4 : 0));
        const ang = (i ? -6 : 28) * (1 - sit) + SIT_T[i] * sit + wg;
        cfmT(g, (i ? 'translate(-6.5 0) ' : '') + `rotate(${ang.toFixed(1)})`); });
      const look = sit * (sec > 1 && sec < 2.4 ? cfmSm((sec - 1) / .4) * (1 - cfmSm((sec - 2) / .4)) : 0);
      cfmA(a, '[data-hd]', `rotate(${(26 * sit - 10 * look + 2 * Math.sin(a.t * 3) * mv).toFixed(1)} 17 -28)`);
      const e = a.q('[data-eye]'); e && e.setAttribute('fill', `rgb(255,${(190 + 40 * Math.sin(a.t * 2.4)).toFixed(0)},${(60 + 30 * Math.sin(a.t * 2.4)).toFixed(0)})`);
      cfmT(a.q('[data-g]'), `rotate(${(a.t * (mv ? 180 : 40)).toFixed(1)})`); } },

  /* 3) Messing-Schmetterlinge: drei Stück, flattern mit Zahnradflügeln (Rädchen im Flügel drehen sich) */
  butterflies: {name:'Brass Butterflies', sc:1.3, air:true,
    svg(){ const one = i => { const wing = cfmJ([{d:'M0 0C-4 2 -11 5 -10 10C-7 13.500 -1.500 8 0 3Z', c:cfmG('cu'), in:FAUNA.L('M-1 2Q-5 5 -8 9M-1 3Q-3 6 -5 10.500', CFM_O, .8, .5)}, {d:'M0 1C-3 -13 -17 -17 -18 -7C-17.500 1 -7 3 0 1Z', c:cfmG('br'), in:FAUNA.F('M-20 -14L-13.500 -10Q-13 -3 -16 2H-22Z', '#6a3a1c', .75) + FAUNA.L('M-1 0Q-5 -7 -11 -12M-1 0Q-7 0 -13 -1', CFM_O, .8, .5) + FAUNA.C(-16, -8, .9, '#ffe08a') + FAUNA.C(-15.6, -4.600, .8, '#ffe08a')}]) + cfmGear(-8, -5, 2.700, 7, '#7a4a24', 'data-wg');
        return `<g data-bf="${i}"><g data-wl>${wing}</g><g data-wr transform="scale(-1 1)">${wing}</g><path d="M-.5 -6Q-1.500 -11 -4 -12.500M.5 -6Q1.500 -11 4 -12.500" fill="none" stroke="${CFM_O}" stroke-width="1"/><circle cx="-4" cy="-12.500" r="1" fill="#e0a845"/><circle cx="4" cy="-12.500" r="1" fill="#e0a845"/>${cfmP('M-1.800 -5.500Q0 -8.500 1.800 -5.500L1.700 5Q0 9.500 -1.700 5Z', '#6a4424', 1.100)}${FAUNA.L('M-1.700 -2.500H1.700M-1.700 1H1.700M-1.500 4.500H1.500', '#e0a845', .9)}</g>`; };
      return one(0) + one(1) + one(2); },
    plan(a, o){ a.T = 5.4; a.y = o.y || 440; a.ph = [0, 2.1, 4.2]; a.span = 330; },
    tick(a){ const L = [[0, 0], [-34, 22], [26, 30]];
      a.qa('[data-bf]').forEach((g, i) => { const t = a.t + i * .7, x = L[i][0] + a.span * (a.t / a.T) + 14 * Math.sin(t * 1.3 + i),
        y = L[i][1] - 22 * Math.sin(t * .9 + i * 2) - 8 * Math.abs(Math.sin(t * 3.1 + i)), fl = .2 + .8 * Math.abs(Math.cos(t * 7.5 + a.ph[i]));
        cfmT(g, `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(70 + 12 * Math.sin(t * 1.7)).toFixed(1)}) scale(${(.85 + i * .1).toFixed(2)})`);
        cfmT(g.querySelector('[data-wl]'), `scale(${fl.toFixed(3)} 1)`); cfmT(g.querySelector('[data-wr]'), `scale(${(-fl).toFixed(3)} 1)`);
        g.querySelectorAll('[data-wg]').forEach(w => cfmT(w, `rotate(${(a.t * 120).toFixed(0)})`)); });
      a.yo = 0; } },

  /* 4) Zahnrad-Maus: rollt auf Rädchen, huscht und hält zum Schnuppern, Schlüssel dreht, Drahtschwanz wippt */
  mouse: {name:'Cogwheel Mouse', sc:1.3, shw:13,
    svg:() => { const hd = cfmW('data-hd'), tl = 'M-10 -5C-17 -3.500 -18 -10 -23 -8.500C-26 -7.500 -25.500 -4 -28.500 -4', wh = x => `<g transform="translate(${x} -3.200)">${cfmGear(0, 0, 2.500, 7, cfmG('br'), 'data-wl')}</g>`;
      return `<g data-bd><g data-tl>${FAUNA.L(tl, CFM_O, 3.600)}${FAUNA.L(tl, '#d89a48', 1.300)}</g>${cfmKey(-5, -12.500, .85)}` + cfmJ([{w:hd, d:'M7.500 -11Q6.500 -17 10.500 -18Q14.500 -17 13 -11Q10 -9 7.500 -11Z', c:'#8a4224'},
          {d:'M-12.500 -4Q-13.500 -13.500 -3 -14.500Q5 -14.500 9 -10L9 -2.500H-10.500Q-12.500 -2.500 -12.500 -4Z', c:cfmG('st'), in:FAUNA.F('M-14 -6.500Q0 -6 12 -7V0H-14Z', '#3a4254', .55) + FAUNA.L('M-1 -16Q-3 -9 -1 -1', CFM_O, .9, .6)},
          {w:hd, d:'M0 -12Q6 -15 11.500 -11.500L18.500 -6Q19.500 -3.500 16.500 -2.800L6 -2.500Q-1 -4 0 -12Z', c:cfmG('st'), in:FAUNA.F('M8 0Q12 -6 21 -6.500V0Z', '#e8dcc0', .7), top:FAUNA.eye(11.6, -8.4, 1.500, '#1a0e08') + FAUNA.C(18.4, -5.2, 1.500, '#e0603a') + FAUNA.L('M14 -3.800L17 -4', CFM_O, .8) + FAUNA.L('M15.500 -5.400L22 -8M15.500 -4.800L22.500 -4.500', '#e8dcd0', .6, .85)},
          {w:hd, d:'M.5 -11Q-2 -18 3 -19Q9 -19 8.500 -13Q7.500 -8.500 4 -8.500Q1.500 -8.500 .5 -11Z', c:cfmG('cu'), in:FAUNA.F('M2.200 -11.500Q.8 -16.500 3.600 -17Q7 -17 6.600 -13Q6 -10.500 4 -10.300Z', '#6a3018', .55)}])
        + cfmRiv([[-9, -8.500], [-6, -11.500]], .7) + wh(-6.500) + wh(7) + '</g>'; },
    plan(a){ cfmPlan(a, [{k:'run', d:.9, dx:70}, {k:'sniff', d:1.2}, {k:'run', d:.6, dx:40}, {k:'back', d:.9}, {k:'run', d:1.1, dx:120}]); },
    tick(a){ const {s, u, sec} = cfmSeg(a); const run = s.k === 'run';
      if(run) a.x = s.x0 + a.dir * s.dx * (.5 * u + .5 * cfmSm(u));
      a.wr = (a.wr || 0) + (run ? a.dt * 900 : 0); a.qa('[data-wl]').forEach(w => cfmT(w, `rotate(${a.wr.toFixed(0)})`));
      a.yo = 0;
      const sn = s.k === 'sniff' ? Math.sin(sec * 18) * 3 * cfmSm(sec / .2) : 0;
      a.flip = s.k === 'back' && sec > .2 && sec < s.d - .2 ? -1 : 1;
      cfmA(a, '[data-hd]', `rotate(${(sn + (s.k === 'sniff' ? 8 : 0)).toFixed(1)} 4 -9)`);
      cfmA(a, '[data-tl]', `rotate(${(8 * Math.sin(a.t * (run ? 14 : 4))).toFixed(1)} -11 -5)`);
      cfmKeySpin(a, run ? 14 : 2.5); } },

  /* 5) Dampf-Eule: fliegt an, landet auf der Rohrkappe, dreht den Kopf, pustet Dampf aus den Ohrventilen, fliegt weiter */
  owl: {name:'Steam Owl', sc:1.35, air:true,
    svg(){ const hd = cfmW('data-hd'), m = (d, s) => s > 0 ? d : d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${-x} ${y}`), wing = s => ({w:cfmW(`data-w="${s}"`), d:m('M-6 -29Q-16 -26 -17.5 -15Q-18 -7 -14.5 0Q-12.5 -1 -12 -4Q-10 -2 -9 -6Q-7 -5 -7 -10Q-4 -20 -6 -29Z', s), c:cfmG('cu'), in:FAUNA.L(m('M-14.5 -19Q-11 -17 -7 -18M-16 -13Q-12 -11 -7 -12M-13 -8L-12 -4', s), CFM_O, .9, .6)});
      return `<g data-steam>${[0, 1, 2, 3].map(i => `<circle data-p="${i}" r="3" fill="#e8dcd0" opacity="0"/>`).join('')}</g>`
        + cfmJ([{d:'M-4 -6L-5.5 1H-1L0 3L1 1H5.5L4 -6Z', c:'#8a4224'}, {d:'M-10.500 -17Q-11 -29 0 -30Q11 -29 10.500 -17Q9.500 -4 0 -3.500Q-9.500 -4 -10.500 -17Z', c:cfmG('cu'), in:FAUNA.F('M-6.500 -3Q-8 -24 0 -27Q8 -24 6.500 -3Z', '#e8b04c') + FAUNA.L('M-7 -20q2.300 2.600 4.700 0q2.300 2.600 4.700 0q2.300 2.600 4.700 0M-6.500 -14.500q2.200 2.600 4.300 0q2.200 2.600 4.300 0q2.200 2.600 4.300 0M-5 -9.500q2.500 2.400 5 0q2.500 2.400 5 0', '#7a4a24', 1)}, wing(1), wing(-1)])
        + [-3.6, 3.6].map(x => FAUNA.L(`M${x - 1.700} -2V.6M${x} -2V1.200M${x + 1.700} -2V.6`, CFM_O, 2.600) + FAUNA.L(`M${x - 1.700} -2V.6M${x} -2V1.200M${x + 1.700} -2V.6`, '#ffd070', 1.200)).join('')
        + cfmJ([{w:hd, d:'M-10 -41Q-12.500 -47 -12.500 -53Q-8 -50.500 -4.500 -46.500H4.500Q8 -50.500 12.500 -53Q12.500 -47 10 -41Q13 -31 7 -26Q0 -22.500 -7 -26Q-13 -31 -10 -41Z', c:cfmG('br'), in:FAUNA.F('M-14 -55L-5 -46L0 -38L5 -46L14 -55V-58H-14Z', '#7a4a1c', .45)}])
        + `<g data-hd><g data-face>` + [-4.500, 4.500].map(x => cfmC(x, -35.500, 4.500, '#3a2418', 1.200) + `<circle data-eye cx="${x}" cy="-35.500" r="3.200" fill="${cfmG('gl')}"/><circle cx="${x + (x < 0 ? .3 : -.3)}" cy="-35.500" r="1.500" fill="#1a0e08"/>` + FAUNA.C(x + .7, -36.4, .55, '#fff', .9)).join('')
        + cfmP('M-1.900 -32.500H1.900L0 -27.500Z', '#e0703a', .9) + `</g></g>`; },
    plan(a, o){ const [px, py] = o.perch || [188, 452]; a.P = [px, py]; a.A = [px - 260, py - 150]; a.B = [px + 340, py - 190]; a.T = 6.4; a.dir = 1; },
    tick(a){ const t = a.t, [px, py] = a.P, T = a.T; let x, y, fly = 0, hd = 0, face = 0;
      const bez = (p0, c, p1, u) => [(1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * c[0] + u * u * p1[0], (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * c[1] + u * u * p1[1]];
      if(t < 1.8){ const u = cfmSm(t / 1.8) * .6 + (t / 1.8) * .4; [x, y] = bez(a.A, [px - 90, py - 150], a.P, u); fly = 1 - cfmSm((t - 1.4) / .4); }
      else if(t < T - 1.6){ x = px; y = py; const s = t - 1.8;
        face = s < .5 ? 0 : s < 1.2 ? -cfmSm((s - .5) / .3) : s < 2 ? -1 + 2 * cfmSm((s - 1.2) / .35) : 1 - cfmSm((s - 2) / .4);
        hd = face * 14; const land = Math.max(0, 1 - s / .3); y += land * 2; }
      else { const u = (t - (T - 1.6)) / 1.6; [x, y] = bez(a.P, [px + 60, py - 40], a.B, u * u); fly = cfmSm(u / .15); }
      a.x = x; a.y = y; a.yo = 0;
      const fp = Math.sin(t * 15), wa = fly ? (-30 - 70 * (fp * .5 + .5)) * fly : 0;
      cfmA(a, '[data-w="1"]', `rotate(${(-wa).toFixed(1)} -9 -27)`); cfmA(a, '[data-w="-1"]', `rotate(${wa.toFixed(1)} 9 -27)`);
      cfmA(a, '[data-hd]', `rotate(${(hd * .3).toFixed(1)} 0 -26)`); cfmT(a.q('[data-face]'), `translate(${(face * 3.2).toFixed(2)} 0) scale(${(1 - Math.abs(face) * .18).toFixed(3)} 1)`);
      // Dampf aus den Ohrventilen: zwei Stöße während des Sitzens
      const s = t - 1.8, pz = [[1.4, -1], [1.55, 1], [2.1, 1], [2.25, -1]];
      a.qa('[data-p]').forEach((c, i) => { const [b, sd] = pz[i], v = (s - b) / 1.1;
        if(v <= 0 || v >= 1){ c.setAttribute('opacity', 0); return; }
        c.setAttribute('cx', (sd * (10 + 10 * v)).toFixed(1)); c.setAttribute('cy', (-48 - 22 * v).toFixed(1)); c.setAttribute('r', (2.5 + 7 * v).toFixed(1)); c.setAttribute('opacity', (.6 * (1 - v)).toFixed(2)); }); } },

  /* 6) Uhrwerk-Spinne: seilt sich an einer Kette vom Laternen-Ausleger ab, schaukelt, Beine zucken, zieht sich wieder hoch */
  spider: {name:'Clockwork Spider', sc:1.25, air:true,
    svg(){ let legs = ''; for(const s of [1, -1]) for(let i = 0; i < 4; i++){ const ry = -1 + i * 2.6;
        const [kx, ky, ex, ey] = [[10, -15, 16, -23], [15.500, -9, 24, -5], [15.500, 0, 23, 9], [10.500, 7, 15, 18]][i].map((v, j) => j % 2 ? v : v * s), d = `M${2 * s} ${ry}L${kx} ${ky}`, e = `M${kx} ${ky}L${ex} ${ey}`;
        legs += `<g data-l="${i}" data-s="${s}" data-ry="${ry}">${FAUNA.L(d, CFM_O, 4.400)}${FAUNA.L(e, CFM_O, 3.200)}${FAUNA.L(d, i % 2 ? '#b87a34' : '#e0a050', 2)}${FAUNA.L(e, i % 2 ? '#8a5424' : '#b87a38', 1.100)}${cfmC(kx, ky, 1.700, '#ffd878', .8)}</g>`; }
      return `<path data-th d="M0 -8V-100" stroke="#8a8a90" stroke-width="1" stroke-dasharray="2 1.5"/><g data-bd>${legs}` + cfmP('M-1.800 -11V-14.500Q0 -16.500 1.800 -14.500V-11Z', '#e0a845', 1)
        + cfmJ([{d:'M-9.500 -4Q-9 -13 0 -13Q9 -13 9.500 -4Q8.500 4 3.500 6H-3.500Q-8.500 4 -9.500 -4Z', c:cfmG('cu'), in:FAUNA.F('M-11 1Q0 5 11 0V9H-11Z', '#5a2414', .5) + FAUNA.L('M-9.500 -7Q-6 -9.500 -5 -13M9.500 -7Q6 -9.500 5 -13M-8.500 1.500Q-4.500 1 -4 6M8.500 1.500Q4.500 1 4 6', CFM_O, .9, .6)}, {d:'M-5.500 7Q-5.500 3 0 3Q5.500 3 5.500 7Q5.500 12 2.800 13L2.400 16.500L.900 13.500H-.900L-2.400 16.500L-2.800 13Q-5.500 12 -5.500 7Z', c:cfmG('dk')}]) + cfmGear(0, -4.500, 3.800, 8, cfmG('br'), 'data-g')
        + `<g data-eyes>${[[-2.4, 8], [2.4, 8], [-1, 10.800], [1, 10.800]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i < 2 ? 1.500 : .85}" fill="#ff5a3a"/>`).join('')}</g></g>`; },
    plan(a, o){ const [sx, sy] = o.anchor || [1104, 404]; a.An = [sx, sy]; a.T = 5.6; a.dir = 1; },
    tick(a){ const t = a.t, T = a.T, [sx, sy] = a.An, drop = 78;
      const d = t < 2 ? cfmSm(t / 2) : t < T - 1.8 ? 1 + .04 * Math.sin((t - 2) * 3) : 1 - cfmSm((t - (T - 1.8)) / 1.6);
      const len = 12 + drop * d, sw = 6 * Math.sin(t * 1.6) * Math.min(1, d * 1.5);
      a.x = sx; a.y = sy + len; a.yo = 0; a.rot = sw;
      cfmT(a.q('[data-th]'), `scale(1 ${(len / 100 / a.sc).toFixed(3)})`);
      const turn = t > 2.1 && t < 3.7 ? Math.cos((t - 2.1) / 1.6 * Math.PI * 2) : 1;
      cfmA(a, '[data-bd]', `scale(${(.55 + .45 * Math.abs(turn)).toFixed(3)} 1)`);
      const climb = t > T - 1.8;
      a.qa('[data-l]').forEach(l => { const i = +l.dataset.l, s = +l.dataset.s, ry = +l.dataset.ry;
        const tw = climb ? 14 * Math.sin(t * 16 + i * 1.6) : 4 * Math.sin(t * 2.4 + i) + (Math.sin(t * 5 + i * 2) > .93 ? 10 : 0);
        cfmT(l, `rotate(${(tw * s).toFixed(1)} ${3 * s} ${ry})`); });
      cfmT(a.q('[data-g]'), `rotate(${(t * 90).toFixed(0)})`);
      a.q('[data-eyes]').setAttribute('opacity', (.7 + .3 * Math.sin(t * 4)).toFixed(2)); } },

  /* 7) Uhrwerk-Käfer: krabbelt im Dreifußgang, hält an, klappt den Panzer auf und surrt kurz mit den Zahnradflügeln */
  beetle: {name:'Clockwork Beetle', sc:1.35, shw:15,
    svg(){ const leg = (i, hx, far) => { const d = `M${hx} -6.500L${hx - 4} -4L${hx - 2.500} -.2`; return `<g data-leg="${i}" data-hx="${hx}">${FAUNA.L(d, CFM_O, 3)}${FAUNA.L(d, far ? '#5a3a20' : '#d89a48', 1.200)}</g>`; }, an = 'M17 -11.500Q19 -17 24 -17.500M18.500 -10Q22 -14 26.500 -13';
      return `<g data-bd>${leg(0, -7, 1)}${leg(1, 1, 1)}${leg(2, 9, 1)}<g data-ant>${FAUNA.L(an, CFM_O, 1.200)}<circle cx="24" cy="-17.500" r="1.200" fill="#e0a845"/><circle cx="26.500" cy="-13" r="1.200" fill="#e0a845"/></g>`
        + `<g data-wings opacity="0"><path d="M7 -10Q-6 -22 -19 -21Q-16 -11 7 -9Z" fill="#d8e8f0" fill-opacity=".5" stroke="#b8a070" stroke-width=".9" transform="rotate(-9 7 -10)"/><g transform="rotate(-9 7 -10)">${cfmGear(-8, -16.500, 2.400, 7, '#c8903a', 'data-wg')}</g></g>`
        + cfmJ([{d:'M12 -13Q18.500 -15 21 -9.500Q21.500 -5 15.500 -4L10 -4.500Z', c:cfmG('dk')}, {d:'M18 -6.500Q22.500 -7.500 24 -4.500Q21 -2.500 17 -3.500Z', c:'#b87a38'}, {d:'M-15 -6.500Q-14 -10 -6 -10.500H9Q12 -8 10 -4Q-2 -2.500 -13 -4Z', c:'#6a3a20'}, {d:'M4 -14.500Q13 -17 15 -9.500L13 -4.500H4Z', c:cfmG('br'), in:FAUNA.F('M2 -8Q9 -6.500 16 -9V-2H2Z', '#7a4a1c', .5)}])
        + `<circle cx="17.500" cy="-9.500" r="1.900" fill="#7affd0"/><circle cx="17.900" cy="-9.500" r=".9" fill="#0c2a24"/>` + cfmW('data-sh')(cfmJ([{d:'M7 -6.500C8 -20 -13 -22 -17.500 -5.500Q-6 -4.500 7 -6.500Z', c:cfmG('cu'), in:FAUNA.F('M-19 -9Q-6 -6 8 -10V-3H-19Z', '#5a2414', .5) + FAUNA.L('M-17 -7Q-8 -14 7 -11', CFM_O, 1)}]) + cfmRiv([[-10.500, -12.500], [-5, -15.300], [1, -15]], .8))
        + `${leg(3, -9, 0)}${leg(4, -1, 0)}${leg(5, 7, 0)}</g>`; },
    plan(a){ cfmPlan(a, [{k:'crawl', d:1.8, dx:50}, {k:'buzz', d:1.8}, {k:'crawl', d:1.7, dx:46}]); },
    tick(a){ const {s, u, sec} = cfmSeg(a); const mv = s.k === 'crawl';
      if(mv){ a.x = s.x0 + a.dir * s.dx * u; a.cp = (a.cp || 0) + a.dt / .42; }
      a.qa('[data-leg]').forEach(l => { const i = +l.dataset.leg, hx = +l.dataset.hx, grp = (i === 0 || i === 2 || i === 4) ? 0 : .5;
        cfmT(l, `rotate(${(mv ? 22 * Math.sin(2 * Math.PI * (a.cp + grp)) : 0).toFixed(1)} ${hx} -7)`); });
      const open = s.k === 'buzz' ? cfmSm((sec - .2) / .35) * (1 - cfmSm((sec - s.d + .5) / .35)) : 0;
      cfmA(a, '[data-sh]', `rotate(${(34 * open).toFixed(1)} 10 -8)`);
      const w = a.q('[data-wings]'); w.setAttribute('opacity', open.toFixed(2));
      cfmT(w, `translate(0 ${(-.8 * Math.abs(Math.sin(a.t * 60)) * open).toFixed(2)})`);
      a.qa('[data-wg]').forEach(g => cfmT(g, `rotate(${(a.t * 600).toFixed(0)})`));
      a.yo = mv ? 3 * (1 - Math.cos(22 * Math.abs(Math.sin(2 * Math.PI * a.cp)) * Math.PI / 180)) : 0;   // Füße bleiben am Boden
      cfmA(a, '[data-ant]', `rotate(${(4 * Math.sin(a.t * (mv ? 6 : 3))).toFixed(1)} 14 -10)`); } },
};

/* Start eines mechanischen Tiers (gleiches Muster wie cfaSpawn).
   Bodentiere: Fußpunkt (y=0 im Tier) liegt jedes Bild exakt auf der Bodenlinie (citCampGroundY + CFM_FOOT); der Schatten bleibt am Boden,
   a.yo (in Tier-Einheiten) hebt nur den Körper an (z. B. Hüpfer), der Schatten wird dann kleiner. */
const CFM_FOOT = 3;   // Füße knapp unter der Kante, also sichtbar auf der Bodenfläche
function cfmSpawn(kind, o){
  o = o || {};
  const L = cfaLayer(); if(!L) return false;
  cfaKill();
  if(!L.querySelector('.cfm-defs')) L.insertAdjacentHTML('afterbegin', cfmDefs());
  const M = CFM[kind];
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'cfa-a cfm'); g.setAttribute('filter', 'url(#cfaNight)');
  g.innerHTML = (M.air ? '' : `<ellipse class="cfa-gs" cx="0" cy="0" rx="${M.shw || 12}" ry="2" fill="#000" opacity=".36"/>`) + `<g class="cfa-bd"><g class="cfm-lift">${M.svg()}</g></g>`;
  L.appendChild(g);
  const a = {kind, M, el:g, bd:g.querySelector('.cfa-bd'), lift:g.querySelector('.cfm-lift'), gs:g.querySelector('.cfa-gs'), t:0, dt:0, yo:0, rot:0, flip:1, sc:M.sc * cfaRnd(.95, 1.05),
    dir:o.dir || (Math.random() < .5 ? 1 : -1), y:o.y != null ? o.y : 0, x:o.x != null ? o.x : cfaRnd(220, 900)};
  a.q = s => g.querySelector(s); a.qa = s => [...g.querySelectorAll(s)];
  g.querySelectorAll('[data-key]').forEach(k => { const p = k.querySelector('path'); k._x = p ? parseFloat(p.getAttribute('d').slice(1)) + .7 : 0; });
  { /* weicht Helden und Feuer aus (wie cfaBlocked bei den Waldtieren): Pausen-Punkte nie in den gesperrten Bereichen */
    const blk = (o.x == null && !M.air) ? cfaBlocked(L) : []; let tries = 0;
    do { if(blk.length || (o.x == null && !M.air)){ a.x = cfaRnd(220, 900); if(!o.dir) a.dir = Math.random() < .5 ? 1 : -1; } M.plan(a, o); tries++; }
    while(blk.length && tries < 40 && a.segs && !a.segs.every(s => s.dx || !blk.some(b => s.x0 > b[0] && s.x0 < b[1])));
  }
  CFA_ST.cur = a; CFA_ST.last = kind;
  let t0 = performance.now();
  const step = now => { const dt = Math.min(.1, (now - t0) / 1000); t0 = now;
    if(CFA_ST.cur !== a || !a.el.isConnected) return;
    a.t += dt; a.dt = dt;
    try { M.tick(a); } catch(e){ console.error(e); cfaKill(); return; }
    const f = cfmSm(a.t / .6) * (1 - cfmSm((a.t - (a.T - .6)) / .6)), sc = a.sc * (M.air ? 1 : 1 - .06 * (1 - f));
    if(!M.air) a.y = citCampGroundY(a.x) + CFM_FOOT;
    g.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`);
    a.bd.setAttribute('transform', `rotate(${(a.rot || 0).toFixed(1)}) scale(${(a.dir * a.flip * sc).toFixed(3)} ${sc.toFixed(3)})`);
    a.lift.setAttribute('transform', `translate(0 ${(a.yo || 0).toFixed(2)})`);
    if(a.gs){ const h = Math.max(0, -(a.yo || 0)), k = sc * Math.max(.55, 1 - h * .05); a.gs.setAttribute('transform', `scale(${k.toFixed(3)} ${sc.toFixed(3)})`); a.gs.setAttribute('opacity', (.36 * Math.max(.5, 1 - h * .06)).toFixed(3)); }
    g.setAttribute('opacity', f.toFixed(3));
    if(a.t >= a.T){ cfaKill(); return; }
    CFA_ST.raf = requestAnimationFrame(step); };
  CFA_ST.raf = requestAnimationFrame(step);
  return a;
}

/* ---------- Einbau ---------- */
CFA_SETS.citadel = ['windbird', 'cat', 'butterflies', 'mouse', 'owl', 'spider', 'beetle'];
{ const _sp = cfaSpawn; cfaSpawn = function(kind, shadow, o){ if(CFM[kind] && S.biome === 'citadel') return !!cfmSpawn(kind, o || {}); return _sp.apply(this, arguments); }; }
window.citCampTest = (kind, o) => { if(!kind) return Object.keys(CFM); if(!cfaActive()) return false; CFA_ST.on = true; CFA_ST.next = performance.now() + 60000; CFA_ST.layer = cfaLayer(); return !!cfmSpawn(kind, o || {}); };
/* Ruhe-Moment der Szene: Funke springt aus dem Kohlebecken auf ein Zahnrad, das kurz anlaeuft und drei Spieluhr-Toene spielt */
const CAMPBG = () => (typeof S !== 'undefined' && S.biome === 'citadel') ? CAMPBG_CITADEL() : CAMPBG_BASE();
const CAMP_FIRE = () => (typeof S !== 'undefined' && S.biome === 'citadel') ? CAMP_FIRE_CITADEL() : CAMP_FIRE_BASE();
{ let nextM = 0;
  setInterval(() => { try {
    if(!cfaActive() || S.biome !== 'citadel' || document.hidden) return;
    const now = performance.now(); if(!nextM) nextM = now + 12000 + Math.random() * 15000; if(now < nextM) return;
    nextM = now + 40000 + Math.random() * 30000; citCampMoment();
  } catch(e){} }, 1000); }
function citCampMoment(){
  const svg = roomScreen.querySelector('.shx-bg[data-k="camp"] svg'); if(!svg) return false;
  const g = svg.querySelector('g.cit-fggear') || svg.querySelector('g'); if(!g) return false;
  const NS = 'http://www.w3.org/2000/svg', L = document.createElementNS(NS, 'g'); L.setAttribute('class', 'cit-moment');
  const x0 = 640, y0 = 560, x1 = 96, y1 = 572;      // Kessel -> Zahnrad vorn links
  L.innerHTML = `<circle r="4" fill="#ffe27a" opacity="0"><animateMotion path="M${x0} ${y0}Q${(x0 + x1) / 2} ${y0 - 190} ${x1} ${y1 - 40}" dur="1.1s" fill="freeze"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.85;1" dur="1.1s" fill="freeze"/></circle>
    <circle cx="${x1}" cy="${y1 - 40}" r="0" fill="#fff0b0" opacity="0"><animate attributeName="r" values="0;26;0" begin="1.05s" dur=".5s" fill="freeze"/><animate attributeName="opacity" values="0;.8;0" begin="1.05s" dur=".5s" fill="freeze"/></circle>
    <g transform="translate(${x1} ${y1})"><g><animateTransform attributeName="transform" type="rotate" values="0;200;300;330" keyTimes="0;.4;.8;1" begin="1.1s" dur="2.4s" fill="freeze"/><path d="${citGearD(40, 12, 7)}" fill="none" stroke="#ffd070" stroke-width="3" opacity="0"><animate attributeName="opacity" values="0;.9;.9;0" begin="1.1s" dur="2.6s" fill="freeze"/></path></g></g>`;
  svg.appendChild(L); citSfx('gear');
  setTimeout(() => citSfx('music'), 1150); setTimeout(() => L.remove(), 4200); return true;
}
window.citCampMoment = citCampMoment;
