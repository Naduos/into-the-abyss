/* === ENTWURF (nicht eingebaut): neue Figuren für die normalen Gegner im art4-Stil – gemeinsame Helfer, Waffen, enemyArt2 ===
   Gleiches Format wie enemyArt im Spiel (viewBox -2 -12 124 162, Boden y≈146, Blick nach links):
     Körper  EA2_BODY[name] = P => ({svg, f:[x,y] vordere Hand, b:[x,y] hintere Hand, h:[x,y] Kopf, noHands?})
     Waffe   EA2_WPN[name]  = (orb) => svg, Griff bei (0,0), zeigt nach oben
   P = Palette aus EPAL (m Haupt, d dunkel, a Akzent, a2 Akzent 2, e Augen) + P.id (eindeutiger Präfix für Verläufe).
   Späterer Einbau: EA2/EA2_BODY/EA2_WPN als Modul laden und enemyArt durch enemyArt2 ersetzen (Fallback auf alte BODY/WPN bleibt).
   Stil: dunkle Kontur (EA2.OL), 2–3 Tonstufen über Verläufe + Schattenflächen, Glanz nur als feine, schwache Linie (Regel 1b). */
const EA2 = (() => {
  const OL = '#140d0a';
  const n = v => +(+v).toFixed(1);
  const hx = c => { c = c.replace('#', ''); if(c.length === 3) c = c.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lt = (c, t = .25) => mix(c, '#ffffff', t), dk = (c, t = .35) => mix(c, '#000000', t);
  const lum = c => { const [r, g, b] = hx(c); return (r * .3 + g * .59 + b * .11) / 255; };
  const lg = (id, a, b, vert = true, c) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`;
  const rg = (id, a, b, cx = .38, cy = .32, r = .78) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;
  const defs = s => `<defs>${s}</defs>`;
  const P = (d, fill, sw = 1.8, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"${x}/>`;
  const C = (cx, cy, r, fill, sw = 1.8, x = '') => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${sw ? ` stroke="${OL}" stroke-width="${sw}"` : ''}${x}/>`;
  const E = (cx, cy, rx, ry, fill, sw = 1.8, x = '') => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${sw ? ` stroke="${OL}" stroke-width="${sw}"` : ''}${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3.4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* sehr dezente Glanzlinie */
  const hl = (d, op = .3, w = 1) => `<path d="${d}" stroke="#fff" stroke-width="${w}" fill="none" opacity="${op}" stroke-linecap="round"/>`;
  const shade = (d, col, op = .55) => `<path d="${d}" fill="${col}" opacity="${op}"/>`;
  const line = (d, col, w = 1.2, op = 1) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" opacity="${op}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shadow = (cx = 60, rx = 30) => `<ellipse cx="${cx}" cy="146" rx="${rx}" ry="5.5" fill="#000" opacity=".38"/>`;
  /* Auge: Iris in Palettenfarbe, Pupille blickt nach links, kleiner Lichtpunkt; side -1/1 = böse Braue (innen tief) */
  const eye = (x, y, r, c, side = 0, o = {}) => {
    let s = `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${OL}" stroke-width="${n(Math.max(1, r * .3))}"/>` +
      (o.noPupil ? '' : `<circle cx="${n(x - r * .28)}" cy="${n(y + r * .06)}" r="${n(r * .5)}" fill="#160a08"/>`) +
      `<circle cx="${n(x - r * .48)}" cy="${n(y - r * .32)}" r="${n(r * .2)}" fill="#fff" opacity=".8"/>`;
    if(side){ const w = r * 1.5, hi = y - r * 1.5, lo = y - r * .55, x0 = x - w, x1 = x + w * .95;
      s += `<path d="M${n(x0)} ${n(side < 0 ? hi : lo)} L${n(x1)} ${n(side < 0 ? lo : hi)}" stroke="${OL}" stroke-width="${n(Math.max(1.8, r * .6))}" stroke-linecap="round"/>`; }
    return s; };
  /* leuchtende Augen ohne Pupille (Geister, Golems) */
  const glowEye = (x, y, rx, ry, c, rot = 0) => `<g transform="rotate(${rot} ${n(x)} ${n(y)})"><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx * 1.9)}" ry="${n(ry * 1.9)}" fill="${c}" opacity=".22"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${c}" stroke="${OL}" stroke-width=".9"/><ellipse cx="${n(x - rx * .3)}" cy="${n(y - ry * .3)}" rx="${n(rx * .35)}" ry="${n(ry * .3)}" fill="#fff" opacity=".7"/></g>`;
  const frown = (x, y, w, sw = 2.2) => `<path d="M${n(x - w / 2)} ${n(y + 1.5)} Q${n(x)} ${n(y - 2.5)} ${n(x + w / 2)} ${n(y + 1.5)}" stroke="${OL}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
  /* Zahnmaul: dunkle Öffnung mit hellen Zähnen */
  const teeth = (x, y, w, h = 6, col = '#f2ead6', k = 4) => { let t = ''; const s = w / k;
    for(let i = 0; i < k; i++){ const a = x - w / 2 + i * s; t += `M${n(a)} ${n(y - h / 2)} l${n(s / 2)} ${n(h * .55)} l${n(s / 2)} ${n(-h * .55)}Z`; }
    return `<path d="M${n(x - w / 2)} ${n(y - h / 2)} Q${n(x)} ${n(y - h / 2 - 1.5)} ${n(x + w / 2)} ${n(y - h / 2)} Q${n(x + w / 2 - 2)} ${n(y + h / 2)} ${n(x)} ${n(y + h / 2 + .5)} Q${n(x - w / 2 + 2)} ${n(y + h / 2)} ${n(x - w / 2)} ${n(y - h / 2)}Z" fill="#2a0a0c" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="${t}" fill="${col}"/>`; };
  /* Blatt mit Mittelrippe, Ansatz (0,0), Spitze nach +x */
  const leaf = (x, y, rot, s, fill, rib) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(rot)}) scale(${s})"><path d="M0 0 Q6 -6 14 0 Q6 6 0 0Z" fill="${fill}" stroke="${OL}" stroke-width="${n(1.3 / s)}" stroke-linejoin="round"/><path d="M1 0 L11 0" stroke="${rib}" stroke-width="${n(.8 / s)}" opacity=".7"/></g>`;
  /* Paletten-Tonstufen */
  const tones = Pl => ({mL:lt(Pl.m, .22), m:Pl.m, mD:mix(Pl.m, Pl.d, .38), aL:lt(Pl.a, .22), a:Pl.a, aD:mix(Pl.a, Pl.d, .36), dL:lt(Pl.d, .2), a2L:lt(Pl.a2, .25), a2D:mix(Pl.a2, Pl.d, .35)});
  return {OL, n, mix, lt, dk, lum, lg, rg, defs, P, C, E, limb, hl, shade, line, shadow, eye, glowEye, frown, teeth, leaf, tones};
})();

