# Into the Abyss – Events (Übersicht)

*Kopie aus dem claude.ai-Projekt (19.12.2026). Wird bei jeder Änderung an Events sofort mit aktualisiert (CLAUDE.md Regel 15). Stand: 01.01.2027 (fünf neue Events, Forge mit Auflösungsszene; davor: neue Oberfläche für Anomaly und Forge; The Arena erst ab Akt 2; Klicksperre 0,4 s beim Betreten; pro Klick genau eine Aktion; bei Pro-Held-Wahl nur die eigene Animation), 19.12.: The Bell doppelte HP, Bell Warden neues Design. Davor: 11.12.2026, Release 0.8 (Boss-Abstimmung im Event-Stil, Endraum „The Abyss Is Not Done“, Sanctum of the Last Hope – Details ganz unten unter „Stand 11.12.“). Vorher: 08.12.2026, Release 0.7.4 (The Fairy Ring, The Sleepless Bell mit Bell Warden, The Glass Storm; 18 neue Szenenbilder; Auswahl-Animation für jede Option; Zeilenfarben; Banner vor Event-Kämpfen entfernt – Details unter „Stand 08.12.“)*

## Grundregeln

- **Auswahl:** Betritt die Gruppe einen Event-Raum, wird zufällig ein Event aus dem Pool gezogen. Der Pool besteht aus den **allgemeinen Events** und den **Events des aktuellen Bioms**. Alle sind gleich wahrscheinlich. **The Arena** ist erst ab Akt 2 (2. Biom des Runs) im Pool (13.12.).
- **Einmal pro Run:** Jedes Event kommt pro Run höchstens einmal vor (`S.eventsSeen`). Beim Start eines neuen Runs werden alle Event-Reste gelöscht (Event-Kampf, Eskorte, „long road“, Karawanen-Laden).
- **Biom-Stufe L:** L = Nummer des Bioms im Run (1–4). Werte in der Form `a/b/c/d` gelten für L1/L2/L3/L4.
- **Entscheidungsarten:**
  - **pro Held:** Jeder Held wählt für sich. Jeder Spieler sieht und hört nur die Animationen seiner eigenen Helden (Auswahl-Animation seit 12.12.; seit 13.12. auch Replicator-Recycle, Pawnbroker-Klang, Crimson Embrace und Ferryman-Münzflug). Gemeinsame Aktionen ohne Held (Forge-Hammer, Anomaly-Rift, Buddy-Modifikation) und die gemeinsamen Ergebnisfenster sehen alle.
  - **Abstimmung:** Jeder Spieler hat eine Stimme. Bei Gleichstand gewinnt die vorsichtigere Option; bei Oase und Dschinn entscheidet stattdessen der Host. Bei Gleichstand wird die gewinnende Option kurz hervorgehoben (größer, golden), bevor es weitergeht.
  - **Host:** Nur der Host entscheidet.
- **Klicks (12./13.12.):** In den ersten 0,4 s nach dem Betreten eines Events nimmt der Event-Bildschirm keine Klicks an. Pro Klick wird genau eine Aktion ausgeführt; weitere Klicks werden ignoriert, bis die Aktion abgehandelt und die Auswahl neu aufgebaut ist (`ev2/c30/evlock.js`, Host verwirft doppelte Gast-Aktionen).
- **Schaden durch Events tötet nie:** HP-Kosten lassen immer mindestens 1 HP übrig.
- **Formulierung im Spiel:** HP-Kosten, die nur Schaden sind, heißen „Take damage equal to X% of your max HP“. „Lose … max HP“ steht nur dort, wo max HP wirklich sinken, und dann immer mit „permanently“ bzw. „until …“.
- **Karten:**
  - Hex ist die Fluchkarte `hex`.
  - Ein Deck fällt nie unter 10 Karten (`MIN_DECK`).
  - Entfernte oder geopferte Karten geben ihre Gems in den Beutel zurück („Gems returned to your bag: …“).
  - **Tempo und Halten (26.12.):** Alle Event-Animationen laufen gut 50 % länger als vorher (`EVTEMPO` .6 in `evoptfx.js`). Jede veränderte Karte (Anomaly, Forge, Upgrade, Foil, auch am Lagerfeuer und im Sanctum) bleibt 5 s stehen, ein Klick schließt sofort (`gxHold` in `ev2/anim.py`, Test `tests/kartenhalt_t.py`).
  - **Kartengröße (03.12.):** Alle Kartenauswahlen aus Events (Forage, Knowledge, Upgrade, Foil, Remove, Prune, Blueprint, Pact, Anomaly, Forge, Black Market) und das Ergebnisfenster zeigen Karten in voller Reward-Größe. Zentrale CSS-Regel in `ev2/style.css` („ZENTRALE REGEL Kartenauswahl“), gilt automatisch für neue Events. Viele Karten im Ergebnisfenster → scrollen statt verkleinern. Prüftest: `tests/cardsize_all.py`. Seit 08.12. sind die Karten im Ergebnisfenster gestochen scharf (Fenster per CSS zentriert, kein bleibender Filter).
  - **Kartenwahl mit Mindestseltenheit** (Text „at least Rare/Epic“): ab dem Minimum gewichtet (ab Rare 60/30/10, ab Epic 70/30), Legendary höchstens halb so oft wie Epic. Neu würfeln behält das Minimum.
