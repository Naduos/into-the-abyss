# 29.11.: Celestial Mage – zwei Mehrfach-Heilungen (Uncommon/Rare), Dawn-Edelstein (ab Rare, kleiner HoT),
# Dauer von Heal over Time / Radiant Burn am Status sichtbar.

# Karten
rep("""}, 'celestial');""", """  twinstars:   {name:'Twin Stars',      rarity:'uncommon', cost:1, type:'skill', heal:4, hits:2, allyTarget:true, cel:true, up:{heal:1}, upText:'Heal 5 twice'},
  litanylight: {name:'Litany of Light', rarity:'rare',     cost:2, type:'skill', heal:5, hits:4, allyTarget:true, cel:true, up:{heal:1}, upText:'Heal 6 four times'},
}, 'celestial');""")
rep("  greatermend: `${MA.bg(CCOL, .35)}", """  twinstars: `${MA.bg('#4a4a9a', .32)}${MA.rays('#fff3c0', 8, 16, 24)}${MA.star(19, 20, 8)}${MA.star(36, 33, 8)}<path d="M19 20 Q30 22 36 33" stroke="#ffe9a8" stroke-width="1.4" fill="none" stroke-dasharray="2 2"/>${MA.cross(27, 45, .45, '#fff6d8')}`,
  litanylight: `${MA.bg(CCOL, .3)}${MA.rays('#fff3c0', 12, 12, 24)}${[13, 21, 33, 41].map((x, i) => MA.star(x, i === 1 || i === 2 ? 11 : 17, 4)).join('')}${MA.cross(27, 33, 1, '#fff')}`,
  greatermend: `${MA.bg(CCOL, .35)}""")

# Mehrfach-Heilung: heilt wie ein Multihit mehrmals dieselbe Menge (im Wrath wird daraus über die Passive ein Multihit-Angriff)
rep("    if(s.heal){ m2Heal(h, recipient, s.heal);",
    "    if(s.heal){ const healN = !s.dmg && d.hits > 1 ? s.hits : 1; for(let r = 0; r < healN; r++){ if(r){ await sleep(280); if(recipient.dead) break; } m2Heal(h, recipient, r ? s.heal - (s.focusHeal || 0) : s.heal); }")
rep("  if(s.heal) L.push(`Heal ${n(s.heal, d.heal)} HP.`);",
    "  if(s.heal) L.push(`Heal ${n(s.heal, d.heal)} HP${!s.dmg && d.hits > 1 ? (s.hits === 2 ? ' twice' : ` ${s.hits} times`) : ''}.`);")

# Dawn-Edelstein
rep("    case 'halogem':", "    case 'dawngem':    s.ax = {...(s.ax || {}), gemHot:((s.ax || {}).gemHot || 0) + (t - 1) * f}; break;\n    case 'halogem':")
rep("  wrathgem:  {name:'Wrath',   spec:'celestial',",
    "  dawngem:   {name:'Dawn',    spec:'celestial', minTier:3, color:'#ffcf8a', adj:'Dawnlit', fx:t => `Heal over Time: ${t - 1} HP at the start of the next 2 turns – in Wrath: Radiant Burn instead`},\n  wrathgem:  {name:'Wrath',   spec:'celestial',")
rep("  if(h.spec === 'celestial' && !s.wrathConv && (d.heal || d.healAll || x.hot || x.hotPct || x.giftHalo || (x.gemHalo && !m2Wrath(h)))) m2HealCount(h, x.giftHalo ? 2 : 1);",
    """  if(x.gemHot){                                                         // Dawn-Edelstein: kleiner HoT – im Wrath Radiant Burn
      if(m2Wrath(h)){ const e = tgt && !tgt.hero && !tgt.dead ? tgt : (alive().length ? pick(alive()) : null); if(e){ (e.m2dot = e.m2dot || []).push({n:x.gemHot, left:2, by:h.id}); m2DotStatus(e); floatText(e, 'Radiant Burn', 'crit-f'); } }
      else { const r = recipient && recipient.hero && !recipient.dead ? recipient : h; (r.m2hot = r.m2hot || []).push({n:x.gemHot, pct:0, pow:0, left:2, by:h.id}); m2HotStatus(r); floatText(r, 'Dawn', 'heal-f'); }
    }
    if(h.spec === 'celestial' && !s.wrathConv && (d.heal || d.healAll || x.hot || x.hotPct || x.giftHalo || (x.gemHalo && !m2Wrath(h)) || (x.gemHot && !m2Wrath(h)))) m2HealCount(h, x.giftHalo ? 2 : 1);""")

