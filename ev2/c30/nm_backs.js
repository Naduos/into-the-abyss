/* Entwurf 15.12. (Nightmare): Kartenruecken "Infernal Brand" (id inferno), verschaerfte Fassung des Hard-Rueckens.
   Einbau: Eintrag unten in CARD_BACKS (ev2/c30/cardback.js), CSS-Zeilen in den Block #cardbackCss.
   Motiv: Obsidian-Siegel mit Dornenkranz und Daemonen-Schlitzauge, Hoerner, gluehende Risse bis zum Rahmen, Flammenzungen, Glut.
   Animation: alle Perioden teilen 8 s (nahtlose Schleife). Nur transform/opacity (+ dashoffset der vorhandenen Rahmen-Glanzlinie).
   Klein (<= 44 px): Glut, Funkenkerne der Risse und Dornenkranz-Drehung aus. */
(() => { const st = document.createElement('style'); st.id = 'cbCss_inferno'; st.textContent = `
.cback.cb-inferno{container-type:inline-size}
.cback .cbh-runes{transform-box:view-box;transform-origin:50px 76.5px;animation:cbSpin 40s linear infinite}
.cback .cbh-thorn{transform-box:view-box;transform-origin:50px 76.5px;animation:cbSpinR 120s linear infinite}
.cback .cbh-heat{animation:cbhHeat 4s ease-in-out infinite}
.cback .cbh-vein{animation:cbhVein 2s ease-in-out infinite;opacity:.15}
.cback .cbh-glowv{animation:cbhGlowV 4s ease-in-out infinite}
.cback .cbh-pent{animation:cbhPent 2s ease-in-out infinite}
.cback .cbh-core{animation:cbhCore 2s ease-in-out infinite}
.cback .cbh-slit{animation:cbhSlit 8s cubic-bezier(.5,0,.3,1) infinite}
.cback .cbh-fl{transform-origin:50% 100%;animation:cbhFlame 1s ease-in-out infinite alternate}
.cback .cbh-ember{animation:cbhEmber 2s linear infinite;opacity:0}
.cback .cbh-horn{animation:cbhHorn 4s ease-in-out infinite}
.cback .cbh-shim{animation-duration:8s}
@container (max-width:44px){.cback .cbh-ember,.cback .cbh-vein{display:none}.cback .cbh-thorn{animation:none}.cback .cbh-fl{animation-duration:2s}}
@keyframes cbhHeat{0%,100%{opacity:.45;transform:scale(.94)}50%{opacity:1;transform:scale(1.05)}}
@keyframes cbhVein{0%,100%{opacity:.12}35%{opacity:1}70%{opacity:.25}}
@keyframes cbhGlowV{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes cbhPent{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes cbhCore{0%,100%{transform:scale(.86);opacity:.8}50%{transform:scale(1.14);opacity:1}}
@keyframes cbhSlit{0%,40%{transform:scaleX(1)}46%{transform:scaleX(1.9)}54%,100%{transform:scaleX(1)}}
@keyframes cbhFlame{0%{transform:scaleY(.82) rotate(-3deg)}100%{transform:scaleY(1.14) rotate(3deg)}}
@keyframes cbhEmber{0%{transform:translate(0,0) scale(1);opacity:0}12%{opacity:1}75%{opacity:.8}100%{transform:translate(3px,-78px) scale(.5);opacity:0}}
@keyframes cbhHorn{0%,100%{opacity:.35}50%{opacity:.9}}
`; document.head.appendChild(st); })();

