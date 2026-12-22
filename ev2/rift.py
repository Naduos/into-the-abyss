# Rift Architect Runen 2.0 + Portale (Phase 2b, 03.12.): laeuft nach archer.py (siehe post29.py). Entwurf: tools/rift_rework.md
import re as _re
def DEL(pat, n=1, flags=_re.S):
    global s; s, k = _re.subn(pat, '', s, flags=flags); assert k == n, (pat[:60], k)
_RD = '/home/claude/ev2/c30/'
# ---- 1) alte Runen raus, neue Tabelle an derselben Stelle ----
_a = s.index('/* ---------- Runen ---------- */\nconst RUNE_TYPES = {'); _b = s.index('const heroOfCard = c =>')
s = s[:_a] + '/* ---------- Runen (Rift Architect, Runen 2.0) ---------- */\n' + open(_RD + 'runes_core.js').read() + '\n' + s[_b:]
R("const runesInDeck = h => h.deck.filter(c => c.rune).length;", "const runesInDeck = h => h.deck.filter(c => c.rune && !c.rune.temp).length;")
DEL(r"  if\(c\.rune\)\{ +// Rift Architect: Rune im Runen-Slot.*?    s\.runeFx = t;\n  \}\n")
DEL(r"  if\(s\.riftFinish\)\{ s\.riftKey = [^\n]*\n", flags=0)
s = s.replace(" riftFinish:!!d.riftFinish,", "")
R("""Gain <b>${s.momentum}</b> Momentum${s.makeRune ? ' and a random Rune' : ''}.""", """Gain <b>${s.momentum}</b> Momentum.""")
DEL(r"  if\(s\.riftFinish\) L\.push\([^\n]*\n", flags=0)
R("  else if(s.spendMomentum) L.push(", "  if(s.spendMomentum) L.push(")
for _l in ["  if(s.makeRune && !s.momentum) L.push('Gain a random Rune.');\n",
           "  if(s.runeFx === 'siphon') L.push(cnd(cndOn('tMarked'), 'If the target is Marked: gain 2 Energy.'));\n",
           "  if(s.runeFx === 'echo') L.push('Adds a free copy to your hand.');\n",
           "  if(s.runeFx === 'growth' && s.dmg) L.push('+2 damage permanently each play.');\n",
           "    if(s.makeRune){ const rn = rollRune(); h.gems.push(rn); rwShowGem(h, rn); updateCounters(); }\n",
           "    if(s.runeFx === 'siphon' && markedBefore){ h.energy = Math.min(MAX_SAVED_ENERGY, h.energy + 2); updateUnit(h); floatText(h, '+2 Energy', 'blk'); }\n",
           "  if(s.runeFx === 'echo' && !c.tmp && !h.dead) addTempCard(h, c.key, 1);                  // Rune of Echo\n",
           "  if(s.runeFx === 'growth' && d.dmg && !c.tmp) c.bonusDmg = (c.bonusDmg || 0) + 2;          // Rune of Growth\n"]:
    R(_l, '')
s = s.replace(" || s.runeFx === 'siphon'", "", 1) if "s.runeFx === 'siphon'" in s.split('const needsTarget')[1][:900] else s
R("if(x.gemRune && c && c.runeGemFight !== S.fight){ c.runeGemFight = S.fight; const rn = rollRune(); h.gems.push(rn); rwShowGem(h, rn); updateCounters(); }",
  "if(x.gemRune && c && c.runeGemFight !== S.fight && !(typeof rfMakesBase === 'function' && rfMakesBase(c))){ c.runeGemFight = S.fight; rfRuneGem(h, c); }")
