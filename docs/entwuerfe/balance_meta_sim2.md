# Balance-Messung 2 nach den Änderungen 0.9.18 bis 0.9.21 (21.12. abends)

**Kurzfassung:** Die heutigen Buffs sind in der Sim **nicht als Verbesserung sichtbar**, aber auch nichts ist kaputt: Gesamt liegt alles im Rauschen (Ø Raum Basis 13.8 → 12.9, voller Baum 18.1 → 17.5, beides innerhalb ±1). Gladiator steigt etwas, **Nightblade fällt weiter und ist jetzt klar die schwächste Subklasse**, Barbarian ist nicht zu stark, Acolyte ohne Baum unverändert schwach. Der Baum wirkt weiter deutlich zu stark (+4.0 bis +4.6 Räume, Boss 10 +33 bis +38 pp), die Kürzungen bleiben nötig.

## Methode
- Spielstand: gebaute HTML vom 21.12. 19:39 (Kopie `/tmp/bs/g.html`, enthält 0.9.18 bis 0.9.21 inkl. Counterstrike Zugende, Nightblade Invisible, Ambush, Lifebond, Bleed pro Treffer, Reaper-Execute, Barbarian-Boni, Fan/Shadow Clone 4 Treffer, Evil Thoughts Foil).
- Wie Teil B in `balance_meta_sim.md`: dieselben 36 Teams (`meta_sim_data/teams2.json`, Seeds 12000 bis 12035, je Tank + Heiler + 2 andere), Bot v2 (`SIM_BOT=2 FAST=1`), Normal, ohne Modifikatoren, **Deckel Raum 20**, Basis (kein Baum) und voller Baum (25 Punkte, `meta_jobs.py` `PRIO`). Jobliste mit `meta_jobs2.py` neu erzeugt (Teams identisch zur letzten Messung geprüft), 72 Läufe, 0 JS-Fehler, 0 Hänger, 0 Siege.
- Vorher-Daten: `meta_sim_data/runs_nachmessung.json` (out_r20:rbase/rfull) hat nur **24 der 36 Teams** gespeichert. Alt/neu-Vergleich daher nur auf diesen 24 gemeinsamen Teams, pro Subklasse nur 3 bis 6 Teams (Ridge ±ca. 1 bis 1.5 Räume). Zusätzlich eine Ridge-Schätzung für „jetzt“ auf allen 36 Teams.
- Neu: `tools/metasim/meta_an3.py` (Auswertung), `meta_chart3.py` (Diagramm). Rohdaten: `docs/entwuerfe/meta_sim_data2/` (`auswertung.md`, `runs.json`). Diagramm: `bilder/balance/meta_sim2.png`.

## Sim-Bot gegen die neuen Mechaniken (Prüfung vorher)
Der Bot spielt jede Karte auf einer Kopie des echten Spielzustands durch, neue Kartenwirkungen (Bleed pro Treffer, Execute, Barbarian-Boni auf Skills, Back Attack) sind daher automatisch dabei. Lücken:
1. **Gladiator `gcounter`**: Bewertung `0.15·Block + 0.4·gcounter`. Counterstrike entsteht jetzt erst bei Zugende (33 % des Blocks). Der Bot sieht den Bonus erst nach dem Zugende, wertet Block also weiter nur als Verteidigung plus 0.15. Er „spart“ Block nicht gezielt, um den ersten Angriff zu verstärken. Eher leichte Unterschätzung (Gladiator wirkt in der Sim etwas schwächer als mit Spielerwissen).
2. **Nightblade Start-Invisible**: `invis` ist mit 3 gewichtet, der Bot priorisiert aber keine Karte, die Invisible in Runde 1 ausnutzt (erster Angriff +50 %). Er spielt, was die Vorschau am besten bewertet. Leichte Unterschätzung möglich.
3. **Barbarian**: `B2SPEC` bewertet nur die HP-Stufen (`krStage`), der Skill-Schaden steckt in der Vorschau. Keine Lücke bei der Wirkung, aber der Bot gibt dem Barbarian keinen Anreiz, bewusst unter 75/50/25 % HP zu fallen.
4. Ambush (+2 Energie, +1 Karte in Runde 1), Lifebond: wirken im Kampfzustand, Bot nutzt sie ohne Sonderregel (Energie 5 sparen gilt weiter).
Keine der Lücken erklärt den Nightblade-Rückgang allein; sie sind **keine Fehlabbildung, die Zahlen verfälscht** (nur kleine Unterschätzung für Gladiator/Nightblade).

