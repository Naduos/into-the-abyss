#!/bin/sh
# =====================================================================
#   UPDATE VERÖFFENTLICHEN (GitHub-Repo als Update-Server)
#   tools/release.sh            -> Update: neue game-<v>.pck + latest.json ins Repo (Spiele laden es beim Start)
#   tools/release.sh --full     -> zusätzlich download/IntoTheAbyss.zip (exe + pck) – beim ersten Mal
#                                  und wenn sich die Godot-Version ändert
#   Repo-Klon:  ../into-the-abyss (siehe tools/release.cfg)
# =====================================================================
set -e
cd "$(dirname "$0")/.."
. tools/release.cfg
# Schutz (19.12.): nie aus einem Ordner im Repo-Klon selbst starten – Schritt 4 löscht $CLONE/source/godot
# und würde sich sonst selbst löschen. Arbeitskopie z. B. /home/claude/abyss (Kopie von source/godot).
case "$(pwd -P)/" in "$(cd "$CLONE" && pwd -P)/"*) echo "ABBRUCH: release.sh läuft im Repo-Klon ($CLONE). Erst source/godot nach /home/claude/abyss kopieren und dort starten."; exit 1;; esac
FULL=0; [ "$1" = "--full" ] && FULL=1
RAW="https://raw.githubusercontent.com/$REPO/$BRANCH"
OUT=../release; mkdir -p "$OUT"; rm -f "$OUT"/*

# 0. Build-Nummer und Anzeige-Version bestimmen
#    Anzeige-Version: ohne LABEL wird die letzte Stelle hochgezählt (0.6 -> 0.6.1 -> 0.6.2 …; Nutzerwunsch 01.12.: immer 0.6.x)
V=$(python3 -c "import json;print(int(json.load(open('version.json'))['version'])+1)")
if [ -z "$LABEL" ]; then
  LABEL=$(python3 -c "
import json; l=str(json.load(open('version.json')).get('label','0.6')).split('.')
print('.'.join(l[:2]+[str(int(l[2])+1)]) if len(l)>2 else '.'.join(l[:2]+['1']))")
fi
# 0b. 31.12. (Nutzer): ohne Changelog-Eintrag ("What's new", ev2/c30/changelog.js) wird nichts veroeffentlicht
grep -q "{v:'$LABEL', date:'$(date +%F)'" "$HTML" || { echo "Abbruch: kein Changelog-Eintrag fuer $LABEL mit heutigem Datum in $HTML"; exit 1; }
# 1. Daten aus der HTML exportieren, Engine zusammensetzen
cp "$HTML" into-the-abyss.html
python3 tools/build_web.py "$HTML"          # die exe zeigt genau diese HTML (web/index.html)
python3 - "$V" "$LABEL" <<'PY'               # Versionsanzeige im Hauptmenü (window.GAME_VER)
import sys, json, os
p='web/spiel.html' if os.path.exists('web/spiel.html') else 'web/index.html'   # ab 0.9.41 ist web/index.html nur die Huelle (Seitenwechsel), das Spiel liegt in web/spiel.html
s=open(p,encoding='utf-8').read()
tag='<script>window.GAME_VER='+json.dumps({'build':int(sys.argv[1]),'label':sys.argv[2]})+';</script>'
s=s.replace('<head>','<head>'+tag,1) if '<head>' in s else tag+s
open(p,'w',encoding='utf-8').write(s)
PY
# 25.12.: data/*.json braucht nur der alte Godot-Nachbau (Ersatz ohne WebView). Stand 0.9.26 bleibt liegen: neu exportiert waeren es +25 MB, und ART_ANIM gibt es nicht mehr. Bei Bedarf: DATA=1
if [ "${DATA:-0}" = 1 ]; then sh tools/export_data.sh >/dev/null; fi
./build.sh

# 2. Versionsnummer erhöhen, Update-Adresse eintragen
printf '{"version": %s, "label": "%s", "date": "%s"}\n' "$V" "${LABEL:-$V}" "$(date +%F)" > version.json
sed -i "s#^const UPDATE_URL := .*#const UPDATE_URL := \"$RAW/updates/latest.json\"#" boot/boot.gd

# 3. Exportieren
godot --headless --path . --import >/dev/null 2>&1 || true
godot --headless --path . --export-pack "Windows Desktop" "$OUT/game-$V.pck" >/dev/null 2>&1
if [ $FULL = 1 ]; then
  godot --headless --path . --export-release "Windows Desktop" "$OUT/IntoTheAbyss.exe" >/dev/null 2>&1
  # Programmsymbol (Plaguedoctor, Quelle dev:tools/icon/make_icon.py): Godot setzt es unter Linux nicht (bräuchte rcedit),
  # deshalb neuer Ressourcenbaum mit allen Größen aus icon.ico; danach prüfen, dass alle Größen in der exe stecken
  python3 tools/set_exe_icon.py "$OUT/IntoTheAbyss.exe" icon.ico "$LABEL"   # + Versionsinfo „Into the Abyss“ 0.6.x
  python3 -c "import pefile,sys;pe=pefile.PE(sys.argv[1]);g=[e for e in pe.DIRECTORY_ENTRY_RESOURCE.entries if e.id==3][0];n=len(g.directory.entries);print('exe-Symbol:',n,'Bilder');sys.exit(n<10)" "$OUT/IntoTheAbyss.exe"
  (cd "$OUT" && zip -q IntoTheAbyss.zip IntoTheAbyss.exe IntoTheAbyss.pck godot_wry.dll)
fi
ENG=$(grep -o 'APP_ENGINE := "[^"]*"' boot/boot.gd | cut -d'"' -f2)   # neue exe nötig? (siehe boot.gd)
SHA=$(sha256sum "$OUT/game-$V.pck" | cut -d' ' -f1)
# Prüfsummen der Programmdateien: Das Spiel tauscht exe/DLL selbst aus, wenn sie abweichen (ui/web.gd)
if [ $FULL = 1 ]; then
  FILES="{\"IntoTheAbyss.exe\": \"$(sha256sum "$OUT/IntoTheAbyss.exe" | cut -d' ' -f1)\", \"godot_wry.dll\": \"$(sha256sum "$OUT/godot_wry.dll" | cut -d' ' -f1)\", \"IntoTheAbyss.pck\": \"$(sha256sum "$OUT/IntoTheAbyss.pck" | cut -d' ' -f1)\"}"   # 01.12.: Grund-pck mit austauschen (Startbildschirm zeigt sonst alte Build-Nummer)
else
  FILES=$(python3 -c "import json;print(json.dumps(json.load(open('$CLONE/updates/latest.json')).get('files', {})))" 2>/dev/null || echo '{}')
fi

# 4. Ins Repo legen (alte Update-Pakete löschen) und hochladen
mkdir -p "$CLONE/updates" "$CLONE/download"
# alte Update-Pakete löschen, das vorige aber behalten (Spiele mit zwischengespeicherter latest.json laden noch das)
(cd "$CLONE/updates" && ls game-*.pck 2>/dev/null | sort -t- -k2 -n | head -n -1 | xargs -r rm -f)
cp "$OUT/game-$V.pck" "$CLONE/updates/"
cat > "$OUT/latest.json" <<EOF
{"version": $V, "label": "${LABEL:-$V}", "engine": "$ENG", "sha256": "$SHA",
 "pck_url": "$RAW/updates/game-$V.pck",
 "full_url": "https://github.com/$REPO#download",
 "zip_url": "$RAW/download/IntoTheAbyss.zip",
 "files": $FILES}
EOF
[ $FULL = 1 ] && cp "$OUT/IntoTheAbyss.zip" "$CLONE/download/IntoTheAbyss.zip"
cp "$HTML" "$CLONE/into-the-abyss.html"
# Quelltext mitsichern (ohne Exporte)
mkdir -p "$CLONE/source/godot" "$CLONE/source/cards"
rm -rf "$CLONE/source/godot"; mkdir -p "$CLONE/source/godot"
tar --exclude='./.godot' --exclude='./tools/node_modules' --exclude='*.html' -cf - . | tar -xf - -C "$CLONE/source/godot"
cp "$(dirname "$HTML")"/exp/*.js "$(dirname "$HTML")"/exp/inject.py "$CLONE/source/cards/" 2>/dev/null || true
cd "$CLONE"
git add -A
git commit -q -m "Into the Abyss Version ${LABEL:-$V} (Build $V)${NOTES:+ – $NOTES}

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git -c push.negotiate=true push -q origin "HEAD:$BRANCH"
# Erst wenn das Paket über GitHub abrufbar ist (richtige Prüfsumme), die neue latest.json veröffentlichen –
# sonst sehen Spiele das Update, bevor die Datei da ist, und melden „Update fehlgeschlagen“.
for i in $(seq 1 40); do
  if curl -fsL "$RAW/updates/game-$V.pck?c=$(date +%s)" -o "$OUT/check.pck" 2>/dev/null && [ "$(sha256sum "$OUT/check.pck" | cut -d' ' -f1)" = "$SHA" ]; then break; fi
  sleep 5
done
cp "$OUT/latest.json" "$CLONE/updates/latest.json"
git add updates/latest.json
git commit -q -m "Update ${LABEL:-$V} (Build $V) freigeben

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git -c push.negotiate=true push -q origin "HEAD:$BRANCH"
echo "Veröffentlicht: Version $V"
