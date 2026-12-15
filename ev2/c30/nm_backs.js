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

/* Entwurf 15.12. (Nightmare), Kartenruecken "Lightkeeper" (id lantern).
   Einbau: Eintrag unten in CARD_BACKS (ev2/c30/cardback.js), CSS-Zeilen in #cardbackCss.
   Motiv: Eine Messinglaterne haengt an einer Kette in der Nacht und haelt die Dunkelheit zurueck. In ihr brennt eine Seelenflamme,
   Lichtstrahlen drehen sich, Gluehwuermchen kreisen, unten oeffnen sich Mondblumen im Lichtschein.
   Animation: Laterne pendelt sanft, Flamme lodert weich, Licht atmet, Strahlen drehen, Gluehwuermchen kreisen, Blumen leuchten auf.
   Alle Perioden teilen 8 s (nahtlose Schleife). Klein (<= 44 px): Gluehwuermchen aus, Laterne ruhig. */
(() => { const st = document.createElement('style'); st.id = 'cbCss_lantern'; st.textContent = `
.cback.cb-lantern{container-type:inline-size}
.cback .cbl-swing{transform-box:view-box;transform-origin:50px 10px;animation:cbSwing 8s ease-in-out infinite}
.cback .cbl-rays{transform-box:view-box;transform-origin:50px 76px;animation:cbSpin 64s linear infinite}
.cback .cbl-rays2{transform-box:view-box;transform-origin:50px 76px;animation:cbSpinR 48s linear infinite}
.cback .cbl-light{animation:cbLight 4s ease-in-out infinite}
.cback .cbl-fl{transform-origin:50% 100%;animation:cbFl 1s ease-in-out infinite alternate}
.cback .cbl-fl2{transform-origin:50% 100%;animation:cbFl 1.33333s ease-in-out infinite alternate-reverse}
.cback .cbl-orb{transform-box:view-box;transform-origin:50px 76px}
.cback .cbl-ff{animation:cbFF 2s ease-in-out infinite}
.cback .cbl-bloom{animation:cbBloom 4s ease-in-out infinite}
.cback .cbl-twk{animation:cbLTwk 4s ease-in-out infinite}
.cback .cbl-mote{animation:cbLMote 4s linear infinite;opacity:0}
.cback .cbl-shim{animation-duration:8s}
@container (max-width:44px){.cback .cbl-orb,.cback .cbl-mote{display:none}.cback .cbl-swing{animation:none}}
@keyframes cbSwing{0%,100%{transform:rotate(-2.4deg)}50%{transform:rotate(2.4deg)}}
@keyframes cbLight{0%,100%{opacity:.7;transform:scale(.95)}50%{opacity:1;transform:scale(1.05)}}
@keyframes cbFl{from{transform:scale(.92,.88) rotate(-2deg)}to{transform:scale(1.04,1.1) rotate(2deg)}}
@keyframes cbFF{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes cbBloom{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes cbLTwk{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1.1)}}
@keyframes cbLMote{0%{transform:translate(0,0);opacity:0}25%{opacity:.85}100%{transform:translate(3px,-22px);opacity:0}}
@keyframes cbOrbA{to{transform:rotate(360deg)}}
@keyframes cbOrbB{to{transform:rotate(-360deg)}}
`; document.head.appendChild(st); })();

