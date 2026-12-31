/* ===== Radiant Burn: neues Symbol, Vorschau auf der Lebensleiste, Tick-Animation + Klang (01.12.) ===== */
/* Symbol: cremeweiße Flamme vor goldenem Strahlenkranz, dunkle Kontur, Glanzlinie – klar anders als Burn (orange) und Scorch (Stern) */
SVG.radianceIcon = `<svg width="18" height="18" viewBox="0 0 54 54">`
  + `<g stroke="#5a3a04" stroke-width="7" stroke-linecap="round">${[...Array(8)].map((_, i) => `<path transform="rotate(${i * 45} 27 29)" d="M27 ${i % 2 ? 9 : 4} V12"/>`).join('')}</g>`
  + `<g stroke="#ffd24a" stroke-width="3.6" stroke-linecap="round">${[...Array(8)].map((_, i) => `<path transform="rotate(${i * 45} 27 29)" d="M27 ${i % 2 ? 9 : 4} V12"/>`).join('')}</g>`
  + `<circle cx="27" cy="29" r="15" fill="#ffd24a" stroke="#5a3a04" stroke-width="2.5"/>`
  + `<path d="M27 11 Q40 24 37 36 Q35 46 27 46 Q18 46 17 37 Q15 28 22 20 Q22 30 28 31 Q31 21 27 11Z" fill="#fff6dc" stroke="#5a3a04" stroke-width="2.6" stroke-linejoin="round"/>`
  + `<path d="M27 27 Q32 34 31 39 Q30 43 27 43 Q23 43 23 39 Q23 34 27 27Z" fill="#ffffff"/>`
  + `<path d="M21 26 Q19 31 20 36" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".9"/></svg>`;

/* Schaden, den Radiant Burn (und Benediction Burn) im nächsten Gegnerzug wirklich macht – wie loseHP rechnet */
function rbTickAmount(u, aegisUsed = 0){
  const st = u.status || {}; let aeg = Math.max(0, (st.aegis || 0) - aegisUsed);
  const adj = v => { if(v <= 0) return 0; if(st.intangible) v = Math.min(v, 1); if(st.vulnerable) v = Math.round(v * VULN_MULT); const a = Math.min(aeg, v); aeg -= a; return v - a; };
  let n = adj((u.m2dot || []).reduce((a, q) => a + (q.n || 0), 0));
  try { if(u.m2bb && typeof celBBNow === 'function') n += adj(Math.max(1, Math.round(u.maxHp * celBBNow(u.m2bb) / 100))); } catch(e){}
  return n;
}
{ const _dp = dotPreview; dotPreview = function(u, el){
    const r = _dp.apply(this, arguments);
    try { if(PREVIEW || u.hero) return r; const bar = el.querySelector('.hp'); if(!bar) return r;
      let R = bar.querySelector('.hpdot.rad'); if(!R){ R = document.createElement('div'); R.className = 'hpdot rad'; bar.appendChild(R); }
      const M = u.maxHp || 1, hp = Math.max(0, u.hp);
      const used = [...bar.querySelectorAll('.hpdot.on:not(.rad):not(.cvp)')].reduce((a, x) => a + (parseFloat(x.style.width) || 0), 0) / 100 * M;
      const burn = u.status && u.status.burn ? m2BurnTick(u) : 0;
      let n = rbTickAmount(u, burn); const h0 = Math.max(0, hp - used);
      const cap = typeof c3BossCapAt === 'function' ? c3BossCapAt(u, h0) : null; if(cap != null) n = Math.min(n, Math.max(0, h0 - cap));
      const w = Math.min(n, h0);
      R.classList.toggle('on', w > 0); if(!(w > 0)) return r;
      R.style.width = (w / M * 100) + '%'; R.style.left = ((h0 - w) / M * 100) + '%';
      const lethal = n >= h0 && hp > 0; R.classList.toggle('lethal', lethal);
      if(lethal) bar.querySelectorAll('.hpdot.on').forEach(x => x.classList.add('lethal'));
      const add = `${w} Radiant Burn damage${lethal ? ' – lethal!' : ''}`;
      { const hx = tpSeg('rad', add); bar.dataset.tip = bar.dataset.tip ? `${bar.dataset.tip}; ${add}` : `Next: ${add}`; bar._tipHtml = bar._tipHtml ? bar._tipHtml + '<br>' + hx : 'Next: ' + hx; }
    } catch(e){}
    return r; }; }