## 1. Gesamt (Deckel 20)
| | Basis vorher (24 Teams) | Basis jetzt (24 / 36 Teams) | Voll vorher | Voll jetzt (24 / 36) |
|--|--|--|--|--|
| Ø Raum | 13.79 | 12.92 / 12.94 | 18.08 | 17.50 / 16.94 |
| Boss 10 geschlagen | 42 % | 38 % / 36 % | 83 % | 75 % / 69 % |
| Raum 15+ | 38 % | 33 % / 33 % | 79 % | 75 % / 69 % |
- Gepaart jetzt minus vorher: Basis Δ Raum −0.88 ±0.96, Voll −0.58 ±1.22. Kein Signal (p groß), Tendenz leicht abwärts wie schon in Messung 1.
- **Baum-Effekt**: vorher +4.29 ±1.15 Räume / +42 pp (24 Teams), jetzt +4.58 ±1.48 / +38 pp ±16 (24 Teams), +4.00 ±1.19 / +33 pp ±13 (36 Teams). Unverändert hoch, Ziel +10 bis 15 pp.
- Sterbeorte: Raum 10 (Morrgan 15, Malgrath 9, Vaelor 6, Archimedes 2, Khepri 1) wie zuvor, Siege 0.

## 2. Je Subklasse (Ø Raum, gleiche 24 Teams; Ridge partnerbereinigt; vollständig in `meta_sim_data2/auswertung.md`)
| Subklasse | Basis Raum alt → neu | Boss 10 Basis | Voll Raum alt → neu | Boss 10 Voll | Ridge alle 36 (Basis / Voll) |
|--|--|--|--|--|--|
| Gladiator | 12.5 → 13.8 | 25 → 50 % | 12.5 → 15.0 | 25 → 50 % | −0.5 / −0.8 |
| Nightblade (assassin) | 14.3 → 10.0 | 67 → 0 % | 16.7 → 13.3 | 67 → 33 % | **−2.2 / −2.0** (schwächste) |
| Acolyte | 10.0 → 10.0 | 0 → 0 % | 14.7 → 20.0 | 67 → 100 % | −0.2 / +2.2 |
| Barbarian | 13.3 → 13.3 | 33 → 33 % | 18.0 → 16.7 | 100 → 67 % | −0.7 / −1.2 |
| Thornwarden | 10.6 → 10.0 | 20 → 0 % | 20.0 → 18.0 | 100 → 80 % | −1.6 / +0.1 |
| Drunk Master | 16.6 → 12.2 | 80 → 40 % | 20.0 → 14.0 | 100 → 40 % | +0.9 / −0.3 |
| Runebinder | 20.0 → 12.0 | 100 → 67 % | 16.7 → 13.3 | 67 → 33 % | +0.6 / −1.7 |
- **Top 3 ohne Baum (alle 36, Ridge):** Celestial +2.0, Rift +1.9, Deathbringer +1.9 (dann Druid +1.3, Stormweaver +1.1). **Flop 3:** Nightblade −2.2, Thornwarden −1.6, Melody −1.3 (Chainweaver −1.2, Dreamweaver −1.0).
- **Top 3 voller Baum:** Acolyte +2.2, Deadeye +1.2, Chainweaver +1.3 / Dissrapper +1.0 / Thief +1.1. **Flop 3:** Nightblade −2.0, Runebinder −1.7, Barbarian −1.2 (Gladiator −0.8, Elemental −0.8, Knockout −0.8).
- Die Rangfolge hat sich gegenüber Messung 1 stark umgestellt (Runebinder von +2.3 auf +0.6, Drunk Master von +1.6 auf +0.9): bestätigt, dass die Einzelwerte mit 5 bis 8 Teams großes Rauschen tragen. Belastbar sind nur Muster, die in beiden Messungen gleich sind: **Thornwarden und Chainweaver/Dreamweaver schwach ohne Baum, Gladiator und Nightblade schwach mit Baum, Celestial/Deathbringer oben**.

