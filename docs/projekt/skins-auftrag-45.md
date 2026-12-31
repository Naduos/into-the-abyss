# Auftrag: Thema-Skins 4 und 5 einer Subklasse

**Gilt genauso für s6 und s7** (`<spec>_s6`, `<spec>_s7`): überall „s4 und s5“ durch die beauftragten Nummern ersetzen, alle vorhandenen Skins bleiben unverändert, die neuen müssen sich auch von s4 und s5 deutlich unterscheiden. `NUM=6,7` für die Bögen. Arbeitsdateien nur in einen eigenen Ordner `<spec>_arbeit` im Scratchpad, nie in `bau_*` oder `fertig_schau_*`.
Gilt für jeden Zeichner; welche Subklasse und welche Themen, steht in der Nachricht und in `docs/projekt/skins.md` („Thema-Skins 4 und 5“).

**Lesen:** `docs/projekt/skins.md` (Zeile der Subklasse im Stand, Plan 4 und 5, ganzer Abschnitt „Auftrag an jeden Zeichner“), `CLAUDE.md` 1b bis 1i, `ev2/c30/hero_rev/README.md` (allgemein und Subklasse), die Vorlage `ev2/c30/hero_rev/<spec>.js`, die vorhandene Datei `ev2/c30/hero_skins/<spec>.js` (Aufbau, gemeinsame Helfer, wie s3 gemacht ist).
**Ansehen:** `bilder/skins/<spec>/ruhe.png`, `bilder/skins/alle_24.png` (nichts doppelt). Maßstab ist jeweils die dritte Figur (Thema-Skin) in `bilder/skins/templar/ruhe.png` (Imker, vom Nutzer als Vorbild genannt), `bilder/skins/gladiator/ruhe.png` (Koch), `bilder/skins/thief/ruhe.png` (Not Santa), `bilder/skins/knockout/ruhe.png` (Hummer).

**Liefern:** `<spec>_s4` und `<spec>_s5` in allen Formen, angehängt an `ev2/c30/hero_skins/<spec>.js`, s1 bis s3 unverändert. `HERO_SKINS`: `kind:'theme'`, eigener englischer Name, kurzer trockener englischer Text im Ton der anderen, `note`.

**Wie der Imker-Thornwarden, sehr hochwertig (Wunsch des Nutzers):**
- Ein völlig anderes Thema, als die Klasse normal hat, auf den ersten Blick erkennbar, mit Witz und Liebe zum Detail: JEDES Teil der Figur wird ins Thema umgedeutet (Kopf, Frisur, Schultern, Rumpf, Gürtel, Beine, Schuhe, Waffe, Schild, Schwebendes, Effekte der Zustände).
- Dieselbe Person bleibt erkennbar (Gesicht, Hautton, Statur, Blick). Eigener Umriss und eigene Hauptfarbe, s4 und s5 deutlich verschieden voneinander und von s1 bis s3 (Silhouette und 75 px prüfen).
- Gezeichnet wie die besten vorhandenen Figuren: Material klar unterscheidbar (Stoff mit Falten in 3 bis 4 Tönen, Metall, Leder, Holz, Glas), dicke saubere Kontur, zwei bis drei große klare Motive, daneben ruhige Flächen. Kein billiges Karnevalskostüm, keine kleinteilige Wiederholung, nichts dünn Aufgesetztes, nichts grundlos Schwebendes.
- Waffe und Beiwerk folgen dem Thema und werden natürlich am Griff gehalten.
- Jeder Skin bekommt einen eigenen Tod mit eigener Idee (Muster in den vorhandenen Skins), Ruhe-Clips passen zu den geänderten Teilen, langer Stoff, Haar und Federn haben eigene gedämpfte Bewegung.
- Größe: Ziel höchstens Vorlage plus 40 KB; viele kleine Formen zu einem Pfad zusammenfassen. Keine Filter.

**Ablauf:** erst beide Standbilder zeichnen, vergrößert (Gesicht, Hände, Schaustück) und in 150 und 75 px ansehen, überarbeiten bis 4,8, dann animieren. Schläge in 1/30-s-Schritten prüfen (1e, 1f, 1h). Danach `NUM=4,5 python3 tools/skin_schau/bogen.py alles <spec>`, `NUM=4,5 … pruef <spec>`, `last <spec>`; jeden Bogen vergrößert ansehen.
**Fallen (31.12. gefunden):** Lose Schläuche, Schwänze, Ketten und Fangarme nie aus geraden Stücken mit eigener Kontur (sieht kantig aus): Umriss und Farbe je Glied trennen, runde Enden, in Kehren kürzere Glieder (Muster `KE`/`kette` in `acolyte.js`). Keine Formen, die an reale Hassgruppen, Religionen oder Personen erinnern (weiße Spitzkapuze). Übergänge im Tod (Figur zu liegendem Haufen) dürfen im Einzelbild nicht springen. Gesichter nie ganz dunkel färben (Ruß, Schminke, Schatten), das kann als Blackface verstanden werden: nur einzelne graue Flecken. Keine Federhauben indigener Völker nachbilden, auch nicht aus Versehen: Stirnband mit Zeichen, Zöpfe und ein Fächer mit dunklen Spitzen oder Zackenmuster hinter dem Kopf nie zusammen.
**Note:** ehrlich, mindestens **4,8** je Skin samt Bewegung, Angriffen und Tod. Darunter weiterarbeiten.
**Grenzen:** nur diese eine Skindatei ändern, nichts committen, nie stash/reset/Zweigwechsel. Höchstens 3 Browser insgesamt (`bogen.py` stellt sich an, eigene Skripte über `flock /tmp/skin_browser.lock`), Befehle unter etwa 60 s halten, Längeres aufteilen. Netzsuche nach Vorbildern erlaubt, nichts kopieren, keine Projekt- oder Personendaten in Anfragen. Nichts nachfragen, selbst entscheiden.
**Bericht (höchstens 12 Zeilen):** je Skin Name, Idee, Note, größte Schwäche, Tod; neue `pruef`-Meldungen, Teile und KB, Augenpunkte, was beim Einhängen zu beachten ist (Karten mit Originalteilen).
