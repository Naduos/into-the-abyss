# Vorschlag: schwache Subklassen (Rift Architect, Elemental Mage, Deadeye), 07.12.2026

Grundlage: `tools/balance_2026-12-07.md` (Bot v2, Normal): Rift Architect 7.2, Elemental Mage 7.2, Deadeye 8.3 Räume (Mittel 11.1; n = 4 bis 6, Standardfehler 2 bis 3 Räume).
Werte unten sind mit dem echten Renderer (`makeCard`/`cardDesc`, Stand der gebauten HTML vom 07.12.) für alle 4 Varianten erzeugt, Foil-Zahlen kommen aus der normalen Foil-Regel des Spiels (x1,5, mind. +1).
Nur Entwurf, nichts eingebaut.

Median Schaden je Energie (Einzelziel-Angriffe, alle Subklassen): Common 5.0, Uncommon 5.0, Rare 6.0, Epic 6.0, Legendary 6.9. Block je Energie: Common 5.5, Uncommon 6.0.

Bilder: `/tmp/vorschlag/<subklasse>_*.png` (Änderung: oben vorher, unten nachher; NEU: eine Reihe, Platzhalter-Bild „?“, echtes Bild später vom Grafiker).

---

## 1. Rift Architect (Überklasse Ranger, intern `rift`)

### Analyse
| Punkt | Art | Befund |
|--|--|--|
| Rune Forge kostet 1 Energie in Zug 1, jeden Kampf | **echte Schwäche** | Initiate + Vanish, die Rune landet im Beutel und wirkt erst nach dem Einsetzen (also nicht in diesem Kampf). Zug 1 hat damit nur 4 Energie für den Kampf: 20 % Tempoverlust in jedem Kampf, gerade in frühen Räumen, wo der Rift laut Messung stirbt. |
| Relay im Startdeck läuft ins Leere | **echte Schwäche** | Startdeck hat 2 Relay-Karten (Crystal Ward, Measure Twice), aber nur 1 Portal-Quelle (Waystone, 1 Portal). Pro Deckdurchlauf kommt höchstens 1 Relay beim Verbündeten an, oft 0 (Reihenfolge). Die Klassenidentität (Support über Portale) fehlt in den ersten Kämpfen. |
| Schaden | ok | Startdeck 31 Schaden (Mittelfeld), Rift Shot 7 + 2 Momentum für 1 liegt über Median. Keine Änderung nötig. |
| Runen-Einsatz durch den Bot | **Bot-Schwäche (Verdacht)** | `b2GemTarget` sortiert Ziele nur nach Seltenheit/Subklasse, nicht nach Runen-Wirkung. Runen wie Shelter (Schaden -> Block) oder Mending (Block -> Heilung) ändern den Kartentyp; landet Shelter auf dem besten Angriff, sinkt der Schaden. Messung zeigt 4 bis 16 „gem“-Aktionen pro Lauf, also wird gesockelt, aber ungeprüft wohin. |
| Portale beim Bot | Bot | `portalsMax` 2 bis 3 in 2 von 3 Läufen: der Bot spielt Portal-Karten kaum gezielt vor Relay-Karten. |

### R1 Rune Forge (Rift Architect, Common, Skill) – Änderung
Bild: `/tmp/vorschlag/rift_runeforge.png`
| Variante | vorher | nachher |
|--|--|--|
| normal | [1] Initiate. Forge a Rune: choose 1 of 3. Vanish | **[0]** Initiate. Forge a Rune: choose 1 of 3. Vanish |
| Upgrade | [0] … choose 1 of 3. Vanish | [0] Initiate. **Draw 1 card.** Forge a Rune: choose 1 of 3. Vanish |
| Foil | [1] … choose 1 of 4. Vanish | **[0]** … choose 1 of 4. Vanish |
| Foil+Upgrade | [0] … choose 1 of 4. Vanish | [0] Initiate. **Draw 2 cards.** … choose 1 of 4. Vanish |

