# Acolyte: Zug verloren (Corrupted Mind) -> Cthulhu übernimmt die Kontrolle (Animation + Klang)
R("""  floatText(h, 'Corrupted Mind!', 'dmg'); retrigger(h.el, 'hit'); updateUnit(h);
}""", """  floatText(h, 'Corrupted Mind!', 'dmg'); retrigger(h.el, 'hit'); updateUnit(h);
  try { acoMindFx(h); } catch(e){}
}
const ACO_CTHULHU = `<svg viewBox="0 0 300 260" width="100%" height="100%"><defs>
<radialGradient id="acoCg" cx="50%" cy="35%" r="65%"><stop offset="0" stop-color="#1e3a2e"/><stop offset=".6" stop-color="#0c1a14"/><stop offset="1" stop-color="#05080a"/></radialGradient>
<radialGradient id="acoEye" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f4ffb0"/><stop offset=".35" stop-color="#8aff5a"/><stop offset="1" stop-color="#1aff6a" stop-opacity="0"/></radialGradient></defs>
<g class="aco-wings" fill="#08110d" opacity=".9"><path d="M110 110 Q60 40 8 52 Q34 70 30 92 Q14 92 4 110 Q36 112 44 132 Q60 120 96 140Z"/><path d="M190 110 Q240 40 292 52 Q266 70 270 92 Q286 92 296 110 Q264 112 256 132 Q240 120 204 140Z"/>
<path d="M110 110 Q70 60 30 92 M110 115 Q70 100 44 132 M190 110 Q230 60 270 92 M190 115 Q230 100 256 132" stroke="#1e3a2e" stroke-width="2" fill="none"/></g>
<path d="M150 18 C104 18 86 54 90 92 C92 116 104 132 112 142 L188 142 C196 132 208 116 210 92 C214 54 196 18 150 18Z" fill="url(#acoCg)" stroke="#02100a" stroke-width="3"/>
<path d="M112 72 Q150 58 188 72" stroke="#2a5a40" stroke-width="2" fill="none" opacity=".6"/><path d="M106 96 Q150 84 194 96" stroke="#2a5a40" stroke-width="2" fill="none" opacity=".5"/>
<g class="aco-eyes"><ellipse cx="126" cy="88" rx="16" ry="11" fill="url(#acoEye)"/><ellipse cx="174" cy="88" rx="16" ry="11" fill="url(#acoEye)"/><ellipse cx="126" cy="88" rx="7" ry="5.5" fill="#d8ff7a"/><ellipse cx="174" cy="88" rx="7" ry="5.5" fill="#d8ff7a"/><rect x="124.6" y="83" width="2.8" height="10" rx="1.4" fill="#05100a"/><rect x="172.6" y="83" width="2.8" height="10" rx="1.4" fill="#05100a"/></g>
<g class="aco-tent" fill="#0c1a14" stroke="#02100a" stroke-width="2">${[[116, -14], [130, -6], [144, 0], [156, 0], [170, 6], [184, 14]].map(([x, b], i) => `<path d="M${x - 7} 130 Q${x - 6 + b * .3} 170 ${x + b * .6} 205 Q${x + b} 226 ${x + b * 1.6 + (i % 2 ? 8 : -8)} 236 Q${x + b + 2} 222 ${x + b * .6 + 4} 204 Q${x + 6 + b * .3} 168 ${x + 7} 130Z"><animateTransform attributeName="transform" type="rotate" values="0 ${x} 130;${i % 2 ? 4 : -4} ${x} 130;0 ${x} 130" dur="${(1.3 + i * .17).toFixed(2)}s" repeatCount="indefinite"/></path>`).join('')}</g>
<g fill="#1aff6a" opacity=".25">${[[118, 160], [150, 180], [176, 168]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g>
</svg>`;
function acoMindFx(h){ if(PREVIEW || FASTFWD || !h || !h.el) return;
  const sp = h.el.querySelector('.sprite'); if(!sp) return; const r = sp.getBoundingClientRect(); if(!r.width) return;
  const K = (typeof GX_FX_SLOW !== 'undefined' && GX_FX_SLOW) || 1, T = ms => ms * K;
  try { AUDIO.sfx('cthulhu'); } catch(e){}
  const L = document.createElement('div'); L.className = 'aco-fx'; document.body.appendChild(L);
  const cx = r.left + r.width / 2, top = r.top;
  const vig = document.createElement('div'); vig.className = 'aco-vig'; vig.style.setProperty('--x', cx + 'px'); vig.style.setProperty('--y', (top + r.height * .45) + 'px'); L.appendChild(vig);
  vig.animate([{opacity:0}, {opacity:1, offset:.12}, {opacity:1, offset:.8}, {opacity:0}], {duration:T(3400), fill:'forwards'});
  const W = Math.max(300, r.width * 2.3), Hh = W * 260 / 300;
  const ct = document.createElement('div'); ct.className = 'aco-ct'; ct.innerHTML = ACO_CTHULHU;
  const ccx = Math.min(innerWidth - W / 2 - 8, Math.max(W / 2 + 8, cx)), cTop = Math.max(-Hh * .12, top - Hh * .86);
  Object.assign(ct.style, {left:(ccx - W / 2) + 'px', top:cTop + 'px', width:W + 'px', height:Hh + 'px'}); L.appendChild(ct);
  ct.animate([{opacity:0, transform:'translateY(60px) scale(.8)', filter:'blur(6px)'}, {opacity:.92, transform:'translateY(0) scale(1)', filter:'blur(0)', offset:.25}, {opacity:.92, transform:'translateY(-4px) scale(1.02)', offset:.78}, {opacity:0, transform:'translateY(-20px) scale(1.06)', filter:'blur(4px)'}], {duration:T(3400), easing:'ease-out', fill:'forwards'});
  const eyes = ct.querySelector('.aco-eyes'); eyes.style.transformOrigin = '150px 88px'; eyes.style.transformBox = 'view-box';
  eyes.animate([{transform:'scaleY(0)'}, {transform:'scaleY(0)', offset:.22}, {transform:'scaleY(1.15)', offset:.3}, {transform:'scaleY(1)', offset:.34}, {transform:'scaleY(1)', offset:.6}, {transform:'scaleY(.1)', offset:.63}, {transform:'scaleY(1)', offset:.67}, {transform:'scaleY(1)'}], {duration:T(3400), fill:'forwards'});
  // Fäden wie bei einer Marionette, von Cthulhus Klauen zu Kopf, Händen und Füßen
  const ns = 'http://www.w3.org/2000/svg', S = document.createElementNS(ns, 'svg'); S.setAttribute('class', 'aco-str'); S.setAttribute('width', innerWidth); S.setAttribute('height', innerHeight); L.appendChild(S);
  const hy = cTop + Hh * .86, from = [[ccx - W * .14, hy - 8], [ccx - W * .05, hy + 4], [ccx + W * .05, hy + 4], [ccx + W * .14, hy - 8]];
  const to = [[r.left + r.width * .3, top + r.height * .55], [cx - 5, top + r.height * .14], [cx + 5, top + r.height * .14], [r.right - r.width * .3, top + r.height * .55]];
  from.forEach((f, i) => { f[0] = to[i][0] * .75 + f[0] * .25 + (i - 1.5) * 6; });
  from.forEach(([x1, y1], i) => { const [x2, y2] = to[i], p = document.createElementNS(ns, 'path'), mx = (x1 + x2) / 2 + (i < 2 ? -6 : 6);
    p.setAttribute('d', `M${x1} ${y1} Q${mx} ${(y1 + y2) / 2} ${x2} ${y2}`); S.appendChild(p); const len = p.getTotalLength(); p.style.strokeDasharray = len;
    p.animate([{strokeDashoffset:len, opacity:0}, {strokeDashoffset:len, opacity:0, offset:.26}, {strokeDashoffset:0, opacity:1, offset:.36}, {strokeDashoffset:0, opacity:1, offset:.74}, {strokeDashoffset:0, opacity:1, strokeWidth:4, offset:.76}, {strokeDashoffset:-len, opacity:0}], {duration:T(3400), fill:'forwards'});
    const k = document.createElement('i'); k.className = 'aco-knot'; k.style.left = x2 + 'px'; k.style.top = y2 + 'px'; L.appendChild(k);
    k.animate([{opacity:0, transform:'translate(-50%,-50%) scale(0)'}, {opacity:0, transform:'translate(-50%,-50%) scale(0)', offset:.34}, {opacity:1, transform:'translate(-50%,-50%) scale(1.6)', offset:.38}, {opacity:1, transform:'translate(-50%,-50%) scale(1)', offset:.42}, {opacity:1, offset:.74}, {opacity:0, transform:'translate(-50%,-50%) scale(2)', offset:.8}, {opacity:0}], {duration:T(3400), fill:'forwards'}); });
  // Marionetten-Zucken
  const fig = sp.querySelector(':scope > svg') || sp;
  fig.animate([{transform:'none', filter:'none'}, {transform:'none', offset:.34}, {transform:'translateY(-14px) rotate(-5deg)', filter:'hue-rotate(70deg) saturate(1.6) brightness(.8) drop-shadow(0 0 8px #3aff7a)', offset:.4},
    {transform:'translateY(-8px) rotate(6deg)', offset:.46}, {transform:'translateY(-16px) rotate(-3deg) scaleX(-1)', offset:.52}, {transform:'translateY(-10px) rotate(4deg) scaleX(-1)', offset:.58}, {transform:'translateY(-18px) rotate(-6deg)', offset:.64},
    {transform:'translateY(-12px) rotate(0deg)', filter:'hue-rotate(70deg) saturate(1.6) brightness(.8) drop-shadow(0 0 8px #3aff7a)', offset:.74}, {transform:'translateY(4px) rotate(8deg) scaleY(.94)', filter:'brightness(.7)', offset:.8}, {transform:'none', filter:'none'}], {duration:T(3400), easing:'ease-in-out'});
  // Schrift
  const tx = document.createElement('div'); tx.className = 'aco-txt'; tx.innerHTML = '<b>CTHULHU TAKES CONTROL</b><small>Corrupted Mind · turn lost</small>'; tx.style.top = Math.max(60, cTop + Hh * .6) + 'px'; L.appendChild(tx); { const tw = tx.offsetWidth; tx.style.left = Math.min(innerWidth - tw / 2 - 12, Math.max(tw / 2 + 12, cx)) + 'px'; }
  tx.animate([{opacity:0, transform:'translate(-50%,-50%) scale(1.6)', filter:'blur(8px)'}, {opacity:0, offset:.3}, {opacity:1, transform:'translate(-50%,-50%) scale(1)', filter:'blur(0)', offset:.38}, {transform:'translate(calc(-50% + 2px),-50%) skewX(-6deg)', offset:.42}, {transform:'translate(calc(-50% - 2px),-50%) skewX(5deg)', offset:.45}, {transform:'translate(-50%,-50%)', offset:.48}, {opacity:1, offset:.82}, {opacity:0, transform:'translate(-50%,-60%) scale(1.05)', filter:'blur(4px)'}], {duration:T(3400), fill:'forwards'});
  // grüne Funken / Wispern
  for(let i = 0; i < 18; i++) setTimeout(() => { const s = document.createElement('i'); s.className = 'aco-spark'; const x = cx + (Math.random() - .5) * r.width * 1.4, y = top + r.height * (.3 + Math.random() * .6); s.style.left = x + 'px'; s.style.top = y + 'px'; L.appendChild(s);
    s.animate([{opacity:0, transform:'translate(0,0) scale(.5)'}, {opacity:1, offset:.2}, {opacity:0, transform:`translate(${(Math.random() - .5) * 40}px,-${60 + Math.random() * 60}px) scale(1.2)`}], {duration:T(1100), easing:'ease-out', fill:'forwards'}); }, T(1100 + i * 70));
  document.body.animate([{transform:'none'}, {transform:'translate(2px,1px)', offset:.36}, {transform:'translate(-2px,-1px)', offset:.38}, {transform:'translate(1px,-1px)', offset:.4}, {transform:'none', offset:.42}, {transform:'none'}], {duration:T(3400)});
  setTimeout(() => L.remove(), T(3600));
}""")
R("""  const SFX_LEN = {amb:2.5,""", """  const SFX_LEN = {cthulhu:3.4, amb:2.5,""")
R("""    roar(c, g, t){                                        // Boss-Phasenwechsel: Brüllen""", """    cthulhu(c, g, t){                                     // Acolyte verliert die Kontrolle: tiefes Dröhnen, Flüstern, fallender Chor
      [41, 41.6, 61.5].forEach((f, i) => { const o = osc(c, 'sawtooth', f, t, t + 3.3), x = lp(c, 220, 1.4), og = gainEnv(c, t, 0.7, i === 2 ? 0.08 : 0.16, 1.6, 0.9); x.frequency.setValueAtTime(120, t); x.frequency.linearRampToValueAtTime(420, t + 1.2); x.frequency.exponentialRampToValueAtTime(140, t + 3.2); o.connect(x); x.connect(og); og.connect(g.sfx); og.connect(g.sfxRev); });
      for(let i = 0; i < 3; i++){ const s0 = t + 0.4 + i * 0.55, n = noiseSrc(c, s0, s0 + 0.9), x = bp(c, 1300 + i * 350, 6), e = gainEnv(c, s0, 0.25, 0.05, 0.3, 0.35); x.frequency.setValueAtTime(1100 + i * 300, s0); x.frequency.linearRampToValueAtTime(1700 + i * 200, s0 + 0.5); x.frequency.linearRampToValueAtTime(900, s0 + 0.9);
        const am = osc(c, 'sine', 7 + i * 2, s0, s0 + 0.9), ag = c.createGain(); ag.gain.value = 0.5; am.connect(ag); ag.connect(e.gain); n.connect(x); x.connect(e); e.connect(g.sfx); e.connect(g.sfxRev); }
      [[220, 233], [330, 349], [165, 175]].forEach(([a, b], i) => { const s0 = t + 1.1 + i * 0.12; [a, b].forEach(f => { const o = osc(c, 'sine', f, s0, s0 + 2), og = gainEnv(c, s0, 0.3, 0.022, 0.8, 0.9); o.frequency.exponentialRampToValueAtTime(f * 0.7, s0 + 2); o.connect(og); og.connect(g.sfxRev); og.connect(g.sfx); }); });
      [1.25, 1.55].forEach(d => { const s0 = t + d, b = osc(c, 'sine', 70, s0, s0 + 0.35), bg = decayEnv(c, s0, 0.004, 0.3, 0.25); b.frequency.exponentialRampToValueAtTime(36, s0 + 0.3); b.connect(bg); bg.connect(g.sfx); });
      const sn = noiseSrc(c, t + 2.5, t + 2.7), sx = hp(c, 2000), se = decayEnv(c, t + 2.5, 0.002, 0.12, 0.05); sn.connect(sx); sx.connect(se); se.connect(g.sfx);   // Fäden reißen
    },
    roar(c, g, t){                                        // Boss-Phasenwechsel: Brüllen""")
