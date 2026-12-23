# 29.11.: Angriffs-Animationen pro Subklasse (Rahmen). Einzelhit / Multihit / Area werden automatisch erkannt.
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
const ATK_FX = {};   // je Subklasse {hit, area, pierce}: atk2.py (alte) und c30/hero_atk/ (neue)
/* ---------- Kampf-Effekte (29.11.) ---------- */""")
rep("    rumble(c, g, t){", r"""    nfpunch(c, g, t, o = {}){                             // Schlagring-Treffer mit Neon-Zischen
      const n = o.n || 1, big = !!o.big;
      const b = osc(c, 'sine', 160, t, t + 0.25), bg = decayEnv(c, t, 0.002, big ? 0.4 : 0.3, 0.1); b.frequency.exponentialRampToValueAtTime(55, t + 0.12); b.connect(bg); bg.connect(g.sfx);
      const nz = noiseSrc(c, t, t + 0.08), x = bp(c, 1800, 1.2), ng = decayEnv(c, t, 0.001, 0.15, 0.035); nz.connect(x); x.connect(ng); ng.connect(g.sfx);
      [[1200 + (n % 2) * 300, 0.022], [2500 + (n % 2) * 400, 0.01]].forEach(([f, a]) => { const og = decayEnv(c, t - 0.03, 0.002, a, 0.09); const s1 = osc(c, 'sawtooth', f * 0.6, t - 0.04, t + 0.12); s1.frequency.exponentialRampToValueAtTime(f, t); const lx = lp(c, 4000); s1.connect(lx); lx.connect(og); og.connect(g.sfx); });
      if(big){ const b2 = osc(c, 'sine', 95, t, t + 0.3), e2 = decayEnv(c, t, 0.002, 0.22, 0.2); b2.frequency.exponentialRampToValueAtTime(40, t + 0.2); b2.connect(e2); e2.connect(g.sfx); }   // ab dem 3. Treffer etwas wuchtiger (kein Klingeln)
    },
    rumble(c, g, t){""")
# Gleiche Status-Texte kurz hintereinander am selben Ziel zusammenfassen („… ×3“), statt sie übereinander zu stapeln
rep("  const f = document.createElement('div');\n  f.className = 'float ' + cls", "  if(!/^[-+]?\\d/.test(text)){ const lf = u._lastFloat; if(lf && lf.text === text && lf.el.isConnected && performance.now() - lf.t < 900){ lf.n++; lf.el.textContent = `${text} ×${lf.n}`; lf.t = performance.now(); return; } }\n  const f = document.createElement('div');\n  if(!/^[-+]?\\d/.test(text)) u._lastFloat = {text, el:f, n:1, t:performance.now()};\n  f.className = 'float ' + cls")
# Auswahl-Kacheln: einheitlich Bronze-Rahmen, beim Drübermausen Gold; ausgegraut überall gleich
rep(".gxl.gxboss{z-index:9990}", """.gxl.gxboss{z-index:9990}
.campopt,.op-btn,.buddyopt,.m2opt{background:linear-gradient(rgba(46,34,24,.96),rgba(22,15,10,.96))!important}
.campopt,.op-btn,.buddyopt,.m2opt,.ev2-obj:not(.digbtn),.evx-opt,.rp.buddyhero{border-color:#7a5a3a!important;transition:border-color .15s,box-shadow .15s,transform .15s}
.campopt:hover:not(:disabled):not(.off),.op-btn:hover:not(:disabled),.buddyopt:hover:not(:disabled),.m2opt:hover:not(:disabled):not(.cur),.ev2-obj:not(.digbtn):hover:not(:disabled):not(.off),.evx-opt:hover:not(:disabled),.rp.buddyhero:hover{border-color:#ffd35a!important;box-shadow:0 0 0 1px #ffd35a,0 0 18px rgba(255,207,74,.45),0 8px 18px rgba(0,0,0,.5)!important}
button:disabled:not(.gcoin),.campopt.off,.campopt:disabled,.ev2-obj.off,.m2opt.cur,.op-btn:disabled{opacity:.45!important;filter:grayscale(.85)!important;cursor:default!important;box-shadow:none!important;transform:none!important}""")