Begründung: Die Karte bringt im laufenden Kampf nichts, darf also kein Tempo kosten. Das alte Upgrade (Kosten 0) wird zur Grundversion, das neue Upgrade macht die Karte zum Cantrip, damit Upgraden weiter lohnt. Foil bleibt „1 of 4“ und unterscheidet sich.
Hinweis: Foil+Upgrade zieht 2 (Foil verdoppelt `draw` automatisch); einmal pro Kampf, unbedenklich.

### R2 Waystone (Rift Architect, Common, Block) – Änderung
Bild: `/tmp/vorschlag/rift_waystone.png`
| Variante | vorher | nachher |
|--|--|--|
| normal | [1] Gain 6 Block. The hero gains 1 Portal. Any hero | [1] Gain 6 Block. The hero gains **2** Portal. Any hero |
| Upgrade | 8 Block, 1 Portal | 8 Block, **2** Portal |
| Foil | 9 Block, 2 Portal | 9 Block, **3** Portal |
| Foil+Upgrade | 12 Block, 2 Portal | 12 Block, **3** Portal |

Begründung: Mit 2 Portal je Waystone kommen beide Relay-Karten des Startdecks beim Partner an. 6 Block für 1 Energie liegt knapp über Median (5.5), plus 2 Portal: auf Höhe von Open Portal (1 Energie, 2 Portal + 1 Karte), daher nicht zu stark.

### R3 NEU: Wayfinder's Gate (Rift Architect, Common, Skill)
Bild: `/tmp/vorschlag/rift_wayfinder_NEU.png` (Platzhalter-Bild)
- Kosten 0, Skill, Self only
- Text: `Initiate.` / `Draw 1 card.` / `ALL other heroes gain 1 Portal.`
- Upgrade: 2 Portal. Foil: Draw 2 cards. Foil+Upgrade: Draw 2 cards, 2 Portal.
- Begründung: Gibt dem Rift ab Zug 1 seine Portale, ohne Tempo zu kosten (Cantrip). Gegenstück zu Measure Twice (0, Draw 1, Relay). Im Solo-Spiel nur ein Cantrip, das ist gewollt (Portale sind Koop-Mechanik).
- Auffälligkeit: zusammen mit Rune Forge zwei Initiate-Karten in der Starthand, das ist ok (beide kosten 0). Bei 2+ Exemplaren im Deck liegen alle in der Starthand; Common-Seltenheit beobachten, notfalls Uncommon.
- Optional (nicht nötig, wenn R2 kommt): ins Startdeck statt Loose Arrow.

### Nicht geändert (geprüft)
Rift Lance (Rare, 13 für 2) liegt mit 6.5/E über Median, Upgrade 17. Anchor Point (Uncommon, 8 Block + 4 je Portal-Held für 2) ist schwach ohne Portale, wird durch R2/R3 von selbst besser.

---

## 2. Elemental Mage (Überklasse Mage, intern `elemental`)

### Analyse
| Punkt | Art | Befund |
|--|--|--|
| Passiv (Dreier-Kombo) löst selten aus | **überwiegend Bot**, teils echt | Messung: `tripleCombo` nur 3 bis 4 Mal **pro Lauf** (~25 bis 30 Züge, also ~10 %). Monte-Carlo mit dem Startdeck (5 Karten pro Zug): eine Hand mit allen 3 Elementen und einer 4. Elementkarte gibt es in **55 %** der Züge. Der Bot verschenkt also den Großteil, weil er nicht Feuer/Eis/Blitz in Folge und danach die stärkste Karte plant. Echter Anteil: Blitz ist im Startdeck unterrepräsentiert (nur Spark Initiate + Static Armor, Spark liegt nur in Zug 1 sicher auf der Hand). |
| Eis kommt nie auf 10 | **echte Schwäche** | Startdeck: 2 Ice + 2 Ice + 2 (Frost Armor, nur wenn getroffen) = max. 6 Ice pro Durchlauf, Frozen braucht 10 (Boss 20). Frost Needle ist mit 4 Schaden für 1 Energie unter dem Common-Median (5) und unter Arcane Pulse (6), der Eis-Teil zahlt sich nicht aus. |
| Eis-Unterstützer zu teuer | **echte Schwäche** | Crystal Prison: 2 Energie für 4 Ice + 1 Weak, kein Schaden (Uncommon). Frozen Echo: 1 Energie für +2 Ice auf die nächste Eiskarte. Beides schlechter als einfach eine zweite Frost Needle. |
| Bot bewertet Eis mit 0 | **Bot-Schwäche** | `B2_EST` hat keinen Eintrag `ice`, `HERO_DEBUFF_KEYS` auch nicht, also zählt ein Ice-Stapel für den Bot gar nichts, erst `frozen` zählt (+6/+8). Eiskarten wirken für den Bot wie reine Schwachkarten, beim Spielen und beim Kartenwählen. |
| Feuer | ok | Ember Shot 6 + 2 Burn liegt über Median. |

