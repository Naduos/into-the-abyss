#!/bin/sh
# Testpaket fuer tools/leck/koop.js: sh tools/leck/koop_pck.sh <html> <ziel.pck>. Echte Spielseite plus Testskript und Bot, ohne UPnP (kein Eingriff am Router). Nie veroeffentlichen
set -e; B=/tmp/itakoop; mkdir -p $B; cp -a /tmp/itabau/. $B/; cd $B; cp "$1" into-the-abyss.html; NODE_PATH=/home/claude/dev/tools/node_modules python3 tools/build_web.py "$1" /home/claude/dev/tools/node_modules
python3 - <<'P'
import re
p='/tmp/itakoop/web/spiel.html'; t=open(p,encoding='utf-8').read(); i=t.rfind('</body>'); D='/home/claude/dev/tools/'
t=t[:i]+'<script>'+open(D+'sim_bot.js',encoding='utf-8').read()+'</script><script>'+open(D+'leck/koop_seite.js',encoding='utf-8').read()+'</script>'+t[i:]; open(p,'w',encoding='utf-8').write(t)
p='/tmp/itakoop/ui/web.gd'; s=open(p,encoding='utf-8').read(); a='	if upnp_thread == null or not upnp_thread.is_alive():\n'; assert a in s; s=s.replace(a,'	if false:\n',1); open(p,'w',encoding='utf-8').write(s)
P
rm -f "$2"; timeout 60 godot --headless --path $B --export-pack "Windows Desktop" "$2" > $B/pack.log 2>&1; ls -la "$2"