s = s.replace('</head>', """<style>
.aco-fx{position:fixed;inset:0;pointer-events:none;z-index:60}
.aco-vig{position:absolute;inset:0;background:radial-gradient(circle at var(--x) var(--y),transparent 0,transparent 120px,rgba(10,30,20,.55) 260px,rgba(4,8,6,.88) 75%);mix-blend-mode:normal}
.aco-ct{position:absolute;filter:drop-shadow(0 0 18px rgba(40,255,120,.25))}
.aco-str{position:absolute;left:0;top:0;overflow:visible}.aco-str path{fill:none;stroke:#b06aff;stroke-width:2;filter:drop-shadow(0 0 4px #8a3aff) drop-shadow(0 0 2px #fff);stroke-linecap:round}
.aco-knot{position:absolute;width:12px;height:12px;border-radius:50%;background:radial-gradient(#fff,#c08aff 40%,rgba(138,58,255,0) 70%)}
.aco-txt{position:absolute;text-align:center;white-space:nowrap;font-family:Cinzel,serif;color:#b8ff9a;text-shadow:0 0 12px #1aff6a,0 0 3px #000,2px 0 0 rgba(176,106,255,.8),-2px 0 0 rgba(26,255,106,.6)}
.aco-txt b{display:block;font-size:26px;letter-spacing:3px}.aco-txt small{display:block;font:700 12px Inter,sans-serif;letter-spacing:2px;color:#d8c8ff;text-transform:uppercase;margin-top:2px}
.aco-spark{position:absolute;width:6px;height:6px;border-radius:50%;background:radial-gradient(#eaffb0,#3aff7a 50%,rgba(26,255,106,0) 70%)}
</style></head>""", 1)