CARD_BACKS.lantern = {name:'Lightkeeper', glow:'#ffd27a', edge:'#0a1420',
  svg:u => { const f = v => v.toFixed(2), h = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const L = [50, 76], P = (r, a) => [L[0] + Math.cos(a) * r, L[1] + Math.sin(a) * r];
    const rays = (n, r0, r1, r1b, w) => Array.from({length:n}, (_, i) => { const a = i / n * Math.PI * 2, R = i % 2 ? r1b : r1, p0 = P(r0, a - w), p1 = P(R, a), p2 = P(r0, a + w);
      return `M${f(p0[0])} ${f(p0[1])}L${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}Z`; }).join('');
    /* Kette */
    const chain = Array.from({length:6}, (_, i) => { const y = 10 + i * 4.2; return i % 2 ? `<rect x="49.2" y="${f(y - .4)}" width="1.6" height="5" rx=".8" fill="none" stroke="#05080e" stroke-width="1.6"/><rect x="49.2" y="${f(y - .4)}" width="1.6" height="5" rx=".8" fill="none" stroke="url(#${u}br)" stroke-width=".7"/>`
      : `<ellipse cx="50" cy="${f(y + 2.1)}" rx="1.9" ry="2.6" fill="none" stroke="#05080e" stroke-width="1.6"/><ellipse cx="50" cy="${f(y + 2.1)}" rx="1.9" ry="2.6" fill="none" stroke="url(#${u}br)" stroke-width=".7"/>`; }).join('');
    /* Gluehwuermchen auf Kreisbahnen (je volle Umdrehung in 8 s bzw. 4 s) */
    const flies = Array.from({length:7}, (_, i) => { const rx = 24 + (i % 3) * 7, ry = rx * (.6 + (i % 2) * .25), a0 = i / 7 * 360, dur = i % 3 === 2 ? 4 : 8, dir = i % 2 ? 'cbOrbB' : 'cbOrbA';
      return `<g class="cbl-orb" style="animation:${dir} ${dur}s linear infinite;animation-delay:-${f(a0 / 360 * dur)}s"><g transform="translate(50 76) scale(1 ${f(ry / rx)}) translate(-50 -76)"><circle class="cbl-ff" style="animation-delay:-${f(h(i) * 2)}s" cx="${f(50 + rx)}" cy="76" r="${i % 2 ? 1 : 1.3}" fill="#fff0a0"/><circle cx="${f(50 + rx)}" cy="76" r="2.6" fill="url(#${u}ffg)"/></g></g>`; }).join('');
    const bloom = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q-1 6 -.4 12" fill="none" stroke="#1a3a3a" stroke-width="1"/>
      <circle class="cbl-bloom" style="animation-delay:-${d}s" cx="0" cy="-.5" r="5" fill="url(#${u}bl)"/>
      ${[0, 72, 144, 216, 288].map(a => `<path transform="rotate(${a})" d="M0 0 Q-2 -2.4 0 -4.6 Q2 -2.4 0 0Z" fill="#e8f4ff" stroke="#0a1420" stroke-width=".45"/>`).join('')}<circle cx="0" cy="0" r=".9" fill="#ffe08a"/></g>`;
    const grass = Array.from({length:22}, (_, i) => { const x = 9 + i * 3.9 + h(i) * 1.5, hh = 5 + h(i + 9) * 7; return `M${f(x)} 146 Q${f(x + (h(i + 3) - .5) * 4)} ${f(146 - hh * .6)} ${f(x + (h(i + 5) - .5) * 5)} ${f(146 - hh)}`; }).join('');
    const stars = Array.from({length:14}, (_, i) => { const x = 12 + h(i + 60) * 76, y = 12 + h(i + 80) * 100; if(Math.hypot(x - 50, y - 70) < 30) return '';
      return `<path class="cbl-twk" style="animation-delay:-${f(h(i + 1) * 4)}s" d="${cbStar(x, y, i % 3 ? 1.1 : 1.7, .3, 4, 0)}" fill="#d8e8ff"/>`; }).join('');
    const motes = Array.from({length:8}, (_, i) => `<circle class="cbl-mote" style="animation-delay:-${f(h(i + 3) * 4)}s" cx="${f(30 + h(i) * 40)}" cy="${f(96 + h(i + 30) * 30)}" r="${i % 3 ? .5 : .8}" fill="#ffe8a0"/>`).join('');
    return `<defs>${cbBase(u, '#16304a', '#03070e', true)}
    <radialGradient id="${u}lt" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff2c0" stop-opacity=".8"/><stop offset=".35" stop-color="#ffc860" stop-opacity=".35"/><stop offset="1" stop-color="#ff9a3a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}ry" cx="50" cy="76" r="50" gradientUnits="userSpaceOnUse"><stop offset=".2" stop-color="#fff0c0" stop-opacity=".55"/><stop offset="1" stop-color="#ffd080" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}gl" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd870"/><stop offset="1" stop-color="#e88a2a"/></radialGradient>
    <radialGradient id="${u}ffg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0a0" stop-opacity=".7"/><stop offset="1" stop-color="#fff0a0" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}bl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#bff4ff" stop-opacity=".8"/><stop offset="1" stop-color="#7ad8ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe8a0"/><stop offset=".5" stop-color="#d0a040"/><stop offset="1" stop-color="#7a5418"/></linearGradient>
    <linearGradient id="${u}br2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5a1a"/><stop offset=".35" stop-color="#f0c860"/><stop offset=".65" stop-color="#c8902a"/><stop offset="1" stop-color="#6a4410"/></linearGradient>
    <linearGradient id="${u}sd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8a040" stop-opacity=".9"/><stop offset="1" stop-color="#a85a1a" stop-opacity=".9"/></linearGradient>
    <linearGradient id="${u}gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a3a3a"/><stop offset="1" stop-color="#050a10"/></linearGradient>
    ${cbFrame(u, '#6a4a1a', '#f0d080', '#03070e')}
    <g clip-path="url(#${u}in)">
      ${stars}
      <g class="cbl-rays2"><path d="${rays(12, 12, 52, 40, .07)}" fill="url(#${u}ry)" opacity=".7"/></g>
      <g class="cbl-rays"><path d="${rays(16, 14, 60, 44, .05)}" fill="url(#${u}ry)"/></g>
      <circle class="cbl-light" cx="50" cy="76" r="40" fill="url(#${u}lt)"/>
      ${motes}
      <path d="M8 138 Q30 132 50 135 Q72 132 92 137 V146 H8Z" fill="url(#${u}gr)" stroke="#03070e" stroke-width=".8"/>
      <path d="${grass}" fill="none" stroke="#1e4a44" stroke-width=".8" stroke-linecap="round"/>
      ${bloom(22, 130, 1, 0)}${bloom(78, 131, .9, 2)}${bloom(34, 136, .7, 1)}${bloom(66, 137, .7, 3)}
      ${flies}
    </g>
    <path d="M34 9.5 H66" stroke="#03070e" stroke-width="3"/><path d="M34 9.5 H66" stroke="url(#${u}br)" stroke-width="1.4"/>
    <g class="cbl-swing">
      ${chain}
      <path d="M50 34 L50 36.5" stroke="#03070e" stroke-width="2.6"/><circle cx="50" cy="35" r="2.2" fill="none" stroke="#03070e" stroke-width="2.4"/><circle cx="50" cy="35" r="2.2" fill="none" stroke="url(#${u}br)" stroke-width="1"/>
      <path d="M38 50 Q38 40 50 38 Q62 40 62 50Z" fill="url(#${u}br2)" stroke="#03070e" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M41 48 Q42 42 48 40.6" fill="none" stroke="#fff4c8" stroke-width=".6" opacity=".45"/>
      <rect x="35" y="49.5" width="30" height="4" rx="1.4" fill="url(#${u}br2)" stroke="#03070e" stroke-width="1.1"/>
      <path d="M37 53.5 L63 53.5 L61 97 L39 97Z" fill="url(#${u}gl)" stroke="#03070e" stroke-width="1.2" stroke-linejoin="round"/>
      <circle class="cbl-light" cx="50" cy="78" r="14" fill="url(#${u}lt)"/>
      <g transform="translate(50 92)"><path class="cbl-fl" d="M0 -26 C5 -19 8.5 -12 7 -6 C6 -1.6 3 0 0 0 C-3 0 -6 -1.6 -7 -6 C-8.5 -12 -5 -19 0 -26Z" fill="#ffb040" stroke="#8a3a0a" stroke-width=".8"/>
        <path class="cbl-fl2" d="M0 -19 C3.4 -14 5.4 -9 4.4 -5 C3.6 -2 2 -.8 0 -.8 C-2 -.8 -3.6 -2 -4.4 -5 C-5.4 -9 -3.4 -14 0 -19Z" fill="#ffe27a"/>
        <path class="cbl-fl" style="animation-delay:-.5s" d="M0 -12 C2 -9 3 -6 2.4 -3.6 C2 -2 1 -1.4 0 -1.4 C-1 -1.4 -2 -2 -2.4 -3.6 C-3 -6 -2 -9 0 -12Z" fill="#fffbe8"/>
        <ellipse cx="0" cy="1" rx="4" ry="1.4" fill="#5a3a1a" stroke="#03070e" stroke-width=".6"/></g>
      <path d="M37 53.5 L39 97 L43.6 97 L42.6 53.5Z" fill="url(#${u}sd)" opacity=".55"/><path d="M63 53.5 L61 97 L56.4 97 L57.4 53.5Z" fill="url(#${u}sd)" opacity=".55"/>
      <path d="M42.6 53.5 L43.6 97 M57.4 53.5 L56.4 97" stroke="#03070e" stroke-width="2.2"/><path d="M42.6 53.5 L43.6 97 M57.4 53.5 L56.4 97" stroke="url(#${u}br)" stroke-width="1"/>
      <path d="M37 53.5 L39 97 M63 53.5 L61 97" stroke="#03070e" stroke-width="2.4"/><path d="M37 53.5 L39 97 M63 53.5 L61 97" stroke="url(#${u}br)" stroke-width="1.1"/>
      <path d="M45.4 57 L46 66" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".3"/>
      <path d="M36 97 H64 L62 102 H38Z" fill="url(#${u}br2)" stroke="#03070e" stroke-width="1.1" stroke-linejoin="round"/>
      <path d="M41 102 L39.6 105.6 M59 102 L60.4 105.6 M50 102 V106" stroke="#03070e" stroke-width="2.2" stroke-linecap="round"/><path d="M41 102 L39.6 105.6 M59 102 L60.4 105.6 M50 102 V106" stroke="url(#${u}br)" stroke-width=".9" stroke-linecap="round"/>
      ${[[38.5, 51.5], [61.5, 51.5], [50, 51.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#fff4c8" stroke="#03070e" stroke-width=".4"/>`).join('')}
    </g>
    <rect x="11" y="11" width="78" height="131" rx="3" fill="none" stroke="#f0d080" stroke-width=".6" opacity=".45"/>
    ${[[11, 11], [89, 11], [11, 142], [89, 142]].map(([x, y]) => `<path d="M${x} ${y - 5} L${x + 5} ${y} L${x} ${y + 5} L${x - 5} ${y}Z" fill="url(#${u}br)" stroke="#03070e" stroke-width="1.1"/><circle cx="${x}" cy="${y}" r="1.3" fill="#fff4c8" stroke="#03070e" stroke-width=".4"/>`).join('')}
    ${cbGloss()}
    <rect class="cb-frshim cbl-shim" x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="#fff4d8" stroke-width="1.2" stroke-dasharray="20 431" stroke-linecap="round"/>`; }};

/* Entwurf 15.12. (Nightmare), Kartenruecken "Dawnbreak" (id dawn).
   Einbau: Eintrag unten in CARD_BACKS (ev2/c30/cardback.js), CSS-Zeilen in #cardbackCss.
   Motiv: Die Morgendaemmerung bricht durch die Nacht. Oben weichen Sterne und Mondsichel, die Sonne steigt ueber dem Meer auf,
   Strahlenkranz dreht langsam, Lichtfaecher pulsieren, rosa Wolkenbaender ziehen, Spiegelung glitzert auf den Wellen, zwei Voegel.
   Alle Perioden teilen 8 s (nahtlose Schleife). Klein (<= 44 px): Voegel und Glitzern aus. */
(() => { const st = document.createElement('style'); st.id = 'cbCss_dawn'; st.textContent = `
.cback.cb-dawn{container-type:inline-size}
.cback .cbw-rays{transform-box:view-box;transform-origin:50px 96px;animation:cbSpin 64s linear infinite}
.cback .cbw-rays2{transform-box:view-box;transform-origin:50px 96px;animation:cbSpinR 64s linear infinite}
.cback .cbw-cor{animation:cbwCor 4s ease-in-out infinite}
.cback .cbw-sun{animation:cbwSun 8s ease-in-out infinite}
.cback .cbw-beam{transform-box:view-box;transform-origin:50px 96px;animation:cbwBeam 4s ease-in-out infinite}
.cback .cbw-cl1{animation:cbwCl 8s ease-in-out infinite}
.cback .cbw-cl2{animation:cbwCl 8s ease-in-out infinite reverse}
.cback .cbw-wave{animation:cbwWave 4s linear infinite}
.cback .cbw-glit{animation:cbwGlit 2s ease-in-out infinite}
.cback .cbw-twk{animation:cbwTwk 4s ease-in-out infinite}
.cback .cbw-bird{animation:cbwBird 8s linear infinite;opacity:0}
.cback .cbw-wing{transform-origin:50% 100%;animation:cbwFlap .5s ease-in-out infinite alternate}
.cback .cbw-shim{animation-duration:8s}
@container (max-width:44px){.cback .cbw-bird,.cback .cbw-glit{display:none}}
@keyframes cbwCor{0%,100%{opacity:.6;transform:scale(.95)}50%{opacity:1;transform:scale(1.05)}}
@keyframes cbwSun{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}
@keyframes cbwBeam{0%,100%{opacity:.25}50%{opacity:.75}}
@keyframes cbwCl{0%,100%{transform:translateX(-3px)}50%{transform:translateX(3px)}}
@keyframes cbwWave{from{transform:translateX(0)}to{transform:translateX(-12px)}}
@keyframes cbwGlit{0%,100%{opacity:.2}50%{opacity:1}}
@keyframes cbwTwk{0%,100%{opacity:.25;transform:scale(.6)}50%{opacity:1;transform:scale(1.1)}}
@keyframes cbwBird{0%{transform:translate(0,0);opacity:0}10%{opacity:.9}85%{opacity:.9}100%{transform:translate(52px,-10px);opacity:0}}
@keyframes cbwFlap{from{transform:scaleY(1)}to{transform:scaleY(-.5)}}
`; document.head.appendChild(st); })();

CARD_BACKS.dawn = {name:'Dawnbreak', glow:'#ffc86a', edge:'#1a1030',
  svg:u => { const f = v => v.toFixed(2), h = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const S = [50, 96], P = (r, a) => [S[0] + Math.cos(a) * r, S[1] + Math.sin(a) * r];
    const rays = (n, r0, r1, r1b, w, j) => Array.from({length:n}, (_, i) => { const a = i / n * Math.PI * 2 + j, R = i % 2 ? r1b : r1, p0 = P(r0, a - w), p1 = P(R, a), p2 = P(r0, a + w);
      return `M${f(p0[0])} ${f(p0[1])}L${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}Z`; }).join('');
    const beams = [-2.55, -2.05, -1.57, -1.09, -.59].map((a, i) => { const p0 = P(18, a - .09), p1 = P(90, a - .16), p2 = P(90, a + .16), p3 = P(18, a + .09);
      return `<path class="cbw-beam" style="animation-delay:-${f(i * .8)}s" d="M${f(p0[0])} ${f(p0[1])}L${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}L${f(p3[0])} ${f(p3[1])}Z" fill="url(#${u}bm)"/>`; }).join('');
    const stars = Array.from({length:18}, (_, i) => { const x = 12 + h(i + 10) * 76, y = 12 + h(i + 50) * 44; if(Math.hypot(x - 76, y - 25) < 9) return '';
      return i % 3 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.35 + h(i) * .35)}" fill="#fff" opacity="${f(.9 - y / 70)}"/>` : `<path class="cbw-twk" style="animation-delay:-${f(h(i + 3) * 4)}s" d="${cbStar(x, y, 1.6, .35, 4, 0)}" fill="#fff4e0"/>`; }).join('');
    /* Wolkenband: Reihe von Bogen-Buckeln */
    const cloud = (x0, x1, y, hh, seed) => { let d = `M${x0} ${y}`, x = x0, k = 0; while(x < x1){ const w = 5 + h(seed + k) * 5, b = hh * (.6 + h(seed + k + 9) * .6); d += `Q${f(x + w / 2)} ${f(y - b * 2)} ${f(x + w)} ${y}`; x += w; k++; } return d + `Q${f(x + 3)} ${y + hh * .8} ${f(x - 2)} ${y + hh}L${x0 + 2} ${y + hh}Q${x0 - 3} ${y + hh * .8} ${x0} ${y}Z`; };
    let waves = ''; for(let r = 0; r < 6; r++){ const y = 100 + r * 6.6 + r * r * .3, amp = .5 + r * .12; let d = `M${-4 + (r % 2) * 6} ${f(y)}`; for(let x = -4 + (r % 2) * 6; x < 110; x += 6) d += `q3 ${f(-amp * 2)} 6 0`; waves += `<path class="cbw-wave" style="animation-duration:${r % 2 ? 4 : 8}s" d="${d}" fill="none" stroke="${r < 2 ? '#ffb070' : '#7a6ab0'}" stroke-width="${f(.45 + r * .08)}" opacity="${f(.75 - r * .07)}"/>`; }
    const glit = Array.from({length:14}, (_, i) => { const y = 100 + i * 2.9, w = 13 - i * .6 + h(i) * 3, x = 50 + (h(i + 7) - .5) * 4;
      return `<rect class="cbw-glit" style="animation-delay:-${f(h(i + 20) * 2)}s" x="${f(x - w / 2)}" y="${f(y)}" width="${f(w)}" height="${f(.9 + h(i + 30) * .6)}" rx=".5" fill="#ffe6a0"/>`; }).join('');
    const bird = (x, y, d, s) => `<g class="cbw-bird" style="animation-delay:-${d}s"><g transform="translate(${x} ${y}) scale(${s})"><path class="cbw-wing" d="M-3 0 Q-1.5 -1.6 0 0 Q1.5 -1.6 3 0" fill="none" stroke="#2a1430" stroke-width=".9" stroke-linecap="round"/></g></g>`;
    return `<defs>${cbBase(u, '#1a1240', '#0a0820')}
    <linearGradient id="${u}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0a2c"/><stop offset=".3" stop-color="#2a1e64"/><stop offset=".48" stop-color="#7a3488"/><stop offset=".57" stop-color="#e05a78"/><stop offset=".625" stop-color="#ff9a58"/><stop offset=".655" stop-color="#ffd080"/></linearGradient>
    <linearGradient id="${u}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a4a8a"/><stop offset=".3" stop-color="#3a2a6a"/><stop offset="1" stop-color="#120c30"/></linearGradient>
    <radialGradient id="${u}sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#fff2b0"/><stop offset=".85" stop-color="#ffc050"/><stop offset="1" stop-color="#ff9a3a"/></radialGradient>
    <radialGradient id="${u}cor" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0b0" stop-opacity=".9"/><stop offset=".4" stop-color="#ffb060" stop-opacity=".45"/><stop offset="1" stop-color="#ff7a6a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}ry" cx="50" cy="96" r="60" gradientUnits="userSpaceOnUse"><stop offset=".25" stop-color="#fff2c0" stop-opacity=".9"/><stop offset=".6" stop-color="#ffc070" stop-opacity=".35"/><stop offset="1" stop-color="#ff9a6a" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}bm" cx="50" cy="96" r="88" gradientUnits="userSpaceOnUse"><stop offset=".15" stop-color="#fff0c0" stop-opacity=".5"/><stop offset="1" stop-color="#ffc0a0" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}cld" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f08a90"/><stop offset=".45" stop-color="#a04a80"/><stop offset="1" stop-color="#4a1e5a"/></linearGradient>
    <linearGradient id="${u}mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2a6a"/><stop offset="1" stop-color="#24103a"/></linearGradient>
    <linearGradient id="${u}cl2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8a0e0"/><stop offset="1" stop-color="#4a2a78"/></linearGradient>
    <linearGradient id="${u}mn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#c8c0e0"/></linearGradient>
    <clipPath id="${u}sk"><rect x="8" y="8" width="84" height="88.2"/></clipPath>
    ${cbFrame(u, '#a86a3a', '#ffe0a0', '#0a0618')}
    <g clip-path="url(#${u}in)">
      <rect x="8" y="8" width="84" height="88.2" fill="url(#${u}sky)"/>
      ${stars}
      <path d="M78 18 A7.5 7.5 0 1 1 71.4 30.6 A6 6 0 1 0 78 18Z" fill="url(#${u}mn)" stroke="#0a0618" stroke-width=".8" opacity=".85"/>
      <g clip-path="url(#${u}sk)">
        ${beams}
        <g class="cbw-rays2"><path d="${rays(16, 18, 52, 40, .05, .2)}" fill="url(#${u}ry)" opacity=".6"/></g>
        <g class="cbw-rays"><path d="${rays(16, 20, 60, 44, .07, 0)}" fill="url(#${u}ry)"/></g>
        <circle class="cbw-cor" cx="50" cy="96" r="25" fill="url(#${u}cor)"/>
        <g class="cbw-sun"><circle cx="50" cy="96" r="17" fill="url(#${u}sun)" stroke="#5a1a30" stroke-width="1"/><circle cx="50" cy="96" r="14" fill="none" stroke="#fff" stroke-width=".6" opacity=".5"/></g>
        <g class="cbw-cl2"><path d="${cloud(4, 46, 66, 3.2, 3)}" fill="url(#${u}cl2)" stroke="#0a0618" stroke-width=".9" opacity=".9"/><path d="${cloud(60, 100, 58, 2.8, 11)}" fill="url(#${u}cl2)" stroke="#0a0618" stroke-width=".9" opacity=".9"/></g>
        <g class="cbw-cl1"><path d="${cloud(-2, 34, 84, 3.6, 21)}" fill="url(#${u}cld)" stroke="#0a0618" stroke-width=".9"/><path d="${cloud(64, 104, 80, 3.4, 31)}" fill="url(#${u}cld)" stroke="#0a0618" stroke-width=".9"/></g>
        <path d="M8 96.4 L8 89 L13 86.5 L17 88.5 L22 84 L27 89 L31 91 L36 96.4Z" fill="url(#${u}mt)" stroke="#1a0a24" stroke-width=".7" stroke-linejoin="round"/><path d="M92 96.4 L92 86 L87 83 L83 86.5 L79 85 L74 90 L68 93 L64 96.4Z" fill="url(#${u}mt)" stroke="#1a0a24" stroke-width=".7" stroke-linejoin="round"/><path d="M22 84 L19.6 86.6 L22 86 L24 87.4Z M87 83 L85 85.4 L87.4 85 L89 86.4Z" fill="#ffc0a0" opacity=".6"/>
        ${bird(22, 48, 0, 1)}${bird(28, 52, 1.2, .75)}
      </g>
      <rect x="8" y="96.2" width="84" height="49" fill="url(#${u}sea)"/>
      <path d="M8 96.2 H92" stroke="#ffe0a0" stroke-width=".8"/>
      <ellipse cx="50" cy="98" rx="22" ry="2.2" fill="#ffd890" opacity=".55"/>
      ${waves}
      ${glit}
    </g>
    <rect x="11" y="11" width="78" height="131" rx="3" fill="none" stroke="#ffe0a0" stroke-width=".6" opacity=".5"/>
    ${[[11, 11], [89, 11], [11, 142], [89, 142]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#ffc86a" stroke="#0a0618" stroke-width="1.1"/><path d="${cbStar(x, y, 3, 1.1, 8, -90)}" fill="#fff4d0" stroke="#0a0618" stroke-width=".4"/>`).join('')}
    ${cbGloss()}
    <rect class="cb-frshim cbw-shim" x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="#fff4d8" stroke-width="1.2" stroke-dasharray="20 431" stroke-linecap="round"/>`; }};

/* Entwurf 15.12. (Nightmare), Kartenruecken "Phoenix Reborn" (id phoenix).
   Einbau: Eintrag unten in CARD_BACKS (ev2/c30/cardback.js), CSS-Zeilen in #cardbackCss.
   Motiv: Phoenix aus Licht mit ausgebreiteten Fluegeln vor einem goldenen Sonnenkreis, drei lange Schwanzfedern mit Pfauenaugen,
   Flammenkamm, Glut und Funken. Animation: Fluegel schlagen ruhig, Federspitzen zuengeln, Kreis dreht, Kern pulsiert, Schweif wiegt.
   Alle Perioden teilen 8 s (nahtlose Schleife). Klein (<= 44 px): Funken aus, Fluegel ruhig. */
(() => { const st = document.createElement('style'); st.id = 'cbCss_phoenix'; st.textContent = `
.cback.cb-phoenix{container-type:inline-size}
.cback .cbx-ring{transform-box:view-box;transform-origin:50px 66px;animation:cbSpin 48s linear infinite}
.cback .cbx-ring2{transform-box:view-box;transform-origin:50px 66px;animation:cbSpinR 96s linear infinite}
.cback .cbx-halo{animation:cbxHalo 4s ease-in-out infinite}
.cback .cbx-wl{transform-box:view-box;transform-origin:46px 64px;animation:cbxWingL 4s ease-in-out infinite alternate}
.cback .cbx-wr{transform-box:view-box;transform-origin:54px 64px;animation:cbxWingR 4s ease-in-out infinite alternate}
.cback .cbx-tip{transform-origin:50% 100%;animation:cbxTip 1s ease-in-out infinite alternate}
.cback .cbx-tail{transform-box:view-box;transform-origin:50px 86px;animation:cbxTail 8s ease-in-out infinite}
.cback .cbx-crest{transform-origin:50% 100%;animation:cbxTip 1s ease-in-out infinite alternate}
.cback .cbx-core{animation:cbxCore 2s ease-in-out infinite}
.cback .cbx-ember{animation:cbxEmber 4s linear infinite;opacity:0}
.cback .cbx-twk{animation:cbxTwk 2s ease-in-out infinite}
.cback .cbx-eye{animation:cbxEye 2s ease-in-out infinite}
.cback .cbx-shim{animation-duration:8s}
@container (max-width:44px){.cback .cbx-ember,.cback .cbx-twk{display:none}.cback .cbx-wl,.cback .cbx-wr,.cback .cbx-tip{animation:none}}
@keyframes cbxHalo{0%,100%{opacity:.6;transform:scale(.95)}50%{opacity:1;transform:scale(1.05)}}
@keyframes cbxWingL{from{transform:rotate(4deg)}to{transform:rotate(-5deg)}}
@keyframes cbxWingR{from{transform:rotate(-4deg)}to{transform:rotate(5deg)}}
@keyframes cbxTip{from{transform:scale(.92,.85)}to{transform:scale(1.04,1.12)}}
@keyframes cbxTail{0%,100%{transform:rotate(0deg)}25%{transform:rotate(1.6deg)}75%{transform:rotate(-1.6deg)}}
@keyframes cbxCore{0%,100%{opacity:.7;transform:scale(.9)}50%{opacity:1;transform:scale(1.1)}}
@keyframes cbxEmber{0%{transform:translate(0,0) scale(1);opacity:0}15%{opacity:1}80%{opacity:.7}100%{transform:translate(2px,-60px) scale(.4);opacity:0}}
@keyframes cbxTwk{0%,100%{opacity:.2;transform:scale(.6) rotate(0deg)}50%{opacity:1;transform:scale(1.1) rotate(45deg)}}
@keyframes cbxEye{0%,100%{opacity:.55}50%{opacity:1}}
`; document.head.appendChild(st); })();

CARD_BACKS.phoenix = {name:'Phoenix Reborn', glow:'#ffb040', edge:'#2a0a10',
  svg:u => { const f = v => v.toFixed(2), h = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const C = [50, 66], P = (r, a, c = C) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
    /* Feder: Blatt von Basis b in Richtung a, Laenge L, Breite w, leicht gebogen */
    const blade = (b, a, L, w, bend) => { const t = [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L], m = [b[0] + Math.cos(a + bend) * L * .55, b[1] + Math.sin(a + bend) * L * .55], nx = -Math.sin(a), ny = Math.cos(a);
      return `M${f(b[0] + nx * w * .4)} ${f(b[1] + ny * w * .4)}Q${f(m[0] + nx * w)} ${f(m[1] + ny * w)} ${f(t[0])} ${f(t[1])}Q${f(m[0] - nx * w)} ${f(m[1] - ny * w)} ${f(b[0] - nx * w * .4)} ${f(b[1] - ny * w * .4)}Z`; };
    /* Fluegel links (rechts gespiegelt): 3 Lagen Federn */
    const wing = s => { const X = p => [50 + (p[0] - 50) * s, p[1]], sh = [45, 64], out = [];
      const lay = (n, a0, a1, L0, L1, w, fill, base) => { for(let i = 0; i < n; i++){ const t = i / (n - 1), a = a0 + (a1 - a0) * t, L = L0 + (L1 - L0) * Math.sin(t * Math.PI * .85 + .3), bb = [sh[0] - base * t * 6, sh[1] - base * t * 3];
          let d = blade(bb, a, L, w, .12); if(s < 0){ d = d.replace(/(-?\d+\.\d+) (-?\d+\.\d+)/g, (m, x, y) => f(100 - +x) + ' ' + y); }
          out.push(`<path d="${d}" fill="${fill}" stroke="#1a0408" stroke-width=".7" stroke-linejoin="round"/>`); } };
      lay(9, Math.PI * .98, Math.PI * 1.42, 28, 38, 4.6, `url(#${u}f1)`, 1);
      lay(8, Math.PI * 1.0, Math.PI * 1.38, 19, 26, 4.2, `url(#${u}f2)`, .8);
      lay(7, Math.PI * 1.02, Math.PI * 1.34, 11, 15, 3.6, `url(#${u}f3)`, .6);
      const tips = Array.from({length:8}, (_, i) => { const t = i / 7, a = Math.PI * 1.02 + Math.PI * .36 * t, L = 26 + 10 * Math.sin(t * Math.PI * .85 + .3), bb = [sh[0] - t * 6, sh[1] - t * 3], p = X([bb[0] + Math.cos(a) * L, bb[1] + Math.sin(a) * L]);
        return `<g transform="translate(${f(p[0])} ${f(p[1])}) rotate(${f((s > 0 ? a : Math.PI - a) * 180 / Math.PI + 90)})"><path class="cbx-tip" style="animation-delay:-${f(i * .13)}s" d="M-1.4 0 Q-1.6 -3 0 -5.4 Q1.6 -3 1.4 0Z" fill="#ffd060"/></g>`; }).join('');
      return out.join(''); };
    const ringPts = Array.from({length:12}, (_, i) => { const a = i / 12 * Math.PI * 2, p = P(36, a); return `<path d="${cbStar(p[0], p[1], i % 2 ? 1.6 : 2.6, .6, 4, 0)}" fill="#ffe8a0" stroke="#2a0a10" stroke-width=".4"/>`; }).join('');
    const sunR = Array.from({length:24}, (_, i) => { const a = i / 24 * Math.PI * 2, p0 = P(31, a - .03), p1 = P(i % 2 ? 34 : 35.4, a), p2 = P(31, a + .03); return `M${f(p0[0])} ${f(p0[1])}L${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}Z`; }).join('');
    /* Schweif: fuenf breite Flammenfedern mit Augenfleck */
    const tail = [[0, 56, 5.6, 0], [-.28, 52, 5, .3], [.28, 52, 5, -.3], [-.58, 42, 4.4, .35], [.58, 42, 4.4, -.35]].reverse().map(([da, L, w, bd], i) => { const a = Math.PI / 2 + da, b = [50, 86], t = [b[0] + Math.cos(a + bd * .4) * L, b[1] + Math.sin(a + bd * .4) * L];
      return `<path d="${blade(b, a, L, w, bd)}" fill="url(#${u}tf)" stroke="#1a0408" stroke-width=".8" stroke-linejoin="round"/><path d="${blade(b, a, L * .9, w * .35, bd)}" fill="#fff0b0" opacity=".55"/>`
        + `<ellipse class="cbx-eye" style="animation-delay:-${f(i * .4)}s" cx="${f(b[0] + Math.cos(a + bd * .35) * L * .78)}" cy="${f(b[1] + Math.sin(a + bd * .35) * L * .78)}" rx="1.7" ry="2.3" fill="#2ac8d0" stroke="#1a0408" stroke-width=".5"/>`; }).join('');
    const embers = Array.from({length:12}, (_, i) => `<circle class="cbx-ember" style="animation-delay:-${f(h(i + 2) * 4)}s;animation-duration:${i % 2 ? 4 : 2.66667}s" cx="${f(20 + h(i) * 60)}" cy="${f(110 + h(i + 40) * 30)}" r="${f(.6 + (i % 3) * .3)}" fill="${['#ffd27a', '#ff8a2a', '#fff0c0'][i % 3]}"/>`).join('');
    const twk = [[17, 20, 0], [83, 22, .7], [14, 104, 1.3], [86, 108, .4], [22, 132, 1.6], [78, 134, 1.0]].map(([x, y, d]) => `<path class="cbx-twk" style="animation-delay:-${d}s" d="${cbStar(x, y, 1.8, .4, 4, 0)}" fill="#fff4d0"/>`).join('');
    return `<defs>${cbBase(u, '#5a1430', '#0e040c', true)}
    <radialGradient id="${u}hl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0c0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb050" stop-opacity=".55"/><stop offset="1" stop-color="#ff4a30" stop-opacity="0"/></radialGradient>
    <radialGradient id="${u}sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff9a3a" stop-opacity=".55"/><stop offset=".8" stop-color="#c02a3a" stop-opacity=".35"/><stop offset="1" stop-color="#6a0a2a" stop-opacity=".2"/></radialGradient>
    <linearGradient id="${u}f1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a2a"/><stop offset=".6" stop-color="#e0302a"/><stop offset="1" stop-color="#8a0a2a"/></linearGradient>
    <linearGradient id="${u}f2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd060"/><stop offset="1" stop-color="#ff7a2a"/></linearGradient>
    <linearGradient id="${u}f3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffcf5a"/></linearGradient>
    <linearGradient id="${u}bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe8"/><stop offset=".55" stop-color="#ffd060"/><stop offset="1" stop-color="#ff7a2a"/></linearGradient>
    <linearGradient id="${u}tf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe070"/><stop offset=".55" stop-color="#ff6a2a"/><stop offset="1" stop-color="#a80a2a"/></linearGradient>
    <linearGradient id="${u}tl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe8a0"/><stop offset="1" stop-color="#ff5a2a"/></linearGradient>
    <linearGradient id="${u}au" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff4c0"/><stop offset=".5" stop-color="#f0b040"/><stop offset="1" stop-color="#a8601a"/></linearGradient>
    ${cbFrame(u, '#8a3a1a', '#ffd080', '#1a0408')}
    <g clip-path="url(#${u}in)">
      ${twk}
      <circle class="cbx-halo" cx="50" cy="66" r="44" fill="url(#${u}hl)"/>
      <circle cx="50" cy="66" r="31" fill="url(#${u}sun)" stroke="#1a0408" stroke-width="1.2"/>
      <g class="cbx-ring2"><path d="${sunR}" fill="#ffc060" opacity=".85"/></g>
      <circle cx="50" cy="66" r="36" fill="none" stroke="#1a0408" stroke-width="2.4"/><circle cx="50" cy="66" r="36" fill="none" stroke="url(#${u}au)" stroke-width="1"/>
      <g class="cbx-ring">${ringPts}</g>
      ${embers}
    </g>
    <g class="cbx-tail">
      ${tail}
    </g>
    <g class="cbx-wl">${wing(1)}</g><g class="cbx-wr">${wing(-1)}</g>
    <circle class="cbx-core" cx="50" cy="68" r="12" fill="url(#${u}hl)"/>
    <path d="M50 50 C57 53 59.5 64 57.4 74 C55.8 81 52.6 86.5 50 90 C47.4 86.5 44.2 81 42.6 74 C40.5 64 43 53 50 50Z" fill="url(#${u}bd)" stroke="#1a0408" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M46.6 64 Q50 68.4 53.4 64 M46 70.5 Q50 75 54 70.5 M47 77 Q50 81 53 77 M48.4 83 Q50 85.4 51.6 83" fill="none" stroke="#e07a2a" stroke-width=".6" opacity=".8"/>
    <g transform="translate(50 45.5) scale(1.3)">
      ${[[8, 13, 3], [26, 16.5, 4], [44, 17, 4.5], [62, 14, 4], [80, 10, 3]].map(([r, L, w], i) => `<g transform="translate(2.2 -4.4) rotate(${r})"><path class="cbx-crest" style="animation-delay:-${f(i * .2)}s" d="M${f(-w / 2)} 0 C${f(-w * .7)} ${f(-L * .4)} ${f(w * .4)} ${f(-L * .6)} ${f(w * .2)} ${f(-L * .85)} C${f(w * .1)} ${f(-L * .95)} ${f(w * .55)} ${f(-L * 1.02)} ${f(w * .9)} ${f(-L * .98)} C${f(w * .55)} ${f(-L * .9)} ${f(w * 1.2)} ${f(-L * .55)} ${f(w / 2)} 0Z" fill="url(#${u}${i % 2 ? 'f2' : 'tf'})" stroke="#1a0408" stroke-width=".6" stroke-linejoin="round"/></g>`).join('')}
      <linearGradient id="${u}nk" gradientUnits="userSpaceOnUse" x1="0" y1="3.4" x2="0" y2="7.6"><stop offset="0" stop-color="#1a0408"/><stop offset="1" stop-color="#1a0408" stop-opacity="0"/></linearGradient>
      <linearGradient id="${u}nm" gradientUnits="userSpaceOnUse" x1="0" y1="5.6" x2="0" y2="10.4"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="${u}nmk" maskUnits="userSpaceOnUse" x="-8" y="-9" width="16" height="22"><rect x="-8" y="-9" width="16" height="22" fill="url(#${u}nm)"/></mask>
      <path d="M-3.2 10 C-1.8 7 -1.4 3.6 -2.4 1.8 C-2.9 1 -3.4 .6 -3.7 .3 L-4 -3.7 C-3.1 -5.4 -1 -6.5 1.3 -6.3 C3.6 -6.1 5 -4.6 5 -2.5 C5 -.4 3.4 1.2 2.6 3.2 C2.1 4.8 2.6 7.4 3.8 10 C2.4 11.4 -1.8 11.4 -3.2 10Z" fill="url(#${u}f3)" mask="url(#${u}nmk)"/>
      <path d="M-3.2 10 C-1.8 7 -1.4 3.6 -2.4 1.8 C-2.9 1 -3.4 .6 -3.7 .3 L-4 -3.7 C-3.1 -5.4 -1 -6.5 1.3 -6.3 C3.6 -6.1 5 -4.6 5 -2.5 C5 -.4 3.4 1.2 2.6 3.2 C2.1 4.8 2.6 7.4 3.8 10" fill="none" stroke="url(#${u}nk)" stroke-width=".85" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M-2.2 -1.2 C-.6 -1.4 1.4 -.6 3.6 1.6 C1.6 .8 -.2 .4 -2 .2Z" fill="#e8402a" opacity=".85"/>
      <path d="M-1 1.6 C.2 2 1.4 3 2.6 4.6 M-.6 4 C.4 4.4 1.2 5.2 1.9 6.4" fill="none" stroke="#e07a2a" stroke-width=".45" stroke-linecap="round" opacity=".8"/>
      <path d="M-3.8 -3.8 C-6.4 -4.2 -9.6 -3 -11.6 -.2 C-11.9 .4 -11.6 1.4 -10.9 1.6 C-10.8 .7 -10.2 .1 -9.4 0 C-7.6 -.2 -5.6 -.2 -3.6 .2Z" fill="url(#${u}au)" stroke="#1a0408" stroke-width=".7" stroke-linejoin="round"/>
      <path d="M-3.7 .3 C-5.6 .2 -7.6 .5 -8.8 1.1 C-7.2 1.7 -5.2 1.9 -3.5 1.5Z" fill="#b8641a" stroke="#1a0408" stroke-width=".55" stroke-linejoin="round"/>
      <path d="M-4.6 -3.2 C-6.6 -3.2 -8.8 -2.3 -10.3 -.6" fill="none" stroke="#fffbe8" stroke-width=".42" stroke-linecap="round" opacity=".9"/>
      <path d="M-6.2 -2 Q-5.6 -2.3 -5.1 -2.1" fill="none" stroke="#1a0408" stroke-width=".35" stroke-linecap="round"/>
      <path d="M-2.9 -2.9 Q-1.5 -4 .2 -3.3 Q-1.2 -2.1 -2.9 -2.9Z" fill="#fff4d8" stroke="#1a0408" stroke-width=".5" stroke-linejoin="round"/>
      <circle class="cbx-eye" cx="-1.3" cy="-3.05" r=".72" fill="#ff7a1a"/><circle cx="-1.25" cy="-3.05" r=".38" fill="#1a0408"/><circle cx="-1.5" cy="-3.28" r=".18" fill="#fff"/>
      <path d="M.2 -3.3 C1.6 -3.4 3 -4 4.3 -3.6 C3.1 -3 1.6 -2.6 .1 -2.8Z" fill="#1a0408"/>
      <path d="M-3.6 -3.5 Q-1.6 -5 1 -4" fill="none" stroke="#1a0408" stroke-width=".65" stroke-linecap="round"/>
      <path d="M-2.4 -5.4 C-.8 -6 1.4 -5.9 3 -5" fill="none" stroke="#fff" stroke-width=".45" stroke-linecap="round" opacity=".8"/>
    </g>
    <path d="M30 140 H42 M58 140 H70" stroke="url(#${u}au)" stroke-width="1" opacity=".8"/>
    <rect x="11" y="11" width="78" height="131" rx="3" fill="none" stroke="#ffd080" stroke-width=".6" opacity=".5"/>
    ${[[11, 11], [89, 11], [11, 142], [89, 142]].map(([x, y]) => `<path d="M${x} ${y - 5} L${x + 5} ${y} L${x} ${y + 5} L${x - 5} ${y}Z" fill="url(#${u}au)" stroke="#1a0408" stroke-width="1.1"/><path d="M${x} ${y - 2.4} Q${x + 1.4} ${y} ${x} ${y + 2} Q${x - 1.4} ${y} ${x} ${y - 2.4}Z" fill="#ff5a2a"/>`).join('')}
    ${cbGloss()}
    <rect class="cb-frshim cbx-shim" x="7" y="7" width="86" height="139" rx="4.5" fill="none" stroke="#fff0c8" stroke-width="1.2" stroke-dasharray="20 431" stroke-linecap="round"/>`; }};

/* Freischaltung: Infernal Brand = erster Nightmare-Sieg (nm_win), It That Ascends = Sieg auf x3,5 (et_win),
   Lightkeeper = Know Your Fears (nm_affixes), Dawnbreak = Dawn Unbroken (nm_nofall), Phoenix Reborn = Dreambreaker (nm_bosses). */
CARD_BACK_UNLOCK.inferno = {ach:'nm_win'};
CARD_BACK_UNLOCK.ommaprime = {ach:'et_win'};
CARD_BACK_UNLOCK.lantern = {ach:'nm_affixes'};
CARD_BACK_UNLOCK.dawn = {ach:'nm_nofall'};
CARD_BACK_UNLOCK.phoenix = {ach:'nm_bosses'};
