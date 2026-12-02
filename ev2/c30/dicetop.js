/* ===== High Roller: Würfel immer im Vordergrund (01.12.) =====
   Vorher hing der Würfel im Einheiten-Element (eigener Stapelkontext, z-index 20) und konnte von Nachbarn,
   HP-Leisten, Statuszeilen usw. verdeckt werden. Jetzt: fixed in <body> (z-index 9990, über Einheiten, Hand,
   Zahlen, Bannern; Tooltips bleiben darüber), Position folgt dem Helden; Ablauf/Timing wie zuvor. */
(() => {
  const st = document.createElement('style');
  st.textContent = '.dicefx{position:fixed !important;z-index:9990 !important;pointer-events:none !important}';
  document.head.appendChild(st);
})();
/* Würfel am Ende ausblenden statt hart entfernen (03.12.): wartet auf d.__hold (Jackpot-Effekt läuft noch), dann ~240 ms Fade */
function diceDrop(d){
  if(!d || !d.isConnected) return;
  const w = (d.__hold || 0) - performance.now(); if(w > 0){ setTimeout(() => diceDrop(d), w); return; }
  if(d.__fading) return; d.__fading = 1;
  try { d.animate([{opacity:1}, {opacity:0}], {duration:240, easing:'ease-in', fill:'forwards'}); } catch(e){}
  setTimeout(() => d.remove(), 260);
}
diceAnim = function(h, r, fast){ if(PREVIEW || FASTFWD || !h.el) return;
  const d = document.createElement('div'); d.className = 'dicefx'; document.body.appendChild(d);
  const place = () => { if(!h.el || !h.el.isConnected) return; const b = h.el.getBoundingClientRect(); d.style.left = (b.left + b.width / 2) + 'px'; d.style.top = (b.top - 20) + 'px'; };
  place();
  const NS = fast ? 4 : 9, DT = fast ? 60 / Math.min(4, Math.max(.5, +OPT.speed || 1)) : 60;   // fast (Thief): kurzer Wurf, Ergebnis nach ~240 ms
  let k = 0; const spin = () => { place(); if(k++ < NS){ d.innerHTML = diceFace(1 + Math.floor(Math.random() * 6)); d.style.transform = `translateX(-50%) rotate(${k * 47}deg)`; setTimeout(spin, DT); }
    else { d.innerHTML = diceFace(r); d.style.transform = 'translateX(-50%) rotate(0deg) scale(1.25)'; d.classList.add('land'); setTimeout(() => diceDrop(d), 1400); } };
  spin();
};

/* ===== Zwei Würfel gleichzeitig (02.12.): dicePairAnim(h, slots) =====
   Für Würfe mit zwei Würfeln (Snake Eyes). Beide Würfel werden zusammen geworfen, aber natürlich versetzt:
   eigener Start (60–120 ms Abstand), eigene Flugbahn, Drehung, Sprunghöhe, Aufprall mit kleinem Hüpfer und eigene Landestelle
   links/rechts über dem Helden; etwas größer als der Einzelwürfel. slots = [{dice:[a] oder [a,b], r, conv}, …]:
   - Luck (dice = [a,b]): beide Würfe fliegen mit, nach der Landung rutscht der schwächere blass und klein nach außen/hinten.
   - Lady Luck (conv): der behaltene Würfel wird kurz danach golden zur 6.
   - Pasch (gleiche Endwerte): beide Würfel blitzen auf, kleiner Schriftzug "DOUBLES!" mit kurzem, weichem Klang.
   Zeiten laufen mit der Spielgeschwindigkeit; Rückgabe = Dauer in Grund-ms (für sleep()). */
