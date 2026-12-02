/* Thorns-/Block-Karten: Kartentext zeigt live (Karte auf der Hand, im Kampf) den Gesamtschaden inkl. aktueller Thorns.
   Die Gegner-Vorschau (simulatePlay) rechnet schon den echten Treffer; hier wird nur der Kartentext angeglichen.
   Nichts wird verbraucht: nur lesen (h.status.thorns, h.block). */
{ const _cd = cardDesc;
  cardDesc = function(c){
    const r = _cd.apply(this, arguments);
    try {
      const d = CARDS[c.key], hh = heroOfCard(c);
      if(!hh || PREVIEW || !inCombat() || !(hh.hand || []).some(y => y.id === c.id) || d.text || typeof r !== 'string') return r;
      const s = stats(c), x = s.kx || {}; if(!x.thornsDmgPct && !x.perFive && !x.thornAoe && !x.thorn10Pct) return r;
      const h = hh, th = h.status.thorns || 0, blk = h.block || 0, up = v => `<b class="up">${v}</b>`;
      if(x.thornAoe && !s.dmg){
        const v = Math.round(th * x.thornAoe / 100);
        return r.replace(/(of your (?:<[^>]+>)?Thorns(?:<\/[^>]+>)? to ALL enemies)\./, `$1 (${up(v)} now).`);
      }
      if(!s.dmg || s.dmgMax || s.backstab || s.blockStrike) return r;
      let a = s.dmg;
      if(x.thornsDmgPct && th) a += Math.round(th * x.thornsDmgPct / 100);
      if(x.perFive) a += x.perFive * Math.floor((th + blk) / 5);
      if(x.thorn10Pct && th >= 10) a = Math.round(a * (1 + x.thorn10Pct / 100));
      if(a === s.dmg) return r;
      let out = r.replace(/Deal <b(?: class="up")?>\d+<\/b> damage/, `Deal ${up(a)} damage`);
      out = out.replace(/(Plus <b[^>]*>\d+<\/b>% of your (?:<[^>]+>)?Thorns(?:<\/[^>]+>)? as damage(?: to each enemy)?)\./, '$1 (included).')
               .replace(/(\+<b[^>]*>\d+<\/b> damage for every 5 (?:<[^>]+>)?Thorns(?:<\/[^>]+>)? and (?:<[^>]+>)?Block(?:<\/[^>]+>)? you have)\./, '$1 (included).');
      return out;
    } catch(e){ return r; }
  };
}
