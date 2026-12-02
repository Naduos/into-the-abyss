#!/usr/bin/env python3
# Bettet ev2/c30/lbscore.js (Punkteformel) in cloudflare/leaderboard-worker.js ein (Vorlage: leaderboard-worker.template.js). Mit --check nur pruefen.
import sys
R='/home/claude/dev/'
t=open(R+'cloudflare/leaderboard-worker.template.js').read()
f=open(R+'ev2/c30/lbscore.js').read().rstrip()+'\n'
out=t.replace('//@@LBSCORE@@','// ===== LBSCORE BEGIN (automatisch aus ev2/c30/lbscore.js, nicht von Hand aendern) =====\n'+f+'// ===== LBSCORE END =====')
p=R+'cloudflare/leaderboard-worker.js'
if '--check' in sys.argv:
    sys.exit(0 if open(p).read()==out else 1)
open(p,'w').write(out); print('ok')
