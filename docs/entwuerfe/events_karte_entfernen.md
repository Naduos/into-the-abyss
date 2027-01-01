# Fünf neue Events mit „Karte entfernen“ (Entwurf, 01.01.2027)

Nur Entwurf, nichts eingebaut. Werte `a/b/c/d` gelten für Biom-Stufe L1/L2/L3/L4.

| Biom | Event | Idee | Karte entfernen, Haken |
|---|---|---|---|
| The Raging Woods | The Magpie Queen | diebische Elster, Begleiter für 5 Kämpfe, geteilte Nestbeute | nur 1 von 3 zufälligen Karten, dafür 10/15/20/25 Gold |
| The Eternal Night | The Midnight Portrait | Bilder für die Galerie des Biom-Bosses, Tauziehen um seine HP | Biom-Boss +5 % HP |
| The Shattered Peaks | The Giant's Scales | gemeinsames Rechenrätsel, Waage muss genau stimmen | 10 % Schaden, falls die Waage nicht aufgeht |
| The Scorching Sands | The Sphinx's Wager | verdeckte Karte aus dem eigenen Deck erraten | Karte geht sicher weg, falsche Antwort kostet 20 % Schaden |
| The Clockwork Citadel | The Bureau of Corrections | Amt mit Formularen, Mitspieler unterschreiben mit | Paperwork: 1 Energie weniger in Runde 1, mehrere Kämpfe |

## Gemeinsame Regeln

- **Alle fünf sind „pro Held“.** Eine Karte entfernen ist eine persönliche Entscheidung. Die Gruppe ist über die Folgen verbunden (Nest, Boss, Waage, Hinweise, Unterschriften).
- **Entfernen in Events** erhöht wie bisher nicht den Preis der 50-Gold-Entfernung (`h.removals` bleibt gleich). Gems der Karte gehen in den Beutel (mit Fragile Gems zerstört).
- **Maßstab für die Werte:** Entfernen = 50 Gold, +25 je weitere. Edelstein/Karte im Shop: Common 20, Uncommon 40, Rare 70, Epic 105, Legendary 150. Thin Cut: 15 % Schaden für einen Uncommon-Gem. Heartwood Spring: Entfernen gratis. Replicator: Entfernen +25 Gold.

| Randfall | Verhalten (alle fünf) |
|---|---|
| Deck mit 10 Karten (auch jedes Startdeck) | Option grau: „Deck needs more than 10 cards“. Hex darf trotzdem weg (`c3Cut`). |
| Punch-Karte, `noRemove`-Karten | nicht wählbar: „Cannot be removed“ |
| Zu wenig Gold, kein Gem, zu wenig HP | grau mit „Not enough gold“, „No gem to give“, „Not enough HP“ |
| Auswahl der Karte abgebrochen | Karte bleibt, **kein Preis, keine Belohnung, keine Folge**. Die Wahl des Helden gilt als verbraucht. Ausnahme: Sphinx, siehe dort. |
| Toter Held | wählt nicht und bekommt nichts. N = lebende Helden beim Betreten. |
| Gast | wählt nur für eigene Helden. Das Event wartet auf alle lebenden Helden, der Host kann niemanden überspringen. |
| Neuer Run | alle Folgen werden gelöscht |

---

## 1. The Magpie Queen (The Raging Woods, pro Held)

**Story**

> A nest the size of a wagon sags between two oaks. Spoons, buckles and wedding rings glitter in the straw, and on top of it all sits the largest magpie you have ever seen.
>
> She hops closer and tilts her head. First she looks at your gems, then at your purse, then at your cards. She has clearly made up her mind that one of them is hers.

**Rules line:** Every hero chooses for themselves. Everyone who robs the nest shares the gold.

