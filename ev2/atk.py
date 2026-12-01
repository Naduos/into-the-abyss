# 29.11.: Angriffs-Animationen pro Subklasse (Start: Night Fighter). Einzelhit / Multihit / Area werden automatisch erkannt.
rep("  retrigger(t.el, 'hit'); slashFx(t); AUDIO.sfx('hit', {hero: !!t.hero, blocked: dmg <= 0});",
    "  if(S.actor && S.actor.hero && !t.hero && !S.dotTick && ATK_FX[S.actor.spec] && gxAtk(S.actor, t)){} else { retrigger(t.el, 'hit'); slashFx(t); AUDIO.sfx('hit', {hero: !!t.hero, blocked: dmg <= 0}); }   // Klassen-Animation bringt eigenen Treffer + Sound mit – kein zweiter Aufprall")
rep("/* ---------- Kampf-Effekte (29.11.) ---------- */", r"""/* ---------- Angriffs-Animationen pro Subklasse ---------- */
// Treffer im selben Moment auf mehrere Gegner = Area (ein gemeinsamer Effekt über die Gegnerseite);
// mehrere Treffer kurz hintereinander = Multihit (wechselnde Richtung, letzter Treffer größer)
let gxAtkQ = null;
function gxAtk(h, t){
  if(gxOff() || !t.el) return false;
  const now = performance.now();
  if(!gxAtkQ){ gxAtkQ = {h, ts:[], t0:now}; requestAnimationFrame(() => requestAnimationFrame(() => { const q = gxAtkQ; gxAtkQ = null; gxAtkFlush(q); })); }
  if(!gxAtkQ.ts.includes(t)) gxAtkQ.ts.push(t);
  return true;
}
function gxAtkFlush(q){
  const h = q.h, now = performance.now();
  if(!h._atkLast || now - h._atkLast > 650) h._atkN = 0;
  h._atkN = (h._atkN || 0) + 1; h._atkLast = now;
  const fx = ATK_FX[h.spec]; if(!fx) return;
  const live = q.ts.filter(t => t.el && t.el.isConnected);
  if(!live.length) return;
  if(live.length > 1) fx.area(h, live, h._atkN); else fx.hit(h, live[0], h._atkN);
}
function gxAt(el, cls, html){ const d = document.createElement('i'); d.className = cls; if(html) d.innerHTML = html; el.appendChild(d); return d; }
const NF_COL = ['#ff3ad8', '#3ae8ff'];                                  // Neon: Magenta / Cyan
const NF_KNUCKLE = c => `<svg viewBox="0 0 60 34" width="60" height="34"><path d="M6 10 Q6 4 12 4 H50 Q56 4 56 10 V20 Q56 30 46 30 H14 Q6 30 6 22Z" fill="#d8b04a" stroke="#3a2406" stroke-width="2.5"/>
  ${[0, 1, 2, 3].map(i => `<circle cx="${15 + i * 11}" cy="12" r="5" fill="#1a1020" stroke="#3a2406" stroke-width="2"/>`).join('')}<path d="M12 7 H48" stroke="#fff6c0" stroke-width="2" opacity=".8" stroke-linecap="round"/>
  <path d="M8 24 H54" stroke="${c}" stroke-width="2" opacity=".8"/></svg>`;
const ATK_FX = {
  nightfighter:{
    hit(h, t, n, last, quiet){                                              // Schlagring mit Neon-Streifen; Multihit wechselt Seite/Farbe, ab dem 3. Treffer „Combo“-Ring
      const el = t.el, c = NF_COL[(n + 1) % 2], ang = n % 2 ? -14 : 12, big = !!last;
      if(!quiet) try { AUDIO.sfx('nfpunch', {n, big}); } catch(e){}
      const st = gxAt(el, 'nf-streak'); st.style.setProperty('--c', c); st.style.setProperty('--a', ang + 'deg'); st.style.top = (44 + (n % 3) * 6 - 6) + '%';
      st.animate([{transform:`translate(-120%,-50%) rotate(${ang}deg) scaleX(.4)`, opacity:0}, {transform:`translate(-60%,-50%) rotate(${ang}deg) scaleX(1)`, opacity:1, offset:.45}, {transform:`translate(-35%,-50%) rotate(${ang}deg) scaleX(.6)`, opacity:0}], {duration:240, easing:'cubic-bezier(.2,.8,.4,1)', fill:'forwards'});
      const kn = gxAt(el, 'nf-knuckle', NF_KNUCKLE(c)); kn.style.top = st.style.top;
      kn.animate([{transform:`translate(-170%,-50%) rotate(${ang}deg) scale(.7)`, opacity:0}, {transform:`translate(-62%,-50%) rotate(${ang}deg) scale(1)`, opacity:1, offset:.5}, {transform:`translate(-56%,-50%) rotate(${ang}deg) scale(1.05)`, opacity:1, offset:.7}, {transform:`translate(-80%,-50%) rotate(${ang}deg) scale(.9)`, opacity:0}], {duration:300, easing:'cubic-bezier(.3,0,.3,1)', fill:'forwards'});
      setTimeout(() => {
        const im = gxAt(el, 'nf-impact'); im.style.setProperty('--c', c); im.style.top = st.style.top;
        im.animate([{transform:'translate(-50%,-50%) scale(.3) rotate(0deg)', opacity:1}, {transform:`translate(-50%,-50%) scale(${big ? 1.5 : 1.1}) rotate(20deg)`, opacity:1, offset:.35}, {transform:`translate(-50%,-50%) scale(${big ? 1.9 : 1.3}) rotate(30deg)`, opacity:0}], {duration:big ? 380 : 280, easing:'ease-out', fill:'forwards'});
        if(big){ const rg = gxAt(el, 'nf-ring'); rg.style.setProperty('--c', c); rg.style.top = st.style.top; rg.animate([{transform:'translate(-50%,-50%) scale(.2)', opacity:1}, {transform:'translate(-50%,-50%) scale(1.8)', opacity:0}], {duration:380, easing:'ease-out', fill:'forwards'}); setTimeout(() => rg.remove(), 420); }
        const sp = gxSpriteBox(t); if(sp) sp.animate([{transform:'translateX(0)'}, {transform:`translateX(${big ? 10 : 6}px)`}, {transform:'translateX(0)'}], {duration:160});
        setTimeout(() => im.remove(), 420);
      }, 120);
      setTimeout(() => { st.remove(); kn.remove(); }, 340);
    },
    area(h, ts, n){                                                   // Area: ein Neon-Schwinger über die ganze Gegnerseite, dann Treffer an jedem Ziel
      const side = $('#enemySide'); if(!side) return;
      const rs = ts.map(t => t.el.getBoundingClientRect()), x0 = Math.min(...rs.map(r => r.left)) - 30, x1 = Math.max(...rs.map(r => r.right)) + 30, ym = rs.reduce((a, r) => a + r.top + r.height * .5, 0) / rs.length;
      const L = gxLayer('', 700), c1 = NF_COL[n % 2], c2 = NF_COL[(n + 1) % 2];
      try { AUDIO.sfx('nfsweep'); } catch(e){}
      const sw = document.createElement('i'); sw.className = 'nf-sweep'; sw.style.cssText = `left:${x0}px;top:${ym}px;width:${x1 - x0}px;--c1:${c1};--c2:${c2}`; L.appendChild(sw);
      sw.animate([{clipPath:'inset(0 100% 0 0)', opacity:1}, {clipPath:'inset(0 0 0 0)', opacity:1, offset:.55}, {clipPath:'inset(0 0 0 100%)', opacity:.2}], {duration:420, easing:'cubic-bezier(.3,0,.3,1)', fill:'forwards'});
      const fr = rs.map(r => (r.left + r.width / 2 - x0) / (x1 - x0));
      clearTimeout(h._nfFin);                                         // Serien-Ende: kommt kein weiterer Treffer, folgt ein großes Nachleuchten
      if(n >= 2) h._nfFin = setTimeout(() => {
        const live = ts.filter(t => t.el && t.el.isConnected); if(!live.length) return;
        try { AUDIO.sfx('nffinish'); } catch(e){}
        const L2 = gxLayer('', 900), sw2 = document.createElement('i'); sw2.className = 'nf-sweep fin'; sw2.style.cssText = `left:${x0 - 20}px;top:${ym}px;width:${x1 - x0 + 40}px;--c1:${c2};--c2:${c1}`; L2.appendChild(sw2);
        sw2.animate([{clipPath:'inset(0 100% 0 0)', opacity:1}, {clipPath:'inset(0 0 0 0)', opacity:1, offset:.4}, {clipPath:'inset(0 0 0 0)', opacity:0}], {duration:520, easing:'cubic-bezier(.3,0,.3,1)', fill:'forwards'});
        live.forEach((t, i) => setTimeout(() => {
          const rg = gxAt(t.el, 'nf-ring'); rg.style.setProperty('--c', i % 2 ? c1 : c2); rg.style.top = '46%';
          rg.animate([{transform:'translate(-50%,-50%) scale(.2)', opacity:1}, {transform:'translate(-50%,-50%) scale(2.2)', opacity:0}], {duration:460, easing:'ease-out', fill:'forwards'});
          const im = gxAt(t.el, 'nf-impact'); im.style.setProperty('--c', '#fff'); im.style.top = '46%';
          im.animate([{transform:'translate(-50%,-50%) scale(.4)', opacity:1}, {transform:'translate(-50%,-50%) scale(1.6) rotate(20deg)', opacity:1, offset:.3}, {transform:'translate(-50%,-50%) scale(2) rotate(30deg)', opacity:0}], {duration:420, fill:'forwards'});
          const sp = gxSpriteBox(t); if(sp) sp.animate([{filter:'none', transform:'translateX(0)'}, {filter:`brightness(1.6) drop-shadow(0 0 12px ${c1})`, transform:'translateX(10px)', offset:.3}, {filter:'none', transform:'translateX(0)'}], {duration:460});
          setTimeout(() => { rg.remove(); im.remove(); }, 500);
        }, 80 + i * 70));
      }, 420);
      ts.forEach((t, i) => setTimeout(() => {
        const im = gxAt(t.el, 'nf-impact'); im.style.setProperty('--c', i % 2 ? c2 : c1); im.style.top = '46%';
        im.animate([{transform:'translate(-50%,-50%) scale(.3)', opacity:1}, {transform:'translate(-50%,-50%) scale(1.1) rotate(15deg)', opacity:1, offset:.35}, {transform:'translate(-50%,-50%) scale(1.3) rotate(25deg)', opacity:0}], {duration:300, fill:'forwards'});
        const sp = gxSpriteBox(t); if(sp) sp.animate([{transform:'translateX(0)'}, {transform:'translateX(6px)'}, {transform:'translateX(0)'}], {duration:160});
        setTimeout(() => im.remove(), 330);
      }, 60 + 230 * Math.max(0, Math.min(1, fr[i]))));
    },
  },
};
/* ---------- Kampf-Effekte (29.11.) ---------- */""")
rep("    rumble(c, g, t){", r"""    nfpunch(c, g, t, o = {}){                             // Schlagring-Treffer mit Neon-Zischen
      const n = o.n || 1, big = !!o.big;
      const b = osc(c, 'sine', 160, t, t + 0.25), bg = decayEnv(c, t, 0.002, big ? 0.4 : 0.3, 0.1); b.frequency.exponentialRampToValueAtTime(55, t + 0.12); b.connect(bg); bg.connect(g.sfx);
      const nz = noiseSrc(c, t, t + 0.08), x = bp(c, 1800, 1.2), ng = decayEnv(c, t, 0.001, 0.15, 0.035); nz.connect(x); x.connect(ng); ng.connect(g.sfx);
      [[1200 + (n % 2) * 300, 0.022], [2500 + (n % 2) * 400, 0.01]].forEach(([f, a]) => { const og = decayEnv(c, t - 0.03, 0.002, a, 0.09); const s1 = osc(c, 'sawtooth', f * 0.6, t - 0.04, t + 0.12); s1.frequency.exponentialRampToValueAtTime(f, t); const lx = lp(c, 4000); s1.connect(lx); lx.connect(og); og.connect(g.sfx); });
      if(big){ const b2 = osc(c, 'sine', 95, t, t + 0.3), e2 = decayEnv(c, t, 0.002, 0.22, 0.2); b2.frequency.exponentialRampToValueAtTime(40, t + 0.2); b2.connect(e2); e2.connect(g.sfx); }   // ab dem 3. Treffer etwas wuchtiger (kein Klingeln)
    },
    nffinish(c, g, t){                                    // Serien-Ende: großer Neon-Schlag
      const b = osc(c, 'sine', 120, t, t + 0.5), bg = decayEnv(c, t, 0.002, 0.6, 0.22); b.frequency.exponentialRampToValueAtTime(38, t + 0.3); b.connect(bg); bg.connect(g.sfx);
      const nz = noiseSrc(c, t, t + 0.3), x = bp(c, 1500, 1), ng = decayEnv(c, t, 0.001, 0.35, 0.1); nz.connect(x); x.connect(ng); ng.connect(g.sfx); ng.connect(g.sfxRev);
      const n2 = noiseSrc(c, t, t + 0.45), x2 = lp(c, 700), e3 = decayEnv(c, t, 0.004, 0.3, 0.35); n2.connect(x2); x2.connect(e3); e3.connect(g.sfx); e3.connect(g.sfxRev);   // dumpfer Nachhall statt Glocke
    },
    nfsweep(c, g, t){                                     // Area: Neon-Schwinger
      const n = noiseSrc(c, t, t + 0.4), x = bp(c, 800, 1.5), ga = gainEnv(c, t, 0.12, 0.25, 0.05, 0.2); x.frequency.setValueAtTime(600, t); x.frequency.exponentialRampToValueAtTime(3200, t + 0.3); n.connect(x); x.connect(ga); ga.connect(g.sfx);
      const s1 = osc(c, 'sawtooth', 300, t, t + 0.4), lx = lp(c, 2500), sg = gainEnv(c, t, 0.15, 0.05, 0.05, 0.15); s1.frequency.exponentialRampToValueAtTime(1400, t + 0.3); s1.connect(lx); lx.connect(sg); sg.connect(g.sfx); sg.connect(g.sfxRev);
      SFX.nfpunch(c, g, t + 0.16, {n:1});   // ein Aufprall pro Treffer
    },
    rumble(c, g, t){""")
