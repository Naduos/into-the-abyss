/* ===== 20.12.: Value-Gem auf weiteren Karten mit eigenem Code (Nutzer: "ja sie sollen es annehmen") =====
   Vorbild: gem_vals.js (gmvValueFn). Dort laufen schon sgReqT, sgHBlockAll, sgMeet, planHeal, dsH, infuse; sie wurden nur im Sockel abgelehnt.
   Neu hier: Sacrifice-Block (Tribute of the Deep, Tidal Offering), Buff-Heilung (White Hart, Dreamcatcher), Sonata (+Wert auf jede der 3 Heilungen),
   Reverberation (Heilung in % max HP: +5 %-Punkte je Stufe, Regel "% bonus" des Value-Gems), Heart of the Network ("heals N more HP").
   Bewusst NICHT: Pro-Stapel-Werte (GMV_PER: Blazing Heart, Crowd Surf, Lucid Gift, Unspool) und Obergrenzen (Cover Up "max 4"), Lament (Token). */
/* Value bleibt gesperrt: Anzahl statt Wert (Aegis of the Seraph: Zahl verhinderter Debuffs) und Pro-Stapel-Heilung (Reclaim Blood, Atonement; wie GMV_PER) */
const VC_NO = new Set(['aegisseraph', 'reclaimblood', 'atonement']), VC_CAP = new Set(['dmx_liver', 'sw_staticward', 'cw_soulretribution']), VC_NOPROT = new Set(['cw_guardiannetwork', 'cw_livingweave']);   // Protection aendert dort den Text nicht (Audit 21.12.)
const VC_SACRIFICE = new Set(['deeptribute', 'tidaloffering']), VC_BUFFN = new Set(['c3_whitehart', 'c3_dreamcatcher']);
try { if(!GMV_VAL_PCT.includes('sgReverb')) GMV_VAL_PCT.push('sgReverb'); } catch(e){}
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try {
      if(!c || !s || c.rune || !c.gems || !c.gems.length) return s;
      const v = c3ValGemV(c); if(!v) return s;
      if(VC_SACRIFICE.has(c.key) && s.sacrifice && s.sacrifice.blockAll > 0 && !s._vcSac){ s.sacrifice = {...s.sacrifice, blockAll:s.sacrifice.blockAll + v}; s._vcSac = 1; }
      else if(VC_BUFFN.has(c.key) && s.buff && s.buff.n > 0 && !s._vcBuf){ s.buff = {...s.buff, n:s.buff.n + v}; s._vcBuf = 1; }
      else if(c.key === 'sgsonata' && s.ax && s.ax.sgSonata && !s.ax.sgSonVal) s.ax = {...s.ax, sgSonVal:v};
    } catch(e){}
    return s; }; }
/* Sonata: Text mit dem Wert (grün); Wirkung in ev2/singer/mech.js (x.sgSonVal) */
{ const d = CARDS.sgsonata; if(d){ const _t = d.txt; d.txt = function(s, x, b){ const o = _t.apply(this, arguments), n = x && x.sgSonVal | 0;
    if(!n || !o || !o[0]) return o;
    return [o[0].replace(/heal 30, the next hero in line 20, the next 10/, `heal ${m2v(30 + n, 30)}, the next hero in line ${m2v(20 + n, 20)}, the next ${m2v(10 + n, 10)}`).replace(/<b class="up">the last 10<\/b>/, `<b class="up">the last ${10 + n}</b>`), ...o.slice(1)]; }; } }
/* Heart of the Network: "Soul Mend heals {0} more HP" – Value erhoeht den Bonus (wie Astral Infusion "heals N more") */
{ const _a = c3ValSlotAdd; c3ValSlotAdd = function(r, c, vi, skip){
    const a = _a.apply(this, arguments);
    try { const v = c3ValGemV(c); if(v && r && r.lines) for(const l of r.lines){ const t = Array.isArray(l) ? l[vi | 0] : l; const m = t && /heals \{(\d+)\} more HP/.exec(t); if(m && !(skip && skip[+m[1]] != null)) a[+m[1]] = v; } } catch(e){}
    return a; }; }
/* Sockel: Value ist erlaubt, sobald es irgendeinen Kartenwert wirklich aendert (statt der alten Pauschal-Ablehnung) */
{ const _cs = canSocket; canSocket = function(c, g){
    const r = _cs.apply(this, arguments);
    try { if(r && /^No Damage, Block or Heal/.test(r) && g && g.type === 'damage' && !g.rune && c && c.key){
      const d = CARDS[c.key]; if(d && !d.curse && !C3_ATKGEM_NONE.has(c.key) && !VC_NO.has(c.key)){
        const strip = s => JSON.stringify(s, (k, v) => k === '_flex' ? undefined : v);
        const dt = x => cardDesc(x).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');   // sichtbarer Text muss sich aendern (Regel 13: nie ein Gem ohne Wirkung)
        if(strip(stats({...c, gems:[{type:'damage', tier:1, id:-1}]})) !== strip(stats({...c, gems:[]})) && dt({...c, gems:[{type:'damage', tier:1, id:-1}]}) !== dt({...c, gems:[]}) ){ (window.VC_OPENED = window.VC_OPENED || {})[c.key] = 'stats'; return ''; } } } } catch(e){}
    if(!r && g && g.type === 'damage' && !g.rune && c && VC_CAP.has(c.key)) return 'No Damage, Block or Heal on this card';   // Value hob dort nur eine Obergrenze (max 12) bzw. Untergrenze (at least 6) an: Schwelle, kein Wert (Audit 21.12.)
    if(!r && g && g.type === 'protection' && !g.rune && c && VC_NOPROT.has(c.key)) return 'No Block on this card';
    return r; }; }
/* Gesperrte Gems beim Laden/Resync zurueck in den Beutel (Nutzer 21.12.: ja): c3GemSweep (save.js) nach jedem Snapshot-Anwenden, auf beiden Seiten gleich */
{ const _a = c3SnapApply; c3SnapApply = function(){ const r = _a.apply(this, arguments); try { if(r !== false && !C3SV.ohneSweep) c3GemSweep(); } catch(e){} return r; }; }
