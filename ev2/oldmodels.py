# 02.12.: alte Grundmodelle (nie mehr sichtbar, weil jeder Held eine Subklasse wählt) entfernen. Wirkt auf s (clean_ui.py)
def _cut(start_pat, end_pat, keep_end=True):
    global s
    i = s.index(start_pat); j = s.index(end_pat, i) + (len(end_pat) if keep_end else 0)
    s = s[:i] + s[j:]
# Ritter-Grundmodell (silberner Ritter mit Kreuzschild): SVG.knight wird später aus der Templar-Subklasse gesetzt (c30/art.js)
_cut("knight:`<svg width=\"140\" height=\"172\" viewBox=\"0 0 140 172\">", "slime:`", False)
# Assassinen-Grundmodell (grüne Kapuze): SVG.assassin kommt aus der ersten Subklasse
_cut("assassin:`<svg width=\"124\" height=\"164\" viewBox=\"0 0 124 164\">", "dagger2:`", False)
# 03.12.: altes Thornwarden-Modell (weisser Ritter, Kreuzschild, weisser Federbusch): ersetzt durch pal/art.js (SPEC_ART.templar), Quelltext hier entfernen
_cut("templar:`<svg width=\"150\" height=\"176\" viewBox=\"-6 -4 150 176\">", "barbarian:`<svg", False)
# Alte Magierinnen (Pyro/Frost/Sturm): Vorlage und die drei Modelle
_cut("/* Magierin – eine Vorlage, je Spezialisierung andere Farben und Effekte */\nconst sorceress", "</svg>`;\n", True)
_cut("/* ===== Magier ===== */\nfire:sorceress(", "/* ===== Assassine ===== */", False)
_o = "SVG.knight = SPEC_ART.templar; SVG.mage = SPEC_ART.fire;      // Grundmodelle werden nicht mehr gebraucht"
if _o in s: s = s.replace(_o, "// Grundmodelle: siehe c30/art.js (Fallback = erste Subklasse)", 1)
#rep("SVG.knight = SPEC_ART.templar; SVG.mage = SPEC_ART.fire;      // Grundmodelle werden nicht mehr gebraucht", "// Grundmodelle: siehe c30/art.js (Fallback = erste Subklasse)")

# 02.12. (Aufraeumen): Eintraege der ersten Magier-Subklassen Fire/Ice/Storm Mage (ersetzt durch Elemental Mage, id 'elemental')
import re as _re
def _drop(pat, what):
    global s
    n = len(_re.findall(pat, s, _re.M))
    if n != 1: raise SystemExit('oldmodels: ' + what + ' gefunden ' + str(n) + 'x')
    s = _re.sub(pat, '', s, count=1, flags=_re.M)
_drop(r"^  fire:      orbitFx\('#ffb03a'.*\n", 'ART_ANIM.fire')
_drop(r"^  ice:       moteFx\('#dff4ff'.*\n", 'ART_ANIM.ice')
_drop(r"^  storm:     moteFx\('#ffe14a'.*\n", 'ART_ANIM.storm')
_o = "  fire:'ash', ice:'iceblock', storm:'scorch', thief:'coins',"
if _o not in s: raise SystemExit('oldmodels: DEATH_STYLE')
s = s.replace(_o, "  thief:'coins',", 1)
_o = "  fire:'giftember', ice:'giftfrost', storm:'giftthunder',\n"
if _o not in s: raise SystemExit('oldmodels: GIFT_BY_SPEC')
s = s.replace(_o, "", 1)
_o = "gladiator:'laurel', fire:'burnIcon', ice:'iceIcon', storm:'bolt',\n  thief:"
if _o not in s: raise SystemExit('oldmodels: SPEC_PASSIVE_ICON')
s = s.replace(_o, "gladiator:'laurel',\n  thief:", 1)
_o = "ATK_DEFS.fire = ATK_DEFS.ice = ATK_DEFS.storm = ATK_DEFS.elemental;\n"
if _o not in s: raise SystemExit('oldmodels: ATK_DEFS')
s = s.replace(_o, "", 1)
# Alte Gift-Karten der drei Magier-Subklassen (Elemental Mage nutzt giftelements); Klassen-Fallback zeigt auf giftelements
_o = "mage:'giftember'"
if _o not in s: raise SystemExit('oldmodels: GIFT_BY_CLASS')
s = s.replace(_o, "mage:'giftelements'", 1)
for _k in ('giftember', 'giftfrost', 'giftthunder'):
    _drop(r"^  " + _k + r":\s+\{name:.*\n", 'CARDS.' + _k)
    _drop(r"^" + _k + r":`.*\n", 'CARD_ART.' + _k)

