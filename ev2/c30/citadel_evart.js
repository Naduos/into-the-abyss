/* CITADEL Phase 4 (06.12.): Event-Bilder (aus tools/biome_draft/citadel/events_art.js, Grafiker). Eingebaut durch c30/citadel_events.js.
   Inhalt: Szenenbilder 1280×720 (CIT_EVBG: buddy, pawn, tram, replicator), Options-Bilder 64×64 (CIT_EVI), Entwurfs-Definitionen
   für die Vorschau (citDraftInstall), Tunnel-FX der Steam Tram (citTramTunnel), Replicator-Animationen (citRepAnim).
   Stil: flach, kräftige Farben, dunkle Kontur, sehr dezenter Glanz. Palette: Messing #f0c070, Kupfer #b8682a, Grünspan #3fa89a, Rost #c0602a, amberes Licht.
   Für den Umsetzer: CIT_EVBG.* -> EVBG2.<key> (buddy -> EVBG.buddy), CIT_EVI.* -> EVI, Texte stehen in tools/biome_citadel.md (7.5/7.7/7.8/7.10).
   Vorschau: python3 tools/biome_draft/citadel/shoot_events.py shots|video|rep */
(() => {
const O = '#1a0e04';                                                         // Kontur
const f1 = v => (+v).toFixed(1);
/* Zahnrad: n Zähne, Radius r (Zahnspitze), Zahntiefe d */
const gearD = (cx, cy, r, n, d = r * .18) => { let s = ''; const ri = r - d;
  for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, w = Math.PI / n;
    const P = (rr, aa) => `${f1(cx + Math.cos(aa) * rr)} ${f1(cy + Math.sin(aa) * rr)}`;
    s += (i ? 'L' : 'M') + P(ri, a - w * .95) + 'L' + P(r, a - w * .55) + 'L' + P(r, a + w * .55) + 'L' + P(ri, a + w * .95); }
  return s + 'Z'; };
const gear = (cx, cy, r, n, fill, o = {}) => `<g${o.cls ? ` class="${o.cls}"` : ''}${o.style ? ` style="${o.style}"` : ''}><path d="${gearD(cx, cy, r, n, o.d)}" fill="${fill}" stroke="${o.stroke || O}" stroke-width="${o.sw || 3}" stroke-linejoin="round"/>`
  + `<circle cx="${cx}" cy="${cy}" r="${f1(r * .62)}" fill="none" stroke="${o.inner || 'rgba(0,0,0,.25)'}" stroke-width="${f1(Math.max(1.5, r * .06))}"/>`
  + `<circle cx="${cx}" cy="${cy}" r="${f1(r * .2)}" fill="${o.hub || '#2a1a0c'}" stroke="${o.stroke || O}" stroke-width="${f1(Math.max(1.5, (o.sw || 3) * .7))}"/></g>`;
const spin = (cx, cy, dur, rev) => `<animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="${rev ? -360 : 360} ${cx} ${cy}" dur="${dur}s" repeatCount="indefinite"/>`;
const gearSpin = (cx, cy, r, n, fill, dur, rev, o = {}) => `<g>${gear(cx, cy, r, n, fill, o)}${spin(cx, cy, dur, rev)}</g>`;
const rivet = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f0c070" stroke="${O}" stroke-width="1.2"/>`;
const svgWrap = (defs, body) => (typeof ev2Svg === 'function') ? ev2Svg(defs, body)
  : `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${body}</svg>`;
const rnd = seed => { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const motes = (R, n, col, x0, x1, y0, y1) => { let s = ''; for(let i = 0; i < n; i++) s += `<circle class="ev-mote" cx="${(x0 + R() * (x1 - x0)).toFixed(0)}" cy="${(y0 + R() * (y1 - y0)).toFixed(0)}" r="${(1 + R() * 1.8).toFixed(1)}" fill="${col}" style="animation-delay:-${(R() * 9).toFixed(1)}s;animation-duration:${(6 + R() * 6).toFixed(1)}s"/>`; return s; };
/* Taschenuhr (Pfandleiher-Zeichen, Pfandmarken) */
const watch = (cx, cy, r, hh = -60, mm = 40) => { const H = a => `${f1(cx + Math.sin(a * Math.PI / 180) * r * .45)} ${f1(cy - Math.cos(a * Math.PI / 180) * r * .45)}`, M = a => `${f1(cx + Math.sin(a * Math.PI / 180) * r * .68)} ${f1(cy - Math.cos(a * Math.PI / 180) * r * .68)}`;
  return `<rect x="${f1(cx - r * .18)}" y="${f1(cy - r * 1.28)}" width="${f1(r * .36)}" height="${f1(r * .34)}" rx="2" fill="#c8963a" stroke="${O}" stroke-width="2"/>`
    + `<circle cx="${cx}" cy="${f1(cy - r * 1.36)}" r="${f1(r * .16)}" fill="none" stroke="#c8963a" stroke-width="${f1(r * .1)}"/>`
    + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#e0a848" stroke="${O}" stroke-width="2.5"/><circle cx="${cx}" cy="${cy}" r="${f1(r * .78)}" fill="#f6ecd2" stroke="#8a5a1a" stroke-width="1.5"/>`
    + `<path d="M${cx} ${cy} L${H(hh)} M${cx} ${cy} L${M(mm)}" stroke="#2a1a0a" stroke-width="${f1(Math.max(1.4, r * .09))}" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="${f1(r * .08 + .8)}" fill="#2a1a0a"/>`; };
/* Pfandmarke: kleines Pappschild mit Zifferblatt statt Nummer, an einer Schnur (Schnur beginnt am Gegenstand x0,y0) */
const tag = (x0, y0, x, y, s = 1, num) => `<path d="M${x0} ${y0} Q${f1((x0 + x) / 2)} ${f1(Math.max(y0, y) + 6 * s)} ${x} ${f1(y - 9 * s)}" stroke="#d8c8a0" stroke-width="${f1(1.2 * s)}" fill="none"/>`
  + `<path d="M${f1(x - 8 * s)} ${f1(y - 7 * s)} L${f1(x - 3 * s)} ${f1(y - 12 * s)} H${f1(x + 8 * s)} V${f1(y + 10 * s)} H${f1(x - 8 * s)}Z" fill="#e8d6a8" stroke="${O}" stroke-width="${f1(1.4 * s)}"/>`
  + `<circle cx="${f1(x - 4 * s)}" cy="${f1(y - 8 * s)}" r="${f1(1.3 * s)}" fill="${O}"/>`
  + `<circle cx="${x}" cy="${f1(y + 1.5 * s)}" r="${f1(5.2 * s)}" fill="#fff8e6" stroke="#6a4a1a" stroke-width="${f1(1 * s)}"/>`
  + (num ? `<text x="${x}" y="${f1(y + 4.6 * s)}" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="${f1(8 * s)}" fill="#2a1a0a">${num}</text>`
         : `<path d="M${x} ${f1(y + 1.5 * s)} V${f1(y - 2 * s)} M${x} ${f1(y + 1.5 * s)} L${f1(x + 2.6 * s)} ${f1(y + 2.5 * s)}" stroke="#2a1a0a" stroke-width="${f1(1 * s)}"/>`);
/* linker Stiefel (Spitze zeigt nach links) */
const boot = (x, y, s = 1, c = '#6a3a1c') => `<path d="M${x} ${y} h${-26 * s} q${-8 * s} 0 ${-8 * s} ${-7 * s} q0 ${-6 * s} ${10 * s} ${-8 * s} l${8 * s} ${-2 * s} v${-22 * s} h${16 * s} v${39 * s}Z" fill="${c}" stroke="${O}" stroke-width="2"/><path d="M${x - 16 * s} ${y - 39 * s} h${16 * s}" stroke="#3a1e0c" stroke-width="${3 * s}"/>`;
const sword = (x, y, len, ang, c = '#c8ccd4') => `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="M0 0 L4 ${-len} L0 ${-len - 9} L-4 ${-len}Z" fill="${c}" stroke="${O}" stroke-width="2"/><path d="M-11 -2 H11" stroke="#b8862a" stroke-width="5" stroke-linecap="round"/><path d="M-11 -2 H11" stroke="${O}" stroke-width="1" fill="none" opacity=".6"/><rect x="-2.5" y="-1" width="5" height="14" fill="#5a3218" stroke="${O}" stroke-width="1.5"/><circle cx="0" cy="15" r="3.5" fill="#f0c070" stroke="${O}" stroke-width="1.3"/></g>`;
const helmet = (x, y, s = 1) => `<path d="M${x - 20 * s} ${y} Q${x - 22 * s} ${y - 30 * s} ${x} ${y - 32 * s} Q${x + 22 * s} ${y - 30 * s} ${x + 20 * s} ${y}Z" fill="#8a929e" stroke="${O}" stroke-width="2.2"/><path d="M${x - 14 * s} ${y - 14 * s} H${x + 14 * s}" stroke="#1a1c22" stroke-width="${4 * s}"/><path d="M${x} ${y - 32 * s} V${y}" stroke="#5a606a" stroke-width="${2 * s}"/>`;
const ring = (x, y, c = '#ffd23a', g = '#e84a6a') => `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${O}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${c}" stroke-width="2.6"/><circle cx="${x}" cy="${y - 7}" r="3" fill="${g}" stroke="${O}" stroke-width="1.2"/>`;
/* Kartenrückseite (Symbolsprache: dunkelviolett, Goldrahmen, Raute) */
const cardBack = (x, y, w, h, rot = 0) => `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${f1(w * .1)}" fill="#3a1e5a" stroke="${O}" stroke-width="2.5"/>`
  + `<rect x="${f1(x + w * .12)}" y="${f1(y + h * .09)}" width="${f1(w * .76)}" height="${f1(h * .82)}" rx="${f1(w * .06)}" fill="#5a2e86" stroke="#e8b84a" stroke-width="1.6"/>`
  + `<path d="M${f1(x + w / 2)} ${f1(y + h * .24)} L${f1(x + w * .72)} ${f1(y + h / 2)} L${f1(x + w / 2)} ${f1(y + h * .76)} L${f1(x + w * .28)} ${f1(y + h / 2)}Z" fill="#e8b84a" stroke="${O}" stroke-width="1.4"/>`
  + `<circle cx="${f1(x + w / 2)}" cy="${f1(y + h / 2)}" r="${f1(w * .07)}" fill="#3a1e5a"/></g>`;
/* Kartenvorderseite klein (Kopie-Motive): Rahmenfarbe = Kartentyp, Bild-Fläche, Textzeilen */
const cardFront = (x, y, w, h, col, rot = 0, extra = '') => `<g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${f1(w * .1)}" fill="${col}" stroke="${O}" stroke-width="2.5"/>`
  + `<rect x="${f1(x + w * .14)}" y="${f1(y + h * .12)}" width="${f1(w * .72)}" height="${f1(h * .4)}" rx="2" fill="#1a1428" stroke="${O}" stroke-width="1.4"/>`
  + `<path d="M${f1(x + w * .3)} ${f1(y + h * .44)} L${f1(x + w * .5)} ${f1(y + h * .2)} L${f1(x + w * .7)} ${f1(y + h * .44)}Z" fill="#ff8a5a" stroke="${O}" stroke-width="1.2"/>`
  + `<path d="M${f1(x + w * .2)} ${f1(y + h * .64)} H${f1(x + w * .8)} M${f1(x + w * .26)} ${f1(y + h * .76)} H${f1(x + w * .74)}" stroke="#fff3d8" stroke-width="${f1(Math.max(1.5, w * .06))}" stroke-linecap="round" opacity=".85"/>${extra}</g>`;
const coin = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffd23a" stroke="#6a4a0a" stroke-width="2.2"/><circle cx="${cx}" cy="${cy}" r="${f1(r * .66)}" fill="none" stroke="#b8862a" stroke-width="1.6"/><text x="${cx}" y="${f1(cy + r * .36)}" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="${f1(r * .95)}" fill="#7a4a0a">G</text>`;
const gemIc = (cx, cy, r, c) => `<path d="M${cx} ${cy - r} L${cx + r} ${f1(cy - r * .2)} L${cx} ${cy + r} L${cx - r} ${f1(cy - r * .2)}Z" fill="${c}" stroke="#14080a" stroke-width="2.2"/><path d="M${cx - r} ${f1(cy - r * .2)} H${cx + r} M${cx} ${cy - r} L${f1(cx - r * .35)} ${f1(cy - r * .2)} L${cx} ${cy + r} L${f1(cx + r * .35)} ${f1(cy - r * .2)}Z" stroke="#fff" stroke-width="1" fill="none" opacity=".4"/>`;
const bolt = (pts, col, w, cls = '') => `<polyline${cls ? ` class="${cls}"` : ''} points="${pts}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const jag = (x0, y0, x1, y1, n, amp, R) => { const p = []; for(let i = 0; i <= n; i++){ const t = i / n, j = i === 0 || i === n ? 0 : (R() - .5) * 2 * amp; p.push(`${f1(x0 + (x1 - x0) * t + (y1 - y0 ? j : 0))},${f1(y0 + (y1 - y0) * t + (y1 - y0 ? 0 : j))}`); } return p.join(' '); };

/* ===================== Replicator-Maschine (lokal 300×560, Boden bei y=560) ===================== */
function repMachine(o = {}){
  const R = rnd(o.seed || 77), dial = o.dial == null ? -55 : o.dial;    // Zeiger: -55° = SAFE, +55° = OVERCLOCK
  let arcs = ''; for(let k = 0; k < 3; k++) arcs += bolt(jag(86, 46, 214, 46, 9, 10, R), k ? '#c8a0ff' : '#f4eaff', k ? 3.2 : 1.6, 'rp-arc');
  const glassL = `<rect x="22" y="112" width="112" height="286" rx="14" fill="url(#rpGlass)" stroke="${O}" stroke-width="3"/>`;
  const glassR = `<rect x="166" y="112" width="112" height="286" rx="14" fill="url(#rpSoot)" stroke="${O}" stroke-width="3"/>`;
  return `<g class="rp-mach">
   <!-- Kupferdrähte zwischen den Kammern (hinter den Kammern) -->
   <path d="M120 150 C150 120 150 210 180 170 M118 360 C160 400 140 300 182 340 M110 240 C170 230 130 300 190 280" stroke="#b8682a" stroke-width="5" fill="none"/>
   <path d="M120 150 C150 120 150 210 180 170 M118 360 C160 400 140 300 182 340 M110 240 C170 230 130 300 190 280" stroke="${O}" stroke-width="7" fill="none" opacity=".35"/>
   <!-- Kammern -->
   ${glassL}${glassR}
   <path d="M196 392 Q200 330 214 300 Q226 280 244 300 Q258 330 252 392Z" fill="#0a0604" opacity=".55"/>
   <path d="M174 396 Q190 380 206 392 Q224 372 244 390 Q260 380 272 396" fill="#120a06" opacity=".8"/>
   <rect x="34" y="124" width="7" height="260" rx="3" fill="#fff" opacity=".18"/>
   <!-- Kartenhalter links (sauber), Halterest rechts (verrußt) -->
   <path d="M58 386 H98 M64 386 V364 M92 386 V364" stroke="#c8ccd4" stroke-width="4" stroke-linecap="round"/><path d="M58 386 H98 M64 386 V364 M92 386 V364" stroke="${O}" stroke-width="1" fill="none" opacity=".5"/>
   <path d="M202 386 H242 M208 386 V368 M236 386 V372" stroke="#3a3430" stroke-width="4" stroke-linecap="round"/>
   <!-- Deckel und Bodenringe (Messing) -->
   <rect x="14" y="94" width="128" height="26" rx="6" fill="#d8a04a" stroke="${O}" stroke-width="3"/><rect x="158" y="94" width="128" height="26" rx="6" fill="#c08a3a" stroke="${O}" stroke-width="3"/>
   <path d="M20 100 H136" stroke="#ffe0a0" stroke-width="2" opacity=".35"/>
   ${[30, 62, 94, 126].map(x => rivet(x, 107, 2.6)).join('')}${[174, 206, 238, 270].map(x => rivet(x, 107, 2.6)).join('')}
   <rect x="14" y="390" width="128" height="18" rx="5" fill="#b8682a" stroke="${O}" stroke-width="3"/><rect x="158" y="390" width="128" height="18" rx="5" fill="#a85a22" stroke="${O}" stroke-width="3"/>
   <!-- Spule zwischen den Kammern -->
   <rect x="140" y="196" width="20" height="140" rx="4" fill="#5a3a1a" stroke="${O}" stroke-width="2.5"/>
   ${Array.from({length:11}, (_, i) => `<ellipse cx="150" cy="${204 + i * 12}" rx="15" ry="5" fill="#c8783a" stroke="${O}" stroke-width="1.8"/>`).join('')}
   <ellipse class="rp-coilglow" cx="150" cy="266" rx="34" ry="80" fill="#9a6aff" opacity="0"/>
   <!-- Anschlussdose oben (hier endet das Deckenkabel) -->
   <rect x="138" y="74" width="24" height="24" rx="3" fill="#5a606a" stroke="${O}" stroke-width="2.5"/><path d="M144 98 V112 M156 98 V112" stroke="#b8682a" stroke-width="3"/>
   <!-- Stäbe und Tesla-Kugeln -->
   <path d="M78 94 V60 M222 94 V60" stroke="#8a929e" stroke-width="7"/><path d="M78 94 V60 M222 94 V60" stroke="${O}" stroke-width="9" opacity=".3"/>
   <circle cx="78" cy="44" r="22" fill="#b8c0cc" stroke="${O}" stroke-width="3"/><circle cx="222" cy="44" r="22" fill="#b8c0cc" stroke="${O}" stroke-width="3"/>
   <circle cx="71" cy="37" r="5" fill="#fff" opacity=".35"/><circle cx="215" cy="37" r="5" fill="#fff" opacity=".35"/>
   <g class="rp-arcs" opacity=".75">${arcs}</g>
   <!-- Rauchfahne aus der rechten Kammer (aus dem Deckel-Ventil) -->
   <rect x="250" y="84" width="12" height="12" rx="2" fill="#5a3a1a" stroke="${O}" stroke-width="2"/>
   <path class="rp-smoke" d="M256 84 C246 64 268 50 256 30 C246 14 262 2 258 -14" stroke="#c8c8c8" stroke-width="7" fill="none" stroke-linecap="round" opacity=".35"/>
   <!-- Sockel -->
   <rect x="0" y="406" width="300" height="154" rx="10" fill="#9a5a26" stroke="${O}" stroke-width="3.5"/>
   <rect x="0" y="406" width="300" height="14" rx="6" fill="#c8843a" stroke="${O}" stroke-width="2.5"/>
   ${[14, 286].flatMap(x => [436, 500, 544].map(y => rivet(x, y, 3))).join('')}
   <rect x="34" y="428" width="232" height="48" rx="4" fill="#efe2bc" stroke="${O}" stroke-width="2.5"/>
   <text x="150" y="447" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="13" fill="#3a2410">INSERT ORIGINAL.</text>
   <text x="150" y="461" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="11" fill="#3a2410">RECEIVE COPY.</text>
   <text x="150" y="472" text-anchor="middle" font-family="Inter,sans-serif" font-style="italic" font-weight="700" font-size="8.5" fill="#a0301a">results may vary</text>
   <rect x="60" y="490" width="56" height="20" rx="4" fill="#3a2414" stroke="${O}" stroke-width="2"/>
   <ellipse cx="88" cy="490" rx="22" ry="9" fill="#a01818" stroke="${O}" stroke-width="2.5"/><ellipse cx="88" cy="486" rx="22" ry="9" fill="#e03a2a" stroke="${O}" stroke-width="2.5"/><ellipse cx="82" cy="484" rx="7" ry="2.5" fill="#fff" opacity=".3"/>
   <circle cx="212" cy="514" r="27" fill="#2a1a10" stroke="${O}" stroke-width="3"/><circle cx="212" cy="514" r="21" fill="#efe2bc" stroke="#6a4a1a" stroke-width="1.5"/>
   <path d="M196 524 A18 18 0 0 1 212 496" stroke="#3fa89a" stroke-width="5" fill="none"/><path d="M212 496 A18 18 0 0 1 228 524" stroke="#e04a2a" stroke-width="5" fill="none"/>
   <text x="180" y="550" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="8" fill="#ffe8b8">SAFE</text>
   <text x="246" y="550" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="8" fill="#ffb08a">OVERCLOCK</text>
   <g transform="translate(212 514)"><g class="rp-needle" style="transform-box:fill-box;transform-origin:50% 81.6%;transform:rotate(${dial}deg)"><path d="M-3 2 L0 -20 L3 2Z" fill="#1a0e04"/><circle cx="0" cy="0" r="4.5" fill="#f0c070" stroke="${O}" stroke-width="1.5"/></g></g>
   <circle class="rp-warn" cx="150" cy="96" r="0" fill="#ff3a2a"/>
  </g>`;
}
const REP_DEFS = `<linearGradient id="rpGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bfeef0" stop-opacity=".5"/><stop offset=".5" stop-color="#8fd8e0" stop-opacity=".22"/><stop offset="1" stop-color="#bfeef0" stop-opacity=".42"/></linearGradient>
  <linearGradient id="rpSoot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2420" stop-opacity=".85"/><stop offset=".55" stop-color="#14100c" stop-opacity=".92"/><stop offset="1" stop-color="#050302" stop-opacity=".97"/></linearGradient>`;

/* ===================== Szenen ===================== */
const CIT_EVBG = {};
/* 7.5 Build your Buddy: Werkstatt im Uhrturm (altes Event-Layout: Text links, Motiv rechts) */
CIT_EVBG.buddy = () => { const R = rnd(501);
  let numerals = ''; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { const a = i / 12 * Math.PI * 2;
    // Rückseite des Zifferblatts: spiegelverkehrt, also Uhrzeigersinn gespiegelt
    const x = 880 - Math.sin(a) * 196, y = 250 - Math.cos(a) * 196;
    numerals += `<text x="0" y="0" transform="translate(${f1(x)} ${f1(y + 12)}) scale(-1 1)" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="34" fill="#5a2e0c" opacity=".55">${t}</text>`; });
  let bricks = ''; for(let y = 20; y < 690; y += 34) for(let x = (y / 34 % 2) * 40 - 40; x < 1280; x += 80) bricks += `<rect x="${x}" y="${y}" width="78" height="32" fill="none" stroke="#120a06" stroke-width="2" opacity=".35"/>`;
  return svgWrap(`<linearGradient id="bwWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a110a"/><stop offset=".7" stop-color="#2e1e12"/><stop offset="1" stop-color="#1a1008"/></linearGradient>
   <radialGradient id="bwFace" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".55" stop-color="#f0b862"/><stop offset="1" stop-color="#b06a24"/></radialGradient>
   <linearGradient id="bwShaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".26"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></linearGradient>
   <radialGradient id="bwPool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffc870" stop-opacity=".35"/><stop offset="1" stop-color="#ffc870" stop-opacity="0"/></radialGradient>
   <radialGradient id="bwEye" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#d8ffe0"/><stop offset=".45" stop-color="#5aff9a"/><stop offset="1" stop-color="#5aff9a" stop-opacity="0"/></radialGradient>`,
  `<rect width="1280" height="720" fill="url(#bwWall)"/>${bricks}
   <!-- Rückseite des großen Zifferblatts: milchiges Glas, amberes Licht -->
   <circle cx="880" cy="250" r="262" fill="#3a220e" stroke="${O}" stroke-width="5"/>
   <circle cx="880" cy="250" r="240" fill="url(#bwFace)" opacity=".92"/>
   ${numerals}
   ${Array.from({length:6}, (_, i) => { const a = i / 6 * Math.PI; return `<path d="M${f1(880 + Math.cos(a) * 240)} ${f1(250 + Math.sin(a) * 240)} L${f1(880 - Math.cos(a) * 240)} ${f1(250 - Math.sin(a) * 240)}" stroke="#5a3414" stroke-width="7" opacity=".55"/>`; }).join('')}
   <circle cx="880" cy="250" r="150" fill="none" stroke="#5a3414" stroke-width="6" opacity=".5"/>
   <path d="M880 250 L960 168 M880 250 L812 352" stroke="#2a1606" stroke-width="12" stroke-linecap="round" opacity=".75"/>
   <circle cx="880" cy="250" r="262" fill="none" stroke="#c8903a" stroke-width="16"/><circle cx="880" cy="250" r="262" fill="none" stroke="${O}" stroke-width="3"/><circle cx="880" cy="250" r="254" fill="none" stroke="${O}" stroke-width="2.5"/>
   <path d="M700 500 L770 330 L990 330 L1080 500Z" fill="url(#bwShaft)"/>
   <!-- Zahnräder an der Decke -->
   ${gearSpin(1120, -10, 92, 16, '#6a4220', 40, false)}${gearSpin(990, 52, 46, 10, '#7a5028', 20, true)}${gearSpin(640, -6, 70, 13, '#5a381a', 30, true)}${gearSpin(1250, 110, 40, 9, '#6a4220', 18, true)}
   <!-- Pendel: hängt an der Achse des Deckenzahnrads, schwingt mit Bewegungsbogen -->
   <path d="M556 452 A466 466 0 0 0 844 452" stroke="#ffcf7a" stroke-width="80" fill="none" opacity=".06"/>
   <path d="M580 462 A466 466 0 0 0 820 462" stroke="#ffcf7a" stroke-width="50" fill="none" opacity=".07"/>
   <g><animateTransform attributeName="transform" type="rotate" values="-13 700 -6;13 700 -6;-13 700 -6" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="3.4s" repeatCount="indefinite"/>
     <rect x="693" y="-6" width="14" height="420" fill="#a8742e" stroke="${O}" stroke-width="3"/>
     <circle cx="700" cy="466" r="58" fill="#d8a04a" stroke="${O}" stroke-width="4"/><circle cx="700" cy="466" r="40" fill="none" stroke="#8a5a1a" stroke-width="4"/><circle cx="700" cy="466" r="12" fill="#8a5a1a" stroke="${O}" stroke-width="2"/>
     <path d="M668 440 Q676 428 690 424" stroke="#fff" stroke-width="3" fill="none" opacity=".25"/></g>
   <circle cx="700" cy="-6" r="16" fill="#3a2410" stroke="${O}" stroke-width="3"/>
   <!-- Werkzeugleiste an der Wand (an zwei Bolzen), Gnom-Werkzeug in Miniatur -->
   <rect x="1150" y="292" width="124" height="12" rx="3" fill="#b8862a" stroke="${O}" stroke-width="2.5"/>${rivet(1158, 298, 3.5)}${rivet(1266, 298, 3.5)}
   <path d="M1174 304 v10 q0 5 5 5 M1210 304 v10 q0 5 5 5 M1246 304 v10 q0 5 5 5" stroke="#5a5e68" stroke-width="3" fill="none"/>
   <path d="M1179 318 V350" stroke="#e8c04a" stroke-width="6" stroke-linecap="round"/><path d="M1179 318 V350" stroke="${O}" stroke-width="1" fill="none"/><path d="M1179 350 V368" stroke="#c8ccd4" stroke-width="3"/><path d="M1179 368 l-2 5 h4z" fill="#c8ccd4" stroke="${O}" stroke-width="1"/>
   <path d="M1205 320 Q1215 314 1225 320" stroke="#5a3218" stroke-width="3" fill="none"/><circle cx="1206" cy="330" r="9" fill="#bfeef0" fill-opacity=".55" stroke="#b8862a" stroke-width="3.5"/><circle cx="1224" cy="330" r="9" fill="#bfeef0" fill-opacity=".55" stroke="#b8862a" stroke-width="3.5"/><path d="M1215 330 h0" stroke="#b8862a" stroke-width="3"/>
   <path d="M1251 320 v6" stroke="#5a5e68" stroke-width="2"/><path d="M1240 342 Q1240 326 1252 326 Q1264 326 1264 342 V354 H1240Z" fill="#3fa89a" stroke="${O}" stroke-width="2.2"/><path d="M1240 336 L1226 326" stroke="#3fa89a" stroke-width="3.5" stroke-linecap="round"/><path d="M1240 336 L1226 326" stroke="${O}" stroke-width="1" fill="none"/>
   <!-- Zettel mit Reißzwecke -->
   <g transform="rotate(4 1206 420)"><rect x="1150" y="378" width="114" height="86" fill="#f2e6c4" stroke="${O}" stroke-width="2.5"/>
     <text x="1207" y="400" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="12.5" fill="#8a1a0a">BUILD YOUR</text>
     <text x="1207" y="416" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="12.5" fill="#8a1a0a">OWN BUDDY!</text>
     <text x="1207" y="436" text-anchor="middle" font-family="Inter,sans-serif" font-style="italic" font-weight="700" font-size="9.5" fill="#3a2410">(Do NOT tell</text>
     <text x="1207" y="449" text-anchor="middle" font-family="Inter,sans-serif" font-style="italic" font-weight="700" font-size="9.5" fill="#3a2410">the King.)</text>
     <path d="M1162 456 l12 -3 l10 4" stroke="#3a2410" stroke-width="1.2" fill="none"/>
     <circle cx="1207" cy="384" r="5.5" fill="#d82a2a" stroke="${O}" stroke-width="1.6"/></g>
   <!-- Werkbank -->
   <ellipse cx="1000" cy="520" rx="300" ry="60" fill="url(#bwPool)"/>
   <rect x="770" y="530" width="16" height="170" fill="#3a2010" stroke="${O}" stroke-width="3"/><rect x="1236" y="530" width="16" height="170" fill="#3a2010" stroke="${O}" stroke-width="3"/>
   <rect x="780" y="620" width="466" height="12" fill="#4a2a14" stroke="${O}" stroke-width="2.5"/>
   <rect x="860" y="584" width="70" height="36" fill="#5a3a1a" stroke="${O}" stroke-width="2.5"/><path d="M860 596 h70" stroke="${O}" stroke-width="2"/>${gear(1100, 606, 14, 8, '#b8862a', {sw:2})}${gear(1126, 610, 10, 7, '#c8783a', {sw:2})}
   <rect x="752" y="512" width="520" height="22" rx="3" fill="#7a4620" stroke="${O}" stroke-width="3.5"/><path d="M760 518 H1264" stroke="#a8682e" stroke-width="2" opacity=".6"/>
   <!-- Schraubstock links -->
   <rect x="784" y="486" width="46" height="26" fill="#5a606a" stroke="${O}" stroke-width="2.5"/><rect x="778" y="476" width="12" height="36" fill="#6a707a" stroke="${O}" stroke-width="2.2"/><path d="M830 498 H858" stroke="#8a929e" stroke-width="4" stroke-linecap="round"/><circle cx="858" cy="498" r="4" fill="#8a929e" stroke="${O}" stroke-width="1.5"/>
   <!-- Buddy-Rohling: Messing, ein grünes Auge, linker Arm fehlt noch -->
   <g transform="translate(1000 512)">
     <rect x="-24" y="-18" width="14" height="18" rx="3" fill="#a8742e" stroke="${O}" stroke-width="2.5"/><rect x="10" y="-18" width="14" height="18" rx="3" fill="#a8742e" stroke="${O}" stroke-width="2.5"/>
     <rect x="-40" y="-88" width="80" height="72" rx="14" fill="#e0a848" stroke="${O}" stroke-width="3.5"/>
     <rect x="-24" y="-74" width="48" height="40" rx="6" fill="#c8903a" stroke="${O}" stroke-width="2.2"/>${rivet(-16, -66, 2.4)}${rivet(16, -66, 2.4)}${rivet(-16, -42, 2.4)}${rivet(16, -42, 2.4)}
     <circle cx="0" cy="-54" r="7" fill="#3a2410" stroke="${O}" stroke-width="1.5"/>
     <path d="M-34 -84 Q-30 -88 -20 -88" stroke="#fff" stroke-width="2.5" fill="none" opacity=".28"/>
     <!-- Arm rechts (Kupfer, Segmente) -->
     <path d="M40 -72 Q62 -66 64 -44 Q66 -30 58 -22" stroke="${O}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M40 -72 Q62 -66 64 -44 Q66 -30 58 -22" stroke="#c8783a" stroke-width="8" fill="none" stroke-linecap="round"/>
     <circle cx="63" cy="-48" r="5" fill="#f0c070" stroke="${O}" stroke-width="1.6"/><path d="M52 -20 l6 -4 l6 6 M58 -22 l2 7" stroke="${O}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
     <!-- linke Schulter: leere Fassung, zwei Drähte stecken in der Fassung -->
     <circle cx="-42" cy="-70" r="9" fill="#2a1a0c" stroke="${O}" stroke-width="2.5"/><path d="M-44 -70 Q-56 -62 -54 -50 M-40 -68 Q-48 -54 -40 -46" stroke="#e04a2a" stroke-width="2.2" fill="none"/><path d="M-40 -68 Q-48 -54 -40 -46" stroke="#3fa89a" stroke-width="2.2" fill="none"/>
     <!-- Kopf -->
     <rect x="-6" y="-100" width="12" height="14" fill="#a8742e" stroke="${O}" stroke-width="2.2"/>
     <path d="M-34 -100 Q-34 -142 0 -142 Q34 -142 34 -100Z" fill="#e8b452" stroke="${O}" stroke-width="3.5"/>
     <path d="M0 -142 V-158" stroke="#8a929e" stroke-width="3"/><circle cx="0" cy="-161" r="4.5" fill="#e04a2a" stroke="${O}" stroke-width="1.6"/>
     <circle cx="2" cy="-118" r="26" fill="url(#bwEye)" opacity=".7"><animate attributeName="opacity" values=".45;.8;.45" dur="2.6s" repeatCount="indefinite"/></circle>
     <circle cx="2" cy="-118" r="11" fill="#1a3a24" stroke="${O}" stroke-width="2.5"/><circle cx="2" cy="-118" r="6.5" fill="#5aff9a"/><circle cx="0" cy="-120" r="1.8" fill="#fff" opacity=".8"/>
     <path d="M-26 -108 h10 M18 -108 h8" stroke="#8a5a1a" stroke-width="2"/>
   </g>
   <!-- Schraubenzieher, Ölkännchen auf der Bank -->
   <g transform="rotate(-8 900 506)"><rect x="870" y="501" width="30" height="10" rx="4" fill="#e04a2a" stroke="${O}" stroke-width="2"/><path d="M900 506 H932" stroke="#c8ccd4" stroke-width="3.5"/><path d="M900 506 H932" stroke="${O}" stroke-width="1" opacity=".4"/></g>
   <path d="M1062 510 Q1060 488 1078 486 Q1096 488 1094 510Z" fill="#3fa89a" stroke="${O}" stroke-width="2.5"/><path d="M1068 494 L1050 476" stroke="#3fa89a" stroke-width="4" stroke-linecap="round"/><path d="M1068 494 L1050 476" stroke="${O}" stroke-width="1.2" fill="none"/>
   <!-- Papiere mit winziger Zahnradkrone als Briefbeschwerer -->
   <path d="M1142 512 l6 -10 h62 l-4 10Z" fill="#e8dcb8" stroke="${O}" stroke-width="2"/><path d="M1146 504 l4 -6 h60 l-2 6" fill="#f2e6c4" stroke="${O}" stroke-width="1.6"/>
   <g transform="translate(1178 496)"><path d="M-16 0 L-18 -16 L-9 -8 L0 -20 L9 -8 L18 -16 L16 0Z" fill="#ffd23a" stroke="${O}" stroke-width="2.2"/>${gear(0, -2, 7, 8, '#c8903a', {sw:1.4})}</g>
   <!-- Boden -->
   <rect y="690" width="1280" height="30" fill="#140c06"/><path d="M0 690 H1280" stroke="#3a2410" stroke-width="3"/>
   ${motes(R, 30, '#ffd88a', 640, 1280, 120, 640)}`); };

