# Drunk Kung Fu Master (Brawler, intern `drunkmaster`): 14 neue DoT-Utility-Karten

Entwurf vom 06.12., noch nicht eingebaut. Leitidee des Nutzers: **DoTs als Defensive und Utility.** Burn/Poison auf Gegnern machen die Heldin zäher oder geben Nutzen, statt nur Schaden. Jede Karte hat eine andere Nutzen-Kategorie.
DoT-Auftrag läuft **nur über zufällige Mehrfachtreffer** (Passiv „Tipsy Flurry“: alle Angriffe treffen zufällige Gegner). Das betrifft Sobering Slap, Firewater Rinse und Thousand-Cup Sage. Die übrigen Karten nutzen vorhandene Stacks.

Ingame-Bilder (echter Renderer `makeCard`, Platzhalter-SVGs aus `/tmp/drunken/arts.py`):
`/tmp/drunken/cards_normal.png`, `/tmp/drunken/cards_upgrade.png`, Texte aller 4 Varianten in `/tmp/drunken/texts.json`. Render-Skript: `/tmp/drunken/render.py`.

Wertmaßstab (`/tmp/bughunt/7_karten_balance.md`): Common 4–5, Rare ca. 5–6, Epic 5–7 Wert pro Energie. Poison/Burn n ≈ n(n+1)/2 Schaden, deshalb wird höchstens 1 Stack pro Treffer aufgetragen.
Abgrenzung zu bestehenden Karten: I Thrive in Sadness (Block pro 2 Poison am Ziel, einmalig), Toxic Drink (Heilung = Poison am Ziel), Ehh He Touched Me, Afterparty. Keine neue Karte wiederholt diese Effekte.

## Übersicht
| # | Karte | Subklasse | Seltenheit | Kosten | Typ | Nutzen-Kategorie | Zufalls-Mehrfachtreffer |
|---|---|---|---|---|---|---|---|
| 1 | Sobering Slap | Drunk Kung Fu Master | Common | 1 | Attack | Heilung aus Stacks | ja (Poison) |
| 2 | Fume Jab | Drunk Kung Fu Master | Common | 1 | Attack | Weak auf DoT-Gegner | ja |
| 3 | Firewater Rinse | Drunk Kung Fu Master | Common | 1 | Attack | Cleanse eigener Debuffs | ja (Burn) |
| 4 | Prickly Drunk | Drunk Kung Fu Master | Uncommon | 2 | Power | Gegenschaden (Thorns-artig) | – |
| 5 | Fume Lure | Drunk Kung Fu Master | Uncommon | 1 | Skill | Taunt mit Schutz (Guard) | – |
| 6 | Fever Sweat | Drunk Kung Fu Master | Uncommon | 2 | Attack | Energie | ja |
| 7 | Tipsy Insight | Drunk Kung Fu Master | Rare | 2 | Power | Karten ziehen | – |
| 8 | Pour One Out | Drunk Kung Fu Master | Rare | 2 | Skill | Stacks als Schutz für Verbündete (Block) | – |
| 9 | Stale Breath | Drunk Kung Fu Master | Rare | 2 | Attack | DoT verlängern statt verstärken | ja |
| 10 | Leeching Fumes | Drunk Kung Fu Master | Epic | 3 | Power | Heilung, wenn ein DoT tickt | – |
| 11 | Distill the Venom | Drunk Kung Fu Master | Epic | 2 | Skill | Temporäre max HP (Stacks verbrauchen) | – |
| 12 | Drunken Haze | Drunk Kung Fu Master | Epic | 2 | Skill | Ausweichen (ganzes Team) | – |
| 13 | Iron Liver | Drunk Kung Fu Master | Legendary | 3 | Power | Block aus Stacks + Cleanse | – |
| 14 | Thousand-Cup Sage | Drunk Kung Fu Master | Legendary | 3 | Attack | Team-Schadensreduktion | ja (Poison) |

Varianten: N = normal, U = Upgrade, F = Foil, FU = Foil+Upgrade. Die Foil-Werte der Standardfelder (dmg, poison, burn) hat die Engine selbst berechnet.

---
### 1. Sobering Slap (Drunk Kung Fu Master), Common, 1, Attack, `style:'def'`
- **Text:** Deal 1 damage 3 times. Apply 1 Poison per hit. Then heal 1 HP per 2 Poison and Burn on ALL enemies (max 4).
- **N** 1×3, max 4 | **U** 1×4, max 4 | **F** 2×3, 2 Poison per hit, max 6 | **FU** 2×4, 2 Poison per hit, max 6
- **Begründung:** 3 Schaden, 3 Poison (verteilt) und bis zu 4 Heilung ergeben ca. 5–7 Wert, am oberen Common-Rand. Die Heilung ist gedeckelt.
- **Bild:** offene Hand, rotes Herz, grüne Giftblase.