| Option | Effekttext | Werte |
|---|---|---|
| **Let Her Pick** (entfernen) | She pulls 3 random cards from your deck. Choose one to remove. She leaves you 10/15/20/25 gold. | nur entfernbare Karten; bei weniger als 3 entsprechend weniger |
| **Offer a Gem** | Give her a gem from your bag. She follows you and brings you gold after each of your next 5 fights. The better the gem, the more she brings. | pro Kampf: Common 8, Uncommon 12, Rare 18, Epic 26, Legendary 36. Betrag steht in der Gem-Auswahl. Keine Runen, kein Prismatic |
| **Rob the Nest** | Take damage equal to 10% of your max HP. The nest holds X gold, shared by everyone who robs it. No hero can carry more than Y. | X = 45/55/65/75 × N, Y = doppelter Einzelanteil (90/110/130/150). Abrechnung, wenn alle gewählt haben |
| **Back Away** | Nothing happens. | immer wählbar |

- **Koop:** Raubt nur einer, bekommt er bis zum Doppelten, rauben alle, bekommt jeder den einfachen Anteil. Wer schon raubt, ist an der Heldenleiste sichtbar.
- **Solo:** Nest = 45/55/65/75 Gold, sonst gleich.
- **Folge:** Status **Magpie** (Zahl = Kämpfe, Tooltip mit Gold pro Kampf, Unremovable). Zählt bei gewonnenen Kämpfen, läuft über das Biomende hinaus. Fällt der Held im Kampf, bringt sie das Gold trotzdem.

**Balance:** Entfernen mit Gold liegt am Replicator (25 Gold), dafür keine freie Wahl. Gem-Ertrag gesamt 40/60/90/130/180 gegen Shop-Wert 20/40/70/105/150, also kleiner Gewinn für 5 Kämpfe Warten. Nest: 45 Gold für 10 % Schaden passt zum Thin Cut. Auffällig: Ein einzelner Räuber im Koop ist gut bezahlt (90 Gold für 10 %), die übrigen verzichten aber darauf.

**Szene:** Sonnige Waldlichtung, riesiges Nest zwischen zwei Eichen, Elsternkönigin mit schillerndem Schwanz und kleiner Krone aus einem Ring. Bewegung: sie legt den Kopf schief und blinzelt, Löffel pendeln an Fäden, Blätter und Lichtflecken, zwei kleine Elstern hüpfen im Hintergrund.

| Option | Bildmotiv | Animation (Klang) |
|---|---|---|
| Let Her Pick | Elster zieht eine Karte aus einem Fächer | drei Karten heben sich, Schnabel schnappt eine, Flug nach oben, eine Münze fällt (Flügelschlag, Münze) |
| Offer a Gem | Gem auf offener Hand, Schnabel davor | Gem hüpft in den Schnabel, Elster landet auf der Schulter (Zwitschern) |
| Rob the Nest | Hand im Nest, Federn fliegen | Griff ins Nest, drei Schnabelhiebe, Münzen spritzen (Gekreische, Münzen) |
| Back Away | Stiefel, der rückwärts geht | Zweige schieben sich davor (Laub) |

**Achievement:** „One for Sorrow“: Receive all 5 gifts from a single magpie.

---

## 2. The Midnight Portrait (The Eternal Night, pro Held)

**Story**

> Candles burn in a roofless gallery. A painter with ink-black eyes works without looking at his canvas, and the people in his pictures turn their heads as you walk by.
>
> "The Hollow King collects," he says and wets his brush. "Whatever I paint leaves you and hangs in his hall. He grows fond of his pictures. Stronger, too. So, what shall it be?"

**Rules line:** Every hero chooses for themselves. Paintings strengthen the boss of this biome, ruined canvases weaken him.

Der Boss der Nacht ist immer Malgrath, the Hollow King, die Story passt also fest.

