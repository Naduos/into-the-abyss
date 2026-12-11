/* Counter Punch (Knockout Champion) und Edelsteine: Text, Einzeltreffer-Doppelwert, gesperrte Steine ohne Wirkung.
   Die Karte wird nie gespielt (liegt nur im Deck, der Schlag feuert bei 10 Fury) → Block/Draw/Energy/Initiate/Retain/Fury-Edelsteine hätten keine Wirkung. */
const PUNCH_DEAD_GEMS = {
  protection:'Never played: gives no Block', knowledge:'Never played: draws no cards', energy:'Never played: gives no Energy',
  haste:'Never in hand: Initiate does nothing', retaingem:'Never in hand: Retain does nothing', furygem:'Never played: gives no Fury'};
const C3_PUNCH_FX = [['poison', 'Poison'], ['burn', 'Burn'], ['ice', 'Ice'], ['weak', 'Weak'], ['vuln', 'Vulnerable']];
function c3PunchFxLines(s){ const f = s.punchFx || {}; return C3_PUNCH_FX.filter(([k]) => f[k] > 0).map(([k, nm]) => `Apply <b class="up">${f[k]}</b> ${nm} per hit.`); }
{ const _stG = stats; stats = function(c){ const s = _stG.apply(this, arguments);
    try { if(c && CARDS[c.key] && CARDS[c.key].punchCard){
      const D = s._gemD;                                                // Einzeltreffer-Regel (wie c3GemDouble): ein Treffer = doppelter Edelstein-Wert
      if(D && !s.punchGemX2 && (s.punchHits || 1) === 1){
        s.punchGemX2 = true; s.gemX2 = true; s.punchFx = {...(s.punchFx || {})};
        for(const p in D){ const v = D[p]; if(!(v > 0)) continue;
          if(p === 'dmg') s.punchDmg += v; else if(p === 'bonusRange') s.punchRange = (s.punchRange || 0) + v; else if(p === 'leech') s.punchLeech += v;
          else if(['poison', 'burn', 'ice', 'weak', 'vuln'].includes(p)) s.punchFx[p] = (s.punchFx[p] || 0) + v; } }
      s.block = 0; s.draw = 0; s.energy = 0; s.initiate = false; s.fury = 0; s.cost = 0; s.exhaust = false;   // wirkt beim Fury-Schlag nicht (Altstände mit solchen Steinen)
      if(s.ax && s.ax.retain){ s.ax = {...s.ax}; delete s.ax.retain; }
    } } catch(e){}
    return s; }; }
{ const _csP = canSocket; canSocket = function(c, g){ const r = _csP.apply(this, arguments); if(r) return r;
    try { if(c && CARDS[c.key] && CARDS[c.key].punchCard && g && PUNCH_DEAD_GEMS[g.type]) return PUNCH_DEAD_GEMS[g.type]; } catch(e){}
    return r; }; }
/* Edelsteine, die auf der Karte nichts bewirken, werden gesperrt (Regel 13: nie ein Edelstein ohne Wirkung) */
{ const _csN = canSocket; canSocket = function(c, g){ const r = _csN.apply(this, arguments); if(r || !c || !g || g.rune) return r;
    try { const others = (c.gems || []).filter(x => x !== g && x.id !== g.id), s0 = stats({...c, gems:others}), t = g.tier || 0;
      if(g.type === 'etchgem' && s0.imprint) return 'Already Imprints';
      if(g.type === 'permgem' && s0.imprintPerm) return 'Already permanent';
      if(g.type === 'encoregem'){ const cur = (s0.ax || {}).sgEncore, n = sgGemEnc(t); if(cur && cur <= n) return `Already Encore ${cur}`; }
      if(g.type === 'swiggem' && s0.hitsMax > 0) return 'Random number of hits'; } catch(e){}
    return r; }; }
/* Upgrade-Buffkarte + Edelstein: die Zahl im festen Upgrade-Text durch den echten Wert ersetzen */
function c3BuffUpText(c, s, d){
  const rep = n => `<b class="up">${n}</b>`, ex = t => t.replace('extra card at', s.buff.n > 1 ? 'extra cards at' : 'extra card at');
  try { if(!c.upgraded) return ex(buffNumRep(d.buffText, d.buff.n, rep(s.buff.n)));   // 11.12.: nicht upgradet = Basistext, nicht der Upgrade-Text
    if((c.gems || []).length){ const s0 = stats({...c, gems:[]});
      if(s0.buff && s0.buff.n !== s.buff.n) return ex(buffNumRep(d.buffTextUp, s0.buff.n, rep(s.buff.n))); } } catch(e){}
  return d.buffTextUp;
}
