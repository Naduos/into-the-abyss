# BUILD – aus den Quellen `into-the-abyss.html` bauen

Die Skripte nutzen feste Pfade: Quellen unter `/home/claude/ev2/`, Ergebnis `/home/claude/src/game.html`.
```
git clone -b dev https://github.com/Naduos/into-the-abyss /home/claude/dev
ln -s /home/claude/dev/ev2 /home/claude/ev2
mkdir -p /home/claude/src
sh /home/claude/dev/tools/build.sh
```
Braucht `python3`, `node` (Syntaxprüfung) und `patch`.

## Reihenfolge (alles macht `tools/build.sh`)
1. **Grundstand kopieren:** `ev2/game_before_clean.bak` → `ev2/game_before_ev2.html` (HTML-Stand vom 28.11.; das mitgelieferte `game_before_ev2.html` ist das Zwischenergebnis des letzten Builds und wird dabei überschrieben).
2. **`ev2/clean_ui.py`** – patcht `game_before_ev2.html` (Oberfläche aufgeräumt) und ruft am Ende per `exec` der Reihe nach auf: `hs_redesign.py` (→ `hs_clean.py`), `gx.py`, `ui2.py`, `anim.py`, `sfx.py`, `fx3.py`, `sfx2.py`, `btn.py`, `fx4.py`, `atk.py`, `atk2.py`, `cel.py`, `dbf.py`, `misc29.py`, `idle.py`, `sndsoft.py`, `title.py`, `druidfx.py`, `affix.py`, `impactsync.py`, `fxtone.py`, `snd2.py` … (Liste am Dateiende).
3. **`ev2/inject.py`** – liest `game_before_ev2.html`, setzt die Event-Dateien ein (`data.js`, `logic.js`, `ui.js`, `golem.js`, `icons.js`, `scenes.js`, `extra.js`, `style.css`, Krieger `warrior*.js`, `paladin*.js`, `gladiator.js`, `dm*.js` …) und schreibt `/home/claude/src/game.html`.
4. **`ev2/ext29.patch`** – wird von `inject.py` mit `patch --forward` auf `game.html` angewendet („ext29 ok“).
5. **`ev2/post29.py`** – von `inject.py` per `exec` gestartet; patcht `game.html` und ruft der Reihe nach auf: `formation.py`, `eldeath.py`, `dbturns.py`, `autoleave.py`, `elres.py`, `arcov.py`, `intang.py`, `bossdoor.py`, `forgeview.py`, `nomiss.py`, `selfhurt.py`, `raven.py`, `radius.py`, `cata.py`, `ecycle.py`, `startdelay.py`, `nobusy.py`, `hsx.py`, `barbtip.py`, `gemflex.py`, `specgems.py`, `corprev.py`, `evcard.py`, `barbhair.py`, `acomind.py`, `grpdmg.py`, `foilfix.py`, `splash.py`, `hsscroll.py`, `paladin2.py` (`pal/`), `singer.py` (`singer/`), `art3.py` (`art3/`), `gems2.py` (`gems2/`), **`c30.py`** (`c30/`, zuletzt).
6. **`c30.py`** fügt die Dateien aus `c30/` in dieser Reihenfolge ein: `changes.js, mech.js, cards.js, art.js, fx.js, ko.js, tb3.js, save.js, focus.js, hpthr.js, value.js, duel.js, melody.js, kopv.js, names.js` (+ `c30.css`) und macht danach seine `R()`-Ersetzungen (u. a. Umbenennungen Power→Might, Might→Strength, „Once per fight“ entfernt).
7. **Prüfung:** Log endet mit `post29 ok`; danach prüft `build.sh` alle `<script>`-Blöcke mit `node --check` und gibt `scripts 2` aus (sonst `SYNTAX …`).

`R(alt, neu)` ersetzt genau eine Fundstelle – bricht ab, wenn der Text 0× oder mehrfach vorkommt.

## Grafik-Waechter (tools/artguard.py, laeuft am Ende von build.sh)
Faengt stille Ausfaelle von Figuren-/Grafik-Korrekturen (Text-Anker auf SVG-Strings, die nach shrink_svg o. a. nicht mehr treffen). Ausgabe `artguard ok` oder `ARTGUARD FAILED` mit nummerierter Fehlerliste (Build ungueltig, wie smoke); Umgehung `ARTGUARD=0 sh tools/build.sh`. Dauer ca. 5 s.
- Prueft (1) Anker-Protokoll: jeder replace/includes/... auf Grafik-Strings, der nie trifft, ist ein Fehler (Ausnahmen: `expected_miss` in `tools/artguard_ref.json`; Treffer duerfen nicht sinken, z. B. Barbar-Augenglanz bleibt 3 von 5, Wutstufe 2/3 haben eigene Augen) und (2) Tag-/Klassen-/ID-Signatur aller ca. 5400 Grafik-Strings gegen `tools/artguard_ref.json`.
- **Referenz aktualisieren** (`python3 tools/artguard.py --update`, danach `artguard_ref.json` mitcommitten) nur wenn die Grafikaenderung gewollt ist, also nach neuen/geaenderten Figuren, Avataren, Todes-Requisiten, Kartenbildern (Fehlerliste vorher ansehen: nur erwartete Figuren betroffen?). Nie aktualisieren, um einen unerklaerten Fehler loszuwerden.
- `python3 tools/artguard.py --full`: zusaetzlich Pixelvergleich aller Bilder SHRINK=0 gegen normal (baut zweimal, mehrere Minuten, nur bei Aenderungen an shrink_svg.js/Ankern).

## Danach
- `game.html` = Inhalt von `into-the-abyss.html` (Projekt-Datei).
- Veröffentlichen nur auf Ansage: im Godot-Projekt `tools/release.sh` (Zweig `main`).
- Gegnerliste: `python3 tools/gegnerliste.py`.
- Tests: `tests/` (Playwright: `svtest.py` Spielstand, `detrep5.py`/`coop_desync.py` Koop-Determinismus, `c3/t.js`, `c3/kot.js`, `sing_t.*`, `bal_t.*` Mechanik); Bot-Simulation `node tools/sim.js game.html jobs jobs.txt x x out.json`.

## Excel-Kartenliste (tools/cardxl.py)
`python3 tools/cardxl.py export` liest alle Klassenkarten aus dem Spiel und schreibt `/tmp/cardxl/Into_the_Abyss_Klassenkarten.xlsx` (nur Text/Werte) und `..._mit_Bildern.xlsx` (plus Kartenbilder, JPEG) sowie den Referenzstand `tools/cardxl_ref.json`. `python3 tools/cardxl.py diff <geaenderte.xlsx>` listet pro Karte/Variante, was in Excel geaendert wurde (Kosten, Werte, Text, Seltenheit, Name, neue Zeilen = neue Karten, geloeschte Zeilen). Nach grossen Kartenaenderungen im Spiel `export` neu laufen lassen, damit die Referenz stimmt.
