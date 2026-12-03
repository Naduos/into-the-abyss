/* === Celestial Mage – Ruhe-Momente v2 (ENTWURF 03.12., nicht eingehängt) ===
   Ersetzt IDLE.celestial (art4/celestial.js). Je Form zwei Varianten, abwechselnd:
     Licht A „Majestät“: Flügel breiten sich weit aus, Strahlenkranz leuchtet; eine Feder löst sich, segelt herab und zerfällt in Licht.
     Licht B „Sternbild“: hebt den Stab und zeichnet ein Sternbild (Kassiopeia-W) in die Luft, es leuchtet auf und verglimmt; Kranz dreht sich.
     Wrath A „Flügelschlag“: holt aus, schlägt die verbrannten Flügel einmal kräftig, hebt kurz ab, Glut wirbelt auf.
     Wrath B „Zorn“: Runen glühen von unten nach oben auf, die freie Hand ballt sich zur Faust (Flammen züngeln), Augen glühen, Stabfeuer lodert.
   Alle Zusatzteile liegen in .c4-fig (Figurkoordinaten, mitgeclippt) und verschwinden am Ende. Nur WAAPI + setTimeout (kein rAF).
   Klänge: vorerst die vorhandenen Schlüssel 'celLight' / 'celEmber'. */
const C4I = (() => {
  const OL = C4.OL, D2R = Math.PI / 180, rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const QA = (h, s) => { const v = a3Svg(h); return v ? [...v.querySelectorAll(s)] : []; };
  const rot = ([x, y], [cx, cy], d) => { const c = Math.cos(d * D2R), s = Math.sin(d * D2R), dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; };
  const add = (h, html, inside = '.c4-fig') => { const g = a3Add(h, html, 'c4i', inside); if(g) g.querySelectorAll('[data-a]').forEach(e => { e.style.transformBox = 'view-box'; e.style.transformOrigin = '0 0'; }); return g; };
  /* Easing immer je Schlüsselbild (o.easing = Vorgabe dafür); die Gesamtzeit läuft linear, damit die offsets echte Zeitpunkte sind */
  const kfE = (kf, e = 'ease-in-out') => kf.map(k => k.easing ? k : Object.assign({}, k, {easing:e}));
  const go = (el, kf, D, o = {}) => el && el.animate(kfE(kf, o.easing), Object.assign({duration:D, fill:'both'}, o, {easing:'linear'}));
  const an = (el, ox, oy, kf, o) => { o = typeof o === 'number' ? {duration:o} : o; return a3An(el, ox, oy, kfE(kf, o.easing), Object.assign({}, o, {easing:'linear'})); };
  const star4 = (r, c = '#fffbe0', st = '#8a6a1a') => `<path d="M0 ${-r} Q${r * .22} ${-r * .22} ${r} 0 Q${r * .22} ${r * .22} 0 ${r} Q${-r * .22} ${r * .22} ${-r} 0 Q${-r * .22} ${-r * .22} 0 ${-r}Z" fill="${c}" stroke="${st}" stroke-width=".6" stroke-linejoin="round"/>`;
  const T = (x, y, r = 0, s = 1) => `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(1)}deg) scale(${s})`;
  /* Lichtfunken, die von (x,y) aufsteigen und verglimmen (deterministisch) */
  const glints = (h, x, y, n, D, t0, o = {}) => {
    const k = o.k || 1, col = o.col || ['#fffbe8', '#fff0b0', '#ffe9a0'];
    const g = add(h, [...Array(n)].map((_, i) => `<g data-a="1" opacity="0">${star4((1.4 + rnd(i, 3) * 1.2) * k, col[i % col.length], o.st || '#a8862a')}</g>`).join(''));
    if(!g) return;
    [...g.children].forEach((e, i) => { const a = (-90 + (rnd(i, 1) - .5) * (o.spread || 140)) * D2R, d = (o.dist || 14) * (.6 + rnd(i, 2) * .6), b = t0 + rnd(i, 4) * (o.jit || .08), du = (o.dur || .3) * (.8 + rnd(i, 5) * .4);
      const x1 = x + Math.cos(a) * d, y1 = y + Math.sin(a) * d - (o.rise || 4);
      go(e, [{transform:T(x, y, 0, .3), opacity:0}, {transform:T(x + (x1 - x) * .4, y + (y1 - y) * .4, 20, 1), opacity:1, offset:.25}, {transform:T(x1, y1, 60, .4), opacity:0}], D * du, {easing:'linear', delay:D * b}); });
    a3Kill(g, D * 1.2 + 200); return g; };

  /* ================= Licht A: Flügel ausbreiten, Feder löst sich und zerfällt in Licht ================= */
  const LA = h => {
    const wL = a3Q(h, '.c4-wingL'), wR = a3Q(h, '.c4-wingR'); if(!wL || !wR) return null;
    const D = 2900, [sx, sy] = C4.S, halo = a3Q(h, '.c4-halo'), fig = a3Q(h, '.c4-fig'), hd = a3Q(h, '.c4-head');
    const SP = 18;                                                         // Ausbreit-Winkel
    const wing = s => [{transform:'none'}, {transform:`rotate(${s * 2}deg)`, offset:.08}, {transform:`rotate(${-s * (SP + 1.5)}deg)`, offset:.26, easing:'ease-in-out'},
      {transform:`rotate(${-s * (SP - 1)}deg)`, offset:.36}, {transform:`rotate(${-s * SP}deg)`, offset:.5}, {transform:`rotate(${-s * (SP - .5)}deg)`, offset:.58}, {transform:'none', offset:.88}, {transform:'none'}];
    an(wL, sx, sy, wing(1), {duration:D, composite:'add'}); an(wR, 124 - sx, sy, wing(-1), {duration:D, composite:'add'});
    if(fig) an(fig, 62, 157, [{transform:'none'}, {transform:'translateY(.6px)', offset:.08}, {transform:'translateY(-2.2px)', offset:.28}, {transform:'translateY(-2px)', offset:.58}, {transform:'none', offset:.88}, {transform:'none'}], D);
    if(hd) an(hd, 62, 72, [{transform:'none'}, {transform:'rotate(0deg) translateY(-.6px)', offset:.3}, {transform:'rotate(0deg) translateY(-.6px)', offset:.58}, {transform:'none', offset:.85}, {transform:'none'}], D);
    if(halo){ an(halo, 62, 47, [{transform:'none', filter:'none'}, {transform:'scale(1.09)', filter:'brightness(1.25) drop-shadow(0 0 2.5px #fff2b0)', offset:.3}, {transform:'scale(1.07)', filter:'brightness(1.15) drop-shadow(0 0 2px #fff2b0)', offset:.6}, {transform:'none', filter:'none', offset:.9}, {transform:'none', filter:'none'}], D); }
    /* Feder: äußere Handschwinge des linken Flügels (in ausgebreiteter Stellung) */
    const i = 5, u = .12 + .88 * i / 10, a = 96 + 70 * i / 10, L = 44, [bx, by] = C4.bez(u);
    let P = [bx + Math.cos(a * D2R) * L * .72, by + Math.sin(a * D2R) * L * .72]; P = [sx + (P[0] - sx) * .88, sy + (P[1] - sy) * .88]; P = rot(P, [sx, sy], -SP);
    const r0 = a + 90 - SP, [x0, y0] = P;
    const g = add(h, `<g data-a="1" opacity="0"><g transform="scale(1.35)">${C4.feather(false)}</g><g class="c4i-fw" opacity="0" transform="scale(1.35)"><path d="${C4.leaf(0, 0, -90, 15, 3.4)}" fill="#fffbe0" style="filter:drop-shadow(0 0 1.6px #fff2b0)"/></g></g>`);
    if(g){ const f = g.firstChild, fw = g.querySelector('.c4i-fw');
      const path = [[.3, 0, 0, 0], [.36, -.4, 1.2, 8], [.46, -6, 11, -18], [.57, 2, 22, 22], [.68, -5, 33, -14], [.78, 1, 42, 12], [.86, -2, 48, -4]];
      go(f, [{transform:T(x0, y0, r0), offset:0}, ...path.map(([t, dx, dy, dr], k) => ({transform:T(x0 + dx, y0 + dy, r0 + dr + (k ? 30 * (t - .3) / .56 : 0)), offset:t})),
        {transform:T(x0 - 2, y0 + 50, r0 + 25, 1.25), offset:.9}, {transform:T(x0 - 2, y0 + 50, r0 + 25, 1.25)}], D, {easing:'linear'});
      /* Einblenden der Feder ganz am Anfang des Lösens (0,30 → 0,32), Glühen ab 0,7, zerfällt 0,8–0,88 */
      f.setAttribute('opacity', '1');
      f.animate([{opacity:0}, {opacity:0, offset:.3}, {opacity:1, offset:.32}, {opacity:1, offset:.8}, {opacity:0, offset:.9}, {opacity:0}], {duration:D, composite:'replace'});
      go(fw, [{opacity:0}, {opacity:0, offset:.66}, {opacity:1, offset:.79}, {opacity:1, offset:.84}, {opacity:0, offset:.9}, {opacity:0}], D);
      a3Kill(g, D + 100);
      const end = [x0 - 2 + 0, y0 + 48];
      glints(h, end[0], end[1] - 4, 9, D, .78, {dist:16, spread:200, dur:.22, rise:6, jit:.07});
    }
    a3Later(h, D * .26, () => glints(h, 62, 26, 5, D, 0, {dist:12, spread:160, dur:.24, k:.9}));
    return 'celLight'; };

  /* ================= Licht B: zeichnet mit dem Stab ein Sternbild in die Luft ================= */
  const LB = h => {
    const st = a3Q(h, '.c4-staff'), arm = a3Q(h, '.c4-armL'); if(!st || !arm) return null;
    const D = 2900, S = [52, 82], H = [36.4, 104.4], TIP = [34, 19], halo = a3Q(h, '.c4-halo'), sg = a3Q(h, '.c4-sglow'), cr = a3Q(h, '.c4-crys');
    /* Stellung = [Armwinkel φ um die Schulter, Stabneigung δ um die Hand]; Spitze = S + Rφ(H−S) + Rδ(TIP−H) */
    const tipAt = (ph, de) => { const hh = rot(H, S, ph); const t = rot(TIP, H, de); return [hh[0] + t[0] - H[0], hh[1] + t[1] - H[1]]; };
    const tf = (ph, de) => `rotate(${ph}deg) translate(${(H[0] - S[0]).toFixed(2)}px,${(H[1] - S[1]).toFixed(2)}px) rotate(${(de - ph).toFixed(2)}deg) translate(${(S[0] - H[0]).toFixed(2)}px,${(S[1] - H[1]).toFixed(2)}px)`;
    /* Kassiopeia-W, von links nach rechts gezeichnet */
    const N = [[2, -33], [24, -26], [6, -19], [26, -12], [4, -5]];        // [φ, δ]: Stab nach links geneigt, Spitze über dem linken Flügel
    const tN = [.17, .3, .4, .5, .6];                                     // Zeitpunkte der Sterne
    const K = [[0, 0, 0], [.1, 6, -22], ...N.map(([p, d], k) => [tN[k], p, d]), [.66, 10, -4], [.78, 2, 0], [.9, 0, 0], [1, 0, 0]];
    const ease = k => (k >= 2 && k <= 6) ? 'linear' : 'ease-in-out';
    const tKf = f => K.map(([t, p, d], k) => ({transform:f(p, d), offset:t, easing:ease(k)}));
    an(arm, S[0], S[1], tKf((p) => `rotate(${p}deg) translate(0px,0px) rotate(0deg) translate(0px,0px)`), {duration:D});
    an(st, S[0], S[1], tKf(tf), {duration:D});
    if(sg) an(sg, 34, 20, [{transform:'none'}, {transform:'scale(1.5)', offset:.15}, {transform:'scale(1.3)', offset:.6}, {transform:'scale(1.7)', offset:.66}, {transform:'none', offset:.9}, {transform:'none'}], D);
    if(cr) go(cr, [{filter:'none'}, {filter:'brightness(1.4) drop-shadow(0 0 1.5px #fff6c8)', offset:.15}, {filter:'brightness(1.4) drop-shadow(0 0 1.5px #fff6c8)', offset:.62}, {filter:'none', offset:.9}, {filter:'none'}], D, {fill:'none'});
    if(halo) an(halo, 62, 47, [{transform:'rotate(0deg)', filter:'none'}, {transform:'rotate(20deg)', filter:'none', offset:.6}, {transform:'rotate(26deg) scale(1.05)', filter:'brightness(1.3) drop-shadow(0 0 2px #fff2b0)', offset:.68}, {transform:'rotate(48deg)', filter:'none', offset:.92}, {transform:'rotate(60deg)', filter:'none'}], {duration:D, easing:'linear'});
    /* Sternbild: Linien folgen exakt der Stabspitze (Stützpunkte aus derselben Interpolation) */
    const P = N.map(([p, d]) => tipAt(p, d));
    const seg = k => { let s = ''; for(let j = 0; j <= 8; j++){ const f = j / 8, [p0, d0] = N[k], [p1, d1] = N[k + 1], q = tipAt(p0 + (p1 - p0) * f, d0 + (d1 - d0) * f); s += (j ? ' L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2); } return s; };
    const lines = P.slice(0, -1).map((_, k) => `<path d="${seg(k)}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" stroke="#2a3a7a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".55"/><path class="c4i-ln" d="${seg(k)}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" stroke="#fff3b0" stroke-width="1.3" fill="none" stroke-linecap="round"/>`).join('');
    const stars = P.map(([x, y], k) => `<g data-a="1" opacity="0"><circle r="3.4" fill="#fff6c8" opacity=".35"/>${star4(k === 2 ? 4 : 3.3, '#fffbe8', '#4a3a7a')}</g>`).join('');
    const g = add(h, `<g class="c4i-lns">${lines}</g><g class="c4i-sts">${stars}</g>`);
    if(g){
      const ls = [...g.querySelectorAll('.c4i-lns path')], ss = [...g.querySelector('.c4i-sts').children];
      ls.forEach((e, j) => { const k = j >> 1, t0 = tN[k], t1 = tN[k + 1];
        go(e, [{strokeDashoffset:1}, {strokeDashoffset:1, offset:t0}, {strokeDashoffset:0, offset:t1, easing:'linear'}, {strokeDashoffset:0}], D, {easing:'linear'}); });
      ss.forEach((e, k) => { const [x, y] = P[k], t = tN[k];
        go(e, [{transform:T(x, y, 0, .2), opacity:0}, {transform:T(x, y, 0, .2), opacity:0, offset:t}, {transform:T(x, y, 25, 1.35), opacity:1, offset:t + .04}, {transform:T(x, y, 45, 1), opacity:1, offset:Math.min(.64, t + .1)},
          {transform:T(x, y, 60, 1.55), opacity:1, offset:.69}, {transform:T(x, y, 75, 1.1), opacity:1, offset:.78}, {transform:T(x, y, 90, .5), opacity:0, offset:.93}, {transform:T(x, y, 90, .5), opacity:0}], D, {easing:'ease-out'}); });
      const lg = g.querySelector('.c4i-lns');
      go(lg, [{opacity:1, filter:'none'}, {opacity:1, filter:'none', offset:.64}, {opacity:1, filter:'brightness(1.4) drop-shadow(0 0 1.6px #fff2b0)', offset:.69}, {opacity:.85, filter:'none', offset:.78}, {opacity:0, filter:'none', offset:.9}, {opacity:0, filter:'none'}], D);
      a3Kill(g, D + 100);
      P.forEach(([x, y], k) => glints(h, x, y, 2, D, .74 + k * .02, {dist:7, spread:300, dur:.18, rise:3, k:.8}));
    }
    return 'celLight'; };

  /* ================= Wrath A: kräftiger Flügelschlag, Glut wirbelt auf ================= */
  const WA = h => {
    const wL = a3Q(h, '.c4-wingL'), wR = a3Q(h, '.c4-wingR'); if(!wL || !wR) return null;
    const D = 2400, [sx, sy] = C4.S, fig = a3Q(h, '.c4-fig'), sfl = a3Q(h, '.c4-sfl'), hfl = a3Q(h, '.c4-hfl'), hd = a3Q(h, '.c4-head');
    /* ausholen (Flügel hoch/zusammen) → Schlag nach unten/außen → nachfedern */
    const wing = s => [{transform:'none'}, {transform:`rotate(${s * 9}deg)`, offset:.2, easing:'cubic-bezier(.5,0,.9,.6)'}, {transform:`rotate(${-s * 17}deg)`, offset:.31, easing:'ease-out'},
      {transform:`rotate(${-s * 13}deg)`, offset:.4}, {transform:`rotate(${s * 2}deg)`, offset:.6}, {transform:`rotate(${-s * 1}deg)`, offset:.74}, {transform:'none', offset:.88}, {transform:'none'}];
    an(wL, sx, sy, wing(1), {duration:D, composite:'add'}); an(wR, 124 - sx, sy, wing(-1), {duration:D, composite:'add'});
    if(fig) an(fig, 62, 157, [{transform:'none'}, {transform:'translateY(1.6px)', offset:.2, easing:'ease-in'}, {transform:'translateY(-4.5px)', offset:.36, easing:'ease-out'}, {transform:'translateY(-4px)', offset:.46, easing:'ease-in-out'}, {transform:'translateY(.6px)', offset:.7}, {transform:'none', offset:.84}, {transform:'none'}], D);
    if(hd) an(hd, 62, 72, [{transform:'none'}, {transform:'rotate(0deg) translateY(.8px)', offset:.2}, {transform:'rotate(0deg) translateY(-.8px)', offset:.36}, {transform:'none', offset:.7}, {transform:'none'}], D);
    [sfl, hfl].forEach(e => e && go(e, [{transform:'none'}, {transform:'none', offset:.22}, {transform:'scale(1.18,1.4) skewX(6deg)', offset:.34}, {transform:'scale(1.05,1.1)', offset:.55}, {transform:'none', offset:.8}, {transform:'none'}], D, {composite:'add', fill:'none'}));
    /* Windstoß: Glut wird unter den Flügeln aufgewirbelt und steigt in Spiralen hoch */
    const n = 16, pts = [...Array(n)].map((_, i) => { const side = i % 2 ? 1 : -1, x = 62 + side * (22 + rnd(i, 1) * 34), y = 128 + rnd(i, 2) * 30; return [x, y, side]; });
    const g = add(h, pts.map(([x, y], i) => `<g data-a="1" opacity="0"><circle r="${(1.1 + rnd(i, 3) * .9).toFixed(1)}" fill="${i % 3 ? '#ff8a2a' : '#ffd25a'}" stroke="#3a0a06" stroke-width=".5"/><circle r="${(2.4 + rnd(i, 3)).toFixed(1)}" fill="#ff5a1a" opacity=".3"/></g>`).join(''));
    if(g){ [...g.children].forEach((e, i) => { const [x, y, sd] = pts[i], b = .3 + rnd(i, 4) * .1, du = .42 + rnd(i, 5) * .2, up = 50 + rnd(i, 6) * 40, sw = 5 + rnd(i, 7) * 7;
        const kf = [0, .2, .4, .6, .8, 1].map(f => ({transform:T(x + sd * (f * 14) + Math.sin(f * 6 + i) * sw * f, y - up * (1 - (1 - f) * (1 - f)), 0, 1 - f * .5), opacity:f === 0 ? 0 : f < .15 ? 1 : f > .7 ? (1 - f) / .3 : 1, offset:f}));
        kf[1].opacity = 1;
        go(e, kf, D * du, {delay:D * b, easing:'linear', fill:'both'}); });
      a3Kill(g, D + 100); }
    /* Staub-/Glutring am Boden beim Schlag */
    const r = add(h, `<ellipse data-a="1" cx="0" cy="0" rx="20" ry="4" fill="none" stroke="#ff6a1a" stroke-width="1.6" opacity="0"/>`);
    if(r){ go(r.firstChild, [{transform:T(62, 157, 0, .5), opacity:0}, {transform:T(62, 157, 0, .5), opacity:0, offset:.3}, {transform:T(62, 157, 0, .9), opacity:.7, offset:.36}, {transform:T(62, 157, 0, 2.2), opacity:0, offset:.6}, {transform:T(62, 157, 0, 2.2), opacity:0}], D, {easing:'ease-out'}); a3Kill(r, D + 100); }
    return 'celEmber'; };

  /* ================= Wrath B: Runenwelle, Faust mit Flammen, Augen glühen, Stabfeuer lodert ================= */
  const WB = h => {
    const armR = a3Q(h, '.c4-armR'); if(!armR) return null;
    const D = 2700, rn = a3Q(h, '.c4-runes'), sfl = a3Q(h, '.c4-sfl'), hfl = a3Q(h, '.c4-hfl'), eyes = QA(h, '.c4-eglow'), sh = a3Q(h, '.c4-shead > circle'), hd = a3Q(h, '.c4-head');
    const hand = [...armR.children].find(e => e.tagName === 'path' && /Skin/.test(e.getAttribute('fill') || ''));
    const skin = hand ? hand.getAttribute('fill') : '#ecc8b8', ff = (a3Q(h, '.c4-hfl path') || {getAttribute:() => '#ff7a1a'}).getAttribute('fill');
    /* 1) Runenwelle von unten nach oben (0–0,4) */
    if(rn){ const gl = [...rn.children], ys = gl.map(e => +((e.getAttribute('transform') || '').match(/translate\([\d.]+ ([\d.]+)/) || [0, 0])[1]);
      const y0 = Math.max(...ys), y1 = Math.min(...ys);
      gl.forEach((e, i) => { const t = .03 + (y0 - ys[i]) / (y0 - y1 || 1) * .2;
        go(e, [{filter:'none'}, {filter:'none', offset:t}, {filter:'brightness(2.4) drop-shadow(0 0 1.8px #ff3a1a)', offset:t + .06}, {filter:'brightness(1.5) drop-shadow(0 0 1px #ff3a1a)', offset:t + .16}, {filter:'brightness(1.8) drop-shadow(0 0 1.6px #ff3a1a)', offset:.5}, {filter:'none', offset:.86}, {filter:'none'}], D, {fill:'none'}); });
      /* Glutband läuft mit der Welle hoch */
      const b = add(h, `<g data-a="1" opacity="0"><path d="M-18 0 Q0 -3 18 0" stroke="#ff5a1a" stroke-width="3" fill="none" stroke-linecap="round" opacity=".45" style="filter:blur(1px)"/><path d="M-16 0 Q0 -2.4 16 0" stroke="#ffb03a" stroke-width=".9" fill="none" stroke-linecap="round"/></g>`, '.c4-robe');
      if(b){ go(b.firstChild, [{transform:T(62, y0 + 12, 0, 1.5), opacity:0}, {transform:T(62, y0 + 6, 0, 1.4), opacity:.8, offset:.05}, {transform:T(62, y1 - 8, 0, 1), opacity:.7, offset:.26}, {transform:T(62, y1 - 16, 0, .8), opacity:0, offset:.32}, {transform:T(62, y1 - 16, 0, .8), opacity:0}], D, {easing:'linear'}); a3Kill(b, D + 100); }
    }
    /* 2) Arm zieht an, Hand ballt sich (0,3–0,36), zittert, öffnet sich wieder (0,74–0,8) */
    an(armR, 74, 80, [{transform:'none'}, {transform:'none', offset:.26}, {transform:'rotate(6deg) translate(-1px,0px)', offset:.34, easing:'ease-out'}, {transform:'rotate(5deg) translate(-1px,0px)', offset:.42},
      {transform:'rotate(5.6deg) translate(-1px,0px)', offset:.46}, {transform:'rotate(5deg) translate(-1px,0px)', offset:.5}, {transform:'rotate(5.6deg) translate(-1px,0px)', offset:.54}, {transform:'rotate(5deg) translate(-1px,0px)', offset:.7}, {transform:'none', offset:.86}, {transform:'none'}], D);
    const fist = `<g class="c4i-fist" opacity="0"><path d="M91.2 89.6 Q90.4 84.6 94 83.2 Q98.4 81.6 101.6 83.8 Q103.4 86.6 101.8 89.6 Q99.8 92.4 96.2 92.2 Q92.4 92.2 91.2 89.6Z" fill="${skin}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M95.2 83.4 Q96 85.6 95.2 87.6 M98.4 83 Q99.2 85.4 98.6 87.4" stroke="#8a5a4a" stroke-width=".7" fill="none" stroke-linecap="round"/><path d="M91.8 87.6 Q95.4 89.8 100.2 88.4" stroke="${OL}" stroke-width=".9" fill="none" stroke-linecap="round"/>
      <path d="M93.6 84.2 Q95.4 83 97.4 83.4" stroke="#fff2e0" stroke-width=".6" fill="none" opacity=".6" stroke-linecap="round"/></g>
      <g class="c4i-ftg">${[[-5, 1.4, 9, -1.8], [4.8, 1.8, 8, 1.6], [0, -1, 10, .3]].map(([x, y, hh, l], i) => `<g transform="translate(${96 + x} ${84 + y})"><path data-a="1" d="${C4.tongue(hh, 4.6, l)}" fill="${ff}" stroke="${OL}" stroke-width=".9" stroke-linejoin="round" opacity="0"/></g>`).join('')}</g>`;
    const g = add(h, fist, '.c4-armR');
    if(g){ const fs = g.querySelector('.c4i-fist'), tg = [...g.querySelectorAll('.c4i-ftg path')];
      go(fs, [{opacity:0}, {opacity:0, offset:.3}, {opacity:1, offset:.34}, {opacity:1, offset:.74}, {opacity:0, offset:.79}, {opacity:0}], D, {easing:'linear'});
      tg.forEach((e, i) => { e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 100%'; const b = .36 + i * .025;
        go(e, [{transform:'scale(.2,.1)', opacity:0}, {transform:'scale(.2,.1)', opacity:0, offset:b}, {transform:'scale(1,1.15)', opacity:1, offset:b + .06}, {transform:`scale(.9,.8) skewX(${i % 2 ? 6 : -6}deg)`, opacity:1, offset:b + .14},
          {transform:'scale(1.05,1.1)', opacity:1, offset:b + .22}, {transform:`scale(.85,.85) skewX(${i % 2 ? -5 : 5}deg)`, opacity:1, offset:.66}, {transform:'scale(.3,.2)', opacity:0, offset:.78}, {transform:'scale(.3,.2)', opacity:0}], D); });
      a3Kill(g, D + 100); }
    if(hand) go(hand, [{opacity:1}, {opacity:1, offset:.3}, {opacity:0, offset:.34}, {opacity:0, offset:.74}, {opacity:1, offset:.79}, {opacity:1}], D, {easing:'linear', fill:'none'});
    /* Hand-Flamme: duckt sich beim Ballen, schießt dann über der Faust hoch */
    if(hfl) go(hfl, [{transform:'none'}, {transform:'none', offset:.28}, {transform:'scale(.6,.5)', offset:.34}, {transform:'scale(1.2,1.5)', offset:.42}, {transform:'scale(1.1,1.3)', offset:.66}, {transform:'none', offset:.84}, {transform:'none'}], D, {composite:'add', fill:'none'});
    /* 3) Augen glühen auf (0,4), Stabfeuer lodert hoch (0,42–0,7) */
    eyes.forEach(e => { const cx = +e.getAttribute('cx'), cy = +e.getAttribute('cy');
      an(e, cx, cy, [{transform:'none', opacity:.7}, {transform:'none', opacity:.7, offset:.36}, {transform:'scale(1.25)', opacity:1, offset:.42}, {transform:'scale(1.15)', opacity:1, offset:.7}, {transform:'none', opacity:.7, offset:.88}, {transform:'none', opacity:.7}], D); });
    const fl = add(h, [[56.4, 58.4], [67.6, 58.4]].map(([x, y]) => `<g data-a="1" opacity="0"><path d="M-3.6 0 Q0 -.7 3.6 0 Q0 .7 -3.6 0Z" fill="#ffc890"/></g>`).join(''), '.c4-head');
    if(fl){ [...fl.children].forEach((e, i) => { const x = i ? 67.6 : 56.4, y = 58.4;
        go(e, [{transform:T(x, y, 0, .2), opacity:0}, {transform:T(x, y, 0, .2), opacity:0, offset:.38}, {transform:T(x, y, i ? 8 : -8, 1.1), opacity:.8, offset:.43}, {transform:T(x, y, i ? 8 : -8, .7), opacity:.4, offset:.56}, {transform:T(x, y, 0, .2), opacity:0, offset:.7}, {transform:T(x, y, 0, .2), opacity:0}], D); });
      a3Kill(fl, D + 100); }
    if(hd) an(hd, 62, 72, [{transform:'none'}, {transform:'none', offset:.3}, {transform:'rotate(-2deg) translateY(.8px)', offset:.4}, {transform:'rotate(-2deg) translateY(.8px)', offset:.7}, {transform:'none', offset:.88}, {transform:'none'}], D);
    if(sfl) go(sfl, [{transform:'none'}, {transform:'none', offset:.4}, {transform:'scale(1.25,1.9)', offset:.48}, {transform:'scale(1.1,1.55) skewX(-5deg)', offset:.56}, {transform:'scale(1.2,1.75) skewX(4deg)', offset:.64}, {transform:'none', offset:.84}, {transform:'none'}], D, {composite:'add', fill:'none'});
    if(sh) an(sh, 34, 22, [{transform:'none'}, {transform:'none', offset:.4}, {transform:'scale(1.6)', offset:.5}, {transform:'scale(1.4)', offset:.66}, {transform:'none', offset:.86}, {transform:'none'}], D);
    glints(h, 34, 4, 6, D, .46, {col:['#ff8a2a', '#ffd25a', '#ff5a1a'], st:'#4a0a06', dist:14, spread:90, dur:.3, rise:8, k:.8, jit:.12});
    glints(h, 96, 78, 4, D, .4, {col:['#ff8a2a', '#ffd25a'], st:'#4a0a06', dist:12, spread:100, dur:.28, rise:6, k:.7, jit:.1});
    return 'celEmber'; };

  return {LA, LB, WA, WB};
})();
/* Abwechselnd A/B je Form (nie zweimal dieselbe Variante hintereinander) */
IDLE.celestial = function(h){ const W = m2Wrath(h), k = W ? '_c4iW' : '_c4iL'; h[k] = !h[k]; return C4I[(W ? 'W' : 'L') + (h[k] ? 'A' : 'B')](h); };
