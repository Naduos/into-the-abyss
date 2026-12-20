L1=$(mktemp /tmp/b1.XXXXXX); L2=$(mktemp /tmp/b2.XXXXXX); trap 'rm -f "$L1" "$L2"' EXIT; cd /home/claude/ev2 && cp game_before_clean.bak game_before_ev2.html && python3 clean_ui.py >"$L1" 2>&1 && python3 inject.py >"$L2" 2>&1 || { echo 'BUILD FAILED'; tail -n 5 "$L1" "$L2" 2>/dev/null; exit 1; }; tail -n 1 "$L2"
[ "${SHRINK:-1}" = "0" ] || node /home/claude/dev/tools/shrink_svg.js /home/claude/src/game.html || exit 1   # SVG verdichten + Kommentare/Einrueckung raus (SHRINK=0 ueberspringt)
python3 - <<'P'
import re
s=open('/home/claude/src/game.html',encoding='utf-8').read()
bl=re.findall(r'<script[^>]*>(.*?)</script>',s,re.S)
import subprocess
for i,b in enumerate(bl):
  open(f'/tmp/sc{i}.js','w').write(b)
  r=subprocess.run(['node','--check',f'/tmp/sc{i}.js'],capture_output=True,text=True)
  if r.returncode: print('SYNTAX', i, r.stderr[:400])
print('scripts', len(bl))
P
[ "${SMOKE:-1}" = "0" ] || python3 /home/claude/dev/tools/smoke.py /home/claude/src/game.html || exit 1
[ "${ARTGUARD:-1}" = "0" ] || python3 /home/claude/dev/tools/artguard.py /home/claude/src/game.html || exit 1   # Grafik-Anker/Signaturen gegen Referenz (ARTGUARD=0 ueberspringt; gewollte Aenderung: python3 tools/artguard.py --update)