/* 7.7 Pawnbroker of Hours */
CIT_EVBG.pawn = () => { const R = rnd(502);
  let bricksL = '', bricksR = ''; for(let y = 0; y < 720; y += 30) { const o = (y / 30 % 2) * 24; for(let x = -24 + o; x < 120; x += 48) bricksL += `<rect x="${x}" y="${y}" width="46" height="28" fill="#6a3a26" stroke="#1e0e08" stroke-width="2"/>`;
    for(let x = 1210 - o; x < 1290; x += 48) bricksR += `<rect x="${x}" y="${y}" width="46" height="28" fill="#6a3a26" stroke="#1e0e08" stroke-width="2"/>`; }
  const shelf = y => `<rect x="118" y="${y}" width="1092" height="12" fill="#5a3218" stroke="${O}" stroke-width="2.5"/>`;
  let items = '';
  // Reihe 1 (y 180): Helme, Ringe
  items += helmet(170, 180, 1) + helmet(222, 180, .9) + ring(268, 172) + ring(290, 172, '#d8dce4', '#5ab8ff') + helmet(420, 180, 1.05) + ring(470, 172, '#ffd23a', '#36d17a') + helmet(760, 180) + ring(810, 172) + helmet(880, 180, .95);
  items += tag(170, 168, 178, 200, .9) + tag(268, 176, 262, 204, .85) + tag(420, 166, 432, 200, .9) + tag(880, 168, 868, 202, .85);
  // Reihe 2 (y 330): linke Stiefel – auffällig viele
  [150, 196, 242, 288, 520, 566, 612, 700, 746, 792, 838].forEach((x, i) => { items += boot(x + 18, 330, .9, ['#6a3a1c', '#5a3014', '#7a4a24'][i % 3]); if(i % 2 === 0) items += tag(x + 6, 300, x + 12, 352, .85); });
  // Reihe 3 (y 480): Schwerter
  items += sword(150, 470, 70, 18) + sword(178, 470, 66, 12) + sword(206, 470, 74, 6) + sword(234, 470, 62, 0) + sword(560, 470, 72, 10) + sword(600, 470, 68, 4) + sword(880, 470, 70, 14);
  items = `<path d="M134 418 H262 M540 418 H630 M856 418 H912" stroke="#3a2a1a" stroke-width="6"/>${[[134, 262], [540, 630], [856, 912]].map(([a, b]) => rivet(a + 4, 418, 3) + rivet(b - 4, 418, 3)).join('')}` + items;
  items += tag(152, 470, 140, 500, .85) + tag(234, 470, 250, 500, .85) + tag(600, 470, 614, 500, .85);
  return svgWrap(`<linearGradient id="pwWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e120a"/><stop offset="1" stop-color="#2e1c10"/></linearGradient>
   <radialGradient id="pwLamp" cx="1120" cy="170" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffc870" stop-opacity=".5"/><stop offset=".45" stop-color="#e88a3a" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
   <radialGradient id="pwLamp2" cx="140" cy="250" r="300" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffc870" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
   <linearGradient id="pwBody" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2e7a70"/><stop offset=".5" stop-color="#4fb0a0"/><stop offset="1" stop-color="#2a6a60"/></linearGradient>`,
  `<rect width="1280" height="720" fill="url(#pwWall)"/>
   ${Array.from({length:14}, (_, i) => `<rect x="${118 + i * 78}" y="40" width="78" height="560" fill="none" stroke="#140a04" stroke-width="2" opacity=".5"/>`).join('')}
   <!-- Regale bis zur Decke -->
   <rect x="118" y="30" width="12" height="580" fill="#4a2a14" stroke="${O}" stroke-width="2.5"/><rect x="660" y="30" width="12" height="580" fill="#4a2a14" stroke="${O}" stroke-width="2.5"/><rect x="930" y="30" width="12" height="580" fill="#4a2a14" stroke="${O}" stroke-width="2.5"/>
   ${shelf(30)}${shelf(180)}${shelf(330)}${shelf(480)}
   <!-- oberstes Fach: Kisten und Vasen -->
   <rect x="150" y="2" width="50" height="28" fill="#5a3a1a" stroke="${O}" stroke-width="2"/><path d="M240 30 q-10 -14 0 -26 h16 q10 12 0 26z" fill="#3fa89a" stroke="${O}" stroke-width="2"/><rect x="700" y="4" width="70" height="26" fill="#4a3a2a" stroke="${O}" stroke-width="2"/>
   ${items}
   <rect width="1280" height="720" fill="url(#pwLamp2)"/>
   <!-- Turmmauern links und rechts, je ein Zifferblatt-Rand -->
   ${bricksL}<rect x="118" y="0" width="6" height="720" fill="${O}"/>
   <circle cx="-30" cy="250" r="128" fill="#f2e6c4" stroke="${O}" stroke-width="4"/><circle cx="-30" cy="250" r="128" fill="none" stroke="#c8903a" stroke-width="12"/><circle cx="-30" cy="250" r="134" fill="none" stroke="${O}" stroke-width="3"/>
   ${[-60, -30, 0, 30, 60].map(a => { const r = a * Math.PI / 180; return `<path d="M${f1(-30 + Math.cos(r) * 100)} ${f1(250 + Math.sin(r) * 100)} L${f1(-30 + Math.cos(r) * 114)} ${f1(250 + Math.sin(r) * 114)}" stroke="#2a1a0a" stroke-width="5"/>`; }).join('')}
   <path d="M-30 250 L72 214" stroke="#2a1a0a" stroke-width="7" stroke-linecap="round"/>
   <!-- Pfandleiher-Zeichen: drei Taschenuhren an einem Ausleger -->
   <path d="M118 70 H232 M124 92 L196 70" stroke="#2a2a30" stroke-width="6" stroke-linecap="round"/><path d="M118 70 H232" stroke="#5a5e68" stroke-width="2.5"/>
   <path d="M150 70 V104 M214 70 V104 M182 70 V146" stroke="#c8963a" stroke-width="2"/>
   ${watch(150, 128, 18, 300, 60)}${watch(214, 128, 18, 30, 180)}${watch(182, 170, 18, 120, 0)}
   <!-- Theke mit eisernem Gitterfenster, dahinter der Automat -->
   ${bricksR}<rect x="1204" y="0" width="6" height="720" fill="${O}"/>
   <circle cx="1330" cy="128" r="120" fill="#f2e6c4" stroke="${O}" stroke-width="4"/><circle cx="1330" cy="128" r="120" fill="none" stroke="#c8903a" stroke-width="12"/><circle cx="1330" cy="128" r="126" fill="none" stroke="${O}" stroke-width="3"/>
   ${[150, 180, 210].map(a => { const r = a * Math.PI / 180; return `<path d="M${f1(1330 + Math.cos(r) * 94)} ${f1(128 + Math.sin(r) * 94)} L${f1(1330 + Math.cos(r) * 108)} ${f1(128 + Math.sin(r) * 108)}" stroke="#2a1a0a" stroke-width="5"/>`; }).join('')}
   <rect width="1280" height="720" fill="url(#pwLamp)"/>
   <!-- Automat (sehr alt, Grünspan) -->
   <g transform="translate(1100 0)">
     <path d="M-58 520 L-50 330 Q-48 300 -20 296 H20 Q48 300 50 330 L58 520Z" fill="url(#pwBody)" stroke="${O}" stroke-width="3.5"/>
     <path d="M-30 330 V500 M30 330 V500" stroke="#1e5a52" stroke-width="3"/>${rivet(-40, 340, 3)}${rivet(40, 340, 3)}${rivet(-42, 420, 3)}${rivet(42, 420, 3)}
     <circle cx="-22" cy="380" r="7" fill="#8ad8c8" opacity=".35"/><circle cx="18" cy="452" r="10" fill="#1e5a52" opacity=".6"/><circle cx="-8" cy="470" r="6" fill="#8ad8c8" opacity=".3"/>
     <rect x="-12" y="270" width="24" height="30" fill="#2e7a70" stroke="${O}" stroke-width="2.5"/><path d="M-12 280 h24 M-12 290 h24" stroke="#1e5a52" stroke-width="2"/>
     <path d="M-40 270 Q-44 200 0 196 Q44 200 40 270Z" fill="#4fb0a0" stroke="${O}" stroke-width="3.5"/>
     <path d="M-30 222 Q-20 206 0 204" stroke="#bff0e0" stroke-width="2.5" fill="none" opacity=".3"/>
     <path d="M-26 250 h52" stroke="#1e5a52" stroke-width="3"/><path d="M-20 258 h40" stroke="#1e5a52" stroke-width="2"/>
     <circle cx="-16" cy="232" r="6" fill="#ffd270"/><circle cx="-16" cy="232" r="6" fill="none" stroke="${O}" stroke-width="2"/>
     <circle cx="16" cy="232" r="7" fill="#1a2a28" stroke="${O}" stroke-width="2.5"/>
     <!-- Arme: lange dünne Finger, Ärmelschoner, Monokel und Tuch -->
     <path d="M-48 340 Q-80 380 -60 410 Q-40 430 -20 410" stroke="${O}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M-48 340 Q-80 380 -60 410 Q-40 430 -20 410" stroke="#3a9a8a" stroke-width="9" fill="none" stroke-linecap="round"/>
     <path d="M-70 372 L-56 404 L-42 410" stroke="#20242c" stroke-width="15" fill="none" stroke-linecap="round" opacity=".95"/>
     <path d="M48 340 Q80 372 60 400 Q44 418 24 404" stroke="${O}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M48 340 Q80 372 60 400 Q44 418 24 404" stroke="#3a9a8a" stroke-width="9" fill="none" stroke-linecap="round"/>
     <path d="M70 366 L58 398 L42 410" stroke="#20242c" stroke-width="15" fill="none" stroke-linecap="round" opacity=".95"/>
     <path d="M-20 410 l14 -14 M-18 412 l18 -10 M-16 416 l20 -4" stroke="#8ad8c8" stroke-width="2.6" stroke-linecap="round"/><path d="M-20 410 l14 -14 M-18 412 l18 -10 M-16 416 l20 -4" stroke="${O}" stroke-width=".8" fill="none"/>
     <circle cx="2" cy="390" r="12" fill="#bfeef0" fill-opacity=".45" stroke="#e8b84a" stroke-width="3.5"/><path d="M2 402 Q4 420 -6 436" stroke="#e8b84a" stroke-width="1.5" fill="none"/>
     <path d="M24 404 Q18 388 6 380 Q20 376 30 384 Q34 396 28 412Z" fill="#f2e6c4" stroke="${O}" stroke-width="2"/>
     <path d="M24 404 l-10 -10 M28 406 l-14 -6" stroke="#8ad8c8" stroke-width="2.6" stroke-linecap="round"/>
   </g>
   <!-- Gitter vor dem Automaten, mit Durchreiche -->
   <rect x="960" y="250" width="244" height="272" fill="none" stroke="#2a2a30" stroke-width="8"/>
   ${[990, 1020, 1050, 1150, 1180].map(x => `<path d="M${x} 250 V522" stroke="#2a2a30" stroke-width="5"/>`).join('')}
   <path d="M1080 250 V330 M1120 250 V330" stroke="#2a2a30" stroke-width="5"/><path d="M1060 440 Q1060 330 1100 330 Q1140 330 1140 440" stroke="#2a2a30" stroke-width="6" fill="none"/><path d="M1060 440 V522 M1140 440 V522" stroke="#2a2a30" stroke-width="5"/>
   <path d="M960 330 H1060 M1140 330 H1204" stroke="#2a2a30" stroke-width="5"/>
   ${[990, 1020, 1050, 1150, 1180].map(x => `<circle cx="${x}" cy="330" r="4" fill="#5a5e68" stroke="${O}" stroke-width="1.2"/>`).join('')}
   <!-- Theke -->
   <rect x="930" y="520" width="290" height="200" fill="#5a3218" stroke="${O}" stroke-width="3.5"/><rect x="920" y="508" width="310" height="18" rx="3" fill="#7a4620" stroke="${O}" stroke-width="3"/>
   <path d="M930 560 H1220" stroke="#c8903a" stroke-width="4"/><path d="M960 580 V700 M1040 580 V700 M1120 580 V700 M1200 580 V700" stroke="#3a1e0c" stroke-width="3"/>
   <!-- Klingel auf der Theke, Pfandmarken-Stapel -->
   <path d="M970 508 Q970 490 984 490 Q998 490 998 508Z" fill="#e0a848" stroke="${O}" stroke-width="2.2"/><circle cx="984" cy="487" r="3" fill="#e0a848" stroke="${O}" stroke-width="1.5"/>
   ${tag(1010, 500, 1010, 500, 1)}
   <!-- Hängelampe -->
   <path d="M1120 0 V120" stroke="#2a2a30" stroke-width="3"/><path d="M1100 120 h40 l-6 34 h-28z" fill="#c8903a" stroke="${O}" stroke-width="2.5"/><ellipse cx="1120" cy="160" rx="16" ry="10" fill="#ffe0a0"/><circle cx="1120" cy="160" r="40" fill="#ffd88a" opacity=".18"/>
   <!-- Boden -->
   <rect x="118" y="610" width="812" height="110" fill="#1a0e06"/>${Array.from({length:6}, (_, i) => `<path d="M118 ${630 + i * 16} H930" stroke="#2e1a0c" stroke-width="2"/>`).join('')}
   ${motes(R, 40, '#ffe0a8', 130, 1200, 60, 600)}`); };