- **Gems:** Jeder Gem aus einem Event wird mit Name, Stufe und Bild angezeigt (im Ergebnisfenster oder als kurzer Hinweis).
- **Bedienung:** Optionen erscheinen als bebilderte Karten. Pro Event gibt es höchstens 2–3 normale Knöpfe (Leave, Decline …). Jedes Event hat einen eigenen Startbildschirm mit Szenenbild.
- **Auswahl-Animation (Regel 16, 08.12.):** Jede Option hat eine kurze Auswahl-Animation (0,7–1,8 s, vor der Wirkung, eigener leiser Klang; Motor `ev2/c30/evoptfx.js`). Gilt für jedes neue Event. Hover auf allen Optionskarten und Arena-Türen: Bild hebt sich 6 px und glimmt in der Event-Farbe.
- **Zeilenfarben (08.12.):** Die Zeilen auf den Optionskarten sind eingefärbt: Vorteil grün, Nachteil gedecktes Rot, Belohnung (Gold, Edelstein, Karte) gold, neutral normal (`ev2/c30/evlinecolor.js`, Tabelle `EVL_TABLE`, Standard AN, ausschaltbar mit localStorage `abyssEvColors`='0').
- **Banner (08.12.):** Vor Event-Kämpfen und in Elite-Kämpfen gibt es keine Text-Banner mehr (u. a. „The Conductor“, „The Bell Warden“, „Ambush!“, „Collapse!“, „Haunted!“, „Rob the poachers“, „The poachers return!“, Geister-Banner der Spirit Hunt). Boss-Intros bleiben. Ein Banner wartet immer, bis ein offenes Ergebnisfenster weg ist (`ev2/c30/bannerwait.js`, `ev2/c30/elitebanner.js`).
- **Hintergründe (03.12.):** Auswahl- und Ergebnisfenster (Karten wählen, Gold-oder-Karte, Upgrade/Foil/Remove usw.) zeigen automatisch die Szene ihres Events, abgedunkelt und weichgezeichnet, mit dunklerem Streifen oben für Titel und Knöpfe (`ev2/c30/evscene.js`). Gilt für jedes Event mit Szene, auch für neue.
- **Event-Gegner (04.12.):** Alle Event-Kampfgegner haben ein sichtbares Gimmick mit Statussymbol und Tooltip (Code `ev2/c30/eventfoes2.js`). Feste Gimmicks sind Unremovable; Prey und Quarry sind reinigbar.
- **Kampfhintergründe (27.12.):** Jeder Event-Kampf hat einen eigenen Schauplatz (Code `ev2/c30/evbg/`, eine Datei je Szene, Auswahl in `kern.js`, Test `tests/evbg_t.py`, Fotos `tools/evbg_shot.py`): Schmied → The Forge, Arena → The Arena, Spirit Hunt → Spirit Clearing, Wilderer → Poachers' Camp, Hollow Crown Demon → Bargain Circle, Spuk im Manor → Hollow Manor Hall, Master of the House → The Attic, Bell Warden → The Bell Tower, Crystal Giant → Crystal Hollow, Hinterhalt nach der Lawine → After the Avalanche, Linger in der Oase → Oasis at Nightfall, Escort und Hired Blades → The Stranded Caravan, The Conductor → The Steam Tram.

---

## Allgemeine Events (in jedem Biom)

| Event | Entscheidung | Ablauf und Werte |
|---|---|---|
| **The Forge** | Host | Karten beliebig oft upgraden (normales Upgrade; Text: „upgrade cards as often as you dare“). Option als Bildkarte „Swing the hammer“ (06.12.). **Neue Oberfläche (13.12.):** Helden als Reiter (eigene zuerst, „Upgrades here: n“), Schmied-Risiko als 5-stufige Hammer-Leiste mit Prozent, nur der Host wertet auf, dafür die Karten aller Helden; Gäste sehen zu („View only“, seit 26.12., `ev2/c30/anforge.js`). Nach dem 1. Upgrade kommt der Schmied mit 20 % zurück, nach jedem weiteren mit 20 % mehr (max. 100 %). Ob er kommt, sieht man erst, wenn die aufgewertete Karte fertig gezeigt ist: dann startet der Kampf bei allen zugleich (26.12., `ev2/c30/smithgo.js`). Kommt er, folgt ein Elite-Kampf gegen den **Furious Blacksmith** (85 HP, Thorns 2). **Thief:** Er markiert den Helden mit den meisten Forge-Upgrades; seine gezielten Angriffe gehen auf ihn (Taunt geht vor). Hammer Blow ist ein Splash-Angriff (Thief voll, Nachbarn halb). **Schmied (27.12.):** Der Kampf startet erst, wenn die Upgrade-Anzeige durch ist. Mitspieler sehen sie jetzt auch, ein Klick kürzt frühestens 1,5 s nach dem Hammerschlag ab. **Auflösung (01.01.2027):** Nach jedem Upgrade kommt dieselbe Szene vor der Werkstatttür (Schritte, Schatten, Gefahr in Prozent). Danach „All quiet“ mit der nächsten Chance oder die Tür fliegt auf: „The blacksmith is back!“ und der Kampf beginnt (`ev2/c30/forgereveal.js`, Banner entfällt). |
| **The Arena** | Abstimmung (Gleichstand: vorsichtigere Wahl – Leave > Easy > Medium > Hard) | **Erst ab Akt 2** (nicht im 1. Biom des Runs, 13.12.). **Easy:** normaler Kampf, normale Belohnung. **Medium:** Elite-Kampf, gute Belohnung. **Hard:** zwei Eliten gleichzeitig, sehr gute Belohnung (Karten mindestens Rare). Ausgeschlossene Paare: Necromancer + Lich King, Mirage Djinn + Scarab Queen, Dwarf Thane + Granite Titan. Oder gehen. |
| **The Anomaly** | pro Spieler | Eine Karte wird in eine zufällige andere verwandelt (Option als Bildkarte „Enter the rift“). Der 1. Versuch ist gratis, jeder weitere kostet 10 Gold mehr (pro Held getrennt gezählt). **Neue Oberfläche (13.12.):** Reiter nur der eigenen Helden (Portrait, Gold, „Tries: n, next: X Gold/Free“), darunter nur das Deck des gewählten Helden, Hover-Marke „Transform“ mit Preis; Mitspieler nur als kleine Portraits mit Versuchszahl (`ev2/c30/anforge.js`). Seit 19.12.: bleibt offen, solange ein anderer eigener Held noch bezahlen kann. |
| **Campfire** | pro Held | Banner „A hidden campfire!“, danach keine Blende mehr: Zweige schieben sich von links und rechts übers Bild (in der Citadel Dampfschwaden), Glut steigt auf. Wie ein Lagerfeuer-Raum: Rasten (30 % Heilung; mit The Embrace nur 15 %), eine Karte upgraden oder einen Gem aus einer Karte lösen. |

---

## Wald (The Raging Woods)

### The Heartwood Spring – pro Held

Das Event endet, sobald alle gewählt haben.

| Option | Wirkung |
|---|---|
| Wellspring | Volle Heilung und eine zufällige Karte wird upgegradet. |
| Heartwood | +6/8/10/12 max HP (und um denselben Wert heilen). |
| Pruning | Eine Karte gratis entfernen, Gems zurück in den Beutel. Nur möglich, wenn das Deck mehr als 10 Karten hat. |

### The Bloodroot Altar – pro Held, freiwillig

Die aktuellen HP müssen höher sein als die Kosten. Kosten = Schaden in Höhe von X % der max HP.

| Option | Kosten | Belohnung |
|---|---|---|
| Thin Cut | 15 % max HP als Schaden | Uncommon-Gem |
| Deep Cut | 30 % max HP als Schaden | Rare-Gem |
| Open Vein | 50 % max HP als Schaden | Epic-Gem |
| Heart's Blood | 75 % max HP als Schaden | Legendary-Gem (erst ab Biom 3) |
| Walk away | – | nichts |

### The Spirit Hunt – Abstimmung

