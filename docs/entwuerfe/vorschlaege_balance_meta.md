# Vorschläge Balance und Metaprogression (21.12.)

Grundlage: `balance_meta_sim.md` (Abschnitte 1 bis E), Kartenwerte aus der gebauten HTML (Stand 21.12. 03:20), Mediane je Seltenheit/Kosten aus `stats()`.
**Wichtig:** Die Sim-Werte je Subklasse beruhen auf **3 bis 6 Teams** (Ridge ±ca. 1 Raum). Sie zeigen nur eine Tendenz. Für diesen Entwurf liefen keine neuen Sims (1 Lauf mit Deckel 20 dauert 15 bis 25 Minuten, in 1 h CPU wären keine belastbaren Zahlen entstanden). Jeder Vorschlag ist so gewählt, dass er auch ohne die Sim aus der Kartenanalyse begründbar ist.
Bilder: `bilder/vorschlaege/` (Karten: vorher Normal/Upgrade, nachher alle 4 Varianten mit dem echten Renderer `makeCard`).

## 1. Karten und Subklassen

| Nr | Subklasse (Klasse) | Karte/Passiv | Seltenheit, Kosten, Typ | Änderung (Upgrade) | Richtung | Begründung | Bild |
|--|--|--|--|--|--|--|--|
| 1 | Thornwarden (Knight) | Taunting Presence | Common, 2 → **1**, Skill | Kosten 2 → 1 (Upgrade unverändert: 2 Züge, 8 Block) | Buff | Schwächste Subklasse ohne Baum (−2,2). Das Gladiator-Gegenstück Challenge the Crowd hat dieselben Werte für 1 Energie. Startkarte, wirkt daher sofort. | `01_tauntpresence.png` |
| 2 | Cthulhu's Acolyte (Eldritch) | Corrupted Strike | Common, 2, Attack | 6 → **7** Schaden (Upgrade 8 → 9) | Buff | 2 Startkopien. 6 Schaden für 2 Energie liegt unter dem Common-Median (1 Energie: 6), der Mehrtreffer kommt erst ab 25 Corruption. Bewusst nur +1, weil das Passiv bei hoher Corruption pro Treffer skaliert. | `02_corruptstrike.png` |
| 3 | Cthulhu's Acolyte (Eldritch) | Isolation from Thoughts | Uncommon, 3 → **2**, Block | Kosten 3 → 2 | Buff | 14 Block für 3 Energie ist weit unter Uncommon-Niveau (Consecrated Ground, Thornwarden: 2 Energie, 16 Block + 6 Thorns). −5 Corruption ist für den Acolyte eher Kosten als Nutzen. | `03_isolation.png` |
| 4 | Cthulhu's Dreamweaver (Eldritch) | Whispers in the Dark | Common, 2, Attack | 5 → **6** Schaden, 2 → **3** Dream (Upgrade 7 / 4) | Buff | Zweitschwächste Subklasse ohne Baum (−1,6). Startkarte, Dream-Aufbau ist zu langsam für die Bosse in Raum 10 (Nightmare dort nur 10 %). | `04_whispers.png` |
| 5 | Nightblade (Assassin) | Throat Slit | Common, 2, Attack | 7 → **9** Schaden (Upgrade 11), Invisible-Bonus und Bleed gleich | Buff | Mit vollem Baum drittschwächste (−1,1). Startkarte mit 2 Energie, die ohne Invisible unter dem 2-Energie-Median liegt. | `05_throatslit.png` |
| 6 | Drunk Kung Fu Master (Brawler) | Sobering Slap | Common, 1, Attack | Heilung max 6 → **4** (Upgrade 8 → 6) | leichter Nerf | Oben in beiden Messungen (+1,6 / +1,3, n=5). Startkarte: 1 Energie für 3 Treffer, 3 Poison und bis 6 Heilung ist ein Common-Ausreißer. | `06_dmx_sober.png` |
| 7 | Gladiator (Knight) | Passiv Counterstrike | – | „Ende der Runde, 50 % des **übrigen** Blocks“ → „Ende **seines Zuges**, **35 %** seines Blocks“ | Buff | Schwächste Subklasse mit Baum (−2,9), profitiert als einzige nicht vom Baum. Ursache im Code: `plCounter` läuft in `startRound`, also **nach** den Gegnertreffern. Als Tank (in allen 4 Sim-Teams) ist sein Block dann weg. Beispiel 20 Block, 15 abgefangen: heute +2, neu +7. | `07_gladiator_passiv.png` |
| 8 | Nightblade (Assassin) | Passiv Shadow Kill | – | Zusatz: „He starts each fight Invisible.“ | Buff | In Bosskämpfen gibt es kaum Kills, dort ruht das Passiv. Neu: Der erste Angriff jedes Kampfes bekommt +50 % (Invisible), dazu Schutz in Runde 1. | `08_nightblade_passiv.png` |
| 9 | Cthulhu's Acolyte (Eldritch) | Passiv, Corrupted Mind | – | „verliert Zug und ALLE Energie“ → „nächster Zug nur mit **2 Energie**“ | Buff | Schwach mit und ohne Baum (−1,3 / −1,4). Ein verlorener Zug am Boss ist meist der Tod des Helden. Eine Strafe bleibt (3 von 5 Energie weg). | `09_acolyte_passiv.png` |
| 10 | Runebinder (Soulbinder) | Passiv Runic Infusion | – | Edge aus dem Passiv: 3 → **2** Ladungen | leichter Nerf, **optional** | Stärkste ohne Baum (+2,3), aber nur 3 Teams und mit Baum im Mittelfeld. Erst nach Nachmessung entscheiden. | `10_runebinder_passiv.png` |

