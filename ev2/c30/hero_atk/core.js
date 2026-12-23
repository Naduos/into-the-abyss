/* ===== HERO_ATK (23.12., eingehängt über ev2/hero_atk.py): Angriffe der Helden mit den neuen Figuren (HR6). Braucht hero_rev/core.js, die Figuren und enemy_atk/fx.js =====
   Rein optisch und koop-sicher: liest nur S, kein rng(), keine zusätzliche Wartezeit. Schaden, Zahl und Todeszeitpunkt bleiben, wo sie waren.
   Ablauf:  retrigger(h.el,'lunge') (120 ms vor dem Schaden) = Ausholen  ->  gxAtkFlush ruft ATK_FX[spec].hit/area/pierce  ->  D ms später Kontakt = Schadenszahl (wie bisher).
   Zeit im Clip: ms, 0 = KONTAKT, negativ = Ausholen und Anlauf, positiv = Nachhall und Rückweg.
   Clip: {w:Ausholen ms, D:Ende ms, tr:{spur:[[ms, wert, kurve]]}, reach:[teil, x, y], at:'front'|'mid'|'back'|'far'|'none', dx, dy, fx(c), hit(c, i, box), post(T, c, t, x), fn(c, t)}   (x = Angaben zum Schlag: x.B Kästen der Ziele, x.tm Trefferzeiten)
     tr = Steuerspuren der Figur (siehe hero_rev/README.md, Werte ZUSÄTZLICH zur Grundbewegung) und dazu:
     go 0..1 Weg zum Ziel (reach-Punkt trifft das Ziel bei t = 0), hop Sprunghöhe in Einheiten, rr/rsx/rsy Neigung und Stauchung der ganzen Figur um den Fußpunkt, gox freier Versatz in Einheiten,
     g2 0..1 = Anteil des Wegs vom ersten zum letzten Ziel (läuft von selbst mit den Trefferzeiten mit: hindurchstürmen).
   Mehrere Schläge und schnelle Kartenfolgen stehen in einer Warteschlange: der nächste Clip übernimmt weich aus der aktuellen Haltung, nie vor dem Kontakt des vorigen.
   Die Bewegung rechnet live (Haltung -> solve() -> transform/opacity je Teil). HR6.play und HR6.stop auf derselben Figur beenden sie sauber, die Figur gleitet dann heim. */
