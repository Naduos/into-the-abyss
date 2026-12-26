# Zugbeginn-Auslöser später und nacheinander (Afterparty Strike, Knockout-Fury-Schlag), Guard-Vorschau mit Guard-Lock
R("  for(const h of living()) if(h.spec === 'knockout') await checkPunch(h);",
  "  await dmPendingStrikes();\n  if(living().some(h => h.spec === 'knockout' && (h.status.fury || 0) - (h.koGuardF || 0) >= FURY_NEED)) await sleep(650);\n  for(const h of living()) if(h.spec === 'knockout' && (h.status.fury || 0) - (h.koGuardF || 0) >= FURY_NEED) await checkPunch(h);")
R("    if(g > 0 && v > 0){ v = Math.ceil(v * (1 - Math.min(GUARD_MAX, g * GUARD_PCT)) - 1e-9); g--; }",
  "    if(g > 0 && v > 0){ v = Math.ceil(v * (1 - Math.min(GUARD_MAX, g * GUARD_PCT)) - 1e-9); if(!h.guardLock) g--; }")
