# Into the Abyss – Arbeitsgrundlage für Claude (kurz halten!)

Koop-Roguelike-Deckbuilder (1–4 Spieler, rundenbasiert). Spielsprache **Englisch**, Arbeitssprache mit dem Nutzer **Deutsch**.
**Quellcode = Zweig `dev`** (`ev2/` mit Patch-Skripten und Modulen, `c30/` für neue Teile, `tools/`, `tests/`). Daraus baut `tools/build.sh` die Spieldatei `/home/claude/src/game.html` (= `into-the-abyss.html` auf `main`), Anleitung in `BUILD.md`.
- **Nie die gebaute HTML von Hand ändern** – beim nächsten Build ist es weg. Änderungen in die passende Datei in `ev2/` (neue Logik meist als Modul in `ev2/c30/`, eingehängt in `c30.py`), dann bauen.
- Nach jeder Arbeit auf `dev` committen und pushen (Sicherung). `main` bekommt nur Releases.
- Die exe (Godot + WebView2) zeigt die HTML 1:1; der alte native Godot-Nachbau wird nicht mehr gepflegt.

## Tokens sparen (Pflicht für alle Agenten)
- Die gebaute HTML (~3 MB) und große Module **nie ganz lesen**. Code finden mit `python3 tools/fn.py def|uses|card|lines …` oder `grep -n` mit kurzem Kontext.
- Viele Funktionen werden später **umhüllt** (`const _x = f; f = function(){…}`) – `fn.py def` zeigt alle Fassungen, die letzte gilt.
- Lange Ausgaben (Tests, Sims) in Dateien schreiben, nur Zusammenfassung zurückgeben.
- **Parallele Agenten:** Bauen nur mit `flock /tmp/build.lock sh -c 'sh tools/build.sh'` (sonst halbe game.html). Testen nur auf privater Kopie (`cp /home/claude/src/game.html /tmp/x/g.html; GAME=/tmp/x/g.html python3 tests/…`), nie direkt auf src/game.html. Nur eigene Hunks committen, nie stash/reset.
- Berichte an den Hauptchat: höchstens ~15 Zeilen, Fakten + Dateipfade, keine Nacherzählung.
- **Tests realistisch:** Energie nie über 10 setzen (Spielgrenze `MAX_SAVED_ENERGY`), keine unmöglichen Werte in Screenshots.
- **Jede sichtbare Änderung mit Bild:** Screenshot der echten Ingame-Grafik (Playwright auf der gebauten HTML) nach `/home/claude/dev/bilder/<thema>/…png` speichern (nicht nach `/tmp`: nur Bilder im Projektordner kann der Nutzer im Chat öffnen; Ordner ist gitignored, Bilder älter als 2 Tage löscht `tools/bilder_aufraeumen.sh`) und im Bericht nennen – der Nutzer bekommt es immer zu sehen.
- **Karten immer als Ingame-Bild:** Bei Fragen nach Karteneffekten und bei Kartenentwürfen die Karte mit dem echten Renderer (`makeCard`: `python3 tools/render_card.py <key> --out /home/claude/dev/bilder/cards/<key>.png …`, alle 4 Varianten, `--gem typ:stufe`) als Bild zeigen.
- Projekt-Doks liegen im Repo unter `docs/projekt/` (Gegnerliste, Events-Übersicht, Buffs mehrfach, Nightmare-Affixe, Tutorial-Plan) und zusätzlich im claude.ai-Projekt (`into-the-abyss/…`), falls die Sitzung dort läuft: dann beide aktuell halten. Offene Punkte: `docs/offen.md`. Den Änderungsverlauf (`arbeitsregeln-und-stand.md`, ~240 KB) nie ganz lesen, nur gezielt mit `grep -n` bzw. `project_search`.
- Arbeit auf dem Windows-PC: in WSL nach `SETUP_WINDOWS.md` (gleiche Pfade wie in der Cloud).

## Agenten
Hauptchat (Opus) plant und verteilt. Aufgaben an die passenden Agenten in `.claude/agents/` geben:
`sucher` (Haiku) Code finden · `entwurf` (Opus) Karten/Klassen entwerfen · `umsetzer` (Sonnet) einbauen · `grafiker` (Opus) Bilder/Animationen/Sounds · `tester` (Sonnet) testen · `debugger` (Opus) schwere Fehler · `doku` (Haiku) Listen/Stand pflegen · `release` (Haiku) veröffentlichen.