const HATK = window.HATK = (() => {
  const H = HR6, FX = window.ENFX, OL = H.OL, val = H.val, SPEC = {}, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, n = v => +(+v).toFixed(2), io = t => t * t * (3 - 2 * t);
  const off = () => (typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD) || H.still();
  const spd = () => Math.min(8, Math.max(.25, (typeof OPT !== 'undefined' && +OPT.speed) || 1)), T_ = ms => ms / spd(), zz = () => { try { return stageScale(); } catch(x){ return 1; } };
  const LUNGE = 153;                                        // ms vom Ausholen (lunge) bis zum Aufruf der Wirkung: sleep(120) und zwei Bilder
  const svgOf = h => h && h.el && h.el.querySelector('.sprite > svg.hr-fig'), figOf = svg => svg && H.FIG[svg.dataset.hr];
  const def = h => h && h.hero && SPEC[h.spec], takes = h => { if(off() || h.dead) return null; const d = def(h), f = d && figOf(svgOf(h)); return f && d.fig.test(f.key) ? d : null; };

  /* ---------- Haltung ---------- */
  const FACE = [['mth', 'mth2', 'mthL', 'mO', 'mo', 'mE', 'mS', 'mx'], ['lidh', 'lid', 'wide'], ['brow', 'brow2']];     // wie in hero_rev/core.js: von sich ersetzenden Teilen ist immer genau eines zu sehen
  const face = (fig, T) => { for(const g0 of FACE.concat(fig.face || [])){ const g = g0.filter(k => T[k] && T[k].op != null); if(!g.length) continue; if(g.length === 1){ if(g[0] === 'lid' || !FACE.includes(g0)) T[g[0]].op = T[g[0]].op >= .5 ? 1 : 0; continue; } let b = null, m = .02; for(const k of g) if(T[k].op >= m){ m = T[k].op; b = k; } for(const k of g) T[k].op = k === b ? 1 : 0; } return T; };
  const hardOf = fig => fig._ha || (fig._ha = (() => { const fr = H.frames(fig, {D:fig.T, tr:{}}, 0, 40 / fig.T, true), s = new Set(); for(const k in fr[0]) if(fr[0][k] && fr[0][k].op != null && fr.every(f => !f[k] || f[k].op === 0 || f[k].op === 1)) s.add(k); return {is:k => s.has(k) || !!(fig.hard && fig.hard.test(k))}; })());
  const ROOT = ['go', 'hop', 'rr', 'rsx', 'rsy', 'gox', 'g2'], ONE = {rsx:1, rsy:1}, dflt = k => ONE[k] || 0;
  const sample = (clip, t) => { const q = {}; for(const k in clip.tr) q[k] = val(clip.tr[k], t); return q; };
  const LAG = 9;                                                                                        // schnelle Schläge schleudern Umhang und Busch sonst bis in die Waagerechte
  /* Steuerwerte -> Teile. L = Federn der Figur (nur im laufenden Betrieb) */
  function pose(fig, q, ph, clip, t, lag, dt, x){ const c = {t:ph * fig.T, ph}; fig.breath(c, q._k == null ? 1 : q._k); for(const k in q) if(!ROOT.includes(k) && k[0] !== '_') c[k] = (c[k] || 0) + q[k];
    if(lag) for(const k in fig.lag || {}){ const L = fig.lag[k], s = L.src(c), z = lag[k] || (lag[k] = {y:s, v:0}), m = Math.max(1, Math.ceil(dt / .006)), hh = dt / m; for(let i = 0; i < m; i++){ z.v += (L.w * L.w * (s - z.y) - 2 * L.z * L.w * z.v) * hh; z.y += z.v * hh; } z.o = Math.max(-LAG, Math.min(LAG, (z.y - s) * L.g)); c[k] = (c[k] || 0) + z.o; }
    if(clip && clip.fn) clip.fn(c, t); const T = face(fig, fig.solve(c)); if(clip && clip.post) clip.post(T, c, t, x); return T; }
  const FOOT = [62, 157], ANG = /^(ra|la|ma|axa|sha|ha|hw)$/, mixv = (k, a, b, f) => { if(ANG.test(k)) a += 360 * Math.round((b - a) / 360); return a + (b - a) * f; };     // Winkel auf kurzem Weg überblenden
  const rootXY = (q, p) => { const a = (q.rr || 0) * H.R, sx = q.rsx == null ? 1 : q.rsx, sy = q.rsy == null ? 1 : q.rsy, x = (p[0] - FOOT[0]) * sx, y = (p[1] - FOOT[1]) * sy; return [FOOT[0] + (q.gox || 0) + x * Math.cos(a) - y * Math.sin(a), FOOT[1] - (q.hop || 0) + x * Math.sin(a) + y * Math.cos(a)]; };

  /* ---------- Laufwerk ---------- */
  /* FR: clip.front = der Held läuft vor den Gegnern durch (sonst liegen Gegner immer davor) */
  const RS = new WeakMap(), RUN = new Set(); let raf = 0, FR = false; const kick = () => { if(!raf) raf = requestAnimationFrame(tick); };
  function rec(h){ const svg = svgOf(h), fig = figOf(svg); if(!svg || !fig) return null; let R = RS.get(h); if(R && R.svg === svg && R.fig === fig) return R;
    if(!R){ R = {h, q:[], cur:null, lag:{}, g:[0, 0], v:{}}; RS.set(h, R); } R.svg = svg; R.fig = fig; R.els = [...svg.querySelectorAll('[data-hp]')].map(e => [e, e.dataset.hp, '', '']); R.sh = svg.querySelector('.a3-sh'); R.hard = hardOf(fig); R.lagOk = false; return R; }
  function measure(R){ const s = R.svg.style.transform; R.svg.style.transform = 'none'; const r = R.svg.getBoundingClientRect(), sp = R.svg.parentNode.getBoundingClientRect(); R.svg.style.transform = s; const vb = R.svg.viewBox.baseVal; R.k = Math.min(r.width / vb.width, r.height / vb.height); R.ox = r.left + (r.width - vb.width * R.k) / 2 - vb.x * R.k; R.oy = r.top + (r.height - vb.height * R.k) / 2 - vb.y * R.k; R.css = r.width / (parseFloat(getComputedStyle(R.svg).width) || r.width); R.r = {x:r.left, y:r.top, w:r.width, h:r.height}; }
  const fake = R => ({playState:'running', currentTime:0, effect:{getTiming:() => ({duration:1e12, fill:'none'})}, cancel(){ drop(R); }});     // hält die Grundbewegung an, solange der Angriff läuft; HR6.stop/play rufen cancel
  const isMine = R => R.svg._hr && R.svg._hr.mine === R;
  function hold(R){ if(isMine(R)) return; H.stop(R.svg); R.svg._hr = {mine:R, an:[fake(R)], tm:[]}; if(document.getElementById('hrCss')) R.els.forEach(q => { q[0].style.animation = 'none'; }); if(R.zi == null){ R.zi = R.h.el.style.zIndex; R.h.el.style.zIndex = 31; R.h.el.classList.add('hatk'); } }
  const mark = (R, on) => { const k = R.svg._hrk; if(on){ if(!k || k.k === 'atk') R.svg._hrk = {k:'atk', r:3, t:performance.now() + 120}; } else if(k && k.k === 'atk') R.svg._hrk = null; };     // Vorrang im Heldenmodul (HRH): solange kein Ruhe-Moment, keine Trefferpose
  function tick(){ raf = 0; const now = performance.now(); for(const R of [...RUN]){ try { mark(R, 1); step(R, now); } catch(x){ console.error('hatk', x); end(R); } } const f = [...RUN].some(R => R.cur && R.cur.clip && (R.cur.clip.front || R.cur.big)); if(f !== FR){ FR = f; const p = document.getElementById('playerSide'); if(p) p.style.zIndex = f ? '2' : ''; } if(RUN.size) kick(); }
  const phase = R => (((performance.now() / 1000 + (+R.svg.dataset.hoff || 0)) % R.fig.T) / R.fig.T);
  /* Eintrag: {clip, C:Kontaktzeit (Uhrzeit ms), G:Weg, a:Startzeit, ta:Clipzeit beim Start} */
  /* Bis zum letzten Treffer läuft der Clip in echter Zeit: die Schadenszahlen kamen schon immer unabhängig vom Spieltempo. Erst Nachhall und Rückweg folgen OPT.speed */
  const tl = e => e.x && e.x.tm ? e.x.tm[e.x.tm.length - 1] : 0, tOf = (e, now) => { if(now >= e.C){ const x = now - e.C, L = tl(e); return x <= L ? x : L + (x - L) * spd(); } return e.C <= e.a ? 0 : lerp(e.ta, 0, (now - e.a) / (e.C - e.a)); };
  const way = (e, q, t) => e.G2 && q.g2 ? q.g2 * e.G2 * cl((t - e.x.tm[0]) / Math.max(1, e.x.tm[e.x.tm.length - 1] - e.x.tm[0])) : 0;
  function next(R, now){ const e = R.q[0]; if(!e) return; const c = R.cur; if(c){ const free = c.idle ? now : c.C + T_(c.clip.stay || 40); if(now < free) return; if(now < e.C - Math.max(e.clip.w, 60)) return; }
    R.q.shift(); const w = e.clip.w; e.a = now; e.ta = -Math.min(w, Math.max(0, e.C - now)); if(-e.ta < w) e.ta = -w + (w + e.ta) * (c && !c.idle ? .5 : .35);     // zu spät dran: Ausholen etwas kürzen, den Rest schneller spielen
    e.from = {...R.v}; e.fg = [...R.g]; e.bl = T_(c && !c.idle ? Math.min(90, Math.max(50, (e.C - now) * .45)) : 40); R.cur = e; R.G = null; }
  function step(R, now){ const h = R.h; if(!h.el || !h.el.isConnected){ end(R); return; } const s2 = svgOf(h); if(s2 && s2 !== R.svg){ const g = R.g, old = R.svg, was = isMine(R); if(was) old._hr = null; if(!rec(h)){ end(R); return; } if(old.isConnected){ glide(old, R.k, g); } if(s2._hr && !s2._hr.mine){ glide(s2, R.k, g); end(R, 1); return; } }     // Verwandlung mitten im Angriff: die neue Figur übernimmt Haltung und Weg
    hold(R); next(R, now); const e = R.cur; if(!e){ end(R); return; } const dt = cl((now - (R.at || now)) / 1000 * spd(), 0, .05); R.at = now;
    let t = e.idle ? 0 : tOf(e, now); const q = e.idle ? {} : sample(e.clip, t); if(!e.idle && !e.G) q.go = 0; const g2 = way(e, q, t); let gx = (q.go || 0) * (e.G ? e.G[0] : 0) + g2, gy = (q.go || 0) * (e.G ? e.G[1] : 0);
    const a0 = e.a2 || e.a; if(e.from && now - a0 < e.bl){ const f = io((now - a0) / e.bl); for(const k of new Set([...Object.keys(e.from), ...Object.keys(q)])){ const a = e.from[k] == null ? dflt(k) : e.from[k], b = q[k] == null ? dflt(k) : q[k]; q[k] = R.hs && R.hs.test(k) ? (f > .5 ? b : a) : mixv(k, a, b, f); } gx = lerp(e.fg[0], gx, f); gy = lerp(e.fg[1], gy, f); }
    if(!R.lagOk){ R.lagOk = true; for(let i = 0; i < 40; i++) pose(R.fig, {}, ((phase(R) - (40 - i) * .03 / R.fig.T) % 1 + 1) % 1, null, 0, R.lag, .03); }
    R.v = q; R.g = [gx, gy]; draw(R, q, pose(R.fig, q, phase(R), e.idle ? null : e.clip, t, R.lag, dt || .001, e.x));
    if(!R.q.length && (e.idle ? now - e.a > e.bl : t >= e.clip.D)){ if(!e.idle){ R.cur = {idle:1, a:now, from:{...q}, fg:[gx, gy], bl:T_(120), C:now}; R.rest = now; } else if(now - R.rest > T_(900) || Object.values(R.lag).every(z => Math.abs(z.v) < 1.2 && Math.abs(z.o || 0) < .5)) end(R); } }
  function draw(R, q, T){ const tr = H.tracks([T]); for(const x of R.els){ const o = tr[x[1]]; if(!o || !o[0]) continue; const a = o[0].transform, b = o[0].opacity; if(a != null && a !== x[2]) x[0].style.transform = x[2] = a; if(b != null){ const v = R.hard.is(x[1]) ? (+b >= .5 ? '1' : '0') : b; if(v !== x[3]) x[0].style.opacity = x[3] = v; } }
    const a = q.rr || 0, sx = q.rsx == null ? 1 : q.rsx, sy = q.rsy == null ? 1 : q.rsy, kc = R.k / R.css, vb = R.svg.viewBox.baseVal, fx = (FOOT[0] - vb.x) * kc, fy = (FOOT[1] - vb.y) * kc, X = R.g[0] / R.css + (q.gox || 0) * kc, Y = R.g[1] / R.css - (q.hop || 0) * kc;
    R.svg.style.transformOrigin = `${n(fx)}px ${n(fy)}px`; R.svg.style.transform = `translate(${n(X)}px,${n(Y)}px)` + (a ? ` rotate(${n(a)}deg)` : '') + (sx !== 1 || sy !== 1 ? ` scale(${n(sx)},${n(sy)})` : '');
    cast(R.svg, X, R.g[1] / R.css); if(R.sh){ const s = cl(1 - (q.hop || 0) / 150, .5); R.sh.style.transform = `translate(62px,157px)${a ? ` rotate(${n(-a)}deg)` : ''} translate(0,${n((q.hop || 0) / sy)}px) scale(${n(s)}) translate(-62px,-157px)`; } }
  /* der Schlagschatten aus lightfx.js liegt neben der Figur im Sprite und läuft mit (nur der Weg, nicht der Sprung) */
  const cast = (svg, x, y) => { for(const e of svg.parentNode ? svg.parentNode.children : []) if(e.classList.contains('lt-sh')) e.style.translate = x || y ? `${n(x)}px ${n(y)}px` : ''; };
  function rootOff(R){ const s = R.svg.style; s.transform = s.transformOrigin = ''; cast(R.svg, 0, 0); if(R.sh) R.sh.style.transform = ''; }
  function end(R, keep){ mark(R, 0); R.h.el.classList.remove('hatk'); RUN.delete(R); R.cur = null; R.q = []; R.v = {}; if(R.zi != null && R.h.el){ if(R.h.el.style.zIndex == 31) R.h.el.style.zIndex = R.zi; } R.zi = null; R.at = 0; R.lagOk = false; if(isMine(R)) R.svg._hr = null; R.svg._hb = null; R.els.forEach(x => { x[2] = x[3] = ''; x[0].style.animation = ''; }); if(!keep){ R.g = [0, 0]; rootOff(R); } }
  /* von außen beendet (Ruhe-Moment, Tod, Treffer-Pose): Teile gehören sofort dem neuen Clip, die Figur gleitet heim */
  /* der Held fällt mitten im Schlag: Schwungspur, noch ausstehende Treffer und Klänge gehen mit ihm. Die Schadenszahl steht schon fest und kommt trotzdem */
  function kill(R){ (R.tms || []).forEach(clearTimeout); (R.nod || []).forEach(d => d.remove()); (R.aud || []).forEach(g => { try { g.disconnect(); } catch(x){} }); R.tms = []; R.nod = []; R.aud = []; }
  let QUI = 1e9, AUD = null; const rec1 = (R, f) => { const L = FX.L(), a = new Set(L.children), p = AUD; AUD = R.aud = (R.aud || []).slice(-40); try { return f(); } finally { AUD = p; R.nod = (R.nod || []).filter(d => d.isConnected).concat([...FX.L().children].filter(d => !a.has(d))); } };     // merkt sich, was zu diesem Helden gehört
  function drop(R){ const g = R.g; if(R.h.dead) kill(R); end(R, 1); R.g = [0, 0]; if(R.sh) R.sh.style.transform = ''; if(Math.abs(g[0]) > 1) glide(R.svg, R.css, g); else rootOff(R); }
  function glide(svg, css, g){ const x = g[0] / css, y = g[1] / css, st = svg.style; st.transform = ''; st.transformOrigin = ''; cast(svg, 0, 0); const a = svg.animate([{transform:`translate(${n(x)}px,${n(y)}px)`}, {transform:`translate(${n(x * .5)}px,${n(y * .5 - 10)}px)`}, {transform:'translate(0,0)'}], {duration:T_(260), easing:'ease-in-out', composite:'add', id:'hatkHome'}); return a; }

  /* ---------- Ziele und Treffer ---------- */
  function box(u){ const s = u && u.el && (u.el.querySelector('.sprite > svg') || u.el.querySelector('.sprite')); if(!s) return null; const r = s.getBoundingClientRect(); if(!r.width) return null; const w = Math.min(r.width, r.height * .85), cx = r.left + r.width / 2;
    return {x:r.left, y:r.top, w, h:r.height, cx, cy:r.top + r.height * .55, top:r.top, bot:r.top + r.height * .95, front:cx - w * .2, back:cx + w * .2}; }
  const TG = new WeakMap();                                 // Held -> gewähltes Ziel der laufenden Karte (nicht am Helden selbst: das läge im Spielstand und im Koop-Abgleich)
  const ATM = new WeakMap();                                // Ziel -> Schadenszeitpunkt (ms), für die Zahl über dem Gegner
  { const _fire = gxDqFire; gxDqFire = function(t, ms){ if(ATM.has(t)){ ms = ATM.get(t); ATM.delete(t); } return _fire.call(this, t, ms); }; }
  /* Fehlschlag ("Miss!", Sandsturm): der Schlag läuft trotzdem. Geschosse fliegen über das Ziel hinweg, ein Hieb geht ins Leere, Treffer und Aufprallklang entfallen, das Wort kommt erst zur Trefferzeit */
  const MISS = new WeakSet(), away = (b, z) => b && {...b, x:b.x + b.w * .6 + 24 * z, cx:b.cx + b.w * .6 + 24 * z, front:b.front + b.w * .6 + 24 * z, back:b.back + b.w * .6 + 24 * z, y:b.y - b.h * .68, top:b.top - b.h * .68, cy:b.cy - b.h * .68};
  { const _ad = affixDmg; affixDmg = function(t, amount){ const h = S.actor; if(!(amount > 0) || off() || !h || !h.hero || !t || t.hero || S.dotTick || !h._gxCard || !takes(h)) return _ad.apply(this, arguments);
      const f = floatText, K = [], q = gxAtkQs.get(h), had = q && q.ts.includes(t) && !MISS.has(t); let r; floatText = function(u, x){ if(u === t && x === 'Miss!'){ K.push([...arguments]); return; } return f.apply(this, arguments); };
      try { r = _ad.apply(this, arguments); } finally { floatText = f; }
      if(!(r < 0)){ MISS.delete(t); return r; } const say = () => K.forEach(a => floatText(...a));
      if(!had && gxAtk(h, t)){ MISS.add(t); (t._dq = t._dq || []).push({hp:t.hp, blk:t.block || 0, t0:performance.now(), fn:say}); } else say(); return r; }; }
  /* Gegner federt zurück: dx/dy in px, r in Grad, um den Fußpunkt. Er kippt immer dorthin, wohin er geschoben wird (weg vom Treffer) */
  function react(u, o = {}){ const sp = u && u.el && u.el.querySelector('.sprite'); if(!sp) return; const z = 1, dx = (o.dx == null ? 12 : o.dx) * z, dy = o.dy || 0, r0 = o.r == null ? 5 : o.r, r = Math.abs(dx) > 5 ? Math.abs(r0) * Math.sign(dx) : r0, sq = o.sq || 0, org = getComputedStyle(sp).transformOrigin;
    const pv = `translate(0,${n(sp.offsetHeight * .45)}px)`, pb = `translate(0,${n(-sp.offsetHeight * .45)}px)`, K = (f, s = f) => `translate(${n(dx * f)}px,${n(dy * f)}px) ${pv} rotate(${n(r * f)}deg) scale(${n(1 + sq * .7 * s)},${n(1 - sq * s)}) ${pb}`;
    sp.animate([{transform:K(0)}, {transform:K(1), offset:.16}, {transform:K(.92), offset:.3}, {transform:K(-.12), offset:.72}, {transform:K(0)}], {duration:T_(o.ms || 340), delay:T_(o.delay || 0), easing:'ease-out', composite:'add'}); }
  const shake = (px, delay = 0) => { const st = document.getElementById('stage') || document.body; st.animate([{transform:'translate(0,0)'}, {transform:`translate(${n(px * .3)}px,${n(px)}px)`}, {transform:`translate(${n(-px * .3)}px,${n(-px * .5)}px)`}, {transform:`translate(0,${n(px * .2)}px)`}, {transform:'translate(0,0)'}], {duration:T_(230), delay:T_(delay), composite:'add'}); };

  const cardOf = h => h._gxCard || h._atkCard || {};
  const guess = h => { const c = cardOf(h), a = h._gxAtkType || c.atk; return c.aoe || a === 'aoe' ? 'area' : a === 'pierce' ? 'pierce' : a === 'splash' ? 'splash' : (c.hitsMax || c.hits || 1) > 1 ? 'multi' : 'single'; };
  const seq = c => Array.isArray(c) ? c : [c];
  function pick(d, h, kind, k){ const key = (cardOf(h).name || '').toLowerCase().replace(/[^a-z]+/g, ''); let nm = d.card && d.card(key, kind, cardOf(h), h); let L = nm && d.clips[nm] || d.clips[kind] || (kind === 'splash' ? d.clips.area : null) || d.clips.single; L = seq(L); return k < L.length ? L[k] : L[1 + (k - 1) % (L.length - 1)] || L[0]; }
  function ready(h){ const d = takes(h), R = d && rec(h); if(!R) return false; const kind = guess(h), clip = pick(d, h, kind, 0), now = performance.now(); R.hs = d.hs; if(!R.cur) measure(R); if(R.q.some(e => e.open)) R.q = R.q.filter(e => !e.open);
    const e = {clip, kind, open:1, C:now + T_(LUNGE - 33) + 33 + d.D}; const AL = alive(), tg = TG.get(h), t0 = tg && !tg.dead && tg.el ? tg : (h._gxAtkType === 'back' ? AL[AL.length - 1] : AL[0]), ts = kind === 'area' ? AL : t0 ? [t0] : [];     // vermutetes Ziel, damit der Anlauf nicht auf den Schaden warten muss; stimmt es nicht, lenkt strike() um
    e.x = {tm:[0], B:ts.map(box), R}; e.big = huge(e, ts); const c = ctx(R, d, e, ts, 0, 1); goal(R, d, e, c); e.G2 = 0; R.q.push(e); RUN.add(R); if(clip.pre) try { rec1(R, () => clip.pre(c)); } catch(x){} step(R, now); kick();
    clearTimeout(R.tm); R.tm = setTimeout(() => { if(e.open){ e.open = 0; R.q = R.q.filter(x => x !== e); if(R.cur === e) rest(R); } }, T_(LUNGE + 420)); return true; }     // Karte ohne Treffer: zurück in die Ruhe
  function rest(R, ms = 200){ const now = performance.now(); R.cur = {idle:1, a:now, from:{...R.v}, fg:[...R.g], bl:T_(ms), C:now}; R.rest = now; R.q = []; RUN.add(R); kick(); }
  function ctx(R, d, e, ts, k, N){ const now = performance.now(), last = N > 1 && k === N - 1, z = zz(), clip = e.clip, c = {R, h:R.h, d, e, ts, k, N, last, clip, kind:e.kind, z, u:R.k, s:z * (last ? 1.12 : 1), st:R.fig.stage || 0, B:ts.map(box)};
    c.t = ms => { const L = tl(e); return Math.max(0, e.C - now + (ms <= L ? ms : L + (ms - L) / spd())) * spd(); };     // Clipzeit -> Verzögerung ab jetzt, vor T_()
    c.at = (ms, f) => { const id = setTimeout(() => { try { if(!R.h.dead) rec1(R, f); } catch(x){ console.error('hatk fx', x); } }, T_(c.t(ms))); R.tms = (R.tms || []).slice(-60); R.tms.push(id); return id; };
    c.scr = (T, q, p, t = 0) => { const w = rootXY(q, p); return [R.ox + w[0] * R.k + (q.go || 0) * (e.G ? e.G[0] : 0) + way(e, q, t), R.oy + w[1] * R.k + (q.go || 0) * (e.G ? e.G[1] : 0)]; };
    c.pose = t => { const q = sample(clip, t); return [pose(R.fig, q, phase(R), clip, t, null, 0, e.x), q]; };
    c.pt = (part, x, y, t = 0) => { const [T, q] = c.pose(t); return c.scr(T, q, T[part] ? H.on(T[part], [x, y]) : [x, y], t); };
    c.pts = (part, P, t = 0) => { const [T, q] = c.pose(t); return P.map(p => c.scr(T, q, H.on(T[part], p), t)); };
    c.foot = R.oy + FOOT[1] * R.k; return c; }
  /* Schadenszeitpunkte wie bisher: Fläche als wandernde Front (Band), Durchbohren mit Abstand */
  function times(d, ts, mode, last){ if(mode === 'pierce') return ts.map((t, i) => i * (d.pierce || 190)); if(mode !== 'area') return [0]; if(d.area) return ts.map((t, i) => d.area(i)); const rs = ts.map(t => AX.sp(t).getBoundingClientRect()), sc = AX.sc(ts[0]), pad = (last ? 50 : 30) * sc, x0 = Math.min(...rs.map(r => r.left)) - pad, x1 = Math.max(...rs.map(r => r.right)) + pad; return rs.map(r => 50 + 230 * cl((r.left + r.width / 2 - x0) / (x1 - x0 || 1))); }
  /* Weg, damit der reach-Punkt im Moment des Kontakts am Ziel sitzt */
  function goal(R, d, e, c){ const clip = e.clip; e.G = [0, 0]; e.G2 = 0; if(!clip.reach || !c.B[0]) return; const [T, q] = c.pose(0), w = rootXY(q, H.on(T[clip.reach[0]], [clip.reach[1], clip.reach[2]])), px = R.ox + w[0] * R.k, X = F => clip.at === 'mid' ? F.cx : clip.at === 'back' ? F.back : F.front, L = c.B[c.B.length - 1] || c.B[0];
    e.G = [X(clip.at === 'far' ? L : c.B[0]) - px + (clip.dx || 0) * c.z, (c.B[0].bot - c.foot) * .85 + (clip.dy || 0) * c.z]; if(c.B.length > 1) e.G2 = X(L) - X(c.B[0]);
    const st = clip.at === 'back' && document.getElementById('stage'); if(st){ const over = c.scr(T, q, [62, 100])[0] + 50 * R.k - st.getBoundingClientRect().right; if(over > 0) e.G[0] -= over; } }     // hinter dem letzten Gegner am Bildrand: nicht aus dem Bild treten
  const huge = (e, ts) => ts.some(t => t.boss) || e.x.B.some(b => b && b.h > e.x.R.r.h * 1.35);
  function strike(h, ts, mode, nn, last){ if(mode === 'area' && !(SPEC[h.spec] || {}).area){ const X = new Map(ts.map(t => [t, AX.sp(t).getBoundingClientRect().left])); ts = [...ts].sort((a, b) => X.get(a) - X.get(b)); }     // Splash meldet das Hauptziel zuerst, die Bewegung läuft immer von links nach rechts
    const d = takes(h), R = d && rec(h); if(!R) return false; const now = performance.now(), N = Math.max(nn, h._gxHitsTotal || 1), k = nn - 1, ty = h._gxAtkType || cardOf(h).atk, kind = mode === 'pierce' ? 'pierce' : mode === 'area' ? (ty === 'splash' ? 'splash' : 'area') : N > 1 ? 'multi' : 'single'; R.hs = d.hs;
    let e = R.q.find(x => x.open) || (R.cur && R.cur.open ? R.cur : null); const clip = pick(d, h, kind, k), tm = times(d, ts, mode, last), C = now + d.D; clearTimeout(R.tm);
    if(!R.cur || R.cur.idle) measure(R);
    if(e && e.clip === clip){ if(R.cur === e){ e.a2 = e.a2 || e.a; e.ta = tOf(e, now); e.a = now; } } else { if(e){ R.q = R.q.filter(x => x !== e); if(R.cur === e){ R.cur = {idle:1, a:now, from:{...R.v}, fg:[...R.g], bl:0, C:now}; R.rest = now; } } e = {clip}; R.q.push(e); }
    e.open = 0; e.hit = 1; e.kind = kind; e.C = C; e.G0 = R.cur === e ? e.G : null; const mi = ts.map(t => MISS.delete(t)); e.x = {tm, B:ts.map((t, i) => mi[i] && !clip.reach ? away(box(t), zz()) : box(t)), R};
    e.big = huge(e, ts);     // große Gegner würden den Helden sonst verdecken
    const c = ctx(R, d, e, ts, k, N); c.tm = tm; c.mode = mode; c.B = e.x.B; c.mi = mi; c.B0 = mi.some(Boolean) ? ts.map(box) : c.B; c.miss = mi.every(Boolean);     // c.miss: gar keiner getroffen, Geschosse der Klassendatei fliegen dann weiter. c.B0: wo die Gegner wirklich stehen (Zielkreuz)
    const old = e.G0; goal(R, d, e, c); if(old && R.cur === e && Math.hypot(old[0] - e.G[0], old[1] - e.G[1]) > 3){ e.from = {...R.v}; e.fg = [...R.g]; e.a2 = now; e.bl = T_(70); }
    RUN.add(R); kick(); step(R, now);
    ts.forEach((t, i) => ATM.set(t, d.D + tm[i]));
    if(clip.fx) rec1(R, () => clip.fx(c)); ts.forEach((t, i) => { const f = clip.hit || d.hit; if(f && !mi[i]) c.at(tm[i], () => { const b = box(t) || c.B[i]; if(b) f(c, i, b, t); }); }); if(clip.snd !== 0) try { if(c.miss) QUI = SND.at(c, -12); rec1(R, () => (clip.snd || d.snd)(c)); } catch(x){} finally { QUI = 1e9; }
    return true; }

  /* Ohne Bewegung (reduzierte Bewegung, gefallener Held): nur Treffer, Klang und Zahl, zur selben Zeit wie sonst */
  function plain(d, ts, m, h, k){ pick(d, h, m === 'area' || m === 'pierce' ? m : (h._gxHitsTotal || 1) > 1 ? 'multi' : 'single', Math.max(0, (k || 1) - 1));     // card() legt beim Nightblade D fest
    const D = d.D, tm = times(d, ts, m, false); ts.forEach((t, i) => { ATM.set(t, D + tm[i]); if(!MISS.delete(t)) setTimeout(() => { if(t.el && t.el.isConnected && !t.dead){ retrigger(t.el, 'hit'); slashFx(t); if(!i) AUDIO.sfx('hit', {}); } }, D + tm[i]); }); }
  /* Wird der Held getroffen, während er vorn steht: Zahl, Schlagspur und Effekte erscheinen dort, wo er gerade ist */
  const off0 = u => { const R = u && u.hero && RS.get(u); return R && RUN.has(R) && Math.hypot(R.g[0], R.g[1]) > 6 && R.css ? R : null; }, shift = (R, e) => { if(e && e.style) e.style.translate = `${n(R.g[0] / R.css)}px ${n(R.g[1] / R.css)}px`; };
  const ride = (u, e) => { const go = () => { if(!e.isConnected) return; const R = off0(u); if(R) shift(R, e); else { e.style.transition = `translate ${T_(200)}ms ease-out`; e.style.translate = '0px 0px'; return; } requestAnimationFrame(go); }; requestAnimationFrame(go); };     // die Zahl geht mit, wenn der Held zurückspringt
  const follow = (f, go) => function(u){ const R = off0(u), a = R && u.el && new Set(u.el.children), r = f.apply(this, arguments); if(a) for(const e of u.el.children) if(!a.has(e)){ shift(R, e); if(go) ride(u, e); } return r; };
  floatText = follow(floatText, 1); gxHealFx = follow(gxHealFx, 1); gxBlockFx = follow(gxBlockFx, 1); slashFx = follow(slashFx);
  { const _p = AX.put; AX.put = function(u){ const r = _p.apply(this, arguments), R = off0(u); if(R) shift(R, r); return r; }; }
  { const _m = AX.mid; AX.mid = function(u){ const r = _m.apply(this, arguments), R = off0(u); if(R){ r.x += R.g[0]; r.y += R.g[1]; } return r; }; }

  /* ---------- Anmeldung ---------- */
  /* def: {fig:Muster der HR6-Schlüssel, D:ms von der Wirkung bis zum Kontakt (alter Wert!), pierce:Abstand 2. Ziel, area(i): fester Takt der Fläche statt des Bandes, clips:{single, multi:[..], area, pierce, splash, <eigene>}, card(name, kind, karte, held) -> Clipname, hit, snd, hs:Muster von Schaltspuren} */
  /* d.solve(T, c): Zusatz zur Haltung für eigene Spuren der Angriffe (z. B. Griff rutscht am Stiel). Die Figurdatei bleibt unberührt */
  function reg(spec, d){ SPEC[spec] = d; if(window.HRH && HRH.own) HRH.own.add(spec); if(d.solve) for(const f of Object.values(H.FIG)) if(d.fig.test(f.key) && !f._hs){ f._hs = f.solve; f.solve = c => { const T = f._hs(c); d.solve(T, c); return T; }; } const F = ATK_FX[spec] = ATK_FX[spec] || {}, wrap = (m, f) => { const o = F[m]; F[m] = function(h, t, k, last){ if(takes(h)){ try { if(f(h, t, k, last)) return; } catch(x){ console.error('hatk ' + spec, x); } } return o ? o.apply(this, arguments) : plain(d, [].concat(t), m, h, k); }; };
    wrap('hit', (h, t, k, l) => strike(h, [t], 'hit', k, l)); wrap('area', (h, ts, k, l) => strike(h, ts, 'area', k, l)); wrap('pierce', (h, ts, k, l) => strike(h, ts, 'pierce', k, l)); }
  if(window.document) document.head.insertAdjacentHTML('beforeend', '<style>#arena .unit.player.hatk.idle:not(.aim-out) .sprite,#arena .unit.player.hatk.idle .ax-idle{filter:none!important}</style>');     // wer noch zuschlägt, wird nicht als wartend abgedunkelt
  { const _pc = playCard; playCard = function(h, i, t){ if(h && h.hero && !off()) TG.set(h, t && t.el && !t.hero ? t : null); return _pc.apply(this, arguments); }; }
  { const _rt = retrigger; retrigger = function(el, cls){ if(cls === 'lunge' && !off() && el.classList.contains('player')){ const h = heroList().find(x => x.el === el); if(h && takes(h)) try { if(ready(h)) return; } catch(x){ console.error('hatk ready', x); } } return _rt.apply(this, arguments); }; }

  /* ---------- Effekte (Rest aus enemy_atk/fx.js) ---------- */
  /* Schwungspur der echten Waffe zwischen zwei Clipzeiten: a innen, b Spitze (Ruhekoordinaten im Teil) */
  function trail(c, o){ const N = o.seg || 14, P = []; for(let i = 0; i <= N; i++){ const t = lerp(o.t0, o.t1, i / N), [a, b] = c.pts(o.part, [o.a, o.b], t); P.push([a, b, t]); }
    const q = p => n(p[0]) + ' ' + n(p[1]), m = (p, r, f) => [lerp(p[0], r[0], f), lerp(p[1], r[1], f)], W = u => (o.w || .5) * Math.pow(u / N, .8), z = c.z;
    /* Kanten als weiche Kurven, jedes Stück deckend: außen dunkle Kontur, Farbe, helle Schneide. Kein Überblenden der Stücke, sonst sieht man die Nähte */
    const at = (u, f) => { u = cl(u, 0, N); const k = Math.min(N - 1, Math.floor(u)), v = u - k, g = d => { const p0 = P[Math.max(0, k - 1)][d], p1 = P[k][d], p2 = P[k + 1][d], p3 = P[Math.min(N, k + 2)][d]; return [0, 1].map(x => .5 * (2 * p1[x] + (p2[x] - p0[x]) * v + (2 * p0[x] - 5 * p1[x] + 4 * p2[x] - p3[x]) * v * v + (3 * p1[x] - p0[x] - 3 * p2[x] + p3[x]) * v * v * v)); }; return m(g(1), g(0), f); };
    const seg = (i, f0, f1, col, e) => { const a = [], b = []; for(let k = 0; k <= 3; k++){ const u = i + k / 3 * 1.06; a.push(q(at(u, f0(u)))); b.unshift(q(at(u, f1(u)))); } return `<path d="M${a.join('L')}L${b.join('L')}Z" fill="${col}"${e ? ` stroke="${col}" stroke-width="${n(e * z)}" stroke-linejoin="round"` : ''}/>`; };
    const Q = [[], [], [], [], [], []]; [.3, .64, 1].forEach((h, w) => { for(let i = 0; i < N; i++){ const o0 = u => W(u) * (1 - h) * .5, o1 = u => Math.max(.02, W(u) * (1 + h) * .5); Q[w].push(`<g opacity="0">${seg(i, o0, o1, OL, 4.4)}</g>`); Q[w + 3].push(`<g opacity="0">${seg(i, o0, o1, o.col || '#dfe8f4', .6)}${seg(i, o0, u => lerp(o0(u), o1(u), .36), o.core || '#fff')}</g>`); } });      // schmalere Fassungen unter der vollen: das Ende läuft beim Verschwinden spitz zu
    const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none'; d.innerHTML = `<svg width="2" height="2" style="display:block;overflow:visible">${Q.map(q => q.join('')).join('')}</svg>`; FX.L().appendChild(d); const fo = o.fade || 120, end = o.t1 + (o.hold || 0); let last = null;
    d.querySelectorAll('g').forEach((g, x) => { const i = x % N, t = c.t(P[i][2]), e = [.22, .11, 0][Math.floor(x / N) % 3] * fo + Math.max(t + 34, c.t(end) - fo * .35 + fo * Math.pow((i + 1) / N, 1.4)), D = Math.max(17, e - t); last = g.animate([{opacity:1}, {opacity:1}], {duration:T_(D), delay:T_(t)}); }); if(last) last.onfinish = () => d.remove(); }      // der Schweif zieht sich zur Waffe hin zusammen
  /* Fahrtlinien hinter der Figur beim Anlauf */
  function rush(c, o = {}){ const R = c.R, g = c.e.G[0]; if(Math.abs(g) < 50 * c.z) return; const m = o.n || 4, D = o.ms || 200; for(let i = 0; i < m; i++){ const y = R.r.y + R.r.h * [.4, .58, .74, .88][i % 4] + c.e.G[1] * .5, L = Math.min(150 * c.z, Math.abs(g) * .5) * [1, .7, .9, .6][i % 4], x = R.r.x + R.r.w * .35;
      const d = FX.el(`<path d="M0 0 Q${n(L * .7)} ${n(-3 * c.z)} ${n(L)} 0 Q${n(L * .7)} ${n(3 * c.z)} 0 0Z" fill="${o.col || '#fff3d6'}" stroke="${OL}" stroke-width="1.1" stroke-opacity=".5"/>`); FX.mv(d, [[0, x, y, 0, [.15, 1], 0], [.3, x + g * .25, y, 0, [.9, 1], .85], [.65, x + g * .6, y, 0, [1, 1], .7], [1, x + g * .82, y, 0, [.2, .6], 0]], D, c.t((o.t0 == null ? -D : o.t0) + i * 14)); } }
  /* Riss im Boden mit Glut: k = Länge, col = Glut */
  function crack(x, y, z, o = {}){ const k = o.k || 1, W = [['M0 0 L-10 2 L-18 -1.4 L-30 2.6 L-42 0', 3.6], ['M0 0 L9 2.6 L18 -1 L29 3 L42 .6', 3.6], ['M-10 2 L-15 6.6 M18 -1 L23 -5 M29 3 L34 7 M-18 -1.4 L-24 -5', 2.8], ['M0 0 L-3 5 L2 8.4', 3]], all = W.map(q => q[0]).join(' ');
    const d = FX.el(`<g transform="scale(${n(k)} ${n(k * .8)})">${W.map(([p, w]) => `<path d="${p}" fill="none" stroke="${OL}" stroke-width="${w + 1.6}" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}<path d="${all}" fill="none" stroke="${o.col || '#ffc24a'}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="${all}" fill="none" stroke="${o.hi || '#fff0b8'}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"/></g>`, z);
    FX.mv(d, [[0, x, y, 0, [.1, .5], 1], [.14, x, y, 0, [1.05, 1], 1], [.7, x, y, 0, [1, 1], 1], [1, x, y, 0, [1, .9], 0]], o.ms || 720, o.delay || 0); }

  /* ---------- Klang: kleine Bausteine, Pegel wie AUDIO atk (v), keine grellen Höhen. at = Sekunden bis zum Ton ---------- */
  const SND = (() => { let nb = null; const go = f => { if(off()) return; try { const A = AUDIO.state; if(!A || !A.ctx || !A.g || !A.g.sfx) return; f(A.ctx, A.g.sfx, A.g.sfxRev || A.g.sfx, A.ctx.currentTime + .005); } catch(x){} };
    const env = (c, t, a, p, d) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p * .72, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); if(AUD) AUD.push(g); return g; };
    const noise = c => { if(nb && nb.sampleRate === c.sampleRate) return nb; nb = c.createBuffer(1, c.sampleRate * 1.2, c.sampleRate); const d = nb.getChannelData(0); let s = 7; for(let i = 0; i < d.length; i++){ s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } return nb; };
    const swing = (at, d = .2, f0 = 300, f1 = 1300, v = .14, q = .9) => go((c, o, r, t) => { t += at; const s = c.createBufferSource(), x = c.createBiquadFilter(), g = env(c, t, d * .6, v, d * .4); s.buffer = noise(c); x.type = 'bandpass'; x.Q.value = q; x.frequency.setValueAtTime(f0, t); x.frequency.exponentialRampToValueAtTime(f1, t + d * .8); s.connect(x); x.connect(g); g.connect(o); s.start(t); s.stop(t + d + .1); });
    const thud = (at, f0 = 110, f1 = 40, d = .3, v = .42) => go((c, o, r, t) => { t += at; const s = c.createOscillator(), g = env(c, t, .003, v, d); s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(f1, t + d * .6); s.connect(g); g.connect(o); s.start(t); s.stop(t + d + .1); });
    const grit = (at, f = 420, q = .8, d = .22, v = .22, rev) => go((c, o, r, t) => { t += at; const s = c.createBufferSource(), x = c.createBiquadFilter(), g = env(c, t, .002, v, d); s.buffer = noise(c); x.type = 'bandpass'; x.frequency.value = Math.min(f, 3200); x.Q.value = q; s.connect(x); x.connect(g); g.connect(o); if(rev) g.connect(r); s.start(t, .1); s.stop(t + d + .1); });
    const ring = (at, fs, d = .5, v = .06, type = 'triangle') => go((c, o, r, t) => { t += at; fs.forEach((f, i) => { const s = c.createOscillator(), g = env(c, t, .003, v / (i + 1), d * (1 - i * .15)); s.type = type; s.frequency.value = Math.min(f, 1500); s.connect(g); g.connect(o); g.connect(r); s.start(t); s.stop(t + d + .1); }); });
    const q = f => (at, ...a) => { if(at < QUI) f(at, ...a); };     // Fehlschlag: kein Aufprall
    return {swing, thud:q(thud), grit:q(grit), ring:q(ring), at:(c, ms) => T_(c.t(ms)) / 1000}; })();

  /* Clips für die Prüfwerkzeuge (hero_rev_clip.py, hero_rev_view.py strip) als normale HR6-Clips anhängen: atk_<name>, Mehrfach als Kette mit Abstand gap ms */
  function toHR(spec, gap = 230){ const d = SPEC[spec]; for(const f of Object.values(H.FIG)) if(d.fig.test(f.key)) for(const nm in d.clips){ const L = seq(d.clips[nm]), w = L[0].w, D = w + (L.length - 1) * gap + L[L.length - 1].D, tr = {}, keys = new Set(L.flatMap(c => Object.keys(c.tr))); let cur = 0, from = null, at = 0, prev = {}; const dt = 1000 / 120;
      const list = {}; keys.forEach(k => list[k] = []); for(let x = 0; x <= D + .01; x += dt){ const nx = cur + 1; if(L[nx] && x >= Math.max(w + cur * gap + (L[cur].stay || 40), w + nx * gap - L[nx].w)){ cur = nx; from = prev; at = x; } const c = L[cur], C = w + cur * gap, w0 = Math.min(c.w, C - at || 1), t = x >= C ? x - C : cur ? lerp(-c.w + (c.w - w0) * .5, 0, (x - at) / (C - at)) : x - w, q = sample(c, t), bl = Math.min(90, Math.max(50, (C - at) * .45)); const o = {};
        keys.forEach(k => { let b = q[k] == null ? dflt(k) : q[k]; if(from && x - at < bl){ const a = from[k] == null ? dflt(k) : from[k], g = io((x - at) / bl); b = d.hs && d.hs.test(k) ? (g > .5 ? b : a) : mixv(k, a, b, g); } o[k] = b; list[k].push([x / 1000, b, 'l']); }); prev = o; }
      keys.forEach(k => { if(!ROOT.includes(k)) tr[k] = list[k]; }); f.clips['atk_' + nm] = {D:D / 1000 + .3, tr}; } }
  return {reg, SPEC, ready, strike, rest, takes, box, react, shake, trail, rush, crack, SND, toHR, T:T_, zz, n, cl, lerp, OL, sample, busy:h => { const R = RS.get(h); return !!(R && RUN.has(R)); }, stop:h => { const R = RS.get(h); if(R && RUN.has(R)) drop(R); }, _rec:rec};
})();