/* 7.8 Steam Tram */
CIT_EVBG.tram = () => { const R = rnd(503);
  let stars = ''; for(let i = 0; i < 50; i++) stars += `<circle cx="${(R() * 1280).toFixed(0)}" cy="${(R() * 220).toFixed(0)}" r="${(R() * 1.3 + .3).toFixed(1)}" fill="#fff" opacity="${(.3 + R() * .5).toFixed(2)}"/>`;
  let city = ''; for(let i = 0; i < 16; i++){ const x = 300 + i * 66 + R() * 20, w = 34 + R() * 30, h = 90 + R() * 150; city += `<rect x="${f1(x)}" y="${f1(470 - h)}" width="${f1(w)}" height="${f1(h)}" fill="#3a2436"/>` + (R() < .5 ? `<path d="M${f1(x - 4)} ${f1(470 - h)} L${f1(x + w / 2)} ${f1(440 - h)} L${f1(x + w + 4)} ${f1(470 - h)}Z" fill="#3a2436"/>` : `<circle cx="${f1(x + w / 2)}" cy="${f1(470 - h - 10)}" r="${f1(w * .35)}" fill="#3a2436"/>`)
    + (R() < .6 ? `<rect x="${f1(x + w * .3)}" y="${f1(480 - h * .6)}" width="5" height="7" fill="#ffb860" opacity=".7"/>` : ''); }
  const win = (x, y) => `<circle cx="${x}" cy="${y}" r="21" fill="#ffd890" stroke="${O}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#c8903a" stroke-width="5"/><circle cx="${x}" cy="${y}" r="24" fill="none" stroke="${O}" stroke-width="2.5"/><path d="M${x - 12} ${y - 6} q6 -8 14 -9" stroke="#fff" stroke-width="2" fill="none" opacity=".3"/>`;
  const wheel = x => `<circle cx="${x}" cy="604" r="17" fill="#2a2228" stroke="${O}" stroke-width="3"/><circle cx="${x}" cy="604" r="5" fill="#c8903a" stroke="${O}" stroke-width="1.5"/>`;
  const car = (x0, x1) => `<path d="M${x0} 592 V452 Q${x0} 426 ${x0 + 26} 424 H${x1 - 26} Q${x1} 426 ${x1} 452 V592Z" fill="#e0a848" stroke="${O}" stroke-width="4"/>
     <rect x="${x0}" y="548" width="${x1 - x0}" height="44" fill="#b8682a" stroke="${O}" stroke-width="3"/><path d="M${x0} 548 H${x1}" stroke="#f0c070" stroke-width="3"/>
     <path d="M${x0 + 10} 418 Q${(x0 + x1) / 2} 400 ${x1 - 10} 418 V428 H${x0 + 10}Z" fill="#8a4a20" stroke="${O}" stroke-width="3"/>
     <path d="M${x0 + 30} 432 H${x1 - 30}" stroke="#fff3d0" stroke-width="2" opacity=".22"/>${Array.from({length:Math.floor((x1 - x0) / 40)}, (_, i) => rivet(x0 + 20 + i * 40, 570, 2.5)).join('')}`;
  return svgWrap(`<linearGradient id="trSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171430"/><stop offset=".45" stop-color="#4a2a4a"/><stop offset=".75" stop-color="#b85a3a"/><stop offset="1" stop-color="#e8904a"/></linearGradient>
   <radialGradient id="trLamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9affb8" stop-opacity=".7"/><stop offset="1" stop-color="#9affb8" stop-opacity="0"/></radialGradient>
   <radialGradient id="trWarm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd890" stop-opacity=".55"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient>
   <linearGradient id="trTun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0e0606"/></linearGradient>`,
  `<rect width="1280" height="720" fill="url(#trSky)"/>${stars}
   <circle cx="760" cy="430" r="90" fill="#ffb86a" opacity=".35"/>
   ${city}
   <!-- Fels unter dem Uhrturm, Tunnelportal links -->
   <rect x="74" y="20" width="160" height="300" fill="#4a2a2a" stroke="${O}" stroke-width="4"/><path d="M60 24 L154 -30 L248 24Z" fill="#6a3a2a" stroke="${O}" stroke-width="4"/>
   ${Array.from({length:8}, (_, i) => `<path d="M74 ${60 + i * 34} H234" stroke="#2a1616" stroke-width="2"/>`).join('')}
   <circle cx="154" cy="140" r="56" fill="#ffd88a" stroke="${O}" stroke-width="4"/><circle cx="154" cy="140" r="56" fill="none" stroke="#c8903a" stroke-width="8"/><circle cx="154" cy="140" r="61" fill="none" stroke="${O}" stroke-width="2.5"/>
   <circle cx="154" cy="140" r="80" fill="#ffd88a" opacity=".14"/>
   ${Array.from({length:12}, (_, i) => { const a = i / 12 * Math.PI * 2; return `<path d="M${f1(154 + Math.cos(a) * 42)} ${f1(140 + Math.sin(a) * 42)} L${f1(154 + Math.cos(a) * 49)} ${f1(140 + Math.sin(a) * 49)}" stroke="#2a1a0a" stroke-width="3"/>`; }).join('')}
   <path d="M154 140 L154 104 M154 140 L178 152" stroke="#2a1a0a" stroke-width="5" stroke-linecap="round"/>
   <path d="M0 330 L60 300 L250 310 L330 360 L350 720 H0Z" fill="#2e1e24" stroke="${O}" stroke-width="4"/>
   <path d="M30 380 l40 20 M200 360 l50 30 M60 520 l30 -12 M260 470 l30 20" stroke="#1a1014" stroke-width="3"/>
   <path d="M60 604 V500 Q60 412 152 412 Q244 412 244 500 V604Z" fill="url(#trTun)" stroke="${O}" stroke-width="4"/>
   <path d="M60 604 V500 Q60 412 152 412 Q244 412 244 500 V604" fill="none" stroke="#8a4a2a" stroke-width="14"/><path d="M60 604 V500 Q60 412 152 412 Q244 412 244 500 V604" fill="none" stroke="${O}" stroke-width="2" transform="translate(0 0)"/>
   ${Array.from({length:9}, (_, i) => { const a = Math.PI + i / 8 * Math.PI; return `<path d="M${f1(152 + Math.cos(a) * 85)} ${f1(500 + Math.sin(a) * 85)} L${f1(152 + Math.cos(a) * 99)} ${f1(500 + Math.sin(a) * 99)}" stroke="${O}" stroke-width="2"/>`; }).join('')}
   <!-- Oberleitung mit Masten -->
   <path d="M-10 254 Q320 268 640 254 Q960 268 1290 254" stroke="#1a1418" stroke-width="3" fill="none"/>
   <path d="M412 604 V236 H468" stroke="${O}" stroke-width="12" fill="none"/><path d="M412 604 V236 H468" stroke="#3a3238" stroke-width="7" fill="none"/><path d="M468 236 V256" stroke="${O}" stroke-width="3"/>
   <!-- Viadukt aus Gusseisen -->
   <rect x="0" y="612" width="1280" height="20" fill="#2a2228" stroke="${O}" stroke-width="3"/><path d="M0 610 H1280" stroke="#8a929e" stroke-width="3"/>
   ${Array.from({length:9}, (_, i) => `<path d="M${350 + i * 120} 632 Q${410 + i * 120} 680 ${470 + i * 120} 632" stroke="#2a2228" stroke-width="7" fill="none"/><path d="M${350 + i * 120} 632 L${470 + i * 120} 720 M${470 + i * 120} 632 L${350 + i * 120} 720" stroke="#2a2228" stroke-width="4"/>`).join('')}
   <rect y="660" width="1280" height="60" fill="#120c12" opacity=".7"/>
   <!-- Tram: zwei Messingwagen, fährt nach links Richtung Tunnel -->
   ${car(320, 770)}${car(792, 1252)}
   <rect x="770" y="560" width="22" height="10" fill="#2a2228" stroke="${O}" stroke-width="2"/>
   ${[420, 490, 560, 630, 700].map(x => win(x, 486)).join('')}${[860, 930, 1150, 1210].map(x => win(x, 486)).join('')}
   <!-- Führerstand vorne: leerer Sitz -->
   <path d="M330 454 H376 V528 H330Z" fill="#ffd890" stroke="${O}" stroke-width="3"/><path d="M344 526 V490 Q344 480 354 480 H362 V526" fill="#7a2a2a" stroke="${O}" stroke-width="2.2"/><path d="M336 506 h40" stroke="#5a3a1a" stroke-width="4"/>
   <circle cx="322" cy="500" r="11" fill="#fff2c0" stroke="${O}" stroke-width="3"/><path d="M312 500 L240 478 L240 522Z" fill="#fff2c0" opacity=".16"/>
   <!-- Kuhfänger -->
   <path d="M322 560 L282 604 H322Z" fill="#8a929e" stroke="${O}" stroke-width="3"/><path d="M296 590 L322 590 M308 576 L322 576 M290 600 l32 -36" stroke="${O}" stroke-width="2"/>
   ${[360, 450, 640, 730, 830, 920, 1130, 1220].map(wheel).join('')}
   <!-- Glocke und Schornstein auf dem vorderen Wagen -->
   <path d="M372 404 Q372 386 386 386 Q400 386 400 404Z" fill="#f0c070" stroke="${O}" stroke-width="2.5"/><path d="M386 386 V378" stroke="${O}" stroke-width="3"/><rect x="380" y="404" width="12" height="16" fill="#5a3a1a" stroke="${O}" stroke-width="2"/>
   <path d="M600 420 V372 H624 V420" fill="#3a2a2a" stroke="${O}" stroke-width="3"/><rect x="594" y="364" width="36" height="12" fill="#b8682a" stroke="${O}" stroke-width="2.5"/>
   <!-- Stromabnehmer bis an die Oberleitung, Funken -->
   <path d="M520 416 L548 336 L520 262 M560 416 L532 336 L560 262 M512 262 H568" stroke="#2a2228" stroke-width="4" fill="none" stroke-linejoin="round"/>
   <g class="tr-spark"><path d="M540 258 l-14 -12 M540 258 l16 -14 M540 258 l-18 4 M540 258 l20 6 M540 258 l2 -20" stroke="#fff6b0" stroke-width="2.5" stroke-linecap="round"/><circle cx="540" cy="258" r="6" fill="#fff" /><circle cx="540" cy="258" r="18" fill="#b8e0ff" opacity=".3"/>
     <animate attributeName="opacity" values="1;.1;.8;0;1;.2;1" dur="1.3s" repeatCount="indefinite"/></g>
   <!-- Dampf -->
   <g><g opacity="0.42"><circle cx="614" cy="344" r="14" fill="#f4f2ec"/><circle cx="602.8" cy="346.8" r="10" fill="#f4f2ec"/><circle cx="625.2" cy="347.5" r="10" fill="#f4f2ec"/><circle cx="609.8" cy="337.0" r="10" fill="#f4f2ec"/><circle cx="619.6" cy="337.7" r="9" fill="#f4f2ec"/><circle cx="633.6" cy="349.6" r="7" fill="#f4f2ec"/><circle cx="594.4" cy="350.3" r="7" fill="#f4f2ec"/></g><g opacity="0.32"><circle cx="646" cy="316" r="20" fill="#f4f2ec"/><circle cx="630.0" cy="320.0" r="15" fill="#f4f2ec"/><circle cx="662.0" cy="321.0" r="14" fill="#f4f2ec"/><circle cx="640.0" cy="306.0" r="14" fill="#f4f2ec"/><circle cx="654.0" cy="307.0" r="13" fill="#f4f2ec"/><circle cx="674.0" cy="324.0" r="10" fill="#f4f2ec"/><circle cx="618.0" cy="325.0" r="10" fill="#f4f2ec"/></g><g opacity="0.22"><circle cx="700" cy="298" r="26" fill="#f4f2ec"/><circle cx="679.2" cy="303.2" r="20" fill="#f4f2ec"/><circle cx="720.8" cy="304.5" r="18" fill="#f4f2ec"/><circle cx="692.2" cy="285.0" r="18" fill="#f4f2ec"/><circle cx="710.4" cy="286.3" r="17" fill="#f4f2ec"/><circle cx="736.4" cy="308.4" r="13" fill="#f4f2ec"/><circle cx="663.6" cy="309.7" r="13" fill="#f4f2ec"/></g><g opacity="0.13"><circle cx="776" cy="290" r="30" fill="#f4f2ec"/><circle cx="752.0" cy="296.0" r="22" fill="#f4f2ec"/><circle cx="800.0" cy="297.5" r="21" fill="#f4f2ec"/><circle cx="767.0" cy="275.0" r="21" fill="#f4f2ec"/><circle cx="788.0" cy="276.5" r="20" fill="#f4f2ec"/><circle cx="818.0" cy="302.0" r="15" fill="#f4f2ec"/><circle cx="734.0" cy="303.5" r="15" fill="#f4f2ec"/></g>
     <animateTransform attributeName="transform" type="translate" values="0 0;10 -6;0 0" dur="5s" repeatCount="indefinite"/></g>
   <g opacity="0.32"><circle cx="296" cy="590" r="26" fill="#f4f2ec"/><circle cx="275.2" cy="595.2" r="20" fill="#f4f2ec"/><circle cx="316.8" cy="596.5" r="18" fill="#f4f2ec"/><circle cx="288.2" cy="577.0" r="18" fill="#f4f2ec"/><circle cx="306.4" cy="578.3" r="17" fill="#f4f2ec"/><circle cx="332.4" cy="600.4" r="13" fill="#f4f2ec"/><circle cx="259.6" cy="601.7" r="13" fill="#f4f2ec"/></g><g opacity="0.2"><circle cx="250" cy="572" r="22" fill="#f4f2ec"/><circle cx="232.4" cy="576.4" r="16" fill="#f4f2ec"/><circle cx="267.6" cy="577.5" r="15" fill="#f4f2ec"/><circle cx="243.4" cy="561.0" r="15" fill="#f4f2ec"/><circle cx="258.8" cy="562.1" r="14" fill="#f4f2ec"/><circle cx="280.8" cy="580.8" r="11" fill="#f4f2ec"/><circle cx="219.2" cy="581.9" r="11" fill="#f4f2ec"/></g><g opacity="0.22"><circle cx="1010" cy="598" r="18" fill="#f4f2ec"/><circle cx="995.6" cy="601.6" r="14" fill="#f4f2ec"/><circle cx="1024.4" cy="602.5" r="13" fill="#f4f2ec"/><circle cx="1004.6" cy="589.0" r="13" fill="#f4f2ec"/><circle cx="1017.2" cy="589.9" r="12" fill="#f4f2ec"/><circle cx="1035.2" cy="605.2" r="9" fill="#f4f2ec"/><circle cx="984.8" cy="606.1" r="9" fill="#f4f2ec"/></g>
   <!-- offene Tür am hinteren Wagen -->
   <rect x="990" y="448" width="66" height="144" fill="#2a1408" stroke="${O}" stroke-width="3"/><rect x="996" y="454" width="54" height="138" fill="url(#trWarm)"/>
   <path d="M1004 592 V500 Q1004 490 1014 490 H1032 V592" fill="#7a2a2a" stroke="${O}" stroke-width="2" opacity=".85"/>
   <rect x="1056" y="448" width="30" height="144" fill="#c8903a" stroke="${O}" stroke-width="3"/><circle cx="1071" cy="486" r="10" fill="#ffd890" stroke="${O}" stroke-width="2.5"/>
   <path d="M984 600 h78 v8 h-78z" fill="#8a929e" stroke="${O}" stroke-width="2"/>
   <!-- The Conductor auf dem Dach: Signallaterne statt Kopf, Schaffnermütze -->
   <g transform="translate(1170 0)">
     <circle cx="0" cy="306" r="44" fill="url(#trLamp)"/>
     <path d="M-12 404 L-22 420 M12 404 L22 420" stroke="#14182a" stroke-width="10" stroke-linecap="round"/>
     <path d="M-20 340 L-22 406 H22 L20 340Z" fill="#1e2a4a" stroke="${O}" stroke-width="3"/>
     <path d="M18 372 Q40 384 52 400 L30 404 Q24 390 18 386Z" fill="#1e2a4a" stroke="${O}" stroke-width="2.5"><animateTransform attributeName="transform" type="rotate" values="0 18 372;6 18 372;0 18 372" dur=".7s" repeatCount="indefinite"/></path>
     <path d="M-6 344 V400 M6 344 V400" stroke="#f0c070" stroke-width="0"/>${[352, 368, 384].map(y => rivet(-7, y, 2.2) + rivet(7, y, 2.2)).join('')}
     <path d="M-20 344 Q-40 360 -44 384" stroke="${O}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-20 344 Q-40 360 -44 384" stroke="#1e2a4a" stroke-width="6" fill="none" stroke-linecap="round"/>
     <path d="M-44 384 L-50 352" stroke="#5a5e68" stroke-width="4"/><circle cx="-50" cy="348" r="6" fill="#d82a2a" stroke="${O}" stroke-width="2"/>
     <path d="M20 344 Q36 356 38 376" stroke="${O}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M20 344 Q36 356 38 376" stroke="#1e2a4a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M34 376 l10 6 l-4 6 l-10 -4z" fill="#8a929e" stroke="${O}" stroke-width="1.8"/>
     <rect x="-16" y="294" width="32" height="44" rx="4" fill="#9affb8" fill-opacity=".55" stroke="${O}" stroke-width="3"/><path d="M-16 294 h32 M-16 338 h32" stroke="#c8903a" stroke-width="5"/><path d="M-16 294 h32 M-16 338 h32" stroke="${O}" stroke-width="1.2"/>
     <circle cx="0" cy="316" r="9" fill="#d8ffe4" stroke="#2a6a3a" stroke-width="2"/>
     <path d="M-20 294 Q-20 276 0 276 Q20 276 20 294Z" fill="#1e2a4a" stroke="${O}" stroke-width="3"/><path d="M-24 294 H26 L22 298 H-20Z" fill="#141a2e" stroke="${O}" stroke-width="2"/><circle cx="0" cy="285" r="4" fill="#f0c070" stroke="${O}" stroke-width="1.2"/>
   </g>
   <!-- Bahnsteig rechts vorne mit Laterne -->
   <rect x="1100" y="636" width="200" height="84" fill="#3a2a30" stroke="${O}" stroke-width="3"/><path d="M1100 646 H1280" stroke="#c8903a" stroke-width="3"/>
   <path d="M1246 636 V520" stroke="#2a2228" stroke-width="7"/><path d="M1232 520 h28 l-4 -30 h-20z" fill="#3a2a2a" stroke="${O}" stroke-width="2.5"/><rect x="1238" y="494" width="16" height="22" fill="#ffd890"/><circle cx="1246" cy="506" r="34" fill="#ffd890" opacity=".18"/>`); };

