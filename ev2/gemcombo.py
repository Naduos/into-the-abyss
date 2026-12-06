# Karten x Gem-Kombinationen (Bereich 9, 06.12.): mehrere Summoning-Steine, doppelte Schalter-Steine, Tether/Anchor (specgems.py),
# Thousand Cuts wiederholt Selbstschaden/Stufenstatus, Multiplikator-Texte in Prozent.
# --- 1. Summoning-Edelsteine: jeder Stein wirkt (Liste statt Ueberschreiben), teuerste Beschwoerung zuerst (deterministisch)
R("""    case 'summongem':  s.gemSummon = ['', '', 'spawn', 'guardian', 'leviathan', 'sleeper'][t]; s.gemSummonN = f; break;""",
  """    case 'summongem':  { const _sk = ['', '', 'spawn', 'guardian', 'leviathan', 'sleeper'][t]; s.gemSummons = s.gemSummons || [];
      const _se = s.gemSummons.find(x => x.k === _sk); if(_se) _se.n += f; else s.gemSummons.push({k:_sk, n:f});
      s.gemSummons.sort((a, b) => SERVANTS[b.k].depth - SERVANTS[a.k].depth);
      const _sc = s.gemSummons[s.gemSummons.length - 1]; s.gemSummon = _sc.k; s.gemSummonN = _sc.n; break; }   // gemSummon = billigste (Max-Servants-Abfrage)""")
R("""  if(s.gemSummon) L.push(cnd(cndOn('depth', SERVANTS[s.gemSummon].depth), `If you have <b>${SERVANTS[s.gemSummon].depth}</b> Depth: spend it and <b class="crit">summon</b> ${SERVANTS[s.gemSummon].name}${s.gemSummonN > 1 ? ` (up to ${s.gemSummonN}×)` : ''}.`));""",
  """  for(const _ge of (s.gemSummons || (s.gemSummon ? [{k:s.gemSummon, n:s.gemSummonN}] : []))) L.push(cnd(cndOn('depth', SERVANTS[_ge.k].depth), `If you have <b>${SERVANTS[_ge.k].depth}</b> Depth: spend it and <b class="crit">summon</b> ${SERVANTS[_ge.k].name}${_ge.n > 1 ? ` (up to ${_ge.n}×)` : ''}.`));""")
R("""  for(let k = 0; k < (s.gemSummonN || 0); k++){                      // Summoning-Edelstein: kostet Depth
    const cost = SERVANTS[s.gemSummon].depth;
    if((h.status.depth || 0) < cost && !(k === 0 && _gsD0 >= cost)){ floatText(h, 'Not enough Depth', 'status-f'); break; }
    h.status.depth = Math.max(0, (h.status.depth || 0) - cost); summonServant(h, s.gemSummon);
  }""", """  let _gsAny = false;
  for(const _ge of (s.gemSummons || (s.gemSummon ? [{k:s.gemSummon, n:s.gemSummonN}] : []))) for(let k = 0; k < (_ge.n || 0); k++){   // Summoning-Edelsteine: jeder kostet Depth
    const cost = SERVANTS[_ge.k].depth;
    if((h.status.depth || 0) < cost && !(!_gsAny && _gsD0 >= cost)){ floatText(h, 'Not enough Depth', 'status-f'); break; }
    _gsAny = true; h.status.depth = Math.max(0, (h.status.depth || 0) - cost); summonServant(h, _ge.k);
  }""")
# --- 6. Thousand Cuts / Echo / Surge: Selbstschaden und Stufenstatus wiederholen sich mit
R("""  if(s.selfDmg){ loseHP(h, s.selfDmg, 'dmg'); await sleep(250); checkHeroDeaths(); }""",
  """  if(s.selfDmg){ for(let _sr = 0, _sn = Math.max(1, s.repeats || 1); _sr < _sn && !h.dead; _sr++){ loseHP(h, s.selfDmg, 'dmg'); await sleep(250); checkHeroDeaths(); } }   // Twice: Selbstschaden je Wiederholung""")
R("""  if(x.neuroP && tgt){ applyStatus(tgt, 'poison', x.neuroP); if((tgt.status.poison || 0) >= 10) m2Paralyze(tgt); }""",
  """  if(x.neuroP && tgt){ for(let _nr = 0, _nn = Math.max(1, s.repeats || 1); _nr < _nn; _nr++) applyStatus(tgt, 'poison', x.neuroP); if((tgt.status.poison || 0) >= 10) m2Paralyze(tgt); }""")
R("""  if(x.veil){ recipient.status.veil = Math.max(recipient.status.veil || 0, x.veil); floatText(recipient, `−${x.veil}% damage`, 'blk'); updateUnit(recipient); }""",
  """  if(x.veil){ const _vv = x.veil * Math.max(1, s.repeats || 1); recipient.status.veil = Math.max(recipient.status.veil || 0, Math.min(75, _vv)); floatText(recipient, `−${Math.min(75, _vv)}% damage`, 'blk'); updateUnit(recipient); }   // Twice: Stufe je Wiederholung (Deckel 75 % in m2DrPct)""")
R("""  if(x.window) h.status.window = x.window;""", """  if(x.window) h.status.window = x.window * Math.max(1, s.repeats || 1);   // Twice: Stufe je Wiederholung""")
# --- 7. Radius auf Karten ohne Schaden verteilt nur, was Nachbarn nicht schon bekommen haben (Glacier = ALL Ice: sonst 5/10/5)
R("""const radE = !s.dmg && s.extra > 0 && enemyTarget ? {u:enemyTarget, st:{...enemyTarget.status}} : null;""", """const radE = !s.dmg && s.extra > 0 && enemyTarget ? {u:enemyTarget, st:{...enemyTarget.status}, all:new Map(S.enemies.map(e => [e, {...e.status}]))} : null;""")
R("""    else applyStatus(e, k, n); }
  S.actor = pa;
}
async function radiusSpread(h, s, snap){""", """    else { const _got = snap.all ? Math.max(0, (e.status[k] || 0) - ((snap.all.get(e) || {})[k] || 0)) : 0; if(n - _got > 0) applyStatus(e, k, n - _got); } }
  S.actor = pa;
}
async function radiusSpread(h, s, snap){""")
# --- 8. Multiplikatoren in Prozent statt 2.5x
R("""Multiply the target's Poison by <b class="up">${s.ax.pmult}</b>, then""", """Multiply the target's Poison by <b class="up">${Math.round(s.ax.pmult * 100)}%</b>, then""")
R("""Fling it (${n(s.fling, d.fling)}× its attack).""", """Fling it (${n(Math.round(s.fling * 100), Math.round(d.fling * 100))}% of its attack).""")
R("""Fling them at the target (${n(s.massFling, d.massFling)}× their attack).""", """Fling them at the target (${n(Math.round(s.massFling * 100), Math.round(d.massFling * 100))}% of their attack).""")
R("""upText:'×2.5 instead'""", """upText:'250% instead of 200%'""")
R("""up:{fling:0.5}, upText:'2.5× instead of 2×'""", """up:{fling:0.5}, upText:'250% instead of 200%'""")
R("""up:{massFling:0.5}, upText:'2.5× instead of 2×'""", """up:{massFling:0.5}, upText:'250% instead of 200%'""")
# --- JS-Modul (Sockelsperre fuer doppelte Steine ohne Wirkung)
import re as _re2
_scr2 = max(_re2.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr2.end(1)] + '\n/* === gemcombo (06.12.) === */\n' + open('/home/claude/ev2/c30/gemcombo.js').read() + '\n' + s[_scr2.end(1):]