**Beobachten, keine Änderung:** Celestial Mage (+1,2 ohne Baum, mit Baum Mittelfeld), Knockout Champion (+1,0).
**Auffällig ohne Vorschlag:** Gladiator-Karten liegen schon über dem Median (Shield Up 9 Block für 1 Energie, Counterattack 10+8). Seine Schwäche kommt vom Passiv und nicht von den Karten (siehe Nr. 7).

## 2. Talentbaum

| Knoten | heute | Vorschlag | Grund |
|--|--|--|--|
| Ambush (MK, Keystone 3) | Round 1 of each fight: +1 Energy. | Round 1 of each fight: **+2 Energy and draw 1 card.** | Sim: +9 Schaden/Raum, schwächer als jeder 2-Punkte-Notable davor. Bleibt in der Regel „nur Runde 1: Karte/Energie/Block“. Bild `11_…` |
| Lifebond (JSV, Junction 2) | +3 max HP. Healing the hero receives +1. | **+2 max HP.** Healing the hero receives **+2**. **Overheal on the hero heals the hero with the lowest HP (up to 3 per turn).** | Heute eine schwächere Toughness. Neu mit Team-Wirkung passend zur Junction Support/Vitality, dafür weniger HP. Bild `11_…` |
| Hardy (VHK) | je Biom +3 max HP | je Biom **+2** | Gesamtstärke senken. Bild `12_…` |
| Toughness (VHN) | +4 max HP | **+3** | Gesamtstärke |
| Brace (VB1/VB2/VB3) | +2/+2/+1 Block Runde 1 | **+1/+1/+1** | Gesamtstärke (liegt auf Startwegen, jeder Build nimmt sie mit) |
| Greater Reforge (CN2) | 2 weitere Startkarten | **1** weitere | Startdeck-Qualität ist ein großer, unsichtbarer Hebel |
| Junction-Füllknoten JFCb, JCSa, JCSb, JMFa | +1 max HP | **+5 starting gold** | weniger HP-Summe, Fortune/Artifice-Wege thematisch passender |
| Gladiator VC | Ende jeder Runde bleiben 2 Block | **4** Block | wirkt sonst kaum. Bild `13_…` |
| Gladiator MCR | Counterstrike +2, nur wenn > 0 | **+3, auch bei 0 Block** | der Knoten fiel beim Tank fast immer aus |
| Nightblade VC | Kill: heilt 5 HP | **Attacks from Invisible heal him 3 HP.** | wirkt auch gegen Bosse |
| Nightblade SCR | Kill: Held mit wenigsten Karten zieht 1 | **When he becomes Invisible:** … zieht 1 | wie oben, passt zu Nr. 8 |
| Acolyte VC | Corrupted Mind: 5 Block | 5 Block **und 2 Karten ziehen** | passt zu Nr. 9 |
| Acolyte MCR | 50+: +1/Treffer, 100: +2 | **25+: +1, 50+: +2** | 100 Corruption erreicht man selten |

