/* === Brawler-Neufassung (ENTWURF 02.12., nicht eingehängt): Knockout Champion, Drunk Kung Fu Master, Street Fighter at Night ===
   Stil wie Nightblade/Plaguedoctor: dunkle Kontur, Verläufe, dezente Glanzlinien. Gleiche Größe/Blickrichtung (frontal, viewBox -13 -8 150 176, Boden y 157).
   Farben (Nutzer 02.12.): Knockout Champion und Drunk Master Schwarz/Weiß/Rot, Street Fighter bleibt Nachtblau/Neon.
   Knockout Champion behält exakt die Gelenkpunkte der Tod-Puppe aus c30/kodeath.js (J), damit „benommen“ unverändert läuft;
   KD_RIG wird nur neu gezeichnet. Tod: nach dem Aufprall verschwindet der Körper in Goldstaub, nur die Handschuhe bleiben liegen (Klasse b4van). */
const B4 = (() => {
  const OL = '#0c0608', SO = '#3e1c0c', SK = '#dda27a', SKD = '#b97a52', SKH = '#f6d2ae';
  const f1 = v => (+v).toFixed(1);
  /* Gliedmaße als dicker Strich mit Kontur und schmaler Lichtkante */
  const limb = (d, w, col = SK, ol = SO, hl = '') => `<path d="${d}" stroke="${ol}" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${hl ? `<path d="${hl}" stroke="${SKH}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".55"/>` : ''}`;
  /* Schulter ohne Naht: Lage „unter“ (volle Kontur, liegt unter dem Oberkörper → nur die Außen-Silhouette bleibt sichtbar)
     und Lage „über“ (Füllung über dem Oberkörper; Kontur blendet erst ab ~45 % der Strecke Schulter→Ellbogen ein, damit der Arm vor der Brust abgesetzt bleibt) */
  let gid = 0;
  const limb2 = (d, w, col, ol, p0, p1, hl = '') => { const id = 'b4sg' + (gid++);
    const g = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}"><stop offset="0" stop-color="${ol}" stop-opacity="0"/><stop offset=".42" stop-color="${ol}" stop-opacity="0"/><stop offset=".75" stop-color="${ol}" stop-opacity="1"/></linearGradient>`;
    return {under:`<path d="${d}" stroke="${ol}" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`,
      over:`${g}<path d="${d}" stroke="url(#${id})" stroke-width="${w + 2.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${hl ? `<path d="${hl}" stroke="${SKH}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".55"/>` : ''}`}; };
  /* 2-Glied-IK: Drehungen (Schulter, Ellbogen) in Grad, damit die Hand T erreicht */
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const nrm = a => { while(a > 180) a -= 360; while(a < -180) a += 360; return a; };
  function ik(sh, el, gl, T){
    const L1 = Math.hypot(el[0] - sh[0], el[1] - sh[1]), L2 = Math.hypot(gl[0] - el[0], gl[1] - el[1]);
    let d = Math.hypot(T[0] - sh[0], T[1] - sh[1]); d = Math.max(Math.abs(L1 - L2) + .01, Math.min(L1 + L2 - .01, d));
    const a = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), b = ang(sh, T), e0 = ang(sh, el);
    const cand = [b + a, b - a].sort((x, y) => Math.abs(nrm((x - e0) * 180 / Math.PI)) - Math.abs(nrm((y - e0) * 180 / Math.PI)))[0];
    const E = [sh[0] + Math.cos(cand) * L1, sh[1] + Math.sin(cand) * L1];
    const r1 = nrm((cand - e0) * 180 / Math.PI), r2 = nrm((ang(E, T) - ang(el, gl)) * 180 / Math.PI - r1);
    return [r1, r2]; }
  return {OL, SO, SK, SKD, SKH, f1, limb, limb2, ik};
})();