/* 7.10 Replicator: leeres Labor, Maschine rechts */
CIT_EVBG.replicator = () => { const R = rnd(504);
  let tiles = ''; for(let y = 0; y < 520; y += 40) for(let x = 0; x < 1280; x += 40) tiles += `<rect x="${x + 1}" y="${y + 1}" width="38" height="38" fill="${R() < .12 ? '#4a6660' : '#41605a'}"/>`;
  let floor = ''; for(let y = 610; y < 720; y += 28) for(let x = ((y - 610) / 28 % 2) * 28; x < 1280; x += 56) floor += `<rect x="${x}" y="${y}" width="28" height="28" fill="#1a2422"/>`;
  return svgWrap(`${REP_DEFS}<radialGradient id="rpPool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e8fff4" stop-opacity=".3"/><stop offset="1" stop-color="#e8fff4" stop-opacity="0"/></radialGradient>
   <radialGradient id="rpViolet" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b890ff" stop-opacity=".35"/><stop offset="1" stop-color="#b890ff" stop-opacity="0"/></radialGradient>`,
  `<rect width="1280" height="720" fill="#253a36"/>${tiles}
   <rect y="500" width="1280" height="110" fill="#1e4a42" stroke="${O}" stroke-width="3"/><path d="M0 506 H1280" stroke="#3fa89a" stroke-width="3" opacity=".6"/>
   <rect y="610" width="1280" height="110" fill="#2a3634"/>${floor}<path d="M0 610 H1280" stroke="${O}" stroke-width="3"/>
   <!-- Deckenlampe, Lichtkegel -->
   <path d="M640 0 V70" stroke="#2a2a30" stroke-width="3"/><path d="M610 70 h60 l14 26 h-88z" fill="#3fa89a" stroke="${O}" stroke-width="2.5"/><ellipse cx="640" cy="98" rx="30" ry="6" fill="#f4fff8"/>
   <path d="M600 98 L380 610 H900 L680 98Z" fill="#e8fff4" opacity=".05"/><ellipse cx="640" cy="640" rx="280" ry="40" fill="url(#rpPool)"/>
   <!-- Wanduhr (Citadel) -->
   ${watch(400, 180, 34, 300, 120)}
   <!-- Schaltkasten mit Hebel links; Kabel vom Kasten über die Decke bis zur Maschine -->
   <rect x="90" y="280" width="120" height="150" rx="6" fill="#5a606a" stroke="${O}" stroke-width="3.5"/><rect x="104" y="294" width="92" height="122" rx="3" fill="#3a3e46" stroke="${O}" stroke-width="2"/>
   <rect x="138" y="320" width="24" height="70" rx="5" fill="#1a1c22" stroke="${O}" stroke-width="2"/><path d="M150 355 L150 388" stroke="#c8ccd4" stroke-width="6" stroke-linecap="round"/><circle cx="150" cy="392" r="8" fill="#d82a2a" stroke="${O}" stroke-width="2"/>
   <text x="150" y="314" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="10" fill="#7dff9a">ON</text><text x="150" y="410" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="10" fill="#ff8a7a">OFF</text>
   ${rivet(100, 290)}${rivet(200, 290)}${rivet(100, 420)}${rivet(200, 420)}
   <path d="M150 280 V20 Q150 6 166 6 H1117 Q1133 6 1133 22 V222" stroke="#1a1418" stroke-width="10" fill="none"/>
   <path d="M150 280 V20 Q150 6 166 6 H1117 Q1133 6 1133 22 V222" stroke="#3a3238" stroke-width="5" fill="none"/>
   ${[300, 520, 760, 980].map(x => `<rect x="${x}" y="0" width="14" height="14" fill="#5a606a" stroke="${O}" stroke-width="2"/>`).join('')}
   <path d="M330 14 Q620 120 980 150 Q1000 154 1000 180 V244 H1012" stroke="${O}" stroke-width="9" fill="none" opacity=".5"/><path d="M330 14 Q620 120 980 150 Q1000 154 1000 180 V244 H1012" stroke="#b8682a" stroke-width="6" fill="none"/>
   <rect x="320" y="0" width="22" height="22" fill="#5a606a" stroke="${O}" stroke-width="2"/>
   <!-- Maschine (Kleiderschrank-groß) -->
   <ellipse cx="1137" cy="440" rx="190" ry="210" fill="url(#rpViolet)"/>
   <g transform="translate(998 148) scale(.9)">${repMachine()}</g>
   <ellipse cx="1133" cy="654" rx="150" ry="10" fill="#000" opacity=".35"/>
   ${motes(R, 18, '#d8c8ff', 980, 1280, 40, 500)}`); };

