/* ===== Status-Gems: Knockout-Karten (11.12.) =====
   ko_new.js setzt Might/Guard der Kampfstile aus einer Wertetabelle (KOV, Foil/Upgrade getrennt) und behaelt Edelsteine nur als Differenz zum Engine-Wert.
   Das Prozent der Status-Gems wuerde dort auf den Engine-Wert (nicht den Tabellenwert) gerechnet; Last Resort (Engine-Might 0) bekaeme gar nichts.
   Darum: fuer Karten mit KOV-Tabelle Might/Guard am Ende aus dem Tabellenwert OHNE Status-Gems neu rechnen. Laedt nach ko_new.js. */
{ const _st = stats; stats = function(c){ const s = _st.apply(this, arguments);
    try { if(c && s && !c.rune && c.gems && c.gems.length && typeof KOV !== 'undefined' && KOV[c.key] && c.gems.some(g => g && !g.rune && GM4_NAMES[g.type])){
      let pb = 0; for(const g of c.gems) if(g && !g.rune && GM4_NAMES[g.type] && g.type !== 'malicegem') pb += gm4Pc(g);
      if(pb){ const b = _st.call(this, {...c, gems:c.gems.filter(g => !(g && !g.rune && GM4_NAMES[g.type]))});
        for(const f of ['power', 'guard']) if(b[f] > 0) s[f] = gm4Up(b[f], pb);
      } } } catch(e){ console.error(e); }
    return s; }; }
