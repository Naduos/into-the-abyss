# Balance-Bericht Nachtschicht 19.12. (Bot v2, Spielstand game.html vom 19.12.)

Daten: 268 Läufe (154 solo, 77 Paare, 37 Vierergruppen; Normal, ohne Mods), Rohdaten /tmp/night/7/out0, out1 (je Lauf JSON + Log), Auswertung /tmp/night/7/an.py, an.txt, cards.txt. Geplant waren 433 Läufe; der Server-Neustart und das Zeitlimit haben auf 268 gekürzt (je Subklasse 19 bis 24 Läufe, davon 7 bis 8 solo). Zahlen sind daher grob: Standardfehler der Quote je Subklasse etwa +-10 Prozentpunkte. Nur Unterschiede über 20 Punkte ernst nehmen.

## Gesamtbild
- Siege: 0 von 268. Der Bot kommt fast nie weit. 147 von 268 Läufen enden am ersten Boss (Raum 10), 55 %. Boss 1 geschlagen: solo 10 %, Paare 12 %, Vierer 30 %. Boss 2 (Raum 20) geschlagen: 1 Lauf Paar, 4 Läufe Vierer (bis Raum 40).
- Darum ist "Siegquote" nicht aussagekräftig; Maß ist stattdessen Anteil Boss 1 geschlagen (Grafik /tmp/night/7_siegquote.png) und Ø erreichter Raum.
- Gesamt Ø Raum: solo 8,9, Paare 10,4, Vierer 13,8 (Gruppen sind deutlich stärker als Solo, wie gewünscht).
- Keine Hänger. 89 JS-Fehlermeldungen, alle `evoptfx ... setTransform of null` (Canvas fehlt in jsdom, Sim-Artefakt, im Browser vermutlich kein Fehler; nicht geprüft).

## Tabelle (alle Läufe mit der Subklasse; Boss1 = Anteil über Raum 10; dmg/blk = eigener Schaden/Block pro Kampfrunde im Mittel, taken = erlittener Schaden pro Runde)
| Subklasse | Läufe | Boss1 | Ø Raum | solo Ø Raum | Gruppe Ø Raum | dmg/R | blk/R | taken/R |
|--|--|--|--|--|--|--|--|--|
| Thornwarden | 24 | 38% | 14,1 | 13,6 | 14,3 | 33 | 29 | 6 |
| Drunk Master | 21 | 33% | 12,4 | 9,6 | 13,8 | 27 | 10 | 7 |
| Deadeye | 19 | 26% | 11,7 | 9,7 | 12,9 | 33 | 11 | 7 |
| Rift | 20 | 25% | 11,7 | 10,7 | 12,2 | 27 | 14 | 6 |
| Elemental | 22 | 23% | 12,5 | 10,2 | 13,9 | 31 | 11 | 5 |
| Dreamweaver | 23 | 22% | 13,3 | 9,4 | 15,0 | 37 | 7 | 5 |
| Druid | 21 | 19% | 11,7 | 7,9 | 14,0 | 22 | 11 | 12 |
| Knockout | 21 | 19% | 10,4 | 7,1 | 12,0 | 31 | 1 | 12 |
| Street Fighter | 21 | 19% | 13,1 | 10,1 | 14,6 | 41 | 11 | 11 |
| Thief | 22 | 18% | 10,8 | 7,0 | 12,6 | 37 | 12 | 9 |
| Acolyte | 23 | 17% | 11,2 | 8,4 | 12,4 | 28 | 13 | 5 |
| Melody | 20 | 15% | 7,5 | 1,1 | 10,8 | 0 | 13 | 7 |
| Stormweaver | 21 | 14% | 10,2 | 9,1 | 10,8 | 36 | 19 | 8 |
| Barbarian | 23 | 13% | 10,6 | 11,6 | 10,1 | 40 | 7 | 9 |
| Celestial | 23 | 13% | 10,9 | 11,0 | 10,9 | 19 | 5 | 13 |
| Gladiator | 24 | 12% | 11,1 | 11,2 | 11,0 | 38 | 20 | 5 |
| Pop Idol | 19 | 11% | 8,9 | 8,1 | 9,4 | 24 | 12 | 5 |
| Deathbringer | 23 | 9% | 9,3 | 7,1 | 10,2 | 38 | 5 | 8 |
| Diss Rapper | 20 | 5% | 9,4 | 5,1 | 11,7 | 20 | 12 | 7 |
| Executioner | 23 | 4% | 9,2 | 9,1 | 9,3 | 36 | 5 | 6 |
| Tidecaller | 23 | 4% | 9,8 | 8,0 | 10,6 | 29 | 9 | 6 |