(() => {
  const st = document.createElement('style');
  st.textContent = `.dicefx.dpair{width:0;height:0;filter:none !important}
.dicefx.dpair .dpd{position:absolute;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;opacity:0;will-change:transform}
.dicefx.dpair .dpd>i{display:block;width:44px;height:44px;filter:drop-shadow(0 4px 5px rgba(0,0,0,.6))}
.dicefx.dpair .dpd>i>svg{display:block}
.dicefx.dpair .dpd.lady>i{filter:drop-shadow(0 0 6px #ffd24a) drop-shadow(0 0 2px #fff6c0) drop-shadow(0 4px 5px rgba(0,0,0,.6))}
.dicefx.dpair .dptx{position:absolute;left:0;top:-74px;transform:translateX(-50%);white-space:nowrap;font:900 19px Inter,sans-serif;letter-spacing:1.5px;
  color:#ffd770;text-shadow:0 2px 0 #3a2200,0 0 6px #000,0 0 10px rgba(255,190,60,.55);opacity:0}`;
  document.head.appendChild(st);
})();
const DP_SC = 1.38;                                                       // Endgröße (Einzelwurf landet mit 1.25)
function dicePairAnim(h, slots, fast){
  if(PREVIEW || FASTFWD || !h || !h.el) return 0;
  const sp = Math.min(4, Math.max(.5, +OPT.speed || 1)), FK = fast ? .45 : 1, T0 = ms => ms / sp, T = ms => ms * FK / sp, R = (a, b) => a + Math.random() * (b - a);
  const d = document.createElement('div'); d.className = 'dicefx dpair'; document.body.appendChild(d);
  const place = () => { if(!h.el || !h.el.isConnected) return; const b = h.el.getBoundingClientRect(); d.style.left = (b.left + b.width / 2) + 'px'; d.style.top = (b.top - 96) + 'px'; };   // Landelinie über Gold/Angriffswert/HP-Leiste des Helden
  place(); const pl = setInterval(place, 50);
  const tf = (x, y, r, sx, sy) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${sx.toFixed(3)},${(sy == null ? sx : sy).toFixed(3)})`;
  const dly2 = R(60, 120), finals = [];
  let tEnd = 0, anyConv = false, landAll = 0;
  slots.forEach((sl, si) => {
    const s = si ? 1 : -1, dice = sl.dice.length ? sl.dice : [sl.r], luck = dice.length > 1;
    const keepI = luck ? dice.indexOf(Math.max(...dice)) : 0;
    const xe = s * R(34, 41), ye = R(-5, 4), rEnd = R(-9, 9) + (si ? 3 : -3);
    const base = {delay:si ? dly2 : 0, dur:si ? R(700, 790) : R(620, 690), peak:si ? R(54, 66) : R(70, 84), spin:s * (si ? R(430, 520) : R(560, 680)), bounce:si ? R(7, 10) : R(11, 15)};
    let landMax = 0;
    const els = dice.map((n, k) => {
      const el = document.createElement('div'); el.className = 'dpd'; el.innerHTML = `<i>${diceFace(1 + Math.floor(Math.random() * 6))}</i>`;
      el.style.zIndex = k === keepI ? 3 : 2; d.appendChild(el);
      const g = k === 0 ? 0 : 1;                                         // Zweitwurf (Luck): eigene, etwas flachere Bahn, landet weiter außen
      const delay = base.delay + g * R(35, 60), dur = base.dur + g * R(-40, 50), peak = base.peak - g * R(10, 18);
      const x0 = s * R(15, 24), xl = xe + g * s * 24, yl = ye - g * 8, spin = base.spin * (g ? -.8 : 1), r0 = R(-30, 30);
      const rF = rEnd + g * s * 10, b = base.bounce - g * 3;
      el.animate([
        {offset:0, transform:tf(x0, 64, r0, .55), opacity:0, easing:'cubic-bezier(.2,.75,.45,1)'},
        {offset:.08, opacity:1},
        {offset:.40, transform:tf((x0 + xl) * .55, -peak, r0 + spin * .55, 1.5), opacity:1, easing:'cubic-bezier(.55,0,.95,.55)'},
        {offset:.68, transform:tf(xl, yl, r0 + spin * .92, DP_SC), opacity:1, easing:'ease-out'},
        {offset:.74, transform:tf(xl + s * 2, yl + 3, r0 + spin * .95, DP_SC * 1.12, DP_SC * .86), opacity:1, easing:'cubic-bezier(.2,.8,.4,1)'},
        {offset:.86, transform:tf(xl + s * 4, yl - b, rF + s * 8, DP_SC), opacity:1, easing:'cubic-bezier(.6,0,.9,.6)'},
        {offset:.95, transform:tf(xl + s * 5, yl + 1.5, rF, DP_SC * 1.05, DP_SC * .94), opacity:1, easing:'ease-out'},
        {offset:1, transform:tf(xl + s * 5, yl, rF, DP_SC), opacity:1}],
        {duration:T(dur), delay:T(delay), fill:'forwards'});
      const land = delay + dur * .68; landMax = Math.max(landMax, delay + dur); landAll = Math.max(landAll, landMax);
      let k2 = 0; const flick = () => { if(!el.isConnected) return; if(delay + 30 + k2 * 70 < land){ el.firstChild.innerHTML = diceFace(1 + Math.floor(Math.random() * 6)); k2++; setTimeout(flick, T(70)); } else el.firstChild.innerHTML = diceFace(n); };
      setTimeout(flick, T(delay + 30));
      return {el, n, x:xl + s * 5, y:yl, r:rF, keep:k === keepI};
    });
    let settle = landMax;
    if(luck){                                                             // schwächerer Wurf: blass, kleiner, nach außen und hinten
      settle += 140;
      setTimeout(() => els.forEach(o => { if(!o.el.isConnected) return;
        const tr = o.keep ? tf(xe, ye, rEnd, DP_SC) : tf(xe + s * 45, ye - 11, rEnd + s * 12, .74);
        o.el.style.zIndex = o.keep ? 3 : 1;
        o.el.animate([{transform:tr, opacity:o.keep ? 1 : .5}], {duration:T(260), easing:'cubic-bezier(.3,1.5,.5,1)', fill:'forwards'}); }), T(landMax + 40));
      settle += 200;
    }
    const kept = els.find(o => o.keep);
    if(sl.conv){ anyConv = true; settle += 260;
      setTimeout(() => { if(!kept.el.isConnected) return; kept.el.firstChild.innerHTML = diceFace(6); kept.el.classList.add('lady');
        kept.el.firstChild.animate([{transform:'scale(1)'}, {transform:'scale(1.22)', offset:.4}, {transform:'scale(1)'}], {duration:T(320), easing:'ease-out'}); }, T(settle - 200)); }
    finals.push({v:sl.conv ? 6 : sl.r, el:kept.el}); tEnd = Math.max(tEnd, settle);
  });
  let total = tEnd + 450;
  if(finals.length === 2 && finals[0].v === finals[1].v){               // Pasch
    const tD = tEnd + 120;
    setTimeout(() => {
      if(!d.isConnected) return;
      finals.forEach((f, i) => f.el.firstChild.animate([
        {transform:'scale(1)', filter:'drop-shadow(0 4px 5px rgba(0,0,0,.6))'},
        {transform:'scale(1.2)', filter:'brightness(1.45) drop-shadow(0 0 9px #ffe27a) drop-shadow(0 0 3px #fff)', offset:.3},
        {transform:'scale(1)', filter:'brightness(1.15) drop-shadow(0 0 5px #ffd24a) drop-shadow(0 4px 5px rgba(0,0,0,.6))'}],
        {duration:T(520), delay:T(i * 40), easing:'ease-out', fill:'forwards'}));
      const tx = document.createElement('div'); tx.className = 'dptx'; tx.textContent = 'DOUBLES!'; d.appendChild(tx);
      tx.animate([{opacity:0, transform:'translate(-50%,8px) scale(.7)'}, {opacity:1, transform:'translate(-50%,0) scale(1.08)', offset:.18},
        {opacity:1, transform:'translate(-50%,-3px) scale(1)', offset:.75}, {opacity:0, transform:'translate(-50%,-10px) scale(1)'}],
        {duration:T0(fast ? 900 : 1000), easing:'ease-out', fill:'forwards'});
      try { AUDIO.sfx('thdoubles'); } catch(e){}
    }, T(tD));
    total = tD + 1050;
  }
  setTimeout(() => { clearInterval(pl); diceDrop(d); }, T(total + 150));
  if(fast) return landAll * FK + 60;                                      // nur bis die Würfel gelandet sind warten, der Rest läuft weiter
  return anyConv || finals.length === 2 && finals[0].v === finals[1].v ? total - 250 : total - 300;
}
/* Klang zum Pasch: zwei weiche Würfel-Klacker + warmer, tiefer Zweiklang (kein greller Ton), Pegel etwa wie 'shine' */
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n !== 'thdoubles') return _sfx.apply(this, arguments);
    try { if(FASTFWD) return; const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(!c || !g || !g.sfx) return;
      const t = c.currentTime + .01;
      const env = (t0, a, peak, dec) => { const e = c.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(peak, t0 + a); e.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return e; };
      [0, .07].forEach((dt, i) => { const len = Math.floor(c.sampleRate * .05), b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0);
        for(let k = 0; k < len; k++) x[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 3);
        const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = i ? 1500 : 1200; f.Q.value = 2.2;
        const e = env(t + dt, .002, .22, .05); s.connect(f); f.connect(e); e.connect(g.sfx); s.start(t + dt); s.stop(t + dt + .08); });
      [[392, .075, .1], [523.3, .06, .19]].forEach(([fq, a, dt]) => { const t2 = t + dt, s = c.createOscillator(), f = c.createBiquadFilter(), e = env(t2, .01, a, .5);
        f.type = 'lowpass'; f.frequency.value = 1400; s.type = 'triangle'; s.frequency.setValueAtTime(fq, t2);
        s.connect(f); f.connect(e); e.connect(g.sfx); if(g.sfxRev) e.connect(g.sfxRev); s.start(t2); s.stop(t2 + .6); });
    } catch(e){}
  }; }
