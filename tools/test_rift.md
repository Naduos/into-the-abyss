# Testbericht Rift Architect (03.12.2026)

Build `dev` nach Fixes, Tests auf `/tmp/rft/g.html`, Skripte `/tmp/rft/t*.py`.

## Zusammenfassung
- Einzelfälle mit Sollwert: 196, davon OK: 196 (nach den Fixes unten).
- Runen-Eignung: 2560 Paare Karte x Variante x Rune (ra_*, ar_*), 1052 erlaubt, davon 0 ohne Textänderung und 0 ohne violette Markierung; 232 wegen Textplatz gesperrt.
- Messung im echten Kampf: 820 erlaubte ra_*-Paare (alle 4 Varianten) einzeln gespielt, jedes mit messbar anderem Ergebnis als ohne Rune (Rohdaten `/tmp/rft/mB*.json`).
- Gem-Matrix: 3456 Karte x Gem x Stufe, 0 Gems ohne Wirkung (nur Infinite/Foil-Gem zeigen keinen Text, Stats ändern sich).
- Koop: `tests/evcoop2.py` 16 x SAME, 0 DIFF; eigener 2-Client-Test (Relay an Gast-Held, Wormhole, Rune Forge, Rundenwechsel) alle SAME.
- Sim: Bot in `tools/sim_bot.js`; solo 3 Läufe (Seeds 101-103) ohne Fehler/Hänger, Ø Raum 6,7 (Support-Klasse, Solo bewusst schwach); Vierer-Sim (Seed 201, mit Rift): 702 Schritte bis Raum 6, keine Fehler/Hänger, Zeitgrenze 900 s bei Serverlast erreicht (zu wenig Läufe für Balance-Aussage, Job-Datei und Auswertung mit `tools/analyze.py` wiederholbar).
- Statussymbole: `tests/stfit_measure.py`: 658 Symbole, 0 über dem Rahmen.

## Gefundene und behobene Fehler
1. Glyph Barrage mit Rune traf 4-mal statt 3-mal (Treffer doppelt addiert) und Text zeigte "hits 4 times". Behoben (`rift_cards.js`).
2. Rune-Gem (`runegem`) schmiedete nie eine Rune (die Karte zählte sich selbst als Runen-erzeugend). Behoben (`rfMakesBase`); Rune-Gem auf Forge/Chalk-Karten gesperrt.
3. Shelter auf Bound Arrow relayte den neuen Block (Nutzerregel: nur Might). Behoben (`rfVals`).
4. Time Fold fehlte bei Selbstkarten (Solo mit eigenem Portal kam nie an). Behoben (`rfRelayRun`).
5. Anchor Point + Passage zählte doppelt (4 + 8). Passage dort gesperrt, Keystone/Beacon relayen Anchor Point nicht.
6. Focus auf Crystal Storm änderte den Text nicht (Zufallsziel verschwand ohne Hinweis). Text "to one target" violett.
7. Wormhole zeigte "Any hero" statt "Other hero". Korrigiert.
8. Anomalie-Event konnte Rune Forge verwandeln, Opfer-Event konnte sie ziehen. Beides gesperrt.
9. Alte Runen (marking usw.) wurden beim Laden auf eine wirkungslose Rune abgebildet. Migration wählt jetzt eine passende Common-Rune oder legt sie in den Beutel.
10. Texte: Impact/Hindrance/Valor-Zeilen gekürzt, Chalk Rune gekürzt (Text lief in die Raute); Runen mit Textzeile nur erlaubt, wenn der Text noch passt (Grenze 105 Zeichen, Grund "No room on this card"); Schrift schrumpft schrittweise, wenn der Text die Raute erreicht.
11. Epic-Runen (Twinning) erst ab Akt 2 (Nutzerentscheidung): Forge/Chalk/Second Forge/Grand Design; getestet 0 von 3600 Würfen in Akt 1, ca. 4,8 % in Akt 2.

