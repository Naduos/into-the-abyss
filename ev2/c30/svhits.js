/* ===== Diener-Abzeichen: Trefferzahl pro Rundenende (13.12.) =====
   Nutzermeldung: The Sleeping One "hits twice", am Abzeichen stand nur die Atk-Zahl.
   Jetzt: kleines "x2" hinter der Atk-Zahl = echte Trefferzahl je Rundenende-Aktion, genau wie servantsActInner rechnet:
   Angriffe = (Abyssal Mutation und Atk >= 20 ? 2 : 1) + (Apex Predator und genau 1 Diener ? apexN : 0), Treffer je Angriff = SERVANTS[k].hits || 1.
   Diener ohne Angriff (Healer/Guardian) und Exploder (Countdown, trifft einmal) bleiben unveraendert. Reine Anzeige. */
function svAttacks(h, sv){
  const d = SERVANTS[sv.key]; if(!d || !sv.atk || d.heal || d.fuse || sv.blk) return 1;
  return (h.status.mutation && sv.atk >= 20 ? 2 : 1) + (h.status.c3apex && servantsOf(h).length === 1 ? apexN(h) : 0);
}
function svHitCount(h, sv){ const d = SERVANTS[sv.key]; return d && sv.atk && !d.heal && !d.fuse && !sv.blk ? svAttacks(h, sv) * (d.hits || 1) : 1; }
{ const _hud = servantHud; servantHud = function(u, el){
    const r = _hud.apply(this, arguments);
    try { if(!PREVIEW && u && u.hero && el && typeof inCombat === 'function' && inCombat()){
      const list = u.servants || [], cells = el.querySelectorAll('.servants .svcell .servant');
      list.forEach((sv, i) => { const c = cells[i], n = svHitCount(u, sv); if(!c || n < 2) return;
        const b = c.querySelector('b:not(.svblk):not(.svheal)'); if(!b) return;
        b.insertAdjacentHTML('beforeend', `<small class="svhits">×${n}</small>`);
        const a = svAttacks(u, sv);
        if(a > 1) c.dataset.tip = (c.dataset.tip || '') + ` Attacks ${a} times each turn, ${(SERVANTS[sv.key].hits || 1) > 1 ? 'hitting ' + n + ' times in total.' : 'so it hits ' + n + ' times.'}`;
        else c.dataset.tip = (c.dataset.tip || '') + ` Hits ${n} times each turn.`; });
    } } catch(e){ console.error(e); }
    return r; }; }