| Option | Effekttext | Werte |
|---|---|---|
| **Have a Card Painted** (entfernen) | Remove a card from your deck. The biome boss has +5% HP. | je Held, der malt |
| **Sit for a Portrait** | Lose 10% of your max HP until the biome boss is defeated. Then you get it back and gain +8/10/12/14 max HP. | Verlust mindestens 3, als fester Wert gespeichert |
| **Slash the Canvases** | Take damage equal to 10% of your max HP. The biome boss has 5% less HP. | je Held, der zerstört |
| **Pocket a Silver Frame** | Gain 30/40/50/60 gold. | immer wählbar |

- **Koop:** Gemälde und zerstörte Leinwände verrechnen sich, zusammen höchstens +10 % oder −10 %. Im Bild steht live: „Biome boss: +5% HP“. Einer malt, ein anderer hält dagegen.
- **Solo:** gleich, also +5 %, −5 % oder 0.
- **Folge:** Sperrstatus **Royal Gallery** am Boss (Prozentzahl, Unremovable), bis dahin kleines Symbol mit Tooltip an den Helden. Status **Unfinished Portrait** am Helden bis zum Boss-Sieg. War der Held beim Sieg gefallen, bekommt er die max HP trotzdem. Ab dem nächsten Biom ist alles erledigt.

**Balance:** Der Dschinn gibt jedem eine Epic-Karte (105 Gold) für +10 % Boss-HP, hier eine Entfernung (50 Gold) für +5 %. Portrait: Heartwood gibt 6/8/10/12 max HP sofort und ohne Nachteil, deshalb hier +2 mehr für Risiko und Warten. Rahmen: knapp unter dem Nachtdurchschnitt (Bell 60/75/90/105 nach Elite-Kampf). Auffällig: Mit 4 Helden sind das dritte und vierte Gemälde wegen der Grenze kostenlos. Das ist Absicht, damit niemand den Boss für alle unfair macht.

**Szene:** Ruine einer Galerie unter dem Mond, Staffelei mit Kerzen, Maler im Frack von schräg hinten, große Gemälde bis in den Nebel. Bewegung: Augen der Porträts folgen langsam, Kerzen flackern, Pinsel streicht, Nebel zieht am Boden, ein Nachtfalter kreist.

| Option | Bildmotiv | Animation (Klang) |
|---|---|---|
| Have a Card Painted | Karte halb als Ölbild auf der Leinwand | Karte schwebt zur Staffelei, drei Pinselstriche, Original verblasst, Bild hängt im Rahmen (Pinsel, Hall) |
| Sit for a Portrait | leerer Stuhl, auf der Leinwand eine Silhouette | Umriss malt sich, ein Lichtfaden geht vom Helden ins Bild (tiefer Streicher) |
| Slash the Canvases | zerschnittenes Königsporträt | drei Schnitte, Leinwand klappt auf, Schatten entweicht (Stoffriss, Fauchen) |
| Pocket a Silver Frame | Silberrahmen halb im Beutel | Rahmen kippt in den Beutel, kurzer Glanz (Metall) |

**Achievement:** „Art Critic“: Defeat Malgrath while one of your cards hangs in his gallery.

---

## 3. The Giant's Scales (The Shattered Peaks, pro Held, gemeinsames Ergebnis)

**Story**

> A pair of stone scales stands on the pass, tall as a watchtower. One pan holds a boulder. The other hangs empty, and the wind rocks it slowly.
>
> Dwarven runes run along the base: "Give as much as the mountain. Not less, and never more." Something rattles inside the pillar, and it sounds a lot like gems.

**Rules line:** Match the boulder exactly and every hero gains a Rare gem. Miss it, and everyone who put something on the pan takes damage equal to 10% of their max HP.

- **Gewicht des Felsens = 2 × N + 1:** solo 3, zu zweit 5, zu dritt 7, zu viert 9.
- **Kartengewicht:** Common 1, Uncommon 2, Rare 3, Epic 4, Legendary 5, Hex 0. Steht beim Auswählen an jeder Karte.

