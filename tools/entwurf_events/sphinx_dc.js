/* ENTWURF 01.01.2027: The Sphinx's Wager (Wueste). Szene, Optionsbilder, Rate-Moment. Nur zur Ansicht, nicht eingehaengt.
   Braucht EVART (ev2/c30/evart_1222.js). Uebernahme spaeter: EVBG2.sphinx, EVI.sx*, CSS #sxCss. Bewegung nur transform/opacity. */
(() => {
const {mk, OL, f, crv, poly, P, L, EL, RC, G, at} = EVART, {sin, cos, PI} = Math;
{ document.getElementById('sxCss')?.remove(); const st = document.createElement('style'); st.id = 'sxCss'; st.textContent = `
.sx-lid{animation:sxLid 5s ease-in-out infinite}@keyframes sxLid{0%,8%{transform:translateY(0)}20%{transform:translateY(-9px)}24%{transform:translateY(-7px)}32%,64%{transform:translateY(-27px)}66%{transform:translateY(0)}68.5%,88%{transform:translateY(-27px)}97%,100%{transform:translateY(0)}}
.sx-lid2{animation:sxLid2 5s ease-in-out infinite}@keyframes sxLid2{0%,30%{transform:translateY(0)}42%,80%{transform:translateY(-9px)}92%,100%{transform:translateY(0)}}
.sx-iris{animation:sxIris 5s ease-in-out infinite}@keyframes sxIris{0%,36%{transform:translateX(0)}42%,56%{transform:translateX(-4px)}64%,76%{transform:translateX(-2px)}84%,100%{transform:translateX(0)}}
.sx-head{animation:sxHead 5s ease-in-out infinite}@keyframes sxHead{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-3px) rotate(-.7deg)}}
.sx-breath{animation:sxBr 5s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}@keyframes sxBr{0%,100%{transform:scale(1)}50%{transform:scale(1.004,1.012)}}
.sx-ear{animation:sxEar 5s ease-in-out infinite;transform-box:fill-box;transform-origin:60% 100%}@keyframes sxEar{0%,70%,82%,100%{transform:rotate(0)}74%{transform:rotate(-9deg)}78%{transform:rotate(3deg)}}
.sx-t{animation:sxTail 2.5s ease-in-out infinite}@keyframes sxTail{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
.sx-tip{animation:sxTip 5s ease-in-out infinite}@keyframes sxTip{0%,100%{transform:rotate(-7deg)}22%{transform:rotate(15deg)}34%{transform:rotate(-12deg)}48%{transform:rotate(9deg)}70%{transform:rotate(-4deg)}}
.sx-gr{animation:sxGr 1.25s linear infinite}@keyframes sxGr{from{transform:translateY(0);opacity:0}12%{opacity:1}80%{opacity:.9}to{transform:translateY(var(--h));opacity:0}}
.sx-heat{animation:sxHeat 2.5s ease-in-out infinite alternate}@keyframes sxHeat{from{transform:translate(-9px,0);opacity:.35}to{transform:translate(9px,-4px);opacity:.9}}
.sx-bug{animation:sxBug 10s linear infinite}@keyframes sxBug{0%{transform:translate(-40px,0);opacity:1}12%{transform:translate(40px,-3px)}18%{transform:translate(40px,-3px)}46%{transform:translate(330px,2px);opacity:1}50%,99.9%{transform:translate(338px,16px);opacity:0}100%{transform:translate(-40px,0);opacity:0}}
.sx-leg{animation:sxLeg .3s linear infinite alternate}@keyframes sxLeg{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}
.sx-claw{animation:sxClaw 5s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 0}@keyframes sxClaw{0%,40%,60%,100%{transform:translateY(0)}46%,54%{transform:translateY(-5px)}}
.sx-wind{animation:sxWind 5s ease-in-out infinite}@keyframes sxWind{0%{transform:translateX(-60px);opacity:0}30%,65%{opacity:.5}100%{transform:translateX(110px);opacity:0}}
`; document.head.appendChild(st); }

/* gewaehlter Kartenruecken als Teilbild (Breite 100, Hoehe 153) */
const backSvg = id => { const B = CARD_BACKS[id || cardBackId] || CARD_BACKS.abyss; return `<svg x="0" y="0" width="100" height="153" viewBox="0 0 100 153" overflow="hidden">${B.svg('sxb' + Math.random().toString(36).slice(2, 7))}</svg>`; };

/* Felswand: pts = Kante (von oben nach unten), side -1 = Wand links davon, 1 = rechts davon; Schichten folgen der Kante */
function cliff(S, pts, side, c, sw = 4){ const ex = side < 0 ? -40 : 1320, d = `M${ex} -20L` + pts.map(q => q.join(' ')).join('L') + `L${ex} 740Z`, cl = S.clip(d), xs = y => { for(let i = 1; i < pts.length; i++) if(y <= pts[i][1]){ const a = pts[i - 1], b = pts[i], t = (y - a[1]) / (b[1] - a[1] || 1); return a[0] + (b[0] - a[0]) * t; } return pts[pts.length - 1][0]; };
  let b = '', l = '', y = 20, i = 0; while(y < 700){ const h = S.R(26, 62), e = xs(y), y2 = y + S.R(-8, 8); if(i % 2) b += `<path d="M${ex} ${f(y2)}Q${f((ex + e) / 2)} ${f(y - S.R(4, 14))} ${f(e + side * -12)} ${f(y)}L${f(xs(y + h) + side * -12)} ${f(y + h)}Q${f((ex + e) / 2)} ${f(y + h - S.R(2, 10))} ${ex} ${f(y2 + h)}Z" fill="${i % 4 === 1 ? c[2] : c[0]}" opacity=".6"/>`;
    l += `M${f(e)} ${f(y)}Q${f(e + side * 34)} ${f(y - 4)} ${f(e + side * S.R(44, 110))} ${f(y2)}`; if(S.R() < .6){ const x = e + side * S.R(14, 90); l += `M${f(x)} ${f(y)}l${f(S.R(-4, 4))} ${f(h * .5)}l${f(S.R(-5, 5))} ${f(h * .42)}`; } y += h; i++; }
  const rim = pts.map((q, k) => (k ? 'L' : 'M') + f(q[0] + side * 5) + ' ' + q[1]).join('');
  return P(d, c[1], 0) + `<g ${cl}>${b}${L(l, c[3], 2.4, .7)}${L(rim, c[4], 5, .55)}</g>` + P(d, 'none', sw); }

/* Rieselnder Sand: Strahl + Koerner */
const fall = (S, x, y, h, w, n = 8) => { let g = `<path d="M${f(x - w * .5)} ${y}Q${f(x - w * .3)} ${f(y + h * .5)} ${f(x - w * .9)} ${f(y + h)}H${f(x + w * .9)}Q${f(x + w * .3)} ${f(y + h * .5)} ${f(x + w * .5)} ${y}Z" fill="${S.lin([[0, '#ffdf9a', .85], [.7, '#f6c878', .5], [1, '#f6c878', 0]])}"/>`;
  for(let i = 0; i < n; i++) g += `<circle class="sx-gr" style="--h:${f(h * S.R(.9, 1.1))}px;animation-delay:-${f(1.25 * i / n)}s" cx="${f(x + S.R(-.7, .7) * w)}" cy="${f(y)}" r="${f(S.R(1.3, 2.4))}" fill="${i % 3 ? '#ffe7ae' : '#d89a50'}"/>`; return g; };

/* Schwanz aus Gliedern: eine Farbschicht je Durchgang, damit keine Gelenkkanten entstehen */
const tail = (len, n, w0, w1, bend, tuft) => { const pass = (col, ex, tip) => { let s = tip; for(let i = n - 1; i >= 0; i--){ const w = w0 + (w1 - w0) * i / n; s = `<g transform="translate(0 ${i ? -len : 0}) rotate(${bend[i]})"><g class="${i === n - 1 ? 'sx-tip' : 'sx-t'}" style="animation-delay:-${f(2.5 - i * .17)}s"><path d="M0 0V${-len}" stroke="${col}" stroke-width="${f(w + ex)}" stroke-linecap="round" fill="none"/>${s}</g></g>`; } return s; };
  return pass(OL, 7.5, `<g transform="translate(0 ${-len})">${tuft(0)}</g>`) + pass('#cf9048', 0, `<g transform="translate(0 ${-len})">${tuft(1)}</g>`); };

const FUR = ['#f2c67c', '#d99b50', '#b06c34', '#7c4424'];
const fur = s => s.replace(/M(\d+) (\d+)q[^M]*/g, (m, x, y) => { x = +x; y = +y; return `M${x} ${y}q4 4 4 11M${x + 7} ${y + 3}q4 4 3 10`; });
/* Kopf: Ursprung Gesichtsmitte, Gesicht 120 breit */
function head(S){ const {V, H, rad, clip} = S; let g = '';
  const ear = s => `<g transform="scale(${s} 1)"><g class="sx-ear" style="animation-delay:${s < 0 ? -1.7 : 0}s">` + P('M44 -98C46 -128 58 -146 78 -150C92 -134 96 -106 84 -80Z', V(FUR[0], FUR[1]), 4) + P('M56 -98C58 -118 64 -130 75 -136C83 -122 84 -104 78 -88Z', '#8c4434', 0) + L('M60 -94Q62 -110 68 -118M68 -90Q71 -102 73 -110', '#f2c67c', 2.4, .6) + '</g></g>';
  g += ear(-1) + ear(1);
  /* Kopftuch: Fluegel seitlich, dann Haube */
  const wing = 'M50 -66C84 -62 112 -18 124 40C128 66 120 88 104 104L96 190C84 200 62 200 52 190L46 84Z';
  const W = s => { const cl = clip(wing); let st = ''; for(let i = 0; i < 9; i++){ const y = -40 + i * 27; st += `<path d="M40 ${y + 26}Q86 ${y + (i < 5 ? 2 : 24)} 134 ${y + (i < 5 ? 34 : 22)}V${y + (i < 5 ? 47 : 35)}Q86 ${y + (i < 5 ? 15 : 37)} 40 ${y + 39}Z" fill="#f0b640"/>`; }
    return `<g transform="scale(${s} 1)">` + P(wing, H('#1c2c70', [.55, '#2f55ac'], '#223c86'), 0) + `<g ${cl}>${st}<path d="M40 -70C64 -30 62 60 56 200H30V-70Z" fill="#0c1236" opacity=".5"/>${L('M58 -60C90 -50 114 -6 120 44', '#7fa4f0', 4, .4)}</g>` + P(wing, 'none', 4) + P('M52 178Q74 188 97 178L96 192C84 201 62 201 52 192Z', '#f0b640', 3.4) + '</g>'; };
  g += W(-1) + W(1);
  /* Gesicht */
  const face = 'M-58 -60C-62 -18 -58 18 -46 44C-34 68 -16 80 0 80C16 80 34 68 46 44C58 18 62 -18 58 -60Z', fc = clip(face);
  g += P(face, V(FUR[0], [.6, '#e6ae62'], FUR[1]), 0) + `<g ${fc}>` +
    P('M-64 -66C-50 -40 -54 20 -34 62L-70 90Z', FUR[2], 0, '', 'opacity=".55"') + P('M64 -66C52 -40 55 20 36 62L70 90Z', FUR[2], 0, '', 'opacity=".55"') +
    EL(0, 52, 38, 26, '#f8dca4', 0, '', 'opacity=".9"') + EL(-28, 24, 13, 7, '#ee9a62', 0, '', 'opacity=".4"') + EL(28, 24, 13, 7, '#ee9a62', 0, '', 'opacity=".4"') + `<path d="M-64 -66H64V-46Q0 -58 -64 -40Z" fill="#7c4424" opacity=".5"/></g>` + P(face, 'none', 4);
  /* Nase: Wurzel auf Augenhoehe */
  g += P('M-10 -16C-7 0 -9 14 -15 24Q0 30 15 24C9 14 7 0 10 -16Q0 -20 -10 -16Z', '#f6d294', 0) + L('M-11 -18C-7 -2 -9 12 -15 23M11 -18C7 -2 9 12 15 23', FUR[2], 2.6, .75) + P('M-15 22Q0 15 15 22Q13 32 0 38Q-13 32 -15 22Z', '#8c3c38', 3) + L('M-8 24Q-3 21 2 21', '#e09080', 2, .6);
  g += L('M0 38V45M0 45C-5 55 -20 56 -29 46M0 45C5 55 22 56 32 42', OL, 3.4) + L('M-9 64Q0 68 10 64', FUR[2], 2.6, .7);
  [[-22, 42], [-28, 36], [-18, 35], [22, 42], [28, 36], [18, 35]].forEach(q => g += EL(q[0] * 1, q[1] - 1, 1.5, 1.5, '#8a5230'));
  /* Augen */
  const eye = (s, big) => { const d = 'M-19 5C-13 -11 9 -14 20 -6C15 9 -7 14 -19 5Z', cl = clip(d); return `<g transform="translate(${s * 29} -8) scale(${s} 1)">` +
    P('M-23 8C-15 -17 11 -19 27 -11L40 -15L28 -3C18 14 -9 18 -23 8Z', '#1d2c6a', 0) + P(d, '#fff0c0', 0) + `<g ${cl}><g class="${big ? 'sx-iris' : ''}">${EL(1, -1, 12.5, 12.5, rad([[0, '#fff29a'], [.55, '#ffc22e'], [1, '#c8701a']]), 2)}${EL(1, -1, 3, 10, '#1a0c14')}${EL(-3, -5, 2.4, 2.4, '#fff')}</g><g class="${big ? 'sx-lid' : 'sx-lid2'}"><path d="M-30 -34H32V2Q4 18 -30 9Z" fill="${FUR[1]}"/><path d="M-30 9Q4 18 32 2" fill="none" stroke="${OL}" stroke-width="4"/><path d="M-22 -2Q2 6 24 -6" fill="none" stroke="${FUR[2]}" stroke-width="2.2"/></g></g>` + P(d, 'none', 3.4) + L('M12 11C10 22 15 32 24 34', '#1d2c6a', 4.4) + L('M-3 14C-3 22 -6 28 -11 31', '#1d2c6a', 3.6) + '</g>'; };
  if(S.hot !== 0) g += S.glow(-29, -8, 46, 40, '#ffd050', .35, 'ea-flick');
  g += eye(-1, 1) + eye(1, 0) + P('M-52 -31C-42 -42 -24 -41 -12 -31C-24 -35 -40 -35 -52 -31Z', '#5a2c1c', 2.4) + P('M52 -27C42 -38 24 -38 12 -29C24 -32 40 -32 52 -27Z', '#5a2c1c', 2.4);
  /* Haube + Stirnreif */
  const dome = 'M-66 -50C-74 -104 -44 -132 0 -132C44 -132 74 -104 66 -50Q0 -72 -66 -50Z', dc = clip(dome); let st = ''; [-54, -32, -11, 11, 32, 54].forEach(x => st += `<path d="M${x * .45 - 4} -136Q${x * 1.1 - 5} -100 ${x - 5} -48H${x + 5}Q${x * 1.1 + 5} -100 ${x * .45 + 4} -136Z" fill="#f0b640"/>`);
  g += P(dome, H('#1c2c70', [.4, '#3259b2'], '#1c2c70'), 0) + `<g ${dc}>${st}${L('M-40 -112Q-20 -124 4 -125', '#a8c4ff', 5, .28)}</g>` + P(dome, 'none', 4);
  const band = 'M-69 -44C-40 -62 40 -62 69 -44L67 -62C40 -80 -40 -80 -67 -62Z'; g += P(band, V('#ffe08a', '#d8902c'), 3.6) + [-46, -28, 28, 46].map(x => EL(x, -59 - (1 - Math.abs(x) / 70) * 8 + 2, 4, 4, x % 4 ? '#c8383c' : '#2fb0a0', 2)).join('') + P('M0 -96L15 -72L0 -48L-15 -72Z', V('#7ff0dc', '#1a8a86'), 3.6) + P('M0 -96L15 -72H-15Z', '#c8fff0', 0, '', 'opacity=".5"') + P('M0 -96L15 -72L0 -48L-15 -72Z', 'none', 3.6);
  /* Sand auf der Haube */
  g += P('M-50 -113C-46 -126 -30 -130 -20 -137C-8 -145 12 -144 22 -137C34 -132 46 -128 50 -112C42 -106 38 -114 30 -115C22 -116 20 -106 12 -108C4 -110 0 -118 -8 -117C-16 -116 -18 -106 -26 -107C-34 -108 -40 -104 -50 -113Z', V('#ffe4a4', '#e2ac62'), 3.4);
  return g; }

/* Pranke von vorn, Ursprung Sohle Mitte; vier Zehen, Krallen */
const paw = (S, claw) => { const t = [-36, -13, 12, 35]; let g = '';
  const d = 'M-58 -18C-62 -48 -38 -70 0 -70C38 -70 62 -48 58 -18C57 2 42 6 34 2C26 8 16 8 12 4C4 9 -8 9 -13 4C-20 8 -32 8 -37 1C-46 5 -57 0 -58 -18Z';
  g += t.map((x, i) => `<g class="${claw && (i === 1 || i === 2) ? 'sx-claw' : ''}">` + P(`M${x - 6} -6C${x - 7} 8 ${x - 4} 16 ${x + 1} ${i === 1 || i === 2 ? 22 : 15}C${x + 6} 12 ${x + 7} 4 ${x + 6} -6Z`, '#f8f0dc', 3) + '</g>').join('');
  g += P(d, S.V(FUR[0], [.55, FUR[1]], FUR[2]), 4) + L('M-24 -4C-26 -18 -24 -28 -18 -34M0 -2C-2 -18 -1 -28 1 -36M24 -4C25 -18 23 -28 18 -34', OL, 3.2) + L('M-44 -40Q-30 -58 -6 -61', '#ffe9b8', 4, .35);
  return g; };

EVBG2.sphinx = () => { const S = mk(2104), {R, add, V, H, rad, glow} = S;
  S.sky('#2a1450', [.24, '#6e2460'], [.44, '#d24a4a'], [.6, '#ff9a48'], '#ffd070');
  add(glow(600, 430, 620, 260, '#ffe08a', .75), EL(196, 372, 66, 66, rad([[0, '#fff6c8'], [.8, '#ffd868'], [1, '#ffb840']]), 0), glow(196, 372, 210, 190, '#ffd060', .5, 'ea-flick'));
  add(S.cloud(330, 150, 420, 40, '#ffb070', .35), S.cloud(820, 110, 360, 34, '#ff8a6a', .35), S.cloud(560, 236, 520, 30, '#ffd090', .4));
  /* ferne Tafelberge */
  add(P('M110 470L128 404L176 396L186 378H262L276 404L330 410L350 470Z', '#c8604e', 3, '#7a2c44'), P('M420 470L436 380L452 356H560L572 392L640 398L660 470Z', '#c05a50', 3, '#7a2c44'), P('M720 470L744 412L800 404L812 366H900L914 410L980 470Z', '#b85050', 3, '#7a2c44'));
  add(L('M134 420H340M440 392H568M436 412H650M752 420H960M806 386H906', '#8c3648', 2.6, .6));
  /* Hitzeflimmern ueber dem Horizont */
  let heat = ''; for(let i = 0; i < 5; i++){ const y = 392 + i * 15; let d = `M-40 ${y}`; for(let x = -40; x < 1300; x += 92) d += `q23 ${i % 2 ? -7 : 7} 46 0t46 0`; heat += `<g class="sx-heat" style="animation-delay:-${f(i * .55)}s">${L(d, '#fff0b8', 3.4, .2)}</g>`; } add(heat);
  const far = S.hill(462, 20); add(far.draw(V('#f0a458', '#c06a40'), 3)); add(S.mist(470, 70, '#ffd890', .35));
  /* Schlucht: rechte Wand hinter dem Kopf, linke Wand am Rand */
  add(cliff(S, [[1000, -20], [1012, 48], [986, 54], [976, 130], [998, 138], [990, 214], [962, 222], [956, 300], [974, 308], [960, 400], [930, 410], [916, 560], [916, 740]], 1, ['#8a3a50', '#6c2a48', '#542040', '#34122e', '#ff9a68']));
  add(cliff(S, [[62, -20], [58, 60], [84, 68], [88, 138], [66, 146], [70, 236], [46, 242], [44, 330], [66, 338], [72, 440], [102, 450], [110, 560], [110, 740]], -1, ['#7a3048', '#5c2240', '#48193a', '#2c0e28', '#ffb070']));
  /* Ruecken und Hinterhand: aus der Duene ragend */
  const body = 'M58 660C44 560 70 452 168 418C260 388 372 436 520 446C720 458 900 430 1000 380L1100 350L1290 352V740H58Z', bc = S.clip(body);
  add(G(tail(25, 8, 25, 15, [-38, 8, 14, 18, 16, 6, -12, -22], k => { const d = 'M-8 6C-20 0 -24 -14 -19 -26C-17 -22 -15 -20 -12 -20C-14 -34 -6 -46 6 -54C4 -46 7 -42 10 -38C12 -41 12 -44 12 -47C22 -34 24 -12 8 6Z'; return k ? P(d, '#6a3420', 0) + L('M-8 -4Q-12 -20 -4 -34M2 -4Q2 -22 8 -32M-14 -8Q-17 -14 -17 -20', '#a8643c', 2.6, .75) : P(d, OL, 7.5); }), 'translate(92 560)'));
  add(P(body, V(FUR[0], [.3, FUR[1]], [.75, FUR[2]], FUR[3]), 0), `<g ${bc}>`, P('M196 660C150 600 150 500 226 462C300 440 372 500 380 600L376 680Z', FUR[0], 0, '', 'opacity=".28"'), L('M240 458C330 440 392 530 384 640', FUR[3], 4, .8), L('M96 500Q128 448 190 432', '#ffe9b8', 6, .3), L(fur('M110 560q10 -8 18 -2M132 524q10 -8 18 -2M160 488q10 -8 18 -2M150 566q10 -8 18 -2M190 540q10 -8 18 -2M120 604q10 -8 18 -2M176 600q10 -8 18 -2M460 480q12 -6 20 0M560 486q12 -6 20 0M660 484q12 -6 20 0M760 476q12 -6 20 0M520 520q12 -6 20 0M700 524q12 -6 20 0M860 470q12 -6 20 0'), FUR[3], 2.6, .55), '</g>', P(body, 'none', 4.5));
  /* Sandhauben auf dem Ruecken, von dort rieselt es */
  add(P('M100 462C112 436 142 420 176 412C214 402 246 404 274 414C262 426 246 420 232 430C216 442 204 432 188 438C172 446 164 462 146 456C128 452 116 470 100 462Z', V('#ffe4a4', '#e2ac62'), 3.4), fall(S, 146, 454, 150, 9), fall(S, 216, 436, 150, 7, 6));
  add(P('M420 440C520 436 560 452 640 449C720 448 800 430 880 420C860 440 830 446 806 452C780 460 760 452 730 462C690 472 660 462 620 468C580 472 560 460 520 462C480 462 450 458 420 440Z', V('#ffe4a4', '#e2ac62'), 3.4), fall(S, 520, 462, 60, 7, 5), fall(S, 790, 452, 90, 7, 6));
  /* Brust und Vorderbeine */
  const ch = 'M1036 366C1006 396 996 470 1010 560L1020 680H1310V352Z'; add(`<g class="sx-breath">`, P(ch, H(FUR[2], [.3, FUR[1]], [.62, FUR[0]], FUR[1]), 4.5), P('M1184 420C1160 470 1156 540 1176 640H1204C1216 560 1214 480 1198 420Z', V([0, FUR[3], 0], [.45, FUR[3], .5], [1, FUR[3], .7]), 0),
    L(fur('M1034 420q9 -7 16 0M1026 470q9 -7 16 0M1052 452q9 -7 16 0M1040 510q9 -7 16 0M1074 486q9 -7 16 0M1248 470q9 -7 16 0M1232 500q9 -7 16 0'), FUR[3], 2.6, .6), '</g>');
  /* Halskragen (liegt auf der Brust, unter den Tuchbahnen) */
  const col = (r0, r1, c) => { const e = (r, k) => `${f(1160 - r)} 318 C${f(1160 - r * .98)} ${f(318 + r * k)} ${f(1160 + r * .98)} ${f(318 + r * k)} ${f(1160 + r)} 318`, a = `M${e(r1, 1.18)}`, b = `L${f(1160 + r0)} 318C${f(1160 + r0 * .98)} ${f(318 + r0 * 1.18)} ${f(1160 - r0 * .98)} ${f(318 + r0 * 1.18)} ${f(1160 - r0)} 318Z`; return P(a + b, c, 3.4); };
  add('<g transform="translate(-8 0)">');
  add(P('M1118 268C1122 310 1110 332 1094 350L1160 400L1226 350C1210 332 1198 310 1202 268Z', H(FUR[2], [.35, FUR[1]], [.6, FUR[0]], FUR[2]), 4), P('M1116 268H1204V300Q1160 330 1116 300Z', '#5a2c20', 0, '', 'opacity=".55"'));
  add(col(86, 101, '#e8a834'), col(70, 86, '#2a4a9c'), col(56, 70, '#c03c40'), col(42, 56, '#e8a834')); { let o = ''; for(let i = 1; i < 12; i++){ const t = i / 12 * PI; o += P(`M${f(1160 - cos(t) * 93)} ${f(318 + sin(t) * 81)}m-5 -4h10l-5 13Z`, '#7ff0dc', 2); } add(o); }
  add('</g>');
  add(fall(S, 1030, 382, 210, 13, 14), P('M996 400C1002 378 1020 362 1044 352C1062 346 1072 350 1076 360C1068 372 1056 368 1050 380C1044 392 1030 384 1022 392C1014 400 1006 408 996 400Z', V('#ffe4a4', '#e2ac62'), 3.4));
  /* Kopf */
  add(`<g transform="translate(1152 210) scale(.98)"><g class="sx-head" style="transform-origin:0px 120px">${head(S)}</g></g>`, fall(S, 1108, 106, 34, 4, 5), fall(S, 1194, 106, 34, 3, 4));
  /* Verwehung: der Ruecken steckt in der Duene */
  const dr = 'M250 660C330 640 380 560 470 520C560 482 640 486 720 512C820 546 900 560 960 600C990 620 1010 640 1030 660Z', drc = S.clip(dr);
  add(P(dr, V('#f6c070', [.5, '#dc934e'], '#b0623a'), 0), `<g ${drc}>`, P('M560 500C620 540 600 600 540 680H1040L960 600C880 540 720 480 560 500Z', '#a85634', 0, '', 'opacity=".38"'), L('M330 640C420 610 470 560 560 540M400 660C480 640 520 600 590 580M650 560C720 560 800 590 880 630M640 600C700 600 760 620 820 650', '#8c4630', 2.6, .4), '</g>', P(dr, 'none', 4.5));
  /* Duene vor dem Bauch */
  const nd = S.hill(634, 8, {f:x => x > 640 ? -Math.min(1, (x - 640) / 300) * 4 : 0}); add(nd.draw(V('#f6bc6c', [.5, '#d98c4a'], '#a85c36'), 4)); add(L(crv([[-20, 664], [160, 654], [330, 668], [520, 660]]), '#a85c36', 2.6, .5), L(crv([[420, 690], [600, 680], [820, 694], [980, 686]]), '#a85c36', 2.6, .5), L(crv([[-20, 704], [120, 696], [260, 706]]), '#a85c36', 2.6, .5));
  /* Unterarme + Pranken auf dem Sand, Karte darunter */
  const arm = (x, w) => { const d = `M${x - 46} 626C${x - 56} 580 ${x - 56} 520 ${x - 50} 440H${x + 50}C${x + 54} 520 ${x + 54} 580 ${x + 46} 626Z`, i = H(FUR[2], [.16, FUR[1]], [.45, FUR[0]], [.8, FUR[1]], FUR[2]), m = S.id + 'am' + x; return `<mask id="${m}" maskUnits="userSpaceOnUse" x="${x - 70}" y="430" width="140" height="210"><rect x="${x - 70}" y="430" width="140" height="210" fill="${V([0, '#000'], [.22, '#000'], [.62, '#fff'], [1, '#fff'])}"/></mask>` + P(d, i, 0, '', `mask="url(#${m})"`) + L(`M${x - 46} 626C${x - 54} 590 ${x - 55} 560 ${x - 53} 530M${x + 46} 626C${x + 53} 590 ${x + 54} 566 ${x + 53} 540`, OL, 4.5) + L(`M${x - 34} 588Q${x - 36} 556 ${x - 30} 530`, '#ffe9b8', 5, .3) + L(fur(`M${x - 8} 552q8 -7 15 0M${x + 14} 572q8 -7 15 0M${x - 2} 520q8 -7 15 0`), FUR[3], 2.6, .5); };
  add(EL(1246, 664, 74, 12, '#4a1c20', 0, '', 'opacity=".45"'), arm(1246), at(1246, 656, 1, paw(S)));
  add(P('M1060 664L1158 654L1184 708L1070 719Z', '#4a1c20', 0, '', 'opacity=".4"'), `<g transform="matrix(.98 -.1 .17 .36 1050 655)"><rect x="-2" y="-3" width="104" height="160" rx="9" fill="${OL}"/><rect x="1" y="1" width="98" height="151" rx="7" fill="#e8c060"/>${backSvg()}</g>`);
  add(arm(1118), EL(1120, 660, 58, 9, '#1a0820', 0, '', 'opacity=".4"'), at(1118, 652, 1, paw(S, 1)));
  add(P('M1160 740C1176 700 1216 690 1290 684V740Z', V('#f6bc6c', '#c87c42'), 3.6));
  /* Vordergrund: Knochen, Skarabaeus, Halme */
  add(EL(66, 688, 56, 8, '#4a1c20', 0, '', 'opacity=".35"'), G(P('M-15 -66H15L12 -54C30 -46 34 -20 22 4H-22C-34 -20 -30 -46 -12 -54Z', H('#8a4030', [.35, '#d8774a'], '#7c3428'), 4) + P('M-19 -75H19V-65H-19Z', '#c8683e', 3.6) + L('M-29 -32H29M-28 -18H28', '#3a1420', 3) + L('M-28 -25l7 -5l7 5l7 -5l7 5l7 -5l7 5l7 -5l7 5', '#ffd890', 2.6) + L('M-15 -50C-30 -52 -38 -40 -29 -32', OL, 8) + L('M-15 -50C-30 -52 -38 -40 -29 -32', '#c8683e', 3), 'translate(64 690) rotate(-17)'), P('M8 692C26 676 44 682 64 680C88 678 104 684 120 694Q64 704 8 692Z', V('#eeb066', '#d08a4c'), 0));
  add(S.tufts(9, 120, 190, [668, 690], '#7c4a2a', 14, 26), S.tufts(5, 2, 30, [650, 664], '#7c4a2a', 12, 22));
  const leg = (x, s, i) => `<g transform="translate(${x} 3)"><g class="sx-leg" style="animation-delay:-${i * .12}s">${L(`M0 0L${s * 5} 7L${s * 9} 12`, OL, 3)}</g></g>`;
  add(`<g transform="translate(0 696)"><g class="sx-bug">${EL(0, 11, 20, 4, '#4a1c20', 0, '', 'opacity=".4"')}${leg(-9, -1, 0) + leg(-1, -1, 1) + leg(8, 1, 2)}${P('M-17 4C-19 -12 -6 -18 5 -14C14 -12 17 -4 16 4Z', V('#4fd8c0', '#136a78'), 3)}${P('M12 4C12 -4 17 -8 22 -6C27 -4 27 2 25 4Z', '#1a8a86', 2.6)}${L('M-16 0Q-2 -6 14 1M22 -6L29 -10', OL, 2)}${L('M-10 -8Q-4 -13 2 -12', '#d0fff4', 2, .6)}</g></g>`);
  add(`<g class="sx-wind">${L('M-20 690C120 676 260 700 420 684S700 700 860 688', '#fff0c0', 2.4, .5)}</g><g class="sx-wind" style="animation-delay:-2.4s">${L('M40 640C160 628 260 650 360 636M900 700C1000 690 1100 704 1220 694', '#fff0c0', 2.2, .5)}</g>`);
  add(S.motes(30, '#ffe6a8', 0, 1280, 260, 700)); return S.end(.42); };
window.SXART = {head, paw, backSvg, FUR};

/* ---- Optionsbilder 64x64 ---- */
const O = '#140a1a', p = (d, c, w = 2.2, e = '') => P(d, c, w, O, e), e = (x, y, a, b, c, w = 0) => EL(x, y, a, b, c, w, O); let n = 0;
const ico = fn => { const id = 'dci' + (++n) + '_'; let d = '', m = 0; const g = (a, t = '') => { const i = id + m++, st = a.map((c, j) => Array.isArray(c) ? c : [j / (a.length - 1), c]).map(([q, c, k]) => `<stop offset="${q}" stop-color="${c}"${k == null ? '' : ` stop-opacity="${k}"`}/>`).join(''); d += t === 'r' ? `<radialGradient id="${i}">${st}</radialGradient>` : `<linearGradient id="${i}" x2="${t ? 1 : 0}" y2="${t ? 0 : 1}">${st}</linearGradient>`; return `url(#${i})`; }; const cl = q => { const i = id + m++; d += `<clipPath id="${i}"><path d="${q}"/></clipPath>`; return `clip-path="url(#${i})"`; }; const b = fn(g, cl); return `<svg viewBox="0 0 64 64" width="64" height="64"><defs>${d}</defs>${b}</svg>`; };
const halo = (g, x, y, r, c, o = .5) => e(x, y, r, r, g([[0, c, o], [.5, c, o * .5], [1, c, 0]], 'r'));
const star = (x, y, r, c = '#fff6b8') => P(`M${x} ${y - r}Q${x + r * .15} ${y - r * .15} ${x + r} ${y}Q${x + r * .15} ${y + r * .15} ${x} ${y + r}Q${x - r * .15} ${y + r * .15} ${x - r} ${y}Q${x - r * .15} ${y - r * .15} ${x} ${y - r}Z`, c, 0);
/* kleine Pranke von oben (Krallen nach unten), Breite ~34 */
const ipaw = (g, x, y, s = 1) => at(x, y, s, [-10.5, -3.6, 3.6, 10.5].map((q, i) => p(`M${q - 2.6} 3C${q - 2.8} 8 ${q - 1.4} 11 ${q + .4} ${i % 3 ? 14.5 : 12}C${q + 2.2} 10 ${q + 2.8} 7 ${q + 2.6} 3Z`, '#fff6e0', 1.7)).join('') + p('M-13 -24H13C14 -20 15 -18 16 -14C20 -8 19 2 14 5C10 7 8 5 7 4C4 8 2 7 0 5C-2 7 -4 8 -7 4C-8 5 -10 7 -14 5C-19 2 -20 -8 -16 -14C-15 -18 -14 -20 -13 -24Z', g([FUR[1], [.45, FUR[0]], FUR[1]]), 2.3) + L('M-7 3C-8 -2 -7 -6 -6 -8M0 4V-6M7 3C8 -2 7 -6 6 -8', O, 1.9) + L('M-10 -12l2.4 3.4M9 -12l-2.4 3.4', FUR[2], 1.6, .8) + p('M-14.5 -27H14.5V-20H-14.5Z', '#e8a834', 2.2) + P('M0 -26.4L3 -23.5L0 -20.6L-3 -23.5Z', '#2fc0b0', 1, O));
EVI.sxAnswer = ico((g, cl) => halo(g, 32, 36, 30, '#b48aff', .5) + e(32, 60, 24, 3.6, '#000', 0).replace('/>', ' opacity=".4"/>') + G(p('M-16 -23H16Q19 -23 19 -20V20Q19 23 16 23H-16Q-19 23 -19 20V-20Q-19 -23 -16 -23Z', g(['#f4c860', '#a8702c']), 2.4) + p('M-15 -19H15V19H-15Z', g(['#52309a', '#24124c']), 1.7) + L('M-11 -15l4 0M-11 -15v4M11 -15l-4 0M11 -15v4M-11 15l4 0M-11 15v-4M11 15l-4 0M11 15v-4', '#e8c060', 1.6) + `<text x="0" y="17.5" font-family="'Lilita One',sans-serif" font-size="27" text-anchor="middle" fill="#ffe27a" stroke="${O}" stroke-width="3.4" paint-order="stroke" stroke-linejoin="round">?</text>`, 'translate(32 38) rotate(-5)') + ipaw(g, 32.5, 25, .84) + star(9, 22, 4) + star(55, 30, 3.4) + star(53, 53, 2.6));
EVI.sxWager = ico(g => { const gm = 'M19 25L25 15H39L45 25L32 46Z';
  return halo(g, 32, 30, 30, '#4aa8ff', .6) + P(gm, '#3f90f0', 2.4, O) + P('M19 25L25 15L28 25ZM28 25L32 15L36 25Z', '#c0e4ff', 0) + P('M45 25L32 46L36 25Z', '#1a4aa0', 0) + L('M19 25H45M28 25L32 46L36 25', '#1a4aa0', 1.1, .6) + P(gm, 'none', 2.4, O) +
    G(ipaw(g, 0, 0, .86), 'translate(19.5 35) rotate(-80) scale(.8)') + G(ipaw(g, 0, 0, .86), 'translate(44.5 35) scale(-1 1) rotate(-80) scale(.8)') + star(14, 12, 4, '#e0f4ff') + star(50, 9, 3.2, '#e0f4ff') + star(32, 57, 3, '#e0f4ff'); });
EVI.sxBuy = ico((g, cl) => { const d = 'M4 24C14 6 46 4 60 22C48 38 18 40 4 24Z', coin = (x, y) => p(`M${x - 8.5} ${y}V${y + 3.6}A8.5 3.6 0 0 0 ${x + 8.5} ${y + 3.6}V${y}Z`, '#c07a1c', 1.9) + e(x, y, 8.5, 3.6, '#ffd24a', 1.9) + e(x, y, 4.6, 1.7, '#e8a42c'); let c = ''; [[32, 55.4], [15, 55.4], [49, 55.4]].forEach(q => c += coin(...q)); [[23, 50.4], [41, 50.4], [23, 45.8], [41, 45.8]].forEach(q => c += coin(...q)); c += coin(32, 42) + coin(32, 37.5);
  return halo(g, 32, 23, 32, '#ffc22e', .55) + p('M1 27C6 6 50 -4 63 18L60 30C48 44 14 44 1 27Z', g([FUR[1], FUR[2]]), 2.3) + P(d, '#fff0c0', 2.3, O) + `<g ${cl(d)}>${e(32, 21, 13.5, 13.5, g([[0, '#fff6a0'], [.55, '#ffc22e'], [1, '#c8641a']], 'r'), 1.8)}${p('M32 8C36 15 36 27 32 34C28 27 28 15 32 8Z', '#1a0c14', 0)}${e(27.5, 15.5, 2.8, 2.8, '#fff')}<path d="M0 0H64V16Q34 2 2 24Z" fill="#7c4424" opacity=".45"/></g>` + P(d, 'none', 2.4, O) + c; });
EVI.sxBow = ico(g => { const coat = g(['#5fe0c8', '#1f8f92']), skin = '#f6c492';   // freistehend: Wanderer verbeugt sich tief, Hut schwungvoll nach hinten
  return halo(g, 32, 32, 32, '#ffd880', .5) + G(p('M2 59C9 52 20 54 31 53C43 52 55 53 62 59C50 64 14 64 2 59Z', g(['#ffe2a0', '#dc9c54']), 2.2) +
  /* Arm mit Hut (hinter dem Koerper) */
  p('M39 20C34 14.5 29 12.5 22.5 13.5L22.5 19.5C27 19.5 31 21.5 34 26Z', '#2aa39c', 2.1) + G(p('M-8 0C-9 -12 -5 -15 0 -13.5C5 -15 9 -12 8 0Z', g(['#ffc060', '#c4742e']), 2.1) + p('M-8.4 -5H8.4V0H-8.4Z', '#e03c44', 1.8) + p('M-15 0C-9 -2.6 9 -2.6 15 0C10 4.4 -10 4.4 -15 0Z', g(['#ffd07a', '#d0803a']), 2.1), 'translate(14 15.5) rotate(-36)') + e(21.5, 15.5, 3.3, 3.2, skin, 1.9) +
  /* Beine, Stiefel */
  p('M16 36L14 53H21.5L25 40Z', '#8a5a9c', 2.1) + p('M13 48.5H22V53L25.5 55.5C26.5 57 26 58.5 24.5 58.5H13Z', '#9a5a34', 2.1) + p('M23 37L25.5 53H33L33 38Z', '#a874b8', 2.1) + p('M25 48.5H33.5V53L37.5 55.5C38.5 57 38 58.5 36.5 58.5H25Z', '#b87042', 2.1) +
  /* Mantel: Ruecken waagerecht, Schoss haengt hinten */
  p('M10.5 45C9 33 15 22.5 27 18.5C36 15.5 45 17.5 48 23.5C50 29 46 33.5 41 35C36 36.5 35 40 34.5 44.5C31 46.5 27 45.5 24.5 43C21 46.5 15 47.5 10.5 45Z', coat, 2.4) + L('M24.5 43C25 39 26 36 28.5 33M14 41.5C14 33 18 26 26 22.5', '#14686c', 1.7, .6) + L('M20 24.5Q27 20.5 35 20.5', '#e0fff6', 1.7, .5) +
  /* Arm vor dem Bauch */
  p('M43 27C43 34 39 39.5 32.5 41L30.5 36C34 34.5 36 32 36.5 27Z', '#48c8b4', 1.7) + e(30.8, 38.6, 3.2, 3, skin, 1.9) +
  /* Kopf, Schal */
  p('M44 27C44 20.5 50 18 55.5 20C60.5 22 62.8 27.5 61.8 32L63.4 35.4C63 37 61.4 37 60.2 36.8C58.4 40.6 54 42 50 40.4C46 38.8 44 33 44 27Z', skin, 2.3) + p('M43.6 30C41 20 49 16.5 55.5 18.8C60 20.5 62.2 24 62.3 28C58.5 25.5 55.5 26.2 53.6 28C53.8 31.5 51.5 33.5 49.5 33.2C49.3 35.8 47.6 37.2 45.8 36.4C44.4 34.6 43.8 32.4 43.6 30Z', g(['#b86a3e', '#743c22']), 2) + L('M55.4 32.2Q57.2 34 59.2 32.4', O, 2) + L('M54.6 37.4Q56.6 38.4 58 37.2', '#a8503c', 1.6) + e(53.6, 35, 1.9, 1.3, '#f08a6a') + L('M49.5 21Q53.5 20 57 22', '#e0a070', 1.6, .6) +
  p('M40 18.5C45 19 48.5 23 48.5 28.5C48 32.5 46.5 35 43.5 35.5C41 30 38.5 25 36 21.5Z', g(['#ff7a5a', '#d03a40']), 2.1) + L('M42 22Q45 25.5 45 30.5', '#ffc0a0', 1.5, .6), 'translate(.8 1.6) scale(.96)'); });
Object.assign(window.SXART, {ico, halo, star, O});

/* ---- Rate-Moment: verdeckte Karte mit Kosten, vier Antworten, eine gestrichen ---- */
const TY = [
  ['attack', 'Attack', '#ff6a5a', '#8c2018', g => p('M49 6L54 6L55 12L30 39L24 33Z', g(['#f4f6ff', '#a4acc4'], 1), 2.2) + L('M50 11L29 35', '#8088a4', 1.5) + p('M15 30L33 48L29 51L24 47L14 57L7 50L17 40L12 34Z', g(['#e8b450', '#8a5426']), 2.2)],
  ['skill', 'Skill', '#c48aff', '#4e2890', g => p('M32 5L38 24L57 31L38 38L32 58L26 38L7 31L26 24Z', g(['#ecd4ff', '#8c4ae0']), 2.4) + p('M50 8L52 14L58 16L52 18L50 24L48 18L42 16L48 14Z', '#f4e6ff', 1.6) + p('M13 42L15 47L20 49L15 51L13 56L11 51L6 49L11 47Z', '#f4e6ff', 1.6)],
  ['block', 'Block', '#6ab4ff', '#1c4488', g => p('M32 5Q44 12 56 11V29Q54 49 32 59Q10 49 8 29V11Q20 12 32 5Z', g(['#dce8fa', '#8ea4c8']), 2.5) + p('M32 12Q41 17 49 17V29Q47 44 32 52Q17 44 15 29V17Q23 17 32 12Z', g(['#4f9cf4', '#1e4c9c']), 2) + p('M32 21L36 29L44 31L36 33L32 42L28 33L20 31L28 29Z', '#ffe08a', 1.6)],
  ['power', 'Power', '#ffd24a', '#86560c', g => p('M36 4L12 35H28L23 60L52 25H35Z', g(['#fff4a8', [.5, '#ffc832'], '#e88a1c']), 2.6) + L('M33 12L21 30', '#fff', 2, .4)]];
{ document.getElementById('sxgCss')?.remove(); const st = document.createElement('style'); st.id = 'sxgCss'; st.textContent = `
.sxg{display:flex;flex-direction:column;align-items:center;margin-top:12px}
.sxg-row{display:flex;align-items:center;justify-content:center;gap:40px}
.sxg-card{position:relative;width:196px;height:300px;border-radius:14px;filter:drop-shadow(0 12px 18px rgba(0,0,0,.6)) drop-shadow(0 0 22px rgba(255,194,74,.28));animation:sxgF 5s ease-in-out infinite}
@keyframes sxgF{0%,100%{transform:rotate(-1.5deg)}50%{transform:translateY(-5px) rotate(1deg)}}
.sxg-card>svg{width:100%;height:100%;display:block;overflow:visible}
.sxg-card .cost{position:absolute!important;left:-14px!important;top:-14px!important;width:54px!important;height:54px!important;font-size:30px!important;line-height:1!important;display:grid!important;place-items:center!important;z-index:2}
.sxg-ans{display:grid;grid-template-columns:192px 192px;gap:14px}
.sxg-b{position:relative;height:143px;border-radius:16px;border:2.5px solid var(--c);background:linear-gradient(color-mix(in srgb,var(--d) 88%,#000),color-mix(in srgb,var(--d) 42%,#0a0610));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.5);transition:transform .2s,box-shadow .2s;color:#fff}
.sxg-b:hover:not(:disabled){transform:translateY(-5px);box-shadow:0 0 26px color-mix(in srgb,var(--c) 50%,transparent)}
.sxg-b svg{width:66px;height:66px;filter:drop-shadow(0 3px 5px rgba(0,0,0,.5))}
.sxg-b b{font-family:Cinzel,serif;font-size:23px;line-height:1.1;color:color-mix(in srgb,var(--c) 65%,#fff)}
html body #roomScreen.event .sxg .sxg-b:disabled{cursor:default;opacity:1!important;filter:none!important;border-color:#6a6070;background:linear-gradient(#2e2833,#17121c)!important}
.sxg-b:disabled>svg:not(.sxg-x),.sxg-b:disabled b{filter:grayscale(1) brightness(.95)}
.sxg-b .sxg-x{position:absolute;inset:0;width:100%;height:100%;filter:none}
.sxg-odds{margin:14px 0 0;font-size:15px;color:#ffe9c8;text-shadow:0 2px 5px #000}`; document.head.appendChild(st); }
/* ev: {cost, out:Typ der gestrichenen Antwort, by:wer den Hinweis erspielt hat} */
const guessHTML = (h, o) => `<div class="sxg"><div class="sxg-row"><div class="sxg-card"><svg viewBox="-3 -3 106 159"><rect x="-2" y="-2" width="104" height="157" rx="8" fill="${OL}"/>${backSvg()}</svg><div class="cost">${o.cost}</div></div><div class="sxg-ans">${TY.map(t => `<button class="sxg-b b-no" data-g="${t[0]}" style="--c:${t[2]};--d:${t[3]}" ${o.out === t[0] ? 'disabled' : ''}>${ico(t[4])}<b>${t[1]}</b>${o.out === t[0] ? `<svg class="sxg-x" viewBox="0 0 192 143" preserveAspectRatio="none">${L('M50 16C76 34 112 66 142 90M144 14C116 34 76 68 48 92', OL, 13) + L('M50 16C76 34 112 66 142 90M144 14C116 34 76 68 48 92', '#ff5a4a', 7)}</svg>` : ''}</button>`).join('')}</div></div>
  <p class="sxg-odds">${o.note}</p></div>`;
window.SXGUESS = (k = {}) => { const h = heroList()[0], dmg = Math.max(1, Math.round(h.maxHp * .2)), ui = roomScreen.querySelector('.evx-ui .ev2-main'); EV2.sphinx.guess = true;
  ui.innerHTML = `<div class="evx-kicker">Event</div><h1>What am I holding?</h1><div class="evx-story"><p><b style="color:#ffcf6a">${h.name}</b> answers for a card. This card costs <b style="color:#ffcf6a">2 Energy</b>. What type is it?</p><p class="evx-rules">${(heroList()[1] || {name:'A companion'}).name} answered correctly, so one wrong answer is crossed out.</p></div>` + guessHTML(h, {cost:2, out:'power', note:`Right or wrong, you may remove a card. <span class="evl-b">A wrong answer deals ${dmg} damage.</span>`}); };
})();
