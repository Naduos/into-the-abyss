/* ===================== ENTWURF: Clockwork Citadel – mechanische Lagerfeuer-Tiere =====================
   Läuft auf der vorhandenen Tier-Steuerung (CFA_ST, cfaLayer, cfaKill, Filter #cfaNight): immer nur ein Tier, rein kosmetisch, Math.random erlaubt.
   Einbau später: CFA_SETS.citadel = Object.keys(CFM); in cfaSpawn am Anfang: if(CFM[kind]) return cfmSpawn(kind, o);
   Jedes Tier: svg() in Pixeln (Blick nach rechts, Füße bei y=0), plan(a, o) legt Weg/Zeitplan fest, tick(a) setzt Transformationen pro Bild. */
const CFM_O = '#120d14';
const cfmP = (d, f, sw = 1.4, x = '') => `<path d="${d}" fill="${f}" stroke="${CFM_O}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const cfmC = (cx, cy, r, f, sw = 1.3, x = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" stroke="${CFM_O}" stroke-width="${sw}" ${x}/>`;
const cfmHl = d => `<path class="cfa-hl" d="${d}" fill="none" stroke="#fff3dc" stroke-opacity=".28" stroke-width="1" stroke-linecap="round"/>`;
const cfmRiv = (pts, r = .9) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe08a" stroke="${CFM_O}" stroke-width=".5"/>`).join('');
const cfmG = k => `url(#cfmG-${k})`;
const cfmGearD = (r, n, th) => { let d = ''; for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, w = Math.PI / n, p = (rr, aa) => `${(Math.cos(aa) * rr).toFixed(2)} ${(Math.sin(aa) * rr).toFixed(2)}`;
  d += `${i ? 'L' : 'M'}${p(r, a - w * .55)}L${p(r + th, a - w * .38)}L${p(r + th, a + w * .38)}L${p(r, a + w * .55)}`; } return d + 'Z'; };
const cfmGear = (x, y, r, n, f, attr = '') => `<g transform="translate(${x} ${y})"><g ${attr}>${cfmP(cfmGearD(r, n, Math.max(1.2, r * .32)), f, 1)}<circle r="${(r * .35).toFixed(2)}" fill="${CFM_O}"/></g></g>`;
/* Aufziehschlüssel (Seitenansicht), dreht sich um die senkrechte Achse bei x */
const cfmKey = (x, y, s = 1) => `<g data-key><path d="M${x - .7 * s} ${y}V${y - 6 * s}H${x + .7 * s}V${y}Z" fill="#a8702c" stroke="${CFM_O}" stroke-width=".9"/>`
  + cfmP(`M${x} ${y - 5 * s}C${x - 6 * s} ${y - 8 * s} ${x - 7 * s} ${y - 13 * s} ${x - 1.5 * s} ${y - 10.5 * s}L${x} ${y - 9 * s}L${x + 1.5 * s} ${y - 10.5 * s}C${x + 7 * s} ${y - 13 * s} ${x + 6 * s} ${y - 8 * s} ${x} ${y - 5 * s}Z`, cfmG('br'), 1.1) + '</g>';
const CFM_PAL = {br:['#ffd878', '#a8702c'], cu:['#f4a070', '#8a4224'], st:['#b8c0cc', '#525a6a'], dk:['#5e5058', '#22181e'], gl:['#fff0a0', '#ffb030']};
function cfmDefs(){
  return `<defs class="cfm-defs">${Object.entries(CFM_PAL).map(([k, [a, b]]) => `<linearGradient id="cfmG-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}</defs>`;
}
const cfmSm = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
const cfmT = (el, v) => el && el.setAttribute('transform', v);
/* Zeitplan: Abschnitte {k, d, dx}; liefert aktuellen Abschnitt, Anteil u, Sekunden s, x-Start */
function cfmPlan(a, segs){ let t = 0, x = a.x; for(const s of segs){ s.t0 = t; s.x0 = x; t += s.d; x += a.dir * (s.dx || 0); } a.segs = segs; a.T = t; }
function cfmSeg(a){ for(const s of a.segs) if(a.t < s.t0 + s.d) return {s, u:(a.t - s.t0) / s.d, sec:a.t - s.t0}; const s = a.segs[a.segs.length - 1]; return {s, u:1, sec:s.d}; }
const cfmKeySpin = (a, speed) => { a.kp = (a.kp || 0) + a.dt * speed; a.q('[data-key]') && a.qa('[data-key]').forEach(k => cfmT(k, `translate(${k._x} 0) scale(${Math.cos(a.kp).toFixed(3)} 1) translate(${-k._x} 0)`)); };