const EA2_BODY = {};
/* Schweben (CSS-Klasse .flyer, Bob-Animation) nur für echte Flieger/Geister: ersetzt beim Einbau BODY_FLY.
   whirl (Dust Devil) steht jetzt auf dem Boden – ein Sandwirbel berührt den Sand. */
const EA2_BODY_FLY = {ghost:1, bat:1, djinn:1};
/* Änderungen an den art-Daten einzelner Gegner (beim Einbau in BIOME_ENEMIES[k].art übernehmen) */
const EA2_ART_FIX = {};
const ea2Art = k => ({...BIOME_ENEMIES[k].art, ...(EA2_ART_FIX[k] || {}), _k:k});

/* ---------- Waffen (gemeinsam für alle Biome) ---------- */
const EA2_WPN = (() => {
  const {OL, n, P, C, E, hl, line, lg, rg, defs, lt, mix} = EA2;
  const D = defs(lg('ea2Wood', '#a8743e', '#5a3818', false) + lg('ea2WoodD', '#6a4a3a', '#2a1a14', false) + lg('ea2Steel', '#f2f5fa', '#9aa3b2', false) +
    lg('ea2Gold', '#ffe48a', '#b8861e') + lg('ea2Bone', '#f6eed8', '#c4b48e') + lg('ea2Leather', '#7a4a2a', '#3a2010') + lg('ea2Stone', '#a8a8b2', '#5a5a66') + lg('ea2CleaverG', '#9aa0a8', '#4a4e58', false));
  const W = 'url(#ea2Wood)', WD = 'url(#ea2WoodD)', ST = 'url(#ea2Steel)', GO = 'url(#ea2Gold)', BO = 'url(#ea2Bone)', LE = 'url(#ea2Leather)', SN = 'url(#ea2Stone)';
  const shaft = (y0, y1, f = W, w = 4.4) => `<rect x="${-w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" rx="${w / 2}" fill="${f}" stroke="${OL}" stroke-width="1.5"/>`;
  const orbDefs = o => { const id = 'ea2Orb' + o.replace('#', ''); return [id, defs(rg(id, lt(o, .75), mix(o, '#000', .25), .38, .32, .8))]; };
  const sword = () => `${D}${P('M-3.2 -6 L-3.2 -50 L0 -60 L3.2 -50 L3.2 -6Z', ST, 1.5)}${line('M0 -8 L0 -52', '#7a8494', 1, .7)}${hl('M-1.8 -12 L-1.8 -46', .35, .8)}
    ${P('M-11 -9 Q0 -6 11 -9 L11 -4 Q0 -2 -11 -4Z', GO, 1.4)}<rect x="-2.4" y="-4" width="4.8" height="12" rx="1.4" fill="${LE}" stroke="${OL}" stroke-width="1.3"/>${C(0, 10, 2.8, GO, 1.3)}`;
  /* Axt nach Vorbild der Barbaren-Axt: kräftiges, nach außen geschwungenes Blatt mit heller Schneide, Stahlmanschetten, umwickelter Stiel.
     Blatt zeigt nach -x (zum Gegner), Kopf um y=-34 */
  const axe = () => { const wrap = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => `M-2.4 ${n(-16 + k * 3.4)} L2.4 ${n(-18.4 + k * 3.4)}`).join(' ');
    return `${D}${P('M-2.6 -50 H2.6 V15 Q0 17 -2.6 15Z', W, 1.6)}${line(wrap, '#5a3818', 1.1, .8)}
    <g transform="translate(-2 -34) scale(1.12)">${P('M0 -8.4 Q-8 -8.4 -12.6 -14.4 Q-15 -17.6 -18 -21 Q-27.6 0 -18 21 Q-15 17.6 -12.6 14.4 Q-8 8.4 0 8.4Z', ST, 1.8)}
      ${EA2.shade('M0 0 Q-8 2.8 -12.6 14.4 Q-15 17.6 -18 21 Q-22.6 11 -23.6 4 Q-16 6.6 0 0Z', '#6e7684', .45)}
      ${P('M-18 -21 Q-27.6 0 -18 21 Q-22.4 0 -18 -21Z', '#eef2f6', 0) + P('M0 -8.4 Q-8 -8.4 -12.6 -14.4 Q-15 -17.6 -18 -21 Q-27.6 0 -18 21 Q-15 17.6 -12.6 14.4 Q-8 8.4 0 8.4Z', 'none', '#140d0a', 1.8)}${line('M-16.4 -15.6 Q-21.6 0 -16.4 15.6', '#6e7782', .9, .8)}
      ${line('M-6 -5.6 Q-10 -6 -13.6 -9.6 M-6 5.6 Q-10 6 -13.6 9.6', '#5b636d', .9, .8)}</g>
    ${P('M1.6 -40 L9 -34 L1.6 -28Z', ST, 1.4)}${P('M-4 -45 H4 V-41 H-4Z', '#b8c0ca', 1.2)}${P('M-4 -27 H4 V-23 H-4Z', '#b8c0ca', 1.2)}
    ${P('M0 -58 L-2.8 -49 H2.8Z', ST, 1.2)}${P('M-3.6 13 H3.6 V17 H-3.6Z', '#b8c0ca', 1.1)}`; };
  const scimitar = () => `${D}${P('M-2.4 -6 Q-10 -36 6 -62 Q3 -46 4.4 -30 Q5 -16 3 -6Z', ST, 1.5)}${hl('M-3.6 -14 Q-7 -36 2 -54', .32, .8)}
    ${P('M-10 -9 Q-1 -6 8 -9 L8 -4 Q-1 -2 -10 -4Z', GO, 1.4)}<rect x="-2.2" y="-4" width="4.4" height="12" rx="1.4" fill="${LE}" stroke="${OL}" stroke-width="1.3"/>${C(0, 10, 2.6, GO, 1.2)}`;
  const W_ = {
    club:() => `${D}${P('M-2.8 12 L-5 -26 Q-3 -48 8 -42 Q14 -34 4.6 12Z', W, 1.8)}${C(2, -32, 2.2, '#4a2a12', 1)}${C(4.4, -20, 1.7, '#4a2a12', .9)}
      ${line('M-1 -6 Q0 -18 -1.6 -30', '#3a220e', 1, .5)}${hl('M-3.4 -22 Q-3.4 -38 2 -42', .3, .9)}<path d="M-3.4 4 H4.2 M-3.2 8 H4.4" stroke="#3a220e" stroke-width="1.6"/>`,
    sword, twinBlades:sword, axe, twinAxes:axe, scimitar, twinScimitars:scimitar,
    hammer:() => `${D}${shaft(-40, 14)}${P('M-15 -53 H15 Q17 -45 15 -36 H-15 Q-17 -45 -15 -53Z', ST, 1.8)}${P('M-4 -54 H4 V-35 H-4Z', GO, 1.2)}
      ${line('M-13 -40 H13', '#6a7282', 1, .6)}${hl('M-12 -50 H-6', .35, .9)}${P('M-2.6 0 H2.6 V8 H-2.6Z', LE, 1.1)}`,
    bow:() => `${D}${P('M-1 -42 Q-26 0 -1 42 L3 41 Q-19 0 3 -41Z', W, 1.6)}${line('M1 -41 L1 41', '#efe6cc', 1.1)}
      ${P('M-3 -5 H3 V5 H-3Z', LE, 1.1)}${line('M-28 0 H6', OL, 3.2)}${line('M-28 0 H6', '#9a7444', 1.6)}
      ${P('M-34 0 L-27 -3.4 L-27 3.4Z', ST, 1.1)}${P('M3 0 L9 -4 L11 -3.4 L6 0 L11 3.4 L9 4Z', '#d84a3a', .9)}`,
    /* Zweihand-Armbrust: Griff hinten (Abzugshand) bei (0,0), Schaft zeigt nach -x, vordere Hand bei EA2_GRIP.crossbow.f */
    crossbow:() => `${D}${P('M2 -3.6 L20 -5.6 Q26 -4 26 2 Q25 8 20 9.4 L12 6.4 L2 3.6Z', W, 1.6)}${EA2.shade('M4 2.6 L12 5.4 L20 8.4 Q24 6 25 2 Q18 4 4 2.6Z', '#3a220e', .45)}
      ${P('M-56 -3.4 H3 V3.4 H-56Z', W, 1.6)}${line('M-54 -1.2 H0', '#5a3818', 1, .55)}${hl('M-50 -2.2 H-30', .28, .8)}
      ${P('M-6 3 L3 15 L6.4 13.6 L-1 3Z', '#4a4e58', 1.2)}${P('M-12 3.2 H-2 V6 H-12Z', '#6a707c', 1.1)}
      ${P('M-58 -2.6 Q-66 -2 -66 0 Q-66 2 -58 2.6', 'none', 1.8)}${line('M-58 -2.6 Q-66 -2 -66 0 Q-66 2 -58 2.6', '#8a909c', 1.1)}
      ${P('M-46 -2 Q-55 -14 -49 -27 Q-46 -31 -42 -30 L-42.6 -27 Q-49 -16 -42 -2Z', ST, 1.5)}${P('M-46 2 Q-55 14 -49 27 Q-46 31 -42 30 L-42.6 27 Q-49 16 -42 2Z', ST, 1.5)}
      ${hl('M-49 -8 Q-51 -16 -48 -23', .3, .8)}
      ${line('M-43.4 -28.4 L-14 -1.2 M-43.4 28.4 L-14 1.2', OL, 2.4)}${line('M-43.4 -28.4 L-14 -1.2 M-43.4 28.4 L-14 1.2', '#efe6cc', 1.1)}
      ${P('M-50 -5 H-40 V5 H-50Z', '#6a707c', 1.3)}${C(-14, 0, 2.2, '#8a909c', 1)}
      ${line('M-68 -5.4 H-13', OL, 3.4)}${line('M-68 -5.4 H-13', '#9a7444', 1.7)}${P('M-76 -5.4 L-67 -9.2 L-67 -1.6Z', ST, 1.1)}
      ${P('M-14 -5.4 L-21 -10 L-23 -9.4 L-19 -5.4 L-23 -1.4 L-21 -0.8Z', '#c83a2a', .9)}`,
    /* Ghul-Hackbeil: Knochengriff (zwei Hände übereinander, untere Hand bei (0,0), obere bei EA2_GRIP.cleaver.f), grobes Blatt mit Schneide nach -x */
    cleaver:() => `${D}${P('M-2.8 12 Q-6 16 -3 19 Q0 21 3 19 Q6 16 2.8 12 L3 -28 H-3Z', BO, 1.6)}${line('M1.4 8 V-24', '#b4a47e', 1, .7)}
      ${P('M-3.4 -5 H3.4 V-21 H-3.4Z', LE, 1.2)}${line('M-3.2 -7.6 L3.2 -9.6 M-3.2 -11.6 L3.2 -13.6 M-3.2 -15.6 L3.2 -17.6', '#2a160a', .9, .7)}
      ${P('M5 -26 L5 -72 Q-4 -79 -16 -76 Q-24 -74 -27 -70 L-25 -64 L-28 -58 L-25 -51 L-28 -44 L-25 -36 L-27 -30 Q-12 -24 5 -26Z', 'url(#ea2CleaverG)', 2)}
      ${EA2.shade('M5 -26 L5 -72 Q1 -75 -3 -76 L-2 -30 Q2 -27 5 -26Z', '#2a2a34', .35)}
      ${P('M-27 -70 L-25 -64 L-28 -58 L-25 -51 L-28 -44 L-25 -36 L-27 -30 L-22 -31 L-20 -37 L-23 -44 L-20 -51 L-23 -58 L-20 -64 L-22 -71Z', '#dfe4ea', 0, ' opacity=".9"') + P('M5 -26 L5 -72 Q-4 -79 -16 -76 Q-24 -74 -27 -70 L-25 -64 L-28 -58 L-25 -51 L-28 -44 L-25 -36 L-27 -30 Q-12 -24 5 -26Z', 'none', '#140d0a', 2)}
      ${C(-6, -64, 3.4, '#1a1214', 1.4)}${P('M-27 -44 L-25 -36 L-27 -30 Q-22 -29 -18 -28 Q-21 -34 -19 -40 Q-23 -40 -27 -44Z', '#8a1a1a', 0, ' opacity=".85"')}
      ${C(-20, -46, 1.4, '#8a1a1a', 0)}${line('M-12 -50 l4 3 M-8 -40 l3 -2', '#3a3a44', 1, .55)}${hl('M-18 -72 Q-10 -75 -2 -73', .3, .9)}
      ${P('M-5 -24 H5 V-30 H-5Z', '#5a5a66', 1.3)}${C(0, 19, 3.6, BO, 1.4)}`,
    staffDew:() => `${D}${shaft(-56, 14)}${P('M-4 -58 Q0 -54 4 -58 L3 -52 H-3Z', GO, 1.1)}
      <defs>${EA2.rg('ea2Dew', '#f2fcff', '#3a9ad8', .4, .55)}</defs><ellipse cx="0" cy="-64" rx="12" ry="14" fill="#8ad8ff" opacity=".2"/>
      ${P('M0 -80 Q-11 -64 -7 -58 Q0 -51 7 -58 Q11 -64 0 -80Z', 'url(#ea2Dew)', 1.5)}${hl('M-3.4 -66 Q-4.4 -61 -1.6 -59', .5, 1)}`,
    staffLeaf:() => `${D}${P('M-2 14 Q-6 -20 -2 -56 L2 -56 Q-2 -20 2.4 14Z', W, 1.4)}
      ${EA2.leaf(0, -55, -118, 1.15, '#6ac84a', '#2a6a1a')}${EA2.leaf(0, -55, -58, 1.05, '#5ab43e', '#2a6a1a')}${EA2.leaf(-1, -40, -160, .7, '#7ad85a', '#2a6a1a')}`,
    staffSkull:() => `${D}${shaft(-54, 14, WD)}${P('M-9 -64 Q-9 -74 0 -74 Q9 -74 9 -64 Q9 -58 5 -56 V-52 H-5 V-56 Q-9 -58 -9 -64Z', BO, 1.5)}
      ${E(-3.4, -64, 2.5, 2.8, '#1a0a0a', 0)}${E(3.4, -64, 2.5, 2.8, '#1a0a0a', 0)}${line('M-2.4 -53 V-56 M0 -53 V-56 M2.4 -53 V-56', '#6a604c', .8)}${hl('M-6 -68 Q-5 -72 -1 -72.6', .45, .9)}`,
    staffOrb:(o = '#7ad8ff') => { const [id, d] = orbDefs(o); return `${D}${d}${shaft(-52, 14, W)}${P('M-7 -54 Q0 -49 7 -54 L8 -61 L4 -57 L0 -60 L-4 -57 L-8 -61Z', GO, 1.2)}
      <circle cx="0" cy="-66" r="15" fill="${o}" opacity=".2"/>${C(0, -66, 9, `url(#${id})`, 1.5)}${hl('M-5 -68 Q-4 -72 -.6 -72.8', .55, 1)}`; },
    staffRune:() => `${D}${shaft(-52, 14)}${P('M0 -78 L11 -64 L0 -50 L-11 -64Z', SN, 1.6)}${P('M0 -78 L11 -64 L0 -64Z', '#c8c8d2', 0, ' opacity=".35"') + P('M0 -78 L11 -64 L0 -50 L-11 -64Z', 'none', '#140d0a', 1.6)}
      ${line('M-3.6 -69 L3.6 -59 M3.6 -69 L-3.6 -59', '#5ad8ff', 2)}<circle cx="0" cy="-64" r="7" fill="#5ad8ff" opacity=".18"/>`,
    wand:() => `${D}${shaft(-30, 10, WD, 3.4)}${P('M0 -44 L3.2 -36.6 L11 -35.6 L5 -30.4 L6.6 -22.6 L0 -26.4 L-6.6 -22.6 L-5 -30.4 L-11 -35.6 L-3.2 -36.6Z', '#c88aff', 1.3)}
      <circle cx="0" cy="-32" r="12" fill="#c88aff" opacity=".18"/>${hl('M-2 -38 L0 -41', .5, .9)}`,
    totem:() => `${D}${shaft(-40, 14)}${P('M-9 -64 H9 Q10 -52 9 -38 H-9 Q-10 -52 -9 -64Z', W, 1.6)}${P('M-11 -66 L0 -72 L11 -66 L9 -62 H-9Z', '#c83a2a', 1.2)}
      ${C(-3.6, -55, 2.3, '#ffd23a', 1)}${C(3.6, -55, 2.3, '#ffd23a', 1)}${P('M-5 -47 H5 L3 -43 H-3Z', '#2a160a', 1)}
      ${P('M9 -56 L16 -52 L9 -48Z', '#6ac84a', 1)}${P('M-9 -56 L-16 -52 L-9 -48Z', '#6ac84a', 1)}${line('M-6 -40 H6', '#3a220e', 1.2)}`,
    scepter:() => `${D}${shaft(-46, 12, GO, 4)}${C(0, -54, 8, '#d8304a', 1.6)}${P('M-8 -60 L-10 -68 L-4 -62 L0 -70 L4 -62 L10 -68 L8 -60Z', GO, 1.2)}`,
    boulder:() => `${D}${P('M-19 -26 Q-24 -46 -5 -53 Q16 -56 21 -37 Q24 -18 5 -13 Q-15 -11 -19 -26Z', SN, 2.2)}
      ${EA2.shade('M-17 -22 Q-8 -14 5 -15 Q20 -19 21 -34 Q14 -22 2 -22 Q-9 -20 -17 -22Z', '#3a3a44', .5)}${line('M-9 -42 l6 5 l-2 6 M6 -31 l7 -3', '#3a3a44', 1.4)}${hl('M-12 -44 Q-6 -50 4 -50', .3, 1)}`,
    chalice:() => `${D}${P('M-10 -24 Q-10 -9 0 -6 Q10 -9 10 -24Z', GO, 1.5)}${E(0, -24, 10, 3.2, '#a8121e', 1.3)}${E(-2, -24.6, 4, 1, '#ff5a6a', 0, ' opacity=".5"')}
      ${P('M-1.8 -6 H1.8 V3 H-1.8Z', GO, 1.1)}${P('M-7 3 H7 L6 6.6 H-6Z', GO, 1.2)}${hl('M-7 -20 Q-6.6 -13 -3 -10', .4, .9)}${C(0, -15, 1.8, '#3ac8e8', .8)}`,
    lantern:(o = '#ffd23a') => `${D}${line('M0 -44 v10', OL, 2.4)}${C(0, -46, 3, 'none', 1.6)}<circle cx="0" cy="-22" r="17" fill="${o}" opacity=".2"/>
      ${P('M-9 -34 H9 L7 -10 H-7Z', o, 1.6, ' fill-opacity=".9"')}${E(0, -22, 4, 7, '#fff', 0, ' opacity=".55"')}${P('M-11 -36 H11 L9 -32 H-9Z', '#3a3a42', 1.3)}${P('M-9 -11 H9 L10 -7 H-10Z', '#3a3a42', 1.3)}
      ${line('M-4 -32 L-3 -11 M4 -32 L3 -11', '#3a3a42', 1.3)}`,
    book:() => `${D}<circle cx="0" cy="-34" r="9" fill="#5aff9a" opacity=".22"/>${C(0, -34, 3.4, '#b8ffd0', 0, ' opacity=".8"')}
      ${P('M-17 -26 Q-8 -31 0 -26 Q8 -31 17 -26 L17 -7 Q8 -12 0 -7 Q-8 -12 -17 -7Z', '#2a4a32', 1.5)}${P('M-15 -24.6 Q-7.6 -28 -1 -24.6 V-9.6 Q-7.6 -13 -15 -9.6Z', '#efe6cc', .9)}
      ${P('M1 -24.6 Q7.6 -28 15 -24.6 V-9.6 Q7.6 -13 1 -9.6Z', '#e2d6b8', .9)}${line('M-12 -20 H-4 M-12 -16.4 H-5 M4 -20 H12 M4 -16.4 H11', '#5a8a6a', .9, .8)}`,
    claws:() => `${D}${['M-2 0 Q-14 -8 -17 -21', 'M2 -2 Q-6 -15 -4 -28', 'M6 -2 Q4 -17 11 -25'].map(d => EA2.limb(d, 2.4, '#ece2cc')).join('')}`,
    shieldBark:() => `${D}${E(0, 0, 18.5, 22.5, W, 2.2)}${EA2.shade('M6 -20 Q20 -10 16 10 Q10 22 0 22.4 Q12 8 6 -20Z', '#3a220e', .4)}
      ${line('M-10 -15 Q-4 0 -10 15 M0 -21 V21 M10 -15 Q4 0 10 15', '#3a220e', 1.3, .55)}${C(0, 0, 5.4, '#5aa83a', 1.4)}${EA2.leaf(3, -2, -40, .6, '#7ad85a', '#2a6a1a')}${hl('M-13 -10 Q-10 -18 -3 -20', .3, 1)}`,
    shieldSpike:() => `${D}${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M-3.4 -16 Q0 -30 3.4 -16Z" transform="rotate(${a})" fill="#ece0b4" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`).join('')}
      ${C(0, 0, 18, '#4a7a2a', 2.2)}${C(0, 0, 13, 'none', 0, ` stroke="#2c5a1c" stroke-width="2"`)}${C(0, 0, 6, '#ece0b4', 1.4)}${hl('M-12 -8 Q-8 -14 -2 -15', .3, 1)}`,
    shieldRound:() => `${D}${C(0, 0, 19.5, W, 2.4)}${C(0, 0, 15, 'none', 0, ` stroke="${OL}" stroke-width="3.6"`)}${C(0, 0, 15, 'none', 0, ` stroke="url(#ea2Gold)" stroke-width="2"`)}
      ${line('M-8 -12 V12 M0 -15 V15 M8 -12 V12', '#4a2c12', 1, .5)}${C(0, 0, 5.4, ST, 1.4)}${hl('M-14 -6 Q-11 -13 -5 -16', .3, 1)}`,
    shieldTomb:() => `${D}${P('M-16.5 24 L-16.5 -12 Q-16.5 -29 0 -29 Q16.5 -29 16.5 -12 L16.5 24Z', 'url(#ea2Stone)', 2.2)}
      ${EA2.shade('M8 -25 Q16 -18 16 -10 L16 24 H6 Z', '#3a3a44', .35)}${P('M-2.2 -20 H2.2 V-11 H8 V-7 H2.2 V8 H-2.2 V-7 H-8 V-11 H-2.2Z', '#4a4a54', 1)}
      ${line('M-11 15 Q-4 10 3 16 Q6 18 10 15', '#5a8a3a', 2.2)}${hl('M-12 -12 Q-11 -22 -3 -25', .3, 1)}`,
    shieldSlab:() => `${D}${P('M-18 -27 L16 -31 L21 26 L-16 29Z', 'url(#ea2Stone)', 2.2)}${EA2.shade('M6 -30 L16 -31 L21 26 L10 27Z', '#2a2a34', .35)}
      ${line('M-8 -15 L2 -1 L-4 14 M8 -21 L10 4', '#2a2a32', 1.4)}${hl('M-14 -22 L4 -25', .3, 1)}`,
    shieldTower:() => `${D}${P('M-15.5 -30 H15.5 V22 Q0 32 -15.5 22Z', ST, 2.2)}${P('M-11 -26 H11 V19 Q0 27 -11 19Z', 'none', 0, ` stroke="url(#ea2Gold)" stroke-width="2.2"`)}
      ${P('M0 -15 L8 0 L0 15 L-8 0Z', '#c8742a', 1.3)}${EA2.shade('M5 -30 H15.5 V22 Q10 26 5 27Z', '#3a4050', .25)}${hl('M-12 -22 V8', .3, 1)}`,
  };
  return W_;
})();

/* Zweihandwaffen: Lage der vorderen Hand im Waffen-Koordinatensystem (hintere Hand = Ursprung), ax = Richtung des Griffs für die Faust.
   Körper, die P.two kennen, legen beide Hände an die Waffe (B.two = {at, rot, s}); die Fäuste liegen gleich über dem Griff. */
const EA2_GRIP = {crossbow:{f:[-26, 0], ax:90}, cleaver:{f:[0, -15], ax:0}};
EA2.grip2 = (w, at, rot, s = 1) => { const g = EA2_GRIP[w], r = rot * Math.PI / 180, [x, y] = g.f;
  return {b:at, f:[at[0] + s * (x * Math.cos(r) - y * Math.sin(r)), at[1] + s * (x * Math.sin(r) + y * Math.cos(r))]}; };
/* Faust um einen Griff (Finger quer zum Griff), claw = Krallenspitzen */
EA2.fist = (at, rot, col, s = 1, claw) => `<g transform="translate(${EA2.n(at[0])} ${EA2.n(at[1])}) rotate(${EA2.n(rot)}) scale(${s})">` +
  `${EA2.P('M-5.4 -4 Q0 -5.6 5.4 -4 Q7 0 5.4 4 Q0 5.6 -5.4 4 Q-7 0 -5.4 -4Z', col, 1.5)}${EA2.line('M-4.8 -1.3 H4.8 M-4.8 1.5 H4.8', EA2.OL, .9, .6)}` +
  (claw ? `${EA2.P('M-6.4 -2.6 L-9.6 -1.4 L-6.4 -.2Z M-6.4 .8 L-9.6 2 L-6.4 3.2Z', '#ece2cc', .8)}` : '') + `</g>`;

/* 06.12. (enemyfx.js): Arm/Waffe als eigene Gruppe mit Drehpunkt p (Figur-Koordinaten) – .ewf vorn, .ewb hinten, .edp Todes-Teil.
   Ohne Transform sieht die Figur unverändert aus; die Angriffs-Animation bewegt nur diese Gruppen. */
EA2.grp = (cls, s, p) => p ? `<g class="${cls}" style="transform-origin:${EA2.n(p[0])}px ${EA2.n(p[1])}px">${s}</g>` : `<g class="${cls}">${s}</g>`;
/* Gegnerbild aus art-Daten (gleiche Daten wie enemyArt) */
function enemyArt2(art){
  if(!art || (!EA2_BODY[art.body] && !BODY[art.body])){                 // Körper ohne Figur (z. B. Event-Wilderer, Khepri-Boss): fertiges Bild des Gegners, sonst leeres Bild – nie ein Wurf
    const sk = art && art._k && typeof SVG !== 'undefined' && SVG['b_' + art._k];
    return sk || '<svg width="124" height="150" viewBox="-2 -12 124 162"></svg>'; }
  const base = EPAL[art.pal] || EPAL.oak, body = EA2_BODY[art.body], WP = k => EA2_WPN[k] || WPN[k];
  const Pl = {...base, id:'ea2' + (art.pal || 'oak') + '_' + art.body, two:EA2_GRIP[art.weapon] && !art.off ? art.weapon : ''};
  const B = body ? body(Pl) : BODY[art.body](base), sc = art.scale || 1;
  const w = art.weapon, o = art.off;
  const place = (k, at, rot, flip, c = 'eww') => `<g class="${c}" transform="translate(${at[0]} ${at[1]}) rotate(${rot})${flip ? ' scale(-1 1)' : ''}">${WP(k)(art.orb || art.glow)}</g>`;
  const GF = s => EA2.grp('ewf', s, B.pf || B.f), GB = s => EA2.grp('ewb', s, B.pb || B.b);
  let back = '', front = '';
  if(!B.noHands){
    if(w && B.two && Pl.two === w){                                     // Zweihandwaffe: beide Fäuste gleich über dem Griff
      const T2 = B.two, g = EA2.grip2(w, T2.at, T2.rot, T2.s || 1), fr = T2.rot + EA2_GRIP[w].ax, fs = T2.fs || 1;
      front += EA2.grp('ewf', `<g class="eww" transform="translate(${T2.at[0]} ${T2.at[1]}) rotate(${T2.rot}) scale(${T2.s || 1})">${WP(w)(art.orb || art.glow)}</g>` +
        EA2.fist(g.b, fr, T2.skinB || B.skin || T2.skin, fs, T2.claw) + EA2.fist(g.f, fr, T2.skin || B.skin, fs, T2.claw), B.pf || T2.at); }
    else if(w && TWIN[w]){                                                  // rechte Waffe = gespiegelte linke; beide vor dem Körper,
      const fist = (at, rot, flip) => B.skin ? `<g transform="translate(${at[0]} ${at[1]}) rotate(${rot})${flip ? ' scale(-1 1)' : ''}">` +   // Finger umgreifen den Stiel sichtbar
        `${EA2.P('M-5 -3.6 Q0 -5 5 -3.6 Q6.4 0 5 3.6 Q0 5 -5 3.6 Q-6.4 0 -5 -3.6Z', B.skin, 1.4)}${EA2.line('M-4.4 -1.2 H4.4 M-4.4 1.4 H4.4', EA2.OL, .9, .6)}</g>` : '';
      front += GB(place(w, B.b, 24, true, 'ewwb') + fist(B.b, 24, true)) + GF(place(w, B.f, -24) + fist(B.f, -24)); }
    else if(w && o){ back += GB(place(w, B.b, 18)); front += GF(place(o, [B.f[0] + 4, B.f[1] - 4], 0, false, 'ewo')); }
    else if(w){ front += GF(place(w, B.f, w === 'bow' || w === 'crossbow' ? 0 : -18)); }
    else if(o){ front += GF(place(o, [B.f[0] + 4, B.f[1] - 4], 0, false, 'ewo')); }
  }
  const crown = art.crown ? `<g transform="translate(${B.h[0]} ${B.h[1]})">${EA2.P('M-14 4 L-16 -12 L-7 -4 L0 -16 L7 -4 L16 -12 L14 4Z', '#ffcf3a', 1.5)}${EA2.C(0, -2, 2.6, '#d8304a', 1)}</g>` : '';
  const W = Math.round(124 * sc), H = Math.round(150 * sc);
  return `<svg width="${W}" height="${H}" viewBox="-2 -12 124 162" overflow="visible">${B.back || ''}${back}${B.svg}${B.hands || ''}${front}${crown}</svg>`;
}