# 02.12.: Toter Karten- und Spezialisierungsbestand der alten Magier (Fire/Ice/Storm Mage). Das Magier-Neuauflage-Skript loescht
# alle char:'mage'-Karten wieder; hier wird die Definition gar nicht mehr gebaut.
_i = s.index("// ---- Magier ----\nconst MAGE_CARDS = {")
_j = s.index("\n};\n", _i) + 4
_blk1 = s[_i:_j]
_a = s.index("// Magier (gemeinsamer Pool aller Magier-Specs)\nObject.assign(MAGE_CARDS, {")
_bm = "for(const k in MAGE_CARDS){ const d = MAGE_CARDS[k]; if(d.dmgMax) d.dmg = Math.round((d.dmgMin + d.dmgMax) / 2); }\n"
_b = s.index(_bm) + len(_bm)
_blk2 = s[_a:_b]
_keys = set(_re.findall(r"^  (\w+):\s*\{", _blk1 + _blk2, _re.M))
if len(_keys) < 40: raise SystemExit('oldmodels: MAGE_CARDS Schluessel ' + str(len(_keys)))
for _k in ('shatter', 'steamburst'):                      # zwei weitere alte Magierkarten (referenzieren CARDS.icelance/fireball)
    _drop(r"^  " + _k + r":\s+\{name:[^\n]*char:'mage'[^\n]*\n", 'CARDS.' + _k)
    _keys.add(_k)
s = s[:_a] + s[_b:]
s = s[:_i] + s[_j:]
_o = "for(const k in MAGE_CARDS){ MAGE_CARDS[k].char = 'mage'; CARDS[k] = MAGE_CARDS[k]; }\n"
if _o not in s: raise SystemExit('oldmodels: MAGE_CARDS Zuweisung')
s = s.replace(_o, "", 1)
# Kartenbilder und Bedingungen der alten Magierkarten
_n = 0
for _k in _keys:
    s, _c = _re.subn(r"^" + _k + r":`[^\n]*`,\n", "", s, count=1, flags=_re.M); _n += _c
print('oldmodels: Magier-Schluessel', len(_keys), 'Bilder entfernt', _n)
# Fire/Ice/Storm-Mage-Erweiterungen (addExpansion mit spec fire/ice/storm)
_i = s.index("/* ---- Fire Mage: Burn, Flame Armor")
_j = s.index("/* ===== Thief ===== */", _i)
s = s[:_i] + s[_j:]
# Spec-Liste der alten Magier (SPECS.mage wird spaeter komplett neu gesetzt)
_i = s.index("  mage:[\n    {id:'fire', name:'Fire Mage'")
_j = s.index("\n  ],\n", _i) + 6
s = s[:_i] + "  mage:[],\n" + s[_j:]
_i = s.index("const CARD_CONDS = {")
_j = s.index("\n};\n", _i) + 1
_cc = s[_i:_j]; _nc = 0
for _k in _keys:
    _cc, _c = _re.subn(r"^  " + _k + r":\s+\{[^\n]*\n", "", _cc, count=1, flags=_re.M); _nc += _c
s = s[:_i] + _cc + s[_j:]
print('oldmodels: CARD_CONDS entfernt', _nc)
