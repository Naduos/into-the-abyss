/* ===== Rift Architect: Runen-Animationen (Grafiker 03.12.) – reine Optik, keine Spiellogik =====
   RUNEFX.socket(cardEl, runeKey)          Runenstein schwebt in den Rune-Slot, rastet mit Lichtimpuls ein, violette Zeile blendet ein (~0,6 s, Epic prächtiger).
   RUNEFX.ejectGem(cardEl, gem, targetEl)  Edelstein löst sich (Funken), fliegt im Bogen zum Beutel (targetEl | #gsBag | #invBtn), Ziel leuchtet kurz (~0,65 s).
   Ohne DOM-Element, im Schnelldurchlauf oder in der Vorschau passiert nichts. Alles liegt in einer festen Ebene über allen Fenstern. */
var RUNEFX = (() => {
  const off = () => (typeof FASTFWD !== 'undefined' && FASTFWD) || (typeof PREVIEW !== 'undefined' && PREVIEW);
  const K = () => { try { return gxK(); } catch(e){ return 1; } };
  const vis = el => { if(!el || !el.isConnected) return null; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 ? r : null; };
  const mid = r => [r.left + r.width / 2, r.top + r.height / 2];
  const layer = ms => { const d = document.createElement('div'); d.className = 'rfx-l'; document.body.appendChild(d); setTimeout(() => d.remove(), ms); return d; };
  const put = (L, cls, x, y, html) => { const e = document.createElement('div'); e.className = cls; e.style.left = x + 'px'; e.style.top = y + 'px'; if(html) e.innerHTML = html; L.appendChild(e); return e; };
  const sfx = (n, o) => { try { AUDIO.sfx(n, o); } catch(e){} };

  /* Funkenkranz: kleine Punkte fliegen sternförmig auseinander */
  function sparks(L, x, y, n, col, dist, dur, delay, col2){
    for(let i = 0; i < n; i++){ const a = (i / n) * Math.PI * 2 + (i % 2 ? .25 : -.1), d = dist * (.75 + (i * 37 % 10) / 40), c = col2 && i % 3 === 0 ? col2 : col;
      const s = put(L, 'rfx-sp', x, y); s.style.background = c; s.style.boxShadow = `0 0 4px ${c}`;
      s.animate([{transform:'translate(-50%,-50%) scale(1)', opacity:0}, {opacity:1, offset:.12}, {transform:`translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(.3)`, opacity:0}],
        {duration:dur, delay, easing:'cubic-bezier(.2,.7,.35,1)', fill:'both'}); }
  }
  function ring(L, x, y, col, size, dur, delay, w){
    const r = put(L, 'rfx-ring', x, y); r.style.width = r.style.height = size + 'px'; r.style.borderColor = col; r.style.borderWidth = (w || 2) + 'px'; r.style.boxShadow = `0 0 8px ${col}, inset 0 0 6px ${col}`;
    r.animate([{transform:'translate(-50%,-50%) scale(.25)', opacity:.95}, {transform:'translate(-50%,-50%) scale(1)', opacity:0}], {duration:dur, delay, easing:'cubic-bezier(.15,.6,.3,1)', fill:'both'});
  }
  function flash(L, x, y, col, size, dur, delay){
    const f = put(L, 'rfx-fl', x, y); f.style.width = f.style.height = size + 'px'; f.style.background = `radial-gradient(circle,color-mix(in srgb,${col} 55%,#fff) 0,${col} 30%,transparent 66%)`;
    f.animate([{transform:'translate(-50%,-50%) scale(.3)', opacity:0}, {transform:'translate(-50%,-50%) scale(1)', opacity:.9, offset:.25}, {transform:'translate(-50%,-50%) scale(1.25)', opacity:0}], {duration:dur, delay, easing:'ease-out', fill:'both'});
  }

  /* ---------- Rune einsetzen ---------- */
  function socket(cardEl, runeKey){
    try {
      if(off() || !cardEl) return 0; const cr = vis(cardEl); if(!cr) return 0;
      const now = performance.now(); if(cardEl._rfxT && now - cardEl._rfxT < 900) return 0; cardEl._rfxT = now;   // nie doppelt auf derselben Karte
      const key = (runeKey && runeKey.type) || runeKey, G = (typeof RUNE_GLYPH !== 'undefined' && RUNE_GLYPH[key]) || {c:'#c9a2ff'};
      const rar = runeKey && runeKey.type && typeof runeRarOf === 'function' ? runeRarOf(runeKey) : typeof runeRarity === 'function' ? runeRarity(key) : 'common', epic = rar === 'epic' || rar === 'legendary', gc = G.c, k = K();
      const slot = cardEl.querySelector('.sockets .socket.rune') || cardEl.querySelector('.sockets'), sr = vis(slot) || cr;
      const [tx, ty] = slot ? mid(sr) : [cr.left + cr.width / 2, cr.top + 18];
      const z = cr.width / (cardEl.offsetWidth || cr.width), end = 19 * z, big = Math.max(30, Math.min(46, 40 * z));
      const T = (epic ? 680 : 600) * k, hit = (epic ? 400 : 360) * k, L = layer(T + 120);
      const slotSvg = slot && slot.classList.contains('rune') ? slot.querySelector('svg') : null, lines = [...cardEl.querySelectorAll('.rnv')];
      if(slotSvg) slotSvg.animate([{opacity:0}, {opacity:0}], {duration:hit, fill:'none'});
      lines.forEach(l => l.animate([{opacity:0}, {opacity:0}], {duration:hit - 30 * k, fill:'none'}));
      sfx('runesock', {epic});
      /* Stein schwebt von schräg oben heran, dreht sich gerade, rastet ein */
      const st = put(L, 'rfx-st' + (epic ? ' ep' : ''), tx, ty, (typeof runeStoneSVG === 'function' ? runeStoneSVG(key, 64, {gem:true, rar}) : ''));
      st.style.width = st.style.height = big + 'px'; st.style.setProperty('--gc', gc);
      const s0 = 1, s1 = end / big * 1.12, dx = -22 * Math.min(1.4, z + .3), dy = -64 * Math.min(1.3, z + .25);
      st.animate([
        {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) rotate(-14deg) scale(${s0 * .7})`, opacity:0},
        {transform:`translate(calc(-50% + ${dx * .7}px),calc(-50% + ${dy * .8}px)) rotate(-9deg) scale(${s0})`, opacity:1, offset:.2},
        {transform:`translate(calc(-50% + ${dx * .12}px),calc(-50% + ${dy * .22}px)) rotate(-2deg) scale(${(s0 + s1) / 2.2})`, opacity:1, offset:.72, easing:'cubic-bezier(.55,0,.9,.45)'},
        {transform:`translate(-50%,-50%) rotate(0deg) scale(${s1})`, opacity:1}], {duration:hit, easing:'cubic-bezier(.3,.1,.4,1)', fill:'forwards'});
      setTimeout(() => st.remove(), hit + 16);
      /* Einrasten: Lichtimpuls, Ring, Funken; Epic zusätzlich Goldring und Strahlen */
      flash(L, tx, ty, gc, 46 * Math.max(.8, z), 300 * k, hit - 20 * k);
      ring(L, tx, ty, gc, 40 * Math.max(.8, z), 360 * k, hit);
      sparks(L, tx, ty, epic ? 9 : 6, gc, 20 * Math.max(.8, z), 330 * k, hit, epic ? '#ffe2a0' : '#fff');
      if(epic){ ring(L, tx, ty, '#f0cc78', 62 * Math.max(.8, z), 420 * k, hit + 40 * k, 1.5);
        for(let i = 0; i < 8; i++){ const a = i * 45 + 22.5, r = put(L, 'rfx-ray', tx, ty), h = (i % 2 ? 9 : 14) * Math.max(.8, z), r0 = 9 * Math.max(.8, z); r.style.height = h + 'px';
          r.animate([{transform:`translate(-50%,-100%) rotate(${a}deg) translateY(${-r0}px) scaleY(.2)`, opacity:0}, {opacity:.7, offset:.3}, {transform:`translate(-50%,-100%) rotate(${a}deg) translateY(${-r0 - 8}px) scaleY(1)`, opacity:0}],
            {duration:340 * k, delay:hit, easing:'ease-out', fill:'both'}); } }
      if(slotSvg) slotSvg.animate([{transform:'rotate(-45deg) scale(1.35)', filter:'brightness(2) drop-shadow(0 0 4px ' + gc + ')'}, {transform:'rotate(-45deg) scale(.94)', offset:.5}, {transform:'rotate(-45deg) scale(1)', filter:'brightness(1) drop-shadow(0 1px 1px #000)'}],
        {duration:260 * k, delay:hit, easing:'ease-out'});
      /* Neue violette Zeile blendet weich ein */
      lines.forEach((l, i) => l.animate([{opacity:0, filter:'blur(2px)', textShadow:`0 0 10px ${epic ? '#f0cc78' : '#c08cff'}`}, {opacity:1, filter:'blur(0)', textShadow:`0 0 8px ${epic ? '#f0cc78' : '#b47cff'}`, offset:.55}, {opacity:1, textShadow:'0 0 0 transparent'}],
        {duration:(epic ? 300 : 270) * k, delay:hit - 30 * k + i * 12 * k, easing:'ease-out', fill:'backwards'}));
      cardEl.animate([{boxShadow:'0 0 0 0 transparent'}, {boxShadow:`0 0 0 2px ${epic ? '#f0cc78' : gc}99, 0 0 22px ${epic ? '#c890ff' : gc}88`, offset:.3}, {boxShadow:'0 0 0 0 transparent'}],
        {duration:(epic ? 340 : 300) * k, delay:hit, easing:'ease-out'});
      return hit;                                                                  // ms bis zum Einrasten (z. B. um einen Gem-Auswurf daran zu haengen)
    } catch(e){ console.error(e); }
    return 0;
  }

  /* ---------- Edelstein auswerfen ---------- */
  function ejectGem(cardEl, gem, targetEl){
    try {
      if(off() || !cardEl) return; const cr = vis(cardEl); if(!cr) return;
      const g = gem && typeof gem === 'object' ? gem : {type:gem, tier:3}, GT = (typeof GEM_TYPES !== 'undefined' && GEM_TYPES[g.type]) || null; if(!GT) return;
      const col = GT.color || '#fff', k = K(), z = cr.width / (cardEl.offsetWidth || cr.width);
      let tgt = vis(targetEl) ? targetEl : null;
      if(!tgt) tgt = [document.querySelector('#gsBag'), document.querySelector('#invBtn')].find(e => vis(e) && (e.id !== 'gsBag' || e.closest('.show'))) || null;
      /* Startpunkt: noch sichtbarer Sockel dieses Typs, sonst ein freier Gem-Sockel, sonst die Sockelleiste */
      const socks = [...cardEl.querySelectorAll('.sockets .socket:not(.rune)')], nm = (GT.name || '').toLowerCase();
      const src = socks.find(s => s.classList.contains('full') && nm && (s.title || '').toLowerCase().includes(nm)) || socks.slice().reverse().find(s => !s.classList.contains('full')) || cardEl.querySelector('.sockets') || cardEl;
      const [x0, y0] = mid(vis(src) || cr);
      let tr = tgt ? vis(tgt) : null, [x2, y2] = tr ? mid(tr) : [window.innerWidth - 60, 24], big = tr && tr.height > 120;
      if(big){ const kids = [...tgt.children].map(vis).filter(Boolean);   // grosser Beutel: dorthin, wo die neue Kachel erscheint (unter die letzte)
        if(kids.length){ const lr = kids[kids.length - 1]; x2 = lr.left + Math.min(lr.width / 2, 40); y2 = Math.min(tr.bottom - 12, lr.bottom + Math.min(lr.height, 44) / 2); } else { x2 = tr.left + Math.min(tr.width / 2, 60); y2 = tr.top + 30; } }
      const pop = 130 * k, fly = 430 * k, T = pop + fly, L = layer(T + 420 * k);
      if(src.classList && src.classList.contains('full')) src.animate([{opacity:1}, {opacity:0, offset:.4}, {opacity:0}], {duration:pop, fill:'forwards'});
      sfx('gemeject');
      /* Lösen: Funken + kurzer Blitz */
      flash(L, x0, y0, col, 30 * Math.max(.8, z), 220 * k, 0);
      sparks(L, x0, y0, 6, col, 16 * Math.max(.8, z), 280 * k, 0, '#fff');
      /* Flug im Bogen (quadratische Bezier), Edelstein dreht sich leicht und wird kleiner */
      const gm = put(L, 'rfx-gem', x0, y0, typeof gemSVG === 'function' ? gemSVG({...g, fleeting:false}, 40) : '');
      const sz = Math.max(24, 22 * z); gm.style.width = gm.style.height = sz + 'px'; gm.style.setProperty('--gc', col);
      const lift = Math.max(50, Math.min(110, Math.abs(x2 - x0) * .25 + 40)), cx = (x0 + x2) / 2, cy = Math.min(y0, y2) - lift, N = 16, fr = [];
      fr.push({transform:'translate(-50%,-50%) scale(.6)', opacity:0, offset:0});
      fr.push({transform:'translate(-50%,calc(-50% - 10px)) scale(1.3)', opacity:1, offset:pop / T});
      for(let i = 1; i <= N; i++){ const u = i / N, e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, t = e, y0b = y0 - 10;
        const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x2, y = (1 - t) * (1 - t) * y0b + 2 * (1 - t) * t * cy + t * t * y2;
        fr.push({transform:`translate(calc(-50% + ${x - x0}px),calc(-50% + ${y - y0}px)) rotate(${u * 200}deg) scale(${1.3 - .65 * u})`, opacity:u > .92 ? .3 : 1, offset:(pop + fly * u) / T}); }
      gm.animate(fr, {duration:T, fill:'forwards'});
      setTimeout(() => gm.remove(), T + 10);
      /* Ankunft: Ziel leuchtet dezent auf */
      setTimeout(() => {
        ring(L, x2, y2, col, big ? 44 : Math.max(34, Math.min(60, tr ? Math.min(tr.width, tr.height) + 18 : 40)), 320 * k, 0, 1.5);
        sparks(L, x2, y2, 4, col, 12, 240 * k, 0);
        if(tgt) try { tgt.animate([{filter:'brightness(1)'}, {filter:big ? 'brightness(1.12)' : `brightness(1.4) drop-shadow(0 0 5px ${col})`, offset:.3}, {filter:'brightness(1)'}], {duration:340 * k, easing:'ease-out'}); } catch(e){}
      }, T - 20 * k);
    } catch(e){ console.error(e); }
  }
  return {socket, ejectGem};
})();

{ const st = document.createElement('style'); st.textContent = `
.rfx-l{position:fixed;inset:0;pointer-events:none;z-index:100000;overflow:visible}
.rfx-l>div{position:absolute;pointer-events:none}
.rfx-st{transform:translate(-50%,-50%);filter:drop-shadow(0 3px 3px #000a) drop-shadow(0 0 7px color-mix(in srgb,var(--gc) 55%,transparent));will-change:transform}
.rfx-st.ep{filter:drop-shadow(0 3px 3px #000a) drop-shadow(0 0 8px color-mix(in srgb,var(--gc) 60%,transparent)) drop-shadow(0 0 12px #f0cc7866)}
.rfx-st svg,.rfx-gem svg{width:100%;height:100%;display:block}
.rfx-gem{transform:translate(-50%,-50%);filter:drop-shadow(0 2px 2px #000b) drop-shadow(0 0 5px color-mix(in srgb,var(--gc) 70%,transparent));will-change:transform}
.rfx-sp{width:4px;height:4px;border-radius:50%;transform:translate(-50%,-50%)}
.rfx-ring{border:2px solid;border-radius:50%;transform:translate(-50%,-50%);box-sizing:border-box}
.rfx-fl{border-radius:50%;transform:translate(-50%,-50%);mix-blend-mode:screen}
.rfx-ray{width:1.5px;background:linear-gradient(0deg,#fff0,#ffe2a0 40%,#fff8e0);transform-origin:50% 100%;border-radius:2px}
`; document.head.appendChild(st); }

/* Klang: leise und weich. Rune: Stein-Rauschen beim Heranschweben, gedämpfter Aufsetzer + sanfter Zweiklang (Epic: Dreiklang, kein hoher Ton).
   Gem: kurzes Lösen (gefilterter Klick + fallender Zupfer), bei Ankunft ein leises Ploppen. Pegel unter 'socket'. */
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n !== 'runesock' && n !== 'gemeject') return _sfx.apply(this, arguments);
    try { if(FASTFWD) return; const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(!c || !g || !g.sfx) return;
      let k = 1; try { k = gxK(); } catch(e){}
      const t = c.currentTime + .01;
      const env = (t0, a, peak, dec) => { const e = c.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(peak, t0 + a); e.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return e; };
      const noise = d => { const len = Math.floor(c.sampleRate * d), b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0); for(let i = 0; i < len; i++) x[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; return s; };
      const lpf = f => { const x = c.createBiquadFilter(); x.type = 'lowpass'; x.frequency.value = f; return x; };
      const tone = (type, f, t0, a, peak, dec, cut, rev, f2) => { const o = c.createOscillator(), e = env(t0, a, peak, dec), x = lpf(cut || 2200); o.type = type; o.frequency.setValueAtTime(f, t0); if(f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dec * .6);
        o.connect(x); x.connect(e); e.connect(g.sfx); if(rev && g.sfxRev) e.connect(g.sfxRev); o.start(t0); o.stop(t0 + a + dec + .05); };
      if(n === 'runesock'){ const ep = o && o.epic, th = t + (ep ? .4 : .36) * k;
        { const s = noise(.36 * k + .05), f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(1300, th);   // Heranschweben
          const e = c.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.035, th - .04); e.gain.exponentialRampToValueAtTime(.0001, th + .03); s.connect(f); f.connect(e); e.connect(g.sfx); s.start(t); s.stop(th + .05); }
        tone('sine', 190, th, .003, .16, .14, 900, false, 95);                                                       // dumpfer Aufsetzer (Stein)
        { const s = noise(.04), x = lpf(1800), e = env(th, .001, .06, .035); s.connect(x); x.connect(e); e.connect(g.sfx); s.start(th); s.stop(th + .05); }
        [[392, .045], [587.3, .03]].concat(ep ? [[493.9, .028], [784, .014]] : []).forEach(([f, p], i) => tone('triangle', f, th + .02 + i * .045, .006, p, ep ? .75 : .55, 1900, true));   // sanfter Zweiklang
      } else {
        { const s = noise(.03), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 1; const e = env(t, .001, .05, .025); s.connect(f); f.connect(e); e.connect(g.sfx); s.start(t); s.stop(t + .04); }
        tone('triangle', 620, t + .01, .004, .04, .16, 1800, false, 470);                                            // Lösen
        const ta = t + .54 * k; tone('sine', 523.3, ta, .005, .035, .22, 1600, true); tone('sine', 392, ta + .045, .005, .025, .26, 1400, true);   // Ankunft im Beutel
      }
    } catch(e){}
  }; }

/* Gem-Fenster: wird eine Rune gesockelt, laeuft statt des Gem-Effekts die Runen-Animation (Gem-Zahl bleibt gleich = es war die Rune) */
{ const _gs = gxSocketFx; gxSocketFx = function(sp){
    try { if(sp && sp.cid != null){ let card = null; for(const h of heroList()){ card = (h.deck || []).find(c => c.id === sp.cid); if(card) break; }
        if(card && card.rune && (card.gems || []).length <= sp.n){ if(gxOff()) return; const el = document.querySelector(`#gsDeck .gs-wrap[data-cid="${sp.cid}"] .card`); RUNEFX.socket(el, rfRuneKey(card.rune) || card.rune.type); return; } } } catch(e){ console.error(e); }
    return _gs.apply(this, arguments); }; }
