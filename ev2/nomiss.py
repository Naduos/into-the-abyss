# Sandsturm: verfehlt der letzte Treffer ein Ziel, legt die Aktion danach keine Debuffs/On-Hit-Status auf dieses Ziel
R("  amount = affixDmg(t, amount); if(amount < 0){ bd.push(['Missed', 0, bdl]); return 0; }",
  "  amount = affixDmg(t, amount); if(amount < 0){ t._miss = 1; bd.push(['Missed', 0, bdl]); return 0; } t._miss = 0;")
R("function applyStatus(u, key, n){\n  if(u.dead || !n) return;",
  "function applyStatus(u, key, n){\n  if(u.dead || !n) return;\n  if(u._miss && n > 0 && !S.dotTick && S.actor && S.actor !== u && typeof DEBUFF_SET !== 'undefined' && DEBUFF_SET.has(key)) return;   // Treffer verfehlt (Sandsturm): kein Debuff")
R("function histBegin(actor, what, quiet){", "function histBegin(actor, what, quiet){\n  try { [...heroList(), ...(S.enemies || [])].forEach(u => { if(u) u._miss = 0; }); } catch(e){}")