/* ======================= Knockout Champion (Schwarz/Weiß/Rot) ======================= */
(() => {
const {OL, SO, SK, SKD, SKH, f1, limb, limb2} = B4, {sv, lg, shadow} = A3;
const J = {hip:[62, 116], waist:[62, 100], neck:[62, 56], head:[62, 40], shR:[82, 66], elR:[92, 84], glR:[100, 58], shL:[42, 66], elL:[34, 84], glL:[41, 58],
  hipL:[50, 116], knL:[48, 133], ftL:[46, 150], hipR:[74, 116], knR:[76, 133], ftR:[78, 150]};
const defs = lg('koSk', '#e8b48c', '#c08258') + lg('koSh', '#34343c', '#0e0e12') + lg('koWh', '#ffffff', '#c9cdd6') + lg('koBoot', '#2c2c32', '#0a0a0c') +
  `<radialGradient id="koGl" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ff6a5a"/><stop offset=".5" stop-color="#d0222a"/><stop offset="1" stop-color="#6e0a10"/></radialGradient>
   <radialGradient id="koHd" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#f0c09a"/><stop offset=".65" stop-color="#d89c72"/><stop offset="1" stop-color="#b07048"/></radialGradient>`;
/* Handschuh am Punkt g, Unterarm kommt aus Richtung e (Ellbogen) */
const glove = (g, e, cls = '') => { const a = Math.atan2(g[1] - e[1], g[0] - e[0]) * 180 / Math.PI + 90, [x, y] = g, m = g[0] < 62 ? -1 : 1;
  return `<g class="${cls}" transform="translate(${x} ${y}) rotate(${f1(a)}) scale(${m} 1)">
    <path d="M-6.6 9.6 H6.6 L7.2 16 H-7.2Z" fill="url(#koWh)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-6.8 12.6 H6.8" stroke="#9aa0ac" stroke-width=".8"/>
    <path d="M-11.6 1 Q-12.6 -11.6 0 -12.4 Q12.6 -11.6 11.8 1 Q11 10.6 0 11 Q-11 10.6 -11.6 1Z" fill="url(#koGl)" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-11.4 2 Q-15 -1 -13.4 -5.6 Q-11.2 -8 -9 -5" fill="url(#koGl)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M-7 -2.6 Q0 -.4 7.4 -2.8" stroke="#7a0a10" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <path d="M3.4 1.6 Q5.6 4.6 4.6 8" stroke="#f4f4f8" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".85"/>
    <path d="M-6.4 -8.6 Q-2 -10.6 3 -9.6" stroke="#ffd4cc" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".5"/></g>`; };
const leg = (h, k, f) => limb(`M${J[h]} L${J[k]} L${J[f]}`.replace(/,/g, ' '), 12.4, SK, SO, `M${J[k][0] - 4} ${J[k][1] + 2} L${J[f][0] - 4.4} ${J[f][1] - 10}`);
const boot = ([x, y], s) => `<path d="M${x - 8.4} ${y - 13} H${x + 8.4} L${x + 8.8} ${y + 2} Q${x + 8.8 + s * 4} ${y + 3} ${x + 9 + s * 4} ${y + 7} H${x - 9 + s * 1} Q${x - 9.6} ${y + 2} ${x - 8.4} ${y - 1}Z" fill="url(#koBoot)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M${x - 9.4} ${y + 4.2} H${x + 9.4 + s * 3.6}" stroke="url(#koWh)" stroke-width="2.4"/><path d="M${x - 8.6} ${y - 12.6} H${x + 8.6}" stroke="#e8e8ee" stroke-width="2.2"/>
  <path d="M${x - 3} ${y - 9.4} L${x + 3} ${y - 7.4} M${x + 3} ${y - 9.4} L${x - 3} ${y - 7.4} M${x - 3} ${y - 5} L${x + 3} ${y - 3} M${x + 3} ${y - 5} L${x - 3} ${y - 3}" stroke="#e8e8ee" stroke-width="1"/>
  <path d="M${x - 6.4} ${y - 10} V${y}" stroke="#5a5a66" stroke-width=".9" opacity=".7"/>`;
const shorts = `<path d="M40 96 H84 L88.6 125 Q77 129.6 66 125 L62 118 L58 125 Q47 129.6 35.4 125Z" fill="url(#koSh)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M39.4 95.4 H84.6 L85 104.4 H39Z" fill="url(#koWh)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M39.2 100 H84.8" stroke="#c8141c" stroke-width="2.2"/>
  <path d="M42.6 106 L38.4 124.6 M81.4 106 L85.6 124.6" stroke="#c8141c" stroke-width="2.6"/><path d="M36 124.4 Q47 128.6 57.6 124.6 M66.4 124.6 Q77 128.6 88 124.4" stroke="#e8e8ee" stroke-width="1.6" fill="none"/>
  <path d="M46 108 Q45 116 44 122" stroke="#5a5a66" stroke-width="1" fill="none" opacity=".6"/>`;
const torso = `<path d="M42 62 Q62 55.6 82 62 Q88.6 72 85 82 L83.6 98 H40.4 L39 82 Q35.4 72 42 62Z" fill="url(#koSk)" stroke="${SO}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M46 70 Q53 77 61.4 72 M78 70 Q71 77 62.6 72" stroke="${SKD}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <path d="M56.6 80 H67.4 M56 86.6 H68 M56.6 93 H67.4 M62 76 V96" stroke="${SKD}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M47 66 Q52 64.6 57 66" stroke="${SKH}" stroke-width="1.1" fill="none" opacity=".55" stroke-linecap="round"/>`;
const neck = `<path d="M55.4 50 H68.6 V63 Q62 65 55.4 63Z" fill="${SK}"/><path d="M55.4 50 V61 M68.6 50 V61" stroke="${SO}" stroke-width="1.8"/><path d="M50 62 Q55 58 58 54 M74 62 Q69 58 66 54" stroke="${SKD}" stroke-width="1.4" fill="none"/>`;
const eyesN = `<g class="ko-eyes"><path d="M52.6 38 L60 40.4 M71.4 38 L64 40.4" stroke="${OL}" stroke-width="2.8" stroke-linecap="round"/><circle cx="57" cy="44" r="2.1" fill="${OL}"/><circle cx="67" cy="44" r="2.1" fill="${OL}"/><circle cx="57.6" cy="43.3" r=".6" fill="#fff"/><circle cx="67.6" cy="43.3" r=".6" fill="#fff"/></g>`;
const headCore = `<ellipse cx="46.4" cy="43" rx="3" ry="4.4" fill="${SK}" stroke="${SO}" stroke-width="1.6"/><ellipse cx="77.6" cy="43" rx="3" ry="4.4" fill="${SK}" stroke="${SO}" stroke-width="1.6"/>
  <ellipse cx="62" cy="40" rx="16" ry="18" fill="url(#koHd)" stroke="${SO}" stroke-width="2.2"/>
  <path d="M52 28 Q57 24 63 24.4" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".3"/>
  <g transform="rotate(28 72 27) translate(72 27) scale(.8) translate(-72 -27)"><rect x="66" y="25" width="12" height="4.2" rx="1.2" fill="url(#koWh)" stroke="${OL}" stroke-width="1"/><rect x="70" y="21" width="4.2" height="12" rx="1.2" fill="url(#koWh)" stroke="${OL}" stroke-width="1"/></g>
  <path d="M61.4 45 Q60.6 48 62.6 48.4" stroke="${SKD}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
const mouthN = `<path class="ko-mouth" d="M56.4 51.6 Q62 53.6 67.6 50.6" stroke="${SO}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
const armUp = (s, e, k = 'over') => limb2(`M${s[0]} ${s[1]} L${e[0]} ${e[1]}`, 12.4, SK, SO, s, e)[k];
const armFore = (e, g) => { const k = .62; return limb(`M${e[0]} ${e[1]} L${f1(e[0] + (g[0] - e[0]) * k)} ${f1(e[1] + (g[1] - e[1]) * k)}`, 11, SK, SO); };
const armU = (sd) => `<g class="ko-arm${sd}"><g class="ko-armIn${sd}">${armUp(J['sh' + sd], J['el' + sd], 'under')}</g></g>`;
const arm = (sd) => `<g class="ko-arm${sd}"><g class="ko-armIn${sd}">${armUp(J['sh' + sd], J['el' + sd])}<g class="ko-fore${sd}">${armFore(J['el' + sd], J['gl' + sd])}${glove(J['gl' + sd], J['el' + sd], 'ko-gl' + sd)}</g></g></g>`;
const body = `${shadow(42)}<g class="ko-b"><g class="ko-legs">${leg('hipL', 'knL', 'ftL')}${leg('hipR', 'knR', 'ftR')}${boot(J.ftL, -1)}${boot(J.ftR, 1)}</g>${shorts}
  <g class="ko-up">${armU('R')}${armU('L')}${torso}<g class="ko-head">${neck}${headCore}${eyesN}${mouthN}</g>${arm('R')}${arm('L')}</g></g>`;
SPEC_ART.knockout = sv(body, defs); try { SPEC_ART_BASE.knockout = SPEC_ART.knockout; ART_ANIM.knockout = ''; SVG.brawler = SPEC_ART.knockout; } catch(e){}

/* Tod-Puppe (kodeath.js) mit neuer Grafik – gleiche Klassen/Gelenke, damit die vorhandenen Keyframes passen */
const O = k => `style="transform-origin:${J[k][0]}px ${J[k][1]}px"`;
const FADE = 'b4-kof';
const rLeg = (h, kn, ft, s) => `<g class="kd-${h} ${FADE}" ${O(h)}>${limb(`M${J[h][0]} ${J[h][1]} L${J[kn][0]} ${J[kn][1]}`, 12.4)}<g class="kd-${kn}" ${O(kn)}>${limb(`M${J[kn][0]} ${J[kn][1]} L${J[ft][0]} ${J[ft][1]}`, 12.4)}${boot(J[ft], s)}</g></g>`;
const rArmU = (sh, el, oA) => `<g class="kd-o${oA}"><g class="kd-${sh}" ${O(sh)}><g class="kd-o${sh}" ${O(sh)}><g class="${FADE}">${armUp(J[sh], J[el], 'under')}</g></g></g></g>`;
const rArm = (sh, el, gl, oA) => `<g class="kd-o${oA}"><g class="kd-${sh}" ${O(sh)}><g class="kd-o${sh}" ${O(sh)}><g class="${FADE}">${armUp(J[sh], J[el])}</g><g class="kd-${el}" ${O(el)}><g class="kd-o${el}" ${O(el)}><g class="${FADE}">${armFore(J[el], J[gl])}</g><g class="b4-kogd">${glove(J[gl], J[el], 'b4-koglove')}</g></g></g></g></g></g>`;
const sw = (x, y) => `<path d="M${x} ${y} m-.2 0 a.8 .8 0 1 1 .9 .9 a1.8 1.8 0 1 1 -2.2 -2 a2.8 2.8 0 1 1 1.6 4.8" stroke="${OL}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
const eyesS = `<g class="kd-eS"><path d="M53 37 l6 2 M71 37 l-6 2" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>${sw(57, 44)}${sw(67, 44)}</g>`;
const eyesX = `<g class="kd-eX"><path d="M54.5 41.5 l5 5 M59.5 41.5 l-5 5 M64.5 41.5 l5 5 M69.5 41.5 l-5 5" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/></g>`;
/* Goldstaub: steigt nach dem Aufprall aus der liegenden Figur */
const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
const dust = [...Array(22)].map((_, i) => { const x = 30 + rnd(i, 1) * 100, y = 128 + rnd(i, 2) * 24, b = 2.55 + rnd(i, 3) * .55, r = .9 + rnd(i, 4) * 1.3, c = i % 3 ? '#ffd86a' : '#fff4c8';
  return `<circle class="b4-kodust" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}" opacity="0" style="filter:drop-shadow(0 0 1.5px #ffb43a)"><animate attributeName="opacity" values="0;.95;0" dur="1.2s" begin="${f1(b)}s" fill="freeze"/><animateTransform attributeName="transform" type="translate" values="0 0;${f1((rnd(i, 5) - .5) * 14)} ${f1(-18 - rnd(i, 6) * 22)}" dur="1.2s" begin="${f1(b)}s" fill="freeze"/></circle>`; }).join('');
const RIG = `<svg viewBox="-13 -8 150 176" width="150" height="176" overflow="visible"><defs>${defs}</defs><g class="kd-obr" style="transform-origin:62px 153.92px"><g class="kd-obody"><g class="kd-root" ${O('hip')}>
  ${rLeg('hipL', 'knL', 'ftL', -1)}${rLeg('hipR', 'knR', 'ftR', 1)}<g class="${FADE}">${shorts}</g>
  <g class="kd-waist" ${O('waist')}>${rArmU('shR', 'elR', 'A')}${rArmU('shL', 'elL', 'B')}<g class="${FADE}">${torso}</g>
    <g class="kd-neck" ${O('neck')}><g class="${FADE}">${neck}${headCore}</g>
      <g class="${FADE}"><g class="kd-eN">${eyesN}</g>${eyesS}${eyesX}<path class="kd-mN" d="M56.4 51.6 Q62 53.6 67.6 50.6" stroke="${SO}" stroke-width="2" fill="none" stroke-linecap="round"/><path class="kd-mS" d="M56 52.4 q2 -2 4 0 t4 0 t4 0" stroke="${SO}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g></g>
    ${rArm('shR', 'elR', 'glR', 'A')}${rArm('shL', 'elL', 'glL', 'B')}
  </g></g></g></g><g class="b4-kodustW">${dust}</g></svg>`;
try { window.KD_RIG = RIG; } catch(e){}
/* Tod (vom Nutzer gewählt 02.12.): „benommen“ wie bisher, danach verschwindet der Körper in Goldstaub, nur die Handschuhe bleiben liegen */
{ const _sd = syncDeath;
  syncDeath = function(u, el){ const prev = el.dataset.death || ''; _sd(u, el);
    if(prev !== 'kodaze' && el.dataset.death === 'kodaze'){ const r = el.querySelector('.deathprop.kd-rig'); if(!r) return; r.classList.add('b4van');
      /* wenn der Körper weg ist: ein Handschuh, der noch auf dem Körper liegt, fällt auf den Boden nach (Fallrichtung im Bild senkrecht, in lokale Koordinaten umgerechnet) */
      setTimeout(() => { if(!r.isConnected) return; const G = [...r.querySelectorAll('.b4-kogd')]; if(G.length < 2) return;
        const bot = G.map(g => g.getBoundingClientRect().bottom), low = Math.max(...bot);
        G.forEach((g, i) => { const dy = low - bot[i]; if(dy < 2) return; const m = g.parentNode.getScreenCTM(); if(!m) return;
          const det = m.a * m.d - m.b * m.c, lx = (-m.c * dy) / det, ly = (m.a * dy) / det;
          g.animate([{transform:'translate(0,0)'}, {transform:`translate(${lx}px,${ly}px)`, offset:.7, easing:'ease-out'}, {transform:`translate(${lx * .96}px,${ly * .96}px)`, offset:.85}, {transform:`translate(${lx}px,${ly}px)`}], {duration:420, easing:'cubic-bezier(.5,0,.9,.6)', fill:'forwards'}); }); }, 3050); } }; }
})();

