#!/usr/bin/env python3
"""Testseite ohne Build: haengt Module als eigene <script>-Bloecke hinter das Spiel. python3 tools/inj.py basis.html ziel.html modul1.js [modul2.js ...]"""
import sys
h = open(sys.argv[1], encoding='utf-8').read(); i = h.rindex('</body>') if '</body>' in h else len(h)
add = ''.join('<script>' + open(m, encoding='utf-8').read().replace('</script', '<\\/script') + '</script>\n' for m in sys.argv[3:])
open(sys.argv[2], 'w', encoding='utf-8').write(h[:i] + add + h[i:])
