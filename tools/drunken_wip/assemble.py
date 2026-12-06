# Baut drunken_new.js aus logic.js + Kartenbildern (arts aus /tmp/drunken/arts.py, Stale Breath neu)
import sys, json; sys.path.insert(0, '/tmp/drunken'); sys.path.insert(0, '/home/claude/dev/tools/drunken_wip')
from arts import ARTS
O = 'stroke="#0a0614" stroke-width="2"'
G = 'stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".45"'
R = {'dmx_sobering':'dmx_sober','dmx_fumejab':'dmx_jab','dmx_firewater':'dmx_rinse','dmx_fumelure':'dmx_lure','dmx_pourone':'dmx_pour'}
A = {R.get(k, k): v for k, v in ARTS.items()}
# Stale Breath: stinkender Atem, Mund + gruene Wolke + Giftstropfen (kein Stundenglas mehr)
A['dmx_stale'] = (f'<circle cx="27" cy="27" r="23" fill="#1a2a18"/>'
  f'<path d="M24 22 Q23 13 32 15 Q36 7 43 12 Q51 13 48 21 Q53 29 45 32 Q42 40 34 36 Q27 40 26 32 Q21 29 24 22Z" fill="#8ad04a" {O}/>'
  f'<path d="M30 20 Q33 17 37 19 M34 30 Q38 33 43 30" stroke="#2a5a12" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M28 18 Q30 15 33 15" {G}/>'
  f'<ellipse cx="12" cy="28" rx="8" ry="11" fill="#d83a52" {O}/><ellipse cx="13.5" cy="28" rx="4.4" ry="7" fill="#2a0a14"/>'
  f'<path d="M10 20 V24 M10 32 V36" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>'
  f'<path d="M40 41 Q43 45 41 48 A3.2 3.2 0 0 1 36 48 Q36 45 40 41Z" fill="#b07aff" {O} stroke-width="1.4"/><circle cx="48" cy="40" r="2.4" fill="#7cff3a" {O} stroke-width="1.2"/><circle cx="28" cy="46" r="2" fill="#7cff3a" {O} stroke-width="1.2"/>')
js = "/* Kartenbilder */\n{ const ARTS = " + json.dumps(A) + ";\n  Object.assign(CARD_ART, ARTS); for(const k in ARTS) SVG['card_' + k] = `<svg width=\"54\" height=\"54\" viewBox=\"0 0 54 54\">${ARTS[k]}</svg>`; }\n"
src = open('/home/claude/dev/tools/drunken_wip/logic.js').read()
i = src.index('/* ---------- Karten ---------- */')
# Bilder muessen vor den Karten stehen
open('/home/claude/dev/tools/drunken_wip/drunken_new.js', 'w').write(src[:i] + js + src[i:])
print('ok', len(A))
