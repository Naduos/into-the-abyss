/* ===== Jackpot-Entwurf A "Münzsprung" (03.12.) – braucht jackpot_base.js + jackpot_a.css, NICHT eingehängt =====
   Würfel leuchtet kurz golden auf und hüpft, ein dünner Goldring läuft auf (hinter dem Würfel),
   5 kleine Goldmünzen springen in Bögen heraus, drehen sich und verblassen. Dauer ~0,75 s. Klang: weiches Münz-"Pling". */
const JP_COIN = '<svg viewBox="0 0 14 14" width="13" height="13"><circle cx="7" cy="7" r="6" fill="#f2b42a" stroke="#3a2200" stroke-width="1.3"/>'
  + '<circle cx="7" cy="7" r="3.6" fill="none" stroke="#a8740a" stroke-width="1"/><path d="M4.6 4.9 Q5.6 3.7 7 3.9" stroke="#fff3c0" stroke-width=".9" fill="none" stroke-linecap="round" opacity=".7"/></svg>';
var JP_SND = 'thjpA';
function JP_FX(h, el, sp){
  const T = ms => ms / sp, R = (a, b) => a + Math.random() * (b - a);
  jpDieGlow(el, sp, 1.2);
  const back = jpLayer(el, h, 9989, T(800)), front = jpLayer(el, h, 9991, T(800));
  const bl = document.createElement('div'); bl.className = 'jpa-bloom'; back.appendChild(bl);
  bl.animate([{opacity:0, transform:'translate(-50%,-50%) scale(.6)'}, {opacity:.55, transform:'translate(-50%,-50%) scale(1)', offset:.25}, {opacity:0, transform:'translate(-50%,-50%) scale(1.15)'}], {duration:T(520), easing:'ease-out', fill:'forwards'});
  const rg = document.createElement('div'); rg.className = 'jpa-ring'; back.appendChild(rg);
  rg.animate([{opacity:0, transform:'translate(-50%,-50%) scale(.45)'}, {opacity:1, transform:'translate(-50%,-50%) scale(.8)', offset:.15}, {opacity:0, transform:'translate(-50%,-50%) scale(1.55)'}], {duration:T(560), easing:'cubic-bezier(.2,.7,.4,1)', fill:'forwards'});
  const N = 5;
  for(let i = 0; i < N; i++){
    const c = document.createElement('div'); c.className = 'jpa-coin'; c.innerHTML = `<i>${JP_COIN}</i>`; front.appendChild(c);
    const a = (-150 + i * (120 / (N - 1)) + R(-8, 8)) * Math.PI / 180, dist = R(34, 50);
    const x = Math.cos(a) * dist, yPeak = Math.sin(a) * dist - R(8, 16), yEnd = yPeak + R(26, 36), del = i % 2 ? R(20, 60) : R(0, 25), dur = R(640, 760);
    c.animate([
      {offset:0, transform:'translate(-50%,-50%) translate(0px,0px) scale(.5)', opacity:0, easing:'cubic-bezier(.2,.8,.4,1)'},
      {offset:.12, opacity:1},
      {offset:.42, transform:`translate(-50%,-50%) translate(${(x * .75).toFixed(1)}px,${yPeak.toFixed(1)}px) scale(1)`, opacity:1, easing:'cubic-bezier(.5,0,.9,.6)'},
      {offset:.72, opacity:.9},
      {offset:1, transform:`translate(-50%,-50%) translate(${x.toFixed(1)}px,${yEnd.toFixed(1)}px) scale(.85)`, opacity:0}],
      {duration:T(dur), delay:T(del), fill:'both'});
    c.firstChild.animate([{transform:'rotateY(0deg)'}, {transform:`rotateY(${i % 2 ? -540 : 540}deg)`}], {duration:T(dur), delay:T(del), fill:'both'});
  }
  for(const [gx, gy, d] of [[-15, -14, 70], [16, -12, 150]]){                    // zwei winzige Glanzpunkte an den Würfelecken (sehr dezent)
    const g = document.createElement('div'); g.className = 'jpa-glint'; front.appendChild(g);
    g.animate([{opacity:0, transform:`translate(-50%,-50%) translate(${gx}px,${gy}px) scale(0) rotate(0deg)`}, {opacity:.85, transform:`translate(-50%,-50%) translate(${gx}px,${gy}px) scale(1) rotate(45deg)`, offset:.4},
      {opacity:0, transform:`translate(-50%,-50%) translate(${gx}px,${gy}px) scale(0) rotate(90deg)`}], {duration:T(360), delay:T(d), fill:'both', easing:'ease-out'});
  }
}
/* Klang A: kleiner Münz-Klick + zwei weiche, warme Töne (G5, C6, Dreieck durch Tiefpass), Pegel etwa wie 'thdoubles' */
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n !== 'thjpA') return _sfx.apply(this, arguments);
    try { if(FASTFWD) return; const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(!c || !g || !g.sfx) return;
      const t = c.currentTime + .01 + ((o && o.dt) || 0), k = o && o.hi ? 1.122 : 1;
      const env = (t0, a, peak, dec) => { const e = c.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(peak, t0 + a); e.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return e; };
      const len = Math.floor(c.sampleRate * .03), b = c.createBuffer(1, len, c.sampleRate), x = b.getChannelData(0);
      for(let i = 0; i < len; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
      const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 4;
      const e0 = env(t, .002, .12, .03); s.connect(f); f.connect(e0); e0.connect(g.sfx); s.start(t); s.stop(t + .06);
      [[784 * k, .06, .02], [1046.5 * k, .05, .09]].forEach(([fq, a, dt]) => { const t2 = t + dt, os = c.createOscillator(), lp = c.createBiquadFilter(), e = env(t2, .006, a, .42);
        lp.type = 'lowpass'; lp.frequency.value = 1800; os.type = 'triangle'; os.frequency.setValueAtTime(fq, t2);
        os.connect(lp); lp.connect(e); e.connect(g.sfx); if(g.sfxRev) e.connect(g.sfxRev); os.start(t2); os.stop(t2 + .5); });
    } catch(e){}
  }; }