## Hinweise (keine Fehler)
- Mage/Ranger-Block weicht um das Klassenpassiv ab (Relay 5 -> 6 beim Mage, Ranger +1); Erwartungswerte entsprechend.
- Mercy Gate Stufe 1 existiert nie (minTier 2).
- Solo-Rift ist schwach (Ø Raum 6,7); Koop-Balance siehe Vierer-Sim.

## Relay / Portal / Time Fold / Passage / Keystone / Beacon / Horizon / Anchor / Phase (tA)

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Crystal Ward Relay 1 Verbuendeter (Block) | {'ranger': 5, 'knight': 5, 'mage': 0, 'assassin': 0} | {'ranger': 5, 'knight': 5, 'mage': 0, 'assassin': 0} | OK |
|   Portal-Verbrauch | {'knight': 1, 'mage': 0, 'assassin': 0} | {'knight': 1, 'mage': 0, 'assassin': 0} | OK |
| Crystal Ward Relay 2 Verbuendete (Block) | {'ranger': 5, 'knight': 5, 'mage': 6, 'assassin': 0} | {'ranger': 5, 'knight': 5, 'mage': 6, 'assassin': 0} | OK |
|   Portal-Verbrauch | {'knight': 1, 'mage': 0, 'assassin': 0} | {'knight': 1, 'mage': 0, 'assassin': 0} | OK |
| Crystal Ward Relay 3 Verbuendete (Block) | {'ranger': 5, 'knight': 5, 'mage': 6, 'assassin': 5} | {'ranger': 5, 'knight': 5, 'mage': 6, 'assassin': 5} | OK |
|   Portal-Verbrauch | {'knight': 0, 'mage': 0, 'assassin': 0} | {'knight': 0, 'mage': 0, 'assassin': 0} | OK |
| Crystal Ward ohne Portal: kein Relay, kein Fold | {'k': 0, 'm': 0, 'a': 0, 'fold': 0} | {'k': 0, 'm': 0, 'a': 0, 'fold': 0} | OK |
| Scaffold (kein Relay) liefert nichts an Portal-Helden | 0 | 0 | OK |
| Crystal Ward + Twinning: Block Rift (2x5) | 10 | 10 | OK |
|   Knight Block (2 Relays) | 10 | 10 | OK |
|   Knight Portal 3 -> 1 (2 Portal) | 1 | 1 | OK |
| Scaffold+Passage -> Mage 14 (Passiv), Knight 11 (Portal 2->1) | (14, 11, 1) | (14, 11, 1) | OK |
| Scaffold+Passage Ziel=Portal-Held: 11 Block, Portal bleibt 2 | (11, 2) | (11, 2) | OK |
| Bound Arrow Might: Rift/Knight/Mage/Assassin | (2, 2, 2, 0) | (2, 2, 2, 0) | OK |
|   Bound Arrow Portal-Verbrauch | (1, 0) | (1, 0) | OK |
| Bound Arrow Foil Might 3 | (3, 3) | (3, 3) | OK |
| Bound Arrow + Shelter (Ziel Mage): Might relayt, Knight | {'rift_pw': 2, 'kn_pw': 2, 'mage_b': 13, 'kn_b': 0} | {'rift_pw': 2, 'kn_pw': 2, 'mage_b': 13, 'kn_b': 0} | OK |
| Infinite Corridor: Portal bleibt 1, Knight 10 | (1, 10) | (1, 10) | OK |
| Infinite Corridor x2: +2 Block je Relay (Knight 7) | 7 | 7 | OK |
| Keystone: Karte mit Rune hat Relay (Scaffold+Stillness -> Knight 11) | 11 | 11 | OK |
| Keystone: Karte ohne Rune kein Relay | 0 | 0 | OK |
| Relay Beacon: 1. Relay 11, 2. Relay +50% (17) | (11, 17) | (11, 17) | OK |
| Relay Beacon gespielt -> naechste Karte relayt | 11 | 11 | OK |
| Time Fold solo: Rift mit eigenem Portal, Block 5, Fold wartet, Portal 0 | (5, 1, 0) | (5, 1, 0) | OK |
|   Time Fold Status am Rift | 1 | 1 | OK |
| Time Fold: Ankunft Zugbeginn (Block 5, Fold leer) | (5, 0) | (5, 0) | OK |
| Time Fold + Verbuendeter: beide | (5, 1, 5, 0, 0) | (5, 1, 5, 0, 0) | OK |
| Anchor Point (Block 8, Portal-Helden 4 Block extra) Knight | 4 | 4 | OK |
| Event Horizon: Portal-Held Knight bekommt Horizon | 1 | 1 | OK |
| Event Horizon + Passage (Portal 1): Horizon bleibt am Knight, Block 8 relayt, Portal verbraucht | (1, 8, 0) | (1, 8, 0) | OK |
| Basis: Scaffold auf Mage ohne Relay (Heldenpassiv Mage?) | 14 | 14 | OK |
| Phase Barrier + Passage: Knight bekommt nur den sofortigen Block 7 | 7 | 7 | OK |
| Anchor Point + Passage gesperrt | Nothing to relay | Nothing to relay | OK |