### E1 Startdeck (Elemental Mage) – Tausch
Bild: `/tmp/vorschlag/elemental_startdeck_tausch.png` (oben raus, unten rein)
- **Mana Barrier -> Static Armor** (zweites Exemplar). Beide 1 Energie, 6 Block, Any hero; Static Armor hat zusätzlich Blitz-Schaden am Angreifer.
- Neues Startdeck: Arcane Pulse, Spark Initiate, Static Armor x2, Ember Shot x2, Fire Armor, Frost Needle x2, Frost Armor (Feuer 3, Eis 3, Blitz 3, neutral 1).
- Monte-Carlo (6 Züge, 20 000 Läufe): Dreier-Kombo mit 4. Elementkarte auf der Hand **55 % -> 75 %** der Züge. Energie und Block des Decks bleiben gleich.
- Begründung: kleinste mögliche Änderung, die das Passiv verlässlich macht, ohne Werte zu verschieben.

### E2 Frost Needle (Elemental Mage, Common, Attack, Eis) – Änderung
Bild: `/tmp/vorschlag/elemental_frostneedle.png`
| Variante | vorher | nachher |
|--|--|--|
| normal | [1] Deal 4 damage. Apply 2 Ice. | [1] Deal **5** damage. Apply **3** Ice. |
| Upgrade | 7 damage, 3 Ice | **8** damage, **4** Ice |
| Foil | 6 damage, 3 Ice | **8** damage, **5** Ice |
| Foil+Upgrade | 11 damage, 5 Ice | **12** damage, **6** Ice |

Begründung: Schaden auf Common-Median (5). Mit 3 Ice friert das Startdeck im 2. Durchlauf einen normalen Gegner ein (3+3+2 = 8 im 1., 10+ im 2. Durchlauf), vorher praktisch nie. Upgrade-Schritt bleibt +3 Schaden, +1 Ice wie bisher.

### E3 Crystal Prison (Elemental Mage, Uncommon, Skill, Eis) – Änderung
Bild: `/tmp/vorschlag/elemental_crystalprison.png`
- Kosten **2 -> 1** in allen Varianten, Text unverändert (N 4 Ice/1 Weak, U 5/2, F 6/2, FU 8/3).
- Begründung: Reine Debuff-Karte ohne Schaden. Für 2 Energie deutlich unter jeder Vergleichskarte (Paint Target vom Deadeye: 1 Energie für 20 Mark). Zu 1 Energie ein fairer Uncommon-Baustein für Freeze.

### E4 Frozen Echo (Elemental Mage, Uncommon, Skill, Eis) – Änderung
Bild: `/tmp/vorschlag/elemental_frozenecho.png`
- Kosten **1 -> 0** in allen Varianten, Text unverändert (N +2 Ice, U +3, F +3, FU +5).
- Begründung: 1 Energie für 2 Ice ist schlechter als Frost Needle (Schaden + Ice). Bei 0 Energie zählt die Karte außerdem als Eis-Element für das Passiv, ohne Tempo zu kosten. Hinweis: Upgrade und Foil zeigen beide +3 (war schon so, Foil unterscheidet sich weiter von normal).

