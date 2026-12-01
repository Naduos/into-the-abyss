# Into the Abyss – Entwicklungszweig `dev` (Quellcode)

Der Zweig `main` enthält nur das fertige Spiel (eine große HTML + Update-Dateien).
Hier im Zweig `dev` liegen die **Bausteine**, aus denen diese HTML gebaut wird.

## Aufbau
- `ev2/` – Quellen und Patch-Skripte
  - `game_before_clean.bak` – Grundstand der HTML (28.11.), auf den alles aufsetzt
  - `clean_ui.py`, `inject.py`, `post29.py` – Build-Kette (inject.py fügt die Event-Dateien ein, post29.py ruft alle weiteren Patch-Skripte auf)
  - `singer/`, `pal/`, `art3/`, `gems2/` … – einzelne Bereiche (Klassen, Figuren, Edelsteine)
  - `c30.py` + `c30/` – neueste Änderungen (ab 30.11.): `changes.js` Werte, `mech.js` Mechaniken, `cards.js` neue Karten, `ko.js` Knockout, `duel.js` Gladiator-Duel, `melody.js` Melody, `names.js` eindeutige Kartennamen, `c30.css` …
  - `R(alt, neu)` in den Skripten ersetzt genau eine Fundstelle (sonst Abbruch).
- `tools/` – Build-Skript (`build.sh`), Gegnerliste-Generator, Bot-Simulation (`sim.js`, `sim_bot.js`), Hilfswerkzeuge
- `tests/` – Playwright-Tests (Spielstand, Koop-Determinismus, Mechanik-Tests)
- `arbeitsregeln-und-stand.md` – Regeln und Änderungsprotokoll

## Bauen
Die Skripte erwarten feste Pfade. Einmal einrichten:
```
git clone -b dev https://github.com/Naduos/into-the-abyss /home/claude/dev
ln -s /home/claude/dev/ev2 /home/claude/ev2
mkdir -p /home/claude/src
sh /home/claude/dev/tools/build.sh      # erzeugt /home/claude/src/game.html, Log endet mit "post29 ok", danach "scripts 2"
```
Danach die HTML in den Godot-Ordner übernehmen und `tools/release.sh` (im Zweig `main`/Godot-Projekt) ausführen.

## Arbeitsweise
Änderungen nur in den Bausteinen machen (meist eine neue oder bestehende Datei in `ev2/c30/`), dann bauen und testen.
