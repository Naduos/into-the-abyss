/* 13.12. Tidecaller-Diener: Angriffs-Animationen (Grafiker) – reine Optik/Klang, Spiellogik unveraendert.
   Jeder Diener-Treffer (svHit) laeuft ueber die Einschlag-Synchronisation der Helden (t._dq / gxDqPending):
   Schadenszahl + HP-Leiste erscheinen erst im Trefferframe. Je Diener-Art eine eigene kurze Bewegung am Diener-Symbol
   (nur transform/opacity) + Geschoss/Treffer am Ziel + Trefferreaktion (Aufblitzen, Rueckstoss) + leiser eigener Klang:
     spawn      Ausfallschritt, Wasserkugel im Bogen, Biss (Kiefer schnappen zu)          Einzeltreffer
     assassin   verschwindet kurz, Schattenstrich zum hintersten Gegner, Kreuzschnitt     Einzeltreffer (Back)
     leviathan  baeumt sich auf, Flutwelle als Band am Boden ueber alle Gegner            Area
     sleeper    Augen leuchten, Leere-Band zweimal (2. Treffer nur leicht groesser, kein Extra-Klang)   Area/Multihit
     exploder   blaeht sich auf, Feuerband ueber alle Gegner                              Area
     flung      der Diener selbst fliegt drehend zum Ziel und platscht auf                Einzeltreffer
     Heart of the Abyss (Spawn-Splash) kleine Wellenringe; verstaerkter Treffer (Frenzy/Devour, dmg > atk) roter Schimmer + groesser.
   Feed/Frenzy/Devour am Diener selbst: Angriff steigt -> goldenes Schlucken, naechster Angriff verstaerkt -> roter Puls (nur der betroffene Diener).
   Mehrere Diener: die Logik wartet je Diener 220 ms (unveraendert) -> Treffer kommen einzeln lesbar nacheinander, 5 Diener ~1,2 s.
   Schadenszahlen mehrerer Diener auf demselben Ziel werden versetzt gestapelt. Klang: max. 3 Diener-Klaenge gleichzeitig, jeder leicht verstimmt.
   Schnelldurchlauf/Vorschau: nichts (alter Weg). Tempo: Dauer x gxK() / OPT.speed. */