| Option | Effekttext | Werte |
|---|---|---|
| **Lay Down a Card** (entfernen) | Remove a card from your deck. It weighs 1 to 5, depending on its rarity. | Gewicht siehe oben |
| **Lay Down Your Purse** | Pay 25/30/35/40 gold. It weighs 2. | nur ab 2 Helden, solo ausgeblendet |
| **Chip the Boulder** | Take damage equal to 15% of your max HP. Gain an Uncommon gem. The boulder weighs 1 less. | der Waagen-Schaden trifft ihn nicht |
| **Rest on the Steps** | Heal 10% of your max HP. | immer wählbar, Gewicht 0 |

- **Koop:** Alle sehen live „Boulder 7, Pan 4“. Reihenfolge frei, Entscheidungen sind endgültig. Abgerechnet wird, wenn alle gewählt haben. Nur mit Geldbeuteln, Abschlagen und Rasten geht es nie auf: Mindestens einer muss eine gute Karte (Rare oder besser) hergeben.
- **Beispiele:** zu zweit Rare + Beutel (3+2). Zu viert Rare + Uncommon + 2 Beutel (3+2+2+2).
- **Solo:** Eine Rare-Karte trifft genau und gibt den Rare-Gem. Jede andere Karte geht ebenfalls weg, kostet aber 10 % Schaden.
- **Randfall:** Hat niemand etwas aufgelegt, passiert am Ende nichts. Hat nach der ersten Wahl kein Held mehr eine passende Karte, bleibt das Event normal spielbar, nur ohne Bonus.

**Balance:** Entfernen für 10 % Schaden (rund 27 Gold nach Thin Cut) ist billiger als 50 Gold, aber teurer als die Quelle (gratis). Abschlagen entspricht genau dem Thin Cut. Trifft die Gruppe, bekommt jeder einen Rare-Gem (70) für eine Rare-Karte oder 25 bis 40 Gold. Das ist über dem Median, liegt aber noch unter der Guildhall (Epic-Gem und Rare-Kartenwahl für 100 Gold pro Kopf). **Auffällig: eher stark bei gut abgesprochenen Gruppen.** Reserve: Uncommon-Gem bei L1/L2.

**Szene:** Schneepass im Morgenlicht, haushohe Steinwaage mit Runen, Felsen in der linken Schale, Steinbock auf einem Felsvorsprung nach dem Maßstab Windy Pass. Bewegung: Balken wippt langsam, Ketten schwingen, Schneefahnen, Steinbock kaut und dreht die Ohren. Die Waage neigt sich nach jeder Wahl sichtbar.

| Option | Bildmotiv | Animation (Klang) |
|---|---|---|
| Lay Down a Card | Karte auf der Steinschale | Karte sinkt, wird beim Auftreffen zu Stein, Schale senkt sich (Stein auf Stein) |
| Lay Down Your Purse | praller Beutel auf der Schale | Beutel plumpst, zwei Münzen springen (Münzen, Kette) |
| Chip the Boulder | Meißel im Felsen, Gem blitzt | zwei Schläge, Splitter, Gem springt heraus (Hammer) |
| Rest on the Steps | Umhang und Becher auf Stufen | Dampf steigt, warmer Schein (Feuerknistern) |
| Ergebnis | – | passt: Balken rastet waagerecht ein, Runen leuchten, Gems fallen. Passt nicht: Balken schlägt aus, Steine rollen (Gong oder Poltern) |

**Achievement:** „Tipping Point“: Balance the Giant's Scales.

---

## 4. The Sphinx's Wager (The Scorching Sands, pro Held, nacheinander)

**Story**

> What looked like a dune opens one golden eye. Sand pours from the shoulders of a sphinx as she lifts her head and blocks the only way through the canyon.
>
> "I am bored of riddles about men and mornings," she says. One claw slides a card out of your pack and pins it face down in the sand. "Let us see how well you know yourself. What am I holding?"

