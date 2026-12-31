/* ===== Thief: Jackpot ohne Schriftzug, "Sternblitz" (03.12.) =====
   Statt "JACKPOT!"-Schwebetext: am gelandeten Würfel goldenes Aufleuchten, Goldstern hinter dem Würfel, 8 Strahlen,
   Glanzstern an der Ecke, 5 Funkelsterne (~0,7 s) + leises warmes Glitzer-Arpeggio (thjpB). Läuft neben der Karte, blockiert nichts.
   Der Würfel bleibt stehen, bis der Effekt durch ist (d.__hold, diceDrop in dicetop.js blendet ihn danach aus). */
(() => { const st = document.createElement('style'); st.textContent = `.jpfx{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none}
.jpb-star{position:absolute;left:0;top:0;width:120px;height:120px;opacity:0;filter:drop-shadow(0 0 4px rgba(255,200,60,.4))}
.jpb-star svg{display:block}
.jpb-ray{position:absolute;left:0;top:0;width:3px;height:15px;border-radius:2px;opacity:0;transform-origin:50% 50%;
  background:linear-gradient(#fff0b0,#ffc22a);box-shadow:0 0 0 1px rgba(58,34,0,.5)}
.jpb-tw{position:absolute;left:0;top:0;width:12px;height:12px;opacity:0;background:#ffe58a;
  clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);filter:drop-shadow(0 0 1px #7a4a00)}
.jpb-glint{position:absolute;left:0;top:0;width:24px;height:24px;opacity:0}
.jpb-glint svg{display:block;width:24px;height:24px}`; document.head.appendChild(st); })();
const JP_Q = [], jpMerk = o => { JP_Q.push(o); setTimeout(() => { while(JP_Q.length && performance.now() - JP_Q[0].t > 4000) JP_Q.shift(); }, 4500); };   // 31.12.: ohne Jackpot blieben alle Wuerfe samt Held liegen
{ const _ta = thDiceAnim; thDiceAnim = function(h, dice, r, conv){
    const n0 = document.body.lastElementChild, out = _ta.apply(this, arguments);
    try { const d = document.body.lastElementChild;
      if(d && d !== n0 && d.classList.contains('dicefx')) jpMerk({h, t:performance.now(), jp:r === 6,
        get:() => d.isConnected ? (d.querySelector('.thd.keep') || d) : null}); } catch(e){}
    return out; }; }
{ const _dp = dicePairAnim; dicePairAnim = function(h, slots){
    const n0 = document.body.lastElementChild, out = _dp.apply(this, arguments);
    try { const d = document.body.lastElementChild;
      if(d && d !== n0 && d.classList.contains('dpair')) slots.forEach((sl, i) => jpMerk({h, t:performance.now(), jp:!!sl.conv || sl.r === 6,
        get:() => { if(!d.isConnected) return null; const k = [...d.querySelectorAll('.dpd')].filter(e => e.style.zIndex === '3'); return k[i] || null; }})); } catch(e){}
    return out; }; }
