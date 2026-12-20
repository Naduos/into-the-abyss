# 7b Balance-Sim: Vierer-Teams mit 1 Tank und 1 Healer

**Qualität vorab (wichtig):** Nur 109 Läufe (Ziel war über 866). Der PC war durch andere Agenten überlastet (Load 27 bis 68, RAM voll, später auf 6 Sim-Prozesse gedrosselt): ein Lauf brauchte 100 bis 420 s statt 30 s. 47 von 109 Läufen sind am 420-s-Zeitlimit abgebrochen (zensiert, meist mitten im Boss-1-Kampf, Raum 10) und zählen nicht als verloren. Quoten stammen aus den 62 entschiedenen Läufen, je Subklasse n = 4 bis 19. Standardfehler 10 bis 20 Prozentpunkte: nur grobe Hinweise, keine Beschlüsse. Davon 18 Läufe aus einem ersten Start ohne Soulbinder-Subklassen (gleiches Schema).
Aufbau: Bot sim_bot2 (sim_bot.js unverändert, kein Spielcode geändert), Normal, Zufalls-Seeds/Biome. Team: 1 Tank (Templar, Gladiator, Knockout, Drunk Master, Nightfighter, Soulforger) + 1 Healer (Druid, Celestial, Melody, Chainweaver), 2 weitere Plätze rotierend (alle übrigen Subklassen inkl. Runebinder, Knockout und die Soulbinder-Subklassen; Soulbinder sind spielbar, der Bot spielt sie: Chainweaver, Runebinder, Soulforger haben Spielzüge, Schaden/Block/Heilung). Rollen aus `SPEC_ROLES`, primäre Rolle zählt. Rohdaten /tmp/sim7b/out*.json, Auswertung /tmp/sim7b/an.py, an.txt; Grafik 7b_siegquote.png.

## Gesamt
- Siege 0 von 109 (wie Bericht 7: der Bot gewinnt nie). Entschiedene Läufe: 55 von 62 enden in Raum 10 (Boss 1), also ca. 89 %. Boss 1 geschlagen ca. 11 % (alle 4er-Teams mit Tank und Healer). Bericht 7 hatte bei gemischten Vierern 30 %: mit der Pflichtbesetzung ist es also nicht besser, trotz Tank und Healer.
- Killer (entschieden): Morrgan 20, Malgrath 15, Vaelor 9, Khepri 8, Archimedes 6. Morrgan (Wald) ist hier der Hauptkiller. Raum 20: 3 Tode, kein Lauf über Raum 25.
- Biom des ersten Kampfes: Wald 22 Läufe (nur 2 über Boss 1), Nacht 16, Berge 9, Wüste 7, Citadel 8.
- Keine Hänger (stuck 0). Jeder Lauf meldet `evoptfx setTransform of null` (jsdom, Sim-Artefakt wie in Bericht 7).

## Tabelle je Subklasse (Werte je gespieltem Raum; Boss 1 = Anteil der entschiedenen Läufe, die über Raum 10 kamen)
| Subklasse | Rolle | n (entschieden) | Boss 1 geschlagen | Schaden | Heilung (an andere) | Block (an andere) | Debuffs | Eingesteckt |
|---|---|---|---|---|---|---|---|---|
| Gladiator | Tank | 16 (12) | 25 % | 132 | 1,5 (0,5) | 51 (0) | 3 | 14 |
| Knockout Champion | Tank | 21 (12) | 17 % | 145 | 13,5 (0) | 3 (0,7) | 2,5 | 27 |
| Nightfighter | Tank | 20 (12) | 8 % | 130 | 2,6 (1,2) | 37 (17) | 23 | 16 |
| Drunk Master | Tank | 23 (10) | 0 % | 118 | 7,8 (0,6) | 52 (3) | 23 | 16 |
| Templar (Thornwarden) | Tank | 15 (6) | 0 % | 122 | 11,5 (6,8) | 96 (25) | 1 | 16 |
| Soulforger | Tank/Support | 12 (8) | 0 % | 32 | 0,1 (0) | 95 (80) | 2 | 10 |
| Druid | Heal | 30 (14) | 21 % | 71 | 18,7 (13,7) | 27 (19) | 15 | 10 |
| Celestial | Heal | 29 (19) | 11 % | 58 | 23,0 (16,6) | 12 (9) | 2 | 15 |
| Chainweaver | Heal | 23 (13) | 8 % | 48 | 15,2 (10,9) | 32 (24) | 2 | 10 |
| Melody | Heal | 25 (14) | 0 % | 8 | 15,9 (11,3) | 26 (19) | 1 | 10 |
| Runebinder | Support | 13 (4) | 25 % (n zu klein) | 51 | 4 (3) | 21 (15) | 2 | 8 |
| Rift | Support | 16 (12) | 17 % | 94 | 9 (6) | 56 (39) | 8 | 13 |
| Pop Idol | Support/DPS | 14 (6) | 17 % | 118 | 3 (2) | 36 (23) | 4 | 10 |
| Diss Rapper | Support | 19 (14) | 14 % | 60 | 1 (0,3) | 31 (22) | 6 | 12 |
| Dreamweaver | DPS/Supp | 15 (10) | 10 % | 123 | 3 (2) | 16 (11) | 21 | 9 |
| Deadeye | DPS/Supp | 15 (9) | 0 % | 102 | 2 (1) | 26 (18) | 38 | 9 |
| Deathbringer | DPS | 19 (12) | 17 % | 152 | 1 | 11 (5) | 64 | 12 |
| Elemental | DPS | 14 (9) | 11 % | 108 | 1,5 | 32 (22) | 22 | 10 |
| Acolyte | DPS | 17 (9) | 11 % | 110 | 3,5 | 42 (23) | 2 | 12 |
| Stormweaver | DPS | 17 (11) | 9 % | 127 | 0 | 45 (24) | 1 | 10 |
| Barbarian | DPS | 18 (9) | 0 % | 127 | 8 | 15 (2) | 14 | 18 |
| Assassin (Nightblade) | DPS | 13 (6) | 0 % | 131 | 2 | 17 (7) | 6 | 9 |
| Thief | DPS | 12 (8) | 0 % | 94 | 1 | 28 (20) | 1 | 11 |
| Tidecaller | DPS | 16 (5) | 0 % | 113 | 1 | 36 (25) | 4 | 10 |
Alle Boss-1-Quoten liegen bei n 4 bis 19 innerhalb des Rauschens. Nur grobe Muster zählen.

