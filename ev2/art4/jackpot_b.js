/* ===== Jackpot-Entwurf B "Sternblitz" (03.12.) – braucht jackpot_base.js + jackpot_b.css, NICHT eingehängt =====
   Würfel leuchtet golden auf und hüpft, hinter ihm blitzt ein vierzackiger Goldstern auf (dreht sich, verglimmt),
   8 kurze Strahlen schießen nach außen, danach funkeln 5 kleine Sternchen nacheinander um den Würfel. Dauer ~0,7 s.
   Klang: leises, warmes Glitzer-Arpeggio (E5, G#5, B5, E6 durch Tiefpass). */
const JP_STAR = '<svg viewBox="0 0 60 60" width="120" height="120"><defs><radialGradient id="jpbS" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3c8"/><stop offset=".45" stop-color="#ffd24a"/><stop offset="1" stop-color="#e89a12"/></radialGradient></defs>'
  + '<path d="M30 2 L35.5 24.5 L58 30 L35.5 35.5 L30 58 L24.5 35.5 L2 30 L24.5 24.5Z" fill="url(#jpbS)" stroke="#3a2200" stroke-width="1.6" stroke-linejoin="round"/></svg>';
var JP_SND = 'thjpB';
function JP_FX(h, el, sp){
  const T = ms => ms / sp, R = (a, b) => a + Math.random() * (b - a);
  jpDieGlow(el, sp, 1.2);
  const back = jpLayer(el, h, 9989, T(820)), front = jpLayer(el, h, 9991, T(820));
  const st = document.createElement('div'); st.className = 'jpb-star'; st.innerHTML = JP_STAR; back.appendChild(st);
  const r0 = R(-10, 10);
  st.animate([{opacity:0, transform:`translate(-50%,-50%) rotate(${r0}deg) scale(.2)`}, {opacity:1, transform:`translate(-50%,-50%) rotate(${r0 + 20}deg) scale(1.15)`, offset:.25},
    {opacity:.8, transform:`translate(-50%,-50%) rotate(${r0 + 38}deg) scale(.95)`, offset:.55}, {opacity:0, transform:`translate(-50%,-50%) rotate(${r0 + 55}deg) scale(.4)`}],
    {duration:T(600), easing:'ease-out', fill:'forwards'});
  const gl = document.createElement('div'); gl.className = 'jpb-glint'; gl.innerHTML = JP_STAR; front.appendChild(gl);   // kleiner Glanzstern an der Würfelecke (vorn)
  gl.animate([{opacity:0, transform:'translate(-50%,-50%) translate(17px,-17px) scale(0) rotate(0deg)'}, {opacity:1, transform:'translate(-50%,-50%) translate(17px,-17px) scale(1) rotate(30deg)', offset:.35},
    {opacity:0, transform:'translate(-50%,-50%) translate(17px,-17px) scale(0) rotate(70deg)'}], {duration:T(440), delay:T(40), easing:'ease-out', fill:'both'});
  for(let i = 0; i < 8; i++){
    const a = i * 45 + 22.5 + R(-6, 6), ry = document.createElement('div'); ry.className = 'jpb-ray'; back.appendChild(ry);
    ry.animate([{opacity:0, transform:`translate(-50%,-50%) rotate(${a}deg) translateY(-36px) scaleY(.4)`}, {opacity:1, transform:`translate(-50%,-50%) rotate(${a}deg) translateY(-48px) scaleY(1)`, offset:.3},
      {opacity:0, transform:`translate(-50%,-50%) rotate(${a}deg) translateY(-64px) scaleY(.3)`}], {duration:T(420), delay:T(30), easing:'cubic-bezier(.2,.7,.4,1)', fill:'both'});
  }
  const spots = [[-40, -20], [38, -30], [-34, 24], [44, 14], [4, -50]];
  spots.forEach(([x, y], i) => {
    const s = document.createElement('div'); s.className = 'jpb-tw'; front.appendChild(s);
    const sc = R(.75, 1.05), xx = x + R(-4, 4), yy = y + R(-4, 4);
    s.animate([{opacity:0, transform:`translate(-50%,-50%) translate(${xx}px,${yy}px) scale(0) rotate(0deg)`}, {opacity:.9, transform:`translate(-50%,-50%) translate(${xx}px,${yy}px) scale(${sc}) rotate(45deg)`, offset:.4},
      {opacity:0, transform:`translate(-50%,-50%) translate(${xx}px,${yy - 4}px) scale(0) rotate(90deg)`}], {duration:T(360), delay:T(120 + i * 70), easing:'ease-out', fill:'both'});
  });
}
/* Klang B: leises Glitzer-Arpeggio, warm (Sinus/Dreieck, Tiefpass 2 kHz), Pegel etwa wie 'thdoubles' */
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n !== 'thjpB') return _sfx.apply(this, arguments);
    try { if(FASTFWD) return; const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(!c || !g || !g.sfx) return;
      const t = c.currentTime + .01 + ((o && o.dt) || 0), k = o && o.hi ? 1.122 : 1;
      const env = (t0, a, peak, dec) => { const e = c.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(peak, t0 + a); e.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return e; };
      [[659.3, .05], [830.6, .045], [987.8, .04], [1318.5, .028]].forEach(([fq, a], i) => { const t2 = t + i * .05, os = c.createOscillator(), lp = c.createBiquadFilter(), e = env(t2, .006, a, .38);
        lp.type = 'lowpass'; lp.frequency.value = 2000; os.type = i % 2 ? 'sine' : 'triangle'; os.frequency.setValueAtTime(fq * k, t2);
        os.connect(lp); lp.connect(e); e.connect(g.sfx); if(g.sfxRev) e.connect(g.sfxRev); os.start(t2); os.stop(t2 + .45); });
    } catch(e){}
  }; }