## Relay mit Heilung/Energie/Draw, Twinning, Corridor, Open Rift (tA2)

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Crystal Mend (Ziel Knight, 4 HP, Relay): Knight 4 (Ziel, Portal bleibt 2), Mage 4 (Portal 1->0), Assassin 0 | (4, 2, 4, 0, 0) | (4, 2, 4, 0, 0) | OK |
| Crystal Ward + Mending: Rift heilt 3, Relay heilt Knight+Mage je 3 (Heilung wird relayt) | (3, 3, 3, 0) | (3, 3, 3, 0) | OK |
| Conduit (1 Energie, Relay): Knight bekommt +1 Energie | 1 | 1 | OK |
| Measure Twice (Draw 1, Relay): Knight zieht 1 | 1 | 1 | OK |
| Riftwalk (Ally draw 2) + Passage, Ziel Knight mit Portal: 2 Karten, Portal bleibt | (2, 1) | (2, 1) | OK |
| Conduit + Twinning + Infinite Corridor: Knight +2 Energie, Portal bleibt 1 | (2, 1) | (2, 1) | OK |
| Open Rift: Held mit den wenigsten Portal (Rift 0) +1 zu Zugbeginn | 1 | 1 | OK |
| Portal Network: Knight 8 +2 -> max 9 | 9 | 9 | OK |
| Keystone + Twinning (Scaffold): 2 Relays = Knight 22, Portal 3->1 | (22, 1) | (22, 1) | OK |

