/* === Celestial Mage (intern celestial) – ENTWURF, noch NICHT im Build eingehängt ===
   Lichtform: engelsgleicher Magier, langes silberweißes Haar, goldener Strahlenkranz mit Kristallkrone, weiß-goldene Robe, helle Federflügel,
   goldener Stab mit Kristall und Lichtschleife. Wrathform (m2Wrath): dieselbe Figur gefallen – Hörner, rot glühende Augen, dunkle Robe mit roten Runen,
   verbrannte schwarz-rote Flügel mit Glut, dorniger Stab mit Feuer, zerbrochener Strahlenkranz. Gleiche Silhouette und Haltung in beiden Formen.
   Modelle: SPEC_ART.celestial / SPEC_ART.celestial_wrath (Umschaltung wie bisher über artKey in updateUnit), Übergang c4SwapFx.
   Ruhe-Moment: Licht = Flügel öffnen sich sanft, Stabkristall leuchtet, Lichtfunken; Wrath = Flügel zucken, Glut stiebt, Runen pulsieren.
   Tod: Höllenportal öffnet sich, Hände und Ketten ziehen die Figur hinab (Lichtform wehrt sich mit Licht), Portal schließt sich, eine Feder bleibt liegen.
   Braucht A3 (art3/lib.js) und a3-Helfer (art3/anim.js). */
const C4 = (() => {
  const OL = '#1a1220';
  /* Feder als Blatt: Wurzel (x,y), Winkel in Grad, Länge, halbe Breite; rag = ausgefranste Spitze (Wrath) */
  const leaf = (x, y, a, L, w, rag) => { const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx, P = (t, s) => `${(x + dx * L * t + nx * w * s).toFixed(1)} ${(y + dy * L * t + ny * w * s).toFixed(1)}`;
    return rag ? `M${P(0, 0)} C${P(.3, 1)} ${P(.75, 1)} ${P(.95, .45)} L${P(.84, .05)} L${P(1, -.3)} C${P(.75, -1)} ${P(.3, -1)} ${P(0, 0)}Z`
               : `M${P(0, 0)} C${P(.3, 1)} ${P(.8, 1)} ${P(1, 0)} C${P(.8, -1)} ${P(.3, -1)} ${P(0, 0)}Z`; };
  const quill = (x, y, a, L) => { const r = a * Math.PI / 180; return `M${x.toFixed(1)} ${y.toFixed(1)} L${(x + Math.cos(r) * L * .82).toFixed(1)} ${(y + Math.sin(r) * L * .82).toFixed(1)}`; };
  /* Vorderkante des linken Flügels (Schulter → Spitze), Federn hängen daran */
  const S = [55, 80], C = [34, 40], T = [27, 17];
  const bez = u => { const v = 1 - u; return [v * v * S[0] + 2 * v * u * C[0] + u * u * T[0], v * v * S[1] + 2 * v * u * C[1] + u * u * T[1]]; };
  const N1 = 11, N2 = 9, LP = [28, 35, 41, 45, 46, 44, 40, 35, 29, 23, 17];
  const PRIM = LP.map((L, i) => [.12 + .88 * i / (N1 - 1), 96 + 70 * i / (N1 - 1), L]);
  const COV = [...Array(N2)].map((_, i) => { const u = .18 + .78 * i / (N2 - 1); return [u, 104 + 60 * i / (N2 - 1), 13 + 12 * Math.sin(Math.PI * (.25 + .6 * (1 - u)))]; });
  const tip = ([u, a, L]) => { const [x, y] = bez(u), r = a * Math.PI / 180; return [x + Math.cos(r) * L, y + Math.sin(r) * L]; };
  /* linker Flügel (Figurkoordinaten); der rechte ist gespiegelt */
  const wing = (p, w) => {
    const sil = `<path d="M${S[0]} ${S[1]} Q${C[0]} ${C[1]} ${T[0]} ${T[1]} L${PRIM.slice().reverse().map(f => tip(f).map(v => v.toFixed(1)).join(' ')).join(' L')} Z" fill="url(#${p}F2)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    const back = PRIM.map(([u, a, L], i) => { const [x, y] = bez(u); return `<path d="${leaf(x, y, a, L, 6.4, w && i % 2)}" fill="url(#${p}F2)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="${quill(x, y, a, L)}" stroke="${w ? '#ff6a2a' : '#d8b45a'}" stroke-width="${w ? .8 : .6}" opacity="${w ? .7 : .5}" fill="none"/>`; }).join('');
    const front = COV.map(([u, a, L], i) => { const [x, y] = bez(u); return `<path d="${leaf(x, y, a, L, 5.6, w && !(i % 2))}" fill="url(#${p}F1)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`; }).join('');
    const arm = `<path d="M${S[0]} ${S[1] + 2} Q${C[0] - 1} ${C[1] + 2} ${T[0]} ${T[1]} Q${C[0] + 6} ${C[1] - 4} ${S[0] + 4} ${S[1] - 6}Z" fill="url(#${p}F1)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`;
    const edge = `<path d="M${T[0] + 1} ${T[1] + 3} Q${C[0] + 3} ${C[1]} ${S[0] - 2} ${S[1] - 6}" stroke="${w ? '#ff7a2a' : '#fffaf0'}" stroke-width=".8" fill="none" opacity="${w ? .5 : .35}" stroke-linecap="round"/>`;
    const glow = w ? [PRIM[4], PRIM[8], PRIM[2]].map((f, i) => { const [x, y] = tip(f); return `<circle class="c4-wem c4-wem${i}" cx="${x.toFixed(1)}" cy="${(y - 2).toFixed(1)}" r="1.6" fill="#ffb03a"/>`; }).join('') : '';
    return `<g transform="translate(${S[0]} ${S[1]}) scale(.88) translate(${-S[0]} ${-S[1]})">${sil + back + front + arm + edge + glow}</g>`; };
  const tongue = (h, w, lean = 0) => `M${-w / 2} 0 C${-w * .62} ${-h * .3} ${lean - w * .34} ${-h * .55} ${lean} ${-h} C${lean + w * .14} ${-h * .62} ${w * .62} ${-h * .42} ${w / 2} 0 Q0 ${h * .08} ${-w / 2} 0Z`;
  /* einzelne Feder (für den Tod), Mittelpunkt = Kiel-Anfang */
  const feather = (w, p) => `<path d="${leaf(0, 0, -90, 15, 3.4, w)}" fill="${w ? '#2a0c0e' : '#fffaf0'}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/><path d="M0 2 L0 -12" stroke="${w ? '#ff6a2a' : '#d8b45a'}" stroke-width=".7"/>`;
  return {OL, leaf, wing, tongue, feather, bez, S};
})();

