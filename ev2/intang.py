# Intangible-Gegner halbtransparent (außer eingegraben: Wurm/Burrower ist ohnehin weg)
R("  try { syncFrozen(u); } catch(e){}\n", "  try { syncFrozen(u); } catch(e){}\n  try { if(!u.hero) el.classList.toggle('intang', !!(u.status && u.status.intangible) && !u.burrowed && !u.burrowHole && !u.dead); } catch(e){}\n", 1)
R("</head>", "<style>#enemySide .unit.enemy .sprite{transition:opacity .45s}#enemySide .unit.enemy.intang .sprite{opacity:.42}</style></head>")