- Szene (08.12., Version 4): ruhige Nachtlichtung mit Mond und Nebel, vier halbtransparente Leuchtgeister in ihren Farben (Wolf rot, Bär blau, Schlange grün, Falke gelb), ohne Fährten. Optionskachel „The Serpent“ neu (klare S-Form). Kein Geister-Banner mehr vor dem Kampf.
- Jeder Sieg gibt ein **Totem**, das die jeweilige Form von Morrgan schwächt.
  - Die Totems erscheinen als Symbole an Morrgan; beim Drüberfahren wird der Effekt erklärt.
  - Geschwächte Absichten tragen den Zusatz „(weakened)“.
- Nach einem Sieg darf die Gruppe einen zweiten, anderen Geist jagen. Dazwischen gibt es keine Heilung, insgesamt höchstens 2 Jagden.

| Geist | Gegner und Gimmick | Belohnung | Totem |
|---|---|---|---|
| Wolf | 3 Thorn Stalker (−30 % HP). **Prey:** Die Wölfe jagen einen Helden (Taunt-Held, sonst niedrigste HP), jeder weitere Wolfsangriff auf ihn +2 Schaden; reinigbar | doppeltes Gold statt Kartenwahl | Flanking Pounce 4×2 statt ×3 |
| Bear | Spirit of the Bear (HP wie Crystal Giant – 06.12. doppelte Skalierung behoben, Crushing Paw 12, Block 14, Taunt). **Thick Hide:** sein Block verfällt nicht; Maul 10 + halber Block | Kartenwahl mindestens Rare („Reward: a card choice (at least Rare).“) | Maul gibt 7 statt 14 Block |
| Serpent | 2 Nightshade + Spore Shaman (Toxic Bloom Poison 2). **Coiling Venom:** Gift auf den Helden zerfällt nicht, solange der Spore Shaman lebt | Rare-Gem statt Karte | Venom Fang: Poison 1, kein Weak |
| Falcon | 2 Reed Archer + Pinecone Sniper. **Updraft:** nach jedem 2. Zug weicht der Schütze dem nächsten Heldentreffer aus | Kartenwahl mindestens Epic („Reward: a card choice (at least Epic).“) | Diving Talons 5×2, kein Brittle |

### The Snared Stag – Abstimmung

| Option | Wirkung |
|---|---|
| Free the stag | Alle Helden nehmen Schaden in Höhe von 10 % ihrer max HP. **Stag's Blessing:** bis zum Biomende heilt jeder Held nach jedem Kampf 10 %. Mit 40 % kehren 3 Wilderer zurück (Kampf, ohne Banner). |
| Take the trophy | 80/100/120/140 Gold und ein Uncommon-Gem pro Held. **Marked by the Forest:** In den nächsten 3 Kämpfen starten die Gegner mit +2 Strength pro Biomstufe. |
| Rob the poachers | Kampf gegen 4 Wilderer (Brute, Marksman, Cutthroat, Hedge-Witch). **Quarry:** Der Marksman markiert in Runde 1, 4, 7 … einen zufälligen Helden (2 Züge, reinigbar); Einzeltreffer der Wilderer gehen auf ihn, +2 Schaden. Stirbt der Marksman, endet die Markierung. Sieg: +100 Gold pro Held zusätzlich zur normalen Belohnung. |
| Leave | nichts |

### The Fairy Ring – pro Held (neu 08.12.)

Szene: Waldlichtung bei Nacht, Ring aus leuchtenden Pilzen, tanzende Lichtgestalten; Tiefenstaffelung Hintergrundwald → Pilzring → Vordergrundstämme. Code `ev2/c30/ev_0812.js`, Bilder `ev2/c30/ev_art_0812.js`.

| Option | Wirkung |
|---|---|
| Join the Dance | 2 zufällige Karten werden upgegradet. Schaden in Höhe von 15 % der max HP (nie tödlich). Animation: Feenreigen vor dem Upgrade. |
| Leave an Offering | 40/55/70/85 Gold zahlen, dafür 1 zufälliger Gem. |
| Trade with the Fae | Eine Karte wählen und abgeben, dafür eine zufällige Karte der nächsthöheren Seltenheit. Legendary- und Fluchkarten nicht tauschbar. Gems der Karte zurück in den Beutel (mit Fragile Gems: zerstört). Deck mindestens 10 Karten. |
| Step around the ring | nichts |

### The Magpie Queen – pro Held (neu 01.01.2027)

Regeln für alle vier neuen Events vom 01.01.2027 (Code `ev2/c30/ev_0101.js`, Szenen `ev_0101_art_*.js`, Animationen `ev_0101_fx_*.js`): Gems der entfernten Karte gehen in den Beutel (Fragile Gems: zerstört), der Shop-Preis fürs Entfernen steigt nicht, das Deck behält mindestens 10 Karten, „Back“ führt ohne Kosten zu den Optionen zurück.

| Option | Wirkung |
|---|---|
| Let Her Pick | 3 zufällige Karten aus dem Deck, eine davon auswählen und entfernen, dazu 10/15/20/25 Gold. Die drei Karten stehen fest, auch nach „Back“. |
| Offer a Gem | Gem aus dem Beutel (keine Runen, kein Prismatic) abgeben. Nach jedem der nächsten 5 Kämpfe bringt die Elster Gold: Common 8, Uncommon 12, Rare 18, Epic 26, Legendary 36. Gilt über Biome hinweg und auch für gefallene Helden. Status „Magpie“. Nicht wählbar, solange schon eine Elster folgt. |
| Rob the Nest | Schaden 10 % der max HP. Das Nest enthält 45/55/65/75 Gold je lebendem Helden, geteilt durch alle, die es plündern; höchstens 90/110/130/150 pro Held. |
| Back Away | nichts |

---

## Nacht (The Eternal Night)

### The Dark Bargain – pro Held

- Pakte:
  - **Lesser Pact:** 1 Hex ins Deck → 1 von 3 Epic-Karten der eigenen Spezialisierung.
  - **Greater Pact:** 3 Hex → 1 von 3 Legendary-Karten.
  - **Crowned Pact:** 5 Hex → 1 von 3 Legendary-Foil-Karten.
- **Decline:** Lehnt auch nur ein Held ab, folgt ein Elite-Kampf gegen den **Hollow Crown Demon**. Er greift nur die vorderste Position an. **Hunger:** startet bei 0 und steigt jeden Zug um 1; Angriff 11 + 4 pro Hunger (keine Strength mehr). Fügt die Gruppe ihm in einer Runde mindestens 25 % seiner max HP zu, sinkt Hunger um 2.

### The Hollow Manor – Abstimmung pro Stockwerk

