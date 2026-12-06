#!/usr/bin/env python3
"""Spielt tools/knockout_wip/knockout_new.js in eine PRIVATE Kopie der gebauten HTML ein (Test, nichts wird eingehaengt).
  python3 tools/knockout_wip/inject.py [Quelle=/tmp/kow/g.html] [Ziel=/tmp/kow/gk.html]
Nachbildung der Build-Umbenennung: Status "Power" (nicht "Power cards") heisst im Spiel "Might" (c30.py)."""
import re, sys
src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/kow/g.html'; dst = sys.argv[2] if len(sys.argv) > 2 else '/tmp/kow/gk.html'
mod = open('/home/claude/dev/tools/knockout_wip/knockout_new.js', encoding='utf8').read()
dflt = sys.argv[3] if len(sys.argv) > 3 else 'off'    # Standardstil fuer Bots/Sim, die ko_entrance ohne Auswahl spielen
mod = mod.replace("K.opt || S.playOpt || 'off'", f"K.opt || S.playOpt || '{dflt}'")
mod = re.sub(r"(?<!Star )(?<!Arcane )(?<!Riches to )\bPower\b(?!\s+cards?\b)", 'Might', mod)
s = open(src, encoding='utf8').read(); i = s.rindex('</script>')
open(dst, 'w', encoding='utf8').write(s[:i] + '\n' + mod + '\n' + s[i:])
print('ok', dst)