/* ===================== Options-Bilder 64×64 ===================== */
const s64 = inner => `<svg viewBox="0 0 64 64" width="64" height="64">${inner}</svg>`;
const CIT_EVI = {
  /* Build your Buddy */
  bdBuild:s64(`<rect x="4" y="50" width="56" height="8" rx="2" fill="#7a4620" stroke="${O}" stroke-width="2.5"/>
    <rect x="16" y="28" width="28" height="22" rx="5" fill="#e0a848" stroke="${O}" stroke-width="2.5"/>${rivet(22, 34, 1.8)}${rivet(38, 34, 1.8)}
    <path d="M20 28 Q20 12 30 12 Q40 12 40 28Z" fill="#e8b452" stroke="${O}" stroke-width="2.5"/><circle cx="31" cy="20" r="9" fill="#5aff9a" opacity=".3"/><circle cx="31" cy="20" r="4.5" fill="#1a3a24" stroke="${O}" stroke-width="1.5"/><circle cx="31" cy="20" r="2.6" fill="#5aff9a"/>
    <path d="M44 32 Q52 34 50 44" stroke="${O}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M44 32 Q52 34 50 44" stroke="#c8783a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="15" cy="32" r="3" fill="#2a1a0c" stroke="${O}" stroke-width="1.5"/>
    <g transform="rotate(-20 12 46)"><rect x="2" y="43" width="12" height="6" rx="2" fill="#e04a2a" stroke="${O}" stroke-width="1.5"/><path d="M14 46 H24" stroke="#c8ccd4" stroke-width="2.5"/></g>`),
  bdWheel:s64(`${['#a9a6b0', '#36d17a', '#3f8cff', '#b06bff', '#ff8a1e'].map((c, i) => { const a0 = (i / 5 - .25) * Math.PI * 2, a1 = ((i + 1) / 5 - .25) * Math.PI * 2;
      return `<path d="M32 36 L${f1(32 + Math.cos(a0) * 22)} ${f1(36 + Math.sin(a0) * 22)} A22 22 0 0 1 ${f1(32 + Math.cos(a1) * 22)} ${f1(36 + Math.sin(a1) * 22)}Z" fill="${c}" stroke="${O}" stroke-width="1.6"/>`; }).join('')}
    <circle cx="32" cy="36" r="24" fill="none" stroke="#c8903a" stroke-width="4"/><circle cx="32" cy="36" r="26" fill="none" stroke="${O}" stroke-width="2"/><circle cx="32" cy="36" r="22" fill="none" stroke="${O}" stroke-width="1.5"/>
    ${[0, 72, 144, 216, 288].map(a => rivet(f1(32 + Math.cos((a - 90) * Math.PI / 180) * 24), f1(36 + Math.sin((a - 90) * Math.PI / 180) * 24), 1.6)).join('')}
    <circle cx="32" cy="36" r="5" fill="#f0c070" stroke="${O}" stroke-width="1.8"/>
    <path d="M32 16 L27 6 H37Z" fill="#f0c070" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>${gear(32, 6, 6, 8, '#f0c070', {sw:1.6})}`),
  bdMod:s64(`<rect x="6" y="6" width="52" height="52" rx="7" fill="#3a2414" stroke="${O}" stroke-width="3"/><rect x="10" y="10" width="44" height="44" rx="5" fill="#241a2e" stroke="#c8903a" stroke-width="3"/>
    ${[[10, 10], [54, 10], [10, 54], [54, 54], [32, 8], [32, 56], [8, 32], [56, 32]].map(([x, y]) => rivet(x, y, 2.4)).join('')}
    <path d="M22 44 L38 28" stroke="#c8ccd4" stroke-width="5" stroke-linecap="round"/><path d="M22 44 L38 28" stroke="${O}" stroke-width="1" fill="none"/><path d="M36 22 a7 7 0 1 0 8 8 l-4 -1 l-3 -3z" fill="#c8ccd4" stroke="${O}" stroke-width="1.6"/>
    <path d="M24 22 v8 M20 26 h8" stroke="#7dff9a" stroke-width="3" stroke-linecap="round"/><path d="M40 42 v8 M36 46 h8" stroke="#7dff9a" stroke-width="3" stroke-linecap="round"/>`),
  bdGem:s64(`<rect x="10" y="10" width="44" height="46" rx="9" fill="#e0a848" stroke="${O}" stroke-width="3"/>${rivet(16, 16, 2)}${rivet(48, 16, 2)}${rivet(16, 50, 2)}${rivet(48, 50, 2)}
    <rect x="18" y="20" width="28" height="26" rx="4" fill="#3a2410" stroke="${O}" stroke-width="2.5"/>
    <path d="M18 20 L6 14 V40 L18 46Z" fill="#c8903a" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="9" cy="28" r="1.8" fill="${O}"/>
    <path d="M32 25 L40 32 L32 41 L24 32Z" fill="#1a1008" stroke="#c8903a" stroke-width="2.5"/><path d="M28 29 l2 -2" stroke="#fff" stroke-width="1.5" opacity=".6"/><path d="M42 22 l1.2 3 l3 1.2 l-3 1.2 l-1.2 3 l-1.2 -3 l-3 -1.2 l3 -1.2z" fill="#fff6c0" opacity=".85"/>`),
  /* Pawnbroker */
  pwCard:s64(`${cardBack(10, 14, 30, 44, -8)}<path d="M24 14 Q36 18 44 30" stroke="#d8c8a0" stroke-width="1.5" fill="none"/>
    <path d="M38 30 L43 25 H56 V50 H38Z" fill="#e8d6a8" stroke="${O}" stroke-width="2"/><circle cx="42" cy="29" r="1.5" fill="${O}"/>
    <circle cx="47" cy="40" r="7" fill="#fff8e6" stroke="#6a4a1a" stroke-width="1.5"/><text x="47" y="44" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="10" fill="#2a1a0a">4</text>
    <path d="M47 4 L53 11 H49.5 V17 H44.5 V11 H41Z" fill="#7dff9a" stroke="#0e3a14" stroke-width="1.6" stroke-linejoin="round" opacity=".9"/>`),
  pwGem:s64(`<path d="M6 46 Q8 34 20 34 H44 Q56 34 58 46 Q56 56 44 56 H20 Q8 56 6 46Z" fill="#a01828" stroke="${O}" stroke-width="2.5"/><path d="M12 44 Q14 38 22 38" stroke="#e85a6a" stroke-width="2" fill="none" opacity=".6"/>
    <circle cx="6" cy="46" r="3" fill="#f0c070" stroke="${O}" stroke-width="1.2"/><circle cx="58" cy="46" r="3" fill="#f0c070" stroke="${O}" stroke-width="1.2"/>
    <circle cx="28" cy="28" r="17" fill="#b06bff" opacity=".22"/>${gemIc(28, 28, 13, '#3f8cff')}
    ${tag(41, 40, 50, 22, 1)}`),
  pwLeave:s64(`<rect x="2" y="1" width="8" height="12" rx="2" fill="#5a5e68" stroke="${O}" stroke-width="1.6"/><path d="M8 6 H24 M14 6 V12" stroke="#2a2a30" stroke-width="4" stroke-linecap="round"/><path d="M14 12 Q22 12 22 18" stroke="#5a5e68" stroke-width="2" fill="none"/>
    <g transform="rotate(14 22 18)"><path d="M10 40 Q10 22 22 20 Q34 22 34 40 L37 44 H7Z" fill="#e0a848" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="22" cy="47" r="3.5" fill="#b8862a" stroke="${O}" stroke-width="1.5"/><path d="M15 26 Q17 23 20 22" stroke="#fff" stroke-width="1.6" fill="none" opacity=".35"/></g>
    <path d="M40 26 Q46 32 42 40 M46 22 Q54 32 48 44" stroke="#ffe6a8" stroke-width="2.2" fill="none" stroke-linecap="round"/>`),
  /* Steam Tram */
  trRide:s64(`<path d="M8 50 V20 Q8 12 16 12 H40 Q48 12 48 20 V50" fill="#7a2a2a" stroke="${O}" stroke-width="2.5"/><path d="M14 18 V46 M28 16 V46 M42 18 V46" stroke="#5a1a1a" stroke-width="2"/><rect x="4" y="46" width="48" height="8" rx="2" fill="#a8742e" stroke="${O}" stroke-width="2.2"/>
    <g transform="rotate(-10 30 30)"><rect x="16" y="22" width="30" height="18" rx="2" fill="#f2e6c4" stroke="${O}" stroke-width="2"/><path d="M22 28 h12 M22 33 h8" stroke="#8a5a1a" stroke-width="1.6"/><circle cx="40" cy="28" r="2.4" fill="${O}"/><circle cx="40" cy="34" r="2.4" fill="${O}"/></g>
    <path d="M30 22 Q24 14 28 10 Q31 8 32 12 Q33 8 36 10 Q40 14 30 22Z" fill="#5adc6a" stroke="#0e3a14" stroke-width="1.6"/>
    <circle cx="40" cy="60" r="3" fill="#c8a870" stroke="${O}" stroke-width="1.2"/><circle cx="60" cy="60" r="3" fill="#c8a870" stroke="${O}" stroke-width="1.2"/><path d="M38 58 Q50 44 60 56" stroke="#ffe6a8" stroke-width="2.4" fill="none" stroke-dasharray="3 2"/><path d="M57 51 L61 57 L54 57Z" fill="#ffe6a8"/>
    <circle cx="50" cy="60" r="3.2" fill="#e04a2a" stroke="${O}" stroke-width="1.2"/>`),
  trTunnel:s64(`<rect width="64" height="64" rx="6" fill="#e86a2a"/><rect width="64" height="64" rx="6" fill="url(#none)" style="fill:#c0482a" opacity=".5"/>
    <path d="M0 64 V30 Q0 4 32 4 Q64 4 64 30 V64Z" fill="#5a2a1a" stroke="${O}" stroke-width="2"/><path d="M12 64 V34 Q12 14 32 14 Q52 14 52 34 V64Z" fill="#0a0404" stroke="${O}" stroke-width="2"/>
    ${[-60, -30, 0, 30, 60].map(a => { const r = (a - 90) * Math.PI / 180; return `<path d="M${f1(32 + Math.cos(r) * 20)} ${f1(34 + Math.sin(r) * 20)} L${f1(32 + Math.cos(r) * 29)} ${f1(34 + Math.sin(r) * 29)}" stroke="${O}" stroke-width="1.6"/>`; }).join('')}
    <path d="M24 64 L31 36 M40 64 L33 36" stroke="#8a929e" stroke-width="2"/><path d="M2 60 H62" stroke="#3a2228" stroke-width="5"/>
    <path d="M6 58 Q8 50 14 50 Q18 50 18 54 L22 58Z" fill="#14182a" stroke="#ffb070" stroke-width="1.2"/><circle cx="13" cy="47" r="4" fill="#14182a" stroke="#ffb070" stroke-width="1.2"/>
    <path d="M40 58 Q44 48 50 50 Q54 50 56 58Z" fill="#14182a" stroke="#ffb070" stroke-width="1.2"/><circle cx="50" cy="45" r="4" fill="#14182a" stroke="#ffb070" stroke-width="1.2"/>
    <path d="M28 8 l-4 -5 M36 8 l4 -6 M32 6 v-5" stroke="#fff6b0" stroke-width="1.8" stroke-linecap="round"/><circle cx="32" cy="8" r="2.4" fill="#fff6b0"/>`),
  trLetGo:s64(`<g opacity=".9"><path d="M30 46 V30 Q30 24 36 24 H60 V46Z" fill="#c8903a" stroke="${O}" stroke-width="2"/><circle cx="40" cy="34" r="4" fill="#ffd890" stroke="${O}" stroke-width="1.4"/><circle cx="52" cy="34" r="4" fill="#ffd890" stroke="${O}" stroke-width="1.4"/></g>
    <circle cx="44" cy="40" r="12" fill="#f4f4f0" opacity=".7"/><circle cx="54" cy="28" r="10" fill="#f4f4f0" opacity=".55"/><circle cx="34" cy="46" r="9" fill="#f4f4f0" opacity=".75"/><circle cx="60" cy="42" r="8" fill="#f4f4f0" opacity=".6"/>
    <path d="M16 60 V28" stroke="#5a5e68" stroke-width="4"/><path d="M16 60 V28" stroke="${O}" stroke-width="1" fill="none"/>
    <path d="M7 10 H25 L30 15 V27 L25 32 H7 L2 27 V15Z" fill="#e0a848" stroke="${O}" stroke-width="2.5"/><path d="M8 13 H24 L27 16 V26 L24 29 H8 L5 26 V16Z" fill="none" stroke="#8a5a1a" stroke-width="1"/>
    <text x="16" y="25" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="9" fill="#5a2a0a">STOP</text><path d="M2 60 H30" stroke="#3a2a30" stroke-width="4"/>`),
  /* Replicator */
  rpCareful:s64(`<rect x="3" y="8" width="58" height="46" rx="6" fill="#5ab8ff" opacity=".14"/>${cardFront(8, 10, 22, 34, '#c03a3a')}${cardFront(34, 10, 22, 34, '#c03a3a')}
    <path d="M6 8 H58 M6 46 H58" stroke="#8fd8ff" stroke-width="1.6" opacity=".6"/>${coin(32, 53, 8)}`),
  rpOver:s64(`<path d="M14 2 L24 2 L20 10 L27 10 L15 26 L18 14 L11 14Z" fill="#fff0a8" stroke="#6a3ac8" stroke-width="2" stroke-linejoin="round"/>
    ${cardFront(14, 12, 26, 40, '#c03a3a', 8, `<path d="M${33} ${42} L40 40 L37 46 L40 52 L32 52 Q30 47 33 42Z" fill="#1a1008" stroke="${O}" stroke-width="1.2"/><path d="M34 44 l3 2 M36 49 l-2 1" stroke="#ff7a2a" stroke-width="1.2"/>`)}
    <path d="M38 22 l6 -4 l-1 6 l7 -2" stroke="#fff6b0" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="11" fill="#2a1a10" stroke="${O}" stroke-width="2"/><circle cx="50" cy="50" r="8" fill="#efe2bc"/><path d="M44 54 A7 7 0 0 1 50 43" stroke="#3fa89a" stroke-width="2.4" fill="none"/><path d="M50 43 A7 7 0 0 1 56 54" stroke="#e04a2a" stroke-width="2.4" fill="none"/>
    <path d="M50 50 L55 45" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><circle cx="50" cy="50" r="1.8" fill="#f0c070"/>`),
  rpRecycle:s64(`<path d="M14 30 H50 L46 60 H18Z" fill="#c8903a" stroke="${O}" stroke-width="2.5"/><path d="M22 36 L24 56 M32 36 V56 M42 36 L40 56" stroke="#8a5a1a" stroke-width="2"/>
    ${cardFront(19, 6, 18, 28, '#3a7ad8', -14)}
    <g transform="rotate(-24 44 24)">${gear(44, 26, 11, 10, '#e0a848', {sw:2})}</g>
    <path d="M12 30 H52" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
    ${coin(53, 14, 7)}<path d="M50 24 l-2 3 M56 23 l1 4" stroke="#ffe6a8" stroke-width="1.5" stroke-linecap="round"/>`),
  rpLeave:s64(`<rect x="12" y="6" width="40" height="52" rx="5" fill="#5a606a" stroke="${O}" stroke-width="2.5"/><rect x="18" y="12" width="28" height="40" rx="3" fill="#3a3e46" stroke="${O}" stroke-width="1.6"/>
    <rect x="27" y="18" width="10" height="28" rx="3" fill="#1a1c22" stroke="${O}" stroke-width="1.4"/><path d="M32 32 V44" stroke="#c8ccd4" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="46" r="4.5" fill="#d82a2a" stroke="${O}" stroke-width="1.5"/>
    <text x="32" y="17" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="5" fill="#7dff9a" opacity=".5">ON</text><text x="32" y="56" text-anchor="middle" font-family="Inter,sans-serif" font-weight="800" font-size="6" fill="#ff8a7a">OFF</text>
    ${rivet(16, 10, 1.8)}${rivet(48, 10, 1.8)}${rivet(16, 54, 1.8)}${rivet(48, 54, 1.8)}`),
};

