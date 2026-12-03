/* ===== Rift Architect: Relay-Animation (Grafiker 03.12.) – reine Optik/Klang, keine Spiellogik, rein lokal =====
   Relay kommt bei einem Helden mit Portal an: Lichtfunken fliegen vom Rift zum Helden, ein violett-blaues Portal-Oval oeffnet sich,
   der Effekt (Block/Heilung/Might/Karte/Energie) tritt als kleines Symbol heraus, das Portal-Symbol zaehlt sichtbar runter, das Portal schliesst sich.
   Eigenes Portal des Rift: Effekt wird ins Portal gesogen (Time Fold). Time-Fold-Ankunft zu Zugbeginn: Portal mit goldenem Zeit-Schimmer am Rift.
   ~0,65 s, mehrere Empfaenger leicht versetzt. Im Schnelldurchlauf / in der Vorschau passiert nichts. */
var RLFX = (() => {
  const off = () => (typeof FASTFWD !== 'undefined' && FASTFWD) || (typeof PREVIEW !== 'undefined' && PREVIEW);
  const K = () => { try { return gxK(); } catch(e){ return 1; } };
  const log = [];                                                                        // [name, performance.now(), arg] – fuer Videoton
  let uid = 0;
  const ok = u => u && !u.dead && u.el && u.el.isConnected && u.el.offsetWidth > 0;
  const layer = ms => { const d = document.createElement('div'); d.className = 'rlfx-l'; document.body.appendChild(d); setTimeout(() => d.remove(), ms); return d; };
  const fput = (L, cls, x, y, html) => { const e = document.createElement('div'); e.className = cls; e.style.left = x + 'px'; e.style.top = y + 'px'; if(html) e.innerHTML = html; L.appendChild(e); return e; };

  /* ---------- Bilder ---------- */
  function portalSVG(w, h, gold){
    const i = ++uid, rim2 = gold ? '#f0cc78' : '#5a8cff';
    return `<svg viewBox="-20 -32 40 64" width="${w}" height="${h}">
<defs><radialGradient id="rlg${i}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fbf4ff"/><stop offset=".28" stop-color="${gold ? '#e8c8ff' : '#c6a6ff'}"/><stop offset=".62" stop-color="#6a42d8"/><stop offset="1" stop-color="#1e1258"/></radialGradient>
<linearGradient id="rlr${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe0ff"/><stop offset=".45" stop-color="#9a6aff"/><stop offset="1" stop-color="${rim2}"/></linearGradient></defs>
<ellipse rx="14.5" ry="27" fill="url(#rlg${i})" opacity=".82"/>
<g class="rlfx-sw"><path d="M0 -20 Q11 -10 4 2 Q-3 12 6 20" stroke="#e6d4ff" stroke-width="1.6" fill="none" opacity=".75" stroke-linecap="round"/><path d="M0 20 Q-11 10 -4 -2 Q3 -12 -6 -20" stroke="${gold ? '#ffe08a' : '#a8c4ff'}" stroke-width="1.3" fill="none" opacity=".65" stroke-linecap="round"/></g>
<ellipse rx="14.5" ry="27" fill="none" stroke="#130a2c" stroke-width="4.2"/>
<ellipse rx="14.5" ry="27" fill="none" stroke="url(#rlr${i})" stroke-width="2.2"/>
<path d="M-9.5 -17 Q-12.5 -3 -9.5 11" stroke="#fff" stroke-width="1" fill="none" opacity=".32" stroke-linecap="round"/></svg>`;
  }
  const OUT = '#14101e';
  const ICON = {
    block:`<svg viewBox="-10 -10 20 20" width="20" height="20"><defs><linearGradient id="rlib" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd0ff"/><stop offset="1" stop-color="#2f6ad8"/></linearGradient></defs><path d="M0 -8.5 L7.5 -5.5 Q7.5 4 0 8.8 Q-7.5 4 -7.5 -5.5Z" fill="url(#rlib)" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-4.6 -4 Q-4.8 1.5 -2 4.6" stroke="#fff" stroke-width="1.1" fill="none" opacity=".4" stroke-linecap="round"/></svg>`,
    heal:`<svg viewBox="-10 -10 20 20" width="20" height="20"><defs><linearGradient id="rlih" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9dffb8"/><stop offset="1" stop-color="#1fa85a"/></linearGradient></defs><path d="M0 7.5 Q-8.5 1.5 -8 -3 Q-7.2 -8 -3.6 -7.6 Q-1.2 -7.4 0 -4.6 Q1.2 -7.4 3.6 -7.6 Q7.2 -8 8 -3 Q8.5 1.5 0 7.5Z" fill="url(#rlih)" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/><path d="M-5.6 -3.6 Q-5 -6 -3 -5.8" stroke="#fff" stroke-width="1.1" fill="none" opacity=".4" stroke-linecap="round"/></svg>`,
    power:`<svg viewBox="-10 -10 20 20" width="20" height="20"><defs><linearGradient id="rlip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb08a"/><stop offset="1" stop-color="#d8342a"/></linearGradient></defs><path d="M-1.4 -9 L1.4 -9 L1.6 3 L4.6 3 L4.6 5 L1.4 5 L1.4 9 L-1.4 9 L-1.4 5 L-4.6 5 L-4.6 3 L-1.6 3Z" fill="url(#rlip)" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/><path d="M-.3 -7.6 V1.6" stroke="#fff" stroke-width=".9" opacity=".4"/></svg>`,
    draw:`<svg viewBox="-10 -10 20 20" width="20" height="20"><defs><linearGradient id="rlid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4ecff"/><stop offset="1" stop-color="#a88ad8"/></linearGradient></defs><rect x="-5.8" y="-8.4" width="11.6" height="16.8" rx="2" fill="url(#rlid)" stroke="${OUT}" stroke-width="1.6" transform="rotate(8)"/><path d="M-3.2 -5.4 V3" stroke="#fff" stroke-width="1.1" opacity=".4" stroke-linecap="round" transform="rotate(8)"/></svg>`,
    energy:`<svg viewBox="-10 -10 20 20" width="20" height="20"><defs><linearGradient id="rlie" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2a0"/><stop offset="1" stop-color="#f0a020"/></linearGradient></defs><path d="M2 -9 L-6 1.2 L-.6 1.2 L-2.2 9 L6 -1.6 L.6 -1.6Z" fill="url(#rlie)" stroke="${OUT}" stroke-width="1.5" stroke-linejoin="round"/><path d="M.4 -5.6 L-3 -.6" stroke="#fff" stroke-width="1" opacity=".4" stroke-linecap="round"/></svg>`
  };
  const kinds = v => ['block', 'heal', 'power', 'energy', 'draw'].filter(q => v && v[q] > 0).slice(0, 2);
  const merge = L => { const v = {}; for(const x of L) for(const q in x) v[q] = (v[q] || 0) + (x[q] || 0); return v; };

  /* ---------- Bausteine (in der Einheit, unter der HUD) ---------- */
  function portal(u, t0, dur, o){
    const k = K(), b = AX.box(u), h = Math.max(46, Math.min(74, b.h * .62)), w = h * .56;
    const d = AX.put(u, portalSVG(w, h, o.gold), {cls:'rlfx-pt', dy:o.dy || 0});
    const sw = d.querySelector('.rlfx-sw'); if(sw) sw.animate([{transform:'rotate(0deg)'}, {transform:`rotate(${o.rev ? -320 : 320}deg)`}], {duration:dur * k, delay:t0 * k, easing:'linear', fill:'both'});
    AX.go(d, [{transform:'scaleX(.04) scaleY(.45)', opacity:0}, {transform:'scaleX(1.12) scaleY(1.04)', opacity:1, offset:.22}, {transform:'scaleX(1) scaleY(1)', opacity:1, offset:.32},
              {transform:'scaleX(1) scaleY(1)', opacity:1, offset:.72}, {transform:'scaleX(.05) scaleY(.7)', opacity:0}], dur * k, {delay:t0 * k, ease:'cubic-bezier(.3,.6,.4,1)'});
    return {h, w};
  }
  function glow(u, t0, col, sz, o = {}){
    const k = K(), d = AX.put(u, '', {cls:'rlfx-gl', dy:o.dy || 0}); d.style.width = sz * .5 + 'px'; d.style.height = sz * .8 + 'px'; d.style.setProperty('--c', col);
    AX.go(d, [{transform:'scale(.3)', opacity:0}, {transform:'scale(1)', opacity:.6, offset:.3}, {transform:'scale(1.3)', opacity:0}], (o.dur || 260) * k, {delay:t0 * k});
  }
  function emerge(u, t0, v, inward, dy){
    const k = K(), ks = kinds(v); if(!ks.length) return;
    ks.forEach((q, i) => {
      const dx = ks.length > 1 ? (i ? 11 : -11) : 0, d = AX.put(u, ICON[q], {cls:'rlfx-ic', dy});
      const kf = inward
        ? [{transform:`translate(${dx * 2.2}px,-26px) scale(1.05)`, opacity:0}, {transform:`translate(${dx * 1.6}px,-20px) scale(1.05)`, opacity:1, offset:.25}, {transform:'translate(0,0) scale(.2) rotate(140deg)', opacity:.2}]
        : [{transform:'translate(0,0) scale(.25)', opacity:0}, {transform:`translate(${dx * .5}px,-8px) scale(1.2)`, opacity:1, offset:.3}, {transform:`translate(${dx}px,-22px) scale(1)`, opacity:1, offset:.7}, {transform:`translate(${dx * 1.2}px,-30px) scale(.9)`, opacity:0}];
      AX.go(d, kf, (inward ? 300 : 380) * k, {delay:(t0 + i * 45) * k, ease:inward ? 'cubic-bezier(.5,0,.8,.6)' : 'cubic-bezier(.2,.7,.3,1)'});
    });
  }
  /* Funken vom Rift zum Empfaenger (feste Ebene, kurzer Bogen) */
  function stream(from, to, t0, cols){
    const k = K(); if(!ok(from) || !ok(to)) return;
    const a = AX.mid(from), z = AX.mid(to), L = layer((t0 + 420) * k + 80);
    const x0 = a.x, y0 = a.y - 6, x2 = z.x, y2 = z.y - 4, cx = (x0 + x2) / 2, cy = Math.min(y0, y2) - Math.max(28, Math.min(70, Math.abs(x2 - x0) * .22));
    for(let i = 0; i < 5; i++){
      const s = fput(L, 'rlfx-sp', x0, y0), c = cols[i % cols.length], sz = i === 0 ? 7 : 4.5 - i * .5; s.style.width = s.style.height = sz + 'px'; s.style.background = c; s.style.boxShadow = `0 0 ${sz + 3}px ${c}`;
      const fr = [], N = 10; for(let j = 0; j <= N; j++){ const t = j / N, e = t * t * (3 - 2 * t), q = (1 - e);
        const x = q * q * x0 + 2 * q * e * cx + e * e * x2, y = q * q * y0 + 2 * q * e * cy + e * e * y2;
        fr.push({transform:`translate(calc(-50% + ${x - x0}px),calc(-50% + ${y - y0}px)) scale(${j === 0 ? .4 : j === N ? .6 : 1})`, opacity:j === 0 ? 0 : j === N ? .2 : 1, offset:t}); }
      s.animate(fr, {duration:250 * k, delay:(t0 + i * 26) * k, fill:'both'});
    }
  }
  /* Portal-Symbol zaehlt runter: Symbol zuckt mit violettem Schein, "-1" sinkt ab; ist es weg, schrumpft ein Abbild zu einem Wirbel */
  function countDown(u, t0, snap, key){
    const k = K();
    setTimeout(() => { try {
      if(off() || !ok(u)) return;
      const ic = u.el.querySelector('.statuses .status.s-' + key);
      if(ic){
        ic.animate([{transform:'none', filter:'none'}, {transform:'scale(.72) rotate(-12deg)', filter:'brightness(1.8) drop-shadow(0 0 5px #b48cff)', offset:.35}, {transform:'scale(1.12)', filter:'brightness(1.3) drop-shadow(0 0 3px #b48cff)', offset:.7}, {transform:'none', filter:'none'}], {duration:360 * k, easing:'ease-out'});
        const r = ic.getBoundingClientRect(), L = layer(680 * k), t = fput(L, 'rlfx-dec', r.right - 1, r.top - 1); t.textContent = '-1';   // "-1" schraeg rechts oben am Symbol (Statusleiste schneidet unten ab)
        t.animate([{transform:'translate(-30%,-30%) scale(.6)', opacity:0}, {transform:'translate(-30%,-70%) scale(1.1)', opacity:1, offset:.2}, {transform:'translate(-30%,-120%) scale(1)', opacity:1, offset:.6}, {transform:'translate(-30%,-150%)', opacity:0}], {duration:640 * k, easing:'ease-out', fill:'forwards'});
      } else if(snap && snap.r){
        const L = layer(460 * k), g = fput(L, 'rlfx-ghost', snap.r.left + snap.r.width / 2, snap.r.top + snap.r.height / 2, snap.html);
        g.style.width = snap.r.width + 'px'; g.style.height = snap.r.height + 'px';
        g.animate([{transform:'translate(-50%,-50%)', opacity:1, filter:'brightness(1)'}, {transform:'translate(-50%,-50%) scale(1.15)', opacity:1, filter:'brightness(1.8) drop-shadow(0 0 5px #b48cff)', offset:.3}, {transform:'translate(-50%,-50%) scale(.1) rotate(220deg)', opacity:0, filter:'brightness(2)'}], {duration:420 * k, easing:'cubic-bezier(.4,0,.8,.6)', fill:'forwards'});
      }
    } catch(e){} }, t0 * k);
  }
  const snapIcon = (u, key) => { try { const ic = ok(u) && u.el.querySelector('.statuses .status.s-' + key); if(!ic) return null; const r = ic.getBoundingClientRect(); return r.width ? {r, html:ic.innerHTML.replace(/<span[\s\S]*?<\/span>/g, '').replace(/<i[\s\S]*?<\/i>/g, '')} : null; } catch(e){ return null; } };

  /* ---------- Klang (weich, mittlere/tiefe Lage) ---------- */
  function nBuf(c){ if(nBuf.b && nBuf.c === c) return nBuf.b; const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; nBuf.b = b; nBuf.c = c; return b; }
  function env(c, t, a, peak, dec){ const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); return g; }
  function noise(c, t, len){ const s = c.createBufferSource(); s.buffer = nBuf(c); s.loop = true; s.start(t, Math.random() * .5); s.stop(t + len); return s; }
  function filt(c, type, f, q){ const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q || .7; return x; }
  function tone(c, out, type, f, t, a, peak, dec, cut, f2){ const o = c.createOscillator(), g = env(c, t, a, peak, dec), x = filt(c, 'lowpass', cut || 1800); o.type = type; o.frequency.setValueAtTime(f, t); if(f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + dec * .7); o.connect(x); x.connect(g); g.connect(out); o.start(t); o.stop(t + a + dec + .05); }
  function whoosh(c, out, t, len, f0, f1, peak){ const s = noise(c, t, len + .05), x = filt(c, 'bandpass', f0, .9), g = c.createGain();
    x.frequency.setValueAtTime(f0, t); x.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + len * .55); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(x); x.connect(g); g.connect(out); }
  const SND = {
    relay(c, out, t, n = 1){                                     // Portal oeffnet sich: weiches Ansaugen + sanfter Zweiklang, je Empfaenger ein leiser "Bloom"
      whoosh(c, out, t, .3, 380, 1100, .05);
      tone(c, out, 'sine', 293.7, t + .12, .025, .05, .5, 1400);
      tone(c, out, 'triangle', 440, t + .16, .02, .028, .42, 1500);
      for(let i = 0; i < Math.min(3, n); i++) tone(c, out, 'sine', 220 * (1 + i * .125), t + .25 + i * .08, .015, .045 - i * .008, .26, 1200, 330 * (1 + i * .125));
      tone(c, out, 'sine', 165, t + .5, .03, .03, .22, 900, 110);     // Schliessen: tiefes, weiches Ausatmen
    },
    swallow(c, out, t){                                          // ins eigene Portal (Time Fold): Einsaugen nach unten
      whoosh(c, out, t, .3, 1000, 320, .04);
      tone(c, out, 'sine', 247, t + .18, .02, .04, .32, 1100, 147);
    },
    fold(c, out, t, n = 1){                                      // Time-Fold-Ankunft: umgekehrter Hauch + warmer Dreiklang (tief)
      whoosh(c, out, t, .32, 1200, 420, .045);
      [[261.6, .045], [329.6, .03], [392, .02]].forEach(([f, p], i) => tone(c, out, 'triangle', f, t + .14 + i * .05, .02, p, .5, 1500));
      tone(c, out, 'sine', 196, t + .3, .015, .04, .28, 1000, 294);
      tone(c, out, 'sine', 165, t + .55, .03, .025, .22, 900, 110);
    }
  };
  function play(name, delayMs, arg){
    log.push([name, performance.now() + (delayMs || 0), arg]);
    if(off()) return;
    try { const A = AUDIO.state; if(!A || !A.ctx || !A.g || !A.g.sfx || A.ctx.state === 'closed') return;
      const c = A.ctx, out = c.createGain(); out.gain.value = .9; out.connect(A.g.sfx); if(A.g.sfxRev){ const r = c.createGain(); r.gain.value = .25; out.connect(r); r.connect(A.g.sfxRev); }
      SND[name](c, out, c.currentTime + .005 + (delayMs || 0) / 1000, arg); } catch(e){}
  }

  /* ---------- Ablaeufe ---------- */
  const COLS = ['#f4eaff', '#c9a0ff', '#8fb0ff', '#b48cff'];
  /* got: [[u, v]] Empfaenger, self: Wert ins eigene Portal (oder null), snaps: Map u -> Portal-Symbol vorher, lost: Set der Helden, die Portal verloren */
  function relay(h, got, self, snaps, lost){
    try {
      if(off() || !h) return;
      const L = got.filter(([u]) => ok(u)).slice(0, 4); if(!L.length && !self) return;
      if(ok(h)){ AX.ring(h, '#b48cff', 46, {dur:300 * K(), s:1.5, flat:true, at:'feet', dy:-6}); }
      L.forEach(([u, v], i) => {
        const t0 = i * 70; stream(h, u, t0, COLS);
        const P = portal(u, t0 + 110, 520, {}); glow(u, t0 + 230, '#d8c0ff', P.h * 1.05);
        emerge(u, t0 + 250, v, false, 0);
        try { AX.sparks(u, ['#e0ccff', '#fff', '#8fb0ff'], 6, {dist:30, sz:3, shape:'glint', delay:(t0 + 260) * K(), dur:380 * K()}); } catch(e){}
        if(lost.has(u)) countDown(u, t0 + 300, snaps.get(u), 'raPortal');
      });
      if(self && ok(h)){
        const t0 = L.length ? 40 : 0; portal(h, t0 + 60, 500, {rev:true}); emerge(h, t0 + 150, self, true, 0);
        try { AX.sparks(h, ['#c9a0ff', '#8fb0ff'], 5, {dist:24, sz:2.5, shape:'glint', delay:(t0 + 120) * K(), dur:300 * K()}); } catch(e){}
        if(lost.has(h)) countDown(h, t0 + 330, snaps.get(h), 'raPortal');
      }
      if(L.length) play('relay', 0, L.length); else play('swallow', 40);
    } catch(e){ console.error(e); }
  }
  function fold(h, q, snap){
    try {
      if(off() || !ok(h) || !q || !q.length) return;
      portal(h, 0, 600, {gold:true});
      glow(h, 150, '#ffe7b0', 70);
      emerge(h, 170, merge(q), false, 0);
      try { AX.sparks(h, ['#ffe08a', '#e0ccff', '#fff'], 8, {dist:34, sz:3, shape:'glint', delay:160 * K(), dur:420 * K()}); } catch(e){}
      countDown(h, 120, snap, 'raFold');
      play('fold', 0, q.length);
    } catch(e){ console.error(e); }
  }
  return {relay, fold, snapIcon, play, SND, log, off};
})();

