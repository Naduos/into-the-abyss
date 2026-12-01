# Into the Abyss – Arbeitsregeln & Stand (ergänzt den Umzugsplan)

## Feste Regeln (vom Nutzer, gelten für jede Sitzung)
1. **Jede Karte hat ein eigenes Bild.** Keine zwei Karten teilen sich ein Artwork, auch keine neuen Karten. Bilder liegen in `CARD_ART` (54×54, Stil: kräftige Farben, dunkle Kontur, Glanzlinien) und werden über `SVG['card_' + key]` eingebunden.
2. **Neue Karten erscheinen automatisch im Glossar und in der Kartenvorschau der Klassenwahl** (HTML und Godot). Beides liest direkt aus `CARDS` (über `char`/`spec`). Neue Karten deshalb immer als normaler `CARDS`-Eintrag mit `spec` und `rarity` anlegen.
3. **Seit Version 3 ist die HTML die einzige Quelle.** Die exe zeigt sie 1:1. Änderungen nur in der HTML machen, dann `release.sh` ausführen. Der Godot-Nachbau (`core/`, `ui/main.gd`) ist nur noch Ersatz.
4. Für jede neue Spezialisierung: 2 Klassen-Modifikationen in `BUDDY_CLASS` (Build your Buddy) anlegen.
5. **Projekt-Sync macht Claude selbst**, auch für die HTML: zuerst `project_read`, dann `project_write` mit `local_path`.
6. **Jede neue Spezialisierung bekommt einen eigenen Soulforger-Tailored-Gift** mit ihren eigenen Mechaniken.
   - Die Karte kommt in `SOUL_CARDS` (`custom:true, crafted:true, cost:0`), mit eigenem Bild in `CARD_ART`.
   - Die Zuordnung steht in `GIFT_BY_SPEC`.
   - Die Karte erscheint dann automatisch im Soulforger-Glossar unter „Unique Cards“.
7. **Hover-Begriffe:** Jeder Begriff, der beim Drübermausen erklärt wird, wird im Kartentext nicht mehr erklärt und steht dort automatisch gelb, wie die Zahlen.
   - Technik: `kwHighlight` liest die Begriffe aus `cardKeywords`.
   - Neue Mechaniken brauchen deshalb einen `GLOSS_STATUS`-Eintrag und eine Zeile in `cardKeywords`.
   - Abweichende Wortformen kommen in `KW_TERMS` (z. B. Mark/Marks/Marked).
8. **Karten überall gleich bedienbar** (`CARD_GLOBAL`):
   - Rechtsklick auf jede Karte in jedem Bildschirm zeigt die Upgrade- und Foil-Versionen. Linksklick öffnet keine Details mehr, auch nicht im Deck.
   - Drübermausen erklärt immer die Begriffe.
   - Das läuft automatisch für alles, was mit `makeCard` gebaut wird (`el._card`). Neue Bildschirme brauchen dafür nichts Eigenes.
9. **Nur veröffentlichen, wenn der Nutzer es sagt** (seit 24.11.). `release.sh` erst auf ausdrückliche Ansage.
10. **Acolyte-Karten, die mit der Corruption wachsen, verändern sichtbar ihr Bild** (seit 25.11., gilt auch für zukünftige Karten). Das läuft automatisch für jede Karte, bei der `tiersOf(d)` greift (`corLevelOf`, `corFxHTML`, Klassen `cor1`–`cor4` in `makeCard`):
    - +10: violettes Pulsieren am Bildrand, aufsteigende Funken.
    - +25: Adern kriechen aus den Ecken.
    - +50: mehr Adern, das Bild verzerrt kurz, der Kartenrand glüht. Oben rechts erscheint ein Auge.
    - +100: dasselbe Auge wie bei +50, aber dreimal so oft (alle 8 s) und reihum an 5 Stellen im Bild (Reihenfolge je Karte gemischt; 5 Augen mit je 40-s-Zyklus `corEyeCyc5`/`corSwirl5`/`corBlink5`, um 8 s versetzt). Der Rahmen pulsiert violett-grün. Keine Tentakel.
    - Das Auge erscheint aus einem violetten Wirbel (`eyeAt`), blinzelt zweimal und verschwindet wieder im Wirbel. +50: nur jede 6. Runde (Zyklus 24 s, `corEyeCyc`, `corSwirl`, `corBlink`) oben rechts. Jede Karte hat ihren eigenen Zeitversatz (`--eo` aus der Karten-ID).
11. **Acolyte-Karten: Vorschau auf die 100-Corruption-Version** (seit 25.11., gilt auch für zukünftige Karten). Beim Drübermausen über jede Acolyte-Karte (`spec:'acolyte'`) erscheint neben der Karte halbtransparent ihre 100-Corruption-Version, auf dunklem Kasten (`corAltCard`, `#kwCor` in `showKeywords`):
    - Überall: in der Hand, im Deck, bei Belohnungen und im Glossar (auch ohne Run).
    - Technik: `CORR_OVERRIDE = 100` während die Vorschau-Karte gebaut wird (`corruptionOf` liest es zuerst).
    - Nur unter 100 Corruption: „At 100 Corruption“. Ab 100 gibt es keine Vorschau (Nutzerwunsch).
12. **Corruption fällt nie unter 0** (seit 25.11., für Karten mit negativer Corruption, z. B. `corrupt:-5`). `addCorruption` begrenzt auf 0–100. Bei Minus zeigt der Held „−n Corruption“ (nur die echte Änderung), und fällt er dadurch eine Stufe zurück, kommt ein Hinweis („… is calming down“). Der Kartentext zeigt „−5 Corruption“.
13. **Gegnerliste immer aktuell halten** (seit 25.11.). Werden neue Gegner eingeführt oder Gegner-Aktionen geändert (auch Elites, Bosse, Minions), wird danach die Projekt-Datei `into-the-abyss/gegnerliste.md` neu erzeugt und hochgeladen. Generator: `python3 /home/claude/tools/gegnerliste.py` (liest die Daten aus `src/game.html`, schreibt `/home/claude/work/gegnerliste.md`), dann `project_read` + `project_write`.
14. **Event-Übersicht immer aktuell halten** (seit 28.11.). Jede Änderung an einem Event (Werte, Chancen, neue Events) wird sofort in die Projekt-Datei `into-the-abyss/events-uebersicht.md` übernommen (allgemein / pro Biom, alle Werte und Chancen). Lokale Kopie `/home/claude/out/events-uebersicht.md`.
15. **Jedes Event bekommt einen Startbildschirm mit Szenenbild** (EVBG/EVBG2) im Stil von Forge/Arena/Anomaly: Kicker „Event“, großer Titel, Geschichte in 2 Absätzen, Optionen als bebilderte Karten (höchstens 2–3 normale Knöpfe). Figuren und Objekte der Szene stehen am Rand (nicht unter den Optionskarten), stehen auf dem Boden und schweben nicht.

16. **Kartenfarbe nur nach Kartentyp** (seit 29.11.): Angriff = rot, Skill = lila, Block = blau, Power (früher Buff) = gelb (`.card.attack/.skill/.block/.buff`). Keine Klassen- oder Subklassen-Hintergründe (die alten `.card.c-assassin`-Farben sind entfernt). Neue Karten bekommen einfach den passenden `type`.
17. **Wenig Schwebetexte** (seit 30.11.): Kein neuer Schwebetext für etwas, das schon ein Symbol, eine Leiste oder eine Zahl zeigt (Block, Energie, Cheer/Boo/Momentum, Statusbuffs, Taunt …). Neue Mechaniken bekommen ein Statussymbol statt eines Textes. Technik: Statusnamen-Float in `applyStatus` entfernt, Sperrliste `C3_FLOAT_MUTE` (c30/mech.js) als Wrapper um `floatText`. Schwebetext nur noch für Schaden/Heilung, Ausweichen/Immun, Fehlschläge und echte Einmal-Ereignisse.
18. **Buffs stapeln immer** (seit 30.11., gilt für alle neuen Buffs; Übersicht `into-the-abyss/buffs-mehrfach.md`): Jede weitere Kopie eines Buffs muss ein spürbarer Vorteil sein, so wie man es erwartet.
    - Zahlen-Buffs (die Zahl ist ein Betrag): Die Zahl addiert sich automatisch (`buffApply`). Die Wirkung liest einfach `u.status[key]`, **nicht** zusätzlich `bcp()`.
    - Schalter/Stufen-Buffs (Status `flag` oder Zahl = Stufe): in `BUFF_LEVEL_KEYS` eintragen (Schalter-Buffs mit `flag` werden automatisch eingetragen). Die Wirkung mit `bcp(u, key)` multiplizieren (Summe der Kopien, Foil 1,5) bzw. `c3Cps(u, key)` für Anzahl-Steigerungen (Ziele, Melodien, Rettungen …). Die einzelnen Kopien stehen in `u.bcl[key]` ({n, foil}).
    - Gibt es keine sinnvolle Steigerung: Zieht die Karte bei schon aktivem Buff 2 Karten (`C3_BUFF_DUP_DRAW`), mit Text auf der Karte.
    - Grenzen setzen, wo nötig (z. B. Schadensreduktion max. 75 %). Neue Buffs in `buffs-mehrfach.md` eintragen und mit 1×/2×/Normal+Upgrade/Foil testen (`/tmp/stack.py`).
19. **Edelsteine auf möglichst vielen Karten** (seit 30.11.): Ein Edelstein soll auf jede Karte passen, die er sinnvoll verbessert, und dort mit seiner eigenen Wirkung wirken.
    - Damage-Edelstein: erhöht jede Schadenszahl (`GEM_FLEX.dmg`: Felder und Buffs; kartenspezifisch `C3_FLEX_CARD`; Imprint-Werte).
    - Karten, die direkt Schaden machen, ohne Grundschaden zu haben (`c3IsDirect`, z. B. „X damage per stack“, „takes damage equal to …“): Der Damage-Edelstein gibt +X auf jeden Treffer. Poison/Burn/Ice/Lightning/Bleed/Toxin/Mark/Dream/Vampire wirken auf jeden Treffer der Karte.
    - Verstärker-Karten und Buffs mit Schadenszahl (nächster Angriff +X, Spirit Wolf, Hour of Awakening, Embrace the Void …) tragen Debuff-Edelsteine auf den Schaden, den sie erzeugen (`s.carry`).
    - Neue Karten mit Schadenszahl in einem neuen Feld: das Feld in `GEM_FLEX.dmg.fields` eintragen; Buffs mit Schadenszahl in `GEM_FLEX.dmg.buffs`; Buffs mit eigenem Schaden in `C3_CARRY_DIRECT` und den Schaden in `c3CrRun(c3CrGet(h, key), …)` einpacken.
20. **Versionsnummern nur noch 0.6.x** (seit 01.12., Nutzerwunsch, gilt bis er etwas anderes sagt): `release.sh` ohne `LABEL` zählt die letzte Stelle hoch (0.6 → 0.6.1 → 0.6.2 …). Die interne Build-Nummer läuft weiter (steuert das Update). 0.7 und 0.8 waren zu schnell.
21. **Abstimmungen:** Der Host kann keine Stimme eines Spielers überspringen (Nutzerentscheidung 01.12.).
22. **Kartentyp „Power“ statt „Buff“** (seit 01.12.): Karten mit `type:'buff'` heißen im Spiel „Power“-Karten (Anzeige `TYPE_NAME.buff = 'Power'`, interner Typ bleibt `'buff'`, damit Edelsteine, Vanish, Radius usw. unverändert laufen). Neue Karten mit `type:'buff'` sind automatisch Power-Karten; in Texten immer „Power card“ schreiben. „Buff“ heißen nur noch Status-Effekte (Might, Fortify …). Der frühere Brawler-Status „Power“ hieß kurz „Wind-Up“ und heißt jetzt **„Might“** (siehe unten, Strength/Might) (Umbenennung beim Bauen in `c30.py`, ausgenommen Star Power, Arcane Power, Riches to Power und der Djinn-Wunsch „Power“).
23. **Nie zwei Karten mit gleichem Namen** (seit 01.12.): Gibt es einen Namen schon, wird immer eine der beiden umbenannt (meist die neuere). Umbenennungen in `ev2/c30/names.js`; beim Laden steht eine Warnung „DOPPELTE KARTENNAMEN“ in der Konsole und `C3_DUP_NAMES` listet sie. Bisher umbenannt: Gladiator Feint → False Opening, Gladiator Quick Jab → Trident Jab, Gladiator Shield Bash → Shield Slam, Knockout Focus → Stare Down, Melody Tempo → Upbeat, Melody Lullaby → Cradle Song, Elemental Overclock → Mana Surge, Pop Idol Grand Finale → Final Bow.

## Kartenerweiterung – fertig (22.11.2026)
- **Umfang:** Alle 21 Spezialisierungen haben 18 neue Karten (je 4 common, uncommon, rare, epic und 2 legendary). Das sind 378 neue Karten, insgesamt 698 Karten mit 698 eigenen Bildern. (Die 18 Acolyte-Erweiterungskarten sind seit 25.11. durch die Excel-Karten ersetzt.)
- **Quellen:** `exp/NN_spec.js` mit `addExpansion({karten},{bilder})`.
  - `exp/inject.py` setzt sie zwischen die Marker `KARTEN-ERWEITERUNG START/ENDE`.
  - Das Skript bricht bei doppelten Schlüsseln ab.
- **Nur vorhandene Mechaniken.** Godot bekommt die Karten deshalb über den Datenexport.
- **Werte-Konventionen:**
  - Mage-Karten in Werten vor `MAGE_BUFF`.
  - Knight-Karten in Endwerten.
  - (Alt, seit 25.11. entfernt: Acolyte-Karten ohne eigene Stufen bekamen `ACOLYTE_TIERS`.)
- **Balance** (Simulation, 10 Runs pro Spezialisierung, erreichter Raum, Schnitt über alle 10,1 → 10,8):
  - Acolyte ist mit etwa 25 am stärksten, schon nach zwei Nerf-Runden. Eine eigene Balance-Runde ist sinnvoll.
  - Executioner (damals „Assassin“) 11,3 → 13,1.
  - Der Rest liegt im Rauschen.

## Seit Version 3: Die exe zeigt die HTML (eine einzige Quelle)
- **Grund:** Der Nutzer will, dass Aussehen und Bedienung exakt der HTML entsprechen.
- **Umsetzung:**
  - Plugin `addons/godot_wry` (MIT, Release-Binärdateien, vom Nutzer freigegeben). Unter Windows nutzt es WebView2.
  - `ui/web.tscn`/`web.gd` lädt `res://web/index.html`.
  - `tools/build_web.py` baut `web/` aus der HTML: Google-Schriften und PeerJS kommen lokal mit, die Schriften als woff2 mit `importer="keep"`.
- **Folgen für die Arbeit:**
  - Regel- und Oberflächen-Änderungen werden nur noch in der HTML gemacht.
  - `release.sh` übernimmt sie automatisch, `build_web.py` läuft dort mit.
  - Die Godot-Engine (`core/`) und die native Oberfläche (`ui/main.gd`) bleiben nur als Ersatz, falls das WebView fehlt. Sie müssen nicht mehr nachgezogen werden.
- **HTML-Brücke** (Block `GODOT`/`GD` vor `initRoom`; im Browser inaktiv, `window.ipc` fehlt dort):
  - `godotRoom`: Der Host ist per Code (PeerJS) und per IP (ENet in der exe) gleichzeitig erreichbar. Gäste geben einen Code oder eine IP ein.
  - Die Lobby zeigt LAN-IP, Internet-IP und den UPnP-Stand.
  - Exit beendet die exe, F11 schaltet Vollbild.
- **Nachrichten:**
  - Seite → exe: `net_host`, `net_join`, `net_send`, `net_leave`, `quit`, `fullscreen`, `ready`.
  - exe → Seite: `net_ok`, `net_err`, `net`, `peer_left`, `info`.
  - Beim Verbinden per IP wird die Version geprüft (`version.json`).
- **Tests:**
  - `tests/web_net_test.gd` (ENet ohne Fenster): OK.
  - Koop-Simulation zweier Seiten im exe-Modus: OK.
  - Inhalt der pck geprüft.
  - Das Fenster selbst ließ sich unter Linux nicht testen: Die Linux-Bibliothek des Releases stürzt ab (GTK), und das Bauen aus dem Quellcode wurde blockiert. Der Windows-Test liegt beim Nutzer.
- **`APP_ENGINE` in `boot/boot.gd`** (jetzt `4.4.1-wry1`): Erhöhen, wenn eine neue exe oder DLL nötig ist. Dann `release.sh --full`.

## Godot-Version 2 (native Oberfläche, jetzt nur noch Ersatz)
- **Oberfläche komplett:**
  - Titel, Spezialisierung, Formation, Biom, Karte, Kampf, Belohnung, Lager, Shop, Events, Deck.
  - Glossar mit Karten, Status und Edelsteinen.
  - Statistik für Kampf und Run.
  - Gold senden (25 % Steuer).
  - Edelsteine einsetzen und fusionieren.
  - Biom-Hintergründe und Animationen (Ausfall, Treffer, Schild).
- **Koop (`ui/net.gd`):**
  - ENet über Port 24565 UDP, dazu UPnP-Versuch.
  - Lockstep: Der Host bestätigt jede Aktion (`host_commit`), Gäste schicken Anfragen. Der Host prüft, ob der Held dem Spieler gehört.
  - Beim Verbinden wird die Version verglichen.
  - In der Lobby verteilt der Host die Helden auf die Spieler.
- **Tests:**
  - `tests/coop_test.gd` (2 Instanzen, gleicher Zustand bis Raum 3).
  - `tests/ui_shot.gd`, `tests/ui_long.gd`, `parity.sh`.

## Auto-Update über GitHub (eingerichtet)
- **Repo:** https://github.com/Naduos/into-the-abyss (öffentlich, Branch main). Lokaler Klon: `/home/claude/into-the-abyss`.
- **Hosting:** Keine GitHub-Releases (das gh-Token ist ungültig). Die Dateien liegen direkt im Repo und werden über raw.githubusercontent geladen:
  - `updates/latest.json`
  - `updates/game-<v>.pck`
  - `download/IntoTheAbyss.zip`
- **Start (`boot/boot.gd`):**
  - Fragt `latest.json` ab.
  - Lädt eine neuere pck, prüft SHA-256 und speichert sie als `user://update.pck`.
  - Danach startet das Spiel.
- **Release:** `tools/release.sh` (bzw. `--full` für neue exe/zip). Das Skript:
  - übernimmt die HTML und baut;
  - zählt die Version hoch;
  - exportiert die pck und schreibt `latest.json`;
  - kopiert den Quellcode ins Repo, committet und pusht.
- **Nutzer:** Er sagt nur „veröffentliche ein Update“, Claude erledigt den Rest. Wer schon die zip mit Version 2 hat, wird beim Start automatisch aktualisiert.
- **SmartScreen:** Die Warnung verschwindet nur mit einem kostenpflichtigen Code-Signing-Zertifikat. Bis dahin pro PC einmal „Weitere Informationen → Trotzdem ausführen“ wählen. Das steht auch in der README.

## Musik & Sound (seit Version 4)
- Alles wird live erzeugt (WebAudio), es gibt keine Audiodateien.
- Der Code steht in der HTML zwischen `/* === AUDIO START/END === */`. Entwicklungskopie: `src/audio/engine.js` + `songs.js`.
- **Lieder (`SONGS`):** Notation über Tonleiterstufen; je Lied etwa 2–2½ Minuten, `loopBar` überspringt beim Loop das Intro.
  - title: makabrer Walzer, d-Moll
  - night: Gruselswing, c-Moll
  - forest: dorischer Jig, 6/8
  - mountain: Zwergenmarsch, a-Moll
  - desert: E phrygisch-dominant, Maqsum-Rhythmus
- **Wann was spielt:** `AUDIO.music()` wird in `showTitle` (Titel) und in `showBiomeIntro`/`setBiomeBg` (Biom) aufgerufen; der Wechsel wird übergeblendet.
- **Soundeffekte:** `AUDIO.sfx('card', typ)` in `playCard`, `AUDIO.sfx('hit', {hero, blocked})` in `dealDamage`; mehrere Varianten, zufällige Tonhöhe.
- **Optionen:** Anzeige (Fenster/Randlos/Vollbild; Randlos nur in der exe, F11 wechselt), Lautstärke für Gesamt, Musik und Sound (`OPT.vol/music/sfx`). Die exe bekommt den Anzeigemodus über `display`.
- **Kosten:** Beim Abspielen etwa 7 % CPU. Hörproben offline zu rechnen ist sehr langsam (mehrere Minuten pro Lied); der Nutzer will keine Hörproben mehr.

## Weitere Änderungen in Version 4
- **Akolyth:** „Moment of Clarity“ gibt 5 statt 7 Sanity, Akolyth −5 max. Lebenspunkte. Simulation: 22,4 (vorher ca. 25), weiterhin am stärksten.
- **Reality Distortion (veraltet, siehe 25.11. „Reality Distortion neu“):** Die volle Stufe kommt schon ab 9 Dream. Vorher konnte die 10er-Stufe nie auslösen, weil der Gegner bei 10 sofort einen Nightmare bekam. Reihenfolge jetzt: erst Nightmare, dann bringt die Karte neuen Dream.
- **Nightmare-Animation:** Ein schwarzer Schattentotenkopf erscheint über dem Gegner (`nightmareSkull`).
- **Assassinen-Spezialisierungsbild:** Das schwebende Dreieck an der rechten Schulter ist entfernt.
- **exe-Symbol:** das Assassinen-Spezialisierungsbild (`icon.png`/`icon.ico`). `tools/set_exe_icon.py` schreibt es nach dem Export direkt in die exe, ohne rcedit; `release.sh --full` erledigt das.

## Version 5 (22.11.2026, abends)
- **Vollbild:** Exklusives Vollbild war schwarz, weil sich das WebView damit nicht verträgt. Jetzt gilt: „Fullscreen“ = `MODE_FULLSCREEN`, „Borderless“ = Fenster ohne Rahmen in Bildschirmgröße (`_display` in `web.gd`).
- **Programmdateien aktualisieren sich selbst** (`_self_update` in `web.gd`):
  - `latest.json` enthält `files` (SHA-256 von exe und DLL) und `zip_url`.
  - Weicht eine Datei ab, lädt das Spiel die Zip, prüft die Prüfsumme und benennt die laufende Datei in `*.old` um; die neue Datei kommt an ihre Stelle.
  - Wirkt ab dem nächsten Start.
  - Test: `tests/self_update_test.gd` mit lokalem Server: OK.
  - Grund: Das Explorer-Symbol steckt in der exe, ein pck-Patch konnte es nicht ändern.
  - `release.sh --full` setzt `files` neu, ein normaler Release übernimmt die alten Werte.
- **Heldenwahl:** Kein Held ist mehr vorausgewählt (`partySel = []`).

## Version 6 (22.11.2026, 22 Uhr)
- **Biom-Affixe skalieren** über `AFX()` mit `S.biomeIdx` (steigt nur beim Biomwechsel). Werte von Biom 1 bis 4:
  - Stoneskin 3/5/7/9 Block
  - Rockslide 5/8/11/14 Schaden
  - Verdant Bloom, Iron Veins und Overgrowth 25/35/45/55 %
  - Blood Moon 15/20/25/30 %
  - Restless Dead 30/45/60/75 % Leben
  - Witching Hour +2/3/4/5 pro Stapel
  - Scorching Sun 1/2/2/3 Burn
  - Sandstorm 15/20/25/30 % Fehlschlag
  - Shifting Sands Weak 1/2/3/4 Runden
  - Nature's Healing alle 5./4./3./2. Runde
- Die Texte der Affixe sind Getter und zeigen die aktuellen Werte; die Biom-Ankündigung zeigt „Level N“.
- **Chain Reaction:** Detonate 1 statt 2.
- **Runebinder-Passiv „Lasting Etch“ neu:** Nach jedem Sieg bekommt eine zufällige Angriffskarte im Team dauerhaft +2 Schaden (Edge ★) und eine zufällige Fertigkeits- oder Blockkarte dauerhaft +2 Block (Ward ★). Das passiert erst nach `clearSoulState`, damit vorübergehende Prägungen nicht mit dauerhaften verschmelzen.

## Version 7
- **Option „Borderless“ entfernt:** Das randlose Fenster blieb in der exe ebenfalls schwarz bzw. funktionierte nicht. Es gibt nur noch „Window“ und „Fullscreen“ (`MODE_FULLSCREEN`). Eine alte Einstellung „borderless“ wird als „fullscreen“ behandelt; F11 schaltet zwischen Fenster und Vollbild.

## Version 8–9 (23./24.11.2026)
- **Formation:** Porträt und Name zeigen die gewählte Spezialisierung statt der Klasse.
  - `heroPortrait(id, w, true)` zeigt im Run das Bild aus `SPEC_ART`, beim Akolythen die jeweilige Corruption-Stufe.
  - `heroLabel(id)` liefert den Spec-Namen.
  - Beides gilt automatisch auch für neue Spezialisierungen. Das Event-Bild im „Build your Buddy“-Event nutzt ebenfalls das Spec-Bild.
- **Acolyte – Corrupted Mind:**
  - Zu Rundenbeginn (Sanity-Verlust durch Corruption) hat es schon funktioniert: Zug weg, Energie 0, Sanity wieder voll.
  - Neu: Fällt die Sanity während seines Zugs auf 0 (Sanity-Kosten einer Karte oder Corruption über 100), endet sein Zug sofort nach der Karte. Die Energie geht auf 0, die Sanity wird voll (`corruptMind`, `checkMindBreak` am Ende von `playCard`).
  - Erreicht er 0 außerhalb seines Zugs, bleibt die Sanity auf 0; den nächsten Zug verliert er dann über `eldritchTurnStart`.

## Version 10 (24.11.2026, veröffentlicht als Update)
- **Taunt:**
  - Wirkt nur auf dem vordersten Platz und bricht ab, wenn der Taunter verschoben wird.
  - AoE- und Splash-Angriffe bleiben, wie sie sind.
  - Ein Gegner, der sonst nicht angreifen würde, schlägt zusätzlich zu.
  - Gegner mit Taunt im Kit stehen vorne (Boss > Elite > normal).
- **Drop-Tabellen pro Biom** (`DROP`, `dropRarity`, `rollGem`):
  - Elite-Kämpfe geben mindestens Uncommon.
  - Bosse geben mindestens eine Legendary-Karte, alle Karten ab Epic und Gems ab Rare.
- **DoTs und Kampfende:**
  - Burn und Poison ignorieren Block, auch bei Helden.
  - Blood Moon und Restless Dead wirken nur auf Gegner.
  - Wer im Kampf fällt, bekommt in diesem Kampf keine Belohnung.
- **Gegner:** Heilungen sind verdoppelt (`ENEMY_HEAL_MULT`).
- **Zug-Steuerung:**
  - Der Hinweis „turn ended“ in der Mitte ist weg.
  - „Resume Turn“ lässt einen Helden weiterspielen, solange noch nicht alle fertig sind. Ausnahme: ein erzwungenes Ende (`forcedEnd`).
- **Biom-Anzeige:** Der Affix-Tooltip erscheint nur noch am Affix-Symbol.
- **Stats:**
  - Heilung ist aufgeteilt in Selbstheilung und Teamheilung.
  - Payback zählt als Buff.
- **Soulforger:**
  - Alle 21 Specs haben eigene Gifts (`GIFT_BY_SPEC`).
  - Das Glossar hat einen Abschnitt „Unique Cards“.
  - Karten, die etwas erschaffen (`craft` / `createCard`), zeigen beim Hover die erschaffene Karte.
- **Belohnungsbildschirm:** Die Kartenspalten haben eine feste Breite (gleiche Abstände).
- **Glossar:**
  - Karten stehen in festen Spalten (150 px).
  - Im Run öffnet „Glossary“ direkt die Karten der eigenen Spec; „← View all subclasses“ führt zur Übersicht.
- **Guard-Tooltip:** zeigt nur volle 10er-Prozente.
- **Handkarten:** Ein Drittel der Karte liegt unter dem Bildschirmrand. Beim Drübermausen hebt sich die Karte ganz heraus.
- **Rundenende:** Alle Handkarten aller Helden werden abgeworfen, auch Karten, die nach dem eigenen Zugende (z. B. durch Verbündete) gezogen wurden.
- **Weniger Text im Kampf:**
  - Kein „<Held>'s hand“ mehr über der eigenen Hand; der Hinweis beim Zuschauen bleibt.
  - Keine Klassen- und Spec-Namen unter den Helden.
  - Gold-Anzeige: nur der ⇄-Knopf hat einen Rahmen, dann Münze und Zahl in einer Zeile, ohne Heldenname.
- **Taunt-Anzeige:** Das rote Wut-Symbol (`syncRage`) erscheint über den Gegnern, solange ein Held provoziert, und über den Helden, solange ein Gegner provoziert.
- **CC-Immunität:**
  - Ein Gegner kann nur jede zweite Runde seinen Zug verlieren (Frozen, Corrupted Mind, Stuns).
  - Nach einem verlorenen Zug ist er immun, bis er wieder gehandelt hat (`e.ccImmune`). Das zeigt ein Status-Symbol „CC Immunity“.
- **Handkarten:** Die Hand wird nur neu aufgebaut, wenn sich wirklich etwas ändert. Die Karte unter der Maus bleibt angehoben (`keephov`). Vorher wackelten Karten, wenn ein Mitspieler spielte.
- **Lagerfeuer, Belohnung, Shop:** Aktionen anderer Spieler im Post-Bildschirm lösen bei einem selbst kein Neuzeichnen mehr aus (`runQueue`, `reflow`).
- **Bag** (vorher „Gems“): zeigt Gold mit „Send Gold“ und die Gems. Die Goldanzeige unten links bleibt.
- **Heldenwechsel unten links:** zeigt den Spec-Namen.
- **Assassine unsichtbar:**
  - Solange `invis` aktiv ist, ist er dauerhaft fast durchsichtig (`.stealthed`, `.stealthbody` im Spec-Bild).
  - Die Vanish-Animation im Leerlauf kommt nur noch alle 60 s statt alle 12 s.
  - Andere Helden mit `invis` werden halbtransparent.
- **Schadensvorschau beim Ziehen einer Karte:**
  - Über jedem Gegner steht, wie viel Schaden er nehmen würde, mit Block-Anteil und ☠, wenn er stirbt.
  - Die Anzeige sieht aus wie die Schadensanzeige über den Helden (`.incoming`, Schwert- und Schildsymbol), ohne Minuszeichen. Zufallsbereiche stehen als „0 – 6“.
  - Tödlicher Schaden zeigt einen goldenen Totenkopf (`INC_ICON.skull`, so groß wie das Schwert), über Gegnern und über eigenen Helden.
  - `simulatePlay` spielt die Karte auf einer tiefen Kopie von `S` (`pvClone`) durch. Dabei gilt:
    - `PREVIEW` lässt `sleep` sofort zurückkehren.
    - Die Anzeige-Funktionen in `PREVIEW_STUBS` sind stumm (Wächter `if(PREVIEW) return;` am Funktionsanfang).
    - DOM-Elemente in der Kopie sind Attrappen.
    - Am Ende werden der echte Zustand und der Zufalls-Seed zurückgesetzt.
  - Die Vorschau läuft für jede gezogene Karte, auch für indirekten Schaden (Nightmare, Detonate, Poison).
  - Bei Zufallskarten laufen 12 Proben, angezeigt wird der Bereich (min–max).
  - Neue Funktionen, die etwas anzeigen und aus `playCard` heraus aufgerufen werden, müssen in `PREVIEW_STUBS`.
- **Build your Buddy:** Die Buddy-Karte lässt sich upgraden; alle Werte steigen um 50 % (`upgradeKind` = `buddy`).
- **Karte:**
  - Nie zwei Lagerfeuer hintereinander (`S.lastRoom`), außer über ein Event.
  - In den ersten 5 Räumen gibt es keinen Shop.
- **Shop:** Ein Angebot ist −50 %, eines −30 % (Karten oder Gems, nicht das Verkaufen). Alter Preis durchgestrichen, Prozent-Badge daneben.
- **Bestätigung pro Spieler:** „Leave“ in Events und „Continue“ in der Biom-Vorschau müssen alle Spieler drücken (`playerSlots`, `ev.leaveOk`, `S.biomeOk`). Der Button zeigt „Waiting… (1/2)“.
- **Morrgan (Gestaltwandler), neu:**
  - Er verwandelt sich nur noch bei der Unterbrechung. Sie kommt nach `shiftLimit()` Karten: 5 + 3 pro lebendem Held, also 8, 11, 14 oder 17.
  - Die Unterbrechung beendet den Heldenzug regulär (erzwungen, kein Resume). Er verwandelt sich mit Formeffekt, dann folgt der normale Gegnerzug und die Helden starten neu mit 4 Karten.
  - Formeffekte (n = Nummer der Verwandlung, wird also immer stärker):
    - Bär: Block 10 + 6n und heilt 15 %.
    - Falke: Strength 2 + n für den ganzen Kampf.
    - Schlange: Gift 3 + 2n auf alle Helden.
  - Wolf ist nur die Startform.
- **Resonating:** Alle Werte +50 %, auch Karten ziehen, Energie, Buffs, Debuffs, Imprint- und Craft-Anzahl.
- **Echo (Imprint ×2):** Getestet: Buff- und Vanish-Karten werden doppelt gespielt. Neu werden auch Soulbinder- und Eldritch-Effekte (Craft, Link, Imprint, Dream …) wiederholt; vorher liefen sie nur einmal. Flag-Buffs wie Soul Anvil können sich nicht stapeln.
- **Kampfhistorie:** Stats → „History“ zeigt pro Runde, wer was gespielt hat, mit Schaden, Block, Heilung und Status-Effekten.
  - `histBegin`/`histEnd` laufen um `playCard`, `enemyAct`, `servantsAct` und `checkPunch`.
  - `histAdd` wird in `dealDamage`, `heal`, `gainBlock` und `applyStatus` aufgerufen.
  - Gift- und Brand-Ticks bekommen eigene Zeilen.
  - Entfernte oder verbrauchte Stapel stehen vorne, mit Pfeil zum Ergebnis, z. B. „20 Mark removed from X → 35 damage to X“. Dafür vergleicht `histBegin`/`histEnd` die Status vorher und nachher. (Nach Version 10, noch nicht veröffentlicht.)
- **Kartentexte:** Hover-Begriffe sind gelb, und ihre Erklärungen sind aus dem Text entfernt (Taunt, Crit, Armors, Payback-Heilung, Corrupted Mind, Soulcraft „vanishes“).

## Version 11 (24.11.2026)
- **Lagerfeuer:** „Rest“ zeigt beim Drübermausen die aktuellen und die Leben nach dem Rasten.
- **Gegnertyp-Symbol** hinter dem Namen normaler Gegner: Tank, Berserker, Specialist, Archer, Warlock, Mage, Summoner, Healer.
  - Kommt aus `ecls` (Feld `cls` in `BIOME_ENEMIES`), mit Kurzbeschreibung als Tooltip (`ENEMY_ROLES`).
  - Neue Gegner brauchen ein `cls`.
- **Thousand Cuts:** immer Vanish, keine Fleeting-Verdopplung mehr.
- **Replay-Tax-Bug:**
  - Ursache: Eine gespielte Karte wurde erst am Ende von `playCard` als „gespielt“ gezählt, und ihr Aufpreis wurde dort auf 0 gesetzt.
  - Zog sich die Karte während ihres eigenen Effekts wieder (Ziehen mit Mischen), kostete sie nicht mehr.
  - Jetzt wird sie sofort beim Ausspielen gezählt. „Returns!“ (Rückkehr nach Kill) bleibt ohne Aufpreis.
- **Drunk Master:**
  - Linke Hand steht still, nur der Flaschenarm bewegt sich.
  - Focus: Die Ziele aller Treffer werden vorher gewürfelt. Gehen alle auf denselben Gegner, crittet jeder Treffer („Focus!“).
  - Pass the Hangover überträgt nur, wenn das Ziel den Treffer überlebt, mit Anzeige „Hangover → Weak“.
  - Plunder stiehlt einen Buff pro Ziel: Taunt → Taunt, Strength → Power (max. 3), Bulwark → Guard, Intangible → Invisible.
  - Taunt der Gegner gilt als Buff.
  - Offensive und Defensive werden beim Drübermausen über die Karte erklärt.
- **Anzeigen über Helden** stapeln sich in `.hudstack`, damit nie zwei übereinander liegen. Von unten nach oben: Ranger-Zähler, eingehender Schaden, Soulbinder-Imprint-Zähler.
- **Fenstergröße:** Die exe merkt sich Größe und Position im Fenstermodus (`user://window.cfg` in `web.gd`).
- **Kartentext:** Passt er nicht, wird er schrittweise kleiner (`fitCardDesc`, bis 7,5 px).
- **Mark-Chain:** Kein Verdopplungs-Code gefunden. Ein durch Detonate getöteter Gegner gab seine Marks an einen anderen ab, dort wurden sie addiert.
- **History:** zeigt entfernte und verbrauchte Stapel („20 Mark removed from X → 35 damage“).

## Version 12 (26.11.2026, veröffentlicht als Update)
- **Marks springen nicht mehr über.** Stirbt ein markierter Gegner, mit oder ohne Detonate, sind seine Marks weg.
- **Angriffsarten auch für Heldenkarten** (wie bei Gegnern): Front Attack, Back Attack, Area Attack, Splash Attack, Piercing Attack.
  - Das Keyword steht ganz vorne auf der Karte und wird beim Drübermausen erklärt. Normale Angriffe haben kein Keyword.
  - Die Angriffsart kommt aus `s.atkType` (in `stats`): `d.atk`, sonst `aoe` → Area, `chain`/`extra` → Splash. Bestehende Karten sind nur beschriftet, ihre Wirkung ist unverändert.
  - Neue Karten können `atk:'front'|'back'|'pierce'|'splash'|'aoe'` setzen:
    - Front und Back brauchen kein Ziel.
    - Pierce trifft den Gegner dahinter mit halbem Schaden.
    - `atk:'splash'` trifft die direkten Nachbarn.