/* alle Elemente mit dieser Klasse (Arm-Lagen „unter“/„über“) gleich animieren */
const b4All = (h, sel, ...a) => { const sv = a3Svg(h); if(sv) sv.querySelectorAll(sel).forEach(e => a3An(e, ...a)); };
/* Ruhe-Moment KO: schlägt die Handschuhe zweimal vor der Brust zusammen (kurzer Federweg), zurück in die Deckung */
IDLE.knockout = function(h){
  const aR = a3Q(h, '.ko-armInR'), fR = a3Q(h, '.ko-foreR'), aL = a3Q(h, '.ko-armInL'), fL = a3Q(h, '.ko-foreL'), hd = a3Q(h, '.ko-head'); if(!aR || !aL) return null;
  const [r1, r2] = B4.ik([82, 66], [92, 84], [100, 58], [71, 80]), [l1, l2] = B4.ik([42, 66], [34, 84], [41, 58], [53, 80]);
  const [r1o, r2o] = B4.ik([82, 66], [92, 84], [100, 58], [75, 78]), [l1o, l2o] = B4.ik([42, 66], [34, 84], [41, 58], [49, 78]);
  const D = 1500, K = (a, b, ao, bo) => [[0, 0], [ao, bo, .2], [a, b, .3], [ao, bo, .4], [a, b, .5], [a, b, .58], [0, 0, .82], [0, 0, 1]];
  const kf = (seq, i) => seq.map(([a, b, o]) => Object.assign({transform:`rotate(${(i ? b : a) || 0}deg)`}, o == null ? {} : {offset:o}));
  const R = K(r1, r2, r1o, r2o), L = K(l1, l2, l1o, l2o);
  b4All(h, '.ko-armInR', 82, 66, kf(R, 0), D); a3An(fR, 92, 84, kf(R, 1), D); b4All(h, '.ko-armInL', 42, 66, kf(L, 0), D); a3An(fL, 34, 84, kf(L, 1), D);
  a3An(hd, 62, 60, [{transform:'none'}, {transform:'translateY(1px)', offset:.3}, {transform:'translateY(-.5px)', offset:.36}, {transform:'translateY(1px)', offset:.5}, {transform:'none', offset:.7}, {transform:'none'}], D);
  /* zwei kleine Aufprall-Striche zwischen den Handschuhen */
  [.3, .5].forEach(o => a3Later(h, D * o, () => { const g = a3Add(h, `<g opacity=".85"><path d="M62 68 V63 M57 70 L54 67 M67 70 L70 67" stroke="#fff3d0" stroke-width="1.6" stroke-linecap="round"/></g>`); if(g){ g.animate([{opacity:0}, {opacity:.85, offset:.2}, {opacity:0}], {duration:260}); a3Kill(g, 280); } }));
  return 'gloves'; };

