# Neue Startdecks (02.12.): c30/starters.js, laeuft NACH c30.py und plague.py (alle Karten muessen existieren)
_js = open('/home/claude/ev2/c30/starters.js').read()
_scr = max(_re.finditer(r'<script>([\s\S]*?)</script>', s), key=lambda m: len(m.group(1)))
s = s[:_scr.end(1)] + '\n/* === STARTDECKS (02.12.) === */\n' + _js + '\n' + s[_scr.end(1):]