## 3. Haben die heutigen Buffs gewirkt?
- **Gladiator (Counterstrike Zugende, MCR 40 %):** ja, deutlich in der richtigen Richtung. Ø Raum Basis +1.3, voller Baum +2.5, Boss 10 mit Baum 25 → 50 %, Ridge voll −2.9 → −1.2. Mit dem Baum noch unter dem Schnitt, aber nicht mehr Schlusslicht. n klein (7 Teams), Tendenz statt Beweis.
- **Nightblade (Start Invisible, Throat Slit 9/11):** **nein**, das Gegenteil: Basis 14.3 → 10.0 (Boss 10 67 → 0 %, 4 von 5 Teams sterben am Raum-10-Boss), mit Baum 16.7 → 13.3. Alle 36 Teams: Ridge −2.2 / −2.0, damit **schwächste Subklasse in beiden Konfigurationen**. n=5 und 2 der 5 Teams sind im alten Satz nicht dabei, trotzdem klares Signal. Ursache nicht eingegrenzt (Passiv wirkt nur bei Kills, Boss-Kämpfe haben wenige; Invisible Runde 1 gibt dem Boss-Kampf nur einen Schlag; Bot nutzt es nicht gezielt, siehe Lücke 2).
- **Acolyte (Corrupted Strike 7/9, Isolation 2 Energie):** ohne Baum unverändert Schlusslicht-Bereich (Basis 10.0, Boss 10 0 %, Ridge −0.2 über 36), **mit Baum plötzlich oben** (14.7 → 20.0, Ridge +2.2). Heißt: Karten allein reichen nicht, der Passiv-Nachteil (Zug und alle Energie verlieren) bleibt das Problem in der Basis; der Baum (VC Block bei Corrupted Mind) gleicht es aus.
- **Barbarian: nicht zu stark.** Basis 13.3 unverändert, mit Baum 18.0 → 16.7 (Ridge −0.7 / −1.2, Boss 10 mit Baum 100 → 67 %). Die Boni auf alle Schadenskarten haben ihn nicht über den Schnitt gehoben.
- **Nightblade nicht zu stark** (siehe oben, sondern zu schwach).

## 4. Offene Vorschläge (`vorschlaege_balance_meta.md`) – noch nötig?
| Vorschlag | Einschätzung | Begründung |
|--|--|--|
| Taunting Presence 2 → 1 (Thornwarden) | **ja** | Thornwarden bleibt in beiden Messungen schwach ohne Baum (Ridge −2.2 / −1.6, Boss 10 0 bis 14 %). |
| Whispers in the Dark 6/3 (Dreamweaver) | **optional, niedrig** | Basis Ridge −1.6 → −0.1 (24 Teams), −1.0 (36): halb im Rauschen, mit Baum Mittelfeld. Erst wenn Dreamweaver in einer 3. Messung unten bleibt. |
| Sobering Slap Heilung 6 → 4 (Drunk Master) | **nein** | Nicht mehr oben (Ridge +1.6 → +0.9 / mit Baum −0.3), Boss 10 mit Baum nur 40 %. Kein Nerf nötig. |
| Talentbaum kürzen (Hardy, Toughness, Brace, Greater Reforge, Füllknoten) | **ja, weiter nötig** | Baum +4.0 bis 4.6 Räume und +33 bis 38 pp, Ziel +10 bis 15 pp. Alle Messungen zeigen es gleich (Hebel Gesamtumfang, nicht Einzelknoten). Danach mit denselben 36 Teams nachmessen (diese Jobliste liegt fertig, ca. 1 Stunde). |
| Gladiator VC (2 → 4 Block) / MCR (+3 auch bei 0 Block) | **MCR schon durch Counterstrike-Änderung erledigt, VC optional** | Gladiator hat sich verbessert; mit Baum noch leicht unter dem Schnitt (−0.8). Erst VC testen, falls er nach der Baum-Kürzung hinten bleibt. |
| Nightblade VC (Kill heilt 5 → Heilung aus Invisible-Angriffen) und SCR | **ja, dringend** | Schwächste Subklasse in beiden Konfigurationen. Bessere Hebel sind wahrscheinlich Karten/Passiv für Bosskämpfe (Kill-Effekte greifen dort selten), die beiden Klassenknoten helfen mit Baum. Danach gezielt nachmessen (mindestens 10 Teams mit Nightblade). |
| Acolyte VC / MCR (25+ Corruption) | **VC nein, MCR/Passiv-Vorschlag Nr. 9 prüfen** | Mit Baum jetzt +2.2 (kein Bedarf). Das Problem liegt ohne Baum im Passiv (Basis 10.0, Boss 10 0 %): Vorschlag 9 (Corrupted Mind nur 2 Energie statt alle) ist wirksamer als Knoten. |

## Grenzen
Pro Subklasse 5 bis 8 Teams, Ridge ±1 bis 1.5 Räume; Bot gewinnt nie (Deckel 20); 12 der 36 Teams hatten keine Vorher-Läufe. Für belastbare Aussagen zu einer einzelnen Subklasse: je 15 Teams, gezielt für Nightblade, Thornwarden, Acolyte, Gladiator.
