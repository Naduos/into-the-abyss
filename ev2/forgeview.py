# Forge: öffnet der Entscheider „Swing the hammer“, sehen alle Spieler die Kartenauswahl (nur er kann klicken)
R("  if(a.op === 'enter' && ev.type === 'anomaly'){ ev.entered = true; return; }",
  "  if(a.op === 'forgeview' && ev.type === 'forge'){ ev.view = !!a.open; if(a.open) ev.viewN = (ev.viewN || 0) + 1; return; }\n  if(a.op === 'enter' && ev.type === 'anomaly'){ ev.entered = true; return; }")
R("    if(evUi.menu && dec) modal = `<div class=\"evm\"><div class=\"evm-head\"><div><div class=\"evx-kicker\">The Forge</div><h2>Choose a card to upgrade</h2></div>",
  "    if(ev.view && (dec || evUi.noView !== ev.viewN)) modal = `<div class=\"evm\"><div class=\"evm-head\"><div><div class=\"evx-kicker\">The Forge</div><h2>${dec ? 'Choose a card to upgrade' : 'The host chooses a card to upgrade'}</h2></div>")
R("  if(t === 'forge' && act) act.onclick = () => { if(dec){ evUi.menu = true; showEvent(); } };",
  "  if(t === 'forge' && act) act.onclick = () => { if(dec && !busy()) dispatch({t:'ev', op:'forgeview', open:true}); };")
R("  const cl = $('#evmClose'); if(cl) cl.onclick = () => { evUi.menu = false; showEvent(); };",
  "  const cl = $('#evmClose'); if(cl) cl.onclick = () => { if(t === 'forge'){ if(dec){ if(!busy()) dispatch({t:'ev', op:'forgeview', open:false}); } else { evUi.noView = ev.viewN; showEvent(); } return; } evUi.menu = false; showEvent(); };")
# DoT-Vorschau auf der HP-Leiste: Burn mit Infernal Mark (+%) wie der echte Tick
R("const burn = Math.min(hp, it1(st.burn || 0)),", "const burn = Math.min(hp, it1(!u.hero && st.burn && typeof m2BurnTick === 'function' ? m2BurnTick(u) : (st.burn || 0))),")