## Feste Regeln (vom Nutzer)
**Karten**
1. Jede Karte hat ein **eigenes Bild** (`CARD_ART`, 54×54, kräftige Farben, dunkle Kontur, dezente Glanzlinien). Nie zwei Karten mit demselben Bild.
1b. **Glanz sehr dezent (alle Grafiken: Karten, Figuren, Effekte, ab sofort immer):** minimal ok, aber sehr zurückhaltend – kleine, schwache Glanzlichter, nie großflächig oder auffällig.
1c. **Körperteile sitzen richtig (alle Grafiken, 22.12. Nutzer):** Hörner wachsen aus dem Schädel, Hals, Beine, Arme und Flügel gehen ohne Trennkante in den Körper über, Hände greifen sichtbar um Stiel oder Griff. Nie aufgesetzt, schwebend oder abgeschnitten; vergrößert und bei Bewegung zu mehreren Zeitpunkten prüfen. Maßstab für alle Tiere in Events und Hintergründen: der Steinbock im Berg-Hintergrund Windy Pass (`bgvar_fnm.js`).
1d. **Nichts clippt, keine Linie fehlt (alle Grafiken, 22.12. Nutzer):** Was auf oder hinter etwas steht (Fahnenstange, Fenster, Ranke, Figur), wird auch in dieser Reihenfolge gezeichnet und ragt nicht über Wand, Rahmen oder Nachbarteil, auch nicht während der Bewegung. Schatten bleiben innerhalb der Form, die Umrisslinie kommt zuletzt. Vergrößert zu mehreren Zeitpunkten prüfen; Suche nach übermalten Umrissen: `tests/kontur_t.py`.
1e. **Körperteile bleiben in Kleidung und Rüstung (alle Animationen, 23.12. Nutzer):** Beine, Arme und Körper treten nur an echten Öffnungen heraus (Saum, Ärmel, Kragen), nie seitlich durch Hose, Rock, Schulterplatte oder Umhang. Kleidung und Platten gehen mit dem Körperteil mit. Waffen clippen nie durch Arm oder Körper. Schichten immer gegenchecken: Kapuzenzacken, Kragen, Umhang und Schulterplatten bleiben in jeder Bewegung über dem Arm. Alle Clips samt Tod und Übergängen in 1/30-s-Schritten prüfen (`tools/hero_rev_clip.py`).
2. Neue Karten als normaler `CARDS`-Eintrag mit `spec` + `rarity` → erscheinen automatisch in Glossar und Kartenvorschau der Klassenwahl.
3. Kartenfarbe nur nach Typ: Attack rot, Skill lila, Block blau, Power gelb. Typ `'buff'` heißt im Spiel **Power** („Power card“); „Buff“ = nur Status-Effekte.
3a. Zielzeile bei Helden-Zielen einheitlich **„Any hero“** (nie „Any ally“).
4. Keine Mittelpunkte „ · “ als Trenner in sichtbaren Texten (wirkt „nach KI“) – Zeilenumbruch, Komma oder natürlich formulieren. Kartentexte kurz, grammatikalisch korrekt. Einzelner Held: kein „it/they“, sondern „the hero“/„the target“ oder Pronomen weglassen; „they“ nur für mehrere.
5. Mehrfachtreffer mit Status pro Treffer → im Text „per hit“. Keine halben Werte (immer mind. 1).
6. Bedingte Effekte stehen unten, als `cnd(cndOn('…'), text)` (grau/grün). Danach nur Once per fight, Banish, Vanish (Vanish immer letzte Zeile).
7. Hover-Begriffe werden im Text nicht erklärt (gelb): neue Mechanik → `GLOSS_STATUS` + `cardKeywords` (+ `KW_TERMS`).
8. Alle Varianten testen: normal, Upgrade, Foil, Foil+Upgrade (Foil muss sich immer unterscheiden; Prozent durch Foil max. 100 %; Foil verdoppelt nie Schwellen).
8b. **Jede Karte hat eine eigene Animation beim Ausspielen (23.12. Nutzer, gilt auch für alle neuen Karten):** Angriff, Skill, Block und Power, passend zu Karte und Figur, in der Qualität der neuen Heldenangriffe. Je höher die Seltenheit, desto aufwendiger und wuchtiger, aber nie komplett drüber. **Niedrige Seltenheit heißt dezenter, nicht billiger:** gleich gut gezeichnet und animiert, nur weniger Wucht und weniger Drumherum. Kein aufgeklebtes Symbol vor der Figur, sondern eine echte Handlung der Figur mit ihrer eigenen Ausrüstung. Bewertung jeder Animation mindestens **4,7 von 5**, sonst neu machen; dann direkt einbauen. Bestehende gute eigene Animationen bleiben. Regeln 1b bis 1e gelten, das Ausspielen darf dadurch nicht langsamer werden.
9. Bei Übergaben jede Karte mit **Subklasse** angeben, nicht nur Überklasse.
10a. Celestial: bedingte Heilung wird im Wrath zu bedingtem Schaden, Bedingung auf das gegnerische Ziel übertragen (gilt auch für neue Karten).
10b. Vorsicht mit „max HP“ in Texten: Schaden heißt „Take damage equal to X% of your max HP“. „Lose … max HP“ nur bei echtem Verlust, dann mit „permanently“/„until …“.