var SVFX = (() => {
  const off = () => (typeof FASTFWD !== 'undefined' && FASTFWD) || (typeof PREVIEW !== 'undefined' && PREVIEW);
  const SC = () => { let k = 1; try { k = gxK(); } catch(e){} const sp = (typeof OPT !== 'undefined' && OPT.speed) || 1; return Math.max(.35, k / sp); };
  const COL = {spawn:['#3fc0b8', '#d8fff6'], assassin:['#8a5ad8', '#efe0ff'], leviathan:['#2a9ac8', '#c8f4ff'], sleeper:['#3ab878', '#d8ffe8'],
    exploder:['#ff8a2a', '#fff0b0'], healer:['#5ae8c8', '#eafff6'], guardian:['#6a9ae8', '#e0ecff']};
  const OUT = '#08141a';
  let cur = null, uid = 0;
  const batches = new Map();
  const log = [];

  /* ---------- Bilder ---------- */
  const GLOB = c => `<svg viewBox="-13 -9 24 18" width="34" height="26"><path d="M-9 0Q-6-7 1-7Q9-6 10 0Q9 6 1 7Q-6 7-9 0Z" fill="${c}" stroke="${OUT}" stroke-width="1.7"/><path d="M-9 0L-13-3M-9 0L-13 3" stroke="${c}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><path d="M-3-4Q2-5.5 6-2.5" stroke="#f2ffff" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`;
  const JAW = (up, c) => `<svg viewBox="-20 -8 40 16" width="64" height="26"><path d="${up ? 'M-18 6Q0-10 18 6Z' : 'M-18-6Q0 10 18-6Z'}" fill="${c}" stroke="${OUT}" stroke-width="2"/>`
    + [...Array(5)].map((_, i) => { const x = -12 + i * 6; return up ? `<path d="M${x - 2.4} 5L${x} 10L${x + 2.4} 5Z" fill="#f4fff4" stroke="${OUT}" stroke-width=".9"/>` : `<path d="M${x + .6} -5L${x + 3} -10L${x + 5.4} -5Z" fill="#f4fff4" stroke="${OUT}" stroke-width=".9"/>`; }).join('')
    + `<path d="${up ? 'M-11 0Q0-6 11 0' : 'M-11 0Q0 6 11 0'}" stroke="#ffffff" stroke-width="1.2" fill="none" opacity=".55"/></svg>`;
  const RIPPLE = c => `<svg viewBox="-30 -10 60 20" width="84" height="28"><ellipse rx="26" ry="7" fill="none" stroke="${OUT}" stroke-width="4"/><ellipse rx="26" ry="7" fill="none" stroke="${c}" stroke-width="2.2"/><path d="M-18-3Q0-8 18-3" stroke="#fff" stroke-width="1" fill="none" opacity=".6"/></svg>`;
  const SPLAT = c => `<svg viewBox="-30 -30 60 60" width="84" height="84"><path d="${AX.star(9, 26, 12, .35).replace(/^/, 'M').replace(/ /g, 'L')}Z" fill="${c}" stroke="${OUT}" stroke-width="2.4"/><circle r="8" fill="#f0ffff" opacity=".85"/></svg>`;

  /* ---------- Helfer ---------- */
  const okU = u => u && u.el && u.el.isConnected && u.el.offsetWidth > 0;
  function svEl(h, sv){                                            // Diener-Symbol im HUD (auch kurz nach Entfernen aus der Liste)
    try { const R = h._svRendered || [], i = R.indexOf(sv); if(i < 0) return null;
      const cells = h.el && h.el.querySelectorAll('.servants .svcell .servant'); const el = cells && cells[i]; return el && el.isConnected ? el : null; } catch(e){ return null; }
  }
  function srcUnit(h, sv){ const el = svEl(h, sv); return el ? {el, _sv:true} : (okU(h) ? h : null); }
  const move = (el, kf, dur, o = {}) => { try { return el.animate(kf, {duration:dur, delay:o.delay || 0, easing:o.ease || 'ease-out', composite:'add'}); } catch(e){ return null; } };
  function stackFloat(t){                                         // Schadenszahlen mehrerer Diener nicht uebereinander
    try { const now = performance.now(); t._svFl = (t._svFl || []).filter(x => now - x < 650); const n = t._svFl.length; t._svFl.push(now);
      if(!n) return; const fl = t.el && [...t.el.querySelectorAll(':scope > .float')].pop(); if(!fl) return;
      const X = [0, 18, -18, 32, -32, 10][n % 6]; fl.style.marginLeft = X + 'px'; fl.style.marginTop = (-15 * Math.min(n, 3)) + 'px'; } catch(e){}
  }
  function fire(t, ms){                                           // ausstehende Anzeige im Trefferframe ausloesen (wie gxDqFire, plus Stapeln)
    const L = (t._dq || []).filter(x => !x.done && !x.at); if(!L.length) return;
    const at = performance.now() + ms; L.forEach(x => x.at = at);
    setTimeout(() => { L.forEach(x => { gxDqRun(t, x); stackFloat(t); }); if(t.el && t.el.isConnected) updateUnit(t); }, ms);
  }
  function react(t, c, d, big){ AX.flash(t, c, {delay:d, b:big ? 1.8 : 1.6, r:big ? 16 : 12, dur:320}); AX.knock(t, big ? 11 : 8, {delay:d, dur:200}); }

  /* ---------- Klang (dezent, Mitten, keine grellen Hoehen) ---------- */
  const voices = [];
  function snd(k, imp, o = {}){ try { AUDIO.sfx('svatk', Object.assign({k, imp}, o)); } catch(e){} log.push(['svatk:' + k, performance.now(), imp]); }
  function synth(o){
    const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(!c || !g || !g.sfx) return;
    const now = c.currentTime; for(let i = voices.length - 1; i >= 0; i--) if(voices[i] < now) voices.splice(i, 1);
    if(voices.length >= 3) return; voices.push(now + .45);
    const k = o.k, ti = now + .005 + Math.max(0, o.imp || 0), det = 1 + (Math.random() - .5) * .12, v = (o.v || 1) * (.9 + Math.random() * .15), t0 = now + .005;
    const env = (t, a, pk, dec) => { const e = c.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(pk * v, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + a + dec); return e; };
    const noise = (t, d) => { const n = Math.ceil(c.sampleRate * (d + .03)), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for(let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; s.start(t); s.stop(t + d + .03); return s; };
    const nz = (t, type, f, q, pk, dec, a = .002, f1) => { const s = noise(t, a + dec), x = c.createBiquadFilter(); x.type = type; x.Q.value = q; x.frequency.setValueAtTime(f * det, t); if(f1) x.frequency.exponentialRampToValueAtTime(f1 * det, t + a + dec * .8);
      const e = env(t, a, pk, dec); s.connect(x); x.connect(e); e.connect(g.sfx); };
    const tn = (t, type, f, pk, dec, f1, a = .003) => { const s = c.createOscillator(); s.type = type; s.frequency.setValueAtTime(f * det, t); if(f1) s.frequency.exponentialRampToValueAtTime(f1 * det, t + dec * .85);
      const e = env(t, a, pk, dec); s.connect(e); e.connect(g.sfx); s.start(t); s.stop(t + a + dec + .05); };
    if(k === 'spawn'){ nz(t0, 'bandpass', 600, 1.2, .05, .12, .04, 1100); tn(ti - .02, 'sine', 420, .05, .08, 260);        // Wurf-Gluckern
      nz(ti, 'bandpass', 1350, 1.4, .2, .045); tn(ti, 'sine', 190, .22, .1, 85); nz(ti + .05, 'bandpass', 1100, 1.6, .12, .035); }   // Schnappen (zwei Kiefer)
    else if(k === 'assassin'){ nz(t0, 'bandpass', 700, 1.1, .09, .16, .1, 1700);                                           // Schatten-Wusch
      nz(ti, 'bandpass', 1500, 1.8, .22, .045); tn(ti, 'triangle', 980, .05, .07); tn(ti, 'sine', 160, .22, .1, 80); }
    else if(k === 'leviathan'){ nz(t0, 'lowpass', 380, .8, .1, .5, .18, 1300); tn(ti, 'sine', 95, .22, .3, 50); nz(ti, 'bandpass', 900, .9, .16, .22, .01); }   // Welle
    else if(k === 'sleeper'){ tn(t0, 'sine', 120, .12, .35, 75, .08); nz(t0 + .05, 'bandpass', 650, 2.5, .06, .3, .1, 420); tn(ti, 'sine', 140, .18, .16, 60); nz(ti, 'bandpass', 1000, 1.4, .1, .07); }
    else if(k === 'exploder'){ nz(t0, 'bandpass', 500, 1.5, .05, .12, .08, 900); tn(ti, 'sine', 120, .32, .32, 38); nz(ti, 'lowpass', 1000, .7, .26, .26, .005); nz(ti + .01, 'bandpass', 1300, 1.2, .1, .05); }
    else if(k === 'flung'){ nz(t0, 'bandpass', 600, 1, .07, .2, .12, 1300); nz(ti, 'bandpass', 1000, .9, .22, .06); tn(ti, 'sine', 170, .22, .12, 70); }
  }
  { const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){ if(n !== 'svatk') return _sfx.apply(this, arguments); if(off()) return; try { synth(o || {}); } catch(e){} }; }

  /* ---------- Animationen je Art ---------- */
  const PLAY = {
    spawn(h, sv, hits, o){ const [c, c2] = COL.spawn, k = o.k, src = srcUnit(h, sv), t = hits[0].t, big = o.big;
      if(src && src._sv) move(src.el, [{transform:'translate(0,0) scale(1)'}, {transform:'translate(-3px,1px) scale(.92,1.06)', offset:.4}, {transform:'translate(9px,-3px) scale(1.12,.94)', offset:.8}, {transform:'translate(0,0) scale(1)'}], 260 * k);
      const W = 100 * k, D = 210 * k, I = W + D;
      if(src && src._sv) AX.ring(src, c, 26, {delay:W * .6, s:1.8, dur:300 * k});
      if(src) AX.proj(src, t, GLOB(big ? '#e86a6a' : c), {dur:D, delay:W, arc:46, rot:true, s0:1.15, trail:big ? '#ff9a8a' : '#8ae8e0', cls:'ax-g', c});
      const s = big ? 1.25 : 1;
      AX.icon(t, JAW(true, big ? '#c84a4a' : '#2a8a80'), [{transform:`translate(0,-40px) scale(${s})`, opacity:0}, {transform:`translate(0,-22px) scale(${s})`, opacity:1, offset:.3}, {transform:`translate(0,-6px) scale(${s})`, opacity:1, offset:.55}, {transform:`translate(0,-8px) scale(${s * 1.04})`, opacity:0}], 300 * k, {delay:I - 90 * k, z:27});
      AX.icon(t, JAW(false, big ? '#c84a4a' : '#2a8a80'), [{transform:`translate(0,40px) scale(${s})`, opacity:0}, {transform:`translate(0,22px) scale(${s})`, opacity:1, offset:.3}, {transform:`translate(0,7px) scale(${s})`, opacity:1, offset:.55}, {transform:`translate(0,9px) scale(${s * 1.04})`, opacity:0}], 300 * k, {delay:I - 90 * k, z:27});
      AX.sparks(t, [c2, c, '#fff'], 10, {shape:'drop', dist:58 * s, sz:6, grav:40, delay:I, dur:420 * k});
      if(big) AX.ring(t, '#ff6a5a', 60, {delay:I, s:1.6, dur:340 * k});
      react(t, big ? '#ff6a5a' : c, I, big); fire(t, I);
      hits.slice(1).forEach((x, i) => { const d = I + (90 + i * 50) * k;                                   // Heart of the Abyss: Wellenringe
        AX.icon(x.t, RIPPLE(c), [{transform:'scale(.3)', opacity:1}, {transform:'scale(1.3)', opacity:.8, offset:.5}, {transform:'scale(1.7)', opacity:0}], 380 * k, {at:'feet', dy:-6, delay:d, z:24});
        AX.flash(x.t, c, {delay:d, b:1.35, r:7, dur:260}); fire(x.t, d); });
      snd('spawn', I / 1000, {v:big ? 1.15 : 1}); return I; },
    assassin(h, sv, hits, o){ const [c, c2] = COL.assassin, k = o.k, src = srcUnit(h, sv), t = hits[0].t, big = o.big;
      if(src && src._sv) move(src.el, [{transform:'translate(0,0)', opacity:0}, {transform:'translate(6px,-2px)', opacity:-.85, offset:.35}, {transform:'translate(0,0)', opacity:-.85, offset:.75}, {transform:'translate(0,0)', opacity:0}], 340 * k);
      const W = 90 * k, D = 170 * k, I = W + D;
      if(src && src._sv) AX.ring(src, c, 26, {s:1.8, dur:300 * k});
      if(src) AX.streak(src, t, (L, hh) => `<svg width="${L}" height="${hh}" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 5Q50 0 100 5Q50 10 0 5Z" fill="${c}" opacity=".85"/><path d="M20 5Q60 3 100 5Q60 7 20 5Z" fill="${c2}"/></svg>`, {dur:D + 80 * k, delay:W, h:15, c});
      const s = big ? 1.2 : 1;
      AX.slash(t, big ? '#d84a6a' : c, {ang:-35, len:130 * s, th:11, delay:I - 30 * k, dur:240 * k, core:c2});
      AX.slash(t, big ? '#d84a6a' : c, {ang:35, flip:true, len:130 * s, th:11, delay:I + 40 * k, dur:240 * k, core:c2});
      AX.sparks(t, [c2, c], 8, {shape:'shard', dist:60 * s, sz:6, delay:I, dur:360 * k});
      react(t, big ? '#ff6a8a' : c, I, big); fire(t, I);
      snd('assassin', I / 1000, {v:big ? 1.15 : 1}); return I; },
    flung(h, sv, hits, o){ const [c, c2] = COL[sv.key] || COL.spawn, k = o.k, src = srcUnit(h, sv), t = hits[0].t;
      const W = 60 * k, D = 300 * k, I = W + D, art = (typeof SERVANT_ART !== 'undefined' && SERVANT_ART[sv.key]) || GLOB(c);
      if(src) AX.proj(src, t, `<span class="svfx-spin" style="display:block;animation-duration:${Math.round(300 * k)}ms">${art}</span>`, {dur:D, delay:W, arc:70, trail:c2, s0:1.2});
      AX.icon(t, SPLAT(c), [{transform:'scale(.3) rotate(0deg)', opacity:1}, {transform:'scale(1) rotate(12deg)', opacity:1, offset:.35}, {transform:'scale(1.2) rotate(18deg)', opacity:0}], 360 * k, {delay:I, z:26});
      AX.sparks(t, [c2, c, '#fff'], 9, {shape:'drop', dist:52, sz:5, grav:60, delay:I, dur:480 * k});
      react(t, c, I, true); fire(t, I); snd('flung', I / 1000); return I; },
    area(h, sv, hits, o){ const key = sv.key, [c, c2] = COL[key] || COL.leviathan, k = o.k, src = srcUnit(h, sv), ts = hits.map(x => x.t).filter(okU), n = o.n, big = o.big;
      if(!ts.length){ hits.forEach(x => fire(x.t, 0)); return 0; }
      const last = key === 'sleeper' && n >= 2, s = (last ? 1.12 : 1) * (big ? 1.12 : 1);
      if(src && src._sv){
        if(key === 'leviathan') move(src.el, [{transform:'translate(0,0) scale(1)'}, {transform:'translate(0,-7px) scale(1.12,1.18)', offset:.45}, {transform:'translate(4px,2px) scale(1.06,.92)', offset:.8}, {transform:'translate(0,0) scale(1)'}], 320 * k);
        else if(key === 'exploder') move(src.el, [{transform:'scale(1)'}, {transform:'scale(1.35)', offset:.6}, {transform:'scale(.6)', opacity:-.9, offset:.85}, {transform:'scale(1)', opacity:-1}], 300 * k);
        else move(src.el, [{transform:'scale(1)'}, {transform:'scale(1.15)', offset:.5}, {transform:'scale(1)'}], 300 * k);
        if(key === 'sleeper' || key === 'leviathan') AX.ring(src, c, 30, {s:1.9, dur:340 * k});
        if(key === 'exploder'){ AX.ring(src, c, 34, {delay:170 * k, s:2.2, dur:320 * k}); AX.burst(src, c, 40, {delay:170 * k, core:c2, dur:300 * k}); }
      }
      const W = (key === 'exploder' ? 190 : 120) * k, dur = 460 * k;
      const band = key === 'leviathan' ? {c1:'#14506a', c2:'#8ae8ff', y:'feet', h:46 * s, cls:'water'} : key === 'sleeper' ? {c1:'#14402c', c2:'#5affa0', h:52 * s, cls:'svvoid'} : {c1:'#c8501a', c2:'#ffd070', h:58, cls:'svboom'};
      const fr = AX.band(ts, Object.assign({dur, delay:W}, band));
      let I0 = 1e9;
      ts.forEach((t, i) => { const d = W + (50 + 230 * fr[i]) * k; I0 = Math.min(I0, d);
        if(key === 'leviathan') AX.sparks(t, [c2, c, '#fff'], 7, {dir:-Math.PI / 2, spread:2, shape:'drop', dist:64 * s, sz:7, grav:60, delay:d, dur:520 * k});
        else if(key === 'sleeper') AX.burst(t, c, 76 * s, {delay:d, core:c2, n:7, dur:340 * k});
        else { AX.burst(t, c, 88, {delay:d, core:c2, dur:360 * k}); AX.sparks(t, ['#ffd070', '#ff8a2a', '#5a2a10'], 7, {dist:50, sz:5, delay:d, dur:420 * k}); }
        if(big) AX.ring(t, '#ff6a5a', 56, {delay:d, s:1.5, dur:320 * k});
        react(t, big ? '#ff6a5a' : c, d, last || key === 'exploder'); fire(t, d); });
      hits.forEach(x => { if(!ts.includes(x.t)) fire(x.t, W); });
      if(!(key === 'sleeper' && n >= 2)) snd(key, I0 / 1000);
      return I0; }
  };

  function flush(b){
    batches.delete(b.sv);
    const {h, sv} = b, d = SERVANTS[sv.key] || {}, hits = b.hits.filter(x => x.t && x.t.el);
    if(!hits.length) return;
    const now = performance.now(); sv._fxN = (sv._fxLast && now - sv._fxLast < 650) ? (sv._fxN || 0) + 1 : 1; sv._fxLast = now;
    const k = SC(), big = hits[0].dmg > (sv.atk || 0) * 1.05 && hits[0].dmg > 0, o = {k, n:sv._fxN, big};
    try {
      if(b.flung) PLAY.flung(h, sv, hits, o);
      else if(d.aoe || d.fuse) PLAY.area(h, sv, hits, o);
      else if(sv.key === 'assassin') PLAY.assassin(h, sv, hits, o);
      else PLAY.spawn(h, sv, hits, o);
    } catch(e){ console.warn('svfx', e); hits.forEach(x => fire(x.t, 0)); }
  }

  /* ---------- Einhaengen ---------- */
  { const _svh = svHit; svHit = function(h, sv, e, dmg){
      const prev = cur; if(!off() && h && h.hero && sv && e && !e.hero) cur = {h, sv, dmg, flung: !!(sv._svFlung)}; else cur = null;
      try { return _svh.apply(this, arguments); } finally { cur = prev; } }; }
  { const _fl = flingServant; flingServant = function(h, sv){ if(sv) sv._svFlung = true; try { return _fl.apply(this, arguments); } finally { if(sv) sv._svFlung = false; } }; }
  { const _ga = gxAtk; gxAtk = function(h, t){
      if(cur && t && !t.hero && t.el && !off()){
        if(!t.hero) h._lastTgt = t;
        let b = batches.get(cur.sv); if(!b){ b = {h:cur.h, sv:cur.sv, flung:cur.flung, hits:[]}; batches.set(cur.sv, b); Promise.resolve().then(() => flush(b)); }
        b.hits.push({t, dmg:cur.dmg}); return true;
      }
      return _ga.apply(this, arguments); }; }
  { const _hud = servantHud; servantHud = function(u, el){
      const r = _hud.apply(this, arguments);
      try { if(!off() && u && u.hero){ const list = (typeof inCombat === 'function' && inCombat()) ? (u.servants || []) : []; u._svRendered = list.slice();
        const cells = el && el.querySelectorAll('.servants .svcell .servant'), M = u._svPrev || (u._svPrev = new WeakMap());
        list.forEach((sv, i) => { const p = M.get(sv), c = cells && cells[i]; M.set(sv, {atk:sv.atk || 0, next:sv.next || 0});
          if(!p || !c) return;
          if((sv.atk || 0) > p.atk) feedFx(c);
          if((sv.next || 0) > p.next) frenzyFx(c); }); } } catch(e){}
      return r; }; }

  function feedFx(c){                                             // Feed: goldenes Schlucken am betroffenen Diener
    move(c, [{transform:'translate(0,0) scale(1)'}, {transform:'translate(0,2px) scale(1.18,.86)', offset:.3}, {transform:'translate(0,-6px) scale(.92,1.14)', offset:.6}, {transform:'translate(0,0) scale(1)'}], 420 * SC());
    try { c.animate([{filter:'none'}, {filter:'brightness(1.5) drop-shadow(0 0 5px #ffd070)', offset:.35}, {filter:'none'}], {duration:520 * SC()}); } catch(e){}
    try { const u = {el:c}; AX.sparks(u, ['#ffe28a', '#ffb03a'], 5, {dir:-Math.PI / 2, spread:1.2, dist:22, sz:3, dur:420 * SC(), shape:'glint'}); } catch(e){}
  }
  function frenzyFx(c){                                           // Frenzy/Devour: roter Puls (naechster Angriff verstaerkt)
    move(c, [{transform:'scale(1)'}, {transform:'scale(1.14)', offset:.4}, {transform:'scale(1)'}], 380 * SC());
    try { c.animate([{filter:'none'}, {filter:'brightness(1.3) drop-shadow(0 0 6px #ff4a3a)', offset:.4}, {filter:'none'}], {duration:520 * SC()}); } catch(e){}
  }
  try { const st = document.createElement('style'); st.textContent = `.svfx-spin{animation:svfxSpin linear infinite}@keyframes svfxSpin{to{transform:rotate(360deg)}}
.ax-band.svvoid{background:radial-gradient(ellipse at 50% 50%,var(--c2),var(--c1) 55%,transparent 72%);filter:drop-shadow(0 0 8px var(--c2))}
.ax-band.svboom{background:linear-gradient(180deg,transparent,var(--c2) 30%,var(--c1) 65%,transparent);filter:drop-shadow(0 0 9px var(--c1))}`; document.head.appendChild(st); } catch(e){}
  return {log, PLAY, SC, batches, voices};
})();
