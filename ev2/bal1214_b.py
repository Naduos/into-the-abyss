# Balance 14.12. (Gruppe B): Modul c30/bal1214_b.js (Werte Ranger/Plaguedoctor/Bard/Druide) + Spirit Conduit: 3 statt 2 Spirit-Karten. Laeuft nach archer.py/plague.py.
import re as _re
R("let n = 1; if(M.conduit > 0){ n = 2; M.conduit--; }", "let n = 1; if(M.conduit > 0){ n = 3; M.conduit--; }")   # Spirit Conduit: 3 Karten statt 1 (vorher 2)
_js = open('/home/claude/ev2/c30/bal1214_b.js').read()
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === BALANCE 14.12. B === */\n' + _js + '\n' + s[_scr.end(1):]