/* ===================== Steam Tram „Tunnel!“: Tunnel-FX, dann HP-Leisten wie bei anderen Events (GXS/evHurt/GXE) =====================
   Ton-Idee: anschwellendes Rattern + Pfiff (Doppler), im Tunnel dumpfes Rauschen, Funken-Knistern; danach 'smoke' der GXE-Leisten. */
function citTramTunnel(){
  const L = document.createElement('div'); L.className = 'cit-tunnel'; L.style.cssText = 'position:fixed;inset:0;z-index:9000;pointer-events:none;overflow:hidden';
  const R = rnd(808); let streaks = '', sparks = '';
  for(let i = 0; i < 26; i++){ const a = R() * Math.PI * 2, r0 = 60 + R() * 120, r1 = 700 + R() * 300; streaks += `<path d="M${f1(640 + Math.cos(a) * r0)} ${f1(360 + Math.sin(a) * r0)} L${f1(640 + Math.cos(a) * r1)} ${f1(360 + Math.sin(a) * r1)}" stroke="${R() < .3 ? '#ffb070' : '#f4e8d8'}" stroke-width="${f1(1.5 + R() * 3)}" opacity="${f1(.25 + R() * .4)}"/>`; }
  for(let i = 0; i < 18; i++) sparks += `<circle class="ct-sp" cx="${f1(560 + R() * 160)}" cy="${f1(90 + R() * 40)}" r="${f1(1.5 + R() * 2.5)}" fill="${R() < .5 ? '#fff6b0' : '#ff9a3a'}" style="--dx:${f1((R() - .5) * 700)}px;--dy:${f1(200 + R() * 500)}px;animation-delay:${f1(R() * .5)}s"/>`;
  const arch = `<g class="ct-arch"><path d="M-400 900 V360 Q-400 -260 640 -260 Q1680 -260 1680 360 V900 H1480 V380 Q1480 -120 640 -120 Q-200 -120 -200 380 V900Z" fill="#4a2418" stroke="${O}" stroke-width="10"/>
    ${Array.from({length:13}, (_, i) => { const a = Math.PI + i / 12 * Math.PI; return `<path d="M${f1(640 + Math.cos(a) * 840)} ${f1(380 + Math.sin(a) * 640)} L${f1(640 + Math.cos(a) * 1040)} ${f1(380 + Math.sin(a) * 640 * 1.2)}" stroke="${O}" stroke-width="6"/>`; }).join('')}</g>`;
  L.innerHTML = `<style>.cit-tunnel .ct-dark{position:absolute;inset:0;background:radial-gradient(circle at 50% 52%,rgba(8,3,2,.72) 0,rgba(10,4,2,.88) 30%,#050202 62%);opacity:0;animation:ctDark 2.6s ease-in-out forwards}
@keyframes ctDark{0%{opacity:0}22%{opacity:.35}34%{opacity:1}78%{opacity:1}100%{opacity:0}}
.cit-tunnel svg{position:absolute;inset:0;width:100%;height:100%}
.cit-tunnel .ct-arch{transform-origin:640px 380px;transform:scale(.18);opacity:0;animation:ctArch .95s cubic-bezier(.55,0,.9,.6) .1s forwards}
@keyframes ctArch{0%{transform:scale(.18);opacity:0}15%{opacity:1}100%{transform:scale(2.6);opacity:1}}
.cit-tunnel .ct-str{opacity:0;animation:ctStr 1.5s linear .9s forwards}@keyframes ctStr{0%{opacity:0}15%{opacity:1}80%{opacity:1}100%{opacity:0}}
.cit-tunnel .ct-sp{opacity:0;animation:ctSp .9s ease-out 1.1s forwards}@keyframes ctSp{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(var(--dx),var(--dy))}}
.cit-tunnel .ct-light{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,rgba(255,220,160,.55),rgba(255,220,160,0) 45%);opacity:0;animation:ctLight .7s ease-out 2.25s forwards}
@keyframes ctLight{0%{opacity:0}30%{opacity:1}100%{opacity:0}}</style>
    <div class="ct-dark"></div><svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice"><g class="ct-str">${streaks}</g>${arch}${sparks}</svg><div class="ct-light"></div>`;
  document.body.appendChild(L);
  const shake = () => roomScreen.animate([{transform:'translate(0,0)'}, {transform:'translate(-5px,3px)'}, {transform:'translate(4px,-3px)'}, {transform:'translate(-3px,-2px)'}, {transform:'translate(0,0)'}], {duration:420, iterations:3});
  try { AUDIO.sfx('whoosh', {p:.8}); AUDIO.sfx('rumble', {p:.7}); } catch(e){}
  setTimeout(shake, 950);
  setTimeout(() => { const sn = GXS(); for(const h of heroList()) evHurt(h, Math.round(h.maxHp * .1)); GXE(sn, {title:'Through the tunnel', theme:'steam'}); }, 2300);
  setTimeout(() => L.remove(), 3200);
}