- **Stockwerke 1 und 2:** je 2 Türen. Jeder Hinweis passt zu 2 möglichen Räumen (je 50 %):

  | Hinweis | Mögliche Räume |
  |---|---|
  | Flickering Candle | Ruhe oder Spuk |
  | Gold Glint Under the Door | Schatz oder Falle |
  | Scratching and Whispers | Spuk oder Falle |
  | Music Box Melody | Ruhe oder Schatz |

- **Räume:**
  - **Schatz:** 40 Gold und ein Uncommon-Gem pro Held (Gem mit Namen im Ergebnisfenster).
  - **Ruhe:** 25 % Heilung und alle Hex entfernt. Das Ergebnisfenster nennt pro Held, wie viele Hex entfernt wurden („N Hex removed“, bei mehreren Helden mit Heldenname; nur wenn mindestens 1).
  - **Falle:** alle nehmen Schaden in Höhe von 15 % ihrer max HP.
  - **Spuk:** Kampf gegen Phantom Shade, Moaning Wraith, Banshee und Grave Hexer (ohne Banner). Ein Sieg gibt einen Rare-Gem pro Held, danach geht es im Haus weiter.
- Nach jedem Stockwerk darf die Gruppe gehen und behält alles.
- **Dachboden:** Master of the House (Phantom Duelist, +30 % HP, HP-Faktor ×1,1) mit 2 Candle Imps als Elite. Solange die Candle Imps stehen, dauert seine Phantom-Phase 2 Runden statt 1. Sieg: Kartenwahl mindestens Epic und ein Rare-Gem pro Held („Victory: a card choice (at least Epic) and a Rare gem for every hero.“).

### The Ferryman's Toll – pro Held, man darf auch für andere zahlen

| Münze | Preis | Wiederbelebung |
|---|---|---|
| Copper | 40 Gold | mit 30 % max HP |
| Silver | 80 Gold | mit 60 % max HP, ohne Debuffs |
| Golden | 140 Gold | mit vollen HP und 15 Block |

- Die Münze gilt bis einschließlich zum Biom-Boss und belebt einmal wieder.
- Ein wiederbelebter Held gilt nicht als gefallen und bekommt die volle Belohnung.
- Ungenutzte Münzen verfallen am Biomende.
- **Auslösen (06.12.):** Die Münze erscheint vor dem Kopf des Helden, dreht sich, leuchtet auf und sinkt in die Brust (Klang je Münze). Die HP-Leiste springt erst danach auf den neuen Wert. Kein Schwebetext.

### The Crimson Embrace – pro Held (jeder wählt selbst, alle dürfen wählen)

| Option | Gabe | Preis |
|---|---|---|
| Refuse | – | – |
| A Taste | Lifesteal: heilt 15 % des verursachten Schadens, bis zum Biom-Boss | −10 % max HP bis dahin (danach zurück). Text: „lose 10% of your max HP until then“ |
| The Embrace (dauerhaft, nur 1× pro Run) | +1 Schaden und 1 HP Heilung pro Treffer | −20 % max HP dauerhaft („permanently“). Lagerfeuer heilen nur 15 %. Sichtbar als gesperrtes Statussymbol am Helden. **Sun-Sick:** doppeltes Burn durch die Scorching Sun, und die Wüste hat immer die Scorching Sun als Affix. |

### The Sleepless Bell – Abstimmung (neu 08.12.)

Szene: Glockenturm über einem Friedhof, die Glocke schwingt von selbst. Bei Gleichstand gewinnt „Slip past“; der Host darf keine Stimme überspringen.

| Option | Wirkung |
|---|---|
| Silence the Bell | Elite-Kampf gegen den **Bell Warden** (siehe unten, ohne Banner). Sieg: jeder Held 60/75/90/105 Gold und 1 von 3 Karten, Rare oder besser. |
| Ring it Louder | Jeder Held nimmt Schaden in Höhe von 10 % seiner max HP und wählt 1 von 3 Epic-Karten. Der nächste Kampf hat 1 zusätzlichen Gegner. Animation: Hand am Seil ruckt zweimal, Glocke schwingt, Schallwellen, Grabsteine beben. |
| Pray for the Dead | Alle Helden heilen 40 % ihrer max HP (vorher 20 %), jeder bekommt 1 Hex ins Deck. Gebets-Animation mit Lichtstrahl und aufsteigenden Funken. |
| Slip past | nichts |

**Bell Warden (Event-Elite, koop-tauglich):** Warden (85 HP; Clapper Swing, Lantern Strike, Dirge Sweep; seit 19.12. neues Design: Kapuzen-Glöckner mit Läutehammer und Laternenstab) und **The Bell** als eigenes Ziel (50/60/70/80 HP × Gruppenfaktor, seit 19.12. verdoppelt, greift nie an).
- **Toll** (Unremovable, Countdown): alle 3 Runden läutet die Glocke vor den Gegnerzügen. Alle Helden verlieren ihren Block (Block zerspringt sichtbar), ein **Restless Dead** steigt aus dem Grab.
- **Gegenspiel:** Glocke zerstört → kein Läuten mehr, der Warden ist 2 Angriffe lang **Silenced** (−25 % Schaden), die Restless Dead fliehen. Stirbt der Warden, verstummt die Glocke.
- **Hard:** gesperrte Passive **Funeral Toll**: beim Läuten zusätzlich 1 Weak auf alle Helden und 2 Restless Dead; Glocke +20 % HP; dazu die üblichen +5 % HP/Schaden.

---

### The Midnight Portrait – pro Held (neu 01.01.2027)

| Option | Wirkung |
|---|---|
| Have a Card Painted | Eine Karte entfernen. Der Biom-Boss hat +5 % HP. |
| Sit for a Portrait | 10 % der max HP fehlen (mind. 3), bis der Biom-Boss besiegt ist. Dann kommen sie zurück, dazu +8/10/12/14 max HP. Status „Unfinished Portrait“. |
| Slash the Canvases | Schaden 10 % der max HP. Der Biom-Boss hat 5 % weniger HP. |
| Pocket a Silver Frame | 30/40/50/60 Gold |

Die Boss-HP aller Helden werden zusammengezählt, höchstens ±10 % (addiert sich mit dem Dschinn-Wunsch). Der Boss zeigt dann den Status „Royal Gallery“.

## Gipfel (The Shattered Peaks)

### The Collapsing Mine – Abstimmung: weitergraben oder den Wagen nehmen

| Stufe | Beute im Wagen (pro Held) | Einsturzrisiko |
|---|---|---|
| 1 | 20/30/40/50 Gold | 20 % |
| 2 | + Uncommon-Gem | 30 % |
| 3 | + Rare-Gem | 40 % |
| 4 | + Epic-Gem | 50 % |
| 5 | + Legendary-Gem | 60 % |

