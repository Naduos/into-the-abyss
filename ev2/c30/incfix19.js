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