**Buffs/Debuffs/Edelsteine**
10. Buffs stapeln immer spürbar (Zahlen addieren; Stufen-Buffs in `BUFF_LEVEL_KEYS`, Wirkung × `bcp()`), neue Buffs in `docs/projekt/buffs-mehrfach.md` (und Projekt-Dok `into-the-abyss/buffs-mehrfach.md`).
11. Neue Mechanik → Statussymbol statt Schwebetext. Schwebetext nur für Schaden/Heilung, Ausweichen/Immun, Fehlschlag, echte Einmal-Ereignisse.
11b. Neue Statussymbole müssen in den Rahmen der Status-Kachel passen (innen ca. 19×18 px): mit `tests/stfit_measure.py` prüfen, Korrektur über `ST_FIT` in `ev2/c30/stfit.js`.
12. Jeder Debuff bekommt eine Animation (`DBF_FX` + `DBF_COL` + Klang). Debuffs mit Dauer: Zahl = Züge, Stärke im Tooltip.
13. Edelsteine auf möglichst vielen Karten, wo sie wirken; Einzeltreffer-Angriffe doppelter Edelstein-Wert (nicht bei Schwellen). Nie ein Edelstein ohne Wirkung.
13b. Jeder neue Gem mit **Prismatic-Stufe** bekommt eine kleine „im Deck“-Fähigkeit (wirkt, solange die Karte mit dem Prismatic-Gem im Deck ist; Plan/Vorlage: tools/prism_gems_plan.md, Anzeige über Statussymbol „Prismatic“).
13b. Jeder neue prismatische Gem (Stufe prismatic) braucht zusätzlich einen Deck-Effekt („In your deck: …“, eigene Zeile unter dem normalen Effekt, pro Kopie max 3, gesperrtes Statussymbol) – Tabelle in `ev2/c30/prismdeck.js`.
14. Feste Gegner-/Boss-Mechaniken sind **Unremovable** (`STATUS[k].locked`/`LOCKED_BUFFS`), Tooltip „Unremovable“.

**Klassen/Helden** – Checkliste bei jeder neuen Subklasse (Nutzer daran erinnern!):
Kartenbilder · Startdeck · Passiv + `SPEC_PASSIVE_ICON` · Avatar (`SPEC_ART`, `SPEC_ART_BASE`) · Rollen · Hover-Keywords · Status + Glossar · `BUDDY_CLASS` (2 Mods) · 2 Tailored Gifts für den Soulforger (Offensive + Defensive, je eigenes Bild, Regeln wie Soulforger Rework V2) · Seite in der Google-Kartenliste · Spec-Gems (`SPEC_GEMS`) · Angriffs-Animation (Einzel/Multi/Area/Pierce, `ATK_DEFS`) · Todes-Animation + Sound (`DEATH_STYLE`/`DEATH_PROPS`/`hdeath`) · Ruhe-Moment · Sim-Bot · Balance-Test · Achievement-Vorschläge (Regel 21) · Endboss-Echo (neue Subklasse muss als Ommathra-Echo funktionieren, Test `tests/p7c_echo_t.py`).
- Kartenzahl pro Spec ist frei (keine feste Quote mehr; Stand 06.12., im Code gezählt je Spec ohne Token/noPool/crafted: Ø 11 Common, 11 Uncommon, 11 Rare, 10 Epic, 7 Legendary). Neue Karten kommen dazu, nichts muss dafür tiefer rutschen. Namen: Subklasse „Thornwarden“ (intern `templar`), „Nightblade“ (intern `assassin`).
- **Soulbinder (20.12.):** Alle 3 Subklassen (Chainweaver, Runebinder, Soulforger) sind spielbar, nicht gesperrt, und gehören in Tests, Sims, Tipps und Checklisten. Rework-Notizen: `tools/soulforger_rework.md`, `tools/soulforger_draft/`. Die alten Dateien `ev2/c30/soulforge*.js` sind Altbestand und nicht eingehängt.
- **Druide:** wählt in der Heldenwahl 2 von 5 Spirits; Grunddeck fest, dazu ein Paket je Spirit (`ev2/c30/druidstart.js`, `DS_PKG`).
- Knockout Champion ist spielbar und frei änderbar (Nutzer 07.12.). Keine Subklasse ist gesperrt.

