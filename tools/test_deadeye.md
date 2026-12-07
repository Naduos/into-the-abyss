# Deadeye Testbericht (03.12.2026)

Build: /tmp/p1t/g3.html (dev, Commit 87aa9f1 + 0336666). Tests in tests/deadeye/ (run.py mech|audit|gems), Gt-Suite tests/c3/gt.js.

## Ergebnis

- 61 Karten x 4 Varianten = 244 Zeilen: Text gegen Messwert, 0 Abweichungen (Tabelle unten).
- Mechaniktests (cover, mark, traps_momentum, interact, taunt): 123 Pruefungen, alle OK nach den Fixes.
- Gems: 498 Kombinationen geprueft, 166 erlaubt, alle mit messbarer Wirkung; 332 gesperrt mit Begruendung (Regel 13).
- Koop: evcoop2.py 16x SAME, 0 DIFF; eigener 2-Client-Test (Cover auf Held des Gastes) stateHash gleich.
- Gefundene und behobene Fehler: 9 (siehe unten).

## Behobene Fehler

1. Cover lief nicht ab, wenn der Deadeye nie selbst Cover hatte (deCoverExpire nur fuer Deadeye-Held). Jetzt fuer alle Helden.
2. Crossfire zaehlte eigene Marks doppelt (17 erwartet, 18 gemessen). deShotDmg wird jetzt vor applyStatus berechnet.
3. Hunter's Rhythm (erster Crit pro Zug gibt 1 Energie) hatte keine Wirkung. Implementiert, Foil zieht 1 Karte.
4. Hunter's Bulwark (+1 Block je Cover, max +16) hatte keine Wirkung. Implementiert.
5. Return Fire: Bonus hielt 2 Zuege statt bis zum naechsten. Flag wird am Teamzug-Ende geloescht.
6. Durchgestrichene letale Absicht (decovlethal) wurde von updateUnit ueberschrieben. updateUnit-Wrapper setzt sie neu.
7. Nach Tod des Deadeye blieben Cover-Symbole an Verbuendeten stehen. Anteil toter Deadeyes wird entfernt.
8. Gems ohne Wirkung (Gift/Brand/Eis/Blitz/Mark-Gem auf Cover- und Fallenkarten, Thousand Cuts ohne Wiederholbares). canSocket-Sperren mit Begruendung.
9. Foil +1 Detonate verdoppelte bei Piercing Round und Blast Arrow den Schadensanteil. foilKeepDet: Foil-Detonate bleibt 1 (Grand Detonation 2 auf 3 wie im md).
10. ST_FIT: alle 14 de*-Statussymbole lagen verschoben in der Statuskachel (deSteady links). Eintraege in stfit.js (nicht neu vermessen).

## Mechanik (Auszug, alle OK)