CARD_BACKS.inferno = {name:'Infernal Brand', glow:'#ff4a1a', edge:'#2a0204',
  svg:u => { const C = [50, 76.5], f = v => v.toFixed(2), h = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const P = (r, a) => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r];
    /* Risse: vom Siegelrand bis zum Rahmen, je 3 Abschnitte (Glut wandert nach aussen) */
    const cracks = [[-2.5, 62], [-1.75, 70], [-.62, 70], [.1, 58], [.75, 74], [1.35, 72], [2.05, 74], [2.75, 60], [3.45, 60]].map(([a0, R], k) => {
      const pts = [], n = 9; for(let i = 0; i <= n; i++){ const r = 34 + (R - 34) * i / n, a = a0 + (h(k * 13 + i) - .5) * .22; pts.push(P(r, a)); }
      const br = pts[4], ba = a0 + (h(k + 50) > .5 ? .45 : -.45), b2 = P(Math.hypot(br[0] - C[0], br[1] - C[1]) + 12, ba);
      return {pts, br:[br, [(br[0] + b2[0]) / 2 + (h(k + 70) - .5) * 3, (br[1] + b2[1]) / 2], b2], k}; });
    const pl = a => 'M' + a.map(p => f(p[0]) + ' ' + f(p[1])).join('L');
    const crackSvg = cracks.map(({pts, br, k}) => {
      const segs = [pts.slice(0, 4), pts.slice(3, 7), pts.slice(6)];
      return `<path d="${pl(pts)}" fill="none" stroke="#050101" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="${pl(br)}" fill="none" stroke="#050101" stroke-width="1.8" stroke-linecap="round"/>`
        + `<path class="cbh-glowv" style="animation-delay:-${f(h(k) * 4)}s" d="${pl(pts)}" fill="none" stroke="#ff3a08" stroke-width="3.6" stroke-opacity=".22" stroke-linejoin="round" stroke-linecap="round"/><path class="cbh-glowv" style="animation-delay:-${f(h(k) * 4)}s" d="${pl(pts)}" fill="none" stroke="#f04a10" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"/><path d="${pl(br)}" fill="none" stroke="#b02a08" stroke-width=".8" stroke-linecap="round"/>`
        + segs.map((s, j) => `<path class="cbh-vein" style="animation-delay:${f(-2 + j * .28 + (k % 3) * .55)}s" d="${pl(s)}" fill="none" stroke="#ffe2a0" stroke-width=".55" stroke-linecap="round"/>`).join(''); }).join('');
    const pent = (() => { const p = []; for(let i = 0; i < 5; i++){ const a = (90 + i * 144) * Math.PI / 180; p.push(P(21, a)); } return pl(p) + 'Z'; })();
    const glyphs = ['M0 -3.2 L0 3.2 M0 -1.2 L2.3 -3.1 M0 .9 L-2.3 3', 'M-2.3 -3 L0 -.4 L2.3 -3 M0 -.4 L0 3.2 M-1.6 1.6 L1.6 1.6'];
    const runes = Array.from({length:10}, (_, i) => { const a = i * 36, r = a * Math.PI / 180 - Math.PI / 2, q = P(33, r);
      return `<g transform="translate(${f(q[0])} ${f(q[1])}) rotate(${a})"><rect x="-3.6" y="-4.2" width="7.2" height="8.4" rx="1.4" fill="#170303" stroke="#050101" stroke-width="1.1"/><path d="${glyphs[i % 2]}" fill="none" stroke="#ffb04a" stroke-width="1" stroke-linecap="round"/></g>`; }).join('');
    const thorns = Array.from({length:15}, (_, i) => { const a = i / 15 * Math.PI * 2, w = .085, p0 = P(29.6, a - w), p1 = P(22.8, a + .03), p2 = P(29.6, a + w);
      return `M${f(p0[0])} ${f(p0[1])}L${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}Z`; }).join('');
    const horn = s => { const X = x => 50 + (x - 50) * s;
      return `<path d="M${X(35)} 52 C${X(22)} 46 ${X(14)} 33 ${X(16)} 17 C${X(20)} 26 ${X(27)} 32 ${X(34)} 36.5 C${X(38)} 39 ${X(42)} 41 ${X(45)} 44 Z" fill="url(#${u}hn)" stroke="#050101" stroke-width="1.5" stroke-linejoin="round"/>`
        + `<path class="cbh-horn" d="M${X(33.5)} 49 C${X(23)} 43 ${X(17)} 33 ${X(16.4)} 20" fill="none" stroke="#ff7a2a" stroke-width="1.1" stroke-linecap="round"/>`
        + [[30.5, 47, 34, 42.5], [25.5, 43, 29, 38.6], [21.5, 38, 25, 34.2], [18.6, 31.5, 21.6, 28.6]].map(([a, b, c, d]) => `<path d="M${X(a)} ${b} L${X(c)} ${d}" stroke="#ff5a1a" stroke-opacity=".55" stroke-width=".8" stroke-linecap="round"/>`).join(''); };
    const flames = [[11, 15, .4], [20, 26, 0], [30, 18, .65], [40, 23, .3], [50, 30, .8], [60, 21, .15], [70, 27, .5], [80, 17, .9], [89, 22, .25]].map(([x, H, d], i) => {
      const tg = (w, hh, c, extra = '') => `<path d="M${x - w} 146 C${x - w} ${146 - hh * .45} ${x - w * .2} ${146 - hh * .6} ${x + (i % 2 ? 1.5 : -1.5) * hh / 20} ${146 - hh} C${x + w * .35} ${146 - hh * .55} ${x + w} ${146 - hh * .4} ${x + w} 146 Z" fill="${c}" ${extra}/>`;
      return `<g class="cbh-fl" style="animation-delay:-${d}s;animation-duration:${i % 3 === 1 ? 1.33333 : 1}s">${tg(6.4, H, '#7a0806', 'stroke="#050101" stroke-width="1"')}${tg(4.8, H * .72, '#f04a0c')}${tg(2.6, H * .42, '#ffd060')}</g>`; }).join('');
    const embers = [[18, 0, 2], [30, .7, 2.66667], [42, 1.3, 2], [55, .3, 4], [61, 1.9, 2.66667], [72, .9, 2], [82, 2.6, 4], [36, 3.1, 4], [66, 1.6, 2.66667], [48, .5, 2]].map(([x, d, D], i) =>
      `<circle class="cbh-ember" style="animation-delay:-${d}s;animation-duration:${D}s" cx="${x}" cy="134" r="${(.9 + (i % 3) * .35).toFixed(2)}" fill="${['#ffd27a', '#ff8a2a', '#fff0c0'][i % 3]}"/>`).join('');
    return `<defs>${cbBase(u, '#4a0608', '#080102', true)}
    <radialGradient id="${u}heat" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8a2a" stop-opacity=".7"/><stop offset=".55" stop-color="#c01a08" stop-opacity=".3"/><stop offset="1" stop-color="#c01a08" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}disc" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#3a0a08"/><stop offset=".7" stop-color="#140303"/><stop offset="1" stop-color="#050101"/></radialGradient>
    <radialGradient id="${u}core" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#ffd060"/><stop offset=".7" stop-color="#ff5a10" stop-opacity=".8"/><stop offset="1" stop-color="#ff3a08" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}iris" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#fff4b0"/><stop offset=".5" stop-color="#ffb030"/><stop offset="1" stop-color="#c02a08"/></radialGradient>
    <linearGradient id="${u}bot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4a10" stop-opacity="0"/><stop offset="1" stop-color="#ff6a10" stop-opacity=".55"/></linearGradient>
    <linearGradient id="${u}pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ff6a1a"/></linearGradient>
    <linearGradient id="${u}rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a3a"/><stop offset=".5" stop-color="#7a1406"/><stop offset="1" stop-color="#ff7a2a"/></linearGradient>
    <linearGradient id="${u}hn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3a0a06"/><stop offset=".55" stop-color="#1e0605"/><stop offset="1" stop-color="#9a3a14"/></linearGradient>
    ${cbFrame(u, '#4a0604', '#ff6a1a', '#050101')}
    <g clip-path="url(#${u}in)">
      <circle class="cbh-heat" cx="50" cy="76.5" r="46" fill="url(#${u}heat)"/>
      ${crackSvg}
      <rect class="cbh-heat" x="8" y="104" width="84" height="42" fill="url(#${u}bot)"/>
      ${flames}
      ${embers}
    </g>
    ${horn(1)}${horn(-1)}
    <circle cx="50" cy="76.5" r="30" fill="url(#${u}disc)" stroke="#050101" stroke-width="3.4"/>
    <g class="cbh-thorn"><path d="${thorns}" fill="#4a0c06" stroke="#050101" stroke-width=".8" stroke-linejoin="round"/><path d="${thorns}" fill="none" stroke="#ff6a1a" stroke-width=".35" opacity=".7"/></g>
    <circle cx="50" cy="76.5" r="33" fill="none" stroke="#050101" stroke-width="5"/><circle cx="50" cy="76.5" r="33" fill="none" stroke="url(#${u}rg)" stroke-width="2.2"/><g class="cbh-runes">${runes}</g>
    <circle cx="50" cy="76.5" r="29.6" fill="none" stroke="#ff7a2a" stroke-width=".7" opacity=".7"/>
    <path d="${pent}" fill="none" stroke="#050101" stroke-width="3.6" stroke-linejoin="round"/><path d="${pent}" fill="none" stroke="url(#${u}pg)" stroke-width="1.7" stroke-linejoin="round"/>
    <path class="cbh-pent" d="${pent}" fill="none" stroke="#fff4c8" stroke-width=".8" stroke-linejoin="round"/>
    <circle cx="50" cy="76.5" r="10.5" fill="#0a0101" stroke="#050101" stroke-width="1.6"/><circle class="cbh-core" cx="50" cy="76.5" r="12" fill="url(#${u}core)"/>
    <path d="M50 67.6 Q55.6 76.5 50 85.4 Q44.4 76.5 50 67.6Z" fill="url(#${u}iris)" stroke="#050101" stroke-width="1.1"/>
    <path class="cbh-slit" d="M50 69.4 Q51.5 76.5 50 83.6 Q48.5 76.5 50 69.4Z" fill="#0a0101"/><circle cx="48.4" cy="73" r=".8" fill="#fff8e0" opacity=".55"/>
    <path d="M8 8 L24 8 L8 24Z M92 8 L76 8 L92 24Z M8 145 L24 145 L8 129Z M92 145 L76 145 L92 129Z" fill="#100202" stroke="#ff6a1a" stroke-width="1"/>
    <path d="M10.5 10.5 L17 10.5 L10.5 17Z M89.5 10.5 L83 10.5 L89.5 17Z M10.5 142.5 L17 142.5 L10.5 136Z M89.5 142.5 L83 142.5 L89.5 136Z" fill="#ff8a2a" opacity=".55"/>
    ${cbGloss()}
    <rect class="cb-frshim cbh-shim" x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="#ffd8a0" stroke-width="1.3" stroke-dasharray="22 429" stroke-linecap="round"/>`; }};