### 2. Fume Jab (Drunk Kung Fu Master), Common, 1, Attack, `style:'def'`
- **Text:** Deal 2 damage twice. `cnd`: Every hit on an enemy with Poison or Burn applies 1 Weak.
- **N** 2×2 | **U** 2×3 | **F** 3×2 | **FU** 3×3
- **Begründung:** 4 Schaden plus bedingtes Weak, genau Common-Median. Weak bleibt immer 1 pro Treffer (Weak-Dauer nicht durch Foil aufblasen).
- **Bild:** Faust in grünem Rauch, lila Pfeil nach unten.

### 3. Firewater Rinse (Drunk Kung Fu Master), Common, 1, Attack, `style:'def'`
- **Text:** Deal 1 damage twice. Apply 1 Burn per hit. `cnd`: Every hit on an enemy that already had Poison or Burn: remove 1 of your debuffs.
- **N** 1×2 | **U** 1×3 | **F** 2×2, 2 Burn per hit | **FU** 2×3, 2 Burn per hit
- **Begründung:** wenig Schaden und kleiner Burn, der Wert liegt im Cleanse (bis 2–3 Debuffs). „Already“ heißt: vor dem Burn dieses Treffers prüfen.
- **Bild:** Flasche mit Flamme, blaue Spritzer.

### 4. Prickly Drunk (Drunk Kung Fu Master), Uncommon, 2, Power
- **Text:** Whenever an enemy with Poison or Burn hits you, deal 3 damage back to it.
- **N** 3, Kosten 2 | **U** 3, Kosten 1 | **F** 5, Kosten 2 | **FU** 5, Kosten 1
- **Begründung:** Bei ca. 2 Treffern pro Runde über 5 Runden sind das rund 30 Rückschaden für 2 Energie. Hoch, aber nur gegen DoT-Gegner und nur, wenn sie die Heldin treffen. Das passt zu Taunted. **Beobachten:** Gegner mit vielen Einzeltreffern.
- **Bild:** Kürbisflasche mit gelbem Stachelkranz.

### 5. Fume Lure (Drunk Kung Fu Master), Uncommon, 1, Skill, Self only
- **Text:** Gain 1 Guard. / Every enemy with Poison or Burn is Taunted, +1 Guard each (max 2).
- **N** 1 Guard, max +2 | **U** 1, max +3 | **F** 2, max +2 | **FU** 2, max +3
- **Begründung:** Taunt plus bis zu 3 Guard für 1 Energie ergibt ca. 6 Wert. Die Heldin zieht die vergifteten Gegner auf sich und hält die Treffer aus.
- **Bild:** rote Zielscheibe, winkender Finger, Giftrauch.

### 6. Fever Sweat (Drunk Kung Fu Master), Uncommon, 2, Attack, `style:'off'`
- **Text:** Deal 2 damage 3 times. `cnd`: If 2 or more hits land on enemies with Poison or Burn: gain 1 Energy.
- **N** 2×3 | **U** 2×4 | **F** 3×3 | **FU** 3×4. Schwelle 2 und Energie 1 bleiben in allen Varianten gleich (Foil verdoppelt keine Schwellen).
- **Begründung:** 6 Schaden plus 1 Energie zurück, effektiv 6 für 1 Energie. Leicht über dem Median, dafür bedingt.
- **Bild:** heiße Stirn, Schweißtropfen, Blitz.

### 7. Tipsy Insight (Drunk Kung Fu Master), Rare, 2, Power
- **Text:** At the start of your turn: draw 1 card per enemy with Poison or Burn (max 1).
- **N** max 1, Kosten 2 | **U** max 1, Kosten 1 | **F** max 2, Kosten 2 | **FU** max 2, Kosten 1
- **Begründung:** ca. 1 Karte pro Runde, bei 4–5 Runden etwa 8–10 Wert für 2 Energie. **Markierung: Foil (2 Karten pro Runde) ist stark**, eventuell Foil nur max 2 bei Kosten 2 lassen und nicht auch noch billiger machen.
- **Bild:** Weinbecher mit drittem Auge, zwei Karten.

