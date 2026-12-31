/* ===== Helden-Modelle 6 (ENTWURF 22.12., noch nicht eingehaengt): Zeichen- und Gelenkhelfer =====
   Aufbau: jede Figur ist eine flache Gelenkfigur. Alle Teile (<g data-hp="name">) liegen in fester Zeichenreihenfolge nebeneinander, die Lage jedes Teils
   rechnet solve() aus wenigen Steuerwerten (Huefte, Rumpf, Kopf, Handziele, Fussziele). bake() tastet das ab und liefert fertige transform/opacity-Keyframes.
   Dadurch: Fuesse und abgestellte Waffen stehen wirklich fest, Haende bleiben am Griff, Stoff laeuft gedaempft nach (Feder), Ansatz und Reihenfolge stimmen immer.
   Grundbewegung = erzeugtes CSS (laeuft ueberall, auch in Portraets), Ruhe/Tod/Wandel = WAAPI. Beschreibung: README.md in diesem Ordner. */
const HR6 = (() => {   // der Name HR ist im Spiel schon vergeben
  const OL = '#140b12', R = Math.PI / 180, rn = v => (v = +v) < 0 ? -Math.round(-v * 100) / 100 : Math.round(v * 100) / 100, n = v => String(rn(v)), /* 26.12.: wie toFixed(2), neunmal so schnell */ still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- Zeichnen ---------- */
  let cnt = 0, pre = 'hr'; const uid = () => pre + (cnt++).toString(36), scope = p => { pre = p; cnt = 0; };
  const mix = (a, b, t) => { const p = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lt = (c, t = .25) => mix(c, '#ffffff', t), dk = (c, t = .3) => mix(c, '#0c0612', t);
  const F = (d, c, op = 1) => `<path d="${d}" fill="${c}"${op < 1 ? ` fill-opacity="${op}"` : ''}/>`;   // nie opacity: das kostet je Flaeche eine eigene Ebene beim Neuzeichnen
  const P = (d, c, sw = 1.6, ol = OL) => `<path d="${d}" fill="${c}" stroke="${ol}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const L = (d, c, w = 1.2, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` stroke-opacity="${op}"` : ''}/>`;
  const C = (x, y, r, c, sw = 0) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}"${sw ? ` stroke="${OL}" stroke-width="${sw}"` : ''}/>`;
  const EL = (x, y, rx, ry, c, sw = 0, x2 = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${c}"${sw ? ` stroke="${OL}" stroke-width="${sw}"` : ''}${x2}/>`;
  const sd = (d, op = .26) => F(d, '#08020e', op), hl = (d, w = 1.2, op = .28) => L(d, '#fff', w, op);
  const at = (x, y, r, s, b) => `<g transform="translate(${n(x)} ${n(y)})${r ? ` rotate(${n(r)})` : ''}${s === 1 ? '' : ` scale(${Array.isArray(s) ? s.map(n).join(' ') : n(s)})`}">${b}</g>`;
  const grad = (id, st, v = 1, rad = 0) => (rad ? `<radialGradient id="${id}">` : `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}">`) + st.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('') + (rad ? '</radialGradient>' : '</linearGradient>');
  /* Form mit beschnittener Innenzeichnung, Kontur zuletzt; line = andere (offene) Konturlinie */
  const form = (d, fill, inner = '', sw = 2.3, line) => { const id = uid(); return (inner ? `<clipPath id="${id}"><path d="${d}"/></clipPath>` : '') + `<path d="${d}" fill="${fill}"/>` + (inner ? `<g clip-path="url(#${id})">${inner}</g>` : '') +
    (sw ? `<path d="${line || d}" fill="none" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>` : ''); };
  /* Gliedabschnitt A->B mit Radien ra/rb und Bauch bl: Ende B rund mit Kontur. join = 1: Ansatz A ist nur Flaeche (runde Kappe ohne Linie) und deckt das Ende des Vorgaengers
     -> Gelenk ohne Trennkante, aussen bleibt die Rundung des Vorgaengers als Umriss stehen. in(o) bekommt Punkt(t, seite -1..1) fuer Schatten und Zeichnung. */
  const seg = (A, B, ra, rb, fill, o = {}) => { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], v = [-u[1], u[0]], bl = o.bulge == null ? 1.08 : o.bulge, bs = o.bow || 0;
    const pt = (t, s) => { const w = t < 0 ? ra : t > 1 ? rb : ra + (rb - ra) * t, m = 4 * t * (1 - t), ww = w * (1 + (bl - 1) * m), b = bs * m; return [A[0] + dx * t + v[0] * (ww * s + b), A[1] + dy * t + v[1] * (ww * s + b)]; }, q = (t, s) => pt(t, s).map(n).join(' ');
    const ctl = s => { const a = pt(0, s), m = pt(.5, s), b = pt(1, s); return [2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2].map(n).join(' '); }, r0 = o.join ? Math.max(.4, ra - .9) : ra;
    const a0 = o.join ? [1, -1].map(s => [A[0] + v[0] * r0 * s, A[1] + v[1] * r0 * s].map(n).join(' ')) : [q(0, 1), q(0, -1)];
    const full = `M${a0[1]} ${o.join ? 'L' + q(0, -1) : ''} Q${ctl(-1)} ${q(1, -1)} A${n(rb)} ${n(rb)} 0 0 1 ${q(1, 1)} Q${ctl(1)} ${q(0, 1)} ${o.join ? 'L' + a0[0] : ''} A${n(r0)} ${n(r0)} 0 0 1 ${a0[1]}Z`;
    const open = `M${q(0, -1)} Q${ctl(-1)} ${q(1, -1)} A${n(rb)} ${n(rb)} 0 0 1 ${q(1, 1)} Q${ctl(1)} ${q(0, 1)}`;
    const side = (s, k) => `M${q(-.4, s)} L${q(0, s)} Q${ctl(s)} ${q(1, s)} L${q(1.4, s)} L${q(1.4, s * k)} L${q(1, s * k)} L${q(0, s * k)} L${q(-.4, s * k)}Z`;
    return form(full, fill, (o.sh !== 0 ? sd(side(o.sh || 1, .25), o.so || .26) : '') + (o.in ? o.in(q, pt) : ''), o.sw || 2.3, o.join ? open : full); };
  /* Tentakel als Kette aus k Abschnitten entlang einer Bezierkurve. Liefert [{p:[x,y], svg}], Drehpunkt = Ansatz jedes Abschnitts. */
  const tent = (pts, w0, w1, k, c, o = {}) => { const [a, b, e, d] = pts, bz = t => { const u = 1 - t; return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * e[i] + t * t * t * d[i]); };
    const nm = t => { const p = bz(Math.max(0, t - .01)), q = bz(Math.min(1, t + .01)), x = q[0] - p[0], y = q[1] - p[1], l = Math.hypot(x, y) || 1; return [-y / l, x / l]; }, w = t => w0 + (w1 - w0) * Math.pow(t, .85), s0 = o.side || 1, st = o.steps || 4, sw = o.sw || 1.7;
    const pt = (t, s) => { const p = bz(t), q = nm(t), r = w(t) * s; return [p[0] + q[0] * r, p[1] + q[1] * r].map(n).join(' '); }, out = [];
    for(let i = 0; i < k; i++){ const t0 = i / k, t1 = (i + 1) / k, ts = [...Array(st + 1)].map((_, j) => t0 + (t1 - t0) * j / st), rA = i ? Math.max(.3, w(t0) - sw * .42) : w(t0), rB = w(t1), p0 = bz(t0), q0 = nm(t0), last = i === k - 1;
      const cap = s => [p0[0] + q0[0] * rA * s, p0[1] + q0[1] * rA * s].map(n).join(' '), up = ts.map(t => pt(t, -1)), dn = ts.slice().reverse().map(t => pt(t, 1));
      const open = `M${up.join(' L')} A${n(rB)} ${n(rB)} 0 0 1 ${dn.join(' L')}`, full = `M${cap(-1)} L${up.join(' L')} A${n(rB)} ${n(rB)} 0 0 1 ${dn.join(' L')} L${cap(1)} A${n(rA)} ${n(rA)} 0 0 1 ${cap(-1)}Z`;
      /* Schatten- und Lichtstreifen genau bis zur Kante (kein clipPath noetig: die Kontur deckt den Rand) */
      const ex = i ? [Math.max(0, t0 - .5 * rA / (len(a, b) + len(b, e) + len(e, d))), ...ts] : ts, rv = ex.slice().reverse(), belly = `M${ex.map(t => pt(t, s0 * .96)).join(' L')} L${rv.map(t => pt(t, s0 * .32)).join(' L')}Z`, back = `M${ex.map(t => pt(t, -s0 * .96)).join(' L')} L${rv.map(t => pt(t, -s0 * .5)).join(' L')}Z`;
      let cups = ''; if(o.cups){ const m = o.cups; for(let j = 0; j < m; j++){ const t = t0 + (t1 - t0) * (j + (i ? .4 : .7)) / m; if(t > .93) break; const p = bz(t), q = nm(t), r = w(t); if(r < 1) continue; cups += `<circle cx="${n(p[0] + q[0] * s0 * r * .66)}" cy="${n(p[1] + q[1] * s0 * r * .66)}" r="${n(r * .3)}" fill="${o.cup || '#e8b8d0'}" stroke="${o.cupS || '#4a1a4a'}" stroke-width=".6"/>`; } }
      out.push({p:p0, svg:F(full, c) + F(belly, o.belly || dk(c, .35), .75) + F(back, o.top || lt(c, .22), .5) + cups + L(open, OL, sw) + (last && o.glow ? `<circle cx="${n(d[0])}" cy="${n(d[1])}" r="${n(w1 + 1.6)}" fill="${o.glow}" fill-opacity=".35"/><circle cx="${n(d[0])}" cy="${n(d[1])}" r="${n(w1 * .8)}" fill="${o.glow}"/>` : '')}); }
    return out; };
  /* ---------- Rechnen ---------- */
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / R, rot = (p, a) => { const c = Math.cos(a * R), s = Math.sin(a * R); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /* Punkt q (Ruhelage) mit einem Teil T = {p:Drehpunkt Ruhe, P:Drehpunkt jetzt, a, sx, sy} mitfuehren */
  const on = (T, q) => { const d = sub(q, T.p); return add(T.P, rot([d[0] * (T.sx || 1), d[1] * (T.sy || 1)], T.a || 0)); };
  /* Zwei-Glied-Kette S-K-W auf Ziel T; Beugeseite wie in Ruhe (f = -1 dreht sie um) */
  const ik = (S0, K0, W0, S, T, f = 1) => { const a = len(S0, K0), b = len(K0, W0); let d = len(S, T); const m = Math.min(a + b - .05, Math.max(Math.abs(a - b) + .5, d)), dir = ang(S, T);
    const s = Math.sign((W0[0] - S0[0]) * (K0[1] - S0[1]) - (W0[1] - S0[1]) * (K0[0] - S0[0])) * f || 1, A = Math.acos((a * a + m * m - b * b) / (2 * a * m)) / R, K = add(S, rot([a, 0], dir + s * A)), W = add(S, rot([m, 0], dir));
    return {K, W, a1:ang(S, K) - ang(S0, K0), a2:ang(K, W) - ang(K0, W0)}; };
  /* Natuerlicher Ellbogen (Regel 1h): in solve() nach body() (und nach turn/lift) arms(T, J) rufen, dazu arms:1 an der Figur. Setzt armR/foreR und armL/foreL neu, die Haende bleiben, wo sie sind; bfr/bfl werden nicht mehr gebraucht.
     Die Seite folgt stufenlos aus der Lage der Hand zur Schulter (Winkel w: 0 = haengt, 90 = waagerecht nach aussen, 180 = oben): Hand innen, vorn oder unten -> Ellbogen aussen; Hand aussen oder oben -> Ellbogen darunter, Faust steht darueber.
     Dazwischen dreht sich der Ellbogen um die Achse Schulter-Hand am Betrachter vorbei, Oberarm und Elle erscheinen kurz verkuerzt; nichts klappt um. Liegt die Hand naeher an der Schulter, als ein Ellbogen beugen kann (rund 140 Grad), zeigt der Arm zum Betrachter und der Ellbogen haengt herab.
     o.vR / o.vL 0..1 (stufenlos, mindestens 70 ms) hebt den Ellbogen waagerecht zur Seite, z. B. fuer einen Haken; 0..-1 schiebt ihn waagerecht nach innen vor den Koerper (Ellbogenstoss). o.R / o.L = {lo:unterer Wechsel (R 65, L 20: der ferne Arm greift nach vorn), hi:oberer Wechsel (190), u:Richtung des haengenden Oberarms (0)}. Die Ruhehaltung bleibt genau wie gezeichnet. Fuer Teile, die mit der Elle drehen, elle(T, 'R') statt T.foreR.a nehmen (die Verkuerzung verteilt den Winkel auf Drehung und Scherung). */
  const shrink = (th, be, s) => { const x = be * R, m = s - 1, c = Math.cos(x), q = Math.sin(x), A = 1 + m * c * c, B = m * c * q, E = 1 + m * q * q, f = Math.atan2(B, A), co = Math.cos(f), si = Math.sin(f), r = B * co + E * si, sy = E * co - B * si; return {a:th + f / R, sx:Math.hypot(A, B), sy, k:Math.atan2(r, sy) / R}; };
  const elle = (T, s) => { const f = T['fore' + s]; return f.t == null ? f.a : f.t; };
  const elbow = (S, W, a, b, r, out, o) => { const dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || .01, D = Math.sqrt(a * a + b * b - 1.532 * a * b), d3 = Math.min(a + b - .01, Math.max(d, D)), al = (a * a + d3 * d3 - b * b) / (2 * d3), h = Math.sqrt(Math.max(0, a * a - al * al));
    const lo = o.lo == null ? (out < 0 ? 65 : 20) : o.lo, hi = o.hi == null ? 190 : o.hi, w = (((ang(S, W) - 90 - r) * -out - lo) % 360 + 360) % 360, y = hi - lo, c0 = w < y ? -Math.sin(w / y * Math.PI) : Math.sin((w - y) / (360 - y) * Math.PI), c = Math.max(-1, Math.min(1, c0 * 1.5)), near = Math.max(0, 1 - d / D / 1.7) * 1.25;      // c > 0: Ellbogen aussen, c < 0: Ellbogen unter der Hand
    const ex = dx / d, ey = dy / d, q = Math.min(1, d / D), z = Math.sqrt(1 - q * q), u = [ex * q, ey * q, z], P0 = rot([1, 0], 90 + r - out * (o.u == null ? 20 : o.u)), n = [ey * out, -ex * out], vv = Math.max(-1, Math.min(1, o.v || 0)), V = 3 * Math.abs(vv), PS = rot([1, 0], 90 + r - out * 85 * (vv < 0 ? -1 : 1)), v = [n[0] * c * q + P0[0] * near * 2 + PS[0] * V, n[1] * c * q + P0[1] * near * 2 + PS[1] * V, -.8 * (1 - c * c * q * q)], g = v[0] * u[0] + v[1] * u[1] + v[2] * u[2], p = [v[0] - g * u[0], v[1] - g * u[1], v[2] - g * u[2]], l = Math.hypot(...p) || 1;
    return [S[0] + u[0] * al + h * p[0] / l, S[1] + u[1] * al + h * p[1] / l]; };
  /* Zeigt ein Abschnitt zum Betrachter, bleibt er mindestens gut halb so lang: dann ist er eine runde Kugel (Schulter, Faust davor), nie eine flache Scheibe. Der Rest steckt unter Elle bzw. Hand */
  const limb = (T, s, J, S, K, W) => { const S0 = J['sh' + s], K0 = J['el' + s], W0 = J['ha' + s], b1 = ang(S0, K0), b2 = ang(K0, W0), s1 = Math.max(.56, len(S, K) / len(S0, K0)), s2 = Math.max(.5, len(K, W) / len(K0, W0)), t1 = ang(S, K) - b1, t2 = ang(K, W) - b2, A = T['arm' + s], F = T['fore' + s];
    T['arm' + s] = {p:S0, P:S, a:t1, ...(A.op != null ? {op:A.op} : {}), ...(Math.abs(s1 - 1) > .004 ? shrink(t1, b1, s1) : {})}; T['fore' + s] = {p:K0, P:K, a:t2, ...(F.op != null ? {op:F.op} : {}), ...(Math.abs(s2 - 1) > .004 ? shrink(t2, b2, s2) : {}), t:t2}; };
  /* Laufzeit-Bremse dazu: wechselt der Ellbogen die Seite, waehrend die Hand schnell nah an der Schulter vorbeigeht, laeuft er in mindestens 70 ms hinueber (570 Einheiten je s plus Handweg). key = beliebiges Objekt je Figur (Merker), dt in s. Laeuft in frames() und in HATK.step() fuer Figuren mit arms:1 */
  const TM = new WeakMap(), tame = (fig, T, key, dt) => { const J = fig.J; if(!fig.arms || !J || !key) return T; let st = TM.get(key); if(!st || st.f !== fig) TM.set(key, st = {f:fig}); for(const s of ['R', 'L']){ const A = T['arm' + s], F = T['fore' + s], H = T['hand' + s]; if(!A || !F || !H || !J['sh' + s]) continue; const S = A.P, W = H.P, w = sub(W, S), p = st[s]; let k = sub(F.P, S);
      if(p){ const m = dt * 570 + len(w, p.w), d = len(k, p.k); if(d > m && d > .5){ const a = len(J['sh' + s], J['el' + s]), b = len(J['el' + s], J['ha' + s]); k = [p.k[0] + (k[0] - p.k[0]) * m / d, p.k[1] + (k[1] - p.k[1]) * m / d]; for(let i = 0; i < 4; i++){ const l = Math.hypot(k[0], k[1]); if(l > a) k = [k[0] * a / l, k[1] * a / l]; const e = len(k, w); if(e > b) k = [w[0] + (k[0] - w[0]) * b / e, w[1] + (k[1] - w[1]) * b / e]; } limb(T, s, J, S, add(S, k), W); } }
      st[s] = {k, w}; } if(fig.fix) fig.fix(T); return T; };      // fig.fix: Figur zieht nach, was an der Elle haengt (Griff des Schmiedehammers)
  const arms = (T, J, o = {}) => { for(const s of ['R', 'L']){ const A = T['arm' + s], H = T['hand' + s]; if(!A || !T['fore' + s] || !J['sh' + s] || !J['ha' + s]) continue; const out = s === 'R' ? -1 : 1, q = o[s] || {}, S0 = J['sh' + s], K0 = J['el' + s], W0 = J['ha' + s], S = A.P, r = T.torso ? T.torso.a || 0 : 0, a = len(S0, K0), b = len(K0, W0), oo = {u:0, ...q, v:o['v' + s]}, W = H ? H.P : on(T['fore' + s], W0);
      let K = elbow(S, W, a, b, r, out, oo); const E = elbow(S0, W0, a, b, 0, out, {...oo, v:0}), g = Math.exp(-Math.pow(len(rot(sub(W, S), -r), sub(W0, S0)) / 14, 2)), e = rot([(K0[0] - E[0]) * g, (K0[1] - E[1]) * g], r); K = add(K, e);
      limb(T, s, J, S, K, W); } return T; };
  /* Menschliches Grundgeruest. J = Gelenke in Ruhe, c = Steuerwerte (alles relativ, 0 = Ruhe):
     hx/hy Huefte, tw Rumpfneigung, ts Rumpfstreckung, hd/hdx/hdy Kopf (hd absolut zusaetzlich), rx/ry/ra Hand rechts (Bildlinks) samt Griffwinkel, lx/ly/la Hand links,
     frx/fry/fra, flx/.. Fuesse (kfr/kfl = 1: Knie zur anderen Seite), sur/sul Schulter hoch. plR/plL = 1: Hand (und Werkzeug) bleibt am Boden stehen, 0: geht mit dem Rumpf. */
  const body = (J, c, o = {}) => { const g = k => c[k] || 0, T = {}, pel = add(J.pel, [g('hx'), g('hy')]);
    T.hips = {p:J.pel, P:pel, a:g('pr')}; T.torso = {p:J.pel, P:pel, a:g('tw'), sy:1 + g('ts')};
    const nk = on(T.torso, J.neck); T.head = {p:J.neck, P:add(nk, [g('hdx'), g('hdy')]), a:g('tw') * .55 + g('hd'), sx:1 + g('hsx')};
    for(const [s, f] of [['R', 'r'], ['L', 'l']]){ if(!J['sh' + s]) continue; const S0 = J['sh' + s], K0 = J['el' + s], W0 = J['ha' + s], pl = Math.max(0, Math.min(1, (o['pl' + s] || 0) - g('pf' + f)));
      const S = add(on(T.torso, S0), [g('sx' + f), -g('su' + f)]), h = on(T.torso, W0), t = [h[0] + (W0[0] - h[0]) * pl + g(f + 'x'), h[1] + (W0[1] - h[1]) * pl + g(f + 'y')], q = ik(S0, K0, W0, S, t, c['bf' + f] ? -1 : 1);
      T['arm' + s] = {p:S0, P:S, a:q.a1}; T['fore' + s] = {p:K0, P:q.K, a:q.a2}; T['elb' + s] = {p:K0, P:q.K, a:q.a1 + (((q.a2 - q.a1 + 540) % 360) - 180) / 2}; T['pau' + s] = {p:S0, P:S, a:g('tw') * .8 + g('pa' + f) + (((q.a1 + 540) % 360) - 180) * .16};
      T['hand' + s] = {p:W0, P:q.W, a:g('tw') * (1 - pl) + g(f + 'a') + (o.wrist ? (((q.a2 + 540) % 360) - 180) * (o['wr' + s] || 0) : 0)}; }
    for(const [s, f] of [['R', 'r'], ['L', 'l']]){ if(!J['hip' + s]) continue; const S0 = J['hip' + s], K0 = J['kn' + s], W0 = J['an' + s], S = on(T.hips, S0), t = [W0[0] + g('f' + f + 'x'), W0[1] + g('f' + f + 'y')], q = ik(S0, K0, W0, S, t, c['kf' + f] ? -1 : 1);
      T['thigh' + s] = {p:S0, P:S, a:q.a1}; T['shank' + s] = {p:K0, P:q.K, a:q.a2}; T['knee' + s] = {p:K0, P:q.K, a:(q.a1 + q.a2) / 2}; T['foot' + s] = {p:W0, P:q.W, a:g('f' + f + 'a')}; }
    return T; };
  /* Rock/Schurz: oben an der Huefte, unten am Boden (y0) fest; k = Nachschwingen des Saums (oben bleibt fest) */
  const skirt = (x, y0, yTop, dx, dy, k = 0) => { const h = y0 - yTop, sy = (h - dy) / h; return {p:[x, y0], P:[x + h * sy * Math.tan(k * R), y0], a:0, sx:1 + Math.max(0, 1 - sy) * .28, sy, k:-Math.atan2(dx, h) / R + k}; };
  /* Kette weiterfuehren: base = Teil, an dem der Ansatz haengt; segs = Drehpunkte, angs = Zusatzwinkel */
  const chain = (T, base, name, ps, angs, s0 = 1) => { let a = (base.a || 0), P = on(base, ps[0]); ps.forEach((p, i) => { a += angs[i] || 0; const t = {p, P, a}; if(s0 !== 1){ t.sx = t.sy = s0; } T[name + i] = t; if(ps[i + 1]) P = on(t, ps[i + 1]); }); };
  /* ---------- Bewegung ---------- */
  const ES = {s:t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, q:t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, i:t => t * t * t, I:t => t * t * t * t, o:t => 1 - Math.pow(1 - t, 3), l:t => t, h:t => t < 1 ? 0 : 1, b:t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2)};
  /* Spur [[Zeit s, Wert, Kurve zum Punkt hin]]: q weich (Standard), s staerker, i beschleunigt (Fall), o abbremsend, b leicht ueberschwingend, h Sprung */
  const val = (tr, t) => { if(typeof tr === 'number') return tr; if(typeof tr === 'function') return tr(t); if(t <= tr[0][0]) return tr[0][1]; for(let i = 1; i < tr.length; i++) if(t <= tr[i][0]){ const [a, va] = tr[i - 1], [b, vb, e] = tr[i]; return va + (vb - va) * ES[e || 'q']((t - a) / (b - a || 1)); } return tr[tr.length - 1][1]; };
  const FIG = {};
  /* Gesicht: von Teilen, die sich gegenseitig ersetzen (Muender, Lider, Brauen), ist immer genau eines ganz zu sehen, auch wenn ein Clip mit einer Rampe umschaltet. fig.face = weitere Gruppen, z. B. [['eye','daz']]; ein einzelnes Teil schaltet bei .5 */
  const FACE = [['mth', 'mth2', 'mthL', 'mO', 'mo', 'mE', 'mS', 'mx'], ['lidh', 'lid', 'wide'], ['brow', 'brow2']];
  const face = (fig, T) => { if(!fig._fc) fig._fc = FACE.concat(fig.face || []).map((g, i) => g.filter(k => T[k] && T[k].op != null)).filter((g, i) => g.length > 1 || (g.length && (g[0] === 'lid' || i >= FACE.length)));
    for(const g of fig._fc){ if(g.length === 1){ const q = T[g[0]]; q.op = q.op >= .5 ? 1 : 0; continue; } let b = null, m = .02; for(const k of g) if(T[k].op >= m){ m = T[k].op; b = k; } for(const k of g) T[k].op = k === b ? 1 : 0; } return T; };
  const tf = T => `translate(${n(T.P[0])}px,${n(T.P[1])}px) rotate(${n(T.a || 0)}deg)${T.k ? ` skewX(${n(T.k)}deg)` : ''}${T.sx != null || T.sy != null ? ` scale(${n(T.sx == null ? 1 : T.sx)},${n(T.sy == null ? 1 : T.sy)})` : ''} translate(${n(-T.p[0])}px,${n(-T.p[1])}px)`;
  /* Steuerwerte abtasten; lag = Stoff-Federn {ziel:{src:c=>Zahl, w:Eigenfrequenz, z:Daempfung, g:Staerke}} */
  /* 25.12.: *G-Fassungen geben nach jedem Bild ab, damit Ruhe-Animationen ueber mehrere Browser-Aufgaben verteilt vorgerechnet werden koennen (soft) */
  const drain = g => { let r; do r = g.next(); while(!r.done); return r.value; };
  const frames = (...a) => drain(framesG(...a)), tracks = fr => drain(tracksG(fr));
  function* framesG(fig, clip, ph0, fps, loop){ const D = clip.D, N = Math.max(2, Math.round(D * fps)), out = [], st = {}, eb = {}, dt = D / N, go = (t, keep) => { const c = {t, ph:(ph0 + t) / fig.T}, br = 1 - val(clip.calm || 0, t); fig.breath(c, br); const c0 = !loop && !clip.hold && t > D - .7 ? {...c} : null, u = c0 ? ES.q(Math.min(1, (t - D + .7) / .65)) : 0;   // Stoff laeuft am Clip-Ende ohne Sprung in die Grundbewegung aus
        for(const k in clip.tr) c[k] = (c[k] || 0) + val(clip.tr[k], t);
        for(const k in fig.lag || {}){ const L = fig.lag[k], s = L.src(c), q = st[k] || (st[k] = {y:s, v:0}), h = dt / 4; for(let i = 0; i < 4; i++){ q.v += (L.w * L.w * (s - q.y) - 2 * L.z * L.w * q.v) * h; q.y += q.v * h; } let w = (q.y - s) * L.g; if(!loop && !clip.hold){ if(!c0) q.b = null; else { const sb = L.src(c0), b = q.b || (q.b = {y:sb, v:0}); for(let i = 0; i < 4; i++){ b.v += (L.w * L.w * (sb - b.y) - 2 * L.z * L.w * b.v) * h; b.y += b.v * h; } w += ((b.y - sb) * L.g - w) * u; } } c[k] = (c[k] || 0) + w; }
        if(clip.fn) clip.fn(c, t); if(keep || fig.arms){ const T = tame(fig, fig.solve(c), eb, dt); if(keep) out.push(face(fig, T)); } };
    if(loop) for(let i = 0; i < N * 2; i++){ go(i * dt, false); yield; } else for(let i = Math.ceil(1.4 / dt); i > 0; i--){ go(-i * dt, false); yield; }   // Federn eingeschwungen, sonst Sprung am Clip-Anfang
    for(let i = 0; i <= N; i++){ go(i * dt, true); yield; } return out; }
  function* tracksG(fr){ const T = {}; for(const k in fr[0]){ yield; let pa = null; T[k] = fr.map(f => { const q = f[k]; if(!q) return null; if(q.P){ let a = q.a || 0; if(pa != null){ while(a - pa > 180) a -= 360; while(a - pa < -180) a += 360; } else a = ((a + 540) % 360) - 180; pa = a; q.a = a; }
      const o = {}; if(q.P) o.transform = tf(q); if(q.op != null) o.opacity = n(Math.max(0, Math.min(1, q.op))); return o; }); } return T; }
  /* Teil-Huelle im SVG. o.op = Anfangsdeckkraft (fuer Effekte, die in Ruhe unsichtbar sind) */
  const part = (name, svg, o = {}) => `<g data-hp="${name}"${o.cls ? ` class="${o.cls}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}>${svg}</g>`;
  /* Harte Teile (Lider, offene Augen, Haende, Muender): kennen nur an und aus und schalten ohne halb durchsichtiges Zwischenbild.
     hard(fig).t = Teil -> Stufen [[Anteil der Atemdauer, 0|1], ...] in 1/60 s, von selbst erkannt (Deckkraft in der Grundbewegung genau 0 oder 1). Weiches (Leuchten, Nebel) hat Zwischenwerte und bleibt weich.
     Dazu alles aus face(). fig.hard = Muster fuer weitere Teile, die nur in Clips schalten (Handwechsel, Requisiten). */
  const hard = fig => fig._hd || drain(hardG(fig));
  function* hardG(fig){ const N = Math.round(fig.T * 60), fr = yield* framesG(fig, {D:fig.T, tr:{}}, 0, N / fig.T, true), t = {}, j = {}; if(fig._hd) return fig._hd;
    for(const k in fr[0]){ if(!fr[0][k] || fr[0][k].op == null) continue; const v = fr.map(f => f[k] ? f[k].op : null), q = []; if(!v.every(o => o === 0 || o === 1) || v.every(o => o === v[0])) continue; v.forEach((o, i) => { if(!i || i === N || o !== v[i - 1]) q.push([i / N, o]); }); t[k] = q;
      if(fr[0][k].P) for(let i = 1; i <= N; i++){ const a = fr[i - 1][k], b = fr[i][k]; if(a && b && len(a.P, b.P) > 3) (j[k] = j[k] || []).push([(i - 1) / N, tf(a)], [(i - .5) / N, tf(b)]); } }   // unsichtbarer Ruecksprung (Tropfen): eigene Stuetzstellen, sonst zieht die Mischung das Teil sichtbar zurueck
    return fig._hd = {t, j, is:k => !!t[k] || (fig._fc || []).some(g => g.includes(k)) || !!(fig.hard && fig.hard.test(k))}; }
  let css = ''; const done = new Set();
  function baseCss(fig){ if(done.has(fig.key) || typeof document === 'undefined') return; if(live) return; done.add(fig.key); if(still()) return;
    const fps = 14 / fig.T,   // 14 Stuetzstellen mit je 7 Schritten: rund 21 Bilder/s, spart Neuzeichnen
      T = tracks(frames(fig, {D:fig.T, tr:{}}, 0, fps, true)), {t:H, j:HJ} = hard(fig); let s = '';
    for(const k in T){ const q = T[k]; if(!q[0]) continue; const nm = `hr-${fig.key}-${k}`, h = H[k]; if(h) q.forEach(x => { delete x.opacity; }); const same = q.every(x => x.transform === q[0].transform && x.opacity === q[0].opacity);
      if(same && !h) continue; const an = same ? [] : [`${nm} ${fig.T}s steps(7,jump-none) infinite`];
      if(h){ s += `@keyframes ${nm}-h{${h.map(([p, o]) => `${n(p * 100)}%{opacity:${o};animation-timing-function:steps(1,end)}`).join('')}}`; an.push(`${nm}-h ${fig.T}s linear infinite`); }
      if(!same) s += `@keyframes ${nm}{${q.map((x, i) => [i / (q.length - 1), x]).concat((HJ[k] || []).map(([p, m]) => [p, {transform:m}])).sort((a, b) => a[0] - b[0]).map(([p, x]) => `${n(p * 100)}%{${x.transform ? `transform:${x.transform};` : ''}${x.opacity != null ? `opacity:${x.opacity}` : ''}}`).join('')}}`; s += `.hr-${fig.key} [data-hp="${k}"]{animation:${an.join(',')}}`; }
    css += s; let e = document.getElementById('hrCss'); if(!e){ e = document.createElement('style'); e.id = 'hrCss'; (document.head || document.documentElement).appendChild(e); } e.textContent = css; }
  /* ---------- Grundbewegung im Spiel: EINE gemeinsame Schleife statt ueber 100 CSS-Animationen ----------
     HR6.run() direkt nach core.js (vor den Figuren) rufen. Alle Figuren werden im selben Takt (30/s, 26.12. Nutzer: nichts Sichtbares unter 30) weitergesetzt, geschrieben wird nur, was sich sichtbar aendert.
     Verdeckte Fenster und unsichtbare Figuren stehen. Ohne run() laeuft die Grundbewegung wie bisher als CSS (Werkzeug, Testseiten). data-hoff="s" am SVG = Phasenversatz. */
  let live = null; const FPS = 30, now = () => performance.now() / 1000;
  /* z = Verkleinerung der Figur auf dem Schirm: die Schwelle, ab der ein Teil neu gesetzt wird, gilt in Bildpunkten. Kleine Bilder (Heldenleiste) lassen so nur Schritte weg, die niemand sehen kann */
  const baked = (fig, z = 1) => { const M = fig._bk || (fig._bk = {}); return M[z] || (M[z] = (() => { const F = M.f || (M.f = (() => { const N = Math.round(fig.T * FPS), fr = frames(fig, {D:fig.T, tr:{}}, 0, N / fig.T, true), T = tracks(fr), W = {};
    // 31.12.: Vorrat kompakt statt 3 Mio. Einzelobjekte fuer alle Figuren: Vergleichswerte als Zahlenfeld, Texte am Stueck (charCodeAt loest die Verkettung auf)
    for(const k in T){ if(!T[k][0]) continue; const w = W[k] = new Float64Array(N * 7); for(let i = 0; i < N; i++){ const q = fr[i][k], j = i * 7; w[j] = q.P ? q.P[0] : 0; w[j + 1] = q.P ? q.P[1] : 0; w[j + 2] = (q.a || 0) * .7; w[j + 3] = (q.k || 0) * 1.2; w[j + 4] = (q.sx == null ? 1 : q.sx) * 60; w[j + 5] = (q.sy == null ? 1 : q.sy) * 60; w[j + 6] = (q.op == null ? 1 : q.op) * 3; }
      for(const q of T[k]) if(q && q.transform) M.z = (M.z | 0) ^ q.transform.charCodeAt(0); }
    return {N, W, T}; })()), {N, W, T} = F, o = {N, k:{}};
    for(const k in W){ const v = [], w = W[k]; let r = -1; for(let i = 0; i < N; i++){ let an = r < 0; for(let j = 0; j < 7 && !an; j++) an = Math.abs(w[i * 7 + j] - w[r * 7 + j]) * (j < 6 ? z : 1) > .06; if(an) r = i; v.push(r); } o.k[k] = {v, q:T[k]}; }
    return o; })()); }, ZS = [.13, .2, .28, .4, .6], zOf = svg => { const w = svg.getBoundingClientRect().width / 150; return w > 0 && ZS.find(z => z >= w) || 1; };
  const put = (h, i) => { const F = h.svg && h.svg._fm; if(F && F.an) return FIGMAL.atem(F, h, i); for(const b of h.b){ const id = b.t.v[i]; if(id === b.id) continue; b.id = id; const q = b.t.q[id]; if(q.transform !== b.tr) b.e.style.transform = b.tr = q.transform; if(q.opacity !== b.op) b.e.style.opacity = b.op = q.opacity; } };
  const time = (svg, fig) => (now() + (+svg.dataset.hoff || 0)) % fig.T;
  let ruheBis = 0; const ruhe = ms => { ruheBis = performance.now() + ms; };   // Heldenwahl: waehrend gescrollt oder ein Held gezogen wird, halten die 24 kleinen Figuren den Atem an (sonst drei Viertel der Arbeit)
  function tick(force){ const L = live; if(!L) return; clearTimeout(L.tm); if(document.hidden) return; L.n++; const halt = performance.now() < ruheBis;
    /* erst alle Abfragen (Sichtbarkeit, Groesse), dann alle Aenderungen: abwechselnd muesste der Browser nach jeder Figur neu rechnen */
    for(const svg of L.list){ const h = svg._hb; if(!h || L.n % 16) continue; if(h.mini || h.bild) continue; const fm = svg._fm && svg._fm.an && !svg._fm.vor; h.vis = !svg.checkVisibility || (fm ? svg._fm.cv : svg).checkVisibility({checkVisibilityCSS:true, checkOpacity:true});
      if(h.vis){ const z = zOf(svg), fig = FIG[svg.dataset.hr]; if(z !== h.z && fig){ h.z = z; const B = baked(fig, z); for(const b of h.b) b.t = B.k[b.e.dataset.hp]; } } }
    for(const svg of L.list){ const fig = FIG[svg.dataset.hr]; if(!fig) continue; let h = svg._hb; if(halt && h && svg.closest('.hs-grid')) continue; if(!h){ const B = baked(fig); h = svg._hb = {svg, N:B.N, z:1, vis:true, b:[...svg.querySelectorAll('[data-hp]')].filter(e => B.k[e.dataset.hp]).map(e => ({e, t:B.k[e.dataset.hp], id:-1})), at:L.n, par:L.p = (L.p || 0) + 1, mini:!!svg.closest('#heroSwitch')}; if(h.mini){ put(h, 0); h.vis = false; }   // Mini-Figuren der Heldenleiste (18 px): Standbild wie vor dem Umbau, Atmen ist dort nicht zu sehen
      if(!fig._hd && !fig._hq){ fig._hq = 1; job(hardG(fig)); } }
      if(!h.vis) continue; const c = svg._hr && svg._hr.an[0]; if(c && c.playState !== 'finished' && c.effect && c.currentTime < c.effect.getTiming().duration - 160) continue; if(c && c.playState === 'finished'){ if(!c.effect && c._bl && window.AUFR && AUFR.heil) AUFR.heil(svg); if(c.effect ? c.effect.getTiming().fill === 'forwards' : c._bl) continue; }   /* effect fehlt: geloest von aufraeumen.js, _bl = Endbild blieb stehen */
      const i = Math.floor(time(svg, fig) / fig.T * h.N) % h.N; if(h.bild) h.bild(i); else put(h, i); }   // h.bild: ruhende Figur aus gespeicherten Bildern (figbild.js)
    L.tm = setTimeout(tick, 1000 / FPS - (performance.now() % (1000 / FPS)) + 1); }
  const wach = () => { if(live){ live.n = -1; tick(); } };   // Buehne wieder sichtbar: gleich neu pruefen statt erst nach 8 Schritten
  function run(){ if(live || still() || typeof document === 'undefined') return; live = {list:document.getElementsByClassName('hr-fig'), n:0}; const e = document.getElementById('hrCss'); if(e) e.remove(); document.addEventListener('visibilitychange', () => { if(!document.hidden) tick(); }); tick(); }
  /* Figur anmelden: {key, T:Atemdauer s, hard:Muster harter Teile, face:Gruppen, breath(c, k), solve(c), lag, clips:{name:{D, tr, calm, ev}}, svg()} -> fertiges SVG (IDs fest; svgUid des Spiels macht sie je Exemplar eindeutig) */
  function reg(fig){ FIG[fig.key] = fig; fig._hd = fig._fc = fig._bk = null;   // nie die Zwischenspeicher einer kopierten Figur erben
    baseCss(fig); scope('h' + fig.key.replace(/\W/g, '') + '_'); fig.html = `<svg class="hr-fig hr-${fig.key}" data-hr="${fig.key}" width="150" height="176" viewBox="-13 -8 150 176" style="overflow:visible">${fig.svg()}</svg>`; return fig.html; }
  const phase = svg => { if(live) return time(svg, FIG[svg.dataset.hr]); for(const e of svg.querySelectorAll('[data-hp]')){ const a = e.getAnimations && e.getAnimations().find(x => x.animationName); if(a && a.currentTime != null) return a.currentTime / 1000; } return 0; };
  /* Clip auf einem SVG abspielen. o.end = nur Endbild (Tod nach Neuaufbau), o.hold = Endbild halten. Liefert Dauer in ms (0 = nichts). ev(name) wird zu den im Clip genannten Zeiten gerufen (Klang, Bodeneffekte). */
  function play(svg, name, o = {}){ const fig = svg && FIG[svg.dataset.hr], cl = fig && fig.clips[name]; if(!cl) return 0; const hold = o.hold || cl.hold; if(still() && !hold) return 0;
    const ms = cl.D * 1000, end = o.end || still(), sf = svg._soft; let an = [], late = 0, sp = 0;
    if(sf && sf.ok && sf.name === name && !end && !hold && !o.fps && Math.abs(now() - sf.at) < .25){ svg._soft = null; stop(svg); an = sf.an; late = now() - sf.at; }   // vorgerechnet: laeuft schon im Takt
    else { stop(svg); const ph = phase(svg) % fig.T, los = z => { const T = tracks(frames(fig, cl, ph, o.fps || 24)), H = hard(fig);
        for(const e of svg.querySelectorAll('[data-hp]')){ const q = T[e.dataset.hp]; if(!q || !q[0] || ruht(svg, e, q, hold)) continue; if(!end) step(q, H, e.dataset.hp); const a = e.animate(end ? [q[q.length - 1], q[q.length - 1]] : q, {duration:end ? 1 : ms, easing:'linear', fill:hold ? 'forwards' : 'none', id:'hr'}); if(z) a.startTime = z; an.push(a); } };
      /* spaet: Treffer. Rechnen und Anlegen in der naechsten Aufgabe statt mitten im Schaden; lag schon ein Bild dazwischen, beginnt der Clip rueckwirkend bei diesem */
      if(o.spaet && !end){ const z = document.timeline.currentTime; sp = setTimeout(() => { if(!svg.isConnected) return; const n = document.timeline.currentTime; los(n > z ? n : 0); }, 0); } else los(); }
    svg._hr = {an, tm:(!end && o.ev && cl.ev || []).map(([t, k]) => setTimeout(() => { if(svg.isConnected) o.ev(k); }, Math.max(0, (t - late) * 1000))).concat(sp || [])}; if(!hold) frei(svg, svg._hr, ms + 700); return ms; }
  /* 31.12.: fertige Bewegung freigeben, sonst behielt jede Figur ihren letzten Clip mit allen Schluesselbildern */
  const frei = (svg, h, ms, n = 0) => setTimeout(() => { if(svg._hr !== h) return; if(h.an.every(a => a.playState === 'finished' || a.playState === 'idle')) svg._hr = null; else if(n < 8) frei(svg, h, 1500, n + 1); }, ms);
  /* Teile, die im Clip genau so stehen bleiben wie in der Ruhe, brauchen keine Animation (jede kostet eine eigene Ebene) */
  const ruht = (svg, e, q, hold) => { const b = !hold && live && svg._hb && svg._hb.b.find(b => b.e === e), v = b && b.t.v; return !!b && b.id >= 0 && v[0] === v[v.length - 1] && b.tr === q[0].transform && b.op === q[0].opacity && q.every(x => x.transform === b.tr && x.opacity === b.op) && v.every(i => i === v[0]); };
  const step = (q, H, k) => { if(H.is(k)) for(let i = 0; i < q.length - 1; i++) if(q[i].opacity != null && q[i + 1] && Math.abs(q[i].opacity - q[i + 1].opacity) > .5) q[i].easing = 'steps(1, end)'; };
  /* 25.12.: Ruhe-Animation ohne Ruckler: Bilder und Animationen eines Clips in Haeppchen von 4 ms vorrechnen (vorher 60 bis 120 ms am Stueck), dann go() zum passenden Takt; go ruft das normale play. Auch die Grundtabelle (hard) je Figur wird so im Leerlauf gefuellt */
  /* Haeppchen laufen gleich nach einem fertigen Bild: dann ist das Layout frisch und getBBox/getTotalLength rechnen nicht jedes Mal die ganze Seite neu. LATER (nur Vorrat fuer spaetere Karten) kommt zuletzt und nie im Gegnerzug */
  const JOBS = [], LATER = []; let jobT = 0;
  const jobL = () => JOBS.length ? JOBS : LATER.length && (typeof S === 'undefined' || !S || S.phase === 'hero' || !S.runActive) ? LATER : null;
  const jobN = ms => { if(!jobT) jobT = setTimeout(() => { if(document.hidden) return jobRun(); requestAnimationFrame(() => setTimeout(jobRun, 0)); }, ms); };
  function jobRun(){ jobT = 0; const t = performance.now(); let L; while((L = jobL()) && performance.now() - t < 4){ let d; try { d = L[0].next().done; } catch(e){ d = true; } if(d) L.shift(); } if(JOBS.length || LATER.length) jobN(jobL() ? 8 : 400); }
  const job = (g, spaeter) => { (spaeter ? LATER : JOBS).push(g); if(!spaeter && jobT && JOBS.length === 1 && LATER.length){ clearTimeout(jobT); jobT = 0; } jobN(8); };
  function* prep(svg, fig, name, go, s){ const H = fig._hd || (yield* hardG(fig)), cl = fig.clips[name], t0 = now() + .45, fr = yield* framesG(fig, cl, (phase(svg) + .45) % fig.T, 24), T = yield* tracksG(fr);
    s.at = t0; while(s.at < now() + .2) s.at += fig.T;   // zu spaet fertig: gleiche Stelle im naechsten Atemzug
    for(const e of svg.querySelectorAll('[data-hp]')){ if(svg._soft !== s) return; const k = e.dataset.hp, q = T[k]; if(!q || !q[0] || ruht(svg, e, q)) continue; step(q, H, k); const a = e.animate(q, {duration:cl.D * 1000, easing:'linear', fill:'none', id:'hr'}); const v = performance.now() - document.timeline.currentTime; a.startTime = s.at * 1000 - (Math.abs(v) < 500 ? 0 : v);   // Zeitleiste und performance.now haben denselben Nullpunkt, die Zeitleiste steht nur je Bild
      s.an.push(a); yield; }
    s.ok = true; s.tm = setTimeout(() => { if(svg._soft !== s) return; if(svg.isConnected && !document.hidden) go(); if(svg._soft === s) unsoft(svg); }, Math.max(0, (s.at - now()) * 1000)); }
  const unsoft = svg => { const s = svg._soft; if(s){ svg._soft = null; clearTimeout(s.tm); s.an.forEach(a => a.cancel()); } };
  function soft(svg, name, go){ const fig = svg && FIG[svg.dataset.hr], cl = fig && fig.clips[name]; if(!cl || cl.hold || still() || !live) return go(); unsoft(svg); const s = svg._soft = {name, an:[], ok:false}; job(prep(svg, fig, name, go, s)); }
  function stop(svg){ if(svg && svg._soft) unsoft(svg); const h = svg && svg._hr; if(h){ h.an.forEach(a => a.cancel()); h.tm.forEach(clearTimeout); svg._hr = null; } }
  /* Formwechsel: neu liegt deckungsgleich ueber alt (gleicher Elternknoten). Beide spielen den Wandel (Clips morph, morphIn, morphOut, gleiche Dauer), am tiefsten Punkt a..b blendet neu ein. Dauer in ms, danach alt entfernen */
  function swap(old, nu, up, a = .25, b = .36){ const cl = FIG[nu.dataset.hr].clips, nn = up && cl.morphIn ? 'morphIn' : 'morph', D = cl[nn].D * 1000, fade = (e, k, h) => e.animate(k, {duration:D, fill:h ? 'forwards' : 'none'}); play(old, !up && FIG[old.dataset.hr].clips.morphOut ? 'morphOut' : 'morph', {hold:true}); const ms = play(nu, nn); if(!ms) return 0;
    fade(nu, [{opacity:0}, {opacity:0, offset:a}, {opacity:1, offset:b}, {opacity:1}]); fade(old, [{opacity:1}, {opacity:1, offset:b}, {opacity:0, offset:b + .06}, {opacity:0}], true); return ms; }
  /* Standbild: Teile fest in Grundhaltung, nimmt nicht mehr am Takt teil (Echo, Symbole mit Filter) */
  function pose(html){ const d = document.createElement('div'); d.innerHTML = html; const svg = d.querySelector('svg'), fig = svg && FIG[svg.dataset.hr]; if(!fig) return html;
    const B = baked(fig); put({b:[...svg.querySelectorAll('[data-hp]')].filter(e => B.k[e.dataset.hp]).map(e => ({e, t:B.k[e.dataset.hp], id:-1}))}, 0); svg.classList.remove('hr-fig'); svg.removeAttribute('data-hr'); return svg.outerHTML; }
  return {OL, n, R, uid, scope, mix, lt, dk, F, P, L, C, EL, sd, hl, at, grad, form, seg, tent, ang, rot, add, sub, len, on, ik, arms, tame, limb, elbow, elle, body, skirt, chain, val, frames, tracks, part, reg, play, soft, job, wach, ruhe, stop, run, pose, swap, FIG, still, intern:{baked, put, time}};
})();