- **Street Fighter at Night:** Finisher, die Payback ausgeben, heilen nicht mehr (Code und alle Texte: Passiv, Payback-Tooltip, Glossar).
- **Detonate ist ein Keyword:** Glossar-Eintrag und Hover-Erklärung. Der Kartentext ist kurz: „Detonate 1.“ bzw. „Detonate X on ALL enemies.“
- **Keyword-Erklärungen** bleiben immer ganz auf dem Bildschirm (an den Rand geschoben).
- **History:**
  - Innerhalb einer Runde steht die neueste Aktion oben.
  - Status und Block, die außerhalb einer Karte entstehen (Rundenbeginn, Passive, Affixe), bekommen eigene Zeilen („Effect“).
  - Drübermausen über eine Schadenszahl zeigt die Aufschlüsselung (Basis, Might, Crit, Marks, Vulnerable, Biom-Affix, Block …). Dafür gibt es `mk()` in der Trefferberechnung und in `dealDamage` (`DMG_BD`).
- **Glossar:**
  - Spec-Avatare kommen aus `SPEC_ART_BASE`, ohne Animations-Partikel.
  - Drübermausen über eine Subclass zeigt ihre Passive.
  - „← All subclasses“ steht oben rechts neben „Close“ (`setViewBack`). Esc geht eine Ebene zurück; das gilt auch für „Send Gold“ → Bag.
  - Taunt ist klassenneutral beschrieben (Keyword „Taunt“).
- **Solo nach Koop:** Der Solo-Start räumt Reste einer Koop-Sitzung auf (Modus, Warte-Flag, Verbindung).
- **Street Fighter at Night:** 1 Deserves a Beating pro Treffer (Klassenpassiv) steht nicht mehr auf Angriffskarten, passiert aber weiter.
- **Drunk Master:** Auf den Karten steht nur noch „Offensive.“ bzw. „Defensive.“ als Keyword (gelb); die Wahlmöglichkeiten erklärt das Hover. „to a random enemy“ fehlt auf ihren Karten, weil es im Passiv steht.
- **Run-Länge:** Der Biom-Boss kommt alle 10 Räume (`BIOME_ROOMS`/`BOSS_EVERY` = 10, `ROOMS_PER_RUN` = 40).
  - Nach jedem Boss außer dem letzten wählt man „Go deeper“ oder „End run“ (Phase `deeper`, Aktion `deeper`).
  - Im Koop stimmt jeder Spieler ab; der Run endet nur, wenn alle „End run“ wählen. Ende = Siegbildschirm mit Anzahl der Biome.
  - Der Sim-Bot wählt „weiter“.
- **Profilname:** Feld „Profile name“ im Hauptmenü (`OPT.name`, gespeichert in `dc-options`).
  - Der Name geht mit `hello` an den Host. Der Host verteilt alle Namen in `lobby` (`names`), auch während des Runs.
  - `pName(slot)` ersetzt „Player 2“ und „partner“ überall: Lobby, Namen unter den Helden, Wartetexte („Ben is not done yet.“), Handansicht, Toasts.
- **Nachjoinen und Einladen mitten im Run:**
  - Solo merkt sich jetzt auch alle Aktionen (`logAct`, `NET.runStart` = Start des laufenden Runs).
  - Menü → **Players** (Host/Solo): „Invite friends“ öffnet den laufenden Run mit Code (`hostGame(true)`; aus Solo wird Host). Dort bekommt jeder Held per Klick einen Spieler.
  - Das läuft als geloggte Aktion `{t:'assign', roles}`, damit alle Clients gleich bleiben.
  - Verlässt ein Spieler den Run, gehen seine Helden per `assign` an den Host.
  - Ein Spieler, der beitritt, während der Run läuft, bekommt einen freien Slot. Der Host schickt ihm alle Aktionen seit dem Run-Start in Paketen (`sync`).
  - Der Gast spielt sie mit `FASTFWD` nach (sleep sofort, kein Ton, keine Anomaly-Animation). Live-Aktionen, die währenddessen ankommen, puffert er (`NET.pend`) und führt sie danach aus.
  - Getestet: 3 Seiten mit Fake-Raum, Solo → Einladen → Beitritt → Held zuweisen → weiterspielen; HP, Gegner und Decks sind gleich.
- **Todesanimationen:** Gefallene Helden bleiben liegen (`syncDeath` in `updateUnit`, `data-death` + `.deathprop`-Ebenen vor und hinter dem Modell), bis sie wiederbelebt werden. Jede Subclass hat ihre eigene Variante (`DEATH_STYLE`/`DEATH_PROPS`):
  - Knockout sitzt auf dem Hocker mit Handtuch.
  - Drunk Master kippt nach hinten mit Flasche und Zzz.
  - Night Fighter liegt neben der Mülltonne unter einer flackernden Laterne.
  - Templar kniet am Schwert.
  - Barbarian fällt schwer, die Axt steckt im Boden.
  - Gladiator liegt mit Schild und Lorbeer.
  - Fire Mage zerfällt zu Glutasche.
  - Ice Mage friert im Eisblock ein.
  - Storm Mage liegt auf einem Brandfleck mit Funken.
  - Thief verliert Münzen.
  - Executioner verschwindet im Rauch und lässt Umhang und Dolch zurück.
  - Deathbringer: Grabstein und Seele.
  - Deadeye: zerbrochener Bogen.
  - Stormweaver: Blätterwirbel.
  - Rift wird ins Portal gezogen.
  - Chainweaver kniet in Ketten.
  - Runebinder: verblassender Runenkreis.
  - Soulforger: Hammer, erloschene Flamme.
  - Acolyte schmilzt zu Schleim mit Tentakel.
  - Dreamweaver schläft mit Mond und Zzz.
  - Tidecaller wird zur Pfütze.
  - Ohne Spec fallen sie einfach um.
- **Neue Keywords Initiate und Delayed** (noch auf keiner Karte, aber schon im Glossar, mit eigenem Symbol):
  - Karten-Flags `initiate:true` (startet immer in der Starthand) und `delayed:true` (nie in der Starthand).
  - `openingOrder` sortiert beim Kampfstart den gemischten Stapel: Initiate oben, Delayed ganz unten.
  - Das Keyword steht automatisch vorne im Kartentext und wird beim Drübermausen erklärt.
- **Neues Keyword Follow up** (noch auf keiner Karte, schon im Glossar, mit eigenem Symbol):
  - Karten-Feld `followUp:'kartenKey'` (oder `{key, n}`). Beim Ausspielen kommt diese Karte auf die Hand (`addTempCard(h, key, n, true)` → `tmp:true, follow:true`).
  - Die Follow-up-Karte behält ihre normalen Kosten (andere Folgekarten kosten 0), hat das Keyword Vanish und landet nach dem Ausspielen bei den Vanished-Karten. Sie ist nie im Deck und ist nach dem Kampf weg.
  - Kartentext „Follow up: <Name>.“. Beim Drübermausen erscheint die Folgekarte als Vorschau („Follow up: …“).
  - Getestet: Strike mit `followUp:'crush'` → Crushing Blow kommt mit Kosten 3 auf die Hand, nach dem Ausspielen vanished, nicht im Deck.
