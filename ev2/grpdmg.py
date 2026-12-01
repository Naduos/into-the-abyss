# Gegnerschaden nach Gruppengröße (normale Kämpfe): 1–2 Gegner stärker, 4–5 schwächer → Gesamtschaden bei 3/4/5 ähnlich
R("""const attackValue = (e, base) => { let v = Math.max(0, base + (e.status.strength || 0) + (e.status.eclipse || 0) - (e.status.shaken || 0));""",
"""const GROUP_DMG = {1:1.3, 2:1.15, 3:1, 4:0.82, 5:0.7};
const attackValue = (e, base) => { let v = Math.max(0, base + (e.status.strength || 0) + (e.status.eclipse || 0) - (e.status.shaken || 0)); if(S.groupMult && S.groupMult !== 1 && v > 0) v = Math.max(1, Math.round(v * S.groupMult));""")
R("""  S.enemies = list; S.special = special;
  evFightStart(list);""", """  S.enemies = list; S.special = special;
  S.groupMult = !special && kind !== 'boss' && kind !== 'elite' ? GROUP_DMG[Math.max(1, Math.min(5, list.length))] : 1;   // nur normale Kämpfe, Anzahl beim Kampfstart
  evFightStart(list);""")
# Todesvorschau: Heilung pro Treffer (Avatar of the Guardian, Sacred Vow) einrechnen
R("""    if(g > 0 && v > 0){ v = Math.ceil(v * (1 - Math.min(GUARD_MAX, g * GUARD_PCT)) - 1e-9); if(!h.guardLock) g--; }
    total += v;
  }""", """    if(g > 0 && v > 0){ v = Math.ceil(v * (1 - Math.min(GUARD_MAX, g * GUARD_PCT)) - 1e-9); if(!h.guardLock) g--; }
    total += v; hitsOut.push(v);
  }
  h._incHits = hitsOut;""")
R("""  let total = 0, g = h.status.guard || 0, pct = m2DrPct(h), bear = m2BearLeft(h);""", """  let total = 0, g = h.status.guard || 0, pct = m2DrPct(h), bear = m2BearLeft(h); const hitsOut = [];""")
R("""    const kind = blk <= 0 ? 'hit' : through > 0 ? 'broken' : 'safe';""", """    const kind = blk <= 0 ? 'hit' : through > 0 ? 'broken' : 'safe';
    const lethal = incLethal(h, blk), hpr = incHealPerHit(h);""")
R("""<b>${through}</b>${through >= h.hp ? `<i class="dpk">""", """<b>${through}</b>${lethal ? `<i class="dpk">""")
R("""(kind === 'hit' && n >= h.hp ? `<i class="dpk">""", """(kind === 'hit' && lethal ? `<i class="dpk">""")
R("""    if(through >= h.hp) box.dataset.tip += ' This would kill the hero!';""", """    if(hpr && (h._incHits || []).length) box.dataset.tip += ` Heals ${hpr} HP per hit (${h.status.guardAvatar ? 'Avatar of the Guardian' : 'Sacred Vow'}).`;
    if(lethal) box.dataset.tip += ' This would kill the hero!';""")
R("""function incomingFor(h){""", """function incHealPerHit(h){ let v = 0; if(h.status.guardAvatar) v += (h.status.guardAvatar >= 2 ? 8 : 5) * bcp(h, 'guardAvatar'); if(h.status.taunt && h.status.vowHeal) v += h.status.vowHeal; return v; }
function incLethal(h, blk){                                                  // Treffer der Reihe nach: Gift zuerst, dann Block, HP, Heilung pro Treffer
  const hits = h._incHits || [], hpr = incHealPerHit(h), mx = h.maxHp || h.hp;
  let hp = h.hp - (h.status.intangible ? Math.min(1, h.status.poison || 0) : (h.status.poison || 0)), b = blk;
  if(hp <= 0) return true;
  for(const v of hits){ const a = Math.min(b, v); b -= a; hp -= v - a; if(hp <= 0) return true; if(hpr) hp = Math.min(mx, hp + hpr); }
  return false;
}
function incomingFor(h){""")