## Runen-Werte je Variante N/U/F/FU: Breadth, Focus, Shelter, Mending, Twinning, Stillness (tH)

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Breadth Scaffold N: ALL heroes Block 7 | (7, 7) | (7, 7) | OK |
| Breadth Rift Shot N: Area, je Gegner 3 | [3, 3, 3] | [3, 3, 3] | OK |
| Breadth Waystone N: ALL Block 2, ALL Portal 1 | (2, 1, 1) | (2, 1, 1) | OK |
| Focus Shard Volley N: ein Ziel 5 | [5, 0, 0] | [5, 0, 0] | OK |
| Focus Crystal Bastion N: nur Ziel Mage Block (Passiv +) >= 14, Knight 0 | (True, 0) | (True, 0) | OK |
| Focus Portal Network N: 4 Portal nur an Mage | (4, 0, 0) | (4, 0, 0) | OK |
| Shelter Rift Shot N: Knight Block 5, kein Schaden | (5, 0) | (5, 0) | OK |
| Shelter Glyph Barrage N: Block 4x3 Treffer (mit Rune) | 12 | 12 | OK |
| Mending Crystal Ward N: Heilung 3, kein Block | (3, 0) | (3, 0) | OK |
| Mending Scaffold N: Knight heilt 6 | 6 | 6 | OK |
| Mending Crystal Bastion N: ALL heilen 4 | (4, 4) | (4, 4) | OK |
| Twinning Rift Shot N: Kosten +1 (2), 2x Schaden | (2, [10, 0, 0]) | (2, [10, 0, 0]) | OK |
| Breadth Scaffold U: ALL heroes Block 8 | (8, 8) | (8, 8) | OK |
| Breadth Rift Shot U: Area, je Gegner 4 | [4, 4, 4] | [4, 4, 4] | OK |
| Breadth Waystone U: ALL Block 4, ALL Portal 1 | (4, 1, 1) | (4, 1, 1) | OK |
| Focus Shard Volley U: ein Ziel 7 | [7, 0, 0] | [7, 0, 0] | OK |
| Focus Crystal Bastion U: nur Ziel Mage Block (Passiv +) >= 19, Knight 0 | (True, 0) | (True, 0) | OK |
| Focus Portal Network U: 5 Portal nur an Mage | (5, 0, 0) | (5, 0, 0) | OK |
| Shelter Rift Shot U: Knight Block 7, kein Schaden | (7, 0) | (7, 0) | OK |
| Shelter Glyph Barrage U: Block 5x3 Treffer (mit Rune) | 15 | 15 | OK |
| Mending Crystal Ward U: Heilung 4, kein Block | (4, 0) | (4, 0) | OK |
| Mending Scaffold U: Knight heilt 7 | 7 | 7 | OK |
| Mending Crystal Bastion U: ALL heilen 6 | (6, 6) | (6, 6) | OK |
| Twinning Rift Shot U: Kosten +1 (2), 2x Schaden | (2, [14, 0, 0]) | (2, [14, 0, 0]) | OK |
| Breadth Scaffold F: ALL heroes Block 10 | (10, 10) | (10, 10) | OK |
| Breadth Rift Shot F: Area, je Gegner 5 | [5, 5, 5] | [5, 5, 5] | OK |
| Breadth Waystone F: ALL Block 4, ALL Portal 1 | (4, 1, 1) | (4, 1, 1) | OK |
| Focus Shard Volley F: ein Ziel 9 | [9, 0, 0] | [9, 0, 0] | OK |
| Focus Crystal Bastion F: nur Ziel Mage Block (Passiv +) >= 21, Knight 0 | (True, 0) | (True, 0) | OK |
| Focus Portal Network F: 5 Portal nur an Mage | (5, 0, 0) | (5, 0, 0) | OK |
| Shelter Rift Shot F: Knight Block 8, kein Schaden | (8, 0) | (8, 0) | OK |
| Shelter Glyph Barrage F: Block 6x3 Treffer (mit Rune) | 18 | 18 | OK |
| Mending Crystal Ward F: Heilung 4, kein Block | (4, 0) | (4, 0) | OK |
| Mending Scaffold F: Knight heilt 9 | 9 | 9 | OK |
| Mending Crystal Bastion F: ALL heilen 6 | (6, 6) | (6, 6) | OK |
| Twinning Rift Shot F: Kosten +1 (2), 2x Schaden | (2, [16, 0, 0]) | (2, [16, 0, 0]) | OK |
| Breadth Scaffold FU: ALL heroes Block 13 | (13, 13) | (13, 13) | OK |
| Breadth Rift Shot FU: Area, je Gegner 7 | [7, 7, 7] | [7, 7, 7] | OK |
| Breadth Waystone FU: ALL Block 5, ALL Portal 1 | (5, 1, 1) | (5, 1, 1) | OK |
| Focus Shard Volley FU: ein Ziel 11 | [11, 0, 0] | [11, 0, 0] | OK |
| Focus Crystal Bastion FU: nur Ziel Mage Block (Passiv +) >= 30, Knight 0 | (True, 0) | (True, 0) | OK |
| Focus Portal Network FU: 9 Portal nur an Mage | (9, 0, 0) | (9, 0, 0) | OK |
| Shelter Rift Shot FU: Knight Block 11, kein Schaden | (11, 0) | (11, 0) | OK |
| Shelter Glyph Barrage FU: Block 8x3 Treffer (mit Rune) | 24 | 24 | OK |
| Mending Crystal Ward FU: Heilung 6, kein Block | (6, 0) | (6, 0) | OK |
| Mending Scaffold FU: Knight heilt 11 | 11 | 11 | OK |
| Mending Crystal Bastion FU: ALL heilen 9 | (9, 9) | (9, 9) | OK |
| Twinning Rift Shot FU: Kosten +1 (2), 2x Schaden | (2, [22, 0, 0]) | (2, [22, 0, 0]) | OK |
| Stillness Singularity N: Retain im Wert und Text (violett) | [1, True, True] | [1, True, True] | OK |
| Stillness Singularity U: Retain im Wert und Text (violett) | [1, True, True] | [1, True, True] | OK |
| Stillness Singularity F: Retain im Wert und Text (violett) | [1, True, True] | [1, True, True] | OK |
| Stillness Singularity FU: Retain im Wert und Text (violett) | [1, True, True] | [1, True, True] | OK |
| Stillness: 3 Kosten, nach 2 Zuegen in der Hand 1 | [3, 1] | [3, 1] | OK |