- **Einsturz:** Der Wagen ist verloren und alle nehmen Schaden in Höhe von 20 % ihrer max HP (ohne Banner).
- Ein Klick gräbt genau eine Stufe: Weitere schnelle Klicks zählen nicht, bis die Beute der Stufe zu sehen war. Nach einem Einsturz verschwinden ihre Einblendungen (02.01.).
- Der Wagen fährt sichtbar auf den Schienen voran. Künftige Stufen und Belohnungen werden nicht angezeigt; der „Dig“-Knopf wird mit jeder Stufe rissiger und röter.

### The Guildhall Donation Drive – gemeinsamer Topf

- Den Spender wählt man über die Heldenleiste (das Kassenbuch), gespendet wird über 4 Bildkarten (10/25/50/All); es fällt keine Gold-Send-Steuer an. Das Fenster passt bei allen Auflösungen und 1–4 Helden (06.12.). Das Event schließt sich erst von selbst, wenn kein eigener lebender Held mehr spenden kann (weniger als 10 Gold, 26.12.).
- N = Anzahl der Helden.

| Stufe | Schwelle | Wirkung für alle |
|---|---|---|
| 1 – Hearth | 25·N | 30 % Heilung |
| 2 – Armory | 60·N | Rare-Kartenwahl |
| 3 – Vault | 100·N | Epic-Gem |
| 4 – Throne | 150·N | Legendary-Gem + 1 Karte gratis entfernen |

- **Benefactor:** Der größte Spender (mindestens 50 Gold) bekommt eine zusätzliche Rare-Kartenwahl.
- Die Stufen wirken beim Verlassen; eingezahltes Gold gibt es nicht zurück.

### The Crystal Golem – Abstimmung

- **Feed it:** Ein Gem aus einem Beutel geht an den Golem. Er kämpft 3 Kämpfe lang ganz vorne als Verbündeter (Taunt, Armor 3) und handelt vor den Gegnern.

  | Gem | HP | Aktion |
  |---|---|---|
  | Common | 20 | Front Attack 6 |
  | Uncommon | 30 | Front Attack 8 |
  | Rare | 45 | Front Attack 10 + 5 Block für den schwächsten Helden |
  | Epic | 60 | Front Attack 12 + 6 Block für den schwächsten Helden |
  | Legendary | 80 | Front Attack 14 + 8 Block für alle Helden |

  - **Golem Heart:** Überlebt der Golem alle 3 Kämpfe, bekommt der Spender einen Gem eine Stufe höher (mit Namen im Ergebnisfenster). Stirbt er, ist der Gem weg.
  - Über dem Golem wird angezeigt, wie viel Schaden er in dieser Runde nehmen wird (nach Rüstung).
- **Smash it:** Elite-Kampf gegen den Crystal Giant (≈3× Golem-HP, Armor 3, Crystal Fist 10, Refract Splash 6; ohne Banner). **Stored Light:** Jeder Area-Treffer der Helden lädt ihn um 2 auf (max 20); Refract entlädt das gespeicherte Licht als Zusatzschaden, danach 0. Sieg: jeder lebende Held bekommt 1 Rare-Gem (im Belohnungsfenster als Bonus je Held). Text: „Victory: A Rare Gem for every hero.“
- **Leave**

### The Avalanche – Abstimmung, Gleichstand bedeutet „Wait it out“

| Option | Wirkung |
|---|---|
| Dig through | Alle nehmen Schaden in Höhe von 20/25/30/35 % ihrer max HP (nie tödlich). Text: „All heroes take damage equal to 20% of their max HP (never deadly).“ |
| Wait it out | Kein Goldverlust mehr: nur ein Hinterhalt – Kampf mit einem zusätzlichen Gegner (ohne Banner). Text: „You are ambushed while waiting: a fight with one extra enemy.“ |
| Take the long road | Die nächsten 2 Räume sind feste normale Kämpfe (ohne Zusatz-Gem). |

### The Abandoned Armory – pro Held, wer zuerst kommt

- Es liegen N+1 Schätze aus einem Pool von 8 in der Szene; jeder Held nimmt genau einen.
- Beim Drüberfahren wird der Effekt angezeigt.

| Schatz | Wirkung |
|---|---|
| Dwarven Plate | +10/12/14/16 max HP und volle Heilung |
| Thunder Rune | Epic-Gem |
| Master's Blueprint | 1 von 3 Rare-Karten der Spezialisierung, als Foil |
| Gold Hoard | 150/175/200/225 Gold |
| Rune Anvil | 2 Karten upgraden |
| Miner's Lantern | Rare-Spezialisierungs-Gem |
| Barrel of Dwarven Ale (Team) | Alle heilen 40 % |
| Cartographer's Map (Team) | Die nächsten 3 Wegwahlen zeigen 3 Türen |

---

### The Giant's Scales – pro Held, gemeinsames Ergebnis (neu 01.01.2027)

Der Felsen wiegt 2 × lebende Helden + 1 (also 3/5/7/9), fest beim Betreten.

| Option | Wirkung |
|---|---|
| Lay Down a Card | Eine Karte entfernen. Gewicht: Common 1, Uncommon 2, Rare 3, Epic 4, Legendary 5, Hex 0 (steht bei der Auswahl an jeder Karte). |
| Lay Down Your Purse | 25/30/35/40 Gold zahlen, wiegt 2. Nur ab 2 Helden. |
| Chip the Boulder | Schaden 15 % der max HP, ein Uncommon-Gem, der Felsen wiegt 1 weniger. |
| Rest on the Steps | 10 % der max HP heilen |

Wenn alle gewählt haben: Stimmt das Gewicht genau, bekommt jeder Held einen Rare-Gem. Sonst nimmt jeder, der etwas in die Schale gelegt hat, Schaden in Höhe von 10 % der max HP. Hat niemand etwas hineingelegt, passiert nichts.

## Wüste (The Scorching Sands)

### The Scarab Derby – pro Held, gemeinsames Rennen (neu 01.01.2027)

Vier Käfer: Ruby, Jade, Lapis, Amber (allein nur drei, ohne Amber). Das Rennen startet, wenn alle Helden gewählt haben. Code `ev2/c30/ev_derby.js`, Test `tests/ev_derby_t.py`.

| Option | Wirkung (L1/L2/L3/L4) |
|---|---|
| Bet Gold | 30/35/40/45 Gold auf einen Käfer. Gewinnt er: 150/175/200/225 Gold. |
| Bet a Gem | Gem aus dem Beutel setzen (keine Runen, kein Prismatic). Gewinnt der Käfer: Gem zurück und 3 weitere derselben Stufe. |
| Feed a Runner | Eine Karte entfernen, Schaden 10 % der max HP. Der Käfer kann nicht mehr gewinnen. Nicht möglich, wenn schon jemand auf ihn gesetzt hat. |
| Polish the Shells | 20/25/30/35 Gold |