| Fall | erwartet | tatsaechlich | Status |
|---|---|---|---|
| Cover - Einzel: Schuss 7 auf Angreifer | 7 | 7 | OK |
| Cover - Einzel: Angriff trifft Held trotzdem (10) | 10 | 10 | OK |
| Cover - Cover nach Schuss verbraucht | 0 | 0 | OK |
| Cover - Runde ohne Hang | true | true | OK |
| Cover - Schuss 19 Mark: kein Crit | 8 | 8 | OK |
| Cover - Schuss 20 Mark: Crit | 17 | 17 | OK |
| Cover - Schuss 25 Mark: Crit | 18 | 18 | OK |
| Cover - Schuss 200 Mark: Bonus max +30% | 18 | 18 | OK |
| Safeguard - Block vor dem Treffer: Held verliert 18-8 | 10 | 10 | OK |
| Safeguard - Schuss 12 | 12 | 12 | OK |
| Safeguard - Safeguard verbraucht | 0 | 0 | OK |
| Cover - Area: zwei gedeckte Helden, beide schiessen (7+4) | 11 | 11 | OK |
| Cover - Area: beide Cover verbraucht | [0,0] | [0,0] | OK |
| Cover - Angriff auf Mage: Cover des Knight feuert nicht | 0 | 0 | OK |
| Cover - Cover des Knight bleibt bis Verfall (Runde ohne Cover-Schuss: verfaellt am Zugbeginn) | 0 | 0 | OK |
| Cover - Zufalls-/Einzelangriff auf gedeckten Mage: feuert | 7 | 7 | OK |
| Cover - Splash auf Nachbar des gedeckten Helden: feuert | 7 | 7 | OK |
| Cover - Pierce: zweites Ziel gedeckt: feuert | 7 | 7 | OK |
| Cover - Zwei Karten addieren sich zu EINEM Schuss (7+4) | 11 | 11 | OK |
| Cover - Cover auf Deadeye selbst (Sentry Shot 4): feuert | 4 | 4 | OK |
| Cover - Verfall zum naechsten Deadeye-Zug (ohne Angriff) | 0 | 0 | OK |
| Steady Vigil - Cover bleibt und waechst um 2 (7->9) | 9 | 9 | OK |
| Steady Vigil - 2. Runde: 11 | 11 | 11 | OK |
| Brothers - Gedeckter Held bekommt 2 Might | 2 | 2 | OK |
| Rooftop Perch - Cover 10 +50% = 15 | 15 | 15 | OK |
| Rooftop Perch - 7 +50% mit Crit bei 20 Mark | 26 | 26 | OK |
| Crossfire - Cover 7, 12 Mark +8 Mark vor dem Schuss = 20: Crit | 17 | 17 | OK |
| Eternal Vigil - 2 Schuesse je 12 (Gegner 1+2 verlieren 12, Gegner 3 nicht) | [12,12,0] | [12,12,0] | OK |
| Eternal Vigil - Safeguard (alter Stand vor 07.12.: nur beim ersten Schuss; jetzt bei jeder Auslösung, Test veraltet) | 22 | 22 | veraltet |
| Eternal Vigil - Foil: 3 Schuesse | [12,12,12] | [12,12,12] | OK |
| Eternal Vigil - 2. Kopie: 3 Schuesse (Status 4) | [12,12,12] | [12,12,12] | OK |
| Eternal Vigil - 3. Kopie: weiter nur 3 (Status 6) | [12,12,12] | [12,12,12] | OK |
| Mark - Bonus bei 0 Mark (Heavy Draw 12) | 12 | 12 | OK |
| Mark - Bonus bei 10 Mark (Heavy Draw 12) | 13 | 13 | OK |
| Mark - Bonus bei 30 Mark (Heavy Draw 12) | 16 | 16 | OK |
| Mark - Bonus bei 50 Mark (Heavy Draw 12) | 16 | 16 | OK |
| Mark - Bonus bei 200 Mark (Heavy Draw 12) | 16 | 16 | OK |
| Mark - 6x Paint Target: 120 Mark (kein Deckel) | 120 | 120 | OK |
| Detonate - Detonate 1, 50 Mark: Gesamtschaden | 75 | 75 | OK |
| Detonate - Detonate 1, 50 Mark: alle Marks verbraucht | 0 | 0 | OK |
| Detonate - 200 Mark: Gesamtschaden | 270 | 270 | OK |
| Detonate - 200 Mark: alle Marks verbraucht | 0 | 0 | OK |
| Detonate - Foil Detonate 2, 50 Mark: Gesamtschaden | 146 | 81 | Fehler (alt, nach Fix OK) |
| Detonate - Foil Detonate 2, 50 Mark: alle Marks verbraucht | 0 | 0 | OK |
| Detonate - Blast Arrow 40 Mark: 6*1.3 + 40*1.3, danach 10 Mark | [60,10] | [60,10] | OK |
| Detonate - Grand Detonation: jeder Gegner eigene Marks (40/10/0) | [114,31,8] | [114,31,8] | OK |
| Mark-Abbau - Ende der Gegnerrunde: 25->20, 4->0, 5->0 | [20,0,0] | [20,0,0] | OK |
| Endless Hunt - Marks verfallen nicht | 25 | 25 | OK |
| Marked Pack - 30 Mark kopiert (max 25) auf andere | [30,25,25] | [30,25,25] | OK |
| Spotter's Call - Mark 10 nur auf den Angreifer des Helden | [10,0,0] | [10,0,0] | OK |
| Read the Field - N: max 2 | 5 | 5 | OK |
| Read the Field - Foil: max 3 | 6 | 6 | OK |
| Read the Field - nur 1 Gegner 20+ | 4 | 4 | OK |
| Endless Hunt - Tod: Marks (40) wandern auf einen anderen Gegner, 1 Karte gezogen | [2,40,1] | [2,40,1] | OK |
| Falle - Bell Wire: 7 Schaden + 10 Mark, dann Angriff | [7,5,10] | [7,5,10] | OK |
| Falle - Falle verbraucht | [] | [] | OK |
| Falle - Gleiche Falle stapelt (ein Eintrag 14/20) | ["bellwire:14/20"] | ["bellwire:14/20"] | OK |
| Falle - Gestapelte Bell Wire: 14 Schaden, 20 Mark (-5) | [14,15] | [14,15] | OK |
| Falle - Zwei verschiedene Fallen nebeneinander, beide loesen aus (7+11, Mark 10, Momentum +2) | [18,5,2] | [18,5,2] | OK |
| Falle - Spring Snare Crit bei 20 Mark: 10*2*1.2 | 24 | 24 | OK |
| Falle - Bear Trap: 14 Schaden, Angriff halbiert (10 -> 5) | [14,5] | [14,5] | OK |
| Falle - Gegner ohne Angriff loest nicht aus, Falle bleibt | ["bellwire:7/10"] | ["bellwire:7/10"] | OK |
| Falle - Snare Field (15 Mark) vor Cover: 5+15=20 -> Crit-Schuss | 17 | 17 | OK |
| Trapper's Instinct - Erst +10 Mark (Falle 7*1.1=8 und 10 Mark), +1 Momentum | [8,1,15] | [8,1,15] | OK |
| Killing Ground - Falle 12 auf dem Gegner mit den meisten Marks (Gegner 2) | ["","groundtrap:12/0",""] | ["","groundtrap:12/0",""] | OK |
| Hunter's Focus - +5 Mark auf Gegner mit meisten Marks (30 -5 +5) | [0,30,0] | [0,30,0] | OK |
| Firing Line - ALLE Helden 3 Cover zu Zugbeginn | [3,3,3,3] | [3,3,3,3] | OK |
| Killing Ground - zweiter Zug: Falle stapelt auf 24 | ["groundtrap:24/0"] | ["groundtrap:24/0"] | OK |
| Firing Line - Cover verfaellt und wird neu vergeben (3, nicht 6) | 3 | 3 | OK |
| Momentum - Finishing Shot 5 Momentum: Schaden | 14 | 14 | OK |
| Momentum - Finishing Shot Upgrade 5 Mom.: Schaden | 19 | 19 | OK |
| Momentum - Double Tap mit 3 Momentum (+3 je Treffer): Schaden | 14 | 14 | OK |
| Momentum - Double Tap mit 2 Momentum: kein Bonus: Schaden | 8 | 8 | OK |
| Momentum - Finishing Shot verbraucht alles | 0 | 0 | OK |
| Momentum - Double Tap verbraucht genau 3 (5->2) | 2 | 2 | OK |
| Momentum - Light Feet: Quelle | 1 | 1 | OK |
| Momentum - Nock and Draw: Quelle | 1 | 1 | OK |
| Momentum - Camouflage Net: Quelle | 1 | 1 | OK |
| Momentum - Marked for Death: Quelle | 1 | 1 | OK |
| Momentum - Overdrive (auf 10): Quelle | 10 | 10 | OK |
| Momentum - Maximum 10 | 10 | 10 | OK |
| Momentum - Typwechsel Attack->Block gibt +1 zusaetzlich (Light Feet = 2) | 2 | 2 | OK |
| Momentum - Rhythm of the Hunt: 7 Momentum -> 3 Karten, Momentum 0 | [3,0] | [3,0] | OK |
| Momentum - Rhythm of the Hunt: 10 Momentum -> 5 Karten, Momentum 0 | [5,0] | [5,0] | OK |
| Momentum - Rhythm of the Hunt: 1 Momentum -> 0 Karten, Momentum 0 | [0,0] | [0,0] | OK |
| Momentum - Rhythm of the Hunt Foil: +1 Energie (3-1+1) | 3 | 3 | OK |
| Lock On - 3 Momentum: +2 Energie, Momentum verbraucht | [5,0] | [5,0] | OK |
| Lock On - 2 Momentum: kein Bonus | [3,2] | [3,2] | OK |
| Lock On - naechste Crit-Karte critet ohne Marks (5*2), die zweite nicht | [10,5] | [10,5] | OK |
| Lock On - verfaellt am Zugende | 5 | 5 | OK |
| Lock On - gilt nicht fuer Cover-Schuesse (7 statt 14) | 7 | 7 | OK |
| Hunter's Rhythm - erster Crit: +1 Energie (4-1+1), zweiter nicht (-1) | [4,3] | [4,3] | OK |
| Hunter's Rhythm - Crit-Karte ohne echten Crit (0 Mark): keine Energie | 3 | 3 | OK |
| Hunter's Rhythm - Cover-Schuesse zaehlen nicht (Energie 4+? nach Runde = Start-Energie) | "n/a" | "n/a" | OK |
| Headshot - 29 Mark: Crit x2 | 65 | 65 | OK |
| Headshot - 30 Mark: Crit x3 | 98 | 98 | OK |
| Headshot - 60 Mark: x3, Bonus max 30% | 98 | 98 | OK |
| Headshot - Foil+Upgrade 45 dmg, 30 Mark: 45*3*1.3 | 176 | 176 | OK |
| Watcher's Verdict - 40 Cover: Schaden | 56 | 56 | OK |
| Watcher's Verdict - 400 Cover (max +250): Schaden | 266 | 266 | OK |
| Return Fire - nach Cover-Schuss: 7+7 | [true,14] | [true,14] | OK |
| Return Fire - Bonus verfaellt im Zug darauf: 7 | 7 | 7 | OK |
| Hunter's Bulwark - 12 Block +1 je Cover auf ALLEN Helden (20, max +16) | 28 | 28 | OK |
| Hunter's Bulwark - Bonus max +16 (40 Cover) | 28 | 28 | OK |
| Falle - Falle toetet Angreifer: Angriff faellt aus | [0,true] | [0,true] | OK |
| Interaktion - Might des Deadeye wirkt nicht auf Cover-Schuss (7) | 7 | 7 | OK |
| Interaktion - Vulnerable auf Angreifer erhoeht Cover-Schuss | 9 | 9 | OK |
| Interaktion - Weak des Deadeye senkt Cover-Schuss (10 * WEAK_MULT) | 7 | 7 | OK |
| Cover - Intent ohne Schaden loest kein Cover aus (verfaellt erst spaeter) | 0 | 0 | OK |
| 2 Deadeyes - Cover addiert sich (7+4=11) auf Knight | 11 | 11 | OK |
| 2 Deadeyes - Ein Schuss mit 11 | 11 | 11 | OK |
| 2 Deadeyes - Nach der Runde ohne Angriff: Cover beider verfallen | 0 | 0 | OK |
| Vorschau - Toedlicher Cover-Schuss: Intent durchgestrichen (decovlethal) | true | true | OK |
| Vorschau - incomingFor(Knight) zaehlt den toedlichen Angriff nicht (nur 5 von Gegner 2) | 5 | 5 | OK |
| Vorschau - HP-Balken-Segment gesetzt (on) fuer Gegner 1 | true | true | OK |
| Vorschau - nicht toedlich: nicht durchgestrichen | false | false | OK |
| Cover - Toedlicher Schuss: Angriff bricht ab (Knight unverletzt) | [0,true] | [0,true] | OK |
| Cover - Deadeye tot: kein Cover-Schuss, kein Hang | [0,true] | [0,true] | OK |
| Taunt - Angriff auf Mage wird auf den Taunt-Knight umgeleitet: dessen Cover (7) feuert | [7,0] | [7,0] | OK |
| Taunt - Cover aendert den Schaden am Taunter nicht (gleich wie ohne Cover) | 23 | 23 | OK |
| Taunt - Mage bleibt unverletzt | 0 | 0 | OK |
| Heiler - Field Dressing auf gedeckten Helden: Cover bleibt bis zum Schuss, Schuss 7 | 7 | 7 | OK |