### E5 NEU: Prism Bolt (Elemental Mage, Uncommon, Attack)
Bild: `/tmp/vorschlag/elemental_prismbolt_NEU.png` (Platzhalter-Bild)
- Kosten 1, Attack
- Text: `Deal 6 damage.` / `Counts as Fire, Ice and Lightning.`
- Upgrade: 9 damage. Foil: 9 damage. Foil+Upgrade: 14 damage (Foil-Regel; wenn 14 zu viel wirkt, FU auf 13 festsetzen).
- Begründung: Joker für Elemental Instability: allein deckt die Karte alle 3 Elemente ab, die nächste Elementkarte wird doppelt gespielt. 6 für 1 liegt leicht über Uncommon-Median (5), der Wert steckt im Passiv. Wird Prism Bolt selbst als 4. Karte doppelt gespielt, sind es 12 Schaden für 1 Energie; das ist das Passiv, ok.
- Auffälligkeit: mit 2 Prism Bolts löst das Passiv fast jeden Zug aus. Seltenheit Uncommon, bei Bedarf Rare.

### Optional (offene Frage): Passiv
Wenn E1 bis E5 nicht reichen: „…your next elemental card this turn is played twice.“ ergänzen um „Draw 1 card.“ (einmal pro Zug). Erst nach Nachmessung mit verbessertem Bot entscheiden, die Lücke ist laut Monte-Carlo vor allem Bot-Planung.

---

## 3. Deadeye (Überklasse Ranger, intern `deadeye`)