Einschätzung: Der volle Baum hat heute ca. +25 bis 30 max HP (Füllknoten, Toughness, Hardy, Lifebond) und +5 Block in Runde 1. Mit den Kürzungen wären es ca. +15 bis 18 max HP und +3 Block. Das Planziel (+10 bis 15 pp Siegquote) ist mit dem Bot nicht messbar (er gewinnt nie). Realistisch ist eine Halbierung des Effekts am Raum-10-Boss (heute 42 → 83 %, Ziel ca. 42 → 60 %). **Vor dem Einbau mit den gleichen 24 Teams nachmessen (Deckel 20).**

## 3. Metaprogression verbessern (priorisiert)

| Prio | Idee | Kurz |
|--|--|--|
| 1 | **Baum kopieren und Vorlagen** | „Copy to…“ (Verteilung auf andere Subklasse übertragen) und 2 bis 3 gespeicherte Belegungen je Subklasse. 24 Bäume einzeln zu klicken ist mühsam. |
| 2 | **Nächste Belohnung sichtbar** | XP-Balken auf dem Run-Ende mit Aufschlüsselung (Score, Achievements, Niederlage halbiert) und Vorschau „Level 27: Card Back …“. Motiviert besonders nach Level 25. |
| 3 | **Subklassen-Meisterschaft** | eigene kleine Stufe je Subklasse (1 bis 10, XP nur aus Runs mit ihr), nur Kosmetik (Rahmen, Titel, Siegerpose). Lenkt Spieler auch zu wenig gespielten Subklassen. |
| 4 | **Wöchentliche Bonus-Subklasse** | 3 zufällige Subklassen je Woche geben +25 % XP (seed aus dem Datum, kein Server nötig). Belebt schwache Subklassen. |
| 5 | **Keystones erst ab Konto-Level 10** | Frühe Level fühlen sich mit kleinen Knoten gut an, die großen Sprünge kommen später. Senkt nebenbei die Stärke in den ersten 10 Runs. |
| 6 | **Talente aus als Option** | Schalter „Talents off“ in der Heldenwahl, +10 % XP als Ausgleich. Für Puristen und Achievement-Jäger (Regel 21 bleibt erfüllt). |
| 7 | **Kostenloses Respec mit Vorschau** | Beim Umverteilen zeigt der Baum, was sich gegenüber der letzten Belegung ändert (grün/rot). |
| 8 | **Koop-Anzeige** | In der Lobby Level und Titel der Mitspieler zeigen (nur lokal, keine Spielwirkung). |

## 4. Level-Belohnungen nach 25 (nur Kosmetik, `META_COSMETIC_LVL`)

Neue Systeme in der Tabelle: **Avatar-Rahmen** (Ring um das Heldenporträt in Heldenwahl, Kampf-Kopfzeile und Run-Ende), **Titel** (Text unter dem Spielernamen in Lobby, Run-Ende und Rangliste), **Profilsymbol** (Lobby/Rangliste). Kartenrücken laufen über `CARD_BACKS` + neue Bedingung `{lvl:N}` in `CARD_BACK_UNLOCK`.