(Solo n=7 bis 8, Gruppe n=12 bis 16 je Subklasse.)

## Ausreißer
Nach oben: Thornwarden (38 %, einzige Subklasse mit hohem Block und guten Soloergebnis), Drunk Master und Deadeye (in Gruppen stark, solo schwach), Dreamweaver und Street Fighter (Ø Raum 13+ in Gruppen). Gladiator und Barbarian sind solo relativ gut, in Gruppen eher schwächer (Ø Raum sinkt), eher Solo-Tanks ohne Gruppennutzen.
Nach unten: Executioner und Tidecaller (je 4 % Boss 1), Diss Rapper (5 %), Deathbringer (9 %), Pop Idol (11 %).
Melody solo: Ø Raum 1,1, stirbt im ersten Kampf, 0 Schaden. Melody kann allein offenbar nicht angreifen; als Koop-Support gewollt, aber ein Solo-Lauf ist so unspielbar (Design prüfen, evtl. nur im Koop wählbar oder Solo-Hilfskarte).
Kaum Aussagekraft bei Gruppen: Stichproben (n 12 bis 16) mit zufälligen Partnern, Partnereffekte nicht herausgerechnet.

## Schwerste Gegner (Todesursache, alle 268 Läufe)
Fünf Bosse stellen 157 Tode (59 %): Malgrath, the Hollow King 40, Khepri, the Sun Devourer 33, Vaelor, the Aegis Colossus 30, Morrgan the Shapeshifter 27, Archimedes Gearheart 27. Die Bosse dieser Biome stehen jeweils bei Raum 10; Malgrath ist der tödlichste. Danach bei den normalen Gegnern/Elites: Storm Rune-Shaman 9, Bramble Golem 9, Scarab Queen 7, Mirage Djinn 7, Piston Brute 6, Gearwork Twins 5, Elder Thornwood 5. Auffällig: Räume 5 bis 9 (Elite/Normal) kosten 72 Läufe, mit Spitzen bei Raum 5 (20) und 8 (21).

