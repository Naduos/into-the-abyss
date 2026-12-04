/* === Cthulhu's Tidecaller (Eldritch-Subklasse, intern tidecaller) – eingehängt über ev2/art4.py (04.12.), ersetzt das alte Modell (art3/robed.js, art2) ===
       Design unverändert: rote Zackenkrone auf türkiser Kapuze, grün-türkises Tentakelgesicht mit leuchtenden Augen, blaue Robe mit
       Wellenmuster, goldener Gürtel mit Muschel, Saum löst sich in (nahtlos laufende) Wellen auf, goldener Dreizack mit blauer Leuchtkugel, tropfende Hände.
       Ruhe A: kleiner Tentakel steigt am Saum aus dem Wasser und tastet nach dem Dreizack, der tippt ihn an, bis er abtaucht.
       Ruhe B: Ruf der Tiefe – Dreizack hebt sich, Kugel flammt auf, Gesichtstentakel ringeln sich, Blasen steigen aus dem Saum.
       Angriff: Figur-Haltung (Dreizack-Stoß; Area: Dreizack stößt in den Boden, Welle am Saum). Ziel-Effekte stehen in ATK_DEFS.tidecaller.
       Diener beschwören: Dreizack hoch, Kugel flammt, Wasser wirbelt am Saum.
       Tod a3flood: Flut steigt bis zur Krone, fließt im Strudel ab, die Krone dreht sich darauf und bleibt liegen. === */
