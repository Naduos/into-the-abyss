# Druid-Karten entfernt (06.12.): Antler Charge, Predatory Vines, Thorn Armor, Ravenous Roots, Feral Ascension, Living Sanctuary, Spiritbound Strike, Regrowth; 12.12.: Gaia's Embrace, Primordial Guardian.
# Laeuft in post29.py direkt nach archer.py. c3_antler ist schon direkt in c30/cards.js, c30/art.js, artv2/elemdruid.js entfernt.
# Alte Spielstaende: Migration in c30/dropped.js (Karten mit diesen Keys fliegen beim Laden aus Deck/Hand/Ablage).
import re as _re
_DK = 'thornarmor predvines ravenousroots feralascension livingsanct spiritstrike regrowth gaiaembrace primordial'.split()
_L = s.split('\n'); _out = []; _n = 0; _i = 0
_pat = _re.compile(r"^\s*(%s):\s*(\{|`|'|SVG|\()" % '|'.join(_DK))
while _i < len(_L):
    _l = _L[_i]
    if _pat.match(_l):
        _n += 1; _i += 1
        while _i < len(_L) and _L[_i].startswith('    '): _i += 1   # Folgezeilen (txt/buffText) der Karte
        continue
    _out.append(_l); _i += 1
s = '\n'.join(_out)
s = _re.sub(r"ART_V2\['(?:%s)'\] = [^\n]*\n" % '|'.join(_DK), '', s)
for _x in ["  if(x.weakDmg && t.status.weak) a += x.weakDmg;                                  // Predatory Vines\n",
           "  if(x.tArmor) applyStatus(recipient, 'thornArmor', x.tArmor);\n",
           "  if(x.rootHeal && MX.dealt > 0){ const v = Math.floor(MX.dealt * x.rootHeal / 100); if(v) living().forEach(u => m2Heal(h, u, v)); }\n",
           "  if(x.shiftAll && MX.changed) living().forEach(u => gainBlock(u, x.shiftAll, true));\n",
           "  if(h && h.status && h.status.feral) gainBlock(h, h.status.feral);\n",
           "  if(h.status.feral && d.type === 'attack') gainBlock(h, h.status.feral);\n"]:
    assert s.count(_x) == 1, _x
    s = s.replace(_x, '')
s = _re.sub(r"  feral:     \{icon:'feralIcon'[^\n]*\n", '', s)
s = s.replace(", Promise, Feral Ascension)", ", Promise)")
print('druid_del: %d Eintraege entfernt' % _n)