- **Ersetzen heißt löschen:** Sagt der Nutzer, Avatar/Animationen einer Klasse sollen ersetzt werden, die alten Grafiken, Ruhe-/Todes-Animationen, Klänge und Hooks dieser Klasse vollständig entfernen (keine toten Reste). Verworfene Entwürfe ebenfalls löschen.

**Neues Biom – Checkliste** (Nutzer daran erinnern!):
`BIOMES`-Eintrag (Name, Schrift, Farbe/Glow, Untertitel) + Biom-Intro-Screen · Kampf-Hintergrund (`BIOME_BG`/`BIOME_FLOOR`, Wetter-/Partikel-FX) · Karten-/Map-Optik + Raum-Icons · Lagerfeuer-Szene mit Hintergrundtieren (`CAMPBG`) + Ruhe-Moment · Musik (Engine v3, `tools/music3/README.md`): `songs/<biom>.js` mit `<biom>_explore/_fight/_boss/_boss3/_camp` (Leitmotiv „Abyss“ in jedem Stück, Phase 3 taktgleich per `M3.layer`), eigene Instrumente in `instruments_<biom>.js`, beide in `_m3core`/`_m3songs` (`ev2/music3.py`) und Biom in die Liste von `MUS2_ROLE` (`ev2/c30/music3.js`) eintragen; Hörproben als MP3 zur Freigabe, Ziel ≈ −16 LUFS, Peak ≤ −1 dBFS, Samples ≤ 60 MB, Test `tests/music3_t.py` + Ambient-Sound · 3 Affixe (mit Statussymbol/Glossar) · Minion · 16 normale Gegner (je 2 Tank/Berserker/Assassin/Archer/Warlock/Mage/Summoner/Healer, Angriffs-/Todes-Animation, neue Art im Gegnerstil) · 4 Elites mit klarem Gimmick + Gegenspiel (Regel 17b) · Boss mit Phasen, HP-Locks, eigener Optik (Zustände), Boss-Intro, ggf. Hintergrundwechsel · Event-Gegner · ~4 Biom-Events (Startbild, 2 Absätze Story, Optionen als Bildkarten, Abstimmung/pro Held, Kampf-Optionen mit Gimmick-Gegnern, ein Event mit Boss-Bezug wie Spirit Hunt) · Shop-/Händler-Deko · Sim-Balance (1/2/4 Helden) · Koop-Test · `gegnerliste.md` + `events-uebersicht.md` aktualisieren · Boss-Abstimmungs-Szene (Abstimmungsbild je Biom: `BV_TXT` + `BVIC`) · Achievement-Vorschläge (Regel 21).

- **Wegwahl pro Biom (06.12.):** Wald, Nacht, Berge und Wüste haben je ein eigenes Wegwahl-Thema (`ev2/c30/mapthemes.js`). Die Citadel bleibt unverändert und ist die Vorlage.
- **Fading (generierte Karten):** Spirit- und andere tmp-Karten verfallen am Zugende statt in die Ablage. Die Textzeile „Fading“ (gelb, Hover über `KW_TERMS`) steht vor der Vanish-Zeile (`ev2/c30/spiritfade.js`).
- Biom-Reihenfolge (Nutzer 06.12.): Die 4 Biome eines Runs werden zufällig aus dem Pool aller Biome gewählt, jedes höchstens einmal pro Run.

