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

/* 20.12. (Audit 3c): Hex auf der Hand + Guard. Hex trifft am Zugende VOR dem Gegnerzug (finishHeroTurn -> dealDamage je Hex) und verbraucht dabei
   je Treffer 1 Guard-Stapel. Vorschau rechnete Hex ohne Guard und die Gegnertreffer mit vollem Guard (z. B. Guard 2 + 2 Hex: Vorschau 32, echt 38).
   incHexDmg jetzt in der Reihenfolge von dealDamage (Bulwark, Vulnerable, Intangible, Damage reduction/Stoneskin, Guard); incomingFor rechnet mit dem Guard,
   der nach den Hex-Treffern uebrig ist. Nur Anzeige: Guard wird nur waehrend der Berechnung gesenkt. */
{ const hexN = h => { try { return h && h.hero && !h.dead ? (h.hand || []).filter(c => c && c.key === 'hex').length : 0; } catch(x){ return 0; } };
  const _hx = incHexDmg;
  incHexDmg = function(h){
    try { const n = hexN(h); if(!n) return 0; const st = h.status || {}; let g = st.guard || 0, tot = 0;
      for(let k = 0; k < n; k++){ let v = 3;
        if(st.bulwark) v = Math.round(v * (1 - st.bulwark / 100));
        if(st.vulnerable) v = Math.round(v * VULN_MULT);
        if(st.intangible) v = Math.min(v, 1);
        if(v > 0){ const p = m2DrPct(h); if(p) v = Math.round(v * (1 - p / 100));
          const sk = typeof gmSkinPct === 'function' ? gmSkinPct(h) : 0; if(v > 0 && sk > 0) v = Math.round(v * (1 - sk / 100)); }
        if(g > 0){ v = Math.ceil(v * (1 - Math.min(GUARD_MAX, g * GUARD_PCT)) - 1e-9); if(!h.guardLock) g--; }
        tot += Math.max(0, v); }
      return tot; } catch(x){ return _hx.apply(this, arguments); } };
  const _inc = incomingFor;
  incomingFor = function(h){
    const n = hexN(h), g = h && h.status && h.status.guard || 0;
    if(!n || !g || h.guardLock || S.phase !== 'hero') return _inc.apply(this, arguments);
    const ng = g - n; if(ng > 0) h.status.guard = ng; else delete h.status.guard;
    try { return _inc.apply(this, arguments); } finally { h.status.guard = g; } }; }

/* 20.12. (Audit 3c, Event Sleepless Bell): Toll the Bell nimmt allen Helden zu Beginn des Gegnerzugs den Block, bevor etwas angreift (ev_0812 doToll).
   Vorschau rechnete mit dem Block (z. B. "Block 8 faengt ab, 19 auf HP", echt 27 auf HP). Jetzt: Anzeige rechnet ohne Block, Tooltip nennt den Verlust.
   Block wird nur waehrend der Anzeige-Berechnung auf 0 gesetzt (updateIncoming ruft kein updateUnit auf). */
{ const bellTolls = () => { try { return S.phase === 'hero' && (S.enemies || []).some(o => o.elk === 'thebell' && !o.dead && o.intent && o.intent.elx === 'toll' && !o.intentDone && !o.frozen && !o.mindStun); } catch(x){ return false; } };
  const _ui = updateIncoming;
  updateIncoming = function(){
    if(PREVIEW || !bellTolls()) return _ui.apply(this, arguments);
    const hold = heroList().filter(h => !h.dead && (h.block || 0) > 0).map(h => [h, h.block]);
    if(!hold.length) return _ui.apply(this, arguments);
    hold.forEach(([h]) => { h.block = 0; });
    try { return _ui.apply(this, arguments); }
    finally { hold.forEach(([h, b]) => { h.block = b;
      try { const box = h.el && h.el.querySelector('.hudstack > .incoming:not(.dmgprev)'); if(box && box.dataset.tip) box.dataset.tip += ` The Bell tolls first: you lose your ${b} Block.`; } catch(x){} }); } }; }

/* 20.12. (Audit 3c, Rest): Kartenvorschau auf Phasen-Bosse. Erreicht der Treffer die naechste Kette, loest der Boss danach seine Phase aus
   (checkBossPhase laeuft in der Vorschau nicht; z. B. Gearheart Phase 3 reisst den Repair Arm ab). Die Ketten-Vorschau nennt jetzt die Phase,
   statt deren Folgen still zu verschweigen. Nur Anzeige. */
{ const _dps = dmgPreviewStart;
  dmgPreviewStart = async function(){
    const r = await _dps.apply(this, arguments);
    try { if(PREVIEW) return r;
      for(const e of alive()){ if(!e.boss || !e.el) continue;
        const PH = BOSS_PHASES[e.key === 'b_khepri' ? 'khepri' : e.key], ph = PH && PH[(e.phase || 1) + 1]; if(!ph) continue;
        const el = e.el.querySelector('.dmgprev.chainprev'); if(!el || /Next phase/.test(el.dataset.tip || '')) continue;
        el.dataset.tip = (el.dataset.tip || '') + `. Next phase starts: ${ph.name}. ${ph.desc}`; } } catch(x){}
    return r; }; }
