# Offene Punkte (Stand 20.12.2026)

Diese Liste ist der Einstieg für die nächste Sitzung. Erledigtes streichen, Neues ergänzen.

## Kartenanimationen: Maßstab und zweiter Durchgang (Nutzer 23.12.)
- Wörtlich: "Thornwarden Kartenanimation sind mega. Für mich eine 5/5 - nach diesem maßstab alle anderen Animationen nochmal prüfen, alles was unter 4,5 ist nochmal neu animieren an Kartenanimationen (für alle anderen Klassen) - erst, wenn du mit dem ersten Durchgang bei allen durch bist. So hochwertig sollen aber alle sein!"
- Erster Durchgang: alle Klassen, jede Karte mindestens 4,7, einbauen, Video je Klasse.
- Danach zweiter Durchgang: jede Karte aller anderen Klassen neben den Thornwarden-Karten gleicher Seltenheit ansehen und neu benoten (nicht vom selben Agenten, der sie gezeichnet hat). Auch die älteren eigenen Animationen (`CANIM.old`, `card()`-Einträge) mitprüfen. Unter 4,5 neu animieren.

## Auftrag nach den Heldenmodellen (Nutzer 23.12.)
- Wörtlich: "Wenn du alle Charakter Avatare fertig hast, überarbeite nochmal alle Angriffsanimationen vom Spieler und von den Gegnern. Sie sollen alle mindestens mit 4,7 von 5 bewertet sein, so oft animierst du sie neu. Wie lange du dafür brauchst ist egal, aber du musst es erreichen."
- Umfang: alle Subklassen (`ATK_DEFS`/`ATK_FX`, je Einzel/Multi/Area/Pierce) mit den neuen Heldenmodellen (Angriffspose des Körpers + Effekt), alle normalen Gegner, Elites, Event-Gegner und Bosse (`EATK`). Zuerst Bestand als Video sichten und benoten, dann klassen- bzw. biomweise neu.
- Regeln: 1b, 1c, 1d, 1e (nichts clippt, Schichten gegenchecken, Gehaltenes liegt in der Hand), Lichtkanten dezent, nur transform/opacity, Tempo nicht länger als bisher, Prüfung in 1/30-s-Schritten, vor dem Einbau als Video zeigen.

## Entscheidungen des Nutzers 20.12.
- Exe Fenstermodus: Titelleiste klappt (bestätigt), erledigt.
- Drunk-Master-Gifts mit zufälligen Zielen: gewollt, das Passiv sagt, dass alle Treffer zufällig treffen. Kein Text nötig.
- Übergänge v3: freigegeben, Einbau läuft.
- Alte Gegner-SVGs, die nicht mehr vorkommen: löschen (läuft). Alte Soulbinder-Gifts (giftsteel … giftfame): löschen (läuft). Spirit-Karten sp_* bleiben (generiert, Upgrade gleich normal ist ok).
- Balance-Sim neu: immer 4er-Teams mit 1 Tank + 1 Healer, Support (z. B. Melody) nach Heilung/Überleben bewerten (läuft).
- Ruckeln, Schadensvorschau-Rest, Koop live: testen und beheben (läuft).
- Tutorial Kampf 2: schwerer (3 Runden, Blocken nötig), HP-Untergrenze 1 statt HP-Sprung, Blasen ohne Überdeckung (läuft).
- Geister neu zeichnen (simpel, clean), Entwurf zur Freigabe läuft. Soul Aegis + Radius: „Also grants the Block to adjacent heroes“ (Einbau läuft). db2_endless Foil 150 % ist gewollt. Soulbinder-Subklassen und Knockout sind spielbar, nichts gesperrt.