**Rules line:** The sphinx shows you the cost of a random card from your deck. Guess its type: Attack, Skill, Block or Power.

| Option | Effekttext | Werte |
|---|---|---|
| **Answer for a Card** (entfernen) | Guess the card. Then remove any card from your deck. If you guessed wrong, take damage equal to 20% of your max HP. | entfernt wird immer, frei gewählt |
| **Wager a Gem** | Stake a gem from your bag and guess the card. Right: gain a second gem of the same type and tier. Wrong: the gem is lost. | Common bis Epic, keine Runen |
| **Buy an Answer** | Pay 40/50/60/70 gold. Draw 2 extra cards in round 1 of your next 3 fights. | Status **Riddlewise** (Zahl = Kämpfe) |
| **Bow and Move On** | Nothing happens. | immer wählbar |

- **Koop:** Jede richtige Antwort hilft dem Nächsten: Bei ihm ist eine falsche Antwort schon durchgestrichen (höchstens eine). Wer sein Deck am besten kennt, sollte anfangen. Mitspieler sehen die verdeckte Karte mit Kosten und dürfen mitraten.
- **Solo:** Eine falsche Antwort ist von Anfang an durchgestrichen.
- **Ablauf:** Option, verdeckte Karte mit Kosten, Typ wählen, Karte dreht sich um, danach Entfernen-Auswahl. Angeboten werden nur Typen, die im Deck vorkommen.
- **Randfälle:** Hex und Karten ohne einen der vier Typen werden nie gezogen. Gibt es nur einen Typ im Deck, ist das Raten geschenkt (praktisch nie). Die gezogene Karte bleibt im Deck. Für „Answer for a Card“ muss der Held mehr als 20 % HP haben. Bricht er die Entfernen-Auswahl nach einer falschen Antwort ab, bleibt der Schaden bestehen. Das ist die einzige Ausnahme von der Abbruchregel, sonst wäre das Raten ohne Risiko.

**Balance:** Bei einem Deck mit 45/25/20/10 % je Typ trifft reines Raten in 45 % der Fälle, mit gestrichener Antwort in rund 53 %, mit den Kosten als Hinweis etwas öfter. Erwarteter Schaden damit 9 bis 11 %, also gleich wie bei der Waage. Gem-Wette: etwa neutral, nur mit Deckkenntnis ein Gewinn. Riddlewise: Vergleich Swiftness (+1 Energie bis Biomende gegen Vulnerable), hier kürzer und für Gold. Auffällig: Ein Deck mit sehr vielen Angriffen macht die Gem-Wette lohnend, Epic-Gems sind deshalb die Obergrenze.

**Szene:** Schlucht im Abendrot, Sphinx halb aus der Düne, Tatze auf einer verdeckten Karte (Kartenrücken aus `CARD_BACKS`). Bewegung: Auge öffnet und schließt sich, Sand rieselt von den Schultern, Schwanzspitze schlägt, Hitzeflimmern, ein Skarabäus krabbelt vorbei.

| Option | Bildmotiv | Animation (Klang) |
|---|---|---|
| Answer for a Card | Kralle auf verdeckter Karte mit Fragezeichen | Karte dreht sich. Richtig: Karte zerfällt zu Goldsand. Falsch: Prankenhieb mit drei Spuren (Sand, Schnurren oder Knurren) |
| Wager a Gem | Gem zwischen zwei Krallen | richtig: Gem teilt sich in zwei. Falsch: Kralle schließt sich (Klirren oder Knirschen) |
| Buy an Answer | Münzen vor offenem Auge | Münzen versinken, Auge leuchtet, zwei Karten steigen auf (Flüstern) |
| Bow and Move On | verneigte Silhouette | Sphinx gähnt, Sandschleier (Wind) |

**Achievement:** „Know Thyself“: Guess the sphinx's card correctly when its type makes up 20% of your deck or less.

---

