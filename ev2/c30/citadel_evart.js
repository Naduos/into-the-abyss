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