### 8. Pour One Out (Drunk Kung Fu Master), Rare, 2, Skill, Any hero (`allyTarget`)
- **Text:** The hero gains Block equal to the Poison and Burn on the enemy with the most stacks (max 10).
- **N** max 10 | **U** max 14 | **F** max 15 | **FU** max 21
- **Begründung:** bis 10 Block für 2 Energie, also 5 pro Energie. Koop-Schutz für Verbündete.
- **Bild:** Flasche gießt grünen Schnaps auf blauen Schild.

### 9. Stale Breath (Drunk Kung Fu Master), Rare, 2, Attack, `style:'def'`
- **Text:** Deal 2 damage 3 times. / Every enemy hit becomes Lingering.
- **N** 2×3 | **U** 2×4 | **F** 3×3 | **FU** 3×4
- **Begründung:** 6 Schaden plus ein Tick ohne Abbau (+1 Gesamtschaden je Stack-Stufe, nicht quadratisch). Bewusst „verlängern statt verstärken“.
- **Bild:** Sanduhr, oben Gift, unten Feuer, Rauchblasen.

### 10. Leeching Fumes (Drunk Kung Fu Master), Epic, 3, Power
- **Text:** Whenever Poison or Burn deals damage to an enemy: heal 1 HP (max 4 per round).
- **N** max 4, Kosten 3 | **U** max 4, Kosten 2 | **F** max 6, Kosten 3 | **FU** max 6, Kosten 2
- **Begründung:** ca. 4 Heilung pro Runde, bei 5 Runden etwa 20 Heilung für 3 Energie (6,7 pro Energie), Epic-Rahmen.
- **Bild:** Herz mit grünem Egel, Gift- und Feuertropfen.

### 11. Distill the Venom (Drunk Kung Fu Master), Epic, 2, Skill, gezielt (`ax:{needT:1}` wie Toxic Drink)
- **Text:** Choose an enemy: remove its Poison and Burn. Until the end of the fight, gain 1 max HP per stack removed and heal that much (max 12).
- **N** max 12 | **U** max 16 | **F** max 18 | **FU** max 24
- **Begründung:** Notfallknopf, der DoT-Schaden opfert (bei 12 Stacks ca. 78 Schaden) und dafür bis 12 max HP plus 12 Heilung gibt. Der Deckel schützt vor Koop-Plaguedoctor-Stapeln.
- **Bild:** Destillierkolben mit grünem Gift, rotes Plus.

### 12. Drunken Haze (Drunk Kung Fu Master), Epic, 2, Skill, ganzes Team
- **Text:** Until your next turn: ALL heroes have a 30% chance to dodge hits from enemies with Poison or Burn.
- **N** 30% | **U** 40% | **F** 45% | **FU** 60% (Foil-Prozent per `fpc`, max 100)
- **Begründung:** Bei 2 Helden und ca. 20 eingehendem DoT-Gegner-Schaden verhindert sie im Schnitt etwa 6–12 Schaden. Zufall passt zur Klasse. **Markierung:** FU 60% für das ganze Team ist stark, eventuell auf 55% begrenzen.
- **Bild:** zwei verschwommene Silhouetten im Nebel.

### 13. Iron Liver (Drunk Kung Fu Master), Legendary, 3, Power
- **Text:** At the start of your turn: remove 1 of your debuffs, then gain 1 Block per 2 Poison and Burn on ALL enemies (max 12).
- **N** max 12, Kosten 3 | **U** max 12, Kosten 2 | **F** max 18, Kosten 3 | **FU** max 18, Kosten 2. Das Verhältnis „per 2“ bleibt immer gleich (Schwelle).
- **Begründung:** dauerhaft ca. 6–12 Block plus Cleanse pro Runde, eine Legendary-Tank-Maschine. Die Klasse hat sonst keine Block-Karten, daher hier bewusst stark, aber gedeckelt.
- **Bild:** eiserne Leber mit Nieten, grüner Tropfen.

### 14. Thousand-Cup Sage (Drunk Kung Fu Master), Legendary, 3, Attack, `style:'def'`
- **Text:** Deal 2 damage 6 times. Apply 1 Poison per hit. Until your next turn: enemies with Poison or Burn deal 25% less damage to ALL heroes.
- **N** 2×6, 25% | **U** 2×7, 25% | **F** 3×6, 2 Poison per hit, 38% | **FU** 3×7, 2 Poison per hit, 38%
- **Begründung:** 12 Schaden und 6 Poison (verteilt) plus Team-Schutz für eine Runde. Wert ca. 25–30 für 3 Energie. **Markierung:** Foil mit 2 Poison pro Treffer ergibt 12–14 Poison und ist für Legendary vertretbar, aber am Rand. Alternativ bei Foil 1 Poison per hit fest lassen.
- **Bild:** Weiser mit lila Hut und Weinschale, goldene Ringe.