## 5. The Bureau of Corrections (The Clockwork Citadel, pro Held)

**Story**

> The sign says BUREAU OF MINOR CORRECTIONS. Behind it, a brass clerk with eleven arms stamps, files and shreds without ever looking up. The queue consists of you and a skeleton holding number 46.
>
> "Errors in your personal record can be struck out," the clerk rattles. "Form 12, in triplicate. Processing starts at once. The paperwork, I regret to say, is yours."

**Rules line:** Every hero may visit one counter. Paperwork: 1 less Energy in round 1 of each fight.

| Option | Effekttext | Werte |
|---|---|---|
| **File Form 12** (entfernen) | Remove a card from your deck. You have Paperwork for the next 3 fights. | solo 2 Kämpfe, auf allen Stufen gleich |
| **Co-sign a Form** | Gain 30/35/40/45 gold. Paperwork from this event lasts 1 fight less for every hero. | nur ab 2 Helden. Paperwork mindestens 1 Kampf. Reihenfolge egal, Abrechnung am Ende |
| **Claim a Refund** | Gain 3 gold for every card in your deck, up to 60/70/80/90. | Betrag steht direkt auf der Kachel |
| **Take a Number** | Heal 20% of your max HP. Your number is never called. | immer wählbar |

- **Koop:** Jeder Mitunterzeichner verkürzt die Last für alle Antragsteller. Zu viert teilen sich z. B. zwei Antragsteller je 1 Kampf Paperwork, zwei Zeugen bekommen Gold.
- **Solo:** Mitunterschreiben entfällt, dafür nur 2 Kämpfe Paperwork.
- **Randfälle:** Unterschreibt jemand, obwohl niemand einen Antrag stellt, bekommt er nur das Gold. Paperwork zählt bei gewonnenen Kämpfen, Energie fällt nie unter 0. Refund zählt das Deck ohne Punch-Karte.
- **Folge:** Status **Paperwork** (Zahl = Kämpfe, Unremovable).

**Balance:** Je 1 Energie von 5 in Runde 1, das Gegenstück zum Wunsch Swiftness. 2 bis 3 Kämpfe entsprechen nach meiner Schätzung grob 50 Gold, bitte per Sim prüfen. Refund: normales Deck mit 20 bis 25 Karten ergibt 60 bis 75 Gold, unter Trophy (80 bis 140) und ohne deren Nachteil. Dicke Decks holen Gold, schlanke entfernen. Heilen 20 % ohne Preis liegt zwischen Glass Storm (15 %) und Oasis (30 %). Auffällig: Co-sign ist fast ohne Nachteil, darum weniger Gold als der Refund.

**Szene:** Amtssaal aus Messing und dunklem Holz, Schalter mit Gitter, vielarmiger Automat, Aktenschränke bis unter die Decke, Skelett mit Nummer 46 auf der Wartebank. Bewegung: Arme stempeln im Takt, Rohrpost saust durch Glasröhren, Zahnräder hinter Milchglas, Papier rieselt, Nummernanzeige klappt von 46 auf 46.

| Option | Bildmotiv | Animation (Klang) |
|---|---|---|
| File Form 12 | Karte mit rotem Stempel „VOID“ | Stempel knallt auf die Karte, Aktenvernichter zieht sie ein, Papierstapel landet beim Helden (Stempel, Rattern) |
| Co-sign a Form | Feder und Siegel auf Formular | Unterschrift schreibt sich, Siegel drückt, Münze rollt (Feder, Münze) |
| Claim a Refund | Kassenschublade mit Münzen und Kartenstapel | Karten rattern durch einen Zähler, Schublade springt auf (Kasse) |
| Take a Number | Nummernzettel „47“ | Zettel schiebt sich heraus, Anzeige klappt, bleibt auf 46 (Klappanzeige, Ding) |

**Achievement:** „Red Tape“: Defeat an elite while you have Paperwork.

---