/* Entwurf 15.12. (Nightmare), Fassung 2: Kartenruecken "It That Ascends" (id ommaprime), Prestige-Fassung von "It That Remembers" (omma).
   Freischaltung: Sieg auf x3,5 (Achievement et_win). Einbau: Eintrag unten in CARD_BACKS (ev2/c30/cardback.js), CSS-Zeilen in #cardbackCss.
   Motiv: Ommathras Auge in Platin und Gold vor einer lebendigen Galaxie (drehende Spiralarme, driftende Nebel, Sternenstaub,
   funkelnde Sterne, Sternschnuppe), Lichtkranz, vergoldete Tentakel mit Platinringen, Runen-Zifferblatt voll erleuchtet.
   Auge zuckt wie bei omma, nur schneller (Blickspruenge 4 s, Zucken 2 s). Alle Perioden teilen 8 s (nahtlose Schleife).
   Klein (<= 44 px): Staub, Sternschnuppe und Zucken aus, ruhigere Blickspruenge. */
(() => { const st = document.createElement('style'); st.id = 'cbCss_ommaprime'; st.textContent = `
.cback.cb-ommaprime{container-type:inline-size}
.cback .cbp-arm1{transform-box:view-box;transform-origin:50px 72px;animation:cbSpin 32s linear infinite}
.cback .cbp-arm2{transform-box:view-box;transform-origin:50px 72px;animation:cbSpinR 24s linear infinite}
.cback .cbp-ray1{transform-box:view-box;transform-origin:50px 72px;animation:cbSpin 96s linear infinite}
.cback .cbp-ray2{transform-box:view-box;transform-origin:50px 72px;animation:cbSpinR 64s linear infinite}
.cback .cbp-orb{transform-box:view-box;transform-origin:50px 72px;animation:cbSpin 32s linear infinite}
.cback .cbp-dial{transform-box:view-box;transform-origin:50px 128px;animation:cbSpin 64s linear infinite}
.cback .cbp-neb{animation:cbpNeb 8s ease-in-out infinite}
.cback .cbp-halo{animation:cbpHalo 4s ease-in-out infinite}
.cback .cbp-look{animation:cbpLook 4s cubic-bezier(.15,.85,.3,1) infinite}
.cback .cbp-tw{animation:cbpTw 2s linear infinite}
.cback .cbp-pu{animation:cbpPu 4s ease-in-out infinite}
.cback .cbp-rim{animation:cbpRim 4s ease-in-out infinite}
.cback .cbp-twk{animation:cbpTwk 2s ease-in-out infinite}
.cback .cbp-dust{animation:cbpDust 4s cubic-bezier(.5,0,.9,.6) infinite;opacity:0}
.cback .cbp-shoot{animation:cbpShoot 8s ease-in infinite;opacity:0}
.cback .cbp-drop{animation:cbpDrop 2.66667s ease-in infinite;opacity:0}
.cback .cbp-glim{animation:cbpGlim 4s ease-in-out infinite}
.cback .cbp-tl{transform-box:view-box;transform-origin:15px 153px;animation:cbpSwayL 4s ease-in-out infinite alternate}
.cback .cbp-tr{transform-box:view-box;transform-origin:85px 153px;animation:cbpSwayR 4s ease-in-out infinite alternate}
.cback .cbp-shim{animation-duration:8s}
@container (max-width:44px){.cback .cbp-dust,.cback .cbp-shoot,.cback .cbp-drop{display:none}.cback .cbp-tw,.cback .cbp-rim{animation:none}.cback .cbp-look{animation:cbpLookS 8s cubic-bezier(.2,.8,.3,1) infinite}}
@keyframes cbpNeb{0%,100%{transform:translate(0,0) scale(1);opacity:.75}50%{transform:translate(4px,-3px) scale(1.08);opacity:1}}
@keyframes cbpHalo{0%,100%{opacity:.55;transform:scale(.96)}50%{opacity:1;transform:scale(1.04)}}
@keyframes cbpLook{0%,10%{transform:translate(0,0)}13%,30%{transform:translate(-5.5px,1.5px)}33%,46%{transform:translate(5px,-2px)}49%,60%{transform:translate(1.5px,3px)}63%,76%{transform:translate(-4.5px,-2.6px)}79%,90%{transform:translate(5.5px,1px)}93%,100%{transform:translate(0,0)}}
@keyframes cbpLookS{0%,20%{transform:translate(0,0)}23%,45%{transform:translate(-3.5px,1px)}48%,70%{transform:translate(3.5px,-1px)}73%,100%{transform:translate(0,0)}}
@keyframes cbpTw{0%,30%{transform:translate(0,0)}32%{transform:translate(1.3px,-.6px)}34%{transform:translate(-1px,.7px)}36%{transform:translate(.5px,-.3px)}38%,68%{transform:translate(0,0)}70%{transform:translate(-1.4px,-.6px)}72%{transform:translate(1.1px,.8px)}74%{transform:translate(-.6px,-.3px)}76%,100%{transform:translate(0,0)}}
@keyframes cbpPu{0%,100%{transform:scale(1)}22%{transform:scale(1.22)}27%{transform:scale(.76)}55%{transform:scale(.95)}78%{transform:scale(1.12)}}
@keyframes cbpRim{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}
@keyframes cbpTwk{0%,100%{opacity:.2;transform:scale(.55) rotate(0deg)}50%{opacity:1;transform:scale(1.1) rotate(45deg)}}
@keyframes cbpDust{0%{transform:rotate(0deg) translateY(-44px) scale(1);opacity:0}18%{opacity:.95}85%{opacity:.8}100%{transform:rotate(120deg) translateY(-22px) scale(.3);opacity:0}}
@keyframes cbpShoot{0%,62%{transform:translate(0,0);opacity:0}64%{opacity:1}74%{transform:translate(46px,22px);opacity:0}100%{transform:translate(46px,22px);opacity:0}}
@keyframes cbpDrop{0%{transform:translateY(0);opacity:0}15%{opacity:1}70%{opacity:.9}100%{transform:translateY(14px);opacity:0}}
@keyframes cbpGlim{0%,100%{opacity:.25}50%{opacity:.9}}
@keyframes cbpSwayL{from{transform:rotate(-3deg)}to{transform:rotate(3.5deg)}}
@keyframes cbpSwayR{from{transform:rotate(3deg)}to{transform:rotate(-3.5deg)}}
`; document.head.appendChild(st); })();

