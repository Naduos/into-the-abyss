# 04.12.: Boss-Rework (ev2/c30/bosses2.js) - Quell-Patches. Wird am Ende von c30.py per exec ausgefuehrt (R, s, _re vorhanden).
_n = 0
def _sub(pat, rep):
    global s, _n
    s, k = _re.subn(pat, lambda m: rep, s, count=1, flags=_re.S)
    assert k == 1, 'bosses2: Muster nicht gefunden: ' + pat[:60]
# dealDamage: Aegis-Block -> Schichten (bsAegisHit)
_sub(r"if\(!t\.hero && t\.status && t\.status\.aegis\)\{\s*//[^\n]*\n\s*const ab = Math\.min\(t\.status\.aegis, amount\); t\.status\.aegis -= ab; amount -= ab;\s*\n\s*if\(S\.actor && S\.actor\.hero\) statAdd\(S\.actor, 'dmg', ab, 'shield'\);\s*\n\s*if\(!t\.status\.aegis\)\{ delete t\.status\.aegis; floatText\(t, 'Aegis broken!', 'crit-f'\); retrigger\(t\.el, 'hit'\); \}\s*\n\s*\}",
     "if(!t.hero && t.status && t.status.aegis){ amount = bsAegisHit(t, amount); }   // Aegis-Schild (Schichten) zuerst")
# loseHP (Gift, Burn): ebenfalls
_sub(r"if\(t && !t\.hero && t\.status && t\.status\.aegis && amount > 0\)\{ const ab = Math\.min\(t\.status\.aegis, amount\); t\.status\.aegis -= ab; amount -= ab; if\(S\.actor && S\.actor\.hero\) statAdd\(S\.actor, 'dmg', ab, 'shield'\);\s*\n\s*if\(!t\.status\.aegis\)\{ delete t\.status\.aegis; floatText\(t, 'Aegis broken!', 'crit-f'\); \} updateUnit\(t\); if\(amount <= 0\) return; \}",
     "if(t && !t.hero && t.status && t.status.aegis && amount > 0){ amount = bsAegisHit(t, amount); updateUnit(t); if(amount <= 0) return; }")
# Malgrath: Schaden/Block-Faktor 1,15 -> 1,10
R("const MVk = e.key === 'boss' ? 1.15 : 1;", "const MVk = e.key === 'boss' ? 1.10 : 1;")
# 06.12.: Ein Schwung eines Gegnerangriffs trifft alle Ziele mit demselben Wert (Intent == Wirkung). Vorher konnte der Rueckschlag
# des ersten Ziels (Thorns bricht Aegis-Schicht, Gegner stirbt und verliert Strength) den Wert fuer das zweite Ziel senken.
R("let v = attackValue(e, it.dmg); if(m !== 1) v = Math.max(1, Math.round(v * m));", "let v = c3SwingVal(e, it, k); if(m !== 1) v = Math.max(1, Math.round(v * m));")