# Status: Stärke UND Dauer sichtbar (Zahl oben links = verbleibende Runden, Tooltip listet jede Ladung)
rep("  hot:       {icon:'hotIcon',       tip:n => `Heal over Time: heals about ${n} HP at the start of each turn.`},",
    "  hot:       {icon:'hotIcon',       tip:(n, u) => `Heal over Time: heals about ${n} HP at the start of each turn.${m2LeftTxt(u, 'm2hot', 'HP')}`, turns:u => m2LeftMax(u, 'm2hot')},")
rep("  radiance:  {icon:'radianceIcon',  tip:n => `Radiant Burn: takes ${n} damage at the start of its turn (Wrath).`},",
    "  radiance:  {icon:'radianceIcon',  tip:(n, u) => `Radiant Burn: takes ${n} damage at the start of its turn (Wrath).${m2LeftTxt(u, 'm2dot', 'damage')}`, turns:u => m2LeftMax(u, 'm2dot')},")
rep("function m2HotStatus(t){", """function m2LeftMax(u, k){ const L = (u && u[k]) || []; return L.length ? Math.max(...L.map(q => q.left || 0)) : 0; }
function m2LeftTxt(u, k, unit){ const L = (u && u[k]) || []; if(!L.length) return '';
  return ' ' + L.map(q => `${q.n || Math.round(u.maxHp * (q.pct || 0) / 100)} ${unit} for ${q.left} more turn${q.left === 1 ? '' : 's'}`).join(', ') + '.'; }
function m2HotStatus(t){""")
rep("""    return `<div class="status s-${k}" data-tip="${d.tip(n, u)}">${SVG[d.icon]}${d.flag ? '' : `<span>${d.show ? d.show(n, u) : n}</span>`}</div>`; };""",
    """    const tl = d.turns ? d.turns(u) : 0;
    return `<div class="status s-${k}" data-tip="${d.tip(n, u)}">${SVG[d.icon]}${d.flag ? '' : `<span>${d.show ? d.show(n, u) : n}</span>`}${tl ? `<i class="st-t">${tl}</i>` : ''}</div>`; };""")
rep(".gxl.gxboss{z-index:9990}", """.gxl.gxboss{z-index:9990}
.status .st-t{position:absolute;left:-5px;top:-6px;min-width:12px;height:12px;padding:0 2px;border-radius:6px;background:#1a1222;border:1px solid #c8a030;color:#fff3c0;font:800 9px/11px sans-serif;font-style:normal;text-align:center;box-sizing:border-box}""")

# Fehlerbehebung: Spec-Edelsteine der Magier-Neuauflage (Elemental, Druid, Celestial) standen nie in SPEC_GEMS,
# weil die Liste vorher gebaut wurde – sie droppten deshalb nie als Spec-Edelstein. Liste danach neu aufbauen.
rep("""Enter Wrath'},
});
/* ---------- CSS ---------- */""", """Enter Wrath'},
});
for(const k in SPEC_GEMS) delete SPEC_GEMS[k];
for(const k of Object.keys(GEM_TYPES)) if(GEM_TYPES[k].spec) (SPEC_GEMS[GEM_TYPES[k].spec] = SPEC_GEMS[GEM_TYPES[k].spec] || []).push(k);
for(const sp in SPEC_GEMS) SPEC_GEMS[sp].sort((a, b) => GEM_TYPES[a].minTier - GEM_TYPES[b].minTier);
for(const k in SPEC_GEM) delete SPEC_GEM[k]; Object.assign(SPEC_GEM, Object.fromEntries(Object.entries(SPEC_GEMS).map(([sp, ks]) => [sp, ks[0]])));
/* ---------- CSS ---------- */""")
