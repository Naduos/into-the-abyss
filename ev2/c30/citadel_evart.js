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


/* 7.7 Pawnbroker of Hours */


/* 7.8 Steam Tram */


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
   <!-- Lampe haengt vor dem Kabel -->
   <path d="M640 0 V70" stroke="#2a2a30" stroke-width="3"/><path d="M610 70 h60 l14 26 h-88z" fill="#3fa89a" stroke="${O}" stroke-width="2.5"/><ellipse cx="640" cy="98" rx="30" ry="6" fill="#f4fff8"/>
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
  
  bdWheel:s64(`${['#a9a6b0', '#36d17a', '#3f8cff', '#b06bff', '#ff8a1e'].map((c, i) => { const a0 = (i / 5 - .25) * Math.PI * 2, a1 = ((i + 1) / 5 - .25) * Math.PI * 2;
      return `<path d="M32 36 L${f1(32 + Math.cos(a0) * 22)} ${f1(36 + Math.sin(a0) * 22)} A22 22 0 0 1 ${f1(32 + Math.cos(a1) * 22)} ${f1(36 + Math.sin(a1) * 22)}Z" fill="${c}" stroke="${O}" stroke-width="1.6"/>`; }).join('')}
    <circle cx="32" cy="36" r="24" fill="none" stroke="#c8903a" stroke-width="4"/><circle cx="32" cy="36" r="26" fill="none" stroke="${O}" stroke-width="2"/><circle cx="32" cy="36" r="22" fill="none" stroke="${O}" stroke-width="1.5"/>
    ${[0, 72, 144, 216, 288].map(a => rivet(f1(32 + Math.cos((a - 90) * Math.PI / 180) * 24), f1(36 + Math.sin((a - 90) * Math.PI / 180) * 24), 1.6)).join('')}
    <circle cx="32" cy="36" r="5" fill="#f0c070" stroke="${O}" stroke-width="1.8"/>
    <path d="M32 16 L27 6 H37Z" fill="#f0c070" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>${gear(32, 6, 6, 8, '#f0c070', {sw:1.6})}`),
  
  
  /* Pawnbroker */
  
  
  
  /* Steam Tram */
  
  
  
  /* Replicator */
  
  
  
  
};

repMachine.defs = REP_DEFS;   // Kopier-Animationen: evoptfx.js (REP)
Object.assign(window, {CIT_EVBG, CIT_EVI, citRepMachine:repMachine});
})();