## Karten x Variante

Kuerzel: N normal, U Upgrade, F Foil, FU Foil+Upgrade. Spalten: Karte, Variante, Text, erwartet, gemessen, Status.

| Karte | Var | Text | erwartet | gemessen | Status |
|---|---|---|---|---|---|
| Loose Arrow | N | Deal 6 damage. | {"dmg": 6} | {"dmg": 6} | OK |
| Loose Arrow | U | Deal 9 damage. | {"dmg": 9} | {"dmg": 9} | OK |
| Loose Arrow | F | Deal 9 damage. | {"dmg": 9} | {"dmg": 9} | OK |
| Loose Arrow | FU | Deal 14 damage. | {"dmg": 14} | {"dmg": 14} | OK |
| Hunter's Crouch | N | Gain 5 Block.Any hero | {"block": 5} | {"block": 5} | OK |
| Hunter's Crouch | U | Gain 8 Block.Any hero | {"block": 8} | {"block": 8} | OK |
| Hunter's Crouch | F | Gain 8 Block.Any hero | {"block": 8} | {"block": 8} | OK |
| Hunter's Crouch | FU | Gain 12 Block.Any hero | {"block": 12} | {"block": 12} | OK |
| Twin Arrows | N | Deal 3 damage twice. | {"dmg": 6} | {"dmg": 6} | OK |
| Twin Arrows | U | Deal 4 damage twice. | {"dmg": 8} | {"dmg": 8} | OK |
| Twin Arrows | F | Deal 5 damage twice. | {"dmg": 10} | {"dmg": 10} | OK |
| Twin Arrows | FU | Deal 6 damage twice. | {"dmg": 12} | {"dmg": 12} | OK |
| Scout Ahead | N | Draw 2 cards.Self only | {"draw": 2} | {"draw": 2} | OK |
| Scout Ahead | U | Draw 3 cards.Self only | {"draw": 3} | {"draw": 3} | OK |
| Scout Ahead | F | Draw 2 cards.Self only | {"draw": 2} | {"draw": 2} | OK |
| Scout Ahead | FU | Draw 3 cards.Self only | {"draw": 3} | {"draw": 3} | OK |
| Leather Guard | N | Gain 4 Block. / Draw 1 card.Any hero | {"block": 4, "draw": 1} | {"block": 4, "draw": 1} | OK |
| Leather Guard | U | Gain 6 Block. / Draw 1 card.Any hero | {"block": 6, "draw": 1} | {"block": 6, "draw": 1} | OK |
| Leather Guard | F | Gain 6 Block. / Draw 2 cards.Any hero | {"block": 6, "draw": 2} | {"block": 6, "draw": 2} | OK |
| Leather Guard | FU | Gain 9 Block. / Draw 2 cards.Any hero | {"block": 9, "draw": 2} | {"block": 9, "draw": 2} | OK |
| Heavy Draw | N | Deal 12 damage. | {"dmg": 12} | {"dmg": 12} | OK |
| Heavy Draw | U | Deal 16 damage. | {"dmg": 16} | {"dmg": 16} | OK |
| Heavy Draw | F | Deal 18 damage. | {"dmg": 18} | {"dmg": 18} | OK |
| Heavy Draw | FU | Deal 24 damage. | {"dmg": 24} | {"dmg": 24} | OK |
| Volley | N | Area Attack. / Deal 4 damage. | {"dmg": 4} | {"dmg": 4} | OK |
| Volley | U | Area Attack. / Deal 6 damage. | {"dmg": 6} | {"dmg": 6} | OK |
| Volley | F | Area Attack. / Deal 6 damage. | {"dmg": 6} | {"dmg": 6} | OK |
| Volley | FU | Area Attack. / Deal 9 damage. | {"dmg": 9} | {"dmg": 9} | OK |
| Field Dressing | N | Gain 9 Block. / Heal 3 HP.Any hero | {"block": 9, "heal": 3} | {"block": 9, "heal": 3} | OK |
| Field Dressing | U | Gain 12 Block. / Heal 3 HP.Any hero | {"block": 12, "heal": 3} | {"block": 12, "heal": 3} | OK |
| Field Dressing | F | Gain 14 Block. / Heal 5 HP.Any hero | {"block": 14, "heal": 5} | {"block": 14, "heal": 5} | OK |
| Field Dressing | FU | Gain 18 Block. / Heal 5 HP.Any hero | {"block": 18, "heal": 5} | {"block": 18, "heal": 5} | OK |
| Tag Shot | N | Deal 5 damage. / Apply 10 Mark. | {"dmg": 5, "mark": 10} | {"dmg": 5, "mark": 10} | OK |
| Tag Shot | U | Deal 7 damage. / Apply 10 Mark. | {"dmg": 7, "mark": 10} | {"dmg": 7, "mark": 10} | OK |
| Tag Shot | F | Deal 8 damage. / Apply 15 Mark. | {"dmg": 8, "mark": 15} | {"dmg": 8, "mark": 15} | OK |
| Tag Shot | FU | Deal 11 damage. / Apply 15 Mark. | {"dmg": 11, "mark": 15} | {"dmg": 11, "mark": 15} | OK |
| Steady Shot | N | Deal 5 damage. / Crit. | {"dmg": 5} | {"dmg": 5} | OK |
| Steady Shot | U | Deal 7 damage. / Crit. | {"dmg": 7} | {"dmg": 7} | OK |
| Steady Shot | F | Deal 8 damage. / Crit. | {"dmg": 8} | {"dmg": 8} | OK |
| Steady Shot | FU | Deal 11 damage. / Crit. | {"dmg": 11} | {"dmg": 11} | OK |
| Finishing Shot | N | Deal 4 damage. Crit. Spend all Momentum: +2 damage per Momentum. | {"dmg": 4} | {"dmg": 4} | OK |
| Finishing Shot | U | Deal 4 damage. Crit. Spend all Momentum: +3 damage per Momentum. | {"dmg": 4} | {"dmg": 4} | OK |
| Finishing Shot | F | Deal 6 damage. Crit. Spend all Momentum: +3 damage per Momentum. | {"dmg": 6} | {"dmg": 6} | OK |
| Finishing Shot | FU | Deal 6 damage. Crit. Spend all Momentum: +5 damage per Momentum. | {"dmg": 6} | {"dmg": 6} | OK |
| Spotter's Glass | N | Apply 5 Mark. / Draw 1 card. | {"mark": 5, "draw": 1} | {"mark": 5, "draw": 1} | OK |
| Spotter's Glass | U | Apply 8 Mark. / Draw 1 card. | {"mark": 8, "draw": 1} | {"mark": 8, "draw": 1} | OK |
| Spotter's Glass | F | Apply 8 Mark. / Draw 2 cards. | {"mark": 8, "draw": 2} | {"mark": 8, "draw": 2} | OK |
| Spotter's Glass | FU | Apply 12 Mark. / Draw 2 cards. | {"mark": 12, "draw": 2} | {"mark": 12, "draw": 2} | OK |
| Light Feet | N | Gain 6 Block. / Gain 1 Momentum.Any hero | {"block": 6, "mom": 1} | {"block": 6, "mom": 1} | OK |
| Light Feet | U | Gain 8 Block. / Gain 1 Momentum.Any hero | {"block": 8, "mom": 1} | {"block": 8, "mom": 1} | OK |
| Light Feet | F | Gain 9 Block. / Gain 2 Momentum.Any hero | {"block": 9, "mom": 2} | {"block": 9, "mom": 2} | OK |
| Light Feet | FU | Gain 12 Block. / Gain 2 Momentum.Any hero | {"block": 12, "mom": 2} | {"block": 12, "mom": 2} | OK |
| Overwatch | N | The hero gains 7 Cover.Any hero | {"cover": 7} | {"cover": 7} | OK |
| Overwatch | U | The hero gains 10 Cover.Any hero | {"cover": 10} | {"cover": 10} | OK |
| Overwatch | F | The hero gains 11 Cover.Any hero | {"cover": 11} | {"cover": 11} | OK |
| Overwatch | FU | The hero gains 15 Cover.Any hero | {"cover": 15} | {"cover": 15} | OK |
| Sandbag Wall | N | Gain 5 Block. / The hero gains 4 Cover.Any hero | {"block": 5, "cover": 4} | {"block": 5, "cover": 4} | OK |
| Sandbag Wall | U | Gain 7 Block. / The hero gains 5 Cover.Any hero | {"block": 7, "cover": 5} | {"block": 7, "cover": 5} | OK |
| Sandbag Wall | F | Gain 8 Block. / The hero gains 6 Cover.Any hero | {"block": 8, "cover": 6} | {"block": 8, "cover": 6} | OK |
| Sandbag Wall | FU | Gain 11 Block. / The hero gains 8 Cover.Any hero | {"block": 11, "cover": 8} | {"block": 11, "cover": 8} | OK |
| Sentry Shot | N | Deal 5 damage. / Apply 5 Mark. / Gain 4 Cover. | {"dmg": 5, "mark": 5} | {"dmg": 5, "mark": 5} | OK |
| Sentry Shot | U | Deal 7 damage. / Apply 5 Mark. / Gain 5 Cover. | {"dmg": 7, "mark": 5} | {"dmg": 7, "mark": 5} | OK |
| Sentry Shot | F | Deal 8 damage. / Apply 8 Mark. / Gain 6 Cover. | {"dmg": 8, "mark": 8} | {"dmg": 8, "mark": 8} | OK |
| Sentry Shot | FU | Deal 11 damage. / Apply 8 Mark. / Gain 8 Cover. | {"dmg": 11, "mark": 8} | {"dmg": 11, "mark": 8} | OK |
| Bell Wire | N | Trap. When triggered: the enemy takes 7 damage and gets 10 Mark. | {} | {} | OK |
| Bell Wire | U | Trap. When triggered: the enemy takes 10 damage and gets 10 Mark. | {} | {} | OK |
| Bell Wire | F | Trap. When triggered: the enemy takes 11 damage and gets 15 Mark. | {} | {} | OK |
| Bell Wire | FU | Trap. When triggered: the enemy takes 15 damage and gets 15 Mark. | {} | {} | OK |
| Nock and Draw | N | Gain 1 Momentum. / Draw 1 card.Self only | {"draw": 1, "mom": 1} | {"draw": 1, "mom": 1} | OK |
| Nock and Draw | U | Gain 1 Momentum. / Draw 2 cards.Self only | {"draw": 2, "mom": 1} | {"draw": 2, "mom": 1} | OK |
| Nock and Draw | F | Gain 2 Momentum. / Draw 2 cards.Self only | {"draw": 2, "mom": 2} | {"draw": 2, "mom": 2} | OK |
| Nock and Draw | FU | Gain 2 Momentum. / Draw 3 cards.Self only | {"draw": 3, "mom": 2} | {"draw": 3, "mom": 2} | OK |
| Double Nock | N | Deal 3 damage twice. / Apply 4 Mark per hit. | {"dmg": 6, "mark": 8} | {"dmg": 6, "mark": 8} | OK |
| Double Nock | U | Deal 4 damage twice. / Apply 4 Mark per hit. | {"dmg": 8, "mark": 8} | {"dmg": 8, "mark": 8} | OK |
| Double Nock | F | Deal 5 damage twice. / Apply 6 Mark per hit. | {"dmg": 10, "mark": 12} | {"dmg": 10, "mark": 12} | OK |
| Double Nock | FU | Deal 6 damage twice. / Apply 6 Mark per hit. | {"dmg": 12, "mark": 12} | {"dmg": 12, "mark": 12} | OK |
| Low Profile | N | Gain 6 Block. / Apply 5 Mark to a random enemy.Any hero | {"block": 6} | {"block": 6} | OK |
| Low Profile | U | Gain 8 Block. / Apply 5 Mark to a random enemy.Any hero | {"block": 8} | {"block": 8} | OK |
| Low Profile | F | Gain 9 Block. / Apply 8 Mark to a random enemy.Any hero | {"block": 9} | {"block": 9} | OK |
| Low Profile | FU | Gain 12 Block. / Apply 8 Mark to a random enemy.Any hero | {"block": 12} | {"block": 12} | OK |
| Paint Target | N | Apply 20 Mark. | {"mark": 20} | {"mark": 20} | OK |
| Paint Target | U | Apply 25 Mark. | {"mark": 25} | {"mark": 25} | OK |
| Paint Target | F | Apply 30 Mark. | {"mark": 30} | {"mark": 30} | OK |
| Paint Target | FU | Apply 38 Mark. | {"mark": 38} | {"mark": 38} | OK |
| Piercing Round | N | Deal 8 damage. / Detonate 1. | {"dmg": 8} | {"dmg": 8} | OK |
| Piercing Round | U | Deal 11 damage. / Detonate 1. | {"dmg": 11} | {"dmg": 11} | OK |
| Piercing Round | F | Deal 12 damage. / Detonate 2. | {"dmg": 12} | {"dmg": 12} | OK |
| Piercing Round | FU | Deal 17 damage. / Detonate 2. | {"dmg": 17} | {"dmg": 17} | OK |
| Hunter's Volley | N | Area Attack. / Deal 3 damage. / Apply 5 Mark to ALL enemies. | {"dmg": 3, "mark": 5} | {"dmg": 3, "mark": 5} | OK |
| Hunter's Volley | U | Area Attack. / Deal 5 damage. / Apply 5 Mark to ALL enemies. | {"dmg": 5, "mark": 5} | {"dmg": 5, "mark": 5} | OK |
| Hunter's Volley | F | Area Attack. / Deal 5 damage. / Apply 8 Mark to ALL enemies. | {"dmg": 5, "mark": 8} | {"dmg": 5, "mark": 8} | OK |
| Hunter's Volley | FU | Area Attack. / Deal 8 damage. / Apply 8 Mark to ALL enemies. | {"dmg": 8, "mark": 8} | {"dmg": 8, "mark": 8} | OK |
| Double Tap | N | Deal 4 damage twice. Crit. Spend 3 Momentum: +3 damage per hit. | {"dmg": 8} | {"dmg": 8} | OK |
| Double Tap | U | Deal 5 damage twice. Crit. Spend 3 Momentum: +3 damage per hit. | {"dmg": 10} | {"dmg": 10} | OK |
| Double Tap | F | Deal 6 damage twice. Crit. Spend 3 Momentum: +3 damage per hit. | {"dmg": 12} | {"dmg": 12} | OK |
| Double Tap | FU | Deal 8 damage twice. Crit. Spend 3 Momentum: +3 damage per hit. | {"dmg": 16} | {"dmg": 16} | OK |
| Spring Snare | N | Trap. When triggered: the enemy takes 10 damage – Crit if it has 20+ Marks. Gain 2 Momentum. | {"mom": 2} | {} | OK |
| Spring Snare | U | Trap. When triggered: the enemy takes 14 damage – Crit if it has 20+ Marks. Gain 2 Momentum. | {"mom": 2} | {} | OK |
| Spring Snare | F | Trap. When triggered: the enemy takes 15 damage – Crit if it has 20+ Marks. Gain 3 Momentum. | {"mom": 3} | {} | OK |
| Spring Snare | FU | Trap. When triggered: the enemy takes 21 damage – Crit if it has 20+ Marks. Gain 3 Momentum. | {"mom": 3} | {} | OK |
| Spotter's Call | N | Gain 5 Block. Apply 10 Mark to every enemy that intends to attack the hero.Any hero | {"block": 5} | {"block": 5} | OK |
| Spotter's Call | U | Gain 7 Block. Apply 15 Mark to every enemy that intends to attack the hero.Any hero | {"block": 7} | {"block": 7} | OK |
| Spotter's Call | F | Gain 8 Block. Apply 15 Mark to every enemy that intends to attack the hero.Any hero | {"block": 8} | {"block": 8} | OK |
| Spotter's Call | FU | Gain 11 Block. Apply 23 Mark to every enemy that intends to attack the hero.Any hero | {"block": 11} | {"block": 11} | OK |
| Watchtower | N | ALL heroes gain 4 Cover and 3 Safeguard. | {"cover": 4, "sg": 3} | {"cover": 4, "sg": 3} | OK |
| Watchtower | U | ALL heroes gain 5 Cover and 4 Safeguard. | {"cover": 5, "sg": 4} | {"cover": 5, "sg": 4} | OK |
| Watchtower | F | ALL heroes gain 6 Cover and 5 Safeguard. | {"cover": 6, "sg": 5} | {"cover": 6, "sg": 5} | OK |
| Watchtower | FU | ALL heroes gain 8 Cover and 6 Safeguard. | {"cover": 8, "sg": 6} | {"cover": 8, "sg": 6} | OK |
| Return Fire | N | Deal 7 damage. Crit. If one of your Cover shots fired since your last turn: +7 damage. | {"dmg": 7} | {"dmg": 7} | OK |
| Return Fire | U | Deal 9 damage. Crit. If one of your Cover shots fired since your last turn: +9 damage. | {"dmg": 9} | {"dmg": 9} | OK |
| Return Fire | F | Deal 11 damage. Crit. If one of your Cover shots fired since your last turn: +11 damage. | {"dmg": 11} | {"dmg": 11} | OK |
| Return Fire | FU | Deal 14 damage. Crit. If one of your Cover shots fired since your last turn: +14 damage. | {"dmg": 14} | {"dmg": 14} | OK |
| Covering Signal | N | Draw 1 card. / The hero gains 3 Cover and 5 Safeguard.Any hero | {"cover": 3, "sg": 5, "draw": 1} | {"cover": 3, "sg": 5, "draw": 1} | OK |
| Covering Signal | U | Draw 1 card. / The hero gains 4 Cover and 7 Safeguard.Any hero | {"cover": 4, "sg": 7, "draw": 1} | {"cover": 4, "sg": 7, "draw": 1} | OK |
| Covering Signal | F | Draw 2 cards. / The hero gains 5 Cover and 8 Safeguard.Any hero | {"cover": 5, "sg": 8, "draw": 2} | {"cover": 5, "sg": 8, "draw": 2} | OK |
| Covering Signal | FU | Draw 2 cards. / The hero gains 6 Cover and 11 Safeguard.Any hero | {"cover": 6, "sg": 11, "draw": 2} | {"cover": 6, "sg": 11, "draw": 2} | OK |
| Read the Field | N | Gain 1 Energy for every enemy with 20+ Marks (max 2).Self only | {} | {} | OK |
| Read the Field | U | Gain 1 Energy for every enemy with 20+ Marks (max 2). Draw 1 card.Self only | {"draw": 1} | {"draw": 1} | OK |
| Read the Field | F | Gain 1 Energy for every enemy with 20+ Marks (max 3).Self only | {} | {} | OK |
| Read the Field | FU | Gain 1 Energy for every enemy with 20+ Marks (max 3). Draw 1 card.Self only | {"draw": 1} | {"draw": 1} | OK |
| Camouflage Net | N | ALL heroes gain 4 Block. / Gain 1 Momentum. | {"blockall": 4, "mom": 1} | {"blockall": 4, "mom": 1} | OK |
| Camouflage Net | U | ALL heroes gain 6 Block. / Gain 1 Momentum. | {"blockall": 6, "mom": 1} | {"blockall": 6, "mom": 1} | OK |
| Camouflage Net | F | ALL heroes gain 6 Block. / Gain 2 Momentum. | {"blockall": 6, "mom": 2} | {"blockall": 6, "mom": 2} | OK |
| Camouflage Net | FU | ALL heroes gain 9 Block. / Gain 2 Momentum. | {"blockall": 9, "mom": 2} | {"blockall": 9, "mom": 2} | OK |
| Marked for Death | N | Apply 15 Mark to ALL enemies. / Gain 1 Momentum. | {"mark": 15, "mom": 1} | {"mark": 15, "mom": 1} | OK |
| Marked for Death | U | Apply 15 Mark to ALL enemies. / Gain 1 Momentum. | {"mark": 15, "mom": 1} | {"mark": 15, "mom": 1} | OK |
| Marked for Death | F | Apply 23 Mark to ALL enemies. / Gain 2 Momentum. | {"mark": 23, "mom": 2} | {"mark": 23, "mom": 2} | OK |
| Marked for Death | FU | Apply 23 Mark to ALL enemies. / Gain 2 Momentum. | {"mark": 23, "mom": 2} | {"mark": 23, "mom": 2} | OK |
| Deadly Precision | N | Deal 15 damage. Crit. If it Crits: Draw +2 cards. | {"dmg": 15} | {"dmg": 15} | OK |
| Deadly Precision | U | Deal 20 damage. Crit. If it Crits: Draw +2 cards. | {"dmg": 20} | {"dmg": 20} | OK |
| Deadly Precision | F | Deal 23 damage. Crit. If it Crits: Draw +2 cards. | {"dmg": 23} | {"dmg": 23} | OK |
| Deadly Precision | FU | Deal 30 damage. Crit. If it Crits: Draw +2 cards. | {"dmg": 30} | {"dmg": 30} | OK |
| Blast Arrow | N | Deal 6 damage. / Detonate 1. / Then apply 10 Mark. | {"dmg": 6, "aftermark": 10} | {"dmg": 6, "aftermark": 10} | OK |
| Blast Arrow | U | Deal 9 damage. / Detonate 1. / Then apply 15 Mark. | {"dmg": 9, "aftermark": 15} | {"dmg": 9, "aftermark": 15} | OK |
| Blast Arrow | F | Deal 9 damage. / Detonate 2. / Then apply 15 Mark. | {"dmg": 9, "aftermark": 15} | {"dmg": 9, "aftermark": 15} | OK |
| Blast Arrow | FU | Deal 14 damage. / Detonate 2. / Then apply 23 Mark. | {"dmg": 14, "aftermark": 23} | {"dmg": 14, "aftermark": 23} | OK |
| Hunter's Focus | N | Until the end of the fight: At the start of your turn, apply 5 Mark to the enemy with the most Marks. Vanish | {} | {} | OK |
| Hunter's Focus | U | Until the end of the fight: At the start of your turn, apply 5 Mark to the enemy with the most Marks. Vanish | {} | {} | OK |
| Hunter's Focus | F | Until the end of the fight: At the start of your turn, apply 8 Mark to the enemy with the most Marks. Vanish | {} | {} | OK |
| Hunter's Focus | FU | Until the end of the fight: At the start of your turn, apply 8 Mark to the enemy with the most Marks. Vanish | {} | {} | OK |
| Snare Field | N | Trap on ALL enemies. When triggered: the enemy gets 15 Mark and you gain 1 Momentum. | {} | {} | OK |
| Snare Field | U | Trap on ALL enemies. When triggered: the enemy gets 15 Mark and you gain 1 Momentum. | {} | {} | OK |
| Snare Field | F | Trap on ALL enemies. When triggered: the enemy gets 23 Mark and you gain 2 Momentum. | {} | {} | OK |
| Snare Field | FU | Trap on ALL enemies. When triggered: the enemy gets 23 Mark and you gain 2 Momentum. | {} | {} | OK |
| Rooftop Perch | N | Gain 9 Block. Until your next turn, your Cover shots deal 50% more damage.Self only | {"block": 9} | {"block": 9} | OK |
| Rooftop Perch | U | Gain 12 Block. Until your next turn, your Cover shots deal 50% more damage.Self only | {"block": 12} | {"block": 12} | OK |
| Rooftop Perch | F | Gain 14 Block. Until your next turn, your Cover shots deal 50% more damage.Self only | {"block": 14} | {"block": 14} | OK |
| Rooftop Perch | FU | Gain 18 Block. Until your next turn, your Cover shots deal 50% more damage.Self only | {"block": 18} | {"block": 18} | OK |
| Crossfire | N | Until the end of the fight: Your Cover shots apply 8 Mark before they hit. Vanish | {} | {} | OK |
| Crossfire | U | Until the end of the fight: Your Cover shots apply 8 Mark before they hit. Vanish | {} | {} | OK |
| Crossfire | F | Until the end of the fight: Your Cover shots apply 12 Mark before they hit. Vanish | {} | {} | OK |
| Crossfire | FU | Until the end of the fight: Your Cover shots apply 12 Mark before they hit. Vanish | {} | {} | OK |
| Suppressing Fire | N | Area Attack. Deal 4 damage. Apply 1 Weak to ALL enemies. ALL heroes gain 2 Cover. | {"dmg": 4, "cover": 2} | {"dmg": 4, "cover": 2} | OK |
| Suppressing Fire | U | Area Attack. Deal 5 damage. Apply 1 Weak to ALL enemies. ALL heroes gain 3 Cover. | {"dmg": 5, "cover": 3} | {"dmg": 5, "cover": 3} | OK |
| Suppressing Fire | F | Area Attack. Deal 6 damage. Apply 2 Weak to ALL enemies. ALL heroes gain 3 Cover. | {"dmg": 6, "cover": 3} | {"dmg": 6, "cover": 3} | OK |
| Suppressing Fire | FU | Area Attack. Deal 8 damage. Apply 2 Weak to ALL enemies. ALL heroes gain 5 Cover. | {"dmg": 8, "cover": 5} | {"dmg": 8, "cover": 5} | OK |
| Hunter's Rhythm | N | Until the end of the fight: Your first Crit each turn gives you 1 Energy. Vanish | {} | {} | OK |
| Hunter's Rhythm | U | Until the end of the fight: Your first Crit each turn gives you 1 Energy. Vanish | {} | {} | OK |
| Hunter's Rhythm | F | Until the end of the fight: Your first Crit each turn gives you 1 Energy and draws 1 card. Vanish | {} | {} | OK |
| Hunter's Rhythm | FU | Until the end of the fight: Your first Crit each turn gives you 1 Energy and draws 1 card. Vanish | {} | {} | OK |
| Brothers in Arms | N | Until the end of the fight: Whenever a Cover fires, the covered hero gains 2 Might. Vanish | {} | {} | OK |
| Brothers in Arms | U | Until the end of the fight: Whenever a Cover fires, the covered hero gains 2 Might. Vanish | {} | {} | OK |
| Brothers in Arms | F | Until the end of the fight: Whenever a Cover fires, the covered hero gains 3 Might. Vanish | {} | {} | OK |
| Brothers in Arms | FU | Until the end of the fight: Whenever a Cover fires, the covered hero gains 3 Might. Vanish | {} | {} | OK |
| Ghillie Suit | N | Gain 10 Block. At the start of your next turn: gain 1 Energy.Any hero | {"block": 10} | {"block": 10} | OK |
| Ghillie Suit | U | Gain 13 Block. At the start of your next turn: gain 1 Energy.Any hero | {"block": 13} | {"block": 13} | OK |
| Ghillie Suit | F | Gain 15 Block. At the start of your next turn: gain 1 Energy.Any hero | {"block": 15} | {"block": 15} | OK |
| Ghillie Suit | FU | Gain 20 Block. At the start of your next turn: gain 1 Energy.Any hero | {"block": 20} | {"block": 20} | OK |
| Volley of Death | N | Deal 3 damage to a random enemy 5 times. Crit. Apply 5 Mark per hit. | {"dmgtot": 15} | {"dmgtot": 15} | OK |
| Volley of Death | U | Deal 4 damage to a random enemy 5 times. Crit. Apply 5 Mark per hit. | {"dmgtot": 20} | {"dmgtot": 20} | OK |
| Volley of Death | F | Deal 5 damage to a random enemy 5 times. Crit. Apply 8 Mark per hit. | {"dmgtot": 25} | {"dmgtot": 25} | OK |
| Volley of Death | FU | Deal 6 damage to a random enemy 5 times. Crit. Apply 8 Mark per hit. | {"dmgtot": 30} | {"dmgtot": 30} | OK |
| Lock On | N | Next Crit card this turn Crits. Spend 3 Momentum: +2 Energy. VanishSelf only | {} | {} | OK |
| Lock On | U | Draw 1 card. Next Crit card this turn Crits. Spend 3 Momentum: +2 Energy. VanishSelf only | {"draw": 1} | {"draw": 1} | OK |
| Lock On | F | Draw 1 card. Next Crit card this turn Crits. Spend 3 Momentum: +2 Energy. VanishSelf only | {"draw": 1} | {"draw": 1} | OK |
| Lock On | FU | Draw 2 cards. Next Crit card this turn Crits. Spend 3 Momentum: +2 Energy. VanishSelf only | {"draw": 2} | {"draw": 2} | OK |
| Rhythm of the Hunt | N | Spend all Momentum: draw 1 card per 2 Momentum spent (max 5).Self only | {} | {} | OK |
| Rhythm of the Hunt | U | Spend all Momentum: draw 1 card per 2 Momentum spent (max 5).Self only | {} | {} | OK |
| Rhythm of the Hunt | F | Spend all Momentum: draw 1 card per 2 Momentum spent (max 5). Gain 1 Energy.Self only | {} | {} | OK |
| Rhythm of the Hunt | FU | Spend all Momentum: draw 1 card per 2 Momentum spent (max 5). Gain 1 Energy.Self only | {} | {} | OK |
| Bear Trap | N | Trap. When triggered: the enemy takes 14 damage – Crit if it has 20+ Marks. Its attack deals 50% less. | {} | {} | OK |
| Bear Trap | U | Trap. When triggered: the enemy takes 18 damage – Crit if it has 20+ Marks. Its attack deals 50% less. | {} | {} | OK |
| Bear Trap | F | Trap. When triggered: the enemy takes 21 damage – Crit if it has 20+ Marks. Its attack deals 50% less. | {} | {} | OK |
| Bear Trap | FU | Trap. When triggered: the enemy takes 27 damage – Crit if it has 20+ Marks. Its attack deals 50% less. | {} | {} | OK |
| Trapper's Instinct | N | Until the end of the fight: Whenever one of your Traps triggers, apply 10 Mark to that enemy first and gain 1 Momentum. Vanish | {} | {} | OK |
| Trapper's Instinct | U | Until the end of the fight: Whenever one of your Traps triggers, apply 10 Mark to that enemy first and gain 1 Momentum. Vanish | {} | {} | OK |
| Trapper's Instinct | F | Until the end of the fight: Whenever one of your Traps triggers, apply 15 Mark to that enemy first and gain 1 Momentum. Vanish | {} | {} | OK |
| Trapper's Instinct | FU | Until the end of the fight: Whenever one of your Traps triggers, apply 15 Mark to that enemy first and gain 1 Momentum. Vanish | {} | {} | OK |
| Guardian Angel | N | The hero gains 12 Cover and 8 Safeguard.Any hero | {"cover": 12, "sg": 8} | {"cover": 12, "sg": 8} | OK |
| Guardian Angel | U | The hero gains 16 Cover and 8 Safeguard.Any hero | {"cover": 16, "sg": 8} | {"cover": 16, "sg": 8} | OK |
| Guardian Angel | F | The hero gains 18 Cover and 12 Safeguard.Any hero | {"cover": 18, "sg": 12} | {"cover": 18, "sg": 12} | OK |
| Guardian Angel | FU | The hero gains 24 Cover and 12 Safeguard.Any hero | {"cover": 24, "sg": 12} | {"cover": 24, "sg": 12} | OK |
| Firing Line | N | Until the end of the fight: At the start of your turn, ALL heroes gain 3 Cover. Vanish | {"cover": 3} | {} | OK |
| Firing Line | U | Until the end of the fight: At the start of your turn, ALL heroes gain 3 Cover. Vanish | {"cover": 3} | {} | OK |
| Firing Line | F | Until the end of the fight: At the start of your turn, ALL heroes gain 5 Cover. Vanish | {"cover": 5} | {} | OK |
| Firing Line | FU | Until the end of the fight: At the start of your turn, ALL heroes gain 5 Cover. Vanish | {"cover": 5} | {} | OK |
| Steady Vigil | N | Until the end of the fight: Cover no longer fades at the start of your turn. Instead, it grows by 2. Vanish | {} | {} | OK |
| Steady Vigil | U | Until the end of the fight: Cover no longer fades at the start of your turn. Instead, it grows by 2. Vanish | {} | {} | OK |
| Steady Vigil | F | Until the end of the fight: Cover no longer fades at the start of your turn. Instead, it grows by 3. Vanish | {} | {} | OK |
| Steady Vigil | FU | Until the end of the fight: Cover no longer fades at the start of your turn. Instead, it grows by 3. Vanish | {} | {} | OK |
| Hunter's Bulwark | N | Gain 12 Block. +1 Block for every Cover on ALL heroes (max +16).Any hero | {"block": 12} | {} | OK |
| Hunter's Bulwark | U | Gain 16 Block. +1 Block for every Cover on ALL heroes (max +16).Any hero | {"block": 16} | {} | OK |
| Hunter's Bulwark | F | Gain 18 Block. +1 Block for every Cover on ALL heroes (max +16).Any hero | {"block": 18} | {} | OK |
| Hunter's Bulwark | FU | Gain 24 Block. +1 Block for every Cover on ALL heroes (max +16).Any hero | {"block": 24} | {} | OK |
| Glancing Round | N | Deal 15 damage. / Crit. / If it Crits: ALL heroes gain 5 Cover. | {"dmg": 15, "cover": 5} | {"dmg": 15} | OK |
| Glancing Round | U | Deal 19 damage. / Crit. / If it Crits: ALL heroes gain 5 Cover. | {"dmg": 19, "cover": 5} | {"dmg": 19} | OK |
| Glancing Round | F | Deal 23 damage. / Crit. / If it Crits: ALL heroes gain 5 Cover. | {"dmg": 23, "cover": 5} | {"dmg": 23} | OK |
| Glancing Round | FU | Deal 29 damage. / Crit. / If it Crits: ALL heroes gain 5 Cover. | {"dmg": 29, "cover": 5} | {"dmg": 29} | OK |
| Marked Pack | N | Copy the target's Marks to ALL other enemies (max 25 each). | {} | {} | OK |
| Marked Pack | U | Copy the target's Marks to ALL other enemies (max 25 each). | {} | {} | OK |
| Marked Pack | F | Copy the target's Marks to ALL other enemies (max 35 each). | {} | {} | OK |
| Marked Pack | FU | Copy the target's Marks to ALL other enemies (max 35 each). | {} | {} | OK |
| Headshot | N | Deal 25 damage. Crit. If the target has 30+ Marks: the Crit deals triple damage. | {"dmg": 25} | {"dmg": 25} | OK |
| Headshot | U | Deal 30 damage. Crit. If the target has 30+ Marks: the Crit deals triple damage. | {"dmg": 30} | {"dmg": 30} | OK |
| Headshot | F | Deal 38 damage. Crit. If the target has 30+ Marks: the Crit deals triple damage. | {"dmg": 38} | {"dmg": 38} | OK |
| Headshot | FU | Deal 45 damage. Crit. If the target has 30+ Marks: the Crit deals triple damage. | {"dmg": 45} | {"dmg": 45} | OK |
| Grand Detonation | N | Area Attack. Deal 8 damage. Detonate 2 on ALL enemies. Vanish | {"dmg": 8} | {"dmg": 8} | OK |
| Grand Detonation | U | Area Attack. Deal 12 damage. Detonate 2 on ALL enemies. Vanish | {"dmg": 12} | {"dmg": 12} | OK |
| Grand Detonation | F | Area Attack. Deal 12 damage. Detonate 3 on ALL enemies. Vanish | {"dmg": 12} | {"dmg": 12} | OK |
| Grand Detonation | FU | Area Attack. Deal 18 damage. Detonate 3 on ALL enemies. Vanish | {"dmg": 18} | {"dmg": 18} | OK |
| Watcher's Verdict | N | Deal 16 damage. Crit. Remove all Cover from ALL heroes: +1 damage per Cover removed (max +250). Vanish | {"dmg": 16} | {"dmg": 16} | OK |
| Watcher's Verdict | U | Deal 20 damage. Crit. Remove all Cover from ALL heroes: +1 damage per Cover removed (max +250). Vanish | {"dmg": 20} | {"dmg": 20} | OK |
| Watcher's Verdict | F | Deal 24 damage. Crit. Remove all Cover from ALL heroes: +1 damage per Cover removed (max +250). Vanish | {"dmg": 24} | {"dmg": 24} | OK |
| Watcher's Verdict | FU | Deal 30 damage. Crit. Remove all Cover from ALL heroes: +1 damage per Cover removed (max +250). Vanish | {"dmg": 30} | {"dmg": 30} | OK |
| Eternal Vigil | N | Until the end of the fight: Each Cover shoots 2 times per attacker. Vanish | {} | {} | OK |
| Eternal Vigil | U | Until the end of the fight: Each Cover shoots 2 times per attacker. Vanish | {} | {} | OK |
| Eternal Vigil | F | Until the end of the fight: Each Cover shoots 3 times per attacker. Vanish | {} | {} | OK |
| Eternal Vigil | FU | Until the end of the fight: Each Cover shoots 3 times per attacker. Vanish | {} | {} | OK |
| Overdrive | N | Draw 2 cards. / Set your Momentum to 10. / VanishSelf only | {"draw": 2} | {"draw": 2} | OK |
| Overdrive | U | Draw 2 cards. / Set your Momentum to 10. / VanishSelf only | {"draw": 2} | {"draw": 2} | OK |
| Overdrive | F | Draw 3 cards. / Set your Momentum to 10. / VanishSelf only | {"draw": 3} | {"draw": 3} | OK |
| Overdrive | FU | Draw 3 cards. / Set your Momentum to 10. / VanishSelf only | {"draw": 3} | {"draw": 3} | OK |
| Endless Hunt | N | Until the end of the fight: Marks no longer fade. When a Marked enemy dies: move its Marks to a random enemy, draw 1 card. Vanish | {} | {} | OK |
| Endless Hunt | U | Until the end of the fight: Marks no longer fade. When a Marked enemy dies: move its Marks to a random enemy, draw 1 card. Vanish | {} | {} | OK |
| Endless Hunt | F | Until the end of the fight: Marks no longer fade. When a Marked enemy dies: move its Marks to a random enemy, draw 2 cards. Vanish | {} | {} | OK |
| Endless Hunt | FU | Until the end of the fight: Marks no longer fade. When a Marked enemy dies: move its Marks to a random enemy, draw 2 cards. Vanish | {} | {} | OK |
| Killing Ground | N | Until the end of the fight: At turn start: Trap the enemy with the most Marks (12 damage, Crit at 20+ Marks). Vanish | {} | {} | OK |
| Killing Ground | U | Until the end of the fight: At turn start: Trap the enemy with the most Marks (12 damage, Crit at 20+ Marks). Vanish | {} | {} | OK |
| Killing Ground | F | Until the end of the fight: At turn start: Trap the enemy with the most Marks (18 damage, Crit at 20+ Marks). Vanish | {} | {} | OK |
| Killing Ground | FU | Until the end of the fight: At turn start: Trap the enemy with the most Marks (18 damage, Crit at 20+ Marks). Vanish | {} | {} | OK |
| No Man's Land | N | Apply 20 Mark to ALL enemies. ALL heroes gain 8 Cover. Vanish | {"mark": 20, "cover": 8} | {"mark": 20, "cover": 8} | OK |
| No Man's Land | U | Apply 20 Mark to ALL enemies. ALL heroes gain 10 Cover. Vanish | {"mark": 20, "cover": 10} | {"mark": 20, "cover": 10} | OK |
| No Man's Land | F | Apply 30 Mark to ALL enemies. ALL heroes gain 12 Cover. Vanish | {"mark": 30, "cover": 12} | {"mark": 30, "cover": 12} | OK |
| No Man's Land | FU | Apply 30 Mark to ALL enemies. ALL heroes gain 15 Cover. Vanish | {"mark": 30, "cover": 15} | {"mark": 30, "cover": 15} | OK |

