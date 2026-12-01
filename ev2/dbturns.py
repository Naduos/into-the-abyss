# Debuffs mit Dauer (29.11. abends): große Zahl = verbleibende Züge, Stärke (%, Schaden) steht im Tooltip.
R("  if(x.scorch && tgt){ tgt.status.scorch = Math.max(tgt.status.scorch || 0, x.scorch); tgt.m2scT = Math.max(tgt.m2scT || 0, x.scorchT); floatText(tgt, 'Infernal Mark', 'burn-f'); updateUnit(tgt); }",
  "  if(x.scorch && tgt){ const had = !!tgt.status.scorch; tgt.status.scorch = Math.max(tgt.status.scorch || 0, x.scorch); tgt.m2scT = Math.max(tgt.m2scT || 0, x.scorchT);   // erneut: Dauer wird aufgefrischt\n"
  "    floatText(tgt, had ? `Infernal Mark refreshed – ${tgt.m2scT} turns` : 'Infernal Mark', 'burn-f'); if(!PREVIEW && typeof gxDebuff === 'function') gxDebuff(tgt, 'scorch'); updateUnit(tgt); }")
R("  scorch:    {icon:'scorchIcon',    tip:n => `Infernal Mark: takes ${n}% more Fire damage (also from Burn).`},",
  "  scorch:    {icon:'scorchIcon',    show:(n, u) => u.m2scT || n, tip:(n, u) => `Infernal Mark: takes ${n}% more Fire damage (also from Burn). ${u.m2scT || 1} turn${(u.m2scT || 1) > 1 ? 's' : ''} left. Applying it again refreshes the duration.`},")
R("  radiance:  {icon:'radianceIcon',  tip:(n, u) => `Radiant Burn: takes ${n} damage at the start of its turn (Wrath).${m2LeftTxt(u, 'm2dot', 'damage')}`, turns:u => m2LeftMax(u, 'm2dot')},",
  "  radiance:  {icon:'radianceIcon',  show:(n, u) => m2LeftMax(u, 'm2dot') || n, tip:(n, u) => `Radiant Burn: takes ${n} damage at the start of its turn (Wrath). ${m2LeftMax(u, 'm2dot')} turn${m2LeftMax(u, 'm2dot') > 1 ? 's' : ''} left.${(u.m2dot || []).length > 1 ? m2LeftTxt(u, 'm2dot', 'damage') : ''}`},")
R("  fear:       {icon:'fearIcon',      tip:n => `Fearful: deals ${n}% less damage this turn.`},",
  "  fear:       {icon:'fearIcon',      show:() => 1, tip:n => `Fearful: deals ${n}% less damage. 1 turn left (ends after this round).`},")
R("  hunted:    {icon:'huntedIcon',    tip:n => `Hunter's Mark: Back Attacks of the Executioner deal +${n} damage to it this turn.`},",
  "  hunted:    {icon:'huntedIcon',    show:() => 1, tip:n => `Hunter's Mark: Back Attacks of the Executioner deal +${n} damage to it. 1 turn left (ends after this turn).`},")
