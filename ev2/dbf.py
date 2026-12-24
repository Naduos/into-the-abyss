# 29.11.: Debuff-Animationen (Karten ohne eigenen Kartenangriff, die Gegnern einen Debuff geben) und
# DoT-Tick-Animation (Gift / Feuer verletzt eine Figur). Hier stehen nur Ablauf und Farben.
# Regel für künftige Karten/Debuffs: jeder Debuff braucht einen Eintrag in DFX.FX (ev2/c30/dbffx.js, dbffx2.js), eine Farbe in DBF_COL
# und einen Klang HRS.S.dfx_<key>; ohne Eintrag pulsiert nur die Kachel in der Statusleiste.

rep("function applyStatus(u, key, n){\n  if(u.dead || !n) return;",
    """function applyStatus(u, key, n){
  if(u.dead || !n) return;
  if(n > 0 && !u.hero && !S.dotTick && S.actor && S.actor.hero && S.actor._gxCard && !S.actor._gxCard.dmg && S.actor._gxCard.type !== 'attack' && (DEBUFF_SET.has(key) || DBF_FX[key])) gxDebuff(u, key);""")
rep("    e.status.ice -= th; e.frozen = true;", "    e.status.ice -= th; e.frozen = true; gxDebuffFx(e, 'frozen', 60);")
rep("e.mindStun = true; floatText(e, 'Paralyzed!', 'poison-f');", "e.mindStun = true; floatText(e, 'Paralyzed!', 'poison-f'); gxDebuffFx(e, 'paralyze', 60);")
rep("function loseHP(t, amount, cls){", "function loseHP(t, amount, cls){\n  if((cls === 'poison-f' || cls === 'burn-f') && amount > 0) gxDotFx(t, cls === 'burn-f' ? 'burn' : 'poison');")

rep("/* ---------- Kampf-Effekte (29.11.) ---------- */", r"""/* ---------- Debuff-Animationen ---------- */
const DBF_COL = {poison:'#7cd42a', burn:'#ff7a1a', weak:'#a08ac8', vulnerable:'#ff7a3a', ice:'#8fe8ff', frozen:'#8fe8ff', mark:'#ff4a4a', dream:'#b89aff', owed:'#ff3ad8',
  brittle:'#e8dcc8', drained:'#6a8aff', hunted:'#ff3a3a', sentence:'#d01a2a', binding:'#9a6ad8', scorch:'#ff5a1a', radiance:'#ffd76a', paralyze:'#9aff5a'};
const DBF_FX = {};                                                    // gefüllt von dbffx2.js (dazu Frozen: frostice.js, Dream: nightmarefx.js)
const dbfQ = new Map();
function gxDebuff(u, key){                                             // sammelt alles, was eine Karte im selben Moment auf ein Ziel legt
  if(gxOff() || !u.el) return;
  let q = dbfQ.get(u); if(!q){ q = []; dbfQ.set(u, q); requestAnimationFrame(() => { dbfQ.delete(u); q.forEach((k, i) => gxDebuffFx(u, k, i * 150)); }); }
  if(!q.includes(key)) q.push(key);
}
function gxDebuffFx(u, key, delay = 0){
  if(gxOff() || !u.el || !u.el.isConnected) return;
  const c = DBF_COL[key] || '#d0507a';
  setTimeout(() => { try { AUDIO.sfx('dbf', {k:key}); } catch(e){} }, delay);
  try { (DBF_FX[key] || (() => {}))(u, c, delay); } catch(e){ console.warn('dbf', e); }
}
/* Platz links neben dem Kopf: hoechstens halber Abstand zum linken Nachbarn, nie ueber einem Gesicht, nie aus dem Bild */
AX.side = u => { const b = AX.box(u), k = AX.sc(u) || 1, r = AX.sp(u).getBoundingClientRect(), x = r.left + r.width / 2; let d = b.w / 2 + 12; [...heroList(), ...S.enemies].forEach(o => { if(o === u || o.dead || !o.el || !o.el.isConnected) return; const q = AX.sp(o).getBoundingClientRect(), y = q.left + q.width / 2; if(q.width && y < x - 8) d = Math.min(d, (x - y) / k / 2); }); return Math.max(30, Math.min(d, (x - 24) / k)); };
function gxDebuffHit(u, key){ try { DFX.hit(u, key); } catch(e){ console.warn('dbf', e); } }   // aus Angriffen und auf Helden
function gxDotFx(u, kind){                                             // Gift-/Feuer-Tick: kleine Fassung des jeweiligen Debuffs
  if(gxOff() || !u.el) return;
  try { AUDIO.sfx('dottick', {k:kind}); } catch(e){}
  try { DFX.tick(u, kind); } catch(e){ console.warn('dbf', e); }
}
/* ---------- Kampf-Effekte (29.11.) ---------- */""")