rep(".gxl.gxboss{z-index:9990}", """.gxl.gxboss{z-index:9990}
.nf-streak{position:absolute;left:50%;top:44%;width:150px;height:6px;border-radius:3px;pointer-events:none;z-index:24;transform-origin:100% 50%;background:linear-gradient(90deg,transparent,var(--c) 45%,#fff 92%,transparent);box-shadow:0 0 10px var(--c),0 0 20px var(--c)}
.nf-knuckle{position:absolute;left:50%;top:44%;pointer-events:none;z-index:25;filter:drop-shadow(0 0 6px rgba(255,220,120,.7)) drop-shadow(0 3px 3px rgba(0,0,0,.6))}
.nf-impact{position:absolute;left:46%;top:44%;width:70px;height:70px;pointer-events:none;z-index:26;background:var(--c);clip-path:polygon(50% 0,60% 35%,98% 22%,68% 50%,100% 78%,60% 66%,50% 100%,40% 66%,0 78%,32% 50%,2% 22%,40% 35%);filter:drop-shadow(0 0 10px var(--c)) brightness(1.4)}
.nf-impact::after{content:'';position:absolute;inset:30%;background:#fff;border-radius:50%;filter:blur(2px)}
.nf-ring{position:absolute;left:46%;top:44%;width:80px;height:80px;border-radius:50%;border:3px solid var(--c);box-shadow:0 0 14px var(--c),inset 0 0 10px var(--c);pointer-events:none;z-index:24}
.nf-sweep{position:absolute;height:44px;margin-top:-22px;pointer-events:none;border-radius:50%;background:linear-gradient(90deg,transparent,var(--c1) 20%,#fff 50%,var(--c2) 80%,transparent);-webkit-mask:radial-gradient(ellipse 50% 50% at 50% 50%,transparent 62%,#000 66%,#000 74%,transparent 78%);mask:radial-gradient(ellipse 50% 50% at 50% 50%,transparent 62%,#000 66%,#000 74%,transparent 78%);filter:drop-shadow(0 0 8px var(--c1)) drop-shadow(0 0 14px var(--c2))}
.nf-sweep.fin{height:70px;margin-top:-35px;filter:drop-shadow(0 0 12px var(--c1)) drop-shadow(0 0 24px var(--c2)) brightness(1.3)}""")
# Gleiche Status-Texte kurz hintereinander am selben Ziel zusammenfassen („… ×3“), statt sie übereinander zu stapeln
rep("  const f = document.createElement('div');\n  f.className = 'float ' + cls", "  if(!/^[-+]?\\d/.test(text)){ const lf = u._lastFloat; if(lf && lf.text === text && lf.el.isConnected && performance.now() - lf.t < 900){ lf.n++; lf.el.textContent = `${text} ×${lf.n}`; lf.t = performance.now(); return; } }\n  const f = document.createElement('div');\n  if(!/^[-+]?\\d/.test(text)) u._lastFloat = {text, el:f, n:1, t:performance.now()};\n  f.className = 'float ' + cls")
# Auswahl-Kacheln: einheitlich Bronze-Rahmen, beim Drübermausen Gold; ausgegraut überall gleich
rep(".gxl.gxboss{z-index:9990}", """.gxl.gxboss{z-index:9990}
.campopt,.op-btn,.buddyopt,.m2opt{background:linear-gradient(rgba(46,34,24,.96),rgba(22,15,10,.96))!important}
.campopt,.op-btn,.buddyopt,.m2opt,.ev2-obj:not(.digbtn),.evx-opt,.rp.buddyhero{border-color:#7a5a3a!important;transition:border-color .15s,box-shadow .15s,transform .15s}
.campopt:hover:not(:disabled):not(.off),.op-btn:hover:not(:disabled),.buddyopt:hover:not(:disabled),.m2opt:hover:not(:disabled):not(.cur),.ev2-obj:not(.digbtn):hover:not(:disabled):not(.off),.evx-opt:hover:not(:disabled),.rp.buddyhero:hover{border-color:#ffd35a!important;box-shadow:0 0 0 1px #ffd35a,0 0 18px rgba(255,207,74,.45),0 8px 18px rgba(0,0,0,.5)!important}
button:disabled:not(.gcoin),.campopt.off,.campopt:disabled,.ev2-obj.off,.m2opt.cur,.op-btn:disabled{opacity:.45!important;filter:grayscale(.85)!important;cursor:default!important;box-shadow:none!important;transform:none!important}""")