function jpTake(h){
  const now = performance.now();
  while(JP_Q.length && now - JP_Q[0].t > 4000) JP_Q.shift();
  const i = JP_Q.findIndex(o => o.h === h && o.jp); if(i < 0) return null;
  const o = JP_Q.splice(i, 1)[0];
  for(let k = i - 1; k >= 0; k--) if(JP_Q[k].h === h) JP_Q.splice(k, 1);                 // ältere Würfe dieses Helden sind erledigt
  return o.get();
}
/* Ebene am Würfel (fixed, folgt dem Würfel); z 9989 = hinter dem Würfel, 9991 = davor */
function jpLayer(el, h, z, ms){
  const L = document.createElement('div'); L.className = 'jpfx'; L.style.zIndex = z; document.body.appendChild(L);
  let seen = false;                                                                   // Würfel verschwindet vor dem Ende: Effekt bleibt stehen, springt nicht
  const pos = () => { let x, y;
    if(el && el.isConnected){ const b = el.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top + b.height / 2; seen = true; }
    else if(!seen && h.el && h.el.isConnected){ const b = h.el.getBoundingClientRect(); x = b.left + b.width / 2; y = b.top - 4; seen = true; }
    else if(el && seen && !L.__gone){ L.__gone = 1; L.animate([{opacity:1}, {opacity:0}], {duration:140, fill:'forwards'}); }   // Würfel weg: Rest kurz ausblenden
    if(x != null){ L.style.left = x + 'px'; L.style.top = y + 'px'; } };
  pos(); const iv = setInterval(pos, 50);
  setTimeout(() => { clearInterval(iv); L.remove(); }, ms + 80);
  return L;
}
function jpSpeed(){ return Math.min(1.5, Math.max(.5, +OPT.speed || 1)); }           // schnelle Spielgeschwindigkeit kürzt nur leicht
/* Würfel selbst: kurzes goldenes Aufleuchten + kleiner Hüpfer (auf dem SVG, stört die Wurf-Animation nicht) */
function jpDieGlow(el, sp, peak){
  const s = el && (el.querySelector('svg') || el); if(!s) return;
  s.animate([
    {transform:'scale(1)', filter:'brightness(1) drop-shadow(0 0 0 rgba(255,210,74,0))'},
    {transform:'scale(1.14)', filter:`brightness(${peak || 1.35}) drop-shadow(0 0 5px #ffd24a) drop-shadow(0 0 1px #fff6c0)`, offset:.16},
    {transform:'scale(1)', filter:'brightness(1.06) drop-shadow(0 0 3px #ffcf3a)', offset:.45},
    {transform:'scale(1)', filter:'brightness(1) drop-shadow(0 0 0 rgba(255,210,74,0))'}],
    {duration:760 / sp, easing:'ease-out'});
}
let JP_LAST = 0;
function thJackpotFx(h){
  if(PREVIEW || FASTFWD || !h || !h.el) return;
  const el = jpTake(h), sp = jpSpeed();
  try { const box = el && el.closest('.dicefx'); if(box) box.__hold = performance.now() + 700 / sp; } catch(e){}   // Würfel erst nach dem Effekt ausblenden
  try { jpStarFx(h, el, sp); } catch(e){}
  try { const now = performance.now(), dt = now - JP_LAST < 150 ? .1 : 0; JP_LAST = now;     // zwei Jackpots gleichzeitig: zweiter Ton leicht versetzt, nicht lauter
    AUDIO.sfx('thjpB', {dt, hi:dt > 0}); } catch(e){}
}
const JP_STAR = '<svg viewBox="0 0 60 60" width="120" height="120"><defs><radialGradient id="jpbS" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff3c8"/><stop offset=".45" stop-color="#ffd24a"/><stop offset="1" stop-color="#e89a12"/></radialGradient></defs>'
  + '<path d="M30 2 L35.5 24.5 L58 30 L35.5 35.5 L30 58 L24.5 35.5 L2 30 L24.5 24.5Z" fill="url(#jpbS)" stroke="#3a2200" stroke-width="1.6" stroke-linejoin="round"/></svg>';
function jpStarFx(h, el, sp){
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
/* High Roller (eigener Einzelwurf, diceAnim ohne fast): die 6 bekommt denselben Sternblitz beim Landen (Text nur noch "+30 Gold, +2 Energy") */
{ const _da = diceAnim; diceAnim = function(h, r, fast){
    const n0 = document.body.lastElementChild, out = _da.apply(this, arguments);
    try { const d = document.body.lastElementChild;
      if(!fast && r === 6 && d && d !== n0 && d.classList.contains('dicefx')){ d.__hold = performance.now() + 1400;
        setTimeout(() => { if(!d.isConnected) return; const sp = jpSpeed(); d.__hold = performance.now() + 700 / sp; jpStarFx(h, d, sp); try { AUDIO.sfx('thjpB'); } catch(e){} }, 560); } } catch(e){}
    return out; }; }
/* 26.12. (Nutzer: man soll nur das Würfeln sehen, das wirklich zählt): beginnt für denselben Helden ein neuer Wurf, verschwindet der alte Würfel sofort, statt noch hinter dem neuen zu liegen */
{ const neu = f => function(h){ const alt = [...document.querySelectorAll('body>.dicefx')].filter(d => d.__held === h), n0 = document.body.lastElementChild, out = f.apply(this, arguments);
    try { for(const d of alt){ d.__fading = 1; d.animate([{opacity:getComputedStyle(d).opacity}, {opacity:0}], {duration:70, fill:'forwards'}); setTimeout(() => d.remove(), 70); }
      const d = document.body.lastElementChild; if(d && d !== n0 && d.classList.contains('dicefx')) d.__held = h; } catch(e){} return out; };
  diceAnim = neu(diceAnim); dicePairAnim = neu(dicePairAnim); const _td = thDiceAnim; thDiceAnim = neu(_td); }
