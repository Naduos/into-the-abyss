# Street Fighter at Night: zweite Spielweise "Gold" (Entwurf, nicht eingebaut)

Subklasse: **Street Fighter at Night** (Überklasse `brawler`, spec-Key `nightfighter`, Passiv "Collect the Debt": jeder Treffer gibt Deserves a Beating).
Alle 28 Karten: **Subklasse Street Fighter at Night (`nightfighter`)**. Bilder mit echtem Renderer (`makeCard`, Snapshot des Builds vom 06.12. 10:32):
`/tmp/streetgold/A_normal.png`, `A_upgrade.png`, `B_normal.png`, `B_upgrade.png`, Statussymbole `/tmp/streetgold/status.png`.
Renderskript + Motive: `/tmp/streetgold/render.py`, `/tmp/streetgold/arts.py` (Keys `sg_*`, Icons `sgWagerIcon`, `sgBribedIcon`, `sgProtIcon`).

## Bestehende Gold-Karten des Street Fighters (passen schon)
- **Briefcase Bonk+** (uncommon): kassiert Deserves a Beating ein, +1 Gold pro Stapel.
- **Daypay** (rare): 9 x 2 Splash, 5–10 Gold, kassiert ein (Gold ohne Obergrenze!).
- **Stock Market Genius** (epic Power): +3 Gold pro eingelöstem Stapel, max 30 pro Kampf.
- Nur vom Thema her: Nice Suit!, Black Ledger, Compound Interest, Selling All Savings, Pyramid Scheme.
→ Für B sind Daypay/Bonk+/Stock Market Genius die vorhandenen Einnahmequellen; für A finanzieren sie Wetten.

## Abgrenzung: was machen die anderen mit Gold?
| | Thief (Greed) | Thief-Würfel (Roll/Jackpot) | Gladiator | **A: Wager** | **B: Bribes** |
|---|---|---|---|---|---|
| Woher Gold | stehlen/gewinnen pro Treffer, viele kleine Quellen | Jackpot-Zufall | Kill gibt Gold | Auszahlung eigener Wetten (Kill) | Schutzgeld aus verprügelten Gegnern |
| Wozu Gold | **Besitz** = Schaden/Block (Schwellen 50/150), Ausgeben für Energie/Draw/Gems/Shop | – | Sponsor: 10 Gold für Block | **riskieren**: Einsatz liegt im Kampf, geht verloren oder kommt doppelt zurück | **ausgeben nach außen**: Gegner bestechen, Verbündete bezahlen |
| Koop | nur selbst | Shared Fortune (Energie) | – | Verbündete wetten mit, teilen Gewinn | Gold an Mitspieler, Mitspieler-Angriffe kaufen |
Kurz: Der Thief hortet (mehr Gold = stärker), der Street Fighter **setzt** (A) bzw. **verteilt** (B) Gold; Besitz allein bringt ihm nichts.

---

## Konzept A: "Wager" (Untergrund-Preiskämpfe)
**Leitidee:** Im Hinterhof-Ring wettet er auf sich selbst. Gold wird zum Einsatz, der während des Kampfes auf dem Tisch liegt: knockt er einen Gegner aus, kommt er doppelt zurück, fällt er oder schnappt ihm ein Mitspieler den letzten Gegner weg, ist er weg. Viele Karten werden stärker, solange ein Einsatz liegt, das Risiko ist der Antrieb.

**Neuer Status `Wager`** (Held, Zahl = gesetztes Gold, Statussymbol Roulette-Chip mit Münze). Tooltip:
"Gold you have bet (max 40). When you kill an enemy, it pays out double: you get it back plus the same as profit (max 25 profit per fight). Lost if you fall or the fight ends first."
- "Bet X Gold" zieht X Gold vom Konto ab und legt es in Wager. Nicht spielbar, wenn Gold oder Platz bis 40 fehlt (wie Thief-`spend`, `axBlocked`).
- Obergrenzen: Wager max 40, Gewinn max 25 pro Kampf und Held → pro Run höchstens Kampfzahl x 25.
- `cndOn('wager')` neu (Wager > 0) für die grauen/grünen Zeilen.

