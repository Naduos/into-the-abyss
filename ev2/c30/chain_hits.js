/* === Chainweaver (15.12.): Woven Retort, +1 Treffer fuer jede Resonating-Karte in den Teamhaenden ===
   Sitzt als ERSTER stats-Wrapper (innerste Schicht), damit Edelsteine (Einzeltreffer-Verdopplung, Radius ...) die echte Trefferzahl sehen.
   Zaehlt Resonating-Karten in den Haenden lebender Helden ohne die Karte selbst (sbResonanceRaw/sbOn kommen erst spaeter im Build, Zugriff erst zur Laufzeit). */
{ const _st = stats; stats = function(c){
    const s = _st.apply(this, arguments);
    try {
      if(c && c.key === 'cw_wovenretort' && s && typeof sbOn === 'function' && sbOn() && s.dmg > 0){
        let n = 0; for(const u of heroList()) if(!u.dead) for(const y of u.hand) if(y.id !== c.id && sbResonanceRaw(y.id) > 0) n++;
        if(n > 0){ s.hits = (s.hits || 1) + n; s.cwHitsX = n; }
      }
    } catch(e){}
    return s; }; }
