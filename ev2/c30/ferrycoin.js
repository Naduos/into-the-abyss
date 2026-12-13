/* 06.12.: Münze des Fährmanns (Nacht-Event "The Ferryman's Toll") – Animation beim Auslösen.
   Reine Anzeige: ferryRevive läuft bei allen Spielern (checkHeroDeaths im Lockstep), hier nur umhüllt.
   Ablauf ~1,1 s: Münze erscheint vor dem Kopf, dreht sich, leuchtet auf, sinkt in die Brust des Helden
   (Ring + kleine Splitter in Münzfarbe), Held blitzt kurz auf. Kein Schwebetext (nur die Münzanimation).
   HP-Leiste: bleibt bis zum Einsinken der Münze auf dem alten Anzeigewert (ferryHold, nur Anzeige; S/h.hp sind sofort gesetzt). */
const FERRY_COIN_FX = {
  copper:{c:'#c87a3a', d:'#5a2a0a', g:'#ffb070', t:'I'},
  silver:{c:'#d8dce4', d:'#4a4e58', g:'#e8f4ff', t:'II'},
  gold:  {c:'#ffd23a', d:'#7a4a0a', g:'#ffe680', t:'III'}};
const _ferryHold = new Set();                                          // Helden, deren Anzeige bis zur Münzanimation eingefroren ist
function ferryRelease(h){ if(!_ferryHold.delete(h)) return; try { if(h.el && h.el.isConnected) updateUnit(h); } catch(e){} }
{ const _uu = updateUnit; updateUnit = function(u){ if(u && _ferryHold.has(u)) return; return _uu.apply(this, arguments); }; }
{ const st = document.createElement('style');
  st.textContent = `.fcoin{position:fixed;left:0;top:0;width:56px;height:56px;margin:-28px 0 0 -28px;pointer-events:none;will-change:transform,opacity,filter}
.fcoin svg{display:block;width:56px;height:56px;overflow:visible}
.fcoin-ring{position:fixed;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;pointer-events:none;border:3px solid;box-sizing:border-box}
.fcoin-bit{position:fixed;left:0;top:0;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:2px;pointer-events:none;border:1.5px solid #1a0e02;box-sizing:border-box}`;
  document.head.appendChild(st); }