/* ======================= Drunk Kung Fu Master (Schwarz/Weiß/Rot) ======================= */
window.B4_DM_BUILD = (form) => {
const {OL, SO, SK, SKD, SKH, f1, limb, limb2} = B4, {sv, lg, shadow} = A3;
const SKF = '#f0c2a0', SKFD = '#c98e6a';
const defs = lg('dmPant', '#3a3a42', '#0e0e12') + lg('dmWh', '#ffffff', '#cfd2da') + lg('dmRed', '#e8323a', '#8a0c14') + lg('dmHair', '#3a3440', '#0c0a10') + lg('dmSk', '#f4caa6', '#d29a74') +
  `<radialGradient id="dmGo" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#ff6a5a"/><stop offset=".5" stop-color="#c81a24"/><stop offset="1" stop-color="#5a060c"/></radialGradient>`;
/* Kalebasse (roter Lack, schwarze Schnur, weiße Quaste), Mitte = Griffpunkt */
/* Körperform-Fassungen (Nutzer wählt): 'old' = weich, weite Hose; 'mix' = Zwischenstufe; 'v' = V-Form, enge Hose */
const DM_FORMS = ['old', 'mix', 'v'], DM_DEF = 'v';
const F = DM_FORMS.includes(form) ? form : DM_DEF;
const SHR = {old:[77, 68], mix:[78.3, 67.7], v:[79.6, 67.4]}[F], ELR = [94, 74], HR = [102, 57];
const AL = {old:['M47 69 Q36 76 31 90', [47, 69], [36, 79], 'M44 70 Q37 75 33.6 83'], mix:['M45.8 68.5 Q35.5 75.5 31 90', [45.8, 68.5], [35.5, 79], 'M43 69.7 Q36.7 74.8 33.5 83'], v:['M44.6 68 Q35 75 31 90', [44.6, 68], [35, 79], 'M42 69.4 Q36.4 74.6 33.4 83']}[F];
const RHL = {old:'M79 66.6 L92 71', mix:'M80.3 66.3 L92 71', v:'M81.6 66 L92 71'}[F];
const {pants, feet, sash, torso} = {
  pants:{old:`<path d="M42 100 Q29 128 33.6 150 L58 150 L62 121 L66 150 L90.4 150 Q95 128 82 100Z" fill="url(#dmPant)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M44.6 116 Q50.6 127 46.6 146 M79.4 116 Q73.4 127 77.4 146" stroke="#55555f" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M62 121 V148" stroke="${OL}" stroke-width="1.2"/>
  <path d="M33.4 145.6 H58.4 L58 151 H33.8Z M65.6 145.6 H90.6 L90.2 151 H66Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M37 105 Q33.6 118 33 130" stroke="#6a6a76" stroke-width="1" fill="none" opacity=".5"/>`,
    mix:`<path d="M45.3 100 Q36 112 35.6 128 Q35 140 37.5 150 L58.2 150 Q59 136 62 121.5 Q65 136 65.8 150 L86.5 150 Q89 140 88.4 128 Q88 112 78.7 100Z" fill="url(#dmPant)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M46 115 Q51 126.5 48 145.5 M78 115 Q73 126.5 76 145.5" stroke="#55555f" stroke-width="1.35" fill="none" stroke-linecap="round"/><path d="M62 121.5 Q61.4 136 61.8 148" stroke="${OL}" stroke-width="1.15" fill="none"/>
  <path d="M37.2 145.6 H58.5 L58.2 151 H37.5Z M65.5 145.6 H86.8 L86.5 151 H65.8Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M40.5 105.5 Q37.5 118 37.3 130" stroke="#6a6a76" stroke-width="1" fill="none" opacity=".5"/>`,
    v:`<path d="M48.6 100 Q41 113 40.4 128 Q39.4 140 41.4 150 L58.4 150 Q59 136 62 122 Q65 136 65.6 150 L82.6 150 Q84.6 140 83.6 128 Q83 113 75.4 100Z" fill="url(#dmPant)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
  <path d="M47.6 114 Q51.6 126 49.4 145 M76.4 114 Q72.4 126 74.6 145" stroke="#55555f" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M62 122 Q61 136 61.6 148" stroke="${OL}" stroke-width="1.1" fill="none"/>
  <path d="M41 145.6 H58.6 L58.4 151 H41.2Z M65.4 145.6 H83 L82.8 151 H65.6Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M44 106 Q41.4 118 41.6 130" stroke="#6a6a76" stroke-width="1" fill="none" opacity=".5"/>`}[F],
  feet:{old:`<path d="M35 151 Q34 157 39 157.6 H56 Q57.6 155 56.4 151Z M67.6 151 Q66.4 155 68 157.6 H85 Q90 157 89 151Z" fill="${SKF}" stroke="${SO}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M44 154.6 V157 M48 154.6 V157 M76 154.6 V157 M80 154.6 V157" stroke="${SKFD}" stroke-width=".8"/>`,
    mix:`<path d="M38.7 151 Q37 157 41.5 157.6 H56.5 Q58 155 56.9 151Z M67.1 151 Q66 155 67.5 157.6 H82.5 Q87 157 85.3 151Z" fill="${SKF}" stroke="${SO}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M46 154.6 V157 M49.8 154.6 V157 M74.2 154.6 V157 M78 154.6 V157" stroke="${SKFD}" stroke-width=".8"/>`,
    v:`<path d="M42.4 151 Q40 157 44 157.6 H57 Q58.4 155 57.4 151Z M66.6 151 Q65.6 155 67 157.6 H80 Q84 157 81.6 151Z" fill="${SKF}" stroke="${SO}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M48 154.6 V157 M51.6 154.6 V157 M72.4 154.6 V157 M76 154.6 V157" stroke="${SKFD}" stroke-width=".8"/>`}[F],
  sash:{old:`<path d="M42 97.4 H82 L82.6 106 H41.4Z" fill="url(#dmRed)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M42.4 99.6 H81.6" stroke="#ff8a80" stroke-width=".8" opacity=".45"/>
  <g class="dm-sashEnd" style="transform-origin:80px 103px"><path d="M76 103 Q81 112 79 124 L83.6 123 Q86 112 80.6 103Z M79.6 103 Q87 109 88.4 120 L92 117.6 Q89 108 82.6 102Z" fill="url(#dmRed)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/></g>
  <ellipse cx="79.6" cy="102" rx="3.6" ry="3" fill="#b0141c" stroke="${OL}" stroke-width="1.4"/>`,
    mix:`<path d="M45.4 97 H78.6 L79.6 105.7 H44.4Z" fill="url(#dmRed)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M45.8 99.2 H78.2" stroke="#ff8a80" stroke-width=".8" opacity=".45"/>
  <g class="dm-sashEnd" style="transform-origin:76.8px 102.7px"><path d="M73.2 102.7 Q78.2 111.7 76.2 123.7 L80.8 122.7 Q83.2 111.7 77.8 102.7Z M76.8 102.7 Q84.2 108.7 85.6 119.7 L89.2 117.3 Q86.2 107.7 79.8 101.7Z" fill="url(#dmRed)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/></g>
  <ellipse cx="76.8" cy="101.7" rx="3.6" ry="3" fill="#b0141c" stroke="${OL}" stroke-width="1.4"/>`,
    v:`<path d="M48.4 96.6 H75.6 L76.6 105.4 H47.4Z" fill="url(#dmRed)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M48.8 98.8 H75.2" stroke="#ff8a80" stroke-width=".8" opacity=".45"/>
  <g class="dm-sashEnd" style="transform-origin:74px 102.4px"><path d="M70.4 102.4 Q75.4 111.4 73.4 123.4 L78 122.4 Q80.4 111.4 75 102.4Z M74 102.4 Q81.4 108.4 82.8 119.4 L86.4 117 Q83.4 107.4 77 101.4Z" fill="url(#dmRed)" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/></g>
  <ellipse cx="74" cy="101.4" rx="3.6" ry="3" fill="#b0141c" stroke="${OL}" stroke-width="1.4"/>`}[F],
  torso:{old:`<path d="M46 66 Q62 60.6 78 66 L80.6 99 H43.4Z" fill="url(#dmSk)" stroke="${SO}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M45.6 70 Q62 66 78.4 70 L79 85 Q62 81.4 45 85Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M45.8 74.6 Q62 71 78.6 74.6 M45.4 79.6 Q62 76 78.8 79.6 M56 71 L60 84 M68 70.6 L64 83" stroke="#a8acb8" stroke-width="1" fill="none"/>
  <path d="M58.6 90.6 Q62 93 65.4 90.6" stroke="${SKD}" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M50 67.4 Q55 66 59 66.6" stroke="#fff" stroke-width="1" fill="none" opacity=".45" stroke-linecap="round"/>`,
    mix:`<path d="M44.3 65.7 Q62 60 79.7 65.7 Q82 71 80.2 82 Q79 90 78.2 98.5 H45.8 Q45 90 43.8 82 Q42 71 44.3 65.7Z" fill="url(#dmSk)" stroke="${SO}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M44 70 Q62 65.8 80 70 Q80.2 78 79.2 85 Q62 81.4 44.8 85 Q43.8 78 44 70Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M44.3 74.6 Q62 70.8 79.9 74.6 M44.5 79.7 Q62 75.9 79.6 79.7 M55.8 70.9 L59.8 84 M68.2 70.5 L64.2 83" stroke="#a8acb8" stroke-width="1" fill="none"/>
  <path d="M49.8 88.4 Q51.6 92 51 96 M74.2 88.4 Q72.4 92 73 96" stroke="${SKD}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".5"/>
  <path d="M59 91.4 Q62 93.6 65 91.4" stroke="${SKD}" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M49 66.8 Q54 65.4 58.6 66" stroke="#fff" stroke-width="1" fill="none" opacity=".42" stroke-linecap="round"/>`,
    v:`<path d="M42.6 65.4 Q62 59.4 81.4 65.4 Q84 71 80.4 82 Q77.2 90 75.8 98 H48.2 Q46.8 90 43.6 82 Q40 71 42.6 65.4Z" fill="url(#dmSk)" stroke="${SO}" stroke-width="2" stroke-linejoin="round"/>
  <path d="M42.4 70 Q62 65.6 81.6 70 Q81.4 78 79.4 85 Q62 81.4 44.6 85 Q42.6 78 42.4 70Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M42.8 74.6 Q62 70.6 81.2 74.6 M43.6 79.8 Q62 75.8 80.4 79.8 M55.6 70.8 L59.6 84 M68.4 70.4 L64.4 83" stroke="#a8acb8" stroke-width="1" fill="none"/>
  <path d="M51.4 88 Q53.6 92 52.6 96 M72.6 88 Q70.4 92 71.4 96" stroke="${SKD}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M59.4 92 Q62 94.2 64.6 92" stroke="${SKD}" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M48 66.4 Q53 64.8 58 65.4" stroke="#fff" stroke-width="1" fill="none" opacity=".4" stroke-linecap="round"/>`}[F]
};
const gourd = `<g class="dm-gourd"><path d="M0 -15.4 Q4.2 -15.4 4 -11 Q8.8 -9 8.4 -3.4 Q8 1 4.6 2.4 Q10 5 10 11 Q9.6 18.6 0 19 Q-9.6 18.6 -10 11 Q-10 5 -4.6 2.4 Q-8 1 -8.4 -3.4 Q-8.8 -9 -4 -11 Q-4.2 -15.4 0 -15.4Z" fill="url(#dmGo)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M-3 -18.6 H3 V-15 H-3Z" fill="#6a4a32" stroke="${OL}" stroke-width="1.2"/><path d="M-5 2.2 Q0 4.2 5 2.2" stroke="${OL}" stroke-width="2.6" fill="none"/><path d="M-5 2.2 Q0 4.2 5 2.2" stroke="#2a2a30" stroke-width="1.2" fill="none"/>
  <path d="M4.6 3 Q9 7 7.4 12.6" stroke="#f4f4f8" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M7.4 12.6 l-1.4 4.2 M7.4 12.6 l.4 4.4 M7.4 12.6 l2 3.8" stroke="#f4f4f8" stroke-width=".9" stroke-linecap="round"/>
  <path d="M-5.4 -6.4 Q-5 -9.4 -2.4 -10.4 M-6.6 8.4 Q-6 5.4 -3 4.8" stroke="#ffb4ac" stroke-width="1" fill="none" stroke-linecap="round" opacity=".45"/></g>`;




const dmL = limb2(AL[0], 8.6, SKF, SO, AL[1], AL[2], AL[3]);
const armLU = `<g class="dm-armL">${dmL.under}</g>`;
const armL = `<g class="dm-armL">${dmL.over}<path d="M27.8 86 L35.4 88.6 L34.4 92.4 L26.8 89.8Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.2"/>
  <circle cx="30" cy="93.6" r="5" fill="${SKF}" stroke="${SO}" stroke-width="1.6"/><path d="M27 92.6 Q30 94.6 33 92.4" stroke="${SKFD}" stroke-width=".9" fill="none"/></g>`;
const dmR = limb2(`M${SHR} L${ELR}`.replace(/,/g, ' '), 8.6, SKF, SO, SHR, ELR, RHL), armRUp = dmR.over;
const armRU = `<g class="dm-armR"><g class="dm-armRi">${dmR.under}</g></g>`;
const armRFore = `${limb(`M${ELR} L${HR}`.replace(/,/g, ' '), 8, SKF, SO)}<path d="M95.4 66.4 L101.2 69.6 L99.4 73 L93.6 69.8Z" fill="url(#dmWh)" stroke="${OL}" stroke-width="1.2"/>`;
const hand = `<circle cx="${HR[0]}" cy="${HR[1]}" r="4.8" fill="${SKF}" stroke="${SO}" stroke-width="1.6"/>`;
const armR = `<g class="dm-armR"><g class="dm-armRi">${armRUp}<g class="dm-foreR">${armRFore}</g></g></g>`;
/* Kalebasse getrennt vom Arm (gleiche Drehpunkte), damit sie beim Tod frei fallen kann */
const gourdW = `<g class="dm-gW"><g class="dm-gS"><g class="dm-gE"><g class="dm-gT"><g transform="translate(${HR[0] + 1} ${HR[1] - 3}) rotate(-24)">${gourd}</g></g></g></g></g>`;
const handW = `<g class="dm-hW"><g class="dm-hS"><g class="dm-hE">${hand}<path d="M98.6 56 Q102 58.6 105.4 56" stroke="${SKFD}" stroke-width=".9" fill="none"/></g></g></g>`;
const hairBack = `<path d="M47 46 Q44 30 54 25 Q62 21.4 70 25 Q80 30 77 46 Q75 52 72 54 L52 54 Q49 52 47 46Z" fill="url(#dmHair)" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
const face = `<ellipse cx="62" cy="44.6" rx="13.6" ry="15.4" fill="url(#dmSk)" stroke="${SO}" stroke-width="2"/>
  <g class="dm-eyes"><path d="M53.6 45 Q57 42 60.4 45 M63.6 45 Q67 42 70.4 45" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/></g>
  <ellipse cx="54" cy="50.4" rx="3.4" ry="1.9" fill="#ff7a7a" opacity=".55"/><ellipse cx="70" cy="50.4" rx="3.4" ry="1.9" fill="#ff7a7a" opacity=".55"/>
  <path class="dm-mouth" d="M58.4 53.6 Q62 56.8 65.6 53.6" stroke="#9a2a30" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
const hairFront = `<path d="M48.4 44 Q47.4 31 57 28.6 Q62 27.6 67 28.6 Q76.6 31 75.6 44 Q73 36.4 66 35 Q63.4 38.6 58 38.4 Q61 35.6 60.6 34 Q52.6 36.4 48.4 44Z" fill="url(#dmHair)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M55 31.4 Q60 29.6 65 30.4" stroke="#8a8494" stroke-width="1" fill="none" opacity=".5" stroke-linecap="round"/>
  <ellipse cx="62" cy="19.6" rx="9.6" ry="7.8" fill="url(#dmHair)" stroke="${OL}" stroke-width="1.8"/><path d="M56.4 17 Q62 13.6 67.6 17" stroke="#7a7486" stroke-width="1" fill="none" opacity=".5"/>
  <path d="M53 14.6 L70.4 22.6 M55.4 23.6 L69 13.4" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/><path d="M53 14.6 L70.4 22.6 M55.4 23.6 L69 13.4" stroke="#ececf2" stroke-width="1.2" stroke-linecap="round"/><circle cx="53" cy="14.6" r="1.3" fill="#c8141c" stroke="${OL}" stroke-width=".7"/><circle cx="69" cy="13.4" r="1.3" fill="#c8141c" stroke="${OL}" stroke-width=".7"/>`;
const ribbon = `<g class="dm-rib"><g class="dm-ribIn"><path d="M53.4 24.6 Q47 22 44.6 26 Q47.4 30 53.6 27.4Z M53.4 24.6 Q48 30.6 49.6 36.4 L53.4 33 Q52.6 29.4 54.6 27Z" fill="url(#dmRed)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="54" cy="25.8" r="2" fill="#b0141c" stroke="${OL}" stroke-width="1.1"/></g></g>`;
const neck = `<path d="M57 56 H67 V66 Q62 67.4 57 66Z" fill="${SKF}"/><path d="M57 56 V65 M67 56 V65" stroke="${SO}" stroke-width="1.6"/>`;
const bubbles = `<g class="dm-bub" fill="#fff6e6" stroke="#8a7a6a" stroke-width=".5">${[[108, 38, 2.2, 0], [113, 33, 1.6, 1.3], [104, 30, 1.3, 2.4]].map(([x, y, r, b]) => `<circle cx="${x}" cy="${y}" r="${r}" opacity="0"><animate attributeName="opacity" values="0;.75;0" dur="3.6s" begin="${b}s" repeatCount="indefinite"/><animate attributeName="cy" values="${y};${y - 16}" dur="3.6s" begin="${b}s" repeatCount="indefinite"/></circle>`).join('')}</g>`;
const body = `${shadow(40)}<g class="dm-sw"><g class="dm-body"><g class="dm-legs">${pants}${feet}</g>${armLU}${armRU}<g class="dm-tor">${torso}${sash}</g>${armL}
  <g class="dm-headW"><g class="dm-head">${hairBack}${neck}${face}${hairFront}</g></g>${armR}</g>${ribbon}${gourdW}${handW}${bubbles}</g>`;
return {svg:sv(body, defs), SHR, ELR, HR, form:F}; };
/* gewählte Fassung (zum Vergleich vorher window.B4_DM_SHAPE = 'old' | 'mix' | 'v' setzen) */
{ const r = B4_DM_BUILD(window.B4_DM_SHAPE); SPEC_ART.drunkmaster = r.svg; try { SPEC_ART_BASE.drunkmaster = r.svg; ART_ANIM.drunkmaster = ''; } catch(e){} window.B4_DM = r; }