## Wartet auf Freigabe/Entscheidung des Nutzers
- **Gegner-Grafiken (Punkt 6):** eingebaut und mit 0.9.11 veröffentlicht (19.12.). Offen: Geister (Moaning Wraith, Banshee, Phantom Shade) bewusst behalten? ~28 alte unerreichbare Gegner-SVGs löschen?
- **Balance (Punkt 7):** Bericht `docs/nachtschicht/7_bericht.md`, Grafik `7_siegquote.png`. 8 Wertvorschläge als Hypothesen, nichts geändert. Auffällig: Melody solo 0 Schaden (Designpunkt), Tidecaller/Executioner/Diss Rapper/Deathbringer/Pop Idol schwach, Thornwarden/Drunk Master stark; Boss 1 tötet 55 % der Bot-Läufe. Größerer Lauf (866 Läufe) liegt auf dem PC des Nutzers: `C:\Users\PS\Documents\into-the-abyss-sim` (start.bat, Ergebnisse in `out\`, Fortschritt `status.json`).
- **Tutorial (Punkt 8):** gebaut, aber `TUT_ENABLED = false` bis zur Freigabe. Plan: `docs/projekt/tutorial-plan.md` (bzw. `tools/tutorial_plan.md`), offene Fragen 1–5 dort am Ende.
- **Übergänge (Version 3, nur sanfte Blende):** Entwurf in `docs/entwuerfe/uebergaenge_v3/` (transitions.js/.css, Bilder), Nutzer hat noch nicht freigegeben.
- **Karten-Fragen aus dem Kartenaudit (Punkt 4, `docs/nachtschicht/4_bericht.md`):** sf_soulaegis (Radius) und cw_guardiannetwork (Protection) – Gem sperren oder Textzeile? Drunkmaster-Gifts „Deal 2 damage 3 times“ verteilen auf mehrere Gegner ohne Text. Alte Gifts (giftsong, giftfury …) haben Upgrade = normal (nicht upgradebar?). db2_endless Foil 150 % gewollt?
- **Release:** 0.9.1 (Build 68) am 19.12. veröffentlicht. Release immer aus `/home/claude/abyss` starten (siehe SETUP_WINDOWS.md), mit `NODE_PATH=/home/claude/dev/tools/node_modules`.

## Noch zu erledigen (technisch)
- **Ruckeln mit 4 Helden (Punkt 2) Rest:** Bosse + Ommathra-Finale nicht gemessen (Ommathra startet im Messskript nicht, eigener Startweg nötig). Bekannte Posten: soulHud baut bei jedem renderHand neu auf, renderHand läuft 3× je gespielter Karte, Layout-Lesungen in AX.box und fitEnemySide. Messwerkzeug: `docs/nachtschicht/2_bericht.md`.
- **Schadensvorschau (Punkt 3) Rest:** Flüche/Hex auf der Hand, HP-Lock/Undying, Event-Gegner, andere Raumstufen, Vorschau des eigenen Kartenschadens nicht geprüft. Audit-Werkzeug `tests/incaudit/` (Aufruf in der ersten Zeile von drv.py). Malgrath-Execution-Plakette zeigt die anstehende Haste-Verurteilung noch nicht.
- **Exe Fenstermodus:** Titelleisten-Fix mit 0.9.12 (Build 71) veröffentlicht, Nutzer-Bestätigung ausstehend.
- Koop-Bedienung (Punkt 5) nur im Solo mit 4 Helden getestet, Koop nicht live.

## Hinweise für die Arbeit in Claude Code (PC)
- Projekt-Doks liegen jetzt auch im Repo: `docs/projekt/` (gegnerliste, events-uebersicht, buffs-mehrfach, nightmare-affixe, tutorial-plan). Änderungsverlauf: `arbeitsregeln-und-stand.md` im Repo-Wurzelordner. Bei Regel 10/15 diese Dateien pflegen.
- Nachtschicht-Berichte und Bilder: `docs/nachtschicht/`.
- Einrichtung unter Windows: `SETUP_WINDOWS.md`, erste Nachricht an Claude Code: `docs/start-claude-code.md`.
- Karten als Bild: `tools/render_card.py`.

## Tutorial (pausiert 19.12.)
- Fertig: Ebene 1 in `ev2/c30/tutorial.js` (letztes Modul in c30.py), `TUT_ENABLED = false`, Test mit `window.TUT_FORCE = true`, Testskript /tmp/night/8/t4.py (ggf. nach tests/ kopieren).
- Fehlt: Ebene 2 (Tipps, Option Tips/Reset tips), Ebene 3 (Subklassen-Intros, Dreamweaver-Text mit 19.12.-Korrektur), Tempo 1.5x/2x und 1920x1080 testen, Freigabe + Plan-Fragen 1-5.
- Weiter: Plan docs/projekt/tutorial-plan.md; Bericht /tmp/night/8_bericht.md.

## Neue Heldenmodelle (Nutzer 22.12., nach dem Bilder-Rundumschlag)
- Zu jedem Charaktermodell (alle Subklassen, dazu jede Formwechsel-Gestalt, z. B. Acolyte und Celestial Mage) ein sehr hochwertiges, zum Spiel passendes neues Modell entwerfen; Grundidee des Designs bleibt gleich.
- Je Modell 2-3 passende Ruhe-Animationen (gute alte duerfen uebernommen werden) und eine Todesanimation. Bewegungen anatomisch korrekt (kein loser Arm).
- So oft neu machen, bis alle mindestens 4,7/5 haben. Erst zeigen, **nichts ersetzen bis zum Ok des Nutzers**.
- **Druide:** dabei auch die 5 Tierspirits neu zeichnen (passend zum Druidenmodell, gut erkennbar, deutlich huebscher, leicht animiert, mind. 4,7/5). Dem Nutzer in derselben Nachricht wie den Druiden zeigen, Einbau erst nach Ok.
- **Stand 23.12.:** Stil von Thornwarden und Acolyte gefaellt dem Nutzer ("super"), alle anderen in derselben Qualitaet. Thornwarden: Clip "Hammer schultern" gefaellt ihm nicht, durch einen anderen ersetzen. Entwuerfe und Regeln: `ev2/c30/hero_rev/` (README.md), nicht eingehaengt.
- **Rueckmeldung 23.12.:** Plaguedoctor super. Thief gut, aber Muenze soll in der Hand liegen und nur beim Schnippen hochfliegen. Nightblade super, aber Dolche duerfen nie durch den Arm clippen (gilt fuer alle Helden: Waffe klar vor oder hinter dem Arm).

## Lichteffekte (vom Nutzer 22.12. beauftragt, in Arbeit: `ev2/c30/lightfx.js`, Einstellung Off/Low/High)
- Idee: sichtbare Lichtquellen (Sonne stark, Mond/Feuer/Fackeln/Kristalle schwaecher) beleuchten Szene und Figuren. Empfehlung: 2D-Lichtebene im Spiel statt Blender; zuerst ein Probe-Video (Ruinenbogen mit Sonne, Zwergentor mit Feuerschalen).

## Veraltete Grafiken abarbeiten (vom Nutzer 24.12. beauftragt)
- Auftrag: alles aus der Bestandsaufnahme der Reihe nach, jedes Teil **mindestens 4,8**, immer mit Vorher-Nachher-Bild oder Video zeigen. Laden, Lagerfeuer und Bildschirme vor dem Einbau zeigen, den Rest direkt einbauen und zeigen.
- Liste mit Noten: `/home/claude/uebergabe/veraltet.md`, Bilder in `bilder/pruefung/veraltet/`.
- Laeuft: Laden, Lagerfeuer, Symbole (Affixe, Klassen, Passive, alte Statussymbole), 60 Debuff-Effekte.
- Danach: Flutter der Blood Bat, Ausweichen/Verfehlen, Buffs, Heilung, Block, Schwebetexte; Runden-Banner, Boss-Intro, Phasenwechsel, Beschwoerung, Affix-Ausloesung, Vanish/Banish/erzeugte Karten; Statistik, Edelstein-Bildschirm, Aufwerten, Heldenwahl, Lobby, Tutorial-Dialog, Rangliste, Sieg/Niederlage; Edelsteine, Menue- und Talentsymbole, Achievement-Hinweis.
- Noch nicht angesehen: Truhe, Ladebildschirm, Rangliste mit Eintraegen, Boss-Abstimmung ausser Wald, Todes- und Ruheanimationen der Helden, Treffzeit von Druid Raven/Spider.
- Counter Punch (Knockout): Stufen unter 40, ab 40, 80 und 140 auf **4,9** mit spuerbar steigender Wucht; die Stufe ab 200 ist gut und bleibt.

## Gesammelt für den nächsten Changelog (nach 0.9.41, noch nicht veröffentlicht)
- **General:** Character-Skins-Menü; Gems passen immer zum Deck; Gem-Chancen und Shop-Garantie; Keen-Eye-Animation; Zug wieder öffnen; Wegwahl für alle gleichzeitig; Gamble zeigt nur Werte, die fallen können, und ist gesperrt, wo kein Wurf etwas ändert.
- **General, Achievements:** Je Subklasse fünf Klassen-Erfolge: das Profil-Icon gibt es schon für einen Sieg auf Hard, neu sind ein Sieg auf Nightmare und ein versteckter Erfolg (nur Nightmare), beide mit Skin. Ein Klick auf einen Erfolg zeigt die Belohnung in Bewegung. Skins mit mehreren Formen wechseln in der Vorschau alle 10 Sekunden.
- **General, Achievements:** Einheitliche Rahmen um die Symbole, die Seltenheit folgt den XP (`ev2/c30/ach_ring.js`).
- **Knockout Champion (01.01.2027, Nutzer):** Showboat Rare (vorher Uncommon), kostet 3 (2); Quick Jab kostet 3 (2); Roaring Crowd kostet 3 (2); Granite Chin kostet 4 (3), verbessert 3 (2); Battle Tactics Legendary (vorher Rare).
- **Soulbinder (alle drei):** Thousand Cuts wiederholt die ganze Karte; Blood Pact, Opener, Gamble und Protection zeigen die echten Werte; Etching auf Keen Sight und Perfect Etching erst ab Legendary; Resonance nicht mehr auf Unspool.
- Weitere Änderungen seit 0.9.41: `git log` ab „Release 0.9.41“.

## Klassen-Erfolge: vor dem nächsten Release nötig (01.01.2027)
- Skins je Subklasse für `nmw_` und `nmh_` hat der Nutzer am 02.01. gewählt (Tabelle in `docs/projekt/klassen-erfolge-versteckt.md`). Die Skins-Sitzung trägt sie in `ev2/c30/skins_list.js` ein; danach Belohnungstext und Belohnungskasten prüfen.
- Die Bedingungen der 24 versteckten Erfolge sind seit 02.01. eingebaut: `docs/projekt/klassen-erfolge-versteckt.md`. Für den Changelog außerdem: Cover-Schüsse zählen in der Schadensstatistik jetzt für den Deadeye. „In the Flow“ (Elemental Mage) zählte beim Rundenwechsel einen Zug zu viel und braucht jetzt wirklich 3 Züge.