function ferryCoinSvg(P){
  return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="${P.c}" stroke="#1a0e02" stroke-width="3"/><circle cx="32" cy="32" r="16" fill="none" stroke="${P.d}" stroke-width="2.5"/>`
    + `<text x="32" y="38" text-anchor="middle" font-family="Cinzel,serif" font-weight="800" font-size="16" fill="${P.d}">${P.t}</text><path d="M18 22 Q24 14 32 13" stroke="#fff" stroke-width="2.5" fill="none" opacity=".35"/></svg>`;
}
async function ferryCoinFx(h, coin){
  try {
    if((typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD) || !h || !mine(h.id)){ if(h) ferryRelease(h); return; }
    const P = FERRY_COIN_FX[coin] || FERRY_COIN_FX.copper;
    { let t0 = performance.now(), k0 = typeof gxK === 'function' ? gxK() : 1;   // alle sichtbaren Treffer (auch Mehrfachtreffer) und Debuff-Symbole abwarten, höchstens ~3 s
      const busyH = () => (typeof gxDqPending === 'function' && gxDqPending(h)) || (h.el && h.el.querySelector('.ax-dbi, .float'));   // auch Schadenszahlen
      for(let n = 0; n < 4; n++){
        while(busyH() && performance.now() - t0 < 3000) await new Promise(r => setTimeout(r, 30));
        await new Promise(r => setTimeout(r, 160 * k0));                // kurz nachsehen, ob ein weiterer Treffer folgt
        if(!busyH()) break; } }
    if(!h.el || !h.el.isConnected){ ferryRelease(h); return; }
    const k = typeof gxK === 'function' ? gxK() : 1, D = 1100 * k;
    const b = (h.el.querySelector('.sprite') || h.el).getBoundingClientRect();
    const x = b.left + b.width / 2, y0 = b.top + b.height * .2, y1 = b.top + b.height * .56;   // vor Kopf/Oberkörper (über der Figur, nicht auf HP-Leiste/HUD)
    const L = gxLayer('', D + 600);
    const c = document.createElement('i'); c.className = 'fcoin'; c.innerHTML = ferryCoinSvg(P); L.appendChild(c);
    const glow = `drop-shadow(0 0 0 ${P.g}00)`, glowOn = `brightness(1.45) drop-shadow(0 0 10px ${P.g})`;
    c.animate([
      {transform:`translate(${x}px,${y0 + 10}px) perspective(200px) rotateY(0deg) scale(.3)`, opacity:0, filter:glow},
      {transform:`translate(${x}px,${y0}px) perspective(200px) rotateY(120deg) scale(1.08)`, opacity:1, filter:glow, offset:.14},
      {transform:`translate(${x}px,${y0 - 6}px) perspective(200px) rotateY(900deg) scale(1)`, opacity:1, filter:glow, offset:.52, easing:'cubic-bezier(.2,.6,.4,1)'},
      {transform:`translate(${x}px,${y0 - 8}px) perspective(200px) rotateY(1080deg) scale(1.12)`, opacity:1, filter:glowOn, offset:.66},
      {transform:`translate(${x}px,${y0 - 4}px) perspective(200px) rotateY(1080deg) scale(1.05)`, opacity:1, filter:glowOn, offset:.72, easing:'cubic-bezier(.5,0,.8,.6)'},
      {transform:`translate(${x}px,${y1}px) perspective(200px) rotateY(1080deg) scale(.3)`, opacity:0, filter:glowOn}],
      {duration:D, fill:'both'});
    // Ring beim Aufleuchten (über dem Kopf) und beim Einsinken (Brust)
    const ring = (yy, delay, size, w) => { const r = document.createElement('i'); r.className = 'fcoin-ring'; r.style.borderColor = P.g; L.appendChild(r);
      r.animate([{transform:`translate(${x}px,${yy}px) scale(.6)`, opacity:0}, {transform:`translate(${x}px,${yy}px) scale(1)`, opacity:.9, offset:.15}, {transform:`translate(${x}px,${yy}px) scale(${size})`, opacity:0, borderWidth:`${w}px`}],
        {duration:420 * k, delay, easing:'cubic-bezier(.2,.7,.3,1)', fill:'both'}); };
    ring(y0 - 8, D * .64, 3.2, 1);
    ring(y1, D * .95, coin === 'gold' ? 4.4 : 3.6, 1);
    // Zerfallen: ein paar Splitter in Münzfarbe rieseln beim Einsinken nach außen und unten
    for(let i = 0; i < 6; i++){ const s = document.createElement('i'); s.className = 'fcoin-bit'; s.style.background = i % 2 ? P.c : P.g; L.appendChild(s);
      const a = (i / 6) * Math.PI * 2 + .4, dx = Math.cos(a) * (18 + (i % 3) * 6), dy = Math.sin(a) * 10 + 22, yy = y0 + (y1 - y0) * .35;
      s.animate([{transform:`translate(${x}px,${yy}px) rotate(0deg) scale(1)`, opacity:0}, {transform:`translate(${x + dx * .3}px,${yy + 2}px) rotate(40deg) scale(1)`, opacity:1, offset:.2},
        {transform:`translate(${x + dx}px,${yy + dy}px) rotate(${120 + i * 30}deg) scale(.5)`, opacity:0}], {duration:520 * k, delay:D * .74, easing:'cubic-bezier(.3,.5,.6,1)', fill:'both'}); }
    try { AUDIO.sfx('ferrycoin', {k:coin}); } catch(e){}
    setTimeout(() => { ferryRelease(h); try { AX.flash(h, P.g, {b:coin === 'gold' ? 1.35 : 1.25, r:12, dur:420}); } catch(e){} }, D * .93);   // HP-Leiste springt beim Einsinken
    setTimeout(() => ferryRelease(h), D + 400);
  } catch(e){ try { ferryRelease(h); } catch(x){} }
}
{ const _fr = ferryRevive; ferryRevive = function(h){
    const f = S.ferry && h && S.ferry[h.id], coin = f && f.coin;
    const quiet = (typeof PREVIEW !== 'undefined' && PREVIEW) || (typeof FASTFWD !== 'undefined' && FASTFWD);
    if(!quiet && h && f) _ferryHold.add(h);
    let r; try { r = _fr.apply(this, arguments); } catch(e){ _ferryHold.delete(h); throw e; }
    if(r) ferryCoinFx(h, coin); else ferryRelease(h);                    // nicht abwarten: Kampf läuft weiter
    setTimeout(() => ferryRelease(h), 9000);                              // Sicherung
    return r; }; }

/* Klang: leises "Schnippen" + drei kurze Metall-Ticks (Münze dreht sich), dann ein warmer, tiefer Zweiklang beim Einsinken.
   Kupfer tiefer, Silber heller, Gold voller (Quinte dazu). Keine grellen Töne (Grundtöne ≤ 1,3 kHz, Tiefpass). Pegel etwa coinclink. */
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n !== 'ferrycoin') return _sfx.apply(this, arguments);
    try { if(typeof FASTFWD !== 'undefined' && FASTFWD) return; const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(!c || !g || !g.sfx) return;
      const kind = (o && o.k) || 'copper', k = typeof gxK === 'function' ? gxK() : 1, t = c.currentTime + .01;
      const base = {copper:880, silver:1180, gold:1020}[kind] || 880, tone = {copper:262, silver:349, gold:294}[kind] || 262;
      const out = c.createGain(); out.gain.value = .55; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; out.connect(lp); lp.connect(g.sfx);
      const env = (t0, a, peak, dec) => { const e = c.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(peak, t0 + a); e.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return e; };
      const osc = (type, f, t0, t1) => { const s = c.createOscillator(); s.type = type; s.frequency.value = f; s.start(t0); s.stop(t1); return s; };
      const noise = (t0, d, f, q, v) => { const len = Math.floor(c.sampleRate * d), b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0); for(let i = 0; i < len; i++) x[i] = Math.random() * 2 - 1;
        const s = c.createBufferSource(); s.buffer = b; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; const e = env(t0, .004, v, d * .8); s.connect(bp); bp.connect(e); e.connect(out); s.start(t0); s.stop(t0 + d + .02); };
      noise(t, .06, 2200, 1.4, .05);                                     // Schnippen
      [.16, .31, .44].forEach((dt, i) => { const t0 = t + dt * k, v = .05 - i * .01;   // Ticks der drehenden Münze
        [[1, 1], [1.59, .45], [2.14, .2]].forEach(([r, a]) => { const e = env(t0, .0008, v * a, .05); osc('sine', base * r * (1 + i * .015), t0, t0 + .1).connect(e); e.connect(out); }); });
      const tc = t + .72 * k;                                            // warmer Zweiklang beim Einsinken
      const parts = kind === 'gold' ? [[1, .08], [1.5, .045], [2, .03]] : kind === 'silver' ? [[1, .07], [2, .03], [3, .012]] : [[1, .08], [2, .025]];
      parts.forEach(([r, a]) => { const e = env(tc, .012, a, .75); osc('triangle', tone * r, tc, tc + .95).connect(e); e.connect(out); if(g.sfxRev) e.connect(g.sfxRev); });
      { const e = env(tc, .002, .045, .09); osc('sine', base * 1.2, tc, tc + .12).connect(e); e.connect(out); }   // leiser Glanz-Anschlag
    } catch(e){}
  }; }