const TC4 = (() => {
  const OL = '#0b1016', K = 1.1, ORB = [98, 43];
  const P = (d, fill, sw = 1.8, x = '') => `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round"${x}/>`;
  const limb = (d, w, col) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 3}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  /* Tentakel als zwei Striche (Kontur + Farbe) mit Saugnäpfen */
  const tent = (d, w, col, sk = []) => `<path d="${d}" stroke="${OL}" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>` +
    sk.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d4f6e8" stroke="#2a6a62" stroke-width=".45"/>`).join('');
  return {OL, K, ORB, P, limb, tent};
})();
(() => {
const {sv, lg, shadow} = A3, {OL, P, limb, tent} = TC4, [OX, OY] = TC4.ORB;
const W = '#8ae8ff', SK = 'url(#tc4Sk)', GOLD = 'url(#tc4Gold)';
const defs = lg('tc4Robe', '#2e94a8', '#0f3e4e') + lg('tc4Sleeve', '#25809a', '#0c3442') + lg('tc4Hood', '#2a8496', '#0c3440') + lg('tc4Sk', '#86dcc4', '#3a9686') +
  lg('tc4Tent', '#7ad4bc', '#2e8676') + lg('tc4Crown', '#ff7452', '#b4221a') + lg('tc4Gold', '#f8e098', '#b0802c') + lg('tc4Shell', '#ffe6da', '#e4a89a') +
  `<radialGradient id="tc4Orb" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".42" stop-color="#8ae8ff"/><stop offset="1" stop-color="#1a6a9a"/></radialGradient>
   <radialGradient id="tc4Glow"><stop offset="0" stop-color="#8ae8ff" stop-opacity=".5"/><stop offset="1" stop-color="#8ae8ff" stop-opacity="0"/></radialGradient>
   <clipPath id="tc4HemC"><path d="M33 122 Q62 128 91 122 Q99 140 93 157.5 Q62 164 31 157.5 Q25 140 33 122Z"/></clipPath>`;
const drop = (x, y, d, b) => `<path d="M${x} ${y} q1.9 2.9 0 4.6 q-1.9 -1.7 0 -4.6Z" fill="${W}" stroke="#14506a" stroke-width=".5" opacity="0"><animateTransform attributeName="transform" type="translate" values="0 0;0 ${d}" dur="1.6s" begin="${b}s" repeatCount="indefinite" calcMode="spline" keySplines=".6 0 1 1"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.85;1" dur="1.6s" begin="${b}s" repeatCount="indefinite"/></path>`;
/* nahtlose Wellen: Periode 24, Verschiebung genau eine Periode, linear */
const wave = (y, ph, dur, c, op = 1) => { const d = `M-62 ${y} ` + 'q6 -5.4 12 0 t12 0 '.repeat(10) + `V${y + 44} H-62Z`;
  return `<g opacity="${op}"><path d="${d}" fill="${c}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"><animateTransform attributeName="transform" type="translate" values="${ph} 0;${ph - 24} 0" dur="${dur}s" calcMode="linear" repeatCount="indefinite"/></path></g>`; };
const foam = (y, ph, dur) => `<path d="M-62 ${y} ${'q6 -5.4 12 0 t12 0 '.repeat(10)}" fill="none" stroke="#e4fcff" stroke-width=".8" opacity=".3" transform="translate(0 1.4)"><animateTransform attributeName="transform" type="translate" values="${ph} 1.4;${ph - 24} 1.4" dur="${dur}s" calcMode="linear" repeatCount="indefinite"/></path>`;

/* Robe */
const robe = `<g class="tc4-robe">${P('M46 70 Q37 100 33.6 128 L90.4 128 Q87 100 78 70Z', 'url(#tc4Robe)', 2)}
  <path d="M46 72 Q38 100 35 127 L44 127 Q46 100 52 76Z" fill="#0a2c38" opacity=".38"/>
  <path d="M77 76 Q84 100 87.6 124" stroke="#a8eefc" stroke-width=".9" fill="none" opacity=".28" stroke-linecap="round"/>
  <path d="M55 104 Q53 116 51 127 M69 104 Q71 116 73 127" stroke="#08242e" stroke-width="1" fill="none" opacity=".55"/>
  <g fill="none" stroke="${W}" stroke-linecap="round"><path d="M40.6 116 q4.6 -3.8 9.2 0 t9.2 0 t9.2 0 t9.2 0 t9.2 0" stroke-width="1.3" opacity=".62"/><path d="M44 108 q4 -3.2 8 0 t8 0 t8 0 t8 0 t8 0" stroke-width="1" opacity=".38"/></g></g>`;
const hem = `<g clip-path="url(#tc4HemC)" class="tc4-hem">${wave(124, 0, 2.4, '#2aa6c8')}${foam(124, 0, 2.4)}${wave(132, -12, 3.2, '#74d8f2', .92)}${foam(132, -12, 3.2)}${wave(141, -6, 4, '#1a86a6', .9)}</g>
  <path d="M31.4 157.4 Q62 163.6 92.6 157.4" stroke="${OL}" stroke-width="1.4" fill="none" opacity=".7"/>
  <path d="M33 122 Q26.6 138 30 152 M91 122 Q97.4 138 94 152" stroke="${OL}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".85"/>`;
const puddle = `<ellipse cx="62" cy="157.4" rx="38" ry="4.4" fill="${W}" opacity=".2"/>
  <ellipse cx="62" cy="157.4" rx="30" ry="3" fill="none" stroke="#c8f6ff" stroke-width=".8" opacity="0"><animate attributeName="rx" values="26;42" dur="2.8s" repeatCount="indefinite"/><animate attributeName="ry" values="2.6;5" dur="2.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.45;0" dur="2.8s" repeatCount="indefinite"/></ellipse>`;
/* Schultern (Kapuzenkragen) + Gürtel mit Muschel */
const collar = P('M44.6 68 Q62 80 79.4 68 L83 79 Q62 90 41 79Z', 'url(#tc4Hood)', 1.7) + `<path d="M45.6 72 Q62 82.6 78.4 72" stroke="#5ec4d4" stroke-width=".8" fill="none" opacity=".35"/>`;
const belt = `${P('M42.4 95 Q62 101 81.6 95 L82.4 101.6 Q62 107.6 41.6 101.6Z', GOLD, 1.5)}<path d="M43.6 96.8 Q62 102.4 80.4 96.8" stroke="#fff6d0" stroke-width=".7" fill="none" opacity=".4"/>
  <g transform="translate(62 101)">${P('M-5.6 4 Q-7 -4.4 0 -7 Q7 -4.4 5.6 4 Q0 5.6 -5.6 4Z', 'url(#tc4Shell)', 1.3)}<path d="M-3.4 3.4 L-2 -4.6 M0 4 V-6 M3.4 3.4 L2 -4.6" stroke="#b8786a" stroke-width=".75" fill="none"/>
    ${P('M-2.6 4.2 h5.2 l-.8 2.4 h-3.6Z', 'url(#tc4Shell)', 1)}</g>`;
/* Kopf: Kapuze, Kopf, Augen, Tentakelbart, Krone */
const tx = [[54.6, -1], [58.6, 1], [62.6, -1], [66.6, 1], [70.4, -1]];
const beard = tx.map(([x, s], i) => { const L = i === 2 ? 27 : i % 4 ? 25 : 20, e = 66 + L, cx = x + s * 4.4, ex = x - s * 1.6, cu = ex + s * 3;
  const d = `M${x} 64 Q${cx} ${66 + L * .45} ${ex} ${e - 3} Q${ex - s * .6} ${e + 1.4} ${cu} ${e}`;
  const sk = [.42, .62, .8].map(t => [(x * (1 - t) ** 2 + 2 * cx * t * (1 - t) + ex * t * t + (i % 2 ? .9 : -.9)).toFixed(1), (64 * (1 - t) ** 2 + 2 * (66 + L * .45) * t * (1 - t) + (e - 3) * t * t).toFixed(1), .75 - t * .3]);
  return `<g class="tc4-t tc4-t${i}">${tent(d, i === 2 ? 3.8 : 3.4, 'url(#tc4Tent)', sk)}<path d="M${x - s * .6} 66 Q${cx - s * .8} ${66 + L * .4} ${ex - s * .4} ${e - 6}" stroke="#c6f2e2" stroke-width=".7" fill="none" opacity=".35" stroke-linecap="round"/></g>`; }).join('');
const head = `<g class="tc4-head"><g class="tc4-bob">
  ${P('M42.6 70 Q37.4 44 62 34.4 Q86.6 44 81.4 70 Q76 60 72.4 54 Q62 46 51.6 54 Q48 60 42.6 70Z', 'url(#tc4Hood)', 1.9)}
  <path d="M45 62 Q43 48 54 40" stroke="#5ec4d4" stroke-width=".9" fill="none" opacity=".35" stroke-linecap="round"/>
  ${P('M49.4 56 Q49 42 62 41 Q75 42 74.6 56 Q74 66 68 68 Q62 70.4 56 68 Q50 66 49.4 56Z', SK, 1.8)}
  <path d="M70 46 Q74.4 52 72.6 60 Q70.6 66 66 67.6 Q71 62 71.2 55 Q71.2 50 70 46Z" fill="#1e6a60" opacity=".35"/>
  <path d="M51.4 49.4 Q56 47.6 60.4 50.6 M72.6 49.4 Q68 47.6 63.6 50.6" stroke="#1e5a52" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <path d="M54 44.6 Q57 42.6 60 42.6" stroke="#d8fff2" stroke-width=".8" fill="none" opacity=".45" stroke-linecap="round"/>
  <g class="tc4-eyes" style="filter:drop-shadow(0 0 2px #8affe0)">${P('M52.4 52.6 Q56.4 51 59.8 53.4 Q57.6 56.4 53.8 55.6Z', '#dcfff2', .9)}${P('M71.6 52.6 Q67.6 51 64.2 53.4 Q66.4 56.4 70.2 55.6Z', '#dcfff2', .9)}</g>
  <g class="tc4-beard">${beard}</g>
  <g class="tc4-crown">${P('M47.6 44.6 L49.4 27.6 L54.8 39.6 L58.6 22.6 L62.8 37.6 L67.8 23.6 L70.2 39.6 L75.4 28.6 L76.6 44.6 Q62 37.6 47.6 44.6Z', 'url(#tc4Crown)', 1.6)}
    <path d="M50.2 30.6 L51.4 39 M59 26 L60 36.6 M68 27 L68.6 37 M75 31.6 L74.6 40" stroke="#ffc4a8" stroke-width=".7" fill="none" opacity=".45" stroke-linecap="round"/>
    <path d="M49 42.6 Q62 36.4 75.2 42.6" stroke="#6e0e0a" stroke-width="1" fill="none" opacity=".55"/></g>
</g></g>`;
/* Hände: türkis, mit Schwimmhaut */
const hand = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})">${P('M-4.6 -2 Q-5.4 3 -3.6 6.6 L-2.4 4 L-1 7.6 L.4 4.4 L2 7.6 L3 4 L4.6 5.6 Q5.4 1 4.4 -2.6 Q0 -5.4 -4.6 -2Z', SK, 1.3)}
  <path d="M-2.4 4 Q-1.6 2.6 -1 4 M.4 4.4 Q1.2 3 2 4.4" stroke="#2a7a6a" stroke-width=".6" fill="none"/></g>`;
const armL = `<g class="tc4-armL">${limb('M47 76 Q37 90 36 103', 8.6, 'url(#tc4Sleeve)')}
  ${P('M28.4 99.6 Q35.4 95.4 43 100.4 L40.6 108 Q34 111 29.6 107.4Z', 'url(#tc4Sleeve)', 1.4)}<path d="M30.4 105.4 Q35 108 39.6 106" stroke="${W}" stroke-width=".9" fill="none" opacity=".5"/>
  ${hand(35.2, 110, 6)}${drop(33, 116, 38, 0)}${drop(37.6, 118, 36, .8)}</g>`;
/* Dreizack + rechter Arm */
const trident = `<g class="tc4-tri">
  <path d="M98 34 L98 156.6" stroke="${OL}" stroke-width="5.4" stroke-linecap="round"/><path d="M98 34 L98 156.6" stroke="#d2a64e" stroke-width="2.8" stroke-linecap="round"/><path d="M98.9 40 V156" stroke="#8a6220" stroke-width=".9" opacity=".7"/>
  <path d="M97.4 56 V146" stroke="#fff4c8" stroke-width=".6" opacity=".35"/>
  ${P('M89.4 34.6 Q89 23 91.4 14.6 L93.8 27.4 Q95.4 29.6 98 29.6 Q100.6 29.6 102.2 27.4 L104.6 14.6 Q107 23 106.6 34.6 Q102.6 38.6 98 38.6 Q93.4 38.6 89.4 34.6Z', GOLD, 1.4)}
  ${P('M95.8 29 L98 8.6 L100.2 29Z', GOLD, 1.2)}<path d="M90.8 30 Q90.6 23 91.6 18.6" stroke="#fff6d0" stroke-width=".7" fill="none" opacity=".45" stroke-linecap="round"/>
  ${P('M94.4 48.6 h7.2 v3.2 h-7.2Z', GOLD, 1.1)}
  <circle class="tc4-oglow" cx="${OX}" cy="${OY}" r="10" fill="url(#tc4Glow)"/>
  <g class="tc4-orb"><circle cx="${OX}" cy="${OY}" r="4.8" fill="url(#tc4Orb)" stroke="${OL}" stroke-width="1.3"/><path d="M${OX - 2.4} ${OY - 1.2} Q${OX - 1.6} ${OY - 3} ${OX} ${OY - 3.2}" stroke="#fff" stroke-width=".8" fill="none" opacity=".7" stroke-linecap="round"/></g></g>`;
const armR = `<g class="tc4-armR">${limb('M77 76 Q88 86 93 98', 8.6, 'url(#tc4Sleeve)')}
  ${P('M86.4 92 Q93 89.4 98.6 94.6 L96 101.6 Q90 103 87.4 99.6Z', 'url(#tc4Sleeve)', 1.4)}
  ${trident}
  <g transform="translate(97.6 102)">${P('M-4.4 -3.4 Q0 -5.6 4.4 -3 Q5.6 1 4.2 4.4 Q0 6.4 -4.2 4.4 Q-5.6 .6 -4.4 -3.4Z', SK, 1.3)}<path d="M-3.8 -.4 Q0 .8 4 -.4 M-3.6 2.2 Q0 3.4 3.8 2.2" stroke="#2a7a6a" stroke-width=".7" fill="none"/></g>
  ${drop(95, 108, 46, 1.1)}</g>`;
const body = `${shadow(42)}${puddle}
<g class="tc4-body">
${robe}${hem}
<g class="tc4-chest">${collar}${belt}</g>
${armL}
${head}
${armR}
${drop(76, 58, 26, .4)}${drop(50, 82, 48, .2)}${drop(74, 88, 42, 1.3)}
</g>`;
SPEC_ART.tidecaller = sv(body, defs, TC4.K); try { SPEC_ART_BASE.tidecaller = SPEC_ART.tidecaller; } catch(e){}
})();

/* ---------- Ruhe-Momente ---------- */
const TC4_IDLE = {
  /* A (bisherige Idee): Tentakel steigt am Saum aus dem Wasser, tastet nach dem Dreizack – der tippt ihm zweimal auf die Spitze, dann taucht er ab */
  A(h){
    const tr = a3Q(h, '.tc4-armR'); const D = 3600, OL = TC4.OL;
    const d = 'M80 156 Q76 144 82 136 Q88 128 96 131 Q101 133 99.6 138 Q98 141 95 139.6';
    const g = a3Add(h, `<g class="tc4-it">${TC4.tent(d, 4.6, '#3aa898', [[79.4, 148, .9], [81, 140, .85], [87, 132.6, .75], [94, 131.6, .65]])}<path d="M78.8 152 Q76.6 144 81 137.6" stroke="#c6f2e2" stroke-width=".8" fill="none" opacity=".4"/></g>
      <path class="tc4-isp" d="M70 157 q5 -3 10 0 t10 0" stroke="${OL}" stroke-width="1" fill="#74d8f2" opacity="0"/>`, 'tc4-itw');
    if(!g) return null; const t = g.firstElementChild, sp = g.lastElementChild;
    a3An(t, 80, 156, [{transform:'scale(.2,0)'}, {transform:'scale(.6,.6) rotate(-10deg)', offset:.1}, {transform:'scale(1) rotate(6deg)', offset:.2}, {transform:'scale(1) rotate(-4deg)', offset:.3}, {transform:'scale(1) rotate(3deg)', offset:.4},
      {transform:'scale(1) rotate(0deg)', offset:.5}, {transform:'scale(1,.82) rotate(-3deg)', offset:.54}, {transform:'scale(1) rotate(0deg)', offset:.6}, {transform:'scale(1,.82) rotate(-3deg)', offset:.66}, {transform:'scale(1) rotate(0deg)', offset:.72}, {transform:'scale(.9,.3) rotate(-8deg)', offset:.84}, {transform:'scale(.2,0)'}], {duration:D, fill:'forwards'});
    sp.animate([{opacity:0}, {opacity:.9, offset:.08}, {opacity:.9, offset:.86}, {opacity:0}], {duration:D, fill:'forwards'});
    a3Kill(g, D);
    if(tr) a3An(tr, 78, 76, [{transform:'none'}, {transform:'none', offset:.42}, {transform:'translateY(-7px)', offset:.48}, {transform:'translateY(-1px)', offset:.53}, {transform:'translateY(-7px)', offset:.6}, {transform:'translateY(-1px)', offset:.65}, {transform:'translateY(-2px)', offset:.72}, {transform:'none'}], {duration:D});
    [.53, .65].forEach(k => a3Later(h, D * k, () => { const p = a3Pos(h, 62 + (97 - 62) * TC4.K, 157 + (138 - 157) * TC4.K); AX.sparks(h, ['#bff4ff', '#5ac8f0'], 4, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:2, dist:12, sz:3, shape:'drop', grav:40, dur:400}); }));
    a3Later(h, D * .82, () => { const p = a3Pos(h, 62 + (80 - 62) * TC4.K, 156); AX.sparks(h, ['#bff4ff', '#5ac8f0'], 5, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:2, dist:16, sz:3, shape:'drop', grav:40, dur:450}); });
    return 'squelch'; },
  /* B (neu): Ruf der Tiefe – Dreizack hebt sich, Kugel flammt auf, Augen glühen, die Gesichtstentakel ringeln sich nacheinander, Blasen steigen aus dem Saum */
  B(h){
    const arm = a3Q(h, '.tc4-armR'), orb = a3Q(h, '.tc4-orb'), og = a3Q(h, '.tc4-oglow'), eyes = a3Q(h, '.tc4-eyes'), hd = a3Q(h, '.tc4-head'); if(!arm) return null;
    const D = 3400, [OX, OY] = TC4.ORB;
    a3An(arm, 78, 76, [{transform:'none'}, {transform:'translateY(-6px) rotate(-3deg)', offset:.2}, {transform:'translateY(-6px) rotate(-3deg)', offset:.64}, {transform:'none', offset:.84}, {transform:'none'}], {duration:D});
    if(hd) a3An(hd, 62, 70, [{transform:'none'}, {transform:'rotate(2.5deg) translateY(-1px)', offset:.24}, {transform:'rotate(2.5deg) translateY(-1px)', offset:.62}, {transform:'none', offset:.84}, {transform:'none'}], {duration:D});
    if(orb) a3An(orb, OX, OY, [{transform:'none', filter:'none'}, {transform:'none', filter:'none', offset:.2}, {transform:'scale(1.3)', filter:'brightness(1.45) drop-shadow(0 0 3px #8ae8ff)', offset:.28}, {transform:'scale(1.15)', filter:'brightness(1.2) drop-shadow(0 0 2px #8ae8ff)', offset:.64}, {transform:'none', filter:'none', offset:.84}, {transform:'none', filter:'none'}], {duration:D});
    if(og) a3An(og, OX, OY, [{transform:'none'}, {transform:'none', offset:.2}, {transform:'scale(1.7)', offset:.3}, {transform:'scale(1.3)', offset:.64}, {transform:'none'}], {duration:D});
    if(eyes) eyes.animate([{filter:'drop-shadow(0 0 2px #8affe0)'}, {filter:'drop-shadow(0 0 2px #8affe0)', offset:.24}, {filter:'drop-shadow(0 0 3.6px #8affe0) brightness(1.3)', offset:.32}, {filter:'drop-shadow(0 0 2px #8affe0)', offset:.8}, {filter:'drop-shadow(0 0 2px #8affe0)'}], D);
    [...(a3Svg(h).querySelectorAll('.tc4-t'))].forEach((t, i) => { const x = [54.6, 58.6, 62.6, 66.6, 70.4][i], s = i % 2 ? -1 : 1;
      a3An(t, x, 64, [{transform:'none'}, {transform:'none', offset:.3 + i * .04}, {transform:`rotate(${s * 9}deg)`, offset:.38 + i * .04}, {transform:`rotate(${-s * 6}deg)`, offset:.48 + i * .04}, {transform:`rotate(${s * 3}deg)`, offset:.58 + i * .04}, {transform:'none', offset:.7 + i * .03}, {transform:'none'}], {duration:D}); });
    /* Blasen aus dem Saum */
    const B = [0, 1, 2, 3, 4].map(i => `<circle r="${1.4 + (i % 3) * .5}" fill="#e4fcff" fill-opacity=".25" stroke="#c8f6ff" stroke-width=".7" opacity="0"/>`).join('');
    const g = a3Add(h, B, 'tc4-ibb');
    if(g){ [...g.children].forEach((b, i) => { const x0 = 44 + i * 9, y0 = 136, kf = [];
        for(let k = 0; k <= 10; k++){ const t = k / 10; kf.push({transform:`translate(${(x0 + Math.sin(t * 6 + i) * 3).toFixed(1)}px,${(y0 - t * (40 + i * 6)).toFixed(1)}px)`, opacity:t < .1 ? t * 8 : t > .8 ? (1 - t) * 4 : .8}); }
        b.animate(kf, {duration:1500, delay:D * .26 + i * 180, easing:'ease-out', fill:'both'}); });
      a3Kill(g, D * .26 + 2400); }
    a3Later(h, D * .28, () => { const p = a3Pos(h, 62 + (OX - 62) * TC4.K, 157 + (OY - 6 - 157) * TC4.K); AX.sparks(h, ['#d8fbff', '#8ae8ff'], 5, {dx:p.dx, dy:p.dy, dist:12, sz:2.2, shape:'glint', dur:520}); });
    return 'bubble'; },
};
IDLE.tidecaller = h => TC4_IDLE[Math.random() < .5 ? 'A' : 'B'](h);

/* ---------- Angriff (Figur): Dreizack-Stoß nach vorn (Einzel/Mehrfach, letzter Treffer etwas weiter), Area: Dreizack stößt in den Boden, Welle am Saum.
   Ziel-Effekte (Welle + Spritzer) bleiben unverändert in ATK_DEFS.tidecaller. ---------- */
function tc4Cast(h, o){ if(PREVIEW || FASTFWD || !h || h.spec !== 'tidecaller' || !h.el || !a3Svg(h)) return;
  const q = s => a3Q(h, s), arm = q('.tc4-armR'), orb = q('.tc4-orb'), hd = q('.tc4-head'), body = q('.tc4-body');
  const g = o && o.last ? 1.15 : 1, D = Math.round(380 * (o && o.last ? 1.08 : 1)), r = v => (v * g).toFixed(1);
  if(orb) orb.animate([{filter:'none'}, {filter:'brightness(1.6) drop-shadow(0 0 3px #8ae8ff)', offset:.4}, {filter:'none'}], {duration:D + 140});
  if(o && o.area){
    a3An(arm, 78, 76, [{transform:'none'}, {transform:'translateY(-9px)', offset:.3}, {transform:`translateY(${r(3)}px)`, offset:.5}, {transform:'translateY(2px)', offset:.66}, {transform:'none'}], {duration:D + 120});
    if(body) a3An(body, 62, 157, [{transform:'none'}, {transform:'translateY(-1.5px)', offset:.3}, {transform:`scale(1.02,${(1 - .03 * g).toFixed(3)})`, offset:.52}, {transform:'none'}], {duration:D + 120});
    a3Later(h, (D + 120) * .5, () => { const p = a3Pos(h, 62 + (98 - 62) * TC4.K, 156); AX.sparks(h, ['#bff4ff', '#5ac8f0', '#fff'], 6, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:2.4, dist:18, sz:3, shape:'drop', grav:50, dur:480});
      const w = a3Add(h, `<path d="M40 156 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#c8f6ff" stroke-width="1.4" stroke-linecap="round"/>`, 'tc4-aw');
      if(w){ a3An(w, 70, 156, [{transform:'scale(.5,1)', opacity:.9}, {transform:'scale(1.4,1.4)', opacity:0}], {duration:520, fill:'forwards'}); a3Kill(w, 560); } });
  } else {
    a3An(arm, 78, 76, [{transform:'none'}, {transform:'translate(-3px,1px) rotate(4deg)', offset:.25}, {transform:`translate(${r(6)}px,-1px) rotate(${r(-10)}deg)`, offset:.5}, {transform:'none'}], {duration:D});
    if(hd) a3An(hd, 62, 70, [{transform:'none'}, {transform:`translateX(${r(1.6)}px) rotate(${r(3)}deg)`, offset:.5}, {transform:'none'}], {duration:D});
    if(body) a3An(body, 62, 157, [{transform:'none'}, {transform:`skewX(${r(-2)}deg)`, offset:.5}, {transform:'none'}], {duration:D});
  }
}
{ const _c = ATK_DEFS.tidecaller.core; ATK_DEFS.tidecaller.core = function(h, t, o){ if(!o.from && !o.i) try { tc4Cast(h, o); } catch(e){} return _c.apply(this, arguments); }; }

/* ---------- Diener beschwören: Dreizack kurz hoch, Kugel flammt, Wasser wirbelt am Saum ---------- */
function tc4Summon(h){ if(PREVIEW || FASTFWD || !h || h.spec !== 'tidecaller' || !h.el || !a3Svg(h)) return;
  const arm = a3Q(h, '.tc4-armR'), orb = a3Q(h, '.tc4-orb'), D = 700;
  a3An(arm, 78, 76, [{transform:'none'}, {transform:'translateY(-7px) rotate(-4deg)', offset:.35}, {transform:'translateY(-5px) rotate(-3deg)', offset:.6}, {transform:'none'}], {duration:D});
  if(orb) a3An(orb, TC4.ORB[0], TC4.ORB[1], [{transform:'none', filter:'none'}, {transform:'scale(1.35)', filter:'brightness(1.6) drop-shadow(0 0 3px #8ae8ff)', offset:.4}, {transform:'none', filter:'none'}], {duration:D});
  const g = a3Add(h, `<g fill="none" stroke="#c8f6ff" stroke-width="1.3" stroke-linecap="round"><path d="M44 152 A18 4.4 0 1 1 80 152" opacity=".8"/><path d="M50 150 A12 3 0 1 0 74 150" opacity=".55"/></g>`, 'tc4-sw');
  if(g){ a3An(g, 62, 151, [{transform:'scale(.4)', opacity:0}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.3}, {transform:'scale(1.3)', opacity:0}], {duration:D + 200, fill:'forwards'}); a3Kill(g, D + 260); }
  a3Later(h, D * .35, () => { const p = a3Pos(h, 62, 150); AX.sparks(h, ['#bff4ff', '#5ac8f0'], 5, {dx:p.dx, dy:p.dy, dir:-Math.PI / 2, spread:2.2, dist:16, sz:3, shape:'drop', grav:40, dur:460}); });
}
{ const _s = summonServant; summonServant = function(h){ const n = _s.apply(this, arguments); try { tc4Summon(h); } catch(e){} return n; }; }

/* ---------- Tod a3flood (Krone in der Form der Figur) ---------- */
DEATH_STYLE.tidecaller = 'a3flood';
{
  /* Flut steigt bis nur noch die Krone herausschaut, fließt im Strudel ab, die Krone dreht sich darauf wie auf einem Abfluss und bleibt liegen */
  const crP = a3P(62, 36, 1.1);
  const crown = `<g transform="translate(${-62} ${-36})"><path d="M47.6 44.6 L49.4 27.6 L54.8 39.6 L58.6 22.6 L62.8 37.6 L67.8 23.6 L70.2 39.6 L75.4 28.6 L76.6 44.6 Q62 37.6 47.6 44.6Z" fill="#e8442a" stroke="${TC4.OL}" stroke-width="1.6" stroke-linejoin="round"/><path d="M49 42.6 Q62 36.4 75.2 42.6" stroke="#6e0e0a" stroke-width="1" fill="none" opacity=".55"/></g>`;
  const wave = (y, c, op, d, ph) => `<path d="M-40 ${y} q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 V${y + 200} H-40Z" fill="${c}" opacity="${op}" stroke="${TC4.OL}" stroke-width="1.2">${a3SmilT('translate', `${ph} 0;${ph - 32} 0`, d, 0, ' repeatCount="indefinite"')}</path>`;
  const lvl = (b) => a3SmilT('translate', `0 0;0 ${(crP[1] + 12 - 168).toFixed(0)};0 ${(crP[1] + 12 - 168).toFixed(0)};0 0`, 3, b, ' keyTimes="0;.45;.62;1" calcMode="spline" keySplines=".3 0 .6 1;0 0 1 1;.5 0 .7 1"');
  DEATH_PROPS.a3flood = {b:`<ellipse cx="75" cy="166" rx="40" ry="7" fill="#1a6a8a" opacity="0">${a3Smil('opacity', '0;.5', .4, 3)}</ellipse>`,
    f:`<clipPath id="a3tdClip"><path d="M30 172 Q30 140 36 100 Q40 46 75 40 Q110 46 114 100 Q120 140 120 172Z"/></clipPath>
      <g clip-path="url(#a3tdClip)"><g>${wave(168, '#1a8aa8', .8, 1.6, 0)}${wave(172, '#3ab8d8', .45, 2.2, -10)}${lvl(0)}</g></g>
      <g opacity="0">${[[60, 150, 0], [82, 140, .3], [70, 120, .6], [90, 96, .9]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#d8fbff" stroke-width="1"><animate attributeName="cy" values="${y};${y - 50}" dur="1s" begin="${b}s" repeatCount="2"/></circle>`).join('')}${a3Smil('opacity', '0;1;1;0', 1.6, .2)}</g>
      <g transform="translate(75 164)" opacity="0"><g fill="none" stroke="#8ae8ff" stroke-width="2">${[22, 15, 8].map((r, i) => `<path d="M${-r} 0 A${r} ${r * .3} 0 1 1 ${r * .7} ${r * .2}" opacity="${.9 - i * .2}"/>`).join('')}${a3SmilT('rotate', '0;-1080', 2, 1.8)}</g>${a3Smil('opacity', '0;1;1;0', 2.2, 1.7, ' keyTimes="0;.15;.8;1"')}${a3SmilT('scale', '1 1', .1, 0)}</g>
      <g opacity="0"><g transform="translate(${crP[0]} ${crP[1]})"><g><g transform="scale(1.1)">${crown}</g>${a3SmilT('rotate', '0;0;-720;-1260;-1420;-1440', 3.2, .4, ' keyTimes="0;.42;.7;.88;.96;1" calcMode="spline" keySplines="0 0 1 1;.4 0 .6 1;.4 0 .6 1;.3 0 .7 1;.3 0 .7 1"')}${a3SmilT('scale', '1 1;1 1;1 .6;1 .45', 3.2, .4, ' keyTimes="0;.62;.8;1" additive="sum"')}</g></g>${a3Smil('opacity', '0;1', .01, 0)}${a3SmilT('translate', `0 0;0 0;0 ${(160 - crP[1]).toFixed(0)};8 ${(160 - crP[1]).toFixed(0)};-6 ${(162 - crP[1]).toFixed(0)};4 ${(163 - crP[1]).toFixed(0)};2 ${(163 - crP[1]).toFixed(0)}`, 3, 1.35, ' keyTimes="0;.18;.5;.62;.76;.9;1" calcMode="spline" keySplines="0 0 1 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1"')}</g>`};
}
