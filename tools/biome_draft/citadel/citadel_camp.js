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
