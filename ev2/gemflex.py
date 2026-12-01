# Edelsteine flexibler (29.11. spät): Damage/Poison/Burn/Ice/Protection wirken auch auf Karten ohne Angriff –
# sie erhöhen dann jede passende Zahl auf der Karte (z. B. Spirit Wolf 7 → 8, „nächster Angriff +1“ → +2).
R("      case 'damage':     s.dmg += t*f;", "      case 'damage':     if(!s.dmg && !d.dmg && !d.dmgMin && !s.dmgMax && !d.blockStrike && !(d.ax && (d.ax.cata || d.ax.efuse))){ gemFlexAdd(s, 'dmg', t*f); break; } s.dmg += t*f;")
R("      case 'poison':     s.poison += t*f; break;", "      case 'poison':     if(!d.dmg && !d.dmgMin && !s.poison && !(d.ax && d.ax.needT) && gemFlexHas(s, 'pois')){ gemFlexAdd(s, 'pois', t*f); break; } s.poison += t*f; break;")
R("      case 'burn':       s.burn += t*f; break;", "      case 'burn':       if(!d.dmg && !d.dmgMin && !s.burn && gemFlexHas(s, 'burn')){ gemFlexAdd(s, 'burn', t*f); break; } s.burn += t*f; break;")
R("      case 'ice':        s.ice += (t-1)*f; break;", "      case 'ice':        if(!d.dmg && !d.dmgMin && !s.ice && gemFlexHas(s, 'ice')){ gemFlexAdd(s, 'ice', (t-1)*f); break; } s.ice += (t-1)*f; break;")
R("      case 'protection': s.block += t*f; break;", "      case 'protection': if(!s.block && !s.blockAll && gemFlexHas(s, 'blk')){ gemFlexAdd(s, 'blk', t*f); break; } if(!s.block && s.blockAll) s.blockAll += t*f; else s.block += t*f; break;")
R("  // ---- Soulbinder: Netzwerk-/Imprint-Boni", "  if(s._flex){ gemFlexApply(s); delete s._flex; }\n  // ---- Soulbinder: Netzwerk-/Imprint-Boni")
R("function stats(c){", """/* Flexible Edelsteine: welche Zahlen einer Karte gelten als Schaden / Block / Gift / Burn / Ice */
const GEM_FLEX = {
  dmg:{top:[], fields:['alphaDmg','dmDelayDmg','g150Dmg','g50Dmg','investDmg','invisDmg','lo50Dmg','nextDmg','pDmg','sentDmg','shiftDmg','spDmg','turnDmg','weakDmg','wrathDmg','burnBonus','hasBlockAdd'], buffs:['might','spWolf','hourAwake','bloodrage']},
  blk:{top:['blockAll'], fields:['bearBlk','bearBlk2','bhBlk','blk5Bonus','blk8Block','blk8Bonus','blockBonus','dbBlock','frozenBlk','g150Block','g50Block','healBlk','lo50Block','selfBlk','selfBlock'], buffs:['fortify']},
  pois:{top:['poisonAll'], fields:['pPoison','spRandP','neuroP'], buffs:['venomEdge','plagueGarden','plagueEng']},
  burn:{top:['burnAll'], fields:['armBurn'], buffs:[]},
  ice:{top:['iceAll'], fields:['armIce','icNext','resI'], buffs:[]},
};
function gemFlexHas(s, k){ const F = GEM_FLEX[k]; return F.top.some(f => s[f] > 0) || [s.ax, s.kx].some(o => o && F.fields.some(f => typeof o[f] === 'number' && o[f] > 0)) || !!(s.buff && F.buffs.includes(s.buff.key)); }
function gemFlexAdd(s, k, n){ (s._flex = s._flex || {})[k] = (s._flex[k] || 0) + n; }
function gemFlexApply(s){
  for(const k in s._flex){ const F = GEM_FLEX[k], n = s._flex[k]; if(!n) continue;
    F.top.forEach(f => { if(s[f] > 0) s[f] += n; });
    ['ax', 'kx'].forEach(o => { if(!s[o]) return; const c = {...s[o]}; let hit = false; F.fields.forEach(f => { if(typeof c[f] === 'number' && c[f] > 0){ c[f] += n; hit = true; } }); if(hit) s[o] = c; });
    if(s.buff && F.buffs.includes(s.buff.key)) s.buff = {...s.buff, n:s.buff.n + n};
  }
}
function stats(c){""")
# Einsetzen: Damage/Poison/Burn/Ice nicht mehr nur auf Angriffe
R("  if(t.attackOnly && !d.dmg && !d.blockStrike) return g.type === 'radius' ? 'Attacks, heals, Block or buffs only' : 'Attacks only';",
  """  if(['damage', 'poison', 'burn', 'ice'].includes(g.type) && !d.dmg && !d.dmgMin && !d.blockStrike && !(CARDS[c.key].ax && (CARDS[c.key].ax.cata || CARDS[c.key].ax.efuse))){
    const st = stats({...c, gems:[]}), k = {damage:'dmg', poison:'pois', burn:'burn', ice:'ice'}[g.type];
    if(gemFlexHas(st, k) || (g.type === 'damage' && (st.dmg || st.dmgMax))) return '';
    if(g.type !== 'damage' && (needsTarget(st) || st[g.type === 'poison' ? 'poison' : g.type])) return '';
    return g.type === 'damage' ? 'No damage on this card' : `No ${t.name} or enemy target on this card`; }
  if(t.attackOnly && !d.dmg && !d.blockStrike) return g.type === 'radius' ? 'Attacks, heals, Block or buffs only' : 'Attacks only';""")
R("  damage:     {name:'Damage',        minTier:1, attackOnly:true, color:'#e0443a', adj:'Sharp',    fx:t=>`+${t} Damage per hit`},",
  "  damage:     {name:'Damage',        minTier:1, color:'#e0443a', adj:'Sharp',    fx:t=>`+${t} Damage per hit (other cards: +${t} on every damage value)`},")