/* Ruhe-Moment Drunk Master: hebt die Kalebasse an den Mund, Kopf in den Nacken, kleiner Schluck – dann ein Hickser (kleiner Hüpfer, Blase) */
IDLE.drunkmaster = function(h){
  /* Trinkbewegung ohne Drehen: für jede Pose wird die Gesamtneigung der Kalebasse (phi, Bild-Winkel) vorgegeben und die Hand so gesetzt,
     dass die Öffnung am Mund sitzt; Arm per IK, die Kalebasse kippt im Handgelenk nur um den Rest. Max. Neigung ~110°, alle Winkel monoton. */
  const {SHR, ELR, HR} = B4_DM, D = 2800, G0 = -24, rad = d => d * Math.PI / 180;
  const rot = ([x, y], a) => [x * Math.cos(rad(a)) - y * Math.sin(rad(a)), x * Math.sin(rad(a)) + y * Math.cos(rad(a))];
  const tip = (() => { const o = rot([0, -17.4], G0); return [1 + o[0], -3 + o[1]]; })();      // Öffnung relativ zum Griffpunkt (Ruhe)
  /* Pose = Hand-Ziel + Gesamtdrehung der Kalebassen-Gruppe (Arm + Handgelenk) */
  const P = (handT, turn) => { const [r1, r2] = handT ? B4.ik(SHR, ELR, HR, handT) : [0, 0]; return [r1, r2, turn - r1 - r2]; };
  const atMouth = (turn, M) => { const w = rot(tip, turn); return [M[0] - w[0], M[1] - w[1]]; };   // Hand so, dass die Öffnung bei M liegt
  const M = [64.6, 53.4];
  const lift = P([84, 55], -18);                       // Arm hebt, Kalebasse leicht geneigt
  const sip = P(atMouth(-66, M), -66);                 // Öffnung am Mund, ~90° geneigt (Ruhe -24 + -66)
  const glug = P(atMouth(-84, [M[0] - .4, M[1] - 1.2]), -84);   // Kopf im Nacken, ~110° geneigt
  const R = [[0, 0, 0, 0], [...lift, .16], [...sip, .3], [...glug, .42], [...glug, .5], [...sip, .58], [...lift, .7], [0, 0, 0, .84], [0, 0, 0, 1]];
  const kf = i => R.map(([a, b, c, o]) => ({transform:`rotate(${[a, b, c][i].toFixed(2)}deg)`, offset:o}));
  const E = {duration:D, easing:'linear'}, ease = 'cubic-bezier(.45,0,.55,1)';
  const kfE = i => kf(i).map((k, n, A) => n < A.length - 1 ? Object.assign(k, {easing:ease}) : k);
  for(const s of ['.dm-armR', '.dm-gS', '.dm-hS']) b4All(h, s, ...SHR, kfE(0), E);
  for(const s of ['.dm-foreR', '.dm-gE', '.dm-hE']) a3An(a3Q(h, s), ...ELR, kfE(1), E);
  a3An(a3Q(h, '.dm-gT'), ...HR, kfE(2), E);
  const hk = [{transform:'none'}, {transform:'none', offset:.16}, {transform:'rotate(-4deg)', offset:.3}, {transform:'rotate(-9deg)', offset:.42}, {transform:'rotate(-9deg)', offset:.5}, {transform:'rotate(-4deg)', offset:.58}, {transform:'none', offset:.72}, {transform:'translateY(-1.6px) rotate(3deg)', offset:.86}, {transform:'none', offset:.93}, {transform:'none'}];
  a3An(a3Q(h, '.dm-head'), 62, 60, hk, D); a3An(a3Q(h, '.dm-rib'), 62, 60, hk, D);
  a3An(a3Q(h, '.dm-sw'), 62, 157, [{transform:'none'}, {transform:'none', offset:.82}, {transform:'translateY(-3px) scaleY(1.01)', offset:.86}, {transform:'translateY(.6px) scaleY(.99)', offset:.91}, {transform:'none', offset:.96}, {transform:'none'}], D);
  a3Later(h, D * .85, () => { const g = a3Add(h, `<circle cx="74" cy="46" r="3" fill="#fff6e6" stroke="#8a7a6a" stroke-width=".7" opacity=".85"/>`); if(g){ g.style.transformBox = 'view-box'; g.style.transformOrigin = '74px 46px';
    g.animate([{transform:'translate(0,0) scale(.3)', opacity:0}, {transform:'translate(4px,-8px) scale(1)', opacity:.9, offset:.5}, {transform:'translate(6px,-14px) scale(1.4)', opacity:0}], {duration:700}); a3Kill(g, 720); } });
  return 'gulp'; };