Alle laufenden Käfer haben dieselbe Chance (25 %, 33 %, 50 %, 100 %; allein 33 %, 50 %, 100 %). Sind alle satt, fällt das Rennen aus. Bezahlt wird erst mit der Wahl des Käfers, „Back“ geht kostenlos einen Schritt zurück.

### The Oasis at Dusk – Abstimmung pro Stunde, bei Gleichstand entscheidet der Host

Es gibt 3 Stunden; Wiederholungen sind erlaubt. Szene (03.12. überarbeitet): Oase in der Abenddämmerung mit ersten Sternen, violetten Dünen, Palmen am Ufer mit Spiegelung und Sonnenglitzern; erscheint auch abgedunkelt hinter der Forage-Auswahl. Mehrfachklick führt eine Stunde nur einmal aus (13.12.).

| Option | Wirkung |
|---|---|
| Rest | Alle heilen 30 %. |
| Fill waterskins | Nur unter der Scorching Sun. **Hydrated** für 2 Kämpfe: Die Sonne verbrennt die Helden nicht. Nochmal: +2 Kämpfe. |
| Forage | Jeder Held wählt 20/30/40/50 Gold oder 1 von 3 Uncommon-Karten (volle Kartengröße). |
| Scout | Die nächsten 3 Wegwahlen zeigen 3 Türen; Elite-Türen verraten ihren Gegner. |
| Pray at the shrine (1×) | Jeder Held +4 max HP. |
| Linger (nur als 4. Stunde) | Alle heilen 15 %, danach ein Skarabäen-Hinterhalt: Kampf mit einem Zusatzgegner (ohne Banner). |

### The Djinn's Three Wishes – Abstimmung pro Wunsch, bei Gleichstand entscheidet der Host

- Es gibt bis zu 3 Wünsche. Der Dschinn bietet 5 zufällige der 8 Wünsche an; ab dem 2. Wunsch kommt **Freedom** dazu.
- Mit 25 % ersetzt **Wish for More Wishes** einen Angebotsplatz: +2 Wünsche, aber alle Preise verdoppeln sich, auch rückwirkend – angezeigt und seit 06.12. auch wirklich doppelt abgerechnet (Riches: zweimal 10 %). Dieser Wunsch zählt selbst nicht als Wunsch.

| Wunsch | Gabe | Preis (verdoppelt) |
|---|---|---|
| Riches | +100/120/140/160 Gold je Held | −10 % max HP dauerhaft, mindestens 3 (2×). Text: „Every hero loses 10% of their max HP permanently (at least 3).“ |
| Power | 2 Karten upgraden je Held | 1 Hex (2 Hex) |
| Brilliance | 1 Karte wird Foil | diese Karte erhält Vanish |
| Life | volle Heilung und +8 max HP | −60 Gold je Held (−120) |
| Knowledge | 1 von 3 Epic-Karten | Biom-Boss +10 % HP (+20 %), stapelt nicht |
| Fortune | Rare-Gem je Held | Burn 5 zu Beginn der nächsten 2 Kämpfe (Burn 10) |
| Swiftness | +1 Energie in Runde 1 bis zum Biomende | Vulnerable 2 zu Beginn jedes Kampfes (Vulnerable 4) |
| Protection | die nächsten 5 Kämpfe mit 12 Block starten | jetzt 25 % der aktuellen HP verlieren (2×) |
| Freedom | macht einen früheren Wunsch samt Preis rückgängig | zählt als Wunsch |
| Wish for nothing | nichts, der Dschinn verschwindet beleidigt | – |

### The Stranded Caravan – Abstimmung

| Option | Wirkung |
|---|---|
| Escort | Die nächsten 2 Räume sind feste Kämpfe gegen Skarabäen; der 2. hat einen Gegner mehr. Nach jedem Sieg +30/40/50/60 Gold je Held. Danach öffnet der **Karawanen-Laden**: 3 Karten (mindestens eine Rare) und 3 Gems, alles −40 %, dazu 1 Rare-Gem gratis pro Held. |
| Rob them | Sofort 100/125/150/175 Gold je Held. Der nächste Raum ist ein Elite-Kampf **„Hired Blades“** (zufällige Wüsten-Elite). **Well Paid:** startet mit Block in Höhe von 10 % seiner HP (HP −8 %); bei 25 % HP lässt er den Beutel fallen (kein Gold) und wird Desperate (+2 Strength). |
| Pass by | nichts |

### The Quicksand – pro Held

- Ein zufälliger lebender Held sinkt ein.
- Ohne Hilfe verliert er 40 % seiner aktuellen HP, und eine zufällige Karte wird verschüttet (entfernt, Gems zurück in den Beutel).
- Jeder andere Held kann einmal helfen:
  - **Rope:** 30 Gold.
  - **Pull:** Schaden in Höhe von 15 % der eigenen max HP.
  - **Sacrifice:** Eine zufällige eigene Karte geht verloren (nur bei mehr als 10 Karten).
- Helfen alle, ist er gerettet.
- **Allein (kein anderer lebender Held):** „Call for help“ rettet den Helden. Der Nomade nimmt alles Gold, höchstens 50. Die Option ist immer wählbar, auch mit 0 Gold (dann hilft er umsonst). Text: „A passing nomad pulls you out. Takes all your gold, up to 50.“ Alternative: „Struggle alone“.

### The Glass Storm – pro Held (neu 08.12.)

Szene: oranger Himmel, Sturmwalze mit blauen Glassplittern, halb vergrabene Glasstatue eines Kriegers.

| Option | Wirkung |
|---|---|
| Walk into the Storm | Schaden in Höhe von 20 % der max HP (nie tödlich). Eine zufällige Karte im Deck wird Foil (keine Hex-/Statuskarten, keine schon foilierten). Animation: Glassplitter-Sturm, dann Foil-Schimmer. |
| Break the Statue | 2 zufällige Gems, Schaden in Höhe von 10 % der max HP. Animation: Risse, Statue zerspringt, 2 Edelsteine fliegen zum Helden. |
| Shelter behind the Dunes | 15 % der max HP heilen. |

---

## Citadel (The Clockwork Citadel)

Der Pool dieses Bioms hat genau 5 Events. Build your Buddy ist aus dem allgemeinen Pool entfernt und kommt nur noch hier vor. Die Werte mit Biom-Faktor gelten nach Biom-Stufe L (1–4), siehe Grundregeln.

