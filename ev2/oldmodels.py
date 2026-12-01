# 02.12.: alte Grundmodelle (nie mehr sichtbar, weil jeder Held eine Subklasse wählt) entfernen. Wirkt auf s (clean_ui.py)
def _cut(start_pat, end_pat, keep_end=True):
    global s
    i = s.index(start_pat); j = s.index(end_pat, i) + (len(end_pat) if keep_end else 0)
    s = s[:i] + s[j:]
# Ritter-Grundmodell (silberner Ritter mit Kreuzschild): SVG.knight wird später aus der Templar-Subklasse gesetzt (c30/art.js)
_cut("knight:`<svg width=\"140\" height=\"172\" viewBox=\"0 0 140 172\">", "slime:`", False)
# Assassinen-Grundmodell (grüne Kapuze): SVG.assassin kommt aus der ersten Subklasse
_cut("assassin:`<svg width=\"124\" height=\"164\" viewBox=\"0 0 124 164\">", "dagger2:`", False)
# Alte Magierinnen (Pyro/Frost/Sturm): Vorlage und die drei Modelle
_cut("/* Magierin – eine Vorlage, je Spezialisierung andere Farben und Effekte */\nconst sorceress", "</svg>`;\n", True)
_cut("/* ===== Magier ===== */\nfire:sorceress(", "/* ===== Assassine ===== */", False)
_o = "SVG.knight = SPEC_ART.templar; SVG.mage = SPEC_ART.fire;      // Grundmodelle werden nicht mehr gebraucht"
if _o in s: s = s.replace(_o, "// Grundmodelle: siehe c30/art.js (Fallback = erste Subklasse)", 1)
#rep("SVG.knight = SPEC_ART.templar; SVG.mage = SPEC_ART.fire;      // Grundmodelle werden nicht mehr gebraucht", "// Grundmodelle: siehe c30/art.js (Fallback = erste Subklasse)")
