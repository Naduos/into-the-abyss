# Into the Abyss mit Claude Code auf dem eigenen Windows-PC

Ziel: dieselbe Arbeitsumgebung wie in der Cloud, aber mit allen Kernen des PCs. Alle Skripte nutzen feste Pfade (`/home/claude/...`, `/tmp/...`, `/usr/bin/google-chrome`). Deshalb läuft alles in **WSL2 (Ubuntu)**, dort werden genau diese Pfade angelegt. Nichts im Code muss umgeschrieben werden.

## 1. WSL2 einmalig einrichten
In PowerShell als Administrator:
```
wsl --install -d Ubuntu-24.04
```
Neu starten, Ubuntu öffnen, Benutzername und Passwort festlegen.

## 2. Arbeitsumgebung einrichten
In der Ubuntu-Konsole:
```
curl -fsSL https://raw.githubusercontent.com/Naduos/into-the-abyss/dev/tools/setup_wsl.sh -o setup_wsl.sh
bash setup_wsl.sh
```
Das Skript installiert Node.js, Python mit Playwright, Google Chrome und Godot 4.4.1 mit den Windows-Exportvorlagen (nur für Releases). Es klont `dev` nach `/home/claude/dev` und `main` nach `/home/claude/main`, legt die Verknüpfungen an (`/home/claude/ev2`, `/home/claude/dev-wt`, `/home/claude/into-the-abyss`) und baut einmal zur Probe. Zum Schluss steht im Log `smoke ok`.

Danach einmal bei GitHub anmelden, damit Commits gepusht werden können:
```
sudo apt-get install -y gh && gh auth login
```

## 3. Claude Code starten
- **In der Desktop-App:** Tab **Code**, neue Sitzung, als Umgebung **WSL** wählen, Ordner `/home/claude/dev`.
- **Oder im Terminal:** in Ubuntu `npm install -g @anthropic-ai/claude-code`, dann `cd /home/claude/dev && claude`.

`CLAUDE.md` und die Agenten in `.claude/agents/` lädt Claude Code automatisch.

## 4. Was wo liegt
- Regeln: `CLAUDE.md`. Build-Anleitung: `BUILD.md`.
- Projekt-Doks (früher nur im claude.ai-Projekt): `docs/projekt/`, also Gegnerliste, Events-Übersicht, Buffs mehrfach, Nightmare-Affixe und Tutorial-Plan. Der Änderungsverlauf steht in `arbeitsregeln-und-stand.md`.
- Offene Punkte und der Stand beim Umzug: `docs/offen.md`. Nachtschicht-Berichte und Entwürfe: `docs/nachtschicht/`.
- Gebautes Spiel: `/home/claude/src/game.html`. Im Windows-Explorer erreichst du es über `\\wsl$\Ubuntu-24.04\home\claude\src\game.html`.

## 5. Hinweise
- Der PC muss wach bleiben, solange Claude arbeitet.
- Releases laufen weiter nur auf ausdrückliche Ansage, und zwar immer aus der Arbeitskopie: `cd /home/claude/abyss && NODE_PATH=/home/claude/dev/tools/node_modules sh tools/release.sh`. Vorher `source/godot` aus `main` nach `/home/claude/abyss` übernehmen. Nie aus `/home/claude/main/source/godot` starten, das Skript bricht dort jetzt ab. Den ersten Release nach dem Umzug einmal genau prüfen (Godot-Export, Upload, `latest.json` online).
- Die Balance-Simulation läuft in WSL direkt: `node tools/sim.js …`. Mehrere parallele Läufe nutzen die Kerne, siehe `tools/sim.js` und `docs/nachtschicht/7_bericht.md`.