const CFM = {
  /* 1) Aufzieh-Vogel: hüpft in kleinen Serien, pickt, Schlüssel am Rücken dreht sich (langsamer, wenn er steht) */
  windbird: {name:'Wind-up Bird', sc:1.25, shw:11,
    svg:() => `<g data-bd>`
      + cfmP('M-8 -15L-19 -22L-18.5 -12Z', cfmG('cu')) + `<path d="M-2 -7L-3 0M2 -7L3 0M-6 0h5M0 0h6" stroke="${CFM_O}" stroke-width="1.5" stroke-linecap="round"/>`
      + cfmKey(-3, -20.5, 1)
      + `<ellipse cx="0" cy="-14" rx="11" ry="8" fill="${cfmG('br')}" stroke="${CFM_O}" stroke-width="1.4"/>`
      + cfmP('M-7 -16Q1 -21 6 -14Q0 -9 -7 -12Z', cfmG('cu'), 1.1) + cfmRiv([[-4, -9], [0, -8], [4, -9]], .8) + cfmHl('M-6 -19Q-2 -21.5 3 -21')
      + `<g data-hd>` + cfmC(9, -23, 6.2, cfmG('br')) + cfmP('M14.5 -25L21 -22.5L14.5 -20.5Z', '#e0703a', 1.1)
      + `<circle cx="10.6" cy="-24.6" r="1.6" fill="#1a0e08"/><circle class="cfa-hl" cx="11.1" cy="-25.1" r=".55" fill="#fff"/><path d="M5 -27.5L7 -29" stroke="${CFM_O}" stroke-width="1"/></g></g>`,
    plan(a){ const H = (n) => ({k:'hop', d:n * .46, dx:n * 20, n}), P = d => ({k:'peck', d});
      cfmPlan(a, [H(3), P(1.1), H(2), {k:'look', d:.8}, P(1), H(2)]); },
    tick(a){ const {s, u, sec} = cfmSeg(a); let yo = 0, rot = 0, hd = 0, x = s.x0;
      if(s.k === 'hop'){ const ph = u * s.n, i = Math.floor(ph), w = ph - i, f = Math.min(1, w / .72);
        x = s.x0 + a.dir * 20 * (i + cfmSm(f)); yo = -Math.sin(Math.PI * f) * 8; rot = -8 * Math.sin(2 * Math.PI * f); hd = -6 * Math.sin(Math.PI * f); }
      else if(s.k === 'peck'){ const p = Math.max(0, Math.sin(sec * 9)); hd = 12 + 20 * Math.pow(p, 3) * (sec < s.d - .2 ? 1 : 0); rot = 6 * cfmSm(sec / .2) * (1 - cfmSm((sec - s.d + .2) / .2)); }
      else { hd = -14 * Math.sin(sec * 3.5); }
      a.x = x; a.yo = yo; cfmT(a.q('[data-bd]'), `rotate(${rot.toFixed(1)} ${s.k === 'peck' ? 3 : 0} 0)`);
      cfmT(a.q('[data-hd]'), `rotate(${hd.toFixed(1)} 6 -19)`); cfmKeySpin(a, s.k === 'hop' ? 9 : 3); } },

  /* 2) Mechanische Katze: schleicht, setzt sich, Gliederschwanz schwingt, Augen glimmen, Kopf dreht zum Feuer */
  cat: {name:'Clockwork Cat', sc:1.15, shw:22,
    svg(){ const leg = (i, hx, far) => `<g data-leg="${i}" data-hx="${hx}"><g transform="translate(${hx} -16)">${cfmP('M-2 0L-1.8 15.4Q.3 16.4 2.4 15.4L2 0Z', far ? '#3e4450' : cfmG('st'), 1.2)}<circle cy="6.5" r="1.4" fill="#e0a845" stroke="${CFM_O}" stroke-width=".6"/></g></g>`;
      let tail = ''; for(let i = 5; i >= 0; i--) tail = `<g data-ts="${i}">${cfmP('M0 -1.8L-6.5 -1.4L-6.5 1.4L0 1.8Z', i % 2 ? cfmG('br') : cfmG('st'), 1)}<circle cx="-6.5" r="1" fill="#e0a845"/>${tail}</g>`;
      return `<g data-bd>${leg(0, 12, 1)}${leg(1, -12, 1)}<g data-tail transform="translate(-20 -23)">${tail}</g>`
        + cfmP('M-22 -26Q-22 -31 -14 -31H10Q18 -31 19 -25L18 -16Q16 -13 10 -13H-16Q-22 -13 -22 -19Z', cfmG('st'))
        + `<path d="M-8 -31V-13M6 -31V-13" stroke="#3a4050" stroke-width="1"/>` + cfmRiv([[-19, -17], [-11, -15.5], [2, -15.5], [14, -17]], .8) + cfmHl('M-18 -29.5H8')
        + cfmGear(-1, -22, 4.2, 8, cfmG('br'), 'data-g')
        + `<g data-hd>` + cfmP('M16 -37L17.5 -45L22 -38.5Z', cfmG('br'), 1.1) + cfmP('M24 -39L28.5 -45L29.5 -36.5Z', cfmG('br'), 1.1)
        + cfmP('M13 -31Q13 -40 22 -40Q31 -40 31 -31Q31 -24 22 -24Q14 -24 13 -31Z', cfmG('st'))
        + `<circle data-eye cx="26" cy="-32.5" r="2" fill="#ffd24a" stroke="${CFM_O}" stroke-width=".7"/><path d="M25.2 -34V-31" stroke="${CFM_O}" stroke-width=".8"/>`
        + `<path d="M30.5 -29.5L29 -28.5" stroke="${CFM_O}" stroke-width="1.2"/><path d="M28 -28.5L35 -29.5M28 -27.5L35 -26.5" stroke="#d8d0c0" stroke-width=".5" opacity=".7"/></g>`
        + leg(2, 14, 0) + leg(3, -10, 0) + `</g>`; },
    plan(a){ cfmPlan(a, [{k:'walk', d:1.7, dx:78}, {k:'sit', d:2.6}, {k:'walk', d:1.6, dx:72}]); },
    tick(a){ const {s, u, sec} = cfmSeg(a); let sit = 0, ph = 0;
      if(s.k === 'walk'){ a.x = s.x0 + a.dir * s.dx * u; a.wp = (a.wp || 0) + a.dt / .75; ph = a.wp; }
      else sit = cfmSm(sec / .6) * (1 - cfmSm((sec - s.d + .6) / .6));
      const mv = s.k === 'walk' ? 1 : 0;
      a.qa('[data-leg]').forEach((l, i) => { const hx = +l.dataset.hx, back = hx < 0, off = [0, .5, .5, 0][i];
        let r = mv * 20 * Math.sin(2 * Math.PI * (ph + off)); if(back) r += sit * -38; else r += sit * 30;
        cfmT(l, `rotate(${r.toFixed(1)} ${hx} -16)` + (!back ? ` translate(${hx} -16) scale(1 ${(1 + .25 * sit).toFixed(3)}) translate(${-hx} 16)` : '')); });
      // Beinschwung hebt die Pfoten an -> Körper um genau diesen Betrag absenken, damit alle Pfoten am Boden bleiben
      a.yo = mv * 16 * (1 - Math.cos(20 * Math.abs(Math.sin(2 * Math.PI * ph)) * Math.PI / 180));
      cfmT(a.q('[data-bd]'), `translate(0 ${(9 * sit).toFixed(2)}) rotate(${(-30 * sit).toFixed(1)} -12 -16)`);
      // Schwanz: beim Gehen erhoben, im Sitzen liegt er auf dem Boden und nur die Spitze ringelt sich hoch (nie unter die Bodenlinie)
      const SIT_T = [-15, 30, 15, 12, 13, 15], w = mv ? 1.8 : 1.1;
      a.qa('[data-ts]').forEach((g, i) => { const wg = (6 + i * 1.5) * Math.sin(a.t * w * 2 - i * .7) * (1 - sit + sit * (i >= 3 ? (i - 2) / 4 : 0));
        const ang = (i ? -6 : 28) * (1 - sit) + SIT_T[i] * sit + wg;
        cfmT(g, (i ? 'translate(-6.5 0) ' : '') + `rotate(${ang.toFixed(1)})`); });
      const look = sit * (sec > 1 && sec < 2.4 ? cfmSm((sec - 1) / .4) * (1 - cfmSm((sec - 2) / .4)) : 0);
      cfmT(a.q('[data-hd]'), `rotate(${(26 * sit - 10 * look + 2 * Math.sin(a.t * 3) * mv).toFixed(1)} 17 -28)`);
      const e = a.q('[data-eye]'); e && e.setAttribute('fill', `rgb(255,${(190 + 40 * Math.sin(a.t * 2.4)).toFixed(0)},${(60 + 30 * Math.sin(a.t * 2.4)).toFixed(0)})`);
      cfmT(a.q('[data-g]'), `rotate(${(a.t * (mv ? 180 : 40)).toFixed(1)})`); } },

  /* 3) Messing-Schmetterlinge: drei Stück, flattern mit Zahnradflügeln (Rädchen im Flügel drehen sich) */
  butterflies: {name:'Brass Butterflies', sc:1.3, air:true,
    svg(){ const one = (i) => { const wing = `${cfmP('M0 -1C-5 -12 -16 -13 -15 -4C-14 1 -6 1 0 0Z', cfmG('br'), 1.1)}${cfmP('M0 1C-5 2 -11 6 -9 10C-6 12 -2 7 0 3Z', cfmG('cu'), 1.1)}${cfmGear(-8.5, -5.5, 2.6, 7, '#7a4a24', 'data-wg')}${cfmHl('M-4 -8Q-9 -11 -12 -8')}`;
        return `<g data-bf="${i}"><g data-wl>${wing}</g><g data-wr transform="scale(-1 1)">${wing}</g><ellipse rx="1.7" ry="6" fill="#4a2e18" stroke="${CFM_O}" stroke-width="1"/><path d="M-.6 -5.5L-3 -10M.6 -5.5L3 -10" stroke="${CFM_O}" stroke-width=".8"/>${cfmRiv([[0, -3], [0, 0], [0, 3]], .6)}</g>`; };
      return one(0) + one(1) + one(2); },
    plan(a, o){ a.T = 5.4; a.y = o.y || 440; a.ph = [0, 2.1, 4.2]; a.span = 330; },
    tick(a){ const L = [[0, 0], [-34, 22], [26, 30]];
      a.qa('[data-bf]').forEach((g, i) => { const t = a.t + i * .7, x = L[i][0] + a.span * (a.t / a.T) + 14 * Math.sin(t * 1.3 + i),
        y = L[i][1] - 22 * Math.sin(t * .9 + i * 2) - 8 * Math.abs(Math.sin(t * 3.1 + i)), fl = .2 + .8 * Math.abs(Math.cos(t * 7.5 + a.ph[i]));
        cfmT(g, `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(70 + 12 * Math.sin(t * 1.7)).toFixed(1)}) scale(${(.85 + i * .1).toFixed(2)})`);
        cfmT(g.querySelector('[data-wl]'), `scale(${fl.toFixed(3)} 1)`); cfmT(g.querySelector('[data-wr]'), `scale(${(-fl).toFixed(3)} 1)`);
        g.querySelectorAll('[data-wg]').forEach(w => cfmT(w, `rotate(${(a.t * 120).toFixed(0)})`)); });
      a.yo = 0; } },

  /* 4) Zahnrad-Maus: rollt auf Rädchen, huscht und hält zum Schnuppern, Schlüssel dreht, Drahtschwanz wippt */
  mouse: {name:'Cogwheel Mouse', sc:1.3, shw:13,
    svg:() => `<g data-bd><path data-tl d="M-11 -5C-17 -4 -19 -9 -24 -7" fill="none" stroke="#c8903a" stroke-width="1.4" stroke-linecap="round"/>`
      + cfmKey(-3, -10.5, .8)
      + cfmP('M-11 -3C-12 -11 -4 -13 3 -11C8 -10 12 -7 14 -4L12 -2.5H-10Z', cfmG('st'))
      + cfmRiv([[-6, -6], [0, -7.5]], .7) + cfmHl('M-7 -10.5Q-1 -12.5 4 -10.5')
      + `<g data-hd>${cfmC(5, -11, 3, cfmG('cu'), 1)}<circle cx="13.6" cy="-4" r="1.1" fill="#e0603a" stroke="${CFM_O}" stroke-width=".6"/><circle cx="9.4" cy="-7.4" r="1" fill="#1a0e08"/>`
      + `<path data-wh d="M12.5 -4.5L17 -6.5M12.5 -3.8L17.5 -3.5" stroke="#d8d0c0" stroke-width=".5"/></g>`
      + `<g transform="translate(-6 -3.2)">${cfmGear(0, 0, 2, 6, cfmG('br'), 'data-wl')}</g><g transform="translate(7 -3.2)">${cfmGear(0, 0, 2, 6, cfmG('br'), 'data-wl')}</g></g>`,
    plan(a){ cfmPlan(a, [{k:'run', d:.9, dx:70}, {k:'sniff', d:1.2}, {k:'run', d:.6, dx:40}, {k:'back', d:.9}, {k:'run', d:1.1, dx:120}]); },
    tick(a){ const {s, u, sec} = cfmSeg(a); const run = s.k === 'run';
      if(run) a.x = s.x0 + a.dir * s.dx * (.5 * u + .5 * cfmSm(u));
      a.wr = (a.wr || 0) + (run ? a.dt * 900 : 0); a.qa('[data-wl]').forEach(w => cfmT(w, `rotate(${a.wr.toFixed(0)})`));
      a.yo = 0;
      const sn = s.k === 'sniff' ? Math.sin(sec * 18) * 3 * cfmSm(sec / .2) : 0;
      a.flip = s.k === 'back' && sec > .2 && sec < s.d - .2 ? -1 : 1;
      cfmT(a.q('[data-hd]'), `rotate(${(sn + (s.k === 'sniff' ? 8 : 0)).toFixed(1)} 4 -9)`);
      cfmT(a.q('[data-tl]'), `rotate(${(8 * Math.sin(a.t * (run ? 14 : 4))).toFixed(1)} -11 -5)`);
      cfmKeySpin(a, run ? 14 : 2.5); } },

  /* 5) Dampf-Eule: fliegt an, landet auf der Rohrkappe, dreht den Kopf, pustet Dampf aus den Ohrventilen, fliegt weiter */
  owl: {name:'Steam Owl', sc:1.35, air:true,
    svg(){ const wing = (s) => `<g data-w="${s}">${cfmP(`M${-9 * s} -28C${-17 * s} -24 ${-18 * s} -12 ${-12 * s} -3C${-9 * s} -8 ${-8 * s} -18 ${-9 * s} -28Z`, cfmG('cu'), 1.3)}<path d="M${-12 * s} -22L${-15 * s} -14M${-11 * s} -16L${-13.5 * s} -8" stroke="${CFM_O}" stroke-width=".8"/></g>`;
      return `<g data-steam>${[0, 1, 2, 3].map(i => `<circle data-p="${i}" r="3" fill="#e8dcd0" opacity="0"/>`).join('')}</g>` + wing(1) + wing(-1)
        + `<ellipse cx="0" cy="-17" rx="10.5" ry="13.5" fill="${cfmG('cu')}" stroke="${CFM_O}" stroke-width="1.4"/>`
        + cfmP('M-6 -24Q0 -27 6 -24L5 -7Q0 -4 -5 -7Z', cfmG('br'), 1) + `<path d="M-5 -19H5M-5 -14H5M-4.5 -9.5H4.5" stroke="#7a4a24" stroke-width=".8"/>`
        + `<path d="M-4 -4L-5 0M-1.5 -4L-1.5 0M1.5 -4L1.5 0M4 -4L5 0" stroke="#e0a845" stroke-width="1.6" stroke-linecap="round"/>`
        + `<g data-hd>` + cfmP('M-9 -40L-11 -50L-4 -43Z', cfmG('br'), 1.1) + cfmP('M9 -40L11 -50L4 -43Z', cfmG('br'), 1.1)
        + cfmC(0, -35, 10.5, cfmG('br'), 1.4) + `<g data-face>` + cfmC(-4.3, -35.5, 4.2, '#3a2418', 1.2) + cfmC(4.3, -35.5, 4.2, '#3a2418', 1.2)
        + `<circle data-eye cx="-4.3" cy="-35.5" r="2.7" fill="${cfmG('gl')}"/><circle data-eye cx="4.3" cy="-35.5" r="2.7" fill="${cfmG('gl')}"/>`
        + `<circle cx="-4" cy="-35.5" r="1.1" fill="#1a0e08"/><circle cx="4.6" cy="-35.5" r="1.1" fill="#1a0e08"/>`
        + cfmP('M-1.6 -31.5L0 -28.5L1.6 -31.5Z', '#e0703a', .9) + `</g>` + cfmHl('M-7 -41Q-3 -44 2 -44') + `</g>`; },
    plan(a, o){ const [px, py] = o.perch || [188, 452]; a.P = [px, py]; a.A = [px - 260, py - 150]; a.B = [px + 340, py - 190]; a.T = 6.4; a.dir = 1; },
    tick(a){ const t = a.t, [px, py] = a.P, T = a.T; let x, y, fly = 0, hd = 0, face = 0;
      const bez = (p0, c, p1, u) => [(1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * c[0] + u * u * p1[0], (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * c[1] + u * u * p1[1]];
      if(t < 1.8){ const u = cfmSm(t / 1.8) * .6 + (t / 1.8) * .4; [x, y] = bez(a.A, [px - 90, py - 150], a.P, u); fly = 1 - cfmSm((t - 1.4) / .4); }
      else if(t < T - 1.6){ x = px; y = py; const s = t - 1.8;
        face = s < .5 ? 0 : s < 1.2 ? -cfmSm((s - .5) / .3) : s < 2 ? -1 + 2 * cfmSm((s - 1.2) / .35) : 1 - cfmSm((s - 2) / .4);
        hd = face * 14; const land = Math.max(0, 1 - s / .3); y += land * 2; }
      else { const u = (t - (T - 1.6)) / 1.6; [x, y] = bez(a.P, [px + 60, py - 40], a.B, u * u); fly = cfmSm(u / .15); }
      a.x = x; a.y = y; a.yo = 0;
      const fp = Math.sin(t * 15), wa = fly ? (-30 - 70 * (fp * .5 + .5)) * fly : 0;
      cfmT(a.q('[data-w="1"]'), `rotate(${(-wa).toFixed(1)} -9 -27)`); cfmT(a.q('[data-w="-1"]'), `rotate(${wa.toFixed(1)} 9 -27)`);
      cfmT(a.q('[data-hd]'), `rotate(${(hd * .3).toFixed(1)} 0 -26)`); cfmT(a.q('[data-face]'), `translate(${(face * 3.2).toFixed(2)} 0) scale(${(1 - Math.abs(face) * .18).toFixed(3)} 1)`);
      // Dampf aus den Ohrventilen: zwei Stöße während des Sitzens
      const s = t - 1.8, pz = [[1.4, -1], [1.55, 1], [2.1, 1], [2.25, -1]];
      a.qa('[data-p]').forEach((c, i) => { const [b, sd] = pz[i], v = (s - b) / 1.1;
        if(v <= 0 || v >= 1){ c.setAttribute('opacity', 0); return; }
        c.setAttribute('cx', (sd * (10 + 10 * v)).toFixed(1)); c.setAttribute('cy', (-48 - 22 * v).toFixed(1)); c.setAttribute('r', (2.5 + 7 * v).toFixed(1)); c.setAttribute('opacity', (.6 * (1 - v)).toFixed(2)); }); } },

  /* 6) Uhrwerk-Spinne: seilt sich an einer Kette vom Laternen-Ausleger ab, schaukelt, Beine zucken, zieht sich wieder hoch */
  spider: {name:'Clockwork Spider', sc:1.25, air:true,
    svg(){ let legs = ''; for(const s of [1, -1]) for(let i = 0; i < 4; i++){ const ry = -1 + i * 2.6;
        legs += `<g data-l="${i}" data-s="${s}" data-ry="${ry}"><path d="M${3 * s} ${ry}L${(12 + i) * s} ${ry - 7 + i * 2.5}L${(17 + i * 1.5) * s} ${ry + 4 + i * 3.2}" fill="none" stroke="${CFM_O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><path d="M${3 * s} ${ry}L${(12 + i) * s} ${ry - 7 + i * 2.5}L${(17 + i * 1.5) * s} ${ry + 4 + i * 3.2}" fill="none" stroke="${i % 2 ? '#a8702c' : '#c88a4a'}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></g>`; }
      return `<path data-th d="M0 -8V-100" stroke="#8a8a90" stroke-width="1" stroke-dasharray="2 1.5"/><g data-bd>${legs}`
        + cfmC(0, -3, 8.5, cfmG('cu'), 1.4) + cfmGear(0, -4, 3.6, 8, cfmG('br'), 'data-g') + cfmHl('M-5 -8Q-2 -10.5 2 -10')
        + cfmC(0, 7, 5.5, cfmG('dk'), 1.3) + `<g data-eyes>${[[-2.2, 7.5], [2.2, 7.5], [-1, 10], [1, 10]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i < 2 ? 1.2 : .8}" fill="#ff5a3a"/>`).join('')}</g>`
        + `<path d="M-1.5 12L-1 14.5M1.5 12L1 14.5" stroke="${CFM_O}" stroke-width="1"/></g>`; },
    plan(a, o){ const [sx, sy] = o.anchor || [1104, 404]; a.An = [sx, sy]; a.T = 5.6; a.dir = 1; },
    tick(a){ const t = a.t, T = a.T, [sx, sy] = a.An, drop = 78;
      const d = t < 2 ? cfmSm(t / 2) : t < T - 1.8 ? 1 + .04 * Math.sin((t - 2) * 3) : 1 - cfmSm((t - (T - 1.8)) / 1.6);
      const len = 12 + drop * d, sw = 6 * Math.sin(t * 1.6) * Math.min(1, d * 1.5);
      a.x = sx; a.y = sy + len; a.yo = 0; a.rot = sw;
      cfmT(a.q('[data-th]'), `scale(1 ${(len / 100 / a.sc).toFixed(3)})`);
      const turn = t > 2.1 && t < 3.7 ? Math.cos((t - 2.1) / 1.6 * Math.PI * 2) : 1;
      cfmT(a.q('[data-bd]'), `scale(${(.55 + .45 * Math.abs(turn)).toFixed(3)} 1)`);
      const climb = t > T - 1.8;
      a.qa('[data-l]').forEach(l => { const i = +l.dataset.l, s = +l.dataset.s, ry = +l.dataset.ry;
        const tw = climb ? 14 * Math.sin(t * 16 + i * 1.6) : 4 * Math.sin(t * 2.4 + i) + (Math.sin(t * 5 + i * 2) > .93 ? 10 : 0);
        cfmT(l, `rotate(${(tw * s).toFixed(1)} ${3 * s} ${ry})`); });
      cfmT(a.q('[data-g]'), `rotate(${(t * 90).toFixed(0)})`);
      a.q('[data-eyes]').setAttribute('opacity', (.7 + .3 * Math.sin(t * 4)).toFixed(2)); } },

  /* 7) Uhrwerk-Käfer: krabbelt im Dreifußgang, hält an, klappt den Panzer auf und surrt kurz mit den Zahnradflügeln */
  beetle: {name:'Clockwork Beetle', sc:1.35, shw:15,
    svg(){ const leg = (i, hx, far) => `<g data-leg="${i}" data-hx="${hx}"><path d="M${hx} -7L${hx - 3} -3L${hx - 1.5} 0" fill="none" stroke="${far ? '#3a2a24' : CFM_O}" stroke-width="${far ? 1.6 : 1.9}" stroke-linejoin="round" stroke-linecap="round"/></g>`;
      return `<g data-bd>${leg(0, -7, 1)}${leg(1, 1, 1)}${leg(2, 8, 1)}`
        + `<g data-ant><path d="M14 -11L20 -18L23 -18M13 -10L21 -15L24 -14" fill="none" stroke="${CFM_O}" stroke-width="1"/><circle cx="23" cy="-18" r="1" fill="#e0a845"/><circle cx="24" cy="-14" r="1" fill="#e0a845"/></g>`
        + cfmP('M-14 -6Q-15 -10 -10 -11H10Q14 -10 13 -6Z', cfmG('dk'), 1.2)
        + `<g data-wings opacity="0"><ellipse cx="-8" cy="-21" rx="11" ry="4.5" fill="#d8e8f0" fill-opacity=".45" stroke="#b8a070" stroke-width=".8" transform="rotate(-24 2 -14)"/><g transform="rotate(-24 2 -14)">${cfmGear(-8, -21, 2.4, 7, '#c8903a', 'data-wg')}</g></g>`
        + cfmC(14, -8, 4.6, cfmG('dk'), 1.2) + `<circle cx="16" cy="-9" r="1.2" fill="#7affd0" opacity=".9"/><path d="M18 -6L21 -4.5L18.5 -3.5" fill="none" stroke="${CFM_O}" stroke-width="1"/>`
        + `<g data-sh>` + cfmP('M11 -8C10 -21 -12 -21 -16 -7Z', cfmG('cu'), 1.4) + `<path d="M10.5 -8C6 -14 -6 -15 -15.5 -7.5" fill="none" stroke="#5a2a14" stroke-width="1"/>`
        + cfmRiv([[-10, -11], [-4, -14.5], [3, -14.5], [8, -11]], .8) + cfmHl('M-8 -15Q-2 -18 4 -17') + `</g>`
        + `${leg(3, -6, 0)}${leg(4, 2, 0)}${leg(5, 9, 0)}</g>`; },
    plan(a){ cfmPlan(a, [{k:'crawl', d:1.8, dx:50}, {k:'buzz', d:1.8}, {k:'crawl', d:1.7, dx:46}]); },
    tick(a){ const {s, u, sec} = cfmSeg(a); const mv = s.k === 'crawl';
      if(mv){ a.x = s.x0 + a.dir * s.dx * u; a.cp = (a.cp || 0) + a.dt / .42; }
      a.qa('[data-leg]').forEach((l, i) => { const hx = +l.dataset.hx, grp = (i === 0 || i === 2 || i === 4) ? 0 : .5;
        cfmT(l, `rotate(${(mv ? 22 * Math.sin(2 * Math.PI * (a.cp + grp)) : 0).toFixed(1)} ${hx} -7)`); });
      const open = s.k === 'buzz' ? cfmSm((sec - .2) / .35) * (1 - cfmSm((sec - s.d + .5) / .35)) : 0;
      cfmT(a.q('[data-sh]'), `rotate(${(34 * open).toFixed(1)} 10 -8)`);
      const w = a.q('[data-wings]'); w.setAttribute('opacity', open.toFixed(2));
      cfmT(w, `translate(0 ${(-.8 * Math.abs(Math.sin(a.t * 60)) * open).toFixed(2)})`);
      a.qa('[data-wg]').forEach(g => cfmT(g, `rotate(${(a.t * 600).toFixed(0)})`));
      a.yo = mv ? 3 * (1 - Math.cos(22 * Math.abs(Math.sin(2 * Math.PI * a.cp)) * Math.PI / 180)) : 0;   // Füße bleiben am Boden
      cfmT(a.q('[data-ant]'), `rotate(${(4 * Math.sin(a.t * (mv ? 6 : 3))).toFixed(1)} 14 -10)`); } },
};

/* Start eines mechanischen Tiers (gleiches Muster wie cfaSpawn).
   Bodentiere: Fußpunkt (y=0 im Tier) liegt jedes Bild exakt auf der Bodenlinie (citCampGroundY + CFM_FOOT); der Schatten bleibt am Boden,
   a.yo (in Tier-Einheiten) hebt nur den Körper an (z. B. Hüpfer), der Schatten wird dann kleiner. */
const CFM_FOOT = 3;   // Füße knapp unter der Kante, also sichtbar auf der Bodenfläche
function cfmSpawn(kind, o){
  o = o || {};
  const L = cfaLayer(); if(!L) return false;
  cfaKill();
  if(!L.querySelector('.cfm-defs')) L.insertAdjacentHTML('afterbegin', cfmDefs());
  const M = CFM[kind];
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', 'cfa-a cfm'); g.setAttribute('filter', 'url(#cfaNight)');
  g.innerHTML = (M.air ? '' : `<ellipse class="cfa-gs" cx="0" cy="0" rx="${M.shw || 12}" ry="2" fill="#000" opacity=".36"/>`) + `<g class="cfa-bd"><g class="cfm-lift">${M.svg()}</g></g>`;
  L.appendChild(g);
  const a = {kind, M, el:g, bd:g.querySelector('.cfa-bd'), lift:g.querySelector('.cfm-lift'), gs:g.querySelector('.cfa-gs'), t:0, dt:0, yo:0, rot:0, flip:1, sc:M.sc * cfaRnd(.95, 1.05),
    dir:o.dir || (Math.random() < .5 ? 1 : -1), y:o.y != null ? o.y : 0, x:o.x != null ? o.x : cfaRnd(220, 900)};
  a.q = s => g.querySelector(s); a.qa = s => [...g.querySelectorAll(s)];
  g.querySelectorAll('[data-key]').forEach(k => { const p = k.querySelector('path'); k._x = p ? parseFloat(p.getAttribute('d').slice(1)) + .7 : 0; });
  M.plan(a, o);
  CFA_ST.cur = a; CFA_ST.last = kind;
  let t0 = performance.now();
  const step = now => { const dt = Math.min(.1, (now - t0) / 1000); t0 = now;
    if(CFA_ST.cur !== a || !a.el.isConnected) return;
    a.t += dt; a.dt = dt;
    try { M.tick(a); } catch(e){ console.error(e); cfaKill(); return; }
    const f = cfmSm(a.t / .6) * (1 - cfmSm((a.t - (a.T - .6)) / .6)), sc = a.sc * (M.air ? 1 : 1 - .06 * (1 - f));
    if(!M.air) a.y = citCampGroundY(a.x) + CFM_FOOT;
    g.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`);
    a.bd.setAttribute('transform', `rotate(${(a.rot || 0).toFixed(1)}) scale(${(a.dir * a.flip * sc).toFixed(3)} ${sc.toFixed(3)})`);
    a.lift.setAttribute('transform', `translate(0 ${(a.yo || 0).toFixed(2)})`);
    if(a.gs){ const h = Math.max(0, -(a.yo || 0)), k = sc * Math.max(.55, 1 - h * .05); a.gs.setAttribute('transform', `scale(${k.toFixed(3)} ${sc.toFixed(3)})`); a.gs.setAttribute('opacity', (.36 * Math.max(.5, 1 - h * .06)).toFixed(3)); }
    g.setAttribute('opacity', f.toFixed(3));
    if(a.t >= a.T){ cfaKill(); return; }
    CFA_ST.raf = requestAnimationFrame(step); };
  CFA_ST.raf = requestAnimationFrame(step);
  return a;
}
