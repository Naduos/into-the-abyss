/* === Knockout Champion (Schwarz/Weiß/Rot, 02.12.): Figur, Ruhe-Moment, Tod „benommen“ mit Goldstaub ===
   Tod:
   Vögelchen und Sterne kreisen über dem Kopf, er taumelt locker (Gewichtsverlagerung, schlenkernde Arme), die Knie knicken ein,
   er kippt nach hinten, Kopf und Arme fallen nach, kleiner Federweg beim Aufprall, dann liegt er still (erst dann grau).
   Die Figur wird dafür als Gliederpuppe (KD_RIG, unten) nachgezeichnet (Becken, Oberkörper, Kopf, Ober-/Unterarme, Ober-/Unterschenkel),
   jedes Teil dreht sich um sein Gelenk; Bewegung aus Schlüsselposen + Federn (Kopf, Arme), vorab als Keyframes berechnet.
   Reine Optik: alles hängt an syncDeath (data-death), Wiederbeleben entfernt Puppe, Requisiten und Animation. Nach dem Aufprall zerfällt der Körper zu Goldstaub, nur die Handschuhe bleiben liegen. */
DEATH_STYLE.knockout = 'kodaze';
{
  const D = 3.3;                                                        // Gesamtdauer
  const T_HIT = 2.25;                                                   // Aufprall (Klang kodaze in knockout_snd.py passt dazu)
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
}

/* ---------- Figur ---------- */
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
SPEC_ART.knockout = sv(body, defs); try { SPEC_ART_BASE.knockout = SPEC_ART.knockout; } catch(e){}

/* Tod-Puppe: gleiche Gelenke wie die Figur, jedes Teil dreht sich mit den Keyframes oben (kd_*) */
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
window.KD_RIG = RIG;
/* Wechsel ohne Sprung: aktuelle Lage der Ruhe-Bewegung (Wippen, Arme) übernehmen und in ~0,3 s ausklingen lassen */
const koTakePose = (svg, d) => {
  const tf = (sel) => { const e = svg.querySelector(sel); if(!e) return null; const m = getComputedStyle(e).transform; if(!m || m === 'none') return null; try { return new DOMMatrix(m); } catch(e){ return null; } };
  const ang = m => m ? Math.atan2(m.b, m.a) * 180 / Math.PI : 0, b = tf('.ko-b'), u = tf('.ko-up');
  const set = [['.kd-obody', `translate(0px,${((b ? b.f : 0) + (u ? u.f : 0)).toFixed(2)}px)`], ['.kd-oshR', `rotate(${ang(tf('.ko-armInR'))}deg)`], ['.kd-oelR', `rotate(${ang(tf('.ko-foreR'))}deg)`],
    ['.kd-oshL', `rotate(${ang(tf('.ko-armInL'))}deg)`], ['.kd-oelL', `rotate(${ang(tf('.ko-foreL'))}deg)`]];
  for(const [sel, t] of set){ const el = d.querySelector(sel); if(!el) continue;
    el.animate([{transform:t}, {transform:t.startsWith('translate') ? 'translate(0px,0px)' : 'rotate(0deg)'}], {duration:320, easing:'cubic-bezier(.3,0,.4,1)', fill:'forwards'}); }
};
/* Puppe einsetzen, Figur verbergen; danach verschwindet der Körper in Goldstaub, nur die Handschuhe bleiben liegen. Wiederbeleben entfernt alles (syncDeath). */
{ const _sd = syncDeath;
  syncDeath = function(u, el){ const prev = el.dataset.death || ''; _sd(u, el);
    const st = el.dataset.death || ''; if(prev === st || st !== 'kodaze') return;
    const sp = el.querySelector('.sprite'), svg = sp && sp.querySelector(':scope > svg'); if(!svg) return;
    const r = document.createElement('div'); r.className = 'deathprop kd-rig b4van'; r.innerHTML = KD_RIG; sp.appendChild(r);
    try { koTakePose(svg, r); } catch(e){}
    /* wenn der Körper weg ist: ein Handschuh, der noch auf dem Körper liegt, fällt auf den Boden nach (Fallrichtung im Bild senkrecht, in lokale Koordinaten umgerechnet) */
      setTimeout(() => { if(!r.isConnected) return; const G = [...r.querySelectorAll('.b4-kogd')]; if(G.length < 2) return;
        const bot = G.map(g => g.getBoundingClientRect().bottom), low = Math.max(...bot);
        G.forEach((g, i) => { const dy = low - bot[i]; if(dy < 2) return; const m = g.parentNode.getScreenCTM(); if(!m) return;
          const det = m.a * m.d - m.b * m.c, lx = (-m.c * dy) / det, ly = (m.a * dy) / det;
          g.animate([{transform:'translate(0,0)'}, {transform:`translate(${lx}px,${ly}px)`, offset:.7, easing:'ease-out'}, {transform:`translate(${lx * .96}px,${ly * .96}px)`, offset:.85}, {transform:`translate(${lx}px,${ly}px)`}], {duration:420, easing:'cubic-bezier(.5,0,.9,.6)', fill:'forwards'}); }); }, 3050); }; }
})();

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