## Momentum-Regel, Impact, Hindrance, Valor, Singularity (tD)

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Impact ra_riftshot mom 4: Zusatzschaden (Glyph Barrage: +1 Treffer durch Rune = +4 dazu) | 8 | 8 | OK |
|   Momentum danach ohne Rune 6 -> mit Rune (alles ausgegeben, nur eigener Gewinn) | kleiner | 6 -> 2 | OK |
| Impact ra_shardvolley mom 3: Zusatzschaden (Glyph Barrage: +1 Treffer durch Rune = +4 dazu) | 6 | 6 | OK |
|   Momentum danach ohne Rune 4 -> mit Rune (alles ausgegeben, nur eigener Gewinn) | kleiner | 4 -> 1 | OK |
| Impact ra_riftlance mom 5: Zusatzschaden (Glyph Barrage: +1 Treffer durch Rune = +4 dazu) | 10 | 10 | OK |
|   Momentum danach ohne Rune 5 -> mit Rune (alles ausgegeben, nur eigener Gewinn) | kleiner | 5 -> 0 | OK |
| Impact ra_glyphbarrage mom 4: Zusatzschaden (Glyph Barrage: +1 Treffer durch Rune = +4 dazu) | 12 | 12 | OK |
|   Momentum danach ohne Rune 4 -> mit Rune (alles ausgegeben, nur eigener Gewinn) | kleiner | 4 -> 0 | OK |
| Impact bei 0 Momentum: kein Bonus | 0 | 0 | OK |
| Rift Shot+Impact bei 4: Momentum danach = Gewinn der Karte (2, +ggf Typwechsel) | 2 | 2 | OK |
| Impact Rift Shot Variante U: +8 Schaden (Foil verdoppelt nie Schwelle/Bonus) | 8 | 8 | OK |
| Impact Rift Shot Variante F: +8 Schaden (Foil verdoppelt nie Schwelle/Bonus) | 8 | 8 | OK |
| Impact Rift Shot Variante FU: +8 Schaden (Foil verdoppelt nie Schwelle/Bonus) | 8 | 8 | OK |
| Singularity (+3/Mom) ohne Rune mom 6: 4+18 = 22 | 22 | 22 | OK |
| Singularity + Impact mom 6: +12 (alle Boni, jeder Gegner) | [34, 34, 34] | [34, 34, 34] | OK |
|   Momentum danach 0 | 0 | 0 | OK |
| Singularity + Impact mom 10: 4+30+20 = 54 pro Gegner | [54, 54, 54] | [54, 54, 54] | OK |
| Harmonic Lattice + Valor mom 8: Strength +2 (Harm) und Might +2 (Valor) fuer alle, Momentum 1 (Typwechsel-Gewinn) | ((2, 2), (2, 2), 1) | ((2, 2), (2, 2), 1) | OK |
| Valor mom 2: kein Might, Momentum bleibt (2 +1 Typwechsel) | (0, 3) | (0, 3) | OK |
| Valor Scaffold N mom 7: ALL heroes +2 Might, Momentum 0 (alles ausgegeben) | (2, 2, 2, 2, 0) | (2, 2, 2, 2, 0) | OK |
| Valor Scaffold U mom 7: ALL heroes +2 Might, Momentum 0 (alles ausgegeben) | (2, 2, 2, 2, 0) | (2, 2, 2, 2, 0) | OK |
| Valor Scaffold F mom 7: ALL heroes +2 Might, Momentum 0 (alles ausgegeben) | (2, 2, 2, 2, 0) | (2, 2, 2, 2, 0) | OK |
| Valor Scaffold FU mom 7: ALL heroes +2 Might, Momentum 0 (alles ausgegeben) | (2, 2, 2, 2, 0) | (2, 2, 2, 2, 0) | OK |
| Hindrance Rift Hook mom 6: 2 Weak + 2 Vuln auf Ziel | (2, 2) | (2, 2) | OK |
| Hindrance mom 2: kein Debuff, Momentum bleibt | (0, 0, 2) | (0, 0, 2) | OK |
| Hindrance Crystal Ward (kein Gegnerziel) mom 9: 3 Weak+3 Vuln auf zufaelligen Gegner | 6 | 6 | OK |
| Hindrance Area (Shard Volley) mom 6: jeder getroffene Gegner 2/2 | [(2, 2), (2, 2), (2, 2)] | [(2, 2), (2, 2), (2, 2)] | OK |
| Hindrance + Trace the Lines (1 Weak) mom 6: Weak 1+2, Vuln 2 | (3, 2) | (3, 2) | OK |