| Level | Belohnung | Art |
|--|--|--|
| 26 | Titel „Deepwalker“ | Titel |
| 28 | Kartenrücken „Sunken Lantern“ | Card Back |
| 30 | Avatar-Rahmen Bronze (Abyss-Ranke) | Rahmen |
| 32 | Profilsymbol-Set 1 (5 Biom-Siegel) | Profilsymbol |
| 34 | Lagerfeuer-Deko: Laternen am Rastplatz | Szene |
| 35 | Titel „Tidebreaker“ | Titel |
| 38 | Kartenrücken „Hollow Crown“ (dezente Glut-Animation, nur transform/opacity) | Card Back |
| 40 | Avatar-Rahmen Silber | Rahmen |
| 42 | Wegwahl-Marker: eigenes Symbol für die eigene Gruppe auf der Karte | Map |
| 45 | Kartenrücken „Eye of the Deep“ | Card Back |
| 48 | Siegespose/Run-Ende-Effekt (Sternenregen am Ergebnisbildschirm) | Effekt |
| 50 | Avatar-Rahmen Gold + Titel „Abyss-Sworn“ (+ Level-Achievement, ohne XP) | Rahmen/Titel |
| 55 | Profilsymbol-Set 2 (Bossmasken, nur nach Bosssieg wählbar) | Profilsymbol |
| 60 | Avatar-Rahmen Prismatic (sanfter Farbverlauf) + Titel „Voidborn“ | Rahmen/Titel |
| 60+ | alle 10 Level ein Stern am Rahmen (max 5), danach alle 10 Level ein Titel aus einer Liste („the Unending“, …) | endlos |

Faustregel: alle 2 bis 3 Level etwas, große Stücke (Rahmen) bei runden Zahlen. Mit der steilen Kurve nach 25 sollte Level 60 etwa 150 Runs entsprechen, das ist vor dem Einbau mit `metaXpStep` nachzurechnen.

## Notiz für den Umsetzer
- Nr. 7 (Gladiator): Die Wertung muss in `plCounter` zum Ende des eigenen Zuges wandern (Aufruf heute in `startRound`). Im Koop pro Held am eigenen Zugende, Klassenknoten VC/MCR (`meta_cls.js`, Wrapper auf `plCounter`) mitziehen.
- Nr. 9 (Acolyte): `corruptMind` setzt heute `energy = 0` und `mindStun`. Neu: Energie im Folgezug auf 2 begrenzen statt Zugverlust. Tooltip im Passiv-Text und Glossar anpassen.
- Nr. 10 nur nach Freigabe und Nachmessung.
- Lifebond-Überheilung und Overflow (SK) greifen beide auf Überheilung: Reihenfolge festlegen (Vorschlag: zuerst Lifebond, der Rest wird Block).
- Alle Kartenänderungen in 4 Varianten prüfen (Bilder zeigen die Nachher-Varianten bereits mit dem echten Renderer, Foil unterscheidet sich jeweils).
- Nach den Änderungen: gleiche 24 Teams (Seeds 12000+, Deckel 20), Basis und voller Baum, gepaart gegen heute.

## Offene Fragen
1. Gladiator-Passiv: 35 % am eigenen Zugende oder lieber 50 % wie heute, aber gezählt vor den Gegnertreffern (stärker)?
2. Acolyte: Corrupted Mind abmildern (Nr. 9) oder nur die Karten (Nr. 2, 3)? Beides zusammen ist ein spürbarer Buff.
3. Runebinder-Nerf (Nr. 10) erst nach Nachmessung?
4. Planziel „+10 bis 15 pp Siegquote“: Der Bot gewinnt nie. Soll das Ziel stattdessen am Raum-10-Boss gemessen werden (z. B. höchstens +20 pp)?
5. Junction-Füllknoten auf Gold umstellen, oder lieber die Punkte-Obergrenze bei 25 lassen und nur Hardy/Toughness/Brace kürzen?
6. Level-Belohnungen: neue Systeme Avatar-Rahmen, Titel, Profilsymbol einführen oder nur Kartenrücken (vorhandenes System)?