- **Eldritch Horror neu aus der Excel-Liste** (25.11., Datei „Into the abyss – Karten.xlsx“; nur die Seiten „Eldritch Horror – Allgemeine Karten“ und „Cthulhus Acolyte“):
  - **Entfernt:** alle alten allgemeinen Eldritch-Karten und alle alten Acolyte-Karten (inkl. der 18 Erweiterungskarten; `ACOLYTE_TIERS` und die Standard-Stufen für Karten ohne eigene Stufen gibt es nicht mehr: `tiersOf(d)` = nur `d.tiers`).
  - **Allgemein (alle Eldritch-Subclasses):** Eldritch Bite, Abyssal Ward, Forbidden Lore, Veil of Madness.
  - **Acolyte:** 32 Karten (8 common, 7 uncommon, 6 rare, 6 epic, 5 legendary) + die Follow-up-Karte Tentacle Smash (`basic`, `token`, nicht in Belohnungen).
  - **Neues Acolyte-Startdeck:** Corrupted Strike ×3, Tentacle Guard ×3, Moment of Clarity ×1, Eldritch Bite ×2, Abyssal Ward ×1.
  - Dreamweaver und Tidecaller hatten Tentacle Lash im Startdeck (jetzt Acolyte-only): ersetzt durch Eldritch Bite.
  - **Bilder:** Jede Karte hat ihr eigenes Bild; freigewordene Bilder der alten Karten wurden passend neu zugeordnet (Block „Eldritch Horror (allgemein) + Cthulhu's Acolyte: Bilder“), Sanity Hold und Regain Control sind neu gezeichnet.
  - **Upgrades aus der Excel** pro Karte: Feld `up` (z. B. `{dmg:4}`, `{pct:['dmg']}` = +25 %, `{cost:-1}`, `{initiate:true}`, `{buffN:1}`, `{followChance:0.2}`, `{followBonus:{dmg:2}}`), Text in `upText`. Karten ohne Excel-Upgrade nutzen das alte automatische Upgrade.
  - **Neue Stufen-Effekte** (`applyTiers`): negative Werte (Schaden/Treffer/Kosten sinken), `name` (Name ändert sich: Tentacle Guard → Tentacle Whip bei 100, Gaze into the Abyss → Gaze into the Past), `morph:'block'` (Block wird Angriff, ALL-Block wird Area Attack), `buffN`, `swapWeakVuln`, `debuffSplash`, `healSelf`, `returnOnKill`. Stufen mit Text `null` stehen nicht auf der Karte (Tentacle Whip ist eine Überraschung; die Hover-Vorschau „At 100 Corruption“ zeigt sie trotzdem).
  - **Neue Mechaniken:** `loseSanity` (alle Sanity-Verluste laufen darüber), `sanityAll` (Eldritch Restraint kostet die ganze Sanity), `killBonus` (Harbinger: +1 Energie, +5 Sanity), Follow up mit Chance (Evil Thoughts 50 %/70 %, über `rng()`), Gaze into the Abyss (`gaze`, `corrRestore`, `restoreGaze` zu Rundenbeginn und nach dem Sieg; echte Corruption-Änderungen in der Zwischenzeit bleiben erhalten).
  - **Neue Buffs** (STATUS + Glossar + eigene Symbole): Mark of the Deep (`deepmark`), Abyssal Binding (`binding`), Eldritch Restraint (`restraint`, gibt Power), Regain Control (`regain`), The Forbidden One (`forbidden`: alle Karten des Eldritch Horror haben Vanish und +0,5 % Schaden je Corruption), Embrace the Void (`voidembrace`).
  - **Acolyte-Passiv „Eldritch Vigor“ (Nutzerwunsch 25.11.):** +1 Schaden pro Treffer je 20 Corruption (vorher 25). Neu: Jede Verwandlung (Stufenwechsel 0/10/25/50/100, auch zurück) zieht 1 Karte, auch wenn mehrere Stufen auf einmal übersprungen werden (`transformDraw` in `addCorruption`). Gaze into the Abyss/Past zieht beim Ausspielen nur 1 Karte, das Zurückspringen zu Rundenbeginn zieht keine.
  - **Black Tide** kostet 2 Energie (vorher 1).
  - **Fleeting Blood Gem** kostet wirklich 2 HP pro Ausspielen (vorher nur 1, obwohl der Text 2 sagte; `s.selfDmg += f`).
  - **Fleeting Corruption Gem:** Der Text verdoppelte auch die Schwelle („at 200 Corruption“). Jetzt eigener `FLEET_FX`-Text: z. B. Rare „+4 Corruption – at 100 Corruption instead +8 Damage (or Block)“. Die Wirkung prüfte schon vorher auf 100.
  - **Tentacle Pull** zieht das getroffene Ziel nach ganz vorne (Karten-Flag `pull:true`; Text „Pull the target to the front.“). Nur wenn das Ziel überlebt. `S.enemies` und die Anzeige werden umsortiert, mit „Pulled!“.
  - **Black Tide ab 50:** gibt ALLEN Helden den Block zweimal („Block twice“); ab 100 wird sie ein Area Attack mit 2 Treffern. Block-Karten mit `hits` > 1 geben ihren ALL-Block so oft.
  - Initiate kann auch per Upgrade kommen (`up:{initiate:true}`); `openingOrder` und Kartentext beachten das.
  - Simulation (4 Runs je Spec): Acolyte erreicht Raum 7–14, Dreamweaver 6–10, Tidecaller 6–7, keine Fehler. Der Acolyte ist damit deutlich schwächer als vorher (ca. 25).
- **Gegner-Rollen überarbeitet (25.11.):**
  - Neue Rolle **Assassin** (`ENEMY_CLASSES`/`ENEMY_ROLES`, Dolch-Symbol): greift die hintere Reihe an, vergiftet, kann verschwinden (`vanish:1` = Intangible bis zur nächsten Aktion, wie `burrow`, Text „Vanishes!“).
  - Phantom Shade und Dune Burrower sind jetzt Assassins. Neu: Thorn Stalker (Wald), Crypt Stalker (Nacht), Dwarf Cutthroat (Gipfel), Dune Stalker (Wüste), mit eigenen Paletten (`stalker`, `crypt`, `cutthroat`, `dunestalker`). Höchstens 1 Assassin pro Kampf (60 % Chance, `specOk`).
  - Venus Snapjaw → Berserker, Crystal Golem → Tank (Tanks brauchen keinen Taunt). „Specialist“ hat kein Monster mehr.
  - Jeder Gegner hat mindestens 3 Aktionen (normale: gewichtet zufällig, `moveAI`; Burrower, Elites, Bosse: der Reihe nach bzw. nach Phase/Form). Briarblade, Thornblade, Phantom Duelist und Storm Rune-Shaman haben eine 3. Aktion bekommen.
  - **Minions haben eine Subclass** mit Symbol und passenden Aktionen: Sprout = Healer, Vampire Bat = Assassin, Pebble Golem = Tank, Scarab = Berserker, Shadow Imp = Mage, Raised Bones = Berserker (alt/ungenutzt: Goblin Grunt = Berserker, Slimeling = Warlock). `roleTag` zeigt das Symbol jetzt auch bei Minions.
  - Gegnerliste (aus den Spieldaten erzeugt): Projekt-Doc `into-the-abyss/gegnerliste.md`, Generator `/home/claude/tools/gegnerliste.py`.
- **Piercing Tentacle** (Acolyte, rare): 3 Kosten, Piercing Attack 15, +1 Corruption, +5 Schaden bei 10/25/50/100, Upgrade +5.
- **Abyssal Devastation:** neues, böses Bild (schwarzer Schlund mit Zähnen und rotem Auge, Tentakel).
- **Neues Keyword Banish** (`banish:true`, Glossar + Symbol `banishIcon`): Beim Ausspielen wird die Karte dauerhaft aus dem Deck entfernt (`h.deck`, Ablage, Vanished).
- **Anchor of Will** (Acolyte, epic): Skill, 5 Kosten, Self only, Banish, nicht upgradebar (`noUpgrade`). Setzt dauerhaft `h.vigorAnchor`: Eldritch Vigor wird +5 Schaden pro Treffer, −1 je 20 Corruption (5/4/3/2/1/0). Getestet mit Strike: 0 → +5, 20 → +4, 45 → +3, 60 → +2, 100 → +0.
  - Danach zeigt der Passiv-Tooltip beim Drübermausen über den Acolyte (und im Glossar während des Runs) den neuen Text „+5 damage per hit, −1 for every 20 Corruption (Anchor of Will)“ (`heroPassiveText`).
- **Subclass „Assassin“ heißt jetzt „Executioner“** (25.11.): nur der Anzeigename (`SPECS.assassin`, Passive „When the Executioner kills…“, Deadeye-Beschreibung). Die interne ID bleibt `assassin`. Die Klasse (Überklasse) heißt weiter „Assassin“, die Gegner-Rolle „Assassin“ ebenfalls.
- **Templar-Avatar im Glossar war schwarz/rot verzerrt** (25.11.): Die Figuren nutzen Verläufe mit festen IDs (`url(#tA)`). Lag eine andere, versteckte Kopie der Figur früher im Dokument, griffen die Verweise ins Leere. Jetzt bekommt jede eingefügte Kopie eigene IDs (`svgUid`): Glossar, Kampf-Sprite, Heldenwechsel unten links, Spezialisierungswahl, Stats-Bild, `heroPortrait`. Neue Stellen, die Figuren-SVGs einfügen, sollten `svgUid` nutzen.
- **Glossar → Status effects:** Alle Symbole haben eine feste Größe (22 px im 26-px-Kasten, CSS `.gl-icon > svg`). Vorher ragten Banish, Delayed, Detonate, Follow up und Initiate (Originalgröße 58×52) über den Text.
- **Kartentext:** „The hero draws 1 card“ statt „1 cards“ (`allyDraw`).
- **Dreamweaver neu aus der Excel** (25.11., Datei „Into the abyss – Karten 2.xlsx“, Reiter „Cthulhus Dreamweaver“):
  - Alle alten Dreamweaver-Karten gelöscht, 36 neue eingebaut (8 common, 7 uncommon, 7 rare, 7 epic, 7 legendary) + 2 Follow-up-Karten (Sleepless Echo, Echoing Assault; `basic`, `token`). Allgemeine Eldritch-Karten unverändert.
  - Weggefallen: Nightmare Collapse, Shared Nightmare, Nightmare Fuel. Neu: Echo Strike, Premonition, False Awakening, Dream Snare, Thousandfold Echo, Between Two Worlds, The Dreamer Must Die, A Thousand Sleeping Eyes, Lucidity's Last Gift, The Hour of Awakening (alle mit eigenem Bild). Dream Eater ist jetzt ein Buff.
  - Startdeck (Nutzerwunsch 25.11.): Pillow Fort ×2, Reality Is Bleeding ×1, Dream Seed ×2, Whispers in the Dark ×2, Abyssal Ward ×2, Eldritch Bite ×1.
  - Upgrades wie in der Excel (`up`/`upText`).
  - Neue Mechaniken: `nmStun` (Nightmare durch die Karte → Zug verloren), `d7Vuln`/`d7Dmg`/`d7HitVuln`/`d7Pct` (Bonus bei 7+ Dream), `d4Weak`, `delayDream`/`delayVuln`/`delayAoe` (Warteschlange `S.pendingFx`, läuft in `startRound` über `runPendingFx`), `followIf7`, Upgrade `followN`, `purge`, `clearDreamAll`, `nmBlock`/`nmHeal` (zählt `S.nmCount` pro Kampf), `nmBonus`.
  - Neue Buffs mit Symbol und Glossar: Dream Eater (`dreameater`: Dream bis 20, `dreamCap()`, Nightmare doppelt; upgegradet zieht jeder Nightmare 1 Karte), A Thousand Sleeping Eyes (`sleepingeyes`).
  - Reality Distortion ist jetzt ein Hover-Keyword (Glossar), auf der Karte steht nur „Reality Distortion.“.
  - **Reality Distortion neu (Nutzerwunsch 25.11.):** Ersetzt den Grundschaden nicht mehr, sondern gibt Zusatzschaden nach dem Dream des Ziels vor dem Treffer: 3+ → +6 · 5+ → +10 und 1 Weak · 7+ → +12 und 1 Weak · 9+ → +12, 1 Weak, und der Nightmare, den dieser Angriff auslöst, macht 50 % mehr Schaden (`e.nmBoost = 1.5`, wird in `nightmare()` verrechnet und danach gelöscht). Vulnerable fällt weg. Der Nightmare wird bei 9+ nicht mehr direkt erzwungen, sondern entsteht normal, wenn der Angriff die 10 Dream füllt. Getestet mit Reality Is Bleeding (8 Grundschaden, 400 HP): 0 → 8, 3 → 14, 5 → 18 + Weak, 7 → 25 + Weak, 9 → 145 inkl. Nightmare (120 statt 80). Sim ohne Fehler.
  - **Lingering Dreams (Passiv) greift nicht bei Karten, die selbst Dream geben** (Nutzerwunsch 25.11.; `dream`/`dreamAll`, auch über ein Fleeting Dream Gem). Steht nicht im Text, wird aber so gehandhabt. Getestet: Somnambulist (4 Treffer, je 1 Dream) auf 2 Dream → 6 (vorher 7); Eldritch Bite auf 2 Dream → 3 (Passiv wie bisher). A Thousand Sleeping Eyes gibt weiter seinen +1.
  - Getestet: alle neuen Effekte im Kampf (z. B. Dreamer Must Die bei 9 Dream: 136 Schaden inkl. Nightmare, +2 Karten, +2 Energie). Sim (4 Runs) mit dem neuen Startdeck: Raum 8–16, keine Fehler (mit dem ersten Startdeck nur 6–8).
- **Tidecaller neu aus der Excel** (25.11., Datei „Into the abyss – Karten Tidecaller.xlsx“, Reiter „Cthulus Tidecaller“):
  - Alle alten Tidecaller-Karten gelöscht (beide Blöcke), 45 neue in einem Block `addExpansion` „Cthulhu's Tidecaller (25.11. neu …)“: je 10 common, uncommon, rare, epic, 5 legendary. Weggefallen: Tide Pool, Coral Wall, Crushing Depths, Abyssal Maw, Lord of the Deep (Bilder von Abyssal Maw → Command: Devour, Lord of the Deep → Commander of the Sea weiterverwendet). 19 neue Kartenbilder, Call from Below und Drowned Spawn haben jetzt eigene Bilder.
  - Startdeck (Nutzerwunsch): Drowned Spawn ×2, Brine Shield ×2, Undertow ×2, Fling ×1, Abyssal Ward ×2, Eldritch Bite ×1.
  - Neue Diener (`SERVANTS`, `SERVANT_ART`): Abyssal Assassin (4 Depth, Back Attack 10), Abyssal Exploder (4 Depth, explodiert nach 2 eigenen Zügen für 24 auf ALLE, Zähler im HUD), Abyssal Healer (3 Depth, heilt den Helden mit den wenigsten HP um 2). Upgradete Beschwörungskarten (`summonUp`) geben stärkere Diener (`upAtk`, Guardian `upBlk`/`upBlkO`). Text über `svText`.
  - Geändert: Abyssal Guardian gibt zu Beginn deines Zuges 6 Block dir und 2 allen anderen (pro Guardian), kein Block mehr beim Beschwören. The Sleeping One gibt beim Beschwören nichts mehr extra.
  - Neue Karten-Felder: `fling`/`massFling` (Faktor; Healer heilt ALLE, Guardian gibt ALLEN Block; Fling öffnet eine Auswahl, welcher Diener), `needServant` (ohne Diener nicht spielbar, Toast), `sacAll` {dmgPct | heal}, `frenzyAll`/`devour` (nächster Angriff +%, `sv.next`), `bwDepth` (Blood in the Water: Kill in diesem Zug → +2 Depth), `spawnAtk`, `allAtk`, `ancient` (Diener handeln sofort, `servantsActInner(h, true)`), `callAbyss` (pendingFx `callabyss`), `pickSummon` (Call the Specialists: Auswahl Assassin/Exploder/Healer), `summonList` (Commander of the Sea, 17 Depth), `brood` (Endless Brood), `summonBonus`. `perDepth`/`perServant`/`perServantBlock` stehen jetzt in `stats` (upgradebar). `applyCustomUp` addiert auch Objekte (z. B. `up:{sacrifice:{depth:2}}`).
  - Neue Buffs mit Symbol, Glossar und STATUS: Abyssal Instincts (`instinct`), Abyssal Commander (`commander`), Abyssal Mutation (`mutation`, ab 20 Angriff zweimal), Heart of the Abyss (`heartabyss`), The Awakening (`awakening`, `checkAwaken` in `gainDepth`, nach Karten und nach dem Dienerzug). Angriffs-Boni nur für angreifende Diener (`svAttacker`, nicht Healer/Guardian).
  - Neue Hover-Keywords: Servant (Tidecaller), Sacrifice, Fling; Back Attack bei Assassin-Karten.
  - **Foil** (Nutzerwunsch 25.11.) erhöht auch `frenzyAll`, `devour`, `spawnAtk`, `allAtk`, `sacAll` um 50 % (z. B. Feeding Frenzy 50 % → 75 %) und den Fling-Faktor ×1,5 (2× → 3×) (`applyFoil`).
  - **Anzeige „nächster Angriff“** (Nutzerwunsch 25.11.): Über jedem Diener mit Bonus (`sv.next`) schwebt ein lila Chip „×1.5“, „×1.75“, „×2“ … (`.svx`); haben alle Diener denselben Bonus, steht stattdessen ein Chip „×1.5 to all“ neben dem Zähler oben (`.svhead`). Chips und der Exploder-Zähler (`.svt`) sitzen in einer eigenen Zeile über dem Diener (`.svcell`/`.svchips`), dadurch überlappt nichts. Frenzy-Boni gehen nur an angreifende Diener. Die Dienerreihe hat `width:max-content` und wird am Bildschirmrand nach innen geschoben (wenn der Tidecaller ganz links steht). Der Bonus wirkt auch auf Fling/Mass Fling.
  - **Diener-Abzeichen** (Nutzerwunsch 25.11.): unten rechts am Diener rot = Angriff, beim Guardian blaues Schild-Abzeichen mit seinem Block (`.svblk`, Tooltip mit Block für die anderen), beim Healer grünes „+2“ (`.svheal`).
  - Getestet: alle neuen Effekte einzeln (z. B. Mass Fling mit Spawn/Healer/Guardian: 14 Schaden, +4 HP, 12 Block für alle; Mutation mit Sleeping One 20 + 22 = 42; Awakening bei 20 Depth). Auswahlfenster für Fling und Call the Specialists getestet. Sim (6 Runs): Raum 6–16, keine Fehler (vorher 6–7). Der Sim-Bot beachtet `noServant`.
- **Brawler neu aus der Excel** (26.11., Datei „Into the abyss – Karten 4.xlsx“, Reiter „Brawler – Allgemeine Karten“ und „Street fighter at night“; Patch-Skripte `/home/claude/work/brawl_patch.py` + `brawl_arts.py`):
  - **Allgemein (18 Karten, `BRAWLER_CARDS`):** Iron Jaw, Deep Breath, Grit Teeth, Planning Ahead, Provoke, Sturdy Body, Chokehold, Ice Bath, Fire Escape, Curfew, Bring It, Push Back, Chokeslam, Safety Net, Immovable, Get Up, Come At Me (jetzt epischer Buff), Unbreakable Will. Entfernt: Crack Knuckles, Shake It Off, Rope-a-Dope, das alte Come At Me. Grit Teeth, Deep Breath (vorher Knockout) und Ice Bath (vorher Knockout-Erweiterung) sind jetzt allgemein.
  - **Street Fighter at Night:** alle alten Karten (Grundblock + Erweiterung) gelöscht, 29 neue in einem `addExpansion`-Block. Startdeck aus der Excel: Slip Away ×2, Sturdy Body, Brass Knuckles ×3, Sucker Punch, Planning Ahead, Loosen the Tie, Provoke.
  - Knockout- und Drunk-Master-Startdeck: Come At Me → Provoke (das alte billige Taunt-Come-At-Me gibt es nicht mehr).
  - **Passiv:** Jeder Treffer eines Street-Fighter-Angriffs gibt automatisch +1 Deserves a Beating (`onHitEffects`), außer Karten, die einlösen (`consumeOwed`). `owed` auf Angriffen ist zusätzlich pro Treffer.
  - **Neue Felder:** `planHeal`/`planNow`, `cleanseN`, `swapFront`, `blockEcho`, `provisionOn`/`provision` (Absicht des Ziels wird Front Attack +20 %), `owedAll`, `owedDouble`, `keepPayback` (Payback-Anteil für die nächste Runde), `spreadOwed`, `gotBack`, `guardLock` (Guard sinkt diese Runde nicht). Ausgeführt in `brawlerEffects` (nach `eldritchEffects`). pendingFx-Arten `heal` und `blockEcho`.
  - **Neue Buffs:** Stock Market Genius (`stockgenius`: 3 Gold pro eingelöstem Stapel, Deckel pro Kampf über `stockGot`), Pyramid Scheme (`pyramid`: +1 Energie und 5 Deserves a Beating auf alle Gegner zu Zugbeginn). Safety Net und Come At Me = `toughen` (Guard jede Runde, Glossar-Eintrag „Guard every turn“). Nice Suit = `fortify`.
  - Namen: „To Hard to Hit“ → „Too Hard to Hit“. Karten ohne Excel-Upgrade (Push Back, Too Hard to Hit, Next Time): −1 Kosten.
  - **Bilder:** 15 neu gezeichnet, freie Bilder umbenannt (sharpsuit→nicesuit, headbutt→boxingstrike, closingtime→nexttime, ropeadope→safetynet, debtcollect→provision, bodyguard→gotyourback). 47 Karten, jede mit eigenem Bild.
  - Getestet: alle neuen Effekte einzeln (`/tmp/bf.py`), alle Karten normal und upgegradet ohne Textüberlauf. Sim (je 4 Runs): Night Fighter Raum 4–15, Knockout 6–10, Drunk Master 6, keine Fehler.
- **Lautstärke:** Der Ton des WebView läuft im Windows-Lautstärkemixer als eigener Eintrag „Microsoft Edge WebView2“, nicht unter der exe. Der Regler der exe wirkt deshalb nicht.

## Version 13 (26.11.2026, veröffentlicht als Update)
- **Tooltip am Gegnernamen** (26.11.): Bei normalen Gegnern (mit Rollen-Symbol) zeigt der Name nicht mehr den Rollen-Text, den schon das Symbol erklärt. Der Name zeigt nur noch die eigene Beschreibung des Gegners (`nameDesc` aus `d.desc`, z. B. Venus Snapjaw, Phantom Shade); ohne eigene Beschreibung gibt es am Namen keinen Tooltip. Elites und Bosse unverändert.
- **Payback-Symbole unterscheidbar** (26.11.): Payback (`paybackNowIcon`) hat unten rechts eine kleine Faust, Payback (next turn) (`paybackNextIcon`) eine kleine Uhr. Beide im Glossar als eigene Einträge. Das alte `paybackIcon` bleibt als Grundbild bestehen.
- **Thief – Greed gedeckelt** (26.11.): +1 Schaden pro Treffer je 50 Gold, höchstens +10 (ab 500 Gold). Passivtext ergänzt („max +10 at 500 Gold“).
- **Weak und Vulnerable 33 % statt 50 %** (26.11.): `WEAK_MULT = 2/3`, `VULN_MULT = 4/3`, jetzt gerundet statt abgerundet (10 → 7 bei Weak, 30 → 40 bei Vulnerable). Gilt für Helden und Gegner (siehe nächster Punkt: Vulnerable jetzt auch auf Helden). Tooltips, Glossar und Schadens-Aufschlüsselung (×1.33 / ×0.67) angepasst.
- **Vulnerable auch auf Helden** (26.11.): Gegner-Absichten können `vulnerable:n` haben (Ziel = Angriffsart, ohne Schaden mit `atk:'aoe'` = ALLE Helden). `dealDamage` rechnet Vulnerable jetzt auch bei Helden (+33 %, auch Hex/indirekter Schaden), die Vorschau über den Helden (`incomingFor`) auch. Dauer auf Helden: hält bis nach dem nächsten Gegnerzug (`h.vulnPrev` am Anfang von `enemyTurn`, Abbau am Ende). In `HERO_DEBUFF_KEYS`/`HERO_DEBUFFS` (Cleanse, Drunk-Master-Übertragung). Absicht-Tooltip „1 Vulnerable on ALL heroes“. Brittle bleibt daneben bestehen.
  - Neue Gegner-Aktionen (selten: Gewicht 1, Abklingzeit): Briar Brute „War Cry“ (Wald, Berserker: Block 4, Vulnerable 1 auf alle, CD 4), Crypt Stalker „Expose Weakness“ (Nacht, Assassin: Back Attack 5 + Vulnerable 1, CD 3), Dwarf Slayer „Battle Shout“ (Gipfel, Berserker: wie War Cry), Dune Stalker „Find the Gap“ (Wüste, Assassin: wie Expose Weakness). Gegnerliste neu erzeugt (Generator kennt jetzt „Vulnerable“).
- **Invisible neu** (26.11.): Angreifen aus Invisible macht nur noch ×1.5 Schaden (`INVIS_MULT`, vorher ×2). Als Schutz wirkt Invisible nur noch gegen Einzelziel-Angriffe (`INVIS_SINGLE` = normal/front/back); Splash, Pierce und Flächenangriffe treffen voll. Auch in der Vorschau (`incomingFor`), in Tooltips und im Glossar.
- **Follow-up wird mit upgegradet** (26.11.): Ist eine Karte mit Follow-up upgegradet, ist auch die erzeugte Follow-up-Karte upgegradet (`addTempCard(..., up)`), auch in der Vorschau. Tentacle Pull und Echo Strike: `followBonus` entfernt, dafür haben ihre Token-Karten ein eigenes Upgrade (Schaden +2). Echoing Assault ist nicht upgradebar.
- **Assassin komplett neu** (26.11.): Alle alten Assassin-Karten (allgemein und alle drei Specs) gelöscht. Neu: 8 allgemeine Karten (`ASSASSIN_CARDS`: Evade, Stab, Cheap Shot, Dirty Trick, Prepare, Precision, Vanish, Smoke Bomb, mit `costConverted:true`), Thief 34, Executioner 34 + 6 Follow-ups, Deathbringer 34. Kartenwerte aus der Excel des Nutzers („Into_the_abyss_-_Karten_5.xlsx“, eigene Blätter „Assassin - Allgemeine Karten“, „Thief“, „Executioner“, „Deathbringer“; kein Feld beginnt mit „+“).
  - Neue Mechaniken laufen über ein gemeinsames Feld `ax` an der Karte (Phasen `axPre` / `axHitAdd` / `axHitPost` / `axPost`), u. a. Gold ausgeben/verdienen, Retain, Fade (nächste Karte kostet 0), Shadow Investment, Golden Contract, Assassination Window, Sentence, Hunted, Treasure, Blood Catalyst, Mutation (Selbstvergiftung), Plague Engine, Heart of Venom, Toxic Amplifier, Gift verbreiten/extrahieren. 16 neue Status mit Symbol und Glossar, Schlüsselwort „Retain“.
  - Startdecks: Thief Stab×2, Evade×2, Precision, Coin Toss, Pickpocket, Light Fingers, Duck & Roll, Cheap Shot (`tcheapshot`). Executioner Stab×2, Evade×2, Nightblade×2, Quick Execution, Throat Slit, Shadow Step, Fade. Deathbringer Stab×2, Evade×2, Tainted Needle×2, Venom Fang, Toxic Cut, Toxic Mist, Antidote. Selbst gewählt, in der Excel unter „Starting decks“.
  - Selbst gewählt, weil offen: Rhythmic Strike Upgrade Schaden 8 ×2, Death Waltz Upgrade Schaden 7 ×3; „steal“ = Gold bekommen; Contaminated-Blood-Upgrade additiv.
  - Getestet: alle Effekte einzeln (`/tmp/af.py`), Vorschau für alle 116 Karten ohne Fehler, alle Karten normal/upgegradet ohne Textüberlauf, eigene Bilder. Sim (Einzelheld, je 8 Runs, Seed 101): Thief Ø Raum 7,3, Executioner 8,6, Deathbringer 8,1, zum Vergleich Templar 11,3.
  - **Antidote geändert** (Nutzerwunsch 26.11.): entfernt nur noch alles Gift auf dir (neues Feld `cleansePoison`), heilt 3 HP und zieht 1 Karte; Upgrade heilt 5. Andere Debuffs bleiben. Excel angepasst.
  - Offen: Riches to Power ist so wie geschrieben schwächer als die normale Greed-Passive (gleiche Rate, aber Deckel +4/+5 statt +10). Zwei Karten heißen „Cheap Shot“ (allgemein und Thief).
- **Spezialisierungswahl kompakter** (26.11.): Statt des ganzen Passivtexts steht auf jeder Spec-Karte ein rundes Passiv-Symbol (Rand in Spec-Farbe, `SPEC_PASSIVE_ICON` / `passiveIconOf`) und „Passive: <Name>“. Drübermausen über Symbol oder Namen zeigt den vollen Passivtext im Extrafenster (`.sp-ptip`). Der Satz „Legendary cards are unique to this specialization“ ist weg. Neue Specs brauchen einen Eintrag in `SPEC_PASSIVE_ICON` (sonst wird das Spec-Symbol genommen).
- **Vanish steht immer als letzte Zeile** auf der Karte (nur „Self only“/„Any hero“ kommt danach). `cardDesc` schiebt die `vanishkw`-Zeile ans Ende.
- **Final Execution:** kostet 3 (vorher 4), Kill: +1 Energie und 1 Karte ziehen (neues `ax.killCard`) statt +2 Energie, weiter Invisible. **Assassinate:** 11 Schaden (vorher 18, −40 %), Upgrade 14 (vorher 24), dafür jetzt Crit (als Back Attack also immer ×2). Excel angepasst.
- **Assassin-Balance (Nutzerwunsch 26.11.):**
  - Riches to Power: Greed +1 pro 25 Gold, max +20 (ab 500 Gold), Upgrade kostet 2 statt 3 (`greedBonus`, Tooltip, Glossar).
  - Smoke Bomb: 1 Kosten, zieht 1 Karte. Vanish: 1 Kosten.
  - Serrated Edge: jeder Treffer gibt 1 Vulnerable (`ax.hitVuln`, in der Trefferschleife).
  - Veil of Night: 8 Block für ALLE, du wirst Invisible, 1 Karte (Upgrade 11 Block).
  - Final Execution: Bonus pro Karte höchstens für 10 Karten (`ax.perCardMax`).
  - Plaguelord's Touch Upgrade: Gift ×2,5 statt ×3 (`ax.pmult`, gerundet).
  - Thief-„Cheap Shot“ heißt jetzt „Gilded Jab“ (Key `tcheapshot` bleibt).
  - Death Blossom und Fan of Blades unverändert: Death Blossom ist schon ein Flächenangriff, Fan of Blades trifft zufällige Gegner.
  - Getestet (`/tmp/bal.py`), Excel angepasst.
- **Mehrere Spec-Gems pro Spezialisierung** (26.11.): `SPEC_GEMS` (Spec → Liste, erster = Haupt-Gem), `SPEC_GEM` bleibt der Haupt-Gem. `rollGem` wählt unter den Spec-Gems, die zur gewürfelten Seltenheit passen (`gemFits`), und beachtet `noFleet`. Glossar zeigt alle Spec-Gems mit ihren Stufen. Neue Gems (`GEM_TYPES` + `applySpecGem`):
  - Executioner **Execution** (nur Legendary, nie Fleeting, `noCrit`): Karte bekommt Crit, nicht auf Karten mit Crit/Shadow Gem.
  - Thief **Plunder** (nur Legendary, nie Fleeting): Kill → ein zufälliger Gem (`s.lootGem`, `axGemFor`).
  - Deathbringer **Blight** (nur Legendary): + Schaden = Gift des Ziels, einmal pro Ziel (`s.poisonDmg`, in `axHitAdd`); Fleeting ×1,5 (`FLEET_FX`).
  - Acolyte **Clarity** (Rare 1 / Epic 2 / Legendary 3 Sanity) und **Purity** (−1/−2/−3 Corruption).
  - Dreamweaver **Distortion** (nur Legendary, nie Fleeting, `noBleed`): Karte bekommt Reality Distortion.
  - Tidecaller **Pressure** (Epic +1 / Legendary +2 Schaden pro Depth, über `perDepth`).
- **Reality Distortion neu** (26.11.): 3+ Dream +6, 6+ +9, 9+ +12 und löst sofort einen Nightmare mit +50 % aus (falls der Treffer ihn nicht ohnehin auslöst). Weak fällt weg. Glossartext neu.
- **Greed-Münze über dem Thief** (26.11.): `greedHud` in der `.hudstack` (`.ghud`), zeigt `greedBonus` (auch mit Riches to Power), rot bei Maximum, Tooltip mit Gold. Aktualisiert in `updateUnit` und `updateCounters`.
- **Thief-Schwellen Stufen 50/150** (26.11., Lösung A): `ax.g50Dmg/g150Dmg`, `g50Block/g150Block`, `g50Energy` + `g150Draw`; `AX.rich` = 0/1/2. Gilded Jab +3/+6, Duck and Roll +2/+4, Gold Sack Swing +4/+8, Golden Dagger +4/+8, Vault Door +4/+8, Midas Touch +6/+12, Loaded Dice 50+: +1 Energie, 150+: +1 Karte. Excel angepasst.
- **Bedingte Effekte auf Karten** (26.11., gilt für alle Karten, auch künftige): Bedingte Zusatzeffekte stehen immer unter den festen Effekten (Sortierung am Ende von `cardDesc`; danach nur noch Once per fight, Banish, Vanish). Jede Bedingung ist ein `cnd(on, text)`-Span: grau = gerade nicht aktiv, grün und pulsierend (`cndPulse`) = aktiv; die Acolyte-Stufen (`.ctier.on`) pulsieren genauso.
  - Aktiv wird nur für Karten auf der Hand im Kampf geprüft (`CND_CTX`, `cndOn(key, n)`, `condIsOn(cd)` für `CARD_CONDS`). Zielbedingungen: Back/Front Attack = das feste Ziel, sonst „irgendein lebender Gegner“. Kill-, Nightmare- und Crit-Bedingungen bleiben grau (erst beim Ausspielen bekannt).
  - `CARD_CONDS`, die die Karte selbst erfüllen würde (früher oben), stehen jetzt auch unten mit „already“ („If you already have Block“). Gold-Stufen sind zwei Zeilen (50+ / 150+ „instead“), Silent Approach und Killing Rhythm haben eine eigene „Otherwise“-Zeile.
  - Neue bedingte Kartentexte brauchen `cnd(cndOn('…'), text)`.
- **Rarity-Gem unten auf der Karte** hat keinen Tooltip mehr (rein visuell).
- **DoT-Vorschau auf Gegner-HP-Leisten** (26.11.): `dotPreview` (in `updateUnit`) zeigt rechts in der Leiste als einfarbige Fläche (ohne Streifen, Nutzerwunsch), was im nächsten Gegnerzug tickt: Burn orange (ganz rechts, tickt zuerst), Gift grün (mit Toxic Amplifier). Tödlich → pulsiert. Tooltip auf der Leiste.
- **Thief-Gold-Aura** (26.11.): `goldFx` (aus `greedHud`): je 100 Gold 2 kreisende Münzen (max 10 bei 500), ab 300 Gold ein Goldsack neben ihm, ab 500 ein großer Sack mit Münzhaufen und Glitzern. Münzen laufen auf zwei Ellipsen vor und hinter der Figur (`.sprite{isolation:isolate}`, z-index in den Keyframes `gorbA`/`gorbB`).
- **Gegner-Cleanse neu** (26.11.): Debuff-Reihenfolge pro Gegner (`e.dbSeq`, in `applyStatus`). `cleanse:n` entfernt alle Stapel der n neuesten Debuffs, `cleanseHalf` halbiert alle Debuffs, `cleanseOwn` = auf sich selbst (sonst Verbündeter mit den meisten Stapeln).
  - Heiler: `K.cleanse` ab Biom 1 (1 Debuff, ab Biom 3: 2, ab Biom 4: 3) und neu `K.purge` (Hälfte, ab Biom 2, Abklingzeit 3): Cleansing Rain, Spore Wash, Blood Purge, Fever Draught, Rune of Renewal, Spring Bath, Oasis Mist, Aloe Wrap.
  - Elites: Bloodbloom Queen „Purifying Pollen“ (Hälfte), Necromancer „Unholy Renewal“ (2), Bramble Golem „Regrowth“ +1. Bosse auf sich selbst: Malgrath Iron Will (2), Khepri Golden Shell (2), Vaelor Raise Aegis (Hälfte), Morrgan Bär „Maul“ (2). Gegnerliste-Generator kennt die neuen Felder.
- **Deathbringer neu:** Venom Carapace (Uncommon, 2, Block = Gift des Ziels, Upgrade kostet 1), Miasma Shroud (Epic, 2, Block = Gift aller Gegner zusammen, Upgrade +1 Karte); `ax.blockPois`/`ax.blockPoisAll`, eigene Bilder, Excel.

## Version 14 (26.11.2026, veröffentlicht als Update)
- **The Hour of Awakening** ist jetzt ein Buff (weiter Delayed, 3 Kosten): ab der nächsten Runde zu Beginn jedes eigenen Zuges 18 Schaden auf ALLE Gegner (Upgrade 24), löst Lingering Dreams aus. Status `hourAwake` mit eigenem Symbol, Glossar, Ablauf nach `runPendingFx` in `startRound`.
- **Stats:** Nightmare-Schaden zählt immer für den Dreamweaver (`S.actor` in `nightmare()`); im Stats-Bildschirm steht nur noch der Subclass-Name (ohne Klasse).
- **Balance-Werkzeug** (26.11.): `/home/claude/bal/cardeval.py <klasse> <spec,…>` spielt jede Karte (normal/upgegradet) in zwei Szenarien (neutral / günstig) gegen 3 untätige Gegner mit 300 HP, misst Sofortschaden, Probe-Angriff danach, 3 Runden Nachwirkung (DoT, Diener, Buffs), Block, Karten, Energie, Gold, Invisible, Debuffs; `score.py` rechnet Wert pro Energie (Sanity 10 = 1 Energie) und vergleicht pro Seltenheit mit dem Median. Grenzen: Buffs/Engines, Guard/Taunt, Diener-Block, Gems, Gold-Wert werden kaum erfasst.
- **Tsunami:** +3 Schaden pro Depth (vorher +2), Upgrade +4.

- **Koop-Desync behoben** (26.11., Vampir-Fight): Ursachen (1) die Schadensvorschau (`simulatePlay`) lief manchmal, während eine echte Aktion ausgeführt wurde, und tauschte dabei `S` aus; (2) die Vorschau und das Hover-Bild einer Follow-up-Karte zählten die globale ID-Zählung `uid` hoch – nur beim Spieler, der gerade schaut. Danach bekamen neue Karten/Gegner (z. B. Vampire Bats, Raised Bones) auf den Clients verschiedene IDs, Aktionen trafen andere Ziele. Fix: `simulatePlay` startet nicht, solange `qRunning`, stellt `uid` wieder her; `runQueue` wartet, solange `PREVIEW`; Hover-Vorschau ohne `newCard`. (3) `S.roles` war eine Referenz auf die Start-Aktion im Log (`assign` veränderte das Log) – jetzt Kopie.
  - **Desync-Erkennung und Selbstheilung:** nach jeder Aktion Prüfwert (`stateHash`: Runde, Seed, Phase, Helden-HP/Block/Gold/Hand, Gegner-ID/HP/Block/tot); der Host schickt seinen im Herzschlag (`hb.hq/hh`). Weicht er beim Gast ab, fordert der Gast `needsync` an und spielt den Run wie ein Nachzügler neu nach. Getestet mit Vorschau-Stress und künstlichem Desync (`/tmp/coop_desync.py`): danach gleich.
- **Intangible:** jeder Schaden höchstens 1 – auch Gift, Burn und Nightmare (`loseHP`), DoT-Vorschau ebenso.
- **Foil:** Follow-up einer Foil-Karte ist auch Foil (`addTempCard(..., foil)`); Karten, die durch Foil keinen Wert verbessern, kosten als Foil 1 weniger (`applyFoil`, `s.foilCost`).
- **5 Handkarten** zu Zug- und Kampfbeginn (`HAND_SIZE = 5`).
- **Executioner:** alle Einzeltreffer-Angriffe (auch Follow-ups) +1 Schaden. Silent Kill 2 Energie/12 (Upgrade 16), Blink Strike 9 (12), Contract Kill 3 Energie, Hunter's Mark ist ein Buff (`hunterBuff`: Back Attacks +8, einmal pro Karte; Upgrade 11), Death Sentence +6 / Crit +9, Killing Rhythm 1 Energie.
- **Balance-Paket:** Smoke Bomb 2 Energie; Smokescreen Escape Weak nur auf ein Ziel; Light Fingers/Stolen Pouch ziehen 1 Karte; Millionaire's Gambit 8 pro Treffer; Poison Extraction 175 %, Toxic Eruption 200 %, Pandemic 225 % (Reihenfolge gleich); Blood Catalyst 1 Energie; Toxic Amplifier +2 Gift; Evade 5 Block; Evil Thoughts zieht 1; Restful Trance 3 Heilung/5 Sanity/1 Karte; Steadfast und Sanity Hold 1 Energie; Isolation 14 Block; Restful Sleep 1 Energie; Brine Shield 1 Energie; Command: Devour +150 %, 2 Depth; Feeding Frenzy +75 %, 1 Depth; Ancient Command +75 %, 3 Depth; Abyssal Fusion +6, zieht 1.
- **Deathbringer-Sustain:** Gift auf dem Deathbringer macht nur 50 % Schaden (Passiv-Text ergänzt); neue Uncommon-Karte **Venom Tolerance** (Buff `venomTol`, heilt 2 pro Runde mit Gift, Upgrade 3, eigenes Bild); Rot Ward heilt 2.
- **Dream Eater:** Reality-Distortion-Stufen 6/12/18 statt 3/6/9 (Nightmare bei 18+ doppelt +50 %).
- **Gem-Gewichtung:** Poison (Deathbringer), Burn (Fire Mage), Ice (Ice Mage) für die passende Spec ×3, für andere ×0,5; Shop neutral.
- **Subclass-Namen überall:** `h.name` wird bei der Spec-Wahl zum Subclass-Namen (Toasts, Ziele im Intent, Loot, Karten entfernen …); Players-Menü und Lobby nutzen `heroLabel`. Nur die Klassenwahl und das Glossar zeigen die Überklasse.
- **Join-Menü (exe):** Fehlermeldung und Join-/Back-Buttons fehlten im IP-Modus – jetzt immer da.
- **History:** Kartennamen zeigen beim Drübermausen die Karte (`hi.card`, `.hcard`).
- **Summons:** Tanks und Berserker kommen ganz nach vorne, andere hinter den Beschwörer (keine Zufallsposition mehr); jeder Diener stirbt mit seinem Beschwörer (`g.summoner`). Restless Dead: auch Diener können aufstehen, und der Aufgestandene verliert seine Aktion.
- **Stats:** Schaden aufgeteilt in direkt / indirekt (Gift, Burn, `S.dotTick`); DoT-Schaden zählt für den Helden mit den meisten Stapeln (`dotBy`, `dotOwner`).
- **Biom-Vorschau** zeigt immer den aktuellen Affix-Wert (Cache-Schlüssel enthält Affix und Text).
- **Depth-Tooltip:** „used as a resource to summon creatures from the deep“.
- **Gegner-Ziele:** Normal/Pierce/Splash treffen den vordersten Helden etwas öfter (×1,4); Front-Attack-Aktionen ×1,3, Back-Attack-Aktionen ×0,8 gewichtet.

## Version 15 (27.11.2026, veröffentlicht als Update)
- **Midas Touch** (Epic): 3 Energie, 20 Schaden, Assassinate, 100+ Gold +7 / 300+ Gold +14; Upgrade 25, +9/+18. Stärker als Golden Dagger.
- **Assassinate statt Crit** für alle Assassin-Karten (allgemein, Thief, Executioner, Deathbringer) und alle Karten im Deck des Assassin (auch über Gems/Buddy): `s.assn` (in `stats` aus `crit` umgewandelt), +50 % Schaden gegen den letzten Gegner, Text „Assassinate.“, eigenes Keyword mit Symbol `assnIcon`. Death Sentence: Bonus „if it Assassinates“. Crit (×2) bleibt für Deadeye (letzter Gegner / 10 Marks) und Drunk Master (Focus); Crit-Glossar beschreibt die Auslöser.
- **Thief-Goldstufen 100 / 300** (vorher 50 / 150): `AX.rich`, `cndOn('goldMid')`, Kartentexte, Excel.
- **Tanks immer vorne:** `tauntersFirst` stellt neben Gegnern mit Taunt auch alle Tanks (`ecls === 'tank'`, z. B. Crystal Golem) nach vorne (Boss > Elite > normal).
- **Black Market Deal** (Thief, Epic): Spend 40 Gold → „Black Market“ (Keyword, Glossar, Symbol `bmIcon`): 3 Angebote zu 50 % (`PRICES`), mind. eine Rare (upgegradet: mind. eine Epic), Foil-Karte: ein Angebot Foil zum doppelten Preis. Auswahl als eigene Aktion `{t:'bmbuy', h, i}` (i = −1: nichts), gekaufte Karte kommt dauerhaft ins Deck und sofort auf die Hand. Offener Laden: `h.bmShop`, Fenster `#bmShop` (`showBlackMarket`, auch aus `refreshUI`), verfällt beim Kampfende.
- **High Roller:** Würfel-Animation (`diceAnim`, `diceFace`); eine 6 gibt jetzt 20 Gold, 3 Karten und 2 Energie (beide Stufen) statt einer Karte.
- **Street Fighter „Pay Day“ heißt „Daypay“** (Thief hat „Payday“).
- **Crit-Glossar:** nur noch „Doppelter Schaden, braucht einen Auslöser (auf der Karte oder im Klassenpassiv)“.
- **Assassinate (Karte):** ×4 bei einzigem Gegner (`soloMult:4`, zusätzlich zum Assassinate-×1,5). **Contract Kill** 20 (up 24). **Death Sentence** kostet 0.
- **Assassinate-Ausgleich:** Grundschaden der Assassinate-Karten ×4/3 (weil ×1,5 statt Crit ×2), damit der ausgelöste Schaden wie früher ist: Precision 8 (up 12), Golden Dagger 12 (up 16, Bonus 5/11 → up 7/13), Midas Touch 27 (up 33, Bonus 9/19 → up 12/24), Night Blade 7 (up 9), Fan of Blades 4×3 (up 5), Death Blossom 4×3 (up 7), Executioner's Mark 7×2 (up 9), Shadow Clone 5×3 (up 8), Assassinate 16 (up 20), Thousand Cuts 3×8 (up 4). Death Sentence unverändert (Bonus kommt nach dem Multiplikator).
- **Handlimit 10** (`MAX_HAND` in `drawCards`): weitere Draws verfallen. Glossar-Eintrag „Hand limit“.
- **Schadens-Aufschlüsselung:** kein geschätzter ×-Faktor mehr. „×“ nur bei echten Faktoren (Label mit ×N, Vulnerable, Weak, Piercing ½, Lone enemy), sonst +/−. Prozent-Schritte mit eigenem Text (Marks +N%, Deep Dream +25%, Bulwark −N%), jeweils mit der Differenz in Klammern. `mk(lbl, op)`.
- **The Golden Empire:** Buff-Icon ohne Zahl (`flag:true`). Der Bonus steckt jetzt in der Greed-Münze des Thief (`greedBonus = greedBase + empireBonus`), Tooltip schlüsselt beides auf. Aus `axHitAdd` entfernt.
- **Morrgan:** Beim Unterbrechen endet euer Zug, er führt im Gegnerzug zuerst seinen angezeigten Intent aus und verwandelt sich danach (`shiftPending`). Der neue Intent kommt erst nächste Runde. Gegnerliste angepasst.
- **Raumauswahl:** Elite spätestens jeder 5. Raum (statt 4.), max. 3 Elites pro Biom (`S.biomeElites`, Reset nach Boss), keine Elite direkt nach einer Elite. Gewichte normal 36 (vorher 30), Elite 10 (vorher 14). Ergebnis ≈2, max. 3 Elites pro 10 Räume. Zusätzlich Schutz gegen Endlosschleife, wenn weniger Raumtypen verfügbar sind als Türen gewürfelt wurden.
- **Schadens-Aufschlüsselung:** „Payback spent“, „Card bonus“ und „Marks“ werden als Plus angezeigt, nie als ×-Faktor. Payback zeigt die Rechnung, z. B. „+240 Payback spent (60 × 4)“.
- **Gegner-Zielwahl/Movepool:** vorderster Held wird bei Normal/Splash/Pierce ×1,6 statt ×1,4 gewählt. Front-Attacks im Movepool ×1,7 bei Tank/Berserker/Specialist (andere bleiben ×1,3), Pierce-Moves ×0,75, Back ×0,8 (`moveAI`).
- **Buddy-Karte** hat immer Vanish (`buddyDef`: `exhaust:true`).
- **History zeigt mehr:** Gold +/− (`histGold` für ausgegebenes/gewonnenes Gold, Rest über die Differenz in `histEnd`), gewonnene Energie (Kosten der Karte herausgerechnet), gezogene Karten (`drawCards`), Würfelergebnis, erzeugte Karten, Black Market öffnen/kaufen (`histNote`).
- **High-Roller-Bild:** die 6 auf dem Würfel ist jetzt korrekt (zwei Reihen à 3, mit dem Würfel gedreht).
- **History-Kartenvorschau:** echtes Kartenelement (`#hcPrev`, `fitCardDesc`) statt Tooltip-HTML – sieht aus wie überall.

## Nach Version 15 (noch nicht veröffentlicht)

- **Magier-Neuauflage (27.11.):** Feuer-, Eis- und Sturmmagier samt allen alten Magierkarten entfernt. Neu: **Elemental Mage** (`elemental`), **Druid** (`druid`), **Celestial Mage** (`celestial`) mit den Kartenlisten des Nutzers (je 39 + Zusatzkarten), 9 allgemeinen Magierkarten, eigenen Startdecks, Avataren (Celestial mit Wrath-Form `celestial_wrath`) und Todesanimationen (`pyre`, `bloom`, `hellportal`). Code-Block „MAGIER-NEUAUFLAGE“ (Daten, Mechanik, Kartenbilder) und „MAGIER-VISUALS“ (Avatare, Tode, Anzeigen, CSS) in der HTML; Funktionen mit Präfix `m2`.
  - Elemental: Element je Karte (`el`, Symbol oben rechts), Elemental Instability (3 Elemente → nächste Elementkarte doppelt, 1× pro Zug), Anzeige über dem Helden (`.m2hud`), Blitz-Treffer pro Gegner und Zug (`S.m2lh`), Crit-Bedingungen `critIf` (frozen, burn8, lhits6, wrath). Zusatz-Feuerkarten: Cinder Toss, Blazing Heart, Thermal Shock, Inferno, Eternal Flame. Feuer/Eis/Blitz-Gems ×3 häufiger.
  - Druid: zufälliger Geist bei Kampfbeginn (Wolf/Bear/Deer/Raven), Spiritkarte jede Runde und bei Wechsel (`sp_*`), türkiser Geist neben dem Druiden, Auswahl-Dialog `m2pick` (Spirit Selection, Avatar of the Wild, Wild-Gem).
  - Celestial: 3 Heilungseffekte pro Zug → Wrath (Heilung wird Schaden, HoT wird DoT „Radiant Burn“), Halo-Anzeige, Fractured Halo (1 oder 5), neue Rare „Shattered Grace“ (1 Energie → Wrath).
  - Gems: Grove (Druid, ab Rare: heilt alle), Spirit (Druid, Epic), Wild (Druid, Legendary, wählen), Halo (Celestial, Epic: +4 Heilung / +8 Schaden im Wrath), Wrath (Celestial, Legendary, kein Fleeting). Pyre/Glacier/Tempest gehören jetzt dem Elemental Mage.
  - Soulforger-Geschenke: Gift of the Elements, Gift of the Wild, Gift of Radiance. Buddy-Optionen für alle drei.
  - „Debuff entfernen“ entfernt jeweils den neuesten ganzen Debuff.
  - Elemental Instability verbraucht: die 3 Symbole werden bis zur nächsten Runde grau, Ketten mit Schloss legen sich um die Anzeige (`M2_CHAINS`).
  - Startdecks: Elemental mit 1 Mana Barrier + Frost Armor; Druid: je 1 Call of Bear/Deer/Raven/Wolf, 2 Nature's Touch, Barkskin, Mana Barrier, Arcane Pulse, Thorn Whip. Druiden-Passiv: Geisternamen farbig in normaler Schriftgröße.
  - Magierkarten ohne eigenen Hintergrund (`.c-mage` entfernt) und ohne „· Mage“ bzw. Element in der Typzeile: Farben wie bei allen Karten (Attack rot, Block blau, Skill lila, Buff gelb).
  - Nachbesserung: Eternal Flame lässt Burn jede Runde um 2 wachsen (statt sinken). A Thousand Years of Light im Wrath: Schaden über Zeit nach den max. HP des Gegners. Bear-Spiritkarte: Any Hero (Block + Guard aufs Ziel). Elementsymbol auf den Karten entfernt; stattdessen hat die Energiekosten-Kugel Form und Farbe des Elements (Flamme orange, Eiskristall blau, Blitzstern gelb, `M2_COST`).
- **Deadeye:** Crit-Karten critten nur noch gegen Ziele mit 20+ Mark (egal wo sie stehen), nicht mehr gegen den hintersten Gegner. Sniper's Nest (immer Crit) bleibt. Passive „Dead Center“ und Klassenbeschreibung angepasst.

## Große Runde 28.11. (noch nicht veröffentlicht, auf Basis von V16)

- **Keyword-Popups** verschwinden, sobald ihre Karte weg/unsichtbar ist (`kwFor`-Prüfung alle 250 ms).
- **Bedingte Texte:** alle „In X Spirit“, Circle of Life (halbe HP) usw. über `cnd(cndOn(...))` grau/grün. Neue `cndOn`-Fälle: `spirit`, `spChanged`, `wrath`, `healedAny`, `healFx`, `lowHero`, `fullHero`, `enemyBurn/Frozen/Weak`.
- **Heldenauswahl:** Drag & Drop von Kacheln auf Teamplätze (`hsDragSetup`), im Solo auch Plätze untereinander tauschen; Nummer = Position (1 = vorne). Solo-Start übergibt `formation`, die Formationsphase entfällt dann (`S.startOrder`).
- **Zwei Helden derselben Klasse** (verschiedene Subklassen): zweiter Held hat die ID `<klasse>2` (z. B. `mage2`). Helfer: `clsOf(id)`, `teamKeys()`, `clsHero(cls, card)`. Lobby (`lobbyClaim` → 'same'), Solo, Start, Kartenpool, Bilder, Eldritch/Mage/Assassin-Sonderfälle angepasst. Max. 2 pro Klasse.
- **Heilung:** keine 10 HP mehr nach Kämpfen (`HEAL_AFTER_FIGHT = 0`), volle Heilung nur nach Bossen.
- **Raumwahl:** Shop-Tür zeigt Gold, Lagerfeuer-Tür HP jedes Helden (`doorInfo`). Mitspieler klicken Türen an (`mvote`, geloggt, Host wartet nicht): Kugeln oben auf der Tür mit 1. Buchstaben des Spielernamens, schwarz umrandet, Farbverlauf in der Subklassen-Farbe (`voteColor`); meistgewählte Tür leuchtet golden, eigene Wahl gestrichelt. Shop nie direkt nacheinander, mindestens 3 Räume Abstand (`S.sinceShop`).
- **Druid:** Wechsel in den aktuellen Geist erzeugt keine Karte („Already X“). Startdeck zurück: 2 Thorn Whip, 2 Barkskin, 2 Nature's Touch, Arcane Pulse, Mana Barrier, Call of the Wolf, Call of the Bear. Bug behoben: Spiritkarte kam zu Rundenbeginn doppelt (ungespielte Spiritkarten wurden abgelegt und neu gemischt → werden jetzt entfernt).
- **Spinne + Gift (Druid):** Spider-Geist (jeder Treffer deiner Angriffe +1 Poison), `sp_spider` (0 Kosten, 3 Poison). Karten: Call of the Spider, Spider Bite (common); Toxic Web, Purging Venom (uncommon); Spider Swarm, Neurotoxin (rare, kostet 2); Plague Garden, Venom Bloom (epic); Web of Life (legendary). In der Geisterwahl ist der aktuelle Geist ausgegraut. Spirit Shift wechselt immer in einen anderen Geist.
- **Raven-Anzeige** am Geist (1 = bereit, ✓ = benutzt); beim Auslösen fliegt der Rabe Kreise über dem Druiden und krächzt (`m2RavenFly`).
- **Geister-Animation** bei jeder Spiritkarte/Auto-Auslösung: farbiger Ring, Funken, Geist steigt auf (`m2SpiritFlash`, `.m2burst`): Wolf rot, Bear dunkelblau, Deer türkis, Raven blau, Spider grün.
- **Bear-Geist neu:** jeder Held ignoriert pro Runde die ersten 3 Schaden von Gegnern (`m2BearLeft`, in der Vorschau).
- **Radius-Gem** auch auf Einzelheilkarten: heilt zusätzlich die Helden mit den wenigsten HP (nicht auf „heilt alle“).
- **Kosten +1, Wirkung hoch** (Low-Rarity-Spam): Cheap Shot 0→1 (7 Schaden), Ambush 1→2 (12, +8), Parry 1→2 (10, +5), Prayer Shield 1→2 (7 Block, 4 Thorns, +5), Wobble Jab 1→2 (2×5), Boxing Strike 1→2 (7/7), Chain Flicker 1→2 (3–6 ×3), Cinder Toss 0→1 (4×2, Burn 2), Spiritbound Strike 1→2 (10, +8). Hinweis: Karten aus dem alten 3-Energie-System (Twin Strike usw.) wurden schon umgerechnet und bleiben.
- **Drag während andere spielen:** Karten ziehen auch, wenn die Warteschlange läuft; Vorschau aktualisiert sich nach jeder Hintergrund-Aktion (`dragPreviewRefresh`).
- **Heilvorschau** beim Ziehen von Heilkarten (grünes +N am Helden). Schadensvorschau der Helden enthält Schadensreduktion (Primordial Guardian, Veil, Wings), Bear, Heart of the Forest und Biom-Affixe (Overgrown, Witching).
- **War Horn:** erst beschwören, dann Stärke. **Stock Market Genius** zeigt das in diesem Kampf verdiente Gold.
- **Shop:** Kopf mit Leave-Knopf bleibt beim Scrollen stehen (auch Events: Forge, Anomaly). Reroll-Knopf: 50 Gold, +50 je Klick, nur für diesen Shop (`shopreroll`).
- **Karten entfernen:** 50 Gold, danach je +25 (`removeCost`, `h.removals`).
- **Wartefenster** aktualisiert sich, wenn ein anderer Spieler bereit wird.
- **Spieler-Menü** zeigt Subklassen-Avatare. **Spielernamen** unter den Helden (Koop), Standard „Player 1/2/…“, Farbe = Subklasse.
- **Delayed** nie in der Starthand (auch bei kleinem Deck / Delayed durch Upgrade oder Gem).
- **History-Kartenvorschau** in normaler Kartengröße.
- **Venom Carapace:** Self only. **Foil-Gem:** „never Fleeting“ aus der Beschreibung entfernt. **Fleeting-Gems** halb so oft (15 %).
- **Avatar of the Wild** kostet 3, **Eternal Cycle** 2. Auto-Auslösung mit klugen Zielen: Schild auf den Helden mit dem meisten eingehenden Schaden, Heilung auf den mit den wenigsten HP, Weak auf den Gegner mit dem stärksten Angriff, Spinne auf den Gegner mit den meisten HP. Upgrade von Avatar getestet.
- **Gegner:** höchstens 5 pro Kampf (`MAX_ENEMIES`, Beschwörungen schlagen fehl: „No room!“). Viele Gegner werden kleiner skaliert statt auf die Heldenseite zu rutschen (`fitEnemySide`). Necromancer startet immer mit mindestens 1 Raised Bones.
- **Glossar-Suchfeld** (Karten: nur gesehene, Name oder Text; Gems/Status: filtert die Liste).
- **Rechtsklick-Ansicht:** Foil-Versionen nur, wenn die Karte schon einmal als Foil gesehen wurde (`foil:<key>` im Gesehen-Speicher), sonst „?“-Karte.
- **Events geprüft (nach Sonnets Event-Überarbeitung):** Schwarzer Bildschirm, wenn der Schmied zurückkam, behoben: `#roomScreen.event.evx` erzwang `display:flex` auch ohne `.show`; `hideEventScreens` setzt jetzt die Klassen und `--ac` zurück. Alle Events solo (Klick-Test über die Oberfläche: Forge mit/ohne Schmied, Anomaly, Buddy, Arena easy/medium/hard, versteckte Campfire) und im Koop (Host + Gast, gleicher Prüfwert) getestet. Buddy-Karte eines zweiten Helden nutzt `clsOf`. „Who gets the Buddy?“ zeigt das Event-Bild abgedunkelt dahinter, größere Heldenknöpfe; Forge-Kartenauswahl ebenfalls leicht durchscheinend.
- **Shop neu gestaltet:** Szene als SVG (`SHOPBG`: Händlerzelt, Laternen, Regale mit Tränken, Teppich, verhüllter Händler mit Kristallkugel, Tresen), Aktionen als Glas-Panels im Vordergrund (`.shx-*`), Kopf mit Gold, Reroll und Leave bleibt beim Scrollen stehen. Gems und Verkauf in einem gleichmäßigen Raster (max. 4 Spalten, `--cols`), getestet mit 5 und 10 Gems.
- **Shop-Verkauf kompakt:** Ab 2 Gems zum Verkaufen erscheinen sie als kleine Kugeln (Rand = Seltenheit, Fleeting gestrichelt) mit Preis darunter, 6 pro Reihe; Drübermausen zeigt den ganzen Gem, Klick verkauft. Mehr als 12: im Kasten scrollen (Überschrift zeigt Anzahl und „scroll ↓“). Kauf-Gems in festen 184-px-Kacheln, alles auf einen Blick ohne Seiten-Scrollen.
- **Haste-Gem** (nur Legendary, nie Fleeting): Karte bekommt Initiate; nicht auf Karten, die schon Initiate haben. Name „Swift …“.
- **Shop** hat immer mindestens eine Rare-oder-besser-Karte oder einen Rare-oder-besser-Gem (`makeShop`, getestet mit 400 Läden).
- **Lagerfeuer:** „Upgrade“ ohne Erklärung (+25 % / −1 Energie).
- Getestet: Sim alle 21 Subklassen + Duo ohne Fehler (Solo-Runs Raum 3–10, durch das Wegfallen der 10-HP-Heilung eher schwerer), Koop-Desync-Test OK, Drag & Drop, zwei Magier im Kampf, Avatar+.

- **Biom-Events (28.11.):** 17 neue Events, die nur in ihrem Biom vorkommen (Wald: Heartwood Spring, Bloodroot Altar, Spirit Hunt, Snared Stag · Nacht: Dark Bargain, Hollow Manor, Ferryman's Toll, Crimson Embrace · Gipfel: Collapsing Mine, Guildhall, Crystal Golem, Avalanche, Abandoned Armory · Wüste: Oasis at Dusk, Djinn's Three Wishes, Stranded Caravan, Quicksand). Pool = allgemeine + Biom-Events, gleich wahrscheinlich, jedes 1× pro Run. Alle Werte: `into-the-abyss/events-uebersicht.md`.
  - Quellen: `/home/claude/ev2/` (data.js, icons.js, scenes.js, logic.js, golem.js, ui.js, extra.js, style.css), `inject.py` baut `src/game.html` aus `game_before_ev2.html` (Marker `/* EV2-START */ … /* EV2-END */`). Änderungen anderer Sitzungen an der HTML zuerst in `game_before_ev2.html` übernehmen, dann neu injizieren.
  - Framework: `EV2` (Definition), `EV2_VOTES`, Hooks `EV3_INIT/ACT/RESOLVE/PICK/DONE/VMOD/AFTER/PANEL`; Event-Kämpfe über `ev2Fight` → `S.evFight` → `evSpawnList`; `S.evReturn` führt nach dem Kampf zurück ins Event.
  - Neue Gegner: 4 Wilderer (Tank, Archer, Assassin, Warlock, eigene Modelle), Spirit of the Bear, Hollow Crown Demon, Crystal Giant. Verbündeter Crystal Golem (`S.allyGolem`, steht vorne, Taunt, Armor 3, zeigt eingehenden Schaden).
  - Laufzeit-Flags: Totems, Stag's Blessing, Marked by the Forest, Hydrated, Scout, Ferry-Münzen, A Taste/The Embrace (Lifesteal, Sun-Sick), Djinn-Effekte (Swiftness, Protection, Fortune-Burn, Boss-HP), Eskorte + Karawanen-Laden, Hired Blades.
  - Getestet: alle 17 solo (Abläufe inkl. Kämpfe, Golem 3 Kämpfe + Golem Heart, Eskorte + Laden, Ferry-Wiederbelebung, Djinn Freedom/More Wishes) und im Koop (Host + Gast, gleicher Prüfwert bei allen Events, Gleichstand-Regeln).

- **Oberfläche aufgeräumt (28.11.):** Quelle `/home/claude/ev2/clean_ui.py` (patcht `game_before_ev2.html`, danach `inject.py`).
  - Energie nur noch als Kugeln am Helden (mittig, Zahl im Tooltip); keine Zahl hinter den Kugeln, keine im Heldenwechsel unten links.
  - Belohnung: keine „Rarity · n slots“-Zeile (nur FOIL); Reroll-Knopf nur mit Tokens; Heldenname nur einmal oben.
  - Gold-Anzeige, ⇄ und Gold senden unten links entfernt. **Inventory** (oben rechts, Taste I) ersetzt Bag und Deck: Reiter pro Held (fremde Helden nur ansehen), Gold mit „Send Gold“, Gems, Deck (`showInventory`, `INV`).
  - Vanished-Stapel nur sichtbar, wenn Karten drin liegen. End Turn ohne Untertitel (Space im Tooltip).
  - Shop ohne Reroll. Glossary im Menü statt oben. Menü ohne „Resume“ (Esc oder Klick daneben schließt).
  - Heldenwahl ohne „Add to team“/„Remove“ (Ziehen bzw. das kleine x); rechts steht nur noch ein Hinweis.
  - Cancel-Knöpfe entfernt, wo Esc oder Klick daneben schließt (`dismissable(box, onClose)`): Gem-Einsetzen, Menü-Bestätigung, Upgrade-Vorschau, Soulbinder-Auswahl, Diener-/Drunk-Master-Auswahl.
- **Bis zu 3 Helden derselben Oberklasse** (28.11.), jede Subklasse nur einmal: IDs `<klasse>`, `<klasse>2`, `<klasse>3` (`clsKeys`, `clsOf` erkennt 2/3 nur bei echten Klassen).
- **Heldenwahl neu** (28.11., `/home/claude/ev2/hs_redesign.py`, läuft am Ende von `clean_ui.py`): Feste Zeilen pro Klasse (nicht aufklappbar) mit 3 Mini-Figuren (`.hs-mini`, 48×56) und Rollen-Symbolen darunter (`ROLE_ICON`: Schild/Kreuz/Schwert/Stern). Klick auf eine Figur → Infos rechts (`data-view`); Figuren direkt in die Aufstellungsleiste ziehen. Name als Tooltip. Filter-Chips mit denselben Symbolen: passende Figuren leuchten, andere ausgegraut. Gewählte Figuren und Slots mit Rahmen in Spielerfarbe (`HS_PCOL`). Rechts: Name, Klasse · HP, Rollen-Abzeichen, Kurztext, Passive, Startdeck als Kartenraster. Leiste unten: Rear · 3. · 2. · Front → Enemies; lange Namen zweizeilig.
  - Aufgeräumt (28.11., `ev2/hs_clean.py`, läuft am Ende von `hs_redesign.py`): Startdeck stapelt doppelte Karten (×n-Abzeichen, Karte mit Schatten dahinter, 3–5 Spalten), Deck direkt unter der Überschrift; kein „In team“ (Koop: nur Namen anderer Spieler); „Drop a hero here“ nur im ersten freien Platz; kein „Show:“; Ziehen-Hinweis nur bei leerem Team; Unterzeile nur „xx HP“; Figuren größer (60×62, Bild 46 px).
- **Koop: Spielernamen unter den Helden** waren durch `.unit.player .uname{display:none}` unsichtbar. Jetzt sichtbar wie Gegnernamen (Cinzel 13 px, Farbe des Spielers, „(you)“ beim eigenen), Held-/Spec-Name bleibt verborgen.
- **Gem-Bildschirm neu** (28.11., `ev2/gx.py`, läuft in `clean_ui.py`): Reiter Socket gem / Fuse gems / Remove card (mit Anzahl, „n ready“, Kosten); links Gem-Tasche als Spalte (kompakte Kacheln, Wirkung nur beim gewählten, sonst Tooltip; neuer/verschmolzener Gem oben mit „NEW“), rechts Deck: passende Karten leuchten, andere grau mit Grund; Drübermausen zeigt die Karte mit eingesetztem Gem; Gem per Ziehen auf eine Karte (`gxDragStart`). Fuse-Ansicht nach Seltenheit gruppiert, 3 vorausgewählt, „Fuse → 1 random X gem“. Remove-Ansicht mit Grund, wenn nicht möglich. Oben rechts „Leave“ (Shop-Stil) mit „n gems stay in your bag“. Camp-Modus ohne Reiter/Tasche. Nach Aktionen `gxAfter()` (neu zeichnen, wenn die Warteschlange fertig ist).
  - **Verschmelz-Animation** (`gxFuseFx`): 3 Gems wirbeln zur Mitte, Blitz mit Ringen und Funken, neuer Gem erscheint groß mit Name und fliegt in die Tasche (~2,3 s, `GX_FX_SLOW` nur für Aufnahmen).
  - Ziehen-Hinweis nur bis zum ersten Einsetzen (`dc-gxhint`). Remove-Reiter grau mit Grund im Tooltip, dann nicht anklickbar.
  - **Entfernen-Animation** (`gxPoofFx`): Karte zittert kurz, verzerrt sich (SVG-Turbulenz), wird grau, löst sich nach oben in Rauch und Glut auf (~1,2 s); Deck wird erst danach neu gezeichnet.
  - Fuse-Animation: einfliegende Gems als facettierte Steine in ihrer Seltenheitsfarbe (`gxGemShape`), Blitz/Ringe/neuer Gem in der neuen Farbe; Hintergrund neutral dunkel.
  - **3 Legendary → 1 neuer zufälliger Legendary** (Aktion `fuse`, `nt2 = min(5, tier+1)`), Texte in Fuse-Ansicht und Glossar angepasst.
- **Kampf (28.11., `ev2/ui2.py`):** Solo: nicht aktive Helden abgedunkelt (`.unit.player.idle`). Stats nur noch im Menü (`#mStats`). Raum-Anzeige oben links als Perlen (4 Biome × 10, Boss als Raute, aktueller Raum leuchtet, Tooltip „Room x of 40 · Boss in n rooms“). Status unter Einheiten: Buffs links, Debuffs rechts in dezent roter Kapsel (`DEBUFF_SET`, `.st-deb`).
- **Kleine Animationen (28.11., `ev2/anim.py`, alle lokal, aus bei `FASTFWD`/`PREVIEW`, `GX_FX_SLOW` nur für Aufnahmen):**
  - Aufwerten am Lagerfeuer (`gxUpgradeFx`): goldener Hammer schlägt auf die Karte, Blitz und Funken, Karte wechselt aufleuchtend zur neuen Version. **Neu:** Hammer nach Nutzer-Vorlage: blockiger Holzkopf mit Maserung, Eisenkappen an beiden Schlagflächen mit Nieten, Eisenmanschette, Griff mit Lederwicklung, Knauf und Lederschlaufe (`GX_HAMMER`); beim Ausholen etwas größer (näher), beim Aufschlag kleiner (in die Karte). Hammer schlägt 3× auf die Karte wie auf einen Amboss (Drehpunkt am Griffende), jeder Schlag mit Blitz, Ring, Funken mit Schwerkraft und Stauchen der Karte, die Karte glüht stärker; beim 3. Schlag wird sie zur neuen Version (Glanz-Wisch, „Upgraded!“). ~2,7 s. Läuft auch im Forge-Event und bei Event-Auswahlen „upgrade a card“ (z. B. Rune Anvil, `ui.js`).
  - Gem einsetzen (`gxSocketFx`): Sockel schnappt ein, Lichtring in Gem-Farbe läuft über die Karte, geänderte Werte (`.cdesc b`) blinken.
  - Belohnung gewählt (`gxRewardFx`): Karte fliegt im Bogen zum Nachziehstapel, die anderen verblassen. Epic/Legendary werden mit Glanz-Wisch aufgedeckt (`gxShine`).
  - Gold (`gxCoinFx`): Münzen springen hinter dem Victory-Fenster von den Gegnern hoch (Ebene im `#overlay` unter dem Panel) und fliegen zur Goldanzeige, „+Gold“ (einmal pro Kampf und eigenem Held).
  - Waffenkammer (`gxArmoryFx`, Aufruf in `logic.js` bei `take`): Schatz fliegt aus der Szene in die Mitte, wird groß mit Lichtring, Gems verwandeln sich in den echten Gem; darunter Name + Wirkung (z. B. „+14 max HP“, „+200 Gold“, „Burn Gem · Apply +4 Burn“); danach fliegt er zum Inventar (Gold zur Goldanzeige, Rüstung zum Helden); Team-Schätze verblassen in der Mitte. Anzeige in der Mitte ~1,8 s mit sanftem Schweben (Nutzerwunsch: 1 s länger), gesamt ~2,75 s, nur für eigene Helden. Alle 8 Schätze getestet.
- **Gold oben rechts neben Inventory** (`#hudGold`, `hudGold()` in `refreshUI`): Münze + Gold des angezeigten Helden. Im Gem-Bildschirm keine eigene Goldanzeige mehr (die überlappte den Leave-Knopf: Klassenname `.gx-gold` war doppelt vergeben, Animation heißt jetzt `.gx-goldfx`).
- Raumwechsel-Blende öffnet sofort und schneller (560 ms statt 850 ms mit Verzögerung).
  - Raumwechsel (`gxRoomFx`): runde Blende öffnet sich (`@property --gxr`); Perlen-Anzeige rückt sichtbar weiter (`gxPipFx`), Boss-Raute pulsiert rot.
  - Buff steigt (`gxBuffBump`): Symbol hüpft, „+n“ steigt auf. Statusleiste wird nur bei Änderung neu geschrieben.
  - Run gewonnen (`gxWinFx`): Konfetti und drehende Lichtstrahlen hinter dem Fenster (werden bei `showOverlay`/`hideOverlay` entfernt). Niederlage (`gxDefeatFx`): Helden blenden ins Dunkel aus, Fenster erscheint nach ~1,9 s.
- **Rechtsklick-Ansicht** übernimmt alle Eigenschaften der Karte (`{...c}`: Gems, Runen, Prägungen, Boni), nur Upgrade/Foil variieren. Geprüft: Gem-Bonus ist bei allen Karten in Standard und Upgraded gleich. Follow-up einer aufgewerteten Karte steht als „Name+“ im Text (z. B. Open Wound: „Follow up: Expose+“).
- Bot „hängt“ war ein Fehler im Testskript: `S.phase === 'won'` ist auch die kurze Phase nach jedem gewonnenen Kampf (vor `victory()`), das Skript hat dort abgebrochen. Mit korrekter Bedingung spielt der Bot durch (Raum 5+).
- **Glossar: Soulforger-Karten** (28.11.): Die Hover-Vorschau „Creates: …“ (z. B. Soul Avatar, Tailored Gifts) markiert erschaffene Karten nicht mehr als gesehen (`CD_BUILD` beim Bauen der Vorschau). Einmalige Bereinigung alter Einträge (`dc-seen-fix1` entfernt alle `crafted`-Karten aus `dc-seen`).
- **Tailored Gifts im Soulforger-Glossar immer sichtbar** (28.11.): alle 21 Subklassen-Gifts offen, ohne gesehen zu werden (zählen dabei nicht als gesehen). Soul Spark, Spirit Ward, Soul Avatar bleiben verdeckt, bis man sie sieht. Alte Gifts der entfernten Magier (Embers, Frost, Thunder) erscheinen nicht mehr. Neue Subclass → Gift in `GIFT_BY_SPEC`, erscheint automatisch.
- Schriftwechsel Cinzel → serifenlos ausprobiert und auf Wunsch zurückgenommen: Cinzel bleibt.

## Kartenänderungen von Fable (30.11.2026, noch nicht veröffentlicht)
- Quelle: `kartenaenderungen-2026-11-30.md`. Code: `ev2/c30/` (changes.js = Werte, mech.js = Mechaniken, cards.js = 76 neue Karten mit Präfix `c3_`, art.js = Bilder/Symbole/Fallen, c30.css), eingebunden über `ev2/c30.py` (letzter Schritt der post29-Kette).
- Werte: Shieldstrike verbraucht 50 % Block; Enduring Thorns behält 50 %/75 %; Sunfall 32/12; Blitzkarten +1; Celestial-Heilungen mit Retain; Charge the Storm, Storm Sequence, Etch: Echo entfernt; Assassin-Bleed (Executioner); Ranger Attack/Block −1 Energie, Adrenaline/Tempo/Overclock gesenkt, Mark max +30 %, Rift startet mit 2 Runen, Sky Fury 5; Curfew 2; Soulbinder-Werte (Echo Glyph Epic 4, Haste Glyph, 1 Dauerprägung pro Kampf, Chainweaver-Boni); Eldritch (Sleeper draw 2, Riptide +2, Pressure Wave 6).
- Neue Mechaniken: Trap (unter dem Gegner, löst vor seinem Angriff aus, Vorschau rechnet sie ein, Historie „Trap – Name“), Static (5 → Paralyzed, CC-immun → 10 Schaden), Push, Radiance (Überheilung), Retain-Zähler, Sealed Veins, Pain Chain/Chain Gang (Kette als Linie zwischen Gegnern), Lifeline, Sigil (HP-Leisten-Vorschau), Soul Weapon, Melt Down/Reforge/Scrap Armor/Overheat, Daydream, Guardian of Sleep, Apex Predator, Consume the Brood, Paradox/Time Loop, Ball Lightning.
- Vereinfachungen: Lifeline verbindet das Ziel mit dem Spieler (Ziel = selbst → Verbündeter mit den wenigsten HP); Melt Down nimmt die schwächste, Reforge die zwei stärksten erschaffenen Karten automatisch.
- Tests: Funktionstest `/tmp/c3/t.js` (alle Klassen, ~160 Prüfungen), Textüberlauf normal/Upgrade/Foil geprüft, UI-Klicktest (Glossar, Menüs, Hover, Lockview, Ziehen).
- Bot-Simulation (30.11., 65 Läufe, 3er-Teams, jede Spec 6–12×, `tools/sim.js` mit Jobliste; Achtung: Spec-Indizes gelten in teamKeys-Reihenfolge brawler, knight, assassin, ranger, mage, soulbinder, eldritch, singer): Ø Raum 9,5, kein Sieg, meist Tod am ersten Biom-Boss (Raum 10). Stark: Melody 12,2 · Thornwarden 11,3 · Runebinder/Druid 11,1. Schwach: Pop Idol 5,7 · Thief 5,9 · Acolyte 6,3 · Stormweaver 7,8. Klassen: Mage/Soulbinder/Singer/Knight ~10,1, Assassin 7,9.
- **Gegner-Aktionsstärke (30.11. 15:30, `c30.py`, in `rollIntent`):** Faktor `MV` auf Schaden, Block, Protect, Block für Verbündete, alle Heilungen und Aegis: normale Gegner/Diener ×0,85, Elites/Bosse ×1,45 (zuerst 1,35, dann +10 Punkte). HP unverändert. Beispiel 1. Biom, 3 Helden: Front 20 → normal 20 (vorher 24), Elite/Boss 34; Area 20 → normal 15, Elite/Boss 29.
- **Gegner-Balance (30.11. nachmittags, `c30.py`):** In `moveAI` sind Block-Aktionen (`block`/`blockAllies`/`protect`) ×1,08 gewichtet, bei Tanks ×1,25, Angriffe der Tanks ×0,9 (Tanks: Block-Anteil 46 % → 55 %, Angriffe 54 % → 46 %; Healer/Mage/Assassin etwa +5–6 % Block). Splash- und Area-Angriffe normaler Gegner (keine Elites/Bosse) −10 % in `rollIntent`, vor der Skalierung. Gegnerliste: Hinweis im Kopf.
- **Edelsteine neu (30.11. abends, ersetzt die Erster-Treffer-150-%-Regel):** wieder die alten Werte pro Treffer; Angriffe mit nur einem Treffer (auch Area/Splash) bekommen den doppelten Edelstein-Wert (Schaden, Poison, Burn, Ice, Mark, Bleed, Payback, Rune/Depth …), Schwellen bleiben. Skills normal. Umsetzung: `gemPerHit` merkt die Edelstein-Anteile (`s._gemD`), `c3GemDouble` verdoppelt am Ende von `stats`. Text der Edelsteine: „+4 Damage · single-hit Attacks +8 Damage“. Geprüft: Quick Shot 6 → 14 (Damage Epic), Triple Shot 2 → 6×3, Area 12 → 20, Fleeting 22.
- **Status-Anzeigen für alle neuen Effekte** (`c3StatusSync` in `updateUnit`, aus dem Zustand abgeleitet): Gegner Pain Chain (mit Partnernamen und %), Trapped (alle Fallen), Unstable Portal; Helden Lifeline (mit Partner), Daydream, Sanctified Shield, Steady Aim, Runic Anchor, Paradox, Sweet Dreams. Videos: `neue_animationen.mp4`, `neue_effekte.mp4` (`/tmp/c3/fxvid.py`).
- **Testbericht 30.11. umgesetzt:** Shieldstrike/Shield Explosion/Holy Reversal fragen ein Ziel ab (`needsTarget` mit `kx.blockDmgPct`/`thornsDmgPct`, `atkType` auch ohne Grundschaden); Status auf Mehrfachtreffer-Karten mit „per hit“ (Poison/Burn/Ice/Weak/Vulnerable/Bleed, allgemein); Spirit Bond wertet zuerst die Geisterkarte auf der Hand auf, Upgrade 2 Karten, Spinne +2 Poison (`M2_BOND`); Avatar of Rage heilt einmal pro Zug auch bei Zugbeginn unter 25 % („Once per turn while below 25% HP“); Fleeting-Edelsteine geprüft – keiner verdoppelt eine Schwelle (Surge kann nie Fleeting sein); Payback Gem erster Treffer +1, weitere +1 (Fleeting +2/+1, `first`/`later` in `GEM_PH`); Chain Reaction und Exploding Tip bleiben bei 2 Energie.
- Figuren-Nacharbeit: Deadeye ohne Haarsträhne, Pfeil steckt im Körper (Spitze verdeckt); Tidecaller-Krone bleibt durchgehend sichtbar; Stormweaver-Umhang verschwindet mit; Melody flattert im Idle mit den Flügeln.

## Neue Klasse Singer (30.11.2026, noch nicht veröffentlicht)
- **Klasse Singer** mit **Melody** (Heal · Support), **Diss Rapper** (Support · DPS), **Pop Idol** (DPS · Support), 60 HP, nach `singer-klasse-uebergabe.md`. Dateien: `ev2/singer.py` (in `post29.py` nach `paladin2.py`) + `ev2/singer/` (`data.js` Karten/Specs/Status/Glossar/Gems/Gifts/Buddy, `mech.js` Mechaniken, `ui.js` Oberfläche, `avatars.js` Figuren, `fx.js` Effekte/Angriffe/Idle/Tode, `cardart.js` 99 eigene Kartenbilder, `singer.css`). Präfix `sg`.
- **Melody:** Energie = Cheer (max 10, Rundenstart `sgMelRefill`: 3 pro fehlendem Verbündeten unter 3, + Metronome, + Magnum Opus-Übertrag); +1 Cheer pro Verbündeten-Karte (`sgAllyPlayed`, Duett/Rising Orchestra). Melodien `h.sgMel` (Melancholy/Drive/Lament, Kosten −1 bzw. −2 mit Favourite, nie unter 1), „Change Melody“ (Token, jede Runde genau eine, Auswahl als Karten `sgmel_*`, alle anderen Helden +1 Energie, Melody nicht). Headphones/Favourite Song laufweit in `h.sgRun` (+1 Upgrade am nächsten Lagerfeuer, Pool-Ausschlüsse in `cardPool`). Heilkarten mit Headphones auch auf Gegner (Ziel Held oder Gegner).
- **Diss Rapper:** Cheer/Boo per Snapshot-Vergleich (gebuffte Helden / gedebuffte Gegner pro Karte), Schwellen nach jeder Karte: Tumult (5/5, 4 Schaden pro Stack durch zufällige Verbündete mit deren Buffs), Ovation (10, Platinum 7), Shutdown (10/7: 3 Weak, Buffs bis nach dem nächsten Gegnerzug weg, Passiv-Armor/Thorns nicht bei Boss/Elite, Reposition `sgRepoOrder`). **Choose:** Karte auf Held = Hype, auf Gegner = Diss; beim Ziehen leuchten beide Seiten, die Karte zeigt nur die gewählte Seite; G.O.A.T./Double Time: zweites Ziel per Klick ohne Fenster (Hinweis über der Hand, Esc bricht ab), Aktion `play` mit `target2`.
- **Pop Idol:** Cheer +1 pro Karte (max 3/Zug, max 20/30), Star Power +1 Schaden pro Treffer je 3 (2) Cheer auch für das Spotlight, −2 Cheer pro ungeblocktem Treffer, Spotlight `S.sgSpot` (Lichtkegel). **Encore:** Knopf über der Hand (oder Taste E), Aktionen `sgencore`/`sgencno`, Wiederholung als Tmp-Kopie (kein Cheer, kein Played-again). One More Time, Legends Never Die, Requiem über `m2Immortal`/`checkHeroDeaths`.
- Figuren mit Idle (Fee dreht sich mit Haar-Schwung, Rapper-Freestyle mit Wörtern, Idol-Drehung + Mikro hoch), Cheer-Geste des Idols, Angriffe (Notenwelle / Schallwelle mit Wörtern / Holo-Strahl), Tode `sgfairy`/`sgmicdrop`/`sgcurtain` mit Klängen, Effekt-Klänge (Melodie-Akkord, Applaus, Buhrufe, Tumult, Encore, Spotlight, Mic Drop, Finale).
- Bot (`tools/sim_bot.js`): Melody spielt zuletzt, Ziele für Helden-/Choose-Karten, Melodie-Wahl, Encore-Entscheidung.
- Test `/tmp/sing_t.py` + `sing_t.js`: 342 Prüfungen je Karte (Solo, Duo, 4er) ohne Fehler. **Befund:** Melody solo hat keinen Schaden (nur mit Headphones) und kann solo keinen Kampf gewinnen.
- **Änderungen 30.11. nach Rückmeldung:** Change Melody gibt nur noch **einem gewählten Verbündeten** 1 Energie (Karte `allyTarget`, `sgChangeMelody(h, opt, rec)`). Pop Idol: Spotlight startet auf dem Verbündeten mit den meisten Max-HP, nicht mehr auf ihr selbst (Diva Moment / Legends nehmen es weiter bewusst). Encore X steht auf Catchy Hook / Chorus wieder im Text (`sgEncTxt(s, x)`). Passive aller drei vereinfacht (kurze Zeilen, Hervorhebung `.sgk` weiß statt goldener Block-Überschriften). Ein gemeinsames Glossar-Stichwort **Cheer** („Every Singer uses Cheer differently“ + je Subklasse farbig 1–2 Sätze) und **Boo**; Tumult nennt den Schaden.
- **Tooltips der Singer-Anzeigen** neu (`sgTipAttr`, HTML über `data-tiph`): Titel, Statuszeile mit Werten (z. B. „Cheer 4/10 · Boo 2/10“) unter einer Trennlinie, dann kurze Zeilen; Mechaniken farbig (Ovation grün, Shutdown rot, Tumult orange mit „(5 Cheer + 5 Boo)“ und Schaden), Unterzeile grau. Vorher war `data-tip` reiner Text (HTML-Tags sichtbar).
- **Glossar-Fehler behoben:** Karten-Tab einer Spezialisierung bei doppelt gewählter Klasse (`singer2:dissrapper`) – Klasse jetzt über `clsOf()`.
- Rapper wackelt nicht mehr mit den Füßen (Bein-Animation entfernt, Oberkörper-Nicken halb so stark), Pop Idol neu im Spielstil (pinke Zöpfe mit Sternen, dunkle Kontur, Crop-Top + Faltenrock, Stiefel, Mikro) und ruhig (nur leichtes Atmen statt Hin-und-her-Kippen).

## Figuren-Neugestaltung + Animationen (30.11.2026, noch nicht veröffentlicht)
- Dateien: `ev2/art3.py` (in `post29.py` nach `singer.py`) + `ev2/art3/` (`lib.js` Zeichenhilfen `A3`, `chainweaver.js`, `robed.js` Runebinder/Soulforger/Tidecaller, `rangers.js`, `acolyte.js` 5 Stufen, `singers.js`, `anim.js` Ruhe-Momente + Tode, `art3.css` Todes-CSS, `snd.py` Todes-Klänge, `spawn_fix.py`). Stil wie Druide/Mage/alte Ranger (frontal, großer Kopf, dunkle Kontur, Verläufe). `ev2/art2/` = verworfener erster Versuch.
- **Ruhe-Momente** (ohne Ton): Chainweaver – Kette löst sich vom Arm, richtet sich wie eine Kobra auf, schaut sich um, wickelt sich zurück (rAF, `a3Frames`). Runebinder – Buch blättert, Rune fliegt zum Arm und bleibt als leuchtendes Tattoo (max. 4 zusätzliche). Soulforger – Hammer auf den Geister-Amboss, Funken, Umriss einer Klinge. Deadeye – Atem anhalten (Sehne spannt, Fadenkreuz am Auge, Schweißtropfen), Strähne wegpusten. Stormweaver – Mantel weht, Blitz von der Bogenspitze ins Haar, Haare stehen ab, glattstreichen. Rift – Hand ins Portal, kommt aus zweitem Portal am Kopf, tippt auf die Schulter. Knockout – zweimal Handschuhe zusammen, drei Schattenbox-Hiebe, Gürtel. Drunk Master – kippt nach hinten, Kranich auf einem Bein (Hose per `d`-Animation), Schluck, Flammen-Rülpser. Tidecaller – Tentakel aus dem Saum tastet nach dem Stab, wird angetippt, taucht ab. Singer an neue Figuren angepasst. Knockout/Drunk-Master-SVG bekommen Klassen per `a3Tag`.
- **Tode** (`DEATH_STYLE` a3chains/a3pages/a3iron/a3arrow/a3cloak/a3split/a3count/a3snore/a3flood, Requisiten mit SMIL in `DEATH_PROPS`, Teile per CSS, Klänge im `hdeath`): Ketten ziehen sie in den Boden (Kettenhaufen, Kugeln rollen heraus) · Tattoos fliegen ins Buch, Pergament, zerfällt in Seiten, Buch klappt zu und fällt auf den Haufen · Kniet auf den Hammer gestützt, Glut erlischt von unten (Eisen-Kopie `.a3clone` mit Wisch-Maske), Geister-Amboss wird echt · letzter Pfeil senkrecht hoch, landet Sekunden später zitternd neben ihr · Blitz, weiße Silhouette, nur der Mantel hängt und fällt zusammen, Funken · Portal schließt um die Hüfte, Oberkörper fällt, Beine fallen aus zweitem Portal · in den Seilen, Zählen 1–10, Zucken bei 9, Glocke, Handtuch · Flasche hoch, fällt, Flasche landet aufrecht in der Hand, Schnarchen · Flut bis zur Krone, Strudel, Krone dreht sich und bleibt liegen. `syncDeath` hält bei einigen Toden die SMIL-Animationen der Figur an (`pauseAnimations`, beim Wiederbeleben weiter).
- **Titelbildschirm** wählt seine Helden erst nach dem Laden aller Skripte (`DOMContentLoaded`) – zeigt damit immer die aktuellen Figuren und Animationen.
- **Drowned Spawn**: neues Kartenbild und Diener-Symbol (kleines Tiefsee-Wesen mit Leuchtköder und Zähnen, halb im Wasser).
- Video aller Ruhe-Momente und Tode mit Ton: `figuren_animationen.mp4` (Werkzeug `/tmp/a3/vid.py`).
- **Nachbesserung 30.11. nachts:** Knockout und Drunk Master: Ruhe-Momente und Tode wieder wie vorher (Hocker/Handtuch, Flasche/Zzz). Soulforger-Schlag endet auf dem Amboss. Stormweaver-Idle: Arm wird für das Glattstreichen vor den Kopf gelegt, Haare legen sich mit jedem Streichen. Stormweaver-Tod: Umhang segelt schaukelnd zu Boden. Deadeye-Tod: der Pfeil landet in ihr (Blutstropfen). Melody-Idle: Looping in der Luft (ganze Figur auf einer Kreisbahn mit Drehung). Pop-Idol-Idle: singt ins Mikro (Kopf zurück, Mund weit, Noten). Pop-Idol-Tod `a3idol`: Mic Drop (Mikro fällt mit Rückkopplung), dann fällt sie um.
- **Heldenwahl:** Passive dezent eingefärbt (`hsPassiveColor`: Keywords gelb, HP-Schwellen orange, je Begriff nur das erste Vorkommen). Platz-Beschriftungen Rear/3./2./Front liegen vor der ausblendenden Klassenliste. Pop-Idol-Passiv nennt den Spotlight-Start, Diss-Rapper-Passiv nennt die Werte (Ovation 30 % fehlende HP als Block, +50 % Schaden, 1 Energie; Shutdown 3 Weak, Buffs bis nach ihrem nächsten Zug weg, Reposition; Tumult je Punkt 4 Schaden). Gift of Hype: 1 Cheer + 1 Boo, Karte ziehen.

## Edelsteine pro Treffer (30.11.2026, noch nicht veröffentlicht)
- Regel nach `edelsteine-mehrfachtreffer-2026-11-30.md`: Edelsteine, die pro Treffer wirken, geben auf dem **ersten Treffer einer Karte 150 %** des bisherigen Werts (aufgerundet), auf **jedem weiteren Treffer 50 %** (kaufmännisch, mind. 1). Fleeting verdoppelt vorher. Betroffen: Damage, Lightning, Poison, Burn, Ice, Vampire, Toxin, Bleed, Dream, Hunter's Mark, Debt, Glory (Schadensteil), Shadow (Schadensteil), Rage, Sniper, Corruption (Schaden bei 100), Payback, Rift Shard und Pressure (Gesamtbonus aus Runen bzw. Depth).
- Technik (`ev2/gems2.py` + `ev2/gems2/gems2.js`, in `post29.py` nach `art3.py`): `stats` rechnet je Edelstein den Anteil um (`gemSnap`/`gemPerHit`): im Feld steht der Wert für weitere Treffer, der Zusatz für den ersten Treffer liegt in `s.gh` (Pfade wie `dmg`, `poison`, `kx.bleed`, `ax.gemSniper`). In `playCardInner` wird `s.gh` beim ersten Treffer der Karte aufgeschlagen und danach wieder abgezogen (`gemSet`), über alle Wiederholungen (Thousand Cuts, Echo) hinweg; jedes Ziel dieses Treffers (Area/Splash/Pierce/Radius) bekommt den vollen Wert. Flexible Edelsteine nutzen den neuen Grundwert. Rift Shard/Pressure: eigener Anteil `gemRuneScale`/`gemPerDepth`.
- Texte: Edelstein zeigt groß den neuen Grundwert, darunter „further hits +X“ (Hover: Regel); Karte mit einem Treffer: Bonus eingerechnet, Mehrfachtreffer: Wert pro Treffer + Zeile „First hit +X“ (z. B. „First hit +4 Poison.“). Schadens-Aufschlüsselung: eigene Zeile „Gem (first hit)“. Glossar nennt die Regel. Fleeting-Texte verdoppeln keine Schwellen mehr (Mark for Death, Spread, Lull, Dawn).
- Getestet: Heavy Strike + Epic Damage 8 → 14; Triple Shot 2×3 + Epic Damage → 8/4/4 (vorher 6/6/6), Fleeting → 14/6/6; Epic Poison auf 3 Treffern 10 Poison (vorher 12), auf 1 Treffer 6. Kartentest aller Klassen ohne Fehler. Offen: Balance-Messung mit `cardeval.py`, Excel-Liste der Edelsteine.

## Nach Version 0.5.6 (noch nicht veröffentlicht)
- **Elemental Mage neu gestaltet** (`ev2/elemental_art.py`, kreisende Hand-Magie aus `ev2/el_orb.txt` unverändert übernommen): Robe aus Eis und Blitz (blaue Robe mit hellem Eis-Mittelteil, Eiszacken und Frostkante am Saum, Eis-Schulterstücke, hoher Eiskragen, zuckende gelbe Blitze auf Robe und Ärmeln), silberweißes Haar, leuchtende Augen (Eis/Blitz), **Flammenkrone** (goldener Reif mit drei Edelsteinen, fünf wabernde Flammenzungen, aufsteigende Glut). Klassen für Effekte: `.el-crown-fl`, `.el-bolt`, `.el-frost`, `.el-pauldron`, `.el-robe`.
- **Elemental Mage, 2. Fassung** (`ev2/elemental_art.py`, 1. Fassung als `elemental_art_v1.py`): wieder zweigeteilt wie das alte Design – rechte Hälfte Eis aus dem alten Mage (Eisrobe, Eiszacken, Frost-Schulterstück, Eis-Haarsträhnen, Eis-Auge), linke Hälfte statt Feuer jetzt **Blitz** (dunkelviolette Sturmrobe, gelbe zuckende Blitze auf Robe, Ärmel, Schulterstück, Haar und Gesicht, Blitz-Saum, gelbes Auge) + **Flammenkrone** aus der 1. Fassung. Krone sitzt tiefer auf der Stirn und folgt der Kopfrundung (Reif gebogen, kleinere Flammen, `crown2()`); das alte braune Haar samt Strähnen ist weg. Blitz-Hälfte der Robe und Ärmel jetzt leuchtend gelb mit weiß flackernden Blitzen (`boltW`), Saum weiß; Schulterstücke neu: links gelbe Blitz-Platte (Verlauf `elPauY`, weiße Glanzlinie, Blitzzacke), rechts Eis-Platte mit drei Kristallen. Kreisende Hand-Magie unverändert (links Feuer, rechts Eis). Ruhe-Animation und Element-Reaktionen beim Zaubern laufen weiter über `elCastFx`.
- **Intangible-Tooltip verständlicher** (Wirkung gleich): „Takes at most 1 damage from anything – every hit, and every Poison, Burn or Nightmare tick.“ Unremovable-Zusatz jetzt „· Unremovable: cannot be removed or stolen.“
- **Debuffs mit Dauer zeigen die Züge** (`ev2/dbturns.py`, aus `post29.py`): große Zahl am Symbol = verbleibende Züge, die Stärke steht im Tooltip. Infernal Mark (Tooltip „takes 50% more Fire damage … 2 turns left“), Radiant Burn (längste Ladung; Tooltip Schaden + Ladungen), Fearful und Hunter's Mark (1). Weak/Vulnerable zeigten schon Züge; Stapel-Debuffs (Burn, Gift, Bleed, Mark, Dream …) bleiben bei Stapeln. **Infernal Mark erneut:** Dauer wird aufgefrischt (höherer Wert bleibt), Text „Infernal Mark refreshed – N turns“ + Debuff-Animation. **Regel für neue Debuffs mit Dauer:** `show` = Züge, Stärke in `tip`.
- **Auto-Weiter in Events und am Lagerfeuer** (`ev2/autoleave.py`): Ist außer „Leave“ nichts mehr anklickbar (und man hatte in diesem Event schon eine Wahl, oder ein Mitspieler hat schon verlassen), drückt das Spiel nach 1,6 s selbst „Leave“ – im Koop geht es weiter, sobald alle fertig sind. Lagerfeuer: nach Rest/Upgrade/Unsocket automatisch „Next hero“ bzw. „Leave the campfire“. Wartet auf Animationen/Ergebnisfenster. Events mit offenen Wahlen (Manor, Djinn, Oasis, Guildhall, Golem, Forge) bleiben offen.
- **Elemental Resonance neu** (`ev2/elres.py`): zählt jede Elementkarte, die vorher in diesem Zug gespielt wurde (egal welches Element, N Stück); die nächste Elementkarte bekommt ihren Bonus × N (Feuer +4 Schaden, Eis +2 Ice, Blitz +1 Treffer je Karte). Skills ohne Schaden/Ice wirken direkt aufs Ziel (sonst zufälliger Gegner): Feuer = Schaden (mit Infernal Mark), Eis = Ice, Blitz = Treffer à 3 Schaden. Getestet: Feuer+Eis+Blitz → Infernal Mark 18 (12 × 1,5), Frost Armor 6 Ice, Charge the Storm 2 Treffer, Ember Shot +12.
- **Arcane Overload:** Upgrade zieht 1 Karte statt +1 Energie (+75 %); ausstehender Bonus steht als Buff „Arcane Overload 50%“ in der Buffleiste (`arcaneOv`, `ev2/arcov.py`).
- **Plunder** stiehlt 1 Stapel (Strength 5 → 4, Held +1); Schalter-/Prozent-Buffs (Intangible, Bulwark, Flags) ganz. Text „Steals 1 stack of a buff per target.“
- **Intangible-Gegner halbtransparent** (Sprite 42 %, nicht eingegraben, `ev2/intang.py`).
- **Boss-Tür in der Raumwahl** zeigt den Boss des Bioms (Morrgan/Malgrath/Vaelor/Khepri) und „<Name> awaits.“ (`bossDoorIcon`, `ev2/bossdoor.py`). Khepri 9 px tiefer (Klasse `k-<key>` an Gegnern).
- **Furious Blacksmith (Forge):** keine Dornen mehr; Start +3 Strength, danach jede Aktion +2 Strength (stapelt). Gegnerliste neu erzeugt.
- **Forge im Koop:** „Swing the hammer“ öffnet die Kartenauswahl für alle (`op:'forgeview'`, `ev.view`), nur der Host kann klicken („The host chooses a card to upgrade“); Gäste können ihr Fenster schließen.
- **Sandsturm-Miss:** verfehlt der letzte Treffer ein Ziel, legt die Aktion keine Debuffs auf dieses Ziel (`t._miss`, Reset in `histBegin`, `ev2/nomiss.py`).
- **Schadensvorschau:** Schaden an sich selbst (Dornen des Ziels, HP-Kosten) als rote Anzeige „−4“ über dem Helden (`selfhurt`, `ev2/selfhurt.py`). Burn-Vorschau auf der HP-Leiste rechnet Infernal Mark mit.
- **Infernal Mark geprüft:** +% auf Feuerkarten-Schaden und auf Burn-Ticks, 2 (3) volle Runden (läuft nach dem Burn-Tick im Gegnerzug ab).
- **Raben-Passiv (Druide):** zählt der Geist beim Ausspielen (Karte, die zum Raben macht, löst nicht aus; Karte, die vom Raben wegwechselt, schon). Auslösung: leises Krächzen (`caw`: zwei heisere „kraa“-Rufe, Sägezahn+Rechteck mit 74-Hz-Rauheit, Formanten 1050/1900 Hz, Tiefpass 2,6 kHz), die gezogene Karte springt groß in die Mitte und fliegt dann in die Hand (`m2RavenCard(h, card)`, `ev2/raven.py`). Weiter 33 % pro Skill, 1× pro Runde.
- **Radius-Gem auch auf Block- und Buff-Karten** (`ev2/radius.py`): Block-Karte → weitere Helden (zuerst die mit dem meisten eingehenden Schaden, dann wenigste HP, `radiusHeroes`) bekommen denselben Block; Buff-Karte → weitere Helden bekommen den Buff (mit `buffApply`, zählt Kopien). Kartentext „N more heroes also gain the Block / get this buff“. Nicht möglich (Grund beim Einsetzen): Buffs, die nur mit der eigenen Klassenmechanik etwas tun (`RADIUS_NO_BUFF`: Knockout-Schlag/Momentum, Sanity/Corruption, Dream Eater, Greed, Diener, Elemente, Geister, Drunken Thief, Blood-Soaked Frenzy), Karten mit Sonderwirkung ohne Buff-Status (Guardian's Oath, Rehab, Fallback) und Karten, die schon ALLE treffen. Getestet: alle 51 erlaubten Buff-Karten geben den Buff genau einem weiteren Helden; Turn-Start-Buffs (Fortify, Guard jede Runde, Pyramid, Thorns, Heilungen) wirken auch auf andere Klassen.
- **Elemental Cataclysm neu** (`ev2/cata.py`): beim Ausspielen Auswahl (Fenster wie Drunk-Master-Optionen, `style:'cata'/'cataUp'`, Optionen `cFire/cIce/cLight`), die Karte wird zu diesem Element (zählt für Instability/Resonance): Feuer 60 auf ALLE, +2 pro Burn des Ziels · Blitz 5× 2–20, Splash · Eis 20 und friert das Ziel ein (beachtet CC-Immunität), schon gefroren ×5. Upgrade 75 / 3–25 / 25. Kosten-Kugel zeigt ein verschmolzenes Symbol aus allen drei Elementen (`M2_COST.fused`, Karten-Feld `elIcon`). Getestet: 60, 70 (5 Burn), 75; Eis 20 / 100 / 125; Blitz ~45.
- **Eternal Cycle:** Spirit-Effekt 4× (vorher 3×); upgegradet der upgegradete Spirit-Effekt 4× (Wolf 3 Schaden + 1 Weak, Bär 3 Block + 1 Guard, Hirsch 5 Heilung, Spinne 5 Gift, Rabe 1 Karte + am Ende 1 Energie), `ev2/ecycle.py`.
- **Mine-Event:** Abstimm-Kugeln über „Dig on“ wurden abgeschnitten (`overflow:hidden`) – jetzt voll sichtbar.
- **Radius auf (fast) allen Karten:** auf Karten ohne Schaden wird verglichen, was der Empfänger durch die Karte bekommen hat (Block, Buffs, Guard, Thorns …), und dasselbe bekommen die Radius-Helden (`radiusSpread`); auf Skills gegen einen Gegner gehen neue Debuffs auch an die Nachbarn (`radiusSpreadEnemy`, z. B. Infernal Mark). Ausgenommen: Klassen-Ressourcen (Momentum, Depth, Payback, Fury, Combo, Corruption, Arcane Overload …, `RADIUS_NO_KEYS`/`RADIUS_NO_BUFF`) und Karten, die schon ALLE betreffen. Test über alle 21 Subklassen: z. B. Drunk-Master-Guard-Skills, Paladin-/Gladiator-Block, Buffs gehen an einen weiteren Helden; Karten nur mit Ziehen/Energie/Heilung/Beschwören haben nichts zu verteilen (Heilung läuft wie bisher über die Heil-Radius-Regel).
- **Elemental Cataclysm – Auswahl als Karten:** drei Anzeige-Karten „Elemental Cataclysm“ (`ecata_fire/ecata_ice/ecata_light`, custom/basic/token, nie im Pool, eigene Bilder) mit Element-Kosten-Kugel, normalem Kartentext und Keywords; Klick oder Taste 1–3, upgegradet mit den höheren Werten.
- **Elemental Cataclysm + Edelsteine:** Die Auswahl-Karten zeigen die eingesetzten Gems (Slots, Namenszusatz, Wirkung im Text) und die Gems wirken auf das gewählte Element (Schaden-Gem +X, bei Blitz wie bei Blitzkarten +X / +2X auf den Bereich, Burn-Gem pro Treffer, Mehrfachtreffer/Radius addieren). Für das Einsetzen zählt die Karte als Angriff mit Schaden. Getestet mit Damage+Burn Stufe 3: Feuer 63 + 3 Burn auf alle, Eis 23 + 3 Burn, Blitz pro Treffer +3 Burn.
- **Elemental Fusion + Edelsteine:** zählt beim Einsetzen als Angriff. Schaden-Gem erhöht den Fusions-Treffer (Text „+X damage“), Radius fusioniert zusätzlich die Nachbarn (Text „Also fuses N nearby enemies“), Burn-/Ice-Gems legen vorher Stapel auf, die gleich mitverbraucht werden. Getestet (4 Burn + 2 Ice): ohne Gem 30, Damage-Gem 33, +Radius 33/33, Burn-Gem 45.
- **Eternal Cycle / Spirit mehrfach:** jeder Auslöser läuft einzeln wie ein Kartenwurf (Geist-Aufblitzen, 0,33 s Abstand), Ziele werden verteilt (Wolf: zuerst Gegner ohne Weak, Bär: Guard/Block reihum, Spinne: reihum), `m2SpiritFx` async.
- **Bedienung blockiert nicht mehr** (`ev2/nobusy.py`): Karten wählen/ziehen/ausspielen, End Turn und alle Knöpfe (Shop, Events, Lager, Türen …) gehen auch, während eine Aktion läuft (eigene oder die eines Mitspielers) – die Aktion kommt in die Warteschlange und läuft danach; `execute` prüft wie bisher alles (Energie, Karte noch auf der Hand …). Nur Anzeige-Logik (Auto-Weiter, Gem-Bildschirm-Neuzeichnen, Desync-Prüfung) wartet weiter. Koop-Desync-Test OK.
- **Heldenwahl:** eigenen Helden auch per Rechtsklick oder Herausziehen aus der Leiste entfernen; Host sieht × auch bei Helden verwaister Spieler (`ev2/hsx.py`). Lobby-Verlassen geprüft (3 Seiten): Helden und Name des Spielers verschwinden bei allen.
- **Zugbeginn-Auslöser später:** Afterparty Strike (Drunk Master) läuft nach „Your Turn“ und dem Ziehen, mit Pause und 0,2 s zwischen den Treffern (`dmPendingStrikes`); vor dem Knockout-Fury-Schlag zu Rundenbeginn 0,65 s Pause (`ev2/startdelay.py`). Guard-Vorschau beachtet Guard-Lock.
- **Eternal Cycle** löst pro Auslöser auch Spirit Wolf aus (zählt wie eine Spiritkarte). Druiden-Startgeist: alle 5 gleich wahrscheinlich (geprüft).
- **Barbar-Texte:** Passive (Heldenwahl/Kampf), HP-Leisten-Tooltip, Unbound Berserker und Avatar of Rage: jede Schwelle eigene Zeile, HP-Schwellen farbig: 75 % grün, 50 % gelb, 25 % rot (erreichte mit ▸), im Kampf mit echten HP („Below 75% HP (≤52)“). Status-Tooltips können jetzt HTML (`tipHtml` → `data-tiph`).
- **Flexible Edelsteine** (`ev2/gemflex.py`): Damage/Poison/Burn/Ice/Protection auf Karten ohne passenden Grundwert erhöhen jede passende Zahl der Karte (`GEM_FLEX`: Felder in ax/kx, Top-Werte wie burnAll/blockAll/poisonAll, Buffs wie Spirit Wolf/Might/Fortify/Plague Garden). Beispiele: Spirit Wolf 7 → 10 (Damage-Gem Stufe 3), Heavy Hands +2 → +5, Fire Armor 3 → 6 Burn, Frost Armor 2 → 4 Ice, Plague Garden 2 → 5. Damage-Gem nicht mehr „Attacks only“ (Grund sonst „No damage on this card“); Poison/Burn/Ice auch auf Skills mit Gegnerziel. Cataclysm/Fusion: Bonus auf den Element-/Fusionsschaden.
- **23 neue Spec-Edelsteine** (`ev2/specgems.py`, Wirkung in `applySpecGem` + `specGemPost` + Treffer-Hooks, Kartentext automatisch): Paladin Aegis (R+, +2/3/4 Block an Held mit wenigsten HP), Zeal (L, Taunt 1 Runde von vorne) · Gladiator Counter (R+, nächster Counterstrike +3/5/7), Arena (L, Kill: 8 Block + 1 Energie) · Deadeye Sniper (E+, +4/+6 gegen hintersten) · Stormweaver Gale (R+, +1 Splash-Ziel), Surge (L, ab 5 Momentum: 5 ausgeben, Karte doppelt) · Rift Rune (L, 1× pro Kampf Rune), Fold (R+, −1 Kosten nach Rune-Karte im Zug) · Knockout Bell (L, nur Knockout Punch, +1 Treffer) · Drunk Master Tipsy (R+, Defensive/Offensive-Karte bekommt beides) · Street Fighter Collector (R+, +1/2/3… Gold pro eingelöstem Stapel), Payback (L, +1 Payback pro Treffer) · Chainweaver Tether (R+, +1 Paar), Anchor (L, verbundene Helden +3 Block) · Runebinder Ward (R+, Imprint Block), Permanence (nur Fleeting, Imprints dauerhaft) · Soulforger Masterwork (L, erzeugte Karten upgegradet) · Thief Fence (R+, Kill +10/15/20 Gold) · Executioner Mark for Death (E+, +50/75 % unter 30 % HP) · Deathbringer Spread (R+, 30/50/70 % des Gifts auf Nachbarn) · Dreamweaver Lull (R+, Gegner mit 7+ Dream −1/2/3 Strength) · Tidecaller Tide (U+, +1/+2 Depth). Getestet im Kampf: Aegis, Zeal, Spread, Counter, Arena, Payback, Fence, Surge, Lull.
- **Acolyte-Vorschau „At 100 Corruption“** nur noch, wenn sich Name, Kosten oder Text wirklich ändern (z. B. nicht bei Steadfast, Moment of Clarity, Sanity Hold); geheime Stufen mit Verwandlung stehen als „100: becomes an Attack“ auf der Karte (Tentacle Guard).
- **Neuer Tod „elshatter“** (`ev2/eldeath.py`, aus `post29.py`): Blitz schlägt ein (zweifaches Aufleuchten), Figur gefriert, bekommt Risse und zerspringt in Eissplitter, die Krone verraucht; liegen bleiben Frostpfütze, Eissplitter, der Kronreif mit Restglut und gelegentlich zuckende Funken. Eigenes, dezentes Geräusch (Knistern → Klirren → Bersten).
  - Ruhe-Moment neu: Krone lodert hoch auf (Funken), Blitze zucken über die Robe, Frost am Saum und an den Schultern glitzert (`elCastFx(h, 'all', true)`).
  - Beim Ausspielen einer Element-Karte reagiert die Figur: Feuer → Krone lodert auf, Eis → Frost blitzt, Blitz → Blitze zucken über die Robe (`elCastFx` in `playCard`).

## Version 0.5.6 (Build 26, 29.11.2026, 19:45, veröffentlicht als Update)
- **Buffs mehrfach gespielt** (auch durch Elemental Instability / Echo): jeder Buff zählt seine Kopien (`u.bcopy`, `buffApply`, `bcp(u, key)` in `ev2/dm.js`). Buffs, deren Zahl eine Schwelle/Stufe ist (`BUFF_LEVEL_KEYS`: Infinite Circuit, Storm Engine, Master of Combat = niedrigste Schwelle; Avatar of the Elements, Eternal Flame, Avatar of Rage, The Last Drop, Unbound Berserker, Dream Eater, Sleeping Eyes, Avatar of the Wild, Spirit Communion, Colosseum/King of the Arena, Unbreakable Champion, Pyramid Scheme, Soul Anvil, Avatar of the Guardian, Celestial Fortress, Retribution Incarnate, Enduring Thorns, Unbreakable Faith, Killer Instinct, Forbidden One, Heart of Venom = höchste Stufe), addieren ihre Zahl nicht mehr, sondern die Wirkung wird mit der Anzahl multipliziert (z. B. Infinite Circuit ×2: nach 4 Treffern +4 Treffer statt erst nach 8; Storm Engine ×2: jede 3. Blitzkarte +6 Treffer; Avatar ×2: +4 Burn/Ice; Eternal Flame ×2: Burn +4 pro Runde). Zahlen-Buffs (Might, Bloodrage, Fortify …) addieren wie bisher. Endless Fury gibt pro Kopie +1 Energie. Tooltip: „Played 2× – effect ×2“. **Regel für neue Buffs:** Ist die Zahl eine Schwelle oder Stufe → in `BUFF_LEVEL_KEYS` und Wirkung mit `bcp()` multiplizieren.
- **Karten-Upgrade:** beim 3. Hammerschlag läuft eine helle, kartenförmige Lichtwelle von der Karte nach außen, die neue Version wird dabei von der Mitte aus aufgedeckt (`gxup-wave`, Clip-Kreis). Neuer Klang `upwhoosh` (weicher, voller Woosh + warmer Akkord). Die drei Hammerschläge steigen klar an (Tonhöhe 1 / 1,12 / 1,26, ohne Zufallsverstimmung).
- **Lagerfeuer:** Klick auf einen anderen eigenen Helden, der noch nicht fertig ist, wechselt zu ihm (`S.postPick`, Klasse `.cpx-hero.sw`, Hover-Glanz). Helden anderer Spieler sind nicht anklickbar. Vorher lagen Hintergrund/UI über den Figuren (pointer-events) – behoben. Getestet: wechseln, Rast beim gewählten Helden, „Leave“ geht zum nächsten.

## Version 0.5.5 (Build 25, 29.11.2026, 19:29, veröffentlicht als Update)
- **Gegner-HP nach Heldenzahl** (`PARTY_HP`): 1 Held 38 % (vorher 33 %), 2 Helden 100 %, 3 Helden 180 % (185 %), 4 Helden 270 % (290 %). Pro Held: 0,38 / 0,50 / 0,60 / 0,675.

## Version 0.5.4 (Build 24, 29.11.2026, 19:24, veröffentlicht als Update)
- **Fehler doppelte Schadensanzeige über Helden (Koop gemeldet):** Die Heil-Vorschau beim Ziehen (`.incoming.dmgprev.healprev`, z. B. Chaser, Second Wind, Celestial-Heilungen) wird vorne in die `.hudstack` gesetzt; `updateIncoming` nahm das erste `.incoming` – also das Vorschau-Feld – und machte daraus eine dauerhafte Anzeige ohne `dmgprev` (wurde nie entfernt, je Heil-Vorschau eine mehr). Jetzt: nur `.hudstack > .incoming:not(.dmgprev)`, das letzte zählt, ältere Doppelte werden entfernt.
- **„Self only“** steht jetzt auch auf Skills/Block-Karten ohne Ziel, die nur den Spieler betreffen (Iron Jaw, Grit Teeth, Provoke, Deep Breath, Battle Rhythm, Spirit-Wechsel …). Regel in `cardDesc`: kein Schaden, kein Ziel, nicht „Any hero“, Text ohne ALL/Choose an enemy/Servant/Summon/Imprint/… → Self only.
- **Intangible/Bulwark auf Helden** (z. B. geklaut) zählen in der Schadensvorschau über dem Helden mit (max. 1 pro Treffer bzw. −X %).
- **Phasen-Gegner** (Phantom Duelist, Mirage Djinn): wird ihnen Intangible geklaut oder entfernt, setzen sie eine Runde aus (`e.phaseSkip`), danach wieder im Wechsel. Getestet: Runde 1 nicht, Runde 2 wieder Intangible.
- Eingegrabener Sandwurm/Burrower: Intangible ist Unremovable – Plunder klaut stattdessen einen anderen Buff (falls vorhanden), der Wurm bleibt im Boden; ohne anderen Buff klaut Plunder nichts.

## Version 0.5.3 (Build 23, 29.11.2026, 18:50, veröffentlicht als Update)
- **Aufstellung in der Heldenwahl, Solo und Koop gleich** (`ev2/formation.py`, läuft am Ende von `post29.py`): Leiste unten immer links Rear … rechts Front (→ Enemies), mit Platz-Beschriftung in beiden Modi. Helden in jeden Platz ziehen (Lücken erlaubt), Plätze untereinander tauschen; beim Start wird nach vorne zusammengeschoben (`hsNormSlots`, `hsMoveSlot`, `hsFormation`). Koop: der Host hält die Plätze (`NET.slots`, in `lobbyData`), Gäste schicken `lslot`, jeder darf jeden Helden verschieben; der Start übergibt `formation`, die alte Aufstellungsphase entfällt auch im Koop. Getestet: Solo (Ziehen, Tauschen, Start), Koop Host + Gast (beide sehen dieselbe Leiste, gleiche Formation nach dem Start).

## Version 0.5.2 (Build 22, 29.11.2026, 18:35, veröffentlicht als Update)
Alles in diesem Abschnitt ist in Build 22 enthalten. (Build 21 ging versehentlich kurz als 0.5.1 raus, gleicher Inhalt.)

- **Leuchten des ausgewählten Helden** (gelb, bzw. blau beim Anschauen) sitzt jetzt auf der Figur (`.sprite > svg`) statt auf `.sprite` (`ev2/style.css`): Effekte, die den Filter von `.sprite` animieren (Heilen, Block, Aufleuchten), löschen es nicht mehr – es bleibt während der Animation sichtbar und blendet beim Wechsel weich ein/aus (0,6 s).
- impactsync.py: Schadenszahlen/HP-Balken erscheinen exakt im Trefferframe der Animation (Puffer `t._dq`, gxDqFire), Tod-Klasse wartet auf ausstehende Treffer.
- fxtone.py: Debuffs ohne Schwebetext (nur Icon-Pop), Aufblitzen generell ~45 % schwächer (hit/hitFlash-Keyframes, animate-Wrapper für .sprite/.unit).
- snd2.py: Prioritäten + Stimmenlimit (10/8/5), Musik-Ducking bei großen Treffern (duck-Gain), jede Wiedergabe ±85 Cent Zufallstonhöhe + 0,9–1,1 Lautstärke, Karten-Sound beim Angriff ×0,55, Bus-Tiefpass 3,6 kHz + −6 dB bei 3 kHz.
- snd2.py De-Piep: Krit ohne Glocken (tiefer Dreieck-Nachklang, Zischen 2,4 kHz→600), Schild-Klonk 330/790/1240 Dreieck statt 523–3170 Sinus, Klick 720 Hz, Angriffs-Ringe >1,4 kHz eine Oktave tiefer + Rechteck→Dreieck, upgraded/socket/shine/reveal/win-Glocken eine Oktave tiefer, Münze 950–1250 Hz.
- **Barbar neu** (`ev2/barbfx.py`, nach Nutzer-Vorlage): Doppelaxt mit zwei sichelförmigen, gravierten Stahlklingen, Dorn oben, dunkle Lederwicklung mit Stahlringen, Dorn-Knauf (`axe()` in Python erzeugt, gleiche Form in Avatar, Angriffs-Symbol `AXS.axe` und Tod). Avatar hält die Axt seitlich in der rechten Hand (`g.idl-axe`), Blut an den Klingen, tropft; alle 7 s läuft ein Glanz über die Klingen. Ruhe-Moment: wirbelt die Axt einmal um die Hand, Klingen blitzen. Angriff: Axt holt neben dem Ziel aus (Drehpunkt Stielende, `AX.icon` kennt jetzt `origin`), schlägt von oben in die Brust, Bogen-Spur, Funken, Bodenriss, Staub. Tod: Axt verschwindet aus der Hand, fliegt im Bogen hoch, dreht sich und bleibt Klinge voran hinter seinen Füßen im Boden stecken (Staub, Risse), Klang mit dumpfem Einschlag.
- **Krit/Assassinate:** Wackeln + Hit-Stop + Schnitt + Blitz höchstens 1× pro 0,6 s (`GX_SHAKE_T` in `gxCritFx`); weitere Krits in dem Fenster zeigen nur die große Zahl.
- **29.11. nachmittags** (`ev2/fx5.py`):
  - Tote Helden zeigen keine Energie-Kugeln mehr. HUD der Helden (Leben, Status, Energie) liegt über allen Effekten (`z-index:30`).
  - Paladin-Ruhe-Moment neu: Schwert hoch, kurzer weicher Lichtkegel endet an der Klinge, Strahlenkranz (16 Strahlen, dreht sich langsam) an der Spitze, fallende Lichtfunken – alles hinter dem HUD.
  - **Frozen** = facettierter Eisblock (`frzSvg`, `syncFrozen` in `updateUnit`): wächst von unten hoch, Glanz läuft über das Eis, Schneerand unten; bleibt solange eingefroren; beim Auftauen zerspringt er (Splitter, Brittle-Klang). Neues Frozen-Symbol (Eisbrocken). Figur darunter leicht bläulich.
  - **Sound-Mix:** Pegel aller Effekte gemessen (`/tmp/sndlvl.py`, lautestes 100-ms-Fenster) und per `SFX_DB` / `SFX_DB_K` (je Angriffs-/Debuff-/DoT-Art) angeglichen: Angriffe ca. −15 (schwer) bis −19 dB, Treffer/Heilen/Block/Karten darunter, Gong −12 dB, UI-Klänge (Gem, Upgrade, Reveal) leiser, leise Sachen (geblockter Treffer, Münze, DoT, Night-Fighter-Schlag, Mischen) lauter. Effekt-Kompressor nur noch sanft (−18 dB, 2,5:1), Limiter auf der Gesamtausgabe (−3 dB, 20:1).
  - Gold im Kampf (+N Gold an einem Helden, z. B. Thief-Stehlen): 1–5 Münzen fliegen im Bogen vom zuletzt angegriffenen Gegner zum Helden (`gxStealCoins`); erste und letzte Münze klimpern sehr leise (`coinclink`: weicher Anschlag + 3 unharmonische Münztöne um 1,3–1,5 kHz, sehr kurz, ein Nachhüpfer; −5 dB).
  - Chainweaver: Kette aus echten Gliedern (abwechselnd Ring/Seitenglied, Glanzlinie, türkiser Schein). Stormweaver: gelber Blitz-Einschlag (Burst, Zacken, Funken, Band). Barbar: rotes Wut-Glühen (Ziel und Barbar) statt Weißblitz, rote Funken/Spur.
  - Barbar-Kartenbilder mit der neuen Doppelaxt: Executioner's Fury (rotes Glühen, Blut), Axe Throw (zwei wirbelnde Doppeläxte), Skullsplitter (Axt im gespaltenen Schädel), Decapitate; Klassen-Symbol `bigaxe` ebenso.
  - Street Fighter at Night: Briefcase Bonk+ löst Deserves a Beating ein, +1 Gold pro Stapel (`owedGold`, in `cashOwed`); Briefcase Swing 2 Energie (vorher 3), Selling All Savings 6 (7), Final Notice 3 (5).
- **Krieger-Neuauflage (29.11. abends, `ev2/warrior.js` Daten/Mechanik, `ev2/warrior_fx.js` Bilder/Symbole/Animationen, `ev2/warrior.py` Haken):**
  - Alle alten Krieger-Karten (allgemein, Barbar, Gladiator, Paladin) werden zur Laufzeit entfernt (`char === 'knight'`), ihre Bilder bleiben in `KR_OLD_ART`/`CARD_ART` zur Wiederverwendung (`artFrom`); ungenutzte werden gelöscht, wenn alle 3 Subklassen fertig sind.
  - 9 allgemeine Warrior-Karten (für alle Krieger-Subklassen) + 50 Barbar-Karten (`krAdd`, Felder in `kx`: nextDmg/nextPct/nextLs, bleed/selfBleed, lo50Dmg/lo25Heal… (Bloodied), ls (Lifesteal %), pull, warcry, shake, fear, consumeBleed, critBelow, execPct, reclaim, resCut …). 17 neue Kartenbilder, Axt-Bilder mit der neuen Doppelaxt.
  - Barbar-Passiv **Bloodied Fury**: unter 75 % +2, unter 50 % +4 mehr, unter 25 % Crit (`krPassiveDmg`, `krStage`); Avatar of Rage hebt die Schwellen (85/60/35 bzw. 90/65/40). 4 Modelle `barbarian`/`barbarian_1..3` (wütender: Brauen, Augen, Mund, Adern, Rötung, Dampf, Aura, Zittern), weicher Modellwechsel (`krSwapFx`), Kette mit Schlössern auf der HP-Leiste (`krChainSync`), bricht/fügt sich zusammen (`krStageFx`, Klang `rage`).
  - **Bleed** (neues Keyword/DoT): Schaden = Stapel zu Rundenbeginn (ignoriert Block), dann −1; jede Heilung (auch Lifesteal) entfernt Bleed (`krBleedStop`). HP-Leiste: dunkelroter Abschnitt neben Burn/Gift. Animationen: Auftragen (Schnitt + Tropfen), Tick, Stoppen (Verband). **Lifesteal X%** (Heilung = X % des Kartenschadens, rote Lebensfunken). **War Cry**, **Bloodied**, **Pull**, **Shaken**, **Fearful**, **Next Attack** im Glossar.
  - Neue Barbar-Edelsteine: Bleed (ab Rare, +2/4/6 Bleed), Rage (ab Epic, +6/+9 unter 50 %), Blood (Legendary, Lifesteal 10 %). Altes Bloodthirst-Passiv entfernt.
  - Startdeck Barbar (Vorschlag): Axe Cleave ×3, Reckless Swing, Deep Wound, Blood Rush, Savage Roar, Blood Feast, Brace Yourself ×2. Paladin/Gladiator vorläufig mit allgemeinen Karten.
  - Nachbesserung (29.11. 17 Uhr): Kette an der HP-Leiste senkrecht an den Schwellen (oben → unten); Barbar-Bilder ohne Schwerter/Hämmer/Sense (Bloodletting, Brutal Drag, Mountain Splitter, Worldbreaker, Blood Reaper neu mit Axt). Mehrtreffer schwächer: Rampage 7×3 (+3 unter 50 %, Upgrade 9×3/+4), Bloodstorm 5×4 (Upgrade 7×4), Butcher's March 14×2 (18×2), Apocalypse 2×24 (2×32). Blood Rush −5 HP, Blood Reservoir 4 Energie, Last Stand unter 30 % 3 Energie (Upgrade 4), Endless Fury +1 Energie beim ersten Fall unter 25 % pro Zug, Ironless 25 % (35 %), Unquenchable gilt auch für Lifesteal.
- **Paladin neu (`ev2/paladin.js`, `paladin_fx.js`):** 39 Karten nach Nutzerliste (+ allgemeine Warrior-Karten im Pool). Passiv Holy Retribution bleibt, Dornen bleiben, Taunt nur von ganz vorne (`plTaunt`, Taunt hält jetzt N Züge und zählt zu Zugbeginn herunter). Neue Mechaniken: Schaden −X % diese Runde auf Ziel/alle (`plDr` über `m2dr`), Buffs vom Gegner entfernen (`plEnemyBuffs`), Dornen als Schaden (+% der Dornen, verbrauchen), Guardian's Oath (Schaden geteilt), Sacred Vow/Last Bastion (solange Taunt), Enduring Thorns, Retributive Aura, Thorned Halo, Divine Bastion, Unbreakable Faith, Retribution Incarnate, Celestial Fortress, Avatar of the Guardian. Startdeck: Holy Strike ×3, Shield of Faith ×2, Smite, Blessed Armor, Protect the Weak, Retribution, Taunting Presence.
- **Gladiator-Passiv neu: Counterstrike** (`plCounter` zu Rundenende): 50 % des übrigen Blocks → Bonusschaden für den ersten Angriff des nächsten Zuges, einmal auf den ersten Treffer. Warrior's Glory entfernt. Gladiator-Karten folgen (bis dahin allgemeine Karten).
- Paladin-Startdeck: 1× Holy Strike durch **Lay on Hands** ersetzt (Holy Strike ×2, Lay on Hands, Shield of Faith ×2, Smite, Blessed Armor, Protect the Weak, Retribution, Taunting Presence).
- **Gladiator neu (`ev2/gladiator.js`):** 43 Karten nach Nutzerbildern + neue Power **Counterhit** (wird man mit übrigem Block angegriffen: Schaden = übriger Block, Upgrade 150 %). Karten „this attack gains Crit“ haben Crit + Zeile „Crits when …“. Perfect Defense: „End your turn.“ Master of Combat zählt auf der Buff-Leiste 1/3, 2/3. Aegis Cataclysm und Titan's Shieldstrike kosten 3, Titan ist Front Attack. Startdeck: Counterattack ×3, Shield Up ×3, Quick Jab, Defensive Stance, Shield Bash, Crowd Favorite. Mechanik-Tests ok, Sims aller 3 Krieger ohne Fehler.
- Gegner-Tausch/Zug (`krFlip`): FLIP-Gleitanimation beim Umsortieren (Pull, Swap Front, Tentacle Pull), schnell.
- Barbar: HP-Leiste zeigt beim Hovern die Schwellen in HP („at 74 HP or less (below 75 %): +2 damage …“, aktive mit ▸, als echtes HTML über `_tipHtml`). Arme der Wut-Modelle nicht mehr heller als der Körper (Rötung deckt Schultern, Arme, Hände, Beine).
- **Minecart-Event:** sofortige Rückmeldung beim Graben (`mineSwingFx`: Spitzhacke schlägt, Steinsplitter, Steinklang), der Karren gleitet von der alten zur neuen Tiefe (Übergang überlebt das Neuzeichnen in `ev2Show`), Fund lässt die Karren-Anzeige golden aufleuchten und die neue Zeile ploppt auf (`mineFoundFx`, Münz- bzw. Gem-Klang). Klick-Klang +8 dB.
- **Gift auf Helden tickt am Ende des eigenen (Team-)Zugs** (`ev2/poison.py`, zu Beginn von `enemyTurn`), nicht mehr im Gegnerzug. Gift, das Gegner geben, wirkt also erst nach dem nächsten eigenen Zug. Tooltip/Glossar angepasst.
- Paladin-Startkarten schwächer: Taunting Presence 5 Block (Upgrade 8, 2 Runden), Shield of Faith 8 (11), Blessed Armor 6 Block + 3 Thorns (9 + 5), Protect the Weak 7 (10).
- Bloodied-Fury-Tooltip kurz: „75% HP (74): +2 damage“ je Zeile.
- **Balance (29.11. 17:40):** Axe Cleave 9 (Upgrade 13), Reckless Swing 14 (20), Rupture 8 Bleed (12); Hand of the Divine 25 Block für alle (33), Aegis of the Crusader 15 (21), Shield of the Faithful 7 alle + 6 selbst (10 + 10), Spiked Fortress 14 Block/9 Thorns (19/13), Sacred Vow 18 Block (26); Challenge the Crowd 4 Block (8), Punishing Blow 14 (18).
- Exorcism/Radiant Exorcism entfernen alle Gegner-Status, die nicht Debuff sind (`plEnemyBuffs`), außer CC-Immunität und Aegis (Vaelors Schild ist Boss-Mechanik).
- Provoke kostet 2 Energie (Upgrade 1). Crowd Favorite: nächster Angriff +4 (auch im nächsten Zug), tötet er: +8 Gold (Upgrade +6 / 12 Gold); Anzeige „Gold on Kill“ in der Buffleiste (`krkillgold`, Feld `killGold` in `kxNext`).
- Exorcism holt eingegrabene Gegner aus dem Boden, wenn es Intangible entfernt.
- **Drunk Kung Fu Master neu** (`ev2/dm.js` Daten/Mechanik, `ev2/dm_fx.js` Status/Glossar; nur Excel-Blatt „Drunk Kung Fu Master“): alle alten DM-Karten entfernt (allgemeine Brawler-Karten bleiben), 26 Karten: Chaser, Hiccup Burst, Drunken Fist, I Thrive in Sadness · Swig, Liquor Breath, Bottle Smash, Ehh He Touched Me, Toxic Drink, You Wanna Fight?, Hit Back · Lean Back, Jug Toss, Hiccup Combo, Rice Wine Spray, Drunken Thief, The Next Morning · Afterparty Strike, Wobbly Fortress, Bottomless Gourd, Dual Edged Bottle, Rehab · Fallback, Afterparty, Hangover Breakfast, Bottle Cap. Kosten wie in der Excel (5-Energie-System).
  - **Taunted** (neuer Debuff auf Gegnern, Glossar): normaler Taunt legt ihn auf alle Gegner, solange der Taunt hält (`dmSyncTaunted` in `updateUnit`, `e.tauntGlobal`; Ziel weiter über `tauntHero()`, nur von vorne). „You Wanna Fight?“ nur auf die getroffenen Gegner (`e.dmTaunt`, `t.tauntBy`): deren nächster Einzelziel-Angriff geht auf den DM (`dmTauntedBy` in `atkTargets`, hat Vorrang), läuft nach der Gegner-Aktion ab (`dmEnemyActed`), wirkt nur von vorne (wie jeder Taunt; wird der DM verschoben, endet er). Getestet: normaler Taunt, DM-Einzeltaunt (hinten, 1 Gegner), beide zusammen, Area unverändert. Hit Back kostet 3. Taunt-Glossar unverändert.
  - Dual Edged Bottle: `style:'both'` – erst defensives, dann offensives Merkmal wählen (`dmPickBoth`, Option `'steal|pierce'`, `optHas()` in `playCardInner`).
  - Mechaniken: Block je 2 Gift (Thrive), Heilung je Gift (Toxic Drink), Poison-Gem bei Kill (Bottle Smash, Stufe Uncommon = kleinste mögliche), Hit Back (geblockter Schaden zurück), Ehh He Touched Me (verlorener Block → Gift), Drunken Thief (Absorb doppelt), Hiccup Combo (Treffer nach jeder weiteren Karte im Zug), Afterparty Strike (5×5 zu Beginn des nächsten Zugs), Rehab (10 Runden +1/Treffer), Fallback (+1 Treffer; beendet Rehab → +1 Gift pro Treffer), Afterparty (alle Helden +1 Gift pro Treffer, DM +1 Block je Gift), Bottle Cap (Münzwurf: Block doppelt / an alle / alle heilen). Annahme: „every skill hits 1 additional time“ bei Fallback = Angriffe.
  - Neue Karte **Oopsie Doopsie** (common, 2 Energie, 6 Schaden, Defensive; Upgrade −1 Energie; eigenes Bild: umkippende Flasche).
  - Startdeck: Drunken Fist ×2, Oopsie Doopsie, Hiccup Burst ×2, Chaser, Sturdy Body, Iron Jaw, Grit Teeth, Provoke.
  - Kartenbilder: freie Bilder der alten DM-Karten neu zugeordnet, 4 neu gezeichnet (Thrive, Rehab, Hangover Breakfast, Bottle Cap); ungenutzte alte gelöscht.
- **Plunder neu:** stiehlt einen Buff 1:1 (`dmPlunderSteal`; Vorrang Strength, Taunt, Bulwark, Intangible, Thorns, sonst andere Status), Text nur „Steals one buff per target.“. Helden können jetzt Strength (+X pro Treffer), Bulwark (−X % Schaden) und Intangible (max. 1 Schaden) tragen; Bulwark/Intangible enden zu Beginn des eigenen Zugs. Nicht stehlbar: Aegis, CC-Immunität, Passive (Lifesteal, Summoner, Interrupt …), Formen/Phasen, eingegrabener Boss (Khepri Sand Tomb). Bosse: Strength (Morrgan Falke, Malgrath Iron Will/Wrath/Gathering Doom, Khepri Eclipse-Phase) ist stehlbar.
- **Unremovable** (`isLockedBuff` in `ev2/dm.js`): feste Mechaniken kann weder Exorcism (Paladin) noch Plunder (Drunk Master) entfernen/stehlen – Aegis, CC-Immunität, Eclipse (Khepri, jetzt eigener Status statt Strength: +3 Schaden pro Angriff), alle Passive (Lifesteal des Vampirs/Bosse, Summoner, Restless/Morrgan-Unterbrechen, Armor …), Intangible beim Eingraben/Abtauchen (alle Burrower, Khepri Sand Tomb). Tooltip endet mit „· Unremovable.“. Solange man eine Buff-Entfernen- oder -Klauen-Karte (Exorcism, Radiant Exorcism, Offensive-/Dual-DM-Karten) hovert oder zieht, erscheint ein Schloss an diesen Buffs, das Symbol wird grau (`body.lockview`, `.status.locked .st-lock`). **Regel für neue Gegner/Elites/Bosse:** wichtige Mechanik als Passive, als Status mit `STATUS[k].locked` oder in `LOCKED_BUFFS` bzw. `locked:[…]` an der Vorlage – dann ist sie automatisch Unremovable mit Hinweis.
- Kartenfarben geprüft (alle Karten per Skript): nur die Assassin-Karten hatten eigene Hintergründe (grünlich) – entfernt, jetzt alles nach Typ (Regel 16).
- Exorcism kostet wieder 2 Energie. Sturdy Body 10 Block (Upgrade 14).
- DM-Optionen getestet (alle 6 einzeln + Kombinationen bei Dual Edged Bottle, auch der zweistufige Auswahldialog): Absorb, Pass the Hangover, Second Wind, Plunder, Pierce, Focus korrekt. Hinweis: Pierce + Absorb zusammen stiehlt nichts (Pierce trifft am Block vorbei).
- Hover-Erklärung Offensive/Defensive (Drunk Master): jede Wahl als eigene Zeile mit farbigem Namen (orange offensiv, blau defensiv, Klasse `.kwo`); vorher wurden die inneren `<b>` als Überschriften gesetzt.
- **Kartentest aller Klassen** (`/tmp/alltest.py <klasse>`): jede Karte normal + upgegradet gespielt – keine JS-Fehler, keine hängenden Aktionen, keine kaputten Texte (undefined/NaN), jeder Angriff macht Schaden.
- Offen: Gegnerangriffe nach Rolle + Boss-Animationen.

## Build 20 (29.11.2026, 15:15, veröffentlicht als Update, Anzeige-Version weiter 0.5.1)
Alles unter „Nach Version 0.5.1“ ist in Build 20 enthalten.

## Nach Version 0.5.1 (in Build 20 veröffentlicht)
- **Einheitliche Knopf-Stile** (`ev2/btn.py`): Gold (`.b-pri`) = weiter/bestätigen/Aktion, Dunkel-Bronze (`.b-sec`, Stil des Shop-Leave) = zurück/abbrechen/überspringen/verlassen/Reroll. Zuordnung automatisch per MutationObserver (`btnKind`): IDs (`BTN_SEC_ID`, `BTN_NO_ID`), Text (`BTN_SEC_TXT`), ausgenommen Auswahl-Kacheln (Türen, Lagerfeuer-Optionen, Event-Objekte, Reiter, Heldenwahl, Titelmenü, HUD) und Gefahr-Knöpfe (`.danger`, Mine „Dig on“). Abstimm-Knöpfe „Leave“/„Wish for nothing“ → Bronze. Neue Knöpfe: Text mit Back/Cancel/Close/Skip/Leave… wird automatisch Bronze, sonst Gold; Ausnahmen in die Listen eintragen.

- **Kampf-Effekte** (`ev2/fx4.py`): Zugbeginn Gong + Energie-Kugeln füllen sich nacheinander hörbar (`gxOrbFill`); Crit/Assassinate (`gxCritFx`, ausgelöst in `floatText` bei „CRIT!“/„ASSASSINATE!“): 85 ms Hit-Stop, Bildschirmwackeln, Schnitt-Linie (orange bzw. violett), Lichtblitz, große Schadenszahl (`.bighit`), eigener Sound; Heilen (`gxHealFx`, in `heal`): grünes Plus rechts oben am Helden, grünes Aufleuchten, Funken; Block (`gxBlockFx`, in `gainBlock`, auch Gegner): blaues Schild-Symbol links, blauer Glanz-Wisch über die Figur, Aufleuchten. Heilen/Block blockieren nichts (keine Wartezeit). Mischen (`gxShuffleFx` in `drawCards`): Kartenrücken fliegen im Bogen vom Ablage- zum Nachziehstapel + Blätter-Sound. Biom-Atmosphäre: alle 9–21 s ein leises Einzelgeräusch, nie zweimal hintereinander dasselbe (Wald: Vögel, Specht, Blätter; Nacht: Grillen, Eule, Heulen, Wind; Gipfel: Wind, Adler, Steine, Tropfen; Wüste: Sand, Falke, Wind, Windspiel). Boss-Auftritt (`gxBossIntro` statt Banner): Kino-Balken, Vignette auf den Boss, leichter Zoom, Boss glüht rot, Titelkarte „BOSS / Name / erster Satz der Beschreibung“ im unteren Balken, Grollen + Brüllen (~3,3 s). Heldentod-Sound je `DEATH_STYLE` (`hdeath`, in `syncDeath`). Affix-Auslösung (`gxAffixFlash`): Affix-Symbol leuchtet, Name erscheint kurz darunter.
- **Toasts reduziert:** weg: Corruption-Stufe, Buddy-Karte/„became“, Shop/Belohnung (gekauft, verkauft, upgegradet, Reroll, übersprungen, Black Market), Event-Karte genommen/entfernt/upgegradet (Animationen/Ergebnis-Fenster), Golem gefüttert, Waffenkammer, Ferry „rises again“. Affixe (Nature's Healing, Witching Hour, Rockslide, Djinn's Fire, Marked by the Forest) → `gxAffixFlash`. Events → Ergebnis-Fenster (Long road, Cart, Bottom of the mine, Totem, Foil, Djinn vanishes, Pulled out, Ferry-Münze, Golem shatters). Es bleiben: Kartenhinweise (Not enough…), Mind breaks, Gold senden, Koop/Verbindung, Heldenwahl, Lasting Etch, Rückfall-Toasts.
- **Angriffs-Animationen für alle Subklassen** (`ev2/atk.py` Rahmen + Night Fighter, `ev2/atk2.py` alle anderen). Nur Kartenangriffe (Karte wird in `playCard` als `h._gxCard`/`h._gxAtkType` gemerkt), keine DoTs/Dornen. Jeder Held hat eine eigene Warteschlange → greifen mehrere Helden gleichzeitig an, laufen die Animationen übereinander. **Regeln für jede (auch künftige) Angriffs-Animation:** Einzelhit = Kern-Effekt; Multihit (Treffer < 650 ms auseinander, `n` zählt) = wechselnde Seite/Höhe/Farbe; Area (mehrere Ziele im selben Frame) = Band über alle Ziele (`AX.band`) + Kern je Ziel von links nach rechts; **letzter Treffer eines Multihits** = derselbe Kern, nur leicht größer, Sound etwas voller/dumpfer – kein Nachleuchten, kein Extra-Sound (seit 29.11. mittags, `fin` entfernt); **Pierce** (Karte mit `atkType` pierce, 2 Ziele) = Kern am ersten Ziel, Durchstoß-Spur zum Gegner dahinter, kleinerer Kern dort (`AX.K = .8`); Geschoss-Klassen (Elemental, Deadeye, Chainweaver) fliegen sichtbar vom ersten zum zweiten Ziel weiter. Neue Klasse: `ATK_DEFS[spec] = {cols, snd, band?, travel?, core(h, t, o)}` → `axSpec` baut hit/area/pierce/fin. Sound: `AUDIO.sfx('atk', {k, n, area, fin, pierce})` (Baukasten je Klasse). Kerne: Templar Sichelhieb + Lichtkreuz · Barbarian Axt von oben, Bodenriss, Staub · Gladiator Speerstoß, Funken · Elemental Feuerball / Eissplitter / Blitz je Karten-Element (`d.el`) · Druid je nach aktuellem Geist (gilt für jede Angriffskarte): ohne Geist Ranken aus dem Boden; Wolf: Geisterkopf springt hin, Kiefer schnappen zu; Bär: großer Prankenhieb, Boden bebt; Hirsch: Geweih-Stoß mit Blüten; Rabe: stößt von oben herab, Federn; Spinne: seilt sich am Faden ab, Netz + Giftbiss (Farben aus `M2_FLASH`, Figuren aus `M2_ART.spirit`) · Celestial Lichtstrahl + Halo (Wrath rot-gold) · Thief zwei Dolchschnitte + Münzen · Executioner Schatten hinter dem Ziel + roter Schnitt · Deathbringer grüne Klinge + Gifttropfen · Deadeye Fadenkreuz + Leuchtspur · Stormweaver Blitzpfeil mit Funkenspur, Entladung am Ziel · Rift Architect Portal + Klinge · Chainweaver Kette reißt Ziel zur Seite · Runebinder Rune explodiert · Soulforger Geisterhammer · Knockout Boxhandschuh + Comic-POW · Drunk Master taumelnder Doppel-Handballen + Glas-Glitzern · Night Fighter Schlagring + Neon · Acolyte zwei Tentakel aus festen Löchern im Boden (`axTentacle`: Umriss aus Mittellinie berechnet, Form per `d`-Animation, Basis bleibt stehen, nur der obere Teil schlängelt, holt aus und schlägt zu; Saugnäpfe als gepunktete Linie); bei Multihit-Karten (`hits` > 1 oder ab dem 2. Treffer) erscheinen drei Löcher (`axHoles`, links/Mitte/rechts, bleiben bis zum Serienende), pro Treffer schlägt ein Tentakel aus einem der Löcher (Reihenfolge links, rechts, Mitte), der Abschluss lässt alle drei gleichzeitig zuschlagen · Dreamweaver Traumnebel + Sterne · Tidecaller Welle + Spritzer. Testvideo-Skript: `/tmp/vidatk.py spec[:variante],…`.
- **Debuff-Animationen** (`ev2/dbf.py`): Legt eine Karte **ohne eigenen Kartenangriff** (kein `dmg`, nicht Typ attack) einem Gegner einen Debuff auf, spielt eine kurze Animation (Hook am Anfang von `applyStatus`, mehrere Debuffs einer Karte aufs selbe Ziel nacheinander im 150-ms-Abstand). Danach springt immer das Status-Symbol groß über das Ziel und fliegt in die Statusleiste (`dbfIcon`). Je Debuff (`DBF_FX`, Farbe `DBF_COL`, Klang `AUDIO.sfx('dbf', {k})`): Poison Tropfen platscht + Blasen · Burn Flammen aus dem Boden + Glut · Weak Pfeil nach unten, Figur sackt ab und wird blass · Vulnerable Schild bekommt Risse und zerspringt · Ice Schneeflocke + Eissplitter · Frozen (immer, auch bei Angriffen) Eisblock wächst von unten · Mark Fadenkreuz rastet ein · Dream Zzz + Sterne · Deserves a Beating Neon-Strichliste · Brittle Risse + Splitter · Drained blaue Energie steigt heraus · Hunter's Mark rotes Auge öffnet sich · Sentence Totenkopf-Stempel · Abyssal Binding Ketten kreuzen sich · Infernal Mark Feuerring · Radiant Burn Sonnenstrahl · Paralyzed (immer) Blitze + Zittern. **Regel für künftige Debuffs/Karten:** neuen Debuff in `DBF_FX` + `DBF_COL` + Klang eintragen; ohne Eintrag läuft automatisch die Symbol-Animation.
- **Gift-/Feuer-Tick** (`gxDotFx`, in `loseHP` bei `poison-f`/`burn-f` auf Gegnern): Gegner leuchtet kurz grün bzw. rot auf, Gifttropfen bzw. Flamme steigt rechts oben auf (wie das Heil-Plus), Blasen bzw. Glut, Blubbern bzw. Zischen.
- **Zusammenführung mit der Parallel-Sitzung (29.11.):** Deren Änderungen (Lagerfeuer-Szene, Tasten 1–9/0, Tab-Heldenwechsel, Gold oben, gelbe Keywords, Doppelklick Heldenwahl, Tooltip-Aktualisierung …, siehe `into-the-abyss/aenderungen-2026-11-29.md`) liegen als Patch `ev2/ext29.patch` vor und werden am Ende von `inject.py` automatisch auf `src/game.html` angewendet (`patch --forward`). Bricht der Patch, zuerst den betroffenen Teil anpassen. Ab jetzt nur eine Sitzung an der Spieldatei.
- **Knockout-Angriff neu:** flammender Schlag – Feuerkomet mit kleinerem Handschuh, Einschlag mit großem Feuerball, zwei Sternen, doppelter Druckwelle, Bodenring, Funkenregen, Rauch, kurzem Anhalten (Hit-Stop), Bildschirmwackeln und orangem Lichtschein; Klang `firepunch`.
- **Templar heißt Paladin** (nur Anzeige; interne ID bleibt `templar`).
- **Street Fighter at Night:** Aktenkoffer öffnet sich nur noch ~30 % so oft (SMIL-Zyklus 5 s → 16,7 s, Öffnung gleich schnell; `misc29.py`).
- **Radiant Burn und Infernal Mark** stehen jetzt als Debuff in der roten Kapsel (`DEBUFF_SET`); Stärke (Zahl), Restrunden (Zahl oben links) und Tooltip je Ladung.
- **Fehler behoben:**
  - Event-Ergebnisfenster mit Hinweisen warfen einen Fehler (`tNote` stand im Kommentar) – betraf auch 0.5.1 (Oasis, Djinn, Karawane, Quicksand …, der Rest der Event-Auflösung wurde dabei übersprungen).
  - Mehrere Ergebnisfenster kurz hintereinander lagen übereinander – laufen jetzt nacheinander (`gxEvUntil` in `GXE`). Entfernte Flüche (Hex) heißen im Fenster „removed“ (grün) statt „lost“.
  - Stats: Aufschlüsselung verschwand sofort (Aufräum-Prüfung der Erklärfenster) – bleibt jetzt, solange die Maus drauf ist.
  - Contagion (Deathbringer): Gift ging verloren, wenn es auf einen Diener übersprang, der mit seinem Beschwörer flieht. Jetzt erst fliehen, dann weitergeben; fliehende Diener geben ihr Gift ebenfalls weiter.
  - Gleichzeitige Status-Texte am selben Ziel (z. B. „Poison“ + „Burn“) stapeln sich statt sich zu überdecken; Debuff-Symbol und DoT-Symbol sitzen seitlich, damit sie die Schadenszahlen nicht verdecken.
  - Simulations-Werkzeug (`tools/sim.js`): jsdom kennt keine Web Animations → Ersatz-`animate` eingebaut (sonst brach jeder Sim-Run ab).
- **Gegner-KI:** Burrow (Colossal Sandworm, Dune Burrower, Khepri „Sand Tomb“): gräbt sich schon ein, sobald die Absicht erscheint – ist also in dem Zug unangreifbar, in dem er sich verschanzt, und taucht mit seiner Aktion wieder auf (vorher: Intangible genau in dem Zug, in dem er angreift). Bramble Golem: „Regrowth“ nur unter 85 % HP oder mit Debuff, sonst „Bark Bash“ (Block 10, Front Attack 9). Gegnerliste angepasst.
- **Einheitliche Formulierung für HP-Verlust in Events:** „Take damage equal to X% of your max HP“ (bzw. „of their current HP“) statt „Lose X% max HP“ – Quicksand (Pull, Regeltext), Bloodroot Altar (alle 4 Schnitte), Hollow Manor (Falle), Snared Stag (Free the stag), Djinn (Preis von Protection). Für neue Events genauso formulieren.
- **Celestial Mage** (`ev2/cel.py`): neue Karten **Twin Stars** (Uncommon, 1 Energie, Heal 4 ×2, Upgrade 5 ×2) und **Litany of Light** (Rare, 2 Energie, Heal 5 ×4, Upgrade 6 ×4). Mehrfach-Heilung = Karte mit `heal` + `hits` (ohne `dmg`): heilt dasselbe Ziel mehrmals (280 ms Abstand), zählt als **ein** Heil-Effekt; im Wrath macht die Passive daraus automatisch einen Multihit-Angriff (Text „Deal X damage N times“). Neuer Spec-Edelstein **Dawn** (ab Rare, `dawngem`): HoT von (Stufe − 1) HP für 2 Runden auf das Heilziel (sonst auf sich), zählt als Heil-Effekt; im Wrath Radiant Burn auf das Ziel/zufälligen Gegner. Heal over Time und Radiant Burn zeigen jetzt oben links die verbleibenden Runden, der Tooltip listet jede Ladung („3 damage for 2 more turns“).
- **Fehler behoben:** Spec-Edelsteine von Elemental, Druid und Celestial standen nie in `SPEC_GEMS` (Liste wurde vor ihrer Definition gebaut) und droppten daher nie als Spec-Edelstein – Liste wird jetzt danach neu aufgebaut.
- Gleiche Status-Texte am selben Ziel innerhalb 0,9 s werden zusammengefasst („Deserves a Beating ×4“) statt gestapelt.
- Auswahl-Kacheln (Lagerfeuer, Diener-/Buddy-/Spirit-Auswahl, Event-Objekte, Event-Optionen) einheitlich dunkelbraun mit Bronze-Rahmen, beim Drübermausen Gold-Rahmen + Leuchten. Ausgegraut überall gleich: 45 % Deckkraft + grau.
- Mischen: Kartenrücken verschwinden im Nachziehstapel (werden kleiner und blenden aus).
- Hinweis: Das Todes-Geräusch „iceblock“ gehört zum entfernten Ice Mage; Elemental Mage nutzt „pyre“.
- **Stand 29.11. mittags (noch nicht veröffentlicht):**
  - **Multihit-Regel (alle Subklassen, auch künftige):** pro Treffer genau eine Animation + ein Sound (`gxAtkFlush` zählt `h._atkN`, Gesamtzahl `h._gxHitsTotal` aus `playCardInner`). Der letzte Treffer eines Multihits ist nur leicht größer (`AX.K` 1,15–1,18) und klingt etwas voller/dumpfer (eigener Tiefpass im `atk`-Sound) – **kein** Nachleuchten, kein Extra-Sound danach (`fin`/`afterglow`-Abschluss entfernt). Übernimmt die Klassen-Animation den Treffer, entfallen der allgemeine Treffer-Blitz (`retrigger`/`slashFx`) und der allgemeine `hit`-Sound (sonst doppelter Aufprall). Night Fighter: Pierce-2. Ziel ohne zweiten Schlag-Sound, Area mit einem statt drei Schlägen. Geprüft mit `/tmp/mhaudit.py`: alle 21 Subklassen 3 Treffer = 3 Animationen = 3 Sounds.
  - **Kampfsounds dezent (Regel):** Effekte laufen durch Höhenabsenkung (−7 dB ab 2,8 kHz), weichen Tiefpass 7,5 kHz und eigenen Kompressor (`ev2/sndsoft.py`); `atk` insgesamt leiser, hohe Klingeltöne (>1,4 kHz) stark gedämpft, Krit-Klingeln leiser, Energie-Auffüllen leiser/tiefer, Night-Fighter-Neon-Zischen leiser. Neue Sounds: unterschwellig, keine grellen hohen Töne.
  - **Ruhe-Momente:** ohne Sound, je Held alle 30–60 s (erster nach 8–30 s). Deadeye: Fadenkreuz erscheint genau über seinem roten Auge (Position aus dem SVG berechnet). Barbar: schwingt die Axt kurz aus dem Handgelenk (Axt-Teile im SVG werden in eine Gruppe `g.idl-axe` gelegt und gedreht) + Glanz an der Klinge.
  - **Testbot** (`tools/sim_bot.js`): klickt sich in Events wie ein Spieler durch die sichtbaren Knöpfe (jeder höchstens 2×, deterministisch, nach 40 Klicks verlassen, nach 120 „stuck“). `tools/sim.js` startet jeden Lauf in einem frischen Fenster – vorher liefen Timer des Vorlaufs weiter und jeder 2. Lauf verlor sofort in Raum 1.
  - **Phantom Duelist / Mirage Djinn** greifen nur an, solange sie Intangible sind. **Bramble Golem** heilt nur, wenn verletzt/mit Debuff, sonst Bark Bash. **Burrow v2:** eingegraben = Modell weg, nur Loch; Auftauchen ist immer ein Angriff.
  - Golem-Verbündeter dreht sich nicht mehr; Fehler „reading 'name'“ in `heroLabel` (Golem-Verbündeter, vermutlich auch in 0.5.1) behoben; Gift/Feuer auf Helden sichtbar; Lagerfeuer-Helden größer.
- **Titelbildschirm neu** (`ev2/title.py`, 29.11.): Horizont mit den 4 Biomen (Wald, Nacht-Anwesen, Gipfel, Wüste), Boden, Schlund mit Spiralstufen (drehen langsam) und Auge (ohne Tentakel) (blinzelt, schaut umher), aufsteigende Funken. Behalten: ziehende Wolken, Mond, Raben, Meteore, Blitze, das Monster, das manchmal auftaucht – jetzt in einer eigenen Vordergrund-Ebene (`.tfg`) vor den Helden, dazu Bodennebel. 4 zufällige Subklassen (`tiHeroes`) auf 4 Plätzen (`TI_SPOTS`: links/rechts je hinten und vorne, rechts gespiegelt), Ebene `#tiStage` (1280×720, skaliert wie das SVG, `tiFit`); vordere Helden liegen samt ihren Animationen vor den hinteren (z-index je Held). Ruhe-Momente wie im Kampf. Menü: Play (gold), Glossary + Options (bronze), How to play; Exit unten links; Profilname als Abzeichen oben rechts (Buchstabe + Eingabe). Untertitel entfernt. Deadeye-Fadenkreuz-Position jetzt aus dem SVG-Anteil berechnet (unabhängig von Skalierung/Spiegelung).
- **Ruhe-Momente verteilt** (`idleTick`, Kampf und Titel): immer nur ein Held auf einmal; Abstand ≈ 45 s / Anzahl Helden (±35 %, mind. 6 s), dran ist meist der, der am längsten gewartet hat (35 % der zweitlängste). Jeder Held also im Schnitt alle ~45 s, nie gleichzeitig.
- Block-Sound tiefer (Teiltöne 210/560/990/1480 statt 340/920/1630/2470, tieferer Aufprall).
- **Affixe sichtbar** (`ev2/affix.py`): Affix-Symbol oben mittig (`#biomeLbl` absolut zentriert). Beim Auslösen blinkt es zweimal (`afxPulse`), der Effekt fliegt als Kugel mit Status-Symbol im Bogen zu den Betroffenen (`afxFly`, danach erst wird der Effekt angewendet): Scorching Sun (Burn), Shifting Sands (Weak), Witching Hour, Overgrowth, Stoneskin (Schild), Nature's Healing (Blatt zu allen mit Debuffs). Rockslide: Steinregen über allen (`afxRocks`), dann Schaden. Restless Dead: Totenkopf-Kugel + violette Funken. Blood Moon: Blutstropfen vom Helden zum Gegner. Sandstorm: Sandwirbel beim Fehlschlag. Verdant Bloom/Iron Veins: kurzes Aufleuchten des Symbols (gedrosselt). **Kampfhistorie:** jede Affix-Auslösung als Zeile „Affix – <Name>“ (`afxHist`), Blood Moon/Sandstorm als Notiz an der Aktion; Drübermausen über den Affix-Namen (`.hafx`) zeigt die Erklärung. Fehlende Status-Namen (Witching Hour, Overgrown zeigten „undefined“) behoben. Die alte Scorching-Sun-Ersetzung aus `inject.py` steckt jetzt in `affix.py`.
- **Druide** (`ev2/druidfx.py`): Spirit-Karte/Auslösung → Geist erscheint als frontale Maske vor der Maske des Druiden (`M2_MASKS`: Wolf, Bär, Hirsch, Rabe, Spinne; blendet ein, bleibt kurz, blendet aus, Funken). Geist neben ihm blendet beim Wechsel weich ein/aus, Aura mit drei ruhig flackernden Flammenzungen und aufsteigenden Funken (vorher wiederverwendete Burst-Keyframes → „springende Flammen“). Rabe: kein „Caw!“ mehr, kreist weich ein/aus, beim Kartenziehen fliegt eine leuchtende Karte mit Federn in die Hand (`m2RavenCard`).
- **Static Armor stapelt** wie Fire/Frost Armor (Min/Max addieren sich).
- **Doppelt gespielte Karten (Elemental Instability, Echo):** Die Element-Effekte in `m2Post` (Fire/Frost/Static Armor, Blitz-Warteschlange, Detonation, Fusion, Kindle, Nächste-Karte-Boni) liefen nur einmal – Fire Armor gab beim Doppeln 12 Block, aber nur 3 statt 6 Burn-Rüstung. Jetzt laufen sie `s.repeats`-mal (`misc29.py`). Getestet: Fire 3→6, Frost 2→4, Static 7→14 (Min 4→8), Charge the Storm 2 Blitz-Einträge, Ember Shot/Frost Needle Schaden und Burn/Ice doppelt.
- **Ruhe-Momente ausgegraut:** Effekte eines Helden mit beendetem Zug/inaktiv werden wie der Held ausgegraut (`.ax-idle`), `AX.flash` behält den Grau-Filter.
- **Paladin-Ruhe-Moment neu:** reckt das Schwert (Arm+Schwert im SVG als `g.idl-sword`) gen Himmel, ein weicher Lichtstrahl fällt auf die Klinge, Klinge glüht, Lichtkreuz und Glanzfunken.
- **Druide (15 Uhr):** Angriffe mit Wolf/Bär/Hirsch: der Geist fliegt nicht mehr vom Druiden zum Gegner, sondern erscheint direkt am Ziel (blendet ein, schlägt zu, blendet aus); Rabe/Spinne kamen schon von oben. Maske vor der Druidenmaske nur noch beim Wechsel der Geisterform (`m2SetSpirit`) – nicht mehr bei Spirit-Karten, Eternal Cycle/Avatar-Auslösungen oder dem Raben-Passiv. Paladin-Lichtstrahl reicht bis zum Knauf und hüllt das ganze Schwert ein.
- **Druide Ruhe-Moment neu:** die Knospe an seiner Ranke erblüht zur Blume (6 Blütenblätter, gelbe Mitte, Glanz) und verliert die Blätter wieder (fallen schaukelnd), ~5 s. Spirit-Wechsel (`m2SetSpirit`) zeigt die Maske des neuen Geists. Ruhe-Momente: jeder Held im Schnitt etwa 1× pro Minute (`idleTick`, 55 s / Anzahl Helden).
- **Doppel-Test aller Elemental-Karten** (`/tmp/dblall.py`, 40 Karten, einzeln vs. durch Instability gedoppelt): 35 genau doppelt; Abweichungen alle regelgerecht: Absolute Zero/Frozen Eternity frieren beim Doppeln ein (Ice wird verbraucht), Sunfall crittet beim 2. Mal (Burn ≥ 8), Storm Collapse eskaliert weiter, Infernal Mark stapelt nicht (Markierung, höchster Wert zählt).
- **Titel-Monster:** etwa 1× pro Minute (52–68 s, erstes nach 9–21 s), aus zufälliger Richtung (unten, links, rechts, schräg aus den unteren Ecken); Körper reicht immer weit über den Bildrand (kein leerer Bereich), blinzelt zweimal (`tiMonShow`/`tiMonPlan`).
- **Merkliste für neue Helden/Subklassen** (bei jedem neuen Helden erinnern!): eigene Kartenbilder (CARD_ART) für jede Karte · Kartenwerte/Excel · Startdeck · Passiv + `SPEC_PASSIVE_ICON` · Spec-Avatar (`SPEC_ART`, Glossar-Avatar `SPEC_ART_BASE`) · Rollen (`ROLE` für Heldenwahl) · Hover-Keywords (`GLOSS_STATUS` + `cardKeywords`) · neue Status mit Symbol + Glossar · `BUDDY_CLASS` (2 Klassen-Mods) · Soulforger Tailored Gift (`SOUL_CARDS` + `GIFT_BY_SPEC`, eigenes Bild) · Spec-Gems (`SPEC_GEMS`) · Todes-Animation (`DEATH_STYLE`/`DEATH_PROPS`) + Todes-Sound (`hdeath`) · Angriffs-Animation (falls eingeführt) · Sim-Bot/Balance-Test · Gegnerliste/Events-Übersicht falls betroffen · bedingte Texte mit `cnd(cndOn())`.

## Version 0.5.1 (Build 19, 28.11.2026, veröffentlicht als Update)
- Keine Toasts mehr beim Gem-Bekommen (gefunden, gekauft, gestohlen, verschmolzen, Rune, Event, Golem Heart); Verkaufen/Füttern bleiben.
- **Weitere Sounds** (`ev2/sfx2.py`): heal (warm), block (Metallschild), Gegner-Tod je Biom (Wald Holz+Blätter, Nacht Knochen, Gipfel Stein, Wüste Sand), dezenter Klick auf Knöpfe/Türen (globaler Listener), Shop Kauf (Kasse) / Verkauf (Münzen), Lagerfeuer-Knistern + Rauschen solange ein Held im Camp ist (Intervall), Rast-Akkord, Boss-Raum Grollen (`startFight('boss')`), Boss-Phasenwechsel Brüllen (`checkBossPhase`). Drosselung für heal/block/click/death.
- **Lautstärke:** Der Hall der Soundeffekte lief über den Musik-Bus (Musikregler beeinflusste Effekte). Jetzt eigener Hall im Effekt-Bus. Musikregler = nur Musik, Effektregler = alle Effekte. Game Speed geprüft: wirkt (Wartezeiten 1× 1000 ms, 1.5× 670 ms, 2× 500 ms); Animationen selbst laufen in Echtzeit.
- **Raumwahl:** Gewichte Kampf 44 (vorher 36), Event 20 (vorher 24), Lagerfeuer/Shop 16, Elite 10; Türen 1/2/3 = 25/50/25 % (in `inject.py`, weil `mapThree` dort eingefügt wird).
- **Bloodroot Altar:** Fenster „The altar drinks“ mit der HP-Leiste des eigenen Helden; die Leiste blutet aus (Tropfen fallen heraus, rotes Leuchten, Herzschlag- und Tropf-Sounds) und sinkt auf den neuen Wert; danach klappt darunter der erhaltene Gem auf (Seltenheit, Name, Wirkung, Leuchten, Reveal-Sound). `gxBloodFx`, Aufruf in `logic.js`, ~3,2 s (10 % schneller, `k * 0.9`). Layout zentriert untereinander: Titel, Heldenname, Leiste (340 px), „−n HP“ (erscheint erst, wenn die Tropfen weg sind), Gem-Kasten; Tropfen fallen nur kurz (≤ 36 px), damit nichts überlappt.
- **Event-Ergebnis-Fenster** (`gxEvShow`, Grundlage Altar-Fenster; Aufruf `const sn = GXS(); …Effekt…; GXE(sn, {title, theme, col, notes})`): vergleicht automatisch vorher/nachher der eigenen Helden und zeigt HP-Änderung (Leiste mit Themen-Partikeln), max-HP-Änderung (Stück bricht ab bzw. Leiste wächst), Gold (Zahl zählt, Münzen fallen/steigen), neue Gems (Kasten; ab 3 Gems kompaktes 2er-Raster), verlorene/neue Karten (versinkt im Sand, Rauch bzw. fliegt mit Glühen ein), Hinweise zu Dauer-Effekten. Zu groß → `zoom`. Themen `GXT`: thorns, snow, blades, sand, smoke, crimson, gold, heal, crystal, curse; Sounds vine, snow, blade, sandfx, smoke, crack, coinloss, curse (+ vorhandene). `gxWait(ms)` vor folgendem Banner (Stag frei, Avalanche warten).
  - Neue Karten (z. B. Hex) bleiben ~2,2 s lesbar (Karte 75 % groß), fliegen dann im Bogen nach unten rechts zum Nachziehstapel (bzw. dorthin, wenn er nicht sichtbar ist), danach schließt das Fenster.
  - Guildhall: Die Spenden-Münzen (`.gcoin.gdon`) drehten/kreisten, weil die Thief-Goldaura dieselbe Klasse `.gcoin` mit Endlos-Animation nutzt → `animation:none`, Hover nur leicht anheben (style.css).
  - Eingebaut: Snared Stag (free/trophy), Avalanche (dig/wait), Hollow Manor (Falle/Schatz/Ruhe), Quicksand (Seil/Ziehen/Opfer/Versinken), Djinn (jeder Wunsch mit Preis, Rücknahme, „More Wishes“), Crimson Embrace (Taste/Embrace), Dark Bargain (Hex), Oasis (alle außer Forage/Linger), Caravan (Escort/Rob/Laden), Guildhall-Auszahlung, Golem Heart. Ersetzte Toasts entfernt (bleiben als Rückfall, wenn kein Fenster gezeigt wird).
- **Mine-Einsturz:** Grollen, dann Fenster „Collapse!“ mit den HP-Leisten der eigenen Helden; je 3 Steine fallen auf jede Leiste (Staub, Wackeln, Stein-Sound), die Leiste sinkt in Stufen auf den neuen Wert, „−n“ (`gxRockFx`, Aufruf in `logic.js`).

## Version 0.5 (Build 18, 28.11.2026, veröffentlicht als Update)
- **Versionsnummern:** Ab jetzt Anzeige-Version („label“, z. B. 0.5) getrennt von der internen Build-Nummer („version“, ganze Zahl, steuert Auto-Update und Koop-Versionsprüfung). `LABEL=0.6 sh tools/release.sh` setzt die nächste Anzeige-Version; ohne LABEL bleibt die alte. `boot.gd` zeigt `vlabel()`, Commit „Version 0.5 (Build 18)“, `latest.json` hat `label`.
- **Soundeffekte** (`ev2/sfx.py`, WebAudio): hammer (Amboss-Klang, 3. Schlag größer), upgraded, whoosh (Karte fliegt, Raumwechsel, Waffenkammer), coin, socket, shine, bump, swirl + fuse, poof, reveal, win, defeat. Achtung bei Hüllkurven: Gain-Knoten haben vor dem ersten Automationspunkt den Wert 1 → Hüllkurve immer zum Start des Oszillators beginnen lassen (Fuse klickte deswegen).
- **Follow-up-Karten erben Gems/Rune** der auslösenden Karte, wenn sie passen (`fuGems`, prüft `canSocket` inkl. Slots/Spec), auch in der Hover-Vorschau.
- **Gegner-Intent** zeigt den Schaden inkl. aller Angreifer-Effekte (Strength, Weak, Dream, Overgrown, Witching Hour; `intentValue`). Helden-seitige Effekte (Guard, Vulnerable auf dem Helden, Reduktion) bleiben in der Anzeige über dem Helden.
- **Event-Karte entfernen** (Claim „remove“/„prune“) mit Rauch-Animation + Sound.
- Kein Toast mehr „X added Y“ bei der Kartenbelohnung. **Stats** wieder neben Menu (nicht mehr im Menü), Perlen-Anzeige rechts daneben.

## Nach Version 17 (in 0.5 enthalten)
- **Astral Infusion** (Celestial, common) +50 %: nächste Heilung aufs Ziel +5 (vorher 3), Upgrade +8 (vorher 5).

## Stand 28.11.2026
- **Version 17 ist veröffentlicht** (28.11., nur Update/pck, keine neue exe): Biom-Events, aufgeräumte Oberfläche, neue Heldenwahl, Gem-Bildschirm, Animationen. Hinweis: Lokales Godot-Projekt `/home/claude/abyss` hatte noch version.json 15 (V16 kam aus einer anderen Sitzung) – vor dem Release `version.json` aus dem Repo übernehmen. `npm i` in `/home/claude/tools` ohne `--save` löscht peerjs → bei Bedarf `npm i peerjs@1.5.4`.
- Offen: Windows-Test durch den Nutzer.
- **Offene Ideen:** Acolyte-Balance, Code-Signing (optional).
- evcard.py: Event-Ergebnisfenster ("Added to the deck" usw.) zeigt Karten in echter Größe (1–2 Karten ×1.12, 3 ×1.0, 4+ ×0.85; bei Platzmangel erst Karten bis 0.78 verkleinern, dann Box-Zoom). show() bekommt maxHeight passend zum Karteninhalt (vorher 200px → abgeschnitten), Kartenbereich mit Farbschein + Glow in Themenfarbe.
- **Barbar-Modell überarbeitet** (`ev2/barbhair.py`): Grundzustand mit kurzen, zerzausten Haaren (nur oben, leicht zur Seite gestrichen, ohne lange Mähne; gleiche Bauweise wie die Wutstufen, nur flach) statt „Mütze“. Mit jeder Wutstufe stehen die Haare stärker nach oben ab (Super-Saiyajin-Stil): zwei Stachel-Schichten (`krHairSpikes`), Spitzen von Stufe zu Stufe heller/röter; Stufe 3 glühend mit Funken, Haare zittern. Schultern kleiner und mit dem Körper verbunden (Trapez-Übergang statt Ovale). Bizeps wächst mit der Wut (`krBicep`, 4 Größen). Glossar nutzt das neue Grundmodell.
- **Acolyte verliert den Zug (Corrupted Mind)** (`ev2/acomind.py`, `acoMindFx` in `corruptMind`): Bildschirm verdunkelt grün-schwarz um ihn, Cthulhu-Silhouette steigt über ihm auf und öffnet grün leuchtende Augen, violette Marionettenfäden fallen auf Kopf und Hände, er zuckt wie eine Puppe (grün getönt), Schrift „CTHULHU TAKES CONTROL · Corrupted Mind · turn lost“, Fäden reißen, er sackt zusammen (~3,4 s). Klang `cthulhu` (tiefes Dröhnen, Flüstern, fallender Chor, zwei Schläge, Fäden reißen).
- **Gegnerschaden nach Gruppengröße** (`ev2/grpdmg.py`, nur normale Kämpfe und Event-Kämpfe ohne Elite/Boss): Faktor nach Anzahl der Gegner beim Kampfstart (`GROUP_DMG` 1: ×1,3 · 2: ×1,15 · 3: ×1 · 4: ×0,82 · 5: ×0,7, `S.groupMult`), wirkt in `attackValue` (also auch in Intent-Anzeige und Vorschau, auch auf später beschworene Diener). Gesamtschaden pro Runde bei 3/4/5 Gegnern ≈ 3,0 / 3,3 / 3,5 Gegner-Einheiten (vorher 3/4/5). Gegnerliste zeigt weiter die Grundwerte.
- **Todesvorschau mit Heilung pro Treffer:** Avatar of the Guardian (5/8 HP pro Treffer × Kopien) und Sacred Vow (solange Taunt) werden eingerechnet: Treffer der Reihe nach (Gift zuerst, dann Block, dann HP, danach Heilung) – Totenkopf nur, wenn der Held dabei wirklich fällt (`incLethal`, `incHealPerHit`; Tooltip nennt die Heilung).
- **Foil überall wirksam und unterscheidbar** (`ev2/foilfix.py`): Alle Karten geprüft (Standard / Upgrade / Foil / Foil+, `/tmp/foilaudit2.py`): Foil ≠ Standard, Foil+ ≠ Upgrade, Foil+ ≠ Foil bei allen upgradebaren Karten.
  - Foil erhöht jetzt auch die Zusatzwerte in `ax`/`kx` (`FOIL_FIELDS`, z. B. Worldbreaker „Below 50% HP: +50%“ → +75%).
  - Stufen-Buffs (`BUFF_LEVEL_KEYS`, z. B. Unbound Berserker, Avatar of the Guardian, Last Drop): Foil behält die Stufe und multipliziert die Wirkung ×1,5 (`s.buff.foil` → `u.bfoil`, `bcp` = Kopien × Foil, gerundet über `bcpm`/`bcpi`). Text über `foilBuffText` (Boni mit +, „N% more“, „heal N“, „Lifesteal N%“, „N turns longer“, Zahlen mit Einheit; Schwellen wie „Below 50% HP“ bleiben).
  - Zahlen-Buffs: Foil ersetzt die Zahl im passenden Text (Standard- bzw. Upgrade-Text), nur als eigenständige Zahl (Fehler behoben: Blood Rage zeigte „Below 80% HP“ / „110%“, weil die 5 in „50%“ ersetzt wurde).
  - **Prozente durch Foil höchstens 100 %** (`fpc`; Werte, die schon über 100 liegen, bleiben). Gilt für Karten-Prozente, Buff-Prozente, Tidecaller-Frenzy/Devour/Sacrifice, Unbound, Lifesteal, Avatar-Block/Retribution-Thorns.
  - Foil ohne Wertsteigerung: −1 Energie; kostet die Karte schon 0: zieht 1 Karte.
  - Feeding Frenzy / Ancient Command: Upgrade zusätzlich +1 Depth (sonst wären Foil und Foil+ wegen der 100-%-Grenze gleich).
- **Kartendetail (Rechtsklick):** obere Reihe (Standard/Upgraded) immer ohne Foil, auch wenn ein Foil-Edelstein steckt.
- **Barbar:** Grundzustand mit Mund, ohne blaue Bemalung; keine Koteletten mehr an den Backen (Haare enden an den Schläfen) in allen Stufen.
- **Splash neu** (`ev2/splash.py`): Hauptziel 100 %, Nachbarn 50 % (mind. 1), Debuffs voll – für Helden (`playCardInner`, „Splash ½“ in der Schadens-Aufschlüsselung) und Gegner (`atkTargets` Faktor 0,5, Vorschau/Todesvorschau automatisch). Keyword-/Intent-Texte „… take 50% damage“. Helden-Karten so angepasst, dass der Gesamtschaden bei 3 Zielen gleich bleibt (Hauptziel ×1,5): Seal of the Deep 60×2 (Upgrade +15), Daypay 9×2, Rice Wine Spray 2×4, Bottle Cap 6×4, Elemental Cataclysm Blitz 5× 3–30 (Upgrade 5–38). Gegner-Splash-Werte unverändert (machen dadurch insgesamt etwas weniger Schaden).
- **Normale Gegner höchstens 3 Aktionen** (`KEEP`-Liste in `splash.py`, gefiltert nach dem Namen, nach `SPEC_ART_BASE`): je ein klassentypischer Angriff + eine passende Fähigkeit (Tank: Taunt/Block, Berserker: 2. Angriff oder Schrei, Assassin: Verschwinden/Vulnerable, Healer: Heilung + Cleanse + Angriff, Warlock: Fluch + Angriffe …). 36 Gegner gekürzt; alle Aktionsarten kommen über die Gegner verteilt weiter vor. Gegnerliste neu erzeugt.
- **Gegner-Feinschliff** (`splash.py`): Healer heilen + cleansen in einem Zug (Dewdrop Lily, Plague Nurse, Runesmith Cleric, Aloe Healer von Anfang an; Moss Mender, Blood Acolyte, Lichen Golem, Oasis Bloom ab dem 3. Biom). Warlock-Flüche auf ALLE: Toxic Bloom (2 Poison), Mine Gas (1 Poison), Curse of Frailty (Weak). Archer: Flächen-Salven sind jetzt schwacher Splash, Pierce ist der Hauptschuss (Gewicht ×1,7). Assassins wählen Back Attacks öfter (×1,8 statt ×0,8). Magier behalten ihre Area Attacks. Gegnerliste zeigt „auf ALLE Helden“ und „ab Biom 3 zusätzlich Cleanse“.
- **Splash auf weitere Karten:** Carrion Swarm (gezielter Splash 3×2, je Treffer 1 Poison auf alle Getroffenen; vorher zufällig 6×2), Arcane Explosion (Splash 12, Upgrade 18; vorher Area 8/12).
- **Heldenwahl scrollbar** (`ev2/hsscroll.py`): Klassen alphabetisch (neue Klassen sortieren sich automatisch ein), Zeilen 66 px mit größeren Figuren, Liste scrollt, unterste Klasse nur halb sichtbar + Verlauf unten, solange es weitergeht (`.hs-grid.more`). Filter-Chips blenden Klassen ohne passenden Helden animiert aus (Höhe/Deckkraft/Verschieben/Unschärfe, `.hs-row.hs-gone`) und wieder ein.
- Barbar-Passiv: „The bonuses stack.“ ohne Beispiel.
- **Paladin neu gestaltet** (`ev2/paladin2.py` + `ev2/pal/art.js`, `logic.js`, `cards.js`, `art.css`; am Ende des Hauptskripts eingefügt): „wandelnder Schutzwall“ – massiv, dunkler Obsidian-Stahl (#20252B) mit abgenutzten Reliquien-Platten (#B7B6AA), Blood-Rust-Wappenrock/Umhang-Futter (#6F302E), goldene Risse (#B99A53, pulsieren, `.pl-gold`), Topfhelm mit golden glimmendem Sehschlitz, linke Schulterplatte deutlich größer (dreilagig, Dellen, Nieten). Mannshoher Turmschild vorne (spitz, im Boden aufgesetzt, beschädigte Kanten, eingravierte Dornenmuster, zerbrochenes Wappen mit goldener Naht, seitliche Metallspitzen, Kerben `.pl-dent`). Kriegshammer „Oathbreaker“ (asymmetrischer Kopf: stumpfe Fläche + Dornen, Runen `.pl-rune`, Kette am Griff schwingt). Umhang weht leicht.
  - **Thorns sichtbar:** goldene Metallstacheln in 3 Stufen (`plThornSync` in `updateUnit`: 1–4 / 5–11 / 12+ Thorns) – klein an Schulter und Schildkante, dann mehr an Schild/Schultern + Kerben leuchten, ab 12 große Stacheln aus Rücken, Arm und Schild. Treffer: Stacheln blitzen auf (`plThornHitFx` in `plOnHit`). Zurückschlagen: goldene Splitter fliegen zum Angreifer, Einschlag (`plThornFx`). Block/Thorns erhalten: Runen am Hammer und Wappen leuchten (`plRuneFx` in `gainBlock`/`applyStatus`).
  - **Ruhe-Moment:** hebt den Hammer und setzt ihn schwer auf, goldene Welle am Boden, Risse glühen auf (`IDLE.templar`).
  - **Angriff:** langsamer, schwerer Überkopf-Hammerschlag (`ATK_DEFS.templar`, Hammer holt aus, Pause, Schlag), Einschlag: Bodenriss, goldene Druckwellen, Staub, Splitter, starker Rückstoß, Bildschirm ruckt; Klang `hammer`.
  - **Tod „bastion“:** sinkt hinter dem stehenden Schild auf die Knie, Hammer fällt aus der Hand, Gold und Stacheln erlöschen, goldener Staub steigt auf; eigener Klang.
  - **Kartenbilder ohne Schwert:** Holy Strike, Smite, Judgment of the Divine, Retribution Incarnate zeigen jetzt den Hammer (Effekte unverändert).
- **Heldenwahl:** Aufstellungs-Felder haben eine feste Breite (vorher ±2 px durch unterschiedliche Rahmen), Klassenliste blendet über den Feldern weich aus und hat etwas Abstand.
- **Paladin heißt jetzt „Thornwarden“** (29.11. spät; nur Anzeige, interne ID bleibt `templar`): Spec-Name, Passiv-Text („Whenever the Thornwarden plays …“), Guardian's Oath-Text. Ab jetzt überall Thornwarden (ersetzt die alte Regel „Paladin“).
- Thornwarden-Ruhe-Moment geprüft: löst im Kampf von selbst aus (erstes Mal nach ~8–10 s, dann ca. 1× pro Minute); Hammer hebt sich deutlicher (30 px), schwerer Aufschlag mit Doppelring, Risse und Stacheln glühen auf, Körper federt leicht nach.
- **Thornwarden Ruhe-Moment überarbeitet:** Ringe, Staub und ein neuer Bodenriss (`plGroundCrack`: Risse brechen vom Einschlag nach außen auf, glühen golden und verblassen) kommen erst, wenn der Hammer den Boden berührt (per `setTimeout`, vorher waren sie durch `fill:both` schon vor dem Aufschlag klein sichtbar).
- **Thornwarden-Tod wuchtig:** taumelt kurz, Knie geben nach, kippt dann schwer nach vorne auf seinen Schild und schlägt flach auf (kleiner Rückprall), Hammer fällt mit; beim Aufprall Staubwolke, Bodenriss, Ring und Bildschirm-Ruck (`plDeathFx` aus `syncDeath`), Klang mit hartem Doppel-Aufschlag.
- Thornwarden-Ruhe-Moment: Einschlag-Effekte (Bodenriss, Ringe, Staub, Aufglühen) hängen jetzt direkt am Ende der Hammer-Animation (`onfinish` + 40 ms) statt an einem Timer – gemessen: Hammer berührt den Boden bei ~1640 ms, Riss bei ~1670 ms. Todes-Klang leiser und dumpfer (nur zwei tiefe Aufschläge + leiser Nachklang, keine hellen Töne/Melodie).

## 30.11. (Nachmittag): Singer-Modelle, Testbericht 2, Foil, Statussymbole, Drunk Master
- **Singer-Modelle neu (art3/singers.js), Spielstil mit dunkler Kontur:**
  - Pop Idol: langes schwarzes Haar mit Blauschimmer, schmaleres Gesicht, türkise Augen, dunkleres Holo-Top, Pastell-Faltenrock mit Kettengürtel, hohe Plateau-Stiefel. Mikro (Pastell) am Mund, andere Hand an der Hüfte. Kein Armband am Mikroarm.
  - Neue Idle (`IDLE.popidol`): Hüftschwung, Haar schwingt, Kopf, Singen, am Ende ein Zwinkern (`.sgp-eyeR`). Mic-Drop-Requisite startet am neuen Mikro (82 70).
  - Diss Rapper: wieder das alte Modell (orange Cap, dunkler Hoodie); Mikrokopf sitzt jetzt am Stiel, Mikro am Mund, kürzerer Mikroarm, Zeigehand nicht mehr abgeschnitten.
  - Melody: zierliche Fee, mehr Haar als Körper (bodenlang, blond), Blätterkleid mit Blattärmeln, dünne sichtbare Arme, grüne Blattschuhe, keine Strähnen vor dem Körper, Flügel dezent.
- **Foil bei Buffs mit festem Wert:** echte Verbesserung statt nur Textzahl (`C3_FOILFX`, Status-Flag `u.c3fx[key]`, gesetzt beim Ausspielen):
  - Apex Predator zwei Extra-Angriffe; Predator's Patience +1 Karte; Storm Conductor 2 Static; Stormlord +75 %; The Show Must Go On 2 Cheer; Superstar zieht 2; Legends Never Die überlebt mit 10 HP.
  - Stage Presence: Foil = 1 Energie billiger. Bedingungen („exactly 1 Servant“) ändert Foil nie.
  - Feathered Omen: Rabengeist-Text zeigt die echte Zahl.
  - Melody-Heilkarten (Hum, Grace Note …): Foil = +50 % Heilung statt 0 Cheer.
  - Execute/Arena Execution: Foil +75 % (vorher doppelt skaliert auf +100 %). Slow Sunrise: Foil skaliert auch die Schritte (3, 6, 9, 12).
- **Testbericht 2 umgesetzt:**
  - Sweet Dreams nutzt `sgDrawNext` (Symbol „Extra draw“, zieht wirklich).
  - World Tour: Text zeigt Cheer und Boo gleich (3/3).
  - Lifeline+: Startheilung wird nicht weitergegeben; Kartentext erklärt die Verbindung. Sigil-Karten nennen den Zündzeitpunkt.
  - Banish zeigt kein „Vanish“ mehr dazu.
  - Crescendo zählt sich nicht mehr selbst.
  - Meet & Greet unter 5 Cheer nicht spielbar.
  - Pop-Idol-Passive nennt +1 Cheer bei Treffern auf den Spotlight-Helden.
  - Offen gelassen (Entscheidung): Sing my Song bei 10 Energie, Mark zählt als Debuff, Encore! + Ovation, Handkarten zeigen Buffs nicht.
- **Statussymbole statt Schwebetext:**
  - Neue Symbole: Overheat (`c3heat`), Tighten the Chain (`c3tight`), Double Time (`sgDT`), Viral Hit (`sgViralOn`), Duett (`sgDuettOn`), Rising Orchestra (`sgRisingOn`), Requiem (`sgRequiemOn`), Blinding Lights (`sgBlindOn`), alle in `c3StatusSync`.
  - Schwebetexte beim Einrichten entfernt: Steady Aim, Daydream, Sweet Dreams, Overheat, Tighten, Portal, Paradox, Runic Anchor, Overflowing Light, Radiance, Sigil, Soul Weapon, Fallen, Chained, Lifeline, Sealed Veins, Duett, Rising, Requiem, Double Time.
- **Drunk Master:**
  - Absorb gibt jetzt Block in Höhe des Schadens des Angriffs (statt Block zu stehlen). Wahl, Glossar und Beschreibung sind angepasst.
  - Drunken Thief: Absorb gibt 50 % mehr Block.
  - Trink-Schleife 4× seltener (20 s statt 5 s), Blasen und Orbit langsamer.
  - Tote Helden: SMIL-Idle wird auf die Grundpose gesetzt und angehalten (gilt für alle Figuren).
- **Gem/Remove-Menü:** Neuzeichnen setzt die Scrollposition nicht mehr zurück.
- **Melody-Tod neu (Stil `sgfairy`, art3/anim.js + art3.css):** leuchtet kurz auf, schrumpft und verpufft in 18 bunten Musiknoten (Lichtring, Glitzer); am Boden bleibt eine kleine glimmende Note. Neuer, leiser Klang (aufsteigendes Arpeggio + Glitzern). Fee-Gesicht mit feiner Kontur (`stroke:'#cf9f80'`), damit Kinn und Haar sich trennen.
- Videos: `singer_idle.mp4`, `singer_tode.mp4` (`/tmp/a3/vid_sing.py`, MODE=idle|death, OUT=…).
- **Sing my Song:** jeder Energiepunkt geht an den Helden mit der wenigsten Energie (Gleichstand zufällig); nichts verfällt mehr, solange jemand unter 10 hat. Entscheidungen 30.11.: Mark zählt beim Diss Rapper als Debuff (bleibt), „Encore!“ + Ovation gibt 3 Cheer extra (bleibt), Handkarten zeigen den Grundwert (bleibt).
- **Klassentests (`/tmp/c3/t.js`) aufgeklärt:** die 11 Fehlschläge waren Testfehler, keine Spielfehler. Gegnerseite (Tripwire, Snare Purse, Decoy Chest, Guardian of Sleep ×2): der Testkampf hat 2 Gegner → Gruppen-Schadensfaktor `GROUP_DMG` ×1,15 auf Gegnerangriffe; Test setzt jetzt `S.groupMult = 1`. Heldenseite: Tear Open +2 durch Bloodied Fury (Test-HP 60 %), Shield of Mercy +1 Block durch Thornwarden-Passiv, Antler Charge +4 Heilung durch Deer Spirit (Ziel unter 50 %), Steady Aim/Headhunter falsch gerechnete Erwartung (25 Marks = +25 %, keine Zwischenrundung), Sweet Dreams prüfte das alte Feld. Alle Klassentests jetzt ohne Fehler.
- **Singer-Balance (30.11., `singer-balance-2026-11-30.md`):**
  - Melody:
    - Sonata Once per fight (`h.sgSonataFight`, Sperre über `c30BlockReason`).
    - Lament: +2 bei Einzelziel, +1 pro Ziel bei mehreren (`sgHealOut(h, t, n, multi)`; Backing Vocals, Reverberation, Sonata = mehrere). Texte, Tooltip und Glossar angepasst.
    - Favourite Song verdoppelt nur den Bonus, die Kostensenkung bleibt 1.
    - Crescendo max 3 (+ max 5).
    - Anthem+ kostet 3, gibt weiter 1 Might.
    - Up-Tempo+ gibt 1 Energie und 2 Extrakarten.
    - Loud Noise kostet 4, Metronome 2.
    - Refrain zieht zusätzlich 1 Karte.
  - Pop Idol: Encore überall 1 Cheer billiger.
    - Catchy Hook Encore 1; Chorus 9/12 Schaden, Encore 2; Earworm Encore 3; Encore-Gem 2/1.
    - Encore kostet mit Superstar mindestens 1 (Viral Hit = gratis).
    - Foil erhöht Encore nicht (geprüft).
  - Test `/tmp/bal_t.js` (20 Prüfungen) + `sing_t.js` angepasst (343, alle OK).
  - **Merke:** „post29 ok“ prüft keine Syntax – nach JS-Änderungen alle `<script>`-Blöcke mit `node --check` prüfen.

## Version 0.6 (Build 27, 30.11.2026, 17:40, veröffentlicht als Update)
Alles ab „30.11. (Nachmittag)“ (Singer-Modelle …) bis hier unten ist in Build 27 enthalten.

## 30.11. (Abend): Knockout-Umbau, Bossketten, Kleinkram
- **Kampf/Regeln:**
  - Thorns verbrauchen keinen Guard-Stack mehr (`S._thornHit`).
  - Guard max 6 (60 %) in Logik, Texten und Glossar (`GUARD_MAX`).
  - Beschworene Gegner haben das Symbol „Summoned“ (`c3summon`, Tooltip nennt den Beschwörer) und fliehen, wenn er stirbt.
  - Aufstellung: Tank > Berserker > Rest (`tauntersFirst`), auch bei Zufallsgruppen und Beschwörungen.
  - Thousand-Cuts-Gem passt jetzt auf jede Karte (Skill, Block, Buff) und löst sie mehrfach aus (`GEM_TYPES.cuts.attackOnly = false`, getestet).
  - Khepri reinigt nicht zweimal hintereinander (`e._clLast`, Reroll in `rollIntent`).
  - Vaelor: Debuff-Schaden geht in die Aegis; Aegis-Angriff +15 % (Beam 28/35), Aegis +5 % (19/25).
- **Bosse mit HP-Schwellen (Ketten):**
  - Größere violette Ketten auf der HP-Leiste; Glieder liegen hinter der HP-Zahl (`.bschain`, `c3BossChainSync`).
  - Schwellen: Bosse mit `BOSS_PHASES` bei 66,7 % und 33,3 %, Vaelor bei 50 % (`c3BossThr`). Morrgan hat keine.
  - Ein einzelner Treffer (auch Debuff-Schaden) kann den Boss nicht unter die nächste Schwelle drücken (`c3BossCapHp` um dealDamage/loseHP); spätere Treffer laufen weiter.
  - Bruch: Bruchpartikel, leichter Zoom auf die Arena (1,06), dunkle Vignette, Ringe und Funken um den Boss, ca. 1,35 s, kein Text (`c3BossPhaseFx`).
  - Video `boss_ketten.mp4` (`/tmp/a3/vid_boss.py`).
- **UI:**
  - Verlauf zeigt Tode mit Zeitpunkt (`.hdeathn`).
  - Gladiator: fehlender Arm hinter dem Schild ergänzt; Next-Attack-Symbol Dreizack statt Schirm (`krnextGlIcon`).
  - Shop-Preisfarben aktualisieren sich nach Goldgewinn (`c3ShopPoorSync`, `data-price`).
  - Lagerfeuer: Fehler beim nächsten Helden, wenn ein Spieler 2 Helden hat, behoben.
  - Upgrade-Auswahl zeigt keine schon verbesserten Karten.
  - Overgrown und viele andere Schwebetexte entfernt (Regel 17).
- **Drunk Master:**
  - Toxic Drink kostet 1 weniger (4) und zielt auf einen Gegner, trotz Zufallspassiv.
  - You Wanna Fight getestet: Taunt greift, wenn der DM vorne steht.
- **Knockout Champion neu** (Excel „Knockout Champion“, Datei `c30/ko.js`):
  - Alte KO-Karten gelöscht (außer allgemeinen Brawler-Karten). 27 neue Karten (Flex, Mouthguard, Drop Guard, Handwraps, KO Gloves, Standing Strong, Mate, Strong, Focus, Corner, Again, Preparation, Battle Tactics, Jab, Hit Me, Hard, Feint, Transfer, Tricked You, Overcharge, FFF, Triple, Down, Last Resort, Knock You, Round 1, All Mighty).
  - Startdeck: Iron Jaw, Grit, 2× Provoke, 2× Mouthguard, KO Gloves, Standing Strong, Again + Counter Punch (Excel-Liste ergibt nur 9 Karten).
  - Counter Punch ist die 11. Karte: zählt nicht zum Mindestdeck (`c3DeckLen`), wird nie gezogen, ist nicht entfernbar, kann Gems tragen. Das Passiv löst ihn samt Gems aus (Radius, Lifesteal, Thousand Cuts mehrfach, Vanish-Gems geben Vanish, er feuert trotzdem).
  - Neuer Punch: 10 + 10 % eigene Max-HP + 10 % Ziel-Max-HP; Fury-Cap 10 (Overcharge hebt es auf); Ziel: Focus > Gegner-Taunt > meister Schaden > meiste HP (`koTarget`).
  - Test `/tmp/c3/kot.js` (83 Prüfungen, alle OK).
- **Tests 30.11. abends:**
  - Event-Durchlauf aller Events mit allen ersten Entscheidungen: `/home/claude/tools/evsweep.js` (jsdom + sim_bot).
  - Koop-Desync-Test `/tmp/coop_desync.py`, Menütest `/tmp/menus2.py`.
- **Build your Buddy – Gacha neu (`buddyGacha` in c30/mech.js, CSS `.bg-*` in c30.css):**
  - Keine Drehung, kein Wackeln mehr. Der Knopf leuchtet nacheinander in den Seltenheiten auf (2 Durchläufe + bis zur gewürfelten), wird dabei langsamer (70 → 500 ms) und bleibt stehen. Darunter zeigt eine Punktreihe die aktuelle Seltenheit.
  - Treffer: Knopf springt kurz, Glanz läuft durch, Welle und Funken in Seltenheitsfarbe, Text „Legendary!“. Danach öffnet sich das Fenster (nach ~1,25 s).
  - Leise Klänge `gtick` (höher je seltener) und `ghit` (kurzer Akkord); Aufruf über `AUDIO.sfx` (ein globales `sfx` gibt es nicht).
  - Der Knopf wird während der Animation nicht „disabled“ (das globale Grau `button:disabled` überschreibt sonst die Farbe), Klicks sind über `pointer-events` gesperrt.
  - Fehler behoben: Auto-Leave verließ das Event während der Animation, weil kein klickbarer Knopf mehr da war. `autoLeaveTick` wartet jetzt bei `evUi.animating`.
  - Video `buddy_gacha.mp4` (`/tmp/a3/vid_buddy.py`).
- **Testergebnisse 30.11. abends:**
  - Events solo: 22 Events × 5 erste Entscheidungen (110 Durchläufe, Bot klickt weiter): 0 Fehler, 0 Hänger.
  - Events Koop (`/tmp/evcoop2.py`, Host + Gast): 16 Events mit Abstimmungen, Gleichständen und Einzelaktionen, Zustand immer gleich.
  - Koop-Desync-Test: Sync OK, auch nach künstlichem Desync.
  - Menüs (`/tmp/menus2.py`): Titel (Glossar, Optionen, Tutorial, Play, Solo), Pause-Menü, Glossar-Reiter, Optionen, Players, Stats (Kampf/Run/Verlauf), Inventar, Esc auf/zu, dann Bot-Run bis Raum 5 mit Menü/Inventar in jeder Phase: keine Fehler.
- **Bossketten überarbeitet (17:20–17:35):**
  - Je Schwelle eine kurze Kette (steht oben nur ~2 px über die Leiste) mit kleinem Vorhängeschloss auf der unteren Hälfte der Leiste, unter der HP-Zahl. Liegt in `.bars` (nicht in `.hp`, das schneidet ab).
  - Alle paar Sekunden pro Kette: lila Aufleuchten, Foil-Glanz-Wisch (SVG-Maske `bsMk`) und zwei Glitzersterne, je Kette versetzt (`--bsd`).
  - Bruch: obere Glieder fliegen weg, Schloss springt auf und fällt; ein Klang `chainbrk` (Schnappen, Klirren, Schloss-Aufprall, tiefer Nachhall) statt crack + roar + rumble. Kein Phasen-Banner mehr.
  - Fehler behoben: Ein großer Treffer brach kurz beide Ketten, weil die innere Schadensfunktion die ungekappten HP sah (`e._bsCapping` sperrt die Erkennung bis zum Kappen). Jede Kette bricht nur einmal (`e._bsBroke`, Heilung über die Schwelle setzt zurück).
  - Getestet: Riesentreffer, Gift- und Burn-Tick bleiben je an der Kette hängen. Schadensvorschau zeigt nur den echten (gekappten) Schaden und ein zerbrochenes Schloss statt des Schwerts, wenn der Treffer die Kette erreicht (`INC_ICON.chainbrk`, `.chainprev`). DoT-Vorschau auf der HP-Leiste kappt jeden Tick (`c3BossCapAt`).
  - Video `boss_ketten_glanz.mp4` (`/tmp/a3/vid_shimmer.py`).
- **Retain-Edelstein** (`retaingem`, nur Rare, nie Fleeting, jede Kartenart): Karte bekommt Retain. Geprüft: Karte bleibt in der Hand, und man zieht trotzdem 5 → 6 Karten zu Zugbeginn.
- **Knockout:** Startdeck + Hand Wraps (10 Karten + Counter Punch). Quick Jab +1 Power (Upgrade +2 → 3), Focus +1 Power. Round One K.O.: Elites/Bosse 33 % statt 40 % Max-HP, jetzt mit Vanish.
- **Nach 0.6 (noch nicht veröffentlicht):**
  - Melody: hinteres Haar ohne eigene Wackel-Animation (skewX um die Bildecke ließ das Haar seitlich wegrutschen) – fliegt jetzt mit dem Körper mit.
  - Taunt-Zusatzangriff im Gegner-Intent zeigt das normale rote Angriffssymbol (vorher Silberschwert mit gestricheltem Rahmen); Tooltip unverändert „Taunted: also attacks …“.
  - **Fehler behoben (Kampf hing):** Feuerte der Counter Punch am Ende des Heldenzugs (`enemyTurn`-Wrapper in `c30/ko.js`) und tötete den letzten Gegner, brach der Wrapper nur mit `return` ab – kein `victory()`, der Kampf blieb ohne Gegner stehen. Jetzt `S.phase = 'won'` + `victory()`. Getestet: letzter Gegner 3 HP, Fury 10, Zug beenden → Sieg/Belohnung.
  - Nightmare hat jetzt einen eigenen, leisen Klang (`nmare`: dunkles Einatmen, Brummen, fahler Halbton). Nightmare durch Reality Distortion (9+, `e.nmBoost > 1`) zeigt statt des normalen Schädels eine größere, bösere Variante (`c3NmRift` in `c30/mech.js`): Risse über dem Gegner, Glitch-Zucken, Schockwellen, gehörnter Schädel mit aufklappendem Kiefer und roten Augen, dunkle Vignette; Klang `nmrift` (Glitch, Reißen, tiefer Einschlag). Mehrere Nightmares gleichzeitig (AoE) → nur ein Klang. Über der HP-Leiste des Gegners ist der Schädel (normal und groß) durchsichtiger (`c3NmMask`: CSS-Maske auf dem SVG, folgt der Animation Bild für Bild; Video `nightmare_hpbar.mp4` mit 4 Gegnern inkl. Khepri).
  - Holy Recovery: Text „Remove one stack of a random debuff.“ (Upgrade „Remove 2 stacks of random debuffs.“). Die Wirkung passt dazu: Pro Stapel wird jetzt ein zufälliger Debuff gewählt (über `rng()`, koop-sicher), vorher war es der neueste. Auch ohne Debuff gibt es keinen Hinweis mehr.
  - **Gleichstand bei Abstimmungen (Events):** Bevor es weitergeht, wird die gewinnende Option ~1,9 s hervorgehoben: größer, goldener Rahmen und Leuchten, die anderen Optionen werden ausgegraut. Darunter steht „Tie! <Option> wins – the host decides / the more careful option“. Nur Anzeige: `ev2TieShow` in `ev2/logic.js`/`ui.js`, feste Zeit unabhängig von Game Speed, nicht bei FASTFWD. Getestet im Koop (Caravan, Rob vs. Pass by).
  - **Lagerfeuer-Upgrade-Animation (Koop):** Der Fehler ließ sich nicht nachstellen. Getestet wurde mit Aktionen eines Mitspielers während Auswahl, Vorschau und Animation sowie mit dem letzten Helden. Zur Absicherung baut `postFlow` den Bildschirm nicht neu auf, solange die Upgrade-Animation läuft (wird danach nachgeholt), und die Animation fängt Klicks ab (`.gxl.gxup{pointer-events:auto}`).
  - **Guardian's Oath neu:** „Until the end of the fight: protect an ally. You take half the damage it takes, and enemies that hit it take your Thorns.“
    - Angreifer des Geschützten bekommen die Thorns des Thornwarden.
    - Die Schadensvorschau rechnet die Teilung ein: Der Geschützte zeigt die Hälfte, der Thornwarden zusätzlich die andere Hälfte (`incomingFor`).
    - Der Geschützte hat den Status „Guardian's Oath 50“ (`c3oath`, Tooltip mit Namen) und ein transparentes goldenes Schild, das vor ihm schwebt (`c3OathShieldSync`). Bei einem Treffer leuchtet das Schild auf.
    - Fehler behoben: Die Bindung blieb nach dem Kampf bestehen. Jetzt wird sie bei `krFightStart` gelöscht.
    - Getestet: Vorschau 12/36 entspricht dem echten Schaden; Angreifer bekommen Thorns von beiden Treffern.
  - **Kartenbelohnung ohne Doppelte:** `rewardChoices` schließt neben gleichen Schlüsseln jetzt auch gleichnamige Karten aus. Neu-Würfeln (`reroll`) zeigt möglichst andere Karten als vorher (Parameter `exclude`, auch für die Boss-Legendary). Erst nach vielen Fehlversuchen dürfen alte Karten wieder kommen. Test: 14.400 Würfe über alle 24 Subklassen und alle Belohnungsarten (normal, Elite, Boss, Arena) ergaben 0 Doppelte. Beim Neu-Würfeln gab es noch in 0,25 % der Fälle eine Überschneidung (kleine Pools). Die Kartenpools selbst enthalten keine doppelten Karten.
  - **Debuff-Edelsteine auf „Trägern“:** Poison, Burn, Ice, Lightning, Toxin, Bleed, Hunter's Mark und Dream passen jetzt auf jede Karte, auf die der Damage-Edelstein über die flexiblen Werte passt, die aber keinen eigenen Angriff hat (22 Karten). Ihre Wirkung hängt am Schaden, den die Karte erzeugt (`s.carry` in einem `stats`-Wrapper, `c3CarryHit` in einem `dealDamage`-Wrapper über `S._c3cc`, Ablage in `h.c3cr`, `c30/mech.js`):
    - Buffs mit eigenem Schaden (Hour of Awakening, Spirit Wolf) und Alpha's Call / Afterparty Strike: „Its damage also applies X.“
    - Verstärker (nächster Angriff +X, Angriffe diesen Zug +X, Shadow Investment, Death Sentence, Might, Blood Rage nur unter 50 %): „Attacks it boosts also apply X per hit.“
    - Alle wartenden „nächster Angriff“-Boni gelten für denselben Angriff. Ist der Bonus abgelaufen, verfällt auch die Ladung. Die Ladung wird bei Kampfbeginn gelöscht.
    - Getestet: Spirit Wolf + Poison → 3 Poison. Savage Roar + Bleed → 4 Bleed beim nächsten Angriff, beim übernächsten nicht mehr. Hour of Awakening + Burn → Burn auf alle zu Rundenbeginn. Blood Rage + Lightning unter 50 % → Zusatzschaden. Unyielding Stance + Poison.
  - **Kartentexte mit Helden-Ziel (Nutzerwunsch: kein they/them für Einzelziele):** „it/its“ für einen Helden wird umformuliert (`C3_HERO_PRON`, `cardDesc`-Wrapper): wo es geht wird das Pronomen weggelassen („Heal 3 HP again …“), sonst steht „the hero“ / „the target's“. Beispiele: Divine Rebirth „If this fully heals the hero: +2 damage per hit for the rest of the fight.“; Guardian's Oath „You take half the ally's damage. Enemies that hit the ally take your Thorns.“; Sanctified Shield „heal the hero 1 HP for every 2 Block left“; Soulforger-Karte „Shuffle 3 Tailored Gifts into a hero's draw pile.“ „They“ bleibt nur für mehrere (z. B. Gegner).
  - **Enduring Thorns 2× gespielt:** siehe „Buffs mehrfach spielen“ (jede Kopie halbiert den Verlust).
  - **Arena-Event als Abstimmung:** Alle Spieler können Easy, Medium, Hard und Leave anklicken; nichts ist mehr ausgegraut. Über den Optionen stehen die Stimm-Kugeln, die eigene Wahl ist gestrichelt umrandet, und die Stimme lässt sich bis zur letzten Stimme ändern. Haben alle gewählt, gewinnt die Mehrheit. Bei Gleichstand gewinnt die vorsichtigere Wahl (Leave > Easy > Medium > Hard), die vorher ~1,9 s wie bei den anderen Abstimmungen hervorgehoben wird (`ev.avotes`, `ev.tieWin`). Solo startet sofort. Getestet im Koop: Gast Hard + Host Easy → Gleichstand → Easy.
  - **Buffs mehrfach spielen – alle stapeln (Nutzerwunsch, Projekt-Doc `into-the-abyss/buffs-mehrfach.md`):**
    - Zahlen-Buffs addieren ihre Zahl. `bcp()` gilt jetzt nur noch für Stufen-Buffs (`BUFF_LEVEL_KEYS`), für Zahlen-Buffs ist es 1. Dadurch zählen Hype Train, Haters, Riot, Sustain, World Tour und Chart Topper nicht mehr doppelt.
    - Stufen-Buffs: beste Stufe × Summe der Kopien, Foil-Kopie 1,5 (`u.bcl[key]` = Liste {n, foil} je Kopie, `c3Cps` = Anzahl).
    - 17 Schalter-Buffs sind jetzt Stufen-Buffs mit eigener Steigerung: Polyphony (Melodien 1 + Kopien), Magnum Opus (5 Cheer je Kopie, Upgrade alles), Platinum (−3 je Kopie, min. 4), Stage Presence (min. 1), Prismatic Stage (1 + Kopien Helden), Superstar (−1 Cheer je Kopie, min. 1), Show Must Go On (+1 Cheer je Kopie), Predator's Patience (+1 Energie je Kopie), Storm Conductor (+1 Static), Stormlord (+50 % und +1 Spark Arrow je Kopie), Apex Predator (+1 Angriff), Your Mate Too (Splash 50 % je Kopie, max. 100 %), Tricked You (Fury ×(1 + Kopien), +1 Power je Upgrade), Heart of the Abyss (50 % je Kopie), Legends Never Die (1 Rettung je Kopie), Chart Topper (Max 20 + 10 je Kopie), G.O.A.T. (aktiv → zieht 2).
    - Weitere Sonderregeln: Enduring Thorns (Verlust halbiert sich je Kopie, Upgrade zählt doppelt: 50/75/87,5 %, Upgrade 75 %, 2× Upgrade 93,75 %), Dream Eater (Nightmare ×(1 + Kopien)), Avatar of the Wild (Auto-Auslösungen), Sniper's Nest (+50 % Crit-Schaden je weitere Kopie), The Forbidden One (+0,5 % je Kopie), Riches to Power (Rate und Deckel je Kopie), Down With All of You (Zähler), Endless Fury (Energie je Kopie), Ironless (max. 75 %).
    - Tooltip: „Played N×“ bzw. „values added up“.
    - Getestet: 103 Buffkarten × 9 Kombinationen (927 Fälle) im Kampf; Status und Multiplikator stimmen. Die Sonderfälle wurden einzeln geprüft.
  - **Edelsteine auf mehr Karten (Regel 19):** Der Damage-Edelstein passt jetzt zusätzlich auf 37 Karten (vorher „No damage on this card“). Dazu gehören direkte Schadenskarten (Fade Out, Devour Dreams, Death's Door, Toxic Eruption, Pandemic, Mic Drop, Grand Finale, Shieldstrike/Barrage/Titan, Crows, Thorns Judgment …), Fallen (Tripwire, Spring Blade, Overwatch, Kill Corridor, House of Traps), Unstable Portal, Steady Aim, Golden Contract, Star/Seraph Blessing, Starbound, Celestial Bond, Divine Rebirth, A Thousand Years, Astral Benediction, Feast of Blood, Arcane Focus, Imprint-Karten mit Schaden, Thorn Armor, Static Armor, Blinding Lights und Buffs mit Schadenszahl (Embrace the Void, Haters, Veteran, Unrelenting, Endless Fury, Blood-Soaked Frenzy, Iron Gladiator, Hunter's Mark, Scent of Blood, Riot, Awakening, Self-Mutation). Debuff-Edelsteine und Vampire wirken auf deren Treffer. Übrig bleiben nur Karten mit reinen Prozent- oder Schadensreduktions-Werten und Counter-Punch-Verstärker.
    - Getestet: Fade Out +3 pro Treffer (15 → 18), Devour Dreams + Poison (3 Poison je Gegner), Death's Door +3 (6 → 9, auch über `loseHP`), Mic Drop +3, Crows + Burn/Vampire, Golden Contract + Poison (nächster Angriff), Star Blessing/Steady Aim +3, Etch: Edge 3 → 6, Embrace the Void + Poison, Tripwire 8 → 11.
  - **Next-Attack-Buff-Symbol neu (`krnextIcon`):** Schwert schräg nach oben mit Stahlklinge, goldener Parierstange, rotem Griff und orangem Glühen, dazu ein gelbes Plus oben links. Gilt für alle Klassen; die Gladiator-Sonderform mit Dreizack ist entfernt (sah wie ein Schirm aus).
  - **Dornenschaden in den Stats:** zählt jetzt für den Helden mit den Dornen (vorher gar nicht, weil der Gegner als Verursacher galt), auch über Guardian's Oath und den Taunt-Zusatzangriff (`c3ThornDmg`). In der Schadens-Aufschlüsselung steht eine eigene Zeile „Thorns“. Getestet: Thornwarden 28 Schaden, davon 28 Thorns.
  - **Foil einheitlich:** Wird die normale Foil-Version 1 Energie billiger (weil Foil keinen Wert verbessert), ist auch Foil+ 1 Energie billiger als Upgraded und bekommt keinen anderen Foil-Bonus (Stats-Wrapper in `c30/mech.js`). Beispiel Dream Eater: 2 / 2 / 1 / 1 Energie, Foil+ zieht 1 Karte wie Upgraded (vorher 2 Energie und „draw you 2 card“). Geprüft über alle Karten: keine Abweichung mehr. Außerdem überall „2 card“ → „2 cards“.
  - **Fehler behoben: Vanish-Karte wurde wieder gezogen.** Eine ausgespielte Karte kam zuerst in die Ablage und erst danach zu Vanished. Zog sie selbst Karten (z. B. Knowledge-Edelstein „Draw 8“) und wurde dabei die Ablage gemischt, landete sie wieder im Nachziehstapel bzw. auf der Hand. Jetzt kommen Vanish- und Banish-Karten nie in die Ablage. Getestet: 20× Enduring Thorns Foil+ mit Draw 8 bei leerem Nachziehstapel → immer in Vanished.
  - **Dream mit Dream Eater geprüft:** 4+ Dream (Gegner macht 25 % weniger Schaden) und 7+ (nimmt zusätzlich 25 % mehr) wirken auch mit Dream Eater weiter, auch bei 8, 12 und 15 Dream. Getestet: Angriff 10 → 9, Treffer 20 → 25. Nur der Tooltip war falsch: Er sagte immer „At 10: Nightmare – 20 %“. Jetzt steht dort „At 20 … 40 % (bosses 20 %)“, wenn Dream Eater aktiv ist.
  - **Buffleiste: Tooltip des letzten Status fehlte** bei vielen Einheiten: Ab 4 Einheiten in einer Reihe lag der Container der Gegnerseite (`#enemySide.crowd`) über dem letzten Status-Symbol des Helden. Fix in `c30.css`: Container `pointer-events:none`, Kinder `auto`. Geprüft mit `elementFromPoint`: alle 7 Symbole zeigen wieder ihren Tooltip.
  - **Counter Punch (Knockout Champion) zielt immer auf den Gegner mit den meisten HP.** Reihenfolge: Focus-Markierung > Gegner mit Taunt > meiste HP (Intangible wird übersprungen). Der Schadenszähler pro Gegner zählt nicht mehr für das Ziel. Texte (Klassenbeschreibung, Passiv, Glossar, Kartentooltip) angepasst. Getestet: 80-HP-Gegner wird getroffen, obwohl ein anderer 999 Schaden gemacht hat; Taunt, Focus und Intangible wirken wie vorher.
  - **Lagerfeuer ohne „Leave“:** Hat ein Held Rest, Upgrade oder Unsocket gewählt, ist er automatisch fertig (nächster eigener Held kommt sofort). Sind alle eigenen Helden fertig, bleibt man in der Lagerfeuer-Szene (`c3CampWait`): leuchtende Anzeige „Anna is still at the fire …“, darunter „The journey continues as soon as everyone is done.“ Statt des alten „Waiting…“-Fensters. Mitspieler, die noch wählen, haben unter dem Namen „choosing…“, fertige ein grünes Häkchen. Die Helden-Schilder aktualisieren sich live alle 0,5 s (vorher sah der Gast fremde Entscheidungen erst später). „Leave the campfire“ bleibt zum Überspringen. Getestet in Koop (Host zuerst / Gast zuerst, auch mit Upgrade-Animation) und Solo.
  - **Fehler behoben (Edelstein-Prüfung rekursiv):** `c3GemNative` rief über `canSocket0` wieder `stats` auf, das wieder `c3GemNative` fragte – Endlosschleife, die im Browser still als Stapelüberlauf abgefangen wurde (kostete Zeit), im Release-Export (jsdom) aber abstürzte. Jetzt Schutzwert im Cache vor der Prüfung. Gem-Tests danach unverändert (54 Ablehnungen, Fade Out 15 → 18, Death's Door 6 → 9 usw.).

## Version 0.7 (Build 28, 30.11.2026, 19:47, veröffentlicht als Update)
Alles nach Build 27 bis hier unten ist in Build 28 enthalten (Buff-Stapeln, Edelsteine auf mehr Karten, Guardian's Oath, Arena-Abstimmung, Nightmare-Effekte, Counter-Punch-Ziel, Lagerfeuer-Warten u. a.).
  - **Lich King (Elite):** keine Back Attack mehr. Statt „Soul Spear“ (Back Attack 15) jetzt **„Soul Burst“ – Splash Attack 11** (Nachbarn 50 %). Zyklus: Curse of Ages (Hex 2, Block 9) → Soul Burst (Splash) → Frost Nova (Area 7, Weak 1). Beschreibung: „Curses your decks with Hex and blasts your whole line with death magic.“ Gegnerliste neu erzeugt. Noch nicht veröffentlicht.

## 30.11. spät (nach Build 28)
- **Boss-Ketten stoppen die ganze Karte:** Erreicht ein Treffer eine Kette, macht der Rest derselben Karte (alle weiteren Treffer, auch Mehrtreffer und Folgeeffekte) an diesem Boss keinen Schaden mehr (`C3_ACT` = laufende Karte, `_bsLockAct`). Nach der Karte bekommt der Boss **20 % seiner Max-HP als Block**, bei jeder Kette. Schaden ohne Karte (Gift-Tick usw.) gibt den Block sofort. Getestet (Malgrath 300 HP, Lastcall 4×6): Kette 1 → HP genau 200, Block 60; Kette 2 → HP 100, Block 60 + 51 aus Phase 3; Gift 50 bei 230 HP → 200 HP, Block 60.
- **Malgrath, the Hollow King:** +15 % Schaden und Block (in `rollIntent`, `MVk`). Beispiel Sovereign's Edge 22 → 25, Iron Will 29 → 33 Block.
- **Mirage Djinn tödlicher:** greift jetzt jede Runde an. Sandstorm Curse = Splash 10 + Weak 1 + Brittle 1 + Block 6 (vorher nur Debuffs + Block 8); Mirage Strike Back 18 (13); Sand Blast Area 6×2 (7×1). Werte vor Elite-Faktor ×1,45.
- **Beschwören animiert:** Portal (Ring in Farbe des Beschwörers) am neuen Platz, der Diener steigt von unten heraus (Kopf zuerst, Teil unter dem Boden verborgen), Leiste/Name blenden danach ein, Beschwörer leuchtet kurz, die anderen Gegner gleiten weich zur Seite (FLIP über `offsetLeft`, auch die Verkleinerung bei vielen Gegnern läuft weich). 620 ms + kurze Pause. Video `beschwoerung.mp4`.
- **Mehrtreffer-Überlauf:** Stirbt das Ziel mitten in einer Mehrtreffer-Karte, gehen die restlichen Treffer auf den nächsten lebenden Gegner dahinter, sonst davor (`c3NextTgt`, auch für zufällig gewürfelte Ziele und bei Wiederholungen). Getestet: Mitte stirbt → hinterer bekommt den Rest; letzter stirbt → der davor.
- **Tidecaller-Passiv:** „Damage buffs on you (Might, Star Power …) also boost every Servant hit by 50% of their value (rounded down).“ Umgesetzt in `svHit` (`c3SvBuff`: Might + Star Power, halbiert, abgerundet). Karten, die Dienern Angriff geben (Feed the Beast +5 usw.), wirken weiter voll. Getestet: Diener 10 → Might 4: 12, Might 5: 12, Feed the Beast: 15; Fling 10 Angriff + Might 4: 22.
- **Kosten:** Abyssal Mutation 3 (vorher 2), Abyssal Commander 1 (3), Abyssal Instincts 1 (2).
- **Fling:** im Test nicht nachvollziehbar – Fling 2×/2,5×, Mass Fling 2×/2,5×, mit Auswahlfenster, mit Assassine: Schaden immer Angriff × Faktor (10 → 20/25). Noch offen, in welcher Lage nur 1× ankam.
- **Sandsturm-Affix (Wüste) gilt auch für Diener:** Diener-Treffer laufen immer im Namen ihres Helden (`svHit` setzt `S.actor`), damit können sie wie Helden verfehlen. Test: 10 von 60 Treffern verfehlt.
- **The Sleeping One:** 2× 10 auf ALLE (Upgrade 2× 13) statt 1× 20/25 (`SERVANTS.sleeper.hits = 2`). Schaden-Buffs wirken so doppelt: mit Might 4 (Tidecaller-Passiv +2 pro Treffer) 24 statt 20. Fling zählt beide Treffer (2× Faktor × 2 Treffer = 40). Texte von The Sleeping One, The Awakening (Buff 10/13) und Status angepasst.
- **DoTs an Boss-Ketten:** Erreicht Gift/Brand/Blutung eine Kette, bricht sie (Block 20 % sofort) und jeder weitere DoT-Schaden in dieser Runde bleibt dort stehen. In der nächsten Runde geht es normal bis zur nächsten Kette weiter. Test (210/300 HP, Brand 15 + Gift 30): Runde 1 → 200 HP, 60 Block; Runde 2 → 155 HP.
- **Requiem + Radius-Edelstein:** rettet jetzt so viele Helden, wie der Edelstein Helden erreicht (`S.sgRequiem.left`), Text „The next 2 heroes who would die this round survive …“. Test: Knight und Mage beide mit 1 HP gerettet (vorher nur der erste).

## Version 0.8 (Build 29, 30.11.2026, 23:11, veröffentlicht als Update)
Alles nach Build 28 bis hier unten ist in Build 29 enthalten (Lich King, Boss-Ketten stoppen ganze Karte + 20 % Schild, Hollow King +15 %, Mirage Djinn, Beschwörungs-Animation, Mehrtreffer-Überlauf, Tidecaller-Passiv 50 %, Abyssal-Kosten, Sleeping One 2×10, Sandsturm für Diener, DoTs an Ketten, Requiem + Radius).
- **Release-Skript (30.11. 23:20):** „Update fehlgeschlagen“ direkt nach dem Hochladen kam, weil latest.json und Paket gleichzeitig online gingen: Spiele sahen Version 29, bevor GitHub (raw-CDN, 5 min Cache) das Paket ausliefern konnte; eine dabei zwischengespeicherte 404 hält bis zu 5 Minuten. `release.sh` lädt jetzt zuerst das Paket hoch, wartet, bis es über die raw-Adresse mit richtiger Prüfsumme kommt, und gibt erst dann latest.json frei (zweiter Commit „Update … freigeben“). Das vorige Paket bleibt liegen.
- **Barbar/Berserker-Bizeps neu platziert** (`ev2/barbhair.py`, `krBicep`): vorher saß die Kugel mittig oben am Arm (wirkte wie eine Schulter). Jetzt Mitte des Oberarms zwischen Schulter und Ellbogen, wölbt sich an der Innenseite zum Körper hin, entlang der Armrichtung gedreht; Falte zum Ellbogen, Glanzlinie oben, ab Wutstufe 2 Ader. Größe wächst weiter mit den 4 Stufen; Hautfarbe wie der Arm (färbt sich mit). Rest des Modells unverändert.
- **Berserker-Arme neu gezeichnet (Muskelarme):** Statt Strich-Armen mit aufgesetzten Ellipsen jetzt je Arm ein durchgehender Umriss (`krBicep` → `armGeo`): unter der Schulter beginnend, Bizeps innen und Trizeps außen bis zur Schulter, Ellbogen, kräftiger Unterarm; Umrisslinie wie am Oberkörper, Muskel-Linien, Glanz, ab Wutstufe 2 Adern. Rechter Arm gespiegelt und etwas kürzer. Muskeln wachsen mit den 4 Wutstufen. Rest des Modells unverändert.
- **Golem-Verbündeter (Event) nimmt Block und Heilung an:** als Ziel für „Any hero“-Karten wählbar (Klick und Ziehen, auch wenn nur ein Held lebt; Heilvorschau zeigt ihn), Karten mit Block/Heilung für ALLE Helden erreichen ihn auch. Sein Block verfällt jetzt wie bei Helden zu Rundenbeginn statt beim eigenen Angriff (vorher war gegebener Block vor dem Gegnerzug weg). Test: Evade +6 Block, Lucid Dream +4 HP, Curfew +8 Block, Thread Heal +2 HP, Block bleibt nach seiner Aktion.
- **Arcane Focus zeigt seinen Buff:** neuer Status `arcaneFocus` (Fadenkreuz-Symbol, Zahl = Bonus) in der Statusleiste, Tooltip „your next Attack or Skill gains +X to its main effect“. Wird aus `h.m2.focus` gesetzt (auch mit Edelstein, z. B. Sharp Arcane Focus 4 → 7) und verschwindet, sobald die nächste Attacke/Skill ihn verbraucht. Radius verteilt ihn nicht weiter.
- **Templar-Werte:** Celestial Fortress gibt 3 Thorns pro Block-Gewinn (Upgrade 5; vorher 5/7). Heaven's Wrath 30 Schaden, +3 je 5 Thorns/Block (Upgrade 37, +4; vorher 25/+2, 32/+3). Divine Protection kostet 3 (vorher 4). Judgment of the Divine 26 Schaden (Upgrade 34; vorher 22/30).
- **Eternal Cycle spielt die Spiritkarte wirklich** (gratis, `m2SpiritFx(..., real)` → `playCard` mit Spiritkarte, Ziel wie bisher verteilt; Upgrade-Werte über `c._cyUp`): Wolf-Passiv (+5 gegen Weak), Might, Heil-/Block-Buffs, Spirit Wolf, „Karte gespielt“-Effekte greifen wie beim Ausspielen von Hand. Test (2 Gegner, 4 Auslösungen): Wolf 2 + (2+5) = 9 je Gegner, mit Might 3: 15, Upgrade: 11; Deer mit Deer-Passiv 2× (3+4) = 14 je Held. Avatar of the Wild nutzt weiter die alte Auslösung (läuft nebenher, nicht als Karte).
- **Edelstein-Fenster springt nicht mehr:** Die Begründung unter einer Karte („No Poison or enemy target on this card“) hatte die Kartenbreite vergrößert, dadurch rutschte das ganze Raster. Jetzt fest auf Kartenbreite, feste Höhe für 2 Zeilen (`#gsDeck .gs-wrap .why`). Test: Positionen aller 16 Karten bei jedem Edelstein identisch.
- **Raben-Passiv: echte Karte fliegt an ihren Platz** (`m2RavenCard` neu in `c30/mech.js`): Die gezogene Karte erscheint beim Raben-Geist, wird groß in der Mitte gezeigt (Federn), fliegt dann genau auf ihren Platz in der Hand (Position, Größe und Neigung der Handkarte) und wird dort zur Handkarte. Die Handkarte bleibt bis dahin unsichtbar, auch wenn die Hand neu aufgebaut wird (`C3_RAVEN_HIDE`). Die zweite, unechte „leuchtende Karte“ entfällt. Video `rabe_karte.mp4`.
- **Shop: immer 3 Karten** (vorher zufällig 2–4; `makeShop`, die Zufallszahl wird weiter gezogen, damit Koop/Seeds gleich laufen). Edelsteine weiter 2–4. Test: 400 Shops, alle mit 3 Karten.
- **Avatar of the Wild spielt die Spiritkarte auch wirklich** (wie Eternal Cycle: Wolf-Passiv, Might, Heil-/Block-Buffs, „Karte gespielt“-Effekte). `m2DoPick` ist jetzt async und die Aktion `m2pick` wartet auf die Auslösungen (vorher liefen sie nebenher). Test: Wolf mit Might 3 → 5 Schaden statt 2; Deer mit Deer-Passiv → 7 Heilung statt 3.
- **Element-Kostenform (Blitz/Feuer/Eis) auf nicht spielbaren Karten:** kein grauer Quadrat-Kasten mehr dahinter, die Form selbst wird grau (`.card.unplayable .cost.m2c`).
- **Counter Punch Kartentext gekürzt** (passte nicht mehr): „At 10 Fury: hit the enemy with the most HP for 10 + 10% of your and its Max HP. Fires on its own. +1 Max HP per hit.“
- **Pop Idol: Spotlight startet auf dem vordersten Verbündeten** (Formation, nicht sie selbst, kein Golem) statt auf dem mit den meisten HP. Passiv- und Glossartext angepasst. Test: Formation Mage, Knight, Singer → Spotlight auf Mage.
- **Koop-Desync (Gast sieht nach Rejoin „Defeat“ in Raum 6, Host spielt weiter):** nicht nachgestellt. Test-Werkzeug `/tmp/detrep5.py <seed> <schritte>` spielt einen Run live (Bot, Druide/Barbar/Drunk Master/Stormweaver, wechselnde Räume) und denselben Log als Nachzügler (FASTFWD) nach und vergleicht den Zustand nach jeder Aktion: 3 Seeds, ~1800 Aktionen bis Raum 8, keine Abweichung. Ursache noch offen.
- **Counter Punch mit Flammenschlag:** Der Counter Punch spielt jetzt die Knockout-Angriffsanimation (Feuerkomet, großer Feuerball, Druckwellen, Hit-Stop, Klang `firepunch`) – vorher nur Banner/Ausfallschritt, weil die Animation nur für ausgespielte Karten lief (`h._gxCard` wird im Counter Punch gesetzt). Video `counter_punch.mp4`.
- **Taunt zieht auch Splash:** Ein Splash-Angriff trifft bei Taunt den Provokateur als Hauptziel, Nachbarn 50 % (vorher blieb Splash beim gewürfelten Ziel). Pierce trifft weiter Provokateur + den dahinter. Area bleibt Area. Intent-Tooltip zeigt Splash/Pierce mit dem neuen Ziel. Test: Ziel Mage, Knight tauntet → Splash Knight + Ranger (½).
- **Koop-Desync-Bericht:** Jeder Client merkt sich die letzten 30 Aktionen mit Zustand (`C3_RING`). Erkennt ein Gast eine Abweichung, schickt er seinen Verlauf an den Host (`dsrep`); beide speichern ihn (`localStorage.abyssDesync`), der Host bekommt einen Hinweis. Menü → Players → „Copy sync report“ kopiert den Bericht (Fallback: Textfeld zum Markieren). Getestet mit absichtlich verändertem Gold beim Gast.
- **Djinn-Event „stuck“ nach dem 2. Wunsch:** solo und im Koop (Life → Knowledge → 3. Wunsch, inkl. Klick auf die Knöpfe) nicht nachstellbar; die Abstimmung braucht alle Spieler – war ein Mitspieler aus dem Takt (Defeat-Bildschirm), kann sie nicht abgeschlossen werden.
- **Nightmare-Schädel:** Die Maske über der HP-Leiste (`c3NmMask`) ist wieder weg. Stattdessen ist der ganze Schädel leicht durchsichtig (`opacity:.8` am SVG), bei normalem Nightmare und Reality-Distortion-Nightmare. Video `nightmare_transparent.mp4`.
- **Heilung über Zeit stapelt überall:** Astral Benediction addiert sich (vorher galt nur der höhere Wert → zweites Mal wirkungslos), Sanctified Shield addiert die Obergrenze, Celestial-HoTs (Starlit & Co.) und Regrowth stapelten schon. Regrowth zeigt seine ausstehende Heilung jetzt als Status (`regrowHeal`, Summe aller Regrowths). Test: Starlit 3 → 6, Benediction 5 → 10 %, Sanctified 8 → 16, Regrowth 3 → 6. Hinweis: In Wrath wird ein HoT der Celestial zu Radiant Burn auf einem Gegner (gewollt).
- **Acolyte: Sanity-Karten +33 %:** Moment of Clarity 4 → 5 (Upgrade 7), Restful Trance 5 → 7 (8), Steadfast 7 → 9 (13), Sanity Hold 6 → 8 (11), Regain Control 5 → 7 pro Zug. Harbinger (+5 Sanity bei Kill) unverändert.
- **Weniger Texte:** Counter Punch ohne Banner „Name: Counter Punch!“ und ohne Schwebetext „COUNTER PUNCH!“ (der Flammenschlag zeigt es). Nightmare ohne roten Schwebetext „NIGHTMARE!“ (Schädel zeigt es). Schadenszahlen bleiben.
- **Edelstein-Testbericht 3 umgesetzt (01.12.)** – neue Datei `ev2/c30/tb3.js` (wird nach `ko.js` eingefügt, weil sie `C3H.trap`/`C3_TRAPS` aus `cards.js` braucht; in `mech.js` hätte sie das restliche Skript abgebrochen), R-Patches in `c30.py`:
  - **Vampire** nur noch auf Karten mit eigenem Schaden (Angriffe oder `c3IsDirect`); auf Buffs/„next Attack“/Fallen/Blockkarten: „No own damage on this card“. Murder of Crows heilt weiter (eigener Schaden).
  - **Falsch als „eigener Schaden“ erkannt** (Text „your next attacks deal …“): Shadow Investment, Death Sentence, Divine Rebirth, Drunk Rehab, Hex, Anchor of Will, Headphones, Whetstone (`C3_NOT_DIRECT`). Dadurch geht Poison/Burn/Ice/Lightning bei **Shadow Investment** jetzt auf die 3 verstärkten Angriffe (Test: 3 Angriffe → 9 Poison).
  - **Protection** auf Angriffen: schlicht „Gain X Block“, keine Bedingungswerte mehr (Cleaving Blow, beide Shield Bash, Arena Bloodshed). Aus `GEM_FLEX.blk` entfernt: blockBonus, blk5Bonus, blk8Bonus, blk8Block, dbBlock, healBlk, bhBlk. **Aegis of the Seraphim** bekommt normalen Block statt mehr Debuff-Schutz. **Blazing Heart:** Entscheidung „einmal“ – +X Block zusätzlich, nicht je Gegner.
  - **Corruption-Edelstein auf Black Tide** bei 100: geht auf den ALL-Block → bleibt Flächenangriff (Test: 10×2 an alle → 14×2 an alle).
  - **Thousand Cuts auf Murder of Crows:** Krähen fliegen 2× bzw. 3× (C3H.crows wiederholt `s.repeats`).
  - **Radius auf Piercing:** durchbohrt 1 (Radius 4: 2) weitere Gegner dahinter, Text „Pierces N more enemies behind (half damage)“. Splash-Karten (`atk:'splash'`): Radius kommt zu den beiden Nachbarn dazu. Whispers of R'lyeh ist kein Piercing – Radius macht dort Splash auf 1 Nachbarn (funktionierte schon).
  - **Radius gesperrt, wo er nichts tut** („Nothing to spread“): 262 Karten, gemessen (`/tmp/radscan.py`: jede Karte ohne Schaden mit Radius in zwei Lagen gespielt, 4 Helden, geschaut ob `radiusSpread`/`radiusSpreadEnemy` etwas verteilt): Ziehen/Gold/Energie, schon ALL, Geschenke des Soulforgers, Imprints, Diener, Vow of Protection, Divine Shield, Cleanse-Karten, Heilkarten ohne `heal`-Feld (Hum, Small Note), Karten ohne Ziel (Distraction, Fearless …). Liste `C3_RADIUS_NONE`; Karten mit Grund-Block nie gesperrt.
  - **Infinite** auf Karten mit Kosten 0: „Already costs 0“ (alle 0-Kosten-Karten geprüft).
  - **Fallen + Status-Edelstein:** Poison/Burn/Ice/Lightning/Bleed/Mark/Dream wirken beim Auslösen auf den Gegner (`t.cr` an der Falle, `C3_TRAPS[*].fire` gewrappt), nicht mehr auf den nächsten eigenen Angriff. Text: „When triggered, it also applies 3 Poison.“
  - **Status-Edelsteine gesperrt** auf Karten, deren Schaden nur über Rückschlag/Sonderregel kommt: Blinding Lights, Static Armor, Thorn Armor, Arcane Circuit, Elemental Resonance, Unstable Portal, Riot (Damage-Edelstein geht dort weiter). Ganz ohne Angriffs-Edelsteine: Hex, Anchor of Will, Headphones, Whetstone.
  - Fearless, Anthem, Spirit Wolf, Haters Gonna Hate, Plague Garden geprüft: wirken, wenn ihre Bedingung erfüllt ist (unter 50 % HP, Spirit-Karte, Boo …) – bleiben erlaubt.
  - **Lull:** Gegner, die durch den Treffer einen Nightmare bekommen, verlieren trotzdem Strength (Nightmare während der Karte wird gemerkt). Test: Dream 9 + Dream Shard → Strength 5 → 3.
  - **Holy auf Holy Reversal / Divine Reckoning:** Edelstein-Thorns kommen nach dem Verbrauch („After that: gain X Thorns.“).
  - **Hunter's Mark auf Detonate-Karten:** Edelstein-Marks kommen nach der Detonation („After the Detonation: apply X Mark.“).
  - **Summoning auf Beschwörungskarten:** zählt die Depth vor dem Ausspielen; hat die Karte sie schon verbraucht, kommt der Diener trotzdem (Test: Summon Spawn mit 2 Depth → 2 Diener).
  - Nebenbei: Ladungen von „Any hero“-Verstärkern (Star Blessing & Co.) landeten immer beim Spieler statt beim Ziel (`target` ist ein Objekt, nicht die ID) – korrigiert, ebenso G.O.A.T.-Doppelkopie.
  - Daydream bleibt mit Radius erlaubt: der Status geht messbar auf einen weiteren Helden über.
  - Determinismus-Test (`detrep5.py 11 600`): keine Abweichung.
- **Versionsnummer im Hauptmenü** (01.12.): unten rechts, leicht transparent „Version 0.6.1“ (`.ti-ver`, ohne Build-Nummer – der Spieler sieht die Build-Nummer nie, auch nicht beim Update-Laden: `vlabel` in `boot.gd` fällt nicht mehr auf die Build-Nummer zurück). Kommt aus `window.GAME_VER`, das `release.sh` beim Bauen in `web/index.html` schreibt; im Browser ohne Release steht „Dev build“. `release.sh` bestimmt Build und Anzeige-Version jetzt vor dem Bauen; `version.json` lokal auf Label 0.6 zurückgesetzt → nächstes Update ist 0.6.1.
- **Harbinger of Ruin +25 % Schaden** (01.12.): 25 (Upgrade 31) statt 20/25, Corruption-Stufen unverändert (+2/+2/+2, ab 100 zurück auf die Hand bei Kill).
- **Run speichern & fortsetzen** (01.12., `ev2/c30/save.js`, CSS in `c30.css`):
  - Speichert automatisch nach jeder Aktion (0,7 s verzögert, beim Schließen/Verstecken sofort) das Aktions-Log ab der Start-Aktion in `localStorage.abyssRunSave` (mit Build, Raum, Helden, Datum, Prüfwert `stateHash`). Nur Solo und Host, Gäste speichern nicht. Größe ca. 5–15 KB.
  - Gelöscht bei Niederlage, Sieg-Ende, „Restart“/neuer Lobby-Run (`backToSelection`, `tolobby`). „Quit“ im Menü behält ihn (Text: „Your run is saved. Continue it from the main menu.“).
  - Hauptmenü: goldener Knopf **Continue** mit „Room X · Helden · Datum“, darunter **New Run** (vorher „Play“). Solo/Host bei vorhandenem Spielstand fragt „Start a new run? Your saved run will be lost once the new run starts.“
  - Fortsetzen (`c3ResumeRun`): spielt das Log im Schnelldurchlauf (FASTFWD) nach; währenddessen keine Oberfläche (`refreshUI`/`renderHand` aus, `#stage` versteckt), Knöpfe schicken nichts ab. Danach Prüfwert-Vergleich; weicht er ab (z. B. andere Version), Meldung im Hauptmenü „This save was made with an older version and cannot be continued.“ und der Spielstand wird gelöscht.
  - Koop-Spielstand: Der Host setzt mit allen Helden selbst fort, Freunde lädt er über Menü → Players ein (Hinweis-Toast), Helden wieder zuweisen wie beim Nachjoinen.
  - Ladebildschirm (`#c3Load`): erzeugte SVG-Szene – Schlund mit drehenden Ringen und blinzelndem Auge, Treppe hinab, zwei Säulen mit violetten Feuerschalen, Ketten, Sterne, aufsteigende Funken; Titel „Into the Abyss“, „Returning to room X · Helden“, Spieltipp. Über dem Balken läuft ein kleiner Wanderer mit Laterne (Beine, Wippen, Laterne schwingt, Staub) mit dem Fortschritt zum Portal am Ende und verschwindet darin. Mindestens 2,6 s sichtbar. Video `run_fortsetzen_ladebildschirm.mp4`.
  - Tempo: ca. 2–3 ms pro Aktion (Raum 9 ≈ 340 Aktionen, ganzer Run ≈ 1500 → ca. 5 s).
  - Getestet: Solo (Raum 5 und 9, Neu laden → Continue → gleicher Zustand, Decks, Gold, weiterspielen); Koop aus Lobby gestartet und Koop mit Einladung mitten im Run (Host + Ben → Quit → Continue → Ben und Cara einladen, Helden zuweisen, weiterspielen: alle drei synchron); New-Run-Rückfrage; kaputter/alter Spielstand → Meldung, Spielstand weg.
- **Fokus-Karten neu geregelt + 2 neue Druiden-Karten** (01.12., `ev2/c30/focus.js`):
  - Fokus läuft über Ladungen `h.m2.focusQ = [{v, n, cr}]` (Bonus, Anzahl Karten, Edelstein-Ladung). Die nächste Attacke/Skill mit Schaden, Block oder Heilung bekommt die Summe; reine Zieh-/Energie-Skills verbrauchen nichts.
  - **Debuff-Edelsteine auf Fokus-Karten** (Burn, Poison, Ice, Lightning …) hängen am Fokus: Verstärkt er eine Attacke, wendet sie den Status pro Treffer an; geht er in Block/Heilung, verfällt die Ladung (vorher wartete sie auf den nächsten Angriff). Text: „If it boosts an Attack, that Attack also applies 3 Burn per hit.“ bzw. „Each Attack it boosts …“. Damage-Edelstein erhöht den Fokuswert (wirkt also auch auf Block/Heilung).
  - **Grove Attunement** (Druide, Rare, 1 Energie, Skill): ALLE Helden – nächste Attacke oder Skill +5 (Upgrade +7). Wirkt auch für Nicht-Magier (bekommen kurz ein `m2`, wird bei Kampfbeginn gelöscht).
  - **Primal Focus** (Druide, Epic, 1 Energie, Self only): die nächsten 2 Attacken/Skills je +8 (Upgrade +10). Statustooltip nennt die zweite Ladung.
  - Eigene Kartenbilder (Hain mit wachem Auge / Geweih mit glühendem Auge). Radius auf beiden gesperrt, Vampire gesperrt (kein eigener Schaden).
  - Getestet (`/tmp/focus_t.py`): Arcane Focus +4 auf Angriff; + Burn → Block +4, danach kein Burn; + Burn → Angriff +4 und 3 Burn; Attunement: Knight-Block 10 → 20 (mit Thornwarden-Passiv), Mage-Angriff +5, mit Poison: Knight-Angriff 3 Poison, Mage-Block verliert die Ladung; Primal + Burn: Block +8, Angriff +8 mit Burn, 3. Karte ohne Bonus; Primal + Damage-Edelstein 8 → 11; Arcane Focus + Primal stapeln (12, dann 8); Zieh-Skill verbraucht nichts. Spielstand-Test danach unverändert.
- **Merkposten (Nutzer, 01.12., noch nicht umsetzen):** Buff-Karten und Buff-Effekte klarer unterscheiden – Idee: Buff-Karten heißen „Power“-Karten, Status-Stapel bleiben „Buffs“.
- **Power-Karten & Wind-Up** (01.12., Regel 22): Kartentyp-Zeile zeigt POWER; Glossar „Might“ und „Vanish“ sprechen von Power-Karten; Refrain „non-Power card“; Melody-Stance Drive bezieht sich auf Buffs: „Your cards that give buffs cost 1 less (min 1)“ (Karte, Status, Glossar, Melodie-Anzeige; Wirkung unverändert: Power-Karten und Skills mit `sgCat:'buff'`). Status „Power“ → „Wind-Up“ in allen Karten (KO, Pep Talk, Shout-Out, Crescendo, Eldritch Restraint …), Status-Tooltip, Glossar, Hover-Keyword, Schadens-Aufschlüsselung und Drunk-Master-/KO-Auswahl. Fury-Glossar aktualisiert (Counter Punch bei 10). Edelsteine geprüft: Spirit Wolf Damage/Poison, Anthem Infinite, Blood Rage Lightning, Haters Poison weiter erlaubt, Anthem Radius weiter „Already buffs ALL“. Spielstand- und Fokus-Tests danach unverändert.
- **Strength** (01.12.): Glossar und Status-Tooltip ergänzt: „It lasts until the end of the fight.“
- **Strength für alle, Might neu vergeben** (01.12. nachmittags, Ende von `c30.py`):
  - Der Helden-Buff „Might“ (+X Schaden pro Treffer, bis Kampfende) ist jetzt **Strength** – derselbe Buff wie bei Gegnern. Code: Status-Schlüssel `'might'` → `'strength'`, `.might` → `.strength` (Treffer, Knockout Punch, Tidecaller-Diener, Afterparty, Singer-Treffer, Edelstein-Ladungen, Radius usw.), doppelte Zählung im Treffer entfernt (`krHit`, `sgStrike`). `STATUS.might` und der Glossar-Eintrag „Might (Buff)“ sind weg; die Erklärung der Power-Karten steht jetzt im eigenen Glossar-Eintrag „Power cards“.
  - Der Brawler-Status „Power“/„Wind-Up“ (intern weiter `power`) heißt jetzt **Might**: „+4 damage per stack on the next hit, then it is used up“ – nur der erste Treffer einer Karte.
  - Texte überall angepasst (Karten, Glossar, Hover, Tooltips, Schadens-Aufschlüsselung, Auswahlfenster), z. B. Anthem „ALL heroes gain 1 Strength“, Quick Jab „Gain 1 Might“, Feature „Double the hero's Strength and Might“.
  - Getestet: Strength 2 auf 12×3 → +6 (alle Treffer), Might 2 → +8 nur erster Treffer, Bottomless Gourd gibt Strength 2, Damage-Edelstein auf Strength-Power-Karten 2 → 5; Spielstand-, Fokus- und Determinismus-Test unverändert. Alte Spielstände aus der Zeit davor laufen evtl. nicht mehr (Meldung „older version“).
- **Counterattack** (Gladiator, 01.12.): 2 Energie, 10 Schaden, mit Block +8 (Upgrade 14 / +10). **Sponsor's Favor**: 10 Gold statt 15.
- **HP-Schwellen beim Drübermausen** (01.12., `ev2/c30/hpthr.js`, CSS in `c30.css`): Karten mit „Below X% HP“, „If the target/enemy is below X% HP“, „any hero / ALL heroes below …“, „HP thresholds …“, „drop to X% HP“ zeigen beim Drübermausen und Ziehen an den passenden HP-Leisten eine Markierung (eigene Leiste, Gegner, alle Helden bzw. Ziel-Helden bei „Any hero“-Karten). Erkennung über den Kartentext (inkl. Edelstein-Zeilen), gilt automatisch für neue Karten. Aussehen: leuchtende Linie, die aufwächst, mit Edelstein-Kappen oben/unten, Lichtschein, durchlaufender Schimmer, darunter ein Etikett mit Herz (Helden) bzw. Totenkopf (Gegner) und „50%“. Gold = noch nicht erfüllt, Grün = erfüllt (pulsiert). Liegen zwei Schwellen nah beieinander, weichen die Etiketten zur Seite aus. Bild/Video `hp_schwellen.png/.mp4`.
- **Koop: getrennte Mitspieler** verschwinden aus Menü → Players, ihre Helden gehen an den Host zurück (getestet mit simuliertem Verbindungsabbruch).
- **Gegner-Skalierung** (01.12.): Normale Gegner wachsen pro Raum nur noch wie Elites (`roomMult`: +6 % pro Raum bis Raum 15, danach +3 %; vorher +8 % / +3,5 %). Wirkt auf HP, Schaden, Block und Heilung. Raum 10: 1,54 statt 1,72; Raum 20: 1,99 statt 2,30; Raum 40: 2,59 statt 3,00. Elites und Bosse unverändert.
- **Value-Edelstein statt Damage-Edelstein** (01.12., `ev2/c30/value.js`; interner Typ bleibt `damage`): Name „Value“ (Kartenname-Zusatz „Potent“), gleiche Werte (+Stufe, Fleeting doppelt, Angriffe mit einem Treffer doppelt beim Schaden). Erhöht jeden Schadens-, Block- und Heilwert der Karte: Angriff+Block beide (Boxing Strike 7/7 → 13/10), Block-Karten (Shield of Faith 8 → 11), Heilkarten (`heal`, `healAll`, Singer `sgHeal`), Power-Karten mit Block/Strength (Nice Suit Fortify 5 → 8, Bottomless Gourd +2 → +5), Fokus (4 → 7). Passt jetzt auf 565 von 1007 Karten; ohne Werte: „No Damage, Block or Heal on this card“.
- **Edelstein-Audit „nur mit Wirkung“** (01.12.): jede Karte × jeder allgemeine Edelstein geprüft (Kartentext mit/ohne Edelstein). Behoben: Radius auf Front-/Back-Angriffen traf Nachbarn mit vollem Schaden ohne Text → jetzt halber Schaden (wie Splash) + „Also hits N nearby enemies (half damage)“ (38 Karten, z. B. Assassinate, Axe Cleave); Flüche (Hex) nehmen keine Edelsteine; Lightning nicht auf Elemental Fusion. Vampire auf Karten ohne eigenen Schaden (Gruppen-Buffs usw.) war schon seit Testbericht 3 gesperrt.

## 01.12. – Gladiator: Duel + 10 Karten (`ev2/c30/duel.js`)
- **Duel n** (Debuff nur auf dem Gegner, kein Buff am Gladiator): Der Gegner richtet jeden Einzelziel-Angriff (normal/Front/Back/Splash/Pierce) auf den Gladiator, egal wo er steht; Flächenangriffe bleiben. Angriffe des Gladiators auf ihn: +n Schaden pro Treffer (bei Einzeltreffern NICHT verdoppelt). Ein Duel pro Gladiator, ein neues ersetzt das alte. Nicht cleansebar (wird wiederhergestellt). Endet mit dem Tod des Gegners.
- Anzeige: drehende gekreuzte Schwerter mit Glow links neben der HP-Leiste des Gegners (`.c3duelb`, rot bei Sudden Death) + Debuff-Icon mit Tooltip.
- Karten: Throw the Gauntlet (Duel 2 + 5 Block), Lunge (7, +1 Karte gegen Duel-Gegner), Feint (8 Block, Crit nach Angriff des Duel-Gegners), Press the Advantage (6×2, jeder Treffer Duel +1), Single Combat (Duel 4, andere Gegner −25 %), To the Death (Power: Sieg → +1 Energie, Karte, neues Duel), Coup de Grâce (22, Duel ×3), Thumbs Down (exhaust, tötet Duel-Gegner unter 25 %/35 % HP, Boss nimmt Schaden, +15 Gold nur bei Erfolg), Undefeated (Power: Sieg → Strength + Block), Sudden Death (Duel 5, Crits, nimmt +25 %, exhaust).
- Hinweis: Die KO-Karte „Feint“ heißt gleich wie die neue Gladiator-Karte.

## 01.12. – Bottomless Gourd
- Jetzt „Gain 2 Strength.“ (Foil 3, Upgrade Kosten 2). Strength-Power-Karten (Anthem, Bottomless Gourd) nehmen keinen Value-Gem und keine Status-Gems mehr (`GEM_FLEX.dmg.buffs` ohne strength).

## 01.12. abends – Formation, Knockout, Melody-Umbau, kein „Once per fight“ mehr
- **Aufstellung:** Bei weniger als 4 Helden stehen sie auf den vorderen Plätzen (nahe den Gegnern), nicht mehr hinten (`#playerSide` feste Breite, `justify-content:safe flex-end` in `c30.css`).
- **Knockout Champion** (`c30/ko.js`, `c30/kopv.js`):
  - Fury stapelt über 10; jeder Counter Punch verbraucht 10, der Rest bleibt (Overcharge verbraucht weiter alles für +10 %/Fury). FURY FURY FURY gibt immer Fury.
  - Again, Quick Jab, Double, No Triple: „Your next Counter Punch is repeated 1 (2) more time(s) with its original damage.“ Der eigentliche Schlag wird mit allen Buffs berechnet (Might, Strength, Mark …), die Wiederholungen nutzen genau diese Werte; stirbt das Ziel, gehen sie an den nächsten Gegner (`c3NextTgt`). Jeder Treffer zählt fürs Passiv (+1 Max HP).
  - Schadensvorschau: Beim Ziehen einer Karte feuert in der Vorschau auch ein anstehender Counter Punch (Chip mit Faust, Tooltip „includes your Counter Punch“). Steht er an (Fury ≥ 10), zeigt das Ziel dauerhaft seinen finalen Schaden (Faust-Chip, Totenkopf wenn tödlich; `c3SimPunch` auf einer Kopie des Zustands).
  - Test: 15 Fury → 1 Schlag, 5 bleiben; Again + Might 2 → 54 + 54 (Vorschau 108 = echt 108); Ziel mit 20 HP stirbt beim ersten Treffer → 2 Wiederholungen à 46 auf den nächsten Gegner.
- **Melody neu** (`c30/melody.js`, CSS in `c30.css`):
  - **Melodie-Leiste** direkt über ihrer HP-Leiste: zeigt die aktive Melodie mit Namen (Melancholy tiefes Mittelblau, Drive mattes helles Rot, Lament helles Grün), sonst „Choose Melody“ (pulsiert). Klick (oder Taste M) öffnet die Auswahl (Tasten 1–3, Esc). Aktion `{t:'sgmel', h, m}` (geloggt). Jede Runde eine Melodie (Polyphony: eine mehr pro Kopie), gilt bis zum Start ihres nächsten Zuges.
  - Wirkung beim Wählen: **Melancholy** – jeder Held verliert 1 zufälligen Debuff-Stapel; Cleanse- und Debuff-Karten −1. **Drive** – ALLE Helden +1 Might; Power-Karten und Karten, die Buffs geben, −1. **Lament** – ALLE Helden 4 Block; Heil- und Block-Karten −1. Kosten nie unter 1. Alte Dauereffekte (Debuff pro Verbündeten-Karte, +1 Buff-Stapel, Heilbonus) entfernt.
  - **Fortissimo** (neu, Epic, Power, 3 Cheer): Melodie-Wirkungen verdoppelt; Upgrade: Initiate. Stapelt mit Favourite Song (×2 × (1 + Kopien)); Kostensenkung bleibt 1.
  - **Favourite Song:** die Melodie spielt jede Runde von selbst (Wirkung doppelt).
  - **Cue** ersetzt Change Melody: jede Runde zusätzlich auf die Hand, 0 Cheer, ein Verbündeter +1 Energie, kein Edelstein.
  - **Refrain:** die nächste Karte wird zusätzlich mit 50 % ihrer Werte gespielt (Status „Refrain“ mit Symbol; Upgrade kostet 1).
  - **Headphones:** Heilkarten werden Angriffe (Typ Attack, Ziel Gegner), Schaden = Heilung +50 % (Hum 4 → 6, Backing Vocals 6 an ALLE, Sonata 45/30/15).
  - **Requiem:** Ziel ein beliebiger Held; stirbt er in dieser Runde, überlebt er mit 1 HP und heilt 15 (Upgrade 25). Status „Requiem“ am Helden (Radius verteilt ihn).
  - **Sonata:** kann mehrfach im Deck sein, hat Vanish (keine gemeinsame Sperre mehr).
  - Glossar (Melody, Melancholy, Drive, Lament, Cue, Fortissimo, Refrain), Passiv und Beschreibung angepasst; Bot wählt Melodien.
- **„Once per fight“ entfernt** (`c30.py` Ende): Karten mit Vanish zeigen das Vanish-Keyword (Hover). Fleeting-Edelsteine „card gains Vanish“, Thousand Cuts „Vanish“, Rune-Edelstein pro Karte („first time this card is played each fight“), Legends Never Die „The first time you would die“, Glossar Power cards/Fleeting/Awakening, Karte entfernen „Only one card after each fight“.
- **Hinweis Build:** Die Umbenennung Power→Might/Might→Strength in `c30.py` läuft über das ganze HTML – in neuen c30-Dateien „Power“/„Might“ in Texten als `Power`/`Might` schreiben, wenn das Wort so bleiben soll.

## Version 0.6.1 (Build 30, 01.12.2026, 17:50, veröffentlicht als Update)
Alles nach Build 29 bis hier ist in Build 30 enthalten (Testbericht 3, Run speichern, Fokus-Karten, Power/Strength/Might, HP-Schwellen, Value-Gem, Gladiator-Duel, Knockout-Umbau, Melody-Umbau, kein „Once per fight“, eindeutige Kartennamen u. a.).