## Auffälligkeiten
1. Die Pflichtbesetzung hilft kaum: Teams mit Tank und Healer schlagen Boss 1 nur in ca. 11 %. Healer heilen real (Druid/Celestial/Chainweaver/Melody 15 bis 23 Heilung je Raum, davon fast alles an andere), Tanks blocken (Templar 96, Soulforger 95 je Raum). Eingesteckter Schaden ist über alle ähnlich (9 bis 27). Das deutet auf Boss-Schaden/Boss-Phasen statt auf Rollenmangel; Boss 1 bleibt der Engpass (wie in Bericht 7).
2. Bot spielt Rollen brauchbar: Healer heilen, Soulforger blockt viel für andere. Auffällig: Knockout Champion blockt kaum (3 je Raum) und steckt am meisten ein (27), Gladiator blockt nur für sich (0 an andere). Das passt zu ihren Designs; als Tank taugt der Bot sie schlecht: Hypothese, dass der Bot Knockout nicht als Tank spielt (Guard/Fury) oder dass die Karten wenig Block geben.
3. Melody: 8 Schaden je Raum, 0 % Boss 1 (n 14), Heilung 16 (nicht höher als Chainweaver/Celestial). Als Healer unterdurchschnittlich beim Überleben. Hypothese: mehr Heilung oder Block auf Melody-Karten, kein Schadenszwang.
4. Soulforger (Tank/Support): nur 0,1 Heilung, 32 Schaden, aber 95 Block (80 an andere); 0 % Boss 1 (n 8), 75 % Tode im ersten Boss. Block ist hoch, schützt aber offenbar nicht genug. Hypothese: Block-Karten stärker oder Taunt/Guard dazu.
5. Drunk Master und Templar (Tank): 0 % Boss 1, aber nur n 10 bzw. 6. Templar hat dagegen den meisten Block (96). Zu wenig Daten für eine Aussage; Hypothese aus Bericht 7 (Thornwarden zu stark) bestätigt sich in diesem Setup nicht.
6. Schwach bei Schaden: Assassin 131 (viel), aber 0 % Boss 1. Barbarian 127 (hoch, aber viel Eingesteckt 18). Tidecaller 113, 0 % bei n 5. Deathbringer 152 Schaden und 64 Debuffs je Raum ist stärkster DPS.
7. Zensur: 47 Läufe brauchten über 420 s, vermutlich Boss-1-Kämpfe mit Bossen, die mit Block/Heilung sehr lange dauern (viele Runden). Das ist selbst ein Befund: lange Kämpfe gegen Boss 1 mit Tank und Healer; mit Rauschen verlässlicher mit ruhigem PC messen.

## Wertvorschläge als Hypothesen (nicht ändern ohne größere Messung)
- Boss 1 (Morrgan, Malgrath) kurz entschärfen? Erst mit Menschtest und größerer Messung; hier nur 62 entschiedene Läufe.
- Melody: Heilung/Block pro Karte um ca. 15 bis 20 % erhöhen (Überleben statt Schaden).
- Soulforger: Block-Karten oder Taunt stärker (viel Block, wenig Wirkung).
- Knockout Champion: prüfen, ob Guard/Block als Tank gedacht ist; Bot-Fehler ausschließen.
- Tidecaller: bleibt Kandidat für Buff (n 5, nicht belastbar).

## Wiederholen
Jobs /tmp/sim7b/jobs*.txt (2000 Jobs, Seeds ab 80000, Teams in /tmp/sim7b/teams.tsv), Generator /tmp/sim7b/gen.py, Start je Shard: `SIM_BOT=2 FAST=1 SIM_MAX_SEC=420 node tools/sim.js g.html jobs jobsN.txt x x outN.json`. Bei freiem PC bis 10 Prozesse und SIM_MAX_SEC=900; dann reichen ca. 3 h für 800 bis 1000 Läufe.