rep("    rumble(c, g, t){", r"""    dbf(c, g, t, o = {}){                                  // Debuff aufgelegt: kurzer, passender Klang
      const W = (t0, f0, f1, d, a, q = 1.2) => { const n = noiseSrc(c, t0, t0 + d + 0.05), x = bp(c, f0, q), e = decayEnv(c, t0, d * 0.35, a, d * 0.65); x.frequency.setValueAtTime(f0, t0); x.frequency.exponentialRampToValueAtTime(f1, t0 + d); n.connect(x); x.connect(e); e.connect(g.sfx); };
      const TO = (t0, f0, f1, d, a, type = 'sine', rev) => { const o1 = osc(c, type, f0, t0, t0 + d + 0.05), e = decayEnv(c, t0, 0.004, a, d); o1.frequency.exponentialRampToValueAtTime(f1, t0 + d * 0.8); if(type === 'sine' || type === 'triangle') o1.connect(e); else { const l = lp(c, 1800); o1.connect(l); l.connect(e); } e.connect(g.sfx); if(rev) e.connect(g.sfxRev); };
      const K = {
        frozen:    () => { W(t, 1000, 300, 0.4, 0.13, 0.9); [784, 1047, 1319, 1568].forEach((f, i) => TO(t + 0.1 + i * 0.045, f, f, 0.45, 0.037, 'triangle', true)); },
      };
      (K[o.k] || (() => { TO(t, 500, 300, 0.25, 0.06, 'triangle', true); }))();
    },
    dottick(c, g, t, o = {}){                              // Gift blubbert / Feuer zischt beim Schaden über Zeit
      if(o.k === 'burn'){ const n = noiseSrc(c, t, t + 0.4), x = bp(c, 1200, 0.7), e = decayEnv(c, t, 0.02, 0.1, 0.32); x.frequency.exponentialRampToValueAtTime(2600, t + 0.3); n.connect(x); x.connect(e); e.connect(g.sfx);
        for(let i = 0; i < 4; i++){ const n2 = noiseSrc(c, t + i * 0.06, t + i * 0.06 + 0.03), x2 = bp(c, 3000 + rnd(0, 1500), 4), e2 = decayEnv(c, t + i * 0.06, 0.001, 0.06, 0.02); n2.connect(x2); x2.connect(e2); e2.connect(g.sfx); } }
      else for(let i = 0; i < 3; i++){ const f = 280 + rnd(0, 200), s = t + i * 0.07, o1 = osc(c, 'sine', f, s, s + 0.09), e = decayEnv(c, s, 0.004, 0.06, 0.07); o1.frequency.exponentialRampToValueAtTime(f * 2.2, s + 0.07); o1.connect(e); e.connect(g.sfx); }
    },
    rumble(c, g, t){""")

# Verschiedene Status-Texte gleichzeitig am selben Ziel (z. B. „Poison“ + „Burn“) stapeln sich übereinander statt sich zu überdecken
rep("  u.el.appendChild(f); setTimeout(() => f.remove(), 1000);",
    """  if(!/^[-+]?\\d/.test(text)){ const now = performance.now(); u._txtF = (u._txtF || []).filter(x => x.el.isConnected && now - x.t < 650);
    if(u._txtF.length) f.style.marginTop = (-22 * u._txtF.length) + 'px'; u._txtF.push({el:f, t:now}); }
  u.el.appendChild(f); setTimeout(() => f.remove(), 1000);""")
