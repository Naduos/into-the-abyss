# 7c Balance-Sim: Vierer-Teams mit 1 Tank und 1 Healer, Wiederholung auf Release 0.9.13

**Qualität vorab:** 150 Läufe, davon 148 entschieden (2 am 900-s-Limit, 0 Hänger). Ziel waren 800 bis 1000: nicht erreicht. 10 parallele Sim-Prozesse brauchen je 1 bis 1,8 GB RAM (jsdom wächst), der Arbeitsspeicher (15 GB) war damit voll (Load 11 bis 16 auf 12 Kernen); die Last wurde auf 8 Prozesse gesenkt (Shards 8 und 9 abgebrochen) und neue Prozesse starten nur bei über 2,5 GB frei. Durchsatz ca. 1,5 bis 3 Läufe/min, d. h. 800 Läufe bräuchten ca. 6 bis 8 h. Je Subklasse n = 17 bis 40, Standardfehler ca. 8 bis 12 Prozentpunkte: Boss-1-Quoten unter 15 Punkten Abstand sind Rauschen.
Aufbau wie 7b: sim_bot2 (kein Spielcode geändert), Normal, Spiel = /home/claude/src/game.html (0.9.13), Jobs aus /tmp/sim7b (gleiche Seeds/Teams, 1 Tank + 1 Healer + 2 rotierend, alle 24 Subklassen inkl. Chainweaver, Runebinder, Soulforger, Knockout). Rohdaten /tmp/sim7c/o/*.json, Auswertung /tmp/sim7c/an7c.py, an.txt; Grafik 7c_siegquote.png (grau = 7b).

## Gesamt
- Siege 1 von 150 (Templar, Deathbringer, Rift, Druid; Berge, Nacht, Citadel, Wüste). Boss 1 geschlagen: 35 % der Läufe (52 von 148). 7b zeigte nur 11 %, aber dort waren 47 von 109 Läufen zensiert (Zeitlimit); die 11 % waren also verzerrt. Mit 900 s sind fast alle Läufe entschieden, damit ist die Boss-1-Quote ca. 35 %. Über Raum 20: 13 %, über Raum 30: 6 %, über 40: 0 %.
- Todesräume: Raum 10 (Boss 1) 97, Raum 20 (Boss 2) 18, Raum 15 sechs, Raum 40 vier.
- Killer (entschieden): Morrgan 41, Vaelor 25, Malgrath 25, Archimedes 17, Khepri 13.
- Boss-1-Quote nach Biom des ersten Kampfes: Wald 2/33 (6 %), Nacht 5/26 (19 %), Citadel 15/31 (48 %), Wüste 14/23 (61 %), Berge 16/37 (43 %). Der Wald-Boss Morrgan ist mit Abstand der härteste Boss 1 (wie 7b).
- Keine Hänger. Jeder Lauf meldet `evoptfx setTransform of null` (jsdom-Artefakt).

## Tabelle je Subklasse (nach Boss-1-Quote; Werte je gespieltem Raum)
| Subklasse | Rolle | n (entschieden) | Boss 1 geschlagen | 7b Boss 1 | Sieg | Schaden | Heilung (an andere) | Block (an andere) | Debuffs | Eingesteckt |
|---|---|---|---|---|---|---|---|---|---|---|
| drunkmaster | Tank | 26 (26) | 54% | 0% | 0% | 175 | 12.6 (2.3) | 53 (2) | 34 | 23 |
| druid | Heal | 40 (39) | 49% | 21% | 2% | 81 | 20.3 (14.6) | 28 (21) | 17 | 14 |
| knockout | Tank | 27 (27) | 48% | 17% | 0% | 172 | 16.0 (0.2) | 2 (0) | 6 | 32 |
| deathbringer | - | 23 (23) | 48% | 17% | 4% | 166 | 1.3 (0.5) | 11 (4) | 68 | 13 |
| popidol | - | 20 (20) | 45% | 17% | 0% | 116 | 4.7 (2.8) | 33 (20) | 5 | 12 |
| thief | - | 23 (22) | 41% | 0% | 0% | 132 | 1.6 (0.8) | 29 (20) | 3 | 12 |
| dreamweaver | - | 21 (20) | 40% | 10% | 0% | 161 | 7.0 (4.9) | 19 (13) | 26 | 12 |
| templar | Tank | 26 (25) | 40% | 0% | 4% | 120 | 7.7 (4.8) | 91 (24) | 2 | 16 |
| barbarian | - | 18 (18) | 39% | 0% | 0% | 140 | 9.1 (0.3) | 16 (3) | 15 | 21 |
| runebinder | - | 26 (26) | 38% | 25% | 0% | 61 | 5.4 (3.6) | 24 (18) | 3 | 13 |
| chainweaver | Heal | 34 (34) | 38% | 8% | 0% | 44 | 15.7 (10.9) | 37 (27) | 2 | 13 |
| tidecaller | - | 23 (23) | 35% | 0% | 0% | 120 | 2.1 (1.1) | 37 (26) | 5 | 14 |
| deadeye | - | 24 (24) | 33% | 0% | 0% | 106 | 1.7 (0.9) | 30 (22) | 44 | 11 |
| nightfighter | Tank | 23 (22) | 32% | 8% | 0% | 136 | 2.4 (1.3) | 34 (16) | 21 | 16 |
| stormweaver | - | 25 (24) | 29% | 9% | 0% | 137 | 0.5 (0.0) | 39 (22) | 2 | 11 |
| rift | - | 18 (18) | 28% | 17% | 6% | 107 | 8.5 (6.0) | 46 (32) | 10 | 14 |
| dissrapper | - | 20 (19) | 26% | 14% | 0% | 66 | 0.4 (0.0) | 46 (33) | 13 | 13 |
| melody | Heal | 36 (35) | 26% | 0% | 0% | 15 | 16.8 (12.0) | 31 (22) | 1 | 12 |
| celestial | Heal | 36 (36) | 25% | 11% | 0% | 63 | 27.6 (18.7) | 11 (7) | 2 | 18 |
| elemental | - | 17 (17) | 24% | 11% | 0% | 128 | 1.6 (0.9) | 32 (22) | 28 | 12 |
| acolyte | - | 22 (22) | 23% | 11% | 0% | 122 | 2.9 (0.7) | 41 (23) | 3 | 13 |
| assassin | - | 20 (20) | 20% | 0% | 0% | 140 | 1.0 (0.5) | 19 (7) | 5 | 10 |
| gladiator | Tank | 26 (26) | 19% | 25% | 0% | 140 | 1.8 (0.5) | 54 (0) | 2 | 14 |
| soulforger | Tank | 19 (19) | 5% | 0% | 0% | 36 | 0.3 (0.0) | 110 (88) | 2 | 12 |
Rollenwert-Formel wie 7b (Heal: Heilung + 0,5 Block + 0,5 Debuffs; Tank: Block + Eingesteckt; Support: 0,5 Schaden + Block an andere + 0,5 Debuffs; DPS: Schaden). Diagramm rechts in der Grafik.

## Vergleich zu den 62 Läufen vom Vormittag (7b)
Gleiche Schemata, aber 7b war stark zensiert: die meisten 7b-Quoten sind daher nach unten verzerrt, Unterschiede bis ca. 20 Punkte sind Rauschen. Deutlich in beide Richtungen: Drunk Master 0 % auf 54 % (n 10 auf 26), Nightfighter 8 auf 32 %, Chainweaver 8 auf 38 %, Druid 21 auf 49 %, Knockout 17 auf 48 %; Gladiator 25 auf 19 % ist die einzige Verschlechterung. Der Hinweis aus 7b, Boss 1 sei nur in 11 % schlagbar, gilt nicht mehr: es sind ca. 35 %. Konstant: Soulforger bleibt Schlusslicht (5 %), Wald-Boss bleibt Hauptkiller.

## Healer (nach Heilung und Überleben, nicht nach Schaden)
- Heilung je Raum: Celestial 27,6 (18,7 an andere), Druid 20,3, Melody 16,8, Chainweaver 15,7 (10,9). Boss-1-Quote: Druid 49 %, Chainweaver 38 %, Celestial 25 %, Melody 26 % (n 34 bis 39).
- Melody: Schaden 15 je Raum (gewollt), Heilung 16,8, Block 31, Eingesteckt 11,7 (niedrig). Heilung leicht unter Druid und Celestial, Überleben im Mittelfeld (26 %, Todesraum im Schnitt 14,0): nicht schwächer als Celestial, aber Hauptkiller Morrgan (12 von 35 Toden) und Archimedes (5).
- Celestial: viel Heilung, aber nur 25 % Boss 1 und die schlechteste Raumtiefe unter Healern (12,7, 3 % über Raum 20). Heilung allein trägt hier nicht; 9 von 36 Toden durch Archimedes.
- Druid: bester Healer (49 %), liefert zugleich 81 Schaden und 17 Debuffs je Raum.

## Auffälligkeiten
1. Soulforger: 110 Block (88 an andere), aber nur 5 % Boss 1 und kürzeste Läufe (Ø Raum 10,8): Block schützt nicht, vermutlich Block-Verfall oder Gegner-Mehrfachangriffe. Unverändert zu 7b.
2. Gladiator (19 %, Ø Raum 11,8) und Assassin (20 %) schwächste Nicht-Soulbinder; Gladiator blockt nur für sich (0 an andere). Drunk Master (54 %, 175 Schaden, 34 Debuffs) und Knockout (48 %, 172 Schaden, kaum Block) sind die stärksten Tanks trotz wenig Block: Hypothese, Tanks mit hohem Schaden funktionieren besser als Block-Tanks.
3. Deathbringer (48 %, 166 Schaden, 68 Debuffs, 1 Sieg) und Druid (49 %) liegen vorn; Celestial (25 %), Elemental (24 %), Acolyte (23 %) hinten bei n 17 bis 36.
4. Ø Raum 14,5; ca. 2/3 der Läufe enden an Boss 1, 12 % an Boss 2 (Raum 20). Der Bot kommt kaum über Raum 30.

## Hypothesen für Balance (nur Vorschläge, nichts eingebaut)
- Morrgan (Wald) entschärfen oder Wald-Boss-Phase prüfen: 6 % Boss-1-Quote im Wald gegenüber 43 bis 61 % in den anderen Biomen.
- Soulforger: Block-Karten schützen nicht genug (Taunt/Guard/Gegenwirkung ergänzen) oder Schaden ergänzen.
- Gladiator: Schaden oder Block an andere erhöhen (schwächster Tank, 19 %).
- Celestial: Überleben prüfen; viel Heilung, aber frühe Tode durch Archimedes (Raum 10 und Boss 2).
- Melody: bleibt unauffällig; keine Änderung nötig, bei Bedarf Heilung +10 %.
- Größere Stichprobe (800 Läufe) nur über Nacht auf freiem PC sinnvoll (6 bis 8 h); Chunking-Skript /tmp/sim7c/shard.sh (8 Jobs je Prozess, neuer Node-Prozess je Chunk, Start nur bei über 2,5 GB freiem RAM).

## Wiederholen
`cd /home/claude/dev; ./shard.sh` aus /tmp/sim7c: `for i in 0..9: nohup /tmp/sim7c/shard.sh $i &` (Jobs /tmp/sim7c/jobs$i.txt, SIM_BOT=2 FAST=1 SIM_MAX_SEC=900 node tools/sim.js g.html jobs <chunk> x x out.json). Max. 6 bis 8 Prozesse parallel (RAM).

### Zwischenstand 200 Läufe (neuer Build 0.9.14-dev, /tmp/sim7d, getrennt von den 150 Läufen oben)
```
runs 200 dec 200 won 5 boss1 34 %
{'night': (33, 15), 'desert': (28, 46), 'mountain': (53, 43), 'citadel': (39, 59), 'forest': (47, 9)}
[('Morrgan the Shapeshifter', 51), ('Malgrath, the Hollow King', 34), ('Vaelor, the Aegis Colossus', 33), ('Khepri, the Sun Devourer', 22), ('Archimedes Gearheart, the Clockwork King', 20), ('Mirage Djinn', 2)]
```
| Subklasse | n | Boss 1 | Sieg | Schaden | Heilung | Block | Eingesteckt | Ø Raum |
|---|---|---|---|---|---|---|---|---|
| dreamweaver | 26 | 50% | 12% | 185 | 5.9 | 19 | 12 | 19.0 |
| drunkmaster | 35 | 49% | 3% | 150 | 11.2 | 60 | 21 | 17.1 |
| deadeye | 31 | 48% | 3% | 99 | 1.5 | 29 | 12 | 16.6 |
| popidol | 27 | 48% | 4% | 126 | 2.8 | 34 | 11 | 16.7 |
| runebinder | 31 | 45% | 3% | 54 | 4.8 | 25 | 14 | 14.6 |
| knockout | 36 | 44% | 3% | 165 | 15.1 | 4 | 31 | 17.1 |
| templar | 32 | 41% | 6% | 128 | 9.9 | 99 | 17 | 15.4 |
| druid | 54 | 39% | 9% | 81 | 19.4 | 32 | 14 | 15.8 |
| deathbringer | 31 | 39% | 3% | 157 | 1.3 | 11 | 12 | 15.0 |
| tidecaller | 31 | 39% | 0% | 118 | 1.6 | 33 | 13 | 13.6 |
| chainweaver | 43 | 37% | 0% | 46 | 14.8 | 35 | 12 | 14.4 |
| melody | 50 | 34% | 0% | 10 | 19.5 | 29 | 12 | 14.8 |
| barbarian | 28 | 32% | 0% | 134 | 8.7 | 13 | 21 | 13.9 |
| rift | 22 | 32% | 5% | 108 | 9.6 | 48 | 14 | 14.9 |
| celestial | 48 | 29% | 0% | 64 | 27.8 | 10 | 17 | 13.1 |
| dissrapper | 28 | 29% | 0% | 78 | 0.8 | 36 | 12 | 12.7 |
| nightfighter | 32 | 28% | 3% | 131 | 1.5 | 32 | 18 | 13.1 |
| stormweaver | 33 | 27% | 0% | 135 | 0.3 | 38 | 11 | 12.9 |
| gladiator | 34 | 26% | 0% | 134 | 1.6 | 56 | 14 | 12.4 |
| elemental | 29 | 24% | 0% | 132 | 1.6 | 30 | 12 | 14.1 |
| thief | 29 | 24% | 3% | 116 | 0.9 | 31 | 11 | 13.6 |
| assassin | 27 | 22% | 4% | 145 | 1.7 | 18 | 10 | 12.9 |
| soulforger | 27 | 15% | 0% | 37 | 0.4 | 99 | 12 | 11.2 |
| acolyte | 27 | 15% | 0% | 116 | 2.8 | 42 | 12 | 12.3 |

### Zwischenstand 400 Läufe (neuer Build 0.9.14-dev, /tmp/sim7d, getrennt von den 150 Läufen oben)
```
runs 404 dec 404 won 10 boss1 35 %
{'desert': (63, 51), 'night': (76, 25), 'citadel': (81, 54), 'forest': (93, 10), 'mountain': (91, 43)}
[('Morrgan the Shapeshifter', 100), ('Malgrath, the Hollow King', 71), ('Vaelor, the Aegis Colossus', 64), ('Khepri, the Sun Devourer', 44), ('Archimedes Gearheart, the Clockwork King', 43), ('Storm Rune-Shaman', 5)]
```
| Subklasse | n | Boss 1 | Sieg | Schaden | Heilung | Block | Eingesteckt | Ø Raum |
|---|---|---|---|---|---|---|---|---|
| drunkmaster | 69 | 55% | 4% | 166 | 11.8 | 70 | 20 | 19.3 |
| dreamweaver | 57 | 51% | 9% | 185 | 6.4 | 20 | 12 | 19.2 |
| rift | 53 | 47% | 6% | 118 | 9.0 | 56 | 13 | 17.9 |
| runebinder | 60 | 45% | 5% | 57 | 4.7 | 29 | 14 | 16.3 |
| deathbringer | 59 | 44% | 3% | 164 | 1.4 | 19 | 12 | 15.9 |
| deadeye | 59 | 44% | 2% | 100 | 1.7 | 30 | 12 | 16.8 |
| druid | 104 | 42% | 9% | 79 | 19.6 | 31 | 13 | 16.6 |
| knockout | 70 | 41% | 4% | 162 | 14.4 | 4 | 31 | 16.5 |
| tidecaller | 62 | 40% | 0% | 125 | 2.0 | 34 | 13 | 14.3 |
| templar | 67 | 37% | 3% | 123 | 9.7 | 95 | 18 | 14.9 |
| melody | 97 | 36% | 0% | 9 | 16.7 | 33 | 11 | 15.4 |
| barbarian | 56 | 36% | 2% | 131 | 10.6 | 13 | 21 | 15.5 |
| popidol | 58 | 34% | 2% | 120 | 2.9 | 34 | 12 | 14.9 |
| nightfighter | 65 | 34% | 2% | 145 | 2.0 | 32 | 20 | 14.9 |
| celestial | 99 | 33% | 1% | 66 | 29.3 | 12 | 17 | 14.5 |
| dissrapper | 60 | 32% | 3% | 87 | 0.9 | 34 | 12 | 14.3 |
| chainweaver | 95 | 32% | 0% | 47 | 14.9 | 34 | 12 | 14.2 |
| elemental | 56 | 30% | 0% | 135 | 1.6 | 30 | 12 | 14.5 |
| gladiator | 63 | 29% | 0% | 137 | 2.0 | 55 | 13 | 13.0 |
| stormweaver | 61 | 28% | 0% | 127 | 0.9 | 40 | 11 | 13.0 |
| thief | 59 | 27% | 2% | 127 | 1.3 | 31 | 12 | 14.7 |
| acolyte | 54 | 19% | 0% | 112 | 2.5 | 40 | 12 | 12.5 |
| soulforger | 60 | 17% | 2% | 40 | 0.4 | 110 | 13 | 12.2 |
| assassin | 54 | 17% | 2% | 131 | 1.1 | 16 | 10 | 12.0 |


## Neu auf Stand 0.9.15 (Morrgan entschärft), Zwischenstand
```
runs 200 decided 200 won 2 boss1 38 % >20 22 >30 11
biome boss1 {'mountain': (39, 44), 'desert': (44, 43), 'night': (35, 29), 'forest': (41, 7), 'citadel': (41, 63)}
killers [('Morrgan the Shapeshifter', 42), ('Malgrath, the Hollow King', 36), ('Khepri, the Sun Devourer', 34), ('Vaelor, the Aegis Colossus', 26), ('Archimedes Gearheart, the Clockwork King', 17), ('Bramble Golem', 4), ('Storm Rune-Shaman', 4), ('Granite Sentinel', 3)]
dreamweaver 28 19.5 win 0% b1 54% b2 36% | 185.8 5.8 4.0 19.6 12.7 27.3 13.2 [('Morrgan the Shapeshifter', 8), ('Vaelor, the Aegis Colossus', 5)]
```
| Subklasse | n | Boss 1 | Sieg | Schaden | Heilung | Block | Eingesteckt | Ø Raum |
|---|---|---|---|---|---|---|---|---|
| dreamweaver | 28 | 54% | 0% | 186 | 5.8 | 20 | 13 | 19.5 |
| popidol | 30 | 50% | 3% | 107 | 3.7 | 31 | 12 | 18.0 |
| deadeye | 28 | 50% | 0% | 128 | 2.2 | 29 | 12 | 19.6 |
| drunkmaster | 31 | 48% | 3% | 173 | 9.5 | 71 | 19 | 19.5 |
| rift | 29 | 48% | 3% | 102 | 11.2 | 59 | 13 | 18.7 |
| dissrapper | 27 | 48% | 4% | 95 | 0.8 | 68 | 13 | 17.3 |
| druid | 59 | 46% | 3% | 84 | 23.4 | 27 | 14 | 17.5 |
| knockout | 35 | 43% | 0% | 154 | 13.1 | 2 | 31 | 16.7 |
| melody | 49 | 43% | 0% | 7 | 20.0 | 30 | 12 | 17.3 |
| soulforger | 31 | 42% | 0% | 40 | 0.8 | 123 | 14 | 16.2 |
| deathbringer | 29 | 41% | 0% | 167 | 1.2 | 14 | 12 | 15.7 |
| acolyte | 28 | 39% | 0% | 128 | 3.4 | 38 | 11 | 16.5 |
| templar | 37 | 38% | 0% | 105 | 8.1 | 73 | 15 | 15.7 |
| barbarian | 27 | 37% | 0% | 130 | 11.3 | 18 | 22 | 14.7 |
| nightfighter | 36 | 36% | 3% | 154 | 3.1 | 33 | 20 | 16.1 |
| stormweaver | 28 | 36% | 0% | 135 | 1.9 | 41 | 14 | 14.8 |
| elemental | 30 | 33% | 0% | 143 | 1.5 | 37 | 11 | 16.4 |
| celestial | 50 | 30% | 0% | 60 | 29.1 | 10 | 18 | 14.5 |
| chainweaver | 42 | 29% | 0% | 46 | 16.0 | 34 | 12 | 13.9 |
| runebinder | 29 | 28% | 0% | 53 | 6.3 | 27 | 16 | 12.8 |
| tidecaller | 27 | 26% | 0% | 123 | 2.7 | 33 | 13 | 13.4 |
| thief | 29 | 21% | 0% | 125 | 1.3 | 39 | 13 | 13.2 |
| assassin | 29 | 17% | 3% | 148 | 3.4 | 13 | 13 | 13.0 |
| gladiator | 32 | 16% | 0% | 130 | 2.3 | 51 | 15 | 11.1 |
