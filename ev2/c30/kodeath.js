/* === Knockout Champion: Tod „benommen“ (02.12.) ===
   Vögelchen und Sterne kreisen über dem Kopf, er taumelt locker (Gewichtsverlagerung, schlenkernde Arme), die Knie knicken ein,
   er kippt nach hinten, Kopf und Arme fallen nach, kleiner Federweg beim Aufprall, dann liegt er still (erst dann grau).
   Die Figur wird dafür als Gliederpuppe nachgezeichnet (Becken, Oberkörper, Kopf, Ober-/Unterarme, Ober-/Unterschenkel),
   jedes Teil dreht sich um sein Gelenk; Bewegung aus Schlüsselposen + Federn (Kopf, Arme), vorab als Keyframes berechnet.
   Reine Optik: alles hängt an syncDeath (data-death), Wiederbeleben entfernt Puppe, Requisiten und Animation. Hocker/Handtuch entfallen. */
DEATH_STYLE.knockout = 'kodaze';
{
  const D = 3.3;                                                        // Gesamtdauer
  const T_HIT = 2.25;                                                   // Aufprall (Klang in kodeath.py passt dazu)
  const lerp = (a, b, k) => a + (b - a) * k, cl = x => Math.max(0, Math.min(1, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
  /* Gelenke (Koordinaten der Figur, viewBox -13 -8 150 176) */
  const J = {hip:[62, 116], waist:[62, 100], neck:[62, 56], head:[62, 40], shR:[82, 66], elR:[92, 84], glR:[100, 58], shL:[42, 66], elL:[34, 84], glL:[41, 58],
    hipL:[50, 116], knL:[48, 133], ftL:[46, 150], hipR:[74, 116], knR:[76, 133], ftR:[78, 150]};
  /* 2D-Matrizen [a b c d e f] */
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  const rotAt = (deg, [cx, cy]) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy]; };
  const ap = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  const rootM = p => { const a = p.P * Math.PI / 180, c = Math.cos(a) * p.s, s = Math.sin(a) * p.s, [hx, hy] = J.hip; return [c, s, -s, c, hx + p.tx - c * hx + s * hy, hy + p.ty - s * hx - c * hy]; };
  /* Schlüsselposen (Becken, Taille, Beine); Kopf und Arme kommen aus Federn */
  const DIZ0 = .25, BUCK = 1.55, FALL = 1.85;
  const scriptPose = t => {
    const p = {P:0, W:0, hipL:0, hipR:0, knL:0, knR:0, s:1};
    if(t < DIZ0){ const k = sm(t / DIZ0); p.W = -7 * Math.sin(Math.PI * k); p.P = -2 * k; p.knL = p.knR = 6 * k; p.hipL = p.hipR = -3 * k; }
    else if(t < BUCK){
      const u = t - DIZ0, ph = u * Math.PI * 2 / .95, env = sm(u / .3) * (1 - .25 * sm((u - .9) / .4));
      p.P = -2 + 7 * Math.sin(ph) * env;                                // Gewicht nach links/rechts
      p.W = -5 * Math.sin(ph - .9) * env - 2;                           // Oberkörper schwingt verzögert gegen
      p.knL = 8 + 9 * Math.max(0, Math.sin(ph)) * env; p.knR = 8 + 9 * Math.max(0, -Math.sin(ph)) * env;   // abwechselnd einknicken
      p.hipL = -p.knL * .45 - p.P * .6; p.hipR = -p.knR * .45 - p.P * .6;
    } else if(t < FALL){
      const k = sm((t - BUCK) / (FALL - BUCK)), p0 = scriptPose(BUCK - 1e-4);
      p.P = lerp(p0.P, 4, k); p.W = lerp(p0.W, 12, k);                 // Knie knicken ein, Oberkörper sackt nach vorn
      p.knL = lerp(p0.knL, 44, k); p.knR = lerp(p0.knR, 38, k); p.hipL = lerp(p0.hipL, -26, k); p.hipR = lerp(p0.hipR, -22, k);
    } else {
      const k = cl((t - FALL) / (T_HIT - FALL)), e = k * k;            // kippt beschleunigt nach hinten
      p.P = lerp(4, -90, e); p.W = lerp(12, -6, sm(k * 1.2));          // Oberkörper hängt erst nach, holt dann auf
      p.knL = lerp(44, 18, sm(k)); p.knR = lerp(38, 26, sm(k)); p.hipL = lerp(-26, -14, sm(k)); p.hipR = lerp(-22, -24, sm(k));
      p.s = lerp(1, .86, sm(k));
      if(t > T_HIT){ const q = t - T_HIT, b = Math.exp(-q * 9) * Math.sin(q * 34);   // Aufprall: Rückprall von Becken/Taille, Beine federn
        p.P = -90 + 4 * b; p.W = -6 * Math.exp(-q * 5) - 3 * b; p.hipL = -14 - 10 * b; p.hipR = -24 - 8 * b; p.knL = 18 + 8 * b; p.knR = 26 + 6 * b; p.s = .86; }
    }
    return p;
  };
  /* Wurzel: Füße bleiben stehen, beim Fall Übergang zur Liegeposition (Becken am Boden, Rücken unten) */
  const LIE = [96, 140];
  const footsOf = (p, R) => { const ft = (h, kn, f, a, b) => ap(mul(R, mul(rotAt(a, J[h]), rotAt(b, J[kn]))), J[f]); return [ft('hipL', 'knL', 'ftL', p.hipL, p.knL), ft('hipR', 'knR', 'ftR', p.hipR, p.knR)]; };
  const solveRoot = (p, t) => {
    p.tx = 0; p.ty = 0; const [fl, fr] = footsOf(p, rootM(p));
    const plant = [62 - (fl[0] + fr[0]) / 2, 150 - Math.max(fl[1], fr[1])];
    const k = cl((t - FALL) / (T_HIT - FALL)), w = sm((k - .25) / .75);
    const lie = [LIE[0] - J.hip[0], LIE[1] - J.hip[1]];
    p.tx = lerp(plant[0], lie[0], w); p.ty = lerp(plant[1], lie[1], w * w);
    if(t > T_HIT){ const q = t - T_HIT; p.ty -= 5 * Math.exp(-q * 8) * Math.abs(Math.sin(q * 20)); }
    return p;
  };
  /* Federn: Kopf (Nacken), Oberarme, Unterarme; Muskelspannung lässt nach, Schwerkraft zieht die Arme nach unten */
  const SPR = {neck:{x:0, v:0}, shR:{x:0, v:0}, elR:{x:0, v:0}, shL:{x:0, v:0}, elL:{x:0, v:0}};
  const guard = {shR:0, elR:0, shL:0, elL:0};
  const limp = {shR:18, elR:136, shL:-14, elL:-168};                    // hängende Arme (Handschuhe unten)
  const lying = {shR:52, elR:118, shL:-160, elL:-224};                     // liegend: Arme seitlich, Handschuhe auf dem Boden
  const frames = []; let prevW = 0, prevV = 0;
  const dt = 1 / 240;
  for(let i = 0, n = Math.round(D / dt); i <= n; i++){
    const t = i * dt, p = solveRoot(scriptPose(t), t), wAng = p.P + p.W;
    const wv = i ? (wAng - prevW) / dt : 0, wa = i > 1 ? (wv - prevV) / dt : 0; prevW = wAng; prevV = wv;
    const tone = t < DIZ0 ? 1 : t < FALL ? lerp(.55, .3, sm((t - DIZ0) / 1.2)) : t < T_HIT ? .12 : lerp(.25, 1, sm((t - T_HIT) / .5));
    const tgt = k => t < DIZ0 ? lerp(guard[k], limp[k] * .5, sm(t / DIZ0)) : t < T_HIT ? lerp(limp[k] * .5, limp[k], sm((t - DIZ0) / .6)) : lying[k];
    for(const k of ['neck', 'shR', 'elR', 'shL', 'elL']){
      const s = SPR[k], target = k === 'neck' ? (t > T_HIT ? 14 : t > FALL ? 10 : 0) : tgt(k);
      const kk = (k === 'neck' ? 260 : 170) * tone + (t > T_HIT ? 260 : 18), c = (k === 'neck' ? 11 : 7) + (t > T_HIT ? 9 : 0);
      const acc = -kk * (s.x - target) - c * s.v - wa * (k === 'neck' ? .55 : k[0] === 'e' ? .5 : .7);
      s.v += acc * dt; s.x += s.v * dt;
          }
    if(t > FALL) for(const sd of ['R', 'L']){                          // Handschuh nie unter den Boden (Mitte höchstens Boden − Radius)
      const sh = SPR['sh' + sd], el = SPR['el' + sd], gy = () => ap(mul(mul(mul(rootM(p), rotAt(p.W, J.waist)), rotAt(sh.x, J['sh' + sd])), rotAt(el.x, J['el' + sd])), J['gl' + sd])[1];
      const lim = 158 - 12 * p.s;
      for(let n = 0; n < 60 && gy() > lim; n++){ const y0 = gy(); sh.x += 1; const y1 = gy(); sh.x -= 2; const y2 = gy(); sh.x += 1;
        sh.x += y1 < y2 ? 1 : -1; if(Math.min(y1, y2) >= y0){ el.x += (sd === 'R' ? 1 : -1); } sh.v *= .5; el.v *= .5; }
    }
    if(i % 4 === 0) frames.push({t, ...p, neck:SPR.neck.x + (t > DIZ0 && t < BUCK ? 6 * Math.sin((t - DIZ0) * Math.PI * 2 / .95 - 1.6) : 0), shR:SPR.shR.x, elR:SPR.elR.x, shL:SPR.shL.x, elL:SPR.elL.x});
  }
  /* Keyframes je Teil */
  const pc = f => (f.t / D * 100).toFixed(2) + '%';
  const KF = {root:'', waist:'', neck:'', shR:'', elR:'', shL:'', elL:'', hipL:'', knL:'', hipR:'', knR:'', ring:''};
  const RING = [J.head[0] + 13, J.head[1] + 8 - 30];                   // Kreismitte (Requisiten-Raster) über dem stehenden Kopf
  frames.forEach(f => {
    KF.root += `${pc(f)}{transform:translate(${f.tx.toFixed(2)}px,${f.ty.toFixed(2)}px) rotate(${f.P.toFixed(2)}deg) scale(${f.s.toFixed(3)})}`;
    KF.waist += `${pc(f)}{transform:rotate(${f.W.toFixed(2)}deg)}`;
    for(const k of ['neck', 'shR', 'elR', 'shL', 'elL', 'hipL', 'knL', 'hipR', 'knR']) KF[k] += `${pc(f)}{transform:rotate(${f[k].toFixed(2)}deg)}`;
    const M = mul(mul(rootM(f), rotAt(f.W, J.waist)), rotAt(f.neck, J.neck)), h = ap(M, J.head), fl = cl((f.t - FALL) / (T_HIT - FALL) * 1.2);
    KF.ring += `${pc(f)}{transform:translate(${(h[0] + 13 - RING[0]).toFixed(2)}px,${(h[1] + 8 - lerp(30, 27, fl) - RING[1]).toFixed(2)}px) scale(${lerp(1, .78, fl).toFixed(3)})}`;
  });
  /* Gliederpuppe zeichnen (wie die Figur: Haut, dunkle Kontur, Hose blau/gold, Handschuhe blau mit Glanz) */
  const SK = '#d9a074', SKD = '#6b3e22';
  const limb = (a, b, w) => `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${SK}" stroke-width="${w}" stroke-linecap="round"/>`;   // wie das Original: Glieder ohne eigene Kontur
  const glove = ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="13" ry="12" fill="#2a6fd6" stroke="#0e2a5a" stroke-width="2.5"/><path d="M${x - 9} ${y - 5} Q${x - 1} ${y - 11} ${x + 8} ${y - 5}" stroke="#bfe0ff" stroke-width="2" fill="none"/>`;
  const SHOE = {ftL:['M38 146 h18 v11 h-20Z', 'M38 146 h18'], ftR:['M68 146 h18 l2 11 h-20Z', 'M68 146 h18']};
  const shoe = f => `<path d="${SHOE[f][0]}" fill="#1a1a22"/><path d="${SHOE[f][1]}" stroke="#e8e0cc" stroke-width="2"/>`;
  const O = k => `style="transform-origin:${J[k][0]}px ${J[k][1]}px"`;
  const FA = {glR:[98, 64], glL:[40, 64]};                             // Unterarm endet wie im Original am Handschuh-Rand
  const leg = (h, kn, ft) => `<g class="kd-${h}" ${O(h)}>${limb(J[h], J[kn], 13)}<g class="kd-${kn}" ${O(kn)}>${limb(J[kn], J[ft], 13)}${shoe(ft)}</g></g>`;
  /* Arme mit Versatz-Gruppen (kd-o*): übernehmen beim Wechsel die aktuelle Pose der Ruhe-Animation und klingen dann aus */
  const arm = (sh, el, gl, oA) => `<g class="kd-o${oA}"><g class="kd-${sh}" ${O(sh)}><g class="kd-o${sh}" ${O(sh)}>${limb(J[sh], J[el], 12)}<g class="kd-${el}" ${O(el)}><g class="kd-o${el}" ${O(el)}>${limb(J[el], FA[gl], 11)}${glove(J[gl])}</g></g></g></g></g>`;
  const eyesN = `<g class="kd-eN"><path d="M54 40 l6 1 M70 40 l-6 1" stroke="#1a1a1a" stroke-width="2.5" stroke-linecap="round"/><circle cx="57" cy="44" r="2" fill="#1a1a1a"/><circle cx="67" cy="44" r="2" fill="#1a1a1a"/></g>`;
  const sw = (x, y) => `<path d="M${x} ${y} m-.2 0 a.8 .8 0 1 1 .9 .9 a1.8 1.8 0 1 1 -2.2 -2 a2.8 2.8 0 1 1 1.6 4.8" stroke="#1a1a1a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  const eyesS = `<g class="kd-eS"><path d="M53 37 l6 2 M71 37 l-6 2" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/>${sw(57, 44)}${sw(67, 44)}</g>`;
  const eyesX = `<g class="kd-eX"><path d="M54.5 41.5 l5 5 M59.5 41.5 l-5 5 M64.5 41.5 l5 5 M69.5 41.5 l-5 5" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/></g>`;
  const RIG = `<svg viewBox="-13 -8 150 176" width="150" height="176" overflow="visible"><g class="kd-obr" style="transform-origin:62px 153.92px"><g class="kd-obody"><g class="kd-root" ${O('hip')}>
    ${leg('hipL', 'knL', 'ftL')}${leg('hipR', 'knR', 'ftR')}
    <path d="M40 96 H84 L88 124 Q74 128 64 120 L60 120 Q50 128 36 124Z" fill="#1d3f8a" stroke="#0a1a40" stroke-width="2.5"/><path d="M40 96 H84 V104 H40Z" fill="#f2c14a" stroke="#8a6a12" stroke-width="1.5"/><path d="M42 106 L38 124 M82 106 L86 124" stroke="#f2c14a" stroke-width="3"/>
    <g class="kd-waist" ${O('waist')}>
      <path d="M42 62 Q62 54 82 62 L84 98 L40 98Z" fill="${SK}" stroke="${SKD}" stroke-width="2.5"/><path d="M50 70 Q56 76 62 70 Q68 76 74 70" stroke="#a96d44" stroke-width="2" fill="none"/><path d="M54 80 H70 M54 88 H70 M62 76 V94" stroke="#a96d44" stroke-width="1.6"/>
      <g class="kd-neck" ${O('neck')}><rect x="56" y="52" width="12" height="12" fill="${SK}"/><ellipse cx="62" cy="40" rx="16" ry="18" fill="${SK}" stroke="${SKD}" stroke-width="2"/>
        ${eyesN}${eyesS}${eyesX}<path class="kd-mN" d="M56 51 Q62 54 68 50" stroke="${SKD}" stroke-width="2" fill="none" stroke-linecap="round"/><path class="kd-mS" d="M56 52 q2 -2 4 0 t4 0 t4 0" stroke="${SKD}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>
      ${arm('shR', 'elR', 'glR', 'A')}
      ${arm('shL', 'elL', 'glL', 'B')}
    </g></g></g></g></svg>`;
  /* Kreisende Figuren: 3 Sterne, 2 Vögelchen; vorne größer/heller, hinten kleiner */
  const star = (c, c2) => `<path d="M0 -6.2 L1.8 -2 L6.2 -1.6 L2.9 1.4 L3.8 5.8 L0 3.5 L-3.8 5.8 L-2.9 1.4 L-6.2 -1.6 L-1.8 -2Z" fill="${c}" stroke="#3a2006" stroke-width="1.5" stroke-linejoin="round"/><path d="M-1.4 -2.6 L0 -4.8" stroke="${c2}" stroke-width="1.2" stroke-linecap="round"/><circle cx="-2" cy="-.6" r=".9" fill="#fff" opacity=".9"/>`;
  const bird = (c, c2, dk) => `<g><ellipse cx="0" cy="0" rx="5.4" ry="4.2" fill="${c}" stroke="${dk}" stroke-width="1.4"/><circle cx="4.2" cy="-2.6" r="3.1" fill="${c}" stroke="${dk}" stroke-width="1.4"/><path d="M6.8 -2.9 L9.6 -2 L6.8 -1.2Z" fill="#ffb02a" stroke="#6a3a06" stroke-width=".8" stroke-linejoin="round"/><path d="M4.6 -3.6 l1.2 1.2 M5.8 -3.6 l-1.2 1.2" stroke="${dk}" stroke-width=".8" stroke-linecap="round"/><path d="M-5 -.6 L-8.4 -2.4 L-7.6 .8Z" fill="${c2}" stroke="${dk}" stroke-width="1" stroke-linejoin="round"/>`
    + `<path d="M-1.6 -1 Q-1 -6.4 2.4 -5.6 Q1.8 -2.4 -1.6 -1Z" fill="${c2}" stroke="${dk}" stroke-width="1" stroke-linejoin="round"><animateTransform attributeName="transform" type="scale" values="1 1;1 -.7;1 1" dur=".22s" repeatCount="indefinite"/></path><path d="M-2.4 -2 Q-2 -3 -1 -3.2" stroke="#fff" stroke-width=".8" fill="none" opacity=".7"/></g>`;
  const ITEMS = [star('#ffe14a', '#fff8c0'), bird('#8ad4ff', '#4aa8e8', '#0e2a4a'), star('#ffb43a', '#ffe8a0'), bird('#ffd84a', '#f0a81a', '#4a3006'), star('#fff0a0', '#ffffff')];
  const RX = 24, RY = 6.5, P = 1.15, M = 16, SZ = 1.35;
  const orbit = ITEMS.map((html, i) => {
    let tv = '', sv = '', ov = '';
    for(let j = 0; j <= M; j++){
      const a = (j / M + i / ITEMS.length) * Math.PI * 2, x = Math.cos(a) * RX, y = Math.sin(a) * RY, front = (Math.sin(a) + 1) / 2, dir = -Math.sin(a) >= 0 ? 1 : -1, e = j < M ? ';' : '';
      tv += `${x.toFixed(1)} ${y.toFixed(1)}${e}`; sv += `${(dir * (.72 + .28 * front)).toFixed(2)} ${(.72 + .28 * front).toFixed(2)}${e}`; ov += `${(.6 + .4 * front).toFixed(2)}${e}`;
    }
    return `<g><g><g transform="scale(${SZ})">${html}</g><animateTransform attributeName="transform" type="scale" values="${i % 2 ? sv : sv.replace(/-/g, '')}" dur="${P}s" calcMode="discrete" repeatCount="indefinite"/></g>`
      + `<animateTransform attributeName="transform" type="translate" values="${tv}" dur="${P}s" repeatCount="indefinite"/><animate attributeName="opacity" values="${ov}" dur="${P}s" repeatCount="indefinite"/></g>`;
  }).join('');
  const trail = `<ellipse cx="0" cy="0" rx="${RX}" ry="${RY}" fill="none" stroke="#fff6c0" stroke-width="1.2" stroke-dasharray="3 5" opacity=".45"><animate attributeName="stroke-dashoffset" values="0;-16" dur=".6s" repeatCount="indefinite"/></ellipse>`;
  const tH = T_HIT.toFixed(2);
  const dust = [[-46, 0, 7], [-24, 1, 6], [0, 0, 8], [22, 1, 6], [40, 0, 5]].map(([dx, k, r]) => `<circle cx="${78 + dx}" cy="163" r="${r}" fill="#b8a888" stroke="#5a4a32" stroke-width="1.2" opacity="0"><animate attributeName="opacity" values="0;.75;0" dur=".7s" begin="${tH}s" fill="freeze"/><animate attributeName="cy" values="163;${155 - k * 4}" dur=".7s" begin="${tH}s" fill="freeze"/><animate attributeName="r" values="${r * .5};${r * 1.3}" dur=".7s" begin="${tH}s" fill="freeze"/></circle>`).join('');
  const lines = [[10, 150, -1], [140, 150, 1]].map(([x, y, s]) => `<path d="M${x} ${y} l${s * 7} -6 M${x - s * 2} ${y + 8} l${s * 9} -1" stroke="#fff3b0" stroke-width="2" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;1;0" dur=".35s" begin="${tH}s" fill="freeze"/></path>`).join('');
  DEATH_PROPS.kodaze = {
    b:`<ellipse cx="75" cy="166" rx="42" ry="6" fill="#000" opacity=".4"><animate attributeName="rx" values="42;42;60" keyTimes="0;.75;1" dur="${tH}s" fill="freeze"/><animate attributeName="cx" values="75;75;68" keyTimes="0;.75;1" dur="${tH}s" fill="freeze"/></ellipse>`,
    f:`${dust}${lines}<g class="kd-ring" transform="translate(${RING[0]} ${RING[1]})"><g>${trail}${orbit}</g></g>`};
  const pT = x => (x / D * 100).toFixed(2) + '%';
  const PARTS = ['root', 'waist', 'neck', 'shR', 'elR', 'shL', 'elL', 'hipL', 'knL', 'hipR', 'knR'];
  const css = Object.entries(KF).map(([k, v]) => `@keyframes kd_${k}{${v}}`).join('') +
    `@keyframes kdRingIn{0%{opacity:0}8%{opacity:1}100%{opacity:1}}
@keyframes kdGray{0%,${pT(T_HIT + .55)}{filter:none}100%{filter:grayscale(.55) brightness(.78)}}
@keyframes kdEN{0%,${pT(.12)}{opacity:1}${pT(.13)},100%{opacity:0}}
@keyframes kdES{0%,${pT(.12)}{opacity:0}${pT(.13)},${pT(T_HIT + .1)}{opacity:1}${pT(T_HIT + .11)},100%{opacity:0}}
@keyframes kdEX{0%,${pT(T_HIT + .1)}{opacity:0}${pT(T_HIT + .11)},100%{opacity:1}}
#playerSide .unit.player.dead[data-death="kodaze"] .sprite>svg{animation:breathe 3.2s ease-in-out infinite!important;opacity:0}
#playerSide .unit.player.dead[data-death="kodaze"] .deathprop{animation:none}
#playerSide .unit.player.dead[data-death="kodaze"] .deathprop.dp-b{z-index:-1}
#playerSide .unit.player.dead[data-death="kodaze"] .deathprop.kd-rig{z-index:1}
#playerSide .unit.player.dead[data-death="kodaze"] .deathprop.dp-f{z-index:2}
#playerSide .unit.player .deathprop.kd-rig>svg{animation:kdGray ${D}s linear forwards}
.kd-rig g{transform-box:view-box}
${PARTS.map(k => `.kd-rig .kd-${k}{animation:kd_${k} ${D}s linear forwards}`).join('\n')}
.kd-rig .kd-eN,.kd-rig .kd-mN{animation:kdEN ${D}s linear forwards}.kd-rig .kd-eS,.kd-rig .kd-mS{animation:kdES ${D}s linear forwards}.kd-rig .kd-eX{opacity:0;animation:kdEX ${D}s linear forwards}
#playerSide .unit.player.dead[data-death="kodaze"] .kd-ring>g{transform-box:view-box;transform-origin:0 0;animation:kd_ring ${D}s linear forwards,kdRingIn .5s ease-out both}`;
  const st = document.createElement('style'); st.id = 'kodazeCss'; st.textContent = css; (document.head || document.documentElement).appendChild(st);
  window.KD_RIG = RIG;
}
/* Wechsel ohne Sprung: Versatz der Ruhe-Animation (Körper-Wippen, Schlag-Arme) im Moment des Todes auslesen und in ~0,3 s ausklingen lassen */
function kdTakePose(svg, d){
  const gs = [...svg.querySelectorAll('animateTransform')].map(a => a.parentNode), m = g => { try { return g.parentNode.getScreenCTM().inverse().multiply(g.getScreenCTM()); } catch(e){ return null; } };   // animVal zeigt in Chrome kein SMIL
  const ang = x => x ? Math.atan2(x.b, x.a) * 180 / Math.PI : 0;
  const [gBody, gA, gB, gC, gD, gE] = gs, mb = m(gBody), ma = m(gA);
  const br = (getComputedStyle(svg).transform.match(/matrix\(([^,]+),[^,]+,[^,]+,([^,]+),/) || []).slice(1).map(Number);   // Atmen der Figur (läuft verborgen weiter)
  const set = [['.kd-obr', br.length ? `scale(${br[0]},${br[1]})` : ''], ['.kd-obody', mb ? `translate(${mb.e}px,${mb.f}px)` : ''], ['.kd-oA', ma ? `translate(${ma.e}px,${ma.f}px)` : ''],
    ['.kd-oshR', `rotate(${ang(m(gB))}deg)`], ['.kd-oelR', `rotate(${ang(m(gC))}deg)`], ['.kd-oshL', `rotate(${ang(m(gD))}deg)`], ['.kd-oelL', `rotate(${ang(m(gE))}deg)`]];
  for(const [sel, tf] of set){ const el = d.querySelector(sel); if(!el || !tf) continue;
    const zero = tf.startsWith('translate') ? 'translate(0px,0px)' : tf.startsWith('scale') ? 'scale(1,1)' : 'rotate(0deg)';
    const an = el.animate([{transform:tf}, {transform:zero}], {duration:320, easing:'cubic-bezier(.3,0,.4,1)', fill:'forwards'}); an.id = 'kdo'; }
}
/* Puppe einsetzen, Original-Figur verbergen und anhalten; beim Wiederbeleben weiterlaufen lassen */
{ const _kdSD = syncDeath;
  syncDeath = function(u, el){
    const prev = el.dataset.death || '';
    _kdSD(u, el);
    const st = el.dataset.death || ''; if(prev === st) return;
    const sp = el.querySelector('.sprite'), svg = sp && sp.querySelector(':scope > svg'); if(!svg) return;
    if(st === 'kodaze'){ try { svg.pauseAnimations(); } catch(e){}
      const d = document.createElement('div'); d.className = 'deathprop kd-rig'; d.innerHTML = KD_RIG; sp.appendChild(d);
      try { kdTakePose(svg, d); } catch(e){} }
    else if(prev === 'kodaze'){ try { svg.unpauseAnimations(); } catch(e){} }
  };
}