## Wormhole per echtem Klick (tC)

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Wormhole Zielangabe | Other hero | Other hero | OK |
| Wormhole: Held-Zielmodus aktiv | hero | hero | OK |
| Wormhole: Kartenauswahl-Fenster | True | True | OK |
| Wormhole: Rune Forge + Chalk Rune ausgegraut, Power erlaubt | {'scaffold': False, 'engine': False, 'forge': True, 'chalk': True, 'riftshot': False} | {'scaffold': False, 'engine': False, 'forge': True, 'chalk': True, 'riftshot': False} | OK |
| Wormhole: Karte (Perpetual Engine) beim Mage, Kosten 0 | (6, [['ra_perpetual', 0]]) | (6, [['ra_perpetual', 0]]) | OK |
| Wormhole: Energie -3 (Rift 10 -> 7) | 7 | 7 | OK |
| Wormhole: gegebene Karte nicht mehr in Rift-Hand, im Rift-Vanish | True | True | OK |
| Geliehene Power spielbar bei 0 Energie, Status raEngine am Mage | 2 | 2 | OK |
| Wormhole: Karte mit Rune (Mending) beim Knight, Rune aktiv | rn_mend | rn_mend | OK |
| Geliehene Mending-Scaffold heilt Knight (11*0.5=6) kostenlos | 16 | 16 | OK |
| Zugende Empfaenger: unbenutzte Leihkarte verschwindet | 0 | 0 | OK |
| Leihkarte nicht in Ablage/Deck | 0 | 0 | OK |
| Rune im Rift-Deck bleibt aktiv (Karte mit Rune im Deck/Vanish) | True | True | OK |
| Wormhole kann Rune Forge nicht geben | False | False | OK |
| Wormhole kann Chalk Rune nicht geben | False | False | OK |
| Wormhole kann Second Forge/Grand Design nicht geben | [False, False] | [False, False] | OK |
| Wormhole kann Karte mit Rune-Gem nicht geben | False | False | OK |
| Wormhole kann Power geben | True | True | OK |
| Wormhole kann Wormhole nicht verschenken | False | False | OK |