(() => {
const {sv, lg, shadow} = A3, {OL, tongue} = C4;
const mk = w => {
  const p = w ? 'c4w' : 'c4l';
  const K = {
    skin: w ? ['#ecc8b8', '#c89a8a'] : ['#fbe6d6', '#e8c4ae'], hair: w ? ['#e2d6da', '#7a6670'] : ['#ffffff', '#c4cad8'],
    coat: w ? ['#34181c', '#0e0608'] : ['#fffdf8', '#d8d2c4'], robe: w ? ['#4a1418', '#1a0809'] : ['#ffffff', '#e4e2ea'],
    trim: w ? ['#a8582a', '#4a1e10'] : ['#ffe9a0', '#b8862a'], f1: w ? ['#2a0c0e', '#6a1a10'] : ['#ffffff', '#ece2cc'], f2: w ? ['#1e0809', '#8a2210'] : ['#f6eedc', '#c8b48e'],
    brow: w ? '#3a2228' : '#c8ccd8', mouth: w ? '#6a2020' : '#b86a6a' };
  const defs = lg(p + 'Skin', ...K.skin) + lg(p + 'Hair', ...K.hair) + lg(p + 'Coat', ...K.coat) + lg(p + 'Robe', ...K.robe) + lg(p + 'Trim', ...K.trim) + lg(p + 'F1', ...K.f1) + lg(p + 'F2', ...K.f2) +
    lg(p + 'Shaft', w ? '#4a2a22' : '#fff0b0', w ? '#140808' : '#a8741a', false) + lg(p + 'Horn', '#4a3634', '#100808') +
    `<linearGradient id="${p}Cry" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${w ? '#ffd0a0' : '#ffffff'}"/><stop offset=".5" stop-color="${w ? '#ff4a1a' : '#d8f4ff'}"/><stop offset="1" stop-color="${w ? '#6a0a08' : '#8ac0e8'}"/></linearGradient>
     <radialGradient id="${p}Glow"><stop offset="0" stop-color="${w ? '#ff6a1a' : '#fff6c8'}" stop-opacity="${w ? .55 : .6}"/><stop offset="1" stop-color="${w ? '#ff3a0a' : '#ffe9a0'}" stop-opacity="0"/></radialGradient>
     <radialGradient id="${p}Eye"><stop offset="0" stop-color="${w ? '#fff0c0' : '#fffbe8'}"/><stop offset=".45" stop-color="${w ? '#ff3a1a' : '#ffd86a'}"/><stop offset="1" stop-color="${w ? '#ff1a0a' : '#ffd86a'}" stop-opacity="0"/></radialGradient>
     <radialGradient id="${p}F" cx=".5" cy=".85" r=".9"><stop offset="0" stop-color="#ffd23a"/><stop offset=".55" stop-color="#ff7a1a"/><stop offset="1" stop-color="#c8280e"/></radialGradient>
     <clipPath id="${p}Clip"><rect class="c4-cliprect" x="-20" y="-20" width="170" height="200"/></clipPath>`;
  /* ---------- Flügel ---------- */
  const wings = `<g class="c4-wingL">${C4.wing(p, w)}</g><g class="c4-wingR"><g transform="translate(124 0) scale(-1 1)">${C4.wing(p, w)}</g></g>`;
  /* ---------- Strahlenkranz hinter dem Kopf ---------- */
  const halo = w
    ? `<g class="c4-halo" transform="rotate(9 62 46)"><path d="M44 50 A19 19 0 0 1 52 31 M57 28.4 A19 19 0 0 1 75 31 M79 37 A19 19 0 0 1 80 54" stroke="${OL}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
        <path d="M44 50 A19 19 0 0 1 52 31 M57 28.4 A19 19 0 0 1 75 31 M79 37 A19 19 0 0 1 80 54" stroke="#7a1a10" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path class="c4-hglow" d="M44 50 A19 19 0 0 1 52 31 M57 28.4 A19 19 0 0 1 75 31 M79 37 A19 19 0 0 1 80 54" stroke="#ff5a1a" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".8"/></g>`
    : `<g class="c4-halo"><circle cx="62" cy="47" r="22" fill="url(#${p}Glow)" opacity=".7"/>
        ${[...Array(12)].map((_, i) => { const a = (i * 30 - 90) * Math.PI / 180, r0 = 20.5, r1 = i % 2 ? 24 : 27; return `<path d="M${(62 + Math.cos(a) * r0).toFixed(1)} ${(47 + Math.sin(a) * r0).toFixed(1)} L${(62 + Math.cos(a) * r1).toFixed(1)} ${(47 + Math.sin(a) * r1).toFixed(1)}" stroke="#e8c05a" stroke-width="${i % 2 ? 1 : 1.5}" stroke-linecap="round" opacity=".75"/>`; }).join('')}
        <circle cx="62" cy="47" r="19" fill="none" stroke="${OL}" stroke-width="4.4"/><circle cx="62" cy="47" r="19" fill="none" stroke="url(#${p}Trim)" stroke-width="2.4"/>
        <path d="M47 38 A17.6 17.6 0 0 1 55 30.6" stroke="#fffbe8" stroke-width=".8" fill="none" opacity=".45" stroke-linecap="round"/></g>`;
  /* ---------- Haar hinten (fällt über die Schultern) ---------- */
  const hairB = `<g class="c4-hairB"><path d="M50 48 Q41 58 41.5 78 Q42 94 37.5 106 Q44 105 48 99 Q50 108 54 110 Q53 96 53.5 84 L53 60Z M74 48 Q83 58 82.5 78 Q82 94 86.5 106 Q80 105 76 99 Q74 108 70 110 Q71 96 70.5 84 L71 60Z" fill="url(#${p}Hair)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M44.5 70 Q45 88 41.5 101 M48.6 82 Q49 96 51.4 106 M79.5 70 Q79 88 82.5 101 M75.4 82 Q75 96 72.6 106" stroke="${w ? '#5a4650' : '#aab0c4'}" stroke-width=".8" fill="none" opacity=".7"/></g>`;
  /* ---------- Robe ---------- */
  const coat = `<path d="M50 74 Q42 78 40 92 Q36 124 29 156 Q46 160.5 62 158.5 Q78 160.5 95 156 Q88 124 84 92 Q82 78 74 74Z" fill="url(#${p}Coat)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M41.5 96 Q38 126 32.5 152 M82.5 96 Q86 126 91.5 152" stroke="${w ? '#4a2228' : '#c8c0ae'}" stroke-width="1" fill="none" opacity=".8"/>`;
  const inner = `<path d="M56 76 Q54 112 49 157.6 L75 157.6 Q70 112 68 76Z" fill="url(#${p}Robe)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M58 106 Q57 132 55 156 M66 106 Q67 132 69 156" stroke="${w ? '#2a0a0c' : '#d4d2de'}" stroke-width=".9" fill="none" opacity=".8"/>`;
  const trimP = 'M56 76 Q54 112 49.2 157 M68 76 Q70 112 74.8 157';
  const trims = `<path d="${trimP}" stroke="${OL}" stroke-width="3.6" fill="none"/><path d="${trimP}" stroke="url(#${p}Trim)" stroke-width="2" fill="none"/>
    <path d="M29.4 155.2 Q46 159.6 62 157.6 Q78 159.6 94.6 155.2" stroke="${OL}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M29.4 155.2 Q46 159.6 62 157.6 Q78 159.6 94.6 155.2" stroke="url(#${p}Trim)" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
  /* Ornamente: Licht = goldene Sterne/Rauten, Wrath = rote Runen (pulsieren) */
  const RUNE = ['M-1.6 -2.6 V2.6 M-1.6 -1 L1.6 -2.6 M-1.6 .8 L1.6 -.8', 'M0 -2.8 V2.8 M-2 -1.2 L0 0 L2 -1.2', 'M-1.8 -2.6 L1.8 2.6 M1.8 -2.6 L-1.8 2.6 M-1.8 0 H1.8', 'M-1.6 2.6 V-2.6 L1.6 0 L-1.6 1'];
  const ornPts = [[62, 115, 1], [62, 127, 1.1], [61.6, 140, 1.2], [44.5, 120, .9], [79.5, 120, .9], [38.5, 142, .95], [85.5, 142, .95]];
  const orn = w ? `<g class="c4-runes">${ornPts.map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="${RUNE[i % 4]}" stroke="#ff4a1a" stroke-width="2.6" fill="none" opacity=".35" stroke-linecap="round"/><path d="${RUNE[i % 4]}" stroke="#ff8a4a" stroke-width="1" fill="none" stroke-linecap="round"/></g>`).join('')}</g>`
    : ornPts.map(([x, y, s], i) => `<path d="M${x} ${y - 3 * s} L${x + 2 * s} ${y} L${x} ${y + 3 * s} L${x - 2 * s} ${y}Z" fill="${i < 3 ? '#e8c05a' : '#d8b45a'}" stroke="#8a6214" stroke-width=".5" opacity="${i < 3 ? .95 : .7}"/>`).join('');
  const belt = `<path d="M50 99 Q62 102.4 74 99 L74.4 105 Q62 108.4 49.6 105Z" fill="url(#${p}Trim)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>
    <path class="c4-bgem" d="M62 98.6 L64.2 102.2 L67.8 103.4 L64.2 104.6 L62 108.2 L59.8 104.6 L56.2 103.4 L59.8 102.2Z" fill="url(#${p}Cry)" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`;
  /* Schultermantel + V-Kragen */
  const mantle = `<path d="M47 78 Q53 71 62 72.4 Q71 71 77 78 Q81 84 79 90 Q71 85.6 62 87.6 Q53 85.6 45 90 Q43 84 47 78Z" fill="url(#${p}Coat)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M45.6 88.6 Q53 84.4 62 86.4 Q71 84.4 78.4 88.6" stroke="url(#${p}Trim)" stroke-width="1.6" fill="none"/>
    <path d="M55 73.6 L62 86 L69 73.6" stroke="${OL}" stroke-width="3.2" fill="none" stroke-linejoin="round"/><path d="M55 73.6 L62 86 L69 73.6" stroke="url(#${p}Trim)" stroke-width="1.6" fill="none" stroke-linejoin="round"/>
    ${w ? `<path d="M47.4 78 L41 72 L46.6 74.4 L44.6 68.6 L50.4 75Z M76.6 78 L83 72 L77.4 74.4 L79.4 68.6 L73.6 75Z" fill="#2a1216" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M45 72.6 L48.6 75.6 M79 72.6 L75.4 75.6" stroke="#ff5a1a" stroke-width=".6" opacity=".7"/>`
       : `<path d="M50 77.4 Q55 74.6 59 75.6" stroke="#fffbe8" stroke-width=".8" fill="none" opacity=".5" stroke-linecap="round"/>`}`;
  /* ---------- Stab (linke Bildseite) ---------- */
  const staffHead = w
    ? `<g class="c4-shead"><circle cx="34" cy="22" r="12" fill="url(#${p}Glow)"/>
        <path d="M34 33 Q25 30 24.6 21 Q24.4 15 27 11 Q27 18 29.4 22 Q31 26 34 27 Q37 26 38.6 22 Q41 18 41 11 Q43.6 15 43.4 21 Q43 30 34 33Z" fill="url(#${p}Shaft)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M25.4 16 L22 14.6 L25 18.6Z M42.6 16 L46 14.6 L43 18.6Z M29 27.6 L26 29.6 L29.8 29.6Z M39 27.6 L42 29.6 L38.2 29.6Z" fill="#2a1414" stroke="${OL}" stroke-width=".8" stroke-linejoin="round"/>
        <g class="c4-crys"><path d="M34 12 L37.4 20 L34 27 L30.6 20Z" fill="url(#${p}Cry)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/></g>
        <g transform="translate(34 15)"><g class="c4-sfl"><path d="${tongue(14, 8.4, .8)}" fill="url(#${p}F)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="${tongue(8, 4.4, .4)}" transform="translate(0 -.4)" fill="#ffe27a"/></g></g></g>`
    : `<g class="c4-shead"><circle class="c4-sglow" cx="34" cy="20" r="12" fill="url(#${p}Glow)"/>
        <path class="c4-ribbon" d="M34 20 C46 9 50 27 37 26 C24 25 21 12 34 20 C40 24 44 30 40 33" stroke="#fff3c0" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".75" stroke-dasharray="7 3"/>
        <path d="M34 33 Q25 30 24.6 21 Q24.4 13 30 8.6 Q27 16 29.4 22 Q31 26 34 27 Q37 26 38.6 22 Q41 16 38 8.6 Q43.6 13 43.4 21 Q43 30 34 33Z" fill="url(#${p}Trim)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
        <g class="c4-crys"><path d="M34 9 L37.8 19 L34 28 L30.2 19Z" fill="url(#${p}Cry)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M32.6 15 L33.6 11.6" stroke="#fff" stroke-width=".8" opacity=".55" stroke-linecap="round"/></g></g>`;
  const shaft = w
    ? `<path d="M34 32 Q36 60 34.4 92 Q33 124 35.6 157" stroke="${OL}" stroke-width="4.6" fill="none" stroke-linecap="round"/><path d="M34 32 Q36 60 34.4 92 Q33 124 35.6 157" stroke="url(#${p}Shaft)" stroke-width="2.6" fill="none" stroke-linecap="round"/>
       <path d="M35 38 Q33 44 35.6 50 Q33.4 58 35.4 66 M34 118 Q36 126 34 134 Q36.4 142 34.6 150" stroke="#6a2a1a" stroke-width=".8" fill="none"/>
       <path d="M35.6 48 L39 45.4 L36 51Z M33 74 L29.6 72 L33 77.4Z M35 128 L38.6 126 L35.6 131.6Z" fill="#2a1414" stroke="${OL}" stroke-width=".8" stroke-linejoin="round"/>`
    : `<path d="M34 32 L35.6 157" stroke="${OL}" stroke-width="4.6" stroke-linecap="round"/><path d="M34 32 L35.6 157" stroke="url(#${p}Shaft)" stroke-width="2.6" stroke-linecap="round"/>
       <path d="M31.6 40 H36.6 M32 128 H37" stroke="${OL}" stroke-width="3.2" stroke-linecap="round"/><path d="M31.6 40 H36.6 M32 128 H37" stroke="url(#${p}Trim)" stroke-width="1.6" stroke-linecap="round"/>`;
  /* linker Arm hält den Stab */
  const armL = `<g class="c4-armL"><path d="M52 79 Q44 80 41 90 Q38.6 98 31.6 109 Q38 115 46.4 107 Q48.4 98 53 91Z" fill="url(#${p}Coat)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M31.6 109 Q38 115 46.4 107" stroke="url(#${p}Trim)" stroke-width="1.6" fill="none"/><path d="M48 84 Q43.4 88 42 95" stroke="${w ? '#4a2228' : '#fffbe8'}" stroke-width=".9" fill="none" opacity=".6"/>
    <ellipse cx="36.4" cy="104.4" rx="4" ry="3.8" fill="url(#${p}Skin)" stroke="${OL}" stroke-width="1.2"/><path d="M33.4 103.4 Q36 102.2 39 103.4 M33.6 105.8 Q36 104.8 38.8 105.8" stroke="${K.skin[1]}" stroke-width=".7" fill="none"/></g>`;
  /* rechter Arm erhoben, offene Hand mit Licht-Orb bzw. Flamme */
  const orb = w
    ? `<g class="c4-orb"><circle cx="96" cy="76" r="9" fill="url(#${p}Glow)"/><g transform="translate(96 82)"><g class="c4-hfl"><path d="${tongue(15, 9, -.6)}" fill="url(#${p}F)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="${tongue(8.6, 4.6, -.4)}" transform="translate(0 -.4)" fill="#ffe27a"/></g></g></g>`
    : `<g class="c4-orb"><circle class="c4-oglow" cx="96" cy="77" r="10" fill="url(#${p}Glow)"/><circle cx="96" cy="77" r="3.8" fill="#fffbe8" stroke="#e8c05a" stroke-width="1"/>
       <path d="M96 70.4 L96.9 76.1 L102.6 77 L96.9 77.9 L96 83.6 L95.1 77.9 L89.4 77 L95.1 76.1Z" fill="#fff" opacity=".85"/></g>`;
  const armR = `<g class="c4-armR"><path d="M72 79 Q82 79 88 83.4 L95.6 88.6 Q96.6 95 91 97.6 Q86.6 97 84 93.6 Q79 91.6 72 92Z" fill="url(#${p}Coat)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M84.4 92.6 Q88 101 93.4 110.4 Q99.4 106 97.6 95.4 L95.6 88.6" fill="url(#${p}Coat)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M93.4 110.4 Q99.4 106 97.6 95.4" stroke="url(#${p}Trim)" stroke-width="1.5" fill="none"/>
    <path d="M76 81.6 Q83 82 87.6 85.6" stroke="${w ? '#4a2228' : '#fffbe8'}" stroke-width=".9" fill="none" opacity=".6"/>
    <path d="M91.6 89 Q93 84.6 96.4 85.4 L99.4 82.4 Q101 82.6 100.2 84.4 L98.4 86.6 L101.6 86 Q102.6 87 101 88 Q99.6 90.6 96.4 91.6 Q93 91.6 91.6 89Z" fill="url(#${p}Skin)" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
    ${orb}</g>`;
  /* ---------- Kopf ---------- */
  const eyes = w
    ? `<g class="c4-eyes">${[[56.4, 58.4, 1], [67.6, 58.4, -1]].map(([x, y]) => `<circle class="c4-eglow" cx="${x}" cy="${y}" r="4.6" fill="url(#${p}Eye)" opacity=".7"/>`).join('')}
        <path d="M53 58.6 Q56 56.4 59.4 58.4 Q56.4 60.2 53 58.6Z M71 58.6 Q68 56.4 64.6 58.4 Q67.6 60.2 71 58.6Z" fill="#ff5a2a" stroke="${OL}" stroke-width=".9"/>
        <circle cx="56.4" cy="58.3" r=".9" fill="#fff2c0"/><circle cx="67.6" cy="58.3" r=".9" fill="#fff2c0"/></g>
       <path d="M51.6 52.6 L59.6 56 M72.4 52.6 L64.4 56" stroke="${K.brow}" stroke-width="2.2" stroke-linecap="round"/>
       <path d="M53.6 61.4 Q56.4 62.4 59 61.4 M70.4 61.4 Q67.6 62.4 65 61.4" stroke="#8a4a4a" stroke-width=".6" fill="none" opacity=".7"/>
       <path d="M58.4 67.4 Q62 66.2 65.6 67.4" stroke="${K.mouth}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`
    : `<g class="c4-eyes">${[[56.2, 58.6], [67.8, 58.6]].map(([x, y]) => `<circle class="c4-eglow" cx="${x}" cy="${y}" r="4" fill="url(#${p}Eye)" opacity=".35"/>`).join('')}
        <path d="M53 58.6 Q56 56.6 59 58.6 Q56 60.4 53 58.6Z M65 58.6 Q68 56.6 71 58.6 Q68 60.4 65 58.6Z" fill="#fff" stroke="${OL}" stroke-width=".9"/>
        <circle cx="56.2" cy="58.5" r="1.5" fill="#e0a82a"/><circle cx="67.8" cy="58.5" r="1.5" fill="#e0a82a"/><circle cx="56.2" cy="58.5" r=".6" fill="${OL}"/><circle cx="67.8" cy="58.5" r=".6" fill="${OL}"/>
        <circle cx="56.8" cy="57.9" r=".45" fill="#fff"/><circle cx="68.4" cy="57.9" r=".45" fill="#fff"/></g>
       <path d="M52.6 54.6 Q55.8 53 59.2 54.8 M64.8 54.8 Q68.2 53 71.4 54.6" stroke="${K.brow}" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M52.6 54.6 Q55.8 53 59.2 54.8 M64.8 54.8 Q68.2 53 71.4 54.6" stroke="${OL}" stroke-width=".5" fill="none" opacity=".5"/>
       <path d="M58.6 66.6 Q62 68.6 65.4 66.6" stroke="${K.mouth}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
  const horns = w ? `<g class="c4-horns">${['', ' transform="translate(124 0) scale(-1 1)"'].map(t => `<g${t}><path d="M52.6 47.6 Q44 45 41.6 36.4 Q39.6 28 45.6 21.4 Q44.4 29 47 34.4 Q50 40.4 56.4 43.4Z" fill="url(#${p}Horn)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M45.4 40.6 L48.6 39 M43.6 35 L46.6 34 M43.4 29.6 L45.8 29.2" stroke="#6a4a46" stroke-width=".9" stroke-linecap="round"/><path d="M42.6 33 Q43 27 45.2 23.4" stroke="#ff6a2a" stroke-width=".6" fill="none" opacity=".55"/></g>`).join('')}</g>` : '';
  /* Krone: Licht = goldener Reif mit hellen Kristallen, Wrath = dunkles Eisen mit glühenden Splittern */
  const crown = `<g class="c4-crown"><path d="M50 47 Q62 42.4 74 47" stroke="${OL}" stroke-width="3.8" fill="none" stroke-linecap="round"/><path d="M50 47 Q62 42.4 74 47" stroke="url(#${p}${w ? 'Shaft' : 'Trim'})" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${[[62, 44.4, 1.15], [55.4, 45.4, .75], [68.6, 45.4, .75]].map(([x, y, s]) => `<path d="M${x} ${y - 9 * s} L${x + 2.6 * s} ${y - 3 * s} L${x} ${y + 1} L${x - 2.6 * s} ${y - 3 * s}Z" fill="url(#${p}Cry)" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`).join('')}
    ${w ? '' : '<path d="M61 37.6 L61.8 35" stroke="#fff" stroke-width=".7" opacity=".55" stroke-linecap="round"/>'}</g>`;
  const head = `<g class="c4-head">
    <path d="M57 68 L57 75 Q62 78 67 75 L67 68Z" fill="url(#${p}Skin)" stroke="${OL}" stroke-width="1.3"/>
    <ellipse cx="62" cy="57" rx="12.4" ry="14" fill="url(#${p}Skin)" stroke="${OL}" stroke-width="1.7"/>
    <path d="M51 63 Q52.6 68.6 57 71 M73 63 Q71.4 68.6 67 71" stroke="${K.skin[1]}" stroke-width=".8" fill="none" opacity=".7"/>
    ${eyes}
    <path d="M62 59.4 Q60.8 63.4 61.4 64.4 Q62.4 65 63.6 64.2" stroke="${K.skin[1]}" stroke-width="1" fill="none" stroke-linecap="round"/>
    <path d="M62 41.6 Q49 41.4 48.4 52.6 Q47.8 62 50 71 Q52.2 61 52.8 53.6 Q55.4 47.8 62 47.4 Q68.6 47.8 71.2 53.6 Q71.8 61 74 71 Q76.2 62 75.6 52.6 Q75 41.4 62 41.6Z" fill="url(#${p}Hair)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M62 42 V47" stroke="${OL}" stroke-width="1"/><path d="M57 44.4 Q52 47 50.6 56 M67 44.4 Q72 47 73.4 56" stroke="${w ? '#6a5660' : '#b4bacb'}" stroke-width=".8" fill="none" opacity=".7"/>
    ${w ? '' : '<path d="M56 43.4 Q53.4 44.4 52 46.6" stroke="#fff" stroke-width=".8" fill="none" opacity=".45" stroke-linecap="round"/>'}
    ${horns}${crown}</g>`;
  /* ---------- Dauer-Funkeln: Licht = Sternfunken, Wrath = aufsteigende Glut ---------- */
  const fx = w
    ? `<g class="c4-embers">${[[24, 96], [100, 104], [44, 62], [84, 58], [30, 136], [92, 132]].map(([x, y], i) => `<circle class="c4-em c4-em${i}" cx="${x}" cy="${y}" r="${i % 2 ? 1.2 : 1.5}" fill="${i % 3 ? '#ff8a2a' : '#ffd25a'}"/>`).join('')}</g>`
    : `<g class="c4-stars">${[[20, 86], [104, 98], [86, 40], [28, 132], [96, 140]].map(([x, y], i) => `<path class="c4-tw c4-tw${i}" d="M${x} ${y - 3} L${x + .8} ${y - .8} L${x + 3} ${y} L${x + .8} ${y + .8} L${x} ${y + 3} L${x - .8} ${y + .8} L${x - 3} ${y} L${x - .8} ${y - .8}Z" fill="#fffbe0"/>`).join('')}</g>`;
  const body = `${shadow(38)}
<g clip-path="url(#${p}Clip)"><g class="c4-fig">
${wings}
${halo}
<g class="c4-robe">${coat}${inner}${orn}${trims}${belt}</g>
${hairB}
${mantle}
<g class="c4-staff">${shaft}${staffHead}</g>
${armL}
${head}
${armR}
${fx}
</g></g>`;
  return sv(body, defs);
};
SPEC_ART.celestial = mk(false); SPEC_ART.celestial_wrath = mk(true);
try { SPEC_ART_BASE.celestial = SPEC_ART.celestial; } catch(e){}
try { delete ART_ANIM.celestial; } catch(e){}
})();

/* ---------- Formwechsel: altes Modell blendet aus, neues erscheint aus einem Licht- bzw. Feuerstoß ---------- */
function c4SwapFx(u, spr, old, toW){
  if(gxOff() || !old) return;
  const nu = spr.querySelector(':scope > svg'); if(!nu) return;
  old.style.cssText += ';position:absolute;left:0;right:0;margin:0 auto;bottom:0;pointer-events:none;z-index:2;animation:none';
  spr.appendChild(old);
  old.animate([{opacity:1, filter:'none'}, {opacity:1, filter:toW ? 'brightness(1.6) saturate(.6)' : 'brightness(.6)', offset:.4}, {opacity:0, filter:toW ? 'brightness(.4) sepia(1) saturate(4) hue-rotate(-30deg)' : 'brightness(2)'}], {duration:560, easing:'ease-in', fill:'forwards'});
  nu.animate([{opacity:0, filter:toW ? 'brightness(1.6) drop-shadow(0 0 8px #ff3a1a)' : 'brightness(1.9) drop-shadow(0 0 8px #fff2b0)'}, {opacity:0, offset:.3}, {opacity:1, filter:'none'}], {duration:760, easing:'ease-out'});
  setTimeout(() => old.remove(), 600);
  try {
    if(toW){ AX.ring(u, '#ff5a1a', 50, {at:'feet', dy:-6, s:2.2, dur:700}); AX.sparks(u, ['#ff5a1a', '#ffb040', '#ffd76a'], 12, {at:'feet', dy:-10, dir:-Math.PI / 2, spread:1.4, dist:70, sz:3.5, grav:-20, dur:1000}); }
    else { AX.ring(u, '#fff2b0', 50, {at:'top', dy:10, s:2.2, dur:800}); AX.sparks(u, ['#ffffff', '#fff2b0'], 8, {at:'top', dy:8, dist:40, sz:3, shape:'glint', dur:800}); }
    AUDIO.sfx('idle', {k:toW ? 'celFall' : 'celRise'});
  } catch(e){}
}
/* Modell bei Tod in Wrath behalten (artKey fällt beim Tod auf die Lichtform zurück) + Übergang beim Formwechsel */
{ const _uu = updateUnit; updateUnit = function(u){
    const el = u && u.spec === 'celestial' && u.el;
    if(!el) return _uu.apply(this, arguments);
    if(u.dead && el.dataset.art === 'celestial_wrath'){ el.dataset.art = 'celestial'; el.dataset.c4dw = '1'; }
    if(!u.dead && el.dataset.c4dw){ delete el.dataset.c4dw; el.dataset.art = ''; }
    const prev = el.dataset.art || '', spr = el.querySelector('.sprite'), old = spr && spr.querySelector(':scope > svg');
    const r = _uu.apply(this, arguments);
    const now = el.dataset.art || '';
    if(prev && now !== prev && /^celestial/.test(prev) && /^celestial/.test(now) && !u.dead && !FASTFWD) try { c4SwapFx(u, spr, old, now === 'celestial_wrath'); } catch(e){}
    return r; }; }
{ const _sd = syncDeath; syncDeath = function(u, el){
    if(u && u.spec === 'celestial' && u.dead && el && !el.dataset.death) DEATH_STYLE.celestial = el.dataset.c4dw ? 'a4celW' : 'a4celL';
    return _sd.apply(this, arguments); }; }

/* ---------- Ruhe-Moment ---------- */
IDLE.celestial = function(h){
  const W = m2Wrath(h), wL = a3Q(h, '.c4-wingL'), wR = a3Q(h, '.c4-wingR'), hd = a3Q(h, '.c4-shead'), cr = a3Q(h, '.c4-crys'); if(!wL || !wR) return null;
  const [sx, sy] = C4.S;
  if(!W){
    /* Licht: Flügel öffnen sich sanft, Stabkristall leuchtet auf, Lichtfunken steigen vom Stab und aus der Hand */
    const D = 3000, gl = a3Q(h, '.c4-sglow'), og = a3Q(h, '.c4-oglow');
    a3An(wL, sx, sy, [{transform:'none'}, {transform:'rotate(-7deg)', offset:.35}, {transform:'rotate(-7deg)', offset:.62}, {transform:'none'}], {duration:D, easing:'ease-in-out', composite:'add'});
    a3An(wR, 124 - sx, sy, [{transform:'none'}, {transform:'rotate(7deg)', offset:.35}, {transform:'rotate(7deg)', offset:.62}, {transform:'none'}], {duration:D, easing:'ease-in-out', composite:'add'});
    if(cr) cr.animate([{filter:'none'}, {filter:'brightness(1.35) drop-shadow(0 0 2px #fff6c8)', offset:.4}, {filter:'brightness(1.35) drop-shadow(0 0 2px #fff6c8)', offset:.6}, {filter:'none'}], D);
    if(gl) a3An(gl, 34, 20, [{transform:'none', opacity:1}, {transform:'scale(1.45)', opacity:1, offset:.45}, {transform:'none', opacity:1}], {duration:D, easing:'ease-in-out'});
    if(og) a3An(og, 96, 77, [{transform:'none'}, {transform:'scale(1.3)', offset:.5}, {transform:'none'}], {duration:D, easing:'ease-in-out'});
    a3Later(h, D * .35, () => { const p = a3Pos(h, 34, 18); AX.sparks(h, ['#fffbe8', '#fff0b0'], 5, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:2, dist:20, sz:2.6, shape:'glint', dur:900}); });
    a3Later(h, D * .5, () => { const p = a3Pos(h, 96, 76); AX.sparks(h, ['#fffbe8', '#ffe9a0'], 3, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:1.4, dist:16, sz:2.4, shape:'glint', dur:800}); });
    return 'celLight';
  }
  /* Wrath: Flügel zucken zweimal, Runen pulsieren rot, Glut stiebt aus Stabfeuer und Hand, Augen glühen auf */
  const D = 2200, rn = a3Q(h, '.c4-runes'), eyes = [...(a3Svg(h) || document).querySelectorAll('.c4-eglow')];
  const tw = s => [{transform:'none'}, {transform:`rotate(${-5 * s}deg)`, offset:.12}, {transform:`rotate(${-1 * s}deg)`, offset:.22}, {transform:`rotate(${-6 * s}deg)`, offset:.34}, {transform:'none', offset:.5}, {transform:'none'}];
  a3An(wL, sx, sy, tw(1), {duration:D, easing:'ease-out', composite:'add'}); a3An(wR, 124 - sx, sy, tw(-1), {duration:D, easing:'ease-out', composite:'add'});
  if(rn) rn.animate([{filter:'none'}, {filter:'brightness(1.8) drop-shadow(0 0 1.5px #ff3a1a)', offset:.3}, {filter:'brightness(1.1)', offset:.5}, {filter:'brightness(1.7) drop-shadow(0 0 1.5px #ff3a1a)', offset:.7}, {filter:'none'}], D);
  eyes.forEach(e => e.animate([{opacity:.7}, {opacity:1, offset:.3}, {opacity:1, offset:.6}, {opacity:.7}], D));
  if(hd) hd.animate([{filter:'none'}, {filter:'brightness(1.3)', offset:.3}, {filter:'none'}], D);
  a3Later(h, D * .12, () => { const p = a3Pos(h, 34, 8); AX.sparks(h, ['#ff5a1a', '#ffb040', '#ffd76a'], 7, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:1.2, dist:26, sz:2.6, grav:-10, dur:900}); });
  a3Later(h, D * .34, () => { const p = a3Pos(h, 96, 72); AX.sparks(h, ['#ff5a1a', '#ffb040'], 4, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:1.2, dist:18, sz:2.2, grav:-10, dur:800}); });
  return 'celEmber'; };

/* ---------- Tod: Höllenportal (beide Formen), Lichtform wehrt sich mit Licht ---------- */
{ const OL = C4.OL, D = 3.2, P = (x, y) => a3P(x, y), rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const PX = 75, PY = 166;                                                // Portal (Requisiten-Koordinaten); Clip-Kante der Figur liegt auf y 166
  /* Sinkweg der Figur (muss zu den @keyframes c4SinkL / c4SinkW in celestial.css passen): [Zeit s, dy] */
  const SINK = {L:[[0, 0], [.55, 0], [.75, -5], [1.05, -4], [1.2, 16], [1.45, 14], [1.7, 40], [2.2, 165]], W:[[0, 0], [.55, 0], [.8, 4], [1.05, 4], [1.2, 18], [1.45, 16], [1.7, 42], [2.2, 165]]};
  const grab = .72;                                                       // Hände/Ketten haben gepackt, ab hier folgen sie der Figur
  const follow = (S, pre) => { const pts = pre.concat(S.filter(([t]) => t > pre[pre.length - 1][0] + .01).map(([t, y]) => [t, y])); const kt = pts.map(([t]) => (t / D).toFixed(3)).concat(['1']), v = pts.map(([, y]) => `0 ${y}`).concat([`0 ${pts[pts.length - 1][1]}`]);
    return a3SmilT('translate', v.join(';'), D, 0, ` keyTimes="${kt.join(';')}"`); };
  const portal = (w, back) => {
    const rim = w ? '#ff3a0a' : '#ff5a1a', open = a3Smil('rx', '0;44;44;0;0', D, 0, ' keyTimes="0;.14;.7;.8;1" calcMode="spline" keySplines=".2 .7 .3 1;0 0 1 1;.6 0 .9 .4;0 0 1 1"'), openY = a3Smil('ry', '0;10;10;0;0', D, 0, ' keyTimes="0;.14;.7;.8;1" calcMode="spline" keySplines=".2 .7 .3 1;0 0 1 1;.6 0 .9 .4;0 0 1 1"');
    if(back) return `<ellipse cx="${PX}" cy="${PY}" rx="0" ry="0" fill="#0e0204">${open}${openY}</ellipse>
      <ellipse cx="${PX}" cy="${PY + 1}" rx="0" ry="0" fill="#ff3a0a" opacity=".45">${a3Smil('rx', '0;30;30;0;0', D, 0, ' keyTimes="0;.14;.7;.8;1"')}${a3Smil('ry', '0;6;6;0;0', D, 0, ' keyTimes="0;.14;.7;.8;1"')}<animate attributeName="opacity" values=".3;.6;.3" dur=".9s" repeatCount="indefinite"/></ellipse>
      <path d="M${PX - 44} ${PY} A44 10 0 0 1 ${PX + 44} ${PY}" stroke="${rim}" stroke-width="2.4" fill="none" opacity="0">${a3Smil('opacity', '0;1;1;0;0', D, 0, ' keyTimes="0;.14;.7;.78;1"')}${a3SmilT('scale', '0 0;1 1;1 1;0 0;0 0', D, 0, ' keyTimes="0;.14;.7;.8;1"')}</path>`;
    /* vordere Lippe: dunkler Rand + Glut, deckt die Clip-Kante ab */
    return `<g transform="translate(${PX} ${PY})"><g>${a3SmilT('scale', '0 0;1 1;1 1;0 0;0 0', D, 0, ' keyTimes="0;.14;.7;.8;1" calcMode="spline" keySplines=".2 .7 .3 1;0 0 1 1;.6 0 .9 .4;0 0 1 1"')}
      <path d="M-44 0 A44 10 0 0 0 44 0 L46 1 A46 12 0 0 1 -46 1Z" fill="#1a0406" stroke="${OL}" stroke-width="1.4"/>
      <path d="M-44 0 A44 10 0 0 0 44 0" stroke="${rim}" stroke-width="2.6" fill="none"><animate attributeName="stroke" values="${rim};#ffb03a;${rim}" dur=".8s" repeatCount="indefinite"/></path>
      ${[-36, -20, -6, 10, 24, 38].map((x, i) => { const y = Math.sqrt(Math.max(0, 1 - x * x / 1936)) * 10; return `<g transform="translate(${x} ${y.toFixed(1)})"><path class="c4-pfl" d="${C4.tongue(10 + (i % 3) * 4, 6, (i % 2 ? 1 : -1))}" fill="url(#c4dF)" opacity=".9"><animateTransform attributeName="transform" type="scale" values="1 .7;1 1.15;1 .8" dur="${(.5 + rnd(i, 1) * .3).toFixed(2)}s" repeatCount="indefinite"/></path></g>`; }).join('')}
    </g></g>`; };
  /* dämonische Hände aus dem Portal (reichen bis zur Hüfte) */
  const hand = (x, rot, s) => `<g transform="translate(${x} 150) rotate(${rot}) scale(${s})"><path d="M-6 40 L-6.4 2 Q-12 -2 -13 -9 L-10 -10 Q-8 -5 -5.6 -4 L-6.6 -18 Q-7 -23 -4.4 -23 Q-2.6 -23 -2.6 -18 L-2.4 -9 L-1.6 -22 Q-1.2 -26 1.2 -26 Q3.4 -25.6 3 -21 L2.4 -9 L4.2 -19 Q5 -22.6 7.2 -22 Q9 -21.2 8.2 -17 L6.6 -7 L8.6 -12 Q10 -14.6 11.6 -13.4 Q12.8 -12 11.4 -9 L7 4 L7 40Z" fill="#5a0c0c" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M-4.4 -23 L-3.6 -27 M1.2 -26 L1.8 -30 M7.2 -22 L8.4 -25.6 M11.6 -13.4 L13.6 -16 M-13 -9 L-15.4 -11" stroke="#ffb06a" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M-6 6 Q.5 2 7 6 M-5 14 V40 M5 14 V40" stroke="#ff5a1a" stroke-width=".8" fill="none" opacity=".55"/><path d="M-6.6 -18 Q-5 -14 -2.6 -18" stroke="#2a0404" stroke-width=".7" fill="none"/></g>`;
  const hands = w => `<g>${follow(SINK[w ? 'W' : 'L'], [[0, 60], [.32, 60], [grab, 0]])}${hand(58, -16, 1.15)}${hand(94, 14, 1.15)}${hand(76, 2, .9)}</g>`;
  /* Ketten vom Portal zur Hüfte */
  const chains = w => `<g opacity="0">${a3Smil('opacity', '0;1', .1, .5)}<g>${follow(SINK[w ? 'W' : 'L'], [[0, 50], [.5, 50], [grab + .05, 0]])}
    ${A3.chain([[50, 200], [64, 128]], 2.6, '#7a6a6a', '#1a0a0a')}${A3.chain([[104, 200], [86, 126]], 2.6, '#7a6a6a', '#1a0a0a')}</g></g>`;
  /* Licht wehrt sich: zwei Lichtstöße, dann zerbricht der Schild in Splitter */
  const [bx, by] = P(62, 104);
  const resist = `<circle cx="${bx}" cy="${by}" r="30" fill="none" stroke="#fff3c0" stroke-width="3" opacity="0">${a3Smil('opacity', '0;.85;.2;.85;0', .55, .58, ' keyTimes="0;.2;.5;.7;1"')}${a3Smil('r', '26;34;30;38;46', .55, .58)}</circle>
    <ellipse cx="${bx}" cy="${by}" rx="34" ry="52" fill="#fff6d0" opacity="0">${a3Smil('opacity', '0;.25;.1;.28;0', .55, .58)}</ellipse>
    ${[...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2, x = bx + Math.cos(a) * 30, y = by + Math.sin(a) * 44, dx = Math.cos(a) * 22, dy = Math.sin(a) * 18 + 14;
      return `<path d="M0 -3 L1.6 0 L0 3 L-1.6 0Z" fill="#fffbe0" stroke="#d8b45a" stroke-width=".5" opacity="0" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${a3Smil('opacity', '0;1;0', .55, 1.1)}${a3SmilT('translate', `${x.toFixed(1)} ${y.toFixed(1)};${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`, .55, 1.1)}</path>`; }).join('')}`;
  /* Wrath: Feuersäule aus dem Portal umhüllt die Figur */
  const pillar = [...Array(9)].map((_, i) => { const x = PX - 30 + i * 7.5, h = 34 + rnd(i, 2) * 40, b = .45 + rnd(i, 3) * .25;
    return `<g transform="translate(${x} ${PY + 2})"><path d="${C4.tongue(h, 10, (rnd(i, 4) - .5) * 8)}" fill="url(#c4dF)" opacity="0">${a3Smil('opacity', '0;.85;.7;0', 1.3, b.toFixed(2), ' keyTimes="0;.2;.7;1"')}${a3SmilT('scale', '1 .2;1 1.1;1 .9;1 .3', 1.3, b.toFixed(2))}</path></g>`; }).join('');
  /* Glut/Funken aus dem Portal */
  const sparks = [...Array(12)].map((_, i) => { const x = PX + (rnd(i, 5) - .5) * 70, b = .2 + rnd(i, 6) * 2, d = .8 + rnd(i, 7) * .5;
    return `<circle cx="${x.toFixed(1)}" cy="${PY - 2}" r="${(1 + rnd(i, 8)).toFixed(1)}" fill="${i % 3 ? '#ff8a2a' : '#ffd25a'}" opacity="0">${a3Smil('opacity', '0;1;0', d.toFixed(2), b.toFixed(2))}${a3SmilT('translate', `0 0;${((rnd(i, 9) - .5) * 20).toFixed(0)} -${(26 + rnd(i, 10) * 36).toFixed(0)}`, d.toFixed(2), b.toFixed(2))}</circle>`; }).join('');
  /* Feder löst sich vom Flügel, segelt herab, bleibt liegen (Licht: hell glimmend, Wrath: schwelend) */
  const feather = w => { const [fx, fy] = P(30, 46), gx = PX + 34, gy = PY + 2;
    return `<g opacity="0">${a3Smil('opacity', '0;1', .01, 1.25)}<g transform="translate(${fx} ${fy})">${a3SmilT('translate', `${fx} ${fy};${fx - 8} ${fy + 30};${fx + 14} ${fy + 62};${gx - 10} ${gy - 30};${gx} ${gy}`, 1.75, 1.25, ' keyTimes="0;.25;.55;.8;1" calcMode="spline" keySplines=".3 0 .7 1;.3 0 .7 1;.3 0 .7 1;.3 0 .5 1"')}
      <g>${a3SmilT('rotate', '0;-40;30;-30;-78', 1.75, 1.25, ' keyTimes="0;.25;.55;.8;1"')}${C4.feather(w)}</g></g></g>
      <ellipse cx="${gx - 4}" cy="${gy + 1}" rx="9" ry="2.6" fill="${w ? '#ff5a1a' : '#fff3c0'}" opacity="0" style="filter:blur(1.2px)">${a3Smil('opacity', '0;.5', .4, 3)}<animate attributeName="opacity" values=".5;.2;.5" dur="2.4s" begin="3.4s" repeatCount="indefinite"/></ellipse>
      ${w ? `<path d="M${gx - 6} ${gy - 3} Q${gx - 8} ${gy - 9} ${gx - 5} ${gy - 15}" stroke="#6a5a5a" stroke-width="1.4" fill="none" opacity="0" stroke-linecap="round">${a3Smil('opacity', '0;.5', .5, 3.1)}</path>` : ''}`; };
  /* Portal schließt: Rauch + kurzer Glutblitz */
  const close = `<ellipse cx="${PX}" cy="${PY}" rx="10" ry="3" fill="#ff6a1a" opacity="0">${a3Smil('opacity', '0;.8;0', .35, 2.5)}${a3Smil('rx', '30;4', .35, 2.5)}</ellipse>
    ${[0, 1, 2, 3].map(i => `<circle cx="${PX - 18 + i * 12}" cy="${PY - 2}" r="3" fill="#4a3a40" opacity="0">${a3Smil('r', '3;10', 1.1, 2.5 + i * .05)}${a3Smil('opacity', '0;.5;0', 1.1, 2.5 + i * .05, ' keyTimes="0;.2;1"')}${a3SmilT('translate', `0 0;${(i - 1.5) * 4} -20`, 1.1, 2.5 + i * .05)}</circle>`).join('')}`;
  const defs = `<defs><radialGradient id="c4dF" cx=".5" cy=".85" r=".9"><stop offset="0" stop-color="#ffd23a"/><stop offset=".55" stop-color="#ff6a1a"/><stop offset="1" stop-color="#c0200a"/></radialGradient>
    <clipPath id="c4dClip"><rect x="0" y="-20" width="150" height="${PY + 20}"/></clipPath></defs>`;
  const mkD = w => ({b:`<ellipse cx="${PX}" cy="${PY}" rx="40" ry="6" fill="#000" opacity=".35"><animate attributeName="opacity" values=".35;0" dur=".3s" begin=".1s" fill="freeze"/></ellipse>${defs}${portal(w, true)}`,
    f:`${defs}<g clip-path="url(#c4dClip)">${chains(w)}${hands(w)}${w ? pillar : ''}</g>${portal(w, false)}${w ? '' : resist}${sparks}${close}${feather(w)}`});
  DEATH_PROPS.a4celL = mkD(false); DEATH_PROPS.a4celW = mkD(true);
  DEATH_STYLE.celestial = 'a4celL';
}
