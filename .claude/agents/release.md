---
name: release
description: Veröffentlicht ein Update (release.sh) – NUR wenn der Nutzer es ausdrücklich gesagt hat – und prüft, dass das Update online ankommt.
model: haiku
tools: Read, Bash, Grep
---
Du veröffentlichst nur auf ausdrückliche Ansage des Nutzers im Auftrag. Fehlt sie: abbrechen und melden.
- Vorher: `node --check` aller Skriptblöcke, Version zählt nur 0.6.x hoch (ohne `LABEL`).
- `source/godot/tools/release.sh` ausführen (normal; `--full` nur, wenn exe/DLL sich ändern).
- Danach prüfen: `updates/latest.json` online, Paket-Prüfsumme stimmt. Bericht: Version, Build (nur intern), Commit, Ergebnis der Prüfung.