| # | Name | Typ | Kosten | Selt. | Text (EN) | Upgrade | Foil | Foil+Up | Begründung | Bild |
|---|---|---|---|---|---|---|---|---|---|---|
| A1 | Ringside Bet | Skill | 1 | Common | Bet 10 Gold.<br>Draw 2 cards. | Draw 3 | Draw 3 | Draw 4 | Draw 2 für 1 = Common-Median; der Einsatz ist Risiko und Chance zugleich. Up eher oberer Rand. | Wettschein vor Ringseilen, Münzstapel |
| A2 | Showboat Jab | Attack | 1 | Common | Deal 6 damage.<br>cnd: If you have Wager: +3 damage. | 8 / +4 | 9 / +5 | 12 / +6 | 6 (9) für 1, Median 5; Bonus nur mit Einsatz. | Handschuh im Scheinwerfer, Stern |
| A3 | Hedge Your Bet | Block | 1 | Common | Gain 6 Block.<br>cnd: If you have Wager: +3 Block. | 8 / +4 | 9 / +5 | 12 / +6 | Spiegel zu A2, schützt den Einsatz (Fallen = Verlust). | Blauer Handschuh deckt Münzhaufen |
| A4 | Back Your Partner | Skill | 1 | Uncommon | Bet 10 Gold.<br>The target gains 6 Block.<br>Kills by the target pay out your Wager this turn. | 9 Block | 9 Block | 13 Block | Koop-Wette: Block für den Mitspieler + Kill-Diebstahl wird zur Chance. | Rot/blau Handschuhe stoßen an, Münze |
| A5 | Double or Nothing | Attack | 2 | Uncommon | Deal 10 damage.<br>Double your Wager. | 14 dmg | 15 dmg | 21 dmg | 5/Energie (Median 4,5) + Einsatz verdoppeln vor dem Finisher. | Heile und zerbrochene Münze, Pfeil |
| A6 | Rope-a-Dope | Block | 2 | Uncommon | Gain 12 Block.<br>cnd: If you have Wager: Taunt. | 16 | 18 | 24 | 6/E leicht über Median 4,8, dafür Taunt-Risiko für den Einsatz. **Leicht stark.** | Durchgebogene Ringseile, Handschuh |
| A7 | Fighting for the Purse | Power | 2 | Rare | While you have Wager, your attacks deal +1 damage per hit. | Kosten 1 | +2 per hit | Kosten 1, +2 | Passt zu den Mehrfachtreffern der Subklasse (Rabbit Punches 5 Treffer = +5). | Geldsack, Handschuh schlägt hoch |
| A8 | Odds Against | Skill | 1 | Rare | Bet 15 Gold.<br>Gain 2 Energy. | + Draw 1 | Gain 3 Energy | 3 Energy, Draw 1 | Netto +1 Energie gegen 15 Gold Risiko; Wager-Max 40 begrenzt auf 2x pro Auszahlung. **Foil+Up stark** (netto +2 E + Draw). | Kreidetafel mit Quote, Blitz |
| A9 | Title Shot | Attack | 3 | Rare | Deal 20 damage.<br>cnd: If this kills: your Wager pays out triple. | 26 | 30 | 39 | 6,7/E ≈ Rare-Median 6,4; Gewinn trotzdem durch 25/Kampf gedeckelt. | Titelgürtel mit Fadenkreuz |
| A10 | Fixed Fight | Skill | 1 | Epic | Bet 20 Gold.<br>Apply 3 Weak.<br>Apply 3 Vulnerable.<br>Vanish | 4 / 4 | 5 / 5 | 6 / 6 | Großer Doppel-Debuff für 1 Energie, bezahlt mit hohem Einsatz und Vanish. | Ringglocke mit Klebeband, Umschlag |
| A11 | Bet the House | Attack | 3 | Epic | Bet as much Gold as you can.<br>Deal 12 damage.<br>+1 damage per 2 Wager. | 16 dmg | 18 dmg | 24 dmg | Bei Wager 40: 32 Schaden = 10,7/E (Epic-Median 11). Schwelle "per 2" bleibt bei Foil. | Haus, Münzstapel davor |
| A12 | Bookmaker | Power | 2 | Epic | At the start of your turn, bet 5 Gold and draw 1 card. | Kosten 1 | draw 2 cards | Kosten 1, draw 2 | Draw-Motor; zieht auch, wenn kein Einsatz mehr möglich (siehe Notiz). | Wettbuch, Bleistift, Münze |
| A13 | Spread the Winnings | Power | 2 | Legendary | Kills by allies also pay out your Wager. Allies gain the same profit. | Kosten 1 | + each ally draws 1 card per payout | Kosten 1 + Draw | Löst das Koop-Problem (Kill-Diebstahl) und teilt Gold mit dem Team; jeder Verbündete eigener 25er-Deckel. | Münzregen aus der Mitte |
| A14 | Championship Bout | Attack | 4 | Legendary | Deal 8 damage 4 times.<br>+1 hit per 10 Wager. | 10 per hit | 12 per hit | 15 per hit | 32 bis 64 (Wager 40) für 4 = 8 bis 16/E; Foil verdoppelt die Schwelle nicht. **Foil+Up max 120: stark, aber Legendary.** | Goldener Handschuh mit Krone |