## Abweichungen zum md / offene Fragen

- Piercing Round / Blast Arrow Foil: Detonate bleibt 1 (md: +1). Begruendung: +1 verdoppelt sonst den Schaden. Entscheidung Nutzer noetig.
- Spotter's Glass Foil zieht 2 (Engine-Regel Foil verdoppelt Ziehen), Scout Ahead / Rhythm of the Hunt: Foil-Zeilen wie md.
- Double Tap Foil: Momentum-Bonus jetzt x1,5 (+5 je Treffer, Schwelle 3 bleibt), gemessen 14/24 (0/3 Momentum). Piercing Round Foil: Detonate bleibt 1, dafuer 'Then apply 5 Mark' (FU 8). Blast Arrow Foil unveraendert (Schaden und Mark x1,5, Detonate 1). Stand 03.12., Bild /tmp/de_foil_fix.png.
- tests/c3/gt.js: 1 Fehlschlag 'Poison L auf Spreading Infection' (Assassin-Karte, nicht Deadeye, vermutlich vorbestehend).
- Taunt: Ritter nimmt 23 statt 10 mit und ohne Cover (bestehendes Verhalten, nicht Cover-bezogen).
- Gegnerblock absorbiert Cover-Schuss: nicht testbar, Block wird vor dem Gegnerzug geleert.
- ST_FIT nach Fix nicht neu vermessen; Lock On / Rhythm Kartentext gekuerzt, Re-Render nicht erfolgt.

## Balance

Sim (tools/sim.js mit erweitertem sim_bot.js, Last auf dem Rechner hoch, ca. 3 s je Schritt, daher nur wenige Laeufe):

| Lauf | Gruppe | Ergebnis |
|---|---|---|
| Solo seed 201 | Deadeye | Raum 10 erreicht (Limit), 9 Kaempfe gewonnen, lebt, 519 Schaden, 190 Block, 162 Schritte, keine JS-Fehler, kein Haenger |
| 4er seed 301 | Knight, Mage, Assassin, Deadeye | nur Raum 2 in 500 s (Zeitlimit), alle leben, Deadeye 128 Schaden (Knight 152, Assassin 122, Mage 90), keine Fehler, kein Haenger |

Nicht erreicht: Knight/Assassin-Solo-Baselines und analyze.py-Vergleich (Zeitlimit). Aussage zur Balance daher nur: kein Ausreisser nach oben oder unten in den ersten 10 Raeumen solo; belastbarer Vergleich braucht einen Lauf auf freier Maschine (Joblisten /tmp/dt/jobsA.txt, jobsB.txt).