# Momentum: Riftfinish raus, Rift-Regel einhaengen
R("const momSpent = (s.spendMomentum || s.spendCrit || s.momentumSparks || s.riftFinish) ? (h.status.momentum || 0) : 0;", "const momSpent = (s.spendMomentum || s.spendCrit || s.momentumSparks) ? (h.status.momentum || 0) : 0;")
R("  if(momSpent){ h.status.momentum = 0; updateUnit(h); floatText(h, `Momentum ×${momSpent}!`, 'crit-f'); }\n", "  if(momSpent){ h.status.momentum = 0; updateUnit(h); floatText(h, `Momentum ×${momSpent}!`, 'crit-f'); }\n  try { rfMomApply(h, KX, momAtStart); } catch(e){ console.error(e); }\n")
DEL(r"    if\(momSpent && s\.riftFinish\)\{ +// Rift Release.*?\n    \}\n")
s = s.replace(" || s.momentumSparks || s.riftFinish ||", " || s.momentumSparks ||")
R("  if(c.rune || s.runeScale || s.makeRune) add('Runes (Rift Architect)');", "  if(c.rune || s.runeScale) add('Runes (Rift Architect)');")
R("    if(gx.gemRune) L.push('Create a random <b class=\"up\">Rune</b> (first time this card is played each fight).');", "    if(gx.gemRune) L.push('Forge a random <b class=\"up\">Rune</b> (first time this card is played each fight).');")
# Ziel-Override durch Runen
# Gegnerziel (ax.needT) bei Block/Heilkarten (On the House, Venom Carapace): nie Heldenziel - im Grundtext, damit kein spaeterer Wrapper es verliert (Test tests/needt_tgt_t.py)
R("const heroTargetable = d =>", "let heroTargetable = (d, c) => !(d.ax && d.ax.needT && !d.allyTarget && !d.choose && !d.dmg) &&")
s = s.replace("heroTargetable(d)", "heroTargetable(d, c)")
# 16.12.: Zielfuss "Single enemy" fuer Nicht-Attacks (Block/Skill/Power) mit Einzelziel-Gegner (On the House, Venom Carapace, ...). Angriffe und AoE/Random bleiben ohne Fuss.
R("""heroTargetable(d, c) ? '<span class="tgt">Any hero</span>' : '';""", """heroTargetable(d, c) ? '<span class="tgt">Any hero</span>' : (d.type !== 'attack' && !s.aoe && !s.random && needsTarget(s)) ? '<span class="tgt">Single enemy</span>' : '';""")
s = s.replace("heroTargetable(CARDS[x.c.key])", "heroTargetable(CARDS[x.c.key], x.c)")
R("""const tag = s.morphed ? '' : (d.selfOnly || selfish) ?""", """const tag = s.morphed ? '' : (((d.selfOnly && !needsTarget(s)) || selfish) && !s.rfTgt) ?""")
R("const rOwner = !d.unplayable && (c.rune || (heroOfCard(c) || {}).spec === 'rift');", "const rOwner = rfSlotShown(c, d);")
R("Runes cannot be taken out again.", "Runes can only be taken out at a Campfire.")
R("${RUNE_TYPES[g.type].name}: ${RUNE_TYPES[g.type].fx}. Runes can only", "${RUNE_TYPES[g.type].name} (${RARITY[runeRarOf(g)].name}): ${runeFxOf(g).replace(/\\.$/, '')}. Runes can only")
R('title="${RUNE_TYPES[c.rune.type].name}: ${RUNE_TYPES[c.rune.type].fx}">${runeSVG(c.rune, 13)}', 'title="${RUNE_TYPES[c.rune.type].name} (${RARITY[runeRarOf(c.rune)].name}): ${runeFxOf(c.rune)}">${runeSVG(c.rune, 13)}')
R("  if(g.rune) return RUNE_TYPES[g.type].fx;", "  if(g.rune) return runeFxOf(g);")
# Rune Forge nie entfernen
R("|| CARDS[c.key].punchCard || h.gold < removeCost(h)", "|| CARDS[c.key].punchCard || CARDS[c.key].noRemove || h.gold < removeCost(h)")
R("if(!c || CARDS[c.key].punchCard || c3DeckLen(h) <= MIN_DECK) return null;", "if(!c || CARDS[c.key].punchCard || CARDS[c.key].noRemove || c3DeckLen(h) <= MIN_DECK) return null;")
R("pick(s.deck.filter(x => !CARDS[x.key].punchCard)); evRemoveCard(s, c.id);", "pick(s.deck.filter(x => !CARDS[x.key].punchCard && !CARDS[x.key].noRemove)); if(c) evRemoveCard(s, c.id);")
R("ok = canRemove && !CARDS[c.key].punchCard; why = CARDS[c.key].punchCard ? 'Cannot be removed' : '';", "ok = canRemove && !CARDS[c.key].punchCard && !CARDS[c.key].noRemove; why = CARDS[c.key].noRemove ? 'Rune Forge can\\'t be removed.' : CARDS[c.key].punchCard ? 'Cannot be removed' : '';")
R("const cost = anomTries(ev, h.id) * 10; if(h.gold < cost) return;\n    h.gold -= cost;", "const cost = anomTries(ev, h.id) * 10; if(h.gold < cost || CARDS[c.key].noRemove || CARDS[c.key].punchCard) return;\n    h.gold -= cost;")
R("const cost = anomTries(ev, h.id) * 10, ok = h.gold >= cost;", "const cost = anomTries(ev, h.id) * 10, ok = h.gold >= cost && !CARDS[c.key].noRemove && !CARDS[c.key].punchCard;")
R("if(o.id === 'sacrifice'){ const c = pick(h.deck); evRemoveCard(h, c.id); }", "if(o.id === 'sacrifice'){ const c = pick(h.deck.filter(x => !CARDS[x.key].noRemove && !CARDS[x.key].punchCard)); if(c) evRemoveCard(h, c.id); }")
# ---- Lagerfeuer: Unsocket nimmt beim Rift auch Runen heraus (zurueck in den Beutel) ----
R("""      const c = h.deck.find(x => x.id === a.card); const g = c && c.gems.find(x => x.id === a.gem);
      if(!g) return;
      c.gems = c.gems.filter(x => x !== g); h.gems.push(g); p.unsocketDone = true; return;""",
  """      const c = h.deck.find(x => x.id === a.card); const g = c && c.gems.find(x => x.id === a.gem);
      if(!g && c && c.rune && c.rune.id === a.gem && !c.rune.temp){ const rn = c.rune; c.rune = null; h.gems.push(rn); p.unsocketDone = true; return; }
      if(!g) return;
      c.gems = c.gems.filter(x => x !== g); h.gems.push(g); p.unsocketDone = true; return;""")