## Lagerfeuer, Rune Forge, alte Spielstaende (tE)

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Keine Start-Runen: Beutel + Deck ohne Rune | [0, 0] | [0, 0] | OK |
| Startdeck enthaelt Rune Forge (1x) | 1 | 1 | OK |
| Rune Forge hat keinen Rune-Slot | No Rune slot | No Rune slot | OK |
| Rune einsetzen (Impact auf Rift Shot) klappt | rn_impact | rn_impact | OK |
| Zweite Rune auf belegten Slot: abgelehnt (Rune bleibt Impact) | rn_impact | rn_impact | OK |
|   canSocket-Grund | Rune slot full | Rune slot full | OK |
| Rune auf Karte eines Nicht-Rift abgelehnt | No Rune slot | No Rune slot | OK |
| Unsocket: Rune zurueck in den Beutel, Karte leer, Option verbraucht | (False, 2, True) | (False, 2, True) | OK |
| Zweites Unsocket am selben Lagerfeuer abgelehnt | True | True | OK |
| Temporaere (Chalk-)Rune am Lagerfeuer nicht entfernbar | True | True | OK |
| askUnsocket UI zeigt Rune-Kachel + Titel | ('Take a Rune out', 1) | ('Take a Rune out', 1) | OK |
| Shop: Rune Forge entfernen abgelehnt | 10 | 10 | OK |
| Event evRemoveCard(Rune Forge) = null | None | None | OK |
| Event Opfer waehlt nie Rune Forge (100 Wuerfe) | 0 | 0 | OK |
| Anomalie-Transform auf Rune Forge: bleibt Rune Forge | ra_runeforge | ra_runeforge | OK |
| Alte Runen (marking/ruin/precision): Karte rendert, Migration auf neue Runen | kein Fehler | {'txt': 'Deal  5  damage. Gain  2   Momentum .', 'el': True, 'fit': '', 'mig': ['rn_still', ['rn_still', 'rn_still', 'rn_still']]} | OK |
| Rune auf Karte eines Nicht-Rift (Tausch-Event): kein Fehler | ok | ok | OK |

## Gems: Mercy Gate, Gateway (tF)

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Mercy Gate Stufe 2 auf Prism Screen: Portal-Held heilt 1, Held ohne Portal nicht | (1, 0, 0) | (1, 0, 0) | OK |
| Mercy Gate Stufe 3 auf Prism Screen: Portal-Held heilt 2, Held ohne Portal nicht | (2, 0, 0) | (2, 0, 0) | OK |
| Mercy Gate Stufe 4 auf Prism Screen: Portal-Held heilt 3, Held ohne Portal nicht | (3, 0, 0) | (3, 0, 0) | OK |
| Mercy Gate Stufe 5 auf Prism Screen: Portal-Held heilt 4, Held ohne Portal nicht | (4, 0, 0) | (4, 0, 0) | OK |
| Mercy Gate Stufe 3: Rift mit eigenem Portal heilt 2 | 2 | 2 | OK |
| Mercy Gate auf Scaffold (Any hero) gesperrt | Only on Self cards | Only on Self cards | OK |
| Mercy Gate auf Shard Volley (Angriff) gesperrt | True | True | OK |
| Mercy Gate Stufe 1 (existiert nie: minTier 2) | False | False | OK |
| Breadth auf Karte mit Mercy Gate gesperrt | Only on Self cards | Only on Self cards | OK |
| Mending auf Prism Screen+Mercy Gate gesperrt (Zielwechsel) | True | True | OK |
| Mercy Gate nachtraeglich auf Karte mit Mending gesperrt | True | True | OK |
| Mercy Gate Prismatic beim Spielen: Portal-Held +5 HP | 5 | 5 | OK |
| Prismatic Mercy Gate im Deck: Status 3 / 6 (1 / 2 Kopien) | [3, 6] | [3, 6] | OK |
| Prismatic Kampfende (Logik): nur Portal-Held heilt 3 | (3, 0) | (3, 0) | OK |
| Gateway Stufe 3 auf Scaffold: Held mit wenigsten Portal (Rift 0) +1 | 1 | 1 | OK |
| Gateway Stufe 4 auf Scaffold: Held mit wenigsten Portal (Rift 0) +1 | 1 | 1 | OK |
| Gateway Stufe 5 auf Scaffold: Held mit wenigsten Portal (Rift 0) +1 | 1 | 1 | OK |
| Gateway auf Einzeltreffer-Angriff (Rift Shot): 2 Portal (doppelter Wert) | 2 | 2 | OK |
| Gateway auf Area-Angriff: 1 Portal | 1 | 1 | OK |
| Gateway Prismatic im Deck: Kampfbeginn +1 Portal (Logik) Status | 1 | 1 | OK |

