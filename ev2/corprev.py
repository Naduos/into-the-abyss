# Acolyte: 100-Corruption-Vorschau nur, wenn sich wirklich etwas ändert; geheime Stufen mit Verwandlung zeigen trotzdem „becomes an Attack“
R('  return tiers.filter(x => x[2]).map(([lv, , t]) => `<span class="ctier${cor >= lv ? \' on\' : \'\'}">${lv}: ${t}</span>`).join(\' \');',
  '  return tiers.filter(x => x[2] || (x[1] && x[1].morph)).map(([lv, fx, t]) => `<span class="ctier${cor >= lv ? \' on\' : \'\'}">${lv}: ${t || (fx.morph ? \'becomes an Attack\' : \'\')}</span>`).join(\' \');')
R("  try { CORR_OVERRIDE = 100; el = makeCard(c); }                     // jede Acolyte-Karte zeigt ihre 100-Corruption-Version (Nutzerwunsch)\n  finally { CORR_OVERRIDE = null; }",
  """  const sig = () => { const s = stats(c); return [cardName(c), s.cost, String(cardDesc(c)).replace(/<span class="ctiers">[\\s\\S]*?<\\/span><\\/span>/g, '').replace(/<[^>]+>/g, '')].join('|'); };
  let same = false;
  try { const a = sig(); CORR_OVERRIDE = 100; same = a === sig(); } finally { CORR_OVERRIDE = null; }
  if(same) return null;                                               // ändert sich bei 100 nichts: keine Vorschau
  try { CORR_OVERRIDE = 100; el = makeCard(c); }                     // jede Acolyte-Karte zeigt ihre 100-Corruption-Version (Nutzerwunsch)
  finally { CORR_OVERRIDE = null; }""")
