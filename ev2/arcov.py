# Arcane Overload (29.11.): Upgrade zieht 1 Karte statt +1 Energie; ausstehender Bonus steht in der Buffleiste (Status arcaneOv)
R("ax:{atkPct:50}, up:{energy:1, ax:{atkPct:25}}, upText:'4 Energy, +75%',", "ax:{atkPct:50}, up:{draw:1, ax:{atkPct:25}}, upText:'+75%, draw 1',")
R("  if(M.atkPct && s.dmg){ MX.atkPct = M.atkPct; M.atkPct = 0; }        // Arcane Overload",
  "  if(M.atkPct && s.dmg){ MX.atkPct = M.atkPct; M.atkPct = 0; if(h.status.arcaneOv){ delete h.status.arcaneOv; if(!PREVIEW) updateUnit(h); } }        // Arcane Overload")
R("  if(x.atkPct) M.atkPct = (M.atkPct || 0) + x.atkPct;", "  if(x.atkPct){ M.atkPct = (M.atkPct || 0) + x.atkPct; h.status.arcaneOv = M.atkPct; updateUnit(h); }")
R("function m2LeftMax(u, k){", """SVG.arcaneOvIcon = `<svg width="18" height="18" viewBox="0 0 54 54"><circle cx="27" cy="27" r="17" fill="#5a1a8a" stroke="#e08aff" stroke-width="3"/><path d="M30 10 L20 29 L28 29 L23 45 L36 23 L28 23Z" fill="#ffe14a" stroke="#7a4a00" stroke-width="1.5"/></svg>`;
STATUS.arcaneOv = {icon:'arcaneOvIcon', show:n => n + '%', tip:n => `Arcane Overload: your next Attack deals ${n}% more damage.`};
function m2LeftMax(u, k){""")