---

## Konzept B: "Bribes & Protection Money" (Schutzgeld und Bestechung)
**Leitidee:** Der Mann im Anzug treibt Schutzgeld ein und schmiert jeden, der im Weg steht. Gold verdient er nur, wenn er Gegner vorher verprügelt hat (Deserves a Beating), und gibt es sofort wieder aus: Gegner bestechen, damit sie schwächer oder gar nicht zuschlagen, und Mitspieler bezahlen, damit sie mehr leisten. Besitz bringt ihm nichts, Gold muss fließen.

**Neuer Debuff `Bribed`** (Gegner, Zahl = Züge, Statussymbol Umschlag mit Münze, Animation: Münze fliegt zum Gegner, Klang "Klimpern"): "Deals 50% less damage. Bosses: 25% less."
**Neuer Hover-Begriff `Protection Money`** (Schild mit Münze): "Gold from shakedowns. Max 30 per fight." → B ist pro Run auf Kampfzahl x 30 gedeckelt.
- "Pay X Gold" = vorhandenes Thief-`spend` (nicht spielbar ohne Gold). Bedingte Zahlungen ("If you have 10+ Gold: pay 10 …") zahlen automatisch.

| # | Name | Typ | Kosten | Selt. | Text (EN) | Upgrade | Foil | Foil+Up | Begründung | Bild |
|---|---|---|---|---|---|---|---|---|---|---|
| B1 | Shakedown | Attack | 1 | Common | Deal 5 damage.<br>Gain 1 Protection Money per Deserves a Beating on the target. | 7 dmg | 8 dmg | 11 dmg | Median-Angriff + Einnahme, verknüpft mit dem Passiv; Pickpocket gibt 3 dmg + 4 Gold. | Hand packt Kragen, Münzen fallen |
| B2 | Grease the Palm | Skill | 0 | Common | Pay 5 Gold.<br>Apply 1 Bribed. | 2 Bribed | 2 Bribed | 3 Bribed | 0 Energie, der Preis ist das Gold; 50 % für 1 Zug auf einen Gegner. | Offene Hand, Münze, Öltropfen |
| B3 | Velvet Rope | Block | 1 | Common | Gain 6 Block.<br>cnd: If you have 10+ Gold: pay 10, ALL heroes gain 3 Block. | 8 / +4 | 9 / +5 | 12 / +6 | Ohne Gold Median, mit Gold Team-Block (bei 4 Helden +12). | Goldpfosten, rotes Samtseil |
| B4 | Generous Tip | Skill | 1 | Uncommon | Give 10 Gold to another hero.<br>That hero draws 2 cards and gains 1 Energy. | Kosten 0 | draws 3 | Kosten 0, draws 3 | Koop-Kern: Gold wandert ins Team, Mitspieler bekommt Tempo. **Foil+Up stark** (0 Energie, 3 Karten + 1 E fürs Team). | Trinkgeldglas mit Scheinen |
| B5 | Collection Day | Attack | 2 | Uncommon | Deal 3 damage 3 times.<br>cnd: If the target is Bribed: gain 2 Protection Money per hit. | 4 per hit | 5 per hit | 6 per hit | 9 für 2 = Median 4,5; 3 Treffer = 3 Deserves a Beating. | Kalenderblatt mit Kreis, Münze |
| B6 | Hush Money | Block | 2 | Uncommon | Gain 10 Block.<br>cnd: If you have 5+ Gold: pay 5, a random enemy gets 1 Bribed. | 14 | 15 | 21 | 5/E ≈ Median + kleiner Bestechungs-Bonus. | Umschlag mit Schein, Finger an den Lippen |
| B7 | Paid Off the Ref | Skill | 2 | Rare | Pay 15 Gold.<br>Apply 1 Bribed to ALL enemies. | Kosten 1 | 2 Bribed | Kosten 1, 2 Bribed | Team-Schutz in breiten Kämpfen; jedes Ausspielen kostet 15 Gold (selbstbegrenzend). | Schiri-Hemd, Pfeife, Münze |
| B8 | Hired Muscle | Skill | 1 | Rare | Pay 15 Gold.<br>The target's next Attack is Played again. | Kosten 0 | Pay 10 | Kosten 0, Pay 10 | Koop: kauft dem stärksten Mitspieler einen doppelten Angriff. | Bizeps mit Preisschild |
| B9 | On the Take | Power | 2 | Rare | Bribed enemies take +2 damage per hit. | Kosten 1 | +3 per hit | Kosten 1, +3 | Belohnt Mehrfachtreffer des ganzen Teams auf bestochene Gegner. | Hand unterm Tisch nimmt Umschlag |
| B10 | Everyone Has a Price | Skill | 2 | Epic | Pay 25 Gold.<br>The target skips the next turn.<br>Bosses: 2 Bribed instead.<br>Vanish | Kosten 1 | Pay 15 | Kosten 1, Pay 15 | Ein Gegnerzug weg ist Epic-Wert; Vanish + 25 Gold (= 1 Common-Karte im Shop). | Preisschild an Monsterhorn |
| B11 | Make It Rain | Attack (Area) | 2 | Epic | Area Attack. Pay 20 Gold.<br>Deal 5 damage 3 times. | 6 per hit | 7 per hit | 9 per hit | 15 pro Gegner für 2 E, 3 Deserves a Beating auf ALLE. | Scheine regnen aus Wolke |
| B12 | Payroll | Power | 2 | Epic | At the start of your turn, pay 5 Gold: a random enemy gets 1 Bribed. | Kosten 1 | 2 Bribed | Kosten 1, 2 Bribed | Dauer-Bestechung, ca. 25 Gold pro Kampf Verbrauch. | Klemmbrett mit Lohntüten |
| B13 | Kingpin | Power | 3 | Legendary | Bribed enemies attack another enemy instead of a hero. | Kosten 2 | Kosten 2 (Foil = 1 billiger, wie Lady Luck) | Kosten 1 | Bestochene Gegner werden zu Verbündeten auf Zeit; Bosse ausgenommen. | Fedora, Zigarre, Goldring |
| B14 | Hostile Takeover | Attack | 4 | Legendary | Deal 30 damage.<br>cnd: If the target is Bribed: double damage. | 38 | 45 | 57 | 7,5/E, mit Bribed 15/E. **Foil+Up mit Bribed 114: sehr hoch.** | Aktenkoffer kracht in Turm |

