/* === 20.12. Geister neu (Entwurf): Moaning Wraith, Banshee, Phantom Shade – simpel und clean, EA2-System ===
   Ersetzt den gemeinsamen Tuchgeist (EA2_BODY.ghost, night.js) für diese drei Gegner durch je einen eigenen Körper:
     Moaning Wraith (Warlock, Wail/Soul Touch): eisblauer Klagegeist, Körper läuft in einen geschwungenen Schweif aus,
       traurige Brauen, langer O-Mund, Seelenflamme in der Brust, Fessel mit gerissener Kette am greifenden Arm.
     Banshee (Mage, Shriek/Keening): schlanke bleiche Frau, großes wehendes Haar als Silhouette, schreiender Mund,
       zwei Schallbögen vor dem Mund, Hand zum Schrei erhoben, langes ausgefranstes Gewand.
     Phantom Shade (Assassin, Phase/Intangible): dunkler Schatten mit Spitzkapuze, nach vorn geduckt, violette Schlitzaugen,
       Schattenklingen-Krallen, löst sich unten in Rauch auf, leicht versetzte violette Phasen-Kontur.
   Schnittstelle wie bisher: viewBox -2 -12 124 162 (über enemyArt2), Boden y=146, Blick nach links, fly:1 (Schweben über .flyer),
   ewf/ewb = Arme (Angriffs-Animation, Drehpunkt pf/pb), edp = Gesicht, noHands:1. Glanz sehr dezent (Regel 1b).
   Leerlauf: .flyer wie bisher + je ein ganz leichtes Eigenleben (nur transform/opacity): Schweif/Haar wiegen, Phasen-Kontur pulsiert.
   Eingehängt in ev2/c30.py direkt nach enemyart2.js. Angriffs-/Todes-Effekte: Einträge moaningwraith/banshee/shade in enemyfx.js.
*/
(() => {
const {OL, n, mix, lt, lg, rg, defs, P, C, E, limb, hl, shade, line, grp} = EA2;
const lgo = (id, st, vert = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="${vert ? 1 : 0}">${st.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const rgo = (id, st) => `<radialGradient id="${id}">${st.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
const U = (id, s) => `url(#${id}${s})`;
const shadowG = (cx, rx) => `<ellipse cx="${cx}" cy="146" rx="${rx}" ry="5" fill="#000" opacity=".3"/>`;
const idle = (cls, s, o) => `<g class="${cls}" style="transform-origin:${o[0]}px ${o[1]}px">${s}</g>`;
/* Leuchtauge: Schein + Mandel; dir = Neigung */
const gEye = (x, y, rot, col, rx = 4.6, ry = 3.4) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="${n(rx * 1.8)}" ry="${n(ry * 1.9)}" fill="${col}" opacity=".18"/>`
  + `<ellipse rx="${rx}" ry="${ry}" fill="${col}" stroke="${OL}" stroke-width="1.3"/><circle cx="${n(-rx * .35)}" cy="${n(-ry * .3)}" r=".9" fill="#fff" opacity=".85"/></g>`;

/* ---------- Moaning Wraith ---------- */
const wraith = Pl => { const id = Pl.id, m = Pl.m, dd = Pl.d, IR = '#5a6a7a', IRl = '#a4b2c2';
  const d = defs(lgo(id + 'b', [[0, lt(m, .35)], [.5, m], [.85, mix(m, dd, .35), .85], [1, mix(m, dd, .5), .55]])
    + lg(id + 'ar', lt(m, .2), mix(m, dd, .25), false) + lg(id + 'ab', mix(m, dd, .3), mix(m, dd, .5), false)
    + rgo(id + 'so', [[0, '#ffffff', .95], [.35, Pl.e, .7], [1, Pl.a, 0]]) + lg(id + 'ir', IRl, IR, false)
    + rgo(id + 'mo', [[0, '#1c2c44'], [1, '#070a14']]));
  /* Körper: runder Kopf, schmaler werdender Leib, Schweif schwingt nach rechts hinten aus */
  const BODY = 'M33 42 Q32 10 60 9 Q88 10 87 42 Q87 68 80 90 Q75 108 84 120 Q94 130 108 122 Q104 138 86 139 Q66 138 60 120 Q56 110 49 104 L44 110 L42 98 Q36 88 35 72 L29 76 L33 60 Q32 50 33 42Z';
  const tailShade = 'M77 16 Q87 26 87 42 Q87 68 80 90 Q75 108 84 120 Q94 130 108 122 Q104 138 86 139 Q72 134 70 118 Q66 100 76 80 Q84 50 77 16Z';
  const body = `<path d="${BODY}" fill="${U(id, 'b')}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`
    + shade(tailShade, dd, .28) + line('M46 70 Q48 86 52 98 M64 78 Q66 98 72 114', dd, 1.2, .35)
    + `<circle cx="58" cy="84" r="11" fill="${U(id, 'so')}"/>` + P('M58 90 Q53 88 54 83 Q55 79 58 76 Q58 80 60 81 Q62 79 62 77 Q65 82 63 87 Q61 90 58 90Z', '#eaffff', 1, ' opacity=".9"')
    + hl('M39 34 Q41 20 52 15', .3, 1.2);
  /* Gesicht: traurige Brauen (innen hoch), hängende Leuchtaugen, langer O-Mund */
  const face = E(48, 40, 8.6, 7.4, '#0e1828', 0, ' opacity=".85"') + E(72, 40, 8.6, 7.4, '#0e1828', 0, ' opacity=".85"')
    + gEye(48, 41, -14, Pl.e) + gEye(72, 41, 14, Pl.e)
    + line('M39 33 Q45 32 54 28 M81 33 Q75 32 66 28', OL, 2.2)
    + P('M54 60 Q53 51 60 51 Q67 51 66 60 Q66 72 60 73 Q54 72 54 60Z', U(id, 'mo'), 1.7)
    + line('M57 69 Q60 66.6 63 69', Pl.a, 1, .4);
  /* Arme: vorn langer Greifarm mit Geisterfingern + Fessel/Kette, hinten hängender Arm */
  const fingers = (x, y, col) => P(`M${x} ${y} Q${x - 7} ${y - 4} ${x - 12} ${y - 2} Q${x - 7} ${y} ${x - 4} ${y + 2} Q${x - 10} ${y + 3} ${x - 13} ${y + 7} Q${x - 6} ${y + 6} ${x - 2} ${y + 5} Q${x - 5} ${y + 9} ${x - 6} ${y + 13} Q${x} ${y + 9} ${x + 3} ${y + 5}Z`, col, 1.4);
  const link = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="3" ry="1.8" fill="none" stroke="${OL}" stroke-width="2.8"/><ellipse rx="3" ry="1.8" fill="none" stroke="${IRl}" stroke-width="1.1"/></g>`;
  const fArm = P('M39 56 Q27 58 19 68 Q15 73 18 77 Q28 72 39 73 Q43 64 39 56Z', U(id, 'ar'), 1.9) + fingers(18, 72, lt(m, .2))
    + P('M22 66.6 Q26 64.6 29 66 L30 73.6 Q26 75.4 23 74Z', U(id, 'ir'), 1.4) + link(26, 79, 80) + link(25, 85, 100) + P('M24.6 88.4 l2.2 2.4 l-3 .8Z', IR, 1);
  const bArm = P('M80 58 Q94 60 100 72 Q102 80 98 86 Q96 76 86 72Z', U(id, 'ab'), 1.9) + P('M98 86 Q95 92 92 94 Q95 90 95 86 Q93 90 89 90 Q92 86 93 82Z', mix(m, dd, .45), 1.2);
  const svg = `${d}${shadowG(64, 22)}`
    + grp('ewb', bArm, [82, 62]) + idle('ghw-tail', body, [60, 50]) + grp('edp', face, [60, 50]) + grp('ewf', fArm, [38, 64]);
  return {svg, f:[14, 74], b:[100, 84], h:[60, 8], fly:1, pf:[38, 64], pb:[82, 62], noHands:1}; };

/* ---------- Banshee ---------- */
const banshee = Pl => { const id = Pl.id, m = Pl.m, dd = Pl.d, HA = '#c4cff0', HD = '#7e8cba';
  const d = defs(lgo(id + 'g', [[0, '#f4f7ff'], [.45, m], [.85, mix(m, dd, .3), .85], [1, mix(m, dd, .45), .5]])
    + lgo(id + 'h', [[0, HA], [.6, HD, .95], [1, HD, .35]]) + lg(id + 'hf', '#e6ecff', HA) + lg(id + 'fc', '#ffffff', '#d6def4')
    + rgo(id + 'mo', [[0, '#2a2c4a'], [1, '#080812']]) + lg(id + 'ar', '#eef2ff', mix(m, dd, .2), false));
  /* Haar hinten: große Mähne, weht nach rechts hinten und nach unten aus */
  const hairB = P('M38 30 Q36 6 62 5 Q86 6 90 26 Q98 40 110 48 Q104 52 98 50 Q108 64 116 70 Q106 74 98 68 Q104 84 106 98 Q96 92 90 80 Q88 96 90 108 Q80 98 80 80 L70 60 L44 60 Q40 72 34 80 Q34 66 36 56 Q30 62 24 62 Q32 50 34 42 Q35 36 38 30Z', U(id, 'h'), 2.2)
    + line('M86 30 Q98 46 108 50 M86 42 Q98 58 112 68 M84 54 Q94 74 102 94 M80 62 Q84 80 88 100', HD, 1.2, .55);
  /* Gewand: schmal, unten weit, lange Fransen */
  const GOWN = 'M46 56 Q60 50 74 56 Q80 80 86 100 Q90 114 98 128 Q88 126 84 120 Q84 132 88 142 Q78 138 72 128 Q68 136 62 144 Q58 134 56 126 Q50 134 42 138 Q46 126 46 118 Q40 124 32 124 Q40 108 42 92 Q44 72 46 56Z';
  const gown = `<path d="${GOWN}" fill="${U(id, 'g')}" stroke="${OL}" stroke-width="2.3" stroke-linejoin="round"/>`
    + shade('M68 56 Q74 56 74 56 Q80 80 86 100 Q90 114 98 128 Q88 126 84 120 Q84 132 88 142 Q78 138 72 128 Q78 92 68 56Z', dd, .25)
    + line('M54 70 Q52 96 50 118 M64 72 Q66 100 68 124', dd, 1.1, .35);
  /* Gesicht: schmales Oval, dunkle schräge Augen, Schreimund; Haar vorn rahmt das Gesicht */
  const face = P('M45 32 Q45 14 60 13 Q75 14 75 32 Q75 48 60 56 Q45 48 45 32Z', U(id, 'fc'), 2)
    + gEye(52.6, 31, 12, Pl.e, 3.8, 2.6) + gEye(67.4, 31, -12, Pl.e, 3.8, 2.6)
    + line('M47 25.6 Q51 23.4 57 26.6 M73 25.6 Q69 23.4 63 26.6', OL, 1.8)
    + P('M56 41 Q56 37 60 37 Q64 37 64 41 Q64.4 50 60 52 Q55.6 50 56 41Z', U(id, 'mo'), 1.5)
    + P('M60 13 Q48 13 44 24 Q41 34 42 46 Q38 54 33 58 Q42 56 46 46 Q46 32 50 24 Q54 17 60 16Z', U(id, 'hf'), 1.4)
    + P('M60 13 Q72 13 76 24 Q79 34 78 44 Q80 50 84 54 Q76 52 74 44 Q74 30 70 22 Q66 17 60 16Z', U(id, 'hf'), 1.4)
    + hl('M50 18 Q54 15 58 15', .35, 1);
  /* Schallbögen vor dem Mund */
  const waves = line('M27 37 Q23 45 27 53 M19 32 Q13 45 19 58', '#e4ecff', 1.8, .55);
  /* Arme: vorn zum Schrei erhoben (offene Hand), hinten hängend hinter dem Gewand */
  const hand = (x, y, r, col) => `<g transform="translate(${x} ${y}) rotate(${r})">` + P('M0 -3 Q5 -4 7 -1 Q12 -4 16 -3 Q12 -1 8 1 Q13 2 16 5 Q11 5 7 3 Q8 7 8 10 Q4 7 2 4 Q-2 4 -2 0Z', col, 1.2) + `</g>`;
  const fArm = limb('M47 60 Q38 66 30 70', 5, U(id, 'ar')) + hand(29, 71, 160, '#eef2ff');
  const bArm = limb('M73 60 Q82 70 85 82', 4.4, mix(m, dd, .3)) + P('M82 81 Q88 80 88 86 Q87 92 84 94 Q85 88 82 86Z', mix(m, dd, .3), 1.2);
  const svg = `${d}${shadowG(62, 22)}` + idle('ghb-hair', hairB, [62, 20]) + grp('ewb', bArm, [73, 60]) + gown + grp('edp', face + waves, [60, 34]) + grp('ewf', fArm, [47, 60]);
  return {svg, f:[14, 70], b:[86, 92], h:[60, 4], fly:1, pf:[47, 60], pb:[73, 60], noHands:1}; };

/* ---------- Phantom Shade ---------- */
const shadeB = Pl => { const id = Pl.id, m = Pl.m, dd = Pl.d, VI = Pl.a2, VL = '#d8c8ff';
  const d = defs(lgo(id + 'b', [[0, lt(m, .14)], [.55, m], [.85, mix(m, dd, .4), .8], [1, dd, .2]])
    + lg(id + 'ar', lt(m, .1), mix(m, dd, .3), false) + lg(id + 'cl', '#e6dcff', VI)
    + rgo(id + 'sm', [[0, mix(m, VI, .25), .6], [.6, m, .25], [1, m, 0]]));
  /* Körper: Spitzkapuze (Spitze knickt nach hinten), nach vorn geduckt, unten Rauchzungen */
  const BODY = 'M30 58 Q28 34 42 20 Q56 8 76 6 Q90 4 100 10 Q90 12 86 20 Q92 34 90 56 Q90 78 94 96 Q97 108 102 116 Q92 114 86 108 Q86 120 90 130 Q78 126 72 114 Q68 124 60 130 Q58 118 56 110 Q48 118 38 120 Q44 108 42 96 Q34 100 26 98 Q34 86 33 74 Q30 66 30 58Z';
  const echo = `<path d="${BODY}" fill="none" stroke="${VI}" stroke-width="1.6" opacity=".5" transform="translate(6 -1)"/>`;
  const smoke = [[50, 128, 4], [80, 136, 3.6], [100, 126, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${n(r * 2.2)}" fill="${U(id, 'sm')}"/>`).join('');
  const body = `<path d="${BODY}" fill="${U(id, 'b')}" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`
    + shade('M80 18 Q92 34 90 56 Q90 78 94 96 Q97 108 102 116 Q92 114 86 108 Q86 120 90 130 Q78 126 72 114 Q84 70 80 18Z', dd, .35)
    + line('M33 74 Q33 86 26 98 M90 56 Q90 78 94 96 Q97 108 102 116', VI, 1, .45)
    + P('M40 44 Q40 28 56 26 Q70 26 74 38 Q72 52 56 54 Q42 52 40 44Z', '#08070e', 0, ' opacity=".85"') + hl('M38 40 Q40 26 52 18', .22, 1.1);
  /* Gesicht im Kapuzendunkel: schmale, schräge violette Schlitzaugen */
  const slit = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s} 1)"><ellipse rx="8" ry="5" fill="${VI}" opacity=".18"/>`
    + `<path d="M-6 -1.6 Q0 -2.4 5.4 2 Q0 2.4 -5 1.2Z" fill="${Pl.e}" stroke="${OL}" stroke-width="1.1"/></g>`;
  const face = slit(48.6, 40, 1) + slit(64.4, 40, -1);
  /* Arme: vorn Schattenklingen-Krallen, hinten kurzer Arm */
  const claw = (x, y, r, len) => `<g transform="translate(${x} ${y}) rotate(${r})">${P(`M0 -1.8 L${len} 0 L0 1.8Z`, U(id, 'cl'), 1.2)}</g>`;
  const fArm = P('M36 58 Q25 63 19 74 Q22 79 27 78 Q32 72 36 74 Q40 66 36 58Z', U(id, 'ar'), 1.9)
    + claw(20, 76, 152, 18) + claw(20, 77, 170, 20) + claw(21, 78, 190, 16);
  const bArm = P('M84 60 Q96 64 100 76 Q96 80 92 78 Q90 70 82 72Z', mix(m, dd, .4), 1.8) + claw(98, 78, 60, 10) + claw(97, 78, 84, 11);
  const svg = `${d}${shadowG(64, 24)}${smoke}` + idle('ghs-echo', echo, [64, 70]) + grp('ewb', bArm, [84, 64])
    + body + grp('edp', face, [56, 40]) + grp('ewf', fArm, [38, 66]);
  return {svg, f:[4, 76], b:[104, 82], h:[70, 6], fly:1, pf:[38, 66], pb:[84, 64], noHands:1}; };

/* ---------- Leerlauf (nur transform/opacity, sehr dezent) ---------- */
if(typeof document !== 'undefined' && !document.getElementById('ghIdleCss')){
  const st = document.createElement('style'); st.id = 'ghIdleCss';
  st.textContent = '@keyframes ghwTail{0%,100%{transform:skewX(0deg)}50%{transform:skewX(-3deg)}}'
    + '@keyframes ghbHair{0%,100%{transform:rotate(0deg)}50%{transform:rotate(2deg)}}'
    + '@keyframes ghsEcho{0%,100%{opacity:.35;transform:translateX(0)}50%{opacity:.9;transform:translateX(2px)}}'
    + '.ghw-tail{animation:ghwTail 3.6s ease-in-out infinite}.ghb-hair{animation:ghbHair 3.2s ease-in-out infinite}.ghs-echo{animation:ghsEcho 2.8s ease-in-out infinite}'
    + '.unit.dead .ghw-tail,.unit.dead .ghb-hair,.unit.dead .ghs-echo{animation:none}';
  document.head.appendChild(st); }

/* ---------- Registrierung ---------- */
const NEW = {moaningwraith:['gh_wraith', wraith], banshee:['gh_banshee', banshee], shade:['gh_shade', shadeB]};
for(const [k, [b, f]] of Object.entries(NEW)){
  EA2_BODY[b] = f; EA2_BODY_FLY[b] = 1;
  EA2_ART_FIX[k] = {...(EA2_ART_FIX[k] || {}), body:b};
  if(typeof BIOME_ENEMIES !== 'undefined' && BIOME_ENEMIES[k]){
    BIOME_ENEMIES[k].art = {...BIOME_ENEMIES[k].art, body:b};
    if(typeof lazySvg === 'function') lazySvg('b_' + k, () => enemyArt2(ea2Art(k))); else if(typeof SVG !== 'undefined') SVG['b_' + k] = enemyArt2(ea2Art(k)); }
}
})();
