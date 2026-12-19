/* 19.12.: Schadensvorschau (Helden-Incoming): Bloodroot der Bloodbloom Queen wird VOR den Sprout-Angriffen auf den Helden mit den meisten HP gelegt;
   Sprouts, die nach ihr handeln, treffen dann diesen Helden (atkTargets). Vorschau rechnete mit dem alten Ziel. Nur Anzeige (Status wird nur waehrend der Berechnung gesetzt). */
{ const _inc = incomingFor;
  incomingFor = function(h){
    const E = (S.enemies || []).filter(e => !e.dead), hold = [];
    try {
      const q = E.find(e => e.elk === 'bloodbloom' && e.intent && e.intent.elx === 'root' && !e.intentDone && !e.frozen && !e.mindStun);
      if(q){ const qi = E.indexOf(q);
        if(E.some(o => o.minion && o.key === 'b_sprout' && o.summoner === q.id && E.indexOf(o) > qi)){
          const L = living().slice().sort((a, b) => b.hp - a.hp), t = L[0];
          if(t){ hold.push([t, 'bloodroot' in t.status, t.status.bloodroot]); t.status.bloodroot = 4; } } }
    } catch(x){}
    try { return _inc.apply(this, arguments); }
    finally { for(const [u, had, v] of hold){ if(had) u.status.bloodroot = v; else delete u.status.bloodroot; } } }; }

/* 19.12. (Audit 3b): Lightning Storm des Storm Rune-Shaman. Jeder Thorns-Rueckschlag zaehlt als Team-Treffer auf ihn (elites2 dealDamage-Huelle),
   alle 2 + 2 x Heldenzahl Treffer pro Runde wird eine Rune geerdet, und der Sync-Hook senkt die Blitzzahl des laufenden Sturms (it.hits = Runen + 1).
   Vorschau spielt diese Zaehlung nach (pro Schwung alle Ziele in Reihenfolge, Thorns nach jedem Treffer) und zaehlt nur die Schwuenge, die wirklich kommen. */
{ const _inc = incomingFor;
  const stormHits = e => { try {
      const it = e.intent; if(e.elk !== 'runeshaman' || !it || it.elx !== 'storm' || !it.dmg || e.intentDone || e.frozen || e.mindStun) return 0;
      const ev = e.elv || {}, Y = 2 + 2 * Math.max(1, (S.party || []).length);   /* EV/NH aus elites2.js sind hier nicht sichtbar */ let runes = ev.runes || 0, hits = runes + 1, c = ev.hr === S.round ? (ev.hits || 0) : 0;
      const T = atkTargets(e, it).map(x => x[0]).filter(u => u && !u.dead);
      const back = u => { let n = u.status.thorns ? 1 : 0; const ow = u.kxOath && S.heroes[u.kxOath]; if(ow && ow !== u && !ow.dead && ow.status.thorns) n++; if(u.status.staticArmor) n++; return n; };
      if(!T.some(u => back(u))) return 0;
      let k = 0;
      for(; k < hits && k < 20; k++) for(const u of T) for(let j = back(u); j > 0; j--){ c++; if(c % Y === 0 && runes > 0){ runes--; hits = runes + 1; } }
      return k < (it.hits || 1) ? Math.max(1, k) : 0; } catch(x){ return 0; } };
  incomingFor = function(h){
    const hold = [];
    try { for(const e of (S.enemies || [])){ if(e.dead) continue; const s = stormHits(e); if(s){ hold.push([e, e.intent]); e.intent = {...e.intent, hits:s}; } } } catch(x){}
    try { return _inc.apply(this, arguments); } finally { for(const [e, it] of hold) e.intent = it; } }; }