{ const st = document.createElement('style'); st.textContent = `
.rlfx-l{position:fixed;inset:0;pointer-events:none;z-index:100000;overflow:visible}
.rlfx-l>div{position:absolute;pointer-events:none}
.rlfx-sp{border-radius:50%;transform:translate(-50%,-50%)}
.rlfx-ghost{transform:translate(-50%,-50%)}
.rlfx-ghost svg{width:100%;height:100%;display:block}
.ax.rlfx-pt{filter:drop-shadow(0 0 6px #9a6affaa) drop-shadow(0 0 12px #5a8cff55)}
.ax.rlfx-pt .rlfx-sw{transform-box:fill-box;transform-origin:center}
.ax.rlfx-gl{border-radius:50%;background:radial-gradient(ellipse,#fff 0,var(--c) 32%,transparent 68%);mix-blend-mode:screen}
.ax.rlfx-ic{filter:drop-shadow(0 2px 2px #000a) drop-shadow(0 0 4px #c9a0ff99)}
.rlfx-l .rlfx-dec{font:800 13px Inter,sans-serif;color:#dcc6ff;text-shadow:0 1px 2px #000,0 0 3px #000,0 0 6px #7a4ae0;white-space:nowrap}
`; document.head.appendChild(st); }

/* ---------- Haken (nur beobachten, Logik unveraendert) ---------- */
{ const _rr = globalThis.rfRelayRun; globalThis.rfRelayRun = function(h, c, s, K){
    if(RLFX.off()) return _rr.apply(this, arguments);
    let got = [], pre = new Map(), snaps = new Map(), f0 = 0, r;
    try { for(const u of heroList()){ pre.set(u, portalOf(u)); snaps.set(u, RLFX.snapIcon(u, 'raPortal')); } f0 = (h.rfFold || []).length; } catch(e){}
    const _g = globalThis.rfGive; globalThis.rfGive = function(u, v){ try { got.push([u, {...v}]); } catch(e){} return _g.apply(this, arguments); };
    try { r = _rr.apply(this, arguments); } finally { globalThis.rfGive = _g; }
    try { const lost = new Set(); for(const [u, p] of pre) if(portalOf(u) < p) lost.add(u);
      const q = h.rfFold || [], self = q.length > f0 ? q[q.length - 1] : null;
      if(got.length || self) RLFX.relay(h, got, self, snaps, lost); } catch(e){ console.error(e); }
    return r; }; }
{ const _fa = globalThis.rfFoldArrive; globalThis.rfFoldArrive = function(h){
    let q = null, snap = null;
    try { if(h && h.rfFold && h.rfFold.length && !RLFX.off()){ q = h.rfFold.map(v => ({...v})); snap = RLFX.snapIcon(h, 'raFold'); } } catch(e){}
    const r = _fa.apply(this, arguments);
    if(q) RLFX.fold(h, q, snap);
    return r; }; }
