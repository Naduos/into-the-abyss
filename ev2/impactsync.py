# 29.11.: Schadenszahl + HP-Leiste erscheinen genau im Moment des sichtbaren Einschlags der Klassen-Animation (nicht schon davor).
# dealDamage merkt sich die Anzeige als „ausstehend“ (t._dq); beim Abspielen der Animation wird der Einschlagzeitpunkt je Ziel
# aus dem ersten AX.flash-Aufruf auf dem Ziel abgelesen (alle Kerne leuchten beim Einschlag auf). Bis dahin zeigt die Leiste den alten Wert.

rep("""  if(S.actor && S.actor.hero && !t.hero && !S.dotTick && ATK_FX[S.actor.spec] && gxAtk(S.actor, t)){} else { retrigger(t.el, 'hit'); slashFx(t); AUDIO.sfx('hit', {hero: !!t.hero, blocked: dmg <= 0}); }""",
"""  let gxDef = false;
  if(S.actor && S.actor.hero && !t.hero && !S.dotTick && ATK_FX[S.actor.spec] && gxAtk(S.actor, t)){ gxDef = true; } else { retrigger(t.el, 'hit'); slashFx(t); AUDIO.sfx('hit', {hero: !!t.hero, blocked: dmg <= 0}); }""")
rep("""  floatText(t, dmg > 0 ? '-' + dmg : 'Blocked', dmg > 0 ? 'dmg' : 'blk');
  if(!t.hero && dmg > 0 && t.hp > 0 && t.passive && t.passive.rage)""",
"""  if(gxDef){ const ftx = dmg > 0 ? '-' + dmg : 'Blocked', fcl = dmg > 0 ? 'dmg' : 'blk'; (t._dq = t._dq || []).push({hp:gxHp0, blk:gxBl0, t0:performance.now(), fn:() => floatText(t, ftx, fcl)}); }
  else floatText(t, dmg > 0 ? '-' + dmg : 'Blocked', dmg > 0 ? 'dmg' : 'blk');
  if(!t.hero && dmg > 0 && t.hp > 0 && t.passive && t.passive.rage)""")
rep("  const dmg = amount - blocked;\n  if(blocked) bd.push(['Block', amount - blocked, amount]);",
    "  const dmg = amount - blocked, gxHp0 = t.hp, gxBl0 = t.block + blocked;\n  if(blocked) bd.push(['Block', amount - blocked, amount]);")

# Anzeige: solange ein Einschlag aussteht, den Wert vor diesem Treffer zeigen
rep("""  const pct = Math.max(0, u.hp/u.maxHp*100) + '%';
  el.querySelector('.hpfill').style.width = pct;
  el.querySelector('.hpghost').style.width = pct;
  dotPreview(u, el);
  el.querySelector('.hptext').textContent = `${u.hp}/${u.maxHp}`;
  el.querySelector('.blockb span').textContent = u.block;
  el.classList.toggle('blocked', u.block > 0);""",
"""  const gq = gxDqPending(u), dHp = gq ? gq.hp : u.hp, dBl = gq ? gq.blk : u.block;
  const pct = Math.max(0, dHp/u.maxHp*100) + '%';
  el.querySelector('.hpfill').style.width = pct;
  el.querySelector('.hpghost').style.width = pct;
  dotPreview(u, el);
  el.querySelector('.hptext').textContent = `${dHp}/${u.maxHp}`;
  el.querySelector('.blockb span').textContent = dBl;
  el.classList.toggle('blocked', dBl > 0);""")

# Flush: Einschlagzeit je Ziel messen und die ausstehenden Anzeigen dann auslösen
rep("""  try { pierce ? fx.pierce(h, live, n, last) : area ? fx.area(h, live, n, last) : fx.hit(h, live[0], n, last); } catch(e){ console.warn('atk fx', e); }
}""", """  const rec = new Map(), F0 = AX.flash, t1 = performance.now();
  AX.flash = function(t, c, o = {}){ const at = (o.delay || 0); if(!rec.has(t) || at < rec.get(t)) rec.set(t, at); return F0.apply(this, arguments); };
  try { pierce ? fx.pierce(h, live, n, last) : area ? fx.area(h, live, n, last) : fx.hit(h, live[0], n, last); } catch(e){ console.warn('atk fx', e); }
  finally { AX.flash = F0; }
  q.ts.forEach(t => gxDqFire(t, rec.has(t) ? rec.get(t) : 90));
}
function gxDqPending(u){                                              // erster noch nicht angezeigter Treffer (oder null)
  const L = u._dq; if(!L || !L.length) return null;
  const now = performance.now();
  for(const x of L) if(!x.done && !x.at && now - x.t0 > 600) gxDqRun(u, x);   // Sicherheitsnetz: Animation lief nie
  u._dq = L.filter(x => !x.done); return u._dq[0] || null;
}
function gxDqRun(u, x){ if(x.done) return; x.done = true; try { x.fn(); } catch(e){} }
function gxDqFire(t, ms){
  const L = (t._dq || []).filter(x => !x.done && !x.at); if(!L.length) return;
  const at = performance.now() + ms; L.forEach(x => x.at = at);
  setTimeout(() => { L.forEach(x => gxDqRun(t, x)); if(t.el && t.el.isConnected) updateUnit(t); }, ms);
}""")

# Tod erst nach dem letzten Einschlag
rep("    setTimeout(() => e.el.classList.add('dead'), 250);",
    "    { const pend = (e._dq || []).filter(x => !x.done), wait = pend.length ? Math.max(...pend.map(x => x.at ? x.at - performance.now() : 300)) + 120 : 0; setTimeout(() => e.el.classList.add('dead'), Math.max(250, wait)); }")