## Notiz für den Umsetzer

- **Muster:** wie `ev2/c30/ev_0812.js` (`EV2`-Eintrag mit `mode:'hero'`, `EV3_PICK`, `EV3_ACT`, `EV3_DONE`, `EV3_INIT`), eigenes Modul in `ev2/c30/`. Gems nach Stufe mit `evGem(tier)`, Schaden mit `evHurt`.
- **Citadel-Pool:** `citadel_events.js` leert `BIOME_EVENTS.citadel` und füllt es aus `POOL` neu. Das fünfte Event dort in `POOL` eintragen, sonst verschwindet es.
- **Preis erst beim bestätigten Entfernen buchen.** Die Standard-Abwicklung von `ev.pend` mit `kind:'remove'` kennt keinen Preis und erlaubt Abbruch (`card:-1`). Also in `EV3_ACT[event]` das `claim` abfangen oder einen eigenen `kind` nehmen, Vorlage `fairySwap` oder `citRepR`.
- **Magpie:** die 3 Karten einmalig mit `rng()`/`shuffle()` auf dem Host ziehen und als IDs im `pend` speichern, serverseitig prüfen. Gem-Auswahl nach Vorlage `citPawnGem`, aber nur Beutel.
- **Waage, Nest, Paperwork:** erst in `EV3_DONE` abrechnen, wenn alle gewählt haben und kein `pend` offen ist. Kartengewicht beim Entfernen in `ev` merken. Das N beim Betreten in `EV3_INIT` festhalten.
- **Sphinx:** Zug und gestrichene Antwort auf dem Host auswürfeln. Typ `buff` heißt im Spiel „Power“. Immer nur ein Helden-Ratespiel gleichzeitig offen, damit der Hinweis für den Nächsten eindeutig ist; die anderen Optionen bleiben jederzeit frei.
- **Boss-HP:** am selben Haken wie der Wunsch Knowledge, Prozente addieren, nicht multiplizieren. Nur der Biom-Boss, nicht Ommathra.
- **Portrait und The Embrace** ändern beide die max HP: den verlorenen Betrag als feste Zahl speichern und genau diesen zurückgeben.
- **Zähler nach Kämpfen:** Vorlage `h.pawn` mit `pawnSync` und dem `victory`-Haken. Neue Felder beim Run-Start löschen und im Schnappschuss/Speicherstand mitführen.
- **Neue Statussymbole:** Magpie, Unfinished Portrait, Royal Gallery, Riddlewise, Paperwork. Je Eintrag in `STATUS`, `STATUS_LABEL`, `GLOSS_STATUS`, `LOCKED_BUFFS`, Größe mit `tests/stfit_measure.py`. Wiederholung ist ausgeschlossen (jedes Event einmal pro Run).
- **Dazu je Event:** Szene, Optionsbilder, `evoptfx.js`-Rezepte, Zeilenfarben `EVL_TABLE`, `events-uebersicht.md`. „Explorer“ nimmt neue Events automatisch auf.
- **Pool:** Wald, Nacht, Wüste und Citadel bekommen 6 statt 5 Biom-Events, Gipfel ebenfalls 6. Bestehende Events kommen dadurch etwas seltener.

## Offene Fragen

1. **Giant's Scales:** Rare-Gem für alle bei perfektem Gleichgewicht ist das stärkste Ergebnis der fünf. So lassen oder bei L1/L2 nur Uncommon? Vorschlag: so lassen.
2. **Sphinx:** Entfernen klappt immer, falsch geraten kostet nur HP. Oder soll eine falsche Antwort auch das Entfernen verhindern? Vorschlag: immer entfernen.
3. **Midnight Portrait:** Darf die Entscheidung eines Helden den Boss für alle stärker machen (gedeckelt bei +10 %)? Vorschlag: ja, weil andere gegenhalten können.
4. **Achievements:** Welche der fünf sollen mit rein?