## Kartennutzung (aus den Bot-Logs, siehe cards.txt)
Dominante Karten (Anteil an allen gespielten Karten der Subklasse):
- Barbarian: Axe Cleave 30 %. Street Fighter: Brass Knucks 30 %. Stormweaver: Spark Arrow 35 %. Gladiator: Counterattack 26 %. Diss Rapper: Mic Check 26 %, Duck 21 %. Melody: Cue 23 %, Soft Chord 20 %. Tidecaller: Undertow 22 %, Summon Spawn 20 %.
Gepickt, aber nie gespielt (Stichprobe, Bot-bedingt möglich): Tidecaller (Call Abyss, Blood Water, Summon Leviathan, Tentacle Wall, Abyss Fusion, Heart of the Abyss), Dreamweaver (Premonition, Remember This, Madness Veil, Dreamer's Pact, Lucid Gift, Lucid Dreamer), Druid (Spirit Select, Raven Prophecy, White Hart, Primal, Augury, Attune), Knockout (Prep, Focus, Tactics, Corner, Tricked), Pop Idol (Big Reveal, Ext Set, Show Stop, Grand Finale), Deathbringer (Taint Edge, Blood Catalyst, Venom Prep, Contaminated Blood, Sealed Veins), Barbarian (Bloodletting, Bloodlust, Blood for Blood, Ironless), Drunk Master (Touched, Afterparty, Pushback, Come At Me, Haze), Stormweaver (Call Lightning, High Voltage, Skyfall), Celestial (Overflow, Astral Infusion, Immortal).
Zu Pop Idol / Stormweaver / Tidecaller: Sie sind Finisher oder Spätkarten (Rare bis Legendary); wenn der Bot sie nie spielt, ist entweder der Bot zu vorsichtig oder die Karte zu schwer auslösbar. Das Ergebnis passt zur schwachen Gesamtleistung dieser Subklassen und lohnt eine Prüfung.

## Wertvorschläge (Hypothesen, jeweils mit Gegenprobe vor Umsetzung; Balance-Entscheidung beim Nutzer)
1. Melody (Solo): Solo-Fähigkeit herstellen oder Solo-Auswahl sperren. Begründung: 0 Schaden, Tod in Raum 1 (alle 7 Solo-Läufe).
2. Executioner und Deathbringer: Schaden ist hoch (36 bis 38 pro Runde), Block nur 5, Boss-1-Quote 4 und 9 %. Vorschlag: eine kleine Überlebenshilfe (z. B. Basis-Block-Karte im Startdeck oder Lifesteal auf einer Common) statt mehr Schaden. Alt -> neu nicht belegbar, nur Richtung.
3. Tidecaller: 6 von 8 ungespielten Karten sind Spätkarten; Boss 1 nur 4 %. Prüfen, ob Diener (Summon Spawn) zu früh sterben und Spätkarten zu viel Setup brauchen; Kosten der teuersten Summons um 1 senken (Test mit Gegenprobe).
4. Diss Rapper: bestätigt Befund vom 08.12. (Cheer/Boo zu langsam). Diss Rapper Ø Raum solo 5,1. Vorschlag: Cheer/Boo-Aufbau pro Karte von 1 auf 2 oder Schwelle 10 -> 7 (wie schon vermutet).
5. Pop Idol: Gruppen-Ø 9,4 und alle vier Spätkarten ungespielt; prüfen wie Diss Rapper.
6. Thornwarden: vorne mit großem Abstand (38 %, solo 50 % Boss 1). Kein Abschwächen empfohlen bei n=24, aber beobachten; die anderen Tanks (Gladiator 12 %, Barbarian 13 %) heben statt Thornwarden zu senken: Gladiator Block-Karten oder Barbarian Überleben stärken.
7. Barbarian: Axe Cleave = 30 % aller Spielzüge, vier Blood-Karten nie gespielt. Entweder Bot-Bewertung (HP-Stufen) oder die Karten sind zu riskant; Kartentext/Kosten prüfen.
8. Boss-Schwierigkeit: Boss 1 tötet 55 % aller Läufe (Malgrath 40, Khepri 33, Vaelor 30). Mit Bot kaum zu schlagen; ein menschlicher Spieler ist besser. Nicht ändern ohne Menschentest.

## Grenzen des Bots (ehrlich)
- Kein Lernen über Räume hinweg; Kartenwahl und Deckbau nach festen Gewichten, selten Synergie-Pläne. Finisher/Spätkarten und Setup-Subklassen (Tidecaller, Pop Idol, Diss Rapper, Dreamweaver, Druid-Spirits) spielt er vermutlich zu schlecht: schwache Zahlen dort sind nicht automatisch Kartenschwäche.
- Wirkt wie ein vorsichtiger Anfänger: 0 Siege, obwohl Menschen das Spiel gewinnen. Absolute Siegquoten sagen nichts; nur Rangfolgen, und auch die nur grob (n 19 bis 24, Zufallspartner, Solo n 7 bis 8).
- Gruppen-Läufe: Partnereffekte nicht herausgerechnet (balance_an.py rank mit Ridge wäre bei mehr Läufen möglich; hier zu wenig Daten).
- Nur Normal ohne Mods, keine Nightmare-/Affix-Auswertung nach Typ. Boss2-Tode (Raum 20+) zu selten für Schlüsse (8 Läufe).
- Karten "nie gespielt" stammt aus gepickten Karten in den Logs (nicht aus dem ganzen Pool; nie angebotene Karten fehlen).
- Aufruf: `SIM_BOT=2 FAST=1 python3 tools/balance_run.py <jobs.tsv> <outdir> <game.html>` (tools/balance_run.py), Jobs in /tmp/night/7/jobs0.tsv, jobs1.tsv; restliche ca. 165 Jobs nicht gelaufen.