### Analyse
| Punkt | Art | Befund |
|--|--|--|
| Crit kommt im ersten Durchlauf nie | **echte Schwäche** | Crit erst ab 20 Mark (Passiv). Startdeck bringt pro Durchlauf höchstens 15 Mark auf ein Ziel (Tag Shot 10 + Spotter's Glass 5), und nur, wenn beide dasselbe Ziel treffen. Die 2 Crit-Karten (Steady Shot, Finishing Shot) sind in den ersten 2 bis 3 Zügen nur 5 bzw. 4 Schaden für 1 Energie: unter Median. Normale Kämpfe dauern ~3 bis 4 Züge, ein Teil ist vorbei, bevor die Klasse funktioniert. |
| Startdeck-Schaden niedrig | echte Schwäche (leicht) | 26 Schaden im Startdeck (Mittel der Subklassen ~28), dafür Cover, das nur zählt, wenn der Gegner den abgedeckten Helden angreift. |
| Hunter's Volley | **echte Schwäche** | 2 Energie für 3 Flächenschaden + 5 Mark: schwächste Fläche im Spiel (Volley vom Ranger 4). |
| Marks/Crit-Reihenfolge | **Bot-Schwäche** | Messung zeigt `markMax` 30 bis 45, Marks werden also aufgebaut, aber der Bot spielt nach 1-Karten-Wert und legt Crit-Karten oft vor die Mark-Karte im selben Zug. Cover (Gewicht 0.7) wird ohne Blick auf Gegner-Absichten verteilt. |
| Ein Lauf ohne Todesort | unklar | siehe Balance-Datei, nicht Teil dieses Entwurfs. |

### D1 Spotter's Glass (Deadeye, Common, Skill) – Änderung
Bild: `/tmp/vorschlag/deadeye_spotglass.png`
| Variante | vorher | nachher |
|--|--|--|
| normal | [0] Apply 5 Mark. Draw 1 card. | [0] Apply **10** Mark. Draw 1 card. |
| Upgrade | 8 Mark, Draw 1 | **13** Mark, Draw 1 |
| Foil | 8 Mark, Draw 2 | **15** Mark, Draw 2 |
| Foil+Upgrade | 12 Mark, Draw 2 | **20** Mark, Draw 2 |

Begründung: Tag Shot + Spotter's Glass = genau 20 Mark, also Crit im ersten Durchlauf. Mark bringt nur +1 % je Mark, die eigentliche Wirkung ist die Crit-Schwelle; 0-Kosten-Karte bleibt fair. Foil verdoppelt keine Schwelle (20 bleibt 20, Foil erhöht nur die Mark-Menge).

### D2 Steady Shot (Deadeye, Common, Attack) – Änderung
Bild: `/tmp/vorschlag/deadeye_steadyshot.png`
| Variante | vorher | nachher |
|--|--|--|
| normal | [1] Deal 5 damage. Crit. | [1] Deal **6** damage. Crit. |
| Upgrade | 7 | **8** |
| Foil | 8 | **9** |
| Foil+Upgrade | 11 | **12** |

Begründung: Ohne Crit so gut wie Loose Arrow (6), mit Crit 12. Vorher war die Karte ohne Marks eine schlechte Loose Arrow.

### D3 Hunter's Volley (Deadeye, Uncommon, Attack, Fläche) – Änderung
Bild: `/tmp/vorschlag/deadeye_huntvolley.png`
| Variante | vorher | nachher |
|--|--|--|
| normal | [2] Area Attack. Deal 3 damage. Apply 5 Mark to ALL enemies. | [2] … Deal **4** damage. Apply **8** Mark to ALL enemies. |
| Upgrade | 5 dmg, 5 Mark | **6** dmg, **8** Mark |
| Foil | 5 dmg, 8 Mark | **6** dmg, **12** Mark |
| Foil+Upgrade | 8 dmg, 8 Mark | **9** dmg, **12** Mark |

Begründung: Gleich mit Volley (Ranger, 4 Fläche für 2) plus Marks. Gegen Gruppen wichtig, weil Marks sonst nur auf einem Ziel liegen; 2x gespielt bringt die ganze Gruppe auf 16 Mark.

### D4 NEU: Called Shot (Deadeye, Uncommon, Attack)
Bild: `/tmp/vorschlag/deadeye_calledshot_NEU.png` (Platzhalter-Bild)
- Kosten 2, Attack, Einzelziel
- Text: `Deal 6 damage. Crit.` / `Before the hit, the target's Marks rise to 20.`
- Upgrade: 8 damage. Foil: 9 damage. Foil+Upgrade: 12 damage. Die 20 ist eine Schwelle und bleibt in allen Varianten 20.
- Begründung: Sicherer Crit-Einstieg ohne Vorbereitung: 12 Schaden für 2 Energie (6/E, Uncommon-Median 5) und das Ziel steht danach für alle weiteren Crit-Karten und Cover-Schüsse auf 20. Hat das Ziel schon 20+, passiert nichts extra (kein Mark-Verlust).
- Auffälligkeit (beobachten): Called Shot + Piercing Round (Detonate 1) = 12 + 8 + 20 Detonate; das ist 4 Energie für ~40 Schaden, im Rahmen von Rare-Kombos. Headshot braucht 30+, wird von Called Shot nicht allein freigeschaltet (gewollt).
- Edelsteine: Einzeltreffer-Angriff, also doppelter Edelstein-Wert (Regel 13).

### Optional: Startdeck
Erst nach Nachmessung: ein Hunter's Crouch -> Sentry Shot (5 Schaden, 5 Mark, 5 Cover). Mehr Schaden und Marks, Verteidigung bleibt über Cover. Mit D1 wahrscheinlich nicht nötig.

---

## 4. Hinweise für den Bot (`tools/sim_bot2.js`)
1. **Eis bewerten:** `B2_EST.ice` fehlt (Wert 0). Vorschlag `ice: 0.8` und Bonus, wenn ein Treffer die Freeze-Schwelle erreicht (10, Boss 20): +6 wie `frozen`. Ohne das sind alle Eiskarten für den Bot wertlos.
2. **Elemental-Kombo planen:** Vor dem Zug prüfen, ob die Hand alle 3 Elemente + eine 4. Elementkarte hat. Dann die 3 billigsten Elementkarten zuerst (je Element eine), danach die teuerste/stärkste Elementkarte (wird doppelt gespielt). Bisher ~10 % der Züge, möglich wären ~55 % (mit E1 ~75 %).
3. **Deadeye Reihenfolge:** Mark-Karten (Tag Shot, Spotter's Glass, Paint Target, Called Shot) vor Crit-Karten, wenn das Ziel damit auf 20 kommt; Crit-Karten auf das Ziel mit 20+ Mark lenken. Cover auf den Helden legen, den laut Gegner-Absicht die meisten Angreifer treffen.
4. **Rift Portale vor Relay:** Portal-Karten (Waystone, Open Portal, Portal Network) vor Relay-Karten spielen; Relay-Karten nicht spielen, wenn kein anderer Held Portal hat und es eine Alternative gibt.
5. **Runen gezielt sockeln:** `b2GemTarget` für Runen (`g.rune`) nicht nach Seltenheit wählen, sondern nach Wirkung: Shelter/Mending nie auf die stärksten Angriffe, Schadens-Runen auf Angriffe, Relay-Runen auf Block/Draw. Mindestens: Karte nur nehmen, wenn sich ihr Typ durch die Rune nicht ändert, außer die Rune ist dafür gedacht.
6. **Nachmessen:** je Subklasse n >= 15 (wie in der Balance-Datei empfohlen), einmal mit Bot-Fix allein, einmal mit Bot-Fix + Kartenänderungen, damit Bot- und Kartenanteil getrennt sichtbar sind.

---

## Notiz für den Umsetzer
- Nur `dev`, Quellen: Deadeye `ev2/c30/archer_cards.js` (`DE_C`), Rift `ev2/c30/rift_cards.js` (Waystone Zeile ~51, Rune Forge ~111), Elemental-Karten stehen im Basisteil (`frostneedle`, `crystalprison`, `frozenecho` mit `el:'ice'`), Startdeck über `SPECS.mage.find(x => x.id === 'elemental').starter` setzen (z. B. in einem c30-Modul).
- Rune Forge: `cost:0`, `up:{draw:1}`, `upText:'Also: draw 1 card'`; `rfKeep:['cost']` und `rfFoil` (1 of 4) prüfen, dass Foil die Kosten nicht wieder setzt. Beim Upgrade-Bild wird „SELF ONLY“ unten knapp abgeschnitten (5 Zeilen Text), bitte im Bild prüfen.
- Waystone: `RF({rfPortal:2})`.
- Neue Karten: je eigenes `CARD_ART` (Grafiker), Kartenfarbe nach Typ, `c3kw` (Called Shot: Mark (Archer), Crit; Wayfinder's Gate: Portal, Initiate). Prism Bolt braucht ein eigenes Kosten-Symbol (alle 3 Elemente) und Logik, dass die Karte für Elemental Instability als Feuer, Eis und Blitz zählt (Doppelt-Spielen durch das Passiv gilt für sie als Elementkarte).
- Called Shot: Marks vor dem Treffer auf mindestens 20 setzen (nie senken), danach normaler Crit-Check.
- Wayfinder's Gate: Textreihenfolge im Spiel kam als „Draw 1 card. ALL other heroes gain 1 Portal.“; besser Portal-Zeile zuerst.
- Alle 4 Varianten im Bild prüfen (Regel 8), `node --check`, Edelsteine auf den neuen Karten (Regel 13).
- Bot-Änderungen (Abschnitt 4) gehören nicht ins Spiel, getrennt umsetzen.

## Offene Fragen
1. Reicht für Elemental der Startdeck-Tausch + Bot-Fix, oder zusätzlich das Passiv („Draw 1 card“)? Empfehlung: erst messen.
2. Prism Bolt Uncommon oder Rare? (Bei mehreren Exemplaren löst das Passiv fast immer aus.)
3. Wayfinder's Gate als Common in den Kartenpool oder direkt ins Startdeck (statt Loose Arrow)?
4. Deadeye: Startdeck-Tausch (Crouch -> Sentry Shot) jetzt oder erst nach Nachmessung?
5. Erinnerung Checkliste: keine neue Subklasse, aber neue Karten brauchen eigene Bilder (Grafiker).