**Gegner/Events**
15. Gegner geändert → `docs/projekt/gegnerliste.md` neu erzeugen (Generator `tools/gegnerliste.py`, schreibt `/tmp/doc/gegnerliste.md`) und ins Projekt-Dok `into-the-abyss/gegnerliste.md` übernehmen. Event geändert → `docs/projekt/events-uebersicht.md` (und Projekt-Dok) sofort anpassen.
16. Jedes Event: Startbildschirm mit Szenenbild, Geschichte (2 Absätze), Optionen als bebilderte Karten. HP-Verlust-Text: „Take damage equal to X% of your max HP“. Jede Option bekommt eine kurze, saubere Auswahl-Animation (0,7–1,8 s, Rezept in `ev2/c30/evoptfx.js`, eigener leiser Klang), Hover auf den Optionskarten gilt automatisch.
17. Abstimmungen: der Host darf keine Stimme überspringen.
17b. **Elites und Bosse (auch Event-Gegner, auch künftige):** klares Gimmick/Besonderheit, deutlich anders als normale Gegner (sichtbar an Absicht/Status/Optik, mit Gegenspiel, koop-tauglich). Überarbeitungen machen Kämpfe weder leichter noch viel schwerer (Sim vorher/nachher, ±10 %). Optik aller Gegner im Stil der Helden-Avatare/Kartenbilder (flach, kräftige Farben, dunkle Kontur, sehr dezenter Glanz), Gimmick optisch erkennbar. Pro Gegner vorher/nachher zur Freigabe zeigen. Gesichter: die Nase sitzt mittig zwischen den Augen (Nasenwurzel auf Augenhöhe, Vorbild Poacher) – gilt für alle neuen und überarbeiteten Gegnerbilder.
17d. **Standhöhe (23.12. Nutzer):** Bei jedem neuen oder umgezeichneten Gegner fest im echten Kampf testen: Stehende berühren sichtbar den Boden (Füße auf der Schattenlinie, auch beim Atmen und nach Angriffen), nur echte Flieger und Schwebende schweben, mit abgesetztem Schatten. Test `tests/standhoehe_t.py`.
17c. **Banner (08.12.):** Text-Banner nur noch bei Bossen (Intro), Runden-Banner und Biom-Intro. Keine Banner bei Elites, Event-Elites und vor Event-Kämpfen (`ev2/c30/elitebanner.js`); Infos stattdessen über Statussymbol/Absicht/Tooltip.

**Veröffentlichen**
18. `tools/release.sh` **nur auf ausdrückliche Ansage** des Nutzers. Version nennt der Nutzer (zuletzt 0.9.26 am 22.12.; Anzeige-Version per `LABEL=0.9.x`, ohne LABEL wird die letzte Stelle hochgezählt). Spieler sehen nie die Build-Nummer. **Immer aus der Arbeitskopie `/home/claude/abyss` starten** (Kopie von `main/source/godot`, vorher aktualisieren), mit `NODE_PATH=/home/claude/dev/tools/node_modules`; nie aus `/home/claude/main/source/godot` (Skript bricht dort ab, würde sich sonst selbst löschen). Danach prüfen, dass `updates/latest.json` online die neue Build-Nummer zeigt.
19. Nach JS-Änderungen alle `<script>`-Blöcke mit `node --check` prüfen. `build.sh` lädt danach die HTML headless (`tools/smoke.py`): nur bei „smoke ok“ ist der Build gültig (`SMOKE=0` überspringt).
20. Projekt-Sync (claude.ai-Projekt) macht Claude selbst, wenn verfügbar: erst `project_read`, dann `project_write`. Ohne claude.ai-Projekt (z. B. Claude Code auf dem PC) gelten die Dateien in `docs/projekt/`.
22. **Kartenrücken (09.12.):** Neue Rücken nur als Eintrag in `CARD_BACKS` (`ev2/c30/cardback.js`, Standard `abyss` = Abyssal Sigil). Jeder neue Rücken muss überall erscheinen, wo Rücken genutzt werden (Stapel, Ziehen/Mischen, verdeckte Belohnung, Abstimmungs-Marker auf Karte und Events, spätere Auswahl) – beim Einbau dort mit Bild prüfen. Animationen nur transform/opacity, dezent.
21. **Achievements:** Bei jeder neuen Subklasse, jedem neuen Elite-/Event-Elite-Gegner, Boss, Biom oder Event dem Nutzer passende Achievements vorschlagen (je Subklasse 2, je Elite/Boss mind. 1); eingebaut wird nur mit seiner Zustimmung. Achievements, die an Sammlungen hängen (alle Karten, alle Biom-Bosse, alle Elites, alle Subklassen …), lesen ihre Ziel-Liste zur Laufzeit aus den Spieldaten (`CARDS`, `BIOMES`, Elite-/Boss-Listen) und passen sich so automatisch an neue Updates an. Jedes Achievement muss auch auf Hard und Hard mit Modifikatoren erreichbar sein.

## Werkzeuge
Build verdichtet die HTML (SVG, Kommentare, Einrückung; `tools/shrink_svg.js`, Gegnerbilder lazy über `ev2/lazyart.py`) – zum Debuggen `SHRINK=0 LAZY=0`. Neuer Code darf SVG-Strings nicht per Regex auf `"` durchsuchen (außer `id`/`href`). Auf `dev`: `tools/fn.py` (Code nachschlagen, sucht in der gebauten HTML), `tools/build.sh`, `tools/sim.js` + `sim_bot.js` (Balance-Sim), `tools/gegnerliste.py`, Tests in `tests/`. Release: `tools/release.sh` in `/home/claude/abyss` (siehe Regel 18). Karten als Bild: `tools/render_card.py`.
