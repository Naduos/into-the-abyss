/* 13.12. Tidecaller-Diener: Angriffs-Animationen (Grafiker) – reine Optik/Klang, Spiellogik unveraendert.
   Jeder Diener-Treffer (svHit) laeuft ueber die Einschlag-Synchronisation der Helden (t._dq / gxDqPending):
   Schadenszahl + HP-Leiste erscheinen erst im Trefferframe. Je Diener-Art eine eigene kurze Bewegung am Diener-Symbol
   (nur transform/opacity) + Geschoss/Treffer am Ziel + Trefferreaktion (Aufblitzen, Rueckstoss) + leiser eigener Klang:
     Die Bewegungen je Art (spawn, assassin, flung, leviathan, sleeper, exploder) stehen in c30/hero_atk/eldritch.js.
   Feed/Frenzy/Devour am Diener selbst: Angriff steigt -> goldenes Schlucken, naechster Angriff verstaerkt -> roter Puls (nur der betroffene Diener).
   Mehrere Diener: die Logik wartet je Diener 220 ms (unveraendert) -> Treffer kommen einzeln lesbar nacheinander, 5 Diener ~1,2 s.
   Schadenszahlen mehrerer Diener auf demselben Ziel werden versetzt gestapelt. Klang: max. 3 Diener-Klaenge gleichzeitig, jeder leicht verstimmt.
   Schnelldurchlauf/Vorschau: nichts (alter Weg). Tempo: Dauer x gxK() / OPT.speed. */
var SVFX = (() => {
  const off = () => (typeof FASTFWD !== 'undefined' && FASTFWD) || (typeof PREVIEW !== 'undefined' && PREVIEW);
  const SC = () => { let k = 1; try { k = gxK(); } catch(e){} const sp = (typeof OPT !== 'undefined' && OPT.speed) || 1; return Math.max(.35, k / sp); };
  let cur = null, uid = 0;
  const batches = new Map();
  const log = [];

  /* ---------- Helfer ---------- */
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
  const PLAY = {};                                               // spawn, assassin, flung, area: c30/hero_atk/eldritch.js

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
  return {log, PLAY, SC, batches, voices};
})();