R("""c.gems.map(g => gemTileHTML(g)).join('');
  openConfirm('Take a gem out', 'You can take out one gem per Camp.'""", """[...c.gems, ...(c.rune && !c.rune.temp ? [c.rune] : [])].map(g => gemTileHTML(g)).join('');
  openConfirm(c.rune && !c.gems.length ? 'Take a Rune out' : 'Take a gem or Rune out', c.rune ? 'You can take out one gem or Rune per Camp. It goes back into the bag.' : 'You can take out one gem per Camp.'""")
R("else if(camp){ ok = c.gems.length > 0; why = ok ? '' : 'No gems';", "else if(camp){ ok = c.gems.length > 0 || !!(c.rune && !c.rune.temp); why = ok ? '' : 'No gems';")
R("const anyGems = h.deck.some(c => c.gems.length),", "const anyGems = h.deck.some(c => c.gems.length || (c.rune && !c.rune.temp)),")
# ---- Module ----
_js = '\n'.join(open(_RD + f).read() for f in ['rift_art.js', 'rift.js', 'rift_cards.js', 'runes2.js', 'rune_stones.js', 'relay_fx.js'])
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === RIFT ARCHITECT (03.12.) === */\n' + _js + '\n' + s[_scr.end(1):]

# Rune einsetzen: Gems, die mit der Rune keine Wirkung haetten, gehen in den Beutel zurueck (Reducer, koop-sicher)
R("      if(g.rune) c.rune = g; else c.gems.push(g);\n      h.gems = h.gems.filter(x => x !== g); return;", "      if(g.rune) c.rune = g; else c.gems.push(g);\n      h.gems = h.gems.filter(x => x !== g);\n      if(g.rune && typeof rfEjectGems === 'function'){ try { rfEjectGems(h, c); } catch(e){ console.error(e); } }\n      return;")

# Kartentyp durch Rune (Shelter -> Block, Mending -> Skill): jede Kartenabfrage CARDS[c.key] laeuft ueber cardD(c) (ohne Rune identisch)
_cn = len(_re.findall(r"CARDS\[([a-z][a-z0-9]*(?:\.c)?)\.key\](?!\s*=[^=])", s))
s = _re.sub(r"CARDS\[([a-z][a-z0-9]*(?:\.c)?)\.key\](?!\s*=[^=])", lambda m: "cardD(" + m.group(1) + ")", s)
s = s.replace("function cardD(c){\n  const d = cardD(c);", "function cardD(c){\n  const d = CARDS[c.key];")
print('cardD sites', _cn)