| Event | Entscheidung | Optionen |
|---|---|---|
| **Build your Buddy** | Host würfelt, ein Held baut | Bildkarte „Build a Buddy“ |
| **The Fortune Engine** | pro Held | „Pull the lever“, „Walk away“ |
| **The Pawnbroker of Hours** | pro Held, einmal | „Pawn a card“, „Pawn a gem“, „Leave“ |
| **The Steam Tram** | Abstimmung | „Ride inside“, „Tunnel!“, „Let it go“ |
| **The Replicator** | pro Held, einmal | „Careful copy“, „Overclocked copy“, „Recycle“, „Leave“ |

### Build your Buddy – Host würfelt, ein Held baut

- Die Seltenheit wird gewürfelt, mindestens Uncommon (ein Common wird neu gewürfelt). Die Gacha-Animation läuft am Startknopf.
- Danach wählt der Host den Helden. Anzahl Modifikationen = Seltenheitsstufe: Uncommon 2, Rare 3, Epic 4, Legendary 5. Je Schritt stehen 2 Modifikationen zur Wahl, eine davon kann eine Klassen-Modifikation sein.
- Die Buddy-Karte kommt ins Deck und hat immer Vanish. Der Code-Text nennt „+50 % auf alle Werte“ für Buddy-Karten.
- Leave gibt es nur vor dem Würfeln. Ab dann muss die Karte fertig gebaut werden (Leave-Befehle werden ignoriert, auch im Koop).
- Offen: Der Einladungstext nennt je Stufe einen Gem-Slot. Die Zuordnung im Code ist noch nicht geprüft.

### The Fortune Engine – pro Held

- „Pull the lever“ kostet Gold je Zug, „Walk away“ beendet den Automaten und behält die Gewinne.
- Preis des n-ten Zugs: round((15 + 10 × (n − 1)) × Mult). Mult nach Biom-Stufe: L1 1,0; L2 1,2; L3 1,4; L4 1,6. Mit Gold zu wenig ist der Zug ausgegraut.

| Zug | L1 | L2 | L3 | L4 |
|---|---|---|---|---|
| 1 | 15 | 18 | 21 | 24 |
| 2 | 25 | 30 | 35 | 40 |
| 3 | 35 | 42 | 49 | 56 |
| 4 | 45 | 54 | 63 | 72 |

- Rost pro Walze: 8 % beim 1. Zug, +7 % je weiterem Zug, höchstens 50 %. Die übrigen Symbole: Münze 34, Edelstein 26, Karte 26, Krone 14 (Anteile am Nicht-Rost-Rest).
- Seit 01.01.2027: 25 % der Züge ohne Gewinn werden zu einem kleinen Gewinn. Züge ohne Gewinn beim 1. bis 6. Zug: 33, 38, 44, 48, 52, 54 % (vorher 43, 51, 57, 62, 66, 69 %). „Boom!“ bleibt unverändert.

| Symbole | Name | Gewinn |
|---|---|---|
| 3 × Krone | Jackpot! | Legendary-Kartenwahl (1 aus 3) |
| 3 × Münze | Gold Rush | +120 × Mult Gold (L1 120, L4 192) |
| 3 × Edelstein | Treasure | Epic-Edelstein |
| 3 × Karte | Full House | Epic-Kartenwahl (1 aus 3) |
| 2 × Krone | Royal Pair | Rare-Edelstein |
| 2 × Edelstein | Pair of Gems | Uncommon-Edelstein |
| 2 × Karte | Pair of Cards | Uncommon-Kartenwahl (1 aus 3) |
| 2 × Münze | Pair of Coins | +35 × Mult Gold (L1 35, L4 56) |
| 3 × Rost | Boom! | 15 % der max HP als Schaden, nie tödlich. Die Maschine ist danach Schrott. |

- Gold und Edelsteine gibt es sofort. Eine Kartenwahl muss erledigt sein, bevor der nächste Zug geht.
- Boom betrifft nur die eigene Maschine des Helden.

### The Pawnbroker of Hours – pro Held, einmal

- **Pawn a card:** nur Karten ohne Upgrade, die sich upgraden lassen. Das Deck muss mehr als 10 Karten haben. Die Edelsteine der Karte kommen in den Beutel. Nach 4 Kämpfen kommt die Karte upgradet zurück.
- **Pawn a gem:** nicht Prismatic, Edelsteine in Karten zählen mit. Nach 4 Kämpfen kommt der Edelstein eine Stufe höher zurück. Legendary wird Prismatic (gleicher Typ, sonst zufälliger Prismatic). Die Edelstein-Kacheln sind seit 12.12. dunkel mit heller, normaler Schrift (lesbar).
- Status Pawn Ticket: Zahl = verbleibende Kämpfe, gesperrt (Unremovable). Ein Pfand je Held.
- Lauf-Ende: Pfand verloren.
- **Tod (Nutzer 06.12.):** Das Pfand verfällt nicht. Es zählt weiter und kommt an den Helden zurück, auch nach einer Wiederbelebung.

### The Steam Tram – Abstimmung

- Bei Gleichstand gewinnt die vorsichtigere Option (Reihenfolge der caution-Liste im Code: Let it go, Ride inside, Tunnel!).

| Option | Wirkung |
|---|---|
| Ride inside | Alle heilen 15 % der max HP. Der nächste normale Raum auf dem Weg wird übersprungen (nie Elite, Boss oder Pflichtraum). |
| Tunnel! | Tunnel-Animation. Alle nehmen 10 % der max HP als Schaden (nie tödlich). Danach Elite-Kampf gegen The Conductor (kein Banner mehr; der Kampf startet erst, wenn das HP-Ergebnisfenster weg ist). |
| Let it go | Die Tram fährt ohne die Gruppe weiter. |

**Elite: The Conductor (Basis 90 HP)**

- Timetable 3, 2, 1, 0. Bei 0 fährt die Tram unter einer Brücke durch (Low Bridge in der Heldenrunde, also Runde 4, 8 …). Dann trifft jede gespielte Angriffskarte den eigenen Helden für Schaden (Basis 5, skaliert mit der Heldenzahl), Block hilft nicht. Skill, Block und Power sind sicher.
- Anzeige (08.12.): kein „Low Bridge!“-Banner mehr. Die Info steht im Statussymbol „Low Bridge“ an den Helden, Angriffskarten sind rot markiert, der Conductor zeigt Timetable und Absicht. Der Brückenbogen erscheint nur noch in der Brückenrunde (vorher fälschlich jede Runde). Seit 18.12.: rot umrandete Karte mit Brücken-Abzeichen, beim Hover zeigt die Selbstvorschau den Zusatzschaden.
- Absichten im Wechsel: Ticket Punch (11 Schaden, Vulnerable 1; ab 3 Helden trifft er die zwei Helden mit den meisten HP), Brake Lever (16 Schaden, Front), Mind your Heads! (16 Block), All Aboard! (10 Schaden, Flächenangriff).