## Rune-Gem (tI)

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Rune-Gem (Akt 1): 1 Rune pro Kampf (40 Kaempfe), nie Epic | (40, 0, True) | (40, 0, True) | OK |
| Rune-Gem Akt 1: Rarity der Ergebnisse nur Common/Uncommon | True | True | OK |
| Rune-Gem auf Rune-erzeugender Karte gesperrt | True | True | OK |

## Solo-Zugwechsel, Event Horizon (tJ)

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Solo: Open Portal auf sich selbst -> 2 Portal | 2 | 2 | OK |
| Solo: Crystal Ward mit eigenem Portal: Block 5, Time Fold 1, Portal 1 | (6, 1, 1) | (6, 1, 1) | OK |
| Time Fold: Neuer Zug, Fold leer, Block >= 5 aus Ankunft (Block 5 aus Portal-Relay, Ankunft) | (0, True) | (0, True) | OK |
| Event Horizon: echter Gegnerangriff verursacht keinen Schaden (HP gleich) | 62 | 62 | OK |

## Koop 2 Clients (tK)

| Fall | erwartet | tatsächlich | Ergebnis |
|---|---|---|---|
| Koop: start | gleich | gleich | OK |
| Koop: waystone->knight | gleich | gleich | OK |
| Koop: crystal ward relay | gleich | gleich | OK |
| Koop: relay knight Block gleich auf beiden Clients | gleich | gleich | OK |
| Koop: wormhole scaffold->knight | gleich | gleich | OK |
| Koop: wormhole: Karte beim Gast-Held auf beiden Clients | gleich | gleich | OK |
| Koop: knight spielt Leihkarte | gleich | gleich | OK |
| Koop: rune forge | gleich | gleich | OK |
| Koop: Rune Forge: Beutel gleich | gleich | gleich | OK |
| Koop: naechste Runde | gleich | gleich | OK |

## Nachtrag 03.12.: "No room" entfernt, Schrift + "+"-Abzeichen
- Sperre (105 Zeichen) entfernt. `runes2.js`: Schrift schrumpft bis RF_FS_MIN 8.5 px (Grundschrumpfung ging bis 7.5); passt es nicht, wird die Runen-Zeile (`.rfx`, markiert in `rift.js`) entfernt und unten links ein violettes "+" gezeigt (Tooltip: Runensymbol, Name, Effekt, Hover-Begriffe gelb; Touch ueber touchstart).
- Test: 224 bisher gesperrte Paare (Impact/Hindrance/Valor x ra_/ar_ x 4 Varianten) + alle 520 erlaubten Paare gerendert: 0 abgeschnitten, nur Harmonic Lattice + Hindrance (4 Varianten) braucht "+", Rest lesbar verkleinert (min 8.5 px). Kampf: Hindrance (Weak), Valor (Might), Impact wirken voll trotz "+". Bilder /tmp/rune_plus.png, /tmp/rune_shrink.png. evcoop2 16x SAME.