---
## Edelsteine (Regel 13)
- Alle Angriffe (1, 2, 3, 6, 9, 14) sind Mehrfachtreffer: Booze (+Treffer, wichtig für die Bedingungen), Damage, Poison/Burn (machen die Bedingungen leichter erfüllbar), Vampire, Lightning, Ice, Protection, Knowledge, Radius wirken. Kein Einzeltreffer, also keine Edelstein-Verdopplung.
- Skills 5, 8, 11, 12: Protection, Knowledge, Energy/Infinite wirken. Der Damage-Edelstein hätte keine Wirkung, deshalb auf diesen Karten ausschließen (prüfen, ob `gemFits` das schon tut).
- Powers 4, 7, 10, 13: nur Protection/Knowledge/Infinite. Bei Prickly Drunk könnte der Damage-Edelstein den Rückschaden erhöhen (+t), das wäre sinnvoll.

## Notiz für den Umsetzer
- Karten als `DM_CARDS`-Einträge (oder eigenes Modul in `ev2/c30/`), Feld `spec:'drunkmaster'`, `char:'brawler'`, `dm:true`. Sondereffekte über `kx`-Schlüssel und `dmDescPost`/`dmKeywords`, wie bei den bestehenden DM-Karten. Neue kx-Werte, die Foil skalieren soll, in `FOIL_FIELDS.kx` eintragen. Sonst senkt Foil bei Powers/Skills ohne Zahlenfeld die Kosten (`foilCost`), und das ist hier NICHT gewollt (in der Vorschau unterdrückt).
- Vorschlag kx-Schlüssel: `dmxHealDot` (max), `dmxWeakDot`, `dmxCleanseDot`, `dmxThornDot`, `dmxLureGuard`/`dmxLureMax`, `dmxEnergyDot`, `dmxDrawDot`, `dmxPourMax`, `dmxLinger`, `dmxLeech`, `dmxDistill`, `dmxHaze` (Prozent, in `FOIL_PCT`), `dmxLiver`, `dmxSageRed` (Prozent, in `FOIL_PCT`).
- Eine vollständige Vorschau-Definition mit allen Texten steht in `/tmp/drunken/render.py` (Objekt `D`, mit `c3txt`). Sie ist nur als Textvorlage gedacht, die Varianten-Tabelle `T` gibt es nur in der Vorschau.
- **Neue Statussymbole/Mechaniken** (Regel 7, 10–12): Buffs „Prickly Drunk“, „Tipsy Insight“, „Leeching Fumes“, „Iron Liver“ (stapeln: Wert bzw. Deckel addieren, in `buffs-mehrfach.md` eintragen); Team-Buffs „Drunken Haze“ (Ausweichen, die Mechanik gibt es noch nicht) und „Sage's Fumes“ (Schadensreduktion bis zum eigenen Zug). Debuff **Lingering** auf Gegnern: neues Hover-Wort (`GLOSS_STATUS` + `cardKeywords`), Animation `DBF_FX` + `DBF_COL` + Klang. Dauer 1 = nächster Tick ohne Abbau.
- Temporäre max HP (Distill): Es gibt noch keine Mechanik dafür. Am Kampfende zurücksetzen, HP danach auf max HP kappen.
- Taunted aus Fume Lure: genauso wie bei `dmTauntHit` (You Wanna Fight?).
- Fever Sweat: Treffer zählen, deren Ziel vor dem Treffer Poison oder Burn hatte. Firewater Rinse: „already“ heißt, vor dem eigenen Burn prüfen.
- Kartenbilder: Die SVGs in `/tmp/drunken/arts.py` sind brauchbare Entwürfe, sollten aber vom Grafiker im ART_V2-Stil überarbeitet werden. Jede Karte hat ihr eigenes Motiv.
- Alle 4 Varianten nach dem Einbau mit dem echten Effekt testen (Sim-Bot muss die Bedingungen kennen).

## Offene Fragen
1. Soll Tipsy Insight Foil (2 Karten pro Runde) so bleiben?
2. Drunken Haze FU 60% Team-Ausweichen: so lassen oder auf 55% begrenzen?
3. Thousand-Cup Sage Foil: 2 Poison pro Treffer zulassen oder bei 1 festhalten?
4. Iron Liver gibt der „No Block cards“-Klasse eine dauerhafte Block-Quelle. Passt das, oder soll sie stattdessen heilen?
5. Ausweichen (Haze) und temporäre max HP (Distill) sind neue Grundmechaniken. Sollen sie für die ganze Klasse oder nur für diese Karten eingebaut werden?
