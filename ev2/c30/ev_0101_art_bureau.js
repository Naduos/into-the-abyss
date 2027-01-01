/* ENTWURF 01.01.2027: The Bureau of Corrections (Citadel). Szene. Nur zur Ansicht, nicht eingehaengt.
   Braucht EVART. Uebernahme spaeter: EVBG2.bureau, EVI.bu*, CSS #buCss. Bewegung nur transform/opacity (plus offset-distance der Rohrpost). */
(() => {
const {mk, OL, f, crv, poly, P, L, EL, RC, G, at} = EVART, {sin, cos, PI, hypot, atan2, acos, min, max} = Math;
let css = `
.bu-gear{animation:buGear 20s linear infinite}@keyframes buGear{to{transform:rotate(360deg)}}
.bu-gear.r{animation-direction:reverse}
.bu-cap{animation:buCap 5s cubic-bezier(.5,0,.5,1) infinite}@keyframes buCap{0%{transform:translateY(-60px)}26%,100%{transform:translateY(800px)}}
.bu-cup{animation:buCup 5s cubic-bezier(.5,0,.5,1) infinite}@keyframes buCup{0%,46%{transform:translateY(780px)}72%,100%{transform:translateY(-90px)}}
.bu-f1{animation:buF1 5s linear infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes buF1{0%,58%{transform:scaleY(1)}62%{transform:scaleY(.02)}62.1%,99.9%{transform:scaleY(0)}100%{transform:scaleY(1)}}
.bu-f2{animation:buF2 5s linear infinite;transform-box:fill-box;transform-origin:50% 0}@keyframes buF2{0%,62%{transform:scaleY(0)}66%{transform:scaleY(1.04)}68%{transform:scaleY(.9)}70%,99.9%{transform:scaleY(1)}100%{transform:scaleY(0)}}
.bu-skull{animation:buSk 5s ease-in-out infinite}@keyframes buSk{0%,100%{transform:rotate(3deg)}30%{transform:rotate(8deg)}40%{transform:rotate(7deg)}62%{transform:rotate(-6deg)}78%{transform:rotate(-5deg)}}
.bu-jaw{animation:buJaw 5s ease-in-out infinite}@keyframes buJaw{0%,10%,44%,100%{transform:rotate(0)}22%,32%{transform:rotate(15deg)}}
.bu-foot{animation:buFoot 1.25s ease-in-out infinite}@keyframes buFoot{0%,40%,100%{transform:rotate(0)}18%{transform:rotate(-14deg)}58%{transform:rotate(-10deg)}76%{transform:rotate(0)}}
.bu-spi{animation:buSpi 5s ease-in-out infinite}@keyframes buSpi{0%,100%{transform:translateY(0)}45%,60%{transform:translateY(26px)}}
.bu-head{animation:buHead 2.5s ease-in-out infinite}@keyframes buHead{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) translateY(2px)}}
.bu-eye{animation:buEye 5s steps(1) infinite}@keyframes buEye{0%{transform:translateX(-3px)}20%{transform:translateX(3px)}40%{transform:translateX(0)}60%{transform:translateX(4px)}80%{transform:translateX(-4px)}}
.bu-strip{animation:buStrip 1.25s linear infinite}@keyframes buStrip{from{transform:translateY(-22px)}to{transform:translateY(0)}}
.bu-pap{animation:buPap 5s linear infinite}@keyframes buPap{0%{transform:translate(0,-60px) rotate(-20deg);opacity:0}6%{opacity:1}25%{transform:translate(26px,110px) rotate(24deg)}50%{transform:translate(-18px,290px) rotate(-26deg)}75%{transform:translate(20px,470px) rotate(20deg)}94%{opacity:1}100%{transform:translate(-8px,640px) rotate(-8deg);opacity:0}}
.bu-ink{animation:buInk 1.25s linear infinite}@keyframes buInk{0%,44%{opacity:0}50%,80%{opacity:1}100%{opacity:0}}
`;
/* Gelenkarm: Ellbogen per Rechnung, Winkel als Keyframes. keys = [Zeit %, x, y, Handwinkel absolut] relativ zur Schulter; bend = Seite des Ellbogens (bleibt immer gleich) */
const ARMS = {};
const solve = (x, y, a, b, bend) => { const d = min(hypot(x, y), a + b - .5), q = atan2(y, x), c = acos(max(-1, min(1, (a * a + d * d - b * b) / (2 * a * d)))), t1 = q + bend * c, ex = cos(t1) * a, ey = sin(t1) * a, t2 = atan2(y * d / hypot(x, y) - ey, x * d / hypot(x, y) - ex); return [t1, t2].map(v => v * 180 / PI); };
function armDef(n, a, b, bend, dur, keys){ let k1 = '', k2 = '', k3 = '', p = null; keys.forEach(k => { let [t1, t2] = solve(k[1], k[2], a, b, bend); if(p){ while(t1 - p[0] > 180) t1 -= 360; while(t1 - p[0] < -180) t1 += 360; } let r2 = t2 - t1; while(r2 > 180) r2 -= 360; while(r2 < -180) r2 += 360; let r3 = k[3] - t1 - r2; while(r3 > 180) r3 -= 360; while(r3 < -180) r3 += 360; if(p){ while(r3 - p[1] > 180) r3 -= 360; while(r3 - p[1] < -180) r3 += 360; } p = [t1, r3];
    k1 += `${k[0]}%{transform:rotate(${f(t1)}deg)}`; k2 += `${k[0]}%{transform:rotate(${f(r2)}deg)}`; k3 += `${k[0]}%{transform:rotate(${f(r3)}deg)}`; });
  [k1, k2, k3].forEach((k, i) => css += `.bu-${n}${i}{animation:bu${n}${i} ${dur}s ease-in-out infinite}@keyframes bu${n}${i}{${k}}\n`); ARMS[n] = [a, b]; }
const BR = ['#f6d488', '#cf9440', '#8a5622', '#4a2a14'];
function arm(S, n, x, y, tool, o = {}){ const [a, b] = ARMS[n], w = o.w || 12, c = o.c || BR, g1 = S.V(c[0], [.45, c[1]], c[2]);
  const seg = l => RC(-2, -w / 2, l + 4, w, g1, 3.2, 3) + L(`M${f(l * .3)} ${-w / 2 + 1}V${w / 2 - 1}M${f(l * .7)} ${-w / 2 + 1}V${w / 2 - 1}`, c[3], 2, .8), jt = r => EL(0, 0, r, r, c[1], 3.2) + EL(0, 0, r * .42, r * .42, c[3]);
  const claw = `<path d="M-2 -6L8 -11L18 -7M-2 6L8 11L18 7" fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-2 -6L8 -11L18 -7M-2 6L8 11L18 7" fill="none" stroke="${c[1]}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<g transform="translate(${x} ${y})"><g class="bu-${n}0">${seg(a)}<g transform="translate(${a} 0)"><g class="bu-${n}1">${seg(b)}${jt(w * .72)}<g transform="translate(${b} 0)"><g class="bu-${n}2">${tool.back || ''}${claw}${tool.front || ''}${jt(w * .6)}</g></g></g></g>${jt(w * .85)}</g></g>`; }
/* Haende: +x zeigt von der Hand weg */
const stamp = { back:RC(-4, -5, 20, 10, '#8c3a2c', 3.2, 4) + RC(14, -8, 8, 16, '#6e2a24', 3) + P('M22 -17H34V17H22Z', '#a8482e', 3.2) + RC(34, -16, 5, 32, '#d83a34', 2.6) };
/* Papier haengt an der Hand, y nach unten in Bildrichtung (Handwinkel 0) */
const sheet = (w, h, t = '') => P(`M4 ${-h * .3}L${w} ${-h * .36}L${w + 3} ${h * .6}L7 ${h * .66}Z`, '#f4ead0', 3.2) + L(`M12 ${f(-h * .14)}H${w - 6}M12 ${f(h * .02)}H${w - 8}M13 ${f(h * .18)}H${w - 5}M13 ${f(h * .34)}H${w - 16}`, '#8a7a64', 2.2, .8) + t;
const quill = { back:P('M6 2L30 -6L32 -2L8 5Z', '#3a2a24', 2), front:P('M8 0C-2 -14 -10 -34 -6 -56C8 -46 16 -22 12 -2Z', '#c8383c', 3) + L('M9 -2Q2 -26 -3 -46', '#ffb0a0', 2, .6) + L('M10 0L16 12', OL, 3.4) };
const folder = { back:P('M6 -40L20 -44L26 -38L52 -42L56 26L10 32Z', '#c87a3c', 3.4) + P('M10 -30L50 -36L53 20L12 26Z', '#f4ead0', 2.4) + P('M4 -24L56 -30L58 30L8 36Z', '#e0984e', 3.4) + RC(20, -10, 24, 12, '#fff3d8', 2.2, 1, 'transform="rotate(-6 30 -4)"') };
const lens = { back:L('M0 0L26 0', OL, 9) + L('M0 0L26 0', '#6e3a24', 4.5) + EL(44, 0, 20, 20, '#bfeee8', 7) + `<circle cx="44" cy="0" r="20" fill="none" stroke="#e8b450" stroke-width="3.6"/>` + L('M33 -7Q37 -13 44 -14', '#fff', 3, .6) };
const cup = { back:P('M8 -14H34C34 4 30 12 21 12C12 12 8 4 8 -14Z', '#f4ead0', 3.2) + L('M34 -9Q44 -8 40 1Q37 6 31 5', OL, 6) + L('M34 -9Q44 -8 40 1Q37 6 31 5', '#f4ead0', 2.4) + EL(21, -14, 13, 3.4, '#6a3a20', 2.6) };
const tick = { back:sheet(34, 34) };
armDef('a', 80, 76, 1, 1.25, [[0, -40, 116, 90], [34, -58, 90, 84], [47, -40, 131, 90], [56, -40, 131, 90], [70, -40, 125, 90], [100, -40, 116, 90]]);   // Stempel links
armDef('b', 76, 72, -1, 1.25, [[0, 44, 100, 90], [18, 40, 125, 90], [28, 40, 125, 90], [66, 54, 88, 96], [100, 44, 100, 90]]);   // Stempel rechts
armDef('c', 44, 42, 1, 2.5, [[0, -44, -18, 176], [50, -48, -30, 168], [100, -44, -18, 176]]);   // Blatt hochhalten
armDef('d', 46, 44, -1, 2.5, [[0, 38, -30, -62], [40, 42, -44, -70], [60, 42, -44, -70], [100, 38, -30, -62]]);   // Akte
armDef('e', 42, 40, 1, 5, [[0, -40, 18, 180], [45, -38, 2, 188], [60, -38, 2, 188], [100, -40, 18, 180]]);   // Lupe
armDef('g', 42, 40, -1, 2.5, [[0, 40, 6, 0], [50, 44, 14, 4], [100, 40, 6, 0]]);   // Tasse
armDef('h', 40, 40, 1, 1.25, [[0, -30, 42, 30], [20, -23, 44, 26], [40, -32, 41, 32], [60, -21, 44, 26], [80, -28, 42, 30], [100, -30, 42, 30]]);   // Feder
armDef('i', 40, 38, -1, 2.5, [[0, 46, 40, 40], [50, 50, 34, 32], [100, 46, 40, 40]]);   // Blatt zum Aktenvernichter
armDef('k', 64, 68, 1, 5, [[0, -88, -84, 2], [50, -84, -88, -3], [100, -88, -84, 2]]);   // Lampe
armDef('m', 42, 40, 1, 2.5, [[0, -46, 2, 200], [50, -42, -10, 206], [100, -46, 2, 200]]);
armDef('n', 42, 40, -1, 2.5, [[0, 46, 4, 12], [50, 42, 14, 18], [100, 46, 4, 12]]);
{ document.getElementById('buCss')?.remove(); const st = document.createElement('style'); st.id = 'buCss'; st.textContent = css; document.head.appendChild(st); }

const gear = (r, n, c, hole = .28) => { let d = ''; for(let i = 0; i < n; i++){ const a = i / n * 2 * PI, s = PI / n, p = (k, q) => `${f(cos(k) * q)} ${f(sin(k) * q)}`; d += `${i ? 'L' : 'M'}${p(a - s * .62, r * .84)}L${p(a - s * .4, r)}L${p(a + s * .4, r)}L${p(a + s * .62, r * .84)}`; } d += 'Z'; let sp = ''; for(let i = 0; i < 5; i++){ const a = i / 5 * 2 * PI; sp += `M${f(cos(a) * r * .5 + r * .15)} ${f(sin(a) * r * .5)}a${f(r * .15)} ${f(r * .15)} 0 1 0 ${f(-r * .3)} 0a${f(r * .15)} ${f(r * .15)} 0 1 0 ${f(r * .3)} 0Z`; }
  return P(d + sp, c, 3, OL, 'fill-rule="evenodd"') + EL(0, 0, r * hole * .6, r * hole * .6, '#3a2014', 2.4); };
const TXT = (x, y, s, t, c, o = '') => `<text x="${x}" y="${y}" font-family="'Lilita One',Cinzel,serif" font-size="${s}" text-anchor="middle" fill="${c}" ${o}>${t}</text>`;

/* Aktenschrank mit Schubladen */
function files(S, x0, y0, x1, y1, w, h){ let b = '', l = '', t = ''; for(let y = y0; y < y1 - 4; y += h) for(let x = x0; x < x1 - 4; x += w){ const q = S.R(), c = q < .3 ? '#6a3e26' : q < .6 ? '#5c3520' : '#633a24', out = S.R() < .07 ? 5 : 0; b += RC(x + 4, y + 4 + out, w - 8, h - 8, c, 2.8, 3) + `<path d="M${f(x + 8)} ${f(y + 9 + out)}H${f(x + w - 8)}" stroke="#a8703e" stroke-width="2" opacity=".4"/>`; t += RC(x + w * .28, y + h * .2 + out, w * .44, h * .25, '#e8d8b0', 2.2, 1); l += `M${f(x + w * .34)} ${f(y + h * .33 + out)}H${f(x + w * (.5 + S.R(0, .14)))}`; t += P(`M${f(x + w * .38)} ${f(y + h * .6 + out)}H${f(x + w * .62)}V${f(y + h * .67 + out)}Q${f(x + w * .5)} ${f(y + h * .88 + out)} ${f(x + w * .38)} ${f(y + h * .67 + out)}Z`, '#d8a048', 2.2); if(S.R() < .1) t += P(`M${f(x + w * .2)} ${f(y + 6)}L${f(x + w * .24)} ${f(y - 9)}L${f(x + w * .5)} ${f(y - 6)}L${f(x + w * .48)} ${f(y + 6)}Z`, '#f4ead0', 2.2); }
  return RC(x0 - 6, y0 - 4, x1 - x0 + 12, y1 - y0 + 8, '#341c14', 4) + b + t + L(l, '#6a5a48', 2, .8); }

/* Skelett auf der Bank, Blick nach rechts */
function skeleton(S){ const {V, H} = S, B = ['#fff6dc', '#e8d8b4', '#b8a07c'], C = ['#6a5484', '#4e3c66', '#342748']; let g = '';
  const bone = (x0, y0, x1, y1, w, c = B[0]) => L(`M${x0} ${y0}L${x1} ${y1}`, OL, w + 6) + L(`M${x0} ${y0}L${x1} ${y1}`, c, w), kn = (x, y, r, c = B[0]) => EL(x - r * .35, y, r * .8, r, c, 3) + EL(x + r * .4, y, r * .8, r, c, 3);
  const shoe = c => P('M-12 -14C-13 -2 -14 6 -14 12H34C36 2 28 -4 16 -6C8 -8 8 -12 8 -15Z', c, 3.6) + P('M-15 10H35V15H-15Z', '#2a1a1c', 3) + L('M12 -4L16 1M18 -2L21 3', '#e8d8b4', 2, .7);
  /* hinteres Bein */
  g += bone(170, 580, 172, 668, 7, B[2]) + P('M104 556C130 550 166 552 184 562C190 574 190 590 186 612L176 606L168 614L158 606C158 594 156 588 150 586L96 590Z', C[2], 4) + at(171, 682, .95, shoe('#4a2a26'));
  /* Mantel mit Brustkorb */
  g += P('M50 466C40 510 36 560 40 604C60 614 104 612 120 600C128 560 126 500 118 462C100 446 66 446 50 466Z', H(C[2], [.5, C[1]], C[1]), 4);
  g += P('M82 454C80 500 84 548 96 592L120 594C127 556 125 500 117 462C106 450 92 448 82 454Z', '#1e1226', 0);
  const rc = S.clip('M82 454C80 500 84 548 96 592L120 594C127 556 125 500 117 462C106 450 92 448 82 454Z');
  g += `<g ${rc}>` + [474, 489, 504, 519].map((y, i) => L(`M78 ${y - 4}Q98 ${y + 8} 124 ${y - 2}`, B[1], 6.4)).join('') + L('M106 466V526', B[0], 6) + L('M92 540Q100 560 98 592', B[1], 7) + P('M88 566Q106 556 124 566L122 596H92Z', B[1], 3) + '</g>';
  g += P('M100 458L110 458L112 470L117 512L108 526L100 512L101 470Z', '#c03838', 3) + L('M104 480L114 486M103 494L115 500', '#ffc060', 2.4, .8);
  g += P('M80 452C70 470 72 490 84 514L96 498C88 484 86 468 92 452Z', C[0], 3.4) + L('M50 480Q46 540 48 598', C[2], 3, .8) + P('M58 566l12 -2l1 12l-12 2Z', '#8a7a4a', 2.4) + L('M60 572l-4 3M70 568l4 -2', '#e8d8b4', 1.8);
  /* Hals + Schaedel */
  g += [[92, 450], [95, 440], [98, 430]].map(q => EL(q[0], q[1], 8.5, 5.6, B[1], 3)).join('');
  const jaw = P('M-18 6C-12 24 -2 32 12 32C26 31 33 24 33 13L30 8L-4 6Z', B[1], 3.6) + P('M4 10H31V16Q18 20 5 16Z', B[0], 2.4) + L('M11 11V17M17 11V18M23 11V17', OL, 1.9);
  g += `<g transform="translate(98 428)"><g class="bu-skull">` + `<g transform="translate(-4 -12)"><g class="bu-jaw"><g transform="translate(4 10)">${jaw}</g></g></g>` +
    P('M-30 -32C-32 -62 -8 -74 12 -72C36 -69 46 -50 42 -30C41 -22 38 -18 38 -12C37 -6 36 2 32 6H2C-2 -2 -8 -4 -16 -6C-26 -10 -29 -20 -30 -32Z', H(B[2], [.35, B[1]], B[0]), 3.8) + EL(8, -26, 10.5, 11.5, '#1a0e20', 2.6) + EL(31, -26, 7.5, 10.5, '#1a0e20', 2.6) + P('M21 -14L26 -5L18 -6Z', '#1a0e20', 1.6) + L('M4 -42Q10 -46 17 -42M27 -41Q32 -44 37 -40', B[2], 2.8) + EL(9, -23, 2.4, 2.4, '#ffd070') + EL(31, -23, 2.2, 2.2, '#ffd070') +
    P('M4 1H31V7Q18 9 4 7Z', B[0], 2.4) + L('M10 2V8M16 2V8M22 2V8M27 2V8', OL, 1.8) + L('M-12 -20Q-16 -14 -12 -8', B[2], 2.4, .8) + L('M-20 -48L-14 -42L-17 -36', '#8a7458', 2.2) +
    /* Melone */ P('M-32 -54C-32 -92 -10 -104 10 -102C32 -100 42 -82 38 -56Q4 -48 -32 -54Z', H('#3a2a20', [.45, '#7a5638'], '#4e3424'), 4) + P('M-32 -64Q4 -56 39 -66L38 -55Q4 -46 -32 -53Z', '#a83838', 3) + P('M-46 -55C-30 -64 -20 -54 4 -53C26 -53 36 -64 54 -56C50 -44 26 -40 4 -41C-20 -42 -40 -42 -46 -55Z', '#6a4a30', 4) + L('M-18 -84Q-10 -94 2 -95', '#c89a6a', 3, .4) + '</g></g>';
  /* vorderes Bein */
  g += bone(146, 592, 143, 672, 8) + bone(137, 594, 136, 668, 4, B[1]) + `<g transform="translate(143 684)"><g transform="translate(-12 12)"><g class="bu-foot"><g transform="translate(12 -12)">${shoe('#6a3c30')}</g></g></g></g>` + P('M44 568C80 556 130 558 156 568C166 578 164 598 160 622L150 615L142 624L132 615L124 620C126 606 124 600 118 600L50 606C38 598 38 578 44 568Z', V(C[0], C[1]), 4) + L('M130 572Q146 574 150 590M60 590Q86 596 112 592', C[2], 3, .8) + P('M88 572h16v13h-16Z', '#8a5a5a', 2.6) + L('M86 578h-4M106 578h4M94 570v-3M98 587v3', '#e8d8b4', 2);
  /* vorderer Arm mit Nummer */
  const tk = `<g transform="translate(150 506) rotate(7)">` + P('M-32 -46H30V-10L24 -6L30 -2V4H-32V-2L-26 -6L-32 -10Z', '#fff3d2', 3.6) + TXT(-1, -12, 32, '46', '#b02c30') + L('M-26 -2H24', '#b8a07c', 2, .8, 'stroke-dasharray="3 4"') + '</g>';
  g += bone(92, 546, 134, 522, 5.4) + bone(90, 538, 132, 515, 4, B[1]) + EL(138, 514, 9, 8.5, B[0], 3) + tk + L('M138 511L150 500M141 515L154 506M141 519L154 512', OL, 8) + L('M138 511L150 500M141 515L154 506M141 519L154 512', B[0], 3.6);
  g += P('M52 462C42 480 42 524 54 548C62 562 82 564 96 556L112 546L102 524L84 532C80 512 84 486 80 468C74 454 58 452 52 462Z', H(C[1], [.5, C[0]], C[1]), 4) + L('M58 486Q54 520 66 540M104 530l7 12', C[2], 3, .8) + P('M50 462C56 448 74 448 84 460C84 470 78 474 68 474C58 474 50 470 50 462Z', C[0], 0, '', 'opacity=".5"');
  return g; }

EVBG2.bureau = () => { const S = mk(2205), {R, add, V, H, rad, glow} = S;
  /* Wand links gruen, Mitte Aktenschraenke, rechts Schalter */
  add(RC(-20, -10, 1320, 740, V('#173a38', [.5, '#245a52'], '#16302e'), 0)); { let d = ''; for(let y = 20; y < 520; y += 46) for(let x = (y / 46 | 0) % 2 * 24 - 6; x < 220; x += 48) d += `M${x} ${y - 9}l6 9l-6 9l-6 -9Z`; add(`<path d="${d}" fill="#3f8a78" opacity=".28"/>`); }
  add(files(S, 236, 6, 1016, 648, 78, 58), P('M224 -10H240V660H224ZM1010 -10H1024V660H1010Z', H('#8a5430', '#4a2818'), 4));
  /* Leiter an den Schraenken */
  add(L('M1006 660L962 -10M940 660L902 -10', OL, 14), L('M1006 660L962 -10M940 660L902 -10', '#a86e3c', 7), L('M909 90H966M915 190H974M921 290H980M928 390H986M934 490H993M939 590H1000', OL, 12), L('M909 90H966M915 190H974M921 290H980M928 390H986M934 490H993M939 590H1000', '#c08850', 5.5));
  /* Milchglasfenster mit Zahnraedern dahinter */
  const wd = 'M26 346V212C26 168 60 150 100 150C140 150 174 168 174 212V346Z', wc = S.clip(wd); const gr = (x, y, r, n, c, rev, d) => `<g transform="translate(${x} ${y})"><g class="bu-gear${rev ? ' r' : ''}" style="animation-duration:${d}s">${gear(r, n, c)}</g></g>`;
  add(glow(100, 250, 190, 190, '#ffd070', .4, 'ea-flick'), P(wd, V('#ffe6a0', '#e89a48'), 0), `<g ${wc}><g opacity=".82">${gr(74, 224, 48, 14, '#b8762e', 0, 20) + gr(146, 274, 36, 10, '#9a5c28', 1, 14.3) + gr(58, 318, 34, 10, '#a86830', 1, 14.3) + gr(150, 190, 22, 8, '#8a5024', 1, 11.4)}</g><rect x="20" y="140" width="160" height="210" fill="#dff4e8" opacity=".34"/>`, L('M40 200L90 150M36 250L120 166M120 340L170 290', '#fff', 7, .16), '</g>', P(wd, 'none', 11), L(wd, '#c08a44', 5), L('M100 152V346M28 246H172', OL, 9), L('M100 152V346M28 246H172', '#c08a44', 4), RC(14, 342, 172, 15, V('#c08a44', '#7a4a24'), 4, 3));
  /* Anzeige */
  add(L('M58 -10V58M142 -10V58', OL, 7), L('M58 -10V58M142 -10V58', '#c08a44', 3), RC(36, 54, 128, 82, V('#d8a050', '#8a5426'), 4.5, 7), TXT(100, 71, 12.5, 'NOW SERVING', '#3a1e14', 'letter-spacing="1"'));
  const dg = (x, t) => { const cT = S.clip(`M${x - 24} 77H${x + 24}V103H${x - 24}Z`), cB = S.clip(`M${x - 24} 103H${x + 24}V130H${x - 24}Z`), n = TXT(x, 120, 44, t, '#ffe6b0'), T = RC(x - 23, 77, 46, 26, '#3a2c34', 0) + `<g ${cT}>${n}</g>`, Bo = RC(x - 23, 103, 46, 26, '#2a1e26', 0) + `<g ${cB}>${n}</g>`;
    return RC(x - 24, 76, 48, 54, '#1a1018', 3.4, 4) + T + Bo + `<g class="bu-f1"><rect x="${x - 23}" y="77" width="46" height="26" fill="#54424c"/><g ${cT}>${n}</g></g><g class="bu-f2"><rect x="${x - 23}" y="103" width="46" height="26" fill="#43333c"/><g ${cB}>${n}</g></g>` + L(`M${x - 23} 103H${x + 23}`, '#0c060c', 3); };
  add(dg(73, '4'), dg(127, '6'));
  /* Rohrpost: zwei Glasrohre */
  const tube = (x, y1, cls, dl) => { const c = S.clip(`M${x - 13} -20H${x + 13}V${y1}H${x - 13}Z`); let r = ''; for(let y = 60; y < y1; y += 118) r += RC(x - 17, y, 34, 11, V('#f0c468', '#9a6428'), 3.4, 3);
    return RC(x - 13, -20, 26, y1 + 20, '#0e2a30', 0, 0, 'opacity=".75"') + `<g ${c}><g class="${cls}" style="animation-delay:${dl}s"><g transform="translate(${x} 0)">${RC(-9, -26, 18, 50, H('#8a3a2c', [.4, '#d86a4a'], '#7c2e28'), 3, 7)}${RC(-10, -20, 20, 8, '#e8b450', 2.6, 2)}${RC(-10, 10, 20, 8, '#e8b450', 2.6, 2)}${RC(-6, -8, 12, 14, '#f4ead0', 2, 1)}</g></g></g>` + `<rect x="${x - 13}" y="-20" width="26" height="${y1 + 20}" fill="${H([0, '#bff4f0', .5], [.3, '#bff4f0', .1], [.75, '#bff4f0', .06], [1, '#bff4f0', .35])}"/>` + L(`M${x - 13} -20V${y1}M${x + 13} -20V${y1}`, OL, 3.6) + L(`M${x - 7} -10V${y1}`, '#fff', 2.4, .3) + r; };
  add(tube(202, 700, 'bu-cup', 0));
  /* Boden */
  add(S.floor(640, ['#5a3826', '#3a2016'], 640, 200), L('M-20 640H1300', OL, 5)); add(RC(-20, 626, 246, 16, V('#7a4a2a', '#4a2a18'), 4));
  /* Bank */
  add(EL(100, 704, 108, 10, '#000', 0, '', 'opacity=".4"'), P('M10 500H22V700H10ZM176 500H188V700H176Z', H('#6a4024', '#8a5a34'), 3.6), RC(2, 506, 194, 16, V('#a8703e', '#7a4a28'), 3.8, 3), RC(2, 532, 194, 16, V('#a8703e', '#7a4a28'), 3.8, 3), RC(-2, 598, 200, 15, V('#b87c44', '#7a4a28'), 4, 3));
  add(skeleton(S));
  /* Spinnweben: Hut - Bank, Spinne am Fenster */
  add(L('M14 504Q16 430 22 360M14 504Q34 482 54 474M22 360Q32 420 54 474M15 480Q24 480 31 490M16 450Q28 450 40 478M18 420Q28 418 38 436M20 390Q24 390 27 396', '#e8f4f0', 1.8, .5), `<g ${S.clip('M150 357H240V470H150Z')}><g class="bu-spi">${L('M182 320V392', '#e8f4f0', 1.6, .7) + L('M182 398q-12 -12 -14 -2M182 398q12 -12 14 -2M182 400q-13 -4 -13 6M182 400q13 -4 13 6M182 402q-9 2 -9 11M182 402q9 2 9 11', OL, 2.2) + EL(182, 402, 6.4, 7.4, '#3a2430', 2.4) + EL(182, 394, 3.8, 3.6, '#5a3a48', 2) + EL(180.6, 393, 1, 1, '#ffd070') + EL(183.6, 393, 1, 1, '#ffd070')}</g></g>`);

  /* ---- Schalter rechts ---- */
  add(tube(1034, 480, 'bu-cap', 0));
  add(RC(1050, 96, 236, 400, V('#3a2018', '#24120e'), 0), glow(1168, 250, 190, 210, '#ffc868', .5, 'ea-flick')); { let d = ''; for(let y = 150; y < 470; y += 40) d += `M1056 ${y}H1284`; for(let y = 150, k = 0; y < 470; y += 40, k++) for(let x = 1072 + k % 2 * 18; x < 1284; x += 38) d += `M${x} ${y}v-${28 + (x * 7 + y) % 9}h9v${28 + (x * 7 + y) % 9}`; add(L(d, '#8a5a34', 2.6, .4)); }
  add(RC(1044, 110, 15, 370, H('#f0c468', [.5, '#c08a3c'], '#7a4a22'), 4.2, 2));
  /* Arme hinter dem Koerper */
  const cx = 1158; add(arm(S, 'k', cx - 8, 282, {back:L('M0 0L20 0', OL, 8) + L('M0 0L20 0', BR[1], 3.6) + P('M14 -6C22 -22 46 -24 58 -4L60 8H10Z', V('#3f9a72', '#1e5a48'), 3.6) + RC(8, 6, 54, 6, '#e8b450', 3, 2) + EL(35, 14, 11, 6, '#fff6c0', 2.4)}));
  add(arm(S, 'c', cx - 34, 300, {back:`<g transform="scale(1 -1)">${sheet(42, 60)}</g>`}), arm(S, 'd', cx + 34, 300, folder), arm(S, 'm', cx - 36, 336, {back:`<g transform="scale(1 -1)">${sheet(36, 44, P('M20 14h10v10h-10Z', '#d83a34', 2))}</g>`}), arm(S, 'n', cx + 36, 330, tick));
  /* Rumpf */
  add(P(`M${cx - 52} 292C${cx - 50} 270 ${cx - 24} 262 ${cx} 262C${cx + 24} 262 ${cx + 50} 270 ${cx + 52} 292L${cx + 42} 486H${cx - 42}Z`, H(BR[2], [.3, BR[1]], [.5, BR[0]], [.75, BR[1]], BR[2]), 4.5));
  const ve = `M${cx - 44} 276L${cx - 14} 268L${cx} 330L${cx + 14} 268L${cx + 44} 276L${cx + 40} 486H${cx - 40}Z`; add(P(ve, H('#1c4a40', [.4, '#2f7a64'], '#1c4a40'), 3.8), L(`M${cx} 332V486`, OL, 3), P(`M${cx - 14} 268L${cx} 330L${cx - 24} 306Z`, '#3f947a', 3), P(`M${cx + 14} 268L${cx} 330L${cx + 24} 306Z`, '#3f947a', 3), [350, 378, 406, 434].map(y => EL(cx + 7, y, 3.6, 3.6, '#f0c050', 2.2)).join(''), L(`M${cx - 30} 380Q${cx - 14} 396 ${cx + 6} 380`, '#f0c050', 2.6), P(`M${cx - 34} 374h14v7h-14Z`, '#3f947a', 2.4));
  [300, 336, 372, 408].forEach(y => add(EL(cx - 42 + (y - 300) * .05, y, 7, 9, BR[2], 3.4), EL(cx + 42 - (y - 300) * .05, y, 7, 9, BR[2], 3.4)));
  add(EL(cx - 27, 312, 15, 15, BR[2], 3.6), EL(cx + 27, 316, 15, 15, BR[2], 3.6));
  add(RC(cx - 12, 244, 24, 24, H('#5a5664', [.5, '#a8a4b4'], '#5a5664'), 3.4, 2), L(`M${cx - 11} 252H${cx + 11}M${cx - 11} 259H${cx + 11}`, OL, 2.4));
  add(P(`M${cx} 274L${cx - 20} 264V286ZM${cx} 274L${cx + 20} 264V286Z`, '#c8383c', 3.4), EL(cx, 275, 5, 6, '#e85a50', 3));
  /* Kopf: Messinggehaeuse mit gruenem Augenschirm */
  const hd = 'M-36 -34C-36 -58 -20 -66 0 -66C20 -66 36 -58 36 -34V16C36 26 30 32 20 32H-20C-30 32 -36 26 -36 16Z';
  add(`<g transform="translate(${cx} 214)"><g class="bu-head" style="transform-origin:0 34px">` + RC(-44, -20, 10, 24, BR[2], 3.4, 3) + RC(34, -20, 10, 24, BR[2], 3.4, 3) + P(hd, H(BR[2], [.3, BR[1]], [.5, BR[0]], [.75, BR[1]], BR[2]), 4.4) + L('M-26 -44Q-18 -56 -4 -58', '#fff2c8', 4, .35) +
    EL(-15, -8, 14, 14, '#4a2a14', 3.6) + EL(15, -8, 14, 14, '#4a2a14', 3.6) + `<g class="bu-eye">${EL(-15, -5, 7, 7, rad([[0, '#fffbe0'], [.6, '#ffe07a'], [1, '#f09a30']]), 2)}${EL(15, -5, 7, 7, rad([[0, '#fffbe0'], [.6, '#ffe07a'], [1, '#f09a30']]), 2)}</g>` + P('M-29 -10A14 14 0 0 1 -1 -10ZM1 -10A14 14 0 0 1 29 -10Z', BR[1], 3) +
    P('M-4 4L4 4L6 11H-6Z', BR[2], 2.6) + RC(-20, 15, 40, 11, '#2a1610', 3, 3) + L('M-12 16V25M-4 16V25M4 16V25M12 16V25', BR[0], 2.4) + [[-30, 24], [30, 24], [-30, -30], [30, -30]].map(q => EL(q[0], q[1], 2, 2, BR[3])).join('') +
    P('M-37 -32Q0 -44 37 -32V-42Q0 -54 -37 -42Z', '#2a1a1c', 3.4) + P('M-44 -24C-30 -44 30 -44 44 -24C30 -18 16 -24 0 -24C-16 -24 -30 -18 -44 -24Z', V('#6ae0a0', '#1f8a5a'), 3.6, OL, 'fill-opacity=".93"') + L('M-30 -30Q-14 -37 4 -37', '#e0ffe8', 2.6, .5) + '</g></g>');
  /* vordere Arme */
  add(arm(S, 'e', cx - 40, 372, lens), arm(S, 'g', cx + 40, 366, cup));
  /* Tresen */
  add(P('M1040 478H1300V500H1040Z', V('#d09450', '#8a5428'), 4.5), L('M1046 484H1290', '#ffe0a0', 2.6, .4));
  add(RC(1050, 500, 250, 240, H('#4a2818', [.5, '#6a3e26'], '#4a2818'), 4.5), RC(1060, 508, 232, 12, '#3a2014', 0));
  /* Aktenvernichter in der Front */
  let sp = ''; for(let i = 0; i < 13; i++){ const x = 1118 + i * 8.4, h = 92 + (i * 37 % 26); sp += `<path d="M${f(x)} 560C${f(x - 3)} ${560 + h * .3} ${f(x + 4)} ${560 + h * .6} ${f(x + (i % 3 - 1) * 2)} ${560 + h}" stroke="${OL}" stroke-width="7.4" fill="none"/><path d="M${f(x)} 560C${f(x - 3)} ${560 + h * .3} ${f(x + 4)} ${560 + h * .6} ${f(x + (i % 3 - 1) * 2)} ${560 + h}" stroke="${i % 4 ? '#f4ead0' : '#e0cfa8'}" stroke-width="4.4" fill="none"/>`; }
  add(RC(1098, 578, 140, 112, '#1c100e', 4, 4), `<g ${S.clip('M1100 580H1236V688H1100Z')}><g class="bu-strip">${sp}</g></g>`, RC(1086, 536, 164, 46, V('#a8a4b4', '#5e5a6c'), 4.4, 6), RC(1104, 546, 128, 9, '#14101a', 3, 3), L('M1096 544H1130', '#fff', 2.6, .3), EL(1100, 568, 4.5, 4.5, '#ff5a48', 2.4, OL, 'class="ea-shim"'), EL(1114, 568, 4.5, 4.5, '#6ae08a', 2.4), TXT(1182, 574, 13, 'CORRECTIONS', '#2a2230'));
  { let pi = ''; for(let i = 0; i < 20; i++){ const x = R(1104, 1232), y = R(672, 690); pi += `M${f(x)} ${f(y)}q${f(R(-12, 12))} ${f(R(-16, -4))} ${f(R(-16, 16))} ${f(R(-6, 4))}`; } add(L(pi, OL, 7), L(pi, '#f4ead0', 4)); }
  add(P('M1090 688H1246V720H1090Z', V('#8a5630', '#5a341e'), 4), L('M1100 700H1236', '#c08a50', 2.4, .5));
  /* auf dem Tresen: Formulare, Stempelkissen, Glocke */
  add(P('M1072 478L1080 466H1142L1138 478Z', '#e0cfa8', 3.2), P('M1070 472L1080 460H1144L1138 472Z', '#f8efd6', 3.2), L('M1086 464H1120M1083 468H1126', '#8a7a64', 1.8, .8), G(TXT(0, 0, 9, 'VOID', '#d83a34'), 'translate(1108 470)', 'class="bu-ink"'));
  add(P('M1204 478L1210 468H1254L1252 478Z', '#f8efd6', 3.2), L('M1214 471H1244', '#8a7a64', 1.8, .8));
  /* arbeitende Arme vor dem Koerper, Hand ueber dem Tresen */
  add(arm(S, 'h', cx - 38, 408, quill), arm(S, 'i', cx + 38, 408, {back:sheet(30, 30)}), arm(S, 'a', cx - 27, 312, stamp), arm(S, 'b', cx + 27, 316, stamp));
  /* Rahmen, Gitter, Schild */
  { let b = ''; for(let x = 1078; x < 1280; x += 23) b += `M${x} 112V140`; add(L(b, OL, 10), L(b, '#d8a048', 4.5)); let t = ''; for(let x = 1078; x < 1280; x += 23) t += P(`M${x - 6} 138H${x + 6}L${x} 152Z`, '#e8b450', 2.8); add(t, RC(1052, 122, 240, 8, '#d8a048', 3.2, 2)); }
  add(RC(1046, 50, 232, 62, V('#7a4628', '#4e2a18'), 5, 7), RC(1052, 56, 220, 50, 'none', 2.6, 5, '', '#e8b450'), TXT(1162, 78, 17.5, 'BUREAU OF MINOR', '#ffe0a0', 'letter-spacing=".6"'), TXT(1162, 99, 19, 'CORRECTIONS', '#ffe0a0', 'letter-spacing="1"'));
  /* rieselndes Papier */
  [[258, 0, .9], [1012, -2.1, .8], [620, -3.3, .9], [60, -1.2, .7]].forEach(q => add(`<g transform="translate(${q[0]} 0)"><g class="bu-pap" style="animation-delay:${q[1]}s"><g transform="scale(${q[2]})">${P('M-13 -17L12 -19Q15 0 14 16L-12 19Q-15 0 -13 -17Z', '#f4ead0', 3) + L('M-7 -9L7 -10M-8 -2L8 -3M-8 5L4 4', '#8a7a64', 2, .8)}</g></g></g>`));
  add(S.motes(20, '#ffe0a0', 0, 1280, 120, 640)); return S.end(.45); };
window.BUART = {gear, skeleton, TXT};

/* ---- Optionsbilder 64x64 ---- */
const O = '#140a1a', p = (d, c, w = 2.2, e = '') => P(d, c, w, O, e), e = (x, y, a, b, c, w = 0) => EL(x, y, a, b, c, w, O), shd = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${f(w * .14)}" fill="#000" opacity=".42"/>`;
let n = 0;
const ico = fn => { const id = 'bui' + (++n) + '_'; let d = '', m = 0; const g = (a, t = '') => { const i = id + m++, st = a.map((c, j) => Array.isArray(c) ? c : [j / (a.length - 1), c]).map(([q, c, k]) => `<stop offset="${q}" stop-color="${c}"${k == null ? '' : ` stop-opacity="${k}"`}/>`).join(''); d += t === 'r' ? `<radialGradient id="${i}">${st}</radialGradient>` : `<linearGradient id="${i}" x2="${t ? 1 : 0}" y2="${t ? 0 : 1}">${st}</linearGradient>`; return `url(#${i})`; }; const cl = q => { const i = id + m++; d += `<clipPath id="${i}"><path d="${q}"/></clipPath>`; return `clip-path="url(#${i})"`; }; const b = fn(g, cl); return `<svg viewBox="0 0 64 64" width="64" height="64"><defs>${d}</defs>${b}</svg>`; };
const halo = (g, x, y, r, c, o = .5) => e(x, y, r, r, g([[0, c, o], [.5, c, o * .5], [1, c, 0]], 'r'));
const star = (x, y, r, c = '#fff6b8') => P(`M${x} ${y - r}Q${x + r * .15} ${y - r * .15} ${x + r} ${y}Q${x + r * .15} ${y + r * .15} ${x} ${y + r}Q${x - r * .15} ${y + r * .15} ${x - r} ${y}Q${x - r * .15} ${y - r * .15} ${x} ${y - r}Z`, c, 0);
const T = (x, y, s, t, c, x2 = '') => `<text x="${x}" y="${y}" font-family="'Lilita One',sans-serif" font-size="${s}" text-anchor="middle" fill="${c}" ${x2}>${t}</text>`;
EVI.buFile = ico(g => halo(g, 30, 36, 30, '#ff6a5a', .42) + shd(30, 60.5, 22) + G(p('M-15 -22H15Q18 -22 18 -19V19Q18 22 15 22H-15Q-18 22 -18 19V-19Q-18 -22 -15 -22Z', g(['#f6ecd2', '#cdb98e']), 2.4) + p('M-13.5 -17.5H13.5V-1H-13.5Z', g(['#5a8ad0', '#2a4a8c']), 1.8) + p('M-12.6 -2L-5 -11L0 -6L5 -13L12.6 -2Z', '#7ad0a0', 1.5) + e(8, -13, 2.3, 2.3, '#ffe27a') + L('M-12 5H12M-12 10H12M-12 15H6', '#8a7a5a', 2, .75), 'translate(27 37) rotate(-7)') +
  G(`<rect x="-20" y="-8" width="40" height="16" rx="2.5" fill="none" stroke="${O}" stroke-width="5.4"/><rect x="-20" y="-8" width="40" height="16" rx="2.5" fill="#fff2e0" fill-opacity=".82" stroke="#e02c2c" stroke-width="2.6"/>` + T(0, 5.4, 15, 'VOID', '#e02c2c', 'letter-spacing="1"'), 'translate(27 45) rotate(-16)') +
  G(p('M-4 -15C-7 -22 7 -22 4 -15L3.4 -5H-3.4Z', g(['#c8643a', '#7a3220'], 1), 2.2) + p('M-10 -5H10L11 3H-11Z', g(['#e8b450', '#9a6428']), 2.2) + p('M-11 3H11V7H-11Z', '#d83a34', 2), 'translate(50 21) rotate(24)') + L('M36 9l-3 -4M43 5l-1 -4M34 17l-5 -1', '#ffd0a0', 2, .8));
EVI.buSign = ico(g => halo(g, 30, 36, 30, '#ffd070', .45) + shd(29, 61, 22) + G(p('M-18 -24H11L19 -16V23H-18Z', g(['#fff8e4', '#dcc898']), 2.4) + p('M11 -24V-16H19Z', '#c8b07c', 2) + L('M-12 -16H5M-12 -10H13M-12 -4H13M-12 2H8', '#9a8a68', 2, .85) + L('M-12 15Q-9 7 -6 13T-1 12Q1 8 4 13', '#2c4ea0', 2.2), 'translate(26 35) rotate(-4)') +
  e(43, 48, 8.6, 8.6, '#c82c34', 2.3) + p('M36 53L33.5 62.5L39 60L43 63.5L45.5 56Z', '#a01c28', 2) + e(43, 48, 8.6, 8.6, g(['#f0585a', '#b01e2c']), 2.3) + e(43, 48, 5.2, 5.2, '#8c1420') + star(43, 48, 4.4, '#ff9a8c') +
  p('M31 47L37 34C36 22 44 8 59 3C61 16 54 31 41 37L33 48Z', g(['#7ad8ff', '#2a6ac0']), 2.3) + L('M33 46C40 32 47 18 57 6', '#e8f8ff', 1.7) + L('M43 24L39 22M48 17L44 13M46 27L51 28M50 20L55 20', O, 1.5, .55) + L('M31 48L33 45', O, 2.8));
EVI.buRefund = ico(g => { const coin = (x, y, r = 6) => p(`M${x - r} ${y}V${y + 2.8}A${r} ${r * .42} 0 0 0 ${x + r} ${y + 2.8}V${y}Z`, '#c07a1c', 1.8) + e(x, y, r, r * .42, '#ffd24a', 1.8), card = (x, y, a, c) => G(p('M-9 -12.5H9V12.5H-9Z', '#f4d070', 2) + p('M-6.6 -10H6.6V10H-6.6Z', c, 1.3) + P('M0 -5L4 0L0 5L-4 0Z', '#ffe08a', 0), `translate(${x} ${y}) rotate(${a})`);
  return halo(g, 32, 26, 30, '#ffd24a', .5) + shd(32, 61, 28) + card(14, 23, -16, '#b03a3a') + card(24, 20, -4, '#3a6ab8') + card(34, 21, 9, '#7a48b8') + [[49, 32], [40, 33.5], [49, 28], [51, 24], [46, 20], [50, 16]].map(q => coin(...q)).join('') +
  p('M7 33H57L60 42H4Z', '#2c1810', 2.2) + [[17, 36], [29, 36.6], [41, 36.2], [51, 37], [23, 38.6], [35, 39], [46, 39]].map(q => coin(q[0], q[1], 5)).join('') + p('M3 42H61V58Q61 61 58 61H6Q3 61 3 58Z', g(['#b87c44', '#6a3e22']), 2.4) + L('M6 45.5H58', '#f0c88a', 1.7, .5) + p('M24 48H40V51Q40 56 32 56Q24 56 24 51Z', g(['#ffe08a', '#b0742c']), 2) + e(9.5, 51.5, 2, 2, '#e8b450', 1.3) + e(54.5, 51.5, 2, 2, '#e8b450', 1.3) + star(57, 10, 3.6) + star(6, 9, 3); });
EVI.buNumber = ico(g => halo(g, 32, 34, 30, '#7ae0c0', .4) + shd(32, 61, 22) + p('M9 22V9Q9 3 15 3H49Q55 3 55 9V22Z', g(['#f0c060', '#96602a']), 2.4) + e(32, 11.5, 3.2, 3.2, '#ff6a5a', 1.8) + p('M14 17H50V23H14Z', '#1c1014', 2) + L('M14 7.5Q16 6 20 6', '#fff4cc', 1.8, .5) + p('M17 20H47V54L43.25 50.5L39.5 54L35.75 50.5L32 54L28.25 50.5L24.5 54L20.75 50.5L17 54Z', g([[0, '#cdb98e'], [.18, '#fff6dc'], [1, '#f0e0b8']]), 2.3) + T(32, 46, 20, '47', '#b8282e') + L('M21 27.5H43', '#a8946c', 1.8, .8, 'stroke-dasharray="2.4 2.6"') + star(54, 33, 3.4, '#e0fff0') + star(10, 40, 3, '#e0fff0'));
})();
