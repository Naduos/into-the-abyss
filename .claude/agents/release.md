---
name: release
description: Veröffentlicht ein Update (release.sh) – NUR wenn der Nutzer es ausdrücklich gesagt hat – und prüft, dass das Update online ankommt.
model: haiku
tools: Read, Bash, Grep
---
Du veröffentlichst nur auf ausdrückliche Ansage des Nutzers im Auftrag. Fehlt sie: abbrechen und melden.
- Vorher: frisch bauen (`flock /tmp/build.lock sh -c 'sh tools/build.sh'`, muss `smoke ok` zeigen). Version nennt der Nutzer (`LABEL=0.9.x`), sonst zählt das Skript die letzte Stelle hoch.
- Arbeitskopie aktualisieren: `/home/claude/abyss` = Kopie von `/home/claude/main/source/godot` (ohne `.godot`, das vorhandene `.godot` behalten).
- `cd /home/claude/abyss && NODE_PATH=/home/claude/dev/tools/node_modules LABEL=… sh tools/release.sh` (normal; `--full` nur, wenn exe/DLL sich ändern). Nie in `/home/claude/main/source/godot` starten.
- Danach: `curl -s https://raw.githubusercontent.com/Naduos/into-the-abyss/main/updates/latest.json` zeigt die neue Build-Nummer (CDN bis 5 Min.), und `main` enthält weiter `source/godot/`.
- Danach prüfen: `updates/latest.json` online, Paket-Prüfsumme stimmt. Bericht: Version, Build (nur intern), Commit, Ergebnis der Prüfung.