CARD_BACKS.ommaprime = {name:'It That Ascends', glow:'#fff0b0', edge:'#14102a',
  svg:u => { const C = [50, 74], h = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, f = v => v.toFixed(2);
    const G = [50, 72], PG = (r, a) => [G[0] + Math.cos(a) * r, G[1] + Math.sin(a) * r];
    /* Auge wie omma (gleiche Geometrie), Farben edel */
    const ring = (n, r0, r1, sx, sy, j) => { let d = ''; for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, a2 = (i + .5) / n * Math.PI * 2, q1 = r0 + h(i + j) * 2.4, q2 = r1 + h(i + j + 9) * 3;
      d += (i ? 'L' : 'M') + f(C[0] + Math.cos(a) * q1 * sx) + ' ' + f(C[1] + Math.sin(a) * q1 * sy) + 'L' + f(C[0] + Math.cos(a2) * q2 * sx) + ' ' + f(C[1] + Math.sin(a2) * q2 * sy); } return d + 'Z'; };
    const blob = (n, r, nz, nt) => { let d = ''; for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, rr = r + (h(i * 1.7 + nt) - .5) * nz; d += (i ? 'L' : 'M') + f(C[0] + Math.cos(a) * rr) + ' ' + f(C[1] + Math.sin(a) * rr); } return d + 'Z'; };
    const hole = (() => { let d = ''; for(let i = 0; i < 30; i++){ const a = i / 30 * Math.PI * 2; d += (i ? 'L' : 'M') + f(C[0] + Math.cos(a) * 22.5) + ' ' + f(C[1] + Math.sin(a) * 20); } return d + 'Z'; })();
    const teeth = Array.from({length:14}, (_, i) => { const a = i / 14 * Math.PI * 2 + .1, x = C[0] + Math.cos(a) * 22.6, y = C[1] + Math.sin(a) * 20.1, nx = -Math.cos(a), ny = -Math.sin(a), L = 3 + h(i + 30) * 2, w = 1.5;
      return `<path d="M${f(x - ny * w)} ${f(y + nx * w)}L${f(x + nx * L)} ${f(y + ny * L)}L${f(x + ny * w)} ${f(y - nx * w)}Z" fill="url(#${u}pt)" stroke="#07040a" stroke-width=".55" stroke-linejoin="round"/>`; }).join('');
    const fib = Array.from({length:24}, (_, i) => { const a = i / 24 * Math.PI * 2, r0 = 7.4, r1 = 14 - (i % 3) * 1.4;
      return `M${f(C[0] + Math.cos(a) * r0)} ${f(C[1] + Math.sin(a) * r0)}Q${f(C[0] + Math.cos(a + .35) * (r0 + r1) / 2)} ${f(C[1] + Math.sin(a + .35) * (r0 + r1) / 2)} ${f(C[0] + Math.cos(a + .5) * r1)} ${f(C[1] + Math.sin(a + .5) * r1)}`; }).join('');
    const cr = [[.3, 6], [1.6, 5], [2.7, 7], [3.9, 4.5], [5.1, 6]].map(([a, L]) => { let p = `M${f(C[0] + Math.cos(a) * 7)} ${f(C[1] + Math.sin(a) * 7)}`, r = 7; for(let k = 0; k < 3; k++){ r += L / 3; const b = a + (k % 2 ? .14 : -.12); p += `L${f(C[0] + Math.cos(b) * r)} ${f(C[1] + Math.sin(b) * r)}`; } return p; }).join('');
    /* Galaxie: Spiralarme (4 bzw. 3 Arme, symmetrisch), Strahlenkranz */
    const arm = (a0, R, turn, w) => { const e1 = [], e2 = []; for(let i = 0; i <= 18; i++){ const t = i / 18, r = 8 + R * t, a = a0 + turn * t; e1.push(PG(r, a)); e2.push(PG(r, a + w * (1 - t * .85) + .04)); }
      return 'M' + e1.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'L' + e2.reverse().map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z'; };
    const rays = (n, r0, r1, r1b, w, j) => Array.from({length:n}, (_, i) => { const a = i / n * Math.PI * 2 + j, R = i % 2 ? r1b : r1, p0 = PG(r0, a - w), p1 = PG(R, a), p2 = PG(r0, a + w);
      return `M${f(p0[0])} ${f(p0[1])}L${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}Z`; }).join('');
    const stars = Array.from({length:22}, (_, i) => { const x = 12 + h(i + 100) * 76, y = 13 + h(i + 140) * 127; if(Math.hypot(x - 50, (y - 72) * 1.1) < 37) return '';
      return `<path class="cbp-twk" style="animation-delay:-${f(h(i + 7) * 4)}s;animation-duration:${i % 3 ? 2 : 4}s" d="${cbStar(x, y, i % 4 ? 1.3 : 2.1, .32, 4, 0)}" fill="${['#fffbe8', '#d8e4ff', '#ffe8b0'][i % 3]}"/>`; }).join('');
    const fixed = Array.from({length:30}, (_, i) => `<circle cx="${f(10 + h(i + 300) * 80)}" cy="${f(10 + h(i + 340) * 133)}" r="${f(.25 + h(i + 380) * .4)}" fill="#e8e0ff" opacity="${f(.35 + h(i + 420) * .5)}"/>`).join('');
    const dust = Array.from({length:16}, (_, i) => `<g transform="rotate(${f(i * 22.5 + h(i) * 10)} 50 72)"><circle class="cbp-dust" style="animation-delay:-${f(i * .53 % 4)}s;animation-duration:${i % 2 ? 4 : 2.66667}s" cx="50" cy="72" r="${i % 3 ? .6 : .9}" fill="${['#fff4d0', '#c8d8ff', '#ffe08a', '#e0c8ff'][i % 4]}"/></g>`).join('');
    /* vergoldete Tentakel mit Platinringen */
    const tent = s => { const X = x => s > 0 ? x : 100 - x;
      /* Mittellinie: Bezier nach oben, dann Spirale nach innen; Breite verjuengt sich */
      const bz = (t, a, b, c, d) => { const m = 1 - t; return m * m * m * a + 3 * m * m * t * b + 3 * m * t * t * c + t * t * t * d; };
      const pts = []; for(let i = 0; i <= 26; i++){ const t = i / 26; pts.push([bz(t, 15, 8, 27, 17.5), bz(t, 153, 131, 121, 104)]); }
      const e = pts[pts.length - 1], cx = e[0] + 3.6, cy = e[1]; for(let i = 1; i <= 16; i++){ const q = i / 16, th = Math.PI - q * Math.PI * 1.7, r = 3.6 * (1 - q * .62); pts.push([cx + Math.cos(th) * r, cy - Math.sin(th) * r]); }
      const n = pts.length, L = [], Rr = [], W = k => 4.6 * Math.pow(1 - k / (n - 1), .9) + .35;
      for(let k = 0; k < n; k++){ const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = W(k);
        L.push([pts[k][0] + nx * w, pts[k][1] + ny * w]); Rr.push([pts[k][0] - nx * w, pts[k][1] - ny * w]); }
      const fx = p => f(X(p[0])) + ' ' + f(p[1]);
      const body = 'M' + L.map(fx).join('L') + 'L' + Rr.reverse().map(fx).join('L') + 'Z';
      const spine = 'M' + pts.slice(2, n - 3).map(fx).join('L');
      const bands = [5, 12, 19].map(k => { const a = pts[k - 1], b = pts[k + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, w = W(k) + .5, p0 = [pts[k][0] + nx * w, pts[k][1] + ny * w], p1 = [pts[k][0] - nx * w, pts[k][1] - ny * w], tx = dx / l * .9, ty = dy / l * .9;
        return `<path d="M${fx([p0[0] - tx, p0[1] - ty])}L${fx([p1[0] - tx, p1[1] - ty])}L${fx([p1[0] + tx, p1[1] + ty])}L${fx([p0[0] + tx, p0[1] + ty])}Z" fill="url(#${u}pt)" stroke="#05030e" stroke-width=".5"/>`; }).join('');
      const suck = [8, 15, 22, 28].map(k => { const p = Rr[Rr.length - 1 - k], q = pts[k]; return `<circle cx="${f(X((p[0] + q[0] * 2) / 3))}" cy="${f((p[1] + q[1] * 2) / 3)}" r="${f(.85 - k * .015)}" fill="#3a2260" stroke="#f0c860" stroke-width=".3"/>`; }).join('');
      return `<g class="cbp-t${s > 0 ? 'l' : 'r'}"><path d="${body}" fill="url(#${u}tn)" stroke="#05030e" stroke-width="1.2" stroke-linejoin="round"/><path d="${body}" fill="none" stroke="url(#${u}au)" stroke-width=".45" opacity=".9"/>
        <path class="cbp-glim" d="${spine}" fill="none" stroke="#ffe8a0" stroke-width=".5" stroke-linecap="round"/>${bands}${suck}</g>`; };
    /* Zifferblatt unten (omma-Rune, alle Kerben leuchten) */
    const R = {cx:50, cy:128, r:7.4};
    const notches = Array.from({length:8}, (_, i) => { const a = (-90 + i * 45) * Math.PI / 180, x = R.cx + Math.cos(a) * R.r, y = R.cy + Math.sin(a) * R.r, col = i % 2 ? '#8af0e8' : '#ffe08a';
      return `<g transform="rotate(${i * 45} ${f(x)} ${f(y)})"><rect x="${f(x - 1.4)}" y="${f(y - 1.9)}" width="2.6" height="3.4" rx=".5" fill="${col}" stroke="#05030e" stroke-width=".6"/><rect class="cb-rune" style="animation-delay:-${f(i * .5)}s;animation-duration:4s" x="${f(x - 2.4)}" y="${f(y - 2.9)}" width="4.8" height="5.8" rx="1.4" fill="${col}" fill-opacity=".25"/></g>`; }).join('');
    return `<defs>${cbBase(u, '#2a1a5a', '#04020c', true)}
    <radialGradient id="${u}rim" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#5a3290"/><stop offset=".6" stop-color="#26144a"/><stop offset="1" stop-color="#08060e"/></radialGradient>
    <radialGradient id="${u}ir" cx=".46" cy=".44" r=".55"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#fff0a8"/><stop offset=".7" stop-color="#e0b040"/><stop offset="1" stop-color="#6a4a10"/></radialGradient>
    <radialGradient id="${u}pu" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000"/><stop offset=".7" stop-color="#0a0618"/><stop offset="1" stop-color="#4a3a8a"/></radialGradient>
    <radialGradient id="${u}gw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2b0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe080" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d0" stop-opacity=".7"/><stop offset=".45" stop-color="#e8c060" stop-opacity=".25"/><stop offset="1" stop-color="#a080ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}ray" cx="50" cy="72" r="46" gradientUnits="userSpaceOnUse"><stop offset=".35" stop-color="#fff4c8" stop-opacity=".95"/><stop offset=".7" stop-color="#f0c860" stop-opacity=".45"/><stop offset="1" stop-color="#e8c060" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}ray2" cx="50" cy="72" r="42" gradientUnits="userSpaceOnUse"><stop offset=".3" stop-color="#d8e0ff" stop-opacity=".75"/><stop offset="1" stop-color="#a8b8ff" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}ga" cx="50" cy="72" r="56" gradientUnits="userSpaceOnUse"><stop offset=".15" stop-color="#b890ff" stop-opacity=".0"/><stop offset=".45" stop-color="#9a70ff" stop-opacity=".55"/><stop offset="1" stop-color="#4a3aa0" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}gb" cx="50" cy="72" r="52" gradientUnits="userSpaceOnUse"><stop offset=".2" stop-color="#6ad8ff" stop-opacity=".0"/><stop offset=".5" stop-color="#5ab8f0" stop-opacity=".4"/><stop offset="1" stop-color="#2a5aa0" stop-opacity="0"/></radialGradient>
    ${[['n1', '#8a5ae8', .55], ['n2', '#3a9ad8', .45], ['n3', '#e05ab0', .35], ['n4', '#e8b850', .3]].map(([id, c, o]) => `<radialGradient id="${u}${id}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
    <linearGradient id="${u}pt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#d8dce8"/><stop offset="1" stop-color="#8a90a8"/></linearGradient>
    <linearGradient id="${u}au" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff4c0"/><stop offset=".5" stop-color="#f0c050"/><stop offset="1" stop-color="#a8781a"/></linearGradient>
    <linearGradient id="${u}tn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a2a78"/><stop offset=".6" stop-color="#2a1650"/><stop offset="1" stop-color="#140a2a"/></linearGradient>
    <linearGradient id="${u}sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
    <clipPath id="${u}h"><path d="${hole}"/></clipPath>
    ${cbFrame(u, '#6a7090', '#e4e8f4', '#05030e')}
    <g clip-path="url(#${u}in)">
      ${fixed}
      <ellipse class="cbp-neb" cx="24" cy="30" rx="30" ry="22" fill="url(#${u}n1)"/>
      <ellipse class="cbp-neb" style="animation-delay:-4s" cx="78" cy="118" rx="32" ry="26" fill="url(#${u}n2)"/>
      <ellipse class="cbp-neb" style="animation-delay:-2s" cx="82" cy="30" rx="22" ry="18" fill="url(#${u}n3)"/>
      <ellipse class="cbp-neb" style="animation-delay:-6s" cx="20" cy="116" rx="24" ry="20" fill="url(#${u}n4)"/>
      <g class="cbp-arm1">${[0, 1, 2, 3].map(i => `<path d="${arm(i * Math.PI / 2, 48, 2.6, .55)}" fill="url(#${u}ga)"/>`).join('')}</g>
      <g class="cbp-arm2" opacity=".8">${[0, 1, 2].map(i => `<path d="${arm(i * Math.PI * 2 / 3 + .4, 44, -2.2, .4)}" fill="url(#${u}gb)"/>`).join('')}</g>
      ${stars}
      <g class="cbp-shoot"><path d="M14 40 L24 44.8" stroke="url(#${u}sh)" stroke-width="1" stroke-linecap="round"/><circle cx="24" cy="44.8" r=".9" fill="#fff"/></g>
      <circle class="cbp-halo" cx="50" cy="72" r="44" fill="url(#${u}halo)"/>
      <g class="cbp-ray2"><path d="${rays(16, 24, 44, 36, .06, .1)}" fill="url(#${u}ray2)"/></g>
      <g class="cbp-ray1"><path d="${rays(24, 26, 50, 40, .05, 0)}" fill="url(#${u}ray)"/></g>
      ${dust}
      ${tent(1)}${tent(-1)}
    </g>
    <circle cx="50" cy="72" r="34.5" fill="none" stroke="#05030e" stroke-width="2.6"/><circle cx="50" cy="72" r="34.5" fill="none" stroke="url(#${u}au)" stroke-width="1.1"/>
    <g class="cbp-orb">${Array.from({length:8}, (_, i) => { const a = i / 8 * Math.PI * 2, q = PG(34.5, a); return `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="${i % 2 ? 1 : 1.7}" fill="${i % 2 ? '#d8e0ff' : '#fff0b0'}" stroke="#05030e" stroke-width=".6"/>`; }).join('')}</g>
    <g transform="translate(50 72) scale(.86) translate(-50 -74)">
      <g class="cbp-rim"><path d="${ring(26, 25.5, 29.5, 1.1, .98, 0)}" fill="url(#${u}rim)" stroke="#05030e" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="${ring(26, 25.5, 29.5, 1.1, .98, 0)}" fill="none" stroke="url(#${u}au)" stroke-width=".7"/>
        <path class="cbp-glim" d="${ring(26, 25.5, 29.5, 1.1, .98, 0)}" fill="none" stroke="#fffbe8" stroke-width=".45"/></g>
      <path d="${hole}" fill="#05030e" stroke="#c8ccdc" stroke-width="2.8"/><path d="${hole}" fill="none" stroke="#05030e" stroke-width=".8"/>
      <g clip-path="url(#${u}h)">
        <circle class="cb-pulse" cx="50" cy="74" r="21" fill="url(#${u}gw)" style="animation-duration:2s"/>
        <g class="cbp-look"><g class="cbp-tw">
          <path d="${blob(40, 15, 1.2, 0)}" fill="url(#${u}ir)" stroke="#07040a" stroke-width="1"/>
          <path d="${fib}" fill="none" stroke="#a8781a" stroke-width=".5" opacity=".7"/>
          <path d="${cr}" fill="none" stroke="#6a4a10" stroke-width=".5" stroke-linejoin="round" stroke-linecap="round" opacity=".7"/>
          <circle cx="50" cy="74" r="11.2" fill="none" stroke="#fff8d8" stroke-width=".5" opacity=".6"/>
          <g class="cbp-pu"><path d="${blob(24, 6.4, .8, 3)}" fill="url(#${u}pu)" stroke="#07040a" stroke-width=".8"/><path d="${cbStar(50, 74, 2.6, .5, 4, 0)}" fill="#fff8e0" opacity=".85"/></g>
        </g></g>
        <circle cx="44.6" cy="68.6" r="1.4" fill="#fff8e8" opacity=".55"/>
      </g>
      ${teeth}
    </g>
    ${[[44, 91.5, 0], [56, 91.5, 1.33333]].map(([x, y, d]) => `<circle class="cbp-drop" style="animation-delay:-${d}s" cx="${x}" cy="${y}" r="1.1" fill="url(#${u}au)" stroke="#05030e" stroke-width=".4"/>`).join('')}
    <circle cx="${R.cx}" cy="${R.cy}" r="${R.r + 2.6}" fill="#0a0618" stroke="#05030e" stroke-width="1.4"/><circle cx="${R.cx}" cy="${R.cy}" r="${R.r + 2.6}" fill="none" stroke="url(#${u}au)" stroke-width=".7"/>
    <circle cx="${R.cx}" cy="${R.cy}" r="${R.r}" fill="none" stroke="#05030e" stroke-width="4.6"/><circle cx="${R.cx}" cy="${R.cy}" r="${R.r}" fill="none" stroke="#c8ccdc" stroke-width="2.4"/>${notches}
    <g class="cbp-dial"><path d="${cbStar(R.cx, R.cy, 4.2, 1.3, 8, -90)}" fill="url(#${u}au)" stroke="#05030e" stroke-width=".6"/></g><circle cx="${R.cx}" cy="${R.cy}" r="1.1" fill="#fff" stroke="#05030e" stroke-width=".4"/>
    <path d="M30 128 H38.5 M61.5 128 H70" stroke="url(#${u}au)" stroke-width="1" opacity=".8"/>
    <path d="M50 17 L54.6 24.5 L50 32 L45.4 24.5Z" fill="url(#${u}pt)" stroke="#05030e" stroke-width="1.1"/><path d="${cbStar(50, 24.5, 3.2, .9, 4, 0)}" fill="url(#${u}au)" stroke="#05030e" stroke-width=".4"/>
    <path d="M28 24.5 H41 M59 24.5 H72" stroke="url(#${u}au)" stroke-width="1" opacity=".8"/><circle cx="27" cy="24.5" r="1" fill="#fff0b0" stroke="#05030e" stroke-width=".4"/><circle cx="73" cy="24.5" r="1" fill="#fff0b0" stroke="#05030e" stroke-width=".4"/>
    <rect x="11" y="11" width="78" height="131" rx="3" fill="none" stroke="url(#${u}au)" stroke-width=".7" opacity=".7"/>
    ${[[11, 11], [89, 11], [11, 142], [89, 142]].map(([x, y]) => `<path d="M${x} ${y - 5} L${x + 5} ${y} L${x} ${y + 5} L${x - 5} ${y}Z" fill="url(#${u}au)" stroke="#05030e" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="1.2" fill="#fff" stroke="#05030e" stroke-width=".4"/>`).join('')}
    ${cbGloss()}
    <rect class="cb-frshim cbp-shim" x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="20 431" stroke-linecap="round"/>`; }};

/* Freischaltung: Infernal Brand = erster Nightmare-Sieg (nm_win), It That Ascends = Sieg auf x3,5 (et_win). Dritter Ruecken folgt (nm_affixes). */
CARD_BACK_UNLOCK.inferno = {ach:'nm_win'};
CARD_BACK_UNLOCK.ommaprime = {ach:'et_win'};