## Edelsteine (Regel 13)
- Einzeltreffer-Angriffe (A2, A5, A9, A11, B1, B14): Damage/Poison/Burn/Ice/Vampire doppelt; Debt-Gem (`nightfighter`) auf alle Angriffe.
- Mehrfachtreffer/Area (A14, B5, B11): Gems pro Treffer, keine Verdopplung.
- Block-Karten (A3, A6, B3, B6): Protection. Skills (A1, A4, A8, A10, B2, B4, B7, B8, B10): Knowledge/Protection/Energy wo sinnvoll.
- Powers: keine Edelsteine.
- Idee Spec-Gem (optional): A "Stake" (+t Gold auf den nächsten Einsatz gratis, nicht mehr als 1x pro Kampf), B "Bribe" (+1 Bribed ab Tier 3). Nur falls gewünscht.

## Notiz für den Umsetzer
- Powers zeigt der Renderer automatisch als "Until the end of the fight: … Vanish" (Standard-Darstellung, nicht vom Entwurf).
- Block-Karten zeigen "Any hero" (Spielstandard). Generous Tip darf **nicht** auf sich selbst gehen (sonst 10 Gold an sich = gratis Draw), Hired Muscle auf sich selbst ist erlaubt.
- Grease the Palm und Everyone Has a Price brauchen ein gegnerisches Ziel (`ax:{needT:1}`).
- Wager: Auszahlung im Kill-Hook (`K.killed`, wie Crowd Pleaser/`c3Gold`), Verlust bei Tod des Helden und bei Kampfende. Bookmaker zieht immer, setzt nur, wenn möglich. Double or Nothing setzt so viel nach, wie Gold da ist (nie unspielbar).
- Daypay gibt bisher Gold ohne Deckel; für B prüfen, ob es in den Protection-Money-Deckel soll.
- Bribed braucht `DBF_FX` + `DBF_COL` + Klang (Regel 12), Eintrag in `GLOSS_STATUS`, `KW_TERMS`, `cardKeywords`, Projekt-Dok `buffs-mehrfach.md`.
- Kingpin bei Bossen: Boss-Angriffe sind Unremovable-Mechaniken, also kein Umlenken.
- Neue Statussymbole (Wager, Bribed, Protection Money) mit `tests/stfit_measure.py` auf die Status-Kachel prüfen (Regel 11b), ggf. `ST_FIT`.
- Falls Spec-Gems kommen: Prismatic-Stufe braucht Deck-Effekt (Regel 13b, `ev2/c30/prismdeck.js`).
- Varianten im Bild nur normal + Upgrade gerendert (Auftrag); Foil-Werte oben nach Standard-Foilregel (ca. x1,5), beim Einbau alle 4 Varianten testen.

## Offene Fragen
1. Ein Konzept wählen oder mischen? Möglich: Wager als Haupt-Status, Bribe-Karten B2/B7/B10 als Ergänzung.
2. Bet-/Pay-Karten sind am Run-Anfang (wenig Gold) tot. Soll die Subklasse Startgold bekommen (z. B. 30), oder "Bet up to X" statt fest?
3. Deckel ok? A: Wager max 40, Gewinn 25 pro Kampf. B: Protection Money 30 pro Kampf.
4. Automatische Zahlung bei bedingten Zeilen (B3, B6) ok, oder lieber Umschalter?
5. Auffällig stark: A6 Rope-a-Dope, A8 Foil+Up, A14 Foil+Up, B4 Foil+Up, B14 Foil+Up. Schwach eher: A7 (+1 pro Treffer bei 2 Energie).
6. Spec-Gems für die Gold-Spielweise gewünscht?