### The Replicator – pro Held, einmal

| Option | Wirkung |
|---|---|
| Careful copy | 60 Gold. Kopie einer Common-, Uncommon- oder Rare-Karte, ohne Edelsteine und nicht Foil. |
| Overclocked copy | Jede Karte, auch Upgrade und Foil, Kopie ohne Edelsteine. 25 % Fehlschlag: das Original ist weg, seine Edelsteine kommen in den Beutel. Deck mehr als 10 Karten. Ring Entrance (Knockout) lässt sich nicht kopieren (13.12.). |
| Recycle | Eine Karte entfernen, +25 Gold, Edelsteine in den Beutel. Deck mehr als 10 Karten. |
| Leave | Die Maschine schaltet ab. |

- Vollbild-Animationen: Careful copy, Overclocked copy (Erfolg), Overclocked copy (Fehlschlag), Recycle und Leave. Jede läuft nur beim Spieler, dem der Held gehört (13.12.).

---

### The Bureau of Corrections – pro Held (neu 01.01.2027)

| Option | Wirkung |
|---|---|
| File Form 12 | Eine Karte entfernen. Paperwork für die nächsten 3 Kämpfe (allein 2): in Runde 1 jedes Kampfes 1 Energie weniger. |
| Co-sign a Form | 30/35/40/45 Gold. Paperwork aus diesem Event dauert für alle 1 Kampf kürzer, mindestens 1. Nur ab 2 Helden. |
| Claim a Refund | 3 Gold je Karte im Deck, höchstens 60/70/80/90. Der aktuelle Betrag steht auf der Karte. |
| Take a Number | 20 % der max HP heilen |

## Stand 08.12. (Release 0.7.4)

### Szenenbilder (Stand 22.12.)

33 von 35 Szenen, 79 Optionsbilder und Armory-Schätze sowie die Lore der Mine sind neu gezeichnet (`ev2/c30/evart_1222.js`, ersetzt `evbg_1208.js`). Unverändert: The Replicator, The Fortune Engine.
Die Bilder von Bossen in den Szenen (z. B. Boss-Abstimmung) kommen zur Laufzeit aus den Gegnerbildern und ändern sich mit ihnen.

### Auswahl-Animationen je Option

Motor `ev2/c30/evoptfx.js`, etwa 70 Rezepte, Liste `tools/evoptanim_2026-12-08.md`.

- **Fünf neue Events (01.01.2027):** The Scarab Derby (`ev2/c30/ev_derby_fx.js`, mit Rennen), Magpie Queen, Midnight Portrait, Giant's Scales (`ev2/c30/ev_0101_fx_fnm.js`) und Bureau of Corrections (`ev2/c30/ev_0101_fx_dc.js`): jede Option mit eigener Animation und leisem Klang. Bei Karten- und Gem-Optionen läuft sie erst, wenn die Karte oder der Gem wirklich abgegeben ist. Let Her Pick zeigt die drei Karten an einer Leine im Schnabel der Königin.
- Neu (vorher ohne Animation): Heartwood Spring, Spirit Hunt, Snared Stag, Fairy Ring, Dark Bargain, Hollow Manor, Crimson Embrace, Sleepless Bell (Silence, Ring it Louder, Slip past), Collapsing Mine (Take the cart, Leave), Guildhall Donation, Crystal Golem, Avalanche, Oasis at Dusk, Djinn's Three Wishes, Stranded Caravan, Quicksand, Glass Storm (Break the Statue, Shelter), Fortune Engine (Walk away), Pawnbroker of Hours, Steam Tram (Ride inside, Let it go), The Forge, The Arena, The Anomaly, Build your Buddy (Held und Modifikation).
- Bereits vorhanden und unverändert: Bloodroot Altar, Ferryman's Toll, Pray for the Dead, Collapsing Mine (Dig on), Abandoned Armory, Fortune Engine (Hebel), Replicator, Steam Tram (Tunnel!), Build your Buddy (Roll).
- Optionsbilder: 59 Bilder der älteren Events neu (`ev2/c30/ev_optart_1208.js`, `tools/evoptart_2026-12-08.md`).

---

## Stand 11.12. (0.8): Boss-Abstimmung, Endraum und Sanctum

### Boss-Abstimmung nach jedem Biom-Boss – Abstimmung

Nach dem Sieg über den Biom-Boss (Raum 10, 20, 30) erscheint eine Szene im Event-Stil mit eigenem Bild je Biom (Wald, Nacht, Gipfel, Wüste, Citadel). Die Gruppe stimmt ab.

| Option | Wirkung |
|---|---|
| Go Deeper | Steigt in das nächste Biom hinab. |
| End the Run | Verlässt den Abgrund mit dem Sieg. |

### The Abyss Is Not Done – Abstimmung (Raum 40, ab 0.8)

Nach dem letzten Wächter folgt im Raum 40 eine eigene Szene. Sie ist eine Abstimmung wie die Boss-Szene, hat aber eigene Optionen. Szene (11.12.): Sanctum-Tor mit Laternen an einem Wandrest, dahinter nur Void mit treibenden Teilchen, kein Auge. „Descend Further“ behält sein Optionsbild mit Auge.

| Option | Wirkung |
|---|---|
| Descend Further | Rast im Sanctum of the Last Hope, dann geht es in die Tiefe. Dort zu fallen bedeutet, den Run zu verlieren. |
| Leave the Abyss | Beendet den Run als Sieg. |

### Sanctum of the Last Hope – pro Held, gemeinsam bereit

Vor dem Endkampf bietet das Sanctum fünf Stationen. Jeder Held darf **eine Karte upgraden** und **eine Karte gratis entfernen**. Der Shop und die Gem Bench bleiben offen, bis die Gruppe bereit ist.

| Station | Wirkung |
|---|---|
| Upgrade | Eine Karte gratis upgraden (je Held einmal). |
| Remove | Eine Karte gratis entfernen (je Held einmal). |
| Shop | Einkauf wie im Shop. Bleibt bis zum Bereitmelden offen. |
| Gem Bench | Edelsteine einsetzen. Bleibt bis zum Bereitmelden offen. |
| Ready | Jeder Held meldet sich bereit. Ist noch eine Gratis-Station offen, fragt das Spiel nach. |

- Bereit gilt für alle Helden gemeinsam; ein Klick auf Ready nimmt die Meldung zurück.
- Der Endkampf (Ommathra) beginnt erst, wenn alle bereit sind.
