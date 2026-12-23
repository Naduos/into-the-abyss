/* === ENTWURF (nicht eingebaut): neue Figuren für Bosse und Elites im art4-Stil – gemeinsame Helfer ===
   Abgestimmt mit tools/enemy_art_draft (normale Gegner): gleiche Kontur (#140d0a), Verläufe in 2–3 Tonstufen,
   Schattenflächen, Glanz nur als feine, schwache Linie (Regel 1b), Bodenschatten, Blick nach links.
   Format: EBA_ART[name] = (st = {}) => '<svg width height viewBox>…</svg>' (komplettes SVG wie die alten Einträge in SVG[...]).
     st = Zustand des Gimmicks (z. B. {layers:2}, {stage:'eclipse'}, {fill:3}); ohne st = Grundzustand.
   EBA_STATES[name] = [[Beschriftung, st], …]  Varianten für Vergleichsbilder.
   EBA_KEYS[name]   = Schlüssel in SVG[...] im Spiel (wolfform, boss, aegis, b_khepri, vampire, b_thornwood …).
   Späterer Einbau: Dateien als Modul laden, ebaInstall() setzt SVG[key] auf den Grundzustand; Zustands-Wechsel
   (Aegis-Schichten, Sonnenstufe, Kelch …) über updateUnit -> spr.innerHTML = EBA_ART[name](st). */
const EBA_ART = {}, EBA_STATES = {}, EBA_KEYS = {};
const EBA = (() => {
  const OL = '#140d0a';
  const n = v => +(+v).toFixed(1);
  const hx = c => { c = c.replace('#', ''); if(c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lt = (c, t = .25) => mix(c, '#ffffff', t), dk = (c, t = .35) => mix(c, '#000000', t);
  const lg = (id, a, b, vert = true, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
  const rg = (id, a, b, cx = .38, cy = .32, r = .78) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  /* weiches Leuchten (Mitte deckend, außen 0) */
  const glowG = (id, c, op = .8) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset=".45" stop-color="${c}" stop-opacity="${op * .45}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const defs = s => `<defs>${s}</defs>`;
  const P = (d, fill, sw = 2, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
  const C = (cx, cy, r, fill, sw = 2, x = '') => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${sw ? ` stroke="${OL}" stroke-width="${sw}"` : ''}${x}/>`;
  const E = (cx, cy, rx, ry, fill, sw = 2, x = '') => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${sw ? ` stroke="${OL}" stroke-width="${sw}"` : ''}${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const hl = (d, op = .28, w = 1.1) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${op}" stroke-linecap="round"/>`;
  const shade = (d, col, op = .55) => `<path d="${d}" fill="${col}" opacity="${op}"/>`;
  const line = (d, col, w = 1.3, op = 1) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" opacity="${op}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shadow = (cx, cy, rx, ry = 7) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#000" opacity=".4"/>`;
  const glow = (cx, cy, r, id) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="url(#${id})"/>`;
  /* böses Auge: Iris in Farbe c, Pupille nach links, kleiner Lichtpunkt; Braue innen tief (Blick nach links: innen = rechts) */
  const eye = (x, y, r, c, brow = true) => `${E(x, y, r, r * .82, '#fff8e8', 1.4)}${C(x - r * .25, y + r * .05, r * .6, c, 0)}${C(x - r * .3, y + r * .05, r * .28, OL, 0)}${C(x - r * .5, y - r * .25, r * .16, '#fff', 0)}${brow ? `<path d="M${n(x - r * 1.3)} ${n(y - r * 1.25)} L${n(x + r * 1.2)} ${n(y - r * .55)}" stroke="${OL}" stroke-width="${n(r * .55)}" stroke-linecap="round"/>` : ''}`;
  /* leuchtendes Auge (Untote, Golems) */
  const geye = (x, y, rx, ry, c, id) => `${id ? glow(x, y, rx * 2.6, id) : ''}${E(x, y, rx, ry, c, 1.3)}${E(x - rx * .25, y - ry * .2, rx * .35, ry * .3, '#fff', 0, ' opacity=".75"')}`;
  const teeth = (x, y, w, h = 5, col = '#f2ead6', k = 4) => { let t = ''; const s = w / k; for(let i = 0; i < k; i++) t += `M${n(x + i * s)} ${y} L${n(x + i * s + s / 2)} ${n(y + h)} L${n(x + (i + 1) * s)} ${y}`; return `<path d="${t}" fill="${col}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`; };
  const leaf = (x, y, r, s, fill) => `<path d="M0 0 Q${3 * s} ${-3 * s} ${7 * s} 0 Q${3 * s} ${3 * s} 0 0Z" transform="translate(${n(x)} ${n(y)}) rotate(${r})" fill="${fill}" stroke="${OL}" stroke-width=".9"/>`;
  const spike = (x, y, a, l, w, fill) => { const r = a * Math.PI / 180, cx = Math.cos(r), sy = Math.sin(r), px = -sy * w / 2, py = cx * w / 2; return `<path d="M${n(x + px)} ${n(y + py)} L${n(x + cx * l)} ${n(y + sy * l)} L${n(x - px)} ${n(y - py)}Z" fill="${fill}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`; };
  const svg = (w, h, body, vb) => `<svg width="${w}" height="${h}" viewBox="${vb || `0 0 ${w} ${h}`}" overflow="visible">${body}</svg>`;
  /* eindeutiger Präfix für Verläufe je Zustand (mehrere Figuren gleichzeitig im DOM) */
  const uid = (name, st) => 'eb' + name + Object.entries(st || {}).map(([k, v]) => String(k)[0] + String(v)).join('').replace(/[^a-zA-Z0-9]/g, '');
  /* unsichtbarer Ankerpunkt für Laufzeit-Verbindungslinien (linkart.js) */
  /* herausgelöster Teil für Angriffs-Animationen (eliteatk.js): Gruppe ohne eigene Optik, Drehpunkt x,y */
  const pv = (k, x, y, body) => `<g class="eaP" data-p="${k}" data-o="${n(x)} ${n(y)}">${body}</g>`;
  const anc = (k, x, y) => `<circle class="ebaAnc" data-k="${k}" cx="${n(x)}" cy="${n(y)}" r=".6" fill="none"/>`;
  return {pv, anc, OL, n, mix, lt, dk, lg, rg, glowG, defs, P, C, E, limb, hl, shade, line, shadow, glow, eye, geye, teeth, leaf, spike, svg, uid};
})();
function ebaInstall(){ for(const [name, key] of Object.entries(EBA_KEYS)) if(EBA_ART[name]) SVG[key] = EBA_ART[name](); }