/* Tick: heller Lichtschlag von oben, nicht blockierend (läuft bei allen Coop-Spielern, da jeder den Zug selbst rechnet) */
function rbTickFx(u){
  if(gxOff() || !u.el || !u.el.isConnected) return;
  try { AUDIO.sfx('radtick'); } catch(e){}
  const C = '#ffd76a', W = '#fff6dc';
  const sp = AX.sp(u);
  if(sp) sp.animate([{filter:'none'}, {filter:'brightness(1.6) sepia(.25) drop-shadow(0 0 10px #fff2b0)', offset:.3}, {filter:'none'}], {duration:600, easing:'ease-out', delay:230});
  const b = AX.box(u);
  [-22, 0, 22].forEach((dx, i) => {                                    // drei Lichtstrahlen fallen auf das Ziel
    const el = AX.put(u, `<b class="rb-ray"></b>`, {dx:dx + (Math.random() - .5) * 6, dy:b.h * .1, z:27});
    AX.go(el, [{transform:'translateY(-28px) scaleY(.2)', opacity:0}, {transform:'translateY(-6px) scaleY(1)', opacity:1, offset:.35}, {transform:'translateY(0) scaleY(.85)', opacity:.9, offset:.6}, {transform:'translateY(4px) scaleY(.3)', opacity:0}], 560, {delay:i * 70, ease:'cubic-bezier(.3,0,.4,1)'});
  });
  const halo = AX.put(u, `<svg viewBox="-50 -50 100 100" width="84" height="84"><g stroke="${C}" stroke-width="3" stroke-linecap="round" opacity=".9">${[...Array(12)].map((_, i) => `<path transform="rotate(${i * 30})" d="M0 -26 V${i % 2 ? -36 : -44}"/>`).join('')}</g><circle r="20" fill="url(#rbg)"/><defs><radialGradient id="rbg"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="${W}" stop-opacity=".85"/><stop offset="1" stop-color="${C}" stop-opacity="0"/></radialGradient></defs></svg>`, {z:26});
  AX.go(halo, [{transform:'scale(.2) rotate(-20deg)', opacity:0}, {transform:'scale(.3) rotate(-20deg)', opacity:0, offset:.3}, {transform:'scale(1) rotate(0deg)', opacity:1, offset:.55}, {transform:'scale(1.25) rotate(12deg)', opacity:0}], 760);
  AX.ring(u, W, 70, {delay:300, dur:420, s:1.6});
  AX.sparks(u, [C, W, '#fff'], 7, {dir:-Math.PI / 2, spread:1.5, dist:52, sz:4, shape:'glint', grav:-8, dur:650, delay:300});
}
{ const _et = m2EnemyTick; m2EnemyTick = function(e){
    const had = !!((e.m2dot || []).length || e.m2bb), hp0 = e.hp;
    const r = _et.apply(this, arguments);
    try { if(had && e.hp < hp0) rbTickFx(e); } catch(er){}
    return r; }; }
/* Klang: weicher, warmer Glockenhauch (Dur-Dreiklang tief-mittig) + leises Rauschen, kein greller Ton */
{ const _sfx = AUDIO.sfx; AUDIO.sfx = function(n, o){
    if(n !== 'radtick') return _sfx.apply(this, arguments);
    try { if(FASTFWD) return; const A = AUDIO.state, c = A && A.ctx, g = A && A.g; if(!c || !g || !g.sfx) return;
      const t = c.currentTime + .02;
      const env = (t0, a, peak, dec) => { const e = c.createGain(); e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(peak, t0 + a); e.gain.exponentialRampToValueAtTime(.0001, t0 + a + dec); return e; };
      [392, 494, 587].forEach((f, i) => { const s = t + i * .05, o1 = c.createOscillator(), e = env(s, .03, .05, .55); o1.type = 'sine'; o1.frequency.setValueAtTime(f * 1.02, s); o1.frequency.exponentialRampToValueAtTime(f, s + .25);
        o1.connect(e); e.connect(g.sfx); if(g.sfxRev) e.connect(g.sfxRev); o1.start(s); o1.stop(s + .7); });
      const len = Math.floor(c.sampleRate * .5), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0); for(let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const ns = c.createBufferSource(); ns.buffer = buf; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(600, t); lp.frequency.exponentialRampToValueAtTime(2200, t + .3);
      const ne = env(t, .12, .03, .35); ns.connect(lp); lp.connect(ne); ne.connect(g.sfx); ns.start(t); ns.stop(t + .5);
    } catch(e){}
  }; }
{ const st = document.createElement('style'); st.textContent = `
.hp .hpdot.rad{background:linear-gradient(#ffffff,#fff1c4 45%,#e8c56a);border-left:1px solid #fffbe8;overflow:hidden}
.hp .hpdot.rad.on::after{content:'';position:absolute;top:0;bottom:0;left:-60%;width:50%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.95),transparent);animation:rbSweep 1.8s ease-in-out infinite}
.hp .hpdot.rad.on{box-shadow:inset 0 2px 0 rgba(255,255,255,.6),inset 0 -2px 0 rgba(150,110,20,.35),0 0 6px rgba(255,230,150,.7)}
@keyframes rbSweep{0%{left:-60%}60%,100%{left:120%}}
.ax .rb-ray{display:block;width:9px;height:62px;transform-origin:50% 100%;border-radius:5px;margin-top:-62px;
  background:linear-gradient(rgba(255,215,106,0),#fff1c4 40%,#ffffff 85%,#fff6dc);box-shadow:0 0 10px #ffd76a,0 0 3px #fff}`;
  document.head.appendChild(st); }