/* ===================== Replicator: Kopier-Animationen =====================
   kind: 'careful' | 'ok' (Overclocked, Erfolg) | 'fail' (Overclocked, Fehlschlag)
   Ton-Ideen: careful = tiefes Brummen (Netzbrummen 50 Hz, leise), weiches Knistern, „Pling“ beim Erscheinen der Kopie;
              ok = Regler-Klacken, lauteres Brummen + Knall-Knistern, Glocke; fail = Klacken, Brummen kippt nach unten (Motor stirbt),
              Funkenregen, dumpfes „Plopp“, Papier-Reißen, Edelsteine klimpern in die Tasche. Alles dezent, keine hohen Töne. */
async function citRepAnim(kind, h, card){
  const W = ms => new Promise(r => setTimeout(r, ms));
  /* Vollbild: äußere Ebene (fixed, Abdunklung über den ganzen Schirm) + Bühne 1280×720, per scale() auf das Fenster eingepasst und zentriert.
     Früher lag alles in festen 1280×720-px direkt im body → bei 1920/2560 nur klein oben links. */
  const L = document.createElement('div'); L.className = 'cit-rep'; L.style.cssText = 'position:fixed;inset:0;z-index:9000;pointer-events:none;overflow:hidden';
  const VW = innerWidth, VH = innerHeight, K = Math.min(VW / 1280, VH / 720), OX = (VW - 1280 * K) / 2, OY = (VH - 720 * K) / 2;
  const MX = 640 - 160, MY = 52, SC = 1.07;                      // Maschine 300×560 → zentriert (Bühnen-Koordinaten)
  L.innerHTML = `<style>body:has(.cit-rep) #tip,body:has(.cit-rep) #kwPanel,body:has(.cit-rep) #kwPrev,body:has(.cit-rep) #kwCor{display:none!important}
.cit-rep .rp-dim{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(14,12,22,.86),rgba(4,6,8,.95) 75%);opacity:0;transition:opacity .4s}
.cit-rep .rp-stage{position:absolute;left:0;top:0;width:1280px;height:720px;transform-origin:0 0}
.cit-rep svg.rp-svg{position:absolute;left:0;top:0;width:1280px;height:720px;overflow:visible}
.cit-rep .rp-cardw{position:absolute;left:0;top:0;transform-origin:50% 50%}
.cit-rep .rp-cardw .card{margin:0}
.cit-rep .rp-flash{position:absolute;border-radius:50%;pointer-events:none}
.cit-rep .rp-bit{position:absolute;width:7px;height:7px;background:#1a0e06;border:1px solid #3a2414}</style>
   <div class="rp-dim"></div><div class="rp-stage" style="transform:translate(${OX}px,${OY}px) scale(${K})"><svg class="rp-svg" viewBox="0 0 1280 720"><defs>${REP_DEFS}<radialGradient id="rpHalo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b890ff" stop-opacity=".45"/><stop offset="1" stop-color="#b890ff" stop-opacity="0"/></radialGradient></defs>
   <ellipse cx="640" cy="360" rx="330" ry="360" fill="url(#rpHalo)"/><g class="rp-pos" transform="translate(${MX} ${MY}) scale(${SC})">${repMachine({dial:-55})}</g>
   <g class="rp-big"></g></svg></div>`;
  document.body.appendChild(L);
  const St = L.querySelector('.rp-stage');                       // alle Teile (Karten, Funken, Rauch) kommen in die Bühne
  const svg = L.querySelector('svg'), mach = L.querySelector('.rp-mach'), big = L.querySelector('.rp-big'), dim = L.querySelector('.rp-dim');
  const P = (x, y) => [MX + x * SC, MY + y * SC];                // Maschinen-Koordinate → Bühne
  const ui = roomScreen.querySelector('.evx-ui'); if(ui) ui.animate([{opacity:1}, {opacity:.08}], {duration:400, fill:'forwards'});
  svg.style.opacity = 0; svg.animate([{opacity:0, transform:'translateY(16px)'}, {opacity:1, transform:'translateY(0)'}], {duration:450, fill:'forwards'});
  requestAnimationFrame(() => dim.style.opacity = 1); dim.style.opacity = 1;
  const sfx = (n, o) => { try { AUDIO.sfx(n, o); } catch(e){} };
  // Karten: echte Spielkarten (makeCard), Größe 0.72
  const CS = .72, CW = 140 * CS, CH = 214 * CS;
  const mkW = c => { const w = document.createElement('div'); w.className = 'rp-cardw'; w.appendChild(makeCard(c)); w.style.zoom = ''; w.firstChild.style.transformOrigin = '0 0'; St.appendChild(w); return w; };
  const place = (w, x, y, s = CS, rot = 0) => { w.style.transform = `translate(${x - 70}px,${y - 107}px) scale(${s}) rotate(${rot}deg)`; };
  const fly = (w, a, b, ms, ease = 'cubic-bezier(.4,0,.2,1)') => w.animate([{transform:`translate(${a[0] - 70}px,${a[1] - 107}px) scale(${a[2]}) rotate(${a[3] || 0}deg)`, opacity:a[4] == null ? 1 : a[4]},
      {transform:`translate(${b[0] - 70}px,${b[1] - 107}px) scale(${b[2]}) rotate(${b[3] || 0}deg)`, opacity:b[4] == null ? 1 : b[4]}], {duration:ms, easing:ease, fill:'forwards'}).finished;
  const [lx, ly] = P(78, 260), [rx, ry] = P(222, 260);
  const inv = (document.getElementById('invBtn') || document.body).getBoundingClientRect(), ix = (inv.left + inv.width / 2 - OX) / K, iy = (inv.top + inv.height / 2 - OY) / K;
  const fin = async () => { svg.animate([{opacity:1}, {opacity:0}], {duration:400, fill:'forwards'}); dim.style.opacity = 0;
    if(ui) ui.animate([{opacity:.08}, {opacity:1}], {duration:400, fill:'forwards'}); await W(420); L.remove(); };
  if(kind === 'leave'){
    /* Leave: Schalter auf AUS, Bögen flackern aus, Rauch versiegt, Maschine wird dunkel */
    await W(650);
    const nd = mach.querySelector('.rp-needle'), ar = mach.querySelector('.rp-arcs'), sm = mach.querySelector('.rp-smoke'), halo = svg.querySelector('ellipse');
    sfx('click', {p:.55});
    nd.animate([{transform:'rotate(-55deg)'}, {transform:'rotate(-104deg)'}, {transform:'rotate(-96deg)'}], {duration:450, easing:'ease-out', fill:'forwards'});
    await W(250); sfx('rumble', {p:.35});
    ar.animate([{opacity:.75}, {opacity:.1}, {opacity:.95}, {opacity:0, offset:.55}, {opacity:.45, offset:.7}, {opacity:0}], {duration:750, fill:'forwards'});
    if(sm) sm.animate([{opacity:.35}, {opacity:0}], {duration:900, fill:'forwards'});
    halo.animate([{opacity:1}, {opacity:.15}], {duration:900, fill:'forwards'});
    svg.animate([{filter:'brightness(1)'}, {filter:'brightness(.5) saturate(.6)'}], {duration:900, delay:300, fill:'forwards'});
    await W(1500); return fin();
  }
  const orig = mkW(card); place(orig, 640, 820);
  await W(500);
  /* 1) Original in die linke Kammer */
  sfx('card', {p:.7});
  await fly(orig, [640, 820, CS, 8], [lx, ly, CS * .98, 0], 900);
  const lid = (on, col) => mach.querySelectorAll('rect[y="94"]').forEach(r => r.animate([{fill:r.getAttribute('fill')}, {fill:col}], {duration:300, fill:'forwards', direction:on ? 'normal' : 'reverse'}));
  lid(true, '#ffe0a0'); await W(250);
  if(kind === 'recycle'){
    /* Recycle: Schredder-Klinge fährt durch die linke Kammer, Karte zerfällt in Streifen, unten fallen Schnipsel,
       rechts springen Münzen heraus (25 Gold). */
    const pos = L.querySelector('.rp-pos'), base = `translate(${MX}px,${MY}px) scale(${SC})`; pos.removeAttribute('transform'); pos.style.transform = base;
    const shake = pos.animate([0, 1, 2, 3].map(i => ({transform:`translate(${MX + (i % 2 ? 2 : -2)}px,${MY + (i % 3 - 1) * 1.2}px) scale(${SC})`})), {duration:150, iterations:Infinity});
    sfx('rumble', {p:.55});
    const R = rnd(44), [bx0, by0] = P(28, 118), [bx1] = P(128, 0), [, by1] = P(0, 392);
    let teeth = ''; for(let x = bx0; x < bx1; x += 12) teeth += `L${f1(x + 6)} ${f1(by0 + 12)} L${f1(Math.min(x + 12, bx1))} ${f1(by0)} `;
    const blade = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    blade.innerHTML = `<rect x="${f1(bx0 - 8)}" y="${f1(by0 - 12)}" width="${f1(bx1 - bx0 + 16)}" height="12" rx="3" fill="#8a929e" stroke="${O}" stroke-width="3"/>
      <path d="M${f1(bx0)} ${f1(by0)} ${teeth}Z" fill="#d8dee6" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${f1(bx0 - 4)} ${f1(by0 - 8)} H${f1(bx1 + 4)}" stroke="#fff" stroke-width="2" opacity=".5"/>`;
    const bs = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); bs.setAttribute('viewBox', '0 0 1280 720');   // eigene Ebene über der Karte
    bs.style.cssText = 'position:absolute;left:0;top:0;width:1280px;height:720px;overflow:visible'; bs.appendChild(blade); St.appendChild(bs);
    await W(300); sfx('shuffle', {p:.8});
    const cut = blade.animate([{transform:'translateY(0)'}, {transform:`translateY(${f1(by1 - by0 - 16)}px)`}], {duration:650, easing:'ease-in-out', fill:'forwards'});
    await cut.finished;
    /* Streifen: 7 Kopien der Karte mit senkrechtem Ausschnitt, kippen und fallen in den Sockel */
    const N = 7, strips = [];
    for(let i = 0; i < N; i++){ const w = mkW(card); w.firstChild.style.clipPath = `inset(0 ${f1(100 - (i + 1) * 100 / N)}% 0 ${f1(i * 100 / N)}%)`; place(w, lx, ly, CS * .98); strips.push(w); }
    orig.remove(); sfx('poof', {p:.55});
    strips.forEach((w, i) => { const sx = (i - (N - 1) / 2) * 5, rot = (R() - .5) * 26, dy = 60 + R() * 70;
      w.animate([{transform:`translate(${lx - 70}px,${ly - 107}px) scale(${CS * .98}) rotate(0deg)`, opacity:1},
        {transform:`translate(${lx - 70 + sx}px,${ly - 107 + 6}px) scale(${CS * .98}) rotate(${rot * .3}deg)`, opacity:1, offset:.25},
        {transform:`translate(${lx - 70 + sx * 2}px,${ly - 107 + dy}px) scale(${CS * .98}, ${CS * .6}) rotate(${rot}deg)`, opacity:0}], {duration:900 + R() * 300, delay:i * 40, easing:'ease-in', fill:'forwards'}); });
    blade.animate([{transform:`translateY(${f1(by1 - by0 - 16)}px)`, opacity:1}, {transform:'translateY(0)', opacity:0}], {duration:600, fill:'forwards'});
    for(let i = 0; i < 40; i++){ const b = document.createElement('i'); b.className = 'rp-bit'; b.style.left = f1(lx + (R() - .5) * CW) + 'px'; b.style.top = f1(ly + (R() - .5) * CH * .6) + 'px';
      b.style.background = R() < .4 ? '#efe2bc' : R() < .7 ? '#c8b48a' : '#8a6a4a'; b.style.width = f1(3 + R() * 6) + 'px'; St.appendChild(b);
      b.animate([{transform:'translate(0,0) rotate(0)', opacity:0}, {opacity:1, offset:.1}, {transform:`translate(${f1((R() - .5) * 50)}px,${f1(90 + R() * 80)}px) rotate(${f1(R() * 360)}deg)`, opacity:0}], {duration:900 + R() * 500, delay:R() * 400, easing:'ease-in', fill:'forwards'}); }
    await W(800); shake.cancel(); pos.style.transform = base; lid(false, '#ffe0a0');
    /* Münzen aus der rechten Kammer */
    const fl = document.createElement('div'); fl.className = 'rp-flash';
    fl.style.cssText += `;left:${rx - 110}px;top:${ry - 110}px;width:220px;height:220px;background:radial-gradient(rgba(255,240,190,.9),rgba(255,200,90,.4) 35%,rgba(0,0,0,0) 70%)`;
    St.appendChild(fl); fl.animate([{transform:'scale(.2)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.25}, {transform:'scale(1.3)', opacity:0}], {duration:700, fill:'forwards'});
    const coin = `<svg width="34" height="34" viewBox="0 0 34 34"><defs><radialGradient id="rpCoin" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff2a8"/><stop offset=".45" stop-color="#f0b83a"/><stop offset="1" stop-color="#a8641a"/></radialGradient></defs>
      <circle cx="17" cy="17" r="14" fill="url(#rpCoin)" stroke="${O}" stroke-width="2.5"/><circle cx="17" cy="17" r="9" fill="none" stroke="#a8641a" stroke-width="1.8"/><path d="M10 12 Q13 8 18 7" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;
    for(let i = 0; i < 6; i++){ const e = document.createElement('div'); e.innerHTML = coin; e.style.cssText = 'position:absolute;left:0;top:0;filter:drop-shadow(0 0 6px #ffcf60)'; St.appendChild(e);
      const sx = rx - 17 + (R() - .5) * 30, sy = ry - 17, mx = sx + (i - 2.5) * 34, my = sy - 150 - R() * 60, ex = mx + (i - 2.5) * 14, ey = sy + 40 + R() * 40;
      e.animate([{transform:`translate(${sx}px,${sy}px) scale(.3)`, opacity:0}, {transform:`translate(${mx}px,${my}px) scale(1.1) rotate(${(i - 2.5) * 30}deg)`, opacity:1, offset:.4},
        {transform:`translate(${ex}px,${ey}px) scale(.9) rotate(${(i - 2.5) * 70}deg)`, opacity:0}], {duration:1200, delay:i * 70, easing:'cubic-bezier(.3,0,.5,1)', fill:'forwards'}); }
    sfx('coin', {p:.8}); setTimeout(() => sfx('coinclink', {p:.6}), 380);
    await W(1300); return fin();
  }
  /* 2) Regler (Overclock) */
  const needle = mach.querySelector('.rp-needle');
  if(kind !== 'careful'){ sfx('click', {p:.7});
    needle.animate([{transform:'rotate(-55deg)'}, {transform:'rotate(63deg)'}, {transform:'rotate(51deg)'}, {transform:'rotate(55deg)'}], {duration:600, easing:'ease-out', fill:'forwards'}); await W(700); }
  /* 3) Summen: Maschine zittert, Spule glüht, Bögen */
  const hot = kind !== 'careful', glow = mach.querySelector('.rp-coilglow'), arcs = mach.querySelector('.rp-arcs');
  glow.animate([{opacity:0}, {opacity:hot ? .65 : .4}], {duration:500, fill:'forwards'});
  arcs.animate([{opacity:.75}, {opacity:1}], {duration:300, fill:'forwards'}); if(hot) arcs.classList.add('hot');
  const pos = L.querySelector('.rp-pos'), base = `translate(${MX}px,${MY}px) scale(${SC})`;
  pos.removeAttribute('transform'); pos.style.transform = base;
  const amp = hot ? 3.5 : 1.4;
  const shake = pos.animate([0, 1, 2, 3, 4, 5].map(i => ({transform:`translate(${MX + (i % 2 ? amp : -amp)}px,${MY + (i % 3 - 1) * amp * .6}px) scale(${SC})`})), {duration:hot ? 140 : 220, iterations:Infinity});
  sfx('rumble', {p:.6});
  // Blitze zwischen den Kammern (über die Drähte) und um die Karte
  const R = rnd(kind === 'fail' ? 11 : kind === 'ok' ? 22 : 33);
  const zap = (n, col, w, ms) => { for(let i = 0; i < n; i++) setTimeout(() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      const [ax, ay] = P(118 + R() * 10, 150 + R() * 220), [bx, by] = P(182 - R() * 10, 150 + R() * 220);
      g.innerHTML = bolt(jag(ax, ay, bx, by, 7, 14, R), col, w) + bolt(jag(ax, ay, bx, by, 7, 9, R), '#fff', w * .4);
      big.appendChild(g); g.animate([{opacity:1}, {opacity:.2}, {opacity:1}, {opacity:0}], {duration:ms}).finished.then(() => g.remove()); }, i * (ms * .55)); };
  zap(hot ? 9 : 5, hot ? '#ff9a3a' : '#8fd8ff', hot ? 5 : 3, hot ? 230 : 300);
  if(hot){ const [sx, sy] = P(78, 44), [tx, ty] = P(222, 44); for(let i = 0; i < 6; i++) setTimeout(() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = bolt(jag(sx, sy, tx, ty, 10, 22, R), '#f4eaff', 4) + bolt(jag(sx, sy, tx, ty, 10, 30, R), '#b06bff', 6);
      big.appendChild(g); g.animate([{opacity:1}, {opacity:0}], {duration:260}).finished.then(() => g.remove()); }, i * 180); }
  orig.animate([{filter:'drop-shadow(0 0 0 #8fd8ff)'}, {filter:`drop-shadow(0 0 14px ${hot ? '#ffb070' : '#8fd8ff'})`}], {duration:500, fill:'forwards', direction:'alternate', iterations:4});
  await W(hot ? 1500 : 1300);
  if(kind === 'fail'){
    /* 4F) Klemmt: Warnlicht, Funkenregen, Rauch, Brummen kippt */
    shake.cancel(); pos.style.transform = base;
    pos.animate([{transform:`translate(${MX + 6}px,${MY - 4}px) scale(${SC})`}, {transform:base}], {duration:260});
    sfx('poof', {p:.6});
    const warn = mach.querySelector('.rp-warn'); warn.setAttribute('r', '9'); warn.animate([{opacity:1}, {opacity:.2}], {duration:240, iterations:10, direction:'alternate'});
    glow.animate([{opacity:.65}, {opacity:0}], {duration:300, fill:'forwards'}); arcs.animate([{opacity:1}, {opacity:0}], {duration:120, fill:'forwards'});
    for(let i = 0; i < 34; i++){ const [x0, y0] = P(150 + (R() - .5) * 40, 120 + R() * 220), dx = (R() - .5) * 360, dy = 120 + R() * 260; const sp = document.createElement('i');
      sp.style.cssText = `position:absolute;left:${x0}px;top:${y0}px;width:${3 + R() * 3}px;height:${3 + R() * 3}px;border-radius:50%;background:${R() < .5 ? '#fff6b0' : '#ff8a2a'};box-shadow:0 0 6px #ffb070`;
      St.appendChild(sp); sp.animate([{transform:'translate(0,0)', opacity:1}, {transform:`translate(${dx * .5}px,${-40 - R() * 60}px)`, opacity:1, offset:.35}, {transform:`translate(${dx}px,${dy}px)`, opacity:0}], {duration:900 + R() * 500, delay:R() * 400, easing:'ease-out', fill:'forwards'}); }
    for(let i = 0; i < 5; i++){ const [x0, y0] = P(78 + (R() - .5) * 60, 140), pf = document.createElement('i'); pf.style.cssText = `position:absolute;left:${x0 - 30}px;top:${y0 - 30}px;width:60px;height:60px;border-radius:50%;background:radial-gradient(rgba(90,80,76,.75),rgba(90,80,76,0) 70%)`;
      St.appendChild(pf); pf.animate([{transform:'scale(.4)', opacity:0}, {transform:'scale(1.2) translateY(-10px)', opacity:.9, offset:.3}, {transform:'scale(2.2) translateY(-60px)', opacity:0}], {duration:1800, delay:300 + i * 220, fill:'forwards'}); }
    await W(500);
    /* Gems springen aus der Karte und fliegen in die Tasche (Inventory) */
    const gems = (card.gems || []).slice();
    gems.forEach((g, i) => { const e = document.createElement('div'); e.innerHTML = gemSVG(g, 34); e.style.cssText = `position:absolute;left:0;top:0;filter:drop-shadow(0 0 8px ${gemColor(g)})`; St.appendChild(e);
      const sx = lx - 10 + i * 18, sy = ly + 20;
      e.animate([{transform:`translate(${sx}px,${sy}px) scale(.4)`, opacity:0}, {transform:`translate(${sx - 60 - i * 30}px,${sy - 120}px) scale(1.2)`, opacity:1, offset:.3}, {transform:`translate(${ix - 17}px,${iy - 17}px) scale(.5)`, opacity:1, offset:.92}, {transform:`translate(${ix - 17}px,${iy - 17}px) scale(.2)`, opacity:0}],
        {duration:1300, delay:i * 160, easing:'cubic-bezier(.3,0,.3,1)', fill:'forwards'}); setTimeout(() => sfx('gemeject', {p:.6}), 1100 + i * 160); });
    if(gems.length) setTimeout(() => { const b = document.getElementById('invBtn'); if(b) b.animate([{transform:'scale(1)'}, {transform:'scale(1.15)', boxShadow:'0 0 18px #ffd770'}, {transform:'scale(1)'}], {duration:400}); }, 1250);
    /* Original verkohlt, reißt, zerfällt */
    const cel = orig.firstChild;
    cel.animate([{filter:'none'}, {filter:'sepia(1) saturate(2.5) hue-rotate(-20deg) brightness(.75)', offset:.4}, {filter:'sepia(1) brightness(.22) contrast(1.3)'}], {duration:1200, fill:'forwards'});
    const burn = document.createElement('div'); burn.style.cssText = 'position:absolute;inset:0;border-radius:10px;background:radial-gradient(circle at 70% 85%,rgba(10,4,2,.95) 0,rgba(10,4,2,.9) 20%,rgba(255,120,40,.6) 26%,rgba(255,120,40,0) 34%)';
    cel.appendChild(burn); burn.animate([{opacity:0, transform:'scale(.4)'}, {opacity:1, transform:'scale(2.2)'}], {duration:1300, fill:'forwards'});
    await W(1400); sfx('poof', {p:.9});
    // Reißen: zwei Hälften (gezackter Schnitt), driften auseinander und zerbröseln
    const cut = 'polygon(0 0,58% 0,48% 18%,60% 34%,46% 52%,58% 70%,44% 86%,54% 100%,0 100%)', cut2 = 'polygon(58% 0,100% 0,100% 100%,54% 100%,44% 86%,58% 70%,46% 52%,60% 34%,48% 18%)';
    const half = orig.cloneNode(true); St.appendChild(half);
    orig.firstChild.style.clipPath = cut; half.firstChild.style.clipPath = cut2;
    const [ox, oy] = [lx, ly];
    orig.animate([{transform:`translate(${ox - 70}px,${oy - 107}px) scale(${CS * .98}) rotate(0deg)`}, {transform:`translate(${ox - 86}px,${oy - 97}px) scale(${CS * .98}) rotate(-9deg)`, opacity:1, offset:.45}, {transform:`translate(${ox - 92}px,${oy - 60}px) scale(${CS * .9}) rotate(-14deg)`, opacity:0}], {duration:1500, fill:'forwards'});
    half.animate([{transform:`translate(${ox - 70}px,${oy - 107}px) scale(${CS * .98}) rotate(0deg)`}, {transform:`translate(${ox - 52}px,${oy - 99}px) scale(${CS * .98}) rotate(8deg)`, opacity:1, offset:.45}, {transform:`translate(${ox - 44}px,${oy - 62}px) scale(${CS * .9}) rotate(13deg)`, opacity:0}], {duration:1500, fill:'forwards'});
    for(let i = 0; i < 60; i++){ const b = document.createElement('i'); b.className = 'rp-bit'; const x0 = ox + (R() - .5) * CW, y0 = oy + (R() - .5) * CH;
      b.style.left = x0 + 'px'; b.style.top = y0 + 'px'; b.style.background = R() < .25 ? '#ff7a2a' : R() < .5 ? '#3a2414' : '#140a04'; St.appendChild(b);
      b.animate([{transform:'translate(0,0) rotate(0)', opacity:0}, {opacity:1, offset:.1}, {transform:`translate(${(R() - .5) * 60}px,${120 + R() * 140}px) rotate(${R() * 360}deg)`, opacity:0}], {duration:1100 + R() * 700, delay:500 + R() * 700, easing:'ease-in', fill:'forwards'}); }
    await W(2100);
  } else {
    /* 4) Kopie erscheint in der rechten Kammer: Blitz, Karte blendet ein */
    shake.cancel(); pos.style.transform = base;
    const fl = document.createElement('div'); fl.className = 'rp-flash'; const fr = hot ? 190 : 130;
    fl.style.cssText += `;left:${rx - fr}px;top:${ry - fr}px;width:${fr * 2}px;height:${fr * 2}px;background:radial-gradient(${hot ? 'rgba(255,240,210,.95),rgba(255,160,80,.5) 35%' : 'rgba(230,250,255,.95),rgba(140,210,255,.45) 35%'},rgba(0,0,0,0) 70%)`;
    St.appendChild(fl); fl.animate([{transform:'scale(.2)', opacity:0}, {transform:'scale(1)', opacity:1, offset:.25}, {transform:'scale(1.3)', opacity:0}], {duration:700, fill:'forwards'});
    sfx('reveal', {p:1});
    const cp = {...card, gems:[], id:'copy'}; if(kind === 'careful') cp.foil = false;
    const copy = mkW(cp); place(copy, rx, ry, CS * .98);
    copy.animate([{opacity:0, filter:'brightness(3)'}, {opacity:1, filter:'brightness(1.6)', offset:.4}, {opacity:1, filter:'brightness(1)'}], {duration:900, fill:'forwards'});
    glow.animate([{opacity:hot ? .65 : .4}, {opacity:0}], {duration:600, fill:'forwards'}); lid(false, '#ffe0a0');
    await W(1300);
    /* 5) Kopie (und Original) fliegen ins Deck (Inventory-Knopf) */
    sfx('card', {p:.8});
    fly(copy, [rx, ry, CS * .98], [ix, iy, .12, 0, .4], 800, 'cubic-bezier(.5,0,.8,.4)');
    await W(220);
    await fly(orig, [lx, ly, CS * .98], [ix, iy, .12, 0, .4], 800, 'cubic-bezier(.5,0,.8,.4)');
    const b = document.getElementById('invBtn'); if(b) b.animate([{transform:'scale(1)'}, {transform:'scale(1.15)', boxShadow:'0 0 18px #ffd770'}, {transform:'scale(1)'}], {duration:400});
    orig.remove(); copy.remove(); await W(400);
  }
  svg.animate([{opacity:1}, {opacity:0}], {duration:400, fill:'forwards'}); dim.style.opacity = 0;
  if(ui) ui.animate([{opacity:.08}, {opacity:1}], {duration:400, fill:'forwards'});
  await W(420); L.remove();
}
Object.assign(window, {CIT_EVBG, CIT_EVI, citTramTunnel, citRepAnim, citRepMachine:repMachine});
})();