/* ======================= Street Fighter at Night (Nachtblau/Neon, wie bisher) ======================= */
(() => {
const {OL, SO, SK, SKD, SKH, f1, limb, limb2} = B4, {sv, lg, shadow} = A3, NM = '#ff3ad8', NC = '#3ae8ff';
const defs = lg('nfSuit', '#3a3f5c', '#151826') + lg('nfPant', '#262a3e', '#0e1018') + lg('nfShirt', '#ffffff', '#c8ccd8') + lg('nfTie', '#e0303a', '#7a0c14') + lg('nfHair', '#2e2a34', '#08070c') +
  lg('nfCase', '#7a4a2a', '#3a1e10') + lg('nfBrass', '#ffe08a', '#a8741a') + lg('nfSk', '#e8b48c', '#c08258') + lg('nfShoe', '#2a2a30', '#060608');
const legs = `<g class="nf-legs">${limb('M53 114 L49.4 148', 11.6, 'url(#nfPant)', OL)}${limb('M71 114 L74.6 148', 11.6, '#1c1f30', OL)}
  <path d="M51.6 118 L49.4 144" stroke="#4a5070" stroke-width="1" opacity=".6"/>
  <path d="M40 147 H56 V152 Q57 157 52 157.6 H38 Q35.4 157 36.4 152Z M68 147 H84 L87.6 152 Q88.6 157 86 157.6 H72 Q67 157 68 152Z" fill="url(#nfShoe)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M41 152.4 Q45 150.6 50 151 M73 151 Q78 150.6 83 152.4" stroke="#8a8aa0" stroke-width=".9" fill="none" opacity=".6"/></g>`;
const jacket = `<path d="M42 62 Q62 55 82 62 L85 118 Q74 121 64 118 L62 100 L60 118 Q50 121 39 118Z" fill="url(#nfSuit)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
const shirt = `<path d="M53.6 60 L62 96 L70.4 60 Q62 57.6 53.6 60Z" fill="url(#nfShirt)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="M57.6 61.6 L62 78 L66.4 61.6Z" fill="url(#nfSk)"/>
  <path d="M60 66 l2 1.6 M61.6 71 l1 1.6" stroke="#9a5a3a" stroke-width=".9"/>`;
const tie = `<g class="nf-tie"><path d="M58.4 66 L63.4 66.6 L62.4 70.4 L59 70Z" fill="url(#nfTie)" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M59.2 70 L62.4 70.4 L65 88 L61.6 92 L58.6 88Z" fill="url(#nfTie)" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="M60.4 73 L62.2 86" stroke="#ff8a8a" stroke-width=".7" opacity=".45"/></g>`;
const lapels = `<path d="M53.6 60 L47.4 96 L58.6 101 M70.4 60 L76.6 96 L65.4 101" stroke="${OL}" stroke-width="2" fill="none" stroke-linejoin="round"/>
  <path d="M53.4 61 L48.4 94 L57 98 Z M70.6 61 L75.6 94 L67 98Z" fill="#2a2e46" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
  <circle cx="62" cy="104" r="1.4" fill="#0c0c14"/><circle cx="62" cy="110" r="1.4" fill="#0c0c14"/><path d="M45 66 Q43 84 43.4 104" stroke="#5a6488" stroke-width="1" fill="none" opacity=".6"/>`;
const rim = `<g class="nf-rim" fill="none" stroke-linecap="round"><path d="M41 66 Q39 92 40 116" stroke="${NM}" stroke-width="1" opacity=".55"/><path d="M83 66 Q85 92 84 116" stroke="${NC}" stroke-width="1" opacity=".5"/></g>`;
/* Arme: links (Bildseite) hält den Koffer, rechts die Faust mit Schlagring */
const nfL = limb2('M44 66 Q31 80 31 100', 11, '#2a2e46', OL, [44, 66], [33, 84]), nfR = limb2('M80 66 Q94 78 98.6 92', 11, '#2a2e46', OL, [80, 66], [93, 80]);
const armsU = `<g class="nf-armL">${nfL.under}</g><g class="nf-armR">${nfR.under}</g>`;
const armL = `<g class="nf-armL">${nfL.over}<path d="M40 70 Q33 80 33.4 92" stroke="#5a6488" stroke-width="1" fill="none" opacity=".6"/>
  <path d="M26.6 98 L35.6 99 L35.2 102.6 L26.2 101.6Z" fill="url(#nfShirt)" stroke="${OL}" stroke-width="1.1"/><circle cx="30.6" cy="105.4" r="4.8" fill="url(#nfSk)" stroke="${SO}" stroke-width="1.5"/></g>`;
const armR = `<g class="nf-armR">${nfR.over}<path d="M85 70 Q93 78 96 86" stroke="#5a6488" stroke-width="1" fill="none" opacity=".5"/>
  <path d="M94 90 L103 89 L103.4 92.6 L94.4 93.6Z" fill="url(#nfShirt)" stroke="${OL}" stroke-width="1.1"/><circle cx="99.4" cy="98" r="5.4" fill="url(#nfSk)" stroke="${SO}" stroke-width="1.6"/></g>`;
const knuck = `<g class="nf-knW"><g class="nf-kn"><path d="M92.6 95 Q92.4 92.6 95 92.6 H104.6 Q107 92.6 106.8 95 V98.4 Q106.4 101 104 101 H95.4 Q92.6 101 92.6 98.4Z" fill="url(#nfBrass)" stroke="#3a2406" stroke-width="1.4"/>
  ${[0, 1, 2].map(i => `<circle cx="${96.2 + i * 3.6}" cy="95.6" r="1.4" fill="#1a1020" stroke="#3a2406" stroke-width=".7"/>`).join('')}<path d="M94.6 93.6 H104.8" stroke="#fff6c0" stroke-width=".8" opacity=".6" stroke-linecap="round"/>
  <path class="nf-glint" d="M104 92 l1 -2 l1 2 l2 1 l-2 1 l-1 2 l-1 -2 l-2 -1Z" fill="#fff" opacity="0"/></g></g>`;
const blood = (x, y) => `<path d="M${x} ${y} q-2 .6 -2.4 3 q.8 1.8 2 .4 q.6 2.6 1.6 .4 q1 -1.6 .6 -3.6Z" fill="#a0121c" stroke="#3a0406" stroke-width=".5"/>`;
const caseG = `<g class="nf-caseW"><g class="nf-case">
  <path d="M26.4 107 Q26.4 103 30.6 103 Q34.8 103 34.8 107" stroke="${OL}" stroke-width="3.4" fill="none"/><path d="M26.4 107 Q26.4 103 30.6 103 Q34.8 103 34.8 107" stroke="#4a2a16" stroke-width="1.8" fill="none"/>
  <rect x="16.6" y="107" width="28" height="20" rx="2.4" fill="url(#nfCase)" stroke="${OL}" stroke-width="1.8"/>
  <path d="M17 112.4 H44.2" stroke="#2a140a" stroke-width="1.2"/><rect x="28.6" y="110.6" width="4" height="3.6" rx=".6" fill="url(#nfBrass)" stroke="#3a2406" stroke-width=".8"/>
  <path d="M19.6 109.4 H30" stroke="#c08a5a" stroke-width=".8" opacity=".5" stroke-linecap="round"/>
  ${blood(17.6, 124)}${blood(43, 108.4)}${blood(43.4, 124.6)}</g></g>`;
const head = `<g class="nf-headW"><g class="nf-head"><path d="M56 50 H68 V62 Q62 64 56 62Z" fill="url(#nfSk)" stroke="${SO}" stroke-width="1.6"/>
  <ellipse cx="62" cy="40.6" rx="14.6" ry="16.6" fill="url(#nfSk)" stroke="${SO}" stroke-width="2"/>
  <path d="M47.4 40 Q46 24 58 22.4 Q70 20.6 76 28 Q78.4 33 76.6 40 Q74 31 66 30 Q58 29.6 52 33 Q48.6 35.6 47.4 40Z" fill="url(#nfHair)" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M53 28 Q60 24 70 25.6" stroke="#8a84a0" stroke-width="1.1" fill="none" opacity=".55" stroke-linecap="round"/>
  <path d="M51.6 37.4 L59.6 40.6 M72.4 37.4 L64.4 40.6" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="56.6" cy="43.4" r="2" fill="${OL}"/><circle cx="67.4" cy="43.4" r="2" fill="${OL}"/><circle cx="57.2" cy="42.8" r=".55" fill="#fff"/><circle cx="68" cy="42.8" r=".55" fill="#fff"/>
  <path d="M70.4 46 L73.6 50.6 M71.6 46.4 l-1 1.4 M72.8 48.2 l-1 1.4" stroke="#b0141c" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M56.4 51.4 Q61 53.6 67.6 50.4" stroke="${SO}" stroke-width="1.9" fill="none" stroke-linecap="round"/></g></g>`;
const body = `${shadow(40)}<g class="nf-body">${legs}${armsU}<g class="nf-tor">${jacket}${shirt}${tie}${lapels}${rim}</g>${armL}${armR}${head}</g>${caseG}${knuck}`;
SPEC_ART.nightfighter = sv(body, defs); try { SPEC_ART_BASE.nightfighter = SPEC_ART.nightfighter; ART_ANIM.nightfighter = ''; } catch(e){}
})();

/* Ruhe-Moment Street Fighter: Nacken knacken (Kopf rechts, links, je ein kurzes Knack-Zeichen), dann zieht er die Krawatte locker; Schlagring blitzt */
IDLE.nightfighter = function(h){
  const D = 2400, hd = a3Q(h, '.nf-head'); if(!hd) return null;
  a3An(hd, 62, 60, [{transform:'none'}, {transform:'rotate(16deg)', offset:.16}, {transform:'rotate(16deg)', offset:.26}, {transform:'rotate(-16deg)', offset:.44}, {transform:'rotate(-16deg)', offset:.54}, {transform:'none', offset:.68}, {transform:'none'}], D);
  a3An(a3Q(h, '.nf-tor'), 62, 118, [{transform:'none'}, {transform:'none', offset:.7}, {transform:'translateY(-.8px) scaleY(1.01)', offset:.8}, {transform:'none', offset:.9}, {transform:'none'}], D);
  a3An(a3Q(h, '.nf-tie'), 61, 66, [{transform:'none'}, {transform:'none', offset:.7}, {transform:'translate(1.6px,1.6px) rotate(6deg)', offset:.8}, {transform:'translate(1px,1.2px) rotate(4deg)', offset:.9}, {transform:'none'}], D);
  b4All(h, '.nf-armR', 80, 66, [{transform:'none'}, {transform:'none', offset:.68}, {transform:'rotate(-6deg)', offset:.8}, {transform:'none', offset:.92}, {transform:'none'}], D);
  a3An(a3Q(h, '.nf-kn'), 80, 66, [{transform:'none'}, {transform:'none', offset:.68}, {transform:'rotate(-6deg)', offset:.8}, {transform:'none', offset:.92}, {transform:'none'}], D);
  const gl = a3Q(h, '.nf-glint'); if(gl) gl.animate([{opacity:0}, {opacity:0, offset:.8}, {opacity:.9, offset:.86}, {opacity:0, offset:.94}, {opacity:0}], {duration:D});
  [[.16, 1], [.44, -1]].forEach(([o, s]) => a3Later(h, D * o, () => { const x = 62 + s * 9; const g = a3Add(h, `<path d="M${x} 58 l${s * 3} -2 M${x + s * .6} 62 l${s * 4} 0 M${x} 66 l${s * 3} 2" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>`);
    if(g){ g.animate([{opacity:0}, {opacity:.9, offset:.15}, {opacity:0}], {duration:300}); a3Kill(g, 320); } }));
  return 'crack'; };

/* ======================= Tode ======================= */
DEATH_STYLE.drunkmaster = 'b4drunk';
DEATH_STYLE.nightfighter = 'b4night';
{ const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1, f1 = B4.f1;
  /* Drunk Master: Blasen steigen von unten nach oben aus der Figur, am Ende eine einzelne Blase, die platzt; kleine Pfütze unter der Kalebasse */
  let bub = '';
  for(let i = 0; i < 24; i++){ const fy = 154 - rnd(i, 2) * 128, [x, y] = a3P(40 + rnd(i, 1) * 46, fy), b = .75 + (154 - fy) / 128 * .9 + rnd(i, 3) * .2, r = 1.2 + rnd(i, 5) * 2.2, d = 1 + rnd(i, 4) * .5;
    bub += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${i % 3 ? '#fff6ee' : '#ffd0c8'}" fill-opacity=".55" stroke="#ffffff" stroke-width=".6" opacity="0">${a3Smil('opacity', '0;.9;.7;0', d, b, ' keyTimes="0;.15;.7;1"')}${a3SmilT('translate', `0 0;${f1((rnd(i, 7) - .5) * 16)} ${f1(-22 - rnd(i, 8) * 26)}`, d, b, ' calcMode="spline" keySplines=".2 .6 .4 1"')}</circle>`; }
  const [px, py] = a3P(112, 157.4);
  const puddle = `<ellipse cx="${px}" cy="${py}" rx="0" ry="0" fill="#e8d8c8" opacity=".55" stroke="#8a6a5a" stroke-width=".6">${a3Smil('rx', '0;0;11', 1.6, 0, ' keyTimes="0;.72;1"')}${a3Smil('ry', '0;0;2.2', 1.6, 0, ' keyTimes="0;.72;1"')}</ellipse>`;
  const [lx, ly] = a3P(62, 30);
  const last = `<circle cx="${lx}" cy="${ly}" r="3.4" fill="#fff6ee" fill-opacity=".5" stroke="#fff" stroke-width=".8" opacity="0">${a3Smil('opacity', '0;.9;.9;0', 1.1, 2.1, ' keyTimes="0;.2;.85;1"')}${a3SmilT('translate', '0 0;0 -14', 1.1, 2.1)}${a3Smil('r', '3.4;3.8;6', 1.1, 2.1, ' keyTimes="0;.85;1"')}</circle>`;
  DEATH_PROPS.b4drunk = {b:puddle, f:bub + last};
  /* Street Fighter: Neon-Streifen huschen beim Verlöschen über die Figur; Geldscheine rutschen aus dem aufgesprungenen Koffer */
  const scan = [...Array(7)].map((_, i) => { const [x, y] = a3P(38, 34 + i * 17), b = .55 + rnd(i, 1) * .7, c = i % 2 ? '#ff3ad8' : '#3ae8ff';
    return `<rect x="${x}" y="${y}" width="50" height="1.6" fill="${c}" opacity="0" style="filter:drop-shadow(0 0 2px ${c})">${a3Smil('opacity', '0;.8;0;.6;0', .5, b)}${a3SmilT('translate', `0 0;${f1((rnd(i, 2) - .5) * 14)} 0`, .5, b)}</rect>`; }).join('');
  const bills = [0, 1, 2].map(i => { const [x, y] = a3P(30, 152), b = 1.05 + i * .08, dx = -10 - i * 9, rot = -20 + i * 26;
    return `<g opacity="0">${a3Smil('opacity', '0;1', .05, b)}<g>${a3SmilT('translate', `0 0;${dx * .6} -6;${dx} 1`, .6, b, ' keyTimes="0;.4;1"')}<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-5" y="-2.6" width="10" height="5.2" rx=".6" fill="#e8f0e4" stroke="#2a3a2a" stroke-width=".8"/><circle r="1.4" fill="none" stroke="#5a7a5a" stroke-width=".6"/></g></g></g>`; }).join('');
  DEATH_PROPS.b4night = {b:'', f:scan + bills};
}
